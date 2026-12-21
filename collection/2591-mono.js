window.pixelBatch("2591-mono",[
function(){
const goldtiara_mono = (() => {
  // 黄金のティアラ　12fps・48コマ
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

  const base = new Uint8Array(size * size);
  const cx = 78;

  // Curved arched gold band & scrollwork filigree tiara silhouette
  function bandDist(x, y) {
    const dx = x - cx;
    if (Math.abs(dx) > 61) return 999;
    const cyB = 114 - Math.pow(dx / 61, 2) * 10;
    return Math.abs(y - cyB) - 5.5;
  }

  const archSegs = [
    // Tall central gothic-graceful arch cradling central cyan gem
    [52, 106, 62, 68], [62, 68, 78, 48], [104, 106, 94, 68], [94, 68, 78, 48],
    // Outer sweeping wings curving toward tips
    [22, 104, 40, 74], [40, 74, 58, 92],
    [134, 104, 116, 74], [116, 74, 98, 92],
    // Inner filigree side curls
    [26, 98, 42, 88], [42, 88, 54, 102],
    [130, 98, 114, 88], [114, 88, 102, 102]
  ];

  // Fill gold arches & base headband
  for (let y = 32; y < 126; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      let dMin = bandDist(x, y);
      for (let i = 0; i < archSegs.length; i++) {
        const s = archSegs[i];
        const d = distSeg(x, y, s[0], s[1], s[2], s[3]) - 4.4;
        if (d < dMin) dMin = d;
      }
      if (dMin > 0) continue;
      if (dMin > -2.3) { base[idx] = 2; continue; }
      let dens = 2.0 + ((x - 18) / 120) * 3.8 + ((y - 44) / 76) * 2.8;
      if (x < 78 && y < 100) dens = 0.0;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  // Round white pearl orbs along crest and side tips
  function drawPearl(px0, py0, r) {
    const ri = Math.ceil(r) + 1;
    for (let y = py0 - ri; y <= py0 + ri; y++) {
      for (let x = px0 - ri; x <= px0 + ri; x++) {
        const d = Math.hypot(x - px0, y - py0);
        if (d > r) continue;
        const idx = y * size + x;
        if (d > r - 2.3) base[idx] = 2;
        else {
          let dens = ((x - px0 + r * 0.4) / (r * 1.4)) * 3.8 + ((y - py0 + r * 0.3) / (r * 1.4)) * 3.2;
          if (x < px0 + 1 && y < py0 + 1) dens = 0.0;
          base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 12) ? 2 : 1;
        }
      }
    }
  }

  // Large central diamond/teardrop cyan gem set inside central arch
  for (let y = 58; y < 104; y++) {
    for (let x = 58; x < 98; x++) {
      const dx = Math.abs(x - cx), dy = Math.abs(y - 82);
      const d = (dx / 14 + dy / 19) - 1.0;
      if (d > 0.16) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d > -0.02) { base[idx] = 2; continue; }
      if (d < -0.45) {
        base[idx] = (x < cx + 2 && y < 83) ? 1 : (b < 3.5 ? 2 : 1);
      } else {
        let dens = 2.8 + ((x - 64) / 28) * 5.2 + ((y - 63) / 38) * 3.8;
        if (x < cx && y < 80) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }

  drawPearl(78, 41, 8.8);
  drawPearl(39, 73, 7.6);
  drawPearl(117, 73, 7.6);
  drawPearl(22, 95, 6.2);
  drawPearl(134, 95, 6.2);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  const pts = [[38, 73], [78, 82], [118, 73], [78, 41]];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 18; py < 140; py++) {
      const ry = py - 98;
      const rowOff = py * size;
      for (let px = 8; px < 148; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 98);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    for (let i = 0; i < pts.length; i++) {
      const [sx, sy] = pts[i];
      const k = (t - i * 10 + 48) % 48;
      if (k < 11) {
        const r = Math.round(7 * pulse(k, 0, 4, 6, 11));
        if (r >= 2) sparkle(sx, sy, r);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goldtiara_mono;
},
function(){
const royalcrown_mono = (() => {
  // 宝石の王冠　12fps・48コマ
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

  const base = new Uint8Array(size * size);
  const cx = 78;

  // Crimson inner velvet dome cushion + grand curved gold ribs + orb finial + jeweled base band + snowy ermine trim
  for (let y = 14; y < 142; y++) {
    for (let x = 16; x < 140; x++) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Top orb finial & cross accent (y 16..34)
      const dFin = Math.hypot(dx, y - 28);
      if (dFin <= 8.5) {
        if (dFin > 6.2) base[idx] = 2;
        else base[idx] = (dx < 0 && y < 28) ? 1 : (b < 4.5 + (dx + y - 28) * 0.4 ? 2 : 1);
        continue;
      }
      if (y >= 15 && y <= 21 && adx <= 2.4) { base[idx] = 2; continue; }
      if (y >= 17 && y <= 19 && adx <= 6.2) { base[idx] = 2; continue; }

      // Fluffy white ermine fur base collar (y 114..134)
      if (y >= 112 && y <= 134) {
        const hw = 56 - Math.max(0, y - 126) * 0.7;
        const scallop = Math.sin(dx * 0.42) * 1.4;
        if (adx <= hw + scallop && y <= 132 + Math.cos(dx * 0.45) * 1.4) {
          if (adx > hw + scallop - 2.6 || y > 129.5 + Math.cos(dx * 0.45) * 1.4 || y < 114.4) {
            base[idx] = 2;
            continue;
          }
          // Classic black ermine fur spots along snowy white collar!
          const spotX = (((dx + 60) % 18) + 18) % 18;
          const isSpot = Math.hypot(spotX - 9, y - 124) < 2.2;
          base[idx] = isSpot ? 2 : (y > 127 && b < 3.5 ? 2 : 1);
          continue;
        }
      }

      // Jeweled thick gold headband (y 88..114)
      if (y >= 88 && y <= 114) {
        const hw = 52 + (y - 88) * 0.14;
        if (adx <= hw) {
          if (adx > hw - 2.8 || y < 90.6 || y > 111.8) { base[idx] = 2; continue; }
          // Three inlaid oval jewels: left sapphire, center ruby, right sapphire
          const gems = [[50, 101, 7.5, 8.2, 6.2], [78, 101, 9.2, 9.0, 7.4], [106, 101, 7.5, 8.2, 6.2]];
          let hitG = false;
          for (const [gx, gy, rx, ry, gDens] of gems) {
            const gd = Math.hypot((x - gx) / rx, (y - gy) / ry);
            if (gd <= 1.0) {
              if (gd > 0.78) base[idx] = 2;
              else if (x < gx - 1 && y < gy - 1) base[idx] = 1;
              else base[idx] = b < clamp(gDens + ((x - gx) / rx) * 3.2 + ((y - gy) / ry) * 2.5, 2, 14) ? 2 : 1;
              hitG = true;
              break;
            }
          }
          if (hitG) continue;
          let dens = 2.6 + (dx / hw) * 5.0;
          if (dx > -36 && dx < -12) dens = 0.0;
          base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
          continue;
        }
      }

      // Grand billowing crimson velvet dome (y 34..92) with 3 curved pearl-studded gold arches!
      const yn = (y - 35) / 56;
      if (yn >= 0 && yn <= 1.02) {
        const hw = Math.sin(Math.pow(clamp(yn, 0, 1), 0.72) * Math.PI * 0.78) * 53;
        if (adx > hw) continue;
        const edge = hw - adx;
        if (edge < 2.9 || y < 37.5) { base[idx] = 2; continue; }

        // Three curved meridian gold straps dividing the velvet lobes
        const strapC = Math.abs(dx) < 5.6;
        const strapL = Math.abs(dx - (-hw * 0.56)) < 5.4;
        const strapR = Math.abs(dx - (hw * 0.56)) < 5.4;
        if (strapC || strapL || strapR) {
          const distEdge = strapC ? 5.6 - Math.abs(dx)
            : (strapL ? 5.4 - Math.abs(dx + hw * 0.56) : 5.4 - Math.abs(dx - hw * 0.56));
          if (distEdge < 1.5) { base[idx] = 2; continue; }
          // Pearl beads marching up each gold arch
          const pyMod = ((y - 38) % 10 + 10) % 10;
          if (Math.abs(pyMod - 5) < 2.5 && distEdge > 2.4) { base[idx] = 1; continue; }
          base[idx] = b < clamp(2.8 + (dx / 53) * 4.2, 0, 13) ? 2 : 1;
          continue;
        }

        // Rich engraved dark crimson velvet dome fabric with soft specular lobe curve
        let dens = 6.2 + (dx / Math.max(1, hw)) * 4.2 + (yn * 2.4);
        if (dx < -8 && yn > 0.14 && yn < 0.72) dens -= 3.0;
        if (dens > 9.0 && (((x + y) & 3) === 0)) dens += 1.6;
        base[idx] = b < clamp(dens, 1, 14.5) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 3.2);

    data.fill(0);
    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // Alternating ruby (center) and sapphire (side) sparkles
    const k = t % 24;
    if (k < 10) {
      const r = Math.round(7.5 * pulse(k, 0, 4, 5, 10));
      if (r >= 2) sparkle(78, 101 + dy, r);
    } else if (k >= 12 && k < 22) {
      const r = Math.round(5.5 * pulse(k, 12, 16, 17, 22));
      if (r >= 2) { sparkle(50, 101 + dy, r); sparkle(106, 101 + dy, r); }
    }
    if (t >= 34 && t < 44) {
      const r = Math.round(5.5 * pulse(t, 34, 38, 39, 44));
      if (r >= 2) sparkle(78, 25 + dy, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return royalcrown_mono;
},
function(){
const pearlearring_mono = (() => {
  // 真珠のイヤリング　12fps・48コマ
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
  // Static thick round gold hoop clasp anchored at top (y 18..62)
  const hoopBuf = new Uint8Array(size * size);
  for (let y = 16; y < 68; y++) {
    for (let x = 52; x < 104; x++) {
      const dx = x - cx, dy = y - 39;
      const d = Math.hypot(dx, dy);
      if (d > 22.5 || d < 12.0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (d > 19.8 || d < 14.5) { hoopBuf[idx] = 2; continue; }
      let dens = 2.0 + (dx / 22) * 4.5 + (dy / 22) * 2.5;
      if (dx < 0 && dy < 4) dens = 0.0;
      hoopBuf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  // Swinging sculpted gold cap + luminous perfectly round milky-white pearl (pivot 78, 56)
  const pearlBuf = new Uint8Array(size * size);
  for (let y = 52; y < 142; y++) {
    for (let x = 36; x < 120; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Sculpted gold bail cap crowning the pearl (y 54..72)
      const capD = Math.hypot(dx / 18, (y - 68) / 14);
      if (y <= 71 && capD <= 1.0 && y >= 55) {
        if (capD > 0.82 || y < 57.5 || y > 68.5) { pearlBuf[idx] = 2; continue; }
        let dens = 2.2 + (dx / 18) * 5.2;
        if (dx < -3) dens = 0.0;
        pearlBuf[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Round milky-white iridescent pearl sphere (center 78, 102, r=36)
      const pd = Math.hypot(dx, y - 102);
      if (pd > 36) continue;
      if (pd > 33.0) { pearlBuf[idx] = 2; continue; }

      const nx = dx / 33, ny = (y - 102) / 33;
      // Soft high-key pearl spherical engraving: snowy white heart, delicate cool lower-right crescent
      let dens = Math.max(0, (nx * 0.62 + ny * 0.62 + 0.14)) * 6.8;
      if (nx < 0.08 && ny < 0.08) dens = 0.0;
      if (pd > 26 && (nx > 0.25 || ny > 0.25)) dens += 2.6;
      // Crisp bright bounce light crescent inside lower shadow edge!
      if (pd > 25 && pd < 30.5 && ny > 0.4 && nx > 0.05 && nx < 0.65) dens = 0.4;
      pearlBuf[idx] = b < clamp(dens, 0, 12.5) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.11;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let i = 0; i < hoopBuf.length; i++) {
      const v = hoopBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    for (let py = 50; py < 146; py++) {
      const ry = py - 56;
      const rowOff = py * size;
      for (let px = 26; px < 130; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 56);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = pearlBuf[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Softly drifting pearlescent luster highlight dot on round pearl surface
    const lx = 66 - Math.sin(ang) * 44 + Math.sin(t * Math.PI / 24) * 6;
    const ly = 56 + Math.cos(ang) * 44 - 12;
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        if (i * i + j * j <= 16) plot(lx + i, ly + j, WHITE);
      }
    }

    if (t >= 8 && t < 20) {
      const r = Math.round(7.5 * pulse(t, 8, 13, 14, 20));
      if (r >= 2) sparkle(63, 89, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pearlearring_mono;
},
function(){
const crystalbrooch_mono = (() => {
  // 水晶のブローチ　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3/4 sheen-masked crystal & silver frame
  const base = new Uint8Array(size * size);
  const cx = 78, cy = 78;

  for (let y = 12; y < 144; y++) {
    for (let x = 20; x < 136; x++) {
      const dx = x - cx, dy = y - cy;
      const nx = dx / 44, ny = dy / 54;
      const e = Math.hypot(nx, ny);
      const ang = Math.atan2(ny, nx);
      // 12 ornate decorative scalloped petals framing silver oval brooch!
      const scallop = 0.085 * Math.pow(Math.abs(Math.sin(ang * 6)), 0.75);
      const outerLimit = 1.0 + scallop;
      if (e > outerLimit) continue;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (e > outerLimit - 0.055) { base[idx] = 2; continue; }

      if (e >= 0.74) {
        // Intricate silver filigree frame with beaded border dots
        if (Math.abs(e - 0.74) < 0.04) { base[idx] = 2; continue; }
        const beadAng = (((ang + Math.PI) / (Math.PI * 2)) * 12) % 1;
        const inBead = Math.hypot((e - 0.88) * 14, (beadAng - 0.5) * 4.5) < 0.75;
        let dens = 1.8 + nx * 3.8 + ny * 3.0;
        if (nx < -0.1 && ny < 0.0) dens = 0.0;
        if (inBead) dens = nx + ny > 0.2 ? 3.2 : 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
        continue;
      }

      // Inner vertical oval-cut glowing cyan crystal gemstone!
      const ce = e / 0.74;
      const sec = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 10);
      const secP = (((ang + Math.PI) / (Math.PI * 2)) * 10) - sec;
      const isTable = Math.abs(ce - 0.54) < 0.032;
      const isMiter = ce > 0.54 && (secP < 0.06 || secP > 0.94);
      if (isTable || isMiter) {
        base[idx] = 2;
        continue;
      }
      if (ce < 0.54) {
        let dens = 0.4 + (ny + 0.3) * 3.2 + (nx + 0.1) * 2.0;
        if (Math.hypot((nx + 0.15) / 0.22, (ny + 0.18) / 0.24) < 1.0) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      } else {
        const alt = (sec & 1) ? 2.6 : -0.6;
        let dens = 3.8 + ny * 4.2 + nx * 3.4 + alt;
        if (nx < -0.1 && ny < -0.1) dens = Math.max(0.0, dens - 4.0);
        if (dens > 9.0 && (((x + y) & 3) === 0)) dens += 1.6;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pos = 68 + ((t * 4.2) % 162);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.72) - pos);
          if (d < 5.0) data[rowOff + x] = WHITE;
          else if (d < 8.0 && bayer[y & 3][x & 3] < 4) data[rowOff + x] = WHITE;
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 12 && t < 26) {
      const r = Math.round(8.5 * pulse(t, 12, 18, 19, 26));
      if (r >= 2) sparkle(78, 22, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crystalbrooch_mono;
},
function(){
const arcanewatch_mono = (() => {
  // 懐中時計型魔具　12fps・48コマ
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

  const base = new Uint8Array(size * size);
  const cx = 78;
  const lidY = 44, dialY = 100;

  // 1. Hinged antique gold pocket watch lid swung open above dial
  for (let y = 14; y < 74; y++) {
    for (let x = 44; x < 112; x++) {
      const dx = (x - cx) / 30, dy = (y - lidY) / 26;
      const e = Math.hypot(dx, dy);
      if (e > 1.0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (e > 0.90) { base[idx] = 2; continue; }
      if (e > 0.78) {
        base[idx] = b < clamp(2.0 + (dx + dy) * 4.0, 0, 13) ? 2 : 1;
        continue;
      }
      // Smooth brushed concave inner gold lid
      let dens = 2.6 + (dx + 0.35) * 4.8 - (dy * 2.2);
      if (dx < -0.1 && dy < 0.0) dens = 0.0;
      if (Math.hypot((dx + 0.25), (dy + 0.2)) < 0.35) dens = 0.0;
      base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  // Hinge bar linking lid & main watch body
  for (let y = 66; y < 76; y++) {
    for (let x = 66; x <= 90; x++) {
      const idx = y * size + x;
      base[idx] = (y < 68 || y > 74 || x < 68 || x > 88) ? 2 : (bayer[y & 3][x & 3] < 4 ? 2 : 1);
    }
  }

  // 2. Main round brass watch case enclosing dark glowing magic circle dial!
  for (let y = 58; y < 142; y++) {
    for (let x = 36; x < 120; x++) {
      const dx = x - cx, dy = y - dialY;
      const r = Math.hypot(dx, dy);
      if (r > 40.5) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (r > 37.6) { base[idx] = 2; continue; }

      if (r > 30.2) {
        // Thick engraved brass watch bezel
        if (r < 32.8) { base[idx] = 2; continue; }
        let dens = 2.4 + (dx / 40) * 5.0 + (dy / 40) * 3.0;
        if (dx < -6 && dy < 0) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
        continue;
      }

      // Dark midnight indigo magic dial with engraved circular hexagram magic array!
      const ang = Math.atan2(dy, dx);
      const isOuterArc = Math.abs(r - 25.0) < 1.2 || Math.abs(r - 17.5) < 0.9;
      // Inscribed hexagram triangle lines (two equilateral triangles!)
      const pTri1 = Math.abs(Math.cos(ang * 3)) > 0.99;
      const hexR1 = 17.5 / Math.max(0.5, Math.abs(Math.cos(((ang + Math.PI / 6) % (Math.PI * 2 / 3) + Math.PI * 2 / 3) % (Math.PI * 2 / 3) - Math.PI / 3)));
      const hexR2 = 17.5 / Math.max(0.5, Math.abs(Math.cos(((ang - Math.PI / 6) % (Math.PI * 2 / 3) + Math.PI * 2 / 3) % (Math.PI * 2 / 3) - Math.PI / 3)));
      const onStar = r > 5 && r < 25 && (Math.abs(r - hexR1 * 0.65) < 0.95 || Math.abs(r - hexR2 * 0.65) < 0.95);
      if (isOuterArc || onStar) {
        base[idx] = 3; // glowing arcane rune line!
        continue;
      }
      base[idx] = b < clamp(11.4 + (r / 30) * 2.2, 9, 14.5) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function drawHand(ang, len, width) {
    const steps = Math.ceil(len * 1.5);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps * len;
      const hx = cx + ca * k, hy = dialY + sa * k;
      for (let j = -width; j <= width; j++) {
        for (let i = -width; i <= width; i++) {
          if (i * i + j * j <= width * width) plot(hx + i, hy + j, WHITE);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3) {
          data[rowOff + x] = (glow > 0.42 || bayer[y & 3][x & 3] < 9) ? WHITE : BLACK;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // 12 pulsing rune clock-tick markers around dial circumference
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const tx = cx + Math.cos(a) * 25.0, ty = dialY + Math.sin(a) * 25.0;
      const bright = (i + Math.floor(t / 4)) % 3 === 0 || glow > 0.72;
      for (let j = -1; j <= 1; j++) {
        for (let k = -1; k <= 1; k++) {
          if (Math.abs(j) + Math.abs(k) <= (bright ? 2 : 1)) plot(tx + k, ty + j, bright ? WHITE : BLACK);
        }
      }
    }

    // Rotating crisp white minute & hour watch hands
    const mAng = -Math.PI / 2 + t * (Math.PI * 2 / 48);
    const hAng = -Math.PI / 6 + t * (Math.PI * 2 / 48) * 0.25;
    drawHand(mAng, 22, 1);
    drawHand(hAng, 13, 1.4);
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 5) plot(cx + i, dialY + j, WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return arcanewatch_mono;
},
function(){
const guildbadge_mono = (() => {
  // 冒険者バッジ　12fps・48コマ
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
  function inPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySDF(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return inPoly(px, py, pts) ? d : -d;
  }

  // 0 empty, 1 white, 2 black, 3/4 sheen-masked shield & swords
  const base = new Uint8Array(size * size);
  const shieldOuter = [[26, 22], [130, 22], [128, 72], [116, 108], [78, 136], [40, 108], [28, 72]];
  const shieldInner = [[35, 31], [121, 31], [119, 71], [108, 101], [78, 125], [48, 101], [37, 71]];

  for (let y = 18; y < 140; y++) {
    for (let x = 22; x < 134; x++) {
      const dOut = polySDF(x, y, shieldOuter);
      if (dOut < 0) continue;
      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];
      if (dOut < 3.0) { base[idx] = 2; continue; }

      const dIn = polySDF(x, y, shieldInner);
      if (dIn < 0) {
        // Thick raised beveled gold shield border
        let gd = 1.6 + ((x - 26) / 104) * 4.4 + ((y - 22) / 114) * 2.6;
        if (x < 68 && y < 68) gd = 0.0;
        base[idx] = b < clamp(gd, 0, 14) ? 2 : 1;
        continue;
      }
      if (dIn < 2.2) { base[idx] = 2; continue; }

      // Red 5-pointed star emblem centered near top of shield (78, 49)
      const sdx = x - 78, sdy = y - 49;
      const sd = Math.hypot(sdx, sdy);
      if (sd <= 14.5) {
        const sa = Math.atan2(sdy, sdx) + Math.PI / 2;
        const sec = ((sa / (Math.PI * 2)) * 5 + 5) % 5;
        const f = Math.abs((sec - Math.floor(sec)) - 0.5) * 2;
        const starR = 5.6 + Math.pow(f, 1.35) * 8.4;
        if (sd <= starR) {
          if (sd > starR - 1.9) base[idx] = 2;
          else base[idx] = (sdx < 0 && sdy < 0) ? 1 : (b < 6.0 ? 2 : 1);
          continue;
        }
      }

      // Crossed silver swords emblem across center
      const dBlade1 = distSeg(x, y, 50, 56, 102, 108);
      const dBlade2 = distSeg(x, y, 106, 56, 54, 108);
      const dGuard1 = distSeg(x, y, 85, 107, 103, 89);
      const dGuard2 = distSeg(x, y, 71, 107, 53, 89);
      const dHilt1 = distSeg(x, y, 94, 98, 108, 112);
      const dHilt2 = distSeg(x, y, 62, 98, 48, 112);

      if (dGuard1 < 3.6 || dGuard2 < 3.6) {
        base[idx] = (dGuard1 < 2.0 || dGuard2 < 2.0) ? 1 : 2;
        continue;
      }
      if (dHilt1 < 3.4 || dHilt2 < 3.4) {
        base[idx] = (dHilt1 < 1.6 || dHilt2 < 1.6) ? (b < 10 ? 2 : 1) : 2;
        continue;
      }
      if (dBlade1 < 5.6 || dBlade2 < 5.6) {
        const db = Math.min(dBlade1, dBlade2);
        if (db > 3.6) { base[idx] = 2; continue; }
        base[idx] = (db < 1.4 || b < 1.2) ? 3 : 4;
        continue;
      }

      // Rich royal blue engraved inner shield field
      let dens = 5.4 + ((x - 36) / 84) * 3.8 + ((y - 31) / 94) * 3.0;
      if (x < 68 && y < 74) dens -= 1.8;
      if (dens > 9.0 && (((x + y) & 3) === 0)) dens += 1.6;
      base[idx] = b < clamp(dens, 2, 14) ? 4 : 3;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.06;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const sheenOn = Math.abs(ang) < 0.032;
    const pos = 68 + ((t * 4.2) % 162);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 78;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 78);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (!v) continue;
          if (v === 3 || v === 4) {
            if (sheenOn && Math.abs((px + py * 0.72) - pos) < 5.0) data[rowOff + px] = WHITE;
            else data[rowOff + px] = v === 4 ? BLACK : WHITE;
          } else {
            data[rowOff + px] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }

    if (t >= 18 && t < 30) {
      const r = Math.round(6.5 * pulse(t, 18, 23, 24, 30));
      if (r >= 2) sparkle(78, 46, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guildbadge_mono;
},
function(){
const goldbracelet_mono = (() => {
  // 黄金の腕輪　12fps・48コマ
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

  // Diagonal tilted thick rope-twist carved gold bangle bracelet with center red gem
  const base = new Uint8Array(size * size);
  const cosT = Math.cos(0.45), sinT = Math.sin(0.45);

  for (let y = 20; y < 138; y++) {
    for (let x = 16; x < 140; x++) {
      const dx = x - 78, dy = y - 78;
      // Local tilted ellipse coordinates (u across width, v along depth)
      const u = dx * cosT + dy * sinT;
      const v = -dx * sinT + dy * cosT;

      const idx = y * size + x;
      const b = bayer[y & 3][x & 3];

      // Back top inner arch (v < 0)
      const backOut = Math.hypot(u / 54, (v + 12) / 34);
      const backIn = Math.hypot(u / 41, (v + 10) / 23);
      const inBack = v < 10 && backOut <= 1.0 && backIn >= 1.0;

      // Thick carved front cuff band (v >= -8)
      const frontOut = Math.hypot(u / 54, (v - 14) / 36);
      const frontTop = Math.hypot(u / 54, (v + 10) / 34);
      const inFront = v >= -8 && Math.abs(u) <= 54 && frontOut <= 1.0 && !(v < 8 && backIn < 1.0);

      if (inFront) {
        const edgeSide = 54 - Math.abs(u);
        if (frontOut > 0.94 || edgeSide < 2.6 || (backIn < 1.08 && v < 8)) { base[idx] = 2; continue; }

        // Central small vivid oval red gem set in raised gold bezel!
        const gd = Math.hypot(u / 10.5, (v - 18) / 9.5);
        if (gd <= 1.0) {
          if (gd > 0.78) { base[idx] = 2; continue; }
          if (u < -1.5 && v < 17) base[idx] = 1;
          else base[idx] = b < clamp(7.2 + (u / 10) * 3.0 + ((v - 18) / 9) * 2.8, 2, 14) ? 2 : 1;
          continue;
        }

        // Bold braided diagonal rope-twist carving across outer gold bangle!
        const rope = Math.sin(u * 0.44 + v * 0.28);
        const ridge = rope > 0.72;
        const trough = rope < -0.78;
        let dens = 2.6 + (u / 54) * 3.8 + ((v + 6) / 48) * 3.0;
        if (trough) dens = 13.0;
        else if (ridge) dens = Math.max(0.0, dens - 4.0);
        if (v < 4) dens -= 1.2;
        base[idx] = b < clamp(dens, 0, 14.5) ? 2 : 1;
        continue;
      }

      if (inBack) {
        if (backOut > 0.93 || backIn < 1.09) { base[idx] = 2; continue; }
        // Dark shaded recessed inner rear wall of gold cuff
        let dens = 6.2 + (u / 54) * 3.0;
        if (u < -18) dens = 2.2;
        base[idx] = b < clamp(dens, 1, 13) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  const pts = [[46, 94], [66, 102], [86, 94], [102, 86], [116, 74]];

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.08;
    const cos = Math.cos(ang), sin = Math.sin(ang);

    data.fill(0);
    for (let py = 12; py < 144; py++) {
      const ry = py - 78;
      const rowOff = py * size;
      for (let px = 12; px < 144; px++) {
        const rx = px - 78;
        const sx = Math.round(rx * cos + ry * sin + 78);
        const sy = Math.round(-rx * sin + ry * cos + 78);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = base[sy * size + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    for (let i = 0; i < pts.length; i++) {
      const [sx, sy] = pts[i];
      const k = (t - i * 8 + 48) % 48;
      if (k < 10) {
        const r = Math.round(6.5 * pulse(k, 0, 4, 5, 10));
        if (r >= 2) sparkle(sx, sy, r);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goldbracelet_mono;
},
function(){
const anklet_mono = (() => {
  // 鈴のアンクレット　12fps・48コマ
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

  // Tilted slender silver oval link chain anklet (centered around 78, 66)
  const chainBuf = new Uint8Array(size * size);
  const cosC = Math.cos(0.32), sinC = Math.sin(0.32);

  for (let y = 16; y < 118; y++) {
    for (let x = 14; x < 142; x++) {
      const dx = x - 78, dy = y - 66;
      const u = dx * cosC + dy * sinC;
      const v = -dx * sinC + dy * cosC;
      const e = Math.hypot(u / 54, v / 28);
      if (e < 0.86 || e > 1.07) continue;

      const ang = Math.atan2(v / 28, u / 54);
      const link = Math.sin(ang * 22);
      // Crisp linked silver bead chain
      const idx = y * size + x;
      if (e > 1.01 || e < 0.91 || link < -0.58) chainBuf[idx] = 2;
      else chainBuf[idx] = (v < 0 || link > 0.2) ? 1 : (bayer[y & 3][x & 3] < 4 ? 2 : 1);
    }
  }

  // Precompute a crisp plump round silver jingle bell sprite (32x34)
  const BW = 36, BH = 38;
  const bellBuf = new Uint8Array(BW * BH);
  for (let y = 0; y < BH; y++) {
    for (let x = 0; x < BW; x++) {
      const dx = x - 18;
      // Top bail loop
      const dLoop = Math.hypot(dx, y - 5);
      if (y <= 10 && dLoop <= 5.2 && dLoop >= 2.0) {
        bellBuf[y * BW + x] = dLoop > 3.6 || dLoop < 2.6 ? 2 : 1;
        continue;
      }
      // Spherical silver jingle bell body
      const d = Math.hypot(dx, y - 22);
      if (d > 14.5) continue;
      const idx = y * BW + x;
      if (d > 11.8) { bellBuf[idx] = 2; continue; }
      // Iconic horizontal bell seam ridge
      if (Math.abs(y - 22) < 1.3) { bellBuf[idx] = 2; continue; }
      // Keyhole sound slot in lower half
      if ((y >= 26 && y <= 31 && Math.abs(dx) < 1.8) || Math.hypot(dx, y - 26) < 2.8) {
        bellBuf[idx] = 2;
        continue;
      }
      const nx = dx / 12, ny = (y - 22) / 12;
      let dens = 1.6 + (nx + 0.35) * 4.8 + (ny + 0.15) * 3.8;
      if (Math.hypot(dx + 4, y - 16) < 4.5) dens = 0.0; // stark glossy white dot
      bellBuf[idx] = bayer[y & 3][x & 3] < clamp(dens, 0, 14) ? 2 : 1;
    }
  }

  function blitBell(ox, oy) {
    for (let y = 0; y < BH; y++) {
      const py = Math.round(oy + y);
      if (py < 0 || py >= size) continue;
      const rowOff = py * size;
      for (let x = 0; x < BW; x++) {
        const v = bellBuf[y * BW + x];
        if (!v) continue;
        const px = Math.round(ox + x);
        if (px >= 0 && px < size) data[rowOff + px] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const sway = Math.round(Math.sin(t * Math.PI / 24) * 2.8);

    data.fill(0);
    for (let y = 0; y < size; y++) {
      const sy = y - sway;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const v = chainBuf[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    const hop = (ph) => Math.round(-Math.abs(Math.sin((t + ph) * Math.PI / 24)) * 5.8);
    const h1 = hop(0), h2 = hop(8), h3 = hop(16);

    blitBell(34, 83 + sway + h1);
    blitBell(65, 92 + sway + h2);
    blitBell(96, 82 + sway + h3);

    if (t % 24 < 6) sparkle(48, 99 + sway + h1, 4);
    if ((t + 16) % 24 < 6) sparkle(79, 108 + sway + h2, 5);
    if ((t + 8) % 24 < 6) sparkle(110, 98 + sway + h3, 4);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return anklet_mono;
},
function(){
const hairpin_mono = (() => {
  // 蝶のかんざし　12fps・48コマ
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

  // Static lacquered black diagonal hair stick (bottom-left -> top-right)
  const stickBuf = new Uint8Array(size * size);
  for (let y = 26; y < 138; y++) {
    for (let x = 20; x < 126; x++) {
      const dx = x - 26, dy = 132 - y;
      const t = clamp((dx * 88 + dy * 92) / (88 * 88 + 92 * 92), 0, 1);
      const px = 26 + 88 * t, py = 132 - 92 * t;
      const d = Math.hypot(x - px, y - py);
      const rad = 2.0 + t * 3.8;
      if (d > rad + 2.1) continue;
      const idx = y * size + x;
      if (d > rad) { stickBuf[idx] = 2; continue; }
      // Sleek lacquered dark stick with thin bright upper highlight edge!
      const side = (x - px) + (y - py);
      if (side < -rad * 0.15 && side > -rad * 0.72) stickBuf[idx] = 1;
      else stickBuf[idx] = bayer[y & 3][x & 3] < 12.2 ? 2 : 1;
    }
  }

  // Precompute golden hanging cord tassel sprite (22x64, pivot top-center)
  const TW = 24, TH = 64;
  function makeTassel(cordLen) {
    const buf = new Uint8Array(TW * TH);
    for (let y = 0; y < TH; y++) {
      for (let x = 0; x < TW; x++) {
        const dx = Math.abs(x - 12);
        const idx = y * TW + x;
        if (y < cordLen) {
          if (dx <= 3.0) buf[idx] = dx > 1.2 ? 2 : 1;
          continue;
        }
        // Decorative gold bead knot
        const dk = Math.hypot(dx, y - (cordLen + 4));
        if (dk <= 5.5) {
          buf[idx] = dk > 3.6 ? 2 : (x < 12 && y < cordLen + 5 ? 1 : (bayer[y & 3][x & 3] < 5 ? 2 : 1));
          continue;
        }
        // Flowing fringed golden tassel skirt
        const fy = (y - (cordLen + 7)) / 24;
        if (fy >= 0 && fy <= 1.0) {
          const hw = 4.2 + fy * 4.4;
          if (dx <= hw) {
            if (dx > hw - 1.9 || fy > 0.92) buf[idx] = 2;
            else {
              const strand = Math.sin(x * 1.45) > 0.55;
              buf[idx] = strand ? 2 : (bayer[y & 3][x & 3] < 2.2 + (x > 13 ? 3.5 : 0) ? 2 : 1);
            }
          }
        }
      }
    }
    return buf;
  }
  const tassel1 = makeTassel(22);
  const tassel2 = makeTassel(30);

  // Precompute ornate crimson butterfly ornament (open vs half-closed wings!)
  const BW = 84, BH = 64;
  function makeButterfly(sx) {
    const buf = new Uint8Array(BW * BH);
    const cx0 = 42, cy0 = 32;
    for (let y = 0; y < BH; y++) {
      for (let x = 0; x < BW; x++) {
        const dx = (x - cx0) / sx;
        const dy = y - cy0;
        const adx = Math.abs(dx);
        const idx = y * BW + x;
        const b = bayer[y & 3][x & 3];

        // Central golden butterfly body
        const db = Math.hypot((x - cx0) / 3.8, (dy + 1) / 14);
        if (db <= 1.0) {
          buf[idx] = db > 0.65 ? 2 : (dy < 0 ? 1 : (b < 4 ? 2 : 1));
          continue;
        }
        // Two tiny curved antennae above body
        if (dy < -8 && dy > -24 && (Math.abs(adx - (-dy - 8) * 0.45) < 1.3)) {
          buf[idx] = 2;
          continue;
        }
        // Upper sweeping forewings + smaller tucked rounded hindwings
        const fx = (adx - 19) * 0.94 + (dy + 10) * 0.34;
        const fy = -(adx - 19) * 0.34 + (dy + 10) * 0.94;
        const du = Math.hypot(fx / 19.5, fy / 12.2);
        const dl = Math.hypot((adx - 11.5) / 10.5, (dy - 11) / 10.5);
        const dw = Math.min(du, dl);
        if (dw <= 1.0) {
          if (dw > 0.80) { buf[idx] = 2; continue; }
          // Decorative pale wing spot accents
          if (Math.hypot(adx - 24, dy + 13) < 4.2 || Math.hypot(adx - 13, dy - 12) < 2.6) {
            buf[idx] = 1;
            continue;
          }
          // Rich crimson wing shade with crisp engraved wing veins
          const vein = Math.abs(Math.sin((Math.atan2(dy, adx)) * 5)) > 0.94;
          let dens = 4.6 + (dx > 0 ? 2.8 : 0.0) + (dw > 0.58 ? 2.2 : 0.0);
          if (vein) dens = 13.0;
          buf[idx] = b < clamp(dens, 1, 14) ? 2 : 1;
        }
      }
    }
    return buf;
  }
  const bfOpen = makeButterfly(1.0);
  const bfMid = makeButterfly(0.76);

  function blitRot(buf, w, h, ox, oy, pivX, pivY, ang) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const minY = Math.max(0, Math.floor(oy - 10));
    const maxY = Math.min(size - 1, Math.ceil(oy + h + 10));
    const minX = Math.max(0, Math.floor(ox - 16));
    const maxX = Math.min(size - 1, Math.ceil(ox + w + 16));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - (oy + pivY);
      const rowOff = py * size;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - (ox + pivX);
        const sx = Math.round(rx * cos + ry * sin + pivX);
        const sy = Math.round(-rx * sin + ry * cos + pivY);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
          const v = buf[sy * w + sx];
          if (v) data[rowOff + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  function blit(buf, w, h, ox, oy) {
    for (let y = 0; y < h; y++) {
      const py = oy + y;
      if (py < 0 || py >= size) continue;
      const rowOff = py * size;
      for (let x = 0; x < w; x++) {
        const v = buf[y * w + x];
        if (!v) continue;
        const px = ox + x;
        if (px >= 0 && px < size) data[rowOff + px] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const w = Math.sin(t * Math.PI / 24);
    const shut = Math.sin(t * Math.PI / 12) > 0.4;

    data.fill(0);
    for (let i = 0; i < stickBuf.length; i++) {
      const v = stickBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    blitRot(tassel1, TW, TH, 84, 58, 12, 2, w * 0.14);
    blitRot(tassel2, TW, TH, 102, 58, 12, 2, Math.sin(t * Math.PI / 24 - 0.6) * 0.16);
    blit(shut ? bfMid : bfOpen, BW, BH, 60, 14);

    if (t >= 8 && t < 20) {
      const r = Math.round(5.5 * pulse(t, 8, 13, 14, 20));
      if (r >= 2) sparkle(102, 42, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hairpin_mono;
},
function(){
const royalchalice_mono = (() => {
  // 黄金の秘宝杯　12fps・48コマ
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

  // 0 empty, 1 white, 2 black, 3/4 sheen-masked bowl rim & gems
  const base = new Uint8Array(size * size);
  const cx = 78;

  function cupWidth(y) {
    if (y < 24 || y > 100) return -1;
    if (y < 36) return 44 + (y - 24) * 0.4;
    if (y < 60) {
      const t = (y - 36) / 24;
      return 48.8 - t * t * 14;
    }
    if (y < 83) {
      const t = (y - 60) / 23;
      return 34.8 * Math.sqrt(Math.max(0.1, 1 - t * t * 0.90));
    }
    if (y < 93) return 11.4;
    return 10.6;
  }

  for (let y = 14; y < 142; y++) {
    for (let x = 28; x < 128; x++) {
      const idx = y * size + x;
      const dx = x - cx, adx = Math.abs(dx);
      const b = bayer[y & 3][x & 3];

      const footE = Math.hypot(dx / 45, (y - 122) / 14);
      const neckE = Math.hypot(dx / 26, (y - 110) / 12);
      const inFoot = (y >= 102 && footE <= 1.0) || (y >= 98 && y <= 116 && neckE <= 1.0);
      const inKnop = Math.hypot(dx / 16, (y - 93) / 7.5) <= 1.0;
      const cw = cupWidth(y);
      const inCup = cw > 0 && adx <= cw;
      const inStem = y >= 78 && y <= 110 && adx <= 10.6;

      // Top elliptical bowl opening
      const rimOut = Math.hypot(dx / 46, (y - 26) / 11);
      const rimIn = Math.hypot(dx / 39, (y - 26.5) / 7.8);
      if (rimOut <= 1.0 && y >= 14) {
        if (rimOut > 0.89 || (rimIn >= 0.92 && rimIn <= 1.03)) { base[idx] = 2; continue; }
        if (rimIn < 0.92) {
          const iy = (y - 20) / 14;
          const dens = 12.2 - iy * 4.5 + (dx > 0 ? 1.6 : -1.0);
          base[idx] = b < dens ? 2 : 1;
        } else {
          base[idx] = b < (dx < 8 ? 0.5 : 2.5) ? 4 : 3;
        }
        continue;
      }

      if (inCup && y >= 29) {
        const edge = cw - adx;
        if (edge < 2.8 || (y > 82 && y < 86 && adx > 9)) { base[idx] = 2; continue; }
        const nx = dx / cw, ny = (y - 54) / 30;
        let dens = 2.6 + (nx + 0.35) * 6.4 + Math.max(0, ny) * 3.6;
        if (nx > -0.68 && nx < -0.34 && ny < 0.45) dens = 0.0;
        if (nx < -0.78) dens = 4.2;
        if (nx > 0.52) dens += 2.6;
        // Upper ornate engraved bead rim band
        if (Math.abs(y - 38) < 1.8) { base[idx] = 2; continue; }
        if (Math.abs(y - 34) < 1.3) dens = 0.4;
        if (Math.abs(y - 76) < 1.6) { base[idx] = 2; continue; }
        if (Math.abs(y - 73) < 1.3) dens = 0.4;
        base[idx] = b < clamp(dens, 0, 14) ? 4 : 3;
      } else if (inKnop) {
        const ke = Math.hypot(dx / 16, (y - 93) / 7.5);
        if (ke > 0.84) { base[idx] = 2; continue; }
        const nx = dx / 16;
        let dens = 3.2 + (nx + 0.3) * 6.8;
        if (nx > -0.6 && nx < -0.15 && y < 94) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
      } else if (inStem) {
        if (adx > 7.8) { base[idx] = 2; continue; }
        const nx = dx / 10.6;
        let dens = 3.6 + (nx + 0.35) * 6.8;
        if (nx > -0.6 && nx < -0.2) dens = 0.0;
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
      } else if (inFoot) {
        if (footE > 0.90 || (y < 112 && neckE > 0.86 && Math.abs(dx) > 18)) { base[idx] = 2; continue; }
        const nx = dx / 45;
        let dens = 3.4 + (nx + 0.35) * 6.2 + (y > 123 ? 4.2 : 0);
        if (nx > -0.66 && nx < -0.24 && y < 124) dens = 0.0;
        if (Math.abs(y - 122) < 1.8 && adx < 40) dens = 13.0;
        if (y > 126 && adx < 32 && y < 131) dens -= 1.8;
        base[idx] = b < clamp(dens, 0, 14) ? 2 : 1;
      }
    }
  }

  // Three royal jewels embedded around the chalice belly: left sapphire, center ruby, right sapphire
  const jewels = [[50, 56, 8.5, 10.8, 7.6], [78, 56, 11.4, 14.0, 9.2], [106, 56, 8.5, 10.8, 7.6]];
  for (const [gx, gy, rx, ry, gDens] of jewels) {
    for (let y = Math.floor(gy - ry - 4); y <= Math.ceil(gy + ry + 4); y++) {
      for (let x = Math.floor(gx - rx - 4); x <= Math.ceil(gx + rx + 4); x++) {
        const gBz = Math.hypot((x - gx) / (rx + 3.2), (y - gy) / (ry + 3.4));
        if (gBz > 1.0) continue;
        const gIn = Math.hypot((x - gx) / rx, (y - gy) / ry);
        const idx = y * size + x;
        const b = bayer[y & 3][x & 3];
        if (gBz > 0.88 || (gIn > 0.90 && gIn <= 1.05)) base[idx] = 2;
        else if (gIn > 0.90) base[idx] = (x < gx && y < gy) ? 1 : (b < 6 ? 2 : 1);
        else {
          if (Math.hypot((x - gx + rx * 0.28) / (rx * 0.34), (y - gy + ry * 0.26) / (ry * 0.34)) < 1.0) base[idx] = 1;
          else base[idx] = b < clamp(gDens + ((x - gx) / rx) * 3.0 + ((y - gy) / ry) * 2.8, 5, 14.5) ? 4 : 3;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function sparkle(cx0, cy0, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx0 + i, cy0, BLACK); plot(cx0, cy0 + i, BLACK);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) plot(cx0 + i, cy0 + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx0 + i, cy0, WHITE); plot(cx0, cy0 + i, WHITE);
    }
    plot(cx0, cy0, WHITE);
  }
  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pos = 68 + ((t * 4.2) % 162);

    for (let y = 0; y < size; y++) {
      const rowOff = y * size;
      for (let x = 0; x < size; x++) {
        const v = base[rowOff + x];
        if (!v) { data[rowOff + x] = 0; continue; }
        if (v === 3 || v === 4) {
          const d = Math.abs((x + y * 0.82) - pos);
          if (d < 4.5) data[rowOff + x] = WHITE;
          else if (d < 7.2 && bayer[y & 3][x & 3] < 4) data[rowOff + x] = WHITE;
          else data[rowOff + x] = v === 4 ? BLACK : WHITE;
        } else {
          data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    if (t >= 10 && t < 26) {
      const r = Math.round(8.5 * pulse(t, 10, 16, 18, 26));
      if (r >= 2) sparkle(75, 51, r);
    }
    if (t >= 28 && t < 40) {
      const r = Math.round(5.5 * pulse(t, 28, 33, 34, 40));
      if (r >= 2) sparkle(46, 30, r);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return royalchalice_mono;
}
]);
