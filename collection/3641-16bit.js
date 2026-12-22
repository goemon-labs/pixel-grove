window.pixelBatch("3641-16bit",[
function(){
const drinkingbird_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,36],
    [136,22,40],[224,46,60],[255,112,110],[255,196,192], // red liquid/hat/beak 2..5
    [138,186,214],[202,236,252],[242,252,255],[255,255,255], // glass 6..9
    [18,58,148],[42,126,232],[122,202,255],               // blue base stand 10..12
    [164,120,24],[244,196,48],[255,244,158],              // gold legs/pivot 13..15
    [40,42,60]                                            // hat band 16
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
    // Slow bow forward dipping deep as red liquid climbs into head, then quick upright snap!
    let bow = 0, liqLevel = 0.25;
    if (u < 0.55) {
      const k = u / 0.55;
      bow = Math.pow(k, 1.35);
      liqLevel = 0.22 + k * 0.72;
    } else if (u < 0.68) {
      bow = 1.0;
      liqLevel = 0.94;
    } else {
      const k = (u - 0.68) / 0.32;
      bow = Math.max(0, 1 - Math.sin(k * Math.PI * 0.5) * 1.05);
      if (u > 0.90) bow = Math.sin(((u - 0.90) / 0.10) * Math.PI) * -0.08;
      liqLevel = 0.94 - k * 0.72;
    }
    const pivX = 34, pivY = 40;
    const ang = bow * 1.15; // bows forward right!
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bput = (lx, ly, c) => {
      px(Math.round(pivX + lx * ca - ly * sa), Math.round(pivY + lx * sa + ly * ca), c);
    };

    grid.fill(0);
    // Curved wire stand legs & sturdy blue base feet (stationary!)
    for (let x = 21; x <= 47; x++) {
      px(x, 60, x < 34 ? 12 : 10);
      px(x, 61, 11); px(x, 62, 10);
    }
    // Diagonal metal legs up to pivot pins
    line(25, 60, pivX - 2, pivY, 14);
    line(26, 60, pivX - 1, pivY, 13);
    line(43, 60, pivX + 2, pivY, 13);
    line(42, 60, pivX + 1, pivY, 14);

    // Classic red tail feather fan attached behind lower bulb!
    for (let i = 0; i <= 11; i++) {
      const lx = -6 - i * 0.9;
      const ly = 7 - i * 0.6;
      for (let w = -2; w <= 2; w++) {
        bput(lx, ly + w, w < 0 ? 4 : w > 1 ? 2 : 3);
      }
    }

    // Lower round glass bulb (local center 0, +10) filled partially with red liquid!
    const bulbFill = 1.0 - Math.max(0, liqLevel - 0.15) * 0.82;
    for (let ly = 2; ly <= 18; ly++) {
      for (let lx = -8; lx <= 8; lx++) {
        const d = Math.hypot(lx, ly - 10);
        if (d > 7.8) continue;
        // Liquid sits horizontally in world Y! Compute local world-relative height
        const wy = (lx * sa + (ly - 10) * ca);
        let c = 7;
        if (wy > 7 - bulbFill * 13.5) {
          c = d > 6.5 ? 2 : (lx < -2 ? 4 : 3);
        } else {
          c = d > 6.6 ? 6 : (lx < -2 && ly < 8 ? 9 : 8);
        }
        if (lx === -4 && ly >= 6 && ly <= 11) c = 9;
        bput(lx, ly, c);
      }
    }

    // Slender glass neck tube connecting lower bulb to head bulb (with rising red column!)
    for (let ly = -16; ly <= 4; ly++) {
      const tubeFill = liqLevel > 0.25 && ((4 - ly) / 20) <= (liqLevel - 0.15) / 0.80;
      for (let lx = -2; lx <= 2; lx++) {
        let c;
        if (tubeFill) c = lx === -2 ? 4 : lx === 2 ? 2 : 3;
        else c = lx === -2 ? 9 : lx === 2 ? 6 : 8;
        bput(lx, ly, c);
      }
    }

    // Round glass head bulb (local center 0, -18)
    for (let ly = -25; ly <= -11; ly++) {
      for (let lx = -7; lx <= 7; lx++) {
        const d = Math.hypot(lx, ly + 18);
        if (d > 6.8) continue;
        const headFull = liqLevel > 0.72 && (ly > -12 - (liqLevel - 0.72) * 32);
        let c = headFull ? (lx < -2 ? 4 : d > 5.5 ? 2 : 3) : (d > 5.6 ? 6 : (lx < -2 && ly < -20 ? 9 : 8));
        if (lx === -3 && ly >= -22 && ly <= -19) c = 9;
        bput(lx, ly, c);
      }
    }

    // Cute red fuzzy beak pointing right from head bulb!
    for (let lx = 5; lx <= 13; lx++) {
      const hw = Math.round(3.0 * (1 - (lx - 5) / 9.5));
      for (let ly = -18 - hw; ly <= -18 + hw; ly++) {
        bput(lx, ly, ly < -18 ? 4 : ly > -17 ? 2 : 3);
      }
    }
    // Cute round eye on head
    bput(3, -20, 1);

    // Jaunty tiny red top hat perched atop head!
    for (let lx = -7; lx <= 7; lx++) {
      bput(lx, -25, lx < 0 ? 4 : 2);
      bput(lx, -26, 3);
    }
    for (let ly = -33; ly <= -26; ly++) {
      for (let lx = -4; lx <= 4; lx++) {
        bput(lx, ly, ly === -27 ? 16 : lx < -1 ? 4 : lx > 2 ? 2 : 3);
      }
    }

    // Gold metal collar clamp & pivot pin right at (pivX, pivY)
    disc(pivX, pivY, 3, 1);
    disc(pivX, pivY, 2, 14);
    px(pivX - 1, pivY - 1, 15);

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
return drinkingbird_16bit;
},
function(){
const sandcastlekit_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[28,18,36],
    [138,24,42],[222,46,60],[255,112,110],[255,196,192], // red bucket 2..5
    [172,118,16],[250,204,42],[255,240,126],[255,255,255],// yellow shovel 6..9
    [28,112,174],[70,178,240],[154,228,255],              // sky-blue rake 10..12
    [22,116,66],[52,198,98],[146,246,162]                 // green star mold 13..15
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const handleSway = Math.sin(u * Math.PI * 2) * 2.5;
    const shovelTilt = Math.sin(u * Math.PI * 2) * 0.08 - 0.30;
    const sheenPos = Math.sin(u * Math.PI * 2) * 14;

    grid.fill(0);
    // Sky-blue plastic toy rake sticking up from back-right of red bucket!
    for (let i = 0; i <= 32; i++) {
      const rx = Math.round(43 + i * 0.30);
      const ry = Math.round(35 - i * 0.72);
      for (let d = -2; d <= 2; d++) px(rx + d, ry, d < 0 ? 12 : d > 1 ? 10 : 11);
    }
    // Curved blue rake head & 4 rounded prongs at top-right!
    const rcx = 53, rcy = 12;
    for (let dx = -7; dx <= 7; dx++) {
      px(rcx + dx, rcy + 2, 11);
      px(rcx + dx, rcy + 3, 10);
      if (Math.abs(dx) === 6 || Math.abs(dx) === 2) {
        for (let dy = -3; dy <= 1; dy++) px(rcx + dx, rcy + dy, dy === -3 ? 12 : 11);
      }
    }

    // Yellow mini beach shovel sticking up at left (tilting & gleaming!)
    const sCx = 27, sCy = 30;
    const cs = Math.cos(shovelTilt), ss = Math.sin(shovelTilt);
    const sput = (lx, ly, c) => {
      px(Math.round(sCx + lx * cs - ly * ss), Math.round(sCy + lx * ss + ly * cs), c);
    };
    // Shovel blade scoop
    for (let ly = -19; ly <= -5; ly++) {
      const hw = ly < -14 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ly + 14) / 5.5) * ((ly + 14) / 5.5))) * 6.5) : 6;
      for (let lx = -hw; lx <= hw; lx++) {
        let c = lx < -2 ? 8 : lx > 3 ? 6 : 7;
        if (Math.abs((ly + 12) - sheenPos * 0.35) < 1.6) c = 9;
        sput(lx, ly, c);
      }
    }
    // Shovel handle stem
    for (let ly = -6; ly <= 14; ly++)
      for (let lx = -2; lx <= 2; lx++) sput(lx, ly, lx < 0 ? 8 : lx > 1 ? 6 : 7);
    // Chunky yellow D-ring grip above scoop
    // Actually keep scoop at top sticking out of bucket!

    // Red plastic beach bucket body (tapered cylinder with ribbed upper collar!)
    const bCx = 36, bTop = 29, bBot = 60;
    // Bucket back interior rim opening
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -19; dx <= 19; dx++)
        if ((dx * dx) / 361 + (dy * dy) / 25 <= 1.0)
          px(bCx + dx, bTop + dy, 2);

    // Front bucket wall
    for (let y = bTop; y <= bBot; y++) {
      const f = (y - bTop) / (bBot - bTop);
      const rx = 19.0 - f * 4.5;
      const curve = 5.5 - f * 1.2;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const yOff = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * curve);
        let c = 3;
        if (dx < -rx * 0.48) c = 4;
        if (dx >= -11 && dx <= -8 && y > bTop + 6 && y < bBot - 5) c = 5;
        else if (dx > rx * 0.45) c = 2;
        if (y <= bTop + 3) c = dx < -6 ? 5 : dx > 10 ? 2 : 4;
        else if (y === bTop + 4) c = 2;
        if (y >= bBot - 2) c = 2;
        px(bCx + dx, y + yOff, c);
      }
    }
    // White swing carry handle draped softly across front of bucket swaying gently!
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI * (i / 48);
      const hx = Math.round(bCx - Math.cos(a) * 19.5);
      const hy = Math.round(bTop + 3 + Math.sin(a) * (17 + handleSway));
      px(hx, hy, 9);
      px(hx, hy + 1, 7);
    }
    // Cute rounded yellow attachment bosses on bucket sides
    for (const sx of [bCx - 19, bCx + 19]) {
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++)
          if (dx * dx + dy * dy <= 4.5) px(sx + dx, bTop + 3 + dy, (dx < 0 && dy < 0) ? 8 : 7);
    }

    // Green star-shaped sand mold sitting cleanly in front-right!
    const mCx = 53, mCy = 56;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (starTest(dx, dy * 1.6, 9.5, 4.2)) {
          px(mCx + dx, mCy + dy + 3, 13);
        }
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (starTest(dx, dy * 1.6, 9.5, 4.2)) {
          px(mCx + dx, mCy + dy, (dx < -2 && dy < 0) ? 15 : (dx + dy > 4) ? 13 : 14);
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
return sandcastlekit_16bit;
},
function(){
const bathduck_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[28,20,34],
    [172,110,16],[238,176,22],[255,220,52],[255,248,162],[255,255,255],
    [164,58,18],[242,110,28],[255,176,86],
    [54,148,224],[144,218,255]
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Gentle floating rock forward & back (no tub, no water surface!)
    const tilt = Math.sin(u * Math.PI * 2) * 0.085;
    const bobY = Math.round(Math.sin(u * Math.PI * 2 + 0.6) * 2.0);
    const pivX = 36, pivY = 42 + bobY;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const dput = (lx, ly, c) => {
      px(Math.round(pivX + lx * ct - ly * st), Math.round(pivY + lx * st + ly * ct), c);
    };

    grid.fill(0);
    // Cute plump glossy rubber yellow bath ducky body (right-facing!)
    for (let ly = -8; ly <= 16; ly++) {
      for (let lx = -22; lx <= 20; lx++) {
        // Plump flat-bottom floating duck contour
        const d = (lx * lx) / 420 + ((ly - 3) * (ly - 3)) / 185;
        if (d > 1.0) continue;
        if (ly > 14) continue;
        let c = 4;
        if (ly < -2 && lx < 12) c = 5;
        else if (ly > 9 || lx > 15) c = 2;
        else if (ly > 5) c = 3;
        dput(lx, ly, c);
      }
    }
    // Cute upturned perky yellow rubber duck tail on back-left
    for (let i = 0; i <= 11; i++) {
      const f = i / 11;
      const rx = -15 - f * 9;
      const ry = 2 - f * 12;
      const rad = 5.0 - f * 3.0;
      for (let dy = -5; dy <= 5; dy++)
        for (let dx = -5; dx <= 5; dx++)
          if (dx * dx + dy * dy <= rad * rad)
            dput(rx + dx, ry + dy, dy < -1 ? 5 : dy > 2 ? 2 : 4);
    }

    // Plump rounded shiny head positioned forward-right!
    const hx = 9, hy = -12;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = (dx * dx) / 169 + (dy * dy) / 156;
        if (d > 1.0) continue;
        let c = 4;
        if (dy < -7 && dx < 6) c = 5;
        else if (dy > 8 || dx > 9) c = 2;
        else if (dy > 4) c = 3;
        dput(hx + dx, hy + dy, c);
      }
    }
    // Crisp glossy rubber vinyl white reflection arc on top-left of head!
    for (const [gx, gy] of [[-5,-9],[-4,-9],[-3,-9],[-6,-8],[-5,-8],[-7,-6],[-7,-5]]) {
      dput(hx + gx, hy + gy, 6);
    }
    // Smooth glossy body wing contour & shine!
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -10; dx <= 9; dx++) {
        const d = (dx * dx) / 96 + (dy * dy) / 48;
        if (d > 1.0) continue;
        let c = 4;
        if (d > 0.72 && dy > 0) c = 1;
        else if (dy < -3 && dx < 2) c = 5;
        else if (dy > 2) c = 2;
        else if (dy > 0) c = 3;
        dput(-3 + dx, 4 + dy, c);
      }
    }
    dput(-9, 1, 6); dput(-8, 1, 6); dput(-7, 2, 6);

    // Adorable orange rubber bill facing right!
    for (let dx = 0; dx <= 12; dx++) {
      const yT = dx < 5 ? -2 : -1;
      const yB = dx < 9 ? 5 : 4;
      for (let dy = yT; dy <= yB; dy++) {
        let c = 8;
        if (dy === yT) c = 9;
        else if (dy === yB) c = 7;
        else if (dy === 2 && dx < 9) c = 7;
        dput(hx + 10 + dx, hy + 2 + dy, c);
      }
    }
    dput(hx + 16, hy - 1, 6); dput(hx + 17, hy - 1, 6);

    // Big sparkling cute round black eye!
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++)
        if (dx * dx + dy * dy <= 7.5) dput(hx + 4 + dx, hy - 2 + dy, 1);
    dput(hx + 3, hy - 3, 6);
    dput(hx + 5, hy - 1, 11);

    // One tiny sky-blue water droplet jumping off duck's back & vanishing!
    if (u < 0.65) {
      const k = u / 0.65;
      const dx = Math.round(24 - k * 14);
      const dy = Math.round(33 - 4 * k * (1 - k) * 20);
      if (k < 0.56) {
        disc(dx, dy, 2, 10);
        px(dx, dy - 2, 11);
        px(dx - 1, dy - 1, 6);
        px(dx, dy - 3, 11);
      } else {
        // Tiny vanishing droplet pop
        px(dx, dy, 11); px(dx - 1, dy - 1, 6);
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
return bathduck_16bit;
},
function(){
const playtent_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,22,36],
    [186,168,140],[228,214,186],[248,238,216],[255,252,242], // cream cloth 2..5
    [60,126,178],[118,192,238],[194,236,255],                // sky-blue stars 6..8
    [118,72,38],[172,114,64],[222,166,108],                  // wood poles 9..11
    [54,48,68],[86,78,104],                                  // dark cozy inside 12..13
    [194,68,94],[244,126,148]                                // cute ribbon ties 14..15
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const lineW = (x0, y0, x1, y1, lo, mid, hi) => {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f);
      const y = Math.round(y0 + (y1 - y0) * f);
      px(x - 1, y, hi);
      px(x, y, mid);
      px(x + 1, y, lo);
    }
  };
  const drawMiniStar = (cx, cy, lit) => {
    const c = lit ? 8 : 7;
    const d = lit ? 7 : 6;
    px(cx, cy, c);
    px(cx - 1, cy, c); px(cx + 1, cy, c);
    px(cx, cy - 1, c); px(cx, cy + 1, d);
    px(cx - 2, cy, d); px(cx + 2, cy, d);
    px(cx, cy - 2, c);
    px(cx - 1, cy + 2, d); px(cx + 1, cy + 2, d);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Soft breeze puffs the doorway flaps open slightly while a warm light passes across the stars!
    const sway = Math.sin(u * Math.PI * 2) * 2.5 + 1.5;
    const shineX = 16 + ((u * 48) % 44);

    grid.fill(0);
    // Crossing natural wooden teepee poles sticking cleanly out of top peak!
    lineW(28, 9, 44, 24, 9, 10, 11);
    lineW(44, 9, 28, 24, 9, 10, 11);
    lineW(36, 7, 36, 23, 9, 10, 11);
    lineW(22, 12, 37, 23, 9, 10, 11);
    // Cute coral-red rope wrapping binding the poles together
    for (let x = 32; x <= 40; x++) {
      px(x, 16, 15); px(x, 17, 14); px(x, 18, 15);
    }

    // Main conical cream canvas play tent body!
    const cx = 36, topY = 18, botY = 62;
    for (let y = topY; y <= botY; y++) {
      const f = (y - topY) / (botY - topY);
      const hw = Math.round(4 + f * 24.5);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let c = 4;
        if (nx < -0.45) c = 5;
        else if (nx > 0.45) c = 2;
        else if (nx > 0.15) c = 3;
        // Subtle tent side panel seams
        if (Math.abs(Math.abs(nx) - 0.55) < 0.05) c = 2;
        // Cute scalloped bottom hem trim
        if (y >= botY - 2) {
          c = ((x >> 2) & 1) ? 7 : 6;
        }
        // Soft passing shimmer band across canvas
        if (Math.abs(x - shineX) < 3.5 && c !== 6 && c !== 7 && nx < 0.5) {
          if (c === 3) c = 4;
          else if (c === 4) c = 5;
        }
        px(x, y, c);
      }
    }

    // Sky-blue printed star patterns scattered across the cream cloth!
    const stars = [[26, 40], [46, 38], [21, 52], [51, 52], [36, 28], [30, 32], [43, 32]];
    for (const [sx, sy] of stars) {
      const lit = Math.abs(sx - shineX) < 8;
      drawMiniStar(sx, sy, lit);
    }

    // Cozy dark triangular interior entrance opening!
    const doorTopY = 36;
    for (let y = doorTopY; y <= botY; y++) {
      const f = (y - doorTopY) / (botY - doorTopY);
      const dw = Math.round(1 + f * (9.5 + sway * 0.65));
      for (let x = cx - dw; x <= cx + dw; x++) {
        px(x, y, y < doorTopY + 8 ? 12 : (Math.abs(x - cx) < dw * 0.55 ? 13 : 12));
      }
    }
    // Gently billowing left & right doorway cloth flaps!
    for (let y = doorTopY; y <= botY; y++) {
      const f = (y - doorTopY) / (botY - doorTopY);
      const edgeX = Math.round(1 + f * (9.5 + sway * 0.65));
      // Flap curve folds softly outward as breeze opens entrance
      for (let k = 0; k <= 3; k++) {
        px(cx - edgeX - k, y, k === 0 ? 5 : k === 3 ? 2 : 4);
        px(cx + edgeX + k, y, k === 0 ? 3 : k === 3 ? 2 : 4);
      }
    }
    // Cute tiny red fabric tie-back ribbons holding flaps
    px(cx - 10, 50, 15); px(cx - 11, 51, 14);
    px(cx + 10, 50, 15); px(cx + 11, 51, 14);

    // Lower tips of wooden tent poles peeking out at bottom corners
    px(cx - 27, botY, 10); px(cx - 28, botY + 1, 9);
    px(cx + 27, botY, 10); px(cx + 28, botY + 1, 9);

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
return playtent_16bit;
},
function(){
const diecastcar_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,34],
    [118,16,32],[196,30,44],[238,54,62],[255,126,120],[255,204,200],[255,255,255],
    [32,36,54],[64,74,104],[126,144,176],[206,222,244],
    [186,128,18],[252,216,74],[255,248,178],
    [60,126,196],[142,210,252]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const drawWheel = (cx, cy, phase) => {
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.2) continue;
        let c = 8;
        if (d > 4.6) {
          c = (dy < -2 && dx < 2) ? 9 : 8;
        } else if (d > 3.8) {
          c = 1;
        } else if (d > 1.4) {
          const a = Math.atan2(dy, dx) + phase;
          c = Math.cos(a * 4) > 0.2 ? 11 : 10;
        } else {
          c = d < 0.7 ? 7 : 10;
        }
        px(cx + dx, cy + dy, c);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 6;
    const bounce = Math.round(Math.sin(u * Math.PI * 4) * 1.3);
    const sheenX = 20 + Math.round((Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 32);

    grid.fill(0);
    const by = bounce;

    // Slight dark underbody undercarriage shadow lip
    for (let x = 10; x <= 63; x++) {
      px(x, 45 + by, 8); px(x, 46 + by, 8); px(x, 47 + by, 1);
    }

    // Glossy candy-red streamlined die-cast sports coupe body!
    for (let x = 8; x <= 65; x++) {
      let yTop;
      if (x < 14) yTop = 34 + Math.round((14 - x) * 0.5);
      else if (x < 24) yTop = 27 + Math.round((24 - x) * 0.7);
      else if (x < 39) yTop = 26;
      else if (x < 48) yTop = 26 + Math.round((x - 39) * 0.9);
      else if (x < 61) yTop = 34 + Math.round((x - 48) * 0.25);
      else yTop = 37 + Math.round((x - 61) * 0.9);
      const yBot = 45;
      for (let y = yTop + by; y <= yBot + by; y++) {
        let c = 4;
        if (y <= yTop + by + 1) c = 5;
        else if (y >= yBot + by - 3) c = 2;
        else if (y >= yBot + by - 6) c = 3;
        // Twin crisp white racing stripes peeking across hood & roof!
        if ((y === yTop + by || y === yTop + by + 1) && (x >= 18 && x <= 42 || x >= 49 && x <= 61)) {
          if ((x >= 26 && x <= 38) || (x >= 52 && x <= 58)) c = 7;
        }
        // Subtle sweeping glossy white metallic sheen sliding fore & aft along red roof & hood!
        if (Math.abs(x - sheenX) <= 2 && y <= yTop + by + 2) c = 7;
        else if (Math.abs(x - sheenX) <= 4 && y <= yTop + by + 4 && c !== 2) c = 6;
        // Sleek recessed side body character crease line
        if (y === 39 + by && x >= 20 && x <= 52) c = 3;
        if (y === 38 + by && x >= 20 && x <= 52) c = 5;
        // Door handle chrome pixel
        if (y === 37 + by && x >= 31 && x <= 34) c = 11;
        // Dark tinted curved side cabin glass!
        if (x >= 21 && x <= 45 && y >= 28 + by && y <= 34 + by) {
          const leftSlope = x < 27 ? (27 - x) * 0.85 : 0;
          const rightSlope = x > 38 ? (x - 38) * 0.95 : 0;
          if (y >= 28 + by + leftSlope * 0.7 + rightSlope * 0.7) {
            c = 15;
            if (x === 33 || x === 34) c = 8; // B-pillar
            else if (x >= 28 && x <= 31 && y <= 31 + by) c = 16;
            else if (x === 40 && y <= 31 + by) c = 11;
          }
        }
        px(x, y, c);
      }
    }
    // Crisp chrome front & rear mini bumpers
    for (let dx = 0; dx < 4; dx++) {
      px(7 + dx, 43 + by, 11); px(7 + dx, 44 + by, 10);
      px(62 + dx, 43 + by, 11); px(62 + dx, 44 + by, 10);
    }
    // Yellow glowing headlight + red rear taillight lens
    px(63, 39 + by, 14); px(64, 39 + by, 13); px(64, 40 + by, 12);
    px(9, 37 + by, 6); px(9, 38 + by, 13); px(8, 38 + by, 3);

    // Dark wheel arches framing spinning silver alloy wheels!
    for (const wx of [20, 52]) {
      for (let dy = -8; dy <= 0; dy++)
        for (let dx = -8; dx <= 8; dx++)
          if (dx * dx + dy * dy <= 70) px(wx + dx, 45 + by + dy, 1);
    }
    drawWheel(20, 46, spin);
    drawWheel(52, 46, spin);

    // Subtle crisp metallic speed glint behind car
    if (t % 2 === 0) {
      px(5, 36 + by, 7); px(4, 36 + by, 16);
      px(6, 41 + by, 11);
    } else {
      px(6, 33 + by, 7);
      px(5, 39 + by, 16);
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
return diecastcar_16bit;
},
function(){
const coinpusher_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,18,36],
    [18,52,134],[36,108,214],[88,168,248],[184,230,255], // royal blue cabinet 2..5
    [166,112,18],[238,178,32],[255,222,74],[255,250,176], // gleaming gold coins/trim 6..9
    [82,94,122],[136,152,182],[198,212,236],[246,250,255],// metallic silver pusher 10..13
    [42,52,78],[74,94,132],[122,166,214],                 // dark glass interior 14..16
    [226,56,88]                                           // marquee gem lights 17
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
  const coin = (cx, cy, tilt = 0) => {
    const rx = 3.2, ry = 1.6;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -3; dx <= 3; dx++)
        if ((dx * dx) / (rx * rx) + ((dy - tilt * dx * 0.25) * (dy - tilt * dx * 0.25)) / (ry * ry) <= 1.0)
          px(cx + dx, cy + dy, dy < 0 ? 9 : dy > 0 ? 6 : 8);
    px(cx - 1, cy + 1, 6); px(cx, cy + 1, 7); px(cx + 1, cy + 1, 6);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Pusher table smoothly glides forward & backward!
    const push = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    const shelfY = 39 + Math.round(push * 5.5);
    const tipAmt = push > 0.65 ? (push - 0.65) / 0.35 : 0;
    const marqueeLight = Math.floor(u * 6);

    grid.fill(0);
    // Arcade cabinet outer 3/4 side wall depth (right side)
    for (let y = 12; y <= 63; y++) {
      const sh = y > 44 ? 2 : 0;
      for (let x = 55; x <= 60 + sh; x++) {
        px(x, y, x === 60 + sh ? 1 : (y < 19 || y > 58) ? 2 : 2);
      }
    }

    // Ornate curved blue & gold marquee crown header (NO text!)
    rect(13, 10, 56, 20, 3);
    rect(14, 10, 55, 11, 5);
    rect(14, 11, 55, 19, 3);
    rect(13, 19, 56, 21, 7);
    rect(14, 19, 55, 19, 9);
    // Ornamental gold frame trim & chasing bulbs along marquee!
    for (let i = 0; i < 6; i++) {
      const bx = 18 + i * 6;
      const lit = (i % 6) === marqueeLight || ((i + 3) % 6) === marqueeLight;
      rect(bx, 13, bx + 3, 16, lit ? 9 : 17);
      if (lit) px(bx + 1, 14, 13);
    }

    // Lower cabinet base box with gold payout slot!
    rect(13, 50, 56, 63, 3);
    rect(14, 51, 55, 62, 2);
    rect(14, 50, 55, 51, 7);
    rect(15, 51, 54, 51, 9);
    rect(21, 54, 48, 60, 1);
    rect(22, 55, 47, 59, 14);
    // Glimmering coins resting inside lower collection tray
    coin(29, 58); coin(35, 58); coin(41, 58);

    // Main glass display bay (dark recessed chamber + slanted glass sheen!)
    rect(13, 21, 56, 51, 7);
    rect(14, 21, 16, 50, 8);
    rect(53, 21, 55, 50, 6);
    rect(17, 22, 52, 49, 14);
    rect(17, 22, 52, 34, 15);
    // Subtle decorative geometric diamond back panel
    for (let y = 24; y <= 34; y++) {
      for (let x = 20; x <= 49; x++) {
        if (((x + y) % 8 === 0) || ((x - y + 40) % 8 === 0)) px(x, y, 3);
      }
    }

    // Sliding silver metal pusher table gliding back & forth!
    rect(17, shelfY - 4, 52, shelfY, 12);
    rect(17, shelfY - 4, 52, shelfY - 3, 13);
    // Front edge bevel of metal pusher bar
    rect(17, shelfY, 52, shelfY + 3, 10);
    rect(17, shelfY, 52, shelfY, 11);
    // Coins riding right on top of moving pusher shelf!
    coin(24, shelfY - 3);
    coin(32, shelfY - 3);
    coin(40, shelfY - 3);
    coin(46, shelfY - 3);

    // Stationary lower gold coin bed edge!
    rect(17, 45, 52, 49, 11);
    rect(17, 45, 52, 45, 13);
    rect(17, 49, 52, 50, 6);
    // Shimmering stacked gold coins waiting at front lip!
    const wobble = (t % 12) < 3 ? 1 : 0;
    coin(22, 46);
    coin(29, 46);
    coin(36, 46 - (tipAmt > 0 ? 0 : wobble));
    coin(44, 46);
    coin(49, 47);

    // One hero gold coin tipping down over the front lip!
    const tcY = 47 + Math.round(tipAmt * 5.0);
    coin(36, tcY, tipAmt * 2.2);
    if (tipAmt > 0.4) {
      px(36, tcY - 3, 13); px(39, tcY - 2, 9);
    }

    // Crisp slanted translucent glass highlight reflection across upper bay!
    for (let i = 0; i < 12; i++) {
      px(20 + i, 24 + i, 16);
      if (i < 9) px(22 + i, 24 + i, 5);
    }
    // Ornate corner gold rivets
    px(15, 23, 9); px(54, 23, 9); px(15, 48, 9); px(54, 48, 9);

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
return coinpusher_16bit;
},
function(){
const whackamole_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,18,32],
    [136,24,42],[222,46,60],[255,112,110],   // red cabinet 2..4
    [172,120,16],[250,206,44],[255,246,162], // yellow trim 5..7
    [22,108,58],[48,186,86],[112,232,128],   // green top deck 8..10
    [34,36,48],                              // dark hole inside 11
    [98,56,34],[158,94,54],[206,144,88],     // brown mole 12..14
    [238,132,158],[255,255,255]              // pink nose & white teeth 15..16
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
  const drawMole = (cx, holeY, pop) => {
    const h = Math.round(pop * 14);
    if (h <= 1) return;
    // Clip strictly above hole lip!
    const topY = holeY - h;
    for (let y = topY; y <= holeY + 1; y++) {
      const f = (y - topY) / 14;
      const hw = y < topY + 4 ? Math.round(4.5 * Math.sqrt(Math.max(0.15, f * 3))) : 5;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 13;
        if (dx < -2 || y === topY) c = 14;
        else if (dx > 3) c = 12;
        px(cx + dx, y, c);
      }
    }
    // Cute eyes, pink nose & tiny buck teeth when popped up enough!
    if (h >= 7) {
      px(cx - 2, topY + 4, 1); px(cx + 2, topY + 4, 1);
      px(cx - 2, topY + 3, 16);
      rect(cx - 1, topY + 6, cx + 1, topY + 7, 15);
    }
    if (h >= 10) {
      px(cx - 1, topY + 8, 16); px(cx + 1, topY + 8, 16);
    }
  };
  const drawHole = (cx, cy, pop) => {
    // Dark oval hole recessed into green deck
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -6; dx <= 6; dx++)
        if ((dx * dx) / 36 + (dy * dy) / 9 <= 1.0)
          px(cx + dx, cy + dy, dy < -1 ? 1 : 11);
    // Molded dark-green rim around hole
    drawMole(cx, cy, pop);
    // Front curved green lip masks bottom edge of mole cleanly!
    for (let dx = -6; dx <= 6; dx++) {
      const lipY = Math.round(cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / 36)) * 2.8);
      px(cx + dx, lipY, 8);
      px(cx + dx, lipY + 1, 10);
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Left mole & right mole pop excitedly up alternately!
    let popL = 0, popR = 0;
    if (u < 0.45) popL = Math.sin((u / 0.45) * Math.PI);
    if (u >= 0.48 && u < 0.94) popR = Math.sin(((u - 0.48) / 0.46) * Math.PI);

    grid.fill(0);
    // Rear red arcade headboard panel
    rect(14, 15, 59, 32, 3);
    rect(15, 16, 58, 18, 4);
    rect(15, 19, 58, 22, 6);
    rect(16, 19, 57, 19, 7);
    // Decorative round yellow arcade lamps on headboard
    for (const lx of [22, 36, 50]) {
      const lit = (lx === 22 && popL > 0.3) || (lx === 50 && popR > 0.3) || (lx === 36 && (t % 12) < 6);
      rect(lx - 2, 23, lx + 2, 27, lit ? 7 : 5);
      if (lit) px(lx, 24, 16);
    }

    // Main red arcade box body base
    rect(11, 46, 62, 63, 3);
    rect(12, 47, 61, 62, 3);
    rect(12, 47, 15, 62, 4);
    rect(58, 47, 61, 62, 2);
    rect(11, 45, 62, 48, 6);
    rect(12, 45, 61, 45, 7);
    rect(12, 61, 61, 63, 2);
    // Decorative yellow stripe & coin slot plate on front cabinet
    rect(16, 53, 57, 56, 6);
    rect(33, 51, 40, 58, 11);
    rect(35, 53, 36, 56, 3);

    // Angled lush green turf playfield deck! (trapezoid 3/4 view)
    for (let y = 30; y <= 46; y++) {
      const f = (y - 30) / 16;
      const xL = Math.round(14 - f * 4);
      const xR = Math.round(59 + f * 4);
      for (let x = xL; x <= xR; x++) {
        let c = 9;
        if (y <= 32 || x <= xL + 2) c = 10;
        else if (y >= 44 || x >= xR - 2) c = 8;
        // Subtle crisp turf stripes
        else if (((x + y) & 3) === 0 && y > 33 && y < 43) c = 10;
        px(x, y, c);
      }
    }

    // 5 dark oval mole holes (2 back row, 3 front row!)
    drawHole(27, 34, popL); // back-left mole pops!
    drawHole(46, 34, 0);
    drawHole(21, 41, 0);
    drawHole(36, 41, 0);
    drawHole(51, 41, popR); // front-right mole pops!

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
return whackamole_16bit;
},
function(){
const racingcabinet_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,18,34],
    [130,22,40],[216,42,56],[255,108,104],   // vivid red body & seat 2..4
    [36,38,56],[64,70,98],[116,126,156],[198,210,232], // dark console & wheel 5..8
    [28,112,216],[88,186,252],[196,240,255], // sky blue screen 9..11
    [40,152,66],[92,208,96],                 // horizon green hills 12..13
    [48,50,68],[252,214,68],[255,255,255]    // asphalt road + dashes 14..16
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
    const steerAng = Math.sin(u * Math.PI * 2) * 0.55;
    const roadScroll = (t % 6) / 6;

    grid.fill(0);
    // Arcade cabinet sturdy dark base platform joining monitor & red bucket seat!
    rect(12, 54, 62, 62, 5);
    rect(13, 54, 61, 55, 7);
    rect(13, 60, 61, 62, 1);
    rect(18, 57, 56, 58, 6);

    // Front large monitor cabinet body (right half x 31..62)
    rect(30, 14, 62, 55, 3);
    rect(31, 14, 61, 16, 4);
    rect(58, 15, 62, 55, 2);
    // Top decorative curved arcade marquee cap (no text!)
    rect(29, 10, 63, 15, 3);
    rect(30, 10, 62, 11, 4);
    rect(32, 11, 60, 13, 15);
    rect(34, 11, 42, 12, 16);

    // Dark hooded monitor bezel framing bright racing game screen!
    rect(31, 18, 58, 39, 5);
    rect(32, 19, 57, 38, 1);
    // Animated racing game screen inside monitor!
    const sx0 = 33, sy0 = 20, sx1 = 56, sy1 = 37;
    const horizonY = 27;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (y < horizonY) {
          // Vivid blue sky with drifting crisp white cloud pixels!
          let c = y < 23 ? 9 : 10;
          const cx = ((x + Math.floor(u * 24)) % 24);
          if ((y === 22 || y === 23) && cx >= 4 && cx <= 9) c = 11;
          px(x, y, c);
        } else if (y === horizonY || y === horizonY + 1) {
          px(x, y, (x % 7 < 4) ? 12 : 13);
        } else {
          // Rushing perspective asphalt highway with scrolling lane stripes!
          const d = (y - horizonY) / (sy1 - horizonY);
          const roadHalf = 2 + d * 10.5;
          const roadCx = 44.5 + Math.sin(u * Math.PI * 2) * (1 - d) * 2.5;
          const dx = Math.abs(x - roadCx);
          if (dx > roadHalf + 1.5) {
            px(x, y, ((Math.floor(d * 6 - roadScroll * 2) & 1) === 0) ? 12 : 13);
          } else if (dx > roadHalf - 0.3) {
            px(x, y, ((Math.floor(d * 6 - roadScroll * 2) & 1) === 0) ? 3 : 16);
          } else if (dx < 0.7 && ((d * 5 - roadScroll) % 1 + 1) % 1 < 0.55) {
            px(x, y, 15);
          } else {
            px(x, y, 14);
          }
        }
      }
    }
    // Crisp slanted monitor glass shine corner
    px(34, 21, 16); px(35, 21, 11);

    // Molded black steering console dashboard sticking forward toward seat
    rect(25, 37, 45, 54, 5);
    rect(25, 37, 44, 39, 6);
    rect(26, 37, 43, 37, 7);
    // Tiny decorative shifter knob on console side
    rect(36, 44, 41, 46, 3);
    px(38, 43, 16);

    // Turning chunky black steering wheel!
    const wx = 29, wy = 40;
    const cs = Math.cos(steerAng), ss = Math.sin(steerAng);
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const rx = Math.round(wx + Math.cos(ang) * 5.2);
      const ry = Math.round(wy + Math.sin(ang) * 6.0);
      px(rx, ry, ang < 0 ? 7 : 5);
    }
    // Rotating spokes & red center horn cap
    for (let k = -4; k <= 4; k++) {
      px(Math.round(wx + k * cs), Math.round(wy + k * ss), 8);
    }
    px(Math.round(wx - 4 * ss), Math.round(wy + 4 * cs), 7);
    px(wx, wy, 3);

    // Iconic molded RED bucket seat facing monitor (left side x 10..27)!
    for (let y = 29; y <= 55; y++) {
      const back = y < 48 ? Math.round((48 - y) * 0.25) : 0;
      rect(11 - back, y, 18 - back, y, y < 32 ? 4 : y > 51 ? 2 : 3);
    }
    // Seat cushion pan
    rect(14, 47, 27, 54, 3);
    rect(15, 47, 26, 49, 4);
    rect(15, 52, 26, 54, 2);
    // Molded glossy side bolster wing on seat!
    for (let y = 34; y <= 52; y++) px(17, y, 2);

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
return racingcabinet_16bit;
},
function(){
const rhythmcabinet_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[18,16,30],
    [32,34,50],[52,56,82],[84,92,126],[132,144,178], // black upright cabinet 2..5
    [24,132,226],[96,216,255],[214,250,255],         // cyan neon 6..8
    [214,42,138],[255,114,196],[255,212,238],        // pink neon 9..11
    [252,216,66],[74,228,118],[255,255,255]          // note bars + white glow 12..14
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
  // 5 falling colorful note bars per lane: [lane, startOffset, colorIdx]
  const notes = [
    [0, 0.00, 7], [1, 0.20, 10], [2, 0.40, 12], [3, 0.60, 13], [4, 0.80, 10],
    [0, 0.55, 7], [2, 0.05, 12], [4, 0.30, 7], [1, 0.72, 10], [3, 0.15, 13]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const activeLane = [0, 0, 0, 0, 0];

    grid.fill(0);
    // Tall sleek upright black arcade rhythm cabinet chassis!
    rect(19, 10, 54, 64, 2);
    rect(20, 11, 53, 63, 3);
    rect(20, 11, 53, 12, 4);
    // Subtle dark recessed lower front door panel
    rect(25, 49, 48, 61, 2);
    rect(26, 50, 47, 50, 4);
    // Tiny speaker woofer circles flanking top header (NO text!)
    rect(22, 12, 26, 16, 1); rect(23, 13, 25, 15, 4);
    rect(47, 12, 51, 16, 1); rect(48, 13, 50, 15, 4);
    // Top decorative neon light bar
    rect(28, 12, 36, 15, 7); px(30, 13, 14);
    rect(37, 12, 45, 15, 10); px(40, 13, 14);

    // Glowing electric CYAN neon tube trim along LEFT cabinet edge!
    rect(17, 11, 20, 62, 6);
    rect(18, 12, 19, 61, 7);
    if ((t % 6) < 3) rect(18, 18, 18, 48, 8);

    // Glowing electric PINK neon tube trim along RIGHT cabinet edge!
    rect(53, 11, 56, 62, 9);
    rect(54, 12, 55, 61, 10);
    if ((t % 6) >= 3) rect(55, 18, 55, 48, 11);

    // Vertical recessed screen with 5 note lanes & cascading colorful light bars!
    rect(23, 18, 50, 40, 1);
    const laneW = 5;
    for (let l = 0; l < 5; l++) {
      const lx = 24 + l * laneW;
      rect(lx, 19, lx + 3, 39, 2);
      if (l < 4) rect(lx + 4, 19, lx + 4, 39, 1);
    }
    // Judge hit line across lower screen
    rect(24, 36, 48, 37, 5);
    rect(24, 37, 48, 37, 14);

    // Falling glowing rhythm light bars in the 5 lanes!
    for (const [lane, off, col] of notes) {
      const prog = (u + off) % 1;
      const ny = Math.round(19 + prog * 19);
      const lx = 24 + lane * laneW;
      if (ny >= 19 && ny <= 37) {
        rect(lx, ny, lx + 3, Math.min(38, ny + 2), col);
        px(lx + 1, ny, 14); px(lx + 2, ny, 14);
      }
      if (prog > 0.78 && prog < 0.96) activeLane[lane] = 1;
    }

    // Angled front control deck extending forward holding 5 glowing rhythm keys!
    rect(16, 41, 57, 49, 4);
    rect(17, 41, 56, 42, 5);
    rect(16, 48, 57, 49, 2);

    const keyCols = [7, 10, 12, 13, 10];
    const keyDim = [6, 9, 5, 4, 9];
    for (let l = 0; l < 5; l++) {
      const kx = 20 + l * 7;
      const lit = activeLane[l] === 1;
      rect(kx, 43, kx + 5, 47, 1);
      rect(kx + 1, 43, kx + 4, 46, lit ? keyCols[l] : keyDim[l]);
      if (lit) {
        rect(kx + 1, 44, kx + 4, 45, 14);
        // Tiny glow flash above hit key!
        px(kx + 2, 41, keyCols[l]); px(kx + 3, 41, 14);
      } else {
        px(kx + 1, 43, 5);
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
return rhythmcabinet_16bit;
},
function(){
const dancepad_16bit = (() => {
  const S = 74, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [76,84,108],[122,132,160],[176,186,210],[222,230,246], // metallic gray pad 2..5
    [22,82,168],[56,162,248],[184,238,255],                // UP blue 6..8
    [176,42,102],[248,96,170],[255,204,230],               // LEFT pink 9..11
    [176,126,18],[252,212,48],[255,248,168],               // DOWN yellow 12..14
    [24,118,62],[58,208,104],[176,252,196],[255,255,255]   // RIGHT green + shine 15..18
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const beat = Math.floor(t / 8); // 0=Up(blue), 1=Right(green), 2=Down(yellow), 3=Left(pink)

    grid.fill(0);
    // Perspective trapezoid coordinates for oblique square dance mat (no wires!)
    const yT = 20, yB = 54;
    const halfW = (v) => 19.5 + v * 9.0;

    // Raised thick metallic gray side skirt rim underneath mat!
    for (let y = yB; y <= yB + 4; y++) {
      for (let x = 8; x <= 65; x++) {
        px(x, y, y === yB + 4 ? 1 : x < 18 ? 3 : 2);
      }
    }

    // 3x3 dance pad tile grid mapped cleanly into oblique perspective!
    for (let y = yT; y <= yB; y++) {
      const v = (y - yT) / (yB - yT);
      const hw = halfW(v);
      for (let x = Math.round(36.5 - hw); x <= Math.round(36.5 + hw); x++) {
        const u = (x - (36.5 - hw)) / (2 * hw);
        const col = u < 0.333 ? 0 : u < 0.666 ? 1 : 2;
        const row = v < 0.333 ? 0 : v < 0.666 ? 1 : 2;
        const lu = (u * 3) % 1;
        const lv = (v * 3) % 1;
        const edge = lu < 0.08 || lu > 0.92 || lv < 0.08 || lv > 0.92;
        let c = 3;
        if (edge) {
          c = 2; // dark recessed grout groove
        } else if (col === 1 && row === 0) {
          // UP arrow panel (Blue!)
          const lit = beat === 0;
          const base = lit ? 7 : 6;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dy >= -0.30 && dy <= -0.02 && Math.abs(dx) <= (dy + 0.32) * 1.1) ||
                        (dy > -0.02 && dy <= 0.28 && Math.abs(dx) <= 0.14);
          c = inArr ? (lit ? 18 : 8) : (lit && (lu < 0.18 || lv < 0.18) ? 8 : base);
        } else if (col === 0 && row === 1) {
          // LEFT arrow panel (Pink!)
          const lit = beat === 3;
          const base = lit ? 10 : 9;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dx >= -0.30 && dx <= -0.02 && Math.abs(dy) <= (dx + 0.32) * 1.1) ||
                        (dx > -0.02 && dx <= 0.28 && Math.abs(dy) <= 0.14);
          c = inArr ? (lit ? 18 : 11) : (lit && (lu < 0.18 || lv < 0.18) ? 11 : base);
        } else if (col === 1 && row === 2) {
          // DOWN arrow panel (Yellow!)
          const lit = beat === 2;
          const base = lit ? 13 : 12;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dy <= 0.30 && dy >= 0.02 && Math.abs(dx) <= (0.32 - dy) * 1.1) ||
                        (dy < 0.02 && dy >= -0.28 && Math.abs(dx) <= 0.14);
          c = inArr ? (lit ? 18 : 14) : (lit && (lu < 0.18 || lv < 0.18) ? 14 : base);
        } else if (col === 2 && row === 1) {
          // RIGHT arrow panel (Green!)
          const lit = beat === 1;
          const base = lit ? 16 : 15;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dx <= 0.30 && dx >= 0.02 && Math.abs(dy) <= (0.32 - dx) * 1.1) ||
                        (dx < 0.02 && dx >= -0.28 && Math.abs(dy) <= 0.14);
          c = inArr ? (lit ? 18 : 17) : (lit && (lu < 0.18 || lv < 0.18) ? 17 : base);
        } else if (col === 1 && row === 1) {
          // Center metallic non-slip diamond pad
          const d = Math.abs(lu - 0.5) + Math.abs(lv - 0.5);
          c = d < 0.28 ? 5 : d < 0.38 ? 2 : 3;
        } else {
          // Corner brushed steel tread tiles with tiny corner rivets!
          c = (lv < 0.20 || lu < 0.20) ? 5 : (lv > 0.80 || lu > 0.80) ? 3 : 4;
          const nearBolt = (Math.abs(lu - 0.22) < 0.08 || Math.abs(lu - 0.78) < 0.08) &&
                           (Math.abs(lv - 0.22) < 0.08 || Math.abs(lv - 0.78) < 0.08);
          if (nearBolt) c = 2;
        }
        // Bright outer metallic top rim border
        if (y <= yT + 1 || (x <= 36.5 - hw + 1)) c = 5;
        px(x, y, c);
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
return dancepad_16bit;
}
]);
