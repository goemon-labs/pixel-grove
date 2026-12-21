window.pixelBatch("2691-16bit",[
function(){
const starry_night_sky_16bit = (() => {
  // 満天の星空 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const SKY_TOP = [14, 18, 52];
  const SKY_MID = [32, 24, 78];
  const SKY_BOT = [66, 36, 108];
  const MW_A = [82, 74, 146];
  const MW_B = [138, 128, 198];
  const MW_C = [208, 204, 246];
  const STAR_W = [255, 255, 255];
  const STAR_B = [176, 224, 255];
  const STAR_Y = [255, 240, 178];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Deterministic field of tiny & large twinkling stars
  const tinyStars = [];
  for (let i = 0; i < 42; i++) {
    const sx = X0 + 2 + ((i * 37 + 11) % 50);
    const sy = Y0 + 2 + ((i * 29 + 7) % 50);
    tinyStars.push([sx, sy, i % 16, i % 3]);
  }
  const bigStars = [
    [15, 16, 0], [45, 22, 10], [24, 41, 20], [51, 46, 30], [32, 14, 40]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    d.fill(0);

    // 1. Deep navy-to-purple gradient + diagonal soft Milky Way stardust band
    for (let y = Y0; y <= Y1; y++) {
      const v = (y - Y0) / (Y1 - Y0);
      const base = v < 0.5 ? mix(SKY_TOP, SKY_MID, v / 0.5) : mix(SKY_MID, SKY_BOT, (v - 0.5) / 0.5);
      for (let x = X0; x <= X1; x++) {
        // Diagonal Milky Way drifting gently top-right to bottom-left
        const distMW = Math.abs((x - 10) * 0.72 + (y - 54) * 0.68 - 29 + Math.sin(x * 0.14) * 3.5);
        let c = base;
        if (distMW < 10) {
          const density = 1 - distMW / 10;
          const n = ((x * 13 + y * 29) & 7) / 7;
          if (density > 0.62 && (n > 0.35 || ((x + y) & 1))) c = MW_B;
          else if (density > 0.25 && ((x + y) & 1) === 0) c = MW_A;
          if (density > 0.8 && ((x * 7 + y * 11) % 13 === 0)) c = MW_C;
        }
        setPx(x, y, c);
      }
    }

    // 2. Twinkling small stars
    for (const [sx, sy, delay, kind] of tinyStars) {
      const ph = (t + delay * 3) % 24;
      const col = kind === 0 ? STAR_W : kind === 1 ? STAR_B : STAR_Y;
      setPx(sx, sy, ph < 4 ? MW_A : ph > 18 ? STAR_W : col);
    }

    // 3. Large cross-sparkling stars pulsing alternately
    for (const [bx, by, delay] of bigStars) {
      const ph = (t + delay) % 24;
      setPx(bx, by, STAR_W);
      if (ph < 14) {
        setPx(bx - 1, by, STAR_B); setPx(bx + 1, by, STAR_B);
        setPx(bx, by - 1, STAR_B); setPx(bx, by + 1, STAR_B);
      }
      if (ph >= 4 && ph < 10) {
        setPx(bx - 2, by, MW_C); setPx(bx + 2, by, MW_C);
        setPx(bx, by - 2, MW_C); setPx(bx, by + 2, MW_C);
      }
    }

    // 4. Crisp thin white shooting star streaking from top-right -> bottom-left (visible at frame 0!)
    const mt = (t + 12) % N;
    if (mt < 22) {
      const p = mt / 22;
      const hx = Math.round(58 - p * 44);
      const hy = Math.round(10 + p * 32);
      const tailLen = 14;
      for (let i = 0; i <= tailLen; i++) {
        const tx = Math.round(hx + i * 1.15);
        const ty = Math.round(hy - i * 0.84);
        if (i <= 2) setPx(tx, ty, STAR_W);
        else if (i <= 7) setPx(tx, ty, STAR_B);
        else if (i <= 12 && (i & 1) === 0) setPx(tx, ty, MW_C);
      }
      setPx(hx, hy, STAR_W);
      setPx(hx - 1, hy, STAR_W);
      setPx(hx, hy + 1, STAR_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starry_night_sky_16bit;
},
function(){
const sunset_sky_16bit = (() => {
  // 茜色の夕焼け空 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const TOP = [32, 46, 108];
  const UMID = [108, 48, 108];
  const CRIMSON = [204, 58, 72];
  const ORANGE = [246, 134, 52];
  const GOLD = [255, 224, 118];
  const CL_D = [64, 34, 62];
  const CL_M = [122, 48, 74];
  const CL_RIM = [248, 146, 86];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const WRAP = 64;
  function drawCloudBand(baseX, baseY, w, h, rimLit) {
    for (let dy = 0; dy < h; dy++) {
      const y = baseY + dy;
      for (let dx = 0; dx < w; dx++) {
        // Tapered horizontal cloud wisps
        const edge = Math.min(dx, w - 1 - dx);
        const bulge = Math.sin((dx / w) * Math.PI);
        if (dy === 0 && (edge < 3 || bulge < 0.35)) continue;
        if (dy === h - 1 && edge < 2) continue;
        const x = baseX + dx;
        let c = CL_M;
        if (dy === h - 1 && rimLit) c = CL_RIM;
        else if (dy === 0) c = CL_D;
        setPx(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    d.fill(0);

    // 1. Rich deep-blue -> crimson -> glowing orange twilight gradient
    for (let y = Y0; y <= Y1; y++) {
      const v = (y - Y0) / (Y1 - Y0);
      let c;
      if (v < 0.28) c = mix(TOP, UMID, v / 0.28);
      else if (v < 0.56) c = mix(UMID, CRIMSON, (v - 0.28) / 0.28);
      else if (v < 0.82) c = mix(CRIMSON, ORANGE, (v - 0.56) / 0.26);
      else c = mix(ORANGE, GOLD, ((v - 0.82) / 0.18) * (0.65 + glow * 0.35));

      for (let x = X0; x <= X1; x++) {
        // Subtle Bayer-ish checkerboard dither for crisp 16bit sunset bands
        let out = c;
        if (v > 0.72) {
          const distSun = Math.hypot((x - 33.5) / 26, (y - 60) / 14);
          if (distSun < 0.8 + glow * 0.18) {
            out = mix(out, GOLD, Math.min(0.65, (1 - distSun) * 0.55));
          }
        }
        setPx(x, y, out);
      }
    }

    // Tiny early evening stars peaking in upper deep blue
    if (((t % 24) < 18)) setPx(18, 12, [224, 228, 255]);
    if ((((t + 12) % 24) < 18)) setPx(49, 14, [224, 228, 255]);

    // 2. Dark trailing sunset cloud bands drifting slowly rightward (wrapped seamlessly mod 48!)
    const s1 = (t / N) * WRAP;
    const s2 = ((t * 2) / N) * WRAP;
    const layers = [
      [10 + s1, 21, 26, 4, false],
      [38 + s1, 27, 22, 4, true],
      [20 + s2, 36, 30, 5, true],
      [50 + s1, 44, 20, 3, true],
      [6 + s2, 49, 24, 3, true]
    ];
    for (const [bx, by, w, h, rim] of layers) {
      const raw = bx % WRAP;
      for (const shift of [-WRAP, 0, WRAP]) {
        const px = Math.round(raw + shift);
        if (px + w >= X0 && px <= X1) {
          drawCloudBand(px, by, w, h, rim);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunset_sky_16bit;
},
function(){
const full_moon_night_16bit = (() => {
  // 満月の夜空 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const cx = 33.5, cy = 32;

  const SKY_D = [14, 22, 54];
  const SKY_M = [24, 36, 82];
  const HALO_1 = [44, 66, 122];
  const HALO_2 = [84, 112, 168];
  const MOON_S = [204, 212, 228];
  const MOON_M = [242, 240, 214];
  const MOON_W = [255, 254, 242];
  const CL_D = [46, 58, 92];
  const CL_M = [76, 94, 134];
  const CL_L = [118, 138, 178];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const stars = [
    [12, 12], [20, 18], [48, 13], [54, 24], [14, 48], [46, 52], [22, 55], [53, 41]
  ];
  const WRAP = 76;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breathe = Math.sin(ph) * 1.4;
    d.fill(0);

    // 1. Deep indigo sky + breathing lunar halo
    for (let y = Y0; y <= Y1; y++) {
      const v = (y - Y0) / (Y1 - Y0);
      const base = mix(SKY_D, SKY_M, v);
      for (let x = X0; x <= X1; x++) {
        const r = Math.hypot(x - cx, y - cy);
        let c = base;
        if (r < 17.5 + breathe) c = HALO_2;
        else if (r < 22.5 + breathe) c = ((x + y) & 1) ? HALO_2 : HALO_1;
        else if (r < 28 + breathe) c = ((x + y) & 1) ? HALO_1 : base;
        setPx(x, y, c);
      }
    }

    // Crisp quiet background stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      setPx(sx, sy, ((t + i * 7) % 24 < 6) ? HALO_2 : MOON_W);
    }

    // 2. Round glowing full moon with subtle crater texture
    for (let y = Math.floor(cy - 13); y <= Math.ceil(cy + 13); y++) {
      for (let x = Math.floor(cx - 13); x <= Math.ceil(cx + 13); x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r > 12.2) continue;
        // Classic soft moon maria / craters
        const crater1 = Math.hypot(x - 30, y - 28) < 3.6;
        const crater2 = Math.hypot(x - 38, y - 34) < 3.1;
        const crater3 = Math.hypot(x - 33, y - 37) < 2.2;
        let c = r < 9.5 ? MOON_W : MOON_M;
        if (crater1 || crater2 || crater3) c = MOON_S;
        else if (r > 10.6 && x > cx) c = MOON_M;
        setPx(x, y, c);
      }
    }

    // 3. Thin wispy gray-blue night clouds drifting right in front of the moon (opaque dithered!)
    const s1 = (t / N) * WRAP;
    const clouds = [
      [10 + s1, 27, 28, 3],
      [44 + s1, 36, 32, 4]
    ];
    for (const [bx, by, w, h] of clouds) {
      const raw = bx % WRAP;
      for (const shift of [-WRAP, 0, WRAP]) {
        const px = Math.round(raw + shift);
        if (px + w < X0 || px > X1) continue;
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const x = px + dx, y = by + dy;
            if (x < X0 || x > X1 || y < Y0 || y > Y1) continue;
            const nx = (dx / w - 0.5) * 2;
            const ny = (dy / h - 0.5) * 2;
            const d2 = nx * nx + ny * ny;
            if (d2 > 0.88) continue;
            // Sheer feathery cloud wisps tapering into night sky
            if ((Math.abs(nx) > 0.55 || dy === h - 1) && ((x + y) & 1) === 1) continue;
            const nearMoon = Math.hypot(x - cx, y - cy) < 14;
            setPx(x, y, dy === 0 ? (nearMoon ? MOON_S : CL_L) : dy === h - 1 ? CL_D : CL_M);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return full_moon_night_16bit;
},
function(){
const cyber_city_skyline_16bit = (() => {
  // サイバー都市の遠景 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const SKY_T = [18, 10, 42];
  const SKY_M = [48, 22, 82];
  const SKY_B = [118, 38, 114];
  const B_FAR = [32, 22, 58];
  const B_NEAR = [16, 14, 34];
  const B_RIM = [78, 48, 118];
  const CYAN = [78, 232, 250];
  const CYAN_D = [32, 104, 134];
  const PINK = [250, 96, 184];
  const PINK_D = [122, 34, 88];
  const WHITE = [255, 252, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  // Far towers (x0, x1, topY)
  const farTowers = [
    [9, 17, 26], [20, 29, 19], [32, 40, 24], [43, 52, 16], [53, 59, 29]
  ];
  // Foreground skyscrapers with antennas & stepped tops
  const nearTowers = [
    [7, 15, 34], [14, 24, 28], [26, 36, 21], [38, 47, 30], [49, 60, 25]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    d.fill(0);

    // 1. Dark purple cyberpunk night sky gradient
    for (let y = Y0; y <= Y1; y++) {
      const v = (y - Y0) / (Y1 - Y0);
      const c = v < 0.55 ? mix(SKY_T, SKY_M, v / 0.55) : mix(SKY_M, SKY_B, (v - 0.55) / 0.45);
      for (let x = X0; x <= X1; x++) setPx(x, y, c);
    }

    // 2. Small glowing flying craft drifting rightward across upper night sky!
    const fx = X0 + ((t + 10) % N) / N * 58 - 2;
    const fy = 13 + Math.round(Math.sin((t / N) * Math.PI * 2) * 1.2);
    setPx(Math.round(fx), fy, WHITE);
    setPx(Math.round(fx) - 1, fy, CYAN);
    setPx(Math.round(fx) - 2, fy, PINK);

    // 3. Far silhouetted skyscrapers with glowing lit-pane dots
    for (const [bx0, bx1, top] of farTowers) {
      for (let y = top; y <= Y1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          let c = B_FAR;
          if (y === top) c = B_RIM;
          else if ((y - top) % 4 === 2 && (x - bx0) % 3 === 1 && x < bx1) {
            const hash = (x * 7 + y * 13);
            const blink = ((hash + Math.floor(t / 6)) % 5 !== 0);
            if (blink) c = (hash & 1) ? CYAN_D : PINK_D;
          }
          setPx(x, y, c);
        }
      }
    }

    // 4. Foreground skyscrapers with crisp neon edges & blinking cyan/pink lights
    for (let ti = 0; ti < nearTowers.length; ti++) {
      const [bx0, bx1, top] = nearTowers[ti];
      // Spire antenna with blinking pink/cyan beacon
      const ax = (bx0 + bx1) >> 1;
      if (ti === 1 || ti === 2 || ti === 4) {
        for (let y = top - 5; y < top; y++) setPx(ax, y, B_NEAR);
        setPx(ax, top - 6, ((t + ti * 8) % 16 < 8) ? PINK : CYAN);
      }
      for (let y = top; y <= Y1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          let c = B_NEAR;
          if (y === top || x === bx0) c = B_RIM;
          if (y === top + 1 && x > bx0 && x < bx1) c = (ti & 1) ? PINK : CYAN; // roof neon trim!
          if (y > top + 3 && (y - top) % 3 === 0 && x > bx0 + 1 && x < bx1 - 1 && (x % 2 === 0)) {
            const hash = (x * 11 + y * 17 + ti * 23);
            const on = ((hash + Math.floor(t / 8)) % 4 !== 0);
            if (on) {
              const bright = ((hash + t) % 24 < 6);
              c = (hash % 3 === 0) ? (bright ? WHITE : PINK) : (bright ? WHITE : CYAN);
            }
          }
          setPx(x, y, c);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_city_skyline_16bit;
},
function(){
const sea_of_clouds_16bit = (() => {
  // 朝焼けの雲海 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  // Clear morning blue sky contrasted richly with warm peach-pink-gold sea of clouds
  const SKY_TOP = [58, 138, 214];
  const SKY_MID = [118, 192, 240];
  const SKY_HZ = [248, 206, 186];
  const CL_FAR_H = [255, 224, 198];
  const CL_FAR_S = [188, 152, 186];
  const CL_MID_H = [255, 244, 232];
  const CL_MID_M = [244, 196, 202];
  const CL_MID_S = [156, 132, 178];
  const CL_FG_H = [255, 255, 255];
  const CL_FG_M = [232, 204, 224];
  const CL_FG_S = [128, 114, 162];
  const GOLD = [255, 228, 132];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const goldX = 12 + ((t + 10) % N) / N * 60 - 6;
    d.fill(0);

    // 1. Morning sky gradient (upper half y=7..33)
    for (let y = Y0; y <= Y1; y++) {
      const v = Math.min(1, (y - Y0) / 28);
      const c = v < 0.6 ? mix(SKY_TOP, SKY_MID, v / 0.6) : mix(SKY_MID, SKY_HZ, (v - 0.6) / 0.4);
      for (let x = X0; x <= X1; x++) setPx(x, y, c);
    }

    // 2. Three plush scalloped cumulus cloud-sea ridges undulating back -> front!
    const layers = [
      [33, 1, 9, CL_FAR_H, CL_FAR_H, CL_FAR_S],
      [41, 2, 11, CL_MID_H, CL_MID_M, CL_MID_S],
      [50, 3, 13, CL_FG_H, CL_FG_M, CL_FG_S]
    ];
    for (let li = 0; li < layers.length; li++) {
      const [baseY, spd, puffR, cH, cM, cS] = layers[li];
      const scroll = (t / N) * 54 * spd * (li === 1 ? -1 : 1);
      const bob = Math.sin(ph - li * 1.1) * 1.2;
      for (let x = X0; x <= X1; x++) {
        // Overlapping semicircular cloud domes (classic fluffy cumulus ridge, NOT pointy sine waves!)
        let crestY = baseY + 4;
        const step = puffR * 1.5;
        for (let k = -2; k <= 8; k++) {
          const pcx = ((k * step + scroll) % 81 + 81) % 81 - 14;
          const dx = x - pcx;
          if (Math.abs(dx) < puffR) {
            const h = Math.sqrt(puffR * puffR - dx * dx) * 0.55;
            crestY = Math.min(crestY, baseY + bob - h);
          }
        }
        const cyI = Math.round(crestY);
        const litGold = Math.abs(x - goldX) < 7.0;
        for (let y = cyI; y <= Y1; y++) {
          const dy = y - cyI;
          let c;
          if (dy <= 1) c = litGold ? GOLD : cH;
          else if (dy <= 4) c = cM;
          else if (dy === 5 && ((x + y) & 1)) c = cM;
          else c = cS;
          setPx(x, y, c);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_of_clouds_16bit;
},
function(){
const deep_sea_rays_16bit = (() => {
  // 深海の光線 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const TOP = [18, 92, 152];
  const MID = [12, 48, 96];
  const BOT = [8, 18, 46];
  const RAY_1 = [44, 146, 198];
  const RAY_2 = [98, 212, 238];
  const RAY_3 = [176, 244, 255];
  const WHITE = [242, 255, 255];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const bubbles = [
    [15, 0, 1], [27, 12, 2], [38, 24, 1], [49, 36, 1],
    [21, 18, 1], [34, 6, 2], [44, 30, 1], [54, 42, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    // 1. Deep ocean vertical gradient + swaying diagonal cyan shafts of sunlight!
    const rays = [
      [14, 5.2, 0.42, 0],
      [27, 6.8, 0.36, 1.8],
      [41, 4.6, 0.40, 3.6]
    ];

    for (let y = Y0; y <= Y1; y++) {
      const v = (y - Y0) / (Y1 - Y0);
      const base = v < 0.5 ? mix(TOP, MID, v / 0.5) : mix(MID, BOT, (v - 0.5) / 0.5);
      for (let x = X0; x <= X1; x++) {
        let strength = 0;
        for (const [rx0, rw, slope, off] of rays) {
          const center = rx0 + (y - Y0) * slope + Math.sin(ph + off) * 2.2;
          const dist = Math.abs(x - center);
          const width = rw + (y - Y0) * 0.08;
          if (dist < width) {
            const s = (1 - dist / width) * (1 - v * 0.72);
            strength = Math.max(strength, s);
          }
        }
        let c = base;
        if (strength > 0.72) c = ((x + y) & 1) ? RAY_3 : RAY_2;
        else if (strength > 0.45) c = RAY_2;
        else if (strength > 0.24) c = ((x + y) & 1) ? RAY_2 : RAY_1;
        else if (strength > 0.1) c = ((x + y) & 1) ? RAY_1 : base;
        if (y === Y0 && Math.sin(x * 0.35 + ph) > 0.3) c = RAY_3;
        setPx(x, y, c);
      }
    }

    // 2. Tiny white bubbles drifting serenely upward from deep sea floor
    for (const [bx0, delay, sz] of bubbles) {
      const bt = (t + delay) % N;
      const by = Math.round(59 - (bt / N) * 52);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 1.6);
      if (sz === 2) {
        setPx(bx, by, WHITE); setPx(bx + 1, by, RAY_3);
        setPx(bx, by + 1, RAY_2); setPx(bx + 1, by + 1, RAY_1);
      } else {
        setPx(bx, by, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deep_sea_rays_16bit;
},
function(){
const meteor_shower_sky_16bit = (() => {
  // 流星群の夜空 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const SKY_T = [8, 10, 28];
  const SKY_B = [18, 26, 62];
  const ST_DIM = [92, 108, 152];
  const ST_W = [255, 255, 255];
  const TAIL_B = [148, 218, 255];
  const TAIL_D = [64, 118, 194];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  const stars = [];
  for (let i = 0; i < 34; i++) {
    stars.push([X0 + 2 + ((i * 23 + 5) % 50), Y0 + 2 + ((i * 31 + 11) % 50), i % 16]);
  }

  // Three staggered meteors sweeping top-right -> bottom-left!
  const meteors = [
    [56, 10, 0],
    [42, 8, 16],
    [58, 26, 32]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    d.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      const c = mix(SKY_T, SKY_B, (y - Y0) / (Y1 - Y0));
      for (let x = X0; x <= X1; x++) setPx(x, y, c);
    }

    // Quiet distant twinkling stars
    for (const [sx, sy, del] of stars) {
      const ph = (t + del * 3) % 24;
      setPx(sx, sy, ph < 5 ? ST_DIM : ph > 18 ? ST_W : TAIL_B);
    }

    // Three blue-white meteors racing in staggered sequence (frame 0 shows meteor 1 mid-streak!)
    for (let mi = 0; mi < meteors.length; mi++) {
      const [sx0, sy0, delay] = meteors[mi];
      const mt = (t + 10 + N - delay) % N;
      if (mt > 20) continue;
      const p = mt / 20;
      const hx = Math.round(sx0 - p * 42);
      const hy = Math.round(sy0 + p * 34);
      const len = 18;
      for (let i = 0; i <= len; i++) {
        const tx = Math.round(hx + i * 1.15);
        const ty = Math.round(hy - i * 0.93);
        if (i <= 2) setPx(tx, ty, ST_W);
        else if (i <= 8) setPx(tx, ty, TAIL_B);
        else if (i <= 14) setPx(tx, ty, (i & 1) ? TAIL_B : TAIL_D);
        else if ((i & 1) === 0) setPx(tx, ty, TAIL_D);
      }
      setPx(hx, hy, ST_W);
      setPx(hx - 1, hy, ST_W);
      setPx(hx, hy + 1, TAIL_B);
      setPx(hx + 1, hy, ST_W);
      setPx(hx, hy - 1, TAIL_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteor_shower_sky_16bit;
},
function(){
const sakura_sky_breeze_16bit = (() => {
  // 桜吹雪の春空 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const SKY_T = [68, 168, 236];
  const SKY_M = [122, 206, 250];
  const SKY_B = [184, 232, 255];
  const CL_HI = [255, 255, 255];
  const CL_SH = [212, 232, 248];
  const PK_D = [212, 82, 128];
  const PK_M = [248, 146, 186];
  const PK_H = [255, 224, 238];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function drawCloud(cx, cy, kind) {
    const puffs = kind === 0
      ? [[0, 2, 16, 5], [3, 0, 9, 4]]
      : [[0, 3, 22, 6], [4, 0, 12, 5], [11, 2, 8, 4]];
    for (const [px, py, w, h] of puffs) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          if ((dy === 0 || dy === h - 1) && (dx === 0 || dx === w - 1)) continue;
          setPx(cx + px + dx, cy + py + dy, dy >= h - 1 ? CL_SH : CL_HI);
        }
      }
    }
  }

  // Continuously swirling sakura petals drifting diagonally top-right -> bottom-left
  const petals = [
    [10, 4, 0, 1], [24, 16, 8, 2], [44, 6, 16, 1], [54, 22, 24, 2],
    [18, 30, 32, 1], [38, 28, 40, 2], [50, 38, 12, 1], [30, 44, 20, 1],
    [8, 40, 28, 2], [48, 14, 36, 1], [16, 12, 4, 1], [34, 4, 14, 2],
    [22, 48, 42, 1], [42, 46, 6, 2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    // 1. Crisp spring blue sky gradient
    for (let y = Y0; y <= Y1; y++) {
      const v = (y - Y0) / (Y1 - Y0);
      const c = v < 0.55 ? mix(SKY_T, SKY_M, v / 0.55) : mix(SKY_M, SKY_B, (v - 0.55) / 0.45);
      for (let x = X0; x <= X1; x++) setPx(x, y, c);
    }

    // 2. Soft stepped white drifting spring clouds
    const cs = (t / N) * 68;
    const cList = [[12 - cs, 14, 0], [40 - cs, 36, 1]];
    for (const [bx, by, kind] of cList) {
      for (const sh of [-68, 0, 68]) {
        const px = Math.round(((bx % 68) + 68) % 68 - 10 + sh);
        if (px + 24 >= X0 && px <= X1) drawCloud(px, by, kind);
      }
    }

    // 3. Swirling pale pink sakura petals (rotating shapes across 3 phases!)
    const SPAN = 54;
    for (let i = 0; i < petals.length; i++) {
      const [px0, py0, delay, sz] = petals[i];
      const u = ((t + delay) % N) / N;
      // Seamless wrapping diagonally top-right -> bottom-left inside [X0..X1, Y0..Y1]
      const rawX = ((px0 - u * SPAN) % SPAN + SPAN) % SPAN;
      const rawY = ((py0 + u * SPAN) % SPAN + SPAN) % SPAN;
      const x = Math.round(X0 + rawX + Math.sin(ph * 2 + i) * 1.8);
      const y = Math.round(Y0 + rawY);
      const spin = Math.floor((t + i * 3) / 4) % 3;

      if (sz === 2) {
        if (spin === 0) {
          setPx(x, y, PK_H); setPx(x + 1, y, PK_M);
          setPx(x, y + 1, PK_M); setPx(x + 1, y + 1, PK_D);
        } else if (spin === 1) {
          setPx(x, y, PK_H); setPx(x + 1, y, PK_M); setPx(x + 2, y, PK_D);
          setPx(x + 1, y + 1, PK_M);
        } else {
          setPx(x, y, PK_H); setPx(x, y + 1, PK_M); setPx(x, y + 2, PK_D);
        }
      } else {
        setPx(x, y, PK_H);
        if (spin === 0) setPx(x + 1, y, PK_M);
        else if (spin === 1) setPx(x, y + 1, PK_M);
        else setPx(x + 1, y + 1, PK_D);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sakura_sky_breeze_16bit;
},
function(){
const dawn_ocean_horizon_16bit = (() => {
  // 朝焼けの水平線 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  const hzY = 33;
  const cx = 33.5;

  const SKY_T = [88, 128, 188];
  const SKY_M = [228, 148, 152];
  const SKY_HZ = [255, 224, 156];
  const SUN_HI = [255, 252, 220];
  const SUN_M = [255, 206, 98];
  const SEA_FAR = [118, 92, 134];
  const SEA_MID = [42, 78, 128];
  const SEA_NEAR = [22, 46, 86];
  const GOLD = [255, 218, 118];
  const WHITE = [255, 252, 232];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    d.fill(0);

    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        let c;
        if (y < hzY) {
          // Dawn sky: soft blue-violet -> warm peach -> pale gold horizon
          const v = (y - Y0) / (hzY - Y0);
          c = v < 0.5 ? mix(SKY_T, SKY_M, v / 0.5) : mix(SKY_M, SKY_HZ, (v - 0.5) / 0.5);

          // Half-risen glowing round morning sun sitting right on the horizon
          const r = Math.hypot(x - cx, y - hzY);
          if (r < 9.5) {
            c = r < 6.2 ? SUN_HI : SUN_M;
          } else if (r < 12.5 && ((x + y) & 1)) {
            c = SKY_HZ;
          }
        } else if (y === hzY) {
          c = Math.abs(x - cx) < 11 ? SUN_HI : SKY_HZ;
        } else {
          // Calm dawn ocean receding to horizon with shimmering golden sun path!
          const dy = y - hzY;
          const v = dy / (Y1 - hzY);
          c = v < 0.35 ? mix(SEA_FAR, SEA_MID, v / 0.35) : mix(SEA_MID, SEA_NEAR, (v - 0.35) / 0.65);

          // Shimmering golden path undulating gently down center
          const pathW = 4.5 + v * 9.5;
          const wave = Math.sin(dy * 0.85 - ph * 2) * 1.6;
          const dxPath = Math.abs(x - (cx + wave));
          if (dxPath < pathW) {
            const band = ((dy + (t >> 2)) % 3 === 0);
            if (dxPath < pathW * 0.55) {
              c = band ? WHITE : GOLD;
            } else if (((x + dy) & 1) === 0 && Math.sin(x * 0.5 + dy * 1.1 + ph) > -0.2) {
              c = GOLD;
            }
          } else {
            // Subtle twinkling white wavelets across calm outer sea
            const spark = Math.sin(x * 0.72 + y * 1.3 + ph) * Math.cos(x * 0.31 - ph);
            if (spark > 0.88 && dy % 2 === 0) c = WHITE;
          }
        }
        setPx(x, y, c);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dawn_ocean_horizon_16bit;
},
function(){
const misty_forest_depth_16bit = (() => {
  // 霧の森の奥行き 12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const d = img.data;

  const X0 = 7, Y0 = 7, X1 = 60, Y1 = 60;
  // Cool misty blue-gray sky contrasted sharply against layered deep pine silhouettes
  const SKY_T = [132, 162, 184];
  const SKY_B = [192, 212, 224];
  const MIST_1 = [212, 226, 236];
  const MIST_W = [244, 248, 252];

  // 4 layered conifer ridges receding back -> front
  const L0 = [108, 138, 152]; // furthest hazy pines
  const L1 = [64, 102, 106];
  const L2 = [32, 72, 66];
  const L3 = [14, 38, 34];    // darkest foreground pines

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }
  function setPx(x, y, c) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    const o = (y * S + x) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }

  function drawPineRow(trees, baseY, col, shimmerAmt) {
    for (const [tx, h, w] of trees) {
      // Triangular layered pine silhouette
      for (let dy = 0; dy < h; dy++) {
        const y = baseY - h + dy;
        const tier = ((dy % 5) / 5);
        const hw = Math.round((dy / h) * w * (0.72 + tier * 0.42));
        for (let dx = -hw; dx <= hw; dx++) {
          const c = (shimmerAmt > 0 && dy < 4 && Math.abs(dx) <= 1) ? mix(col, MIST_W, shimmerAmt) : col;
          setPx(tx + dx, y, c);
        }
      }
      for (let y = baseY; y <= Y1; y++) {
        for (let dx = -w; dx <= w; dx++) setPx(tx + dx, y, col);
      }
    }
  }

  const row0 = [[12, 18, 5], [22, 22, 6], [33, 19, 5], [44, 23, 6], [54, 17, 5]];
  const row1 = [[10, 21, 6], [19, 25, 6], [29, 20, 6], [39, 26, 7], [51, 22, 6], [59, 19, 5]];
  const row2 = [[14, 24, 7], [26, 20, 6], [36, 25, 7], [48, 22, 7], [58, 20, 6]];
  const row3 = [[9, 21, 7], [21, 18, 7], [42, 20, 8], [55, 22, 7]];

  function drawMistBand(yMid, h, speedShift, t) {
    const off = (t / N) * 54 * speedShift;
    for (let dy = 0; dy < h; dy++) {
      const y = yMid + dy;
      const centerWeight = 1 - Math.abs(dy - (h - 1) / 2) / (h / 2 + 0.3);
      for (let x = X0; x <= X1; x++) {
        const wave = Math.sin((x - off) * 0.12 + dy * 0.55) * 0.5 + 0.5;
        const density = wave * centerWeight;
        if (density > 0.42 || (density > 0.25 && ((x + y) & 1) === 0)) {
          setPx(x, y, density > 0.62 ? MIST_W : MIST_1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const farPulse = 0.25 + 0.25 * Math.sin(ph);
    d.fill(0);

    // 1. Pale blue-gray misty backdrop sky
    for (let y = Y0; y <= Y1; y++) {
      const c = mix(SKY_T, SKY_B, (y - Y0) / (Y1 - Y0));
      for (let x = X0; x <= X1; x++) setPx(x, y, c);
    }

    // 2. Interleaved layers of conifer silhouettes & slowly drifting opaque white mist ribbons!
    drawPineRow(row0, 34, L0, farPulse);
    drawMistBand(28, 5, 1, t);
    drawPineRow(row1, 43, L1, farPulse * 0.4);
    drawMistBand(37, 5, 2, t);
    drawPineRow(row2, 52, L2, 0);
    drawMistBand(46, 4, 1, t);
    drawPineRow(row3, 60, L3, 0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_forest_depth_16bit;
}
]);
