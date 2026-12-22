window.pixelBatch("3661-mono",[
function(){
const swingride_mono = (() => {
  // 回転空中ブランコ 1bit engraving (156px, 36f loop)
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

  function drawSeat(sx, sy, isDark, tiltDir) {
    const ix = Math.round(sx), iy = Math.round(sy);
    for (let dy = -5; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (dy < -1 && Math.abs(dx) > 5) continue;
        if (dy >= 6 && Math.abs(dx) > 5) continue;
        let d = isDark ? 9.5 : 4.2;
        if (dy <= -2) d += dx * tiltDir < 0 ? -3.5 : 0.8;
        else if (dy >= 4) d += 3.5;
        if (dy === 0 && dx === -4 * tiltDir) d = 0;
        setP(tmp, ix + dx, iy + dy, shade(ix + dx, iy + dy, d));
      }
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const CX = 78;
    const spin = (t / N) * Math.PI * 2;
    const flare = 1 + 0.08 * Math.sin(spin * 2);

    const seats = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const cosA = Math.cos(a), sinA = Math.sin(a);
      const topX = CX + cosA * 38;
      const topY = 57 + sinA * 7;
      const sway = Math.sin(spin * 2 + i * 1.1) * 3.8;
      const seatX = CX + cosA * (53 * flare) + sway * 0.4;
      const seatY = 99 + sinA * 9.5 + Math.abs(sway) * 1.0;
      seats.push({ topX, topY, seatX, seatY, z: sinA, isDark: i % 2 === 0, dir: cosA >= 0 ? 1 : -1 });
    }

    // Ground pedestal base disc
    for (let y = 116; y <= 138; y++) {
      for (let x = 38; x <= 118; x++) {
        const dBot = Math.hypot((x - CX) / 38.0, (y - 127.5) / 10.2);
        const dTop = Math.hypot((x - CX) / 37.0, (y - 122.5) / 9.0);
        if (dBot <= 1.0 || dTop <= 1.0) {
          let d;
          if (dTop <= 1.0) d = dTop > 0.8 ? 8.5 : (dTop <= 0.65 ? 0.5 : 3.2);
          else d = 13.0;
          setP(tmp, x, y, shade(x, y, d));
        }
      }
    }
    stamp(main, tmp, 3);

    // Back seats & chains behind pillar
    for (const s of seats.filter(s => s.z < 0).sort((a, b) => a.z - b.z)) {
      line(main, s.topX, s.topY, s.seatX, s.seatY - 4, 2, 3);
      line(main, s.topX, s.topY, s.seatX, s.seatY - 4, 1, 1);
      drawSeat(s.seatX, s.seatY, s.isDark, s.dir);
    }

    // Central carousel pillar with decorative rings
    for (let y = 55; y <= 120; y++) {
      for (let x = CX - 8; x <= CX + 8; x++) {
        let d = (x <= CX - 4) ? 2.0 : (x >= CX + 4 ? 11.8 : 8.2);
        if (Math.abs(y - 72) <= 2 || Math.abs(y - 97) <= 2) d = (x <= CX - 2) ? 0 : 4.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 2);

    // Spinning striped scalloped umbrella canopy
    for (let y = 23; y <= 61; y++) {
      const v = (y - 23) / 38;
      const hw = 8 + Math.pow(v, 0.72) * 42;
      for (let x = Math.round(CX - hw); x <= Math.round(CX + hw); x++) {
        if (y >= 54) {
          const phase = ((x - 20 + Math.round(spin * 12)) % 16 + 16) % 16;
          const dx = phase - 7.5, dy = y - 54;
          if (dx * dx + dy * dy > 60) continue;
        }
        const nx = (x - CX) / Math.max(1, hw);
        const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
        const stripe = Math.floor(((theta / (Math.PI * 2)) * 8 + 8)) % 2;
        const shadeOff = (nx < -0.3 || y < 29) ? -2.2 : (nx > 0.45 || y >= 56 ? 3.2 : 0);
        const base = stripe === 0 ? 9.2 : 1.0;
        setP(tmp, x, y, shade(x, y, base + shadeOff));
      }
    }
    // Crown finial knob
    for (let dy = -6; dy <= 4; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 34) {
          setP(tmp, CX + dx, 21 + dy, shade(CX + dx, 21 + dy, (dx + dy < -2) ? 0 : (dx + dy > 2 ? 9 : 3.5)));
        }
      }
    }
    setP(tmp, CX, 14, 1); setP(tmp, CX - 1, 14, 1); setP(tmp, CX + 1, 14, 1); setP(tmp, CX, 13, 1);
    stamp(main, tmp, 3);
    // Trim seam directly above scalloped valance
    for (let x = CX - 48; x <= CX + 48; x++) {
      if (main[52 * S + x]) setP(main, x, 52, 2);
      if (main[53 * S + x]) setP(main, x, 53, 1);
    }

    // Front seats & crisp metallic chains in front of pillar
    for (const s of seats.filter(s => s.z >= 0).sort((a, b) => a.z - b.z)) {
      line(main, s.topX, s.topY, s.seatX, s.seatY - 4, 2, 3);
      line(main, s.topX, s.topY, s.seatX, s.seatY - 4, 1, 1);
      drawSeat(s.seatX, s.seatY, s.isDark, s.dir);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swingride_mono;
},
function(){
const hauntedcart_mono = (() => {
  // お化け屋敷ライド車両 1bit engraving (156px, 36f loop)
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);

    const bounce = [0, -2, 0, 0, -2, 2, 0, -2, 0][t % 9];
    const dy = bounce;
    const flick = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 12) * Math.cos(t * 0.9);
    const bright = flick > 0.68 ? 2 : (flick > 0.35 ? 1 : 0);

    // Tufted 2-seater headrest peeking above side hull
    for (let y = 57 + dy; y <= 80 + dy; y++) {
      for (let x = 34; x <= 88; x++) {
        if (y < 60 + dy && (x < 42 || x > 80 || (x > 57 && x < 65))) continue;
        if (y < 62 + dy && (x < 38 || x > 84)) continue;
        let d = x > 61 ? 11.2 : 8.5;
        if (y <= 62 + dy && x < 76) d -= 2.5;
        if (Math.abs(x - 61) <= 1 && y < 74 + dy) d = 16;
        if (y >= 61 + dy && y <= 63 + dy && (Math.abs(x - 46) <= 1 || Math.abs(x - 74) <= 1)) d = 0;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 2);

    // Underside iron wheels
    for (const wx of [46, 97]) {
      for (let y = -9; y <= 9; y++) {
        for (let x = -9; x <= 9; x++) {
          const d = Math.hypot(x, y);
          if (d > 9.2) continue;
          if (d < 3.6) setP(tmp, wx + x, 114 + dy + y, shade(wx + x, 114 + dy + y, 3));
          else if (d > 7.2) setP(tmp, wx + x, 114 + dy + y, 2);
          else setP(tmp, wx + x, 114 + dy + y, (x < -2 && y < -2) ? 1 : shade(wx + x, 114 + dy + y, 12.5));
        }
      }
    }
    stamp(main, tmp, 2);

    // Right-facing gothic haunted ride cart hull
    for (let y = 67 + dy; y <= 110 + dy; y++) {
      for (let x = 21; x <= 118; x++) {
        if (y < 82 + dy && x > 46 && x < 88) continue; // open 2-seat cockpit
        if (y < 76 + dy && x >= 88) continue;
        if (x < 29 && y > 101 + dy) continue;
        if (x > 105 && y > 101 + dy - (x - 105)) continue;
        if (x > 110 && y < 78 + dy + (x - 110) * 0.6) continue;
        let d = 9.2;
        if (y >= 101 + dy) d = 13.8;
        else if (y <= 74 + dy) d = 5.2;
        else if (x > 97) d = 12.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 3);

    // Lap bar & bright gothic waist molding + rivets
    for (let x = 49; x <= 86; x++) {
      setP(main, x, 82 + dy, 1); setP(main, x, 83 + dy, 1);
      setP(main, x, 84 + dy, 2); setP(main, x, 85 + dy, 2);
    }
    for (let x = 25; x <= 107; x++) {
      setP(main, x, 97 + dy, 1); setP(main, x, 98 + dy, 1);
      setP(main, x, 99 + dy, 2); setP(main, x, 100 + dy, shade(x, 100 + dy, 7));
    }
    for (const rx of [38, 72, 99]) {
      setP(main, rx, 98 + dy, 1); setP(main, rx + 1, 98 + dy, 1);
      setP(main, rx, 99 + dy, 1); setP(main, rx + 1, 99 + dy, 2);
    }
    line(main, 25, 70 + dy, 44, 70 + dy, 1, 2);
    line(main, 91, 78 + dy, 107, 78 + dy, 1, 2);

    // Iconic scalloped bat wing mounted on cart side
    for (let y = 44 + dy; y <= 97 + dy; y++) {
      for (let x = 29; x <= 93; x++) {
        const wx = x - 72, wy = y - (86 + dy);
        if (wx > 17 || wx < -42) continue;
        const topArc = -27 + Math.pow((wx + 25) / 42, 2) * 29;
        if (wy < topArc) continue;
        let botArc = 8;
        if (wx < -21) botArc = 2 - Math.abs(Math.sin((wx + 21) * 0.166)) * 10.5;
        else if (wx < 0) botArc = 6 - Math.abs(Math.sin(wx * 0.17)) * 10.5;
        else botArc = 6 - (wx / 17) * 6;
        if (wy > botArc) continue;
        let d;
        if (wy < topArc + 4.5) d = 1.2; // crisp leading wing bone highlight
        else if (wy < topArc + 7.5) d = 5.5;
        else if (Math.abs(wx + 21) < 1.8 || Math.abs(wx + 4) < 1.8) d = 3.2; // rib bones
        else d = 13.5 + (((x + y) % 5 === 0) ? -2 : 0);
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(main, tmp, 2);

    // Curved brass lantern hook extending from front prow
    line(tmp, 112, 80 + dy, 129, 65 + dy, 1, 3);
    line(tmp, 129, 65 + dy, 133, 72 + dy, 1, 3);
    stamp(main, tmp, 2);

    // Dangling eerie flickering lantern
    const sway = Math.round(Math.sin(t * Math.PI * 2 / 18) * 3.0);
    const lx = 132 + sway, ly = 82 + dy;
    line(main, 133, 72 + dy, lx, ly - 7, 2, 2);
    line(main, 133, 72 + dy, lx, ly - 7, 1, 1);

    for (let gy = -9; gy <= -6; gy++) {
      for (let gx = -5; gx <= 5; gx++) setP(tmp, lx + gx, ly + gy, 2);
    }
    for (let gy = -5; gy <= 6; gy++) {
      for (let gx = -5; gx <= 5; gx++) {
        let d = bright === 2 ? 0 : (bright === 1 ? 2.5 : 8.5);
        if (Math.abs(gx) === 5) d = 16;
        if (Math.hypot(gx, gy) < 3.0 && bright > 0) d = 0;
        setP(tmp, lx + gx, ly + gy, shade(lx + gx, ly + gy, d));
      }
    }
    for (let gx = -5; gx <= 5; gx++) setP(tmp, lx + gx, ly + 7, 2);
    stamp(main, tmp, 2);

    // Eerie lantern glow halo rays
    if (bright >= 1) {
      const len = bright === 2 ? 11 : 7;
      for (let i = 0; i < 6; i++) {
        const a = i * (Math.PI / 3);
        const sx = Math.round(lx + Math.cos(a) * len);
        const sy = Math.round(ly + Math.sin(a) * len);
        if (sx >= 5 && sx < S - 5 && sy >= 5 && sy < S - 5) {
          setP(main, sx, sy, 2);
          setP(main, sx - 1, sy, 1); setP(main, sx + 1, sy, 1);
          setP(main, sx, sy - 1, 1); setP(main, sx, sy + 1, 1);
        }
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
return hauntedcart_mono;
},
function(){
const clownballtoss_mono = (() => {
  // ピエロの玉入れボード 1bit engraving (156px, 40f loop)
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

  const CX = 78;

  (function bakeStatic() {
    // Curly side hair puffs (3 per side)
    const puffs = [
      [32, 72, 14.5], [27, 89, 13.5], [34, 103, 12.5],
      [124, 72, 14.5], [129, 89, 13.5], [122, 103, 12.5]
    ];
    for (const [hx, hy, r] of puffs) {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const dens = 5.5 + (dx + dy) * 0.35 + (d > r - 2.5 ? 3.5 : 0);
          setP(tmp, hx + dx, hy + dy, shade(hx + dx, hy + dy, dens));
        }
      }
    }
    stamp(staticBuf, tmp, 3);

    // Rounded clown wooden face board
    for (let y = 38; y <= 133; y++) {
      for (let x = 38; x <= 118; x++) {
        const dx = (x - CX) / 40.5, dy = (y - 85.5) / 47.0;
        const r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        let dens = 0;
        if (dx + dy > 0.65 || (r > 0.88 && dy > 0)) dens = 2.8;
        setP(tmp, x, y, shade(x, y, dens));
      }
    }
    stamp(staticBuf, tmp, 3);

    // Mini clown hat dome & brim
    for (let y = 34; y <= 53; y++) {
      for (let x = 53; x <= 103; x++) {
        if (y < 46) {
          const dx = (x - CX) / 18.0, dy = (y - 46) / 12.5;
          if (dx * dx + dy * dy > 1.0) continue;
          setP(tmp, x, y, shade(x, y, dx < -0.25 ? 4.5 : dx > 0.35 ? 11.5 : 8.5));
        } else if (y <= 51) {
          setP(tmp, x, y, shade(x, y, y <= 47 ? 1 : 4.5));
        }
      }
    }
    stamp(staticBuf, tmp, 2);

    // Rosy stippled cheeks
    for (const side of [-1, 1]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (dx * dx / 49 + dy * dy / 25 <= 1.0) {
            setP(staticBuf, CX + side * 25 + dx, 88 + dy, shade(CX + side * 25 + dx, 88 + dy, 3.2));
          }
        }
      }
    }

    // Wide open smiling lipstick mouth rim & deep dark ball-toss hole + top teeth
    for (let y = 90; y <= 122; y++) {
      for (let x = 52; x <= 104; x++) {
        const dx = (x - CX) / 23.5, dy = (y - 104.5) / 16.5;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.64) setP(staticBuf, x, y, shade(x, y, y < 101 ? 5.5 : 9.8));
        else if (d > 0.56) setP(staticBuf, x, y, 2);
        else setP(staticBuf, x, y, 2);
      }
    }
    // Crisp white teeth peeking at top edge of mouth hole
    for (let y = 96; y <= 99; y++) {
      for (let x = 69; x <= 87; x++) setP(staticBuf, x, y, 1);
    }

    // Glossy round red clown nose
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.2) continue;
        if (Math.hypot(dx + 3.0, dy + 3.2) < 2.6) setP(tmp, CX + dx, 82 + dy, 1);
        else setP(tmp, CX + dx, 82 + dy, shade(CX + dx, 82 + dy, 8.2 + (dx + dy) * 0.55));
      }
    }
    stamp(staticBuf, tmp, 2);
  })();

  function drawBall(cx, cy, r) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.3) continue;
        if (Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.28) setP(tmp, ix + dx, iy + dy, 1);
        else setP(tmp, ix + dx, iy + dy, shade(ix + dx, iy + dy, 6.2 + (dx + dy) * 0.65));
      }
    }
    stamp(main, tmp, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    const bulbLit = (t >= 18 && t <= 29);

    // Top jackpot light bulb + starburst rays
    for (let dy = -8; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.6) continue;
        const dens = bulbLit ? 0 : (dx + dy < -2 ? 1.5 : 6.0);
        setP(tmp, CX + dx, 25 + dy, shade(CX + dx, 25 + dy, dens));
      }
    }
    stamp(main, tmp, 2);
    if (bulbLit) {
      for (let i = 0; i < 6; i++) {
        const a = Math.PI + i * (Math.PI / 5);
        const len = (t % 2 === 0) ? 16 : 12.5;
        for (let s = 10; s <= len; s++) {
          setP(main, CX + Math.cos(a) * s, 25 + Math.sin(a) * s, 2);
          setP(main, CX + Math.cos(a) * s, 24 + Math.sin(a) * s, 1);
        }
      }
    }

    // Eyes (happy ^ arcs when jackpot lit, oval eyes otherwise)
    for (const side of [-1, 1]) {
      const ex = CX + side * 17, ey = 67;
      if (bulbLit) {
        for (let dx = -6; dx <= 6; dx++) {
          const yy = Math.round(ey + Math.abs(dx) * 0.7 - 3);
          setP(main, ex + dx, yy, 2); setP(main, ex + dx, yy + 1, 2); setP(main, ex + dx, yy + 2, 2);
        }
      } else {
        for (let dy = -6; dy <= 5; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            if ((dx * dx) / 16 + (dy * dy) / 30 > 1.0) continue;
            setP(main, ex + dx, ey + dy, (dx === -1 && dy === -2) || (dx === -2 && dy === -2) ? 1 : 2);
          }
        }
        // Arched brow
        for (let dx = -5; dx <= 5; dx++) {
          const yy = Math.round(ey - 12 + Math.abs(dx) * 0.45);
          setP(main, ex + dx, yy, 2); setP(main, ex + dx, yy + 1, 2);
        }
      }
    }

    // Blue ball flying parabola into mouth (0..17), popping back onto lower-left (31..39)
    if (t <= 17) {
      const u = t / 17;
      const bx = 27 + u * 51;
      const by = 128 - 4 * u * (1 - u) * 51 - u * 21;
      drawBall(bx, by, u > 0.7 ? 5.5 : 7.0);
    } else if (t >= 31) {
      const u = (t - 31) / 9;
      drawBall(27, 134 - Math.sin(u * Math.PI * 0.5) * 6, 6.8);
    }

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clownballtoss_mono;
},
function(){
const foosballtable_mono = (() => {
  // テーブルサッカー台 1bit engraving (156px, 40f loop)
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
    // Dark sturdy table legs
    for (const [lx, rx] of [[25, 36], [118, 129]]) {
      rectD(tmp, lx, 93, rx, 122, (x, y) => shade(x, y, x < lx + 3 ? 9 : 13.5));
    }
    stamp(staticBuf, tmp, 3);

    // 3/4 oblique wooden cabinet & mowed-stripe soccer pitch
    for (let y = 44; y <= 103; y++) {
      const v = Math.max(0, Math.min(1, (y - 46) / 42));
      const xL = y <= 88 ? Math.round(29 - v * 10) : 19;
      const xR = y <= 88 ? Math.round(125 + v * 10) : 135;
      for (let x = xL; x <= xR; x++) {
        let val;
        if (y >= 88) {
          val = shade(x, y, y <= 90 ? 1 : (y >= 99 ? 11.2 : 6.2 + ((x % 15 === 0) ? 1.5 : 0)));
        } else if (y <= 49 || x <= xL + 5 || x >= xR - 5) {
          if (y >= 61 && y <= 76 && (x <= xL + 3 || x >= xR - 3)) val = 2; // goal openings
          else val = shade(x, y, y <= 46 ? 1 : (x >= xR - 4 ? 10 : 4.2));
        } else {
          // Green mowed pitch with crisp white lines
          const u = (x - (xL + 6)) / Math.max(1, (xR - xL - 12));
          const sv = (y - 50) / 37;
          let isLine = Math.abs(u - 0.5) < 0.015;
          const dc = Math.hypot((u - 0.5) * 2.2, (sv - 0.5) * 1.1);
          if (Math.abs(dc - 0.25) < 0.025) isLine = true;
          if ((u < 0.14 || u > 0.86) && sv > 0.25 && sv < 0.75) {
            if (sv < 0.29 || sv > 0.71 || Math.abs(u - 0.14) < 0.018 || Math.abs(u - 0.86) < 0.018) isLine = true;
          }
          if (isLine) val = 1;
          else if (y === 50 || x === xL + 6 || x === xR - 6) val = 2;
          else val = shade(x, y, (Math.floor(u * 6) % 2 === 0) ? 8.2 : 5.6);
        }
        setP(tmp, x, y, val);
      }
    }
    stamp(staticBuf, tmp, 3);
  })();

  function drawPlayer(cx, cy, isDark, kick) {
    const dx = Math.round(kick * 5.2);
    // Boots/legs kicking along pitch
    rectD(tmp, cx - 2 + dx, cy + 4, cx + 2 + dx, cy + 11, () => 2);
    // Torso jersey (high contrast between dark & bright teams!)
    rectD(tmp, cx - 4, cy - 4, cx + 4, cy + 4, (x, y) => {
      if (isDark) return shade(x, y, x > cx + 1 ? 13 : 9.8);
      return shade(x, y, x > cx + 1 ? 3.5 : 0);
    });
    // Round head
    for (let dy = -11; dy <= -5; dy++) {
      for (let dx2 = -3; dx2 <= 3; dx2++) {
        if (dx2 * dx2 + (dy + 8) * (dy + 8) <= 9.5) setP(tmp, cx + dx2, cy + dy, 1);
      }
    }
    stamp(main, tmp, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let bx = 78, by = 68, kickRed = 0, kickBlue = 0;
    if (t >= 7 && t <= 11) kickRed = Math.sin(((t - 7) / 4) * Math.PI);
    if (t >= 9 && t <= 20) {
      const u = (t - 9) / 11;
      bx = 78 + u * 44;
      by = 68 - Math.sin(u * Math.PI) * 4;
    } else if (t > 20 && t <= 32) {
      const u = (t - 20) / 12;
      bx = 122 - u * 44;
      by = 68 + Math.sin(u * Math.PI) * 4;
      kickBlue = u < 0.35 ? -Math.sin((u / 0.35) * Math.PI) * 0.7 : 0;
    }

    // Soccer ball shadow + glossy ball
    const ibx = Math.round(bx), iby = Math.round(by);
    rectD(main, ibx - 3, iby + 4, ibx + 3, iby + 5, () => 2);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 18) setP(tmp, ibx + dx, iby + dy, (dx + dy > 2) ? shade(ibx + dx, iby + dy, 5) : 1);
      }
    }
    stamp(main, tmp, 1);

    // 4 vertical steel rods with alternating top/bottom rubber handles
    const rods = [
      { x: 46, isDark: true, handleTop: true, ys: [68], kick: 0 },
      { x: 67, isDark: true, handleTop: false, ys: [61, 76], kick: kickRed },
      { x: 88, isDark: false, handleTop: true, ys: [61, 76], kick: kickBlue },
      { x: 109, isDark: false, handleTop: false, ys: [68], kick: 0 }
    ];
    for (const r of rods) {
      for (let y = 38; y <= 97; y++) {
        setP(main, r.x - 1, y, 2);
        setP(main, r.x, y, 1);
        setP(main, r.x + 1, y, 2);
      }
      if (r.handleTop) rectD(tmp, r.x - 3, 27, r.x + 3, 40, (x) => (x === r.x - 1 ? 1 : 2));
      else rectD(tmp, r.x - 3, 95, r.x + 3, 108, (x) => (x === r.x - 1 ? 1 : 2));
      stamp(main, tmp, 2);
      for (const py of r.ys) drawPlayer(r.x, py, r.isDark, r.kick);
    }

    // Impact spark right at goal mouth
    if (t >= 19 && t <= 22) {
      for (const [sx, sy] of [[124, 63], [126, 68], [124, 73]]) {
        rectD(main, sx - 1, sy - 1, sx + 1, sy + 1, () => 1);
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
return foosballtable_mono;
},
function(){
const billiardtable_mono = (() => {
  // ビリヤード台 1bit engraving (156px, 40f loop)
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
    // Sturdy corner wooden legs
    rectD(tmp, 25, 97, 36, 121, (x, y) => shade(x, y, x < 28 ? 9.5 : 13.5));
    rectD(tmp, 118, 97, 129, 121, (x, y) => shade(x, y, x < 121 ? 9.5 : 13.5));
    stamp(staticBuf, tmp, 3);

    // Rich walnut 3/4 oblique billiard table + emerald baize felt
    for (let y = 40; y <= 106; y++) {
      const v = Math.max(0, Math.min(1, (y - 42) / 46));
      const xL = y <= 89 ? Math.round(29 - v * 12) : 17;
      const xR = y <= 89 ? Math.round(125 + v * 12) : 137;
      for (let x = xL; x <= xR; x++) {
        if ((y === 40 || y === 106) && (x <= xL + 1 || x >= xR - 1)) continue;
        let val;
        if (y >= 91) {
          val = shade(x, y, y <= 92 ? 1.5 : (y >= 101 ? 12.8 : 9.2 + ((x % 13 === 0) ? 2 : 0)));
        } else if (y <= 47 || y >= 84 || x <= xL + 6 || x >= xR - 6) {
          val = shade(x, y, y <= 42 ? 2.5 : (y >= 84 || x >= xR - 4 ? 12.0 : 8.5));
        } else {
          // Smooth emerald baize surface (clean mid-low dither so white/dark balls pop!)
          if (y <= 49 || x <= xL + 8 || x >= xR - 8) val = shade(x, y, 11.2);
          else val = shade(x, y, y < 62 ? 5.2 : 6.4);
        }
        setP(tmp, x, y, val);
      }
    }
    stamp(staticBuf, tmp, 3);

    // Crisp pearl diamond sights on top & bottom rails
    for (const sx of [53, 101]) {
      for (const sy of [43, 88]) {
        setP(staticBuf, sx, sy - 1, 1);
        setP(staticBuf, sx - 1, sy, 1); setP(staticBuf, sx, sy, 1); setP(staticBuf, sx + 1, sy, 1);
        setP(staticBuf, sx, sy + 1, 1);
      }
    }

    // 6 dark circular pockets
    const pockets = [
      [36, 46], [78, 44], [118, 46],
      [27, 84], [78, 86], [127, 84]
    ];
    for (const [px0, py0] of pockets) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy <= 24) setP(staticBuf, px0 + dx, py0 + dy, 2);
        }
      }
    }
  })();

  function drawBall(cx, cy, tone, stripe = false) {
    const ix = Math.round(cx), iy = Math.round(cy);
    rectD(main, ix - 3, iy + 4, ix + 4, iy + 5, () => 2);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 20) continue;
        if (d2 > 13.5) { setP(main, ix + dx, iy + dy, 2); continue; }
        if (dx <= -1 && dx >= -2 && dy <= -1 && dy >= -2) { setP(main, ix + dx, iy + dy, 1); continue; }
        if (stripe && Math.abs(dy) <= 1) { setP(main, ix + dx, iy + dy, 1); continue; }
        setP(main, ix + dx, iy + dy, shade(ix + dx, iy + dy, tone + (dx + dy) * 0.6));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let cueX = 44, apexNudge = 0, spark = 0;
    if (t <= 14) {
      const u = t / 14;
      cueX = 44 + u * u * 38;
    } else if (t <= 22) {
      const u = (t - 14) / 8;
      cueX = 82 - u * 8;
      apexNudge = Math.sin(u * Math.PI) * 5.2;
      spark = u < 0.45 ? 1 : 0;
    } else {
      const u = (t - 22) / 17;
      cueX = 74 - u * 30;
    }

    // Triangular rack of 6 distinct pool balls
    const rack = [
      [93 + apexNudge, 65, 2.0, false],
      [101, 59, 9.5, true], [101, 71, 10.5, false],
      [109, 54, 12.5, true], [109, 65, 16.0, false], [109, 76, 6.2, false]
    ];
    for (const [rx, ry, tone, st] of rack) drawBall(rx, ry, tone, st);

    // Pure white cue ball
    drawBall(cueX, 65, 0.0, false);

    // Impact sparkle on collision
    if (spark) {
      const sx = 88, sy = 59;
      for (let i = -5; i <= 5; i++) {
        setP(main, sx + i, sy, 2); setP(main, sx, sy + i, 2);
      }
      for (let i = -4; i <= 4; i++) {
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
return billiardtable_mono;
},
function(){
const bowlinglane_mono = (() => {
  // ボウリングレーン 1bit engraving (156px, 44f loop)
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
    // Dark back pin-deck hood & red trim header
    rectD(tmp, 29, 25, 125, 64, (x, y) => (y >= 54 ? 2 : shade(x, y, 14.5)));
    rectD(tmp, 29, 21, 125, 29, (x, y) => shade(x, y, y <= 23 ? 2 : 9.2));
    stamp(staticBuf, tmp, 3);
    rectD(staticBuf, 34, 23, 120, 25, () => 1);

    // Perspective tapering glossy maple lane + side gutters
    for (let y = 57; y <= 133; y++) {
      const v = (y - 57) / 76;
      const laneL = Math.round(40 - v * 15);
      const laneR = Math.round(114 + v * 15);
      const gutterW = Math.round(6 + v * 4);
      for (let x = laneL - gutterW; x <= laneR + gutterW; x++) {
        let val;
        if (x < laneL || x > laneR) {
          val = (x <= laneL - gutterW + 1 || x >= laneR + gutterW - 1) ? 1 : shade(x, y, 13.5);
        } else {
          const u = (x - laneL) / Math.max(1, laneR - laneL);
          const plank = Math.floor(u * 12);
          let d = plank % 2 === 0 ? 1.5 : 3.8;
          if (Math.abs(u - 0.5) < 0.08 && y < 118) d = 0; // glossy reflection sheen
          if (y >= 130) d = 10.5;
          // Target lane chevron arrows
          if (y >= 102 && y <= 112) {
            if ((Math.abs(u - 0.5) < 0.025 && y <= 105) || (Math.abs(Math.abs(u - 0.5) - 0.08) < 0.02 && y >= 106 && y <= 109)) d = 16;
          }
          val = shade(x, y, d);
        }
        setP(tmp, x, y, val);
      }
    }
    stamp(staticBuf, tmp, 3);
  })();

  function drawPin(cx, botY, shine) {
    const profile = [
      [-2, 1], [-3, 2], [-3, 2], [-2, 1], // rounded head
      [-1, 1], [-1, 1],                   // narrow neck (red band!)
      [-2, 2], [-3, 3], [-4, 4], [-4, 4], [-5, 5], [-5, 5], [-5, 5], [-4, 4], [-3, 3], [-2, 2]
    ];
    for (let r = 0; r < profile.length; r++) {
      const y = botY - (profile.length - 1 - r);
      const [a, b] = profile[r];
      for (let dx = a; dx <= b; dx++) {
        let v;
        if (r === 4 || r === 5) v = 2; // classic crisp red neck stripe
        else if (shine || dx < 0) v = 1;
        else v = shade(cx + dx, y, dx >= b - 1 ? 6 : 1.5);
        setP(tmp, cx + dx, y, v);
      }
    }
    stamp(main, tmp, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    const pinShine = (t >= 18 && t <= 26);
    // 10 racked bowling pins in classic triangle (4-3-2-1)
    for (const px0 of [53, 70, 86, 103]) drawPin(px0, 61, pinShine && t >= 20);
    for (const px0 of [61, 78, 95]) drawPin(px0, 68, pinShine && t >= 19);
    for (const px0 of [70, 86]) drawPin(px0, 74, pinShine);
    drawPin(78, 80, pinShine);

    // Overhead descending horizontal pinsetter sweep bar
    let barY = 36;
    if (t >= 4 && t <= 14) {
      const u = (t - 4) / 10;
      barY = Math.round(36 + u * u * 34);
    } else if (t > 14 && t <= 24) {
      barY = 70;
    } else if (t > 24 && t <= 36) {
      const u = (t - 24) / 12;
      barY = Math.round(70 - u * 34);
    }

    // Metal lift arms
    rectD(main, 42, 30, 45, barY, (x) => (x === 43 ? 1 : 2));
    rectD(main, 110, 30, 113, barY, (x) => (x === 111 ? 1 : 2));
    // Thick sweep bar
    rectD(tmp, 34, barY, 121, barY + 9, (x, y) => {
      if (y <= barY + 2) return 1;
      if (y >= barY + 7) return shade(x, y, 12);
      return shade(x, y, 8.2);
    });
    stamp(main, tmp, 2);
    rectD(main, 37, barY + 3, 40, barY + 5, () => 1);
    rectD(main, 115, barY + 3, 118, barY + 5, () => 1);

    // Sparkle sweeping across newly groomed pins
    if (t >= 19 && t <= 25) {
      const sx = 58 + (t - 19) * 6;
      for (let i = -5; i <= 5; i++) {
        setP(main, sx + i, 52, 2); setP(main, sx, 52 + i, 2);
      }
      for (let i = -4; i <= 4; i++) {
        setP(main, sx + i, 52, 1); setP(main, sx, 52 + i, 1);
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
return bowlinglane_mono;
},
function(){
const automahjong_mono = (() => {
  // 全自動麻雀卓 1bit engraving (156px, 44f loop)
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
    // Rounded-square dark outer table frame
    for (let y = 21; y <= 133; y++) {
      for (let x = 21; x <= 133; x++) {
        const cx = x < 32 ? 32 - x : (x > 122 ? x - 122 : 0);
        const cy = y < 32 ? 32 - y : (y > 122 ? y - 122 : 0);
        if (cx * cx + cy * cy > 121) continue;
        let d = 11.2;
        if (y >= 124) d = 14.5;
        else if (y <= 25 || x <= 25) d = 4.5;
        else if (x >= 129) d = 13.5;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);

    // Emerald green square mat surface (crisp even mid-tone dither!)
    rectD(staticBuf, 34, 34, 120, 120, () => 2);
    rectD(staticBuf, 36, 36, 118, 118, (x, y) => {
      if (y < 42 || x < 42) return shade(x, y, 8.8);
      if (y > 112 || x > 112) return shade(x, y, 4.8);
      return shade(x, y, 6.2);
    });

    // 4 recessed point-stick trays with tiny banded score sticks
    rectD(staticBuf, 55, 25, 99, 30, () => 2);
    rectD(staticBuf, 55, 124, 99, 129, () => 2);
    rectD(staticBuf, 25, 55, 30, 99, () => 2);
    rectD(staticBuf, 124, 55, 129, 99, () => 2);
    for (const [x0, y0, x1, y1] of [
      [58, 27, 70, 28], [74, 27, 84, 28], [88, 27, 96, 28],
      [58, 126, 70, 127], [74, 126, 84, 127], [88, 126, 96, 127],
      [27, 58, 28, 70], [27, 74, 28, 84], [27, 88, 28, 96],
      [126, 58, 127, 70], [126, 74, 127, 84], [126, 88, 127, 96]
    ]) rectD(staticBuf, x0, y0, x1, y1, () => 1);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let lidOpen = 0, wallLift = 0;
    if (t >= 6 && t <= 12) lidOpen = (t - 6) / 6;
    else if (t > 12 && t <= 28) {
      lidOpen = 1;
      if (t <= 18) wallLift = (t - 12) / 6;
      else if (t <= 23) wallLift = 1;
      else wallLift = 1 - (t - 23) / 5;
    } else if (t > 28 && t <= 34) lidOpen = 1 - (t - 28) / 6;

    // Center automatic elevator hatch
    rectD(main, 61, 61, 93, 93, () => 2);
    if (lidOpen > 0.2) {
      const shrink = Math.round(lidOpen * 6);
      rectD(main, 63 + shrink, 63 + shrink, 91 - shrink, 91 - shrink, (x, y) => shade(x, y, 13.5));
      rectD(main, 75, 75, 79, 77, () => 1);
    } else {
      rectD(main, 63, 63, 91, 91, (x, y) => shade(x, y, 11.2));
      rectD(main, 74, 74, 80, 80, (x, y) => (x === 74 || y === 74 || x === 80 || y === 80 ? 2 : 1));
    }

    // 4 rising ivory mahjong tile walls!
    if (wallLift > 0.05) {
      const h = Math.max(2, Math.round(wallLift * 9));
      // Horizontal walls (top & bottom, 6 tiles each)
      for (const wy of [48, 103]) {
        for (let i = 0; i < 6; i++) {
          const tx = 53 + i * 8;
          rectD(tmp, tx, wy - h, tx + 6, wy + 2, () => shade(tx, wy, 10.5));
          rectD(tmp, tx, wy + 3 - Math.round(h * 0.5), tx + 6, wy + 6, () => 1);
          setP(tmp, tx + 7, wy - h + 1, 2);
        }
      }
      // Vertical walls (left & right, 5 tiles each)
      for (const wx of [44, 103]) {
        for (let i = 0; i < 5; i++) {
          const ty = 54 + i * 9;
          rectD(tmp, wx, ty - h, wx + 7, ty + 4 - h, (x, y) => shade(x, y, 10.5));
          rectD(tmp, wx, ty + 5 - h, wx + 7, ty + 6, () => 1);
        }
      }
      stamp(main, tmp, 1);

      if (wallLift > 0.85) {
        const sx = 55 + ((t * 6) % 42);
        rectD(main, sx - 1, 47 - h, sx + 1, 49 - h, () => 1);
        rectD(main, 101 - ((t * 6) % 42), 102 - h, 103 - ((t * 6) % 42), 104 - h, () => 1);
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
return automahjong_mono;
},
function(){
const blocktower_mono = (() => {
  // バランス積み木タワー 1bit engraving (156px, 48f loop)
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

  const staticBuf = new Uint8Array(S * S);

  function drawBlock(dst, x0, y0, w, h, d, altShift) {
    const x1 = x0 + w, y1 = y0 + h;
    const dx = d, dy = -Math.round(d * 0.45);
    // Top face (bright sunlit wood)
    fillPoly(tmp, [[x0, y0], [x1, y0], [x1 + dx, y0 + dy], [x0 + dx, y0 + dy]], (x, y) => shade(x, y, 1.5));
    // Right face (dark shaded wood)
    fillPoly(tmp, [[x1, y0], [x1 + dx, y0 + dy], [x1 + dx, y1 + dy], [x1, y1]], (x, y) => shade(x, y, 10.5 + ((y % 4 === 0) ? 1.5 : 0)));
    // Front face (mid tone wood with crisp grain lines)
    fillPoly(tmp, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (x, y) => shade(x, y, 4.8 + (altShift && (y - y0 === 4 || (x + y) % 13 === 0) ? 2.5 : 0)));
    stamp(dst, tmp, 2);
    // Crisp top bevel ridge & corner separator
    for (let x = x0 + 1; x < x1; x++) setP(dst, x, y0, 1);
    for (let y = y0; y <= y1; y++) setP(dst, x1, y, 2);
  }

  const baseX = 41, baseY = 123, layerH = 11, layers = 9;
  // Pre-bake static lower layers 0..3 for fast per-frame rendering
  for (let L = 0; L < 4; L++) {
    const y0 = baseY - L * layerH;
    if (L % 2 === 0) {
      for (let i = 0; i < 3; i++) drawBlock(staticBuf, baseX + i * 19, y0, 17, layerH, 19, false);
    } else {
      for (let i = 2; i >= 0; i--) drawBlock(staticBuf, baseX + i * 6, y0 - Math.round(i * 2.7), 55, layerH, 6, true);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    let pull = 0, wobble = 0;
    if (t >= 6 && t <= 22) {
      const u = (t - 6) / 16;
      pull = Math.round(u * u * (3 - 2 * u) * 29);
      if (u > 0.35) wobble = Math.round(Math.sin((t - 6) * 1.4) * 1.4);
    } else if (t > 22 && t <= 29) {
      pull = 29;
      wobble = Math.round(Math.sin((t - 22) * 1.6) * 2.0);
    } else if (t > 29 && t <= 42) {
      const u = (t - 29) / 13;
      pull = Math.round((1 - u * u * (3 - 2 * u)) * 29);
    }

    for (let L = 4; L < layers; L++) {
      const sw = L > 4 ? wobble : 0;
      const y0 = baseY - L * layerH;
      if (L % 2 === 0) {
        for (let i = 0; i < 3; i++) {
          const bx = baseX + i * 19 + sw;
          drawBlock(main, L === 4 && i === 2 ? bx + pull : bx, y0, 17, layerH, 19, false);
        }
      } else {
        for (let i = 2; i >= 0; i--) {
          drawBlock(main, baseX + i * 6 + sw, y0 - Math.round(i * 2.7), 55, layerH, 6, true);
        }
      }
    }

    // Hollow shadow pocket behind pulled block
    if (pull > 4) {
      const yGap = baseY - 4 * layerH;
      for (let y = yGap + 2; y <= yGap + layerH - 2; y++) {
        for (let x = baseX + 38; x <= Math.min(baseX + 55, baseX + 36 + pull); x++) {
          if (main[y * S + x] === 0) setP(main, x, y, 2);
        }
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
return blocktower_mono;
},
function(){
const backgammon_mono = (() => {
  // バックギャモン盤 1bit engraving (156px, 44f loop)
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

  function drawChecker(dst, cx, cy, isWhite, elevated = false) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (!elevated) rectD(dst, ix - 3, iy + 4, ix + 3, iy + 5, () => 2);
    const target = elevated ? tmp : dst;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        if (d > 3.9) setP(target, ix + dx, iy + dy, 2);
        else if (isWhite) setP(target, ix + dx, iy + dy, shade(ix + dx, iy + dy, (dx + dy > 2) ? 3 : 0));
        else setP(target, ix + dx, iy + dy, (dx === -1 && dy === -1) ? 1 : 2);
      }
    }
    if (elevated) stamp(dst, tmp, 2);
  }

  (function bakeStatic() {
    // Open dark walnut wood case
    rectD(tmp, 17, 36, 137, 120, (x, y) => {
      if (y <= 40) return shade(x, y, 4.5);
      if (y >= 111) return shade(x, y, 12.2);
      return shade(x, y, 8.8 + ((x % 13 === 0) ? 1.5 : 0));
    });
    stamp(staticBuf, tmp, 3);

    // Cream recessed halves + walnut center hinge divider
    rectD(staticBuf, 25, 44, 72, 105, (x, y) => shade(x, y, y <= 46 ? 1.8 : 0));
    rectD(staticBuf, 82, 44, 129, 105, (x, y) => shade(x, y, y <= 46 ? 1.8 : 0));
    rectD(staticBuf, 73, 40, 81, 109, (x, y) => shade(x, y, x <= 76 ? 9.5 : 13.5));
    // Two brass hinges
    for (const hy of [53, 91]) {
      rectD(staticBuf, 73, hy, 81, hy + 7, (x, y) => (x === 73 || x === 81 || y === hy || y === hy + 7 ? 2 : (x <= 77 ? 1 : shade(x, y, 6))));
    }

    // Alternating long triangular points (6 left + 6 right, top & bottom)
    function drawPoints(xStart) {
      for (let i = 0; i < 6; i++) {
        const x0 = xStart + i * 7.8;
        const x1 = x0 + 7.4;
        const xm = (x0 + x1) * 0.5;
        const darkTop = i % 2 === 0;
        fillPoly(staticBuf, [[x0, 44], [x1, 44], [xm, 69]], (x, y) => shade(x, y, darkTop ? 10.5 : 3.2));
        fillPoly(staticBuf, [[x0, 105], [x1, 105], [xm, 80]], (x, y) => shade(x, y, darkTop ? 3.2 : 10.5));
      }
    }
    drawPoints(25.4);
    drawPoints(82.4);

    // Static white & black checker stacks
    for (const [x, y] of [[29, 49], [29, 57], [86, 101], [86, 93], [110, 101], [118, 49]]) drawChecker(staticBuf, x, y, true, false);
    for (const [x, y] of [[29, 101], [29, 93], [53, 49], [61, 49], [86, 49], [124, 101], [124, 93]]) drawChecker(staticBuf, x, y, false, false);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Hopping white checker arching diagonally to opposite triangle & back
    let mx = 101, my = 101, arcH = 0;
    if (t <= 16) {
      const u = t / 16;
      mx = 101 - u * 34;
      my = 101 - u * 52;
      arcH = Math.sin(u * Math.PI) * 19;
    } else if (t <= 24) {
      mx = 67; my = 49; arcH = 0;
    } else if (t <= 40) {
      const u = (t - 24) / 16;
      mx = 67 + u * 34;
      my = 49 + u * 52;
      arcH = Math.sin(u * Math.PI) * 19;
    }
    if (arcH > 1.0) {
      rectD(main, mx - 4, my + 3, mx + 4, my + 5, (x, y) => shade(x, y, 7));
    }
    drawChecker(main, mx, my - arcH, true, arcH > 2.0);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return backgammon_mono;
},
function(){
const mancalaboard_mono = (() => {
  // マンカラ盤 1bit engraving (156px, 44f loop)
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

  function drawGem(dst, cx, cy, tone, elevated = false) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const target = elevated ? tmp : dst;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 17) continue;
        if (d2 > 12) setP(target, ix + dx, iy + dy, 2);
        else if (dx <= -1 && dx >= -2 && dy <= -1 && dy >= -2) setP(target, ix + dx, iy + dy, 1);
        else setP(target, ix + dx, iy + dy, shade(ix + dx, iy + dy, tone + (dx + dy) * 0.6));
      }
    }
    if (elevated) stamp(dst, tmp, 2);
  }

  (function bakeStatic() {
    // Wide rounded wooden mancala board
    for (let y = 44; y <= 110; y++) {
      for (let x = 15; x <= 139; x++) {
        const cx = x < 30 ? 30 - x : (x > 124 ? x - 124 : 0);
        const cy = y < 59 ? 59 - y : (y > 95 ? y - 95 : 0);
        if (cx * cx + cy * cy > 225) continue;
        let d = 4.2 + (((y % 7 === 0) && x > 32 && x < 122) ? 1.5 : 0);
        if (y >= 99) d = 11.2;
        else if (y <= 48 || x <= 21) d = 0.8;
        setP(tmp, x, y, shade(x, y, d));
      }
    }
    stamp(staticBuf, tmp, 3);

    // Center carved spine line
    for (let x = 38; x <= 116; x++) setP(staticBuf, x, 74, (x % 6 === 0) ? 1 : 2);

    // 2 large oval store pits at ends
    for (const sx of [27, 127]) {
      for (let y = 55; y <= 93; y++) {
        for (let x = sx - 8; x <= sx + 8; x++) {
          const d = Math.hypot((x - sx) / 8.0, (y - 74) / 18.5);
          if (d <= 1.0) {
            if (d > 0.88) setP(staticBuf, x, y, 2);
            else setP(staticBuf, x, y, shade(x, y, (y < 74 && d > 0.65) ? 13.5 : 9.2));
          }
        }
      }
    }

    // 2 rows x 6 round carved cups (12 pits)
    const pitXs = [46, 58, 70, 81, 93, 105];
    for (const py of [63, 85]) {
      for (const px0 of pitXs) {
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx / 5.0, dy / 6.0);
            if (d <= 1.0) {
              if (d > 0.82) setP(staticBuf, px0 + dx, py + dy, 2);
              else setP(staticBuf, px0 + dx, py + dy, shade(px0 + dx, py + dy, dy < 0 ? 12.8 : 8.5));
            }
          }
        }
      }
    }

    // Resting glossy glass stones in stores & cups
    drawGem(staticBuf, 27, 67, 7.5); drawGem(staticBuf, 27, 80, 11.2);
    drawGem(staticBuf, 127, 69, 4.0); drawGem(staticBuf, 127, 82, 1.0);
    drawGem(staticBuf, 46, 63, 9.5); drawGem(staticBuf, 58, 63, 1.5);
    drawGem(staticBuf, 81, 63, 7.2); drawGem(staticBuf, 93, 63, 12.0); drawGem(staticBuf, 105, 63, 2.0);
    drawGem(staticBuf, 46, 85, 11.5); drawGem(staticBuf, 58, 85, 6.2);
    drawGem(staticBuf, 70, 85, 2.0); drawGem(staticBuf, 93, 85, 1.5); drawGem(staticBuf, 105, 85, 9.5);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.set(staticBuf);

    // Two stones hopping smoothly in arcs between neighboring cups
    let bx = 70, bh = 0;
    if (t <= 14) { const u = t / 14; bx = 70 + u * 11; bh = Math.sin(u * Math.PI) * 17; }
    else if (t <= 22) bx = 81;
    else if (t <= 36) { const u = (t - 22) / 14; bx = 81 - u * 11; bh = Math.sin(u * Math.PI) * 17; }
    drawGem(main, bx, 63 - bh, 5.5, bh > 2);

    let rx = 81, rh = 0;
    if (t >= 8 && t <= 22) { const u = (t - 8) / 14; rx = 81 + u * 12; rh = Math.sin(u * Math.PI) * 16; }
    else if (t > 22 && t <= 30) rx = 93;
    else if (t > 30) { const u = (t - 30) / 13; rx = 93 - u * 12; rh = Math.sin(u * Math.PI) * 16; }
    drawGem(main, rx, 85 - rh, 11.2, rh > 2);

    for (let i = 0; i < S * S; i++) {
      const v = main[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mancalaboard_mono;
}
]);
