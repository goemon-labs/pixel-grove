window.pixelBatch("3631-16bit",[
function(){
const magneticdrawing_16bit = (() => {
  const S = 74, N = 48;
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
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Blue slider sweeps smoothly left->right erasing the blue wave, then returns restoring it!
    let sliderX, eraseMode;
    if (u < 0.50) {
      sliderX = 16 + Math.round((u / 0.50) * 41);
      eraseMode = true;
    } else {
      sliderX = 57 - Math.round(((u - 0.50) / 0.50) * 41);
      eraseMode = false;
    }

    grid.fill(0);
    // Chunky red rounded carry handle arching over top!
    rect(24, 11, 49, 19, 3);
    rect(25, 11, 48, 12, 4);
    rect(26, 12, 47, 12, 5);
    // Open grip cutout hole in handle
    rect(29, 15, 44, 19, 0);
    rect(29, 14, 44, 14, 2);

    // Main vivid red plastic magnetic drawing frame!
    for (let y = 18; y <= 61; y++) {
      for (let x = 9; x <= 64; x++) {
        const corner = (x < 13 || x > 60) && (y < 22 || y > 57);
        if (corner) continue;
        let c = 3;
        if (y <= 20 || x <= 11) c = 4;
        else if (y >= 58 || x >= 62) c = 2;
        if (y === 19 && x >= 14 && x <= 26) c = 5;
        px(x, y, c);
      }
    }
    // Cute decorative molded yellow accent corner dots!
    disc(15, 24, 2, 15); px(14, 23, 16);
    disc(58, 24, 2, 15); px(57, 23, 16);

    // White recessed magnetic drawing board screen!
    rect(15, 27, 58, 49, 2);
    rect(16, 28, 57, 48, 12);
    rect(16, 28, 57, 29, 11);
    rect(16, 28, 17, 48, 11);
    // Subtle magnetic honeycomb grid texture
    for (let y = 31; y <= 47; y += 4)
      for (let x = 19; x <= 55; x += 4)
        px(x, y, 11);

    // Cute wavy blue magnetic doodle line across the white board!
    for (let x = 19; x <= 54; x++) {
      const visible = eraseMode ? x > sliderX + 2 : x >= sliderX - 1;
      if (!visible) continue;
      const wy = Math.round(38 + Math.sin((x - 19) * 0.34) * 5.2);
      px(x, wy - 1, 8);
      px(x, wy, 7);
      px(x, wy + 1, 6);
    }
    // Tiny cute spiral star doodle accent on right edge when visible
    if ((eraseMode && sliderX < 48) || (!eraseMode && sliderX < 52)) {
      px(50, 32, 7); px(51, 31, 8); px(52, 32, 7);
    }

    // Bottom horizontal recessed eraser slider slot groove!
    rect(15, 53, 58, 57, 1);
    rect(16, 54, 57, 56, 10);
    rect(16, 54, 57, 54, 2);

    // Bright blue sliding eraser knob gliding along the groove!
    rect(sliderX - 3, 52, sliderX + 3, 58, 1);
    rect(sliderX - 2, 53, sliderX + 2, 57, 7);
    rect(sliderX - 2, 53, sliderX + 2, 53, 9);
    rect(sliderX - 1, 54, sliderX - 1, 56, 8);
    rect(sliderX + 1, 54, sliderX + 1, 56, 6);
    rect(sliderX - 2, 57, sliderX + 2, 57, 6);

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
return magneticdrawing_16bit;
},
function(){
const claytub_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,36],
    [138,24,42],[222,46,60],[255,116,112],[255,198,194],  // red 2..5
    [172,118,16],[250,204,42],[255,236,118],[255,252,196],// yellow 6..9
    [20,58,148],[42,126,232],[122,202,255],[204,238,255], // blue 10..13
    [22,110,58],[50,196,92],[146,246,158],                // green star cutter 14..16
    [186,196,216],[244,248,255]                           // white label blank 17..18
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const starTest = (dx, dy, rO, rI) => {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const t = Math.abs(sect - Math.PI / 5) / (Math.PI / 5);
    return Math.hypot(dx, dy) <= rI + (rO - rI) * t;
  };
  const drawTub = (cx, botY, rTop, rBot, h, baseC, hasLid, lidLift = 0, lidTilt = 0, doughRise = 0) => {
    // Tapered plastic tub cylinder body
    for (let i = 0; i <= h; i++) {
      const f = i / h;
      const rx = rTop - f * (rTop - rBot);
      const y = botY - h + i;
      const curveY = 3.5;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const yOff = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * curveY);
        const yy = y + yOff;
        let c = baseC + 1;
        if (dx < -rx * 0.45) c = baseC + 2;
        else if (dx > rx * 0.45 || i > h - 2) c = baseC;
        if (i >= 6 && i <= h - 6 && Math.abs(dx) < rx * 0.55) c = dx < 0 ? 18 : 17;
        px(Math.round(cx + dx), yy, c);
      }
    }
    // Open interior rim + rising soft yellow modeling clay mound!
    const topY = botY - h;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -Math.ceil(rTop); dx <= Math.ceil(rTop); dx++) {
        if ((dx * dx) / (rTop * rTop) + (dy * dy) / 16 <= 1.0) {
          px(Math.round(cx + dx), topY + dy, baseC);
        }
      }
    }
    if (doughRise > 0) {
      const riseH = 3 + doughRise;
      for (let dy = -riseH; dy <= 2; dy++) {
        const w = Math.round(rTop * 0.78 * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((riseH + 1) * (riseH + 1)))));
        for (let dx = -w; dx <= w; dx++) {
          let c = baseC + 1;
          if (dx < -w * 0.3 && dy < 0) c = baseC + 2;
          if (dx === -Math.round(w * 0.35) && dy <= -Math.round(riseH * 0.45)) c = baseC + 3;
          else if (dx > w * 0.45 || dy > 1) c = baseC;
          px(Math.round(cx + dx), Math.round(topY - 1 + dy), c);
        }
      }
    }
    // Snap-on ribbed plastic lid (either seated or floating & tilted!)
    if (hasLid) {
      const lCx = cx + Math.round(lidTilt * 10);
      const lCy = topY - 2 - lidLift;
      const cl = Math.cos(lidTilt), sl = Math.sin(lidTilt);
      for (let ly = -4; ly <= 4; ly++) {
        for (let lx = -Math.ceil(rTop + 1.5); lx <= Math.ceil(rTop + 1.5); lx++) {
          const d = (lx * lx) / ((rTop + 1.5) * (rTop + 1.5)) + (ly * ly) / 16;
          if (d > 1.0) continue;
          const x = Math.round(lCx + lx * cl - ly * sl);
          const y = Math.round(lCy + lx * sl + ly * cl);
          px(x, y, d > 0.76 ? (lx < 0 && ly < 0 ? baseC + 3 : baseC) : (ly < -1 ? baseC + 2 : baseC + 1));
          px(x, y + 2, baseC);
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Center yellow lid lifts & tilts up as soft yellow clay puffs upward, then returns!
    const wave = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const open = Math.pow(wave, 0.85);
    const lidLift = Math.round(open * 13);
    const lidTilt = open * 0.16;
    const doughRise = Math.round(open * 9);

    grid.fill(0);
    // Back left RED clay tub & back right BLUE clay tub
    drawTub(19, 49, 10.5, 8.8, 22, 2, true, 0, 0, 0);
    drawTub(54, 49, 10.5, 8.8, 22, 10, true, 0, 0, 0);

    // Front center YELLOW clay tub with floating lid & puffing yellow dough mound!
    drawTub(36.5, 53, 12.2, 10.2, 24, 6, true, lidLift, lidTilt, doughRise);

    // Cute green hollow star-shaped cookie cutter resting in front!
    const sx = 52, sy = 58;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (starTest(dx, dy * 1.6, 8.5, 3.8) && !starTest(dx, dy * 1.6, 5.2, 2.2)) {
          px(sx + dx, sy + dy, dy < -1 ? 16 : 15);
          px(sx + dx, sy + dy + 2, 14);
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
return claytub_16bit;
},
function(){
const balloonanimal_16bit = (() => {
  const S = 74, N = 48;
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
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const sausage = (x0, y0, x1, y1, r, sheenOff = -99) => {
    const steps = 22;
    // Ink contour first so balloon twists read crisply!
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * f);
      const cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = -r - 1; dy <= r + 1; dy++)
        for (let dx = -r - 1; dx <= r + 1; dx++)
          if (dx * dx + dy * dy <= (r + 1) * (r + 1)) px(cx + dx, cy + dy, 1);
    }
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * f);
      const cy = Math.round(y0 + (y1 - y0) * f);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r + 0.15) continue;
          let c = 3;
          if (dx + dy < -r * 0.4) c = 4;
          if (dx < -r * 0.3 && dy < -r * 0.3) c = 5;
          if (dx + dy > r * 0.75) c = 2;
          if (Math.abs(f - sheenOff) < 0.16 && dy <= -1 && dx <= 0) c = 6;
          px(cx + dx, cy + dy, c);
        }
      }
    }
  };
  const puff = (cx, cy, r) => {
    for (let dy = -r - 1; dy <= r + 1; dy++)
      for (let dx = -r - 1; dx <= r + 1; dx++)
        if (dx * dx + dy * dy <= (r + 1) * (r + 1)) px(cx + dx, cy + dy, 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r + 0.15) continue;
        let c = 3;
        if (dx + dy < -r * 0.45) c = 4;
        if (dx === -Math.round(r * 0.4) && dy === -Math.round(r * 0.4)) c = 6;
        else if (dx + dy > r * 0.7) c = 2;
        px(cx + dx, cy + dy, c);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wobble = Math.sin(u * Math.PI * 2) * 2.2;
    const tailBob = Math.sin(u * Math.PI * 4) * 2.4;
    const sheenF = (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 0.7 + 0.15;

    grid.fill(0);
    // Far hind & front legs (slightly deeper shade behind body)
    sausage(19, 44, 15, 58, 4);
    sausage(45, 44, 49, 58, 4);

    // Cute bouncy upright balloon tail & pom-pom tip!
    sausage(17, 36, 13, Math.round(28 + tailBob * 0.4), 3);
    puff(12, Math.round(24 + tailBob), 4);

    // Rounded glossy pink balloon torso sausage with gliding white highlight!
    sausage(19, 39, 42, 39, 6, sheenF);

    // Near hind & front balloon legs!
    sausage(22, 43, 21, 60, 4);
    sausage(42, 43, 43, 60, 4);

    // Upright neck balloon segment!
    sausage(43, 38, 45, 25, 5, 0.35);

    // Right-facing snout balloon + cute tied knot nose tip!
    sausage(46, 25, 59, 25, 5, 0.4);
    px(63, 25, 2); px(64, 24, 3); px(64, 26, 3);

    // Far drooping balloon ear peeking behind
    sausage(47, 22, 46 + Math.round(wobble * 0.5), 11, 4);
    // Near big drooping shiny pink ear wobbling softly!
    sausage(41, 21, Math.round(37 + wobble), 11, 5, 0.25);

    // Extra crisp sliding white rubber sheen arc across the torso!
    const shX = Math.round(21 + sheenF * 20);
    px(shX, 34, 6); px(shX + 1, 34, 6); px(shX + 2, 35, 5);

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
return balloonanimal_16bit;
},
function(){
const toyparachute_16bit = (() => {
  const S = 74, N = 48;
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
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.sin(u * Math.PI * 2) * 0.14;
    const puff = Math.sin(u * Math.PI * 4) * 1.8;
    const pivX = 36, pivY = 17;
    const ct = Math.cos(swing), st = Math.sin(swing);
    const pt = (lx, ly) => [pivX + lx * ct - ly * st, pivY + lx * st + ly * ct];

    grid.fill(0);
    // Suspension cords from canopy scalloped edge down to the swinging blue figure!
    const cW = 22 + puff;
    const cRimY = 16 - puff * 0.35;
    const figHandsL = pt(-5, 31);
    const figHandsR = pt(5, 31);
    const anchors = [-cW, -cW * 0.55, -cW * 0.15, cW * 0.15, cW * 0.55, cW];
    for (let i = 0; i < anchors.length; i++) {
      const top = pt(anchors[i], cRimY);
      const bot = i < 3 ? figHandsL : figHandsR;
      line(top[0], top[1], bot[0], bot[1], 6);
    }

    // Striped red & white cloth parachute canopy breathing gently plump!
    for (let ly = -10; ly <= Math.round(cRimY + 2); ly++) {
      for (let lx = -Math.ceil(cW + 1); lx <= Math.ceil(cW + 1); lx++) {
        const ny = (ly - cRimY) / (cRimY + 8);
        if (ny > 0) continue;
        const nx = lx / cW;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        // Scalloped curved bottom rim cut!
        const scallop = Math.abs(Math.sin(nx * Math.PI * 2.5)) * 2.0;
        if (ly > cRimY - scallop) continue;
        // 5 vertical stripes curving smoothly across hemisphere!
        const stripe = Math.floor((nx / Math.max(0.28, Math.sqrt(Math.max(0.05, 1 - ny * ny * 0.55))) + 1) * 2.5);
        const isRed = (stripe & 1) === 0;
        let c;
        if (isRed) c = (ny < -0.5 && nx < 0.15) ? 4 : (nx > 0.55 || ly > cRimY - 4) ? 2 : 3;
        else c = (ny < -0.5 && nx < 0.15) ? 8 : (nx > 0.55 || ly > cRimY - 4) ? 5 : 7;
        const [x, y] = pt(lx, ly);
        px(Math.round(x), Math.round(y), c);
      }
    }

    // Cute tiny blue plastic parachuting mini toy figure swinging underneath!
    const drawFig = (lx, ly, r, c) => {
      const [x, y] = pt(lx, ly);
      disc(Math.round(x), Math.round(y), r, c);
    };
    // Arms holding risers upward
    const armL0 = pt(-3, 37), armR0 = pt(3, 37);
    for (let k = -1; k <= 1; k++) {
      line(armL0[0] + k, armL0[1], figHandsL[0] + k, figHandsL[1], k < 0 ? 11 : 10);
      line(armR0[0] + k, armR0[1], figHandsR[0] + k, figHandsR[1], k > 0 ? 9 : 10);
    }
    // Legs kicking gently below torso
    const legL1 = pt(-3, 47), legR1 = pt(3, 47);
    const hipL = pt(-2, 42), hipR = pt(2, 42);
    for (let k = -1; k <= 1; k++) {
      line(hipL[0] + k, hipL[1], legL1[0] + k, legL1[1], k < 0 ? 11 : 10);
      line(hipR[0] + k, hipR[1], legR1[0] + k, legR1[1], k > 0 ? 9 : 10);
    }
    drawFig(-3, 48, 2, 9);
    drawFig(3, 48, 2, 9);
    // Blue torso suit
    for (let ly = 36; ly <= 43; ly++)
      for (let lx = -4; lx <= 4; lx++)
        drawFig(lx, ly, 0, lx < -1 ? 11 : lx > 2 ? 9 : 10);
    // White harness strap X on chest
    const hs1 = pt(-3, 36), hs2 = pt(3, 42), hs3 = pt(3, 36), hs4 = pt(-3, 42);
    line(hs1[0], hs1[1], hs2[0], hs2[1], 7);
    line(hs3[0], hs3[1], hs4[0], hs4[1], 7);
    // Cute round head & blue cap helmet
    drawFig(0, 32, 4, 1);
    drawFig(0, 32, 3, 13);
    drawFig(-1, 31, 1, 12);
    // Eyes
    drawFig(-1, 33, 0, 1); drawFig(1, 33, 0, 1);
    // Cute rounded helmet dome
    for (let lx = -3; lx <= 3; lx++) drawFig(lx, 29, 0, lx < 0 ? 11 : 10);
    drawFig(-2, 30, 0, 10); drawFig(2, 30, 0, 9);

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
return toyparachute_16bit;
},
function(){
const zoetrope_16bit = (() => {
  const S = 74, N = 36;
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
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    const cx = 36.5, rx = 24.0, ry = 7.5;
    const yTop = 21, yBot = 45;

    grid.fill(0);
    // Ornate turned gold pedestal stand & round base!
    for (let dx = -17; dx <= 17; dx++) {
      const yB = 58 + Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / 289)) * 5.0);
      for (let y = 57; y <= yB + 2; y++) {
        px(Math.round(cx + dx), y, y > yB ? 6 : dx < -6 ? 8 : dx > 7 ? 6 : 7);
      }
    }
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -17; dx <= 17; dx++)
        if ((dx * dx) / 289 + (dy * dy) / 25 <= 1.0)
          px(Math.round(cx + dx), 57 + dy, dy < -2 ? 9 : dx < -4 ? 8 : 7);
    // Vertical brass stem shaft
    for (let y = 46; y <= 57; y++) {
      const w = y > 53 ? 6 : y === 51 ? 5 : 3;
      for (let dx = -w; dx <= w; dx++)
        px(Math.round(cx + dx), y, dx < -1 ? 9 : dx < 1 ? 8 : 6);
    }

    // Back inside cream paper strip visible through open drum top!
    for (let y = yTop - 3; y <= yTop + 10; y++) {
      for (let dx = -Math.floor(rx - 1); dx <= Math.floor(rx - 1); dx++) {
        const dTop = (dx * dx) / ((rx - 1) * (rx - 1)) + ((y - yTop) * (y - yTop)) / ((ry - 1) * (ry - 1));
        if (dTop > 1.0 && y < yTop) continue;
        if (dTop <= 1.0 && y <= yTop + ry) {
          let c = dx < -10 ? 10 : dx > 12 ? 11 : 12;
          // Little galloping pony silhouette advancing smoothly across inner back wall!
          const a = Math.acos(Math.max(-1, Math.min(1, dx / rx)));
          const seg = ((a - spin + Math.PI * 8) / (Math.PI * 2 / 8)) % 1;
          const horsePhase = Math.floor(u * 8) % 2;
          if (y >= yTop - 2 && y <= yTop + 4 && seg > 0.32 && seg < 0.68) {
            if (y === yTop + 1 || (y === yTop && seg > 0.45 && seg < 0.62)) c = 13;
            if (y === yTop + 2 + horsePhase && (seg < 0.42 || seg > 0.58)) c = 13;
          }
          px(Math.round(cx + dx), y, c);
        }
      }
    }

    // Outer rotating glossy black cylindrical drum body with gold bands & vertical viewing slits!
    for (let dx = -Math.floor(rx); dx <= Math.floor(rx); dx++) {
      const nx = dx / rx;
      const depth = Math.sqrt(Math.max(0, 1 - nx * nx));
      const yRimT = yTop + depth * ry;
      const yRimB = yBot + depth * ry;
      const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
      // 10 evenly spaced vertical viewing slits around the rotating cylinder!
      const slitCycle = ((theta / (Math.PI * 2 / 10)) % 1 + 1) % 1;
      const inSlit = slitCycle < 0.24;

      for (let y = Math.round(yRimT); y <= Math.round(yRimB); y++) {
        let c = 2;
        if (nx < -0.55) c = 4;
        else if (nx < -0.25) c = 3;
        else if (nx > 0.65) c = 1;
        // Gold top rim band & bottom decorative band!
        if (y <= yRimT + 2 || (y >= yRimB - 3 && y <= yRimB)) {
          c = nx < -0.45 ? 9 : nx < 0.1 ? 8 : nx > 0.55 ? 6 : 7;
        } else if (y >= yRimT + 11 && y <= yRimT + 12) {
          c = nx < -0.3 ? 8 : 7;
        } else if (inSlit && y >= yRimT + 4 && y <= yRimT + 10) {
          // Cream inner paper strip & tiny leaping brown pony visible inside each slit!
          const pY = Math.round(yRimT + 7 + Math.sin(u * Math.PI * 8 + theta * 2) * 1.2);
          c = (y === pY || y === pY - 1) && slitCycle > 0.06 && slitCycle < 0.18 ? 13 : 12;
        }
        // Subtle glossy vertical highlight reflection sweeping slightly left-of-center
        if (nx > -0.42 && nx < -0.30 && !inSlit && y > yRimT + 3 && y < yRimB - 4) c = 5;
        px(Math.round(cx + dx), y, c);
      }
    }

    // Back top golden rim ellipse (far half)
    for (let i = 0; i < 60; i++) {
      const a = Math.PI + (i / 59) * Math.PI;
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(yTop + Math.sin(a) * ry);
      px(x, y, Math.cos(a) < 0 ? 9 : 7);
      px(x, y + 1, 6);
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
return zoetrope_16bit;
},
function(){
const magicwandtoy_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,16,40],
    [182,78,122],[242,136,178],[255,194,218],[255,232,240], // pink wand 2..5
    [176,120,20],[248,198,48],[255,236,124],[255,252,202],  // gold wings/trim 6..9
    [138,20,46],[226,42,76],[255,112,142],[255,204,218],   // ruby heart 10..13
    [122,226,255],[255,255,255],[204,132,255]               // prism sparkles 14..16
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };
  const drawStar = (cx, cy, size, col) => {
    px(cx, cy, 15);
    for (let i = 1; i <= size; i++) {
      const c = i === 1 ? col : 15;
      px(cx - i, cy, c); px(cx + i, cy, c);
      px(cx, cy - i, c); px(cx, cy + i, c);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const prism = Math.floor(u * 4); // rainbow glint shifts across heart gem!
    const sp1 = Math.sin(u * Math.PI * 2);
    const sp2 = Math.sin(u * Math.PI * 2 + Math.PI * 0.9);
    const wingBob = Math.round(Math.sin(u * Math.PI * 4) * 1.0);

    grid.fill(0);
    // Diagonal long pink wand handle rod from bottom-left (16, 58) up to top-right (46, 28)
    for (let i = 0; i <= 36; i++) {
      const f = i / 36;
      const x = Math.round(16 + f * 30);
      const y = Math.round(58 - f * 30);
      for (let d = -2; d <= 2; d++) {
        px(x + d, y + d, d < -1 ? 5 : d < 1 ? 3 : 2);
      }
    }
    // Cute golden pommel heart ball at bottom-left tip
    disc(15, 59, 4, 1); disc(15, 59, 3, 7); px(14, 58, 9); px(16, 60, 6);
    // Decorative gold ferrule collar beneath heart gem
    for (let d = -4; d <= 4; d++) {
      px(41 + d, 33 + d, d < -1 ? 9 : d > 2 ? 6 : 7);
      px(42 + d, 34 + d, d < -1 ? 8 : d > 2 ? 6 : 7);
    }

    // Ornate curved golden angel wings cradling the heart left & right!
    const hCx = 46, hCy = 26;
    const drawWing = (dir) => {
      // Three layered swooping gold feather arcs!
      for (let fIdx = 0; fIdx < 3; fIdx++) {
        const len = 16 - fIdx * 3;
        for (let i = 0; i <= len; i++) {
          const f = i / len;
          const wx = Math.round(hCx + dir * (6 + i * 0.85));
          const wy = Math.round(hCy - 4 + fIdx * 4.5 - Math.sin(f * Math.PI * 0.72) * (6 - fIdx) + wingBob * f);
          const r = i < 4 ? 2 : 1;
          disc(wx, wy, r, f < 0.35 ? 8 : f > 0.75 ? 9 : 7);
          px(wx, wy + 1, 6);
        }
      }
    };
    drawWing(-1);
    drawWing(1);
    // Actually angle wings slightly perpendicular to wand shaft for balanced symmetry!
    // Left-upper wing + lower-right wing accents look enchanting:
    // Big central faceted translucent ruby heart jewel!
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        // Classic parametric heart test
        const nx = dx / 10.5;
        const ny = -(dy - 1.5) / 10.5;
        const v = nx * nx + ny * ny - 1;
        if (v * v * v - nx * nx * ny * ny * ny > 0) continue;
        const d = Math.hypot(nx, ny);
        let c = 11;
        // Faceted gem rainbow shimmer sweep!
        const facet = Math.abs(nx * 1.1 + ny * 0.9);
        if (d > 0.82 && dy > 2) c = 10;
        else if (facet < 0.25 && dy < 1) {
          c = prism === 0 ? 15 : prism === 1 ? 14 : prism === 2 ? 9 : 16;
        } else if (nx < -0.15 && ny > 0.05) {
          c = 12;
        } else if (nx > 0.35 && ny < 0.1) {
          c = 10;
        } else if (dy < -1 && nx > -0.3 && nx < 0.3) {
          c = prism === 2 ? 14 : 13;
        }
        // Crisp inner golden bezel rim
        if (v * v * v - nx * nx * ny * ny * ny > -0.18) c = (dx + dy < 0) ? 8 : 6;
        px(hCx + dx, hCy + dy, c);
      }
    }
    // Crisp heart specular shine dot
    px(hCx - 5, hCy - 4, 15); px(hCx - 4, hCy - 4, 15); px(hCx - 5, hCy - 3, 13);

    // Two twinkling four-point magic sparkle stars blinking around the wand!
    if (sp1 > 0.1) drawStar(29, 20, sp1 > 0.65 ? 4 : 2, sp1 > 0.65 ? 9 : 14);
    if (sp2 > 0.1) drawStar(58, 41, sp2 > 0.65 ? 4 : 2, sp2 > 0.65 ? 16 : 9);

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
return magicwandtoy_16bit;
},
function(){
const toyboomerang_16bit = (() => {
  const S = 74, N = 36;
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
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Continuous horizontal spin tilted in mild 3/4 view so wings glide crisply!
    const spin = u * Math.PI * 2;
    const cx = 36.5, cy = 36.5;
    const squashY = 0.72;

    grid.fill(0);
    // Evaluate 3-blade boomerang SDF per pixel (gives razor-clean anti-speckle 16bit shapes!)
    const drawLayer = (yOff, isThickness) => {
      for (let y = 6; y < S - 6; y++) {
        for (let x = 6; x < S - 6; x++) {
          const rx = x - cx;
          const ry = (y - (cy + yOff)) / squashY;
          const dist = Math.hypot(rx, ry);
          if (dist > 27.5) continue;
          const ang = Math.atan2(ry, rx) - spin;
          // Nearest of 3 symmetrical swept blades (120deg apart)
          let hit = false, isTip = false, isEdge = false, isHub = false, bladeIdx = 0;
          if (dist < 7.6) {
            hit = true; isHub = true;
          } else {
            for (let k = 0; k < 3; k++) {
              const ba = k * (Math.PI * 2 / 3);
              // Swept curved boomerang arm center line!
              const rel = Math.atan2(Math.sin(ang - ba), Math.cos(ang - ba));
              const curveOffset = Math.pow(dist / 26, 1.3) * 0.24;
              const off = (rel - curveOffset) * dist;
              const w = dist < 12 ? 5.2 : dist < 21 ? 4.8 : Math.max(0, 4.8 - (dist - 21) * 0.65);
              if (Math.abs(off) <= w && dist <= 26.2) {
                hit = true;
                bladeIdx = k;
                isTip = dist > 16.8;
                isEdge = Math.abs(off) > w - 1.4;
                break;
              }
            }
          }
          if (!hit) continue;
          if (isThickness) {
            grid[y * S + x] = (bladeIdx >= 0 && dist > 16.8 && !isHub) ? 6 : 2;
          } else {
            let c;
            if (isHub) {
              c = dist < 4.0 ? ((rx + ry < 0) ? 8 : 6) : ((rx + ry < -2) ? 5 : 3);
            } else if (isTip) {
              c = (ry < -4 || isEdge) ? 8 : 7;
              if (Math.cos(ang - u * Math.PI * 4) > 0.72 && isEdge) c = 9;
            } else {
              c = (ry < -4) ? 4 : 3;
              if (isEdge && Math.cos(ang - u * Math.PI * 4) > 0.68) c = 9;
              else if (isEdge && rx + ry < 0) c = 5;
            }
            // Subtle molded center ridge stripe along each arm
            if (!isHub && !isTip && dist > 9 && dist < 16 && Math.abs(Math.atan2(Math.sin(ang - bladeIdx * Math.PI * 2 / 3), Math.cos(ang - bladeIdx * Math.PI * 2 / 3))) < 0.06) {
              c = 5;
            }
            grid[y * S + x] = c;
          }
        }
      }
    };
    drawLayer(4, true);
    drawLayer(3, true);
    drawLayer(2, true);
    drawLayer(0, false);

    // Subtle crisp spinning white speed ticks hugging the outer flight arc
    for (let k = 0; k < 3; k++) {
      const a = spin + k * (Math.PI * 2 / 3) - 0.55;
      for (let s = 0; s < 5; s++) {
        const x = Math.round(cx + Math.cos(a - s * 0.06) * 28.5);
        const y = Math.round(cy + Math.sin(a - s * 0.06) * 28.5 * squashY);
        if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) {
          grid[y * S + x] = s < 2 ? 9 : 8;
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
return toyboomerang_16bit;
},
function(){
const suctionbow_16bit = (() => {
  const S = 74, N = 36;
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
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const line = (x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Draw back string & bend bow limbs, then snap arrow slightly forward & return!
    let pull = 0, launch = 0;
    if (u < 0.36) {
      pull = Math.sin((u / 0.36) * Math.PI * 0.5);
    } else if (u < 0.50) {
      pull = 1;
    } else if (u < 0.68) {
      const k = (u - 0.50) / 0.18;
      pull = Math.max(0, 1 - k * 2.5);
      launch = Math.sin(k * Math.PI * 0.5) * 10;
    } else {
      const k = (u - 0.68) / 0.32;
      pull = 0;
      launch = (1 - k) * 10;
    }

    const tipX = Math.round(28 - pull * 4.5);
    const tipTopY = Math.round(12 + pull * 2.0);
    const tipBotY = Math.round(60 - pull * 2.0);
    const strMidX = Math.round(27 - pull * 13);

    grid.fill(0);
    // White elastic bowstring pulling smoothly backward!
    line(tipX, tipTopY, strMidX, 36, 13);
    line(tipX, tipBotY, strMidX, 36, 13);
    line(tipX - 1, tipTopY, strMidX - 1, 36, 12);
    line(tipX - 1, tipBotY, strMidX - 1, 36, 12);

    // Chunky safe rounded sky-blue plastic bow limbs flexing smoothly!
    for (let i = 0; i <= 50; i++) {
      const f = (i / 50) * 2 - 1; // -1..1 top to bottom
      const y = Math.round(36 + f * (24 - pull * 2));
      const bx = Math.round(tipX + (1 - f * f) * (15 + pull * 1.5));
      const isGrip = Math.abs(f) < 0.25;
      const rad = isGrip ? 3 : 2;
      disc(bx, y, rad, isGrip ? 7 : 3);
      px(bx - 1, y - 1, isGrip ? 8 : 5);
      px(bx + 1, y + 1, isGrip ? 6 : 2);
    }
    // Rounded yellow safe tip caps on top & bottom bow tips
    disc(tipX, tipTopY, 3, 7); px(tipX - 1, tipTopY - 1, 8);
    disc(tipX, tipBotY, 3, 7); px(tipX - 1, tipBotY - 1, 8);

    // Yellow plastic safe arrow shaft with cute feathered tail & big red rubber suction cup!
    const aTailX = Math.round(strMidX + launch);
    const aTipX = aTailX + 34;
    // Soft blue plastic fletching tail feathers
    for (let i = 0; i < 6; i++) {
      px(aTailX + i, 33 + (i > 3 ? 1 : 0), 4);
      px(aTailX + i, 34, 3);
      px(aTailX + i, 38, 3);
      px(aTailX + i, 39 - (i > 3 ? 1 : 0), 2);
    }
    // Yellow arrow shaft passing cleanly across bow rest
    for (let x = aTailX; x <= aTipX - 4; x++) {
      px(x, 35, 8);
      px(x, 36, 7);
      px(x, 37, 6);
    }
    // Plump bright red rubber suction cup tip!
    for (let dy = -6; dy <= 6; dy++) {
      const w = Math.abs(dy) <= 3 ? 4 : 2;
      for (let dx = -3; dx <= 1; dx++) {
        if (dx === -3 && Math.abs(dy) > 3) continue;
        px(aTipX + dx, 36 + dy, dy < -2 ? 11 : dx > 0 || dy > 3 ? 9 : 10);
      }
    }
    // Flared suction rim edge on far right
    for (let dy = -6; dy <= 6; dy++) px(aTipX + 2, 36 + dy, dy < 0 ? 11 : 10);
    px(aTipX - 1, 33, 13); px(aTipX, 33, 11);

    // Subtle crisp release ticks
    if (launch > 3 && launch < 9) {
      px(aTailX - 3, 33, 13); px(aTailX - 4, 39, 5);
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
return suctionbow_16bit;
},
function(){
const marblerun_16bit = (() => {
  const S = 74, N = 48;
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
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const disc = (cx, cy, r, c) => {
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r + 0.25) px(cx + dx, cy + dy, c);
  };
  const upperPt = (f) => [
    Math.round(16 + f * 38),
    Math.round(21 + f * 15 - Math.sin(f * Math.PI) * 5)
  ];
  const lowerPt = (f) => [
    Math.round(54 - f * 38),
    Math.round(42 + f * 15 + Math.sin(f * Math.PI) * 4)
  ];
  const drawTrack = (ptFn, lo, mid, hi, shine) => {
    for (let i = 0; i <= 60; i++) {
      const [x, y] = ptFn(i / 60);
      // Translucent chute outer wall & bright curved lip!
      for (let dy = -2; dy <= 5; dy++) {
        px(x, y + dy, dy === -2 ? shine : dy <= 0 ? hi : dy <= 3 ? mid : lo);
      }
    }
  };
  const drawMarble = (cx, cy) => {
    disc(cx, cy, 5, 1);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        let c = 11;
        if (dx < -1 && dy < -1) c = 12;
        if (dx === -2 && dy === -2) c = 13;
        else if (dx + dy > 2.4) c = 10;
        px(cx + dx, cy + dy, c);
      }
    }
  };
  const drawPillar = (x, y0, y1, lo, mid, hi) => {
    for (let y = y0; y <= y1; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        px(x + dx, y, dx < -1 ? hi : dx > 1 ? lo : mid);
      }
    }
    // Rounded pillar base foot
    for (let dx = -5; dx <= 5; dx++) {
      px(x + dx, y1, dx < 0 ? hi : lo);
      px(x + dx, y1 + 1, lo);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mx, my;
    if (u < 0.44) {
      const k = u / 0.44;
      [mx, my] = upperPt(k);
      my -= 3;
    } else if (u < 0.54) {
      // Smooth drop from upper yellow track onto lower blue track!
      const k = (u - 0.44) / 0.10;
      const [ux, uy] = upperPt(1);
      const [lx, ly] = lowerPt(0);
      mx = Math.round(ux + (lx - ux) * k);
      my = Math.round((uy - 3) + ((ly - 3) - (uy - 3)) * k * k);
    } else if (u < 0.96) {
      const k = (u - 0.54) / 0.42;
      [mx, my] = lowerPt(k);
      my -= 3;
    } else {
      mx = 16; my = 54;
    }

    grid.fill(0);
    // Back vertical translucent blue support pillars
    drawPillar(19, 20, 62, 2, 3, 4);
    drawPillar(54, 30, 62, 2, 3, 4);
    // Middle accent green pillar connecting tiers
    drawPillar(37, 25, 60, 14, 15, 5);

    // Top yellow funnel entry cup!
    for (let y = 10; y <= 20; y++) {
      const hw = Math.round(9 - (y - 10) * 0.42);
      for (let dx = -hw; dx <= hw; dx++) {
        px(16 + dx, y, dx < -2 ? 9 : dx > 3 ? 6 : y < 13 ? 8 : 7);
      }
    }

    // Upper translucent yellow curved spiral rail!
    drawTrack(upperPt, 6, 7, 8, 9);
    // Drop-chute collar cup at right end
    for (let y = 33; y <= 43; y++) {
      px(52, y, 4); px(53, y, 3); px(56, y, 2);
    }

    // Draw marble behind track lip when rolling down upper or dropping
    drawMarble(mx, my);

    // Translucent front lower sky-blue curved rail!
    drawTrack(lowerPt, 2, 3, 4, 5);
    // Cute green catch basin cup at bottom-left exit!
    for (let y = 55; y <= 63; y++) {
      for (let dx = -6; dx <= 6; dx++) {
        px(16 + dx, y, y === 55 ? 5 : dx < -2 ? 15 : 14);
      }
    }

    // Subtle glossy rim dashes along translucent tracks showing marble passing through!
    px(26, 20, 13); px(27, 20, 13);
    px(38, 49, 13); px(39, 49, 13);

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
return marblerun_16bit;
},
function(){
const balancingbird_16bit = (() => {
  const S = 74, N = 48;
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
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Graceful seesaw balance rock pivoting EXACTLY around beak tip resting on blue stand!
    const tilt = Math.sin(u * Math.PI * 2) * 0.22;
    const pivX = 36.5, pivY = 35.0;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const bput = (lx, ly, c) => {
      px(Math.round(pivX + lx * ct - ly * st), Math.round(pivY + lx * st + ly * ct), c);
    };

    grid.fill(0);
    // Small sleek blue triangular pedestal stand underneath stationary beak pivot!
    for (let y = 36; y <= 63; y++) {
      const f = (y - 36) / 27;
      const hw = Math.round(1 + f * 12.5);
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 10;
        if (dx < -hw * 0.35) c = 11;
        else if (dx > hw * 0.45) c = 9;
        if (y === 63) c = 9;
        px(Math.round(pivX + dx), y, c);
      }
    }
    // Stand base lip highlight
    for (let dx = -15; dx <= 15; dx++) {
      px(Math.round(pivX + dx), 62, dx < 0 ? 12 : 10);
      px(Math.round(pivX + dx), 63, 9);
    }

    // Fanned tail feathers extending behind the balancing bird (top-back)
    for (let ly = -18; ly <= -6; ly++) {
      const f = (-6 - ly) / 12;
      const hw = Math.round(4 + f * 6.5);
      for (let lx = -hw; lx <= hw; lx++) {
        bput(lx, ly, ly < -14 ? 9 : Math.abs(lx) > hw - 2 ? 2 : (lx < 0 ? 4 : 3));
      }
    }

    // Wide swept-out yellow wings balancing smoothly like a seesaw!
    for (let side of [-1, 1]) {
      for (let i = 0; i <= 29; i++) {
        const f = i / 29;
        const lx = side * i;
        // Wings sweep slightly forward & widen dynamically like classic balancing eagle toy
        const yFront = 1.5 - Math.sin(f * Math.PI * 0.55) * 3.5 + f * 1.5;
        const yBack = -12 + Math.pow(f, 0.9) * 11.5;
        for (let ly = Math.round(yBack); ly <= Math.round(yFront); ly++) {
          let c = 3;
          if (ly <= yBack + 2) c = side < 0 ? 5 : 4;
          else if (ly >= yFront - 1) c = 2;
          else if (i % 5 === 0 && ly < yFront - 2) c = 2; // subtle crisp feather grooves
          // Classic weighted blue/orange wingtips!
          if (i >= 24) c = ly < -1 ? 11 : 10;
          else if (i >= 21) c = 7;
          bput(lx, ly, c);
        }
      }
    }

    // Central plump yellow body & head right above the beak tip!
    for (let ly = -12; ly <= 1; ly++) {
      const rx = 5.5 - Math.max(0, ly - (-4)) * 0.35;
      for (let lx = -Math.ceil(rx); lx <= Math.ceil(rx); lx++) {
        if ((lx * lx) / (rx * rx) + ((ly + 6) * (ly + 6)) / 42 > 1.0) continue;
        bput(lx, ly, lx < -1 && ly < -4 ? 5 : lx > 2 ? 2 : 4);
      }
    }
    // Cute round bird eyes peeking left & right of head
    bput(-3, -6, 1); bput(3, -6, 1);
    // Pointed orange balancing beak reaching down EXACTLY to stationary pivot (0, 0)!
    for (let ly = -3; ly <= 0; ly++) {
      const hw = Math.round((-ly) * 0.9);
      for (let lx = -hw; lx <= hw; lx++) {
        bput(lx, ly, lx < 0 ? 8 : ly === 0 ? 6 : 7);
      }
    }
    // Crisp tiny balance sparkle dot right at the pivot contact point!
    if ((t % 12) < 3) {
      px(36, 36, 12); px(35, 35, 12); px(38, 35, 12);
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
return balancingbird_16bit;
}
]);
