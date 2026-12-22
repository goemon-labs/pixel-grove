window.pixelBatch("3351-16bit",[
function(){
const hauntedsword_16bit = (() => {
  const S = 72;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 16, 30],      // 1 outline
    [42, 38, 56],      // 2 black-iron dark
    [68, 66, 92],      // 3 black-iron mid
    [108, 108, 140],   // 4 black-iron light
    [164, 170, 204],   // 5 iron sheen
    [242, 246, 255],   // 6 pure glint
    [118, 72, 18],     // 7 gold shadow
    [194, 134, 34],    // 8 gold mid
    [242, 196, 68],    // 9 gold bright
    [255, 240, 148],   // 10 gold highlight
    [92, 14, 28],      // 11 eye socket / blood dark
    [186, 24, 44],     // 12 ruby iris mid
    [255, 58, 64],     // 13 glowing red eye
    [255, 170, 140],   // 14 eye flare
    [82, 34, 118],     // 15 dark aura violet
    [146, 68, 206],    // 16 eerie aura glow
    [54, 22, 36],      // 17 grip dark leather
    [96, 38, 52],      // 18 grip mid leather
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function disk(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if ((x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1) px(x, y, c);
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
    grid.fill(0);

    const bobY = Math.round(Math.sin(ph * 2) * 3);
    const swayX = Math.round(Math.sin(ph) * 1.4);
    const ox = 36 + swayX;
    const oy = 37 + bobY;

    // Subtle cursed violet wisps orbiting blade
    for (let k = 0; k < 3; k++) {
      const a = ph * (k === 1 ? -1 : 1) + k * 2.1;
      const wx = ox + Math.cos(a) * (16 + k * 2) - 4;
      const wy = oy + Math.sin(a) * 12 + (k === 2 ? -10 : 4);
      const sz = ((t + k * 7) % 15 < 5) ? 2 : 1;
      px(wx, wy, 15);
      if (sz === 2) { px(wx, wy - 1, 16); px(wx + 1, wy, 15); }
    }

    // Diagonal greatsword tilted slightly right (~30 deg clockwise from vertical)
    const ang = 0.56 + Math.sin(ph) * 0.05;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Transform local blade coords (u along blade toward tip=+, v across blade)
    function plotLocal(u, v, c) {
      px(ox + u * sa + v * ca, oy - u * ca + v * sa, c);
    }

    // Pommel spike & heavy gold orb
    for (let u = -28; u <= -20; u++) {
      const w = u < -25 ? (u + 28) * 1.1 : 3.2 - Math.abs(u + 23) * 0.35;
      for (let v = -Math.ceil(w); v <= Math.ceil(w); v++) {
        if (Math.abs(v) > w) continue;
        let c = 8;
        if (v < -1 || u < -25) c = 9;
        if (v === -2 && u === -23) c = 10;
        if (v > 1.2) c = 7;
        plotLocal(u, v, c);
      }
    }

    // Dark leather wrapped grip
    for (let u = -20; u <= -8; u++) {
      for (let v = -2.6; v <= 2.6; v += 0.5) {
        const band = ((Math.round(u + 30) % 3) === 0);
        let c = band ? 17 : 18;
        if (v < -1.5 && !band) c = 11;
        if (v > 1.5) c = 1;
        plotLocal(u, v, c);
      }
    }

    // Wide menacing greatsword blade (u = -6 to 28)
    for (let u = -6; u <= 29; u += 0.5) {
      let halfW = 5.4 - Math.max(0, (u - 15)) * 0.38;
      if (u > 19) halfW = Math.max(0, (29 - u) * 0.42);
      if (u < -1) halfW = 5.0;
      const notch = (u > 10 && u < 12) ? 1.1 : (u > 2 && u < 4 ? 0.6 : 0);
      for (let v = -Math.ceil(halfW); v <= Math.ceil(halfW); v += 0.5) {
        const av = Math.abs(v);
        if (av > halfW - (v < 0 ? notch : 0)) continue;
        let c = 3;
        if (av >= halfW - 1.3 - (v < 0 ? notch : 0)) c = v < 0 ? 5 : 2;
        else if (av < 1.1 && u < 20) c = u % 4 < 2 ? 1 : 15; // cursed fuller groove
        else if (v < 0) c = 4;
        else c = 2;
        // Occasional cursed iron glint sweeping up
        const sweep = -4 + ((t * 1.4) % 42);
        if (Math.abs(u - sweep) < 1.8 && v < 1.5 && av > 1.0) c = 5;
        if (Math.abs(u - sweep) < 0.8 && v < -1.2) c = 6;
        // Gold inlaid runes near base
        if (u > 1 && u < 9 && Math.abs(v) < 0.7 && Math.floor(u) % 2 === 0) c = 13;
        plotLocal(u, v, c);
      }
    }

    // Ornate hooked gold & black-iron crossguard with central eye housing
    for (let v = -12; v <= 12; v += 0.5) {
      const av = Math.abs(v);
      const wingW = av < 5 ? 3.8 : av < 9 ? 2.6 : 1.7;
      const curve = av > 4 ? (av - 4) * 0.45 : 0;
      for (let du = -wingW; du <= wingW; du += 0.5) {
        const u = -7 + curve + du;
        let c = 8;
        if (du > 1.2) c = 9;
        if (du < -1.4 || av > 9) c = 7;
        if (Math.abs(du) < 0.7 && av > 5.5 && av < 8.5) c = 1;
        if (du > 1.8 && av < 3) c = 10;
        plotLocal(u, v, c);
      }
    }

    // Guard horn spikes
    for (const sgn of [-1, 1]) {
      for (let k = 0; k <= 5; k++) {
        plotLocal(-2.8 + k * 0.85, sgn * (11.5 - k * 0.25), k > 3 ? 10 : k > 1 ? 9 : 8);
        plotLocal(-3.6 + k * 0.8, sgn * (12.0 - k * 0.25), 7);
      }
    }

    // Dark bezel around the cursed red eye in hilt center
    const ex = Math.round(ox - 7 * sa);
    const ey = Math.round(oy + 7 * ca);
    disk(ex, ey, 5.2, 4.6, 1);
    disk(ex, ey, 4.4, 3.8, 7);
    disk(ex, ey, 3.6, 3.0, 1);

    // Blinking red demonic eye!
    const blinkCycle = t % 30;
    const closed = blinkCycle === 14 || blinkCycle === 15;
    const half = blinkCycle === 13 || blinkCycle === 16;
    if (closed) {
      for (let dx = -3; dx <= 3; dx++) px(ex + dx, ey, 11);
      px(ex - 1, ey, 13); px(ex, ey, 13); px(ex + 1, ey, 13);
    } else if (half) {
      for (let dx = -3; dx <= 3; dx++) {
        px(ex + dx, ey, Math.abs(dx) <= 1 ? 13 : 12);
        if (Math.abs(dx) <= 2) px(ex + dx, ey - 1, 11);
      }
      px(ex, ey, 14);
    } else {
      disk(ex, ey, 3.1, 2.3, 12);
      disk(ex, ey, 2.2, 1.8, 13);
      // vertical slit pupil
      px(ex, ey - 1, 1); px(ex, ey, 1); px(ex, ey + 1, 1);
      // flare sparkle
      const glow = (t % 30 < 5);
      px(ex - 1, ey - 1, 14);
      if (glow) {
        px(ex - 1, ey - 2, 6);
        px(ex, ey - 1, 14);
        px(ex + 1, ey - 1, 14);
        px(ex - 2, ey, 13);
      }
    }

    flush();
    return canvas;
  };
})();
return hauntedsword_16bit;
},
function(){
const magmagolem_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 14, 24],      // 1 outline
    [38, 32, 46],      // 2 obsidian shadow
    [58, 50, 70],      // 3 obsidian dark
    [88, 78, 102],     // 4 obsidian mid
    [128, 118, 142],   // 5 obsidian edge light
    [172, 162, 186],   // 6 obsidian rim specular
    [124, 18, 14],     // 7 magma deep red
    [198, 42, 18],     // 8 magma crimson
    [244, 102, 20],    // 9 magma orange
    [255, 184, 42],    // 10 magma bright amber
    [255, 244, 166],   // 11 magma white-yellow core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function polyRock(cx, cy, rx, ry, seed, lightDx, lightDy) {
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const a = Math.atan2(dy, dx);
        const crag = 0.9 + 0.14 * Math.sin(a * 5 + seed) + 0.08 * Math.cos(a * 7 - seed * 1.7);
        const d = Math.hypot(dx, dy);
        if (d > crag) continue;
        const lit = dx * lightDx + dy * lightDy;
        let c = 3;
        if (lit < -0.35) c = 5;
        if (lit < -0.68 || (dy < -0.7 && dx < 0.2)) c = 6;
        if (lit > 0.22 || dy > 0.55) c = 2;
        if ((x + y * 3 + Math.round(seed * 5)) % 17 === 0 && c === 3) c = 4;
        if ((x * 2 - y + Math.round(seed * 3)) % 13 === 0 && c === 4) c = 5;
        if (c === 3 && lit < -0.05) c = 4;
        px(x, y, c);
      }
    }
  }
  function crackLine(x0, y0, x1, y1, pulse, w) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = Math.round(x0 + (x1 - x0) * k + Math.sin(k * 9) * 0.7);
      const y = Math.round(y0 + (y1 - y0) * k);
      const edgeC = pulse === 2 ? 9 : pulse === 1 ? 8 : 7;
      const midC = pulse === 2 ? 11 : pulse === 1 ? 10 : 9;
      if (w >= 2) {
        px(x - 1, y, edgeC); px(x + 1, y, edgeC);
        px(x, y - 1, edgeC); px(x, y + 1, edgeC);
      } else {
        px(x + 1, y, 7);
      }
      px(x, y, i % 3 === 0 && pulse > 0 ? midC : (pulse === 0 ? 8 : 10));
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
    const heave = Math.round(Math.sin(ph * 2) * 2.1);
    const pulseWave = Math.sin(ph * 4);
    const pulse = pulseWave > 0.35 ? 2 : pulseWave > -0.35 ? 1 : 0;
    grid.fill(0);

    // Back leg (right side behind torso)
    polyRock(45, 55, 7, 9, 4.1, -0.7, -0.7);
    polyRock(48, 63, 7, 4, 2.2, -0.6, -0.8);
    crackLine(43, 51, 47, 58, pulse, 1);

    // Back arm (far right swinging slightly)
    const armY = heave;
    polyRock(55, 34 + armY, 7, 8, 1.3, -0.7, -0.7);
    polyRock(57, 46 + armY, 8, 10, 5.4, -0.6, -0.8);
    crackLine(55, 39 + armY, 58, 51 + armY, pulse, 1);

    // Front leg (left sturdy boulder)
    polyRock(27, 56, 8, 9, 0.8, -0.7, -0.7);
    polyRock(29, 64, 9, 4, 3.1, -0.6, -0.8);
    crackLine(25, 52, 29, 60, pulse, 1);

    // Waist / core magma ring
    polyRock(36, 46 + Math.round(heave * 0.4), 11, 7, 2.7, -0.6, -0.8);
    crackLine(28, 46 + Math.round(heave * 0.4), 45, 45 + Math.round(heave * 0.4), pulse, 2);

    // Huge barrel obsidian chest (facing slightly right)
    const ty = heave;
    polyRock(36, 30 + ty, 15, 13, 1.9, -0.7, -0.7);
    // Chest shadow line separation
    for (let x = 23; x <= 48; x++) px(x, 42 + ty, 1);

    // Central molten heart fissure & branching cracks
    crackLine(37, 22 + ty, 38, 39 + ty, pulse, 2);
    crackLine(29, 27 + ty, 37, 30 + ty, pulse, 1);
    crackLine(38, 29 + ty, 47, 26 + ty, pulse, 1);
    crackLine(32, 35 + ty, 38, 33 + ty, pulse, 1);
    crackLine(38, 34 + ty, 45, 38 + ty, pulse, 1);
    // Glowing chest core diamond
    const coreC = pulse === 2 ? 11 : 10;
    px(37, 29 + ty, coreC); px(38, 29 + ty, coreC);
    px(37, 30 + ty, coreC); px(38, 30 + ty, coreC);

    // Massive recessed obsidian head facing right
    polyRock(40, 16 + ty, 9, 7, 6.2, -0.65, -0.75);
    // Brow ridge crevice
    for (let x = 36; x <= 47; x++) px(x, 15 + ty, 1);
    // Glowing magma eyes & jaw slit
    px(40, 17 + ty, pulse > 0 ? 11 : 10); px(41, 17 + ty, 10);
    px(45, 17 + ty, pulse > 0 ? 11 : 10); px(46, 17 + ty, 10);
    px(39, 17 + ty, 8); px(44, 17 + ty, 8);
    crackLine(39, 20 + ty, 46, 20 + ty, pulse, 1);

    // Heavy left shoulder boulder & forearm (foreground!)
    polyRock(20, 27 + ty, 10, 9, 3.8, -0.7, -0.7);
    crackLine(15, 24 + ty, 25, 30 + ty, pulse, 1);
    polyRock(17, 42 + Math.round(ty * 0.9), 8, 10, 0.5, -0.7, -0.7);
    // Forearm dark outline separation
    for (let y = 29 + ty; y <= 38 + ty; y++) px(25, y, 1);
    crackLine(14, 38 + ty, 21, 47 + ty, pulse, 2);

    // Tiny rising ember spark above shoulder
    const sparkY = 12 - (t % 12);
    if (t % 12 < 9) {
      px(20 + Math.round(Math.sin(t * 0.8) * 2), sparkY, t % 3 === 0 ? 11 : 9);
      px(52 - (t % 4), 16 - (t % 10), 10);
    }

    flush();
    return canvas;
  };
})();
return magmagolem_16bit;
},
function(){
const iceelemental_16bit = (() => {
  const S = 72;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 28, 54],      // 1 cold navy outline
    [32, 74, 138],     // 2 deep ice blue
    [56, 128, 202],    // 3 ice shadow mid
    [104, 188, 242],   // 4 clear ice cyan
    [172, 232, 255],   // 5 pale ice crystal
    [232, 250, 255],   // 6 bright frost highlight
    [255, 255, 255],   // 7 pure sparkle white
    [118, 108, 214],   // 8 subtle violet refraction
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function tri(x0, y0, x1, y1, x2, y2, c) {
    const minX = Math.floor(Math.min(x0, x1, x2)), maxX = Math.ceil(Math.max(x0, x1, x2));
    const minY = Math.floor(Math.min(y0, y1, y2)), maxY = Math.ceil(Math.max(y0, y1, y2));
    const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (!d) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d;
        const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d;
        const g = 1 - a - b;
        if (a >= -0.02 && b >= -0.02 && g >= -0.02) px(x, y, typeof c === "function" ? c(x, y, a, b, g) : c);
      }
    }
  }
  function drawMote(mx, my, bright) {
    px(mx, my, 7);
    px(mx - 1, my, bright ? 6 : 5);
    px(mx + 1, my, bright ? 6 : 5);
    px(mx, my - 1, bright ? 6 : 5);
    px(mx, my + 1, bright ? 6 : 5);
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
    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const armDy = Math.round(Math.sin(ph * 2 - 0.8) * 3.2);
    grid.fill(0);

    // Orbiting crystal motes (back pass)
    const ox1 = 36 + Math.cos(ph) * 23;
    const oy1 = 30 + Math.sin(ph) * 8;
    if (Math.sin(ph) < 0) drawMote(ox1, oy1, t % 12 < 6);
    const ox2 = 36 + Math.cos(ph + Math.PI) * 23;
    const oy2 = 39 + Math.sin(ph + Math.PI) * 7;
    if (Math.sin(ph + Math.PI) < 0) drawMote(ox2, oy2, (t + 6) % 12 < 6);

    // Tapering swirling frost tail
    for (let y = 39; y <= 63; y++) {
      const k = (y - 39) / 24;
      const w = (1 - k * 0.88) * 10.5;
      const sw = Math.sin(ph * 2 + k * 4.6) * (2.2 + k * 3.0);
      const cx = 35 + sw;
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        const rel = (x - cx) / Math.max(1, w);
        let c = rel < -0.35 ? 5 : rel < 0.2 ? 4 : 3;
        if (Math.abs((y + Math.round(rel * 2)) % 6) === 0 && rel < 0.25) c = 6;
        if (rel > 0.65) c = 2;
        if (k > 0.7) c = rel < 0 ? 4 : 2;
        if (k > 0.15 && k < 0.55 && rel > 0.2 && rel < 0.5 && (y % 4 === 0)) c = 8;
        px(x, y + Math.round(bob * (1 - k * 0.45)), c);
      }
    }

    const ty = bob;
    // Right sculpted crystalline arm (back side, bent forward gracefully)
    const rAy = ty - armDy;
    tri(43, 25 + rAy, 51, 22 + rAy, 48, 30 + rAy, 4);
    tri(48, 30 + rAy, 51, 22 + rAy, 56, 27 + rAy, 5);
    // forearm shard
    tri(50, 29 + rAy, 56, 27 + rAy, 62, 37 + rAy, 3);
    tri(50, 29 + rAy, 56, 27 + rAy, 58, 32 + rAy, 6);
    // outline separator behind elbow
    px(49, 28 + rAy, 2); px(49, 29 + rAy, 2);

    // Humanoid faceted torso & waist
    tri(24, 24 + ty, 36, 21 + ty, 36, 41 + ty, 5);
    tri(36, 21 + ty, 47, 25 + ty, 36, 41 + ty, 3);
    tri(24, 24 + ty, 29, 39 + ty, 36, 41 + ty, 4);
    tri(47, 25 + ty, 42, 39 + ty, 36, 41 + ty, 2);
    // Specular ice facet edge & internal dark crease
    tri(26, 25 + ty, 34, 23 + ty, 33, 35 + ty, 6);
    for (let y = 26 + ty; y <= 38 + ty; y++) px(36, y, 2);
    // Bright crystal diamond core on chest
    tri(36, 27 + ty, 32, 31 + ty, 40, 31 + ty, 7);
    tri(36, 36 + ty, 32, 31 + ty, 40, 31 + ty, 5);
    px(36, 31 + ty, 7);

    // Sharp crystal crown spikes & sculpted head facing right
    tri(29, 13 + ty, 34, 20 + ty, 27, 19 + ty, 5);
    tri(35, 7 + ty, 40, 17 + ty, 31, 17 + ty, 6);
    tri(42, 10 + ty, 45, 19 + ty, 38, 17 + ty, 4);
    // Chin / head planes
    for (let x = 29; x <= 44; x++) px(x, 24 + ty, 1);
    tri(30, 15 + ty, 42, 15 + ty, 38, 24 + ty, 5);
    tri(42, 15 + ty, 45, 20 + ty, 38, 24 + ty, 3);
    tri(30, 15 + ty, 35, 15 + ty, 34, 22 + ty, 6);
    // Crisp glowing cyan-white eyes facing right
    px(37, 19 + ty, 1); px(38, 19 + ty, 1); px(39, 19 + ty, 7); px(40, 19 + ty, 7);
    px(42, 19 + ty, 1); px(43, 19 + ty, 7);

    // Foreground left crystalline arm (shoulder pauldron + sleek forearm blade)
    const lAy = ty + armDy;
    // shoulder crystal guard
    tri(20, 23 + lAy, 28, 23 + lAy, 24, 31 + lAy, 6);
    tri(20, 23 + lAy, 16, 29 + lAy, 24, 31 + lAy, 4);
    for (let y = 24 + lAy; y <= 32 + lAy; y++) px(25, y, 2);
    // sleek forearm icicle lance sweeping down-left
    tri(18, 29 + lAy, 24, 31 + lAy, 10, 44 + lAy, 5);
    tri(24, 31 + lAy, 18, 39 + lAy, 10, 44 + lAy, 3);
    tri(18, 29 + lAy, 14, 37 + lAy, 10, 44 + lAy, 7);

    // Orbiting crystal motes (front pass)
    if (Math.sin(ph) >= 0) drawMote(ox1, oy1, t % 12 < 6);
    if (Math.sin(ph + Math.PI) >= 0) drawMote(ox2, oy2, (t + 6) % 12 < 6);

    flush();
    return canvas;
  };
})();
return iceelemental_16bit;
},
function(){
const fireelemental_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [38, 12, 18],      // 1 deep ember outline
    [118, 18, 18],     // 2 dark crimson edge
    [196, 40, 18],     // 3 vivid red flame
    [246, 104, 20],    // 4 blazing orange
    [255, 180, 34],    // 5 golden yellow
    [255, 238, 124],   // 6 pale yellow heat
    [255, 255, 244],   // 7 pure white eye/spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function drawFlameTongue(bx, by, tx, ty, baseW, ph, shift) {
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const curve = Math.sin(u * Math.PI * 1.4 + ph + shift) * (1 - u * 0.25) * 3.0;
      const x = bx + (tx - bx) * u + curve;
      const y = by + (ty - by) * u;
      const r = Math.max(0.7, (1 - u * 0.92) * baseW);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy) / r;
          if (d > 1) continue;
          let c = u > 0.78 ? 3 : 4;
          if (d < 0.45 && u < 0.72) c = 5;
          if (d < 0.24 && u < 0.48) c = 6;
          if (u > 0.90) c = 2;
          px(x + dx, y + dy, c);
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
    grid.fill(0);

    // Rising roaring flame pillar body
    for (let y = 16; y <= 63; y++) {
      const k = (y - 16) / 47;
      const lick = Math.sin(ph * 4 - k * 6.5) * 3.0 * (1 - k * 0.6);
      const sway = Math.cos(ph * 2 - k * 3.8) * 1.8;
      let halfW = k < 0.25 ? 8 + k * 24 : k < 0.65 ? 14 + Math.sin((k - 0.25) / 0.4 * Math.PI) * 3 : 14 - (k - 0.65) * 26;
      halfW += Math.sin(ph * 6 + y * 0.5) * 1.8 * (1 - k * 0.5);
      const cx = 36 + sway + lick * 0.35;
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const d = Math.abs(x - cx) / Math.max(1, halfW);
        const heat = 1 - d + Math.sin(ph * 6 + y * 0.32 + x * 0.2) * 0.14 - (1 - k) * 0.18;
        if (d > 1) continue;
        let c = 2;
        if (heat > 0.15) c = 3;
        if (heat > 0.38) c = 4;
        if (heat > 0.62) c = 5;
        if (heat > 0.82 && k > 0.25 && k < 0.85) c = 6;
        px(x, y, c);
      }
    }

    // Wild roaring crown flame tongues curling upward!
    drawFlameTongue(28, 22, 22, 10 + Math.sin(ph * 4) * 2, 4.2, ph * 4, 0.2);
    drawFlameTongue(34, 20, 31, 7 + Math.cos(ph * 4) * 2, 5.2, ph * 4, 1.4);
    drawFlameTongue(39, 20, 41, 8 + Math.sin(ph * 4 + 1) * 2, 4.8, ph * 4, 2.5);
    drawFlameTongue(44, 23, 49, 12 + Math.cos(ph * 4 + 1) * 2, 3.8, ph * 4, 3.6);

    // Expressive curled flame arms with blazing licks
    const liftL = Math.sin(ph * 4) * 3.5;
    const liftR = Math.sin(ph * 4 + 1.8) * 3.5;
    drawFlameTongue(25, 39, 9, 22 + liftL, 5.6, ph * 4, 0.8);
    drawFlameTongue(16, 31 + liftL * 0.4, 12, 17 + liftL, 2.6, ph * 4, 2.1);
    drawFlameTongue(47, 38, 63, 21 + liftR, 5.4, ph * 4, 2.2);
    drawFlameTongue(55, 30 + liftR * 0.4, 59, 16 + liftR, 2.6, ph * 4, 3.4);

    // Fierce white glowing eyes looking slightly right
    const ey = 29 + Math.round(Math.sin(ph * 2) * 1.1);
    const ex = 38;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 1; dx++) px(ex - 2 + dx, ey + dy, 2);
      for (let dx = -1; dx <= 3; dx++) px(ex + 5 + dx, ey + dy, 2);
    }
    px(ex - 4, ey - 1, 7); px(ex - 3, ey, 7); px(ex - 2, ey, 7); px(ex - 1, ey + 1, 7);
    px(ex - 3, ey + 1, 6); px(ex - 2, ey + 1, 6);
    px(ex + 4, ey + 1, 7); px(ex + 5, ey, 7); px(ex + 6, ey, 7); px(ex + 7, ey - 1, 7);
    px(ex + 5, ey + 1, 6); px(ex + 6, ey + 1, 6);

    // Bright rising ember sparks
    for (let k = 0; k < 3; k++) {
      const life = (t + k * 16) % 48;
      if (life < 26) {
        const sy = 17 - Math.round((life / 26) * 12);
        const sx = 30 + k * 6 + Math.round(Math.sin(life * 0.5 + k) * 3);
        px(sx, sy, life < 12 ? 7 : 5);
        if (life < 14) px(sx, sy + 1, 4);
      }
    }

    flush();
    return canvas;
  };
})();
return fireelemental_16bit;
},
function(){
const stormelemental_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 16, 36],      // 1 deep storm outline
    [28, 36, 76],      // 2 dark thundercloud shadow
    [48, 64, 120],     // 3 cloud navy mid
    [82, 106, 174],    // 4 cloud blue-gray light
    [138, 168, 228],   // 5 cloud crisp rim highlight
    [186, 126, 14],    // 6 gold-amber arc shade
    [250, 200, 36],    // 7 golden lightning
    [255, 244, 128],   // 8 bright electric yellow
    [255, 255, 250],   // 9 white-hot flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function puff(cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        // Underside rim crease for distinct billowing cloud layers
        if (d > 0.80 && dy > 0.45) { px(x, y, 2); continue; }
        let c = 3;
        if (dy < -0.15 && dx < 0.45) c = 4;
        if (dy < -0.58 && dx < 0.2 && d > 0.48) c = 5;
        if (dy > 0.28 || dx > 0.55) c = 2;
        if (c === 3 && (x + y * 2) % 9 === 0 && dy > 0) c = 2;
        px(x, y, c);
      }
    }
  }
  function bolt(pts, thick, flash) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let s = 0; s <= steps; s++) {
        const k = s / Math.max(1, steps);
        const x = Math.round(x0 + (x1 - x0) * k);
        const y = Math.round(y0 + (y1 - y0) * k);
        if (thick >= 2) {
          px(x - 1, y, flash ? 8 : 6); px(x + 1, y, flash ? 8 : 6);
          px(x, y - 1, flash ? 8 : 6); px(x, y + 1, flash ? 8 : 6);
        } else {
          px(x, y + 1, 6);
        }
        px(x, y, flash ? 9 : (s % 2 === 0 ? 8 : 7));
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
    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const pulse = Math.round(Math.sin(ph * 4) * 1.1);
    const flashL = (t % 12 < 4);
    const flashR = ((t + 6) % 12 < 4);
    grid.fill(0);

    // Swirling storm tail funnel below cloud body
    for (let y = 41; y <= 63; y++) {
      const k = (y - 41) / 22;
      const w = (1 - k * 0.85) * 11;
      const sx = 36 + Math.sin(ph * 4 + k * 5.0) * (2.5 + k * 2.8);
      for (let x = Math.round(sx - w); x <= Math.round(sx + w); x++) {
        const rel = (x - sx) / Math.max(1, w);
        const band = ((Math.floor(y / 4 + Math.sin(ph * 4)) % 2) === 0);
        px(x, y + Math.round(bob * 0.5), rel < -0.25 ? (band ? 5 : 4) : rel < 0.35 ? 3 : 2);
      }
    }

    // Back golden zig-zag lightning arm (right)
    const rJit = (t % 6 < 3) ? -2 : 2;
    bolt([
      [48, 28 + bob],
      [56, 21 + bob + rJit],
      [54, 30 + bob],
      [64, 24 + bob - rJit],
      [60, 35 + bob],
    ], 2, flashR);

    // Billowing multi-puff thundercloud body with crisp highlight rims
    puff(25, 31 + bob, 11 + pulse, 10);
    puff(47, 30 + bob, 10 + pulse, 9);
    puff(36, 36 + bob, 15, 10 + pulse);
    puff(30, 20 + bob, 9, 8);
    puff(43, 21 + bob, 9, 7);
    puff(36, 27 + bob, 11, 9 + pulse);
    // Crisp puff separation rim arcs
    for (let a = 0; a < 9; a++) {
      const ax = 27 + a * 2;
      const ay = 34 + bob + Math.round(Math.sin(a * 0.4) * 2);
      px(ax, ay, 5);
    }

    // Chest lightning emblem crackling inside stormcloud
    bolt([[34, 29 + bob], [40, 33 + bob], [35, 36 + bob], [40, 41 + bob]], 1, flashL || flashR);

    // Crown lightning horns
    bolt([[31, 13 + bob], [28, 7 + bob]], 1, flashL);
    bolt([[43, 14 + bob], [47, 8 + bob]], 1, flashR);

    // Fierce glowing yellow eyes facing right
    for (let dx = -2; dx <= 2; dx++) px(35 + dx, 24 + bob, 1);
    for (let dx = -2; dx <= 2; dx++) px(43 + dx, 24 + bob, 1);
    px(34, 24 + bob, 8); px(35, 24 + bob, 9); px(36, 24 + bob, 8);
    px(42, 24 + bob, 8); px(43, 24 + bob, 9); px(44, 24 + bob, 8);
    px(35, 23 + bob, 7); px(43, 23 + bob, 7);

    // Foreground golden zig-zag lightning arm (left)
    const lJit = (t % 6 < 3) ? 2 : -2;
    bolt([
      [23, 29 + bob],
      [14, 22 + bob + lJit],
      [18, 33 + bob],
      [9, 30 + bob - lJit],
      [12, 41 + bob],
    ], 2, flashL);

    if (flashL) { px(9, 20 + bob, 9); px(14, 44 + bob, 8); }
    if (flashR) { px(62, 18 + bob, 9); px(63, 37 + bob, 8); }

    flush();
    return canvas;
  };
})();
return stormelemental_16bit;
},
function(){
const undine_16bit = (() => {
  const S = 74;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 26, 56],      // 1 deep indigo outline
    [26, 68, 138],     // 2 deep water blue
    [42, 118, 202],    // 3 azure mid blue
    [76, 174, 238],    // 4 translucent sky blue
    [146, 222, 255],   // 5 clear aqua light
    [220, 248, 255],   // 6 foam / pale skin highlight
    [255, 255, 255],   // 7 pure sparkle / droplet
    [112, 188, 226],   // 8 skin shadow aqua
    [194, 236, 250],   // 9 skin translucent light
    [34, 92, 162],     // 10 dress deep fold
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function disk(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, typeof fn === "function" ? fn(dx, dy, x, y) : fn);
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
    const bob = Math.round(Math.sin(ph * 2) * 2.4);
    grid.fill(0);

    // Flowing long water hair streaming left behind her
    for (let s = 0; s <= 28; s++) {
      const u = s / 28;
      const hx = 37 - u * 23;
      const hy = 15 + bob + u * 20 + Math.sin(ph * 2 - u * 4.8) * (2.6 + u * 2.2);
      const r = (1 - u * 0.72) * 5.6 + 1.1;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            px(hx + dx, hy + dy, dy < -r * 0.35 ? 5 : dy < r * 0.25 ? 4 : 3);
          }
        }
      }
    }
    // Second upper hair ribbon
    for (let s = 0; s <= 20; s++) {
      const u = s / 20;
      const hx = 34 - u * 20;
      const hy = 14 + bob + u * 8 + Math.sin(ph * 2 - u * 4.2 + 0.9) * 3.0;
      const r = (1 - u * 0.8) * 3.8 + 0.8;
      disk(hx, hy, r, r, (dx, dy) => dy < -0.2 ? 6 : 4);
    }

    // Back water ribbon scarf arching behind waist
    for (let s = 0; s <= 32; s++) {
      const u = s / 32;
      const rx = 20 + u * 34;
      const ry = 38 + bob + Math.sin(ph * 2 + u * 5.2) * 3.5 + Math.cos(u * Math.PI) * -4;
      const rad = 1.6 + Math.sin(u * Math.PI) * 1.4;
      disk(rx, ry, rad, rad, (dx, dy) => dy < -0.1 ? 6 : 5);
    }

    // Swirling translucent water dress skirt flaring out with splashing hem
    for (let y = 32; y <= 63; y++) {
      const k = (y - 32) / 31;
      const wave = Math.sin(ph * 2 - k * 5.2) * (1.8 + k * 4.0);
      const halfW = 5.5 + k * 15.5 + Math.sin(k * Math.PI * 1.4) * 2.5;
      const cx = 37 + wave * 0.65;
      for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
        const u = (x - cx) / Math.max(1, halfW);
        // scalloped splash hem at bottom
        if (k > 0.84) {
          const scallop = Math.sin(u * 9 + ph * 4) * 0.08 + 0.91;
          if (k > scallop) continue;
        }
        const fold = Math.sin(u * 6.5 - k * 2.5 + ph * 2);
        let c = fold > 0.45 ? 5 : fold > -0.25 ? 4 : fold > -0.65 ? 3 : 10;
        if (k > 0.78 && fold > 0.1) c = 6;
        if (k > 0.86 && Math.abs(u) < 0.85) c = 7;
        if (u > 0.7) c = 2;
        if (u < -0.5 && c !== 10) c = Math.min(6, c + 1);
        px(x, y + Math.round(bob * (1 - k * 0.4)), c);
      }
    }

    // Splash foam droplets around hem
    for (let i = 0; i < 4; i++) {
      const ang = ph * 2 + i * 1.6;
      const dx = 24 + i * 9 + Math.cos(ang) * 2;
      const dy = 60 + Math.sin(ang) * 2.5 + bob * 0.3;
      px(dx, dy, 6); px(dx, dy - 1, 7);
    }

    // Graceful upper torso & shoulders (facing right)
    const ty = bob;
    disk(39, 28 + ty, 5.2, 6.2, (dx, dy) => dx < -0.15 ? 9 : dx > 0.45 ? 3 : 8);
    // Dress neckline bodice
    for (let y = 26; y <= 34; y++) {
      const w = 5.4 - (y - 26) * 0.12;
      for (let x = Math.round(39 - w); x <= Math.round(39 + w); x++) {
        px(x, y + ty, x < 38 ? 5 : x > 42 ? 2 : 4);
      }
    }
    // Sash waist highlight
    for (let x = 33; x <= 44; x++) px(x, 33 + ty, x < 39 ? 6 : 5);

    // Raised graceful front right arm reaching gently forward
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const ax = 43 + u * 10;
      const ay = 26 + ty - u * 4 + Math.sin(ph * 2 + u * 2) * 1.5;
      disk(ax, ay, 2.0 - u * 0.4, 2.0 - u * 0.4, (dx, dy) => dy < 0 ? 9 : 4);
    }
    // Water orb floating over fingertip
    const orbY = 19 + ty + Math.round(Math.sin(ph * 2) * 1.5);
    disk(54, orbY, 3.0, 3.0, (dx, dy) => Math.hypot(dx + 0.3, dy + 0.3) < 0.45 ? 7 : dy < 0 ? 5 : 4);

    // Head facing right
    disk(40, 17 + ty, 5.8, 6.0, (dx, dy) => dx < 0.05 && dy < 0.15 ? 6 : dx > 0.45 ? 8 : 9);
    // Hair fringe across forehead & crown
    disk(38, 12 + ty, 6.2, 3.8, (dx, dy) => dy < -0.3 ? 5 : 4);
    for (let x = 34; x <= 42; x++) px(x, 15 + ty, x < 38 ? 5 : 3);
    // Eye & delicate smile facing right
    px(42, 17 + ty, 2); px(43, 17 + ty, 2);
    px(42, 16 + ty, 7);
    px(44, 20 + ty, 3);
    // Tiny water tiara crest
    px(39, 9 + ty, 7); px(40, 10 + ty, 6); px(38, 10 + ty, 6);

    // Foreground left arm curving down toward dress
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const ax = 35 - u * 7;
      const ay = 27 + ty + u * 8 + Math.sin(ph * 2) * 1.2;
      disk(ax, ay, 1.9 - u * 0.3, 1.9 - u * 0.3, (dx, dy) => dx < 0 ? 9 : 8);
    }

    flush();
    return canvas;
  };
})();
return undine_16bit;
},
function(){
const giantscarab_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 16, 26],      // 1 outline
    [98, 60, 16],      // 2 bronze gold shadow
    [164, 112, 24],    // 3 gold dark
    [224, 170, 40],    // 4 gold mid
    [252, 218, 92],    // 5 gold bright
    [255, 248, 198],   // 6 white-gold sheen
    [255, 255, 255],   // 7 pure specular flash
    [18, 36, 98],      // 8 lapis dark
    [32, 74, 176],     // 9 lapis mid
    [70, 134, 232],    // 10 lapis bright
    [144, 200, 255],   // 11 lapis highlight
    [54, 34, 18],      // 12 dark underside leg joint
    [242, 66, 52],     // 13 tiny glowing red eye
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, cTop, cBot) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            px(x + dx, y + dy, dy < 0 ? cTop : cBot);
          }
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
    const bob = Math.round(Math.sin(ph * 8) * 0.7);
    const sweepPos = 10 + ((t * 1.45) % 62);
    grid.fill(0);

    // 3 far-side legs (behind body, alternating tripod gait)
    const anchorsFar = [24, 35, 45];
    for (let i = 0; i < 3; i++) {
      const step = Math.sin(ph * 8 + (i % 2 === 0 ? 0 : Math.PI));
      const kx = anchorsFar[i] + 1 + step * 2.5;
      const ky = 45 + Math.min(0, step * 1.8);
      const fx = anchorsFar[i] + 5 + step * 4;
      const fy = 54 + Math.min(0, step * 2.4);
      seg(anchorsFar[i], 41 + bob, kx, ky, 1.5, 8, 12);
      seg(kx, ky, fx, fy, 1.2, 2, 12);
      px(fx + 1, fy, 1);
    }

    // Main curved lapis-blue & golden carapace abdomen (facing right)
    for (let y = 19; y <= 46; y++) {
      for (let x = 9; x <= 48; x++) {
        const dx = (x - 28.5) / 19.5;
        const dy = (y - 34) / 14;
        const arch = dy < 0 ? dx * dx + dy * dy : dx * dx + (dy * 1.18) * (dy * 1.18);
        if (arch > 1) continue;
        // Underside rim
        if (y > 41) { px(x, y + bob, 12); continue; }
        // Golden outer rim & lapis wing-case panels
        const edgeGold = (arch > 0.74 || x > 43 || y > 39);
        let c;
        if (edgeGold) {
          c = dy < -0.25 ? 5 : dy < 0.2 ? 4 : 2;
        } else {
          // Carved wing seam & geometric Egyptian gold stripe
          const stripe = Math.abs((x - 16) % 10) < 1.2 && y > 24 && y < 38;
          const seam = Math.abs(y - 31) < 1 && x < 43;
          if (stripe || seam) {
            c = dy < -0.2 ? 5 : 4;
          } else {
            c = dy < -0.45 ? 11 : dy < -0.05 ? 10 : dy < 0.35 ? 9 : 8;
          }
        }
        // Moving bright white-gold specular glint across golden shell!
        const dSweep = Math.abs((x - y * 0.55) - (sweepPos - 18));
        if (dSweep < 2.2 && dy < 0.15) c = c >= 8 ? 11 : 6;
        if (dSweep < 0.9 && dy < -0.2) c = 7;
        px(x, y + bob, c);
      }
    }

    // Thick golden armored pronotum (thorax shield) separating head & shell
    for (let y = 24; y <= 43; y++) {
      for (let x = 40; x <= 53; x++) {
        const dx = (x - 45.5) / 7.5, dy = (y - 33.5) / 9.5;
        if (dx * dx + dy * dy > 1) continue;
        let c = dy < -0.45 ? 5 : dy < 0.1 ? 4 : dy < 0.55 ? 3 : 2;
        if (dx < -0.78) c = 1; // crease separating thorax from shell
        if (Math.abs((x - y * 0.55) - (sweepPos - 18)) < 2.0 && dy < 0.2) c = 6;
        px(x, y + bob, c);
      }
    }

    // Head shield & red jewel eye
    for (let y = 29; y <= 42; y++) {
      for (let x = 49; x <= 59; x++) {
        const dx = (x - 53.5) / 5.5, dy = (y - 35.5) / 6.2;
        if (dx * dx + dy * dy > 1) continue;
        let c = dy < -0.2 ? 10 : 9;
        if (dy > 0.35) c = 8;
        px(x, y + bob, c);
      }
    }
    px(54, 34 + bob, 1); px(55, 34 + bob, 13); px(56, 34 + bob, 13);
    px(55, 33 + bob, 7);

    // Impressive sweeping golden rhinoceros-scarab horn curving upward!
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const hx = 56 + u * 9 - u * u * 3;
      const hy = 33 + bob - u * 13 - u * u * 3;
      const r = Math.max(1.0, (1 - u * 0.72) * 3.0);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            px(hx + dx, hy + dy, dx < 0 || dy < 0 ? (u > 0.65 ? 6 : 5) : 3);
          }
        }
      }
    }
    // Lower mandible pincers
    seg(57, 39 + bob, 63, 41 + bob, 1.2, 5, 2);

    // 3 foreground legs (alternating tripod opposite phase!)
    const anchorsNear = [20, 32, 43];
    for (let i = 0; i < 3; i++) {
      const step = Math.sin(ph * 8 + (i % 2 === 1 ? 0 : Math.PI));
      const hipX = anchorsNear[i];
      const hipY = 41 + bob;
      const kx = hipX - 4 + step * 3.2;
      const ky = 48 + Math.min(0, step * 2.2);
      const fx = hipX - 1 + step * 5.0;
      const fy = 57 + Math.min(0, step * 3.2);
      seg(hipX, hipY, kx, ky, 2.0, 4, 2);
      seg(kx, ky, fx, fy, 1.5, 9, 8);
      px(fx + 1, fy, 5); px(fx + 2, fy + 1, 5); // gold claw tip
    }

    flush();
    return canvas;
  };
})();
return giantscarab_16bit;
},
function(){
const anubisguard_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 12, 22],      // 1 outline
    [32, 30, 44],      // 2 jackal jet-black shadow
    [52, 48, 70],      // 3 jackal dark slate
    [82, 78, 108],     // 4 jackal rim highlight
    [126, 122, 158],   // 5 specular fur sheen
    [126, 82, 18],     // 6 gold shadow
    [194, 138, 32],    // 7 gold mid
    [244, 200, 66],    // 8 gold bright
    [255, 242, 158],   // 9 gold highlight
    [255, 255, 248],   // 10 pure white glint
    [22, 46, 114],     // 11 royal blue cloth dark
    [38, 92, 188],     // 12 royal blue mid
    [86, 152, 238],    // 13 royal blue light
    [248, 198, 56],    // 14 glowing amber eye
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function box(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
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
    const br = Math.round(Math.sin(ph * 2) * 1.3);
    const spearFlash = (t >= 34 && t <= 42);
    grid.fill(0);

    // Legs (upright guardian stance facing right)
    seg(28, 49, 26, 63, 3.2, (dx) => dx < -0.5 ? 4 : dx > 1.2 ? 2 : 3);
    seg(38, 49, 41, 63, 3.2, (dx) => dx < -0.5 ? 3 : 2);
    // Gold ankle greaves
    box(23, 58, 29, 60, (x) => x < 26 ? 8 : 6);
    box(38, 58, 44, 60, (x) => x < 41 ? 8 : 6);
    // Feet facing right
    box(24, 62, 32, 65, (x, y) => y === 62 ? 4 : 2);
    box(39, 62, 47, 65, (x, y) => y === 62 ? 3 : 2);

    // Royal blue pleated waist cloth (shendyt) with gold belt & front sash
    for (let y = 39; y <= 53; y++) {
      const k = (y - 39) / 14;
      const wL = 23 - k * 2, wR = 42 + k * 3;
      for (let x = Math.round(wL); x <= Math.round(wR); x++) {
        const pleat = ((x % 4) === 0);
        let c = pleat ? 11 : (x < 34 ? 13 : 12);
        if (y >= 51) c = 8; // bottom gold hem
        if (x >= 32 && x <= 36) c = x === 33 ? 9 : x === 36 ? 6 : 8; // central gold apron panel
        px(x, y, c);
      }
    }
    // Belt
    box(24, 38, 42, 41, (x, y) => y === 38 ? 9 : (x === 33 ? 13 : x > 38 ? 6 : 7));

    // Muscular dark torso (breathing upward)
    for (let y = 24; y <= 38; y++) {
      const k = (y - 24) / 14;
      const w = 9 - k * 1.4;
      for (let x = Math.round(33 - w); x <= Math.round(33 + w); x++) {
        px(x, y + br, x < 28 ? 4 : x > 38 ? 2 : 3);
      }
    }

    // Broad ornate golden Egyptian collar (usekh)
    for (let y = 22; y <= 30; y++) {
      const k = (y - 22) / 8;
      const rx = 8 + k * 4.5;
      for (let x = Math.round(33 - rx); x <= Math.round(33 + rx); x++) {
        const dx = (x - 33) / rx;
        let c = dx < -0.3 ? 9 : dx < 0.35 ? 8 : 6;
        if (y === 25 || y === 28) c = (x % 3 === 0) ? 12 : 6; // lapis beads
        px(x, y + br, c);
      }
    }

    // Back arm gripping the long golden spear-staff
    seg(41, 26 + br, 51, 33 + br, 2.7, (dx) => dx < 0 ? 3 : 2);
    // Gold bracer
    box(49, 32 + br, 54, 36 + br, 8);

    // Tall vertical golden spear-staff (right foreground)
    const sx = 54;
    for (let y = 16; y <= 65; y++) {
      px(sx - 1, y, 7);
      px(sx, y, 8);
      px(sx + 1, y, 6);
    }
    // Ornate blue band rings below blade
    box(sx - 2, 20, sx + 2, 21, 12);
    box(sx - 2, 23, sx + 2, 24, 9);
    // Spearhead blade (golden leaf shape)
    for (let y = 7; y <= 19; y++) {
      const k = (y - 7) / 12;
      const hw = k < 0.5 ? k * 7.2 : (1 - k) * 7.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        let c = dx < 0 ? 9 : dx === 0 ? 10 : 7;
        if (spearFlash) c = dx < 0 || y < 12 ? 10 : 9;
        px(sx + dx, y, c);
      }
    }
    // Crisp golden-white cross star flare at spear tip!
    if (spearFlash) {
      const fLen = (t === 38 || t === 37) ? 5 : 3;
      for (let d = -fLen; d <= fLen; d++) {
        px(sx + d, 9, Math.abs(d) <= 1 ? 10 : 9);
        px(sx, 9 + d, Math.abs(d) <= 1 ? 10 : 9);
      }
    }

    // Foreground left arm bent across waist / guarding
    seg(24, 27 + br, 19, 38 + br, 2.8, (dx) => dx < -0.5 ? 4 : 3);
    box(17, 36 + br, 22, 39 + br, (x) => x < 20 ? 9 : 7);

    // Tall pointed jackal ears (iconic Anubis silhouette!)
    for (let y = 6; y <= 17; y++) {
      const k = (y - 6) / 11;
      const hw = 0.8 + k * 2.1;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        px(28 + dx, y + br, dx < 0 ? 4 : dx === 0 && k > 0.35 ? 6 : 2);
        px(35 + dx, y + br, dx < 0 ? 4 : dx === 0 && k > 0.35 ? 7 : 3);
      }
    }

    // Nemes royal gold & blue striped headdress flaps framing head
    box(25, 16 + br, 38, 24 + br, (x, y) => (y % 2 === 0) ? 12 : 8);
    // Jackal skull & sharp long muzzle pointing right
    for (let y = 14; y <= 23; y++) {
      for (let x = 27; x <= 38; x++) {
        const dx = (x - 32.5) / 5.5, dy = (y - 18.5) / 4.5;
        if (dx * dx + dy * dy <= 1) px(x, y + br, dy < -0.35 ? 4 : dx > 0.3 ? 2 : 3);
      }
    }
    // Long snout pointing right
    for (let x = 36; x <= 46; x++) {
      const h = x > 43 ? 2 : 3;
      for (let dy = 0; dy < h; dy++) {
        px(x, 18 + dy + br, dy === 0 ? 4 : 2);
      }
    }
    px(46, 18 + br, 5); // nose rim
    // Glowing golden jackal eye
    px(36, 17 + br, 1); px(37, 17 + br, 14); px(38, 17 + br, 9);

    flush();
    return canvas;
  };
})();
return anubisguard_16bit;
},
function(){
const shadowpanther_16bit = (() => {
  const S = 74;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 12, 22],      // 1 deep void outline
    [28, 24, 44],      // 2 panther shadow black
    [48, 42, 74],      // 3 sleek purple-black mid
    [82, 72, 120],     // 4 muscle highlight indigo
    [130, 122, 174],   // 5 glossy rim sheen
    [16, 86, 56],      // 6 emerald deep
    [42, 198, 118],    // 7 emerald glow eye
    [172, 255, 192],   // 8 emerald flash
    [94, 52, 148],     // 9 faint shadow tail tip glow
    [158, 102, 226],   // 10 shadow wisp tip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            px(x + dx, y + dy, typeof fn === "function" ? fn(dx, dy, r, k) : fn);
          }
        }
      }
    }
  }
  function drawTail(baseX, baseY, ph, riseY, reachX, dir) {
    for (let s = 0; s <= 32; s++) {
      const u = s / 32;
      const x = baseX - u * reachX + Math.sin(ph + u * 4.2) * (2.6 + u * 2.2) * dir;
      const y = baseY - u * riseY + Math.cos(ph + u * 3.8) * (2.8 + u * 1.6);
      const r = Math.max(1.0, (1 - u * 0.56) * 2.5);
      seg(x, y, x, y, r, (dx, dy) => {
        if (u > 0.80) return dy < 0 ? 10 : 9;
        return dy < -r * 0.35 ? 4 : dy > r * 0.45 ? 2 : 3;
      });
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
    const crouch = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 2.1);
    grid.fill(0);

    // Distinct twin shadow tails curving clearly apart!
    drawTail(26, 42 + crouch, ph * 2, 26, 12, 1);         // high arched tail
    drawTail(25, 44 + crouch, ph * 2 + 1.8, 12, 15, -1);  // lower sweeping tail

    // Far-side hind & front legs
    seg(31, 44 + crouch, 25, 53, 3.0, 2);
    seg(25, 53, 22, 59, 2.2, 2);
    seg(22, 59, 26, 60, 2.0, 2);
    seg(50, 44 + crouch, 54, 53, 2.6, 2);
    seg(54, 53, 57, 59, 2.0, 2);

    // Sleek crouching torso spine curving smoothly from hips to low shoulders
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const x = 25 + u * 26;
      const y = 41 + crouch + Math.sin(u * Math.PI) * -2.2 + (u > 0.65 ? (u - 0.65) * 7 : 0);
      const r = 6.2 + Math.sin(u * Math.PI) * 1.4;
      seg(x, y, x, y, r, (dx, dy) => {
        if (dy < -r * 0.65 && u > 0.15 && u < 0.85) return 5;
        if (dy < -r * 0.2) return 4;
        if (dy > r * 0.4) return 2;
        return 3;
      });
    }

    // Muscular foreground hind haunch & paw
    seg(29, 43 + crouch, 22, 51 + Math.round(crouch * 0.4), 4.8, (dx, dy) => dy < -1.5 ? 4 : dx > 1 ? 2 : 3);
    seg(22, 51 + Math.round(crouch * 0.4), 19, 59, 2.8, (dx) => dx < -0.5 ? 4 : 3);
    seg(19, 59, 25, 60, 2.4, (dx, dy) => dy < 0 ? 4 : 2);

    // Foreground powerful front leg bracing forward
    seg(47, 45 + crouch, 50, 53 + Math.round(crouch * 0.4), 3.4, (dx) => dx < -0.5 ? 4 : 3);
    seg(50, 53 + Math.round(crouch * 0.4), 55, 60, 2.6, (dx) => dx < 0 ? 4 : 3);
    seg(54, 60, 60, 60, 2.2, (dx, dy) => dy < 0 ? 4 : 2);

    // Lowered predatory neck & panther head facing right
    const hx = 54, hy = 41 + crouch;
    seg(48, 43 + crouch, hx - 2, hy, 4.4, (dx, dy) => dy < -1 ? 4 : 3);
    // Pointed cat ears
    px(hx - 4, hy - 8, 3); px(hx - 3, hy - 7, 4); px(hx - 4, hy - 6, 3); px(hx - 3, hy - 6, 3);
    px(hx - 1, hy - 7, 3); px(hx, hy - 6, 4);
    // Cranium & squared feline muzzle
    seg(hx - 2, hy - 1, hx + 4, hy + 1, 4.6, (dx, dy) => dy < -2 ? 5 : dy < 0 ? 4 : dy > 2 ? 2 : 3);
    seg(hx + 3, hy + 2, hx + 8, hy + 2, 2.7, (dx, dy) => dy < -0.5 ? 4 : 2);
    // Sharp white fang under upper lip
    px(hx + 6, hy + 4, 8);
    // Glowing fierce emerald eyes
    const glare = (t % 30 < 6);
    px(hx + 1, hy - 1, 1); px(hx + 2, hy - 1, glare ? 8 : 7); px(hx + 3, hy - 1, 7);
    px(hx + 2, hy, 6);
    if (glare) px(hx + 4, hy - 1, 8);

    // Internal crease separating haunch
    for (let y = 41 + crouch; y <= 46 + crouch; y++) px(32, y, 1);

    flush();
    return canvas;
  };
})();
return shadowpanther_16bit;
},
function(){
const carbuncle_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 20, 40],      // 1 soft plum outline
    [176, 174, 204],   // 2 fur cool lavender shadow
    [214, 214, 236],   // 3 fur pale blue-white shade
    [244, 244, 252],   // 4 pure white fur mid
    [255, 255, 255],   // 5 bright white highlight
    [232, 166, 186],   // 6 inner ear soft pink
    [250, 202, 216],   // 7 inner ear pale pink
    [122, 16, 40],     // 8 ruby deep shadow
    [206, 28, 62],     // 9 ruby crimson mid
    [252, 74, 102],    // 10 ruby bright facet
    [255, 194, 210],   // 11 ruby sparkle pink
    [42, 36, 56],      // 12 cute dark eye
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function disk(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, typeof fn === "function" ? fn(dx, dy, x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      disk(x, y, r, r, (dx, dy) => typeof fn === "function" ? fn(dx, dy, k) : fn);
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
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const earSway = Math.sin(ph * 2 - 0.5) * 2.2;
    const tailSway = Math.sin(ph * 2 + 0.7) * 3.0;
    const rubyGlow = (Math.sin(ph * 4) > 0.45);
    grid.fill(0);

    // Big fluffy waving white tail behind body (left side)
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const tx = 29 - u * 16 + Math.sin(u * Math.PI) * 2 + tailSway * u;
      const ty = 52 - u * 22 - Math.sin(u * 2.2) * 4;
      const r = 3.2 + Math.sin(u * Math.PI) * 5.2;
      disk(tx, ty, r, r, (dx, dy) => dy < -0.35 && dx < 0.25 ? 5 : dy > 0.35 ? 2 : dx > 0.4 ? 3 : 4);
    }

    // Long back ear
    seg(39, 25 + bob, 48 + earSway * 0.8, 9 + bob, 3.6, (dx, dy, k) => {
      if (k > 0.85) return 5;
      return dx < 0.2 && k > 0.25 && k < 0.8 ? 6 : 3;
    });
    // Long front ear (swaying cheerfully!)
    seg(32, 26 + bob, 26 + earSway, 10 + bob, 4.2, (dx, dy, k) => {
      if (dx > -0.3 && dx < 0.5 && k > 0.25 && k < 0.82) return dy < 0 ? 7 : 6;
      return dy < -0.2 ? 5 : 4;
    });

    // Cute sitting plump body facing right
    disk(36, 48 + bob, 11.5, 11.5, (dx, dy) => {
      if (dx < -0.2 && dy < -0.1) return 5;
      if (dy > 0.45 || dx < -0.55) return 2;
      if (dx > 0.35 && dy > 0) return 3;
      return 4;
    });
    // Fluffy white neck ruff
    disk(40, 39 + bob, 9.5, 4.8, (dx, dy) => dy < -0.2 ? 5 : dy > 0.4 ? 2 : 4);

    // Sitting hind thigh & little paws
    disk(31, 56, 6.2, 4.8, (dx, dy) => dy < -0.3 ? 4 : dy > 0.3 ? 2 : 3);
    disk(35, 60, 4.4, 2.5, (dx, dy) => dy < 0 ? 5 : 2);
    // Cute front paws
    disk(44, 56, 3.4, 5.2, (dx, dy) => dx < 0 ? 5 : 3);
    disk(46, 60, 3.6, 2.4, (dx, dy) => dy < 0 ? 5 : 2);

    // Large cute rounded head facing right
    disk(42, 30 + bob, 11.2, 9.8, (dx, dy) => {
      if (dx < -0.15 && dy < -0.1) return 5;
      if (dy > 0.52 || dx < -0.58) return 2;
      if (dx > 0.45 && dy > 0.2) return 3;
      return 4;
    });
    // Soft pink cheek blush & cute nose
    px(45, 33 + bob, 7); px(46, 33 + bob, 7);
    px(52, 31 + bob, 6);
    // Expressive dark eye with white catchlight
    const blink = (t % 36 === 18);
    if (blink) {
      px(45, 30 + bob, 12); px(46, 30 + bob, 12); px(47, 30 + bob, 12);
    } else {
      disk(46.5, 29.5 + bob, 1.8, 2.1, 12);
      px(46, 28 + bob, 5);
    }

    // Iconic glowing crimson ruby jewel embedded on forehead!
    const rx = 44, ry = 23 + bob;
    disk(rx, ry, 3.6, 4.2, 1);
    disk(rx, ry, 2.8, 3.4, (dx, dy) => {
      if (rubyGlow) return Math.hypot(dx + 0.25, dy + 0.3) < 0.45 ? 5 : 10;
      return dy < -0.2 ? 10 : dx > 0.25 || dy > 0.25 ? 8 : 9;
    });
    px(rx - 1, ry - 1, rubyGlow ? 5 : 11);
    // Star pulse twinkle off ruby!
    if (rubyGlow) {
      px(rx, ry - 5, 5); px(rx, ry + 5, 11);
      px(rx - 4, ry, 11); px(rx + 4, ry, 11);
    }

    flush();
    return canvas;
  };
})();
return carbuncle_16bit;
}
]);
