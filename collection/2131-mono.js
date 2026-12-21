window.pixelBatch("2131-mono",[
function(){
const waterdispenser_mono = (() => {
  // ウォーターサーバー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;
  // 0 empty, 1 white, 2 black, 3 blue water bottle interior
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);
      let val = 0;

      // Inverted large ribbed blue water jug (y 16..63)
      if (y >= 16 && y <= 63) {
        let hw = 25.5;
        if (y < 23) hw = 25.5 * Math.sqrt(Math.max(0.2, 1 - Math.pow((23 - y) / 7.5, 2)));
        else if (y > 53) hw = 25.5 - (y - 53) * 0.9;
        if (adx <= hw) {
          const isRib = (y === 31 || y === 39 || y === 47);
          if (adx > hw - 2.6 || y < 18.5 || (isRib && adx > hw - 6)) val = 2;
          else if (isRib) val = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
          else val = 3; // water interior (bubbles animate here)
        }
      }

      // Vertical white freestanding water dispenser cabinet (x 44..112, y 59..139)
      if (x >= 44 && x <= 112 && y >= 59 && y <= 139) {
        const botFeet = y > 134 && adx < 20;
        if (botFeet) continue;
        if (x < 47 || x > 109 || y < 62 || y > 136) {
          val = 2;
        } else if (y < 69) {
          // Bottle seating collar & top rim ledge
          val = bayer[y & 3][x & 3] < (y < 65 ? 1.5 : 6.0) ? 2 : 1;
        } else if (x >= 53 && x <= 103 && y >= 75 && y <= 107) {
          // Recessed dispensing alcove bay
          if (x < 56 || x > 100 || y < 78 || y > 104) val = 2;
          else if (y >= 98) {
            // Slotted drip tray grate floor
            const slot = (x % 4 === 0);
            val = (y === 98 || slot) ? 2 : (bayer[y & 3][x & 3] < 5.5 ? 2 : 1);
          } else {
            // Subtle cool shaded alcove backdrop
            const dens = (y < 83 ? 4.8 : 2.2) + (dx > 10 ? 1.5 : 0);
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        } else if (x >= 53 && x <= 103 && y >= 111 && y <= 131) {
          // Lower recessed cabinet panel door
          if (x < 55 || x > 101 || y < 113 || y > 129) val = 2;
          else val = bayer[y & 3][x & 3] < (x < 68 ? 0.5 : 2.6) ? 2 : 1;
        } else {
          // Crisp white side casing with delicate right shadow
          const dens = dx > 20 ? 5.2 : dx < -20 ? 0.4 : 1.4;
          val = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawLever(lx, ly, isDark) {
    for (let j = -8; j <= 8; j++) {
      for (let i = -7; i <= 7; i++) {
        const d = Math.hypot(i / 6.5, j / 8);
        if (d <= 1.0) {
          if (d > 0.72) plot(lx + i, ly + j, BLACK);
          else if (i < -1 && j < 1) plot(lx + i, ly + j, WHITE);
          else {
            const dens = isDark ? 10.5 : 6.2;
            plot(lx + i, ly + j, bayer[(ly + j) & 3][(lx + i) & 3] < dens ? BLACK : WHITE);
          }
        }
      }
    }
    // Thin spout nozzle underneath paddle
    for (let j = 7; j <= 11; j++) {
      for (let i = -2; i <= 2; i++) plot(lx + i, ly + j, Math.abs(i) === 2 ? BLACK : WHITE);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const tap = Math.round(4.5 * pulse(t, 5, 10, 23, 28));

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) { data[rowOff + x] = v === 2 ? BLACK : WHITE; continue; }

        const nx = (x - cx) / 25.5;
        // Cool light blue water bottle Bayer shade with gleaming vertical specular strip
        let dens = 4.2 + (nx + 0.3) * 4.8;
        if (nx > -0.66 && nx < -0.32 && y > 22 && y < 56) dens = 0; // crisp white curved reflection
        if (y > 50) dens += 2.2;
        data[rowOff + x] = bayer[y & 3][x & 3] < clamp(dens, 0, 13) ? BLACK : WHITE;
      }
    }

    // Three rising crisp bubbles inside the blue water jug
    for (let i = 0; i < 3; i++) {
      const rise = t - 9 - i * 6;
      if (rise < 0 || rise > 16) continue;
      const bx = Math.round(cx + 3 + Math.sin(rise * 0.6 + i) * 5.5);
      const by = Math.round(54 - rise * 1.95);
      const r = 3.2 + (i & 1) * 1.4;
      for (let j = -5; j <= 5; j++) {
        for (let k = -5; k <= 5; k++) {
          const d = Math.hypot(k, j);
          if (d <= r && by + j >= 20 && by + j <= 57) {
            plot(bx + k, by + j, d > r - 1.3 ? BLACK : WHITE);
          }
        }
      }
    }

    // Left hot-water lever (static, darker) & right cold-water lever (animates downward)
    drawLever(67, 86, true);
    drawLever(89, 86 + tap, false);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return waterdispenser_mono;
},
function(){
const condenserunit_mono = (() => {
  // エアコンの室外機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Static metal housing box, right louvered vents, pipe valves, bottom mounting feet
  // 0 empty, 1 white, 2 black, 3 dark recessed fan pit
  const base = new Uint8Array(size * size);
  const fanCX = 60, fanCY = 77, fanR = 31;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Two short sturdy mounting feet at bottom left/right
      if (y >= 117 && y <= 130 && ((x >= 26 && x <= 50) || (x >= 102 && x <= 126))) {
        val = (y > 126 || x < 29 || (x > 47 && x < 105) || x > 123) ? 2 :
          (bayer[y & 3][x & 3] < (y > 122 ? 9.5 : 5.5) ? 2 : 1);
      }

      // Side pipe valve block protruding on far right
      if (x >= 132 && x <= 141 && y >= 76 && y <= 112) {
        if (x > 138 || y < 79 || y > 109 || Math.abs(y - 94) < 1.5) val = 2;
        else val = bayer[y & 3][x & 3] < 6.5 ? 2 : 1;
      }

      // Main horizontal white metal condenser cabinet (x 16..134, y 34..119)
      if (x >= 16 && x <= 134 && y >= 34 && y <= 119) {
        const corner = (x < 19 || x > 131) && (y < 37 || y > 116);
        if (!corner) {
          if (x < 19 || x > 131 || y < 37 || y > 116) val = 2;
          else if (y < 43) {
            // Top bright lid overhang strip
            val = y === 42 ? 2 : (bayer[y & 3][x & 3] < 0.8 ? 2 : 1);
          } else if (x > 99) {
            // Right service panel with crisp horizontal louvered slots
            const isDivider = Math.abs(x - 101) < 1.4;
            const slot = y >= 50 && y <= 106 && x >= 108 && x <= 125 && ((y - 50) % 7 < 2);
            if (isDivider || slot) val = 2;
            else val = bayer[y & 3][x & 3] < (y > 108 ? 4.8 : 1.5) ? 2 : 1;
          } else {
            // Front fan housing face
            const df = Math.hypot(x - fanCX, y - fanCY);
            if (df <= fanR + 3.0) {
              if (df > fanR) val = 2;
              else val = 3; // dark circular recess for spinning 3-blade rotor
            } else {
              val = bayer[y & 3][x & 3] < (y > 109 ? 4.2 : 0.6) ? 2 : 1;
            }
          }
        }
      }

      base[idx] = val;
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const angle = Math.PI * (1 - Math.cos(Math.PI * t / 48));

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) { data[rowOff + x] = v === 2 ? BLACK : WHITE; continue; }

        const dx = x - fanCX;
        const dy = y - fanCY;
        const r = Math.hypot(dx, dy);
        const theta = Math.atan2(dy, dx) - angle;

        // Spinning 3 broad curved propeller blades inside dark circular fan pit
        let onBlade = false;
        let bladeShade = 5.5;
        for (let b = 0; b < 3; b++) {
          let a = theta - b * (Math.PI * 2 / 3) - r * 0.015;
          a = ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          if (Math.abs(a) < 0.42 && r > 6 && r < 29) {
            onBlade = true;
            bladeShade = a < 0 ? 1.8 : 6.2;
            break;
          }
        }

        let px = onBlade ? (bayer[y & 3][x & 3] < bladeShade ? BLACK : WHITE) : BLACK;

        // Center fan motor hub
        if (r <= 8.5) {
          px = r > 6.5 ? BLACK : (dx < -1 && dy < -1 ? WHITE : (bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE));
        }

        // Crisp concentric circular & radial thin wire safety guard grille overlay
        const onRing = (Math.abs(r - 13) < 0.85 || Math.abs(r - 21) < 0.85 || Math.abs(r - 28.5) < 0.85);
        const onCross = (Math.abs(dx) < 0.9 || Math.abs(dy) < 0.9);
        if (onRing || onCross) px = WHITE;

        data[rowOff + x] = px;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return condenserunit_mono;
},
function(){
const soupspoon_mono = (() => {
  // れんげ　12fps・38コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Static white porcelain soup spoon (renge) tilted from deep lower-left bowl to upper-right handle
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Sweeping curved sturdy porcelain handle rising from bowl (78,91) to tip (132,26)
      const dH = distSeg(x, y, 79, 91, 131, 27);
      const tH = clamp(((x - 79) * 52 + (y - 91) * -64) / (52 * 52 + 64 * 64), 0, 1);
      const hw = 10.5 - Math.sin(tH * Math.PI) * 1.6;
      if (dH <= hw) {
        if (dH > hw - 2.7) val = 2;
        else {
          const perp = (x - 79) * 0.77 + (y - 91) * 0.63;
          val = bayer[y & 3][x & 3] < (perp > 3.2 ? 4.8 : 0.4) ? 2 : 1;
        }
      }

      // Deep oval porcelain bowl at lower-left (center 56, 98)
      const bx = (x - 56) * 0.90 + (y - 98) * -0.43;
      const by = (x - 56) * 0.43 + (y - 98) * 0.90;
      const bowlOut = Math.hypot(bx / 38, by / 25);
      const bowlFoot = Math.hypot((x - 58) / 31, (y - 109) / 21);
      if (bowlOut <= 1.0 || (bowlFoot <= 1.0 && y > 100)) {
        if (bowlOut <= 1.0) {
          const rimIn = Math.hypot(bx / 31, by / 18.5);
          if (bowlOut > 0.91 && rimIn > 0.85) {
            val = 2;
          } else if (Math.abs(rimIn - 0.98) < 0.08 && by < 10) {
            // Classic decorative cobalt-blue thin rim line inside mouth of white porcelain renge!
            val = bayer[y & 3][x & 3] < 11.5 ? 2 : 1;
          } else if (rimIn < 0.98) {
            // Smooth deep concave interior basin shading
            const dens = (by < -2 ? 4.2 : 1.0) + Math.max(0, bx / 30) * 2.2;
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          } else {
            val = 1; // crisp white ceramic lip
          }
        } else {
          // Outer rounded porcelain belly beneath bowl
          if (bowlFoot > 0.89) val = 2;
          else val = bayer[y & 3][x & 3] < (y > 118 ? 6.2 : 3.2) ? 2 : 1;
        }
      }

      // Clean inner rim blue stripe sweeping cleanly along lower lip curve too
      const rimBlue = Math.abs(Math.hypot(bx / 30, by / 18) - 1.0);
      if (bowlOut < 0.91 && rimBlue < 0.07) {
        val = bayer[y & 3][x & 3] < 12.0 ? 2 : 1;
      }

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const px0 = 116, py0 = 44;

  return function(frame = 0) {
    const t = ((frame | 0) % 38 + 38) % 38;
    const scoop = pulse(t, 3, 14, 16, 32);
    const angle = 0.14 * scoop;
    const dyShift = Math.round(4 * scoop);
    const c = Math.cos(angle), s = Math.sin(angle);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - py0 - dyShift;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px0;
        const sx = Math.round(c * dx + s * dy + px0);
        const sy = Math.round(-s * dx + c * dy + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Bright glossy porcelain highlight moving across inner spoon basin
    if (scoop > 0.05) {
      const gx = 46 + Math.round(14 * scoop);
      const gy = 104 - Math.round(10 * scoop);
      for (let j = -2; j <= 2; j++) {
        for (let i = -5; i <= 5; i++) {
          if (Math.hypot(i / 5, j / 2) <= 1.0) plot(gx + i, gy + j, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return soupspoon_mono;
},
function(){
const floursieve_mono = (() => {
  // 粉ふるい　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 64;
  // 0 empty, 1 white, 2 black, 3 inside open cup mouth
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);
      let val = 0;

      // Angular right-side silver handle frame (x 100..136, y 53..114)
      if (x >= 100 && x <= 136 && y >= 53 && y <= 114) {
        const inTop = y <= 63;
        const inBot = y >= 104;
        const inRight = x >= 125;
        if (inTop || inBot || inRight) {
          const edge = y < 56 || y > 111 || x > 133 || (!inTop && !inBot && x < 128) || (inTop && y > 60 && x < 125) || (inBot && y < 107 && x < 125);
          val = edge ? 2 : (bayer[y & 3][x & 3] < (x > 130 ? 6.5 : 1.5) ? 2 : 1);
        }
      }

      // Main stainless-steel cylindrical sifter body (x 23..105, y 42..126)
      const topOut = Math.hypot(dx / 41, (y - 45) / 14);
      const topIn = Math.hypot(dx / 35, (y - 45.5) / 10.5);
      const botOut = Math.hypot(dx / 39, (y - 118) / 13);

      if (topOut <= 1.0 && y >= 30 && y <= 60) {
        if (topOut > 0.91 || (topIn >= 0.90 && topIn <= 1.02)) val = 2;
        else if (topIn < 0.90) val = 3; // dark concave interior with spinning blade
        else val = 1;
      } else if (y >= 46 && y <= 122 && adx <= 40.5) {
        if (adx > 37.6 || y === 103 || y === 106 || (botOut > 0.90 && y > 115)) {
          val = 2;
        } else if (y > 106) {
          // Fine cross-hatched wire mesh screen band along bottom skirt!
          const mesh = ((x % 3 === 0) || (y % 3 === 0));
          const dens = mesh ? 13 : 2.5;
          val = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          // Gleaming vertical brushed steel cylinder columns
          const nx = dx / 38;
          let dens = 2.6 + (nx + 0.3) * 6.2;
          if (nx > -0.68 && nx < -0.32) dens = 0; // crisp white reflection band
          if (nx > 0.42 && nx < 0.56) dens = 1.2; // secondary rim highlight
          if (nx < -0.78) dens = 5.5;
          // Recessed decorative horizontal steel crimp ribs
          if (Math.abs(y - 68) < 1.3 || Math.abs(y - 98) < 1.3) dens = 12;
          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      } else if (y > 121 && botOut <= 1.0) {
        val = botOut > 0.88 ? 2 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1);
      }

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const press = pulse(t, 4, 10, 12, 17) + pulse(t, 18, 23, 24, 30);
    const leverX = 112 + Math.round(10 * press);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v !== 3) { data[rowOff + x] = v === 2 ? BLACK : WHITE; continue; }
        // Dark interior concave cup mouth
        const iy = (y - 36) / 20;
        data[rowOff + x] = bayer[y & 3][x & 3] < clamp(12.2 - iy * 4.5, 6, 14) ? BLACK : WHITE;
      }
    }

    // Movable vertical squeeze trigger lever bar inside handle
    for (let y = 63; y <= 104; y++) {
      for (let x = leverX - 4; x <= leverX + 4; x++) {
        const edge = Math.abs(x - leverX) > 2;
        plot(x, y, edge ? BLACK : (x < leverX ? WHITE : BLACK));
      }
    }

    // Rotating internal wire agitator paddle bar inside top mouth
    const ang = Math.PI * (Math.min(1, Math.max(0, (t - 4) / 9)) + Math.min(1, Math.max(0, (t - 18) / 7)));
    const bx = Math.round(24 * Math.cos(ang));
    const by = Math.round(6 * Math.sin(ang));
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * 2 - 1;
      const px = Math.round(cx + bx * u);
      const py = Math.round(45.5 + by * u);
      plot(px, py - 1, WHITE);
      plot(px, py, WHITE);
      plot(px, py + 1, BLACK);
    }
    // Central spindle cap
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const d = Math.hypot(i, j);
        if (d <= 4.0) plot(cx + i, 45 + j, d > 2.4 ? BLACK : WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floursieve_mono;
},
function(){
const earthenpot_mono = (() => {
  // 土鍋　12fps・44コマ（完全2色・alpha 0/255）
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78;
  // Static stout earthenware clay pot body & two ear handles (mimi)
  const potBase = new Uint8Array(size * size);
  // Animated pale sandy domed lid with top knob & steam vent hole
  const lidBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx;
      const adx = Math.abs(dx);

      // Left & right thick protruding ceramic ear handles (mimi)
      const dEarL = Math.hypot((x - 24) / 11, (y - 88) / 7.5);
      const dEarR = Math.hypot((x - 132) / 11, (y - 88) / 7.5);
      if (dEarL <= 1.0 || dEarR <= 1.0) {
        const dE = Math.min(dEarL, dEarR);
        potBase[idx] = dE > 0.72 ? 2 : (y < 86 ? 1 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1));
      }

      // Main heavy dark-brown rounded clay pot base (y 82..135)
      if (y >= 82 && y <= 135) {
        const t = (y - 82) / 53;
        const hw = 53 * Math.sqrt(Math.max(0.28, 1 - Math.pow(t - 0.14, 2) * 0.86));
        if (adx <= hw) {
          if (adx > hw - 2.9 || y > 132 || y < 85) potBase[idx] = 2;
          else {
            const nx = dx / hw;
            let dens = 8.4 + nx * 4.5 + t * 3.8;
            // Crisp glazed specular arc on upper-left ceramic belly
            if (nx > -0.68 && nx < -0.34 && t < 0.55) dens = 1.6;
            potBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
          }
        }
      }

      // Inner dark mouth lip rim hiding beneath lid
      const mouthE = Math.hypot(dx / 50, (y - 85) / 11);
      if (mouthE <= 1.0 && y <= 90) {
        potBase[idx] = 2;
      }

      // Pale sandy beige domed lid (y 51..94) + round thick knob (y 36..55)
      const dLid = Math.hypot(dx / 49, (y - 86) / 34);
      if (dLid <= 1.0 && y <= 92) {
        const edge = dLid > 0.92;
        const rimLip = y > 84 && Math.abs(Math.hypot(dx / 49, (y - 85) / 9) - 1.0) < 0.12;
        // Small circular steam vent hole on right side of lid
        const dHole = Math.hypot(x - 101, y - 69);
        if (edge || rimLip || y > 89) lidBase[idx] = 2;
        else if (dHole <= 4.2) lidBase[idx] = dHole > 2.6 ? 2 : 2;
        else {
          const nx = dx / 49;
          const ny = (y - 52) / 38;
          let dens = 1.2 + (nx + 0.35) * 3.8 + ny * 1.6;
          // Crisp bright upper-left highlight dome
          if (Math.hypot(nx + 0.35, ny - 0.18) < 0.28) dens = 0;
          // Subtle decorative sandy concentric wheel mark
          if (Math.abs(dLid - 0.72) < 0.03) dens += 3.0;
          lidBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 12) ? 2 : 1;
        }
      }

      // Thick rounded clay lid knob handle at top center
      const dKnob = Math.hypot(dx / 17, (y - 47) / 10);
      if (dKnob <= 1.0 || (y >= 49 && y <= 57 && adx <= 10.5)) {
        if (dKnob > 0.78 || (y > 51 && adx > 8.0)) lidBase[idx] = 2;
        else {
          let dens = 1.6 + (dx / 16) * 4.2 + (y > 49 ? 3.5 : 0);
          if (dx < -2 && y < 48) dens = 0;
          lidBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 12) ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawSteamPuff(sx, sy, r) {
    // Crisp 1-bit white steam puff with thin dotted black engraving outline (zero soft alpha!)
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.9 && d > r - 0.6) {
          if (((Math.round(sx + i) + Math.round(sy + j)) & 1) === 0) plot(sx + i, sy + j, BLACK);
        } else if (d <= r - 0.6) {
          plot(sx + i, sy + j, WHITE);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const px0 = 42, py0 = 84;

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const heat = pulse(t, 4, 11, 13, 17) + 0.7 * pulse(t, 17, 20, 21, 24);
    const angle = -0.065 * heat;
    const liftY = Math.round(3.0 * heat);
    const c = Math.cos(angle), s = Math.sin(angle);

    for (let i = 0; i < potBase.length; i++) {
      const v = potBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Tilting lid lifting briefly as steam pressure puffs out
    for (let y = 0; y < size; y++) {
      const dy = y - py0 + liftY;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px0;
        const sx = Math.round(c * dx + s * dy + px0);
        const sy = Math.round(-s * dx + c * dy + py0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const lv = lidBase[sy * size + sx];
        if (lv) data[rowOff + x] = lv === 2 ? BLACK : WHITE;
      }
    }

    // Two undulating crisp 1-bit curling steam wisps rising from the vent hole!
    for (let w = 0; w < 2; w++) {
      const age = t - w * 10 - 2;
      if (age < 1 || age > 22) continue;
      const steps = Math.min(15, age);
      for (let j = Math.max(0, age - 10); j < steps; j++) {
        const sy = 64 - liftY - j * 3.1;
        const sx = 102 + j * 0.65 + Math.sin((j + w * 3) * 0.72) * 5.0;
        const r = j < 5 ? 3 : (j < 11 ? 5 : 4);
        drawSteamPuff(sx, sy, r);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return earthenpot_mono;
},
function(){
const tableknife_mono = (() => {
  // テーブルナイフ　12fps・38コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Tilted ~45 deg from bottom-left swollen silver handle to upper-right rounded blade tip
  const cx = 78, cy = 78;
  const cosA = 0.7071, sinA = 0.7071;

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx, dy = y - cy;
      // v along knife length: -76 (blade tip upper-right) .. +76 (handle butt bottom-left)
      const v = -cosA * dx + sinA * dy;
      const u = sinA * dx + cosA * dy; // perpendicular across width
      if (v < -76 || v > 76) continue;

      let hw;
      if (v < -58) {
        // Broad smoothly rounded dinner blade tip
        const t = (v + 76) / 18;
        hw = 14.5 * Math.sqrt(Math.max(0.05, 1 - Math.pow(1 - t, 2)));
      } else if (v < -4) {
        // Wide polished butter/table blade
        hw = 14.5 - (v + 58) * 0.05;
      } else if (v < 8) {
        // Tapered forged silver bolster neck
        const t = (v + 4) / 12;
        hw = 11.8 - Math.sin(t * Math.PI) * 3.2;
      } else if (v < 60) {
        // Swollen contoured silver handle widening gently toward butt
        const t = (v - 8) / 52;
        hw = 9.0 + t * 5.2;
      } else {
        // Smooth rounded butt cap
        const t = (v - 60) / 16;
        hw = 14.2 * Math.sqrt(Math.max(0.05, 1 - t * t));
      }

      if (Math.abs(u) > hw) continue;
      const edgeU = hw - Math.abs(u);
      const edgeV = Math.min(v + 76, 76 - v);
      if (edgeU < 2.6 || edgeV < 2.6 || (Math.abs(v + 4) < 1.3 && edgeU > 1.5)) {
        base[idx] = 2;
        continue;
      }

      if (v < -4) {
        // Polished silver blade: crisp bright upper-left flat + subtle lower bevel shading
        const nu = u / hw;
        let dens = nu < 0.05 ? 0.2 : 2.8 + nu * 4.5;
        if (Math.abs(nu - 0.05) < 0.06) dens = 0.0; // crisp specular ridge line
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 12) ? 2 : 1;
      } else {
        // Contoured rounded metallic handle with classic high-contrast woodcut sheen
        const nu = u / hw;
        let dens = 3.2 + (nu + 0.32) * 7.2;
        if (nu > -0.68 && nu < -0.26) dens = 0; // white cylindrical reflection stripe
        if (nu > 0.56) dens += 2.2;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 38 + 38) % 38;
    const draw = Math.round(7.0 * pulse(t, 4, 16, 18, 31));
    const ox = -draw, oy = draw;
    data.fill(0);

    const glintActive = t > 9 && t < 23;
    const gx = 88 + (t - 10) * 3.0 - draw;
    const gy = 68 - (t - 10) * 3.0 + draw;

    for (let y = 0; y < size; y++) {
      const sy = y - oy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const sx = x - ox;
        if (sx < 0 || sx >= size) continue;
        let v = base[srcRow + sx];
        if (!v) continue;
        if (glintActive && Math.hypot(x - gx, y - gy) < 7.5 && v === 1) v = 1;
        else if (glintActive && Math.hypot(x - gx, y - gy) < 4.5 && sx > 76 && sy < 80) v = 1;
        data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tableknife_mono;
},
function(){
const embroideryhoop_mono = (() => {
  // 刺繍枠　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 78, cy = 83;
  // Static double bentwood hoop ring + cream stretched linen interior (no pattern/needle!)
  const hoopBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);

      // Top wooden mounting clamp ears for brass screw bolt (y 19..34)
      if (Math.abs(dx) <= 13 && y >= 21 && y <= 36 && Math.abs(dx) >= 3) {
        const edge = Math.abs(dx) > 10.5 || y < 23.5 || Math.abs(dx) < 5.5;
        hoopBase[idx] = edge ? 2 : (bayer[y & 3][x & 3] < (dx < 0 ? 1.5 : 6.0) ? 2 : 1);
      }

      // Double concentric wooden hoop ring (r 41..51)
      if (r >= 40 && r <= 51.5) {
        if (r < 42.5 || r > 49.0 || Math.abs(r - 45.6) < 0.9) {
          hoopBase[idx] = 2;
        } else {
          // Wood grain curved shade around hoop ring
          const ang = Math.atan2(dy, dx);
          const grain = Math.sin(r * 1.4 + ang * 2) > 0.68 ? 2.2 : 0;
          let dens = 3.2 + (Math.cos(ang - 0.8) + 0.3) * 3.8 + grain;
          if (dx < -10 && dy < -10) dens = 0.8;
          hoopBase[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 12) ? 2 : 1;
        }
      } else if (r < 40) {
        // Tightly stretched pale cream linen cloth inside hoop (fine plain weave)
        const weave = ((x % 4 === 0) && (y % 2 === 0)) ? 1.0 : 0;
        hoopBase[idx] = bayer[y & 3][x & 3] < (0.6 + weave) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 42 + 42) % 42;
    const tension = pulse(t, 4, 19, 24, 38);
    data.fill(0);

    // Gathered loose cream cloth skirt ruffled around outer perimeter of wood hoop
    const pull = 1 - tension * 0.08;
    for (let y = 18; y <= 146; y++) {
      const dy = y - cy;
      const rowOff = y * size;
      for (let x = 14; x <= 142; x++) {
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        if (r < 48 || r > 66) continue;
        const ang = Math.atan2(dy, dx);
        const ruffle = (59 + Math.sin(ang * 9 + 0.4) * 5.2 + Math.cos(ang * 5 - 0.8) * 3.0) * pull;
        if (r <= ruffle) {
          if (r > ruffle - 2.6) data[rowOff + x] = BLACK;
          else {
            const fold = Math.sin(ang * 9 + 0.4);
            const dens = 1.6 + (fold > 0 ? fold * 4.5 : 0) + Math.max(0, dy / 60) * 2.2;
            data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
          }
        }
      }
    }

    // Blit crisp hoop + stretched linen cloth
    for (let i = 0; i < hoopBase.length; i++) {
      const v = hoopBase[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Subtle organic fabric crease curves inside taut cloth fading as screw tightens!
    if (tension < 0.85) {
      const strength = 1 - tension;
      for (let k = -18; k <= 18; k++) {
        const px1 = Math.round(cx - 21 + Math.sin(k * 0.12) * 5.0 + k * 0.18);
        const py1 = Math.round(cy + 2 + k * 0.85);
        const px2 = Math.round(cx + 21 - Math.sin(k * 0.12 + 0.5) * 4.5 - k * 0.16);
        const py2 = Math.round(cy - 3 + k * 0.82);
        if (bayer[py1 & 3][px1 & 3] < strength * 6.5) plot(px1, py1, BLACK);
        if (bayer[py2 & 3][px2 & 3] < strength * 5.5) plot(px2, py2, BLACK);
      }
    }

    // Horizontal brass tension screw bar & turning wing-nut across top ears
    const boltY = 26;
    for (let j = -3; j <= 3; j++) {
      for (let i = -18; i <= 18; i++) {
        const isEdge = Math.abs(j) === 3 || Math.abs(i) === 18;
        const thread = (i % 3 === 0) && Math.abs(i) < 12;
        plot(cx + i, boltY + j, (isEdge || thread) ? BLACK : (j < 0 ? WHITE : BLACK));
      }
    }
    const nutH = Math.max(2, Math.round(9 * (1 - 0.45 * Math.abs(Math.sin(tension * Math.PI * 2)))));
    const nutX = cx + 18 - Math.round(tension * 4);
    for (let j = -nutH; j <= nutH; j++) {
      for (let i = -4; i <= 4; i++) {
        plot(nutX + i, boltY + j, (Math.abs(j) === nutH || Math.abs(i) === 4) ? BLACK : (i < 0 ? WHITE : BLACK));
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return embroideryhoop_mono;
},
function(){
const threadsnips_mono = (() => {
  // 糸切りばさみ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Integral U-shaped black-iron spring bow at bottom-left (static)
  const springBase = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - 42) * 0.707 + (y - 114) * 0.707;
      const dy = -(x - 42) * 0.707 + (y - 114) * 0.707;
      const dU = Math.hypot((dx + 10) / 22, dy / 19);
      if (dU >= 0.62 && dU <= 1.0 && dx < 6) {
        springBase[y * size + x] = (dU < 0.72 || dU > 0.89) ? 2 : (dy < 0 ? (bayer[y & 3][x & 3] < 9.5 ? 2 : 1) : 2);
      }
    }
  }

  // Two pivoting arms (red-cord-wrapped handle + sharp silver cutting blade)
  function buildArm(isUpper) {
    const buf = new Uint8Array(size * size);
    const blade = isUpper
      ? [[72, 62], [116, 20], [126, 22], [84, 70]]
      : [[84, 72], [134, 44], [132, 54], [90, 84]];
    const hAx = isUpper ? 31 : 48;
    const hAy = isUpper ? 105 : 122;
    const hBx = isUpper ? 78 : 88;
    const hBy = isUpper ? 66 : 77;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        // Handle bar with red cord wrap ridges
        const dH = distSeg(x, y, hAx, hAy, hBx, hBy);
        if (dH <= 6.8) {
          if (dH > 4.2) buf[idx] = 2;
          else {
            const tH = clamp(((x - hAx) * (hBx - hAx) + (y - hAy) * (hBy - hAy)) /
              ((hBx - hAx) ** 2 + (hBy - hAy) ** 2), 0, 1);
            if (tH > 0.14 && tH < 0.88) {
              // Alternating horizontal cord windings in rich mid-dark halftone
              const coil = Math.floor(tH * 14);
              const seam = ((tH * 14) - coil) < 0.2;
              buf[idx] = seam ? 2 : (bayer[y & 3][x & 3] < (isUpper ? 7.2 : 9.6) ? 2 : 1);
            } else {
              buf[idx] = bayer[y & 3][x & 3] < 10.5 ? 2 : 1;
            }
          }
        }
        // Sharp silver steel blade
        const dB = polyDist(x, y, blade);
        if (dB >= 0) {
          if (dB < 2.2) buf[idx] = 2;
          else {
            const dens = isUpper ? 0.6 : 4.2;
            buf[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }
    }
    return buf;
  }

  const upperArm = buildArm(true);
  const lowerArm = buildArm(false);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function blitRot(src, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 0; y < size; y++) {
      const dy = y - py;
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - px;
        const sx = Math.round(c * dx + s * dy + px);
        const sy = Math.round(-s * dx + c * dy + py);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = src[sy * size + sx];
        if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 42 + 42) % 42;
    const close = pulse(t, 6, 11, 12, 16) + pulse(t, 17, 21, 22, 28);
    data.fill(0);

    for (let i = 0; i < springBase.length; i++) {
      const v = springBase[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    blitRot(lowerArm, 48, 122, -0.14 * close);
    blitRot(upperArm, 31, 105, 0.14 * close);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return threadsnips_mono;
},
function(){
const gluegun_mono = (() => {
  // グルーガン　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Right-facing teal resin hot glue gun body silhouette
  const bodyPoly = [
    [40, 39], [104, 39], [116, 48], [116, 68], [104, 73], [70, 73],
    [54, 132], [35, 132], [29, 124], [44, 72], [36, 68], [36, 44]
  ];
  const nozzlePoly = [[116, 49], [132, 54], [132, 62], [116, 67]];

  const base = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Translucent pale glue stick protruding out the rear left (x 15..38, y 49..63)
      if (x >= 15 && x <= 38 && y >= 49 && y <= 63) {
        if (x < 18 || y < 52 || y > 60) val = 2;
        else val = (y < 55) ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1);
      }

      // Short pointed brass nozzle cone on front right
      const dN = polyDist(x, y, nozzlePoly);
      if (dN >= 0) {
        if (dN < 2.3) val = 2;
        else val = bayer[y & 3][x & 3] < (y < 56 ? 1.5 : 8.5) ? 2 : 1;
      }

      // Main teal-blue molded resin body + vertical handle grip
      const dB = polyDist(x, y, bodyPoly);
      if (dB >= 0) {
        if (dB < 2.7) val = 2;
        else {
          // Cooling vent slots along barrel
          const isVent = y >= 50 && y <= 62 && (Math.abs(x - 78) < 1.8 || Math.abs(x - 86) < 1.8 || Math.abs(x - 94) < 1.8);
          // Small inset round logo boss / grip ridges
          const dBoss = Math.hypot(x - 56, y - 55);
          if (isVent) val = 2;
          else if (dBoss < 8.5 && dBoss > 5.8) val = 2;
          else if (dBoss <= 5.8) val = bayer[y & 3][x & 3] < 1.6 ? 2 : 1;
          else {
            let dens = y < 48 ? 1.4 : (y > 64 && y < 74 ? 9.5 : 6.2);
            if (x > 34 && x < 54 && y > 74) dens = x < 42 ? 3.5 : 9.2;
            if (y > 120) dens = 10.2;
            // Subtle molded grip ribs
            if (y > 84 && y < 120 && y % 6 === 0 && x < 55) dens += 3.5;
            val = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
        }
      }

      base[idx] = val;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 42 + 42) % 42;
    const pull = pulse(t, 2, 10, 18, 26);
    const dropSize = pulse(t, 8, 21, 23, 35);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Orange squeeze trigger pivoting back toward handle
    const ang = 0.34 * pull;
    const c = Math.cos(ang), s = Math.sin(ang);
    const px = 64, py = 72;
    for (let j = 0; j <= 30; j++) {
      for (let i = -2; i <= 18; i++) {
        const lx = c * i - s * j;
        const ly = s * i + c * j;
        const edge = i < 0 || i > 14 || j < 2 || j > 27 || (j > 22 && i > 10);
        if (i >= -1 && i <= 15 && j >= 1 && j <= 28 && !(j > 23 && i > 11)) {
          plot(px + lx, py + ly, edge ? BLACK : (bayer[(py + Math.round(ly)) & 3][(px + Math.round(lx)) & 3] < (i < 6 ? 2.5 : 6.2) ? BLACK : WHITE));
        }
      }
    }

    // Swelling translucent glossy glue droplet forming at brass nozzle tip!
    if (dropSize > 0.08) {
      const rx = 2.0 + dropSize * 5.8;
      const ry = 2.2 + dropSize * 7.8;
      const dcx = 135;
      const dcy = 58 + dropSize * 6.5;
      for (let j = -12; j <= 12; j++) {
        for (let i = -10; i <= 10; i++) {
          const d = Math.hypot(i / rx, j / ry);
          if (d <= 1.0) {
            if (d > 0.76) plot(dcx + i, dcy + j, BLACK);
            else if (i < -1 && j < 0) plot(dcx + i, dcy + j, WHITE);
            else plot(dcx + i, dcy + j, bayer[(Math.round(dcy) + j) & 3][(dcx + i) & 3] < 2.2 ? BLACK : WHITE);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gluegun_mono;
},
function(){
const weldingmask_mono = (() => {
  // 溶接面　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function roundBox(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static slightly right-turned dark slate welding helmet shell
  const maskBase = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      let val = 0;

      // Helmet silhouette (wide rounded dome narrowing gently toward sloped chin)
      const ny = (y - 20) / 118;
      let hw = 48;
      if (y < 52) hw = 48 * Math.sqrt(Math.max(0.25, 1 - Math.pow((52 - y) / 36, 2)));
      else if (y > 92) hw = 48 - Math.pow((y - 92) / 46, 1.35) * 24;
      const cxMask = 78 + (y > 88 ? (y - 88) * 0.14 : 0);

      if (y >= 18 && y <= 138 && Math.abs(x - cxMask) <= hw) {
        const edge = hw - Math.abs(x - cxMask);
        if (edge < 3.0 || y < 21 || y > 135) {
          val = 2;
        } else {
          // Dark slate protective helmet body halftone (bright brow ridge!)
          const nx = (x - cxMask) / hw;
          let dens = 8.4 + nx * 3.8 + ny * 3.0;
          // Sleek forehead brow ridge bevel highlight
          if (y < 42 && nx < 0.35) dens = 2.0 + Math.abs(nx) * 3.5;
          if (Math.abs(y - 91) < 2.2) dens = 13.5; // jaw crease line
          // Sloped chin shield ridge
          if (y > 94 && nx > -0.35 && nx < 0.15) dens = 5.2;
          val = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
        }
      }

      // Recessed clear inner protective viewing pane opening (x 53..114, y 52..82)
      const dPane = roundBox(x, y, 83, 67, 30, 14, 4);
      if (dPane <= 0 && y >= 50 && y <= 84) {
        if (dPane > -2.5) val = 2;
        else {
          // Airy pale translucent inner pane with diagonal shine streak
          const streak = Math.abs((x - 66) + (y - 54) * 1.1) < 6;
          val = streak ? 1 : (bayer[y & 3][x & 3] < 2.5 ? 2 : 1);
        }
      }

      // Side circular tension pivot adjustment knob on left cheek
      const dKnob = Math.hypot(x - 42, y - 68);
      if (dKnob <= 8.5) {
        if (dKnob > 6.2) val = 2;
        else val = (x < 42 && y < 68) ? 1 : (bayer[y & 3][x & 3] < 7.5 ? 2 : 1);
      }

      maskBase[idx] = val;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const open = pulse(t, 5, 18, 26, 40);
    const angle = Math.PI * 0.65 * open;
    const sc = Math.cos(angle);
    const hingeY = 50;

    for (let i = 0; i < maskBase.length; i++) {
      const v = maskBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Flip-up dark green-tinted shading visor frame pivoting smoothly around top hinge!
    const absS = Math.max(0.18, Math.abs(sc));
    const hNow = Math.round(35 * absS);
    const y0 = sc >= 0 ? hingeY : hingeY - hNow;
    const y1 = sc >= 0 ? hingeY + hNow : hingeY;

    for (let y = y0; y <= y1; y++) {
      if (y < 2 || y >= size - 2) continue;
      const frac = (y - y0) / Math.max(1, hNow);
      const rowOff = y * size;
      for (let x = 50; x <= 116; x++) {
        const onFrame = x < 55 || x > 111 || frac < 0.14 || frac > 0.86;
        if (onFrame) {
          const isRim = x < 52 || x > 114 || frac < 0.06 || frac > 0.94;
          data[rowOff + x] = isRim ? BLACK : (bayer[y & 3][x & 3] < (frac < 0.2 ? 3.5 : 10.5) ? BLACK : WHITE);
        } else {
          // Dark tinted green lens with sleek diagonal specular highlight slash
          const diag = Math.abs((x - 74) + (frac - 0.5) * 28);
          let dens = diag < 5.5 ? 1.0 : 10.2;
          if (sc < 0) dens = 8.5; // underside of flipped frame
          data[rowOff + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return weldingmask_mono;
}
]);
