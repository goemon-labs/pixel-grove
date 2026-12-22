window.pixelBatch("3681-16bit",[
function(){
const cardbooster_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 outline
    [22, 34, 72],     // 2 foil navy deep
    [38, 60, 122],    // 3 foil navy mid
    [76, 108, 182],   // 4 foil navy light
    [186, 134, 24],   // 5 gold deep
    [248, 202, 58],   // 6 gold mid
    [255, 242, 146],  // 7 gold bright
    [255, 255, 255],  // 8 pure white glint
    [252, 118, 168],  // 9 holo pink
    [112, 232, 255],  // 10 holo cyan
    [134, 248, 152],  // 11 holo mint
    [255, 224, 96],   // 12 holo gold
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Phase: closed foil pack -> top seal parts open -> rainbow holographic card corner peeks out -> settles back!
    let peek = 0;
    if (t >= 6 && t <= 16) {
      peek = Math.round(((t - 6) / 10) * 10);
    } else if (t > 16 && t <= 28) {
      peek = 10;
    } else if (t > 28 && t <= 38) {
      peek = Math.round((1 - (t - 28) / 10) * 10);
    }

    // Back peeking rainbow foil rare card!
    if (peek > 0) {
      for (let y = 18 - peek; y <= 24; y++) {
        for (let x = 25; x <= 51; x++) {
          const band = Math.floor((x + y - t * 0.7) / 4) % 4;
          const cols = [9, 10, 11, 12];
          let c = cols[(band + 4) % 4];
          if (y === 18 - peek || x === 25 || x === 51) c = 8; // crisp silver-white rare card rim!
          px(tmp, x, y, c);
        }
      }
      commitOutline();
    }

    // Glossy crimped navy-and-gold booster foil pack body!
    const topOpen = peek > 2 ? 2 : 0;
    for (let y = 14 + topOpen; y <= 63; y++) {
      for (let x = 19; x <= 54; x++) {
        // Serrated foil zigzag top & bottom crimp cuts!
        if (y === 14 + topOpen && ((x - 19) % 4 === 1 || (x - 19) % 4 === 2)) continue;
        if (y === 63 && ((x - 19) % 4 === 1 || (x - 19) % 4 === 2)) continue;
        let c = 3;
        if (y <= 20 + topOpen || y >= 57) {
          // Metallic gold crimped foil ends with vertical crimp grooves!
          c = ((x % 2 === 0) ? 6 : 5);
          if (x < 26) c = 7;
          if (y === 20 + topOpen || y === 57) c = 1;
        } else {
          // Sleek deep navy foil body with glossy diagonal sheen sweep!
          const diag = (x + y - t * 2.2);
          if (x < 23 || y < 24) c = 4;
          else if (x > 50 || y > 53) c = 2;
          if (Math.abs((x - y) + 12) < 5) c = 4;
          if (peek > 4 && Math.abs(diag % 46) < 3) c = 8;
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Ornate golden diamond emblem stamped in pack center (NO text!)
    const cx = 37, cy = 39;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const manh = Math.abs(dx) + Math.abs(dy);
        if (manh > 11) continue;
        let c = manh > 9 ? 5 : (manh > 7 ? 7 : 6);
        if (manh <= 5) c = dx + dy < 0 ? 4 : 2;
        if (manh <= 2) c = 8;
        px(main, cx + dx, cy + dy, c);
      }
    }
    // Gold vertical side pin stripes framing the foil pack
    for (let y = 23; y <= 55; y++) {
      px(main, 22, y, 6);
      px(main, 51, y, 5);
    }

    // Crisp sparkle star right over peeking rainbow card edge!
    if (peek >= 8) {
      const sx = 46, sy = 15 - Math.round(peek * 0.4);
      px(main, sx, sy, 8);
      px(main, sx - 2, sy, 12); px(main, sx + 2, sy, 12);
      px(main, sx, sy - 2, 8); px(main, sx, sy + 2, 8);
      px(main, sx - 1, sy, 8); px(main, sx + 1, sy, 8);
      px(main, sx, sy - 1, 8); px(main, sx, sy + 1, 8);
    }

    flush();
    return canvas;
  };
})();
return cardbooster_16bit;
},
function(){
const dominochain_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [164, 24, 38],    // 2 red deep
    [232, 52, 62],    // 3 red mid
    [255, 134, 130],  // 4 red light
    [186, 78, 20],    // 5 orange deep
    [244, 134, 34],   // 6 orange mid
    [255, 194, 92],   // 7 orange light
    [194, 142, 20],   // 8 yellow deep
    [252, 212, 48],   // 9 yellow mid
    [255, 244, 146],  // 10 yellow light
    [26, 132, 68],    // 11 green deep
    [54, 190, 96],    // 12 green mid
    [138, 238, 152],  // 13 green light
    [26, 82, 182],    // 14 blue deep
    [58, 146, 246],   // 15 blue mid
    [146, 214, 255],  // 16 blue light
    [255, 255, 255],  // 17 white glint
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawDomino(bx, by, angle, deep, mid, light) {
    // Rotate chunky 3D domino slab (width 7, height 27) around bottom-right base pivot!
    tmp.fill(0);
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const W = 7, H = 27;
    for (let ly = -H; ly <= 0; ly += 0.5) {
      for (let lx = -W; lx <= 2; lx += 0.5) {
        const wx = bx + lx * cosA - ly * sinA;
        const wy = by + lx * sinA + ly * cosA;
        let c = mid;
        if (lx > 0) c = deep; // extruded 3D side edge!
        else if (lx < -5 || ly < -H + 2) c = light;
        else if (Math.abs(ly + H * 0.5) < 0.9) c = deep; // subtle center divider line (no numbers!)
        if (lx < -5 && ly < -H + 3) c = 17;
        px(tmp, wx, wy, c);
      }
    }
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 5 dominoes gently curving in perspective arc (red -> orange -> yellow -> green -> blue)
  const tiles = [
    { x: 16, y: 50, d: 2, m: 3, l: 4, delay: 0 },
    { x: 26, y: 54, d: 5, m: 6, l: 7, delay: 4 },
    { x: 37, y: 56, d: 8, m: 9, l: 10, delay: 8 },
    { x: 48, y: 54, d: 11, m: 12, l: 13, delay: 12 },
    { x: 58, y: 50, d: 14, m: 15, l: 16, delay: 16 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Draw right-to-left? No, draw left-to-right so falling domino leans against the next!
    for (let i = 0; i < tiles.length; i++) {
      const d = tiles[i];
      let lean = 0;
      const maxLean = i === 4 ? 0.85 : 0.56;
      if (t <= 26) {
        const u = Math.max(0, Math.min(1, (t - d.delay) / 8));
        lean = u * u * maxLean;
      } else {
        const revDelay = (4 - i) * 3;
        const u = Math.max(0, Math.min(1, (t - 26 - revDelay) / 8));
        lean = (1 - u * u) * maxLean;
      }
      drawDomino(d.x, d.y, lean, d.d, d.m, d.l);
    }

    flush();
    return canvas;
  };
})();
return dominochain_16bit;
},
function(){
const colorcardgame_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 40],     // 1 outline
    [206, 214, 232],  // 2 card white border shade
    [252, 253, 255],  // 3 card white border bright
    [164, 24, 38],    // 4 red deep
    [232, 52, 62],    // 5 red mid
    [255, 134, 130],  // 6 red light
    [26, 82, 182],    // 7 blue deep
    [58, 146, 246],   // 8 blue mid
    [146, 214, 255],  // 9 blue light
    [194, 142, 20],   // 10 yellow deep
    [252, 212, 48],   // 11 yellow mid
    [255, 244, 148],  // 12 yellow light
    [26, 134, 68],    // 13 green deep
    [56, 194, 98],    // 14 green mid
    [138, 240, 154],  // 15 green light
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawCard(cx, cy, angle, deep, mid, light) {
    tmp.fill(0);
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const hw = 10, hh = 15;
    for (let y = cy - 22; y <= cy + 22; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) continue;
        // Rounded card corners
        const rx = Math.max(0, Math.abs(lx) - (hw - 2.5));
        const ry = Math.max(0, Math.abs(ly) - (hh - 2.5));
        if (rx * rx + ry * ry > 6.5) continue;
        let c = 3;
        if (Math.abs(lx) > hw - 1.8 || Math.abs(ly) > hh - 1.8) {
          c = (lx + ly > 8) ? 2 : 3;
        } else {
          c = mid;
          if (lx < -5 || ly < -10) c = light;
          else if (lx > 5 || ly > 10) c = deep;
          // Crisp tilted glossy white center oval emblem (NO numbers!)
          const od = Math.hypot((lx + ly * 0.25) / 5.4, (ly - lx * 0.15) / 7.5);
          if (od < 1.0 && od > 0.72) c = 3;
          else if (od <= 0.72) c = (lx + ly < -2) ? light : mid;
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const sway = Math.sin((t / N) * Math.PI * 2) * 0.04;
    // Fan of 5 colorful rounded playing cards (back to front!)
    const fan = [
      { cx: 21, cy: 43, a: -0.46 + sway, d: 4, m: 5, l: 6 },
      { cx: 28, cy: 39, a: -0.22 + sway, d: 13, m: 14, l: 15 },
      { cx: 37, cy: 38, a: 0.0 + sway, d: 10, m: 11, l: 12 },
      { cx: 46, cy: 39, a: 0.22 + sway, d: 4, m: 5, l: 6 },
      { cx: 52, cy: 42, a: 0.44 + sway, d: 7, m: 8, l: 9 }
    ];

    // Animation: front-most BLUE card pops UP, slips smoothly BEHIND card 4, then returns cleanly to front!
    let blueLift = 0, blueBehind = false, blueShiftX = 0;
    if (t >= 6 && t <= 16) {
      const u = (t - 6) / 10;
      blueLift = Math.sin(u * Math.PI) * 14;
      blueShiftX = -u * 5;
    } else if (t > 16 && t <= 28) {
      blueBehind = true;
      blueLift = 5 - Math.abs((t - 22) / 6) * 5;
      blueShiftX = -5;
    } else if (t > 28 && t <= 38) {
      const u = (t - 28) / 10;
      blueLift = Math.sin(u * Math.PI) * 11;
      blueShiftX = -(1 - u) * 5;
    }

    if (blueBehind) {
      const b = fan[4];
      drawCard(Math.round(b.cx + blueShiftX), Math.round(b.cy - blueLift), b.a - 0.14, b.d, b.m, b.l);
    }

    for (let i = 0; i < 4; i++) {
      const c = fan[i];
      drawCard(c.cx, c.cy, c.a, c.d, c.m, c.l);
    }

    if (!blueBehind) {
      const b = fan[4];
      drawCard(Math.round(b.cx + blueShiftX), Math.round(b.cy - blueLift), b.a, b.d, b.m, b.l);
    }

    flush();
    return canvas;
  };
})();
return colorcardgame_16bit;
},
function(){
const bingocage_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 34],     // 1 outline
    [40, 42, 60],     // 2 black metal stand deep
    [72, 76, 102],    // 3 black metal stand mid
    [116, 124, 154],  // 4 stand highlight
    [146, 158, 184],  // 5 silver cage deep
    [206, 216, 236],  // 6 silver cage mid
    [252, 254, 255],  // 7 pure white glint
    [164, 24, 38],    // 8 red ball/grip deep
    [234, 52, 62],    // 9 red ball/grip mid
    [255, 134, 130],  // 10 red light
    [42, 128, 236],   // 11 blue ball
    [252, 210, 52],   // 12 yellow ball
    [54, 194, 98],    // 13 green ball
    [248, 118, 168],  // 14 pink ball
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawBall(cx, cy, c, outline = false) {
    const target = outline ? tmp : main;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 5) continue;
        px(target, Math.round(cx) + dx, Math.round(cy) + dy, (dx === -1 && dy === -1) ? 7 : c);
      }
    }
    if (outline) commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const balls = [
    { a: 0.4, r: 9, c: 9 },
    { a: 1.5, r: 8, c: 11 },
    { a: 2.6, r: 10, c: 12 },
    { a: 3.7, r: 8, c: 13 },
    { a: 4.8, r: 9, c: 14 },
    { a: 5.5, r: 5, c: 11 },
    { a: 0.9, r: 4, c: 12 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const cx = 33, cy = 31, R = 17;
    const rot = (t / N) * Math.PI * 2;

    // Back silver cage rim shadow rings
    for (let a = 0; a < Math.PI * 2; a += 0.14) {
      px(main, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 5);
    }

    // Sturdy matte-black metal base frame & side support posts
    rect(tmp, 13, 56, 53, 62, 2);
    rect(tmp, 15, 53, 51, 56, 3);
    rect(tmp, 13, 30, 17, 56, 3);
    rect(tmp, 49, 30, 53, 56, 2);
    commitOutline();
    line(main, 14, 56, 52, 56, 4);
    line(main, 14, 31, 14, 55, 4);

    // Silver back wire cage ribs
    for (let i = 0; i < 6; i++) {
      const a = rot + i * (Math.PI / 3);
      const sx = Math.cos(a) * (R - 1);
      const sy = Math.sin(a) * (R - 1);
      line(main, cx - sx * 0.4, cy - sy * 0.4, cx + sx, cy + sy, 5);
    }

    // Colorful round bingo balls tumbling inside the spinning wire cage!
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const ba = b.a + rot * (i % 2 === 0 ? 1.5 : 1.0);
      // Gravity pulls balls mostly toward lower half of cage!
      const bx = cx + Math.cos(ba) * b.r;
      const by = cy + 3 + Math.sin(ba) * b.r * 0.78;
      drawBall(bx, by, b.c, true);
    }

    // Front rotating silver spherical wire-mesh drum rings!
    tmp.fill(0);
    for (let y = cy - R; y <= cy + R; y++) {
      for (let x = cx - R; x <= cx + R; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (Math.abs(d - R) <= 1.45) {
          px(tmp, x, y, (x + y < cx + cy) ? 6 : 5);
        }
      }
    }
    commitOutline();
    // Crisp interior specular sheen dots along upper-left rim
    for (let a = Math.PI * 0.9; a <= Math.PI * 1.45; a += 0.16) {
      px(main, Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), 7);
    }
    // Rotating curved meridian mesh bands
    for (let i = 0; i < 4; i++) {
      const a = rot + i * (Math.PI / 4);
      const amp = Math.cos(a) * R;
      for (let deg = -Math.PI / 2; deg <= Math.PI / 2; deg += 0.12) {
        const mx = Math.round(cx + Math.cos(deg) * amp);
        const my = Math.round(cy + Math.sin(deg) * R);
        px(main, mx, my, (i === 0 ? 6 : 5));
      }
    }
    // Horizontal cross-wire bands
    for (const dy of [-7, 0, 7]) {
      const hw = Math.sqrt(Math.max(0, R * R - dy * dy));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if ((x & 1) === 0) px(main, x, cy + dy, 5);
      }
    }

    // Center axle pin
    rect(main, cx - 2, cy - 2, cx + 2, cy + 2, 1);
    rect(main, cx - 1, cy - 1, cx + 1, cy + 1, 7);

    // Right-side rotating silver crank arm with bright RED handle grip!
    const crankA = rot + 0.4;
    const armX = Math.round(54 + Math.cos(crankA) * 7);
    const armY = Math.round(31 + Math.sin(crankA) * 9);
    line(tmp, 51, 31, armX, armY, 6);
    line(tmp, 51, 30, armX, armY - 1, 7);
    rect(tmp, armX, armY - 1, armX + 4, armY + 1, 9);
    px(tmp, armX + 1, armY - 1, 10);
    px(tmp, armX + 4, armY + 1, 8);
    commitOutline();

    // Curved front silver catch chute tray
    rect(tmp, 22, 48, 44, 54, 6);
    commitOutline();
    rect(main, 23, 49, 43, 52, 2);
    line(main, 23, 48, 43, 48, 7);

    // One shiny RED ball tumbles out into the front tray scoop and rolls back!
    if (t >= 16 && t <= 39) {
      let rx = 33, ry = 49;
      if (t <= 22) {
        const u = (t - 16) / 6;
        rx = 33 + u * 5;
        ry = 44 + u * u * 7;
      } else if (t <= 32) {
        rx = 38;
        ry = 51;
      } else {
        const u = (t - 32) / 7;
        rx = 38 - u * 5;
        ry = 51 - Math.sin(u * Math.PI) * 3;
      }
      drawBall(rx, ry, 9, true);
    }

    flush();
    return canvas;
  };
})();
return bingocage_16bit;
},
function(){
const dartarcade_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 30],     // 1 outline
    [34, 38, 56],     // 2 cabinet black deep
    [58, 64, 90],     // 3 cabinet black mid
    [94, 104, 138],   // 4 cabinet highlight
    [24, 114, 224],   // 5 neon blue deep
    [68, 178, 255],   // 6 neon blue bright
    [176, 236, 255],  // 7 neon blue white-hot
    [224, 46, 56],    // 8 target red
    [40, 176, 86],    // 9 target green
    [244, 236, 214],  // 10 target cream
    [28, 30, 44],     // 11 target black
    [252, 214, 58],   // 12 lamp yellow
    [255, 255, 255],  // 13 pure white flash
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Tall sleek black electronic dart machine cabinet!
    rect(tmp, 19, 8, 54, 65, 2);
    rect(tmp, 17, 59, 56, 65, 2); // flared lower stand foot
    commitOutline();

    // Beveled inner face
    rect(main, 21, 10, 52, 63, 3);
    rect(main, 22, 47, 51, 61, 2); // lower cabinet front door panel
    // Decorative blank blue control bezel bar
    rect(main, 24, 48, 49, 52, 5);
    rect(main, 26, 49, 31, 51, 8); // tiny red button
    rect(main, 35, 49, 40, 51, 12); // tiny yellow button
    rect(main, 43, 49, 47, 51, 9); // tiny green button

    // Glowing electric-blue neon trim strips framing both vertical sides + top!
    const neonPulse = (t >= 10 && t <= 26 && (t % 2 === 0)) ? 7 : 6;
    for (let y = 10; y <= 63; y++) {
      px(main, 20, y, neonPulse);
      px(main, 53, y, neonPulse);
    }
    for (let x = 20; x <= 53; x++) {
      px(main, x, 9, neonPulse);
    }

    // 3 small top indicator lamps (red, yellow, green) lighting up sequentially!
    const lamps = [
      { x: 29, on: t >= 12 && t <= 32, c: 8 },
      { x: 37, on: t >= 18 && t <= 32, c: 12 },
      { x: 45, on: t >= 24 && t <= 32, c: 9 }
    ];
    rect(main, 24, 12, 49, 17, 1);
    for (const l of lamps) {
      rect(main, l.x - 2, 13, l.x + 2, 16, l.on ? l.c : 2);
      if (l.on) {
        px(main, l.x - 1, 13, 13);
        px(main, l.x, 14, 13);
      }
    }

    // Upper circular electronic dart target board!
    const cx = 37, cy = 32, R = 12.5;
    const pulseR = t <= 22 ? (t / 22) * 14 : -1;
    for (let y = cy - 13; y <= cy + 13; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 0.8) continue;
        if (d > R - 0.6) {
          px(main, x, y, 1);
          continue;
        }
        const a = Math.atan2(dy, dx);
        const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12) % 2;
        let c;
        if (d < 2.2) c = 8; // bullseye red
        else if (d < 3.6) c = 9; // bull ring green
        else if (Math.abs(d - 7.0) < 1.1 || Math.abs(d - 10.6) < 1.1) c = seg === 0 ? 8 : 9;
        else c = seg === 0 ? 10 : 11;
        // Expanding cyan-white ring glow sweeping outward from bullseye!
        if (pulseR >= 0 && Math.abs(d - pulseR) < 1.15) {
          c = (pulseR < 6) ? 13 : 7;
        }
        px(main, x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return dartarcade_16bit;
},
function(){
const gamecartridge_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 42],     // 1 outline
    [134, 142, 162],  // 2 gray plastic deep
    [186, 194, 212],  // 3 gray plastic mid
    [232, 238, 248],  // 4 gray plastic light
    [40, 126, 222],   // 5 label sky blue deep
    [98, 192, 255],   // 6 label sky blue light
    [238, 108, 34],   // 7 label orange deep
    [255, 178, 66],   // 8 label orange light
    [255, 236, 126],  // 9 label sun yellow
    [186, 134, 24],   // 10 gold pin deep
    [248, 206, 60],   // 11 gold pin mid
    [255, 246, 152],  // 12 gold pin bright
    [255, 255, 255],  // 13 pure white shine
    [38, 42, 62],     // 14 dark pin slot recess
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Gentle cheerful hop!
    const hop = Math.round(Math.max(0, Math.sin((t / 20) * Math.PI)) * 5);
    const yOff = 2 - hop;

    // Classic rounded-corner gray plastic retro cartridge silhouette!
    for (let y = 14 + yOff; y <= 60 + yOff; y++) {
      for (let x = 11; x <= 62; x++) {
        // Slightly notched bottom-center neck holding gold PCB pins
        const relY = y - yOff;
        if (relY > 52 && (x < 16 || x > 57)) continue;
        // Rounded top corners
        const cx = x < 16 ? 16 - x : (x > 57 ? x - 57 : 0);
        const cy = relY < 19 ? 19 - relY : 0;
        if (cx * cx + cy * cy > 25) continue;
        let c = 3;
        if (relY <= 16 || x <= 13) c = 4;
        else if (relY >= 58 || x >= 59) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Molded horizontal side grip ridges!
    for (let i = 0; i < 4; i++) {
      const ry = 20 + i * 4 + yOff;
      rect(main, 12, ry, 17, ry + 1, 2);
      rect(main, 56, ry, 61, ry + 1, 2);
      px(main, 12, ry, 4);
    }

    // Top recessed oval banner bar (blank sleek plastic groove, NO text!)
    rect(main, 22, 16 + yOff, 51, 20 + yOff, 2);
    rect(main, 23, 17 + yOff, 50, 19 + yOff, 4);

    // Vivid sky-blue & orange illustrated cartridge sticker label (NO text!)
    rect(main, 20, 23 + yOff, 53, 47 + yOff, 1);
    for (let y = 24; y <= 46; y++) {
      for (let x = 21; x <= 52; x++) {
        let c = y < 34 ? 6 : 5;
        // Warm bright orange curved sunset/mountain graphic!
        const wave = 36 + Math.sin((x - 21) * 0.16) * 3;
        const sun = Math.hypot(x - 36.5, y - 34);
        if (sun < 6.0 && y < wave + 1) c = sun < 3.5 ? 9 : 8;
        if (y >= wave) c = y < wave + 2 ? 8 : 7;
        // Crisp diagonal glossy sticker reflection
        if (Math.abs((x - 24) + (y - 24) - 18) < 2) c = 13;
        px(main, x, y + yOff, c);
      }
    }

    // Recessed dark slot along bottom displaying gleaming GOLD PCB connector teeth!
    rect(main, 18, 52 + yOff, 55, 59 + yOff, 1);
    rect(main, 19, 53 + yOff, 54, 58 + yOff, 14);
    // White glint sweeps smoothly left-to-right across the gold pins!
    const sweepX = 16 + Math.round((t / N) * 44);
    for (let x = 20; x <= 53; x += 3) {
      for (let py = 54; py <= 58; py++) {
        let c = py === 54 ? 10 : py === 58 ? 10 : 11;
        if (Math.abs(x - sweepX) <= 3) c = 13;
        else if (Math.abs(x - sweepX) <= 6) c = 12;
        px(main, x, py + yOff, c);
        px(main, x + 1, py + yOff, c);
      }
    }

    flush();
    return canvas;
  };
})();
return gamecartridge_16bit;
},
function(){
const gamedisk_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 36],     // 1 outline
    [194, 142, 20],   // 2 yellow case deep
    [248, 208, 46],   // 3 yellow case mid
    [255, 240, 128],  // 4 yellow case light
    [138, 148, 174],  // 5 silver hub deep
    [206, 216, 236],  // 6 silver hub mid
    [255, 255, 255],  // 7 pure white glint
    [40, 44, 62],     // 8 disk slot / dark interior
    [224, 172, 28],   // 9 yellow recess groove
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const spin = (t / N) * Math.PI * 2;
    const sweep = -10 + (t / N) * 105;

    // Iconic bright yellow square retro game disk shell!
    for (let y = 12; y <= 61; y++) {
      for (let x = 12; x <= 61; x++) {
        // Chamfered bottom-right & slightly rounded outer corners
        if ((y === 12 || y === 61) && (x < 15 || x > 58)) continue;
        if ((x === 12 || x === 61) && (y < 15 || y > 58)) continue;
        // Cute small notch cutout at upper right edge
        if (x >= 55 && y >= 19 && y <= 23) continue;
        let c = 3;
        if (y <= 15 || x <= 15) c = 4;
        else if (y >= 58 || x >= 58) c = 2;
        // Diagonal glossy white light band sweeping across the yellow jacket!
        const diag = (x + y) - sweep;
        if (Math.abs(diag) <= 2.5) c = 7;
        else if (Math.abs(diag) <= 5.0 && c !== 2) c = 4;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Recessed molded upper-right tiny round notch indicator & top bevel grooves
    rect(main, 19, 15, 45, 19, 9);
    rect(main, 20, 16, 44, 18, 4);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) px(main, 52 + dx, 20 + dy, dx * dx + dy * dy > 4 ? 1 : 8);
      }
    }

    // Subtle dark disk-label bottom strip groove (NO text!)
    rect(main, 19, 52, 54, 57, 9);
    rect(main, 20, 53, 53, 56, 2);

    // Central circular gleaming silver metal rotating hub!
    const cx = 37, cy = 36, R = 13.5;
    for (let y = cy - 14; y <= cy + 14; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 0.6) continue;
        if (d > R - 0.8) {
          px(main, x, y, 1);
          continue;
        }
        // Rotating brushed metallic conic reflection wedges!
        const a = Math.atan2(dy, dx) - spin;
        const wedge = Math.cos(a * 2);
        let c = wedge > 0.45 ? 7 : wedge > -0.2 ? 6 : 5;
        // Classic inner rectangular drive spindle cutout!
        if (Math.abs(dx) < 2.2 && Math.abs(dy) < 2.2) c = 8;
        // Secondary rotating rectangular notch slot on silver hub!
        const rx = dx * Math.cos(-spin) - dy * Math.sin(-spin);
        const ry = dx * Math.sin(-spin) + dy * Math.cos(-spin);
        if (rx > 4.2 && rx < 8.5 && Math.abs(ry) < 2.4) c = 8;
        px(main, x, y, c);
      }
    }

    // Tiny glossy corner specular dot on outer shell
    px(main, 15, 15, 7);
    px(main, 16, 15, 7);

    flush();
    return canvas;
  };
})();
return gamedisk_16bit;
},
function(){
const saveslot_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 18, 36],     // 1 outline
    [22, 34, 82],     // 2 panel royal blue deep
    [34, 56, 134],    // 3 panel royal blue mid
    [60, 92, 188],    // 4 panel royal blue light
    [194, 206, 228],  // 5 border white shade
    [255, 255, 255],  // 6 pure white border / cursor
    [26, 36, 72],     // 7 bar slot dark
    [68, 92, 148],    // 8 bar slot idle fill
    [194, 142, 22],   // 9 selected bar gold deep
    [252, 212, 56],   // 10 selected bar gold mid
    [255, 246, 154],  // 11 selected bar gold highlight
    [234, 62, 76],    // 12 gem dot red
    [68, 198, 118],   // 13 gem dot green
    [82, 182, 255],   // 14 gem dot cyan
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Classic RPG rounded-corner white-bordered deep royal-blue dialog box!
    for (let y = 14; y <= 59; y++) {
      for (let x = 8; x <= 65; x++) {
        const cx = x < 13 ? 13 - x : (x > 60 ? x - 60 : 0);
        const cy = y < 19 ? 19 - y : (y > 54 ? y - 54 : 0);
        if (cx * cx + cy * cy > 25) continue;
        let c = 3;
        if (y <= 17 || x <= 11 || y >= 56 || x >= 62) {
          c = (y >= 56 || x >= 62) ? 5 : 6; // crisp double bevel white UI border!
        } else {
          c = y < 28 ? 4 : (y > 46 ? 2 : 3);
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Inner dark recessed frame shadow line just inside white border
    for (let x = 13; x <= 60; x++) { px(main, x, 18, 2); px(main, x, 55, 1); }
    for (let y = 18; y <= 55; y++) { px(main, 12, y, 2); px(main, 61, y, 1); }

    // Selection cursor cycles smoothly: slot 0 -> slot 1 -> slot 2 -> back to slot 0!
    let sel = 0;
    if (t >= 11 && t < 22) sel = 1;
    else if (t >= 22 && t < 33) sel = 2;
    else if (t >= 33 && t < 38) sel = 1;
    const bobX = (t % 6 < 3) ? 1 : 0;

    const slotYs = [22, 33, 44];
    const dots = [12, 13, 14];
    for (let i = 0; i < 3; i++) {
      const sy = slotYs[i];
      const active = (i === sel);
      // Record slot bar (NO text, NO numbers!)
      rect(main, 24, sy, 57, sy + 7, 1);
      rect(main, 25, sy + 1, 56, sy + 6, active ? 10 : 7);
      if (active) {
        rect(main, 25, sy + 1, 56, sy + 2, 11);
        rect(main, 25, sy + 6, 56, sy + 6, 9);
      } else {
        rect(main, 26, sy + 2, 55, sy + 5, 8);
      }
      // Cute colored save-crystal dot + short decorative blank status bars inside!
      rect(main, 27, sy + 2, 30, sy + 5, dots[i]);
      px(main, 27, sy + 2, 6);
      rect(main, 33, sy + 2, 51, sy + 3, active ? 6 : 4);
      rect(main, 33, sy + 5, 45, sy + 5, active ? 9 : 2);
    }

    // Crisp white right-pointing triangle cursor hopping gently beside active bar!
    const cy = slotYs[sel] + 3;
    const cx = 16 + bobX;
    for (let dy = -4; dy <= 4; dy++) {
      const span = 4 - Math.abs(dy);
      for (let dx = 0; dx <= span; dx++) {
        px(tmp, cx + dx, cy + dy, dy < 0 ? 6 : 5);
      }
    }
    commitOutline();

    flush();
    return canvas;
  };
})();
return saveslot_16bit;
},
function(){
const arcadetoken_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 24, 42],     // 1 outline
    [110, 120, 146],  // 2 silver edge deep
    [156, 168, 196],  // 3 silver mid shade
    [206, 218, 238],  // 4 silver bright face
    [244, 248, 255],  // 5 silver specular
    [255, 255, 255],  // 6 pure white flash star
    [82, 90, 114],    // 7 engraved star shadow
    [255, 242, 152],  // 8 subtle warm sparkle hint
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  // Test if (x, y) lies inside a crisp 5-point star centered at (0, 0)
  function inStar(x, y, outerR, innerR) {
    const a = Math.atan2(y, x) + Math.PI / 2;
    const d = Math.hypot(x, y);
    const sector = Math.PI / 5;
    let m = ((a % (2 * sector)) + 2 * sector) % (2 * sector);
    if (m > sector) m = 2 * sector - m;
    const rLimit = (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
    return d <= rLimit;
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const cx = 37, cy = 37, R = 25;
    // Smooth Y-axis spin rotation (0..28 rotates full 360°, 29..39 holds facing viewer with bright star flash!)
    const theta = t <= 28 ? (t / 28) * Math.PI * 2 : 0;
    const cosT = Math.cos(theta);
    const absC = Math.abs(cosT);
    const rx = Math.max(2.2, R * absC);
    const thickness = Math.round(5.5 * (1 - absC * 0.55));
    const edgeDir = cosT >= 0 ? 1 : -1;

    // Thick extruded milled silver coin rim edge!
    for (let y = cy - R; y <= cy + R; y++) {
      const dy = y - cy;
      const hw = rx * Math.sqrt(Math.max(0, 1 - (dy / R) ** 2));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ex = x + edgeDir * thickness;
        let c = (y % 3 === 0) ? 2 : 3;
        if (dy < -10) c = 4;
        px(tmp, ex, y, c);
      }
    }
    // Fill edge bridge so narrow spin view looks super solid!
    for (let y = cy - R; y <= cy + R; y++) {
      const dy = y - cy;
      const hw = rx * Math.sqrt(Math.max(0, 1 - (dy / R) ** 2));
      const xA = Math.round(cx + edgeDir * hw * 0.2);
      const xB = Math.round(cx + edgeDir * (hw + thickness * 0.9));
      const lo = Math.min(xA, xB), hi = Math.max(xA, xB);
      for (let x = lo; x <= hi; x++) {
        px(tmp, x, y, (y % 3 === 0) ? 2 : (dy < -12 ? 4 : 3));
      }
    }

    // Front/back embossed silver coin face!
    const frontFlash = (t >= 30 && t <= 36);
    const sheenOffset = Math.sin(theta * 2) * 18;
    for (let y = cy - R; y <= cy + R; y++) {
      for (let x = cx - Math.ceil(rx); x <= cx + Math.ceil(rx); x++) {
        const dx = (x - cx) / Math.max(0.08, absC);
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let c = 4;
        if (d > R - 3.2) {
          // Raised outer milled coin rim bevel
          c = (dx + dy < -6) ? 5 : (dx + dy > 10 ? 2 : 3);
        } else if (d > R - 4.4) {
          c = 7; // dark groove delineating coin rim!
        } else {
          // Embossed 5-point star in the very center!
          if (absC > 0.22 && inStar(dx, dy, 13.5, 5.8)) {
            if (frontFlash) c = 6;
            else c = (dx + dy < -2) ? 6 : (dx + dy > 5 ? 3 : 5);
          } else if (absC > 0.22 && inStar(dx + 1, dy + 1, 13.8, 6.0)) {
            c = 7; // embossed drop shadow under raised star!
          } else {
            // Smooth sheen band across coin body!
            c = (Math.abs((dx + dy) - sheenOffset) < 7) ? 5 : (dx + dy > 8 ? 3 : 4);
          }
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Crisp brilliant white cross-sparkle burst directly on star when facing viewer!
    if (frontFlash) {
      const len = (t === 33 || t === 32) ? 10 : 6;
      for (let i = -len; i <= len; i++) {
        px(main, cx + i, cy, Math.abs(i) < len * 0.6 ? 6 : 8);
        px(main, cx, cy + i, Math.abs(i) < len * 0.6 ? 6 : 8);
      }
      px(main, cx - 2, cy - 2, 6); px(main, cx + 2, cy - 2, 6);
      px(main, cx - 2, cy + 2, 6); px(main, cx + 2, cy + 2, 6);
    }

    flush();
    return canvas;
  };
})();
return arcadetoken_16bit;
},
function(){
const insertcoin_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 18, 30],     // 1 outline
    [38, 42, 58],     // 2 dark metal plate deep
    [64, 70, 94],     // 3 dark metal plate mid
    [104, 112, 142],  // 4 plate bevel highlight
    [138, 150, 178],  // 5 silver slot deep
    [206, 218, 236],  // 6 silver slot mid
    [255, 255, 255],  // 7 pure white glint
    [142, 22, 34],    // 8 red button dim
    [214, 42, 52],    // 9 red button lit
    [255, 114, 108],  // 10 red button glow bright
    [255, 216, 186],  // 11 red button core hot
    [194, 138, 22],   // 12 gold coin deep
    [252, 206, 52],   // 13 gold coin mid
    [255, 246, 150],  // 14 gold coin highlight
    [18, 20, 30],     // 15 dark slit hole
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Classic arcade black brushed-metal coin door faceplate!
    for (let y = 11; y <= 63; y++) {
      for (let x = 11; x <= 62; x++) {
        const cx = x < 14 ? 14 - x : (x > 59 ? x - 59 : 0);
        const cy = y < 14 ? 14 - y : (y > 60 ? y - 60 : 0);
        if (cx * cx + cy * cy > 9) continue;
        let c = 3;
        if (y <= 13 || x <= 13) c = 4;
        else if (y >= 60 || x >= 59) c = 2;
        else if (y % 4 === 0) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Inner recessed dark bezel groove + 4 silver corner screws
    rect(main, 16, 16, 57, 58, 1);
    rect(main, 17, 17, 56, 57, 2);
    for (const [sx, sy] of [[14, 14], [59, 14], [14, 60], [59, 60]]) {
      px(main, sx, sy, 6); px(main, sx + 1, sy, 5);
    }

    // Left glowing RED coin-reject button pulsing rhythmically!
    const pulse = (Math.sin((t / 22) * Math.PI * 2) > 0.1) ? 2 : (Math.sin((t / 22) * Math.PI * 2) > -0.4 ? 1 : 0);
    rect(main, 21, 27, 36, 46, 1);
    rect(main, 22, 28, 35, 45, pulse === 2 ? 10 : (pulse === 1 ? 9 : 8));
    if (pulse >= 1) {
      rect(main, 24, 30, 33, 43, pulse === 2 ? 11 : 10);
      if (pulse === 2) rect(main, 26, 32, 31, 41, 7);
    }
    // Crisp glossy specular streak on button lens
    px(main, 23, 29, 7); px(main, 24, 29, 7); px(main, 23, 30, 7);

    // Right gleaming vertical SILVER coin slot housing!
    rect(main, 42, 22, 52, 51, 1);
    rect(main, 43, 23, 51, 50, 6);
    rect(main, 43, 23, 44, 50, 7);
    rect(main, 50, 23, 51, 50, 5);
    // Vertical narrow dark slit hole!
    rect(main, 46, 26, 48, 46, 15);
    px(main, 45, 25, 1); px(main, 49, 25, 1);

    // Small gleaming GOLD token medal gliding smoothly into the silver vertical slot!
    if (t <= 26) {
      const u = t / 26;
      let cx = 56, cy = 36, rx = 4.5, ry = 5.5;
      if (u < 0.55) {
        const k = u / 0.55;
        cx = 59 - k * 11;
        rx = 4.8 - k * 2.2;
      } else {
        const k = (u - 0.55) / 0.45;
        cx = 48;
        rx = Math.max(0.8, 2.6 * (1 - k));
      }
      // Clip coin edge inside vertical slit as it disappears!
      if (rx >= 0.8) {
        tmp.fill(0);
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            if (Math.hypot(dx / rx, dy / ry) > 1.0) continue;
            // Once sliding past slot center, clip right-left half into slit
            if (u >= 0.55 && dx < -1) continue;
            let c = dx + dy < -1 ? 14 : (dx + dy > 2 ? 12 : 13);
            if (dx === 0 && dy === -2) c = 7;
            px(tmp, Math.round(cx) + dx, cy + dy, c);
          }
        }
        commitOutline();
      }
    }
    // Crisp coin-accepted gold sparkle flash right at the slot mouth!
    if (t >= 26 && t <= 32) {
      const sx = 47, sy = 36;
      px(main, sx, sy, 7);
      px(main, sx - 2, sy, 14); px(main, sx + 2, sy, 14);
      px(main, sx, sy - 3, 14); px(main, sx, sy + 3, 14);
      px(main, sx - 1, sy, 7); px(main, sx + 1, sy, 7);
    }

    flush();
    return canvas;
  };
})();
return insertcoin_16bit;
}
]);
