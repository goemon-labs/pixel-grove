window.pixelBatch("3401-hi",[
function(){
const lunar_lander_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sampleRamp(ramp, v, x, y, amt = 0.45) {
    const t = v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt;
    return ramp[clamp(Math.floor(t + 0.5), 0, ramp.length - 1)];
  }

  const GOLD = ["#4f2b0d","#754210","#9c5c12","#c27b14","#e09e1e","#f4c13a","#ffde6b","#fff3b8"].map(hex);
  const WHITE = ["#6a7691","#8f9db9","#b6c3da","#d5deee","#e9eff8","#f6f9fd","#ffffff"].map(hex);
  const SLATE = ["#272e3e","#3d465b","#56617b","#73819d","#94a3bd","#b9c6db","#dde5f2"].map(hex);
  const RED = ["#591922","#8f252e","#c43b3e","#e45b4e","#ff947a"].map(hex);
  const GLASS = ["#0d192b","#162c48","#22466e","#3876a8","#68b8e6","#c8f0ff"].map(hex);
  const FLAME = ["#2d7bd6","#4aa6f2","#7cd2ff","#b8ecff","#e8fbff","#ffffff"].map(hex);
  const OUT_G = hex("#2e180c");
  const OUT_S = hex("#181529");
  const OUT_L = hex("#474f68");
  const OUT_B = hex("#12101f");

  const shipCol = new Uint32Array(S * S);
  const shipTag = new Uint8Array(S * S); // 1=gold 2=white/slate 3=dark
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 2) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }

  function commitPart(outMode = 1) {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          shipCol[i] = partCol[i];
          shipTag[i] = partTag[i];
        } else if (outMode) {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) {
            const topEdge = !partCol[i + S] ? false : (!partCol[i - S]);
            let oc = OUT_S;
            if (n === 1) oc = topEdge ? hex("#5c3412") : OUT_G;
            else if (topEdge && y < 65) oc = OUT_L;
            else if (y > 95) oc = OUT_B;
            shipCol[i] = oc;
            shipTag[i] = 9;
          }
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function thickLine(x0, y0, x1, y1, r, shadeFn, tag = 2) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const minX = Math.floor(Math.min(x0, x1) - r - 1);
    const maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1);
    const maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / (len * len), 0, 1);
        const px = x0 + dx * t, py = y0 + dy * t;
        const d = Math.hypot(x - px, y - py);
        if (d <= r) {
          const nx = (x - px) / (r || 1), ny = (y - py) / (r || 1);
          pset(x, y, shadeFn(x, y, t, nx, ny, d), tag);
        }
      }
    }
  }

  function drawFootpad(cx, cy, rx, ry, shadeBoost) {
    // Ball joint socket above pad
    for (let dy = -5; dy <= 0; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx / 14 + (dy + 2) * (dy + 2) / 10 <= 1) {
          const v = clamp(0.55 - dx * 0.11 - dy * 0.08 + shadeBoost, 0, 1);
          pset(cx + dx, cy - 3 + dy, sampleRamp(SLATE, v, cx + dx, cy + dy), 2);
        }
      }
    }
    // Wide saucer landing pad
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (nd > 1) continue;
        let v = 0.56 - (dx / rx) * 0.28 - (dy / ry) * 0.34 + shadeBoost;
        if (dy === -ry + 1 && Math.abs(dx) < rx - 2) v += 0.22;
        if (dy > 0) v -= 0.18;
        pset(cx + dx, cy + dy, sampleRamp(GOLD, clamp(v * 0.45 + 0.15, 0, 1), cx + dx, cy + dy), 1);
      }
    }
    // Top rim steel bevel
    for (let dx = -rx + 1; dx <= rx - 1; dx++) {
      const topY = cy - Math.round(ry * Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))));
      const v = clamp(0.75 - (dx / rx) * 0.28 + shadeBoost, 0, 1);
      pset(cx + dx, topY, sampleRamp(SLATE, v, cx + dx, topY), 2);
    }
  }

  function buildBase() {
    const cx = 82;
    // Back center struts (recessed behind main stage)
    const backShade = (x, y, t, nx, ny) => sampleRamp(SLATE, clamp(0.32 - nx * 0.18 - ny * 0.15, 0, 1), x, y);
    thickLine(63, 92, 50, 118, 2.6, backShade, 2);
    thickLine(101, 92, 114, 118, 2.6, backShade, 2);
    thickLine(58, 102, 46, 120, 1.5, backShade, 2);
    thickLine(106, 102, 118, 120, 1.5, backShade, 2);
    drawFootpad(48, 121, 9, 3, -0.18);
    drawFootpad(116, 121, 9, 3, -0.22);
    commitPart(1);

    // Bottom descent engine bell nozzle (ribbed dark titanium)
    for (let j = 0; j < 18; j++) {
      const y = 98 + j;
      const u = j / 17;
      const hw = 7 + u * 8.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let v = 0.56 - nx * 0.42 - u * 0.18;
        if (j === 4 || j === 9 || j === 14) v -= 0.16;
        if (j === 5 || j === 10 || j === 15) v += 0.12;
        if (j >= 16) {
          pset(x, y, Math.abs(nx) < 0.72 ? hex("#121a2b") : sampleRamp(SLATE, v, x, y), 2);
        } else {
          pset(x, y, sampleRamp(SLATE, clamp(v, 0, 1), x, y), 2);
        }
      }
    }
    // Inner glowing rim reflection at mouth of nozzle
    for (let dx = -9; dx <= 9; dx++) {
      const c = Math.abs(dx) < 4 ? FLAME[2] : Math.abs(dx) < 7 ? FLAME[1] : FLAME[0];
      pset(cx + dx, 114, c, 2);
      if (Math.abs(dx) < 7) pset(cx + dx, 115, FLAME[1], 2);
    }
    commitPart(1);

    // Front left & right A-frame landing legs with gold shock sleeves & ladder brackets
    function drawLeg(side) {
      const sgn = side;
      const ax = cx + sgn * 28, ay = 75;
      const bx = cx + sgn * 24, by = 92;
      const fx = cx + sgn * 59, fy = 128;
      const mx = Math.round((ax + fx) * 0.52), my = Math.round((ay + fy) * 0.52);
      const bBoost = side < 0 ? 0.14 : -0.10;
      const strutS = (x, y, t, nx, ny) => sampleRamp(SLATE, clamp(0.56 - nx * 0.25 - ny * 0.22 + bBoost, 0, 1), x, y);
      const strutG = (x, y, t, nx, ny) => sampleRamp(GOLD, clamp(0.56 - nx * 0.28 - ny * 0.22 + bBoost, 0, 1), x, y);
      // Lower diagonal brace
      thickLine(bx, by, fx - sgn * 10, fy - 12, 2.0, strutS, 2);
      thickLine(bx, by + 2, mx, my, 2.1, strutS, 2);
      // Cross tie truss
      thickLine(cx + sgn * 26, 84, mx - sgn * 3, my - 3, 1.3, strutS, 2);
      // Main shock strut (upper gold sleeve, lower silver piston)
      thickLine(ax, ay, mx, my, 3.3, strutG, 1);
      thickLine(mx, my, fx, fy - 2, 2.5, strutS, 2);
      // Collar ring at midpoint
      thickLine(mx - 2, my - 1, mx + 2, my + 1, 3.6, strutS, 2);
      // Wide saucer footpad
      drawFootpad(fx, fy, 11, 3, bBoost);
    }
    drawLeg(-1);
    drawLeg(1);
    commitPart(1);

    // Gold octagonal descent stage (faceted 3-panel crinkled Kapton foil!)
    for (let y = 66; y <= 99; y++) {
      const uy = (y - 66) / 33;
      const taper = y < 70 ? (70 - y) * 1.4 : y > 95 ? (y - 95) * 1.6 : 0;
      const xL = Math.round(47 + taper);
      const xR = Math.round(117 - taper);
      for (let x = xL; x <= xR; x++) {
        const leftFace = x < 67;
        const rightFace = x > 97;
        const crinkle1 = snoise(x * 0.23, y * 0.23);
        const crinkle2 = snoise(x * 0.55 + 7.1, y * 0.48 - 3.4);
        const facet = Math.sin((crinkle1 * 3.1 + crinkle2 * 1.7) * Math.PI);
        let v = leftFace ? 0.72 : rightFace ? 0.34 : 0.56;
        v += facet * 0.16 + (crinkle2 - 0.5) * 0.14;
        // Top highlight & bottom bounce shadow
        if (y <= 70) v += 0.14;
        if (y >= 94) v -= 0.22;
        if (x <= xL + 2) v += 0.14;
        if (x >= xR - 2) v -= 0.14;
        // Horizontal foil seam bands
        if (y === 82 || y === 83) v = leftFace ? 0.42 : rightFace ? 0.18 : 0.30;
        if (y === 84) v += 0.16;
        // Sharp dark vertical bevel fold lines between octagon faces
        if (x === 67 || x === 97) {
          pset(x, y, OUT_G, 1);
          continue;
        }
        if (x === 68) v += 0.12;
        if (x === 66) v -= 0.12;
        if (x === 96) v -= 0.10;
        if (x === 98) v += 0.08;
        pset(x, y, sampleRamp(GOLD, clamp(v, 0, 1), x, y, 0.5), 1);
      }
    }
    // Front dark recessed equipment bay & hatch stripes
    for (let y = 73; y <= 92; y++) {
      for (let x = 76; x <= 88; x++) {
        if (y === 73 || y === 92 || x === 76 || x === 88) {
          pset(x, y, y === 73 || x === 76 ? OUT_G : GOLD[1], 1);
        } else if (y >= 77 && y <= 79) {
          pset(x, y, sampleRamp(RED, 0.65 - (x - 76) * 0.03, x, y), 1);
        } else if (y >= 86 && y <= 88) {
          pset(x, y, sampleRamp(RED, 0.58 - (x - 76) * 0.03, x, y), 1);
        } else {
          const cr = snoise(x * 0.4, y * 0.4);
          pset(x, y, sampleRamp(GOLD, 0.48 + (cr - 0.5) * 0.25, x, y), 1);
        }
      }
    }
    // Tiny rivets along top & bottom edges of gold descent stage
    for (const ry of [69, 95]) {
      for (let rx = 54; rx <= 110; rx += 8) {
        if (rx === 67 || rx === 97) continue;
        pset(rx, ry, GOLD[0], 1);
        pset(rx - 1, ry - 1, GOLD[7], 1);
      }
    }
    // Side leg mounting bracket plates
    for (const sgn of [-1, 1]) {
      const bx = cx + sgn * 36;
      for (let dy = -3; dy <= 4; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const v = 0.55 - sgn * 0.12 - dy * 0.06 - dx * 0.05;
          pset(bx + dx, 76 + dy, sampleRamp(SLATE, clamp(v, 0, 1), bx + dx, 76 + dy), 2);
        }
      }
    }
    // Metallic crew ladder on left edge of front face
    for (let y = 70; y <= 96; y++) {
      pset(70, y, SLATE[4], 2);
      pset(71, y, SLATE[2], 2);
      pset(74, y, SLATE[3], 2);
      if ((y - 70) % 4 === 0) {
        for (let x = 70; x <= 74; x++) pset(x, y, SLATE[6], 2);
      }
    }
    // Top white deck platform collar separating ascent & descent stages
    for (let y = 63; y <= 66; y++) {
      for (let x = 51; x <= 113; x++) {
        const nx = (x - cx) / 31;
        let v = 0.72 - nx * 0.25 - (y - 63) * 0.12;
        if (y === 63 && Math.abs(nx) < 0.8) v += 0.14;
        if (y === 66) v -= 0.2;
        pset(x, y, sampleRamp(WHITE, clamp(v, 0, 1), x, y), 2);
      }
    }
    commitPart(1);

    // Dual RCS quad thruster pods flanking the ascent cabin
    for (const sgn of [-1, 1]) {
      const px = cx + sgn * 33, py = 46;
      // Connecting arm strut
      thickLine(cx + sgn * 24, 48, px, py + 1, 2.2, (x, y) => sampleRamp(SLATE, 0.55, x, y), 2);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.abs(dx) === 5 && Math.abs(dy) === 5) continue;
          const v = 0.60 - dx * 0.06 - dy * 0.07 - (sgn > 0 ? 0.12 : -0.05);
          pset(px + dx, py + dy, sampleRamp(SLATE, clamp(v, 0, 1), px + dx, py + dy), 2);
        }
      }
      // Mini thruster bells (up/down/outward)
      for (let k = 0; k < 4; k++) {
        pset(px + sgn * 5, py + k - 2, hex("#162030"), 2);
        pset(px + k - 2, py + 5, hex("#162030"), 2);
        pset(px + k - 2, py - 5, SLATE[0], 2);
      }
    }
    commitPart(1);

    // White spherical/faceted ascent cabin on top
    const cabY = 46;
    for (let dy = -21; dy <= 19; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const rx = 26.2, ry = 19.6;
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const nx = dx / rx, ny = dy / ry;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dot = nx * -0.45 + ny * -0.58 + nz * 0.68;
        let v = 0.34 + clamp(dot, 0, 1) * 0.66;
        // Subtle hull micro-grain
        v += (snoise((cx + dx) * 0.3, (cabY + dy) * 0.3) - 0.5) * 0.06;
        // Curved panel seams
        if (Math.abs(Math.abs(dx) - 13) === 0 && dy > -14 && dy < 14) v -= 0.28;
        if (dy === 4 && Math.abs(dx) < 23) v -= 0.24;
        if (dy === 3 && Math.abs(dx) < 23) v += 0.08;
        // Rim ambient occlusion at bottom
        if (dy > 13) v -= (dy - 13) * 0.06;
        // Crisp bright rim on upper-left curve
        if (d > 0.88 && nx < 0.1 && ny < 0.2) v += 0.14;
        pset(cx + dx, cabY + dy, sampleRamp(WHITE, clamp(v, 0, 1), cx + dx, cabY + dy, 0.35), 2);
      }
    }
    // Red thermal seal collar band at cabin base
    for (let y = 60; y <= 63; y++) {
      for (let dx = -21; dx <= 21; dx++) {
        const nx = dx / 21;
        const v = 0.68 - nx * 0.34 - (y - 60) * 0.12;
        if (Math.abs(dx) === 15 || Math.abs(dx) === 7) pset(cx + dx, y, RED[0], 2);
        else pset(cx + dx, y, sampleRamp(RED, clamp(v, 0, 1), cx + dx, y), 2);
      }
    }
    // Triangular recessed cockpit viewport windows with cyan glass sheen
    for (const sgn of [-1, 1]) {
      for (let dy = -8; dy <= 1; dy++) {
        const span = 2 + (dy + 8) * 0.72;
        for (let dx = 0; dx <= span; dx++) {
          const wx = cx + sgn * (9 + Math.round(dx));
          const wy = cabY + dy;
          const border = dy === -8 || dy === 1 || dx < 1 || dx > span - 1;
          if (border) {
            pset(wx, wy, SLATE[1], 2);
          } else {
            const gv = 0.25 + ((1 - (dy + 8) / 9) * 0.45) + (dx > 1.5 && dx < 4.5 && dy < -3 ? 0.32 : 0);
            pset(wx, wy, sampleRamp(GLASS, clamp(gv, 0, 1), wx, wy), 2);
          }
        }
      }
    }
    // Central oval docking hatch with frame bolts
    for (let dy = 5; dy <= 14; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const ed = (dx * dx) / 36 + ((dy - 9.5) * (dy - 9.5)) / 20.25;
        if (ed > 1) continue;
        if (ed > 0.56) {
          const v = 0.66 - dx * 0.04 - (dy - 9.5) * 0.05;
          pset(cx + dx, cabY + dy, sampleRamp(SLATE, clamp(v, 0, 1), cx + dx, cabY + dy), 2);
        } else {
          const v = 0.22 - (dy - 9.5) * 0.03;
          pset(cx + dx, cabY + dy, sampleRamp(GLASS, clamp(v, 0, 1), cx + dx, cabY + dy), 2);
        }
      }
    }
    pset(cx - 2, cabY + 9, SLATE[5], 2);
    pset(cx - 1, cabY + 9, SLATE[4], 2);
    commitPart(1);

    // Top central mast, parabolic dish (left), and slender whip antenna (right)
    thickLine(cx, 27, cx, 18, 1.4, (x, y) => sampleRamp(SLATE, 0.55 - (x - cx) * 0.12, x, y), 2);
    // Left parabolic dish & feed horn
    thickLine(65, 31, 56, 21, 1.4, (x, y) => sampleRamp(SLATE, 0.5, x, y), 2);
    for (let dy = -7; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const rx = dx * 0.78 - dy * 0.62;
        const ry = dx * 0.62 + dy * 0.78;
        if (Math.abs(ry) <= 2.6 && Math.abs(rx) <= 6.8 - ry * 0.35) {
          const v = 0.80 - rx * 0.04 - ry * 0.08;
          pset(54 + dx, 19 + dy, sampleRamp(WHITE, clamp(v, 0, 1), 54 + dx, 19 + dy), 2);
        }
      }
    }
    pset(50, 15, RED[3], 2);
    // Right whip antenna
    thickLine(99, 31, 108, 17, 1.0, (x, y) => sampleRamp(SLATE, 0.68, x, y), 2);
    pset(108, 16, WHITE[6], 2);
    commitPart(1);
  }

  buildBase();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.5);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    data.fill(0);

    // Exhaust plume (drawn behind lander without dark outline!)
    const flameLen = 14 + Math.round(pulse * 9);
    const flameW = 8.5 + pulse * 2.5;
    for (let j = 0; j < flameLen; j++) {
      const y = 114 + bob + j;
      if (y < 0 || y >= S) continue;
      const frac = j / Math.max(1, flameLen - 1);
      const hw = flameW * (1 - Math.pow(frac, 1.15) * 0.86);
      const wob = Math.sin(phase * 3 + j * 0.38) * frac * 2.0;
      for (let dx = -Math.ceil(hw + 1); dx <= Math.ceil(hw + 1); dx++) {
        const x = 82 + Math.round(wob) + dx;
        if (x < 4 || x >= S - 4) continue;
        const ad = Math.abs(dx) / (hw || 1);
        if (ad > 1) continue;
        const heat = (1 - frac * 0.85) * (1 - ad * ad * 0.72);
        if (heat < 0.28 && bayer(x, y) > heat * 2.8) continue;
        if (heat < 0.14) continue;
        data[y * S + x] = sampleRamp(FLAME, clamp(heat * 1.15, 0, 1), x, y, 0.55);
      }
    }

    // Copy bobbed lander sprite
    for (let y = 0; y < S; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 0; x < S; x++) {
        const col = shipCol[sRow + x];
        if (col) data[dRow + x] = col;
      }
    }

    // Blinking top comms beacon with soft dithered pixel halo
    const beaconOn = (t % 12) < 6;
    const by = 16 + bob;
    for (let oy = -4; oy <= 4; oy++) {
      for (let ox = -4; ox <= 4; ox++) {
        const d = Math.hypot(ox, oy);
        const px = 82 + ox, py = by + oy;
        if (beaconOn) {
          if (d <= 1.6) data[py * S + px] = hex("#ffffff");
          else if (d <= 2.6) data[py * S + px] = FLAME[2];
          else if (d <= 4.0 && bayer(px, py) < 0.55 - d * 0.08) data[py * S + px] = FLAME[1];
        } else {
          if (d <= 1.9) data[py * S + px] = RED[d < 1.0 ? 3 : 1];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lunar_lander_hi;
},
function(){
const orbital_shuttle_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7e8ca8","#a4b3cc","#c6d2e4","#dde6f2","#edf2f9","#f7faff","#ffffff"].map(hex);
  const NAVY = ["#0d1930","#15294c","#203d70","#2f5798","#4b7bc0","#74a1dc"].map(hex);
  const STEEL = ["#1e2436","#323b54","#4d5a78","#6f7f9e","#97a7c2","#c2cfe2"].map(hex);
  const GLASS = ["#0a1324","#13243e","#1f416c","#3576a8","#68c0f0","#cdf2ff"].map(hex);
  const CYAN = ["#1078c8","#24a6f0","#66dcff","#baf2ff","#ffffff"].map(hex);
  const AMBER = ["#804610","#d4841c","#ffc242","#fff2a8"].map(hex);
  const RED = ["#6a141c","#cc343c","#ff7a72"].map(hex);
  const GREEN = ["#1a5c38","#38b86a","#7effb0"].map(hex);
  const OUT_D = hex("#141528");
  const OUT_M = hex("#26304c");

  const baseCol = new Uint32Array(S * S);
  const baseTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          baseCol[i] = partCol[i];
          baseTag[i] = partTag[i];
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          const topLit = !partCol[i - S] && partCol[i + S] && y < 78;
          baseCol[i] = topLit ? OUT_M : OUT_D;
          baseTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Far swept wing behind dorsal spine
    for (let x = 44; x <= 96; x++) {
      const u = (x - 44) / 52;
      const yT = Math.round(58 + u * 15);
      const yB = 73;
      for (let y = yT; y <= yB; y++) {
        const v = 0.62 - (y - yT) * 0.04 - (1 - u) * 0.14;
        const c = y <= yT + 2 ? NAVY[4] : rampC(NAVY, clamp(v, 0, 1), x, y);
        pset(x, y, c);
      }
    }
    commit();

    // Tall navy vertical tail stabilizer fin with swept leading edge
    for (let y = 28; y <= 71; y++) {
      const k = (y - 28) / 43;
      const xL = Math.round(41 - k * 11);
      const xR = Math.round(59 + k * 2);
      for (let x = xL; x <= xR; x++) {
        const nx = (x - xL) / Math.max(1, xR - xL);
        let v = 0.72 - nx * 0.44 - k * 0.18;
        if (y >= 40 && y <= 44) {
          pset(x, y, rampC(WHITE, clamp(0.84 - nx * 0.25, 0, 1), x, y));
        } else if (x === xR - 7 && y > 45) {
          pset(x, y, NAVY[0]);
        } else if (x <= xL + 3) {
          pset(x, y, rampC(NAVY, clamp(0.85 - k * 0.1, 0, 1), x, y));
        } else {
          pset(x, y, rampC(NAVY, clamp(v, 0, 1), x, y));
        }
      }
    }
    // Rudder seam rivets
    for (let y = 34; y <= 66; y += 6) {
      pset(52, y, NAVY[0]);
      pset(51, y, NAVY[4]);
    }
    commit();

    // Twin circular rear thruster bell nozzles
    for (const ny of [74, 90]) {
      for (let dy = -6; dy <= 6; dy++) {
        const u = Math.abs(dy) / 6;
        for (let dx = -9; dx <= 2; dx++) {
          if (Math.abs(dy) === 6 && dx < -5) continue;
          let v = 0.62 - (dy / 6) * 0.36 - (dx + 9) * 0.025;
          if (dx === -7 || dx === -4) v -= 0.14;
          if (dx <= -8) pset(39 + dx, ny + dy, Math.abs(dy) < 4 ? CYAN[2] : STEEL[1]);
          else pset(39 + dx, ny + dy, rampC(STEEL, clamp(v, 0, 1), 39 + dx, ny + dy));
        }
      }
    }
    commit();

    // Main right-facing streamlined white & navy fuselage with heat shield belly
    for (let x = 36; x <= 146; x++) {
      let yT, yB;
      if (x <= 104) {
        yT = 61;
        yB = 99;
      } else {
        const u = (x - 104) / 42;
        yT = Math.round(61 + Math.pow(u, 1.52) * 23);
        yB = Math.round(99 - Math.pow(u, 2.3) * 8);
      }
      if (x < 45) yT += Math.round((45 - x) * 0.9);
      if (x < 42) yB -= Math.round((42 - x) * 0.6);
      for (let y = yT; y <= yB; y++) {
        const f = (y - yT) / Math.max(1, yB - yT);
        // Dark thermal carbon nose cone
        if (x >= 134 && y >= yT) {
          const nv = 0.42 - f * 0.34 - (x - 134) * 0.015;
          pset(x, y, rampC(STEEL, clamp(nv, 0, 1), x, y));
          continue;
        }
        // Navy flank band & dark heat shield tile belly
        if (f > 0.80) {
          const tile = ((x >> 2) + (y >> 1)) & 1;
          const v = 0.24 - (f - 0.80) * 0.65 + (tile ? 0.05 : -0.04);
          pset(x, y, rampC(STEEL, clamp(v, 0, 1), x, y));
        } else if (f > 0.65) {
          const v = 0.66 - (f - 0.65) * 2.2 - (x > 110 ? 0.1 : 0);
          pset(x, y, rampC(NAVY, clamp(v, 0, 1), x, y));
        } else {
          // Curved cylindrical upper white hull shading
          let v = 0.96 - Math.pow(f / 0.65, 1.45) * 0.56;
          if (x < 56) v -= (56 - x) * 0.01;
          if (f < 0.14) v = 1.0;
          // Fine aerospace panel seams
          if ((x === 58 || x === 99 || x === 120) && y > yT + 2 && f < 0.72) v -= 0.24;
          if ((x === 59 || x === 100 || x === 121) && y > yT + 2 && f < 0.72) v += 0.08;
          pset(x, y, rampC(WHITE, clamp(v, 0, 1), x, y, 0.35));
        }
      }
    }
    // Recessed dorsal cargo bay hatch doors
    for (let x = 57; x <= 98; x++) {
      for (let y = 61; y <= 71; y++) {
        if (x === 57 || x === 98 || y === 71) {
          pset(x, y, y === 71 ? STEEL[2] : STEEL[1]);
        } else if (x === 77 || x === 78) {
          pset(x, y, OUT_D);
        } else {
          let v = 0.86 - (y - 61) * 0.045;
          if ((x === 67 || x === 88) && y > 62 && y < 70) v -= 0.2;
          pset(x, y, rampC(WHITE, clamp(v, 0, 1), x, y));
        }
      }
    }
    // Subtle red stripe border on forward nose collar
    for (let y = 78; y <= 92; y++) pset(133, y, RED[y < 84 ? 2 : 0]);
    // Sleek wrap-around armored cockpit windshield
    for (let x = 104; x <= 130; x++) {
      const yT = 63 + Math.floor((x - 104) * 0.48);
      const yB = 79;
      for (let y = yT; y <= yB; y++) {
        if (x === 130 && y < yT + 2) continue;
        if (x === 112 || x === 113 || x === 121) {
          pset(x, y, NAVY[0]);
          continue;
        }
        const f = (y - yT) / Math.max(1, yB - yT);
        let gv = 0.26 + (1 - f) * 0.36;
        if (x >= 107 && x <= 119 && y >= yT + 1 && y <= yT + 4) gv += 0.34;
        if (x >= 109 && x <= 111 && y === yT + 2) gv = 1.0;
        pset(x, y, rampC(GLASS, clamp(gv, 0, 1), x, y));
      }
    }
    // Tiny cockpit side porthole
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 3) continue;
        pset(99 + dx, 76 + dy, dx < 0 && dy < 0 ? GLASS[4] : GLASS[1]);
      }
    }
    commit();

    // Near short swept delta wing angled down-forward (3/4 oblique)
    for (let y = 89; y <= 117; y++) {
      const k = (y - 89) / 28;
      const xL = Math.round(37 + k * 6);
      const xR = Math.round(108 - k * 33);
      for (let x = xL; x <= xR; x++) {
        const rx = (x - xL) / Math.max(1, xR - xL);
        if (y >= 111 || rx > 0.85) {
          // Dark navy thermal leading edge & wingtip
          const v = 0.65 - k * 0.25 - (rx > 0.92 ? 0.25 : 0);
          pset(x, y, rampC(NAVY, clamp(v, 0, 1), x, y));
        } else {
          let v = 0.92 - k * 0.34 - (1 - rx) * 0.14;
          if (y === 103 && rx > 0.12 && rx < 0.82) v -= 0.22;
          if ((x === 58 || x === 78) && y > 92 && y < 109) v -= 0.18;
          pset(x, y, rampC(WHITE, clamp(v, 0, 1), x, y, 0.35));
        }
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.5);
    data.fill(0);

    // Twin flickering cyan rear thruster plumes (no outline)
    const f1 = 15 + ((t % 4) < 2 ? 7 : 0) + ((t & 1) * 3);
    const f2 = 13 + (((t + 2) % 4) < 2 ? 7 : 0) + (((t + 1) & 1) * 2);
    for (const [ny, fl] of [[74 + bob, f1], [90 + bob, f2]]) {
      for (let j = 0; j < fl; j++) {
        const x = 31 - j;
        if (x < 6) break;
        const frac = j / fl;
        const hw = Math.max(0.8, 5.2 * (1 - frac * 0.86));
        for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
          const y = ny + dy;
          const ad = Math.abs(dy) / hw;
          if (ad > 1) continue;
          const heat = (1 - frac * 0.82) * (1 - ad * ad * 0.72);
          if (heat < 0.32 && bayer(x, y) > heat * 2.5) continue;
          data[y * S + x] = rampC(CYAN, clamp(heat * 1.15, 0, 1), x, y, 0.5);
        }
      }
    }

    // Copy bobbed shuttle body
    for (let y = 0; y < S; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 0; x < S; x++) {
        const col = baseCol[sRow + x];
        if (col) data[dRow + x] = col;
      }
    }

    // Tail tip red beacon
    const tipOn = (t % 12) < 6;
    const tx = 41, ty = 27 + bob;
    for (let oy = -3; oy <= 3; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = Math.hypot(ox, oy);
        if (tipOn) {
          if (d <= 1.4) data[(ty + oy) * S + tx + ox] = hex("#ffffff");
          else if (d <= 2.3) data[(ty + oy) * S + tx + ox] = RED[2];
          else if (d <= 3.3 && bayer(tx + ox, ty + oy) < 0.4) data[(ty + oy) * S + tx + ox] = RED[1];
        } else if (d <= 1.5) {
          data[(ty + oy) * S + tx + ox] = RED[0];
        }
      }
    }

    // Cargo bay alternating green latches
    const g1 = (t % 16) < 8;
    for (const [lx, on] of [[66, g1], [89, !g1]]) {
      const ly = 66 + bob;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          data[(ly + dy) * S + lx + dx] = on ? (dx === 0 && dy === 0 ? GREEN[2] : GREEN[1]) : STEEL[2];
        }
      }
    }

    // Sequential side navigation lights running left to right
    const seq = Math.floor(t / 4) % 4;
    const lamps = [55, 72, 89, 106];
    lamps.forEach((lx, idx) => {
      const ly = 83 + bob;
      const on = idx === seq;
      const trail = idx === ((seq + 3) % 4);
      const pal = idx === 3 ? CYAN : AMBER;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 1) continue;
          const col = on ? (Math.abs(dx) <= 1 && dy === 0 ? pal[pal.length - 1] : pal[pal.length - 2]) : trail ? pal[1] : STEEL[1];
          data[(ly + dy) * S + lx + dx] = col;
        }
      }
    });

    // Wingtip cyan marker beacon
    const wtOn = (t % 12) < 6;
    const wx = 72, wy = 115 + bob;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.2) continue;
        if (wtOn) data[(wy + dy) * S + wx + dx] = d < 1.1 ? CYAN[4] : CYAN[2];
        else if (d < 1.4) data[(wy + dy) * S + wx + dx] = NAVY[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orbital_shuttle_hi;
},
function(){
const asteroid_miner_ship_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const YEL = ["#5c350a","#8c520d","#bd7614","#e39c1e","#f8c238","#ffdf66","#fff5b8"].map(hex);
  const GRAY = ["#1d222e","#343b4b","#4f586c","#6f7b92","#93a0b8","#bcc8db","#e4ecf7"].map(hex);
  const DRILL = ["#2e3545","#4c566b","#707d96","#98a6be","#c4d0e2","#e7eef8","#ffffff"].map(hex);
  const GLASS = ["#0c1d30","#15385a","#256594","#4aa4dc","#8edcff","#e2f8ff"].map(hex);
  const AMBER = ["#8c3d0e","#d96e1c","#ffa834","#ffe07a","#fffad0"].map(hex);
  const CYAN = ["#1070c2","#2ea8f0","#76dcff","#cdf4ff","#ffffff"].map(hex);
  const OUT_D = hex("#181524");
  const OUT_Y = hex("#38200c");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }

  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
    bufTag[y * S + x] = 8;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = partTag[i];
        } else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) {
            bufCol[i] = n === 2 ? OUT_Y : OUT_D;
            bufTag[i] = 9;
          }
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function capsule(x0, y0, x1, y1, r, ramp, tag = 1, boost = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        const d = Math.hypot(x - px, y - py);
        if (d <= r) {
          const ny = (y - py) / r, nx = (x - px) / r;
          const v = clamp(0.56 - ny * 0.34 - nx * 0.14 + boost, 0, 1);
          pset(x, y, rampC(ramp, v, x, y), tag);
        }
      }
    }
  }

  function disc(cx, cy, r, ramp, tag = 1) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const v = clamp(0.62 - (dx / r) * 0.25 - (dy / r) * 0.35, 0, 1);
        pset(cx + dx, cy + dy, rampC(ramp, v, cx + dx, cy + dy), tag);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.8);
    const armShift = Math.round(Math.sin(phase * 2) * 3.0);
    const spin = (t / 6) % 1;
    const lightOn = (t % 8) < 4;

    bufCol.fill(0);
    bufTag.fill(0);
    partCol.fill(0);
    partTag.fill(0);

    const oy = bob;

    // Rear engine ion plume (left side, soft dither, no outline)
    const fLen = 14 + ((t % 4) < 2 ? 6 : 0) + (t & 1) * 2;
    for (let j = 0; j < fLen; j++) {
      const x = 28 - j;
      if (x < 6) break;
      const frac = j / fLen;
      const hw = Math.max(1, 7.5 * (1 - frac * 0.85));
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const y = 80 + oy + dy;
        const ad = Math.abs(dy) / hw;
        if (ad > 1) continue;
        const heat = (1 - frac * 0.82) * (1 - ad * ad * 0.72);
        if (heat < 0.3 && bayer(x, y) > heat * 2.5) continue;
        gset(x, y, rampC(CYAN, clamp(heat * 1.15, 0, 1), x, y, 0.5));
      }
    }

    // Far articulated work arm (upper)
    const ua1x = 80, ua1y = 62 + oy;
    const ua2x = 104, ua2y = 40 + oy + armShift;
    const ua3x = 128, ua3y = 48 + oy + armShift;
    capsule(ua1x, ua1y, ua2x, ua2y, 4.5, GRAY, 1, -0.06);
    capsule(ua1x, ua1y - 2, ua2x, ua2y - 2, 1.8, YEL, 2, -0.04);
    capsule(ua2x, ua2y, ua3x, ua3y, 4.0, GRAY, 1, -0.04);
    disc(ua2x, ua2y, 5.2, GRAY, 1);
    disc(ua2x, ua2y, 2.2, YEL, 2);
    // Upper pincer jaws
    capsule(ua3x, ua3y - 2, ua3x + 8, ua3y - 8, 2.1, DRILL, 1, 0.1);
    capsule(ua3x + 8, ua3y - 8, ua3x + 12, ua3y - 3, 1.8, DRILL, 1, 0.15);
    capsule(ua3x, ua3y + 2, ua3x + 8, ua3y + 7, 2.0, GRAY, 1, -0.05);
    capsule(ua3x + 8, ua3y + 7, ua3x + 11, ua3y + 3, 1.7, GRAY, 1, -0.08);
    commit();

    // Rear engine blocks (heavy gunmetal)
    for (let y = 63; y <= 97; y++) {
      for (let x = 29; x <= 46; x++) {
        const fy = (y - 63) / 34;
        let v = 0.72 - fy * 0.48 - (x - 29) * 0.012;
        if (y === 79 || y === 80) { pset(x, y + oy, GRAY[0], 1); continue; }
        if (x === 34) v -= 0.18;
        if (y === 68 || y === 92) v += 0.1;
        pset(x, y + oy, rampC(GRAY, clamp(v, 0, 1), x, y), 1);
      }
    }
    commit();

    // Spinning helical silver conical drill nose (right side)
    for (let x = 104; x <= 146; x++) {
      const frac = (x - 104) / 42;
      const hw = Math.max(0.6, 17.5 * (1 - frac * 0.94));
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const ny = dy / hw;
        const helix = ((x * 0.115 + dy * 0.145 - spin * 1.85) % 1 + 1) % 1;
        const groove = helix < 0.28 ? -0.34 : helix < 0.42 ? 0.18 : (helix > 0.85 ? 0.22 : 0.02);
        let v = 0.62 - ny * 0.34 + groove;
        if (ny < -0.55 && frac < 0.82) v += 0.18;
        if (helix < 0.12) v = 0.14;
        pset(x, 80 + oy + dy, rampC(DRILL, clamp(v, 0, 1), x, 80 + dy, 0.35), 1);
      }
    }
    // Drill mounting collar ring with bolts
    for (let y = 61; y <= 99; y++) {
      for (let x = 100; x <= 106; x++) {
        const fy = (y - 61) / 38;
        let v = 0.78 - fy * 0.56;
        if (x === 103) v -= 0.18;
        if (y % 6 === 0 && x === 101) v = 0.12;
        pset(x, y + oy, rampC(GRAY, clamp(v, 0, 1), x, y), 1);
      }
    }
    commit();

    // Main boxy industrial yellow & gray mining hull
    for (let y = 55; y <= 102; y++) {
      const xL = y < 61 || y > 96 ? 45 : 41;
      const xR = y < 61 || y > 96 ? 97 : 101;
      for (let x = xL; x <= xR; x++) {
        const fy = (y - 55) / 47;
        // Rear steel ore cargo bay panel
        if (x >= 45 && x <= 71 && y >= 63 && y <= 92) {
          if (x === 45 || x === 71 || y === 63 || y === 92) {
            pset(x, y + oy, GRAY[0], 1);
          } else {
            let v = 0.70 - ((y - 63) / 29) * 0.40;
            if (y === 77 || y === 78) v = 0.22;
            if ((x === 48 || x === 68) && (y === 66 || y === 89)) v = 0.12;
            if (x === 46 || y === 64) v = 0.88;
            pset(x, y + oy, rampC(GRAY, clamp(v, 0, 1), x, y), 1);
          }
          continue;
        }
        // Diagonal black/yellow hazard stripe skirt along bottom right
        if (y >= 91 && y <= 96 && x >= 74 && x <= 97) {
          const stripe = ((x + y) % 10) < 5;
          pset(x, y + oy, stripe ? YEL[4] : GRAY[0], 2);
          continue;
        }
        // Industrial yellow armored shell
        let v = 0.88 - fy * 0.56;
        if (x < 68 && y < 62) v += 0.12;
        if (x === xL + 1 && y > 62) v += 0.08;
        if (y >= 97) v -= 0.18;
        if (x === 73 && y > 57 && y < 99) v -= 0.28;
        if ((x === 77 || x === 95) && (y === 61 || y === 86)) v = 0.15;
        pset(x, y + oy, rampC(YEL, clamp(v, 0, 1), x, y, 0.35), 2);
      }
    }
    // Armored cockpit viewport (upper right hull)
    for (let y = 63; y <= 76; y++) {
      const xR = Math.min(96, 94 + (y > 67 ? 2 : 0));
      for (let x = 76; x <= xR; x++) {
        if (x === 96 && y === 63) continue;
        if (x === 76 || x === xR || y === 63 || y === 76) {
          pset(x, y + oy, GRAY[0], 1);
        } else {
          const f = (y - 63) / 13;
          let gv = 0.28 + (1 - f) * 0.38;
          if (y <= 67 && x <= 88) gv += 0.28;
          if (x === 80 && y === 66) gv = 1.0;
          if (x === 85) gv = 0.15;
          pset(x, y + oy, rampC(GLASS, clamp(gv, 0, 1), x, y), 1);
        }
      }
    }
    // Top roof work beacon housing & blinking amber dome
    for (let x = 64; x <= 77; x++) {
      pset(x, 53 + oy, GRAY[4], 1);
      pset(x, 54 + oy, GRAY[2], 1);
    }
    for (let dy = -5; dy <= -1; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 4, (dy + 1) / 4.2) <= 1) {
          const v = lightOn ? 0.92 - Math.hypot(dx, dy + 2) * 0.12 : 0.38 - dy * 0.05;
          pset(70 + dx, 53 + oy + dy, rampC(AMBER, clamp(v, 0, 1), 70 + dx, 53 + dy), 2);
        }
      }
    }
    // Front lower headlight bezel
    for (let dy = 0; dy <= 4; dy++) {
      pset(100, 82 + oy + dy, lightOn ? AMBER[3] : AMBER[1], 2);
      pset(99, 82 + oy + dy, lightOn ? AMBER[4] : AMBER[2], 2);
    }
    commit();

    // Near articulated hydraulic work arm (lower foreground)
    const la1x = 76, la1y = 95 + oy;
    const la2x = 99, la2y = 117 + oy - armShift;
    const la3x = 127, la3y = 110 + oy - armShift;
    // Hydraulic cylinder piston underneath shoulder
    capsule(la1x - 4, la1y + 5, la2x - 6, la2y + 3, 1.5, DRILL, 1, 0.15);
    capsule(la1x, la1y, la2x, la2y, 5.2, YEL, 2, 0.06);
    capsule(la2x, la2y, la3x, la3y, 4.6, YEL, 2, 0.04);
    capsule(la2x + 3, la2y - 4, la3x - 2, la3y - 4, 1.4, DRILL, 1, 0.18);
    disc(la1x, la1y, 5.5, GRAY, 1);
    disc(la1x, la1y, 2.2, DRILL, 1);
    disc(la2x, la2y, 6.2, GRAY, 1);
    disc(la2x, la2y, 2.8, YEL, 2);
    // Lower pincer jaws
    capsule(la3x, la3y - 2, la3x + 9, la3y - 8, 2.3, DRILL, 1, 0.14);
    capsule(la3x + 9, la3y - 8, la3x + 13, la3y - 3, 1.9, DRILL, 1, 0.18);
    capsule(la3x, la3y + 2, la3x + 9, la3y + 7, 2.2, GRAY, 1, -0.02);
    capsule(la3x + 9, la3y + 7, la3x + 12, la3y + 2, 1.8, GRAY, 1, -0.05);
    commit();

    // Copy to ImageData
    data.set(bufCol);

    // Spinning drill spark glint & roof beacon halo
    if (t % 6 === 0 || t % 6 === 3) {
      const sx = 148, sy = 76 + oy;
      for (let d = -3; d <= 3; d++) {
        data[sy * S + sx + d] = d === 0 ? hex("#ffffff") : AMBER[3];
        data[(sy + d) * S + sx] = d === 0 ? hex("#ffffff") : AMBER[3];
      }
    }
    if (lightOn) {
      const lx = 70, ly = 50 + oy;
      for (let oy2 = -6; oy2 <= 2; oy2++) {
        for (let ox2 = -7; ox2 <= 7; ox2++) {
          const d = Math.hypot(ox2, oy2);
          if (d > 3.5 && d <= 6.8 && bayer(lx + ox2, ly + oy2) < 0.55 - d * 0.06) {
            const idx = (ly + oy2) * S + lx + ox2;
            if (!data[idx]) data[idx] = AMBER[3];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return asteroid_miner_ship_hi;
},
function(){
const solar_sail_craft_hi = (() => {
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const GOLD = ["#4f2b0d","#7d4610","#a86614","#cf8a1d","#ebaf2e","#fad052","#ffe88c","#fffad4"].map(hex);
  const SILVER = ["#252c3e","#424d66","#657390","#8f9fb8","#b9c7db","#dce5f2","#ffffff"].map(hex);
  const CYAN = ["#1068b8","#229ce6","#64d6ff","#cbf4ff","#ffffff"].map(hex);
  const OUT_G = hex("#321a0c");
  const OUT_S = hex("#18162a");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = partTag[i];
        } else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) {
            bufCol[i] = n === 1 ? OUT_G : OUT_S;
            bufTag[i] = 9;
          }
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function capsule(x0, y0, x1, y1, r, ramp, tag = 2) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        const d = Math.hypot(x - px, y - py);
        if (d <= r) {
          const ny = (y - py) / (r || 1), nx = (x - px) / (r || 1);
          const v = clamp(0.62 - ny * 0.36 - nx * 0.14, 0, 1);
          pset(x, y, rampC(ramp, v, x, y), tag);
        }
      }
    }
  }

  function fillTri(x0, y0, x1, y1, x2, y2, shadeFn, tag = 1) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1, x2)));
    const maxX = Math.min(S - 5, Math.ceil(Math.max(x0, x1, x2)));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1, y2)));
    const maxY = Math.min(S - 5, Math.ceil(Math.max(y0, y1, y2)));
    const denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / denom;
        const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / denom;
        const g = 1 - a - b;
        if (a >= -0.008 && b >= -0.008 && g >= -0.008) {
          pset(x, y, shadeFn(x, y, a, b, g), tag);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tilt = Math.sin(phase) * 0.08;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const wavePos = ((t / N) * 2.0) % 1.0;
    const eyeBright = (t % 18) < 9;

    const ox = 72, oy = 82;
    function rot(lx, ly) {
      return [ox + lx * cosA - ly * sinA, oy + lx * sinA + ly * cosA];
    }

    bufCol.fill(0);
    bufTag.fill(0);
    partCol.fill(0);
    partTag.fill(0);

    // Grand diamond solar sail corners (3/4 oblique facing right)
    const [tx, ty] = rot(-6, -63);
    const [bx, by] = rot(3, 63);
    const [lx, ly] = rot(-56, 2);
    const [rx, ry] = rot(36, -5);
    const [mx, my] = rot(-4, 0);

    function sailShader(baseV, ribDir) {
      return (x, y, a, b, g) => {
        // Local coordinates back-rotated so crinkle & panel grid stick rigidly to foil!
        const dx = x - ox, dy = y - oy;
        const u = dx * cosA + dy * sinA;
        const v = -dx * sinA + dy * cosA;
        const grain = snoise(u * 0.16 + 3.2, v * 0.16 - 1.4);
        const micro = snoise(u * 0.42, v * 0.42);
        let val = baseV + (grain - 0.5) * 0.16 + (micro - 0.5) * 0.06;
        // Thin-film tension pleats radiating subtly from center hub
        const ang = Math.atan2(v, u + 4);
        val += Math.sin(ang * 14 + ribDir) * 0.04;
        // Panel seam grid across Kapton sheets
        const gu = Math.abs(((u + 60) % 14) - 7);
        const gv = Math.abs(((v + 70) % 14) - 7);
        if (gu < 0.55 || gv < 0.55) val -= 0.18;
        else if (gu < 1.3 || gv < 1.3) val += 0.06;
        // Shimmering diagonal light ripple band sweeping across twice per loop
        const diag = u + v * 0.85;
        const rPos = -90 + wavePos * 200;
        const dist = Math.abs(diag - rPos);
        if (dist < 4.5) val += 0.45 * (1 - dist / 4.5);
        else if (dist < 13) val += 0.18 * (1 - (dist - 4.5) / 8.5);
        return rampC(GOLD, clamp(val, 0, 1), x, y, 0.45);
      };
    }

    // 4 faceted sail quadrants (lit top-left/top-right, shaded bottom quadrants)
    fillTri(mx, my, tx, ty, lx, ly, sailShader(0.62, 0.4), 1);
    fillTri(mx, my, tx, ty, rx, ry, sailShader(0.76, 1.2), 1);
    fillTri(mx, my, lx, ly, bx, by, sailShader(0.45, 2.0), 1);
    fillTri(mx, my, bx, by, rx, ry, sailShader(0.32, 2.8), 1);

    // Metallic cross-spar structural booms radiating to corners
    capsule(mx, my, tx, ty, 2.3, SILVER, 2);
    capsule(mx, my, bx, by, 2.1, SILVER, 2);
    capsule(mx, my, lx, ly, 2.1, SILVER, 2);
    capsule(mx, my, rx, ry, 2.2, SILVER, 2);
    // Secondary diagonal tension wires
    for (const [cx2, cy2] of [[tx * 0.5 + lx * 0.5, ty * 0.5 + ly * 0.5], [bx * 0.5 + rx * 0.5, by * 0.5 + ry * 0.5]]) {
      capsule(mx, my, cx2, cy2, 0.8, GOLD, 1);
    }
    commit();

    // Slender right-facing silver probe boom & stabilizer fins
    const [p0x, p0y] = rot(-34, 0);
    const [p1x, p1y] = rot(68, 0);
    const [rf1x, rf1y] = rot(-46, -13);
    const [rf2x, rf2y] = rot(-46, 13);
    capsule(p0x, p0y, rf1x, rf1y, 1.6, SILVER, 2);
    capsule(p0x, p0y, rf2x, rf2y, 1.6, SILVER, 2);
    capsule(p0x, p0y, p1x, p1y, 3.6, SILVER, 2);
    // Ring collar trusses along forward boom
    for (const bxOff of [14, 30, 46]) {
      const [rx0, ry0] = rot(bxOff, -4.5);
      const [rx1, ry1] = rot(bxOff, 4.5);
      capsule(rx0, ry0, rx1, ry1, 1.6, SILVER, 2);
    }
    // Central octagonal hub housing
    const [hx, hy] = rot(-2, 0);
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 13) continue;
        const v = 0.72 - (dx / 10) * 0.22 - (dy / 10) * 0.32;
        if (Math.hypot(dx, dy) < 3.6) pset(hx + dx, hy + dy, rampC(GOLD, 0.65 - dy * 0.08, hx + dx, hy + dy), 1);
        else pset(hx + dx, hy + dy, rampC(SILVER, clamp(v, 0, 1), hx + dx, hy + dy), 2);
      }
    }
    // Forward sensor pod & cyan optical eye
    const [nx, ny] = rot(66, 0);
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.2) continue;
        if (dx >= 1 && Math.abs(dy) <= 3.5 && Math.hypot(dx - 3.5, dy) < 3.6) {
          const ev = eyeBright ? 0.92 - Math.hypot(dx - 3.5, dy) * 0.16 : 0.42 - dy * 0.08;
          pset(nx + dx, ny + dy, rampC(CYAN, clamp(ev, 0, 1), nx + dx, ny + dy), 2);
        } else {
          const v = 0.76 - (dx / 8) * 0.22 - (dy / 8) * 0.34;
          pset(nx + dx, ny + dy, rampC(SILVER, clamp(v, 0, 1), nx + dx, ny + dy), 2);
        }
      }
    }
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_sail_craft_hi;
},
function(){
const space_cargo_tug_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const ORG = ["#5a1f0c","#8e3512","#c25219","#e67724","#f9a23c","#ffcc72","#fff0be"].map(hex);
  const STEEL = ["#1e2536","#354059","#505f7d","#7283a2","#98a9c4","#c2cfe2","#e8eff9"].map(hex);
  const GLASS = ["#0a1628","#14345c","#2466a2","#4baee8","#96e2ff","#e8fbff"].map(hex);
  const CYAN = ["#106ec2","#28a4f0","#74dcff","#ccf4ff","#ffffff"].map(hex);
  const GREEN = ["#17482c","#298249","#49d46f","#9effa8","#e8ffec"].map(hex);
  const OUT_D = hex("#161428");
  const OUT_O = hex("#38180e");

  const baseCol = new Uint32Array(S * S);
  const baseTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufSet(i, partCol[i], partTag[i]);
        } else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) bufSet(i, n === 2 ? OUT_O : OUT_D, 9);
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function bufSet(i, c, tag) { baseCol[i] = c; baseTag[i] = tag; }

  function drawHexPod(cx, cy) {
    for (let dy = -20; dy <= 20; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 9 ? 12.2 : Math.max(4, 12.2 - (ad - 9) * 0.72);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw, ny = dy / 20;
        let v = 0.74 - ny * 0.44 - nx * 0.22;
        // Ribbed industrial steel collar rings
        if (ad >= 9 && ad <= 11) {
          v = ad === 10 ? 0.22 : 0.85 - nx * 0.18;
        }
        // Top/bottom bevel caps
        if (ad >= 18) v -= 0.14;
        // Recessed horizontal dark seam slot
        if (ad === 5 && Math.abs(dx) <= hw - 3) v = 0.12;
        // Corner rivets
        if ((ad === 13 || ad === 7) && Math.abs(dx) === Math.floor(hw - 2)) v = 0.1;
        // Small orange cargo stripe accents
        if (dy >= -14 && dy <= -12 && dx >= -7 && dx <= -2) {
          pset(cx + dx, cy + dy, rampC(ORG, clamp(0.75 - nx * 0.2, 0, 1), cx + dx, cy + dy), 1);
          continue;
        }
        if (dy >= 12 && dy <= 14 && dx >= 2 && dx <= 7) {
          pset(cx + dx, cy + dy, rampC(ORG, clamp(0.45 - nx * 0.15, 0, 1), cx + dx, cy + dy), 1);
          continue;
        }
        pset(cx + dx, cy + dy, rampC(STEEL, clamp(v, 0, 1), cx + dx, cy + dy), 1);
      }
    }
  }

  function build() {
    const cy = 82;
    // Central heavy steel coupling spine beam & truss struts
    for (let x = 28; x <= 118; x++) {
      for (let y = cy - 6; y <= cy + 6; y++) {
        const fy = (y - (cy - 6)) / 12;
        let v = 0.80 - fy * 0.62;
        if (Math.abs(y - cy) <= 2 && ((x + y) % 8) < 2) v = 0.18;
        pset(x, y, rampC(STEEL, clamp(v, 0, 1), x, y), 1);
      }
    }
    // Rear engine thruster bell housing
    for (let dy = -12; dy <= 12; dy++) {
      const ad = Math.abs(dy);
      for (let x = 25; x <= 37; x++) {
        const u = (x - 25) / 12;
        let v = 0.72 - (dy / 12) * 0.42 - u * 0.15;
        if (x === 28 || x === 32) v -= 0.22;
        if (x <= 26) pset(x, cy + dy, ad < 9 ? CYAN[2] : STEEL[1], 1);
        else pset(x, cy + dy, rampC(STEEL, clamp(v, 0, 1), x, cy + dy), 1);
      }
    }
    commit();

    // Three linked hexagonal steel cargo pods
    for (const px of [49, 78, 107]) drawHexPod(px, cy);
    commit();

    // Right-facing orange command tug unit
    for (let y = 55; y <= 109; y++) {
      const k = Math.abs(y - cy) / 27;
      const xL = y < 63 || y > 101 ? 123 : 118;
      const xR = Math.round(150 - Math.pow(k, 2.3) * 8);
      for (let x = xL; x <= xR; x++) {
        const fy = (y - 55) / 54;
        // White-gray armored side stripe
        if (y >= 91 && y <= 96) {
          const sv = 0.84 - (y - 91) * 0.08 - (x === xL ? 0.3 : 0);
          pset(x, y, rampC(STEEL, clamp(sv, 0, 1), x, y), 2);
          continue;
        }
        let v = 0.90 - fy * 0.58;
        if (x >= xR - 4 && y > cy - 4) v -= 0.18;
        if (x === 128 && y > 60 && y < 104) v -= 0.24;
        if (x === 129 && y > 60 && y < 104) v += 0.08;
        // Bottom recessed panel vents
        if (y >= 100 && y <= 104 && x >= 126 && x <= 140 && (x % 4 < 2)) v = 0.16;
        pset(x, y, rampC(ORG, clamp(v, 0, 1), x, y, 0.36), 2);
      }
    }
    // Curved cyan forward cockpit canopy with sharp reflection
    for (let y = 64; y <= 83; y++) {
      for (let x = 131; x <= 146; x++) {
        if (x === 146 && (y < 67 || y > 80)) continue;
        if (x === 145 && (y === 64 || y === 83)) continue;
        if (x === 131 || x === 146 || y === 64 || y === 83) {
          pset(x, y, STEEL[0], 2);
        } else {
          const fy = (y - 64) / 19;
          let gv = 0.24 + (1 - fy) * 0.38;
          if (y <= 70 && x <= 141) gv += 0.32;
          if (x === 134 && y >= 67 && y <= 70) gv = 1.0;
          if (x === 139) gv = 0.14;
          pset(x, y, rampC(GLASS, clamp(gv, 0, 1), x, y), 2);
        }
      }
    }
    // Maneuvering RCS stub pods top & bottom
    for (const [rx, ry] of [[124, 52], [131, 52], [124, 111], [131, 111]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          pset(rx + dx, ry + dy, rampC(STEEL, 0.62 - dy * 0.12 - dx * 0.08, rx + dx, ry + dy), 1);
        }
      }
    }
    // Small roof antenna mast
    for (let y = 47; y <= 55; y++) pset(127, y, STEEL[y < 51 ? 5 : 3], 1);
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.5);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    data.fill(0);

    // Pulsing blue rear propulsion flame (no outline)
    const fl = 12 + Math.round(pulse * 8);
    for (let j = 0; j < fl; j++) {
      const x = 25 - j;
      if (x < 4) break;
      const frac = j / Math.max(1, fl - 1);
      const hw = Math.max(1.2, 8.8 * (1 - frac * 0.82));
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const y = 82 + bob + dy;
        const ad = Math.abs(dy) / hw;
        if (ad > 1) continue;
        const heat = (1 - frac * 0.8) * (1 - ad * ad * 0.72);
        if (heat < 0.3 && bayer(x, y) > heat * 2.6) continue;
        data[y * S + x] = rampC(CYAN, clamp(heat * 1.15, 0, 1), x, y, 0.5);
      }
    }

    // Copy bobbed ship
    for (let y = 0; y < S; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 0; x < S; x++) {
        const col = baseCol[sRow + x];
        if (col) data[dRow + x] = col;
      }
    }

    // Sequential pulsing green status lamps on the 3 hex cargo pods
    const seq = Math.floor(t / 4) % 3;
    [49, 78, 107].forEach((px, idx) => {
      const lit = idx === seq;
      const ly = 82 + bob;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx / 4, dy / 3);
          if (d > 1.05) continue;
          if (Math.abs(dx) === 4 || Math.abs(dy) === 3) {
            data[(ly + dy) * S + px + dx] = STEEL[0];
          } else {
            const v = lit ? 0.95 - d * 0.35 : 0.25 - d * 0.1;
            data[(ly + dy) * S + px + dx] = rampC(GREEN, clamp(v, 0, 1), px + dx, ly + dy);
          }
        }
      }
    });

    // Top antenna tip blinking beacon
    const tipOn = (t % 12) < 6;
    const ty = 46 + bob;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.2) continue;
        data[(ty + dy) * S + 127 + dx] = tipOn ? (d < 1.1 ? GREEN[4] : GREEN[2]) : GREEN[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return space_cargo_tug_hi;
},
function(){
const cyber_delivery_van_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.42) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const BODY = ["#151828","#22283d","#333c58","#485478","#64749c","#8c9ec4","#bdcbe6"].map(hex);
  const GLASS = ["#0a1222","#12243f","#1e466e","#3a82b4","#7ed8ff","#e0f8ff"].map(hex);
  const CYAN = ["#0e5494","#1898de","#4ee2ff","#bdf7ff","#ffffff"].map(hex);
  const PINK = ["#6c1646","#b82674","#f24ca8","#ff9ed6","#ffe4f4"].map(hex);
  const BLUE = ["#0d3e94","#1c78e0","#5abaff","#c4eeff","#ffffff"].map(hex);
  const WARM = ["#966018","#f0b83e","#fff0a8","#ffffff"].map(hex);
  const OUT_D = hex("#100e1c");
  const OUT_M = hex("#262b46");

  const baseCol = new Uint32Array(S * S);
  const baseTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          baseCol[i] = partCol[i];
          baseTag[i] = partTag[i];
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          const topLit = !partCol[i - S] && partCol[i + S] && y < 60;
          baseCol[i] = topLit ? OUT_M : OUT_D;
          baseTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Low aerodynamic roof fairing rack pod
    for (let y = 40; y <= 46; y++) {
      const taper = y < 43 ? (43 - y) * 3 : 0;
      for (let x = 36 + taper; x <= 108 - taper; x++) {
        const v = 0.80 - (y - 40) * 0.08 - (x > 84 ? 0.14 : 0);
        pset(x, y, rampC(BODY, clamp(v, 0, 1), x, y));
      }
    }
    commit();

    // Main angular wheelless cyber delivery van body (right-facing)
    for (let y = 46; y <= 106; y++) {
      let xL = 18, xR = 144;
      if (y < 51) { xL = 24 - (y - 46); xR = 124 + (y - 46) * 1.4; }
      else if (y < 74) { xR = 131 + (y - 51) * 0.56; }
      else if (y > 99) { xL = 18 + (y - 99) * 1.2; xR = 144 - (y - 99) * 1.2; }
      xL = Math.round(xL); xR = Math.round(xR);
      for (let x = xL; x <= xR; x++) {
        const fy = (y - 46) / 60;
        let v = 0.72 - fy * 0.52;
        if (y <= 50) v += 0.22;
        else if (y <= 54) v += 0.10;
        else if (y >= 96) v -= 0.16;
        if (x <= xL + 4) v -= 0.18;
        if (x >= xR - 4 && y > 74) v += 0.12;
        // Subtle bevel angle along side body crease
        if (y === 80) v += 0.18;
        if (y === 81) v -= 0.18;
        // Vertical sliding cargo door & seam grooves
        if ((x === 46 || x === 103) && y > 50 && y < 100) v = 0.08;
        if ((x === 47 || x === 104) && y > 50 && y < 100) v += 0.12;
        // Small louvered vent slats near rear lower corner
        if (x >= 26 && x <= 39 && y >= 62 && y <= 76 && (y % 4 === 0)) v = 0.08;
        pset(x, y, rampC(BODY, clamp(v, 0, 1), x, y, 0.36));
      }
    }

    // Sleek angled panoramic cockpit windshield
    for (let y = 52; y <= 74; y++) {
      const xL = 112;
      const xR = Math.min(139, 123 + Math.floor((y - 51) * 0.72));
      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR || y === 52 || y === 74) {
          pset(x, y, BODY[0]);
        } else {
          const f = (y - 52) / 22;
          let gv = 0.24 + (1 - f) * 0.34;
          if (y <= 60 && x >= 117 && x <= 128) gv += 0.36;
          if (x === 120 && y >= 55 && y <= 58) gv = 1.0;
          if (x === 129) gv = 0.12;
          pset(x, y, rampC(GLASS, clamp(gv, 0, 1), x, y));
        }
      }
    }

    // Side status monitor dark housing bezel (no text)
    for (let y = 57; y <= 78; y++) {
      for (let x = 32; x <= 93; x++) {
        if (y === 57 || y === 78 || x === 32 || x === 93) {
          pset(x, y, y === 57 || x === 32 ? BODY[0] : BODY[4]);
        } else {
          pset(x, y, GLASS[0]);
        }
      }
    }

    // Tail vertical pink LED brake bar (left) & front warm/cyan headlights (right)
    for (let y = 64; y <= 81; y++) {
      pset(18, y, y >= 69 && y <= 75 ? PINK[3] : PINK[2]);
      pset(19, y, PINK[1]);
    }
    for (let y = 79; y <= 84; y++) {
      for (let x = 138; x <= 144; x++) {
        pset(x, y, x >= 142 && y <= 81 ? WARM[3] : x >= 140 ? WARM[2] : WARM[1]);
      }
    }

    // Recessed underside levitation thruster pads
    for (const px of [30, 108]) {
      for (let x = px; x <= px + 26; x++) {
        const inner = x > px + 2 && x < px + 24;
        pset(x, 106, BODY[1]);
        pset(x, 107, inner ? BLUE[2] : BODY[0]);
        pset(x, 108, inner ? BLUE[3] : BODY[1]);
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase * 2) * 2.8);
    const pulse = Math.sin(phase * 2 + 0.5) * 0.5 + 0.5;
    data.fill(0);

    // Blue pulsing hover jets underneath body (no outline)
    const jetLen = 11 + Math.round(pulse * 8);
    for (const jx of [43, 121]) {
      for (let j = 0; j < jetLen; j++) {
        const y = 109 + bob + j;
        if (y >= S - 3) break;
        const frac = j / Math.max(1, jetLen - 1);
        const hw = Math.max(2, 11.5 * (1 - frac * 0.72));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const x = jx + dx;
          const ad = Math.abs(dx) / hw;
          if (ad > 1) continue;
          const heat = (1 - frac * 0.82) * (1 - ad * ad * 0.72);
          if (heat < 0.3 && bayer(x, y) > heat * 2.6) continue;
          data[y * S + x] = rampC(BLUE, clamp(heat * 1.15, 0, 1), x, y, 0.5);
        }
      }
    }

    // Copy bobbed van chassis
    for (let y = 0; y < S; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 0; x < S; x++) {
        const col = baseCol[sRow + x];
        if (col) data[dRow + x] = col;
      }
    }

    // Animated cyan & pink neon accent bands racing horizontally along flank
    const flow = t * 3;
    for (let x = 20; x <= 141; x++) {
      const cHot = ((x + flow) % 24) < 7;
      const pHot = ((x - flow + 240) % 26) < 7;
      for (let dy = 0; dy < 4; dy++) {
        const yc = 84 + bob + dy;
        data[yc * S + x] = dy === 0 ? (cHot ? CYAN[4] : CYAN[2]) : dy <= 2 ? (cHot ? CYAN[3] : CYAN[2]) : CYAN[1];
        const yp = 91 + bob + dy;
        data[yp * S + x] = dy === 0 ? (pHot ? PINK[4] : PINK[2]) : dy <= 2 ? (pHot ? PINK[3] : PINK[2]) : PINK[1];
      }
    }

    // Abstract glowing equalizer bars on side monitor (no text)
    for (let b = 0; b < 7; b++) {
      const bx = 36 + b * 8;
      const bh = 3 + Math.round((Math.sin(phase * 2 + b * 0.95) * 0.5 + 0.5) * 12);
      for (let j = 0; j < bh; j++) {
        const y = 75 + bob - j;
        const pal = j >= 10 ? PINK : CYAN;
        const shade = j === bh - 1 ? 4 : j >= 6 ? 3 : 2;
        for (let dx = 0; dx < 5; dx++) {
          data[y * S + bx + dx] = dx === 0 || dx === 4 ? pal[1] : pal[shade];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_delivery_van_hi;
},
function(){
const neon_cyber_bike_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const OBS = ["#0f0f1d","#1a1d31","#2a2f4d","#424b72","#6876a4","#9aa9d0","#dbe4f8"].map(hex);
  const PINK = ["#6e1244","#be2276","#f74ca8","#ffa0d8","#ffe6f5","#ffffff"].map(hex);
  const CYAN = ["#0a5090","#1696dc","#4ce4ff","#b8f6ff","#e6fcff","#ffffff"].map(hex);
  const GLASS = ["#0d1122","#182848","#2c6496","#72d4ff","#e0faff"].map(hex);
  const OUT_D = hex("#0d0b18");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }

  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = 1;
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          bufCol[i] = OUT_D;
          bufTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function drawHublessWheel(cx, cy, rOut, rIn, pal, spinPhase) {
    for (let dy = -rOut; dy <= rOut; dy++) {
      for (let dx = -rOut; dx <= rOut; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut || d < rIn) continue;
        if (d >= rOut - 5.2) {
          // Matte dark sculpted tire rubber with subtle tread grooves
          const ang = Math.atan2(dy, dx);
          const tread = Math.sin((ang + spinPhase * 0.5) * 20) > 0.45 ? -0.06 : 0;
          const v = 0.24 - (dy / rOut) * 0.20 - (dx / rOut) * 0.08 + tread;
          pset(cx + dx, cy + dy, rampC(OBS, clamp(v, 0, 1), cx + dx, cy + dy));
        } else {
          // Rapidly spinning neon rim energy arcs
          const ang = Math.atan2(dy, dx);
          const wave = ((ang + spinPhase) % Math.PI + Math.PI) % Math.PI;
          const radial = 1 - Math.abs((d - (rIn + rOut - 5.2) * 0.5) / ((rOut - 5.2 - rIn) * 0.5));
          let v = 0.28 + radial * 0.24;
          if (wave < 0.72) v += 0.58 * (1 - wave / 0.72);
          else if (wave < 1.5) v += 0.22;
          pset(cx + dx, cy + dy, rampC(pal, clamp(v, 0, 1), cx + dx, cy + dy, 0.35));
        }
      }
    }
    // Crisp top arc specular rim
    for (let dx = -12; dx <= -2; dx++) {
      const topY = cy - Math.round(Math.sqrt(Math.max(0, rOut * rOut - dx * dx)));
      pset(cx + dx, topY + 1, OBS[4]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const oy = (t & 1) ? 0 : -2;
    const spin = (t / N) * Math.PI * 4;

    bufCol.fill(0);
    bufTag.fill(0);
    partCol.fill(0);
    partTag.fill(0);

    // Flowing neon streak ribbons racing backward beneath bike (no outline)
    const sShift = (t * 8) % 44;
    for (let x = 14; x <= 146; x++) {
      const k = (x + sShift) % 44;
      if (k < 21) {
        const pal = CYAN;
        const v = k < 6 ? 1.0 : k < 14 ? 0.65 : 0.32;
        gset(x, 118, rampC(pal, v, x, 118));
        if (k < 13) gset(x, 119, rampC(pal, v * 0.72, x, 119));
      } else if (k >= 25 && k < 40) {
        const pal = PINK;
        const kk = k - 25;
        const v = kk < 5 ? 1.0 : kk < 11 ? 0.65 : 0.32;
        gset(x, 121, rampC(pal, v, x, 121));
        if (kk < 9) gset(x, 122, rampC(pal, v * 0.72, x, 122));
      }
    }

    // Back hubless glowing pink wheel & front cyan wheel
    drawHublessWheel(39, 93 + oy, 26, 13.5, PINK, spin);
    drawHublessWheel(124, 93 + oy, 26, 13.5, CYAN, spin + 0.85);
    commit();

    // Low sleek futuristic obsidian aerodynamic chassis sweeping over both wheels
    for (let x = 22; x <= 146; x++) {
      let yT, yB;
      if (x < 52) {
        const u = (x - 22) / 30;
        yT = Math.round(62 + u * 14);
        yB = Math.round(78 + u * 22);
      } else if (x < 88) {
        const u = (x - 52) / 36;
        yT = Math.round(76 - u * 9);
        yB = 104;
      } else if (x < 126) {
        const u = (x - 88) / 38;
        yT = Math.round(60 - Math.sin(u * Math.PI) * 7.5);
        yB = Math.round(101 - u * 21);
      } else {
        const u = (x - 126) / 20;
        yT = Math.round(60 + u * 18);
        yB = Math.round(80 + u * 8);
      }
      for (let y = yT; y <= yB; y++) {
        // Carve smooth circular wheel arches around hubless rims
        if (Math.hypot(x - 39, y - 93) < 22.8 && x < 62 && y > 72) continue;
        if (Math.hypot(x - 124, y - 93) < 22.8 && x > 101 && y > 72) continue;

        const fy = (y - yT) / Math.max(1, yB - yT);
        let v = 0.20 + Math.pow(1 - fy, 2.2) * 0.72;
        if (y === yT) v = 0.96;
        else if (y === yT + 1) v = 0.80;
        else if (y === yT + 2) v = 0.62;
        // Sculpted side engine intake recess
        if (x >= 68 && x <= 102 && y >= 86 && y <= 98) {
          v = (y % 4 === 0) ? 0.36 : 0.08;
        }
        // Sharp fairing seam crease
        if (Math.abs(x - 88) <= 0 && y > 68 && y < 100) v = 0.06;
        pset(x, y + oy, rampC(OBS, clamp(v, 0, 1), x, y, 0.34));
      }
    }

    // Translucent angled dark cyan windscreen bubble
    for (let x = 98; x <= 122; x++) {
      const yT = 50 + Math.floor((x - 98) * 0.45);
      for (let y = yT; y <= 61; y++) {
        let gv = 0.16 + ((61 - y) / 11) * 0.45;
        if (y <= yT + 2) gv += 0.38;
        if (x >= 102 && x <= 108 && y === yT + 2) gv = 1.0;
        pset(x, y + oy, rampC(GLASS, clamp(gv, 0, 1), x, y));
      }
    }

    // Vivid neon trim pipes along chassis flanks with chasing light pulses
    const pShift = t * 5;
    for (let x = 56; x <= 108; x++) {
      const hot = ((x + pShift) % 28) < 7;
      pset(x, 83 + oy, hot ? CYAN[5] : CYAN[2]);
      pset(x, 84 + oy, hot ? CYAN[3] : CYAN[1]);
      pset(x, 100 + oy, hot ? PINK[5] : PINK[2]);
      pset(x, 101 + oy, hot ? PINK[3] : PINK[1]);
    }
    // Pink laser taillight blade & cyan headlight blade
    for (let d = 0; d < 6; d++) {
      pset(22 + d, 64 + oy + (d >> 1), d < 3 ? PINK[4] : PINK[2]);
      pset(22 + d, 65 + oy + (d >> 1), PINK[1]);
      pset(138 + d, 75 + oy + (d >> 1), d > 3 ? CYAN[5] : CYAN[3]);
      pset(138 + d, 76 + oy + (d >> 1), CYAN[2]);
    }
    commit();

    // Subtle speed spark streaks trailing off rear
    if (t % 3 === 0) {
      gset(12, 88 + oy, PINK[3]);
      gset(10, 88 + oy, PINK[2]);
    }
    if (t % 4 === 0) {
      gset(11, 79 + oy, CYAN[3]);
      gset(8, 79 + oy, CYAN[2]);
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_cyber_bike_hi;
},
function(){
const hover_taxi_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const YEL = ["#6e3b0a","#9e5b0e","#cf8316","#f2b126","#ffd248","#ffea82","#fff8c8"].map(hex);
  const METAL = ["#1d2332","#354058","#54627e","#7a8aa8","#a8b7d0","#dbe4f2"].map(hex);
  const GLASS = ["#0c1628","#162c4c","#2a5a8a","#5ea8de","#a8e2ff","#eefaff"].map(hex);
  const CHECK_W = ["#9aa8c4","#d8e1f0","#ffffff"].map(hex);
  const CHECK_B = ["#121422","#262c42","#3e4866"].map(hex);
  const JET = ["#0f5fb0","#28a2ee","#78dcff","#ccf4ff","#ffffff"].map(hex);
  const BEACON = ["#7d2210","#d94a1c","#ff8c2c","#ffde68","#fffbd4"].map(hex);
  const OUT_D = hex("#1b1628");
  const OUT_Y = hex("#3d220a");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }

  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = partTag[i];
        } else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) {
            bufCol[i] = n === 2 ? OUT_Y : OUT_D;
            bufTag[i] = 9;
          }
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function drawNozzle(cx, cy, jetLen, t, shadeShift) {
    for (let j = 0; j < jetLen; j++) {
      const y = cy + 6 + j;
      if (y >= S - 3) break;
      const frac = j / Math.max(1, jetLen - 1);
      const hw = Math.max(2, 8.5 * (1 - frac * 0.72));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ad = Math.abs(dx) / hw;
        if (ad > 1) continue;
        const heat = (1 - frac * 0.82) * (1 - ad * ad * 0.72);
        if (heat < 0.3 && bayer(cx + dx, y) > heat * 2.6) continue;
        gset(cx + dx, y, rampC(JET, clamp(heat * 1.15, 0, 1), cx + dx, y, 0.5));
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      const hw = Math.abs(dy) >= 4 ? 8 : 10;
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.68 - (dy / 5) * 0.36 - (dx / 10) * 0.14 + shadeShift;
        if (dy === 4 && Math.abs(dx) < 6) { pset(cx + dx, cy + dy, JET[2], 1); continue; }
        if (dy === 0) v -= 0.18;
        pset(cx + dx, cy + dy, rampC(METAL, clamp(v, 0, 1), cx + dx, cy + dy), 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 3.0);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const oy = bob;
    const jLen = 11 + Math.round(pulse * 8);
    const beaconOn = (t % 12) < 6;

    bufCol.fill(0);
    bufTag.fill(0);
    partCol.fill(0);
    partTag.fill(0);

    // Back pair of hover nozzles
    drawNozzle(52, 107 + oy, Math.max(8, jLen - 2), t, -0.16);
    drawNozzle(112, 107 + oy, Math.max(8, jLen - 2), t + 1, -0.18);
    commit();

    // Rounded iconic yellow hover taxi body (right-facing)
    for (let y = 47; y <= 106; y++) {
      let xL = 20, xR = 144;
      if (y < 73) {
        const u = (73 - y) / 26;
        xL = Math.round(25 + Math.pow(u, 1.35) * 20);
        xR = Math.round(130 - Math.pow(u, 1.25) * 25);
      } else if (y < 78) {
        const u = (y - 73) / 5;
        xL = Math.round(25 - u * 5);
        xR = Math.round(130 + u * 14);
      } else if (y >= 98) {
        const d = y - 98;
        xL = Math.round(20 + d * 1.4);
        xR = Math.round(144 - d * 1.5);
      }
      for (let x = xL; x <= xR; x++) {
        const fy = (y - 47) / 59;
        let v = 0.88 - fy * 0.52;
        if (y <= 51) v += 0.14;
        else if (y >= 74 && y <= 78) v += 0.18;
        else if (y >= 95) v -= 0.18;
        if (x <= xL + 4) v += 0.06;
        if (x >= xR - 4) v -= 0.10;
        // Door seams & silver handles
        if ((x === 60 || x === 103) && y > 71 && y < 100) v = 0.12;
        pset(x, y + oy, rampC(YEL, clamp(v, 0, 1), x, y, 0.35), 2);
      }
    }

    // Crisp black & white checkerboard band along flank (no text)
    for (let y = 84; y <= 93; y++) {
      const row = Math.floor((y - 84) / 5);
      for (let x = 23; x <= 141; x++) {
        const col = Math.floor((x - 23) / 7);
        const shade = (y - 84) < 2 ? 2 : (y - 84) > 7 ? 0 : 1;
        pset(x, y + oy, ((row + col) & 1) ? CHECK_W[shade] : CHECK_B[shade], 2);
      }
    }
    // Silver door handles above checkerboard
    for (const hx of [54, 96]) {
      for (let dx = 0; dx < 5; dx++) pset(hx + dx, 80 + oy, METAL[dx === 0 ? 5 : 2], 1);
    }

    // Curved cabin glass windows with yellow roof pillars & bright diagonal glints
    for (let y = 53; y <= 71; y++) {
      const u = (71 - y) / 18;
      const xL = Math.round(35 + Math.pow(u, 1.2) * 14);
      const xR = Math.round(121 - Math.pow(u, 1.15) * 18);
      for (let x = xL; x <= xR; x++) {
        if ((x >= 62 && x <= 66) || (x >= 94 && x <= 98)) continue;
        if (y === 53 || y === 71 || x === xL || x === xR) {
          pset(x, y + oy, METAL[0], 1);
        } else {
          const fy = (y - 53) / 18;
          let gv = 0.24 + (1 - fy) * 0.38;
          if (y <= 60 && ((x >= 46 && x <= 56) || (x >= 72 && x <= 86) || (x >= 102 && x <= 112))) gv += 0.32;
          if (y === 56 && ((x >= 75 && x <= 79) || (x >= 104 && x <= 107))) gv = 1.0;
          pset(x, y + oy, rampC(GLASS, clamp(gv, 0, 1), x, y), 1);
        }
      }
    }

    // Chrome bumper trim & tail / headlights
    for (let y = 78; y <= 83; y++) {
      pset(20, y + oy, y < 81 ? BEACON[2] : BEACON[1], 2);
      pset(21, y + oy, BEACON[0], 2);
      for (let x = 138; x <= 144; x++) {
        pset(x, y + oy, x >= 142 && y <= 80 ? BEACON[4] : CHECK_W[2], 1);
      }
    }

    // Roof beacon dome (no text)
    for (let x = 68; x <= 93; x++) {
      pset(x, 46 + oy, METAL[1], 1);
      for (let y = 39; y <= 45; y++) {
        if (y === 39 && (x < 71 || x > 90)) continue;
        if (y === 40 && (x === 68 || x === 93)) continue;
        const dist = Math.hypot((x - 80.5) / 12, (y - 42) / 4);
        const bv = beaconOn ? 1.0 - dist * 0.42 : 0.38 - (y - 39) * 0.06;
        pset(x, y + oy, rampC(BEACON, clamp(bv, 0, 1), x, y), 2);
      }
    }
    commit();

    // Front pair of chunky corner hover nozzles
    drawNozzle(36, 105 + oy, jLen, t + 2, 0.05);
    drawNozzle(128, 105 + oy, jLen, t + 3, 0.02);
    commit();

    if (beaconOn) {
      for (let dy = -7; dy <= 3; dy++) {
        for (let dx = -16; dx <= 16; dx++) {
          const d = Math.hypot(dx / 16, dy / 7);
          if (d > 0.72 && d <= 1.0 && bayer(80 + dx, 41 + oy + dy) < 0.45) {
            const idx = (41 + oy + dy) * S + 80 + dx;
            if (!bufCol[idx]) bufCol[idx] = BEACON[3];
          }
        }
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hover_taxi_hi;
},
function(){
const cyber_police_cruiser_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const BLK = ["#121422","#1e2236","#2e3552","#485378","#6e7ca6","#a4b4d8"].map(hex);
  const WHT = ["#8290ad","#aab8cf","#cdd7e8","#e6ecf5","#f6f9fd","#ffffff"].map(hex);
  const GLASS = ["#0a1222","#122644","#204a78","#468ec6","#92d6ff","#e6f8ff"].map(hex);
  const RED = ["#6e101c","#be2230","#f54852","#ffa4aa","#ffe6e8","#ffffff"].map(hex);
  const BLUE = ["#0d46a8","#1e84f2","#62c8ff","#c6f0ff","#ffffff"].map(hex);
  const OUT_D = hex("#10101e");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }

  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = 1;
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          bufCol[i] = OUT_D;
          bufTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.8);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const oy = bob;
    const redOn = (t % 12) < 6;

    bufCol.fill(0);
    bufTag.fill(0);
    partCol.fill(0);
    partTag.fill(0);

    // Blue hover propulsion plumes underneath
    const fl = 11 + Math.round(pulse * 8);
    for (const px of [41, 118]) {
      for (let j = 0; j < fl; j++) {
        const y = 107 + oy + j;
        if (y >= S - 3) break;
        const frac = j / Math.max(1, fl - 1);
        const hw = Math.max(2, 11 * (1 - frac * 0.72));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const ad = Math.abs(dx) / hw;
          if (ad > 1) continue;
          const heat = (1 - frac * 0.82) * (1 - ad * ad * 0.72);
          if (heat < 0.3 && bayer(px + dx, y) > heat * 2.5) continue;
          gset(px + dx, y, rampC(BLUE, clamp(heat * 1.15, 0, 1), px + dx, y, 0.5));
        }
      }
    }

    // Angular rear aerodynamic spoiler fin
    for (let y = 45; y <= 74; y++) {
      const k = (y - 45) / 29;
      const xL = Math.round(16 + k * 5);
      const xR = Math.round(30 + k * 10);
      for (let x = xL; x <= xR; x++) {
        const v = 0.78 - (x - xL) / Math.max(1, xR - xL) * 0.45 - k * 0.25;
        pset(x, y + oy, rampC(BLK, clamp(v, 0, 1), x, y));
      }
    }
    commit();

    // Sharp wedge-shaped white & black futuristic patrol cruiser hull
    for (let y = 55; y <= 102; y++) {
      let xL = 20, xR = 146;
      if (y < 76) {
        const u = (76 - y) / 21;
        xL = Math.round(29 + u * 16);
        xR = Math.round(125 - u * 35);
      } else if (y < 80) {
        const u = (y - 76) / 4;
        xL = Math.round(29 - u * 9);
        xR = Math.round(125 + u * 21);
      } else if (y > 95) {
        const d = y - 95;
        xL = Math.round(20 + d * 2.8);
        xR = Math.round(146 - d * 2.8);
      }
      for (let x = xL; x <= xR; x++) {
        const isWhite = x >= 60 && x <= 106;
        const fy = (y - 55) / 47;
        let v = isWhite ? 0.92 - fy * 0.52 : 0.72 - fy * 0.54;
        if (y >= 76 && y <= 79) v += 0.16;
        if (y >= 94) v -= 0.18;
        // Crisp door divider grooves
        if (x === 60 || x === 106) {
          pset(x, y + oy, OUT_D);
          continue;
        }
        // Subtle blue / white patrol trim pinstripe along flank
        if (y >= 88 && y <= 90 && x >= 24 && x <= 140) {
          pset(x, y + oy, isWhite ? BLUE[1] : WHT[3]);
          continue;
        }
        // Small silver side vent & badge emblem outline (no text)
        if (x >= 79 && x <= 87 && y >= 81 && y <= 86 && Math.abs(x - 83) + Math.abs(y - 83.5) <= 4) {
          pset(x, y + oy, BLUE[1]);
          continue;
        }
        pset(x, y + oy, rampC(isWhite ? WHT : BLK, clamp(v, 0, 1), x, y, 0.35));
      }
    }

    // Wrap-around dark tinted angular cockpit windshield
    for (let y = 59; y <= 74; y++) {
      const u = (74 - y) / 15;
      const xL = Math.round(44 + u * 12);
      const xR = Math.round(116 - u * 21);
      for (let x = xL; x <= xR; x++) {
        if (x >= 74 && x <= 77) continue;
        if (y === 59 || y === 74 || x === xL || x === xR) {
          pset(x, y + oy, BLK[0]);
        } else {
          const fy = (y - 59) / 15;
          let gv = 0.22 + (1 - fy) * 0.36;
          if (y <= 64 && x >= 56 && x <= 96) gv += 0.34;
          if (y === 61 && x >= 80 && x <= 85) gv = 1.0;
          pset(x, y + oy, rampC(GLASS, clamp(gv, 0, 1), x, y));
        }
      }
    }

    // Hover thruster cowling pads tucked beneath chassis
    for (const cx of [41, 118]) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const inner = Math.abs(x - cx) < 9;
        pset(x, 102 + oy, BLK[2]);
        pset(x, 103 + oy, inner ? BLUE[2] : BLK[0]);
        pset(x, 104 + oy, inner ? BLUE[3] : BLK[1]);
      }
    }

    // Tail red light & aggressive narrow cyan headlight blade
    for (let y = 80; y <= 84; y++) {
      pset(20, y + oy, y < 82 ? RED[3] : RED[2]);
      pset(21, y + oy, RED[1]);
    }
    for (let d = 0; d < 9; d++) {
      pset(136 + d, 80 + oy + (d > 4 ? 1 : 0), d > 5 ? BLUE[4] : BLUE[3]);
      pset(136 + d, 81 + oy + (d > 4 ? 1 : 0), BLUE[2]);
    }
    commit();

    // Alternating red / blue roof barlight siren
    for (let x = 60; x <= 92; x++) {
      const isLeft = x < 76;
      pset(x, 54 + oy, BLK[1]);
      for (let y = 47; y <= 53; y++) {
        if (y === 47 && (x === 60 || x === 92)) continue;
        if (isLeft) {
          const dist = Math.hypot((x - 68) / 8, (y - 50) / 3.5);
          const v = redOn ? 1.0 - dist * 0.42 : 0.28 - (y - 47) * 0.04;
          pset(x, y + oy, rampC(RED, clamp(v, 0, 1), x, y));
        } else {
          const dist = Math.hypot((x - 84) / 8, (y - 50) / 3.5);
          const v = !redOn ? 1.0 - dist * 0.42 : 0.28 - (y - 47) * 0.04;
          pset(x, y + oy, rampC(BLUE, clamp(v, 0, 1), x, y));
        }
      }
    }
    commit();

    // Alternating red / blue flash halos above siren bar
    const hx = redOn ? 68 : 84;
    const hPal = redOn ? RED : BLUE;
    for (let dy = -9; dy <= 2; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 12, dy / 9);
        if (d > 0.42 && d <= 1.0 && bayer(hx + dx, 48 + oy + dy) < 0.65 - d * 0.5) {
          const idx = (48 + oy + dy) * S + hx + dx;
          if (!bufCol[idx]) bufCol[idx] = d < 0.7 ? hPal[hPal.length - 2] : hPal[hPal.length - 3];
        }
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_police_cruiser_hi;
},
function(){
const mars_habitat_crawler_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7a86a0","#a4b1c8","#c7d2e4","#e1e8f3","#f3f6fb","#ffffff"].map(hex);
  const METAL = ["#1c202c","#32394a","#4f586e","#707c96","#96a4be","#c2cde0","#e8eff9"].map(hex);
  const ORG = ["#6b260c","#a63f16","#db6222","#f58c38","#ffbe6a","#ffebba"].map(hex);
  const GLASS = ["#0b1a2e","#143860","#246da8","#5cbce8","#b8f0ff","#ffffff"].map(hex);
  const AMBER = ["#965010","#e69820","#ffe274","#fffbe0"].map(hex);
  const OUT_D = hex("#181526");
  const OUT_M = hex("#363e56");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }

  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = 1;
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          const topLit = !partCol[i - S] && partCol[i + S] && y < 60;
          bufCol[i] = topLit ? OUT_M : OUT_D;
          bufTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function capsule(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          const v = clamp(0.62 - (y - py) / r * 0.34 - (x - px) / r * 0.14, 0, 1);
          pset(x, y, rampC(ramp, v, x, y));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = (t % 6 === 0 || t % 6 === 3) ? -2 : 0;
    const dishSwing = Math.round(Math.sin(phase) * 7.5);
    const rot = phase;

    bufCol.fill(0);
    bufTag.fill(0);
    partCol.fill(0);
    partTag.fill(0);

    // Armored lower suspension frame connecting all 6 wheels
    for (let y = 92; y <= 112; y++) {
      for (let x = 22; x <= 142; x++) {
        const fy = (y - 92) / 20;
        let v = 0.68 - fy * 0.52;
        if (x === 46 || x === 82 || x === 118) v -= 0.24;
        if (y === 101) v -= 0.18;
        pset(x, y + oy, rampC(METAL, clamp(v, 0, 1), x, y));
      }
    }
    commit();

    // Roof comms dish slowly swaying left and right
    const mastX = 60, mastY = 52 + oy;
    capsule(mastX, mastY, mastX + Math.round(dishSwing * 0.4), 37 + oy, 2.4, METAL);
    const dcx = mastX + dishSwing, dcy = 32 + oy;
    for (let dy = -9; dy <= 7; dy++) {
      const span = 12 - Math.abs(dy + 1) * 1.1;
      if (span < 1) continue;
      for (let dx = -Math.round(span); dx <= Math.round(span); dx++) {
        const v = 0.85 - (dx / 12) * 0.28 - (dy / 9) * 0.32;
        if (dy < -1) pset(dcx + dx, dcy + dy, rampC(WHITE, clamp(v, 0, 1), dcx + dx, dcy + dy));
        else pset(dcx + dx, dcy + dy, rampC(METAL, clamp(v * 0.72, 0, 1), dcx + dx, dcy + dy));
      }
    }
    capsule(dcx, dcy - 2, dcx + Math.sign(dishSwing || 1) * 4, dcy - 9, 1.0, ORG);
    pset(dcx + Math.sign(dishSwing || 1) * 4, dcy - 9, AMBER[2]);
    commit();

    // Large faceted white polygonal habitat module (right-facing cab)
    for (let y = 51; y <= 95; y++) {
      let xL = 20, xR = 144;
      if (y < 55) { xL = 33 - (y - 51) * 3; xR = 116 + (y - 51) * 3; }
      else if (y < 66) { xL = 20; xR = 128 + (y - 55) * 1.0; }
      else if (y < 82) { xR = 139 + (y - 66) * 0.32; }
      else if (y > 90) { xL = 22; xR = 142; }
      xL = Math.round(xL); xR = Math.round(xR);
      for (let x = xL; x <= xR; x++) {
        const fy = (y - 51) / 44;
        // Bold Mars orange mission band
        if (y >= 80 && y <= 84) {
          const ov = 0.82 - (y - 80) * 0.14 - (x === 48 || x === 78 || x === 108 ? 0.38 : 0);
          pset(x, y + oy, rampC(ORG, clamp(ov, 0, 1), x, y));
          continue;
        }
        let v = 0.94 - fy * 0.56;
        if (y <= 55) v = 1.0 - (x > 100 ? 0.08 : 0);
        if (x <= xL + 3) v += 0.06;
        if (y >= 89) v -= 0.16;
        // Ribbed faceted habitat seams & bolts
        if ((x === 48 || x === 78 || x === 108) && y > 53 && y < 92) v = 0.18;
        if ((x === 49 || x === 79 || x === 109) && y > 53 && y < 92) v += 0.1;
        if (y === 59 && x > 24 && x < 116 && (x % 15 === 0)) v = 0.15;
        pset(x, y + oy, rampC(WHITE, clamp(v, 0, 1), x, y, 0.35));
      }
    }

    // Three circular crew porthole windows with steel bezels
    for (const wx of [34, 63, 93]) {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 7.2) continue;
          if (d >= 5.2) {
            pset(wx + dx, 69 + oy + dy, rampC(METAL, clamp(0.72 - dx * 0.05 - dy * 0.06, 0, 1), wx + dx, 69 + dy));
          } else {
            let gv = 0.25 + ((5.2 - (dx + dy) * 0.5) / 10) * 0.5;
            if (dx <= -1 && dy <= -1 && d < 3.4) gv = 0.92;
            pset(wx + dx, 69 + oy + dy, rampC(GLASS, clamp(gv, 0, 1), wx + dx, 69 + dy));
          }
        }
      }
    }

    // Forward armored command cockpit windshield (right)
    for (let y = 59; y <= 76; y++) {
      const xR = Math.min(139, 126 + Math.floor((y - 58) * 0.72));
      for (let x = 114; x <= xR; x++) {
        if (x === 114 || x === xR || y === 59 || y === 76) {
          pset(x, y + oy, METAL[0]);
        } else if (x >= 125 && x <= 127) {
          pset(x, y + oy, WHITE[3]);
        } else {
          const fy = (y - 59) / 17;
          let gv = 0.24 + (1 - fy) * 0.38;
          if (y <= 66 && x <= 128) gv += 0.3;
          if (x === 118 && y === 62) gv = 1.0;
          pset(x, y + oy, rampC(GLASS, clamp(gv, 0, 1), x, y));
        }
      }
    }
    // Front headlamp & top roof blinking marker beacon
    for (let dy = 0; dy <= 4; dy++) {
      pset(141, 82 + oy + dy, AMBER[3]);
      pset(142, 82 + oy + dy, AMBER[2]);
    }
    const bOn = (t % 12) < 6;
    for (let dy = -2; dy <= 0; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        pset(108 + dx, 50 + oy + dy, bOn ? AMBER[dx === 0 && dy === -1 ? 3 : 2] : ORG[2]);
      }
    }
    commit();

    // Six thick rotating metal-mesh rover wheels across the bottom
    const wheelXs = [24, 47, 70, 93, 116, 139];
    for (let i = 0; i < 6; i++) {
      const cx = wheelXs[i], cy = 113, R = 11.5;
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > R) continue;
          if (d <= 3.6) {
            const v = 0.72 - (dx / 4) * 0.24 - (dy / 4) * 0.28;
            pset(cx + dx, cy + dy, rampC(METAL, clamp(v, 0, 1), cx + dx, cy + dy));
          } else if (d >= R - 3.0) {
            const ang = Math.atan2(dy, dx) - rot - i * 0.4;
            const lug = Math.sin(ang * 8) > 0.15 ? 0.18 : -0.14;
            const v = 0.34 - (dy / R) * 0.22 + lug;
            pset(cx + dx, cy + dy, rampC(METAL, clamp(v, 0, 1), cx + dx, cy + dy));
          } else {
            const ang = Math.atan2(dy, dx) - rot - i * 0.4;
            const spoke = Math.abs(Math.sin(ang * 2.5)) < 0.3;
            const mesh = ((dx + dy + i) & 1) ? 0.12 : -0.06;
            const v = spoke ? 0.72 - dy * 0.02 : 0.38 - dy * 0.02 + mesh;
            pset(cx + dx, cy + dy, rampC(METAL, clamp(v, 0, 1), cx + dx, cy + dy));
          }
        }
      }
      commit();
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mars_habitat_crawler_hi;
}
]);
