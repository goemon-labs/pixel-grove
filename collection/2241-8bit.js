window.pixelBatch("2241-8bit",[
function(){
const starfall_8bit = (() => {
  // 星屑の雨　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#bd7814", // 1 deep amber star shade
    "#f7c62d", // 2 radiant gold
    "#fff096", // 3 pale gold twinkle
    "#206ec7", // 4 rich azure star shade
    "#6cd4ff", // 5 bright aqua star
    "#ffffff"  // 6 pure white core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function star(cx, cy, big, gold, tw) {
    const cEdge = gold ? 1 : 4;
    const cMid = gold ? 2 : 5;
    px(cx, cy, tw > 0.3 ? 6 : cMid);
    if (big) {
      px(cx - 1, cy, cMid); px(cx + 1, cy, cMid);
      px(cx, cy - 1, cMid); px(cx, cy + 1, cMid);
      px(cx, cy + 1, cEdge);
      px(cx - 1, cy - 1, gold ? 3 : 6);
      px(cx + 1, cy + 1, cEdge);
    } else {
      px(cx + 1, cy, cEdge);
      px(cx, cy + 1, cEdge);
    }
  }

  const stars = [
    { x0: 14.5, y0: 3.0, d: 12.2, b: 1, g: 1, ph: 0.00 },
    { x0: 18.2, y0: 5.8, d: 12.6, b: 0, g: 0, ph: 0.14 },
    { x0: 10.6, y0: 2.8, d: 9.8, b: 1, g: 0, ph: 0.29 },
    { x0: 17.0, y0: 9.5, d: 11.4, b: 1, g: 1, ph: 0.43 },
    { x0: 12.8, y0: 6.2, d: 10.8, b: 0, g: 1, ph: 0.56 },
    { x0: 18.8, y0: 3.8, d: 15.2, b: 1, g: 0, ph: 0.69 },
    { x0: 15.2, y0: 12.0, d: 8.8, b: 0, g: 0, ph: 0.81 },
    { x0: 12.0, y0: 4.5, d: 12.6, b: 1, g: 1, ph: 0.92 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const su = (u + st.ph) % 1;
      const sx = st.x0 - su * st.d * 0.72;
      const sy = st.y0 + su * st.d * 0.72;
      if (sx < 2.2 || sx > 19.6 || sy < 2.2 || sy > 19.6) continue;

      // 光の尾
      const tLen = st.b ? 5 : 4;
      for (let k = 1; k <= tLen; k++) {
        const tx = sx + k * 0.72, ty = sy - k * 0.72;
        if (tx > 19.6 || ty < 2.2) continue;
        px(tx, ty, st.g ? (k <= 2 ? 3 : 1) : (k <= 2 ? 5 : 4));
      }
      const tw = Math.sin(u * TAU * 3 + i * 1.35) * 0.5 + 0.5;
      star(sx, sy, st.b === 1, st.g === 1, tw);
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
return starfall_8bit;
},
function(){
const moonblade_8bit = (() => {
  // 月光の刃　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#352f80", // 1 deep twilight violet
    "#6369cc", // 2 silver-blue crescent mid
    "#ada0eb", // 3 soft lavender
    "#d6e4ff", // 4 pale moon-silver
    "#ffffff"  // 5 pure white glossy sheen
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

    const cx = 9.5 + Math.sin(ph) * 0.7;
    const cy = 10.5 + Math.cos(ph * 2) * 0.4;
    const sheenY = -7.6 + u * 15.2;

    // 1. 後ろへ散る淡紫の星粒
    for (let i = 0; i < 7; i++) {
      const su = (u + i / 7) % 1;
      const sy = cy - 6.4 + i * 2.1 + Math.sin(ph + i) * 0.6;
      const sx = cx + 3.2 - su * 7.6 - Math.abs(sy - cy) * 0.42;
      if (sx < 2.2) continue;
      px(sx, sy, su < 0.35 ? 5 : 3);
      if (i % 2 === 0 && su < 0.45) { px(sx - 1, sy, 2); px(sx + 1, sy, 2); }
    }

    // 2. 右向きの細身の三日月光刃
    const rOut = 8.4, rIn = 7.4, inOx = -2.8;
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const dO = Math.hypot(dx, dy);
        if (dO > rOut) continue;
        const dI = Math.hypot(dx - inOx, dy * 1.03);
        if (dI < rIn || dx < -1.2) continue;
        const edge = rOut - dO;
        const along = Math.abs(dy - sheenY);
        let c;
        if (along < 1.6 && edge < 2.2) c = 5;
        else if (along < 2.6 && edge < 2.6) c = 4;
        else if (edge < 0.9) c = 4;
        else if (dx < 2.8) c = 1;
        else c = ((x + y) & 1) === 0 ? 3 : 2;
        if (dy < -5.8 || dy > 5.8) c = edge < 0.9 ? 5 : 3;
        px(x, y, c);
      }
    }

    // 上下角の星光
    const topB = Math.sin(ph * 2) > 0;
    px(cx + 3.4, cy - 7.5, topB ? 5 : 3);
    px(cx + 3.4, cy + 7.5, topB ? 3 : 5);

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
return moonblade_8bit;
},
function(){
const shadowclaw_8bit = (() => {
  // 闇の爪痕　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = [
    "",
    "#200b2e", // 1 deep shadow purple
    "#5c2280", // 2 royal violet ridge
    "#991830", // 3 deep crimson gash
    "#ed2f45", // 4 blood-crimson spark
    "#ff919b", // 5 hot rose spark tip
    "#503866"  // 6 dark violet smoke puff
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  // 間に透明の隙間をしっかり空けた鋭い4本の爪痕
  const claws = [
    { ox: -3.6, oy: -3.6, bow: 0.9, len: 0.86, lag: 0.00 },
    { ox: -1.2, oy: -1.2, bow: 1.0, len: 1.00, lag: 0.04 },
    { ox: 1.2, oy: 1.2, bow: 1.0, len: 0.96, lag: 0.08 },
    { ox: 3.6, oy: 3.6, bow: 0.9, len: 0.82, lag: 0.12 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.20) % 1;
    grid.fill(0);

    for (let i = 0; i < 3; i++) {
      const su = (u + i / 3) % 1;
      const sx = 7.5 + i * 2.8;
      const sy = 12.5 - i * 1.4 - su * 2.6;
      if (su > 0.15 && su < 0.85) px(sx, sy, 6);
    }

    for (let c = 0; c < claws.length; c++) {
      const cl = claws[c];
      const lp = Math.max(0, Math.min(1, p - cl.lag));
      const pulse = Math.sin(lp * Math.PI * 2) * 0.5 + 0.5;
      const reach = 0.72 + pulse * 0.28;
      const fade = 0.52 + pulse * 0.48;

      for (let i = 0; i <= 26; i++) {
        const s = i / 26;
        if (Math.abs(s - 0.5) * 2 > reach) continue;
        const tv = s * 2 - 1;
        const sp = tv * 5.8 * cl.len;
        const bow = (1 - tv * tv) * cl.bow;
        const x = 10.5 + cl.ox - sp + bow * 0.4;
        const y = 10.5 + cl.oy + sp + bow * 0.4;
        const loc = 1 - Math.abs(tv) / Math.max(0.15, reach);
        px(x, y, loc > 0.45 && fade > 0.5 ? 4 : loc > 0.25 ? 2 : 1);
      }

      const su = (u * 2.5 + c * 0.23) % 1;
      const pos = c % 2 === 0 ? -1.8 : 1.8;
      const d = (c % 2 === 0 ? -1 : 1) * su * 1.6;
      px(10.5 + cl.ox - pos + d, 10.5 + cl.oy + pos - d, su < 0.45 ? 5 : 3);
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
return shadowclaw_8bit;
},
function(){
const curseseal_8bit = (() => {
  // 呪印の輪　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const cx = 11.5, cy = 11.5;
  const PAL = [
    "",
    "#331047", // 1 dark cursed purple
    "#6b2294", // 2 royal violet
    "#a31a38", // 3 dark crimson rim
    "#e82747", // 4 blood-red pulse
    "#ff7888", // 5 glowing red apex
    "#ffe0e4"  // 6 eerie pale flash
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function seg(x0, y0, x1, y1, c) {
    const d = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // ぎくしゃくした回転
    const step = Math.floor(u * 8);
    const sub = u * 8 - step;
    const rotIn = -((step + Math.min(1, sub * 3.5)) / 8) * TAU;
    const rotOut = u * TAU * 0.5;

    // 二度の赤い脈動
    const p1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const p2 = Math.exp(-Math.pow((u - 0.34) / 0.08, 2));
    const pulse = Math.min(1, p1 + p2);
    const rOut = 8.4 * (1 - pulse * 0.03);
    const rIn = 5.9 * (1 - pulse * 0.09);

    // 1. 外側の暗紫＋真紅の二重輪
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      px(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, pulse > 0.45 ? 4 : 1);
      px(cx + Math.cos(a) * (rOut - 0.7), cy + Math.sin(a) * (rOut - 0.7), 2);
    }
    // 外縁のトゲ
    for (let i = 0; i < 8; i++) {
      const a = rotOut + (i / 8) * TAU;
      px(cx + Math.cos(a) * (rOut + 1.1), cy + Math.sin(a) * (rOut + 1.1), pulse > 0.4 ? 5 : 3);
    }

    // 2. 内向き鋭角模様がぎくしゃく回る内輪
    const teeth = 8;
    for (let i = 0; i < teeth; i++) {
      const a0 = rotIn + (i / teeth) * TAU;
      const am = rotIn + ((i + 0.5) / teeth) * TAU;
      const a1 = rotIn + ((i + 1) / teeth) * TAU;
      const x0 = cx + Math.cos(a0) * rIn, y0 = cy + Math.sin(a0) * rIn;
      const xm = cx + Math.cos(am) * (rIn - 2.2), ym = cy + Math.sin(am) * (rIn - 2.2);
      const x1 = cx + Math.cos(a1) * rIn, y1 = cy + Math.sin(a1) * rIn;
      seg(x0, y0, xm, ym, pulse > 0.35 ? 4 : 2);
      seg(xm, ym, x1, y1, pulse > 0.35 ? 4 : 2);
      px(xm, ym, pulse > 0.5 ? 6 : 5);
    }
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      px(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, pulse > 0.4 ? 5 : 3);
    }

    // 3. 中心のひし形呪核
    const cr = 1.4 + pulse * 0.8;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > cr + 0.4) continue;
        px(cx + dx, cy + dy, man < 0.7 ? (pulse > 0.45 ? 6 : 5) : man < 1.5 ? 4 : 3);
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
return curseseal_8bit;
},
function(){
const soulwisp_8bit = (() => {
  // 魂の浮遊火　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#1c4899", // 1 spirit blue rim
    "#3fa8f0", // 2 eerie azure flame
    "#a8e6ff", // 3 pale cyan ghost glow
    "#ffffff"  // 4 pure white spirit core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function wisp(orbA, ph, idx, br) {
    const cx = 10.5, cy = 11.2, rx = 6.2, ry = 5.0;
    const hx = cx + Math.cos(orbA) * rx;
    const hy = cy + Math.sin(orbA) * ry + Math.sin(ph * 2 + idx * 2.1) * 0.6;

    // 3つが分離して見える短い揺らめき尾
    for (let s = 4; s >= 1; s--) {
      const f = s / 4;
      const a = orbA - f * 0.45;
      const tx = cx + Math.cos(a) * rx;
      const ty = cy + Math.sin(a) * ry - f * 1.1;
      px(tx, ty, f > 0.65 ? 1 : f > 0.35 ? 2 : 3);
    }
    // 頭上の尖った炎舌
    const sw = Math.sin(ph * 3 + idx * 2) * 0.5;
    px(hx + sw, hy - 2.3, 3);
    px(hx + sw * 0.5, hy - 3.0, 2);

    // 明確な3つの人魂コア
    const hr = br > 0.55 ? 2.1 : 1.8;
    const ri = Math.ceil(hr);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        px(hx + dx, hy + dy, d < hr * 0.52 ? 4 : d < hr * 0.85 ? (br > 0.4 ? 4 : 3) : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const wisps = [0, 1, 2].map(i => {
      const a = ph + (i / 3) * TAU - 0.55;
      return { a, z: Math.sin(a), i, br: Math.pow(Math.sin(ph - (i / 3) * TAU) * 0.5 + 0.5, 1.4) };
    });
    wisps.sort((a, b) => a.z - b.z);
    for (const w of wisps) wisp(w.a, ph, w.i, w.br);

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
return soulwisp_8bit;
},
function(){
const bloodsplash_8bit = (() => {
  // 紅の飛沫　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = [
    "",
    "#6e0e18", // 1 dark ruby shadow
    "#bd1727", // 2 rich crimson
    "#ed3944", // 3 vivid scarlet
    "#ff9ca2", // 4 glossy rose sheen
    "#ffe8eb"  // 5 specular glint
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function drop(x, y, a, r, st) {
    const cs = Math.cos(a), sn = Math.sin(a);
    const tail = r * st;
    for (let s = 0; s <= 7; s++) {
      const f = s / 7;
      const dx = x - cs * tail * (1 - f);
      const dy = y - sn * tail * (1 - f);
      px(dx, dy, f > 0.5 ? 3 : 2);
      if (f > 0.55) px(dx + 0.6, dy + 0.6, 1);
    }
    px(x, y, 3);
    px(x - 0.5, y - 0.5, r > 1.1 ? 5 : 4);
  }

  // 左下から右上へ大きく広がる扇状の飛沫
  const drops = [
    { a: -0.72, d: 18.0, r: 1.6, st: 2.5, ph: 0.45 },
    { a: -1.04, d: 15.8, r: 1.3, st: 2.2, ph: 0.62 },
    { a: -0.40, d: 16.5, r: 1.3, st: 2.2, ph: 0.55 },
    { a: -1.26, d: 13.0, r: 1.1, st: 1.9, ph: 0.30 },
    { a: -0.18, d: 13.5, r: 1.1, st: 1.9, ph: 0.72 },
    { a: -0.84, d: 19.5, r: 1.4, st: 2.6, ph: 0.80 },
    { a: -0.56, d: 14.5, r: 1.2, st: 2.0, ph: 0.22 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const ox = 4.2, oy = 17.5;
    const bp = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    drop(ox + 1.2, oy - 1.0, -0.74, 1.5 + bp * 0.3, 1.5);

    for (let i = 0; i < drops.length; i++) {
      const dr = drops[i];
      const dp = (u + dr.ph) % 1;
      const dist = 2.6 + Math.pow(dp, 0.72) * dr.d;
      const grav = dp * dp * 2.2;
      const x = ox + Math.cos(dr.a) * dist;
      const y = oy + Math.sin(dr.a) * dist + grav;
      if (x < 2.2 || x > 19.6 || y < 2.2 || y > 19.6) continue;
      const sz = dr.r * (dp > 0.78 ? (1 - (dp - 0.78) * 1.6) : 1.0);
      drop(x, y, Math.atan2(Math.sin(dr.a) + dp * 0.3, Math.cos(dr.a)), sz, dr.st);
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
return bloodsplash_8bit;
},
function(){
const sonicwave_8bit = (() => {
  // 音波の輪　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = [
    "",
    "#1e4ba3", // 1 cool cobalt rim
    "#3c94eb", // 2 acoustic blue-cyan
    "#8ad8ff", // 3 bright pale-blue wave
    "#ffffff"  // 4 pure white crest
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
    grid.fill(0);

    const ox = 3.0, cy = 10.5;
    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const r = 3.2 + ru * 12.6;
      const span = 1.05 - ru * 0.14;
      const steps = Math.ceil(r * 3.5);
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        if (ru > 0.78 && s % 3 === 0) continue;
        const a = -span + p * span * 2;
        const env = Math.sin(p * Math.PI);
        const x = ox + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.88;
        if (x > 19.6 || y < 2.2 || y > 19.6) continue;
        px(x - 0.6, y, 1);
        if (env > 0.2) px(x, y, ru < 0.65 ? 2 : 1);
        if (env > 0.45 && ru < 0.6) px(x + 0.5, y, ru < 0.4 ? 4 : 3);
      }
    }

    // 輪の間に踊る音波粒
    for (let i = 0; i < 4; i++) {
      const pu = (u * 2 + i * 0.25) % 1;
      const a = (i - 1.5) * 0.48;
      const r = 4.2 + pu * 11.0;
      px(ox + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85, pu < 0.45 ? 4 : 3);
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
return sonicwave_8bit;
},
function(){
const gravityring_8bit = (() => {
  // 重力波紋　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#22144c", // 1 abyss indigo shadow
    "#4f2699", // 2 deep gravity violet
    "#9242db", // 3 vivid dark purple
    "#cf82ff", // 4 bright rim violet
    "#f2ccff"  // 5 sharp pressure glint
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function warpedRing(cy, rx, ry, warpAmt, brk, bright) {
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * TAU;
      if (brk > 0.25 && Math.sin(a * 7 + cy * 0.4) < -1 + brk * 1.1) continue;
      const w = Math.sin(a * 3 + cy * 0.35) * warpAmt;
      const x = 11.5 + Math.cos(a) * (rx + w);
      const y = cy + Math.sin(a) * (ry + w * 0.28);
      const back = Math.sin(a) < 0;
      px(x, y, back ? 1 : (bright > 0.5 ? 4 : 3));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // 1. 下へ引く細い重力線
    for (let i = 0; i < 4; i++) {
      const su = (u * 2 + i * 0.25) % 1;
      const sx = 5.5 + i * 4.0;
      const sy0 = 3.2 + su * 11;
      px(sx, sy0, 2);
      px(sx, sy0 + 1, 4);
      px(sx, sy0 + 2, 5);
    }

    // 2. くっきり間隔の空いた細身の三重重力リング
    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const sink = Math.pow(ru, 1.3);
      const cy = 4.6 + sink * 11.8;
      const rx = 8.4 - sink * 4.0;
      const ry = 2.0 - sink * 0.6;
      warpedRing(cy, rx, ry, 0.35, 0, 1 - sink * 0.45);
    }

    // 3. 底位置の波紋
    const impU = (u * 3) % 1;
    warpedRing(19.2, 4.2 + impU * 4.4, 1.0 + impU * 0.6, 0.25, impU > 0.55 ? (impU - 0.55) / 0.45 : 0, 0.7 * (1 - impU));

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
return gravityring_8bit;
},
function(){
const timewarp_8bit = (() => {
  // 時間停止波　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const cx = 11.5, cy = 11.5;
  const PAL = [
    "",
    "#204e9e", // 1 deep chrono sapphire
    "#4da8eb", // 2 translucent blue ripple
    "#996214", // 3 dark clockwork gold
    "#edb42d", // 4 bright antique gold gear
    "#ffe978", // 5 pale golden glint
    "#ffffff"  // 6 pure white frozen motes
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  const motes = [
    { r: 7.4, a0: 0.2, sp: 1 }, { r: 8.6, a0: 1.2, sp: -1 },
    { r: 6.4, a0: 2.2, sp: 1 }, { r: 8.8, a0: 3.3, sp: -1 },
    { r: 7.0, a0: 4.4, sp: 1 }, { r: 8.2, a0: 5.5, sp: -1 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let waveR, rot, mPh, frozen = false;
    if (u < 0.34) {
      frozen = true;
      waveR = 8.4; rot = 0; mPh = 0;
    } else {
      const k = (u - 0.34) / 0.66;
      waveR = 4.5 + Math.sin(k * Math.PI * 0.5) * 3.9;
      rot = k * (TAU / 12) * 2;
      mPh = k * TAU;
    }

    // 1. 青い時空の波紋リング
    const ir = waveR - 1.0;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > ir || d < ir - 1.6) continue;
        if (((dx + dy + 40) & 1) === 0 || d > ir - 0.8) px(cx + dx, cy + dy, d > ir - 0.8 ? 2 : 1);
      }
    }

    // 2. 歯車輪郭を帯びた金の外輪
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      const tooth = Math.cos((a - rot) * 12) > 0.3;
      const rEdge = waveR + (tooth ? 1.1 : 0);
      px(cx + Math.cos(a) * rEdge, cy + Math.sin(a) * rEdge, tooth ? (frozen ? 5 : 4) : 3);
      px(cx + Math.cos(a) * (waveR - 0.6), cy + Math.sin(a) * (waveR - 0.6), 4);
    }

    // 3. 内側の青リングと2本の針
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * TAU;
      px(cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, Math.cos((a + rot * 1.5) * 6) > 0.3 ? 2 : 1);
    }
    const a1 = -Math.PI * 0.35 + (frozen ? 0 : rot * 3);
    const a2 = Math.PI * 0.85 + (frozen ? 0 : rot * 0.5);
    for (let s = 0; s <= 4; s++) {
      px(cx + Math.cos(a1) * s * 0.8, cy + Math.sin(a1) * s * 0.8, s < 2 ? 6 : 5);
      if (s <= 3) px(cx + Math.cos(a2) * s * 0.8, cy + Math.sin(a2) * s * 0.8, 4);
    }
    px(cx, cy, 6);

    // 4. 停止hold中にぴたりと止まる白い光粒
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const a = m.a0 + mPh * 0.35 * m.sp;
      const mx = cx + Math.cos(a) * m.r;
      const my = cy + Math.sin(a) * m.r;
      px(mx, my, 6);
      if (frozen) { px(mx - 0.8, my, 5); px(mx + 0.8, my, 5); }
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
return timewarp_8bit;
},
function(){
const beamcharge_8bit = (() => {
  // 光線収束　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#183a96", // 1 dark cobalt aura
    "#2e82e8", // 2 electric sapphire
    "#73d6ff", // 3 bright sky cyan
    "#d4f6ff", // 4 pale ice glow
    "#ffffff"  // 5 pure white charge core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  const motes = [];
  for (let i = 0; i < 10; i++) {
    motes.push({ a: (i / 10) * TAU + 0.15, ph: (i * 0.27) % 1, sp: 1.0 + (i % 3) * 0.15 });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.56) % 1;
    grid.fill(0);

    let charge, flash = 0, jit = 0;
    if (p < 0.76) {
      charge = p / 0.76;
      jit = charge * 0.48;
    } else {
      const k = (p - 0.76) / 0.24;
      charge = 1.0 - k * 0.48;
      flash = Math.sin(k * Math.PI);
    }

    const cx = 10.5 + Math.sin(t * 2.7) * jit;
    const cy = 10.5 + Math.cos(t * 3.3) * jit;

    // 1. 中央へ吸い込まれる光筋と粒
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u * 2.2 * m.sp + m.ph) % 1;
      const rOut = 9.0 - mu * 6.4;
      const len = 1.9 + (1 - mu) * 1.6;
      const rIn = Math.max(1.8, rOut - len);
      if (rOut <= 2.2) continue;
      const ca = Math.cos(m.a), sa = Math.sin(m.a);
      for (let s = 0; s <= 5; s++) {
        const f = s / 5;
        const r = rOut + (rIn - rOut) * f;
        px(10.5 + ca * r, 10.5 + sa * r, f > 0.7 ? 5 : f > 0.35 ? 3 : 2);
      }
      px(10.5 + ca * rIn, 10.5 + sa * rIn, mu > 0.5 ? 5 : 4);
    }

    // 2. 収束する青白いリング
    const rRing = 7.4 - ((u * 2) % 1) * 3.8;
    for (let i = 0; i < 32; i++) {
      if (i % 3 === 0 && rRing > 5.0) continue;
      const a = (i / 32) * TAU;
      px(10.5 + Math.cos(a) * rRing, 10.5 + Math.sin(a) * rRing, rRing < 5.0 ? 4 : 2);
    }

    // 3. 震えて膨らむ白い光球
    const cr = 2.4 + charge * 1.7 + flash * 1.1;
    const ri = Math.ceil(cr + 1.0);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cr + 0.9) continue;
        px(cx + dx, cy + dy, d < cr * 0.62 ? 5 : d < cr * 0.85 ? 4 : d < cr + 0.2 ? 3 : d < cr + 0.6 ? 2 : 1);
      }
    }

    // 4. 放出時の強い十字閃光
    if (flash > 0.15) {
      const fl = Math.min(8, Math.round(cr + 1.5 + flash * 2.5));
      for (let k = -fl; k <= fl; k++) {
        px(cx + k, cy, Math.abs(k) < fl * 0.65 ? 5 : 3);
        px(cx, cy + k, Math.abs(k) < fl * 0.65 ? 5 : 3);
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
return beamcharge_8bit;
}
]);
