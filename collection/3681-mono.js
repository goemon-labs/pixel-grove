window.pixelBatch("3681-mono",[
function(){
const cardbooster_mono = (() => {
  // トレカパック 1bit engraving (156px, 44f loop)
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    let peek = 0;
    if (t >= 6 && t <= 16) peek = Math.round(((t - 6) / 10) * 21);
    else if (t > 16 && t <= 28) peek = 21;
    else if (t > 28 && t <= 38) peek = Math.round((1 - (t - 28) / 10) * 21);

    // Holographic peeking rare card
    if (peek > 0) {
      for (let y = 38 - peek; y <= 52; y++) {
        for (let x = 52; x <= 108; x++) {
          if (y === 38 - peek || y === 39 - peek || x <= 53 || x >= 107) setP(tmp, x, y, 1);
          else {
            const band = Math.floor((x + y - t * 1.5) / 6) % 4;
            setP(tmp, x, y, band === 0 ? 1 : band === 2 ? shade(x, y, 8) : shade(x, y, 3.2));
          }
        }
      }
      stamp(main, tmp, 2);
    }

    // Crimped foil booster pack body with serrated zigzag ends
    const topOpen = peek > 4 ? 4 : 0;
    for (let y = 29 + topOpen; y <= 133; y++) {
      for (let x = 40; x <= 114; x++) {
        if ((y === 29 + topOpen || y === 133) && (((x - 40) % 8) >= 2 && ((x - 40) % 8) <= 5)) continue;
        let d;
        if (y <= 42 + topOpen || y >= 120) {
          // Vertical crimped gold foil bands
          if (y === 42 + topOpen || y === 120) d = 16;
          else d = (x % 4 < 2) ? 1.5 : 6.2;
          if (x < 54 && y < 42 + topOpen) d = Math.max(0, d - 2.0);
        } else {
          // Deep navy foil body with glossy diagonal sheen sweep
          const diag = (x + y - t * 4.5);
          d = (x < 49 || y < 51) ? 7.8 : (x > 105 || y > 112 ? 14.5 : 11.5);
          if (Math.abs((x - y) + 25) < 10) d = 8.2;
          if (peek > 8 && Math.abs(((diag % 96) + 96) % 96 - 48) < 6) d = 0;
        }
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // Ornate diamond emblem stamped in pack center
    const CX = 78, CY = 82;
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -23; dx <= 23; dx++) {
        const manh = Math.abs(dx) + Math.abs(dy);
        if (manh > 23) continue;
        if (manh > 20 || (manh >= 12 && manh <= 13)) setP(main, CX + dx, CY + dy, 2);
        else if (manh > 13) setP(main, CX + dx, CY + dy, (dx + dy < 0) ? 1 : shade(CX + dx, CY + dy, 4.5));
        else if (manh <= 5) setP(main, CX + dx, CY + dy, 1);
        else setP(main, CX + dx, CY + dy, shade(CX + dx, CY + dy, dx + dy < 0 ? 7.2 : 13.5));
      }
    }
    // Vertical metallic side pinstripes
    for (let y = 48; y <= 116; y++) {
      setP(main, 46, y, 1); setP(main, 47, y, 1);
      setP(main, 107, y, shade(107, y, 6)); setP(main, 108, y, 2);
    }

    // Crisp sparkle star over peeking rare card
    if (peek >= 16) {
      const sx = 97, sy = 31 - Math.round(peek * 0.4);
      for (let i = -6; i <= 6; i++) {
        setP(main, sx + i, sy, 2); setP(main, sx, sy + i, 2);
      }
      for (let i = -5; i <= 5; i++) {
        setP(main, sx + i, sy, 1); setP(main, sx, sy + i, 1);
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
return cardbooster_mono;
},
function(){
const dominochain_mono = (() => {
  // 連なるドミノ倒し 1bit engraving (156px, 48f loop)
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

  function drawDomino(bx, by, angle, faceFn) {
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const W = 15, H = 57;
    for (let ly = -H; ly <= 0; ly += 0.7) {
      for (let lx = -W; lx <= 5; lx += 0.7) {
        const wx = Math.round(bx + lx * cosA - ly * sinA);
        const wy = Math.round(by + lx * sinA + ly * cosA);
        let v;
        if (lx > 0.2) v = shade(wx, wy, 13.0);
        else if (Math.abs(ly + H * 0.5) < 1.3) v = 2;
        else if (lx < -W + 2.2 || ly < -H + 2.5) v = 1;
        else v = faceFn(wx, wy, lx, ly);
        setP(tmp, wx, wy, v);
      }
    }
    stamp(main, tmp, 2);
  }

  const tiles = [
    { x: 34, y: 106, delay: 0,  fn: (x, y) => shade(x, y, 10.2) },                          // red: dark Bayer
    { x: 55, y: 114, delay: 4,  fn: (x, y) => shade(x, y, 4.8) },                           // orange: mid-light
    { x: 78, y: 118, delay: 8,  fn: (x, y) => shade(x, y, 0.5) },                           // yellow: pure bright white
    { x: 101, y: 114, delay: 12, fn: (x, y) => (((x + y) % 5 === 0) ? 2 : 1) },             // green: diagonal stripes
    { x: 122, y: 106, delay: 16, fn: (x, y) => shade(x, y, 7.6) }                           // blue: rich halftone
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    for (let i = 0; i < tiles.length; i++) {
      const d = tiles[i];
      const maxLean = i === 4 ? 0.78 : 0.54;
      let lean = 0;
      if (t <= 26) {
        const u = Math.max(0, Math.min(1, (t - d.delay) / 8));
        lean = u * u * maxLean;
      } else {
        const revDelay = (4 - i) * 3;
        const u = Math.max(0, Math.min(1, (t - 26 - revDelay) / 8));
        lean = (1 - u * u) * maxLean;
      }
      drawDomino(d.x, d.y, lean, d.fn);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dominochain_mono;
},
function(){
const colorcardgame_mono = (() => {
  // 色札カードゲーム 1bit engraving (156px, 44f loop)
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

  function drawCard(cx, cy, angle, fn) {
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const hw = 21, hh = 31.5;
    for (let y = Math.round(cy - 44); y <= Math.round(cy + 44); y++) {
      for (let x = Math.round(cx - 44); x <= Math.round(cx + 44); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) continue;
        const rx = Math.max(0, Math.abs(lx) - (hw - 5.2));
        const ry = Math.max(0, Math.abs(ly) - (hh - 5.2));
        if (rx * rx + ry * ry > 27) continue;
        let v;
        if (Math.abs(lx) > hw - 3.6 || Math.abs(ly) > hh - 3.6) v = 1;
        else {
          const od = Math.hypot((lx + ly * 0.25) / 11.4, (ly - lx * 0.15) / 15.8);
          if (od < 1.0 && od > 0.72) v = 1;
          else if (od <= 0.72) v = (lx + ly < -4) ? 1 : fn(x, y, lx, ly);
          else v = fn(x, y, lx, ly);
        }
        setP(tmp, x, y, v);
      }
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const sway = Math.sin((t / N) * Math.PI * 2) * 0.04;
    const fan = [
      { cx: 44, cy: 90, a: -0.46 + sway, fn: (x, y) => shade(x, y, 10.5) },                  // red dark
      { cx: 59, cy: 82, a: -0.22 + sway, fn: (x, y) => (((x + y) % 5 === 0) ? 2 : 1) },      // green stripe
      { cx: 78, cy: 80, a: 0.0 + sway,   fn: (x, y) => shade(x, y, 1.5) },                   // yellow bright
      { cx: 97, cy: 82, a: 0.22 + sway,  fn: (x, y) => shade(x, y, 10.5) },                  // red dark
      { cx: 110, cy: 88, a: 0.44 + sway, fn: (x, y) => shade(x, y, 6.2) }                    // blue halftone
    ];

    let lift = 0, behind = false, shiftX = 0;
    if (t >= 6 && t <= 16) {
      const u = (t - 6) / 10;
      lift = Math.sin(u * Math.PI) * 28;
      shiftX = -u * 10;
    } else if (t > 16 && t <= 28) {
      behind = true;
      lift = 10 - Math.abs((t - 22) / 6) * 10;
      shiftX = -10;
    } else if (t > 28 && t <= 38) {
      const u = (t - 28) / 10;
      lift = Math.sin(u * Math.PI) * 22;
      shiftX = -(1 - u) * 10;
    }

    if (behind) {
      const b = fan[4];
      drawCard(b.cx + shiftX, b.cy - lift, b.a - 0.14, b.fn);
    }
    for (let i = 0; i < 4; i++) {
      const c = fan[i];
      drawCard(c.cx, c.cy, c.a, c.fn);
    }
    if (!behind) {
      const b = fan[4];
      drawCard(b.cx + shiftX, b.cy - lift, b.a, b.fn);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return colorcardgame_mono;
},
function(){
const bingocage_mono = (() => {
  // ビンゴ抽選ケージ 1bit engraving (156px, 44f loop)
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
  const line = (buf, x0, y0, x1, y1, v, w = 1) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.floor(w / 2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * u), cy = Math.round(y0 + (y1 - y0) * u);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) setP(buf, cx + dx, cy + dy, v);
        }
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

  const CX = 70, CY = 65, R = 36;
  const balls = [
    { a: 0.4, r: 19, t: 9.5 },
    { a: 1.5, r: 17, t: 4.5 },
    { a: 2.6, r: 21, t: 1.0 },
    { a: 3.7, r: 17, t: 7.5 },
    { a: 4.8, r: 19, t: 3.0 },
    { a: 5.5, r: 10, t: 8.5 },
    { a: 0.9, r: 9,  t: 1.5 }
  ];

  function drawBall(cx, cy, tone) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 25) continue;
        if (Math.hypot(dx + 1.8, dy + 1.8) < 1.7) setP(tmp, ix + dx, iy + dy, 1);
        else setP(tmp, ix + dx, iy + dy, shade(ix + dx, iy + dy, tone + (dx + dy) * 0.6));
      }
    }
    stamp(main, tmp, 2);
  }

  (function bakeStatic() {
    // Matte-black metal stand base & side support pillars
    rectD(tmp, 27, 118, 112, 131, (x, y) => shade(x, y, y <= 120 ? 7 : 13.5));
    rectD(tmp, 31, 112, 108, 118, (x, y) => shade(x, y, 11.2));
    rectD(tmp, 27, 63, 36, 118, (x, y) => shade(x, y, x <= 29 ? 5.5 : 12.2));
    rectD(tmp, 103, 63, 112, 118, (x, y) => shade(x, y, x <= 105 ? 7.5 : 14.0));
    stamp(staticBuf, tmp, 3);
    line(staticBuf, 29, 118, 110, 118, 1, 1);
    line(staticBuf, 29, 65, 29, 116, 1, 1);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    const rot = (t / N) * Math.PI * 2;

    // Back wire ribs
    for (let i = 0; i < 6; i++) {
      const a = rot + i * (Math.PI / 3);
      line(main, CX - Math.cos(a) * 14, CY - Math.sin(a) * 14, CX + Math.cos(a) * (R - 2), CY + Math.sin(a) * (R - 2), 2, 2);
    }

    // Tumbling balls inside drum
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const ba = b.a + rot * (i % 2 === 0 ? 1.5 : 1.0);
      drawBall(CX + Math.cos(ba) * b.r, CY + 6 + Math.sin(ba) * b.r * 0.78, b.t);
    }

    // Rotating wire-mesh spherical cage outer ring + meridian ribs
    for (let y = CY - R; y <= CY + R; y++) {
      for (let x = CX - R; x <= CX + R; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (Math.abs(d - R) <= 2.2) {
          setP(tmp, x, y, (x + y < CX + CY) ? 1 : shade(x, y, 7.5));
        }
      }
    }
    stamp(main, tmp, 2);
    for (let i = 0; i < 4; i++) {
      const a = rot + i * (Math.PI / 4);
      const amp = Math.cos(a) * R;
      for (let deg = -Math.PI / 2; deg <= Math.PI / 2; deg += 0.08) {
        setP(main, CX + Math.cos(deg) * amp, CY + Math.sin(deg) * R, 2);
        if (i === 0) setP(main, CX + Math.cos(deg) * amp + 1, CY + Math.sin(deg) * R, 1);
      }
    }
    for (const dy of [-15, 0, 15]) {
      const hw = Math.sqrt(Math.max(0, R * R - dy * dy));
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x += 2) {
        setP(main, x, CY + dy, 2);
      }
    }
    // Center axle pin
    rectD(main, CX - 5, CY - 5, CX + 5, CY + 5, () => 2);
    rectD(main, CX - 3, CY - 3, CX + 3, CY + 3, () => 1);

    // Right-side rotating silver crank arm with red grip knob
    const crankA = rot + 0.4;
    const armX = Math.round(114 + Math.cos(crankA) * 14);
    const armY = Math.round(65 + Math.sin(crankA) * 19);
    line(tmp, 108, 65, armX, armY, 1, 5);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = 0; dx <= 10; dx++) {
        setP(tmp, armX + dx, armY + dy, shade(armX + dx, armY + dy, dy < -1 ? 1.5 : 10.5));
      }
    }
    stamp(main, tmp, 2);

    // Curved silver catch tray scoop
    rectD(tmp, 46, 101, 93, 114, (x, y) => (y <= 103 ? 1 : 2));
    stamp(main, tmp, 2);
    rectD(main, 49, 104, 90, 111, () => 2);

    // Single ball tumbles out into catch scoop & returns
    if (t >= 16 && t <= 39) {
      let rx = 70, ry = 104;
      if (t <= 22) { const u = (t - 16) / 6; rx = 70 + u * 10; ry = 93 + u * u * 14; }
      else if (t <= 32) { rx = 80; ry = 107; }
      else { const u = (t - 32) / 7; rx = 80 - u * 10; ry = 107 - Math.sin(u * Math.PI) * 6; }
      drawBall(rx, ry, 9.2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bingocage_mono;
},
function(){
const dartarcade_mono = (() => {
  // 電子ダーツマシン 1bit engraving (156px, 44f loop)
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

  (function bakeStatic() {
    // Tall sleek arcade cabinet + flared base foot
    rectD(tmp, 40, 17, 114, 137, (x, y) => shade(x, y, 13.5));
    rectD(tmp, 36, 124, 118, 137, (x, y) => shade(x, y, 14.5));
    stamp(staticBuf, tmp, 3);

    // Beveled inner face & lower door panel
    rectD(staticBuf, 44, 21, 110, 133, (x, y) => shade(x, y, 11.2));
    rectD(staticBuf, 46, 99, 108, 129, (x, y) => shade(x, y, 13.5));
    // Control bezel bar + 3 buttons
    rectD(staticBuf, 50, 101, 104, 110, (x, y) => shade(x, y, 6.2));
    for (const bx of [59, 77, 94]) {
      rectD(staticBuf, bx - 5, 103, bx + 5, 108, () => 2);
      rectD(staticBuf, bx - 3, 104, bx + 3, 107, () => 1);
    }
    // Top lamp recess bezel
    rectD(staticBuf, 50, 25, 104, 36, () => 2);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Neon trim strips pulsing along cabinet border
    const neonLit = t >= 10 && t <= 26 && (t % 2 === 0);
    const nv = neonLit ? 1 : (t % 4 < 2 ? 1 : 0);
    for (let y = 21; y <= 133; y++) {
      setP(main, 42, y, nv ? 1 : shade(42, y, 4));
      setP(main, 43, y, 1);
      setP(main, 111, y, 1);
      setP(main, 112, y, nv ? 1 : shade(112, y, 4));
    }
    for (let x = 42; x <= 112; x++) {
      setP(main, x, 19, nv ? 1 : shade(x, 19, 4));
      setP(main, x, 20, 1);
    }

    // 3 indicator lamps lighting sequentially
    const lamps = [
      { x: 61, on: t >= 12 && t <= 32 },
      { x: 78, on: t >= 18 && t <= 32 },
      { x: 95, on: t >= 24 && t <= 32 }
    ];
    for (const l of lamps) {
      rectD(main, l.x - 5, 27, l.x + 5, 34, (x, y) => l.on ? 1 : shade(x, y, 13));
      if (!l.on) rectD(main, l.x - 4, 28, l.x + 4, 33, () => 2);
    }

    // Upper circular electronic dartboard with expanding light ring
    const CX = 78, CY = 67, R = 26.5;
    const pulseR = t <= 22 ? (t / 22) * 29.5 : -1;
    for (let y = CY - 28; y <= CY + 28; y++) {
      for (let x = CX - 28; x <= CX + 28; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > R + 1.5) continue;
        if (d > R - 1.2) { setP(main, x, y, 2); continue; }
        let v;
        if (pulseR >= 0 && Math.abs(d - pulseR) < 2.6) {
          v = 1;
        } else {
          const a = Math.atan2(dy, dx);
          const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12) % 2;
          if (d < 4.5) v = 2;
          else if (d < 7.6) v = 1;
          else if (Math.abs(d - 14.8) < 2.2 || Math.abs(d - 22.4) < 2.2) {
            v = seg === 0 ? 2 : shade(x, y, 6.2);
          } else {
            v = seg === 0 ? 1 : 2;
          }
        }
        setP(main, x, y, v);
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
return dartarcade_mono;
},
function(){
const gamecartridge_mono = (() => {
  // レトロゲームカセット 1bit engraving (156px, 40f loop)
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const hop = Math.round(Math.max(0, Math.sin((t / 20) * Math.PI)) * 10);
    const yOff = 4 - hop;

    // Rounded retro gray plastic cartridge silhouette
    for (let y = 29 + yOff; y <= 126 + yOff; y++) {
      for (let x = 23; x <= 131; x++) {
        const relY = y - yOff;
        if (relY > 110 && (x < 34 || x > 120)) continue;
        const cx = x < 34 ? 34 - x : (x > 120 ? x - 120 : 0);
        const cy = relY < 40 ? 40 - relY : 0;
        if (cx * cx + cy * cy > 121) continue;
        let d = 3.2;
        if (relY <= 34 || x <= 28) d = 0.5;
        else if (relY >= 121 || x >= 125) d = 7.2;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // Horizontal side grip ridges
    for (let i = 0; i < 4; i++) {
      const ry = 42 + i * 8 + yOff;
      rectD(main, 25, ry, 36, ry + 3, (x, y) => (y === ry ? 1 : shade(x, y, 8.5)));
      rectD(main, 118, ry, 129, ry + 3, (x, y) => (y === ry ? 1 : shade(x, y, 8.5)));
    }

    // Top recessed blank oval groove
    rectD(main, 46, 34 + yOff, 108, 42 + yOff, () => 2);
    rectD(main, 48, 36 + yOff, 106, 40 + yOff, (x, y) => shade(x, y, 1.5));

    // Illustrated sunset/mountain label (NO text)
    rectD(main, 42, 48 + yOff, 112, 99 + yOff, () => 2);
    for (let y = 50; y <= 97; y++) {
      for (let x = 44; x <= 110; x++) {
        let v;
        if (Math.abs((x - 50) + (y - 50) - 38) < 4.5) v = 1;
        else {
          const wave = 76 + Math.sin((x - 44) * 0.08) * 6.5;
          const sun = Math.hypot(x - 77, y - 72);
          if (sun < 12.5 && y < wave + 2) v = 1;
          else if (y >= wave) v = shade(x, y, y < wave + 3 ? 2.5 : 9.8);
          else v = shade(x, y, y < 65 ? 2.0 : 5.2);
        }
        setP(main, x, y + yOff, v);
      }
    }

    // Recessed dark slot with gleaming gold PCB connector teeth + sweeping sheen
    rectD(main, 38, 110 + yOff, 116, 124 + yOff, () => 2);
    const sweepX = 34 + Math.round((t / N) * 92);
    for (let x = 42; x <= 111; x += 6) {
      for (let py = 113; py <= 122; py++) {
        const bright = Math.abs(x - sweepX) <= 8;
        const v = bright ? 1 : shade(x, py, (py <= 114 || py >= 121) ? 9.5 : 4.2);
        rectD(main, x, py + yOff, x + 3, py + yOff, () => v);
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
return gamecartridge_mono;
},
function(){
const gamedisk_mono = (() => {
  // レトロゲームディスク 1bit engraving (156px, 40f loop)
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const spin = (t / N) * Math.PI * 2;
    const sweep = -20 + (t / N) * 220;

    // Bright yellow square disk shell with chamfered corners & upper-right notch
    for (let y = 25; y <= 129; y++) {
      for (let x = 25; x <= 129; x++) {
        if ((y <= 26 || y >= 128) && (x < 31 || x > 123)) continue;
        if ((x <= 26 || x >= 128) && (y < 31 || y > 123)) continue;
        if (x >= 116 && y >= 40 && y <= 49) continue;
        let d = 1.6;
        if (y <= 32 || x <= 32) d = 0;
        else if (y >= 122 || x >= 122) d = 5.5;
        const diag = (x + y) - sweep;
        if (Math.abs(diag) <= 7.0) d = 0;
        else if (Math.abs(diag) <= 12.0 && d > 1) d = 0.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // Upper-right round hole indicator + top bevel groove
    rectD(main, 40, 32, 95, 40, (x, y) => (y === 32 || y === 40 || x === 40 || x === 95 ? 2 : shade(x, y, 2.5)));
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 38) setP(main, 110 + dx, 42 + dy, 2);
      }
    }
    // Bottom recessed disk label strip groove
    rectD(main, 40, 110, 114, 120, () => 2);
    rectD(main, 42, 112, 112, 118, (x, y) => shade(x, y, 9.5));

    // Central circular brushed-metal rotating hub
    const CX = 78, CY = 76, R = 28.5;
    for (let y = CY - 30; y <= CY + 30; y++) {
      for (let x = CX - 30; x <= CX + 30; x++) {
        const dx = x - CX, dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > R + 1.5) continue;
        if (d > R - 1.5) { setP(main, x, y, 2); continue; }
        const a = Math.atan2(dy, dx) - spin;
        const wedge = Math.cos(a * 2);
        let v = wedge > 0.45 ? 1 : wedge > -0.2 ? shade(x, y, 4.5) : shade(x, y, 9.2);
        if (Math.abs(dx) < 4.5 && Math.abs(dy) < 4.5) v = 2;
        const rx = dx * Math.cos(-spin) - dy * Math.sin(-spin);
        const ry = dx * Math.sin(-spin) + dy * Math.cos(-spin);
        if (rx > 9 && rx < 18 && Math.abs(ry) < 5) v = 2;
        setP(main, x, y, v);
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
return gamedisk_mono;
},
function(){
const saveslot_mono = (() => {
  // セーブスロット枠 1bit engraving (156px, 44f loop)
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

  (function bakeStatic() {
    // Classic RPG rounded white-bordered deep blue UI frame
    for (let y = 29; y <= 125; y++) {
      for (let x = 17; x <= 137; x++) {
        const cx = x < 28 ? 28 - x : (x > 126 ? x - 126 : 0);
        const cy = y < 40 ? 40 - y : (y > 114 ? y - 114 : 0);
        if (cx * cx + cy * cy > 121) continue;
        let v;
        if (y <= 35 || x <= 23 || y >= 119 || x >= 131) v = (y >= 119 || x >= 131) ? shade(x, y, 3.0) : 1;
        else v = shade(x, y, y < 58 ? 9.5 : y > 98 ? 13.5 : 11.8);
        setP(tmp, x, y, v);
      }
    }
    stamp(staticBuf, tmp, 3);
    // Crisp dark inner border
    rectD(staticBuf, 25, 37, 129, 38, () => 2);
    rectD(staticBuf, 25, 116, 129, 117, () => 2);
    rectD(staticBuf, 25, 37, 26, 117, () => 2);
    rectD(staticBuf, 128, 37, 129, 117, () => 2);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let sel = 0;
    if (t >= 11 && t < 22) sel = 1;
    else if (t >= 22 && t < 33) sel = 2;
    else if (t >= 33 && t < 38) sel = 1;
    const bobX = (t % 6 < 3) ? 2 : 0;

    const slotYs = [46, 69, 92];
    const crystalTones = [10.0, 4.5, 7.2];
    for (let i = 0; i < 3; i++) {
      const sy = slotYs[i];
      const active = i === sel;
      rectD(main, 50, sy, 121, sy + 16, () => 2);
      rectD(main, 52, sy + 2, 119, sy + 14, (x, y) => {
        if (active) return (y <= sy + 4) ? 1 : shade(x, y, y >= sy + 12 ? 3.5 : 1.0);
        return shade(x, y, 8.8);
      });
      // Crystal gem dot + blank status bars (NO text/numbers)
      rectD(main, 56, sy + 4, 64, sy + 12, (x, y) => {
        if (x === 56 || x === 64 || y === sy + 4 || y === sy + 12) return 2;
        if (x <= 58 && y <= sy + 6) return 1;
        return shade(x, y, crystalTones[i]);
      });
      rectD(main, 69, sy + 5, 108, sy + 8, () => active ? 2 : 1);
      rectD(main, 69, sy + 10, 95, sy + 12, () => active ? shade(70, sy + 11, 7) : 2);
    }

    // Crisp right-pointing triangle cursor beside active slot
    const cy = slotYs[sel] + 8, cx = 33 + bobX;
    for (let dy = -9; dy <= 9; dy++) {
      const span = 9 - Math.abs(dy);
      for (let dx = 0; dx <= span; dx++) setP(tmp, cx + dx, cy + dy, 1);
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
return saveslot_mono;
},
function(){
const arcadetoken_mono = (() => {
  // アーケードコイン 1bit engraving (156px, 40f loop)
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
    const rLim = (outerR * innerR * Math.sin(sector)) / (innerR * Math.sin(m) + outerR * Math.sin(sector - m));
    return d <= rLim;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const CX = 78, CY = 78, R = 52;
    const theta = t <= 28 ? (t / 28) * Math.PI * 2 : 0;
    const cosT = Math.cos(theta);
    const absC = Math.abs(cosT);
    const rx = Math.max(4.5, R * absC);
    const thickness = Math.round(11.5 * (1 - absC * 0.55));
    const edgeDir = cosT >= 0 ? 1 : -1;

    // Extruded milled coin rim edge
    for (let y = CY - R; y <= CY + R; y++) {
      const dy = y - CY;
      const hw = rx * Math.sqrt(Math.max(0, 1 - (dy / R) ** 2));
      const xA = Math.round(CX + edgeDir * hw * 0.2);
      const xB = Math.round(CX + edgeDir * (hw + thickness * 0.9));
      const lo = Math.min(xA, xB), hi = Math.max(xA, xB);
      for (let x = lo; x <= hi; x++) {
        const d = (y % 5 < 2) ? 12.2 : (dy < -24 ? 3.5 : 8.2);
        setP(tmp, x, y, shade(x, y, d));
      }
    }

    // Coin face with embossed 5-point star
    const frontFlash = t >= 30 && t <= 36;
    const sheenOff = Math.sin(theta * 2) * 38;
    for (let y = CY - R; y <= CY + R; y++) {
      for (let x = Math.round(CX - Math.ceil(rx)); x <= Math.round(CX + Math.ceil(rx)); x++) {
        const dx = (x - CX) / Math.max(0.08, absC);
        const dy = y - CY;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        let v;
        if (d > R - 6.8) v = shade(x, y, (dx + dy < -12) ? 0.5 : (dx + dy > 22 ? 9.5 : 4.2));
        else if (d > R - 9.2) v = 2;
        else if (absC > 0.22 && inStar(dx, dy, 28, 12)) {
          if (frontFlash) v = 1;
          else if (!inStar(dx, dy, 25, 10.5)) v = 2; // crisp engraved star rim
          else v = shade(x, y, (dx + dy < -4) ? 0 : (dx + dy > 10 ? 6.5 : 1.5));
        } else if (absC > 0.22 && inStar(dx + 2.5, dy + 2.5, 29, 12.5)) {
          v = 2; // embossed shadow under star
        } else {
          v = (Math.abs((dx + dy) - sheenOff) < 12) ? 1 : shade(x, y, (dx + dy > 18) ? 7.8 : 3.8);
        }
        setP(tmp, x, y, v);
      }
    }
    stamp(main, tmp, 3);

    // Brilliant cross-sparkle burst directly on star when facing viewer
    if (frontFlash) {
      const len = (t === 32 || t === 33) ? 21 : 13;
      for (let i = -len; i <= len; i++) {
        setP(main, CX + i, CY - 1, 2); setP(main, CX + i, CY + 1, 2);
        setP(main, CX - 1, CY + i, 2); setP(main, CX + 1, CY + i, 2);
      }
      for (let i = -len + 1; i <= len - 1; i++) {
        setP(main, CX + i, CY, 1); setP(main, CX, CY + i, 1);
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
return arcadetoken_mono;
},
function(){
const insertcoin_mono = (() => {
  // コイン投入口 1bit engraving (156px, 44f loop)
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

  (function bakeStatic() {
    // Brushed metal coin-door faceplate
    for (let y = 23; y <= 133; y++) {
      for (let x = 23; x <= 131; x++) {
        const cx = x < 30 ? 30 - x : (x > 124 ? x - 124 : 0);
        const cy = y < 30 ? 30 - y : (y > 126 ? y - 126 : 0);
        if (cx * cx + cy * cy > 49) continue;
        let d = 11.2 + ((y % 7 === 0) ? 2 : 0);
        if (y <= 28 || x <= 28) d = 5.5;
        else if (y >= 127 || x >= 126) d = 14.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);

    // Inner recessed bezel & 4 corner rivets
    rectD(staticBuf, 34, 34, 120, 122, () => 2);
    rectD(staticBuf, 36, 36, 118, 120, (x, y) => shade(x, y, 13.5));
    for (const [sx, sy] of [[30, 30], [124, 30], [30, 126], [124, 126]]) {
      rectD(staticBuf, sx - 2, sy - 2, sx + 2, sy + 2, (x, y) => (x <= sx && y <= sy ? 1 : 2));
    }

    // Gleaming vertical silver coin slot plate
    rectD(staticBuf, 88, 46, 110, 108, () => 2);
    rectD(staticBuf, 90, 48, 108, 106, (x, y) => shade(x, y, x <= 94 ? 0.5 : x >= 104 ? 7.5 : 3.2));
    rectD(staticBuf, 97, 54, 101, 98, () => 2);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Pulsing glowing coin-reject button
    const w = Math.sin((t / 22) * Math.PI * 2);
    const pulse = w > 0.1 ? 2 : (w > -0.4 ? 1 : 0);
    rectD(main, 44, 57, 76, 97, () => 2);
    rectD(main, 46, 59, 74, 95, (x, y) => {
      if (pulse === 2) return (x >= 53 && x <= 67 && y >= 66 && y <= 88) ? 1 : shade(x, y, 2.5);
      if (pulse === 1) return shade(x, y, 6.2);
      return shade(x, y, 10.5);
    });
    // Crisp glossy specular streak on button lens
    rectD(main, 48, 61, 52, 65, () => 1);

    // Coin medal gliding smoothly into vertical slit
    if (t <= 26) {
      const u = t / 26;
      let cx, cy = 76, rx, ry = 12;
      if (u < 0.55) { const k = u / 0.55; cx = 124 - k * 23; rx = 10 - k * 4.5; }
      else { const k = (u - 0.55) / 0.45; cx = 101; rx = Math.max(1.5, 5.5 * (1 - k)); }
      if (rx >= 1.5) {
        for (let dy = -12; dy <= 12; dy++) {
          for (let dx = -10; dx <= 10; dx++) {
            if (Math.hypot(dx / rx, dy / ry) > 1.0) continue;
            if (u >= 0.55 && dx < -2) continue;
            const shine = dx < -1 && dy < -2;
            setP(tmp, Math.round(cx) + dx, cy + dy, shine ? 1 : shade(Math.round(cx) + dx, cy + dy, 3.5 + (dx + dy) * 0.25));
          }
        }
        stamp(main, tmp, 2);
      }
    }
    // Acceptance sparkle right at slot mouth
    if (t >= 26 && t <= 32) {
      const sx = 99, sy = 76;
      for (let i = -7; i <= 7; i++) {
        setP(main, sx + i, sy, 2); setP(main, sx, sy + i, 2);
      }
      for (let i = -6; i <= 6; i++) {
        setP(main, sx + i, sy, 1); setP(main, sx, sy + i, 1);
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
return insertcoin_mono;
}
]);
