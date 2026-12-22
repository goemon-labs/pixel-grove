window.pixelBatch("3641-mono",[
function(){
const drinkingbird_mono = (() => {
  // 水飲み鳥のおもちゃ 12fps・48コマ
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
  const bar = (x0, y0, x1, y1, r, tone) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3 || 1;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      disc(cx, cy, r + 1.2, 2);
    }
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++)
          if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, dx < 0 ? 1 : dither(Math.round(cx + dx), Math.round(cy + dy), tone));
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let bow = 0, liqLevel = 0.25;
    if (u < 0.55) {
      const k = u / 0.55;
      bow = Math.pow(k, 1.35);
      liqLevel = 0.22 + k * 0.72;
    } else if (u < 0.68) {
      bow = 1.0; liqLevel = 0.94;
    } else {
      const k = (u - 0.68) / 0.32;
      bow = Math.max(0, 1 - Math.sin(k * Math.PI * 0.5) * 1.05);
      if (u > 0.90) bow = Math.sin(((u - 0.90) / 0.10) * Math.PI) * -0.08;
      liqLevel = 0.94 - k * 0.72;
    }
    const pivX = 72, pivY = 85;
    const ang = bow * 1.15;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bput = (lx, ly, v) => pset(pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca, v);

    buf.fill(0);
    // Blue base feet (stationary!)
    for (let x = 44; x <= 100; x++) {
      for (let y = 126; y <= 133; y++) {
        pset(x, y, (x === 44 || x === 100 || y === 126 || y === 133) ? 2 : y === 127 ? 1 : dither(x, y, x > 74 ? 11.2 : 8.5));
      }
    }
    // Gold wire stand legs up to pivot
    bar(53, 127, pivX - 4, pivY, 2.2, 4.5);
    bar(91, 127, pivX + 4, pivY, 2.2, 6.2);

    // Red tail feather fan behind lower bulb
    for (let i = 0; i <= 24; i++) {
      const lx = -13 - i * 0.9, ly = 15 - i * 0.6;
      for (let w = -5; w <= 5; w++) {
        bput(lx, ly + w, (Math.abs(w) >= 4 || i === 24) ? 2 : dither(lx + 72, ly + w + 85, w < -1 ? 5.2 : 9.2));
      }
    }

    // Lower round glass bulb (local center 0, +21) with red liquid!
    const bulbFill = 1.0 - Math.max(0, liqLevel - 0.15) * 0.82;
    for (let ly = 4; ly <= 39; ly++) {
      for (let lx = -17; lx <= 17; lx++) {
        const d = Math.hypot(lx, ly - 21);
        if (d > 16.5) continue;
        if (d > 14.5) { bput(lx, ly, 2); continue; }
        const wy = lx * sa + (ly - 21) * ca;
        const levelY = 15 - bulbFill * 28.5;
        if (wy > levelY) {
          bput(lx, ly, Math.abs(wy - levelY) < 1.8 ? 2 : dither(lx + 72, ly + 85, lx < -4 ? 6.2 : d > 12 ? 12.2 : 9.8));
        } else {
          // Clear glass upper half with vertical white glint!
          bput(lx, ly, (lx >= -10 && lx <= -6 && ly >= 11 && ly <= 25) ? 1 : dither(lx + 72, ly + 85, d > 12.5 ? 3.5 : 0.4));
        }
      }
    }

    // Slender glass neck tube with rising red column!
    for (let ly = -34; ly <= 8; ly++) {
      const tubeFill = liqLevel > 0.25 && ((8 - ly) / 42) <= (liqLevel - 0.15) / 0.80;
      for (let lx = -5; lx <= 5; lx++) {
        if (Math.abs(lx) >= 4) bput(lx, ly, 2);
        else if (tubeFill) bput(lx, ly, lx === -3 ? 1 : dither(lx + 72, ly + 85, 9.8));
        else bput(lx, ly, lx <= -1 ? 1 : dither(lx + 72, ly + 85, 2.2));
      }
    }

    // Round glass head bulb (local center 0, -38)
    for (let ly = -53; ly <= -23; ly++) {
      for (let lx = -15; lx <= 15; lx++) {
        const d = Math.hypot(lx, ly + 38);
        if (d > 14.5) continue;
        if (d > 12.5) { bput(lx, ly, 2); continue; }
        const headFull = liqLevel > 0.72 && (ly > -25 - (liqLevel - 0.72) * 68);
        if (headFull) bput(lx, ly, dither(lx + 72, ly + 85, lx < -4 ? 6.0 : 9.8));
        else bput(lx, ly, (lx >= -9 && lx <= -5 && ly >= -46 && ly <= -38) ? 1 : dither(lx + 72, ly + 85, 0.5));
      }
    }

    // Red fuzzy beak pointing right!
    for (let lx = 11; lx <= 27; lx++) {
      const hw = Math.round(6.5 * (1 - (lx - 11) / 18.5));
      for (let ly = -38 - hw; ly <= -38 + hw; ly++) {
        bput(lx, ly, (Math.abs(ly + 38) >= hw - 1 || lx === 27) ? 2 : dither(lx + 72, ly + 85, ly < -38 ? 5.2 : 9.2));
      }
    }
    // Round eye
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++)
        if (dx * dx + dy * dy <= 4.5) bput(6 + dx, -42 + dy, 2);

    // Jaunty tiny red top hat!
    for (let lx = -15; lx <= 15; lx++) {
      bput(lx, -52, 2); bput(lx, -53, dither(lx + 72, 32, 9.2)); bput(lx, -54, dither(lx + 72, 31, 5.5)); bput(lx, -55, 2);
    }
    for (let ly = -69; ly <= -54; ly++) {
      for (let lx = -9; lx <= 9; lx++) {
        if (Math.abs(lx) === 9 || ly === -69) bput(lx, ly, 2);
        else if (ly >= -59 && ly <= -55) bput(lx, ly, 2); // black hatband
        else bput(lx, ly, dither(lx + 72, ly + 85, lx < -3 ? 5.2 : lx > 4 ? 11.5 : 8.5));
      }
    }

    // Gold collar clamp & pivot pin
    disc(pivX, pivY, 6.2, 2);
    disc(pivX, pivY, 3.8, 1);
    pset(pivX + 1, pivY + 1, 2);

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
return drinkingbird_mono;
},
function(){
const sandcastlekit_mono = (() => {
  // 砂場バケツセット 12fps・48コマ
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

  function starTest(dx, dy, rO, rI) {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const t = Math.abs(sect - Math.PI / 5) / (Math.PI / 5);
    return Math.hypot(dx, dy) <= rI + (rO - rI) * t;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const handleSway = Math.sin(u * Math.PI * 2) * 5.2;
    const shovelTilt = Math.sin(u * Math.PI * 2) * 0.08 - 0.30;
    const sheenPos = Math.sin(u * Math.PI * 2) * 28;

    buf.fill(0);
    // Sky-blue plastic rake sticking up from back-right
    for (let i = 0; i <= 68; i++) {
      const rx = 91 + i * 0.30, ry = 74 - i * 0.72;
      for (let d = -5; d <= 5; d++) {
        pset(rx + d, ry, Math.abs(d) >= 4 ? 2 : dither(Math.round(rx + d), Math.round(ry), d < -1 ? 3.2 : 6.8));
      }
    }
    const rcx = 112, rcy = 25;
    for (let dx = -15; dx <= 15; dx++) {
      for (let dy = 3; dy <= 8; dy++) {
        pset(rcx + dx, rcy + dy, (Math.abs(dx) === 15 || dy === 3 || dy === 8) ? 2 : dither(rcx + dx, rcy + dy, dy < 5 ? 3.0 : 7.5));
      }
      if (Math.abs(dx) === 13 || Math.abs(dx) === 4) {
        for (let dy = -7; dy <= 3; dy++)
          for (let ox = -2; ox <= 2; ox++)
            pset(rcx + dx + ox, rcy + dy, (Math.abs(ox) === 2 || dy === -7) ? 2 : dither(rcx + dx + ox, rcy + dy, 4.5));
      }
    }

    // Yellow mini beach shovel sticking up left (tilting & gleaming!)
    const sCx = 57, sCy = 63;
    const cs = Math.cos(shovelTilt), ss = Math.sin(shovelTilt);
    const sput = (lx, ly, v) => pset(sCx + lx * cs - ly * ss, sCy + lx * ss + ly * cs, v);
    // Blade scoop
    for (let ly = -40; ly <= -10; ly++) {
      const hw = ly < -29 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ly + 29) / 11.5) ** 2)) * 13.5) : 12.5;
      for (let lx = -hw; lx <= hw; lx++) {
        const edge = Math.abs(lx) >= hw - 1.5 || ly <= -39 || ly === -10;
        if (edge) sput(lx, ly, 2);
        else if (Math.abs((ly + 25) - sheenPos * 0.65) < 3.4) sput(lx, ly, 1);
        else sput(lx, ly, dither(Math.round(sCx + lx), Math.round(sCy + ly), lx < -4 ? 0.5 : lx > 6 ? 4.8 : 2.2));
      }
    }
    // Handle stem
    for (let ly = -12; ly <= 30; ly++)
      for (let lx = -4; lx <= 4; lx++)
        sput(lx, ly, Math.abs(lx) === 4 ? 2 : dither(Math.round(sCx + lx), Math.round(sCy + ly), lx < 0 ? 0.5 : 4.2));

    // Red plastic beach bucket body
    const bCx = 76, bTop = 61, bBot = 127;
    // Back interior opening
    for (let dy = -11; dy <= 11; dy++)
      for (let dx = -40; dx <= 40; dx++) {
        const d = (dx * dx) / 1600 + (dy * dy) / 121;
        if (d <= 1.0) pset(bCx + dx, bTop + dy, d > 0.85 ? 2 : dither(bCx + dx, bTop + dy, 12.5));
      }

    // Front bucket wall
    for (let y = bTop; y <= bBot; y++) {
      const f = (y - bTop) / (bBot - bTop);
      const rx = 40.0 - f * 9.5;
      const curve = 11.5 - f * 2.5;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const yOff = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * curve);
        const yy = y + yOff;
        if (Math.abs(dx) >= rx - 1.5 || y >= bBot - 2) { pset(bCx + dx, yy, 2); continue; }
        if (y === bTop + 7 || y === bTop + 8) { pset(bCx + dx, yy, 2); continue; }
        if (dx >= -23 && dx <= -17 && y > bTop + 13 && y < bBot - 11) { pset(bCx + dx, yy, 1); continue; }
        let tone = dx < -rx * 0.45 ? 5.2 : dx > rx * 0.42 ? 11.5 : 8.5;
        if (y <= bTop + 6) tone -= 2.5;
        pset(bCx + dx, yy, dither(bCx + dx, yy, tone));
      }
    }

    // White swing carry handle draped across front swaying gently!
    for (let i = 0; i <= 96; i++) {
      const a = Math.PI * (i / 96);
      const hx = bCx - Math.cos(a) * 41.0;
      const hy = bTop + 6 + Math.sin(a) * (36 + handleSway);
      disc(hx, hy, 3.6, 2);
    }
    for (let i = 0; i <= 96; i++) {
      const a = Math.PI * (i / 96);
      const hx = bCx - Math.cos(a) * 41.0;
      const hy = bTop + 6 + Math.sin(a) * (36 + handleSway);
      disc(hx, hy, 1.8, 1);
    }
    // Yellow handle bosses on sides
    for (const sx of [bCx - 40, bCx + 40]) {
      disc(sx, bTop + 6, 5.2, 2);
      disc(sx, bTop + 6, 3.2, 1);
    }

    // Green star sand mold resting front-right!
    const mCx = 112, mCy = 118;
    for (let dy = -15; dy <= 15; dy++)
      for (let dx = -21; dx <= 21; dx++)
        if (starTest(dx, dy * 1.6, 20.0, 8.8)) {
          pset(mCx + dx, mCy + dy + 6, 2);
          pset(mCx + dx, mCy + dy + 5, 2);
          pset(mCx + dx, mCy + dy + 4, dither(mCx + dx, mCy + dy, 10.2));
        }
    for (let dy = -15; dy <= 15; dy++)
      for (let dx = -21; dx <= 21; dx++) {
        if (!starTest(dx, dy * 1.6, 20.0, 8.8)) continue;
        if (!starTest(dx, dy * 1.6, 17.5, 7.2)) pset(mCx + dx, mCy + dy, 2);
        else pset(mCx + dx, mCy + dy, dither(mCx + dx, mCy + dy, dx < -4 && dy < 0 ? 3.5 : dx + dy > 8 ? 9.8 : 6.8));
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
return sandcastlekit_mono;
},
function(){
const bathduck_mono = (() => {
  // お風呂のアヒル玩具 12fps・36コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.085;
    const bobY = Math.round(Math.sin(u * Math.PI * 2 + 0.6) * 4.2);
    const pivX = 76, pivY = 89 + bobY;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const dput = (lx, ly, v) => pset(pivX + lx * ct - ly * st, pivY + lx * st + ly * ct, v);

    buf.fill(0);
    // Plump rubber duck body (right-facing)
    for (let ly = -17; ly <= 30; ly++) {
      for (let lx = -46; lx <= 42; lx++) {
        const d = (lx * lx) / 1860 + ((ly - 6) * (ly - 6)) / 820;
        if (d > 1.0) continue;
        if (ly >= 28 || d > 0.91) { dput(lx, ly, 2); continue; }
        let tone = (ly < -4 && lx < 24) ? 0.2 : (ly > 19 || lx > 32) ? 4.8 : 2.0;
        dput(lx, ly, dither(lx + 76, ly + 89, tone));
      }
    }
    // Upturned perky tail
    for (let i = 0; i <= 23; i++) {
      const f = i / 23;
      const rx = -31 - f * 19, ry = 4 - f * 25;
      const rad = 10.5 - f * 6.2;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++)
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++)
          if (dx * dx + dy * dy <= rad * rad)
            dput(rx + dx, ry + dy, dither(Math.round(rx + dx + 76), Math.round(ry + dy + 89), dy < -2 ? 0.2 : dy > 4 ? 4.5 : 1.8));
    }

    // Plump shiny head forward-right
    const hx = 19, hy = -25;
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const d = (dx * dx) / 748 + (dy * dy) / 690;
        if (d > 1.0) continue;
        if (d > 0.89) { dput(hx + dx, hy + dy, 2); continue; }
        let tone = (dy < -14 && dx < 12) ? 0.0 : (dy > 16 || dx > 19) ? 4.5 : 1.8;
        dput(hx + dx, hy + dy, dither(hx + dx + 76, hy + dy + 89, tone));
      }
    }
    // Glossy vinyl reflection arc on head
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 1.12 + (i / 14) * Math.PI * 0.42;
      for (let r = 16; r <= 19; r++) dput(hx + Math.cos(a) * r, hy + Math.sin(a) * r, 1);
    }

    // Wing contour + glossy highlight
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -21; dx <= 19; dx++) {
        const d = (dx * dx) / 425 + (dy * dy) / 212;
        if (d > 1.0) continue;
        if (d > 0.80 && dy > -3) dput(-6 + dx, 8 + dy, 2);
        else dput(-6 + dx, 8 + dy, (dx > -16 && dx < -8 && dy > -8 && dy < -3) ? 1 : dither(dx + 70, dy + 97, dy < -6 ? 0.4 : dy > 5 ? 4.8 : 2.0));
      }
    }

    // Orange rubber bill facing right
    for (let dx = 0; dx <= 25; dx++) {
      const yT = dx < 10 ? -4 : -2;
      const yB = dx < 19 ? 11 : 8;
      for (let dy = yT; dy <= yB; dy++) {
        const edge = dy === yT || dy === yB || dx === 25 || (dy === 4 && dx < 19);
        dput(hx + 21 + dx, hy + 4 + dy, edge ? 2 : (dx >= 10 && dx <= 16 && dy <= -1) ? 1 : dither(hx + dx, hy + dy, dy > 5 ? 7.5 : 4.2));
      }
    }

    // Big cute sparkling black eye
    for (let dy = -6; dy <= 6; dy++)
      for (let dx = -6; dx <= 6; dx++)
        if (dx * dx + dy * dy <= 34) dput(hx + 8 + dx, hy - 4 + dy, 2);
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++)
        if (dx * dx + dy * dy <= 4.2) dput(hx + 6 + dx, hy - 6 + dy, 1);

    // Jumping sky-blue water droplet arcing off back & popping!
    if (u < 0.65) {
      const k = u / 0.65;
      const dx = 50 - k * 29;
      const dy = 70 - 4 * k * (1 - k) * 42;
      if (k < 0.56) {
        disc(dx, dy, 5.2, 2);
        disc(dx, dy - 4, 3.6, 2);
        disc(dx, dy, 3.2, 1);
        pset(dx, dy - 4, 1);
      } else {
        disc(dx, dy, 2.5, 1);
        pset(dx - 4, dy - 4, 1);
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
return bathduck_mono;
},
function(){
const playtent_mono = (() => {
  // キッズティピーテント 12fps・48コマ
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
  const pole = (x0, y0, x1, y1) => {
    const steps = 46;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
      for (let d = -3; d <= 3; d++) pset(x + d, y, Math.abs(d) === 3 ? 2 : dither(Math.round(x + d), Math.round(y), d < 0 ? 3.5 : 8.5));
    }
  };
  function drawMiniStar(cx, cy, lit) {
    const rO = 5.5, rI = 2.4;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const a = Math.atan2(dy, dx) + Math.PI * 0.5;
        const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
        const t = Math.abs(sect - Math.PI / 5) / (Math.PI / 5);
        const lim = rI + (rO - rI) * t;
        const d = Math.hypot(dx, dy);
        if (d <= lim) {
          pset(cx + dx, cy + dy, (d > lim - 1.2) ? 2 : lit ? 1 : dither(cx + dx, cy + dy, 6.2));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * Math.PI * 2) * 5.2 + 3.2;
    const shineX = 34 + ((u * 100) % 92);

    buf.fill(0);
    // Crossing wooden teepee poles above peak
    pole(59, 19, 93, 50);
    pole(93, 19, 59, 50);
    pole(76, 15, 76, 48);
    pole(46, 25, 78, 48);
    // Rope wrapping
    for (let x = 67; x <= 85; x++) {
      for (let y = 34; y <= 39; y++) pset(x, y, (y === 34 || y === 39) ? 2 : dither(x, y, y === 36 ? 6.5 : 10.2));
    }

    // Main conical cream canvas play tent body
    const cx = 76, topY = 38, botY = 131;
    for (let y = topY; y <= botY; y++) {
      const f = (y - topY) / (botY - topY);
      const hw = Math.round(8.5 + f * 51.5);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const nx = (x - cx) / Math.max(1, hw);
        if (Math.abs(x - cx) >= hw - 1 || y === topY || y === botY) { pset(x, y, 2); continue; }
        if (y >= botY - 5) {
          // Scalloped hem trim
          pset(x, y, ((x >> 3) & 1) ? dither(x, y, 5.8) : dither(x, y, 9.8));
          continue;
        }
        if (Math.abs(Math.abs(nx) - 0.55) < 0.03) { pset(x, y, 2); continue; }
        let tone = nx < -0.45 ? 0.0 : nx > 0.45 ? 4.2 : nx > 0.15 ? 2.0 : 0.6;
        if (Math.abs(x - shineX) < 7.5 && nx < 0.5) tone = Math.max(0, tone - 2.0);
        pset(x, y, dither(x, y, tone));
      }
    }

    // Star patterns across cream cloth
    const stars = [[55,84],[97,80],[44,109],[107,109],[76,59],[63,67],[91,67]];
    for (const [sx, sy] of stars) drawMiniStar(sx, sy, Math.abs(sx - shineX) < 16);

    // Cozy dark triangular interior opening
    const doorTopY = 76;
    for (let y = doorTopY; y <= botY; y++) {
      const f = (y - doorTopY) / (botY - doorTopY);
      const dw = Math.round(2 + f * (20 + sway * 1.1));
      for (let x = cx - dw; x <= cx + dw; x++) {
        pset(x, y, dither(x, y, Math.abs(x - cx) < dw * 0.55 && y > doorTopY + 14 ? 12.2 : 14.2));
      }
      // Billowing left & right cloth doorway flaps!
      for (let k = 0; k <= 7; k++) {
        const edge = k === 0 || k === 7;
        pset(cx - dw - k, y, edge ? 2 : dither(cx - dw - k, y, k < 3 ? 0.0 : 2.5));
        pset(cx + dw + k, y, edge ? 2 : dither(cx + dw + k, y, k < 3 ? 2.5 : 0.5));
      }
    }
    // Cute ribbon tie-backs
    for (const side of [-1, 1]) {
      const rx = cx + side * 21;
      for (let dy = -2; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++)
          pset(rx + dx, 105 + dy, (Math.abs(dx) === 3 || dy === -2 || dy === 3) ? 2 : dither(rx + dx, 105 + dy, 8.8));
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
return playtent_mono;
},
function(){
const diecastcar_mono = (() => {
  // ダイキャストミニカー 12fps・24コマ
  const S = 156, N = 24;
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
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };

  function drawWheel(cx, cy, phase) {
    const r = 15.2;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > 9.8) pset(cx + dx, cy + dy, (dy < -4 && dx < 4) ? dither(cx + dx, cy + dy, 10.5) : 2);
        else if (d > 8.2) pset(cx + dx, cy + dy, 1);
        else if (d > 3.0) {
          const a = Math.atan2(dy, dx) + phase;
          pset(cx + dx, cy + dy, Math.cos(a * 4) > 0.25 ? 1 : 2);
        } else {
          pset(cx + dx, cy + dy, d < 1.8 ? 1 : 2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 6;
    const by = Math.round(Math.sin(u * Math.PI * 4) * 2.8);
    const sheenX = 42 + Math.round((Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 68);

    buf.fill(0);
    // Undercarriage shadow bar
    rect(21, 94 + by, 133, 100 + by, 2);

    // Candy-red streamlined diecast sports coupe body!
    for (let x = 17; x <= 137; x++) {
      let yTop;
      if (x < 30) yTop = 72 + Math.round((30 - x) * 0.5);
      else if (x < 51) yTop = 57 + Math.round((51 - x) * 0.7);
      else if (x < 82) yTop = 55;
      else if (x < 101) yTop = 55 + Math.round((x - 82) * 0.9);
      else if (x < 128) yTop = 72 + Math.round((x - 101) * 0.25);
      else yTop = 79 + Math.round((x - 128) * 0.9);
      const yBot = 95;
      for (let y = yTop + by; y <= yBot + by; y++) {
        if (y <= yTop + by + 1 || y >= yBot + by - 1 || x <= 18 || x >= 136) { pset(x, y, 2); continue; }
        let v;
        if (y <= yTop + by + 5 && ((x >= 55 && x <= 80) || (x >= 108 && x <= 123))) {
          v = 1; // crisp white racing roof/hood stripes!
        } else if (Math.abs(x - sheenX) <= 4 && y <= yTop + by + 6) {
          v = 1; // sweeping metallic sheen!
        } else if (y === 82 + by && x >= 42 && x <= 110) {
          v = 1; // side character crease highlight
        } else if (y === 83 + by && x >= 42 && x <= 110) {
          v = 2;
        } else {
          let tone = y <= yTop + by + 4 ? 4.2 : y >= yBot + by - 7 ? 11.8 : 8.5;
          v = dither(x, y, tone);
        }
        // Tinted cabin side glass!
        if (x >= 44 && x <= 95 && y >= 59 + by && y <= 73 + by) {
          const leftSlope = x < 57 ? (57 - x) * 0.85 : 0;
          const rightSlope = x > 80 ? (x - 80) * 0.95 : 0;
          if (y >= 59 + by + leftSlope * 0.7 + rightSlope * 0.7) {
            if (x === 44 || x === 95 || y === 73 + by || (x >= 69 && x <= 72)) v = 2;
            else {
              const streak = (x - 44) + (y - (59 + by)) * 1.4;
              v = (streak > 14 && streak < 21) || (streak > 28 && streak < 31) ? 1 : dither(x, y, 11.8);
            }
          }
        }
        pset(x, y, v);
      }
    }
    // Door handle
    rect(65, 78 + by, 72, 80 + by, 1);
    // Chrome bumpers
    rect(14, 90 + by, 23, 94 + by, 2); rect(16, 91 + by, 21, 92 + by, 1);
    rect(130, 90 + by, 139, 94 + by, 2); rect(132, 91 + by, 137, 92 + by, 1);
    // Headlight & taillight lenses
    rect(131, 82 + by, 136, 86 + by, 1);
    rect(17, 79 + by, 22, 83 + by, 1);

    // Wheel arches + spinning silver alloy wheels!
    for (const wx of [42, 110]) {
      for (let dy = -17; dy <= 0; dy++)
        for (let dx = -17; dx <= 17; dx++)
          if (dx * dx + dy * dy <= 295) pset(wx + dx, 95 + by + dy, 2);
    }
    drawWheel(42, 97, spin);
    drawWheel(110, 97, spin);

    // Speed glint ticks trailing behind
    if (t % 2 === 0) {
      rect(8, 76 + by, 14, 77 + by, 1);
      rect(10, 86 + by, 15, 87 + by, 1);
    } else {
      rect(10, 70 + by, 15, 71 + by, 1);
      rect(8, 82 + by, 13, 83 + by, 1);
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
return diecastcar_mono;
},
function(){
const coinpusher_mono = (() => {
  // メダルプッシャー機 12fps・48コマ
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
  const rectB = (x0, y0, x1, y1, tone) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        pset(x, y, (x === x0 || x === x1 || y === y0 || y === y1) ? 2 : dither(x, y, tone));
  };
  const coin = (cx, cy, tilt = 0) => {
    const rx = 6.8, ry = 3.6;
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -7; dx <= 7; dx++) {
        const d = (dx * dx) / (rx * rx) + ((dy - tilt * dx * 0.25) ** 2) / (ry * ry);
        if (d <= 1.0) pset(cx + dx, cy + dy + 2, 2);
      }
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -7; dx <= 7; dx++) {
        const d = (dx * dx) / (rx * rx) + ((dy - tilt * dx * 0.25) ** 2) / (ry * ry);
        if (d <= 1.0) pset(cx + dx, cy + dy, d > 0.72 ? 2 : dy < -0.5 ? 1 : dither(Math.round(cx + dx), Math.round(cy + dy), 3.0));
      }
  };

  // Pre-build static arcade cabinet shell + side depth + tray
  buf.fill(0);
  // 3/4 right side wall
  for (let y = 25; y <= 133; y++) {
    const sh = y > 93 ? 4 : 0;
    for (let x = 116; x <= 127 + sh; x++) {
      pset(x, y, (x === 127 + sh || y === 25 || y === 133) ? 2 : dither(x, y, 12.2));
    }
  }
  // Ornate curved marquee crown header
  rectB(27, 21, 118, 44, 10.2);
  rect(29, 23, 116, 25, 1);
  rectB(27, 40, 118, 45, 2.2);

  // Lower cabinet base + gold payout slot
  rectB(27, 105, 118, 133, 10.2);
  rectB(29, 105, 116, 109, 2.2);
  rect(44, 114, 101, 127, 2);
  rectB(46, 116, 99, 125, 12.8);
  coin(61, 122); coin(74, 122); coin(87, 122);

  // Gold frame trim around glass bay
  rectB(27, 45, 118, 106, 3.0);
  rect(31, 49, 34, 49, 1);
  // Corner gold rivets
  for (const [rx, ry] of [[31,49],[114,49],[31,101],[114,101]]) {
    rect(rx - 1, ry - 1, rx + 1, ry + 1, 2); pset(rx, ry, 1);
  }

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
    const push = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    const shelfY = 82 + Math.round(push * 11.5);
    const tipAmt = push > 0.65 ? (push - 0.65) / 0.35 : 0;
    const mLight = Math.floor(u * 6);

    buf.set(base);
    // Chasing marquee bulbs (no text!)
    for (let i = 0; i < 6; i++) {
      const bx = 38 + i * 12;
      const lit = (i % 6) === mLight || ((i + 3) % 6) === mLight;
      rect(bx, 28, bx + 7, 35, 2);
      rect(bx + 1, 29, bx + 6, 34, lit ? 1 : dither(bx, 30, 8.8));
    }

    // Main dark recessed glass display bay
    for (let y = 47; y <= 104; y++) {
      for (let x = 35; x <= 110; x++) {
        if (y === 47 || x === 35 || x === 110) pset(x, y, 2);
        else {
          const diam = ((x + y) % 16 === 0) || ((x - y + 80) % 16 === 0);
          pset(x, y, diam && y < 74 ? dither(x, y, 9.5) : dither(x, y, y < 72 ? 12.2 : 14.0));
        }
      }
    }

    // Sliding silver metal pusher table!
    rectB(35, shelfY - 8, 110, shelfY, 4.2);
    rect(37, shelfY - 6, 108, shelfY - 5, 1);
    rectB(35, shelfY, 110, shelfY + 6, 9.5);
    // Coins riding on moving pusher shelf
    coin(50, shelfY - 6);
    coin(67, shelfY - 6);
    coin(84, shelfY - 6);
    coin(97, shelfY - 6);

    // Stationary lower coin bed edge
    rectB(35, 95, 110, 104, 5.2);
    rect(37, 96, 108, 97, 1);
    const wobble = (t % 12) < 3 ? 2 : 0;
    coin(46, 97); coin(61, 97); coin(76, 97 - (tipAmt > 0 ? 0 : wobble)); coin(93, 97); coin(103, 99);

    // Hero gold coin tipping over front lip!
    const tcY = 99 + Math.round(tipAmt * 10.5);
    coin(76, tcY, tipAmt * 2.2);
    if (tipAmt > 0.4) { pset(76, tcY - 7, 1); pset(82, tcY - 5, 1); }

    // Slanted glass reflection streaks
    for (let i = 0; i < 25; i++) {
      pset(42 + i, 50 + i, 1);
      pset(43 + i, 50 + i, 1);
      if (i < 18) pset(47 + i, 50 + i, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coinpusher_mono;
},
function(){
const whackamole_mono = (() => {
  // もぐらたたき台 12fps・48コマ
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
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };
  const rectB = (x0, y0, x1, y1, tone) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        pset(x, y, (x === x0 || x === x1 || y === y0 || y === y1) ? 2 : dither(x, y, tone));
  };

  function drawMole(cx, holeY, pop) {
    const h = Math.round(pop * 29);
    if (h <= 2) return;
    const topY = holeY - h;
    for (let y = topY; y <= holeY + 2; y++) {
      const f = (y - topY) / 29;
      const hw = y < topY + 9 ? Math.round(9.5 * Math.sqrt(Math.max(0.15, f * 3))) : 10.5;
      for (let dx = -hw; dx <= hw; dx++) {
        const edge = Math.abs(dx) >= hw - 1.5 || y <= topY + 1;
        pset(cx + dx, y, edge ? 2 : dither(cx + dx, y, dx < -4 ? 4.5 : dx > 5 ? 11.8 : 8.5));
      }
    }
    if (h >= 14) {
      // Cute dark eyes + pink snout + white buck teeth!
      rect(cx - 5, topY + 8, cx - 3, topY + 10, 2); pset(cx - 5, topY + 8, 1);
      rect(cx + 3, topY + 8, cx + 5, topY + 10, 2); pset(cx + 3, topY + 8, 1);
      rectB(cx - 3, topY + 13, cx + 3, topY + 16, 2.5);
    }
    if (h >= 21) {
      rect(cx - 3, topY + 17, cx - 1, topY + 19, 1);
      rect(cx + 1, topY + 17, cx + 3, topY + 19, 1);
    }
  }

  function drawHole(cx, cy, pop) {
    for (let dy = -6; dy <= 6; dy++)
      for (let dx = -13; dx <= 13; dx++)
        if ((dx * dx) / 169 + (dy * dy) / 36 <= 1.0) pset(cx + dx, cy + dy, 2);
    drawMole(cx, cy, pop);
    // Front curved green rim lip masking bottom of mole cleanly!
    for (let dx = -13; dx <= 13; dx++) {
      const lipY = Math.round(cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / 169)) * 5.8);
      pset(cx + dx, lipY, 2);
      pset(cx + dx, lipY + 1, 1);
      pset(cx + dx, lipY + 2, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let popL = 0, popR = 0;
    if (u < 0.45) popL = Math.sin((u / 0.45) * Math.PI);
    if (u >= 0.48 && u < 0.94) popR = Math.sin(((u - 0.48) / 0.46) * Math.PI);

    buf.fill(0);
    // Rear red arcade headboard panel
    rectB(30, 32, 125, 68, 8.8);
    rect(32, 34, 123, 37, 1);
    rectB(32, 40, 123, 47, 2.2);
    for (const lx of [46, 76, 106]) {
      const lit = (lx === 46 && popL > 0.3) || (lx === 106 && popR > 0.3) || (lx === 76 && (t % 12) < 6);
      rect(lx - 5, 49, lx + 5, 58, 2);
      rect(lx - 3, 51, lx + 3, 56, lit ? 1 : dither(lx, 53, 8.0));
    }

    // Main red arcade box body base
    rectB(23, 97, 131, 133, 8.8);
    rectB(25, 99, 32, 131, 5.2);
    rectB(122, 99, 129, 131, 11.8);
    rectB(23, 95, 131, 102, 2.2);
    rectB(34, 112, 120, 119, 2.5);
    rectB(70, 108, 85, 123, 12.2);
    rectB(74, 112, 79, 119, 8.5);

    // Angled lush green turf playfield deck (3/4 trapezoid)
    for (let y = 63; y <= 97; y++) {
      const f = (y - 63) / 34;
      const xL = Math.round(30 - f * 8.5);
      const xR = Math.round(125 + f * 8.5);
      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR || y === 63 || y === 97) { pset(x, y, 2); continue; }
        let tone = 5.2;
        if (y <= 67 || x <= xL + 4) tone = 2.8;
        else if (y >= 93 || x >= xR - 4) tone = 8.2;
        else if (((x + y) & 7) < 2) tone = 3.5;
        pset(x, y, dither(x, y, tone));
      }
    }

    // 5 dark oval holes (2 back row, 3 front row)
    drawHole(57, 72, popL);
    drawHole(97, 72, 0);
    drawHole(44, 87, 0);
    drawHole(76, 87, 0);
    drawHole(108, 87, popR);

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
return whackamole_mono;
},
function(){
const racingcabinet_mono = (() => {
  // レースゲーム筐体 12fps・24コマ
  const S = 156, N = 24;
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
  const rectB = (x0, y0, x1, y1, tone) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        pset(x, y, (x === x0 || x === x1 || y === y0 || y === y1) ? 2 : dither(x, y, tone));
  };

  // Pre-build static racing arcade cabinet shell + red bucket seat!
  buf.fill(0);
  // Base platform
  rectB(25, 114, 131, 131, 12.2);
  rect(27, 115, 129, 117, 1);
  rectB(38, 120, 118, 124, 9.5);

  // Front large monitor cabinet body (right half)
  rectB(63, 30, 131, 116, 8.2);
  rect(65, 32, 129, 34, 1);
  rectB(122, 32, 129, 114, 11.2);
  // Curved marquee crown header
  rectB(61, 21, 133, 32, 8.5);
  rectB(67, 24, 127, 29, 1.5);
  rect(72, 25, 89, 27, 1);

  // Dark hooded monitor bezel framing screen
  rect(65, 38, 123, 82, 2);
  rect(67, 40, 121, 80, 1);

  // Molded black steering console dashboard
  rectB(53, 78, 95, 114, 12.2);
  rect(55, 79, 92, 81, 1);
  // Shifter knob
  rectB(76, 93, 87, 98, 7.5);
  rect(79, 91, 83, 93, 1);

  // Molded RED bucket seat (left side)!
  for (let y = 61; y <= 116; y++) {
    const back = y < 101 ? Math.round((101 - y) * 0.25) : 0;
    const x0 = 23 - back, x1 = 38 - back;
    for (let x = x0; x <= x1; x++) {
      pset(x, y, (x === x0 || x === x1 || y === 61 || y === 116) ? 2 : dither(x, y, y < 67 ? 4.5 : y > 107 ? 11.5 : 8.2));
    }
  }
  rectB(30, 99, 57, 114, 8.2);
  rect(32, 101, 55, 103, 1);
  // Side bolster wing accent
  rect(35, 72, 37, 110, 2);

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
    const steerAng = Math.sin(u * Math.PI * 2) * 0.55;
    const roadScroll = (t % 6) / 6;

    buf.set(base);
    // Animated racing game screen!
    const sx0 = 69, sy0 = 42, sx1 = 119, sy1 = 78;
    const horizonY = 57;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (y < horizonY) {
          // Crisp sky + drifting cloud pixels!
          const cx = (x + Math.floor(u * 50)) % 50;
          const isCloud = (y >= 46 && y <= 50) && cx >= 8 && cx <= 20;
          pset(x, y, isCloud ? 1 : dither(x, y, y < 49 ? 3.5 : 1.5));
        } else if (y <= horizonY + 2) {
          pset(x, y, dither(x, y, (x % 14 < 8) ? 8.2 : 5.2));
        } else {
          // Rushing perspective highway with scrolling lane stripes!
          const d = (y - horizonY) / (sy1 - horizonY);
          const roadHalf = 4.2 + d * 22.0;
          const roadCx = 94.0 + Math.sin(u * Math.PI * 2) * (1 - d) * 5.2;
          const dx = Math.abs(x - roadCx);
          if (dx > roadHalf + 3.0) {
            pset(x, y, ((Math.floor(d * 6 - roadScroll * 2) & 1) === 0) ? dither(x, y, 7.8) : dither(x, y, 4.5));
          } else if (dx > roadHalf - 0.6) {
            pset(x, y, ((Math.floor(d * 6 - roadScroll * 2) & 1) === 0) ? 2 : 1);
          } else if (dx < 1.5 && ((d * 5 - roadScroll) % 1 + 1) % 1 < 0.55) {
            pset(x, y, 1);
          } else {
            pset(x, y, dither(x, y, 11.8));
          }
        }
      }
    }
    // Screen glass shine
    rect(72, 44, 75, 45, 1);

    // Turning black steering wheel with rotating spokes!
    const wx = 61, wy = 84;
    const cs = Math.cos(steerAng), ss = Math.sin(steerAng);
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const rx = wx + Math.cos(ang) * 11.0, ry = wy + Math.sin(ang) * 12.6;
      for (let oy = -2; oy <= 2; oy++)
        for (let ox = -2; ox <= 2; ox++)
          if (ox * ox + oy * oy <= 4.5) pset(rx + ox, ry + oy, 2);
      if (ang < 0 && ang > -Math.PI) pset(rx, ry - 1, 1);
    }
    for (let k = -9; k <= 9; k++) {
      pset(wx + k * cs, wy + k * ss, 1);
      pset(wx + k * cs, wy + k * ss + 1, 1);
    }
    for (let k = 0; k <= 9; k++) {
      pset(wx - k * ss, wy + k * cs, 1);
    }
    rect(wx - 2, wy - 2, wx + 2, wy + 2, 2); pset(wx, wy, 1);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return racingcabinet_mono;
},
function(){
const rhythmcabinet_mono = (() => {
  // 音楽ゲーム筐体 12fps・36コマ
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
  const rectB = (x0, y0, x1, y1, tone) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        pset(x, y, (x === x0 || x === x1 || y === y0 || y === y1) ? 2 : dither(x, y, tone));
  };

  const notes = [
    [0,0.00],[1,0.20],[2,0.40],[3,0.60],[4,0.80],
    [0,0.55],[2,0.05],[4,0.30],[1,0.72],[3,0.15]
  ];

  // Pre-build static sleek upright arcade rhythm cabinet
  buf.fill(0);
  rectB(40, 21, 114, 135, 11.8);
  rect(42, 23, 112, 25, 1);
  rectB(53, 103, 101, 129, 13.8);
  rect(55, 105, 99, 106, 1);
  // Top speaker woofers
  for (const sx of [46, 99]) {
    rect(sx, 25, sx + 9, 34, 2);
    rect(sx + 2, 27, sx + 7, 32, dither(sx, 28, 7));
    rect(sx + 4, 29, sx + 5, 30, 1);
  }
  // Top decorative neon light bar
  rectB(59, 25, 76, 32, 2.0);
  rectB(78, 25, 95, 32, 4.5);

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
    const active = [0, 0, 0, 0, 0];

    buf.set(base);
    // Glowing neon tube trim along LEFT & RIGHT edges (pulsing!)
    const leftBright = (t % 6) < 3;
    rect(35, 23, 42, 131, 2);
    rect(37, 25, 40, 129, leftBright ? 1 : dither(38, 40, 5.5));
    rect(112, 23, 119, 131, 2);
    rect(114, 25, 117, 129, !leftBright ? 1 : dither(115, 40, 5.5));

    // Recessed vertical 5-lane rhythm screen
    rect(48, 38, 106, 85, 2);
    const laneW = 11;
    for (let l = 0; l < 5; l++) {
      const lx = 50 + l * laneW;
      rect(lx, 40, lx + 8, 82, dither(lx, 50, 13.5));
      for (let y = 40; y <= 82; y++)
        for (let x = lx; x <= lx + 8; x++) pset(x, y, dither(x, y, 13.2));
      if (l < 4) rect(lx + 9, 40, lx + 10, 82, 2);
    }
    // Bright judge hit line
    rect(50, 76, 103, 79, 1);
    rect(50, 77, 103, 77, 2);

    // Falling glowing note bars!
    for (const [lane, off] of notes) {
      const prog = (u + off) % 1;
      const ny = Math.round(40 + prog * 40);
      const lx = 50 + lane * laneW;
      if (ny >= 40 && ny <= 79) {
        rect(lx, ny, lx + 8, Math.min(80, ny + 5), 2);
        rect(lx + 1, ny + 1, lx + 7, Math.min(79, ny + 4), 1);
      }
      if (prog > 0.78 && prog < 0.96) active[lane] = 1;
    }

    // Angled front control deck with 5 glowing rhythm keys!
    rectB(34, 86, 120, 103, 9.2);
    rect(36, 87, 118, 89, 1);
    for (let l = 0; l < 5; l++) {
      const kx = 42 + l * 15;
      const lit = active[l] === 1;
      rect(kx, 90, kx + 12, 99, 2);
      rect(kx + 2, 92, kx + 10, 97, lit ? 1 : dither(kx, 93, 8.5));
      if (lit) {
        rect(kx + 4, 86, kx + 8, 88, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rhythmcabinet_mono;
},
function(){
const dancepad_mono = (() => {
  // ダンスゲームマット 12fps・32コマ
  const S = 156, N = 32;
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
    const beat = Math.floor(t / 8); // 0=Up, 1=Right, 2=Down, 3=Left

    buf.fill(0);
    const yT = 42, yB = 114;
    const halfW = (v) => 41.0 + v * 19.0;

    // Raised thick side skirt rim underneath mat
    for (let y = yB; y <= yB + 9; y++) {
      for (let x = 17; x <= 137; x++) {
        pset(x, y, (y >= yB + 8 || x === 17 || x === 137) ? 2 : dither(x, y, x < 38 ? 8.5 : 11.8));
      }
    }

    // 3x3 dance pad tile grid mapped into oblique perspective!
    for (let y = yT; y <= yB; y++) {
      const v = (y - yT) / (yB - yT);
      const hw = halfW(v);
      const xL = Math.round(77.5 - hw), xR = Math.round(77.5 + hw);
      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR || y === yT || y === yB) { pset(x, y, 2); continue; }
        const u = (x - (77.5 - hw)) / (2 * hw);
        const col = u < 0.333 ? 0 : u < 0.666 ? 1 : 2;
        const row = v < 0.333 ? 0 : v < 0.666 ? 1 : 2;
        const lu = (u * 3) % 1;
        const lv = (v * 3) % 1;
        const edge = lu < 0.07 || lu > 0.93 || lv < 0.07 || lv > 0.93;
        let val;
        if (edge) {
          val = 2; // dark recessed grout groove!
        } else if (col === 1 && row === 0) {
          const lit = beat === 0;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dy >= -0.30 && dy <= -0.02 && Math.abs(dx) <= (dy + 0.32) * 1.1) ||
                        (dy > -0.02 && dy <= 0.28 && Math.abs(dx) <= 0.14);
          val = inArr ? (lit ? 2 : 1) : dither(x, y, lit ? 0.0 : 9.8);
        } else if (col === 0 && row === 1) {
          const lit = beat === 3;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dx >= -0.30 && dx <= -0.02 && Math.abs(dy) <= (dx + 0.32) * 1.1) ||
                        (dx > -0.02 && dx <= 0.28 && Math.abs(dy) <= 0.14);
          val = inArr ? (lit ? 2 : 1) : dither(x, y, lit ? 0.0 : 8.2);
        } else if (col === 1 && row === 2) {
          const lit = beat === 2;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dy <= 0.30 && dy >= 0.02 && Math.abs(dx) <= (0.32 - dy) * 1.1) ||
                        (dy < 0.02 && dy >= -0.28 && Math.abs(dx) <= 0.14);
          val = inArr ? (lit ? 2 : 1) : dither(x, y, lit ? 0.0 : 6.2);
        } else if (col === 2 && row === 1) {
          const lit = beat === 1;
          const dx = lu - 0.5, dy = lv - 0.5;
          const inArr = (dx <= 0.30 && dx >= 0.02 && Math.abs(dy) <= (0.32 - dx) * 1.1) ||
                        (dx < 0.02 && dx >= -0.28 && Math.abs(dy) <= 0.14);
          val = inArr ? (lit ? 2 : 1) : dither(x, y, lit ? 0.0 : 9.0);
        } else if (col === 1 && row === 1) {
          const d = Math.abs(lu - 0.5) + Math.abs(lv - 0.5);
          val = d < 0.26 ? 1 : d < 0.36 ? 2 : dither(x, y, 6.2);
        } else {
          // Corner brushed steel tread tiles with tiny rivets
          const rivet = (Math.abs(lu - 0.22) < 0.08 || Math.abs(lu - 0.78) < 0.08) &&
                        (Math.abs(lv - 0.22) < 0.08 || Math.abs(lv - 0.78) < 0.08);
          val = rivet ? 2 : dither(x, y, (lv < 0.18 || lu < 0.18) ? 1.5 : (lv > 0.82 || lu > 0.82) ? 7.2 : 4.2);
        }
        pset(x, y, val);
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
return dancepad_mono;
}
]);
