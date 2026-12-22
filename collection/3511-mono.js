window.pixelBatch("3511-mono",[
function(){
const plane_window_clouds_mono = (() => {
  // 機窓から望む青空雲海　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function inGlass(x, y) { return rrect(x, y, 42, 27, 114, 126, 29); }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 42 && x <= 114 && y >= 27 && y <= 126 && inGlass(x, y)) g[y * S + x] = v;
  }
  function glint(cx, cy, r) {
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 1); plot(cx, cy + i, 1); }
    plot(cx - 1, cy - 1, 1); plot(cx + 1, cy - 1, 1);
    plot(cx - 1, cy + 1, 1); plot(cx + 1, cy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Precompute tall oval cabin bezel with dark recessed lip & bleed-air pinhole
  const frameBuf = new Uint8Array(S * S);
  for (let y = 13; y <= 141; y++) {
    for (let x = 27; x <= 128; x++) {
      if (!rrect(x, y, 27, 13, 128, 141, 42) || inGlass(x, y)) continue;
      const outer = !rrect(x, y, 30, 16, 125, 138, 39);
      const innerRim = rrect(x, y, 40, 25, 116, 128, 31);
      const lip = rrect(x, y, 37, 22, 119, 131, 34);
      if (outer || innerRim) frameBuf[y * S + x] = 2;
      else if (lip) frameBuf[y * S + x] = bayer(x, y, y < 74 ? 0.56 : 0.34);
      else if (x < 50 || y < 30) frameBuf[y * S + x] = 1;
      else if (x > 105 || y > 122) frameBuf[y * S + x] = bayer(x, y, 0.28);
      else frameBuf[y * S + x] = bayer(x, y, 0.12);
    }
  }
  // Bleed-air pinhole near bottom of pane
  frameBuf[120 * S + 78] = 2;
  frameBuf[120 * S + 79] = 2;
  frameBuf[121 * S + 78] = 2;
  frameBuf[121 * S + 79] = 2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.fill(0);

    // Stratosphere sky gradient (deep dark top -> bright airy horizon)
    for (let y = 27; y <= 94; y++) {
      const sv = (y - 27) / 67;
      for (let x = 42; x <= 114; x++) {
        if (!inGlass(x, y)) continue;
        g[y * S + x] = bayer(x, y, 0.92 * Math.pow(1 - sv, 1.05));
      }
    }

    // Billowing bright cloud carpet scrolling backward
    const off = (t / N) * 76;
    for (let y = 84; y <= 126; y++) {
      for (let x = 42; x <= 114; x++) {
        if (!inGlass(x, y)) continue;
        const rx = (x + off) * 0.47;
        const ridge = 89.5 + Math.sin(rx * 0.25) * 3.8 + Math.cos(rx * 0.55) * 2.3;
        if (y < ridge) continue;
        const d = y - ridge;
        const puff = Math.sin(rx * 0.32) + Math.cos(y * 0.21);
        if (d < 1.8) g[y * S + x] = 2;
        else if (d < 7 || puff > 0.25) g[y * S + x] = 1;
        else g[y * S + x] = bayer(x, y, Math.min(0.42, 0.14 + (d - 7) * 0.012));
      }
    }

    // Airplane wing + engine fairing entering cleanly from right edge
    for (let x = 76; x <= 114; x++) {
      const wy = Math.round(97 + (x - 76) * 0.19);
      const th = x > 102 ? 7 : 5;
      for (let y = wy; y < wy + th; y++) {
        plot(x, y, y === wy || y === wy + th - 1 ? 2 : y === wy + 1 ? 1 : bayer(x, y, 0.56));
      }
    }
    // Engine nacelle oval
    for (let y = 100; y <= 110; y++) {
      for (let x = 89; x <= 101; x++) {
        const d = ((x - 95) / 6) ** 2 + ((y - 104.5) / 4.2) ** 2;
        if (d <= 1) plot(x, y, d > 0.7 ? 2 : y < 104 ? 1 : bayer(x, y, 0.65));
      }
    }
    // Pulsing wingtip glint
    if ((t % 16) < 5) glint(78, 97, 3);

    for (let i = 0; i < S * S; i++) {
      if (frameBuf[i]) g[i] = frameBuf[i];
    }

    flush();
    return canvas;
  };
})();
return plane_window_clouds_mono;
},
function(){
const rainy_cafe_window_mono = (() => {
  // 雨粒のガラスと街灯り　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 25 && x <= 130 && y >= 29 && y <= 122) g[y * S + x] = v;
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Thick warm wooden frame with engraved grain & sill lip
  const frameBuf = new Uint8Array(S * S);
  for (let y = 19; y <= 135; y++) {
    for (let x = 13; x <= 142; x++) {
      if (!rrect(x, y, 13, 19, 142, 135, 9)) continue;
      if (rrect(x, y, 25, 31, 130, 122, 4)) continue;
      const outB = !rrect(x, y, 16, 22, 139, 132, 7);
      const inB = rrect(x, y, 23, 29, 132, 124, 5);
      if (outB || inB) frameBuf[y * S + x] = 2;
      else if (x < 21 || y < 27) {
        const grain = ((x % 4 === 0 && y > 27) || (y % 4 === 0 && x <= 21)) ? 0.52 : 0.25;
        frameBuf[y * S + x] = bayer(x, y, grain);
      } else if (x > 134 || y > 127) frameBuf[y * S + x] = bayer(x, y, 0.84);
      else frameBuf[y * S + x] = bayer(x, y, 0.62 + (((x + y * 3) % 7 === 0) ? 0.14 : 0));
    }
  }
  // Highlighted sill rim
  for (let y = 122; y <= 126; y++) {
    for (let x = 25; x <= 130; x++) frameBuf[y * S + x] = y === 122 ? 2 : y <= 124 ? 1 : bayer(x, y, 0.55);
  }

  // Static dark cafe street silhouettes
  const bg = new Uint8Array(S * S);
  for (let y = 30; y <= 122; y++) {
    const sv = (y - 30) / 92;
    for (let x = 25; x <= 130; x++) {
      const building = (x < 48 && y > 54) || (x > 107 && y > 46) || (x > 55 && x < 76 && y > 80) || (x > 80 && x < 103 && y > 73);
      const pole = Math.abs(x - 38) <= 1 && y > 46 || Math.abs(x - 95) <= 1 && y > 44;
      bg[y * S + x] = (building || pole) ? 2 : bayer(x, y, 0.94 - Math.sin(sv * Math.PI) * 0.18);
    }
  }

  const bokeh = [
    [40, 63, 12.2, 0], [65, 82, 9.8, 1], [93, 57, 13.5, 0],
    [112, 86, 10.6, 0], [53, 103, 11.4, 1], [86, 105, 10.2, 0]
  ];
  const drops = [];
  for (let i = 0; i < 11; i++) {
    drops.push([
      29 + Math.floor(h2(i, 4) * 97),
      Math.floor(h2(i, 12) * 92),
      2 + (i % 3)
    ]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    g.set(bg);

    // Pulsing street bokeh lights (luminous white cores with soft Bayer rings)
    for (let i = 0; i < bokeh.length; i++) {
      const [bx, by, br, cool] = bokeh[i];
      const wobble = Math.sin(ph + i * 1.4) * 1.1;
      const r = br + (i % 2 === 0 ? pulse * 1.2 : wobble);
      const rCeil = Math.ceil(r);
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dx = -rCeil; dx <= rCeil; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const k = d / r;
          const v = k < (cool ? 0.42 : 0.55) ? 1 : bayer(bx + dx, by + dy, (k - 0.35) * 1.1);
          if (v === 1) plot(bx + dx, by + dy, 1);
        }
      }
    }

    // Sliding raindrops & wet glass vertical trails
    for (let i = 0; i < drops.length; i++) {
      const [rx, by, sp] = drops[i];
      const ry = 29 + ((by + t * sp * 2) % 92);
      for (let tr = 2; tr <= 14; tr += 2) {
        plot(rx, ry - tr, 1);
      }
      plot(rx, ry, 1); plot(rx, ry + 1, 1); plot(rx, ry + 2, 1);
      plot(rx - 1, ry + 1, 1); plot(rx + 1, ry + 1, 2);
      plot(rx, ry + 3, 2);
    }

    for (let i = 0; i < S * S; i++) {
      if (frameBuf[i]) g[i] = frameBuf[i];
    }

    flush();
    return canvas;
  };
})();
return rainy_cafe_window_mono;
},
function(){
const porthole_blue_sea_mono = (() => {
  // 船窓の青い水平線　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const CX = 78, CY = 78, GIN = 43, GOUT = 62;
  // Precompute riveted circular brass porthole bezel
  const ring = new Uint8Array(S * S);
  for (let y = CY - GOUT - 1; y <= CY + GOUT + 1; y++) {
    for (let x = CX - GOUT - 1; x <= CX + GOUT + 1; x++) {
      const d = Math.hypot(x - CX, y - CY);
      if (d > GOUT || d <= GIN) continue;
      if (d > GOUT - 3.2 || d < GIN + 3.0) {
        ring[y * S + x] = 2;
      } else {
        const lit = ((CX - x) * 0.62 + (CY - y) * 0.78) / GOUT;
        const tone = lit > 0.34 ? 0.08 : lit > 0.06 ? 0.32 : lit > -0.25 ? 0.58 : 0.84;
        ring[y * S + x] = bayer(x, y, tone);
      }
    }
  }
  // 8 bold brass rivets around ring
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8;
    const rx = Math.round(CX + Math.cos(a) * 53);
    const ry = Math.round(CY + Math.sin(a) * 53);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) {
          ring[(ry + dy) * S + (rx + dx)] = (d > 2.0) ? 2 : (dx < 0 && dy < 0 ? 1 : bayer(rx + dx, ry + dy, 0.55));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    const roll = Math.sin(ph) * 0.14;
    const heave = Math.sin(ph) * 4.8;

    for (let y = CY - GIN; y <= CY + GIN; y++) {
      for (let x = CX - GIN; x <= CX + GIN; x++) {
        if (Math.hypot(x - CX, y - CY) > GIN) continue;
        const hz = 80 + heave + (x - CX) * roll;
        let v;
        if (y < hz) {
          const sv = (y - (CY - GIN)) / Math.max(1, hz - (CY - GIN));
          v = bayer(x, y, 0.42 * (1 - sv * 0.88));
          // Fluffy sunlit clouds rising slightly with horizon motion
          const cy1 = 56 + heave * 0.25;
          if (Math.hypot((x - 63) / 14, (y - cy1) / 9) < 1 || Math.hypot((x - 74) / 11, (y - (cy1 + 3)) / 7.5) < 1) {
            v = 1;
          }
        } else if (y < hz + 1.4) {
          v = 2;
        } else {
          const sv = (y - hz) / Math.max(1, CY + GIN - hz);
          v = bayer(x, y, 0.84 - sv * 0.26);
          const rowH = (Math.floor(y - hz) % (sv < 0.4 ? 6 : 8)) < 2;
          const wv = Math.sin((x - t * 1.9) * (0.19 - sv * 0.06) + y * 0.95);
          if (rowH && wv > 0.5) v = 1;
        }
        g[y * S + x] = v;
      }
    }

    for (let i = 0; i < S * S; i++) {
      if (ring[i]) g[i] = ring[i];
    }

    flush();
    return canvas;
  };
})();
return porthole_blue_sea_mono;
},
function(){
const cabin_window_snow_mono = (() => {
  // 山小屋窓の銀世界　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 23 && x <= 132 && y >= 27 && y <= 126) g[y * S + x] = v;
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Precompute snowy sky & snow-covered fir trees
  const bg = new Uint8Array(S * S);
  for (let y = 27; y <= 126; y++) {
    const sv = (y - 27) / 99;
    for (let x = 23; x <= 132; x++) {
      bg[y * S + x] = bayer(x, y, 0.85 * (1 - sv * 0.86));
    }
  }
  for (const [fx, top, w] of [[46, 44, 19], [103, 38, 21], [76, 55, 17]]) {
    for (let dy = 0; dy < 68; dy++) {
      const tier = dy % 17;
      const hw = Math.round((dy / 68) * w + (tier < 9 ? tier * 0.9 : 4.2));
      const y = top + dy;
      if (y > 126) continue;
      for (let dx = -hw; dx <= hw; dx++) {
        const x = fx + dx;
        if (x < 23 || x > 132) continue;
        if (Math.abs(dx) === hw) bg[y * S + x] = 2;
        else if (tier < 5) bg[y * S + x] = 1;
        else if (tier === 5) bg[y * S + x] = bayer(x, y, 0.35);
        else bg[y * S + x] = dx < 0 ? bayer(x, y, 0.72) : 2;
      }
    }
  }

  // Static wooden frame & cross mullions
  const frameBuf = new Uint8Array(S * S);
  for (let y = 17; y <= 137; y++) {
    for (let x = 13; x <= 142; x++) {
      if (!rrect(x, y, 13, 17, 142, 137, 5)) continue;
      const pane = x >= 23 && x <= 132 && y >= 27 && y <= 126;
      const cross = (x >= 74 && x <= 81) || (y >= 74 && y <= 81);
      if (pane && !cross) continue;
      const outB = !rrect(x, y, 16, 20, 139, 134, 3);
      const inPaneEdge = (x === 22 || x === 133 || y === 26 || y === 127) && (x >= 22 && x <= 133 && y >= 26 && y <= 127);
      const crossEdge = cross && (x === 74 || x === 81 || y === 74 || y === 81);
      if (outB || inPaneEdge || crossEdge) frameBuf[y * S + x] = 2;
      else if (x < 20 || y < 24 || x === 75 || y === 75) frameBuf[y * S + x] = 1;
      else if (x > 135 || y > 129 || x === 80 || y === 80) frameBuf[y * S + x] = bayer(x, y, 0.85);
      else frameBuf[y * S + x] = bayer(x, y, 0.56 + ((x + y * 2) % 6 === 0 ? 0.14 : 0));
    }
  }
  // Soft snow pillow perched on outer sill ledge
  for (let x = 23; x <= 132; x++) {
    const sh = Math.round(5.2 + Math.sin(x * 0.105) * 2.3);
    for (let y = 126 - sh; y <= 126; y++) {
      frameBuf[y * S + x] = y === 126 - sh ? 2 : y < 126 - sh + 3 ? 1 : bayer(x, y, 0.25);
    }
  }

  const flakes = [];
  for (let i = 0; i < 28; i++) {
    flakes.push([
      Math.floor(h2(i, 3) * 110),
      Math.floor(h2(i, 8) * 100),
      i % 2 ? 2.167 : 1.5,
      i % 5 === 0
    ]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Falling snowflakes drifting diagonally down-right
    for (let i = 0; i < flakes.length; i++) {
      const [bx, by, sp, big] = flakes[i];
      const sx = 23 + ((bx + Math.round(t * 1.25)) % 110);
      const sy = 27 + ((by + Math.round(t * sp)) % 100);
      plot(sx, sy, 1);
      if (big) { plot(sx + 1, sy, 1); plot(sx, sy + 1, 1); plot(sx + 1, sy + 1, 2); }
    }

    for (let i = 0; i < S * S; i++) {
      if (frameBuf[i]) g[i] = frameBuf[i];
    }

    // Subtle warm interior light pulsing along inner wooden corner
    if (Math.sin(ph * 2) > 0.15) {
      for (let x = 23; x <= 56; x++) g[128 * S + x] = 1;
      for (let x = 23; x <= 44; x++) g[129 * S + x] = bayer(x, 129, 0.25);
    }

    flush();
    return canvas;
  };
})();
return cabin_window_snow_mono;
},
function(){
const sleeper_train_night_mono = (() => {
  // 寝台列車の星空車窓　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 21 && x <= 134 && y >= 38 && y <= 124) g[y * S + x] = v;
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Sleeper car frame + pleated blind header
  const frameBuf = new Uint8Array(S * S);
  for (let y = 18; y <= 136; y++) {
    for (let x = 11; x <= 144; x++) {
      if (!rrect(x, y, 11, 18, 144, 136, 17)) continue;
      if (rrect(x, y, 21, 29, 134, 124, 11)) {
        if (y <= 39) {
          const pleat = (y % 4);
          frameBuf[y * S + x] = y === 39 ? 2 : pleat === 0 ? 1 : pleat === 1 ? bayer(x, y, 0.35) : 2;
        }
        continue;
      }
      const outB = !rrect(x, y, 14, 21, 141, 133, 14);
      const inB = rrect(x, y, 19, 27, 136, 126, 12);
      if (outB || inB) frameBuf[y * S + x] = 2;
      else if (x < 17 || y < 25) frameBuf[y * S + x] = bayer(x, y, 0.25);
      else if (x > 138 || y > 128) frameBuf[y * S + x] = bayer(x, y, 0.85);
      else frameBuf[y * S + x] = bayer(x, y, 0.62);
    }
  }

  const bg = new Uint8Array(S * S);
  for (let y = 38; y <= 102; y++) {
    const sv = (y - 38) / 64;
    for (let x = 21; x <= 134; x++) {
      // Soft atmospheric horizon glow behind scrolling pine silhouettes
      bg[y * S + x] = bayer(x, y, 0.99 - sv * sv * 0.34);
    }
  }
  // Luminous crescent moon
  for (let y = 36; y <= 62; y++) {
    for (let x = 92; x <= 120; x++) {
      if (Math.hypot(x - 105, y - 49) <= 11 && Math.hypot(x - 110.2, y - 46.5) > 9.9) {
        bg[y * S + x] = 1;
      }
    }
  }
  const stars = [];
  for (let i = 0; i < 24; i++) {
    const sx = 23 + Math.floor(h2(i, 6) * 109);
    const sy = 42 + Math.floor(h2(i, 14) * 38);
    if (Math.hypot(sx - 105, sy - 49) < 13) continue;
    stars.push([sx, sy]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.set(bg);

    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const on = (Math.floor(t / 6) + i) % 5;
      if (on === 0) { plot(sx, sy, 1); plot(sx + 1, sy, 1); }
      else if (on < 3) plot(sx, sy, 1);
    }

    // Distant pine forest silhouette & warm tiny town dots scrolling left
    const off = Math.round((t / N) * 134);
    for (let x = 21; x <= 134; x++) {
      const wx = x + off;
      const sx = wx / 2.1;
      const th = Math.round((46 - (Math.abs(Math.sin(sx * 0.25)) * 7 + Math.abs(Math.cos(sx * 0.6)) * 3)) * 2.1);
      for (let y = th; y <= 124; y++) {
        g[y * S + x] = y === th && ((wx & 1) === 0) ? 1 : 2;
      }
      if ((wx % 40) < 2 && th > 84) {
        plot(x, 103, 1); plot(x, 104, 1);
      }
      if ((wx % 61) >= 14 && (wx % 61) < 16) {
        plot(x, 108, 1); plot(x, 109, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      if (frameBuf[i]) g[i] = frameBuf[i];
    }

    flush();
    return canvas;
  };
})();
return sleeper_train_night_mono;
},
function(){
const savannah_golden_dusk_mono = (() => {
  // 黄金のサバンナ夕景　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, v) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(129, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g[y * S + x] = v;
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 98; y++) {
    const sv = (y - (Y0 + 4)) / 72;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.78 * Math.pow(1 - sv, 1.05));
    }
  }
  // Giant setting sun disc
  for (let y = 56; y <= 104; y++) {
    for (let x = 44; x <= 100; x++) {
      const d = Math.hypot((x - 71) / 24, (y - 82) / 23);
      if (d <= 1) bg[y * S + x] = d > 0.94 ? 2 : 1;
      else if (d <= 1.15 && bayer(x, y, 0.25) === 1) bg[y * S + x] = 1;
    }
  }
  // Savannah grassland ground gradient
  for (let y = 97; y <= Y1 - 4; y++) {
    const sv = (y - 97) / 33;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.42 + sv * 0.56);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Thin drifting dusk cloud streaks crossing the setting sun
    const cOff = (t / N) * 135;
    for (const [bx, by, len] of [[25, 67, 34], [92, 80, 30], [158, 86, 38]]) {
      const cx = 16 + ((bx - cOff + 270) % 135);
      for (const ox of [cx, cx - 135]) {
        for (let y = by; y < by + 4; y++) {
          for (let x = ox; x < ox + len; x++) {
            plot(x, y, y === by + 3 ? 1 : bayer(x, y, 0.72));
          }
        }
      }
    }

    // Swaying grass silhouettes along horizon & mid meadow
    for (let x = 16; x <= 139; x += 4) {
      const sw = Math.round(Math.sin(ph + x * 0.12) * 3.0);
      const gh = 8 + (x % 7);
      line(x, 100, x + sw, 100 - gh, 2);
      line(x + 1, 100, x + 1 + sw, 101 - gh, 2);
      if (x % 8 === 0) line(x, 114, x + sw, 107, 1);
    }

    // Iconic flat-topped acacia tree silhouette on right
    const tx = 103, base = 108;
    for (let w = -2; w <= 2; w++) line(tx + w, base, tx - 4 + w, 75, 2);
    line(tx - 2, 82, tx - 23, 65, 2); line(tx - 1, 82, tx - 22, 65, 2);
    line(tx, 82, tx + 19, 67, 2); line(tx + 1, 82, tx + 20, 67, 2);
    line(tx - 2, 75, tx - 6, 61, 2); line(tx - 1, 75, tx - 5, 61, 2);
    const tipSway = Math.round(Math.sin(ph) * 2.0);
    ell(101 + tipSway, 61, 31, 6.8, 2);
    ell(88 + tipSway, 63, 19, 5.2, 2);
    ell(115 + tipSway, 63, 15, 4.4, 2);
    // Subtle sunlit top edge highlight on acacia crown
    for (let x = 75 + tipSway; x <= 125 + tipSway; x += 3) plot(x, 55, 1);

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return savannah_golden_dusk_mono;
},
function(){
const fjord_emerald_bay_mono = (() => {
  // フィヨルドの碧い入り江　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.75);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 82; y++) {
    const sv = (y - (Y0 + 4)) / 56;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.36 * (1 - sv * 0.85));
    }
  }
  // Distant alpine peak closing the fjord center
  for (let x = 48; x <= 108; x++) {
    const py = Math.round(82 - Math.max(0, 23 - Math.abs(x - 78) * 0.85));
    for (let y = py; y <= 83; y++) {
      bg[y * S + x] = y <= py + 4 ? 1 : bayer(x, y, x < 78 ? 0.42 : 0.72);
    }
  }
  // Towering rugged left & right cliff walls (precomputed mask)
  const cliff = new Uint8Array(S * S);
  for (let y = 27; y <= 122; y++) {
    const sy = y / 2.1;
    const rEdge = Math.round((28 - (sy - 13) * 0.13 + Math.sin(sy * 0.25) * 2.2) * 2.1);
    for (let x = X0 + 4; x <= rEdge; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const sx = x / 2.1;
      const top = y < (17 + Math.sin(sx * 0.35) * 1.8) * 2.1;
      const dEdge = rEdge - x;
      const facet = ((x + Math.floor(y * 0.45)) % 11 === 0);
      cliff[y * S + x] = dEdge <= 1 ? 2 : top ? bayer(x, y, 0.22) : dEdge <= 4 ? 1 : dEdge <= 11 ? (facet ? 2 : bayer(x, y, 0.68)) : bayer(x, y, 0.9);
    }
  }
  for (let y = 31; y <= 126; y++) {
    const sy = y / 2.1;
    const lEdge = Math.round((45 + (sy - 15) * 0.16 + Math.cos(sy * 0.27) * 2.2) * 2.1);
    for (let x = lEdge; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const sx = x / 2.1;
      const top = y < (19 + Math.cos(sx * 0.28) * 1.8) * 2.1;
      const dEdge = x - lEdge;
      const facet = ((x - Math.floor(y * 0.42)) % 11 === 0);
      cliff[y * S + x] = dEdge <= 1 ? 2 : top ? bayer(x, y, 0.22) : dEdge <= 4 ? 1 : dEdge <= 11 ? (facet ? 2 : bayer(x, y, 0.68)) : bayer(x, y, 0.9);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Mirror-calm fjord water winding between cliffs
    for (let y = 82; y <= Y1 - 4; y++) {
      const v = (y - 82) / 48;
      const center = 78 + Math.sin(v * 2.2) * 6.5;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const edge = Math.abs(x - center) / (13 + v * 44);
        const rip = Math.sin(y * 0.78 - ph * 2 + x * 0.06);
        let val = edge > 0.72 ? bayer(x, y, 0.85) : bayer(x, y, 0.34 + v * 0.44);
        if (edge < 0.66 && (y & 3) === 0 && rip > 0.62) val = 1;
        if (y > 96 && Math.abs(x - 45) < 5 && rip > -0.15) val = 1;
        g[y * S + x] = val;
      }
    }

    for (let i = 0; i < S * S; i++) {
      if (cliff[i]) g[i] = cliff[i];
    }

    // Flowing white waterfall down left cliff face
    for (let y = 40; y <= 97; y++) {
      const drop = (y - t * 2 + 120) & 7;
      plot(43, y, 2);
      plot(44, y, drop < 5 ? 1 : bayer(44, y, 0.35));
      plot(45, y, 1);
      plot(46, y, drop < 4 ? 1 : bayer(46, y, 0.35));
      plot(47, y, 2);
    }
    // Splash mist puff at base of waterfall
    const mw = Math.sin(ph * 2) > 0 ? 7 : 5;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -mw; dx <= mw; dx++) {
        if ((dx / mw) ** 2 + (dy / 3.2) ** 2 <= 1) plot(45 + dx, 98 + dy, 1);
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return fjord_emerald_bay_mono;
},
function(){
const red_canyon_sunset_mono = (() => {
  // 赤岩渓谷の夕焼け　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 76; y++) {
    const sv = (y - (Y0 + 4)) / 50;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.82 * (1 - sv * 0.86));
    }
  }
  // Far stratified canyon wall
  for (let x = 46; x <= 110; x++) {
    const top = Math.round(63 + Math.sin(x * 0.12) * 3.2);
    for (let y = top; y <= Y1 - 4; y++) {
      const band = ((y >> 2) + (x > 78 ? 1 : 0)) % 4;
      const tone = band === 0 ? 0.38 : band === 1 ? 0.65 : band === 2 ? 0.88 : 0.72;
      bg[y * S + x] = y === top ? 2 : bayer(x, y, tone);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    g.set(bg);

    // Drifting thin white clouds weaving between canyon walls
    const cx = Math.sin(ph) * 10.5;
    for (let y = 66; y <= 88; y++) {
      for (let x = 46; x <= 110; x++) {
        const w = Math.sin((x + cx) * 0.095 + y * 0.38);
        if (Math.abs(y - 73) < 4 && w > 0.2 && bayer(x, y, 0.35) === 1) plot(x, y, 1);
        if (Math.abs(y - 84) < 3 && w < -0.3) plot(x, y, 1);
      }
    }

    // Steep layered left & right canyon cliffs with terraced strata and warm rim light
    for (let y = 34; y <= Y1 - 4; y++) {
      const sy = y / 2.1;
      const ledgeL = (Math.floor(sy) % 7 < 3) ? 2 : 0;
      const stepL = Math.round((13 + (sy - 16) * 0.34 + ledgeL) * 2.1);
      const strataL = Math.floor(sy / 3) % 4;
      for (let x = X0 + 4; x <= stepL; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const d = stepL - x;
        const tone = strataL === 0 ? 0.34 : strataL === 1 ? 0.62 : strataL === 2 ? 0.88 : 0.72;
        if (d <= 1) g[y * S + x] = 2;
        else if (d <= (pulse > 0.45 ? 4 : 3)) g[y * S + x] = 1;
        else if (y % 7 === 0) g[y * S + x] = 2;
        else g[y * S + x] = bayer(x, y, tone);
      }
      const ledgeR = (Math.floor(sy) % 6 < 3) ? 2 : 0;
      const stepR = Math.round((60 - (sy - 16) * 0.34 - ledgeR) * 2.1);
      const strataR = Math.floor((sy + 1) / 3) % 4;
      for (let x = stepR; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const d = x - stepR;
        const tone = strataR === 0 ? 0.48 : strataR === 1 ? 0.74 : strataR === 2 ? 0.92 : 0.6;
        if (d <= 1) g[y * S + x] = 2;
        else if (d <= (pulse > 0.55 ? 4 : 3)) g[y * S + x] = 1;
        else if (y % 7 === 0) g[y * S + x] = 2;
        else g[y * S + x] = bayer(x, y, tone);
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return red_canyon_sunset_mono;
},
function(){
const lavender_hill_breeze_mono = (() => {
  // ラベンダーの丘風景　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function ell(cx, cy, rx, ry, v) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(68, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g[y * S + x] = v;
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 76; y++) {
    const sv = (y - (Y0 + 4)) / 48;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.36 * (1 - sv * 0.9));
    }
  }
  const slopeY = new Int16Array(S);
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    slopeY[x] = Math.round(63 + Math.pow((x - 78) / 65, 2) * 10.5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Small white cloud drifting right
    const span = 148;
    const cx = 16 + ((t / N) * span);
    for (const ox of [cx, cx - span]) {
      ell(ox, 42, 15, 6.8, 1);
      ell(ox - 8.5, 45, 8.5, 4.2, 1);
      ell(ox + 8.5, 45, 8.5, 4.2, 1);
    }

    // Gentle rolling hill with vanishing lavender rows waving in breeze
    const vx = 78, vy = 55;
    for (let y = 63; y <= Y1 - 4; y++) {
      const depth = (y - vy) / 76;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (y < slopeY[x]) continue;
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        if (y <= slopeY[x] + 1) { g[y * S + x] = 2; continue; }
        const fan = (x - vx) / Math.max(0.18, depth);
        const row = Math.sin(fan * 0.45);
        const breeze = Math.sin(y * 0.21 + ph * 2 - Math.abs(x - vx) * 0.05);
        let val;
        if (row > -0.15) {
          val = breeze > 0.52 ? 1 : row > 0.48 ? bayer(x, y, 0.22) : row > 0.08 ? bayer(x, y, 0.48) : bayer(x, y, 0.68);
        } else {
          val = bayer(x, y, depth > 0.55 ? 0.92 : 0.78);
        }
        g[y * S + x] = val;
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return lavender_hill_breeze_mono;
},
function(){
const alpine_flower_valley_mono = (() => {
  // アルプス花畑の谷　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function ell(cx, cy, rx, ry, v) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(62, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g[y * S + x] = v;
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 84; y++) {
    const sv = (y - (Y0 + 4)) / 56;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.56 * (1 - sv * 0.88));
    }
  }
  // Asymmetric snow-capped peaks
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const p1 = 36 - Math.max(0, 21 - Math.abs(sx - 24) * 1.15 - (sx < 24 ? 2 : 0));
    const p2 = 37 - Math.max(0, 14 - Math.abs(sx - 43) * 0.95);
    const p3 = 38 - Math.max(0, 16 - Math.abs(sx - 58) * 1.05);
    const top = Math.min(p1, p2, p3);
    const mainPeak = p1 <= p2 && p1 <= p3 ? 24 : p2 <= p3 ? 43 : 58;
    const ridge = mainPeak + Math.sin((36 - top) * 0.5) * 1.4;
    const isLit = sx < ridge;
    const topY = Math.round(top * 2.1);
    for (let y = topY; y <= 88; y++) {
      const snowLine = y < topY + 10.5 + Math.sin(sx * 0.6) * 5.2;
      if (y <= topY + 1) bg[y * S + x] = 2;
      else if (snowLine) bg[y * S + x] = isLit ? 1 : bayer(x, y, 0.25);
      else bg[y * S + x] = isLit ? bayer(x, y, 0.45) : (((x + y) % 4 === 0) ? 1 : 2);
    }
  }
  // Lush alpine meadow foreground
  for (let y = 84; y <= Y1 - 4; y++) {
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const slope = Math.round(84 + Math.sin(x * 0.038 + 1.5) * 5.2);
      if (y < slope) continue;
      const v = (y - slope) / 46;
      bg[y * S + x] = y <= slope + 1 ? 2 : bayer(x, y, 0.42 + v * 0.48);
    }
  }
  const flowers = [];
  for (let i = 0; i < 28; i++) {
    flowers.push([18 + Math.floor(h2(i, 3) * 120), 94 + Math.floor(h2(i, 9) * 33), i % 2 === 0]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Thin cloud skimming peak, drifting right
    const span = 144;
    const cx = 16 + ((t / N) * span);
    for (const ox of [cx, cx - span]) {
      ell(ox, 46, 17, 4.5, 1);
      ell(ox + 8, 48, 10, 3.6, 1);
    }

    // Swaying yellow & white alpine flowers popping sharply against meadow
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy, big] = flowers[i];
      const sw = Math.round(Math.sin(ph + i * 0.7) * 2.0);
      plot(fx + sw, fy + 1, 2);
      plot(fx + sw, fy, 1);
      plot(fx + sw + 1, fy, 1);
      if (fy > 109 || big) {
        plot(fx + sw, fy - 1, 1);
        plot(fx + sw + 1, fy - 1, 1);
        plot(fx + sw + 1, fy + 1, 2);
      }
      if (fy > 110) {
        plot(fx, fy + 2, 2);
        plot(fx, fy + 3, 2);
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return alpine_flower_valley_mono;
}
]);
