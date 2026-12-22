window.pixelBatch("3311-iso",[
function(){
const firecircle_iso = (() => {
  // 業火の魔法陣　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff0e0c2a, // 1: deep ember outline (#2a0c0e)
    0xff121676, // 2: dark crimson ring (#761612)
    0xff142ac0, // 3: blazing red flame (#c02a14)
    0xff1662ee, // 4: vivid flame orange (#ee6216)
    0xff24a8fc, // 5: bright amber gold (#fca824)
    0xff52e0ff, // 6: radiant gold glyph (#ffe052)
    0xffb2f8ff, // 7: hot lemon core (#fff8b2)
    0xfff2ffff, // 8: incandescent white (#fffff2)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 47.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function extrudedRing(R, thick, h, cTop, cTopHi, cLeft, cRight) {
    const segs = 240;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tSteps = Math.max(1, Math.ceil(thick * 2.2));
      for (let j = -tSteps; j <= tSteps; j++) {
        const rr = R + (j / tSteps) * thick;
        const wx = ca * rr, wy = sa * rr;
        plotIso(wx, wy, h, Math.abs(j) < tSteps * 0.45 ? cTopHi : cTop);
        if (j === tSteps || j === -tSteps) {
          const out = j > 0 ? 1 : -1;
          const isLeft = sa * out > ca * out;
          for (let kz = 0; kz < h; kz += 0.55) plotIso(wx, wy, kz, isLeft ? cLeft : cRight);
        }
      }
    }
  }

  function flameTongue3D(wx, wy, wz0, h, rBase, sway, phase, bias) {
    const steps = Math.ceil(h * 1.4);
    for (let j = 0; j <= steps; j++) {
      const v = j / Math.max(1, steps);
      const z = wz0 + v * h;
      const sx = wx + Math.sin(v * 5.0 - phase * 2) * sway * v;
      const sy = wy + Math.cos(v * 4.2 - phase * 2) * sway * 0.5 * v;
      const r = rBase * Math.pow(Math.max(0, 1 - v), 0.72);
      if (r < 0.35) continue;
      for (let dz = -0.6; dz <= 0.6; dz += 0.6) {
        for (let dx = -r; dx <= r; dx += 0.55) {
          const ym = Math.sqrt(Math.max(0, r * r - dx * dx));
          for (let dy = -ym; dy <= ym; dy += 0.55) {
            const dist = Math.hypot(dx, dy) / Math.max(0.4, r);
            const heat = (1 - dist * 0.8) * (1 - v * 0.62) + bias + (dy > dx ? 0.08 : -0.14);
            const c = heat > 0.82 ? 8 : heat > 0.64 ? 7 : heat > 0.48 ? 6 : heat > 0.33 ? 5 : heat > 0.2 ? 4 : heat > 0.09 ? 3 : 2;
            plotIso(sx + dx, sy + dy, z + dz, c);
          }
        }
      }
    }
  }

  function boxIso(wx, wy, wz, r, h, cTop, cLeft, cRight) {
    for (let dx = -r; dx <= r; dx += 0.5) {
      for (let dy = -r; dy <= r; dy += 0.5) plotIso(wx + dx, wy + dy, wz + h, cTop);
      for (let dz = 0; dz <= h; dz += 0.5) plotIso(wx + dx, wy + r, wz + dz, cLeft);
    }
    for (let dy = -r; dy <= r; dy += 0.5) {
      for (let dz = 0; dz <= h; dz += 0.5) plotIso(wx + r, wy + dy, wz + dz, cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 20.5;
    // Extruded crimson & molten-gold concentric rings
    extrudedRing(R, 1.9, 3.0, 3, 5, 3, 2);
    extrudedRing(15.2, 1.25, 2.5, 4, 6, 3, 2);

    // 8 small flame crest diamonds spinning around outer track
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      const gx = Math.cos(a) * 17.8;
      const gy = Math.sin(a) * 17.8;
      boxIso(gx, gy, 0.4, 1.0, 3.0, pulse > 0.45 ? 7 : 6, 5, 2);
    }

    // Center pulsing 8-pointed raised sun-fire emblem
    for (let k = 0; k < 8; k++) {
      const a = k * (TAU / 8) + phase * 0.5;
      const len = (k % 2 === 0 ? 11.5 : 7.6) * (0.9 + 0.14 * pulse);
      for (let j = 0; j <= 18; j++) {
        const p = j / 18;
        const px = Math.cos(a) * p * len;
        const py = Math.sin(a) * p * len;
        const w = Math.max(0.45, (1 - p) * 2.0);
        const h = 2.4 + (1 - p) * 2.0;
        boxIso(px, py, 0, w, h, p < 0.42 ? 7 : p < 0.7 ? 5 : 4, 4, 2);
      }
    }
    const cr = 3.6 + pulse * 1.1;
    for (let dz = -cr; dz <= cr; dz += 0.55) {
      const rr = Math.sqrt(Math.max(0, cr * cr - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.55) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.55) {
          plotIso(dx, dy, 4.2 + dz, dz > cr * 0.35 ? 8 : dy > dx ? 6 : 4);
        }
      }
    }

    // 8 3D flame tongues circling the outer rim (z-buffer handles back/front!)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      const fx = Math.cos(a) * R;
      const fy = Math.sin(a) * R;
      const h = 12 + 5.0 * Math.sin(phase * 3 + k * 1.5);
      flameTongue3D(fx, fy, 2.2, h, 2.5, 1.5, phase + k * 0.7, 0.08);
    }

    // Rising small fiery ember cubes
    for (let i = 0; i < 6; i++) {
      const ep = (u * 2 + i * 0.17) % 1;
      const a = i * 1.1 + ep * 0.6;
      const rr = 10 + (i % 3) * 5;
      boxIso(Math.cos(a) * rr, Math.sin(a) * rr, 6 + ep * 20, 0.65, 1.2, ep < 0.35 ? 8 : 6, 5, 3);
    }

    // 1px deep ember outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firecircle_iso;
},
function(){
const holybarrier_iso = (() => {
  // 聖光のドーム結界　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff162e44, // 1: warm bronze-umber outline (#442e16)
    0xff2a7aa4, // 2: antique gold base (#a47a2a)
    0xff4cb6e0, // 3: warm pale gold shade (#e0b64c)
    0xff7cdcf8, // 4: soft golden dome body (#f8dc7c)
    0xffb2f0ff, // 5: luminous cream gold (#fff0b2)
    0xffe0faff, // 6: airy near-white shimmer (#fff0e0->#fffae0)
    0xffffffff, // 7: pure white band / star (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 50.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 20.5;
    const H = 26.0;

    // 1. Extruded 2:1 isometric golden seal ring foundation
    for (let i = 0; i < 240; i++) {
      const a = (i / 240) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let dr = -1.6; dr <= 1.6; dr += 0.5) {
        const rr = R + dr;
        const wx = ca * rr, wy = sa * rr;
        plotIso(wx, wy, 2.2, Math.abs(dr) < 0.7 ? 7 : 5);
        if (Math.abs(dr) >= 1.15) {
          const isLeft = sa * dr > ca * dr;
          for (let kz = 0; kz < 2.2; kz += 0.55) plotIso(wx, wy, kz, isLeft ? 4 : 2);
        }
      }
    }

    // 2. True 3D hemisphere dome shell (front & translucent dithered body + traveling vertical bands)
    const latSteps = 72;
    const lonSteps = 128;
    for (let j = 0; j <= latSteps; j++) {
      const lat = (j / latSteps) * (Math.PI * 0.5);
      const cl = Math.cos(lat), sl = Math.sin(lat);
      const rz = sl * H;
      const rRing = cl * R;
      const onLat = Math.abs(sl - 0.36) < 0.035 || Math.abs(sl - 0.70) < 0.035;
      for (let i = 0; i < lonSteps; i++) {
        const lon = (i / lonSteps) * TAU;
        const wx = Math.cos(lon) * rRing;
        const wy = Math.sin(lon) * rRing;
        // Front hemisphere faces (+1, +1, +1) -> wx+wy >= -rRing*0.75
        if (wx + wy + rz * 0.85 < -11.5) continue;

        const sx = Math.round(cx + (wx - wy));
        const sy = Math.round(cy + (wx + wy) * 0.5 - rz);
        const check = ((sx + sy) & 1) === 0;
        const band1 = Math.sin(lon * 3 - phase * 2);
        const band2 = Math.sin(lon * 3 + phase * 2);
        const onBand = band1 > 0.78 || band2 > 0.86;
        const onRim = cl > 0.94;
        const isLitSide = wy > wx * 0.5 || sl > 0.72;

        if (onRim) {
          plotIso(wx, wy, rz, isLitSide ? 6 : 3);
        } else if (onBand) {
          plotIso(wx, wy, rz, band1 > 0.90 ? 7 : 6);
        } else if (onLat) {
          if (check) plotIso(wx, wy, rz, isLitSide ? 6 : 4);
        } else if (sl > 0.76) {
          if (check) plotIso(wx, wy, rz, sl > 0.88 ? 7 : 6);
        } else if (check) {
          plotIso(wx, wy, rz, isLitSide ? 5 : 4);
        }
      }
    }

    // 3. Solid crisp arched gold structural meridian ribs curving over the dome
    for (let k = 0; k < 4; k++) {
      const lon = k * (Math.PI * 0.5) + phase * 0.25;
      for (let j = 0; j <= 80; j++) {
        const lat = (j / 80) * Math.PI * 0.5;
        const wx = Math.cos(lon) * Math.cos(lat) * (R + 0.3);
        const wy = Math.sin(lon) * Math.cos(lat) * (R + 0.3);
        const wz = Math.sin(lat) * (H + 0.3);
        if (wx + wy + wz * 0.8 < -10) continue;
        plotIso(wx, wy, wz, wz > H * 0.65 ? 7 : Math.sin(lon) > Math.cos(lon) ? 5 : 3);
      }
    }

    // 4. Floating holy sparkles ascending gently inside the dome
    for (let i = 0; i < 6; i++) {
      const sp = (u + i * 0.17) % 1;
      const a = i * 1.15 + phase;
      const r = 7 + (i % 3) * 3;
      const wx = Math.cos(a) * r;
      const wy = Math.sin(a) * r;
      const wz = 4 + sp * (H - 8);
      plotIso(wx, wy, wz, sp < 0.5 ? 7 : 5);
      plotIso(wx, wy, wz + 0.9, 6);
    }

    // 5. Apex glowing holy cross-star
    const sx = Math.round(cx);
    const sy = Math.round(cy - H - 3);
    const sd = 40;
    const len = 5 + Math.round(pulse * 4);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) < len * 0.45 ? 7 : 5;
      plotScreen(sx + k, sy, sd, c);
      plotScreen(sx, sy + k, sd, c);
    }
    const dl = Math.floor(len * 0.48);
    for (let k = -dl; k <= dl; k++) {
      plotScreen(sx + k, sy + k, sd - 0.1, 6);
      plotScreen(sx + k, sy - k, sd - 0.1, 6);
    }
    plotScreen(sx, sy, sd + 1, 7);

    // 1px outer silhouette outline (skip enclosed checkerboard holes!)
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const cnt = (grid[idx - 1] ? 1 : 0) + (grid[idx + 1] ? 1 : 0) + (grid[idx - S] ? 1 : 0) + (grid[idx + S] ? 1 : 0);
        if (cnt > 0 && cnt < 2) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holybarrier_iso;
},
function(){
const flamecloak_iso = (() => {
  // 火炎の守護輪　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff0e0e2c, // 1: dark maroon outline (#2c0e0e)
    0xff141680, // 2: deep crimson shade (#801614)
    0xff182cce, // 3: blazing red orb (#ce2c18)
    0xff186cf4, // 4: vivid flame orange (#f46c18)
    0xff26b2fe, // 5: bright amber (#feb226)
    0xff56e4ff, // 6: golden flame core (#ffe456)
    0xffc6faff, // 7: hot white-yellow core (#fffac6)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 41.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoSphere(wx, wy, wz, r, cTop, cLeft, cRight, cCore) {
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 0.55) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.55) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.55) {
          const dist = Math.hypot(dx, dy, dz) / Math.max(0.2, r);
          let c = cRight;
          if (dz > r * 0.42) c = dist < 0.68 ? cCore : cTop;
          else if (dy > dx) c = cLeft;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  function drawFireOrb(wx, wy, wz, r, a, phase) {
    const tx = -Math.sin(a), ty = Math.cos(a);
    // Swept volumetric flame comet tail trailing opposite to orbit motion
    for (let i = 1; i <= 14; i++) {
      const v = i / 14;
      const fx = wx - tx * v * 8.5;
      const fy = wy - ty * v * 8.5;
      const fz = wz + v * 3.8 + Math.sin(v * 6 - phase * 3) * 1.1;
      const tr = Math.max(0.45, r * 0.68 * (1 - v * 0.72));
      isoSphere(fx, fy, fz, tr, v < 0.3 ? 6 : 5, v < 0.55 ? 4 : 3, 2, 7);
    }
    // Blazing 3D fireball body
    isoSphere(wx, wy, wz, r, 6, 4, 2, 7);
    // Pointed flickering crown tongue above orb
    const tipH = 4.6 + Math.sin(phase * 4) * 1.3;
    for (let j = 1; j <= Math.ceil(tipH * 1.4); j++) {
      const v = j / Math.max(1, tipH * 1.4);
      const sx = wx + Math.sin(v * 4 + phase * 3) * 1.1;
      const sy = wy + Math.cos(v * 4 + phase * 3) * 0.7;
      const sz = wz + r * 0.7 + v * tipH;
      const tr = Math.max(0.45, (1 - v * 0.72) * r * 0.38);
      isoSphere(sx, sy, sz, tr, v < 0.35 ? 6 : 5, 4, 3, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 18.2;

    // Continuous extruded wavy horizontal 2:1 iso flame band
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * TAU;
      const wave = Math.sin(a * 6 - phase * 3) * 1.4;
      const wx = Math.cos(a) * R;
      const wy = Math.sin(a) * R;
      const wz = wave;
      for (let dr = -1.1; dr <= 1.1; dr += 0.55) {
        plotIso(Math.cos(a) * (R + dr), Math.sin(a) * (R + dr), wz + 1.4, Math.abs(dr) < 0.5 ? 6 : 5);
        plotIso(Math.cos(a) * (R + dr), Math.sin(a) * (R + dr), wz, Math.sin(a) > Math.cos(a) ? 4 : 3);
        plotIso(Math.cos(a) * (R + dr), Math.sin(a) * (R + dr), wz - 1.1, 2);
      }
    }

    // 3 orbiting 3D fireballs (z-buffer cleanly orders occlusion)
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const wx = Math.cos(a) * R;
      const wy = Math.sin(a) * R;
      const wz = Math.sin(a * 2 + phase) * 1.2;
      drawFireOrb(wx, wy, wz, 4.9, a, phase + k * 2.1);
    }

    // Trailing 3D ember cubes peeling off the orbit ring
    for (let i = 0; i < 10; i++) {
      const sp = (u * 2 + i * 0.12) % 1;
      const a = phase - sp * 1.4 + (i % 3) * (TAU / 3);
      const rr = R + (i % 2 ? 2.8 : -2.6) * sp;
      const ex = Math.cos(a) * rr, ey = Math.sin(a) * rr, ez = 2.0 + sp * 7.5;
      const c = sp < 0.35 ? 6 : sp < 0.65 ? 4 : 3;
      plotIso(ex, ey, ez, c);
      plotIso(ex, ey, ez + 0.8, sp < 0.45 ? 7 : c);
      plotIso(ex + 0.7, ey, ez, 2);
    }

    // 1px dark maroon outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamecloak_iso;
},
function(){
const reflectmirror_iso = (() => {
  // 魔法反射の鏡面　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff341c14, // 1: deep slate-navy outline (#141c34)
    0xff946036, // 2: cool steel shadow frame (#366094)
    0xffe0b276, // 3: silver-cyan mirror rim (#76b2e0)
    0xfffae6ba, // 4: pale glassy cyan fill (#bae6fa)
    0xfffff8ea, // 5: bright silver glint (#eaf8ff)
    0xffffffff, // 6: pure white flash (#ffffff)
    0xffb286ff, // 7: iridescent rose (#ff86b2)
    0xff80e4ff, // 8: iridescent gold (#ffe480)
    0xffc6f27a, // 9: iridescent mint (#7af2c6)
    0xffff8aa4, // 10: iridescent violet (#a48aff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function hexDist(u, v) {
    let maxD = 0;
    for (let k = 0; k < 6; k++) {
      const a = k * (TAU / 6);
      const proj = u * Math.cos(a) + v * Math.sin(a);
      if (proj > maxD) maxD = proj;
    }
    return maxD;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bob = Math.sin(u * TAU) * 1.8;
    const sweep = -1.15 + u * 2.3;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 24.5;
    const thick = 4.6;

    // Upright beveled 3D hexagonal magic mirror angled in isometric front-left plane (wx = const)
    for (let v = -R; v <= R; v += 0.52) {
      for (let w = -R; w <= R; w += 0.52) {
        const hd = hexDist(v / (R * 0.86), w / R);
        if (hd > 1.0) continue;

        const wz = w + bob;
        const wy = v * 0.84;
        const wxFront = thick * 0.5;
        const check = ((Math.round(v) + Math.round(w)) & 1) === 0;
        const diag = (v + w) / (R * 1.45);
        const onSweep = Math.abs(diag - sweep) < 0.17;
        const onThin = Math.abs(diag - sweep - 0.25) < 0.06;

        // Back / extruded beveled metallic edge thickness
        if (hd > 0.86) {
          for (let dx = -thick * 0.5; dx <= wxFront; dx += 0.6) {
            const isTopEdge = w > R * 0.35;
            const c = dx > wxFront - 0.7 ? (isTopEdge || v < 0 ? 6 : 3) : (isTopEdge ? 5 : 2);
            plotIso(dx, wy, wz, c);
          }
          continue;
        }
        // Dark inner bevel crease
        if (hd > 0.79) {
          plotIso(wxFront, wy, wz, 2);
          continue;
        }
        // Iridescent expanding ripple wave on front reflective mirror plane
        const dr = Math.abs(hd - u * 0.80);
        const dr2 = Math.abs(hd - ((u + 0.5) % 1) * 0.80);
        let c;
        if (onSweep) c = 6;
        else if (onThin && check) c = 5;
        else if (dr < 0.06) c = 6;
        else if (dr < 0.11) c = 7;
        else if (dr < 0.16) c = 8;
        else if (dr < 0.21) c = 9;
        else if (dr < 0.25) c = 10;
        else if (dr2 < 0.055 && check) c = 5;
        else c = check ? 4 : (hd < 0.45 ? 5 : 3);
        plotIso(wxFront, wy, wz, c);
      }
    }

    // 6 corner 3D beveled facet studs protruding on hex vertices
    for (let k = 0; k < 6; k++) {
      const a = k * (TAU / 6) + Math.PI / 6;
      const sv = Math.cos(a) * R * 0.90;
      const sw = Math.sin(a) * R * 0.98 + bob;
      for (let dv = -1.8; dv <= 1.8; dv += 0.55) {
        for (let dw = -1.8; dw <= 1.8; dw += 0.55) {
          if (Math.abs(dv) + Math.abs(dw) > 2.2) continue;
          plotIso(thick * 0.5 + 1.0, (sv + dv) * 0.84, sw + dw, dw > 0.3 ? 6 : dv < 0 ? 5 : 3);
        }
      }
    }

    // Central sharp diamond flash spark as ripple launches
    if (u < 0.35 || u > 0.85) {
      const len = u < 0.35 ? Math.round((1 - u / 0.35) * 8) : Math.round(((u - 0.85) / 0.15) * 5);
      for (let k = -len; k <= len; k++) {
        plotIso(thick * 0.5 + 2.0, k * 0.7, bob, 6);
        plotIso(thick * 0.5 + 2.0, 0, bob + k, 6);
      }
    }

    // Floating mirror glint shards orbiting edge
    for (let i = 0; i < 4; i++) {
      const sp = (u + i * 0.25) % 1;
      const a = i * (TAU / 4) + 0.4;
      const sv = Math.cos(a) * (R * 0.96 + sp * 3);
      const sw = Math.sin(a) * (R * 0.92 + sp * 3) + bob;
      plotIso(thick * 0.5 + 0.5, sv * 0.84, sw, sp < 0.5 ? 6 : 4);
      plotIso(thick * 0.5 + 0.5, sv * 0.84, sw + 0.9, 5);
    }

    // 1px deep slate-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reflectmirror_iso;
},
function(){
const sealchains_iso = (() => {
  // 封印の光鎖　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff0c1c30, // 1: deep bronze outline (#301c0c)
    0xff12548a, // 2: dark antique gold (#8a5412)
    0xff208ece, // 3: rich gold chain shadow (#ce8e20)
    0xff3ec8f8, // 4: vivid golden link (#f8c83e)
    0xff86ecff, // 5: bright pale gold glint (#ffec86)
    0xfff0ffff, // 6: pure white seal flash (#fffff0)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function drawLink3D(mx, my, mz, dir, vertical) {
    const steps = 28;
    const rMaj = 3.2;
    const rMin = 2.0;
    const perp = [-dir[1], dir[0], 0];
    const pl = Math.max(0.001, Math.hypot(perp[0], perp[1]));
    perp[0] /= pl; perp[1] /= pl;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = mx + dir[0] * ca * rMaj + (vertical ? 0 : perp[0] * sa * rMin);
      const py = my + dir[1] * ca * rMaj + (vertical ? 0 : perp[1] * sa * rMin);
      const pz = mz + dir[2] * ca * rMaj + (vertical ? sa * rMin : 0);
      const cTop = (vertical ? sa > 0.35 : ca < 0.3) ? 6 : 5;
      const cSide = vertical ? (sa < -0.35 ? 2 : 4) : (sa > 0.25 ? 4 : 3);
      plotIso(px, py, pz + 0.65, cTop);
      plotIso(px, py, pz, cSide);
      plotIso(px + 0.55, py, pz - 0.45, 2);
    }
  }

  function drawChain3D(p0, p1, count, phaseOff) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const len = Math.max(1, Math.hypot(dx, dy, dz));
    const dir = [dx / len, dy / len, dz / len];
    for (let i = 0; i < count; i++) {
      const p = i / (count - 1);
      const x = p0[0] + dx * p;
      const y = p0[1] + dy * p;
      const z = p0[2] + dz * p;
      drawLink3D(x, y, z, dir, (i + phaseOff) % 2 === 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const clamp = u < 0.40
      ? Math.pow(Math.sin((u / 0.40) * Math.PI * 0.5), 1.4)
      : u < 0.62
        ? 1.0
        : 1.0 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5);
    const flash = u >= 0.36 && u <= 0.68 ? Math.sin(((u - 0.36) / 0.32) * Math.PI) : 0;
    grid.fill(0);
    zbuf.fill(-1e9);

    const span = 21.5 - clamp * 2.8;
    // Two crossed 3D isometric chains of interlocking golden links
    drawChain3D([-span, 0, span * 0.85], [span, 0, -span * 0.85], 11, 0);
    drawChain3D([0, -span, span * 0.85], [0, span, -span * 0.85], 11, 1);

    // Central raised 3D beveled diamond sealing crest
    const dr = 8.6 - clamp * 1.4 + flash * 1.2;
    for (let dz = -dr; dz <= dr; dz += 0.55) {
      const rem = dr - Math.abs(dz);
      for (let dx = -rem; dx <= rem; dx += 0.55) {
        const yMax = rem - Math.abs(dx);
        for (let dy = -yMax; dy <= yMax; dy += 0.55) {
          const d = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
          if (d < dr - 1.8 && d > dr - 3.2) continue; // subtle carved recess ring
          let c = dy > dx ? 4 : 2;
          if (dz > dr * 0.32) c = flash > 0.35 ? 6 : 5;
          else if (d < 3.6 + flash * 2.0) c = 6;
          else if (flash > 0.45 && dz > 0) c = 6;
          plotIso(dx, dy, dz, c);
        }
      }
    }

    // Crisp seal cross-flare bursting outward on lock flash
    if (flash > 0.05) {
      const fl = Math.round(7 + flash * 11);
      for (let k = -fl; k <= fl; k++) {
        const c = Math.abs(k) < fl * 0.42 ? 6 : 5;
        plotScreen(cx + k, cy, 40, c);
        plotScreen(cx, cy + k, 40, c);
      }
    }

    // 4 floating golden lock runes at cardinal iso points
    const rd = 16.0 + (1 - clamp) * 2.2;
    const pts = [[rd, 0, 0], [-rd, 0, 0], [0, rd, 0], [0, -rd, 0]];
    for (let i = 0; i < 4; i++) {
      const [rx, ry, rz] = pts[i];
      for (let dz = -1.3; dz <= 1.3; dz += 0.65) {
        plotIso(rx, ry, rz + dz, flash > 0.25 ? 6 : 5);
      }
      plotIso(rx + 1.0, ry, rz, 3);
      plotIso(rx - 1.0, ry, rz, 4);
    }

    // 1px deep bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sealchains_iso;
},
function(){
const teleportcircle_iso = (() => {
  // 転移のルーン陣　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff341c10, // 1: deep indigo-navy outline (#101c34)
    0xff94561c, // 2: deep rune blue (#1c5694)
    0xffe4a434, // 3: crisp arcane cyan (#34a4e4)
    0xfffcde76, // 4: bright teleport aqua (#76defc)
    0xfffff4c2, // 5: pale cyan shimmer (#c2f4ff)
    0xffffffff, // 6: pure white pulse (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 51.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function barIso(x0, y0, x1, y1, w, h, cTop, cMid, cLeft, cRight) {
    const dist = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const nx = -(y1 - y0) / dist, ny = (x1 - x0) / dist;
    const steps = Math.ceil(dist * 2.1);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const bx = x0 + (x1 - x0) * p;
      const by = y0 + (y1 - y0) * p;
      for (let s = -w; s <= w; s += 0.55) {
        const wx = bx + nx * s, wy = by + ny * s;
        plotIso(wx, wy, h, Math.abs(s) < w * 0.4 ? cMid : cTop);
        if (Math.abs(s) >= w - 0.55) {
          const isLeft = ny * s > nx * s;
          for (let kz = 0; kz < h; kz += 0.6) plotIso(wx, wy, kz, isLeft ? cLeft : cRight);
        }
      }
    }
  }

  function boxIso(wx, wy, wz, r, h, cTop, cLeft, cRight) {
    for (let dx = -r; dx <= r; dx += 0.55) {
      for (let dy = -r; dy <= r; dy += 0.55) plotIso(wx + dx, wy + dy, wz + h, cTop);
      for (let dz = 0; dz <= h; dz += 0.55) plotIso(wx + dx, wy + r, wz + dz, cLeft);
    }
    for (let dy = -r; dy <= r; dy += 0.55) {
      for (let dz = 0; dz <= h; dz += 0.55) plotIso(wx + r, wy + dy, wz + dz, cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 21.0;
    const oct = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase * 0.5;
      oct.push([Math.cos(a) * R, Math.sin(a) * R]);
    }

    // Extruded octagonal magic base + geometric octagon star chords
    for (let k = 0; k < 8; k++) {
      const p0 = oct[k], p1 = oct[(k + 1) % 8], p2 = oct[(k + 3) % 8];
      barIso(p0[0], p0[1], p1[0], p1[1], 1.5, 3.0, 4, pulse > 0.5 ? 6 : 5, 3, 2);
      barIso(p0[0], p0[1], p2[0], p2[1], 0.85, 2.2, 4, 5, 3, 2);
    }

    // Raised pulsing corner rune pillars on the 8 vertices
    for (let k = 0; k < 8; k++) {
      boxIso(oct[k][0], oct[k][1], 0.2, 1.35, 3.8 + (k % 2 ? 0.6 : 1.1) * pulse, 6, 4, 2);
    }

    // Inner pulsing core ring + central teleport node
    const ir = R * (0.40 + pulse * 0.10);
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      plotIso(Math.cos(a) * ir, Math.sin(a) * ir, 2.8, 6);
      plotIso(Math.cos(a) * ir, Math.sin(a) * ir, 1.8, 4);
    }
    boxIso(0, 0, 0.2, 2.5 + pulse * 0.8, 3.2, 6, 4, 2);

    // 3 spiraling 3D light ribbons ascending smoothly upward along Z axis
    for (let s = 0; s < 3; s++) {
      const baseOff = s * (TAU / 3);
      for (let j = 0; j < 64; j++) {
        const v = j / 64;
        const a = baseOff + phase * 2 + v * TAU * 0.92;
        const r = (1 - v * 0.45) * 13.5;
        const wx = Math.cos(a) * r;
        const wy = Math.sin(a) * r;
        const wz = 2.5 + v * 35.0;
        if (v > 0.84 && j % 2 === 0) continue;
        const c = v < 0.35 ? 6 : v < 0.72 ? 5 : 4;
        plotIso(wx, wy, wz, c);
        plotIso(wx, wy, wz + 0.9, c);
        plotIso(wx + 0.6, wy, wz, 3);
      }
    }

    // Vertical sharp rising teleport light needles
    const needles = [
      { a: 0.4, r: 9, h: 31, off: 0.05 },
      { a: 1.5, r: 6, h: 35, off: 0.32 },
      { a: 2.6, r: 10, h: 38, off: 0.62 },
      { a: 3.7, r: 7, h: 33, off: 0.18 },
      { a: 4.8, r: 11, h: 28, off: 0.50 },
      { a: 5.5, r: 14, h: 24, off: 0.78 },
      { a: 0.9, r: 13, h: 25, off: 0.88 },
    ];
    for (let i = 0; i < needles.length; i++) {
      const nd = needles[i];
      const np = (u * 2 + nd.off) % 1;
      const z0 = 2 + np * nd.h;
      const len = 5 + (i % 3) * 2;
      const wx = Math.cos(nd.a) * nd.r, wy = Math.sin(nd.a) * nd.r;
      for (let k = 0; k < len; k++) {
        plotIso(wx, wy, z0 + k * 0.9, k >= len - 2 ? 6 : k >= 2 ? 5 : 3);
      }
    }

    // 1px deep indigo-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teleportcircle_iso;
},
function(){
const lightningorb_iso = (() => {
  // 放電する雷球　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff301612, // 1: dark storm-navy outline (#121630)
    0xffa84822, // 2: deep electric blue (#2248a8)
    0xfff4984c, // 3: crisp azure spark (#4c98f4)
    0xffffdea4, // 4: pale blue plasma (#a4deff)
    0xff2ad0fc, // 5: vivid yellow bolt (#fcd02a)
    0xff8af4ff, // 6: bright lemon lightning (#fff48a)
    0xffffffff, // 7: white-hot core (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function boxIso(wx, wy, wz, r, cTop, cLeft, cRight) {
    for (let dx = -r; dx <= r; dx += 0.6) {
      for (let dy = -r; dy <= r; dy += 0.6) plotIso(wx + dx, wy + dy, wz + r, cTop);
      for (let dz = -r; dz <= r; dz += 0.6) plotIso(wx + dx, wy + r, wz + dz, cLeft);
    }
    for (let dy = -r; dy <= r; dy += 0.6) {
      for (let dz = -r; dz <= r; dz += 0.6) plotIso(wx + r, wy + dy, wz + dz, cRight);
    }
  }

  function bolt3D(pts, r, cTop, cLeft, cRight) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
      const steps = Math.ceil(len * 2.0);
      for (let j = 0; j <= steps; j++) {
        const p = j / steps;
        boxIso(
          a[0] + (b[0] - a[0]) * p,
          a[1] + (b[1] - a[1]) * p,
          a[2] + (b[2] - a[2]) * p,
          r, cTop, cLeft, cRight
        );
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const step = (t / 2) | 0;
    const pulse = 1.0 + 0.08 * Math.sin(phase * 3) + 0.06 * Math.cos(phase * 5);
    const R = 10.6 * pulse;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 6 crackling 3D branching lightning bolts snapping outward in spherical iso space
    const dirs = [
      [1, 0, 0.3], [-1, 0, 0.25], [0, 1, -0.15],
      [0, -1, 0.45], [0.65, -0.65, 0.72], [-0.65, 0.65, -0.68],
    ];
    for (let b = 0; b < dirs.length; b++) {
      const d = dirs[b];
      const dl = Math.hypot(d[0], d[1], d[2]);
      const ux = d[0] / dl, uy = d[1] / dl, uz = d[2] / dl;
      const reach = 15.8 + (b % 2 === 0 ? 4.2 : 2.8) + ((step + b) % 3) * 0.8;
      const pts = [];
      for (let s = 0; s <= 4; s++) {
        const p = s / 4;
        const dist = R * 0.7 + p * (reach - R * 0.5);
        const jit = s === 0 ? 0 : Math.sin(step * 3.1 + b * 2.7 + s * 2.2) * (3.2 + p * 2.0);
        pts.push([ux * dist - uy * jit, uy * dist + ux * jit, uz * dist + jit * 0.45]);
      }
      const isYellow = b % 2 === 0;
      bolt3D(pts, 1.0, 7, isYellow ? 5 : 4, isYellow ? 5 : 2);
      const mid = pts[2];
      bolt3D([mid, [mid[0] + uy * 5.2, mid[1] - ux * 5.2, mid[2] + 3.2]], 0.7, 7, isYellow ? 6 : 4, 2);
    }

    // Incandescent 3D high-voltage plasma sphere
    const ri = Math.ceil(R);
    for (let dz = -ri; dz <= ri; dz += 0.65) {
      const rr = Math.sqrt(Math.max(0, R * R - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.65) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.65) {
          const dist = Math.hypot(dx - 0.8, dy + 0.8, dz - 1.2) / R;
          let c = 3;
          if (dz > R * 0.45 && dist < 0.85) c = 7;
          else if (dz > R * 0.15 && dy > dx * 0.15) c = dist < 0.65 ? 7 : 6;
          else if (dy > dx) c = dist < 0.72 ? 4 : 3;
          else c = dist < 0.55 ? 3 : 2;
          plotIso(dx, dy, dz, c);
        }
      }
    }

    // 3 surface plasma arcs wrapping across the sphere
    for (let k = 0; k < 3; k++) {
      const a0 = step * 1.1 + k * (TAU / 3);
      const pts = [];
      for (let s = 0; s <= 5; s++) {
        const a = a0 + s * 0.52;
        const elev = (k - 1) * 0.45 + Math.sin(step * 2.2 + s * 1.8) * 0.35;
        const rad = R + 1.0;
        pts.push([Math.cos(a) * Math.cos(elev) * rad, Math.sin(a) * Math.cos(elev) * rad, Math.sin(elev) * rad]);
      }
      bolt3D(pts, 0.72, 7, k === 0 ? 5 : 4, 3);
    }

    // Popping 3D spark cubes orbiting perimeter
    for (let i = 0; i < 8; i++) {
      const sp = (u * 3 + i * 0.14) % 1;
      const a = i * (TAU / 8) + step * 0.35;
      const d = R + 2.5 + sp * 4.5;
      boxIso(Math.cos(a) * d, Math.sin(a) * d, Math.sin(a * 3 + step) * 7, 0.8, 7, i % 2 ? 6 : 4, 2);
    }

    // 1px dark storm-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lightningorb_iso;
},
function(){
const icecrystaltrap_iso = (() => {
  // 凍結の氷檻　12fps・48コマ（2:1アイソメ立体）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff3c2010, // 1: deep frost-navy outline (#10203c)
    0xff985620, // 2: deep shaded ice facet (#205698)
    0xffe09a3e, // 3: crisp azure mid facet (#3e9ae0)
    0xfffad47a, // 4: translucent cyan facet (#7ad4fa)
    0xfffff2c2, // 5: luminous icy edge (#c2f2ff)
    0xffffffff, // 6: pure white sparkle / tip (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 50.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function drawHexPillar(bx, by, h, r, leanX, leanY, spark) {
    const hi = Math.ceil(h * 1.4);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, hi);
      const z = v * h;
      const taper = v > 0.72 ? Math.max(0.05, (1 - v) / 0.28) : 0.88 + v * 0.14;
      const rr = r * taper;
      const px = bx + leanX * v;
      const py = by + leanY * v;
      for (let f = 0; f < 6; f++) {
        const a0 = (f / 6) * TAU;
        const a1 = ((f + 1) / 6) * TAU;
        const x0 = Math.cos(a0) * rr, y0 = Math.sin(a0) * rr;
        const x1 = Math.cos(a1) * rr, y1 = Math.sin(a1) * rr;
        const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
        const dotL = -mx * 0.48 + my * 0.56 + (v > 0.72 ? 0.55 : 0);
        let cFace = dotL > 0.55 ? (spark && v > 0.55 ? 6 : 5) : dotL > 0.05 ? 4 : dotL > -0.4 ? 3 : 2;
        for (let s = 0; s <= 10; s++) {
          const p = s / 10;
          const isEdge = s === 0 || s === 10;
          plotIso(px + x0 + (x1 - x0) * p, py + y0 + (y1 - y0) * p, z, isEdge && dotL > 0 ? 6 : isEdge ? 2 : cFace);
        }
      }
    }
    if (spark) {
      const tx = bx + leanX, ty = by + leanY, tz = h;
      const sx = Math.round(cx + (tx - ty));
      const sy = Math.round(cy + (tx + ty) * 0.5 - tz);
      const d = tx + ty + tz + 10;
      for (let k = -3; k <= 3; k++) {
        plotScreen(sx + k, sy, d, Math.abs(k) <= 1 ? 6 : 5);
        plotScreen(sx, sy + k, d, Math.abs(k) <= 1 ? 6 : 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.44) % 1;
    const rise = u < 0.28
      ? Math.sin((u / 0.28) * Math.PI * 0.5)
      : u < 0.72
        ? 1.0
        : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.36;
    const glintOn = u >= 0.28 && u <= 0.76;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 17.5;
    // Extruded 2:1 isometric frost ring base
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * TAU;
      for (let dr = -1.3; dr <= 1.3; dr += 0.55) {
        const wx = Math.cos(a) * (R + dr), wy = Math.sin(a) * (R + dr);
        plotIso(wx, wy, 2.0, Math.abs(dr) < 0.5 ? 6 : 4);
        if (Math.abs(dr) >= 0.9) plotIso(wx, wy, 0.8, Math.sin(a) > Math.cos(a) ? 3 : 2);
      }
    }

    // Ring of 7 tall 3D hexagonal ice pillars arranged in true 2:1 iso circle
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU - Math.PI * 0.5;
      const px = Math.cos(a) * R;
      const py = Math.sin(a) * R;
      const h = (k === 0 ? 38 : k % 2 ? 32 : 28);
      const stagger = Math.max(0.22, Math.min(1.0, rise * (1.12 - (k % 3) * 0.08)));
      const spark = glintOn && ((t + k * 5) % 14) < 5;
      drawHexPillar(px, py, h * stagger, k === 0 ? 4.4 : 3.9, Math.cos(a) * 2.5, Math.sin(a) * 2.5, spark);
    }

    // Rising cold frost mist motes around cage
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + u * TAU;
      const rr = 14 + (i % 2) * 5;
      plotIso(Math.cos(a) * rr, Math.sin(a) * rr, 6 + sp * 32, sp < 0.45 ? 6 : 5);
    }

    // 1px deep frost-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return icecrystaltrap_iso;
},
function(){
const frostbreath_iso = (() => {
  // 冷気の吹雪ブレス　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff402414, // 1: deep frost-navy outline (#142440)
    0xffa8662e, // 2: glacial blue shadow (#2e66a8)
    0xffe4a858, // 3: crisp azure wind band (#58a8e4)
    0xfffada98, // 4: pale icy blue (#98dafa)
    0xfffff0d0, // 5: misty white-blue (#d0f0ff)
    0xffffffff, // 6: pure snow white (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoPuff(wx, wy, wz, r, cTop, cLeft, cRight) {
    const st = 0.95;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, dz > r * 0.3 ? cTop : dy > dx ? cLeft : cRight);
        }
      }
    }
  }

  function snowOcta(wx, wy, wz, r) {
    for (let dz = -r; dz <= r; dz += 0.65) {
      plotIso(wx, wy, wz + dz, 6);
    }
    for (let d = -r; d <= r; d += 0.65) {
      plotIso(wx + d, wy - d, wz, Math.abs(d) < 0.8 ? 6 : 5);
      plotIso(wx + d * 0.7, wy + d * 0.7, wz, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 3D volumetric cone of roaring icy wind streams from left (-14, 14) fanning to right (+13, -13)
    const streams = [
      [-1.0, 0.2], [-0.45, 0.85], [0.0, 0.0], [0.45, -0.8], [1.0, -0.2]
    ];
    for (let k = 0; k < streams.length; k++) {
      const [sy, sz] = streams[k];
      for (let i = 0; i <= 26; i++) {
        const p = i / 26;
        const bx = -12 + p * 24;
        const by = 12 - p * 24;
        const spread = 1.6 + Math.pow(p, 0.85) * 12.2;
        const wave = Math.sin(p * 7.5 - phase * 2 + k * 1.1) * (1.2 + p * 2.0);
        const wx = bx + sy * spread * 0.52;
        const wy = by + sy * spread * 0.52;
        const wz = sz * spread * 0.78 + wave;
        const r = (1.9 + Math.pow(p, 0.8) * 3.0) * (p > 0.86 ? (1 - p) / 0.14 * 0.65 + 0.35 : 1.0);
        if (p > 0.88 && ((i + k) & 1) === 0) continue;
        const cTop = Math.abs(sy) < 0.5 && p < 0.78 ? 6 : 5;
        const cLeft = Math.abs(sy) > 0.7 ? 3 : 4;
        const cRight = 2;
        isoPuff(wx, wy, wz, r, cTop, cLeft, cRight);
      }
    }

    // Crisp rushing white wind ribbons along top plane
    for (let r = 0; r < 3; r++) {
      const rp = (u * 2 + r * 0.33) % 1;
      for (let j = 0; j < 10; j++) {
        const p = Math.min(0.95, 0.1 + rp * 0.55 + j * 0.025);
        const wx = -12 + p * 24 + (r - 1) * p * 5;
        const wy = 12 - p * 24 + (r - 1) * p * 5;
        const wz = 4 + (r - 1) * 3.5 + Math.sin(p * 8 - phase * 2) * 1.5;
        plotIso(wx, wy, wz, 6);
        plotIso(wx, wy, wz + 0.8, 6);
      }
    }

    // 3D spinning snowflake stars racing through blizzard
    for (let i = 0; i < 6; i++) {
      const fp = (u + i * 0.17) % 1;
      const sx = -11 + fp * 25 + (i % 2 ? 4 : -4) * fp;
      const sy = 11 - fp * 25 + (i % 2 ? 4 : -4) * fp;
      const sz = ((i % 3) - 1) * (4 + fp * 9) + Math.sin(fp * TAU + i) * 1.5;
      snowOcta(sx, sy, sz, i % 2 === 0 ? 2.2 : 1.5);
    }

    // Icy cold nozzle origin core on left
    isoPuff(-14, 14, 0, 3.0, 6, 5, 3);

    // 1px deep frost-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostbreath_iso;
},
function(){
const flamebreath_iso = (() => {
  // 紅蓮の火炎ブレス　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff100c2e, // 1: dark maroon outline (#2e0c10)
    0xff16127a, // 2: deep crimson edge (#7a1216)
    0xff1626c6, // 3: blazing red flame (#c62616)
    0xff1660f0, // 4: vivid dragon orange (#f06016)
    0xff22a8fe, // 5: bright amber (#fea822)
    0xff4adeff, // 6: intense golden flame (#ffde4a)
    0xffaef8ff, // 7: hot pale yellow (#fff8ae)
    0xffeeffff, // 8: white-hot throat nozzle (#ffffee)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 40.5;

  function plotIso(wx, wy, wz, c) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoPuff(wx, wy, wz, r, cTop, cLeft, cRight) {
    const st = 0.95;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, dz > r * 0.3 ? cTop : dy > dx ? cLeft : cRight);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Volumetric 3D dragon fire cone billowing from left nozzle (-13, 13) to right plumes (+14, -14)
    const streams = [
      [-1.0, 0.25], [-0.45, 0.85], [0.0, 0.0], [0.45, -0.8], [1.0, -0.2]
    ];
    for (let k = 0; k < streams.length; k++) {
      const [sy, sz] = streams[k];
      const absS = Math.abs(sy) + Math.abs(sz) * 0.35;
      for (let i = 0; i <= 26; i++) {
        const p = i / 26;
        const tipCut = 0.88 + 0.12 * Math.sin(phase * 3 + k * 2.1);
        if (p > tipCut) continue;
        const bx = -11.5 + p * 23.0;
        const by = 11.5 - p * 23.0;
        const spread = 1.6 + Math.pow(p, 0.82) * 11.0;
        const wave = Math.sin(p * 8.0 - phase * 2 + k * 1.4) * (1.2 + p * 2.2);
        const wx = bx + sy * spread * 0.48;
        const wy = by + sy * spread * 0.48;
        const wz = sz * spread * 0.72 + wave;
        const r = (2.0 + Math.pow(p, 0.72) * 3.5) * (1 - Math.pow(p / tipCut, 3.0) * 0.68);
        const cTop = p < 0.30 && absS < 0.6 ? 8 : p < 0.52 && absS < 0.8 ? 7 : p < 0.72 ? 6 : p < 0.86 ? 5 : 4;
        const cLeft = p < 0.35 ? 6 : p < 0.62 ? 5 : p < 0.8 ? 4 : 3;
        const cRight = p < 0.45 ? 3 : 2;
        isoPuff(wx, wy, wz, r, cTop, cLeft, cRight);
      }
    }

    // Incandescent white-hot dragon nozzle core
    isoPuff(-11.5, 11.5, 0, 3.8, 8, 7, 4);

    // Floating 3D fiery ember cubes scattered outside flame plume
    for (let i = 0; i < 8; i++) {
      const ep = (u * 2 + i * 0.13) % 1;
      const side = i % 2 ? 1 : -1;
      const ex = -4 + ep * 20;
      const ey = 4 - ep * 20 + side * (7 + ep * 6);
      const ez = side * (5 + ep * 7) + Math.sin(phase * 2 + i) * 2;
      isoPuff(ex, ey, ez, 1.0, ep < 0.35 ? 7 : 6, ep < 0.65 ? 5 : 4, 2);
    }

    // 1px dark maroon outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamebreath_iso;
}
]);
