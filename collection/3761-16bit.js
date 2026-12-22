window.pixelBatch("3761-16bit",[
function(){
const facialroller_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white glint
    [222, 232, 246],   // 3: silver hi
    [176, 190, 212],   // 4: silver mid
    [126, 140, 166],   // 5: silver shade
    [84, 96, 122],     // 6: silver deep
    [32, 38, 56],      // 7: solar panel dark
    [52, 64, 90],      // 8: solar panel mid
    [102, 128, 168],   // 9: solar panel sheen
    [198, 220, 248],   // 10: solar white glide
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawTube(x0, y0, x1, y1, r0, r1) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      const r = r0 + (r1 - r0) * k;
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          let c = 4;
          if (dx + dy < -r * 0.45) c = 2;
          else if (dx + dy < 0) c = 3;
          else if (dx + dy > r * 0.7) c = 6;
          else if (dx + dy > r * 0.25) c = 5;
          setPx(Math.round(cx + dx), Math.round(cy + dy), c);
        }
      }
    }
  }

  function drawFacetBall(cx, cy, rad, spin) {
    const ir = Math.ceil(rad) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const nx = dx / rad, ny = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + spin;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const fLon = Math.floor((lon / Math.PI) * 3.5);
        const fLat = Math.floor((lat / Math.PI) * 3.5);
        const checker = (fLon + fLat) & 1;
        // light from top-left
        const lum = -nx * 0.55 - ny * 0.65 + nz * 0.55 + (checker ? 0.16 : -0.14);
        let c = 4;
        if (lum > 0.78) c = 2;
        else if (lum > 0.42) c = 3;
        else if (lum < 0.0) c = 6;
        else if (lum < 0.22) c = 5;
        // crisp diamond facet seam lines
        const uFrac = Math.abs((((lon / Math.PI) * 3.5) % 1 + 1) % 1 - 0.5);
        const vFrac = Math.abs((((lat / Math.PI) * 3.5) % 1 + 1) % 1 - 0.5);
        if (uFrac > 0.45 || vFrac > 0.45) c = lum > 0.5 ? 3 : 6;
        setPx(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    setPx(Math.round(cx - rad * 0.35), Math.round(cy - rad * 0.38), 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    grid.fill(0);

    // angled silver ergonomic handle
    drawTube(16, 59, 34, 38, 4.4, 5.2);
    // curved end knob
    drawTube(14, 61, 16, 59, 3.2, 4.4);
    // Y-fork branching arms toward two roller balls
    drawTube(34, 38, 30, 22, 3.5, 2.2);
    drawTube(34, 38, 48, 28, 3.5, 2.2);

    // small black solar panel inset on handle with gliding white reflection band
    const sheenPos = ((u * 2) % 1) * 18 - 4;
    for (let i = 0; i <= 14; i++) {
      const k = i / 14;
      const cx = 20 + k * 11;
      const cy = 54 - k * 13;
      for (let w = -2; w <= 2; w++) {
        const px = Math.round(cx + w * 0.75);
        const py = Math.round(cy + w * 0.65);
        const dist = Math.abs(i - sheenPos);
        let c = (i % 5 === 0) ? 8 : 7;
        if (dist < 1.2) c = 10;
        else if (dist < 2.5) c = 9;
        setPx(px, py, c);
      }
    }

    // twin faceted polyhedral silver roller balls
    drawFacetBall(28, 19, 9.2, spin);
    drawFacetBall(50, 26, 9.2, -spin + 0.6);

    flush();
    return canvas;
  };
})();
return facialroller_16bit;
},
function(){
const massagegun_16bit = (() => {
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 52],      // 2: matte black deep
    [52, 58, 78],      // 3: black mid
    [82, 92, 118],     // 4: black hi
    [122, 134, 162],   // 5: metallic trim
    [192, 204, 224],   // 6: piston silver
    [98, 108, 128],    // 7: cushion gray deep
    [138, 148, 168],   // 8: cushion gray mid
    [182, 192, 210],   // 9: cushion gray hi
    [48, 174, 255],    // 10: blue battery led
    [146, 226, 255],   // 11: blue led bright
    [255, 255, 255],   // 12: crisp glint
    [22, 26, 38],      // 13: grip dark groove
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // crisp rapid back-and-forth piston stroke
    const stroke = [2, -2, 3, -1, 2, -2, 3, -2, 1, -2, 3, -1, 2, -2, 3, -2, 2, -1, 3, -2, 2, -2, 3, -1][t];
    const recoil = stroke > 1 ? -1 : 0;
    const pulse = Math.sin((t / N) * Math.PI * 2) > -0.1;
    grid.fill(0);

    // vertical ergonomic black handle grip
    for (let y = 29; y <= 60; y++) {
      const tilt = Math.round((y - 29) * -0.16);
      for (let x = 23 + tilt + recoil; x <= 34 + tilt + recoil; x++) {
        const lx = x - (23 + tilt + recoil);
        let c = 3;
        if (lx <= 2) c = 4;
        else if (lx >= 9) c = 2;
        // rubber grip ridges
        if (y >= 36 && y <= 55 && y % 3 === 0 && lx > 1 && lx < 10) c = 13;
        setPx(x, y, c);
      }
    }
    // handle rounded bottom cap with blue battery ring light
    for (let y = 59; y <= 63; y++) {
      for (let x = 18 + recoil; x <= 29 + recoil; x++) {
        let c = y === 63 ? 2 : 3;
        if (y === 60) c = pulse ? 11 : 10;
        if (y === 61 && x > 19 + recoil && x < 28 + recoil) c = 10;
        setPx(x, y, c);
      }
    }
    // side battery bars on grip
    for (let i = 0; i < 3; i++) {
      setPx(24 + recoil, 36 + i * 3, pulse && i < 2 ? 11 : 10);
      setPx(25 + recoil, 36 + i * 3, 10);
    }

    // upper horizontal matte-black motor barrel (T-shape top)
    for (let y = 16; y <= 31; y++) {
      for (let x = 9 + recoil; x <= 41 + recoil; x++) {
        if ((x === 9 + recoil || x === 41 + recoil) && (y === 16 || y === 31)) continue;
        if ((x === 10 + recoil || x === 40 + recoil) && (y === 16 || y === 31)) continue;
        let c = 3;
        if (y <= 18) c = 4;
        else if (y === 19 && x > 12 + recoil && x < 37 + recoil) c = 5;
        else if (y >= 28) c = 2;
        // silver accent collar ring near nose & rear
        if (x === 38 + recoil || x === 39 + recoil) c = y < 22 ? 6 : 5;
        if (x === 11 + recoil || x === 12 + recoil) c = y < 22 ? 5 : 2;
        // dark cooling vent slots
        if (x >= 16 + recoil && x <= 22 + recoil && y >= 21 && y <= 26 && (y % 2 === 0)) c = 13;
        setPx(x, y, c);
      }
    }

    // subtle vibration motion tick marks near head on peak forward stroke
    if (stroke >= 3) {
      setPx(63, 17, 9); setPx(64, 18, 9);
      setPx(64, 29, 9); setPx(63, 30, 9);
    }

    // reciprocating silver shaft rod
    const rodEnd = 48 + stroke;
    for (let y = 21; y <= 26; y++) {
      for (let x = 41 + recoil; x <= rodEnd; x++) {
        setPx(x, y, y <= 22 ? 12 : (y >= 25 ? 5 : 6));
      }
    }

    // round gray cushion foam ball head vibrating right/left
    const hx = 54 + stroke, hy = 23.5;
    const hr = 8.5;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        let c = 8;
        if (dx < -2 && dy < -2 && d < 6.5) c = 9;
        else if (dx > 3 || dy > 3 || d > 7.2) c = 7;
        setPx(hx + dx, Math.round(hy + dy), c);
      }
    }
    setPx(hx - 3, Math.round(hy - 4), 12);

    flush();
    return canvas;
  };
})();
return massagegun_16bit;
},
function(){
const footmassager_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 22, 38],      // 1: outline
    [30, 44, 78],      // 2: navy shell deep
    [48, 70, 118],     // 3: navy shell mid
    [76, 104, 162],    // 4: navy shell hi
    [116, 146, 202],   // 5: navy specular
    [116, 126, 144],   // 6: gray trim shade
    [164, 174, 194],   // 7: gray trim mid
    [212, 220, 236],   // 8: gray trim hi
    [44, 50, 68],      // 9: liner dark recess
    [78, 88, 116],     // 10: cushion pouch mid
    [122, 134, 166],   // 11: cushion pouch swell hi
    [54, 188, 255],    // 12: blue power led
    [156, 232, 255],   // 13: led bright core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const waveL = Math.sin(u * Math.PI * 2);
    const waveR = Math.sin(u * Math.PI * 2 + Math.PI);
    const ledHi = Math.sin(u * Math.PI * 2 * 2) > 0;
    grid.fill(0);

    // plump rounded navy-blue & gray foot massager dome body
    for (let y = 20; y <= 57; y++) {
      const ny = (y - 40) / 18;
      for (let x = 8; x <= 64; x++) {
        const nx = (x - 36) / 28;
        // rounded dome higher in back/center, flat sturdy base
        if (y < 42) {
          if (Math.hypot(nx, (y - 42) / 22) > 1.0) continue;
        } else {
          if (Math.abs(nx) > 1.0 - Math.max(0, (y - 51) * 0.025)) continue;
        }
        let c = 3;
        if (y <= 25 && Math.abs(nx) < 0.72) c = 4;
        if (y === 22 && Math.abs(nx) < 0.45) c = 5;
        if (y >= 52 || Math.abs(nx) > 0.85) c = 2;
        // gray outer base trim band
        if (y >= 49 && y <= 53) {
          c = Math.abs(nx) < 0.5 ? 8 : (Math.abs(nx) > 0.85 ? 6 : 7);
        }
        // top front gray center bridge strip
        if (y >= 20 && y <= 39 && Math.abs(x - 36) <= 3.5) {
          c = y < 27 ? 8 : (y > 35 ? 6 : 7);
        }
        // side sculpted seam groove
        if (y >= 34 && y <= 49 && (x === 10 || x === 62)) c = 2;
        setPx(x, y, c);
      }
    }

    // subtle rubber pads underneath base
    for (let x = 13; x <= 21; x++) setPx(x, 58, 9);
    for (let x = 51; x <= 59; x++) setPx(x, 58, 9);

    // center bridge blue power light & tiny button dots
    setPx(36, 30, ledHi ? 13 : 12);
    setPx(35, 30, 12); setPx(37, 30, 12);
    setPx(36, 31, 12);
    setPx(36, 34, 6); setPx(36, 37, 6);

    // twin foot insertion bays with kneading bulging inner cushions!
    const bays = [[22, waveL], [50, waveR]];
    for (const [bx, wv] of bays) {
      // gray rounded collar bezel
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const d = Math.hypot(dx / 9.8, dy / 10.6);
          if (d > 1.0) continue;
          const px = bx + dx, py = 40 + dy;
          if (d >= 0.78) {
            setPx(px, py, dy < -2 ? 8 : (dy > 4 ? 6 : 7));
          } else {
            // deep inner fabric bay
            let c = 9;
            // left & right bulging kneading rollers/cushions oscillating inward
            const swellL = 1.6 + wv * 1.4;
            const swellR = 1.6 - wv * 1.4;
            const dL = Math.hypot((dx + 5.2 - swellL * 0.6) / (3.4 + swellL * 0.5), (dy - 1) / 5.4);
            const dR = Math.hypot((dx - 5.2 + swellR * 0.6) / (3.4 + swellR * 0.5), (dy - 1) / 5.4);
            const dBot = Math.hypot(dx / 5.8, (dy - 5.8 + wv * 0.9) / (3.2 + Math.abs(wv) * 0.4));
            if (dL < 1.0) c = dL < 0.55 ? 11 : 10;
            if (dR < 1.0) c = dR < 0.55 ? 11 : 10;
            if (dBot < 1.0) c = dBot < 0.5 ? 11 : 10;
            setPx(px, py, c);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return footmassager_16bit;
},
function(){
const ledbeautymask_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: glossy white hi
    [238, 240, 248],   // 3: pearl mask light
    [202, 208, 224],   // 4: mask mid shade
    [156, 166, 190],   // 5: mask deep shade
    [255, 118, 178],   // 6: pink glow mid
    [255, 192, 222],   // 7: pink glow bright
    [214, 64, 128],    // 8: pink glow deep
    [238, 56, 68],     // 9: red glow mid
    [255, 146, 146],   // 10: red glow bright
    [164, 30, 44],     // 11: red glow deep
    [46, 38, 58],      // 12: inner recessed cavity
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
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
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // first half pink beauty light swell, second half red beauty light swell
    const isRed = u >= 0.5;
    const phase = (u * 2) % 1;
    const intensity = Math.sin(phase * Math.PI); // 0 -> 1 -> 0
    const rimDeep = isRed ? 11 : 8;
    const rimMid = isRed ? 9 : 6;
    const rimBright = isRed ? 10 : 7;
    grid.fill(0);
    fx.fill(0);

    // sculpted white face mask oval with tapered jaw & slight forehead fullness
    for (let y = 9; y <= 63; y++) {
      const ny = (y - 34) / 28;
      if (ny < -0.92 || ny > 1.04) continue;
      // narrower chin, broader cheekbones/forehead
      const widthMod = ny < 0 ? 1.0 : 1.0 - ny * ny * 0.36;
      const halfW = 21.5 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * widthMod;
      if (halfW < 1) continue;
      for (let x = Math.round(36 - halfW); x <= Math.round(36 + halfW); x++) {
        const nx = (x - 36) / halfW;
        // hollow sculpted eye holes
        const dEyeL = Math.hypot((x - 27) / 6.2, (y - 29) / 3.4);
        const dEyeR = Math.hypot((x - 45) / 6.2, (y - 29) / 3.4);
        if (dEyeL < 0.88 || dEyeR < 0.88) continue;
        // hollow subtle mouth slit
        const dMouth = Math.hypot((x - 36) / 6.8, (y - 49) / 2.2);
        if (dMouth < 0.88) continue;

        // glossy futuristic white shading
        let c = 3;
        if (Math.abs(nx) < 0.25 && y > 30 && y < 44) c = 2; // nose bridge hi
        else if (nx < -0.4 && ny < 0.1) c = 2;
        else if (Math.abs(nx) > 0.72 || ny > 0.76) c = 5;
        else if (nx > 0.3 || ny > 0.45) c = 4;
        // forehead glossy curve
        if (y >= 13 && y <= 21 && Math.abs(nx) < 0.55) c = 2;
        // cheek sheen
        if (y >= 34 && y <= 40 && Math.abs(x - 23) <= 3) c = 2;
        if (y >= 34 && y <= 40 && Math.abs(x - 49) <= 3) c = 3;

        // sculpted nose crease
        if ((x === 33 || x === 39) && y >= 31 && y <= 42) c = 4;
        if (y === 44 && Math.abs(x - 36) <= 2) c = 5;

        // inner glowing beauty LED rim along eye holes, mouth, and outer mask inner edge!
        const nearOuterRim = Math.abs(nx) > 0.86 || ny < -0.78 || ny > 0.88;
        const nearEyeRim = (dEyeL >= 0.88 && dEyeL < 1.24) || (dEyeR >= 0.88 && dEyeR < 1.24);
        const nearMouthRim = (dMouth >= 0.88 && dMouth < 1.25);

        if (nearOuterRim || nearEyeRim || nearMouthRim) {
          if (intensity > 0.65) c = rimBright;
          else if (intensity > 0.28) c = rimMid;
          else c = rimDeep;
        }
        setPx(x, y, c);
      }
    }

    // subtle soft beauty light shimmer hugging outer contour (no black outline!)
    if (intensity > 0.25) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const gx = Math.round(36 + Math.cos(a) * (20.8 + intensity * 2.1));
        const gy = Math.round(34 + Math.sin(a) * (27.2 + intensity * 1.4));
        if (gx >= 6 && gx <= 65 && gy >= 6 && gy <= 65) {
          if (intensity > 0.5 || (i & 1) === 0) setFx(gx, gy, intensity > 0.7 ? rimBright : rimMid);
        }
      }
    }

    // sleek side temple strap tabs peeking behind mask edge
    for (let y = 26; y <= 32; y++) {
      setPx(14, y, y < 29 ? 4 : 5);
      setPx(13, y, 5);
      setPx(58, y, y < 29 ? 4 : 5);
      setPx(59, y, 5);
    }

    flush();
    return canvas;
  };
})();
return ledbeautymask_16bit;
},
function(){
const heatedeyemask_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 26, 48],      // 1: outline
    [244, 232, 255],   // 2: lavender hi
    [212, 192, 240],   // 3: lavender mid
    [172, 146, 210],   // 4: lavender shade
    [130, 106, 172],   // 5: lavender deep / strap
    [188, 170, 218],   // 6: stitched edge seam
    [255, 160, 86],    // 7: warm orange glow deep
    [255, 202, 134],   // 8: warm orange glow mid
    [255, 236, 186],   // 9: warm orange glow bright
    [255, 250, 232],   // 10: warm core
    [82, 72, 102],     // 11: power button bezel
    [255, 128, 72],    // 12: button tiny led
  ];

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function setFx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    fx[y * S + x] = c;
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
      const c = fx[i] || out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = (1 - Math.cos(u * Math.PI * 2)) * 0.5; // 0 calm -> 1 warm peak -> 0
    grid.fill(0);
    fx.fill(0);

    // soft curved elastic head strap looping gently behind left/right sides
    for (let x = 11; x <= 61; x++) {
      const k = (x - 36) / 25;
      const archY = Math.round(25 - (1 - k * k) * 9);
      for (let dy = 0; dy <= 2; dy++) {
        setPx(x, archY + dy, dy === 0 ? 4 : 5);
      }
    }

    // plump quilted pale-lavender eye mask with nose-bridge dip
    for (let y = 21; y <= 53; y++) {
      for (let x = 8; x <= 64; x++) {
        const dx = x - 36;
        const nx = dx / 27.5;
        if (Math.abs(nx) > 1.0) continue;
        // top edge smoothly arched, slightly thicker over both eyes
        const top = 26 - Math.cos(nx * 1.45) * 4.5 + Math.cos(nx * 3.14 * 2) * 0.8;
        // bottom edge dips up cleanly at nose bridge (nx ~ 0)
        const noseDip = Math.exp(-nx * nx * 16) * 8.5;
        const bot = 49 - nx * nx * 6.5 - noseDip;
        if (y < top || y > bot) continue;

        const yNorm = (y - top) / Math.max(1, bot - top);
        let c = 3;
        if (yNorm < 0.22 || (nx < -0.35 && yNorm < 0.45)) c = 2;
        else if (yNorm > 0.78 || Math.abs(nx) > 0.85) c = 4;
        if (yNorm > 0.90) c = 5;

        // quilted stitched piping rim
        if (y < top + 1.6 || y > bot - 1.6 || Math.abs(nx) > 0.94) {
          c = ((x + y) % 3 === 0) ? 5 : 6;
        }

        // soft orange warming glow radiating outward from twin eye cushion zones
        const dL = Math.hypot((x - 25) / 10.5, (y - 36.5) / 7.5);
        const dR = Math.hypot((x - 47) / 10.5, (y - 36.5) / 7.5);
        const dEye = Math.min(dL, dR);
        const reach = 0.42 + pulse * 0.65;
        if (dEye < reach) {
          if (dEye < reach * 0.35 && pulse > 0.6) c = 10;
          else if (dEye < reach * 0.6) c = 9;
          else if (dEye < reach * 0.82) c = 8;
          else c = 7;
        }
        setPx(x, y, c);
      }
    }

    // tiny radiating warm shimmer arcs just above/below mask at warm peak (no black outline!)
    if (pulse > 0.3) {
      const rOff = Math.round(pulse * 3);
      for (const cx of [25, 47]) {
        for (let dx = -3; dx <= 3; dx++) {
          const arc = Math.abs(dx) < 2 ? 0 : 1;
          setFx(cx + dx, 18 - rOff + arc, pulse > 0.7 ? 9 : 7);
          setFx(cx + dx, 54 + rOff - arc, pulse > 0.7 ? 8 : 7);
        }
      }
    }

    // small round power button module on right end
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) {
          setPx(57 + dx, 36 + dy, d > 2.1 ? 11 : (dx < 0 && dy < 0 ? 2 : 4));
        }
      }
    }
    setPx(57, 36, pulse > 0.4 ? 12 : 7);

    flush();
    return canvas;
  };
})();
return heatedeyemask_16bit;
},
function(){
const soundconsole_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 48],      // 2: matte black deep
    [48, 54, 70],      // 3: console surface mid
    [72, 82, 104],     // 4: console rim hi
    [18, 22, 32],      // 5: fader track recess
    [176, 190, 212],   // 6: fader silver mid
    [232, 240, 252],   // 7: fader white cap hi
    [236, 62, 74],     // 8: red knob / meter
    [250, 206, 62],    // 9: yellow knob / meter
    [56, 184, 248],    // 10: cyan knob
    [66, 216, 106],    // 11: green knob / meter
    [108, 120, 146],   // 12: bevel edge
    [255, 160, 168],   // 13: red hi
    [182, 255, 196],   // 14: green hi
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawKnob(cx, cy, color) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) {
          setPx(cx + dx, cy + dy, dy > 1 ? 2 : (dx < 0 && dy < 0 ? 7 : color));
        }
      }
    }
    setPx(cx, cy - 1, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // angled tabletop console body (3/4 perspective front thicker lip)
    for (let y = 14; y <= 58; y++) {
      const k = (y - 14) / 44;
      const xL = Math.round(11 - k * 3);
      const xR = Math.round(61 + k * 3);
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 16) c = 4;
        else if (y >= 53) c = 2; // front sloped lip
        else if (x === xL || x === xR) c = 4;
        if (y === 52) c = 12;
        if (y === 35) c = 2; // divider seam separating knobs & faders
        setPx(x, y, c);
      }
    }

    // top row color-coded rotary knobs (5 channels)
    const knobColors = [8, 9, 10, 11, 8];
    for (let ch = 0; ch < 5; ch++) {
      const kx = 16 + ch * 8;
      drawKnob(kx, 21, knobColors[ch]);
      drawKnob(kx, 29, knobColors[(ch + 2) % 5]);
      // tiny channel line divider
      for (let y = 18; y <= 50; y++) setPx(kx + 4, y, 2);
    }

    // right-upper stereo green / yellow / red VU LED level meter dancing lively!
    const lvL = 3 + Math.round((Math.sin(u * Math.PI * 2 * 3) * 0.5 + 0.5) * 5);
    const lvR = 2 + Math.round((Math.sin(u * Math.PI * 2 * 3 + 1.1) * 0.5 + 0.5) * 6);
    for (let i = 0; i < 8; i++) {
      const my = 32 - i * 2;
      const onC = i < 4 ? 11 : (i < 6 ? 9 : 8);
      const hiC = i < 4 ? 14 : (i < 6 ? 9 : 13);
      setPx(55, my, i < lvL ? (i === lvL - 1 ? hiC : onC) : 5);
      setPx(56, my, i < lvL ? onC : 5);
      setPx(59, my, i < lvR ? (i === lvR - 1 ? hiC : onC) : 5);
      setPx(60, my, i < lvR ? onC : 5);
    }

    // bottom row: 6 vertical fader tracks; middle 2 glide smoothly up and down!
    const faderBase = [45, 42, 43, 45, 40, 46];
    for (let i = 0; i < 6; i++) {
      const fx = 14 + i * 8 + (i >= 3 ? 2 : 0);
      for (let y = 38; y <= 50; y++) {
        setPx(fx, y, 5);
        setPx(fx + 1, y, 5);
        if (y % 2 === 0) { setPx(fx - 2, y, 12); setPx(fx + 3, y, 12); }
      }
      let fy = faderBase[i];
      if (i === 2) fy = Math.round(44 + Math.sin(u * Math.PI * 2) * 4.5);
      if (i === 3) fy = Math.round(44 - Math.sin(u * Math.PI * 2 + 0.6) * 4.5);
      // silver/white fader slider cap
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 3; dx++) {
          let c = dy === -1 ? 7 : (dy === 1 ? 4 : 6);
          if (dy === 0 && (i === 2 || i === 3)) c = 7;
          setPx(fx + dx, fy + dy, c);
        }
      }
      // crisp center dark grip stripe on cap
      setPx(fx - 1, fy, 2); setPx(fx + 2, fy, 2);
    }

    flush();
    return canvas;
  };
})();
return soundconsole_16bit;
},
function(){
const micboomarm_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 48],      // 2: black arm deep
    [54, 62, 80],      // 3: black arm mid
    [88, 98, 122],     // 4: arm hi / metal
    [142, 156, 182],   // 5: silver screw / joint
    [208, 218, 236],   // 6: bright silver hi
    [24, 28, 38],      // 7: pop mesh dark
    [46, 54, 70],      // 8: pop mesh dot
    [242, 52, 60],     // 9: red rec led on
    [136, 28, 36],     // 10: red rec led dim
    [255, 166, 162],   // 11: red led bright core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawBar(x0, y0, x1, y1, w, c1, c2) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (Math.hypot(dx, dy) <= w + 0.1) {
            setPx(Math.round(cx + dx), Math.round(cy + dy), (dx + dy < 0) ? c2 : c1);
          }
        }
      }
    }
  }

  function drawJoint(cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) setPx(Math.round(cx + dx), Math.round(cy + dy), d < 1.3 ? 6 : (dx + dy < 0 ? 4 : 2));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bounce = Math.sin(u * Math.PI * 2) * 1.6;
    const ledOn = Math.sin(u * Math.PI * 2 * 2) > -0.15;
    grid.fill(0);

    // desk clamp mounting base bottom-left
    for (let y = 51; y <= 62; y++) {
      for (let x = 10; x <= 20; x++) {
        let c = y < 53 ? 4 : (y > 59 ? 2 : 3);
        if (y >= 54 && y <= 58 && x >= 10 && x <= 14) c = 5; // clamp knob bar
        setPx(x, y, c);
      }
    }

    // twin scissor lower boom struts rising from clamp to elbow joint
    const ex = 27, ey = 14 + bounce * 0.4;
    drawBar(14, 51, ex - 2, ey, 1.3, 2, 3);
    drawBar(18, 51, ex + 2, ey + 3, 1.3, 2, 4);
    drawJoint(16, 51, 2.8);
    drawJoint(ex, ey + 1, 3.0);

    // upper boom arm angling right to mic tip
    const tx = 44, ty = 21 + bounce;
    drawBar(ex, ey + 1, tx, ty, 1.9, 2, 3);
    drawJoint(tx, ty, 2.6);

    // suspended shock-mount ring & studio condenser mic hanging vertically
    const mx = tx, my = ty + 14;
    // mic mount vertical stem
    drawBar(tx, ty + 2, mx, my - 8, 1.1, 3, 5);
    // sleek black condenser mic body with crisp silver highlight rail
    for (let y = Math.round(my - 9); y <= Math.round(my + 11); y++) {
      for (let x = mx - 4; x <= mx + 4; x++) {
        let c = 3;
        if (x <= mx - 2) c = 5;
        else if (x === mx - 1) c = 4;
        else if (x >= mx + 2) c = 2;
        if (y >= my + 4) {
          c = ((x + y) & 1) === 0 ? 6 : 4;
          if (x > mx + 2) c = 2;
        }
        setPx(x, y, c);
      }
    }
    // shock-mount outer silver cage ring
    for (let dx = -7; dx <= 7; dx++) {
      setPx(mx + dx, Math.round(my - 2), dx < 0 ? 6 : 5);
      setPx(mx + dx, Math.round(my + 2), dx < 0 ? 4 : 2);
    }
    for (let dy = -3; dy <= 3; dy++) {
      setPx(mx - 7, Math.round(my + dy), 5);
      setPx(mx + 7, Math.round(my + dy), 3);
    }
    // small pulsing red recording led on mic front
    setPx(mx + 1, Math.round(my - 4), ledOn ? 11 : 10);
    setPx(mx + 2, Math.round(my - 4), ledOn ? 9 : 10);
    setPx(mx + 1, Math.round(my - 3), ledOn ? 9 : 10);

    // flexible gooseneck stem connecting arm to offset round pop guard filter
    const px = 58, py = 46 + bounce * 1.1;
    drawBar(tx - 6, ty - 1, tx - 4, py + 11, 0.9, 2, 3);
    drawBar(tx - 4, py + 11, px - 5, py + 5, 0.9, 2, 3);

    // round black mesh pop guard filter cleanly separated beside mic!
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.4) continue;
        const gx = Math.round(px + dx), gy = Math.round(py + dy);
        if (d >= 6.8) {
          setPx(gx, gy, dx + dy < -2 ? 5 : 2);
        } else {
          setPx(gx, gy, ((dx + dy) & 1) === 0 ? 8 : 7);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return micboomarm_16bit;
},
function(){
const shotgunmic_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 20, 32],      // 1: outline
    [32, 36, 50],      // 2: mount black deep
    [56, 62, 82],      // 3: mount black mid
    [94, 104, 128],    // 4: metal barrel hi
    [144, 156, 178],   // 5: silver ring / shoe
    [94, 102, 118],    // 6: fur dark shadow
    [134, 144, 160],   // 7: fur mid gray
    [178, 186, 202],   // 8: fur light gray
    [220, 226, 238],   // 9: fur silky sheen
    [56, 224, 108],    // 10: green status led
    [172, 255, 192],   // 11: green led core
    [24, 88, 46],      // 12: green led dim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = t % 18 < 11;
    const sheenX = 28 + ((u * 34) % 34);
    grid.fill(0);

    // black shock-absorption mount cold-shoe base underneath
    for (let y = 51; y <= 55; y++) {
      for (let x = 23; x <= 41; x++) {
        setPx(x, y, y === 51 ? 4 : (y === 55 ? 2 : 3));
      }
    }
    // tension locking thumbscrew wheel
    for (let y = 47; y <= 50; y++) {
      for (let x = 28; x <= 36; x++) setPx(x, y, (x % 2 === 0) ? 4 : 2);
    }
    // lyre suspension curved arms rising to wrap the mic barrel
    for (const ax of [24, 38]) {
      for (let y = 29; y <= 46; y++) {
        const curve = Math.round(Math.sin((y - 29) / 17 * Math.PI) * 3.5);
        setPx(ax + curve, y, 2); setPx(ax + curve + 1, y, 3);
        setPx(ax - curve + 3, y, 2); setPx(ax - curve + 4, y, 3);
      }
      // vertical rubber cradle ring wrapping barrel
      for (let y = 25; y <= 36; y++) {
        setPx(ax + 1, y, 3); setPx(ax + 2, y, 2);
      }
    }

    // rear dark cylindrical metal microphone body (left side)
    for (let y = 27; y <= 35; y++) {
      for (let x = 9; x <= 26; x++) {
        let c = 3;
        if (y <= 28) c = 4;
        else if (y >= 33) c = 2;
        if (x === 9 || x === 12) c = 5;
        setPx(x, y, c);
      }
    }
    // blinking green operation lamp on rear barrel
    setPx(17, 30, ledOn ? 11 : 12);
    setPx(18, 30, ledOn ? 10 : 12);
    setPx(17, 31, ledOn ? 10 : 12);
    setPx(18, 31, ledOn ? 10 : 12);

    // black collar ring between rear body and wind muff
    for (let y = 25; y <= 37; y++) {
      setPx(24, y, 2); setPx(25, y, 4); setPx(26, y, 2);
    }

    // fluffy gray wind-muff (deadcat) stretching right with subtly swaying tufts
    for (let x = 25; x <= 63; x++) {
      const k = (x - 25) / 38;
      // rounded plush front tip
      const cap = k > 0.8 ? Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.8) / 0.2, 2))) : 1.0;
      const baseR = 9.5 * cap;
      const waveT = Math.sin(u * Math.PI * 2 + x * 0.65) * 0.9;
      const waveB = Math.sin(u * Math.PI * 2 + x * 0.72 + 1.5) * 0.9;
      const tuftTop = ((x * 7) % 5 < 2 ? 1.8 : 0) + waveT;
      const tuftBot = ((x * 11) % 5 < 2 ? 1.8 : 0) + waveB;
      const yTop = Math.round(31 - baseR - tuftTop);
      const yBot = Math.round(31 + baseR + tuftBot);
      for (let y = yTop; y <= yBot; y++) {
        const ny = (y - 31) / Math.max(1, baseR + 1);
        const hash = ((x * 13 + y * 7) % 9);
        let c = 7;
        if (ny < -0.35 || (hash < 2 && ny < 0.2)) c = 8;
        if (ny > 0.45 || (hash > 6 && ny > 0)) c = 6;
        // drifting silky fur highlight sheen band
        if (Math.abs(x - sheenX) < 3.5 && ny < 0.1 && ny > -0.8) c = 9;
        // soft tuft tips shading
        if (y === yTop && hash % 2 === 0) c = 8;
        if (y === yBot && hash % 2 === 0) c = 6;
        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return shotgunmic_16bit;
},
function(){
const lavaliermic_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 30],      // 1: outline
    [30, 34, 48],      // 2: matte black deep
    [52, 58, 76],      // 3: body mid
    [82, 92, 118],     // 4: body hi
    [122, 134, 160],   // 5: silver clip / ring
    [206, 218, 238],   // 6: crisp silver hi
    [255, 255, 255],   // 7: white glint sparkle
    [48, 164, 255],    // 8: blue link led
    [156, 228, 255],   // 9: blue led bright
    [26, 56, 102],     // 10: led dim
    [34, 46, 68],      // 11: screen dark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 12) < 6;
    const glint = Math.max(0, Math.sin(u * Math.PI * 2 * 2));
    grid.fill(0);

    // short vertical stub antenna on transmitter
    for (let y = 8; y <= 24; y++) {
      const w = y < 10 ? 1 : 2;
      for (let x = 18; x <= 18 + w; x++) setPx(x, y, x === 18 ? 4 : 2);
    }

    // smooth thin connecting curved cord looping cleanly between transmitter jack & lapel mic
    for (let i = 0; i <= 72; i++) {
      const k = i / 72;
      // quadratic bezier-like smooth arch down to y=60 and up to bottom of mic clip!
      const p0x = 27, p0y = 23;
      const p1x = 42, p1y = 69;
      const p2x = 54, p2y = 44;
      const ik = 1 - k;
      const px = ik * ik * p0x + 2 * ik * k * p1x + k * k * p2x;
      const py = ik * ik * p0y + 2 * ik * k * p1y + k * k * p2y;
      setPx(Math.round(px), Math.round(py), 2);
      setPx(Math.round(px), Math.round(py) + 1, 3);
    }

    // square wireless transmitter pack on left (3/4 rounded matte black)
    for (let y = 23; y <= 55; y++) {
      for (let x = 11; x <= 33; x++) {
        const dx = Math.max(0, 14 - x, x - 30);
        const dy = Math.max(0, 26 - y, y - 52);
        if (Math.hypot(dx, dy) > 3.5) continue;
        let c = 3;
        if (y <= 25 || x <= 13) c = 4;
        else if (y >= 52 || x >= 31) c = 2;
        setPx(x, y, c);
      }
    }
    // subtle metallic belt clip tab peeking on left side
    for (let y = 31; y <= 46; y++) { setPx(9, y, 5); setPx(10, y, 6); }
    // recessed tiny oled status display
    for (let y = 31; y <= 38; y++) {
      for (let x = 15; x <= 29; x++) {
        setPx(x, y, (y === 34 && x > 17 && x < 27 && ((x + (t >> 2)) % 3 !== 0)) ? 8 : 11);
      }
    }
    // blinking blue wireless communication lamp
    setPx(26, 26, ledOn ? 9 : 10);
    setPx(27, 26, ledOn ? 8 : 10);
    setPx(26, 27, ledOn ? 8 : 10);
    setPx(27, 27, ledOn ? 8 : 10);
    // power button dot lower front
    setPx(22, 46, 4); setPx(23, 46, 5);

    // clip-on lavalier microphone on right side with clear spring alligator clip silhouette
    for (let y = 37; y <= 46; y++) {
      setPx(48, y, 5); setPx(49, y, 6);
      setPx(59, y, 4); setPx(60, y, 5);
    }
    for (let x = 48; x <= 60; x++) { setPx(x, 40, 6); setPx(x, 41, 5); }
    for (let y = 33; y <= 39; y++) { setPx(53, y, 4); setPx(54, y, 2); setPx(55, y, 3); }
    // small round black lavalier mic head capsule with fine silver ring
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        let c = 2;
        if (d >= 4.7) c = (dx + dy < -1) ? 6 : 5;
        else if (((dx + dy) & 1) === 0 && d < 3.6) c = 4;
        else if (d < 4.5) c = 3;
        setPx(54 + dx, 27 + dy, c);
      }
    }

    // subtle sparkling star glint along mic head rim
    if (glint > 0.25) {
      setPx(49, 23, 7);
      if (glint > 0.65) {
        setPx(48, 23, 9); setPx(50, 23, 9);
        setPx(49, 22, 9); setPx(49, 24, 9);
      }
    }

    flush();
    return canvas;
  };
})();
return lavaliermic_16bit;
},
function(){
const fieldrecorder_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 30],      // 1: outline
    [32, 36, 48],      // 2: matte black deep
    [52, 58, 76],      // 3: body mid
    [82, 92, 118],     // 4: body hi
    [118, 130, 156],   // 5: silver deep
    [176, 190, 214],   // 6: silver mid
    [228, 236, 250],   // 7: silver hi
    [26, 62, 108],     // 8: lcd blue dark
    [62, 174, 248],    // 9: lcd bar bright
    [166, 230, 255],   // 10: lcd bar peak
    [238, 48, 56],     // 11: red rec led / button
    [136, 26, 34],     // 12: red dim
    [255, 166, 162],   // 13: red hi
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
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
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawMicCapsule(side) {
    // crossed V-shape silver wire mesh mic capsule angled up-outward
    for (let i = 0; i <= 15; i++) {
      const k = i / 15;
      const cx = 36 + side * (5 + k * 14.5);
      const cy = 24 - k * 13.5;
      const r = i < 4 ? 3.2 : 4.1;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          let c = 6;
          if (i < 4) {
            // dark collar base
            c = dx + dy < 0 ? 4 : 2;
          } else {
            // silver wire mesh crisscross pattern
            const mesh = ((px + py) & 1) === 0;
            if (d > r - 0.9) c = (dy < -1 || dx * side < 0) ? 7 : 5;
            else c = mesh ? (dy < 0 ? 7 : 6) : 5;
          }
          setPx(px, py, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recBlink = (t % 12) < 7;
    grid.fill(0);

    // twin V-crossed silver mesh capsule microphones on top
    drawMicCapsule(-1);
    drawMicCapsule(1);

    // silver base bridge between capsules
    for (let y = 21; y <= 24; y++) {
      for (let x = 25; x <= 47; x++) setPx(x, y, y === 21 ? 7 : (y === 24 ? 2 : 5));
    }

    // compact matte-black handheld recorder body
    for (let y = 24; y <= 63; y++) {
      for (let x = 21; x <= 51; x++) {
        const dx = Math.max(0, 25 - x, x - 47);
        const dy = Math.max(0, 28 - y, y - 59);
        if (Math.hypot(dx, dy) > 4.2) continue;
        let c = 3;
        if (x <= 23 || y <= 26) c = 4;
        else if (x >= 48 || y >= 60) c = 2;
        // subtle grip bevel notch on sides
        if (y >= 44 && y <= 55 && (x === 21 || x === 51)) c = 2;
        setPx(x, y, c);
      }
    }

    // small glowing blue LCD screen displaying dancing stereo level bars
    for (let y = 28; y <= 40; y++) {
      for (let x = 25; x <= 47; x++) {
        setPx(x, y, (y === 28 || x === 25) ? 2 : 8);
      }
    }
    const barL = 3 + Math.round((Math.sin(u * Math.PI * 2 * 3) * 0.5 + 0.5) * 14);
    const barR = 4 + Math.round((Math.sin(u * Math.PI * 2 * 3 + 1.4) * 0.5 + 0.5) * 13);
    for (let i = 0; i < 18; i++) {
      const bx = 27 + i;
      if (i % 2 === 0) {
        if (i < barL) {
          setPx(bx, 32, i >= barL - 2 ? 10 : 9);
          setPx(bx, 33, 9);
        }
        if (i < barR) {
          setPx(bx, 36, i >= barR - 2 ? 10 : 9);
          setPx(bx, 37, 9);
        }
      }
    }

    // red blinking recording indicator lamp
    setPx(36, 44, recBlink ? 13 : 12);
    setPx(37, 44, recBlink ? 11 : 12);
    setPx(36, 45, recBlink ? 11 : 12);
    setPx(37, 45, recBlink ? 11 : 12);

    // round control pad button row + red REC button
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.1) setPx(36 + dx, 52 + dy, d < 1.3 ? 11 : (dx + dy < 0 ? 6 : 2));
      }
    }
    // tiny side function buttons & speaker grill slots
    for (const bx of [27, 45]) {
      setPx(bx, 50, 5); setPx(bx + 1, 50, 4);
      setPx(bx, 54, 5); setPx(bx + 1, 54, 4);
    }
    for (let x = 30; x <= 42; x += 3) {
      setPx(x, 59, 2); setPx(x + 1, 59, 2);
    }

    flush();
    return canvas;
  };
})();
return fieldrecorder_16bit;
}
]);
