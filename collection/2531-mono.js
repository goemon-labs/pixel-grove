window.pixelBatch("2531-mono",[
function(){
const magicgun_mono = (() => {
  // 魔導銃　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  for (let y = 26; y < 134; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Curved brown wooden grip hanging rear-left
      const gRes = distSeg(x, y, 42, 78, 28, 118);
      if (gRes.d <= 12.0 && y > 76) {
        if (gRes.d > 9.4) { base[idx] = 2; continue; }
        // Brass pommel butt cap
        if (gRes.t > 0.85) {
          base[idx] = bth < (x < 30 ? 1.5 : 6.2) ? 2 : 1;
        } else {
          const gr = ((Math.round((x - 32) * 0.7) % 3) === 0);
          base[idx] = (gr && bth > 2) ? 2 : (bth < (x < 33 ? 4.8 : 10.6) ? 2 : 1);
        }
        continue;
      }

      // Ornate curved trigger guard loop & brass trigger
      const tLoop = Math.hypot((x - 58) / 14, (y - 84) / 10);
      if (tLoop >= 0.78 && tLoop <= 1.08 && y >= 78) {
        base[idx] = (tLoop < 0.84 || tLoop > 1.02) ? 2 : (bth < 2.2 ? 2 : 1);
        continue;
      }
      const tr = distSeg(x, y, 56, 78, 52, 91);
      if (tr.d <= 2.6 && y > 78) { base[idx] = 2; continue; }

      // Decorative hammer spur at rear-top
      const hm = distSeg(x, y, 36, 48, 24, 38);
      if (hm.d <= 5.0) {
        base[idx] = hm.d > 2.8 ? 2 : (bth < (y < 42 ? 1.2 : 5.5) ? 2 : 1);
        continue;
      }

      // Heavy chunky fantasy barrel & receiver body (x: 34..136, y: 40..80)
      if (x >= 34 && x <= 136 && y >= 40 && y <= 82) {
        // Taper rear slightly
        if (x < 40 && y > 72) continue;
        // Bottom lower barrel step past x=114
        if (x > 114 && x < 120 && y > 78) continue;
        const maxY = x > 56 ? 80 : 82;
        if (y > maxY) continue;
        const edge = Math.min(x - 34, 136 - x, y - 40, maxY - y);
        if (edge < 2.6) { base[idx] = 2; continue; }

        // Glowing blue mana-stone cartridge slot centered at (70, 59)
        const cm = Math.hypot((x - 70) / 12, (y - 59) / 8.5);
        if (cm <= 1.15) {
          if (cm > 0.90) { base[idx] = 2; continue; } // brass frame
          if (cm < 0.42 || (x < 68 && y < 58)) { base[idx] = 1; continue; }
          base[idx] = bth < (y < 59 ? 3.5 : 8.5) ? 2 : 1;
          continue;
        }

        // Brass top rail shroud & muzzle collar
        if (y < 50 || x > 116) {
          if (Math.abs(y - 50) < 1.2 || (Math.abs(x - 116) < 1.2 && y >= 50)) { base[idx] = 2; continue; }
          sheenMask[idx] = 1;
          base[idx] = bth < (y < 46 ? 1.2 : (y < 64 ? 3.8 : 7.8)) ? 2 : 1;
          continue;
        }
        // Dark engraved iron side chassis with crisp gold scroll bands
        if (Math.abs(y - 69) < 1.4 || Math.abs(x - 52) < 1.4 || Math.abs(x - 96) < 1.4) {
          base[idx] = 1; // inlaid gold engraving line!
          continue;
        }
        base[idx] = bth < (y < 58 ? 8.2 : (y < 70 ? 11.2 : 13.5)) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    const sheenOn = t >= 10 && t <= 30;
    const sheenX = 86 + (t - 10) * 2.4;

    for (let y = 0; y < size; y++) {
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rOff + x];
        if (!v) { data[rOff + x] = 0; continue; }
        if (v === 2 && sheenOn && sheenMask[rOff + x] && Math.abs(x - sheenX) < 5.5) {
          data[rOff + x] = WHITE;
        } else {
          data[rOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    if (gp > 0.35 || t <= 3) sparkle(69, 59, gp > 0.72 ? 5 : 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicgun_mono;
},
function(){
const beamblade_mono = (() => {
  // ビームブレード　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // Precompute hilt & coordinate maps (hilt from u=-68..-20, beam from u=-20..+76)
  const hilt = new Uint8Array(size * size);
  const beamU = new Int8Array(size * size);
  const beamV = new Int8Array(size * size);
  const beamMask = new Uint8Array(size * size);

  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Straight glowing energy beam (-20..+76)
      if (u >= -20 && u <= 76) {
        const hw = u > 66 ? 9.5 * clamp(1 - (u - 66) / 10, 0.25, 1) : 9.5;
        if (av <= hw + 1.5) {
          beamMask[idx] = 1;
          beamU[idx] = Math.round(u);
          beamV[idx] = Math.round(v);
        }
      }

      // Sci-fi black & silver emitter hilt (-68..-20)
      if (u >= -68 && u <= -20) {
        const hw = (u > -30) ? 9.6 - (u + 30) * 0.1 : ((u > -56) ? 6.6 : 7.8);
        if (av <= hw) {
          if (av > hw - 2.2 || u < -65.8 || u > -22.2) { hilt[idx] = 2; continue; }
          if (u > -30) {
            // Slanted silver emitter bell shroud
            hilt[idx] = Math.abs(u + 26) < 1.2 ? 2 : (bth < (v < 0 ? 1.5 : 8.2) ? 2 : 1);
          } else if (u > -42) {
            // Power switch housing box
            hilt[idx] = (av < 2.8 && u > -38 && u < -33) ? 1 : (bth < (v < 0 ? 3.0 : 9.4) ? 2 : 1);
          } else {
            // Black ribbed rubberized grip rings!
            const rib = (((u + 68) % 6) + 6) % 6 < 2.0;
            hilt[idx] = rib ? 2 : (bth < (v < -1 ? 5.2 : 12.2) ? 2 : 1);
          }
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const flick = (t % 3 === 0) ? 1.0 : 0.0;
    const pulseE = Math.sin(t * 2 * Math.PI / 18);
    data.fill(0);

    for (let y = 12; y < 144; y++) {
      const rOff = y * size;
      for (let x = 12; x < 144; x++) {
        const idx = rOff + x;
        if (beamMask[idx]) {
          const u = beamU[idx], av = Math.abs(beamV[idx]);
          const tipScale = u > 66 ? clamp(1 - (u - 66) / 10, 0.25, 1) : 1;
          const shimmer = Math.sin(u * 0.45 + t * 0.9) * 0.9 + pulseE * 0.5;
          const outerR = (8.8 + shimmer * 0.8) * tipScale;
          if (av <= outerR + 1.2) {
            // Crisp black outer energy silhouette -> shimmering stippled cyan glow -> blazing pure white core!
            if (av > outerR - 0.8 || u > 74) data[idx] = BLACK;
            else if (av <= (3.8 + flick * 0.9) * tipScale) data[idx] = WHITE;
            else {
              const bth = bayer[y & 3][x & 3];
              data[idx] = bth < (5.0 + (av / outerR) * 5.2 - flick * 1.5) ? BLACK : WHITE;
            }
          }
        }
        const hv = hilt[idx];
        if (hv) data[idx] = hv === 2 ? BLACK : WHITE;
      }
    }
    if (t % 6 < 3) sparkle(130, 26, t % 6 === 1 ? 5 : 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beamblade_mono;
},
function(){
const plasmarifle_mono = (() => {
  // プラズマライフル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const base = new Uint8Array(size * size);

  for (let y = 32; y < 126; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Angled top carry handle / optic rail
      if (x >= 44 && x <= 90 && y >= 42 && y <= 55) {
        const edge = Math.min(x - 44, 90 - x, y - 42);
        if (edge < 2.2) { base[idx] = 2; continue; }
        base[idx] = bth < (y < 48 ? 1.5 : 8.5) ? 2 : 1;
        continue;
      }

      // Pistol grip rear-center
      const gD = distSeg(x, y, 56, 86, 48, 118);
      if (gD <= 8.4 && y >= 86) {
        base[idx] = gD > 6.0 ? 2 : (bth < (x < 52 ? 7.0 : 12.2) ? 2 : 1);
        continue;
      }
      // Trigger guard bar
      if (x >= 58 && x <= 78 && y >= 84 && y <= 98) {
        if (x < 75 && y < 95 && x > 60 && y > 86) continue;
        base[idx] = (y > 95.8 || x > 75.8 || y < 86) ? 2 : (bth < 9.0 ? 2 : 1);
        continue;
      }

      // Heavy angled rear shoulder stock (x: 16..48, y: 66..106)
      if (x >= 16 && x <= 48 && y >= 62 && y <= 104) {
        const bot = y < 104 - Math.max(0, x - 26) * 0.55;
        if (bot) {
          const edge = Math.min(x - 16, y - 62, (104 - Math.max(0, x - 26) * 0.55) - y);
          if (edge < 2.4) { base[idx] = 2; continue; }
          base[idx] = bth < (y < 76 ? 5.2 : 10.6) ? 2 : 1;
          continue;
        }
      }

      // Sleek white-and-dark-gray main futuristic rifle body (x: 34..122, y: 52..88)
      if (x >= 34 && x <= 122 && y >= 52 && y <= 88) {
        const edge = Math.min(x - 34, 122 - x, y - 52, 88 - y);
        if (edge < 2.5) { base[idx] = 2; continue; }
        if (y < 70) {
          // Crisp white upper futuristic polymer cowling!
          if (Math.abs(y - 70) < 1.2) base[idx] = 2;
          else base[idx] = bth < (y < 57 ? 0.5 : 2.0) ? 2 : 1;
        } else {
          // Dark gray lower chassis with panel seam
          if (Math.abs(y - 79) < 1.1) base[idx] = 2;
          else base[idx] = bth < (y < 78 ? 8.2 : 12.2) ? 2 : 1;
        }
        continue;
      }

      // Ribbed muzzle barrel shroud (x: 122..140, y: 56..80)
      if (x >= 122 && x <= 140 && y >= 56 && y <= 80) {
        const edge = Math.min(140 - x, y - 56, 80 - y);
        if (edge < 2.3) { base[idx] = 2; continue; }
        const vent = ((x - 122) % 6) < 2.2;
        base[idx] = vent ? 2 : (bth < (y < 66 ? 3.2 : 9.4) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.2);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    // 4 recessed glowing plasma coils pulsing sequentially rear-to-muzzle!
    for (let i = 0; i < 4; i++) {
      const cx = 68 + i * 10;
      const phase = ((t / 48) * 4 - i + 4) % 4;
      const bright = phase < 1.1;
      for (let py = 59; py <= 75; py++) {
        for (let px = cx - 3; px <= cx + 3; px++) {
          const border = px === cx - 3 || px === cx + 3 || py === 59 || py === 75;
          if (border) plot(px, py + dy, BLACK);
          else if (bright) plot(px, py + dy, (py >= 62 && py <= 72) ? WHITE : ((px + py) & 1 ? WHITE : BLACK));
          else plot(px, py + dy, (py >= 65 && py <= 69 && px === cx) ? WHITE : BLACK);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plasmarifle_mono;
},
function(){
const laserpistol_mono = (() => {
  // レーザーピストル　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);

  for (let y = 32; y < 130; y++) {
    for (let x = 18; x < 140; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Angled black ergonomic grip
      const gD = distSeg(x, y, 48, 76, 36, 120);
      if (gD <= 11.2 && y >= 76) {
        base[idx] = gD > 8.6 ? 2 : (bth < (x < 42 ? 8.2 : 12.6) ? 2 : 1);
        continue;
      }
      // Trigger guard frame
      if (x >= 56 && x <= 78 && y >= 76 && y <= 94) {
        if (x > 59 && x < 74 && y > 79 && y < 90) continue;
        base[idx] = (y > 91.5 || x > 75.5) ? 2 : (bth < 9.5 ? 2 : 1);
        continue;
      }

      // Red muzzle lens emitter tip at x=126..136
      if (x >= 126 && x <= 136 && y >= 50 && y <= 66) {
        base[idx] = (x > 133.5 || y < 52.5 || y > 63.5) ? 2 : (bth < 4.5 ? 2 : 1);
        continue;
      }

      // Sleek streamlined white-silver sci-fi raygun body (rounded nose & rear sweep!)
      if (x >= 22 && x <= 128 && y >= 40 && y <= 78) {
        const rearCurve = x < 54 ? Math.pow((54 - x) / 32, 1.8) * 20 : 0;
        const botCurve = x > 106 ? Math.pow((x - 106) / 22, 1.6) * 14 : 0;
        if (y < 40 + rearCurve || y > 78 - botCurve) continue;
        const edge = Math.min(x - 22, 128 - x, y - (40 + rearCurve), (78 - botCurve) - y);
        if (edge < 2.6) { base[idx] = 2; continue; }
        sheenMask[idx] = 1;
        // Upper white gleam, mid silver, lower curved shadow band
        const d = y < 51 ? 0.5 : (y < 64 ? 2.4 : (y < 71 ? 6.8 : 10.6));
        base[idx] = bth < d ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const sheenOn = t >= 4 && t <= 26;
    const sheenX = 28 + (t - 4) * 4.5;
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 20);

    for (let y = 0; y < size; y++) {
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rOff + x];
        if (!v) { data[rOff + x] = 0; continue; }
        if (v === 2 && sheenOn && sheenMask[rOff + x] && Math.abs((x + y * 0.35) - sheenX) < 6.5) {
          data[rOff + x] = WHITE;
        } else {
          data[rOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    // Red glowing emitter slit pulsing rhythmically!
    for (let x = 58; x <= 98; x++) {
      plot(x, 54, BLACK); plot(x, 55, BLACK);
      plot(x, 56, gp > 0.45 ? WHITE : ((x & 1) ? WHITE : BLACK));
      plot(x, 57, gp > 0.72 ? WHITE : BLACK);
      plot(x, 58, BLACK);
    }
    // Muzzle red pulse tip
    if (gp > 0.72) sparkle(132, 58, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return laserpistol_mono;
},
function(){
const railgun_mono = (() => {
  // レールガン　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const base = new Uint8Array(size * size);

  for (let y = 38; y < 126; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Upper optic sight block
      if (x >= 32 && x <= 62 && y >= 42 && y <= 55) {
        const edge = Math.min(x - 32, 62 - x, y - 42);
        base[idx] = edge < 2.2 ? 2 : (bth < (y < 48 ? 2.5 : 8.5) ? 2 : 1);
        continue;
      }

      // Heavy angled pistol grip
      const gD = distSeg(x, y, 42, 86, 36, 118);
      if (gD <= 8.0 && y >= 86) {
        base[idx] = gD > 5.7 ? 2 : (bth < 11.2 ? 2 : 1);
        continue;
      }

      // Main heavy rear capacitor receiver housing (x: 16..74, y: 54..90)
      if (x >= 16 && x <= 74 && y >= 54 && y <= 90) {
        const edge = Math.min(x - 16, 74 - x, y - 54, 90 - y);
        if (edge < 2.5) { base[idx] = 2; continue; }
        // Crisp bright white top bevel edge so dark gray gun pops!
        if (y < 59.5) base[idx] = 1;
        else base[idx] = bth < (y < 70 ? 8.2 : (y < 82 ? 10.6 : 13.0)) ? 2 : 1;
        continue;
      }

      // Two LONG parallel segmented electromagnetic rails (x: 74..140) with open center gap!
      if (x >= 74 && x <= 140) {
        const segLine = ((x - 74) % 13) < 1.8;
        if (y >= 54 && y <= 67) {
          const edge = Math.min(140 - x, y - 54, 67 - y);
          if (edge < 2.2 || segLine) { base[idx] = 2; continue; }
          base[idx] = y < 58 ? 1 : (bth < 7.6 ? 2 : 1);
          continue;
        }
        if (y >= 76 && y <= 89) {
          const edge = Math.min(140 - x, y - 76, 89 - y);
          if (edge < 2.2 || segLine) { base[idx] = 2; continue; }
          base[idx] = y < 80 ? (bth < 2.5 ? 2 : 1) : (bth < 10.8 ? 2 : 1);
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 52 + 52) % 52;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    // 5 glowing charge meter bars lighting up one by one!
    const lit = Math.min(5, Math.max(1, Math.floor(t / 7) + (t < 3 ? 2 : 0)));
    for (let i = 0; i < 5; i++) {
      const bx = 25 + i * 9;
      const on = i < lit;
      for (let py = 66; py <= 80; py++) {
        for (let px = bx; px <= bx + 5; px++) {
          const border = px === bx || px === bx + 5 || py === 66 || py === 80;
          plot(px, py, border ? BLACK : (on ? WHITE : ((px + py) & 1 ? BLACK : BLACK)));
        }
      }
    }
    // Fast spark racing between the two open parallel rails once charged!
    if (t >= 34 && t <= 50) {
      const sx = 76 + Math.round((t - 34) * 3.8);
      sparkle(sx, 71, (t & 1) ? 4 : 3);
      plot(sx - 5, 70, BLACK); plot(sx - 4, 71, WHITE); plot(sx - 6, 72, BLACK);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return railgun_mono;
},
function(){
const stunbaton_mono = (() => {
  // スタンバトン　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Twin forked metal electrode prongs (u: 32..70, v around +-14)
      if (u >= 32 && u <= 70) {
        const k = (u - 32) / 38;
        const spread = 8.0 + k * 7.5;
        const pw = 4.6 * (1 - k * 0.25);
        for (const sg of [-1, 1]) {
          const dv = Math.abs(v - sg * spread);
          if (dv <= pw) {
            if (dv > pw - 1.9 || u > 68) base[idx] = 2;
            else base[idx] = bth < (v < sg * spread ? 1.0 : 6.6) ? 2 : 1;
            break;
          }
        }
        if (base[idx]) continue;
      }

      // Emitter junction Y-collar (u: 22..38)
      if (u >= 22 && u <= 38) {
        const hw = 8.0 + (u - 22) * 0.48;
        if (av <= hw) {
          if (av > hw - 2.2 || u > 35.8) { base[idx] = 2; continue; }
          base[idx] = bth < (v < 0 ? 4.2 : 10.6) ? 2 : 1;
          continue;
        }
      }

      // Sleek silver barrel shaft (-18..22)
      if (u >= -18 && u <= 22 && av <= 7.2) {
        if (av > 5.0) { base[idx] = 2; continue; }
        base[idx] = bth < (v < -1 ? 0.6 : (v < 2 ? 4.5 : 9.0)) ? 2 : 1;
        continue;
      }

      // Black insulated ribbed rubber grip (-66..-18)
      if (u >= -66 && u <= -18) {
        const hw = u > -24 ? 9.2 : 7.6; // protective flange guard at -24..-18
        if (av <= hw) {
          if (av > hw - 2.2 || u < -63.8) { base[idx] = 2; continue; }
          const rib = ((u + 66) % 7) < 2.2;
          base[idx] = rib ? 2 : (bth < (v < -1 ? 6.8 : 12.6) ? 2 : 1);
          continue;
        }
      }

      // Silver butt cap (-70)
      const pd = Math.hypot(u + 70, v);
      if (pd < 8.4) base[idx] = pd > 6.2 ? 2 : (bth < (v < 0 ? 1.5 : 7.2) ? 2 : 1);
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function drawArc(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const k = i / (steps || 1);
      const px = Math.round(x0 + (x1 - x0) * k);
      const py = Math.round(y0 + (y1 - y0) * k);
      plot(px - 1, py, BLACK); plot(px + 1, py, BLACK);
      plot(px, py - 1, BLACK); plot(px, py + 1, BLACK);
      plot(px, py, WHITE);
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    // Crackling jagged electric arc bridging the twin prongs!
    const step = t % 6;
    const pts = step < 2
      ? [[115, 21], [120, 29], [128, 26], [134, 38]]
      : step < 4
        ? [[114, 24], [123, 27], [125, 35], [135, 39]]
        : [[116, 20], [124, 24], [126, 33], [136, 37]];
    for (let i = 0; i < pts.length - 1; i++) drawArc(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (step === 1 || step === 4 || t === 0) sparkle(124, 29, 4);
    // Power LED indicator dot on barrel
    const ledX = Math.round(CX - 2 * SQ), ledY = Math.round(CY + 2 * SQ);
    sparkle(ledX, ledY, t % 12 < 6 ? 2 : 1);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stunbaton_mono;
},
function(){
const energyshield_mono = (() => {
  // エネルギーシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // Hexagonal distance helper (returns distance to nearest hex border line)
  function hexBorderDist(px, py, R) {
    const h = R * Math.sqrt(3);
    const qx = ((px % (R * 3)) + R * 3) % (R * 3);
    const qy = ((py % h) + h) % h;
    // Distance to nearest cell center in two offset lattices
    const c1 = Math.hypot(qx - R, qy - h * 0.5);
    const c2 = Math.hypot(qx - R * 2.5, (qy < h * 0.5 ? qy : qy - h));
    const dx = Math.abs(qx - (c1 < c2 ? R : R * 2.5));
    const dy = Math.abs(qy - (c1 < c2 ? h * 0.5 : (qy < h * 0.5 ? 0 : h)));
    const hexR = Math.max(dy, dx * 0.866 + dy * 0.5);
    return Math.abs(hexR - h * 0.5);
  }

  // Rounded kite/shield barrier outer SDF
  function shieldDist(x, y) {
    const dy = y - 18;
    if (dy < 0 || dy > 120) return -1;
    const hw = dy < 38
      ? 48 + Math.sin((dy / 38) * Math.PI * 0.5) * 6.0
      : 54 * Math.pow(clamp(1 - (dy - 38) / 82, 0, 1), 0.92);
    return Math.min(hw - Math.abs(x - CX), dy, 120 - dy);
  }

  const base = new Uint8Array(size * size); // 0 transparent, 1 white, 2 black, 3 hex lattice
  for (let y = 14; y < 142; y++) {
    for (let x = 20; x < 136; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Compact silver emitter generator hub at center (78, 74)
      const hx = Math.abs(x - CX), hy = Math.abs(y - 74);
      if (hx <= 22 && hy <= 12) {
        const emEdge = Math.min(22 - hx, 12 - hy);
        if (emEdge < 2.2) { base[idx] = 2; continue; }
        if (Math.hypot(x - CX, y - 74) < 5.5) {
          base[idx] = Math.hypot(x - CX, y - 74) < 3.0 ? 1 : 2;
        } else {
          base[idx] = bth < (y < 74 ? 2.2 : 8.4) ? 2 : 1;
        }
        continue;
      }

      const sd = shieldDist(x, y);
      if (sd < 0) continue;
      // Glowing outer energy shield perimeter frame
      if (sd < 2.4) { base[idx] = 2; continue; }
      if (sd < 5.6) { base[idx] = 3; continue; }
      if (sd < 7.2) { base[idx] = 2; continue; }

      // Open translucent hexagonal lattice lines!
      const hb = hexBorderDist(x - 10, y - 8, 12.5);
      if (hb < 2.3) {
        base[idx] = hb > 1.45 ? 2 : 3;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const waveY = 132 - (t / 48) * 114;
    data.fill(0);

    for (let y = 14; y < 142; y++) {
      const distW = Math.abs(y - waveY);
      const rOff = y * size;
      for (let x = 20; x < 136; x++) {
        const v = base[rOff + x];
        if (!v) continue;
        if (v === 2) data[rOff + x] = BLACK;
        else if (v === 1) data[rOff + x] = WHITE;
        else {
          // Hex energy bars sweep cleanly white as light wave rises!
          if (distW < 9.0) data[rOff + x] = WHITE;
          else data[rOff + x] = bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE;
        }
      }
    }
    if (t % 12 < 6) sparkle(CX, 74, t % 6 === 2 ? 5 : 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return energyshield_mono;
},
function(){
const flamethrower_mono = (() => {
  // 火炎放射器　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const base = new Uint8Array(size * size);

  for (let y = 32; y < 126; y++) {
    for (let x = 14; x < 140; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Top carry bar handle
      if (x >= 38 && x <= 84 && y >= 42 && y <= 50) {
        const edge = Math.min(x - 38, 84 - x, y - 42);
        base[idx] = edge < 2.1 ? 2 : (bth < 4.5 ? 2 : 1);
        continue;
      }

      // Hose loop connecting rear grip to under-slung fuel tank
      const hD = distSeg(x, y, 22, 82, 42, 114);
      if (hD <= 4.4 && y >= 82) {
        base[idx] = hD > 2.3 ? 2 : (bth < 8.5 ? 2 : 1);
        continue;
      }

      // Rear handgrip
      const gD = distSeg(x, y, 28, 76, 22, 108);
      if (gD <= 6.8 && y >= 76) {
        base[idx] = gD > 4.6 ? 2 : (bth < 11.2 ? 2 : 1);
        continue;
      }

      // Chunky red oval fuel tank slung underneath with steel mounting straps!
      const td = Math.hypot((x - 66) / 30, (y - 98) / 16.5);
      if (td <= 1.04) {
        if (td > 0.90) { base[idx] = 2; continue; }
        const strap = Math.abs(x - 53) < 4.2 || Math.abs(x - 79) < 4.2;
        if (strap) {
          base[idx] = (Math.abs(x - 53) > 2.8 && Math.abs(x - 79) > 2.8) ? 2 : (bth < (y < 96 ? 1.8 : 7.0) ? 2 : 1);
        } else {
          if (Math.hypot((x - 58) / 10, (y - 91) / 3.8) < 1.0) base[idx] = 1; // glossy highlight crescent
          else base[idx] = bth < (y < 96 ? 5.2 : 10.6) ? 2 : 1;
        }
        continue;
      }

      // Long thick black-iron nozzle & brass collar (x: 18..134, y: 50..78)
      if (x >= 18 && x <= 134 && y >= 50 && y <= 78) {
        if (x > 114 && (y < 48 || y > 80)) continue;
        const edge = Math.min(x - 18, 134 - x, y - 50, 78 - y);
        if (edge < 2.5) { base[idx] = 2; continue; }
        // Yellow/brass pressure band mid-body
        if (x >= 72 && x <= 84) {
          if (x < 74 || x > 82) base[idx] = 2;
          else base[idx] = bth < (y < 60 ? 1.0 : 5.4) ? 2 : 1;
          continue;
        }
        // Muzzle nozzle shroud tip
        if (x > 114) {
          const vent = ((x - 114) % 6) < 2.0 && y > 56 && y < 72;
          base[idx] = vent ? 2 : (bth < (y < 60 ? 1.8 : 7.8) ? 2 : 1);
          continue;
        }
        base[idx] = y < 56 ? 1 : (bth < (y < 65 ? 8.2 : 12.2) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 36 + 36) % 36;
    const vib = (t % 4 === 0) ? 1 : 0;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - vib;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    // Tiny flickering blue pilot flame right at nozzle tip (NO jet!)
    const sway = Math.round(Math.sin(t * 2 * Math.PI / 18) * 2.5);
    const fx = 136, fy = 63 + vib;
    for (let dy = -7; dy <= 5; dy++) {
      for (let dx = 0; dx <= 11; dx++) {
        const tipShift = sway * (dx / 11);
        const w = 4.2 * Math.pow(1 - dx / 12, 0.72);
        const d = Math.abs(dy - tipShift * 0.7 + 1.4 * (dx / 11));
        if (d <= w) {
          if (d > w - 1.3 && dx > 0) plot(fx + dx, fy + dy, BLACK);
          else plot(fx + dx, fy + dy, WHITE);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flamethrower_mono;
},
function(){
const rocketlauncher_mono = (() => {
  // ロケットランチャー　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 32; y < 126; y++) {
    for (let x = 14; x < 144; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Top red optic sight scope box (x: 48..76, y: 38..62)
      if (x >= 48 && x <= 76 && y >= 38 && y <= 62) {
        const edge = Math.min(x - 48, 76 - x, y - 38);
        base[idx] = edge < 2.3 ? 2 : (x > 64 ? (bth < 4.0 ? 2 : 1) : (bth < (y < 48 ? 6.5 : 11.2) ? 2 : 1));
        continue;
      }

      // Dual pistol grips & rear shoulder rest under tube
      if (x >= 46 && x <= 62 && y >= 94 && y <= 118) {
        const edge = Math.min(x - 46, 62 - x, 118 - y);
        base[idx] = edge < 2.3 ? 2 : (bth < 10.6 ? 2 : 1);
        continue;
      }
      if (x >= 80 && x <= 94 && y >= 94 && y <= 116) {
        const edge = Math.min(x - 80, 94 - x, 116 - y);
        base[idx] = edge < 2.3 ? 2 : (bth < 10.6 ? 2 : 1);
        continue;
      }
      // Rear flared exhaust shoulder bell
      if (x >= 16 && x <= 28 && y >= 56 && y <= 104) {
        const edge = Math.min(x - 16, 28 - x, y - 56, 104 - y);
        base[idx] = edge < 2.3 ? 2 : (bth < (y < 76 ? 5.2 : 11.2) ? 2 : 1);
        continue;
      }

      // Silver pointed rocket warhead peeking out of muzzle!
      if (x >= 118 && x <= 142 && y >= 62 && y <= 96) {
        const hw = 14.5 * clamp(1 - (x - 122) / 20, 0, 1);
        const dy = Math.abs(y - 79);
        if (dy <= hw && x >= 122) {
          base[idx] = dy > hw - 2.3 ? 2 : (y < 79 ? 1 : (bth < 7.2 ? 2 : 1));
          continue;
        }
      }

      // Thick olive-green cylindrical launch tube (x: 24..122, y: 60..98)
      if (x >= 24 && x <= 122 && y >= 60 && y <= 98) {
        const edge = Math.min(x - 24, 122 - x, y - 60, 98 - y);
        if (edge < 2.6) { base[idx] = 2; continue; }
        // Steel reinforcement clamp rings
        if (Math.abs(x - 52) < 3.0 || Math.abs(x - 86) < 3.0 || x > 112) {
          base[idx] = (Math.abs(x - 52) > 1.8 && Math.abs(x - 86) > 1.8 && x < 114) ? 2 : (bth < (y < 74 ? 2.2 : 8.5) ? 2 : 1);
          continue;
        }
        // Yellow caution stripe band near muzzle
        if (x >= 96 && x <= 106) {
          base[idx] = (x < 98 || x > 104) ? 2 : (bth < (y < 76 ? 1.2 : 4.6) ? 2 : 1);
          continue;
        }
        base[idx] = bth < (y < 69 ? 4.8 : (y < 82 ? 8.8 : 12.6)) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const dy = Math.round(Math.sin(t * Math.PI / 22) * 2.5);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    // Red optic sight lens blinks cleanly!
    const on = (t % 22) < 11;
    for (let py = 42; py <= 56; py++) {
      plot(71, py + dy, on ? WHITE : BLACK);
      plot(72, py + dy, on ? (py < 49 ? WHITE : BLACK) : BLACK);
      plot(73, py + dy, BLACK);
    }
    if ((t >= 14 && t <= 22) || t <= 3) sparkle(138, 79 + dy, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rocketlauncher_mono;
},
function(){
const throwingknife_mono = (() => {
  // 投げナイフ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 50; y < 106; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const dy = Math.abs(y - CY);
      const bth = bayer[y & 3][x & 3];

      // Pommel finger ring on left (centered at 28, 78)
      const rd = Math.hypot(x - 28, y - CY);
      if (rd >= 6.8 && rd <= 13.5) {
        if (rd < 8.8 || rd > 11.4) { base[idx] = 2; continue; }
        base[idx] = bth < (y < CY ? 1.4 : 6.4) ? 2 : 1;
        continue;
      }

      // Red cord-wrapped handle (x: 38..68)
      if (x >= 38 && x <= 68 && dy <= 7.4) {
        if (dy > 5.0) { base[idx] = 2; continue; }
        const wr = ((x - 38) % 6.5) < 1.5;
        base[idx] = wr ? 2 : (bth < (y < CY ? 4.2 : 10.6) ? 2 : 1);
        continue;
      }

      // Symmetrical sleek diamond-section throwing blade (x: 68..140)
      if (x >= 68 && x <= 140) {
        const k = clamp((x - 68) / 72, 0, 1);
        const hw = k < 0.25 ? 11.5 + k * 8.0 : 13.5 * Math.pow(1 - (k - 0.25) / 0.75, 0.78) + 0.5;
        if (dy <= hw) {
          if (dy > hw - 2.2) { base[idx] = 2; continue; }
          if (dy < 0.9 && k < 0.9) { base[idx] = 2; continue; } // sharp median ridge
          base[idx] = y < CY ? (bth < 1.0 ? 2 : 1) : (bth < 7.8 ? 2 : 1);
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const CX = 78;

  return function(frame = 0) {
    const t = ((frame | 0) % 40 + 40) % 40;
    const ang = 0.09 * Math.sin(t * Math.PI / 10) * pulse(t, 2, 8, 22, 30);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - CY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - CX;
        const sx = Math.round(c * dx + s * dy + CX);
        const sy = Math.round(-s * dx + c * dy + CY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 10 && t <= 26) {
      const kx = 82 + (t - 10) * 3.4;
      sparkle(Math.round(c*(kx-CX)+CX), Math.round(s*(kx-CX)+CY), kx >= 132 ? 4 : 2);
    } else if (t <= 3) {
      sparkle(136, CY, 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return throwingknife_mono;
}
]);
