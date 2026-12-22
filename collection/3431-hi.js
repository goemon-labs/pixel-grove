window.pixelBatch("3431-hi",[
function(){
const delivery_rover_bot_hi = (() => {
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

  const WHITE = ["#7a88a4","#a4b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const CYAN = ["#0e5fa6","#229ee6","#66dcff","#ccf6ff","#ffffff"].map(hex);
  const TIRE = ["#121422","#262c40","#424b66","#687696","#9aa8c4"].map(hex);
  const VISOR = ["#0b0d17","#182034","#283856"].map(hex);
  const FLAG = ["#7a2610","#d85622","#ff983c","#ffd678"].map(hex);
  const OUT_D = hex("#161528");

  const bufCol = new Uint32Array(S * S);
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
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = (t % 6 === 0 || t % 6 === 3) ? -2 : 0;
    const rot = phase;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Rear safety flag pole & fluttering orange pennant (no text)
    for (let y = 24; y <= 68; y++) {
      pset(34, y + oy, y < 38 ? WHITE[5] : TIRE[3]);
      pset(35, y + oy, TIRE[2]);
      pset(36, y + oy, TIRE[1]);
    }
    for (let i = 0; i < 24; i++) {
      const wave = Math.sin(phase * 2 - i * 0.28) * 3.0;
      const fy = 26 + oy + wave;
      const fh = i < 16 ? 10 : Math.max(2, (24 - i) * 1.25);
      for (let dy = 0; dy < fh; dy++) {
        pset(37 + i, fy + dy, rampC(FLAG, clamp(0.88 - (dy / fh) * 0.55 - i * 0.015, 0, 1), 37 + i, fy + dy));
      }
    }
    commit();

    // Cute rounded boxy white & cyan cargo rover body (right-facing)
    for (let y = 59; y <= 112; y++) {
      let xL = 22, xR = 139;
      if (y < 66) { const d = 66 - y; xL = 22 + d * 1.4; xR = 139 - d * 1.8; }
      else if (y > 105) { const d = y - 105; xL = 22 + d; xR = 139 - d; }
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const fy = (y - 59) / 53;
        if (y >= 102) {
          pset(x, y + oy, rampC(TIRE, 0.34 - (y - 102) * 0.03, x, y));
          continue;
        }
        if (y >= 70 && y <= 75) {
          pset(x, y + oy, rampC(CYAN, 0.72 - (y - 70) * 0.12 - (x === 103 ? 0.3 : 0), x, y));
          continue;
        }
        if (y >= 92 && y <= 96 && x >= 27 && x <= 102) {
          pset(x, y + oy, rampC(CYAN, 0.72 - (y - 92) * 0.14, x, y));
          continue;
        }
        let v = 0.96 - fy * 0.52;
        if (x <= xL + 4) v += 0.06;
        if (x === 103 && y > 62 && y < 101) v = 0.18;
        if (x === 104 && y > 62 && y < 101) v += 0.08;
        pset(x, y + oy, rampC(WHITE, clamp(v, 0, 1), x, y, 0.34));
      }
    }

    // Black front visor face screen (right side) with gently waving blue line!
    for (let y = 68; y <= 94; y++) {
      const xR = y < 74 ? 134 + (y - 68) : 139;
      for (let x = 107; x <= xR; x++) {
        if ((y === 68 || y === 94) && x >= xR - 1) continue;
        pset(x, y + oy, VISOR[y < 72 ? 1 : 0]);
      }
    }
    for (let x = 110; x <= 135; x++) {
      const wy = 81 + oy + Math.sin((x - 110) * 0.28 - phase * 2) * 4.5;
      for (let dy = -1; dy <= 1; dy++) {
        pset(x, wy + dy, dy === 0 ? CYAN[4] : CYAN[2]);
      }
    }
    // Visor top glass highlight
    for (let x = 110; x <= 122; x++) pset(x, 71 + oy, x < 115 ? WHITE[5] : CYAN[2]);
    // Rear red/orange brake light bar
    for (let y = 84; y <= 91; y++) {
      pset(22, y + oy, y < 88 ? FLAG[2] : FLAG[1]);
      pset(23, y + oy, FLAG[0]);
    }
    commit();

    // 3 far-side wheels peeking cleanly behind body (making 6 wheels total!)
    for (const bx of [41, 82, 123]) {
      for (let dy = -9; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          if (Math.hypot(dx, dy) > 10.2) continue;
          pset(bx + dx, 110 + dy, TIRE[dy < 0 ? 1 : 0]);
        }
      }
    }
    commit();

    // 3 big foreground near wheels rotating smoothly
    for (let i = 0; i < 3; i++) {
      const wx = 38 + i * 42, wy = 121, R = 12.2;
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > R) continue;
          const ang = Math.atan2(dy, dx) - rot - i * 0.5;
          if (d <= 5.2) {
            const spoke = Math.sin(ang * 2) > 0.25;
            pset(wx + dx, wy + dy, spoke ? CYAN[2] : rampC(TIRE, 0.72 - dy * 0.04, wx + dx, wy + dy));
          } else {
            const tread = Math.sin(ang * 8) > 0.15;
            const v = tread ? 0.42 - (dy / R) * 0.24 : 0.18 - (dy / R) * 0.14;
            pset(wx + dx, wy + dy, rampC(TIRE, clamp(v, 0, 1), wx + dx, wy + dy));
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
return delivery_rover_bot_hi;
},
function(){
const medical_nanopod_hi = (() => {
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7a88a4","#a4b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const MINT = ["#2e6652","#4e9c7c","#8ad8b2","#cef6da","#f2fff6"].map(hex);
  const SCAN = ["#16804c","#2ee084","#7effb4","#dcffe8","#ffffff"].map(hex);
  const DARK = ["#1a2e34","#2d4e56","#48747c"].map(hex);
  const OUT_D = hex("#141c24");

  const bufCol = new Uint32Array(S * S);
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
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const scanX = Math.round(82 + Math.sin(phase) * 40);

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Pedestal support base block under sleek medical bed
    for (let y = 104; y <= 124; y++) {
      const hw = y < 116 ? 39 : 48;
      for (let dx = -hw; dx <= hw; dx++) {
        if (y >= 111 && y <= 114 && Math.abs(dx) <= 29) {
          pset(82 + dx, y, y === 111 ? SCAN[2] : SCAN[1]);
        } else {
          const v = 0.72 - ((y - 104) / 20) * 0.56 - (dx / hw) * 0.14;
          pset(82 + dx, y, rampC(DARK, clamp(v, 0, 1), 82 + dx, y));
        }
      }
    }
    commit();

    // Smooth futuristic bed / irradiation deck platform (NO person!)
    for (let y = 89; y <= 106; y++) {
      const xL = y < 94 ? 22 - (y - 89) : 17;
      const xR = y < 94 ? 142 + (y - 89) : 147;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y <= 92) {
          pset(x, y, x < 92 ? rampC(WHITE, 0.96 - (y - 89) * 0.08, x, y) : rampC(MINT, 0.88 - (y - 89) * 0.08, x, y));
        } else if (y <= 96) {
          pset(x, y, rampC(MINT, 0.76 - (y - 93) * 0.12, x, y));
        } else {
          let v = 0.76 - ((y - 96) / 10) * 0.44 - (x === 36 || x === 128 ? 0.3 : 0);
          pset(x, y, rampC(WHITE, clamp(v, 0, 1), x, y));
        }
      }
    }
    // Slight angled headrest pillow at left end
    for (let x = 25; x <= 46; x++) {
      const h = x < 37 ? 5 : 3;
      for (let dy = 0; dy < h; dy++) {
        pset(x, 88 - dy, dy >= h - 2 ? WHITE[5] : MINT[2]);
      }
    }
    // Left curved emitter housing pillar
    for (let y = 57; y <= 92; y++) {
      for (let x = 22; x <= 32; x++) {
        pset(x, y, rampC(WHITE, 0.85 - (x - 22) * 0.045 - (y - 57) * 0.008, x, y));
      }
    }
    commit();

    // Back half of smooth sliding arch scanner halo behind the bed
    for (let dy = -48; dy <= 0; dy++) {
      const rx = 12, ry = 48;
      for (let dx = -rx; dx <= 0; dx++) {
        const dOut = Math.hypot(dx / rx, dy / ry);
        const dIn = Math.hypot(dx / 5.2, dy / 39.5);
        if (dOut > 1.0 || dIn < 1.0) continue;
        pset(scanX + dx, 92 + dy, rampC(MINT, clamp(0.84 - (dy + 48) * 0.012, 0, 1), scanX + dx, 92 + dy));
      }
    }
    commit();

    // Glowing translucent green vertical scan laser curtain sweeping left <-> right
    for (let y = 52; y <= 88; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        const ad = Math.abs(dx) / 4;
        if (ad > 0.35 && bayer(scanX + dx, y) > (1 - ad) * 0.9) continue;
        gset(scanX + dx, y, ad < 0.28 ? SCAN[4] : ad < 0.62 ? SCAN[2] : SCAN[1]);
      }
    }
    // Floating shimmering medical nanotech light motes trailing scanner arch
    for (let i = 0; i < 10; i++) {
      const mx = scanX + Math.sin(phase * 2 + i * 1.3) * 14 - (Math.cos(phase) > 0 ? 7 : -7);
      const my = 56 + ((i * 9 + t * 2) % 30);
      gset(mx, my, i % 2 === 0 ? SCAN[4] : SCAN[2]);
      if (i % 3 === 0) gset(mx + 1, my, SCAN[1]);
    }

    // Main outer sleek white & pale-mint fixed upper canopy arch rail
    for (let x = 23; x <= 141; x++) {
      const u = (x - 82) / 59;
      const archY = Math.round(35 + u * u * 16);
      for (let dy = 0; dy <= 10; dy++) {
        if (dy <= 4) pset(x, archY + dy, rampC(WHITE, 0.96 - dy * 0.14, x, archY + dy));
        else pset(x, archY + dy, rampC(MINT, 0.85 - (dy - 5) * 0.14, x, archY + dy));
      }
    }
    // Right curved arch pillar support anchoring canopy rail to bed
    for (let y = 51; y <= 92; y++) {
      for (let x = 132; x <= 141; x++) {
        pset(x, y, rampC(WHITE, 0.82 - (x - 132) * 0.055 - (y - 51) * 0.006, x, y));
      }
    }
    commit();

    // Front glowing half of sliding white & green ring scanner hood
    for (let dy = -48; dy <= 2; dy++) {
      const rx = 13, ry = 48;
      for (let dx = -2; dx <= rx; dx++) {
        const dOut = Math.hypot(dx / rx, dy / ry);
        const dIn = Math.hypot(dx / 5.5, dy / 39);
        if (dOut > 1.0 || dIn < 1.0) continue;
        if (dx <= 2) {
          pset(scanX + dx, 92 + dy, dx <= 0 ? SCAN[3] : SCAN[2]);
        } else {
          const v = 0.86 - (dx / rx) * 0.36 - ((dy + 48) / 50) * 0.24;
          pset(scanX + dx, 92 + dy, rampC(MINT, clamp(v, 0, 1), scanX + dx, 92 + dy));
        }
      }
    }
    // Bright apex pulse indicator strip on top of moving arch
    for (let dx = -2; dx <= 3; dx++) {
      pset(scanX + dx, 42, SCAN[dx === 0 ? 4 : 2]);
      pset(scanX + dx, 43, SCAN[2]);
    }
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medical_nanopod_hi;
},
function(){
const teleport_pad_device_hi = (() => {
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

  const SIL = ["#202638","#3b4660","#627292","#90a2be","#bccadd","#e2eaf6","#ffffff"].map(hex);
  const PORTAL = ["#0d4682","#1a8ede","#5cd8ff","#caf6ff","#ffffff"].map(hex);
  const OUT_D = hex("#14172a");

  const bufCol = new Uint32Array(S * S);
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
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function drawCurvedPillar(baseX, baseY, leanDir, height, litPulse) {
    for (let j = 0; j <= height; j++) {
      const u = j / height;
      const cx = baseX + Math.sin(u * Math.PI * 0.72) * 18 * leanDir;
      const cy = baseY - j;
      const hw = u < 0.14 ? 7 : u > 0.85 ? 4.5 : 5.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const isRail = (leanDir < 0 && dx >= 1 && dx <= 3) || (leanDir > 0 && dx <= -1 && dx >= -3) || (leanDir === 0 && Math.abs(dx) <= 1);
        if (isRail && j > 8 && j < height - 5) {
          pset(cx + dx, cy, litPulse > 0.45 ? PORTAL[4] : PORTAL[2]);
        } else {
          const v = 0.78 - (dx / hw) * 0.42 - u * 0.1;
          pset(cx + dx, cy, rampC(SIL, clamp(v, 0, 1), cx + dx, cy));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const beamAmt = Math.sin(phase) * 0.5 + 0.5;
    const beamH = 26 + Math.round(beamAmt * 66);
    const cx = 82;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Back center curved emitter pillar (#1 of 3)
    drawCurvedPillar(cx, 102, 0, 72, beamAmt);
    commit();

    // Stepped circular silver teleport platform pad (NO floor!)
    for (let dy = -16; dy <= 23; dy++) {
      const rx = 59, ry = 19.5;
      const y = 122 + dy;
      for (let dx = -rx; dx <= rx; dx++) {
        if (dy > 0 && Math.hypot(dx / rx, (dy - 2) / ry) > 1.0) continue;
        if (dy <= 0 && Math.hypot(dx / rx, dy / (ry - 4)) > 1.0) continue;
        if (dy >= 5 && dy <= 9 && Math.abs(dx) < 52 && Math.abs(dx) % 18 <= 2) {
          pset(cx + dx, y, PORTAL[3]);
          continue;
        }
        const v = dy < 0 ? 0.80 - (dx / rx) * 0.18 : 0.62 - (dx / rx) * 0.34 - (dy / 23) * 0.34;
        pset(cx + dx, y, rampC(SIL, clamp(v, 0, 1), cx + dx, y));
      }
    }
    // Upper inner stepped glowing teleport disc
    for (let dy = -14; dy <= 14; dy++) {
      const rx = 45, ry = 14;
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        if (d > 0.85) pset(cx + dx, 110 + dy, rampC(SIL, dy < 0 ? 0.90 : 0.34, cx + dx, 110 + dy));
        else if (d > 0.66) pset(cx + dx, 110 + dy, beamAmt > 0.3 ? PORTAL[3] : PORTAL[2]);
        else if (d > 0.38) pset(cx + dx, 110 + dy, PORTAL[0]);
        else pset(cx + dx, 110 + dy, beamAmt > 0.3 ? PORTAL[4] : PORTAL[2]);
      }
    }
    commit();

    // Swirling translucent rising cyan teleportation light column (no outline, Bayer dither!)
    for (let j = 0; j < beamH; j++) {
      const y = 110 - j;
      if (y < 14) break;
      const frac = j / Math.max(1, beamH - 1);
      const hw = Math.max(6, 25 - frac * 6.5 + Math.sin(phase * 2 + j * 0.16) * 3.0);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ad = Math.abs(dx) / hw;
        if (ad > 1) continue;
        const swirl = Math.sin(j * 0.19 - phase * 2 + dx * 0.15);
        const edge = ad > 0.82;
        if (edge || swirl > 0.68) {
          if (frac > 0.8 && bayer(cx + dx, y) > (1 - frac) * 4.5) continue;
          gset(cx + dx, y, swirl > 0.68 ? PORTAL[4] : PORTAL[3]);
        } else {
          const dens = (1 - frac * 0.55) * (0.28 + (1 - ad) * 0.42);
          if (bayer(cx + dx, y) < dens) gset(cx + dx, y, ad < 0.32 ? PORTAL[4] : PORTAL[2]);
        }
      }
    }
    // Orbiting energy sparkles spiraling upward
    for (let s = 0; s < 10; s++) {
      const u = ((t * 2 + s * 2.4) % 24) / 24;
      const sy = Math.round(108 - u * 78);
      const sx = Math.round(cx + Math.sin(u * Math.PI * 4 + s * 0.9) * 25);
      if (sy >= 20) {
        gset(sx, sy, PORTAL[4]);
        gset(sx + 1, sy, PORTAL[2]);
        gset(sx, sy + 1, PORTAL[2]);
      }
    }

    // Left & right foreground curved silver emitter pillars (#2 & #3)
    drawCurvedPillar(34, 113, 1, 70, beamAmt);
    commit();
    drawCurvedPillar(130, 113, -1, 70, beamAmt);
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teleport_pad_device_hi;
},
function(){
const gravity_stabilizer_hi = (() => {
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const GOLD = ["#4f2b0b","#824a12","#b8741c","#e6a42c","#f9d056","#ffec9e","#fffbe0"].map(hex);
  const OBS = ["#141624","#24283e","#3d4462","#5e688c","#8a96ba"].map(hex);
  const CORE = ["#0c3c94","#1c7ce0","#58c4ff","#c0f0ff","#ffffff"].map(hex);
  const OUT_D = hex("#100e1c");

  const colBuf = new Uint32Array(S * S);
  const zBuf = new Float32Array(S * S);

  function zplot(x, y, z, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    if (z > zBuf[i]) {
      zBuf[i] = z;
      colBuf[i] = c;
    }
  }

  function drawRing3D(R, thick, ax, ay, az, isGoldDom) {
    const cax = Math.cos(ax), sax = Math.sin(ax);
    const cay = Math.cos(ay), say = Math.sin(ay);
    const caz = Math.cos(az), saz = Math.sin(az);
    const segs = 220;
    const cross = 18;
    for (let i = 0; i < segs; i++) {
      const u = (i / segs) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const isNode = (i % 55 === 0);
      for (let j = 0; j < cross; j++) {
        const v = (j / cross) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const rr = R + cv * thick;
        const lx = rr * cu, ly = rr * su, lz = sv * thick;
        // Rotate X -> Y -> Z
        const y1 = ly * cax - lz * sax, z1 = ly * sax + lz * cax;
        const x2 = lx * cay + z1 * say, z2 = -lx * say + z1 * cay;
        const rx = x2 * caz - y1 * saz, ry = x2 * saz + y1 * caz;
        // Normal
        const nx = cv * cu, ny = cv * su, nz = sv;
        const ny1 = ny * cax - nz * sax, nz1 = ny * sax + nz * cax;
        const nx2 = nx * cay + nz1 * say, nz2 = -nx * say + nz1 * cay;
        const rnx = nx2 * caz - ny1 * saz, rny = nx2 * saz + ny1 * caz;
        const lum = clamp(0.45 + (rnx * -0.42 + rny * -0.58 + nz2 * 0.68) * 0.62, 0, 1);

        const px = Math.round(82 + rx), py = Math.round(82 + ry);
        let c;
        if (isNode && nz2 > 0.08) c = rampC(CORE, clamp(0.55 + lum * 0.45, 0, 1), px, py);
        else if (isGoldDom ? (Math.abs(sv) < 0.70) : (Math.abs(sv) > 0.42)) {
          c = rampC(GOLD, lum, px, py, 0.36);
        } else {
          c = rampC(OBS, lum, px, py, 0.36);
        }
        zplot(px, py, z2, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 3) * 0.5 + 0.5;
    const cx = 82, cy = 82;

    colBuf.fill(0);
    zBuf.fill(-9999);

    // Floating central vivid blue gravity core sphere (NO pedestal!)
    const coreR = 18.5 + pulse * 3.5;
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -23; dx <= 23; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > coreR) continue;
        const z = Math.sqrt(Math.max(0, coreR * coreR - d * d));
        const glow = clamp(1.0 - Math.pow(d / coreR, 1.35) * 0.88 + (dx < -3 && dy < -3 ? 0.16 : 0), 0, 1);
        zplot(cx + dx, cy + dy, z, rampC(CORE, glow, cx + dx, cy + dy, 0.42));
      }
    }

    // 3 interlocking black & gold gyroscopic rings spinning on independent axes!
    drawRing3D(57, 5.8, phase, phase * 0.5 + 0.4, 0.3, true);
    drawRing3D(45, 5.0, 0.8, phase, phase * 0.5, false);
    drawRing3D(33, 4.4, -phase + 0.5, 0.6, phase, true);

    // Copy + crisp 1px dark outline wrapping entire floating assembly
    data.set(colBuf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (colBuf[i]) continue;
        if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT_D;
      }
    }

    // Orbiting blue graviton energy sparks inside rings
    for (let s = 0; s < 6; s++) {
      const a = phase * 2 + (s * Math.PI) / 3;
      const px = Math.round(cx + Math.cos(a) * (23 + pulse * 3));
      const py = Math.round(cy + Math.sin(a) * (23 + pulse * 3));
      if (!data[py * S + px]) {
        data[py * S + px] = CORE[4];
        data[py * S + px + 1] = CORE[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gravity_stabilizer_hi;
},
function(){
const neural_link_chair_hi = (() => {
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

  const CHAIR = ["#141724","#24293d","#3a425c","#566282","#7d8cae"].map(hex);
  const SIL = ["#3c465e","#6e7e9c","#a2b2cc","#d4deee","#f4f7fc","#ffffff"].map(hex);
  const CYAN = ["#0f4e88","#2298e2","#68dcff","#ccf6ff","#ffffff"].map(hex);
  const OUT_D = hex("#10101e");

  const bufCol = new Uint32Array(S * S);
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
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function capsule(x0, y0, x1, y1, r, ramp, boost = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          pset(x, y, rampC(ramp, clamp(0.62 - (y - py) / r * 0.36 - (x - px) / r * 0.14 + boost, 0, 1), x, y));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const sigPos = (t / N) * 1.0;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Three curved rear fiber-optic data cables pulsing cyan signals upward!
    for (let cIdx = 0; cIdx < 3; cIdx++) {
      const xOff = cIdx * 7;
      for (let i = 0; i <= 96; i++) {
        const u = i / 96;
        const cx = 30 + xOff - Math.sin(u * Math.PI) * 12 + u * 36;
        const cy = 118 - u * 88;
        const wave = ((u - sigPos + cIdx * 0.25) % 1 + 1) % 1;
        const col = wave < 0.08 ? CYAN[4] : wave < 0.19 ? CYAN[2] : CYAN[0];
        pset(cx, cy, col);
        pset(cx + 1, cy, col);
        pset(cx + 2, cy, CHAIR[0]);
      }
    }
    commit();

    // Heavy hydraulic pedestal base & pistons
    for (let y = 123; y <= 140; y++) {
      const hw = y < 130 ? 36 : 45;
      for (let dx = -hw; dx <= hw; dx++) {
        const v = 0.72 - ((y - 123) / 17) * 0.56 - (dx / hw) * 0.16;
        pset(82 + dx, y, rampC(CHAIR, clamp(v, 0, 1), 82 + dx, y));
      }
    }
    capsule(63, 123, 63, 96, 5.2, SIL);
    capsule(94, 123, 103, 102, 4.0, SIL);
    commit();

    // Thick arched silver overhead neural-link suspension boom arm
    capsule(39, 98, 39, 38, 5.0, SIL);
    capsule(39, 38, 67, 23, 5.0, SIL);
    capsule(67, 23, 99, 32, 4.8, SIL);
    capsule(99, 32, 99, 54, 3.8, SIL);
    commit();

    // Sleek dark-gray reclining sci-fi chair seat, backrest, headrest & footrest (EMPTY — no person!)
    capsule(44, 58, 66, 102, 10.0, CHAIR);
    // Ribbed backrest upholstery cushions
    for (let k = 0; k < 4; k++) {
      const ry = 66 + k * 9;
      const rx = 48 + k * 4.5;
      capsule(rx - 3, ry - 1, rx + 7, ry + 3, 2.0, CHAIR, 0.16);
    }
    // Headrest pillow pad
    for (let y = 46; y <= 61; y++) {
      for (let x = 39; x <= 57; x++) {
        pset(x, y, rampC(CHAIR, clamp(0.84 - (y - 46) * 0.04 - (x - 39) * 0.02, 0, 1), x, y));
      }
    }
    // Contoured seat cushion
    capsule(62, 101, 111, 101, 8.2, CHAIR, 0.04);
    // Angled legrest & footrest extending right
    capsule(109, 101, 134, 124, 7.2, CHAIR, 0.08);
    // Armrest rail + glowing cyan side console strip
    capsule(71, 87, 103, 87, 3.6, SIL);
    capsule(76, 90, 76, 100, 2.8, SIL);
    for (let x = 79; x <= 98; x++) {
      pset(x, 86, pulse > 0.45 ? CYAN[4] : CYAN[2]);
      pset(x, 87, pulse > 0.45 ? CYAN[3] : CYAN[1]);
    }
    commit();

    // Lowered curved silver neural connection visor descending directly above headrest!
    for (let dy = -7; dy <= 12; dy++) {
      const xL = 75;
      const xR = dy < 2 ? 106 : 99;
      for (let x = xL; x <= xR; x++) {
        if (dy >= 4 && dy <= 9 && x <= 93) {
          pset(x, 55 + dy, rampC(CYAN, clamp(0.55 + pulse * 0.45 - (x - xL) * 0.015, 0, 1), x, 55 + dy));
        } else {
          pset(x, 55 + dy, rampC(SIL, clamp(0.86 - (dy + 7) * 0.036 - (x - xL) * 0.008, 0, 1), x, 55 + dy));
        }
      }
    }
    // Vertical silver hinge rod linking boom -> visor
    for (let y = 39; y <= 50; y++) {
      for (let dx = -2; dx <= 2; dx++) pset(98 + dx, y, SIL[dx < 0 ? 4 : 1]);
    }
    commit();

    // Subtle soft cyan glow motes under visor when active
    if (pulse > 0.35) {
      for (const [gx, gy] of [[78, 72], [85, 75], [92, 72]]) {
        if (!bufCol[gy * S + gx]) {
          bufCol[gy * S + gx] = CYAN[3];
          bufCol[(gy + 1) * S + gx] = CYAN[2];
        }
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neural_link_chair_hi;
},
function(){
const orbital_relay_beacon_hi = (() => {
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7a88a4","#a4b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const ORG = ["#62220a","#9e3a14","#d85e1e","#f48d32","#ffbd62","#ffebba"].map(hex);
  const NAVY = ["#0e1a3a","#1b3670","#2c59a8","#5a94e4","#a6d6ff"].map(hex);
  const RED = ["#5e101c","#a81e2c","#ee3a42","#ff8e88","#ffe8e6"].map(hex);
  const WAVE = ["#2498e6","#76dcff","#d6f8ff"].map(hex);
  const OUT_D = hex("#161428");

  const bufCol = new Uint32Array(S * S);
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
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function drawMiniWing(x0, y0, x1, y1, h) {
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
    if (maxX - minX >= maxY - minY) {
      for (let x = minX; x <= maxX; x++) {
        for (let dy = -h; dy <= h; dy++) {
          if (Math.abs(dy) >= h - 1 || x === minX || x === maxX) pset(x, y0 + dy, WHITE[dy < 0 ? 4 : 1]);
          else if ((x - minX) % 8 === 0 || dy === 0) pset(x, y0 + dy, NAVY[0]);
          else pset(x, y0 + dy, rampC(NAVY, clamp(0.66 - (dy / h) * 0.25, 0, 1), x, y0 + dy));
        }
      }
    } else {
      for (let y = minY; y <= maxY; y++) {
        for (let dx = -h; dx <= h; dx++) {
          if (Math.abs(dx) >= h - 1 || y === minY || y === maxY) pset(x0 + dx, y, WHITE[dx < 0 ? 4 : 1]);
          else if ((y - minY) % 8 === 0 || dx === 0) pset(x0 + dx, y, NAVY[0]);
          else pset(x0 + dx, y, rampC(NAVY, clamp(0.66 - (dx / h) * 0.25, 0, 1), x0 + dx, y));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const cx = 82 + Math.round(Math.sin(phase) * 3.0);
    const cy = 91 + Math.round(Math.cos(phase) * 2.2);
    const lx = cx, ly = cy - 52;
    const lampOn = (t % 12) < 6;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Expanding concentric cyan radio wave rings radiating from top red lamp!
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const u = ((t + rIdx * 12) % N) / N;
      const rad = 11 + u * 35;
      if (rad > 44) continue;
      for (let a = 0; a < 96; a++) {
        const ang = (a / 96) * Math.PI * 2;
        const wx = Math.round(lx + Math.cos(ang) * rad);
        const wy = Math.round(ly + Math.sin(ang) * rad * 0.85);
        if (wy < 6 || wy >= S - 6 || wx < 6 || wx >= S - 6) continue;
        if (u > 0.62 && bayer(wx, wy) > (1 - u) * 2.4) continue;
        gset(wx, wy, u < 0.35 ? WAVE[2] : u < 0.68 ? WAVE[1] : WAVE[0]);
        if (u < 0.45) gset(wx + 1, wy, WAVE[1]);
      }
    }

    // 4 compact solar wings mounted on cross booms
    drawMiniWing(cx - 56, cy, cx - 23, cy, 9);
    drawMiniWing(cx + 23, cy, cx + 56, cy, 9);
    drawMiniWing(cx, cy + 23, cx, cy + 50, 9);
    drawMiniWing(cx - 48, cy - 23, cx - 26, cy - 23, 7);
    commit();

    // White & orange cross-shaped antenna arms framing hub
    for (let x = cx - 58; x <= cx + 58; x++) {
      pset(x, cy - 1, WHITE[5]);
      pset(x, cy, WHITE[3]);
      pset(x, cy + 1, WHITE[1]);
    }
    for (let y = cy - 50; y <= cy + 52; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        pset(cx + dx, y, y < cy ? rampC(ORG, 0.72 - dx * 0.16, cx + dx, y) : rampC(WHITE, 0.72 - dx * 0.18, cx + dx, y));
      }
    }
    for (let x = cx - 26; x <= cx + 26; x++) {
      pset(x, cy - 24, ORG[4]); pset(x, cy - 23, ORG[3]); pset(x, cy - 22, ORG[1]);
    }
    for (let x = cx - 18; x <= cx + 18; x++) {
      pset(x, cy - 35, WHITE[4]); pset(x, cy - 34, WHITE[2]);
    }
    commit();

    // Central white & orange octagonal space relay module hub
    for (let dy = -21; dy <= 21; dy++) {
      const hw = Math.abs(dy) > 13 ? 13 + (21 - Math.abs(dy)) : 21;
      for (let dx = -hw; dx <= hw; dx++) {
        if (Math.abs(dy) <= 5) {
          pset(cx + dx, cy + dy, rampC(ORG, clamp(0.84 - (dy + 5) * 0.05 - (dx / hw) * 0.25, 0, 1), cx + dx, cy + dy));
        } else {
          pset(cx + dx, cy + dy, rampC(WHITE, clamp(0.88 - (dy + 21) * 0.015 - (dx / hw) * 0.25, 0, 1), cx + dx, cy + dy));
        }
      }
    }
    for (const sx of [cx - 10, cx + 10]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) <= 2) pset(sx + dx, cy + dy, NAVY[0]);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) pset(cx + dx, cy + dy, lampOn ? WAVE[2] : WAVE[1]);
      }
    }
    commit();

    // Top blinking red signal beacon ball!
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy) / 9;
        if (d > 1.0) continue;
        const v = lampOn ? clamp(1.0 - Math.hypot(dx / 9 + 0.25, dy / 9 + 0.25) * 0.72, 0, 1) : clamp(0.45 - d * 0.35, 0, 1);
        pset(lx + dx, ly + dy, rampC(RED, v, lx + dx, ly + dy));
      }
    }
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orbital_relay_beacon_hi;
},
function(){
const lunar_habitat_dome_hi = (() => {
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

  const WHITE = ["#7a88a4","#a4b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const RIB = ["#2b3348","#4d5a78","#7584a2","#a2b1cb","#d2dceb"].map(hex);
  const NAVY = ["#0e1a3a","#1b3670","#2c59a8","#5a94e4","#a6d6ff"].map(hex);
  const WARM = ["#7c3410","#cc681c","#ffac3c","#ffea88","#fff9cf"].map(hex);
  const GREEN = ["#144d2a","#2a944f","#58e882","#c8ffd4"].map(hex);
  const OUT_D = hex("#161528");

  const baseCol = new Uint32Array(S * S);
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
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Compact attached solar panel wing extending upper-right off habitat base (NO ground/stars!)
    for (let y = 73; y <= 104; y++) {
      const x0 = 114 + Math.round((104 - y) * 0.25);
      const x1 = 143 + Math.round((104 - y) * 0.25);
      for (let x = x0; x <= x1; x++) {
        if (y <= 74 || y >= 103 || x <= x0 + 1 || x >= x1 - 1) pset(x, y, RIB[y < 85 ? 3 : 1]);
        else if ((y - 73) % 8 === 0 || (x - x0) % 9 === 0) pset(x, y, NAVY[0]);
        else pset(x, y, rampC(NAVY, clamp(0.68 - (x - x0) * 0.015 - (y - 73) * 0.012, 0, 1), x, y));
      }
    }
    for (let y = 100; y <= 104; y++) {
      for (let x = 102; x <= 125; x++) pset(x, y, RIB[y < 102 ? 3 : 1]);
    }
    commit();

    // Large faceted white polygonal lunar habitat dome with silver-gray reinforcement ribs
    const cx = 73, baseY = 121, rx = 47, ry = 59;
    for (let dy = -ry; dy <= 0; dy++) {
      const u = dy / ry;
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let dx = -hw; dx <= hw; dx++) {
        const ribDist = Math.abs(Math.abs(dx) - hw * 0.46);
        const onRib = ribDist < 2.6 || Math.abs(dx) <= 2.2 || Math.abs(dy + 20) <= 1.8 || Math.abs(dy + 41) <= 1.8;
        if (onRib) {
          const rv = 0.66 - (dx / (hw || 1)) * 0.36 - (dy / ry) * 0.22;
          pset(cx + dx, baseY + dy, rampC(RIB, clamp(rv, 0, 1), cx + dx, baseY + dy));
        } else {
          const nx = dx / rx, ny = dy / ry;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const dot = nx * -0.45 + ny * -0.52 + nz * 0.72;
          pset(cx + dx, baseY + dy, rampC(WHITE, clamp(0.28 + dot * 0.72, 0, 1), cx + dx, baseY + dy, 0.34));
        }
      }
    }
    // Armored circular metal foundation skirt rim
    for (let y = 115; y <= 129; y++) {
      const hw = y > 125 ? 45 : 49;
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.72 - (dx / hw) * 0.32 - ((y - 115) / 14) * 0.38;
        if (y === 115) v += 0.2;
        if (y === 122 && Math.abs(dx) % 12 === 0) v = 0.14;
        pset(cx + dx, y, rampC(RIB, clamp(v, 0, 1), cx + dx, y));
      }
    }
    // Top roof comms mast antenna
    for (let y = 37; y <= 62; y++) {
      pset(cx - 1, y, RIB[4]); pset(cx, y, RIB[2]); pset(cx + 1, y, RIB[1]);
    }
    for (let dx = -6; dx <= 6; dx++) pset(cx + dx, 50, RIB[3]);
    commit();

    // Protruding front-left cylindrical airlock tunnel hatch
    for (let y = 101; y <= 130; y++) {
      for (let x = 20; x <= 51; x++) {
        if (y === 101 && (x <= 21 || x >= 50)) continue;
        if (x === 35 || x === 43) { pset(x, y, RIB[1]); continue; }
        const f = (y - 101) / 29;
        pset(x, y, rampC(WHITE, clamp(0.96 - Math.pow(f, 1.25) * 0.56 - (x > 46 ? 0.14 : 0), 0, 1), x, y));
      }
    }
    // Recessed oval airlock pressure door hatch
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5, dy / 9);
        if (d > 1.0) continue;
        if (d > 0.72) pset(28 + dx, 117 + dy, RIB[dy < 0 ? 3 : 1]);
        else pset(28 + dx, 117 + dy, RIB[dx < 0 ? 2 : 0]);
      }
    }
    pset(30, 117, WHITE[5]);
    pset(31, 117, WHITE[4]);
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const glow = (t % 16) < 8;
    const lampOn = (t % 12) < 6;
    data.set(baseCol);

    // Warm-lit round porthole habitat openings glowing cozy amber!
    const wins = [[52, 94], [73, 87], [94, 94], [62, 74]];
    wins.forEach(([wx, wy], i) => {
      const hot = glow ? (i % 2 === 0) : (i % 2 === 1);
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 7.2) continue;
          if (d >= 5.2) data[(wy + dy) * S + wx + dx] = rampC(RIB, 0.72 - dx * 0.05 - dy * 0.06, wx + dx, wy + dy);
          else {
            const wv = hot ? clamp(0.95 - (d / 5.2) * 0.55, 0, 1) : clamp(0.32 - (d / 5.2) * 0.25, 0, 1);
            data[(wy + dy) * S + wx + dx] = rampC(WARM, wv, wx + dx, wy + dy);
          }
        }
      }
    });

    // Blinking green status light above airlock entrance & roof mast tip beacon
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        data[(104 + dy) * S + 28 + dx] = lampOn ? GREEN[Math.abs(dx) < 2 && dy < 0 ? 3 : 2] : GREEN[1];
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) data[(35 + dy) * S + 73 + dx] = lampOn ? GREEN[Math.hypot(dx, dy) < 1 ? 3 : 2] : GREEN[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lunar_habitat_dome_hi;
},
function(){
const mars_greenhouse_hub_hi = (() => {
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

  const BASE = ["#5c2f1f","#8a4c34","#b86e4e","#de9874","#f2c2a2"].map(hex);
  const SIL = ["#2a3142","#4c5772","#7a88a6","#b0bed4","#e2e9f5","#ffffff"].map(hex);
  const LEAF = ["#143d24","#267038","#46b84c","#8ef076","#d6ffbe"].map(hex);
  const PINK = ["#6e1e4f","#bf3684","#fa74c0","#ffc8ea"].map(hex);
  const DARK = ["#141c2c","#24344e","#3e5880"].map(hex);
  const BEAC = ["#8c5812","#f0a828","#ffea82","#ffffff"].map(hex);
  const OUT_D = hex("#181322");

  const baseCol = new Uint32Array(S * S);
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
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    const cx = 82;
    // Tall central communication hub tower
    for (let y = 46; y <= 104; y++) {
      const hw = y < 62 ? 12 : y < 78 ? 16 : 14;
      for (let dx = -hw; dx <= hw; dx++) {
        if (y === 62 || y === 63 || y === 78 || y === 79) {
          pset(cx + dx, y, rampC(BASE, 0.72 - (dx / hw) * 0.28, cx + dx, y));
        } else {
          pset(cx + dx, y, rampC(SIL, 0.78 - (dx / hw) * 0.38, cx + dx, y));
        }
      }
    }
    for (let y = 29; y <= 46; y++) pset(cx, y, SIL[3]);
    for (const sgn of [-1, 1]) {
      for (let dy = -5; dy <= 5; dy++) {
        pset(cx + sgn * 16, 55 + dy, SIL[dy < 0 ? 5 : 2]);
        pset(cx + sgn * 17, 55 + dy, SIL[dy < 0 ? 4 : 1]);
      }
    }
    commit();

    // Twin semi-cylindrical greenhouse structural arch frames (dynamic crops/glow drawn per frame!)
    for (const [x0, x1] of [[16, 66], [98, 148]]) {
      const mid = (x0 + x1) / 2, hw = (x1 - x0) / 2;
      for (let x = x0; x <= x1; x++) {
        const u = clamp((x - mid) / hw, -1, 1);
        const archH = Math.round(28 * (0.60 + 0.40 * Math.sqrt(Math.max(0, 1 - u * u))));
        const rib = ((x - x0) % 12 <= 1) || x === x0 || x === x1;
        for (let dy = -archH; dy <= 0; dy++) {
          const y = 107 + dy;
          if (rib || dy <= -archH + 2) pset(x, y, rampC(SIL, clamp(0.88 + dy * 0.015 - (x - x0) * 0.005, 0, 1), x, y));
          else pset(x, y, DARK[0]);
        }
      }
    }
    commit();

    // Lower hub airlock linking center door between both greenhouses
    for (let y = 87; y <= 109; y++) {
      for (let x = 66; x <= 98; x++) {
        pset(x, y, rampC(SIL, clamp(0.86 - ((y - 87) / 22) * 0.34 - (x - 66) * 0.01, 0, 1), x, y));
      }
    }
    for (let y = 94; y <= 107; y++) {
      for (let x = 77; x <= 87; x++) {
        pset(x, y, y === 94 || x === 77 || x === 87 ? SIL[2] : DARK[0]);
      }
    }
    commit();

    // Solid orange-gray insulated foundation base slab (NO ground!)
    for (let y = 107; y <= 129; y++) {
      const xL = y > 122 ? 19 : 14;
      const xR = y > 122 ? 145 : 150;
      for (let x = xL; x <= xR; x++) {
        let v = 0.80 - ((y - 107) / 22) * 0.62 - (x > 110 ? 0.14 : 0);
        if (x === 48 || x === 82 || x === 116) v -= 0.28;
        if (y === 116 && ((x >= 30 && x <= 34) || (x >= 56 && x <= 60) || (x >= 104 && x <= 108) || (x >= 130 && x <= 134))) {
          pset(x, y, SIL[3]);
          continue;
        }
        pset(x, y, rampC(BASE, clamp(v, 0, 1), x, y));
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glowOn = (t % 16) < 8;
    const beaconOn = (t % 12) < 6;
    const cx = 82;

    data.set(baseCol);

    // Animate pink grow-light interiors & lush green crops inside twin vaulted tunnels
    [[16, 66, glowOn, 0], [98, 148, !glowOn, 1.3]].forEach(([x0, x1, lit, off]) => {
      const mid = (x0 + x1) / 2, hw = (x1 - x0) / 2;
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        if ((x - x0) % 12 <= 1) continue;
        const u = clamp((x - mid) / hw, -1, 1);
        const archH = Math.round(28 * (0.60 + 0.40 * Math.sqrt(Math.max(0, 1 - u * u))));
        for (let dy = -archH + 3; dy <= -1; dy++) {
          const y = 107 + dy;
          if (dy <= -archH + 8) {
            const pv = (lit ? 0.90 : 0.45) - ((dy + archH - 3) / 5) * 0.45;
            data[y * S + x] = rampC(PINK, clamp(pv, 0, 1), x, y);
          } else if (dy >= -12) {
            const bush = Math.sin(x * 0.34 + phase * 0.5 + off) * 2.5 + 8.5;
            if (-dy <= bush) {
              const lv = clamp(((-dy) / 11) * 0.85 + Math.cos(x * 0.5) * 0.14, 0, 1);
              data[y * S + x] = rampC(LEAF, lv, x, y);
            } else {
              data[y * S + x] = DARK[0];
            }
          } else if (bayer(x, y) < (lit ? 0.36 : 0.14)) {
            data[y * S + x] = PINK[1];
          }
          // Specular diagonal glass streak
          if (Math.abs((x - x0) - (dy + archH)) < 2.2 && dy < -6) data[y * S + x] = SIL[5];
        }
      }
    });

    // Hub tower observation glass glow
    for (let y = 69; y <= 73; y++) {
      for (let x = 73; x <= 91; x++) {
        if (Math.abs(x - cx) <= 1) continue;
        data[y * S + x] = glowOn ? PINK[y < 71 ? 3 : 2] : DARK[1];
      }
    }
    // Roof antenna blinking beacon
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        data[(26 + dy) * S + cx + dx] = beaconOn ? BEAC[d < 1.3 ? 3 : d < 2.3 ? 2 : 1] : BASE[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mars_greenhouse_hub_hi;
},
function(){
const orbital_dock_ring_hi = (() => {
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const SIL = ["#202638","#3b4660","#627292","#90a2be","#bccadd","#e2eaf6","#ffffff"].map(hex);
  const BLUE = ["#0d4682","#1a8ede","#5cd8ff","#caf6ff","#ffffff"].map(hex);
  const WARM = ["#805018","#e09e30","#ffd874","#fff5c8"].map(hex);
  const GLASS = ["#121f38","#263f66"].map(hex);
  const OUT_D = hex("#14172a");

  const bufCol = new Uint32Array(S * S);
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
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function spoke(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          pset(x, y, rampC(SIL, clamp(0.68 - (y - py) / r * 0.34 - (x - px) / r * 0.14, 0, 1), x, y));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const cx = 82, cy = 82;
    const rx = 60, ry = 40;
    const seq = Math.floor(t / 3) % 8;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    function drawRingHalf(front) {
      for (let dy = -ry - 9; dy <= ry + 9; dy++) {
        if (front && dy < 0) continue;
        if (!front && dy >= 0) continue;
        for (let dx = -rx - 9; dx <= rx + 9; dx++) {
          const dOut = Math.hypot(dx / (rx + 9), dy / (ry + 9));
          const dIn = Math.hypot(dx / (rx - 9), dy / (ry - 9));
          if (dOut > 1.0 || dIn < 1.0) continue;
          const ang = Math.atan2(dy / ry, dx / rx) + rot;
          const seg = (((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
          const rib = Math.abs(Math.sin(seg * 4)) < 0.09;
          const winBand = dIn > 1.18 && dOut < 0.88 && Math.sin(seg * 8) > 0.50;
          let v = 0.62 - (dy / (ry + 9)) * 0.32 - (dx / (rx + 9)) * 0.16 + (front ? 0.08 : -0.14);
          if (dOut > 0.90) v += 0.22;
          if (dIn < 1.08) v -= 0.18;
          if (rib) pset(cx + dx, cy + dy, rampC(SIL, clamp(v * 0.52, 0, 1), cx + dx, cy + dy));
          else if (winBand) pset(cx + dx, cy + dy, (Math.floor(seg * 4) % 2 === 0) ? WARM[2] : GLASS[0]);
          else pset(cx + dx, cy + dy, rampC(SIL, clamp(v, 0, 1), cx + dx, cy + dy, 0.36));
        }
      }
    }

    // Back half of tilted rotating orbital dock ring
    drawRingHalf(false);
    commit();

    // 4 docking spoke arms connecting ring to central command spire
    const armTips = [[cx - 52, cy], [cx + 52, cy], [cx, cy - 34], [cx, cy + 34]];
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = armTips[i];
      spoke(cx, cy, ax, ay, 3.6);
      for (let s = 1; s <= 2; s++) {
        const lx = Math.round(cx + (ax - cx) * (s * 0.36));
        const ly = Math.round(cy + (ay - cy) * (s * 0.36));
        const lit = (seq % 4) === i;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.2) pset(lx + dx, ly + dy, lit ? BLUE[Math.hypot(dx, dy) < 1 ? 4 : 2] : BLUE[1]);
        }
      }
    }
    commit();

    // Central tall command spire tower rising through ring core
    for (let y = 26; y <= 134; y++) {
      const hw = y < 38 ? 6 : y < 58 ? 14 : y < 98 ? 11 : y < 118 ? 16 : 7;
      for (let dx = -hw; dx <= hw; dx++) {
        const f = (dx + hw) / (hw * 2);
        let v = 0.90 - Math.pow(f, 1.15) * 0.72;
        if (y === 52 || y === 78 || y === 104) v = 0.14;
        if (y >= 44 && y <= 48 && Math.abs(dx) <= 9 && (dx % 4 !== 0)) {
          pset(cx + dx, y, WARM[y < 46 ? 3 : 2]);
        } else {
          pset(cx + dx, y, rampC(SIL, clamp(v, 0, 1), cx + dx, y));
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.2) pset(cx + dx, 24 + dy, (t % 12 < 6) ? BLUE[4] : BLUE[2]);
    }
    commit();

    // Front half of rotating ring passing cleanly in front of spire
    drawRingHalf(true);
    // 4 blinking blue docking beacon pods at outer ring cardinal points
    const beacons = [[cx - rx, cy], [cx + rx, cy], [cx, cy - ry], [cx, cy + ry]];
    for (let i = 0; i < 4; i++) {
      const [bx, by] = beacons[i];
      const lit = (seq % 4) === i;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) pset(bx + dx, by + dy, lit ? BLUE[d < 1.3 ? 4 : 2] : BLUE[1]);
        }
      }
    }
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orbital_dock_ring_hi;
},
function(){
const neon_cyber_kiosk_hi = (() => {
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

  const NAVY = ["#101222","#1c223f","#2c3660","#445285","#6b7db2","#a8b7dc"].map(hex);
  const PINK = ["#6e1244","#bd2274","#f74ca8","#ffa6dc","#ffebf7"].map(hex);
  const CYAN = ["#0d4b88","#1d94dc","#60dcff","#ccf6ff","#ffffff"].map(hex);
  const DARK = ["#0f1120","#1b2038"].map(hex);
  const OUT_D = hex("#0d0c1c");

  const baseCol = new Uint32Array(S * S);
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
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Roof AC unit & small antenna mast on narrow dark-navy kiosk booth
    for (let y = 20; y <= 32; y++) {
      for (let x = 48; x <= 84; x++) {
        const v = y === 20 ? 0.92 : 0.62 - (x - 48) * 0.014;
        if (y >= 24 && y <= 29 && x >= 54 && x <= 74 && (y % 2 === 0)) pset(x, y, NAVY[0]);
        else pset(x, y, rampC(NAVY, clamp(v, 0, 1), x, y));
      }
    }
    for (let y = 16; y <= 32; y++) { pset(106, y, NAVY[4]); pset(107, y, NAVY[2]); }
    commit();

    // Main narrow dark-navy metal kiosk booth tower
    for (let y = 31; y <= 143; y++) {
      for (let x = 39; x <= 125; x++) {
        let v = 0.44 - ((x - 39) / 86) * 0.24 - ((y - 31) / 112) * 0.14;
        if (x <= 46) v += 0.24;
        if (y >= 134) v = 0.18;
        if (y > 92 && y < 134 && ((x - 39) % 12 === 0)) v = 0.08;
        pset(x, y, rampC(NAVY, clamp(v, 0, 1), x, y));
      }
    }
    // Recessed dark serving counter opening housing 3 monitor screens (NO text/people)
    for (let y = 66; y <= 97; y++) {
      for (let x = 48; x <= 116; x++) pset(x, y, DARK[0]);
    }
    // Metal serving counter shelf protruding slightly
    for (let x = 35; x <= 129; x++) {
      pset(x, 97, NAVY[5]);
      pset(x, 98, NAVY[4]);
      pset(x, 99, NAVY[2]);
      pset(x, 100, NAVY[1]);
      pset(x, 101, NAVY[0]);
    }
    commit();

    // Wide angled glowing pink & cyan neon awning canopy (dynamic tube glow drawn per frame)
    for (let y = 52; y <= 67; y++) {
      const grow = Math.round((y - 52) * 1.18);
      for (let x = 35 - grow; x <= 129 + grow; x++) {
        pset(x, y, y <= 55 ? rampC(NAVY, 0.72 - (y - 52) * 0.14, x, y) : NAVY[0]);
      }
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flicker = (t === 7 || t === 19) ? 0 : 1;
    const bandShift = t * 1.6;
    data.set(baseCol);

    // Roof antenna blinking neon tip
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) data[(15 + dy) * S + 106 + dx] = flicker ? PINK[Math.hypot(dx, dy) < 1 ? 4 : 2] : PINK[1];
      }
    }

    // Top geometric neon signage bars (NO text!)
    for (let x = 47; x <= 117; x++) {
      const hotP = flicker && (((x + t * 2) % 18) < 8);
      data[37 * S + x] = hotP ? PINK[4] : PINK[2];
      data[38 * S + x] = hotP ? PINK[3] : PINK[2];
      data[39 * S + x] = PINK[1];
    }
    for (let x = 52; x <= 112; x++) {
      const hotC = ((x - t * 2 + 120) % 22) < 10;
      data[45 * S + x] = hotC ? CYAN[4] : CYAN[2];
      data[46 * S + x] = CYAN[1];
    }

    // Wide awning neon tube bars (pink upper, cyan lower edge)
    for (let y = 56; y <= 66; y++) {
      const grow = Math.round((y - 52) * 1.18);
      for (let x = 35 - grow; x <= 129 + grow; x++) {
        if (y >= 57 && y <= 60) data[y * S + x] = flicker ? (y <= 58 ? PINK[4] : PINK[2]) : PINK[1];
        else if (y === 61 || y === 62) data[y * S + x] = NAVY[0];
        else if (y >= 63 && y <= 65) data[y * S + x] = flicker ? (y <= 64 ? CYAN[4] : CYAN[2]) : CYAN[1];
      }
    }

    // 3 glowing blue monitor screens with flowing vertical light bands
    for (let m = 0; m < 3; m++) {
      const mx0 = 52 + m * 21;
      for (let y = 72; y <= 92; y++) {
        for (let x = mx0; x <= mx0 + 17; x++) {
          if (y === 72 || y === 92 || x === mx0 || x === mx0 + 17) {
            data[y * S + x] = NAVY[0];
            continue;
          }
          const dist = Math.abs((y - 72) - ((bandShift + m * 7) % 20));
          data[y * S + x] = dist <= 2 ? CYAN[4] : dist <= 4 ? CYAN[3] : dist <= 6 ? CYAN[2] : CYAN[1];
        }
      }
    }

    // Lower vertical cyber accent strips flanking counter
    for (let y = 108; y <= 130; y++) {
      const hot = ((y + t * 2) % 14) < 6;
      data[y * S + 47] = hot ? CYAN[4] : CYAN[2];
      data[y * S + 48] = CYAN[1];
      data[y * S + 116] = hot ? PINK[4] : PINK[2];
      data[y * S + 117] = PINK[1];
    }

    // Subtle crisp neon corner halo motes when lit
    if (flicker) {
      for (const [hx, hy, col] of [[21, 59, PINK[2]], [143, 59, PINK[2]], [15, 65, CYAN[2]], [149, 65, CYAN[2]]]) {
        for (let d = -2; d <= 2; d++) if (!data[hy * S + hx + d] && (d & 1) === 0) data[hy * S + hx + d] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neon_cyber_kiosk_hi;
}
]);
