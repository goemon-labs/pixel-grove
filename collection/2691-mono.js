window.pixelBatch("2691-mono",[
function(){
const starry_night_sky_mono = (() => {
  // 満天の星空 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square sky panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const base = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      let dens = 15.8 - v * 2.1;
      // Diagonal Milky Way stardust band sweeping upper-right to lower-left
      const distMW = Math.abs((x - 23) * 0.72 + (y - 124) * 0.68 - 66 + Math.sin(x * 0.06) * 8);
      if (distMW < 23) {
        const mw = 1 - distMW / 23;
        const grain = ((x * 13 + y * 29) & 7) / 7;
        dens -= mw * (4.8 + grain * 3.0);
        if (mw > 0.76 && ((x * 17 + y * 31) % 37 === 0)) dens = 0;
      }
      base[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }

  const tinyStars = [];
  for (let i = 0; i < 44; i++) {
    tinyStars.push([x0 + 5 + ((i * 83 + 17) % 114), y0 + 5 + ((i * 67 + 11) % 114), i % 16]);
  }
  const bigStars = [
    [35, 37, 0], [103, 51, 10], [55, 94, 20], [117, 106, 30], [74, 32, 40]
  ];

  function plot(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    // Twinkling tiny stars
    for (const [sx, sy, del] of tinyStars) {
      const ph = (t + del * 3) % 24;
      if (ph < 4) continue;
      if (ph > 17) { plot(sx, sy, WHITE); plot(sx + 1, sy, WHITE); plot(sx, sy + 1, WHITE); }
      else plot(sx, sy, WHITE);
    }

    // Large cross-sparkling stars
    for (const [bx, by, del] of bigStars) {
      const ph = (t + del) % 24;
      plot(bx, by, WHITE); plot(bx + 1, by, WHITE);
      if (ph < 15) {
        for (let i = -3; i <= 3; i++) { plot(bx + i, by, WHITE); plot(bx, by + i, WHITE); }
      }
      if (ph >= 4 && ph < 11) {
        for (let i = -5; i <= 5; i++) { plot(bx + i, by, WHITE); plot(bx, by + i, WHITE); }
      }
    }

    // Thin bright shooting star streaking upper-right -> lower-left (visible at frame 0!)
    const mt = (t + 12) % N;
    if (mt < 22) {
      const p = mt / 22;
      const hx = Math.round(133 - p * 100);
      const hy = Math.round(23 + p * 73);
      for (let i = 0; i <= 32; i++) {
        const tx = Math.round(hx + i * 1.15);
        const ty = Math.round(hy - i * 0.84);
        if (i <= 5) { plot(tx, ty, WHITE); plot(tx, ty + 1, WHITE); }
        else if (i <= 17) plot(tx, ty, WHITE);
        else if ((i & 1) === 0) plot(tx, ty, WHITE);
      }
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) plot(hx + dx, hy + dy, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starry_night_sky_mono;
},
function(){
const sunset_sky_mono = (() => {
  // 茜色の夕焼け空 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square twilight panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const WRAP = 148;

  function plot(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  function drawCloudBand(baseX, baseY, w, h, rimLit) {
    for (let dy = 0; dy < h; dy++) {
      const y = baseY + dy;
      if (y < y0 || y > y1) continue;
      for (let dx = 0; dx < w; dx++) {
        const edge = Math.min(dx, w - 1 - dx);
        const bulge = Math.sin((dx / w) * Math.PI);
        if (dy <= 1 && (edge < 7 || bulge < 0.35)) continue;
        if (dy >= h - 2 && edge < 5) continue;
        const x = baseX + dx;
        if (x < x0 || x > x1) continue;
        if (dy >= h - 2 && rimLit) data[y * S + x] = WHITE;
        else if (dy <= 1) data[y * S + x] = BLACK;
        else data[y * S + x] = bayer[y & 3][x & 3] < 13.5 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    data.fill(0);

    // Rich woodcut twilight sky fading dark evening blue -> bright glowing horizon
    for (let y = y0; y <= y1; y++) {
      const v = (y - y0) / (y1 - y0);
      let baseD;
      if (v < 0.28) baseD = 14.8 - (v / 0.28) * 2.5;
      else if (v < 0.56) baseD = 12.3 - ((v - 0.28) / 0.28) * 3.8;
      else if (v < 0.82) baseD = 8.5 - ((v - 0.56) / 0.26) * 5.2;
      else baseD = 3.3 - ((v - 0.82) / 0.18) * (2.6 + glow * 0.7);
      for (let x = x0; x <= x1; x++) {
        let dens = baseD;
        if (v > 0.70) {
          const distSun = Math.hypot((x - 77.5) / 60, (y - 139) / 32);
          if (distSun < 0.82 + glow * 0.18) {
            dens = Math.max(0, dens - (1 - distSun) * 4.5);
          }
        }
        data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Tiny early evening stars peaking clearly in upper dark sky
    if ((t % 24) < 18) {
      plot(41, 28, WHITE); plot(42, 28, WHITE); plot(41, 27, WHITE); plot(41, 29, WHITE); plot(40, 28, WHITE);
    }
    if (((t + 12) % 24) < 18) {
      plot(113, 33, WHITE); plot(114, 33, WHITE); plot(113, 32, WHITE); plot(113, 34, WHITE); plot(112, 33, WHITE);
    }

    // Drifting dark sunset cloud bands with backlit bright lower rims
    const s1 = (t / N) * WRAP;
    const s2 = ((t * 2) / N) * WRAP;
    const layers = [
      [23 + s1, 48, 60, 9, false],
      [87 + s1, 62, 51, 9, true],
      [46 + s2, 83, 69, 11, true],
      [115 + s1, 101, 46, 7, true],
      [14 + s2, 113, 55, 7, true]
    ];
    for (const [bx, by, w, h, rim] of layers) {
      const raw = bx % WRAP;
      for (const shift of [-WRAP, 0, WRAP]) {
        const px = Math.round(raw + shift);
        if (px + w >= x0 && px <= x1) drawCloudBand(px, by, w, h, rim);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunset_sky_mono;
},
function(){
const full_moon_night_mono = (() => {
  // 満月の夜空 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square moonlit night panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const cx = 77.5, cy = 74;
  const WRAP = 176;

  const stars = [
    [28, 28], [46, 42], [111, 30], [125, 55], [32, 110], [106, 120], [50, 127], [122, 95]
  ];

  function plot(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breathe = Math.sin(ph) * 3.5;
    data.fill(0);

    // 1. Deep night sky with breathing concentric Bayer lunar halo
    for (let y = y0; y <= y1; y++) {
      const v = (y - y0) / (y1 - y0);
      const baseD = 15.2 - v * 1.4;
      for (let x = x0; x <= x1; x++) {
        const r = Math.hypot(x - cx, y - cy);
        let dens = baseD;
        if (r < 40 + breathe) dens = 5.5;
        else if (r < 52 + breathe) dens = 10.2;
        else if (r < 64 + breathe) dens = 13.0;
        data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Quiet background stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      if ((t + i * 7) % 24 >= 6) {
        plot(sx, sy, WHITE); plot(sx + 1, sy, WHITE); plot(sx, sy + 1, WHITE);
      }
    }

    // 2. Crisp glowing full moon with soft engraved maria craters
    for (let y = Math.floor(cy - 29); y <= Math.ceil(cy + 29); y++) {
      for (let x = Math.floor(cx - 29); x <= Math.ceil(cx + 29); x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r > 28.0) continue;
        const c1 = Math.hypot(x - 69, y - 64) < 8.5;
        const c2 = Math.hypot(x - 88, y - 78) < 7.2;
        const c3 = Math.hypot(x - 76, y - 85) < 5.2;
        let dens = 0;
        if (c1 || c2 || c3) dens = 3.8;
        else if (r > 24.5 && x > cx) dens = 2.0;
        data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // 3. Thin wispy night cloud ribbons drifting smoothly rightward across moon face
    const s1 = (t / N) * WRAP;
    const clouds = [
      [23 + s1, 62, 65, 7],
      [101 + s1, 83, 74, 9]
    ];
    for (const [bx, by, w, h] of clouds) {
      const raw = bx % WRAP;
      for (const shift of [-WRAP, 0, WRAP]) {
        const px = Math.round(raw + shift);
        if (px + w < x0 || px > x1) continue;
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const x = px + dx, y = by + dy;
            if (x < x0 || x > x1 || y < y0 || y > y1) continue;
            const nx = (dx / w - 0.5) * 2;
            const ny = (dy / h - 0.5) * 2;
            if (nx * nx + ny * ny > 0.90) continue;
            if ((Math.abs(nx) > 0.55 || dy === h - 1) && ((x + y) & 1) === 1) continue;
            const nearMoon = Math.hypot(x - cx, y - cy) < 28;
            if (nearMoon) {
              data[y * S + x] = dy >= h - 2 ? BLACK : (bayer[y & 3][x & 3] < 9.5 ? BLACK : WHITE);
            } else {
              data[y * S + x] = dy === 0 ? WHITE : (bayer[y & 3][x & 3] < (dy >= h - 2 ? 14 : 10) ? BLACK : WHITE);
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return full_moon_night_mono;
},
function(){
const cyber_city_skyline_mono = (() => {
  // サイバー都市の遠景 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square skyline panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const skyBase = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    const dens = v < 0.55 ? 15.6 - (v / 0.55) * 2.5 : 13.1 - ((v - 0.55) / 0.45) * 4.5;
    for (let x = x0; x <= x1; x++) {
      skyBase[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }

  const farTowers = [
    [21, 39, 60], [46, 67, 44], [74, 92, 55], [99, 120, 37], [122, 136, 67]
  ];
  const nearTowers = [
    [16, 35, 78], [32, 55, 64], [60, 83, 48], [88, 108, 69], [113, 139, 57]
  ];

  function plot(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(skyBase);

    // Flying craft gliding rightward overhead with dotted glowing wake
    const fx = Math.round(x0 + ((t + 10) % N) / N * 134 - 5);
    const fy = 30 + Math.round(Math.sin((t / N) * Math.PI * 2) * 2.8);
    plot(fx, fy, WHITE); plot(fx + 1, fy, WHITE); plot(fx, fy + 1, WHITE);
    plot(fx - 2, fy, WHITE); plot(fx - 4, fy, WHITE); plot(fx - 7, fy, WHITE);

    // Distant hazy skyscrapers with dim lit panes
    for (const [bx0, bx1, top] of farTowers) {
      for (let y = top; y <= y1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          if (y === top) { plot(x, y, WHITE); continue; }
          const winY = ((y - top) % 9 === 4 || (y - top) % 9 === 5);
          const winX = ((x - bx0) % 7 === 2 || (x - bx0) % 7 === 3) && x < bx1 - 1;
          if (winY && winX) {
            const hash = x * 7 + y * 13;
            const on = ((hash + Math.floor(t / 6)) % 5 !== 0);
            plot(x, y, on ? (bayer[y & 3][x & 3] < 4 ? BLACK : WHITE) : (bayer[y & 3][x & 3] < 13 ? BLACK : WHITE));
          } else {
            plot(x, y, bayer[y & 3][x & 3] < 12.8 ? BLACK : WHITE);
          }
        }
      }
    }

    // Foreground sharp skyscrapers with glowing white neon roof trims & flickering lights
    for (let ti = 0; ti < nearTowers.length; ti++) {
      const [bx0, bx1, top] = nearTowers[ti];
      const ax = (bx0 + bx1) >> 1;
      if (ti === 1 || ti === 2 || ti === 4) {
        for (let y = top - 11; y < top; y++) { plot(ax, y, BLACK); plot(ax + 1, y, BLACK); }
        if ((t + ti * 8) % 16 < 8) {
          plot(ax, top - 12, WHITE); plot(ax + 1, top - 12, WHITE); plot(ax, top - 13, WHITE);
        }
      }
      for (let y = top; y <= y1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          if (y === top || x === bx0) { plot(x, y, WHITE); continue; }
          if (y >= top + 2 && y <= top + 3 && x > bx0 + 1 && x < bx1 - 1) {
            plot(x, y, (ti & 1) || ((x & 1) === 0) ? WHITE : BLACK);
            continue;
          }
          const winY = (y > top + 7) && ((y - top) % 7 >= 2 && (y - top) % 7 <= 3);
          const winX = (x > bx0 + 3 && x < bx1 - 3) && ((x - bx0) % 5 >= 1 && (x - bx0) % 5 <= 2);
          if (winY && winX) {
            const hash = x * 11 + y * 17 + ti * 23;
            const on = ((hash + Math.floor(t / 8)) % 4 !== 0);
            plot(x, y, on ? WHITE : BLACK);
          } else {
            plot(x, y, BLACK);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_city_skyline_mono;
},
function(){
const sea_of_clouds_mono = (() => {
  // 朝焼けの雲海 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square morning cloud-sea panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const skyBase = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = Math.min(1, (y - y0) / 64);
    const dens = 7.4 - v * 5.2;
    for (let x = x0; x <= x1; x++) {
      skyBase[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }

  // [baseY, speed, puffR, midDens, shadeDens]
  const layers = [
    [76, 1, 21, 2.2, 6.5],
    [94, 2, 25, 4.0, 9.5],
    [115, 3, 30, 5.2, 12.2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const goldX = 28 + ((t + 10) % N) / N * 136 - 14;
    data.set(skyBase);

    for (let li = 0; li < layers.length; li++) {
      const [baseY, spd, puffR, midDens, shadeDens] = layers[li];
      const scroll = (t / N) * 124 * spd * (li === 1 ? -1 : 1);
      const bob = Math.sin(ph - li * 1.1) * 2.8;
      const step = puffR * 1.5;
      const wrap = step * 6;

      for (let x = x0; x <= x1; x++) {
        let crestY = baseY + 9;
        for (let k = -2; k <= 8; k++) {
          const pcx = ((k * step + scroll) % wrap + wrap) % wrap - 32;
          const dx = x - pcx;
          if (Math.abs(dx) < puffR) {
            const h = Math.sqrt(puffR * puffR - dx * dx) * 0.55;
            crestY = Math.min(crestY, baseY + bob - h);
          }
        }
        const cyI = Math.round(crestY);
        const litGold = Math.abs(x - goldX) < 16;
        for (let y = Math.max(y0, cyI); y <= y1; y++) {
          const dy = y - cyI;
          const bv = bayer[y & 3][x & 3];
          let col;
          if (dy === 0) col = BLACK;
          else if (dy <= (litGold ? 4 : 3)) col = WHITE;
          else if (dy <= 10) col = bv < midDens ? BLACK : WHITE;
          else col = bv < shadeDens ? BLACK : WHITE;
          data[y * S + x] = col;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_of_clouds_mono;
},
function(){
const deep_sea_rays_mono = (() => {
  // 深海の光線 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square underwater light panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const rays = [
    [32, 12.0, 0.42, 0],
    [62, 15.6, 0.36, 1.8],
    [94, 10.6, 0.40, 3.6]
  ];
  const bubbles = [
    [35, 0, 2], [62, 12, 4], [87, 24, 2], [113, 36, 2],
    [48, 18, 2], [78, 6, 4], [101, 30, 2], [124, 42, 2]
  ];

  function plot(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let y = y0; y <= y1; y++) {
      const v = (y - y0) / (y1 - y0);
      const baseD = 9.0 + v * 6.8;
      for (let x = x0; x <= x1; x++) {
        let strength = 0;
        for (const [rx0, rw, slope, off] of rays) {
          const center = rx0 + (y - y0) * slope + Math.sin(ph + off) * 5.0;
          const dist = Math.abs(x - center);
          const width = rw + (y - y0) * 0.08;
          if (dist < width) {
            strength = Math.max(strength, (1 - dist / width) * (1 - v * 0.72));
          }
        }
        let dens = baseD - strength * 10.5;
        if (y <= y0 + 2 && Math.sin(x * 0.16 + ph) > 0.25) dens = 0;
        data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    // Drifting tiny white bubbles rising gently upward
    for (const [bx0, delay, sz] of bubbles) {
      const bt = (t + delay) % N;
      const by = Math.round(136 - (bt / N) * 116);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 3.6);
      if (sz >= 4) {
        plot(bx - 1, by, BLACK); plot(bx + 2, by, BLACK);
        plot(bx, by - 1, BLACK); plot(bx + 1, by - 1, BLACK);
        plot(bx, by + 2, BLACK); plot(bx + 1, by + 2, BLACK);
        plot(bx, by, WHITE); plot(bx + 1, by, WHITE);
        plot(bx, by + 1, WHITE); plot(bx + 1, by + 1, WHITE);
      } else {
        plot(bx, by, WHITE); plot(bx + 1, by, WHITE);
        plot(bx, by + 1, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deep_sea_rays_mono;
},
function(){
const meteor_shower_sky_mono = (() => {
  // 流星群の夜空 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square meteor-shower panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const base = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    const dens = 15.8 - v * 1.4;
    for (let x = x0; x <= x1; x++) {
      base[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }

  const stars = [];
  for (let i = 0; i < 36; i++) {
    stars.push([x0 + 5 + ((i * 53 + 11) % 114), y0 + 5 + ((i * 71 + 25) % 114), i % 16]);
  }
  const meteors = [
    [129, 23, 0],
    [97, 19, 16],
    [133, 60, 32]
  ];

  function plot(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    // Quiet distant twinkling stars
    for (const [sx, sy, del] of stars) {
      const ph = (t + del * 3) % 24;
      if (ph < 5) continue;
      plot(sx, sy, WHITE);
      if (ph > 18) { plot(sx + 1, sy, WHITE); plot(sx, sy + 1, WHITE); }
    }

    // Three staggered meteors sweeping upper-right -> lower-left (frame 0 shows meteor 1 mid-streak!)
    for (const [sx0, sy0, delay] of meteors) {
      const mt = (t + 10 + N - delay) % N;
      if (mt > 20) continue;
      const p = mt / 20;
      const hx = Math.round(sx0 - p * 96);
      const hy = Math.round(sy0 + p * 78);
      for (let i = 0; i <= 42; i++) {
        const tx = Math.round(hx + i * 1.15);
        const ty = Math.round(hy - i * 0.93);
        if (i <= 5) { plot(tx, ty, WHITE); plot(tx, ty + 1, WHITE); plot(tx + 1, ty, WHITE); }
        else if (i <= 18) { plot(tx, ty, WHITE); plot(tx, ty + 1, (i & 1) ? WHITE : BLACK); }
        else if (i <= 32 && (i & 1) === 0) plot(tx, ty, WHITE);
        else if (i % 3 === 0) plot(tx, ty, WHITE);
      }
      for (let i = -3; i <= 3; i++) { plot(hx + i, hy, WHITE); plot(hx, hy + i, WHITE); }
      plot(hx - 1, hy - 1, WHITE); plot(hx + 1, hy + 1, WHITE);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteor_shower_sky_mono;
},
function(){
const sakura_sky_breeze_mono = (() => {
  // 桜吹雪の春空 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless spring sky panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const skyBase = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    const dens = 6.8 - v * 4.5;
    for (let x = x0; x <= x1; x++) {
      skyBase[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }

  function plot(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * S + x] = col;
  }

  function drawCloud(cx, cy, kind) {
    const puffs = kind === 0
      ? [[0, 5, 37, 12], [7, 0, 21, 9]]
      : [[0, 7, 51, 14], [9, 0, 28, 12], [25, 5, 18, 9]];
    for (const [px, py, w, h] of puffs) {
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          if ((dy === 0 || dy === h - 1) && (dx <= 1 || dx >= w - 2)) continue;
          const x = cx + px + dx, y = cy + py + dy;
          if (x < x0 || x > x1 || y < y0 || y > y1) continue;
          let col = WHITE;
          if (dy === h - 1) col = BLACK;
          else if (dy >= h - 3 && bayer[y & 3][x & 3] < 4.5) col = BLACK;
          data[y * S + x] = col;
        }
      }
    }
  }

  const petals = [
    [23, 9, 0, 1], [55, 37, 8, 2], [101, 14, 16, 1], [124, 51, 24, 2],
    [41, 69, 32, 1], [87, 64, 40, 2], [115, 87, 12, 1], [69, 101, 20, 1],
    [18, 92, 28, 2], [110, 32, 36, 1], [37, 28, 4, 1], [78, 9, 14, 2],
    [51, 110, 42, 1], [97, 106, 6, 2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(skyBase);

    // Drifting stepped white spring clouds
    const cs = (t / N) * 156;
    for (const [bx, by, kind] of [[28 - cs, 32, 0], [92 - cs, 83, 1]]) {
      for (const sh of [-156, 0, 156]) {
        const px = Math.round(((bx % 156) + 156) % 156 - 23 + sh);
        if (px + 55 >= x0 && px <= x1) drawCloud(px, by, kind);
      }
    }

    // Swirling sakura petals drifting diagonally upper-right -> lower-left
    const SPAN = 124;
    for (let i = 0; i < petals.length; i++) {
      const [px0, py0, delay, sz] = petals[i];
      const u = ((t + delay) % N) / N;
      const rawX = ((px0 - u * SPAN) % SPAN + SPAN) % SPAN;
      const rawY = ((py0 + u * SPAN) % SPAN + SPAN) % SPAN;
      const x = Math.round(x0 + rawX + Math.sin(ph * 2 + i) * 4.0);
      const y = Math.round(y0 + rawY);
      const spin = Math.floor((t + i * 3) / 4) % 3;

      if (sz === 2) {
        if (spin === 0) {
          for (let dy = -1; dy <= 4; dy++) for (let dx = -1; dx <= 4; dx++) {
            const rim = dx === -1 || dx === 4 || dy === -1 || dy === 4;
            if ((dx === -1 || dx === 4) && (dy === -1 || dy === 4)) continue;
            plot(x + dx, y + dy, rim ? BLACK : WHITE);
          }
        } else if (spin === 1) {
          for (let dx = -1; dx <= 5; dx++) { plot(x + dx, y - 1, BLACK); plot(x + dx, y + 2, BLACK); }
          for (let dx = 0; dx <= 4; dx++) { plot(x + dx, y, WHITE); plot(x + dx, y + 1, WHITE); }
          plot(x - 1, y, BLACK); plot(x + 5, y, BLACK);
        } else {
          for (let dy = -1; dy <= 5; dy++) { plot(x - 1, y + dy, BLACK); plot(x + 2, y + dy, BLACK); }
          for (let dy = 0; dy <= 4; dy++) { plot(x, y + dy, WHITE); plot(x + 1, y + dy, WHITE); }
          plot(x, y - 1, BLACK); plot(x, y + 5, BLACK);
        }
      } else {
        plot(x - 1, y, BLACK); plot(x + 2, y, BLACK); plot(x, y - 1, BLACK); plot(x + 1, y + 2, BLACK);
        plot(x, y, WHITE); plot(x + 1, y, WHITE); plot(x, y + 1, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sakura_sky_breeze_mono;
},
function(){
const dawn_ocean_horizon_mono = (() => {
  // 朝焼けの水平線 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square dawn sunrise panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const hzY = 76;
  const cx = 77.5;
  const skyBase = new Uint32Array(S * S);

  for (let y = y0; y <= hzY; y++) {
    const v = (y - y0) / (hzY - y0);
    for (let x = x0; x <= x1; x++) {
      if (y === hzY) {
        skyBase[y * S + x] = Math.abs(x - cx) < 25 ? WHITE : BLACK;
        continue;
      }
      let dens = 8.4 - v * 7.2;
      const r = Math.hypot(x - cx, y - hzY);
      if (r < 21.5) dens = 0;
      else if (r < 28.5) dens = Math.max(0, dens - 3.2);
      skyBase[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(skyBase);

    // Calm receding ocean with shimmering golden sun reflection path & twinkling wavelets
    for (let y = hzY + 1; y <= y1; y++) {
      const dy = y - hzY;
      const v = dy / (y1 - hzY);
      const baseD = 7.6 + v * 7.2;
      const pathW = 10 + v * 22;
      const wave = Math.sin(dy * 0.38 - ph * 2) * 3.6;

      for (let x = x0; x <= x1; x++) {
        const dxPath = Math.abs(x - (cx + wave));
        const bv = bayer[y & 3][x & 3];
        if (dxPath < pathW) {
          const band = ((dy + t) % 7 < 3);
          if (dxPath < pathW * 0.52) {
            data[y * S + x] = band ? WHITE : (bv < 2.5 ? BLACK : WHITE);
          } else {
            data[y * S + x] = (band && Math.sin(x * 0.22 + dy * 0.48 + ph) > -0.2) ? WHITE : (bv < baseD ? BLACK : WHITE);
          }
        } else {
          const spark = Math.sin(x * 0.31 + y * 0.55 + ph) * Math.cos(x * 0.14 - ph);
          if (spark > 0.85 && dy % 4 < 2) data[y * S + x] = WHITE;
          else data[y * S + x] = bv < baseD ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dawn_ocean_horizon_mono;
},
function(){
const misty_forest_depth_mono = (() => {
  // 霧の森の奥行き 12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  // Frameless square misty forest panel: 124x124 (occ 79.5%)
  const x0 = 16, y0 = 16, x1 = 139, y1 = 139;
  const skyBase = new Uint32Array(S * S);

  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    const dens = 6.2 - v * 4.2;
    for (let x = x0; x <= x1; x++) {
      skyBase[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
    }
  }

  function drawPineRow(trees, baseY, dens, shimmerAmt) {
    for (const [tx, h, w] of trees) {
      for (let dy = 0; dy < h; dy++) {
        const y = baseY - h + dy;
        if (y < y0 || y > y1) continue;
        const tier = ((dy % 11) / 11);
        const hw = Math.round((dy / h) * w * (0.72 + tier * 0.42));
        for (let dx = -hw; dx <= hw; dx++) {
          const x = tx + dx;
          if (x < x0 || x > x1) continue;
          let d = dens;
          if (shimmerAmt > 0 && dy < 9 && Math.abs(dx) <= 2) d = Math.max(0, d - shimmerAmt * 7);
          else if (dx === -hw && dens > 12) d = 9; // crisp rim separating overlapping silhouettes
          data[y * S + x] = bayer[y & 3][x & 3] < d ? BLACK : WHITE;
        }
      }
      for (let y = Math.max(y0, baseY); y <= y1; y++) {
        for (let dx = -w; dx <= w; dx++) {
          const x = tx + dx;
          if (x >= x0 && x <= x1) data[y * S + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
        }
      }
    }
  }

  function drawMistBand(yMid, h, speedShift, t) {
    const off = (t / N) * 124 * speedShift;
    for (let dy = 0; dy < h; dy++) {
      const y = yMid + dy;
      if (y < y0 || y > y1) continue;
      const centerWeight = 1 - Math.abs(dy - (h - 1) / 2) / (h / 2 + 0.4);
      for (let x = x0; x <= x1; x++) {
        const wave = Math.sin((x - off) * 0.052 + dy * 0.25) * 0.5 + 0.5;
        const density = wave * centerWeight;
        if (density > 0.42 || (density > 0.24 && ((x + y) & 1) === 0)) {
          data[y * S + x] = WHITE;
        }
      }
    }
  }

  const row0 = [[28, 41, 11], [51, 51, 14], [76, 44, 12], [101, 53, 14], [124, 39, 11]];
  const row1 = [[23, 48, 14], [44, 58, 14], [67, 46, 14], [90, 60, 16], [117, 51, 14], [136, 44, 12]];
  const row2 = [[32, 55, 16], [60, 46, 14], [83, 58, 16], [110, 51, 16], [133, 46, 14]];
  const row3 = [[21, 48, 16], [48, 41, 16], [97, 46, 18], [126, 51, 16]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const farPulse = 0.25 + 0.25 * Math.sin(ph);
    data.set(skyBase);

    drawPineRow(row0, 78, 6.8, farPulse);
    drawMistBand(64, 12, 1, t);
    drawPineRow(row1, 99, 10.2, farPulse * 0.4);
    drawMistBand(85, 12, 2, t);
    drawPineRow(row2, 120, 13.4, 0);
    drawMistBand(106, 9, 1, t);
    drawPineRow(row3, 139, 15.8, 0);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_forest_depth_mono;
}
]);
