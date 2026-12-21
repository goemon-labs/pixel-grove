window.pixelBatch("2221-16bit",[
function(){
const crossslash_16bit = (() => {
  // 十字斬撃　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 12, 22],      // 1: deep maroon-black outline
    [118, 18, 36],     // 2: dark wine crimson
    [198, 34, 52],     // 3: vivid crimson slash
    [244, 88, 96],     // 4: bright scarlet edge
    [255, 198, 202],   // 5: pale rose highlight
    [255, 255, 255],   // 6: pure white flash core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  // Symmetrical curved X-slash arms staying balanced around center across entire loop!
  function drawBlade(dirX, reach, fade) {
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps; // 0..1 symmetrically around 0.5!
      if (Math.abs(s - 0.5) * 2 > reach) continue;
      const t = s * 2 - 1; // -reach..+reach
      const bow = (1 - t * t) * 4.2 * dirX;
      const x = 35 + dirX * t * 23.5 + bow * 0.4;
      const y = 35 + t * 23.5 - bow * 0.3;
      const loc = 1 - Math.abs(t) / Math.max(0.15, reach);
      const env = Math.sin(Math.pow(Math.max(0, Math.min(1, loc)), 0.72) * Math.PI * 0.5);
      const w = 4.6 * env * (0.48 + 0.52 * fade);
      if (w < 0.42) continue;

      disc(x, y, w, 2);
      if (w > 1.0) disc(x, y, w * 0.78, 3);
      if (w > 0.8) disc(x + dirX * w * 0.12, y - w * 0.1, w * 0.54, fade > 0.35 ? 4 : 3);
      if (loc > 0.18 && fade > 0.25) {
        disc(x + dirX * w * 0.2, y - w * 0.1, Math.max(0.45, w * 0.32), fade > 0.52 && loc > 0.3 ? 6 : 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Frame 0 = crisp dramatic full X slash with blazing center flash!
    const pulse = Math.cos(u * Math.PI * 2) * 0.5 + 0.5;
    const reach = 0.62 + pulse * 0.38;
    const fade = 0.50 + pulse * 0.50;
    const flash = Math.pow(pulse, 1.8);

    drawBlade(1, reach, fade);
    drawBlade(-1, reach, fade);

    const flare = 0.55 + flash * 0.75;
    disc(35, 35, 3.2 * flare, 4);
    disc(35, 35, 2.5 * flare, 5);
    disc(35, 35, 1.8 * flare, 6);
    const len = Math.round(5 + flash * 7);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) < len * 0.5 ? 6 : 5;
      setPx(35 + k, 35, c);
      setPx(35, 35 + k, c);
    }

    for (let i = 0; i < 8; i++) {
      const su = (u * 2 + i * 0.125) % 1;
      const a = (i / 8) * Math.PI * 2 + 0.38;
      const r = 9 + su * 17;
      setPx(35 + Math.cos(a) * r, 35 + Math.sin(a) * r, su < 0.45 ? 6 : 4);
    }

    // Crisp 1px deep maroon-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crossslash_16bit;
},
function(){
const crescentwave_16bit = (() => {
  // 三日月斬波　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 30, 66],      // 1: deep navy-blue outline
    [28, 72, 152],     // 2: dark azure wake
    [52, 146, 228],    // 3: vivid sword-wave blue
    [114, 214, 255],   // 4: bright sky cyan
    [200, 246, 255],   // 5: pale ice glow
    [255, 255, 255],   // 6: pure white blade edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Thrusts slightly right & recoils cleanly
    const shiftX = Math.sin(phase) * 4.5 + 1.5;
    // Bright energy pulse sweeps from inner back curve to outer sharp right edge
    const edgeFlash = (u * 2) % 1;
    const cx = 31 + shiftX;
    const cy = 35;

    // 1. Streaming horizontal light tail ribbons trailing left behind the crescent
    const trails = [-19, -11, -3, 5, 13, 20];
    for (let i = 0; i < trails.length; i++) {
      const ty = cy + trails[i];
      const baseLen = 18 - Math.abs(trails[i]) * 0.48;
      const len = baseLen + Math.sin(phase * 2 + i * 1.1) * 4.5;
      const xEnd = cx + 10 - Math.abs(trails[i]) * 0.35;
      const xStart = Math.max(5, xEnd - len);
      for (let x = Math.round(xStart); x <= Math.round(xEnd); x++) {
        const f = (x - xStart) / Math.max(1, xEnd - xStart);
        if (f < 0.35 && ((x + i + t) % 3 === 0)) continue;
        setPx(x, ty, f > 0.72 ? 5 : f > 0.38 ? 4 : 3);
        if (f > 0.65 && i >= 1 && i <= 4) setPx(x, ty + 1, 3);
      }
    }

    // 2. Iconic right-facing large crescent blade (difference of two offset discs)
    const rOuter = 26.5;
    const rInner = 23.0;
    const innerOffX = -9.5;
    for (let y = 7; y <= 63; y++) {
      for (let x = 14; x <= 64; x++) {
        const dx = x - (cx - 4);
        const dy = y - cy;
        const dOut = Math.hypot(dx, dy);
        if (dOut > rOuter) continue;
        const dIn = Math.hypot(dx - innerOffX, dy * 1.06);
        if (dIn < rInner) continue;
        // Must bulge toward the right side!
        if (dx < -10) continue;

        const backT = Math.min(1, Math.max(0, (dOut - (dIn - (rInner - 13.5))) / 15));
        const edgeDist = rOuter - dOut;
        // Normalize radial depth inside the crescent blade: 0 = concave back, 1 = razor front right edge
        const thick = (dx - (-10)) / 36.5;
        const tipFade = Math.abs(dy) / rOuter;
        const sweep = Math.abs((1 - edgeDist / 12) - edgeFlash);

        let c;
        if (edgeDist < 2.2) c = 6;
        else if (edgeDist < 4.5) c = sweep < 0.25 ? 6 : 5;
        else if (edgeDist < 8.0) c = sweep < 0.2 ? 6 : 4;
        else if (edgeDist < 12.0) c = (tipFade > 0.6 || ((x + y) & 1) === 0) ? 3 : 4;
        else c = 2;

        if (thick > 0.72 && edgeDist < 5.5) c = Math.max(c, 5);
        setPx(x, y, c);
      }
    }

    // 3. Crisp spark glints trailing off top & bottom razor horns & leading nose
    const glints = [
      [cx + 21, cy, 2],
      [cx + 7, cy - 23, 1],
      [cx + 7, cy + 23, 1],
    ];
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy, sz] = glints[i];
      if (i > 0 && ((t + i * 7) % 12 > 7)) continue;
      setPx(gx, gy, 6);
      setPx(gx - 1, gy, 5); setPx(gx + 1, gy, 5);
      setPx(gx, gy - 1, 5); setPx(gx, gy + 1, 5);
      if (sz >= 2) {
        setPx(gx + 2, gy, 4); setPx(gx - 2, gy, 4);
      }
    }

    // Trailing wind-spark flecks
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.17) % 1;
      const sx = cx + 6 - su * 24;
      const sy = cy - 18 + i * 7.2 + Math.sin(phase + i) * 2;
      if (sx > 5) setPx(sx, sy, su < 0.4 ? 6 : 4);
    }

    // Crisp 1px deep navy-blue outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crescentwave_16bit;
},
function(){
const piercethrust_16bit = (() => {
  // 貫通突き　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 42, 34],      // 1: deep warm slate-bronze outline
    [136, 112, 72],    // 2: antique platinum-gold shadow
    [214, 186, 118],   // 3: platinum gold mid
    [248, 232, 178],   // 4: champagne glow
    [228, 240, 250],   // 5: cool crisp wind white
    [255, 255, 255],   // 6: pure white lance core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawWindRing(rxPos, ryRadius, front, fade) {
    const rx = 4.6;
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.cos(a);
      if (front ? z < 0 : z >= 0) continue;
      if (fade > 0.5 && Math.sin(a * 6) < -0.2) continue;
      const px0 = rxPos + z * rx;
      const py0 = 35 + Math.sin(a) * ryRadius;
      const th = (front ? 1.5 : 1.05) * (1 - fade * 0.42);
      disc(px0, py0, th, front ? 3 : 2);
      if (front && fade < 0.65) setPx(px0, py0, fade < 0.35 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const thrust = Math.sin(u * TAU) * 0.5 + 0.5;
    const tipX = 56 + thrust * 5;
    const tailX = 9;
    const cy = 35;

    const r1u = u;
    const r2u = (u + 0.5) % 1;
    const rings = [
      { x: 43 - r1u * 24, ry: 11 + r1u * 10, fade: r1u },
      { x: 43 - r2u * 24, ry: 11 + r2u * 10, fade: r2u },
    ];

    // 1. Back halves of airy tilted wind rings
    for (const r of rings) drawWindRing(r.x, r.ry, false, r.fade);

    // 2. Sleek needle-sharp platinum-white piercing flash (no bulky spaceship body!)
    for (let x = tailX; x <= tipX; x++) {
      const f = (x - tailX) / Math.max(1, tipX - tailX);
      const hw = f > 0.72
        ? 3.6 * (1 - (f - 0.72) / 0.28)
        : 0.7 + Math.pow(f / 0.72, 1.5) * 2.9;
      const hwi = Math.ceil(hw);
      for (let dy = -hwi; dy <= hwi; dy++) {
        if (Math.abs(dy) > hw + 0.1) continue;
        const rn = Math.abs(dy) / Math.max(0.5, hw);
        let c = (rn < 0.5 || f > 0.78) ? 6 : (rn < 0.8 ? 4 : 3);
        if (f < 0.18 && Math.abs(dy) > 0.7 && (x & 1) === 0) continue;
        setPx(x, cy + dy, c);
      }
    }

    // Crisp parallel sonic speed streaks trailing back from lance head
    const streaks = [-8, 8];
    for (let i = 0; i < streaks.length; i++) {
      const sy = cy + streaks[i];
      const slide = ((u * 2 + i * 0.4) % 1) * 16;
      const sx1 = 50 - slide;
      const sx0 = Math.max(10, sx1 - 14);
      for (let x = Math.round(sx0); x <= Math.round(sx1); x++) {
        const f = (x - sx0) / Math.max(1, sx1 - sx0);
        setPx(x, sy, f > 0.55 ? 6 : 5);
      }
    }

    // 3. Front halves of tilted wind shock rings
    for (const r of rings) drawWindRing(r.x, r.ry, true, r.fade);

    // 4. Tip flash star
    const fl = thrust > 0.45 ? 4 : 3;
    for (let k = -fl; k <= fl; k++) {
      setPx(tipX - 2, cy + k, Math.abs(k) <= 1 ? 6 : 4);
    }

    // Crisp 1px deep warm slate-bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return piercethrust_16bit;
},
function(){
const shockring_16bit = (() => {
  // 地面衝撃波　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [54, 34, 18],      // 1: deep umber-brown outline
    [116, 76, 42],     // 2: rich earth shadow
    [178, 126, 72],    // 3: warm sand ochre
    [224, 182, 118],   // 4: pale dust gold
    [248, 232, 186],   // 5: bright platinum sheen
    [255, 255, 255],   // 6: pure white shock crest
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawShockEllipse(rx, ry, thick, breakAmt, innerRing) {
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.25) {
        const gap = Math.sin(a * 9 + (innerRing ? 0.5 : 0));
        if (gap < -0.95 + breakAmt * 1.15) continue;
      }
      const ex = 35 + Math.cos(a) * rx;
      const ey = 37 + Math.sin(a) * ry;
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.78 : 1.08);
      if (innerRing) {
        disc(ex, ey, th, 3);
        disc(ex, ey - 0.35, th * 0.72, back ? 4 : 5);
        if (!back) setPx(ex, ey - 0.7, 6);
      } else {
        disc(ex, ey, th, 2);
        disc(ex, ey - 0.4, th * 0.76, 3);
        disc(ex, ey - 0.7, th * 0.46, back ? 4 : 5);
        if (!back && i % 2 === 0) setPx(ex, ey - 1.1, 6);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Offset so frame 0 shows bold dramatic double concentric shockwave!
    const p1 = (u + 0.42) % 1;
    const p2 = (u + 0.08) % 1;
    grid.fill(0);

    // Outer earth-and-platinum shock ring
    const rx1 = 10 + p1 * 18.5;
    const ry1 = rx1 * 0.58;
    const th1 = 3.2 * (1 - p1 * 0.55) + 0.7;
    drawShockEllipse(rx1, ry1, th1, Math.max(0, (p1 - 0.45) / 0.55), false);

    // Inner bright platinum-gold ring
    const rx2 = 8 + p2 * 18.5;
    const ry2 = rx2 * 0.58;
    const th2 = 2.6 * (1 - p2 * 0.52) + 0.7;
    drawShockEllipse(rx2, ry2, th2, Math.max(0, (p2 - 0.55) / 0.45), true);

    // Central small impact pulse star emerging from center
    const core = Math.pow(1 - Math.min(p1, p2), 1.4);
    disc(35, 37, 1.8 + core * 2.5, 4);
    disc(35, 37, 1.0 + core * 1.4, 6);

    // Outer disintegrating sand clods & white shock splinters
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + 0.2;
      const su = (u + i * 0.071) % 1;
      const r = 13 + su * 16.5;
      const px0 = 35 + Math.cos(a) * r;
      const py0 = 37 + Math.sin(a) * r * 0.58 - Math.sin(su * Math.PI) * 5.0;
      const col = i % 3 === 0 ? 6 : (su < 0.5 ? 4 : 3);
      if (i % 4 === 0) {
        disc(px0, py0, 1.25 - su * 0.5, 2);
        setPx(px0, py0, col);
      } else {
        setPx(px0, py0, col);
      }
    }

    // Crisp 1px deep umber outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shockring_16bit;
},
function(){
const groundcrack_16bit = (() => {
  // 地割れ衝撃　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 16, 12],      // 1: deep black-brown crack outline
    [58, 34, 24],      // 2: dark soil crack lip
    [98, 60, 40],      // 3: warm fractured earth bevel
    [194, 52, 18],     // 4: deep ember orange inside
    [244, 126, 26],    // 5: bright glowing magma orange
    [255, 206, 62],    // 6: hot golden glow
    [255, 250, 196],   // 7: incandescent fissure core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 35;
  const cy = 35;

  // Main jagged radial fissures + short side forks (pure crack graphic, no flat ground box!)
  const branches = [
    { a: -0.22, len: 28, w: 3.1, forkAt: 0.56, forkAng: -0.65 },
    { a: 0.72,  len: 26, w: 2.8, forkAt: 0.52, forkAng: 0.58 },
    { a: 1.72,  len: 27, w: 2.9, forkAt: 0.60, forkAng: -0.55 },
    { a: 2.66,  len: 28, w: 3.0, forkAt: 0.50, forkAng: 0.62 },
    { a: -2.42, len: 25, w: 2.6, forkAt: 0.58, forkAng: -0.58 },
    { a: -1.36, len: 26, w: 2.8, forkAt: 0.54, forkAng: 0.55 },
  ];

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(x, y, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(x + dx, y + dy, c);
      }
    }
  }

  function drawCrackArm(x0, y0, ang, len, baseW, reach, glow, seed) {
    const steps = 42;
    let px0 = x0, py0 = y0;
    for (let i = 1; i <= steps; i++) {
      const p = i / steps;
      if (p > reach) break;
      const stepLen = len / steps;
      const zig = Math.sin(p * 18 + seed * 3.1) * 0.42 + Math.cos(p * 29 + seed) * 0.22;
      px0 += Math.cos(ang + zig) * stepLen;
      py0 += Math.sin(ang + zig) * stepLen;
      const w = baseW * Math.pow(1 - p * 0.85, 0.72);

      // Dark brown fractured earth lip
      disc(px0, py0, w + 1.5, 2);
      // Warm rim bevel on upper side
      disc(px0, py0 - 0.6, w + 0.6, 3);
      // Hot glowing orange interior fissure pulsing from center
      const coreFade = Math.max(0, 1 - p * 0.85) * glow;
      disc(px0, py0, Math.max(0.5, w * 0.82), coreFade > 0.25 ? 4 : 2);
      if (w > 0.9 && coreFade > 0.15) disc(px0, py0, Math.max(0.5, w * 0.52), coreFade > 0.45 ? 5 : 4);
      if (w > 1.2 && coreFade > 0.55) disc(px0, py0, Math.max(0.4, w * 0.28), coreFade > 0.8 ? 7 : 6);
    }
    return [px0, py0];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Frame 0 starts dramatically wide open & glowing hot!
    // 0..0.38: bright glowing pulse peak; 0.38..0.78: cools slightly & settles; 0.78..1.0: bursts open again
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

    // 1. Six main branching jagged fissures + forked offshoots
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

    // 2. Central ruptured crater pit glowing brightest
    const pitR = 5.4 + glow * 1.4;
    disc(cx, cy, pitR + 2.2, 2);
    disc(cx, cy, pitR + 1.0, 4);
    disc(cx, cy, pitR * 0.84, 5);
    disc(cx, cy, pitR * 0.58, 6);
    if (glow > 0.55) disc(cx, cy, pitR * 0.36, 7);

    // Rising tiny glowing orange flecks along hot cracks
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const b = branches[i];
      const d = 6 + su * 15;
      const sx = cx + Math.cos(b.a) * d;
      const sy = cy + Math.sin(b.a) * d - su * 3.5;
      setPx(sx, sy, su < 0.45 ? 7 : 5);
    }

    // Crisp 1px deep black-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return groundcrack_16bit;
},
function(){
const iceshatter_16bit = (() => {
  // 氷結粉砕　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 36, 72],      // 1: deep glacial navy outline
    [36, 82, 146],     // 2: dark ice facet
    [66, 152, 218],    // 3: glacier blue mid
    [126, 212, 248],   // 4: bright crystal cyan
    [206, 244, 255],   // 5: pale frost facet
    [255, 255, 255],   // 6: pure white ice gleam / cold dust
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 35;
  const cy = 35;

  // 8 angular crystal ice chunks that form an angular faceted block when assembled
  const shards = [
    { ox: -6, oy: -7, pts: [[0, -6], [7, -2], [4, 6], [-5, 4]], dx: -0.75, dy: -0.82, rot: -1.6 },
    { ox: 6, oy: -7, pts: [[-4, -6], [6, -3], [5, 5], [-4, 4]], dx: 0.78, dy: -0.78, rot: 1.5 },
    { ox: -8, oy: 2, pts: [[-5, -4], [4, -5], [6, 4], [-3, 6]], dx: -0.96, dy: 0.14, rot: -1.3 },
    { ox: 8, oy: 2, pts: [[-4, -4], [6, -5], [4, 5], [-5, 4]], dx: 0.96, dy: 0.18, rot: 1.4 },
    { ox: -4, oy: 8, pts: [[-6, -3], [4, -5], [6, 3], [-3, 6]], dx: -0.58, dy: 0.85, rot: 1.7 },
    { ox: 5, oy: 8, pts: [[-4, -5], [6, -2], [4, 6], [-5, 3]], dx: 0.62, dy: 0.82, rot: -1.5 },
    { ox: 0, oy: -1, pts: [[-4, -4], [4, -3], [3, 5], [-4, 3]], dx: 0.1, dy: -0.4, rot: 1.1 },
    { ox: 0, oy: -13, pts: [[-4, 1], [1, -4], [5, 2], [0, 4]], dx: 0.05, dy: -1.0, rot: -2.0 },
  ];

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function inPoly(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Offset so frame 0 is dynamic mid-shatter burst!
    const p = (u + 0.18) % 1;
    grid.fill(0);

    // 0..0.62: burst violently outward & shrink; 0.62..1.0: pull cleanly back to re-form block
    let burst, scale;
    if (p < 0.62) {
      const k = p / 0.62;
      burst = Math.pow(k, 0.72) * 14.5;
      scale = 1.0 - k * 0.42;
    } else {
      const k = (p - 0.62) / 0.38;
      burst = 14.5 * (1 - k * k);
      scale = 0.58 + k * 0.42;
    }

    // 1. Central cracking flash when bursting open
    if (burst < 6.5) {
      const f = (6.5 - burst) / 6.5;
      const r = 4 + f * 6;
      for (let k = -Math.ceil(r); k <= Math.ceil(r); k++) {
        setPx(cx + k, cy, Math.abs(k) < r * 0.5 ? 6 : 5);
        setPx(cx, cy + k, Math.abs(k) < r * 0.5 ? 6 : 5);
      }
    }

    // 2. Render each angular faceted crystal shard spinning outward
    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const sx = cx + sh.ox + sh.dx * burst;
      const sy = cy + sh.oy + sh.dy * burst;
      const ang = (burst / 14.5) * sh.rot;
      const cs = Math.cos(ang), sn = Math.sin(ang);

      const tPts = sh.pts.map(([x, y]) => [
        (x * cs - y * sn) * scale,
        (x * sn + y * cs) * scale,
      ]);
      const rad = Math.ceil(8.5 * scale) + 1;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (!inPoly(dx, dy, tPts)) continue;
          const lit = -(dx * 0.55 + dy * 0.75) / Math.max(1, rad * 0.65);
          let c;
          if (lit > 0.42) c = 6;
          else if (lit > 0.12) c = 5;
          else if (lit > -0.25) c = 4;
          else if (lit > -0.55) c = 3;
          else c = 2;
          setPx(sx + dx, sy + dy, c);
        }
      }
    }

    // 3. Flying cold frost particles & sharp white ice dust motes
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.14;
      const d = 7 + burst * 1.45 + (i % 3) * 2.5;
      if (d > 29) continue;
      const fx = cx + Math.cos(a) * d;
      const fy = cy + Math.sin(a) * d;
      setPx(fx, fy, i % 2 === 0 ? 6 : 5);
      if (i % 3 === 0 && burst > 3) {
        setPx(fx - 1, fy, 5); setPx(fx + 1, fy, 5);
        setPx(fx, fy - 1, 5); setPx(fx, fy + 1, 5);
      }
    }

    // Crisp 1px deep glacial navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iceshatter_16bit;
},
function(){
const blizzardswirl_16bit = (() => {
  // 吹雪の渦　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 46, 86],      // 1: deep arctic blue outline
    [52, 108, 178],    // 2: cool ice blue shade
    [104, 178, 236],   // 3: crisp frost cyan
    [172, 224, 252],   // 4: pale icy wind band
    [224, 246, 255],   // 5: snow drift mist
    [255, 255, 255],   // 6: pure white snowflake crystal
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function snowflake(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 6);
    for (let k = 1; k <= r; k++) {
      setPx(ix - k, iy, 6); setPx(ix + k, iy, 6);
      setPx(ix, iy - k, 6); setPx(ix, iy + k, 6);
    }
    if (r >= 2) {
      setPx(ix - 1, iy - 1, 5); setPx(ix + 1, iy - 1, 5);
      setPx(ix - 1, iy + 1, 5); setPx(ix + 1, iy + 1, 5);
    }
    if (r >= 3) {
      setPx(ix - 2, iy - 2, 4); setPx(ix + 2, iy - 2, 4);
      setPx(ix - 2, iy + 2, 4); setPx(ix + 2, iy + 2, 4);
    }
  }

  const flakes = [
    { ph: 0.00, oy: -13, r: 3 }, { ph: 0.12, oy: 5,  r: 2 },
    { ph: 0.24, oy: -4,  r: 3 }, { ph: 0.36, oy: 13, r: 2 },
    { ph: 0.48, oy: -16, r: 2 }, { ph: 0.60, oy: 8,  r: 3 },
    { ph: 0.72, oy: -8,  r: 2 }, { ph: 0.84, oy: 1,  r: 2 },
    { ph: 0.93, oy: 15,  r: 2 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Sleek tapered icy wind gusts (sharp flowing pale-cyan ribbons, never clunky tubes!)
    const bands = [
      { cy: 21, amp: 5.0, ph: 0.0, w: 2.3 },
      { cy: 35, amp: 6.2, ph: 2.1, w: 2.7 },
      { cy: 49, amp: 4.8, ph: 4.2, w: 2.1 },
    ];
    for (let b = 0; b < bands.length; b++) {
      const bn = bands[b];
      const steps = 88;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 9 + s * 52;
        const y = bn.cy + Math.sin(s * TAU * 1.1 - phase * 2 + bn.ph) * bn.amp;
        const env = Math.pow(Math.sin(s * Math.PI), 0.85);
        const th = bn.w * env;
        if (th < 0.38) continue;
        disc(x, y, th, 3);
        disc(x, y - 0.3, Math.max(0.35, th * 0.65), 4);
        if (th > 1.1) setPx(x, y - 0.5, Math.sin(s * 8 - phase * 3) > 0 ? 6 : 5);
      }
    }

    // 2. Crisp large & small geometric snowflakes racing furiously left -> right
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const fu = (u * 1.5 + fl.ph) % 1;
      const fx = 10 + fu * 50;
      const fy = 35 + fl.oy + Math.sin(fu * TAU * 1.4 - phase + i) * 3.8;
      if (fy < 8 || fy > 61) continue;
      snowflake(fx, fy, fl.r);
      if (fl.r >= 2) {
        setPx(fx - fl.r - 2, fy, 4);
        setPx(fx - fl.r - 3, fy, 3);
      }
    }

    // Crisp 1px deep arctic blue outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blizzardswirl_16bit;
},
function(){
const firenova_16bit = (() => {
  // 火炎放射輪　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 12, 14],      // 1: deep soot-crimson outline
    [122, 24, 18],     // 2: dark crimson flame base
    [206, 48, 20],     // 3: fiery scarlet
    [246, 114, 24],    // 4: blazing orange
    [255, 192, 42],    // 5: bright amber flame
    [255, 240, 126],   // 6: lemon heat core
    [255, 255, 255],   // 7: incandescent white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.36) % 1;
    grid.fill(0);

    const cx = 35;
    const cy = 35;

    let ringR, coreGlow;
    if (p < 0.72) {
      const k = p / 0.72;
      ringR = 11.5 + (1 - Math.pow(1 - k, 1.8)) * 9.5; // max 21.0
      coreGlow = 1.0 - k * 0.45;
    } else {
      const k = (p - 0.72) / 0.28;
      ringR = 21.0 - k * 8.5;
      coreGlow = 0.55 + k * 0.45;
    }

    // 1. Sharp pointed radial flame tongues licking fiercely outward!
    const tongues = 12;
    const flickerPh = u * TAU * 4;
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      const tooth = Math.pow(Math.max(0, Math.sin(a * tongues * 0.5 + flickerPh * 0.4)), 2);
      const wave = Math.sin(a * tongues - flickerPh * 0.8) * 1.4;
      const rOuter = ringR + 2.5 + tooth * 4.5 + Math.max(0, wave);
      const rInner = ringR - 2.0;
      if (p > 0.65 && p < 0.82 && Math.sin(a * 9 + flickerPh) < -0.5) continue;

      const steps = 8;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const r = rInner + (rOuter - rInner) * f;
        const px0 = cx + Math.cos(a) * r;
        const py0 = cy + Math.sin(a) * r;
        let c = f < 0.25 ? (p < 0.55 ? 6 : 5) : f < 0.52 ? 5 : f < 0.76 ? 4 : f < 0.90 ? 3 : 2;
        disc(px0, py0, f < 0.4 ? 1.15 : 0.7, c);
      }
    }

    // 2. Central glowing white-hot core cleanly separated inside ring!
    const cr = 4.6 + coreGlow * 3.0;
    disc(cx, cy, cr + 1.4, 4);
    disc(cx, cy, cr + 0.5, 5);
    disc(cx, cy, cr * 0.78, 6);
    disc(cx, cy, cr * 0.54, 7);

    // 3. Flying ember sparks around outer tips
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.25;
      const d = Math.min(26.5, ringR + 5.8 + (i % 2) * 1.4 + Math.sin(flickerPh + i));
      setPx(cx + Math.cos(a) * d, cy + Math.sin(a) * d, i % 3 === 0 ? 6 : 4);
    }

    // Crisp 1px deep soot-crimson outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firenova_16bit;
},
function(){
const emberburst_16bit = (() => {
  // 火の粉の飛散　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 16, 14],      // 1: deep soot-brown outline
    [138, 28, 18],     // 2: fading crimson ember
    [214, 62, 20],     // 3: warm red-orange
    [248, 128, 28],    // 4: vivid glowing orange
    [255, 202, 54],    // 5: bright golden yellow
    [255, 244, 158],   // 6: hot pale lemon
    [255, 255, 255],   // 7: fresh white-hot spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  // 22 varied buoyant ember sparks fanning gracefully upward from bottom center (NO big fire body!)
  const embers = [
    { x0: -2, spread: -20, ph: 0.00, sz: 2.3, sway: 2.6 },
    { x0: 3,  spread: 19,  ph: 0.05, sz: 2.1, sway: 2.8 },
    { x0: -4, spread: -10, ph: 0.11, sz: 2.6, sway: 2.0 },
    { x0: 1,  spread: 9,   ph: 0.16, sz: 1.9, sway: 2.4 },
    { x0: 0,  spread: -2,  ph: 0.21, sz: 2.8, sway: 1.8 },
    { x0: -5, spread: -24, ph: 0.26, sz: 1.7, sway: 2.2 },
    { x0: 5,  spread: 24,  ph: 0.31, sz: 1.8, sway: 2.5 },
    { x0: -1, spread: -14, ph: 0.37, sz: 2.2, sway: 3.0 },
    { x0: 2,  spread: 14,  ph: 0.42, sz: 2.4, sway: 2.3 },
    { x0: 0,  spread: 3,   ph: 0.47, sz: 2.0, sway: 2.7 },
    { x0: -3, spread: -7,  ph: 0.52, sz: 1.9, sway: 2.1 },
    { x0: 4,  spread: 17,  ph: 0.57, sz: 2.5, sway: 2.6 },
    { x0: -4, spread: -18, ph: 0.62, sz: 2.0, sway: 2.9 },
    { x0: 2,  spread: 6,   ph: 0.68, sz: 2.6, sway: 2.2 },
    { x0: -2, spread: -4,  ph: 0.73, sz: 1.8, sway: 2.4 },
    { x0: 3,  spread: 12,  ph: 0.78, sz: 2.1, sway: 2.0 },
    { x0: -5, spread: -22, ph: 0.83, sz: 2.2, sway: 2.5 },
    { x0: 5,  spread: 22,  ph: 0.88, sz: 2.0, sway: 2.8 },
    { x0: 0,  spread: -12, ph: 0.92, sz: 1.7, sway: 2.3 },
    { x0: 1,  spread: 2,   ph: 0.96, sz: 2.3, sway: 2.6 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const eu = (u + e.ph) % 1;
      // Graceful buoyant arc fanning radially outward & swaying gently
      const x = 35 + e.x0 + e.spread * Math.pow(eu, 0.78) + Math.sin(eu * TAU * 2 + i) * e.sway;
      const y = 60 - eu * 51;
      if (x < 4 || x > S - 5 || y < 5 || y > S - 5) continue;

      // Color cools white -> lemon -> gold -> orange -> crimson as it rises!
      let cCore, cEdge;
      if (eu < 0.22) {
        cCore = 7; cEdge = 6;
      } else if (eu < 0.42) {
        cCore = 6; cEdge = 5;
      } else if (eu < 0.65) {
        cCore = 5; cEdge = 4;
      } else if (eu < 0.84) {
        cCore = 4; cEdge = 3;
      } else {
        cCore = 3; cEdge = 2;
      }

      const r = e.sz * (eu > 0.75 ? (1 - (eu - 0.75) * 2.2) : (0.78 + 0.22 * Math.sin(eu * Math.PI * 2)));
      if (r < 0.45) {
        setPx(x, y, cCore);
      } else if (i % 3 === 0) {
        // Sharp diamond glowing ember mote
        disc(x, y, Math.max(0.7, r * 0.8), cEdge);
        setPx(x, y, cCore);
        setPx(x, y + 1, cEdge);
      } else {
        // Soft round glowing ember floating with trailing faint tail pixel
        disc(x, y, r, cEdge);
        disc(x, y - 0.3, Math.max(0.5, r * 0.55), cCore);
        if (eu < 0.7 && r > 1.2) setPx(x - Math.sign(e.spread) * 0.5, y + r + 0.5, cEdge);
      }
    }

    // Crisp 1px deep soot-brown outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emberburst_16bit;
},
function(){
const magmasplash_16bit = (() => {
  // 溶岩噴出　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 14, 18],      // 1: deep obsidian outline
    [68, 56, 62],      // 2: dark smoke puff mid
    [108, 94, 100],    // 3: smoke puff highlight
    [138, 22, 24],     // 4: dark viscous crimson lava
    [214, 48, 26],     // 5: bright molten red
    [248, 122, 26],    // 6: glowing orange magma
    [255, 206, 54],    // 7: incandescent amber yellow
    [255, 250, 178],   // 8: white-yellow hot glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawLavaBlob(x, y, r, hot) {
    disc(x, y, r, 4);
    disc(x, y - 0.3, r * 0.78, 5);
    disc(x - 0.2, y - 0.6, r * 0.56, hot > 0.5 ? 7 : 6);
    if (hot > 0.72 && r > 1.8) setPx(x - 0.4, y - 0.7, 8);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const baseX = 35;
    const baseY = 55;

    // 1. Plump rounded dark charcoal smoke puffs popping near top of arc
    const puffs = [
      { x: -11, y: 17, ph: 0.05 }, { x: 11, y: 16, ph: 0.38 },
      { x: 0,   y: 12, ph: 0.68 }, { x: -4, y: 19, ph: 0.85 },
    ];
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const pu = (u + pf.ph) % 1;
      const r = Math.sin(pu * Math.PI) * 4.2;
      if (r < 0.9) continue;
      const px0 = baseX + pf.x + pf.x * pu * 0.18;
      const py0 = pf.y - pu * 4.0;
      disc(px0, py0, r, 2);
      disc(px0 - 0.6, py0 - 0.6, r * 0.58, 3);
    }

    // 2. Wide molten splash crown base (no narrow bottle neck!)
    const surge = Math.sin(u * Math.PI * 4) * 0.5 + 0.5;
    drawLavaBlob(baseX, baseY - 2, 8.2 + surge * 0.8, 0.9);
    drawLavaBlob(baseX - 9, baseY, 5.4, 0.65);
    drawLavaBlob(baseX + 9, baseY, 5.4, 0.65);
    drawLavaBlob(baseX - 5, baseY - 7, 4.6, 0.8);
    drawLavaBlob(baseX + 5, baseY - 7, 4.6, 0.8);

    // 3. Two graceful wide arched molten splash fountains breaking into heavy droplets!
    const arcs = [
      { side: -1, spread: 23, height: 37, ph: 0.00 },
      { side: 1,  spread: 23, height: 39, ph: 0.25 },
      { side: -1, spread: 16, height: 41, ph: 0.50 },
      { side: 1,  spread: 16, height: 35, ph: 0.75 },
    ];
    for (let i = 0; i < arcs.length; i++) {
      const ar = arcs[i];
      // Continuous sweeping upward viscous ribbon on ascending half
      const ribbonSegs = 28;
      for (let s = 0; s <= ribbonSegs; s++) {
        const f = s / ribbonSegs * 0.56;
        const x = baseX + ar.side * ar.spread * f;
        const y = baseY - 3 - 4 * ar.height * f * (1 - f);
        const rr = 2.6 * (1 - f * 0.55) + Math.sin(f * 14 - u * Math.PI * 8) * 0.35;
        drawLavaBlob(x, y, rr, 1 - f * 0.5);
      }
      // Heavy separated glowing molten droplets tumbling down descending half!
      for (let k = 0; k < 4; k++) {
        const su = 0.44 + ((u * 2 + ar.ph + k * 0.25) % 1) * 0.56;
        const x = baseX + ar.side * ar.spread * su;
        const y = baseY - 3 - 4 * ar.height * su * (1 - su);
        if (y > 60 || x < 6 || x > S - 7) continue;
        drawLavaBlob(x, y, 2.7 * (1 - (su - 0.44) * 0.55), 1 - su * 0.45);
      }
    }

    // Crisp 1px deep obsidian outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magmasplash_16bit;
}
]);
