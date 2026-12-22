window.pixelBatch("3381-16bit",[
function(){
const utilitybelt_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 14, 18],      // 1 outline
    [72, 38, 22],      // 2 leather shadow
    [118, 66, 36],     // 3 leather mid
    [164, 98, 52],     // 4 leather bright
    [126, 78, 18],     // 5 brass shadow
    [206, 148, 36],    // 6 brass mid
    [250, 208, 78],    // 7 brass bright
    [164, 194, 220],   // 8 glass rim shade
    [224, 242, 255],   // 9 glass highlight
    [255, 255, 255],   // 10 pure glass glint
    [152, 22, 38],     // 11 red potion deep
    [228, 46, 62],     // 12 red potion bright
    [255, 134, 142],   // 13 red potion glow
    [22, 74, 168],     // 14 blue potion deep
    [48, 144, 238],    // 15 blue potion bright
    [144, 218, 255],   // 16 blue potion glow
    [136, 92, 54],     // 17 cork stopper
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function drawVial(cx, cy, isRed, sway, glow) {
    // Cork stopper & glass neck
    for (let x = cx - 2; x <= cx + 2; x++) {
      px(x + sway, cy - 10, 17);
      px(x + sway, cy - 9, 2);
      px(x + sway, cy - 8, 9);
      px(x + sway, cy - 7, 8);
    }
    // Round glass flask body
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.9) continue;
        let c = dy < -1 ? 9 : 8;
        if (d > 3.9) c = dx < 0 && dy < 0 ? 9 : 8;
        else if (dy >= -1) {
          // glowing potion liquid inside!
          if (isRed) c = dy > 2.2 ? 11 : (glow && dy < 0.8 ? 13 : 12);
          else c = dy > 2.2 ? 14 : (glow && dy < 0.8 ? 16 : 15);
        }
        px(cx + dx + sway, cy + dy, c);
      }
    }
    // Glass glint & liquid sparkle
    px(cx - 2 + sway, cy - 2, 10);
    px(cx - 2 + sway, cy + 1, glow ? 10 : (isRed ? 13 : 16));
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stepBounce = Math.round(Math.abs(Math.sin(ph * 4)) * 1.6);
    const sway1 = Math.round(Math.sin(ph * 4) * 1.3);
    const sway2 = Math.round(Math.sin(ph * 4 + 0.8) * 1.3);
    const sway3 = Math.round(Math.sin(ph * 4 + 1.6) * 1.3);
    const glowR = (t % 24 < 6);
    const glowB = ((t + 12) % 24 < 6);
    grid.fill(0);

    // Back leather strap arch curving gently like an equipped belt!
    for (let x = 14; x <= 60; x++) {
      const u = (x - 37) / 23;
      const yTop = 18 + Math.round(u * u * 7);
      for (let dy = 0; dy <= 7; dy++) {
        px(x, yTop + dy, dy === 0 ? 4 : dy === 7 ? 2 : 3);
      }
    }

    // Main curved thick front leather belt sweeping across middle!
    for (let x = 10; x <= 64; x++) {
      const u = (x - 37) / 27;
      const yTop = 27 - Math.round(u * u * 6);
      for (let dy = 0; dy <= 9; dy++) {
        let c = dy < 2 ? 4 : dy > 7 ? 2 : 3;
        // Stitching & belt holes
        if (dy === 1 && (x % 4 === 0)) c = 2;
        if (dy === 8 && (x % 4 === 0)) c = 4;
        if (dy === 4 && (x === 22 || x === 26 || x === 50 || x === 54)) c = 1;
        px(x, yTop + dy, c);
      }
    }

    // Heavy ornate brass center buckle!
    for (let y = 25; y <= 38; y++) {
      for (let x = 31; x <= 43; x++) {
        const border = (y <= 27 || y >= 36 || x <= 33 || x >= 41);
        if (!border) {
          if (y === 31 || y === 32) px(x, y, x < 39 ? 7 : 6); // tongue pin
          continue;
        }
        px(x, y, (y <= 27 || x <= 33) ? 7 : (y >= 36 || x >= 41) ? 5 : 6);
      }
    }

    // Leather utility pouch hanging on right side
    const py = 38 + Math.round(stepBounce * 0.5);
    for (let y = py; y <= py + 15; y++) {
      for (let x = 48; x <= 61; x++) {
        if (y > py + 12 && (x === 48 || x === 61)) continue;
        const flap = (y <= py + 6);
        let c = flap ? (y === py ? 4 : 3) : (y > py + 12 ? 2 : 3);
        if (y === py + 6) c = 2; // flap shadow seam
        if (x >= 53 && x <= 56 && y >= py + 5 && y <= py + 8) c = y < py + 7 ? 7 : 5; // brass clasp
        px(x, y, c);
      }
    }

    // Three dangling potion vials bouncing in walking rhythm! (Red, Blue, Red)
    // Hanging brass strap loops
    for (let i = 0; i < 3; i++) {
      const lx = [18, 29, 40][i];
      const sw = [sway1, sway2, sway3][i];
      for (let y = 34; y <= 40; y++) {
        px(lx + Math.round(sw * 0.4), y, 6);
        px(lx + 1 + Math.round(sw * 0.4), y, 5);
      }
    }
    drawVial(18, 49 + stepBounce, true, sway1, glowR);
    drawVial(29, 51 + (1 - stepBounce), false, sway2, glowB);
    drawVial(40, 49 + stepBounce, true, sway3, glowR);

    flush();
    return canvas;
  };
})();
return utilitybelt_16bit;
},
function(){
const shadowdagger_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 12, 26],      // 1 deep void outline
    [40, 36, 56],      // 2 black-iron shadow
    [70, 66, 98],      // 3 black-iron mid
    [122, 118, 158],   // 4 steel edge bright
    [226, 232, 255],   // 5 cold white glint
    [255, 255, 255],   // 6 pure flash
    [78, 26, 122],     // 7 dark purple smoke
    [146, 58, 214],    // 8 purple rune bright
    [214, 148, 255],   // 9 rune sparkle
    [60, 26, 42],      // 10 hilt leather dark
    [110, 46, 72],     // 11 hilt leather mid
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function drawDagger(ox, oy, ang, flipCurve, sweepU, t, seed) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function plotL(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }

    // Thin dark purple smoke trails rising from blade tip!
    for (let s = 0; s <= 12; s++) {
      const k = s / 12;
      const su = 24 + k * 9;
      const sv = flipCurve * (k * 3) + Math.sin(t * 0.25 + k * 4.5 + seed) * 2.2;
      if ((s + Math.floor(t / 2)) % 3 === 0 && k > 0.65) continue;
      plotL(su, sv, k < 0.4 ? 8 : 7);
    }

    // Pommel
    for (let u = -26; u <= -21; u += 0.5) {
      const hw = u < -23.5 ? (u + 26) * 0.9 : (-21 - u) * 0.9;
      for (let v = -hw; v <= hw; v += 0.5) plotL(u, v, v < 0 ? 4 : 2);
    }
    // Wrapped dark purple grip
    for (let u = -21; u <= -10; u += 0.5) {
      for (let v = -2.2; v <= 2.2; v += 0.5) {
        plotL(u, v, (Math.floor(u + 30) % 3 === 0) ? 10 : 11);
      }
    }
    // Sharp curved black-iron assassin blade with glowing purple rune markings!
    for (let u = -8; u <= 25; u += 0.5) {
      const frac = (u + 8) / 33;
      const curve = flipCurve * (frac * frac * 7.2);
      const hw = frac < 0.62 ? 4.2 : Math.max(0, (1 - frac) * 11.0);
      for (let dv = -hw; dv <= hw; dv += 0.5) {
        const av = Math.abs(dv);
        let c;
        if (av > hw - 1.1) c = dv * flipCurve < 0 ? 4 : 2;
        else if (av < 0.9 && frac > 0.12 && frac < 0.72) {
          c = (Math.floor(u) % 3 === 0) ? 9 : 8; // glowing purple rune channel!
        } else {
          c = dv * flipCurve < 0 ? 3 : 2;
        }
        // Cold white glint sweeping across blade face!
        if (Math.abs(u - sweepU) < 2.2) c = av < 1.3 ? 6 : 5;
        plotL(u, curve + dv, c);
      }
    }
    // Swept jagged guard
    for (let v = -8; v <= 8; v += 0.5) {
      for (let du = -1.9; du <= 1.9; du += 0.5) {
        plotL(-9 + Math.abs(v) * 0.35 + du, v, du > 0.6 ? 4 : 2);
      }
    }
    plotL(-9, 0, 8);
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep1 = t < 24 ? -8 + (t / 24) * 36 : -99;
    const sweep2 = t >= 24 ? -8 + ((t - 24) / 24) * 36 : -99;
    grid.fill(0);

    // Crossed pair of curved black-iron shadow daggers!
    drawDagger(37, 37, -0.78, -1, sweep2, t, 2.2); // upper-left pointing dagger (behind)
    // tiny inner dark shadow where blades cross
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) px(37 + dx, 37 + dy, 1);
    }
    drawDagger(37, 37, 0.78, 1, sweep1, t, 0.0);   // upper-right pointing dagger (front)

    flush();
    return canvas;
  };
})();
return shadowdagger_16bit;
},
function(){
const hourglassorb_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 18, 36],      // 1 deep indigo outline
    [126, 78, 18],     // 2 wing gold shadow
    [206, 148, 34],    // 3 gold mid
    [250, 208, 72],    // 4 gold bright
    [255, 244, 162],   // 5 gold highlight
    [164, 198, 232],   // 6 glass edge blue-silver
    [224, 242, 255],   // 7 glass highlight
    [66, 26, 108],     // 8 deep purple interior
    [126, 48, 198],    // 9 star sand dark
    [194, 96, 252],    // 10 star sand bright
    [244, 192, 255],   // 11 sparkling sand glow
    [255, 255, 255],   // 12 pure white star grain
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, typeof fn === "function" ? fn(dx, dy, k) : fn);
        }
      }
    }
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph * 2) * 2.2);
    const swayX = Math.round(Math.cos(ph) * 1.1);
    const cx = 37 + swayX;
    const cy = 37 + bobY;
    grid.fill(0);

    // Small ornate golden angel wings flanking the hourglass frame!
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bx = cx + side * 11;
        const by = cy - 4 + f * 3.5;
        const tx = cx + side * (25 - f * 2.8);
        const ty = cy - 12 + f * 6.5 - Math.round(Math.sin(ph * 2) * 1.5);
        seg(bx, by, tx, ty, 2.5 - f * 0.3, (dx, dy, k) => {
          if (dy < -0.5) return k > 0.55 ? 5 : 4;
          return dy > 1.0 ? 2 : 3;
        });
      }
    }

    // Glass hourglass bulbs (upper & lower curved glass chambers)
    for (let dy = -17; dy <= 17; dy++) {
      const ady = Math.abs(dy);
      let hw;
      if (ady < 2) hw = 2.6;
      else if (ady < 12) hw = 2.6 + Math.sin(((ady - 2) / 10) * (Math.PI / 2)) * 8.2;
      else hw = 10.8 - (ady - 12) * 0.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const isEdge = Math.abs(dx) > hw - 1.5;
        let c = isEdge ? (dx < 0 ? 7 : 6) : 8;
        // Star sand level: bottom fills slightly less while top holds shimmering heap!
        const fillWave = Math.sin(ph * 2) * 1.4;
        if (dy < 0 && dy > -10 - fillWave) {
          c = Math.abs(dx) < hw - 1.5 ? (dy > -5 ? 10 : 9) : c;
          if ((Math.abs(dx) + Math.abs(dy)) % 4 === 0 && dy > -9) c = 11;
        }
        if (dy > 0 && dy > 10 - fillWave) {
          c = Math.abs(dx) < hw - 1.5 ? (dy < 13 ? 10 : 9) : c;
          if ((dx + dy + t) % 5 === 0) c = 12;
        }
        // Specular vertical glass reflection stripe on left!
        if (dx === -Math.round(hw - 2.6) && Math.abs(dy) > 3 && Math.abs(dy) < 15) c = 7;
        px(cx + dx, cy + dy, c);
      }
    }

    // Reverse-flowing glowing purple star sand grains floating UPWARD through neck!
    for (let k = 0; k < 6; k++) {
      const life = (t + k * 8) % 48;
      const u = life / 48;
      const gy = cy + 12 - u * 24;
      const gx = cx + Math.round(Math.sin(u * Math.PI * 3 + k) * (u < 0.3 || u > 0.7 ? 2.5 : 0.7));
      px(gx, gy, k % 2 === 0 ? 12 : 11);
    }

    // Golden hourglass end-caps & sleek side pillars!
    for (const sgn of [-1, 1]) {
      const capY = cy + sgn * 18;
      for (let dy = -2; dy <= 2; dy++) {
        const hw = dy === 0 ? 14 : 13;
        for (let dx = -hw; dx <= hw; dx++) {
          let c = dy < 0 || dx < -6 ? 4 : dy > 1 || dx > 6 ? 2 : 3;
          if (dy === -1 && dx < 0 && dx > -10) c = 5;
          px(cx + dx, capY + dy, c);
        }
      }
      // Small finial jewel atop cap
      px(cx, capY + sgn * 3, 5); px(cx - 1, capY + sgn * 3, 3); px(cx + 1, capY + sgn * 3, 3);
      // Thin golden frame struts linking caps
      for (let y = cy - 16; y <= cy + 16; y++) {
        px(cx + sgn * 12, y, sgn < 0 ? 4 : 3);
        px(cx + sgn * 13, y, sgn < 0 ? 3 : 2);
      }
    }

    flush();
    return canvas;
  };
})();
return hourglassorb_16bit;
},
function(){
const lanternshield_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 28],      // 1 outline
    [54, 60, 82],      // 2 iron rim shadow
    [104, 114, 144],   // 3 iron mid
    [164, 176, 208],   // 4 iron bright
    [226, 236, 252],   // 5 iron rim dull glint
    [98, 56, 30],      // 6 dark oak shield face shadow
    [146, 86, 46],     // 7 wood mid plank
    [186, 120, 68],    // 8 wood light plank
    [118, 76, 18],     // 9 brass lattice dark
    [198, 142, 34],    // 10 brass mid
    [248, 204, 72],    // 11 brass bright
    [194, 52, 22],     // 12 warm lantern deep orange
    [248, 122, 28],    // 13 lantern orange flame
    [255, 208, 74],    // 14 lantern bright amber
    [255, 250, 198],   // 15 lantern white-warm core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flicker = Math.sin(ph * 6) * 0.6 + Math.cos(ph * 4) * 0.5;
    const rimAng = ph;
    grid.fill(0);

    const cx = 38, cy = 37;
    // Slight 3/4 thickness backing on left edge (facing slightly right)
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -25; dx <= 24; dx++) {
        const d = Math.hypot((dx + 3) / 23, dy / 26);
        if (d <= 1) px(cx + dx, cy + dy, 2);
      }
    }

    // Iron-rimmed wooden round dungeon shield face!
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx / 23.5, dy / 25.5);
        if (d > 1) continue;
        let c;
        if (d > 0.77) {
          // Heavy riveted steel outer rim with slow dull steel glint sweep!
          const a = Math.atan2(dy, dx);
          const lit = Math.cos(a - rimAng) > 0.65;
          c = d > 0.91 ? (dy < 0 && dx < 6 ? 4 : 2) : (lit ? 5 : dx < 0 && dy < 0 ? 4 : dy > 8 || dx > 10 ? 2 : 3);
          // 8 iron rivets evenly around rim
          const rivetPhase = ((a + Math.PI) / (Math.PI * 2)) * 8;
          if (Math.abs(rivetPhase - Math.round(rivetPhase)) < 0.08 && Math.abs(d - 0.87) < 0.05) c = 5;
        } else {
          // Warm oak shield planks lit from center lantern!
          const plank = (Math.abs((dx + 24) % 8) === 0);
          const glowDist = Math.hypot(dx / 16, dy / 17);
          c = plank ? 6 : (glowDist < 0.72 ? 8 : dx < -4 && dy < 0 ? 7 : 6);
        }
        px(cx + dx, cy + dy, c);
      }
    }

    // Embedded central brass-grated magic lantern!
    const rOuter = 11.2, rGlass = 8.4;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / rOuter, dy / (rOuter * 1.06));
        if (d > 1) continue;
        if (d > 0.75) {
          // Brass circular bezel housing
          px(cx + dx, cy + dy, dy < -2 && dx < 3 ? 11 : dy > 4 || dx > 4 ? 9 : 10);
        } else {
          // Glowing warm orange magic flame behind brass cross-lattice bars!
          const fDist = Math.hypot(dx + flicker * 0.8, (dy - 1.0) * 1.05);
          let c;
          if (fDist < 2.8 + flicker * 0.5) c = 15;
          else if (fDist < 5.2 + flicker * 0.5) c = 14;
          else if (fDist < 7.4) c = 13;
          else c = 12;
          // Brass protective lattice grate bars!
          const bar = (Math.abs(dx) === 0 || Math.abs(dy) === 0);
          if (bar) c = (dx < 0 || dy < 0) ? 11 : 9;
          px(cx + dx, cy + dy, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return lanternshield_16bit;
},
function(){
const dragonfangspear_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 12, 20],      // 1 outline
    [102, 16, 28],     // 2 crimson spiral dark
    [186, 32, 42],     // 3 crimson spiral mid
    [252, 74, 68],     // 4 glowing red mana pulse
    [255, 178, 148],   // 5 mana hot highlight
    [130, 82, 18],     // 6 gold trim shadow
    [214, 158, 36],    // 7 gold mid
    [252, 222, 92],    // 8 gold bright
    [118, 128, 158],   // 9 dragon fang silver shadow
    [188, 198, 226],   // 10 fang mid white-silver
    [238, 244, 255],   // 11 fang bright sheen
    [255, 255, 255],   // 12 pure white tip flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const manaU = -2 + ((t / 30) * 38); // races up spearhead groove!
    const tipFlash = (t >= 26 && t <= 32);
    grid.fill(0);

    const ox = 37, oy = 37;
    const ca = Math.SQRT1_2, sa = Math.SQRT1_2;
    function plotL(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }

    // Gold butt-spike cap at bottom-left
    for (let u = -36; u <= -30; u += 0.5) {
      const hw = (u + 36) * 0.45;
      for (let v = -hw; v <= hw; v += 0.5) plotL(u, v, v < 0 ? 8 : 6);
    }

    // Long red & gold spiral-wrapped spear shaft!
    for (let u = -30; u <= 6; u += 0.5) {
      const spiral = Math.sin(u * 0.72);
      for (let v = -2.2; v <= 2.2; v += 0.5) {
        const isGold = ((u + v * 1.4 + 40) % 7 < 2.2);
        let c = isGold ? (v < 0 ? 8 : 6) : (spiral > 0.2 && v < 0.8 ? 3 : 2);
        plotL(u, v, c);
      }
    }

    // Ornate golden wing-collar guard anchoring the massive dragon fang!
    for (const sgn of [-1, 1]) {
      for (let w = 0; w <= 10; w += 0.5) {
        const uBase = 6 + w * 0.48;
        const th = w < 5 ? 2.6 : 1.7;
        for (let du = -th; du <= th; du += 0.5) {
          plotL(uBase + du, sgn * w, du > 0.5 ? 8 : du < -0.6 ? 6 : 7);
        }
      }
    }

    // Huge curved silver dragon-fang spearhead!
    for (let u = 7; u <= 35; u += 0.5) {
      const frac = (u - 7) / 28;
      // subtle organic dragon tooth curve
      const curve = Math.sin(frac * Math.PI) * 1.4;
      const hw = frac < 0.22 ? 4.8 + frac * 4 : Math.max(0, (1 - frac) * 7.2);
      for (let dv = -hw; dv <= hw; dv += 0.5) {
        const v = curve + dv;
        const av = Math.abs(dv);
        let c;
        if (av > hw - 1.1) c = dv < 0 ? 11 : 9;
        else if (av < 1.15 && frac < 0.8) {
          // Blood-groove channel with racing red mana energy!
          const dMana = Math.abs(u - manaU);
          c = dMana < 3.0 ? 5 : dMana < 6.0 ? 4 : 2;
        } else {
          c = dv < 0 ? 10 : 9;
        }
        if (tipFlash && frac > 0.65) c = av < 1.8 ? 12 : 11;
        plotL(u, v, c);
      }
    }

    // Crimson tassel banner streaming beneath collar!
    for (let s = 0; s <= 10; s++) {
      const k = s / 10;
      const sw = Math.sin((t / N) * Math.PI * 4 + k * 3.5) * 1.8;
      plotL(4 - k * 8, 4.5 + k * 4.5 + sw, k < 0.5 ? 3 : 2);
      plotL(4 - k * 8, 5.5 + k * 4.5 + sw, 4);
    }

    // Crisp white flash starburst at spear tip!
    if (tipFlash) {
      const len = (t === 29) ? 6 : 4;
      for (let d = -len; d <= len; d++) {
        plotL(34 + d, 0, Math.abs(d) <= 1 ? 12 : 11);
        plotL(34, d, Math.abs(d) <= 1 ? 12 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return dragonfangspear_16bit;
},
function(){
const shieldgauge_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 22, 42],      // 1 deep navy outline
    [54, 68, 102],     // 2 steel-blue frame shadow
    [104, 124, 168],   // 3 silver-blue mid
    [176, 194, 228],   // 4 silver-blue bright
    [228, 238, 255],   // 5 frame highlight
    [16, 36, 74],      // 6 inner dark track
    [26, 98, 184],     // 7 cyan hex dark
    [48, 166, 238],    // 8 cyan hex mid
    [118, 222, 255],   // 9 cyan hex bright
    [226, 250, 255],   // 10 defense sheen white-cyan
    [255, 255, 255],   // 11 pure white flash
    [32, 86, 174],     // 12 shield badge blue dark
    [68, 148, 240],    // 13 shield badge blue mid
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sweepX = 16 + ((t / 30) * 58);
    const pulse = (Math.sin(ph * 4) > 0.3);
    grid.fill(0);

    // Angular silver & blue horizontal gauge bar frame (x=19..64, y=27..45)
    for (let y = 26; y <= 46; y++) {
      const dy = Math.abs(y - 36);
      const cut = dy > 6 ? dy - 6 : 0;
      const xL = 18;
      const xR = 65 - cut * 1.4;
      for (let x = xL; x <= Math.round(xR); x++) {
        const isBorder = (y <= 29 || y >= 43 || x >= xR - 3);
        if (isBorder) {
          let c = y <= 28 ? 5 : y === 29 ? 4 : y >= 44 ? 2 : 3;
          if (x >= xR - 2) c = y < 36 ? 4 : 2;
          // Recessed inner bevel
          if ((y === 29 && x < xR - 2) || (y === 43 && x < xR - 2)) c = 1;
          px(x, y, c);
        } else {
          // Glowing cyan hexagonal armor cells inside bar!
          const u = x - 20;
          const cell = Math.floor(u / 7);
          const lx = u % 7;
          const ly = y - 36;
          // slanted hex gap divider
          const gap = (lx === 0 || (lx === 1 && Math.abs(ly) > 3));
          let c;
          if (gap || cell > 5) {
            c = 6;
          } else {
            // Hex shading with upper-bright gradient
            c = ly < -2 ? 9 : ly < 2 ? 8 : 7;
            // Subtle hex facet edge
            if (Math.abs(ly) === 5 && lx > 1 && lx < 6) c = 7;
            // Sweeping bright white defense sheen left -> right!
            const ds = (x - ly * 0.65) - sweepX;
            if (ds > -2.5 && ds < 2.5) c = Math.abs(ds) < 1.0 ? 11 : 10;
          }
          px(x, y, c);
        }
      }
    }

    // Small angular tech brackets above/below gauge end
    for (let x = 24; x <= 56; x++) {
      if (x === 32 || x === 48) continue;
      px(x, 25, x < 42 ? 4 : 3);
      px(x, 47, 2);
    }

    // Bold pulsing shield crest emblem anchored on left end!
    const sx = 17, sy = 36;
    for (let y = 21; y <= 51; y++) {
      const k = (y - 21) / 30;
      let hw;
      if (k < 0.16) hw = 7 + (k / 0.16) * 4.5;
      else if (k < 0.56) hw = 11.5 - (k - 0.16) * 2.5;
      else hw = 10.5 * Math.pow(1 - (k - 0.56) / 0.44, 0.8);
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        const ax = Math.abs(x - sx);
        const bd = Math.min(hw - ax, y - 21, 51 - y);
        let c;
        if (bd < 2.8) {
          c = (x < sx && y < 38) ? 5 : (y > 42 || x > sx + 5) ? 2 : 4;
        } else {
          c = (x < sx) ? (pulse ? 9 : 13) : (pulse ? 8 : 12);
          if (ax <= 1 && y >= 27 && y <= 43) c = pulse ? 11 : 10;
          if (Math.abs(y - 35) <= 1 && ax <= 5) c = pulse ? 11 : 10;
        }
        px(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return shieldgauge_16bit;
},
function(){
const ultimategauge_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 14, 18],      // 1 deep ember outline
    [118, 70, 16],     // 2 gold frame dark
    [194, 134, 30],    // 3 gold frame mid
    [248, 198, 62],    // 4 gold frame bright
    [255, 242, 154],   // 5 gold highlight
    [52, 22, 24],      // 6 dark empty bar track
    [164, 34, 22],     // 7 fiery deep red liquid
    [234, 96, 22],     // 8 blazing orange liquid
    [255, 178, 36],    // 9 amber-gold liquid
    [255, 238, 146],   // 10 platinum bright liquid
    [255, 255, 248],   // 11 dazzling white flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, typeof fn === "function" ? fn(dx, dy, k) : fn);
        }
      }
    }
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Fills smoothly from left to full -> dazzling white-gold burst -> reset!
    let fillFrac;
    let burst = false;
    if (t < 32) {
      fillFrac = 0.22 + (t / 32) * 0.78;
    } else if (t < 40) {
      fillFrac = 1.0;
      burst = true;
    } else {
      fillFrac = 0.22;
    }
    const flashFrame = burst && (t >= 33 && t <= 37);
    grid.fill(0);

    // Ornate golden wing ornaments sweeping off both ends of gauge!
    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const bx = 37 + side * 20;
        const by = 37 + (f - 1) * 5;
        const tx = 37 + side * (28 - f * 2.2);
        const ty = 27 + f * 8.5;
        seg(bx, by, tx, ty, 2.4 - f * 0.35, (dx, dy, k) => {
          if (flashFrame) return 11;
          return dy < -0.5 ? (k > 0.5 ? 5 : 4) : dy > 1 ? 2 : 3;
        });
      }
    }

    // Horizontal beveled golden ultimate gauge frame (x=15..59, y=28..46)
    const xL = 15, xR = 59, yT = 28, yB = 46;
    const fillX = xL + 4 + Math.round((xR - xL - 8) * fillFrac);
    for (let y = yT; y <= yB; y++) {
      const bevel = Math.abs(y - 37) > 6 ? 2 : 0;
      for (let x = xL + bevel; x <= xR - bevel; x++) {
        const isBorder = (y <= yT + 3 || y >= yB - 3 || x <= xL + 3 || x >= xR - 3);
        if (isBorder) {
          let c = flashFrame ? 11 : (y <= yT + 1 ? 5 : y === yT + 2 ? 4 : y >= yB - 2 ? 2 : 3);
          if (!flashFrame && (y === yT + 3 || y === yB - 3)) c = 1;
          px(x, y, c);
        } else {
          // Inner burning orange & platinum light liquid!
          if (x <= fillX) {
            const u = (x - (xL + 4)) / Math.max(1, xR - xL - 8);
            const ly = y - 37;
            const wave = Math.sin(u * 12 - t * 0.55) * 1.1;
            let c;
            if (flashFrame) c = Math.abs(ly) < 3 ? 11 : 10;
            else if (Math.abs(ly - wave) < 1.3) c = 10;
            else if (Math.abs(ly) < 3.0) c = u > 0.72 ? 10 : 9;
            else if (ly < 0) c = 8;
            else c = 7;
            if (x >= fillX - 2 && !burst) c = 11; // bright leading charge edge!
            px(x, y, c);
          } else {
            px(x, y, 6);
          }
        }
      }
    }

    // Top & bottom central golden star-gem finials
    for (const sgn of [-1, 1]) {
      const gy = 37 + sgn * 10;
      seg(37, gy, 37, gy, 3.0, (dx, dy) => flashFrame ? 11 : (dy < 0 ? 5 : 3));
      px(37, gy, flashFrame ? 11 : 10);
    }

    // Radiating burst rays when gauge hits 100%!
    if (flashFrame) {
      for (let d = 1; d <= 6; d++) {
        px(37, 23 - d, d < 4 ? 11 : 5);
        px(37, 51 + d, d < 4 ? 11 : 5);
        px(12 - d, 37, d < 4 ? 11 : 5);
        px(62 + d, 37, d < 4 ? 11 : 5);
      }
    }

    flush();
    return canvas;
  };
})();
return ultimategauge_16bit;
},
function(){
const minimapkey_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 14, 22],      // 1 outline
    [118, 18, 32],     // 2 red pedestal shadow
    [192, 34, 48],     // 3 red pedestal mid
    [244, 78, 82],     // 4 red pedestal bright
    [255, 162, 152],   // 5 pedestal highlight
    [126, 76, 16],     // 6 gold shadow
    [206, 148, 32],    // 7 gold mid
    [250, 208, 72],    // 8 gold bright
    [255, 246, 168],   // 9 gold highlight
    [255, 255, 255],   // 10 crisp white star sparkle
    [66, 14, 24],      // 11 ground contact shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 5.0);
    const sparkle = (t >= 20 && t <= 28);
    grid.fill(0);

    const cx = 36;
    // Small red circular map marker pedestal base!
    for (let dy = -7; dy <= 10; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        // Disc bottom skirt thickness
        const dBot = Math.hypot(dx / 20.5, (dy - 2.5) / 7.2);
        const dTop = Math.hypot(dx / 20.5, dy / 6.8);
        if (dTop <= 1) {
          let c = dy < -2 && dx < 6 ? 4 : dy > 3 ? 2 : 3;
          if (Math.abs(dTop - 0.85) < 0.12 && dy < 0) c = 5;
          // Dark contact shadow beneath floating key shrinks slightly when key rises
          const sh = 1 - bounce * 0.08;
          if (Math.hypot(dx / (11 * sh), dy / (3.4 * sh)) < 1) c = 11;
          px(cx + dx, 52 + dy, c);
        } else if (dBot <= 1 && dy >= 0) {
          px(cx + dx, 52 + dy, dy > 5 || dx > 10 ? 2 : 3);
        }
      }
    }

    // Ornate floating golden key angled diagonally above pedestal!
    const ox = cx, oy = 31 - bounce;
    const ang = 0.78;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function plotL(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }

    // Ornate bow ring at bottom-left of key
    for (let du = -21; du <= -3; du += 0.5) {
      for (let dv = -9; dv <= 9; dv += 0.5) {
        const d = Math.hypot((du + 12) / 8.5, dv / 8.2);
        if (d > 1 || d < 0.44) continue;
        plotL(du, dv, (dv < -1 && du < -8) ? 9 : dv < 2 ? 8 : d > 0.85 ? 6 : 7);
      }
    }
    // Decorative ring collar & shaft
    for (let du = -4; du <= 22; du += 0.5) {
      const collar = (du >= -4 && du <= -1);
      const hw = collar ? 4.2 : 2.2;
      for (let dv = -hw; dv <= hw; dv += 0.5) {
        plotL(du, dv, dv < -0.5 ? 9 : dv > 1.0 ? 6 : 8);
      }
    }
    // Classic twin ornate key teeth!
    for (let du = 11; du <= 15; du += 0.5) {
      for (let dv = 2; dv <= 8.5; dv += 0.5) plotL(du, dv, du < 13 ? 8 : 6);
    }
    for (let du = 17; du <= 21.5; du += 0.5) {
      for (let dv = 2; dv <= 10.5; dv += 0.5) plotL(du, dv, du < 19 ? 8 : 6);
    }
    // Extra crown notch highlight on key bow
    plotL(-21, -2, 9); plotL(-21, 0, 8); plotL(-21, 2, 7);

    // Crisp white 4-point star sparkle blinking once on key teeth!
    if (sparkle) {
      const [sx, sy] = [ox + 20 * sa + 7 * ca, oy - 20 * ca + 7 * sa];
      const len = (t === 24) ? 5 : 3;
      for (let d = -len; d <= len; d++) {
        px(sx + d, sy, Math.abs(d) <= 1 ? 10 : 9);
        px(sx, sy + d, Math.abs(d) <= 1 ? 10 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return minimapkey_16bit;
},
function(){
const minimapstairs_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 26, 48],      // 1 deep navy outline
    [22, 94, 152],     // 2 cyan ring shadow
    [48, 168, 228],    // 3 cyan ring mid
    [122, 222, 255],   // 4 cyan ring bright
    [22, 34, 62],      // 5 inner abyss dark blue
    [44, 64, 104],     // 6 abyss mid blue
    [142, 156, 184],   // 7 stone step riser shadow
    [206, 218, 238],   // 8 stone step mid
    [244, 248, 255],   // 9 stone step top white
    [255, 255, 255],   // 10 pure white arrow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 4)) * 4.0);
    grid.fill(0);

    const cx = 36, cy = 36;
    // Chunky circular cyan map marker bezel!
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 26.8) continue;
        if (d >= 20.5) {
          let c = dy < -6 && dx < 8 ? 4 : dy > 10 || dx > 12 ? 2 : 3;
          if (d >= 20.5 && d < 22.0) c = 1; // crisp inner bevel line
          px(cx + dx, cy + dy, c);
        } else {
          // Deep dungeon stairwell dark background
          px(cx + dx, cy + dy, dy < -6 ? 6 : 5);
        }
      }
    }

    // Three crisp white descending stone stairs steps inside frame!
    for (let s = 0; s < 3; s++) {
      const x0 = 21 + s * 6;
      const x1 = 50;
      const yTop = 30 + s * 7;
      const yBot = yTop + 6;
      for (let y = yTop; y <= yBot; y++) {
        for (let x = x0; x <= x1; x++) {
          if (Math.hypot(x - cx, y - cy) >= 20.0) continue;
          let c = (y <= yTop + 2) ? 9 : (y === yTop + 3) ? 8 : 7;
          if (x === x0 && y > yTop + 1) c = 8;
          px(x, y, c);
        }
      }
      // Subtle riser shadow outline between steps
      for (let x = x0; x <= x1; x++) {
        if (Math.hypot(x - cx, yTop - 1 - cy) < 20.0) px(x, yTop - 1, 1);
      }
    }

    // Cute bouncy white downward triangle indicator arrow bobbing above stairs!
    const ax = 39, ay = 24 + bounce;
    for (let r = 0; r <= 6; r++) {
      const hw = 6 - r;
      for (let dx = -hw; dx <= hw; dx++) {
        px(ax + dx, ay + r - 3, r === 0 || dx < 0 ? 10 : 9);
      }
    }
    // Thin arrow stem top
    for (let y = ay - 7; y <= ay - 4; y++) {
      px(ax - 1, y, 10); px(ax, y, 10); px(ax + 1, y, 9);
    }

    flush();
    return canvas;
  };
})();
return minimapstairs_16bit;
},
function(){
const minimapsave_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 28, 28],      // 1 deep forest-teal outline
    [22, 106, 62],     // 2 vivid green frame dark
    [42, 178, 92],     // 3 vivid green frame mid
    [108, 232, 134],   // 4 bright green frame glow
    [206, 255, 212],   // 5 pulse mint-white rim
    [18, 46, 56],      // 6 dark recessed center bg
    [24, 96, 172],     // 7 droplet deep blue
    [54, 174, 240],    // 8 droplet cyan mid
    [138, 228, 255],   // 9 droplet aqua bright
    [255, 255, 255],   // 10 pure white glint & cross star
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0.35;
    const bounce = Math.round(Math.sin(ph * 2) * 2.2);
    const starBright = (Math.sin(ph * 4) > 0.25);
    grid.fill(0);

    const cx = 37, cy = 37;
    // Vivid green beveled diamond marker frame pulsing softly!
    for (let dy = -28; dy <= 28; dy++) {
      for (let dx = -28; dx <= 28; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > 28) continue;
        if (man >= 20) {
          let c;
          if (man === 20) c = 1;
          else if (pulse && dy < 0) c = 5;
          else if (dy < -4 && dx < 10) c = 4;
          else if (dy > 8 || dx > 10) c = 2;
          else c = 3;
          px(cx + dx, cy + dy, c);
        } else {
          px(cx + dx, cy + dy, 6);
        }
      }
    }

    // Translucent cyan water droplet floating gently in center!
    const dyDrop = cy + bounce;
    for (let y = -13; y <= 11; y++) {
      let hw;
      if (y < 0) {
        hw = ((y + 13) / 13) * 9.5;
      } else {
        const k = y / 11;
        hw = Math.sqrt(Math.max(0, 1 - k * k)) * 9.8;
      }
      for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        if (Math.abs(x) > hw) continue;
        const rel = x / Math.max(1, hw);
        let c = y < -2 ? 9 : rel > 0.35 || y > 7 ? 7 : 8;
        if (pulse && y < -4 && x < 2) c = 10;
        px(cx + x, dyDrop + y, c);
      }
    }
    // Crisp curved specular water droplet highlight!
    px(cx - 4, dyDrop + 1, 10); px(cx - 4, dyDrop + 2, 10); px(cx - 4, dyDrop + 3, 9);
    px(cx - 3, dyDrop + 4, 10);

    // Tiny cross-star twinkle floating upper-right of droplet!
    const sx = cx + 8, sy = cy - 9 - Math.round(bounce * 0.5);
    px(sx, sy, 10);
    if (starBright) {
      px(sx - 1, sy, 9); px(sx + 1, sy, 9); px(sx, sy - 1, 9); px(sx, sy + 1, 9);
      px(sx - 2, sy, 10); px(sx + 2, sy, 10); px(sx, sy - 2, 10); px(sx, sy + 2, 10);
    } else {
      px(sx - 1, sy, 9); px(sx + 1, sy, 9); px(sx, sy - 1, 9); px(sx, sy + 1, 9);
    }

    flush();
    return canvas;
  };
})();
return minimapsave_16bit;
}
]);
