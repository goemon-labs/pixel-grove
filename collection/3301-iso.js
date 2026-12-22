window.pixelBatch("3301-iso",[
function(){
const spinningslash_iso = (() => {
  // 回転斬りの軌跡　12fps・36コマ（2:1アイソメ立体）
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
    0xff341c12, // 1: deep navy outline (#121c34)
    0xff804a1c, // 2: deep cobalt shadow (#1c4a80)
    0xffcc862e, // 3: crisp azure mid (#2e86cc)
    0xfff6ce62, // 4: vivid cyan bevel (#62cef6)
    0xfffff4c2, // 5: icy silver-cyan top (#c2f4ff)
    0xfffff8ea, // 6: bright silver-white (#eaf8ff)
    0xffffffff, // 7: pure white core (#ffffff)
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

  function boxIso(wx, wy, wz, r, h, cTop, cLeft, cRight) {
    const x0 = wx - r, x1 = wx + r;
    const y0 = wy - r, y1 = wy + r;
    const z0 = wz, z1 = wz + h;
    // Top (+Z)
    for (let x = x0; x <= x1; x += 0.65) {
      for (let y = y0; y <= y1; y += 0.65) plotIso(x, y, z1, cTop);
    }
    // Front-left (+Y)
    for (let x = x0; x <= x1; x += 0.65) {
      for (let z = z0; z <= z1; z += 0.65) plotIso(x, y1, z, cLeft);
    }
    // Front-right (+X)
    for (let y = y0; y <= y1; y += 0.65) {
      for (let z = z0; z <= z1; z += 0.65) plotIso(x1, y, z, cRight);
    }
  }

  function octaIso(wx, wy, wz, r, cTop, cLeft, cRight) {
    const ri = Math.ceil(r * 1.4);
    for (let dz = -ri; dz <= ri; dz += 0.65) {
      const rem = r - Math.abs(dz) * 0.85;
      if (rem < 0) continue;
      for (let dx = -rem; dx <= rem; dx += 0.65) {
        const yMax = rem - Math.abs(dx);
        for (let dy = -yMax; dy <= yMax; dy += 0.65) {
          const c = dz > 0.25 ? cTop : dy > dx ? cLeft : cRight;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  function star3D(wx, wy, wz, len, cCore, cArm) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    const d = wx + wy + wz + 12;
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) <= len * 0.45 ? cCore : cArm;
      plotScreen(sx + k, sy, d, c);
      plotScreen(sx, sy + k, d, c);
    }
    const dl = Math.floor(len * 0.48);
    for (let k = -dl; k <= dl; k++) {
      plotScreen(sx + k, sy + k, d - 0.1, cArm);
      plotScreen(sx + k, sy - k, d - 0.1, cArm);
    }
    plotScreen(sx, sy, d + 1, cCore);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const headA = u * TAU - 0.55;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 16.5;

    // Inner secondary extruded wind ring in 2:1 iso space
    const innerSteps = 120;
    for (let i = 0; i <= innerSteps; i++) {
      const p = i / innerSteps;
      const a = headA - (1 - p) * TAU * 0.72;
      const rIn = R * (0.62 + 0.04 * Math.sin(p * 6));
      const wx = Math.cos(a) * rIn;
      const wy = Math.sin(a) * rIn;
      const wz = -2.2 + 1.4 * Math.sin(a + headA);
      const thick = 0.9 + 1.5 * Math.sin(p * Math.PI * 0.85);
      const h = 1.6 + 2.0 * Math.sin(p * Math.PI);
      const cTop = p > 0.65 ? 6 : p > 0.35 ? 4 : 3;
      const cL = p > 0.5 ? 4 : 3;
      const cR = 2;
      for (let rr = -thick; rr <= thick; rr += 0.7) {
        const px = wx + Math.cos(a) * rr;
        const py = wy + Math.sin(a) * rr;
        plotIso(px, py, wz + h, cTop);
        plotIso(px, py, wz + h * 0.45, Math.sin(a) >= 0 ? cL : cR);
        plotIso(px, py, wz, 2);
      }
    }

    // Main 3D extruded spinning slash ribbon on 2:1 isometric plane
    const steps = 240;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps; // 0 = thin tail, 1 = sharp leading edge
      const a = headA - (1 - p) * TAU * 0.93;
      const ca = Math.cos(a), sa = Math.sin(a);
      const env = p < 0.86
        ? Math.pow(p / 0.86, 0.85)
        : Math.sin(((1 - p) / 0.14) * Math.PI * 0.5);
      const radW = (0.6 + 3.4 * env);
      const h = 1.0 + 4.8 * env;
      // Subtle helix lift near blade head for extra 3D dynamism
      const baseZ = -2.6 + p * 3.4 + sa * 1.4;

      const radSteps = Math.max(1, Math.ceil(radW * 2.2));
      for (let j = -radSteps; j <= radSteps; j++) {
        const rn = j / radSteps; // -1 inner .. +1 outer
        const rr = R + rn * radW;
        const wx = ca * rr;
        const wy = sa * rr;
        // Top bevel face (+Z): sharpest white-silver at leading outer rim
        let cTop = 3;
        if (p > 0.60 && rn > 0.15) cTop = 7;
        else if (p > 0.42 && rn > -0.1) cTop = 6;
        else if (p > 0.25 && rn > -0.35) cTop = 5;
        else if (rn > 0.1) cTop = 4;
        const tiltZ = baseZ + h + (rn > 0.35 ? 0.6 : rn < -0.4 ? -0.4 : 0);
        plotIso(wx, wy, tiltZ, cTop);

        // Outer / inner vertical walls with crisp left-mid / right-dark shading
        if (j === radSteps || j === -radSteps) {
          const outDir = j > 0 ? 1 : -1;
          const nx = ca * outDir, ny = sa * outDir;
          const isLeft = ny > nx;
          const cSide = p > 0.55
            ? (isLeft ? 5 : 3)
            : (isLeft ? 4 : 2);
          const cBot = isLeft ? 3 : 2;
          const hSteps = Math.max(1, Math.ceil(h * 1.5));
          for (let k = 0; k < hSteps; k++) {
            const zf = k / hSteps;
            plotIso(wx, wy, baseZ + zf * h, zf > 0.45 ? cSide : cBot);
          }
        }
      }
      // Sharp white-silver outer leading glint lip
      if (p > 0.45) {
        const rx = ca * (R + radW + 1.1);
        const ry = sa * (R + radW + 1.1);
        plotIso(rx, ry, baseZ + h + 0.5, p > 0.68 ? 7 : 5);
      }
    }

    // Center floating iso wind-crystal markers tying spin plane
    for (let k = 0; k < 6; k++) {
      const a = headA + k * (TAU / 6);
      const wx = Math.cos(a) * 8.2;
      const wy = Math.sin(a) * 8.2;
      const wz = -1.2 + Math.sin(u * TAU * 2 + k) * 1.8;
      boxIso(wx, wy, wz, 1.0, 2.2, k % 2 === 0 ? 6 : 5, 4, 2);
    }

    // Speeding blade tip 3D flash star
    const hx = Math.cos(headA) * (R + 1.2);
    const hy = Math.sin(headA) * (R + 1.2);
    const hz = 3.2 + Math.sin(headA) * 1.4;
    const glen = 5 + Math.round(2 * (0.5 + 0.5 * Math.sin(u * TAU * 3)));
    star3D(hx, hy, hz, glen, 7, 5);

    // 3D octahedral icy spark shards flung off the ring
    const sparks = [
      { lag: 0.28, dr: 2.8, dz: 5.5, r: 1.7 },
      { lag: 0.58, dr: 3.1, dz: -2.8, r: 1.4 },
      { lag: 0.92, dr: 2.6, dz: 6.4, r: 1.6 },
      { lag: 1.32, dr: 3.0, dz: 2.0, r: 1.4 },
      { lag: 1.78, dr: 2.4, dz: 4.5, r: 1.3 },
      { lag: 2.25, dr: 2.2, dz: -1.2, r: 1.2 },
    ];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const pulse = (u * 3 + i * 0.18) % 1;
      const a = headA - sp.lag - pulse * 0.28;
      const rr = R + sp.dr + pulse * 1.8;
      const sz = sp.dz + pulse * 3.0;
      octaIso(Math.cos(a) * rr, Math.sin(a) * rr, sz, sp.r * (1 - pulse * 0.25), 7, 5, 3);
    }

    // 1px deep navy outline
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
return spinningslash_iso;
},
function(){
const upperslash_iso = (() => {
  // 斬り上げの弧　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff36160e, // 1: deep indigo outline (#0e1636)
    0xff8a3416, // 2: royal shadow blue (#16348a)
    0xffd66624, // 3: cobalt mid blue (#2466d6)
    0xfffaae52, // 4: vivid sky cyan (#52aef a)
    0xffffe2b0, // 5: pale azure glow (#b0e2ff)
    0xfffff6e8, // 6: frosty white (#e8f6ff)
    0xffffffff, // 7: pure white core (#ffffff)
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

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function arc3D(s) {
    // Rising 3D crescent sweeping from front-left-low to back-right-high in 2:1 iso
    const wx = -10 + s * 22 + Math.sin(s * Math.PI) * 14;
    const wy = 14 - s * 28 + Math.sin(s * Math.PI) * 5;
    const wz = -17 + s * 36 - Math.sin(s * Math.PI) * 4;
    return [wx, wy, wz];
  }

  function prismBlock(wx, wy, wz, rx, ry, rz, cTop, cLeft, cRight) {
    for (let dx = -rx; dx <= rx; dx += 0.65) {
      for (let dy = -ry; dy <= ry; dy += 0.65) plotIso(wx + dx, wy + dy, wz + rz, cTop);
      for (let dz = -rz; dz <= rz; dz += 0.65) plotIso(wx + dx, wy + ry, wz + dz, cLeft);
    }
    for (let dy = -ry; dy <= ry; dy += 0.65) {
      for (let dz = -rz; dz <= rz; dz += 0.65) plotIso(wx + rx, wy + dy, wz + dz, cRight);
    }
  }

  function flare3D(wx, wy, wz, len, c0, c1) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    const d = wx + wy + wz + 14;
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) <= len * 0.42 ? c0 : c1;
      plotScreen(sx + k, sy, d, c);
      plotScreen(sx, sy + k, d, c);
    }
    const dl = Math.floor(len * 0.52);
    for (let k = -dl; k <= dl; k++) {
      plotScreen(sx + k, sy + k, d - 0.1, c1);
      plotScreen(sx + k, sy - k, d - 0.1, c1);
    }
    plotScreen(sx, sy, d + 1, c0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.52) % 1;
    grid.fill(0);
    zbuf.fill(-1e9);

    const headS = Math.min(1.0, u / 0.50);
    const tailS = u < 0.25 ? 0 : Math.min(0.84, Math.pow((u - 0.25) / 0.75, 1.35) * 0.86);
    const widthScale = u < 0.55 ? 0.92 + 0.20 * (u / 0.55) : Math.max(0.40, 1.12 - (u - 0.55) * 1.6);

    const steps = 190;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const [bx, by, bz] = arc3D(s);

      // Faint trailing 3D ghost ribbon behind the blade
      if (s >= 0.03 && s <= 0.95) {
        const gw = 1.4 * Math.sin(s * Math.PI);
        if (gw > 0.35) {
          prismBlock(bx - 3.6, by - 1.5, bz + 2.4, gw * 0.7, gw * 0.7, gw * 0.85, 4, 3, 2);
        }
      }

      if (s < tailS || s > headS) continue;
      const span = Math.max(0.18, headS - tailS);
      const p = (s - tailS) / span;
      const env = Math.sin(Math.pow(p, 0.72) * Math.PI * 0.93);
      const w = (0.7 + 4.9 * env * widthScale) * (0.58 + 0.42 * Math.sin(s * Math.PI * 0.82 + 0.22));
      if (w < 0.4) continue;

      // Extruded 3D triangular-beveled blade cross section
      const stepsW = Math.max(1, Math.ceil(w * 2));
      for (let j = -stepsW; j <= stepsW; j++) {
        const rn = j / stepsW; // -1 back edge -> +1 razor outer edge
        const thick = (1 - Math.abs(rn) * 0.65) * (0.8 + w * 0.52);
        const wx = bx + rn * w * 1.15;
        const wy = by + rn * w * 0.42;
        const wz = bz;
        // Upper face lit white/sky, front-left bevel azure, lower-right shadow royal blue
        let cTop = 3;
        if (p > 0.46 && rn > 0.05) cTop = 7;
        else if (p > 0.28 && rn > -0.2) cTop = 6;
        else if (rn > 0.25) cTop = 5;
        else if (rn > -0.25) cTop = 4;

        plotIso(wx, wy, wz + thick, cTop);
        if (j === stepsW || j === -stepsW) {
          const cWall = j > 0 ? (p > 0.35 ? 5 : 4) : 2;
          for (let kz = -thick; kz <= thick; kz += 0.65) {
            plotIso(wx, wy, wz + kz, kz > 0 ? cWall : 2);
          }
        } else {
          plotIso(wx, wy + thick * 0.6, wz - thick * 0.4, 3);
          plotIso(wx + thick * 0.6, wy, wz - thick * 0.65, 2);
        }
      }
      // Razor edge core highlight line
      if (p > 0.22) {
        plotIso(bx + w * 1.25, by + w * 0.45, bz + 0.5, p > 0.52 ? 7 : 6);
      }
    }

    // Secondary crisp floating inner energy filament
    for (let i = 0; i <= 75; i++) {
      const s = 0.08 + (i / 75) * 0.84;
      if (s > headS || s < tailS * 0.8) continue;
      const [bx, by, bz] = arc3D(s);
      const p = (s - tailS * 0.8) / Math.max(0.2, headS - tailS * 0.8);
      const off = 4.2 + Math.sin(s * Math.PI) * 3.0;
      plotIso(bx - off, by - off * 0.3, bz + 2.8, p > 0.55 ? 7 : 5);
      plotIso(bx - off, by - off * 0.3, bz + 1.8, 3);
    }

    // Tip brilliant flash flare
    const [tx, ty, tz] = arc3D(headS);
    const tipBoost = u >= 0.42 && u <= 0.78 ? Math.sin(((u - 0.42) / 0.36) * Math.PI) : 0.25;
    flare3D(tx + 0.8, ty, tz + 1.0, Math.round(5 + tipBoost * 5.5), 7, tipBoost > 0.4 ? 5 : 4);

    // Rising 3D isometric spark cubes
    for (let i = 0; i < 7; i++) {
      const su = (u * 1.5 + i * 0.14) % 1;
      const s = 0.1 + (i / 7) * 0.8;
      const [bx, by, bz] = arc3D(s);
      const sz = bz + 3.0 + su * 8.5;
      const r = 1.05 - su * 0.35;
      prismBlock(bx - 5.2 + (i % 3) * 2.5, by + su * 2.0, sz, r, r, r, su < 0.4 ? 7 : 5, 4, 2);
    }

    // 1px deep indigo outline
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
return upperslash_iso;
},
function(){
const flameslash_iso = (() => {
  // 炎を纏う斬撃　12fps・36コマ（2:1アイソメ立体）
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
    0xff16127a, // 2: deep crimson shadow (#7a1216)
    0xff1824c4, // 3: blazing crimson (#c42418)
    0xff1856ee, // 4: vivid flame orange (#ee5618)
    0xff2298fc, // 5: bright amber (#fc9822)
    0xff44d6ff, // 6: golden core (#ffd644)
    0xffa4f6ff, // 7: hot pale yellow (#fff6a4)
    0xffeeffff, // 8: incandescent white-gold (#ffffee)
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

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoPuff(wx, wy, wz, r, cTop, cLeft, cRight) {
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 0.65) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.65) {
        const yMax = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -yMax; dy <= yMax; dy += 0.65) {
          const c = dz > r * 0.3 ? cTop : dy > dx ? cLeft : cRight;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  function arc3D(s) {
    // Sweeping blazing crescent top-left-high to bottom-right-low in 2:1 iso
    const wx = -9 + s * 22 + Math.sin(s * Math.PI) * 11;
    const wy = 16 - s * 32 - Math.sin(s * Math.PI) * 7;
    const wz = 17 - s * 34 + Math.sin(s * Math.PI) * 8;
    return [wx, wy, wz];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1;
    const phase = (t / N) * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Volumetric 3D billowing flame licks trailing upward-left off the blade
    for (let i = 0; i < 10; i++) {
      const s = 0.08 + i * 0.082;
      const [bx, by, bz] = arc3D(s);
      const flick = Math.sin(phase * 3 + i * 1.7);
      const arch = Math.sin(s * Math.PI);
      const len = 8.5 + arch * 14 + flick * 2.5;
      const steps = Math.ceil(len * 0.8);
      for (let j = 0; j <= steps; j++) {
        const v = j / Math.max(1, steps);
        const fx = bx - v * (len * 0.65) + Math.sin(v * 5.0 - phase * 3 + i) * 1.5 * v;
        const fy = by + v * (len * 0.30);
        const fz = bz + v * (len * 0.65);
        const r = Math.pow(1 - v, 0.72) * (3.0 + arch * 1.2);
        if (r < 0.45) continue;
        const cTop = v < 0.22 ? 6 : v < 0.48 ? 5 : v < 0.74 ? 4 : 3;
        const cLeft = v < 0.3 ? 5 : v < 0.6 ? 4 : 3;
        const cRight = v < 0.35 ? 3 : 2;
        isoPuff(fx, fy, fz, r, cTop, cLeft, cRight);
      }
    }

    // Thick extruded 3D razor flame-blade ribbon
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    const headS = Math.min(1.0, 0.78 + pulse * 0.22);
    const steps = 190;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s > headS) continue;
      const p = s / Math.max(0.2, headS);
      const [bx, by, bz] = arc3D(s);
      const env = Math.sin(Math.pow(p, 0.78) * Math.PI);
      const w = Math.pow(env, 0.9) * 5.2;
      if (w < 0.38) continue;

      const ws = Math.max(1, Math.ceil(w * 1.9));
      for (let j = -ws; j <= ws; j++) {
        const rn = j / ws;
        const th = (1 - Math.abs(rn) * 0.6) * (0.7 + w * 0.48);
        const wx = bx + rn * w * 0.95;
        const wy = by - rn * w * 0.55;
        const wz = bz + rn * w * 0.35;
        // Brightest golden-white ridge on top-front outer edge
        let cTop = 4;
        if (p > 0.34 && p < 0.92 && rn > 0.2) cTop = p > 0.5 ? 8 : 7;
        else if (p > 0.16 && rn > -0.1) cTop = 6;
        else if (rn > -0.45) cTop = 5;

        plotIso(wx, wy, wz + th, cTop);
        plotIso(wx, wy + th * 0.5, wz - th * 0.3, rn > 0 ? 5 : 4);
        plotIso(wx + th * 0.6, wy, wz - th * 0.65, rn > 0.1 ? 3 : 2);
      }
    }

    // Incandescent tip flash flare
    const [hx, hy, hz] = arc3D(headS);
    const sx = Math.round(cx + (hx - hy));
    const sy = Math.round(cy + (hx + hy) * 0.5 - hz);
    const hd = hx + hy + hz + 14;
    const fl = 4 + Math.round(pulse * 3);
    for (let k = -fl; k <= fl; k++) {
      plotScreen(sx + k, sy, hd, Math.abs(k) <= 1 ? 8 : 6);
      plotScreen(sx, sy + k, hd, Math.abs(k) <= 1 ? 8 : 6);
    }

    // Floating 3D ember cubes trailing off the blade
    for (let i = 0; i < 8; i++) {
      const ep = (u * 2 + i * 0.13) % 1;
      const s = 0.10 + i * 0.10;
      const [bx, by, bz] = arc3D(s);
      const ex = bx - (6 + ep * 9);
      const ey = by + (i % 2 ? 4 : -4) * ep;
      const ez = bz + 3.0 + ep * 7.0;
      const r = ep < 0.45 ? 1.15 : 0.85;
      isoPuff(ex, ey, ez, r, ep < 0.35 ? 7 : 6, ep < 0.6 ? 5 : 4, 2);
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
return flameslash_iso;
},
function(){
const frostslash_iso = (() => {
  // 氷結の斬撃　12fps・36コマ（2:1アイソメ立体）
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
    0xff381e10, // 1: deep frost-navy outline (#101e38)
    0xff945822, // 2: glacial deep blue (#225894)
    0xffde983e, // 3: icy sapphire mid (#3e98de)
    0xfffad47c, // 4: crisp ice cyan (#7cd4fa)
    0xfffff0c2, // 5: pale frost crystal (#c2f0ff)
    0xfffffae8, // 6: near-white ice rim (#e8faff)
    0xffffffff, // 7: pure white glint (#ffffff)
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

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function crystal3D(wx, wy, wz, len, wid, rot) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const steps = Math.ceil(len * 2);
    for (let i = -steps; i <= steps; i++) {
      const p = i / steps;
      const r = (1 - Math.abs(p)) * wid;
      const lx = p * len * cr;
      const ly = p * len * sr * 0.7;
      const lz = p * len * 0.75;
      for (let dz = -r; dz <= r; dz += 0.55) {
        const hm = r - Math.abs(dz);
        for (let da = -hm; da <= hm; da += 0.55) {
          const c = dz > 0.25 ? 7 : da < 0 ? 5 : 3;
          plotIso(wx + lx - da * sr, wy + ly + da * cr, wz + lz + dz, c);
        }
      }
    }
  }

  function arc3D(s) {
    // Sleek sweeping left-to-right glacial arc in 2:1 iso plane
    const wx = -15 + s * 30 - Math.sin(s * Math.PI) * 9;
    const wy = 15 - s * 30 - Math.sin(s * Math.PI) * 9;
    const wz = -4 + Math.sin(s * Math.PI) * 14 + s * 4;
    return [wx, wy, wz];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    const flash = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + flash * 0.20);
    const tailS = Math.max(0.0, (1 - flash) * 0.14);

    // Sweeping razor-clean 3D faceted ice crescent
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [bx, by, bz] = arc3D(s);
      const arch = Math.sin(Math.pow(p, 0.8) * Math.PI);
      const w = Math.pow(arch, 0.9) * (5.2 + flash * 1.2);
      if (w < 0.36) continue;

      const ws = Math.max(1, Math.ceil(w * 2));
      for (let j = -ws; j <= ws; j++) {
        const rn = j / ws;
        const th = (1 - Math.abs(rn) * 0.72) * (0.8 + w * 0.56);
        const wx = bx + rn * w * 0.75;
        const wy = by + rn * w * 0.75;
        // Faceted ice bevel: crisp bright ridge down center-outer top, cool left bevel, deep right underside
        let cTop = 3;
        if (rn > 0.22 && p > 0.12 && p < 0.95) cTop = 7;
        else if (rn > -0.1) cTop = 6;
        else if (rn > -0.45) cTop = 5;
        else cTop = 4;

        plotIso(wx, wy, bz + th, cTop);
        if (j === ws || j === -ws) {
          for (let kz = -th * 0.75; kz <= th; kz += 0.65) {
            plotIso(wx, wy, bz + kz, j > 0 ? (kz > 0 ? 5 : 4) : 2);
          }
        } else {
          plotIso(wx, wy + th * 0.45, bz - th * 0.45, 3);
          plotIso(wx + th * 0.5, wy, bz - th * 0.65, 2);
        }
      }
    }

    // Crisp trailing cold mist ribbons along lower front plane
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i <= 55; i++) {
        const s = 0.08 + (i / 55) * 0.74;
        const [bx, by, bz] = arc3D(s);
        const off = 5.0 + k * 4.0 + Math.sin(s * 9 - phase * 2) * 1.1;
        plotIso(bx + off * 0.4, by + off * 0.4, bz - 5.2 - k * 2.4, k === 0 ? 5 : 4);
        plotIso(bx + off * 0.4, by + off * 0.4, bz - 6.0 - k * 2.4, 3);
      }
    }

    // Leading tip cross glint star
    const [tx, ty, tz] = arc3D(headS);
    const tsx = Math.round(cx + (tx - ty));
    const tsy = Math.round(cy + (tx + ty) * 0.5 - tz);
    const td = tx + ty + tz + 14;
    const gl = 5 + Math.round(flash * 3);
    for (let k = -gl; k <= gl; k++) {
      plotScreen(tsx + k, tsy, td, Math.abs(k) < gl * 0.4 ? 7 : 5);
      plotScreen(tsx, tsy + k, td, Math.abs(k) < gl * 0.4 ? 7 : 5);
    }

    // True 3D sharp diamond ice shards crackling off the arc
    const shards = [
      { s: 0.22, ox: -3, oy: -4, oz: 12, l: 4.0, w: 1.9, a: -0.9 },
      { s: 0.38, ox: 4, oy: 6, oz: -10, l: 3.4, w: 1.6, a: 0.6 },
      { s: 0.52, ox: -2, oy: -5, oz: 13, l: 4.2, w: 2.0, a: -0.4 },
      { s: 0.68, ox: 6, oy: 4, oz: -9, l: 3.5, w: 1.7, a: 0.9 },
      { s: 0.80, ox: 3, oy: -6, oz: 9, l: 3.2, w: 1.5, a: -0.7 },
    ];
    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const sp = (u * 2 + i * 0.20) % 1;
      const [bx, by, bz] = arc3D(sh.s);
      crystal3D(
        bx + sh.ox * (0.45 + sp * 0.55),
        by + sh.oy * (0.45 + sp * 0.55),
        bz + sh.oz * (0.45 + sp * 0.55),
        sh.l * (1 - sp * 0.28),
        sh.w,
        sh.a + sp * 0.8
      );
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
return frostslash_iso;
},
function(){
const thunderslash_iso = (() => {
  // 雷光の疾風斬撃　12fps・36コマ（2:1アイソメ立体）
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
    0xff101620, // 1: dark bronze-black outline (#201610)
    0xff104c8a, // 2: deep amber edge (#8a4c10)
    0xff1698e0, // 3: rich electric gold (#e09816)
    0xff2ad4fc, // 4: vivid electric yellow (#fcd42a)
    0xff86f6ff, // 5: bright lemon bolt (#fff686)
    0xffffe2b0, // 6: electric cyan-white spark (#b0e2ff)
    0xffffffff, // 7: blazing pure white (#ffffff)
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

  function boxIso(wx, wy, wz, r, cTop, cLeft, cRight) {
    for (let dx = -r; dx <= r; dx += 0.65) {
      for (let dy = -r; dy <= r; dy += 0.65) plotIso(wx + dx, wy + dy, wz + r, cTop);
      for (let dz = -r; dz <= r; dz += 0.65) plotIso(wx + dx, wy + r, wz + dz, cLeft);
    }
    for (let dy = -r; dy <= r; dy += 0.65) {
      for (let dz = -r; dz <= r; dz += 0.65) plotIso(wx + r, wy + dy, wz + dz, cRight);
    }
  }

  function bolt3D(pts, r, cTop, cLeft, cRight) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
      const steps = Math.ceil(len * 2.2);
      for (let j = 0; j <= steps; j++) {
        const p = j / steps;
        const x = a[0] + (b[0] - a[0]) * p;
        const y = a[1] + (b[1] - a[1]) * p;
        const z = a[2] + (b[2] - a[2]) * p;
        boxIso(x, y, z, r, cTop, cLeft, cRight);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const step = (t / 3) | 0;
    const pulse = Math.cos(u * TAU) * 0.5 + 0.5;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Underlying 3D diagonal razor wind-slash bar
    const sSteps = 120;
    for (let i = 0; i <= sSteps; i++) {
      const s = i / sSteps;
      const wx = 12 - s * 24;
      const wy = -12 + s * 24;
      const wz = 22 - s * 44;
      const w = Math.sin(s * Math.PI) * (2.2 + pulse * 0.6);
      boxIso(wx, wy, wz, Math.max(0.55, w), 7, 4, 2);
    }

    // Main jagged 3D lightning ribbon (top white-lemon, left electric gold, right amber shadow)
    const mainPts = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const bx = 13 - s * 26;
      const by = -13 + s * 26;
      const bz = 24 - s * 48;
      const edge = i === 0 || i === 8 ? 0 : 1;
      const jit = (i % 2 === 0 ? 1 : -1) * (5.2 + Math.sin(step * 2.5 + i) * 2.4) * edge;
      mainPts.push([bx + jit * 0.8, by + jit * 0.4, bz + jit * 0.35]);
    }
    bolt3D(mainPts, 1.85 + pulse * 0.35, 7, 5, 3);

    // Secondary crisscrossing electric cyan-white bolt echo
    const subPts = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const bx = 13 - s * 26;
      const by = -13 + s * 26;
      const bz = 24 - s * 48;
      const edge = i === 0 || i === 8 ? 0 : 1;
      const jit = (i % 2 === 0 ? -1 : 1) * (4.4 + Math.cos(step * 3.1 + i * 1.4) * 2.0) * edge;
      subPts.push([bx + jit * 0.5, by + jit * 0.9, bz - jit * 0.3]);
    }
    bolt3D(subPts, 1.05, 7, 6, 3);

    // Sharp electric side forks snapping outward in 3D
    for (let k = 1; k <= 6; k += 2) {
      const p = mainPts[k];
      const dir = k % 4 === 1 ? -1 : 1;
      const m = [p[0] + dir * 6.5, p[1] - dir * 5.0, p[2] + Math.sin(step * 3 + k) * 4];
      const e = [m[0] + dir * 5.5, m[1] - dir * 3.5, m[2] + dir * 3.0];
      bolt3D([p, m, e], 0.9, 7, 4, 2);
    }

    // Center blazing cross flare
    const d0 = 14;
    const fl = 6 + Math.round(pulse * 5);
    for (let k = -fl; k <= fl; k++) {
      plotScreen(cx + k, cy, d0, Math.abs(k) <= 2 ? 7 : 5);
      plotScreen(cx, cy + k, d0, Math.abs(k) <= 2 ? 7 : 5);
    }

    // Orbiting 3D electric spark cubes
    for (let i = 0; i < 8; i++) {
      const sp = (u * 3 + i * 0.16) % 1;
      const a = i * (TAU / 8) + step * 0.4;
      const d = 12 + sp * 10;
      boxIso(Math.cos(a) * d, Math.sin(a) * d, Math.sin(a * 2 + step) * 8, 0.9, 7, i % 2 ? 6 : 5, 3);
    }

    // 1px dark bronze-black outline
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
return thunderslash_iso;
},
function(){
const darkslash_iso = (() => {
  // 漆黒の闇斬撃　12fps・36コマ（2:1アイソメ立体）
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
    0xff16080e, // 1: obsidian outline (#0e0816)
    0xff2e101c, // 2: abyss black-violet core (#1c102e)
    0xff5e1a3c, // 3: dark plum mid (#3c1a5e)
    0xffa22e70, // 4: vivid shadow violet (#702ea2)
    0xff341698, // 5: deep crimson shadow (#981634)
    0xff4826e0, // 6: bright crimson edge (#e02648)
    0xff9a86ff, // 7: razor pale-rose glint (#ff869a)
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

  function plotScreen(x, y, d, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const idx = iy * S + ix;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function puffIso(wx, wy, wz, r, cTop, cLeft, cRight) {
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 0.65) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.65) {
        const yMax = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -yMax; dy <= yMax; dy += 0.65) {
          const c = dz > r * 0.25 ? cTop : dy > dx ? cLeft : cRight;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  function arc3D(s) {
    const wx = -12.6 + s * 25.2 - Math.sin(s * Math.PI) * 6.8;
    const wy = 12.6 - s * 25.2 - Math.sin(s * Math.PI) * 6.8;
    const wz = -3 + Math.sin(s * Math.PI) * 12 + s * 6;
    return [wx, wy, wz];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Trailing 3D billowing dark purple smoke spheres peeling downward-back
    const puffs = [
      { s: 0.14, oy: 6, oz: -8, r: 3.1 },
      { s: 0.27, oy: 9, oz: -12, r: 3.8 },
      { s: 0.40, oy: 7, oz: -10, r: 3.5 },
      { s: 0.52, oy: 10, oz: -14, r: 4.1 },
      { s: 0.66, oy: 8, oz: -11, r: 3.6 },
      { s: 0.80, oy: 7, oz: -9, r: 3.1 },
    ];
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const sp = (u + i * 0.16) % 1;
      const [bx, by, bz] = arc3D(pf.s);
      const px = bx + sp * 2.5 + Math.sin(phase + i * 1.3) * 1.2;
      const py = by + pf.oy + sp * 4.5;
      const pz = bz + pf.oz - sp * 3.0;
      const r = pf.r * (0.65 + 0.4 * Math.sin(sp * Math.PI));
      puffIso(px, py, pz, r, 4, 3, 2);
    }

    // Thick extruded 3D abyssal slash ribbon with glowing crimson outer razor edge
    const pulse = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + pulse * 0.20);
    const tailS = Math.max(0.0, (1 - pulse) * 0.12);
    const steps = 200;

    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [bx, by, bz] = arc3D(s);
      const w = (0.8 + 5.8 * Math.pow(Math.sin(p * Math.PI), 0.72)) * (0.85 + 0.18 * pulse);
      const ws = Math.max(1, Math.ceil(w * 2));

      for (let j = -ws; j <= ws; j++) {
        const rn = j / ws;
        const th = (1 - Math.abs(rn) * 0.65) * (0.9 + w * 0.52);
        const wx = bx + rn * w * 0.82;
        const wy = by + rn * w * 0.78;
        // Bright crimson bevel along leading outer rim, dark obsidian-violet interior
        const isEdge = rn > 0.66;
        const isRim = rn > 0.44;
        const cTop = isEdge ? (p > 0.4 && pulse > 0.25 ? 7 : 6) : isRim ? 5 : (rn < -0.35 ? 4 : 3);
        const cLeft = isEdge ? 6 : isRim ? 5 : 3;
        const cRight = isEdge ? 5 : 2;

        plotIso(wx, wy, bz + th, cTop);
        if (j === ws || j === -ws) {
          for (let kz = -th * 0.8; kz <= th; kz += 0.65) {
            plotIso(wx, wy, bz + kz, j > 0 ? cLeft : 2);
          }
        } else {
          plotIso(wx, wy + th * 0.5, wzOff(bz, -th * 0.4), isEdge ? 5 : 3);
          plotIso(wx + th * 0.5, wy, wzOff(bz, -th * 0.65), cRight);
        }
      }
    }

    // Razor tip crimson gleam star
    const [tx, ty, tz] = arc3D(headS);
    const sx = Math.round(cx + (tx - ty));
    const sy = Math.round(cy + (tx + ty) * 0.5 - tz);
    const td = tx + ty + tz + 14;
    const gl = 4 + Math.round(pulse * 3);
    for (let k = -gl; k <= gl; k++) {
      plotScreen(sx + k, sy, td, Math.abs(k) <= 1 ? 7 : 6);
      plotScreen(sx, sy + k, td, Math.abs(k) <= 1 ? 7 : 6);
    }

    // Floating 3D crimson-violet embers rising above the dark slash
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.19) % 1;
      const s = 0.16 + i * 0.13;
      const [bx, by, bz] = arc3D(s);
      puffIso(bx - sp * 2, by - sp * 2, bz + 8 + sp * 7, 1.0, sp < 0.45 ? 7 : 6, 4, 2);
    }

    // 1px deep obsidian outline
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

  function wzOff(bz, dz) {
    return bz + dz;
  }
})();
return darkslash_iso;
},
function(){
const hammercrush_iso = (() => {
  // 重撃の粉砕衝撃　12fps・36コマ（2:1アイソメ立体）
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
    0xff181822, // 1: dark stone outline (#221818)
    0xff4e525c, // 2: stone shadow (#5c524e)
    0xff767e8a, // 3: stone mid (#8a7e76)
    0xffa8b6c2, // 4: lit stone chip top (#c2b6a8)
    0xff1a7ce0, // 5: impact orange-gold (#e07c1a)
    0xff44ceff, // 6: bright shockwave gold (#ffce44)
    0xffa2f4ff, // 7: pale flash yellow (#fff4a2)
    0xffffffff, // 8: pure white core (#ffffff)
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

  function isoSphere(wx, wy, wz, r, cTop, cMid, cLeft, cRight) {
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 0.65) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.65) {
        const yMax = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -yMax; dy <= yMax; dy += 0.65) {
          const dist = Math.hypot(dx, dy, dz) / Math.max(0.1, r);
          let c = cRight;
          if (dz > r * 0.35 && dist > 0.4) c = cTop;
          else if (dy > dx) c = cLeft;
          else if (dist < 0.55) c = cMid;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  function isoRock(wx, wy, wz, r, yaw) {
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    for (let dz = -r; dz <= r; dz += 0.6) {
      for (let dx = -r; dx <= r; dx += 0.6) {
        for (let dy = -r; dy <= r; dy += 0.6) {
          if (Math.abs(dx) + Math.abs(dy) * 0.85 + Math.abs(dz) * 0.7 > r * 1.9) continue;
          const rx = dx * cyw - dy * syw;
          const ry = dx * syw + dy * cyw;
          const isTop = dz > r * 0.42;
          const c = isTop ? 4 : ry > rx ? 3 : 2;
          plotIso(wx + rx, wy + ry, wz + dz, c);
        }
      }
    }
  }

  function spike3D(ang, elev, r0, r1, wBase, cTop, cSide, cDark) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ce = Math.cos(elev), se = Math.sin(elev);
    const dx = ca * ce, dy = sa * ce, dz = se;
    const len = r1 - r0;
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const rr = r0 + len * p;
      const hw = wBase * (1 - p * 0.9);
      const bx = dx * rr, by = dy * rr, bz = dz * rr;
      for (let a = -hw; a <= hw; a += 0.6) {
        for (let b = -hw; b <= hw; b += 0.6) {
          if (Math.abs(a) + Math.abs(b) > hw * 1.35) continue;
          const c = b > hw * 0.15 ? cTop : a < 0 ? cSide : cDark;
          plotIso(bx - sa * a, by + ca * a, bz + b, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = u < 0.45
      ? Math.sin((u / 0.45) * Math.PI * 0.5)
      : 1 - Math.pow((u - 0.45) / 0.55, 1.2) * 0.62;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 2:1 isometric extruded ground shockwave ring
    const ringR = 12 + pulse * 10.5;
    const segs = 160;
    for (let i = 0; i < segs; i++) {
      if (((i / 14) | 0) % 2 === 1 && pulse > 0.65 && (i % 14) < 3) continue;
      const a = (i / segs) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const rw = 1.6 + (1 - pulse * 0.5) * 1.3;
      const rh = 2.6 + (1 - pulse * 0.4) * 1.8;
      for (let dr = -rw; dr <= rw; dr += 0.7) {
        const px = ca * (ringR + dr);
        const py = sa * (ringR + dr);
        plotIso(px, py, rh - 5, dr > 0 ? 7 : 6);
        if (Math.abs(dr) >= rw - 0.7) {
          const isLeft = sa > ca;
          for (let kz = -5; kz <= rh - 5; kz += 0.7) {
            plotIso(px, py, kz, isLeft ? 6 : 5);
          }
        }
      }
    }

    // 10 radial 3D pyramid impact spikes bursting in 3D isometric space
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + 0.15;
      const long = k % 2 === 0;
      const elev = (k % 3 === 0 ? 0.56 : k % 3 === 1 ? 0.12 : 0.32);
      const r1 = (long ? 21.5 : 16.5) + pulse * (long ? 5.0 : 3.8);
      spike3D(a, elev, 2.5 + pulse * 1.5, r1, long ? 3.2 : 2.3, 8, 7, 5);
    }

    // Central blinding white-gold 3D impact sphere
    const cr = 5.4 + (1 - pulse * 0.35) * 3.4;
    isoSphere(0, 0, 2.8, cr, 8, 8, 7, 5);
    isoSphere(-0.6, 0.6, 3.5, cr * 0.62, 8, 8, 8, 6);

    // 7 spinning true 3D isometric rock cubes flying outward and recoiling back
    const chips = [
      { a: -2.4, el: 0.55, d0: 13, d1: 20, r: 2.3 },
      { a: -0.9, el: 0.45, d0: 14, d1: 21, r: 2.1 },
      { a: -0.15, el: 0.12, d0: 13, d1: 20, r: 2.0 },
      { a: 0.72, el: 0.35, d0: 14, d1: 21, r: 2.4 },
      { a: 1.65, el: 0.18, d0: 13, d1: 19, r: 2.2 },
      { a: 2.52, el: 0.42, d0: 14, d1: 20, r: 2.2 },
      { a: -1.62, el: 0.72, d0: 13, d1: 20, r: 2.0 },
    ];
    for (let i = 0; i < chips.length; i++) {
      const ch = chips[i];
      const dist = ch.d0 + (ch.d1 - ch.d0) * (0.2 + 0.8 * pulse);
      const wx = Math.cos(ch.a) * Math.cos(ch.el) * dist;
      const wy = Math.sin(ch.a) * Math.cos(ch.el) * dist;
      const wz = Math.sin(ch.el) * dist + 2.0;
      isoRock(wx, wy, wz, ch.r, ch.a + u * TAU * (i % 2 ? 1 : -1));
    }

    // 1px dark earth-black outline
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
return hammercrush_iso;
},
function(){
const counterburst_iso = (() => {
  // 反撃の衝撃波　12fps・36コマ（2:1アイソメ立体）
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
    0xff341a10, // 1: deep steel-navy outline (#101a34)
    0xff924a20, // 2: cobalt shadow (#204a92)
    0xffe08a3e, // 3: crisp azure mid (#3e8ae0)
    0xfff8c67a, // 4: bright blue-silver (#7ac6f8)
    0xffffeac4, // 5: pale steel-ice (#c4eaff)
    0xfffff6e8, // 6: frosty silver highlight (#e8f6ff)
    0xffffffff, // 7: pure white spark core (#ffffff)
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

  function octaIso(wx, wy, wz, r, cTop, cLeft, cRight) {
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 0.6) {
      const rem = r - Math.abs(dz);
      if (rem < 0) continue;
      for (let dx = -rem; dx <= rem; dx += 0.6) {
        const yMax = rem - Math.abs(dx);
        for (let dy = -yMax; dy <= yMax; dy += 0.6) {
          const c = dz > 0.25 ? cTop : dy > dx ? cLeft : cRight;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  function diamondBeam(x0, y0, z0, x1, y1, z1, r, cTop, cLeft, cRight) {
    const dist = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(dist * 2.1);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const wx = x0 + (x1 - x0) * p;
      const wy = y0 + (y1 - y0) * p;
      const wz = z0 + (z1 - z0) * p;
      for (let dx = -r; dx <= r; dx += 0.65) {
        for (let dy = -r; dy <= r; dy += 0.65) plotIso(wx + dx, wy + dy, wz + r, cTop);
        for (let dz = -r; dz <= r; dz += 0.65) plotIso(wx + dx, wy + r, wz + dz, cLeft);
      }
      for (let dy = -r; dy <= r; dy += 0.65) {
        for (let dz = -r; dz <= r; dz += 0.65) plotIso(wx + r, wy + dy, wz + dz, cRight);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const exp = u < 0.62 ? Math.sin((u / 0.62) * Math.PI * 0.5) : 1 - ((u - 0.62) / 0.38) * 0.38;
    const flash = Math.pow(Math.cos(u * TAU) * 0.5 + 0.5, 1.5);
    grid.fill(0);
    zbuf.fill(-1e9);

    // Outer 3D upright isometric diamond shockwave frame (octahedral contour!)
    const R = 14.0 + exp * 6.5;
    const outer = [
      [0, 0, R * 1.15],
      [R * 0.85, -R * 0.25, 0],
      [0, 0, -R * 1.15],
      [-R * 0.85, R * 0.25, 0],
    ];
    for (let k = 0; k < 4; k++) {
      const a = outer[k], b = outer[(k + 1) % 4];
      diamondBeam(a[0], a[1], a[2], b[0], b[1], b[2], 1.25 + (1 - exp * 0.4) * 0.55, exp > 0.38 ? 7 : 6, 4, 2);
    }

    // Horizontal orthogonal 2:1 isometric shock diamond bisecting the blast!
    const RH = 11.5 + ((exp + 0.42) % 1) * 7.5;
    const horiz = [
      [RH, 0, 0],
      [0, RH, 0],
      [-RH, 0, 0],
      [0, -RH, 0],
    ];
    for (let k = 0; k < 4; k++) {
      const a = horiz[k], b = horiz[(k + 1) % 4];
      diamondBeam(a[0], a[1], a[2], b[0], b[1], b[2], 0.95, 6, 4, 2);
    }

    // 6 sharp 3D cardinal counter spikes stabbing along +X/-X/+Y/-Y/+Z/-Z
    const sLen = 19 + exp * 6.5;
    const axes = [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1.15], [0, 0, -1.15]
    ];
    for (let a = 0; a < 6; a++) {
      const dir = axes[a];
      const steps = Math.ceil(sLen * 1.8);
      for (let i = 2; i <= steps; i++) {
        const p = i / steps;
        const r = Math.max(0.45, (1 - p) * 2.2);
        const cTop = p < 0.45 ? 7 : p < 0.72 ? 5 : 4;
        const cSide = p < 0.55 ? 4 : 3;
        plotIso(dir[0] * sLen * p, dir[1] * sLen * p, dir[2] * sLen * p + r * 0.7, cTop);
        plotIso(dir[0] * sLen * p, dir[1] * sLen * p + r * 0.7, dir[2] * sLen * p, cSide);
        plotIso(dir[0] * sLen * p + r * 0.7, dir[1] * sLen * p, dir[2] * sLen * p - r * 0.4, 2);
      }
    }

    // Blazing blue-white octahedral core
    octaIso(0, 0, 0, 6.2 + flash * 3.0, 7, 5, 3);
    octaIso(0, 0, 0.5, 3.8 + flash * 1.8, 7, 7, 5);

    // Corner 3D spark diamonds popping off vertices
    for (let i = 0; i < 4; i++) {
      const sp = (u * 2 + i * 0.25) % 1;
      const d = 17 + sp * 8;
      const p = outer[i];
      const len = Math.hypot(p[0], p[1], p[2]);
      octaIso((p[0] / len) * d, (p[1] / len) * d, (p[2] / len) * d, 1.8 - sp * 0.4, 7, 5, 3);
    }

    // 1px deep steel-navy outline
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
return counterburst_iso;
},
function(){
const healcircle_iso = (() => {
  // 治癒の魔法陣　12fps・48コマ（2:1アイソメ立体）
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
    0xff202a0e, // 1: deep forest outline (#0e2a20)
    0xff426018, // 2: deep emerald wall (#186042)
    0xff66a42a, // 3: crisp jade green (#2aa466)
    0xff80e058, // 4: vivid heal green (#58e080)
    0xff98f8ac, // 5: soft lime glow (#acf898)
    0xffc6ffe2, // 6: pale yellow-green top (#e2ffc6)
    0xfff4ffff, // 7: pure healing white (#fffff4)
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
    const segs = 220;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tSteps = Math.max(1, Math.ceil(thick * 2));
      for (let j = -tSteps; j <= tSteps; j++) {
        const rr = R + (j / tSteps) * thick;
        const wx = ca * rr, wy = sa * rr;
        plotIso(wx, wy, h, Math.abs(j) < tSteps * 0.48 ? cTopHi : cTop);
        if (j === tSteps || j === -tSteps) {
          const out = j > 0 ? 1 : -1;
          const isLeft = sa * out > ca * out;
          for (let kz = 0; kz < h; kz += 0.65) {
            plotIso(wx, wy, kz, isLeft ? cLeft : cRight);
          }
        }
      }
    }
  }

  function boxIso(wx, wy, wz, r, h, cTop, cLeft, cRight) {
    for (let dx = -r; dx <= r; dx += 0.6) {
      for (let dy = -r; dy <= r; dy += 0.6) plotIso(wx + dx, wy + dy, wz + h, cTop);
      for (let dz = 0; dz <= h; dz += 0.6) plotIso(wx + dx, wy + r, wz + dz, cLeft);
    }
    for (let dy = -r; dy <= r; dy += 0.6) {
      for (let dz = 0; dz <= h; dz += 0.6) plotIso(wx + r, wy + dy, wz + dz, cRight);
    }
  }

  function starMote(wx, wy, wz, big, bright) {
    const c = bright ? 7 : 6;
    plotIso(wx, wy, wz, c);
    if (big) {
      plotIso(wx, wy, wz + 1.2, c);
      plotIso(wx, wy, wz - 1.2, 5);
      plotIso(wx + 1.1, wy - 1.1, wz, 5);
      plotIso(wx - 1.1, wy + 1.1, wz, 5);
    } else {
      plotIso(wx, wy, wz - 1.0, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    grid.fill(0);
    zbuf.fill(-1e9);

    // Outer extruded 2:1 isometric emerald healing ring
    extrudedRing(22.2, 2.0, 3.2, 4, pulse > 0.5 ? 7 : 6, 3, 2);

    // 12 rotating raised rune blocks between outer and inner rings
    for (let k = 0; k < 12; k++) {
      const a = phase + (k / 12) * TAU;
      const wx = Math.cos(a) * 18.6;
      const wy = Math.sin(a) * 18.6;
      boxIso(wx, wy, 0.2, 1.1, 2.8, k % 2 === 0 ? 7 : 6, 4, 2);
    }

    // Counter-rotating inner extruded ring
    extrudedRing(14.8, 1.5, 2.8, 4, 7, 3, 2);

    // Raised 3D beveled floral cross emblem counter-rotating at center
    const rotIn = -phase;
    for (let k = 0; k < 4; k++) {
      const a = rotIn + k * (TAU / 4);
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -sa, ny = ca;
      for (let i = 0; i <= 24; i++) {
        const p = i / 24;
        const r = 1.6 + p * 11.8;
        const hw = Math.sin(p * Math.PI) * 2.9;
        const h = 2.6 + Math.sin(p * Math.PI) * 1.4;
        for (let s = -hw; s <= hw; s += 0.6) {
          const wx = ca * r + nx * s;
          const wy = sa * r + ny * s;
          const core = Math.abs(s) < hw * 0.4 && p > 0.18 && p < 0.85;
          plotIso(wx, wy, h, core ? 7 : 5);
          if (Math.abs(s) >= hw - 0.65) {
            for (let kz = 0; kz < h; kz += 0.65) {
              plotIso(wx, wy, kz, s > 0 ? 4 : 2);
            }
          }
        }
      }
    }

    // Center raised glowing heal lotus core
    const ch = 4.6 + pulse * 1.5;
    boxIso(0, 0, 0.4, 3.0, ch, 7, 5, 3);
    boxIso(0, 0, ch, 1.7, 1.4, 7, 6, 4);

    // Gentle rising 3D healing light motes above the iso plane
    const motes = [
      { a: 0.2, r: 16, h: 28, off: 0.05, big: 1 },
      { a: 1.0, r: 11, h: 31, off: 0.35, big: 0 },
      { a: 1.9, r: 17, h: 26, off: 0.65, big: 1 },
      { a: 2.7, r: 10, h: 30, off: 0.18, big: 0 },
      { a: 3.5, r: 15, h: 29, off: 0.52, big: 1 },
      { a: 4.3, r: 19, h: 24, off: 0.82, big: 0 },
      { a: 5.1, r: 12, h: 32, off: 0.72, big: 1 },
      { a: 5.8, r: 8, h: 34, off: 0.12, big: 0 },
      { a: 0.7, r: 5, h: 33, off: 0.44, big: 1 },
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mp = (u + m.off) % 1;
      const aa = m.a + Math.sin(mp * TAU + i) * 0.12;
      starMote(Math.cos(aa) * m.r, Math.sin(aa) * m.r, 5 + mp * m.h, m.big && mp < 0.72, mp < 0.42);
    }

    // 1px deep forest outline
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
return healcircle_iso;
},
function(){
const summoncircle_iso = (() => {
  // 召喚の魔法陣　12fps・48コマ（2:1アイソメ立体）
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
    0xff1c0818, // 1: deep plum-black outline (#18081c)
    0xff341262, // 2: dark wine crimson (#621234)
    0xff441eba, // 3: vivid summon crimson (#ba1e44)
    0xff7254f6, // 4: bright rose-red top (#f65472)
    0xffa62268, // 5: rich violet pillar shadow (#6822a6)
    0xfff656b0, // 6: bright violet light beam (#b056f6)
    0xffffcef2, // 7: luminous pale lavender (#f2ceff)
    0xffffffff, // 8: pure white apex spark (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 48.5;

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
    const segs = 220;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tSteps = Math.max(1, Math.ceil(thick * 2));
      for (let j = -tSteps; j <= tSteps; j++) {
        const rr = R + (j / tSteps) * thick;
        const wx = ca * rr, wy = sa * rr;
        plotIso(wx, wy, h, Math.abs(j) < tSteps * 0.45 ? cTopHi : cTop);
        if (j === tSteps || j === -tSteps) {
          const out = j > 0 ? 1 : -1;
          const isLeft = sa * out > ca * out;
          for (let kz = 0; kz < h; kz += 0.65) plotIso(wx, wy, kz, isLeft ? cLeft : cRight);
        }
      }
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
      for (let s = -w; s <= w; s += 0.65) {
        const wx = bx + nx * s, wy = by + ny * s;
        plotIso(wx, wy, h, Math.abs(s) < w * 0.42 ? cMid : cTop);
        if (Math.abs(s) >= w - 0.65) {
          const isLeft = ny * s > nx * s;
          for (let kz = 0; kz < h; kz += 0.65) plotIso(wx, wy, kz, isLeft ? cLeft : cRight);
        }
      }
    }
  }

  function hexPillar(wx, wy, h, r, active) {
    const hi = Math.ceil(h);
    for (let kz = 0; kz <= hi; kz += 0.65) {
      const v = kz / Math.max(1, h);
      const pr = Math.max(0.55, r * (1 - v * 0.62));
      for (let a = 0; a < 6; a++) {
        const a0 = a * (TAU / 6);
        const px = wx + Math.cos(a0) * pr;
        const py = wy + Math.sin(a0) * pr;
        const isLeft = Math.sin(a0) > Math.cos(a0);
        const c = v < 0.25 && active > 0.35 ? 8 : isLeft ? 6 : 5;
        plotIso(px, py, kz, c);
      }
      if (kz >= hi - 0.7 || (v < 0.55 && active > 0.3)) {
        plotIso(wx, wy, kz, v < 0.28 ? 8 : 7);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    grid.fill(0);
    zbuf.fill(-1e9);

    // Extruded crimson double magic rings in 2:1 iso
    extrudedRing(21.8, 1.8, 3.0, 3, 4, 3, 2);
    extrudedRing(16.8, 1.2, 2.5, 3, 4, 3, 2);

    // 10 rotating geometric spoke blocks connecting inner & outer rings
    for (let k = 0; k < 10; k++) {
      const a = phase + (k / 10) * TAU;
      barIso(
        Math.cos(a) * 16.8, Math.sin(a) * 16.8,
        Math.cos(a) * 21.8, Math.sin(a) * 21.8,
        0.85, 2.8, 4, k % 2 === 0 ? 7 : 4, 3, 2
      );
    }

    // Raised 3D pentagram star chords
    const pts = [];
    for (let k = 0; k < 5; k++) {
      const a = phase + (k / 5) * TAU - Math.PI * 0.5;
      pts.push([Math.cos(a) * 16.4, Math.sin(a) * 16.4]);
    }
    const order = [0, 2, 4, 1, 3];
    for (let k = 0; k < 5; k++) {
      const p0 = pts[order[k]], p1 = pts[order[(k + 1) % 5]];
      barIso(p0[0], p0[1], p1[0], p1[1], 1.15, 2.6, 4, 7, 3, 2);
    }

    // Central raised pulsing violet summoning orb
    const cr = 3.6 + pulse * 0.9;
    for (let dz = -cr; dz <= cr; dz += 0.65) {
      const rr = Math.sqrt(Math.max(0, cr * cr - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.65) {
        const yMax = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -yMax; dy <= yMax; dy += 0.65) {
          plotIso(dx, dy, 4.0 + dz, dz > cr * 0.35 ? 8 : dy > dx ? 6 : 5);
        }
      }
    }

    // 5 tall hexagonal violet light pillars rising sequentially from pentagram vertices
    for (let k = 0; k < 5; k++) {
      const [vx, vy] = pts[k];
      const wave = (u * 2 + k * 0.2) % 1;
      const active = Math.sin(wave * Math.PI);
      const h = 10 + active * 26;
      hexPillar(vx, vy, h, 1.9 + active * 0.7, active);
    }

    // 1px deep plum-black outline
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
return summoncircle_iso;
}
]);
