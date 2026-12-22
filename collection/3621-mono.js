window.pixelBatch("3621-mono",[
function(){
const toyteaset_mono = (() => {
  // おままごとティーセット 12fps・48コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const potTilt = Math.sin(u * Math.PI * 2) * 0.095 + 0.03;
    const lidBob = Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 3.0);
    const sheenShift = Math.sin(u * Math.PI * 2) * 9.5;

    buf.fill(0);
    // Oval glossy white plastic serving tray
    const tCx = 77.5, tCy = 101.0;
    for (let y = 69; y <= 137; y++) {
      for (let x = 13; x <= 143; x++) {
        const dBot = ((x - tCx) * (x - tCx)) / (63 * 63) + ((y - (tCy + 5.5)) * (y - (tCy + 5.5))) / (29.5 * 29.5);
        const dTop = ((x - tCx) * (x - tCx)) / (63 * 63) + ((y - tCy) * (y - tCy)) / (29.5 * 29.5);
        if (dBot <= 1.0 && dTop > 0.90 && y > tCy - 4) {
          pset(x, y, dBot > 0.94 ? 2 : dither(x, y, x > tCx + 24 ? 7.5 : 4.2));
        } else if (dTop <= 1.0) {
          if (dTop > 0.94) pset(x, y, 2);
          else if (dTop > 0.82) pset(x, y, dither(x, y, (y < tCy || x < tCx - 24) ? 0 : 4.5));
          else if (dTop > 0.74) pset(x, y, dither(x, y, 2.5));
          else pset(x, y, 1);
        }
      }
    }

    // Soft cast shadow ovals under teapot & 2 cups
    for (const [sx, sy, srx, sry] of [[57,99,23,10.5],[97,112,15,6.8],[118,99,14,6.4]]) {
      for (let y = Math.round(sy - sry); y <= Math.round(sy + sry); y++)
        for (let x = Math.round(sx - srx); x <= Math.round(sx + srx); x++)
          if (((x - sx) * (x - sx)) / (srx * srx) + ((y - sy) * (y - sy)) / (sry * sry) <= 1.0)
            pset(x, y, dither(x, y, 5.2));
    }

    // Pastel pink teapot tilting forward gently
    const pCx = 57, pCy = 74;
    const ct = Math.cos(potTilt), st = Math.sin(potTilt);
    const pput = (lx, ly, v) => pset(pCx + lx * ct - ly * st, pCy + lx * st + ly * ct, v);

    // Handle loop left
    for (let i = 0; i <= 44; i++) {
      const a = -Math.PI * 0.65 + (i / 44) * Math.PI * 1.3;
      const hx = -23 - Math.cos(a) * 13.8;
      const hy = -2 + Math.sin(a) * 17.5;
      for (let oy = -3; oy <= 3; oy++)
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= 3.3) pput(hx + ox, hy + oy, d > 2.0 ? 2 : dither(Math.round(hx + ox), Math.round(hy + oy), oy < -0.5 ? 1.5 : 5.2));
        }
    }
    // Curved pouring spout right
    for (let i = 0; i <= 22; i++) {
      const f = i / 22;
      const spx = 19 + f * 20, spy = 6 - f * 22;
      const rad = 7.0 - f * 3.0;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++)
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= rad) pput(spx + ox, spy + oy, d > rad - 1.5 ? 2 : dither(Math.round(spx + ox), Math.round(spy + oy), oy < -1 ? 1.0 : 5.5));
        }
    }
    // Round plump teapot body
    for (let ly = -24; ly <= 25; ly++) {
      for (let lx = -25; lx <= 25; lx++) {
        const d = (lx * lx) / 625 + (ly * ly) / 576;
        if (d > 1.0) continue;
        if (d > 0.89) { pput(lx, ly, 2); continue; }
        let tone = (lx < -8 && ly < -4) ? 1.5 : (lx > 11 || ly > 15) ? 7.2 : 4.2;
        if (lx >= -13 && lx <= -6 && ly >= -13 && ly <= -4) tone = 0.0;
        pput(lx, ly, dither(Math.round(pCx + lx), Math.round(pCy + ly), tone));
      }
    }
    // Flower decal on teapot belly
    for (const [fx, fy] of [[0,-5],[0,3],[-4,-1],[4,-1]]) {
      for (let oy = -2; oy <= 2; oy++)
        for (let ox = -2; ox <= 2; ox++)
          if (ox * ox + oy * oy <= 4.2) pput(fx + ox, fy + 2 + oy, (ox * ox + oy * oy > 2.2) ? 2 : 1);
    }
    for (let oy = -2; oy <= 2; oy++)
      for (let ox = -2; ox <= 2; ox++)
        if (ox * ox + oy * oy <= 4.0) pput(ox, 1 + oy, dither(ox, oy, 6.5));
    // Rattling domed teapot lid & round yellow knob
    for (let ly = -34; ly <= -19; ly++) {
      const hw = Math.round(Math.sqrt(Math.max(0, 1 - ((ly + 19) * (ly + 19)) / 235)) * 18.0);
      for (let lx = -hw; lx <= hw; lx++) {
        const edge = ly === -19 || Math.abs(lx) >= hw - 1 || ly <= -33;
        pput(lx, ly - lidBob, edge ? 2 : dither(Math.round(pCx + lx), Math.round(pCy + ly), lx < -4 ? 0.5 : lx > 8 ? 6.5 : 3.2));
      }
    }
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) pput(dx, -36 - lidBob + dy, d > 3.5 ? 2 : 1);
      }

    // Two matching pink plastic cups + saucers + moving sheen
    const drawCup = (cx, cy, phase) => {
      // Saucer
      for (let dy = -6; dy <= 6; dy++)
        for (let dx = -17; dx <= 17; dx++) {
          const d = (dx * dx) / 289 + (dy * dy) / 36;
          if (d <= 1.0) pset(cx + dx, cy + 11 + dy, d > 0.80 ? 2 : dither(cx + dx, cy + dy, dy > 2 ? 3.5 : 0.0));
        }
      // Side handle ring
      for (let a = 0; a < 22; a++) {
        const ang = -1.2 + (a / 21) * 2.4;
        const hx = cx + 11 + Math.cos(ang) * 6.8;
        const hy = cy + Math.sin(ang) * 6.4;
        disc(hx, hy, 2.2, 2);
        pset(hx, hy, 1);
      }
      // Cup body
      const glintX = cx - 2 + Math.round(sheenShift * 0.8 * phase);
      for (let dy = -9; dy <= 9; dy++) {
        const hw = Math.round(12.8 - Math.max(0, dy) * 0.35);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dx) >= hw - 1 || dy === 9) { pset(cx + dx, cy + dy, 2); continue; }
          if (Math.abs((cx + dx) - glintX) <= 2 && dy >= -5 && dy <= 5) pset(cx + dx, cy + dy, 1);
          else pset(cx + dx, cy + dy, dither(cx + dx, cy + dy, dx < -4 ? 1.5 : dx > 6 || dy > 5 ? 7.2 : 4.2));
        }
      }
      // Rim + inner dark shadow
      for (let dy = -3; dy <= 2; dy++) {
        const hw = Math.round(12.8 * Math.sqrt(Math.max(0, 1 - (dy / 3.5) ** 2)));
        for (let dx = -hw; dx <= hw; dx++) {
          pset(cx + dx, cy - 10 + dy, (Math.abs(dx) >= hw - 1 || dy === -3 || dy === 2) ? 2 : dy >= 0 ? dither(cx + dx, cy + dy, 6.8) : 1);
        }
      }
      // Tiny flower dot on cup front
      disc(cx, cy + 2, 1.8, 1);
    };
    drawCup(116, 89, -1);
    drawCup(95, 102, 1);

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
return toyteaset_mono;
},
function(){
const pulltoypuppy_mono = (() => {
  // ひも引き木製イヌ 12fps・24コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  function drawWheel(cx, cy, phase, far = false) {
    const r = 13.0;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 1.7) { pset(cx + dx, cy + dy, 2); continue; }
        if (d > r - 4.2) {
          let tone = far ? 11.5 : (dy < -4 && dx < 4 ? 5.2 : dy > 5 ? 11.5 : 8.5);
          pset(cx + dx, cy + dy, dither(cx + dx, cy + dy, tone));
        } else if (d > r - 5.5) {
          pset(cx + dx, cy + dy, 2);
        } else if (d > 3.6) {
          const a = Math.atan2(dy, dx) + phase;
          pset(cx + dx, cy + dy, Math.cos(a * 3) > 0.30 ? 1 : 2);
        } else {
          pset(cx + dx, cy + dy, d < 2.0 ? 1 : 2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 4;
    const bobY = Math.round(Math.sin(u * Math.PI * 4) * 2.4);
    const earFlap = Math.sin(u * Math.PI * 4) * 0.42;
    const tailFlap = Math.sin(u * Math.PI * 4 + 0.8) * 0.45;

    buf.fill(0);
    // Wavy pull string extending forward right to pull bead
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const sx = 105 + f * 31;
      const sy = 95 + bobY + Math.sin(f * Math.PI * 2 + u * Math.PI * 4) * 3.5;
      pset(sx, sy - 1, 2); pset(sx, sy, 1); pset(sx, sy + 1, 1); pset(sx, sy + 2, 2);
    }
    disc(137, 95 + bobY, 5.2, 2);
    disc(137, 95 + bobY, 3.0, dither(137, 95, 7.5));
    pset(136, 94 + bobY, 1);

    // Far-side wheels
    drawWheel(46, 114, spin, true);
    drawWheel(90, 114, spin, true);

    // Hinged upright wooden tail flapping!
    const tPx = 31, tPy = 82 + bobY;
    const ct = Math.cos(tailFlap), st = Math.sin(tailFlap);
    for (let i = 0; i <= 22; i++) {
      const lx = -i * 0.55, ly = -i * 0.9;
      for (let r = -4.5; r <= 4.5; r++) {
        const x = tPx + (lx + r * 0.7) * ct - ly * st;
        const y = tPy + (lx + r * 0.7) * st + ly * ct;
        pset(x, y, Math.abs(r) > 3.1 ? 2 : dither(Math.round(x), Math.round(y), r < 0 ? 6.5 : 10.2));
      }
    }
    disc(tPx, tPy, 4.2, 2); disc(tPx, tPy, 2.2, 1);

    // Light natural wooden puppy body with grain lines
    for (let y = 78 + bobY; y <= 106 + bobY; y++) {
      for (let x = 31; x <= 101; x++) {
        const corner = Math.min(x - 31, 101 - x) + Math.min(y - (78 + bobY), (106 + bobY) - y);
        if (corner < 6) continue;
        if (corner <= 7 || x <= 32 || x >= 100 || y <= 79 + bobY || y >= 105 + bobY) {
          pset(x, y, 2); continue;
        }
        let tone = y <= 83 + bobY ? 0.8 : y >= 100 + bobY ? 7.2 : 3.5;
        if (((y - bobY) === 90 && x > 44 && x < 88) || ((y - bobY) === 95 && x > 38 && x < 74)) tone = 1.2;
        pset(x, y, dither(x, y, tone));
      }
    }
    // Red collar stripe around neck joint
    rect(78, 76 + bobY, 93, 83 + bobY, 2);
    for (let y = 78 + bobY; y <= 81 + bobY; y++)
      for (let x = 80; x <= 91; x++) pset(x, y, dither(x, y, y === 78 + bobY ? 4.5 : 9.2));

    // Wooden head & snout facing right
    for (let dy = -23; dy <= 21; dy++) {
      for (let dx = -19; dx <= 32; dx++) {
        const inHead = (dx * dx) / 390 + (dy * dy) / 520 <= 1.0;
        const inSnout = dx >= 8 && dx <= 32 && dy >= -4 && dy <= 15 && ((dx - 13) * (dx - 13)) / 410 + ((dy - 4) * (dy - 4)) / 105 <= 1.0;
        if (!inHead && !inSnout) continue;
        let tone = (dy < -14 && dx < 8) ? 0.5 : (dy < -4 && dx < 16) ? 2.5 : (dy > 12 || (inSnout && dy > 10)) ? 7.0 : 3.8;
        pset(86 + dx, 57 + bobY + dy, dither(86 + dx, 57 + dy, tone));
      }
    }
    // Red nose, bead eye & smile line
    disc(116, 57 + bobY, 6.2, 2);
    disc(116, 57 + bobY, 4.0, dither(116, 57, 8.2));
    pset(114, 55 + bobY, 1); pset(115, 55 + bobY, 1);
    disc(97, 49 + bobY, 4.8, 2);
    disc(95, 47 + bobY, 1.5, 1);
    rect(101, 63 + bobY, 108, 65 + bobY, 2);

    // Hinged floppy darker-wood ear flapping!
    const ePx = 78, ePy = 44 + bobY;
    const ce = Math.cos(earFlap), se = Math.sin(earFlap);
    for (let ly = 0; ly <= 28; ly++) {
      const hw = ly > 19 ? 4.5 : 7.8;
      for (let lx = -8; lx <= 8; lx++) {
        if (Math.abs(lx) > hw) continue;
        const x = ePx + lx * ce - ly * se, y = ePy + lx * se + ly * ce;
        const edge = Math.abs(lx) > hw - 1.5 || ly > 26.5;
        pset(x, y, edge ? 2 : dither(Math.round(x), Math.round(y), lx < -2 ? 7.2 : lx > 4 ? 12.2 : 9.8));
      }
    }
    disc(ePx, ePy, 4.5, 2); disc(ePx, ePy, 2.2, 1);

    // Near-side red spinning wheels!
    drawWheel(42, 118, spin, false);
    drawWheel(86, 118, spin, false);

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
return pulltoypuppy_mono;
},
function(){
const foamdartblaster_mono = (() => {
  // スポンジ弾ブラスター 12fps・36コマ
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
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };
  const rectB = (x0, y0, x1, y1, tone) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        pset(x, y, (x === x0 || x === x1 || y === y0 || y === y1) ? 2 : dither(x, y, tone));
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let trig = 0, dartOut = 0, recoil = 0;
    if (u < 0.18) trig = u / 0.18;
    else if (u < 0.45) {
      const k = (u - 0.18) / 0.27;
      trig = 1; dartOut = Math.round(Math.sin(k * Math.PI * 0.5) * 29); recoil = k < 0.35 ? -4 : -2;
    } else if (u < 0.72) {
      const k = (u - 0.45) / 0.27;
      trig = 1 - k * 0.5; dartOut = Math.round((1 - k) * 29);
    } else {
      trig = Math.max(0, 0.5 - (u - 0.72) / 0.20 * 0.5);
    }
    const rx = recoil;

    buf.fill(0);
    // Orange blaster pistol grip
    for (let y = 82; y <= 125; y++) {
      const sh = Math.round((y - 82) * 0.34);
      const x0 = 38 - sh + rx, x1 = 61 - sh + rx;
      for (let x = x0; x <= x1; x++) {
        if (x === x0 || x === x1 || y >= 124) { pset(x, y, 2); continue; }
        let tone = x <= x0 + 3 ? 1.5 : x >= x1 - 4 ? 7.8 : 4.8;
        if (y % 8 === 0 && x > x0 + 4 && x < x1 - 5) { pset(x, y, 2); continue; }
        pset(x, y, dither(x, y, tone));
      }
    }
    // Rounded trigger guard & sliding trigger
    rectB(55 + rx, 84, 80 + rx, 101, 9.2);
    rect(59 + rx, 84, 76 + rx, 95, 0);
    rect(59 + rx, 95, 76 + rx, 96, 2);
    const tx = 65 - Math.round(trig * 6) + rx;
    rectB(tx, 82, tx + 6, 93, 4.5);
    rect(tx + 1, 83, tx + 2, 89, 1);

    // Top orange priming slide rail
    rectB(30 + rx, 42, 89 + rx, 55, 4.8);
    rect(32 + rx, 43, 87 + rx, 45, 1);
    for (let gx = 38; gx <= 72; gx += 8) rect(gx + rx, 44, gx + 2 + rx, 53, 2);

    // Chunky blue plastic barrel & body!
    for (let y = 51; y <= 86; y++) {
      for (let x = 19 + rx; x <= 101 + rx; x++) {
        const roundL = x < 27 + rx && (y < 59 || y > 78);
        const roundR = x > 95 + rx && (y < 57 || y > 80);
        if (roundL || roundR) continue;
        if (x === 19 + rx || x === 101 + rx || y === 51 || y === 86) { pset(x, y, 2); continue; }
        let tone = 9.2;
        if (y <= 55) tone = 1.8;
        else if (y <= 61) tone = 5.5;
        else if (y >= 80) tone = 12.2;
        if (y === 70 && x >= 32 + rx && x <= 89 + rx) { pset(x, y, 2); continue; }
        if (y === 71 && x >= 32 + rx && x <= 89 + rx) { pset(x, y, 1); continue; }
        pset(x, y, dither(x, y, tone));
      }
    }
    // Side decorative vent & screw dots
    rectB(42 + rx, 61, 72 + rx, 68, 12.0);
    rect(45 + rx, 63, 69 + rx, 64, 1);
    rect(29 + rx, 75, 32 + rx, 78, 2);
    rect(82 + rx, 75, 85 + rx, 78, 2);
    // Crisp specular gleam bar
    rect(32 + rx, 53, 53 + rx, 54, 1);

    // Soft yellow foam dart with orange rubber tip sliding out!
    if (dartOut > 0) {
      const dx0 = 84 + dartOut;
      rectB(dx0, 61, dx0 + 22, 74, 1.8);
      rect(dx0 + 1, 62, dx0 + 20, 64, 1);
      // Rubber bumper tip
      rectB(dx0 + 21, 61, dx0 + 28, 74, 5.8);
      rectB(dx0 + 23, 59, dx0 + 26, 76, 5.8);
      rect(dx0 + 22, 62, dx0 + 25, 65, 1);
      if (dartOut >= 6 && dartOut <= 25) {
        rect(108, 54, 111, 56, 1);
        rect(108, 79, 111, 81, 1);
        rect(113, 51, 115, 53, 1);
        rect(113, 82, 115, 84, 1);
      }
    }

    // Safe orange muzzle nozzle ring
    rectB(93 + rx, 53, 108 + rx, 82, 4.8);
    rect(95 + rx, 55, 106 + rx, 58, 1);
    if (dartOut === 0) {
      rect(103 + rx, 61, 108 + rx, 74, 2);
      rect(101 + rx, 63, 103 + rx, 72, 1);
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
return foamdartblaster_mono;
},
function(){
const digitalpet_mono = (() => {
  // 育成デジタルペット 12fps・36コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  // Pre-build static ball-chain + egg shell + scalloped bezel
  buf.fill(0);
  const beads = [[76,34],[72,27],[68,21],[70,15],[76,12],[82,15],[86,21],[82,27],[78,34]];
  for (const [bx, by] of beads) {
    disc(bx, by, 4.0, 2);
    disc(bx, by, 2.2, 1);
    pset(bx + 1, by + 1, 2);
  }
  // Keychain eyelet tab
  rect(70, 34, 84, 43, 2);
  rect(72, 36, 82, 41, dither(72, 36, 4));
  rect(75, 37, 79, 39, 0);

  // Egg-shaped light-blue plastic body
  const cx = 77.5, cy = 89.5;
  for (let y = 40; y <= 137; y++) {
    const ny = (y - cy) / 48.5;
    if (Math.abs(ny) > 1.0) continue;
    const eggW = (ny < 0 ? 39.5 + ny * 9.5 : 39.5 + ny * 6.8) * Math.sqrt(Math.max(0, 1 - ny * ny));
    for (let x = Math.round(cx - eggW); x <= Math.round(cx + eggW); x++) {
      const nx = (x - cx) / Math.max(1, eggW);
      if (Math.abs(nx) > 0.94 || Math.abs(ny) > 0.96) { pset(x, y, 2); continue; }
      let tone = 5.2;
      if (nx < -0.45 && ny < 0.1) tone = 2.0;
      if (nx < -0.65 && ny < -0.25) tone = 0.0;
      if (nx > 0.62 || ny > 0.72) tone = 8.8;
      pset(x, y, dither(x, y, tone));
    }
  }
  // Glossy shell gleam
  rect(52, 52, 56, 56, 1);
  rect(50, 57, 52, 61, 1);

  // Scalloped bright bezel frame around LCD
  for (let y = 55; y <= 104; y++) {
    for (let x = 48; x <= 106; x++) {
      const edge = x <= 51 || x >= 103 || y <= 58 || y >= 101;
      if (edge && (((x >> 2) + (y >> 2)) & 1) === 0) continue;
      pset(x, y, (x === 48 || x === 106 || y === 55 || y === 104) ? 2 : 1);
    }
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
    const hop = Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 9.5);
    const critterX = Math.round(77 + Math.sin(u * Math.PI * 2) * 7.5);
    const litBtn = Math.floor(u * 3);

    buf.set(base);
    // Crisp high-contrast LCD screen (pure white background, bold black dot-matrix critter!)
    rect(54, 61, 100, 97, 2);
    rect(56, 63, 98, 95, 1);
    // Subtle LCD inner rim shadow
    for (let x = 56; x <= 98; x++) pset(x, 64, dither(x, 64, 4));
    for (let y = 63; y <= 95; y++) pset(57, y, dither(57, y, 4));
    // Dotted ground line
    for (let x = 60; x <= 94; x += 4) rect(x, 90, x + 2, 91, 2);

    // Chunky dot-matrix pixel critter hopping!
    const py = 80 - hop;
    const px = 2; // 2x2 LCD pixel scale for crisp retro handheld look!
    const drawDot = (dx, dy, v = 2) => rect(critterX + dx * px, py + dy * px, critterX + dx * px + px - 1, py + dy * px + px - 1, v);
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -3; dx <= 3; dx++) drawDot(dx, dy);
    for (let dx = -2; dx <= 2; dx++) { drawDot(dx, -3); drawDot(dx, 3); }
    drawDot(-2, -4); drawDot(2, -4);
    drawDot(-1, -1, 1); drawDot(1, -1, 1);
    const step = (t % 6) < 3 ? 0 : 1;
    drawDot(-2, 4 - step); drawDot(2, 4 - (1 - step));
    if (hop >= 6) {
      for (const [hx, hy] of [[5,-6],[7,-6],[5,-5],[6,-5],[7,-5],[6,-4]]) {
        rect(critterX + hx * 2, 79 + hy * 2, critterX + hx * 2 + 1, 79 + hy * 2 + 1, 2);
      }
    }

    // Three round buttons lighting sequentially!
    const btns = [[57, 114], [77, 118], [97, 114]];
    for (let i = 0; i < 3; i++) {
      const [bx, by] = btns[i];
      const isLit = i === litBtn;
      disc(bx, by, 8.2, 2);
      disc(bx, by, 5.8, isLit ? 1 : dither(bx, by, 7.5));
      if (isLit) {
        pset(bx, by - 10, 1); pset(bx - 10, by, 1); pset(bx + 10, by, 1);
      } else {
        pset(bx - 2, by - 2, 1);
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
return digitalpet_mono;
},
function(){
const toypiano_mono = (() => {
  // ミニトイピアノ 12fps・48コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const activeKey = u < 0.72 ? Math.floor((u / 0.72) * 3) : -1;
    const targetKeys = [1, 3, 5];
    const sheenPos = Math.sin(u * Math.PI * 2) * 50;

    buf.fill(0);
    // Four sturdy flared legs
    rectB(32, 112, 44, 129, 10.5);
    rectB(111, 112, 123, 129, 11.5);
    rectB(49, 108, 57, 118, 12.5);
    rectB(98, 108, 106, 118, 12.5);

    // Upright red piano cabinet box
    rectB(30, 34, 125, 110, 8.2);
    for (let y = 36; y <= 108; y++) {
      for (let x = 32; x <= 123; x++) {
        let tone = y < 42 ? 4.8 : y > 103 ? 11.5 : x < 39 ? 5.2 : x > 114 ? 10.5 : 8.2;
        pset(x, y, dither(x, y, tone));
      }
    }

    // Sloped red top panel with sweeping glossy white sheen!
    for (let y = 25; y <= 42; y++) {
      const xL = 36 - Math.round((y - 25) * 0.42);
      const xR = 119 + Math.round((y - 25) * 0.42);
      for (let x = xL; x <= xR; x++) {
        if (x <= xL + 1 || x >= xR - 1 || y <= 26 || y >= 41) { pset(x, y, 2); continue; }
        const d = Math.abs((x - 77 + (y - 34) * 0.8) - sheenPos);
        if (d < 6.0) pset(x, y, 1);
        else if (d < 10.0) pset(x, y, dither(x, y, 3.0));
        else pset(x, y, dither(x, y, y < 30 ? 4.5 : y > 38 ? 11.0 : 7.8));
      }
    }

    // Front upper fallboard panel + golden emblem & trim strip
    rectB(38, 46, 117, 76, 8.5);
    for (let y = 48; y <= 74; y++) {
      for (let x = 40; x <= 115; x++) {
        const d = Math.abs((x - 77 + (y - 61) * 0.9) - sheenPos);
        if (d < 4.5) pset(x, y, dither(x, y, 2.5));
        else pset(x, y, dither(x, y, 8.2));
      }
    }
    rectB(42, 72, 113, 76, 2.0);
    rectB(69, 56, 86, 63, 1.5);
    rect(72, 58, 83, 60, 1);

    // Projecting red keyboard bed frame
    rectB(23, 80, 132, 112, 8.5);
    rect(25, 82, 130, 84, 1);
    rectB(25, 84, 30, 105, 5.2);
    rectB(125, 84, 130, 105, 11.2);

    // 8 crisp white keys (3 press sequentially!)
    const keyX0 = 32, keyW = 10, keyGap = 2;
    for (let k = 0; k < 8; k++) {
      const kx = keyX0 + k * (keyW + keyGap);
      const isDown = activeKey >= 0 && k === targetKeys[activeKey];
      const pressY = isDown ? 5 : 0;
      // Dark slot cavity
      rect(kx - 1, 82, kx + keyW, 106, 2);
      // Key top face
      rect(kx, 83 + pressY, kx + keyW - 1, 101 + pressY, isDown ? dither(kx, 90, 3.0) : 1);
      // Key front lip
      rect(kx, 102 + pressY, kx + keyW - 1, 105 + pressY, dither(kx, 104, isDown ? 9.0 : 5.5));
    }
    // 5 crisp black sharp keys resting between white keys
    for (const s of [0, 1, 3, 4, 5]) {
      const sx = keyX0 + s * (keyW + keyGap) + 7;
      rect(sx, 82, sx + 6, 94, 2);
      rect(sx + 1, 83, sx + 2, 90, 1);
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
return toypiano_mono;
},
function(){
const bouncyball_mono = (() => {
  // マーブルゴムボール 12fps・24コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let cy, rx, ry;
    const r0 = 37.0;
    if (u < 0.14) {
      const k = Math.sin((u / 0.14) * Math.PI);
      rx = r0 + k * 8.0;
      ry = r0 - k * 8.0;
      cy = 93.0 + k * 5.2;
    } else {
      const k = (u - 0.14) / 0.86;
      const arc = 4 * k * (1 - k);
      cy = 93.0 - arc * 40.0;
      const vel = Math.abs(1 - 2 * k);
      rx = r0 - vel * 2.5;
      ry = r0 + vel * 2.5;
    }
    const cx = 77.5;
    const swirlRot = u * Math.PI * 2;

    buf.fill(0);
    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        if (d > 0.945) { buf[y * S + x] = 2; continue; }

        const ang = Math.atan2(ny, nx) + swirlRot;
        const swirl = ang + d * 4.2;
        const sR = Math.sin(swirl * 2);
        const sY = Math.sin(swirl * 2 + Math.PI);
        let v;
        if (d > 0.82) {
          v = dither(x, y, (nx < 0.15 && ny < 0.15) ? 2.5 : 8.5);
        } else if (sR > 0.45 && d < 0.79) {
          // Dark red swirl ribbon with bold crisp ink border!
          v = (sR < 0.54) ? 2 : dither(x, y, d > 0.62 ? 12.2 : 9.8);
        } else if (sY > 0.45 && d < 0.79) {
          // Bright yellow swirl ribbon!
          v = (sY < 0.54) ? 2 : dither(x, y, d > 0.62 ? 2.8 : 0.6);
        } else {
          // Translucent sky-blue rubber core
          let tone = (ny < -0.35 && nx < 0.25) ? 2.5 : (ny > 0.42 || nx > 0.42) ? 7.8 : 4.8;
          v = dither(x, y, tone);
        }
        // Glossy top-left reflection arc
        const hx = nx + 0.38, hy = ny + 0.38;
        const hd = Math.hypot(hx * 1.1, hy * 0.9);
        if (hd < 0.25 && nx < -0.05 && ny < -0.05) v = 1;
        if (nx > -0.68 && nx < -0.52 && ny > -0.15 && ny < 0.12) v = 1;
        // Bounce rim sparkle
        if (d > 0.78 && d < 0.88 && nx > 0.32 && ny > 0.32) v = 1;
        buf[y * S + x] = v;
      }
    }

    // Motion streak ticks on launch
    if (u > 0.16 && u < 0.34) {
      const ly = Math.round(cy + ry + 6);
      if (ly < S - 10) {
        for (let k = 0; k < 6; k++) {
          buf[(ly + k) * S + 59] = 1; buf[(ly + k) * S + 60] = 1;
          buf[(ly + k) * S + 95] = 1; buf[(ly + k) * S + 96] = 1;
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
return bouncyball_mono;
},
function(){
const clackertoy_mono = (() => {
  // カチカチボール玩具 12fps・24コマ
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

  function stringLine(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f);
      const y = Math.round(y0 + (y1 - y0) * f);
      pset(x - 2, y, 2); pset(x - 1, y, 1); pset(x, y, 1); pset(x + 1, y, 1); pset(x + 2, y, 2);
    }
  }

  function drawBall(cx, cy) {
    const r = 17.5;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 2.0) { pset(cx + dx, cy + dy, 2); continue; }
        let v;
        const hx = (dx + 6.5) / 5.5, hy = (dy + 6.5) / 5.5;
        if (hx * hx + hy * hy < 1.0) v = 1;
        else if (dx + dy < -5.5) v = dither(cx + dx, cy + dy, 5.2);
        else if (dx + dy > 9.5) v = dither(cx + dx, cy + dy, 12.2);
        else v = dither(cx + dx, cy + dy, 8.8);
        pset(cx + dx, cy + dy, v);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const swing = Math.abs(Math.sin(u * Math.PI));
    const theta = 0.34 + Math.pow(swing, 0.72) * 0.94;
    const len = 52.0;
    const ox = 77, oy = 57;
    const lx = Math.round(ox - Math.sin(theta) * len);
    const ly = Math.round(oy + Math.cos(theta) * len);
    const rx = Math.round(ox + Math.sin(theta) * len);
    const ry = Math.round(oy + Math.cos(theta) * len);
    const clack = theta < 0.42;

    buf.fill(0);
    // Taut white strings
    stringLine(ox - 2, oy, lx, ly);
    stringLine(ox + 2, oy, rx, ry);

    // Blue molded finger-ring handle at top!
    const hCx = ox, hCy = 38;
    for (let dy = -17; dy <= 17; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 16.5 || d < 8.5) continue;
        if (d > 14.5 || d < 10.2) pset(hCx + dx, hCy + dy, 2);
        else pset(hCx + dx, hCy + dy, (dy < -7 && dx < 6) ? 1 : dither(hCx + dx, hCy + dy, dx + dy > 8 ? 11.5 : 8.2));
      }
    }
    // Connector collar
    for (let y = 51; y <= 62; y++)
      for (let x = ox - 9; x <= ox + 9; x++)
        pset(x, y, (y === 51 || y === 62 || x === ox - 9 || x === ox + 9) ? 2 : dither(x, y, y < 55 ? 4.5 : 9.8));

    // Glossy red clacker spheres!
    drawBall(lx, ly);
    drawBall(rx, ry);

    // Crisp impact clack sparks at collision!
    if (clack) {
      const mx = ox, my = Math.round((ly + ry) * 0.5);
      for (const dir of [-1, 1]) {
        for (let s = 20; s <= 27; s++) {
          pset(mx, my + dir * s, 1);
          pset(mx + 1, my + dir * s, 1);
        }
        pset(mx - 5, my + dir * 21, 1); pset(mx - 6, my + dir * 22, 1);
        pset(mx + 5, my + dir * 21, 1); pset(mx + 6, my + dir * 22, 1);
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
return clackertoy_mono;
},
function(){
const stackingrings_mono = (() => {
  // 輪積みタワー 12fps・48コマ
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

  function drawTorus(cx, cy, rx, ry, thick, tone, holeRx, holeRy, showHole) {
    // Curved side wall
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      if (Math.abs(dx) > rx) continue;
      const botY = Math.round(cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * ry);
      for (let yy = botY; yy <= botY + thick; yy++) {
        const edge = yy === botY + thick || Math.abs(dx) >= rx - 1.5;
        let tVal = dx < -rx * 0.5 ? Math.max(0, tone - 3.5) : dx > rx * 0.45 ? Math.min(13.5, tone + 3.5) : tone + 1.0;
        pset(cx + dx, yy, edge ? 2 : dither(cx + dx, yy, tVal));
      }
    }
    // Top plump rounded ring surface
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        const dh = (dx * dx) / (holeRx * holeRx) + (dy * dy) / (holeRy * holeRy);
        if (dh < 1.0) {
          if (showHole) pset(cx + dx, cy + dy, 0);
          continue;
        }
        if (d > 0.90 || dh < 1.25) { pset(cx + dx, cy + dy, 2); continue; }
        let tVal = tone;
        if (dy < -ry * 0.32 && dx < rx * 0.32) tVal = Math.max(0, tone - 4.0);
        else if (dx > rx * 0.52) tVal = Math.min(13.0, tone + 3.2);
        if (dx < -rx * 0.25 && dy > 0 && dy < ry * 0.55 && d > 0.36 && d < 0.68) pset(cx + dx, cy + dy, 1);
        else pset(cx + dx, cy + dy, dither(cx + dx, cy + dy, tVal));
      }
    }
  }

  function drawPeg(cx, yBot) {
    for (let y = 36; y <= yBot; y++) {
      for (let dx = -8; dx <= 8; dx++) {
        pset(cx + dx, y, (dx <= -7 || dx >= 7) ? 2 : dither(cx + dx, y, dx < -2 ? 0.5 : dx > 3 ? 6.2 : 3.2));
      }
    }
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -8; dx <= 8; dx++) {
        const d = (dx * dx) / 64 + (dy * dy) / 16;
        if (d <= 1.0) pset(cx + dx, 36 + dy, d > 0.72 ? 2 : dither(cx + dx, 36 + dy, dy < 0 ? 0.5 : 3.0));
      }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let lift = 0, wobble = 0;
    if (u < 0.22) lift = Math.sin((u / 0.22) * Math.PI * 0.5) * 29;
    else if (u < 0.64) {
      lift = 29 + Math.sin(((u - 0.22) / 0.42) * Math.PI * 2) * 3.0;
      wobble = Math.sin(((u - 0.22) / 0.42) * Math.PI * 4) * 4.5;
    } else if (u < 0.84) {
      const k = (u - 0.64) / 0.20;
      lift = (1 - k * k) * 29;
    } else if (u < 0.92) {
      lift = Math.sin(((u - 0.84) / 0.08) * Math.PI) * 4.5;
    }

    buf.fill(0);
    const cx = 77;
    // Wooden round base disc
    for (let dx = -52; dx <= 52; dx++) {
      const yBot = 120 + Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / 2704)) * 13.5);
      for (let y = 120; y <= yBot + 6; y++) {
        const edge = y >= yBot + 5 || Math.abs(dx) >= 51;
        pset(cx + dx, y, edge ? 2 : dither(cx + dx, y, dx < -20 ? 2.5 : dx > 25 ? 8.5 : 5.2));
      }
    }
    for (let dy = -14; dy <= 14; dy++)
      for (let dx = -52; dx <= 52; dx++) {
        const d = (dx * dx) / 2704 + (dy * dy) / 196;
        if (d <= 1.0) pset(cx + dx, 120 + dy, d > 0.92 ? 2 : dither(cx + dx, 120 + dy, dy < -6 ? 1.2 : 4.2));
      }

    // 4 stacked rings (blue, green, yellow, orange) mapped to distinct 1-bit tonal bands
    drawTorus(cx, 110, 47.0, 13.0, 12, 11.2, 10.0, 4.2, false);
    drawTorus(cx, 95,  40.0, 11.5, 12, 7.2,  10.0, 4.2, false);
    drawTorus(cx, 80,  33.5, 10.0, 12, 1.5,  10.0, 4.2, false);
    drawTorus(cx, 66,  27.5, 8.8,  12, 4.8,  10.0, 4.2, false);

    // Central peg
    drawPeg(cx, 66);

    // Floating / landing top red ring
    const rY = Math.round(53 - lift);
    const rX = Math.round(cx + wobble);
    drawTorus(rX, rY, 21.5, 7.5, 10, 9.2, 9.6, 3.8, lift > 6);
    if (lift < 17) drawPeg(cx, Math.min(53, rY + 2));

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
return stackingrings_mono;
},
function(){
const shapesorter_mono = (() => {
  // 型はめパズルボックス 12fps・48コマ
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

  function starTest(dx, dy, rOuter, rInner) {
    const a = Math.atan2(dy, dx) + Math.PI * 0.5;
    const sect = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const half = Math.PI / 5;
    const t = Math.abs(sect - half) / half;
    return Math.hypot(dx, dy) <= rInner + (rOuter - rInner) * t;
  }

  // Build static 3/4 isometric wooden cube box + cutout holes
  buf.fill(0);
  const cx = 77, yTopMid = 54, hw = 50, hh = 21;

  // Top face diamond
  for (let y = yTopMid; y <= yTopMid + hh * 2; y++) {
    const f = (y - yTopMid) / (hh * 2);
    const span = Math.round(hw * (f < 0.5 ? f * 2 : (1 - f) * 2));
    for (let x = cx - span; x <= cx + span; x++) {
      if (Math.abs(x - cx) >= span - 1 || y === yTopMid + hh * 2) { pset(x, y, 2); continue; }
      let v;
      if (starTest(x - cx, (y - (yTopMid + hh)) * 2.0, 22.0, 9.2)) {
        v = starTest(x - cx, (y - (yTopMid + hh) - 3.0) * 2.0, 21.5, 8.8) ? 2 : dither(x, y, 11.5);
      } else {
        const grain = ((x + y) % 14 === 0) ? 1.8 : 0.4;
        v = dither(x, y, grain);
      }
      pset(x, y, v);
    }
  }

  // Left front face (circle cutout hole!)
  for (let x = cx - hw; x <= cx; x++) {
    const f = (x - (cx - hw)) / hw;
    const y0 = Math.round(yTopMid + hh + f * hh);
    const y1 = y0 + 59;
    for (let y = y0; y <= y1; y++) {
      if (x === cx - hw || x === cx || y === y0 || y === y1) { pset(x, y, 2); continue; }
      const lx = x - (cx - 25), ly = y - (y0 + 29);
      const ld = Math.hypot(lx * 1.15, ly);
      if (ld <= 13.5) {
        pset(x, y, Math.hypot((lx - 3.0) * 1.15, ly - 3.0) <= 12.2 ? 2 : dither(x, y, 11.2));
      } else {
        const grain = (Math.abs((y - y0) - 19) < 1 || Math.abs((y - y0) - 42) < 1) ? 5.2 : 2.8;
        pset(x, y, dither(x, y, y < y0 + 3 ? 0.0 : grain));
      }
    }
  }

  // Right front face (triangle cutout hole!)
  for (let x = cx; x <= cx + hw; x++) {
    const f = (x - cx) / hw;
    const y0 = Math.round(yTopMid + hh * 2 - f * hh);
    const y1 = y0 + 59;
    for (let y = y0; y <= y1; y++) {
      if (x === cx || x === cx + hw || y === y0 || y === y1) { pset(x, y, 2); continue; }
      const lx = x - (cx + 25), ly = y - (y0 + 29);
      if (ly >= -13 && ly <= 11 && Math.abs(lx) <= (ly + 13) * 0.62) {
        pset(x, y, (lx > -6 && ly > -8) ? 2 : dither(x, y, 11.5));
      } else {
        const grain = (Math.abs((y - y0) - 19) < 1 || Math.abs((y - y0) - 42) < 1) ? 9.5 : 6.8;
        pset(x, y, dither(x, y, grain));
      }
    }
  }
  // Crisp center vertical edge highlight
  for (let y = yTopMid + hh * 2 + 2; y < yTopMid + hh * 2 + 59; y++) pset(cx - 2, y, 1);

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
    let drop = 0;
    if (u < 0.30) drop = u / 0.30;
    else if (u < 0.55) drop = 1;
    else if (u < 0.85) drop = 1 - (u - 0.55) / 0.30;
    const ease = drop * drop * (3 - 2 * drop);
    const starY = Math.round(30 + ease * 40.5);

    buf.set(base);
    // Floating red star block thickness side wall
    const visSide = Math.round((1 - ease) * 10);
    if (visSide > 0) {
      for (let sy = starY + visSide; sy >= starY + 1; sy--) {
        for (let dy = -13; dy <= 13; dy++) {
          for (let dx = -21; dx <= 21; dx++) {
            if (starTest(dx, dy * 2.0, 20.0, 8.4)) {
              const edge = !starTest(dx + 1, dy * 2.0, 20.0, 8.4) || !starTest(dx - 1, dy * 2.0, 20.0, 8.4) || sy === starY + visSide;
              pset(cx + dx, sy + dy, edge ? 2 : dither(cx + dx, sy + dy, 10.5));
            }
          }
        }
      }
    }
    // Star top glossy red face with crisp white bevel rim
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        if (!starTest(dx, dy * 2.0, 20.0, 8.4)) continue;
        if (!starTest(dx, dy * 2.0, 17.5, 6.8)) { pset(cx + dx, starY + dy, 2); continue; }
        let v;
        if (dx > -7 && dx < -1 && dy > -6 && dy < -1) v = 1;
        else if (dx + dy * 1.5 < -7) v = dither(cx + dx, starY + dy, 5.0);
        else if (dx + dy * 1.5 > 9) v = dither(cx + dx, starY + dy, 10.5);
        else v = dither(cx + dx, starY + dy, 7.8);
        pset(cx + dx, starY + dy, v);
      }
    }
    // Sparkle when star snaps into slot!
    if (ease > 0.92 && (t % 6) < 3) {
      pset(cx - 24, starY - 4, 1); pset(cx - 25, starY - 4, 1);
      pset(cx + 24, starY - 4, 1); pset(cx + 25, starY - 4, 1);
      pset(cx, starY - 15, 1); pset(cx, starY - 16, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shapesorter_mono;
},
function(){
const beadcoaster_mono = (() => {
  // ルーピングビーズ玩具 12fps・48コマ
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

  function drawBead(cx, cy, r, tone) {
    disc(cx, cy, r + 2.0, 2);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (dx < -r * 0.15 && dy < -r * 0.15 && d < r * 0.65) pset(cx + dx, cy + dy, 1);
        else pset(cx + dx, cy + dy, dither(Math.round(cx + dx), Math.round(cy + dy), tone + (dx + dy) * 0.35));
      }
    }
  }

  const redPt = (f) => [
    38 + f * 80,
    108 - Math.sin(f * Math.PI) * 67 - Math.sin(f * Math.PI * 3) * 16
  ];
  const bluePt = (f) => [
    34 + f * 88,
    116 - Math.sin(f * Math.PI) * 44 + Math.cos(f * Math.PI * 3 - 0.6) * 18
  ];
  function drawWire(ptFn, tone) {
    for (let i = 0; i <= 200; i++) {
      const [x, y] = ptFn(i / 200);
      disc(x, y, 4.6, 2);
    }
    for (let i = 0; i <= 200; i++) {
      const [x, y] = ptFn(i / 200);
      for (let oy = -2.6; oy <= 2.6; oy++) {
        for (let ox = -2.6; ox <= 2.6; ox++) {
          if (ox * ox + oy * oy <= 6.8) {
            pset(x + ox, y + oy, oy < -1.0 ? 1 : dither(Math.round(x + ox), Math.round(y + oy), tone));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const yPos = 0.15 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 0.72;
    const gPos = 0.85 - (Math.sin(u * Math.PI * 2 + 0.8) * 0.5 + 0.5) * 0.72;
    const pPos = 0.25 + (Math.sin(u * Math.PI * 2 + 2.0) * 0.5 + 0.5) * 0.50;

    buf.fill(0);
    // Chunky circular wooden base plate
    const bCx = 77, bCy = 116;
    for (let dx = -57; dx <= 57; dx++) {
      const yBot = Math.round(bCy + Math.sqrt(Math.max(0, 1 - (dx * dx) / 3249)) * 16.5);
      for (let y = 116; y <= yBot + 8; y++) {
        const edge = y >= yBot + 7 || Math.abs(dx) >= 56;
        pset(bCx + dx, y, edge ? 2 : dither(bCx + dx, y, dx < -22 ? 2.5 : dx > 25 ? 8.5 : 5.2));
      }
    }
    for (let dy = -17; dy <= 17; dy++)
      for (let dx = -57; dx <= 57; dx++) {
        const d = (dx * dx) / 3249 + (dy * dy) / 289;
        if (d <= 1.0) pset(bCx + dx, bCy + dy, d > 0.92 ? 2 : dither(bCx + dx, bCy + dy, dy < -6 ? 1.2 : 4.2));
      }

    // Back red wire arch + yellow & pink beads
    drawWire(redPt, 8.2);
    disc(38, 108, 4.8, 2); disc(38, 108, 2.4, 1);
    disc(118, 108, 4.8, 2); disc(118, 108, 2.4, 1);
    const [px1, py1] = redPt(pPos);
    const [yx, yy] = redPt(yPos);
    drawBead(px1, py1, 8.5, 4.8);
    drawBead(yx, yy, 10.2, 1.8);

    // Front blue wire loop + green & static beads
    drawWire(bluePt, 11.2);
    disc(34, 116, 4.8, 2); disc(34, 116, 2.4, 1);
    disc(122, 116, 4.8, 2); disc(122, 116, 2.4, 1);
    const [gx, gy] = bluePt(gPos);
    drawBead(gx, gy, 10.2, 7.8);
    const [bx, by] = bluePt(0.10);
    drawBead(bx, by, 8.2, 2.2);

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
return beadcoaster_mono;
}
]);
