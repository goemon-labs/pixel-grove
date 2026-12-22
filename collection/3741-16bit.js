window.pixelBatch("3741-16bit",[
function(){
const juicer_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [136, 20, 32],    // 2 red body deep
    [206, 38, 52],    // 3 red body mid
    [244, 76, 78],    // 4 red body bright
    [255, 148, 138],  // 5 red specular
    [28, 30, 44],     // 6 black auger/trim deep
    [58, 64, 88],     // 7 black auger ridge
    [122, 184, 224],  // 8 clear drum shade
    [176, 224, 248],  // 9 clear drum glass
    [226, 246, 255],  // 10 glass reflection
    [214, 114, 22],   // 11 orange juice deep
    [250, 158, 36],   // 12 orange juice vivid
    [255, 226, 116],  // 13 juice bright hi
    [255, 255, 255],  // 14 pure specular white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Tall vivid red vertical slow-juicer body on left (x=15..36, y=14..61)
    // Rubber base plinth
    rect(14, 59, 25, 4, 6);
    for (let y = 16; y <= 59; y++) {
      const k = (y - 16) / 43;
      const xL = Math.round(15 + (y < 22 ? (22 - y) * 0.4 : 0));
      const xR = 37;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (x > xR - 4 || y > 55) c = 2;
        else if (x < xL + 4) c = 4;
        if (x === xL + 2 && y > 22 && y < 53) c = 5;
        if (y === 16) c = 5;
        setPx(x, y, c);
      }
    }
    // Red power switch on side
    rect(21, 47, 5, 5, 6);
    setPx(23, 49, 13);

    // Tall feed chute rising cleanly above top left-center
    rect(20, 7, 13, 10, 6);
    rect(21, 8, 10, 8, 7);
    rect(21, 7, 11, 2, 10);
    rect(22, 8, 2, 7, 14);

    // Clear horizontal side juicing drum projecting rightward (x=37..55, y=24..46)
    for (let y = 24; y <= 46; y++) {
      for (let x = 37; x <= 55; x++) {
        if (x === 55 && (y < 27 || y > 43)) continue;
        const inner = x >= 39 && x <= 53 && y >= 27 && y <= 42;
        let c = 9;
        if (y <= 25) c = 10;
        else if (y >= 44 || x === 55) c = 8;
        if (inner) {
          // Rotating helical black auger screw visible inside transparent drum!
          const spiral = Math.sin((x - 39) * 0.85 - (t / N) * Math.PI * 4);
          if (y >= 30 && y <= 38) {
            c = spiral > 0.35 ? 7 : spiral > -0.35 ? 6 : 9;
          } else if (y > 38) {
            c = 12; // pooled glowing orange juice at bottom of drum!
          }
          // Vertical glossy glass sheen streak
          if (x === 42 || x === 43) c = (y > 38) ? 13 : 10;
        }
        setPx(x, y, c);
      }
    }
    // End pulp exit chute on far right
    rect(55, 31, 6, 8, 6);
    rect(55, 31, 5, 2, 7);

    // Downward juice spout protruding under clear drum (x=42..48, y=45..52)
    rect(42, 45, 7, 6, 6);
    rect(43, 45, 5, 5, 7);
    rect(44, 50, 3, 2, 12);

    // Falling golden-orange juice droplet dropping cleanly down from spout and looping!
    const dropP = (t % 16) / 16;
    if (dropP < 0.78) {
      const dy = Math.round(dropP * dropP * 11);
      const dx = 45;
      const dropY = 52 + dy;
      if (dropY < 64) {
        setPx(dx, dropY - 1, 13);
        setPx(dx - 1, dropY, 12);
        setPx(dx, dropY, 12);
        setPx(dx + 1, dropY, 11);
        setPx(dx, dropY + 1, 11);
        setPx(dx - 1, dropY, 14);
      }
    } else {
      // Tiny forming bead at nozzle tip ready for next drop
      setPx(45, 52, 12);
      setPx(45, 53, 13);
    }

    // Gloss specular dot on red crown
    setPx(18, 19, 14);

    flush();
    return canvas;
  };
})();
return juicer_16bit;
},
function(){
const sousvide_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 32],     // 1 outline
    [28, 30, 44],     // 2 black body deep
    [52, 56, 80],     // 3 black body mid
    [88, 96, 128],    // 4 black body hi
    [118, 130, 158],  // 5 steel sleeve deep
    [186, 200, 226],  // 6 steel sleeve mid
    [232, 240, 252],  // 7 steel bright
    [255, 255, 255],  // 8 pure white / water particles
    [18, 62, 118],    // 9 screen deep blue
    [58, 182, 248],   // 10 screen cyan glow
    [184, 242, 255],  // 11 screen cyan core
    [40, 44, 62],     // 12 vent slot dark
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    // Side pot mounting clamp arm extending off right back of stick body
    rect(41, 29, 8, 5, 2);
    rect(42, 30, 6, 2, 3);
    rect(46, 25, 4, 24, 2);
    rect(47, 25, 2, 22, 3);
    rect(45, 47, 6, 3, 4);

    // Upper angled glossy black control cylinder head (y=8..35, x=26..42)
    for (let y = 8; y <= 35; y++) {
      for (let x = 25; x <= 42; x++) {
        if (y === 8 && (x < 28 || x > 39)) continue;
        if (y === 9 && (x < 26 || x > 41)) continue;
        let c = 3;
        if (x >= 38) c = 2;
        else if (x <= 28) c = 4;
        if (x === 27 && y > 11 && y < 33) c = 8;
        if (y === 8) c = 4;
        setPx(x, y, c);
      }
    }

    // Small glowing light-blue display screen pulsing serenely (no digits!)
    rect(28, 12, 12, 10, 9);
    const barC = pulse > 0.65 ? 11 : 10;
    rect(30, 14, 8, 6, 9);
    rect(31, 15, 6, 2, barC);
    rect(32, 18, 4, 1, pulse > 0.4 ? 11 : 10);
    // Tiny control ring dot under display
    rect(32, 25, 4, 3, 12);
    setPx(33, 26, pulse > 0.5 ? 11 : 10);
    setPx(34, 26, pulse > 0.5 ? 11 : 10);

    // Chrome dividing collar ring
    rect(24, 34, 19, 3, 6);
    rect(25, 34, 17, 1, 8);
    rect(24, 36, 19, 1, 5);

    // Lower brushed stainless steel protective immersion cylinder (y=37..63)
    for (let y = 37; y <= 63; y++) {
      for (let x = 26; x <= 41; x++) {
        if (y >= 62 && (x < 28 || x > 39)) continue;
        let c = 6;
        if (x >= 37 || y >= 61) c = 5;
        else if (x <= 30) c = 7;
        if (x === 28 && y < 60) c = 8;
        // Circulation intake vent slots near lower steel sleeve!
        if (y >= 46 && y <= 58 && (y % 3 === 0) && x >= 28 && x <= 39) {
          c = 12;
        }
        setPx(x, y, c);
      }
    }

    // Gentle fine white circulating water flow particles drifting out of lower slots (unoutlined glow!)
    for (let i = 0; i < 8; i++) {
      const p = ((t / N) + i * 0.125) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 2 + p * 11;
      const px = Math.round(33.5 + side * (8 + dist));
      const py = Math.round(52 + Math.sin(p * Math.PI * 2 + i) * 3.5 + (i % 3 - 1) * 2.5);
      const pc = p < 0.45 ? 8 : p < 0.78 ? 11 : 10;
      setGlow(px, py, pc);
      if (p < 0.35) setGlow(px, py + 1, 11);
    }

    flush();
    return canvas;
  };
})();
return sousvide_16bit;
},
function(){
const shavedicemaker_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 34],     // 1 outline
    [76, 134, 174],   // 2 retro cyan deep
    [134, 198, 228],  // 3 retro cyan mid
    [186, 232, 248],  // 4 retro cyan bright
    [226, 246, 255],  // 5 icy specular / clear chamber
    [255, 255, 255],  // 6 pure white shaved ice flakes
    [118, 130, 158],  // 7 silver blade shade
    [194, 208, 232],  // 8 silver blade bright
    [146, 28, 38],    // 9 red switch deep
    [232, 62, 68],    // 10 red switch bright
    [255, 146, 138],  // 11 red switch glint
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Top red push switch pulses downward smoothly while ice spins & flakes fall!
    const pressed = (t < 24) ? 2 : 0;

    // Wide retro pale-blue weighted base pedestal (y=54..62)
    for (let y = 54; y <= 62; y++) {
      for (let x = 16; x <= 55; x++) {
        if (y === 54 && (x < 18 || x > 53)) continue;
        if (y >= 61 && (x < 18 || x > 53)) continue;
        let c = 3;
        if (y === 54) c = 5;
        else if (y === 55) c = 4;
        else if (y >= 59 || x > 48) c = 2;
        setPx(x, y, c);
      }
    }

    // Thick rear vertical pale-blue retro spine column (x=37..53, y=18..55)
    for (let y = 18; y <= 55; y++) {
      for (let x = 38; x <= 52; x++) {
        let c = 3;
        if (x >= 48) c = 2;
        else if (x <= 41) c = 4;
        if (x === 39 && y > 22 && y < 52) c = 5;
        setPx(x, y, c);
      }
    }

    // Rounded retro cyan top dome head (y=12..25, x=17..53)
    for (let y = 12; y <= 25; y++) {
      for (let x = 17; x <= 53; x++) {
        if (y <= 14 && (x < 21 || x > 49)) continue;
        let c = 3;
        if (y <= 14) c = 5;
        else if (y <= 17) c = 4;
        else if (y >= 23 || x > 47) c = 2;
        setPx(x, y, c);
      }
    }

    // Red top power button pushed down!
    rect(26, 8 + pressed, 12, 6 - (pressed > 0 ? 1 : 0), 10);
    rect(26, 8 + pressed, 11, 2, 11);
    rect(35, 8 + pressed, 3, 5 - (pressed > 0 ? 1 : 0), 9);

    // Clear cylindrical ice chamber suspended on left side (x=20..42, y=25..42)
    for (let y = 25; y <= 42; y++) {
      for (let x = 20; x <= 42; x++) {
        let c = 5;
        if (x > 38) c = 2;
        else if (x > 35) c = 3;
        // Spinning icy frosted cube block inside transparent chamber!
        if (y >= 29 && y <= 40 && x >= 23 && x <= 37) {
          const shift = Math.round(Math.sin((t / N) * Math.PI * 6) * 2.5);
          const facet = Math.abs(x - (30 + shift));
          if (facet < 5) c = facet < 2 ? 6 : 4;
          else if (x === 24 || x === 36) c = 5;
        }
        // Vertical glossy glass highlight bar
        if (x === 22 && y > 26 && y < 41) c = 6;
        setPx(x, y, c);
      }
    }

    // Gleaming silver shaver blade collar plate beneath ice chamber!
    rect(20, 42, 23, 4, 8);
    rect(20, 42, 22, 1, 6);
    rect(20, 45, 23, 1, 7);
    // Tiny angled silver blade edge underneath
    rect(28, 46, 8, 2, 7);
    rect(29, 46, 6, 1, 6);

    // Sparkling pure white shaved snow flakes drifting continuously down from blade!
    for (let i = 0; i < 10; i++) {
      const p = ((t / N) + i * 0.1) % 1;
      const fx = Math.round(24 + ((i * 7) % 15) + Math.sin(p * Math.PI * 3 + i) * 2.0);
      const fy = Math.round(47 + p * 8);
      if (fy <= 53) {
        setGlow(fx, fy, 6);
        if (p < 0.5 && i % 2 === 0) setGlow(fx + 1, fy, 5);
      }
    }

    // Gloss specular dot on cyan dome
    setPx(22, 15, 6);
    setPx(23, 15, 6);

    flush();
    return canvas;
  };
})();
return shavedicemaker_16bit;
},
function(){
const icecreammaker_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 24, 34],     // 1 outline
    [186, 156, 88],   // 2 cream yellow deep
    [232, 206, 126],  // 3 cream yellow mid
    [252, 236, 174],  // 4 cream yellow bright
    [255, 250, 224],  // 5 cream highlight
    [122, 184, 224],  // 6 translucent lid shade
    [176, 224, 248],  // 7 translucent lid glass
    [226, 246, 255],  // 8 lid sheen
    [255, 255, 255],  // 9 pure white paddle / glint
    [194, 204, 226],  // 10 paddle shade
    [22, 78, 174],    // 11 cooling lamp dim
    [68, 198, 255],   // 12 cooling lamp bright
    [206, 248, 255],  // 13 cooling lamp core
    [146, 126, 82],   // 14 subtle base rim trim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36;
    const rot = (t / N) * Math.PI * 2;
    const lamp = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);

    // Small rubber base feet
    rect(21, 59, 6, 3, 14);
    rect(45, 59, 6, 3, 14);

    // Rounded pale cream-yellow tabletop ice cream maker bucket body! (y=24..60)
    for (let y = 24; y <= 60; y++) {
      const k = (y - 24) / 36;
      // Gently tapers slightly wider at top and rounded base
      const hw = 22.5 - k * 2.5 - (k > 0.85 ? (k - 0.85) * 18 : 0);
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        let c = 3;
        if (u > 0.45 || y > 55) c = 2;
        else if (u < -0.25) c = 4;
        if (u < -0.68 && y > 28 && y < 53) c = 5;
        // Subtle recessed base trim band
        if (y === 52 || y === 53) c = u < 0 ? 3 : 14;
        setPx(cx + dx, y, c);
      }
    }

    // Small side switch bezel with cool blinking blue cooling indicator lamp!
    rect(cx - 5, 42, 10, 7, 14);
    rect(cx - 4, 43, 8, 5, 2);
    const lc = lamp > 0.65 ? 13 : lamp > 0.3 ? 12 : 11;
    rect(cx - 2, 44, 4, 3, lc);
    if (lamp > 0.65) setPx(cx - 1, 44, 9);

    // Side rounded pastel yellow carry handles
    rect(11, 30, 4, 8, 2); rect(11, 30, 3, 6, 4);
    rect(57, 30, 4, 8, 2); rect(58, 30, 3, 6, 3);

    // Wide translucent oval dome top lid showing slowly rotating white churning paddle inside!
    const rx = 23, ry = 11.5;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          let c = 7;
          if (d > 0.86) c = (dx < 0 && dy < 0) ? 8 : 6; // lid flange collar
          else if (dx > 8 || dy > 5) c = 6;
          else if (dx < -6 && dy < -2) c = 8;

          // Swirling creamy vanilla ribbons beneath translucent lid!
          const a = Math.atan2(dy / ry, dx / rx);
          const swirl = Math.sin(a * 2 - rot * 2 + d * 4.5);
          if (d > 0.18 && d < 0.78 && swirl > 0.35) c = 9;

          // Rotating white churning paddle blade clearly sweeping in slow circle!
          const px = Math.cos(rot) * dx + Math.sin(rot) * (dy * 1.9);
          const py = -Math.sin(rot) * dx + Math.cos(rot) * (dy * 1.9);
          if (Math.abs(py) < 2.2 && Math.abs(px) < 16 && d < 0.78) {
            c = px < 0 ? 9 : 10;
          }
          // Specular curved highlight along glass dome shoulder
          if (dy < -4 && dy > -8 && dx > -16 && dx < -4) c = 9;
          setPx(cx + dx, 23 + dy, c);
        }
      }
    }

    // Center white motor cap knob crowning top of lid
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 5, dy / 3.5) <= 1.0) {
          setPx(cx + dx, 14 + dy, dy > 1 || dx > 2 ? 10 : 9);
        }
      }
    }
    setPx(cx - 2, 12, 9);

    flush();
    return canvas;
  };
})();
return icecreammaker_16bit;
},
function(){
const takoyakimaker_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [136, 20, 32],    // 2 red body deep
    [206, 38, 52],    // 3 red body mid
    [244, 76, 78],    // 4 red body bright
    [255, 148, 138],  // 5 red specular
    [24, 26, 38],     // 6 cast-iron plate deep
    [46, 50, 70],     // 7 cast-iron plate mid
    [82, 88, 118],    // 8 plate bevel highlight
    [14, 16, 26],     // 9 concave well deep
    [255, 255, 255],  // 10 hot white steam puff
    [214, 224, 240],  // 11 soft steam shade
    [255, 86, 86],    // 12 red power led bright
    [255, 214, 198],  // 13 led core
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Compact red square base housing (3/4 oblique perspective, y=45..57)
    for (let y = 45; y <= 57; y++) {
      for (let x = 6; x <= 65; x++) {
        if (y >= 55 && (x < 9 || x > 62)) continue;
        let c = 3;
        if (y === 45) c = 5;
        else if (y === 46) c = 4;
        else if (y >= 53 || x > 60) c = 2;
        if (x < 10) c = 4;
        setPx(x, y, c);
      }
    }
    // Glowing red power lamp & switch toggle on front face
    const ledLit = (t % 16) < 12;
    rect(14, 49, 4, 3, ledLit ? 12 : 2);
    if (ledLit) setPx(15, 49, 13);
    rect(21, 49, 7, 3, 6);
    rect(22, 49, 3, 2, 8);

    // Sloped top red collar border framing black takoyaki grill plate (y=24..46)
    for (let y = 24; y <= 46; y++) {
      const k = (y - 24) / 22;
      const xL = Math.round(11 - k * 5);
      const xR = Math.round(60 + k * 5);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y === 24) c = 5;
        else if (y === 25) c = 4;
        else if (x > xR - 3) c = 2;
        else if (x < xL + 3) c = 4;
        setPx(x, y, c);
      }
    }

    // Black nonstick recessed 4x3 cast-iron takoyaki plate (12 round wells!)
    for (let y = 26; y <= 44; y++) {
      const k = (y - 26) / 18;
      const xL = Math.round(14 - k * 4);
      const xR = Math.round(57 + k * 4);
      for (let x = xL; x <= xR; x++) {
        let c = 7;
        if (y === 26 || x === xL) c = 8;
        else if (y === 44 || x === xR) c = 6;
        setPx(x, y, c);
      }
    }

    // 12 round hemispheric dimple cavities (4 columns x 3 rows) with heat shimmer steam!
    for (let row = 0; row < 3; row++) {
      const cy = 29 + row * 6;
      const k = (cy - 26) / 18;
      const rowL = 18 - k * 3;
      const rowR = 53 + k * 3;
      for (let col = 0; col < 4; col++) {
        const cx = Math.round(rowL + (col / 3) * (rowR - rowL));
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d = Math.hypot(dx / 3.4, dy / 2.2);
            if (d <= 1.0) {
              setPx(cx + dx, cy + dy, (dy > 0 && d < 0.72) ? 6 : (dy < -1 ? 8 : 9));
            }
          }
        }
        // Subtle wispy white heat steam rising off the hot empty wells (unoutlined glow!)
        const idx = row * 4 + col;
        if (idx % 2 === 0 || row === 0) {
          const p = ((t / N) + idx * 0.17) % 1;
          const sy = Math.round(cy - 3 - p * 12);
          const sx = Math.round(cx + Math.sin(p * Math.PI * 2 + idx) * 1.5);
          if (sy >= 12) {
            setGlow(sx, sy, p < 0.55 ? 10 : 11);
            if (p < 0.45) setGlow(sx, sy - 1, 10);
          }
        }
      }
    }

    // Gloss dot on red front lip
    setPx(12, 46, 5);
    setPx(13, 46, 5);

    flush();
    return canvas;
  };
})();
return takoyakimaker_16bit;
},
function(){
const sandwichpress_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [30, 18, 30],     // 1 outline
    [136, 20, 32],    // 2 red lid deep
    [206, 38, 52],    // 3 red lid mid
    [244, 76, 78],    // 4 red lid bright
    [255, 148, 138],  // 5 red specular
    [28, 30, 44],     // 6 black body deep
    [54, 58, 82],     // 7 black body mid
    [94, 102, 134],   // 8 black hi
    [126, 138, 168],  // 9 silver latch shade
    [206, 218, 240],  // 10 silver latch bright
    [255, 255, 255],  // 11 pure white steam / glint
    [214, 224, 240],  // 12 soft steam tint
    [255, 198, 92],   // 13 warm amber heat inside gap
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Lid pops slightly open during frames 4..20, releasing 2 soft steam plumes, then shuts cleanly!
    let open = 0;
    if (t >= 4 && t < 10) open = Math.round(((t - 4) / 6) * 5);
    else if (t >= 10 && t < 18) open = 5;
    else if (t >= 18 && t < 24) open = Math.round((1 - (t - 18) / 6) * 5);

    // Lower black housing base (3/4 oblique wide clamshell hot sandwich press)
    for (let y = 41; y <= 55; y++) {
      for (let x = 9; x <= 62; x++) {
        if (y >= 53 && (x < 12 || x > 59)) continue;
        let c = 7;
        if (y === 41) c = 8;
        else if (y >= 51 || x > 57) c = 6;
        if (x < 13) c = 8;
        setPx(x, y, c);
      }
    }

    // Subtle warm golden glow peeking out the hinge gap while lid is cracked open!
    if (open > 0) {
      rect(11, 39 - Math.floor(open * 0.5), 50, open + 2, 6);
      if (open >= 3) {
        rect(14, 40 - Math.floor(open * 0.3), 44, 2, 13);
      }
    }

    // Lower protruding black front carry handle & silver clasp base
    rect(22, 51, 28, 5, 6);
    rect(23, 51, 26, 2, 8);

    // Upper hinged vivid red clamshell lid lifting smoothly upward!
    const lidShift = open;
    for (let y = 21 - lidShift; y <= 40 - lidShift; y++) {
      const k = (y - (21 - lidShift)) / 19;
      const xL = Math.round(14 - k * 5);
      const xR = Math.round(57 + k * 5);
      for (let x = xL; x <= xR; x++) {
        if (y === 21 - lidShift && (x < xL + 2 || x > xR - 2)) continue;
        let c = 3;
        if (y === 21 - lidShift) c = 5;
        else if (y === 22 - lidShift) c = 4;
        else if (y >= 38 - lidShift || x > xR - 3) c = 2;
        else if (x < xL + 4) c = 4;
        // Ribbed metallic chrome accent grooves on top red hood!
        if (y > 24 - lidShift && y < 35 - lidShift && (x === 24 || x === 36 || x === 48)) c = 2;
        setPx(x, y, c);
      }
    }
    // Upper front handle loop + glowing red/white power lamp dot
    rect(22, 36 - lidShift, 28, 4, 6);
    rect(23, 36 - lidShift, 26, 1, 8);
    setPx(51, 27 - lidShift, 11);
    setPx(52, 27 - lidShift, 5);

    // Gleaming front silver locking clasp latch hanging vertically between handles!
    rect(33, 39 - Math.round(lidShift * 0.6), 6, 14, 9);
    rect(34, 39 - Math.round(lidShift * 0.6), 4, 12, 10);
    rect(34, 39 - Math.round(lidShift * 0.6), 2, 10, 11);

    // Two gentle warm white steam wisps curling upward out of the cracked gap!
    if (open >= 2) {
      for (let s = 0; s < 2; s++) {
        const baseSx = s === 0 ? 22 : 49;
        const p = ((t - 4) / 20 + s * 0.3) % 1;
        if (p < 0 || p > 1) continue;
        for (let seg = 0; seg < 6; seg++) {
          const sp = seg / 6;
          const sy = Math.round(37 - seg * 3.5 - p * 4);
          const sx = Math.round(baseSx + Math.sin(seg * 1.1 + t * 0.35 + s * 2) * 2.5);
          if (sy >= 8) {
            setGlow(sx, sy, seg < 4 ? 11 : 12);
            setGlow(sx + 1, sy, seg < 3 ? 11 : 12);
          }
        }
      }
    }

    // Crisp rim specular dots on red lid top
    setPx(17, 22 - lidShift, 11);
    setPx(18, 22 - lidShift, 11);

    flush();
    return canvas;
  };
})();
return sandwichpress_16bit;
},
function(){
const sodamaker_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 34],     // 1 outline
    [164, 174, 198],  // 2 white body deep
    [214, 222, 238],  // 3 white body mid
    [244, 246, 252],  // 4 white body bright
    [255, 255, 255],  // 5 pure white bubble / glint
    [40, 44, 62],     // 6 black drip tray / accent
    [82, 88, 116],    // 7 accent hi
    [88, 176, 228],   // 8 light-blue water deep
    [146, 214, 248],  // 9 light-blue water mid
    [206, 242, 255],  // 10 clear glass / water hi
    [118, 130, 158],  // 11 silver nozzle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Top carbonation button smoothly depresses at start of cycle, then fizz bursts upward!
    let press = 0;
    if (t >= 1 && t < 4) press = 2;
    else if (t >= 4 && t < 10) press = 3;
    else if (t >= 10 && t < 14) press = 1;

    // Slim white soda maker base plinth + dark recessed drip grid (y=55..63)
    for (let y = 55; y <= 63; y++) {
      for (let x = 20; x <= 51; x++) {
        if (y === 55 && (x < 22 || x > 49)) continue;
        if (y >= 62 && (x < 22 || x > 49)) continue;
        let c = 4;
        if (y >= 60 || x > 45) c = 2;
        else if (x > 39) c = 3;
        setPx(x, y, c);
      }
    }
    rect(23, 56, 15, 3, 6);
    for (let x = 25; x < 37; x += 3) setPx(x, 57, 7);

    // Tall sleek rear white tower column (x=37..50, y=13..56)
    for (let y = 13; y <= 56; y++) {
      for (let x = 37; x <= 50; x++) {
        let c = 4;
        if (x > 46) c = 2;
        else if (x > 43) c = 3;
        if (x === 38) c = 5;
        setPx(x, y, c);
      }
    }

    // Overhanging upper white dispensing head extending left over bottle! (y=12..24)
    for (let y = 12; y <= 24; y++) {
      for (let x = 22; x <= 49; x++) {
        if (y <= 13 && (x < 24 || x > 47)) continue;
        let c = 4;
        if (y <= 13) c = 5;
        else if (y >= 22 || x > 45) c = 2;
        else if (y >= 19) c = 3;
        setPx(x, y, c);
      }
    }

    // Push carbonation button crowning the top tower (depresses smoothly!)
    rect(30, 8 + press, 12, 6 - (press > 0 ? 1 : 0), 7);
    rect(31, 8 + press, 10, 2, 10);
    rect(31, 8 + press, 3, 1, 5);

    // Silver nozzle cap & bottle neck collar
    rect(27, 23, 8, 5, 11);
    rect(28, 24, 6, 3, 4);
    // Silver carbonation wand descending down into water inside bottle
    rect(30, 28, 2, 18, 11);
    setPx(30, 29, 5);

    // Clear docked water bottle filled with refreshing pale sky-blue water! (y=28..55, x=23..38)
    for (let y = 28; y <= 55; y++) {
      const k = (y - 28) / 27;
      let hw = 7.5;
      if (k < 0.22) hw = 3.6 + (k / 0.22) * 3.9;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const u = dx / Math.max(1, hw);
        const filled = y >= 33;
        let c = filled ? 9 : 10;
        if (u > 0.55) c = filled ? 8 : 9;
        else if (u < -0.58) c = filled ? 10 : 5;
        if (y === 33) c = 5; // rippling waterline!
        if (y >= 52) c = 6; // sleek black bottle base cup!
        // Vertical glossy glass reflection strip
        if (u > -0.75 && u < -0.42 && y > 32 && y < 51) c = 5;
        setPx(31 + dx, y, c);
      }
    }

    // Lively white fizzy soda bubbles fizzing & bursting upward throughout the blue water!
    const fizzCount = press > 0 || t < 24 ? 11 : 6;
    for (let i = 0; i < fizzCount; i++) {
      const p = ((t / N) * 1.5 + i * 0.19) % 1;
      const by = Math.round(51 - p * 18);
      const bx = Math.round(31 + Math.sin(p * Math.PI * 3 + i * 1.7) * 4.2);
      if (by >= 34 && by <= 51 && bx >= 25 && bx <= 37) {
        setPx(bx, by, 5);
        if (i % 3 === 0 && p > 0.3 && p < 0.85) setPx(bx + 1, by, 10);
      }
    }

    // Subtle specular highlight dot on tower crown
    setPx(26, 14, 5);

    flush();
    return canvas;
  };
})();
return sodamaker_16bit;
},
function(){
const stickvacuum_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 34],     // 1 outline
    [76, 36, 128],    // 2 purple body deep
    [132, 68, 198],   // 3 purple body mid
    [186, 122, 240],  // 4 purple body bright
    [232, 194, 255],  // 5 purple highlight
    [118, 130, 158],  // 6 silver wand deep
    [186, 200, 226],  // 7 silver wand mid
    [234, 242, 255],  // 8 silver bright
    [255, 255, 255],  // 9 pure white vortex / glint
    [122, 184, 224],  // 10 clear dust bin shade
    [184, 228, 250],  // 11 clear dust bin tint
    [34, 34, 48],     // 12 brush head dark rubber
    [244, 178, 56],   // 13 accent gold clip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Subtle forward/back gliding floor cleaning sweep of brush head!
    const glide = Math.round(Math.sin((t / N) * Math.PI * 2) * 3.0);
    const spinAng = (t / N) * Math.PI * 6;

    // Angled sleek purple-and-silver cordless stick vacuum facing right!
    // Top handle/motor unit around (x=18..34, y=10..28) -> wand down-right to brush head at (x=42..60, y=54..63)
    // Pistol grip handle + battery pack on upper left
    for (let y = 14; y <= 31; y++) {
      const k = (y - 14) / 17;
      const hx = Math.round(20 - k * 4);
      for (let dx = 0; dx <= 5; dx++) {
        setPx(hx + dx + Math.round(glide * 0.3), y, dx === 0 ? 4 : dx >= 4 ? 2 : 3);
      }
    }
    // Lower battery block under handle
    rect(12 + Math.round(glide * 0.3), 27, 10, 7, 2);
    rect(13 + Math.round(glide * 0.3), 27, 8, 2, 4);
    rect(13 + Math.round(glide * 0.3), 29, 8, 2, 3);

    // Slanted glossy metallic silver wand tube connecting motor down to rotating cleaner head!
    const topX = 28 + Math.round(glide * 0.3), topY = 23;
    const botX = 46 + glide, botY = 55;
    for (let s = 0; s <= 1; s += 0.015) {
      const wx = topX + (botX - topX) * s;
      const wy = topY + (botY - topY) * s;
      for (let d = -2.2; d <= 2.2; d += 0.5) {
        const px = Math.round(wx + d * 0.85);
        const py = Math.round(wy - d * 0.5);
        setPx(px, py, d < -0.8 ? 8 : d > 0.8 ? 6 : 7);
      }
      // Small red/gold quick-release collar clip on wand
      if (Math.abs(s - 0.14) < 0.03) setPx(Math.round(wx), Math.round(wy), 13);
    }

    // Purple cyclone motor barrel housing at top!
    const mx = 24 + Math.round(glide * 0.3), my = 16;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.hypot(dx / 8, dy / 6) <= 1.0) {
          let c = 3;
          if (dy > 2 || dx > 4) c = 2;
          else if (dy < -2 && dx < 3) c = 4;
          if (dy === -4 && dx > -5 && dx < 2) c = 5;
          setPx(mx + dx, my + dy, c);
        }
      }
    }

    // Clear cylindrical cyclone dust bin attached right under motor barrel with spinning mini vortex!
    const bx = 30 + Math.round(glide * 0.3), by = 26;
    const ang = 0.48;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -7; u <= 7; u += 0.5) {
      for (let v = -5.5; v <= 5.5; v += 0.5) {
        const px = Math.round(bx + u * ca - v * sa);
        const py = Math.round(by + u * sa + v * ca);
        let c = 11;
        if (v > 3.5) c = 10;
        else if (v < -3.5) c = 9;
        // Spinning crisp white vortex spiral swirling inside transparent dust chamber!
        if (Math.abs(v) < 3.6 && Math.abs(u) < 5.5) {
          const r = Math.hypot(u / 4.5, v / 3.2);
          const theta = Math.atan2(v, u);
          const sw = Math.sin(theta * 2 - spinAng + r * 3.5);
          if (sw > 0.45 && r < 0.9) c = 9;
          else if (r < 0.32) c = 3; // inner purple cyclone cone!
        }
        setPx(px, py, c);
      }
    }
    // Purple cap collar on dust bin
    setPx(bx - 6, by - 5, 4);
    setPx(bx + 6, by + 5, 2);

    // Wide low-profile motorized brush head gliding right-facing along floor! (x=37..61, y=54..63)
    const hx0 = 37 + glide;
    for (let y = 55; y <= 62; y++) {
      const k = (y - 55) / 7;
      const xL = hx0 + (k < 0.3 ? 1 : 0);
      const xR = hx0 + 22 - (y === 55 ? 2 : 0);
      for (let x = xL; x <= xR; x++) {
        let c = 12;
        if (y === 55) c = 4; // sleek purple top shell accent!
        else if (y === 56) c = 3;
        else if (y === 57) c = x > xR - 4 ? 2 : 7;
        else if (y >= 61) c = 12;
        // Subtle front bumper spinning roller brush glint
        if (y === 59 && x > xL + 4 && x < xR - 3) {
          c = ((x + t) % 4 < 2) ? 4 : 2;
        }
        setPx(x, y, c);
      }
    }
    // Small side wheel on cleaner head
    rect(hx0 + 1, 56, 5, 6, 12);
    rect(hx0 + 2, 57, 3, 4, 7);
    setPx(hx0 + 3, 58, 9);

    flush();
    return canvas;
  };
})();
return stickvacuum_16bit;
},
function(){
const windowrobot_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 34],     // 1 outline
    [164, 174, 198],  // 2 white body deep shade
    [214, 222, 238],  // 3 white body mid
    [244, 246, 252],  // 4 white body bright
    [255, 255, 255],  // 5 pure white glint
    [34, 38, 54],     // 6 handle grip / pad dark
    [68, 76, 102],    // 7 grip highlight
    [24, 88, 178],    // 8 blue lamp deep
    [66, 194, 255],   // 9 blue lamp bright
    [206, 248, 255],  // 10 blue lamp core
    [144, 226, 255],  // 11 soft blue glow halo
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Smooth vertical gliding motion up & back down!
    const slideY = Math.round(Math.sin((t / N) * Math.PI * 2) * 5.0);
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);
    const cx = 36, cy = 36 + slideY;

    // Subtle soft blue cleaning motion trail lines beneath robot while sliding upward
    if (Math.cos((t / N) * Math.PI * 2) < 0) {
      for (let i = 0; i < 3; i++) {
        const tx = 20 + i * 16;
        setGlow(tx, cy + 25, 11);
        setGlow(tx, cy + 26, 9);
      }
    }

    // Thick dark microfiber cleaning pad rim peeking underneath white chassis!
    for (let y = -20; y <= 22; y++) {
      for (let x = -22; x <= 22; x++) {
        const corner = Math.abs(x) > 15 && Math.abs(y) > 15 &&
                       Math.hypot(Math.abs(x) - 15, Math.abs(y) - 15) > 7.5;
        if (corner) continue;
        if (y >= 17 || Math.abs(x) >= 21) {
          setPx(cx + x, cy + y, y > 19 ? 6 : 7);
        }
      }
    }

    // Slim rounded-square glossy white robot housing! (42x38)
    for (let y = -19; y <= 18; y++) {
      for (let x = -20; x <= 20; x++) {
        const corner = Math.abs(x) > 13 && Math.abs(y) > 11 &&
                       Math.hypot(Math.abs(x) - 13, Math.abs(y) - 11) > 7.2;
        if (corner) continue;
        let c = 4;
        if (y >= 14 || x >= 16) c = 2;
        else if (y >= 10 || x >= 11) c = 3;
        else if (y <= -16 || x <= -17) c = 5;
        // Subtle chamfer groove panel line around center deck
        if ((Math.abs(x) === 15 && Math.abs(y) < 11) || (Math.abs(y) === 13 && Math.abs(x) < 13)) {
          c = 2;
        }
        setPx(cx + x, cy + y, c);
      }
    }

    // Central raised rounded dark grip handle bar on top face!
    rect(cx - 8, cy - 10, 16, 5, 6);
    rect(cx - 7, cy - 10, 14, 2, 7);
    // Subtle handle drop shadow
    rect(cx - 7, cy - 5, 14, 2, 2);

    // Bright central glowing blue circular power button!
    const lc = pulse > 0.65 ? 10 : pulse > 0.25 ? 9 : 8;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) {
          if (d > 3.7) setPx(cx + dx, cy + 5 + dy, lc);
          else if (d > 2.4) setPx(cx + dx, cy + 5 + dy, 8);
          else setPx(cx + dx, cy + 5 + dy, pulse > 0.5 ? 10 : 9);
        }
      }
    }
    setPx(cx - 1, cy + 4, 5);

    // Corner tiny blue sensor dots
    for (const [sx, sy] of [[-12, -9], [12, -9], [-12, 9], [12, 9]]) {
      setPx(cx + sx, cy + sy, 2);
    }
    // Gloss top-left edge glint
    setPx(cx - 15, cy - 16, 5);
    setPx(cx - 14, cy - 16, 5);

    flush();
    return canvas;
  };
})();
return windowrobot_16bit;
},
function(){
const futoncleaner_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 34],     // 1 outline
    [164, 174, 198],  // 2 white body deep
    [214, 222, 238],  // 3 white body mid
    [244, 246, 252],  // 4 white body bright
    [255, 255, 255],  // 5 pure white glint
    [44, 146, 204],   // 6 sky-blue trim deep
    [98, 202, 242],   // 7 sky-blue trim mid
    [176, 236, 255],  // 8 sky-blue highlight
    [102, 34, 172],   // 9 uv purple glow deep
    [178, 86, 255],   // 10 uv purple glow bright
    [232, 186, 255],  // 11 uv purple core
    [122, 184, 224],  // 12 clear dust box tint
    [34, 38, 54],     // 13 roller / base rim dark
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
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
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Smooth forward/back vibrating hover glide of handheld futon cleaner (facing right)!
    const glideX = Math.round(Math.sin((t / N) * Math.PI * 2) * 3.5);
    const uvPulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);
    const cx = 36 + glideX;

    // Soft glowing purple UV sanitizing light beam underneath base (unoutlined glow layer!)
    for (let y = 48; y <= 57; y++) {
      const k = (y - 48) / 9;
      const hw = 14 + k * 7;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        const dither = ((dx + y) & 1) === 0;
        if (k > 0.65 && !dither) continue;
        if (k > 0.85 && (dx % 3 === 0)) continue;
        let c = uvPulse > 0.55 ? 10 : 9;
        if (k < 0.35 && Math.abs(dx) < 10 && uvPulse > 0.4) c = 11;
        setGlow(cx + dx, y, c);
      }
    }

    // Streamlined rounded white & sky-blue right-facing handheld futon cleaner body!
    // Lower dark suction head skirt (x=cx-20..cx+22, y=42..49)
    for (let y = 42; y <= 49; y++) {
      for (let dx = -20; dx <= 22; dx++) {
        if (y === 49 && (dx < -17 || dx > 19)) continue;
        let c = 13;
        if (y === 42) c = 8;
        else if (y === 43 || y === 44) c = dx > 12 ? 6 : 7;
        else if (y >= 47) c = 13;
        setPx(cx + dx, y, c);
      }
    }
    // Glowing purple UV emitter bar strip tucked cleanly along bottom edge
    rect(cx - 12, 47, 24, 2, uvPulse > 0.5 ? 11 : 10);

    // Sweeping aerodynamic white upper shell hood arching cleanly rightward! (y=23..43)
    for (let x = -19; x <= 21; x++) {
      const u = (x + 19) / 40; // 0 rear left -> 1 rounded front nose right
      const topY = Math.round(42 - Math.sin(Math.pow(u, 0.72) * Math.PI) * 19);
      for (let y = topY; y <= 42; y++) {
        let c = 4;
        if (y >= 39 || u > 0.86) c = 2;
        else if (y >= 34) c = 3;
        else if (y <= topY + 2) c = 5;
        // Sky-blue racing trim ribbon sweeping along body!
        if (y >= 36 && y <= 39 && u > 0.15 && u < 0.94) {
          c = y === 36 ? 8 : y === 39 ? 6 : 7;
        }
        setPx(cx + x, y, c);
      }
    }

    // Raised arched ergonomic carry handle loop on top left-center!
    for (let i = 0; i <= 24; i++) {
      const p = i / 24;
      const hx = Math.round(cx - 18 + p * 26);
      const hy = Math.round(28 - Math.sin(p * Math.PI) * 11);
      rect(hx - 1, hy, 4, 4, 4);
      setPx(hx, hy, 5);
      setPx(hx + 1, hy + 3, 2);
    }

    // Translucent cyan round removable dust cup inset near right front nose!
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 6.0, dy / 4.8);
        if (d <= 1.0) {
          let c = 12;
          if (d > 0.78) c = 6;
          else if (dx < -1 && dy < -1) c = 8;
          setPx(cx + 8 + dx, 31 + dy, c);
        }
      }
    }
    setPx(cx + 6, 29, 5);
    setPx(cx + 7, 29, 5);

    // Small glowing blue power button dot on handle crest
    rect(cx - 6, 17, 4, 2, 7);
    setPx(cx - 5, 17, 5);

    flush();
    return canvas;
  };
})();
return futoncleaner_16bit;
}
]);
