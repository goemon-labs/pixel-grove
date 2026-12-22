window.pixelBatch("3551-mono",[
function(){
const mangrove_tidal_flat_mono = (() => {
  // マングローブの干潟 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);
  const rootInk = new Uint8Array(S * S);
  const rootPart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function archRoot(x0, y0, x1, y1, mx, my, thick, lid) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const u = 1 - k;
      const x = u * u * x0 + 2 * u * k * mx + k * k * x1;
      const y = u * u * y0 + 2 * u * k * my + k * k * y1;
      const r = thick * (1 - 0.34 * k);
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= r) {
            const px = Math.round(x + dx), py = Math.round(y + dy);
            let dens = 7.5;
            if (dx < -r * 0.25 && dy < -r * 0.1) dens = 1.8;
            else if (dx > r * 0.2 || dy > r * 0.3) dens = 12.2;
            if (((Math.round(i * 0.6) + Math.round(dx)) & 7) === 0 && dd < r * 0.75) dens += 3.5;
            setPx(px, py, bd(px, py, dens), lid);
          }
        }
      }
    }
  }

  // Precompute static mud cutaway, tidal water flat, and islets
  disc(78, 113, 56, 23, (dx, dy, d) => {
    if (dy < -2) return null;
    const px = 78 + dx, py = 113 + dy;
    let dens = 10.5;
    if (dy > 11 || d > 0.9) dens = 14.5;
    else if (((px + py * 3) & 11) < 2) dens = 6.5;
    else if (dx < -16) dens = 8.0;
    return [bd(px, py, dens), 1];
  });
  disc(78, 105, 56, 22, (dx, dy, d) => {
    const px = 78 + dx, py = 105 + dy;
    let dens = 4.6;
    if (d > 0.92 && dy > 4) dens = 11.2;
    else if ((dx < -32 && dy < -2 && d > 0.65) || (dx > 32 && dy > -5 && d > 0.68)) dens = 10.2;
    else if (dy < -7 && Math.abs(dx) < 34) dens = 1.6;
    else if (d > 0.78) dens = 7.4;
    if (Math.abs((py + Math.round(Math.sin(px * 0.14) * 1.2)) % 6) === 0 && d < 0.85) dens = 1.2;
    if (((px + py * 2) % 13 === 0) && dy < 8) dens = 0.0;
    return [bd(px, py, dens), 2];
  });
  disc(46, 98, 15, 6.5, (dx, dy) => [bd(46 + dx, 98 + dy, dy < -1 ? 5.0 : 11.0), 3]);
  disc(109, 101, 13, 5.8, (dx, dy) => [bd(109 + dx, 101 + dy, dy < -1 ? 5.0 : 11.2), 3]);
  disc(78, 92, 16, 6.8, (dx, dy) => [bd(78 + dx, 92 + dy, dy < -1.5 ? 5.5 : 12.0), 3]);
  baseInk.set(ink); basePart.set(part);

  // Precompute static mangrove roots and trunk layer to composite over water ripples
  ink.fill(0); part.fill(0);
  archRoot(70, 74, 51, 102, 53, 78, 3.2, 5);
  archRoot(86, 74, 105, 102, 103, 78, 3.2, 5);
  archRoot(76, 76, 65, 99, 67, 83, 2.7, 5);
  for (let y = 44; y <= 82; y++) {
    const cx = 78 + Math.sin((y - 44) * 0.095) * 4.5;
    const hw = 5.4 + (y - 44) * 0.18;
    for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
      const u = x / hw;
      const px = Math.round(cx + x);
      let dens = 7.8;
      if (u < -0.3) dens = 2.2;
      else if (u > 0.35) dens = 12.6;
      if ((Math.abs(x) === 2 || Math.abs(x) === 4) && (y % 7 < 4)) dens += 4.5;
      setPx(px, y, bd(px, y, dens), 6);
    }
  }
  archRoot(75, 53, 50, 44, 62, 46, 3.3, 6);
  archRoot(81, 52, 106, 42, 94, 44, 3.3, 6);
  archRoot(73, 73, 36, 107, 42, 81, 3.8, 7);
  archRoot(74, 76, 55, 115, 59, 93, 3.6, 8);
  archRoot(78, 76, 78, 117, 76, 95, 3.8, 9);
  archRoot(82, 76, 97, 115, 93, 91, 3.6, 10);
  archRoot(83, 73, 119, 106, 111, 79, 3.8, 11);
  const rootFeet = [[36, 107], [55, 115], [78, 117], [97, 115], [119, 106], [51, 102], [105, 102]];
  for (const [fx, fy] of rootFeet) {
    for (let dx = -4; dx <= 4; dx++) setPx(fx + dx, fy + 2, Math.abs(dx) > 1 ? 1 : 2, 200);
  }
  rootInk.set(ink); rootPart.set(part);

  // Precompute canopy sprites keyed by rounded [sway, sway2]
  const canopyCache = new Map();
  function getCanopy(sway, sway2) {
    const key = (sway + 8) * 32 + (sway2 + 8);
    let cached = canopyCache.get(key);
    if (cached) return cached;
    const ci = new Uint8Array(S * S);
    const cp = new Uint8Array(S * S);
    const put = (x, y, col, lid) => {
      const ix = Math.round(x), iy = Math.round(y);
      if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
      const idx = iy * S + ix;
      ci[idx] = col; cp[idx] = lid;
    };
    const puffs = [
      [50 + sway2, 49, 23, 15.5, 12],
      [106 + sway2, 49, 23, 15.5, 13],
      [78 + sway, 46, 25, 13.5, 14],
      [59 + sway, 32, 21, 15.0, 15],
      [97 + sway, 34, 22, 15.0, 16],
      [78 + sway, 35, 29, 19.5, 17],
    ];
    for (const [px0, py0, rx, ry, lid] of puffs) {
      const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
      const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
      for (let dy = y0; dy <= y1; dy++) {
        for (let dx = x0; dx <= x1; dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d <= 1.0) {
            const ang = Math.atan2(dy / ry, dx / rx);
            const scallop = 0.08 * Math.sin(ang * 9 + lid);
            if (d > 0.93 + scallop) continue;
            const px = Math.round(px0 + dx), py = Math.round(py0 + dy);
            const lum = -dy / ry - dx / (rx * 2.1) + (d < 0.5 ? 0.25 : 0);
            const tuft = Math.sin(dx * 0.55 + dy * 0.2) * Math.cos(dy * 0.55);
            let dens = 7.4 - lum * 6.5 - tuft * 1.6;
            if (lum > 0.58) dens = 0.0;
            else if (d > 0.82 && dy > 2) dens = 13.8;
            put(px, py, bd(px, py, dens), lid);
          }
        }
      }
    }
    const glints = [
      [64 + sway, 22], [75 + sway, 19], [86 + sway, 22],
      [48 + sway2, 39], [102 + sway2, 39], [66 + sway, 33],
    ];
    for (const [gx, gy] of glints) {
      for (let i = -3; i <= 3; i++) {
        put(gx + i, gy + (Math.abs(i) > 1 ? 1 : 0), 1, 200);
        put(gx + i, gy + (Math.abs(i) > 1 ? 2 : 1), 2, 200);
      }
    }
    const drops = [[48 + sway2, 64], [104 + sway2, 64], [66 + sway, 59]];
    for (const [dx, dy] of drops) {
      for (let j = 0; j < 7; j++) {
        put(dx - 1, dy + j, j < 4 ? 1 : 2, 18);
        put(dx, dy + j, 2, 18);
      }
    }
    cached = [ci, cp];
    canopyCache.set(key, cached);
    return cached;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 2.4);
    const sway2 = Math.round(Math.sin(ph + 1.1) * 1.9);
    ink.set(baseInk); part.set(basePart);

    // Expanding crisp white ripple rings on shallow water
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const cx = k === 0 ? 58 : 98;
      const cy = k === 0 ? 111 : 112;
      const rx = 5 + rp * 18;
      const ry = 2.2 + rp * 6.5;
      if (rp < 0.88) {
        for (let a = 0; a < 48; a++) {
          const ang = (a / 48) * Math.PI * 2;
          const x = Math.round(cx + Math.cos(ang) * rx);
          const y = Math.round(cy + Math.sin(ang) * ry);
          if (Math.hypot((x - 78) / 50, (y - 105) / 18.5) <= 0.96) {
            setPx(x, y, 1, 200);
            if (rp < 0.55) setPx(x, y + 1, 2, 200);
          }
        }
      }
    }

    // Blit precomputed roots/trunk over water ripples
    for (let i = 0; i < S * S; i++) {
      if (rootInk[i]) { ink[i] = rootInk[i]; part[i] = rootPart[i]; }
    }
    // Blit cached swaying canopy layer
    const [ci, cp] = getCanopy(sway, sway2);
    for (let i = 0; i < S * S; i++) {
      if (ci[i]) { ink[i] = ci[i]; part[i] = cp[i]; }
    }

    flush();
    return canvas;
  };
})();
return mangrove_tidal_flat_mono;
},
function(){
const hydrothermal_vent_mono = (() => {
  // 深海熱水噴出孔 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function chimney(cx, baseY, topY, baseW, topW, lid) {
    const h = baseY - topY;
    for (let y = topY; y <= baseY; y++) {
      const k = (y - topY) / h;
      const hw = topW + (baseW - topW) * Math.pow(k, 0.85) + Math.sin(k * 10) * 2.2;
      const ihw = Math.ceil(hw);
      for (let x = -ihw; x <= ihw; x++) {
        const u = x / Math.max(1, hw);
        const px = Math.round(cx + x);
        let dens = 10.6;
        if (u < -0.45) dens = 2.6;
        else if (u < -0.15) dens = 6.2;
        else if (u > 0.3) dens = 14.2;
        // rocky mineral ribs / ridges
        if ((y - topY) % 11 === 0 && Math.abs(u) < 0.78) dens = 14.8;
        if ((y - topY) % 11 === 1 && u < 0.1) dens = 2.2;
        if (y < topY + 9 && u < -0.1) dens = 1.0;
        setPx(px, y, bd(px, y, dens), lid);
      }
    }
    disc(cx, topY, topW + 1.5, 5.4, (dx, dy, d) => {
      const px = Math.round(cx + dx), py = Math.round(topY + dy);
      if (d < 0.58) return [dy > 0 ? 1 : bd(px, py, 3.0), lid + 1];
      return [bd(px, py, dy < 0 ? 1.5 : 14.0), lid];
    });
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0); part.fill(0);

    // Rising billowing dark thermal smoke plume (part 1..9)
    for (let i = 0; i < 9; i++) {
      const p = ((t / N) + i / 9) % 1;
      const sx = 78 + Math.sin(p * Math.PI * 2.5 + i * 1.1) * (4 + p * 10) + p * 4.5;
      const sy = 67 - p * 49;
      const r = 7 + Math.sin(p * Math.PI) * 8.2 + p * 2.8;
      if (sy > 15) {
        disc(sx, sy, r * 1.1, r * 0.88, (dx, dy, d) => {
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          let dens = 13.6;
          if (d > 0.72 && dy < 0 && dx < 0) dens = 3.2;
          else if (d > 0.62 && dx < 0) dens = 8.4;
          else if (dx > 0 && dy > 0) dens = 15.0;
          return [bd(px, py, dens), 1];
        });
      }
    }
    // Secondary smoke puffs from left chimney
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i / 4 + 0.12) % 1;
      const sx = 46 + Math.sin(p * Math.PI * 2 + i) * 4.5 - p * 3.0;
      const sy = 86 - p * 33;
      const r = 4.2 + p * 5.0;
      disc(sx, sy, r, r * 0.85, (dx, dy, d) => {
        const px = Math.round(sx + dx), py = Math.round(sy + dy);
        return [bd(px, py, d > 0.64 && dx < 0 ? 5.2 : 12.6), 2];
      });
    }

    // Rocky seafloor mound base (part 10)
    disc(78, 120, 55, 19, (dx, dy, d) => {
      if (dy < -2) return null;
      const px = 78 + dx, py = 120 + dy;
      return [bd(px, py, d > 0.86 || dy > 10 ? 14.2 : dy < 2 && dx < 12 ? 5.5 : 9.8), 10];
    });
    disc(78, 114, 53, 18, (dx, dy, d) => {
      const crag = Math.sin(dx * 0.18) * 0.04;
      if (d + crag > 0.98) return null;
      const px = 78 + dx, py = 114 + dy;
      let dens = 8.8;
      if (dy < -7 && dx < 24) dens = 2.6;
      else if (dy < -2) dens = 5.4;
      else if (dy > 6) dens = 13.6;
      if (((px - py) & 15) === 0) dens += 3.2;
      return [bd(px, py, dens), 10];
    });

    // Side rock buttresses (part 11, 12)
    disc(40, 112, 17, 10.5, (dx, dy) => [bd(40 + dx, 112 + dy, dy < -3 && dx < 3 ? 2.5 : dy > 3 ? 13.5 : 8.5), 11]);
    disc(116, 112, 19, 11.5, (dx, dy) => [bd(116 + dx, 112 + dy, dy < -3 && dx < 0 ? 4.5 : dy > 3 ? 14.0 : 9.2), 12]);

    // Three black-smoker chimneys
    chimney(46, 114, 89, 10.0, 5.2, 14);
    chimney(108, 116, 93, 10.8, 5.6, 16);
    chimney(78, 116, 68, 17.2, 8.8, 18);

    // Bright vent glow pulse inside main throat
    const pulseW = Math.sin(ph * 2) > 0.15 ? 4 : 2;
    for (let dx = -pulseW; dx <= pulseW; dx++) {
      setPx(78 + dx, 68, 1, 200);
      if (Math.abs(dx) < pulseW) setPx(78 + dx, 69, 1, 200);
    }

    // Crisp white rising bubbles with black outline halo
    const bubbles = [
      [64, 0.00, 3.0], [93, 0.22, 3.4], [74, 0.44, 2.3],
      [86, 0.61, 2.9], [52, 0.78, 2.4], [101, 0.33, 2.6],
      [82, 0.88, 2.2],
    ];
    for (const [bx0, off, br] of bubbles) {
      const p = ((t / N) + off) % 1;
      const by = 91 - p * 74;
      const bx = bx0 + Math.sin(p * Math.PI * 3 + off * 9) * 4.5;
      if (by > 12 && by < 109) {
        disc(bx, by, br, br, (dx, dy, d) => {
          if (d > 0.72) return [2, 205];
          return [dy < 0 || dx < 0 ? 1 : 2, 205];
        });
      }
    }

    flush();
    return canvas;
  };
})();
return hydrothermal_vent_mono;
},
function(){
const frozen_waterfall_wall_mono = (() => {
  // 氷瀑の絶壁 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  const icicles = [
    [40, 34, 98, 7.6], [50, 29, 112, 9.2], [61, 27, 102, 8.0],
    [72, 25, 121, 10.2], [85, 25, 116, 9.6], [97, 27, 104, 8.4],
    [108, 29, 110, 8.4], [118, 35, 93, 6.8],
    [44, 42, 87, 5.8], [65, 38, 110, 6.2], [90, 36, 114, 6.8],
    [112, 40, 89, 5.4],
  ];
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -20 + (t / N) * 184;
    ink.fill(0); part.fill(0);

    // Tall craggy dark cliff wall (part 1)
    for (let y = 21; y <= 126; y++) {
      const k = (y - 21) / 105;
      const half = 46 + Math.sin(k * 3.1) * 6.5 + (k > 0.72 ? (k - 0.72) * 38 : 0);
      const xL = Math.round(78 - half);
      const xR = Math.round(78 + half);
      for (let x = xL; x <= xR; x++) {
        if (y < 29 && (x < 40 || x > 116)) continue;
        if (y > 121 && Math.abs(x - 78) > 46) continue;
        let dens = 10.6;
        if (x < xL + 8 || (y < 32 && x < 88)) dens = 6.2;
        if (x > xR - 10 || y > 110) dens = 13.8;
        if (((x * 5 + y * 3) & 15) === 0) dens = 15.0;
        if (y % 9 === 0 && (x < xL + 10 || x > xR - 10)) dens = 15.5;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // Frozen basin slab at foot (part 2)
    disc(78, 122, 50, 13, (dx, dy, d) => {
      const px = 78 + dx, py = 122 + dy;
      let dens = 5.4;
      if (dy > 5.5) dens = 12.6;
      else if (d > 0.85) dens = 9.0;
      else if (dy < -2.5) dens = 1.6;
      return [bd(px, py, dens), 2];
    });

    // Deep vertical ice chasm behind columns (part 3)
    for (let y = 33; y <= 116; y++) {
      for (let x = 38; x <= 118; x++) {
        const dens = (x < 44 || x > 112) ? 14.8 : 11.4;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }

    // Snowy crest cap draped flush across top of cliff (part 4)
    disc(78, 25, 45, 11.5, (dx, dy, d) => {
      const px = 78 + dx, py = 25 + dy;
      const dens = dy > 5 ? 5.2 : (dy < -1 || d < 0.55 ? 0.0 : 1.6);
      return [bd(px, py, dens), 4];
    });
    disc(46, 31, 18, 9.5, (dx, dy) => [bd(46 + dx, 31 + dy, dy < 0 ? 0.0 : 2.6), 4]);
    disc(110, 31, 18, 9.5, (dx, dy) => [bd(110 + dx, 31 + dy, dy < 0 ? 0.0 : 3.6), 4]);

    // Huge overlapping crystalline icicles with sliding diagonal white gloss
    for (let idx = 0; idx < icicles.length; idx++) {
      const [cx, topY, botY, w] = icicles[idx];
      const h = botY - topY;
      const lid = 5 + idx;
      for (let y = topY; y <= botY; y++) {
        const k = (y - topY) / h;
        const hw = Math.max(1, w * (1 - 0.72 * Math.pow(k, 1.32)) + Math.sin(k * 9 + cx) * 0.9);
        const ihw = Math.ceil(hw);
        for (let x = -ihw; x <= ihw; x++) {
          const px = Math.round(cx + x);
          const u = x / Math.max(1, hw);
          let dens = 4.6;
          if (u < -0.35) dens = 0.6;
          else if (u < 0.05) dens = 2.4;
          else if (u > 0.45) dens = 9.8;
          if (y < topY + 8 && u < 0.25) dens = 0.0;
          // vertical crystalline refraction lines
          if (Math.abs(u + 0.15) < 0.12 && y % 6 < 4) dens = 0.0;
          // diagonal sweeping specular sheen band
          const diag = (px + (y - 25) * 0.68) - sweep;
          if (Math.abs(diag) < 4.5) dens = 0.0;
          else if (Math.abs(diag) < 8.5 && u < 0.5) dens = Math.min(dens, 1.4);
          setPx(px, y, bd(px, y, dens), lid);
        }
      }
    }

    // Crisp cold mist puffs drifting across the bottom (part 25)
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = 38 + p * 80;
      const my = 119 - Math.sin(p * Math.PI) * 10.5 + (i % 2) * 4;
      const r = 5.5 + Math.sin(p * Math.PI) * 5.2;
      disc(mx, my, r * 1.35, r * 0.72, (dx, dy, d) => {
        const px = Math.round(mx + dx), py = Math.round(my + dy);
        return [bd(px, py, dy < 0 || d < 0.6 ? 0.0 : 2.8), 25 + i];
      });
    }

    flush();
    return canvas;
  };
})();
return frozen_waterfall_wall_mono;
},
function(){
const tide_pool_rocks_mono = (() => {
  // 潮だまりの磯岩 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy, 1, 200);
      setPx(cx, cy + i, 1, 200);
    }
    setPx(cx - 1, cy - 1, 1, 200);
    setPx(cx + 1, cy + 1, 1, 200);
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0); part.fill(0);

    // Oblique top-down wet rock mound underside (part 1)
    disc(78, 91, 59, 36, (dx, dy, d) => {
      if (dy < 0) return null;
      const px = 78 + dx, py = 91 + dy;
      return [bd(px, py, d > 0.85 || dy > 21 ? 14.0 : 10.2), 1];
    });
    // Main wet rocky outcrop plateau (part 2)
    disc(78, 78, 59, 40, (dx, dy, d) => {
      const lump = Math.sin(dx * 0.12 + dy * 0.07) * 0.07 + Math.cos(dx * 0.08 - dy * 0.11) * 0.06;
      if (d + lump > 0.99) return null;
      const px = 78 + dx, py = 78 + dy;
      let dens = 9.4;
      if (d > 0.85 || (dy > 18 && dx > -18)) dens = 13.8;
      else if (dy < -16 && dx < 26) dens = 5.4;
      if (((px + py * 2) & 15) === 0) dens -= 3.0;
      return [bd(px, py, dens), 2];
    });

    // Raised wet boulder ridges surrounding tide pool (part 3..7)
    const boulders = [
      [38, 63, 21, 17], [67, 44, 27, 14], [109, 55, 23, 16],
      [118, 86, 19, 18], [38, 93, 21, 16],
    ];
    for (let bi = 0; bi < boulders.length; bi++) {
      const [bx, by, rx, ry] = boulders[bi];
      disc(bx, by, rx, ry, (dx, dy, d) => {
        const px = bx + dx, py = by + dy;
        let dens = 8.8;
        if (dy < -ry * 0.35 && dx < rx * 0.3) dens = 0.8;
        else if (dy < 0 && dx < rx * 0.45) dens = 4.6;
        else if (d > 0.78 || dy > ry * 0.32) dens = 13.6;
        return [bd(px, py, dens), 3 + bi];
      });
    }

    // Small moss tufts tucked on rocks (part 8, 9)
    disc(46, 51, 6.8, 4.4, (dx, dy) => [bd(46 + dx, 51 + dy, dy < 0 ? 3.2 : 11.4), 8]);
    disc(105, 46, 6.0, 3.8, (dx, dy) => [bd(105 + dx, 46 + dy, dy < 0 ? 3.2 : 11.4), 9]);

    // Recessed clear seawater tide pool basin (part 10)
    disc(78, 82, 37, 23.5, (dx, dy, d) => {
      const wob = Math.sin(dx * 0.15 - dy * 0.12) * 0.05;
      if (d + wob > 1.0) return null;
      const px = 78 + dx, py = 82 + dy;
      if (d > 0.88 && dy < 0) return [bd(px, py, 14.5), 10];
      if (d > 0.80) return [bd(px, py, 6.2), 10];
      if (d > 0.45 && dy > -2) return [bd(px, py, 2.8), 10];
      return [bd(px, py, 0.8), 10];
    });
    // Submerged smooth dark pebbles seen through clear water (part 11, 12)
    disc(63, 88, 6.2, 4.2, (dx, dy) => [bd(63 + dx, 88 + dy, 8.6), 11]);
    disc(97, 76, 5.2, 3.8, (dx, dy) => [bd(97 + dx, 76 + dy, 8.6), 12]);

    // Crisp bright five-armed starfish resting inside clear pool (part 13)
    const sx = 76, sy = 84;
    for (let a = 0; a < 5; a++) {
      const ang = -Math.PI / 2 + a * (Math.PI * 2 / 5);
      for (let r = 0; r <= 13.5; r += 0.5) {
        const px = sx + Math.cos(ang) * r;
        const py = sy + Math.sin(ang) * r * 0.72;
        const thick = r < 4.5 ? 4.8 : Math.max(2.0, 3.2 - (r - 4.5) * 0.14);
        disc(px, py, thick, thick * 0.85, () => [2, 13]);
      }
    }
    for (let a = 0; a < 5; a++) {
      const ang = -Math.PI / 2 + a * (Math.PI * 2 / 5);
      for (let r = 0; r <= 12.6; r += 0.5) {
        const px = sx + Math.cos(ang) * r;
        const py = sy + Math.sin(ang) * r * 0.72;
        const thick = r < 4.5 ? 3.5 : Math.max(1.1, 2.2 - (r - 4.5) * 0.14);
        disc(px, py, thick, thick * 0.85, (dx, dy, d) => {
          return [bd(Math.round(px + dx), Math.round(py + dy), d > 0.7 && dy > 0 ? 9.5 : 2.0), 13];
        });
      }
    }
    // Starfish center & arm bead highlights
    setPx(sx, sy, 1, 200);
    setPx(sx - 4, sy - 2, 1, 200);
    setPx(sx + 4, sy - 2, 1, 200);
    setPx(sx, sy - 6, 1, 200);

    // Expanding light ripples over clear pool surface
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const rx = 5 + rp * 24;
      const ry = 3.4 + rp * 14.5;
      if (rp < 0.88) {
        const steps = 60;
        for (let i = 0; i < steps; i++) {
          const ang = (i / steps) * Math.PI * 2;
          const x = Math.round(82 + Math.cos(ang) * rx);
          const y = Math.round(78 + Math.sin(ang) * ry);
          if (Math.hypot((x - 78) / 33.5, (y - 82) / 20.5) <= 0.96 && (i + t) % 3 !== 0) {
            setPx(x, y, 1, 200);
          }
        }
      }
    }

    // Wet rock surface specular sparkle glints
    if (Math.sin(ph) > 0.25) {
      sparkle(36, 52, 4);
      sparkle(108, 49, 3);
    }
    if (Math.cos(ph) > 0.35) {
      sparkle(63, 38, 4);
    }

    flush();
    return canvas;
  };
})();
return tide_pool_rocks_mono;
},
function(){
const crystal_cliff_ridge_mono = (() => {
  // 水晶の断崖 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function crystal(x0, y0, angle, len, width, dark, glint, lid) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const nx = -dy, ny = dx;
    const tipStart = len * 0.72;
    for (let s = 0; s <= len; s += 0.5) {
      const k = s > tipStart ? 1 - (s - tipStart) / (len - tipStart) : 1;
      const hw = width * k;
      for (let w = -hw; w <= hw; w += 0.5) {
        const px = Math.round(x0 + dx * s + nx * w);
        const py = Math.round(y0 + dy * s + ny * w);
        const u = w / Math.max(0.2, width);
        let dens = dark ? 6.8 : 2.8;
        if (u < -0.25) dens = dark ? 1.8 : 0.0;
        else if (u > 0.25) dens = dark ? 12.2 : 7.8;
        // crisp internal facet ridge line
        if (Math.abs(u + 0.05) < 0.09 && s > len * 0.14) dens = glint ? 0.0 : 14.0;
        if (Math.abs(u + 0.15) < 0.1 && s > len * 0.18 && glint) dens = 0.0;
        if (s > tipStart && u < 0.15) dens = 0.0;
        setPx(px, py, bd(px, py, dens), lid);
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy - 1, 2, 200);
      setPx(cx + i, cy + 1, 2, 200);
      setPx(cx - 1, cy + i, 2, 200);
      setPx(cx + 1, cy + i, 2, 200);
    }
    for (let i = -r; i <= r; i++) {
      setPx(cx + i, cy, 1, 200);
      setPx(cx, cy + i, 1, 200);
    }
  }
  const prisms = [
    [46, 97, -2.05, 40, 7.6, true],
    [61, 80, -1.72, 55, 9.6, false],
    [82, 74, -1.35, 61, 10.6, false],
    [101, 84, -1.05, 49, 8.8, true],
    [110, 103, -0.78, 36, 6.8, false],
    [72, 101, -1.52, 34, 7.2, true],
    [93, 108, -1.16, 30, 6.4, false],
  ];
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const active = Math.floor((t / N) * prisms.length) % prisms.length;
    ink.fill(0); part.fill(0);

    // Rugged dark cliff rock mass (part 1)
    disc(78, 110, 55, 25, (dx, dy, d) => {
      const px = 78 + dx, py = 110 + dy;
      const dens = (dy > 12 || d > 0.88) ? 14.0 : (dy < -6 && dx < 20 ? 7.8 : 11.2);
      return [bd(px, py, dens), 1];
    });
    disc(55, 97, 29, 21, (dx, dy) => [bd(55 + dx, 97 + dy, dy < -6 ? 7.2 : dy > 5 ? 14.2 : 11.0), 1]);
    disc(97, 99, 32, 23, (dx, dy) => [bd(97 + dx, 99 + dy, dy < -6 ? 7.6 : dy > 5 ? 14.2 : 11.4), 1]);
    disc(78, 84, 29, 19, (dx, dy) => [bd(78 + dx, 84 + dy, dy < -6 ? 7.0 : 11.0), 1]);

    // Hexagonal crystal columns with sequential gleaming white ridges
    for (let i = 0; i < prisms.length; i++) {
      const [x0, y0, ang, len, w, dark] = prisms[i];
      const glint = (i === active || i === (active + 1) % prisms.length);
      crystal(x0, y0, ang, len, w, dark, glint, 3 + i);
    }

    // Foreground rock shelf overlapping crystal bases (part 15, 16)
    disc(57, 110, 19, 9.5, (dx, dy) => [bd(57 + dx, 110 + dy, dy < -2 ? 7.2 : 13.8), 15]);
    disc(101, 112, 17, 8.8, (dx, dy) => [bd(101 + dx, 112 + dy, dy < -2 ? 8.2 : 14.2), 16]);

    // Crisp fractures on base rock
    for (let i = 0; i < 24; i++) {
      setPx(46 + i, Math.round(115 + Math.sin(i * 0.35) * 3.2), 2, 200);
      setPx(80 + i, Math.round(121 - i * 0.25), 2, 200);
    }

    // Star sparkle flash on currently active crystal tip
    const ap = prisms[active];
    const tx = Math.round(ap[0] + Math.cos(ap[2]) * (ap[3] * 0.86));
    const ty = Math.round(ap[1] + Math.sin(ap[2]) * (ap[3] * 0.86));
    sparkle(tx, ty, 6);

    // Two floating luminous crystal light motes
    const m1x = Math.round(42 + Math.sin(ph) * 4.5);
    const m1y = Math.round(42 + Math.cos(ph) * 6.0);
    const m2x = Math.round(118 + Math.cos(ph) * 4.2);
    const m2y = Math.round(50 + Math.sin(ph) * 5.8);
    sparkle(m1x, m1y, 3);
    sparkle(m2x, m2y, 3);

    flush();
    return canvas;
  };
})();
return crystal_cliff_ridge_mono;
},
function(){
const cenote_sinkhole_mono = (() => {
  // 泉の陥没穴セノーテ 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 2.0);
    ink.fill(0); part.fill(0);

    // Cutaway limestone outer cliff wall (part 1)
    for (let x = 21; x <= 135; x++) {
      const u = (x - 78) / 57;
      if (Math.abs(u) > 0.99) continue;
      const vMax = Math.sqrt(Math.max(0, 1 - u * u));
      const yTop = Math.round(67 + vMax * 30);
      const yBot = Math.round(90 + vMax * 36);
      for (let y = yTop; y <= yBot; y++) {
        let dens = 4.8;
        if (y > yBot - 8) dens = 10.6;
        else if (x < 50) dens = 2.0;
        else if (x > 106) dens = 9.4;
        if (y % 7 === 0) dens += 3.0;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // Upper grass plateau rim around sinkhole mouth (part 2)
    disc(78, 67, 57, 36, (dx, dy, d) => {
      const wob = Math.sin(dx * 0.14) * 0.04;
      if (d + wob > 0.99) return null;
      const px = 78 + dx, py = 67 + dy;
      let dens = 7.8;
      if (d > 0.88 && dy > 4) dens = 13.0;
      else if (dy < -13 && dx < 25) dens = 2.4;
      else if (dy < 0) dens = 4.6;
      if (((px * 3 + py * 5) & 7) === 0 && dy > -10) dens += 2.2;
      return [bd(px, py, dens), 2];
    });

    // Inner vertical limestone sinkhole cavity wall (part 3)
    disc(78, 67, 41, 26, (dx, dy, d) => {
      const px = 78 + dx, py = 67 + dy;
      let dens = 10.4;
      if (d > 0.91) dens = 1.6;
      else if (dy < 4) dens = dx > 10 ? 13.8 : 7.6;
      if (px % 7 === 0 && dy < 8) dens += 3.2;
      return [bd(px, py, dens), 3];
    });

    // Crystal-clear glowing blue pool deep inside hole (part 4)
    disc(78, 80, 36, 20.5, (dx, dy, d) => {
      const px = 78 + dx, py = 80 + dy;
      let dens = 1.2;
      if (d > 0.95) dens = 11.4;
      else if (d > 0.68) dens = 5.4;
      return [bd(px, py, dens), 4];
    });

    // Shimmering animated light rings on water surface
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const rx = 6 + rp * 23;
      const ry = 3.4 + rp * 11.8;
      if (rp < 0.85) {
        for (let i = 0; i < 44; i++) {
          const ang = (i / 44) * Math.PI * 2;
          const x = Math.round(82 + Math.cos(ang) * rx);
          const y = Math.round(82 + Math.sin(ang) * ry);
          if (Math.hypot((x - 78) / 33.5, (y - 80) / 18.5) <= 0.94 && (i + t) % 2 === 0) {
            setPx(x, y, 1, 200);
          }
        }
      }
    }

    // Diagonal crisp white sunbeam slanting into pool
    const beamShift = Math.sin(ph) * 2.4;
    for (let y = 29; y <= 84; y++) {
      const k = (y - 29) / 55;
      const bx = 55 + k * 29 + beamShift;
      const hw = 5.5 + k * 6.5;
      for (let x = Math.round(bx - hw); x <= Math.round(bx + hw); x++) {
        if (y < 48 && Math.abs(x - bx) > hw * 0.72) continue;
        if (y > 48 && Math.hypot((x - 78) / 39.5, (y - 69) / 25.5) > 1.0) continue;
        if (((x + y + (t >> 1)) & 1) === 0 || (Math.abs(x - bx) < 2.6 && k > 0.35)) {
          setPx(x, y, 1, 200);
        }
      }
    }

    // Grass tufts + dangling vines around upper lip (part 5..15)
    const vineXs = [48, 61, 76, 93, 106];
    const vineLens = [19, 25, 15, 23, 17];
    for (let i = 0; i < vineXs.length; i++) {
      const vx = vineXs[i];
      const vy0 = 42 + Math.round(Math.abs(vx - 78) * 0.25);
      for (let j = 0; j < vineLens[i]; j++) {
        const dx = j > 6 ? sway * (i % 2 === 0 ? 1 : -1) : 0;
        setPx(vx + dx, vy0 + j, 2, 5 + i);
        setPx(vx + dx + 1, vy0 + j, j % 2 === 0 ? 1 : 2, 5 + i);
        if (j % 5 === 3) {
          setPx(vx + dx + 2, vy0 + j, 1, 5 + i);
          setPx(vx + dx + 3, vy0 + j, 2, 5 + i);
        }
      }
    }
    const tufts = [[32, 61], [42, 42], [114, 44], [124, 65], [57, 95], [99, 95]];
    for (let i = 0; i < tufts.length; i++) {
      const [tx, ty] = tufts[i];
      disc(tx, ty, 6.8, 4.6, (dx, dy) => [bd(tx + dx, ty + dy, dy < 0 ? 1.8 : 10.6), 12 + i]);
    }

    flush();
    return canvas;
  };
})();
return cenote_sinkhole_mono;
},
function(){
const sunken_wreck_seabed_mono = (() => {
  // 沈没船のある海底 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function seaweed(bx, by, h, phase, ph, lid) {
    for (let j = 0; j < h; j++) {
      const k = j / h;
      const sx = Math.round(bx + Math.sin(ph + phase + k * 3.1) * (5.6 * k));
      const sy = by - j;
      const hw = k < 0.65 ? 2 : 1;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(sx + dx, sy, dx < 0 ? 1 : bd(sx + dx, sy, 9.8), lid);
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0); part.fill(0);

    // Bright sandy seabed diorama base (part 1)
    disc(78, 110, 57, 21, (dx, dy, d) => {
      const px = 78 + dx, py = 110 + dy;
      let dens = 2.6;
      if (dy > 10 || d > 0.9) dens = 8.4;
      else if (dy < -4 && Math.sin(dx * 0.14) > -0.2) dens = 0.8;
      if (((px * 5 + py * 7) & 15) === 0 && dy < 10) dens += 3.0;
      return [bd(px, py, dens), 1];
    });

    // Broken tilted wooden mast (part 2)
    for (let s = 0; s <= 55; s += 0.6) {
      const mx = 72 + s * 0.22;
      const my = 97 - s;
      for (let dx = -3; dx <= 3; dx++) {
        const dens = dx < -1 ? 2.4 : dx > 1 ? 12.8 : 7.8;
        setPx(mx + dx, my, bd(Math.round(mx + dx), Math.round(my), dens), 2);
      }
    }
    // Snapped tilted crossbeam yardarm (part 3)
    for (let s = -19; s <= 19; s += 0.6) {
      const sx = 80 + s;
      const sy = 63 + s * 0.35;
      setPx(sx, sy - 1, 1, 3);
      setPx(sx, sy, bd(Math.round(sx), Math.round(sy), 6.2), 3);
      setPx(sx, sy + 1, 2, 3);
      setPx(sx, sy + 2, 2, 3);
    }

    // Tilted sunken wooden ship hull half buried in sand (part 4)
    for (let u = -42; u <= 42; u += 0.7) {
      const curve = (u * u) / 126;
      const tilt = u * 0.26;
      const x = Math.round(78 + u);
      const topY = 82 + tilt + (u < -29 ? (u + 29) * 0.9 : 0);
      const botY = 112 + tilt * 0.35 - curve * 0.55;
      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        if (y > 114) continue;
        let dens = 8.4;
        if (y < topY + 4) dens = 2.0;
        else if ((y - Math.round(topY)) % 7 === 0) dens = 14.8;
        // Broken hull dark opening with exposed vertical ribs
        const inGap = u > 2 && u < 23 && y > topY + 4 && y < topY + 19;
        if (inGap) {
          dens = (Math.abs((u - 6) % 6) < 1.4) ? 2.5 : 15.6;
        }
        // Dark portholes on intact left bow
        if (Math.hypot(u + 21, y - (topY + 13)) < 4.5 || Math.hypot(u + 6, y - (topY + 15)) < 4.1) {
          dens = 15.6;
        }
        setPx(x, y, bd(x, y, dens), 4);
      }
    }

    // Sand drifts banked over lower hull edge (part 5, 6)
    disc(97, 112, 30, 10.5, (dx, dy) => [bd(97 + dx, 112 + dy, dy < -2 ? 0.6 : dy > 4 ? 7.8 : 2.8), 5]);
    disc(50, 112, 25, 9.5, (dx, dy) => [bd(50 + dx, 112 + dy, dy < -2 ? 0.6 : 2.8), 6]);

    // Small rocks beside wreck (part 7, 8)
    disc(38, 103, 11.5, 8.4, (dx, dy) => [bd(38 + dx, 103 + dy, dy < -2 && dx < 2 ? 4.2 : 11.8), 7]);
    disc(116, 103, 12.6, 8.8, (dx, dy) => [bd(116 + dx, 103 + dy, dy < -2 && dx < 2 ? 4.2 : 12.2), 8]);

    // Swaying seaweed fronds (part 9..12)
    seaweed(34, 101, 34, 0.0, ph, 9);
    seaweed(42, 103, 27, 1.4, ph, 10);
    seaweed(112, 99, 36, 0.8, ph, 11);
    seaweed(120, 103, 25, 2.2, ph, 12);

    // Rising white outlined air bubbles escaping hull gap
    const bubbles = [
      [86, 0.00, 3.0], [91, 0.25, 2.2], [82, 0.50, 2.6],
      [93, 0.70, 2.2], [88, 0.86, 3.2],
    ];
    for (const [bx0, off, br] of bubbles) {
      const p = ((t / N) + off) % 1;
      const by = 90 - p * 70;
      const bx = bx0 + Math.sin(p * Math.PI * 3 + off * 7) * 4.2;
      if (by > 14) {
        disc(bx, by, br, br, (dx, dy, d) => {
          if (d > 0.68) return [2, 200];
          return [1, 200];
        });
      }
    }

    flush();
    return canvas;
  };
})();
return sunken_wreck_seabed_mono;
},
function(){
const canyon_stone_bridge_mono = (() => {
  // 渓谷の天然岩橋 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sunX = 38 + (t / N) * 84;
    ink.fill(0); part.fill(0);

    // Back chasm mist wisps flowing calmly beneath natural arch (part 1)
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = 46 + p * 64;
      const my = 93 + Math.sin(p * Math.PI * 2 + i) * 5.2;
      disc(mx, my, 15, 5.8, (dx, dy) => [bd(mx + dx, my + dy, dy < 0 ? 0.0 : 2.6), 1]);
    }

    // Solid canyon rock floor spanning base (part 2)
    for (let y = 109; y <= 126; y++) {
      const k = (y - 109) / 17;
      for (let x = 29; x <= 127; x++) {
        if (k > 0.7 && (x < 38 || x > 118)) continue;
        let dens = y < 114 ? 9.8 : y > 120 ? 14.0 : 11.6;
        if (Math.abs(x - 78) < 21 && y < 114) dens = 14.6;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // Left steep stratified canyon cliff pillar (part 3)
    for (let y = 34; y <= 126; y++) {
      const k = (y - 34) / 92;
      const innerX = 59 - Math.sin(k * 2.1) * 7.4 + (y > 97 ? (y - 97) * 0.25 : 0);
      const outerX = 25 + (k < 0.2 ? (0.2 - k) * 29 : 0) - Math.sin(k * 2.4) * 3.4;
      for (let x = Math.round(outerX); x <= Math.round(innerX); x++) {
        const band = (y + Math.round(x * 0.08)) % 14;
        let dens = 7.4;
        if (band < 3) dens = 3.2;
        else if (band > 10) dens = 12.2;
        if (y < 42) dens = 1.6;
        if (x > innerX - 7) dens = 13.8;
        if (Math.abs(x - sunX) < 12 && y < 72 && band < 7) dens = 1.0;
        setPx(x, y, bd(x, y, dens), 3);
      }
    }

    // Right steep stratified canyon cliff pillar (part 4)
    for (let y = 32; y <= 126; y++) {
      const k = (y - 32) / 94;
      const innerX = 97 + Math.sin(k * 2.2) * 7.4 - (y > 97 ? (y - 97) * 0.25 : 0);
      const outerX = 131 - (k < 0.2 ? (0.2 - k) * 29 : 0) + Math.sin(k * 2.5) * 3.4;
      for (let x = Math.round(innerX); x <= Math.round(outerX); x++) {
        const band = ((y - Math.round(x * 0.08)) % 14 + 14) % 14;
        let dens = 7.8;
        if (band < 3) dens = 3.6;
        else if (band > 10) dens = 12.6;
        if (y < 40) dens = 1.8;
        if (x < innerX + 7) dens = 14.0;
        if (Math.abs(x - sunX) < 12 && y < 72 && band < 7) dens = 1.2;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }

    // Natural thin spanning sandstone arch bridge (part 5)
    for (let x = 42; x <= 114; x++) {
      const u = (x - 78) / 36;
      const topY = 44 + u * u * 8.0 + Math.sin(x * 0.18) * 1.2;
      const thick = 9.5 + u * u * 15.2;
      for (let y = Math.round(topY); y <= Math.round(topY + thick); y++) {
        let dens = 7.2;
        if (y < topY + 4) dens = Math.abs(x - sunX) < 15 ? 0.0 : 1.6;
        else if (y < topY + 7.5) dens = 3.6;
        else if (y > topY + thick - 4.5) dens = 14.2;
        else if (Math.abs(u) > 0.6 && (y % 8 === 0)) dens = 13.0;
        setPx(x, y, bd(x, y, dens), 5);
      }
    }

    // Front wispy fog ribbon gliding across valley floor (part 6)
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i / 4 + 0.15) % 1;
      const mx = 55 + p * 46;
      const my = 103 + Math.cos(ph + i * 1.6) * 3.4;
      disc(mx, my, 13, 4.8, (dx, dy) => [bd(mx + dx, my + dy, dy < 0 ? 0.0 : 2.2), 6]);
    }

    // Connecting base shadow rock mounds (part 7, 8)
    disc(46, 122, 25, 8.8, (dx, dy) => [bd(46 + dx, 122 + dy, dy < -2 ? 7.8 : 13.6), 7]);
    disc(110, 122, 25, 8.8, (dx, dy) => [bd(110 + dx, 122 + dy, dy < -2 ? 8.2 : 14.0), 8]);

    flush();
    return canvas;
  };
})();
return canyon_stone_bridge_mono;
},
function(){
const meteor_impact_basin_mono = (() => {
  // 隕石クレーター盆地 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2);
    ink.fill(0); part.fill(0);

    // Cutaway crater base rim (part 1)
    disc(78, 95, 59, 32, (dx, dy, d) => {
      if (dy < -4) return null;
      const px = 78 + dx, py = 95 + dy;
      return [bd(px, py, dy > 19 || d > 0.9 ? 14.0 : 10.6), 1];
    });

    // Raised reddish-brown crater outer slope (part 2)
    disc(78, 76, 59, 36, (dx, dy, d) => {
      const wob = Math.sin(dx * 0.14 + dy * 0.08) * 0.04;
      if (d + wob > 0.99) return null;
      const px = 78 + dx, py = 76 + dy;
      let dens = 5.4;
      if (d > 0.85 && dy > 4) dens = 12.6;
      else if (d > 0.62 && d < 0.86) {
        if (dy < -6 && dx < 25) dens = 0.6;
        else if (dy < 6) dens = 2.6;
        else dens = 5.6;
      }
      // Radial ejecta grooves
      const ang = Math.atan2(dy / 36, dx / 59);
      if (d > 0.62 && Math.abs(Math.sin(ang * 14)) > 0.92) dens += 3.5;
      return [bd(px, py, dens), 2];
    });

    // Hollowed recessed crater bowl (part 3)
    disc(78, 76, 37, 22.5, (dx, dy, d) => {
      const px = 78 + dx, py = 76 + dy;
      let dens = pulse > 0.2 ? 3.2 : 13.0;
      if (d > 0.92 && dy > 0) dens = 1.6;
      else if (d > 0.84) dens = dy < 0 ? 14.6 : 4.8;
      else if (d > 0.56) dens = dy < -2 ? 14.4 : 11.2;
      return [bd(px, py, dens), 3];
    });

    // Ejecta rim boulders (part 4..8)
    const boulders = [[32, 72], [122, 69], [46, 99], [107, 97], [63, 44]];
    for (let bi = 0; bi < boulders.length; bi++) {
      const [bx, by] = boulders[bi];
      disc(bx, by, 6.0, 4.2, (dx, dy) => [bd(bx + dx, by + dy, dy < 0 ? 1.8 : 13.2), 4 + bi]);
    }

    // Center embedded glowing meteor chunk (part 10)
    disc(78, 74, 17.5, 14.5, (dx, dy, d) => {
      const jag = Math.sin(dx * 0.35 - dy * 0.25) * 0.09;
      if (d + jag > 0.98) return null;
      const px = 78 + dx, py = 74 + dy;
      const crack = Math.abs(dx + dy * 0.6) < 2.2 || Math.abs(dx - dy * 0.9 - 2) < 1.8;
      if (crack) return [pulse > -0.25 ? 1 : bd(px, py, 3.0), 10];
      if (d < 0.42) return [pulse > 0.0 ? 1 : bd(px, py, 2.2), 10];
      if (dy < -4 && dx < 4) return [bd(px, py, 2.2), 10];
      return [bd(px, py, dy > 4.5 ? 12.6 : 7.6), 10];
    });

    // Pulsing white glow dots around meteor base
    const ringPts = 14;
    for (let i = 0; i < ringPts; i++) {
      if ((i + (t >> 2)) % 2 === 0 && pulse > -0.2) {
        const ang = (i / ringPts) * Math.PI * 2;
        const rx = Math.round(78 + Math.cos(ang) * 21.5);
        const ry = Math.round(76 + Math.sin(ang) * 11.8);
        setPx(rx, ry, 1, 200);
        setPx(rx + 1, ry, 1, 200);
      }
    }

    // Fine drifting sand dust specks along crater rim
    const dusts = [
      [29, 50, 0.0], [118, 48, 0.33], [51, 42, 0.66], [101, 57, 0.5],
      [40, 82, 0.18], [122, 84, 0.82],
    ];
    for (const [dx0, dy0, off] of dusts) {
      const p = ((t / N) + off) % 1;
      const px = Math.round(dx0 + Math.sin(p * Math.PI * 2) * 6.4);
      const py = Math.round(dy0 - p * 9.5);
      if (Math.sin(p * Math.PI) > 0.25) {
        setPx(px, py, 1, 200);
        setPx(px + 1, py, 1, 200);
        setPx(px, py + 1, 2, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return meteor_impact_basin_mono;
},
function(){
const vine_terrace_ruin_mono = (() => {
  // 苔むす段丘遺跡 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function block(x0, y0, x1, y1, topH, lid) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let dens = 4.2;
        if (y < y0 + topH) {
          dens = (x < x0 + 8 || y === y0) ? 0.0 : 1.4;
        } else {
          if (x > x1 - 8 || y === y1) dens = 9.4;
          else if ((y - y0) % 8 === 0) dens = 14.5;
          else if (((x + (Math.floor((y - y0) / 8) * 9)) % 18) === 0) dens = 14.5;
        }
        setPx(x, y, bd(x, y, dens), lid);
      }
    }
  }
  function pillar(cx, baseY, h, w, broken, lid) {
    for (let y = baseY - h; y <= baseY; y++) {
      const k = y - (baseY - h);
      for (let x = -w; x <= w; x++) {
        if (broken && k < 6 && x > k - 2) continue;
        let dens = 2.0;
        if (x <= -w + 1) dens = 0.0;
        else if (x >= w - 1) dens = 9.6;
        else if (x === 0) dens = 13.0; // fluting groove
        if (k <= 1 || y === baseY) dens = 0.0;
        setPx(cx + x, y, bd(cx + x, y, dens), lid);
      }
    }
    for (let x = -w - 2; x <= w + 2; x++) {
      setPx(cx + x, baseY + 1, bd(cx + x, baseY + 1, x > 0 ? 9.5 : 1.5), lid);
      setPx(cx + x, baseY + 2, 2, lid);
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 2.2);
    ink.fill(0); part.fill(0);

    // Three stepped ancient stone terraces (part 1..3)
    block(23, 99, 133, 125, 9, 1);
    block(34, 76, 122, 101, 9, 2);
    block(46, 55, 110, 78, 9, 3);

    // Soil shadow edge under bottom tier
    for (let x = 25; x <= 131; x++) {
      setPx(x, 126, 2, 1);
      setPx(x, 127, bd(x, 127, 13.5), 1);
    }

    // Center mossy stone staircase down all 3 tiers (part 4)
    for (let s = 0; s < 10; s++) {
      const sy = 59 + s * 6;
      for (let x = 65; x <= 91; x++) {
        setPx(x, sy, 1, 4);
        setPx(x, sy + 1, 1, 4);
        setPx(x, sy + 2, bd(x, sy + 2, 4.0), 4);
        setPx(x, sy + 3, bd(x, sy + 3, 6.2), 4);
        setPx(x, sy + 4, 2, 4);
        setPx(x, sy + 5, 2, 4);
      }
    }

    // Broken white stone column pedestals on top terrace (part 5, 6)
    pillar(57, 53, 28, 5, false, 5);
    pillar(99, 53, 20, 5, true, 6);
    // Fallen broken cylinder piece resting on middle terrace (part 7)
    for (let x = 93; x <= 112; x++) {
      for (let y = 71; y <= 78; y++) {
        const dens = y < 73 ? 0.0 : y < 75 ? 2.2 : y > 76 ? 12.6 : 6.0;
        setPx(x, y, bd(x, y, dens), 7);
      }
    }

    // Thick jungle moss draping over terrace lips (part 8)
    const mossPatches = [
      [25, 99, 34], [97, 99, 34], [36, 76, 26], [93, 76, 27],
      [48, 55, 21], [89, 55, 19],
    ];
    for (const [mx, my, mw] of mossPatches) {
      for (let i = 0; i < mw; i++) {
        const drop = 4 + ((i * 5) % 8);
        for (let j = 0; j < drop; j++) {
          const dens = j < 2 ? 2.4 : j < 4 ? 7.8 : 13.0;
          setPx(mx + i, my + j, bd(mx + i, my + j, dens), 8);
        }
      }
    }

    // Hanging swaying green vines down front walls
    const vines = [
      [38, 101, 19, 0], [55, 78, 17, 1], [110, 101, 21, 0],
      [101, 78, 19, 1], [61, 57, 15, 0], [95, 57, 17, 1],
    ];
    for (let i = 0; i < vines.length; i++) {
      const [vx, vy, vl, inv] = vines[i];
      for (let j = 0; j < vl; j++) {
        const dx = j > 5 ? (inv ? -sway : sway) : 0;
        setPx(vx + dx, vy + j, 2, 10 + i);
        setPx(vx + dx + 1, vy + j, j % 2 === 0 ? 1 : 2, 10 + i);
        if (j === 5 || j === 11) {
          setPx(vx + dx + 2, vy + j, 1, 10 + i);
          setPx(vx + dx + 3, vy + j, 2, 10 + i);
        }
      }
    }

    // Tiny luminous pollen sparks rising near stone step corners
    const motes = [
      [59, 110, 0.0], [97, 108, 0.3], [67, 84, 0.55],
      [89, 63, 0.78], [46, 93, 0.15],
    ];
    for (const [mx0, my0, off] of motes) {
      const p = ((t / N) + off) % 1;
      const mx = Math.round(mx0 + Math.sin(p * Math.PI * 2 + off * 7) * 5.0);
      const my = Math.round(my0 - p * 25);
      if (Math.sin(p * Math.PI) > 0.2) {
        setPx(mx, my - 1, 2, 200);
        setPx(mx - 1, my, 2, 200);
        setPx(mx, my, 1, 200);
        setPx(mx + 1, my, 1, 200);
        setPx(mx, my + 1, 2, 200);
      }
    }

    flush();
    return canvas;
  };
})();
return vine_terrace_ruin_mono;
}
]);
