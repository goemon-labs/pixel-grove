window.pixelBatch("2381-16bit",[
function(){
const serverrack_16bit = (() => {
  // サーバーラック　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [10, 12, 22],      // 1: dark outline
    // Rack cabinet outer black steel
    [22, 26, 38],      // 2: deep shadow side
    [36, 42, 60],      // 3: mid frame charcoal
    [66, 76, 104],     // 4: top bevel rim
    [108, 122, 158],   // 5: specular corner
    // Server blade faceplate & vent slots
    [14, 18, 28],      // 6: deep recess / vent slot
    [48, 56, 78],      // 7: blade metallic face
    [82, 94, 124],     // 8: blade top edge highlight
    [138, 154, 184],   // 9: rack ear screw silver
    // Green & blue blinking LEDs
    [18, 92, 52],      // 10: green dim
    [64, 240, 126],    // 11: green bright
    [208, 255, 224],   // 12: green hot
    [20, 74, 162],     // 13: blue dim
    [76, 186, 255],    // 14: blue bright
    [214, 248, 255],   // 15: blue hot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Oblique vertical black server rack with 5 slim server blades (no wires!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Total vertical span y=7..60 (54px tall -> 79.4% occ), x=14..54
    // 1. Small sturdy feet at bottom
    for (let y = 57; y <= 59; y++) {
      for (let x = 16; x <= 21; x++) grid[y * S + x] = 2;
      for (let x = 44; x <= 49; x++) grid[y * S + x] = 2;
    }

    // 2. Oblique top lid & right side depth bevel
    for (let y = 8; y <= 11; y++) {
      const shift = 11 - y;
      for (let x = 15 + shift; x <= 50 + shift; x++) {
        grid[y * S + x] = y === 8 ? 5 : 4;
      }
    }
    for (let y = 12; y <= 56; y++) {
      for (let x = 50; x <= 54; x++) {
        const edge = Math.min(4, y - 8);
        if (x <= 50 + edge) grid[y * S + x] = x === 54 ? 2 : 3;
      }
    }
    // Fix oblique top-right corner diagonal seam cleanly
    for (let step = 0; step <= 3; step++) {
      for (let y = 12 + step; y <= 53 + step; y++) {
        const x = 50 + step;
        grid[y * S + x] = step >= 2 ? 2 : 3;
      }
    }

    // 3. Front cabinet face (x=15..49, y=12..56)
    for (let y = 12; y <= 56; y++) {
      for (let x = 15; x <= 49; x++) {
        let c = 6;
        if (x <= 16 || x >= 48) c = 3;
        else if (y === 12 || y === 56) c = 3;
        if (x === 15) c = 4;
        if (y === 12 && x < 44) c = 5;
        grid[y * S + x] = c;
      }
    }

    // 4. Five stacked slim horizontal server units (8px each incl 1px dark seam)
    for (let u = 0; u < 5; u++) {
      const uy0 = 14 + u * 8;
      const uy1 = uy0 + 6;
      for (let y = uy0; y <= uy1; y++) {
        for (let x = 18; x <= 46; x++) {
          let c = 7;
          if (y === uy0) c = 8;
          else if (y === uy1) c = 2;
          // Horizontal dark ventilation louvers on left side of each blade
          if (y >= uy0 + 2 && y <= uy0 + 4 && x >= 21 && x <= 34 && (x % 2 === 1)) {
            c = 6;
          }
          // Tiny silver rack mounting screws on far left/right ears
          if ((x === 19 || x === 45) && y === uy0 + 3) c = 9;
          grid[y * S + x] = c;
        }
      }

      // Alternating green & blue blinking activity LEDs on right side of blade!
      const pG = ((t + u * 7) % 12) < 5;
      const pB = ((t + u * 11 + 4) % 10) < 4;
      const hotG = ((t + u * 7) % 12) === 1;
      const hotB = ((t + u * 11 + 4) % 10) === 1;

      const ledY = uy0 + 3;
      grid[ledY * S + 37] = pG ? (hotG ? 12 : 11) : 10;
      grid[ledY * S + 38] = pG ? 11 : 10;
      grid[ledY * S + 40] = pB ? (hotB ? 15 : 14) : 13;
      grid[ledY * S + 41] = pB ? 14 : 13;
      // Third tiny fast green pulse dot
      const p2 = ((t + u * 5 + 2) % 8) < 3;
      grid[ledY * S + 43] = p2 ? 11 : 10;
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return serverrack_16bit;
},
function(){
const nasbox_16bit = (() => {
  // NAS装置　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [10, 12, 22],      // 1: dark outline
    // Matte-black rectangular NAS enclosure
    [20, 24, 36],      // 2: deep shadow wall
    [34, 40, 56],      // 3: front matte mid
    [54, 64, 88],      // 4: top lid highlight
    [88, 102, 134],    // 5: top edge specular
    // Drive bay recess & latches
    [14, 18, 28],      // 6: bay slot dark seam
    [42, 48, 66],      // 7: drive caddy face
    [68, 78, 102],     // 8: caddy top edge
    [122, 136, 166],   // 9: metallic eject latch
    // Green & orange read/write LEDs
    [18, 86, 48],      // 10: green dim
    [68, 242, 132],    // 11: green bright
    [214, 255, 226],   // 12: green hot
    [124, 58, 16],     // 13: orange dim
    [252, 152, 42],    // 14: orange bright
    [255, 232, 178],   // 15: orange hot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Oblique black 4-bay desktop NAS storage unit (no wires!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Total bbox: x=10..58 (49px + outline = 51px -> 75.0% occ), y=12..56
    // 1. Small rubber feet at bottom
    for (let x = 13; x <= 18; x++) { grid[55 * S + x] = 2; grid[56 * S + x] = 2; }
    for (let x = 44; x <= 49; x++) { grid[55 * S + x] = 2; grid[56 * S + x] = 2; }

    // 2. Oblique top surface (tilted back-right)
    for (let step = 0; step <= 8; step++) {
      const y = 20 - step;
      for (let x = 11 + step; x <= 49 + step; x++) {
        grid[y * S + x] = (step === 8 || step === 0) ? 5 : 4;
      }
    }
    // 3. Oblique right side panel
    for (let step = 1; step <= 8; step++) {
      const x = 49 + step;
      const yTop = 21 - step;
      const yBot = 54 - step;
      for (let y = yTop; y <= yBot; y++) {
        let c = 2;
        if (y === yTop) c = 5;
        else if (step <= 2 && y % 4 === 0 && y > 26 && y < 44) c = 6; // subtle side vent dots
        grid[y * S + x] = c;
      }
    }

    // 4. Front matte-black bezel face (x=11..49, y=21..54)
    for (let y = 21; y <= 54; y++) {
      for (let x = 11; x <= 49; x++) {
        let c = 3;
        if (y === 21) c = 5;
        else if (x === 11) c = 4;
        else if (y >= 52) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 5. Four vertical drive bay trays (x=14..46, width 7 each + 1px seam!)
    const activeBay = Math.floor((t / N) * 8) % 4;
    for (let b = 0; b < 4; b++) {
      const bx0 = 14 + b * 8;
      const bx1 = bx0 + 6;

      // Read/write LEDs above each drive bay (green & orange sequential blink!)
      const gOn = b === activeBay || ((t + b * 9) % 16) < 4;
      const oOn = ((t + b * 6 + 3) % 12) < 3;
      const hotG = b === activeBay && (t % 6) < 2;
      grid[24 * S + (bx0 + 1)] = gOn ? (hotG ? 12 : 11) : 10;
      grid[24 * S + (bx0 + 2)] = gOn ? 11 : 10;
      grid[24 * S + (bx0 + 4)] = oOn ? (hotG ? 15 : 14) : 13;
      grid[24 * S + (bx0 + 5)] = oOn ? 14 : 13;

      // Drive slot bezel & recessed vertical tray
      for (let y = 28; y <= 50; y++) {
        for (let x = bx0; x <= bx1; x++) {
          let c = 7;
          if (y === 28 || x === bx0) c = 8;
          else if (y === 50 || x === bx1) c = 6;
          // Small horizontal ventilation louvers down the tray
          if (y >= 31 && y <= 41 && y % 2 === 1 && x >= bx0 + 1 && x <= bx1 - 1) c = 6;
          // Silver eject latch near bottom of tray
          if (y >= 45 && y <= 47 && x >= bx0 + 2 && x <= bx1 - 2) c = 9;
          grid[y * S + x] = c;
        }
      }
    }

    // Crisp outer outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nasbox_16bit;
},
function(){
const ultrawidemonitor_16bit = (() => {
  // ウルトラワイドモニター　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [10, 12, 22],      // 1: dark outline
    // Curved black monitor bezel
    [22, 26, 40],      // 2: bezel deep black
    [44, 52, 74],      // 3: bezel mid edge
    [84, 96, 128],     // 4: bezel curved top rim
    // Thin brushed silver stand & foot
    [96, 110, 136],    // 5: silver shadow
    [164, 180, 206],   // 6: silver mid
    [230, 240, 252],   // 7: silver bright glint
    // Dark glass screen backdrop
    [14, 22, 42],      // 8: screen deep dark
    [20, 32, 58],      // 9: screen subtle inner
    // 3 vertical blue workspace panes (dim -> bright -> lit peak)
    [24, 68, 148],     // 10: pane dim fill
    [38, 108, 212],    // 11: pane active fill
    [86, 178, 255],    // 12: pane bright header/border
    [186, 236, 255],   // 13: pane lit flash highlight
    [255, 255, 255],   // 14: pure white edge glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Gently curved ultra-wide black monitor + slim silver stand (no desk!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activePane = Math.floor((t / N) * 3) % 3;
    grid.fill(0);

    // 1. Slim silver stand shaft & wide minimal foot
    for (let y = 39; y <= 51; y++) {
      for (let x = 32; x <= 35; x++) {
        grid[y * S + x] = x === 32 ? 7 : (x === 35 ? 5 : 6);
      }
    }
    for (let y = 50; y <= 53; y++) {
      const hw = y === 50 ? 9 : 13;
      for (let x = 34 - hw; x <= 33 + hw; x++) {
        grid[y * S + x] = y === 50 ? 7 : (y === 53 ? 5 : 6);
      }
    }

    // 2. Curved ultra-wide monitor body (x=6..61 -> 56px + outline = 58px -> 85.3% occ!)
    for (let x = 6; x <= 61; x++) {
      const nx = (x - 33.5) / 27.5; // -1..1
      // Gentle wrap-around concave curve: outer edges slightly taller!
      const curve = nx * nx * 2.6;
      const yTop = Math.round(21 - curve);
      const yBot = Math.round(41 + curve * 0.7);

      for (let y = yTop; y <= yBot; y++) {
        let c = 2;
        if (y === yTop) c = 4;
        else if (y === yBot && Math.abs(nx) < 0.7) c = 3;
        else if (x === 6 || x === 61) c = 3;
        else if (x >= 8 && x <= 59 && y >= yTop + 2 && y <= yBot - 3) {
          c = y > (yTop + yBot) / 2 ? 9 : 8;

          // 3 split vertical blue workspace panes: [10..24], [26..41], [43..57]
          let pane = -1;
          let px0 = 0, px1 = 0;
          if (x >= 10 && x <= 24) { pane = 0; px0 = 10; px1 = 24; }
          else if (x >= 26 && x <= 41) { pane = 1; px0 = 26; px1 = 41; }
          else if (x >= 43 && x <= 57) { pane = 2; px0 = 43; px1 = 57; }

          if (pane >= 0) {
            const pTop = yTop + 4;
            const pBot = yBot - 5;
            if (y >= pTop && y <= pBot) {
              const isAct = pane === activePane;
              if (y <= pTop + 2) {
                c = isAct ? 13 : 12;
              } else if (x === px0 || x === px1 || y === pBot) {
                c = isAct ? 12 : 10;
              } else {
                c = isAct ? 11 : 10;
                // Minimal abstract horizontal bars inside pane (no text)
                if (y === pTop + 5 && x >= px0 + 2 && x <= px1 - 3) c = isAct ? 14 : 12;
                else if (y === pTop + 8 && x >= px0 + 2 && x <= px1 - 6) c = isAct ? 13 : 12;
              }
            }
          }
        }
        grid[y * S + x] = c;
      }
    }
    // Small silver bottom center indicator dot
    grid[40 * S + 33] = 7; grid[40 * S + 34] = 6;

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ultrawidemonitor_16bit;
},
function(){
const usbhub_16bit = (() => {
  // USBドッキングハブ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 24, 40],      // 1: dark outline
    // Brushed aluminum silver body
    [98, 112, 138],    // 2: bottom shadow lip
    [144, 158, 184],   // 3: front silver mid
    [182, 196, 220],   // 4: bevel highlight
    [220, 232, 246],   // 5: top aluminum lid
    [252, 254, 255],   // 6: edge specular sheen
    // Recessed dark USB ports
    [14, 18, 28],      // 7: port inner dark
    [48, 56, 76],      // 8: port metallic rim
    [192, 152, 58],    // 9: subtle brass contact pin
    // Left blue power LED
    [20, 74, 162],     // 10: blue dim
    [72, 184, 255],    // 11: blue bright
    [220, 248, 255],   // 12: blue hot flash
    // Per-port green activity LEDs
    [20, 86, 48],      // 13: green dim
    [68, 236, 128],    // 14: green bright
    [214, 255, 226],   // 15: green hot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Long sleek oblique silver USB docking hub (strictly NO cables!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.72) % 1;
    grid.fill(0);

    // 1. Slanted brushed aluminum top lid (y=23..33, x=7..60 -> 54px + outline = 56px = 82.4% occ)
    for (let y = 23; y <= 33; y++) {
      const f = (y - 23) / 10;
      const lx = Math.round(12 - f * 5);
      const rx = Math.round(56 + f * 4);
      for (let x = lx; x <= rx; x++) {
        let c = 5;
        const diag = (x - lx) + (y - 23) * 1.4;
        if (y === 23 || y === 33) c = 6;
        else if (diag > 18 && diag < 26) c = 6;
        else if (diag > 42) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Front vertical aluminum port fascia (x=7..60, y=34..45)
    for (let y = 34; y <= 45; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!inRoundRect(x, y, 7, 33, 60, 45, 2.5)) continue;
        let c = 3;
        if (y === 34) c = 4;
        else if (y >= 44) c = 2;
        else if (x <= 8) c = 4;
        else if (x >= 59) c = 2;
        grid[y * S + x] = c;
      }
    }

    // Sequential illumination timeline: blue power LED lights first -> 4 green port LEDs left->right
    const blueOn = u >= 0.04 && u < 0.90;
    const blueHot = u >= 0.06 && u < 0.24;

    // 3. Left blue power LED (cx=12, cy=39)
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          grid[(39 + dy) * S + (12 + dx)] = blueHot ? 12 : (blueOn ? 11 : 10);
        }
      }
    }

    // 4. Four dark recessed USB ports lined neatly across front + green LED above each!
    const portXs = [18, 28, 38, 48];
    for (let i = 0; i < 4; i++) {
      const px0 = portXs[i];
      const px1 = px0 + 7;
      // Green LED centered above port
      const litT = 0.20 + i * 0.14;
      const gOn = u >= litT && u < 0.90;
      const gHot = u >= litT && u < litT + 0.10;
      grid[36 * S + (px0 + 3)] = gOn ? (gHot ? 15 : 14) : 13;
      grid[36 * S + (px0 + 4)] = gOn ? 14 : 13;

      // Recessed rectangular port opening
      for (let y = 38; y <= 42; y++) {
        for (let x = px0; x <= px1; x++) {
          let c = 7;
          if (y === 38 || x === px0 || x === px1 || y === 42) c = 8;
          else if (y === 39 && x >= px0 + 2 && x <= px1 - 2) c = 9; // brass tongue pin
          grid[y * S + x] = c;
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return usbhub_16bit;
},
function(){
const audiomixer_16bit = (() => {
  // オーディオインターフェース　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [10, 12, 22],      // 1: dark outline
    // Matte-black compact audio interface casing
    [20, 24, 38],      // 2: shadow base
    [34, 40, 58],      // 3: front faceplate charcoal
    [60, 70, 96],      // 4: top lid anodized rim
    [98, 112, 146],    // 5: specular bevel
    [14, 18, 28],      // 6: recessed well
    // Two silver cylindrical knobs
    [96, 110, 136],    // 7: silver dark lip
    [164, 180, 206],   // 8: silver mid
    [226, 236, 248],   // 9: silver bright top
    [255, 255, 255],   // 10: pure white notch / glint
    // Green-yellow vertical LED level meters
    [28, 38, 44],      // 11: unlit LED segment
    [38, 204, 96],     // 12: green lit
    [138, 248, 152],   // 13: green bright peak
    [244, 212, 54],    // 14: yellow lit
    [255, 132, 46],    // 15: top amber/red peak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawKnob(cx, cy, ang) {
    const r = 6.2;
    // Slight dark drop shadow lip
    for (let dy = -7; dy <= 8; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx, dy - 1.5) <= r + 0.6) grid[(cy + dy) * S + (cx + dx)] = 6;
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = 8;
        if (d > r - 1.2) c = (dx > 0.5 || dy > 0.5) ? 7 : 9;
        else if (dx < -1 && dy < -1) c = 9;
        else if (dx > 2 || dy > 2) c = 7;
        grid[(cy + dy) * S + (cx + dx)] = c;
      }
    }
    // Crisp dark pointer notch rotating gently
    const nx = Math.round(cx + Math.cos(ang) * 3.4);
    const ny = Math.round(cy + Math.sin(ang) * 3.4);
    grid[ny * S + nx] = 1;
    grid[Math.round(cy + Math.sin(ang) * 1.9) * S + Math.round(cx + Math.cos(ang) * 1.9)] = 6;
  }

  // Compact oblique black audio interface with 2 silver knobs & vertical green/yellow VU meters (no wires!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    // 1. Slanted brushed top plate (x=8..59 -> 52px + outline = 54px -> 79.4% occ)
    for (let y = 18; y <= 27; y++) {
      const f = (y - 18) / 9;
      const lx = Math.round(13 - f * 5);
      const rx = Math.round(55 + f * 4);
      for (let x = lx; x <= rx; x++) {
        grid[y * S + x] = (y === 18 || y === 27) ? 5 : 4;
      }
    }

    // 2. Front faceplate (x=8..59, y=28..49)
    for (let y = 28; y <= 49; y++) {
      for (let x = 8; x <= 59; x++) {
        if (!inRoundRect(x, y, 8, 27, 59, 49, 3)) continue;
        let c = 3;
        if (y === 28) c = 4;
        else if (y >= 47) c = 2;
        else if (x === 8) c = 4;
        else if (x === 59) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 3. Two plump silver rotary knobs on left & center
    const k1Ang = -Math.PI * 0.75 + Math.sin(ph) * 0.5;
    const k2Ang = -Math.PI * 0.55 - Math.cos(ph) * 0.45;
    drawKnob(20, 38, k1Ang);
    drawKnob(36, 38, k2Ang);

    // 4. Vertical dual green->yellow->orange VU level meters on right!
    const l1 = Math.max(1, Math.min(6, Math.round(3.5 + 2.3 * Math.sin(ph * 2))));
    const l2 = Math.max(1, Math.min(6, Math.round(3.2 + 2.4 * Math.cos(ph * 3 + 0.8))));

    // Meter recessed housing
    for (let y = 30; y <= 46; y++) {
      for (let x = 46; x <= 55; x++) grid[y * S + x] = 6;
    }

    const levels = [l1, l2];
    const barXs = [47, 52];
    for (let b = 0; b < 2; b++) {
      const lv = levels[b];
      const bx = barXs[b];
      for (let s = 0; s < 6; s++) {
        const sy = 44 - s * 2.5;
        const y0 = Math.round(sy);
        let col = 11;
        if (s < lv) {
          if (s <= 2) col = s === lv - 1 ? 13 : 12;
          else if (s <= 4) col = 14;
          else col = 15;
        }
        grid[y0 * S + bx] = col;
        grid[y0 * S + bx + 1] = col;
        grid[y0 * S + bx + 2] = col;
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return audiomixer_16bit;
},
function(){
const condensermic_16bit = (() => {
  // 卓上コンデンサーマイク　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 14, 24],      // 1: dark outline
    // Matte-black cylindrical mic body & base
    [22, 26, 38],      // 2: body deep shadow
    [38, 44, 62],      // 3: body mid charcoal
    [68, 78, 108],     // 4: body specular cylinder edge
    [108, 122, 158],   // 5: body bright highlight
    // Silver wire-mesh grille head
    [82, 94, 118],     // 6: mesh dark hole
    [126, 142, 170],   // 7: mesh shadow silver
    [176, 192, 218],   // 8: mesh mid silver
    [226, 236, 248],   // 9: mesh bright sheen
    [255, 255, 255],   // 10: mesh pure white glint
    // Red pulsing recording LED
    [128, 22, 32],     // 11: red dim
    [242, 54, 64],     // 12: red bright
    [255, 196, 192],   // 13: red peak glow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Desktop condenser mic on short round pedestal (height y=8..59 -> 52px + outline = 54px = 79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(ph);
    const sheenX = 25 + Math.sin(ph) * 8;
    grid.fill(0);

    const cx = 34;

    // 1. Short heavy circular pedestal base (y=51..59)
    for (let y = 51; y <= 59; y++) {
      for (let x = 18; x <= 50; x++) {
        const nd = Math.hypot((x - cx) / 15.5, (y - 54.5) / 4.2);
        if (nd <= 1.0) {
          let c = 3;
          if (y >= 57 || x > 42) c = 2;
          else if (y <= 52 || x < 28) c = 4;
          if (y === 51 && x > 24 && x < 42) c = 5;
          grid[y * S + x] = c;
        }
      }
    }
    // Short silver center stand stem
    for (let y = 45; y <= 53; y++) {
      for (let x = 31; x <= 37; x++) {
        grid[y * S + x] = x <= 32 ? 9 : (x >= 36 ? 7 : 8);
      }
    }

    // 2. U-yoke cradle arms flanking the microphone body
    for (let y = 34; y <= 48; y++) {
      if (y >= 46) {
        for (let x = 22; x <= 46; x++) grid[y * S + x] = y === 48 ? 2 : 3;
      } else {
        grid[y * S + 21] = 4; grid[y * S + 22] = 3; grid[y * S + 23] = 2;
        grid[y * S + 45] = 3; grid[y * S + 46] = 2; grid[y * S + 47] = 2;
      }
    }
    // Small silver side pivot knobs
    for (let dy = -1; dy <= 1; dy++) {
      grid[(35 + dy) * S + 20] = 8;
      grid[(35 + dy) * S + 48] = 7;
    }

    // 3. Matte-black cylindrical mic body (x=26..42, y=26..44)
    for (let y = 26; y <= 44; y++) {
      for (let x = 26; x <= 42; x++) {
        let c = 3;
        if (x <= 28) c = 4;
        else if (x === 29) c = 5;
        else if (x >= 39) c = 2;
        if (y === 44) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Horizontal chrome collar ring separating body and mesh head
    for (let x = 25; x <= 43; x++) {
      grid[25 * S + x] = x < 31 ? 10 : (x > 39 ? 7 : 9);
      grid[26 * S + x] = x < 31 ? 9 : 7;
    }

    // 4. Rounded silver wire-mesh capsule head (x=25..43, y=9..24)
    for (let y = 9; y <= 24; y++) {
      for (let x = 25; x <= 43; x++) {
        const dx = x - cx;
        const dy = Math.min(0, y - 18);
        const inside = y >= 18 || Math.hypot(dx, dy) <= 9.2;
        if (!inside) continue;
        // Crosshatch metallic wire mesh pattern
        const meshHole = ((x + y) % 2 === 0) && ((x - y + 40) % 2 === 0);
        const nx = dx / 9.2;
        const dSheen = Math.abs(x - sheenX);
        let c = 8;
        if (dSheen < 2.2) c = meshHole ? 9 : 10;
        else if (dSheen < 4.2 && nx < 0.3) c = meshHole ? 8 : 9;
        else if (nx > 0.45) c = meshHole ? 6 : 7;
        else if (nx < -0.35) c = meshHole ? 8 : 9;
        else c = meshHole ? 6 : 8;
        grid[y * S + x] = c;
      }
    }

    // 5. Softly pulsing red recording LED on mic front (cx=34, cy=33)
    const ledC = pulse > 0.65 ? 13 : (pulse > 0.25 ? 12 : 11);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          grid[(33 + dy) * S + (cx + dx)] = (dx === 0 && dy === 0) ? ledC : (pulse > 0.55 ? 12 : 11);
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return condensermic_16bit;
},
function(){
const ringlight_16bit = (() => {
  // 卓上リングライト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [14, 16, 26];
  const POLE_DK = [24, 28, 42];
  const POLE_MID = [48, 56, 78];
  const POLE_HI = [98, 112, 146];
  const RING_RIM_DK = [58, 66, 86];
  const RING_RIM_HI = [128, 142, 174];

  const WARM_MID = [255, 206, 128];
  const WARM_HI = [255, 236, 186];
  const WARM_EDGE = [238, 162, 82];

  const COOL_MID = [244, 250, 255];
  const COOL_HI = [255, 255, 255];
  const COOL_EDGE = [194, 222, 248];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  // Ring light on slender black stand pole & base (no people, no desk!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Smooth color temperature shift: 0 = soft warm peach-amber <-> 1 = crisp pure daylight white
    const temp = 0.5 - 0.5 * Math.cos(ph);
    data.fill(0);

    const midCol = mix(WARM_MID, COOL_MID, temp);
    const hiCol = mix(WARM_HI, COOL_HI, temp);
    const edgeCol = mix(WARM_EDGE, COOL_EDGE, temp);

    const cx = 33.5, cy = 24.5;
    const rOut = 16.5;
    const rIn = 10.6;

    // 1. Round weighted black base & thin pole (y=40..59 -> total span y=8..59 = 52px = 76.5% occ)
    for (let y = 52; y <= 59; y++) {
      for (let x = 20; x <= 47; x++) {
        const nd = Math.hypot((x - cx) / 13.5, (y - 55.5) / 3.6);
        if (nd <= 1.0) {
          let rgb;
          if (nd > 0.85) rgb = K_OUT;
          else if (y >= 57) rgb = POLE_DK;
          else if (y <= 53) rgb = POLE_HI;
          else rgb = POLE_MID;
          const o = (y * S + x) * 4;
          data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
        }
      }
    }
    // Slender vertical pole + small mount collar
    for (let y = 40; y <= 54; y++) {
      for (let x = 31; x <= 36; x++) {
        let rgb;
        if (x === 31 || x === 36) rgb = K_OUT;
        else if (x === 32) rgb = POLE_HI;
        else if (x === 35) rgb = POLE_DK;
        else rgb = POLE_MID;
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    // Collar knob right under ring
    for (let y = 41; y <= 44; y++) {
      for (let x = 29; x <= 38; x++) {
        const rgb = (y === 41 || y === 44 || x === 29 || x === 38) ? K_OUT : (y === 42 ? POLE_HI : POLE_MID);
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    // 2. Luminous circular ring light head
    for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
      for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOut + 1.1 || d < rIn - 1.1) continue;

        let rgb;
        if (d > rOut || d < rIn) {
          rgb = K_OUT;
        } else if (d > rOut - 1.3 || d < rIn + 1.1) {
          rgb = dy < 0 ? RING_RIM_HI : RING_RIM_DK;
        } else {
          // Glowing diffuser tube inside ring
          const midD = (rOut + rIn) * 0.5;
          const distCenter = Math.abs(d - midD);
          if (distCenter < 1.3) rgb = hiCol;
          else if (distCenter < 2.2) rgb = midCol;
          else rgb = edgeCol;
        }
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ringlight_16bit;
},
function(){
const ssddrive_16bit = (() => {
  // 外付けSSD　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [10, 14, 28];
  const LIP = [16, 26, 54];
  const BASE = [30, 48, 92];
  const GROOVE = [20, 34, 68];
  const RIM_HI = [78, 108, 168];
  const SHEEN = [194, 224, 255];
  const WHITE = [255, 255, 255];
  const LED_OFF = [22, 46, 98];
  const LED_ON = [76, 188, 255];
  const LED_HOT = [228, 250, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Slim rounded dark-navy brushed aluminum portable SSD (no cables!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Blink communication LED quickly 3 times in first half of loop
    const ledBlink = (t >= 0 && t < 3) || (t >= 6 && t < 9) || (t >= 12 && t < 15);
    const ledHot = (t === 1 || t === 7 || t === 13);
    // Diagonal white metallic sheen glides smoothly across body
    const sweep = -10 + ((t / N) + 0.30) % 1 * 96;
    data.fill(0);

    // Wide slim rounded slab: x=7..60 (54px -> 79.4% occ), y=20..48
    const x0 = 7, y0 = 20, x1 = 60, y1 = 48, rad = 8;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, rad)) continue;
        const inner = inRoundRect(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, rad - 1);
        let rgb;
        if (!inner) {
          rgb = K_OUT;
        } else {
          rgb = BASE;
          if (y >= y1 - 4) rgb = LIP;          // slim metallic side thickness lip
          else if (y === y1 - 5 && x >= x0 + 6 && x <= x1 - 6) rgb = RIM_HI;
          else if (y === y0 + 1) rgb = RIM_HI;
          else if (x === x0 + 1 && y < y1 - 4) rgb = RIM_HI;
          else {
            // Subtle brushed aluminum grip grooves (sleek industrial detail!)
            if ((y === 27 || y === 31 || y === 35 || y === 39) && x >= 15 && x <= 44) {
              rgb = GROOVE;
            }
          }

          // Smooth diagonal metallic sheen gliding across top aluminum surface
          if (y < y1 - 4) {
            const d = Math.abs((x + (y - 32) * 0.6) - sweep);
            if (d < 2.2) rgb = mix(rgb, WHITE, 0.85);
            else if (d < 5.5) rgb = mix(rgb, SHEEN, (5.5 - d) / 3.3 * 0.6);
          }

          // Small sleek recessed port seam hint on right rim edge (no cable)
          if (x >= x1 - 1 && y >= 31 && y <= 36) rgb = K_OUT;

          // Blue blinking communication LED near right end of top surface (cx=52, cy=33)
          const ld = Math.hypot(x - 52, y - 33);
          if (ld <= 2.4) {
            rgb = ledHot ? LED_HOT : (ledBlink ? LED_ON : LED_OFF);
          } else if (ledBlink && ld <= 3.8) {
            rgb = mix(rgb, LED_ON, 0.45);
          }
        }
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ssddrive_16bit;
},
function(){
const devboard_16bit = (() => {
  // シングルボード計算機　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 18],      // 1: dark outline
    // Emerald green PCB board
    [18, 72, 42],      // 2: PCB side thickness / shadow
    [28, 126, 66],     // 3: PCB rich green base
    [54, 174, 92],     // 4: PCB upper bevel / trace highlight
    [98, 214, 126],    // 5: PCB bright copper trace
    // Gold mounting hole rings
    [174, 124, 24],    // 6: gold dark
    [248, 206, 72],    // 7: gold bright
    // Black central CPU IC chip
    [18, 22, 32],      // 8: chip matte black
    [48, 56, 76],      // 9: chip top bevel
    [82, 94, 122],     // 10: chip specular glint
    // Silver port blocks & GPIO pin headers
    [96, 110, 136],    // 11: silver shadow
    [168, 184, 210],   // 12: silver mid
    [232, 242, 255],   // 13: silver highlight
    // Blinking green & red status LEDs
    [20, 82, 44],      // 14: green dim
    [96, 255, 138],    // 15: green bright
    [124, 24, 30],     // 16: red dim
    [255, 76, 82],     // 17: red bright
    [255, 232, 224],   // 18: hot LED flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Oblique top-down emerald single-board computer PCB (no wires, no enclosure box!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gOn = (t % 8) < 4;
    const rOn = !gOn;
    const hot = (t % 4) === 0;
    grid.fill(0);

    // 1. Thick dark-green PCB slab edge (x=8..59 -> 52px + outline = 54px -> 79.4% occ)
    for (let y = 16; y <= 52; y++) {
      for (let x = 8; x <= 59; x++) {
        if (!inRoundRect(x, y, 8, 16, 59, 52, 4)) continue;
        let c = 3;
        if (y >= 49) c = 2;
        else if (y === 16 || x === 8) c = 4;
        else if (y === 48) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Subtle etched PCB copper trace lines
    for (let x = 16; x <= 46; x++) {
      if (x < 24 || x > 38) grid[33 * S + x] = 5;
    }
    for (let y = 26; y <= 44; y++) {
      if (y < 29 || y > 41) grid[y * S + 31] = 5;
    }
    for (let x = 18; x <= 26; x++) grid[42 * S + x] = 5;
    for (let x = 39; x <= 48; x++) grid[39 * S + x] = 5;

    // 3. Corner golden mounting rings
    const holes = [[12, 20], [55, 20], [12, 44], [55, 44]];
    for (const [hx, hy] of holes) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.3 && d >= 1.1) grid[(hy + dy) * S + (hx + dx)] = (dx < 0 && dy < 0) ? 7 : 6;
          else if (d < 1.1) grid[(hy + dy) * S + (hx + dx)] = 0; // actual punched hole!
        }
      }
    }

    // 4. Top GPIO silver pin header row (double row of pins)
    for (let y = 18; y <= 23; y++) {
      for (let x = 18; x <= 43; x++) grid[y * S + x] = 8;
    }
    for (let x = 19; x <= 42; x += 3) {
      grid[19 * S + x] = 13; grid[20 * S + x] = 12;
      grid[22 * S + x] = 13; grid[23 * S + x] = 11;
    }

    // 5. Right-side brushed silver I/O port blocks
    for (let y = 26; y <= 36; y++) {
      for (let x = 49; x <= 58; x++) {
        grid[y * S + x] = y <= 28 ? 13 : (y >= 35 || x === 58 ? 11 : 12);
      }
    }
    for (let y = 39; y <= 46; y++) {
      for (let x = 49; x <= 57; x++) {
        grid[y * S + x] = y <= 40 ? 13 : (y >= 45 || x === 57 ? 11 : 12);
      }
    }

    // 6. Central black square CPU processor chip with silver gull-wing pins
    for (let i = 26; i <= 38; i += 2) {
      grid[27 * S + i] = 12; grid[41 * S + i] = 11;
      grid[(i + 2) * S + 24] = 12; grid[(i + 2) * S + 39] = 11;
    }
    for (let y = 28; y <= 40; y++) {
      for (let x = 25; x <= 38; x++) {
        let c = 8;
        if (y === 28 || x === 25) c = 9;
        if (y === 29 && x >= 27 && x <= 33) c = 10;
        if (x === 38 || y === 40) c = 1;
        grid[y * S + x] = c;
      }
    }

    // 7. Tiny alternating green & red status LEDs on left PCB edge
    grid[38 * S + 12] = gOn ? (hot ? 18 : 15) : 14;
    grid[38 * S + 13] = gOn ? 15 : 14;
    grid[38 * S + 14] = gOn ? 15 : 14;
    grid[35 * S + 12] = rOn ? (hot ? 18 : 17) : 16;
    grid[35 * S + 13] = rOn ? 17 : 16;
    grid[35 * S + 14] = rOn ? 17 : 16;

    // Tiny silver capacitor/connector on bottom-left
    for (let y = 26; y <= 31; y++) {
      for (let x = 11; x <= 17; x++) grid[y * S + x] = y === 26 ? 13 : 12;
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return devboard_16bit;
},
function(){
const ergomouse_16bit = (() => {
  // 縦型エルゴマウス　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [10, 12, 22],      // 1: dark outline
    // Matte black & cool gray vertical ergonomic shell
    [22, 26, 38],      // 2: deep shadow base
    [38, 44, 62],      // 3: black grip body
    [66, 76, 102],     // 4: charcoal bevel
    [118, 130, 160],   // 5: slate-gray sculpted side saddle
    [170, 184, 212],   // 6: gray highlight ridge
    // Silver scroll wheel
    [82, 96, 122],     // 7: wheel groove shadow
    [176, 192, 218],   // 8: wheel mid silver
    [244, 248, 255],   // 9: wheel top specular
    // Glowing blue curve accent strip
    [20, 74, 168],     // 10: blue strip dim
    [54, 164, 255],    // 11: blue strip bright
    [206, 244, 255],   // 12: blue strip pulse peak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Sculpted right-facing vertical ergonomic mouse (distinctive thumb scoop & front scroll hump!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.cos(ph);
    grid.fill(0);

    // 1. Wide curved ergonomic flat base plate (x=10..57 -> 48px, y=49..57)
    for (let y = 49; y <= 57; y++) {
      const f = (y - 49) / 8;
      const lx = Math.round(11 + (f > 0.7 ? 2 : 0));
      const rx = Math.round(55 + Math.sin(f * Math.PI) * 2 - (f > 0.7 ? 2 : 0));
      for (let x = lx; x <= rx; x++) {
        let c = y >= 54 ? 2 : 3;
        if (y === 49) c = 4;
        else if (y === 50 && x < 28) c = 5;
        grid[y * S + x] = c;
      }
    }

    // 2. Asymmetrical vertical handshake dome (palm rest sloping smoothly from left, steep click face right!)
    // Total bbox height y=10..58 -> 49px + outline = 51px = 75.0% occ
    for (let y = 10; y <= 50; y++) {
      const v = (y - 10) / 40; // 0=top arch, 1=base
      // Left contour: rounded high thumb-scoop bulge leaning right!
      const lx = Math.round(28 - Math.pow(v, 0.72) * 16 - Math.sin(v * Math.PI) * 3.5);
      // Right contour: bulbous tall vertical grip curving steeper down toward front nose!
      const rx = Math.round(35 + Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.5) * 18 + (v > 0.75 ? (v - 0.75) * 12 : 0));
      for (let x = lx; x <= rx; x++) {
        const u = (x - lx) / Math.max(1, rx - lx); // 0=left palm/thumb, 1=right front buttons
        let c = 3;

        // Soft cool-gray thumb scoop saddle on left face
        if (u > 0.08 && u < 0.44 && v > 0.14 && v < 0.90) {
          c = (v < 0.34 || u < 0.22) ? 6 : 5;
          // Recessed sculpted thumb rest groove
          if (v > 0.46 && v < 0.74 && u > 0.18 && u < 0.38) c = 4;
        } else if (u <= 0.08) {
          c = v < 0.55 ? 4 : 2;
        } else if (u >= 0.86 || v > 0.90) {
          c = 2;
        }

        // Top rounded click peak highlight
        if (v < 0.14 && u > 0.25 && u < 0.82) c = 5;

        // Crisp vertical button-split seam near front right
        if (Math.abs(u - 0.74) < 0.032 && v > 0.08 && v < 0.88) c = 2;

        // Curved glowing cyan-blue LED ribbon sweeping along the ergonomic ridge!
        const ledCurve = 0.52 + Math.sin(v * Math.PI) * 0.07;
        if (Math.abs(u - ledCurve) < 0.055 && v > 0.06 && v < 0.94) {
          c = glow > 0.65 ? 12 : (glow > 0.25 ? 11 : 10);
        }

        grid[y * S + x] = c;
      }
    }

    // 3. Recessed housing + prominent silver notched scroll wheel spinning on upper-right slope!
    const wShift = Math.floor((t / N) * 12) % 3;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -3; dx <= 4; dx++) {
        const d = Math.hypot((dx - 0.5) / 3.4, dy / 5.8);
        if (d <= 1.15 && d > 0.95) {
          grid[(25 + dy) * S + (49 + dx)] = 2;
        } else if (d <= 0.95) {
          const isGroove = ((dy + 6 + wShift) % 3) === 0;
          let c = isGroove ? 7 : 8;
          if (dy < -1 && !isGroove) c = 9;
          else if (dx >= 3) c = 7;
          grid[(25 + dy) * S + (49 + dx)] = c;
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ergomouse_16bit;
}
]);
