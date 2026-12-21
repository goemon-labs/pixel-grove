window.pixelBatch("2241-iso",[
function(){
const starfall_iso = (() => {
  // 星屑の雨（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#161e3e", "#ba7816", "#f8c630", "#fff092",
    "#2e86d4", "#72d6ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function drawIsoStar5(cx, cy, outerR, rot, isGold, twinkle) {
    const innerR = outerR * 0.44;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k & 1) === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const rad = Math.ceil(outerR + 2);
    // Subtle extruded 3D bevel underside shifted down-right
    for (let pass = 0; pass < 2; pass++) {
      const ox = pass === 0 ? 1.2 : 0, oy = pass === 0 ? 1.5 : 0;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          let inside = false;
          for (let i = 0, j = 9; i < 10; j = i++) {
            const xi = pts[i][0], yi = pts[i][1];
            const xj = pts[j][0], yj = pts[j][1];
            if (((yi > dy) !== (yj > dy)) && (dx < ((xj - xi) * (dy - yi)) / (yj - yi) + xi)) inside = !inside;
          }
          if (!inside) continue;
          if (pass === 0) {
            px(cx + dx + ox, cy + dy + oy, isGold ? 2 : 5);
            continue;
          }
          const d = Math.hypot(dx, dy);
          let c;
          if (d < outerR * 0.36 && twinkle > 0.35) c = 7;
          else if (isGold) c = dy < 0 ? (twinkle > 0.65 ? 7 : 4) : (dy > outerR * 0.25 ? 2 : 3);
          else c = dy < 0 ? (twinkle > 0.65 ? 7 : 6) : 5;
          px(cx + dx, cy + dy, c);
        }
      }
    }
    if (twinkle > 0.7) {
      const g = Math.ceil(outerR + 1.5);
      px(cx - g, cy, 7); px(cx + g, cy, 7);
      px(cx, cy - g, 7); px(cx, cy + g, 7);
    }
  }

  const stars = [
    { x0: 54, y0: 11, dist: 46, r: 5.4, gold: true,  ph: 0.00 },
    { x0: 68, y0: 21, dist: 48, r: 4.0, gold: false, ph: 0.14 },
    { x0: 40, y0: 9,  dist: 36, r: 4.6, gold: false, ph: 0.29 },
    { x0: 63, y0: 35, dist: 44, r: 5.1, gold: true,  ph: 0.43 },
    { x0: 47, y0: 23, dist: 40, r: 3.9, gold: true,  ph: 0.56 },
    { x0: 70, y0: 14, dist: 56, r: 5.5, gold: false, ph: 0.69 },
    { x0: 56, y0: 44, dist: 34, r: 4.2, gold: false, ph: 0.81 },
    { x0: 44, y0: 16, dist: 46, r: 4.7, gold: true,  ph: 0.92 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const su = (u + st.ph) % 1;
      const sx = st.x0 - su * st.dist * 0.72;
      const sy = st.y0 + su * st.dist * 0.72;
      if (sx < 10 || sx > 72 || sy < 9 || sy > 72) continue;

      const tailLen = 13 + st.r * 1.5;
      for (let k = 1; k <= tailLen; k++) {
        const f = k / tailLen;
        const tx = sx + k * 0.72, ty = sy - k * 0.72;
        if (tx > 75 || ty < 6) continue;
        const c = st.gold ? (f < 0.35 ? 7 : f < 0.68 ? 4 : 3) : (f < 0.35 ? 7 : f < 0.68 ? 6 : 5);
        px(tx, ty, c);
        if (f < 0.45) px(tx + 0.5, ty + 0.5, st.gold ? 4 : 6);
      }

      // Faint 2:1 ground impact sparkle ripple as star nears bottom of trajectory
      if (su > 0.78) {
        const rr = ((su - 0.78) / 0.22) * 5.0;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU;
          px(sx + Math.cos(a) * rr, sy + st.r + Math.sin(a) * rr * 0.48, st.gold ? 4 : 6);
        }
      }

      const twinkle = Math.sin(u * TAU * 3 + i * 1.35) * 0.5 + 0.5;
      drawIsoStar5(sx, sy, st.r * (0.85 + 0.18 * twinkle), su * 1.2 + i, st.gold, twinkle);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starfall_iso;
},
function(){
const moonblade_iso = (() => {
  // 月光の刃（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#1c163a", "#3a3480", "#6c72ce", "#aca0ee", "#d6e4ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function starDust(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, sz >= 2 ? 6 : 4);
    if (sz >= 1) {
      px(ix - 1, iy, 4); px(ix + 1, iy, 4);
      px(ix, iy - 1, 4); px(ix, iy + 1, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 37 + Math.sin(phase) * 2.4;
    const cy = 40 + Math.cos(phase * 2) * 1.2;
    const sheenY = -27 + u * 54;
    const cs = Math.cos(0.24), sn = Math.sin(0.24);

    // 1. Trailing mystical lavender crescent star dust drifting upper-left
    for (let i = 0; i < 10; i++) {
      const su = (u + i * 0.1) % 1;
      const sy = cy - 22 + i * 4.8 + Math.sin(phase + i) * 2.0 - su * 6;
      const sx = cx + 11 - su * 28 - Math.abs(sy - cy) * 0.38;
      if (sx < 7 || sy < 8 || sy > 73) continue;
      if (i % 2 === 0) starDust(sx, sy, su < 0.4 ? 1 : 0);
      else px(sx, sy, su < 0.35 ? 6 : 4);
    }

    // 2. Extruded thickness wall + gleaming tilted 2:1 moon crescent blade
    const drawMoon = (offY, wall) => {
      const rOut = 29.0, rIn = 25.8, inOffX = -9.5;
      for (let y = 8; y <= 74; y++) {
        for (let x = 14; x <= 74; x++) {
          const rx = x - cx, ry = y - (cy + offY);
          const dx = rx * cs + ry * sn;
          const dy = (-rx * sn + ry * cs) * 1.12;
          const dO = Math.hypot(dx, dy);
          if (dO > rOut) continue;
          const dI = Math.hypot(dx - inOffX, dy * 1.03);
          if (dI < rIn) continue;
          if (dx < -4.5) continue;
          if (wall) {
            px(x, y, dx < 8 ? 2 : 3);
            continue;
          }
          const edge = rOut - dO;
          const along = Math.abs(dy - sheenY);
          const belly = Math.min(1, edge / 10.5);
          let c;
          if (along < 4.5 && edge < 6.4) c = 6;
          else if (along < 8.0 && edge < 7.8) c = 5;
          else if (edge < 2.2) c = 5;
          else if (belly < 0.48) c = 3;
          else if (dx < 9 && ((x + y) & 1) === 0) c = 4;
          else c = dx < 11 ? 2 : 3;
          if (dy < -19 || dy > 19) c = edge < 2.3 ? 6 : 4;
          px(x, y, c);
        }
      }
    };
    drawMoon(4.0, true);
    drawMoon(0.0, false);

    // 3. Razor tip stars at upper & lower crescent horns
    const hornGlow = Math.sin(phase * 2) * 0.5 + 0.5;
    starDust(cx + 15, cy - 23, hornGlow > 0.5 ? 2 : 1);
    starDust(cx + 8, cy + 26, hornGlow < 0.5 ? 2 : 1);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moonblade_iso;
},
function(){
const shadowclaw_iso = (() => {
  // 闇の爪痕（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#100816", "#281038", "#521e70",
    "#92162a", "#e02a3e", "#ff868c", "#443056",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }

  // Four razor-sharp curved claw marks raking diagonally across an isometric 2:1 plane!
  const claws = [
    { offX: -12, offY: -10, w: 2.5, bow: 4.0, len: 0.90, lag: 0.00 },
    { offX: -4,  offY: -3,  w: 3.1, bow: 4.8, len: 1.00, lag: 0.04 },
    { offX: 4,   offY: 4,   w: 3.1, bow: 4.5, len: 0.98, lag: 0.08 },
    { offX: 12,  offY: 11,  w: 2.4, bow: 3.8, len: 0.85, lag: 0.12 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.20) % 1;
    grid.fill(0);

    // Rising dark violet smoke wisps drifting upward from gouged isometric surface
    for (let i = 0; i < 5; i++) {
      const su = (u + i * 0.2) % 1;
      const sx = 24 + i * 8 + Math.sin(su * Math.PI * 2 + i) * 1.5;
      const sy = 46 - i * 2.5 - su * 14;
      const r = Math.sin(su * Math.PI) * 3.0;
      if (r < 0.8 || sy < 9) continue;
      disc(sx, sy, r, 7);
    }

    for (let c = 0; c < claws.length; c++) {
      const cl = claws[c];
      const lp = Math.max(0, Math.min(1, p - cl.lag));
      const pulse = Math.sin(lp * Math.PI * 2) * 0.5 + 0.5;
      const reach = 0.72 + pulse * 0.28;
      const fade = 0.52 + pulse * 0.48;
      const steps = 86;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        if (Math.abs(s - 0.5) * 2 > reach) continue;
        const tv = s * 2 - 1;
        // 2:1 diagonal rake: far upper-right -> near lower-left (with perspective thickening!)
        const span = tv * 23.0 * cl.len;
        const bow = (1 - tv * tv) * cl.bow;
        const x = 41 + cl.offX - span + bow * 0.45;
        const y = 42 + cl.offY + span * 0.58 + bow * 0.55;
        const persp = 0.82 + (tv + 1) * 0.18;
        const loc = 1 - Math.abs(tv) / Math.max(0.15, reach);
        const w = cl.w * Math.pow(Math.max(0, Math.min(1, loc)), 0.75) * (0.65 + 0.35 * fade) * persp;
        if (w < 0.38) continue;
        disc(x, y, w, 2);
        if (w > 0.9) disc(x - 0.4, y - 0.4, w * 0.62, 3);
        const edgeSide = (c < 2 ? -1 : 1) * w * 0.7;
        if (loc > 0.12 && fade > 0.35) px(x + edgeSide * 0.7, y + edgeSide * 0.7, fade > 0.68 ? 5 : 4);
        if (w > 1.7) px(x, y, 1);
      }
      // Sharp crimson ripping sparks bursting along scar edges
      const su = (u * 2.5 + c * 0.23) % 1;
      const pos = c % 2 === 0 ? -7 : 7;
      const bx = 41 + cl.offX - pos, by = 42 + cl.offY + pos * 0.58;
      const dx = (c % 2 === 0 ? -1 : 1) * su * 6.5;
      const dy = -su * 6.0;
      px(bx + dx, by + dy, su < 0.45 ? 6 : 5);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowclaw_iso;
},
function(){
const curseseal_iso = (() => {
  // 呪印の輪（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#140818", "#36124c", "#68228a",
    "#9a1834", "#e02640", "#ff7280", "#ffe0e4",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, baseCy = 46, aspect = 0.50;

  function proj(r, ang, zLift = 0) {
    return [cx + Math.cos(ang) * r, baseCy + Math.sin(ang) * r * aspect - zLift];
  }
  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const d = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const stepIdx = Math.floor(u * 8);
    const sub = (u * 8) - stepIdx;
    const jerk = stepIdx + Math.min(1, sub * 3.5);
    const rotInner = -(jerk / 8) * TAU;
    const rotOuter = u * TAU * 0.5;
    const p1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const p2 = Math.exp(-Math.pow((u - 0.34) / 0.08, 2));
    const pulse = Math.min(1, p1 + p2);
    const squeeze = 1.0 - pulse * 0.09;

    // 1. Extruded outer 2:1 cursed purple ring + spikes
    const rOut = 29.0 * (1 - pulse * 0.03);
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU;
      const [bx, by] = proj(rOut, a, -2.6);
      disc(bx, by, 2.2, 2);
      const [tx, ty] = proj(rOut, a, 0);
      disc(tx, ty, 2.1, 2);
      disc(tx, ty - 0.2, 1.2, pulse > 0.45 ? 5 : 3);
    }
    for (let i = 0; i < 8; i++) {
      const a = rotOuter + (i / 8) * TAU;
      const tipR = rOut + 4.4;
      const [x1, y1] = proj(rOut - 1, a - 0.12, 0);
      const [x2, y2] = proj(rOut - 1, a + 0.12, 0);
      const [xt, yt] = proj(tipR, a, 1.2);
      seg(x1, y1, xt, yt, 0.85, 4);
      seg(x2, y2, xt, yt, 0.85, 4);
      px(xt, yt, pulse > 0.4 ? 6 : 5);
    }

    // 2. Elevated floating inner jagged crimson ring (jerkily rotating!)
    const rIn = 20.5 * squeeze;
    const zIn = 5.0;
    const teeth = 12;
    for (let i = 0; i < teeth; i++) {
      const a0 = rotInner + (i / teeth) * TAU;
      const aMid = rotInner + ((i + 0.5) / teeth) * TAU;
      const a1 = rotInner + ((i + 1) / teeth) * TAU;
      const [x0, y0] = proj(rIn, a0, zIn);
      const [xm, ym] = proj(rIn - 6.8, aMid, zIn + 1.0);
      const [x1, y1] = proj(rIn, a1, zIn);
      seg(x0, y0, xm, ym, 1.35, 3);
      seg(xm, ym, x1, y1, 1.35, 3);
      seg(x0, y0, xm, ym, 0.65, pulse > 0.35 ? 6 : 5);
      seg(xm, ym, x1, y1, 0.65, pulse > 0.35 ? 6 : 5);
      px(xm, ym, pulse > 0.5 ? 7 : 6);
    }
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const [bx, by] = proj(rIn, a, zIn - 1.8);
      disc(bx, by, 1.2, 2);
      const [tx, ty] = proj(rIn, a, zIn);
      disc(tx, ty, 1.3, 4);
      px(tx, ty, pulse > 0.4 ? 6 : 5);
    }

    // 3. Raised pulsating 3D diamond curse core floating above center
    const coreR = 5.6 + pulse * 2.5;
    const coreY = baseCy - 9.5;
    for (let dy = -Math.ceil(coreR + 1); dy <= Math.ceil(coreR + 1); dy++) {
      for (let dx = -Math.ceil(coreR + 1); dx <= Math.ceil(coreR + 1); dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > coreR + 0.4) continue;
        let c;
        if (dx < 0 && dy < 0 && man < coreR * 0.45) c = pulse > 0.45 ? 7 : 6;
        else if (man < coreR * 0.45) c = 6;
        else if (dx > 0 && dy > 0) c = 2;
        else if (man < coreR * 0.72) c = 5;
        else c = 4;
        px(cx + dx, coreY + dy, c);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curseseal_iso;
},
function(){
const soulwisp_iso = (() => {
  // 魂の浮遊火（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101a38", "#204a92", "#4498e0", "#88dafa", "#cef6ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 40, cy = 44, rx = 24.5, aspect = 0.48;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawWisp(orbAngle, phase, idx, bright, zNorm) {
    const ry = rx * aspect;
    const scale = 0.84 + (zNorm + 1) * 0.16;
    const bob = Math.sin(phase * 2 + idx * 2.1) * 3.0;
    const hx = cx + Math.cos(orbAngle) * rx;
    const hy = cy + Math.sin(orbAngle) * ry + bob - 4.0;

    // 2:1 elliptical trailing wisp tail
    for (let s = 26; s >= 1; s--) {
      const f = s / 26;
      const a = orbAngle - f * 1.25;
      const sway = Math.sin(f * 8 - phase * 4 + idx * 2) * 2.2 * f;
      const tx = cx + Math.cos(a) * (rx + sway * 0.6);
      const ty = cy + Math.sin(a) * (ry + sway * 0.4) + bob - 4.0 - f * 5.0;
      const tr = (1 - f * 0.85) * (4.8 + bright * 0.9) * scale;
      if (tr < 0.5) continue;
      disc(tx, ty, tr, f > 0.65 ? 2 : 3);
      disc(tx, ty - 0.3, tr * 0.7, f > 0.5 ? 3 : 4);
      if (f < 0.42 && bright > 0.35) disc(tx, ty - 0.5, tr * 0.45, 5);
    }

    const hr = (5.8 + bright * 1.3) * scale;
    // Rising pointed flame lick crown
    for (let k = 1; k <= 8; k++) {
      const f = k / 8;
      const sway = Math.sin(f * 5 - phase * 4 + idx) * 1.4;
      disc(hx + sway, hy - hr * 0.45 - k * 1.25 * scale, (1 - f * 0.72) * 3.4 * scale, f > 0.6 ? 4 : 3);
      if (f < 0.65) disc(hx + sway, hy - hr * 0.45 - k * 1.2 * scale, (1 - f * 0.75) * 1.9 * scale, 5);
    }
    disc(hx, hy, hr, 2);
    disc(hx, hy - 0.3, hr * 0.84, 3);
    disc(hx, hy - 0.6, hr * 0.68, bright > 0.5 ? 5 : 4);
    disc(hx - 0.4, hy - 0.8, hr * 0.46, bright > 0.3 ? 6 : 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle 2:1 ethereal path dots connecting the orbit
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + phase * 0.5;
      if (i % 2 === 0) px(cx + Math.cos(a) * rx, cy + Math.sin(a) * rx * aspect + 2, 4);
    }

    const wisps = [0, 1, 2].map(i => {
      const ang = phase + (i / 3) * TAU - 0.55;
      const bright = Math.pow(Math.sin(phase - (i / 3) * TAU) * 0.5 + 0.5, 1.4);
      return { ang, z: Math.sin(ang), idx: i, bright };
    });
    wisps.sort((a, b) => a.z - b.z);
    for (const w of wisps) drawWisp(w.ang, phase, w.idx, w.bright, w.z);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soulwisp_iso;
},
function(){
const bloodsplash_iso = (() => {
  // 紅の飛沫（iso）　12fps・36コマ
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#28080e", "#6e0e18", "#ba1624", "#ea303a", "#ff888e", "#ffe4e8",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawDrop(x, y, ang, r, stretch) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const tail = r * stretch;
    const steps = Math.max(3, Math.ceil(tail * 1.6));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px0 = x - cs * (tail * (1 - f)), py0 = y - sn * (tail * (1 - f));
      const rr = r * (0.28 + 0.72 * f);
      disc(px0, py0, rr, 2);
      disc(px0, py0 - 0.25, rr * 0.78, 3);
      if (f > 0.45) disc(px0 - 0.25, py0 - 0.45, rr * 0.55, 4);
    }
    if (r >= 2.0) {
      px(x - r * 0.3, y - r * 0.35, 6);
      px(x - r * 0.1, y - r * 0.45, 5);
    }
  }

  // Spray fan radiating along 2:1 isometric diagonal from lower-left -> upper-right!
  const drops = [
    { a: -0.58, maxD: 54, r: 4.7, st: 2.5, ph: 0.48 },
    { a: -0.88, maxD: 49, r: 4.0, st: 2.2, ph: 0.36 },
    { a: -0.28, maxD: 51, r: 3.9, st: 2.3, ph: 0.58 },
    { a: -1.14, maxD: 40, r: 3.2, st: 2.0, ph: 0.26 },
    { a: -0.05, maxD: 42, r: 3.0, st: 1.9, ph: 0.42 },
    { a: -0.72, maxD: 58, r: 3.5, st: 2.6, ph: 0.66 },
    { a: -0.42, maxD: 39, r: 2.8, st: 1.8, ph: 0.16 },
    { a: -1.00, maxD: 34, r: 2.5, st: 1.7, ph: 0.74 },
    { a: -0.18, maxD: 32, r: 2.4, st: 1.7, ph: 0.84 },
    { a: -0.64, maxD: 46, r: 3.2, st: 2.2, ph: 0.08 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const ox = 16, oy = 59;
    const basePulse = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    drawDrop(ox + 3, oy - 2, -0.62, 4.1 + basePulse * 0.9, 1.5);

    for (let i = 0; i < drops.length; i++) {
      const dr = drops[i];
      const dp = (u + dr.ph) % 1;
      const dist = 6 + Math.pow(dp, 0.74) * dr.maxD;
      const grav = dp * dp * 9.5;
      const px0 = ox + Math.cos(dr.a) * dist;
      const py0 = oy + Math.sin(dr.a) * dist * 0.88 + grav;
      if (px0 < 8 || px0 > 70 || py0 < 8 || py0 > 70) continue;
      const sz = dr.r * (dp > 0.72 ? (1 - (dp - 0.72) * 2.0) : (0.82 + 0.22 * Math.sin(dp * Math.PI)));
      if (sz < 0.7) continue;
      drawDrop(px0, py0, Math.atan2(Math.sin(dr.a) * 0.88 + dp * 0.48, Math.cos(dr.a)), sz, dr.st);
      if (dp > 0.18 && dp < 0.85) {
        const bx = ox + Math.cos(dr.a) * (dist * 0.6);
        const by = oy + Math.sin(dr.a) * (dist * 0.6) * 0.88 + grav * 0.4;
        disc(bx, by, Math.max(0.6, sz * 0.36), 3);
        px(bx, by - 0.3, 5);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bloodsplash_iso;
},
function(){
const sonicwave_iso = (() => {
  // 音波の輪（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101e44", "#204e9e", "#429ce8", "#92deff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dirX = 2 / Math.hypot(2, 1), dirY = -1 / Math.hypot(2, 1);
  const originX = 14, originY = 56;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const dist = 8 + ru * 52;
      const rx = 10.0 + ru * 22.0;
      const ry = 13.0 + ru * 26.0;
      const fade = ru > 0.72 ? (1 - ru) / 0.28 : 1.0;
      const thick = (3.4 - ru * 1.5) * (0.65 + 0.35 * fade) + 0.5;
      const cx0 = originX + dirX * dist;
      const cy0 = originY + dirY * dist;

      const steps = Math.ceil(ry * 4.5);
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const a = -1.22 + p * 2.44;
        const env = Math.sin(p * Math.PI);
        if (ru > 0.78 && (s % 4 === 0)) continue;
        const wx = cx0 + Math.cos(a) * rx * 0.54 + Math.sin(a) * rx * 0.36;
        const wy = cy0 + Math.sin(a) * ry * 0.88;
        if (wx > 74 || wy < 7 || wy > 74) continue;
        const th = thick * (0.48 + 0.62 * env);
        if (th < 0.45) continue;
        disc(wx, wy, th, 2);
        disc(wx + 0.45, wy - 0.2, th * 0.74, ru < 0.65 ? 3 : 2);
        if (th > 0.85) disc(wx + 0.8, wy - 0.4, th * 0.48, ru < 0.55 ? 4 : 3);
        if (ru < 0.48 && env > 0.35) px(wx + 1.0, wy - 0.5, 5);
      }
    }

    for (let i = 0; i < 6; i++) {
      const pu = (u * 2 + i * 0.166) % 1;
      const dist = 12 + pu * 44;
      const off = (i - 2.5) * 9.0;
      px(originX + dirX * dist + off * 0.22, originY + dirY * dist + off, pu < 0.45 ? 5 : 4);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sonicwave_iso;
},
function(){
const gravityring_iso = (() => {
  // 重力波紋（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#100a20", "#24144a", "#442484", "#7638bc", "#b062e8", "#e8bcff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, aspect = 0.48;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawWarpedRing(cy, rx, warpAmt, thick, breakAmt, rimBright) {
    const ry = rx * aspect;
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.2 && Math.sin(a * 8 + cy * 0.2) < -1 + breakAmt * 1.1) continue;
      const warp = Math.sin(a * 3 + cy * 0.14) * warpAmt;
      const ex = cx + Math.cos(a) * (rx + warp);
      const ey = cy + Math.sin(a) * (ry + warp * aspect);
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.72 : 1.0);
      disc(ex, ey + 0.6, th, 2);
      disc(ex, ey, th * 0.68, back ? 3 : 4);
      if (!back && rimBright > 0.2) px(ex, ey - 0.5, rimBright > 0.55 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // 1. Vertical downward gravity pull lines arranged around 2:1 perimeter
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const sx = 17 + i * 9.5;
      const sy0 = 12 + su * 41;
      const len = 7 + (i % 2) * 3;
      for (let k = 0; k < len; k++) px(sx, sy0 + k, k === len - 1 ? 6 : 4);
    }

    // 2. Three warped 2:1 gravity rings pressing down & compressing
    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const sink = Math.pow(ru, 1.35);
      const cy = 22 + sink * 34;
      const rx = 27.5 - sink * 12.5;
      drawWarpedRing(cy, rx, 1.5, 1.8 - sink * 0.35, 0, 1 - sink * 0.45);
    }

    // 3. Flattening dark 2:1 impact ripple wave at bottom
    const impU = (u * 3) % 1;
    const irx = 14 + impU * 15.0;
    const breakAmt = impU > 0.55 ? (impU - 0.55) / 0.45 : 0;
    drawWarpedRing(61, irx, 0.9, 1.55 * (1 - impU * 0.35), breakAmt, 0.7 * (1 - impU));

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gravityring_iso;
},
function(){
const timewarp_iso = (() => {
  // 時間停止波（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#161a38", "#244e98", "#4ea6e8",
    "#8a5c18", "#e8b636", "#ffea84", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, baseCy = 44, aspect = 0.50;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  const motes = [
    { r: 24, a0: 0.2, spd: 1, zLift: 12 }, { r: 29, a0: 1.1, spd: -1, zLift: 7 },
    { r: 21, a0: 2.0, spd: 1, zLift: 16 }, { r: 30, a0: 2.9, spd: -1, zLift: 5 },
    { r: 23, a0: 3.7, spd: 1, zLift: 14 }, { r: 28, a0: 4.5, spd: -1, zLift: 9 },
    { r: 20, a0: 5.2, spd: 1, zLift: 18 }, { r: 31, a0: 5.9, spd: -1, zLift: 4 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let waveR, rot, motePhase, frozen = false;
    if (u < 0.34) {
      frozen = true;
      waveR = 28.0; rot = 0; motePhase = 0;
    } else {
      const k = (u - 0.34) / 0.66;
      waveR = 14.5 + Math.sin(k * Math.PI * 0.5) * 13.5;
      rot = k * (TAU / 12) * 2;
      motePhase = k * TAU;
    }

    // 1. Extruded golden gear outer wall (vertical drop 4px for solid isometric disc feel!)
    const teeth = 12;
    const steps = 190;
    for (let z = -4; z <= 0; z += 1) {
      const topLayer = z === 0;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * TAU;
        const isTooth = Math.cos((a - rot) * teeth) > 0.28;
        const rEdge = waveR + (isTooth ? 3.8 : 0);
        const rIn = waveR - 2.6;
        for (let r = rIn; r <= rEdge; r += 1.0) {
          const px0 = cx + Math.cos(a) * r;
          const py0 = baseCy + Math.sin(a) * r * aspect - z;
          if (!topLayer) {
            if (Math.sin(a) >= -0.15) px(px0, py0, r > waveR ? 4 : 2);
            continue;
          }
          let c;
          if (r > waveR + 2.0) c = frozen ? 6 : 5;
          else if (r > waveR - 0.6) c = 5;
          else if (r > waveR - 1.6) c = 4;
          else c = 2;
          px(px0, py0, c);
        }
      }
    }

    // 2. Dithered translucent blue chrono ripple inside the 2:1 gear ring
    const ir = waveR - 2.8, iry = ir * aspect;
    for (let dy = -Math.ceil(iry); dy <= Math.ceil(iry); dy++) {
      for (let dx = -Math.ceil(ir); dx <= Math.ceil(ir); dx++) {
        const d = Math.hypot(dx, dy / aspect);
        if (d > ir || d < ir - 6.0) continue;
        const checker = ((dx + dy + 200) & 1) === 0;
        if (d > ir - 2.4) px(cx + dx, baseCy + dy, 3);
        else if (checker) px(cx + dx, baseCy + dy, d > ir - 4.4 ? 3 : 2);
      }
    }

    // 3. Elevated slim inner sapphire ring + clock needles
    const rSub = 13.0, zIn = 3.0;
    for (let i = 0; i < 88; i++) {
      const a = (i / 88) * TAU;
      const tw = Math.cos((a + rot * 1.5) * 6) > 0.35 ? 2.0 : 0;
      const rx0 = cx + Math.cos(a) * (rSub + tw * 0.5);
      const ry0 = baseCy + Math.sin(a) * (rSub + tw * 0.5) * aspect - zIn;
      disc(rx0, ry0, 1.05, tw > 0 ? 3 : 2);
      px(cx + Math.cos(a) * rSub, baseCy + Math.sin(a) * rSub * aspect - zIn, 6);
    }
    const handA1 = -Math.PI * 0.35 + (frozen ? 0 : rot * 3);
    const handA2 = Math.PI * 0.85 + (frozen ? 0 : rot * 0.5);
    for (let s = 0; s <= 11; s++) {
      px(cx + Math.cos(handA1) * s, baseCy + Math.sin(handA1) * s * aspect - zIn, s < 4 ? 7 : 6);
      if (s <= 8) px(cx + Math.cos(handA2) * s, baseCy + Math.sin(handA2) * s * aspect - zIn, 5);
    }
    disc(cx, baseCy - zIn, 2.0, 4);
    disc(cx, baseCy - zIn - 0.3, 1.1, 7);

    // 4. Floating 3D white motes that freeze completely during time-stop hold!
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const a = m.a0 + motePhase * 0.35 * m.spd;
      const mx = cx + Math.cos(a) * m.r;
      const my = baseCy + Math.sin(a) * m.r * aspect - m.zLift;
      px(mx, my, 7);
      if (frozen || i % 2 === 0) {
        px(mx - 1, my, 6); px(mx + 1, my, 6);
        px(mx, my - 1, 6); px(mx, my + 1, 6);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timewarp_iso;
},
function(){
const beamcharge_iso = (() => {
  // 光線収束（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101a3e", "#1c3e92", "#3886e4", "#76d6ff", "#caf4ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const baseCx = 41, baseCy = 41, aspect = 0.48;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  const motes = [];
  for (let i = 0; i < 12; i++) {
    motes.push({
      a: (i / 12) * TAU + 0.15,
      ph: (i * 0.27) % 1,
      speed: 1.0 + (i % 3) * 0.15,
      zBias: (i % 3 - 1) * 0.45,
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.56) % 1;
    grid.fill(0);

    let charge, flash = 0, jitter = 0;
    if (p < 0.76) {
      charge = p / 0.76;
      jitter = charge * 1.4;
    } else {
      const k = (p - 0.76) / 0.24;
      charge = 1.0 - k * 0.48;
      flash = Math.sin(k * Math.PI);
    }

    const cx = baseCx + Math.sin(t * 2.7) * jitter;
    const cy = baseCy + Math.cos(t * 3.3) * jitter;
    const ringR = 27.5 - ((u * 2) % 1) * 14.5;

    // 1. Back half of 2:1 contracting convergence aura ring
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * TAU;
      if (Math.sin(a) >= 0) continue;
      if (i % 3 === 0 && ringR > 19) continue;
      px(baseCx + Math.cos(a) * ringR, baseCy + Math.sin(a) * ringR * aspect, ringR < 18 ? 5 : 4);
    }

    // 2. Converging 3D light streaks pulling inward to sphere
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u * 2.2 * m.speed + m.ph) % 1;
      const rOuter = 32.5 - mu * 23.0;
      const len = 6.0 + (1 - mu) * 6.0;
      const rInner = Math.max(6.5, rOuter - len);
      if (rOuter <= 7.5) continue;
      const cosA = Math.cos(m.a), sinA = Math.sin(m.a);
      const yFac = 0.72 + m.zBias * 0.25;
      const steps = Math.ceil((rOuter - rInner) * 1.5);
      for (let s = 0; s <= steps; s++) {
        const f = s / Math.max(1, steps);
        const r = rOuter + (rInner - rOuter) * f;
        px(baseCx + cosA * r, baseCy + sinA * r * yFac, f > 0.7 ? 6 : f > 0.4 ? 4 : 3);
      }
      disc(baseCx + cosA * rInner, baseCy + sinA * rInner * yFac, 1.25, mu > 0.55 ? 6 : 5);
    }

    // 3. Central pulsing glossy charge sphere (shifted upper-left highlight)
    const coreR = 8.4 + charge * 6.2 + flash * 4.0;
    disc(cx, cy, coreR + 2.8, 2);
    disc(cx, cy, coreR + 1.5, 3);
    disc(cx, cy, coreR + 0.3, 4);
    disc(cx - 0.6, cy - 0.6, coreR * 0.82, 5);
    disc(cx - 1.1, cy - 1.1, coreR * 0.60, 6);

    // 4. Front half of 2:1 contracting convergence aura ring (clean occlusion over orb!)
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * TAU;
      if (Math.sin(a) < 0) continue;
      if (i % 3 === 0 && ringR > 19) continue;
      px(baseCx + Math.cos(a) * ringR, baseCy + Math.sin(a) * ringR * aspect, ringR < 18 ? 6 : 5);
    }

    // 5. Peak discharge cross flash
    if (flash > 0.15) {
      const fl = Math.round(coreR + 5 + flash * 8);
      for (let k = -fl; k <= fl; k++) {
        if (cx + k < 4 || cx + k > S - 5 || cy + k < 4 || cy + k > S - 5) continue;
        px(cx + k, cy, Math.abs(k) < fl * 0.65 ? 6 : 4);
        px(cx, cy + k, Math.abs(k) < fl * 0.65 ? 6 : 4);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beamcharge_iso;
}
]);
