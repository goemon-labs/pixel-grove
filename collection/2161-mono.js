window.pixelBatch("2161-mono",[
function(){
const beefbowl_mono = (() => {
  // 牛丼　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, rimY = 82, rx = 61, botY = 139;
  const base = new Uint8Array(size * size);
  const beefMask = new Uint8Array(size * size); // 1=beef lit zone, 2=onion lit zone for animated gloss

  const rimLimit = (x) => rimY + 18.5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (rx - 2), 2) * 0.96));

  // 1. Foot ring + bowl interior back rim + striped ceramic exterior
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      // Foot ring
      if (y >= botY - 10 && y <= botY) {
        const t = (y - (botY - 10)) / 10;
        const hw = 29.5 - t * 2.8;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y >= botY - 2.6 || y <= botY - 8.2) base[idx] = 2;
          else {
            const u = dx / hw;
            const dens = u < -0.35 ? 2.5 : u > 0.3 ? 11.5 : 7.5;
            base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      // Outer striped donburi body
      if (y >= rimY - 2 && y <= botY - 8) {
        const v = (y - (rimY - 2)) / (botY - 8 - (rimY - 2));
        const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.25)));
        const hw = Math.max(27.5, rx * (0.44 + 0.56 * curve));
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          const u = dx / hw;
          const rimArc = rimY + 18.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
          if (y >= rimArc - 2) {
            if (dSide < 3.0 || y < rimArc + 0.8 || y > botY - 10.5) {
              base[idx] = 2;
            } else if (y < rimArc + 6.2) {
              // Crisp cream ceramic rim band
              base[idx] = (u > 0.55 && bayer[y & 3][x & 3] < 4) ? 2 : 1;
            } else {
              // Bold alternating indigo vertical stripes + white cream stripes
              const ang = Math.asin(clamp(u, -1, 1));
              const sw = Math.sin(ang * 10.5);
              if (sw > 0.45) {
                // Bright cream stripe
                const shade = u > 0.48 ? 3.2 : (v > 0.78 ? 2.5 : 0.4);
                base[idx] = bayer[y & 3][x & 3] < shade ? 2 : 1;
              } else {
                // Deep indigo stripe with glossy left specular highlight strip
                let dens = 10.8 + u * 3.0 + (v > 0.76 ? 2.5 : 0);
                if (u > -0.68 && u < -0.50 && v > 0.16 && v < 0.65) dens = 1.6;
                if (Math.abs(sw - 0.45) < 0.12) dens = 15.0; // crisp ink edge dividing stripe
                base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.5, 14.8) ? 2 : 1;
              }
            }
            continue;
          }
        }
      }
      // Back upper rim arch behind rice/meat mound
      const nx = dx / rx;
      const ny = (y - rimY) / 23;
      const d2 = nx * nx + ny * ny;
      if (d2 <= 1.0 && ny < 0.15) {
        if (d2 > 0.90) base[idx] = 2;
        else if (d2 > 0.76) base[idx] = (nx > 0.45 && bayer[y & 3][x & 3] < 4) ? 2 : 1;
        else base[idx] = bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
      }
    }
  }

  // 2. Plump mound of white rice peeking around bottom/side edges
  for (let y = rimY - 26; y <= rimY + 22; y++) {
    for (let x = cx - 55; x <= cx + 55; x++) {
      const lim = rimLimit(x);
      if (y >= lim - 1) continue;
      const nx = (x - cx) / 55;
      const ny = (y - (rimY + 1)) / 27;
      const d2 = nx * nx + ny * ny;
      if (d2 > 0.96) continue;
      const idx = y * size + x;
      if (d2 > 0.85) { base[idx] = 2; continue; }
      const g = Math.sin(x * 0.68 + Math.cos(y * 0.52) * 1.4) + Math.cos(y * 0.85 - x * 0.22);
      base[idx] = (g < -1.12 || (ny > 0.35 && g < -0.5)) ? 2 : 1;
    }
  }

  // 3. Simmered sliced beef & translucent golden onion strips piled generously
  function addRibbon(x0, y0, xm, ym, x1, y1, w, kind, seed) {
    const steps = 64;
    for (let pass = 0; pass < 2; pass++) {
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        const px = mt * mt * x0 + 2 * mt * t * xm + t * t * x1;
        const py = mt * mt * y0 + 2 * mt * t * ym + t * t * y1;
        const ww = w * (0.66 + 0.36 * Math.sin(t * Math.PI));
        const rDraw = pass === 0 ? ww + 2.3 : ww;
        const ri = Math.ceil(rDraw);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > rDraw) continue;
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi < 0 || xi >= size || yi < 0 || yi >= size) continue;
            if (yi >= rimLimit(xi) - 1.5) continue;
            const idx = yi * size + xi;
            if (pass === 0) {
              base[idx] = 2;
              beefMask[idx] = 0;
            } else {
              if (kind === 1) {
                // Dark rich simmered beef fold with carved highlight streaks
                const fold = Math.sin(t * 7 + seed * 1.9 + dx * 0.22);
                let dens = 8.4 - (-dy / ww) * 3.8 + (fold < -0.35 ? 3.2 : 0);
                if (dy < -ww * 0.36 && fold > 0.15) dens -= 5.2;
                base[idx] = bayer[yi & 3][xi & 3] < clamp(dens, 0.5, 14.5) ? 2 : 1;
                beefMask[idx] = (dy < -ww * 0.08 && fold > -0.15) ? 1 : 0;
              } else {
                // Lighter translucent caramelized onion strip
                let dens = 2.8 + (dy / ww) * 3.4;
                if (dy < -ww * 0.35) dens = 0.0;
                base[idx] = bayer[yi & 3][xi & 3] < clamp(dens, 0.0, 11.5) ? 2 : 1;
                beefMask[idx] = dy < 0.5 ? 2 : 0;
              }
            }
          }
        }
      }
    }
  }

  // Scaled coordinates mirroring beefbowl_16bit layout
  addRibbon(34, 78, 58, 56, 84, 67, 8.6, 1, 1);
  addRibbon(67, 60, 89, 47, 116, 62, 5.2, 2, 2);
  addRibbon(87, 64, 111, 54, 131, 76, 8.6, 1, 3);
  addRibbon(40, 80, 62, 62, 87, 73, 5.4, 2, 4);
  addRibbon(53, 80, 78, 58, 107, 73, 9.2, 1, 5);
  addRibbon(76, 71, 100, 60, 122, 80, 5.2, 2, 6);
  addRibbon(38, 86, 60, 71, 82, 86, 8.2, 1, 7);
  addRibbon(80, 84, 102, 69, 124, 86, 8.2, 1, 8);
  addRibbon(58, 78, 78, 67, 98, 80, 5.0, 2, 9);
  addRibbon(67, 86, 84, 76, 104, 88, 7.2, 1, 10);
  addRibbon(56, 64, 76, 53, 96, 64, 4.8, 2, 11);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = 44 + (0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 74;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      const m = beefMask[i];
      if (m) {
        const x = i % size, y = (i / size) | 0;
        const gDist = Math.abs((x - shineX) * 0.72 + (y - 68) * 0.55);
        if (gDist < 4.5) { data[i] = WHITE; continue; }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    // 3 curling woodcut steam wisps rising above beefbowl (white interior + dark ink halo)
    const strands = [
      { bx: 53, by: 54, h: 36, off: 0.0, amp: 4.5 },
      { bx: 81, by: 46, h: 38, off: 2.1, amp: 5.0 },
      { bx: 108, by: 55, h: 33, off: 4.2, amp: 4.0 }
    ];
    for (const st of strands) {
      const lift = ((t + st.off * 8) % N) / N;
      const startY = st.by - Math.round(lift * 6);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.78 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(startY - k);
        if (y < 8 || y >= size - 4) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        const w = u < 0.6 ? 2 : 1;
        if (data[y * size + x] !== 0) continue;
        for (let dx = -1; dx <= w; dx++) {
          const px = x + dx;
          if (px < 4 || px >= size - 4) continue;
          if (dx === -1 || dx === w) {
            if (data[y * size + px] === 0 && (u < 0.72 || k % 2 === 0)) plot(px, y, BLACK);
          } else {
            plot(px, y, WHITE);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beefbowl_mono;
},
function(){
const ochazuke_mono = (() => {
  // お茶漬け　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, rimY = 73, rx = 63, ry = 30, botY = 128;
  const teaRx = 52.5, teaRy = 23.5;

  // Static bowl buffer (0 empty, 1 white, 2 black)
  const bowl = new Uint8Array(size * size);
  // Precompute tea zone mask (1 = inside tea surface)
  const teaMask = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      // Foot ring
      if (y >= botY - 9 && y <= botY) {
        const t = (y - (botY - 9)) / 9;
        const hw = 27.5 - t * 2.4;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y >= botY - 2.6) bowl[idx] = 2;
          else {
            const dens = dx < -8 ? 2.5 : (dx > 10 ? 9.5 : 5.5);
            bowl[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      // Exterior shallow celadon bowl curve
      if (y >= rimY && y <= botY - 7) {
        const v = (y - rimY) / (botY - 7 - rimY);
        const curve = Math.pow(Math.max(0, 1 - v * v), 0.52);
        const hw = Math.max(27.5, rx * curve);
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          const u = dx / hw;
          if (dSide < 3.0 || y > botY - 9.5) {
            bowl[idx] = 2;
          } else {
            let dens = 4.2 + u * 4.5 + (v > 0.78 ? 3.2 : 0);
            if (u > -0.70 && u < -0.52 && v > 0.16 && v < 0.65) dens = 0.2;
            // Subtle fluted glaze vertical lines
            if (Math.abs((dx % 19)) < 1.2 && Math.abs(u) < 0.65 && v > 0.18 && v < 0.80) dens += 3.0;
            bowl[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.8) ? 2 : 1;
          }
        }
      }
      // Wide rim & inner lip
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d2 = nx * nx + ny * ny;
      if (d2 <= 1.0 && d2 >= 0.65) {
        if (d2 > 0.94 || (d2 < 0.69 && d2 >= 0.65)) bowl[idx] = 2;
        else if (d2 >= 0.78) {
          // Bright upper ceramic lip
          const dens = ny > 0.45 && nx > 0.3 ? 3.8 : (nx < -0.5 ? 0.0 : 1.0);
          bowl[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          // Inner curved shadow ring above broth
          const dens = ny < 0 ? 6.5 : 3.2;
          bowl[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
      // Tea broth surface ellipse mask
      const tx = dx / teaRx, ty = (y - rimY) / teaRy;
      if (tx * tx + ty * ty <= 1.0) teaMask[idx] = 1;
    }
  }

  // Static conical white rice mound + crisp shredded dark nori on top
  const rice = new Uint8Array(size * size);
  const rRx = 32, baseY = rimY + 5, topY = rimY - 26;
  for (let y = topY; y <= baseY + 6; y++) {
    for (let x = cx - rRx; x <= cx + rRx; x++) {
      const nx = (x - cx) / rRx;
      const ny = (y - (baseY - 5)) / 27;
      if (ny > 0.34 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.92))) continue;
      const dome = nx * nx + (ny < 0 ? ny * ny * 0.95 : ny * ny * 1.9);
      if (dome > 0.92) continue;
      const idx = y * size + x;
      if (dome > 0.78 || y > baseY + 1) { rice[idx] = 2; continue; }
      const g = Math.sin(x * 0.72 + Math.sin(y * 0.54) * 1.1) + Math.cos(y * 0.88 - x * 0.25);
      // Airy bright snowy white rice with sparse crisp grain ink curls
      rice[idx] = (g < -1.25 || (nx > 0.3 && g < -0.55)) ? 2 : 1;
    }
  }

  // Crisp shredded nori seaweed ribbons crisscrossing the peak of the rice mound
  const noriStrips = [
    [cx - 14, rimY - 22, cx + 3, rimY - 20],
    [cx - 5, rimY - 24, cx + 11, rimY - 15],
    [cx - 17, rimY - 16, cx - 2, rimY - 9],
    [cx + 1, rimY - 15, cx + 15, rimY - 11],
    [cx - 9, rimY - 11, cx + 7, rimY - 4],
    [cx - 2, rimY - 22, cx + 4, rimY - 9],
    [cx - 13, rimY - 20, cx + 2, rimY - 11]
  ];
  for (let s = 0; s < noriStrips.length; s++) {
    const [x0, y0, x1, y1] = noriStrips[s];
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      const px = Math.round(x0 + (x1 - x0) * u);
      const py = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (s % 2 === 0 ? -2.0 : 1.6));
      for (let dy = -1; dy <= 1; dy++) {
        rice[(py + dy) * size + px] = (dy === 0 && i % 7 === 2) ? 1 : 2;
      }
    }
  }
  // 2 tiny arare resting on rice slope
  function stampArare(ax, ay, onRice) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const px = Math.round(ax + dx), py = Math.round(ay + dy);
        if (px < 0 || px >= size || py < 0 || py >= size) continue;
        const ad = Math.max(Math.abs(dx), Math.abs(dy));
        if (ad > 3) continue;
        if (ad === 3) data[py * size + px] = BLACK;
        else if (dx < 0 && dy < 0) data[py * size + px] = WHITE;
        else data[py * size + px] = (!onRice && dy > 0 && (dx + dy) % 2 === 0) ? BLACK : WHITE;
      }
    }
  }

  const crackers = [
    { x: cx - 35, y: rimY - 4, p: 0.0 },
    { x: cx - 33, y: rimY + 11, p: 1.7 },
    { x: cx - 16, y: rimY + 15, p: 3.1 },
    { x: cx + 20, y: rimY + 14, p: 4.5 },
    { x: cx + 36, y: rimY + 5, p: 2.3 },
    { x: cx + 34, y: rimY - 9, p: 5.2 },
    { x: cx - 24, y: rimY - 13, p: 0.9 }
  ];

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const rPhase1 = (t / N) % 1;
    const rPhase2 = ((t / N) + 0.5) % 1;
    const rad1 = 0.44 + rPhase1 * 0.52;
    const rad2 = 0.44 + rPhase2 * 0.52;

    for (let y = 0; y < size; y++) {
      const row = y * size;
      const ty = (y - rimY) / teaRy;
      for (let x = 0; x < size; x++) {
        const idx = row + x;
        if (rice[idx]) {
          data[idx] = rice[idx] === 2 ? BLACK : WHITE;
          continue;
        }
        if (teaMask[idx]) {
          const tx = (x - cx) / teaRx;
          const d = Math.hypot(tx, ty);
          const onR1 = rPhase1 < 0.88 && Math.abs(d - rad1) < 0.048;
          const onR2 = rPhase2 < 0.88 && Math.abs(d - rad2) < 0.042;
          if (onR1 || onR2) {
            data[idx] = WHITE;
          } else if (Math.abs(d - rad1 + 0.055) < 0.025 && rPhase1 < 0.86) {
            data[idx] = BLACK;
          } else {
            // Light airy green tea broth tone (darker near far back rim)
            const dens = d > 0.88 && ty < 0 ? 7.2 : (2.6 + (d * 1.4) + (ty < -0.15 ? 1.5 : 0));
            data[idx] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
          }
          continue;
        }
        const v = bowl[idx];
        data[idx] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    for (const k of crackers) {
      const bob = Math.round(Math.sin(phase * 2 + k.p) * 1.8);
      stampArare(k.x, k.y + bob, false);
    }
    stampArare(cx - 11, rimY - 7, true);
    stampArare(cx + 12, rimY - 9, true);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ochazuke_mono;
},
function(){
const yakisoba_mono = (() => {
  // 焼きそば　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, pyPlate = 99, rx = 64, ry = 32;
  const base = new Uint8Array(size * size);
  const noodleSheen = new Uint8Array(size * size);

  // 1. White oval ceramic plate + underside shadow lip
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      const nx = dx / rx, ny = (y - pyPlate) / ry;
      const d2 = nx * nx + ny * ny;
      const nxB = dx / (rx * 0.96), nyB = (y - (pyPlate + 9.5)) / ry;
      const dB = nxB * nxB + nyB * nyB;

      if (d2 <= 1.0) {
        if (d2 > 0.915) base[idx] = 2;
        else if (d2 > 0.72) {
          // Recessed inner rim curve shading
          const dens = ny < 0 ? 3.8 : 1.0;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          base[idx] = 1;
        }
      } else if (dB <= 1.0 && y > pyPlate + 2) {
        if (dB > 0.91) base[idx] = 2;
        else {
          const dens = nx < -0.35 ? 2.5 : (y > pyPlate + ry + 3 ? 9.5 : 5.2);
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  // 2. Warm mid-tone noodle mound base (NOT solid black!)
  const ncy = 87;
  for (let y = ncy - 38; y <= ncy + 22; y++) {
    for (let x = cx - 51; x <= cx + 51; x++) {
      const nx = (x - cx) / 50;
      const ny = (y - (ncy - 3)) / 33;
      if (ny > 0.74 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))) continue;
      const hill = nx * nx + Math.pow(ny < 0 ? ny * 0.98 : ny * 1.32, 2);
      const lump = Math.sin(x * 0.25) * 0.08 + Math.cos(x * 0.4 + y * 0.18) * 0.05;
      const hVal = hill + lump;
      if (hVal <= 0.96) {
        base[y * size + x] = hVal > 0.84 ? 2 : (bayer[y & 3][x & 3] < (ny > 0.35 ? 10.5 : 6.2) ? 2 : 1);
      }
    }
  }

  // 3. Sculptural bright wavy yakisoba noodle ribbons separated by crisp thin dark sauce creases!
  const strands = [
    [-42, 4, -22, -11, -4, 4, 15, -6],
    [-38, -4, -15, -22, 4, -6, 29, -20],
    [-29, -18, -9, -31, 13, -18, 33, -6],
    [-44, 11, -20, 4, 2, 18, 31, 9],
    [-26, 15, -4, 4, 18, 18, 42, 6],
    [-18, -26, 0, -35, 20, -24, 35, -11],
    [-6, -18, 11, -29, 29, -13, 44, -2],
    [-35, 0, -11, -13, 9, 2, 38, -6],
    [-20, 6, 2, -4, 22, 9, 42, 0],
    [-42, 2, -29, -15, -11, -2, 9, -13],
    [-31, 13, -13, -2, 6, 11, 24, 2],
    [-13, -9, 4, -22, 24, -6, 40, 4],
    [-22, -22, -4, -15, 13, -31, 29, -20],
    [-38, 9, -22, 18, -2, 4, 20, 15],
    [4, 13, 20, 2, 33, 11, 44, 4],
    [-9, -2, 9, -13, 26, 0, 38, -9]
  ];
  for (let s = 0; s < strands.length; s++) {
    const a = strands[s];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const px = cx + mt * mt * mt * a[0] + 3 * mt * mt * t * a[2] + 3 * mt * t * t * a[4] + t * t * t * a[6];
      const py = ncy + mt * mt * mt * a[1] + 3 * mt * mt * t * a[3] + 3 * mt * t * t * a[5] + t * t * t * a[7] + Math.sin(t * Math.PI * 3 + s) * 2.5;
      for (let dy = -3; dy <= 4; dy++) {
        const xi = Math.round(px), yi = Math.round(py + dy);
        if (xi < 0 || xi >= size || yi < 0 || yi >= size) continue;
        const idx = yi * size + xi;
        if (dy >= 3 || dy <= -3) {
          base[idx] = 2; // thin dark crease separating noodle strands cleanly
        } else {
          const dens = dy >= 1 ? 6.4 : (dy === 0 ? 1.8 : 0.0);
          base[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
          noodleSheen[idx] = dy <= 0 ? 1 : 0;
        }
      }
    }
  }

  // 4. Crisp pale angular cabbage chunks & dark-edged carrot julienne slivers
  const cabbages = [
    { x: cx - 26, y: ncy - 6, w: 8.2, h: 5.8, rot: -0.35 },
    { x: cx + 15, y: ncy - 18, w: 7.8, h: 5.6, rot: 0.42 },
    { x: cx + 24, y: ncy + 7, w: 7.2, h: 5.1, rot: -0.25 },
    { x: cx - 2, y: ncy - 24, w: 6.8, h: 4.8, rot: 0.25 },
    { x: cx - 6, y: ncy + 9, w: 6.6, h: 4.6, rot: 0.35 }
  ];
  for (const cb of cabbages) {
    const ca = Math.cos(cb.rot), sa = Math.sin(cb.rot);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const ruff = Math.sin(lx * 0.65 + ly * 0.55) * 0.9;
        if (Math.abs(lx) > cb.w + ruff || Math.abs(ly) > cb.h + ruff * 0.6) continue;
        const xi = Math.round(cb.x + dx), yi = Math.round(cb.y + dy);
        const idx = yi * size + xi;
        noodleSheen[idx] = 0;
        const isEdge = Math.abs(lx) > cb.w - 1.7 || Math.abs(ly) > cb.h - 1.6;
        if (isEdge) base[idx] = 2;
        else base[idx] = (Math.abs(lx + ly * 0.4) < 0.85 || ly < -0.5) ? 1 : (bayer[yi & 3][xi & 3] < 3.0 ? 2 : 1);
      }
    }
  }
  const carrots = [
    [cx - 18, ncy - 18, cx - 2, ncy - 11],
    [cx + 2, ncy - 4, cx + 18, ncy - 9],
    [cx - 35, ncy + 4, cx - 20, ncy + 9],
    [cx + 11, ncy + 11, cx + 29, ncy + 7],
    [cx + 24, ncy - 11, cx + 38, ncy - 2]
  ];
  for (const [x0, y0, x1, y1] of carrots) {
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const px = Math.round(x0 + (x1 - x0) * u), py = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -2; dy <= 2; dy++) {
        const idx = (py + dy) * size + px;
        noodleSheen[idx] = 0;
        base[idx] = Math.abs(dy) >= 1 ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const shineX = cx - 38 + (0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 76;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (noodleSheen[i]) {
        const x = i % size, y = (i / size) | 0;
        if (Math.abs((x - shineX) * 0.78 + (y - (ncy - 10)) * 0.5) < 5.0) {
          data[i] = WHITE;
          continue;
        }
      }
      data[i] = v === 2 ? BLACK : WHITE;
    }

    // 3 curling steam wisps above yakisoba
    const wisps = [
      { bx: 53, by: 54, h: 35, off: 0.2, amp: 4.4 },
      { bx: 80, by: 44, h: 33, off: 2.4, amp: 4.8 },
      { bx: 107, by: 56, h: 33, off: 4.5, amp: 4.0 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 6);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.76 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 9 || y >= size - 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
        if (data[y * size + x] !== 0) continue;
        const bw = u < 0.6 ? 2 : 1;
        for (let dx = -1; dx <= bw; dx++) {
          const px = x + dx;
          if (dx === -1 || dx === bw) {
            if (data[y * size + px] === 0 && (u < 0.70 || k % 2 === 0)) plot(px, y, BLACK);
          } else {
            plot(px, y, WHITE);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yakisoba_mono;
},
function(){
const sashimi_mono = (() => {
  // 刺身　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // Precompute static un-bent maguro akami slice (top cut face + thick hatched side wall)
  // and shift per-column along slice normal during animation -> ultra fast (<0.3ms/frame)!
  const cx = 79, cy = 77;
  const ux = 0.84, uy = -0.54;
  const nx = 0.54, ny = 0.84;
  const halfLen = 63, thick = 22;

  const base = new Uint8Array(size * size);
  const uMap = new Float32Array(size * size).fill(-9);
  const vMap = new Float32Array(size * size);
  const faceMask = new Uint8Array(size * size); // 1 = top cut face eligible for sweeping sheen

  function getHalfW(u) {
    return 26.8 * Math.pow(Math.max(0.04, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
  }

  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      const dx = x - cx, dy = y - cy;
      // Solve top face inverse coordinates: dx = u*halfLen*ux + v*nx, dy = u*halfLen*uy + v*ny
      const s = dx * ux + dy * uy;
      const w = dx * nx + dy * ny;
      const u = s / halfLen;
      const idx = y * size + x;
      let hitTop = false;
      if (Math.abs(u) <= 1.0) {
        const hw = getHalfW(u);
        const v = w / hw;
        if (Math.abs(v) <= 1.0) {
          hitTop = true;
          uMap[idx] = u;
          vMap[idx] = v;
          if (Math.abs(v) > 0.895 || Math.abs(u) > 0.96) {
            base[idx] = 2;
          } else {
            // Luminous pale diagonal sinew marbling streaks (suji) carved out of rich akami tone
            const sinewCoord = u * 4.2 + v * 1.25 + Math.sin(v * 2.4 + u * 0.6) * 0.25;
            const sMod = sinewCoord - Math.floor(sinewCoord);
            if (Math.abs(u) < 0.88 && Math.abs(v) < 0.86 && Math.abs(sMod - 0.5) < 0.056) {
              base[idx] = 1;
            } else {
              let dens = 5.4 + v * 2.6 + (u < -0.45 ? 1.2 : 0);
              if (v < -0.74 && u > -0.65 && u < 0.55) dens = 0.6;
              base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.5) ? 2 : 1;
              faceMask[idx] = v < 0.52 ? 1 : 0;
            }
          }
        }
      }
      if (!hitTop) {
        // Check extruded thick lower side wall behind/below top face (shift backwards by d*0.18, d)
        for (let d = 1; d <= thick; d++) {
          const tx = x - d * 0.18 - cx;
          const ty = y - d - cy;
          const su = (tx * ux + ty * uy) / halfLen;
          if (Math.abs(su) > 1.0) continue;
          const hw = getHalfW(su);
          const sv = (tx * nx + ty * ny) / hw;
          if (Math.abs(sv) <= 1.0) {
            uMap[idx] = su;
            const isOut = d >= thick - 2.6 || Math.abs(sv) > 0.90 || Math.abs(su) > 0.955;
            if (isOut) {
              base[idx] = 2;
            } else {
              // Rich woodcut-hatched side thickness (NOT a solid black slab!)
              const hatch = (x + y) % 5 === 0 || (x - y * 0.4) % 9 < 1.2;
              let dens = 7.6 + (d / thick) * 3.0;
              if (d < 4) dens = 12.2; // crisp shadow right beneath top cut lip
              else if (hatch && d < thick - 4) dens -= 4.2;
              base[idx] = bayer[y & 3][x & 3] < clamp(dens, 2.2, 13.8) ? 2 : 1;
            }
            break;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const flexAmt = Math.sin(phase) * 5.2;
    const sheenPos = (t / N) * 1.35 - 0.18;

    data.fill(0);
    for (let y = 14; y < size - 14; y++) {
      const row = y * size;
      for (let x = 14; x < size - 14; x++) {
        const idx = row + x;
        const val = base[idx];
        if (!val) continue;
        const u = uMap[idx];
        const bend = Math.round(flexAmt * (u * u * 0.85 - 0.25));
        const ty = y + bend;
        if (ty < 2 || ty >= size - 2) continue;
        let col = val === 2 ? BLACK : WHITE;
        if (faceMask[idx] && sheenPos > -0.1 && sheenPos < 1.15) {
          const su = (u + 1) * 0.5;
          if (Math.abs(su - sheenPos + vMap[idx] * 0.16) < 0.062) col = WHITE;
        }
        data[ty * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sashimi_mono;
},
function(){
const cornsoup_mono = (() => {
  // コーンポタージュ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, rimY = 66, rx = 52.5, ry = 25.0, botY = 126;
  const soupRx = 44.5, soupRy = 20.4;

  const cup = new Uint8Array(size * size);
  const soupMask = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const idx = y * size + x;
      // Left and right rounded bistro ear handles
      let inEar = false, earSide = 0, earD = 9, earY = 0;
      for (const side of [-1, 1]) {
        const ex = cx + side * 54.5, ey = rimY + 16.5;
        const d = Math.hypot((x - ex) / 13.5, (y - ey) / 9.5);
        if (d <= 1.0) { inEar = true; earSide = side; earD = d; earY = y - ey; }
      }
      // Foot ring
      if (y >= botY - 9 && y <= botY) {
        const t = (y - (botY - 9)) / 9;
        const hw = 29 - t * 2.5;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y >= botY - 2.6) cup[idx] = 2;
          else cup[idx] = bayer[y & 3][x & 3] < (dx < -6 ? 2.0 : (dx > 8 ? 8.5 : 4.5)) ? 2 : 1;
          continue;
        }
      }
      // Rounded ceramic cup belly
      if (y >= rimY && y <= botY - 7) {
        const v = (y - rimY) / (botY - 7 - rimY);
        const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
        const hw = Math.max(29, rx * (0.55 + 0.45 * curve));
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          const u = dx / hw;
          if (dSide < 3.0 || y > botY - 9.5) cup[idx] = 2;
          else {
            // Crisp white porcelain cup with subtle cool shade on right & bottom
            let dens = u < -0.15 ? 0.0 : (u > 0.55 ? 5.2 : 2.0);
            if (u > 0.72 || v > 0.84) dens = 9.0;
            if (Math.abs(v - 0.22) < 0.045 && Math.abs(u) < 0.75) dens = u < 0 ? 4.0 : 8.5; // embossed band
            cup[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      if (inEar) {
        if (earD > 0.76) cup[idx] = 2;
        else if (earY > 2.2) cup[idx] = bayer[y & 3][x & 3] < (earSide > 0 ? 11.0 : 8.0) ? 2 : 1;
        else if (earY < -2.2) cup[idx] = 1;
        else cup[idx] = (earSide > 0 && bayer[y & 3][x & 3] < 2.2) ? 2 : 1;
        continue;
      }
      // Rim ellipse
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d2 = nx * nx + ny * ny;
      if (d2 <= 1.0 && d2 >= 0.64) {
        if (d2 > 0.935 || (d2 < 0.69 && d2 >= 0.64)) cup[idx] = 2;
        else if (d2 >= 0.76) cup[idx] = (nx > 0.45 && bayer[y & 3][x & 3] < 3.2) ? 2 : 1;
        else cup[idx] = bayer[y & 3][x & 3] < (ny < 0 ? 5.5 : 2.2) ? 2 : 1;
      }
      // Soup ellipse mask
      const sx = dx / soupRx, sy = (y - rimY) / soupRy;
      if (sx * sx + sy * sy <= 1.0) soupMask[idx] = 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  const kernels = [
    { rad: 0.42, ang0: 0.3 },
    { rad: 0.60, ang0: 1.85 },
    { rad: 0.35, ang0: 3.0 },
    { rad: 0.64, ang0: 4.15 },
    { rad: 0.50, ang0: 5.35 }
  ];
  const bubbles = [
    { bx: cx - 22, by: rimY + 4, off: 0 },
    { bx: cx + 20, by: rimY - 7, off: 18 },
    { bx: cx + 2, by: rimY + 9, off: 33 }
  ];

  return function(frame = 0) {
    const t = frame % N;
    const spin = (t / N) * Math.PI * 2;

    for (let y = 0; y < size; y++) {
      const row = y * size;
      const sy = (y - rimY) / soupRy;
      for (let x = 0; x < size; x++) {
        const idx = row + x;
        if (soupMask[idx]) {
          const sx = (x - cx) / soupRx;
          const r = Math.hypot(sx, sy);
          const ang = Math.atan2(sy, sx) - spin;
          const sp1 = Math.sin(r * 13.5 - ang);
          const isCream = (r <= 0.14) || (r > 0.06 && r < 0.80 && sp1 > 0.36 - (1 - r) * 0.14);
          if (isCream) {
            data[idx] = WHITE;
          } else {
            const nearCream = r > 0.14 && r < 0.83 && sp1 > 0.18 - (1 - r) * 0.14;
            let dens = 4.6 + (r > 0.85 ? 3.8 : 0) + (sy < -0.15 ? 1.5 : 0);
            if (nearCream) dens = 9.8;
            data[idx] = bayer[y & 3][x & 3] < clamp(dens, 1.5, 13.5) ? BLACK : WHITE;
          }
          continue;
        }
        const v = cup[idx];
        data[idx] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
      }
    }

    // Floating plump corn kernels outlined in black
    for (const k of kernels) {
      const a = k.ang0 + spin * 0.18;
      const kx = Math.round(cx + Math.cos(a) * soupRx * k.rad);
      const ky = Math.round(rimY + Math.sin(a) * soupRy * k.rad);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx / 3.8, dy / 2.9);
          if (d > 1.05) continue;
          plot(kx + dx, ky + dy, d > 0.72 ? BLACK : WHITE);
        }
      }
    }

    // Tiny bubbles appearing, growing & popping seamlessly
    for (const b of bubbles) {
      const bt = (t + b.off) % N;
      if (bt >= 4 && bt < 16) {
        if (bt < 12) {
          const r = bt >= 7 ? 3 : 2;
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              const d = Math.hypot(dx, dy);
              if (d <= r + 0.2) plot(b.bx + dx, b.by + dy, d > r - 0.8 ? BLACK : WHITE);
            }
          }
        } else {
          for (let k = 0; k < 8; k++) {
            const a = k * Math.PI / 4;
            plot(b.bx + Math.cos(a) * 4.5, b.by + Math.sin(a) * 4.5, WHITE);
            plot(b.bx + Math.cos(a) * 5.8, b.by + Math.sin(a) * 5.8, BLACK);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cornsoup_mono;
},
function(){
const currypan_mono = (() => {
  // カレーパン　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 80, fcy = 102;
  const base = new Uint8Array(size * size);
  const curryMask = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      // 1. Plump golden fried panko shell dome
      const nx = (x - cx) / 57;
      const ny = (y - 91) / 44;
      const bump = Math.sin(x * 0.48 + y * 0.28) * 0.042 + Math.cos(x * 0.28 - y * 0.52) * 0.042;
      const oval = nx * nx + (ny < 0 ? ny * ny * 0.86 : ny * ny * 1.25);

      // 2. Wide thick fluffy white bread cross-section face
      const fnx = (x - cx) / 49;
      const fny = (y - fcy) / 28;
      const fd = fnx * fnx + (fny < 0 ? fny * fny * 0.9 : fny * fny * 1.25);

      if (fd <= 1.0) {
        if (fd > 0.91) {
          base[idx] = 2; // dark outer rim framing cut face
        } else if (fd > 0.80) {
          // Crunchy golden crust ring around cut cross-section
          const flake = hash2(x >> 1, y >> 1);
          base[idx] = (fny > 0.22 || flake > 0.52) ? 2 : 1;
        } else {
          // Fluffy snowy white bread dough with delicate air pores
          const pore = hash2(Math.floor(x / 3), Math.floor(y / 3));
          const inPore = pore < 0.09 && fd < 0.76;
          const rimShade = (fny > 0.45 && bayer[y & 3][x & 3] < 3.6);
          base[idx] = (inPore || rimShade) ? 2 : 1;
          if (fd < 0.48) curryMask[idx] = 1;
        }
        continue;
      }

      if (oval <= 1.0 + bump) {
        if (oval > 0.865 + bump) {
          base[idx] = 2;
        } else {
          // Coarse crunchy panko breadcrumb texture using grouped block grain + Bayer
          const block = hash2(Math.floor(x / 3), Math.floor(y / 3));
          const panko = Math.sin(x * 0.36 + Math.sin(y * 0.32)) * Math.cos(y * 0.46 - Math.sin(x * 0.26));
          let dens = 5.4 + ny * 4.2 + nx * 2.8;
          if (panko > 0.48) dens -= 3.8;
          else if (panko < -0.52) dens += 3.6;
          if (block > 0.82 && ny < 0.1) dens -= 3.2;
          base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 14.5) ? 2 : 1;
        }
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Dynamic rich dark glossy curry pocket with subtle wobble, chunks & moving sheen
    const crx = 29.5, cry = 16.0;
    const bulgedY = fcy + 2 + Math.sin(phase) * 1.4;
    const wobble = Math.sin(phase) * 1.5;
    const glintX = cx - 4.5 + Math.sin(phase) * 8.5;
    const glintY = bulgedY - 4.2 + Math.cos(phase) * 1.8;

    for (let y = Math.floor(bulgedY - cry - 4); y <= Math.ceil(bulgedY + cry + 4); y++) {
      for (let x = Math.floor(cx - crx - 2); x <= Math.ceil(cx + crx + 2); x++) {
        const nx = (x - cx) / crx;
        const ny = (y - bulgedY) / (cry + (nx * nx < 0.4 ? wobble * 0.45 : 0));
        const d = nx * nx + (ny < 0 ? ny * ny * 0.92 : ny * ny * 1.15);
        if (d > 1.0) continue;
        if (d > 0.84) { data[y * size + x] = BLACK; continue; }
        // Glossy white highlight patch floating on hot curry surface
        const gd = Math.hypot((x - glintX) * 0.72, y - glintY);
        if (gd < 4.2) { data[y * size + x] = WHITE; continue; }
        // Pale potato & carrot chunks nestled inside dark curry
        const pd = Math.hypot(x - (cx - 10 + Math.sin(phase) * 0.8), y - (bulgedY + 2.2));
        const cd = Math.hypot(x - (cx + 11), y - (bulgedY + 3.6 + Math.cos(phase) * 0.6));
        if (pd < 4.6) { data[y * size + x] = pd > 3.2 ? BLACK : WHITE; continue; }
        if (cd < 3.6) { data[y * size + x] = cd > 2.3 ? BLACK : (bayer[y & 3][x & 3] < 4 ? BLACK : WHITE); continue; }
        // Deep rich glossy dark curry tone
        const wave = Math.sin(nx * 4.5 + phase) * 0.5 + Math.cos(ny * 4.0 - phase) * 0.5;
        let dens = 11.4 + (ny > 0.4 ? 2.6 : 0) - wave * 2.0;
        data[y * size + x] = bayer[y & 3][x & 3] < clamp(dens, 7.0, 15.2) ? BLACK : WHITE;
      }
    }

    // Soft oozing curry bead resting neatly at lower bread lip
    const dripLen = 2 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 3.5);
    for (let k = 0; k <= dripLen; k++) {
      const dy = Math.round(bulgedY + cry - 2 + k);
      if (dy > 120) break;
      plot(cx - 4, dy, BLACK); plot(cx - 3, dy, BLACK);
      plot(cx - 2, dy, k === dripLen ? WHITE : BLACK);
      plot(cx - 1, dy, BLACK); plot(cx, dy, BLACK);
    }

    // One slender curling steam wisp rising from top
    const h = 38;
    const baseY = 48 - Math.round((t / N) * 5);
    for (let k = 0; k < h; k++) {
      const u = k / h;
      if (u > 0.74 && ((k + Math.round(t / 2)) % 4 === 0)) continue;
      const y = Math.round(baseY - k);
      if (y < 7) continue;
      const x = Math.round(cx + Math.sin(u * 5.0 - phase) * 5.5);
      if (data[y * size + x] !== 0) continue;
      const bw = u < 0.62 ? 2 : 1;
      for (let dx = -1; dx <= bw; dx++) {
        const px = x + dx;
        if (dx === -1 || dx === bw) {
          if (data[y * size + px] === 0 && (u < 0.68 || k % 2 === 0)) plot(px, y, BLACK);
        } else {
          plot(px, y, WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return currypan_mono;
},
function(){
const scone_mono = (() => {
  // スコーン　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, botY = 117, crackBaseY = 80;

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const open = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.2);
    const lift = open * 8.5;
    const swell = open * 2.0;
    const rx = 56 + swell * 0.5;

    data.fill(0);

    // 1. Lower half with laminated flaky horizontal biscuit layers
    for (let y = crackBaseY - 2; y <= botY + 20; y++) {
      const v = (y - crackBaseY) / (botY + 7 - crackBaseY);
      const flare = 1.0 - 0.08 * Math.pow(Math.max(0, v), 1.5);
      const hw = rx * flare;
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const arcBot = botY + 20 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        const arcCrack = crackBaseY + 17 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + Math.sin(u * 8.0) * 1.5;
        if (y > arcBot || y < arcCrack - 2) continue;
        const isOut = Math.abs(u) > 0.948 || y > arcBot - 3.0;
        if (isOut) { data[y * size + x] = BLACK; continue; }
        const relY = y - arcCrack;
        const tier = Math.sin(relY * 0.52);
        let dens = 2.0 + Math.max(0, u) * 5.8;
        if (tier < -0.72) dens += 5.2; // crisp dark flaky horizontal layer crease
        else if (tier > 0.45 && u < 0.35) dens = 0.0;
        if (relY < 2.8) dens = 0.0; // luminous inner lip catching light
        data[y * size + x] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.0) ? BLACK : WHITE;
      }
    }

    // 2. Deep horizontal split opening slightly showing warm dark crumb inside
    const splitTop = crackBaseY - lift;
    for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 0.96) continue;
      const yLow = Math.round(crackBaseY + 16.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + Math.sin(u * 8.0) * 1.4);
      const yHigh = Math.round(splitTop + 15.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) - Math.sin(u * 7.5) * 1.4);
      for (let y = yHigh; y <= yLow; y++) {
        const mid = (yHigh + yLow) * 0.5;
        if (open > 0.42 && Math.abs(u) < 0.56 && Math.abs(y - mid) < 2.0) {
          data[y * size + x] = bayer[y & 3][x & 3] < 7.0 ? BLACK : WHITE;
        } else {
          data[y * size + x] = BLACK;
        }
      }
    }

    // 3. Upper half rising softly
    const topCenterY = 47 - lift;
    const topRy = 23.8;
    const upperBot = splitTop + 16.5;
    for (let y = Math.round(topCenterY); y <= Math.round(upperBot + 4); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const u = (x - cx) / (rx + swell * 0.3);
        if (Math.abs(u) > 0.99) continue;
        const arcTop = topCenterY + topRy * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        const arcSplit = splitTop + 15.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) - Math.sin(u * 7.5) * 1.4;
        if (y < arcTop - 1 || y > arcSplit) continue;
        if (Math.abs(u) > 0.942 || y > arcSplit - 2.4) { data[y * size + x] = BLACK; continue; }
        const relY = y - arcTop;
        const tier = Math.sin(relY * 0.52);
        let dens = 1.6 + Math.max(0, u) * 5.6;
        if (tier < -0.70) dens += 5.2;
        else if (tier > 0.45 && u < 0.35) dens = 0.0;
        if (relY < 3.6) dens = 7.5; // shadow right under baked upper lip
        data[y * size + x] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.2) ? BLACK : WHITE;
      }
    }

    // 4. Flat smooth golden-brown baked top ellipse
    for (let y = Math.round(topCenterY - topRy - 2); y <= Math.round(topCenterY + topRy + 2); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / (rx * 0.96);
        const ny = (y - topCenterY) / topRy;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.885) { data[y * size + x] = BLACK; continue; }
        // Baked golden top contrasts cleanly above pale laminated sides
        let dens = 5.4 + nx * 2.8 + ny * 2.4;
        if (nx > -0.58 && nx < -0.06 && ny > -0.56 && ny < -0.14 && d < 0.68) dens = 0.4; // crisp baked glaze sheen
        else if (nx < -0.15 && ny < 0.2) dens -= 2.4;
        data[y * size + x] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.5) ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scone_mono;
},
function(){
const brownie_mono = (() => {
  // ブラウニー　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Oblique square brownie matching brownie_16bit orientation
  const topN = [80, 29];
  const topE = [141, 62];
  const topS = [80, 97];
  const topW = [19, 62];
  const sideH = 33;

  const facets = [
    { u: 0.22, v: 0.25 },
    { u: 0.56, v: 0.18 },
    { u: 0.80, v: 0.34 },
    { u: 0.68, v: 0.72 },
    { u: 0.34, v: 0.78 },
    { u: 0.20, v: 0.52 },
    { u: 0.50, v: 0.48 }
  ];
  const order = [0, 1, 2, 6, 3, 4, 5];

  function xyToTopUV(px, py) {
    const dx = px - topN[0];
    const dy = py - topN[1];
    const u = (dx / 61 + dy / 33) * 0.5;
    const v = (dy / 33 - dx / 61) * 0.5;
    return [u, v];
  }

  // Precompute static fudge side walls and top facet map
  const base = new Uint8Array(size * size);
  const facetIdx = new Int8Array(size * size).fill(-1);
  const facetDist = new Float32Array(size * size);

  // Left-front moist fudge wall (W -> S)
  for (let x = topW[0]; x <= topS[0]; x++) {
    const f = (x - topW[0]) / (topS[0] - topW[0]);
    const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      const idx = y * size + x;
      if (x < topW[0] + 3 || d >= sideH - 2 || d <= 1) base[idx] = 2;
      else if (d <= 4) base[idx] = 1; // crisp lit bevel line
      else {
        const pore = hash2(Math.floor(x / 2), Math.floor(y / 2));
        let dens = 8.4 + (d / sideH) * 2.5;
        if (pore < 0.16) dens = 15.0; // moist cocoa crumb pocket
        else if (pore > 0.86) dens = 2.0;
        base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }
  // Right-front darker shaded fudge wall (S -> E)
  for (let x = topS[0]; x <= topE[0]; x++) {
    const f = (x - topS[0]) / (topE[0] - topS[0]);
    const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
    for (let d = 0; d <= sideH; d++) {
      const y = yTop + d;
      const idx = y * size + x;
      if (x > topE[0] - 3 || x < topS[0] + 2 || d >= sideH - 2 || d <= 1) base[idx] = 2;
      else {
        const pore = hash2(Math.floor(x / 2), Math.floor(y / 2));
        let dens = 11.4 + (d / sideH) * 2.2;
        if (pore > 0.87) dens = 4.2;
        if ((x + y) % 5 === 0) dens += 2.2;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 3, 15) ? 2 : 1;
      }
    }
  }
  // Top papery glossy crackled square crust
  for (let y = topN[1] - 2; y <= topS[1] + 2; y++) {
    for (let x = topW[0] - 2; x <= topE[0] + 2; x++) {
      const [u, v] = xyToTopUV(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const idx = y * size + x;
      if (u < 0.042 || u > 0.958 || v < 0.042 || v > 0.958) {
        base[idx] = 2;
        continue;
      }
      const wu = u + Math.sin(v * 18) * 0.018;
      const wv = v + Math.cos(u * 18) * 0.018;
      let d1 = 9, d2 = 9, kHit = 0;
      for (let k = 0; k < facets.length; k++) {
        const dd = Math.hypot(wu - facets[k].u, wv - facets[k].v);
        if (dd < d1) { d2 = d1; d1 = dd; kHit = k; }
        else if (dd < d2) d2 = dd;
      }
      if (d2 - d1 < 0.032) {
        base[idx] = 2; // crisp dark crackle fissure dividing facets
      } else {
        base[idx] = 1;
        facetIdx[idx] = kHit;
        facetDist[idx] = d1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const pos = (t / N) * order.length;

    for (let i = 0; i < base.length; i++) {
      const k = facetIdx[i];
      if (k >= 0) {
        const rank = order.indexOf(k);
        let diff = Math.abs(pos - rank);
        diff = Math.min(diff, order.length - diff);
        const sheen = Math.max(0, 1 - diff / 1.45);
        const x = i % size, y = (i / size) | 0;
        let dens = (k % 2 === 0) ? 7.2 : 8.8;
        if (sheen > 0.72) dens = facetDist[i] < 0.14 ? 0.0 : 1.4;
        else if (sheen > 0.36) dens = 3.2;
        else if (sheen > 0.12) dens = 5.4;
        data[i] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        continue;
      }
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brownie_mono;
},
function(){
const icecreamcup_mono = (() => {
  // カップアイス　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, rimY = 81, botY = 142;
  const topHW = 53, botHW = 37;

  // Static pleated paper cup buffer
  const cup = new Uint8Array(size * size);
  for (let y = rimY + 2; y <= botY + 10; y++) {
    const v = (y - (rimY + 2)) / (botY - (rimY + 2));
    const hw = topHW + (botHW - topHW) * v;
    for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      const bottomArc = botY - 4 + 10 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      const topRimArc = rimY + 8 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
      if (y > bottomArc || y < topRimArc) continue;
      const idx = y * size + x;
      if (Math.abs(u) > 0.945 || y > bottomArc - 3.0) { cup[idx] = 2; continue; }
      if (y < topRimArc + 5.5) {
        cup[idx] = (u > 0.55 && bayer[y & 3][x & 3] < 4) ? 2 : 1;
        continue;
      }
      if (y < topRimArc + 8.0) { cup[idx] = 2; continue; }
      // Crisp vertically pleated paper cup
      const ang = Math.asin(clamp(u, -1, 1));
      const pleat = Math.sin(ang * 14.0);
      let dens = 4.6 + u * 3.8;
      if (pleat > 0.45) dens -= 3.2;
      else if (pleat < -0.45) dens += 3.6;
      cup[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.8) ? 2 : 1;
    }
  }

  // Vanilla bean specks relative to scoop center
  const specks = [[-12, -10], [16, 6], [-19, 13], [7, -15]];

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const sink = (0.5 - 0.5 * Math.cos(phase)) * 5.0;
    const scoopY = 53 + sink;
    const scoopRx = 48.5 + sink * 1.0;
    const scoopRy = 41.5 - sink * 1.4;

    data.fill(0);

    // 1. Plump rounded vanilla dome scoop overlapping seamlessly behind ruffled skirt
    for (let y = Math.round(scoopY - scoopRy - 2); y <= rimY + 12; y++) {
      for (let x = Math.round(cx - scoopRx - 2); x <= Math.round(cx + scoopRx + 2); x++) {
        const nx = (x - cx) / scoopRx;
        const ny = (y - (scoopY + 5.5)) / (scoopRy + 3.0);
        const skirt = ny > 0.3 ? Math.sin(nx * 14.0) * 0.065 : 0;
        const d = nx * nx + ny * ny;
        if (d > 1.0 + skirt) continue;
        if (d > 0.89 + skirt && ny < 0.45) { data[y * size + x] = BLACK; continue; }
        // Softly curved scoop-drag contour grooves sweeping organically
        const ridge = Math.sin(Math.hypot(nx + 0.55, ny + 0.2) * 5.6 + Math.sin(nx * 3.0) * 0.5);
        let dens = (ny > 0.35 || nx > 0.52) ? 2.6 : 0.2;
        if (ridge < -0.68 && ny > -0.6 && d < 0.86) dens += 3.8;
        if (nx > -0.58 && nx < -0.14 && ny > -0.78 && ny < -0.26) dens = 0.0;
        data[y * size + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }
    // Natural tiny vanilla bean specks
    for (const [sx, sy] of specks) {
      const px = cx + sx, py = Math.round(scoopY + sy);
      data[py * size + px] = BLACK;
      data[py * size + px + 1] = BLACK;
    }

    // 2. Ruffled vanilla skirt draping seamlessly across the full cup rim
    for (let x = cx - 53; x <= cx + 53; x++) {
      const nx = (x - cx) / 53;
      const lipY = rimY + 7.5 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.94));
      const puff = Math.round(Math.sin(nx * 11.0) * 2.8);
      for (let dy = -9; dy <= puff + 3; dy++) {
        const py = Math.round(lipY + dy);
        if (Math.abs(x - cx) >= 51 || dy >= puff) data[py * size + x] = BLACK;
        else data[py * size + x] = (nx > 0.45 && bayer[py & 3][x & 3] < 3.6) ? BLACK : WHITE;
      }
    }

    // 3. Draw pleated paper cup below skirt
    for (let y = rimY + 2; y <= botY + 10; y++) {
      const row = y * size;
      for (let x = 20; x <= 140; x++) {
        const v = cup[row + x];
        if (v) data[row + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // 4. Glossy curved vanilla drip melting down front-left cup rim
    const melt = 0.5 - 0.5 * Math.cos(phase);
    const dripX = cx - 10;
    const dripStart = rimY + 8;
    const dripLen = 6 + melt * 27;
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = dripX + Math.sin(u * Math.PI * 1.1) * 2.2;
      const py = dripStart + u * dripLen;
      const r = u > 0.72 ? 5.6 * Math.sin(((1 - u) / 0.28) * Math.PI * 0.5 + 0.35) : (u < 0.2 ? 5.0 - u * 8 : 3.4);
      const ri = Math.ceil(r) + 2;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 1.8 && d > r - 0.3) {
            data[Math.round(py + dy) * size + Math.round(px + dx)] = BLACK;
          } else if (d <= r - 0.3) {
            data[Math.round(py + dy) * size + Math.round(px + dx)] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icecreamcup_mono;
},
function(){
const ohagi_mono = (() => {
  // おはぎ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const beans = [
    [-0.64, -0.35, 0.22], [-0.30, -0.56, 0.23], [0.06, -0.60, 0.21], [0.42, -0.45, 0.22], [0.68, -0.18, 0.20],
    [-0.72, 0.08, 0.21], [-0.38, -0.16, 0.24], [-0.04, -0.22, 0.25], [0.30, -0.14, 0.23], [0.62, 0.16, 0.21],
    [-0.50, 0.34, 0.22], [-0.16, 0.18, 0.24], [0.18, 0.20, 0.24], [0.48, 0.38, 0.21],
    [-0.26, 0.54, 0.20], [0.08, 0.55, 0.21], [-0.54, -0.02, 0.20], [0.44, 0.04, 0.20]
  ];

  const cx = 80, botAnchor = 124;

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.4);
    const rx = 58.5 + sq * 5.0;
    const ry = 45.5 - sq * 5.5;
    const cy = botAnchor - ry;
    const sheenU = -0.65 + (0.5 + 0.5 * Math.sin(phase)) * 1.3;

    data.fill(0);

    // 1. Plump bale-shaped ohagi body with bumpy bean-studded ink silhouette
    for (let y = Math.round(cy - ry - 6); y <= botAnchor + 2; y++) {
      for (let x = Math.round(cx - rx - 6); x <= Math.round(cx + rx + 6); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const ang = Math.atan2(ny, nx);
        const rimBump = 0.045 * Math.sin(ang * 13.0) + 0.03 * Math.cos(ang * 7.0);
        const r = Math.pow(Math.abs(nx), 2.35) + Math.pow(Math.abs(ny), 2.25);
        if (r > 1.0 + rimBump) continue;
        if (y > botAnchor && Math.abs(nx) < 0.72) continue;
        if (r > 0.89 + rimBump || y > botAnchor - 2.5) {
          data[y * size + x] = BLACK;
          continue;
        }
        // Rich dark adzuki bean paste matrix framing each boiled whole bean
        let dens = 9.4 + ny * 3.0 + nx * 1.8;
        data[y * size + x] = bayer[y & 3][x & 3] < clamp(dens, 6.8, 14.8) ? BLACK : WHITE;
      }
    }

    // 2. Sculpted individual whole boiled adzuki beans with shifting glossy white crescents
    for (let i = 0; i < beans.length; i++) {
      const [bu, bv, br] = beans[i];
      const bx = cx + bu * rx;
      const by = cy + bv * ry;
      const radX = br * rx * 0.90;
      const radY = br * ry * 0.76;
      const distToSheen = Math.abs(bu - sheenU + bv * 0.35);
      const glow = Math.max(0, 1 - distToSheen / 0.52);

      const riX = Math.ceil(radX) + 1;
      const riY = Math.ceil(radY) + 1;
      for (let dy = -riY; dy <= riY; dy++) {
        const py = Math.round(by + dy);
        for (let dx = -riX; dx <= riX; dx++) {
          const px = Math.round(bx + dx);
          const lx = dx / radX, ly = dy / radY;
          const d2 = lx * lx + ly * ly;
          if (d2 > 1.0) continue;
          const onx = (px - cx) / rx, ony = (py - cy) / ry;
          if (Math.pow(Math.abs(onx), 2.35) + Math.pow(Math.abs(ony), 2.25) > 0.96) continue;

          if (d2 > 0.74 && (ly > 0.05 || lx > 0.2)) {
            data[py * size + px] = BLACK; // dark bean crevice edge
          } else if (lx > -0.60 && lx < 0.16 && ly > -0.68 && ly < -0.05 && (glow > 0.35 || (bv < 0.05 && bu < 0.25))) {
            data[py * size + px] = WHITE; // bright glossy bean highlight crescent!
          } else {
            let dens = 7.4 + bv * 3.0 + ly * 3.2 - (glow * 2.2);
            data[py * size + px] = bayer[py & 3][px & 3] < clamp(dens, 2.2, 14.0) ? BLACK : WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ohagi_mono;
}
]);
