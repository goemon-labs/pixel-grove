window.pixelBatch("3391-16bit",[
function(){
const dungeonlever_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 32],      // 1 outline
    [56, 60, 74],      // 2 stone dark shadow
    [94, 98, 114],     // 3 stone mid
    [138, 144, 160],   // 4 stone highlight
    [184, 190, 206],   // 5 stone crisp rim
    [34, 78, 42],      // 6 moss dark green
    [66, 134, 58],     // 7 moss mid green
    [118, 186, 88],    // 8 moss light green
    [122, 20, 32],     // 9 red gem dark
    [214, 42, 54],     // 10 red gem mid
    [255, 116, 118],   // 11 red gem bright
    [22, 98, 54],      // 12 green gem dark
    [46, 186, 92],     // 13 green gem mid
    [126, 244, 152],   // 14 green gem glow
    [255, 255, 250],   // 15 pure specular glint
    [38, 38, 48],      // 16 recessed socket shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function drawGem(cx, cy, r, pressed, isRed, glow) {
    // Recessed bezel ring
    for (let dy = -r - 2; dy <= r + 3; dy++) {
      for (let dx = -r - 2; dx <= r + 2; dx++) {
        if (Math.hypot(dx, dy) <= r + 2.2) px(cx + dx, cy + dy, dy > 2 ? 16 : 2);
      }
    }
    const gy = cy + (pressed ? 1 : -2);
    // Dome side skirt when popped up
    if (!pressed) {
      for (let dy = 0; dy <= r + 1; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy - 1) <= r) px(cx + dx, gy + dy + 2, isRed ? 9 : 12);
        }
      }
    }
    // Round jewel dome
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c;
        if (isRed) {
          c = (glow && d < r * 0.55) ? 11 : dy < -1 && dx < 2 ? 11 : dy > 3 || dx > 3 ? 9 : 10;
        } else {
          c = (glow && d < r * 0.6) ? 14 : dy < -1 && dx < 2 ? 14 : dy > 3 || dx > 3 ? 12 : 13;
        }
        px(cx + dx, gy + dy, c);
      }
    }
    // White jewel highlight glint
    px(cx - 2, gy - 2, 15);
    px(cx - 3, gy - 1, glow ? 15 : (isRed ? 11 : 14));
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
    // Red sinks down as green pops up glowing, then smoothly returns!
    const switchPhase = (t >= 8 && t < 30) ? Math.sin(((t - 8) / 22) * Math.PI) : 0;
    const redDown = switchPhase > 0.35;
    const greenUp = switchPhase > 0.35;
    grid.fill(0);

    // Thick beveled mossy ancient stone switch tablet! (3/4 oblique front block)
    for (let y = 18; y <= 58; y++) {
      for (let x = 11; x <= 63; x++) {
        // Chamfered corners
        const cxDist = Math.abs(x - 37), cyDist = Math.abs(y - 38);
        if (cxDist + cyDist > 42) continue;
        const isFrontLip = (y >= 50);
        const isTopBevel = (y <= 22 || x <= 14);
        let c = isFrontLip ? 2 : isTopBevel ? 4 : 3;
        if (y === 18 || y === 19) c = 5;
        if (y === 49) c = 1; // front thickness edge crease
        // Cracks & ancient weathered stone texture
        if ((x === 37 && y > 22 && y < 48) || (x === 38 && y > 32 && y < 42)) c = 2;
        if (x === 19 && y > 36 && y < 44) c = 2;
        if ((x * 3 + y * 5) % 23 === 0 && !isFrontLip) c = 4;
        if ((x * 2 + y * 7) % 19 === 0 && !isFrontLip) c = 2;
        px(x, y, c);
      }
    }

    // Lush mossy vine tufts draped across stone corners!
    const mossSpots = [[14, 21, 5], [19, 19, 4], [55, 21, 4], [58, 25, 3], [15, 49, 4], [52, 50, 4], [32, 19, 3]];
    for (const [mx, my, mr] of mossSpots) {
      for (let dy = -mr; dy <= mr; dy++) {
        for (let dx = -mr; dx <= mr; dx++) {
          if (Math.hypot(dx, dy) <= mr - ((dx + dy) & 1) * 0.4) {
            px(mx + dx, my + dy, dy < -1 ? 8 : dy > 1 ? 6 : 7);
          }
        }
      }
    }

    // Two round jewel switch buttons side by side: Red (left) & Green (right)
    drawGem(26, 35, 7, redDown, true, !redDown);
    drawGem(48, 35, 7, !greenUp, false, greenUp);

    // Subtle glowing green sparkle ring when activated!
    if (greenUp && switchPhase > 0.6) {
      px(48, 22, 15); px(48, 21, 14);
      px(39, 31, 14); px(57, 31, 14);
    }

    flush();
    return canvas;
  };
})();
return dungeonlever_16bit;
},
function(){
const trapwarning_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 12, 18],      // 1 deep outline
    [118, 18, 28],     // 2 crimson frame dark
    [196, 34, 44],     // 3 vivid red frame mid
    [248, 78, 72],     // 4 bright warning red
    [255, 198, 188],   // 5 pulse flash white-pink
    [38, 16, 26],      // 6 dark trap void bg
    [146, 156, 182],   // 7 sharp fang iron shadow
    [214, 224, 242],   // 8 fang mid white-silver
    [255, 255, 255],   // 9 pure sharp glint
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
    // Double strong warning pulse!
    const pulse = (t >= 2 && t <= 7) || (t >= 16 && t <= 21);
    const pulseExpand = pulse ? 1 : 0;
    // Jaws snap shut swiftly then reopen!
    let bite = 0;
    if (t >= 10 && t < 18) bite = Math.sin(((t - 10) / 8) * Math.PI);
    const fangShift = Math.round(bite * 5.0);
    grid.fill(0);

    const cx = 37, cy = 37;
    const outerR = 27 + pulseExpand;
    const innerR = 19;

    // Vivid red diamond warning frame!
    for (let dy = -outerR; dy <= outerR; dy++) {
      for (let dx = -outerR; dx <= outerR; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > outerR) continue;
        if (man >= innerR) {
          let c;
          if (man === innerR) c = 1;
          else if (pulse) c = (dy < 2 || man > outerR - 2) ? 5 : 4;
          else c = (dy < -4 && dx < 10) ? 4 : (dy > 8 || dx > 10) ? 2 : 3;
          px(cx + dx, cy + dy, c);
        } else {
          px(cx + dx, cy + dy, 6);
        }
      }
    }

    // Three sharp iron bear-trap fangs snapping shut from bottom & top!
    const cols = [-8, 0, 8];
    for (let i = 0; i < 3; i++) {
      const fx = cx + cols[i];
      // Lower 3 sharp fangs pointing up
      const botBase = cy + 12 - fangShift;
      const toothH = (i === 1) ? 10 : 8;
      for (let r = 0; r <= toothH; r++) {
        const hw = Math.round((1 - r / toothH) * 3.0);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(cx - (fx + dx)) + Math.abs(cy - (botBase - r)) >= innerR) continue;
          px(fx + dx, botBase - r, dx < 0 ? 9 : dx === 0 ? 8 : 7);
        }
      }
      // Upper 3 sharp jaws pointing down (slightly shorter)
      const topBase = cy - 11 + fangShift;
      const topH = (i === 1) ? 7 : 6;
      for (let r = 0; r <= topH; r++) {
        const hw = Math.round((1 - r / topH) * 2.5);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(cx - (fx + dx)) + Math.abs(cy - (topBase + r)) >= innerR) continue;
          px(fx + dx, topBase + r, dx < 0 ? 8 : 7);
        }
      }
    }

    // Crisp metallic jaw base bar
    for (let dx = -11; dx <= 11; dx++) {
      if (Math.abs(dx) + Math.abs(12 - fangShift) < innerR) px(cx + dx, cy + 12 - fangShift, 7);
      if (Math.abs(dx) + Math.abs(-11 + fangShift) < innerR) px(cx + dx, cy - 11 + fangShift, 7);
    }

    // Snap spark lines when jaws clamp shut!
    if (bite > 0.7) {
      px(cx - 4, cy, 9); px(cx + 4, cy, 9); px(cx, cy - 1, 5);
    }

    flush();
    return canvas;
  };
})();
return trapwarning_16bit;
},
function(){
const lockpickicon_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 22],      // 1 outline
    [118, 74, 18],     // 2 brass shadow
    [194, 138, 34],    // 3 brass mid
    [244, 196, 66],    // 4 brass bright
    [255, 240, 148],   // 5 brass highlight
    [24, 18, 28],      // 6 deep keyhole recess
    [98, 108, 138],    // 7 silver pick shadow
    [172, 184, 214],   // 8 silver pick mid
    [234, 242, 255],   // 9 silver pick bright
    [255, 255, 255],   // 10 pure white unlock flash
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
    // Needle probes left/right gently, locks center & flashes white!
    let ang = 0;
    let flash = false;
    if (t < 18) ang = Math.sin((t / 18) * Math.PI * 2) * 0.42;
    else if (t < 28) { ang = 0; flash = (t >= 20 && t <= 26); }
    else ang = Math.sin(((t - 28) / 20) * Math.PI) * -0.28;
    grid.fill(0);

    const cx = 37, cy = 37;
    // Thick circular brass lock escutcheon cylinder!
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 25.8) continue;
        let c;
        if (d > 21.0) {
          c = flash ? 10 : (dy < -5 && dx < 8 ? 5 : dy > 8 || dx > 10 ? 2 : 3);
        } else if (d > 18.0) {
          c = (dy < 0 && dx < 0) ? 2 : 4; // recessed chamfer ring
        } else {
          c = (dy < -6 && dx < 6) ? 4 : dy > 8 || dx > 8 ? 2 : 3;
          // 4 brass screws around lock plate
          if (Math.abs(Math.abs(dx) - 12) <= 1.5 && Math.abs(Math.abs(dy) - 12) <= 1.5) {
            c = (Math.abs(dx) === 12 && Math.abs(dy) === 12) ? 1 : 5;
          }
        }
        px(cx + dx, cy + dy, c);
      }
    }

    // Classic dark keyhole slot in center!
    for (let dy = -12; dy <= 14; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const topCircle = Math.hypot(dx, dy + 4) <= 6.2;
        const botSlot = (dy >= 0 && dy <= 13 && Math.abs(dx) <= 2.6 + dy * 0.14);
        if (topCircle || botSlot) {
          px(cx + dx, cy + dy, flash ? 10 : 6);
        }
      }
    }

    // Slender silver lockpick needle probing & locking into keyhole center!
    const pxTip = cx;
    const pyTip = cy - 4;
    const len = 26;
    const hx = pxTip + Math.sin(ang) * len;
    const hy = pyTip + Math.cos(ang) * len;
    // Slight curved tension pick wire & handle ring
    seg(pxTip, pyTip, hx, hy, 1.5, (dx, dy) => dx < 0 ? 9 : 7);
    // Tiny silver hook at tip
    px(pxTip - 2, pyTip - 1, 9); px(pxTip - 1, pyTip - 2, 10);
    // Flat grip loop at lower end of lockpick
    seg(hx - Math.sin(ang) * 4, hy - Math.cos(ang) * 4, hx, hy, 2.8, (dx, dy) => dy < 0 ? 9 : 7);

    // Dazzling white sweet-spot cross flare when pick aligns!
    if (flash) {
      const fLen = (t === 23) ? 9 : 6;
      for (let d = -fLen; d <= fLen; d++) {
        px(cx + d, cy - 4, Math.abs(d) <= 2 ? 10 : 5);
        px(cx, cy - 4 + d, Math.abs(d) <= 2 ? 10 : 5);
      }
    }

    flush();
    return canvas;
  };
})();
return lockpickicon_16bit;
},
function(){
const taunticon_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 10, 16],      // 1 deep crimson outline
    [118, 14, 28],     // 2 dark blood red
    [194, 28, 44],     // 3 vivid crimson mid
    [248, 66, 62],     // 4 bright taunt red
    [255, 164, 144],   // 5 hot rim highlight
    [255, 255, 240],   // 6 fierce white eye flash
    [255, 224, 68],    // 7 sharp yellow-gold iris glare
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
    // 4 arrows lunge sharply inward toward center eye & pulse!
    const lunge = Math.pow(Math.sin((t % 24) / 24 * Math.PI), 0.7) * 5.0;
    const glare = (t % 24 >= 8 && t % 24 <= 15);
    grid.fill(0);

    const cx = 37, cy = 37;
    // Central dark crimson circular anger emblem backdrop!
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 16) continue;
        let c = d > 13 ? (glare ? 5 : 4) : d > 11 ? 3 : 2;
        px(cx + dx, cy + dy, c);
      }
    }

    // Fierce stylized crimson angry eye crest inside center!
    for (let dx = -11; dx <= 11; dx++) {
      const adx = Math.abs(dx);
      const topH = Math.max(0, 5.5 - adx * 0.45);
      // furious slanted upper brow cut!
      const slant = adx < 7 ? (7 - adx) * 0.4 : 0;
      const botH = Math.max(0, 6.2 - adx * 0.56);
      for (let dy = -Math.ceil(topH - slant * 0.3); dy <= Math.ceil(botH); dy++) {
        if (Math.abs(dx) === 11 && dy !== 0) continue;
        let c = (Math.hypot(dx, dy) < 4.4) ? (glare ? 6 : 7) : 4;
        if (Math.abs(dx) <= 1 && Math.abs(dy) <= 3) c = 1; // vertical slit pupil!
        if (dy < -1 && Math.abs(dx) > 4) c = 2;
        px(cx + dx, cy + dy + 1, c);
      }
    }
    // Sharp white anger gleam above eye slit
    if (glare) { px(cx - 2, cy - 1, 6); px(cx + 2, cy - 1, 6); }

    // Four bold inward-pointing crimson aggro arrows thrusting from the 4 corners!
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const dist = 25 - lunge;
        const tipX = cx + sx * (dist - 10);
        const tipY = cy + sy * (dist - 10);
        const tailX = cx + sx * dist;
        const tailY = cy + sy * dist;
        // Shaft
        seg(tailX, tailY, tipX + sx * 3, tipY + sy * 3, 2.2, (dx, dy) => dy < 0 ? 4 : 2);
        // Arrowhead pointing sharply inward toward eye!
        for (let k = 0; k <= 7; k++) {
          const pxBase = tipX + sx * k;
          const pyBase = tipY + sy * k;
          const spread = k * 0.85;
          for (let w = -Math.ceil(spread); w <= Math.ceil(spread); w++) {
            const ax = Math.round(pxBase - sy * w * 0.7);
            const ay = Math.round(pyBase + sx * w * 0.7);
            px(ax, ay, glare ? 5 : (k < 3 ? 5 : w < 0 ? 4 : 3));
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return taunticon_16bit;
},
function(){
const aggroeye_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 12, 18],      // 1 deep outline
    [138, 18, 28],     // 2 alert red dark
    [214, 38, 46],     // 3 alert red mid
    [252, 92, 74],     // 4 bright crimson flare
    [194, 122, 18],    // 5 yellow sclera dark
    [248, 198, 44],    // 6 glowing yellow eye
    [255, 240, 128],   // 7 bright yellow sheen
    [255, 255, 250],   // 8 pure white highlight
    [54, 42, 62],      // 9 heavy eyelid dark
    [98, 82, 110],     // 10 eyelid rim light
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
    // Snaps wide open turning alert crimson, pupil shrinks, 4 red alert lines burst out!
    const alert = (t >= 10 && t < 30);
    const openFrac = t < 8 ? 0.45 : t < 11 ? 0.45 + ((t - 8) / 3) * 0.55 : t < 30 ? 1.0 : Math.max(0.45, 1.0 - (t - 30) / 8 * 0.55);
    const pupilW = alert ? 1.8 : 4.2;
    grid.fill(0);

    const cx = 37, cy = 38;
    const eyeHW = 23;
    const eyeHH = Math.round(6 + openFrac * 11);

    // Outer heavy almond eye lid framing!
    for (let dx = -eyeHW - 2; dx <= eyeHW + 2; dx++) {
      const u = dx / (eyeHW + 2);
      if (Math.abs(u) > 1) continue;
      const h = (1 - u * u) * (eyeHH + 3.5);
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        px(cx + dx, cy + dy, dy < -h + 2.5 ? 10 : 9);
      }
    }

    // Glowing sharp monitoring eye sclera shifting yellow -> alert crimson!
    for (let dx = -eyeHW; dx <= eyeHW; dx++) {
      const u = dx / eyeHW;
      const h = (1 - u * u) * eyeHH;
      for (let dy = -Math.floor(h); dy <= Math.floor(h); dy++) {
        const dCenter = Math.hypot(dx, dy);
        let c;
        if (alert) {
          c = dCenter > 15 ? 2 : dy < -2 ? 4 : 3;
          // glowing red-yellow inner iris rim
          if (Math.hypot(dx, dy) < 8.5 && Math.hypot(dx, dy) >= 5.5) c = 7;
        } else {
          c = dy < -3 ? 7 : Math.abs(dy) > h - 2.2 ? 5 : 6;
        }
        px(cx + dx, cy + dy, c);
      }
    }

    // Sharp constricting iris & vertical slit pupil!
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > eyeHH - 1 || d > 8.5) continue;
        if (Math.abs(dx) <= pupilW && Math.abs(dy) <= (alert ? 8 : 6)) {
          px(cx + dx, cy + dy, 1);
        } else if (d < 8.5 && !alert) {
          px(cx + dx, cy + dy, dy < 0 ? 3 : 2);
        }
      }
    }
    // Fierce white catchlight glint on pupil
    px(cx - 2, cy - 3, 8);
    if (alert) { px(cx - 2, cy - 4, 8); px(cx - 3, cy - 3, 7); }

    // 4 short sharp red alert lines popping outward when spotted!
    if (alert) {
      const burst = Math.min(1, (t - 10) / 5);
      const d0 = 19 + Math.round(burst * 3);
      const d1 = d0 + 6;
      const dirs = [[-0.65, -0.8], [0, -1], [0.65, -0.8], [0.85, -0.45]];
      for (const [ux, uy] of dirs) {
        seg(cx + ux * d0, cy + uy * d0, cx + ux * d1, cy + uy * d1, 1.5, (dx, dy) => dy < 0 ? 4 : 3);
      }
    }

    flush();
    return canvas;
  };
})();
return aggroeye_16bit;
},
function(){
const charmstatus_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 14, 28],      // 1 deep berry outline
    [138, 36, 86],     // 2 pink frame dark
    [226, 94, 152],    // 3 pink frame mid
    [255, 168, 206],   // 4 pink frame bright
    [54, 18, 40],      // 5 inner dark plum backdrop
    [146, 18, 66],     // 6 deep heart magenta
    [228, 42, 108],    // 7 plump vivid pink heart
    [255, 120, 168],   // 8 heart highlight pink
    [255, 224, 240],   // 9 pure glossy heart glint
    [255, 244, 146],   // 10 twinkling gold-white star
    [255, 255, 255],   // 11 pure white sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function drawStar(sx, sy, big) {
    px(sx, sy, 11);
    px(sx - 1, sy, big ? 11 : 10); px(sx + 1, sy, big ? 11 : 10);
    px(sx, sy - 1, big ? 11 : 10); px(sx, sy + 1, big ? 11 : 10);
    if (big) {
      px(sx - 2, sy, 10); px(sx + 2, sy, 10);
      px(sx, sy - 2, 10); px(sx, sy + 2, 10);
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
    const hx = 37 + Math.round(Math.sin(ph * 2) * 2.0);
    const hy = 38 - Math.round(Math.sin(ph * 2) * 2.5);
    const starLBig = (t % 24 < 12);
    grid.fill(0);

    const cx = 37, cy = 37;
    // Soft plump circular pink frame!
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 26.8) continue;
        if (d >= 20.5) {
          let c = dy < -6 && dx < 8 ? 4 : dy > 10 || dx > 12 ? 2 : 3;
          if (d >= 20.5 && d < 22.0) c = 1;
          px(cx + dx, cy + dy, c);
        } else {
          px(cx + dx, cy + dy, 5);
        }
      }
    }

    // Plump glossy deep-pink heart floating diagonally upward inside frame!
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        // smooth plump heart equation
        const nx = dx / 11.2;
        const ny = -(dy - 1.5) / 10.6;
        const v = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
        if (v > 0.05) continue;
        let c = 7;
        if (ny > 0.15 && nx < 0.05) c = 8;
        if (ny < -0.35 || nx > 0.45) c = 6;
        px(hx + dx, hy + dy, c);
      }
    }
    // Cute glossy highlight cluster on upper-left heart lobe!
    px(hx - 6, hy - 5, 11); px(hx - 5, hy - 5, 9);
    px(hx - 7, hy - 4, 9); px(hx - 6, hy - 4, 11);
    px(hx - 7, hy - 3, 8);

    // Two tiny stars flanking heart alternating sparkle!
    drawStar(cx - 11, cy + 7, starLBig);
    drawStar(cx + 12, cy - 8, !starLBig);

    flush();
    return canvas;
  };
})();
return charmstatus_16bit;
},
function(){
const petrifystatus_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 20, 26],      // 1 deep slate outline
    [48, 52, 62],      // 2 dark stone shadow
    [82, 86, 98],      // 3 stone mid gray
    [126, 130, 142],   // 4 stone light gray
    [176, 180, 192],   // 5 stone pale rim highlight
    [224, 228, 238],   // 6 crisp pale crack glint
    [255, 255, 255],   // 7 sharp crack flash white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < S - 2 && iy >= 2 && iy < S - 2) grid[iy * S + ix] = c;
  }
  function crackPath(pts, maxSeg, bright) {
    for (let i = 0; i < Math.min(pts.length - 1, maxSeg); i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let s = 0; s <= st; s++) {
        const k = s / Math.max(1, st);
        const x = Math.round(x0 + (x1 - x0) * k);
        const y = Math.round(y0 + (y1 - y0) * k);
        px(x + 1, y, 1);
        px(x, y, bright ? 7 : 6);
        px(x - 1, y, 2);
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
    // Crack shoots bottom -> top swiftly, holds briefly, chip drops slightly & resets!
    let segs = 5;
    let bright = false;
    let chipDrop = 0;
    if (t < 8) { segs = 1; }
    else if (t < 20) {
      segs = 1 + Math.floor(((t - 8) / 12) * 5);
      bright = (t >= 14 && t <= 22);
    } else if (t < 34) {
      segs = 5;
      chipDrop = Math.round(Math.sin(((t - 20) / 14) * Math.PI) * 5.0);
    } else {
      segs = 2;
    }
    grid.fill(0);

    // Heavy dark-gray beveled stone square emblem (lower-right corner chipped away!)
    for (let y = 13; y <= 60; y++) {
      for (let x = 13; x <= 59; x++) {
        // Chamfer corners
        const cxD = Math.abs(x - 36), cyD = Math.abs(y - 36.5);
        if (cxD + cyD > 39) continue;
        // Missing lower-right corner notch where stone chip broke off!
        if (x > 46 && y > 47 && (x - 46) + (y - 47) > 9) continue;
        const border = (y <= 17 || y >= 56 || x <= 17 || x >= 55);
        let c;
        if (border) {
          c = (y <= 16 || x <= 16) ? 5 : (y >= 57 || x >= 56) ? 2 : 4;
          if (y === 17 || y === 55 || x === 17 || x === 54) c = 2;
        } else {
          // Chiseled recessed stone interior face with gritty pixel grain
          c = (x + y < 64) ? 4 : 3;
          if ((x * 3 + y * 5) % 17 === 0) c = 2;
          if ((x * 5 - y * 2) % 19 === 0) c = 5;
        }
        px(x, y, c);
      }
    }

    // Crisp upward shooting gray-white fracture crack!
    const mainPts = [
      [34, 55], [38, 46], [30, 38], [41, 29], [34, 21], [37, 15],
    ];
    crackPath(mainPts, segs, bright);
    if (segs >= 3) {
      crackPath([[30, 38], [21, 34], [18, 29]], 2, bright);
    }
    if (segs >= 4) {
      crackPath([[41, 29], [49, 25], [53, 21]], 2, bright);
    }

    // Chipped falling small stone pebble drifting downward at lower-right!
    const chX = 52;
    const chY = 53 + chipDrop;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) * 0.9 + Math.abs(dy) > 4.2) continue;
        px(chX + dx, chY + dy, dy < -1 ? 5 : dy > 1 ? 2 : 4);
      }
    }
    // Tiny secondary dust speck
    if (chipDrop > 1) { px(58, 52 + chipDrop, 5); px(49, 59 + chipDrop, 3); }

    flush();
    return canvas;
  };
})();
return petrifystatus_16bit;
},
function(){
const weakpoint_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 14, 20],      // 1 outline
    [134, 82, 18],     // 2 gold bracket dark
    [214, 158, 34],    // 3 gold bracket mid
    [252, 214, 72],    // 4 gold bracket bright
    [255, 248, 174],   // 5 gold highlight
    [118, 16, 30],     // 6 core ruby deep
    [206, 28, 48],     // 7 core crimson mid
    [255, 72, 78],     // 8 core crimson bright
    [255, 212, 214],   // 9 core blink pink-white
    [255, 255, 255],   // 10 pure white flash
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
    // Brackets squeeze inward toward center & open back out while red diamond blinks twice!
    const squeeze = Math.round((Math.sin((t / N) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) * 6.0);
    const blink = (t >= 10 && t <= 15) || (t >= 22 && t <= 27);
    grid.fill(0);

    const cx = 37, cy = 37;
    const dist = 26 - squeeze; // corner reach

    // Four crisp golden corner lock-on brackets!
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const cornerX = cx + sx * dist;
        const cornerY = cy + sy * dist;
        const armLen = 13;
        const thick = 4;
        // Horizontal arm
        for (let i = 0; i < armLen; i++) {
          for (let j = 0; j < thick; j++) {
            const x = cornerX - sx * i;
            const y = cornerY - sy * j;
            let c = (sy < 0 ? (j === 0 ? 5 : j === 1 ? 4 : 3) : (j === 0 ? 2 : 3));
            if (i === armLen - 1) c = 2;
            px(x, y, c);
          }
        }
        // Vertical arm
        for (let i = 0; i < armLen; i++) {
          for (let j = 0; j < thick; j++) {
            const x = cornerX - sx * j;
            const y = cornerY - sy * i;
            let c = (sx < 0 ? (j === 0 ? 5 : j === 1 ? 4 : 3) : (j === 0 ? 2 : 3));
            if (i === armLen - 1) c = 2;
            px(x, y, c);
          }
        }
        // Tiny inner corner lock pip
        px(cornerX - sx * 6, cornerY - sy * 6, blink ? 10 : 5);
      }
    }

    // Glowing sharp crimson diamond weak-point core blinking twice!
    const coreR = blink ? 13 : 11;
    for (let dy = -coreR; dy <= coreR; dy++) {
      for (let dx = -coreR; dx <= coreR; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > coreR) continue;
        let c;
        if (blink) {
          c = man < 4 ? 10 : man < 8 ? 9 : 8;
        } else {
          if (man < 4) c = (dx < 1 && dy < 1) ? 9 : 8;
          else if (dx < 0 && dy < 0) c = 8;
          else if (dx > 0 || dy > 2) c = 6;
          else c = 7;
        }
        px(cx + dx, cy + dy, c);
      }
    }
    // Crisp crosshair gleam needles touching core!
    for (let d = 1; d <= 4; d++) {
      px(cx, cy - coreR - d, blink ? 10 : 8);
      px(cx, cy + coreR + d, blink ? 10 : 6);
      px(cx - coreR - d, cy, blink ? 10 : 8);
      px(cx + coreR + d, cy, blink ? 10 : 6);
    }

    flush();
    return canvas;
  };
})();
return weakpoint_16bit;
},
function(){
const guildrank_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 14, 20],      // 1 deep outline
    [122, 74, 18],     // 2 laurel gold shadow
    [206, 148, 34],    // 3 gold mid
    [250, 208, 72],    // 4 gold bright
    [255, 246, 166],   // 5 gold highlight
    [106, 16, 28],     // 6 shield crimson dark
    [186, 30, 44],     // 7 shield crimson mid
    [244, 72, 72],     // 8 shield crimson bright
    [255, 198, 198],   // 9 shield sheen pink-white
    [138, 134, 152],   // 10 unlit star orb shadow
    [206, 210, 226],   // 11 unlit star orb mid
    [255, 255, 255],   // 12 lit white star flash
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
  function drawStarOrb(ox, oy, lit) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.8) continue;
        let c;
        if (lit) {
          c = d < 2.2 ? 12 : d < 3.6 ? 5 : 4;
        } else {
          c = d > 3.6 ? 2 : (dy < -1 && dx < 1 ? 11 : 10);
        }
        px(ox + dx, oy + dy, c);
      }
    }
    if (lit) {
      px(ox, oy - 6, 12); px(ox, oy + 6, 5);
      px(ox - 6, oy, 5); px(ox + 6, oy, 5);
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
    const sweep = -26 + ((t / N) * 80);
    // 3 star orbs light sequentially left -> right!
    const lit0 = (t >= 4 && t <= 36);
    const lit1 = (t >= 14 && t <= 36);
    const lit2 = (t >= 24 && t <= 36);
    grid.fill(0);

    const cx = 37;
    // Golden laurel wreath curving gracefully around both sides of shield!
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const a = 0.25 + i * 0.34;
        const bx = cx + side * (Math.sin(a) * 20 + 3);
        const by = 58 - Math.cos(a - 0.1) * 18 - i * 3.0;
        // Stem arc dot
        px(bx, by, 2);
        // Sculpted golden leaf extending outward & upward!
        const lx = bx + side * (6.2 - i * 0.2);
        const ly = by - 5.2;
        seg(bx, by, lx, ly, 2.3, (dx, dy, k) => dy < -0.5 || k > 0.65 ? 4 : dy > 1.2 ? 2 : 3);
        px(lx, ly, 5);
        // Inner tiny leaf pairing
        seg(bx, by, bx + side * 1.5, by - 4.0, 1.5, (dx, dy) => dy < 0 ? 4 : 2);
      }
    }
    // Tied laurel bow at base
    seg(cx - 5, 59, cx + 5, 59, 2.0, (dx, dy) => dy < 0 ? 4 : 2);

    // Central crimson adventurer guild shield!
    for (let y = 25; y <= 57; y++) {
      const k = (y - 25) / 32;
      let hw;
      if (k < 0.18) hw = 13 + (k / 0.18) * 3;
      else if (k < 0.56) hw = 16 - (k - 0.18) * 2;
      else hw = 15.2 * Math.pow(1 - (k - 0.56) / 0.44, 0.78);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        const bd = Math.min(hw - ax, y - 25, 57 - y);
        let c;
        if (bd < 3.0) {
          c = (x < cx && y < 44) ? 4 : (y > 47 || x > cx + 6) ? 2 : 3;
        } else {
          c = (x < cx) ? 7 : 6;
          if (y < 32 && x < cx) c = 8;
          // Diagonal sweeping sheen across red shield face!
          const ds = (x - cx) + (y - 40) - sweep + 16;
          if (Math.abs(ds) < 3.2) c = Math.abs(ds) < 1.2 ? 9 : 8;
        }
        px(x, y, c);
      }
    }

    // Minimal geometric golden chevron emblem inside shield (no text/numbers!)
    for (let dx = -8; dx <= 8; dx++) {
      const cyOff = 44 - Math.abs(dx) * 0.65;
      px(cx + dx, cyOff, 5);
      px(cx + dx, cyOff + 1, 4);
      px(cx + dx, cyOff + 2, 2);
      px(cx + dx, cyOff - 6, 4);
      px(cx + dx, cyOff - 5, 3);
    }

    // Three floating star orbs crowning top of crest, lighting left -> right!
    drawStarOrb(cx - 14, 19, lit0);
    drawStarOrb(cx, 15, lit1);
    drawStarOrb(cx + 14, 19, lit2);

    flush();
    return canvas;
  };
})();
return guildrank_16bit;
},
function(){
const fasttravel_16bit = (() => {
  const S = 74;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 26, 52],      // 1 deep indigo outline
    [22, 66, 146],     // 2 azure compass deep
    [44, 126, 224],    // 3 azure compass mid
    [108, 196, 255],   // 4 sky-blue compass bright
    [206, 240, 255],   // 5 frost sheen cyan
    [18, 42, 92],      // 6 inner night-sky disc
    [172, 184, 214],   // 7 white wing feather shadow
    [224, 232, 248],   // 8 white wing feather mid
    [255, 255, 255],   // 9 pure white wing/sparkle
    [250, 214, 92],    // 10 compass gold accent dot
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
    const rot = (t / N) * Math.PI * 2;
    // White wings flap gracefully ONCE per loop!
    const flap = (t >= 12 && t < 36) ? Math.sin(((t - 12) / 24) * Math.PI) * 5.0 : 0;
    grid.fill(0);

    const cx = 37, cy = 37;
    // Slowly rotating vivid azure compass-rose star ring!
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 26.2) continue;
        const a = Math.atan2(dy, dx) - rot;
        // 8-point compass star tips along outer ring!
        const star = Math.pow(Math.abs(Math.cos(a * 4)), 6) * 6.0;
        const inRing = (d <= 21.0 + star && d >= 16.5);
        if (inRing) {
          let c = dy < -4 && dx < 6 ? 4 : dy > 8 || dx > 10 ? 2 : 3;
          if (d > 21.5) c = (Math.sin(a * 4) > 0) ? 5 : 4;
          if (d < 17.5) c = 1;
          px(cx + dx, cy + dy, c);
        } else if (d < 16.5) {
          // Deep blue night-sky portal center with faint cross-lines
          const cross = (Math.abs(dx) === 0 || Math.abs(dy) === 0);
          px(cx + dx, cy + dy, cross ? 2 : 6);
        }
      }
    }

    // 4 rotating gold compass notch pips around ring!
    for (let i = 0; i < 4; i++) {
      const a = rot + i * (Math.PI / 2);
      const gx = cx + Math.cos(a) * 18.8;
      const gy = cy + Math.sin(a) * 18.8;
      px(gx, gy, 10); px(gx + 1, gy, 9);
    }

    // Graceful pure-white winged travel feather emblem overlapping compass!
    // Paired white wings flapping upward once cleanly
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bx = cx + side * 4;
        const by = cy + 2 + f * 2.2;
        const tx = cx + side * (22 - f * 3.0);
        const ty = cy - 9 + f * 5.2 - flap * (1 - f * 0.14);
        seg(bx, by, tx, ty, 2.7 - f * 0.35, (dx, dy, k) => {
          if (dy < -0.5) return k > 0.45 ? 9 : 8;
          return dy > 1.2 ? 7 : 8;
        });
      }
    }
    // Central diagonal white quill feather rising boldly across center!
    seg(cx - 3, cy + 12, cx + 4, cy - 13, 3.4, (dx, dy, k) => {
      if (k > 0.85) return 9;
      return dx < -0.4 ? 9 : dx > 1.6 ? 7 : 8;
    });
    // Crisp dark quill shaft spine down center of feather
    seg(cx - 4, cy + 14, cx + 2, cy - 9, 0.7, 3);
    // Tiny sparkle near top tip
    px(cx + 5, cy - 14, 9);
    if (flap > 2.5) { px(cx + 4, cy - 14, 5); px(cx + 6, cy - 14, 5); }

    flush();
    return canvas;
  };
})();
return fasttravel_16bit;
}
]);
