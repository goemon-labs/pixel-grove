window.pixelBatch("2691-8bit",[
function(){
const starry_night_sky_8bit = (() => {
  // 満天の星空　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#0e1234", "#1b1646", "#2c1b58", "#42246c"];
  const MW_A = "#524a92", MW_B = "#8a80c6", MW_C = "#d0ccf6";
  const ST_W = "#ffffff", ST_B = "#b0e0ff", ST_Y = "#fff0b2";

  const tiny = [];
  for (let i = 0; i < 16; i++) {
    tiny.push([3 + ((i * 11 + 5) % 18), 3 + ((i * 7 + 3) % 18), i % 8, i % 3]);
  }
  const big = [[6, 5, 0], [16, 8, 12], [9, 15, 24]];

  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 1. Deep navy-to-purple sky + diagonal Milky Way dust band
    for (let y = 2; y <= 21; y++) {
      const bi = Math.min(3, Math.floor(((y - 2) / 19) * 4));
      for (let x = 2; x <= 21; x++) {
        const dMW = Math.abs((x - 2) * 0.72 + (y - 20) * 0.68 - 10 + Math.sin(x * 0.4) * 1.1);
        let col = SKY[bi];
        if (dMW < 3.4) {
          const den = 1 - dMW / 3.4;
          if (den > 0.65 && ((x + y) & 1)) col = MW_B;
          else if (den > 0.3 && ((x + y) & 1) === 0) col = MW_A;
          if (den > 0.8 && ((x * 5 + y * 7) % 7 === 0)) col = MW_C;
        }
        px(x, y, col);
      }
    }

    // 2. Twinkling small stars
    for (const [sx, sy, del, kind] of tiny) {
      const ph = (t + del * 3) % 24;
      px(sx, sy, ph < 5 ? MW_A : ph > 18 ? ST_W : (kind === 0 ? ST_W : kind === 1 ? ST_B : ST_Y));
    }

    // 3. Large cross-sparkling stars
    for (const [bx, by, del] of big) {
      const ph = (t + del) % 24;
      px(bx, by, ST_W);
      if (ph < 12) {
        px(bx - 1, by, ST_B); px(bx + 1, by, ST_B);
        px(bx, by - 1, ST_B); px(bx, by + 1, ST_B);
      }
    }

    // 4. Shooting star streaking top-right -> bottom-left (visible at frame 0)
    const mt = (t + 12) % N;
    if (mt < 22) {
      const p = mt / 22;
      const hx = Math.round(21 - p * 17);
      const hy = Math.round(3 + p * 12);
      for (let i = 0; i <= 5; i++) {
        const tx = Math.round(hx + i * 1.1);
        const ty = Math.round(hy - i * 0.8);
        px(tx, ty, i <= 1 ? ST_W : i <= 3 ? ST_B : MW_C);
      }
    }
    return canvas;
  };
})();
return starry_night_sky_8bit;
},
function(){
const sunset_sky_8bit = (() => {
  // 茜色の夕焼け空　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const TOP = [32, 46, 108], UMID = [108, 48, 108], CRIM = [204, 58, 72], ORG = [246, 134, 52], GOLD = [255, 224, 118];
  const CL_D = "#40223e", CL_M = "#7a304a", CL_RIM = "#f89256";
  const WRAP = 28;

  function mixHex(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t).toString(16).padStart(2, "0");
    const g = Math.round(a[1] + (b[1] - a[1]) * t).toString(16).padStart(2, "0");
    const bl = Math.round(a[2] + (b[2] - a[2]) * t).toString(16).padStart(2, "0");
    return "#" + r + g + bl;
  }
  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }
  function cloud(bx, by, w, rim) {
    for (let dx = 0; dx < w; dx++) {
      px(bx + dx, by, CL_D);
      if (dx > 0 && dx < w - 1) px(bx + dx, by + 1, rim ? CL_RIM : CL_M);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const glow = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    // 1. Smooth deep blue -> plum -> crimson -> orange -> glowing gold horizon
    for (let y = 2; y <= 21; y++) {
      const v = (y - 2) / 19;
      let base;
      if (v < 0.28) base = mixHex(TOP, UMID, v / 0.28);
      else if (v < 0.56) base = mixHex(UMID, CRIM, (v - 0.28) / 0.28);
      else if (v < 0.82) base = mixHex(CRIM, ORG, (v - 0.56) / 0.26);
      else base = mixHex(ORG, GOLD, ((v - 0.82) / 0.18) * (0.65 + glow * 0.35));

      for (let x = 2; x <= 21; x++) {
        let col = base;
        if (v > 0.72) {
          const d = Math.hypot((x - 11.5) / 9, (y - 21) / 4.5);
          if (d < 0.72 + glow * 0.2) col = d < 0.42 ? "#ffe888" : "#ffa848";
        }
        px(x, y, col);
      }
    }

    if ((t % 24) < 18) px(6, 4, "#e0e4ff");
    if (((t + 12) % 24) < 18) px(17, 5, "#e0e4ff");

    // 2. Sleek dark trailing cloud wisps drifting rightward
    const s1 = (t / N) * WRAP;
    const s2 = ((t * 2) / N) * WRAP;
    for (const [bx, by, w, rim] of [[3 + s1, 7, 8, false], [15 + s2, 11, 10, true], [7 + s1, 15, 7, true]]) {
      const raw = bx % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const x = Math.round(raw + sh);
        if (x + w >= 2 && x <= 21) cloud(x, by, w, rim);
      }
    }
    return canvas;
  };
})();
return sunset_sky_8bit;
},
function(){
const full_moon_night_8bit = (() => {
  // 満月の夜空　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY_D = "#0e1636", SKY_M = "#182452", HALO_1 = "#2c427a", HALO_2 = "#5470a8";
  const MOON_S = "#ccd4e4", MOON_M = "#f2f0d6", MOON_W = "#fffef2";
  const CL_D = "#2e3a5c", CL_M = "#4c5e86", CL_L = "#768ab2";
  const cx = 11.5, cy = 11.5;
  const stars = [[4, 4], [19, 5], [5, 18], [18, 19], [19, 13]];
  const WRAP = 28;

  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const breathe = Math.sin((t / N) * Math.PI * 2) * 0.7;

    // 1. Deep indigo sky + breathing lunar halo
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const r = Math.hypot(x - cx, y - cy);
        let col = y < 11 ? SKY_D : SKY_M;
        if (r < 6.4 + breathe) col = HALO_2;
        else if (r < 8.4 + breathe) col = ((x + y) & 1) ? HALO_2 : HALO_1;
        else if (r < 10.2 + breathe && ((x + y) & 1)) col = HALO_1;
        px(x, y, col);
      }
    }

    // Quiet stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      px(sx, sy, ((t + i * 7) % 24 < 6) ? HALO_2 : MOON_W);
    }

    // 2. Round glowing full moon with soft crater shading
    for (let y = 7; y <= 16; y++) {
      for (let x = 7; x <= 16; x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r > 4.6) continue;
        const c1 = Math.hypot(x - 10, y - 10) < 1.3;
        const c2 = Math.hypot(x - 13, y - 12) < 1.2;
        px(x, y, (c1 || c2) ? MOON_S : r < 3.4 ? MOON_W : MOON_M);
      }
    }

    // 3. Thin gray-blue night clouds drifting right in front of the moon
    const s = (t / N) * WRAP;
    for (const [bx, by, w] of [[3 + s, 9, 9], [16 + s, 13, 10]]) {
      const raw = bx % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const pxx = Math.round(raw + sh);
        if (pxx + w < 2 || pxx > 21) continue;
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const x = pxx + dx, y = by + dy;
            if ((dx === 0 || dx === w - 1) && dy === 0) continue;
            if (dy === 1 && ((x + y) & 1)) continue;
            const near = Math.hypot(x - cx, y - cy) < 5.2;
            px(x, y, dy === 0 ? (near ? MOON_S : CL_L) : (near ? CL_M : CL_D));
          }
        }
      }
    }
    return canvas;
  };
})();
return full_moon_night_8bit;
},
function(){
const cyber_city_skyline_8bit = (() => {
  // サイバー都市の遠景　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#120a2a", "#261244", "#401862", "#762672"];
  const B_FAR = "#20163a", B_NEAR = "#100e22", B_RIM = "#4e3076";
  const CYAN = "#4ee8fa", CYAN_D = "#206886";
  const PINK = "#fa60b8", PINK_D = "#7a2258", WHITE = "#fffcff";

  const far = [[2, 5, 9], [6, 9, 6], [11, 14, 8], [15, 18, 5], [19, 21, 10]];
  const near = [[2, 4, 12], [5, 8, 9], [9, 13, 7], [14, 17, 11], [18, 21, 8]];

  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 1. Dark purple night sky gradient
    for (let y = 2; y <= 21; y++) {
      const bi = Math.min(3, Math.floor(((y - 2) / 19) * 4));
      for (let x = 2; x <= 21; x++) px(x, y, SKY[bi]);
    }

    // 2. Small glowing craft flying rightward across upper sky
    const fx = Math.round(2 + ((t + 10) % N) / N * 22 - 1);
    const fy = 4 + (Math.sin((t / N) * Math.PI * 2) > 0.35 ? 1 : 0);
    px(fx, fy, WHITE); px(fx - 1, fy, CYAN); px(fx - 2, fy, PINK);

    // 3. Far silhouetted skyscrapers with dim cyan/pink lit panes
    for (const [x0, x1, top] of far) {
      for (let y = top; y <= 21; y++) {
        for (let x = x0; x <= x1; x++) {
          let col = y === top ? B_RIM : B_FAR;
          if (y > top && (y & 1) === 0 && (x & 1) === 1) {
            const h = x * 7 + y * 13;
            if ((h + Math.floor(t / 6)) % 4 !== 0) col = (h & 1) ? CYAN_D : PINK_D;
          }
          px(x, y, col);
        }
      }
    }

    // 4. Foreground skyscrapers with neon roof trims, antennas & flickering lights
    for (let i = 0; i < near.length; i++) {
      const [x0, x1, top] = near[i];
      if (i === 1 || i === 2 || i === 4) {
        const ax = (x0 + x1) >> 1;
        px(ax, top - 1, B_NEAR);
        px(ax, top - 2, ((t + i * 8) % 16 < 8) ? PINK : CYAN);
      }
      for (let y = top; y <= 21; y++) {
        for (let x = x0; x <= x1; x++) {
          let col = B_NEAR;
          if (y === top) col = (i & 1) ? PINK : CYAN;
          else if (x === x0) col = B_RIM;
          else if (y > top + 1 && (y & 1) === 0 && x > x0 && x < x1) {
            const h = x * 11 + y * 17 + i * 19;
            if ((h + Math.floor(t / 8)) % 3 !== 0) {
              const bright = (h + t) % 24 < 6;
              col = (h & 1) ? (bright ? WHITE : CYAN) : (bright ? WHITE : PINK);
            }
          }
          px(x, y, col);
        }
      }
    }
    return canvas;
  };
})();
return cyber_city_skyline_8bit;
},
function(){
const sea_of_clouds_8bit = (() => {
  // 朝焼けの雲海　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#3a8ad6", "#64b0e8", "#9cd2f4", "#f8ceba"];
  const CF_H = "#ffe0c6", CF_S = "#bc98ba";
  const CM_H = "#fff4e8", CM_M = "#f4c4ca", CM_S = "#9078a8";
  const FG_H = "#ffffff", FG_M = "#e2c4da", FG_S = "#6c5e8e";
  const GOLD = "#ffe484";

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const goldX = 3 + ((t + 10) % N) / N * 20;

    for (let y = 2; y <= 21; y++) {
      const bi = Math.min(3, Math.floor((Math.min(10, y - 2) / 11) * 4));
      for (let x = 2; x <= 21; x++) px(x, y, SKY[bi]);
    }

    // Lush rolling scalloped cumulus cloud-sea domes
    const layers = [
      [12, 1, 3.8, CF_H, CF_H, CF_S],
      [16, -2, 4.4, CM_H, CM_M, CM_S],
      [20, 3, 5.0, FG_H, FG_M, FG_S]
    ];
    for (let li = 0; li < layers.length; li++) {
      const [baseY, spd, r, cH, cM, cS] = layers[li];
      const scroll = (t / N) * 20 * spd;
      const bob = Math.sin(ph - li * 1.1) * 0.55;
      const step = r * 1.5;
      for (let x = 2; x <= 21; x++) {
        let crest = baseY + 1;
        for (let k = -2; k <= 7; k++) {
          const pcx = ((k * step + scroll) % 30 + 30) % 30 - 4;
          const dx = x - pcx;
          if (Math.abs(dx) < r) {
            crest = Math.min(crest, baseY + bob - Math.sqrt(r * r - dx * dx) * 0.72);
          }
        }
        const cyI = Math.max(8, Math.round(crest));
        const lit = Math.abs(x - goldX) < 2.6;
        for (let y = cyI; y <= 21; y++) {
          const dy = y - cyI;
          px(x, y, dy === 0 ? (lit ? GOLD : cH) : dy === 1 ? cM : cS);
        }
      }
    }
    return canvas;
  };
})();
return sea_of_clouds_8bit;
},
function(){
const deep_sea_rays_8bit = (() => {
  // 深海の光線　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SEA = ["#125c98", "#0f467c", "#0c3060", "#08122e"];
  const R1 = "#2c92c6", R2 = "#62d4ee", R3 = "#b0f4ff", WHITE = "#f2ffff";
  const rays = [[4, 2.0, 0.42, 0], [10, 2.6, 0.36, 1.8], [16, 1.9, 0.4, 3.6]];
  const bubbles = [[5, 0], [10, 14], [14, 28], [18, 40], [8, 22]];

  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (let y = 2; y <= 21; y++) {
      const v = (y - 2) / 19;
      const base = SEA[Math.min(3, Math.floor(v * 4))];
      for (let x = 2; x <= 21; x++) {
        let str = 0;
        for (const [rx0, rw, slope, off] of rays) {
          const c = rx0 + (y - 2) * slope + Math.sin(ph + off) * 0.9;
          const d = Math.abs(x - c);
          if (d < rw + v * 0.8) {
            str = Math.max(str, (1 - d / (rw + v * 0.8)) * (1 - v * 0.72));
          }
        }
        let col = str > 0.65 ? R3 : str > 0.4 ? R2 : str > 0.18 ? R1 : base;
        if (y === 2 && Math.sin(x * 0.9 + ph) > 0.2) col = R3;
        px(x, y, col);
      }
    }

    // Tiny white bubbles rising slowly
    for (const [bx0, del] of bubbles) {
      const bt = (t + del) % N;
      const by = Math.round(21 - (bt / N) * 18);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + del) * 0.6);
      px(bx, by, WHITE);
    }
    return canvas;
  };
})();
return deep_sea_rays_8bit;
},
function(){
const meteor_shower_sky_8bit = (() => {
  // 流星群の夜空　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#080a1c", "#0c122c", "#121a3e"];
  const ST_DIM = "#5c6c98", ST_W = "#ffffff", T_B = "#94daff", T_D = "#4076c2";

  const stars = [];
  for (let i = 0; i < 14; i++) {
    stars.push([3 + ((i * 9 + 5) % 18), 3 + ((i * 11 + 3) % 18), i % 8]);
  }
  const meteors = [[20, 4, 0], [15, 3, 16], [21, 9, 32]];

  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let y = 2; y <= 21; y++) {
      const bi = Math.min(2, Math.floor(((y - 2) / 19) * 3));
      for (let x = 2; x <= 21; x++) px(x, y, SKY[bi]);
    }

    for (const [sx, sy, del] of stars) {
      const ph = (t + del * 3) % 24;
      px(sx, sy, ph < 6 ? ST_DIM : ph > 18 ? ST_W : T_B);
    }

    // Three staggered blue-white meteors racing top-right -> bottom-left
    for (const [sx0, sy0, delay] of meteors) {
      const mt = (t + 10 + N - delay) % N;
      if (mt > 20) continue;
      const p = mt / 20;
      const hx = Math.round(sx0 - p * 16);
      const hy = Math.round(sy0 + p * 13);
      for (let i = 0; i <= 6; i++) {
        const tx = Math.round(hx + i * 1.1);
        const ty = Math.round(hy - i * 0.9);
        px(tx, ty, i <= 1 ? ST_W : i <= 3 ? T_B : T_D);
      }
      px(hx, hy, ST_W);
    }
    return canvas;
  };
})();
return meteor_shower_sky_8bit;
},
function(){
const sakura_sky_breeze_8bit = (() => {
  // 桜吹雪の春空　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#38a0ea", "#5cb8f6", "#88d0fc", "#a8dcff"];
  const CL_HI = "#ffffff", CL_SH = "#cbe0f2";
  // Soft unmistakable cherry-blossom pinks
  const PK_M = "#f48cb6", PK_H = "#ffc8de", PK_W = "#fff2f8";

  const petals = [
    [3, 2, 0, 1], [9, 6, 8, 2], [15, 3, 16, 1], [19, 9, 24, 2],
    [6, 12, 32, 1], [14, 11, 40, 2], [18, 15, 12, 1], [11, 17, 20, 1],
    [4, 16, 28, 2]
  ];
  const WRAP = 28;

  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }
  function cloud(bx, by, w) {
    for (let dx = 0; dx < w; dx++) {
      px(bx + dx, by + 2, CL_SH);
      if (dx > 0 && dx < w - 1) px(bx + dx, by + 1, CL_HI);
    }
    for (let dx = 2; dx < w - 2; dx++) px(bx + dx, by, CL_HI);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (let y = 2; y <= 21; y++) {
      const f = ((y - 2) / 19) * 3;
      const bi = Math.min(2, Math.floor(f));
      const next = (f - bi) > 0.68 || ((f - bi) > 0.34 && (y & 1) === 0);
      for (let x = 2; x <= 21; x++) px(x, y, SKY[next ? bi + 1 : bi]);
    }

    const cs = (t / N) * WRAP;
    for (const [bx, by, w] of [[6 - cs, 5, 6], [17 - cs, 13, 8]]) {
      const raw = ((bx % WRAP) + WRAP) % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const x = Math.round(raw + sh);
        if (x + w >= 2 && x <= 21) cloud(x, by, w);
      }
    }

    const span = 20;
    for (let i = 0; i < petals.length; i++) {
      const [px0, py0, del, sz] = petals[i];
      const u = ((t + del) % N) / N;
      const x = Math.round(2 + (((px0 - u * span) % span + span) % span) + Math.sin(ph * 2 + i) * 0.6);
      const y = Math.round(2 + (((py0 + u * span) % span + span) % span));
      const spin = Math.floor((t + i * 3) / 6) % 2;
      px(x, y, PK_W);
      if (sz === 2) {
        if (spin === 0) px(x + 1, y, PK_H);
        else px(x, y + 1, PK_M);
      } else {
        if (spin === 1) px(x + 1, y + 1, PK_M);
      }
    }
    return canvas;
  };
})();
return sakura_sky_breeze_8bit;
},
function(){
const dawn_ocean_horizon_8bit = (() => {
  // 朝焼けの水平線　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const SKY = ["#5880bc", "#b08aa4", "#e49498", "#ffe09c"];
  const SUN_HI = "#fffcdc", SUN_M = "#ffce62";
  const SEA = ["#765c86", "#2a4e80", "#1c3c6c", "#162e56"];
  const GOLD = "#ffda76", WHITE = "#fffce8";
  const hzY = 11, cx = 11.5;

  function px(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        let col;
        if (y < hzY) {
          col = SKY[Math.min(3, Math.floor(((y - 2) / (hzY - 2)) * 4))];
          const r = Math.hypot(x - cx, y - hzY);
          if (r < 4.2) col = r < 2.6 ? SUN_HI : SUN_M;
        } else if (y === hzY) {
          col = Math.abs(x - cx) < 5 ? SUN_HI : "#ffe09c";
        } else {
          const dy = y - hzY;
          const v = dy / (21 - hzY);
          col = SEA[Math.min(3, Math.floor(v * 4))];
          const pw = 1.6 + v * 3.6;
          const wave = Math.sin(dy * 1.1 - ph * 2) * 0.7;
          const dx = Math.abs(x - (cx + wave));
          if (dx < pw) {
            col = dx < pw * 0.55 && ((dy + (t >> 2)) % 2 === 0) ? WHITE : GOLD;
          } else if (Math.sin(x * 1.1 + y * 1.8 + ph) > 0.85 && (dy & 1) === 0) {
            col = WHITE;
          }
        }
        px(x, y, col);
      }
    }
    return canvas;
  };
})();
return dawn_ocean_horizon_8bit;
},
function(){
const misty_forest_depth_8bit = (() => {
  // 霧の森の奥行き　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  // Cool slate-blue sky dark enough to pop cleanly against #dee5f0
  const SKY_T = "#6d8fae", SKY_B = "#9ebac9";
  const MIST_1 = "#c8dbe6", MIST_W = "#f0f6fa";
  const L0 = "#5a7c8c", L1 = "#386064", L2 = "#204842", L3 = "#0e2622";

  const row0 = [[4, 6, 2], [9, 8, 2], [14, 7, 2], [19, 6, 2]];
  const row1 = [[3, 7, 2], [8, 9, 3], [13, 8, 2], [18, 9, 3]];
  const row2 = [[5, 8, 3], [11, 7, 2], [16, 9, 3]];
  const row3 = [[3, 7, 3], [9, 6, 3], [19, 8, 3]];

  function px(x, y, col) {
    if (x < 2 || x > 21 || y < 2 || y > 21) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }
  function pineRow(trees, baseY, col, glint) {
    for (const [tx, h, w] of trees) {
      for (let dy = 0; dy < h; dy++) {
        const y = baseY - h + dy;
        const hw = Math.round((dy / h) * w);
        for (let dx = -hw; dx <= hw; dx++) {
          px(tx + dx, y, (glint && dy === 0) ? MIST_W : col);
        }
      }
      for (let y = baseY; y <= 21; y++) {
        for (let dx = -w; dx <= w; dx++) px(tx + dx, y, col);
      }
    }
  }
  function mistBand(ym, speed, t) {
    const off = (t / N) * 20 * speed;
    for (let dy = 0; dy < 2; dy++) {
      for (let x = 2; x <= 21; x++) {
        const wave = Math.sin((x - off) * 0.45 + dy * 1.1);
        if (wave > 0.25) px(x, ym + dy, wave > 0.65 ? MIST_W : MIST_1);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const glint = Math.sin((t / N) * Math.PI * 2) > 0.45;

    for (let y = 2; y <= 21; y++) {
      const col = y < 7 ? SKY_T : SKY_B;
      for (let x = 2; x <= 21; x++) px(x, y, col);
    }

    pineRow(row0, 11, L0, glint);
    mistBand(9, 1, t);
    pineRow(row1, 14, L1, false);
    mistBand(12, 2, t);
    pineRow(row2, 18, L2, false);
    mistBand(16, 1, t);
    pineRow(row3, 21, L3, false);
    return canvas;
  };
})();
return misty_forest_depth_8bit;
}
]);
