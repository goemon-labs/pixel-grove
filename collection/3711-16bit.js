window.pixelBatch("3711-16bit",[
function(){
const mandolin_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 18, 28],     // 1 outline
    [94, 42, 22],     // 2 brown wood deep
    [148, 72, 34],    // 3 brown wood mid
    [206, 118, 56],   // 4 sunburst amber bright
    [244, 182, 102],  // 5 sunburst center glow
    [66, 22, 20],     // 6 tortoiseshell deep
    [138, 46, 26],    // 7 tortoiseshell mottle
    [208, 106, 48],   // 8 tortoiseshell amber speck
    [42, 26, 24],     // 9 fretboard dark
    [216, 194, 152],  // 10 ivory binding / bridge
    [186, 196, 218],  // 11 silver string / peg
    [255, 255, 246],  // 12 white sheen / sparkle
    [242, 204, 108],  // 13 gold tailpiece
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36, cy = 36;
    const ang = -Math.PI / 4;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheenPos = -30 + (t / N) * 44;

    function drawL(u, v, c) {
      setPx(Math.round(cx + u * ca - v * sa), Math.round(cy + u * sa + v * ca), c);
    }

    // Round teardrop bowl-back mandolin body (u in -28..2)
    for (const off of [3, 0]) {
      const side = off > 0;
      for (let u = -29; u <= 3; u += 0.5) {
        for (let v = -16; v <= 16; v += 0.5) {
          // Teardrop width narrows toward neck (u->3)
          const k = Math.max(0, Math.min(1, (u + 29) / 32));
          const radV = 15.0 * Math.sin(Math.pow(k, 0.72) * Math.PI * 0.92 + 0.14);
          if (Math.abs(v) <= radV && u >= -28.5 && u <= 2.5) {
            let c = 3;
            if (side) c = 2;
            else {
              const dr = Math.abs(v) / Math.max(1, radV);
              const dc = Math.hypot((u + 15.5) / 10, v / 10);
              if (dr > 0.87) c = 10; // ivory binding trim!
              else if (dc < 0.42) c = 5;
              else if (dc < 0.75) c = 4;
              else if (v > 6 || u < -24) c = 2;
              else c = 3;
              // Glossy diagonal white sheen sliding across rounded belly!
              if (!side && dr <= 0.87 && Math.abs((u - v * 0.55) - sheenPos) < 1.8) {
                c = 12;
              }
            }
            drawL(u, v + off, c);
          }
        }
      }
    }

    // Tortoiseshell pickguard resting on lower side of soundboard
    for (let u = -21; u <= -2; u += 0.5) {
      for (let v = 2; v <= 10.5; v += 0.5) {
        const d = ((u + 12) * (u + 12)) / 88 + ((v - 6) * (v - 6)) / 20;
        if (d <= 1) {
          const speck = ((Math.round(u * 2) * 7 + Math.round(v * 2) * 13) & 7);
          drawL(u, v, speck === 0 ? 8 : speck < 3 ? 7 : 6);
        }
      }
    }

    // Oval dark soundhole with ivory rosette
    for (let du = -4.5; du <= 4.5; du += 0.5) {
      for (let dv = -6; dv <= 6; dv += 0.5) {
        const d = Math.hypot(du / 3.4, dv / 4.8);
        if (d <= 0.72) drawL(-7.5 + du, dv, 1);
        else if (d <= 1.0) drawL(-7.5 + du, dv, 10);
      }
    }

    // Gold tailpiece + ivory bridge
    for (let u = -27.5; u <= -23; u += 0.5) for (let v = -3.8; v <= 3.8; v += 0.5) drawL(u, v, 13);
    drawL(-25, -1, 12);
    for (let v = -5.5; v <= 5.5; v += 0.5) drawL(-17.5, v, 9);
    for (let v = -4.5; v <= 4.5; v += 0.5) drawL(-17.5, v, 10);

    // Narrow dark ebony neck & frets
    for (let u = 0; u <= 23; u += 0.5) {
      const hw = 3.0 - (u / 23) * 0.4;
      for (let v = -hw - 0.6; v <= hw + 0.6; v += 0.5) {
        drawL(u, v, Math.abs(v) > hw ? 10 : 9);
      }
      if (Math.abs(u % 3.5) < 0.3 && u > 1 && u < 22) {
        for (let v = -hw + 0.2; v <= hw - 0.2; v += 0.5) drawL(u, v, 11);
      }
    }

    // Ornate headstock + 8 tuning pegs (4 each side!)
    for (let u = 23; u <= 32; u += 0.5) {
      const hw = u > 30 ? 2.5 : 3.5;
      for (let v = -hw; v <= hw; v += 0.5) {
        drawL(u, v, v < -1.5 ? 4 : v > 1.5 ? 2 : 3);
      }
    }
    for (let i = 0; i < 4; i++) {
      const pu = 24.4 + i * 2.0;
      drawL(pu, -4.4, 11); drawL(pu, -5.2, 12);
      drawL(pu, 4.4, 11); drawL(pu, 5.2, 12);
    }

    // 4 paired courses (8 fine strings) shimmering over the soundhole!
    for (let s = 0; s < 4; s++) {
      const bv = -1.95 + s * 1.3;
      const amp = Math.sin((t / N) * Math.PI * 10 + s * 1.7) * 0.65;
      for (let u = -24; u <= 23.5; u += 1.0) {
        const env = (u > -18 && u < 2) ? Math.sin(((u + 18) / 20) * Math.PI) : 0;
        const sparkle = env > 0.5 && ((t + s * 3) % 6 < 2);
        drawL(u, bv + amp * env, sparkle ? 12 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return mandolin_16bit;
},
function(){
const sitar_16bit = (() => {
  const S = 74;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 18, 28],     // 1 outline
    [98, 46, 22],     // 2 gourd deep
    [164, 86, 36],    // 3 gourd mid
    [216, 134, 58],   // 4 gourd bright
    [248, 198, 116],  // 5 gourd hi
    [238, 224, 192],  // 6 ivory inlay
    [206, 162, 54],   // 7 gold inlay mid
    [255, 232, 128],  // 8 gold glint travelling
    [255, 255, 248],  // 9 pure white spark
    [76, 36, 24],     // 10 dark wood trim
    [186, 196, 218],  // 11 silver string
    [146, 98, 48],    // 12 wooden peg
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 37, cy = 37;
    const ang = -Math.PI / 4;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function drawL(u, v, c) {
      setPx(Math.round(cx + u * ca - v * sa), Math.round(cy + u * sa + v * ca), c);
    }

    // Large rounded gourd resonator tumba at lower-left (u=-17, v=0)
    for (const off of [2, 0]) {
      const side = off > 0;
      for (let du = -14; du <= 14; du += 0.5) {
        for (let dv = -14; dv <= 14; dv += 0.5) {
          const d = Math.hypot(du / 13.5, dv / 13.0);
          if (d <= 1.0) {
            let c = 3;
            if (side || dv > 6 || du < -8) c = 2;
            else if (dv < -4 && du > -7) c = 4;
            if (!side && dv < -7 && du > -5 && du < 5) c = 5;
            // Ornate concentric ivory/gold inlay ring around gourd face
            if (!side && d >= 0.72 && d <= 0.84) {
              const theta = Math.atan2(dv, du);
              const wavePos = ((t / N) * Math.PI * 2) - Math.PI;
              const diff = Math.abs(Math.atan2(Math.sin(theta - wavePos), Math.cos(theta - wavePos)));
              c = diff < 0.48 ? 9 : diff < 1.0 ? 8 : (Math.round((theta + 4) * 5) % 2 === 0 ? 6 : 7);
            }
            // Inner decorative rosette around bridge
            if (!side && d >= 0.34 && d <= 0.42 && ((Math.round(du + dv)) & 1) === 0) c = 6;
            drawL(-17 + du, dv + off, c);
          }
        }
      }
    }

    // Small decorative upper gourd collar near top of neck
    for (let du = -4; du <= 4; du += 0.5) {
      for (let dv = -4.5; dv <= 4.5; dv += 0.5) {
        if (Math.hypot(du / 4, dv / 4.5) <= 1.0) {
          drawL(26 + du, dv + 4.5, dv < 2 ? 4 : 2);
        }
      }
    }

    // Long slender ornate neck dandi (u from -5 to +31)
    for (let u = -5; u <= 31; u += 0.5) {
      const hw = 3.2 - ((u + 5) / 36) * 0.4;
      for (let v = -hw; v <= hw; v += 0.5) {
        let c = v < -1.5 ? 4 : v > 1.5 ? 2 : 3;
        // Ivory edge binding along neck
        if (Math.abs(v) > hw - 0.65) c = 6;
        // Raised curved brass frets
        if (Math.abs((u + 4) % 3) < 0.35 && u > -3 && u < 29) c = 7;
        drawL(u, v, c);
      }
    }
    // Ornate carved lotus-like ivory finial at neck tip
    for (let u = 30.5; u <= 34.5; u += 0.5) {
      const hw = 2.8 - (u - 30.5) * 0.55;
      for (let v = -hw; v <= hw; v += 0.5) drawL(u, v, u > 33 ? 9 : 6);
    }

    // Many distinctive sitar tuning pegs (large lateral pegs + small sympathetic pegs)
    const bigPegs = [18, 22.5, 26.5, 29.5];
    for (let i = 0; i < bigPegs.length; i++) {
      const pu = bigPegs[i];
      const side = i % 2 === 0 ? -1 : 1;
      for (let v = 2.8; v <= 7.8; v += 0.5) drawL(pu, side * v, 12);
      drawL(pu, side * 8.2, 6);
      drawL(pu - 0.6, side * 8.2, 6);
      drawL(pu + 0.6, side * 8.2, 7);
    }
    // Small row of taraf pegs along bottom side
    for (let i = 0; i < 6; i++) {
      const pu = -1 + i * 2.8;
      drawL(pu, 3.8, 12);
      drawL(pu, 4.9, 6);
    }

    // Jawari ivory bridge
    for (let v = -3.8; v <= 3.8; v += 0.5) drawL(-19, v, 6);
    drawL(-19, -2, 9);

    // Shimmering long silver main strings
    for (let s = 0; s < 3; s++) {
      const bv = -1.3 + s * 1.3;
      const amp = Math.sin((t / N) * Math.PI * 10 + s * 1.9) * 0.65;
      for (let u = -19; u <= 29; u += 1.0) {
        const env = (u > -18 && u < 28) ? Math.sin(((u + 18) / 46) * Math.PI) : 0;
        drawL(u, bv + amp * env, (Math.abs(amp) > 0.45 && s === 1) ? 9 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return sitar_16bit;
},
function(){
const balalaika_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 18, 28],     // 1 outline
    [146, 94, 46],    // 2 pale wood deep
    [206, 152, 86],   // 3 pale wood mid
    [238, 198, 128],  // 4 pale wood bright
    [255, 232, 174],  // 5 wood highlight
    [66, 36, 26],     // 6 pickguard / soundhole deep
    [114, 66, 40],    // 7 dark wood strip
    [214, 222, 238],  // 8 silver string / peg
    [255, 255, 248],  // 9 pure white glint
    [194, 54, 48],    // 10 red folk trim accent
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36, cy = 37;
    const ang = -Math.PI / 4;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function drawL(u, v, c) {
      setPx(Math.round(cx + u * ca - v * sa), Math.round(cy + u * sa + v * ca), c);
    }

    // Iconic large equilateral triangular wooden body of the balalaika!
    // Base edge at u=-27 (v in -18..18), apex pointing up-right at u=4
    for (const off of [3, 0]) {
      const side = off > 0;
      for (let u = -27; u <= 4; u += 0.5) {
        const k = (u + 27) / 31; // 0 at base, 1 at apex
        const halfV = Math.max(2.0, (1 - k) * 18.0);
        // Slightly round the three corners
        if (u < -25 && Math.abs(halfV) > 16.5) continue;
        for (let v = -halfV; v <= halfV; v += 0.5) {
          let c = 3;
          if (side) c = 2;
          else {
            const onEdge = Math.abs(v) > halfV - 1.3 || u < -25.4;
            if (onEdge) c = 7;
            else if (u < -19 && Math.abs(v) < halfV - 1.3) c = 6; // dark lower apron/guard
            else if (((Math.round(v + 30)) % 5) === 0 && v < 8) c = 4; // subtle wood grain
            else if (v < -3) c = 4;
            if (!side && v < -8 && u > -18 && u < -9 && !onEdge) c = 5;
          }
          drawL(u, v + off, c);
        }
      }
    }

    // Small round soundhole near center of triangle with red folk ring
    for (let du = -4; du <= 4; du += 0.5) {
      for (let dv = -4; dv <= 4; dv += 0.5) {
        const d = Math.hypot(du, dv);
        if (d <= 2.3) drawL(-10 + du, dv, 1);
        else if (d <= 3.3) drawL(-10 + du, dv, 10);
      }
    }
    // Bridge bar
    for (let v = -3.8; v <= 3.8; v += 0.5) drawL(-18, v, 5);
    drawL(-18, 0, 9);

    // Thin slender neck (u from 2 to 25)
    for (let u = 2; u <= 25; u += 0.5) {
      for (let v = -2.0; v <= 2.0; v += 0.5) {
        drawL(u, v, v > 0.6 ? 6 : 7);
      }
      if (Math.abs((u - 2) % 3.5) < 0.3 && u < 24) {
        for (let v = -1.7; v <= 1.7; v += 0.5) drawL(u, v, 8);
      }
    }

    // Characteristic triangular flared headstock + 3 tuning pegs
    for (let u = 25; u <= 32.5; u += 0.5) {
      const hw = 2.0 + ((u - 25) / 7.5) * 2.0;
      for (let v = -hw; v <= hw; v += 0.5) {
        drawL(u, v, v < -1 ? 4 : v > 1.5 ? 2 : 3);
      }
    }
    for (const [pu, pv] of [[27.5, -4.6], [30.5, -5.0], [29.0, 4.9]]) {
      drawL(pu, pv, 8);
      drawL(pu, pv + Math.sign(pv), 9);
    }

    // 3 plucked vibrating strings over the small round soundhole!
    for (let s = 0; s < 3; s++) {
      const bv = -1.1 + s * 1.1;
      const pluck = (t >= s * 6 && t < s * 6 + 6);
      const local = (t - s * 6 + N) % N;
      const amp = pluck ? Math.sin(local * 2.4) * (1 - local / 7) * 1.45 : 0;
      for (let u = -18; u <= 25.5; u += 1.0) {
        const env = (u > -17 && u < 24) ? Math.sin(((u + 17) / 41) * Math.PI) : 0;
        drawL(u, bv + amp * env, pluck && local < 3 ? 9 : 8);
      }
    }

    flush();
    return canvas;
  };
})();
return balalaika_16bit;
},
function(){
const lute_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 20, 28],     // 1 outline
    [102, 54, 26],    // 2 lute wood deep
    [164, 96, 44],    // 3 lute wood mid
    [214, 146, 76],   // 4 lute wood bright
    [248, 202, 126],  // 5 lute wood hi
    [74, 38, 26],     // 6 soundhole shadow
    [216, 178, 108],  // 7 rosewood rosette carve
    [255, 240, 172],  // 8 soft rosette light glow
    [214, 220, 236],  // 9 string silver
    [255, 255, 248],  // 10 pure white glint
    [136, 90, 48],    // 11 wooden peg
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36, cy = 37;
    const ang = -0.68;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function drawL(u, v, c) {
      setPx(Math.round(cx + u * ca - v * sa), Math.round(cy + u * sa + v * ca), c);
    }

    // Round pear-shaped bowl lute body (u from -28 to 4)
    for (const off of [4, 0]) {
      const side = off > 0;
      for (let u = -28; u <= 4; u += 0.5) {
        const k = (u + 28) / 32; // 0 bottom, 1 neck joint
        const maxV = 15.2 * Math.sin(Math.pow(k, 0.72) * Math.PI * 0.9 + 0.16);
        for (let v = -maxV; v <= maxV; v += 0.5) {
          let c = 3;
          if (side) {
            // Striped lute bowl ribs along rounded back!
            c = ((Math.round((v + 20) * 0.65)) % 2 === 0) ? 2 : 3;
          } else {
            const dr = Math.abs(v) / Math.max(1, maxV);
            if (dr > 0.88) c = v < 0 ? 4 : 2;
            else if (v < -4 && u > -24) c = 4;
            else if (v > 6 || u < -23) c = 2;
            if (!side && v < -7 && u > -20 && u < -8) c = 5;
          }
          drawL(u, v + off, c);
        }
      }
    }

    // Ornate carved rosette soundhole with softly breathing warm golden glow!
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);
    for (let du = -5.5; du <= 5.5; du += 0.5) {
      for (let dv = -5.5; dv <= 5.5; dv += 0.5) {
        const d = Math.hypot(du, dv);
        if (d <= 4.3) {
          // Pierced lattice rosette pattern
          const lace = ((Math.round(du + 6) + Math.round(dv + 6)) % 2 === 0) &&
                       (Math.abs(du) < 3.4 || Math.abs(dv) < 3.4);
          if (d > 3.2) drawL(-8 + du, dv, pulse > 0.6 ? 8 : 7);
          else drawL(-8 + du, dv, lace ? (pulse > 0.75 ? 10 : 7) : 6);
        }
      }
    }

    // Wooden bridge bar
    for (let v = -5.2; v <= 5.2; v += 0.5) drawL(-19, v, 6);
    for (let v = -4.2; v <= 4.2; v += 0.5) drawL(-19, v, 7);

    // Wide flat medieval neck + tied gut frets
    for (let u = 2; u <= 22; u += 0.5) {
      const hw = 3.6 - ((u - 2) / 20) * 0.4;
      for (let v = -hw; v <= hw; v += 0.5) {
        drawL(u, v, Math.abs(v) > hw - 0.7 ? 2 : v > 0.8 ? 6 : 3);
      }
      if (Math.abs((u - 2) % 3.2) < 0.3 && u > 3 && u < 21) {
        for (let v = -hw; v <= hw; v += 0.5) drawL(u, v, 7);
      }
    }

    // Iconic backward-angled lute pegbox! (bends sharply downward/back at u=22)
    for (let step = 0; step <= 11; step += 0.5) {
      const pu = 22 + step * 0.75;
      const pv = step * 0.92;
      const hw = 2.6 - step * 0.08;
      for (let w = -hw; w <= hw; w += 0.5) {
        drawL(pu + w * 0.7, pv - w * 0.7, w < -1 ? 4 : w > 1 ? 2 : 3);
      }
    }
    // Lateral tuning pegs sticking out of angled pegbox
    for (let i = 0; i < 4; i++) {
      const pu = 23.8 + i * 2.0;
      const pv = 2.2 + i * 2.4;
      drawL(pu + 2.2, pv - 1.5, 11);
      drawL(pu + 3.0, pv - 2.0, 5);
      drawL(pu - 2.2, pv + 1.5, 11);
      drawL(pu - 3.0, pv + 2.0, 5);
    }

    // Gently waving paired lute strings
    for (let s = 0; s < 4; s++) {
      const bv = -1.9 + s * 1.25;
      const amp = Math.sin((t / N) * Math.PI * 2 - s * 0.9) * 0.75;
      for (let u = -19; u <= 22; u += 1.0) {
        const env = (u > -18 && u < 21) ? Math.sin(((u + 18) / 39) * Math.PI) : 0;
        drawL(u, bv + amp * env, s === 1 && Math.abs(amp) > 0.5 ? 10 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return lute_16bit;
},
function(){
const erhu_16bit = (() => {
  const S = 74;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 30],     // 1 outline
    [40, 30, 38],     // 2 ebony wood deep
    [72, 54, 62],     // 3 ebony wood mid
    [114, 92, 102],   // 4 ebony wood hi
    [144, 118, 86],   // 5 snakeskin dark scale
    [214, 188, 146],  // 6 snakeskin light scale
    [244, 224, 184],  // 7 snakeskin cream hi
    [146, 86, 42],    // 8 bamboo bow deep
    [206, 138, 70],   // 9 bamboo bow mid
    [244, 198, 124],  // 10 bamboo bow hi
    [216, 222, 236],  // 11 white horsehair shade
    [255, 255, 250],  // 12 white horsehair bright
    [194, 52, 56],    // 13 red silk qianjin tassel tie
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function line(x0, y0, x1, y1, c) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      setPx(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Gentle sway of resonator base responding to bow movement
    const bowShift = Math.round(Math.sin((t / N) * Math.PI * 2) * 8);
    const bodyTilt = Math.round(Math.sin((t / N) * Math.PI * 2) * 0.9);
    const sx = 24 + bodyTilt;

    // Small ebony pedestal base under hexagonal soundbox
    rect(sx - 6, 62, 13, 3, 2);
    rect(sx - 5, 61, 11, 2, 3);

    // Slender long dark ebony neck standing upright (x=sx-1..sx+2, y=7..58)
    rect(sx - 1, 8, 4, 52, 2);
    rect(sx - 1, 8, 2, 51, 3);
    rect(sx - 1, 9, 1, 49, 4);
    // Decorative curved finial tip at top
    rect(sx - 2, 7, 5, 3, 3);
    setPx(sx - 2, 6, 4);
    setPx(sx - 1, 6, 12);

    // Two long ebony tuning pegs protruding left from upper neck!
    for (const py of [13, 20]) {
      rect(sx - 12, py, 12, 3, 2);
      rect(sx - 12, py, 11, 1, 4);
      rect(sx - 14, py - 1, 3, 5, 3);
      setPx(sx - 14, py - 1, 4);
    }

    // Crimson silk qianjin binding loop around upper-mid neck
    rect(sx - 2, 31, 6, 2, 13);
    setPx(sx - 1, 31, 12);

    // Hexagonal snakeskin resonator box! (centered around sx, y=54)
    // Back cylindrical shell depth extending slightly right
    for (let dy = -9; dy <= 9; dy++) {
      const hw = dy === -9 || dy === 9 ? 5 : Math.abs(dy) > 4 ? 10 - (Math.abs(dy) - 4) * 1.1 : 10;
      for (let dx = Math.round(-hw); dx <= Math.round(hw + 4); dx++) {
        setPx(sx + dx, 54 + dy, dx > hw - 1 ? 2 : 3);
      }
    }
    // Front hexagonal snakeskin face with diamond scale pattern!
    for (let dy = -8; dy <= 8; dy++) {
      const hw = Math.abs(dy) > 4 ? 9 - (Math.abs(dy) - 4) * 1.05 : 9;
      for (let dx = Math.round(-hw); dx <= Math.round(hw); dx++) {
        let c = 6;
        if (Math.abs(dx) >= hw - 1.5 || Math.abs(dy) >= 7) c = 2; // ebony hex rim
        else {
          // Diamond snakeskin pattern!
          const pat = (Math.abs(dx + dy) % 4 === 0) || (Math.abs(dx - dy) % 4 === 0);
          if (pat) c = 5;
          else if (dx < -2 && dy < -1) c = 7;
        }
        setPx(sx + dx, 54 + dy, c);
      }
    }
    // Tiny wood bridge at center of snakeskin
    rect(sx - 1, 53, 3, 3, 4);

    // Two taut vertical silver strings running down to bridge
    for (let y = 14; y <= 54; y++) {
      setPx(sx + 2, y, 11);
      setPx(sx + 4, y, 12);
    }

    // White horsehair bow extending rightward, sliding smoothly left-right across the strings!
    const bx0 = 18 + bowShift;
    const bx1 = 55 + bowShift;
    // Slight curved bamboo bow stick above white hair
    for (let x = bx0; x <= bx1; x++) {
      const k = (x - bx0) / Math.max(1, bx1 - bx0);
      const arch = Math.round(Math.sin(k * Math.PI) * 3.5);
      setPx(x, 42 - arch, 9);
      setPx(x, 41 - arch, 10);
      setPx(x, 43 - arch, 8);
    }
    // White horsehair ribbon
    line(bx0, 44, bx1, 44, 11);
    line(bx0, 43, bx1, 43, 12);
    // Frog grip at right end
    rect(bx1 - 3, 41, 4, 4, 2);
    setPx(bx1 - 2, 42, 13);
    // Tip tie at left end
    rect(bx0 - 1, 42, 2, 3, 8);

    flush();
    return canvas;
  };
})();
return erhu_16bit;
},
function(){
const oboe_16bit = (() => {
  const S = 72;
  const N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 32],     // 1 outline
    [26, 26, 40],     // 2 grenadilla black deep
    [48, 50, 72],     // 3 black wood mid
    [82, 86, 118],    // 4 black wood sheen
    [136, 148, 178],  // 5 silver key shade
    [206, 218, 238],  // 6 silver key mid
    [255, 255, 255],  // 7 pure white glint / spark
    [176, 122, 68],   // 8 cane double reed
    [232, 188, 116],  // 9 reed highlight
    [186, 46, 52],    // 10 red cork wrap band
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Diagonal oboe pointing up-right: bell at lower-left (u=-30), double reed tip at upper-right (u=+34)
    const cx = 36, cy = 36;
    const ang = -Math.PI / 4;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheenU = -28 + (t / N) * 58;

    function drawL(u, v, c) {
      setPx(Math.round(cx + u * ca - v * sa), Math.round(cy + u * sa + v * ca), c);
    }

    // Flared lower bell + slender black woodwind body!
    for (let u = -30; u <= 27; u += 0.5) {
      let hw = 3.6 - ((u + 30) / 57) * 1.1;
      if (u < -20) {
        const k = (-20 - u) / 10;
        hw = 3.5 + k * k * 4.2;
      }
      for (let v = -hw; v <= hw; v += 0.5) {
        let c = 3;
        if (v > hw - 1.4) c = 2;
        else if (v < -hw + 1.5) c = 4;
        // Travelling sharp white sheen gliding down black tube
        if (v < -hw + 2.2 && Math.abs(u - sheenU) < 3.0) c = 7;
        // Silver tenon rings at joints!
        if (Math.abs(u + 20) < 0.8 || Math.abs(u + 2) < 0.8 || Math.abs(u - 24) < 0.8) {
          c = v < -0.5 ? 7 : v > 1.2 ? 5 : 6;
        }
        drawL(u, v, c);
      }
    }
    // Dark open bell rim cavity at u=-30
    for (let v = -5.5; v <= 5.5; v += 0.5) {
      drawL(-29.5, v, Math.abs(v) > 4.0 ? 6 : 1);
    }

    // Red wrap & delicate silver staple + double cane reed at upper-right tip (u=27..35)
    for (let u = 27; u <= 30; u += 0.5) {
      for (let v = -1.6; v <= 1.6; v += 0.5) drawL(u, v, u < 28.5 ? 10 : 6);
    }
    for (let u = 30; u <= 34.5; u += 0.5) {
      const hw = 1.6 + (u - 30) * 0.25;
      for (let v = -hw; v <= hw; v += 0.5) drawL(u, v, v < 0 ? 9 : 8);
    }

    // Slender silver rod rail running along side of oboe
    for (let u = -19; u <= 22; u += 0.5) {
      drawL(u, -4.1, 5);
    }

    // 7 delicate silver keys opening and closing smoothly in sequence top-to-bottom!
    const activeKey = Math.floor((t / N) * 7);
    for (let i = 0; i < 7; i++) {
      const ku = 18 - i * 5.8;
      const open = i === activeKey || (i === (activeKey + 6) % 7 && (t % 4 < 2));
      const vShift = open ? -1.4 : 0;
      for (let du = -1.8; du <= 1.8; du += 0.5) {
        for (let dv = -1.6; dv <= 1.6; dv += 0.5) {
          if (du * du + dv * dv <= 3.0) {
            drawL(ku + du, -1.6 + dv + vShift, open ? 7 : dv > 0.5 ? 5 : 6);
          }
        }
      }
      // Side spatula key cluster near bottom
      if (i >= 4) {
        drawL(ku, 3.8, 6);
        drawL(ku + 1.0, 4.2, i === activeKey ? 7 : 5);
      }
    }

    flush();
    return canvas;
  };
})();
return oboe_16bit;
},
function(){
const bassoon_16bit = (() => {
  const S = 74;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 18, 28],     // 1 outline
    [94, 30, 26],     // 2 reddish wood deep
    [154, 54, 38],    // 3 reddish wood mid
    [206, 92, 56],    // 4 reddish wood bright
    [244, 152, 102],  // 5 wood highlight
    [126, 138, 166],  // 6 silver key / bocal shade
    [206, 218, 238],  // 7 silver mid
    [255, 255, 252],  // 8 ivory rim / white glint
    [232, 198, 134],  // 9 cane reed
    [202, 238, 255],  // 10 soft tone puff blue-white
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Tall slightly angled twin reddish-brown wooden bassoon tubes (left taller bell tube, right wing tube)
    // U-shaped silver boot cap at bottom (y=58..66)
    for (let dy = -3; dy <= 7; dy++) {
      for (let dx = -7; dx <= 8; dx++) {
        if (dy > 2 && Math.hypot(dx / 7.5, (dy - 2) / 5) > 1.0) continue;
        let c = 7;
        if (dx > 4 || dy > 4) c = 6;
        else if (dx < -3 && dy < 3) c = 8;
        setPx(33 + dx, 59 + dy, c);
      }
    }

    // Left taller bell joint tube (x=27..33, y=12..59)
    for (let y = 12; y <= 59; y++) {
      const lean = Math.round((y - 36) * -0.06);
      const xL = 26 + lean, xR = 33 + lean;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (x >= xR - 1) c = 2;
        else if (x <= xL + 1) c = 4;
        if (x === xL + 1 && y < 52) c = 5;
        setPx(x, y, c);
      }
      // Silver barrel bands
      if (y === 24 || y === 42) rect(xL, y, 8, 2, 7);
    }
    // Iconic ivory bell ring cap at top of bassoon!
    rect(24, 9, 10, 4, 8);
    rect(25, 11, 8, 2, 7);
    rect(26, 9, 6, 1, 1);

    // Right shorter wing tube paired tightly alongside left tube (x=34..41, y=22..59)
    for (let y = 22; y <= 59; y++) {
      const lean = Math.round((y - 36) * -0.06);
      const xL = 34 + lean, xR = 41 + lean;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (x >= xR - 1) c = 2;
        else if (x <= xL + 1) c = 4;
        setPx(x, y, c);
      }
      if (y === 34 || y === 48) rect(xL, y, 8, 2, 7);
    }

    // Curved silver S-shaped bocal mouthpiece curving up & rightward from wing tube!
    for (let i = 0; i <= 22; i++) {
      const p = i / 22;
      const bx = Math.round(38 + p * 17);
      const by = Math.round(22 - Math.sin(p * Math.PI * 0.85) * 9 - p * 3);
      setPx(bx, by, 7);
      setPx(bx, by + 1, 6);
      setPx(bx, by - 1, 8);
    }
    // Tiny cane double reed at bocal tip
    rect(55, 17, 4, 3, 9);
    setPx(56, 17, 8);

    // Delicate silver keys animating cleanly in sequence along both tubes
    const active = Math.floor((t / N) * 6);
    const keyYs = [27, 32, 37, 42, 47, 52];
    for (let i = 0; i < 6; i++) {
      const ky = keyYs[i];
      const moved = i === active;
      const kx = (i % 2 === 0 ? 32 : 39) + (moved ? 1 : 0);
      rect(kx, ky, 3, 3, moved ? 8 : 7);
      setPx(kx + 2, ky + 2, 6);
    }
    // Vertical silver linkage rods
    rect(33, 25, 1, 30, 6);
    rect(41, 28, 1, 26, 6);

    // Soft pale sound particles drifting gently upward from top ivory bell rim!
    for (let p = 0; p < 3; p++) {
      const prog = ((t / N) + p * 0.33) % 1;
      const px = Math.round(28 + Math.sin(prog * Math.PI * 2 + p) * 4);
      const py = Math.round(8 - prog * 5);
      const pc = prog < 0.5 ? 8 : 10;
      setGlow(px, py, pc);
      if (prog < 0.65) setGlow(px + 1, py, pc);
    }

    flush();
    return canvas;
  };
})();
return bassoon_16bit;
},
function(){
const piccolo_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 32],     // 1 outline
    [26, 26, 40],     // 2 ebony deep
    [48, 52, 74],     // 3 ebony mid
    [82, 88, 120],    // 4 ebony sheen
    [136, 148, 176],  // 5 silver shade
    [206, 218, 240],  // 6 silver bright
    [255, 255, 255],  // 7 crisp white specular
    [206, 236, 255],  // 8 sharp glint tint
  ];

  const grid = new Uint8Array(S * S);
  const glow = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function setGlow(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    glow[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setPx(x + i, y + j, c);
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = glow[i] && !grid[i] ? glow[i] : out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    glow.fill(0);

    // Horizontal chunky ebony piccolo centered vertically (x=6..65, y=30..44)
    const sheenX = 8 + Math.round((t / N) * 56);

    // Silver headjoint end cap on left!
    rect(6, 31, 4, 12, 6);
    rect(6, 31, 4, 2, 7);
    rect(6, 40, 4, 3, 5);
    setPx(5, 34, 6); setPx(5, 35, 7); setPx(5, 36, 6); setPx(5, 37, 5); setPx(5, 38, 5); setPx(5, 39, 5);

    // Main horizontal ebony body cylinder (x=10..64, slightly tapered to right!)
    for (let x = 10; x <= 64; x++) {
      const taper = x > 36 ? Math.floor((x - 36) / 14) : 0;
      const y0 = 31 + taper;
      const y1 = 42 - (taper > 0 ? 1 : 0);
      for (let y = y0; y <= y1; y++) {
        let c = 3;
        if (y === y0) c = 4;
        else if (y === y0 + 1) c = 4;
        else if (y >= y1 - 2) c = 2;
        // Sharp traveling white specular gleam gliding down upper tube edge!
        if (y <= y0 + 2 && Math.abs(x - sheenX) < 3) c = 7;
        else if (y <= y0 + 2 && Math.abs(x - sheenX) < 6) c = 8;
        setPx(x, y, c);
      }
    }

    // Embouchure lip hole on left headjoint
    rect(16, 31, 7, 3, 1);
    rect(17, 30, 5, 1, 4);
    setPx(17, 30, 7);

    // Silver middle tenon ring joint & right tail rim ring!
    rect(28, 30, 3, 13, 6);
    rect(28, 30, 3, 2, 7);
    rect(28, 40, 3, 3, 5);
    rect(62, 32, 3, 10, 6);
    rect(62, 32, 3, 2, 7);
    rect(62, 40, 3, 2, 5);
    rect(65, 34, 1, 6, 5);

    // Silver rod bar across top of key mechanism
    rect(31, 29, 30, 2, 5);
    rect(31, 29, 29, 1, 6);

    // 7 round silver keys popping lightly up and down sequentially like twinkling sparks!
    const active = Math.floor((t / N) * 7);
    for (let i = 0; i < 7; i++) {
      const kx = 33 + i * 4;
      const isUp = (i === active || i === (active + 3) % 7);
      const ky = 35 - (isUp ? 2 : 0);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) {
            setPx(kx + dx, ky + dy, isUp ? 7 : dy > 0 ? 5 : 6);
          }
        }
      }
      // Subtle stem post linking key to rod
      setPx(kx, 31, 6);
      setPx(kx, 32, 5);
    }

    // Sharp sparkling star glint sliding just along upper rim of piccolo!
    if (sheenX > 12 && sheenX < 62) {
      setGlow(sheenX, 27, 8);
      setGlow(sheenX, 28, 7);
      setGlow(sheenX - 1, 28, 8);
      setGlow(sheenX + 1, 28, 8);
    }

    flush();
    return canvas;
  };
})();
return piccolo_16bit;
},
function(){
const bagpipes_16bit = (() => {
  const S = 72;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 30],     // 1 outline
    [136, 22, 34],    // 2 tartan red deep
    [206, 44, 52],    // 3 tartan red mid
    [244, 92, 88],    // 4 tartan red bright
    [20, 74, 48],     // 5 tartan green deep
    [40, 126, 76],    // 6 tartan green mid
    [232, 198, 72],   // 7 gold tartan line / ferrule
    [255, 236, 144],  // 8 gold highlight
    [28, 28, 42],     // 9 black drone pipe deep
    [56, 58, 82],     // 10 black drone pipe mid
    [98, 104, 136],   // 11 pipe highlight
    [255, 255, 248],  // 12 white spark glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Breathing inflation pulse of tartan air bag!
    const puff = Math.sin((t / N) * Math.PI * 2); // -1..+1
    const inflateX = puff * 2.2;
    const inflateY = puff * 2.6;

    // Three tall black drone pipes rising upward from bag (left bass drone taller, two tenor drones)
    const drones = [
      { bx: 24, by: 36, tx: 14, ty: 8, w: 3.0 },
      { bx: 31, by: 34, tx: 29, ty: 12, w: 2.5 },
      { bx: 38, by: 35, tx: 46, ty: 14, w: 2.5 },
    ];
    for (const d of drones) {
      for (let s = 0; s <= 1; s += 0.02) {
        const px = d.bx + (d.tx - d.bx) * s;
        const py = d.by + (d.ty - d.by) * s;
        const hw = d.w + (s > 0.85 ? 1.0 : 0);
        for (let wx = -hw; wx <= hw; wx += 0.5) {
          let c = wx < -hw * 0.3 ? 11 : wx > hw * 0.35 ? 9 : 10;
          if (Math.abs(s - 0.12) < 0.04 || Math.abs(s - 0.52) < 0.04 || Math.abs(s - 0.88) < 0.04) {
            c = wx < 0 ? 8 : 7; // gold ferrules!
          }
          setPx(Math.round(px + wx), Math.round(py), c);
        }
      }
      // Small ivory ring on drone tip
      setPx(d.tx - 1, d.ty, 12);
      setPx(d.tx, d.ty, 8);
    }

    // Horizontal red silk connecting cord between drone pipes!
    for (let x = 16; x <= 44; x++) {
      const cyCord = 21 + Math.round(Math.sin(((x - 16) / 28) * Math.PI) * 3);
      setPx(x, cyCord, 3);
      setPx(x, cyCord + 1, 2);
    }

    // Hanging melody chanter pipe going down-right from bag
    for (let s = 0; s <= 1; s += 0.03) {
      const px = 49 + s * 13;
      const py = 46 + s * 13;
      const hw = 2.0 + s * 1.1;
      for (let w = -hw; w <= hw; w += 0.5) {
        setPx(Math.round(px + w * 0.7), Math.round(py - w * 0.7), w < -0.5 ? 11 : w > 0.8 ? 9 : 10);
      }
    }
    setPx(50, 46, 8);
    setPx(61, 59, 7);

    // Blowpipe rising on right side
    for (let s = 0; s <= 1; s += 0.04) {
      const px = 50 + s * 11;
      const py = 40 - s * 10;
      setPx(Math.round(px), Math.round(py), 10);
      setPx(Math.round(px), Math.round(py - 1), 11);
      setPx(Math.round(px), Math.round(py + 1), 9);
    }
    setPx(61, 30, 8);

    // Red-and-green tartan plaid air bag inflating and deflating smoothly!
    const bagCx = 36, bagCy = 46;
    const rx = 18.0 + inflateX;
    const ry = 12.2 + inflateY;
    for (let y = -16; y <= 16; y++) {
      for (let x = -22; x <= 22; x++) {
        // Organic teardrop tartan bag shape (narrower slightly toward right nose)
        const sx = x / (rx + (x > 0 ? 1.5 : 0));
        const sy = y / (ry + (x < -4 ? 1.2 : 0) - (x > 6 ? x * 0.25 : 0));
        const d = sx * sx + sy * sy;
        if (d <= 1.0) {
          // Authentic Scottish red/green/gold tartan plaid pattern!
          const gx = ((x + 32) % 8);
          const gy = ((y + 32) % 8);
          const isGreenX = gx < 3;
          const isGreenY = gy < 3;
          const isGold = gx === 5 || gy === 5;
          let c = 3;
          if (isGold) c = (y > 4 || d > 0.72) ? 7 : 8;
          else if (isGreenX && isGreenY) c = 5;
          else if (isGreenX || isGreenY) c = 6;
          else c = 3;
          // Volumetric shading overlay!
          if (y > 5 || d > 0.80 && y > 0) {
            if (c === 3) c = 2;
            else if (c === 6) c = 5;
            else if (c === 8) c = 7;
          } else if (y < -4 && x < 4) {
            if (c === 3) c = 4;
          }
          setPx(bagCx + x, bagCy + y, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return bagpipes_16bit;
},
function(){
const sousaphone_16bit = (() => {
  const S = 74;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 20, 28],     // 1 outline
    [136, 76, 18],    // 2 brass deep shadow
    [194, 126, 28],   // 3 brass mid shadow
    [236, 178, 44],   // 4 brass rich gold
    [255, 224, 96],   // 5 brass bright gold
    [255, 250, 196],  // 6 brass specular white-gold
    [255, 255, 255],  // 7 pure white glint
    [82, 42, 16],     // 8 deep bell throat shade
    [194, 204, 226],  // 9 silver valve buttons
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const sway = Math.round(Math.sin((t / N) * Math.PI * 2) * 1.1);
    const glintAng = (t / N) * Math.PI * 2;

    // Thick coiled circular marching brass hoop wrapping lower body (cx=38, cy=45)
    const loopCx = 37, loopCy = 44;
    for (let y = 24; y <= 65; y++) {
      for (let x = 14; x <= 61; x++) {
        const d = Math.hypot((x - loopCx) / 18.5, (y - loopCy) / 16.5);
        // Taper pipe thickness from thick outer bell side to narrower inner coil
        const inner = 0.50;
        const outer = 1.0 + (x < 34 ? 0.08 : -0.02);
        if (d >= inner && d <= outer) {
          const mid = (inner + outer) * 0.5;
          const tubeNorm = (d - mid) / ((outer - inner) * 0.5); // -1..+1 across tube width
          let c = 4;
          if (tubeNorm > 0.55 || y > 56) c = 2;
          else if (tubeNorm < -0.45 && y < 48) c = 5;
          else if (tubeNorm < -0.1 && x < 28) c = 5;
          if (tubeNorm > 0.25 && tubeNorm <= 0.55) c = 3;
          if (Math.abs(tubeNorm + 0.5) < 0.22 && x < 25) c = 6;
          setPx(x, y, c);
        }
      }
    }

    // Center valve cluster & curved leadpipe inside lower hoop
    for (let y = 44; y <= 55; y++) {
      for (let x = 35; x <= 46; x++) {
        if ((x - 35) % 4 === 3) continue;
        let c = y < 47 ? 5 : y > 52 ? 2 : 4;
        setPx(x, y, c);
      }
    }
    // 3 silver valve caps
    for (const vx of [36, 40, 44]) {
      setPx(vx, 42, 9); setPx(vx + 1, 42, 7);
      setPx(vx, 43, 3); setPx(vx + 1, 43, 9);
    }
    // Mouthpiece leadpipe curving out to right
    for (let i = 0; i <= 14; i++) {
      const mx = Math.round(46 + i * 0.9);
      const my = Math.round(49 - Math.sin(i * 0.22) * 3);
      setPx(mx, my, 5);
      setPx(mx, my + 1, 3);
    }
    setPx(59, 46, 9); setPx(60, 46, 7);

    // Huge iconic forward-facing golden sousaphone bell soaring above the hoop!
    const bellCx = 36 + sway;
    const bellCy = 23;
    const rx = 18.0, ry = 16.0;
    // Outer thick bell rim collar
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const a = Math.atan2(dy, dx);
          let c = 4;
          if (d > 0.85) {
            c = (dy < -2 && dx < 6) ? 6 : (dy > 5 || dx > 7) ? 2 : 5;
          } else if (d < 0.28) {
            c = 8; // deep dark throat hole!
          } else if (d < 0.45) {
            c = 2;
          } else {
            // Smooth concentric gold flare shading
            c = (dx < 0 && dy < 2) ? 5 : (dx > 5 || dy > 5) ? 3 : 4;
            // Circulating glossy white sheen spinning gracefully inside huge gold bell!
            const diff = Math.abs(Math.atan2(Math.sin(a - glintAng), Math.cos(a - glintAng)));
            if (diff < 0.32 && d > 0.48 && d < 0.84) c = 6;
            if (diff < 0.14 && d > 0.56 && d < 0.80) c = 7;
            // Opposite faint warm sheen
            const diff2 = Math.abs(Math.atan2(Math.sin(a - glintAng - Math.PI), Math.cos(a - glintAng - Math.PI)));
            if (diff2 < 0.22 && d > 0.55 && d < 0.82) c = 5;
          }
          setPx(bellCx + dx, bellCy + dy, c);
        }
      }
    }
    // Crisp specular star glint dot on rim
    setPx(bellCx - 11, bellCy - 11, 7);
    setPx(bellCx - 10, bellCy - 11, 6);

    flush();
    return canvas;
  };
})();
return sousaphone_16bit;
}
]);
