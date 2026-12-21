window.pixelBatch("2221-8bit",[
function(){
const crossslash_8bit = (() => {
  // 十字斬撃　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = [
    "",
    "#781226", // 1 dark wine crimson
    "#cc2339", // 2 vivid crimson
    "#f55b65", // 3 bright scarlet
    "#ffc7cb", // 4 pale rose
    "#ffffff"  // 5 pure white core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function blade(dirX, reach, fade) {
    for (let i = 0; i <= 36; i++) {
      const s = i / 36;
      if (Math.abs(s - 0.5) * 2 > reach) continue;
      const t = s * 2 - 1;
      const bow = (1 - t * t) * 1.4 * dirX;
      const x = 10.5 + dirX * t * 7.6 + bow * 0.4;
      const y = 10.5 + t * 7.6 - bow * 0.3;
      const loc = 1 - Math.abs(t) / Math.max(0.15, reach);
      const w = Math.sin(Math.pow(Math.max(0, Math.min(1, loc)), 0.72) * Math.PI * 0.5) * (0.75 + 0.7 * fade);
      px(x, y, fade > 0.52 && loc > 0.28 ? 5 : 4);
      if (w > 0.55) {
        px(x - dirX * 0.8, y + 0.6, 2);
        px(x + dirX * 0.8, y - 0.6, fade > 0.38 ? 3 : 2);
      }
      if (w > 1.05) {
        px(x - dirX * 1.4, y + 1.1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const pulse = Math.cos(u * Math.PI * 2) * 0.5 + 0.5;
    const reach = 0.64 + pulse * 0.36;
    const fade = 0.5 + pulse * 0.5;
    const flash = Math.pow(pulse, 1.8);

    blade(1, reach, fade);
    blade(-1, reach, fade);

    // 交点の白い閃光
    const len = Math.round(1.5 + flash * 2.2);
    px(10.5, 10.5, 5);
    for (let k = -len; k <= len; k++) {
      px(10.5 + k, 10.5, Math.abs(k) < len * 0.6 ? 5 : 4);
      px(10.5, 10.5 + k, Math.abs(k) < len * 0.6 ? 5 : 4);
    }

    // 周囲に弾ける火花
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i / 6) % 1;
      const a = (i / 6) * Math.PI * 2 + 0.4;
      const r = 3.2 + su * 5.0;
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
return crossslash_8bit;
},
function(){
const crescentwave_8bit = (() => {
  // 三日月斬波　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#183c94", // 1 deep azure wake
    "#2c86eb", // 2 vivid sword-wave blue
    "#70d8ff", // 3 bright cyan
    "#cff7ff", // 4 pale ice
    "#ffffff"  // 5 pure white edge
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

    const shiftX = Math.sin(ph) * 1.4 + 0.5;
    const edgeFlash = (u * 2) % 1;
    const cx = 9.5 + shiftX, cy = 10.5;

    // 1. 後ろに引く光の筋尾
    const tails = [-5.5, -2.5, 0.5, 3.5, 6.0];
    for (let i = 0; i < tails.length; i++) {
      const ty = cy + tails[i];
      const len = 5.6 - Math.abs(tails[i]) * 0.48 + Math.sin(ph * 2 + i) * 1.2;
      const x1 = cx + 3 - Math.abs(tails[i]) * 0.3;
      const x0 = Math.max(2, x1 - len);
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const f = (x - x0) / Math.max(1, x1 - x0);
        if (f < 0.35 && (x + t + i) % 3 === 0) continue;
        px(x, ty, f > 0.7 ? 4 : f > 0.38 ? 3 : 2);
      }
    }

    // 2. 右向きの大きな三日月刃
    const rOut = 8.4, rIn = 7.3, inOx = -3.0;
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 19; x++) {
        const dx = x - (cx - 1.2), dy = y - cy;
        const dOut = Math.hypot(dx, dy);
        if (dOut > rOut) continue;
        const dIn = Math.hypot(dx - inOx, dy * 1.06);
        if (dIn < rIn || dx < -3.2) continue;
        const ed = rOut - dOut;
        const sweep = Math.abs((1 - ed / 4) - edgeFlash);
        let c;
        if (ed < 0.9) c = 5;
        else if (ed < 1.9) c = sweep < 0.25 ? 5 : 4;
        else if (ed < 3.0) c = sweep < 0.2 ? 5 : 3;
        else if (ed < 4.0) c = 2;
        else c = 1;
        px(x, y, c);
      }
    }

    // 3. 刃先と両角のきらめき
    px(cx + 7.2, cy, 5);
    px(cx + 6.2, cy, 4);
    if ((t % 10) < 6) {
      px(cx + 2.2, cy - 7.3, 5);
      px(cx + 2.2, cy + 7.3, 5);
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
return crescentwave_8bit;
},
function(){
const piercethrust_8bit = (() => {
  // 貫通突き　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#755720", // 1 deep antique bronze
    "#d4a438", // 2 platinum gold mid
    "#f7e08d", // 3 champagne glow
    "#c2ecff", // 4 crisp wind cyan-white
    "#ffffff"  // 5 pure white lance core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function windRing(rxPos, ryR, front, fade) {
    const rx = 1.6;
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * TAU;
      const z = Math.cos(a);
      if (front ? z < 0 : z >= 0) continue;
      if (fade > 0.6 && Math.sin(a * 5) < -0.25) continue;
      const x = rxPos + z * rx;
      const y = 10.5 + Math.sin(a) * ryR;
      px(x, y, front ? (fade < 0.45 ? 5 : 4) : 1);
      if (front) px(x + 0.5, y, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const thrust = Math.sin(u * TAU) * 0.5 + 0.5;
    const tipX = 17.5 + thrust * 1.5;
    const tailX = 2;
    const cy = 10.5;

    const r1u = u, r2u = (u + 0.5) % 1;
    const rings = [
      { x: 13.8 - r1u * 7.8, ry: 3.6 + r1u * 3.0, fade: r1u },
      { x: 13.8 - r2u * 7.8, ry: 3.6 + r2u * 3.0, fade: r2u }
    ];

    for (const r of rings) windRing(r.x, r.ry, false, r.fade);

    // 一直線に貫く白金の鋭い刺突閃光
    for (let x = tailX; x <= Math.round(tipX); x++) {
      const f = (x - tailX) / Math.max(1, tipX - tailX);
      px(x, cy - 1, f > 0.5 && f < 0.9 ? 3 : 2);
      px(x, cy, 5);
      px(x, cy + 1, 1);
    }
    px(tipX, cy, 5);
    px(tipX - 1, cy - 2, 2);
    px(tipX - 1, cy + 2, 1);

    for (const r of rings) windRing(r.x, r.ry, true, r.fade);

    // 上下に走る速度線
    for (let i = 0; i < 2; i++) {
      const sy = cy + (i === 0 ? -3.8 : 3.8);
      const slide = ((u * 2 + i * 0.4) % 1) * 5.0;
      const sx1 = 15.5 - slide, sx0 = Math.max(2.5, sx1 - 4.0);
      for (let x = Math.round(sx0); x <= Math.round(sx1); x++) {
        px(x, sy, x > sx1 - 2 ? 5 : 4);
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
return piercethrust_8bit;
},
function(){
const shockring_8bit = (() => {
  // 地面衝撃波　12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#6e4622", // 1 rich earth shadow
    "#bd8342", // 2 warm sand ochre
    "#e6bc70", // 3 pale dust gold
    "#fff0bd", // 4 bright platinum sheen
    "#ffffff"  // 5 pure white shock crest
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function ellipse(rx, ry, brk, inner) {
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * TAU;
      if (brk > 0.3 && Math.sin(a * 7 + (inner ? 0.5 : 0)) < -0.95 + brk * 1.1) continue;
      const x = 11.5 + Math.cos(a) * rx;
      const y = 12.0 + Math.sin(a) * ry;
      const back = Math.sin(a) < 0;
      if (inner) {
        px(x, y, back ? 3 : 5);
        if (!back) px(x, y + 0.6, 2);
      } else {
        px(x, y + 0.5, 1);
        px(x, y, back ? 2 : 3);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // 常に二重の同心円の隙間がハッキリ開くように位相差0.5
    const p1 = (u + 0.52) % 1;
    const p2 = (u + 0.02) % 1;
    grid.fill(0);

    const rx1 = 3.2 + p1 * 6.4;
    ellipse(rx1, rx1 * 0.58, Math.max(0, (p1 - 0.55) / 0.45), false);

    const rx2 = 3.2 + p2 * 6.4;
    ellipse(rx2, rx2 * 0.58, Math.max(0, (p2 - 0.55) / 0.45), true);

    px(11.5, 12.0, 5);
    px(10.5, 12.0, 3); px(12.5, 12.0, 3);

    // 砂粒と光片
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      const su = (u + i / 6) % 1;
      const r = 5.5 + su * 4.2;
      px(11.5 + Math.cos(a) * r, 12.0 + Math.sin(a) * r * 0.58 - Math.sin(su * Math.PI) * 1.6, i % 2 === 0 ? 5 : 1);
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
return shockring_8bit;
},
function(){
const groundcrack_8bit = (() => {
  // 地割れ衝撃　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = [
    "",
    "#2b1610", // 1 deep black-brown crack
    "#633824", // 2 dark soil lip
    "#cf3d12", // 3 deep ember orange
    "#f7881f", // 4 bright magma orange
    "#ffd242", // 5 hot golden glow
    "#fff8b8"  // 6 incandescent core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  const arms = [
    { a: -0.22, len: 8.6, fAt: 0.56, fa: -0.65 },
    { a: 0.72, len: 8.0, fAt: 0.52, fa: 0.58 },
    { a: 1.72, len: 8.3, fAt: 0.60, fa: -0.55 },
    { a: 2.66, len: 8.6, fAt: 0.50, fa: 0.62 },
    { a: -2.42, len: 7.8, fAt: 0.58, fa: -0.58 },
    { a: -1.36, len: 8.0, fAt: 0.54, fa: 0.55 }
  ];

  function drawArm(x0, y0, a, len, reach, glow, seed) {
    let x = x0, y = y0;
    for (let i = 1; i <= 16; i++) {
      const p = i / 16;
      if (p > reach) break;
      const zig = Math.sin(p * 16 + seed * 3) * 0.42;
      x += Math.cos(a + zig) * (len / 16);
      y += Math.sin(a + zig) * (len / 16);
      px(x + 0.6, y + 0.6, 1);
      px(x - 0.5, y - 0.5, 2);
      const cf = Math.max(0, 1 - p * 0.85) * glow;
      px(x, y, cf > 0.62 ? 5 : cf > 0.35 ? 4 : cf > 0.16 ? 3 : 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let reach, glow;
    if (u < 0.38) {
      reach = 1.0;
      glow = 0.78 + 0.22 * Math.sin((u / 0.38) * Math.PI * 2);
    } else if (u < 0.76) {
      const k = (u - 0.38) / 0.38;
      reach = 1.0 - k * 0.28;
      glow = 0.78 - k * 0.38;
    } else {
      const k = (u - 0.76) / 0.24;
      reach = 0.72 + Math.pow(k, 0.55) * 0.28;
      glow = 0.40 + k * 0.60;
    }

    const cx = 10.5, cy = 10.5;
    for (let i = 0; i < arms.length; i++) {
      const b = arms[i];
      drawArm(cx, cy, b.a, b.len, reach, glow, i + 1);
      if (reach > b.fAt) {
        const fx = cx + Math.cos(b.a) * b.len * b.fAt * 0.9;
        const fy = cy + Math.sin(b.a) * b.len * b.fAt * 0.9;
        drawArm(fx, fy, b.a + b.fa, b.len * 0.42, (reach - b.fAt) / (1 - b.fAt), glow * 0.85, i + 10);
      }
    }

    // 熱い中心の割れ目核
    const pr = 1.8 + glow * 0.5;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > pr + 0.5) continue;
        px(cx + dx, cy + dy, d < 0.8 && glow > 0.55 ? 6 : d < 1.3 ? 5 : d < 1.9 ? 4 : 3);
      }
    }

    // 立ち昇る熱い火花粒
    for (let i = 0; i < 4; i++) {
      const su = (u * 2 + i * 0.25) % 1;
      const b = arms[i];
      const d = 2.0 + su * 4.5;
      px(cx + Math.cos(b.a) * d, cy + Math.sin(b.a) * d - su * 1.1, su < 0.45 ? 6 : 4);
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
return groundcrack_8bit;
},
function(){
const iceshatter_8bit = (() => {
  // 氷結粉砕　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = [
    "",
    "#1c488a", // 1 dark ice facet
    "#308ce0", // 2 glacier blue
    "#78d6ff", // 3 crystal cyan
    "#d4f5ff", // 4 pale frost
    "#ffffff"  // 5 pure white gleam
  ];
  const grid = new Uint8Array(S * S);

  const shards = [
    { ox: -1.8, oy: -2.0, dx: -0.78, dy: -0.82 },
    { ox: 1.8, oy: -2.0, dx: 0.78, dy: -0.78 },
    { ox: -2.3, oy: 0.5, dx: -0.95, dy: 0.14 },
    { ox: 2.3, oy: 0.5, dx: 0.95, dy: 0.18 },
    { ox: -1.4, oy: 2.2, dx: -0.60, dy: 0.85 },
    { ox: 1.5, oy: 2.2, dx: 0.62, dy: 0.82 }
  ];

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function chunk(cx, cy, size, spin) {
    const ix = Math.round(cx), iy = Math.round(cy);
    // くっきり角張った氷の塊（2x2〜3x3の立体ファセット）
    px(ix, iy, 3);
    px(ix - 1, iy, 5);
    px(ix, iy - 1, 4);
    px(ix + 1, iy, 2);
    px(ix, iy + 1, 1);
    if (size > 0.72) {
      px(ix - 1, iy - 1, 5);
      px(ix + 1, iy + 1, 1);
    } else if (spin > 0) {
      px(ix + 1, iy - 1, 2);
    } else {
      px(ix - 1, iy + 1, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.18) % 1;
    grid.fill(0);

    const cx = 10.5, cy = 10.5;
    let burst, sc;
    if (p < 0.62) {
      const k = p / 0.62;
      burst = Math.pow(k, 0.75) * 4.2;
      sc = 1.0 - k * 0.32;
    } else {
      const k = (p - 0.62) / 0.38;
      burst = 4.2 * (1 - k * k);
      sc = 0.68 + k * 0.32;
    }

    if (burst < 2.2) {
      px(cx, cy, 5);
      px(cx - 1, cy, 4); px(cx + 1, cy, 4);
      px(cx, cy - 1, 4); px(cx, cy + 1, 4);
    }

    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      chunk(cx + sh.ox + sh.dx * burst, cy + sh.oy + sh.dy * burst, sc, (i & 1) ? 1 : -1);
    }

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      const d = 3.2 + burst * 1.1;
      if (d < 8.4) px(cx + Math.cos(a) * d, cy + Math.sin(a) * d, i % 2 === 0 ? 5 : 3);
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
return iceshatter_8bit;
},
function(){
const blizzardswirl_8bit = (() => {
  // 吹雪の渦　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#2c67bd", // 1 arctic ice blue
    "#6ebbf5", // 2 frost cyan
    "#c2ecff", // 3 pale wind band
    "#ffffff"  // 4 pure white snowflake
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function flake(x, y, big) {
    px(x, y, 4);
    if (big) {
      px(x - 1, y, 4); px(x + 1, y, 4);
      px(x, y - 1, 4); px(x, y + 1, 4);
      px(x - 1, y + 1, 1); px(x + 1, y + 1, 1);
    } else {
      px(x - 1, y, 2);
    }
  }

  const flakes = [
    { ph: 0.00, oy: -4.2, b: 1 }, { ph: 0.14, oy: 1.5, b: 0 },
    { ph: 0.28, oy: -1.4, b: 1 }, { ph: 0.42, oy: 4.2, b: 0 },
    { ph: 0.56, oy: -4.8, b: 0 }, { ph: 0.70, oy: 2.8, b: 1 },
    { ph: 0.84, oy: -2.4, b: 0 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    // 1. 上下にうねる3本の冷気帯
    const bands = [
      { cy: 6.2, amp: 1.6, p: 0.0 },
      { cy: 10.5, amp: 2.0, p: 2.1 },
      { cy: 15.0, amp: 1.6, p: 4.2 }
    ];
    for (const bn of bands) {
      for (let i = 0; i <= 32; i++) {
        const s = i / 32;
        const x = 2.5 + s * 16.5;
        const y = bn.cy + Math.sin(s * TAU * 1.1 - ph * 2 + bn.p) * bn.amp;
        const env = Math.sin(s * Math.PI);
        px(x, y + 0.6, 1);
        if (env > 0.2) px(x, y, env > 0.6 && Math.sin(s * 8 - ph * 3) > 0 ? 4 : 2);
        if (env > 0.55) px(x, y - 0.5, 3);
      }
    }

    // 2. 左から右へ疾走する白い氷の結晶
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const fu = (u * 1.5 + fl.ph) % 1;
      const fx = 2.8 + fu * 16.0;
      const fy = 10.5 + fl.oy + Math.sin(fu * TAU * 1.4 - ph + i) * 1.2;
      flake(fx, fy, fl.b === 1);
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
return blizzardswirl_8bit;
},
function(){
const firenova_8bit = (() => {
  // 火炎放射輪　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#851916", // 1 dark crimson
    "#d43217", // 2 fiery scarlet
    "#f7741c", // 3 blazing orange
    "#ffc42e", // 4 bright amber
    "#fff282", // 5 lemon heat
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
    const p = (u + 0.36) % 1;
    grid.fill(0);

    const cx = 10.5, cy = 10.5;
    let ringR, coreGlow;
    if (p < 0.72) {
      const k = p / 0.72;
      ringR = 3.8 + (1 - Math.pow(1 - k, 1.8)) * 3.0;
      coreGlow = 1.0 - k * 0.45;
    } else {
      const k = (p - 0.72) / 0.28;
      ringR = 6.8 - k * 2.8;
      coreGlow = 0.55 + k * 0.45;
    }

    const flicker = u * TAU * 4;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      const tooth = Math.pow(Math.max(0, Math.sin(a * 6 + flicker * 0.4)), 2);
      const wave = Math.sin(a * 12 - flicker * 0.8) * 0.45;
      const rOut = ringR + 0.8 + tooth * 1.4 + Math.max(0, wave);
      const rIn = ringR - 0.65;
      if (p > 0.65 && p < 0.82 && Math.sin(a * 9 + flicker) < -0.5) continue;
      for (let s = 0; s <= 4; s++) {
        const f = s / 4;
        const r = rIn + (rOut - rIn) * f;
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, f < 0.25 ? 5 : f < 0.55 ? 4 : f < 0.8 ? 3 : 1);
      }
    }

    // 中央の白い熱核
    const cr = 1.5 + coreGlow * 1.0;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cr + 0.4) continue;
        px(cx + dx, cy + dy, d < cr * 0.52 ? 6 : d < cr * 0.8 ? 5 : 3);
      }
    }

    // 外周に散る火の粉
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.25;
      const d = Math.min(8.4, ringR + 1.8 + (i % 2) * 0.5);
      px(cx + Math.cos(a) * d, cy + Math.sin(a) * d, i % 3 === 0 ? 5 : 2);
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
return firenova_8bit;
},
function(){
const emberburst_8bit = (() => {
  // 火の粉の飛散　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#991f17", // 1 fading crimson
    "#de4216", // 2 warm red-orange
    "#fa841e", // 3 vivid orange
    "#ffcb38", // 4 bright yellow
    "#fff49e", // 5 hot lemon
    "#ffffff"  // 6 white-hot spark
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  const embers = [
    { x0: -0.6, sp: -6.4, ph: 0.00, sw: 0.8 }, { x0: 0.9, sp: 6.2, ph: 0.06, sw: 0.9 },
    { x0: -1.2, sp: -3.2, ph: 0.12, sw: 0.6 }, { x0: 0.3, sp: 2.9, ph: 0.18, sw: 0.7 },
    { x0: 0.0, sp: -0.6, ph: 0.25, sw: 0.6 },  { x0: -1.5, sp: -7.2, ph: 0.31, sw: 0.7 },
    { x0: 1.5, sp: 7.2, ph: 0.37, sw: 0.8 },   { x0: -0.3, sp: -4.5, ph: 0.43, sw: 0.9 },
    { x0: 0.6, sp: 4.5, ph: 0.50, sw: 0.7 },   { x0: 0.0, sp: 1.0, ph: 0.56, sw: 0.8 },
    { x0: -0.9, sp: -2.2, ph: 0.62, sw: 0.6 }, { x0: 1.2, sp: 5.5, ph: 0.68, sw: 0.8 },
    { x0: -1.2, sp: -5.8, ph: 0.75, sw: 0.9 }, { x0: 0.6, sp: 1.9, ph: 0.81, sw: 0.7 },
    { x0: -0.6, sp: -1.3, ph: 0.87, sw: 0.7 }, { x0: 0.9, sp: 3.9, ph: 0.93, sw: 0.6 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const eu = (u + e.ph) % 1;
      const x = 10.5 + e.x0 + e.sp * Math.pow(eu, 0.78) + Math.sin(eu * TAU * 2 + i) * e.sw;
      const y = 18.8 - eu * 16.0;
      let cCore, cEdge;
      if (eu < 0.22) { cCore = 6; cEdge = 4; }
      else if (eu < 0.44) { cCore = 5; cEdge = 3; }
      else if (eu < 0.68) { cCore = 4; cEdge = 2; }
      else { cCore = 2; cEdge = 1; }

      px(x, y, cCore);
      if (eu < 0.72) {
        px(x, y + 0.8, cEdge);
        if (i % 3 === 0) px(x + 0.7, y, cEdge);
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
return emberburst_8bit;
},
function(){
const magmasplash_8bit = (() => {
  // 溶岩噴出　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = [
    "",
    "#3d3238", // 1 dark smoke puff
    "#75656c", // 2 smoke highlight
    "#8c181a", // 3 dark viscous crimson
    "#db301a", // 4 molten red
    "#fa7c1e", // 5 glowing orange
    "#ffd138", // 6 amber yellow
    "#fff6b5"  // 7 white-yellow hot glint
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function blob(x, y, r, hot) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        px(x + dx, y + dy, d < r * 0.45 && hot > 0.5 ? 6 : d < r * 0.72 ? 5 : d < r * 0.9 ? 4 : 3);
      }
    }
    if (hot > 0.75) px(x, y - 0.3, 7);
  }

  function smoke(x, y, r) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, dx < 0 && dy < 0 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const bx = 10.5, by = 17.5;

    // 1. 頂点付近で弾ける小さな黒煙玉
    const puffs = [[-4.0, 5.2, 0.05], [4.0, 4.8, 0.40], [0, 3.6, 0.72]];
    for (const [ox, py0, ph] of puffs) {
      const pu = (u + ph) % 1;
      const r = 0.7 + Math.sin(pu * Math.PI) * 1.1;
      smoke(bx + ox * (1 + pu * 0.12), py0 - pu * 1.0, r);
    }

    // 2. 太く力強い左右の溶岩アーチ
    const arcs = [
      { s: -1, sp: 7.4, h: 12.2, ph: 0.00 },
      { s: 1, sp: 7.4, h: 12.4, ph: 0.25 }
    ];
    for (const ar of arcs) {
      for (let s = 0; s <= 20; s++) {
        const f = (s / 20) * 0.78;
        const x = bx + ar.s * ar.sp * f;
        const y = by - 1 - 4 * ar.h * f * (1 - f);
        blob(x, y, 1.25 * (1 - f * 0.32), 1 - f * 0.4);
      }
      for (let k = 0; k < 2; k++) {
        const su = 0.65 + ((u * 2 + ar.ph + k * 0.5) % 1) * 0.35;
        const x = bx + ar.s * ar.sp * su;
        const y = by - 1 - 4 * ar.h * su * (1 - su);
        if (y < 19) blob(x, y, 1.0, 0.75);
      }
    }

    // 3. 根元の溶岩冠
    const surge = Math.sin(u * Math.PI * 4) * 0.5 + 0.5;
    blob(bx, by - 0.5, 2.8 + surge * 0.3, 0.95);
    blob(bx - 2.6, by, 1.8, 0.7);
    blob(bx + 2.6, by, 1.8, 0.7);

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
return magmasplash_8bit;
}
]);
