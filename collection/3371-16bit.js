window.pixelBatch("3371-16bit",[
function(){
const clockworkcrossbow_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 16, 20],      // 1 outline
    [68, 36, 22],      // 2 dark wood shadow
    [116, 66, 36],     // 3 wood mid oak
    [164, 102, 54],    // 4 wood light
    [118, 76, 18],     // 5 brass shadow
    [194, 138, 36],    // 6 brass mid
    [244, 198, 72],    // 7 brass bright
    [255, 240, 158],   // 8 brass glint
    [64, 70, 92],      // 9 steel dark
    [126, 136, 168],   // 10 steel mid
    [198, 210, 236],   // 11 steel bright
    [244, 248, 255],   // 12 bowstring pale
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      px(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, c);
    }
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
  function drawGear(cx, cy, rOut, teeth, angle) {
    for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
      for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx) + angle;
        const tooth = (Math.cos(a * teeth) > 0.2) ? 1.8 : 0;
        if (d > rOut + tooth) continue;
        if (d < rOut * 0.35) continue; // center axle hole
        const isHole = d > rOut * 0.5 && d < rOut * 0.72 && Math.cos(a * 4) > 0.5;
        if (isHole) continue;
        let c = dy < -1 && dx < 2 ? 7 : dy > 2 ? 5 : 6;
        if (d > rOut && dy < 0) c = 8;
        px(x, y, c);
      }
    }
    seg(cx, cy, cx, cy, 1.8, (dx, dy) => dy < 0 ? 11 : 9);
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
    // String pulls slightly back and snaps forward!
    const drawBack = t < 30 ? (t / 30) * 6.5 : Math.max(0, 6.5 - (t - 30) * 2.2);
    const gearAng = ph * 2;
    grid.fill(0);

    // Back steel crossbow prod bow limbs curving vertically at front right
    const limbx = 53;
    seg(limbx, 35, 62, 16, 2.5, (dx, dy) => dx < 0 ? 11 : 9);
    seg(limbx, 35, 62, 54, 2.5, (dx, dy) => dx < 0 ? 10 : 9);
    // Brass bow tips
    px(62, 15, 7); px(63, 16, 8);
    px(62, 55, 6); px(63, 54, 7);

    // Bowstring pulling slightly back onto lock catch!
    const catchX = 48 - Math.round(drawBack);
    line(62, 16, catchX, 34, 12);
    line(62, 54, catchX, 36, 12);

    // Heavy dark oak wooden stock extending left-down
    seg(11, 47, 29, 41, 4.4, (dx, dy) => dy < -1.5 ? 4 : dy > 2 ? 2 : 3);
    // Buttstock brass trim plate
    seg(9, 44, 11, 52, 2.0, 6);
    // Main horizontal crossbow rail body
    for (let x = 23; x <= 57; x++) {
      for (let y = 32; y <= 40; y++) {
        let c = y < 34 ? 4 : y > 38 ? 2 : 3;
        if (y === 31 || y === 32) c = x > 42 ? 11 : 10; // steel bolt track
        if (x >= 52 && x <= 57 && y >= 31 && y <= 40) c = y < 34 ? 7 : 6; // brass muzzle nose
        px(x, y, c);
      }
    }
    // Lower grip & brass trigger guard
    seg(26, 41, 22, 51, 3.0, (dx) => dx < 0 ? 4 : 2);
    for (let x = 27; x <= 34; x++) px(x, 44, 6);
    px(30, 41, 10); px(30, 42, 10); px(30, 43, 10);

    // Rotary repeating drum magazine mounted cleanly atop mid stock!
    const mx = 39, my = 24;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx / 8.0, dy / 7.0);
        if (d > 1) continue;
        let c = dy < -2 ? 7 : dy > 2.5 ? 5 : 6;
        // rotating brass drum chamber slots
        const slot = (Math.floor((dy + 8 + (t * 0.25)) % 5) === 0 && Math.abs(dx) < 6);
        if (slot) c = 2;
        if (Math.abs(dx) > 5.5) c = dy < 0 ? 11 : 9; // steel end caps
        px(mx + dx, my + dy, c);
      }
    }
    // Small bolt tube feed strut into rail
    for (let y = 30; y <= 33; y++) {
      px(36, y, 10); px(37, y, 11); px(41, y, 10); px(42, y, 9);
    }

    // Large side-mounted spinning brass clockwork gear!
    drawGear(32, 37, 7.2, 8, gearAng);
    // Secondary small interlocking brass pinion gear
    drawGear(44, 38, 4.4, 6, -gearAng * 1.33);

    flush();
    return canvas;
  };
})();
return clockworkcrossbow_16bit;
},
function(){
const mirroraegis_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 36],      // 1 outline
    [120, 74, 18],     // 2 gold shadow
    [194, 136, 34],    // 3 gold mid
    [244, 198, 68],    // 4 gold bright
    [255, 244, 164],   // 5 gold highlight
    [118, 132, 164],   // 6 mirror edge silver shadow
    [168, 182, 214],   // 7 mirror cool silver
    [216, 228, 248],   // 8 mirror bright silver
    [246, 250, 255],   // 9 pure mirror white flash
    [255, 192, 218],   // 10 pale rainbow pink
    [192, 246, 224],   // 11 pale rainbow mint
    [206, 216, 255],   // 12 pale rainbow sky
    [255, 242, 186],   // 13 pale rainbow gold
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
    const sweep = -30 + ((t / N) * 100);
    const flash = (t >= 20 && t <= 26);
    grid.fill(0);

    const cx = 37, cy = 37;
    // Ornate kite/aegis mirror shield silhouette!
    for (let y = 9; y <= 65; y++) {
      const k = (y - 9) / 56;
      let hw;
      if (k < 0.18) hw = 14 + Math.sin((k / 0.18) * (Math.PI / 2)) * 10;
      else if (k < 0.56) hw = 24 - (k - 0.18) * 6;
      else hw = 21.7 * Math.pow(1 - (k - 0.56) / 0.44, 0.78);
      if (y === 9 || y === 65) hw = Math.min(hw, 3);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        const borderDist = Math.min(hw - ax, y - 9, 65 - y);
        let c;
        if (borderDist < 5.0) {
          // Ornate golden rim with carved bevels & top-left lighting
          const lit = (x - cx) * -0.6 + (y - cy) * -0.8;
          if (borderDist > 4.0) c = 2; // inner bevel crease
          else if (lit > 14) c = 5;
          else if (lit > -4) c = 4;
          else if (lit > -18) c = 3;
          else c = 2;
          // Engraved crown filigree dots along rim
          if (borderDist >= 1.5 && borderDist <= 3.0 && ((x + y) % 6 === 0)) c = 5;
        } else {
          // Pristine reflective silver mirror face!
          const diag = (x - cx) + (y - cy);
          c = diag < -10 ? 8 : diag < 10 ? 7 : 6;
          // Diagonal pale rainbow reflection band sweeping across!
          const dBand = diag - (sweep - 20);
          if (dBand > -8 && dBand < -4) c = 10;
          else if (dBand >= -4 && dBand < 0) c = 13;
          else if (dBand >= 0 && dBand < 4) c = 11;
          else if (dBand >= 4 && dBand < 8) c = 12;
          // Subtle constant glass sheen
          if (diag > -24 && diag < -18) c = 9;
          // Central vertical prism bevel ridge
          if (ax === 0 && !flash) c = 8;
        }
        px(x, y, c);
      }
    }

    // Ornate golden top crown crest & side wings
    for (let dx = -6; dx <= 6; dx++) {
      px(cx + dx, 8, Math.abs(dx) < 3 ? 5 : 4);
      if (Math.abs(dx) < 4) px(cx + dx, 7, 4);
    }
    for (const sgn of [-1, 1]) {
      px(cx + sgn * 25, 22, 4); px(cx + sgn * 26, 20, 5);
      px(cx + sgn * 25, 23, 3); px(cx + sgn * 24, 24, 2);
      // Small side rim gems
      px(cx + sgn * 20, 34, 5); px(cx + sgn * 20, 35, 3);
    }

    // Brief dazzling white defensive starburst flare at center!
    if (flash) {
      const len = (t === 23 || t === 22) ? 13 : 8;
      for (let d = -len; d <= len; d++) {
        px(cx + d, cy - 3, Math.abs(d) < 4 ? 9 : 12);
        px(cx, cy - 3 + d, Math.abs(d) < 4 ? 9 : 12);
      }
      for (let d = -6; d <= 6; d++) {
        px(cx + d, cy - 3 + d, 9);
        px(cx + d, cy - 3 - d, 9);
      }
    }

    flush();
    return canvas;
  };
})();
return mirroraegis_16bit;
},
function(){
const dragonshield_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 12, 18],      // 1 outline
    [92, 16, 24],      // 2 crimson scale dark
    [152, 26, 34],     // 3 crimson scale mid
    [206, 48, 44],     // 4 crimson scale bright
    [248, 114, 76],    // 5 hot scale sheen
    [255, 224, 152],   // 6 bright fiery flash
    [126, 76, 18],     // 7 gold shadow
    [204, 144, 34],    // 8 gold mid
    [248, 206, 68],    // 9 gold bright
    [255, 246, 164],   // 10 gold highlight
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
    const tiltX = Math.round(Math.sin(ph * 2) * 1.4);
    const bobY = Math.round(Math.cos(ph * 2) * 1.0);
    const sheenY = 12 + ((t / N) * 58);
    grid.fill(0);

    const cx = 37 + tiltX;
    // Heavy dragon-scale tower shield with slight dynamic tilt
    for (let y = 12; y <= 63; y++) {
      const k = (y - 12) / 51;
      let hw;
      if (k < 0.14) hw = 18 + (k / 0.14) * 6;
      else if (k < 0.58) hw = 24 - (k - 0.14) * 4;
      else hw = 22.2 * (1 - Math.pow((k - 0.58) / 0.42, 1.3));
      const rowShift = Math.round((y - 37) * Math.sin(ph * 2) * 0.04);
      for (let x = Math.round(cx + rowShift - hw); x <= Math.round(cx + rowShift + hw); x++) {
        const ax = Math.abs(x - (cx + rowShift));
        const bd = Math.min(hw - ax, y - 12, 63 - y);
        let c;
        if (bd < 4.5) {
          // Heavy riveted golden dragon rim
          const lit = (x - cx) < 4 && y < 40;
          c = bd > 3.6 ? 7 : (lit ? 9 : (y > 48 ? 7 : 8));
          if (bd >= 1.5 && bd <= 2.6 && ((y % 11 === 0) || (y < 15 && ax % 7 === 0))) c = 10;
        } else {
          // Overlapping crimson dragon scales pattern!
          const sy = Math.floor(y / 6);
          const ox = (sy % 2) * 4;
          const lx = ((x + ox) % 8) - 4;
          const ly = (y % 6) - 2;
          const edge = (lx * lx * 0.25 + (ly + 1) * (ly + 1) > 4.5);
          c = edge ? 2 : (ly < 0 ? 4 : 3);
          // Warm sheen wave sweeping downward across red dragon scales!
          const ds = Math.abs(y - sheenY);
          if (ds < 3.5 && !edge) c = ds < 1.3 ? 6 : 5;
        }
        px(x, y + bobY, c);
      }
    }

    // Sweeping golden dragon horn ornaments rising from upper corners!
    for (const sgn of [-1, 1]) {
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const hx = cx + sgn * (19 + u * 6);
        const hy = 16 + bobY - u * 8 - u * u * 2;
        const r = (1 - u * 0.68) * 2.8;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) {
              px(hx + dx, hy + dy, dy < 0 ? (u > 0.65 ? 10 : 9) : 7);
            }
          }
        }
      }
    }

    // Central raised golden dragon-head crest emblem!
    const ex = cx, ey = 35 + bobY;
    const emblem = [
      "....GGGGGGGG....",
      "..GGYYYYYYYYGG..",
      ".GYYDDDYYDDDYYG.",
      ".GYYDYYGGYYDYYG.",
      "..GGGYYYYYYGGG..",
      ".GGGGYYYYYYGGGG.",
      "GYYYYDDYYDDYYYYG",
      "GYYYDYYWWYYDYYYG",
      ".GYYDYYWWYYDYYG.",
      "..GYYYYYYYYYYG..",
      "...GGGYYYYGGG...",
      ".....GGYYGG.....",
      "......GGGG......",
    ];
    for (let j = 0; j < emblem.length; j++) {
      const row = emblem[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const c = ch === "W" ? 10 : ch === "Y" ? 9 : ch === "G" ? 8 : 7;
        px(ex - 8 + i, ey - 6 + j, c);
      }
    }
    // Fiery ruby dragon eyes in crest
    px(ex - 3, ey + 1, 4); px(ex + 2, ey + 1, 4);

    flush();
    return canvas;
  };
})();
return dragonshield_16bit;
},
function(){
const phoenixbow_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 12, 18],      // 1 outline
    [118, 18, 28],     // 2 crimson feather dark
    [194, 38, 36],     // 3 crimson feather mid
    [244, 98, 38],     // 4 flame orange feather
    [146, 86, 18],     // 5 gold shadow
    [224, 162, 34],    // 6 gold mid
    [252, 214, 72],    // 7 gold bright
    [255, 244, 152],   // 8 gold highlight
    [255, 255, 244],   // 9 pure spark white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      px(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, c);
    }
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
    // Glowing orange energy string draws slightly left and springs back!
    const pull = t < 26 ? Math.sin((t / 26) * Math.PI) * 9.0 : 0;
    const tipPull = pull * 0.16;
    grid.fill(0);

    const topTip = [26 - tipPull, 10 + tipPull * 0.4];
    const botTip = [26 - tipPull, 64 - tipPull * 0.4];
    const midStr = [26 - pull, 37];

    // Glowing orange phoenix energy bowstring!
    line(topTip[0], topTip[1], midStr[0], midStr[1], 7);
    line(midStr[0], midStr[1], botTip[0], botTip[1], 7);
    if (pull > 3) {
      px(midStr[0] - 1, midStr[1], 9);
      px(midStr[0], midStr[1] - 1, 8);
      px(midStr[0], midStr[1] + 1, 8);
    }

    // Spread-wing crimson & golden phoenix bow limbs!
    for (const sgn of [-1, 1]) {
      for (let s = 0; s <= 30; s++) {
        const u = s / 30;
        const bx = 48 - Math.sin(u * Math.PI * 0.65) * 14 - u * u * 10 - tipPull * u;
        const by = 37 + sgn * (u * 27);
        const r = 3.2 - u * 1.4;
        seg(bx, by, bx, by, r, (dx, dy) => {
          if (u > 0.72) return dy * sgn < 0 ? 8 : 6;
          return dx > 0.6 ? 7 : dx < -0.8 ? 5 : 6;
        });
      }
      // Sculpted layered crimson phoenix feathers fanning backward along each wing limb!
      for (let f = 0; f < 4; f++) {
        const baseU = 0.22 + f * 0.18;
        const bx = 48 - Math.sin(baseU * Math.PI * 0.65) * 14 - baseU * baseU * 10;
        const by = 37 + sgn * (baseU * 27);
        const len = 10 - f * 1.4;
        seg(bx - 1, by, bx - len * 0.85, by + sgn * len * 0.35, 2.2 - f * 0.25, (dx, dy, k) => {
          if (k > 0.78) return 4;
          return dy * sgn < 0 ? 3 : 2;
        });
      }
      // Swept phoenix head/tail gold horn at bow tip
      seg(26 - tipPull, 37 + sgn * 27, 22 - tipPull, 37 + sgn * 28, 1.8, (dx, dy) => dy * sgn < 0 ? 8 : 4);
    }

    // Central golden phoenix crest grip (spread mini wings & fierce beak pointing right!)
    seg(46, 33, 46, 41, 3.6, (dx, dy) => dx > 0.5 ? 7 : dx < -1 ? 5 : 6);
    // Phoenix head crest protruding forward-right
    seg(48, 37, 56, 36, 3.0, (dx, dy) => dy < -0.5 ? 8 : 4);
    px(57, 36, 8); px(58, 37, 7); // beak tip
    px(53, 36, 9); // fiery eye
    // Crimson feather tuft behind grip
    seg(43, 37, 38, 37, 2.0, 3);

    // Two tiny golden fire sparks twinkling near feather trims!
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 18) {
        const sx = 32 - Math.round((life / 18) * 5);
        const sy = (k === 0 ? 18 : 56) + (k === 0 ? -1 : 1) * Math.round((life / 18) * 4);
        px(sx, sy, life < 9 ? 9 : 8);
        if (life < 8) { px(sx - 1, sy, 4); px(sx + 1, sy, 7); }
      }
    }

    flush();
    return canvas;
  };
})();
return phoenixbow_16bit;
},
function(){
const crystalstaff_16bit = (() => {
  const S = 74;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 22, 42],      // 1 cold indigo outline
    [66, 74, 102],     // 2 silver shaft dark
    [122, 134, 170],   // 3 silver mid
    [194, 206, 236],   // 4 silver bright
    [244, 248, 255],   // 5 silver specular
    [28, 78, 152],     // 6 crystal deep blue
    [54, 146, 224],    // 7 crystal mid blue
    [118, 206, 252],   // 8 crystal cyan bright
    [194, 242, 255],   // 9 crystal frost edge
    [255, 255, 255],   // 10 pure white sparkle
    [142, 92, 22],     // 11 gold accent band
    [242, 198, 68],    // 12 gold highlight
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
  function drawStar(sx, sy, big) {
    px(sx, sy, 10);
    px(sx - 1, sy, big ? 10 : 9); px(sx + 1, sy, big ? 10 : 9);
    px(sx, sy - 1, big ? 10 : 9); px(sx, sy + 1, big ? 10 : 9);
    if (big) { px(sx - 2, sy, 8); px(sx + 2, sy, 8); px(sx, sy - 2, 8); px(sx, sy + 2, 8); }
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
    const hoverY = Math.round(Math.sin(ph * 2) * 1.4);
    const spin = Math.cos(ph * 2); // rotates crystal facet shading
    grid.fill(0);

    const cx = 37;
    // Back orbiting star mote
    const s1x = cx + Math.cos(ph) * 17;
    const s1y = 21 + Math.sin(ph) * 6;
    const s2x = cx + Math.cos(ph + Math.PI) * 17;
    const s2y = 24 + Math.sin(ph + Math.PI) * 6;
    if (Math.sin(ph) < 0) drawStar(s1x, s1y, t % 12 < 5);
    if (Math.sin(ph + Math.PI) < 0) drawStar(s2x, s2y, (t + 6) % 12 < 5);

    // Sleek vertical silver staff shaft slightly angled
    for (let y = 33; y <= 63; y++) {
      const x = cx;
      const goldBand = (y >= 34 && y <= 36) || (y >= 61 && y <= 63);
      for (let dx = -2; dx <= 2; dx++) {
        if (goldBand) px(x + dx, y, dx < 0 ? 12 : 11);
        else px(x + dx, y, dx === -2 ? 4 : dx === -1 ? 5 : dx === 0 ? 3 : 2);
      }
    }
    // Pointed bottom ferrule
    px(cx - 1, 64, 3); px(cx, 64, 4); px(cx + 1, 64, 2);
    px(cx, 65, 3);

    // Graceful spiral silver branches cradling the floating star crystal!
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const bx = cx + side * (Math.sin(u * Math.PI * 0.85) * 12.5);
        const by = 36 - u * 21;
        const r = (1 - u * 0.55) * 2.4;
        seg(bx, by, bx, by, r, (dx, dy) => dy < 0 || dx < -0.5 ? 4 : 2);
      }
      // Little gold spiral flourish tip
      px(cx + side * 6, 15, 12);
    }

    // Large hovering multifaceted cyan star crystal spinning & pulsing!
    const oy = 21 + hoverY;
    const pulse = (Math.sin(ph * 4) > 0.3);
    for (let dy = -10; dy <= 10; dy++) {
      const ady = Math.abs(dy);
      const hw = (1 - ady / 10.5) * 7.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        // Rotating central vertical facet ridge!
        const ridge = spin * 3.2;
        let c;
        if (dx < ridge) {
          c = dy < 0 ? (pulse ? 9 : 8) : 7;
          if (Math.abs(dx - ridge) < 1.2 && dy < 2) c = 10;
        } else {
          c = dy < 0 ? 7 : 6;
        }
        if (Math.abs(dy) > 7 && Math.abs(dx) <= 1 && dy < 0) c = 10;
        px(cx + dx, oy + dy, c);
      }
    }
    // Crisp specular edge highlight
    px(cx - 2, oy - 4, 10); px(cx - 1, oy - 5, 10);

    // Front orbiting star motes
    if (Math.sin(ph) >= 0) drawStar(s1x, s1y, t % 12 < 5);
    if (Math.sin(ph + Math.PI) >= 0) drawStar(s2x, s2y, (t + 6) % 12 < 5);

    flush();
    return canvas;
  };
})();
return crystalstaff_16bit;
},
function(){
const skullstaff_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 14, 28],      // 1 deep dark outline
    [52, 34, 28],      // 2 gnarled wood shadow
    [88, 58, 46],      // 3 ancient wood mid
    [130, 92, 74],     // 4 wood bark highlight
    [154, 146, 160],   // 5 bone shadow
    [214, 208, 214],   // 6 bone mid
    [248, 246, 242],   // 7 white skull bright
    [66, 22, 98],      // 8 dark purple smoke
    [122, 42, 184],    // 9 purple orb dark
    [184, 86, 242],    // 10 purple orb bright
    [240, 182, 255],   // 11 ghost wisp glow
    [255, 255, 255],   // 12 pure glint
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
    const wispBright = (Math.sin(ph * 4) > 0.2);
    grid.fill(0);

    // Rising thin dark purple necrotic smoke tendrils above orb & skull!
    for (let k = 0; k < 2; k++) {
      const bx = k === 0 ? 31 : 45;
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const sx = bx + Math.sin(ph * 2 + u * 4.5 + k * 2.2) * (1.5 + u * 2.5);
        const sy = 24 - u * 15 - (k * 2);
        if ((s + Math.floor(t / 2)) % 3 === 0 && u > 0.7) continue;
        px(sx, sy, u < 0.35 ? 9 : 8);
        if (u < 0.55) px(sx + 1, sy, 8);
      }
    }

    // Twisted gnarled dark ancient wood staff shaft!
    for (let y = 32; y <= 65; y++) {
      const k = (y - 32) / 33;
      const sx = 37 + Math.sin(k * Math.PI * 2.5) * 2.8;
      const r = 2.6 - k * 0.4;
      seg(sx, y, sx, y, r, (dx) => dx < -0.6 ? 4 : dx > 0.9 ? 2 : 3);
    }
    // Gnarled branch claws wrapping up around skull & purple orb
    seg(37, 34, 24, 25, 2.3, (dx, dy) => dy < 0 ? 4 : 2);
    seg(24, 25, 28, 13, 1.8, (dx) => dx < 0 ? 4 : 2);
    seg(37, 34, 50, 26, 2.3, (dx, dy) => dy < 0 ? 4 : 2);
    seg(50, 26, 47, 15, 1.7, (dx) => dx < 0 ? 3 : 2);

    // Floating glowing purple necromancer orb perched atop skull horns!
    const oy = 18 + Math.round(Math.sin(ph * 2) * 1.1);
    const ox = 37;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        let c = d < 2.4 && dx < 1 && dy < 1 ? (wispBright ? 12 : 11) : d < 4.0 && dy < 1 ? 10 : d < 5.0 ? 9 : 8;
        px(ox + dx, oy + dy, c);
      }
    }

    // Small sculpted white skull mounted right below orb!
    const sx = 37, sy = 29;
    seg(sx, sy - 1, sx, sy, 6.2, (dx, dy) => dy < -2 && dx < 2 ? 7 : dy > 2.5 || dx > 3.2 ? 5 : 6);
    // Cheekbone shadow & jaw
    for (let x = sx - 4; x <= sx + 4; x++) {
      px(x, sy + 5, (x % 2 === 0) ? 7 : 5); // little teeth
      px(x, sy + 6, 5);
    }
    // Dark eye sockets & nose triangle
    for (let dy = -1; dy <= 1; dy++) {
      px(sx - 3, sy + dy, 1); px(sx - 2, sy + dy, 1);
      px(sx + 2, sy + dy, 1); px(sx + 3, sy + dy, 1);
    }
    px(sx, sy + 2, 1); px(sx, sy + 3, 1);
    // Floating purple ghostfire flickering inside BOTH eye sockets!
    const eyeCol = wispBright ? 11 : 10;
    px(sx - 2, sy, eyeCol); px(sx + 2, sy, eyeCol);
    if (wispBright) { px(sx - 2, sy - 1, 12); px(sx + 2, sy - 1, 12); }

    flush();
    return canvas;
  };
})();
return skullstaff_16bit;
},
function(){
const dragonhelm_16bit = (() => {
  const S = 66;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 12, 22],      // 1 deep outline
    [34, 30, 46],      // 2 obsidian shadow
    [58, 52, 76],      // 3 obsidian mid
    [94, 88, 120],     // 4 obsidian highlight
    [104, 18, 30],     // 5 crimson trim dark
    [184, 34, 46],     // 6 crimson trim mid
    [244, 78, 72],     // 7 visor red glow / bright trim
    [126, 78, 18],     // 8 horn gold shadow
    [206, 148, 34],    // 9 horn gold mid
    [250, 208, 74],    // 10 horn gold bright
    [255, 248, 178],   // 11 horn glint highlight
    [255, 255, 255],   // 12 pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x) - 4, iy = Math.round(y) - 3;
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
    const sheenU = (t < 30) ? (t / 30) : -1;
    const eyeGlow = Math.sin(ph * 4) > 0.1;
    grid.fill(0);

    // Sweeping back right golden dragon horn!
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const hx = 43 + u * 16 - Math.sin(u * Math.PI) * 3;
      const hy = 29 - u * 16 - u * u * 3;
      const r = Math.max(1.0, (1 - u * 0.78) * 4.4);
      const glint = sheenU >= 0 && Math.abs(u - sheenU) < 0.14;
      seg(hx, hy, hx, hy, r, (dx, dy) => {
        if (glint && dy < 0.5) return 12;
        if (dy < -1.0 || dx < -0.5) return 10;
        if ((Math.floor(s) % 4 === 0)) return 8; // horn ridge ring
        return dy > 1.2 ? 8 : 9;
      });
    }

    // Crimson back crest fin along top of helm
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const fx = 28 - u * 12;
      const fy = 20 + u * 18;
      const r = 3.2 - u * 0.8;
      seg(fx, fy, fx - 2, fy - 2, r, (dx, dy) => dy < 0 ? 7 : 5);
    }

    // Main obsidian full-helm dome (slightly right-facing!)
    for (let y = 18; y <= 57; y++) {
      for (let x = 19; x <= 51; x++) {
        const k = (y - 18) / 39;
        let hw = k < 0.35 ? 12 + Math.sin((k / 0.35) * (Math.PI / 2)) * 4.2 : 16.2 - (k - 0.35) * 4.8;
        if (y > 49) hw += (y - 49) * 0.9; // flared neckguard gorget!
        const cx = 36 + k * 2.5;
        if (Math.abs(x - cx) > hw) continue;
        // Cheekjaw notch bottom front
        if (y > 54 && x > 41) continue;
        const rel = (x - cx) / hw;
        const isTrim = (Math.abs(x - (cx + 1)) < 1.8 && y < 38) || (y >= 49 && y <= 51) || (y >= 34 && y <= 36);
        let c;
        if (isTrim) {
          c = rel < 0.1 ? 6 : 5;
          if (y === 49 || (y === 34 && rel < 0.4)) c = 7;
        } else {
          c = rel < -0.35 && k < 0.5 ? 4 : rel > 0.35 || k > 0.72 ? 2 : 3;
        }
        // Dark sharp angular visor slit across face!
        const slitY = 38 + (x > 39 ? (39 - x) * 0.25 : (x - 39) * -0.15);
        if (x >= 29 && x <= 49 && Math.abs(y - slitY) < 2.1) {
          c = 1;
          if (Math.abs(y - slitY) < 0.9 && x >= 34 && x <= 45) {
            c = eyeGlow ? 7 : 6;
            if (eyeGlow && (x === 38 || x === 43)) c = 11;
          }
        }
        // Vertical breath slits along lower chin plate
        if (y >= 43 && y <= 49 && x >= 35 && x <= 46 && (x % 3 === 0)) c = 1;
        px(x, y, c);
      }
    }

    // Sweeping foreground left golden dragon horn curving boldly up & forward!
    for (let s = 0; s <= 26; s++) {
      const u = s / 26;
      const hx = 28 - u * 16 + u * u * 3;
      const hy = 29 - u * 18 - Math.sin(u * Math.PI) * 2;
      const r = Math.max(1.1, (1 - u * 0.76) * 4.8);
      const glint = sheenU >= 0 && Math.abs(u - sheenU) < 0.14;
      seg(hx, hy, hx, hy, r, (dx, dy) => {
        if (glint && dy < 0.5) return 12;
        if (dy < -1.0) return 11;
        if ((Math.floor(s) % 4 === 0)) return 8;
        return dy > 1.4 ? 8 : dx < -0.5 ? 10 : 9;
      });
    }
    // Horn base socket ring
    seg(28, 29, 30, 32, 4.0, (dx, dy) => dy < 0 ? 10 : 8);

    flush();
    return canvas;
  };
})();
return dragonhelm_16bit;
},
function(){
const valkyriearmor_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 26, 48],      // 1 steel-indigo outline
    [122, 134, 168],   // 2 silver shadow
    [176, 188, 218],   // 3 silver mid
    [224, 232, 248],   // 4 pure white-silver plate
    [255, 255, 255],   // 5 radiant white highlight
    [142, 96, 24],     // 6 gold trim shadow
    [224, 174, 48],    // 7 gold trim mid
    [255, 232, 120],   // 8 gold highlight
    [24, 62, 148],     // 9 sapphire gem dark
    [48, 128, 228],    // 10 sapphire gem mid
    [126, 206, 255],   // 11 sapphire gem glow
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
    const wingLift = Math.sin(ph * 2) * 2.2;
    const gemPulse = (Math.sin(ph * 4) > 0.35);
    const wingGlint = (t % 24 < 6);
    grid.fill(0);

    const cx = 37;
    // Small white angel wing pauldrons fluttering gently on both shoulders!
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bx = cx + side * (14 + f * 1.2);
        const by = 22 + f * 3.8;
        const tx = cx + side * (28 - f * 2.2);
        const ty = 12 + f * 6.0 - wingLift * (1 - f * 0.15);
        seg(bx, by, tx, ty, 3.0 - f * 0.35, (dx, dy, k) => {
          if (wingGlint && k > 0.65) return 5;
          if (dy < -0.5) return 5;
          if (k < 0.25) return 3;
          return dy > 1.2 ? 2 : 4;
        });
      }
      // Gold shoulder pauldron cap
      seg(cx + side * 14, 24, cx + side * 19, 28, 4.4, (dx, dy) => dy < -1 ? 8 : dy > 1.5 ? 6 : 7);
    }

    // Ornate white & silver flared waist tassets (armor skirt)
    for (let y = 47; y <= 61; y++) {
      const k = (y - 47) / 14;
      const hw = 10 + k * 7.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        if (ax < 3 && y > 54) continue; // front split
        const isTrim = y >= 59 || Math.abs(ax - (hw - 1)) < 1.2 || ax === 3;
        let c = isTrim ? (x < cx ? 8 : 7) : (x < cx - 3 ? 5 : x > cx + 5 ? 2 : 4);
        px(x, y, c);
      }
    }

    // Sculpted white-silver sacred breastplate cuirass!
    for (let y = 17; y <= 49; y++) {
      const k = (y - 17) / 32;
      let hw;
      if (k < 0.25) hw = 11 + (k / 0.25) * 6;
      else if (k < 0.65) hw = 17 - (k - 0.25) * 14;
      else hw = 11.4 + (k - 0.65) * 4;
      // Collar neckline dip
      if (y < 21 && Math.abs(y - 21) > 0) {
        const neckCut = 6.5 - (y - 17) * 1.4;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          if (Math.abs(x - cx) < neckCut) continue;
          const isRim = Math.abs(Math.abs(x - cx) - neckCut) < 1.8 || y === 17;
          px(x, y, isRim ? 8 : (x < cx ? 4 : 3));
        }
        continue;
      }
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        const rel = (x - cx) / hw;
        const isGoldTrim = (y >= 46) || (ax === Math.round(hw) || ax === Math.round(hw - 1)) || (y === 34 && ax < 8);
        let c;
        if (isGoldTrim) {
          c = x < cx ? 8 : (y > 47 ? 6 : 7);
        } else {
          // sculpted chest plate curvature shading
          c = rel < -0.3 ? 5 : rel < 0.15 ? 4 : rel < 0.55 ? 3 : 2;
          // vertical gold filigree seam lines
          if (ax === 0 && y > 33) c = 7;
          if (Math.abs(ax - 7) === 0 && y > 24 && y < 44) c = 3;
        }
        px(x, y, c);
      }
    }

    // Glowing pulsing sapphire gem embedded at chest center!
    const gx = cx, gy = 28;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) * 1.25 + Math.abs(dy) > 5.0) continue;
        if (Math.abs(dx) * 1.25 + Math.abs(dy) > 3.7) { px(gx + dx, gy + dy, dy < 0 ? 8 : 6); continue; }
        let c = dy < 0 && dx < 1 ? (gemPulse ? 5 : 11) : dy < 2 ? 10 : 9;
        px(gx + dx, gy + dy, c);
      }
    }
    px(gx - 1, gy - 2, 5);
    if (gemPulse) {
      px(gx, gy - 6, 11); px(gx, gy + 6, 11);
      px(gx - 5, gy, 11); px(gx + 5, gy, 11);
    }

    flush();
    return canvas;
  };
})();
return valkyriearmor_16bit;
},
function(){
const phoenixcloak_16bit = (() => {
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 12, 18],      // 1 deep ember outline
    [106, 16, 26],     // 2 crimson feather deep
    [172, 28, 34],     // 3 crimson feather mid
    [224, 62, 34],     // 4 vermilion mid-lower
    [248, 124, 32],    // 5 fiery orange layer
    [252, 192, 48],    // 6 golden yellow tip
    [255, 240, 146],   // 7 pale gold highlight
    [255, 255, 244],   // 8 pure spark white
    [138, 84, 18],     // 9 clasp gold dark
    [232, 174, 42],    // 10 clasp gold bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x) - 5, iy = Math.round(y) - 5;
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
    grid.fill(0);

    // Sweeping dramatic feathered cloak billowing right-down!
    for (let y = 17; y <= 61; y++) {
      const k = (y - 17) / 44; // 0 collar -> 1 feather tips
      const wave = Math.sin(ph * 2 - k * 4.4) * (1.2 + k * 5.2);
      const xL = 29 - k * 14 + wave * 0.85;
      const xR = 46 + k * 12 + wave * 0.55;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        // Scalloped feathered tips along bottom edge!
        if (k > 0.78) {
          const tip = 0.88 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.12;
          if (k > tip) continue;
        }
        // Layered overlapping phoenix plume bands shifting crimson -> orange -> gold!
        const plumeRow = k * 5.0 + Math.sin(u * Math.PI * 5) * 0.35;
        const rimLine = (plumeRow - Math.floor(plumeRow) > 0.86);
        let c;
        if (k < 0.32) c = rimLine ? 2 : (u < 0.3 ? 4 : u > 0.75 ? 2 : 3);
        else if (k < 0.58) c = rimLine ? 3 : (u < 0.35 ? 5 : 4);
        else if (k < 0.80) c = rimLine ? 4 : (u < 0.4 ? 6 : 5);
        else c = u < 0.35 ? 7 : 6;
        // Shadow folds billowing dynamically
        if (Math.sin(u * 9 + ph * 2 - k * 3) < -0.65 && k > 0.2 && k < 0.82) c = Math.max(2, c - 1);
        px(x, y, c);
      }
    }

    // Thick crimson feather mantle collar framing top shoulders
    for (let y = 14; y <= 23; y++) {
      const k = (y - 14) / 9;
      const xL = 26 - k * 4, xR = 49 + k * 2;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const edge = y > 21 && (x % 4 === 0);
        if (edge) continue;
        px(x, y, y < 17 ? 4 : y > 20 ? 2 : 3);
      }
    }

    // Golden phoenix wing clasp across upper chest!
    const cy = 19;
    seg(36, cy, 29, cy - 3, 2.0, (dx, dy) => dy < 0 ? 7 : 9);
    seg(40, cy, 48, cy - 3, 2.0, (dx, dy) => dy < 0 ? 7 : 9);
    seg(38, cy, 38, cy, 2.6, (dx, dy) => dy < 0 ? 10 : 9);
    px(37, cy - 1, 8);

    // Two tiny golden fire sparks twinkling at lower feather tips!
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 18) {
        const wave = Math.sin(ph * 2 - 4.4) * 5.0;
        const sx = (k === 0 ? 22 : 51) + Math.round(wave * 0.6);
        const sy = 59 - Math.round((life / 18) * 5);
        px(sx, sy, life < 9 ? 8 : 7);
        if (life < 9) px(sx + 1, sy, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return phoenixcloak_16bit;
},
function(){
const grapplegauntlet_16bit = (() => {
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
    [54, 60, 82],      // 2 steel shadow
    [102, 112, 144],   // 3 steel mid
    [164, 176, 208],   // 4 steel bright
    [226, 234, 250],   // 5 steel glint
    [255, 255, 255],   // 6 pure white flash
    [126, 78, 18],     // 7 brass shadow
    [198, 142, 34],    // 8 brass mid
    [248, 204, 72],    // 9 brass bright
    [255, 242, 154],   // 10 brass highlight
    [68, 36, 24],      // 11 leather inner cuff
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
    // Grapple hook snaps quickly forward -> holds briefly -> reels back in!
    let ext = 0;
    if (t >= 6 && t < 12) ext = (t - 6) / 6;
    else if (t >= 12 && t < 20) ext = 1;
    else if (t >= 20 && t < 34) ext = 1 - (t - 20) / 14;
    const brassFlash = (t >= 10 && t <= 16);
    grid.fill(0);

    // Extending chain links from top wrist launcher toward upper-right!
    const launchX = 43, launchY = 26;
    const hookDist = 4 + ext * 16;
    const hx = launchX + hookDist * 0.88;
    const hy = launchY - hookDist * 0.42;
    const links = Math.max(1, Math.floor(hookDist / 3.2));
    for (let i = 0; i <= links; i++) {
      const u = i / Math.max(1, links);
      const lx = launchX + (hx - launchX) * u;
      const ly = launchY + (hy - launchY) * u;
      px(lx, ly, i % 2 === 0 ? 5 : 3);
      px(lx, ly + 1, 2);
      px(lx + 1, ly, i % 2 === 0 ? 4 : 3);
    }

    // Sharp silver 3-prong grappling claw hook!
    seg(hx - 1, hy, hx + 4, hy - 2, 1.8, (dx, dy) => dy < 0 ? 5 : 3);
    seg(hx + 3, hy - 2, hx - 2, hy - 7, 1.5, (dx, dy) => dy < 0 ? 6 : 4);
    seg(hx + 3, hy - 2, hx + 2, hy + 4, 1.5, (dx, dy) => dx > 0 ? 4 : 2);
    px(hx + 5, hy - 2, 6);

    // Heavy armored gauntlet cuff facing slightly right (no arm!)
    // Inner dark leather cuff opening
    for (let y = 37; y <= 55; y++) {
      for (let x = 11; x <= 19; x++) {
        const dx = (x - 15) / 4, dy = (y - 46) / 9;
        if (dx * dx + dy * dy <= 1) px(x, y, 11);
      }
    }
    // Thick flared steel forearm vambrace
    for (let y = 33; y <= 56; y++) {
      const k = (y - 33) / 23;
      const xL = 13 + (y > 46 ? 1 : 0);
      const xR = 39 - k * 2;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const relY = (y - 44.5) / 11.5;
        let c = relY < -0.45 ? 5 : relY < -0.05 ? 4 : relY < 0.45 ? 3 : 2;
        if (x === Math.round(xL) || x === Math.round(xR)) c = relY < 0 ? 9 : 7; // brass edge bands
        if (x === 25) c = 2; // plate seam
        px(x, y, c);
      }
    }

    // Armored fist handplates & clenched knuckles
    for (let y = 33; y <= 52; y++) {
      for (let x = 38; x <= 53; x++) {
        const dx = (x - 45) / 8, dy = (y - 42.5) / 9.5;
        if (dx * dx + dy * dy > 1) continue;
        let c = dy < -0.35 ? 4 : dy > 0.35 ? 2 : 3;
        if (x >= 47 && x <= 51 && (y % 4 === 0)) c = 2; // knuckle creases
        px(x, y, c);
      }
    }
    // Brass knuckle ridge guard
    for (let y = 35; y <= 49; y++) px(45, y, brassFlash ? 10 : (y < 41 ? 9 : 8));
    // Armored curled thumb
    seg(39, 49, 46, 52, 3.0, (dx, dy) => dy < 0 ? 4 : 2);

    // Compact brass grapple-launcher cylinder mounted on back of wrist!
    for (let y = 24; y <= 34; y++) {
      for (let x = 23; x <= 44; x++) {
        const relY = (y - 29) / 5;
        let c = relY < -0.35 ? (brassFlash ? 10 : 9) : relY > 0.35 ? 7 : 8;
        if (x === 28 || x === 38) c = 7;
        if (x > 41) c = 2; // muzzle recess
        px(x, y, c);
      }
    }
    // Brass glint cross sparkle when firing!
    if (brassFlash) {
      px(33, 25, 6); px(32, 26, 10); px(34, 26, 10); px(33, 27, 10);
    }

    flush();
    return canvas;
  };
})();
return grapplegauntlet_16bit;
}
]);
