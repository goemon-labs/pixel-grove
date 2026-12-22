window.pixelBatch("3691-16bit",[
function(){
const continueclock_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 18, 36],     // 1 outline
    [138, 22, 38],    // 2 red frame deep
    [218, 46, 56],    // 3 red frame mid
    [255, 118, 114],  // 4 red frame highlight
    [22, 28, 56],     // 5 interior navy dark
    [38, 48, 86],     // 6 empty gauge track
    [26, 108, 214],   // 7 blue gauge deep
    [68, 168, 252],   // 8 blue gauge mid
    [164, 228, 255],  // 9 blue gauge bright
    [194, 138, 20],   // 10 yellow arrow deep
    [252, 212, 48],   // 11 yellow arrow mid
    [255, 244, 146],  // 12 yellow arrow bright
    [255, 255, 255],  // 13 pure white glint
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

    const cx = 37, cy = 37;
    // Chunky red rounded-square retro UI bezel frame!
    for (let y = 11; y <= 62; y++) {
      for (let x = 11; x <= 62; x++) {
        const cx0 = x < 18 ? 18 - x : (x > 55 ? x - 55 : 0);
        const cy0 = y < 18 ? 18 - y : (y > 55 ? y - 55 : 0);
        if (cx0 * cx0 + cy0 * cy0 > 49) continue;
        let c = 3;
        if (y <= 14 || x <= 14) c = 4;
        else if (y >= 59 || x >= 59) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Inner dark recessed square screen inside red bezel
    for (let y = 16; y <= 57; y++) {
      for (let x = 16; x <= 57; x++) {
        const cx0 = x < 21 ? 21 - x : (x > 52 ? x - 52 : 0);
        const cy0 = y < 21 ? 21 - y : (y > 52 ? y - 52 : 0);
        if (cx0 * cx0 + cy0 * cy0 > 25) continue;
        const onRim = (y === 16 || y === 57 || x === 16 || x === 57);
        px(main, x, y, onRim ? 1 : 5);
      }
    }

    // Phase: blue circular progress ring drains clockwise (0..30), then yellow circular arrow spins full 360° as blue ring refills (31..47)!
    let fillFrac = 1.0, arrowSpin = 0, glint = false;
    if (t <= 30) {
      fillFrac = 1 - t / 30;
    } else if (t <= 44) {
      const u = (t - 30) / 14;
      fillFrac = u;
      arrowSpin = u * Math.PI * 2;
      glint = u > 0.72;
    } else {
      fillFrac = 1;
      glint = true;
    }

    // Circular blue gauge ring
    for (let y = cy - 19; y <= cy + 19; y++) {
      for (let x = cx - 19; x <= cx + 19; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < 13.5 || d > 18.2) continue;
        if (d < 14.3 || d > 17.4) { px(main, x, y, 1); continue; }
        // Angle clockwise starting from 12 o'clock (-PI/2)
        const a = (((Math.atan2(dy, dx) + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const frac = a / (Math.PI * 2);
        const active = (t <= 30) ? (frac >= (1 - fillFrac)) : (frac <= fillFrac);
        let c = 6;
        if (active) {
          c = d < 15.6 ? 9 : d > 16.5 ? 7 : 8;
        }
        px(main, x, y, c);
      }
    }

    // Central rotating yellow circular retry arrow icon!
    tmp.fill(0);
    for (let a = 0.25; a <= Math.PI * 1.56; a += 0.06) {
      const ra = a + arrowSpin - Math.PI * 0.5;
      const ax = cx + Math.cos(ra) * 7.6;
      const ay = cy + Math.sin(ra) * 7.6;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.2) {
            px(tmp, ax + dx, ay + dy, (a < 0.85 || glint) ? 12 : (dy > 0 ? 10 : 11));
          }
        }
      }
    }
    // Crisp triangular arrowhead tip rotating cleanly with arc!
    const headA = Math.PI * 1.58 + arrowSpin - Math.PI * 0.5;
    const tx = cx + Math.cos(headA) * 7.6;
    const ty = cy + Math.sin(headA) * 7.6;
    const dirX = -Math.sin(headA), dirY = Math.cos(headA);
    const radX = Math.cos(headA), radY = Math.sin(headA);
    for (let s = 0; s <= 5; s++) {
      const span = Math.max(0, Math.round((5 - s) * 0.85));
      for (let w = -span; w <= span; w++) {
        px(tmp, tx + dirX * s + radX * w, ty + dirY * s + radY * w, glint ? 13 : (w < 0 ? 12 : 11));
      }
    }
    commitOutline();

    if (glint) {
      px(main, 37, 17, 13); px(main, 36, 17, 9); px(main, 38, 17, 9);
    }

    flush();
    return canvas;
  };
})();
return continueclock_16bit;
},
function(){
const scorecounter_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 28],     // 1 outline
    [34, 38, 54],     // 2 dark frame deep
    [60, 66, 90],     // 3 dark frame mid
    [102, 112, 142],  // 4 frame bevel highlight
    [194, 138, 20],   // 5 star gold deep
    [252, 208, 52],   // 6 star gold mid
    [255, 244, 148],  // 7 star gold bright
    [18, 58, 42],     // 8 segment dim green
    [36, 178, 88],    // 9 segment lit green
    [118, 242, 138],  // 10 segment bright green
    [232, 255, 236],  // 11 segment white-mint peak
    [255, 255, 255],  // 12 pure white sparkle
    [22, 24, 34],     // 13 recessed screen dark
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

  function inStar(x, y, outerR, innerR) {
    const a = Math.atan2(y, x) + Math.PI / 2;
    const d = Math.hypot(x, y);
    const sector = Math.PI / 5;
    let m = ((a % (2 * sector)) + 2 * sector) % (2 * sector);
    if (m > sector) m = 2 * sector - m;
    return d <= (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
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

    // Wide horizontal matte-black retro score counter housing!
    for (let y = 23; y <= 50; y++) {
      for (let x = 7; x <= 66; x++) {
        const cx = x < 12 ? 12 - x : (x > 61 ? x - 61 : 0);
        const cy = y < 28 ? 28 - y : (y > 45 ? y - 45 : 0);
        if (cx * cx + cy * cy > 25) continue;
        let c = 3;
        if (y <= 25 || x <= 9) c = 4;
        else if (y >= 47 || x >= 63) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Recessed dark LCD cavity on right side for 6 green LED bar segments!
    rect(main, 26, 28, 62, 45, 1);
    rect(main, 27, 29, 61, 44, 13);

    // Wave rippling left-to-right across 6 glowing green LED bar segments! (NO numbers!)
    const wavePos = (t / 28) * 7.5;
    for (let i = 0; i < 6; i++) {
      const sx = 29 + i * 5;
      const dist = t <= 28 ? Math.abs(i - wavePos) : 10;
      let cTop = 9, cBot = 8;
      if (dist < 0.7) { cTop = 11; cBot = 10; }
      else if (dist < 1.5) { cTop = 10; cBot = 9; }
      else if (t > 28 && t <= 34) { cTop = 10; cBot = 9; }
      else { cTop = 9; cBot = 8; }
      rect(main, sx, 31, sx + 3, 42, cBot);
      rect(main, sx, 31, sx + 3, 35, cTop);
      if (dist < 0.7) px(main, sx + 1, 32, 12);
    }

    // Left golden star badge hops joyfully right after wave finishes!
    let starBounce = 0;
    if (t >= 27 && t <= 37) {
      starBounce = Math.round(Math.sin(((t - 27) / 10) * Math.PI) * 5);
    }
    tmp.fill(0);
    const scx = 17, scy = 36 - starBounce;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (!inStar(dx, dy, 7.6, 3.3)) continue;
        let c = dx + dy < -1 ? 7 : (dx + dy > 2 ? 5 : 6);
        if (starBounce >= 3 && dx === 0 && dy === -1) c = 12;
        px(tmp, scx + dx, scy + dy, c);
      }
    }
    commitOutline();

    if (starBounce >= 4) {
      px(main, scx, scy - 9, 12);
      px(main, scx - 7, scy - 5, 7);
      px(main, scx + 7, scy - 5, 7);
    }

    flush();
    return canvas;
  };
})();
return scorecounter_16bit;
},
function(){
const highscoresash_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 38],     // 1 outline
    [186, 126, 22],   // 2 gold deep
    [248, 198, 52],   // 3 gold mid
    [255, 240, 134],  // 4 gold bright
    [255, 255, 255],  // 5 pure white sparkle
    [146, 24, 38],    // 6 red trim deep
    [224, 48, 58],    // 7 red trim mid
    [255, 118, 118],  // 8 red trim light
    [52, 162, 246],   // 9 crown sapphire gem
    [56, 204, 110],   // 10 crown emerald gem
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

  function drawStar(cx, cy, size) {
    px(main, cx, cy, 5);
    if (size >= 2) {
      px(main, cx - 1, cy, 5); px(main, cx + 1, cy, 5);
      px(main, cx, cy - 1, 5); px(main, cx, cy + 1, 5);
    }
    if (size >= 3) {
      px(main, cx - 2, cy, 4); px(main, cx + 2, cy, 4);
      px(main, cx, cy - 2, 4); px(main, cx, cy + 2, 4);
    }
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

    // Swallowtail red-and-gold back tails behind horizontal banner ribbon!
    for (let y = 44; y <= 59; y++) {
      for (let x = 7; x <= 20; x++) {
        if (y === 51 && x < 11) continue;
        if (y >= 49 && y <= 53 && x < 10) continue;
        if (y >= 50 && y <= 52 && x < 12) continue;
        px(tmp, x, y, y <= 46 || y >= 57 ? 6 : 2);
      }
      for (let x = 53; x <= 66; x++) {
        if (y === 51 && x > 62) continue;
        if (y >= 49 && y <= 53 && x > 63) continue;
        if (y >= 50 && y <= 52 && x > 61) continue;
        px(tmp, x, y, y <= 46 || y >= 57 ? 6 : 2);
      }
    }
    commitOutline();

    // Horizontal gold banner sash with vivid red top/bottom borders (NO text, NO numbers!)
    const sheenX = 12 + Math.round((t / N) * 52);
    for (let y = 40; y <= 55; y++) {
      for (let x = 14; x <= 59; x++) {
        let c;
        if (y <= 42 || y >= 53) c = y <= 41 ? 8 : y >= 54 ? 6 : 7;
        else if (Math.abs((x + y * 0.6) - sheenX) < 4) c = 5;
        else c = y <= 45 ? 4 : y >= 50 ? 2 : 3;
        px(tmp, x, y, c);
      }
    }
    commitOutline();
    // Subtle decorative horizontal center crest bar on ribbon (not letters!)
    rect(main, 22, 47, 51, 48, 2);
    rect(main, 34, 45, 39, 50, 7);
    rect(main, 35, 46, 38, 49, 4);

    // Three-peaked golden dot crown gently floating up and shining!
    const floatY = Math.round(Math.sin((t / N) * Math.PI * 2) * 3.5);
    const cy = 27 - floatY;
    tmp.fill(0);
    for (let y = cy - 12; y <= cy + 9; y++) {
      for (let x = 18; x <= 55; x++) {
        const dx = x - 36.5;
        const ax = Math.abs(dx);
        // Sculpt 3 regal crown peaks!
        let topY = cy + 2;
        if (ax < 6.5) topY = cy - 11 + ax * 1.4;
        else if (ax >= 9 && ax <= 18.5) topY = cy - 8 + Math.abs(ax - 14.5) * 1.6;
        else if (ax >= 6.5 && ax < 9) topY = cy - 2;
        if (y < topY) continue;
        // Slight flared crown sides
        if (ax > 16.5 + (cy + 9 - y) * 0.14) continue;
        let c = 3;
        if (dx < -6 || y < topY + 2) c = 4;
        else if (dx > 8 || y >= cy + 6) c = 2;
        if (y >= cy + 4 && y <= cy + 6) c = dx < 0 ? 4 : 2;
        if (Math.abs((x + y * 0.7) - (sheenX - 2)) < 3) c = 5;
        px(tmp, x, y, c);
      }
    }
    // Round pearl/gold tips atop all 3 peaks
    for (const [px0, py0] of [[22, cy - 9], [36.5, cy - 12], [51, cy - 9]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4) px(tmp, px0 + dx, py0 + dy, dx + dy < 0 ? 5 : 4);
        }
      }
    }
    commitOutline();

    // Jewels embedded along golden crown band (ruby center, sapphire left, emerald right!)
    rect(main, 35, cy + 2, 38, cy + 5, 7); px(main, 35, cy + 2, 5);
    rect(main, 24, cy + 2, 27, cy + 5, 9); px(main, 24, cy + 2, 5);
    rect(main, 46, cy + 2, 49, cy + 5, 10); px(main, 46, cy + 2, 5);

    // Pair of twinkling white star particles on left & right!
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(t / 5.5) % 8];
    const s2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(t / 5.5) % 8];
    if (s1 > 0) { drawStar(12, 22 - floatY, s1); drawStar(61, 28 - floatY, s1); }
    if (s2 > 0) { drawStar(16, 33, s2); drawStar(57, 16 - floatY, s2); }

    flush();
    return canvas;
  };
})();
return highscoresash_16bit;
},
function(){
const questionblock_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 20, 34],     // 1 outline
    [168, 72, 18],    // 2 orange deep
    [234, 118, 28],   // 3 orange mid
    [255, 168, 56],   // 4 orange light
    [194, 134, 20],   // 5 gold rim deep
    [248, 206, 52],   // 6 gold rim mid
    [255, 242, 140],  // 7 gold rim bright
    [255, 255, 255],  // 8 pure white glint / spark
    [118, 52, 18],    // 9 rivet shadow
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

  function drawSpark(cx, cy, big) {
    px(main, cx, cy, 8);
    if (big) {
      px(main, cx - 1, cy, 8); px(main, cx + 1, cy, 8);
      px(main, cx, cy - 1, 8); px(main, cx, cy + 1, 8);
      px(main, cx - 2, cy, 7); px(main, cx + 2, cy, 7);
      px(main, cx, cy - 2, 7); px(main, cx, cy + 2, 7);
    } else {
      px(main, cx - 1, cy, 7); px(main, cx + 1, cy, 7);
      px(main, cx, cy - 1, 7); px(main, cx, cy + 1, 7);
    }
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

    // Classic bump-from-below animation! Sharp pop upward -> settle bounce -> calm rest!
    let dy = 0;
    if (t >= 6 && t <= 16) {
      const u = (t - 6) / 10;
      dy = -Math.round(Math.sin(u * Math.PI) * 10);
    } else if (t > 16 && t <= 20) {
      dy = Math.round(Math.sin(((t - 16) / 4) * Math.PI) * 2);
    }

    const x0 = 15, x1 = 58, y0 = 21 + dy, y1 = 62 + dy;

    // 3/4 solid beveled golden-bordered vibrant orange item cube (NO text, NO symbols!)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        // Subtle rounded outer corners
        if ((y === y0 || y === y1) && (x === x0 || x === x1)) continue;
        const onTop = y <= y0 + 3;
        const onLeft = x <= x0 + 3;
        const onBot = y >= y1 - 3;
        const onRight = x >= x1 - 3;
        let c = 3;
        if (onTop || onLeft || onBot || onRight) {
          // Gleaming golden outer border!
          if (onBot || onRight) c = (y === y1 || x === x1) ? 5 : 6;
          else c = (y === y0 || x === x0) ? 7 : 6;
        } else {
          // Rich multi-tone orange center panel (ZERO text, ZERO mark!)
          const lx = x - (x0 + 4), ly = y - (y0 + 4);
          if (lx < 3 || ly < 3) c = 4;
          else if (lx > 32 || ly > 31) c = 2;
          else c = 3;
          // Diagonal warm glossy sheen band sweeping across panel!
          if (Math.abs((lx + ly) - (16 + (dy < -2 ? 4 : 0))) < 5) c = 4;
          if (Math.abs((lx + ly) - 10) < 2 && lx < 16 && ly < 16) c = 7;
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Inner dark recessed frame seam separating gold rim & orange center panel
    for (let x = x0 + 4; x <= x1 - 4; x++) { px(main, x, y0 + 4, 2); px(main, x, y1 - 4, 9); }
    for (let y = y0 + 4; y <= y1 - 4; y++) { px(main, x0 + 4, y, 2); px(main, x1 - 4, y, 9); }

    // 4 crisp corner metal rivets!
    const rivets = [[x0 + 6, y0 + 6], [x1 - 7, y0 + 6], [x0 + 6, y1 - 7], [x1 - 7, y1 - 7]];
    for (const [rx, ry] of rivets) {
      rect(main, rx, ry, rx + 2, ry + 2, 5);
      px(main, rx, ry, 8);
      px(main, rx + 1, ry, 7);
      px(main, rx, ry + 1, 7);
      px(main, rx + 2, ry + 2, 9);
    }

    // 3 crisp white light particles bursting upward off top face on bump!
    if (t >= 9 && t <= 22) {
      const u = (t - 9) / 13;
      const arc = Math.sin(u * Math.PI);
      const p1x = 24 - u * 4, p1y = 14 - arc * 7;
      const p2x = 37,         p2y = 12 - arc * 8;
      const p3x = 50 + u * 4, p3y = 14 - arc * 7;
      drawSpark(p1x, p1y, u < 0.6);
      drawSpark(p2x, p2y, u < 0.75);
      drawSpark(p3x, p3y, u < 0.6);
    }

    flush();
    return canvas;
  };
})();
return questionblock_16bit;
},
function(){
const retrocontroller_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 40],     // 1 outline
    [146, 154, 174],  // 2 body gray deep
    [206, 212, 226],  // 3 body light gray mid
    [248, 250, 255],  // 4 body pure white top
    [60, 66, 86],     // 5 center bezel dark
    [94, 102, 128],   // 6 bezel mid gray
    [32, 34, 48],     // 7 black D-pad deep
    [66, 70, 92],     // 8 black D-pad highlight
    [164, 24, 38],    // 9 red button deep
    [234, 48, 58],    // 10 red button mid
    [255, 134, 130],  // 11 red button highlight
    [255, 255, 255],  // 12 pure white flash glint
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

    // Classic horizontal rounded-corner white & gray retro gamepad! (NO cord, NO hands!)
    for (let y = 21; y <= 51; y++) {
      for (let x = 7; x <= 66; x++) {
        const cx = x < 16 ? 16 - x : (x > 57 ? x - 57 : 0);
        const cy = y < 30 ? 30 - y : (y > 42 ? y - 42 : 0);
        if (cx * cx + cy * cy > 81) continue;
        let c = 3;
        if (y <= 24 || x <= 10) c = 4;
        else if (y >= 46) c = 2; // subtle lower 3D casing bevel!
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Dark recessed center faceplate inlay
    for (let y = 25; y <= 45; y++) {
      for (let x = 11; x <= 62; x++) {
        const cx = x < 16 ? 16 - x : (x > 57 ? x - 57 : 0);
        const cy = y < 30 ? 30 - y : (y > 40 ? y - 40 : 0);
        if (cx * cx + cy * cy > 25) continue;
        px(main, x, y, y <= 26 ? 5 : 6);
      }
    }
    // Classic decorative stripe bars framing center start/select pills
    rect(main, 29, 27, 43, 30, 5);
    rect(main, 29, 39, 43, 43, 5);
    rect(main, 31, 35, 34, 37, 7);
    rect(main, 38, 35, 41, 37, 7);
    px(main, 31, 35, 8); px(main, 38, 35, 8);

    // Subtle button press timing: A & B press alternately, D-pad tilts right briefly!
    const pressB = (t >= 4 && t <= 9) || (t >= 24 && t <= 29);
    const pressA = (t >= 13 && t <= 18) || (t >= 33 && t <= 38);
    const tiltR = (t >= 10 && t <= 20);

    // Left matte-black classic D-pad cross!
    const dx = 19, dy = 35;
    // Recessed circle backing around D-pad
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        if (x * x + y * y <= 60) px(main, dx + x, dy + y, 5);
      }
    }
    // Cross shape
    rect(tmp, dx - 6, dy - 2, dx + 6, dy + 2, 7);
    rect(tmp, dx - 2, dy - 6, dx + 2, dy + 6, 7);
    commitOutline();
    // D-pad directional shading (tilts right when pressed!)
    rect(main, dx - 5, dy - 1, dx - 2, dy + 1, tiltR ? 8 : 8);
    rect(main, dx - 1, dy - 5, dx + 1, dy - 2, 8);
    if (tiltR) {
      rect(main, dx + 3, dy - 1, dx + 5, dy + 1, 1);
      px(main, dx - 5, dy - 1, 4);
    } else {
      rect(main, dx + 2, dy - 1, dx + 5, dy + 1, 8);
    }
    // Center thumb dimple
    rect(main, dx - 1, dy - 1, dx + 1, dy + 1, 5);

    // Right pair of vivid glossy RED round action buttons!
    function drawBtn(bx, by, pressed) {
      const oy = pressed ? 1 : 0;
      // Recessed bezel ring
      for (let y = -5; y <= 5; y++) {
        for (let x = -5; x <= 5; x++) {
          if (x * x + y * y <= 26) px(main, bx + x, by + y, 5);
        }
      }
      tmp.fill(0);
      for (let y = -3; y <= 3; y++) {
        for (let x = -3; x <= 3; x++) {
          const r2 = x * x + y * y;
          if (r2 > 11) continue;
          let c = pressed ? 11 : 10;
          if (x + y > 2 || r2 > 8 && y > 0) c = 9;
          else if (x === -1 && y === -2) c = 12;
          else if (x + y < -1) c = 11;
          px(tmp, bx + x, by + oy + y, c);
        }
      }
      commitOutline();
      if (pressed) {
        px(main, bx - 4, by - 4, 12);
        px(main, bx + 4, by - 4, 12);
      }
    }
    drawBtn(46, 38, pressB);
    drawBtn(56, 32, pressA);

    flush();
    return canvas;
  };
})();
return retrocontroller_16bit;
},
function(){
const livescounter_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 38],     // 1 outline
    [26, 108, 184],   // 2 hull cyan-blue deep
    [68, 178, 246],   // 3 hull cyan-blue mid
    [156, 228, 255],  // 4 hull cyan-blue light
    [164, 24, 38],    // 5 wing red deep
    [234, 52, 62],    // 6 wing red mid
    [255, 134, 130],  // 7 wing red light
    [255, 255, 255],  // 8 pure white blink / cockpit glint
    [252, 212, 58],   // 9 tiny engine flame gold
    [232, 238, 248],  // 10 hull silver rim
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

  // Adorable retro upward-pointing pixel arcade spaceship sprite (15x19)!
  const ship = [
    ".......A.......",
    "......AAA......",
    "......BBB......",
    ".....BBWBB.....",
    ".....BWWBB.....",
    ".....BWWCB.....",
    "....BBBBBBB....",
    "....BBCCBBB....",
    "...RBBCCBBBR...",
    "..RRBBCCCBBBR..",
    "..RBBBCCCBBBR..",
    ".RRRBBCCCBBBRR.",
    ".RR.BBCCCBB.RR.",
    "RR..BBBBBBB..RR",
    "R...R.BBB.R...R",
    "......R.R......"
  ];

  function drawShip(cx, cy, blinkWhite, flameLen) {
    tmp.fill(0);
    const x0 = Math.round(cx - 7);
    const y0 = Math.round(cy - 8);
    for (let r = 0; r < ship.length; r++) {
      const row = ship[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        let col = 3;
        if (blinkWhite) {
          col = 8;
        } else {
          if (ch === 'A') col = 10;
          else if (ch === 'B') col = c < 7 ? 4 : (c > 8 ? 2 : 3);
          else if (ch === 'C') col = 2;
          else if (ch === 'W') col = 8;
          else if (ch === 'R') col = c < 7 ? 7 : (c > 11 ? 5 : 6);
        }
        px(tmp, x0 + c, y0 + r, col);
      }
    }
    // Crisp tiny thruster plume flicker
    if (flameLen > 0) {
      px(tmp, cx - 1, y0 + 16, 9);
      px(tmp, cx + 1, y0 + 16, 9);
      if (flameLen > 1) px(tmp, cx, y0 + 17, 8);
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

    const flame = (t % 4 < 2) ? 2 : 1;
    // Rightmost 3rd ship blinks white TWICE while hopping slightly upward!
    const blinkWhite = (t >= 8 && t <= 11) || (t >= 18 && t <= 21);
    let hop = 0;
    if (t >= 7 && t <= 24) {
      hop = Math.round(Math.sin(((t - 7) / 17) * Math.PI) * 7);
    }

    drawShip(15, 39, false, flame);
    drawShip(37, 39, false, flame);
    drawShip(59, 39 - hop, blinkWhite, flame);

    flush();
    return canvas;
  };
})();
return livescounter_16bit;
},
function(){
const charaselect_16bit = (() => {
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
    [22, 34, 82],     // 2 frame navy deep
    [34, 56, 134],    // 3 frame navy mid
    [66, 102, 198],   // 4 frame bevel light
    [20, 24, 48],     // 5 slot recessed dark
    [226, 56, 66],    // 6 silhouette red
    [52, 152, 244],   // 7 silhouette blue
    [52, 198, 106],   // 8 silhouette green
    [168, 76, 224],   // 9 silhouette purple
    [255, 255, 255],  // 10 pure white glint / border
    [194, 142, 20],   // 11 cursor yellow deep
    [252, 214, 52],   // 12 cursor yellow mid
    [255, 246, 154],  // 13 cursor yellow bright
    [255, 134, 134],  // 14 red shade hi
    [138, 214, 255],  // 15 blue shade hi
    [138, 240, 154],  // 16 green shade hi
    [214, 152, 248],  // 17 purple shade hi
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

  function drawSilhouette(cx, botY, bodyC, hiC, variant) {
    // Clean head-and-shoulders character silhouette ONLY (NO face details!)
    // Head circle
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 16) {
          px(main, cx + dx, botY - 12 + dy, dx + dy < -2 ? hiC : bodyC);
        }
      }
    }
    // Distinct subtle hair/hat silhouette crest per slot
    if (variant === 0) {
      px(main, cx - 2, botY - 17, hiC); px(main, cx, botY - 17, hiC); px(main, cx + 2, botY - 17, bodyC);
    } else if (variant === 1) {
      rect(main, cx - 5, botY - 15, cx + 5, botY - 14, hiC);
    } else if (variant === 2) {
      rect(main, cx - 2, botY - 17, cx + 2, botY - 15, hiC);
    } else {
      px(main, cx - 4, botY - 16, hiC); px(main, cx + 4, botY - 16, bodyC);
      px(main, cx - 3, botY - 17, hiC); px(main, cx + 3, botY - 17, bodyC);
    }
    // Shoulders dome
    for (let y = botY - 7; y <= botY; y++) {
      const hw = Math.min(7, 3 + (y - (botY - 7)) * 1.1);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        px(main, x, y, x < cx - 2 ? hiC : bodyC);
      }
    }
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

    // Classic deep blue rounded-corner retro character-select panel!
    for (let y = 9; y <= 64; y++) {
      for (let x = 9; x <= 64; x++) {
        const cx = x < 15 ? 15 - x : (x > 58 ? x - 58 : 0);
        const cy = y < 15 ? 15 - y : (y > 58 ? y - 58 : 0);
        if (cx * cx + cy * cy > 36) continue;
        let c = 3;
        if (y <= 11 || x <= 11) c = 4;
        else if (y >= 61 || x >= 61) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Thin crisp white accent inner rim
    for (let x = 15; x <= 58; x++) { px(main, x, 11, 10); px(main, x, 62, 4); }
    for (let y = 15; y <= 58; y++) { px(main, 11, y, 10); px(main, 62, y, 4); }

    // 2x2 grid of silhouette portrait boxes (clockwise order: TL -> TR -> BR -> BL!)
    const slots = [
      { x0: 15, y0: 15, c: 6, h: 14, v: 0 },
      { x0: 38, y0: 15, c: 7, h: 15, v: 1 },
      { x0: 38, y0: 38, c: 9, h: 17, v: 3 },
      { x0: 15, y0: 38, c: 8, h: 16, v: 2 }
    ];
    const activeIdx = Math.floor(t / 11) % 4;
    const pulse = (t % 11 < 5) ? 13 : 12;

    for (let i = 0; i < 4; i++) {
      const s = slots[i];
      rect(main, s.x0, s.y0, s.x0 + 20, s.y0 + 20, 1);
      rect(main, s.x0 + 1, s.y0 + 1, s.x0 + 19, s.y0 + 19, 5);
      drawSilhouette(s.x0 + 10, s.y0 + 19, s.c, s.h, s.v);
    }

    // Thick glowing YELLOW selection cursor frame stepping clockwise around active slot!
    const a = slots[activeIdx];
    rect(main, a.x0 - 1, a.y0 - 1, a.x0 + 21, a.y0 + 1, pulse);
    rect(main, a.x0 - 1, a.y0 + 19, a.x0 + 21, a.y0 + 21, 11);
    rect(main, a.x0 - 1, a.y0 - 1, a.x0 + 1, a.y0 + 21, pulse);
    rect(main, a.x0 + 19, a.y0 - 1, a.x0 + 21, a.y0 + 21, 11);
    // Corner white glints
    px(main, a.x0 - 1, a.y0 - 1, 10);
    px(main, a.x0 + 21, a.y0 - 1, 10);
    px(main, a.x0 - 1, a.y0 + 21, 10);
    px(main, a.x0 + 21, a.y0 + 21, 10);

    flush();
    return canvas;
  };
})();
return charaselect_16bit;
},
function(){
const menucursor_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 28],     // 1 bold dark outline
    [194, 206, 228],  // 2 cool silver bevel shadow
    [238, 244, 255],  // 3 bright crisp white mid
    [255, 255, 255],  // 4 pure glowing white tip
    [255, 246, 174],  // 5 subtle warm tip shine
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  // Thick 2px chunky retro RPG cursor outline!
  function commitThickOutline() {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) continue;
        let hit = false;
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 5 && tmp[(y + dy) * S + (x + dx)]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) main[i] = 1;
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

    // Lively brisk horizontal tap-tap back-and-forth RPG menu arrow bounce!
    const bounce = Math.round(Math.sin((t / N) * Math.PI * 4) * 4.2 + Math.sin((t / N) * Math.PI * 2) * 1.5);
    const tipGlow = Math.cos((t / N) * Math.PI * 4) > 0.35;

    const xBase = 13 + bounce;
    const cy = 37;
    const maxLen = 46;
    const halfH = 22;

    // Classic chunky pure-white right-pointing triangle arrow with crisp lower bevel!
    for (let y = cy - halfH; y <= cy + halfH; y++) {
      const dy = Math.abs(y - cy);
      const frac = 1 - dy / halfH;
      const len = Math.round(frac * maxLen);
      for (let x = xBase; x <= xBase + len; x++) {
        let c = 3;
        if (y < cy - 4) c = 4; // bright upper half sheen!
        else if (y > cy + 8 || x < xBase + 5 && y > cy) c = 2; // subtle lower cool-gray bevel!
        if (x > xBase + maxLen - 9 && Math.abs(y - cy) < 5) {
          c = tipGlow ? 5 : 4;
        }
        px(tmp, x, y, c);
      }
    }
    // Slight inward notch at left back edge for classic dynamic SNES pointer silhouette!
    for (let y = cy - 6; y <= cy + 6; y++) {
      const notch = Math.round((1 - Math.abs(y - cy) / 7) * 4);
      for (let x = xBase; x < xBase + notch; x++) {
        tmp[y * S + x] = 0;
      }
    }
    commitThickOutline();

    // Crisp clean tip shine inside the cursor (no stray faint outer dots)
    if (tipGlow) {
      px(main, xBase + maxLen - 2, cy, 4);
      px(main, xBase + maxLen - 5, cy - 1, 4);
      px(main, xBase + maxLen - 5, cy + 1, 4);
    }

    flush();
    return canvas;
  };
})();
return menucursor_16bit;
},
function(){
const cheatcodebar_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 28],     // 1 outline
    [40, 42, 60],     // 2 dark gray plate deep
    [66, 70, 96],     // 3 dark gray plate mid
    [108, 116, 148],  // 4 plate bevel light
    [186, 198, 222],  // 5 white arrow shade
    [255, 255, 255],  // 6 pure white arrow
    [164, 24, 38],    // 7 red button deep
    [234, 48, 58],    // 8 red button mid
    [255, 134, 130],  // 9 red button light
    [206, 148, 22],   // 10 gold deep
    [252, 214, 54],   // 11 gold mid
    [255, 246, 154],  // 12 gold bright flash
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

  function drawArrow(cx, cy, dir, lit) {
    // 0:up, 1:down, 2:left, 3:right crisp pixel arrows!
    const cMain = lit === 2 ? 12 : (lit === 1 ? 11 : 6);
    const cSh = lit > 0 ? 10 : 5;
    if (dir === 0) {
      for (let r = 0; r < 5; r++) rect(main, cx - r, cy - 4 + r, cx + r, cy - 4 + r, r < 3 ? cMain : cSh);
      rect(main, cx - 1, cy + 1, cx + 1, cy + 4, cSh);
    } else if (dir === 1) {
      rect(main, cx - 1, cy - 4, cx + 1, cy - 1, cMain);
      for (let r = 0; r < 5; r++) rect(main, cx - r, cy + 4 - r, cx + r, cy + 4 - r, r < 3 ? cSh : cMain);
    } else if (dir === 2) {
      for (let r = 0; r < 5; r++) rect(main, cx - 4 + r, cy - r, cx - 4 + r, cy + r, r < 3 ? cMain : cSh);
      rect(main, cx + 1, cy - 1, cx + 4, cy + 1, cSh);
    } else {
      rect(main, cx - 4, cy - 1, cx - 1, cy + 1, cMain);
      for (let r = 0; r < 5; r++) rect(main, cx + 4 - r, cy - r, cx + 4 - r, cy + r, r < 3 ? cSh : cMain);
    }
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

    // Golden full-bar flash right after sequence completes!
    const allFlash = (t >= 28 && t <= 35);

    // Dark gray horizontal rounded retro command-input bar plate!
    for (let y = 25; y <= 49; y++) {
      for (let x = 6; x <= 67; x++) {
        const cx = x < 11 ? 11 - x : (x > 62 ? x - 62 : 0);
        const cy = y < 30 ? 30 - y : (y > 44 ? y - 44 : 0);
        if (cx * cx + cy * cy > 25) continue;
        let c = allFlash ? 10 : 3;
        if (y <= 27 || x <= 8) c = allFlash ? 12 : 4;
        else if (y >= 46 || x >= 65) c = allFlash ? 10 : 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Dark recessed inner bevel tray
    rect(main, 9, 29, 64, 45, allFlash ? 11 : 1);
    rect(main, 10, 30, 63, 44, allFlash ? 10 : 2);

    // Sequential gold light wave rippling left -> right across UP, DOWN, LEFT, RIGHT, RED button!
    const stepPos = (t < 28) ? (t / 28) * 6 : -10;
    const xs = [16, 26, 36, 46, 57];
    for (let i = 0; i < 4; i++) {
      const dist = Math.abs(i - stepPos);
      const lit = allFlash ? 2 : (dist < 0.7 ? 2 : dist < 1.4 ? 1 : 0);
      drawArrow(xs[i], 37, i, lit);
    }
    // Red round action button icon on right end!
    const bx = xs[4], by = 37;
    const btnLit = allFlash || Math.abs(4 - stepPos) < 0.9;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 18) continue;
        let c = btnLit ? (dx + dy < -1 ? 12 : 11) : (dx + dy < -1 ? 9 : dx + dy > 2 ? 7 : 8);
        if (dx === -1 && dy === -2) c = 6;
        px(main, bx + dx, by + dy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return cheatcodebar_16bit;
},
function(){
const stagecourse_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [164, 24, 38],    // 2 red deep
    [232, 48, 58],    // 3 red dot/node mid
    [255, 134, 130],  // 4 red light
    [26, 82, 182],    // 5 blue node deep
    [58, 146, 246],   // 6 blue node mid
    [146, 214, 255],  // 7 blue node light
    [194, 142, 20],   // 8 gold/yellow node deep
    [252, 212, 48],   // 9 gold/yellow node mid
    [255, 244, 148],  // 10 gold highlight
    [255, 255, 255],  // 11 pure white travel orb / glint
    [206, 216, 236],  // 12 node white rim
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

  function drawNode(cx, cy, d, m, l, pulse) {
    tmp.fill(0);
    const R = pulse ? 8.2 : 7.5;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > R + 0.5) continue;
        let c;
        if (dist > R - 1.5) c = pulse ? 11 : 12; // crisp retro white map node bezel!
        else if (dist > R - 2.4) c = 1;
        else c = (dx + dy < -2) ? l : (dx + dy > 2 ? d : m);
        if (dx === -2 && dy === -2) c = 11;
        px(tmp, cx + dx, cy + dy, c);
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

  // Winding S-curve trail coordinates from left blue node -> middle gold node -> right red node!
  function trailPos(u) {
    const x = 14 + u * 46;
    const y = 37 + Math.sin(u * Math.PI * 2) * 14;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Winding red dotted course path connecting all 3 nodes!
    for (let k = 0; k <= 16; k++) {
      const u = k / 16;
      const [dx, dy] = trailPos(u);
      tmp.fill(0);
      for (let ry = -2; ry <= 2; ry++) {
        for (let rx = -2; rx <= 2; rx++) {
          if (rx * rx + ry * ry <= 3) px(tmp, Math.round(dx) + rx, Math.round(dy) + ry, (rx + ry < 0) ? 4 : 3);
        }
      }
      commitOutline();
    }

    // 3 circular stage node medallions (BLUE start, GOLD mid, RED boss/goal!)
    const uDot = t <= 30 ? t / 30 : 1 - (t - 30) / 14;
    drawNode(14, 37, 5, 6, 7, uDot < 0.08);
    drawNode(37, 37, 8, 9, 10, Math.abs(uDot - 0.5) < 0.08);
    drawNode(60, 37, 2, 3, 4, uDot > 0.92);

    // Small glowing white energy dot hopping cheerfully along the winding dotted trail!
    const [tx, ty] = trailPos(uDot);
    const hop = Math.abs(Math.sin(uDot * Math.PI * 8)) * 3.8;
    tmp.fill(0);
    for (let ry = -3; ry <= 3; ry++) {
      for (let rx = -3; rx <= 3; rx++) {
        const d2 = rx * rx + ry * ry;
        if (d2 > 9) continue;
        px(tmp, Math.round(tx) + rx, Math.round(ty - hop) + ry, d2 <= 4 ? 11 : 10);
      }
    }
    commitOutline();

    flush();
    return canvas;
  };
})();
return stagecourse_16bit;
}
]);
