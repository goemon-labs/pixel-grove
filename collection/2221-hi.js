window.pixelBatch("2221-hi",[
function(){
const crossslash_hi = (() => {
  // 十字斬撃　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#300a14"), // 1 outline deep maroon-black
    hex("#6b1224"), // 2 outline dark wine
    hex("#871328"), // 3 deep wine crimson
    hex("#bf1d34"), // 4 vivid crimson slash
    hex("#e83a46"), // 5 scarlet mid
    hex("#ff7578"), // 6 bright coral-red highlight
    hex("#ffc4c7"), // 7 pale rose gleam
    hex("#fff0f0"), // 8 white-rose hot core
    hex("#ffffff"), // 9 pure white flash
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawBlade(dirX, reach, fade) {
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (Math.abs(s - 0.5) * 2 > reach) continue;
      const t = s * 2 - 1;
      const bow = (1 - t * t) * 9.5 * dirX;
      const x = 80 + dirX * t * 54 + bow * 0.4;
      const y = 80 + t * 54 - bow * 0.3;
      const loc = 1 - Math.abs(t) / Math.max(0.15, reach);
      const env = Math.sin(Math.pow(Math.max(0, Math.min(1, loc)), 0.72) * Math.PI * 0.5);
      const w = 10.6 * env * (0.48 + 0.52 * fade);
      if (w < 0.9) continue;

      discMax(x, y, w, 3);
      if (w > 2.2) discMax(x, y, w * 0.78, 4);
      if (w > 1.8) discMax(x + dirX * w * 0.1, y - w * 0.08, w * 0.56, fade > 0.35 ? 6 : 5);
      if (loc > 0.16 && fade > 0.25) {
        discMax(x + dirX * w * 0.18, y - w * 0.08, Math.max(0.8, w * 0.34), fade > 0.50 && loc > 0.28 ? 9 : 7);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const pulse = Math.cos(u * TAU) * 0.5 + 0.5;
    const reach = 0.62 + pulse * 0.38;
    const fade = 0.50 + pulse * 0.50;
    const flash = Math.pow(pulse, 1.8);

    drawBlade(1, reach, fade);
    drawBlade(-1, reach, fade);

    const flare = 0.55 + flash * 0.75;
    discMax(80, 80, 7.6 * flare, 5);
    discMax(80, 80, 5.8 * flare, 7);
    discMax(80, 80, 4.0 * flare, 9);
    const len = Math.round(12 + flash * 16);
    for (let k = -len; k <= len; k++) {
      const ak = Math.abs(k);
      const c = ak < len * 0.48 ? 9 : ak < len * 0.75 ? 7 : 6;
      setMax(80 + k, 80, c);
      setMax(80, 80 + k, c);
    }

    for (let i = 0; i < 12; i++) {
      const su = (u * 2 + i / 12) % 1;
      const a = (i / 12) * TAU + 0.38;
      const r = 20 + su * 39;
      const sx = 80 + Math.cos(a) * r;
      const sy = 80 + Math.sin(a) * r;
      const col = su < 0.45 ? 9 : su < 0.72 ? 7 : 5;
      for (let k = 0; k < 4; k++) {
        setMax(Math.round(sx - Math.cos(a) * k * 1.5), Math.round(sy - Math.sin(a) * k * 1.5), k === 0 ? col : 5);
      }
    }

    // Selective 1px deep maroon-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crossslash_hi;
},
function(){
const crescentwave_hi = (() => {
  // 三日月斬波　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#101e44"), // 1 outline deep navy
    hex("#1e468c"), // 2 outline cobalt
    hex("#194596"), // 3 dark azure wake
    hex("#2d75d4"), // 4 rich blue body
    hex("#4aa6f2"), // 5 vivid sword-wave blue
    hex("#84d4ff"), // 6 bright sky cyan
    hex("#c7f0ff"), // 7 pale ice glow
    hex("#ffffff"), // 8 pure white blade edge
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  const trails = [-44, -25, -7, 11, 29, 46];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const shiftX = Math.sin(phase) * 10 + 3.5;
    const edgeFlash = (u * 2) % 1;
    const cx = 71 + shiftX;
    const cy = 80;

    // 1. Streaming horizontal light tail ribbons behind crescent
    for (let i = 0; i < trails.length; i++) {
      const ty = Math.round(cy + trails[i]);
      const baseLen = 42 - Math.abs(trails[i]) * 0.48;
      const len = baseLen + Math.sin(phase * 2 + i * 1.1) * 10;
      const xEnd = cx + 22 - Math.abs(trails[i]) * 0.35;
      const xStart = Math.max(12, xEnd - len);
      for (let x = Math.round(xStart); x <= Math.round(xEnd); x++) {
        const f = (x - xStart) / Math.max(1, xEnd - xStart);
        if (f < 0.35 && ((x + i + t) % 3 === 0)) continue;
        const c = f > 0.72 ? 7 : f > 0.38 ? 6 : 5;
        setMax(x, ty, c);
        if (f > 0.55) setMax(x, ty + 1, Math.max(4, c - 1));
        if (f > 0.78 && i >= 1 && i <= 4) setMax(x, ty - 1, 6);
      }
    }

    // 2. Large razor right-facing crescent blade (smooth difference of two circles)
    const rOuter = 60.5;
    const rInner = 52.5;
    const innerOffX = -21.8;
    for (let y = 16; y <= 144; y++) {
      const dy = y - cy;
      for (let x = 32; x <= 148; x++) {
        const dx = x - (cx - 9);
        const dOut = Math.sqrt(dx * dx + dy * dy);
        if (dOut > rOuter) continue;
        const dIn = Math.hypot(dx - innerOffX, dy * 1.06);
        if (dIn < rInner) continue;
        if (dx < -23) continue;

        const edgeDist = rOuter - dOut;
        const thick = (dx + 23) / 83;
        const tipFade = Math.abs(dy) / rOuter;
        const sweep = Math.abs((1 - edgeDist / 27) - edgeFlash);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;

        let c;
        if (edgeDist < 4.8) c = 8;
        else if (edgeDist < 10.2) c = sweep < 0.24 ? 8 : 7;
        else if (edgeDist < 18.0) c = sweep < 0.18 ? 8 : (thr > 0.08 ? 6 : 5);
        else if (edgeDist < 27.5) c = (tipFade > 0.6 || thr > 0.15) ? 4 : 5;
        else c = 3;
        if (thick > 0.72 && edgeDist < 12) c = Math.max(c, 7);
        setMax(x, y, c);
      }
    }

    // 3. Sharp spark glints on nose & top/bottom razor horns
    const glints = [
      [cx + 48, cy, 6],
      [cx + 16, cy - 52, 4],
      [cx + 16, cy + 52, 4],
    ];
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy, sz] = glints[i];
      if (i > 0 && ((t + i * 7) % 12 > 7)) continue;
      const ix = Math.round(gx), iy = Math.round(gy);
      for (let k = -sz; k <= sz; k++) {
        const col = Math.abs(k) <= sz * 0.45 ? 8 : 6;
        setMax(ix + k, iy, col);
        setMax(ix, iy + k, col);
      }
    }

    // Trailing wind-spark flecks
    for (let i = 0; i < 12; i++) {
      const su = (u * 2 + i * 0.083) % 1;
      const sx = cx + 14 - su * 54;
      const sy = cy - 41 + i * 7.5 + Math.sin(phase + i) * 4.5;
      if (sx > 12) {
        setMax(Math.round(sx), Math.round(sy), su < 0.4 ? 8 : 6);
        setMax(Math.round(sx - 2), Math.round(sy), 5);
      }
    }

    // Selective 1px deep navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crescentwave_hi;
},
function(){
const piercethrust_hi = (() => {
  // 貫通突き　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#362e22"), // 1 outline deep warm slate-bronze
    hex("#6b593a"), // 2 outline antique gold
    hex("#8a7044"), // 3 antique platinum-gold shadow
    hex("#c9a966"), // 4 platinum gold mid
    hex("#edd28a"), // 5 champagne gold
    hex("#fff0bd"), // 6 bright pale gold glow
    hex("#dcebfa"), // 7 cool crisp wind ring highlight
    hex("#ffffff"), // 8 pure white lance core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawWindRing(rxPos, ryRadius, front, fade) {
    const rx = 10.5;
    const steps = 140;
    const th = (front ? 3.5 : 2.4) * (1 - fade * 0.42);
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.cos(a);
      if (front ? z < 0 : z >= 0) continue;
      if (fade > 0.5 && Math.sin(a * 6) < -0.2) continue;
      discMax(rxPos + z * rx, 80 + Math.sin(a) * ryRadius, th, front ? 4 : 3);
    }
    if (front && fade < 0.72) {
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const z = Math.cos(a);
        if (z < 0) continue;
        if (fade > 0.5 && Math.sin(a * 6) < -0.2) continue;
        discMax(rxPos + z * rx, 80 + Math.sin(a) * ryRadius, Math.max(0.8, th * 0.55), fade < 0.35 ? 8 : 7);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const thrust = Math.sin(u * TAU) * 0.5 + 0.5;
    const tipX = 128 + thrust * 11.5;
    const tailX = 20;
    const cy = 80;

    const r1u = u;
    const r2u = (u + 0.5) % 1;
    const rings = [
      { x: 98 - r1u * 55, ry: 25 + r1u * 23, fade: r1u },
      { x: 98 - r2u * 55, ry: 25 + r2u * 23, fade: r2u },
    ];

    // 1. Back halves of tilted sonic wind rings
    for (const r of rings) drawWindRing(r.x, r.ry, false, r.fade);

    // 2. Razor needle-sharp platinum-gold piercing thrust lance flash
    for (let x = Math.round(tailX); x <= Math.round(tipX); x++) {
      const f = (x - tailX) / Math.max(1, tipX - tailX);
      const hw = f > 0.72
        ? 8.2 * (1 - (f - 0.72) / 0.28)
        : 1.5 + Math.pow(f / 0.72, 1.5) * 6.7;
      const hwi = Math.ceil(hw + 0.2);
      for (let dy = -hwi; dy <= hwi; dy++) {
        if (Math.abs(dy) > hw + 0.15) continue;
        const rn = Math.abs(dy) / Math.max(0.6, hw);
        let c;
        if (rn < 0.44 || f > 0.78) c = 8;
        else if (rn < 0.68) c = 6;
        else if (rn < 0.86) c = 5;
        else c = 4;
        if (f < 0.18 && Math.abs(dy) > 1.4 && (x & 1) === 0) continue;
        setMax(x, cy + dy, c);
      }
    }

    // Crisp parallel sonic speed streaks
    const streaks = [-18, -11, 11, 18];
    for (let i = 0; i < streaks.length; i++) {
      const sy = cy + streaks[i];
      const slide = ((u * 2 + i * 0.25) % 1) * 36;
      const sx1 = 114 - slide;
      const sx0 = Math.max(22, sx1 - (i === 0 || i === 3 ? 32 : 24));
      for (let x = Math.round(sx0); x <= Math.round(sx1); x++) {
        const f = (x - sx0) / Math.max(1, sx1 - sx0);
        setMax(x, sy, f > 0.55 ? 8 : 7);
        if (f > 0.72) setMax(x, sy + (streaks[i] < 0 ? 1 : -1), 6);
      }
    }

    // 3. Front halves of wind rings
    for (const r of rings) drawWindRing(r.x, r.ry, true, r.fade);

    // 4. Tip impact flash star
    const fl = thrust > 0.45 ? 10 : 7;
    for (let k = -fl; k <= fl; k++) {
      setMax(Math.round(tipX - 5), cy + k, Math.abs(k) <= fl * 0.35 ? 8 : 6);
    }

    // Selective 1px deep warm slate-bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return piercethrust_hi;
},
function(){
const shockring_hi = (() => {
  // 地面衝撃波　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#362010"), // 1 outline deep umber-brown
    hex("#5c3a1d"), // 2 outline rich earth
    hex("#6b4522"), // 3 deep earth shadow
    hex("#9c6734"), // 4 rich soil ochre
    hex("#c99252"), // 5 warm sand ochre
    hex("#e8c382"), // 6 pale dust gold
    hex("#faf0c5"), // 7 bright platinum sheen
    hex("#ffffff"), // 8 pure white shock crest
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawShockEllipse(rx, ry, thick, breakAmt, innerRing) {
    const steps = 220;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.25) {
        const gap = Math.sin(a * 9 + (innerRing ? 0.5 : 0));
        if (gap < -0.95 + breakAmt * 1.15) continue;
      }
      const ex = 80 + Math.cos(a) * rx;
      const ey = 85 + Math.sin(a) * ry;
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.78 : 1.08);
      discMax(ex, ey, th, innerRing ? 4 : 3);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.25) {
        const gap = Math.sin(a * 9 + (innerRing ? 0.5 : 0));
        if (gap < -0.95 + breakAmt * 1.15) continue;
      }
      const ex = 80 + Math.cos(a) * rx;
      const ey = 85 + Math.sin(a) * ry;
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.78 : 1.08);
      discMax(ex, ey - 0.8, th * 0.72, innerRing ? (back ? 6 : 7) : 5);
      if (!back) discMax(ex, ey - 1.6, th * 0.42, innerRing ? 8 : 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p1 = (u + 0.42) % 1;
    const p2 = (u + 0.08) % 1;
    grid.fill(0);

    const rx1 = 23 + p1 * 42;
    const ry1 = rx1 * 0.58;
    const th1 = 7.4 * (1 - p1 * 0.55) + 1.6;
    drawShockEllipse(rx1, ry1, th1, Math.max(0, (p1 - 0.45) / 0.55), false);

    const rx2 = 18 + p2 * 42;
    const ry2 = rx2 * 0.58;
    const th2 = 6.0 * (1 - p2 * 0.52) + 1.5;
    drawShockEllipse(rx2, ry2, th2, Math.max(0, (p2 - 0.55) / 0.45), true);

    // Central emerging impact pulse
    const core = Math.pow(1 - Math.min(p1, p2), 1.4);
    discMax(80, 85, 4.4 + core * 5.8, 6);
    discMax(80, 85, 2.4 + core * 3.2, 8);

    // Outer disintegrating sand clods & sharp shock splinters
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU + 0.2;
      const su = (u + i * 0.05) % 1;
      const r = 30 + su * 36;
      const px0 = 80 + Math.cos(a) * r;
      const py0 = 85 + Math.sin(a) * r * 0.58 - Math.sin(su * Math.PI) * 11.5;
      const col = i % 3 === 0 ? 8 : su < 0.5 ? 6 : 5;
      if (i % 3 === 0) {
        discMax(px0, py0, Math.max(1.2, 2.8 - su * 1.1), 4);
        discMax(px0 - 0.4, py0 - 0.4, Math.max(0.7, 1.5 - su * 0.5), col);
      } else {
        setMax(Math.round(px0), Math.round(py0), col);
        setMax(Math.round(px0 + 1), Math.round(py0), 5);
      }
    }

    // Selective 1px deep umber-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shockring_hi;
},
function(){
const groundcrack_hi = (() => {
  // 地割れ衝撃　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#1c100c"), // 1 outline deep obsidian-brown
    hex("#3a2217"), // 2 dark fractured soil lip
    hex("#613c26"), // 3 warm fractured earth bevel
    hex("#8a5838"), // 4 lit rim stone edge
    hex("#bd3012"), // 5 deep ember magma
    hex("#ed6b1a"), // 6 blazing molten orange
    hex("#ffb82e"), // 7 hot golden glow
    hex("#fff2a6"), // 8 incandescent yellow core
    hex("#ffffff"), // 9 white-hot fissure heart
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 80, cy = 80;

  const branches = [
    { a: -0.22, len: 64, w: 7.0, forkAt: 0.56, forkAng: -0.65 },
    { a: 0.72, len: 59, w: 6.4, forkAt: 0.52, forkAng: 0.58 },
    { a: 1.72, len: 61, w: 6.6, forkAt: 0.60, forkAng: -0.55 },
    { a: 2.66, len: 64, w: 6.8, forkAt: 0.50, forkAng: 0.62 },
    { a: -2.42, len: 57, w: 5.9, forkAt: 0.58, forkAng: -0.58 },
    { a: -1.36, len: 59, w: 6.4, forkAt: 0.54, forkAng: 0.55 },
  ];

  function discMax(x, y, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(x - ri));
    const x1 = Math.min(S - 6, Math.ceil(x + ri));
    const y0 = Math.max(5, Math.floor(y - ri));
    const y1 = Math.min(S - 6, Math.ceil(y + ri));
    for (let py = y0; py <= y1; py++) {
      const dy = py - y;
      for (let px = x0; px <= x1; px++) {
        const dx = px - x;
        if (dx * dx + dy * dy <= r2) {
          const idx = py * S + px;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawCrackArm(x0, y0, ang, len, baseW, reach, glow, seed) {
    const steps = 66;
    let px0 = x0, py0 = y0;
    const stepLen = len / steps;
    for (let i = 1; i <= steps; i++) {
      const p = i / steps;
      if (p > reach) break;
      const zig = Math.sin(p * 18 + seed * 3.1) * 0.42 + Math.cos(p * 29 + seed) * 0.22;
      px0 += Math.cos(ang + zig) * stepLen;
      py0 += Math.sin(ang + zig) * stepLen;
      const w = baseW * Math.pow(1 - p * 0.85, 0.72);
      const coreFade = Math.max(0, 1 - p * 0.85) * glow;

      discMax(px0, py0, w + 3.3, 2);
      discMax(px0, py0 - 1.2, w + 1.5, 3);
      if (p < 0.75) discMax(px0, py0 - 1.8, w + 0.6, 4);
      if (coreFade > 0.22) discMax(px0, py0, Math.max(1.0, w * 0.82), 5);
      if (w > 2.0 && coreFade > 0.16) discMax(px0, py0, Math.max(0.9, w * 0.56), coreFade > 0.42 ? 6 : 5);
      if (w > 2.6 && coreFade > 0.52) discMax(px0, py0, Math.max(0.7, w * 0.34), coreFade > 0.78 ? 8 : 7);
      if (w > 3.2 && coreFade > 0.75) discMax(px0, py0, Math.max(0.5, w * 0.18), 9);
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

    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];
      drawCrackArm(cx, cy, b.a, b.len, b.w, reach, glow, i + 1);
      if (reach > b.forkAt) {
        const subReach = Math.min(1, (reach - b.forkAt) / (1 - b.forkAt));
        const fx = cx + Math.cos(b.a) * (b.len * b.forkAt * 0.92);
        const fy = cy + Math.sin(b.a) * (b.len * b.forkAt * 0.92);
        drawCrackArm(fx, fy, b.a + b.forkAng, b.len * 0.42, b.w * 0.65, subReach, glow * 0.85, i + 10);
      }
    }

    // Central ruptured crater pit glowing brightest
    const pitR = 12.2 + glow * 3.2;
    discMax(cx, cy, pitR + 5.0, 2);
    discMax(cx, cy, pitR + 2.4, 5);
    discMax(cx, cy, pitR * 0.86, 6);
    discMax(cx, cy, pitR * 0.64, 7);
    if (glow > 0.52) discMax(cx, cy, pitR * 0.42, 8);
    if (glow > 0.72) discMax(cx, cy, pitR * 0.24, 9);

    // Rising tiny glowing orange flecks along hot cracks
    for (let i = 0; i < 12; i++) {
      const su = (u * 2 + i / 12) % 1;
      const b = branches[i % branches.length];
      const d = 14 + su * 36;
      const sx = Math.round(cx + Math.cos(b.a) * d);
      const sy = Math.round(cy + Math.sin(b.a) * d - su * 8.0);
      setMax(sx, sy, su < 0.42 ? 8 : 6);
      setMax(sx, sy + 1, 5);
    }

    // Crisp 1px deep obsidian-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return groundcrack_hi;
},
function(){
const iceshatter_hi = (() => {
  // 氷結粉砕　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#12244a"), // 1 outline deep glacial navy
    hex("#214982"), // 2 outline glacial blue
    hex("#204b8c"), // 3 dark ice facet
    hex("#3678bf"), // 4 glacier blue mid
    hex("#5cb2eb"), // 5 clear sky cyan
    hex("#9ee0fc"), // 6 bright crystal frost
    hex("#d6f5ff"), // 7 icy sheen edge
    hex("#ffffff"), // 8 pure white glint & frost dust
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 80, cy = 80;

  const shards = [
    { ox: -14, oy: -16, pts: [[0, -14], [16, -4], [9, 14], [-11, 9]], dx: -0.75, dy: -0.82, rot: -1.6 },
    { ox: 14, oy: -16, pts: [[-9, -14], [14, -7], [11, 11], [-9, 9]], dx: 0.78, dy: -0.78, rot: 1.5 },
    { ox: -18, oy: 4, pts: [[-11, -9], [9, -11], [14, 9], [-7, 14]], dx: -0.96, dy: 0.14, rot: -1.3 },
    { ox: 18, oy: 4, pts: [[-9, -9], [14, -11], [9, 11], [-11, 9]], dx: 0.96, dy: 0.18, rot: 1.4 },
    { ox: -9, oy: 18, pts: [[-14, -7], [9, -11], [14, 7], [-7, 14]], dx: -0.58, dy: 0.85, rot: 1.7 },
    { ox: 11, oy: 18, pts: [[-9, -11], [14, -4], [9, 14], [-11, 7]], dx: 0.62, dy: 0.82, rot: -1.5 },
    { ox: 0, oy: -2, pts: [[-9, -9], [9, -7], [7, 11], [-9, 7]], dx: 0.1, dy: -0.4, rot: 1.1 },
    { ox: 0, oy: -29, pts: [[-9, 2], [2, -9], [11, 4], [0, 9]], dx: 0.05, dy: -1.0, rot: -2.0 },
  ];

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function inPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) {
        inside = !inside;
      }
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
      burst = Math.pow(k, 0.72) * 33;
      scale = 1.0 - k * 0.42;
    } else {
      const k = (p - 0.62) / 0.38;
      burst = 33 * (1 - k * k);
      scale = 0.58 + k * 0.42;
    }

    // Central cracking star flash when bursting
    if (burst < 15) {
      const f = (15 - burst) / 15;
      const r = Math.ceil(9 + f * 14);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r * 0.48 ? 8 : 7;
        setPx(cx + k, cy, c);
        setPx(cx, cy + k, c);
      }
    }

    // Angular faceted ice crystal chunks spinning outward
    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const sx = cx + sh.ox + sh.dx * burst;
      const sy = cy + sh.oy + sh.dy * burst;
      const ang = (burst / 33) * sh.rot;
      const cs = Math.cos(ang), sn = Math.sin(ang);
      const tPts = sh.pts.map(([x, y]) => [
        (x * cs - y * sn) * scale,
        (x * sn + y * cs) * scale,
      ]);
      const rad = Math.ceil(19 * scale) + 1;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (!inPoly(dx, dy, tPts)) continue;
          const px = Math.round(sx + dx), py = Math.round(sy + dy);
          const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16 - 0.5;
          // Sharp multi-facet bevel split inside each chunk
          const split = (dx * 0.68 - dy * 0.72) / Math.max(1, rad);
          const lit = -(dx * 0.55 + dy * 0.75) / Math.max(1, rad * 0.65) + thr * 0.10;
          let c;
          if (Math.abs(split) < 0.08) c = 8;
          else if (lit > 0.40) c = 8;
          else if (lit > 0.14) c = 7;
          else if (lit > -0.18) c = 6;
          else if (lit > -0.46) c = 5;
          else if (lit > -0.72) c = 4;
          else c = 3;
          setPx(px, py, c);
        }
      }
    }

    // Flying cold frost dust & crisp miniature snowflakes
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + 0.14;
      const d = 16 + burst * 1.45 + (i % 3) * 5.6;
      if (d > 66) continue;
      const fx = Math.round(cx + Math.cos(a) * d);
      const fy = Math.round(cy + Math.sin(a) * d);
      setPx(fx, fy, 8);
      if (i % 3 === 0 && burst > 7) {
        setPx(fx - 2, fy, 7); setPx(fx + 2, fy, 7);
        setPx(fx, fy - 2, 7); setPx(fx, fy + 2, 7);
        setPx(fx - 1, fy, 8); setPx(fx + 1, fy, 8);
        setPx(fx, fy - 1, 8); setPx(fx, fy + 1, 8);
      } else {
        setPx(fx + 1, fy, 6);
      }
    }

    // Selective 1px deep glacial navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iceshatter_hi;
},
function(){
const blizzardswirl_hi = (() => {
  // 吹雪の渦　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#162c54"), // 1 outline deep arctic blue
    hex("#2a5496"), // 2 outline ice blue
    hex("#2d66b5"), // 3 cool ice blue shade
    hex("#559ee6"), // 4 crisp frost cyan
    hex("#94d2fa"), // 5 pale icy wind band
    hex("#d4f0ff"), // 6 snow drift mist
    hex("#ffffff"), // 7 pure white snowflake crystal
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - ri));
    const x1 = Math.min(S - 7, Math.ceil(cx + ri));
    const y0 = Math.max(6, Math.floor(cy - ri));
    const y1 = Math.min(S - 7, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function snowflake(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    setMax(ix, iy, 7);
    for (let k = 1; k <= r; k++) {
      setMax(ix - k, iy, 7); setMax(ix + k, iy, 7);
      setMax(ix, iy - k, 7); setMax(ix, iy + k, 7);
    }
    const d = Math.round(r * 0.7);
    for (let k = 1; k <= d; k++) {
      const c = k <= r * 0.45 ? 6 : 5;
      setMax(ix - k, iy - k, c); setMax(ix + k, iy - k, c);
      setMax(ix - k, iy + k, c); setMax(ix + k, iy + k, c);
    }
    if (r >= 6) {
      const t = r - 2;
      setMax(ix - t, iy - 2, 5); setMax(ix - t, iy + 2, 5);
      setMax(ix + t, iy - 2, 5); setMax(ix + t, iy + 2, 5);
      setMax(ix - 2, iy - t, 5); setMax(ix + 2, iy - t, 5);
      setMax(ix - 2, iy + t, 5); setMax(ix + 2, iy + t, 5);
    }
  }

  const flakes = [
    { ph: 0.00, oy: -30, r: 7 }, { ph: 0.12, oy: 11, r: 5 },
    { ph: 0.24, oy: -9, r: 7 }, { ph: 0.36, oy: 30, r: 5 },
    { ph: 0.48, oy: -36, r: 5 }, { ph: 0.60, oy: 18, r: 7 },
    { ph: 0.72, oy: -18, r: 5 }, { ph: 0.84, oy: 2, r: 5 },
    { ph: 0.93, oy: 34, r: 5 }, { ph: 0.42, oy: -22, r: 4 },
  ];

  const bands = [
    { cy: 48, amp: 11.4, ph: 0.0, w: 5.2 },
    { cy: 80, amp: 14.2, ph: 2.1, w: 6.2 },
    { cy: 112, amp: 11.0, ph: 4.2, w: 4.8 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Sleek tapered icy wind gusts sweeping left -> right
    for (let b = 0; b < bands.length; b++) {
      const bn = bands[b];
      const steps = 150;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 20 + s * 120;
        const y = bn.cy + Math.sin(s * TAU * 1.1 - phase * 2 + bn.ph) * bn.amp;
        const env = Math.pow(Math.sin(s * Math.PI), 0.85);
        const th = bn.w * env;
        if (th < 0.85) continue;
        discMax(x, y, th, 4);
        discMax(x, y - 0.7, th * 0.68, 5);
        if (th > 2.4) discMax(x, y - 1.2, th * 0.36, Math.sin(s * 8 - phase * 3) > 0 ? 7 : 6);
      }
    }

    // 2. Crisp ornate ice crystals hurtling left -> right with speed tails
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const fu = (u * 1.5 + fl.ph) % 1;
      const fx = 22 + fu * 114;
      const fy = 80 + fl.oy + Math.sin(fu * TAU * 1.4 - phase + i) * 8.6;
      if (fy < 18 || fy > 141) continue;
      snowflake(fx, fy, fl.r);
      for (let k = 1; k <= 5; k++) {
        setMax(Math.round(fx - fl.r - k * 2), Math.round(fy), k < 3 ? 6 : 4);
      }
    }

    // Selective 1px deep arctic blue outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 6 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blizzardswirl_hi;
},
function(){
const firenova_hi = (() => {
  // 火炎放射輪　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#300b0e"), // 1 outline soot crimson
    hex("#5c1212"), // 2 outline warm crimson
    hex("#7a1712"), // 3 dark crimson flame base
    hex("#bd2816"), // 4 fiery scarlet
    hex("#eb5818"), // 5 blazing red-orange
    hex("#ff8e1f"), // 6 vivid orange
    hex("#ffc433"), // 7 bright amber flame
    hex("#ffe86e"), // 8 lemon heat
    hex("#fff7c2"), // 9 hot yellow-white
    hex("#ffffff"), // 10 incandescent white core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  const cx = 80, cy = 80;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.36) % 1;
    grid.fill(0);

    let ringR, coreGlow;
    if (p < 0.72) {
      const k = p / 0.72;
      ringR = 26 + (1 - Math.pow(1 - k, 1.8)) * 22;
      coreGlow = 1.0 - k * 0.45;
    } else {
      const k = (p - 0.72) / 0.28;
      ringR = 48 - k * 19.5;
      coreGlow = 0.55 + k * 0.45;
    }

    // 1. Sharp pointed radial flame tongues licking outward
    const tongues = 12;
    const flickerPh = u * TAU * 4;
    for (let i = 0; i < 240; i++) {
      const a = (i / 240) * TAU;
      const tooth = Math.pow(Math.max(0, Math.sin(a * tongues * 0.5 + flickerPh * 0.4)), 2.2);
      const wave = Math.sin(a * tongues - flickerPh * 0.8) * 3.2;
      const rOuter = ringR + 5.8 + tooth * 10.5 + Math.max(0, wave);
      const rInner = ringR - 4.6;
      if (p > 0.65 && p < 0.82 && Math.sin(a * 9 + flickerPh) < -0.5) continue;

      const steps = 12;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const r = rInner + (rOuter - rInner) * f;
        const px0 = cx + Math.cos(a) * r;
        const py0 = cy + Math.sin(a) * r;
        const c = f < 0.22 ? (p < 0.55 ? 8 : 7) : f < 0.42 ? 7 : f < 0.62 ? 6 : f < 0.78 ? 5 : f < 0.90 ? 4 : 3;
        discMax(px0, py0, f < 0.4 ? 2.4 : 1.5, c);
      }
    }

    // 2. Central glowing incandescent white-hot core clearly separated inside ring
    const cr = 10.5 + coreGlow * 6.8;
    discMax(cx, cy, cr + 3.2, 6);
    discMax(cx, cy, cr + 1.2, 7);
    discMax(cx, cy, cr * 0.80, 8);
    discMax(cx, cy, cr * 0.62, 9);
    discMax(cx, cy, cr * 0.44, 10);

    // 3. Flying ember sparks around flame tips
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + 0.25;
      const d = Math.min(61, ringR + 13.5 + (i % 2) * 3.2 + Math.sin(flickerPh + i) * 2.0);
      const sx = Math.round(cx + Math.cos(a) * d);
      const sy = Math.round(cy + Math.sin(a) * d);
      setMax(sx, sy, i % 3 === 0 ? 9 : 7);
      setMax(sx - Math.round(Math.cos(a)), sy - Math.round(Math.sin(a)), 5);
    }

    // Selective 1px deep soot-crimson outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firenova_hi;
},
function(){
const emberburst_hi = (() => {
  // 火の粉の飛散　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#2e100d"), // 1 outline deep soot-brown
    hex("#5c1d14"), // 2 outline warm red-brown
    hex("#8a1c12"), // 3 fading crimson ember
    hex("#d13b14"), // 4 warm red-orange
    hex("#f57a1a"), // 5 vivid glowing orange
    hex("#ffbe2e"), // 6 bright golden yellow
    hex("#ffea82"), // 7 hot pale lemon
    hex("#fff7c7"), // 8 creamy spark
    hex("#ffffff"), // 9 fresh white-hot spark
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  const embers = [
    { x0: -5, spread: -46, ph: 0.00, sz: 5.2, sway: 5.8 },
    { x0: 7, spread: 43, ph: 0.05, sz: 4.8, sway: 6.4 },
    { x0: -9, spread: -23, ph: 0.11, sz: 5.9, sway: 4.5 },
    { x0: 2, spread: 21, ph: 0.16, sz: 4.4, sway: 5.5 },
    { x0: 0, spread: -5, ph: 0.21, sz: 6.4, sway: 4.0 },
    { x0: -11, spread: -54, ph: 0.26, sz: 3.9, sway: 5.0 },
    { x0: 11, spread: 54, ph: 0.31, sz: 4.1, sway: 5.6 },
    { x0: -2, spread: -32, ph: 0.37, sz: 5.0, sway: 6.8 },
    { x0: 5, spread: 32, ph: 0.42, sz: 5.5, sway: 5.2 },
    { x0: 0, spread: 7, ph: 0.47, sz: 4.6, sway: 6.1 },
    { x0: -7, spread: -16, ph: 0.52, sz: 4.4, sway: 4.8 },
    { x0: 9, spread: 39, ph: 0.57, sz: 5.7, sway: 5.9 },
    { x0: -9, spread: -41, ph: 0.62, sz: 4.6, sway: 6.6 },
    { x0: 5, spread: 14, ph: 0.68, sz: 5.9, sway: 5.0 },
    { x0: -5, spread: -9, ph: 0.73, sz: 4.1, sway: 5.5 },
    { x0: 7, spread: 27, ph: 0.78, sz: 4.8, sway: 4.6 },
    { x0: -11, spread: -50, ph: 0.83, sz: 5.0, sway: 5.6 },
    { x0: 11, spread: 50, ph: 0.88, sz: 4.6, sway: 6.4 },
    { x0: 0, spread: -27, ph: 0.92, sz: 3.9, sway: 5.2 },
    { x0: 2, spread: 5, ph: 0.96, sz: 5.2, sway: 5.9 },
    { x0: -3, spread: 18, ph: 0.24, sz: 3.2, sway: 4.8 },
    { x0: 4, spread: -36, ph: 0.66, sz: 3.4, sway: 5.3 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const eu = (u + e.ph) % 1;
      const x = 80 + e.x0 + e.spread * Math.pow(eu, 0.78) + Math.sin(eu * TAU * 2 + i) * e.sway;
      const y = 136 - eu * 116;
      if (x < 10 || x > S - 11 || y < 12 || y > S - 11) continue;

      let cCore, cMid, cEdge;
      if (eu < 0.22) { cCore = 9; cMid = 8; cEdge = 7; }
      else if (eu < 0.42) { cCore = 9; cMid = 7; cEdge = 6; }
      else if (eu < 0.64) { cCore = 8; cMid = 6; cEdge = 5; }
      else if (eu < 0.84) { cCore = 6; cMid = 5; cEdge = 4; }
      else { cCore = 5; cMid = 4; cEdge = 3; }

      const r = e.sz * (eu > 0.75 ? 1 - (eu - 0.75) * 2.1 : 0.78 + 0.22 * Math.sin(eu * TAU));
      if (r < 1.2) {
        setMax(Math.round(x), Math.round(y), cCore);
      } else if (i % 3 === 0) {
        // Sharp diamond glowing ember spark
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const man = Math.abs(dx) + Math.abs(dy);
            if (man > r * 1.15) continue;
            const c = man < r * 0.42 ? cCore : man < r * 0.78 ? cMid : cEdge;
            setMax(Math.round(x + dx), Math.round(y + dy), c);
          }
        }
      } else {
        discMax(x, y, r, cEdge);
        discMax(x, y - 0.6, r * 0.72, cMid);
        discMax(x, y - 1.0, Math.max(0.7, r * 0.42), cCore);
        if (eu < 0.72 && r > 2.6) {
          for (let k = 1; k <= 4; k++) {
            setMax(Math.round(x - Math.sign(e.spread) * k * 0.5), Math.round(y + r + k * 1.3), k < 3 ? cEdge : 3);
          }
        }
      }
    }

    // Selective 1px deep soot-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emberburst_hi;
},
function(){
const magmasplash_hi = (() => {
  // 溶岩噴出　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#1f0d11"), // 1 outline deep obsidian
    hex("#362c31"), // 2 dark charcoal smoke
    hex("#54464c"), // 3 smoke mid
    hex("#7a686e"), // 4 smoke highlight
    hex("#7a1316"), // 5 dark viscous crimson lava
    hex("#b8241b"), // 6 deep molten red
    hex("#e84e1a"), // 7 fiery lava red-orange
    hex("#fc8b1e"), // 8 glowing orange magma
    hex("#ffc833"), // 9 incandescent amber
    hex("#fff3a3"), // 10 hot yellow-white glint
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function drawLavaBlob(x, y, r, hot) {
    discMax(x, y, r, 5);
    discMax(x, y - 0.5, r * 0.82, 6);
    discMax(x - 0.3, y - 1.0, r * 0.65, 7);
    discMax(x - 0.6, y - 1.4, r * 0.48, hot > 0.5 ? 9 : 8);
    if (hot > 0.7 && r > 4.0) discMax(x - 0.9, y - 1.6, r * 0.24, 10);
  }

  const puffs = [
    { x: -25, y: 39, ph: 0.05 }, { x: 25, y: 36, ph: 0.38 },
    { x: 0, y: 27, ph: 0.68 }, { x: -9, y: 44, ph: 0.85 },
  ];

  const arcs = [
    { side: -1, spread: 52, height: 84, ph: 0.00 },
    { side: 1, spread: 52, height: 88, ph: 0.25 },
    { side: -1, spread: 36, height: 93, ph: 0.50 },
    { side: 1, spread: 36, height: 80, ph: 0.75 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const baseX = 80, baseY = 126;

    // 1. Billowing dark smoke puffs near arc apex
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const pu = (u + pf.ph) % 1;
      const r = Math.sin(pu * Math.PI) * 9.5;
      if (r < 2.0) continue;
      const px0 = baseX + pf.x + pf.x * pu * 0.18;
      const py0 = pf.y - pu * 9.0;
      discMax(px0, py0, r, 2);
      discMax(px0 - 1.1, py0 - 1.1, r * 0.74, 3);
      discMax(px0 - 1.8, py0 - 1.8, r * 0.44, 4);
    }

    // 2. Wide molten splash crown base
    const surge = Math.sin(u * Math.PI * 4) * 0.5 + 0.5;
    drawLavaBlob(baseX, baseY - 4, 18.8 + surge * 1.8, 0.9);
    drawLavaBlob(baseX - 20, baseY, 12.2, 0.65);
    drawLavaBlob(baseX + 20, baseY, 12.2, 0.65);
    drawLavaBlob(baseX - 11, baseY - 16, 10.6, 0.8);
    drawLavaBlob(baseX + 11, baseY - 16, 10.6, 0.8);

    // 3. Sweeping viscous molten lava arcs & heavy glowing falling droplets
    for (let i = 0; i < arcs.length; i++) {
      const ar = arcs[i];
      const segs = 44;
      for (let s = 0; s <= segs; s++) {
        const f = (s / segs) * 0.56;
        const x = baseX + ar.side * ar.spread * f;
        const y = baseY - 7 - 4 * ar.height * f * (1 - f);
        const rr = 6.0 * (1 - f * 0.54) + Math.sin(f * 14 - u * Math.PI * 8) * 0.8;
        drawLavaBlob(x, y, rr, 1 - f * 0.5);
      }
      for (let k = 0; k < 5; k++) {
        const su = 0.44 + ((u * 2 + ar.ph + k * 0.2) % 1) * 0.56;
        const x = baseX + ar.side * ar.spread * su;
        const y = baseY - 7 - 4 * ar.height * su * (1 - su);
        if (y > 136 || x < 14 || x > S - 15) continue;
        drawLavaBlob(x, y, 6.0 * (1 - (su - 0.44) * 0.55), 1 - su * 0.45);
      }
    }

    // Crisp 1px deep obsidian outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magmasplash_hi;
}
]);
