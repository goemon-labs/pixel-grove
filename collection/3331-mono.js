window.pixelBatch("3331-mono",[
function(){
const frostnova_mono = (() => {
  // 極寒の氷結波紋　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1;
    const exp = 0.65 + 0.35 * Math.sin(u * Math.PI);
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 81.0;
    const rx = 57.5 * exp;
    const ry = 33.8 * exp;

    // 6-pointed sharp oblique crystal nova ring
    const segs = 220;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const starMod = Math.pow(Math.abs(Math.cos(a * 3)), 3.0);
      const rM = 0.72 + starMod * 0.28;
      const x = cx + Math.cos(a) * rx * rM;
      const y = cy + Math.sin(a) * ry * rM;
      discTone(x, y, 4.3, 4, 8);
      discTone(x, y, 2.8, starMod > 0.35 ? 16 : 11, 10);
    }

    // 6 sharp crystal spike rays with chevron barbs
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ba1 = a + 0.52, ba2 = a - 0.52;
      for (let j = 0; j <= 30; j++) {
        const p = j / 30;
        const x = cx + ca * (8.5 + p * rx * 0.96);
        const y = cy + sa * (5.4 + p * ry * 0.96);
        const w = (1 - p * 0.65) * 5.2;
        discTone(x, y, w, 4, 12);
        discTone(x, y, Math.max(1.0, w * 0.65), 11, 14);
        if (p > 0.14 && p < 0.92) discTone(x, y, Math.max(0.9, w * 0.32), 16, 16);
        if (j === 15 || j === 21) {
          for (let b = 1; b <= 11; b++) {
            discTone(x + Math.cos(ba1) * b, y + Math.sin(ba1) * b * 0.6, 1.3, b < 6 ? 16 : 11, 15);
            discTone(x + Math.cos(ba2) * b, y + Math.sin(ba2) * b * 0.6, 1.3, b < 6 ? 16 : 11, 15);
          }
        }
      }
    }

    // Inner expanding frost echo ring
    const ir = ((u + 0.25) % 1) * 0.85;
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * TAU;
      discTone(cx + Math.cos(a) * rx * ir, cy + Math.sin(a) * ry * ir, 1.2, ir < 0.5 ? 16 : 11, 18);
    }

    // Central frozen jewel star
    discTone(cx, cy, 8.6, 5, 22);
    discTone(cx, cy, 5.4, 12, 24);
    discTone(cx, cy, 3.0, 16, 26);

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Rising cold mist specks
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + 0.2;
      const mx = (cx + Math.cos(a) * (30 + sp * 21) + 0.5) | 0;
      const my = (cy + Math.sin(a) * (17 + sp * 13) - sp * 26 + 0.5) | 0;
      setRaw(mx - 1, my, 2); setRaw(mx + 1, my, 2);
      setRaw(mx, my - 1, 2); setRaw(mx, my + 1, 2);
      setRaw(mx, my, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostnova_mono;
},
function(){
const sleepbubbles_mono = (() => {
  // 眠りの夢泡エフェクト　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const out = new Uint8Array(S * S);

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function bubble(cx, cy, r, tint) {
    const ri = Math.ceil(r + 2.5);
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.hypot(dx, dy);
        if (d > r + 2.1) continue;
        if (d > r) {
          out[y * S + x] = 2; // crisp thick outer ink ring
          continue;
        }
        const norm = d / r;
        const b = BAYER[bRow + (x & 3)];
        if (norm > 0.80) {
          // Luminous beveled soap rim: white top-left, stippled lower-right
          if (dx < -r * 0.15 && dy < -r * 0.15) out[y * S + x] = 1;
          else if (dx > r * 0.25 && dy > r * 0.25) out[y * S + x] = b < (tint ? 6 : 9) ? 1 : 2;
          else out[y * S + x] = b < 13 ? 1 : 2;
        } else if (dx < -r * 0.22 && dy < -r * 0.22 && norm > 0.36 && norm < 0.78) {
          out[y * S + x] = 1; // crisp curved glossy specular crescent
        } else if (dx > r * 0.24 && dy > r * 0.30 && norm > 0.48 && norm < 0.74) {
          out[y * S + x] = b < 10 ? 1 : 2; // lower-right bounce sheen
        } else if (norm > 0.62) {
          if (b < (tint ? 4 : 6)) out[y * S + x] = 1;
        } else if (b === 0) {
          out[y * S + x] = 1; // faint airy glass sheen speck
        }
      }
    }
    if (r >= 8) {
      const gx = (cx - r * 0.40 + 0.5) | 0;
      const gy = (cy - r * 0.40 + 0.5) | 0;
      setRaw(gx, gy, 1); setRaw(gx + 1, gy, 1);
      setRaw(gx, gy + 1, 1);
    }
  }

  function star(cx, cy, big) {
    const ix = (cx + 0.5) | 0, iy = (cy + 0.5) | 0;
    const arm = big ? 5 : 2;
    for (let k = -arm - 1; k <= arm + 1; k++) {
      setRaw(ix + k, iy - 1, 2); setRaw(ix + k, iy + 1, 2);
      setRaw(ix - 1, iy + k, 2); setRaw(ix + 1, iy + k, 2);
    }
    for (let k = -arm; k <= arm; k++) {
      setRaw(ix + k, iy, 1); setRaw(ix, iy + k, 1);
    }
  }

  const bubs = [
    [52, 117, 43, -78, 19.8, 0, 0.22],
    [78, 121, 30, -82, 13.8, 1, 0.56],
    [39, 99, 34, -69, 11.8, 1, 0.80],
    [65, 108, 47, -73, 16.0, 0, 0.04],
    [47, 125, 26, -56, 9.7, 0, 0.40]
  ];
  const stars = [
    [34, 52, 1, 0.1], [112, 43, 1, 0.4], [99, 104, 0, 0.7],
    [30, 86, 0, 0.25], [73, 32, 1, 0.85], [121, 82, 0, 0.55]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    out.fill(0);

    for (let i = 0; i < bubs.length; i++) {
      const [bx, by, dx, dy, r, tint, off] = bubs[i];
      const bp = (u + off) % 1;
      const sway = Math.sin(bp * TAU + i * 1.4) * 6.8;
      const x = bx + dx * bp + sway;
      const y = by + dy * bp;
      if (bp < 0.86) {
        const sc = bp < 0.12 ? 0.65 + (bp / 0.12) * 0.35 : 1.0;
        bubble(x, y, r * sc, tint);
      } else {
        const pp = (bp - 0.86) / 0.14;
        const sr = r * (0.85 + pp * 0.35);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU + i;
          const px = (x + Math.cos(a) * sr + 0.5) | 0;
          const py = (y + Math.sin(a) * sr + 0.5) | 0;
          setRaw(px - 1, py, 2); setRaw(px + 1, py, 2);
          setRaw(px, py - 1, 2); setRaw(px, py + 1, 2);
          setRaw(px, py, 1);
        }
      }
    }

    for (let i = 0; i < stars.length; i++) {
      const [sx, sy0, big, off] = stars[i];
      const sp = (u * 2 + off) % 1;
      star(sx, sy0 + Math.sin(phase * 2 + i) * 4.4, big && sp < 0.65);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleepbubbles_mono;
},
function(){
const confuseorbit_mono = (() => {
  // 混乱のくるくる星　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function drawStar5(cx, cy, rOut, rIn, rot, frontGlow, pri) {
    const ri = Math.ceil(rOut + 2);
    const sec = TAU / 5;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut + 0.5) continue;
        const a = Math.atan2(dy, dx) - rot;
        const s = (((a % sec) + sec) % sec) / sec;
        const tri = Math.abs(s - 0.5) * 2;
        const maxR = rIn + (rOut - rIn) * Math.pow(1 - tri, 1.35);
        if (d <= maxR) {
          let lvl;
          if (frontGlow) lvl = d < maxR * 0.72 ? 16 : 12;
          else if (d > maxR * 0.80) lvl = 2;
          else if (d < maxR * 0.52 || (dx < 0 && dy < 0)) lvl = 15;
          else lvl = 9;
          setTone(cx + dx, cy + dy, lvl, pri);
        }
      }
    }
  }

  const cx = 77.5;
  const cy = 79.0;
  const rx = 53.5;
  const ry = 29.0;
  const ct = Math.cos(-0.14), st = Math.sin(-0.14);

  function orbitPos(a) {
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    return [cx + lx * ct - ly * st, cy + lx * st + ly * ct];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    // Thin tilted elliptical orbit track
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU;
      const [px, py] = orbitPos(a);
      const front = Math.sin(a) > 0;
      discTone(px, py, front ? 2.4 : 1.6, front ? 7 : 4, front ? 6 : 2);
      discTone(px, py, front ? 1.2 : 0.9, front ? 16 : 12, front ? 8 : 4);
    }

    // Trailing speed arcs behind each chasing star
    for (let k = 0; k < 3; k++) {
      const headA = phase + k * (TAU / 3);
      for (let j = 1; j <= 20; j++) {
        const lag = j / 20;
        const [tx, ty] = orbitPos(headA - lag * 0.72);
        const lvl = lag < 0.35 ? 16 : lag < 0.65 ? 12 : 8;
        discTone(tx, ty, Math.max(0.9, (1 - lag) * 3.1), lvl, 10);
      }
    }

    // 3 chasing 5-pointed stars depth-sorted back-to-front
    const stars = [];
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const [sx, sy] = orbitPos(a);
      const depth = (Math.sin(a) + 1) * 0.5;
      stars.push({ sx, sy, depth, frontGlow: depth > 0.78, rot: a * 0.5 - Math.PI * 0.5 });
    }
    stars.sort((p, q) => p.sy - q.sy);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const rO = 11.4 + s.depth * 6.4;
      drawStar5(s.sx, s.sy, rO, rO * 0.44, s.rot, s.frontGlow, 16 + i * 4);
    }

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Front star crisp cross flare
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!s.frontGlow) continue;
      const sx = (s.sx + 0.5) | 0, sy = (s.sy + 0.5) | 0;
      const arm = Math.round(11.4 + s.depth * 6.4 + 5);
      for (let k = -arm; k <= arm; k++) {
        setRaw(sx + k, sy - 1, 2); setRaw(sx + k, sy + 1, 2);
        setRaw(sx - 1, sy + k, 2); setRaw(sx + 1, sy + k, 2);
      }
      for (let k = -arm; k <= arm; k++) {
        setRaw(sx + k, sy, 1); setRaw(sx, sy + k, 1);
      }
    }

    // Tiny dizzy sparkles near track
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const [sx, sy] = orbitPos(phase - i * 1.05);
      const px = (sx + 0.5) | 0;
      const py = (sy + (i % 2 ? -13 : 13) * (0.5 + sp * 0.5) + 0.5) | 0;
      setRaw(px - 1, py, 2); setRaw(px + 1, py, 2);
      setRaw(px, py - 1, 2); setRaw(px, py + 1, 2);
      setRaw(px, py, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return confuseorbit_mono;
},
function(){
const poisondrips_mono = (() => {
  // 滴る毒液エフェクト　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function drop(cx, cy, r, tailH, greenMix, pri) {
    const ti = Math.ceil(tailH);
    for (let j = 1; j <= ti; j++) {
      const v = j / Math.max(1, tailH);
      const w = r * (1 - v) * 0.72;
      if (w > 0.9) discTone(cx, cy - j, w, greenMix && v < 0.4 ? 8 : 2, pri);
      if (w > 1.7) discTone(cx - 0.7, cy - j, w * 0.5, greenMix ? 13 : 6, pri + 1);
    }
    discTone(cx, cy, r, 2, pri + 2);
    discTone(cx - 0.7, cy - 0.7, r * 0.80, greenMix ? 10 : 5, pri + 3);
    discTone(cx - 1.1, cy - 1.1, r * 0.55, greenMix ? 14 : 9, pri + 4);
    discTone(cx - r * 0.35, cy - r * 0.35, 2.0, 16, pri + 5);
  }

  function bubble(cx, cy, r, pri) {
    discTone(cx, cy, r + 1.0, 0, pri);
    discTone(cx, cy, r, 3, pri + 1);
    discTone(cx - 0.7, cy - 0.7, r * 0.80, 9, pri + 2);
    discTone(cx - 0.9, cy - 0.9, r * 0.52, 13, pri + 3);
    discTone(cx - r * 0.35, cy - r * 0.35, 1.5, 16, pri + 4);
  }

  const drops = [
    [0, 0.00, 10.6, 18.0, 1],
    [-21, 0.38, 7.8, 13.0, 0],
    [24, 0.68, 8.2, 14.0, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const swell = Math.sin(phase) * 0.5 + 0.5;

    // Upper viscous poison hanging blob
    for (let y = 20; y <= 54; y++) {
      const bRow = (y & 3) * 4;
      for (let x = 38; x <= 116; x++) {
        const nx = (x - cx) / 35.5;
        const ny = (y - 30) / 14.0;
        const dripSag = Math.exp(-nx * nx * 5.0) * (0.4 + swell * 0.75);
        const d = Math.hypot(nx, ny - dripSag * 0.55);
        if (d > 1.0) continue;
        const mix = (x - cx) > 13 && y > 30;
        let lvl = mix ? 8 : 3;
        if (d < 0.76) lvl = mix ? 13 : 6;
        if (y < 30 && d < 0.58) lvl = 10;
        if (y >= 24 && y <= 27 && Math.abs(x - 63) < 6) lvl = 16;
        grid[y * S + x] = BAYER[bRow + (x & 3)] < lvl ? 1 : 2;
        mask[y * S + x] = 6;
      }
    }

    // 3 staggered falling poison drops
    for (let i = 0; i < drops.length; i++) {
      const [ox, off, r, tail, green] = drops[i];
      const dp = (u + off) % 1;
      if (dp < 0.78) {
        const k = dp / 0.78;
        const y = 46 + k * k * 78;
        const stretch = 0.8 + k * 0.6;
        drop(cx + ox, y, r * (0.9 + 0.15 * Math.sin(k * Math.PI)), tail * stretch, green, 12 + i * 8);
      }
    }

    // Bottom splashing puddle
    const pY = 126.0;
    for (let y = 114; y <= 136; y++) {
      const bRow = (y & 3) * 4;
      for (let x = 35; x <= 120; x++) {
        const d = Math.hypot((x - cx) / 40.0, (y - pY) / 9.2);
        if (d > 1.0) continue;
        const green = Math.sin((x - cx) * 0.12 - phase) > 0.1;
        const lvl = d > 0.75 ? 2 : green ? 13 : 6;
        grid[y * S + x] = BAYER[bRow + (x & 3)] < lvl ? 1 : 2;
        mask[y * S + x] = 4;
      }
    }

    // Two small popping bubbles at bottom
    const b1p = (u * 2 + 0.1) % 1;
    if (b1p < 0.75) bubble(cx - 21, pY - 4 - b1p * 9, 4.8 + Math.sin(b1p * Math.PI) * 6.0, 38);
    const b2p = (u * 2 + 0.6) % 1;
    if (b2p < 0.75) bubble(cx + 24, pY - 4 - b2p * 9, 4.4 + Math.sin(b2p * Math.PI) * 5.6, 46);

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Splash pop droplets
    if (b1p >= 0.75) {
      const pp = (b1p - 0.75) / 0.25;
      const sx1 = (cx - 26 - pp * 4.5) | 0, sx2 = (cx - 17 + pp * 4.5) | 0, sy = (pY - 13) | 0;
      setRaw(sx1 - 1, sy, 2); setRaw(sx1 + 1, sy, 2); setRaw(sx1, sy, 1);
      setRaw(sx2 - 1, sy, 2); setRaw(sx2 + 1, sy, 2); setRaw(sx2, sy, 1);
    }
    if (b2p >= 0.75) {
      const pp = (b2p - 0.75) / 0.25;
      const sx1 = (cx + 19 - pp * 4.5) | 0, sx2 = (cx + 28 + pp * 4.5) | 0, sy = (pY - 11) | 0;
      setRaw(sx1 - 1, sy, 2); setRaw(sx1 + 1, sy, 2); setRaw(sx1, sy, 1);
      setRaw(sx2 - 1, sy, 2); setRaw(sx2 + 1, sy, 2); setRaw(sx2, sy, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poisondrips_mono;
},
function(){
const burnsparks_mono = (() => {
  // 燃え移る火傷炎　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function drawFlamelet(bx, by, h, baseW, sway, ph, pri) {
    discTone(bx, by - baseW * 0.45, baseW, 2, pri);
    discTone(bx - 0.7, by - baseW * 0.45, baseW * 0.80, 6, pri + 1);
    discTone(bx - 0.9, by - baseW * 0.45, baseW * 0.60, 11, pri + 2);
    discTone(bx - 0.9, by - baseW * 0.35, baseW * 0.40, 16, pri + 3);
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = (by - baseW * 0.5 - j + 0.5) | 0;
      if (y < 6 || y >= S - 6) continue;
      const x = bx + Math.sin(v * 5.2 - ph * 2) * sway * v;
      const hw = baseW * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.8) continue;
      const xi = Math.ceil(hw);
      const bRow = (y & 3) * 4;
      for (let dx = -xi; dx <= xi; dx++) {
        const px = (x + dx + 0.5) | 0;
        if (px < 6 || px >= S - 6) continue;
        const d = Math.abs(dx) / Math.max(1.0, hw);
        const heat = (1 - d * 0.82) * (1 - v * 0.68);
        let lvl = 2;
        if (heat > 0.70) lvl = 16;
        else if (heat > 0.52) lvl = 13;
        else if (heat > 0.36) lvl = 9;
        else if (heat > 0.18) lvl = 5;
        const idx = y * S + px;
        if (pri + 4 >= mask[idx]) {
          mask[idx] = pri + 4;
          grid[idx] = BAYER[bRow + (px & 3)] < lvl ? 1 : 2;
        }
      }
    }
  }

  const embers = [
    [-34, 74, 43, 0.08], [-13, 60, 41, 0.42], [13, 56, 39, 0.74],
    [37, 69, 41, 0.26], [0, 48, 30, 0.58], [-47, 90, 39, 0.88]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    drawFlamelet(41, 124, 54 + Math.sin(phase * 2 + 0.2) * 15, 16.4, -8.6, phase + 0.3, 4);
    drawFlamelet(115, 119, 48 + Math.cos(phase * 2 + 1.0) * 13, 15.6, 9.0, phase + 2.1, 8);
    drawFlamelet(78, 130, 74 + Math.sin(phase * 2 + 2.2) * 17, 21.0, 7.8, phase + 1.2, 16);

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Floating haloed embers
    for (let i = 0; i < embers.length; i++) {
      const [ox, y0, h, off] = embers[i];
      const ep = (u * 2 + off) % 1;
      const ex = (77.5 + ox + Math.sin(ep * TAU + i) * 5.4 + 0.5) | 0;
      const ey = (y0 - ep * h + 0.5) | 0;
      setRaw(ex - 1, ey, 2); setRaw(ex + 1, ey, 2);
      setRaw(ex, ey - 1, 2); setRaw(ex, ey + 1, 2);
      setRaw(ex, ey, 1);
      if (ep < 0.4 && (i & 1) === 0) {
        setRaw(ex - 1, ey + 2, 2); setRaw(ex + 1, ey + 2, 2);
        setRaw(ex, ey + 2, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return burnsparks_mono;
},
function(){
const stunbolts_mono = (() => {
  // 痺れの電撃スパーク　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function bolt(pts, r, active, pri) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        discTone(x, y, r, active ? 7 : 3, pri);
        discTone(x, y, Math.max(1.0, r * 0.72), active ? 14 : 9, pri + 2);
        if (active) discTone(x, y, Math.max(1.0, r * 0.56), 16, pri + 4);
      }
    }
  }

  const sparks = [
    [26, 67], [76, 26], [129, 71], [54, 125], [104, 123], [76, 91], [48, 26], [112, 24]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = (t / 3) | 0;
    grid.fill(0);
    mask.fill(0);

    // 3 sharp jagged mini lightning bolts snapping alternately
    const a1 = (step % 3) !== 2;
    const j1 = Math.sin(step * 2.1) * 5.2;
    bolt([[30, 35], [50 + j1, 45], [37 - j1, 63], [61, 76]], a1 ? 4.6 : 2.9, a1, 10);

    const a2 = ((step + 1) % 3) !== 2;
    const j2 = Math.cos(step * 2.5) * 5.2;
    bolt([[125, 32], [106 + j2, 50], [119 - j2, 65], [97, 80]], a2 ? 4.6 : 2.9, a2, 16);

    const a3 = ((step + 2) % 3) !== 2;
    const j3 = Math.sin(step * 3.1 + 1) * 5.6;
    bolt([[39, 106], [63, 95 + j3], [84, 119 - j3], [112, 99]], a3 ? 4.8 : 3.0, a3, 22);

    // Thin connecting arc between top clusters
    bolt([[61, 76], [78 + Math.sin(step * 2.7) * 5.4, 67], [97, 80]], 2.2, (step & 1) === 0, 6);

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Twinkling cross spark grains
    for (let i = 0; i < sparks.length; i++) {
      if (((step + i) % 3) >= 2) continue;
      const [sx, sy] = sparks[i];
      const arm = ((step + i) & 1) === 0 ? 4 : 2;
      for (let k = -arm - 1; k <= arm + 1; k++) {
        setRaw(sx + k, sy - 1, 2); setRaw(sx + k, sy + 1, 2);
        setRaw(sx - 1, sy + k, 2); setRaw(sx + 1, sy + k, 2);
      }
      for (let k = -arm; k <= arm; k++) {
        setRaw(sx + k, sy, 1); setRaw(sx, sy + k, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stunbolts_mono;
},
function(){
const speedafterimage_mono = (() => {
  // 加速の疾風リング　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function windRing(cx, cy, rx, ry, thick, pri) {
    const steps = 110;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      const front = Math.cos(a) > 0;
      discTone(x, y, thick, front ? 7 : 3, pri);
      discTone(x, y, Math.max(0.9, thick * 0.56), front ? 16 : 11, pri + 2);
    }
  }

  const lines = [
    [32, 43, 0.05], [50, 56, 0.42], [67, 48, 0.78],
    [82, 60, 0.18], [99, 52, 0.60], [119, 41, 0.88]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);
    mask.fill(0);

    const cy = 77.5;

    // 3 perspective vertical oval wind rings rushing right -> left
    const rings = [];
    for (let k = 0; k < 3; k++) {
      const rp = (u + k / 3) % 1;
      rings.push({
        cx: 108.0 - rp * 73.0,
        rx: 22.5 - rp * 8.6,
        ry: 49.5 - rp * 18.2,
        thick: 4.8 - rp * 1.8
      });
    }
    rings.sort((a, b) => a.cx - b.cx);
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      windRing(r.cx, cy, r.rx, r.ry, r.thick, 10 + i * 8);
    }

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Razor horizontal speed streaks racing right -> left
    for (let i = 0; i < lines.length; i++) {
      const [y, len, off] = lines[i];
      const lp = (u * 2 + off) % 1;
      const xR = 136 - lp * 94;
      const xL = xR - len;
      const x0 = Math.max(12, Math.round(xL));
      const x1 = Math.min(141, Math.round(xR));
      for (let x = x0; x <= x1; x++) {
        setRaw(x, y - 1, 2); setRaw(x, y + 1, 2);
        if (i & 1) setRaw(x, y + 2, 2);
      }
      for (let x = x0; x <= x1; x++) {
        const p = (x - xL) / len;
        setRaw(x, y, p > 0.45 ? 1 : (x & 1 ? 1 : 2));
        if ((i & 1) && p > 0.5 && p < 0.92) setRaw(x, y + 1, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return speedafterimage_mono;
},
function(){
const drainlink_mono = (() => {
  // 生命吸収の光線　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function beamY(p, ph) {
    return 77.5 + Math.sin(p * 8.5 + ph * 2) * 11.2 * Math.sin(p * Math.PI);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    // Main wavy tether right (130) -> left (30)
    for (let i = 0; i <= 110; i++) {
      const p = i / 110;
      const x = 30 + p * 100;
      const y = beamY(p, phase);
      const w = 3.5 + Math.sin(p * Math.PI) * 1.8 + Math.sin(p * 12 + phase * 3) * 0.9;
      discTone(x, y, w + 1.2, 2, 10);
      discTone(x, y, w * 0.78, 8, 12);
      discTone(x, y, Math.max(0.9, w * 0.34), 15, 14);
    }

    // Secondary spiraling strand winding around tether
    for (let i = 0; i <= 90; i++) {
      const p = i / 90;
      const x = 30 + p * 100;
      const y = beamY(p, phase) + Math.cos(p * 10 + phase * 3) * 14.0 * Math.sin(p * Math.PI);
      discTone(x, y, 1.5, p < 0.45 ? 16 : 11, 16);
    }

    // Continuous stream of 5 life orbs flowing right -> left
    for (let k = 0; k < 5; k++) {
      const op = (u + k / 5) % 1;
      const p = 1 - op;
      const x = 30 + p * 100;
      const y = beamY(p, phase);
      const r = 5.6 + (op > 0.65 ? (op - 0.65) * 5.4 : 0);
      discTone(x, y, r + 1.2, 4, 20);
      discTone(x - 0.7, y - 0.7, r * 0.72, 11, 22);
      discTone(x - 0.9, y - 0.9, r * 0.42, 16, 24);
    }

    // Right source cluster node
    discTone(128, 77.5, 9.0, 3, 26);
    discTone(127, 77.5, 6.0, 11, 28);
    discTone(126, 76.5, 2.5, 16, 30);

    // Left pulsing absorption core node (radiant white center!)
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 5), 1.6);
    const lr = 16.8 + pulse * 6.5;
    discTone(35, 77.5, lr, 3, 32);
    discTone(34, 77.5, lr * 0.80, 9, 34);
    discTone(34, 77.5, lr * 0.60, 14, 36);
    discTone(34, 77.5, lr * 0.42, 16, 38);

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Left core cross flare (bright crisp 2px white center)
    const fl = Math.round(12 + pulse * 10);
    for (let k = -fl - 1; k <= fl + 1; k++) {
      setRaw(35 + k, 75, 2); setRaw(35 + k, 79, 2);
      setRaw(33, 77 + k, 2); setRaw(37, 77 + k, 2);
    }
    for (let k = -fl; k <= fl; k++) {
      setRaw(35 + k, 77, 1); setRaw(35, 77 + k, 1);
      if (Math.abs(k) < fl * 0.55) {
        setRaw(35 + k, 76, 1); setRaw(35 + k, 78, 1);
        setRaw(34, 77 + k, 1); setRaw(36, 77 + k, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drainlink_mono;
},
function(){
const charmhearts_mono = (() => {
  // 魅了の桃色ハート波　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function drawHeart(cx, cy, scale) {
    const ri = Math.ceil(scale * 1.45 + 2);
    const inv = 1 / Math.max(1, scale);
    for (let dy = -ri; dy <= ri; dy++) {
      const py = (cy + dy + 0.5) | 0;
      if (py < 6 || py >= S - 6) continue;
      const ny = -dy * inv + 0.16;
      const ny2 = ny * ny;
      const ny3 = ny2 * ny;
      const bRow = (py & 3) * 4;
      for (let dx = -ri; dx <= ri; dx++) {
        const px = (cx + dx + 0.5) | 0;
        if (px < 6 || px >= S - 6) continue;
        const nx = dx * inv;
        const nx2 = nx * nx;
        const a = nx2 + ny2 - 1;
        const v = a * a * a - nx2 * ny3;
        if (v > 0) continue;
        const dRim = -v;
        let lvl = 10;
        if (dRim < 0.34 && nx > 0.1 && ny < 0.1) lvl = 3;
        else if (dRim < 0.32 && nx < 0 && ny > 0.15) lvl = 16;
        else if (ny < -0.25 && nx > 0.0) lvl = 4;
        else if (nx < -0.15 && ny > 0.15) lvl = 13;
        grid[py * S + px] = BAYER[bRow + (px & 3)] < lvl ? 1 : 2;
      }
    }
    // Glossy white twin highlight dot on upper-left lobe
    const hx = (cx - scale * 0.44 + 0.5) | 0;
    const hy = (cy - scale * 0.36 + 0.5) | 0;
    if (hx > 6 && hx < S - 6 && hy > 6 && hy < S - 6) {
      grid[hy * S + hx] = 1;
      grid[hy * S + hx + 1] = 1;
      grid[(hy + 1) * S + hx] = 1;
      if (scale >= 12) {
        grid[(hy - 1) * S + hx + 2] = 1;
        grid[(hy - 1) * S + hx + 3] = 1;
        grid[(hy + 2) * S + hx - 1] = 1;
      }
    }
  }

  const hearts = [
    [76, 121, 78, 19.8, 9.8, 0.28],
    [43, 125, 82, 13.8, -7.6, 0.62],
    [108, 117, 73, 12.6, 7.6, 0.02]
  ];
  const motes = [
    [30, 100, 60, 0.12], [121, 104, 62, 0.44], [60, 108, 78, 0.72],
    [93, 112, 76, 0.32], [39, 69, 39, 0.84], [112, 73, 43, 0.56]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    for (let i = 0; i < hearts.length; i++) {
      const [bx, by, h, sc, sway, off] = hearts[i];
      const hp = (u + off) % 1;
      const hx = bx + Math.sin(hp * TAU + i * 1.4) * sway;
      const hy = by - hp * h;
      const pop = hp < 0.12 ? 0.65 + (hp / 0.12) * 0.35 : hp > 0.86 ? 1.0 - (hp - 0.86) / 0.14 * 0.55 : 1.0;
      drawHeart(hx, hy, sc * pop);
    }

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Sweet floating light motes & cross sparkles
    for (let i = 0; i < motes.length; i++) {
      const [x, y0, h, off] = motes[i];
      const mp = (u + off) % 1;
      const mx = (x + Math.sin(phase * 2 + i) * 3.4 + 0.5) | 0;
      const my = (y0 - mp * h + 0.5) | 0;
      const arm = (i < 3 && mp < 0.58) ? 3 : 0;
      for (let k = -arm - 1; k <= arm + 1; k++) {
        setRaw(mx + k, my - 1, 2); setRaw(mx + k, my + 1, 2);
        setRaw(mx - 1, my + k, 2); setRaw(mx + 1, my + k, 2);
      }
      for (let k = -arm; k <= arm; k++) {
        setRaw(mx + k, my, 1); setRaw(mx, my + k, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charmhearts_mono;
},
function(){
const fearwave_mono = (() => {
  // 威圧の暗黒波　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function jaggedRing(cx, cy, baseR, amp, teeth, thick, rot, midLvl, hiLvl, pri) {
    const segs = 220;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const saw = Math.abs(Math.sin((a + rot) * teeth * 0.5)) * 2 - 1;
      const r = baseR + saw * amp;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      // Heavy jet-black dread wave with razor crisp WHITE teeth crests!
      discTone(x, y, thick, 1, pri);
      discTone(x, y, Math.max(1.0, thick * 0.58), saw > 0.25 ? hiLvl : midLvl, pri + 1);
    }
  }

  const rings = [0, 0.33, 0.66];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const trem = Math.sin(phase * 6) * 1.5;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5 + trem;
    const cy = 77.5;

    // 3 menacing jagged dark concentric waves pulsing outward
    for (let k = 0; k < 3; k++) {
      const rp = (u + rings[k]) % 1;
      const r = 14 + rp * 38;
      const thick = 5.2 * (1 - rp * 0.42);
      const amp = 4.3 + rp * 2.4;
      jaggedRing(
        cx, cy, r, amp, 12, thick,
        k * 0.25 + (k & 1 ? 0.1 : -0.1) * Math.sin(phase * 2),
        rp < 0.55 ? 8 : 5,
        rp < 0.45 ? 16 : 13,
        10 + k * 4
      );
    }

    // Outer static jagged silhouette anchor ring
    jaggedRing(cx, cy, 47.5, 5.4, 12, 2.8, phase * 0.125, 10, 16, 6);

    // Central oppressive pulsing heart core with sinister horizontal glare slit
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    discTone(cx, cy, 13.4 + pulse * 3.0, 12, 26);
    discTone(cx, cy, 9.6 + pulse * 2.2, 1, 28);
    for (let k = -5; k <= 5; k++) {
      setTone(cx + k, cy, Math.abs(k) <= 2 ? 16 : 12, 32);
      setTone(cx + k, cy - 1, Math.abs(k) <= 1 ? 16 : 0, 32);
    }

    // Fast 2-pass outline
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fearwave_mono;
}
]);
