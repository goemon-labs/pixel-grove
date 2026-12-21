window.pixelBatch("2061-mono",[
function(){
const icetray_mono = (() => {
  // 製氷皿　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Oblique parallelogram ice tray coordinates (4 cols x 2 rows)
  const sw = 156, sh = 110;
  const trayBuf = new Uint8Array(sw * sh);
  const ox = 0, oy = 25;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function inQuad(px, py, q) {
    let inside = false;
    for (let i = 0, j = 3; i < 4; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function quadDist(px, py, q) {
    let d = Infinity;
    for (let i = 0, j = 3; i < 4; j = i++) {
      const s = distSeg(px, py, q[j][0], q[j][1], q[i][0], q[i][1]);
      if (s < d) d = s;
    }
    return inQuad(px, py, q) ? d : -d;
  }

  const topQ = [[38, 16], [136, 16], [114, 58], [16, 58]];
  const frontQ = [[16, 58], [114, 58], [114, 86], [16, 86]];
  const rightQ = [[114, 58], [136, 16], [136, 44], [114, 86]];

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const dTop = quadDist(x, y, topQ);
      const dFr = quadDist(x, y, frontQ);
      const dRi = quadDist(x, y, rightQ);
      const dMax = Math.max(dTop, dFr, dRi);
      if (dMax < 0) continue;

      const idx = y * sw + x;
      if (dMax < 2.7) { trayBuf[idx] = 2; continue; }

      if (dTop >= dFr && dTop >= dRi) {
        // Upper flat deck with crisp bright white plastic bevel + dark rim edge
        const edge = dTop < 5.0;
        let d = edge ? 0.0 : 2.2;
        if (dTop < 1.8) d = 14.0;
        // Ribbed subtle wells recessed grid shadow
        const gx = x - (38 - (y - 16) * 22 / 42);
        const u = gx / 98, v = (y - 16) / 42;
        if (u > 0.05 && u < 0.95 && v > 0.08 && v < 0.92) {
          const cu = (u - 0.05) / 0.90 * 4;
          const cv = (v - 0.08) / 0.84 * 2;
          const fu = cu - Math.floor(cu), fv = cv - Math.floor(cv);
          if (fu > 0.08 && fu < 0.92 && fv > 0.12 && fv < 0.88) {
            d = (fv < 0.25 || fu < 0.20) ? 10.5 : 6.2;
          } else d = 0.6;
        }
        trayBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      } else if (dFr >= dRi) {
        // Front vertical plastic wall with moulded vertical compartment creases
        const u = clamp((x - 16) / 98, 0, 1);
        const v = clamp((y - 58) / 28, 0, 1);
        let d = 2.8 + v * 4.5;
        if (v < 0.16) d = 0.0; // crisp white rim edge
        else if (v < 0.22) d = 11.0;
        const seam = Math.abs((u * 4) - Math.round(u * 4));
        if (seam < 0.06 && u > 0.05 && u < 0.95 && v > 0.18) d += 4.2;
        trayBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      } else {
        // Shaded right oblique side wall
        const v = clamp((y - (58 - (x - 114) * 42 / 22)) / 28, 0, 1);
        let d = 7.2 + v * 4.5;
        if (Math.abs(x - 114) < 2.2) d = 12.0;
        trayBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    }
  }

  // Crisp glossy rounded ice cube sprite (24x20)
  const cw = 26, ch = 22;
  const cubeBuf = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const qTop = [[7, 2], [23, 2], [18, 12], [2, 12]];
      const qFr = [[2, 12], [18, 12], [18, 19], [2, 19]];
      const qRi = [[18, 12], [23, 2], [23, 10], [18, 19]];
      const dt = quadDist(x, y, qTop), df = quadDist(x, y, qFr), dr = quadDist(x, y, qRi);
      const dm = Math.max(dt, df, dr);
      if (dm < -0.1) continue;
      const idx = y * cw + x;
      if (dm < 2.0) { cubeBuf[idx] = 2; continue; }
      if (dt >= df && dt >= dr) {
        // Snowy glossy top crystal face with diagonal glint
        cubeBuf[idx] = (Math.abs((x - 11) + (y - 6) * 0.8) < 2.8) ? 1 : (bayer[y & 3][x & 3] < 1.2 ? 2 : 1);
      } else if (df >= dr) {
        cubeBuf[idx] = bayer[y & 3][x & 3] < (y > 16 ? 5.2 : 2.6) ? 2 : 1;
      } else {
        cubeBuf[idx] = bayer[y & 3][x & 3] < 7.8 ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    data.fill(0);
    const twist = pulse(t, 7, 22, 28, 45) - 0.6 * pulse(t, 43, 50, 54, 65);
    const roll = x => Math.round((x - 76) * twist * 0.14);

    // Draw flexing tray
    for (let x = 0; x < sw; x++) {
      const dyOff = roll(x);
      for (let y = 0; y < sh; y++) {
        const v = trayBuf[y * sw + x];
        if (!v) continue;
        const ty = oy + y + dyOff;
        if (ty >= 1 && ty < size - 1) data[ty * size + (ox + x)] = v === 2 ? BLACK : WHITE;
      }
    }

    // Draw 4x2 rising ice cubes popping out cleanly inside pocket wells
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 4; i++) {
        const cx0 = 33 + i * 22 - j * 10;
        const start = i * 3 + j * 4;
        const lift = Math.round(13 * pulse(t - start, 10, 20, 25, 34));
        const cy0 = oy + 19 + j * 18 - lift;
        const dyOff = roll(cx0 + 12);
        for (let y = 0; y < ch; y++) {
          const ty = cy0 + y + dyOff;
          if (ty < 1 || ty >= size - 1) continue;
          for (let x = 0; x < cw; x++) {
            const v = cubeBuf[y * cw + x];
            if (!v) continue;
            const tx = cx0 + x;
            if (tx >= 1 && tx < size - 1) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icetray_mono;
},
function(){
const drinkingstraw_mono = (() => {
  // ストロー　12fps・60コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawTube(ax, ay, angle, len, hw, isMouth) {
    const c = Math.cos(angle), s = Math.sin(angle);
    // Direction vector pointing along tube (isMouth: upward from joint, else downward from joint)
    const dir = isMouth ? -1 : 1;
    const tx = -s * dir, ty = c * dir;
    const nx = c, ny = s; // across tube (-hw left, +hw right)

    const y0 = Math.max(4, Math.floor(Math.min(ay, ay + ty * len) - hw - 8));
    const y1 = Math.min(size - 5, Math.ceil(Math.max(ay, ay + ty * len) + hw + 8));
    const x0 = Math.max(4, Math.floor(Math.min(ax, ax + tx * len) - hw - 8));
    const x1 = Math.min(size - 5, Math.ceil(Math.max(ax, ax + tx * len) + hw + 8));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const rx = x - ax, ry = y - ay;
        const along = rx * tx + ry * ty;
        const across = rx * nx + ry * ny;
        if (along < -2 || along > len + 3) continue;
        if (Math.abs(across) > hw + 1) continue;

        // Rounded oval cap at outer end
        if (along > len - 4) {
          const capY = (along - (len - 4)) / 5.5;
          const capX = across / hw;
          const r2 = capX * capX + capY * capY;
          if (r2 > 1.0) continue;
          if (r2 > 0.62) { setPx(x, y, BLACK); continue; }
          if (isMouth) {
            // Hollow drinking spout interior dark hole
            const h2 = (capX * 1.45) ** 2 + (capY * 1.7) ** 2;
            setPx(x, y, h2 < 0.72 ? BLACK : WHITE);
          } else {
            setPx(x, y, bayer[y & 3][x & 3] < 5.5 ? BLACK : WHITE);
          }
          continue;
        }

        if (Math.abs(across) > hw - 2.6 || along < 1.0) {
          setPx(x, y, BLACK);
          continue;
        }

        // Bold diagonal red-and-white barber stripes wrapping around cylinder
        const w = across / hw; // -1 lit left, +1 shaded right
        const phase = ((along * 0.145 + across * 0.12) % 2.8 + 2.8) % 2.8;
        const isStripe = phase < 1.25;
        if (isStripe) {
          // Crisp engraved dark stripe with specular sheen bar on left
          const d = w < -0.22 ? 4.2 : (w > 0.35 ? 12.2 : 8.8);
          setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        } else {
          // Pure white paper stripe with subtle cylinder shadow on right rim
          const d = w > 0.42 ? 3.5 : (w > 0.2 ? 1.2 : 0.0);
          setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        }
      }
    }
  }

  function drawAccordionJoint(jx, jy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const hw = 10.2, hh = 13.5;
    for (let y = Math.floor(jy - 20); y <= Math.ceil(jy + 20); y++) {
      for (let x = Math.floor(jx - 20); x <= Math.ceil(jx + 20); x++) {
        const rx = x - jx, ry = y - jy;
        const u = rx * c + ry * s;
        const v = -rx * s + ry * c;
        if (Math.abs(v) > hh) continue;
        // Accordion pleated zig-zag width profile
        const pleat = Math.cos(v * 1.15);
        const curHw = hw + pleat * 2.2;
        if (Math.abs(u) > curHw) continue;
        if (Math.abs(u) > curHw - 2.4 || Math.abs(v) > hh - 1.8) { setPx(x, y, BLACK); continue; }
        // Crisp horizontal bellows crease shadow lines
        if (pleat < -0.55) { setPx(x, y, BLACK); continue; }
        const shade = u > 3.5 ? 5.2 : (u < -2.5 ? 0.0 : 1.4);
        setPx(x, y, bayer[y & 3][x & 3] < shade ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const flex = pulse(t, 5, 24, 34, 53);
    const turn = 0.28 + 0.96 * (0.5 - 0.5 * Math.cos(flex * Math.PI));
    const jx = 68, jy = 62;

    drawTube(jx, jy, 0.17, 76, 9.8, false);
    drawTube(jx, jy, turn, 48, 9.8, true);
    drawAccordionJoint(jx, jy, turn * 0.52);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return drinkingstraw_mono;
},
function(){
const sakeflask_mono = (() => {
  // 徳利　12fps・72コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Tokkuri silhouette half-width profile (y in [0..108], 0 = lip top, 108 = base foot)
  function flaskHalfW(v) {
    // v in [0..1]
    if (v < 0.08) return 18.0 - Math.sin((v / 0.08) * Math.PI * 0.5) * 3.8;
    if (v < 0.24) return 14.2 - Math.sin(((v - 0.08) / 0.16) * Math.PI * 0.5) * 4.2;
    if (v < 0.40) return 10.0 + (1 - Math.cos(((v - 0.24) / 0.16) * Math.PI * 0.5)) * 6.0;
    if (v < 0.68) {
      const u = (v - 0.40) / 0.28;
      return 16.0 + Math.sin(u * Math.PI * 0.5) * 23.0;
    }
    if (v < 0.90) {
      const u = (v - 0.68) / 0.22;
      return 39.0 - Math.pow(u, 1.55) * 14.5;
    }
    return 24.5 - ((v - 0.90) / 0.10) * 1.5;
  }

  const h = 110;
  const pivX = 0, pivY = 58; // local pivot near belly center

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawFlask(angle, ox, oy) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = 6; y < size - 6; y++) {
      for (let x = 6; x < size - 6; x++) {
        const dx = x - ox, dy = y - oy;
        // Inverse rotate back into upright flask coords (lx centered at 0, ly in [0..h])
        const lx = dx * c + dy * s + pivX;
        const ly = -dx * s + dy * c + pivY;
        if (ly < -6 || ly > h + 4) continue;
        const v = clamp(ly / h, 0, 1);
        const hw = flaskHalfW(v);
        if (Math.abs(lx) > hw + 1) continue;

        // Top oval opening lip perspective
        if (ly <= 8) {
          const dLip = Math.hypot(lx / 18.0, (ly - 3.0) / 6.5);
          if (dLip > 1.0) continue;
          if (dLip > 0.72) { setPx(x, y, BLACK); continue; }
          // Dark hollow neck interior
          const dHole = Math.hypot(lx / 11.2, (ly - 3.0) / 3.8);
          setPx(x, y, dHole < 1.0 ? BLACK : WHITE);
          continue;
        }

        // Bottom rounded ceramic foot ring curve
        const footDrop = Math.sqrt(Math.max(0, 1 - Math.pow(clamp(lx / Math.max(1, hw), -1, 1), 2))) * 3.5;
        if (ly > h - 3.5 + footDrop) continue;
        const edge = Math.min(hw - Math.abs(lx), h - 3.5 + footDrop - ly);
        if (edge < 2.8) { setPx(x, y, BLACK); continue; }

        const w = lx / Math.max(1, hw); // -1 left, +1 right
        // Bold traditional indigo ceramic horizontal belly band!
        const inBand = ly > 72 && ly < 84;
        if (inBand) {
          if (ly < 73.8 || ly > 82.2) { setPx(x, y, BLACK); continue; }
          const gloss = w > -0.58 && w < -0.28;
          const d = gloss ? 1.5 : 8.5 + (w > 0.15 ? 4.0 : 0);
          setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
          continue;
        }

        // Crisp unglazed white foot ring at bottom
        if (ly > h - 9.5) {
          setPx(x, y, bayer[y & 3][x & 3] < (ly < h - 8.2 ? 12.0 : (w > 0.1 ? 6.5 : 2.5)) ? BLACK : WHITE);
          continue;
        }

        // Fine white porcelain: airy pure white lit left side, delicate cool stipple shading on right curve
        let density = w < -0.15 ? 0.0 : (w + 0.15) * 3.8;
        if (w > 0.58) density += 3.5;
        if (ly > 24 && ly < 36) density += 1.4; // slight shadow under flared lip
        // Crisp porcelain specular glint on upper-left shoulder
        if (ly > 44 && ly < 66 && w > -0.66 && w < -0.44) density = 0.0;
        setPx(x, y, bayer[y & 3][x & 3] < density ? BLACK : WHITE);
      }
    }
  }

  function drawDrop(dx, dy, scale) {
    if (scale < 0.15) return;
    const r = 8.0 * scale;
    for (let y = Math.floor(dy - r * 1.6); y <= Math.ceil(dy + r * 1.2); y++) {
      for (let x = Math.floor(dx - r - 1); x <= Math.ceil(dx + r + 1); x++) {
        const lx = (x - dx) / r;
        const ly = (y - dy) / r;
        const shape = ly < 0 ? (lx * lx * (1 + Math.max(0, -ly) * 1.1) + (ly + 0.1) ** 2 * 0.65) : (lx * lx + ly * ly);
        if (shape > 1.0) continue;
        if (shape > 0.56) { setPx(x, y, BLACK); continue; }
        const glint = lx < -0.1 && ly < 0.2 && ly > -0.4;
        setPx(x, y, glint ? WHITE : (bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    data.fill(0);

    const pour = pulse(t, 7, 28, 38, 62);
    const angle = pour * 1.50;
    const ox = 78 - Math.round(pour * 12);
    const oy = 82 - Math.round(pour * 10);

    drawFlask(angle, ox, oy);

    if (t >= 26 && t <= 48) {
      const fall = Math.max(0, t - 35);
      const sz = pulse(t, 25, 34, 42, 49);
      const dropX = 119;
      const dropY = 82 + Math.round(fall * fall * 0.28);
      if (dropY < size - 10) drawDrop(dropX, dropY, sz);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sakeflask_mono;
},
function(){
const asianpear_mono = (() => {
  // 和梨　12fps・72コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Precompute pear body sprite (122x122) with crisp woodcut shading + nashi lenticel speckles
  const pw = 124, ph = 124;
  const pearBuf = new Uint8Array(pw * ph);
  const pcx = 62, pcy = 68;

  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const idx = y * pw + x;
      let col = 0;

      // Short sturdy curved stem emerging from top crown dimple
      if (y >= 11 && y <= 36) {
        const stemX = pcx - 2 + Math.sin((36 - y) * 0.08) * 3.8;
        const dist = Math.abs(x - stemX);
        const hw = y < 16 ? 4.8 : 3.8;
        if (dist <= hw) {
          col = (dist > hw - 2.0 || y < 13.5) ? 2 : (x < stemX ? 1 : (bayer[y & 3][x & 3] < 9.5 ? 2 : 1));
        }
      }

      // Slightly flattened plump round Asian pear shape
      const dx = x - pcx, dy = y - pcy;
      const nx = dx / 50.5;
      // Subtle top crown dimple & gently flattened bottom base
      const dimple = Math.exp(-dx * dx / 150) * (dy < 0 ? 7.5 : -2.2);
      const wide = 1 + (dy > 0 ? 0.03 * Math.sin(Math.min(1, dy / 45) * Math.PI) : -0.05 * Math.min(1, -dy / 45));
      const ny = (dy + dimple) / 44.5;
      const r = Math.hypot(nx / wide, ny);

      if (r <= 1.0) {
        const edge = (1 - r) * 46;
        if (edge < 2.8) col = 2;
        else {
          // Crown recessed pit shadow around stem base
          const dPit = Math.hypot(dx / 17, (dy + 34) / 7.5);
          if (dPit < 1.0) {
            col = bayer[y & 3][x & 3] < (11.5 - dPit * 4.5) ? 2 : 1;
          } else {
            // Smooth spherical illumination from upper-left
            const nz = Math.sqrt(Math.max(0, 1 - r * r));
            const ndl = nx * (-0.52) + ny * (-0.55) + nz * 0.65;
            let density = (1 - ndl) * 7.8 - 1.4;
            if (r > 0.85 && ndl < 0.35) density += 2.2;
            // Bright soft specular highlight oval on upper-left cheek
            const hDist = Math.hypot((dx + 19) / 14, (dy + 15) / 11);
            if (hDist < 1.0) density -= (1 - hDist) * 5.2;

            // Signature bright pale nashi fruit speckles (lenticels)
            const sp = hash2(Math.floor(x / 5), Math.floor(y / 5));
            const sx = (Math.floor(x / 5) * 5) + 2, sy = (Math.floor(y / 5) * 5) + 2;
            if (sp > 0.72 && Math.hypot(x - sx, y - sy) < 1.25 && r < 0.90) {
              col = 1;
            } else {
              col = bayer[y & 3][x & 3] < density ? 2 : 1;
            }
          }
        }
      }

      pearBuf[idx] = col;
    }
  }

  // Crisp veined green leaf sprite (60x36) anchored at left tip (4, 24)
  const lw = 60, lh = 36;
  const leafBuf = new Uint8Array(lw * lh);
  for (let y = 0; y < lh; y++) {
    for (let x = 0; x < lw; x++) {
      const u = (x - 2) / 53;
      if (u < 0 || u > 1) continue;
      // Arched pointed pear leaf silhouette
      const midY = 23 - Math.sin(u * Math.PI * 0.85) * 10 - u * 4;
      const hw = Math.sin(Math.pow(u, 0.72) * Math.PI) * 13.5;
      const d = Math.abs(y - midY);
      if (d > hw) continue;
      const idx = y * lw + x;
      if (d > hw - 2.4) { leafBuf[idx] = 2; continue; }
      // Crisp central midrib highlight + curved lateral veins
      if (d < 1.3 && u < 0.9) { leafBuf[idx] = 1; continue; }
      const vein = Math.sin(u * 18 - Math.abs(y - midY) * 0.45);
      let density = (y > midY ? 8.2 : 4.2) + (vein > 0.78 ? 4.5 : 0);
      if (y < midY - 3 && u < 0.6) density -= 2.2;
      leafBuf[idx] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  function blitRot(buf, w, h, pivX, pivY, ox, oy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.62);
    const x0 = Math.max(1, Math.floor(ox - rx)), x1 = Math.min(size - 2, Math.ceil(ox + rx));
    const y0 = Math.max(1, Math.floor(oy - rx)), y1 = Math.min(size - 2, Math.ceil(oy + rx));
    for (let y = y0; y <= y1; y++) {
      const dy = y - oy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - ox;
        const sx = Math.round(dx * c + dy * s + pivX);
        const sy = Math.round(-dx * s + dy * c + pivY);
        if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
        const v = buf[sy * w + sx];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    data.fill(0);

    const a = t * Math.PI / 36;
    const turn = Math.sin(a) * 0.12;
    const shiftX = Math.round(4 * Math.sin(a));

    blitRot(pearBuf, pw, ph, pcx, pcy, 76 + shiftX, 82, turn);
    blitRot(leafBuf, lw, lh, 3, 23, 74 + shiftX + Math.round(35 * turn), 39, turn + 0.22 * Math.sin(a - 0.9));

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return asianpear_mono;
},
function(){
const peppercorns_mono = (() => {
  // 黒こしょう　12fps・78コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Organic layered mound of black peppercorns (back to front)
  const berries = [
    [76, 62, 14.5], [96, 66, 13.5], [56, 72, 14.5], [79, 76, 15.0], [103, 82, 14.0],
    [40, 86, 14.5], [62, 88, 15.0], [87, 92, 15.0], [112, 96, 14.0],
    [29, 100, 14.5], [49, 102, 15.5], [71, 104, 15.0], [95, 106, 15.0], [118, 108, 14.0],
    [41, 114, 14.0], [64, 115, 14.5], [85, 116, 14.5], [106, 114, 13.5]
  ];

  function drawBerry(buf, cx, cy, r, rot, isUint32) {
    const x0 = Math.max(1, Math.floor(cx - r - 1)), x1 = Math.min(size - 2, Math.ceil(cx + r + 1));
    const y0 = Math.max(1, Math.floor(cy - r - 1)), y1 = Math.min(size - 2, Math.ceil(cy + r + 1));
    const cr = Math.cos(rot), sr = Math.sin(rot);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const idx = y * size + x;
        if (d2 > 0.72) {
          buf[idx] = isUint32 ? BLACK : 2;
          continue;
        }
        // Wrinkled peppercorn surface pattern rotated for rolling sphere
        const rx = dx * cr - dy * sr;
        const ry = dx * sr + dy * cr;
        const wrinkle = Math.sin(rx * 7.2 + Math.cos(ry * 6.5) * 1.1) + Math.cos(ry * 6.8 - rx * 3.0);
        // Strong upper-left crescent highlight so every dark berry pops cleanly!
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const ndl = dx * (-0.52) + dy * (-0.58) + nz * 0.62;
        let density = 10.6 - ndl * 7.4 + (wrinkle > 0.65 ? 3.5 : (wrinkle < -0.7 ? -2.8 : 0));
        // Crisp bright white specular glint dot
        if (Math.hypot(dx + 0.36, dy + 0.36) < 0.24) density = 0.0;
        // Subtle crisp light rim separation along upper arc
        const col = bayer[y & 3][x & 3] < density ? 2 : 1;
        buf[idx] = isUint32 ? (col === 2 ? BLACK : WHITE) : col;
      }
    }
  }

  const base = new Uint8Array(size * size);
  for (const [bx, by, br] of berries) {
    drawBerry(base, bx, by, br, (bx + by) * 0.07, false);
  }

  return function(frame = 0) {
    const t = frame % 78;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const roll = pulse(t, 8, 42, 56, 57);
    if (t <= 56) {
      const rx = 68 + roll * 63;
      const ry = 46 + roll * roll * 66 - Math.abs(Math.sin(roll * 4 * Math.PI)) * 5.0;
      drawBerry(data, rx, ry, 14.5, roll * 6.5, true);
    } else {
      const reset = pulse(t, 56, 76, 77, 78);
      if (1 - reset > 0.15) drawBerry(data, 131, 112, 14.5 * (1 - reset), 6.5, true);
      if (reset > 0.15) drawBerry(data, 68, 56 - reset * 10, 14.5 * reset, 0, true);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peppercorns_mono;
},
function(){
const cinnamon_mono = (() => {
  // シナモンスティック　12fps・66コマ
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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Build cinnamon quill stick sprite (136x120) diagonally angled from upper-left to lower-right
  const sw = 136, sh = 120;
  const spr = new Uint8Array(sw * sh);
  const ax = 30, ay = 34; // back-left end
  const bx = 98, by = 82; // front-right scroll face center
  const vx = bx - ax, vy = by - ay;
  const len = Math.hypot(vx, vy);
  const ux = vx / len, uy = vy / len;
  const nx = -uy, ny = ux; // upper-right perpendicular

  function paintScroll(cx, cy, rOuter, sign, isLooseTip) {
    const r0 = rOuter * 1.15;
    for (let y = Math.floor(cy - r0 - 2); y <= Math.ceil(cy + r0 + 2); y++) {
      for (let x = Math.floor(cx - r0 - 2); x <= Math.ceil(cx + r0 + 2); x++) {
        if (x < 0 || x >= sw || y < 0 || y >= sh) continue;
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > rOuter) continue;
        const idx = y * sw + x;
        const ang = Math.atan2(dy, dx);
        // Spiral bark coil thickness (double-scroll swirl!)
        const theta = ((sign * ang + Math.PI * 3) % (Math.PI * 2));
        const sp = ((r * 0.42 - theta * 0.36) % 1.0 + 1.0) % 1.0;
        if (r > rOuter - 2.3) { spr[idx] = 2; continue; }
        if (r < 4.5) { spr[idx] = 2; continue; } // hollow dark inner center
        if (sp < 0.30 || sp > 0.78) {
          // Pale crisp cut edge of cinnamon bark spiral
          spr[idx] = bayer[y & 3][x & 3] < (isLooseTip ? 1.5 : 3.2) ? 2 : 1;
        } else {
          spr[idx] = 2;
        }
      }
    }
  }

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const rx = x - ax, ry = y - ay;
      const s = rx * ux + ry * uy;
      const d = rx * nx + ry * ny;
      const hw = 27.5;
      if (s < -14 || s > len + 20) continue;

      // Back rounded cap ellipse
      let dBack = 99;
      if (s < 0) dBack = Math.hypot(s / 14, d / hw);
      // Cylinder side body
      const inCyl = s >= 0 && s <= len && Math.abs(d) <= hw;
      if (!inCyl && dBack > 1.0) continue;

      const idx = y * sw + x;
      const edge = s < 0 ? (1 - dBack) * 14 : (hw - Math.abs(d));
      if (edge < 2.8) { spr[idx] = 2; continue; }

      const w = clamp(d / hw, -1, 1); // +1 upper-right lit side, -1 lower-left dark underside
      // Central crease seam where the two bark scrolls curl inward
      const seam = Math.abs(w - 0.12);
      let density = 3.2 + (1 - w) * 4.8;
      if (seam < 0.09) density = 13.5;
      // Rich longitudinal wood-bark fiber striations
      const fiber = Math.sin(d * 0.95 + Math.sin(s * 0.12) * 1.1);
      if (fiber > 0.65) density += 3.2;
      else if (fiber < -0.78) density -= 1.8;
      // Crisp bright ridge highlights on each of the two rounded bark rolls
      if ((w > 0.44 && w < 0.72) || (w > -0.34 && w < -0.10)) density = Math.min(density, 1.4);
      spr[idx] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  // Twin spiral double-scroll cut ends facing viewer-right
  paintScroll(bx + 9, by - 12, 16.5, 1, false);
  paintScroll(bx - 10, by + 13, 16.5, -1, false);

  // Small loose outer bark lip that lifts slightly on animation
  const tw = 22, th = 20;
  const tipBuf = new Uint8Array(tw * th);
  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const r = Math.hypot(x - 10, y - 10);
      if (r > 9.5 || r < 4.5 || x < 8) continue;
      tipBuf[y * tw + x] = (r > 7.5 || r < 6.0) ? 2 : 1;
    }
  }

  function blitRot(buf, w, h, pivX, pivY, ox, oy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = Math.ceil(Math.hypot(w, h) * 0.6);
    for (let y = Math.max(1, Math.floor(oy - rx)); y <= Math.min(size - 2, Math.ceil(oy + rx)); y++) {
      const dy = y - oy;
      for (let x = Math.max(1, Math.floor(ox - rx)); x <= Math.min(size - 2, Math.ceil(ox + rx)); x++) {
        const dx = x - ox;
        const sx = Math.round(dx * c + dy * s + pivX);
        const sy = Math.round(-dx * s + dy * c + pivY);
        if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
        const v = buf[sy * w + sx];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 66;
    data.fill(0);

    const a = t * Math.PI / 33;
    const roll = Math.sin(a) * 0.07;
    const shiftX = -Math.round(4 * Math.sin(a));
    const loose = pulse(t, 10, 22, 31, 48);

    blitRot(spr, sw, sh, 66, 60, 78 + shiftX, 78, roll);
    blitRot(tipBuf, tw, th, 10, 10, 108 + shiftX - Math.round(loose * 2), 68 - Math.round(loose * 3), roll - loose * 0.12);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cinnamon_mono;
},
function(){
const basil_mono = (() => {
  // バジル　12fps・66コマ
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

  function makeLeaf(len, maxW, shadeBias) {
    const w = Math.ceil(len + 10), h = Math.ceil(maxW * 2 + 10);
    const buf = new Uint8Array(w * h);
    const cy = Math.floor(h / 2);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = (x - 4) / len;
        if (u < 0 || u > 1) continue;
        // Plump cupped oval basil leaf silhouette tapering neatly to soft point
        const hw = Math.sin(Math.pow(u, 0.72) * Math.PI) * maxW;
        const d = Math.abs(y - cy);
        if (d > hw) continue;
        const idx = y * w + x;
        if (d > hw - 2.6) { buf[idx] = 2; continue; }

        // Crisp central midrib vein (white bright center with thin ink groove)
        if (d < 1.3 && u > 0.04 && u < 0.90) { buf[idx] = 1; continue; }
        if (d < 2.3 && u > 0.04 && u < 0.90) { buf[idx] = 2; continue; }

        // Curved basil lateral veins puffing between pockets
        const vNorm = (y - cy) / Math.max(1, hw);
        const veinPhase = Math.sin((u * 5.2 - Math.abs(vNorm) * 0.72) * Math.PI);
        const puff = Math.cos((u * 5.2 - Math.abs(vNorm) * 0.72) * Math.PI);

        // Airy glossy upper half vs deeper engraved shaded lower half
        let density = (y < cy ? 2.8 : 6.6) + shadeBias;
        if (veinPhase > 0.86 && u > 0.10 && u < 0.85) density += 5.2;
        if (puff > 0.45 && y < cy) density -= 2.4;
        if (Math.abs(vNorm) > 0.75) density += 2.2;
        // Clean cupped glossy highlights
        if (u > 0.25 && u < 0.65 && y < cy - 2 && puff > 0.3) density = 0.0;

        buf[idx] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    return { w, h, buf, pivX: 4, pivY: cy };
  }

  const topLeaf = makeLeaf(52, 23, -0.4);
  const sideLeafL = makeLeaf(54, 24, 0.2);
  const sideLeafR = makeLeaf(54, 24, 0.8);
  const botLeafL = makeLeaf(52, 23, 0.8);
  const botLeafR = makeLeaf(52, 23, 1.4);

  function blitRot(leaf, ox, oy, angle) {
    const { w, h, buf, pivX, pivY } = leaf;
    const c = Math.cos(angle), s = Math.sin(angle);
    const r = Math.ceil(Math.hypot(w, h));
    for (let y = Math.max(1, Math.floor(oy - r)); y <= Math.min(size - 2, Math.ceil(oy + r)); y++) {
      const dy = y - oy;
      for (let x = Math.max(1, Math.floor(ox - r)); x <= Math.min(size - 2, Math.ceil(ox + r)); x++) {
        const dx = x - ox;
        const sx = Math.round(dx * c + dy * s + pivX);
        const sy = Math.round(-dx * s + dy * c + pivY);
        if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
        const v = buf[sy * w + sx];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function drawStem() {
    for (let y = 64; y <= 134; y++) {
      const u = (y - 64) / 70;
      const cx = 78 - u * 8 + Math.sin(u * Math.PI) * 3;
      const hw = 3.8 + u * 1.4;
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const d = Math.abs(x - cx);
        if (d > hw) continue;
        data[y * size + x] = (d > hw - 1.9 || y > 132) ? BLACK : (x < cx ? WHITE : (bayer[y & 3][x & 3] < 8.5 ? BLACK : WHITE));
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 66;
    data.fill(0);
    const a = t * Math.PI / 33;

    // Back upper leaves & central upright crown leaf
    blitRot(topLeaf, 78, 74, -Math.PI / 2 + 0.11 * Math.sin(a));
    blitRot(sideLeafL, 76, 80, -2.42 + 0.13 * Math.sin(a + 0.4));
    blitRot(sideLeafR, 80, 80, -0.72 + 0.15 * Math.cos(a));
    drawStem();
    blitRot(botLeafL, 75, 92, 2.75 + 0.16 * Math.sin(a - 0.7));
    blitRot(botLeafR, 81, 92, 0.35 - 0.13 * Math.cos(a - 0.9));

    // Tiny glossy glint sparkle popping across top leaf
    const gl = pulse(t, 12, 19, 24, 34);
    if (gl > 0.25) {
      const r = Math.round(gl * 5);
      const gx = 73, gy = 43;
      for (let i = -r; i <= r; i++) {
        data[gy * size + (gx + i)] = WHITE;
        data[(gy + i) * size + gx] = WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return basil_mono;
},
function(){
const maitake_mono = (() => {
  // マイタケ　12fps・66コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Build layered frilly maitake petal cluster buffer
  function makeFrillCluster(w, h, petals, shadeOffset) {
    const buf = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let bestD = -99;
        let hitPetal = null;
        for (const p of petals) {
          const dx = (x - p[0]) / p[2];
          const dy = (y - p[1]) / p[3];
          const ang = Math.atan2(dy, dx);
          // Wavy scalloped ruffled maitake cap margin!
          const ruffle = 1.0 + 0.14 * Math.sin(ang * p[4] + p[5]) + 0.06 * Math.cos(ang * p[4] * 2);
          const dist = (ruffle - Math.hypot(dx, dy)) * Math.min(p[2], p[3]);
          if (dist > 0 && dist > bestD) { bestD = dist; hitPetal = p; }
        }
        if (!hitPetal) continue;
        const idx = y * w + x;
        if (bestD < 2.5) { buf[idx] = 2; continue; }

        const dx = (x - hitPetal[0]) / hitPetal[2];
        const dy = (y - hitPetal[1]) / hitPetal[3];
        const ang = Math.atan2(dy, dx);
        // Crisp light scalloped upper rim over dark engraved mushroom cap gills/folds
        const rim = bestD < 6.5 && dy < 0.35;
        const radLine = Math.sin(ang * hitPetal[4] + hitPetal[5]);
        let d = shadeOffset + (dy > 0.1 ? 3.8 : 1.0) + (radLine > 0.45 ? 3.5 : 0);
        if (rim) d = 0.2;
        buf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    }
    return { w, h, buf };
  }

  // Pale branching mushroom stalk base (120x92)
  const sw = 120, sh = 92;
  const stalkBuf = new Uint8Array(sw * sh);
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  const branches = [
    [60, 82, 60, 48, 22, 16],
    [54, 62, 24, 34, 11, 7],
    [57, 56, 42, 20, 10, 6],
    [62, 54, 72, 18, 10, 6],
    [68, 62, 96, 34, 11, 7]
  ];
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      let best = -99, bestU = 0, bestSide = 0;
      for (const [ax, ay, bx, by, r0, r1] of branches) {
        const dx = bx - ax, dy = by - ay;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
        const r = r0 + (r1 - r0) * t;
        const dist = r - Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
        if (dist > best) { best = dist; bestU = t; bestSide = x - (ax + dx * t); }
      }
      if (best < 0) continue;
      const idx = y * sw + x;
      if (best < 2.6) { stalkBuf[idx] = 2; continue; }
      // Clean creamy-white mushroom stem with subtle fibrous vertical engraving lines
      const fiber = Math.sin(x * 0.95 + y * 0.08) > 0.72 ? 2.8 : 0;
      const d = (bestSide > 4 ? 3.5 : 0.0) + (1 - bestU) * 1.4 + fiber;
      stalkBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
    }
  }

  const backCaps = makeFrillCluster(128, 68, [
    [32, 34, 24, 16, 7, 0.2], [64, 26, 28, 18, 8, 1.0], [96, 34, 24, 16, 7, 2.0]
  ], 6.4);
  const leftCaps = makeFrillCluster(84, 70, [
    [40, 26, 26, 17, 7, 0.8], [32, 46, 26, 17, 7, 1.6], [52, 42, 22, 16, 6, 0.1]
  ], 5.4);
  const rightCaps = makeFrillCluster(84, 70, [
    [44, 26, 26, 17, 7, 1.1], [52, 46, 26, 17, 7, 2.1], [32, 42, 22, 16, 6, 0.6]
  ], 7.4);
  const frontCaps = makeFrillCluster(98, 64, [
    [28, 28, 22, 15, 7, 0.3], [70, 28, 22, 15, 7, 1.8], [49, 22, 24, 16, 8, 0.9], [49, 44, 24, 14, 7, 2.5]
  ], 5.0);

  function blit(part, ox, oy, waveAmp, t) {
    const { w, h, buf } = part;
    for (let x = 0; x < w; x++) {
      const dyOff = waveAmp ? Math.round(Math.sin(x * 0.14 + t * Math.PI / 11) * waveAmp) : 0;
      for (let y = 0; y < h; y++) {
        const v = buf[y * w + x];
        if (!v) continue;
        const tx = ox + x, ty = oy + y + dyOff;
        if (tx >= 1 && tx < size - 1 && ty >= 1 && ty < size - 1) data[ty * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 66;
    data.fill(0);

    const open = pulse(t, 6, 23, 29, 48);
    const spread = Math.round(open * 5);

    blit(stalkBuf, 18, 56, 0, t);
    blit(backCaps, 14, 16 - spread, 0, t);
    blit(leftCaps, 12 - spread, 26 - Math.round(spread * 0.4), 0, t);
    blit(rightCaps, 60 + spread, 26 - Math.round(spread * 0.4), 0, t);
    blit(frontCaps, 29, 32 - spread, open * 1.8, t);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return maitake_mono;
},
function(){
const salad_mono = (() => {
  // グリーンサラダ　12fps・60コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  // Static ceramic bowl back inner rim & front white curved shell
  const backBuf = new Uint8Array(size * size);
  const frontBuf = new Uint8Array(size * size);
  const cx = 78;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      // Back rim ellipse seen above salad contents
      const dBack = Math.hypot((x - cx) / 60, (y - 72) / 21);
      if (dBack <= 1.0 && y <= 76) {
        if (dBack > 0.94) backBuf[idx] = 2;
        else if (dBack > 0.85) backBuf[idx] = 1; // crisp white ceramic lip
        else backBuf[idx] = bayer[y & 3][x & 3] < 10.5 ? 2 : 1; // dark shadowed bowl interior
      }

      // Front rounded glossy white bowl + subtle pedestal foot
      if (y >= 72 && y <= 130) {
        const v = (y - 72) / 58;
        const hw = v < 0.78 ? 60 * Math.sqrt(Math.max(0, 1 - Math.pow(v / 0.84, 2.05))) : 28 - (v - 0.78) * 18;
        const dRimTop = Math.hypot((x - cx) / 60, (y - 72) / 14);
        const inBowl = Math.abs(x - cx) <= hw && (y > 76 || dRimTop >= 0.88 || y > 72);
        if (inBowl && (v > 0.08 || Math.abs(x - cx) <= 60)) {
          const edge = Math.min(hw - Math.abs(x - cx), 130 - y);
          if (edge < 2.8 || (y < 76 && Math.abs(dRimTop - 0.94) < 0.06)) { frontBuf[idx] = 2; continue; }
          if (y > 120) {
            // Foot ring shading
            frontBuf[idx] = bayer[y & 3][x & 3] < (y < 122 ? 12.5 : (x > cx ? 7.5 : 3.5)) ? 2 : 1;
          } else {
            const w = (x - cx) / Math.max(1, hw);
            let d = w < 0.1 ? 0.0 : (w - 0.05) * 4.8;
            if (v > 0.65) d += (v - 0.65) * 7.2;
            if (w > -0.68 && w < -0.35 && v < 0.65) d = 0.0; // crisp specular streak
            frontBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
          }
        }
      }
    }
  }

  // Ruffled crisp lettuce mound sprite
  function makeLettuceCluster(w, h, puffs) {
    const buf = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let best = -99, pHit = null;
        for (const p of puffs) {
          const dx = (x - p[0]) / p[2], dy = (y - p[1]) / p[3];
          const ang = Math.atan2(dy, dx);
          const ruf = 1 + 0.16 * Math.sin(ang * 7 + p[4]);
          const dist = (ruf - Math.hypot(dx, dy)) * Math.min(p[2], p[3]);
          if (dist > 0 && dist > best) { best = dist; pHit = p; }
        }
        if (!pHit) continue;
        const idx = y * w + x;
        if (best < 2.4) { buf[idx] = 2; continue; }
        const dy = (y - pHit[1]) / pHit[3];
        // Airy crisp bright lettuce edges with veined leaf pockets
        let d = dy < -0.1 ? 1.2 : 5.2;
        if (best < 5.5 && dy < 0.25) d = 0.0;
        else if (((x - y) & 7) === 0) d += 1.6;
        buf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
      }
    }
    return { w, h, buf };
  }

  const lettuceBack = makeLettuceCluster(118, 62, [
    [28, 36, 22, 18, 0.2], [58, 22, 24, 18, 1.1], [88, 34, 22, 18, 2.0], [42, 42, 20, 16, 0.7], [74, 42, 20, 16, 1.6]
  ]);
  const lettuceFront = makeLettuceCluster(114, 42, [
    [24, 24, 20, 14, 1.4], [56, 22, 24, 16, 0.4], [88, 24, 20, 14, 2.2]
  ]);

  function drawCucumber(ccx, ccy, rot) {
    const r = 18.5;
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let y = Math.floor(ccy - r - 2); y <= Math.ceil(ccy + r + 2); y++) {
      for (let x = Math.floor(ccx - r - 2); x <= Math.ceil(ccx + r + 2); x++) {
        const dx = (x - ccx) / r, dy = (y - ccy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        if (d2 > 0.74) { setPx(x, y, BLACK); continue; }
        // Crisp pale cucumber center + 3 radial seed chamber ovals
        const rx = dx * c - dy * s, ry = dx * s + dy * c;
        const ang = Math.atan2(ry, rx);
        const rad = Math.hypot(rx, ry);
        const seedRing = rad > 0.20 && rad < 0.56 && Math.cos(ang * 3) > 0.48;
        setPx(x, y, seedRing ? (bayer[y & 3][x & 3] < 6.5 ? BLACK : WHITE) : (bayer[y & 3][x & 3] < 0.8 ? BLACK : WHITE));
      }
    }
  }

  function drawTomato(tcx, tcy, r) {
    for (let y = Math.floor(tcy - r - 1); y <= Math.ceil(tcy + r + 1); y++) {
      for (let x = Math.floor(tcx - r - 1); x <= Math.ceil(tcx + r + 1); x++) {
        const dx = (x - tcx) / r, dy = (y - tcy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        if (d2 > 0.72) { setPx(x, y, BLACK); continue; }
        // Glossy cherry tomato: rich mid-dark stipple with bright crisp crescent highlight
        if (Math.hypot(dx + 0.34, dy + 0.34) < 0.26) { setPx(x, y, WHITE); continue; }
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const ndl = dx * (-0.5) + dy * (-0.5) + nz * 0.7;
        setPx(x, y, bayer[y & 3][x & 3] < (8.8 - ndl * 4.2) ? BLACK : WHITE);
      }
    }
  }

  function blit(part, ox, oy) {
    for (let y = 0; y < part.h; y++) {
      const ty = oy + y;
      if (ty < 1 || ty >= size - 1) continue;
      for (let x = 0; x < part.w; x++) {
        const v = part.buf[y * part.w + x];
        if (v) data[ty * size + (ox + x)] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    for (let i = 0; i < backBuf.length; i++) {
      const v = backBuf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const rise = pulse(t, 5, 16, 19, 33);
    const settle = pulse(t, 27, 34, 36, 48);
    const dy = -Math.round(rise * 5 - settle * 1.5);

    blit(lettuceBack, 19, 28 + dy);
    drawTomato(49, 64 + dy, 14.5);
    drawTomato(107, 65 + dy, 14.0);
    drawCucumber(78, 52 + dy, 0.30 * rise);
    blit(lettuceFront, 21, 52 + Math.round(dy * 0.6));

    // Overlay front white ceramic bowl
    for (let i = 0; i < frontBuf.length; i++) {
      const v = frontBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return salad_mono;
},
function(){
const lemonade_mono = (() => {
  // レモネード　12fps・72コマ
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
  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  const cx = 78;
  const base = new Uint8Array(size * size);

  function glassHalfW(y) {
    const v = clamp((y - 24) / 108, 0, 1);
    return 44 - v * 10.5;
  }

  // Tall clear glass filled with pale airy lemonade
  for (let y = 14; y <= 140; y++) {
    for (let x = 26; x <= 130; x++) {
      const idx = y * size + x;
      const dRimTop = Math.hypot((x - cx) / 44, (y - 24) / 9.5);
      if (y <= 34 && dRimTop <= 1.0) {
        if (dRimTop > 0.88) base[idx] = 2;
        else if (dRimTop > 0.72) base[idx] = 1; // thick rim highlight
        else base[idx] = bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
      }

      if (y >= 24 && y <= 134) {
        const hw = glassHalfW(y);
        const footDrop = Math.sqrt(Math.max(0, 1 - Math.pow(clamp((x - cx) / hw, -1, 1), 2))) * 6.5;
        if (Math.abs(x - cx) > hw || y > 128 + footDrop) continue;
        const edge = Math.min(hw - Math.abs(x - cx), 128 + footDrop - y);
        if (edge < 2.8) { base[idx] = 2; continue; }

        if (y > 116 + footDrop * 0.5) {
          // Heavy clear glass base refraction band
          const d = y > 123 + footDrop * 0.5 ? 7.2 : 2.6;
          base[idx] = bayer[y & 3][x & 3] < (Math.abs(x - cx) < 12 ? 0.4 : d) ? 2 : 1;
        } else if (y < 43) {
          // Empty clear glass upper band + meniscus line
          if (Math.abs(y - 42) < 1.3) base[idx] = 2;
          else if (dRimTop > 0.90 && y < 32) base[idx] = 2;
          else base[idx] = bayer[y & 3][x & 3] < (x > cx + 18 ? 3.5 : 0.0) ? 2 : 1;
        } else {
          // Pale translucent lemonade fill (airy stipple, darker edge curve)
          const w = (x - cx) / hw;
          let d = 1.6 + Math.abs(w) * 2.5 + ((y - 42) / 90) * 1.4;
          if (Math.abs(w) > 0.80) d += 3.0;
          base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }
    }
  }

  function drawIce(icx, icy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const hs = 11.5;
    for (let y = Math.floor(icy - 18); y <= Math.ceil(icy + 18); y++) {
      for (let x = Math.floor(icx - 18); x <= Math.ceil(icx + 18); x++) {
        const dx = (x - icx) * c + (y - icy) * s;
        const dy = -(x - icx) * s + (y - icy) * c;
        if (Math.abs(dx) > hs || Math.abs(dy) > hs) continue;
        const corner = Math.max(Math.abs(dx), Math.abs(dy));
        if (corner > hs - 1.9) { setPx(x, y, BLACK); continue; }
        // Crisp bright ice cube highlight on upper-left corner
        const lit = dx < 2 && dy < 3;
        setPx(x, y, lit ? WHITE : (bayer[y & 3][x & 3] < 3.6 ? BLACK : WHITE));
      }
    }
  }

  function drawLemon(lcx, lcy, rot) {
    const r = 27.5;
    for (let y = Math.floor(lcy - r - 1); y <= Math.ceil(lcy + r + 1); y++) {
      for (let x = Math.floor(lcx - r - 1); x <= Math.ceil(lcx + r + 1); x++) {
        const dx = x - lcx, dy = y - lcy;
        const dist = Math.hypot(dx, dy);
        if (dist > r) continue;
        if (dist > r - 2.3) { setPx(x, y, BLACK); continue; }
        // Bright white pith ring separating peel and segments
        if (dist > r - 5.2) { setPx(x, y, WHITE); continue; }
        if (dist < 3.2) { setPx(x, y, WHITE); continue; }
        // Radial 8 citrus juice segments!
        const ang = Math.atan2(dy, dx) - rot;
        const spoke = Math.abs(Math.sin(ang * 4));
        if (spoke < 0.16) { setPx(x, y, WHITE); continue; }
        const d = (dx + dy > 0 ? 5.6 : 3.2) + (dist > r - 8.5 ? 2.2 : 0);
        setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
      }
    }
  }

  function drawGlassGlint() {
    // Crisp vertical curved specular highlight bars over front glass wall
    for (let y = 38; y <= 116; y++) {
      const hw = glassHalfW(y);
      for (const offset of [-hw + 8, -hw + 9, -hw + 10, -hw + 11, hw - 7, hw - 8]) {
        const gx = Math.round(cx + offset);
        if (offset < 0 || (y & 1) === 0) setPx(gx, y, WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 72;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const a = t * Math.PI / 36;
    drawIce(94, 52 + Math.round(3.5 * Math.cos(a * 2)), 0.28 + 0.24 * Math.sin(a));
    drawIce(62, 54 + Math.round(3.2 * Math.sin(a * 2)), -0.32 + 0.28 * Math.cos(a));
    drawLemon(cx + Math.round(2 * Math.cos(a)), 82 + Math.round(4 * Math.sin(a * 2 - 0.4)), 0.45 * Math.sin(a));
    drawGlassGlint();

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lemonade_mono;
}
]);
