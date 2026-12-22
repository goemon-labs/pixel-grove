window.pixelBatch("3951-16bit",[
function(){
const keyboard_shortcut_16bit = (() => {
  const S = 64, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 30, 50],      // 1 outline
    [248, 250, 255],   // 2 key top highlight
    [226, 232, 244],   // 3 key top main
    [194, 204, 222],   // 4 key top shade / bevel
    [144, 156, 182],   // 5 key front wall
    [102, 114, 142],   // 6 key base deep
    [24, 96, 214],     // 7 blue icon deep
    [48, 142, 248],    // 8 blue icon main
    [120, 204, 255],   // 9 blue icon highlight
    [214, 244, 255],   // 10 flash white-cyan
    [76, 86, 112],     // 11 base shadow socket
    [164, 222, 255],   // 12 key press glow edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = x < x0 + r ? x0 + r - x : x >= x0 + w - r ? x - (x0 + w - r - 1) : 0;
        const dy = y < y0 + r ? y0 + r - y : y >= y0 + h - r ? y - (y0 + h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) fn(x, y, x - x0, y - y0);
      }
    }
  }

  function drawKey(x0, baseY, press, flash, kind) {
    const w = 24, h = 24, r = 4;
    // Recessed dark socket underneath
    roundRect(x0 - 1, baseY + 11, w + 2, 18, r, (x, y) => {
      px(x, y, y > baseY + 24 ? 11 : 6);
    });
    const ty = baseY + press;
    // Front 3D skirt of keycap
    const skirtH = 10 - press;
    roundRect(x0, ty + 16, w, 10 + skirtH - 4, r, (x, y, lx) => {
      let c = 5;
      if (y >= ty + 19 + skirtH - 4) c = 6;
      else if (lx < 3 || lx >= w - 3) c = 6;
      if (flash && y < ty + 20) c = 8;
      px(x, y, c);
    });
    // Top key face with crisp 3D bevel
    roundRect(x0, ty, w, h - 4, r, (x, y, lx, ly) => {
      let c = 3;
      if (ly <= 1 || lx <= 1) c = flash ? 10 : 2;
      else if (ly === 2 && lx >= 2 && lx < w - 2) c = flash ? 12 : 2;
      else if (ly >= h - 6 || lx >= w - 2) c = flash ? 9 : 4;
      else if (flash) c = 10;
      px(x, y, c);
    });
    // Inner subtle key dish rim
    roundRect(x0 + 3, ty + 3, w - 6, h - 10, 2, (x, y, lx, ly) => {
      if (flash) {
        px(x, y, ly < 3 ? 2 : 10);
      } else if (ly === 0 || lx === 0) {
        px(x, y, 4);
      } else if (ly === h - 11 || lx === w - 7) {
        px(x, y, 2);
      } else {
        px(x, y, 3);
      }
    });
    // Crisp bevel separator line between top face and front skirt
    for (let x = x0 + 2; x < x0 + w - 2; x++) {
      px(x, ty + h - 5, flash ? 9 : 1);
    }

    const cx = x0 + 11, cy = ty + 10;
    const cMain = flash ? 7 : 8;
    const cHi = flash ? 8 : 9;
    const cDp = flash ? 1 : 7;

    if (kind === 0) {
      // Blue diamond symbol
      for (let dy = -5; dy <= 5; dy++) {
        const span = 5 - Math.abs(dy);
        for (let dx = -span; dx <= span; dx++) {
          let c = cMain;
          if (Math.abs(dx) === span || Math.abs(dy) === 5) c = cDp;
          else if (dx < 0 && dy < 0) c = cHi;
          px(cx + dx, cy + dy, c);
        }
      }
      // Inner crisp hole dot
      px(cx, cy, flash ? 10 : 2);
      px(cx + 1, cy, flash ? 10 : 2);
      px(cx, cy + 1, flash ? 10 : 2);
      px(cx + 1, cy + 1, flash ? 10 : 2);
    } else {
      // Blue right arrow symbol
      for (let x = -5; x <= 5; x++) {
        px(cx + x, cy - 1, cHi);
        px(cx + x, cy, cMain);
        px(cx + x, cy + 1, cDp);
      }
      for (let d = 0; d <= 4; d++) {
        px(cx + 5 - d, cy - d, d < 2 ? cMain : cHi);
        px(cx + 4 - d, cy - d, cHi);
        px(cx + 5 - d, cy + d, cDp);
        px(cx + 4 - d, cy + d, cMain);
      }
      px(cx + 6, cy, cDp);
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
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    fx.fill(0);

    // Click curve: rest -> quick press down -> hold lit -> spring back
    let press = 0, flash = false, spark = 0;
    if (t >= 6 && t <= 8) press = t - 5;
    else if (t >= 9 && t <= 16) { press = 4; flash = t <= 14; spark = t >= 9 && t <= 13 ? 1 : 0; }
    else if (t >= 17 && t <= 19) press = 20 - t;
    else if (t === 20) press = -1;

    drawKey(6, 16, press, flash, 0);
    drawKey(34, 16, press, flash, 1);

    if (spark) {
      const sy = 11 + (t - 9);
      const sx = 32;
      fpx(sx, sy - 3, 10); fpx(sx, sy - 2, 9); fpx(sx, sy - 1, 10);
      fpx(sx - 4, sy + 1, 9); fpx(sx - 3, sy + 1, 10);
      fpx(sx + 4, sy + 1, 9); fpx(sx + 3, sy + 1, 10);
      fpx(14, 10 + (t % 2), 9);
      fpx(49, 10 + (t % 2), 9);
      fpx(18, 8, 10);
      fpx(45, 8, 10);
    }

    flush();
    return canvas;
  };
})();
return keyboard_shortcut_16bit;
},
function(){
const floating_action_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 26, 56],      // 1 outline
    [22, 56, 144],     // 2 deep rim
    [28, 96, 212],     // 3 blue shade
    [42, 138, 244],    // 4 blue main
    [98, 186, 255],    // 5 blue highlight
    [176, 228, 255],   // 6 glossy glint
    [255, 255, 255],   // 7 pure white cross
    [206, 224, 248],   // 8 cross bevel shade
    [48, 62, 98],      // 9 shadow outer
    [28, 38, 68],      // 10 shadow inner
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const bg = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function bpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    bg[y * S + x] = c;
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
      const c = out[i] || bg[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 6);
    const angle = Math.sin(ph) * 0.34;
    const cs = Math.cos(angle), sn = Math.sin(angle);

    grid.fill(0);
    bg.fill(0);

    // Oval drop shadow underneath button (shrinks slightly when button floats higher)
    const srx = 19 - Math.round(lift * 0.7);
    const sry = 6 - (lift > 3 ? 1 : 0);
    const scx = 32, scy = 51;
    for (let dy = -sry; dy <= sry; dy++) {
      for (let dx = -srx; dx <= srx; dx++) {
        const d = (dx * dx) / (srx * srx) + (dy * dy) / (sry * sry);
        if (d <= 1.0) bpx(scx + dx, scy + dy, d < 0.55 ? 10 : 9);
      }
    }

    // 3D thick blue circle button body
    const cx = 32, cy = 30 - lift;
    const r = 19;
    // Lower thickness lip
    for (let dy = -r; dy <= r + 4; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + (dy - 4) * (dy - 4) <= r * r && dy > -2) {
          let c = 2;
          if (dx < -8 && dy > 6) c = 3;
          px(cx + dx, cy + dy, c);
        }
      }
    }
    // Top face of button
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        let c = 4;
        if (dy > 8 || (dx > 8 && dy > 2) || d > 0.88 && dy > 0) c = 3;
        if (d > 0.90 && dy > 4) c = 2;
        if (dx < -4 && dy < -4 && d < 0.88) c = 5;
        if (d > 0.82 && d <= 0.95 && dy < -4) c = 5;
        // Glossy specular crescent
        if (dx >= -12 && dx <= -3 && dy >= -13 && dy <= -6 && d > 0.45 && d < 0.82) c = 6;
        if (dx >= -10 && dx <= -6 && dy >= -11 && dy <= -8) c = 7;
        px(cx + dx, cy + dy, c);
      }
    }

    // Subtle crisp blue divider edge between face and bottom lip
    for (let dx = -r + 2; dx <= r - 2; dx++) {
      const ly = Math.floor(Math.sqrt(r * r - dx * dx));
      px(cx + dx, cy + ly, 2);
    }

    // Thick pure-white plus cross rotating gently
    const halfLen = 9.4, halfW = 3.0;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const rx = dx * cs + dy * sn;
        const ry = -dx * sn + dy * cs;
        const inH = Math.abs(rx) <= halfLen && Math.abs(ry) <= halfW;
        const inV = Math.abs(ry) <= halfLen && Math.abs(rx) <= halfW;
        if (inH || inV) {
          // Soft drop shadow offset below cross
          if (!((dx * cs + (dy + 1) * sn <= halfLen) && Math.abs(rx) <= halfW)) {
            // handled separately
          }
          if (dy + 2 < r) {
            const c0 = grid[(cy + dy + 2) * S + (cx + dx)];
            if (c0 === 4 || c0 === 5 || c0 === 3) px(cx + dx, cy + dy + 2, 2);
          }
        }
      }
    }
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const rx = dx * cs + dy * sn;
        const ry = -dx * sn + dy * cs;
        const inH = Math.abs(rx) <= halfLen && Math.abs(ry) <= halfW;
        const inV = Math.abs(ry) <= halfLen && Math.abs(rx) <= halfW;
        if (inH || inV) {
          const edgeB = (ry > 1.8 && Math.abs(rx) > halfW - 0.5) || ry > halfLen - 1.2 || rx > halfLen - 1.2;
          px(cx + dx, cy + dy, edgeB ? 8 : 7);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return floating_action_16bit;
},
function(){
const pull_to_refresh_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 28, 48],      // 1 outline
    [214, 224, 240],   // 2 outer gap backdrop
    [186, 200, 224],   // 3 gap shade
    [255, 255, 255],   // 4 screen white
    [232, 238, 248],   // 5 screen bevel shade
    [194, 206, 228],   // 6 card gray
    [122, 168, 232],   // 7 blue bar accent
    [32, 118, 234],    // 8 arrow vivid blue
    [106, 188, 255],   // 9 arrow highlight
    [20, 74, 176],     // 10 arrow deep shade
    [60, 70, 98],      // 11 phone top bezel notch
    [172, 186, 210],   // 12 outer shell rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = x < x0 + r ? x0 + r - x : x >= x0 + w - r ? x - (x0 + w - r - 1) : 0;
        const dy = y < y0 + r ? y0 + r - y : y >= y0 + h - r ? y - (y0 + h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) fn(x, y, x - x0, y - y0);
      }
    }
  }

  function drawSpinner(cx, cy, ang, showAmt) {
    if (showAmt <= 0) return;
    const rO = 7.4, rI = 4.2;
    const span = Math.PI * 1.52;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < rI || d > rO) continue;
        let a = Math.atan2(dy, dx) - ang;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        if (a <= span) {
          let c = 8;
          if (d < rI + 1.0 && dy > 0) c = 10;
          else if (a > span * 0.6) c = 9;
          px(cx + dx, cy + dy, c);
        }
      }
    }
    // Arrowhead at end of arc
    const tipA = ang + span;
    const tx = cx + Math.cos(tipA) * 5.8;
    const ty = cy + Math.sin(tipA) * 5.8;
    const nx = -Math.sin(tipA), ny = Math.cos(tipA);
    const rx = Math.cos(tipA), ry = Math.sin(tipA);
    for (let sy = -5; sy <= 5; sy++) {
      for (let sx = -5; sx <= 5; sx++) {
        const along = sx * nx + sy * ny;
        const perp = sx * rx + sy * ry;
        if (along >= -1.2 && along <= 3.8 && Math.abs(perp) <= (3.8 - along) * 0.95) {
          px(Math.round(tx + sx), Math.round(ty + sy), along > 1.8 ? 9 : perp > 1.2 ? 10 : 8);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Pull down, pause while arrow spins 360 deg, bounce back up
    let pull = 0, rot = 0;
    if (t < 10) {
      const k = t / 10;
      pull = Math.round(Math.sin(k * Math.PI * 0.5) * 14);
      rot = k * 0.6;
    } else if (t < 34) {
      pull = 14;
      rot = 0.6 + ((t - 10) / 24) * Math.PI * 2;
    } else if (t < 42) {
      const k = (t - 34) / 8;
      pull = Math.round(14 * (1 - k) - Math.sin(k * Math.PI) * 2);
      rot = 0.6 + Math.PI * 2;
    } else {
      pull = 0;
      rot = 0.6;
    }

    const x0 = 14, y0 = 6, w = 36, h = 51;
    // Outer frame housing showing recessed top gap
    roundRect(x0, y0, w, h, 5, (x, y, lx, ly) => {
      let c = 2;
      if (ly < 3 || lx < 2) c = 3;
      if (lx >= w - 2 || ly >= h - 2) c = 12;
      px(x, y, c);
    });

    // Subtle divider shadow under bezel edge
    for (let x = x0 + 3; x < x0 + w - 3; x++) px(x, y0 + 2, 12);

    // Blue circular refresh arrow visible in upper gap when pulled
    const spinY = y0 + 4 + Math.min(8, Math.round(pull * 0.56));
    const show = pull > 4 ? 1 : 0;
    if (show) {
      drawSpinner(32, spinY + 2, rot, show);
    }

    // Pullable white screen sheet sliding down inside frame
    const sheetY = y0 + 3 + Math.max(0, pull);
    const sheetH = h - 3 - Math.max(0, pull);
    if (sheetH > 6) {
      roundRect(x0 + 1, sheetY, w - 2, sheetH, 4, (x, y, lx, ly) => {
        let c = 4;
        if (ly === 0) c = 1;
        else if (ly === 1) c = 4;
        else if (lx >= w - 4 || ly >= sheetH - 2) c = 5;
        px(x, y, c);
      });
      // Top drag pill handle
      for (let x = 27; x <= 37; x++) {
        if (sheetY + 4 < y0 + h - 4) px(x, sheetY + 4, 6);
        if (sheetY + 5 < y0 + h - 4) px(x, sheetY + 5, 11);
      }
      // Clean abstract content card rows (no text)
      for (let row = 0; row < 3; row++) {
        const cy = sheetY + 9 + row * 12;
        if (cy + 8 >= y0 + h - 2) continue;
        // Soft card tile
        roundRect(x0 + 5, cy, w - 10, 9, 2, (x, y, lx, ly) => {
          px(x, y, ly === 8 ? 6 : 5);
        });
        // Blue thumbnail dot + clean bar
        roundRect(x0 + 7, cy + 2, 5, 5, 1, (x, y) => {
          px(x, y, row === 0 ? 8 : 7);
        });
        for (let x = x0 + 14; x < x0 + w - 9; x++) px(x, cy + 3, 7);
        for (let x = x0 + 14; x < x0 + w - 13; x++) px(x, cy + 5, 6);
      }
    }

    // Re-ink top crisp bezel border
    for (let x = x0 + 4; x < x0 + w - 4; x++) {
      px(x, y0, 12);
    }

    flush();
    return canvas;
  };
})();
return pull_to_refresh_16bit;
},
function(){
const infinite_scroll_16bit = (() => {
  const S = 64, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 32, 54],      // 1 outline
    [238, 244, 252],   // 2 pale frame bg
    [210, 222, 240],   // 3 frame inner shade
    [176, 194, 222],   // 4 frame bevel / dot off
    [98, 178, 248],    // 5 card blue main
    [156, 214, 255],   // 6 card top highlight
    [52, 128, 216],    // 7 card bottom shade / edge
    [244, 250, 255],   // 8 card inner white icon/bar
    [32, 108, 212],    // 9 dot bright blue
    [118, 206, 255],   // 10 dot sparkle
    [142, 162, 194],   // 11 scrollbar track
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = x < x0 + r ? x0 + r - x : x >= x0 + w - r ? x - (x0 + w - r - 1) : 0;
        const dy = y < y0 + r ? y0 + r - y : y >= y0 + h - r ? y - (y0 + h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) fn(x, y, x - x0, y - y0);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Tall rounded pale viewing frame
    const x0 = 13, y0 = 6, w = 38, h = 52;
    roundRect(x0, y0, w, h, 5, (x, y, lx, ly) => {
      let c = 2;
      if (lx < 2 || ly < 2) c = 8;
      else if (lx >= w - 3 || ly >= h - 3) c = 4;
      else if (lx === w - 4 || ly === h - 4) c = 3;
      px(x, y, c);
    });

    // Inner recessed feed clip area
    const vx0 = x0 + 4, vy0 = y0 + 5, vw = w - 10, vh = 37;
    const stride = 16; // 2 cards fit every 32px -> exact seamless loop for N=32!
    for (let y = vy0; y < vy0 + vh; y++) {
      for (let x = vx0; x < vx0 + vw; x++) {
        px(x, y, y === vy0 || x === vx0 ? 4 : 3);
      }
    }

    // 4 scrolling cards wrapped smoothly so 3 show continuously bottom -> top
    const offset = Math.floor((t * stride) / N);
    for (let k = -1; k < 4; k++) {
      const cy = vy0 + k * stride - offset;
      const ch = 12;
      roundRect(vx0 + 2, cy, vw - 4, ch, 2, (x, y, lx, ly) => {
        if (y < vy0 || y >= vy0 + vh) return;
        let c = 5;
        if (ly === 0) c = 6;
        else if (ly === 1 && lx >= 1 && lx < vw - 5) c = 6;
        else if (ly >= ch - 2 || lx === vw - 5) c = 7;
        px(x, y, c);
      });
      // Card internal crisp white thumbnail square + lines (no text)
      for (let ly = 3; ly <= 8; ly++) {
        const y = cy + ly;
        if (y < vy0 || y >= vy0 + vh) continue;
        for (let lx = 5; lx <= 10; lx++) px(vx0 + lx, y, ly >= 7 ? 6 : 8);
        if (ly === 4 || ly === 7) {
          const end = ly === 4 ? vw - 6 : vw - 9;
          for (let lx = 13; lx <= end; lx++) px(vx0 + lx, y, ly === 4 ? 8 : 6);
        }
      }
    }

    // Top/bottom inner trim lines to mask smoothly clipped cards
    for (let x = vx0; x < vx0 + vw; x++) {
      px(x, vy0 - 1, 2);
      px(x, vy0 + vh, 2);
    }

    // Right scrollbar rail & subtle moving thumb
    for (let y = vy0; y < vy0 + vh; y++) px(x0 + w - 4, y, 4);
    const thumbY = vy0 + ((t % N) / N) * (vh - 8);
    for (let y = Math.round(thumbY); y < Math.round(thumbY) + 8; y++) {
      if (y < vy0 + vh) px(x0 + w - 4, y, 7);
    }

    // Bottom twinkling pagination / loader dots
    const active = Math.floor(t / (N / 3)) % 3;
    const dotXs = [25, 32, 39];
    const dotY = y0 + h - 6;
    for (let i = 0; i < 3; i++) {
      const dx = dotXs[i];
      const on = i === active;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.abs(ox) + Math.abs(oy) <= (on ? 2 : 1)) {
            px(dx + ox, dotY + oy, on ? (ox < 0 || oy < 0 ? 10 : 9) : 4);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return infinite_scroll_16bit;
},
function(){
const range_slider_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 30, 52],      // 1 outline
    [164, 174, 194],   // 2 track shade
    [198, 206, 222],   // 3 track mid
    [232, 238, 248],   // 4 track highlight
    [22, 86, 204],     // 5 blue band deep
    [42, 138, 248],    // 6 blue band main
    [122, 204, 255],   // 7 blue band glossy top
    [255, 255, 255],   // 8 knob pure white
    [214, 224, 240],   // 9 knob shade
    [164, 178, 206],   // 10 knob bottom rim
    [214, 242, 255],   // 11 glint sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function drawKnob(cx, cy, lit) {
    const r = 8;
    // Lower thickness shadow edge
    for (let dy = -r; dy <= r + 2; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + (dy - 2) * (dy - 2) <= r * r && dy > -1) {
          px(cx + dx, cy + dy, 10);
        }
      }
    }
    // Main round white knob
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        let c = 8;
        if (dy > 3 || dx > 4 || (d > 0.8 && dy > 0)) c = 9;
        if (d > 0.88 && dy > 2) c = 10;
        px(cx + dx, cy + dy, c);
      }
    }
    // Vivid blue center button dot
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.9) {
          px(cx + dx, cy + dy, dx < 0 && dy < 0 ? (lit ? 11 : 7) : d > 2.0 && dy > 0 ? 5 : 6);
        }
      }
    }
    // Specular white pixel glint
    px(cx - 4, cy - 4, 8);
    px(cx - 3, cy - 5, 8);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const ph = (t / N) * Math.PI * 2;
    const squeeze = Math.sin(ph) * 0.5 + 0.5; // 0 = wide, 1 = closer in middle
    const lx = Math.round(14 + squeeze * 8);
    const rx = Math.round(49 - squeeze * 8);
    const lit = squeeze > 0.72;
    const cy = 32;

    // Thick pill-shaped gray horizontal track bar
    const x0 = 6, x1 = 57, hh = 5;
    for (let y = cy - hh; y <= cy + hh; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x < x0 + hh ? x0 + hh - x : x > x1 - hh ? x - (x1 - hh) : 0;
        const dy = y - cy;
        if (dx * dx + dy * dy <= hh * hh + 1) {
          let c = 3;
          if (dy <= -3) c = 2;
          else if (dy >= 3) c = 4;
          if (x >= lx && x <= rx) {
            c = dy <= -3 ? 7 : dy >= 3 ? 5 : (lit && dy <= 0 ? 7 : 6);
            if (dy === -1 && lit) c = 11;
          }
          px(x, y, c);
        }
      }
    }

    // Sliding gleam highlight racing across active blue band
    const gleamX = Math.round(lx + ((t * 2) % Math.max(1, rx - lx + 1)));
    for (let dy = -2; dy <= 1; dy++) {
      if (gleamX >= lx && gleamX <= rx) px(gleamX, cy + dy, 11);
    }

    // Left & right round white 3D knobs
    drawKnob(lx, cy, lit);
    drawKnob(rx, cy, lit);

    flush();
    return canvas;
  };
})();
return range_slider_16bit;
},
function(){
const date_range_picker_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 24, 42],      // 1 outline
    [255, 255, 255],   // 2 white body
    [226, 234, 246],   // 3 card bevel / gray day
    [186, 198, 218],   // 4 cell shade / border
    [224, 52, 62],     // 5 red header main
    [255, 112, 116],   // 6 red header highlight
    [156, 24, 38],     // 7 red header shade
    [192, 206, 224],   // 8 metal ring mid
    [244, 248, 255],   // 9 metal ring hi
    [42, 136, 248],    // 10 blue range band
    [118, 204, 255],   // 11 blue range hi
    [22, 82, 196],     // 12 blue range deep
    [214, 244, 255],   // 13 bright glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = x < x0 + r ? x0 + r - x : x >= x0 + w - r ? x - (x0 + w - r - 1) : 0;
        const dy = y < y0 + r ? y0 + r - y : y >= y0 + h - r ? y - (y0 + h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) fn(x, y, x - x0, y - y0);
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const x0 = 8, y0 = 12, w = 48, h = 44;
    // Lower paper stack lip
    roundRect(x0, y0 + 2, w, h, 4, (x, y) => px(x, y, 4));
    // Main white calendar body
    roundRect(x0, y0, w, h - 1, 4, (x, y, lx, ly) => {
      let c = 2;
      if (lx >= w - 3 || ly >= h - 4) c = 3;
      if (ly === h - 2) c = 4;
      px(x, y, c);
    });

    // Red top header bar
    roundRect(x0, y0, w, 13, 4, (x, y, lx, ly) => {
      let c = 5;
      if (ly <= 2 || (lx <= 2 && ly < 10)) c = 6;
      else if (ly >= 11 || lx >= w - 2) c = 7;
      px(x, y, c);
    });
    for (let x = x0; x < x0 + w; x++) {
      px(x, y0 + 12, 7);
      px(x, y0 + 13, 1);
    }

    // Two metallic spiral binder rings at top
    for (const rx of [19, 41]) {
      roundRect(rx, y0 - 5, 4, 10, 2, (x, y, lx, ly) => {
        px(x, y, lx === 1 || ly < 2 ? 9 : 8);
      });
      // Pin hole dark dot in red bar
      px(rx + 1, y0 + 6, 7);
      px(rx + 2, y0 + 6, 7);
    }

    // Sweep progress 0 -> 1 -> hold -> 0 across 3 middle cells
    let prog = 0;
    if (t < 18) prog = t / 18;
    else if (t < 30) prog = 1;
    else if (t < 42) prog = 1 - (t - 30) / 12;
    else prog = 0;

    // 4 cols x 3 rows of clean day squares (no numbers)
    const cw = 8, ch = 7, gapX = 2, gapY = 3;
    const gx0 = x0 + 5, gy0 = y0 + 18;

    // Draw connecting blue range band on middle row (row 1, cols 0..2 or 1..3 -> cols 0..2 centered nicely)
    const bandStart = gx0 + 1;
    const maxBandW = (cw * 3 + gapX * 2) - 2; // covers 3 cells cleanly (cols 0,1,2)
    const bandShift = cw + gapX; // center on cols 0..2 vs 1..3 -> wait cols 0..2 inside 4? Let's put 5 cols? 4 cols + 3 middle -> cols 0..2 or 3 cells total! Let's do 3 cols x 3 rows? Prompt says "中段の三マスを青い横帯がつなぐ" - 4 cols leaves room to see unselected cell too!
    const bx0 = gx0 + 0;
    const bw = Math.round(cw + prog * (maxBandW - cw + 2));
    const by0 = gy0 + (ch + gapY);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const sx = gx0 + c * (cw + gapX);
        const sy = gy0 + r * (ch + gapY);
        roundRect(sx, sy, cw, ch, 1, (x, y, lx, ly) => {
          px(x, y, ly >= ch - 1 || lx >= cw - 1 ? 4 : 3);
        });
      }
    }

    // Blue connecting strip across middle row (cols 0..2)
    if (bw > 0) {
      const startX = bx0 + 0;
      const endX = Math.min(gx0 + cw * 3 + gapX * 2 - 1, startX + bw - 1);
      roundRect(startX, by0 - 1, endX - startX + 1, ch + 2, 2, (x, y, lx, ly) => {
        let col = 10;
        if (ly === 0 || ly === 1) col = 11;
        else if (ly >= ch) col = 12;
        if (lx === 0 || x === endX) col = 12;
        px(x, y, col);
      });
      // Highlight start & end cell caps
      for (let c = 0; c < 3; c++) {
        const sx = gx0 + c * (cw + gapX);
        if (sx + 2 <= endX) {
          for (let y = by0 + 1; y < by0 + ch - 1; y++) {
            for (let x = sx + 2; x < Math.min(endX - 1, sx + cw - 2); x++) {
              px(x, y, y === by0 + 1 ? 13 : 11);
            }
          }
        }
      }
      // Travelling bright shine on full hold
      if (t >= 18 && t < 30) {
        const shineX = startX + ((t - 18) * 3) % Math.max(1, endX - startX);
        for (let y = by0; y < by0 + ch; y++) {
          if (shineX >= startX && shineX <= endX) px(shineX, y, 13);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return date_range_picker_16bit;
},
function(){
const responsive_view_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 26, 44],      // 1 outline
    [76, 86, 114],     // 2 chassis dark
    [116, 128, 158],   // 3 chassis mid
    [164, 178, 208],   // 4 chassis light bevel
    [32, 42, 68],      // 5 screen deep navy
    [234, 242, 252],   // 6 screen pale surface
    [78, 164, 244],    // 7 band normal blue
    [138, 214, 255],   // 8 band active lit cyan
    [224, 248, 255],   // 9 band peak flash white-cyan
    [42, 112, 204],    // 10 band shade
    [194, 208, 232],   // 11 secondary UI bar
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = x < x0 + r ? x0 + r - x : x >= x0 + w - r ? x - (x0 + w - r - 1) : 0;
        const dy = y < y0 + r ? y0 + r - y : y >= y0 + h - r ? y - (y0 + h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) fn(x, y, x - x0, y - y0);
      }
    }
  }

  function bandColor(idx, activeIdx, glow) {
    if (idx === activeIdx) return glow ? 9 : 8;
    return 7;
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Sync wave highlights bands 0, 1, 2 top-to-bottom simultaneously on both screens
    const step = Math.floor(t / 12); // 0, 1, 2, 3 (3 = pause)
    const active = step < 3 ? step : -1;
    const peak = (t % 12) >= 2 && (t % 12) <= 6;

    // 1) PC Monitor stand neck & wide foot behind
    for (let y = 41; y <= 48; y++) {
      for (let x = 22; x <= 29; x++) {
        px(x, y, x < 24 ? 4 : x > 27 ? 2 : 3);
      }
    }
    roundRect(14, 48, 24, 5, 2, (x, y, lx, ly) => {
      px(x, y, ly <= 1 ? 4 : ly === 4 ? 2 : 3);
    });

    // 2) PC Monitor frame (rear-left)
    const mx = 6, my = 10, mw = 40, mh = 32;
    roundRect(mx, my, mw, mh, 3, (x, y, lx, ly) => {
      let c = 3;
      if (ly <= 1 || lx <= 1) c = 4;
      else if (ly >= mh - 3 || lx >= mw - 2) c = 2;
      px(x, y, c);
    });
    // Monitor screen
    for (let y = my + 3; y < my + mh - 5; y++) {
      for (let x = mx + 3; x < mx + mw - 3; x++) {
        px(x, y, y === my + 3 || x === mx + 3 ? 11 : 6);
      }
    }
    // 3 horizontal synced bands on PC monitor
    // Band 0: header bar
    const c0 = bandColor(0, active, peak);
    for (let y = my + 5; y <= my + 9; y++) {
      for (let x = mx + 5; x <= mx + mw - 6; x++) {
        px(x, y, y === my + 9 && active !== 0 ? 10 : c0);
      }
    }
    // Band 1: hero panel + side block
    const c1 = bandColor(1, active, peak);
    for (let y = my + 12; y <= my + 18; y++) {
      for (let x = mx + 5; x <= mx + 23; x++) {
        px(x, y, y === my + 18 && active !== 1 ? 10 : c1);
      }
      for (let x = mx + 26; x <= mx + mw - 6; x++) {
        px(x, y, y === my + 18 && active !== 1 ? 10 : (active === 1 ? c1 : 11));
      }
    }
    // Band 2: footer strip
    const c2 = bandColor(2, active, peak);
    for (let y = my + 21; y <= my + 24; y++) {
      for (let x = mx + 5; x <= mx + mw - 6; x++) {
        px(x, y, y === my + 24 && active !== 2 ? 10 : c2);
      }
    }
    // Monitor bottom power LED dot
    px(mx + mw / 2, my + mh - 3, active >= 0 ? 8 : 4);

    // 3) Smartphone overlapping front-right
    const px0 = 36, py0 = 20, pw = 21, ph = 35;
    roundRect(px0, py0, pw, ph, 4, (x, y, lx, ly) => {
      let c = 2;
      if (lx <= 1 || ly <= 1) c = 4;
      else if (lx >= pw - 2 || ly >= ph - 2) c = 5;
      else if (lx === 2) c = 3;
      px(x, y, c);
    });
    // Crisp dark border between overlapping monitor & phone
    for (let y = py0; y < py0 + ph; y++) {
      px(px0 - 1, y, 1);
    }
    for (let x = px0; x < px0 + pw; x++) {
      px(x, py0 - 1, 1);
    }
    // Phone screen
    roundRect(px0 + 2, py0 + 4, pw - 4, ph - 9, 1, (x, y) => {
      px(x, y, 6);
    });
    // Tiny speaker bar & home indicator
    for (let x = px0 + 8; x <= px0 + 12; x++) px(x, py0 + 2, 5);
    for (let x = px0 + 7; x <= px0 + 13; x++) px(x, py0 + ph - 3, 4);

    // 3 matching synced light-blue bands inside phone screen
    for (let y = py0 + 6; y <= py0 + 10; y++) {
      for (let x = px0 + 4; x <= px0 + pw - 5; x++) {
        px(x, y, y === py0 + 10 && active !== 0 ? 10 : c0);
      }
    }
    for (let y = py0 + 13; y <= py0 + 20; y++) {
      for (let x = px0 + 4; x <= px0 + pw - 5; x++) {
        px(x, y, y === py0 + 20 && active !== 1 ? 10 : c1);
      }
    }
    for (let y = py0 + 23; y <= py0 + 27; y++) {
      for (let x = px0 + 4; x <= px0 + pw - 5; x++) {
        px(x, y, y === py0 + 27 && active !== 2 ? 10 : c2);
      }
    }

    // Subtle sync glint corner pixel on both active bands
    if (active >= 0 && peak) {
      const pyBand = py0 + 6 + active * 8;
      px(px0 + 5, pyBand, 6);
      px(mx + 6, my + 5 + active * 8, 6);
    }

    flush();
    return canvas;
  };
})();
return responsive_view_16bit;
},
function(){
const radar_chart_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 40, 62],      // 1 outline
    [232, 238, 248],   // 2 inner pale bg
    [176, 188, 208],   // 3 spiderweb grid line
    [136, 152, 180],   // 4 outer pentagon rim
    [82, 178, 246],    // 5 translucent-look blue fill A
    [142, 212, 255],   // 6 translucent-look blue fill B (dither)
    [28, 114, 224],    // 7 data polygon border vivid blue
    [214, 244, 255],   // 8 vertex white-cyan glint
    [116, 198, 252],   // 9 data highlight band
    [24, 78, 176],     // 10 node deep rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sx * 0 + sy; }
    }
  }

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pentPts(cx, cy, rs) {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      pts.push([Math.round(cx + Math.cos(a) * rs[i]), Math.round(cy + Math.sin(a) * rs[i])]);
    }
    return pts;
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
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swell = Math.sin(ph) * 0.5 + 0.5;
    grid.fill(0);

    const cx = 32, cy = 34, R = 25;
    const outer = pentPts(cx, cy, [R, R, R, R, R]);

    // Solid pale pentagon chart backing
    for (let y = 6; y <= 58; y++) {
      for (let x = 6; x <= 58; x++) {
        if (inPoly(x, y, outer)) px(x, y, 2);
      }
    }

    // Spiderweb concentric rings & radial spokes
    for (const frac of [0.35, 0.68, 1.0]) {
      const rp = pentPts(cx, cy, [R * frac, R * frac, R * frac, R * frac, R * frac]);
      const col = frac === 1.0 ? 4 : 3;
      for (let i = 0; i < 5; i++) {
        const a = rp[i], b = rp[(i + 1) % 5];
        line(a[0], a[1], b[0], b[1], col);
      }
    }
    for (let i = 0; i < 5; i++) {
      line(cx, cy, outer[i][0], outer[i][1], 3);
      // Small outer axis anchor dots
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1) px(outer[i][0] + dx, outer[i][1] + dy, 4);
        }
      }
    }

    // Animated translucent-look vivid light-blue data polygon
    const baseR = [0.58, 0.52, 0.44, 0.62, 0.48];
    const peakR = [0.88, 0.78, 0.68, 0.84, 0.74];
    const curR = baseR.map((b, i) => (b + (peakR[i] - b) * swell) * R);
    const dp = pentPts(cx, cy, curR);

    for (let y = 6; y <= 58; y++) {
      for (let x = 6; x <= 58; x++) {
        if (!inPoly(x, y, dp)) continue;
        const idx = y * S + x;
        const wasGrid = grid[idx] === 3 || grid[idx] === 4;
        if (wasGrid) {
          px(x, y, 7); // web line peeks darkly through blue translucent fill!
        } else if (swell > 0.65 && ((x + y) & 3) === 0) {
          px(x, y, 8);
        } else {
          px(x, y, ((x + y) & 1) === 0 ? 5 : 6);
        }
      }
    }

    // Crisp vivid blue polygon outline border
    for (let i = 0; i < 5; i++) {
      const a = dp[i], b = dp[(i + 1) % 5];
      line(a[0], a[1], b[0], b[1], 7);
    }

    // Bright vertex dots on data polygon corners
    for (let i = 0; i < 5; i++) {
      const [vx, vy] = dp[i];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.2) px(vx + dx, vy + dy, d < 1.1 ? 8 : dx < 0 && dy < 0 ? 9 : 10);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return radar_chart_16bit;
},
function(){
const sparkline_trend_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [12, 46, 36],      // 1 dark forest outline
    [14, 128, 86],     // 2 emerald deep shade
    [22, 188, 122],    // 3 emerald vivid main
    [98, 238, 174],    // 4 mint highlight
    [194, 255, 224],   // 5 pale mint glow
    [255, 255, 255],   // 6 pure white pulse / glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  // Rising wavy sparkline polyline nodes (no frame/axes!)
  const pts = [
    [10, 47],
    [20, 35],
    [28, 41],
    [38, 26],
    [44, 30],
    [51, 18],
  ];

  // Sample dense points along polyline for smooth travelling white light dot
  const pathPts = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.round(len));
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      pathPts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]);
    }
  }
  pathPts.push(pts[pts.length - 1]);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function drawDisc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.3) {
          let col = c;
          if (dy < 0 && c === 3) col = 4;
          else if (dy > 1 && c === 3) col = 2;
          px(cx + dx, cy + dy, col);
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
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    fx.fill(0);

    // Draw bold 16bit emerald line with crisp top/bottom bevel shading
    for (let i = 0; i < pathPts.length; i++) {
      const [x, y] = pathPts[i];
      drawDisc(Math.round(x), Math.round(y), 2.5, 3);
    }
    // Crisp top highlight ridge along upper edge
    for (let i = 0; i < pathPts.length; i++) {
      const [x, y] = pathPts[i];
      px(Math.round(x), Math.round(y) - 1, 4);
      px(Math.round(x), Math.round(y) + 2, 2);
    }

    // Round plump starting cap & glowing end tip node
    drawDisc(pts[0][0], pts[0][1], 3.2, 3);
    px(pts[0][0] - 1, pts[0][1] - 1, 5);

    const endX = pts[pts.length - 1][0], endY = pts[pts.length - 1][1];
    // Travel phase: 0..31 comet runs left->right, 32..47 tip twinkles
    const isHit = t >= 31 && t <= 42;
    const tipR = isHit && (t % 4 < 2) ? 5.2 : 4.4;
    drawDisc(endX, endY, tipR, 3);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) {
          px(endX + dx, endY + dy, dx < 0 && dy < 0 ? 6 : 4);
        }
      }
    }

    if (t < 32) {
      const idx = Math.min(pathPts.length - 1, Math.floor((t / 31) * (pathPts.length - 1)));
      // Luminous tail behind white spark dot
      for (let k = 8; k >= 1; k--) {
        const ti = idx - k * 2;
        if (ti < 0) continue;
        const [tx, ty] = pathPts[ti];
        const col = k < 4 ? 5 : 4;
        px(Math.round(tx), Math.round(ty), col);
        px(Math.round(tx), Math.round(ty) - 1, col);
      }
      const [sx, sy] = pathPts[idx];
      const rx = Math.round(sx), ry = Math.round(sy);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) {
            px(rx + dx, ry + dy, Math.abs(dx) + Math.abs(dy) <= 1 ? 6 : 5);
          }
        }
      }
    }

    // Crisp 4-point white-mint twinkle sparkle at the tip node
    if (isHit) {
      const reach = t >= 33 && t <= 38 ? 6 : 4;
      for (let d = 5; d <= reach + 2; d++) {
        fpx(endX, endY - d, d === 5 ? 6 : 5);
        fpx(endX, endY + d, d === 5 ? 6 : 5);
        fpx(endX - d, endY, d === 5 ? 6 : 5);
        fpx(endX + d, endY, d === 5 ? 6 : 5);
      }
      fpx(endX - 5, endY - 5, 5);
      fpx(endX + 5, endY - 5, 5);
      fpx(endX - 5, endY + 5, 5);
      fpx(endX + 5, endY + 5, 5);
    }

    flush();
    return canvas;
  };
})();
return sparkline_trend_16bit;
},
function(){
const changelog_spark_16bit = (() => {
  const S = 64, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 32, 54],      // 1 outline
    [255, 255, 255],   // 2 white memo / glint
    [224, 232, 246],   // 3 memo shade bevel
    [186, 198, 222],   // 4 memo stack edge
    [32, 112, 228],    // 5 blue bar main
    [106, 192, 255],   // 6 blue bar lit / star mid
    [20, 74, 174],     // 7 blue bar deep shade
    [66, 196, 255],    // 8 cyan star bright
    [194, 244, 255],   // 9 cyan glow highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function roundRect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const dx = x < x0 + r ? x0 + r - x : x >= x0 + w - r ? x - (x0 + w - r - 1) : 0;
        const dy = y < y0 + r ? y0 + r - y : y >= y0 + h - r ? y - (y0 + h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) fn(x, y, x - x0, y - y0);
      }
    }
  }

  function drawStar(cx, cy, rad, bright) {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const adx = Math.abs(dx), ady = Math.abs(dy);
        const inside = (adx <= 1.2 && ady <= rad) ||
                       (ady <= 1.2 && adx <= rad) ||
                       (adx + ady <= rad * 0.62);
        if (!inside) continue;
        let c = bright ? 9 : 8;
        if (adx <= 1 && ady <= 1) c = 2;
        else if (dx > 0 && dy > 0 && !bright) c = 6;
        else if (dx < 0 && dy < 0 && bright) c = 2;
        px(cx + dx, cy + dy, c);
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
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    fx.fill(0);

    // Subtle back page offset shadow
    roundRect(12, 16, 36, 40, 4, (x, y) => px(x, y, 4));
    // Main white rounded memo sheet
    const x0 = 9, y0 = 13, w = 38, h = 42;
    roundRect(x0, y0, w, h, 4, (x, y, lx, ly) => {
      let c = 2;
      if (lx >= w - 3 || ly >= h - 3) c = 3;
      if (ly === h - 2 || lx === w - 2) c = 4;
      px(x, y, c);
    });
    // Subtle light blue top header stripe
    for (let x = x0 + 4; x < x0 + w - 12; x++) {
      px(x, y0 + 5, 3);
      px(x, y0 + 6, 4);
    }

    // Star sparkles 0..15, then bars light up 10..38 sequentially
    const starBright = t >= 2 && t <= 14;
    const starRad = starBright && (t >= 4 && t <= 10) ? 9 : 7;

    // 3 short blue horizontal bars with round leading dots (no text)
    const barLens = [24, 20, 16];
    for (let i = 0; i < 3; i++) {
      const by = y0 + 13 + i * 9;
      const startLit = 10 + i * 7;
      const lit = t >= startLit && t < startLit + 10;
      const peak = t >= startLit + 1 && t <= startLit + 5;
      const bx0 = x0 + 6;

      // Bullet square/circle
      roundRect(bx0, by, 4, 4, 1, (x, y) => {
        px(x, y, peak ? 9 : lit ? 8 : 5);
      });
      // Short blue bar
      roundRect(bx0 + 6, by, barLens[i] - 4, 4, 1, (x, y, lx, ly) => {
        let c = 5;
        if (lit) c = peak ? 9 : 6;
        else if (ly === 0) c = 6;
        else if (ly === 3) c = 7;
        px(x, y, c);
      });
      if (peak) {
        px(bx0 + 1, by + 1, 2);
        px(bx0 + 8, by + 1, 2);
      }
    }

    // Vivid light-blue 4-point star perched on upper-right corner
    drawStar(46, 15, starRad, starBright);

    // Extra tiny sparkle ticks when star gleams
    if (starBright) {
      fpx(38, 7, 9);
      fpx(54, 7, 9);
      fpx(54, 23, 8);
      if (t >= 5 && t <= 11) {
        fpx(46, 4, 2);
        fpx(57, 15, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return changelog_spark_16bit;
}
]);
