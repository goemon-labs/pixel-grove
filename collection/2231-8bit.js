window.pixelBatch("2231-8bit",[
function(){
const waterblade_8bit = (() => {
  // 水流斬波　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#164c9c", // 1 deep translucent blue
    "#2c92e6", // 2 clear aqua water
    "#70d4ff", // 3 bright splash cyan
    "#cff7ff", // 4 pale frothy foam
    "#ffffff"  // 5 pure white blade crest
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  const bubbles = [
    { ox: -2.2, oy: -4.8, ph: 0.00 }, { ox: -3.8, oy: -1.6, ph: 0.22 },
    { ox: -2.6, oy: 1.6, ph: 0.44 },  { ox: -4.4, oy: 3.8, ph: 0.66 },
    { ox: -1.4, oy: 5.0, ph: 0.85 },  { ox: -5.0, oy: -3.2, ph: 0.35 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const lunge = Math.sin(ph) * 1.0 + 0.4;
    const cx = 10.2 + lunge, cy = 10.5;

    // 1. 右向きに湾曲した青い水の刃
    for (let i = 0; i <= 40; i++) {
      const s = i / 40;
      const a = -1.24 + s * 2.48;
      const r = 7.1;
      const bx = cx - 1.2 + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const env = Math.pow(Math.sin(s * Math.PI), 0.78);
      const th = 1.8 * env;
      for (let dy = -Math.ceil(th); dy <= Math.ceil(th); dy++) {
        for (let dx = -Math.ceil(th + 1); dx <= Math.ceil(th); dx++) {
          const d = Math.hypot(dx < 0 ? dx * 0.74 : dx, dy);
          if (d > th) continue;
          const eg = Math.cos(a) * dx + Math.sin(a) * dy;
          let c;
          if (eg > th * 0.42) c = 5;
          else if (eg > th * 0.12) c = Math.sin(s * 9 - ph * 3) > 0.2 ? 5 : 4;
          else if (dx < -th * 0.3) c = 1;
          else c = 2;
          px(bx + dx, by + dy, c);
        }
      }
    }

    // 2. 後ろに残る白い泡の軌跡
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = Math.max(2.5, cx + b.ox - bu * 3.0);
      const by = cy + b.oy + Math.sin(bu * TAU + i) * 0.6;
      if (bu < 0.78) {
        px(bx, by, 5);
        px(bx + 0.6, by + 0.5, 2);
      } else {
        px(bx - 0.8, by, 4); px(bx + 0.8, by, 4);
        px(bx, by - 0.8, 5); px(bx, by + 0.8, 3);
      }
    }

    // 先頭の飛沫
    for (let k = -1; k <= 1; k++) {
      const a = k * 0.45;
      px(cx + 6.3 * Math.cos(a) + 0.6, cy + 6.3 * Math.sin(a), k === 0 ? 5 : 4);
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
return waterblade_8bit;
},
function(){
const bubbleburst_8bit = (() => {
  // 泡の破裂　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#206ec4", // 1 crisp blue bubble rim
    "#6cc7f7", // 2 sky cyan sheen
    "#d4f7ff", // 3 icy inner glow
    "#f5a8d1", // 4 pale pink iridescence
    "#ffffff"  // 5 pure white glint & pop
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function bubble(cx, cy, r) {
    const ri = Math.ceil(r + 0.3);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r || d < r - 1.05) continue;
        const pink = dx > 0.3 && dy > 0.2;
        px(cx + dx, cy + dy, pink ? 4 : (dx < -0.2 && dy < -0.2 ? 3 : 1));
      }
    }
    px(cx - r * 0.42, cy - r * 0.42, 5);
    if (r >= 2.2) px(cx + r * 0.4, cy + r * 0.4, 5);
  }

  function pop(cx, cy, r, k) {
    const rr = r * (0.85 + k * 0.42);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, i % 2 === 0 ? 5 : 4);
    }
  }

  // f=0でも5つの丸い泡が互いに重ならず散って見える配置
  const bubbles = [
    { x: 6.2, r: 2.5, ph: 0.72, yb: 17.0, yt: 5.2 },
    { x: 15.2, r: 2.7, ph: 0.50, yb: 17.0, yt: 5.6 },
    { x: 11.2, r: 2.1, ph: 0.10, yb: 17.2, yt: 6.2 },
    { x: 5.5, r: 2.0, ph: 0.26, yb: 17.2, yt: 7.4 },
    { x: 15.4, r: 2.1, ph: 0.90, yb: 17.2, yt: 6.8 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = b.x + Math.sin(bu * TAU * 1.5 + i * 1.7) * 0.55;
      if (bu < 0.78) {
        const rise = bu / 0.78;
        const by = b.yb + (b.yt - b.yb) * rise;
        const grow = 0.86 + 0.14 * Math.sin(Math.min(1, rise * 1.2) * Math.PI * 0.5);
        bubble(bx, by, b.r * grow);
      } else {
        pop(bx, b.yt, b.r, (bu - 0.78) / 0.22);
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
return bubbleburst_8bit;
},
function(){
const tsunamisurge_8bit = (() => {
  // 大波のうねり　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#123075", // 1 deep ocean shadow
    "#2060bd", // 2 rich tidal blue
    "#47a6eb", // 3 bright sea cyan
    "#b0e6ff", // 4 pale seafoam crest
    "#ffffff"  // 5 white wave foam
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

    const surge = Math.sin(ph) * 0.85;
    const swell = Math.sin(ph) * 0.7;

    // 1. 大きく巻き込んで押し寄せる大波の体
    for (let y = 4; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        const lx = x - surge;
        const backSlope = 17.5 - 10.5 * Math.pow(Math.max(0, Math.min(1, (lx - 2.5) / 11)), 1.35);
        const botY = 17.8 - Math.pow(Math.max(0, lx - 12) / 5, 2) * 1.2;
        if (y > botY) continue;
        const hollow = Math.hypot((lx - 15.2) * 0.85, y - (13.0 - swell * 0.4));
        const inBody = (y >= backSlope - swell * 0.4) && (lx <= 14.8) && (hollow >= 3.8 || lx < 11.2);
        const crestD = Math.hypot((lx - 13.5) * 0.9, y - (7.4 - swell * 0.6));
        const inHook = crestD <= 4.3 && (y <= 10.8 || lx >= 11.2) && hollow >= 2.6;
        if (!inBody && !inHook) continue;
        if (lx < 4.5 && y > 15 && Math.hypot(lx - 5, y - 15) > 2.8) continue;

        let c;
        if (y > 16.2) c = 1;
        else if (hollow < 4.7 && lx > 10.5) c = 1;
        else if (y < backSlope + 1.0 && lx > 6.5) c = 3;
        else if (Math.sin((y - backSlope) * 1.1 + lx * 0.4 - ph * 2) > 0.65) c = 3;
        else c = 2;
        px(x, y, c);
      }
    }

    // 2. 右上に巻く白い泡の波頭
    const crest = [
      [9.2 + surge, 8.2 - swell], [11.2 + surge, 6.5 - swell],
      [13.4 + surge, 5.6 - swell], [15.6 + surge, 6.5 - swell],
      [17.0 + surge, 8.2 - swell], [17.2 + surge, 9.8 - swell],
      [16.0 + surge, 11.0 - swell]
    ];
    for (let i = 0; i < crest.length; i++) {
      const [ox, oy] = crest[i];
      const w = Math.sin(ph * 2 + i) * 0.35;
      px(ox, oy + w + 0.6, 4);
      px(ox, oy + w, 5);
      px(ox + 0.5, oy + w - 0.5, 5);
    }

    // 波底の白い泡
    for (let i = 0; i < 5; i++) {
      const fx = 4 + i * 1.9 + Math.sin(ph * 2 + i) * 0.4;
      px(fx, 17, 5);
      px(fx + 0.5, 17.5, 3);
    }

    // 右へ散る飛沫
    for (let i = 0; i < 6; i++) {
      const su = (u * 1.5 + i / 6) % 1;
      const sx = 15.8 + surge + su * 3.0;
      const sy = 6.2 - swell + i * 0.8 - Math.sin(su * Math.PI) * 1.6 + su * su * 4.2;
      px(sx, sy, su < 0.5 ? 5 : 4);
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
return tsunamisurge_8bit;
},
function(){
const windblades_8bit = (() => {
  // かまいたち　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#1c6b4d", // 1 shaded wind jade
    "#47ba7d", // 2 crisp mint wind
    "#9ef0ba", // 3 pale emerald blade
    "#ffffff"  // 4 pure white flash
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function sickle(cx, cy, sc, flash) {
    const r = 4.3 * sc;
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const a = -1.18 + s * 2.36;
      const x = cx - 1.2 * sc + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 0.88;
      const w = Math.sin(s * Math.PI);
      if (w < 0.25) continue;
      px(x - 0.5, y, 1);
      px(x, y, w > 0.65 && flash > 0.35 ? 4 : 2);
      if (w > 0.55) px(x + 0.6, y, flash > 0.4 ? 4 : 3);
    }
    // 後ろに引く風の軌跡線
    for (let k = -1; k <= 1; k++) {
      const ty = cy + k * (1.8 * sc);
      const x1 = cx + (k === 0 ? 1.5 : 0) * sc;
      const x0 = Math.max(2, x1 - (4.5 + (k === 0 ? 2 : 0)) * sc);
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < x0 + 1.5 && (x & 1) === 0) continue;
        px(x, ty, x > x1 - 2 ? 4 : 3);
      }
    }
  }

  const blades = [
    { oy: -5.4, ox: -2.5, sc: 0.92, ph: 0.00 },
    { oy: 0.0, ox: 2.5, sc: 1.12, ph: 0.33 },
    { oy: 5.4, ox: -1.0, sc: 0.88, ph: 0.67 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const bu = (u + b.ph) % 1;
      const xs = Math.sin(bu * TAU) * 2.8 + (bu - 0.5) * 2.4;
      const cx = Math.max(5.5, Math.min(16.0, 10.5 + b.ox + xs * 0.65));
      const flash = Math.pow(Math.sin(bu * Math.PI), 2);
      sickle(cx, 10.5 + b.oy, b.sc, flash);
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
return windblades_8bit;
},
function(){
const featherflurry_8bit = (() => {
  // 羽根吹雪　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#a87828", // 1 warm gold back
    "#ebc95b", // 2 pale golden vane
    "#8daac7", // 3 cool white feather shadow
    "#fff4c7", // 4 warm cream
    "#ffffff"  // 5 pure white feather
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  // ふっくら斜め羽根シルエット（表：白＋青灰影、裏：淡金＋茶金）
  function feather(cx, cy, gold) {
    const x = Math.round(cx), y = Math.round(cy);
    if (gold) {
      px(x - 2, y + 1, 1);
      px(x - 1, y, 2); px(x, y, 4); px(x + 1, y, 2);
      px(x, y - 1, 4); px(x + 1, y - 1, 2);
      px(x - 1, y + 1, 1); px(x, y + 1, 1);
    } else {
      px(x - 2, y + 1, 3);
      px(x - 1, y, 5); px(x, y, 5); px(x + 1, y, 5);
      px(x, y - 1, 5); px(x + 1, y - 1, 5);
      px(x - 1, y + 1, 3); px(x, y + 1, 3);
    }
  }

  const feathers = [
    { ph: 0.00, oy: -4.2 }, { ph: 0.17, oy: 2.8 }, { ph: 0.33, oy: -0.6 },
    { ph: 0.50, oy: 4.5 },  { ph: 0.67, oy: -4.6 }, { ph: 0.83, oy: 1.2 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const motes = [[5, 6, 0.1], [11, 4, 0.3], [16, 7, 0.5], [7, 15, 0.7], [14, 16, 0.9]];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, p] = motes[i];
      if (Math.sin((u + p) * TAU * 2) > 0.1) {
        px(mx, my, 5);
        px(mx, my + 1, 2);
      }
    }

    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const fu = (u + f.ph) % 1;
      const x = 4.2 + fu * 13.0;
      const y = 10.5 + f.oy + Math.sin(fu * TAU * 1.2 - ph + i) * 1.4;
      feather(x, y, Math.cos(ph + i * 1.15) < 0);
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
return featherflurry_8bit;
},
function(){
const leafstorm_8bit = (() => {
  // 木の葉の嵐　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#1e6329", // 1 dark leaf shade
    "#36a840", // 2 vivid emerald leaf
    "#8ae043", // 3 bright chartreuse
    "#d4ffaa", // 4 pale lime glint
    "#ffffff"  // 5 white wind swirl
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function leaf(cx, cy, ang, bright) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const nx = -sn, ny = cs;
    px(cx - cs * 1.1, cy - sn * 1.1, 1);
    px(cx, cy, bright ? 3 : 2);
    px(cx + cs * 1.0, cy + sn * 1.0, bright ? 4 : 3);
    px(cx + nx * 0.75, cy + ny * 0.75, bright ? 3 : 1);
  }

  const leaves = [];
  for (let i = 0; i < 10; i++) {
    leaves.push({
      a0: (i / 10) * TAU,
      rOff: ((i % 3) - 1) * 1.4,
      bright: i % 2 === 0,
      spin: i % 2 === 0 ? 2 : -2
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, cy = 10.5;

    // 1. 細い白風の弧
    for (let arc = 0; arc < 3; arc++) {
      const a0 = ph + (arc / 3) * TAU;
      for (let s = 0; s <= 10; s++) {
        const f = s / 10;
        const a = a0 + f * 0.85;
        px(cx + Math.cos(a) * (5.8 + arc * 0.6), cy + Math.sin(a) * (4.6 + arc * 0.5), f > 0.2 && f < 0.8 ? 5 : 4);
      }
    }
    // 中央を走る風筋
    for (let s = 0; s <= 12; s++) {
      const f = s / 12;
      px(6.8 + f * 7.5, 10.5 + Math.sin(f * TAU - ph * 2) * 1.5, f > 0.2 && f < 0.8 ? 5 : 4);
    }

    // 2. くるりと円を描いて巡る木の葉
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const a = lf.a0 + ph;
      const rx = 6.5 + lf.rOff, ry = 5.2 + lf.rOff * 0.75;
      leaf(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a + ph * lf.spin, lf.bright);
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
return leafstorm_8bit;
},
function(){
const rockeruption_8bit = (() => {
  // 岩石隆起　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#3d2c24", // 1 deep shaded rock
    "#6b5142", // 2 dark brown-gray stone
    "#9c7b64", // 3 mid rock facet
    "#c9a98b", // 4 lit bevel / dust
    "#e8d4b7"  // 5 sunlit dust puff
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function spire(bx, by, h, hw, lean) {
    if (h < 3) return;
    const ty = by - h;
    for (let y = Math.round(ty); y <= Math.round(by + 1); y++) {
      const f = (y - ty) / Math.max(1, by - ty);
      const w = y <= by ? hw * Math.pow(f, 0.72) : hw * 0.7;
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.round(cx - w), xR = Math.round(cx + w);
      const ridge = cx - w * 0.1;
      for (let x = xL; x <= xR; x++) {
        let c;
        if (x === xR) c = 1;
        else if (x < ridge) c = (f < 0.45 || x === xL) ? 4 : 3;
        else c = 2;
        px(x, y, c);
      }
    }
    px(bx + lean * h, ty, 4);
  }

  function puff(cx, cy, r) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) px(cx + dx, cy + dy, dy < 0 ? 5 : 4);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let emerge;
    if (u < 0.28) emerge = 1.0 - 0.04 * Math.sin((u / 0.28) * Math.PI);
    else if (u < 0.68) {
      const k = (u - 0.28) / 0.40;
      emerge = 1.0 - 0.42 * (k * k * (3 - 2 * k));
    } else if (u < 0.82) emerge = 0.58;
    else {
      const k = (u - 0.82) / 0.18;
      emerge = 0.58 + 0.42 * (1 - Math.pow(1 - k, 3));
    }

    const by = 17;
    // 奥の土煙
    puff(5.5, by - (1 - emerge), 1.9 + Math.sin(u * TAU) * 0.3);
    puff(16.0, by - (1 - emerge), 1.8 + Math.cos(u * TAU) * 0.3);

    // 3本の鋭い岩柱
    spire(6.2, by, 9.8 * emerge, 2.5, -0.2);
    spire(15.0, by, 8.6 * emerge, 2.3, 0.22);
    spire(10.5, by + 0.5, 14.2 * emerge, 3.2, 0.02);

    // 手前の土煙
    puff(6.8, by + 0.8, 1.5);
    puff(14.4, by + 0.8, 1.5);
    puff(10.5, by + 1.0, 1.6);

    // 跳ねる石片
    const pebbles = [
      { ox: -4.5, sp: -2.6, h: 7.5, ph: 0.0 }, { ox: 4.5, sp: 2.8, h: 8.2, ph: 0.15 },
      { ox: -2.0, sp: -3.5, h: 9.2, ph: 0.38 }, { ox: 2.5, sp: 3.2, h: 7.0, ph: 0.60 }
    ];
    for (const pb of pebbles) {
      const pu = (u + pb.ph) % 1;
      const x = 10.5 + pb.ox + pb.sp * pu;
      const y = by - 2 - 4 * pb.h * pu * (1 - pu);
      px(x, y, 3);
      px(x + 0.6, y + 0.5, 1);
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
return rockeruption_8bit;
},
function(){
const sandstorm_8bit = (() => {
  // 砂嵐の渦　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#784f22", // 1 dusty brown shadow
    "#ba823c", // 2 rich ochre wind band
    "#e3b464", // 3 warm pale sand
    "#fadfa0", // 4 bright sunlit dust
    "#fff6d6"  // 5 fine sand glint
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
    const ph = u * TAU;
    grid.fill(0);

    // 1. うねる黄土色の風の帯
    const bands = [
      { cy: 6.0, amp: 1.2, p: 0.0 },
      { cy: 9.2, amp: 1.5, p: 1.5 },
      { cy: 12.6, amp: 1.5, p: 3.1 },
      { cy: 15.8, amp: 1.1, p: 4.5 }
    ];
    for (let b = 0; b < bands.length; b++) {
      const bn = bands[b];
      for (let i = 0; i <= 32; i++) {
        const s = i / 32;
        const x = 2.6 + s * 16.4;
        const y = bn.cy + Math.sin(s * TAU * 1.1 - ph * 2 + bn.p) * bn.amp;
        const env = Math.sin(s * Math.PI);
        px(x, y + 0.6, 1);
        if (env > 0.25) px(x, y, 2);
        if (env > 0.55) px(x, y - 0.5, b % 2 === 0 ? 4 : 3);
      }
    }

    // 2. 流れ抜ける砂煙のかたまり
    for (let i = 0; i < 3; i++) {
      const pu = (u + i / 3) % 1;
      const x = 3.8 + pu * 14.0;
      const y = 8.4 + (i % 2) * 4.5 + Math.sin(pu * TAU + i) * 1.0;
      const r = Math.sin(pu * Math.PI) * 1.7;
      if (r < 0.5) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, dy < 0 ? 4 : 2);
        }
      }
    }

    // 3. 左から右へ疾走する細かい砂粒
    for (let i = 0; i < 16; i++) {
      const gu = (u * 2 + i / 16) % 1;
      const gx = 2.6 + gu * 16.2;
      const gy = 4.2 + ((i * 7) % 13) + Math.sin(gu * TAU * 1.5 - ph + i) * 0.9;
      px(gx, gy, i % 4 === 0 ? 5 : i % 2 === 0 ? 4 : 3);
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
return sandstorm_8bit;
},
function(){
const thornbind_8bit = (() => {
  // 茨の拘束　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#184726", // 1 dark briar shadow
    "#2c853f", // 2 deep forest vine
    "#66cc62", // 3 lit vine ridge
    "#b0ed93", // 4 sharp thorn highlight
    "#8a192a", // 5 dark crimson bud
    "#de2f46", // 6 vivid red rosebud
    "#ff8c99"  // 7 bud rim highlight
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function bud(cx, cy, open) {
    const ix = Math.round(cx), iy = Math.round(cy);
    px(ix, iy, 6);
    px(ix, iy + 1, 5);
    px(ix - 1, iy, open > 0.35 ? 7 : 5);
    px(ix + 1, iy, open > 0.35 ? 7 : 5);
    if (open > 0.35) px(ix, iy - 1, 7);
  }

  function vine(front, ph, tight, open, off) {
    const rxBase = 6.6 - tight * 1.2;
    for (let i = 0; i <= 56; i++) {
      const s = i / 56;
      const a = s * TAU * 1.85 + off + Math.sin(ph) * 0.25;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const rx = rxBase * (0.74 + 0.26 * Math.sin(s * Math.PI));
      const x = 10.5 + Math.cos(a) * rx;
      const y = 18.2 - s * 15.0;
      if (front) {
        px(x, y + 0.55, 1);
        px(x, y, 2);
        if (i % 2 === 0) px(x, y - 0.4, 3);
      } else {
        px(x, y, 1);
      }
      if (i > 4 && i < 52 && i % 10 === 0) {
        const dx = Math.cos(a);
        px(x + dx * 1.2, y - 0.4, 4);
      }
      if (front && off === 0 && (i === 12 || i === 42)) bud(x, y - 1.0, open);
      if (front && off > 0 && i === 27) bud(x, y - 1.0, open);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const tight = Math.sin(ph) * 0.5 + 0.5;
    const open = Math.pow(tight, 1.3);

    vine(false, ph, tight, open, 0);
    vine(false, ph, tight, open, Math.PI);
    vine(true, ph, tight, open, 0);
    vine(true, ph, tight, open, Math.PI);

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
return thornbind_8bit;
},
function(){
const sunbeam_8bit = (() => {
  // 閃光照射　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#b07419", // 1 deep amber golden edge
    "#eba826", // 2 rich sunlight gold
    "#ffd952", // 3 bright warm ray
    "#fff4b8", // 4 pale cream
    "#ffffff"  // 5 pure white sun core & dust
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  const motes = [
    { s: 0.20, p: -0.6, ph: 0.0 }, { s: 0.38, p: 1.3, ph: 0.25 },
    { s: 0.56, p: -1.6, ph: 0.5 }, { s: 0.72, p: 1.0, ph: 0.75 },
    { s: 0.48, p: 0.2, ph: 0.38 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const breath = Math.sin(ph) * 0.5 + 0.5;
    const x0 = 17.5, y0 = 4.2, x1 = 4.0, y1 = 17.5;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;

    for (let i = 0; i <= 28; i++) {
      const s = i / 28;
      const bx = x0 + dx * s, by = y0 + dy * s;
      const hw = (1.6 + s * 4.2) * (0.94 + breath * 0.1);
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw) continue;
        const rn = Math.abs(k) / Math.max(0.8, hw);
        const wx = bx + nx * k, wy = by + ny * k;
        if (s > 0.85 && rn > 0.7 && ((Math.round(wx) + Math.round(wy)) & 1) === 1) continue;
        let c;
        if (rn < 0.32 + breath * 0.08 && s < 0.85) c = 5;
        else if (rn < 0.62) c = 4;
        else if (rn < 0.84) c = 3;
        else c = 1;
        px(wx, wy, c);
      }
    }

    // 右上の光源フレア
    const fr = 1.4 + breath * 0.5;
    for (let dy0 = -2; dy0 <= 2; dy0++) {
      for (let dx0 = -2; dx0 <= 2; dx0++) {
        const d = Math.hypot(dx0, dy0);
        if (d > fr + 0.5) continue;
        px(x0 + dx0, y0 + dy0, d < fr * 0.55 ? 5 : d < fr * 0.9 ? 4 : 2);
      }
    }
    px(x0 - 2, y0, 3); px(x0, y0 + 2, 3);

    // ゆっくり舞う白い塵粒
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u + m.ph) % 1;
      const ms = Math.max(0.12, Math.min(0.88, m.s + Math.sin(mu * TAU) * 0.08));
      const mp = m.p + Math.cos(mu * TAU + i) * 0.6;
      px(x0 + dx * ms + nx * mp, y0 + dy * ms + ny * mp, 5);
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
return sunbeam_8bit;
}
]);
