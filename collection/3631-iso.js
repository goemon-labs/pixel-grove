window.pixelBatch("3631-iso",[
function(){
const magneticdrawing_iso = (() => {
  // お絵かき磁気ボード（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[28,18,36],
    [136,24,42],[222,46,58],[255,112,108],[255,194,188],
    [18,58,148],[42,126,232],[122,202,255],[206,238,255],
    [164,174,198],[216,224,238],[242,246,255],[255,255,255],
    [186,128,18],[250,206,52],[255,244,160]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 56, sc = 0.86;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const box = (x0, x1, y0, y1, z0, z1, cTop, cFront, cRight) => {
    for (let x = x0; x <= x1; x += 0.55)
      for (let y = y0; y <= y1; y += 0.55) put3(x, y, z1, cTop);
    for (let x = x0; x <= x1; x += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x, y1, z, cFront);
    for (let y = y0; y <= y1; y += 0.55)
      for (let z = z0; z <= z1; z += 0.55) put3(x1, y, z, cRight);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sliderX, eraseMode;
    if (u < 0.50) {
      sliderX = -17 + (u / 0.50) * 34;
      eraseMode = true;
    } else {
      sliderX = 17 - ((u - 0.50) / 0.50) * 34;
      eraseMode = false;
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // Chunky red rounded carry handle arching over top!
    box(-11, 11, -3.5, 3.5, 38.5, 42.5, 5, 4, 2);
    box(-11, -7.5, -3.5, 3.5, 34, 38.5, 4, 3, 2);
    box(7.5, 11, -3.5, 3.5, 34, 38.5, 4, 3, 2);

    // Main vivid red plastic magnetic drawing frame body!
    box(-23, 23, -4.5, 4.5, 0, 35, 5, 3, 2);
    // Decorative yellow corner dots on front (+Y = 4.6)
    for (const cx of [-18.5, 18.5]) {
      for (let dx = -2; dx <= 2; dx += 0.6)
        for (let dz = -2; dz <= 2; dz += 0.6)
          if (dx * dx + dz * dz <= 4.2) put3(cx + dx, 4.6, 31 + dz, dz > 0.6 ? 16 : 15);
    }

    // Recessed white magnetic drawing screen (+Y = 4.6)
    for (let x = -18.5; x <= 18.5; x += 0.55) {
      for (let z = 11; z <= 28.5; z += 0.55) {
        let c = 12;
        if (z > 27.6 || x < -17.6) c = 11;
        else if ((Math.round(x + 20) % 4 === 0) && (Math.round(z) % 4 === 0)) c = 11;
        put3(x, 4.6, z, c);
      }
    }
    // Wavy blue magnetic doodle line across the white board
    for (let x = -16; x <= 16; x += 0.5) {
      const visible = eraseMode ? x > sliderX + 1.5 : x >= sliderX - 1;
      if (!visible) continue;
      const wz = 19.5 + Math.sin((x + 16) * 0.34) * 4.2;
      put3(x, 4.7, wz + 0.8, 8);
      put3(x, 4.7, wz, 7);
      put3(x, 4.7, wz - 0.8, 6);
    }
    if ((eraseMode && sliderX < 10) || (!eraseMode && sliderX < 14)) {
      put3(12, 4.7, 25, 7); put3(13, 4.7, 26, 8); put3(14, 4.7, 25, 7);
    }

    // Bottom horizontal recessed eraser slider slot groove
    for (let x = -18.5; x <= 18.5; x += 0.55) {
      for (let z = 4; z <= 7.5; z += 0.55) {
        put3(x, 4.6, z, z > 6.8 ? 2 : 10);
      }
    }

    // Bright blue sliding eraser knob gliding along the groove!
    box(sliderX - 3.0, sliderX + 3.0, 4.5, 6.8, 2.8, 8.6, 9, 7, 6);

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magneticdrawing_iso;
},
function(){
const claytub_iso = (() => {
  // カラフル粘土セット（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,36],
    [138,24,42],[222,46,60],[255,116,112],[255,198,194],
    [172,118,16],[250,204,42],[255,236,118],[255,252,196],
    [20,58,148],[42,126,232],[122,202,255],[204,238,255],
    [22,110,58],[50,196,92],[146,246,158],
    [186,196,216],[244,248,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 56, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.04;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const starTest = (dx, dy, rO, rI) => {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const rLimit = rI + (rO - rI) * (Math.abs(sect - Math.PI / 5) / (Math.PI / 5));
    return Math.hypot(dx, dy) <= rLimit;
  };
  const drawTub = (cx, cy, rTop, rBot, h, baseC, lidLift, lidTilt, doughRise) => {
    // Tapered plastic tub cylinder body
    for (let z = 0; z <= h; z += 0.55) {
      const f = z / h;
      const r = rBot + (rTop - rBot) * f;
      const segs = Math.round(r * 7);
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wx = Math.cos(a) * r, wy = Math.sin(a) * r;
        let c = baseC + 1;
        if (wx < -r * 0.45 && wy < r * 0.2) c = baseC + 2;
        else if (wx > r * 0.45 || z < 2) c = baseC;
        if (z > 5 && z < h - 5 && wy > r * 0.55 && Math.abs(wx) < r * 0.5) c = wx < 0 ? 18 : 17;
        put3(cx + wx, cy + wy, z, c);
      }
    }
    // Open interior dark rim
    for (let y = -rTop; y <= rTop; y += 0.65)
      for (let x = -rTop; x <= rTop; x += 0.65)
        if (x * x + y * y <= rTop * rTop) put3(cx + x, cy + y, h, baseC);

    // Rising soft yellow modeling clay mound!
    if (doughRise > 0.2) {
      const rh = 3.5 + doughRise;
      for (let dz = 0; dz <= rh; dz += 0.6) {
        const r = rTop * 0.80 * Math.sqrt(Math.max(0.05, 1 - (dz / (rh + 0.5)) * (dz / (rh + 0.5))));
        const segs = Math.max(12, Math.round(r * 7));
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const wx = Math.cos(a) * r, wy = Math.sin(a) * r;
          let c = baseC + 1;
          if (dz > rh * 0.65 && wx < 0) c = baseC + 3;
          else if (dz > rh * 0.3 && wx < r * 0.2) c = baseC + 2;
          else if (wx > r * 0.45) c = baseC;
          put3(cx + wx, cy + wy, h + dz, c);
        }
      }
    }

    // Snap-on ribbed lid (either seated or floating & tilted!)
    const ct = Math.cos(lidTilt), st = Math.sin(lidTilt);
    const lR = rTop + 1.2;
    const lZ = h + 1.8 + lidLift;
    for (let y = -lR; y <= lR; y += 0.6) {
      for (let x = -lR; x <= lR; x += 0.6) {
        const d = Math.hypot(x, y);
        if (d > lR) continue;
        const rx = x * ct, rz = -x * st;
        const col = d > lR - 1.5 ? (x + y < 0 ? baseC + 3 : baseC) : (x + y < -2 ? baseC + 2 : baseC + 1);
        put3(cx + rx, cy + y, lZ + rz + 1.2, col);
        if (d > lR - 1.2) {
          put3(cx + rx, cy + y, lZ + rz, baseC);
          put3(cx + rx, cy + y, lZ + rz - 1.0, baseC);
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wave = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const open = Math.pow(wave, 0.85);
    const lidLift = open * 13.5;
    const lidTilt = open * 0.20;
    const doughRise = open * 8.5;

    grid.fill(0);
    zbuf.fill(-9999);

    // Back-left red tub & back-right blue tub
    drawTub(-14, -7, 8.8, 7.2, 19, 2, 0, 0, 0);
    drawTub(11, -10, 8.8, 7.2, 19, 10, 0, 0, 0);

    // Front-center yellow tub with floating lid & puffing yellow dough!
    drawTub(0, 6, 10.2, 8.5, 21, 6, lidLift, lidTilt, doughRise);

    // Hollow green 5-point star cookie cutter lying on floor in front!
    for (let z = 0; z <= 3.5; z += 0.6) {
      for (let y = -7.5; y <= 7.5; y += 0.55) {
        for (let x = -7.5; x <= 7.5; x += 0.55) {
          if (starTest(x, y, 7.2, 3.2) && !starTest(x, y, 4.4, 1.8)) {
            put3(14.5 + x, 13.5 + y, z, z > 2.6 ? 16 : z > 1.2 ? 15 : 14);
          }
        }
      }
    }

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return claytub_iso;
},
function(){
const balloonanimal_iso = (() => {
  // バルーンアート犬（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[36,16,38],
    [166,46,96],[228,88,142],[255,146,190],[255,210,228],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 60, sc = 1.12;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const puff = (cx, cy, cz, r, sheen = false) => {
    for (let dz = -r; dz <= r; dz += 0.82)
      for (let dy = -r; dy <= r; dy += 0.82)
        for (let dx = -r; dx <= r; dx += 0.82) {
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > r * r || (r > 3.2 && d2 < r * r * 0.45)) continue;
          let c = 3;
          if (dz > r * 0.35 && dx < 1) c = 4;
          if (dz > r * 0.55 && dx < -0.5 && dy < 1) c = sheen ? 6 : 5;
          if (dz < -r * 0.38 || dx > r * 0.48) c = 2;
          put3(cx + dx, cy + dy, cz + dz, c);
        }
  };
  const seg = (x0, y0, z0, x1, y1, z1, r, sheenF = -9) => {
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const sx = x0 + (x1 - x0) * f;
      const sy = y0 + (y1 - y0) * f;
      const sz = z0 + (z1 - z0) * f;
      const rr = r * (0.85 + Math.sin(f * Math.PI) * 0.22);
      puff(sx, sy, sz, rr, Math.abs(f - sheenF) < 0.16);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wobble = Math.sin(u * Math.PI * 2) * 2.4;
    const tailBob = Math.sin(u * Math.PI * 4) * 2.2;
    const sheenF = (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 0.68 + 0.16;

    grid.fill(0);
    zbuf.fill(-9999);

    // 4 plump glossy pink balloon legs
    seg(-11, -5, 16, -13, -5, 2, 3.3);
    seg(-11, 5, 16, -9, 5, 2, 3.3);
    seg(9, -5, 16, 11, -5, 2, 3.3);
    seg(9, 5, 16, 8, 5, 2, 3.3);

    // Upright tail balloon segment + pom-pom tip bobbing!
    seg(-12, 0, 19, -16, tailBob * 0.6, 28 + tailBob * 0.3, 2.7);
    puff(-17, tailBob, 32 + tailBob * 0.5, 3.6, true);

    // Horizontal glossy balloon torso sausage with sliding white highlight!
    seg(-11, 0, 17.5, 9, 0, 17.5, 4.9, sheenF);

    // Upright neck balloon segment
    seg(9.5, 0, 18.5, 10.5, 0, 30, 3.8, 0.35);

    // Right-facing snout balloon (+X) + cute tied knot nose tip
    seg(11, 0, 31, 21.5, 0, 31, 3.9, 0.42);
    put3(25.2, 0, 31, 2); put3(26.2, 0, 32, 3); put3(26.2, 0, 30, 3);

    // Pair of drooping wobbling shiny pink balloon ears flanking top of head!
    seg(10, -4.5, 33, 8, -5.5 + wobble * 0.5, 43, 3.5);
    seg(10, 4.5, 33, 7 + wobble * 0.6, 5.5, 43, 3.8, 0.30);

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balloonanimal_iso;
},
function(){
const toyparachute_iso = (() => {
  // ミニパラシュート人形（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [138,24,42],[222,46,60],[255,114,112],
    [168,176,198],[226,232,246],[252,253,255],[255,255,255],
    [18,58,148],[42,126,232],[122,202,255],
    [224,168,128],[250,208,168]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 63, sc = 0.86;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const line3 = (x0, y0, z0, x1, y1, z1, c) => {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f, c);
    }
  };
  const sphere = (cx, cy, cz, r, cHi, cMid, cLo) => {
    for (let dz = -r; dz <= r; dz += 0.6)
      for (let dy = -r; dy <= r; dy += 0.6)
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, dz > r * 0.35 ? cHi : dz < -r * 0.35 ? cLo : cMid);
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.sin(u * Math.PI * 2) * 0.16;
    const puff = Math.sin(u * Math.PI * 4) * 1.6;
    const ct = Math.cos(swing), st = Math.sin(swing);
    const pivZ = 44;
    const rp = (lx, ly, lz, c) => put3(lx * ct - (lz - pivZ) * st, ly, pivZ + lx * st + (lz - pivZ) * ct, c);

    grid.fill(0);
    zbuf.fill(-9999);

    const R = 19.5 + puff;
    const rimZ = 34.5 - puff * 0.35;
    const handL = [-4.2, 2.0, 17];
    const handR = [4.2, 2.0, 17];
    const ptW = (lx, ly, lz) => [lx * ct - (lz - pivZ) * st, ly, pivZ + lx * st + (lz - pivZ) * ct];

    // 6 suspension cords connecting scalloped canopy edge to swinging mini figure
    const hLW = ptW(handL[0], handL[1], handL[2]);
    const hRW = ptW(handR[0], handR[1], handR[2]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const topW = ptW(Math.cos(a) * R, Math.sin(a) * R, rimZ);
      const botW = Math.cos(a) < 0 ? hLW : hRW;
      line3(topW[0], topW[1], topW[2], botW[0], botW[1], botW[2], 6);
    }

    // 3D hemisphere striped red & white parachute canopy!
    const domeH = 19.0;
    for (let phi = 0; phi <= Math.PI * 0.52; phi += 0.055) {
      const r = Math.sin(phi) * R;
      const z = rimZ + Math.cos(phi) * domeH;
      const segs = Math.max(12, Math.round(r * 7.5));
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const stripe = Math.floor(((a + Math.PI * 2) / (Math.PI * 2)) * 8);
        const isRed = (stripe & 1) === 0;
        const lx = Math.cos(a) * r, ly = Math.sin(a) * r;
        const shade = phi < 0.75 && lx < 3 && ly < 3;
        const dark = phi > 1.35 || lx > R * 0.55;
        const c = isRed ? (shade ? 4 : dark ? 2 : 3) : (shade ? 8 : dark ? 5 : 7);
        const scallop = Math.abs(Math.sin(a * 4)) * 1.4;
        if (z < rimZ + scallop && phi > 1.45) continue;
        rp(lx, ly, z, c);
      }
    }

    // Cute tiny blue plastic parachuting mini toy figure swinging underneath!
    const drawS = (lx, ly, lz, r, hi, mid, lo) => {
      const [wx, wy, wz] = ptW(lx, ly, lz);
      sphere(wx, wy, wz, r, hi, mid, lo);
    };
    // Arms holding risers upward
    const aL0 = ptW(-3.2, 0, 12.5), aR0 = ptW(3.2, 0, 12.5);
    line3(aL0[0], aL0[1], aL0[2], hLW[0], hLW[1], hLW[2], 10);
    line3(aR0[0], aR0[1], aR0[2], hRW[0], hRW[1], hRW[2], 10);
    // Legs & boots
    drawS(-2.0, 0, 6.2, 1.5, 11, 10, 9);
    drawS(-2.0, 0.5, 3.0, 1.8, 10, 9, 9);
    drawS(2.0, 0, 6.2, 1.5, 11, 10, 9);
    drawS(2.0, 0.5, 3.0, 1.8, 10, 9, 9);
    // Torso suit + white X harness
    for (let lz = 7.5; lz <= 14.0; lz += 0.6)
      for (let lx = -3.4; lx <= 3.4; lx += 0.6)
        for (let ly = -2.2; ly <= 2.2; ly += 0.8)
          rp(lx, ly, lz, lx < -1 ? 11 : lx > 1.8 ? 9 : 10);
    rp(-2, 2.5, 13, 7); rp(0, 2.5, 11, 7); rp(2, 2.5, 9, 7);
    rp(2, 2.5, 13, 7); rp(-2, 2.5, 9, 7);
    // Head & blue helmet dome
    drawS(0, 0, 17.5, 3.1, 13, 13, 12);
    drawS(0, 0, 18.8, 3.2, 11, 10, 9);
    rp(-1.2, 3.1, 17.0, 1); rp(1.2, 3.1, 17.0, 1);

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toyparachute_iso;
},
function(){
const zoetrope_iso = (() => {
  // 回転のぞき絵玩具（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,18,34],
    [36,36,52],[60,62,86],[96,102,134],[144,152,184],
    [136,88,20],[206,144,32],[250,206,58],[255,246,162],
    [186,170,136],[238,224,188],[255,248,228],
    [98,52,32],[146,84,48]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 62, sc = 0.86;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.04;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;

    grid.fill(0);
    zbuf.fill(-9999);

    // Turned gold pedestal base disc + stem shaft
    const baseR = 16.5;
    for (let y = -baseR; y <= baseR; y += 0.6) {
      for (let x = -baseR; x <= baseR; x += 0.6) {
        const d = Math.hypot(x, y);
        if (d > baseR) continue;
        if (d > baseR - 1.1) {
          for (let z = 0; z <= 3.5; z += 0.65) put3(x, y, z, z > 2.5 ? 8 : x > 4 ? 6 : 7);
        }
        put3(x, y, 3.5, x + y < -4 ? 9 : x > 6 ? 6 : 8);
      }
    }
    for (let z = 3.5; z <= 17; z += 0.6) {
      const r = z < 8 ? 5.2 : Math.abs(z - 11) < 1.2 ? 4.4 : 2.8;
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        const wx = Math.cos(a) * r, wy = Math.sin(a) * r;
        put3(wx, wy, z, wx < -1 ? 9 : wx > 1.5 ? 6 : 8);
      }
    }

    // Inner cream paper strip cylinder with leaping brown pony frames!
    const R = 21.0, zBot = 17, zTop = 41;
    const Ri = R - 1.6;
    for (let z = zBot; z <= zTop - 0.5; z += 0.65) {
      const segs = 120;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wx = Math.cos(a) * Ri, wy = Math.sin(a) * Ri;
        const rel = ((a - spin) / (Math.PI * 2 / 8) % 1 + 1) % 1;
        let c = (wx < -8 && wy < 0) ? 10 : 12;
        const pZ = 27 + Math.sin(u * Math.PI * 8 + a * 2) * 2.2;
        if (Math.abs(z - pZ) < 2.2 && rel > 0.34 && rel < 0.66) c = 13;
        put3(wx, wy, z, c);
      }
    }

    // Drum circular floor inside bottom
    for (let y = -R; y <= R; y += 0.7)
      for (let x = -R; x <= R; x += 0.7)
        if (x * x + y * y <= Ri * Ri) put3(x, y, zBot + 0.5, 2);

    // Outer rotating glossy black drum with gold rim bands & 10 vertical viewing slits!
    for (let z = zBot; z <= zTop; z += 0.6) {
      const segs = 136;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wx = Math.cos(a) * R, wy = Math.sin(a) * R;
        const slitCyc = (((a - spin) / (Math.PI * 2 / 10)) % 1 + 1) % 1;
        const inSlit = slitCyc < 0.24 && z > zBot + 10 && z < zTop - 4.5;
        if (inSlit) continue;
        let c = wx < -10 ? 4 : wx > 12 ? 1 : wy < -8 ? 3 : 2;
        if (z <= zBot + 3.0 || z >= zTop - 2.6 || Math.abs(z - (zBot + 9.5)) < 1.2) {
          c = wx < -8 ? 9 : wx > 10 ? 6 : 8;
        } else if (wx > -10 && wx < -6 && wy > 8) {
          c = 5;
        }
        put3(wx, wy, z, c);
      }
    }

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return zoetrope_iso;
},
function(){
const magicwandtoy_iso = (() => {
  // 変身ステッキ玩具（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,16,40],
    [182,78,122],[242,136,178],[255,194,218],[255,232,240],
    [176,120,20],[248,198,48],[255,236,124],[255,252,202],
    [138,20,46],[226,42,76],[255,112,142],[255,204,218],
    [122,226,255],[255,255,255],[204,132,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 47, sc = 0.88;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const sphere = (cx, cy, cz, r, hi, mid, lo) => {
    for (let dz = -r; dz <= r; dz += 0.6)
      for (let dy = -r; dy <= r; dy += 0.6)
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, dz > r * 0.35 ? hi : dz < -r * 0.35 ? lo : mid);
        }
  };
  const star3 = (cx, cy, cz, size, col) => {
    put3(cx, cy, cz, 15);
    for (let i = 1; i <= size; i++) {
      const c = i === 1 ? col : 15;
      put3(cx - i, cy, cz, c); put3(cx + i, cy, cz, c);
      put3(cx, cy, cz - i, c); put3(cx, cy, cz + i, c);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const prism = Math.floor(u * 4);
    const sp1 = Math.sin(u * Math.PI * 2);
    const sp2 = Math.sin(u * Math.PI * 2 + Math.PI * 0.9);
    const wingBob = Math.sin(u * Math.PI * 4) * 1.4;

    grid.fill(0);
    zbuf.fill(-9999);

    // Diagonal long pink wand handle rod rising bottom-left -> top-right in 3D iso
    for (let i = 0; i <= 36; i++) {
      const f = i / 36;
      const wx = -15 + f * 22;
      const wy = 12 - f * 12;
      const wz = -14 + f * 26;
      const isFerrule = f > 0.85;
      sphere(wx, wy, wz, isFerrule ? 3.2 : 2.1, isFerrule ? 9 : 5, isFerrule ? 7 : 3, isFerrule ? 6 : 2);
    }
    // Golden pommel heart ball at bottom-left tip
    sphere(-16, 12.5, -15, 3.6, 9, 7, 6);

    // Ornate layered golden angel wings cradling the heart!
    const hx = 9, hy = -1, hz = 16;
    for (const dir of [-1, 1]) {
      for (let fIdx = 0; fIdx < 3; fIdx++) {
        const len = 14 - fIdx * 2.5;
        for (let i = 0; i <= len; i += 0.8) {
          const f = i / len;
          const wx = hx + dir * (6 + i * 0.9);
          const wy = hy - Math.abs(dir) * 0.5;
          const wz = hz + 2 - fIdx * 3.8 + Math.sin(f * Math.PI * 0.72) * (5 - fIdx) + wingBob * f;
          sphere(wx, wy, wz, i < 3 ? 2.1 : 1.4, f > 0.7 ? 9 : 8, 7, 6);
        }
      }
    }

    // Thick 3D faceted ruby heart jewel clearly projecting forward between golden wings!
    const hY = hy + 3.2;
    for (let dy = -3.0; dy <= 3.0; dy += 0.65) {
      const bevel = 1.0 - (Math.abs(dy) / 4.2) * 0.25;
      for (let dz = -11.5; dz <= 11.5; dz += 0.55) {
        for (let dx = -12.5; dx <= 12.5; dx += 0.55) {
          const nx = dx / (10.2 * bevel);
          const ny = (dz + 1.5) / (10.2 * bevel);
          const v = nx * nx + ny * ny - 1;
          const hv = v * v * v - nx * nx * ny * ny * ny;
          if (hv > 0) continue;
          const isRim = hv > -0.14;
          let c = 11;
          if (isRim) c = (dz > 0 && dx < 0) ? 8 : 6;
          else if (Math.abs(nx * 1.1 + ny * 0.9) < 0.22 && ny > -0.1) {
            c = prism === 0 ? 15 : prism === 1 ? 14 : prism === 2 ? 9 : 16;
          } else if (nx < -0.15 && ny > 0.05) c = 12;
          else if (nx > 0.35 && ny < 0.1) c = 10;
          else if (ny > 0.2 && nx > -0.3 && nx < 0.3) c = prism === 2 ? 14 : 13;
          put3(hx + dx, hY + dy, hz + dz, c);
        }
      }
    }
    put3(hx - 4, hY + 3.0, hz + 3.5, 15);
    put3(hx - 3, hY + 3.0, hz + 3.5, 15);

    // Twinkling four-point magic sparkle stars
    if (sp1 > 0.1) star3(-7, 2, 22, sp1 > 0.65 ? 4 : 2, sp1 > 0.65 ? 9 : 14);
    if (sp2 > 0.1) star3(18, 4, 2, sp2 > 0.65 ? 4 : 2, sp2 > 0.65 ? 16 : 9);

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magicwandtoy_iso;
},
function(){
const toyboomerang_iso = (() => {
  // 三枚羽ブーメラン玩具（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [168,116,16],[244,196,36],[255,232,96],[255,250,188],
    [18,58,148],[42,126,232],[122,202,255],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 44, sc = 0.78;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.05;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    const H = 5.0;

    grid.fill(0);
    zbuf.fill(-9999);

    // Extruded 3D 3-blade swept boomerang spinning smoothly in horizontal 2:1 iso plane!
    for (let wy = -28; wy <= 28; wy += 0.6) {
      for (let wx = -28; wx <= 28; wx += 0.6) {
        const dist = Math.hypot(wx, wy);
        if (dist > 26.8) continue;
        const ang = Math.atan2(wy, wx) - spin;
        let hit = false, isTip = false, isEdge = false, isHub = false, bi = 0;
        if (dist < 7.4) { hit = true; isHub = true; }
        else {
          for (let k = 0; k < 3; k++) {
            const ba = k * (Math.PI * 2 / 3);
            const rel = Math.atan2(Math.sin(ang - ba), Math.cos(ang - ba));
            const curve = Math.pow(dist / 26, 1.3) * 0.24;
            const off = (rel - curve) * dist;
            const w = dist < 12 ? 5.2 : dist < 21 ? 4.8 : Math.max(0, 4.8 - (dist - 21) * 0.65);
            if (Math.abs(off) <= w && dist <= 26.0) {
              hit = true; bi = k;
              isTip = dist > 16.5;
              isEdge = Math.abs(off) > w - 1.5;
              break;
            }
          }
        }
        if (!hit) continue;
        if (isEdge || dist > 24.5) {
          for (let z = 0; z <= H; z += 0.65) {
            put3(wx, wy, z, isTip && !isHub ? (z > H - 1 ? 8 : 6) : (z > H - 1 ? 4 : 2));
          }
        }
        let cTop;
        if (isHub) cTop = dist < 4.0 ? (wx + wy < 0 ? 8 : 6) : (wx + wy < -2 ? 5 : 3);
        else if (isTip) {
          cTop = (wy < -4 || isEdge) ? 8 : 7;
          if (Math.cos(ang - u * Math.PI * 4) > 0.72 && isEdge) cTop = 9;
        } else {
          cTop = wy < -4 ? 4 : 3;
          if (isEdge && Math.cos(ang - u * Math.PI * 4) > 0.68) cTop = 9;
          else if (isEdge && wx + wy < 0) cTop = 5;
        }
        if (!isHub && !isTip && dist > 9 && dist < 16 && Math.abs(Math.atan2(Math.sin(ang - bi * Math.PI * 2 / 3), Math.cos(ang - bi * Math.PI * 2 / 3))) < 0.07) cTop = 5;
        put3(wx, wy, H, cTop);
      }
    }

    // Crisp spinning speed arcs outside blade tips
    for (let k = 0; k < 3; k++) {
      const a = spin + k * (Math.PI * 2 / 3) - 0.55;
      for (let s = 0; s < 5; s++) {
        put3(Math.cos(a - s * 0.06) * 28.5, Math.sin(a - s * 0.06) * 28.5, H * 0.6, s < 2 ? 9 : 8);
      }
    }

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toyboomerang_iso;
},
function(){
const suctionbow_iso = (() => {
  // 吸盤弓矢おもちゃ（iso） 12fps・36コマ
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [28,112,174],[68,176,238],[144,224,255],[218,246,255],
    [172,118,16],[248,204,44],[255,244,158],
    [138,24,42],[226,46,60],[255,116,112],
    [192,202,224],[255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 46, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.03;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const sphere = (cx, cy, cz, r, hi, mid, lo) => {
    for (let dz = -r; dz <= r; dz += 0.6)
      for (let dy = -r; dy <= r; dy += 0.6)
        for (let dx = -r; dx <= r; dx += 0.6) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          put3(cx + dx, cy + dy, cz + dz, dz > r * 0.3 ? hi : dz < -r * 0.3 ? lo : mid);
        }
  };
  const line3 = (x0, y0, z0, x1, y1, z1, c) => {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f, c);
      put3(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f - 0.7, 12);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let pull = 0, launch = 0;
    if (u < 0.36) pull = Math.sin((u / 0.36) * Math.PI * 0.5);
    else if (u < 0.50) pull = 1;
    else if (u < 0.68) {
      const k = (u - 0.50) / 0.18;
      pull = Math.max(0, 1 - k * 2.5);
      launch = Math.sin(k * Math.PI * 0.5) * 10;
    } else {
      pull = 0;
      launch = (1 - (u - 0.68) / 0.32) * 10;
    }

    const tipX = -8 - pull * 4.5;
    const tipZ = 24 - pull * 2.0;
    const strMidX = -9 - pull * 13;

    grid.fill(0);
    zbuf.fill(-9999);

    // Taut white bowstring pulling back along -X
    line3(tipX, 0, tipZ, strMidX, 0, 0, 13);
    line3(tipX, 0, -tipZ, strMidX, 0, 0, 13);

    // Chunky safe sky-blue plastic bow limbs flexing smoothly + yellow grip & tip caps
    for (let i = 0; i <= 48; i++) {
      const f = (i / 48) * 2 - 1;
      const z = f * tipZ;
      const x = tipX + (1 - f * f) * (15 + pull * 1.5);
      const isGrip = Math.abs(f) < 0.24;
      sphere(x, 0, z, isGrip ? 2.8 : 2.1, isGrip ? 8 : 5, isGrip ? 7 : 3, isGrip ? 6 : 2);
    }
    sphere(tipX, 0, tipZ, 3.0, 8, 7, 6);
    sphere(tipX, 0, -tipZ, 3.0, 8, 7, 6);

    // Yellow plastic arrow shaft with blue fletching feathers & red rubber suction cup!
    const aTailX = strMidX + launch;
    const aTipX = aTailX + 34;
    // Blue tail fletching vanes
    for (let i = 0; i <= 6; i += 0.6) {
      const h = 3.2 - i * 0.2;
      put3(aTailX + i, 0, h, 4); put3(aTailX + i, 0, h - 1, 3);
      put3(aTailX + i, 0, -h, 2); put3(aTailX + i, 0, -h + 1, 3);
      put3(aTailX + i, h * 0.7, 0, 4); put3(aTailX + i, -h * 0.7, 0, 2);
    }
    // Yellow shaft
    for (let x = aTailX; x <= aTipX - 3; x += 0.6) {
      for (let a = 0; a < Math.PI * 2; a += 0.6) {
        put3(x, Math.cos(a) * 1.4, Math.sin(a) * 1.4, Math.sin(a) > 0.3 ? 8 : Math.sin(a) < -0.3 ? 6 : 7);
      }
    }
    // Plump bright red flared rubber suction cup tip!
    for (let dx = -3; dx <= 2.5; dx += 0.55) {
      const r = dx < 0 ? 2.5 + (dx + 3) * 0.6 : 5.4;
      for (let a = 0; a < Math.PI * 2; a += 0.22) {
        const y = Math.cos(a) * r, z = Math.sin(a) * r;
        put3(aTipX + dx, y, z, z > 2 ? 11 : dx > 1.5 || z < -2.5 ? 9 : 10);
      }
    }
    put3(aTipX - 1, -2.0, 3.8, 13);

    if (launch > 3 && launch < 9) {
      put3(aTailX - 3, 2, 4, 13); put3(aTailX - 4, -2, -4, 5);
    }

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suctionbow_iso;
},
function(){
const marblerun_iso = (() => {
  // ビー玉コースター（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [32,118,178],[74,182,240],[146,226,255],[218,246,255],
    [172,118,16],[248,200,40],[255,234,112],[255,250,188],
    [136,22,42],[226,46,60],[255,116,112],[255,255,255],
    [48,148,96],[106,214,142]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 62, sc = 0.85;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.04;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };
  const pillar = (cx, cy, z0, z1, lo, mid, hi) => {
    for (let z = z0; z <= z1; z += 0.6) {
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        const r = z < z0 + 2 ? 4.2 : 2.5;
        const wx = Math.cos(a) * r, wy = Math.sin(a) * r;
        put3(cx + wx, cy + wy, z, wx < -1 ? hi : wx > 1 ? lo : mid);
      }
    }
  };
  const upperPt = f => [-15 + f * 30, -9 + Math.sin(f * Math.PI) * 14, 37 - f * 15];
  const lowerPt = f => [15 - f * 30, 5 + Math.sin(f * Math.PI) * 10, 17 - f * 13];
  const chute = (ptFn, lo, mid, hi, shine) => {
    for (let i = 0; i <= 72; i++) {
      const [x, y, z] = ptFn(i / 72);
      for (let w = -3.2; w <= 3.2; w += 0.65) {
        const isWall = Math.abs(w) > 2.2;
        const c = isWall ? (w > 0 ? hi : shine) : mid;
        put3(x, y + w, z + (isWall ? 1.8 : 0), c);
        if (isWall) {
          put3(x, y + w, z + 0.7, lo);
          put3(x, y + w, z + 2.6, shine);
        }
      }
    }
  };
  const marble = (cx, cy, cz) => {
    const r = 3.8;
    for (let dz = -r; dz <= r; dz += 0.55)
      for (let dy = -r; dy <= r; dy += 0.55)
        for (let dx = -r; dx <= r; dx += 0.55) {
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          let c = 11;
          if (dz > 1.5 && dx < 0) c = 12;
          if (dz > 2.1 && dx < -0.9 && dy < 0.8) c = 13;
          else if (dz < -1.5 || dx > 1.5) c = 10;
          put3(cx + dx, cy + dy, cz + dz, c);
        }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mx, my, mz;
    if (u < 0.44) {
      [mx, my, mz] = upperPt(u / 0.44);
      mz += 3.6;
    } else if (u < 0.54) {
      const k = (u - 0.44) / 0.10;
      const p1 = upperPt(1), p2 = lowerPt(0);
      mx = p1[0] + (p2[0] - p1[0]) * k;
      my = p1[1] + (p2[1] - p1[1]) * k;
      mz = (p1[2] + 3.6) + ((p2[2] + 3.6) - (p1[2] + 3.6)) * k * k;
    } else if (u < 0.96) {
      [mx, my, mz] = lowerPt((u - 0.54) / 0.42);
      mz += 3.6;
    } else {
      mx = -15; my = 5; mz = 7.5;
    }

    grid.fill(0);
    zbuf.fill(-9999);

    // Translucent blue & green support pillars
    pillar(-15, -9, 0, 38, 2, 3, 4);
    pillar(15, 5, 0, 23, 2, 3, 4);
    pillar(0, -1, 0, 28, 14, 15, 5);

    // Top yellow funnel entry cup
    for (let z = 37; z <= 46; z += 0.6) {
      const r = 4.2 + (z - 37) * 0.45;
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        put3(-15 + Math.cos(a) * r, -9 + Math.sin(a) * r, z, Math.cos(a) < -0.2 ? 9 : Math.cos(a) > 0.4 ? 6 : 7);
      }
    }

    // Upper yellow curved chute & lower sky-blue curved chute
    chute(upperPt, 6, 7, 8, 9);
    chute(lowerPt, 2, 3, 4, 5);

    // Drop collar cup connecting right end
    for (let z = 16; z <= 24; z += 0.65)
      for (let a = 0; a < Math.PI * 2; a += 0.35)
        put3(15 + Math.cos(a) * 4.5, 5 + Math.sin(a) * 4.5, z, Math.cos(a) < 0 ? 4 : 2);

    // Green catch basin cup at bottom-left exit!
    for (let z = 0; z <= 6.5; z += 0.65) {
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        put3(-15 + Math.cos(a) * 5.8, 5 + Math.sin(a) * 5.8, z, z > 5.5 ? 5 : Math.cos(a) < 0 ? 15 : 14);
      }
    }

    // Glossy red marble rolling along the 3D tracks!
    marble(mx, my, mz);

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marblerun_iso;
},
function(){
const balancingbird_iso = (() => {
  // やじろべえの鳥（iso） 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [168,116,16],[244,196,36],[255,232,96],[255,250,188],
    [156,54,18],[236,104,28],[255,168,78],
    [18,58,148],[42,126,232],[122,202,255],[204,238,255]
  ];
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  const ox = 40, oy = 60, sc = 0.88;
  const put3 = (X, Y, Z, c) => {
    const sx = Math.round(ox + (X - Y) * sc);
    const sy = Math.round(oy + (X + Y) * 0.5 * sc - Z * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const zVal = X + Y + Z * 0.04;
    const gi = sy * S + sx;
    if (zVal < zbuf[gi]) return;
    zbuf[gi] = zVal;
    grid[gi] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.24;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const pivZ = 27.0;
    const bput = (lx, ly, lz, c) => {
      put3(lx * ct - lz * st, ly, pivZ + lx * st + lz * ct, c);
    };

    grid.fill(0);
    zbuf.fill(-9999);

    // Sleek blue triangular pyramid pedestal stand underneath beak pivot
    for (let z = 0; z <= 26.5; z += 0.6) {
      const f = z / 26.5;
      const hw = 10.5 * (1 - f) + 0.8;
      for (let x = -hw; x <= hw; x += 0.6) {
        bFill: {
          if (Math.abs(x) < hw - 0.8 && z > 1.0) {
            put3(x, hw, z, 10);
            put3(x, -hw, z, 11);
          } else {
            for (let y = -hw; y <= hw; y += 0.6) {
              put3(x, y, z, x > hw - 0.8 ? 9 : z < 1.2 ? 9 : y > 0 ? 10 : 12);
            }
          }
          break bFill;
        }
      }
    }
    // Base square trim lip
    for (let x = -12; x <= 12; x += 0.65)
      for (let y = -12; y <= 12; y += 0.65)
        if (Math.abs(x) > 10.8 || Math.abs(y) > 10.8) { put3(x, y, 1.5, 12); put3(x, y, 0.5, 9); }

    // Fanned tail feathers extending behind (-Y)
    for (let ly = -15; ly <= -5; ly += 0.6) {
      const f = (-5 - ly) / 10;
      const hw = 4.0 + f * 6.0;
      for (let lx = -hw; lx <= hw; lx += 0.6) {
        bput(lx, ly, 4.5 + f * 2.5, ly < -13 ? 9 : Math.abs(lx) > hw - 1.5 ? 2 : (lx < 0 ? 4 : 3));
        bput(lx, ly, 3.6 + f * 2.5, 2);
      }
    }

    // Wide swept-out yellow wings with blue/orange weighted tips rocking smoothly!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 26; i += 0.6) {
        const f = i / 26;
        const lx = side * i;
        const yFront = 4.5 + Math.sin(f * Math.PI * 0.6) * 6.0;
        const yBack = -6.0 + Math.pow(f, 0.9) * 8.5;
        for (let ly = yBack; ly <= yFront; ly += 0.6) {
          let c = 3;
          if (i >= 21) c = ly > 3 ? 11 : 10;
          else if (i >= 18) c = 7;
          else if (ly < yBack + 1.5) c = side < 0 ? 5 : 4;
          else if (ly > yFront - 1.2) c = 2;
          else if (Math.floor(i) % 5 === 0) c = 2;
          bput(lx, ly, 4.2, c);
          bput(lx, ly, 3.2, i >= 21 ? 9 : 2);
        }
      }
    }

    // Central plump yellow bird body & head above pivot beak
    for (let dz = 1; dz <= 11; dz += 0.6)
      for (let dy = -6; dy <= 7; dy += 0.6)
        for (let dx = -5; dx <= 5; dx += 0.6) {
          if ((dx * dx) / 25 + (dy * dy) / 42 + ((dz - 5.5) * (dz - 5.5)) / 30 > 1.0) continue;
          bput(dx, dy, dz, dz > 7.5 && dx < 1 ? 5 : dx > 2.5 || dz < 3 ? 2 : 4);
        }
    bput(-2.8, 5.2, 6.2, 1); bput(2.8, 5.2, 6.2, 1);

    // Pointed orange balancing beak reaching down EXACTLY to stationary pivot (0, 0, pivZ)!
    for (let lz = 0; lz <= 4.5; lz += 0.5) {
      const hw = lz * 0.58;
      for (let lx = -hw; lx <= hw; lx += 0.5)
        for (let ly = 0; ly <= hw + 1.5; ly += 0.6)
          bput(lx, ly, lz, lx < 0 ? 8 : lz < 0.8 ? 6 : 7);
    }

    // Balance sparkle dot right at pivot point
    if ((t % 12) < 3) {
      put3(0, 2, pivZ - 0.5, 12); put3(-2, 2, pivZ, 12); put3(2, 2, pivZ, 12);
    }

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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balancingbird_iso;
}
]);
