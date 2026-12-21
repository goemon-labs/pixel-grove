window.pixelBatch("2291-hi",[
function(){
const bossmark_hi = (() => {
  // ボスマーク　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#1d060b");
  const FLAME = new Uint32Array([hex("#4d0812"), hex("#8c101a"), hex("#c82220"), hex("#ed4624")]);
  const MASK = new Uint32Array([hex("#330c14"), hex("#5e1320"), hex("#8e1b28"), hex("#bc2932"), hex("#e24a4c")]);
  const HORN = new Uint32Array([hex("#6e0f18"), hex("#ad1a22"), hex("#df3032"), hex("#ff7a68"), hex("#ffc2b4")]);
  const EYE = new Uint32Array([hex("#a8620c"), hex("#eab21c"), hex("#ffde52"), hex("#ffffff")]);
  const FANG = hex("#fff8ea");
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5, cy = 87.0;
  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  // Pre-render static horns + sculpted oni armor plate into cache? Easy to draw fast directly or cache base mask!
  const hornsCol = new Uint32Array(S * S);
  const hornsMask = new Uint8Array(S * S);

  function markH(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    hornsCol[iy * S + ix] = col;
    hornsMask[iy * S + ix] = 1;
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const hx = cx + side * (22.0 + u * 24.5 - Math.pow(u, 2.2) * 8.8);
      const hy = cy - 21.0 - u * 34.0 - Math.pow(u, 1.5) * 9.5;
      const hw = 10.8 * Math.pow(1 - u, 0.78);
      const ri = Math.ceil(hw);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > hw * hw) continue;
          const v = 0.50 - (dx * side / Math.max(0.5, hw)) * 0.36 - (dy / Math.max(0.5, hw)) * 0.24 + (u > 0.7 ? 0.14 : 0);
          markH(hx + dx, hy + dy, dither(HORN, Math.min(1, Math.max(0, v)), Math.round(hx + dx), Math.round(hy + dy)));
        }
      }
    }
  }
  for (let dy = -37; dy <= 37; dy++) {
    const u = (dy + 37) / 74;
    const hw = u < 0.45
      ? 34.0 + Math.sin((u / 0.45) * Math.PI * 0.5) * 7.2
      : 41.2 * (1 - Math.pow((u - 0.45) / 0.55, 1.35) * 0.55);
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
      const nx = dx / hw;
      let v = 0.46;
      if (dy < -25 || (Math.abs(nx) < 0.24 && dy < -5)) v = 0.74;
      else if (Math.abs(nx) > 0.76 || dy > 26) v = 0.18;
      else if (nx < -0.18 && dy < 9) v = 0.66;
      if (dy > 12 && dy < 30 && Math.abs(dx) < 23) v = 0.16;
      markH(cx + dx, cy + dy, dither(MASK, v, Math.round(cx + dx), Math.round(cy + dy)));
    }
  }
  // Angry brow shadow ridges
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 17; k += 0.5) {
      for (let t = 0; t <= 4; t++) {
        markH(cx + side * (7 + k), cy - 8 - k * 0.55 + t, OUT_D);
      }
    }
  }
  // Dark grimacing mouth & sharp white fangs
  for (let dx = -19; dx <= 19; dx++) {
    for (let dy = 20; dy <= 25; dy++) markH(cx + dx, cy + dy, OUT_D);
    if (Math.abs(dx) >= 7 && Math.abs(dx) <= 15) {
      markH(cx + dx, cy + 18, OUT_D); markH(cx + dx, cy + 19, OUT_D);
    }
  }
  for (const side of [-1, 1]) {
    for (let h = 0; h < 6; h++) {
      const fw = Math.round((6 - h) * 0.45);
      for (let fx = -fw; fx <= fw; fx++) markH(cx + side * 12 + fx, cy + 25 - h, FANG);
    }
    for (let h = 0; h < 4; h++) {
      const fw = Math.round((4 - h) * 0.45);
      for (let fx = -fw; fx <= fw; fx++) markH(cx + side * 5 + fx, cy + 20 + h, FANG);
    }
  }

  const flameOffsets = [-42, -26, -9, 9, 26, 42];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    // 1. Dark crimson flames flickering behind mask
    for (let i = 0; i < flameOffsets.length; i++) {
      const fx = cx + flameOffsets[i];
      const h = 56 + (i === 2 || i === 3 ? 14 : 0) + Math.sin(phase * 3 + i * 1.4) * 10.5;
      const bw = 14.5;
      for (let j = 0; j <= h; j++) {
        const v = j / h;
        const y = Math.round(cy + 14 - j);
        const sway = Math.sin(v * 4.0 - phase * 2 + i) * 5.2;
        const hw = bw * Math.pow(1 - v, 0.7);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const d = Math.abs(dx) / Math.max(0.6, hw);
          const heat = (1 - d * 0.78) * (1 - v * 0.55) + 0.14;
          mark(fx + sway + dx, y, dither(FLAME, Math.min(1, Math.max(0, heat)), Math.round(fx + sway + dx), y));
        }
      }
    }

    // 2. Overlay cached oni mask & horns
    for (let i = 0; i < S * S; i++) {
      if (hornsMask[i]) { colBuf[i] = hornsCol[i]; maskBuf[i] = 1; }
    }

    // 3. Fierce golden eyes flashing sharply TWICE per cycle
    const eyeFlash = (t >= 6 && t < 13) || (t >= 18 && t < 25);
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 15; k += 0.5) {
        const ex = cx + side * (8 + k);
        const ey = cy - 1 - k * 0.52;
        for (let dy = 0; dy <= 5; dy++) {
          if (dy === 5 && (k < 2 || k > 11)) continue;
          const v = eyeFlash ? (dy < 3 ? 1.0 : 0.68) : (dy < 2 ? 0.72 : dy > 3 ? 0.18 : 0.45);
          mark(ex, ey + dy, dither(EYE, v, Math.round(ex), Math.round(ey + dy)));
        }
      }
      if (eyeFlash) {
        const gx = cx + side * 15, gy = cy - 3.5;
        for (let s = -10; s <= 10; s++) {
          mark(gx + s, gy, Math.abs(s) <= 3 ? EYE[3] : EYE[2]);
          if (Math.abs(s) <= 4) mark(gx + s, gy + 1, EYE[3]);
        }
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bossmark_hi;
},
function(){
const minimapplayer_hi = (() => {
  // ミニマップ現在地　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0d1b3c");
  const RIP = new Uint32Array([hex("#2468cc"), hex("#5cb8ff"), hex("#c2ebff")]);
  const DISC = new Uint32Array([hex("#0e3282"), hex("#1b52ba"), hex("#2e7ce8"), hex("#68baff"), hex("#b2e2ff")]);
  const ARROW = new Uint32Array([hex("#98adc9"), hex("#d5e3f4"), hex("#ffffff")]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const cx = 79.5, cy = 81.5, R = 42.5;
  const discCol = new Uint32Array(S * S);
  const discMask = new Uint8Array(S * S);

  for (let dy = -R; dy <= R + 6.5; dy++) {
    const y = Math.round(cy + dy);
    for (let dx = -R; dx <= R; dx++) {
      const x = Math.round(cx + dx);
      const dBot = Math.hypot(dx, dy - 6.0);
      const dTop = Math.hypot(dx, dy);
      const idx = y * S + x;
      if (dBot <= R && dTop > R) {
        discCol[idx] = DISC[0]; discMask[idx] = 1;
      } else if (dTop <= R) {
        const lit = -(dx * 0.48 + dy * 0.65) / R;
        const rim = dTop > R - 6.5 ? (1 - Math.abs((dTop - (R - 3.2)) / 3.2)) * 0.24 : 0;
        discCol[idx] = dither(DISC, Math.min(1, Math.max(0, 0.42 + lit * 0.42 + rim)), x, y);
        discMask[idx] = 1;
      }
    }
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const arrMask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);
    arrMask.fill(0);

    // 1. Expanding outer pale-blue radar ripple ring
    const ru = (t / N) % 1;
    const rRip = 45.5 + ru * 18.0;
    const rThick = ru > 0.72 ? 2.2 : 3.8;
    const steps = 200;
    const rCol = ru < 0.45 ? RIP[2] : ru < 0.72 ? RIP[1] : RIP[0];
    for (let i = 0; i < steps; i++) {
      if (ru > 0.76 && (i & 1)) continue;
      const a = (i / steps) * TAU;
      const px = cx + Math.cos(a) * rRip, py = cy + Math.sin(a) * rRip;
      const ri = Math.ceil(rThick);
      for (let dy = -ri; dy <= ri; dy++) {
        const y = Math.round(py + dy);
        if (y < 14 || y >= S - 14) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rThick * rThick) continue;
          const x = Math.round(px + dx);
          if (x < 14 || x >= S - 14) continue;
          colBuf[y * S + x] = rCol; maskBuf[y * S + x] = 1;
        }
      }
    }

    // 2. Sculpted 3D blue pedestal disc
    for (let i = 0; i < S * S; i++) {
      if (discMask[i]) { colBuf[i] = discCol[i]; maskBuf[i] = 1; }
    }

    // 3. White right-pointing navigation chevron pulsing forward
    const pulse = Math.max(0, Math.sin(phase));
    const ax = cx + Math.round(pulse * 5.0) - 2;
    const pts = [[ax - 19, cy - 23], [ax + 28, cy], [ax - 19, cy + 23], [ax - 8, cy]];
    for (let y = 52; y <= 112; y++) {
      for (let x = 50; x <= 122; x++) {
        if (insidePoly(x, y, pts)) arrMask[y * S + x] = 1;
      }
    }
    for (let y = 50; y <= 114; y++) {
      const row = y * S;
      for (let x = 48; x <= 124; x++) {
        const idx = row + x;
        if (arrMask[idx]) {
          colBuf[idx] = y > cy + 4 ? ARROW[0] : (y > cy ? ARROW[1] : ARROW[2]);
          maskBuf[idx] = 1;
        } else if (arrMask[idx - 1] || arrMask[idx + 1] || arrMask[idx - S] || arrMask[idx + S]) {
          colBuf[idx] = OUT_D; maskBuf[idx] = 1;
        }
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapplayer_hi;
},
function(){
const minimapchest_hi = (() => {
  // ミニマップ宝箱印　12fps・42コマ
  const S = 160;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#260f0d");
  const WOOD = new Uint32Array([hex("#5a1216"), hex("#8c1b1e"), hex("#be2826"), hex("#e24a38")]);
  const GOLD = new Uint32Array([
    hex("#6b3b0a"), hex("#a46012"), hex("#dc921e"), hex("#fcc438"),
    hex("#ffeb8e"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.34) % 1;
    colBuf.fill(0);
    maskBuf.fill(0);

    let hop = 0, crack = 0;
    if (u >= 0.16 && u < 0.68) {
      const p = (u - 0.16) / 0.52;
      hop = Math.sin(p * Math.PI) * 11.5;
      crack = Math.sin(p * Math.PI) * 11.5;
    }

    const cx = 79.5;
    const baseY = Math.round(123 - hop);
    const xL = 23, xR = 135;
    const boxTop = baseY - 49;
    const boxBot = baseY;

    // 1. Lower crimson planked chest box with raised gold bands
    for (let y = boxTop; y <= boxBot; y++) {
      for (let x = xL; x <= xR; x++) {
        const isGold = x <= xL + 11 || x >= xR - 11 || y >= boxBot - 8;
        if (isGold) {
          const v = (x < cx - 20 || y < boxTop + 7) ? 0.72 : (x > xR - 10 || y > boxBot - 4 ? 0.18 : 0.48);
          mark(x, y, dither(GOLD, v, x, y));
        } else {
          const plankEdge = (y - boxTop) % 14 === 0 || (y - boxTop) % 14 === 1;
          let v = plankEdge ? 0.08 : (x < cx + 10 ? 0.62 : 0.34);
          if (y === boxTop + 2 || y === boxTop + 3) v = 0.85;
          mark(x, y, dither(WOOD, v, x, y));
        }
      }
    }

    // 2. Warm golden-white treasure glow leaking from lid crack
    if (crack > 1.2) {
      const cH = Math.round(crack);
      for (let y = boxTop - cH; y < boxTop; y++) {
        for (let x = xL + 7; x <= xR - 7; x++) {
          const dC = Math.abs(x - cx) / 42;
          mark(x, y, dither(GOLD, Math.min(1, 1.05 - dC * 0.56), x, y));
        }
      }
    }

    // 3. Arched red-and-gold lid slightly lifted
    const lidBot = boxTop - Math.round(crack);
    const lidH = 33;
    for (let j = 0; j <= lidH; j++) {
      const y = lidBot - j;
      const v = j / lidH;
      const inset = Math.round(Math.pow(v, 2.2) * 12.0);
      const ex = j < 5 ? 2 : 0;
      for (let x = xL + inset - ex; x <= xR - inset + ex; x++) {
        const isGold = x <= xL + inset + 11 || x >= xR - inset - 11 || j <= 6;
        if (isGold) {
          const gv = (j >= lidH - 7 || (x < cx - 18 && j > 3)) ? 0.72 : (x > xR - inset - 11 || j <= 1 ? 0.20 : 0.48);
          mark(x, y, dither(GOLD, gv, x, y));
        } else {
          let wv = v > 0.62 ? 0.84 : (v < 0.25 ? 0.24 : 0.56);
          if (j === 16 || j === 17) wv = 0.08;
          mark(x, y, dither(WOOD, wv, x, y));
        }
      }
    }

    // 4. Chunky front gold clasp lock plate & crisp keyhole
    const kcy = boxTop + 5;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dx) === 12 && Math.abs(dy) === 12) continue;
        if (Math.abs(dx) === 12 || Math.abs(dy) === 12) { mark(cx + dx, kcy + dy, OUT_D); continue; }
        const v = (dy <= -6 || dx <= -6) ? 0.78 : (dy >= 6 || dx >= 6 ? 0.20 : 0.50);
        mark(cx + dx, kcy + dy, dither(GOLD, v, Math.round(cx + dx), Math.round(kcy + dy)));
      }
    }
    for (let dy = -3; dy <= 6; dy++) {
      const hw = dy < 1 ? 3 : 1.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) <= hw) mark(cx + dx, kcy + dy, OUT_D);
      }
    }

    // Extra twinkling sparkle stars when treasure glow peaks
    if (crack > 6.0) {
      for (const [sx, sy, arm] of [[56, lidBot - lidH - 2, 5], [104, lidBot - lidH + 3, 4]]) {
        for (let i = -arm; i <= arm; i++) {
          mark(sx + i, sy, Math.abs(i) < 3 ? GOLD[5] : GOLD[4]);
          mark(sx, sy + i, Math.abs(i) < 3 ? GOLD[5] : GOLD[4]);
        }
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapchest_hi;
},
function(){
const minimapquest_hi = (() => {
  // クエスト目標印　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#301a07");
  const GOLD = new Uint32Array([
    hex("#76410b"), hex("#b26814"), hex("#e29e20"), hex("#fcc83a"),
    hex("#ffe982"), hex("#fff7c2"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (GOLD.length - 1) + d);
    return GOLD[i < 0 ? 0 : i >= GOLD.length ? GOLD.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const dy0 = Math.round(Math.sin(phase * 2) * 7.5);
    const cx = 79.5;
    const topY = 28 + dy0, botY = 96 + dy0;

    // 1. Chunky 3D golden exclamation bar
    for (let y = topY; y <= botY; y++) {
      const u = (y - topY) / (botY - topY);
      let hw;
      if (u < 0.16) hw = 21.0 * Math.sqrt(Math.max(0, 1 - Math.pow((0.16 - u) / 0.16, 2)));
      else if (u < 0.88) hw = 21.0 - ((u - 0.16) / 0.72) * 10.2;
      else hw = 10.8 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.88) / 0.12, 2)));
      if (hw < 0.6) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let v = 0.58 - nx * 0.36 - (u > 0.88 ? 0.24 : 0);
        if (nx > -0.66 && nx < -0.28 && u > 0.12 && u < 0.64) v = 0.96;
        mark(x, y, dither(Math.min(1, Math.max(0, v)), x, y));
      }
    }

    // 2. Chunky round 3D golden dot
    const dotY = 120 + dy0, dR = 12.8;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > dR) continue;
        const lit = -(dx * 0.48 + dy * 0.64) / dR;
        let v = 0.56 + lit * 0.40;
        if (Math.hypot(dx + 4.2, dy + 4.2) < 3.6) v = 1.0;
        mark(cx + dx, dotY + dy, dither(Math.min(1, Math.max(0, v)), Math.round(cx + dx), Math.round(dotY + dy)));
      }
    }

    // 3. White sparkle star near top apex
    const flash = Math.pow(Math.max(0, Math.sin(phase - 0.4)), 4);
    if (flash > 0.22) {
      const gx = 66, gy = topY + 5;
      const arm = Math.round(3 + flash * 8);
      for (let i = -arm; i <= arm; i++) {
        const col = Math.abs(i) <= Math.ceil(arm * 0.5) ? GOLD[6] : GOLD[4];
        mark(gx + i, gy, col); mark(gx, gy + i, col);
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapquest_hi;
},
function(){
const minimapshop_hi = (() => {
  // ミニマップ商店印　12fps・42コマ
  const S = 160;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#102414");
  const CLOTH = new Uint32Array([
    hex("#104420"), hex("#1c6c31"), hex("#2e9a46"), hex("#54c660"), hex("#96ea96")
  ]);
  const ROPE = new Uint32Array([hex("#46260f"), hex("#78441c"), hex("#ae6c32")]);
  const GOLD = new Uint32Array([
    hex("#76410b"), hex("#b26814"), hex("#e29e20"), hex("#fcc83a"), hex("#fff0a8"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const hop = Math.max(0, Math.sin(phase));
    const sx = 1.0 + 0.06 * Math.sin(phase * 2);
    const sy = 1.0 - 0.05 * Math.sin(phase * 2);
    const cx = 79.5, cy = 89.5 - hop * 6.0;

    // 1. Flared ruffled pouch top
    for (let dy = -28; dy <= 0; dy++) {
      const u = (dy + 28) / 28;
      const hw = (27.0 - u * 11.8) * sx;
      const y = Math.round(cy - 37 + dy * sy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (dy < -23 && Math.sin(dx * 0.38) > 0.35) continue;
        const nx = dx / hw;
        const pleat = Math.sin(dx * 0.48) * 0.24;
        const v = 0.52 + pleat - nx * 0.28;
        mark(cx + dx, y, dither(CLOTH, Math.min(1, Math.max(0, v)), Math.round(cx + dx), y));
      }
    }

    // 2. Plump green cloth pouch body
    for (let dy = -40; dy <= 44; dy++) {
      const ny = dy / (43.5 * sy);
      if (Math.abs(ny) > 1.0) continue;
      const hw = 45.0 * sx * Math.sqrt(Math.max(0, 1 - ny * ny)) * (1.0 + 0.16 * ny);
      const y = Math.round(cy + dy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw;
        const lit = -(nx * 0.52 + ny * 0.65);
        let v = 0.50 + lit * 0.44 - (ny > 0.72 ? 0.22 : 0);
        if (ny < -0.52 && (Math.abs(dx) < 8 && Math.abs(dx) > 5 || Math.abs(dx) > 15 && Math.abs(dx) < 18)) v -= 0.28;
        mark(cx + dx, y, dither(CLOTH, Math.min(1, Math.max(0, v)), Math.round(cx + dx), y));
      }
    }

    // 3. Drawstring brown tie cord around neck
    const neckY = Math.round(cy - 37 * sy);
    for (let dx = -19; dx <= 19; dx++) {
      for (let r = 0; r < 5; r++) {
        mark(cx + dx, neckY + r, r >= 4 ? OUT_D : dither(ROPE, 0.72 - r * 0.14 - dx / 45, Math.round(cx + dx), neckY + r));
      }
    }
    for (let s = 0; s <= 10; s++) {
      mark(cx + 18 + s * 0.7, neckY + 2 + s * 0.9, ROPE[1]);
      mark(cx + 18 + s * 0.8, neckY + 3 + s * 0.8, ROPE[0]);
      mark(cx + 20 + s * 0.6, neckY + 1 + s * 0.2, ROPE[2]);
    }

    // 4. Sculpted golden coin emblem with inner ring groove & diamond relief (no text!)
    const coinY = cy + 6.0, cR = 22.0;
    const sheenPos = t < 24 ? -42 + (t / 24) * 84 : -999;
    const cr = Math.ceil(cR + 2.5);
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dx = -cr; dx <= cr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cR + 2.2) continue;
        const x = Math.round(cx + dx), y = Math.round(coinY + dy);
        if (d > cR) { mark(x, y, OUT_D); continue; }
        const lit = -(dx * 0.48 + dy * 0.65) / cR;
        let v = 0.50 + lit * 0.36;
        if (d > cR - 4.8) v = 0.48 + lit * 0.42;
        else if (d > cR - 7.0) v = lit > 0.25 ? 0.18 : 0.72;
        else {
          const md = Math.abs(dx) + Math.abs(dy);
          if (md <= 7.6 && md > 4.2) v = 0.22;
          else if (md <= 4.2) v = 0.80;
        }
        let col = dither(GOLD, Math.min(1, Math.max(0, v)), x, y);
        if (Math.abs((dx + dy * 0.7) - sheenPos) < 4.2) {
          col = Math.abs((dx + dy * 0.7) - sheenPos) < 2.2 ? GOLD[5] : GOLD[4];
        }
        mark(x, y, col);
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapshop_hi;
},
function(){
const minimapboss_hi = (() => {
  // ミニマップ強敵印　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#21070b");
  const RING = new Uint32Array([hex("#5d0d13"), hex("#9e181e"), hex("#d82828"), hex("#ff6e5a"), hex("#ffb4a4")]);
  const BASIN = new Uint32Array([hex("#24090e"), hex("#3a1018"), hex("#541922")]);
  const BONE = new Uint32Array([hex("#8a95ad"), hex("#bcc6da"), hex("#e4ebf7"), hex("#ffffff")]);
  const EYE = new Uint32Array([hex("#eb2828"), hex("#ff7854"), hex("#ffecd4")]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5, cy = 79.5;
  const skullCol = new Uint32Array(S * S);
  const skullMask = new Uint8Array(S * S);

  function markS(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    skullCol[iy * S + ix] = col;
    skullMask[iy * S + ix] = 1;
  }

  // Pre-render curved bone horns + skull cranium + jaw
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const hx = cx + side * (20.0 + u * 15.2 - u * u * 4.8);
      const hy = cy - 9.5 - u * 22.4;
      const hw = 6.6 * (1 - u * 0.78);
      const ri = Math.ceil(hw);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= hw * hw) markS(hx + dx, hy + dy, dx * side > 0 ? BONE[0] : BONE[3]);
        }
      }
    }
  }
  for (let dy = -26; dy <= 12; dy++) {
    for (let dx = -24; dx <= 24; dx++) {
      const d = Math.hypot(dx / 23.0, (dy + 6.0) / 20.5);
      if (d > 1.0) continue;
      const lit = -(dx * 0.42 + (dy + 8) * 0.56) / 23.0;
      markS(cx + dx, cy + dy, dither(BONE, Math.min(1, Math.max(0, 0.58 + lit * 0.42)), Math.round(cx + dx), Math.round(cy + dy)));
    }
  }
  for (let dy = 12; dy <= 26; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      if (dy >= 20 && (Math.abs(Math.abs(dx) - 4.8) < 1.5)) continue;
      markS(cx + dx, cy + dy, dx > 4 ? BONE[0] : BONE[2]);
    }
  }
  // Inverted triangle nose cavity
  for (let dy = 3; dy <= 8; dy++) {
    const hw = (dy - 3) * 0.55;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) markS(cx + dx, cy + dy, OUT_D);
  }
  // Deep dark eye sockets
  for (const side of [-1, 1]) {
    const ex = cx + side * 9.5, ey = cy - 2.2;
    for (let dy = -7; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx / 6.6, dy / 6.0) <= 1.0) markS(ex + dx, ey + dy, OUT_D);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.cos(phase * 2);
    const R = 54.0 + pulse * 5.2;
    const eyesLit = Math.sin(phase * 2) > 0.05;
    data.fill(0);

    const ri = Math.ceil(R + 1.5);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R + 1.3) continue;
        const x = Math.round(cx + dx);
        const idx = y * S + x;
        if (d > R) { data[idx] = OUT_D; continue; }
        const lit = -(dx * 0.5 + dy * 0.7) / R;
        if (d > R - 11.4) {
          const ridge = 1 - Math.abs((d - (R - 5.7)) / 5.7);
          const v = pulse * 0.28 + 0.34 + lit * 0.32 + ridge * 0.16;
          data[idx] = dither(RING, Math.min(1, Math.max(0, v)), x, y);
        } else if (d > R - 14.0) {
          data[idx] = OUT_D;
        } else {
          data[idx] = dither(BASIN, (eyesLit ? 0.85 : 0.25) - d / R * 0.65, x, y);
        }
      }
    }

    // Stamp horned bone skull
    for (let y = 40; y < 118; y++) {
      const row = y * S;
      for (let x = 40; x < 120; x++) {
        const idx = row + x;
        if (skullMask[idx]) data[idx] = skullCol[idx];
      }
    }

    // Glowing red danger eyes flashing inside dark sockets
    if (eyesLit) {
      for (const side of [-1, 1]) {
        const ex = Math.round(cx + side * 9.5), ey = Math.round(cy - 2.2);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 3.3) data[(ey + dy) * S + (ex + dx)] = d < 1.5 ? EYE[2] : d < 2.6 ? EYE[1] : EYE[0];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapboss_hi;
},
function(){
const deckcards_hi = (() => {
  // 手札デッキ　12fps・42コマ
  const S = 160;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0f152d");
  const STOCK = new Uint32Array([hex("#9aa7c2"), hex("#ced7ea"), hex("#eef2fa"), hex("#ffffff")]);
  const BACK = new Uint32Array([hex("#112c68"), hex("#1c4ca8"), hex("#3276dc"), hex("#68b4ff")]);
  const GOLD = hex("#ffd456");
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const cMask = new Uint8Array(S * S);

  function drawCard(cx, cy, ang, litBorder) {
    const hw = 24.5, hh = 35.0;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    cMask.fill(0);
    const x0 = Math.max(12, Math.floor(cx - 46)), x1 = Math.min(S - 13, Math.ceil(cx + 46));
    const y0 = Math.max(12, Math.floor(cy - 46)), y1 = Math.min(S - 13, Math.ceil(cy + 46));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
        const qx = Math.abs(lx) - (hw - 4.5), qy = Math.abs(ly) - (hh - 4.5);
        if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) <= 4.5) {
          cMask[y * S + x] = 1;
        }
      }
    }
    // Internal dark separation border over previously drawn cards
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      const row = y * S;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = row + x;
        if (cMask[idx]) continue;
        if (maskBuf[idx] && (cMask[idx - 1] || cMask[idx + 1] || cMask[idx - S] || cMask[idx + S])) {
          colBuf[idx] = OUT_D;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (!cMask[idx]) continue;
        const dx = x - cx;
        const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
        const ax = Math.abs(lx), ay = Math.abs(ly);
        if (ax > hw - 5.2 || ay > hh - 5.2) {
          colBuf[idx] = litBorder ? STOCK[3] : (lx > 12 || ly > 20 ? STOCK[0] : STOCK[2]);
        } else if (ax > hw - 7.6 || ay > hh - 7.6) {
          colBuf[idx] = BACK[0];
        } else {
          // Geometric blue diamond lattice card back (no text or numbers!)
          const dC = ax / 12.8 + ay / 18.8;
          if (dC < 0.44) colBuf[idx] = GOLD;
          else if (Math.abs(dC - 0.85) < 0.22) colBuf[idx] = BACK[3];
          else if (((Math.round(lx + 40) + Math.round(ly + 40)) % 9) < 2) colBuf[idx] = BACK[3];
          else colBuf[idx] = dither(BACK, Math.max(0.1, 0.72 - dC * 0.36), x, y);
        }
        maskBuf[idx] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.26) % 1;
    colBuf.fill(0);
    maskBuf.fill(0);

    const slide = u < 0.72 ? Math.sin((u / 0.72) * Math.PI) : 0;
    const lift = Math.round(slide * 18.5);
    drawCard(50.5, 96.5, -0.34, false);
    drawCard(108.5, 96.5, 0.34, false);
    drawCard(79.5, 88.0 - lift, 0.0, slide > 0.35);

    // Crisp corner white star when hero card reaches apex
    if (slide > 0.70) {
      const gx = 56, gy = 52 - lift + 2;
      for (let i = -5; i <= 5; i++) {
        colBuf[gy * S + (gx + i)] = STOCK[3]; maskBuf[gy * S + (gx + i)] = 1;
        colBuf[(gy + i) * S + gx] = STOCK[3]; maskBuf[(gy + i) * S + gx] = 1;
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deckcards_hi;
},
function(){
const equipslot_hi = (() => {
  // 装備スロット　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0f1224");
  const GOLD = new Uint32Array([
    hex("#6b3e0b"), hex("#a46414"), hex("#d89620"), hex("#fcc63c"),
    hex("#fff09c"), hex("#ffffff")
  ]);
  const SLOT = new Uint32Array([hex("#0d1534"), hex("#14214d"), hex("#1e316c"), hex("#284086")]);
  const SIL = new Uint32Array([hex("#35497a"), hex("#4d69a6"), hex("#6e91cf"), hex("#9fc0f2")]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function roundBoxDist(dx, dy, hw, hh, r) {
    const qx = Math.abs(dx) - (hw - r), qy = Math.abs(dy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const cx = 79.5, cy = 79.5;
  const base = new Uint32Array(S * S);
  const swordMask = new Uint8Array(S * S);
  const swordCore = new Uint8Array(S * S);

  for (let y = 18; y < S - 18; y++) {
    for (let x = 18; x < S - 18; x++) {
      const dx = x - cx, dy = y - cy;
      const d = roundBoxDist(dx, dy, 59.0, 59.0, 17.6);
      if (d > 1.4) continue;
      const idx = y * S + x;
      if (d > 0) { base[idx] = OUT_D; continue; }
      const lit = -(dx * 0.5 + dy * 0.7) / 59;
      if (d > -10.8) {
        const ridge = 1 - Math.abs((d + 5.4) / 5.4);
        base[idx] = dither(GOLD, 0.30 + lit * 0.40 + ridge * 0.24, x, y);
      } else if (d > -13.8) {
        base[idx] = OUT_D;
      } else {
        base[idx] = dither(SLOT, Math.max(0, 0.85 - Math.hypot(dx, dy) / 55 * 0.80), x, y);
      }
    }
  }

  // Precompute diagonal sword silhouette inside empty slot
  const ox = 48.0, oy = 110.0;
  const dirX = 0.7071, dirY = -0.7071;
  const prpX = -0.7071, prpY = -0.7071;
  for (let a = 26; a <= 89; a += 0.45) {
    const hw = a > 70 ? 8.2 * Math.max(0, 1 - (a - 70) / 20) : 8.2;
    for (let p = -hw; p <= hw; p += 0.45) {
      const ix = Math.round(ox + dirX * a + prpX * p), iy = Math.round(oy + dirY * a + prpY * p);
      swordMask[iy * S + ix] = 1;
      if (Math.abs(p) < hw * 0.5) swordCore[iy * S + ix] = 1;
    }
  }
  for (let p = -17; p <= 17; p += 0.45) {
    for (let a = 20; a <= 26; a += 0.45) {
      const ix = Math.round(ox + dirX * a + prpX * p), iy = Math.round(oy + dirY * a + prpY * p);
      swordMask[iy * S + ix] = 1; swordCore[iy * S + ix] = 1;
    }
  }
  for (let a = 5; a <= 20; a += 0.45) {
    for (let p = -4.2; p <= 4.2; p += 0.45) {
      const ix = Math.round(ox + dirX * a + prpX * p), iy = Math.round(oy + dirY * a + prpY * p);
      swordMask[iy * S + ix] = 1;
    }
  }
  for (let dy = -5.5; dy <= 5.5; dy += 0.5) {
    for (let dx = -5.5; dx <= 5.5; dx += 0.5) {
      if (Math.hypot(dx, dy) <= 5.4) {
        const ix = Math.round(ox + dx), iy = Math.round(oy + dy);
        swordMask[iy * S + ix] = 1; swordCore[iy * S + ix] = 1;
      }
    }
  }

  const rivets = [[35, 35], [124, 35], [124, 124], [35, 124]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const silP = 0.5 + 0.5 * Math.sin(phase);
    data.set(base);

    const cMain = silP > 0.65 ? SIL[3] : silP > 0.3 ? SIL[2] : SIL[1];
    const cEdge = silP > 0.65 ? SIL[2] : SIL[0];
    for (let y = 40; y < 120; y++) {
      const row = y * S;
      for (let x = 40; x < 120; x++) {
        const idx = row + x;
        if (swordMask[idx]) data[idx] = swordCore[idx] ? cMain : cEdge;
      }
    }

    const active = Math.floor((t / N) * 4) & 3;
    for (let i = 0; i < 4; i++) {
      const [rx, ry] = rivets[i];
      const lit = i === active;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.4) continue;
          const idx = (ry + dy) * S + (rx + dx);
          if (d > 4.0) data[idx] = lit ? GOLD[3] : GOLD[0];
          else data[idx] = lit ? GOLD[5] : dither(GOLD, 0.58 - (dx + dy) * 0.08, rx + dx, ry + dy);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equipslot_hi;
},
function(){
const levelupbadge_hi = (() => {
  // レベルアップ印　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#301a07");
  const GOLD = new Uint32Array([
    hex("#76410b"), hex("#b26814"), hex("#e29e20"), hex("#fcc83a"),
    hex("#ffe982"), hex("#fff7c2"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (GOLD.length - 1) + d);
    return GOLD[i < 0 ? 0 : i >= GOLD.length ? GOLD.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  function drawStar(cx, cy, rOut, tw) {
    const arm = rOut * (0.75 + 0.35 * tw);
    const ai = Math.ceil(arm);
    for (let dy = -ai; dy <= ai; dy++) {
      for (let dx = -ai; dx <= ai; dx++) {
        if (Math.pow(Math.abs(dx) / arm, 0.58) + Math.pow(Math.abs(dy) / arm, 0.58) > 1.0) continue;
        const v = tw > 0.62 ? 1.0 : 0.92 - Math.hypot(dx, dy) / arm * 0.52;
        mark(cx + dx, cy + dy, dither(Math.min(1, v), Math.round(cx + dx), Math.round(cy + dy)));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const cx = 79.5;
    const boost = Math.pow(Math.max(0, Math.sin(phase)), 1.6);
    const tipY = Math.round(30 - boost * 9.5);
    const headBot = Math.round(73 - boost * 7.0);
    const shaftBot = 128;
    const halfHead = 38.8, halfShaft = 18.8;
    const sheenY = shaftBot - (t / N) * 102;

    // 1. Sculpted golden arrowhead
    for (let y = tipY; y <= headBot; y++) {
      const u = (y - tipY) / Math.max(1, headBot - tipY);
      const hw = halfHead * u;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let v = 0.58 - nx * 0.38 - (y >= headBot - 2 ? 0.24 : 0);
        if (boost > 0.45 && (nx < 0.24 || u < 0.46)) v = 1.0;
        if (Math.abs(y - sheenY) < 9.5 && nx < 0.45) v = 1.0;
        mark(x, y, dither(Math.min(1, Math.max(0, v)), x, y));
      }
    }

    // 2. Thick beveled golden arrow shaft with traveling sheen band
    for (let y = headBot + 1; y <= shaftBot; y++) {
      for (let x = Math.ceil(cx - halfShaft); x <= Math.floor(cx + halfShaft); x++) {
        const nx = (x - cx) / halfShaft;
        let v = 0.56 - nx * 0.36 - (y >= shaftBot - 3 ? 0.22 : 0);
        if (Math.abs(y - sheenY) < 9.5 && nx < 0.48) v = 1.0;
        mark(x, y, dither(Math.min(1, Math.max(0, v)), x, y));
      }
    }

    // 3. Alternating twinkling flanking 4-point stars
    drawStar(34.0, 99.0, 14.5, Math.max(0, Math.sin(phase * 2)));
    drawStar(124.0, 85.0, 14.5, Math.max(0, Math.sin(phase * 2 + Math.PI)));

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return levelupbadge_hi;
},
function(){
const questcomplete_hi = (() => {
  // クエスト達成印　12fps・42コマ
  const S = 160;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0d2616");
  const GREEN = new Uint32Array([
    hex("#104422"), hex("#1c7436"), hex("#32ae4c"), hex("#68dc6e"), hex("#b4f8b0"), hex("#ffffff")
  ]);
  const GOLD = new Uint32Array([
    hex("#76410b"), hex("#b26814"), hex("#e29e20"), hex("#fcc83a"), hex("#fff0a8"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 35.0 + v * 146;
    if (v < 0.56) return 47.0;
    return 47.0 * Math.pow(Math.max(0, 1 - (v - 0.56) / 0.44), 0.72);
  }

  const cx = 79.5, topY = 23, shH = 113;
  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  function drawCheck(progress) {
    const p0 = [48.0, 79.0], p1 = [70.5, 101.0], p2 = [112.0, 52.0];
    const len1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const len2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const total = len1 + len2;
    const drawn = progress * total;
    const thick = 8.4;
    const pts = [];
    for (let i = 0; i <= 140; i++) {
      const d = (i / 140) * total;
      if (d > drawn) break;
      if (d <= len1) {
        const u = d / len1;
        pts.push([p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u]);
      } else {
        const u = (d - len1) / len2;
        pts.push([p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u]);
      }
    }
    if (!pts.length) return;
    const rOut = thick + 2.4;
    for (const [px, py] of pts) {
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist <= rOut && dist > thick - 0.5) mark(px + dx, py + dy, OUT_D);
        }
      }
    }
    for (const [px, py] of pts) {
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > thick) continue;
          const v = 0.62 - (dy / thick) * 0.40 - (dx / thick) * 0.14;
          mark(px + dx, py + dy, dither(GOLD, Math.min(1, Math.max(0, v)), Math.round(px + dx), Math.round(py + dy)));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.56) % 1;
    colBuf.fill(0);
    maskBuf.fill(0);

    let progress = 1.0, flash = 0;
    if (u < 0.42) progress = Math.min(1, u / 0.36);
    else if (u < 0.72) flash = Math.sin(((u - 0.42) / 0.30) * Math.PI);

    // 1. Broad emerald shield-ribbon banner with inner gold stitching trim
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHW(v);
      if (hw < 0.6) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dx = x - cx, ad = Math.abs(dx);
        const rim = ad > hw - 8.5 || v < 0.085 || v > 0.90;
        if (rim) {
          const gv = (dx < 0 && v < 0.65 ? 0.64 : dx > hw * 0.3 || v > 0.65 ? 0.22 : 0.44) + flash * 0.32;
          mark(x, y, dither(GREEN, Math.min(1, gv), x, y));
        } else if (ad > hw - 11.4 || Math.abs(v - 0.095) < 0.024) {
          mark(x, y, GOLD[2]);
        } else {
          let gv = (dx < 0 ? 0.58 : 0.38) + flash * 0.36;
          if (v < 0.22 && dx < 14) gv += 0.22;
          mark(x, y, dither(GREEN, Math.min(1, gv), x, y));
        }
      }
    }

    // 2. Thick beveled golden checkmark
    drawCheck(progress);

    // 3. White sparkle star above checkmark tip when banner flashes
    if (flash > 0.35) {
      const gx = 113, gy = 42;
      for (let i = -5; i <= 5; i++) {
        mark(gx + i, gy, Math.abs(i) < 3 ? GOLD[5] : GOLD[4]);
        mark(gx, gy + i, Math.abs(i) < 3 ? GOLD[5] : GOLD[4]);
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return questcomplete_hi;
}
]);
