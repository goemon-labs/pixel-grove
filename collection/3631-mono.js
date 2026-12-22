window.pixelBatch("3631-mono",[
function(){
const magneticdrawing_mono = (() => {
  // お絵かき磁気ボード 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const base = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  // Pre-build static magnetic drawing board frame + carry handle + groove
  buf.fill(0);
  // Top rounded red carry handle
  for (let y = 23; y <= 41; y++) {
    for (let x = 50; x <= 104; x++) {
      const hole = x >= 61 && x <= 93 && y >= 31;
      if (hole) continue;
      const edge = y <= 24 || x <= 51 || x >= 103 || (x >= 60 && x <= 94 && y === 30) || (y >= 31 && (x === 60 || x === 94));
      if (edge) pset(x, y, 2);
      else pset(x, y, y <= 27 ? 1 : dither(x, y, 8.2));
    }
  }

  // Main rounded red plastic frame body
  for (let y = 38; y <= 129; y++) {
    for (let x = 19; x <= 135; x++) {
      const corner = Math.min(x - 19, 135 - x) + Math.min(y - 38, 129 - y);
      if (corner < 10) continue;
      if (corner <= 11 || x <= 20 || x >= 134 || y <= 39 || y >= 128) { pset(x, y, 2); continue; }
      let tone = 8.2;
      if (y <= 43 || x <= 24) tone = 4.5;
      else if (y >= 122 || x >= 129) tone = 11.2;
      if (y >= 40 && y <= 42 && x >= 30 && x <= 55) pset(x, y, 1);
      else pset(x, y, dither(x, y, tone));
    }
  }

  // Decorative yellow corner dots
  for (const cx of [31, 123]) {
    disc(cx, 50, 5.2, 2);
    disc(cx, 50, 3.2, 1);
    pset(cx + 1, 51, 2);
  }

  // White recessed magnetic screen area
  rect(31, 57, 123, 104, 2);
  rect(34, 60, 120, 101, 1);
  // Subtle screen inner top/left shadow line
  for (let x = 34; x <= 120; x++) pset(x, 61, dither(x, 61, 5));
  for (let y = 60; y <= 101; y++) pset(35, y, dither(35, y, 5));

  // Bottom horizontal eraser slider slot groove
  rect(31, 111, 123, 121, 2);
  rect(34, 114, 120, 118, dither(34, 114, 10));
  for (let y = 114; y <= 118; y++)
    for (let x = 34; x <= 120; x++) pset(x, y, dither(x, y, y === 114 ? 12 : 7.5));

  base.set(buf);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (buf[i]) continue;
      if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
          buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
          buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) base[i] = 2;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sliderX, eraseMode;
    if (u < 0.50) { sliderX = 34 + Math.round((u / 0.50) * 86); eraseMode = true; }
    else { sliderX = 120 - Math.round(((u - 0.50) / 0.50) * 86); eraseMode = false; }

    buf.set(base);
    // Subtle magnetic honeycomb dots on white screen
    for (let y = 65; y <= 98; y += 8)
      for (let x = 40; x <= 114; x += 8) pset(x, y, dither(x, y, 4));

    // Bold blue wavy doodle line erased/restored by slider!
    for (let x = 40; x <= 114; x++) {
      const visible = eraseMode ? x > sliderX + 4 : x >= sliderX - 2;
      if (!visible) continue;
      const wy = Math.round(80 + Math.sin((x - 40) * 0.16) * 11.0);
      for (let oy = -2; oy <= 2; oy++) pset(x, wy + oy, Math.abs(oy) === 2 ? 2 : 2);
      pset(x, wy - 1, dither(x, wy - 1, 9.5));
    }
    // Cute tiny star accent doodle on upper right when visible
    if ((eraseMode && sliderX < 101) || (!eraseMode && sliderX < 109)) {
      for (const [dx, dy] of [[0,-3],[0,-2],[0,-1],[0,1],[0,2],[0,3],[-3,0],[-2,0],[-1,0],[1,0],[2,0],[3,0]]) {
        pset(107 + dx, 68 + dy, 2);
      }
    }

    // Blue sliding eraser knob gliding along the groove
    rect(sliderX - 7, 109, sliderX + 7, 123, 2);
    for (let y = 111; y <= 121; y++) {
      for (let x = sliderX - 5; x <= sliderX + 5; x++) {
        pset(x, y, y <= 112 ? 1 : dither(x, y, x < sliderX - 1 ? 6.5 : x > sliderX + 2 ? 12.2 : 9.8));
      }
    }
    // Crisp tactile grip ridges on knob
    rect(sliderX - 2, 114, sliderX - 2, 118, 1);
    rect(sliderX + 2, 114, sliderX + 2, 118, 2);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magneticdrawing_mono;
},
function(){
const claytub_mono = (() => {
  // カラフル粘土セット 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };

  function starTest(dx, dy, rO, rI) {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const t = Math.abs(sect - Math.PI / 5) / (Math.PI / 5);
    return Math.hypot(dx, dy) <= rI + (rO - rI) * t;
  }

  function drawTub(cx, botY, rTop, rBot, h, tone, lidLift, lidTilt, doughRise) {
    // Tapered plastic tub cylinder body
    for (let i = 0; i <= h; i++) {
      const f = i / h;
      const rx = rTop - f * (rTop - rBot);
      const y = botY - h + i;
      const curveY = 7.5;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const yOff = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * curveY);
        const yy = y + yOff;
        if (Math.abs(dx) >= rx - 1.5 || i >= h - 2) { pset(cx + dx, yy, 2); continue; }
        // Clean white front blank label band!
        if (i >= 13 && i <= h - 13 && Math.abs(dx) < rx * 0.56) {
          const lEdge = i === 13 || i === h - 13 || Math.abs(dx) >= rx * 0.56 - 1.5;
          pset(cx + dx, yy, lEdge ? 2 : 1);
          continue;
        }
        let tVal = dx < -rx * 0.42 ? Math.max(0, tone - 3.8) : dx > rx * 0.42 ? Math.min(13.0, tone + 3.5) : tone;
        pset(cx + dx, yy, dither(Math.round(cx + dx), yy, tVal));
      }
    }
    const topY = botY - h;
    // Open interior rim dark cavity
    for (let dy = -8.5; dy <= 8.5; dy++)
      for (let dx = -Math.ceil(rTop); dx <= Math.ceil(rTop); dx++) {
        const d = (dx * dx) / (rTop * rTop) + (dy * dy) / 72;
        if (d <= 1.0) pset(cx + dx, topY + dy, d > 0.78 ? 2 : dither(Math.round(cx + dx), Math.round(topY + dy), Math.min(14, tone + 4.5)));
      }

    // Soft rising yellow clay mound!
    if (doughRise > 0) {
      const riseH = 7 + doughRise;
      for (let dy = -riseH; dy <= 4; dy++) {
        const w = rTop * 0.78 * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((riseH + 2) * (riseH + 2))));
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          if (Math.abs(dx) >= w - 1.5 || dy <= -riseH + 1) { pset(cx + dx, topY - 2 + dy, 2); continue; }
          let tVal = (dx < -w * 0.25 && dy < 0) ? 0.0 : (dx > w * 0.45 || dy > 2) ? tone + 3.5 : tone;
          pset(cx + dx, topY - 2 + dy, dither(Math.round(cx + dx), Math.round(topY - 2 + dy), tVal));
        }
      }
    }

    // Snap-on ribbed plastic lid (seated or floating & tilted)
    const lCx = cx + Math.round(lidTilt * 21);
    const lCy = topY - 4 - lidLift;
    const cl = Math.cos(lidTilt), sl = Math.sin(lidTilt);
    const rL = rTop + 3.2;
    for (let ly = -8.5; ly <= 10; ly++) {
      for (let lx = -Math.ceil(rL); lx <= Math.ceil(rL); lx++) {
        const d = (lx * lx) / (rL * rL) + (ly * ly) / 72;
        if (d <= 1.0) {
          const x = Math.round(lCx + lx * cl - ly * sl);
          const y = Math.round(lCy + lx * sl + ly * cl);
          pset(x, y + 4, 2);
          if (d > 0.80) pset(x, y, 2);
          else pset(x, y, dither(x, y, ly < -2.5 ? Math.max(0, tone - 3.5) : tone));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wave = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const open = Math.pow(wave, 0.85);
    const lidLift = Math.round(open * 27);
    const lidTilt = open * 0.16;
    const doughRise = Math.round(open * 19);

    buf.fill(0);
    // Back left RED tub & back right BLUE tub
    drawTub(40, 103, 22.0, 18.5, 46, 8.2, 0, 0, 0);
    drawTub(114, 103, 22.0, 18.5, 46, 11.4, 0, 0, 0);
    // Front center YELLOW tub with floating lid & rising dough
    drawTub(77, 112, 25.5, 21.5, 50, 1.8, lidLift, lidTilt, doughRise);

    // Green hollow star-shaped cookie cutter resting in front right
    const sx = 110, sy = 122;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        if (starTest(dx, dy * 1.6, 18.0, 8.0) && !starTest(dx, dy * 1.6, 10.8, 4.6)) {
          const edge = !starTest(dx, dy * 1.6, 15.8, 6.6) || starTest(dx, dy * 1.6, 12.6, 5.4);
          pset(sx + dx, sy + dy + 4, 2);
          pset(sx + dx, sy + dy, edge ? 2 : dither(sx + dx, sy + dy, dy < -2 ? 4.2 : 7.5));
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return claytub_mono;
},
function(){
const balloonanimal_mono = (() => {
  // バルーンアート犬 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };

  function sausage(x0, y0, x1, y1, r, sheenOff = -99, dark = false) {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -r - 2; dy <= r + 2; dy++)
        for (let dx = -r - 2; dx <= r + 2; dx++)
          if (dx * dx + dy * dy <= (r + 2) * (r + 2)) pset(cx + dx, cy + dy, 2);
    }
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          let tone = dark ? 7.8 : 4.2;
          if (dx + dy < -r * 0.35) tone = dark ? 4.8 : 1.5;
          else if (dx + dy > r * 0.65) tone = dark ? 11.2 : 8.5;
          if (dx < -r * 0.25 && dy < -r * 0.25 && !dark) { pset(x, y, 1); continue; }
          if (Math.abs(f - sheenOff) < 0.16 && dy <= -2 && dx <= 0) { pset(x, y, 1); continue; }
          pset(x, y, dither(x, y, tone));
        }
      }
    }
  }

  function puff(cx, cy, r) {
    for (let dy = -r - 2; dy <= r + 2; dy++)
      for (let dx = -r - 2; dx <= r + 2; dx++)
        if (dx * dx + dy * dy <= (r + 2) * (r + 2)) pset(cx + dx, cy + dy, 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const shine = dx < -r * 0.15 && dy < -r * 0.15 && Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.45;
        pset(cx + dx, cy + dy, shine ? 1 : dither(Math.round(cx + dx), Math.round(cy + dy), dx + dy > r * 0.6 ? 8.8 : 4.2));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const wobble = Math.sin(u * Math.PI * 2) * 4.5;
    const tailBob = Math.sin(u * Math.PI * 4) * 5.0;
    const sheenF = (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 0.7 + 0.15;

    buf.fill(0);
    // Far legs
    sausage(40, 93, 32, 122, 8, -99, true);
    sausage(95, 93, 103, 122, 8, -99, true);
    // Upright balloon tail + pom-pom tip
    sausage(36, 76, 27, 59 + tailBob * 0.4, 6.5, -99, false);
    puff(25, 50 + tailBob, 8.5);
    // Plump glossy torso sausage with gliding sheen
    sausage(40, 82, 89, 82, 12.5, sheenF, false);
    // Near legs
    sausage(46, 91, 44, 127, 8.5, -99, false);
    sausage(89, 91, 91, 127, 8.5, -99, false);
    // Upright neck
    sausage(91, 80, 95, 53, 10.5, 0.35, false);
    // Right-facing snout + tied knot tip
    sausage(97, 53, 124, 53, 10.5, 0.4, false);
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = 0; dx <= 5; dx++)
        if (Math.abs(dy) <= dx * 0.7 + 1) pset(133 + dx, 53 + dy, 2);
    // Far drooping ear
    sausage(99, 46, 97 + wobble * 0.5, 23, 8.5, -99, true);
    // Near big drooping ear wobbling softly
    sausage(86, 44, 78 + wobble, 23, 10.5, 0.25, false);
    // Extra crisp sliding white rubber sheen arc across torso!
    const shX = Math.round(44 + sheenF * 42);
    for (let k = -4; k <= 4; k++) {
      pset(shX + k, 72 + (k > 1 ? 1 : 0), 1);
      pset(shX + k, 73 + (k > 1 ? 1 : 0), 1);
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balloonanimal_mono;
},
function(){
const toyparachute_mono = (() => {
  // ミニパラシュート人形 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const line = (x0, y0, x1, y1, v) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5 || 1;
    for (let i = 0; i <= steps; i++) {
      pset(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, v);
    }
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.sin(u * Math.PI * 2) * 0.14;
    const puff = Math.sin(u * Math.PI * 4) * 3.8;
    const pivX = 76, pivY = 36;
    const ct = Math.cos(swing), st = Math.sin(swing);
    const pt = (lx, ly) => [pivX + lx * ct - ly * st, pivY + lx * st + ly * ct];

    buf.fill(0);
    const cW = 46.5 + puff;
    const cRimY = 34 - puff * 0.35;
    const figHandsL = pt(-10.5, 65.5);
    const figHandsR = pt(10.5, 65.5);
    const anchors = [-cW, -cW * 0.55, -cW * 0.15, cW * 0.15, cW * 0.55, cW];
    for (let i = 0; i < anchors.length; i++) {
      const top = pt(anchors[i], cRimY);
      const bot = i < 3 ? figHandsL : figHandsR;
      line(top[0], top[1], bot[0], bot[1], 1);
    }

    // Striped red & white parachute canopy!
    for (let ly = -21; ly <= Math.round(cRimY + 4); ly++) {
      for (let lx = -Math.ceil(cW + 2); lx <= Math.ceil(cW + 2); lx++) {
        const ny = (ly - cRimY) / (cRimY + 17);
        if (ny > 0) continue;
        const nx = lx / cW;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const scallop = Math.abs(Math.sin(nx * Math.PI * 2.5)) * 4.2;
        if (ly > cRimY - scallop) continue;
        const [x, y] = pt(lx, ly);
        if (d2 > 0.91 || ly > cRimY - scallop - 2.0) { pset(x, y, 2); continue; }
        const stRaw = (nx / Math.max(0.28, Math.sqrt(Math.max(0.05, 1 - ny * ny * 0.55))) + 1) * 2.5;
        const stripe = Math.floor(stRaw);
        const stEdge = Math.abs((stRaw % 1) - 0.0) < 0.08;
        if (stEdge) { pset(x, y, 2); continue; }
        const isRed = (stripe & 1) === 0;
        let tone;
        if (isRed) tone = (ny < -0.5 && nx < 0.15) ? 5.2 : (nx > 0.52 || ly > cRimY - 8) ? 11.5 : 8.8;
        else tone = (nx > 0.58 || ly > cRimY - 7) ? 2.5 : 0.0;
        pset(x, y, dither(Math.round(x), Math.round(y), tone));
      }
    }

    // Mini blue parachuting toy figure
    const drawFig = (lx, ly, r, v) => {
      const [x, y] = pt(lx, ly);
      disc(x, y, r, v);
    };
    const armL0 = pt(-6.5, 78), armR0 = pt(6.5, 78);
    const hipL = pt(-4.2, 88), hipR = pt(4.2, 88);
    const legL1 = pt(-6.5, 99), legR1 = pt(6.5, 99);
    const drawThickLimb = (p0, p1) => {
      for (let i = 0; i <= 20; i++) {
        const f = i / 20;
        const lx = p0[0] + (p1[0] - p0[0]) * f, ly = p0[1] + (p1[1] - p0[1]) * f;
        disc(lx, ly, 4.0, 2);
      }
      for (let i = 0; i <= 20; i++) {
        const f = i / 20;
        const lx = p0[0] + (p1[0] - p0[0]) * f, ly = p0[1] + (p1[1] - p0[1]) * f;
        disc(lx, ly, 2.2, dither(Math.round(lx), Math.round(ly), 9.5));
      }
    };
    drawThickLimb(armL0, figHandsL);
    drawThickLimb(armR0, figHandsR);
    drawThickLimb(hipL, legL1);
    drawThickLimb(hipR, legR1);
    drawFig(-6.5, 101, 4.5, 2);
    drawFig(6.5, 101, 4.5, 2);

    // Blue torso suit
    for (let ly = 75; ly <= 91; ly++)
      for (let lx = -9; lx <= 9; lx++)
        drawFig(lx, ly, 0, (Math.abs(lx) === 9 || ly === 75 || ly === 91) ? 2 : dither(lx + 76, ly + 36, lx < -2 ? 6.5 : lx > 4 ? 12.2 : 9.8));
    // White X harness straps
    const hs1 = pt(-6, 76), hs2 = pt(6, 89), hs3 = pt(6, 76), hs4 = pt(-6, 89);
    line(hs1[0], hs1[1], hs2[0], hs2[1], 1);
    line(hs3[0], hs3[1], hs4[0], hs4[1], 1);

    // Round head & blue helmet dome
    drawFig(0, 67, 8.8, 2);
    drawFig(0, 67, 6.4, 1);
    drawFig(-2.2, 69, 1.3, 2);
    drawFig(2.2, 69, 1.3, 2);
    for (let ly = 59; ly <= 64; ly++)
      for (let lx = -7; lx <= 7; lx++)
        if (lx * lx / 49 + (ly - 64) * (ly - 64) / 25 <= 1.0)
          drawFig(lx, ly, 0, (ly === 64 || Math.abs(lx) >= 6) ? 2 : dither(lx + 76, ly, 9.2));

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toyparachute_mono;
},
function(){
const zoetrope_mono = (() => {
  // 回転のぞき絵玩具 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    const cx = 77.5, rx = 50.5, ry = 15.8;
    const yTop = 44, yBot = 95;

    buf.fill(0);
    // Turned brass pedestal stand & round base!
    for (let dx = -36; dx <= 36; dx++) {
      const yB = 122 + Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / 1296)) * 10.5);
      for (let y = 120; y <= yB + 4; y++) {
        const edge = y >= yB + 3 || Math.abs(dx) >= 35;
        pset(cx + dx, y, edge ? 2 : dither(Math.round(cx + dx), y, dx < -12 ? 1.8 : dx > 14 ? 8.2 : 4.5));
      }
    }
    for (let dy = -11; dy <= 11; dy++)
      for (let dx = -36; dx <= 36; dx++) {
        const d = (dx * dx) / 1296 + (dy * dy) / 121;
        if (d <= 1.0) pset(cx + dx, 120 + dy, d > 0.90 ? 2 : dither(Math.round(cx + dx), 120 + dy, dy < -4 ? 0.5 : 3.5));
      }
    // Vertical brass stem shaft
    for (let y = 97; y <= 120; y++) {
      const w = y > 112 ? 13 : (y >= 106 && y <= 109) ? 10 : 6.5;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const edge = Math.abs(dx) >= w - 1;
        pset(cx + dx, y, edge ? 2 : dither(Math.round(cx + dx), y, dx < -2 ? 0.5 : dx > 2 ? 7.8 : 3.8));
      }
    }

    // Back inside cream paper strip visible through open drum top
    for (let y = yTop - 6; y <= yTop + 21; y++) {
      for (let dx = -Math.floor(rx - 2); dx <= Math.floor(rx - 2); dx++) {
        const dTop = (dx * dx) / ((rx - 2) * (rx - 2)) + ((y - yTop) * (y - yTop)) / ((ry - 2) * (ry - 2));
        if (dTop > 1.0 && y < yTop) continue;
        if (dTop <= 1.0 && y <= yTop + ry) {
          let v = dither(Math.round(cx + dx), y, dx < -20 ? 2.5 : 0.0);
          // Little galloping pony silhouette advancing smoothly!
          const a = Math.acos(Math.max(-1, Math.min(1, dx / rx)));
          const seg = ((a - spin + Math.PI * 8) / (Math.PI * 2 / 8)) % 1;
          const phase = Math.floor(u * 8) % 2;
          if (y >= yTop - 4 && y <= yTop + 8 && seg > 0.30 && seg < 0.70) {
            if (y >= yTop + 1 && y <= yTop + 3) v = 2;
            if (y >= yTop - 1 && y <= yTop + 1 && seg > 0.48 && seg < 0.64) v = 2;
            if (y >= yTop + 4 + phase * 2 && y <= yTop + 6 + phase * 2 && (seg < 0.42 || seg > 0.58)) v = 2;
          }
          pset(cx + dx, y, v);
        }
      }
    }

    // Outer rotating glossy black cylindrical drum with gold rims & 10 vertical slits!
    for (let dx = -Math.floor(rx); dx <= Math.floor(rx); dx++) {
      const nx = dx / rx;
      const depth = Math.sqrt(Math.max(0, 1 - nx * nx));
      const yRimT = yTop + depth * ry;
      const yRimB = yBot + depth * ry;
      const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
      const slitCycle = ((theta / (Math.PI * 2 / 10)) % 1 + 1) % 1;
      const inSlit = slitCycle < 0.25;

      for (let y = Math.round(yRimT); y <= Math.round(yRimB); y++) {
        let v;
        if (Math.abs(nx) > 0.96 || y <= yRimT + 1 || y >= yRimB - 1) v = 2;
        else if (y <= yRimT + 5 || y >= yRimB - 7) {
          // Gold rim bands
          v = dither(Math.round(cx + dx), y, nx < -0.45 ? 0.5 : nx > 0.55 ? 7.8 : 3.2);
        } else if (y >= yRimT + 23 && y <= yRimT + 26) {
          // Gold mid pinstripe
          v = dither(Math.round(cx + dx), y, nx < -0.3 ? 1.0 : 4.2);
        } else if (inSlit && y >= yRimT + 8 && y <= yRimT + 21) {
          // Bright cream inner paper + galloping dark pony seen through slit!
          const pY = Math.round(yRimT + 14 + Math.sin(u * Math.PI * 8 + theta * 2) * 2.5);
          const isHorse = (Math.abs(y - pY) <= 2 && slitCycle > 0.06 && slitCycle < 0.19);
          v = isHorse ? 2 : 1;
        } else if (nx > -0.44 && nx < -0.32 && !inSlit && y > yRimT + 7 && y < yRimB - 9) {
          v = 1; // vertical glossy lacquer reflection!
        } else {
          v = dither(Math.round(cx + dx), y, nx < -0.5 ? 10.5 : nx > 0.55 ? 14.8 : 13.0);
        }
        pset(cx + dx, y, v);
      }
    }

    // Back top golden rim arc
    for (let i = 0; i < 110; i++) {
      const a = Math.PI + (i / 109) * Math.PI;
      const x = Math.round(cx + Math.cos(a) * rx);
      const y = Math.round(yTop + Math.sin(a) * ry);
      pset(x, y - 1, 2);
      pset(x, y, Math.cos(a) < 0 ? 1 : dither(x, y, 4.5));
      pset(x, y + 1, 1);
      pset(x, y + 2, 2);
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return zoetrope_mono;
},
function(){
const magicwandtoy_mono = (() => {
  // 変身ステッキ玩具 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };
  const drawStar = (cx, cy, size) => {
    for (let i = -size; i <= size; i++) {
      pset(cx + i, cy, 1); pset(cx + i, cy - 1, 2); pset(cx + i, cy + 1, 2);
      pset(cx, cy + i, 1); pset(cx - 1, cy + i, 2); pset(cx + 1, cy + i, 2);
    }
    pset(cx, cy, 1); pset(cx - 1, cy - 1, 1); pset(cx + 1, cy + 1, 1);
    pset(cx + 1, cy - 1, 1); pset(cx - 1, cy + 1, 1);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const prism = Math.floor(u * 4);
    const sp1 = Math.sin(u * Math.PI * 2);
    const sp2 = Math.sin(u * Math.PI * 2 + Math.PI * 0.9);
    const wingBob = Math.sin(u * Math.PI * 4) * 2.1;

    buf.fill(0);
    // Diagonal pink wand shaft from bottom-left up to top-right
    for (let i = 0; i <= 76; i++) {
      const f = i / 76;
      const x = 34 + f * 63, y = 122 - f * 63;
      for (let d = -6; d <= 6; d++) {
        const edge = Math.abs(d) >= 5;
        pset(x + d, y + d, edge ? 2 : d < -2 ? 1 : dither(Math.round(x + d), Math.round(y + d), d > 2 ? 7.5 : 4.2));
      }
    }
    // Pommel ball at bottom-left tip
    disc(32, 124, 9.2, 2);
    disc(32, 124, 6.8, dither(32, 124, 3.0));
    disc(30, 122, 2.5, 1);
    // Ferrule collar under heart
    for (let d = -10; d <= 10; d++) {
      for (let k = -2; k <= 3; k++) {
        const edge = Math.abs(d) >= 9 || k === -2 || k === 3;
        pset(86 + d + k, 70 + d + k, edge ? 2 : k < 0 ? 1 : dither(86 + d, 70 + d, 4.8));
      }
    }

    // Ornate curved golden angel wings cradling heart
    const hCx = 97, hCy = 55;
    const drawWing = (dir) => {
      for (let fIdx = 0; fIdx < 3; fIdx++) {
        const len = 34 - fIdx * 6;
        for (let i = 0; i <= len; i++) {
          const f = i / len;
          const wx = hCx + dir * (13 + i * 0.85);
          const wy = hCy - 8 + fIdx * 9.5 - Math.sin(f * Math.PI * 0.72) * (12.5 - fIdx * 2) + wingBob * f;
          const r = i < 9 ? 5.2 : 3.8;
          disc(wx, wy, r, 2);
        }
      }
      for (let fIdx = 0; fIdx < 3; fIdx++) {
        const len = 34 - fIdx * 6;
        for (let i = 0; i <= len; i++) {
          const f = i / len;
          const wx = hCx + dir * (13 + i * 0.85);
          const wy = hCy - 8 + fIdx * 9.5 - Math.sin(f * Math.PI * 0.72) * (12.5 - fIdx * 2) + wingBob * f;
          const r = i < 9 ? 3.5 : 2.2;
          for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
            for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
              if (dx * dx + dy * dy <= r * r)
                pset(wx + dx, wy + dy, dy < -0.5 ? 1 : dither(Math.round(wx + dx), Math.round(wy + dy), 3.8));
        }
      }
    };
    drawWing(-1);
    drawWing(1);

    // Big faceted heart jewel with golden bezel rim & prism shimmer!
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -28; dx <= 28; dx++) {
        const nx = dx / 22.0;
        const ny = -(dy - 3.0) / 22.0;
        const val = nx * nx + ny * ny - 1;
        const hEq = val * val * val - nx * nx * ny * ny * ny;
        if (hEq > 0) continue;
        if (hEq > -0.10) { pset(hCx + dx, hCy + dy, 2); continue; }
        if (hEq > -0.28) {
          // Gold bezel frame around heart gem
          pset(hCx + dx, hCy + dy, (dx + dy < -4) ? 1 : dither(hCx + dx, hCy + dy, 4.8));
          continue;
        }
        const facet = Math.abs(nx * 1.1 + ny * 0.9);
        const shift = (prism - 1.5) * 0.25;
        let v;
        if (Math.abs(facet - (0.18 + shift)) < 0.16 && dy < 4) v = 1;
        else if (nx < -0.15 && ny > 0.05) v = dither(hCx + dx, hCy + dy, 5.2);
        else if (nx > 0.35 && ny < 0.1) v = dither(hCx + dx, hCy + dy, 11.8);
        else v = dither(hCx + dx, hCy + dy, 8.8);
        pset(hCx + dx, hCy + dy, v);
      }
    }
    // Specular jewel shine dot
    disc(hCx - 10, hCy - 9, 3.0, 1);

    // Two twinkling four-point magic sparkle stars!
    if (sp1 > 0.1) drawStar(61, 42, sp1 > 0.65 ? 9 : 5);
    if (sp2 > 0.1) drawStar(122, 87, sp2 > 0.65 ? 9 : 5);

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magicwandtoy_mono;
},
function(){
const toyboomerang_mono = (() => {
  // 三枚羽ブーメラン玩具 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const TWO_PI_3 = Math.PI * 2 / 3;
  // Precompute curve offset table indexed by rounded dist (0..58)
  const curveLut = new Float32Array(60);
  const wLut = new Float32Array(60);
  for (let d = 0; d < 60; d++) {
    curveLut[d] = Math.pow(d / 55, 1.3) * 0.24;
    wLut[d] = d < 25 ? 11.0 : d < 44 ? 10.2 : Math.max(0, 10.2 - (d - 44) * 0.65);
  }

  // Tight top-face pixel cache to stamp 3D thickness without re-evaluating atan2
  const topCol = new Uint8Array(S * S);
  const topTip = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    const glintAng = u * Math.PI * 4;
    const cx = 77.5, cy = 75.5;
    const squashY = 0.72;
    const invSq = 1 / squashY;
    const bAng = [0, TWO_PI_3, TWO_PI_3 * 2];

    buf.fill(0);
    topCol.fill(0);
    topTip.fill(0);

    // Single pass over tight bounding box
    const x0 = 19, x1 = 136, y0 = 33, y1 = 118;
    for (let y = y0; y <= y1; y++) {
      const ry = (y - cy) * invSq;
      const ry2 = ry * ry;
      const rOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const rx = x - cx;
        const dist2 = rx * rx + ry2;
        if (dist2 > 3136) continue;
        const dist = Math.sqrt(dist2);
        const di = dist | 0;
        let hit = false, isTip = false, isEdge = false, isHub = false, bladeIdx = 0;
        let ang = 0;
        if (dist < 16.0) {
          hit = true; isHub = true;
        } else if (dist <= 55.5) {
          ang = Math.atan2(ry, rx) - spin;
          const co = curveLut[di];
          const w = wLut[di];
          for (let k = 0; k < 3; k++) {
            let rel = ang - bAng[k];
            while (rel > Math.PI) rel -= Math.PI * 2;
            while (rel < -Math.PI) rel += Math.PI * 2;
            const off = (rel - co) * dist;
            if (off >= -w && off <= w) {
              hit = true;
              bladeIdx = k;
              isTip = dist > 35.5;
              isEdge = Math.abs(off) > w - 2.6;
              break;
            }
          }
        }
        if (!hit) continue;
        const idx = rOff + x;
        topTip[idx] = (isTip && !isHub) ? 2 : 1;
        let v;
        if (isHub) {
          if (dist > 8.2 && dist < 10.2) v = 2;
          else if (dist < 8.2) v = dither(x, y, rx + ry < -2 ? 4.5 : 10.8);
          else v = dither(x, y, rx + ry < -4 ? 0.5 : 3.0);
        } else if (isTip) {
          if (dist < 37.5) v = 2;
          else if (isEdge && Math.cos(ang - glintAng) > 0.62) v = 1;
          else v = dither(x, y, ry < -8 ? 7.2 : 10.8);
        } else {
          if (isEdge && Math.cos(ang - glintAng) > 0.62) v = 1;
          else if (isEdge && rx + ry < 0) v = 1;
          else v = dither(x, y, ry < -8 ? 0.5 : 2.8);
          if (dist > 19 && dist < 34) {
            let rel = ang - bAng[bladeIdx];
            while (rel > Math.PI) rel -= Math.PI * 2;
            while (rel < -Math.PI) rel += Math.PI * 2;
            if (Math.abs(rel) < 0.05) v = 2;
          }
        }
        topCol[idx] = v;
      }
    }

    // Stamp 3D lower side extrusion (bottom to top), then top face on top
    for (let y = y1; y >= y0; y--) {
      const rOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const tp = topTip[rOff + x];
        if (!tp) continue;
        const shade = dither(x, y, tp === 2 ? 13.0 : 9.2);
        for (let dy = 8; dy >= 2; dy -= 3) {
          const ty = y + dy;
          if (ty < S - 4) buf[ty * S + x] = shade;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const rOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const c = topCol[rOff + x];
        if (c) buf[rOff + x] = c;
      }
    }

    // Spinning white speed arcs
    for (let k = 0; k < 3; k++) {
      const a = spin + bAng[k] - 0.55;
      for (let s = 0; s < 12; s++) {
        const x = Math.round(cx + Math.cos(a - s * 0.03) * 60.5);
        const y = Math.round(cy + Math.sin(a - s * 0.03) * 60.5 * squashY);
        if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) {
          buf[y * S + x] = 1;
          buf[(y + 1) * S + x] = 1;
        }
      }
    }

    out.set(buf);
    for (let y = 26; y < 130; y++) {
      const r = y * S;
      for (let x = 14; x < 142; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toyboomerang_mono;
},
function(){
const suctionbow_mono = (() => {
  // 吸盤弓矢おもちゃ 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };
  const stringLine = (x0, y0, x1, y1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5 || 1;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f);
      pset(x - 1, y, 2); pset(x, y, 1); pset(x + 1, y, 1); pset(x + 2, y, 2);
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
      launch = Math.sin(k * Math.PI * 0.5) * 21;
    } else {
      const k = (u - 0.68) / 0.32;
      pull = 0; launch = (1 - k) * 21;
    }

    const tipX = Math.round(59 - pull * 9.5);
    const tipTopY = Math.round(25 + pull * 4.2);
    const tipBotY = Math.round(127 - pull * 4.2);
    const strMidX = Math.round(57 - pull * 27);

    buf.fill(0);
    // Elastic white bowstring
    stringLine(tipX, tipTopY, strMidX, 76);
    stringLine(tipX, tipBotY, strMidX, 76);

    // Chunky safe sky-blue plastic bow limbs + yellow grip
    for (let i = 0; i <= 90; i++) {
      const f = (i / 90) * 2 - 1;
      const y = 76 + f * (51 - pull * 4.2);
      const bx = tipX + (1 - f * f) * (31.5 + pull * 3.2);
      const r = Math.abs(f) < 0.25 ? 6.8 : 4.8;
      disc(bx, y, r + 1.5, 2);
    }
    for (let i = 0; i <= 90; i++) {
      const f = (i / 90) * 2 - 1;
      const y = 76 + f * (51 - pull * 4.2);
      const bx = tipX + (1 - f * f) * (31.5 + pull * 3.2);
      const isGrip = Math.abs(f) < 0.25;
      const r = isGrip ? 5.2 : 3.2;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
          if (dx * dx + dy * dy <= r * r) {
            pset(bx + dx, y + dy, dx < -1 ? 1 : dither(Math.round(bx + dx), Math.round(y + dy), isGrip ? 2.5 : 6.2));
          }
    }
    // Yellow rounded bow tip caps
    for (const ty of [tipTopY, tipBotY]) {
      disc(tipX, ty, 6.8, 2);
      disc(tipX, ty, 4.6, dither(tipX, ty, 2.5));
      pset(tipX - 2, ty - 2, 1);
    }

    // Yellow arrow shaft + feathered tail + red rubber suction cup!
    const aTailX = Math.round(strMidX + launch);
    const aTipX = aTailX + 72;
    // Soft blue fletching tail feathers
    for (let i = 0; i < 13; i++) {
      const h = i > 8 ? 3 : 5;
      for (let dy = 2; dy <= h; dy++) {
        pset(aTailX + i, 76 - dy - 1, (dy === h || i === 0) ? 2 : dither(aTailX + i, 76 - dy, 6.0));
        pset(aTailX + i, 76 + dy + 1, (dy === h || i === 0) ? 2 : dither(aTailX + i, 76 + dy, 8.2));
      }
    }
    // Yellow arrow shaft
    for (let x = aTailX; x <= aTipX - 8; x++) {
      pset(x, 73, 2); pset(x, 74, 1); pset(x, 75, dither(x, 75, 2.5)); pset(x, 76, dither(x, 76, 4.5)); pset(x, 77, 2);
    }
    // Plump red rubber suction cup tip!
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -7; dx <= 5; dx++) {
        if (dx < -4 && Math.abs(dy) > 7) continue;
        const flare = dx > 1 || Math.abs(dy) < 7 + (dx + 4) * 1.1;
        if (!flare) continue;
        const edge = dx === -7 || dx === 5 || Math.abs(dy) === 13 || (dx < -3 && Math.abs(dy) === 7);
        pset(aTipX + dx, 76 + dy, edge ? 2 : dy < -4 && dx < 2 ? 1 : dither(aTipX + dx, 76 + dy, dy > 5 || dx > 2 ? 11.5 : 8.5));
      }
    }

    if (launch > 6 && launch < 19) {
      pset(aTailX - 6, 70, 1); pset(aTailX - 7, 70, 1);
      pset(aTailX - 8, 82, 1); pset(aTailX - 9, 82, 1);
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suctionbow_mono;
},
function(){
const marblerun_mono = (() => {
  // ビー玉コースター 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  const upperPt = (f) => [34 + f * 80, 44 + f * 32 - Math.sin(f * Math.PI) * 10.5];
  const lowerPt = (f) => [114 - f * 80, 88 + f * 32 + Math.sin(f * Math.PI) * 8.5];

  function drawTrack(ptFn, tone) {
    for (let i = 0; i <= 140; i++) {
      const [x, y] = ptFn(i / 140);
      for (let dy = -5; dy <= 11; dy++) {
        if (dy === -5 || dy === 11) pset(x, y + dy, 2);
        else if (dy === -4 || dy === -3) pset(x, y + dy, 1);
        else if (dy === 0) pset(x, y + dy, 2);
        else pset(x, y + dy, dither(Math.round(x), Math.round(y + dy), dy > 7 ? tone + 3.2 : tone));
      }
    }
  }

  function drawPillar(x, y0, y1, tone) {
    for (let y = y0; y <= y1; y++) {
      for (let dx = -6; dx <= 6; dx++) {
        pset(x + dx, y, (dx <= -5 || dx >= 5) ? 2 : dx <= -2 ? 1 : dither(x + dx, y, dx > 2 ? tone + 3 : tone));
      }
    }
    for (let dx = -10; dx <= 10; dx++) {
      for (let y = y1; y <= y1 + 4; y++) {
        pset(x + dx, y, (Math.abs(dx) >= 9 || y === y1 || y === y1 + 4) ? 2 : dither(x + dx, y, dx < 0 ? 1.5 : tone + 2));
      }
    }
  }

  function drawMarble(cx, cy) {
    disc(cx, cy, 10.5, 2);
    for (let dy = -8.5; dy <= 8.5; dy++) {
      for (let dx = -8.5; dx <= 8.5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.5) continue;
        if (dx < -2 && dy < -2 && d < 5.5) pset(cx + dx, cy + dy, 1);
        else pset(cx + dx, cy + dy, dither(Math.round(cx + dx), Math.round(cy + dy), dx + dy > 4 ? 12.2 : 8.8));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mx, my;
    if (u < 0.44) {
      [mx, my] = upperPt(u / 0.44); my -= 6;
    } else if (u < 0.54) {
      const k = (u - 0.44) / 0.10;
      const [ux, uy] = upperPt(1), [lx, ly] = lowerPt(0);
      mx = ux + (lx - ux) * k;
      my = (uy - 6) + ((ly - 6) - (uy - 6)) * k * k;
    } else if (u < 0.96) {
      [mx, my] = lowerPt((u - 0.54) / 0.42); my -= 6;
    } else {
      mx = 34; my = 114;
    }

    buf.fill(0);
    // Support pillars
    drawPillar(40, 42, 131, 6.2);
    drawPillar(114, 63, 131, 6.2);
    drawPillar(78, 53, 127, 8.2);

    // Top yellow funnel cup
    for (let y = 21; y <= 42; y++) {
      const hw = Math.round(19 - (y - 21) * 0.42);
      for (let dx = -hw; dx <= hw; dx++) {
        const edge = Math.abs(dx) >= hw - 1 || y === 21;
        pset(34 + dx, y, edge ? 2 : dx < -5 ? 1 : dither(34 + dx, y, dx > 6 ? 5.8 : 2.5));
      }
    }

    // Upper yellow curved rail
    drawTrack(upperPt, 2.2);
    // Drop-chute collar cup at right end
    for (let y = 70; y <= 90; y++) {
      for (let x = 109; x <= 113; x++) pset(x, y, (x === 109 || x === 113) ? 2 : 1);
      for (let x = 117; x <= 120; x++) pset(x, y, 2);
    }

    // Rolling red glass marble!
    drawMarble(mx, my);

    // Front lower blue curved rail
    drawTrack(lowerPt, 5.8);
    // Green catch basin cup at bottom-left exit!
    for (let y = 116; y <= 133; y++) {
      for (let dx = -13; dx <= 13; dx++) {
        const edge = Math.abs(dx) >= 12 || y === 116 || y === 133;
        pset(34 + dx, y, edge ? 2 : y < 120 ? 1 : dither(34 + dx, y, 8.2));
      }
    }

    // Glossy translucent dash streaks on tracks
    for (let k = 0; k < 7; k++) {
      pset(55 + k, 42, 1); pset(80 + k, 103, 1);
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marblerun_mono;
},
function(){
const balancingbird_mono = (() => {
  // やじろべえの鳥 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.22;
    const pivX = 77.5, pivY = 74.0;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const bput = (lx, ly, v) => pset(pivX + lx * ct - ly * st, pivY + lx * st + ly * ct, v);

    buf.fill(0);
    // Blue triangular pedestal stand underneath beak pivot
    for (let y = 76; y <= 133; y++) {
      const f = (y - 76) / 57;
      const hw = Math.round(2 + f * 26.5);
      for (let dx = -hw; dx <= hw; dx++) {
        if (Math.abs(dx) >= hw - 1 || y >= 131) { pset(pivX + dx, y, 2); continue; }
        let tone = dx < -hw * 0.35 ? 6.0 : dx > hw * 0.45 ? 12.2 : 9.2;
        pset(pivX + dx, y, dither(Math.round(pivX + dx), y, tone));
      }
    }
    // Base lip bar
    for (let dx = -32; dx <= 32; dx++) {
      for (let y = 130; y <= 135; y++) {
        pset(pivX + dx, y, (Math.abs(dx) === 32 || y === 130 || y === 135) ? 2 : dither(Math.round(pivX + dx), y, dx < 0 ? 5.2 : 11.2));
      }
    }

    // Fanned tail feathers behind bird
    for (let ly = -38; ly <= -13; ly++) {
      const f = (-13 - ly) / 25;
      const hw = Math.round(8.5 + f * 13.5);
      for (let lx = -hw; lx <= hw; lx++) {
        const edge = Math.abs(lx) >= hw - 1.5 || ly <= -36.5;
        bput(lx, ly, edge ? 2 : ly < -31 ? 1 : dither(lx + 78, ly + 74, (lx % 6 === 0) ? 5.5 : 2.2));
      }
    }

    // Wide swept-out yellow wings balancing like a seesaw!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 61; i++) {
        const f = i / 61;
        const lx = side * i;
        const yFront = 3.2 - Math.sin(f * Math.PI * 0.55) * 7.5 + f * 3.2;
        const yBack = -25 + Math.pow(f, 0.9) * 24.5;
        for (let ly = Math.round(yBack); ly <= Math.round(yFront); ly++) {
          const edge = ly <= yBack + 1.5 || ly >= yFront - 1.5 || i >= 60;
          if (edge) { bput(lx, ly, 2); continue; }
          if (i >= 50) {
            bput(lx, ly, dither(Math.round(pivX + lx), Math.round(pivY + ly), ly < -2 ? 7.2 : 11.5));
          } else if (i >= 44) {
            bput(lx, ly, i === 44 ? 2 : dither(Math.round(pivX + lx), Math.round(pivY + ly), 5.8));
          } else {
            const groove = (i % 10 === 0 && ly < yFront - 4);
            bput(lx, ly, groove ? 2 : dither(Math.round(pivX + lx), Math.round(pivY + ly), ly <= yBack + 5 ? 0.0 : 2.2));
          }
        }
      }
    }

    // Plump central body & head above pivot
    for (let ly = -25; ly <= 2; ly++) {
      const rx = 11.5 - Math.max(0, ly + 8) * 0.35;
      for (let lx = -Math.ceil(rx); lx <= Math.ceil(rx); lx++) {
        const d = (lx * lx) / (rx * rx) + ((ly + 12.5) * (ly + 12.5)) / 178;
        if (d > 1.0) continue;
        if (d > 0.85) bput(lx, ly, 2);
        else bput(lx, ly, dither(lx + 78, ly + 74, lx < -2 && ly < -8 ? 0.0 : lx > 4 ? 5.2 : 2.0));
      }
    }
    // Eyes
    bput(-6, -12, 2); bput(-5, -12, 2); bput(-6, -11, 2); bput(-5, -11, 2);
    bput(6, -12, 2); bput(5, -12, 2); bput(6, -11, 2); bput(5, -11, 2);
    // Pointed balancing beak reaching pivot (0, 0)
    for (let ly = -7; ly <= 0; ly++) {
      const hw = Math.round((-ly) * 0.9);
      for (let lx = -hw; lx <= hw; lx++) {
        bput(lx, ly, (Math.abs(lx) >= hw - 1 || ly === 0) ? 2 : dither(lx + 78, ly + 74, lx < 0 ? 3.2 : 7.5));
      }
    }
    // Tiny balance sparkle dot right at pivot contact!
    if ((t % 12) < 3) {
      pset(77, 76, 1); pset(74, 74, 1); pset(80, 74, 1);
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balancingbird_mono;
}
]);
