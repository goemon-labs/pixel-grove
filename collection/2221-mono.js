window.pixelBatch("2221-mono",[
function(){
const crossslash_mono = (() => {
  // 十字斬撃　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }

  function drawBlade(dirX, reach, fade, pass) {
    const steps = 135;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (Math.abs(s - 0.5) * 2 > reach) continue;
      const tt = s * 2 - 1;
      const bow = (1 - tt * tt) * 8.5 * dirX;
      const x = 78 + dirX * tt * 61 + bow * 0.35;
      const y = 78 + tt * 61 - bow * 0.25;
      const loc = Math.max(0, 1 - Math.abs(tt) / Math.max(0.15, reach));
      // Razor needle taper toward outer tips!
      const w = 11.2 * Math.pow(loc, 1.18) * (0.55 + 0.45 * fade);
      if (w < 0.6) continue;
      if (pass === 0) {
        disc(x, y, w + 2.0, 2, -1);
      } else {
        disc(x, y, w, 1, 6.2);
        if (w > 2.0) disc(x, y, w * 0.72, 1, 2.0);
        if (loc > 0.10) disc(x + dirX * w * 0.12, y - w * 0.08, Math.max(1.0, w * 0.52), 1, 0);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const pulse = Math.cos(u * TAU) * 0.5 + 0.5;
    const reach = 0.68 + pulse * 0.32;
    const fade = 0.55 + pulse * 0.45;
    const flash = Math.pow(pulse, 1.8);

    drawBlade(1, reach, fade, 0);
    drawBlade(-1, reach, fade, 0);
    drawBlade(1, reach, fade, 1);
    drawBlade(-1, reach, fade, 1);

    // Blazing central crossing starburst flare
    const flare = 0.60 + flash * 0.72;
    disc(78, 78, 10.0 * flare, 2, -1);
    disc(78, 78, 7.6 * flare, 1, 0);
    const len = Math.round(13 + flash * 17);
    for (let k = -len - 2; k <= len + 2; k++) {
      px(78 + k, 77, 2); px(78 + k, 79, 2);
      px(77, 78 + k, 2); px(79, 78 + k, 2);
    }
    for (let k = -len; k <= len; k++) {
      px(78 + k, 78, 1); px(78, 78 + k, 1);
    }

    for (let i = 0; i < 8; i++) {
      const su = (u * 2 + i * 0.125) % 1;
      const a = (i / 8) * TAU + 0.38;
      const r = 20 + su * 38;
      const sx = 78 + Math.cos(a) * r, sy = 78 + Math.sin(a) * r;
      disc(sx, sy, su < 0.45 ? 3.0 : 2.1, 2, -1);
      disc(sx, sy, su < 0.45 ? 1.7 : 0.9, 1, -1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crossslash_mono;
},
function(){
const crescentwave_mono = (() => {
  // 三日月斬波　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function flare(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 2; k <= r + 2; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) {
      px(ix + k, iy, 1); px(ix, iy + k, 1);
    }
  }

  const trails = [-42, -24, -7, 11, 29, 44];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const shiftX = Math.sin(phase) * 9.0 + 3.0;
    const edgeFlash = (u * 2) % 1;
    const cx = 69 + shiftX, cy = 78;

    // 1. Streaming horizontal engraved wind-light tails behind crescent
    for (let i = 0; i < trails.length; i++) {
      const ty = Math.round(cy + trails[i]);
      const baseLen = 40 - Math.abs(trails[i]) * 0.48;
      const len = baseLen + Math.sin(phase * 2 + i * 1.1) * 9.5;
      const xEnd = cx + 22 - Math.abs(trails[i]) * 0.35;
      const xStart = Math.max(14, xEnd - len);
      for (let x = Math.round(xStart); x <= Math.round(xEnd); x++) {
        const f = (x - xStart) / Math.max(1, xEnd - xStart);
        if (f < 0.30 && ((x + i + t) % 4 === 0)) continue;
        const hw = (f > 0.65 && i >= 1 && i <= 4) ? 2 : 1;
        for (let dy = -hw - 1; dy <= hw + 1; dy++) {
          if (Math.abs(dy) >= hw) px(x, ty + dy, 2);
          else px(x, ty + dy, f > 0.60 ? 1 : (bayerVal(x, ty + dy) < 5 ? 2 : 1));
        }
      }
    }

    // 2. Iconic right-facing large crescent blade (crisp white outer edge + Bayer engraved wake!)
    const rOuter = 59.0, rInner = 51.0, innerOffX = -21.0;
    for (let y = 16; y <= 140; y++) {
      const dy = y - cy;
      const row = y * S;
      for (let x = 30; x <= 144; x++) {
        const dx = x - (cx - 9);
        const dOut = Math.hypot(dx, dy);
        if (dOut > rOuter + 2.2) continue;
        const dIn = Math.hypot(dx - innerOffX, dy * 1.06);
        if (dIn < rInner - 2.0) continue;
        if (dx < -22) continue;
        if (dOut > rOuter || dIn < rInner) {
          grid[row + x] = 2;
          continue;
        }
        const edgeDist = rOuter - dOut;
        const sweep = Math.abs((1 - edgeDist / 26) - edgeFlash);
        let dens;
        if (edgeDist < 6.0) dens = 0; // blinding pure-white leading razor edge
        else if (edgeDist < 12.0) dens = sweep < 0.25 ? 0 : 2.0;
        else if (edgeDist < 19.0) dens = sweep < 0.22 ? 0 : 5.5;
        else if (edgeDist < 26.5) dens = 9.0;
        else dens = 12.2;
        if (edgeDist > 8 && edgeDist < 24 && Math.abs(dy) > 10 && (((x - y) & 7) === 0)) dens += 2.2;
        grid[row + x] = bayerVal(x, y) < dens ? 2 : 1;
      }
    }

    // 3. Sharp spark glints at nose and upper/lower crescent horns
    const glints = [
      [cx + 46, cy, 7],
      [cx + 15, cy - 51, 5],
      [cx + 15, cy + 51, 5],
    ];
    for (let i = 0; i < 3; i++) {
      if (i > 0 && ((t + i * 7) % 12 > 7)) continue;
      flare(glints[i][0], glints[i][1], glints[i][2]);
    }

    // Trailing wind-spark flecks
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.17) % 1;
      const sx = cx + 13 - su * 52;
      const sy = cy - 40 + i * 16 + Math.sin(phase + i) * 4.5;
      if (sx > 14) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const d = Math.abs(dx) + Math.abs(dy);
            if (d <= 1) px(sx + dx, sy + dy, 1);
            else if (d <= 2) px(sx + dx, sy + dy, 2);
          }
        }
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crescentwave_mono;
},
function(){
const piercethrust_mono = (() => {
  // 貫通突き　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function windRing(rxPos, ryRadius, front, fade) {
    const rx = 10.2, steps = 110;
    const th = (front ? 3.5 : 2.5) * (1 - fade * 0.42);
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.cos(a);
      if (front ? z < 0 : z >= 0) continue;
      if (fade > 0.5 && Math.sin(a * 6) < -0.2) continue;
      disc(rxPos + z * rx, 78 + Math.sin(a) * ryRadius, th + 1.6, 2, -1);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.cos(a);
      if (front ? z < 0 : z >= 0) continue;
      if (fade > 0.5 && Math.sin(a * 6) < -0.2) continue;
      disc(rxPos + z * rx, 78 + Math.sin(a) * ryRadius, th, 1, front ? (fade < 0.4 ? 0 : 4.2) : 8.5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const thrust = Math.sin(u * TAU) * 0.5 + 0.5;
    const tipX = 126 + thrust * 10;
    const tailX = 19;
    const cy = 78;

    const r1u = u, r2u = (u + 0.5) % 1;
    const rings = [
      { x: 96 - r1u * 53, ry: 24 + r1u * 23, fade: r1u },
      { x: 96 - r2u * 53, ry: 24 + r2u * 23, fade: r2u },
    ];

    // 1. Back halves of tilted sonic shock rings
    for (const r of rings) windRing(r.x, r.ry, false, r.fade);

    // 2. Razor needle-sharp piercing lance flash
    for (let x = tailX; x <= tipX; x++) {
      const f = (x - tailX) / Math.max(1, tipX - tailX);
      const hw = f > 0.72
        ? 8.4 * (1 - (f - 0.72) / 0.28)
        : 1.6 + Math.pow(f / 0.72, 1.5) * 6.8;
      const hwi = Math.ceil(hw + 2);
      for (let dy = -hwi; dy <= hwi; dy++) {
        const ad = Math.abs(dy);
        if (ad > hw) { px(x, cy + dy, 2); continue; }
        const rn = ad / Math.max(1, hw);
        const dens = (rn < 0.55 || f > 0.76) ? 0 : (rn < 0.82 ? 3.0 : 7.5);
        px(x, cy + dy, bayerVal(x, cy + dy) < dens ? 2 : 1);
      }
    }

    // Crisp parallel sonic speed lines
    for (let i = 0; i < 2; i++) {
      const sy = cy + (i === 0 ? -18 : 18);
      const slide = ((u * 2 + i * 0.4) % 1) * 35;
      const sx1 = 112 - slide, sx0 = Math.max(22, sx1 - 32);
      for (let x = Math.round(sx0); x <= Math.round(sx1); x++) {
        px(x, sy - 2, 2); px(x, sy + 2, 2);
        px(x, sy - 1, 1); px(x, sy, 1); px(x, sy + 1, 1);
      }
    }

    // 3. Front halves of tilted shock rings
    for (const r of rings) windRing(r.x, r.ry, true, r.fade);

    // 4. Tip cross flare star
    const fl = thrust > 0.45 ? 10 : 7;
    for (let k = -fl - 1; k <= fl + 1; k++) {
      px(tipX - 5, cy + k, 2);
      px(tipX - 6, cy + k, 2); px(tipX - 4, cy + k, 2);
    }
    for (let k = -fl; k <= fl; k++) {
      px(tipX - 5, cy + k, 1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return piercethrust_mono;
},
function(){
const shockring_mono = (() => {
  // 地面衝撃波　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function shockEllipse(rx, ry, thick, breakAmt, inner) {
    const steps = 170;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.25 && Math.sin(a * 9 + (inner ? 0.5 : 0)) < -0.95 + breakAmt * 1.15) continue;
      const th = thick * (Math.sin(a) < 0 ? 0.78 : 1.08);
      disc(78 + Math.cos(a) * rx, 82 + Math.sin(a) * ry, th + 1.8, 2, -1);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.25 && Math.sin(a * 9 + (inner ? 0.5 : 0)) < -0.95 + breakAmt * 1.15) continue;
      const ex = 78 + Math.cos(a) * rx;
      const ey = 82 + Math.sin(a) * ry;
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.78 : 1.08);
      disc(ex, ey, th, 1, inner ? 3.2 : 6.0);
      disc(ex, ey - 1.2, th * 0.65, 1, inner ? 0 : (back ? 2.5 : 0.5));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p1 = (u + 0.42) % 1;
    const p2 = (u + 0.08) % 1;
    grid.fill(0);

    const rx1 = 22 + p1 * 41, ry1 = rx1 * 0.58;
    const th1 = 7.2 * (1 - p1 * 0.55) + 1.6;
    shockEllipse(rx1, ry1, th1, Math.max(0, (p1 - 0.45) / 0.55), false);

    const rx2 = 18 + p2 * 41, ry2 = rx2 * 0.58;
    const th2 = 5.8 * (1 - p2 * 0.52) + 1.6;
    shockEllipse(rx2, ry2, th2, Math.max(0, (p2 - 0.55) / 0.45), true);

    const core = Math.pow(1 - Math.min(p1, p2), 1.4);
    disc(78, 82, 5.8 + core * 5.2, 2, -1);
    disc(78, 82, 3.8 + core * 3.8, 1, -1);

    // Outer flying dust clods & bright splinters
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + 0.2;
      const su = (u + i * 0.071) % 1;
      const r = 29 + su * 36;
      const px0 = 78 + Math.cos(a) * r;
      const py0 = 82 + Math.sin(a) * r * 0.58 - Math.sin(su * Math.PI) * 11;
      const sz = (i % 4 === 0) ? 3.2 - su * 1.1 : 2.1 - su * 0.6;
      disc(px0, py0, Math.max(1.0, sz) + 1.4, 2, -1);
      disc(px0, py0, Math.max(0.7, sz), 1, (i % 3 === 0) ? 0 : 4.5);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shockring_mono;
},
function(){
const groundcrack_mono = (() => {
  // 地割れ衝撃　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 78, cy = 78;

  // Piecewise jagged polylines for authentic sharp shattered-earth cracks!
  const branches = [
    [-0.22, 65, 6.2, 0.54, -0.62],
    [0.72, 61, 5.8, 0.50, 0.58],
    [1.72, 63, 6.0, 0.58, -0.55],
    [2.66, 65, 6.1, 0.48, 0.60],
    [-2.42, 58, 5.4, 0.56, -0.58],
    [-1.36, 60, 5.7, 0.52, 0.54],
  ];

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function disc(x, y, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function crackArm(x0, y0, ang, len, baseW, reach, glow, seed, pass) {
    const segs = 5;
    let px0 = x0, py0 = y0;
    const segLen = len / segs;
    for (let sg = 0; sg < segs; sg++) {
      const p0 = sg / segs, p1 = (sg + 1) / segs;
      if (p0 >= reach) break;
      const kink = ((sg + seed) & 1 ? 1 : -1) * (0.28 + ((sg * 7 + seed * 3) % 5) * 0.04);
      const a = ang + kink * (sg === 0 ? 0.5 : 1);
      const nx = px0 + Math.cos(a) * segLen;
      const ny = py0 + Math.sin(a) * segLen;
      const subSteps = 10;
      for (let s = 1; s <= subSteps; s++) {
        const p = p0 + (p1 - p0) * (s / subSteps);
        if (p > reach) break;
        const bx = px0 + (nx - px0) * (s / subSteps);
        const by = py0 + (ny - py0) * (s / subSteps);
        const w = baseW * Math.pow(1 - p, 1.15);
        if (pass === 0) disc(bx, by, w + 3.2, 2, -1);
        else if (pass === 1) disc(bx, by - 0.6, w + 1.0, 1, 9.2);
        else {
          const core = Math.max(0, 1 - p * 0.85) * glow;
          if (w > 0.7 && core > 0.16) disc(bx, by, Math.max(0.7, w * 0.72), 1, core > 0.45 ? 0 : 4.2);
        }
      }
      px0 = nx; py0 = ny;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let reach, glow;
    if (u < 0.38) { reach = 1.0; glow = 0.78 + 0.22 * Math.sin((u / 0.38) * Math.PI * 2); }
    else if (u < 0.76) { const k = (u - 0.38) / 0.38; reach = 1.0 - k * 0.28; glow = 0.78 - k * 0.38; }
    else { const k = (u - 0.76) / 0.24; reach = 0.72 + Math.pow(k, 0.55) * 0.28; glow = 0.40 + k * 0.60; }

    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < 6; i++) {
        const [a, len, w, fAt, fAng] = branches[i];
        crackArm(cx, cy, a, len, w, reach, glow, i + 1, pass);
        if (reach > fAt) {
          const sub = Math.min(1, (reach - fAt) / (1 - fAt));
          crackArm(cx + Math.cos(a) * len * fAt * 0.90, cy + Math.sin(a) * len * fAt * 0.90, a + fAng, len * 0.42, w * 0.62, sub, glow * 0.85, i + 10, pass);
        }
      }
    }

    const pitR = 11.2 + glow * 2.8;
    disc(cx, cy, pitR + 4.4, 2, -1);
    disc(cx, cy, pitR + 1.8, 1, 6.5);
    disc(cx, cy, pitR * 0.82, 1, 2.0);
    disc(cx, cy, pitR * 0.56, 1, 0);

    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const b = branches[i];
      const d = 14 + su * 35;
      const sx = cx + Math.cos(b[0]) * d, sy = cy + Math.sin(b[0]) * d - su * 7.5;
      disc(sx, sy, 2.5, 2, -1);
      disc(sx, sy, 1.3, 1, -1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return groundcrack_mono;
},
function(){
const iceshatter_mono = (() => {
  // 氷結粉砕　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 78, cy = 78;

  const shards = [
    [-13, -15, [[0, -13], [15, -4], [9, 13], [-11, 9]], -0.75, -0.82, -1.6],
    [13, -15, [[-9, -13], [13, -7], [11, 11], [-9, 9]], 0.78, -0.78, 1.5],
    [-18, 4, [[-11, -9], [9, -11], [13, 9], [-7, 13]], -0.96, 0.14, -1.3],
    [18, 4, [[-9, -9], [13, -11], [9, 11], [-11, 9]], 0.96, 0.18, 1.4],
    [-9, 18, [[-13, -7], [9, -11], [13, 7], [-7, 13]], -0.58, 0.85, 1.7],
    [11, 18, [[-9, -11], [13, -4], [9, 13], [-11, 7]], 0.62, 0.82, -1.5],
    [0, -2, [[-9, -9], [9, -7], [7, 11], [-9, 7]], 0.1, -0.4, 1.1],
    [0, -28, [[-9, 2], [2, -9], [11, 4], [0, 9]], 0.05, -1.0, -2.0],
  ];

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function inPoly(px0, py0, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > py0) !== (yj > py0)) && (px0 < ((xj - xi) * (py0 - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.18) % 1;
    grid.fill(0);

    let burst, scale;
    if (p < 0.62) {
      const k = p / 0.62;
      burst = Math.pow(k, 0.72) * 30.0;
      scale = 1.0 - k * 0.42;
    } else {
      const k = (p - 0.62) / 0.38;
      burst = 30.0 * (1 - k * k);
      scale = 0.58 + k * 0.42;
    }

    // 1. Center cracking flash
    if (burst < 15) {
      const f = (15 - burst) / 15;
      const r = Math.round(9 + f * 13);
      for (let k = -r - 1; k <= r + 1; k++) {
        px(cx + k, cy - 1, 2); px(cx + k, cy + 1, 2);
        px(cx - 1, cy + k, 2); px(cx + 1, cy + k, 2);
      }
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, 1); px(cx, cy + k, 1);
      }
    }

    // 2. Angular faceted crystal shards spinning outward
    for (let i = 0; i < shards.length; i++) {
      const [ox, oy, pts, dx, dy, rot] = shards[i];
      const sx = cx + ox + dx * burst;
      const sy = cy + oy + dy * burst;
      const ang = (burst / 30.0) * rot;
      const cs = Math.cos(ang), sn = Math.sin(ang);
      const tPts = pts.map(([vx, vy]) => [(vx * cs - vy * sn) * scale, (vx * sn + vy * cs) * scale]);
      const rad = Math.ceil(18 * scale) + 2;

      for (let qy = -rad; qy <= rad; qy++) {
        for (let qx = -rad; qx <= rad; qx++) {
          if (!inPoly(qx, qy, tPts)) continue;
          const xx = Math.round(sx + qx), yy = Math.round(sy + qy);
          const lit = -(qx * 0.55 + qy * 0.75) / Math.max(1, rad * 0.65);
          const dens = lit > 0.40 ? 0 : lit > 0.10 ? 2.0 : lit > -0.25 ? 5.5 : lit > -0.58 ? 9.5 : 12.6;
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        }
      }
      // Crisp 2px inner black border outline per shard edge
      for (let j = 0; j < tPts.length; j++) {
        const a = tPts[j], b = tPts[(j + 1) % tPts.length];
        const len = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
        for (let s = 0; s <= len; s++) {
          const f = s / len;
          const ex = sx + a[0] + (b[0] - a[0]) * f;
          const ey = sy + a[1] + (b[1] - a[1]) * f;
          px(ex, ey, 2);
          px(ex + (a[1] - b[1]) / len * 1.1, ey + (b[0] - a[0]) / len * 1.1, 2);
        }
      }
    }

    // 3. Flying cold frost particles & tiny snowflake glints
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.14;
      const d = 16 + burst * 1.42 + (i % 3) * 5;
      if (d > 62) continue;
      const fx = Math.round(cx + Math.cos(a) * d);
      const fy = Math.round(cy + Math.sin(a) * d);
      const r = (i % 3 === 0 && burst > 6) ? 4 : 2;
      for (let k = -r - 1; k <= r + 1; k++) {
        px(fx + k, fy - 1, 2); px(fx + k, fy + 1, 2);
        px(fx - 1, fy + k, 2); px(fx + 1, fy + k, 2);
      }
      for (let k = -r; k <= r; k++) { px(fx + k, fy, 1); px(fx, fy + k, 1); }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iceshatter_mono;
},
function(){
const blizzardswirl_mono = (() => {
  // 吹雪の渦　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function snowflake(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    if (r >= 4) {
      const d = Math.round(r * 0.65);
      for (let k = -d; k <= d; k++) {
        px(ix + k, iy + k, 2); px(ix + k, iy - k, 2);
        px(ix + k, iy + k + 1, 2); px(ix + k, iy - k - 1, 2);
      }
    }
    for (let k = -r; k <= r; k++) { px(ix + k, iy, 1); px(ix, iy + k, 1); }
    if (r >= 4) {
      const d = Math.round(r * 0.62);
      for (let k = -d; k <= d; k++) { px(ix + k, iy + k, 1); px(ix + k, iy - k, 1); }
    }
  }

  const flakes = [
    [0.00, -29, 7], [0.12, 11, 5], [0.24, -9, 7], [0.36, 29, 5],
    [0.48, -36, 5], [0.60, 18, 7], [0.72, -18, 5], [0.84, 2, 5], [0.93, 33, 5],
  ];
  const bands = [
    [47, 11.2, 0.0, 5.2], [78, 13.8, 2.1, 6.2], [109, 10.6, 4.2, 4.8],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Sweeping icy wind gust ribbons racing left -> right
    for (let b = 0; b < 3; b++) {
      const [cy, amp, ph, w0] = bands[b];
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 19 + s * 116;
        const y = cy + Math.sin(s * TAU * 1.1 - phase * 2 + ph) * amp;
        const th = w0 * Math.pow(Math.sin(s * Math.PI), 0.85);
        if (th < 0.8) continue;
        disc(x, y, th + 1.6, 2, -1);
      }
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 19 + s * 116;
        const y = cy + Math.sin(s * TAU * 1.1 - phase * 2 + ph) * amp;
        const th = w0 * Math.pow(Math.sin(s * Math.PI), 0.85);
        if (th < 0.8) continue;
        disc(x, y, th, 1, 4.8);
        disc(x, y - 0.8, Math.max(0.7, th * 0.56), 1, Math.sin(s * 8 - phase * 3) > -0.1 ? 0 : 2.2);
      }
    }

    // 2. Geometric snowflakes racing left -> right with speed-dash tails
    for (let i = 0; i < flakes.length; i++) {
      const [ph, oy, r] = flakes[i];
      const fu = (u * 1.5 + ph) % 1;
      const fx = 22 + fu * 112;
      const fy = 78 + oy + Math.sin(fu * TAU * 1.4 - phase + i) * 8.5;
      if (fy < 16 || fy > 138) continue;
      if (r >= 5) {
        for (let tx = 4; tx <= 11; tx++) {
          px(fx - r - tx, fy - 1, 2); px(fx - r - tx, fy + 1, 2);
          px(fx - r - tx, fy, tx < 8 ? 1 : 2);
        }
      }
      snowflake(fx, fy, r);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blizzardswirl_mono;
},
function(){
const firenova_mono = (() => {
  // 火炎放射輪　12fps・36コマ
  const S = 160;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 80, cy = 80;
  const radLUT = new Float32Array(S * S);
  const angLUT = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    const dy = y - cy, row = y * S;
    for (let x = 0; x < S; x++) {
      const dx = x - cx;
      radLUT[row + x] = Math.hypot(dx, dy);
      angLUT[row + x] = Math.atan2(dy, dx);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.36) % 1;
    out.fill(0);

    let ringR, coreGlow;
    if (p < 0.72) {
      const k = p / 0.72;
      ringR = 26.5 + (1 - Math.pow(1 - k, 1.8)) * 21.5;
      coreGlow = 1.0 - k * 0.45;
    } else {
      const k = (p - 0.72) / 0.28;
      ringR = 48.0 - k * 19.5;
      coreGlow = 0.55 + k * 0.45;
    }

    const flickerPh = u * TAU * 4;
    const breakPhase = p > 0.65 && p < 0.82;
    const cr = 10.5 + coreGlow * 6.8;

    for (let y = 10; y < S - 10; y++) {
      const row = y * S;
      const by = (y & 3) << 2;
      for (let x = 10; x < S - 10; x++) {
        const i = row + x;
        const d = radLUT[i];
        if (d > ringR + 22) continue;
        const a = angLUT[i];
        const b = BAYER[by | (x & 3)];

        // 1. Central white-hot radiant core cleanly separated inside ring
        if (d <= cr + 4.8) {
          if (d > cr + 2.6) out[i] = 2;
          else {
            const f = d / (cr + 2.6);
            out[i] = b < (f < 0.48 ? 0 : f < 0.72 ? 3.5 : 8.0) ? 2 : 1;
          }
          continue;
        }

        // 2. Fierce radial ring of 12 licking flame tongues!
        if (breakPhase && Math.sin(a * 9 + flickerPh) < -0.5) continue;
        const tooth = Math.pow(Math.max(0, Math.sin(a * 6 + flickerPh * 0.4)), 2.2);
        const wave = Math.max(0, Math.sin(a * 12 - flickerPh * 0.8) * 3.4);
        const rInner = ringR - 5.2;
        const rOuter = ringR + 5.8 + tooth * 11.2 + wave;

        if (d >= rInner - 2.0 && d <= rOuter + 2.0) {
          if (d < rInner || d > rOuter) out[i] = 2;
          else {
            const f = (d - rInner) / Math.max(1, rOuter - rInner);
            const dens = f < 0.25 ? 0 : f < 0.48 ? 2.5 : f < 0.72 ? 6.5 : f < 0.90 ? 10.2 : 13.0;
            out[i] = b < dens ? 2 : 1;
          }
        }
      }
    }

    // 3. Flying spark flecks around outer flame tips
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.25;
      const d = Math.min(62, ringR + 13 + (i & 1) * 3.2 + Math.sin(flickerPh + i) * 2.2);
      const sx = Math.round(cx + Math.cos(a) * d);
      const sy = Math.round(cy + Math.sin(a) * d);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = dx * dx + dy * dy;
          if (dd <= 2.6) out[(sy + dy) * S + (sx + dx)] = 1;
          else if (dd <= 8.5) out[(sy + dy) * S + (sx + dx)] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firenova_mono;
},
function(){
const emberburst_mono = (() => {
  // 火の粉の飛散　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }

  const embers = [
    [-4, -44, 0.00, 5.2, 5.8], [7, 42, 0.05, 4.8, 6.2], [-9, -22, 0.11, 5.8, 4.5], [2, 20, 0.16, 4.4, 5.4],
    [0, -4, 0.21, 6.2, 4.0], [-11, -52, 0.26, 3.8, 5.0], [11, 52, 0.31, 4.1, 5.6], [-2, -31, 0.37, 5.0, 6.6],
    [4, 31, 0.42, 5.4, 5.2], [0, 7, 0.47, 4.5, 6.0], [-7, -15, 0.52, 4.4, 4.7], [9, 38, 0.57, 5.6, 5.8],
    [-9, -40, 0.62, 4.5, 6.4], [4, 13, 0.68, 5.8, 4.9], [-4, -9, 0.73, 4.1, 5.4], [7, 27, 0.78, 4.8, 4.5],
    [-11, -48, 0.83, 5.0, 5.6], [11, 48, 0.88, 4.5, 6.2], [0, -27, 0.92, 3.8, 5.2], [2, 4, 0.96, 5.2, 5.8],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < embers.length; i++) {
      const [x0, spread, ph, sz, sway] = embers[i];
      const eu = (u + ph) % 1;
      const x = 78 + x0 + spread * Math.pow(eu, 0.78) + Math.sin(eu * TAU * 2 + i) * sway;
      const y = 133 - eu * 112;
      if (x < 10 || x > S - 11 || y < 10 || y > S - 11) continue;

      const r = sz * (eu > 0.75 ? (1 - (eu - 0.75) * 2.2) : (0.78 + 0.22 * Math.sin(eu * TAU)));
      // Hot fresh bottom sparks = gleaming white; rising cooling sparks = Bayer-shaded embers!
      const coreDith = eu < 0.35 ? 0 : eu < 0.62 ? 2.5 : eu < 0.82 ? 6.5 : 10.0;
      const edgeDith = eu < 0.28 ? 2.0 : eu < 0.56 ? 5.8 : 10.5;

      if (r < 1.2) {
        disc(x, y, 2.2, 2, -1);
        px(x, y, 1);
      } else if (i % 3 === 0) {
        // Sharp diamond glowing ember mote
        const rd = Math.ceil(r + 1.5);
        for (let dy = -rd; dy <= rd; dy++) {
          for (let dx = -rd; dx <= rd; dx++) {
            const ad = Math.abs(dx) + Math.abs(dy);
            if (ad > r + 1.6) continue;
            if (ad > r) px(x + dx, y + dy, 2);
            else px(x + dx, y + dy, bayerVal(Math.round(x + dx), Math.round(y + dy)) < (ad < r * 0.5 ? coreDith : edgeDith) ? 2 : 1);
          }
        }
      } else {
        // Floating round glowing ember with trailing spark tail
        if (eu < 0.70 && r > 2.6) {
          const tx = x - Math.sign(spread) * 1.4, ty = y + r + 1.8;
          disc(tx, ty, 2.1, 2, -1);
          px(tx, ty, 1);
        }
        disc(x, y, r + 1.6, 2, -1);
        disc(x, y, r, 1, edgeDith);
        disc(x, y - 0.6, Math.max(1.0, r * 0.58), 1, coreDith);
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emberburst_mono;
},
function(){
const magmasplash_mono = (() => {
  // 溶岩噴出　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function lavaBlob(x, y, r, hot) {
    disc(x, y, r + 1.8, 2, -1);
    disc(x, y, r, 1, 9.2);
    disc(x, y - 0.6, r * 0.78, 1, 4.2);
    disc(x - 0.5, y - 1.2, r * 0.54, 1, hot > 0.5 ? 0 : 1.5);
  }

  const puffs = [
    [-25, 38, 0.05], [25, 36, 0.38], [0, 27, 0.68], [-9, 43, 0.85],
  ];
  const arcs = [
    [-1, 51, 82, 0.00], [1, 51, 86, 0.25], [-1, 36, 91, 0.50], [1, 36, 78, 0.75],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const baseX = 78, baseY = 123;

    // 1. Plump dark charcoal Bayer smoke puffs popping near top
    for (let i = 0; i < puffs.length; i++) {
      const [px0, py0, ph] = puffs[i];
      const pu = (u + ph) % 1;
      const r = Math.sin(pu * Math.PI) * 9.5;
      if (r < 2.0) continue;
      const xx = baseX + px0 + px0 * pu * 0.18;
      const yy = py0 - pu * 8.5;
      disc(xx, yy, r + 1.8, 2, -1);
      disc(xx, yy, r, 1, 12.2);
      disc(xx - 1.2, yy - 1.4, r * 0.62, 1, 7.8);
    }

    // 2. Wide viscous molten splash crown base
    const surge = Math.sin(u * TAU * 2) * 0.5 + 0.5;
    lavaBlob(baseX, baseY - 4, 18.2 + surge * 1.8, 0.9);
    lavaBlob(baseX - 20, baseY, 12.0, 0.65);
    lavaBlob(baseX + 20, baseY, 12.0, 0.65);
    lavaBlob(baseX - 11, baseY - 15, 10.2, 0.8);
    lavaBlob(baseX + 11, baseY - 15, 10.2, 0.8);

    // 3. Sweeping wide arched molten fountains breaking into heavy droplets
    for (let i = 0; i < arcs.length; i++) {
      const [side, spread, height, ph] = arcs[i];
      for (let s = 0; s <= 32; s++) {
        const f = (s / 32) * 0.56;
        const x = baseX + side * spread * f;
        const y = baseY - 7 - 4 * height * f * (1 - f);
        const rr = 5.8 * (1 - f * 0.55) + Math.sin(f * 14 - u * TAU * 4) * 0.8;
        lavaBlob(x, y, rr, 1 - f * 0.5);
      }
      for (let k = 0; k < 4; k++) {
        const su = 0.44 + ((u * 2 + ph + k * 0.25) % 1) * 0.56;
        const x = baseX + side * spread * su;
        const y = baseY - 7 - 4 * height * su * (1 - su);
        if (y > 134 || x < 12 || x > S - 13) continue;
        lavaBlob(x, y, 6.0 * (1 - (su - 0.44) * 0.55), 1 - su * 0.45);
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magmasplash_mono;
}
]);
