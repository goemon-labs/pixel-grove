window.pixelBatch("2201-8bit",[
function(){
const thunderstrike_8bit = (() => {
  // 雷撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#143082", // 1 deep indigo cobalt
    "#1d74e8", // 2 electric blue
    "#5ce1ff", // 3 bright cyan
    "#d4f7ff", // 4 pale ice
    "#ffffff", // 5 white core
    "#ffe95e"  // 6 spark yellow
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function seg(x0, y0, x1, y1, c, r) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const bx = Math.round(x0 + (x1 - x0) * f);
      const by = Math.round(y0 + (y1 - y0) * f);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= r) px(bx + dx, by + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const f1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.085, 2));
    const f2 = Math.exp(-Math.pow((u - 0.32) / 0.085, 2));
    const flash = Math.min(1, f1 + f2 * 0.94);
    const seed = Math.floor(t / 3) * 1.8;
    const cx = 10.5, cy = 16.5;

    // 1. 足元に広がる明確な楕円放電輪
    const ru = (u * 1.5) % 1;
    const rx = 4.2 + ru * 3.8;
    const ry = 1.6 + ru * 0.9;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      if (ru > 0.62 && Math.sin(a * 5 + t * 0.8) < (ru - 0.6) * 1.5) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = cy + Math.sin(a) * ry;
      const back = Math.sin(a) < 0;
      px(ex, ey + 0.5, 1);
      px(ex, ey, back ? 2 : (flash > 0.55 && i % 2 === 0 ? 5 : 3));
    }

    // 2. 太く鋭い垂直ジグザグ雷柱（暗青縁＋電撃青＋白芯）
    const ys = [2, 6, 9, 13, 16];
    const xs = [10, 12.5, 8.2, 12.2, 10.5];
    const pts = ys.map((y, i) => [
      i === 0 || i === ys.length - 1 ? xs[i] : xs[i] + Math.sin(seed + i * 2.2) * 0.6,
      y
    ]);

    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1, 2);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, 1);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], flash > 0.35 ? 5 : 3, 0);
      if (flash > 0.6) {
        seg(pts[i][0] - 0.5, pts[i][1], pts[i + 1][0] - 0.5, pts[i + 1][1], 4, 0);
      }
    }

    // 左右にシャープに割れる枝稲妻
    const forks = [[1, 1, 3.2, 2.5], [2, -1, 3.2, 2.5]];
    for (let b = 0; b < forks.length; b++) {
      const [idx, dir, dlx, dly] = forks[b];
      if (flash < 0.2 && (t + b * 5) % 8 > 4) continue;
      const [sx, sy] = pts[idx];
      seg(sx, sy, sx + dir * dlx, sy + dly, 2, 0);
      px(sx + dir * 1.4, sy + 1.0, flash > 0.4 ? 5 : 3);
    }

    // 3. 着弾点の閃光コア
    px(cx, cy, 5); px(cx - 1, cy, 4); px(cx + 1, cy, 4);
    px(cx, cy - 1, 5); px(cx - 1, cy - 1, 3); px(cx + 1, cy - 1, 3);

    // 4. 飛び散る火花
    for (let i = 0; i < 6; i++) {
      const life = (u * 2 + i * 0.17) % 1;
      const a = -Math.PI * 0.92 + (i / 5) * Math.PI * 0.84;
      const d = 3.2 + life * 4.8;
      px(cx + Math.cos(a) * d, cy - 1 + Math.sin(a) * d * 0.7, life < 0.35 ? 5 : life < 0.7 ? 6 : 2);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return thunderstrike_8bit;
},
function(){
const icepillar_8bit = (() => {
  // 氷柱の出現　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#1e4d94", // 1 deep glacial blue
    "#3695e3", // 2 glacier mid blue
    "#7ad8ff", // 3 cyan bright
    "#d4f7ff", // 4 frost sheen
    "#ffffff"  // 5 pure white glint
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function crystal(bx, by, h, hw, lean, glint) {
    if (h < 3) return;
    const ty = by - h;
    const shY = by - h * 0.60;
    for (let y = Math.floor(ty); y <= Math.ceil(by + 1); y++) {
      if (y < ty) continue;
      let w;
      if (y <= shY) w = hw * ((y - ty) / Math.max(1, shY - ty));
      else if (y <= by) w = hw * (1 - 0.1 * ((y - shY) / Math.max(1, by - shY)));
      else w = hw * 0.85 * (1 - (y - by) * 0.45);
      if (w < 0.25) continue;
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.round(cx - w);
      const xR = Math.round(cx + w);
      const fh = (by - y) / Math.max(1, h);
      const ridge = cx - w * 0.12;
      for (let x = xL; x <= xR; x++) {
        let c;
        if (x === xR && xR > xL + 1) c = 1;
        else if (x > ridge + w * 0.35) c = fh > 0.6 ? 2 : 1;
        else if (Math.abs(x - ridge) < 0.65) c = 5;
        else if (x === xL) c = fh > 0.45 ? 4 : 3;
        else c = fh > 0.45 ? 3 : 2;
        if (fh > 0.8 && x <= ridge + 0.6) c = 5;
        if (Math.abs(fh - glint) < 0.12 && x <= ridge + 0.6) c = 5;
        px(x, y, c);
      }
    }
    px(bx + lean * h, ty, 5);
  }

  function sparkle(x, y, big) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 5);
    if (big) {
      px(ix - 1, iy, 3); px(ix + 1, iy, 3);
      px(ix, iy - 1, 3); px(ix, iy + 1, 3);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let emerge;
    if (u < 0.22) emerge = 1.0 - 0.04 * Math.sin((u / 0.22) * Math.PI);
    else if (u < 0.62) {
      const p = (u - 0.22) / 0.40;
      emerge = 1.0 - 0.44 * (p * p * (3 - 2 * p));
    } else if (u < 0.80) emerge = 0.56 + 0.04 * Math.sin(((u - 0.62) / 0.18) * Math.PI);
    else {
      const p = (u - 0.80) / 0.20;
      emerge = 0.56 + 0.44 * (1 - Math.pow(1 - p, 3));
    }

    const baseY = 17;
    const gC = ((u * 2.1) + 0.55) % 1.2 - 0.1;
    const gL = ((u * 2.1) + 0.25) % 1.2 - 0.1;
    const gR = ((u * 2.1) + 0.85) % 1.2 - 0.1;

    // 3本がそれぞれハッキリ分離する配置
    crystal(5.2, baseY, 10.2 * Math.min(1, emerge * 1.04), 2.1, -0.22, gL);
    crystal(15.8, baseY, 9.2 * Math.min(1, emerge * 0.96 + 0.04), 2.0, 0.22, gR);
    crystal(10.5, baseY + 1, 14.2 * emerge, 2.7, 0.02, gC);

    // 根元の冷気粒
    px(4, baseY + 1, 4); px(17, baseY + 1, 4);
    px(7, baseY + 1, 3); px(14, baseY + 1, 3);

    // 舞い上がる白い結晶粒
    const motes = [
      [3, 8, 0.0], [18, 7, 0.22], [7, 3, 0.45], [14, 4, 0.68]
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph] = motes[i];
      const mu = (u + ph) % 1;
      sparkle(mx + Math.cos(mu * TAU + i) * 0.5, my + Math.sin(mu * TAU) * 1.0, Math.sin(mu * TAU) > 0.15);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return icepillar_8bit;
},
function(){
const poisonmist_8bit = (() => {
  // 毒霧　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#3a145c", // 1 dark violet
    "#732cb0", // 2 poison purple
    "#b85ce6", // 3 orchid light
    "#1e6138", // 4 deep moss
    "#3cb84c", // 5 venom green
    "#a4f24b", // 6 acid lime
    "#ebffad"  // 7 bubble gleam
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  const baseLobes = [
    { x: -5.2, y: 2.0, r: 2.5, ph: 0.0, g: 0 },
    { x: -3.2, y: -1.8, r: 2.8, ph: 1.2, g: 1 },
    { x: -0.6, y: 2.8, r: 2.7, ph: 2.3, g: 0 },
    { x: 1.2, y: -2.4, r: 2.9, ph: 3.1, g: 1 },
    { x: 3.6, y: 1.3, r: 2.8, ph: 4.1, g: 0 },
    { x: 5.5, y: 2.2, r: 2.1, ph: 5.0, g: 1 },
    { x: 4.2, y: -1.4, r: 2.2, ph: 2.6, g: 0 },
    { x: -0.5, y: 0.4, r: 3.0, ph: 0.7, g: 0 }
  ];

  const bubbles = [
    { x: -3.5, y0: 2.0, y1: -5.8, ph: 0.00 },
    { x: -0.2, y0: 2.5, y1: -6.5, ph: 0.25 },
    { x: 2.8, y0: 1.8, y1: -5.6, ph: 0.50 },
    { x: 4.8, y0: 1.2, y1: -4.2, ph: 0.75 },
    { x: 1.4, y0: 3.0, y1: -3.5, ph: 0.14 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, cy = 12.2;
    const lobes = baseLobes.map((l, i) => ({
      x: cx + l.x + Math.sin(ph + l.ph) * 0.65,
      y: cy + l.y + Math.cos(ph + l.ph * 1.2) * 0.55,
      r: l.r + Math.sin(ph * 2 + i) * 0.22,
      g: l.g
    }));

    const drift = u * 5.2;
    for (let y = 3; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        let best = -99, bi = 0;
        for (let i = 0; i < lobes.length; i++) {
          const l = lobes[i];
          const m = l.r - Math.hypot(x - l.x, y - l.y);
          if (m > best) { best = m; bi = i; }
        }
        if (best < 0) continue;
        const swirl = Math.sin((x - drift) * 0.72 + Math.sin(y * 0.6 + ph) * 1.3) +
                      Math.cos((y + x * 0.25) * 0.65 - ph) * 0.6;
        const green = swirl > 0.32 || (lobes[bi].g === 1 && swirl > -0.18);
        const ny = (y - 6) / 11;
        let c;
        if (green) c = (best < 0.65 || ny > 0.8) ? 4 : (swirl > 0.9 && ny < 0.6) ? 6 : 5;
        else c = (best < 0.65 || ny > 0.78) ? 1 : (ny < 0.36 && swirl < -0.3) ? 3 : 2;
        px(x, y, c);
      }
    }

    // 右へたなびく尾
    for (let k = 0; k < 2; k++) {
      const pu = (u + k * 0.5) % 1;
      const wx = cx + 6.0 + pu * 2.4;
      const wy = cy - 1.2 + k * 2.6 + Math.sin(pu * TAU) * 0.6;
      if (pu < 0.8) px(wx, wy, k === 1 ? 5 : 2);
      if (pu < 0.55) px(wx, wy - 1, k === 1 ? 6 : 3);
    }

    // 内側から浮かんで弾ける緑の泡
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = cx + b.x + Math.sin(bu * TAU + i) * 0.6 + bu * 0.9;
      const by = cy + b.y0 + (b.y1 - b.y0) * bu;
      if (bu < 0.78) {
        const big = bu > 0.42;
        px(bx, by, big ? 7 : 6);
        if (big) {
          px(bx + 1, by, 5);
          px(bx, by + 1, 5);
          px(bx + 1, by + 1, 4);
        }
      } else {
        const pop = (bu - 0.78) / 0.22;
        const r = 1.0 + pop * 1.1;
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * TAU + i * 0.4;
          px(bx + Math.cos(a) * r, by + Math.sin(a) * r, pop < 0.5 ? 7 : 6);
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return poisonmist_8bit;
},
function(){
const holylight_8bit = (() => {
  // 聖光　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#a86212", // 1 deep amber edge
    "#e09b1c", // 2 rich gold
    "#ffd84a", // 3 warm yellow gold
    "#fff1a6", // 4 soft cream
    "#ffffff"  // 5 pure white core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  const feathers = [
    { x: -2.4, ph: 0.05, d: 1 },
    { x: 2.2, ph: 0.30, d: -1 },
    { x: -0.6, ph: 0.52, d: 1 },
    { x: 2.8, ph: 0.72, d: -1 },
    { x: -2.8, ph: 0.88, d: 1 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5;
    const topY = 2, botY = 19;
    const breathe = Math.sin(ph) * 0.5 + 0.5;
    const sidePulse = Math.sin(ph * 2 + 0.7) * 0.5 + 0.5;

    // 1. 黄金と純白の光の柱（上下に軽く広がる砂時計形）
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const waist = 0.84 + 0.36 * Math.pow(ny, 1.8) + 0.25 * Math.pow(1 - ny, 2.0);
      const hw = Math.round((3.0 + breathe * 0.45) * waist);
      for (let x = Math.round(cx) - hw; x <= Math.round(cx) + hw; x++) {
        const rn = Math.abs(x - cx) / Math.max(1, hw);
        let c;
        if (rn < 0.32) c = 5;
        else if (rn < 0.62) c = ((x + y) & 1) === 0 ? 5 : 4;
        else if (rn < 0.86) c = 3;
        else c = 1;
        if ((y === topY || y === botY) && rn > 0.75) continue;
        px(x, y, c);
      }
    }

    // 2. 外側で明滅する淡い光の帯
    const ribbons = [
      { s: -1, dist: 5.5, y0: 4, y1: 16, p: 0.0 },
      { s: 1, dist: 5.5, y0: 3, y1: 17, p: 1.6 },
      { s: -1, dist: 7.4, y0: 7, y1: 14, p: 2.8 },
      { s: 1, dist: 7.4, y0: 6, y1: 15, p: 4.2 }
    ];
    for (let r = 0; r < ribbons.length; r++) {
      const cfg = ribbons[r];
      const glow = 0.5 + 0.5 * Math.sin(ph * 2 + cfg.p);
      const shrink = (1 - glow) * 1.8;
      const ys = Math.round(cfg.y0 + shrink), ye = Math.round(cfg.y1 - shrink);
      const rx = cx + cfg.s * cfg.dist;
      for (let y = ys; y <= ye; y++) {
        px(rx, y, glow > 0.55 ? 3 : 2);
        if (r < 2 && glow > 0.65 && y > ys && y < ye) px(rx - cfg.s, y, 4);
      }
    }

    // 3. 足元の黄金の輪
    const brx = 5.6 + sidePulse * 0.8;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      if (Math.sin(a) < -0.2 && i % 2 === 1) continue;
      px(cx + Math.cos(a) * brx, 18.2 + Math.sin(a) * 1.1, Math.sin(a) > 0.15 ? 2 : 1);
    }

    // 4. 柱の中を舞い上がる光の羽根粒
    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const fu = (u + f.ph) % 1;
      const fx = cx + f.x + Math.sin(fu * TAU * 1.5 + i) * 0.8;
      const fy = botY - 2 - fu * (botY - topY - 4);
      px(fx, fy, 5);
      px(fx + f.d, fy, 2);
      px(fx, fy + 1, 1);
    }

    // 外周のきらめき
    const stars = [[4, 5, 0.1], [17, 6, 0.4], [3, 13, 0.7], [18, 14, 0.9]];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, p] = stars[i];
      const on = Math.sin((u + p) * TAU) > 0.1;
      px(sx, sy, on ? 5 : 2);
      if (on) { px(sx - 1, sy, 2); px(sx + 1, sy, 2); }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return holylight_8bit;
},
function(){
const darkvortex_8bit = (() => {
  // 闇の渦　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#10061f", // 1 abyssal black-purple core
    "#2f1252", // 2 deep shadow purple
    "#5c2299", // 3 dark royal violet
    "#9c3cd9", // 4 vivid purple
    "#d87aff", // 5 eerie magenta rim
    "#f2d4ff"  // 6 lavender glint
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, cy = 10.5;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const coreR = 2.4 + pulse * 0.6;
    const maxR = 8.4;

    // 1. 内側へ巻き込む4本の暗紫の渦帯
    for (let arm = 0; arm < 4; arm++) {
      const baseA = (arm / 4) * TAU - ph;
      for (let s = 0; s <= 40; s++) {
        const p = s / 40;
        const r = maxR * (1 - p * 0.78);
        const a = baseA + p * 3.0;
        const sx = cx + Math.cos(a) * r;
        const sy = cy + Math.sin(a) * r;
        const th = 0.55 + Math.sin(p * Math.PI) * 0.9;
        const ri = Math.ceil(th);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > th) continue;
            let c;
            if (d < th * 0.4 && p > 0.25) c = (arm % 2 === 0 && p > 0.5) ? 5 : 4;
            else if (d < th * 0.75) c = p > 0.55 ? 4 : 3;
            else c = 2;
            if (p > 0.76 && d < th * 0.4 && pulse > 0.4) c = 6;
            px(sx + dx, sy + dy, c);
          }
        }
      }
    }

    // 2. 外縁から吸い込まれる細い影筋
    for (let k = 0; k < 6; k++) {
      const ku = (u * 1.5 + k / 6) % 1;
      const a0 = (k / 6) * TAU - ph + ku * 1.7;
      const r0 = 8.8 - ku * 5.0;
      for (let seg = 0; seg < 4; seg++) {
        const r = r0 - seg * 0.65;
        if (r < coreR + 0.5) continue;
        const a = a0 + seg * 0.16;
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, seg === 0 ? 5 : seg < 3 ? 3 : 2);
      }
    }

    // 3. 脈打つ黒紫の核
    const rOut = coreR + 1.1;
    const ri = Math.ceil(rOut);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut) continue;
        const a = Math.atan2(dy, dx) + ph * 1.5;
        if (d < coreR - 0.1) px(cx + dx, cy + dy, 1);
        else if (d < coreR + 0.45) px(cx + dx, cy + dy, Math.sin(a * 2) > 0.2 ? 6 : 5);
        else px(cx + dx, cy + dy, 3);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return darkvortex_8bit;
},
function(){
const magiccircle_8bit = (() => {
  // 魔法陣　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const cx = 11.5, cy = 11.5;
  const tiltY = 0.72;
  const PAL = [
    "",
    "#1c429c", // 1 cobalt blue
    "#308ef0", // 2 royal azure
    "#7ad8ff", // 3 bright cyan
    "#b06a14", // 4 deep gold bronze
    "#f2b022", // 5 arcane gold
    "#ffe866", // 6 radiant yellow
    "#ffffff"  // 7 vertex flash white
  ];
  const grid = new Uint8Array(S * S);

  function proj(r, a) {
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * tiltY];
  }

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }

  function ring(r, c) {
    const steps = Math.ceil(r * 9);
    for (let i = 0; i < steps; i++) {
      const [x, y] = proj(r, (i / steps) * TAU);
      px(x, y, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    // 1. すっきり抜けた二重輪（外：金、内：青）
    ring(9.5, 5);
    ring(7.1, 1);

    // 2. 外輪と内輪の間を時計回りに巡るドット紋様
    for (let i = 0; i < 6; i++) {
      const a = ph + (i / 6) * TAU;
      const [x, y] = proj(8.3, a);
      px(x, y, i % 2 === 0 ? 6 : 3);
    }

    // 3. 逆回転する六芒星（内側にしっかり透明な抜けを作る）
    const verts = [];
    for (let i = 0; i < 6; i++) {
      verts.push(proj(6.4, -ph + (i / 6) * TAU - Math.PI / 2));
    }
    for (let i = 0; i < 3; i++) {
      const a = verts[i * 2], b = verts[((i + 1) % 3) * 2];
      line(a[0], a[1], b[0], b[1], 5);
    }
    for (let i = 0; i < 3; i++) {
      const a = verts[1 + i * 2], b = verts[1 + ((i + 1) % 3) * 2];
      line(a[0], a[1], b[0], b[1], 2);
    }

    // 4. 中心の小さな核光
    px(cx, cy, Math.sin(ph * 2) > 0 ? 7 : 3);

    // 5. 六つの頂点光が順に明滅
    for (let i = 0; i < 6; i++) {
      const [vx, vy] = verts[i];
      const wave = Math.sin(ph * 2 - (i / 6) * TAU) * 0.5 + 0.5;
      px(vx, vy, wave > 0.68 ? 7 : wave > 0.4 ? 6 : 3);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return magiccircle_8bit;
},
function(){
const multislash_8bit = (() => {
  // 連続斬撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#1c3d7a", // 1 deep steel blue
    "#2d86e3", // 2 azure trail
    "#78e2ff", // 3 bright cyan
    "#d0ebfa", // 4 silver sheen
    "#ffffff"  // 5 pure white blade
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  const slashes = [
    { x0: 3, y0: 18, x1: 18, y1: 3, bow: -2.4, ph: 0.00 },
    { x0: 4, y0: 3, x1: 18, y1: 18, bow: 2.2, ph: 0.33 },
    { x0: 18, y0: 9, x1: 3, y1: 13, bow: -2.4, ph: 0.67 }
  ];

  function drawArc(sl, pulse) {
    const head = 0.84 + pulse * 0.16;
    const tail = (1 - pulse) * 0.12;
    const mx = (sl.x0 + sl.x1) * 0.5;
    const my = (sl.y0 + sl.y1) * 0.5;
    const dx = sl.x1 - sl.x0, dy = sl.y1 - sl.y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      if (s < tail || s > head) continue;
      const loc = (s - tail) / Math.max(0.1, head - tail);
      const t = s * 2 - 1;
      const arch = (1 - t * t) * sl.bow;
      const bx = mx + dx * 0.5 * t + nx * arch;
      const by = my + dy * 0.5 * t + ny * arch;
      const env = Math.sin(Math.pow(loc, 0.8) * Math.PI);
      const active = pulse > 0.5;
      if (env > 0.25) px(bx - nx * 0.7, by - ny * 0.7, active ? 2 : 1);
      px(bx, by, active ? 5 : 4);
      if (env > 0.55) px(bx + nx * 0.65, by + ny * 0.65, active ? 3 : 2);
    }

    if (pulse > 0.55) {
      const t = head * 2 - 1;
      const arch = (1 - t * t) * sl.bow;
      const tx = mx + dx * 0.5 * t + nx * arch;
      const ty = my + dy * 0.5 * t + ny * arch;
      px(tx, ty, 5);
      px(tx - 1, ty, 3); px(tx + 1, ty, 3);
      px(tx, ty - 1, 3); px(tx, ty + 1, 3);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < slashes.length; i++) {
      const dist = ((u - slashes[i].ph) % 1 + 1) % 1;
      const pulse = Math.pow(Math.max(0, Math.cos(dist * Math.PI)), 1.8) * 0.7 + 0.3;
      drawArc(slashes[i], pulse);
    }

    // 交点の閃光
    const cross = Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 2.2);
    const fl = cross > 0.5 ? 2 : 1;
    px(10.5, 10.5, 5);
    for (let k = -fl; k <= fl; k++) {
      px(10.5 + k, 10.5, Math.abs(k) < 2 ? 5 : 3);
      px(10.5, 10.5 + k, Math.abs(k) < 2 ? 5 : 3);
    }

    for (let i = 0; i < 4; i++) {
      const su = (u * 2 + i * 0.25) % 1;
      const a = (i / 4) * TAU + 0.5;
      const r = 3.8 + su * 4.2;
      px(10.5 + Math.cos(a) * r, 10.5 + Math.sin(a) * r, su < 0.45 ? 5 : 2);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return multislash_8bit;
},
function(){
const blastwave_8bit = (() => {
  // 爆発衝撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#6b151a", // 1 dark crimson
    "#cc2920", // 2 fiery red
    "#f5721d", // 3 blazing orange
    "#ffb42e", // 4 bright amber
    "#ffe861", // 5 lemon heat
    "#ffffff"  // 6 white core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.34) % 1;
    grid.fill(0);

    const cx = 10.5, cy = 10.5;
    let ringR, coreR, ringW, gather = 0;
    if (p < 0.72) {
      const k = p / 0.72;
      const ease = 1 - Math.pow(1 - k, 2.2);
      ringR = 2.6 + ease * 4.5;
      ringW = 1.6 * (1 - k * 0.5);
      coreR = 3.4 * (1 - k * 0.4);
    } else {
      const k = (p - 0.72) / 0.28;
      gather = k;
      ringR = 7.1 - k * 3.8;
      ringW = 0.85 * (1 - k * 0.3);
      coreR = 2.0 + k * 1.4;
    }

    // 1. 放射状に広がる熱い衝撃輪
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      const spike = Math.pow(Math.abs(Math.sin(a * 6 + 0.4)), 1.5) * (p < 0.72 ? 1.0 : 0.6);
      if (p > 0.56 && p < 0.84 && Math.sin(a * 8 + t * 0.45) < -0.25) continue;
      const r = ringR + spike;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      px(x, y, 2);
      px(x + Math.cos(a) * ringW * 0.55, y + Math.sin(a) * ringW * 0.55, 1);
      if (ringW > 0.7) {
        px(x - Math.cos(a) * ringW * 0.4, y - Math.sin(a) * ringW * 0.4, p < 0.5 ? 4 : 3);
      }
    }

    // 2. 白熱する放射状の中心核
    const maxCr = coreR + 1.5;
    const ri = Math.ceil(maxCr);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const rays = Math.pow(Math.abs(Math.cos(a * 4)), 3);
        const lim = coreR + rays * (gather > 0 ? 0.9 : 1.5);
        if (d > lim) continue;
        const f = d / Math.max(0.8, lim);
        const c = f < 0.38 ? 6 : f < 0.62 ? 5 : f < 0.82 ? 4 : 3;
        px(cx + dx, cy + dy, c);
      }
    }

    // 3. 四方へ散る火の粉
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.18;
      const d = p < 0.75 ? 3.0 + (p / 0.75) * 5.2 : 8.2 - ((p - 0.75) / 0.25) * 4.5;
      const sx = cx + Math.cos(a) * Math.min(8.4, d);
      const sy = cy + Math.sin(a) * Math.min(8.4, d);
      px(sx, sy, p < 0.45 ? 5 : p < 0.7 ? 3 : 2);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return blastwave_8bit;
},
function(){
const healaura_8bit = (() => {
  // 回復オーラ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#1a5e35", // 1 dark emerald (back ribbon)
    "#36bd4d", // 2 healing green
    "#9ef046", // 3 bright chartreuse
    "#deff99", // 4 pale yellow-green
    "#ffffff"  // 5 white sparkle core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ribbon(front, ph, off) {
    const cx = 10.5, topY = 3.2, botY = 18.8;
    for (let i = 0; i <= 60; i++) {
      const s = i / 60;
      const a = s * TAU * 1.65 - ph + off;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const rx = 6.2 - s * 1.8;
      const x = cx + Math.cos(a) * rx;
      const y = botY - s * (botY - topY);
      if (front) {
        px(x, y + 0.6, 2);
        px(x, y, s > 0.2 && s < 0.85 ? 4 : 3);
        if (s > 0.28 && s < 0.78) px(x, y - 0.5, 5);
      } else {
        px(x, y, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    ribbon(false, ph, 0);
    ribbon(false, ph, Math.PI);

    // 内側をふわりと昇る粒
    for (let i = 0; i < 4; i++) {
      const pu = (u + i / 4) % 1;
      const x = 10.5 + Math.sin(pu * TAU * 1.5 + i * 2.1) * 2.5;
      const y = 18 - pu * 14.5;
      px(x, y, 5);
    }

    ribbon(true, ph, 0);
    ribbon(true, ph, Math.PI);

    // 立ち昇る回復の星粒
    const motes = [[-5.6, 0.08], [5.8, 0.30], [-2.0, 0.55], [3.2, 0.78]];
    for (let i = 0; i < motes.length; i++) {
      const [ox, p] = motes[i];
      const mu = (u + p) % 1;
      const mx = 10.5 + ox * (1 - mu * 0.2);
      const my = 18 - mu * 15;
      px(mx, my, 5);
      if (mu > 0.25 && mu < 0.72) {
        px(mx - 1, my, 2); px(mx + 1, my, 2);
        px(mx, my - 1, 3); px(mx, my + 1, 2);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return healaura_8bit;
},
function(){
const levelupglow_8bit = (() => {
  // レベルアップ光　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#94500e", // 1 deep amber bronze
    "#d98718", // 2 radiant gold
    "#ffd242", // 3 bright blessing gold
    "#fff29e", // 4 pale lemon
    "#ffffff"  // 5 pure white flash
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function haloHalf(cy, rx, ry, front, flash) {
    for (let i = 0; i <= 44; i++) {
      const a = (i / 44) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const x = 10.5 + Math.cos(a) * rx;
      const y = cy + z * ry;
      if (front) {
        px(x, y + 0.65, 1);
        px(x, y, flash > 0.5 ? 5 : 3);
      } else {
        px(x, y, 2);
      }
    }
  }

  function star(x, y, big) {
    px(x, y, 5);
    if (big) {
      px(x - 1, y, 2); px(x + 1, y, 2);
      px(x, y - 1, 3); px(x, y + 1, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, topY = 2.5, botY = 18.8;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;

    const rings = [0, 1, 2].map(i => {
      const ru = (u + i / 3) % 1;
      return {
        y: botY - 1.5 - ru * (botY - topY - 3.6),
        rx: 6.4 + Math.sin(ru * Math.PI) * 1.0,
        ry: 1.6,
        flash: Math.pow(Math.max(0, Math.sin((ru - 0.35) * Math.PI)), 2)
      };
    });

    for (const r of rings) haloHalf(r.y, r.rx, r.ry, false, r.flash);

    // 黄金と白の垂直な光の柱
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const ny = (y - topY) / (botY - topY);
      const fade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((2.2 + pulse * 0.4) * (0.5 + 0.5 * fade));
      for (let x = Math.round(cx) - hw; x <= Math.round(cx) + hw; x++) {
        const rn = Math.abs(x - cx) / Math.max(1, hw);
        px(x, y, rn < 0.35 ? 5 : rn < 0.7 ? 4 : rn < 0.9 ? 3 : 2);
      }
    }

    for (const r of rings) haloHalf(r.y, r.rx, r.ry, true, r.flash);

    const stars = [[-6.0, 0.08], [6.2, 0.25], [-4.5, 0.52], [4.8, 0.72]];
    for (let i = 0; i < stars.length; i++) {
      const [ox, p] = stars[i];
      const su = (u + p) % 1;
      star(cx + ox, botY - 2 - su * (botY - topY - 4), su > 0.2 && su < 0.75 && i % 2 === 0);
    }

    star(cx, topY + 0.8, pulse > 0.4);

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return levelupglow_8bit;
}
]);
