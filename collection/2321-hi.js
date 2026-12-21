window.pixelBatch("2321-hi",[
function(){
const terminalrun_hi = (() => {
  // コマンド実行　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0b0f20");
  const OUT_L = hex("#3a4c84");
  const CASING = makeRamp([hex("#141a34"), hex("#222c56"), hex("#3a4a82"), hex("#6a82bc"), hex("#aec4ee")], 12);
  const BLUE = makeRamp([hex("#123a98"), hex("#226cd6"), hex("#54b4ff"), hex("#b4e6ff")], 10);
  const SCREEN = makeRamp([hex("#090e20"), hex("#10162e"), hex("#172144")], 6);
  const GREEN = makeRamp([hex("#0d5a32"), hex("#1fb45c"), hex("#68f294"), hex("#e4ffea")], 10);
  const CYAN = makeRamp([hex("#146ec0"), hex("#48d0ff"), hex("#ccf8ff")], 8);
  const TRACK = hex("#1b2646");

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  for (let y = 28; y <= 130; y++) {
    for (let x = 16; x <= 142; x++) {
      const d = rrSDF(x, y, 16, 28, 142, 130, 14);
      if (d > 0) continue;
      const i = y * S + x; occ[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      let v = 0.45 - ((y - 28) / 102) * 0.30 + dither;
      if (y <= 32) v = 0.85;
      if (y >= 122) v = 0.10;
      else if (y >= 119) v = 0.65;
      baseCol[i] = CASING[clamp(Math.floor(v * 11), 0, 11)];

      if (rrSDF(x, y, 23, 35, 134, 116, 7) <= 0) {
        if (y <= 48) {
          baseCol[i] = BLUE[clamp(Math.floor((0.78 - ((y - 35) / 13) * 0.65) * 9), 0, 9)];
        } else if (y <= 51) {
          baseCol[i] = OUT_D;
        } else {
          baseCol[i] = SCREEN[clamp(Math.floor((0.35 + ((y - 51) / 65) * 0.45 - (y < 58 ? 0.25 : 0)) * 5), 0, 5)];
        }
      }
    }
  }
  for (let y = 68; y <= 72; y++) for (let x = 77; x <= 113; x++) baseCol[y * S + x] = y < 70 ? CASING[7] : CASING[4];
  for (let y = 80; y <= 84; y++) for (let x = 77; x <= 99; x++) baseCol[y * S + x] = y < 82 ? CASING[5] : CASING[2];

  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { outlineBuf[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outlineBuf[i] = y > 106 ? OUT_D : OUT_L;
    }
  }
  for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
    const i = y * S + x;
    if (!outlineBuf[i] && y > 118 && occ[i - S] && !occ[i + S]) outlineBuf[i] = OUT_D;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 24) % N) / N;
    data.set(outlineBuf);

    // 1. Green beveled play triangle (blinks once early in cycle)
    const blink = p >= 0.04 && p <= 0.16;
    const triTx = 38, triCy = 75;
    for (let dy = -16; dy <= 16; dy++) {
      const len = Math.round((16 - Math.abs(dy)) * 1.65);
      for (let dx = 0; dx <= len; dx++) {
        let v = 0.56 - (dy / 16) * 0.36;
        if (dx <= 3 && dy < 4) v += 0.20;
        if (blink) v = Math.abs(dy) <= 8 && dx <= len - 6 ? 1.0 : 0.85;
        data[(triCy + dy) * S + (triTx + dx)] = GREEN[clamp(Math.floor(v * 9), 0, 9)];
      }
    }

    // 2. Smooth bottom cyan progress bar
    let prog = 0.05;
    if (p < 0.14) prog = 0.05;
    else if (p < 0.72) prog = 0.05 + 0.95 * ((p - 0.14) / 0.58);
    else if (p < 0.86) prog = 1.0;
    else prog = Math.max(0.05, 1.0 - (p - 0.86) / 0.14);

    const bx0 = 35, bx1 = 123, by0 = 98, by1 = 109;
    const fillX1 = Math.min(bx1, bx0 + Math.round((bx1 - bx0) * prog));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (rrSDF(x, y, bx0, by0, bx1, by1, 5) > 0) continue;
        if (x <= fillX1 && rrSDF(x, y, bx0, by0, Math.max(bx0 + 6, fillX1), by1, 5) <= 0) {
          let v = 0.55 - ((y - by0) / (by1 - by0)) * 0.42;
          if (y <= by0 + 2) v = 0.95;
          if (x >= fillX1 - 5 && prog < 0.99) v = 1.0;
          data[y * S + x] = v > 0.96 ? WHITE : CYAN[clamp(Math.floor(v * 7), 0, 7)];
        } else {
          data[y * S + x] = y <= by0 + 2 ? OUT_D : TRACK;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terminalrun_hi;
},
function(){
const containerbox_hi = (() => {
  // コンテナ箱　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function inQuad(px, py, q) {
    let pos = false, neg = false;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cr > 0) pos = true; else if (cr < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e1a34");
  const OUT_L = hex("#266ab0");
  const SKY = makeRamp([hex("#10407c"), hex("#1c6ab4"), hex("#2e98e2"), hex("#62c8ff"), hex("#b6ecff"), hex("#e8faff")], 16);
  const METAL = makeRamp([hex("#2a4a78"), hex("#587da8"), hex("#96b4d6"), hex("#dce8f6")], 8);
  const LED_OFF = hex("#145834"), LED_ON = hex("#44f482"), LED_CORE = hex("#e8ffed");

  // Pre-bake base container box centered for bob=0
  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const flx = 19, frx = 108, srx = 139, dySide = -17;
  const topQ = [[flx, 52], [flx + 31, 35], [srx, 35], [frx, 52]];
  const frontQ = [[flx, 52], [frx, 52], [frx, 125], [flx, 125]];
  const sideQ = [[frx, 52], [srx, 35], [srx, 108], [frx, 125]];

  for (let y = 33; y <= 126; y++) {
    for (let x = flx; x <= srx; x++) {
      const i = y * S + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      if (inQuad(x, y, topQ)) {
        occ[i] = 1;
        const rib = ((x - flx + Math.round((y - 35) * 1.4)) % 11) < 5;
        let v = rib ? 0.84 : 0.72;
        if (y <= 37 || x <= flx + 4) v = 0.94;
        if (y >= 49) v = 0.55;
        baseCol[i] = SKY[clamp(Math.floor((v + dither) * 15), 0, 15)];
      } else if (inQuad(x, y, frontQ)) {
        occ[i] = 1;
        const inFrame = x <= flx + 6 || x >= frx - 6 || y <= 57 || y >= 118;
        const isCorner = (x <= flx + 9 || x >= frx - 9) && (y <= 60 || y >= 115);
        if (isCorner) {
          baseCol[i] = METAL[y <= 60 ? (y <= 54 ? 6 : 5) : 1];
        } else if (inFrame) {
          baseCol[i] = SKY[clamp(Math.floor((y <= 57 ? 0.88 : (y >= 118 ? 0.24 : (x <= flx + 6 ? 0.74 : 0.34))) * 15), 0, 15)];
        } else {
          const phase = ((x - flx - 7) % 12) / 12;
          const v = 0.44 + Math.sin(phase * Math.PI * 2) * 0.22 - ((y - 57) / 61) * 0.14 + dither;
          baseCol[i] = SKY[clamp(Math.floor(v * 15), 0, 15)];
        }
      } else if (inQuad(x, y, sideQ)) {
        occ[i] = 1;
        const fracX = (x - frx) / (srx - frx);
        const topY = 52 + fracX * dySide;
        const botY = 125 + fracX * dySide;
        const inBorder = x <= frx + 2 || x >= srx - 3 || y - topY < 4 || botY - y < 4;
        if (inBorder) baseCol[i] = SKY[2];
        else if (Math.abs(x - (frx + 15)) <= 1) baseCol[i] = OUT_D;
        else if (Math.abs(x - (frx + 10)) <= 1.2 || Math.abs(x - (frx + 22)) <= 1.2) baseCol[i] = METAL[x < frx + 16 ? 5 : 4];
        else baseCol[i] = SKY[clamp(Math.floor((0.26 + (1 - (y - topY) / 73) * 0.14 + dither) * 15), 0, 15)];
      }
    }
  }
  for (let x = flx; x <= frx; x++) { baseCol[52 * S + x] = OUT_D; baseCol[53 * S + x] = OUT_D; }
  for (let y = 52; y <= 125; y++) { baseCol[y * S + frx] = OUT_D; baseCol[y * S + frx - 1] = OUT_D; }

  const outSprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { outSprite[i] = baseCol[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outSprite[i] = y > 96 ? OUT_D : OUT_L;
    }
  }
  for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
    const i = y * S + x;
    if (!outSprite[i] && y > 110 && occ[i - S] && !occ[i + S]) outSprite[i] = OUT_D;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const bob = Math.round(Math.sin((t / N) * Math.PI * 2) * 4.2);
    const ledOn = (t <= 5) || (t >= 10 && t <= 15);
    data.fill(0);

    for (let y = 28; y <= 132; y++) {
      const ty = y + bob;
      if (ty < 4 || ty >= S - 4) continue;
      for (let x = 14; x <= 145; x++) {
        const col = outSprite[y * S + x];
        if (col) data[ty * S + x] = col;
      }
    }
    const lx = frx - 11, ly = 61 + bob;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        const i = (ly + dy) * S + (lx + dx);
        data[i] = ledOn ? (d < 2.6 ? LED_CORE : (d < 4.5 ? LED_ON : LED_OFF)) : (d < 2.2 ? mixCol(LED_OFF, WHITE, 0.25) : LED_OFF);
      }
    }
    if (ledOn) {
      for (const [rx, ry] of [[0, -8], [8, 0], [5, -5]]) {
        data[(ly + ry) * S + lx + rx] = LED_CORE;
        data[(ly + ry + 1) * S + lx + rx] = LED_ON;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return containerbox_hi;
},
function(){
const deployrocket_hi = (() => {
  // 本番デプロイ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0f1730");
  const OUT_M = hex("#2f4678");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const RED = makeRamp([hex("#7a1420"), hex("#c82c34"), hex("#f25a54"), hex("#ffa69e")], 10);
  const METAL = makeRamp([hex("#3e4c6b"), hex("#7888a8"), hex("#b8c8e2"), hex("#eef4ff")], 10);
  const CLOUD = makeRamp([hex("#7f94ba"), hex("#aebfda"), hex("#d8e4f6"), hex("#f2f6ff"), hex("#ffffff")], 12);
  const FLAME = makeRamp([hex("#d84014"), hex("#f8821c"), hex("#ffd43b"), hex("#fff6b0"), hex("#ffffff")], 12);

  // Pre-bake fluffy cloud pedestal
  const puffs = [[42, 122, 18.2], [63, 115, 22.0], [92, 115, 22.4], [116, 122, 18.2], [79, 125, 21.0]];
  const cloudOcc = new Uint8Array(S * S);
  const cloudCol = new Uint32Array(S * S);
  for (let y = 92; y <= 145; y++) {
    for (let x = 20; x <= 138; x++) {
      let hit = false, bestLit = -9;
      for (const [px, py, pr] of puffs) {
        const d = Math.hypot(x - px, y - py) / pr;
        if (d <= 1.0) {
          hit = true;
          const lit = -((x - px) * 0.34 + (y - py) * 0.78) / pr;
          if (lit > bestLit) bestLit = lit;
        }
      }
      if (!hit && y >= 122 && y <= 138 && x >= 42 && x <= 116) { hit = true; bestLit = -0.65; }
      if (!hit) continue;
      const i = y * S + x;
      let v = 0.62 + bestLit * 0.42 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      if (y >= 132) v -= (y - 132) * 0.06;
      cloudOcc[i] = 1; cloudCol[i] = CLOUD[clamp(Math.floor(v * 11), 0, 11)];
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const lift = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 12.0);
    const flicker = Math.sin(u * 6) > 0 ? 1 : 0;
    const cx = 79;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    // 1. Exhaust flame plume under nozzle
    const nozY = 92 - lift;
    const fLen = 18 + flicker * 6 + Math.round(lift * 0.45);
    for (let dy = 0; dy <= fLen; dy++) {
      const py = nozY + dy;
      if (py >= 128) continue;
      const frac = dy / fLen;
      const hw = (1 - frac) * 11.4 + (frac < 0.25 ? 2.4 : 0);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const ad = Math.abs(x - cx) / Math.max(0.5, hw);
        const fv = clamp(1.0 - frac * 0.72 - ad * 0.55, 0, 1);
        const i = py * S + x; occ[i] = 1; colBuf[i] = FLAME[clamp(Math.floor(fv * 11), 0, 11)];
      }
    }

    // 2. Nozzle bell + crimson side fins + glossy sapphire fuselage + porthole
    for (let y = nozY - 7; y <= nozY; y++) {
      const hw = 9.5 + (y - (nozY - 7)) * 1.1;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const i = y * S + x; occ[i] = 1; colBuf[i] = METAL[clamp(Math.floor((0.58 - nx * 0.45) * 9), 0, 9)];
      }
    }
    for (let dy = 0; dy <= 26; dy++) {
      const y = 61 - lift + dy;
      const ext = Math.min(16, Math.round(dy * 0.72));
      for (let d = 1; d <= ext; d++) {
        const lx = Math.floor(cx - 19) - d + 4;
        const rx = Math.ceil(cx + 19) + d - 4;
        occ[y * S + lx] = 1; colBuf[y * S + lx] = RED[dy < 11 ? 7 : 4];
        occ[y * S + rx] = 1; colBuf[y * S + rx] = RED[dy < 9 ? 5 : (dy > 18 ? 1 : 3)];
      }
    }
    const topY = 28 - lift;
    for (let y = topY; y <= nozY - 7; y++) {
      const dy = y - topY;
      const hw = dy < 26 ? 21.2 * Math.pow(Math.max(0.04, dy / 26), 0.62) : 21.2 - Math.max(0, dy - 42) * 0.35;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        const i = y * S + x; occ[i] = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        if (dy < 10) colBuf[i] = RED[clamp(Math.floor((0.58 - nx * 0.42) * 9), 0, 9)];
        else {
          let v = 0.56 - nx * 0.46 + dither;
          if (nx > -0.55 && nx < -0.22 && dy > 10 && dy < 40) v += 0.25;
          colBuf[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
        }
      }
    }
    const phY = 59 - lift;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.6) continue;
        const i = (phY + dy) * S + (cx + dx);
        if (d > 6.8) colBuf[i] = METAL[clamp(Math.floor((0.55 - (dx * 0.35 + dy * 0.65) / 11) * 9), 0, 9)];
        else colBuf[i] = Math.hypot(dx + 2.2, dy + 2.2) < 2.4 ? WHITE : BLUE[clamp(Math.floor((0.76 - dy / 8) * 14), 0, 14)];
      }
    }

    // 3. Fluffy cloud pedestal stamped on top cleanly
    for (let i = 0; i < S * S; i++) {
      if (cloudOcc[i]) { occ[i] = 1; colBuf[i] = cloudCol[i]; }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 110 ? OUT_D : OUT_M;
      }
    }
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!data[i] && y > 125 && occ[i - S] && !occ[i + S]) data[i] = OUT_D;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deployrocket_hi;
},
function(){
const dbsync_hi = (() => {
  // データベース同期　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162e");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function drawCylinder(cx, yTop, glow) {
    const rx = 25.0, ry = 9.0, yBot = yTop + 52;
    for (let y = yTop; y <= yBot + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (y > yBot && Math.hypot(dx, (y - yBot) / ry) > 1.0) continue;
        const i = y * S + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        let v = 0.54 - dx * 0.42 + glow * 0.25 + dither;
        const dMid = (y - (yTop + 26)) - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry * 0.90;
        let col = BLUE[clamp(Math.floor(v * 15), 0, 15)];
        if (y <= yBot && Math.abs(dMid) < 1.8) col = OUT_D;
        else if (y <= yBot && dMid >= 1.8 && dMid < 4.5) col = BLUE[clamp(Math.floor((0.76 + glow * 0.22) * 15), 0, 15)];
        occ[i] = 1; colBuf[i] = col; partBuf[i] = 1;
      }
    }
    for (let y = yTop - Math.ceil(ry); y <= yTop + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yTop) / ry, d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const i = y * S + x; occ[i] = 1; partBuf[i] = 1;
        colBuf[i] = d > 0.87 ? OUT_D : BLUE[clamp(Math.floor((0.72 - (dx * 0.25 + dy * 0.25) + glow * 0.28) * 15), 0, 15)];
      }
    }
  }

  function drawArcArrow(isTop, phase) {
    const cx = 79, cy = isTop ? 38 : 120, rx = 38, ry = 19;
    const ramp = isTop ? GREEN : BLUE;
    const part = isTop ? 2 : 1;
    const steps = 110;
    for (let i = 0; i <= 84; i++) {
      const u = i / steps;
      const ang = isTop ? (Math.PI * 1.12 + u * Math.PI * 0.85) : (Math.PI * 0.12 + u * Math.PI * 0.85);
      const px = cx + Math.cos(ang) * rx, py = cy + Math.sin(ang) * ry;
      const du = Math.min(Math.abs(u - phase), 1 - Math.abs(u - phase));
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) > 5.4) continue;
        const idx = Math.round(py + dy) * S + Math.round(px + dx);
        occ[idx] = 1; partBuf[idx] = part;
        colBuf[idx] = du < 0.08 ? WHITE : ramp[clamp(Math.floor((0.55 - dy / 6 + (du < 0.16 ? 0.35 : 0)) * 15), 0, 15)];
      }
    }
    const tx = cx + Math.cos(isTop ? Math.PI * 1.78 : Math.PI * 0.78) * rx;
    const ty = cy + Math.sin(isTop ? Math.PI * 1.78 : Math.PI * 0.78) * ry;
    const dir = isTop ? 1 : -1;
    const ax = Math.round(tx + dir * 5), ay = Math.round(ty + dir * 2);
    for (let d = 0; d <= 12; d++) {
      const px = ax - dir * d;
      for (let dy = -d; dy <= d; dy++) {
        const py = ay + dy;
        if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) {
          const idx = py * S + px;
          occ[idx] = 1; partBuf[idx] = part;
          colBuf[idx] = ramp[clamp(Math.floor((0.60 - dy / 14) * 15), 0, 15)];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    drawCylinder(38, 59, Math.pow(Math.max(0, Math.sin(p * Math.PI * 2 + 0.5)), 2));
    drawCylinder(120, 59, Math.pow(Math.max(0, -Math.sin(p * Math.PI * 2 + 0.5)), 2));
    drawArcArrow(true, (p + 0.2) % 1);
    drawArcArrow(false, (p + 0.7) % 1);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1]) n = i - 1;
        else if (occ[i + 1]) n = i + 1;
        else if (occ[i - S]) n = i - S;
        else if (occ[i + S]) n = i + S;
        if (!n) continue;
        data[i] = y > 110 ? OUT_D : (partBuf[n] === 2 ? OUT_G : OUT_B);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dbsync_hi;
},
function(){
const cachebolt_hi = (() => {
  // キャッシュ高速化　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c142a");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GOLD = makeRamp([hex("#7a3a08"), hex("#be6c10"), hex("#eeaa20"), hex("#ffda4a"), hex("#fff2a2"), hex("#ffffff")], 14);

  const boltPts = [[101, 42], [129, 42], [108, 82], [139, 82], [80, 141], [99, 96], [75, 96]];
  const boltMask = new Uint8Array(S * S);
  for (let y = 36; y <= 145; y++) for (let x = 70; x <= 144; x++) {
    if (pointInPoly(x, y, boltPts)) boltMask[y * S + x] = 1;
  }

  const cx = 62, rx = 41, ry = 14.5, yTop = 38, yBot = 115;
  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const f1 = t <= 6 ? Math.sin((t / 6) * Math.PI) : 0;
    const f2 = t >= 18 && t <= 24 ? Math.sin(((t - 18) / 6) * Math.PI) : 0;
    const flash = Math.max(f1, f2);
    const sheenY = 28 + ((t * 5.2) % 122);
    occ.fill(0); colBuf.fill(0); data.fill(0);

    // 1. Blue 3-tier data cylinder with sweeping cyan sheen
    for (let y = yTop; y <= yBot + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (y > yBot && Math.hypot(dx, (y - yBot) / ry) > 1.0) continue;
        const i = y * S + x; occ[i] = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        let v = 0.52 - dx * 0.44 + dither;
        if (Math.abs(y - sheenY) < 9.5 && dx < 0.25) v += 0.36;
        let col = v > 0.94 && dx < -0.3 ? WHITE : BLUE[clamp(Math.floor(v * 15), 0, 15)];
        if (y <= yBot) {
          for (const ty of [64, 90]) {
            const dT = (y - ty) - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry * 0.86;
            if (Math.abs(dT) < 2.0) col = OUT_D;
            else if (dT >= 2.0 && dT < 5.0) col = BLUE[clamp(Math.floor(Math.max(0.70, v + 0.16) * 15), 0, 15)];
          }
        }
        colBuf[i] = col;
      }
    }
    for (let y = yTop - Math.ceil(ry); y <= yTop + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - yTop) / ry, d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const i = y * S + x; occ[i] = 1;
        colBuf[i] = d > 0.89 ? OUT_D : BLUE[clamp(Math.floor((0.70 - (dx * 0.25 + dy * 0.25)) * 15), 0, 15)];
      }
    }

    // 2. Sculpted golden lightning bolt in right foreground
    for (let y = 36; y <= 145; y++) {
      for (let x = 70; x <= 144; x++) {
        const i = y * S + x;
        if (!boltMask[i]) continue;
        for (const off of [-1, 1, -S, S, -2, 2, -2 * S, 2 * S]) {
          const ni = i + off;
          if (!boltMask[ni] && occ[ni]) colBuf[ni] = OUT_D;
        }
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        let v = 0.76 - ((y - 42) / 99) * 0.44 - ((x - 101) / 40) * 0.20 + dither;
        if (flash > 0.35 && y < 92) v += 0.30 * flash;
        if (y > 110 || x > 122) v -= 0.22;
        occ[i] = 1;
        colBuf[i] = (flash > 0.55 && x >= 88 && x <= 119 && y >= 56 && y <= 108) ? WHITE : GOLD[clamp(Math.floor(v * 13), 0, 13)];
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 96 ? OUT_D : OUT_B;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cachebolt_hi;
},
function(){
const buildpipeline_hi = (() => {
  // ビルド工程　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162b");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);
  const PIPE_OFF = makeRamp([hex("#2a3958"), hex("#4d628c"), hex("#7c96c2")], 6);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function drawStage(cx, cy, done, flash) {
    const rad = 20.8;
    const ramp = done ? GREEN : BLUE;
    const part = done ? 2 : 1;
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const r = Math.hypot(dx, dy) / rad;
        if (r > 1.0) continue;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const diff = clamp((dx / rad) * -0.45 + (dy / rad) * -0.60 + nz * 0.66, 0, 1);
        const spec = Math.pow(clamp((dx / rad) * -0.35 + (dy / rad) * -0.48 + nz * 0.80, 0, 1), 16);
        let v = 0.14 + diff * 0.66 + spec * 0.28 + flash * 0.22 + (r > 0.86 ? -0.18 : 0) + (bayer[(cy + dy) & 3][(cx + dx) & 3] / 16 - 0.5) * 0.05;
        const i = (cy + dy) * S + (cx + dx);
        occ[i] = 1; partBuf[i] = part;
        colBuf[i] = ramp[clamp(Math.floor(v * 15), 0, 15)];
      }
    }
    if (done) {
      // Bold crisp white checkmark
      const segs = [[-9, 1, -2, 8], [-2, 8, 10, -6]];
      for (const [ax, ay, bx, by] of segs) {
        const steps = 28;
        for (let k = 0; k <= steps; k++) {
          const px = Math.round(cx + ax + (bx - ax) * k / steps);
          const py = Math.round(cy + ay + (by - ay) * k / steps);
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            if (Math.hypot(ox, oy) <= 2.35) colBuf[(py + oy) * S + (px + ox)] = WHITE;
          }
        }
      }
    } else if (Math.hypot(-4.5, -5) < 6) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.0) colBuf[(cy - 5 + dy) * S + (cx - 5 + dx)] = dy < 0 ? WHITE : BLUE[12];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    const cy = 80;
    const xs = [37, 80, 123];
    const doneCount = p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.56 ? 2 : p < 0.88 ? 3 : 0;

    for (let seg = 0; seg < 2; seg++) {
      const lit = doneCount > seg + 1 || (doneCount === seg + 1 && p > 0.22 + seg * 0.2);
      for (let y = cy - 5; y <= cy + 5; y++) {
        for (let x = xs[seg] + 18; x <= xs[seg + 1] - 18; x++) {
          const i = y * S + x, ny = (y - cy) / 5;
          occ[i] = 1; partBuf[i] = lit ? 2 : 1;
          colBuf[i] = lit ? GREEN[clamp(Math.floor((0.56 - ny * 0.42) * 14), 0, 14)] : PIPE_OFF[clamp(Math.floor((0.56 - ny * 0.44) * 5), 0, 5)];
        }
      }
    }

    const flashIdx = (p >= 0.16 && p < 0.28) ? 0 : (p >= 0.36 && p < 0.48) ? 1 : (p >= 0.56 && p < 0.68) ? 2 : -1;
    if (flashIdx >= 0) {
      const fx = xs[flashIdx];
      for (const [ox, oy] of [[0, -34], [-16, -28], [16, -28]]) {
        const px = fx + ox, py = cy + oy;
        for (let d = -2; d <= 2; d++) {
          occ[py * S + px + d] = 2; colBuf[py * S + px + d] = d === 0 ? WHITE : GREEN[11];
          occ[(py + d) * S + px] = 2; colBuf[(py + d) * S + px] = d === 0 ? WHITE : GREEN[11];
        }
      }
    }

    for (let i = 0; i < 3; i++) drawStage(xs[i], cy, i < doneCount, flashIdx === i ? 1 : 0);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        data[i] = y > 96 ? OUT_D : (partBuf[n] === 2 ? OUT_G : OUT_B);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return buildpipeline_hi;
},
function(){
const logstream_hi = (() => {
  // ログ出力　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const OUT_D = hex("#0b0f20");
  const OUT_L = hex("#3a4c84");
  const CASING = makeRamp([hex("#141a34"), hex("#222c56"), hex("#3a4a82"), hex("#6a82bc"), hex("#aec4ee")], 12);
  const SCREEN = makeRamp([hex("#090e20"), hex("#101730"), hex("#182348")], 6);
  const CYAN = makeRamp([hex("#1060a6"), hex("#26b2f2"), hex("#7ce4ff"), hex("#dcf8ff")], 8);
  const GREEN = makeRamp([hex("#0d5a32"), hex("#22b862"), hex("#6cf298"), hex("#dcffe4")], 8);

  const x0 = 33, y0 = 16, x1 = 125, y1 = 142;
  const ix0 = 42, iy0 = 28, ix1 = 116, iy1 = 128;

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (rrSDF(x, y, x0, y0, x1, y1, 16) > 0) continue;
      const i = y * S + x; occ[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      let v = 0.45 - ((y - y0) / (y1 - y0)) * 0.28 + dither;
      if (y <= y0 + 5) v = 0.86;
      if (y >= y1 - 8) v = 0.12;
      else if (y >= y1 - 11) v = 0.66;
      baseCol[i] = CASING[clamp(Math.floor(v * 11), 0, 11)];
      if (rrSDF(x, y, ix0, iy0, ix1, iy1, 9) <= 0) {
        baseCol[i] = SCREEN[clamp(Math.floor((0.35 + ((y - iy0) / (iy1 - iy0)) * 0.45 - (y < iy0 + 6 ? 0.25 : 0)) * 5), 0, 5)];
      }
    }
  }
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { outlineBuf[i] = baseCol[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outlineBuf[i] = y > 112 ? OUT_D : OUT_L;
  }
  for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
    const i = y * S + x;
    if (!outlineBuf[i] && y > 125 && occ[i - S] && !occ[i + S]) outlineBuf[i] = OUT_D;
  }

  const barSpecs = [
    { w: 46, g: false }, { w: 32, g: true }, { w: 56, g: false },
    { w: 38, g: true }, { w: 50, g: false }, { w: 30, g: true }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const scrollPx = t * 2; // 6 * 16 = 96px exact seamless wrap over 48 frames
    const slotH = 16;
    data.set(outlineBuf);

    for (let k = -1; k < 8; k++) {
      const by0 = iy0 + 4 + k * slotH - (scrollPx % slotH);
      const realIdx = ((k + Math.floor(scrollPx / slotH)) % barSpecs.length + barSpecs.length) % barSpecs.length;
      const rs = barSpecs[realIdx];
      const bx0 = 49, bx1 = Math.min(ix1 - 5, bx0 + rs.w), by1 = by0 + 9;
      const ramp = rs.g ? GREEN : CYAN;
      for (let y = by0; y <= by1; y++) {
        if (y < iy0 + 3 || y > iy1 - 3) continue;
        for (let x = bx0; x <= bx1; x++) {
          if (rrSDF(x, y, bx0, by0, bx1, by1, 4) > 0) continue;
          let v = 0.56 - ((y - by0) / 9) * 0.42;
          if (y <= by0 + 2) v = 0.88;
          if (y <= iy0 + 8 || y >= iy1 - 8) v = 0.14;
          data[y * S + x] = ramp[clamp(Math.floor(v * 7), 0, 7)];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return logstream_hi;
},
function(){
const healthcheck_hi = (() => {
  // 稼働ヘルスチェック　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0b0f20");
  const OUT_L = hex("#3a4c84");
  const BEZEL = makeRamp([hex("#151c38"), hex("#26325e"), hex("#3e508c"), hex("#6f85c4"), hex("#b2c6f0")], 12);
  const DIAL = makeRamp([hex("#0a1024"), hex("#111a38"), hex("#19264e"), hex("#233464")], 8);
  const PULSE = makeRamp([hex("#105832"), hex("#22b862"), hex("#6cf298"), hex("#e2ffea"), hex("#ffffff")], 12);

  const cx = 79, cy = 79, outerR = 62, innerR = 50.5;
  function ekgY(x) {
    if (x < 52) return cy;
    if (x < 61) return cy - (x - 52) * 1.4;
    if (x < 71) return cy - 12.6 + (x - 61) * 4.4;
    if (x < 80) return cy + 31.4 - (x - 71) * 8.2;
    if (x < 89) return cy - 42.4 + (x - 80) * 7.2;
    if (x < 99) return cy + 22.4 - (x - 89) * 2.24;
    return cy;
  }

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  for (let y = 14; y <= 144; y++) {
    for (let x = 14; x <= 144; x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > outerR) continue;
      const i = y * S + x; occ[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      if (d > innerR) {
        const lit = clamp(0.55 - (dx * 0.42 + dy * 0.68) / outerR * 0.52 + dither, 0, 1);
        baseCol[i] = BEZEL[clamp(Math.floor(lit * 11), 0, 11)];
      } else if (d > innerR - 2.2) {
        baseCol[i] = OUT_D;
      } else {
        const dv = 0.25 + (1 - d / innerR) * 0.45 - (dy < -25 ? 0.16 : 0) + dither * 0.5;
        let col = DIAL[clamp(Math.floor(dv * 7), 0, 7)];
        const gl = (dx + 18) * 0.5 + (dy + 16);
        if (gl > -24 && gl < -8 && dy < 0) col = mixCol(col, BEZEL[8], 0.18);
        baseCol[i] = col;
      }
    }
  }
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { outlineBuf[i] = baseCol[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outlineBuf[i] = y > 106 ? OUT_D : OUT_L;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 19) % N) / N;
    data.set(outlineBuf);

    const scanX = 30 + Math.min(1, p / 0.72) * 90;
    const lampLit = p >= 0.68 && p < 0.94;
    let prevY = ekgY(34);
    for (let x = 34; x <= 120; x++) {
      const yy = ekgY(x);
      const yMin = Math.floor(Math.min(prevY, yy)), yMax = Math.ceil(Math.max(prevY, yy));
      const ds = scanX - x;
      const col = (ds >= 0 && ds < 9) ? WHITE : (ds >= 9 && ds < 26 ? PULSE[8] : (ds < 0 ? PULSE[2] : PULSE[5]));
      for (let y = yMin; y <= yMax; y++) {
        for (let oy = -2; oy <= 2; oy++) for (let ox = -1; ox <= 1; ox++) {
          const tx = x + ox, ty = y + oy;
          if (Math.hypot(tx - cx, ty - cy) < innerR - 3.0) {
            data[ty * S + tx] = oy === 0 ? col : mixCol(data[ty * S + tx], col, 0.55);
          }
        }
      }
      prevY = yy;
    }

    if (p < 0.76) {
      const sx = Math.round(scanX), sy = Math.round(ekgY(scanX));
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2 && Math.hypot(sx + dx - cx, sy + dy - cy) < innerR - 2.6) {
          data[(sy + dy) * S + (sx + dx)] = d < 2.6 ? WHITE : PULSE[7];
        }
      }
    }

    const lx = 117, ly = 79;
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 7.4) continue;
      data[(ly + dy) * S + (lx + dx)] = lampLit ? (d < 3.4 ? WHITE : (d < 5.8 ? PULSE[8] : PULSE[5])) : (d < 3.5 ? PULSE[4] : PULSE[1]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return healthcheck_hi;
},
function(){
const loadbalancer_hi = (() => {
  // 負荷分散　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162e");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const LED_GREEN = hex("#26e088");

  function routePt(u, boxIdx) {
    const ty = [40, 80, 120][boxIdx];
    const x0 = 35, y0 = 80, x1 = 73, y1 = 80, x2 = 68, y2 = ty, x3 = 108, y3 = ty;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  const pipeOcc = new Uint8Array(S * S);
  const pipeCol = new Uint32Array(S * S);
  for (let b = 0; b < 3; b++) {
    for (let i = 0; i <= 140; i++) {
      const [px, py] = routePt(i / 140, b);
      for (let y = Math.floor(py - 5.2); y <= Math.ceil(py + 5.2); y++) {
        for (let x = Math.floor(px - 5.2); x <= Math.ceil(px + 5.2); x++) {
          const dy = y - py;
          if (Math.hypot(x - px, dy) > 5.2) continue;
          const idx = y * S + x;
          pipeOcc[idx] = 1; pipeCol[idx] = BLUE[clamp(Math.floor((0.56 - (dy / 5.2) * 0.44) * 13), 0, 13)];
        }
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeBox = Math.floor(t / 16);
    const localP = (t % 16) / 16;
    occ.set(pipeOcc); colBuf.set(pipeCol); data.fill(0);

    if (localP < 0.72) {
      const u = localP / 0.72;
      for (let lag = 0; lag < 12; lag++) {
        const lu = Math.max(0, u - lag * 0.02);
        const [px, py] = routePt(lu, activeBox);
        const rad = lag < 4 ? 5.6 : 3.8;
        const col = lag < 5 ? WHITE : BLUE[12];
        for (let y = Math.floor(py - rad); y <= Math.ceil(py + rad); y++) {
          for (let x = Math.floor(px - rad); x <= Math.ceil(px + rad); x++) {
            const i = y * S + x;
            if (Math.hypot(x - px, y - py) <= rad && occ[i]) colBuf[i] = col;
          }
        }
      }
    }

    // Left inlet sphere
    const inGlow = localP < 0.22;
    for (let dy = -21; dy <= 21; dy++) for (let dx = -21; dx <= 21; dx++) {
      const r = Math.hypot(dx, dy) / 20.8;
      if (r > 1.0) continue;
      const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
      const diff = clamp((dx / 20.8) * -0.45 + (dy / 20.8) * -0.60 + nz * 0.66, 0, 1);
      const i = (80 + dy) * S + (33 + dx);
      occ[i] = 1;
      colBuf[i] = (inGlow && r < 0.48) || Math.hypot(dx + 6.5, dy + 7) < 4.5 ? WHITE : BLUE[clamp(Math.floor((0.18 + diff * 0.76) * 15), 0, 15)];
    }

    // Right three server boxes
    const boxYs = [[26, 54], [66, 94], [106, 134]];
    for (let b = 0; b < 3; b++) {
      const [y0, y1] = boxYs[b], x0 = 106, x1 = 142;
      const lit = b === activeBox && localP >= 0.64;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (rrSDF(x, y, x0, y0, x1, y1, 6.5) > 0) continue;
          let v = (lit ? 0.80 : 0.52) - ((y - y0) / 28) * 0.34;
          if (y <= y0 + 4) v += 0.24;
          if (y >= y1 - 5) v -= 0.24;
          const i = y * S + x; occ[i] = 1; colBuf[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
        }
      }
      const dotCol = lit ? WHITE : (b === activeBox ? LED_GREEN : BLUE[12]);
      for (let y = y0 + 11; y <= y0 + 16; y++) for (let x = x0 + 8; x <= x0 + 13; x++) colBuf[y * S + x] = dotCol;
      for (let y = y0 + 12; y <= y0 + 15; y++) for (let x = x0 + 19; x <= x1 - 7; x++) colBuf[y * S + x] = lit ? WHITE : BLUE[1];
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 106 ? OUT_D : OUT_B;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return loadbalancer_hi;
},
function(){
const envconfig_hi = (() => {
  // 環境変数設定　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0d152c");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#6c3a0a");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const TRACK = hex("#0e2252");
  const KNOB = makeRamp([hex("#8ba4cc"), hex("#c6d6ee"), hex("#f2f6ff"), hex("#ffffff")], 8);
  const GOLD = makeRamp([hex("#7a3a08"), hex("#be6c10"), hex("#eeaa20"), hex("#ffda4a"), hex("#fff2a2"), hex("#ffffff")], 14);

  const x0 = 21, y0 = 21, x1 = 111, y1 = 130;
  const docOcc = new Uint8Array(S * S);
  const docCol = new Uint32Array(S * S);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (rrSDF(x, y, x0, y0, x1, y1, 14) > 0) continue;
      const i = y * S + x; docOcc[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      let v = 0.56 - ((y - y0) / (y1 - y0)) * 0.34 + dither;
      if (y <= y0 + 5) v += 0.24;
      if (y >= y1 - 8) v -= 0.28;
      else if (x >= x1 - 5) v -= 0.16;
      docCol[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
      if (x >= x1 - 24 && y <= y0 + 24 && Math.abs((x - (x1 - 24)) + (y - y0) - 24) <= 2.2) {
        docCol[i] = BLUE[13];
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    occ.set(docOcc); colBuf.set(docCol); partBuf.fill(0); data.fill(0);

    // Two opposite-sliding knob tracks
    const slide = Math.sin(u + 1.0) * 18.8;
    const tracks = [{ y: 56, kx: 66 + Math.round(slide) }, { y: 89, kx: 66 - Math.round(slide) }];
    for (const tr of tracks) {
      for (let y = tr.y - 5; y <= tr.y + 5; y++) {
        for (let x = 35; x <= 97; x++) {
          if (rrSDF(x, y, 35, tr.y - 5, 97, tr.y + 5, 4.5) > 0) continue;
          const i = y * S + x;
          colBuf[i] = x <= tr.kx ? (y < tr.y ? BLUE[12] : BLUE[9]) : (y >= tr.y + 3 ? BLUE[9] : TRACK);
        }
      }
      for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.8) continue;
        const i = (tr.y + dy) * S + (tr.kx + dx);
        colBuf[i] = d > 9.4 ? OUT_D : KNOB[clamp(Math.floor((0.68 - (dx * 0.35 + dy * 0.65) / 11) * 7), 0, 7)];
      }
    }

    // Golden key overlapping lower-right
    const keyFlash = (t >= 10 && t <= 18) ? Math.sin(((t - 10) / 8) * Math.PI) : 0;
    const kCx = 99, kCy = 108;
    const keyMask = new Uint8Array(S * S);
    for (let y = 89; y <= 130; y++) for (let x = 80; x <= 145; x++) {
      const lx = x - kCx, ly = y - kCy;
      const dBow = Math.hypot(lx, ly);
      const inBow = dBow <= 16.0 && dBow >= 6.4;
      const inShaft = Math.abs(ly) <= 4.8 && lx >= 12 && lx <= 40;
      const inT1 = lx >= 28 && lx <= 32.5 && ly >= 4 && ly <= 13;
      const inT2 = lx >= 36 && lx <= 40.5 && ly >= 4 && ly <= 15;
      if (inBow || inShaft || inT1 || inT2) keyMask[y * S + x] = 1;
    }
    for (let y = 87; y <= 132; y++) for (let x = 78; x <= 147; x++) {
      const i = y * S + x;
      if (!keyMask[i]) continue;
      for (const off of [-1, 1, -S, S, -2, 2]) {
        if (!keyMask[i + off] && occ[i + off]) colBuf[i + off] = OUT_D;
      }
      const ly = y - kCy;
      const v = clamp(0.65 - (ly / 12) * 0.44 + keyFlash * 0.32, 0, 1);
      occ[i] = 1; partBuf[i] = 2; colBuf[i] = keyFlash > 0.55 && ly < 1 ? WHITE : GOLD[clamp(Math.floor(v * 13), 0, 13)];
    }
    if (keyFlash > 0.35) {
      for (let d = -4; d <= 4; d++) {
        occ[87 * S + 132 + d] = 2; colBuf[87 * S + 132 + d] = Math.abs(d) <= 1 ? WHITE : GOLD[10];
        occ[(87 + d) * S + 132] = 2; colBuf[(87 + d) * S + 132] = Math.abs(d) <= 1 ? WHITE : GOLD[10];
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occ[i - 1] === 1) n = i - 1;
      else if (occ[i + 1] === 1) n = i + 1;
      else if (occ[i - S] === 1) n = i - S;
      else if (occ[i + S] === 1) n = i + S;
      if (!n) continue;
      data[i] = partBuf[n] === 2 ? OUT_G : (y > 110 ? OUT_D : OUT_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return envconfig_hi;
}
]);
