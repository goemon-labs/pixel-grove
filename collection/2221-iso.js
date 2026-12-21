window.pixelBatch("2221-iso",[
function(){
const crossslash_iso = (() => {
  // 十字斬撃（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#2e0c16", "#761224", "#c62234", "#f45860", "#ffc6ca", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 41, cy = 41;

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
  // Isometric X-slash crossing along a slightly tilted 2:1 plane (near-edge thicker than far-edge)
  function drawBlade(dirX, reach, fade) {
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (Math.abs(s - 0.5) * 2 > reach) continue;
      const t = s * 2 - 1;
      const bow = (1 - t * t) * 5.2 * dirX;
      // 2:1-influenced crossing angles (wider horizontal, compressed vertical + depth taper)
      const x = cx + dirX * t * 29.0 + bow * 0.35;
      const y = cy + t * 19.5 - bow * 0.55;
      const persp = 0.85 + (t + 1) * 0.16; // foreground bottom end slightly heavier
      const loc = 1 - Math.abs(t) / Math.max(0.15, reach);
      const env = Math.sin(Math.pow(Math.max(0, Math.min(1, loc)), 0.72) * Math.PI * 0.5);
      const w = 4.9 * env * (0.48 + 0.52 * fade) * persp;
      if (w < 0.42) continue;

      disc(x, y, w, 2);
      if (w > 1.0) disc(x, y, w * 0.78, 3);
      if (w > 0.8) disc(x + dirX * w * 0.12, y - w * 0.14, w * 0.54, fade > 0.35 ? 4 : 3);
      if (loc > 0.18 && fade > 0.25) {
        disc(x + dirX * w * 0.2, y - w * 0.18, Math.max(0.45, w * 0.32), fade > 0.52 && loc > 0.3 ? 6 : 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const pulse = Math.cos(u * Math.PI * 2) * 0.5 + 0.5;
    const reach = 0.65 + pulse * 0.35;
    const fade = 0.52 + pulse * 0.48;
    const flash = Math.pow(pulse, 1.8);

    // Subtle 2:1 slash shock ring behind X
    const rr = 14 + (1 - pulse) * 14;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      if (i % 3 === 0) continue;
      px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.5, 4);
    }

    drawBlade(-1, reach, fade);
    drawBlade(1, reach, fade);

    const flare = 0.6 + flash * 0.8;
    disc(cx, cy, 3.4 * flare, 4);
    disc(cx, cy, 2.6 * flare, 5);
    disc(cx, cy, 1.9 * flare, 6);
    const len = Math.round(6 + flash * 8);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) < len * 0.5 ? 6 : 5;
      px(cx + k, cy, c);
      px(cx, cy + k * 0.72, c);
    }
    for (let i = 0; i < 8; i++) {
      const su = (u * 2 + i * 0.125) % 1;
      const a = (i / 8) * Math.PI * 2 + 0.38;
      const r = 11 + su * 20;
      px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.56, su < 0.45 ? 6 : 4);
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
return crossslash_iso;
},
function(){
const crescentwave_iso = (() => {
  // 三日月斬波（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101e42", "#1c4898", "#3492e4", "#72d6ff", "#c8f6ff", "#ffffff",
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const shift = Math.sin(phase) * 4.5 + 1.5;
    const edgeFlash = (u * 2) % 1;
    // Slight 2:1 isometric forward angle (right & slightly down)
    const cx = 36 + shift;
    const cy = 40 + shift * 0.35;

    // 1. Streaming trailing light ribbons receding toward upper-left
    const trails = [-21, -12, -4, 4, 12, 20];
    for (let i = 0; i < trails.length; i++) {
      const off = trails[i];
      const baseLen = 22 - Math.abs(off) * 0.5;
      const len = baseLen + Math.sin(phase * 2 + i * 1.1) * 4.5;
      const xEnd = cx + 12 - Math.abs(off) * 0.35;
      const yEnd = cy + off * 0.85;
      for (let s = 0; s <= len; s++) {
        const f = 1 - s / len;
        if (f < 0.35 && ((s + i + t) % 3 === 0)) continue;
        const tx = xEnd - s * 0.92;
        const ty = yEnd - s * 0.32;
        px(tx, ty, f > 0.72 ? 5 : f > 0.38 ? 4 : 3);
        if (f > 0.65 && i >= 1 && i <= 4) px(tx, ty + 1, 3);
      }
    }

    // 2. Thick extruded isometric right-facing crescent blade (lower wall + bright lit top bevel!)
    const drawCrescent = (offY, wallPass) => {
      const rOuter = 29.0, rInner = 25.0, innerOffX = -10.5;
      const cs = Math.cos(0.24), sn = Math.sin(0.24);
      for (let y = 7; y <= 74; y++) {
        for (let x = 14; x <= 75; x++) {
          const rx = x - (cx - 4), ry = y - (cy + offY);
          const dx = rx * cs + ry * sn;
          const dy = (-rx * sn + ry * cs) * 1.14;
          const dOut = Math.hypot(dx, dy);
          if (dOut > rOuter) continue;
          const dIn = Math.hypot(dx - innerOffX, dy * 1.06);
          if (dIn < rInner) continue;
          if (dx < -11) continue;

          if (wallPass) {
            px(x, y, dOut > rOuter - 2.5 ? 2 : 3);
            continue;
          }
          const edgeDist = rOuter - dOut;
          const tipFade = Math.abs(dy) / rOuter;
          const sweep = Math.abs((1 - edgeDist / 13) - edgeFlash);
          let c;
          if (edgeDist < 2.2) c = 6;
          else if (edgeDist < 4.8) c = sweep < 0.25 ? 6 : 5;
          else if (edgeDist < 8.6) c = sweep < 0.2 ? 6 : 4;
          else if (edgeDist < 13.0) c = (tipFade > 0.6 || ((x + y) & 1) === 0) ? 3 : 4;
          else c = 2;
          px(x, y, c);
        }
      }
    };
    drawCrescent(4.0, true);
    drawCrescent(0.0, false);

    // 3. Crisp spark glints off leading nose & horns
    const glints = [[cx + 25, cy + 6, 2], [cx + 12, cy - 23, 1], [cx + 6, cy + 25, 1]];
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy, sz] = glints[i];
      if (i > 0 && ((t + i * 7) % 12 > 7)) continue;
      px(gx, gy, 6);
      px(gx - 1, gy, 5); px(gx + 1, gy, 5);
      px(gx, gy - 1, 5); px(gx, gy + 1, 5);
      if (sz >= 2) { px(gx + 2, gy, 4); px(gx - 2, gy, 4); }
    }
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.17) % 1;
      const sx = cx + 6 - su * 27;
      const sy = cy - 19 + i * 7.6 - su * 8;
      if (sx > 6) px(sx, sy, su < 0.4 ? 6 : 4);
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
return crescentwave_iso;
},
function(){
const piercethrust_iso = (() => {
  // 貫通突き（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#302a22", "#887048", "#d6ba76", "#f8e8b2", "#e4f0fa", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  // 2:1 isometric diagonal thrust axis: lower-left (14,54) -> upper-right (68,27)
  const dirX = 2 / Math.hypot(2, 1), dirY = -1 / Math.hypot(2, 1);
  const perpX = -dirY, perpY = dirX; // (-(-1), 2)/sqrt5 -> perpendicular to thrust!
  const midX = 41, midY = 41;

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
  function drawWindRing(sPos, rad, front, fade) {
    const cx0 = midX + dirX * sPos;
    const cy0 = midY + dirY * sPos;
    const rxAlong = 5.4;
    const steps = 86;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.cos(a);
      if (front ? z < 0 : z >= 0) continue;
      if (fade > 0.52 && Math.sin(a * 6) < -0.2) continue;
      const along = z * rxAlong;
      const across = Math.sin(a) * rad;
      const px0 = cx0 + dirX * along + perpX * across;
      const py0 = cy0 + dirY * along + perpY * across;
      const th = (front ? 1.7 : 1.2) * (1 - fade * 0.42);
      disc(px0, py0, th, front ? 3 : 2);
      if (front && fade < 0.65) px(px0, py0, fade < 0.35 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const thrust = Math.sin(u * TAU) * 0.5 + 0.5;
    const tipS = 24 + thrust * 6;
    const tailS = -31;

    const r1u = u, r2u = (u + 0.5) % 1;
    const rings = [
      { s: 10 - r1u * 29, rad: 12 + r1u * 11, fade: r1u },
      { s: 10 - r2u * 29, rad: 12 + r2u * 11, fade: r2u },
    ];

    // 1. Back halves of tilted 2:1 shock rings
    for (const r of rings) drawWindRing(r.s, r.rad, false, r.fade);

    // 2. Needle-sharp platinum-white piercing flash along 2:1 axis
    const steps = Math.ceil((tipS - tailS) * 1.4);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const s = tailS + (tipS - tailS) * f;
      const hw = f > 0.72 ? 4.0 * (1 - (f - 0.72) / 0.28) : 0.8 + Math.pow(f / 0.72, 1.5) * 3.2;
      const hwi = Math.ceil(hw);
      const bx = midX + dirX * s, by = midY + dirY * s;
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.1) continue;
        const rn = Math.abs(k) / Math.max(0.5, hw);
        let c = (rn < 0.5 || f > 0.78) ? 6 : (rn < 0.8 ? 4 : 3);
        if (f < 0.18 && Math.abs(k) > 0.7 && (i & 1) === 0) continue;
        px(bx + perpX * k, by + perpY * k, c);
      }
    }

    // Sonic speed streaks parallel to 2:1 thrust
    for (const off of [-9, 9]) {
      const slide = ((u * 2 + (off > 0 ? 0.4 : 0)) % 1) * 18;
      const s1 = 18 - slide, s0 = Math.max(-28, s1 - 15);
      for (let s = s0; s <= s1; s += 0.8) {
        const f = (s - s0) / Math.max(1, s1 - s0);
        px(midX + dirX * s + perpX * off, midY + dirY * s + perpY * off, f > 0.55 ? 6 : 5);
      }
    }

    // 3. Front halves of tilted 2:1 shock rings
    for (const r of rings) drawWindRing(r.s, r.rad, true, r.fade);

    // 4. Tip cross flare star
    const tx = midX + dirX * (tipS - 2), ty = midY + dirY * (tipS - 2);
    const fl = thrust > 0.45 ? 5 : 3;
    for (let k = -fl; k <= fl; k++) {
      px(tx + perpX * k, ty + perpY * k, Math.abs(k) <= 1 ? 6 : 4);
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
return piercethrust_iso;
},
function(){
const shockring_iso = (() => {
  // 地面衝撃波（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#362212", "#744c2a", "#b27e48", "#e0b676", "#f8e8ba", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, cy = 44, aspect = 0.50;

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
  function drawShockEllipse(rx, thick, breakAmt, innerRing) {
    const ry = rx * aspect;
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.25 && Math.sin(a * 9 + (innerRing ? 0.5 : 0)) < -0.95 + breakAmt * 1.15) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = cy + Math.sin(a) * ry;
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.8 : 1.12);
      if (innerRing) {
        // Raised vertical wall lip for unmistakable 3D wave ridge!
        disc(ex, ey + 1.0, th, 2);
        disc(ex, ey, th, 3);
        disc(ex, ey - 0.55, th * 0.72, back ? 4 : 5);
        if (!back) px(ex, ey - 1.1, 6);
      } else {
        disc(ex, ey + 1.4, th, 2);
        disc(ex, ey, th * 0.82, 3);
        disc(ex, ey - 0.75, th * 0.52, back ? 4 : 5);
        if (!back && i % 2 === 0) px(ex, ey - 1.3, 6);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p1 = (u + 0.42) % 1;
    const p2 = (u + 0.08) % 1;
    grid.fill(0);

    const rx1 = 12 + p1 * 21.0;
    const th1 = 3.4 * (1 - p1 * 0.52) + 0.75;
    drawShockEllipse(rx1, th1, Math.max(0, (p1 - 0.45) / 0.55), false);

    const rx2 = 9 + p2 * 21.0;
    const th2 = 2.8 * (1 - p2 * 0.5) + 0.75;
    drawShockEllipse(rx2, th2, Math.max(0, (p2 - 0.55) / 0.45), true);

    const core = Math.pow(1 - Math.min(p1, p2), 1.4);
    disc(cx, cy, 2.2 + core * 2.6, 4);
    disc(cx, cy - 0.4, 1.2 + core * 1.5, 6);

    // 3D airborne sand clods & light splinters
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + 0.2;
      const su = (u + i * 0.0625) % 1;
      const r = 15 + su * 19.0;
      const px0 = cx + Math.cos(a) * r;
      const py0 = cy + Math.sin(a) * r * aspect - Math.sin(su * Math.PI) * 8.5;
      const col = i % 3 === 0 ? 6 : (su < 0.5 ? 4 : 3);
      if (i % 4 === 0) {
        disc(px0, py0, 1.45 - su * 0.5, 2);
        px(px0, py0 - 0.3, col);
      } else {
        px(px0, py0, col);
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
return shockring_iso;
},
function(){
const groundcrack_iso = (() => {
  // 地割れ衝撃（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#1c100c", "#3a2218", "#623c28",
    "#c23412", "#f47e1a", "#ffce3e", "#fffac4",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 41, cy = 43, aspect = 0.50;

  const branches = [
    { a: -0.22, len: 33, w: 3.4, forkAt: 0.55, forkAng: -0.65 },
    { a: 0.72,  len: 30, w: 3.0, forkAt: 0.52, forkAng: 0.58 },
    { a: 1.72,  len: 31, w: 3.2, forkAt: 0.60, forkAng: -0.55 },
    { a: 2.66,  len: 33, w: 3.3, forkAt: 0.50, forkAng: 0.62 },
    { a: -2.42, len: 29, w: 2.9, forkAt: 0.58, forkAng: -0.58 },
    { a: -1.36, len: 30, w: 3.1, forkAt: 0.54, forkAng: 0.55 },
  ];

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
  // True 2:1 isometric sunken V-trench fissure (raised outer lip + deep wall + molten floor)
  function drawCrackArm(gx0, gz0, ang, len, baseW, reach, glow, seed) {
    const steps = 46;
    let gx = gx0, gz = gz0;
    for (let i = 1; i <= steps; i++) {
      const p = i / steps;
      if (p > reach) break;
      const stepLen = len / steps;
      const zig = Math.sin(p * 18 + seed * 3.1) * 0.42 + Math.cos(p * 29 + seed) * 0.22;
      gx += Math.cos(ang + zig) * stepLen;
      gz += Math.sin(ang + zig) * stepLen;
      const sx = cx + gx, sy = cy + gz * aspect;
      const w = baseW * Math.pow(1 - p * 0.85, 0.72);
      const coreFade = Math.max(0, 1 - p * 0.85) * glow;
      // Raised earth lip bevel (back lip lighter, front lip darker depth)
      disc(sx, sy + 1.8, w + 1.4, 2);
      disc(sx, sy - 0.8, w + 1.0, 3);
      // Sunken glowing canyon bottom
      disc(sx, sy + 0.6, Math.max(0.5, w * 0.82), coreFade > 0.25 ? 4 : 2);
      if (w > 0.9 && coreFade > 0.15) disc(sx, sy + 0.7, Math.max(0.5, w * 0.54), coreFade > 0.45 ? 5 : 4);
      if (w > 1.2 && coreFade > 0.55) disc(sx, sy + 0.8, Math.max(0.4, w * 0.30), coreFade > 0.8 ? 7 : 6);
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
      drawCrackArm(0, 0, b.a, b.len, b.w, reach, glow, i + 1);
      if (reach > b.forkAt) {
        const subReach = Math.min(1, (reach - b.forkAt) / (1 - b.forkAt));
        const fx = Math.cos(b.a) * (b.len * b.forkAt * 0.92);
        const fz = Math.sin(b.a) * (b.len * b.forkAt * 0.92);
        drawCrackArm(fx, fz, b.a + b.forkAng, b.len * 0.45, b.w * 0.68, subReach, glow * 0.85, i + 10);
      }
    }

    // Central 2:1 ruptured crater pit glowing brightest
    const pr = 6.8 + glow * 1.6;
    for (let dy = -Math.ceil(pr * aspect + 3); dy <= Math.ceil(pr * aspect + 3); dy++) {
      for (let dx = -Math.ceil(pr + 3); dx <= Math.ceil(pr + 3); dx++) {
        const d = Math.hypot(dx, dy / aspect);
        if (d > pr + 2.2) continue;
        if (d > pr + 0.9) px(cx + dx, cy + dy, dy < 0 ? 3 : 2);
        else if (d > pr * 0.82) px(cx + dx, cy + dy, 4);
        else if (d > pr * 0.56) px(cx + dx, cy + dy, 5);
        else if (d > pr * 0.34) px(cx + dx, cy + dy, 6);
        else px(cx + dx, cy + dy, glow > 0.55 ? 7 : 6);
      }
    }

    // Floating embers rising vertically from 2:1 cracks
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const b = branches[i];
      const d = 8 + su * 18;
      const sx = cx + Math.cos(b.a) * d;
      const sy = cy + Math.sin(b.a) * d * aspect - su * 6.5;
      px(sx, sy, su < 0.45 ? 7 : 5);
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
return groundcrack_iso;
},
function(){
const iceshatter_iso = (() => {
  // 氷結粉砕（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#122448", "#245292", "#4298da", "#7ed4f8", "#cef4ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 41, cy = 42;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }
  function tri(ax, ay, bx, by, cx0, cy0, c) {
    const minX = Math.max(5, Math.floor(Math.min(ax, bx, cx0)));
    const maxX = Math.min(S - 6, Math.ceil(Math.max(ax, bx, cx0)));
    const minY = Math.max(5, Math.floor(Math.min(ay, by, cy0)));
    const maxY = Math.min(S - 6, Math.ceil(Math.max(ay, by, cy0)));
    const denom = (by - cy0) * (ax - cx0) + (cx0 - bx) * (ay - cy0);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((by - cy0) * (x - cx0) + (cx0 - bx) * (y - cy0)) / denom;
        const w2 = ((cy0 - ay) * (x - cx0) + (ax - cx0) * (y - cy0)) / denom;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) px(x, y, c);
      }
    }
  }
  function drawIsoChunk(bx, by, r, h, cTop, cL, cR) {
    const ry = r * 0.5;
    const tT = [bx, by - h - ry], tL = [bx - r, by - h], tB = [bx, by - h + ry], tR = [bx + r, by - h];
    const bL = [bx - r, by], bB = [bx, by + ry], bR = [bx + r, by];
    tri(tT[0], tT[1], tL[0], tL[1], tB[0], tB[1], cTop);
    tri(tT[0], tT[1], tB[0], tB[1], tR[0], tR[1], cTop - 1);
    tri(tL[0], tL[1], bL[0], bL[1], bB[0], bB[1], cL);
    tri(tL[0], tL[1], bB[0], bB[1], tB[0], tB[1], cL);
    tri(tB[0], tB[1], bB[0], bB[1], bR[0], bR[1], cR);
    tri(tB[0], tB[1], bR[0], bR[1], tR[0], tR[1], cR);
    px(tB[0], tB[1], 6); px(tL[0] + 1, tL[1], 6); px(tT[0], tT[1], 6);
  }

  const chunks = [
    { gx: -1, gy: 0, gz: -1, r: 6.4, h: 6.2 },
    { gx: 1,  gy: 0, gz: -1, r: 6.2, h: 6.0 },
    { gx: -1, gy: 0, gz: 1,  r: 6.6, h: 6.4 },
    { gx: 1,  gy: 0, gz: 1,  r: 6.5, h: 6.2 },
    { gx: -1, gy: -1, gz: -1, r: 6.0, h: 5.8 },
    { gx: 1,  gy: -1, gz: -1, r: 5.9, h: 5.6 },
    { gx: -1, gy: -1, gz: 1,  r: 6.2, h: 6.0 },
    { gx: 1,  gy: -1, gz: 1,  r: 6.0, h: 5.8 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.16) % 1;
    grid.fill(0);

    let burst, scale;
    if (p < 0.62) {
      const k = p / 0.62;
      burst = Math.pow(k, 0.72) * 11.8;
      scale = 1.0 - k * 0.36;
    } else {
      const k = (p - 0.62) / 0.38;
      burst = 11.8 * (1 - k * k);
      scale = 0.64 + k * 0.36;
    }

    // Bright cracking burst cross in center
    if (burst < 8.5) {
      const f = (8.5 - burst) / 8.5;
      const r = 6 + f * 7;
      for (let k = -Math.ceil(r); k <= Math.ceil(r); k++) {
        px(cx + k, cy, Math.abs(k) < r * 0.55 ? 6 : 5);
        px(cx, cy + k, Math.abs(k) < r * 0.55 ? 6 : 5);
      }
    }

    const items = chunks.map(ch => {
      const dist = 4.6 + burst;
      const sx = cx + (ch.gx - ch.gz) * dist * 0.78;
      const sy = cy + 6 + (ch.gx + ch.gz) * dist * 0.39 + ch.gy * (6.2 + burst * 0.64);
      return { sx, sy, r: ch.r * scale, h: ch.h * scale, z: ch.gx + ch.gz - ch.gy * 0.3 };
    });
    items.sort((a, b) => a.z - b.z);
    for (const it of items) drawIsoChunk(it.sx, it.sy, it.r, it.h, 6, 4, 2);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.14;
      const d = Math.min(28.0, 9 + burst * 1.45 + (i % 3) * 2.2);
      const fx = cx + Math.cos(a) * d;
      const fy = cy + Math.sin(a) * d * 0.74;
      px(fx, fy, i % 2 === 0 ? 6 : 5);
      if (i % 3 === 0 && burst > 2.5) {
        px(fx - 1, fy, 5); px(fx + 1, fy, 5);
        px(fx, fy - 1, 5); px(fx, fy + 1, 5);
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
return iceshatter_iso;
},
function(){
const blizzardswirl_iso = (() => {
  // 吹雪の渦（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#162e56", "#346cb2", "#68b2ec", "#ace0fc", "#e0f6ff", "#ffffff",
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
  function snowflake(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 6);
    for (let k = 1; k <= r; k++) {
      px(ix - k, iy, 6); px(ix + k, iy, 6);
      px(ix, iy - k, 6); px(ix, iy + k, 6);
    }
    if (r >= 2) {
      px(ix - 1, iy - 1, 5); px(ix + 1, iy - 1, 5);
      px(ix - 1, iy + 1, 5); px(ix + 1, iy + 1, 5);
    }
    if (r >= 3) {
      px(ix - 2, iy - 2, 4); px(ix + 2, iy - 2, 4);
      px(ix - 2, iy + 2, 4); px(ix + 2, iy + 2, 4);
    }
  }
  const flakes = [
    { ph: 0.00, oy: -14, r: 3 }, { ph: 0.12, oy: 6, r: 2 },
    { ph: 0.24, oy: -5, r: 3 },  { ph: 0.36, oy: 14, r: 2 },
    { ph: 0.48, oy: -17, r: 2 }, { ph: 0.60, oy: 9, r: 3 },
    { ph: 0.72, oy: -9, r: 2 },  { ph: 0.84, oy: 1, r: 2 },
    { ph: 0.93, oy: 16, r: 2 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Flowing cold ribbons sweeping diagonally along 2:1 isometric depth (back-left -> front-right)
    const bands = [
      { oy: -15, amp: 5.5, ph: 0.0, w: 2.5 },
      { oy: 0,   amp: 6.5, ph: 2.1, w: 2.9 },
      { oy: 15,  amp: 5.2, ph: 4.2, w: 2.3 },
    ];
    for (let b = 0; b < bands.length; b++) {
      const bn = bands[b];
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 11 + s * 60;
        const y = 32 + bn.oy + s * 18 + Math.sin(s * TAU * 1.1 - phase * 2 + bn.ph) * bn.amp;
        const env = Math.pow(Math.sin(s * Math.PI), 0.82);
        const th = bn.w * env * (0.85 + s * 0.3);
        if (th < 0.4) continue;
        disc(x, y, th, 3);
        disc(x, y - 0.35, Math.max(0.35, th * 0.65), 4);
        if (th > 1.1) px(x, y - 0.5, Math.sin(s * 8 - phase * 3) > 0 ? 6 : 5);
      }
    }

    // 2. Crisp geometric ice crystals racing diagonally with depth scaling
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const fu = (u * 1.5 + fl.ph) % 1;
      const fx = 12 + fu * 58;
      const fy = 30 + fl.oy + fu * 18 + Math.sin(fu * TAU * 1.4 - phase + i) * 4.0;
      if (fy < 9 || fy > 72) continue;
      snowflake(fx, fy, fu > 0.55 ? fl.r : Math.max(1, fl.r - 1));
      if (fl.r >= 2) {
        px(fx - fl.r - 2, fy - 1, 4);
        px(fx - fl.r - 3, fy - 1, 3);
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
return blizzardswirl_iso;
},
function(){
const firenova_iso = (() => {
  // 火炎放射輪（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#300c0e", "#7a1812", "#ce3014", "#f67218", "#ffc02a", "#fff07e", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, cy = 44, aspect = 0.50;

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
  function drawNovaHalf(ringR, p, flickerPh, front) {
    const tongues = 12;
    const steps = 180;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      if (p > 0.65 && p < 0.82 && Math.sin(a * 9 + flickerPh) < -0.5) continue;
      const tooth = Math.pow(Math.max(0, Math.sin(a * tongues * 0.5 + flickerPh * 0.4)), 2);
      const wave = Math.sin(a * tongues - flickerPh * 0.8) * 1.5;
      const rOuter = ringR + 2.8 + tooth * 5.0 + Math.max(0, wave);
      const rInner = ringR - 2.2;
      const lift = tooth * 5.2;
      for (let step = 0; step <= 8; step++) {
        const f = step / 8;
        const r = rInner + (rOuter - rInner) * f;
        const px0 = cx + Math.cos(a) * r;
        // Flame tongues curl slightly upward from 2:1 ring plane!
        const py0 = cy + s * r * aspect - f * lift;
        const c = f < 0.25 ? (p < 0.55 ? 6 : 5) : f < 0.52 ? 5 : f < 0.76 ? 4 : f < 0.90 ? 3 : 2;
        disc(px0, py0, f < 0.4 ? 1.2 : 0.75, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.36) % 1;
    grid.fill(0);

    let ringR, coreGlow;
    if (p < 0.72) {
      const k = p / 0.72;
      ringR = 13.0 + (1 - Math.pow(1 - k, 1.8)) * 12.0;
      coreGlow = 1.0 - k * 0.45;
    } else {
      const k = (p - 0.72) / 0.28;
      ringR = 25.0 - k * 10.0;
      coreGlow = 0.55 + k * 0.45;
    }
    const flickerPh = u * TAU * 4;

    drawNovaHalf(ringR, p, flickerPh, false);

    // Central glowing sphere slightly elevated above ring plane
    const cr = 5.4 + coreGlow * 3.4;
    const sy = cy - 3.5;
    disc(cx, sy, cr + 1.5, 4);
    disc(cx, sy, cr + 0.5, 5);
    disc(cx - 0.4, sy - 0.4, cr * 0.78, 6);
    disc(cx - 0.6, sy - 0.6, cr * 0.54, 7);

    drawNovaHalf(ringR, p, flickerPh, true);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.25;
      const d = Math.min(31.5, ringR + 6.5 + (i % 2) * 1.6 + Math.sin(flickerPh + i));
      px(cx + Math.cos(a) * d, cy + Math.sin(a) * d * aspect - 4.0, i % 3 === 0 ? 6 : 4);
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
return firenova_iso;
},
function(){
const emberburst_iso = (() => {
  // 火の粉の飛散（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#2e100e", "#8a1c12", "#d63e14", "#f8801c", "#ffca36", "#fff49e", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 40, baseY = 63, aspect = 0.45;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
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

  // Evenly fanned 22 buoyant embers distributed across a wide 3D cone (no clumping along one line!)
  const embers = [
    { x0: -2, spread: -23, ph: 0.00, sz: 2.5, sway: 2.4, z: 0.3 },
    { x0: 3,  spread: 22,  ph: 0.05, sz: 2.3, sway: 2.6, z: -0.4 },
    { x0: -4, spread: -12, ph: 0.11, sz: 2.7, sway: 2.0, z: 0.7 },
    { x0: 1,  spread: 11,  ph: 0.16, sz: 2.1, sway: 2.4, z: -0.6 },
    { x0: 0,  spread: -2,  ph: 0.21, sz: 2.9, sway: 1.8, z: 0.5 },
    { x0: -5, spread: -26, ph: 0.26, sz: 1.9, sway: 2.1, z: -0.2 },
    { x0: 5,  spread: 26,  ph: 0.31, sz: 2.0, sway: 2.4, z: 0.6 },
    { x0: -1, spread: -16, ph: 0.37, sz: 2.4, sway: 2.8, z: -0.8 },
    { x0: 2,  spread: 16,  ph: 0.42, sz: 2.6, sway: 2.2, z: 0.2 },
    { x0: 0,  spread: 4,   ph: 0.47, sz: 2.2, sway: 2.6, z: -0.5 },
    { x0: -3, spread: -8,  ph: 0.52, sz: 2.1, sway: 2.0, z: 0.8 },
    { x0: 4,  spread: 19,  ph: 0.57, sz: 2.6, sway: 2.5, z: -0.3 },
    { x0: -4, spread: -20, ph: 0.62, sz: 2.2, sway: 2.7, z: 0.4 },
    { x0: 2,  spread: 7,   ph: 0.68, sz: 2.7, sway: 2.1, z: -0.7 },
    { x0: -2, spread: -5,  ph: 0.73, sz: 2.0, sway: 2.3, z: 0.6 },
    { x0: 3,  spread: 14,  ph: 0.78, sz: 2.3, sway: 2.0, z: -0.1 },
    { x0: -5, spread: -24, ph: 0.83, sz: 2.4, sway: 2.4, z: 0.3 },
    { x0: 5,  spread: 24,  ph: 0.88, sz: 2.2, sway: 2.6, z: -0.5 },
    { x0: 0,  spread: -14, ph: 0.92, sz: 1.9, sway: 2.2, z: 0.7 },
    { x0: 1,  spread: 3,   ph: 0.96, sz: 2.5, sway: 2.5, z: -0.4 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const drawn = embers.map((e, i) => {
      const eu = (u + e.ph) % 1;
      const x = cx + e.x0 + e.spread * Math.pow(eu, 0.78) + Math.sin(eu * TAU * 2 + i) * e.sway;
      const y = baseY - eu * 50 + e.z * 8.0 * aspect * Math.pow(eu, 0.7);
      const scale = 0.88 + (e.z + 1) * 0.14;
      return { x, y, eu, r: e.sz * scale, z: e.z, i, spread: e.spread };
    });
    drawn.sort((a, b) => a.z - b.z);

    for (const d of drawn) {
      const eu = d.eu;
      let cCore, cEdge;
      if (eu < 0.22) { cCore = 7; cEdge = 6; }
      else if (eu < 0.42) { cCore = 6; cEdge = 5; }
      else if (eu < 0.65) { cCore = 5; cEdge = 4; }
      else if (eu < 0.84) { cCore = 4; cEdge = 3; }
      else { cCore = 3; cEdge = 2; }
      const r = d.r * (eu > 0.75 ? (1 - (eu - 0.75) * 2.1) : (0.78 + 0.22 * Math.sin(eu * Math.PI * 2)));
      if (r < 0.45) px(d.x, d.y, cCore);
      else if (d.i % 3 === 0) {
        disc(d.x, d.y, Math.max(0.75, r * 0.8), cEdge);
        px(d.x, d.y, cCore); px(d.x, d.y + 1, cEdge);
      } else {
        disc(d.x, d.y, r, cEdge);
        disc(d.x, d.y - 0.3, Math.max(0.5, r * 0.55), cCore);
        if (eu < 0.7 && r > 1.2) px(d.x - Math.sign(d.spread) * 0.5, d.y + r + 0.6, cEdge);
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
return emberburst_iso;
},
function(){
const magmasplash_iso = (() => {
  // 溶岩噴出（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#200e12", "#44383e", "#6c5e64",
    "#8a1618", "#d6301a", "#f87a1a", "#ffce36", "#fffab2",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 41, baseY = 60, aspect = 0.50;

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
  function drawLavaBlob(x, y, r, hot) {
    disc(x, y, r, 4);
    disc(x, y - 0.3, r * 0.78, 5);
    disc(x - 0.25, y - 0.6, r * 0.56, hot > 0.5 ? 7 : 6);
    if (hot > 0.72 && r > 1.8) px(x - 0.4, y - 0.75, 8);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // 1. Dark charcoal smoke puffs popping near top of parabolic arcs
    const puffs = [
      { x: -13, y: 18, ph: 0.05 }, { x: 13, y: 17, ph: 0.38 },
      { x: 0, y: 13, ph: 0.68 },   { x: -5, y: 21, ph: 0.85 },
    ];
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const pu = (u + pf.ph) % 1;
      const r = Math.sin(pu * Math.PI) * 4.8;
      if (r < 0.9) continue;
      const px0 = cx + pf.x + pf.x * pu * 0.16;
      const py0 = pf.y - pu * 4.5;
      disc(px0, py0, r, 2);
      disc(px0 - 0.6, py0 - 0.6, r * 0.58, 3);
    }

    // 2. Glowing 2:1 elliptical molten splash pool base
    const surge = Math.sin(u * Math.PI * 4) * 0.5 + 0.5;
    const rx = 18.0 + surge * 2.0, ry = rx * aspect;
    for (let dy = -Math.ceil(ry + 1); dy <= Math.ceil(ry + 1); dy++) {
      for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1) continue;
        px(cx + dx, baseY + dy, d < 0.38 ? 8 : d < 0.62 ? 7 : d < 0.84 ? 6 : 5);
      }
    }

    // 3. 4 radial 3D isometric lava fountains (back-left, back-right, front-left, front-right)
    const arcs = [
      { a: -2.45, spread: 24, height: 39, ph: 0.00, z: -1 },
      { a: -0.68, spread: 24, height: 42, ph: 0.25, z: -1 },
      { a: 2.65,  spread: 25, height: 40, ph: 0.50, z: 1 },
      { a: 0.48,  spread: 25, height: 37, ph: 0.75, z: 1 },
    ];
    for (const ar of arcs) {
      if (ar.z > 0) continue;
      const ca = Math.cos(ar.a), sa = Math.sin(ar.a);
      for (let s = 0; s <= 26; s++) {
        const f = (s / 26) * 0.56;
        const x = cx + ca * ar.spread * f;
        const y = baseY - 2 + sa * ar.spread * aspect * f - 4 * ar.height * f * (1 - f);
        drawLavaBlob(x, y, 2.7 * (1 - f * 0.52), 1 - f * 0.5);
      }
      for (let k = 0; k < 4; k++) {
        const su = 0.44 + ((u * 2 + ar.ph + k * 0.25) % 1) * 0.56;
        const x = cx + ca * ar.spread * su;
        const y = baseY - 2 + sa * ar.spread * aspect * su - 4 * ar.height * su * (1 - su);
        if (y > 70 || x < 6 || x > S - 7) continue;
        drawLavaBlob(x, y, 2.6 * (1 - (su - 0.44) * 0.55), 1 - su * 0.45);
      }
    }

    drawLavaBlob(cx, baseY - 3, 8.2 + surge * 0.8, 0.9);
    drawLavaBlob(cx - 5, baseY - 8, 4.8, 0.8);
    drawLavaBlob(cx + 5, baseY - 8, 4.8, 0.8);

    for (const ar of arcs) {
      if (ar.z < 0) continue;
      const ca = Math.cos(ar.a), sa = Math.sin(ar.a);
      for (let s = 0; s <= 26; s++) {
        const f = (s / 26) * 0.56;
        const x = cx + ca * ar.spread * f;
        const y = baseY - 2 + sa * ar.spread * aspect * f - 4 * ar.height * f * (1 - f);
        drawLavaBlob(x, y, 2.9 * (1 - f * 0.52), 1 - f * 0.5);
      }
      for (let k = 0; k < 4; k++) {
        const su = 0.44 + ((u * 2 + ar.ph + k * 0.25) % 1) * 0.56;
        const x = cx + ca * ar.spread * su;
        const y = baseY - 2 + sa * ar.spread * aspect * su - 4 * ar.height * su * (1 - su);
        if (y > 70 || x < 6 || x > S - 7) continue;
        drawLavaBlob(x, y, 2.9 * (1 - (su - 0.44) * 0.55), 1 - su * 0.45);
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
return magmasplash_iso;
}
]);
