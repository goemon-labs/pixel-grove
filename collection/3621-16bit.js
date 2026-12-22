window.pixelBatch("3621-16bit",[
function(){
const toyteaset_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,20,38],
    [164,174,198],[216,224,240],[246,248,255],[255,255,255],
    [176,82,118],[238,134,172],[255,186,212],[255,228,238],
    [186,126,20],[250,206,52],[255,244,158],
    [52,158,92],[122,216,144]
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
  const drawFlower = (cx, cy) => {
    px(cx - 2, cy, 5); px(cx + 2, cy, 5);
    px(cx, cy - 2, 5); px(cx, cy + 2, 5);
    px(cx - 1, cy - 1, 9); px(cx + 1, cy - 1, 9);
    px(cx - 1, cy + 1, 9); px(cx + 1, cy + 1, 9);
    px(cx, cy, 11);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const potTilt = Math.sin(u * Math.PI * 2) * 0.095 + 0.03;
    const lidBob = Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 1.4);
    const sheenShift = Math.sin(u * Math.PI * 2) * 4.5;

    grid.fill(0);
    // Oval glossy white plastic serving tray!
    const tCx = 36.5, tCy = 48.0;
    for (let y = 33; y <= 65; y++) {
      for (let x = 6; x <= 68; x++) {
        const dBot = ((x - tCx) * (x - tCx)) / (30 * 30) + ((y - (tCy + 2.5)) * (y - (tCy + 2.5))) / (14 * 14);
        const dTop = ((x - tCx) * (x - tCx)) / (30 * 30) + ((y - tCy) * (y - tCy)) / (14 * 14);
        if (dBot <= 1.0 && dTop > 0.90 && y > tCy - 2) {
          px(x, y, x > tCx + 12 ? 2 : 3);
        } else if (dTop <= 1.0) {
          if (dTop > 0.84) {
            px(x, y, (y < tCy || x < tCx - 12) ? 5 : 2);
          } else if (dTop > 0.72) {
            px(x, y, y < tCy ? 3 : 4);
          } else {
            px(x, y, (x < tCx - 6 && y < tCy) ? 5 : 4);
          }
        }
      }
    }

    // Soft cast shadow ovals under teapot & 2 teacups
    for (const [sx, sy, srx, sry] of [[27, 47, 11, 5], [46, 53, 7, 3.2], [56, 47, 6.5, 3]]) {
      for (let y = Math.round(sy - sry); y <= Math.round(sy + sry); y++)
        for (let x = Math.round(sx - srx); x <= Math.round(sx + srx); x++)
          if (((x - sx) * (x - sx)) / (srx * srx) + ((y - sy) * (y - sy)) / (sry * sry) <= 1.0)
            px(x, y, 2);
    }

    // Cute pastel pink teapot tilting gently forward!
    const pCx = 27, pCy = 35;
    const ct = Math.cos(potTilt), st = Math.sin(potTilt);
    const pput = (lx, ly, c) => {
      px(Math.round(pCx + lx * ct - ly * st), Math.round(pCy + lx * st + ly * ct), c);
    };
    // Curved left handle loop
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI * 0.65 + (i / 24) * Math.PI * 1.3;
      const hx = -11 - Math.cos(a) * 6.5;
      const hy = -1 + Math.sin(a) * 8.2;
      for (let oy = -1; oy <= 1; oy++)
        for (let ox = -1; ox <= 1; ox++)
          pput(Math.round(hx + ox), Math.round(hy + oy), oy < 0 ? 8 : oy > 0 ? 6 : 7);
    }
    // Curved right pouring spout!
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      const spx = 9 + f * 9.5;
      const spy = 3 - f * 10.5;
      const rad = 3.2 - f * 1.4;
      for (let oy = -3; oy <= 3; oy++)
        for (let ox = -3; ox <= 3; ox++)
          if (ox * ox + oy * oy <= rad * rad)
            pput(Math.round(spx + ox), Math.round(spy + oy), oy < -0.5 ? 9 : oy > 1.2 ? 6 : 7);
    }
    // Round plump teapot body
    for (let ly = -11; ly <= 12; ly++) {
      for (let lx = -12; lx <= 12; lx++) {
        const d = (lx * lx) / 144 + (ly * ly) / 128;
        if (d > 1.0) continue;
        let c = 7;
        if (lx < -4 && ly < -2) c = 8;
        if (lx > 5 || ly > 7) c = 6;
        if (lx >= -6 && lx <= -3 && ly >= -6 && ly <= -2) c = 9;
        pput(lx, ly, c);
      }
    }
    // Cute flower decal on teapot belly (tiny white/yellow blossom + leaf)
    pput(2, 1, 13); pput(3, 2, 14);
    for (const [fx, fy, fc] of [[0,-1,5],[0,-3,5],[-2,-1,5],[2,-1,5],[0,-2,11]]) {
      pput(fx, fy + 2, fc);
    }
    // Rattling domed teapot lid & round yellow knob!
    for (let ly = -16; ly <= -9; ly++) {
      const hw = Math.round(Math.sqrt(Math.max(0, 1 - ((ly + 9) * (ly + 9)) / 52)) * 8.5);
      for (let lx = -hw; lx <= hw; lx++) {
        pput(lx, ly - lidBob, ly === -9 ? 6 : lx < -2 ? 9 : lx > 4 ? 6 : 8);
      }
    }
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++)
        if (dx * dx + dy * dy <= 4.2) pput(dx, -17 - lidBob + dy, (dx < 0 && dy < 0) ? 12 : 11);

    // Two matching pink plastic toy teacups with saucers & drifting glossy sheen!
    const drawCup = (cx, cy, phase) => {
      // Tiny white saucer rim
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -8; dx <= 8; dx++) {
          const d = (dx * dx) / 64 + (dy * dy) / 9;
          if (d <= 1.0)
            px(cx + dx, cy + 5 + dy, d > 0.78 && dy > 0 ? 1 : dy > 1 ? 2 : dy < -1 ? 5 : 4);
        }
      // Side handle ring
      for (let a = 0; a < 14; a++) {
        const ang = -1.2 + (a / 13) * 2.4;
        const hx = Math.round(cx + 5 + Math.cos(ang) * 3.2);
        const hy = Math.round(cy + Math.sin(ang) * 3.0);
        px(hx, hy, 8); px(hx + 1, hy, 7);
      }
      // Cup body
      const glintX = cx - 1 + Math.round(sheenShift * 0.45 * phase);
      for (let dy = -4; dy <= 4; dy++) {
        const hw = Math.round(6.0 - Math.max(0, dy) * 0.35);
        for (let dx = -hw; dx <= hw; dx++) {
          let c = 7;
          if (dx < -2) c = 8;
          else if (dx > 3 || dy > 2) c = 6;
          if (Math.abs((cx + dx) - glintX) <= 1 && dy >= -2 && dy <= 2) c = 5;
          px(cx + dx, cy + dy, c);
        }
      }
      // Cup opening rim (pastel pink rim + tiny liquid shadow)
      for (let dx = -6; dx <= 6; dx++) {
        px(cx + dx, cy - 5, 9);
        if (Math.abs(dx) < 5) px(cx + dx, cy - 4, dx < 0 ? 6 : 2);
      }
      px(cx, cy + 1, 11); px(cx - 1, cy + 1, 5); px(cx + 1, cy + 1, 5);
    };
    drawCup(55, 42, -1);
    drawCup(45, 48, 1);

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
return toyteaset_16bit;
},
function(){
const pulltoypuppy_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [136,84,42],[196,134,74],[234,184,116],[252,226,168],
    [138,24,40],[220,46,56],[255,112,108],
    [186,128,20],[250,206,52],[255,244,158],
    [108,60,36],[172,102,58]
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
  const drawWheel = (cx, cy, phase) => {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        let c = 7;
        if (d > 4.6) c = (dy < -2 && dx < 2) ? 8 : (dy > 2.5 ? 6 : 7);
        else if (d > 3.6) c = 6;
        else if (d > 1.8) {
          const a = Math.atan2(dy, dx) + phase;
          c = Math.cos(a * 3) > 0.35 ? 10 : 7;
        } else c = d < 0.8 ? 11 : 10;
        px(cx + dx, cy + dy, c);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 4;
    const bobY = Math.round(Math.sin(u * Math.PI * 4) * 1.1);
    const earFlap = Math.sin(u * Math.PI * 4) * 0.42;
    const tailFlap = Math.sin(u * Math.PI * 4 + 0.8) * 0.45;

    grid.fill(0);
    // Wavy yellow pull string extending forward right to small wooden pull bead!
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const sx = Math.round(50 + f * 15);
      const sy = Math.round(45 + bobY + Math.sin(f * Math.PI * 2 + u * Math.PI * 4) * 1.6);
      px(sx, sy, 10); px(sx, sy + 1, 9);
    }
    disc(65, 45 + bobY, 2, 7); px(64, 44 + bobY, 8);

    // Far-side pair of red wheels
    drawWheel(22, 54, spin);
    drawWheel(43, 54, spin);

    // Hinged upright wooden tail flapping playfully!
    const tPx = 15, tPy = 39 + bobY;
    const ct = Math.cos(tailFlap), st = Math.sin(tailFlap);
    for (let i = 0; i <= 10; i++) {
      const lx = -i * 0.55;
      const ly = -i * 0.9;
      for (let r = -2; r <= 2; r++) {
        const x = Math.round(tPx + (lx + r * 0.7) * ct - ly * st);
        const y = Math.round(tPy + (lx + r * 0.7) * st + ly * ct);
        px(x, y, r < 0 ? 13 : 12);
      }
    }
    disc(tPx, tPy, 2, 10); // brass hinge peg

    // Chunky light natural wooden puppy body (with subtle grain lines!)
    for (let y = 37 + bobY; y <= 50 + bobY; y++) {
      for (let x = 15; x <= 48; x++) {
        const corner = (x < 18 || x > 45) && (y < 40 + bobY || y > 47 + bobY);
        if (corner) continue;
        let c = 3;
        if (y <= 39 + bobY) c = 5;
        else if (y <= 41 + bobY) c = 4;
        else if (y >= 48 + bobY) c = 2;
        else if ((y - bobY) === 44 && x > 22 && x < 42) c = 4;
        px(x, y, c);
      }
    }
    // Red collar stripe around neck joint
    rect(37, 36 + bobY, 44, 39 + bobY, 7);
    rect(37, 36 + bobY, 44, 36 + bobY, 8);

    // Wooden puppy head & snout facing right!
    for (let dy = -11; dy <= 10; dy++) {
      for (let dx = -9; dx <= 15; dx++) {
        // Big rounded cranium + extending chunky wood snout right
        const inHead = (dx * dx) / 88 + (dy * dy) / 118 <= 1.0;
        const inSnout = dx >= 4 && dx <= 15 && dy >= -2 && dy <= 7 && ((dx - 6) * (dx - 6)) / 92 + ((dy - 2) * (dy - 2)) / 24 <= 1.0;
        if (!inHead && !inSnout) continue;
        let c = 3;
        if (dy < -7 && dx < 4) c = 5;
        else if (dy < -2 && dx < 8) c = 4;
        else if (dy > 6 || (inSnout && dy > 5)) c = 2;
        px(41 + dx, 27 + bobY + dy, c);
      }
    }
    // Shiny round red wooden nose tip & black bead eye!
    disc(55, 27 + bobY, 3, 7); px(54, 26 + bobY, 8);
    disc(46, 23 + bobY, 2, 1); px(45, 22 + bobY, 11);
    px(48, 30 + bobY, 2); px(49, 30 + bobY, 2); px(50, 30 + bobY, 2);

    // Hinged floppy darker-wood ear flapping back & forth!
    const ePx = 37, ePy = 21 + bobY;
    const ce = Math.cos(earFlap), se = Math.sin(earFlap);
    for (let ly = 0; ly <= 13; ly++) {
      const hw = ly > 9 ? 2 : 3.6;
      for (let lx = -4; lx <= 4; lx++) {
        if (Math.abs(lx) > hw) continue;
        const x = Math.round(ePx + lx * ce - ly * se);
        const y = Math.round(ePy + lx * se + ly * ce);
        px(x, y, lx < -1 ? 13 : lx > 2 ? 2 : 12);
      }
    }
    disc(ePx, ePy, 2, 10); px(ePx - 1, ePy - 1, 11); // brass hinge peg!

    // Near-side red spinning wheels (prominent wooden toy axles!)
    drawWheel(20, 56, spin);
    drawWheel(41, 56, spin);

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
return pulltoypuppy_16bit;
},
function(){
const foamdartblaster_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,20,38],
    [18,54,142],[36,116,226],[88,176,255],[192,236,255],
    [164,62,16],[244,118,28],[255,178,76],[255,226,158],
    [176,126,18],[252,208,44],[255,244,154],
    [60,68,94],[112,124,156],[178,192,220],[255,255,255]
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Trigger pulls back, soft yellow foam dart shoots cleanly out muzzle & returns!
    let trig = 0, dartOut = 0, recoil = 0;
    if (u < 0.18) {
      trig = u / 0.18;
    } else if (u < 0.45) {
      const k = (u - 0.18) / 0.27;
      trig = 1;
      dartOut = Math.round(Math.sin(k * Math.PI * 0.5) * 14);
      recoil = k < 0.35 ? -2 : -1;
    } else if (u < 0.72) {
      const k = (u - 0.45) / 0.27;
      trig = 1 - k * 0.5;
      dartOut = Math.round((1 - k) * 14);
      recoil = 0;
    } else {
      trig = Math.max(0, 0.5 - (u - 0.72) / 0.20 * 0.5);
    }
    const rx = recoil;

    grid.fill(0);
    // Chunky orange blaster pistol grip tilted slightly backward
    for (let y = 39; y <= 59; y++) {
      const sh = Math.round((y - 39) * 0.34);
      for (let x = 18 - sh + rx; x <= 29 - sh + rx; x++) {
        let c = 7;
        if (x === 18 - sh + rx || x === 19 - sh + rx) c = 8;
        else if (x >= 27 - sh + rx || y >= 57) c = 6;
        // Grippy molding notches
        if (y % 4 === 0 && x > 20 - sh + rx && x < 26 - sh + rx) c = 6;
        px(x, y, c);
      }
    }
    // Safe rounded trigger guard & sliding orange trigger!
    rect(26 + rx, 40, 38 + rx, 48, 3);
    rect(27 + rx, 40, 36 + rx, 45, 0);
    rect(27 + rx, 46, 37 + rx, 47, 2);
    const tx = 31 - Math.round(trig * 3) + rx;
    rect(tx, 39, tx + 2, 44, 7);
    px(tx, 39, 9);

    // Top orange priming slide rail
    rect(14 + rx, 20, 42 + rx, 26, 7);
    rect(15 + rx, 20, 41 + rx, 21, 9);
    rect(16 + rx, 22, 40 + rx, 22, 8);
    rect(14 + rx, 25, 42 + rx, 26, 6);
    for (let gx = 18; gx <= 34; gx += 4) rect(gx + rx, 21, gx + 1 + rx, 25, 6);

    // Main chunky rounded blue plastic blaster barrel & body!
    for (let y = 24; y <= 41; y++) {
      for (let x = 9 + rx; x <= 48 + rx; x++) {
        const roundL = x < 13 + rx && (y < 28 || y > 37);
        const roundR = x > 45 + rx && (y < 27 || y > 38);
        if (roundL || roundR) continue;
        let c = 3;
        if (y <= 26) c = 5;
        else if (y <= 29) c = 4;
        else if (y >= 38) c = 2;
        // White-blue recessed side panel line
        if (y === 33 && x >= 15 + rx && x <= 42 + rx) c = 2;
        if (y === 34 && x >= 15 + rx && x <= 42 + rx) c = 4;
        px(x, y, c);
      }
    }
    // Decorative gray cylinder vent & round screw bosses
    rect(20 + rx, 29, 34 + rx, 32, 13);
    rect(21 + rx, 30, 33 + rx, 31, 14);
    px(22 + rx, 30, 15);
    px(14 + rx, 36, 13); px(39 + rx, 36, 13);
    // Crisp glossy highlight streak
    rect(15 + rx, 25, 25 + rx, 25, 16);

    // Soft yellow foam dart with orange rubber tip sliding out of muzzle!
    if (dartOut > 0) {
      const dx0 = 40 + dartOut;
      rect(dx0, 29, dx0 + 10, 35, 11);
      rect(dx0, 29, dx0 + 9, 30, 12);
      rect(dx0, 34, dx0 + 10, 35, 10);
      // Soft rounded orange foam bumper tip
      rect(dx0 + 10, 29, dx0 + 13, 35, 7);
      rect(dx0 + 11, 28, dx0 + 12, 36, 7);
      rect(dx0 + 10, 29, dx0 + 12, 30, 9);
      // Crisp air pop puff sparks at muzzle when firing!
      if (dartOut >= 3 && dartOut <= 12) {
        px(51, 26, 16); px(51, 38, 16);
        px(53, 25, 5); px(53, 39, 5);
      }
    }

    // Safe bright orange muzzle nozzle shroud ring on barrel front!
    rect(44 + rx, 25, 51 + rx, 39, 7);
    rect(45 + rx, 25, 50 + rx, 27, 9);
    rect(45 + rx, 28, 50 + rx, 29, 8);
    rect(45 + rx, 37, 50 + rx, 39, 6);
    // Dark recessed barrel bore
    if (dartOut === 0) {
      rect(49 + rx, 29, 51 + rx, 35, 1);
      // Peek of yellow dart tip resting inside muzzle
      rect(48 + rx, 30, 49 + rx, 34, 11);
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
return foamdartblaster_16bit;
},
function(){
const digitalpet_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,24,42],
    [34,110,168],[74,174,234],[144,222,255],[218,246,255],
    [136,150,180],[198,210,232],[246,248,255],[255,255,255],
    [156,170,130],[194,206,162],[48,60,44],
    [186,128,18],[252,208,52],[255,244,160],
    [194,54,104],[248,118,162],[255,196,216]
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
    const hop = Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 4.5);
    const critterX = Math.round(36 + Math.sin(u * Math.PI * 2) * 3.5);
    const litBtn = Math.floor(u * 3); // 0, 1, 2 buttons lighting sequentially!

    grid.fill(0);
    // Silver ball-chain keychain loop at top!
    const beads = [
      [36,16],[34,13],[32,10],[33,7],[36,6],[39,7],[41,10],[39,13],[37,16]
    ];
    for (const [bx, by] of beads) {
      disc(bx, by, 1, 7);
      px(bx, by, 8);
      px(bx + 1, by + 1, 6);
    }
    // Plastic keychain eyelet tab at top of egg
    rect(33, 16, 40, 20, 3);
    rect(34, 17, 39, 18, 4);
    px(36, 17, 1); px(37, 17, 1);

    // Iconic chunky egg-shaped pastel sky-blue plastic handheld body!
    const cx = 36.5, cy = 42.5;
    for (let y = 19; y <= 65; y++) {
      const ny = (y - cy) / 23.0;
      if (Math.abs(ny) > 1.0) continue;
      // Wider rounded lower half, slightly tapered upper half (egg shape!)
      const eggW = (ny < 0 ? 18.8 + ny * 4.5 : 18.8 + ny * 3.2) * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.round(cx - eggW); x <= Math.round(cx + eggW); x++) {
        const nx = (x - cx) / Math.max(1, eggW);
        let c = 3;
        if (nx < -0.45 && ny < 0.1) c = 4;
        if (nx < -0.65 && ny < -0.25) c = 5;
        if (nx > 0.65 || ny > 0.72) c = 2;
        px(x, y, c);
      }
    }
    // Glossy white plastic rim gleam top-left of egg shell
    px(25, 25, 9); px(24, 27, 9); px(24, 28, 5); px(26, 24, 5);

    // Decorative playful scalloped yellow-white inner LCD bezel frame!
    for (let y = 26; y <= 49; y++) {
      for (let x = 23; x <= 50; x++) {
        const sc = (x < 25 || x > 48 || y < 28 || y > 47) && (((x + y) & 1) === 0);
        if (sc) continue;
        px(x, y, (y < 29 || x < 26) ? 15 : y > 46 ? 13 : 14);
      }
    }

    // Classic monochrome olive-green LCD screen (pixel critter hopping, zero letters!)
    rect(26, 29, 47, 46, 12);
    rect(27, 30, 46, 45, 11);
    rect(27, 30, 46, 31, 10);
    rect(27, 30, 28, 45, 10);
    // Tiny cute ground horizon dotted line inside LCD
    for (let x = 29; x <= 44; x += 2) px(x, 43, 10);

    // Cute bouncy monochrome pixel critter inside the LCD!
    const py = 38 - hop;
    rect(critterX - 3, py - 2, critterX + 3, py + 2, 12);
    rect(critterX - 2, py - 3, critterX + 2, py + 3, 12);
    // Tiny floppy ears
    px(critterX - 2, py - 4, 12); px(critterX + 2, py - 4, 12);
    // Eyes inside critter (light LCD cutout pixels)
    px(critterX - 1, py - 1, 11); px(critterX + 1, py - 1, 11);
    // Tiny hopping feet
    const step = (t % 6) < 3 ? 0 : 1;
    px(critterX - 2, py + 4 - step, 12);
    px(critterX + 2, py + 4 - (1 - step), 12);
    // Tiny pixel heart popping above when critter jumps high!
    if (hop >= 3) {
      px(critterX + 5, 32, 12); px(critterX + 7, 32, 12);
      px(critterX + 5, 33, 12); px(critterX + 6, 33, 12); px(critterX + 7, 33, 12);
      px(critterX + 6, 34, 12);
    }

    // Three chunky rounded buttons below screen lighting sequentially!
    const btns = [[27, 54], [36, 56], [45, 54]];
    for (let i = 0; i < 3; i++) {
      const [bx, by] = btns[i];
      const isLit = i === litBtn;
      disc(bx, by, 4, 1);
      disc(bx, by, 3, isLit ? 15 : 17);
      if (isLit) {
        px(bx - 1, by - 1, 9);
        px(bx, by - 2, 9);
        px(bx, by - 4, 15);
      } else {
        px(bx - 1, by - 1, 18);
        px(bx + 1, by + 1, 16);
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
return digitalpet_16bit;
},
function(){
const toypiano_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,18,34],
    [118,18,34],[182,30,46],[228,50,62],[255,114,112],[255,194,188],
    [172,180,204],[228,232,246],[252,253,255],[255,255,255],
    [36,38,56],[72,76,104],
    [186,128,20],[250,206,56],[255,244,158]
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Three white keys press down one-by-one from left to right!
    const activeKey = u < 0.72 ? Math.floor((u / 0.72) * 3) : -1;
    const targetKeys = [1, 3, 5];
    const sheenPos = Math.sin(u * Math.PI * 2) * 24;

    grid.fill(0);
    // Four short sturdy flared wooden legs underneath mini toy piano!
    rect(15, 53, 21, 61, 2); rect(16, 53, 18, 60, 4);
    rect(52, 53, 58, 61, 2); rect(53, 53, 55, 60, 3);
    rect(23, 51, 27, 56, 2);
    rect(46, 51, 50, 56, 2);

    // Side curved red wing cheeks flanking keyboard
    for (let y = 16; y <= 52; y++) {
      for (let x = 14; x <= 59; x++) {
        // Upright cabinet box
        let c = 4;
        if (y < 20) c = 5;
        else if (y > 49) c = 2;
        else if (x < 18) c = 5;
        else if (x > 54) c = 3;
        px(x, y, c);
      }
    }
    // Decorative sloped red top panel with sweeping crisp white gloss!
    for (let y = 12; y <= 20; y++) {
      const xL = 17 - Math.round((y - 12) * 0.4);
      const xR = 56 + Math.round((y - 12) * 0.4);
      for (let x = xL; x <= xR; x++) {
        let c = 4;
        if (y === 12 || y === 13) c = 6;
        else if (y === 20) c = 2;
        const d = Math.abs((x - 36 + (y - 16) * 0.8) - sheenPos);
        if (d < 3.0) c = 10;
        else if (d < 5.5) c = 6;
        px(x, y, c);
      }
    }
    // Front glossy red upper fallboard panel with golden music strip accent!
    rect(18, 22, 55, 36, 3);
    rect(19, 23, 54, 35, 4);
    for (let y = 23; y <= 35; y++) {
      for (let x = 19; x <= 54; x++) {
        const d = Math.abs((x - 36 + (y - 29) * 0.9) - sheenPos);
        if (d < 2.4) px(x, y, 6);
      }
    }
    // Cute golden trim emblem & piping strip
    rect(20, 35, 53, 36, 14);
    rect(20, 35, 53, 35, 15);
    rect(33, 27, 40, 30, 14);
    rect(34, 28, 39, 29, 15);
    px(35, 28, 10);

    // Projecting red keyboard bed frame!
    rect(11, 38, 62, 53, 2);
    rect(12, 39, 61, 52, 4);
    rect(12, 39, 61, 40, 5);
    rect(12, 50, 61, 52, 3);
    // Side white bevel highlight on cheek edge
    rect(12, 40, 14, 49, 5);
    rect(59, 40, 61, 49, 2);

    // White mini piano keys (8 keys wide, 3 sequential pressing down!)
    const keyX0 = 15;
    const keyW = 5;
    const keyGap = 1;
    for (let k = 0; k < 8; k++) {
      const kx = keyX0 + k * (keyW + keyGap);
      const isDown = activeKey >= 0 && k === targetKeys[activeKey];
      const pressY = isDown ? 2 : 0;
      // Dark slot under pressed key
      rect(kx, 39, kx + keyW - 1, 49, 1);
      // Key top face
      rect(kx, 39 + pressY, kx + keyW - 1, 47 + pressY, isDown ? 8 : 9);
      if (!isDown) rect(kx, 39, kx + keyW - 2, 40, 10);
      // Key front vertical bevel lip
      rect(kx, 48 + pressY, kx + keyW - 1, 49 + pressY, isDown ? 7 : 7);
    }
    // Crisp glossy black sharp keys resting between white keys!
    const sharps = [0, 1, 3, 4, 5];
    for (const s of sharps) {
      const sx = keyX0 + s * (keyW + keyGap) + 3;
      rect(sx, 39, sx + 3, 44, 11);
      rect(sx, 39, sx + 2, 41, 12);
      px(sx + 1, 40, 7);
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
return toypiano_16bit;
},
function(){
const bouncyball_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,22,42],
    [34,116,178],[74,180,238],[144,224,255],[214,246,255],[255,255,255],
    [164,28,48],[236,56,74],[255,126,130],
    [194,134,18],[252,212,54],[255,246,162]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Bouncy gravity arc: bounces high up, squashes flat on impact bottom, springs back!
    let cy, rx, ry;
    const r0 = 17.5;
    if (u < 0.14) {
      // Impact squash!
      const k = Math.sin((u / 0.14) * Math.PI);
      rx = r0 + k * 3.8;
      ry = r0 - k * 3.8;
      cy = 44.0 + k * 2.5;
    } else {
      // Parabolic elastic bounce flight!
      const k = (u - 0.14) / 0.86;
      const arc = 4 * k * (1 - k);
      cy = 44.0 - arc * 19.0;
      const vel = Math.abs(1 - 2 * k);
      rx = r0 - vel * 1.2;
      ry = r0 + vel * 1.2;
    }
    const cx = 36.5;
    const swirlRot = u * Math.PI * 2;

    grid.fill(0);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        // Inner swirling red & yellow rubber ribbon pattern suspended inside translucent blue!
        const ang = Math.atan2(ny, nx) + swirlRot;
        const swirl = ang + d * 4.2;
        const sR = Math.sin(swirl * 2);
        const sY = Math.sin(swirl * 2 + Math.PI);
        let c = 3;
        // Translucent outer blue rubber rim shell
        if (d > 0.84) {
          c = (nx < 0.1 && ny < 0.1) ? 4 : 2;
        } else if (sR > 0.48 && d < 0.78) {
          c = d > 0.60 ? 7 : (nx + ny < -0.2) ? 9 : 8;
        } else if (sY > 0.48 && d < 0.78) {
          c = d > 0.60 ? 10 : (nx + ny < -0.2) ? 12 : 11;
        } else {
          // Clear sky-blue translucent core depth
          if (ny < -0.35 && nx < 0.25) c = 4;
          else if (ny > 0.42 || nx > 0.42) c = 2;
          else c = 3;
        }
        // Bright glossy top-left rubber reflection arc!
        const hx = (nx + 0.38), hy = (ny + 0.38);
        const hd = Math.hypot(hx * 1.1, hy * 0.9);
        if (hd < 0.26 && nx < -0.05 && ny < -0.05) {
          c = hd < 0.17 ? 6 : 5;
        }
        if (nx > -0.68 && nx < -0.52 && ny > -0.15 && ny < 0.12) c = 5;
        // Crisp tiny bounce rim sparkle bottom-right
        if (d > 0.78 && d < 0.90 && nx > 0.3 && ny > 0.3) c = 4;
        grid[y * S + x] = c;
      }
    }

    // Crisp subtle motion lines when shooting up/down fast
    if (u > 0.16 && u < 0.32) {
      grid[Math.round(cy + ry + 3) * S + 28] = 5;
      grid[Math.round(cy + ry + 5) * S + 28] = 4;
      grid[Math.round(cy + ry + 3) * S + 45] = 5;
      grid[Math.round(cy + ry + 5) * S + 45] = 4;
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
return bouncyball_16bit;
},
function(){
const clackertoy_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,18,36],
    [18,56,144],[36,120,228],[88,180,255],[192,236,255],
    [136,20,38],[220,38,54],[255,102,98],[255,192,184],[255,255,255],
    [184,196,220],[238,244,255],
    [252,216,74]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const line = (x0, y0, x1, y1, c) => {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, c); px(x0 + 1, y0, c === 12 ? 11 : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };
  const drawBall = (cx, cy) => {
    const r = 8.2;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = 7;
        if (d > r - 1.1 && (dx > 0 || dy > 0)) c = 6;
        else if (dx + dy > 4.4) c = 6;
        else if (dx < -2 && dy < -2 && d < 6.4) c = 8;
        if (dx >= -5 && dx <= -2 && dy >= -5 && dy <= -2 && d < 5.6) c = 9;
        if (dx === -4 && dy === -4 || dx === -3 && dy === -4) c = 10;
        px(cx + dx, cy + dy, c);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Pendulum swing: spheres collide sharply at bottom -> whip out wide up left & right!
    const swing = Math.abs(Math.sin(u * Math.PI));
    const minSep = 0.34; // touching balls!
    const theta = minSep + Math.pow(swing, 0.72) * 0.94;
    const len = 24.5;
    const ox = 36, oy = 27;
    const lx = Math.round(ox - Math.sin(theta) * len);
    const ly = Math.round(oy + Math.cos(theta) * len);
    const rx = Math.round(ox + Math.sin(theta) * len);
    const ry = Math.round(oy + Math.cos(theta) * len);
    const clack = theta < 0.42;

    grid.fill(0);
    // Crisp white taut strings hanging from blue ring hub!
    line(ox - 1, oy, lx, ly, 12);
    line(ox + 1, oy, rx, ry, 12);

    // Blue molded finger-ring handle at top!
    const hCx = ox, hCy = 18;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.8 || d < 4.0) continue;
        let c = 3;
        if (dy < -3 && dx < 3) c = 5;
        else if (dx + dy < -3) c = 4;
        else if (dx + dy > 4.5) c = 2;
        px(hCx + dx, hCy + dy, c);
      }
    }
    // Connector hub collar beneath ring
    for (let y = 24; y <= 29; y++)
      for (let x = ox - 4; x <= ox + 4; x++)
        px(x, y, y === 24 ? 4 : y === 29 ? 2 : 3);

    // Two glossy vivid red clacker spheres!
    drawBall(lx, ly);
    drawBall(rx, ry);

    // Crisp golden-white impact clack sparks at collision!
    if (clack) {
      const mx = ox, my = Math.round((ly + ry) * 0.5);
      px(mx, my - 10, 13); px(mx, my - 11, 10);
      px(mx - 2, my - 9, 10); px(mx + 2, my - 9, 10);
      px(mx, my + 10, 13); px(mx, my + 11, 10);
      px(mx - 2, my + 9, 10); px(mx + 2, my + 9, 10);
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
return clackertoy_16bit;
},
function(){
const stackingrings_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [138,88,46],[198,140,78],[238,190,122],[252,226,168], // wood 2..5
    [20,60,148],[42,126,232],[122,202,255],               // blue 6..8
    [22,110,58],[48,192,88],[146,244,158],                // green 9..11
    [168,122,16],[250,214,44],[255,246,160],              // yellow 12..14
    [164,66,18],[248,132,34],[255,204,118],               // orange 15..17
    [142,22,42],[228,48,60],[255,140,136],[255,255,255]   // red 18..21
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const drawTorus = (cx, cy, rx, ry, thick, lo, mid, hi, holeRx, holeRy, showHole) => {
    // Bottom curved side wall
    for (let dy = 0; dy <= thick; dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / ((ry + thick) * (ry + thick)) <= 1.0 &&
            (dx * dx) / (rx * rx) <= 1.0) {
          const isEdge = dx < -rx * 0.55 ? hi : dx > rx * 0.45 ? lo : mid;
          if (Math.abs(dx) <= rx) {
            const botY = Math.round(cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
            for (let yy = botY; yy <= botY + thick; yy++) {
              px(cx + dx, yy, yy === botY + thick ? lo : isEdge);
            }
          }
        }
      }
    }
    // Top plump rounded ring surface!
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        const dh = (dx * dx) / (holeRx * holeRx) + (dy * dy) / (holeRy * holeRy);
        if (dh < 1.0) {
          if (showHole) px(cx + dx, cy + dy, 0);
          continue;
        }
        let c = mid;
        if (dy < -ry * 0.35 && dx < rx * 0.3) c = hi;
        else if (d > 0.78 && dy > 0) c = lo;
        else if (dx > rx * 0.55) c = lo;
        if (dx < -rx * 0.25 && dy > 0 && dy < ry * 0.6 && d > 0.35 && d < 0.7) c = 21;
        px(cx + dx, cy + dy, c);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Top red ring lifts gently into midair, wobbles softly, then drops cleanly onto the peg!
    let lift = 0, wobble = 0;
    if (u < 0.22) lift = Math.sin((u / 0.22) * Math.PI * 0.5) * 14;
    else if (u < 0.64) {
      lift = 14 + Math.sin(((u - 0.22) / 0.42) * Math.PI * 2) * 1.5;
      wobble = Math.sin(((u - 0.22) / 0.42) * Math.PI * 4) * 2.2;
    } else if (u < 0.84) {
      const k = (u - 0.64) / 0.20;
      lift = (1 - k * k) * 14;
    } else if (u < 0.92) {
      const k = (u - 0.84) / 0.08;
      lift = Math.sin(k * Math.PI) * 2.2;
    }

    grid.fill(0);
    const cx = 36;
    // Round natural wood base disc
    for (let dy = 0; dy <= 7; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const yBot = 57 + Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / 625)) * 6.5);
        for (let y = 57; y <= yBot + 3; y++) {
          px(cx + dx, y, y > yBot + 1 ? 2 : dx < -10 ? 4 : dx > 12 ? 2 : 3);
        }
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        if ((dx * dx) / 625 + (dy * dy) / 49 <= 1.0) {
          px(cx + dx, 57 + dy, dy < -3 ? 5 : dx < -6 ? 4 : 3);
        }
      }
    }

    // 5 colorful stacking rings from widest bottom (blue) to top (orange), then peg, then floating red ring!
    const rings = [
      [52, 22.5, 6.2, 6, 6, 7, 8],    // Blue
      [45, 19.2, 5.5, 6, 9, 10, 11],  // Green
      [38, 16.0, 4.8, 6, 12, 13, 14], // Yellow
      [31, 13.0, 4.2, 6, 15, 16, 17]  // Orange
    ];
    for (const [y, rx, ry, th, lo, mid, hi] of rings) {
      drawTorus(cx, y, rx, ry, th, lo, mid, hi, 4.8, 2.0, false);
    }

    // Central natural wooden peg sticking out cleanly through the orange ring!
    for (let y = 17; y <= 31; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        px(cx + dx, y, dx < -1 ? 5 : dx < 2 ? 4 : 2);
      }
    }
    // Rounded peg top cap
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -4; dx <= 4; dx++)
        if ((dx * dx) / 16 + (dy * dy) / 4 <= 1.0)
          px(cx + dx, 17 + dy, dy < 0 ? 5 : 4);

    // Floating / landing top small red ring!
    const rY = Math.round(25 - lift);
    const rX = Math.round(cx + wobble);
    // Back arc goes behind peg only when lift < 8!
    drawTorus(rX, rY, 10.2, 3.6, 5, 18, 19, 20, 4.6, 1.8, lift > 3);
    // Redraw top of wooden peg if the red ring sits around it!
    if (lift < 8) {
      for (let y = 17; y <= Math.min(25, rY + 1); y++) {
        for (let dx = -4; dx <= 4; dx++) {
          px(cx + dx, y, dx < -1 ? 5 : dx < 2 ? 4 : 2);
        }
      }
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -4; dx <= 4; dx++)
          if ((dx * dx) / 16 + (dy * dy) / 4 <= 1.0)
            px(cx + dx, 17 + dy, dy < 0 ? 5 : 4);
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
return stackingrings_16bit;
},
function(){
const shapesorter_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [130,82,42],[184,126,68],[226,174,108],[250,218,158],
    [54,36,28],[84,54,36],
    [136,22,40],[224,46,58],[255,112,108],[255,196,192]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const starTest = (dx, dy, rOuter, rInner) => {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const half = Math.PI / 5;
    const t = Math.abs(sect - half) / half;
    const rLimit = rInner + (rOuter - rInner) * t;
    return Math.hypot(dx, dy) <= rLimit;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Red star block gently drops from above right into the top star hole & pops back up!
    let drop = 0;
    if (u < 0.30) drop = u / 0.30;
    else if (u < 0.55) drop = 1;
    else if (u < 0.85) drop = 1 - (u - 0.55) / 0.30;
    else drop = 0;
    const ease = drop * drop * (3 - 2 * drop);
    const starY = Math.round(14 + ease * 19.5);

    grid.fill(0);
    // 3/4 isometric-style bright natural wood cube box!
    const cx = 36, yTopMid = 26, yBotMid = 64, hw = 24, hh = 10;

    // Top face diamond: corners (cx, yTopMid), (cx+hw, yTopMid+hh), (cx, yTopMid+hh*2), (cx-hw, yTopMid+hh)
    for (let y = yTopMid; y <= yTopMid + hh * 2; y++) {
      const f = (y - yTopMid) / (hh * 2);
      const span = Math.round(hw * (f < 0.5 ? f * 2 : (1 - f) * 2));
      for (let x = cx - span; x <= cx + span; x++) {
        let c = 5;
        if (Math.abs(x - cx) === span || y === yTopMid + hh * 2) c = 4;
        else if ((x + y) % 11 === 0) c = 4;
        // Dark recessed 5-point star cutout hole on top face!
        if (starTest(x - cx, (y - (yTopMid + hh)) * 2.0, 10.5, 4.4)) {
          c = starTest(x - cx, (y - (yTopMid + hh) - 1.5) * 2.0, 10.5, 4.4) ? 6 : 7;
        }
        px(x, y, c);
      }
    }

    // Left front face (medium warm wood with recessed CIRCLE hole!)
    for (let x = cx - hw; x <= cx; x++) {
      const f = (x - (cx - hw)) / hw;
      const y0 = Math.round(yTopMid + hh + f * hh);
      const y1 = Math.round(y0 + 28);
      for (let y = y0; y <= y1; y++) {
        let c = 4;
        if (x === cx - hw || y === y0) c = 5;
        else if (x === cx || y === y1) c = 3;
        else if (Math.abs((y - y0) - 9) < 1 || Math.abs((y - y0) - 20) < 1) c = 3;
        // Recessed circle shape hole
        const lx = x - (cx - 12), ly = y - (y0 + 14);
        const ld = Math.hypot(lx * 1.15, ly);
        if (ld <= 6.2) {
          c = Math.hypot((lx - 1.5) * 1.15, ly - 1.5) <= 5.8 ? 6 : 7;
        }
        px(x, y, c);
      }
    }

    // Right front face (shaded deeper wood with recessed TRIANGLE hole!)
    for (let x = cx; x <= cx + hw; x++) {
      const f = (x - cx) / hw;
      const y0 = Math.round(yTopMid + hh * 2 - f * hh);
      const y1 = Math.round(y0 + 28);
      for (let y = y0; y <= y1; y++) {
        let c = 3;
        if (x === cx || y === y0) c = 4;
        else if (x === cx + hw || y === y1) c = 2;
        else if (Math.abs((y - y0) - 9) < 1 || Math.abs((y - y0) - 20) < 1) c = 2;
        // Recessed triangle cutout hole
        const lx = x - (cx + 12), ly = y - (y0 + 14);
        if (ly >= -6 && ly <= 5 && Math.abs(lx) <= (ly + 6) * 0.62) {
          c = (lx > -3 && ly > -4) ? 6 : 7;
        }
        px(x, y, c);
      }
    }

    // Thick wooden corner seam accent lines
    for (let i = 0; i <= 28; i++) px(cx, yTopMid + hh * 2 + i, 2);

    // Chunky bevelled red wooden star block floating -> snapping into top star hole!
    // Block thickness side wall (only visible while floating above slot!)
    const visSide = Math.round((1 - ease) * 5);
    if (visSide > 0) {
      for (let sy = starY + visSide; sy >= starY + 1; sy--) {
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -10; dx <= 10; dx++) {
            if (starTest(dx, dy * 2.0, 9.6, 4.0)) {
              px(cx + dx, sy + dy, sy > starY + visSide - 2 ? 8 : 9);
            }
          }
        }
      }
    }
    // Star top glossy red face
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (starTest(dx, dy * 2.0, 9.6, 4.0)) {
          let c = 9;
          if (dx + dy * 1.5 < -3.5) c = 10;
          if (dx === -2 && dy === -2) c = 11;
          if (dx + dy * 1.5 > 4.5) c = 8;
          px(cx + dx, starY + dy, c);
        }
      }
    }
    // Tiny soft sparkle glint when star clicks snugly into slot!
    if (ease > 0.92 && (t % 6) < 3) {
      px(cx - 11, starY - 2, 11); px(cx + 11, starY - 2, 11);
      px(cx, starY - 7, 11);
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
return shapesorter_16bit;
},
function(){
const beadcoaster_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,20,34],
    [136,88,46],[196,138,78],[236,188,120],[252,226,168], // wood 2..5
    [136,24,42],[222,46,58],[255,118,112],                // red wire 6..8
    [18,58,148],[42,126,232],[118,200,255],               // blue wire 9..11
    [172,122,16],[250,210,48],[255,248,162],              // yellow bead 12..14
    [22,110,58],[48,196,88],[156,246,162],                // green bead 15..17
    [176,72,112],[242,128,170],[255,204,222]              // pink bead 18..20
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
  const drawBead = (cx, cy, r, lo, mid, hi) => {
    disc(cx, cy, r + 1, 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        let c = mid;
        if (dx < 0 && dy < 0 && d < r * 0.7) c = hi;
        else if (dx + dy > r * 0.7) c = lo;
        px(cx + dx, cy + dy, c);
      }
    }
  };
  // Smooth parametric loops
  const redPt = (f) => [
    Math.round(18 + f * 38),
    Math.round(51 - Math.sin(f * Math.PI) * 32 - Math.sin(f * Math.PI * 3) * 7.5)
  ];
  const bluePt = (f) => [
    Math.round(16 + f * 42),
    Math.round(55 - Math.sin(f * Math.PI) * 21 + Math.cos(f * Math.PI * 3 - 0.6) * 8.5)
  ];
  const drawWire = (ptFn, lo, mid, hi) => {
    for (let i = 0; i <= 140; i++) {
      const [x, y] = ptFn(i / 140);
      disc(x, y, 2, lo);
      disc(x, y - 1, 1, mid);
      px(x, y - 1, hi);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Smooth back-and-forth sliding of yellow & green wooden beads along the curved tracks!
    const yPos = 0.15 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 0.72;
    const gPos = 0.85 - (Math.sin(u * Math.PI * 2 + 0.8) * 0.5 + 0.5) * 0.72;
    const pPos = 0.25 + (Math.sin(u * Math.PI * 2 + 2.0) * 0.5 + 0.5) * 0.50;

    grid.fill(0);
    // Chunky circular wooden base plate!
    const bCx = 36.5, bCy = 55.0;
    for (let dx = -27; dx <= 27; dx++) {
      const yBot = Math.round(bCy + Math.sqrt(Math.max(0, 1 - (dx * dx) / (27 * 27))) * 8.0);
      for (let y = 55; y <= yBot + 4; y++) {
        px(Math.round(bCx + dx), y, y > yBot + 2 ? 2 : dx < -10 ? 4 : dx > 12 ? 2 : 3);
      }
    }
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        if ((dx * dx) / (27 * 27) + (dy * dy) / 64 <= 1.0) {
          px(Math.round(bCx + dx), Math.round(bCy + dy), dy < -3 ? 5 : dx < -8 ? 4 : 3);
        }
      }
    }

    // Back vivid red wire arch + yellow & pink sliding wooden beads!
    drawWire(redPt, 6, 7, 8);
    // Brass base anchors
    disc(18, 51, 2, 1); disc(18, 51, 1, 13);
    disc(56, 51, 2, 1); disc(56, 51, 1, 13);
    const [yx, yy] = redPt(yPos);
    const [px1, py1] = redPt(pPos);
    drawBead(px1, py1, 4, 18, 19, 20);
    drawBead(yx, yy, 5, 12, 13, 14);

    // Front vivid blue wire loop + green sliding wooden bead!
    drawWire(bluePt, 9, 10, 11);
    disc(16, 55, 2, 1); disc(16, 55, 1, 13);
    disc(58, 55, 2, 1); disc(58, 55, 1, 13);
    const [gx, gy] = bluePt(gPos);
    drawBead(gx, gy, 5, 15, 16, 17);

    // Tiny parked static orange-ish bead on far right slope
    const [bx, by] = bluePt(0.10);
    drawBead(bx, by, 4, 12, 13, 14);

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
return beadcoaster_16bit;
}
]);
