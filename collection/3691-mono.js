window.pixelBatch("3691-mono",[
function(){
const continueclock_mono = (() => {
  // コンティニュー待機枠 1bit engraving (156px, 48f loop)
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const CX = 78, CY = 78;

  (function bakeStatic() {
    // Chunky rounded-square red outer bezel frame
    for (let y = 23; y <= 131; y++) {
      for (let x = 23; x <= 131; x++) {
        const cx0 = x < 38 ? 38 - x : (x > 116 ? x - 116 : 0);
        const cy0 = y < 38 ? 38 - y : (y > 116 ? y - 116 : 0);
        if (cx0 * cx0 + cy0 * cy0 > 225) continue;
        let d = 9.2;
        if (y <= 30 || x <= 30) d = 3.5;
        else if (y >= 124 || x >= 124) d = 13.0;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);

    // Inner dark recessed square screen
    for (let y = 34; y <= 120; y++) {
      for (let x = 34; x <= 120; x++) {
        const cx0 = x < 44 ? 44 - x : (x > 110 ? x - 110 : 0);
        const cy0 = y < 44 ? 44 - y : (y > 110 ? y - 110 : 0);
        if (cx0 * cx0 + cy0 * cy0 > 100) continue;
        const onRim = (y <= 35 || y >= 119 || x <= 35 || x >= 119);
        setP(staticBuf, x, y, onRim ? 2 : shade(x, y, 14.5));
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let fillFrac = 1.0, arrowSpin = 0, glint = false;
    if (t <= 30) fillFrac = 1 - t / 30;
    else if (t <= 44) {
      const u = (t - 30) / 14;
      fillFrac = u; arrowSpin = u * Math.PI * 2; glint = u > 0.72;
    } else { fillFrac = 1; glint = true; }

    // Circular progress ring gauge
    for (let y = CY - 40; y <= CY + 40; y++) {
      for (let x = CX - 40; x <= CX + 40; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d < 28.5 || d > 38.5) continue;
        if (d < 30.2 || d > 36.8) { setP(main, x, y, 2); continue; }
        const a = (((Math.atan2(dy, dx) + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const frac = a / (Math.PI * 2);
        const active = (t <= 30) ? (frac >= (1 - fillFrac)) : (frac <= fillFrac);
        setP(main, x, y, active ? (d < 33.2 ? 1 : shade(x, y, 2.5)) : shade(x, y, 11.5));
      }
    }

    // Central rotating circular retry arrow icon
    for (let a = 0.25; a <= Math.PI * 1.56; a += 0.04) {
      const ra = a + arrowSpin - Math.PI * 0.5;
      const ax = CX + Math.cos(ra) * 16.0;
      const ay = CY + Math.sin(ra) * 16.0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.5) {
            setP(tmp, ax + dx, ay + dy, (a < 0.85 || glint) ? 1 : shade(ax + dx, ay + dy, dy > 0 ? 4.5 : 0));
          }
        }
      }
    }
    // Crisp triangular arrowhead tip
    const headA = Math.PI * 1.58 + arrowSpin - Math.PI * 0.5;
    const tx = CX + Math.cos(headA) * 16.0, ty = CY + Math.sin(headA) * 16.0;
    const dirX = -Math.sin(headA), dirY = Math.cos(headA);
    const radX = Math.cos(headA), radY = Math.sin(headA);
    for (let s = 0; s <= 11; s++) {
      const span = Math.max(0, Math.round((11 - s) * 0.85));
      for (let w = -span; w <= span; w++) {
        setP(tmp, tx + dirX * s + radX * w, ty + dirY * s + radY * w, glint ? 1 : (w < 0 ? 1 : shade(tx, ty, 3.0)));
      }
    }
    stamp(main, tmp, 2);

    if (glint) {
      for (let i = -4; i <= 4; i++) {
        setP(main, CX + i, 36, 1); setP(main, CX, 36 + i, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return continueclock_mono;
},
function(){
const scorecounter_mono = (() => {
  // スコアカウンター枠 1bit engraving (156px, 40f loop)
  const S = 156, N = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function inStar(x, y, outerR, innerR) {
    const a = Math.atan2(y, x) + Math.PI / 2;
    const d = Math.hypot(x, y);
    const sector = Math.PI / 5;
    let m = ((a % (2 * sector)) + 2 * sector) % (2 * sector);
    if (m > sector) m = 2 * sector - m;
    return d <= (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
  }

  (function bakeStatic() {
    // Rounded matte-black horizontal score counter housing
    for (let y = 48; y <= 106; y++) {
      for (let x = 15; x <= 139; x++) {
        const cx = x < 26 ? 26 - x : (x > 128 ? x - 128 : 0);
        const cy = y < 59 ? 59 - y : (y > 95 ? y - 95 : 0);
        if (cx * cx + cy * cy > 121) continue;
        let d = 11.2;
        if (y <= 53 || x <= 20) d = 5.2;
        else if (y >= 99 || x >= 133) d = 14.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);
    // Dark recessed LCD cavity for 6 LED bar segments
    rectD(staticBuf, 55, 59, 131, 95, () => 2);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // 6 LED bar segments rippling left-to-right (NO numbers)
    const wavePos = (t / 28) * 7.5;
    for (let i = 0; i < 6; i++) {
      const sx = 61 + i * 11;
      const dist = t <= 28 ? Math.abs(i - wavePos) : 10;
      const dTop = dist < 0.7 ? 0 : (dist < 1.5 || (t > 28 && t <= 34) ? 2.5 : 6.2);
      const dBot = dist < 0.7 ? 2.0 : (dist < 1.5 || (t > 28 && t <= 34) ? 6.5 : 10.5);
      rectD(main, sx, 65, sx + 7, 89, (x, y) => shade(x, y, y < 76 ? dTop : dBot));
      if (dist < 0.7) rectD(main, sx + 1, 67, sx + 6, 70, () => 1);
    }

    // Left golden 5-point star badge bouncing after wave completes
    const bounce = (t >= 27 && t <= 37) ? Math.round(Math.sin(((t - 27) / 10) * Math.PI) * 11) : 0;
    const scx = 36, scy = 76 - bounce;
    for (let dy = -17; dy <= 17; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        if (!inStar(dx, dy, 16.0, 7.0)) continue;
        setP(tmp, scx + dx, scy + dy, shade(scx + dx, scy + dy, dx + dy < -2 ? 0 : (dx + dy > 5 ? 6.2 : 1.5)));
      }
    }
    stamp(main, tmp, 2);

    if (bounce >= 8) {
      for (const [kx, ky] of [[scx, scy - 20], [scx - 14, scy - 11], [scx + 14, scy - 11]]) {
        rectD(main, kx - 1, ky - 1, kx + 1, ky + 1, () => 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scorecounter_mono;
},
function(){
const highscoresash_mono = (() => {
  // ハイスコア王冠リボン 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawStar(cx, cy, size) {
    const r = size * 2;
    for (let i = -r; i <= r; i++) {
      setP(main, cx + i, cy, 2); setP(main, cx, cy + i, 2);
      setP(main, cx + i, cy - 1, 2); setP(main, cx + i, cy + 1, 2);
      setP(main, cx - 1, cy + i, 2); setP(main, cx + 1, cy + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      setP(main, cx + i, cy, 1); setP(main, cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    // Swallowtail ribbon tails behind horizontal sash
    for (let y = 93; y <= 125; y++) {
      for (let x = 15; x <= 42; x++) {
        if (Math.abs(y - 109) < (24 - x) * 0.7) continue;
        setP(tmp, x, y, shade(x, y, (y <= 97 || y >= 121) ? 12.2 : 9.2));
      }
      for (let x = 112; x <= 139; x++) {
        if (Math.abs(y - 109) < (x - 130) * 0.7) continue;
        setP(tmp, x, y, shade(x, y, (y <= 97 || y >= 121) ? 12.2 : 9.2));
      }
    }
    stamp(main, tmp, 3);

    // Horizontal gold banner sash with dark red border stripes
    const sheenX = 25 + Math.round((t / N) * 110);
    for (let y = 84; y <= 116; y++) {
      for (let x = 30; x <= 124; x++) {
        let d;
        if (y <= 89 || y >= 111) d = (y <= 86 ? 7.2 : y >= 114 ? 12.0 : 9.5);
        else if (Math.abs((x + y * 0.6) - sheenX) < 8) d = 0;
        else d = y <= 95 ? 0.5 : (y >= 105 ? 5.5 : 2.5);
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);
    // Center crest emblem bar (NO text/numbers)
    rectD(main, 46, 99, 108, 102, () => 2);
    rectD(main, 71, 94, 83, 107, () => 2);
    rectD(main, 73, 96, 81, 105, (x, y) => shade(x, y, (y <= 98 || x <= 75) ? 0 : 7.5));

    // Floating 3-peaked regal golden crown
    const floatY = Math.round(Math.sin((t / N) * Math.PI * 2) * 7.0);
    const cy = 57 - floatY;
    for (let y = cy - 25; y <= cy + 19; y++) {
      for (let x = 38; x <= 116; x++) {
        const dx = x - 77, ax = Math.abs(dx);
        let topY = cy + 4;
        if (ax < 14) topY = cy - 23 + ax * 1.4;
        else if (ax >= 19 && ax <= 39) topY = cy - 17 + Math.abs(ax - 30.5) * 1.6;
        else if (ax >= 14 && ax < 19) topY = cy - 4;
        if (y < topY) continue;
        if (ax > 35 + (cy + 19 - y) * 0.14) continue;
        let d = 2.5;
        if (dx < -12 || y < topY + 4) d = 0;
        else if (dx > 16 || y >= cy + 13) d = 6.2;
        if (y >= cy + 9 && y <= cy + 13) d = dx < 0 ? 0.8 : 7.2;
        if (Math.abs((x + y * 0.7) - (sheenX - 4)) < 6) d = 0;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    // Round pearl tips atop all 3 peaks
    for (const [px0, py0] of [[46, cy - 19], [77, cy - 25], [108, cy - 19]]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy <= 21) setP(tmp, px0 + dx, py0 + dy, dx + dy < -1 ? 1 : shade(px0 + dx, py0 + dy, 3.0));
        }
      }
    }
    stamp(main, tmp, 3);

    // 3 crown jewels embedded along band
    for (const [jx, jt] of [[52, 6.2], [77, 10.5], [102, 8.2]]) {
      rectD(main, jx - 4, cy + 4, jx + 4, cy + 12, () => 2);
      rectD(main, jx - 2, cy + 6, jx + 2, cy + 10, (x, y) => (x === jx - 2 && y === cy + 6 ? 1 : shade(x, y, jt)));
    }

    // Twinkling white star particles flanking crown
    const s1 = [0, 1, 2, 3, 2, 1, 0, 0][Math.floor(t / 5.5) % 8];
    const s2 = [0, 0, 1, 2, 3, 2, 1, 0][Math.floor(t / 5.5) % 8];
    if (s1 > 0) { drawStar(25, 46 - floatY, s1); drawStar(129, 59 - floatY, s1); }
    if (s2 > 0) { drawStar(34, 70, s2); drawStar(120, 34 - floatY, s2); }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return highscoresash_mono;
},
function(){
const questionblock_mono = (() => {
  // はてなアイテム箱 1bit engraving (156px, 40f loop)
  const S = 156, N = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawSpark(cx, cy, big) {
    const r = big ? 6 : 4;
    for (let i = -r; i <= r; i++) {
      setP(main, cx + i, cy - 1, 2); setP(main, cx + i, cy + 1, 2);
      setP(main, cx - 1, cy + i, 2); setP(main, cx + 1, cy + i, 2);
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      setP(main, cx + i, cy, 1); setP(main, cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    // Bump-from-below upward hop & bounce
    let dy = 0;
    if (t >= 6 && t <= 16) dy = -Math.round(Math.sin(((t - 6) / 10) * Math.PI) * 21);
    else if (t > 16 && t <= 20) dy = Math.round(Math.sin(((t - 16) / 4) * Math.PI) * 4);

    const x0 = 32, x1 = 122, y0 = 44 + dy, y1 = 131 + dy;

    // Beveled golden-bordered vibrant orange item cube (NO text/symbols)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((y <= y0 + 1 || y >= y1 - 1) && (x <= x0 + 1 || x >= x1 - 1)) continue;
        const onTop = y <= y0 + 7, onLeft = x <= x0 + 7;
        const onBot = y >= y1 - 7, onRight = x >= x1 - 7;
        let d;
        if (onTop || onLeft || onBot || onRight) {
          d = (onBot || onRight) ? ((y >= y1 - 2 || x >= x1 - 2) ? 7.2 : 3.2) : ((y <= y0 + 2 || x <= x0 + 2) ? 0 : 1.8);
        } else {
          const lx = x - (x0 + 8), ly = y - (y0 + 8);
          d = (lx < 6 || ly < 6) ? 2.5 : (lx > 68 || ly > 66 ? 10.5 : 6.2);
          if (Math.abs((lx + ly) - (34 + (dy < -4 ? 8 : 0))) < 10) d = Math.max(0, d - 3.5);
          if (Math.abs((lx + ly) - 21) < 4 && lx < 34 && ly < 34) d = 0;
        }
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // Crisp inner recessed seam between gold rim & orange face
    rectD(main, x0 + 8, y0 + 8, x1 - 8, y0 + 9, () => 2);
    rectD(main, x0 + 8, y1 - 9, x1 - 8, y1 - 8, () => 2);
    rectD(main, x0 + 8, y0 + 8, x0 + 9, y1 - 8, () => 2);
    rectD(main, x1 - 9, y0 + 8, x1 - 8, y1 - 8, () => 2);

    // 4 crisp corner metal rivets
    for (const [rx, ry] of [[x0 + 13, y0 + 13], [x1 - 19, y0 + 13], [x0 + 13, y1 - 19], [x1 - 19, y1 - 19]]) {
      rectD(main, rx, ry, rx + 6, ry + 6, () => 2);
      rectD(main, rx + 1, ry + 1, rx + 5, ry + 5, (x, y) => (x <= rx + 3 && y <= ry + 3 ? 1 : shade(x, y, 7.5)));
    }

    // 3 white sparkle particles bursting upward from top face
    if (t >= 9 && t <= 22) {
      const u = (t - 9) / 13;
      const arc = Math.sin(u * Math.PI);
      drawSpark(50 - u * 8, 29 - arc * 15, u < 0.6);
      drawSpark(78, 25 - arc * 17, u < 0.75);
      drawSpark(105 + u * 8, 29 - arc * 15, u < 0.6);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return questionblock_mono;
},
function(){
const retrocontroller_mono = (() => {
  // レトロゲームパッド 1bit engraving (156px, 40f loop)
  const S = 156, N = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  (function bakeStatic() {
    // Rounded-corner white & gray retro gamepad shell
    for (let y = 44; y <= 108; y++) {
      for (let x = 15; x <= 139; x++) {
        const cx = x < 34 ? 34 - x : (x > 120 ? x - 120 : 0);
        const cy = y < 63 ? 63 - y : (y > 89 ? y - 89 : 0);
        if (cx * cx + cy * cy > 361) continue;
        const d = (y <= 51 || x <= 22) ? 0 : (y >= 97 ? 6.2 : 2.2);
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);

    // Dark recessed center faceplate inlay
    for (let y = 53; y <= 95; y++) {
      for (let x = 23; x <= 131; x++) {
        const cx = x < 34 ? 34 - x : (x > 120 ? x - 120 : 0);
        const cy = y < 63 ? 63 - y : (y > 85 ? y - 85 : 0);
        if (cx * cx + cy * cy > 121) continue;
        setP(staticBuf, x, y, shade(x, y, y <= 56 ? 13.5 : 10.5));
      }
    }
    // Decorative center stripe bars & start/select pills
    rectD(staticBuf, 61, 57, 91, 63, () => 2);
    rectD(staticBuf, 61, 82, 91, 91, () => 2);
    rectD(staticBuf, 65, 74, 72, 78, (x, y) => (y === 74 ? 1 : 2));
    rectD(staticBuf, 80, 74, 87, 78, (x, y) => (y === 74 ? 1 : 2));
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    const pressB = (t >= 4 && t <= 9) || (t >= 24 && t <= 29);
    const pressA = (t >= 13 && t <= 18) || (t >= 33 && t <= 38);
    const tiltR = (t >= 10 && t <= 20);

    // Left matte-black D-pad cross inside recessed circle
    const dx = 40, dy = 74;
    for (let y = -17; y <= 17; y++) {
      for (let x = -17; x <= 17; x++) {
        if (x * x + y * y <= 270) setP(main, dx + x, dy + y, shade(dx + x, dy + y, 13.5));
      }
    }
    rectD(tmp, dx - 13, dy - 5, dx + 13, dy + 5, () => 2);
    rectD(tmp, dx - 5, dy - 13, dx + 5, dy + 13, () => 2);
    stamp(main, tmp, 2);
    // Specular edge bevels shifting right when pressed
    rectD(main, dx - 11, dy - 3, dx - 4, dy + 2, () => shade(dx, dy, 4.2));
    rectD(main, dx - 3, dy - 11, dx + 2, dy - 4, () => shade(dx, dy, 4.2));
    if (tiltR) rectD(main, dx - 11, dy - 3, dx - 8, dy + 1, () => 1);
    else rectD(main, dx + 4, dy - 3, dx + 11, dy + 2, () => shade(dx, dy, 4.2));
    rectD(main, dx - 2, dy - 2, dx + 2, dy + 2, () => 2);

    // Right pair of glossy round action buttons pressing alternately
    function drawBtn(bx, by, pressed) {
      const oy = pressed ? 2 : 0;
      for (let y = -11; y <= 11; y++) {
        for (let x = -11; x <= 11; x++) {
          if (x * x + y * y <= 118) setP(main, bx + x, by + y, 2);
        }
      }
      for (let y = -7; y <= 7; y++) {
        for (let x = -7; x <= 7; x++) {
          const r2 = x * x + y * y;
          if (r2 > 50) continue;
          if (Math.hypot(x + 2.5, y + 2.5) < 2.2) setP(tmp, bx + x, by + oy + y, 1);
          else setP(tmp, bx + x, by + oy + y, shade(bx + x, by + oy + y, pressed ? 2.5 : (7.5 + (x + y) * 0.55)));
        }
      }
      stamp(main, tmp, 2);
      if (pressed) {
        for (const [kx, ky] of [[bx - 9, by - 9], [bx + 9, by - 9]]) {
          rectD(main, kx - 1, ky - 1, kx + 1, ky + 1, () => 1);
        }
      }
    }
    drawBtn(97, 80, pressB);
    drawBtn(118, 67, pressA);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return retrocontroller_mono;
},
function(){
const livescounter_mono = (() => {
  // 残機アイコン列 1bit engraving (156px, 40f loop)
  const S = 156, N = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const fillPoly = (buf, pts, fn) => {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) setP(buf, x, y, fn(x, y));
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawShip(cx, cy, blinkWhite, flameLen) {
    // Sleek sculpted retro arcade spaceship facing upward
    // Swept dark wings
    fillPoly(tmp, [[cx - 17, cy + 16], [cx - 7, cy - 3], [cx - 5, cy + 13]], (x, y) => blinkWhite ? 1 : shade(x, y, x < cx - 10 ? 7.2 : 11.2));
    fillPoly(tmp, [[cx + 17, cy + 16], [cx + 7, cy - 3], [cx + 5, cy + 13]], (x, y) => blinkWhite ? 1 : shade(x, y, x > cx + 10 ? 12.2 : 9.2));
    // Central bright fuselage body
    fillPoly(tmp, [[cx, cy - 22], [cx + 9, cy + 2], [cx + 8, cy + 16], [cx - 8, cy + 16], [cx - 9, cy + 2]], (x, y) => {
      if (blinkWhite) return 1;
      return shade(x, y, x < cx ? 1.0 : (x > cx + 4 ? 7.5 : 3.5));
    });
    // Crisp dark wing-body seams & oval cockpit canopy
    if (!blinkWhite) {
      for (let y = cy + 1; y <= cy + 15; y++) {
        setP(tmp, cx - 7, y, 2); setP(tmp, cx + 7, y, 2);
      }
      for (let dy = -9; dy <= 2; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if ((dx * dx) / 14 + ((dy + 4) * (dy + 4)) / 24 <= 1.0) {
            setP(tmp, cx + dx, cy + dy, (dx <= -1 && dx >= -2 && dy <= -4 && dy >= -6) ? 1 : 2);
          }
        }
      }
    }
    // Engine nozzles & flickering twin thruster flames
    if (flameLen > 0) {
      const f = flameLen === 2 ? 10 : 6;
      fillPoly(tmp, [[cx - 5, cy + 17], [cx - 2, cy + 17], [cx - 3.5, cy + 17 + f]], () => 1);
      fillPoly(tmp, [[cx + 2, cy + 17], [cx + 5, cy + 17], [cx + 3.5, cy + 17 + f]], () => 1);
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const flame = (t % 4 < 2) ? 2 : 1;
    const blinkWhite = (t >= 8 && t <= 11) || (t >= 18 && t <= 21);
    const hop = (t >= 7 && t <= 24) ? Math.round(Math.sin(((t - 7) / 17) * Math.PI) * 15) : 0;

    drawShip(32, 82, false, flame);
    drawShip(78, 82, false, flame);
    drawShip(124, 82 - hop, blinkWhite, flame);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return livescounter_mono;
},
function(){
const charaselect_mono = (() => {
  // キャラ選択グリッド 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawSilhouette(buf, cx, botY, fn, variant) {
    // Head & shoulders ONLY (NO face details)
    for (let dy = -9; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (dx * dx + dy * dy <= 76) setP(buf, cx + dx, botY - 25 + dy, fn(cx + dx, botY - 25 + dy, dx, dy));
      }
    }
    if (variant === 0) {
      // Spiky crest
      rectD(buf, cx - 5, botY - 36, cx - 2, botY - 33, () => 1);
      rectD(buf, cx - 1, botY - 38, cx + 2, botY - 33, () => 1);
      rectD(buf, cx + 3, botY - 36, cx + 6, botY - 33, () => 1);
    } else if (variant === 1) {
      // Hat brim
      rectD(buf, cx - 11, botY - 33, cx + 11, botY - 29, (x, y) => fn(x, y, -4, -4));
    } else if (variant === 2) {
      // Top bun / knob
      rectD(buf, cx - 5, botY - 37, cx + 5, botY - 31, (x, y) => fn(x, y, -4, -4));
    } else {
      // Twin ear/horn tufts
      rectD(buf, cx - 10, botY - 37, cx - 5, botY - 31, () => 1);
      rectD(buf, cx + 5, botY - 37, cx + 10, botY - 31, () => 1);
    }
    for (let y = botY - 15; y <= botY; y++) {
      const hw = Math.min(15, 6 + (y - (botY - 15)) * 1.15);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        setP(buf, x, y, fn(x, y, x - cx, y - botY));
      }
    }
  }

  const slots = [
    { x0: 32, y0: 32, v: 0, fn: (x, y, dx) => shade(x, y, dx < -2 ? 1.5 : 5.5) },                  // red light-mid
    { x0: 80, y0: 32, v: 1, fn: (x, y, dx) => shade(x, y, dx < -2 ? 0 : 2.0) },                    // blue crisp bright
    { x0: 80, y0: 80, v: 3, fn: (x, y) => (((x + y) % 5 === 0) ? 2 : 1) },                         // purple striped
    { x0: 32, y0: 80, v: 2, fn: (x, y, dx) => shade(x, y, dx < -2 ? 4.2 : 9.0) }                   // green deep halftone
  ];

  (function bakeStatic() {
    // Deep navy rounded outer frame
    for (let y = 19; y <= 135; y++) {
      for (let x = 19; x <= 135; x++) {
        const cx = x < 32 ? 32 - x : (x > 122 ? x - 122 : 0);
        const cy = y < 32 ? 32 - y : (y > 122 ? y - 122 : 0);
        if (cx * cx + cy * cy > 169) continue;
        setP(tmp, x, y, shade(x, y, (y <= 24 || x <= 24) ? 5.2 : (y >= 129 || x >= 129 ? 14.5 : 10.5)));
      }
    }
    stamp(staticBuf, tmp, 3);
    // Crisp white inner rim accent
    rectD(staticBuf, 30, 23, 124, 24, () => 1);
    rectD(staticBuf, 23, 30, 24, 124, () => 1);

    for (const s of slots) {
      rectD(staticBuf, s.x0, s.y0, s.x0 + 44, s.y0 + 44, () => 2);
      drawSilhouette(staticBuf, s.x0 + 22, s.y0 + 41, s.fn, s.v);
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    const activeIdx = Math.floor(t / 11) % 4;
    const pulse = (t % 11 < 5) ? 1 : 0;
    const a = slots[activeIdx];
    // Bold bright selection cursor frame cycling clockwise TL -> TR -> BR -> BL
    for (const [x0, y0, x1, y1] of [
      [a.x0 - 2, a.y0 - 2, a.x0 + 46, a.y0 + 2],
      [a.x0 - 2, a.y0 + 42, a.x0 + 46, a.y0 + 46],
      [a.x0 - 2, a.y0 - 2, a.x0 + 2, a.y0 + 46],
      [a.x0 + 42, a.y0 - 2, a.x0 + 46, a.y0 + 46]
    ]) {
      rectD(main, x0, y0, x1, y1, (x, y) => {
        if (x === x0 || x === x1 || y === y0 || y === y1) return 2;
        return pulse ? 1 : shade(x, y, 2.0);
      });
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charaselect_mono;
},
function(){
const menucursor_mono = (() => {
  // コマンド選択矢印 1bit engraving (156px, 36f loop)
  const S = 156, N = 36;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const stamp = (dst, src, thick = 4) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const bounce = Math.round(Math.sin((t / N) * Math.PI * 4) * 9.0 + Math.sin((t / N) * Math.PI * 2) * 3.0);
    const tipGlow = Math.cos((t / N) * Math.PI * 4) > 0.35;

    const xBase = 29 + bounce, CY = 78;
    const maxLen = 96, halfH = 46;

    // Classic chunky pure-white right-pointing triangle arrow with subtle lower bevel
    for (let y = CY - halfH; y <= CY + halfH; y++) {
      const dy = Math.abs(y - CY);
      const frac = 1 - dy / halfH;
      const len = Math.round(frac * maxLen);
      for (let x = xBase; x <= xBase + len; x++) {
        let d = 0;
        if (y > CY + 17 || (x < xBase + 10 && y > CY + 2)) d = 3.2;
        else if (y > CY + 5) d = 1.0;
        if (x > xBase + maxLen - 18 && Math.abs(y - CY) < 10 && tipGlow) d = 0;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    // Slight inward notch at back left edge
    for (let y = CY - 13; y <= CY + 13; y++) {
      const notch = Math.round((1 - Math.abs(y - CY) / 14) * 8.5);
      for (let x = xBase; x < xBase + notch; x++) tmp[y * S + x] = 0;
    }
    stamp(main, tmp, 4);

    // Subtle crisp engraved bevel highlight divider line down center when tip shines
    if (tipGlow) {
      for (let x = xBase + 14; x < xBase + maxLen - 10; x += 2) {
        setP(main, x, CY + 1, 2);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return menucursor_mono;
},
function(){
const cheatcodebar_mono = (() => {
  // 隠しコマンド入力列 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rectD = (buf, x0, y0, x1, y1, fn) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const v = fn(x, y);
        if (v) setP(buf, x, y, v);
      }
    }
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  function drawArrow(cx, cy, dir, lit) {
    // Crisp high-res UP, DOWN, LEFT, RIGHT arrows
    const vFn = (x, y, hi) => (lit === 2 ? 1 : lit === 1 ? (hi ? 1 : shade(x, y, 2.5)) : (hi ? 1 : shade(x, y, 4.5)));
    if (dir === 0) {
      for (let r = 0; r < 10; r++) rectD(main, cx - r, cy - 9 + r, cx + r, cy - 9 + r, (x, y) => vFn(x, y, r < 6));
      rectD(main, cx - 3, cy + 1, cx + 3, cy + 9, (x, y) => vFn(x, y, false));
    } else if (dir === 1) {
      rectD(main, cx - 3, cy - 9, cx + 3, cy - 1, (x, y) => vFn(x, y, true));
      for (let r = 0; r < 10; r++) rectD(main, cx - r, cy + 9 - r, cx + r, cy + 9 - r, (x, y) => vFn(x, y, r >= 6));
    } else if (dir === 2) {
      for (let r = 0; r < 10; r++) rectD(main, cx - 9 + r, cy - r, cx - 9 + r, cy + r, (x, y) => vFn(x, y, r < 6));
      rectD(main, cx + 1, cy - 3, cx + 9, cy + 3, (x, y) => vFn(x, y, false));
    } else {
      rectD(main, cx - 9, cy - 3, cx - 1, cy + 3, (x, y) => vFn(x, y, true));
      for (let r = 0; r < 10; r++) rectD(main, cx + 9 - r, cy - r, cx + 9 - r, cy + r, (x, y) => vFn(x, y, r >= 6));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const allFlash = (t >= 28 && t <= 35);

    // Rounded dark retro command-input bar plate
    for (let y = 52; y <= 103; y++) {
      for (let x = 13; x <= 141; x++) {
        const cx = x < 24 ? 24 - x : (x > 130 ? x - 130 : 0);
        const cy = y < 63 ? 63 - y : (y > 92 ? y - 92 : 0);
        if (cx * cx + cy * cy > 121) continue;
        let d = allFlash ? 1.5 : 10.5;
        if (y <= 57 || x <= 18) d = allFlash ? 0 : 5.2;
        else if (y >= 97 || x >= 136) d = allFlash ? 4.2 : 14.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // Inner recessed tray
    rectD(main, 19, 61, 135, 95, () => allFlash ? 1 : 2);
    rectD(main, 21, 63, 133, 93, (x, y) => shade(x, y, allFlash ? 4.5 : 13.5));

    // Sequential gold light wave across UP, DOWN, LEFT, RIGHT + round action button
    const stepPos = t < 28 ? (t / 28) * 6 : -10;
    const xs = [34, 55, 76, 97, 120];
    for (let i = 0; i < 4; i++) {
      const dist = Math.abs(i - stepPos);
      const lit = allFlash ? 2 : (dist < 0.7 ? 2 : dist < 1.4 ? 1 : 0);
      drawArrow(xs[i], 78, i, lit);
    }
    // Round action button icon at right end
    const bx = xs[4], by = 78;
    const btnLit = allFlash || Math.abs(4 - stepPos) < 0.9;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 82) continue;
        if (d2 > 62) { setP(main, bx + dx, by + dy, 2); continue; }
        if (Math.hypot(dx + 3, dy + 3) < 2.4) { setP(main, bx + dx, by + dy, 1); continue; }
        setP(main, bx + dx, by + dy, btnLit ? 1 : shade(bx + dx, by + dy, 8.2 + (dx + dy) * 0.45));
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheatcodebar_mono;
},
function(){
const stagecourse_mono = (() => {
  // ステージ選択コース図 1bit engraving (156px, 44f loop)
  const S = 156, N = 44;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const staticBuf = new Uint8Array(S * S);

  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  const shade = (x, y, d) => (d >= 16 ? 2 : d <= 0 ? 1 : (bayer(x, y) < d ? 2 : 1));
  const setP = (buf, x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const stamp = (dst, src, thick = 2) => {
    const r2 = thick * thick + 0.5;
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        if (!src[y * S + x]) continue;
        for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !src[ny * S + nx]) dst[ny * S + nx] = 2;
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
    src.fill(0);
  };

  const trailPos = u => [29 + u * 98, 78 + Math.sin(u * Math.PI * 2) * 30];

  (function bakeStatic() {
    // Winding dotted S-curve course trail
    for (let k = 0; k <= 16; k++) {
      const [dx, dy] = trailPos(k / 16);
      for (let ry = -4; ry <= 4; ry++) {
        for (let rx = -4; rx <= 4; rx++) {
          if (rx * rx + ry * ry <= 14) {
            setP(tmp, Math.round(dx) + rx, Math.round(dy) + ry, shade(Math.round(dx) + rx, Math.round(dy) + ry, (rx + ry < -1) ? 5.2 : 10.5));
          }
        }
      }
      stamp(staticBuf, tmp, 2);
    }
  })();

  function drawNode(cx, cy, tone, pulse) {
    const R = pulse ? 17.5 : 15.8;
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > R + 1.0) continue;
        if (dist > R - 3.2) setP(tmp, cx + dx, cy + dy, 1);
        else if (dist > R - 5.2) setP(tmp, cx + dx, cy + dy, 2);
        else if (Math.hypot(dx + 4, dy + 4) < 3.0) setP(tmp, cx + dx, cy + dy, 1);
        else setP(tmp, cx + dx, cy + dy, shade(cx + dx, cy + dy, tone + (dx + dy) * 0.25));
      }
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    const uDot = t <= 30 ? t / 30 : 1 - (t - 30) / 14;
    drawNode(29, 78, 6.2, uDot < 0.08);
    drawNode(78, 78, 1.0, Math.abs(uDot - 0.5) < 0.08);
    drawNode(127, 78, 10.5, uDot > 0.92);

    // Glowing white energy orb hopping cheerfully along winding S-curve
    const [tx, ty] = trailPos(uDot);
    const hop = Math.abs(Math.sin(uDot * Math.PI * 8)) * 8.0;
    for (let ry = -6; ry <= 6; ry++) {
      for (let rx = -6; rx <= 6; rx++) {
        if (rx * rx + ry * ry <= 36) setP(tmp, Math.round(tx) + rx, Math.round(ty - hop) + ry, 1);
      }
    }
    stamp(main, tmp, 2);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stagecourse_mono;
}
]);
