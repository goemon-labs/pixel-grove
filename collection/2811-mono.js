window.pixelBatch("2811-mono",[
function(){
const mittens_mono = (() => {
  // ミトン手袋　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 102 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  function stampMitten(cx, cy, thumbDir, angle, puff) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const pivX = cx, pivY = cy + 30;
    const rotT = thumbDir === -1 ? 0.55 : -0.55;
    const ct = Math.cos(rotT), st = Math.sin(rotT);
    for (let ly = -46; ly <= 46; ly++) {
      for (let lx = -34; lx <= 34; lx++) {
        const mainBody = (ly >= -42 && ly <= 21) && ((lx / 19.0) ** 2 + ((ly + 9.5) / 31.0) ** 2 <= 1.0);
        const tdx = lx - thumbDir * 19.0;
        const tdy = ly - 2.8;
        const tx = tdx * ct + tdy * st;
        const ty = -tdx * st + tdy * ct;
        const thumb = (tx / 9.5) ** 2 + (ty / 15.8) ** 2 <= 1.0;
        const cuffW = 21.5 + puff * 1.6;
        const cuff = (ly >= 18 && ly <= 42 && Math.abs(lx) <= cuffW - (ly >= 41 ? 2 : 0));
        if (!mainBody && !thumb && !cuff) continue;

        const wx = Math.round(pivX + (lx * cos - (ly - 32) * sin));
        const wy = Math.round(pivY + (lx * sin + (ly - 32) * cos));
        if (cuff) {
          if (ly === 18 || ly === 19 || ly === 42) { px(wx, wy, 2); continue; }
          const rib = Math.sin(lx * 0.62);
          if (rib < -0.75) { px(wx, wy, 2); continue; }
          let d = 1.4 + (lx / cuffW) * 2.4 - rib * 2.0;
          if (ly >= 38) d += 2.2;
          px(wx, wy, bith(wx, wy, clamp(d, 0, 13.5)));
          continue;
        }
        // Cozy red knit mitten body with engraved yarn V-texture
        const knit = Math.sin((lx + (ly & 3)) * 0.9) * 1.2 + (((lx + ly) & 3) === 0 ? 1.2 : 0);
        let d = 6.6 + (lx / 19.0) * 3.2 + (ly > 14 ? 2.4 : 0) + knit * 0.55;
        if (lx < -7 && ly < -14) d -= 2.4;
        if (thumb && !mainBody) {
          d = 6.4 + (thumbDir * lx > 25 && ly > 4 ? 3.2 : 0) + (ly < -4 ? -2.2 : 0);
        }
        // Inner thumb crease separating thumb from palm
        if (thumb && mainBody && Math.abs(lx - thumbDir * 18.0) < 1.6 && ly > -7) {
          px(wx, wy, 2); continue;
        }
        // Crisp white knitted snowflake motif on back of mitten
        if (mainBody && !thumb && ly >= -28 && ly <= 5 && Math.abs(lx) <= 14) {
          const sx = lx, sy = ly + 12;
          const ax = Math.abs(sx), ay = Math.abs(sy);
          const arm = (ax <= 1.4 && ay <= 10.5) || (ay <= 1.4 && ax <= 10.5);
          const diag = Math.abs(ax - ay) <= 1.3 && ax <= 7.8;
          const tip = (Math.abs(ay - 7.5) <= 1.2 && ax <= 3.5) || (Math.abs(ax - 7.5) <= 1.2 && ay <= 3.5);
          if (arm || diag || tip) { px(wx, wy, 1); continue; }
        }
        // Subtle knit band above cuff
        if (ly >= 15 && ly <= 17 && mainBody) d = 1.6;
        px(wx, wy, bith(wx, wy, clamp(d, 0, 14.0)));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const waveL = Math.sin(ph) * 0.11 - 0.05;
    const waveR = -Math.sin(ph + 1.0) * 0.11 + 0.05;
    const puffL = Math.sin(ph) * 0.7;
    const puffR = Math.sin(ph + 1.0) * 0.7;
    grid.fill(0);

    stampMitten(48, 82, -1, waveL, puffL);
    stampMitten(108, 82, 1, waveR, puffR);

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mittens_mono;
},
function(){
const pajamas_mono = (() => {
  // パジャマ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 112 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  function stripeTone(x, y, shade, lit) {
    const m = ((x % 8) + 8) % 8;
    if (m <= 2) return shade ? bith(x, y, 2.2) : 1; // crisp white vertical pinstripe
    return bith(x, y, shade ? 6.6 : (lit ? 2.8 : 4.2));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swayTop = Math.sin(ph) * 3.0;
    const swayLeg = Math.sin(ph - 0.8) * 3.5;
    const pktBob = Math.round(Math.sin(ph * 2) * 1.4);
    const cx = 78;
    grid.fill(0);

    // 1. Long pajama trousers (clean gap below shirt)
    for (let y = 87; y <= 139; y++) {
      const u = (y - 87) / 52;
      if (y <= 94) {
        for (let x = cx - 26; x <= cx + 26; x++) {
          const dx = x - cx;
          if (y === 87 || y === 88) { px(x, y, 1); continue; }
          if (y === 94) { px(x, y, 2); continue; }
          px(x, y, bith(x, y, dx > 11 ? 7.2 : 4.0));
        }
        continue;
      }
      for (const side of [-1, 1]) {
        const legCx = cx + side * (13.6 + u * 2.0) + swayLeg * u * u;
        const hw = 11.8 - u * 0.9;
        const x0 = Math.round(legCx - hw), x1 = Math.round(legCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - legCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 133 && y <= 135) { px(x, y, (y === 133 || y === 135) ? 2 : 1); continue; }
          if (y >= 136) { px(x, y, bith(x, y, lx > 0.42 ? 7.2 : 4.2)); continue; }
          px(x, y, stripeTone(x, y, lx > 0.45, lx < -0.35));
        }
      }
    }

    // 2. Inside collar back cavity
    for (let y = 15; y <= 28; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) px(x, y, bith(x, y, 11.8));
    }

    // 3. Long pajama sleeves with crisp white cuff piping
    for (const side of [-1, 1]) {
      for (let y = 22; y <= 72; y++) {
        const u = (y - 22) / 50;
        const sDx = swayTop * 0.85 * u * u;
        const armCx = cx + side * (29.0 + u * 17.0) + sDx;
        const hw = 9.8 - u * 1.1;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 65 && y <= 67) { px(x, y, (y === 65 || y === 67) ? 2 : 1); continue; }
          if (y >= 68) { px(x, y, bith(x, y, lx > 0.4 ? 7.2 : 4.0)); continue; }
          px(x, y, stripeTone(x - Math.round(sDx), y, lx > 0.42, lx < -0.3));
        }
      }
    }

    // 4. Striped pajama shirt torso
    for (let y = 20; y <= 76; y++) {
      const u = (y - 20) / 56;
      const sh = swayTop * 0.55 * u * u;
      const hw = 26.5 + u * 2.8;
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        if (y === 76) { px(x, y, 2); continue; }
        if (y >= 73) { px(x, y, y === 73 ? 2 : 1); continue; }
        if (y > 34 && Math.abs(dx - 0.5) < 1.6) { px(x, y, 1); continue; }
        if (y > 34 && Math.abs(dx - 2.6) < 1.0) { px(x, y, 2); continue; }
        if ((x === x0 || x === x1) && y < 65) { px(x, y, 2); continue; }
        px(x, y, stripeTone(x, y, nx > 0.55, nx < -0.32));
      }
    }

    // 5. Rounded notched pajama collar with white piping
    for (const side of [-1, 1]) {
      for (let y = 17; y <= 35; y++) {
        const k = (y - 17) / 18;
        const xa = cx + side * (4.5 + k * 1.0);
        const xb = cx + side * (16.5 + Math.sin(k * Math.PI * 0.8) * 3.5);
        const x0 = Math.round(Math.min(xa, xb)), x1 = Math.round(Math.max(xa, xb));
        for (let x = x0; x <= x1; x++) {
          if (x === x0 || x === x1 || y === 35) { px(x, y, 2); continue; }
          const pipe = (x === x0 + 1 || x === x1 - 1 || y >= 33);
          px(x, y, pipe ? 1 : bith(x, y, side === 1 ? 5.2 : 2.8));
        }
      }
    }

    // 6. Pearl buttons down placket
    for (const by of [41, 54, 65]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 2.6) px(cx + dx, by + dy, dd > 1.7 ? 2 : (dx + dy <= 0 ? 1 : bith(cx + dx, by + dy, 4.2)));
        }
      }
    }

    // 7. Small chest pocket bouncing gently
    const px0 = cx + 9, py0 = 39 + pktBob;
    for (let y = py0; y <= py0 + 14; y++) {
      for (let x = px0; x <= px0 + 14; x++) {
        if (y === py0 || y === py0 + 1) px(x, y, y === py0 ? 2 : 1);
        else if (x === px0 || x === px0 + 14 || y === py0 + 14) px(x, y, 2);
        else px(x, y, stripeTone(x, y, false, true));
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pajamas_mono;
},
function(){
const cardigan_mono = (() => {
  // カーディガン　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breeze = Math.sin(ph) * 4.8;
    const cx = 78;
    grid.fill(0);

    // 1. Chunky cream knit sleeves swaying gently
    for (const side of [-1, 1]) {
      for (let y = 28; y <= 116; y++) {
        const u = (y - 28) / 88;
        const sDx = breeze * Math.pow(u, 1.45) * (side === 1 ? 1.0 : 0.85);
        const armCx = cx + side * (31.5 + u * 14.5) + sDx;
        const hw = 11.8 - u * 1.9;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          const rib = Math.sin((x - armCx) * 0.68);
          if (y >= 103) {
            if (y === 103) { px(x, y, 2); continue; }
            px(x, y, rib < -0.68 ? 2 : bith(x, y, 2.2 + (lx > 0.35 ? 3.2 : 0) - rib * 1.8));
          } else {
            const vKnit = Math.sin(y * 0.62 + Math.abs(lx) * 6.0);
            let d = 2.0 + lx * 2.2 + (side === 1 ? 1.2 : 0) + (vKnit < -0.6 ? 2.6 : 0);
            if (lx < -0.35 && vKnit > 0.2) d = 0.3;
            px(x, y, bith(x, y, clamp(d, 0, 12.8)));
          }
        }
      }
    }

    // 2. Open-front cream cable-knit body panels
    for (let y = 20; y <= 134; y++) {
      const u = (y - 20) / 114;
      const hw = y < 40 ? 27.5 + (y - 20) * 0.98 : 35.8;
      const gap = y < 62
        ? Math.max(3.6, (62 - y) * 0.44)
        : 3.6 + Math.max(0, (y - 94) * 0.24) + Math.abs(breeze) * 0.32 * u;
      const swayShift = breeze * 0.7 * Math.pow(Math.max(0, (y - 60) / 74), 1.4);

      if (y >= 20 && y <= 40) {
        for (let x = Math.round(cx - gap + 1); x <= Math.round(cx + gap - 1); x++) {
          px(x, y, bith(x, y, 10.2));
        }
      }

      for (const side of [-1, 1]) {
        const innerX = cx + side * gap + swayShift * (side === 1 ? 1.1 : 0.75);
        const outerX = cx + side * hw + swayShift;
        const x0 = Math.round(Math.min(innerX, outerX));
        const x1 = Math.round(Math.max(innerX, outerX));
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const distIn = Math.abs(x - innerX);
          if (y < 104 && Math.abs(dx - side * hw) < 1.8) { px(x, y, 2); continue; }
          if (y >= 121) {
            if (y === 121) { px(x, y, 2); continue; }
            const rib = Math.sin(x * 0.65);
            if (rib < -0.68) { px(x, y, 2); continue; }
            px(x, y, bith(x, y, clamp(2.2 + (side === 1 && dx > 18 ? 3.2 : 0) - rib * 2.0, 0, 12.5)));
            continue;
          }
          if (distIn < 6.0) {
            if (distIn < 1.6 || (distIn > 4.9 && y > 40)) { px(x, y, 2); continue; }
            px(x, y, bith(x, y, side === -1 ? 1.0 : 3.2));
            continue;
          }
          // Chunky vertical cable-braid knit relief!
          const col = Math.abs(dx) - 18.0;
          const isCable = Math.abs(col) < 5.6;
          let d = 2.0 + (side === 1 ? 1.4 : -0.6) + (side === 1 && dx > 24 ? 2.6 : 0);
          if (isCable) {
            const braid = Math.sin(y * 0.34 + col * 0.55);
            const edge = Math.abs(col) > 4.4;
            d += edge ? 4.4 : (braid > 0.35 ? -1.8 : (braid < -0.45 ? 4.0 : 0.8));
          } else {
            const knit = Math.sin(x * 0.9) * Math.sin(y * 0.55);
            if (knit < -0.5) d += 2.2;
          }
          // Ribbed patch pockets
          if (y >= 90 && y <= 110 && Math.abs(dx - side * 22.8) <= 8.5) {
            if (y <= 92) { px(x, y, y === 90 ? 2 : 1); continue; }
            if (Math.abs(dx - side * 22.8) >= 7.3 || y >= 109) { px(x, y, 2); continue; }
          }
          px(x, y, bith(x, y, clamp(d, 0, 13.5)));
        }
      }
    }

    // 3. Round warm wooden buttons lined along viewer's left placket
    const btns = [64, 81, 98, 115];
    for (const by of btns) {
      const u = Math.max(0, (by - 60) / 74);
      const bx = Math.round(cx - 6.2 + breeze * 0.55 * u * u);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 3.6) {
            if (dd > 2.4) px(bx + dx, by + dy, 2);
            else if (dx === -1 && dy === -1) px(bx + dx, by + dy, 1);
            else px(bx + dx, by + dy, bith(bx + dx, by + dy, 9.6));
          }
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cardigan_mono;
},
function(){
const denimjacket_mono = (() => {
  // デニムジャケット　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cuffSway = Math.sin(ph) * 2.9;
    const collarLift = Math.round(Math.sin(ph * 2) * 1.4);
    const cx = 78;
    grid.fill(0);

    // 1. Inside back neck opening
    for (let y = 19; y <= 34; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) px(x, y, bith(x, y, 12.2));
    }

    // 2. Faded denim twill sleeves with buttoned cuffs
    for (const side of [-1, 1]) {
      for (let y = 30; y <= 116; y++) {
        const u = (y - 30) / 86;
        const sDx = cuffSway * Math.pow(u, 1.5);
        const armCx = cx + side * (31.5 + u * 14.5) + sDx;
        const hw = 11.6 - u * 1.8;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 103 && y <= 105) { px(x, y, y === 104 ? ((x & 3) < 2 ? 1 : 2) : 2); continue; }
          let d = 5.4 + lx * 3.0 + (side === 1 ? 1.0 : -0.5);
          if (lx < -0.2 && u > 0.16 && u < 0.72) d -= 2.4; // faded wash
          if (y > 105) d += 1.6;
          // Crisp 45-deg denim twill diagonal hatching
          if (((x + y) & 3) === 0) d += 1.6;
          px(x, y, bith(x, y, clamp(d, 0, 13.8)));
        }
      }
      const cbx = Math.round(cx + side * 50 + cuffSway);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) px(cbx + dx, 110 + dy, dx + dy < 0 ? 1 : 2);
        }
      }
    }

    // 3. Structured denim body with vintage wash & trucker V-seams
    for (let y = 28; y <= 131; y++) {
      const hw = y < 44 ? 28.5 + (y - 28) * 1.1 : (y > 116 ? 33.6 - (y - 116) * 0.58 : 35.6);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const nx = dx / hw;
        if (y === 131) { px(x, y, 2); continue; }
        if (y >= 117 && y <= 119) { px(x, y, y === 118 ? ((x & 3) < 2 ? 1 : 2) : 2); continue; }
        let d = 5.6 + nx * 2.8 + (y >= 126 ? 2.2 : 0);
        // Faded vintage wash across upper chest
        if (y >= 46 && y <= 94 && Math.abs(dx) > 6 && Math.abs(dx) < 24 && dx < 14) {
          d -= (y < 76 && dx < -7) ? 2.8 : 1.5;
        }
        // Classic 45-deg denim twill weave
        if (((x + y) & 3) === 0) d += 1.6;
        // Vertical trucker V-seams tapering toward waist
        const seamX = 14.5 + (118 - y) * 0.095;
        if (y >= 50 && y <= 117 && Math.abs(Math.abs(dx) - seamX) < 1.3) {
          px(x, y, (y % 5 < 3) ? 1 : 2); continue;
        }
        if (y >= 50 && y <= 117 && Math.abs(Math.abs(dx) - (seamX + 2.2)) < 1.0) d = 12.5;
        px(x, y, bith(x, y, clamp(d, 0, 14.0)));
      }
    }

    // 4. Two buttoned flap chest pockets with contrast stitching
    for (const side of [-1, 1]) {
      const px0 = side === -1 ? cx - 26 : cx + 8;
      for (let y = 52; y <= 78; y++) {
        for (let x = px0; x <= px0 + 18; x++) {
          const edge = (x === px0 || x === px0 + 18 || y === 78);
          const flapBot = y === 62 || (y === 63 && x >= px0 + 4 && x <= px0 + 14);
          if (edge) { px(x, y, ((x + y) % 4 < 2) ? 1 : 2); continue; }
          if (flapBot) { px(x, y, 2); continue; }
          let d = y < 62 ? (side === -1 ? 3.2 : 5.2) : (side === -1 ? 5.6 : 7.4);
          if (((x + y) & 3) === 0) d += 1.4;
          px(x, y, bith(x, y, d));
        }
      }
    }

    // 5. Pointed trucker collar (tips lift gently)
    for (const side of [-1, 1]) {
      for (let y = 21; y <= 41; y++) {
        const k = (y - 21) / 20;
        const xa = cx + side * (4.5 + k * 1.2);
        const xb = cx + side * (18.5 + k * 8.0);
        const x0 = Math.round(Math.min(xa, xb)), x1 = Math.round(Math.max(xa, xb));
        for (let x = x0; x <= x1; x++) {
          const py = y - (Math.abs(x - xb) < 5 && y > 34 ? collarLift : 0);
          if (y === 41 || x === x0 || x === x1) px(x, py, 2);
          else if (y === 39 && ((x & 3) < 2)) px(x, py, 1);
          else px(x, py, bith(x, py, side === -1 ? 2.8 : 5.6));
        }
      }
    }

    // 6. Front placket & flashing copper rivet buttons
    for (let y = 39; y <= 130; y++) {
      px(cx - 5, y, (y % 5 < 3) ? 1 : 2);
      px(cx + 5, y, 2);
      for (let x = cx - 4; x <= cx + 4; x++) {
        px(x, y, bith(x, y, x < cx ? 5.4 : 7.4));
      }
    }
    const btns = [[cx, 46], [cx, 63], [cx, 80], [cx, 97], [cx, 113], [cx - 17, 58], [cx + 17, 58]];
    const active = ((t / N) * 14) % 14;
    for (let i = 0; i < btns.length; i++) {
      const [bx, by] = btns[i];
      const lit = Math.abs(active - i) < 1.1;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 3.3) {
            if (dd > 2.3) px(bx + dx, by + dy, 2);
            else px(bx + dx, by + dy, (lit || (dx < 0 && dy < 0)) ? 1 : bith(bx + dx, by + dy, 6.2));
          }
        }
      }
    }

    applyOutline();
    const ai = Math.floor(active);
    if (ai < btns.length && (t % 6 < 4)) sparkle(btns[ai][0], btns[ai][1], 6);

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return denimjacket_mono;
},
function(){
const overalls_mono = (() => {
  // オーバーオール　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 112 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 2;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 3 && cx + i < S - 3) out[cy * S + cx + i] = 1;
      if (cy + i >= 3 && cy + i < S - 3) out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.2;
    const cx = 78;
    grid.fill(0);

    // 1. Shoulder straps rising over top
    for (const side of [-1, 1]) {
      for (let y = 14; y <= 44; y++) {
        const sx = cx + side * 19;
        for (let dx = -5; dx <= 5; dx++) {
          if (y <= 18) { px(sx + dx, y, bith(sx + dx, y, 10.6)); continue; }
          if (Math.abs(dx) === 5) { px(sx + dx, y, 2); continue; }
          if (Math.abs(dx) === 4) { px(sx + dx, y, (y % 5 < 3) ? 1 : 2); continue; }
          let d = 6.2 + (side === 1 && dx > 0 ? 2.4 : (dx < 0 ? -1.8 : 0));
          if (((sx + dx + y) & 3) === 0) d += 1.4;
          px(sx + dx, y, bith(sx + dx, y, d));
        }
      }
    }

    // 2. Square chest bib apron
    for (let y = 36; y <= 73; y++) {
      const hw = 23.0 + Math.max(0, (y - 61) * 1.0);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (y === 36 || y === 37 || x === x0 || x === x1) {
          px(x, y, ((x + y) % 5 < 2) ? 1 : 2); continue;
        }
        let d = 6.4 + (dx / hw) * 2.8;
        if (dx < -9 && y < 64) d -= 1.8;
        if (((x + y) & 3) === 0) d += 1.6;
        px(x, y, bith(x, y, clamp(d, 0, 13.8)));
      }
    }
    // Large signature front bib pocket with contrast topstitch
    for (let y = 45; y <= 65; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const edge = (x === cx - 12 || x === cx + 12 || y === 65);
        if (y === 45 || edge) { px(x, y, ((x + y) % 4 < 2) ? 1 : 2); continue; }
        if (y === 47) { px(x, y, 2); continue; }
        if (x === cx && y > 47 && y < 65 && (y % 4 < 2)) { px(x, y, 1); continue; }
        let d = x < cx + 2 ? 4.4 : 6.6;
        if (((x + y) & 3) === 0) d += 1.4;
        px(x, y, bith(x, y, d));
      }
    }

    // 3. Hip waist band & wide straight legs swaying softly
    for (let y = 70; y <= 140; y++) {
      if (y <= 95) {
        const hw = 26.8 + (y - 70) * 0.22;
        const u = Math.max(0, (y - 79) / 61);
        const sh = sway * 0.35 * u * u;
        const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
        for (let x = x0; x <= x1; x++) {
          const dx = x - (cx + sh);
          if (y === 72 || y === 73) { px(x, y, y === 73 ? ((x % 5 < 3) ? 1 : 2) : 2); continue; }
          if (Math.abs(dx) < 1.1 && y >= 77) { px(x, y, (y % 5 < 3) ? 1 : 2); continue; }
          // Curved hip scoop pockets
          if (y >= 74 && y <= 88 && Math.abs(Math.abs(dx) - (hw - 2.0 - (y - 74) * 0.95)) < 1.5) {
            px(x, y, (y % 4 < 2) ? 1 : 2); continue;
          }
          let d = 6.6 + (dx / hw) * 3.0;
          if (((x + y) & 3) === 0) d += 1.6;
          px(x, y, bith(x, y, clamp(d, 0, 14.0)));
        }
      } else {
        const u = (y - 95) / 45;
        const sh = sway * Math.pow(u, 1.35);
        for (const side of [-1, 1]) {
          const legCx = cx + side * (16.4 + u * 1.1) + sh;
          const hw = 15.2 - u * 0.9;
          const x0 = Math.round(legCx - hw), x1 = Math.round(legCx + hw);
          for (let x = x0; x <= x1; x++) {
            const lx = (x - legCx) / hw;
            if (x === x0 || x === x1) { px(x, y, 2); continue; }
            if (y === 131 || y === 132) { px(x, y, (x % 5 < 3) ? 1 : 2); continue; }
            let d = 6.8 + lx * 2.8 + (side === 1 ? 1.4 : -0.4);
            if (y >= 133) d += 1.6;
            if (lx < -0.35 && u < 0.7) d -= 1.8;
            if (((x + y) & 3) === 0) d += 1.6;
            px(x, y, bith(x, y, clamp(d, 0, 14.0)));
          }
        }
      }
    }

    // 4. Gleaming brass clasp buckles & hip side buttons
    const lit = (t % 24 >= 6 && t % 24 <= 12);
    for (const side of [-1, 1]) {
      const bx = cx + side * 19;
      for (let dy = -3; dy <= 5; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.abs(dx) === 4 || dy === -3 || dy === 5) px(bx + dx, 39 + dy, 2);
          else px(bx + dx, 39 + dy, (lit || (dx < 1 && dy < 2)) ? 1 : bith(bx + dx, 39 + dy, 4.8));
        }
      }
      const hx = cx + side * 27;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 3.1) px(hx + dx, 76 + dy, dd > 2.1 ? 2 : (dx < 0 && dy < 0 ? 1 : bith(hx + dx, 76 + dy, 5.2)));
        }
      }
    }

    applyOutline();
    if (lit && (t % 24 >= 8 && t % 24 <= 10)) sparkle(cx - 19, 37, 6);

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return overalls_mono;
},
function(){
const blazer_mono = (() => {
  // ブレザー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.0;
    const sheenPos = (t % 32) / 32;
    const cx = 78;
    grid.fill(0);

    // 1. Hollow dark back collar inside neck
    for (let y = 19; y <= 56; y++) {
      const hw = Math.max(1.2, 14.2 - (y - 19) * 0.96);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        px(x, y, bith(x, y, 13.6));
      }
    }

    // 2. Tailored sleeves with tiny gold cuff buttons
    for (const side of [-1, 1]) {
      for (let y = 28; y <= 116; y++) {
        const u = (y - 28) / 88;
        const sDx = sway * Math.pow(u, 1.45);
        const armCx = cx + side * (32.0 + u * 20.0) + sDx;
        const hw = 12.0 - u * 1.9;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          let d = 9.0 + lx * 2.8 + (side === 1 ? 1.4 : -0.8);
          if (lx < -0.35 && u < 0.72) d -= 2.4;
          if (((x - y) & 3) === 0 && d > 7.2) d += 1.6;
          px(x, y, bith(x, y, clamp(d, 0, 14.0)));
        }
      }
      const cbx = Math.round(cx + side * 51 + sway);
      for (const cy of [106, 111]) {
        px(cbx, cy, 1); px(cbx + 1, cy, 1); px(cbx, cy + 1, 2); px(cbx + 1, cy + 1, 2);
      }
    }

    // 3. Structured navy blazer body with tapered waist & hem split
    for (let y = 26; y <= 132; y++) {
      let hw = 28.5;
      if (y < 46) hw = 26.2 + (y - 26) * 0.85;
      else if (y < 83) hw = 33.2 - Math.sin(((y - 46) / 37) * Math.PI * 0.8) * 3.4;
      else hw = 30.0 + (y - 83) * 0.34;
      const sh = sway * 0.55 * Math.pow(Math.max(0, (y - 74) / 58), 1.4);
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        if (y <= 60 && Math.abs(dx) < Math.max(0, (62 - y) * 0.33)) continue;
        if (y >= 107 && Math.abs(dx - 1.2) < 1.5) { px(x, y, 2); continue; }
        if (y >= 62 && Math.abs(dx - 2.6) < 1.1) { px(x, y, 2); continue; }
        if (y >= 36 && y <= 94 && Math.abs(Math.abs(dx) - hw) < 1.8) { px(x, y, 2); continue; }
        // Flap hip pockets
        if (y >= 95 && y <= 102 && Math.abs(Math.abs(dx) - 19.2) <= 7.8) {
          if (y === 95) { px(x, y, 1); continue; }
          if (y >= 101 || Math.abs(Math.abs(dx) - 19.2) >= 6.8) { px(x, y, 2); continue; }
        }
        let d = 9.0 + nx * 2.6;
        if (nx < -0.35 && y < 104) d -= 2.2;
        if (((x - y) & 3) === 0 && d > 7.2) d += 1.6;
        if (((x + y) & 3) === 0 && d > 11.2) d += 1.4;
        px(x, y, bith(x, y, clamp(d, 0, 14.0)));
      }
    }

    // 4. Crisp notched navy lapels
    for (const side of [-1, 1]) {
      for (let y = 21; y <= 65; y++) {
        const k = (y - 21) / 44;
        const inner = cx + side * Math.max(1.2, (1 - k) * 12.2);
        const outer = cx + side * (13.6 + (y < 43 ? (y - 21) * 0.88 : (65 - y) * 0.96));
        const x0 = Math.round(Math.min(inner, outer)), x1 = Math.round(Math.max(inner, outer));
        for (let x = x0; x <= x1; x++) {
          if (x === x0 || x === x1 || x === x0 + 1 || x === x1 - 1) { px(x, y, 2); continue; }
          let d = side === -1 ? 6.2 : 7.8;
          if (side === -1 && Math.abs(x - x0) < 4) d = 2.0; // crisp sunlit lapel edge
          if (((x - y) & 3) === 0) d += 1.2;
          px(x, y, bith(x, y, d));
        }
      }
    }

    // 5. Left chest heraldic shield crest emblem (no letters)
    const ex = cx + 15, ey = 60;
    for (let dy = -8; dy <= 10; dy++) {
      const sw = dy < 2 ? 7.5 : 7.5 - (dy - 2) * 0.92;
      for (let dx = -Math.round(sw); dx <= Math.round(sw); dx++) {
        const rim = Math.abs(dx) >= sw - 1.5 || dy <= -6.8 || dy >= 8.5;
        if (rim) px(ex + dx, ey + dy, 1);
        else px(ex + dx, ey + dy, ((dx > 0) !== (dy > 0)) ? 2 : bith(ex + dx, ey + dy, 4.2));
      }
    }

    // 6. Two gleaming gold front buttons with diagonal white sheen sweep
    const btns = [70, 89];
    for (let i = 0; i < btns.length; i++) {
      const by = btns[i], bx = cx - 2;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd > 5.4) continue;
          if (dd > 4.2) { px(bx + dx, by + dy, 2); continue; }
          const bDiag = i * 0.35 + (dx + dy + 10) * 0.03;
          const bright = Math.abs(sheenPos - (bDiag + 0.08)) < 0.14;
          px(bx + dx, by + dy, bright ? 1 : bith(bx + dx, by + dy, (dx + dy > 2) ? 7.2 : (dx < 0 && dy < 0 ? 0.6 : 3.2)));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blazer_mono;
},
function(){
const sailoruniform_mono = (() => {
  // セーラー服　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.5;
    const cornerFlap = Math.round(Math.sin(ph - 0.3) * 2.6);
    const cx = 78;
    grid.fill(0);

    // 1. Crisp white sailor sleeves with navy double-striped cuffs
    for (const side of [-1, 1]) {
      for (let y = 30; y <= 111; y++) {
        const u = (y - 30) / 81;
        const sDx = sway * 0.55 * u * u;
        const armCx = cx + side * (32.0 + u * 19.6) + sDx;
        const hw = 12.2 - u * 1.9;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 95) {
            if (y === 95) { px(x, y, 2); continue; }
            const stripe = (y >= 99 && y <= 101) || (y >= 105 && y <= 107);
            px(x, y, stripe ? (lx > 0.38 ? bith(x, y, 3.6) : 1) : bith(x, y, lx > 0.35 ? 11.4 : 8.6));
          } else {
            let d = 0.6 + (lx + 1) * 0.9 + (side === 1 ? 1.4 : 0);
            if (lx > 0.52) d += 3.2;
            px(x, y, bith(x, y, clamp(d, 0, 12.0)));
          }
        }
      }
    }

    // 2. White boxy blouse torso
    for (let y = 26; y <= 122; y++) {
      const u = (y - 26) / 96;
      const sh = sway * 0.3 * u * u;
      const hw = 31.2 + u * 3.4;
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        if (y === 122) { px(x, y, 2); continue; }
        let d = 0.6 + (nx + 1) * 1.0 + (y > 114 ? 2.4 : 0);
        if (nx > 0.56) d += 2.8;
        if (nx < -0.35 && y < 102) d = 0.0;
        if ((Math.abs(dx - 18.5) < 1.2 || Math.abs(dx + 17.5) < 1.2) && y > 70) d = 12.5;
        // Breast pocket
        if (y >= 79 && y <= 94 && dx >= 11 && dx <= 24) {
          if (y === 79) { px(x, y, 2); continue; }
          if (dx === 11 || dx === 24 || y === 94) d = 7.2;
        }
        px(x, y, bith(x, y, clamp(d, 0, 12.8)));
      }
    }

    // 3. Large iconic dark navy sailor collar with crisp double white stripes
    for (let y = 21; y <= 72; y++) {
      const u = (y - 21) / 51;
      const outerW = 34.0 + Math.sin(u * Math.PI * 0.7) * 8.4 - (y > 51 ? (y - 51) * 2.65 : 0);
      const lift = y > 50 ? Math.round(cornerFlap * ((y - 50) / 22)) : 0;
      for (let x = Math.round(cx - outerW); x <= Math.round(cx + outerW); x++) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        const vOpen = Math.max(0, (67 - y) * 0.34);
        if (y < 67 && adx < vOpen) {
          px(x, y, bith(x, y, y < 32 ? 11.4 : (dx > 2 ? 3.2 : 0.4)));
          continue;
        }
        const edgeOut = outerW - adx;
        const py = y - lift;
        if (edgeOut < 2.2) { px(x, py, 2); continue; }
        const s1 = edgeOut >= 4.0 && edgeOut <= 6.2 && y >= 34;
        const s2 = edgeOut >= 9.0 && edgeOut <= 11.2 && y >= 36;
        if (s1 || s2) { px(x, py, dx > 16 ? bith(x, py, 2.8) : 1); continue; }
        let d = dx > 18 ? 11.4 : (dx < -14 && y < 52 ? 7.2 : 9.2);
        if (((x - py) & 3) === 0 && d > 7.5) d += 1.5;
        px(x, py, bith(x, py, clamp(d, 0, 14.0)));
      }
    }

    // 4. Crimson-red sailor scarf knot & swaying tails
    for (let j = 0; j < 38; j++) {
      const u = j / 37;
      const tailDx = sway * Math.pow(u, 1.35) * 1.15;
      const lx = cx - 4.8 - u * 9.8 + tailDx;
      const rx = cx + 4.8 + u * 9.8 + tailDx * 1.15;
      const hw = 4.6 + (1 - u) * 1.6;
      for (let w = -Math.round(hw); w <= Math.round(hw); w++) {
        const edge = Math.abs(w) >= hw - 0.8 || j === 37;
        px(lx + w, 71 + j, edge ? 2 : bith(lx + w, 71 + j, w < -1 ? 2.4 : (w > 2 ? 7.2 : 4.8)));
        px(rx + w, 71 + j, edge ? 2 : bith(rx + w, 71 + j, w < -1 ? 4.4 : 7.8));
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const m = Math.abs(dx) * 0.72 + Math.abs(dy);
        if (m <= 8.2) {
          px(cx + dx, 67 + dy, m > 6.4 ? 2 : bith(cx + dx, 67 + dy, dy < -1 ? 1.8 : (dy > 2 ? 7.8 : 4.8)));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sailoruniform_mono;
},
function(){
const raincoat_mono = (() => {
  // レインコート　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 112 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.4;
    const sheenX = 68 + ((t / N) * 140) % 140 - 38;
    const cx = 78;
    grid.fill(0);

    // 1. Plump rounded vinyl rain hood
    for (let y = 14; y <= 46; y++) {
      const u = (y - 14) / 32;
      const hw = 12.2 + Math.sin(u * Math.PI * 0.72) * 18.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y >= 23 && y <= 43 && ((dx / 15.2) ** 2 + ((y - 34) / 13.5) ** 2 <= 1.0)) {
          px(x, y, bith(x, y, y > 37 ? 10.6 : 13.2));
          continue;
        }
        const diag = x + y * 0.6;
        if (Math.abs(diag - sheenX) < 7.5 && dx < 7) { px(x, y, 1); continue; }
        px(x, y, bith(x, y, clamp(2.8 + (dx / hw) * 3.0 + (y > 41 ? 2.4 : 0), 0, 11.5)));
      }
    }

    // 2. Vinyl raincoat sleeves
    for (const side of [-1, 1]) {
      for (let y = 41; y <= 108; y++) {
        const u = (y - 41) / 67;
        const sDx = sway * 0.45 * u * u;
        const armCx = cx + side * (28.0 + u * 19.0) + sDx;
        const hw = 11.2 - u * 1.6;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 100 && y <= 102) { px(x, y, 2); continue; }
          const diag = x + y * 0.45;
          if (Math.abs(diag - sheenX) < 6.5 && lx < 0.25) { px(x, y, 1); continue; }
          px(x, y, bith(x, y, clamp(2.6 + lx * 2.8 + (side === 1 ? 1.2 : 0), 0, 11.0)));
        }
      }
    }

    // 3. Flared glossy yellow vinyl body with smooth white reflection band
    for (let y = 39; y <= 140; y++) {
      const u = (y - 39) / 101;
      const hw = 27.0 + Math.pow(u, 1.1) * 17.5;
      const sh = sway * Math.pow(u, 1.5);
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        if (y === 140 || y === 136) { px(x, y, 2); continue; }
        if (Math.abs(dx - 1.8) < 1.3) { px(x, y, 2); continue; }
        const diag = x + y * 0.38;
        if (Math.abs(diag - sheenX) < 7.8 && y < 134 && nx < 0.58) {
          px(x, y, Math.abs(diag - sheenX) < 4.5 ? 1 : bith(x, y, 1.4));
          continue;
        }
        let d = 2.6 + nx * 3.0;
        if (nx > 0.58) d += 2.6;
        if (nx < -0.45 && y < 124) d = 0.6;
        if ((Math.abs(nx - 0.35) < 0.045 || Math.abs(nx + 0.38) < 0.045) && y > 78) d = 9.0;
        px(x, y, bith(x, y, clamp(d, 0, 12.0)));
      }
    }

    // 4. Two big flapped front pockets
    const pShift = Math.round(sway * 0.38);
    for (const side of [-1, 1]) {
      const px0 = side === -1 ? cx - 27 + pShift : cx + 9 + pShift;
      for (let y = 90; y <= 113; y++) {
        for (let x = px0; x <= px0 + 18; x++) {
          if (x === px0 || x === px0 + 18 || y === 113 || y === 97) { px(x, y, 2); continue; }
          if (y === 91 || y === 92) { px(x, y, 1); continue; }
          px(x, y, bith(x, y, side === -1 ? 2.4 : 4.2));
        }
      }
      // Pocket snap dot
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 2.3) px(px0 + 9 + dx, 94 + dy, dd > 1.4 ? 2 : 1);
        }
      }
    }

    // 5. Center placket glossy white snap buttons
    for (const by of [50, 68, 86, 104, 122]) {
      const u = (by - 39) / 101;
      const bx = Math.round(cx + sway * Math.pow(u, 1.5) - 2);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 3.1) px(bx + dx, by + dy, dd > 2.0 ? 2 : 1);
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raincoat_mono;
},
function(){
const polo_mono = (() => {
  // ポロシャツ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const collarLift = Math.round(Math.sin(ph) * 2.5);
    const cx = 78;
    grid.fill(0);

    // 1. Inside back neck cavity
    for (let y = 24; y <= 37; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) px(x, y, bith(x, y, 12.6));
    }

    // 2. Short sleeves angled out with crisp white cuff stripes
    for (const side of [-1, 1]) {
      for (let y = 36; y <= 79; y++) {
        const u = (y - 36) / 43;
        const armCx = cx + side * (35.0 + u * 19.2);
        const hw = 12.8 - u * 1.5;
        const x0 = Math.round(armCx - hw), x1 = Math.round(armCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - armCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y >= 71 && y <= 74) {
            px(x, y, (y === 71 || y === 74) ? 2 : (lx > 0.38 ? bith(x, y, 3.0) : 1));
            continue;
          }
          let d = 6.8 + lx * 2.8 + (side === 1 ? 1.4 : -0.8);
          if (((x + y) & 1) === 0 && d > 5.0 && d < 10.5) d += 1.0; // pique cotton texture
          px(x, y, bith(x, y, clamp(d, 0, 13.8)));
        }
      }
    }

    // 3. Polo torso with subtle left-to-right hem wave
    for (let y = 34; y <= 130; y++) {
      const u = (y - 34) / 96;
      const hw = 33.8 + (y < 51 ? (y - 34) * 0.22 : -Math.sin(u * Math.PI * 0.8) * 1.2);
      const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const waveCut = y > 112 ? Math.round(Math.sin(ph - nx * 3.8) * 3.0 * Math.pow((y - 112) / 18, 1.3)) : 0;
        const py = y - waveCut;
        if (py > 131) continue;
        if (y >= 39 && y <= 79 && Math.abs(Math.abs(dx) - 33.2) < 1.6) { px(x, py, 2); continue; }
        let d = 6.8 + nx * 2.6 + (py >= 125 ? 2.4 : 0);
        if (nx < -0.35 && y < 102) d -= 1.8;
        // Fine pique weave pattern
        if ((x & 1) === 0 && (y & 1) === 0) d += 1.4;
        // Side vent slits at hem
        if (y >= 119 && Math.abs(Math.abs(dx) - hw + 1.4) < 1.8) { px(x, py, 2); continue; }
        px(x, py, bith(x, py, clamp(d, 0, 14.0)));
      }
    }

    // 4. Short front placket + two crisp white buttons
    for (let y = 43; y <= 68; y++) {
      px(cx - 5, y, 2); px(cx + 5, y, 2);
      for (let x = cx - 4; x <= cx + 4; x++) px(x, y, bith(x, y, x < cx ? 6.0 : 8.2));
    }
    for (const by of [51, 61]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 2.6) px(cx + dx, by + dy, dd > 1.7 ? 2 : 1);
        }
      }
    }

    // 5. Ribbed fold-down collar lifting subtly
    for (const side of [-1, 1]) {
      for (let y = 24; y <= 46; y++) {
        const k = (y - 24) / 22;
        const xa = cx + side * (4.5 + k * 1.0);
        const xb = cx + side * (19.5 + k * 5.2);
        const x0 = Math.round(Math.min(xa, xb)), x1 = Math.round(Math.max(xa, xb));
        for (let x = x0; x <= x1; x++) {
          const isTip = Math.abs(x - xb) < 5 && y >= 39;
          const py = y - (isTip ? collarLift : 0);
          if (y === 46 || x === x0 || x === x1) { px(x, py, 2); continue; }
          px(x, py, bith(x, py, side === -1 ? 4.8 : 7.8));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polo_mono;
},
function(){
const tanktop_mono = (() => {
  // タンクトップ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 110 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.2;
    const lightY = 38 + ((t / N) * 116) % 116 - 18;
    const cx = 78;
    grid.fill(0);

    // 1. Inside back neck scoop
    for (let y = 21; y <= 40; y++) {
      for (let x = cx - 20; x <= cx + 20; x++) {
        px(x, y, bith(x, y, 10.6));
      }
    }

    // 2. Wide shoulder straps & vertical-ribbed tank top body
    for (let y = 18; y <= 136; y++) {
      let hw;
      if (y < 52) {
        const au = (y - 18) / 34;
        hw = 34.0 + Math.pow(au, 2.2) * 7.2;
      } else {
        hw = 41.2 - Math.sin(((y - 52) / 84) * Math.PI * 0.85) * 4.2;
      }
      const sh = sway * Math.pow(Math.max(0, (y - 74) / 62), 1.45);
      const x0 = Math.round(cx - hw + sh), x1 = Math.round(cx + hw + sh);
      for (let x = x0; x <= x1; x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        const neckHalf = y < 47 ? 19.8 - Math.pow((y - 18) / 29, 2.0) * 16.0 : -1;
        if (y < 47 && Math.abs(dx) < neckHalf) continue;
        const hemCut = Math.round(nx * nx * -3.5);
        if (y > 134 + hemCut) continue;

        const isTrim = (y < 50 && Math.abs(Math.abs(dx) - neckHalf) < 3.0) ||
                       (y < 52 && Math.abs(Math.abs(dx) - hw) < 3.0) ||
                       (y >= 130 + hemCut);
        if (isTrim) {
          if (y === 130 + hemCut || (y < 50 && Math.abs(Math.abs(dx) - neckHalf) > 2.0 && Math.abs(Math.abs(dx) - neckHalf) < 3.0)) {
            px(x, y, 2); continue;
          }
          px(x, y, bith(x, y, nx > 0.45 ? 5.6 : 1.0));
          continue;
        }
        const rib = Math.sin(dx * 0.72);
        if (rib < -0.78) { px(x, y, 2); continue; }
        let d = 3.2 + nx * 2.6 - rib * 2.2;
        const distLight = Math.abs((y + dx * 0.2) - lightY);
        if (distLight < 13.0 && rib > 0.1 && nx < 0.48) {
          d = distLight < 5.5 ? 0.0 : d - 2.2;
        }
        px(x, y, bith(x, y, clamp(d, 0, 12.8)));
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tanktop_mono;
}
]);
