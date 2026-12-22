window.pixelBatch("3781-mono",[
function(){
const magneticstirrer_mono = (() => {
  // マグネチックスターラー 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // white square magnetic stirrer hotplate base (3/4 oblique, part 1)
    for (let y = 87; y <= 109; y++) {
      const k = (y - 87) / 22;
      const xL = Math.round(35 - k * 11);
      const xR = Math.round(121 + k * 11);
      for (let x = xL; x <= xR; x++) {
        let dens = 0.6;
        if (y <= 89 || x <= xL + 2) dens = 0;
        else if (x >= xR - 3 || y >= 107) dens = 3.2;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // front vertical skirt face (part 2)
    for (let y = 110; y <= 135; y++) {
      for (let x = 24; x <= 132; x++) {
        if ((x === 24 || x === 132) && y >= 133) continue;
        let dens = y >= 128 ? 6.2 : 2.6;
        if (y <= 112) dens = 0;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // front knob dial & glowing power lamp
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) {
          const dens = d > 3.8 ? 16 : (dx + dy < -1 ? 0 : 10.5);
          setPx(43 + dx, 122 + dy, bd(43 + dx, 122 + dy, dens), 3);
        }
      }
    }
    for (let y = 119; y <= 124; y++) {
      for (let x = 109; x <= 116; x++) {
        const edge = x === 109 || x === 116 || y === 119 || y === 124;
        setPx(x, y, edge ? 2 : 1, 3);
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 8;
    ink.set(baseInk);
    part.set(basePart);

    // clear cylindrical glass beaker (part 4)
    const bxL = 45, bxR = 111, bTop = 26, bBot = 100;
    for (let y = bTop; y <= bBot; y++) {
      for (let x = bxL; x <= bxR; x++) {
        const nx = (x - 78) / 33;
        let dens = Math.abs(nx) > 0.78 ? 3.8 : 0.4;
        if (y <= bTop + 3) dens = nx < 0 ? 0 : 4.2;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    // pouring spout lip at upper-left corner
    for (let y = bTop; y <= bTop + 3; y++) {
      for (let x = 40; x <= 46; x++) setPx(x, y, y === bTop ? 1 : bd(x, y, 2), 4);
    }
    // beaker bottom base ellipse
    for (let dy = -5; dy <= 7; dy++) {
      for (let dx = -33; dx <= 33; dx++) {
        if (Math.hypot(dx / 33, dy / 6.2) <= 1.0) {
          setPx(78 + dx, bBot + dy, bd(78 + dx, bBot + dy, dy > 0 ? 7.5 : 10.5), 4);
        }
      }
    }

    // swirling liquid with concave vortex funnel inside beaker
    for (let y = 45; y <= bBot + 2; y++) {
      for (let x = bxL + 2; x <= bxR - 2; x++) {
        const nx = (x - 78) / 30.5;
        const dip = Math.exp(-nx * nx * 6.5) * 14.2;
        const ripple = Math.sin(nx * 5 + spin) * 2.0;
        const surfY = 51 + dip + ripple;
        if (y < surfY) continue;

        let dens = 6.2;
        if (y > 89 || Math.abs(nx) > 0.72) dens = 9.8;
        // vortex central spiral bright column swirling downward
        const funnelW = (1 - (y - 50) / 56) * 0.52 + 0.14;
        const spiral = Math.sin((y - 50) * 0.35 - spin + nx * 3);
        if (Math.abs(nx) < funnelW && spiral > 0.1) dens = 2.6;
        if (Math.abs(nx) < funnelW * 0.45 && y < 85) dens = 0;
        // crisp meniscus crest highlight & ink edge
        if (y < surfY + 2.0) dens = 16;
        else if (y < surfY + 4.2) dens = 0;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }

    // spinning white pill magnetic stir bar at beaker bottom (part 5)
    const halfLen = Math.max(4, Math.round(Math.abs(Math.cos(spin)) * 14.2));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -halfLen; dx <= halfLen; dx++) {
        if (Math.abs(dx) > halfLen - 2 && Math.abs(dy) === 2) continue;
        setPx(78 + dx, 98 + dy, dy > 1 ? bd(78 + dx, 98 + dy, 4) : 1, 5);
      }
    }

    // crisp vertical glass specular reflection streak & volume graduation ticks
    for (let y = 34; y <= 95; y++) {
      setPx(51, y, 1, 4); setPx(52, y, 1, 4);
      if (y % 8 < 5 && y < 86) setPx(54, y, 1, 4);
      if (y > 44 && y < 93 && y % 11 === 0) {
        for (let x = 100; x <= 107; x++) { setPx(x, y, 2, 4); setPx(x, y + 1, 2, 4); }
      }
    }

    flush();
    return canvas;
  };
})();
return magneticstirrer_mono;
},
function(){
const seismograph_mono = (() => {
  // 地震計 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // heavy metal instrument base plate (part 1)
    for (let y = 109; y <= 132; y++) {
      for (let x = 18; x <= 138; x++) {
        if ((x === 18 || x === 138) && y >= 130) continue;
        let dens = y <= 114 ? 7.2 : (y >= 127 ? 15.2 : 11.8);
        if (y === 110 || y === 111) dens = 1.5;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // right drum support pillar bracket (part 2)
    for (let y = 56; y <= 110; y++) {
      for (let x = 121; x <= 132; x++) {
        setPx(x, y, bd(x, y, x <= 125 ? 6.5 : 14.5), 2);
      }
    }
    // left upright sensor frame stanchion (part 4)
    for (let y = 32; y <= 109; y++) {
      for (let x = 26; x <= 39; x++) {
        setPx(x, y, bd(x, y, x <= 30 ? 5.5 : (x >= 36 ? 15.0 : 11.5)), 4);
      }
    }
    // pivot collar on stanchion (part 5)
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 8.8) {
          const dens = d > 6.8 ? 16 : (dx + dy < -2 ? 1.0 : 6.2);
          setPx(32 + dx, 67 + dy, bd(32 + dx, 67 + dy, dens), 5);
        }
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function quake(yPhase) {
    const s = Math.sin(yPhase * 1.45) * 8.2 + Math.sin(yPhase * 3.3) * 4.6;
    const env = Math.max(0.25, Math.pow(Math.sin(yPhase * 0.25), 2));
    return s * env;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scrollPhase = u * Math.PI * 4;
    const penDx = quake(scrollPhase);
    ink.set(baseInk);
    part.set(basePart);

    // rotating white paper drum cylinder (part 3)
    for (let y = 30; y <= 106; y++) {
      for (let x = 61; x <= 119; x++) {
        const nx = (x - 90) / 29;
        let dens = 0.6 + Math.abs(nx) * 2.2;
        if (nx > -0.35 && nx < 0.15) dens = 0;
        if (nx > 0.65) dens = 4.6;
        // faint scrolling horizontal graph paper lines
        const paperY = (y + u * 52) % 13;
        if (paperY < 1.1 && Math.abs(nx) < 0.92) dens = 5.5;
        // bold engraved scrolling seismic wave trail
        if (y >= 34 && y <= 102) {
          const waveY = scrollPhase - (y - 67) * 0.16;
          const targetX = 90 + quake(waveY);
          const dist = Math.abs(x - targetX);
          if (dist < (y > 67 ? 2.4 : 1.7)) dens = 16;
        }
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // metallic top & bottom drum caps + axle (part 3)
    for (let x = 58; x <= 122; x++) {
      for (let y = 27; y <= 31; y++) setPx(x, y, bd(x, y, y <= 28 ? 0.5 : (x > 92 ? 9.0 : 4.5)), 3);
      for (let y = 105; y <= 109; y++) setPx(x, y, bd(x, y, y >= 108 ? 14 : 6.0), 3);
    }
    for (let y = 21; y <= 27; y++) {
      for (let x = 88; x <= 92; x++) setPx(x, y, bd(x, y, x < 90 ? 1.5 : 8.5), 3);
    }

    // slender silver stylus arm reaching across to vibrating pen nib (part 6)
    const nibX = Math.round(90 + penDx);
    for (let x = 35; x <= nibX; x++) {
      const k = (x - 35) / Math.max(1, nibX - 35);
      const ay = Math.round(67 - Math.sin(k * Math.PI) * 2.2);
      setPx(x, ay - 1, 1, 6);
      setPx(x, ay, 1, 6);
      if (x < nibX - 8) setPx(x, ay + 1, 2, 6);
    }
    // prominent inked pen nib holder (part 7)
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 5) {
          setPx(nibX + dx, 67 + dy, (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) ? 1 : 2, 7);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return seismograph_mono;
},
function(){
const oscilloscope_mono = (() => {
  // オシロスコープ 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawKnob(cx, cy, shade, lid) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        const dens = d > 4.4 ? 16 : (dx < -1 && dy < -1 ? 0 : (dy > 2 ? 12.5 : shade));
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
      }
    }
    setPx(cx, cy - 3, 2, lid);
    setPx(cx, cy - 2, 2, lid);
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // top metal carry handle bar (part 1)
    for (let x = 48; x <= 104; x++) {
      for (let y = 25; y <= 29; y++) setPx(x, y, bd(x, y, y <= 26 ? 1.5 : 10.5), 1);
      if (x <= 53 || x >= 99) {
        for (let y = 29; y <= 34; y++) setPx(x, y, bd(x, y, 10), 1);
      }
    }
    // rubber base feet (part 2)
    for (const fx of [26, 106, 123]) {
      for (let y = 125; y <= 130; y++) {
        for (let x = fx; x <= fx + 10; x++) setPx(x, y, 2, 2);
      }
    }
    // 3/4 right side casing depth (part 3)
    for (let y = 35; y <= 124; y++) {
      for (let x = 124; x <= 138; x++) {
        setPx(x, y, bd(x, y, x >= 133 || y >= 119 ? 8.5 : 5.2), 3);
      }
    }
    // top bevel surface (part 4)
    for (let y = 30; y <= 35; y++) {
      const sh = (35 - y) * 1.8;
      for (let x = Math.round(22 + sh); x <= Math.min(137, Math.round(127 + sh)); x++) {
        setPx(x, y, bd(x, y, y <= 31 ? 0.5 : 3.0), 4);
      }
    }
    // main gray horizontal bench oscilloscope body (part 5)
    for (let y = 35; y <= 124; y++) {
      for (let x = 17; x <= 124; x++) {
        if ((x === 17 || x === 124) && (y === 35 || y === 124)) continue;
        let dens = 2.6;
        if (y <= 37 || x <= 20) dens = 0;
        else if (y >= 119 || x >= 119) dens = 6.2;
        if ((x === 93 || x === 94) && y >= 41 && y <= 118) dens = 16; // panel divider groove
        setPx(x, y, bd(x, y, dens), 5);
      }
    }
    // right panel rotary knobs & small controls (no text/numbers)
    drawKnob(106, 54, 4.5, 7);
    drawKnob(106, 74, 2.0, 7);
    drawKnob(104, 106, 7.2, 7);
    for (let y = 90; y <= 94; y++) {
      for (let x = 101; x <= 105; x++) setPx(x, y, 1, 7);
      for (let x = 112; x <= 116; x++) setPx(x, y, 2, 7);
    }
    for (let y = 104; y <= 109; y++) {
      for (let x = 114; x <= 118; x++) setPx(x, y, 2, 7);
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * Math.PI * 4;
    ink.set(baseInk);
    part.set(basePart);

    // left dark CRT graticule screen bezel (part 6)
    for (let y = 43; y <= 111; y++) {
      for (let x = 26; x <= 87; x++) {
        const isRim = (x <= 29 || x >= 84 || y <= 46 || y >= 108);
        if (isRim) {
          setPx(x, y, bd(x, y, (y <= 45 || x <= 28) ? 16 : 9.5), 6);
        } else {
          // dark CRT background with delicate dotted graticule lines
          const gX = ((x - 30) % 13 === 0);
          const gY = ((y - 47) % 15 === 0);
          let dens = 15.2;
          if ((gX && (y & 1) === 0) || (gY && (x & 1) === 0)) dens = 9.5;
          setPx(x, y, bd(x, y, dens), 6);
        }
      }
    }

    // bright luminous white smooth sine wave scrolling left -> right
    for (let x = 30; x <= 83; x++) {
      const k = (x - 30) / 53;
      const wy = 77 - Math.sin(k * Math.PI * 3 - phase) * 19.5;
      const iy = Math.round(wy);
      for (let dy = -2; dy <= 2; dy++) {
        if (iy + dy > 47 && iy + dy < 107) {
          setPx(x, iy + dy, Math.abs(dy) <= 1 ? 1 : bd(x, iy + dy, 4), 6);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return oscilloscope_mono;
},
function(){
const voltmeter_mono = (() => {
  // 電圧計 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawTerminal(cx, cy, isRed, lid) {
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.1) continue;
        let dens = isRed ? 5.2 : 12.2;
        if (d > 6.8) dens = isRed ? 11.5 : 15.8;
        else if (dx < -2 && dy < -2) dens = isRed ? 0.5 : 6.0;
        if (d < 3.2) dens = 1.5; // metal socket hole highlight
        if (d < 1.5) dens = 16;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), lid);
      }
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // black slanted trapezoidal bench voltmeter body (part 1)
    for (let y = 28; y <= 130; y++) {
      const k = (y - 28) / 102;
      const xL = Math.round(30 - k * 8.6);
      const xR = Math.round(126 + k * 8.6);
      for (let x = xL; x <= xR; x++) {
        if ((x <= xL + 2 || x >= xR - 2) && (y <= 30 || y >= 128)) continue;
        let dens = 12.0;
        if (y <= 33 || x <= xL + 3) dens = 6.2;
        if ((y === 31 && x > xL + 3 && x < xR - 3) || (x === xL + 2 && y > 32 && y < 126)) dens = 0;
        else if (y >= 120 || x >= xR - 4) dens = 15.5;
        if (y === 95 || y === 96) dens = 16;
        else if (y === 97 || y === 98) dens = 0;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // lower terminal deck binding posts (left lighter = red, right darker = black)
    drawTerminal(52, 114, true, 3);
    drawTerminal(104, 114, false, 4);
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let ang;
    if (u < 0.42) {
      const k = u / 0.42;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = -0.78 + eased * 1.38;
    } else if (u < 0.65) {
      ang = 0.60 + Math.sin((u - 0.42) * 55) * 0.06;
    } else {
      const k = (u - 0.65) / 0.35;
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = 0.60 - eased * 1.38;
    }
    ink.set(baseInk);
    part.set(basePart);

    // recessed crisp white fan-shaped analog dial face (part 2)
    const px = 78, py = 89;
    for (let y = 39; y <= 90; y++) {
      for (let x = 35; x <= 121; x++) {
        if (x <= 37 || x >= 119 || y <= 41 || y >= 89) {
          setPx(x, y, 2, 2); continue;
        }
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dx, -dy);
        let dens = y < 46 ? 1.5 : 0;
        if (Math.abs(a) < 1.02) {
          if (Math.abs(d - 35.8) < 1.1) dens = 16;
          if (Math.abs(d - 31.2) < 1.2 && a > 0.35) dens = 10.5;
          const tick = Math.abs(((a + 1.0) * 6) % 1 - 0.5);
          if (d >= 35.8 && d <= 42.5 && tick > 0.42) dens = 16;
        }
        // subtle diagonal glass sheen across dial
        if (Math.abs((x - 52) + (y - 42) * 0.8) < 3.2 && y < 74 && dens < 4) dens = 0;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // slender animated pointer needle pivoting from bottom-center
    const nLen = 38.0;
    const sa = Math.sin(ang), ca = Math.cos(ang);
    for (let r = 0; r <= nLen; r += 0.5) {
      const nx = Math.round(px + sa * r), ny = Math.round(py - ca * r);
      if (nx > 38 && nx < 118 && ny > 42 && ny < 89) {
        setPx(nx, ny, 2, 2);
        if (r < 28) setPx(nx + 1, ny, 2, 2);
      }
    }
    // central round pivot cap covering needle root
    for (let dy = -6; dy <= 3; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.hypot(dx / 8.8, dy / 6.2) <= 1.0 && py + dy <= 89) {
          setPx(px + dx, py + dy, bd(px + dx, py + dy, dy < -1 ? 2.5 : 15), 2);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return voltmeter_mono;
},
function(){
const vandegraaff_mono = (() => {
  // バンデグラフ起電機 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // white compact base housing unit (part 1)
    for (let y = 110; y <= 136; y++) {
      for (let x = 43; x <= 113; x++) {
        const dx = Math.max(0, 50 - x, x - 106);
        const dy = Math.max(0, 117 - y, y - 129);
        if (Math.hypot(dx, dy) > 7.5) continue;
        let dens = 0.6;
        if (y <= 114 || x <= 48) dens = 0;
        else if (y >= 131 || x >= 107) dens = 5.5;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    // switch dot & ground post
    for (let y = 122; y <= 126; y++) {
      for (let x = 56; x <= 60; x++) setPx(x, y, (x === 56 || x === 60 || y === 122 || y === 126) ? 2 : 1, 1);
      for (let x = 97; x <= 101; x++) setPx(x, y, 2, 1);
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function drawArc(x0, y0, side, seed) {
    let cx = x0, cy = y0;
    for (let i = 0; i < 6; i++) {
      const nx = cx + side * 4.5 + ((seed + i) % 2) * side * 2;
      const ny = cy + (((i * 7 + seed * 3) % 5) - 2) * 2.2;
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const px = Math.round(cx + (nx - cx) * (s / steps));
        const py = Math.round(cy + (ny - cy) * (s / steps));
        if (px >= 10 && px <= S - 11 && py >= 10 && py <= 88) {
          // crisp white-cored black-outlined lightning bolt
          setPx(px, py - 1, 2, 210);
          setPx(px, py, 1, 210);
          setPx(px, py + 1, 2, 210);
        }
      }
      cx = nx; cy = ny;
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sparkL = (t % 18) < 5;
    const sparkR = ((t + 9) % 18) < 5;
    ink.set(baseInk);
    part.set(basePart);

    // clear cylindrical column containing moving conveyor belt (part 2)
    const beltOff = Math.floor(u * 26);
    for (let y = 65; y <= 110; y++) {
      for (let x = 67; x <= 89; x++) {
        let dens = (x < 71 || x > 85) ? 4.2 : 0.8;
        if (x >= 73 && x <= 83) {
          dens = ((y + beltOff) % 8 < 2) ? 6.0 : 12.2;
        }
        if (x === 69 || x === 70) dens = 0; // crisp glass reflection stripe
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // metallic collar rings at column base and top (part 3)
    for (const [ry, rh] of [[65, 3], [107, 4]]) {
      for (let y = ry; y <= ry + rh; y++) {
        for (let x = 63; x <= 93; x++) {
          setPx(x, y, bd(x, y, x < 76 ? 1.5 : 8.5), 3);
        }
      }
    }

    // large gleaming chrome metal sphere crown (part 4)
    const cx = 78, cy = 43, r = 25.5;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lum = -nx * 0.55 - ny * 0.6 + nz * 0.6;
        let dens = 4.6;
        if (lum > 0.78) dens = 0;
        else if (lum > 0.42) dens = 1.6;
        else if (lum < 0.0) dens = 11.5;
        else if (lum < 0.25) dens = 7.8;
        // bright rim reflection flash on active sparking side
        if (sparkL && nx < -0.62) dens = 0;
        if (sparkR && nx > 0.62) dens = 0;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 4);
      }
    }

    // alternating crackling electrostatic sparks jumping outward
    if (sparkL) {
      drawArc(52, 39, -1, t);
      if ((t & 1) === 0) drawArc(54, 54, -1, t + 3);
    }
    if (sparkR) {
      drawArc(104, 39, 1, t + 1);
      if ((t & 1) === 1) drawArc(102, 54, 1, t + 5);
    }

    flush();
    return canvas;
  };
})();
return vandegraaff_mono;
},
function(){
const radiometer_mono = (() => {
  // ラジオメーター 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawVane(cx, cy, halfW, isWhite, lid) {
    const hw = Math.max(4, Math.round(halfW));
    for (let dy = -13; dy <= 13; dy++) {
      const span = Math.max(0, Math.round((1 - Math.abs(dy) / 14.0) * hw));
      for (let dx = -span; dx <= span; dx++) {
        const edge = Math.abs(dx) >= span - 1 || Math.abs(dy) >= 12;
        if (edge) { setPx(Math.round(cx + dx), Math.round(cy + dy), 2, lid); continue; }
        const col = isWhite ? 1 : (dx < -1 && dy < -2 ? bd(Math.round(cx + dx), Math.round(cy + dy), 10) : 2);
        setPx(Math.round(cx + dx), Math.round(cy + dy), col, lid);
      }
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    ink.fill(0); part.fill(0);

    // flared clear glass pedestal foot & stem (part 1)
    for (let y = 119; y <= 136; y++) {
      for (let x = 50; x <= 106; x++) {
        if (Math.hypot((x - 78) / 28, (y - 128) / 9.1) <= 1.0) {
          setPx(x, y, bd(x, y, y < 126 && x < 74 ? 0 : (y > 130 ? 7.5 : 3.2)), 1);
        }
      }
    }
    for (let y = 97; y <= 123; y++) {
      const w = 8.2 + Math.max(0, (y - 110) * 1.6);
      for (let x = Math.round(78 - w); x <= Math.round(78 + w); x++) {
        setPx(x, y, bd(x, y, x < 74 ? 0 : (x > 82 ? 7.0 : 2.2)), 1);
      }
    }

    // top glass knob finial (part 2)
    for (let y = 15; y <= 22; y++) {
      for (let x = 74; x <= 82; x++) setPx(x, y, bd(x, y, x < 77 ? 0 : 6.0), 2);
    }

    // clear vacuum glass sphere bulb (part 3)
    const cx = 78, cy = 61, r = 40.0;
    for (let dy = -41; dy <= 41; dy++) {
      for (let dx = -41; dx <= 41; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let dens = 0.4;
        if (d >= 35.6) dens = (dx + dy < -12) ? 0 : 7.2;
        else if (d >= 31.2) dens = 2.6;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 3);
      }
    }

    // thin vertical needle spindle stand inside sphere
    for (let y = 56; y <= 99; y++) {
      setPx(77, y, 2, 3);
      setPx(78, y, 1, 3);
      setPx(79, y, 2, 3);
    }

    // 4 spinning diamond vanes (white one side, black other side) sorted back -> front
    const vanes = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      vanes.push({
        vx: cx + Math.sin(a) * 24.2,
        vy: cy + 2 + Math.cos(a) * 6.5,
        depth: Math.cos(a),
        isWhite: Math.sin(a) > 0,
        width: Math.abs(Math.cos(a)) * 11.2
      });
    }
    vanes.sort((a, b) => a.depth - b.depth);

    for (let vi = 0; vi < vanes.length; vi++) {
      const v = vanes[vi];
      const x0 = Math.min(78, Math.round(v.vx)), x1 = Math.max(78, Math.round(v.vx));
      for (let x = x0; x <= x1; x++) setPx(x, Math.round(v.vy), 2, 3);
      drawVane(v.vx, v.vy, v.width, v.isWhite, 4 + vi);
    }

    // curved fixed white specular reflection arc on upper-left of bulb
    for (let dy = -33; dy <= -9; dy++) {
      for (let dx = -33; dx <= -9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 26.4 && d < 31.0 && dx + dy > -50 && dx + dy < -32) {
          setPx(cx + dx, cy + dy, 1, 10);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return radiometer_mono;
},
function(){
const gyroscope_mono = (() => {
  // ジャイロスコープ 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const prec = u * Math.PI * 2;
    const tiltX = Math.sin(prec) * 0.42;
    const spin = u * Math.PI * 10;
    ink.fill(0); part.fill(0);

    // silver pedestal stand at bottom (part 1)
    for (let y = 123; y <= 136; y++) {
      for (let x = 54; x <= 102; x++) {
        if (Math.hypot((x - 78) / 23.8, (y - 130) / 6.9) <= 1.0) {
          setPx(x, y, bd(x, y, x < 72 && y < 130 ? 0.5 : (x > 87 ? 9.0 : 4.2)), 1);
        }
      }
    }
    for (let y = 104; y <= 125; y++) {
      const w = 2.6 + (y - 104) * 0.75;
      for (let x = Math.round(78 - w); x <= Math.round(78 + w); x++) {
        setPx(x, y, bd(x, y, x < 78 ? 1.5 : 8.5), 1);
      }
    }

    const pivX = 78, pivY = 104;
    const axisLen = 43.3;
    const cx = pivX + Math.sin(tiltX) * axisLen;
    const cy = pivY - Math.cos(tiltX) * axisLen;
    const ca = Math.cos(tiltX), sa = Math.sin(tiltX);
    const toScr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // steel central spindle axle (part 2)
    for (let ly = -41; ly <= 41; ly += 0.8) {
      const [sx, sy] = toScr(0, ly);
      const isx = Math.round(sx), isy = Math.round(sy);
      setPx(isx - 1, isy, 1, 2);
      setPx(isx, isy, 1, 2);
      setPx(isx + 1, isy, 2, 2);
    }

    // thick spinning flywheel disc perpendicular to axis (part 3)
    const discR = 27.0;
    for (let dy = -6.5; dy <= 6.5; dy += 0.9) {
      for (let lx = -discR; lx <= discR; lx += 0.9) {
        const [sx, sy] = toScr(lx, dy);
        const isx = Math.round(sx), isy = Math.round(sy);
        const streak = Math.sin(Math.atan2(lx, 8) * 3 + spin + lx * 0.12);
        let dens = 4.6;
        if (dy < -2.2 || streak > 0.65) dens = 0;
        else if (dy < 1.1 || streak > 0.2) dens = 2.0;
        else if (dy > 3.8) dens = 9.5;
        setPx(isx, isy, bd(isx, isy, dens), 3);
      }
    }

    // golden outer gimbal ring wrapping the spinning disc (part 4)
    const ringR = 36.4;
    const ringSteps = 160;
    for (let i = 0; i < ringSteps; i++) {
      const a = (i / ringSteps) * Math.PI * 2;
      const rx = Math.cos(a) * ringR, ry = Math.sin(a) * ringR;
      const [sx, sy] = toScr(rx, ry);
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          if (Math.hypot(ox, oy) > 3.0) continue;
          const px = Math.round(sx + ox), py = Math.round(sy + oy);
          let dens = 4.8;
          if (rx + ry < -20) dens = 0.8;
          if (rx + ry > 24) dens = 10.5;
          setPx(px, py, bd(px, py, dens), 4);
        }
      }
    }

    // secondary horizontal gold inner arc (part 5)
    for (let i = -54; i <= 54; i++) {
      const a = (i / 54) * 1.45;
      const rx = Math.sin(a) * 34.2;
      const ry = Math.cos(prec) * Math.cos(a) * 11.2;
      const [sx, sy] = toScr(rx, ry);
      const isx = Math.round(sx), isy = Math.round(sy);
      for (let oy = -1; oy <= 2; oy++) {
        setPx(isx, isy + oy, bd(isx, isy + oy, oy < 0 ? 0.5 : (Math.cos(a) > 0.3 ? 4.0 : 9.5)), 5);
      }
    }

    flush();
    return canvas;
  };
})();
return gyroscope_mono;
},
function(){
const galileothermometer_mono = (() => {
  // ガリレオ温度計 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawBulb(cx, cy, shade, lid) {
    const iy = Math.round(cy);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.6) continue;
        let dens = shade;
        if (d > 7.2) dens = 16;
        else if (dx < -1 && dy < -1 && d < 5.6) dens = 0;
        else if (dx > 3 || dy > 3) dens = Math.min(14, shade + 4.0);
        setPx(cx + dx, iy + dy, bd(cx + dx, iy + dy, dens), lid);
      }
    }
    // tiny metallic counterweight tag beneath bauble (no numbers)
    for (let dy = 9; dy <= 11; dy++) setPx(cx, iy + dy, 2, lid);
    for (let y = iy + 11; y <= iy + 14; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        setPx(x, y, (y === iy + 11 || y === iy + 14 || x === cx - 3 || x === cx + 3) ? 2 : 1, lid);
      }
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sheenY = 26 + ((u * 95) % 95);
    ink.fill(0); part.fill(0);

    // flared round clear glass pedestal foot (part 1)
    for (let y = 123; y <= 136; y++) {
      for (let x = 48; x <= 108; x++) {
        if (Math.hypot((x - 78) / 30, (y - 130) / 7.8) <= 1.0) {
          setPx(x, y, bd(x, y, y < 128 && x < 74 ? 0 : (y > 132 ? 7.5 : 3.2)), 1);
        }
      }
    }
    // vertical clear glass cylinder filled with liquid (part 2)
    for (let y = 22; y <= 125; y++) {
      for (let x = 58; x <= 98; x++) {
        const nx = (x - 78) / 20;
        let dens = 0.6;
        if (Math.abs(nx) > 0.78) dens = 6.2;
        else if (Math.abs(nx) > 0.58) dens = 2.6;
        // meniscus ring near top liquid surface
        if (y === 30 && Math.abs(nx) < 0.8) dens = 16;
        else if (y === 31 && Math.abs(nx) < 0.8) dens = 0;
        else if (y < 30 && Math.abs(nx) < 0.72) dens = 2.2;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // domed glass top cap finial
    for (let dy = -7; dy <= 0; dy++) {
      const w = 19.5 * Math.sqrt(Math.max(0, 1 - (dy / 7.2) * (dy / 7.2)));
      for (let x = Math.round(78 - w); x <= Math.round(78 + w); x++) {
        setPx(x, 22 + dy, bd(x, 22 + dy, x < 74 ? 0 : 4.2), 2);
      }
    }

    // 4 floating glass baubles of distinct tonal values bobbing out of phase
    const orbs = [
      { bx: 76, by: 43 + Math.sin(u * Math.PI * 2) * 7.6, sh: 9.5 },
      { bx: 80, by: 65 + Math.sin(u * Math.PI * 2 + 1.7) * 8.2, sh: 12.2 },
      { bx: 74, by: 87 + Math.sin(u * Math.PI * 2 + 3.2) * 7.6, sh: 3.5 },
      { bx: 82, by: 108 + Math.sin(u * Math.PI * 2 + 4.8) * 6.0, sh: 6.8 },
    ];
    for (let i = 0; i < orbs.length; i++) drawBulb(orbs[i].bx, orbs[i].by, orbs[i].sh, 3 + i);

    // crisp vertical glass specular reflection streak & gliding light band
    for (let y = 28; y <= 121; y++) {
      if (Math.abs(y - sheenY) < 12) {
        setPx(63, y, 1, 8); setPx(64, y, 1, 8); setPx(65, y, 1, 8);
      } else if (y % 4 < 2) {
        setPx(63, y, 1, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return galileothermometer_mono;
},
function(){
const springscale_mono = (() => {
  // ばねばかり 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let pull = 0;
    if (u < 0.4) pull = Math.sin((u / 0.4) * Math.PI * 0.5) * 11.2;
    else if (u < 0.65) pull = 11.2 + Math.sin((u - 0.4) * Math.PI * 16) * 2.0;
    else pull = Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 11.2;
    const dy = Math.round(pull);
    ink.fill(0); part.fill(0);

    // silver top suspension ring (part 1)
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const rx = Math.round(78 + Math.cos(ang) * 8.2);
      const ry = Math.round(22 + Math.sin(ang) * 6.9);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (Math.hypot(ox, oy) <= 1.2) setPx(rx + ox, ry + oy, bd(rx + ox, ry + oy, Math.cos(ang) < 0 ? 1.5 : 8.5), 1);
        }
      }
    }

    // sky-blue slender vertical tubular scale body (part 2)
    for (let y = 28; y <= 87; y++) {
      for (let x = 61; x <= 95; x++) {
        if ((x === 61 || x === 95) && (y === 28 || y === 87)) continue;
        let dens = 4.2;
        if (x <= 66) dens = 1.0;
        else if (x === 67 || x === 68) dens = 0;
        else if (x >= 88) dens = 8.5;
        if (y <= 31 || y >= 84) dens = y === 28 || y === 84 ? 1.5 : 6.5; // silver end caps
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    // vertical viewing slot inside body exposing coiled silver spring & pointer
    const pointerY = 54 + dy;
    for (let y = 35; y <= 80; y++) {
      for (let x = 71; x <= 85; x++) setPx(x, y, bd(x, y, 15.0), 3);
      if (y % 6 === 0) {
        setPx(66, y, 1, 2); setPx(67, y, 1, 2);
        setPx(89, y, 1, 2); setPx(90, y, 1, 2);
      }
    }
    // coiled silver spring zig-zag stretching dynamically
    const coils = 5;
    for (let i = 0; i <= 50; i++) {
      const k = i / 50;
      const sy = Math.round(35 + k * Math.max(9, pointerY - 35));
      const sx = Math.round(78 + Math.sin(k * coils * Math.PI * 2) * 4.8);
      setPx(sx, sy, 1, 3);
      setPx(sx + 1, sy, 1, 3);
    }
    // horizontal pointer bar sliding down with tension
    for (let y = pointerY - 1; y <= pointerY + 1; y++) {
      for (let x = 69; x <= 87; x++) setPx(x, y, y === pointerY ? 1 : 2, 4);
    }

    // extending bottom steel rod & curved silver hook (part 5)
    for (let y = 88; y <= 95 + dy; y++) {
      for (let x = 76; x <= 80; x++) setPx(x, y, bd(x, y, x < 78 ? 1.5 : 8.0), 5);
    }
    const hy = 95 + dy;
    for (let a = -0.3; a <= 3.7; a += 0.2) {
      const hx = Math.round(78 + Math.cos(a) * 3.8);
      const hpy = Math.round(hy + 4 + Math.sin(a) * 3.8);
      setPx(hx, hpy, 1, 5);
      setPx(hx + 1, hpy, 2, 5);
    }

    // round gleaming golden weight suspended from bottom hook (part 6)
    const wy = 115 + dy;
    for (let y = wy - 16; y <= wy - 13; y++) {
      for (let x = 74; x <= 82; x++) setPx(x, y, bd(x, y, y === wy - 16 ? 0.5 : 5.5), 6);
    }
    for (let dyw = -13; dyw <= 13; dyw++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx / 14.8, dyw / 12.6);
        if (d > 1.0) continue;
        let dens = 4.6 + (dx / 14.8) * 3.8 + (dyw / 12.6) * 2.8;
        if (dx < -4 && dyw < -2) dens = 0.8;
        if (dx >= -7 && dx <= -5 && dyw >= -7 && dyw <= -5) dens = 0;
        else if (dx > 6 || dyw > 6) dens = 10.5;
        setPx(78 + dx, wy + dyw, bd(78 + dx, wy + dyw, dens), 6);
      }
    }

    flush();
    return canvas;
  };
})();
return springscale_mono;
},
function(){
const cellmitosis_mono = (() => {
  // 細胞分裂 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const split = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sep = split * 29.2;
    const cellR = 45.5 - split * 14.0;
    const cellR2 = cellR * cellR;
    const nucSep = split * 30.3;
    const nucR = 17.8 - split * 4.5;
    const nucR2 = nucR * nucR;
    const thresh = split < 0.08 ? 1.85 : 1.0 + (1 - split) * 0.85;
    const nthresh = split < 0.1 ? 1.9 : 1.0 + (1 - split) * 0.9;
    ink.fill(0); part.fill(0);

    // smooth metaball field for translucent dividing cell membrane (part 1)
    for (let y = 21; y <= 135; y++) {
      const dy = y - 78, dy2 = dy * dy;
      for (let x = 13; x <= 143; x++) {
        const dxL = x - (78 - sep), dxR = x - (78 + sep);
        const dL2 = dxL * dxL + dy2;
        const dR2 = dxR * dxR + dy2;
        const field = cellR2 / (dL2 + 18) + cellR2 / (dR2 + 18);
        if (field < thresh) continue;

        let dens = 2.4;
        if (field < thresh * 1.24) dens = 6.2;
        else if (field > thresh * 1.7 && y < 74) dens = 0.8;
        // crisp specular membrane highlight crescent on top-left curve of each lobe
        const dL = Math.sqrt(dL2), dR = Math.sqrt(dR2);
        if (y < 69 && ((dxL < -6 && dL < cellR * 0.82 && dL > cellR * 0.45) ||
                       (dxR < -6 && dR < cellR * 0.82 && dR > cellR * 0.45))) {
          dens = 0;
        }
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // tiny organelle specks gently migrating with cytoplasm
    const dots = [[-22,-17],[-17,19],[22,-15],[19,17],[-11,24],[13,-24]];
    for (const [dx, dy] of dots) {
      const ox = Math.round(78 + dx + Math.sign(dx) * split * 19.5);
      const oy = Math.round(78 + dy * (1 - split * 0.25));
      for (let ry = -1; ry <= 1; ry++) {
        for (let rx = -1; rx <= 1; rx++) {
          if (Math.abs(rx) + Math.abs(ry) <= 1 && ink[(oy + ry) * S + (ox + rx)]) {
            setPx(ox + rx, oy + ry, 2, 1);
          }
        }
      }
    }

    // smooth dividing dark purple nucleus metaball field inside cell (part 2)
    for (let y = 43; y <= 113; y++) {
      const dy = y - 78, dy2 = dy * dy;
      for (let x = 30; x <= 126; x++) {
        const dxL = x - (78 - nucSep), dxR = x - (78 + nucSep);
        const dL2 = dxL * dxL + dy2;
        const dR2 = dxR * dxR + dy2;
        const nf = nucR2 / (dL2 + 4.5) + nucR2 / (dR2 + 4.5);
        if (nf < nthresh) continue;
        let dens = 11.4;
        if (nf < nthresh * 1.35) dens = 15.2;
        else if (dL2 < nucR2 * 0.30 || dR2 < nucR2 * 0.30) dens = 6.2;
        if ((dL2 < 21 && dxL <= 0 && dy <= 0) || (dR2 < 21 && dxR <= 0 && dy <= 0)) {
          dens = 0;
        }
        setPx(x, y, bd(x, y, dens), 2);
      }
    }

    flush();
    return canvas;
  };
})();
return cellmitosis_mono;
}
]);
