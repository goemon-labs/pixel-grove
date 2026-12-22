window.pixelBatch("3771-iso",[
function(){
const guitaramp_iso = (() => {
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 16, 26],      // 1: outline
    [32, 34, 44],      // 2: black tolex deep
    [52, 56, 70],      // 3: tolex mid
    [76, 82, 100],     // 4: tolex hi / corner cap
    [186, 146, 62],    // 5: gold panel deep
    [228, 188, 86],    // 6: gold panel mid
    [255, 228, 134],   // 7: gold panel hi
    [82, 90, 104],     // 8: grille cloth dark
    [122, 132, 148],   // 9: grille cloth mid
    [166, 176, 192],   // 10: grille cloth hi
    [206, 214, 228],   // 11: grille bump peak
    [240, 48, 56],     // 12: red jewel lamp
    [255, 172, 168],   // 13: jewel lamp core
    [44, 48, 58],      // 14: speaker dark cone peek
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const thump = [0, 1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 0, 0][t];
    grid.fill(0);
    zbuf.fill(-1e9);

    const bx = 18.5, by = 11.5, zBot = -17, zTop = 16;

    // 4 rubber feet under cabinet
    for (const [fx0, fy0] of [[-bx + 2, -by + 2], [bx - 6, -by + 2], [-bx + 2, by - 5.5], [bx - 6, by - 5.5]]) {
      isoBox(fx0, fy0, zBot - 3, fx0 + 4, fy0 + 3.5, zBot + 0.5, () => 2, () => 14, () => 14);
    }

    // Main black leatherette guitar amp cabinet
    isoBox(-bx, -by, zBot, bx, by, zTop,
      // Top tolex face with corner caps & handle brackets
      (x, y) => {
        if ((Math.abs(x) > bx - 2.8) && (Math.abs(y) > by - 2.8)) return 4;
        if (x < -bx + 1.4 || y > by - 1.4) return 4;
        return ((Math.round(x) + Math.round(y)) % 5 === 0) ? 2 : 3;
      },
      // Front-left face (+y): upper gold control fascia + vibrating woven gray speaker grille
      (x, z) => {
        if (Math.abs(x) > bx - 2.6 && (z > zTop - 2.6 || z < zBot + 2.6)) return 4;
        if (z > zTop - 1.4 || x < -bx + 1.4) return 4;
        if (z < zBot + 1.4 || x > bx - 1.4) return 2;
        // Gold control strip panel near top
        if (x >= -15.5 && x <= 15.5 && z >= 6.8 && z <= 13.0) {
          if (z > 12.0) return 7;
          if (z < 7.7) return 5;
          // 5 rotary black/gold knobs
          for (let i = 0; i < 5; i++) {
            const kx = -11.5 + i * 4.8;
            if (Math.abs(x - kx) <= 1.3 && Math.abs(z - 9.8) <= 1.3) {
              return (x < kx && z > 9.8) ? 7 : (z < 9.2 ? 2 : 3);
            }
          }
          // Glowing red jewel power lamp on right
          if (x >= 11.2 && x <= 13.6 && z >= 8.8 && z <= 11.2) {
            return thump > 0 && x < 12.6 && z > 9.8 ? 13 : 12;
          }
          return 6;
        }
        // Large recessed woven gray speaker grille cloth
        if (x >= -15.5 && x <= 15.5 && z >= -14.2 && z <= 5.0) {
          if (z > 4.1 || x < -14.6) return thump === 2 ? 11 : 10;
          if (z < -13.3 || x > 14.6) return 8;
          const d = Math.hypot(x / 10.5, (z + 4.6) / 7.8);
          const weave = ((Math.round(x) & 1) === 0 && (Math.round(z) & 1) === 0);
          let c = weave ? 10 : 9;
          if (d > 0.72 && d < 0.96) c = weave ? 9 : 8;
          else if (d < 0.34) c = 8;
          if (thump > 0) {
            const ringR = thump === 2 ? 0.65 : 0.45;
            if (Math.abs(d - ringR) < 0.16 && weave) c = 11;
            if (d < 0.28 && thump === 2) c = 10;
          }
          // Silver/gold logo badge plate upper-center of grille
          if (Math.abs(x) <= 4.2 && Math.abs(z - (thump === 2 ? 1.8 : 1.0)) <= 0.7) return thump === 0 ? 7 : 11;
          return c;
        }
        return 3;
      },
      // Shaded right side panel (+x) with subtle tolex grain & metal corner protectors
      (y, z) => {
        if (Math.abs(y) > by - 2.6 && (z > zTop - 2.6 || z < zBot + 2.6)) return 4;
        if (z > zTop - 1.3) return 4;
        if (((Math.round(y) + Math.round(z)) % 5) === 0) return 2;
        return y > 8 ? 2 : 3;
      }
    );

    // Top arched black strap carry handle with gold end brackets
    isoBox(-8.5, -1.8, zTop, -6.0, 1.8, zTop + 2.2, () => 7, () => 6, () => 5);
    isoBox(6.0, -1.8, zTop, 8.5, 1.8, zTop + 2.2, () => 7, () => 6, () => 5);
    isoBox(-6.5, -1.5, zTop + 2.0, 6.5, 1.5, zTop + 3.8, () => 4, () => 3, () => 2);

    // Subtle forward vibration highlight bulge on speaker grille
    if (thump > 0) {
      const shift = thump === 2 ? 1.4 : 0.7;
      for (let z = -12; z <= 3; z += 0.75) {
        for (let x = -11; x <= 11; x += 0.75) {
          const d = Math.hypot(x / 10.5, (z + 4.6) / 7.8);
          if (d < 0.78 && Math.abs(d - (thump === 2 ? 0.56 : 0.38)) < 0.14) {
            const wy = by + shift;
            plot(Math.round(ox + (x - wy)), Math.round(oy + (x + wy) * 0.5 - z), x + wy + z + 0.5, 11);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return guitaramp_iso;
},
function(){
const effectpedal_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 16, 36],      // 1: outline
    [82, 42, 138],     // 2: purple deep side
    [128, 68, 206],    // 3: purple mid
    [172, 112, 242],   // 4: purple hi bevel
    [214, 174, 255],   // 5: purple edge glint
    [32, 34, 48],      // 6: black knob deep
    [60, 66, 86],      // 7: knob top mid
    [120, 130, 152],   // 8: silver nut / shadow
    [182, 194, 214],   // 9: silver mid
    [232, 240, 252],   // 10: silver hi
    [255, 255, 255],   // 11: pure white specular
    [244, 48, 62],     // 12: red led on
    [104, 24, 34],     // 13: red led off
    [255, 166, 170],   // 14: red led core
    [255, 108, 122],   // 15: red glow halo
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight, rad = 0) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    const ok = (u, v, u0, v0, u1, v1) => {
      if (!rad) return true;
      const du = Math.max(0, u0 + rad - u, u - (u1 - rad));
      const dv = Math.max(0, v0 + rad - v, v - (v1 - rad));
      return du * du + dv * dv <= rad * rad;
    };
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function isoCyl(cx, cy, z0, z1, r, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.42) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const ry = r * 0.5, yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const wx = cx + (u + v) * r * 0.707, wy = cy + (v - u) * r * 0.707;
        plot(x, Math.round(yc + v * ry), wx + wy + z, fnSide(u, k));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1, ry = r * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r - 1); px <= Math.ceil(scx + r + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const rx = wx - cx, ryw = wy - cy, d = Math.hypot(rx, ryw);
          if (d <= r) plot(px, py, wx + wy + z1 + 0.15, fnTop(rx / r, ryw / r, d / r));
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pressed = (t >= 8 && t <= 22);
    const ledOn = (t >= 10 && t <= 27);
    const plungerDz = (t === 8 || t === 23) ? -1.4 : (pressed ? -2.8 : 0);
    grid.fill(0);
    zbuf.fill(-1e9);

    const bx = 13.5, by = 18.5, zBot = -8, zTop = 6;

    // Input/output silver jack nuts sticking out right (+x) and left (-x) sides
    isoBox(bx, -5.5, -4, bx + 3.0, -0.5, 1.0, () => 10, () => 9, () => 8);
    isoBox(-bx - 3.0, -5.5, -4, -bx, -0.5, 1.0, () => 10, () => 9, () => 8);

    // Vivid purple metallic stompbox enclosure in 2:1 iso view
    isoBox(-bx, -by, zBot, bx, by, zTop,
      // Top deck (brightest vivid purple with bevel gleam, seam line, screws, LED halo)
      (x, y) => {
        if (x < -bx + 1.4 || y < -by + 1.4) return 5;
        if (x > bx - 1.4 || y > by - 1.4) return 2;
        if (Math.abs(y + 1.5) < 0.7) return 2;
        if (Math.abs(y + 0.5) < 0.7) return 5;
        // 4 corner screw heads
        if ((Math.abs(x) > bx - 3.2 && Math.abs(x) < bx - 1.8) && (Math.abs(y) > by - 3.2 && Math.abs(y) < by - 1.8)) return 9;
        // Red LED bloom halo around (0, 2.5)
        const dLed = Math.hypot(x, y - 2.5);
        if (ledOn && dLed > 2.2 && dLed < 4.4) return 15;
        return (x + y < -8) ? 4 : 3;
      },
      // Front-left face (+y): mid-shade purple
      (x, z) => (z > zTop - 1.2 ? 4 : (z < zBot + 1.5 ? 2 : 3)),
      // Right side face (+x): deeper purple shadow
      (y, z) => (z > zTop - 1.2 ? 3 : 2),
      2.2
    );

    // 3 black rotary knobs across upper/back deck (-y)
    const knobPos = [[-8.2, -9.5, -0.35], [0, -9.5, 0], [8.2, -9.5, 0.35]];
    for (const [kx, ky, dir] of knobPos) {
      isoCyl(kx, ky, zTop, zTop + 5.2, 3.6,
        (u0) => (u0 < -0.3 ? 8 : 6),
        (rx, ry, d) => {
          if (d > 0.78) return 6;
          if (Math.abs(rx - dir * 0.45) < 0.22 && ry < -0.05) return 11;
          return rx < -0.2 && ry < -0.2 ? 8 : 7;
        }
      );
    }

    // Glowing red LED dome at (0, 2.5)
    isoCyl(0, 2.5, zTop, zTop + 2.2, 2.0,
      () => (ledOn ? 12 : 13),
      (rx, ry) => (ledOn ? (rx < 0 && ry < 0 ? 14 : 12) : 13)
    );

    // Center prominent silver hex-nut washer & depressing mushroom footswitch cap
    isoCyl(0, 10.5, zTop, zTop + 1.6, 5.2,
      (u0) => (u0 < 0 ? 9 : 8),
      (rx, ry, d) => (d > 0.55 ? (rx < 0 && ry < 0 ? 10 : 9) : 8)
    );
    isoCyl(0, 10.5, zTop + 1.6, zTop + 6.4 + plungerDz, 2.4,
      (u0) => (u0 < 0 ? 9 : 8), null
    );
    isoCyl(0, 10.5, zTop + 6.2 + plungerDz, zTop + 8.6 + plungerDz, 4.4,
      (u0) => (u0 < -0.3 ? 10 : (u0 > 0.4 ? 8 : 9)),
      (rx, ry, d) => (d < 0.42 && rx < 0 ? 11 : (ry > 0.35 || rx > 0.45 ? 8 : 10))
    );

    // Crisp click glint ticks on press transition
    if (t === 8 || t === 9) {
      const gx = ox - 10.5, gy = oy + 5.2 - (zTop + 7);
      plot(gx - 7, gy, 999, 11); plot(gx - 8, gy - 1, 999, 11);
      plot(gx + 7, gy, 999, 11); plot(gx + 8, gy - 1, 999, 11);
    }

    flush();
    return canvas;
  };
})();
return effectpedal_iso;
},
function(){
const capturecard_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [14, 16, 26],      // 1: outline
    [28, 32, 46],      // 2: black side deep
    [46, 52, 70],      // 3: black top mid
    [70, 78, 102],     // 4: chamfer rim hi
    [104, 116, 144],   // 5: sharp top edge specular
    [48, 164, 255],    // 6: rgb blue
    [118, 96, 255],    // 7: rgb violet
    [194, 78, 232],    // 8: rgb purple-magenta
    [255, 92, 178],    // 9: rgb pink
    [186, 238, 255],   // 10: rgb bright sheen
    [255, 255, 255],   // 11: white status led on
    [72, 82, 102],     // 12: led off
    [18, 22, 32],      // 13: dark port / groove
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight, rad = 0) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    const ok = (u, v, u0, v0, u1, v1) => {
      if (!rad) return true;
      const du = Math.max(0, u0 + rad - u, u - (u1 - rad));
      const dv = Math.max(0, v0 + rad - v, v - (v1 - rad));
      return du * du + dv * dv <= rad * rad;
    };
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 6) < 4;
    grid.fill(0);
    zbuf.fill(-1e9);

    const bx = 18.5, by = 14.5, zBot = -8, zTop = 4.5;

    // Sleek rounded external capture box in 2:1 isometric projection
    isoBox(-bx, -by, zBot, bx, by, zTop,
      // Top glossy deck with diagonal flowing RGB light band
      (x, y) => {
        if (x < -bx + 1.5 || y < -by + 1.5) return 5;
        if (x < -bx + 3.0 || y < -by + 3.0) return 4;
        if (x > bx - 1.8 || y > by - 1.8) return 2;
        // Subtle vent recess near back-left corner
        if (Math.abs(y + 8.5) < 0.7 && x > -12 && x < -4) return 13;
        if (Math.abs(y + 6.5) < 0.7 && x > -12 && x < -4) return 13;
        // Diagonal glossy RGB gradient light band
        const dBand = Math.abs(x * 0.55 + y * 0.85);
        if (dBand < 4.4 && x > -15 && x < 15 && y > -12 && y < 12) {
          if (dBand > 3.5) return 13;
          const gp = (((x + 15) / 30) - u * 2 + 4) % 1;
          let c = gp < 0.25 ? 6 : (gp < 0.5 ? 7 : (gp < 0.75 ? 8 : 9));
          if (dBand < 1.1 && (Math.round(gp * 12) % 3 === 0)) c = 10;
          return c;
        }
        return 3;
      },
      // Front-left face (+y): mid-dark chamfer + blinking white status LED + USB-C port
      (x, z) => {
        if (z > zTop - 1.2) return 5;
        if (z > zTop - 2.3) return 4;
        if (z < zBot + 1.5) return 13;
        // Blinking white status lamp on front-left lip
        if (x >= -12.5 && x <= -6.8 && z >= -3.2 && z <= -0.8) {
          return ledOn ? (z > -1.9 ? 11 : 10) : 12;
        }
        // Subtle USB-C front slit
        if (x >= 4 && x <= 11 && z >= -3.2 && z <= -0.8) return 13;
        return 3;
      },
      // Right side face (+x): deeper shade + twin HDMI IN/OUT recessed ports
      (y, z) => {
        if (z > zTop - 1.3) return 4;
        if (z < zBot + 1.5) return 13;
        if (z >= -3.6 && z <= -0.4) {
          if (y >= -9 && y <= -2.5) return 13;
          if (y >= 2.5 && y <= 9) return 13;
        }
        return 2;
      },
      3.0
    );

    flush();
    return canvas;
  };
})();
return capturecard_iso;
},
function(){
const greenscreen_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 22, 26],      // 1: outline
    [34, 38, 50],      // 2: stand black deep
    [58, 64, 82],      // 3: stand black mid
    [96, 106, 130],    // 4: stand highlight
    [22, 148, 52],     // 5: chroma green deep hem
    [42, 206, 70],     // 6: chroma green vivid mid
    [88, 240, 102],    // 7: chroma green bright
    [186, 255, 192],   // 8: diagonal soft white band
    [238, 255, 240],   // 9: bright core white band
    [122, 134, 158],   // 10: clamp silver
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bandPos = u * 72 - 18;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Folding black stabilizing feet perpendicular to base cassette (along y)
    isoBox(-16, -9, -20.5, -12, 9, -18, () => 4, () => 3, () => 2);
    isoBox(12, -9, -20.5, 16, 9, -18, () => 4, () => 3, () => 2);

    // Wide rolled base cassette box with end latches
    isoBox(-19.5, -3.5, -18, 19.5, 3.5, -12.5,
      (x, y) => (y < -2 ? 4 : 3),
      (x, z) => (Math.abs(x - (-16)) < 1.2 || Math.abs(x - 16) < 1.2 ? 10 : (z > -13.8 ? 4 : (z < -16.8 ? 2 : 3))),
      () => 2
    );

    // Taut vivid chroma-green vertical backdrop cloth (with gentle fluttering edge & diagonal sheen)
    const zBot = -12.5, zTop = 21.5;
    for (let wz = zBot; wz <= zTop; wz += 0.42) {
      const k = (wz - zBot) / (zTop - zBot);
      const flutter = Math.sin(u * Math.PI * 2 + k * 4.2) * Math.sin(k * Math.PI) * 1.1;
      const xL = -16.8 - flutter, xR = 16.8 + flutter;
      const depthBend = Math.sin(u * Math.PI * 2 + k * 3.1) * Math.sin(k * Math.PI) * 0.9;
      for (let wx = xL; wx <= xR; wx += 0.42) {
        const wy = depthBend;
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        let c = 6;
        if (wx <= xL + 1.4 || wx >= xR - 1.4 || wz <= zBot + 1.4) c = 5;
        else if (wx <= xL + 5.0 && wz > -2) c = 7;
        const dBand = Math.abs((wx + 17) * 0.85 + (21.5 - wz) * 0.72 - bandPos);
        if (wx > xL + 1.4 && wx < xR - 1.4) {
          if (dBand < 2.2) c = 9;
          else if (dBand < 4.8) c = 8;
          else if (dBand < 6.8) c = 7;
        }
        plot(px, py, wx + wy + wz, c);
        // Back thickness edge on right side (+x)
        if (wx > xR - 0.5) {
          plot(px + 1, py - 1, wx + wy + wz - 1.0, 5);
        }
      }
    }

    // Top black crossbar & 3 silver clip clamps holding taut cloth
    isoBox(-18.8, -2.0, 21.0, 18.8, 2.0, 24.5,
      () => 4,
      (x, z) => (Math.abs(x + 14) < 1.1 || Math.abs(x) < 1.1 || Math.abs(x - 14) < 1.1 ? 10 : (z > 23.2 ? 4 : (z < 22 ? 2 : 3))),
      () => 2
    );

    flush();
    return canvas;
  };
})();
return greenscreen_iso;
},
function(){
const softboxlight_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 20, 32],      // 1: outline
    [32, 36, 50],      // 2: stand / frame black deep
    [54, 62, 82],      // 3: frame mid
    [88, 98, 124],     // 4: frame rim hi
    [194, 208, 228],   // 5: diffuser cool edge
    [224, 236, 252],   // 6: diffuser light
    [244, 248, 255],   // 7: diffuser bright
    [255, 255, 255],   // 8: pure white emit core
    [214, 234, 255],   // 9: soft halo glow outer
    [238, 246, 255],   // 10: soft halo glow inner
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
  }

  function drawLeg3D(p0, p1) {
    const [x0, y0, z0] = p0, [x1, y1, z1] = p1;
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k, wy = y0 + (y1 - y0) * k, wz = z0 + (z1 - z0) * k;
      const px = Math.round(ox + (wx - wy)), py = Math.round(oy + (wx + wy) * 0.5 - wz);
      plot(px, py, wx + wy + wz, 3);
      plot(px + 1, py, wx + wy + wz - 0.1, 2);
      plot(px, py + 1, wx + wy + wz - 0.1, 2);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i] || fx[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Tripod 3D legs fanning evenly on ground plane + vertical pole & clamp
    drawLeg3D([0, -2, -7], [-14, 10, -22]);
    drawLeg3D([0, -2, -7], [14, 6, -22]);
    drawLeg3D([0, -2, -7], [-2, -16, -22]);
    drawLeg3D([0, -2, -21], [0, -2, 0]);
    for (let wz = -9; wz <= -6; wz += 0.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.3) {
        const wx = Math.cos(a) * 2.5, wy = -2 + Math.sin(a) * 2.5;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, Math.sin(a) > 0 ? 4 : 2);
      }
    }

    // 2. 3D tapered pyramidal black rear softbox hood widening toward front-left (+y)
    for (let s = 0; s <= 26; s++) {
      const k = s / 26; // 0 rear apex .. 1 front square frame
      const wy = -13 + k * 21;
      const hx = 4.2 + k * 14.5;
      const hz = 3.6 + k * 11.4;
      const zC = 9.0 + k * 1.5;
      for (let wx = -hx; wx <= hx; wx += 0.55) {
        // top edge
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - (zC + hz)), wx + wy + zC + hz, 4);
        // bottom edge
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - (zC - hz)), wx + wy + zC - hz, 2);
      }
      for (let wz = zC - hz; wz <= zC + hz; wz += 0.55) {
        // right side (+x) shaded hood panel
        plot(Math.round(ox + (hx - wy)), Math.round(oy + (hx + wy) * 0.5 - wz), hx + wy + wz, k > 0.85 ? 3 : 2);
        // left side (-x) slightly lit edge
        plot(Math.round(ox + (-hx - wy)), Math.round(oy + (-hx + wy) * 0.5 - wz), -hx + wy + wz, 3);
      }
    }

    // 3. Large square front black frame hood & glowing milky-white diffuser emitter panel
    const wyF = 8.0, hxF = 18.7, hzF = 15.0, zCF = 10.5;
    for (let dz = -hzF; dz <= hzF; dz += 0.42) {
      for (let wx = -hxF; wx <= hxF; wx += 0.42) {
        const wz = zCF + dz;
        const px = Math.round(ox + (wx - wyF));
        const py = Math.round(oy + (wx + wyF) * 0.5 - wz);
        const isRim = (Math.abs(wx) > hxF - 2.3 || Math.abs(dz) > hzF - 2.3);
        let c;
        if (isRim) {
          if (dz > hzF - 1.8 || wx < -hxF + 1.8) c = 4;
          else if (dz < -hzF + 1.8 || wx > hxF - 1.8) c = 2;
          else c = 3;
        } else {
          const d = Math.hypot(wx / (hxF - 2.3), dz / (hzF - 2.3));
          if (d < 0.35 + glow * 0.55) c = 8;
          else if (d < 0.68 + glow * 0.38) c = 7;
          else if (d > 1.05 - glow * 0.15) c = 5;
          else c = 6;
        }
        plot(px, py, wx + wyF + wz + 0.5, c);
      }
    }

    // 4. Soft glowing white outer halo ring blooming gently forward around diffuser face
    if (glow > 0.25) {
      const pad = 1 + glow * 3.8;
      for (let dz = -hzF - pad; dz <= hzF + pad; dz += 0.7) {
        for (let wx = -hxF - pad; wx <= hxF + pad; wx += 0.7) {
          if (Math.abs(wx) <= hxF && Math.abs(dz) <= hzF) continue;
          const dx = Math.max(0, Math.abs(wx) - hxF);
          const dy = Math.max(0, Math.abs(dz) - hzF);
          const d = Math.hypot(dx, dy);
          if (d <= pad) {
            const px = Math.round(ox + (wx - wyF));
            const py = Math.round(oy + (wx + wyF) * 0.5 - (zCF + dz));
            if (((px + py) & 1) === 0 || d <= pad * 0.52) {
              setFx(px, py, d < pad * 0.52 && glow > 0.65 ? 8 : 10);
            }
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return softboxlight_iso;
},
function(){
const cameragimbal_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 48],      // 2: matte black deep
    [54, 62, 82],      // 3: arm/grip mid
    [88, 98, 124],     // 4: arm/grip hi
    [136, 148, 174],   // 5: motor ring silver
    [208, 220, 238],   // 6: crisp silver hi
    [42, 122, 198],    // 7: lens blue coat
    [122, 210, 255],   // 8: lens sheen glint
    [255, 255, 255],   // 9: pure white spark
    [68, 222, 124],    // 10: green ready led
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function drawTube3D(p0, p1, r, shadeFn) {
    const [x0, y0, z0] = p0, [x1, y1, z1] = p1;
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = x0 + (x1 - x0) * k, wy = y0 + (y1 - y0) * k, wz = z0 + (z1 - z0) * k;
      const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
      const ir = Math.ceil(r + 0.5);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const rr = dx * dx + dy * dy;
          if (rr > r * r) continue;
          const nz = Math.sqrt(Math.max(0, 1 - rr / (r * r)));
          plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + nz * r, shadeFn(dx / r, dy / r, Math.sqrt(rr) / r));
        }
      }
    }
  }

  function drawMotor(p, r) {
    drawTube3D(p, p, r, (nx, ny, d) => {
      if (d > 0.72) return nx + ny < 0 ? 6 : 5;
      if (d < 0.35) return 2;
      return 3;
    });
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.44;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const piv = [0, 0, 0];
    const rot = (lx, ly, lz) => [piv[0] + lx * ca + lz * sa, piv[1] + ly, piv[2] - lx * sa + lz * ca];
    grid.fill(0);
    zbuf.fill(-1e9);

    const blackTube = (nx, ny) => (nx + ny < -0.25 ? 4 : (nx + ny > 0.35 ? 2 : 3));

    // 1. Tilting handheld matte-black grip handle underneath pivot
    const g0 = rot(0, 0, -4);
    const g1 = rot(0, 0, -27);
    drawTube3D(g0, g1, 3.8, blackTube);
    // Thumb joystick & green ready LED dot rotating with handle
    const joy = rot(0, 3.6, -10.5);
    plot(Math.round(ox + joy[0] - joy[1]), Math.round(oy + (joy[0] + joy[1]) * 0.5 - joy[2]), joy[0] + joy[1] + joy[2] + 5, 5);
    plot(Math.round(ox + joy[0] - joy[1]) + 1, Math.round(oy + (joy[0] + joy[1]) * 0.5 - joy[2]), joy[0] + joy[1] + joy[2] + 5, 6);
    const led = rot(0, 3.6, -14.5);
    plot(Math.round(ox + led[0] - led[1]), Math.round(oy + (led[0] + led[1]) * 0.5 - led[2]), led[0] + led[1] + led[2] + 5, 10);

    // 2. Yaw motor + tilting L-arms rotating with handle
    const mYaw = rot(0, 0, -2.5);
    const mBack = rot(-11.5, -6, 1.5);
    const mTop = rot(-12.5, -7, 13);
    drawMotor(mYaw, 4.0);
    drawTube3D(mYaw, mBack, 2.2, blackTube);
    drawMotor(mBack, 3.4);
    drawTube3D(mBack, mTop, 2.0, blackTube);
    drawMotor(mTop, 3.0);

    // 3. Counter-stabilized level upper bracket arm cradling the steady camera
    drawTube3D(mTop, [-11.5, -2, 13], 1.8, blackTube);
    drawTube3D([-11.5, -2, 13], [0, -2, 7.5], 1.3, blackTube);
    drawTube3D([0, -2, 7.5], [11.5, -2, 12], 1.3, blackTube);

    // 4. Compact matte-black camera staying DEAD HORIZONTAL & steady at (0, 0, 14)!
    isoBox(-11, -5.5, 9, 11, 5.5, 19.5,
      (x, y) => (x > 6 && x < 9 && y > 1 && y < 4 ? 6 : (x < -9 || y > 4 ? 4 : 3)),
      (x, z) => {
        if (z > 18 || x < -9.5) return 4;
        if (z < 10.5 || x > 9.5) return 2;
        if (x >= -8.8 && x <= -6.8 && z >= 15.8 && z <= 17.6) return 10;
        const d = Math.hypot(x, z - 14.0);
        if (d <= 5.2) {
          if (d >= 3.9) return x - z < -14 ? 6 : 5;
          if (d >= 2.2) return 7;
          if (x < 0 && z > 14.0) return 8;
          return 2;
        }
        return 3;
      },
      (y, z) => (z > 18 ? 3 : 2)
    );
    // Small top viewfinder hump & silver shutter button
    isoBox(-4.5, -4, 19.5, 4.5, 3, 22.8, () => 4, () => 3, () => 2);
    isoBox(5.8, -0.5, 19.5, 8.8, 2.5, 21.0, () => 6, () => 5, () => 5);
    // Crisp protruding blue lens cylinder cap facing viewer (+y)
    const lx = 0, ly = 7.2, lz = 14.0;
    for (let dz = -4.2; dz <= 4.2; dz += 0.45) {
      for (let dx = -4.2; dx <= 4.2; dx += 0.45) {
        const d = Math.hypot(dx, dz);
        if (d > 4.2) continue;
        let c = 2;
        if (d >= 3.2) c = dx - dz < -1 ? 6 : 5;
        else if (d >= 1.8) c = 7;
        else if (dx < 0 && dz > 0) c = 8;
        plot(Math.round(ox + (dx - ly)), Math.round(oy + (dx + ly) * 0.5 - (lz + dz)), dx + ly + lz + dz + 1.0, c);
      }
    }
    plot(Math.round(ox - ly - 1), Math.round(oy + ly * 0.5 - lz - 1), ly + lz + 7, 9);

    flush();
    return canvas;
  };
})();
return cameragimbal_iso;
},
function(){
const pendisplay_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [30, 34, 48],      // 2: black bezel deep
    [52, 58, 76],      // 3: bezel mid
    [88, 98, 122],     // 4: bezel / stand hi
    [26, 32, 50],      // 5: dark glossy screen
    [40, 48, 72],      // 6: subtle screen glow mid
    [136, 150, 178],   // 7: pen silver clip
    [214, 226, 244],   // 8: pen white sheen
    [62, 206, 255],    // 9: cyan drawn curve
    [172, 240, 255],   // 10: cyan curve bright head
    [255, 96, 184],    // 11: pink drawn curve
    [255, 194, 228],   // 12: pink curve bright head
    [255, 255, 255],   // 13: pure white spark
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 38, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const penSway = Math.sin(u * Math.PI * 2) * 1.6;
    const maxLen = Math.round(10 + Math.sin(u * Math.PI) * 28);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Rear folding tablet easel foot support behind angled screen
    for (let b = 0; b <= 16; b += 0.6) {
      const wy = -4 - b * 0.85;
      const wz = -14 + b * 0.55;
      for (let wx = -12; wx <= 10; wx += 0.6) {
        if (Math.abs(wx + 1) < 5 && b < 7) continue;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, b < 3 ? 2 : 3);
      }
    }

    // 2. Thin tilted black LCD pen display slab in crisp 2:1 isometric projection
    // u0 spans left(-20)..right(+18), v spans bottom(0)..top(29), tilting back along -y as v rises
    const tiltSlope = 0.52;
    for (let thick = 0; thick <= 2.4; thick += 0.6) {
      for (let v = 0; v <= 29; v += 0.42) {
        for (let u0 = -20; u0 <= 18; u0 += 0.42) {
          const wx = u0;
          const wy = 11 - v * tiltSlope - thick;
          const wz = -13 + v * 0.92;
          const px = Math.round(ox + (wx - wy));
          const py = Math.round(oy + (wx + wy) * 0.5 - wz);

          let c;
          if (thick > 0.3) {
            c = u0 > 16.5 ? 2 : (v > 27.5 ? 4 : 2);
          } else {
            const onBezel = (u0 < -15.6 || u0 > 15.8 || v < 2.4 || v > 26.8);
            if (onBezel) {
              c = 3;
              if (v > 27.4 || u0 < -18.6) c = 4;
              else if (v < 1.5 || u0 > 16.6) c = 2;
              // 4 tiny express shortcut keys on left bezel
              if (u0 > -18.5 && u0 < -16.8 && (Math.abs(v - 8) < 1 || Math.abs(v - 13) < 1 || Math.abs(v - 18) < 1 || Math.abs(v - 23) < 1)) c = 4;
            } else {
              c = Math.abs((u0 + 6) + (v - 20) * 0.6) < 2.2 ? 6 : 5;
            }
          }
          plot(px, py, wx + wy + wz, c);
        }
      }
    }

    // 3. Animated vivid cyan & pink brush curves drawn directly on tilted display plane
    for (let i = 0; i <= maxLen; i++) {
      const k = i / 38;
      // Cyan S-curve
      const u1 = -12 + k * 25;
      const v1 = 15 + Math.sin(k * Math.PI * 2) * 7.2;
      const y1 = 11 - v1 * tiltSlope, z1 = -13 + v1 * 0.92;
      const c1 = i > maxLen - 3 ? 10 : 9;
      plot(Math.round(ox + (u1 - y1)), Math.round(oy + (u1 + y1) * 0.5 - z1), u1 + y1 + z1 + 1.0, c1);
      plot(Math.round(ox + (u1 - y1)), Math.round(oy + (u1 + y1) * 0.5 - z1) + 1, u1 + y1 + z1 + 1.0, 9);

      // Pink opposing S-curve
      const u2 = -12 + k * 24;
      const v2 = 13 - Math.sin(k * Math.PI * 2 + 0.6) * 7.8;
      const y2 = 11 - v2 * tiltSlope, z2 = -13 + v2 * 0.92;
      const c2 = i > maxLen - 3 ? 12 : 11;
      plot(Math.round(ox + (u2 - y2)), Math.round(oy + (u2 + y2) * 0.5 - z2), u2 + y2 + z2 + 1.0, c2);
      plot(Math.round(ox + (u2 - y2)) + 1, Math.round(oy + (u2 + y2) * 0.5 - z2), u2 + y2 + z2 + 1.0, 11);
    }
    const tk = maxLen / 38;
    const ut = -12 + tk * 25, vt = 15 + Math.sin(tk * Math.PI * 2) * 7.2;
    const yt = 11 - vt * tiltSlope, zt = -13 + vt * 0.92;
    plot(Math.round(ox + (ut - yt)), Math.round(oy + (ut + yt) * 0.5 - zt), ut + yt + zt + 2.0, 13);

    // 4. Black stylus pen hovering/swaying gently alongside right edge
    for (let i = 0; i <= 40; i++) {
      const k = i / 40;
      const wx = 25.5 - k * 3.0 + penSway * (1 - k * 0.4);
      const wy = -3 + k * 7;
      const wz = 22 - k * 33;
      const r = k > 0.85 ? (1 - (k - 0.85) / 0.15) * 1.9 + 0.4 : 2.1;
      const cx = ox + (wx - wy), cy = oy + (wx + wy) * 0.5 - wz;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          let c = dx < 0 ? 4 : (dx > 1 ? 2 : 3);
          if (k > 0.38 && k < 0.52 && dx === 0) c = 7;
          if (k > 0.92) c = 8;
          plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + 4, c);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pendisplay_iso;
},
function(){
const actioncamera_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [32, 36, 48],      // 2: black cube deep
    [54, 62, 82],      // 3: body mid
    [88, 98, 124],     // 4: body hi
    [136, 148, 174],   // 5: bezel silver-gray
    [22, 34, 58],      // 6: lens dark deep
    [48, 108, 178],    // 7: lens multi-coat blue
    [138, 214, 255],   // 8: icy blue glint sheen
    [255, 255, 255],   // 9: pure white spark
    [244, 48, 56],     // 10: red rec led on
    [122, 24, 32],     // 11: red led dim
    [255, 166, 160],   // 12: red led core
    [46, 78, 106],     // 13: tiny lcd front screen
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 44;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight, rad = 0) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    const ok = (u, v, u0, v0, u1, v1) => {
      if (!rad) return true;
      const du = Math.max(0, u0 + rad - u, u - (u1 - rad));
      const dv = Math.max(0, v0 + rad - v, v - (v1 - rad));
      return du * du + dv * dv <= rad * rad;
    };
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recOn = (t % 12) < 7;
    const glintPos = ((u * 2) % 1) * 26 - 13;
    grid.fill(0);
    zbuf.fill(-1e9);

    const bx = 18.5, by = 11.5, zBot = -13, zTop = 16;

    // 1. Twin bottom mounting fingers (action cam classic silhouette)
    for (const mx of [-5.5, 1.5]) {
      isoBox(mx, -3.5, zBot - 7.5, mx + 3.2, 3.5, zBot + 0.5,
        () => 4,
        (x, z) => (Math.hypot(x - (mx + 1.6), z - (zBot - 4.2)) < 1.5 ? 1 : 3),
        (y, z) => (Math.hypot(y, z - (zBot - 4.2)) < 1.8 ? 1 : 2)
      );
    }

    // 2. Main chunky matte-black 3D iso action camera body
    isoBox(-bx, -by, zBot, bx, by, zTop,
      // Top bevel face
      (x, y) => (x < -bx + 1.6 || y > by - 1.6 ? 4 : 3),
      // Front-left face (+y): blinking red REC LED, small blue status LCD, mode badge
      (x, z) => {
        if (z > zTop - 1.6 || x < -bx + 1.6) return 4;
        if (z < zBot + 1.6 || x > bx - 1.6) return 2;
        // Blinking red recording lamp
        if (x >= -13 && x <= -10.2 && z >= 8.2 && z <= 11.0) {
          return recOn ? ((x < -11.5 && z > 9.5) ? 12 : 10) : 11;
        }
        // Small monochrome front LCD status display
        if (x >= -15 && x <= -4.2 && z >= -4.8 && z <= 5.6) {
          if (z > 4.6 || x < -14) return 2;
          if (Math.abs(z - 1.8) < 0.7 && x >= -13 && x <= -6.2 && ((Math.round(x) & 1) === 0)) return 8;
          if (Math.abs(z + 2.0) < 0.8 && x >= -13 && x <= -9.5) return 5;
          return 13;
        }
        // Tiny power/mode badge bar
        if (x >= -12.5 && x <= -7.5 && z >= -9.0 && z <= -7.4) return 5;
        return 3;
      },
      // Shaded right side (+x) with textured grip ridges & side port cover
      (y, z) => {
        if (z > zTop - 1.5) return 4;
        if (Math.round(z) % 4 === 0 && y > -by + 2 && y < by - 2) return 2;
        return y > 7 ? 2 : 3;
      },
      2.8
    );

    // 3. Top red-ringed shutter button on left-top edge
    isoBox(-12, -3.5, zTop, -3.5, 4.5, zTop + 2.6,
      () => 10,
      () => 3,
      () => 2
    );

    // 4. Prominent protruding wide-angle cylindrical lens housing & icy-blue sweeping glint!
    const lx = 7.2, lz = 1.5, lr = 10.6;
    for (let ly = by; ly <= by + 6.5; ly += 0.55) {
      for (let a = 0; a < Math.PI * 2; a += 0.045) {
        const dx = Math.cos(a) * lr, dz = Math.sin(a) * lr;
        const wx = lx + dx, wz = lz + dz;
        plot(Math.round(ox + (wx - ly)), Math.round(oy + (wx + ly) * 0.5 - wz), wx + ly + wz,
          Math.sin(a) - Math.cos(a) > 0.35 ? 5 : (Math.sin(a) < -0.3 ? 2 : 3));
      }
    }
    const lyF = by + 6.5;
    for (let dz = -lr; dz <= lr; dz += 0.42) {
      for (let dx = -lr; dx <= lr; dx += 0.42) {
        const d = Math.hypot(dx, dz);
        if (d > lr) continue;
        let c = 6;
        if (d >= 8.6) c = (dx - dz < -3.2) ? 5 : 2;
        else if (d >= 7.2) c = 3;
        else if (d >= 5.5) c = 7;
        else if (d >= 3.5) c = 6;
        else if (d >= 1.8) c = 7;
        else c = 1;
        if (d < 7.0) {
          const band = Math.abs((dx - dz) - glintPos);
          if (band < 1.1) c = 9;
          else if (band < 2.6) c = 8;
        }
        const wx = lx + dx, wz = lz + dz;
        plot(Math.round(ox + (wx - lyF)), Math.round(oy + (wx + lyF) * 0.5 - wz), wx + lyF + wz + 0.4, c);
      }
    }
    plot(Math.round(ox + (lx - 3 - lyF)), Math.round(oy + (lx - 3 + lyF) * 0.5 - (lz + 4)), lx + lyF + lz + 8, 9);

    flush();
    return canvas;
  };
})();
return actioncamera_iso;
},
function(){
const teleprompter_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [30, 34, 48],      // 2: hood black deep
    [52, 58, 76],      // 3: hood mid
    [88, 98, 124],     // 4: hood hi bevel
    [136, 148, 174],   // 5: knob / rail silver
    [62, 108, 148],    // 6: mirror glass deep edge
    [118, 182, 224],   // 7: mirror glass translucent tint
    [176, 224, 250],   // 8: scroll band light cyan
    [224, 246, 255],   // 9: scroll band bright
    [255, 255, 255],   // 10: sharp glass glint
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scrollOff = u * 28;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Flat black display tray base rail + silver mounting thumbscrews
    isoBox(-16, -15, -18, 16, 15, -12.5,
      (x, y) => (y > 4 ? 5 : (x < -14 || y > 13 ? 4 : 3)),
      (x, z) => (z > -13.8 ? 4 : (z < -16.8 ? 2 : 3)),
      (y, z) => (z > -13.8 ? 3 : 2)
    );
    isoBox(16, -2, -16.5, 18.5, 2, -13.5, () => 5, () => 4, () => 5);
    isoBox(-18.5, -2, -16.5, -16, 2, -13.5, () => 5, () => 4, () => 5);

    // 2. Hollow matte-black teleprompter hood enclosure (back wall, top roof, right & left side walls)
    isoBox(-16, -14, -12.5, 16, -11, 18, () => 4, () => 2, () => 2); // back wall
    isoBox(-16, -14, 15, 16, 12, 18,
      (x, y) => (x < -14 || y > 10 ? 4 : 3), () => 4, () => 2); // top roof
    isoBox(13, -14, -12.5, 16, 12, 18, () => 4, () => 3, () => 2); // right side wall
    isoBox(-16, -14, -12.5, -13, 12, 18, () => 4, () => 4, () => 1); // left side rim

    // 3. 45-degree angled translucent sky-blue half-mirror glass pane seated inside hood!
    for (let k = 0; k <= 26; k += 0.35) {
      const q = k / 26; // 0 bottom-front .. 1 top-back
      const wy = 9.5 - q * 20.0;
      const wz = -11.5 + q * 25.5;
      for (let wx = -12.6; wx <= 12.6; wx += 0.42) {
        const px = Math.round(ox + (wx - wy));
        const py = Math.round(oy + (wx + wy) * 0.5 - wz);
        const isEdge = (Math.abs(wx) > 11.8 || q < 0.04 || q > 0.96);
        let c;
        if (isEdge) {
          c = (q > 0.94 || wx < -11.6) ? 10 : 6;
        } else {
          c = 7;
          if (wx < -8.5 || q > 0.85) c = 8;
          else if (wx > 9.0) c = 6;
          // Scrolling pale cyan horizontal text-guide bands (bottom -> top)
          const lv = (26 - k + scrollOff) % 6.5;
          if (lv >= 1 && lv < 3.0 && wx > -10 && wx < 10) {
            const idx = Math.floor((26 - k + scrollOff) / 6.5);
            const margin = (idx % 3) * 3.2;
            if (wx < 10 - margin) c = lv < 2.0 ? 9 : 8;
          }
          // Subtle crisp diagonal specular streak across glass
          if (Math.abs((wx + 12) * 0.7 - (26 - k) * 0.85) < 1.1 && wx < 3) c = 10;
        }
        plot(px, py, wx + wy + wz + 0.5, c);
      }
    }

    flush();
    return canvas;
  };
})();
return teleprompter_iso;
},
function(){
const videomixer_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 18, 28],      // 1: outline
    [30, 34, 48],      // 2: black console deep
    [50, 56, 74],      // 3: console surface mid
    [76, 86, 110],     // 4: bevel hi
    [18, 20, 30],      // 5: dark slot track
    [136, 148, 174],   // 6: silver lever shade
    [194, 208, 228],   // 7: silver lever mid
    [244, 248, 255],   // 8: silver lever hi
    [232, 46, 58],     // 9: red program lit
    [255, 144, 148],   // 10: red lit core
    [112, 34, 42],     // 11: red unlit
    [48, 212, 98],     // 12: green preview lit
    [162, 255, 188],   // 13: green lit core
    [28, 92, 48],      // 14: green unlit
    [255, 198, 62],    // 15: subtle yellow mode dot
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoBox(x0, y0, z0, x1, y1, z1, fnTop, fnLeft, fnRight) {
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    let px0 = S, px1 = 0, py0 = S, py1 = 0;
    for (const x of xs) for (const y of ys) for (const z of zs) {
      const sx = ox + (x - y), sy = oy + (x + y) * 0.5 - z;
      if (sx < px0) px0 = sx;
      if (sx > px1) px1 = sx;
      if (sy < py0) py0 = sy;
      if (sy > py1) py1 = sy;
    }
    const ix0 = Math.max(2, Math.floor(px0) - 1), ix1 = Math.min(S - 3, Math.ceil(px1) + 1);
    const iy0 = Math.max(2, Math.floor(py0) - 1), iy1 = Math.min(S - 3, Math.ceil(py1) + 1);
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) plot(px, py, tx + ty + z1, fnTop(tx, ty));
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) plot(px, py, x1 + ry + rz, fnRight(ry, rz));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = P32[out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let leverPos = 0, swapped = false;
    if (t < 14) leverPos = t / 13;
    else if (t < 24) { leverPos = 1; swapped = true; }
    else if (t < 38) { leverPos = 1 - (t - 24) / 13; swapped = true; }
    grid.fill(0);
    zbuf.fill(-1e9);

    const x0 = -18, x1 = 18, y0 = -12, y1 = 12, zBase = -10;
    const zSlope = (wy) => 2.5 + ((-wy - y0) / (y1 - y0)) * 5.0;

    // Front-left (+y) and right (+x) wedge sides
    for (let wx = x0; wx <= x1; wx += 0.45) {
      const zt = zSlope(y1);
      for (let wz = zBase; wz <= zt; wz += 0.45) {
        plot(Math.round(ox + (wx - y1)), Math.round(oy + (wx + y1) * 0.5 - wz), wx + y1 + wz,
          wz > zt - 1.2 ? 6 : (wz < zBase + 1.8 ? 5 : 2));
      }
    }
    for (let wy = y0; wy <= y1; wy += 0.45) {
      const zt = zSlope(wy);
      for (let wz = zBase; wz <= zt; wz += 0.45) {
        plot(Math.round(ox + (x1 - wy)), Math.round(oy + (x1 + wy) * 0.5 - wz), x1 + wy + wz,
          wz > zt - 1.2 ? 4 : (wz < zBase + 1.8 ? 5 : 2));
      }
    }

    // Sloped top video switcher control deck
    for (let wy = y0; wy <= y1; wy += 0.42) {
      const wz = zSlope(wy);
      for (let wx = x0; wx <= x1; wx += 0.42) {
        let c = 3;
        if (wy < y0 + 1.4 || wx < x0 + 1.4) c = 4;
        if (wy > y1 - 1.4) c = 6;
        // Seam dividing button bank from T-bar fader section
        if (Math.abs(wx - 7.5) < 0.6 && wy > y0 + 1 && wy < y1 - 1) c = 2;
        // Yellow status indicator dots along back row
        for (let i = 0; i < 4; i++) {
          const bx = -13 + i * 5.8;
          if (Math.abs(wx - bx) < 0.9 && Math.abs(wy - (-8.6)) < 0.8) {
            c = (swapped ? i === 2 : i === 0) ? 15 : 6;
          }
        }
        // Dark vertical slot track for T-bar fader on right
        if (wx >= 11.4 && wx <= 13.4 && wy >= -7.5 && wy <= 8.5) c = 5;
        if ((Math.abs(wx - 9.8) < 0.7 || Math.abs(wx - 15.0) < 0.7) && wy >= -7.5 && wy <= 8.5 && Math.abs(Math.round(wy) % 3) === 0) c = 6;
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz, c);
      }
    }

    // 4 raised square RED Program buttons (back row) & 4 raised GREEN Preview buttons (front row)
    for (let i = 0; i < 4; i++) {
      const bx = -13 + i * 5.8;
      const topLit = swapped ? (i === 2) : (i === 0);
      const botLit = swapped ? (i === 0) : (i === 2);
      const ry = -3.8, rz = zSlope(ry);
      isoBox(bx - 1.9, ry - 2.0, rz, bx + 1.9, ry + 2.0, rz + 1.9,
        (x, y) => (x < bx - 0.8 || y < ry - 0.8 ? (topLit ? 10 : 9) : (topLit ? 9 : 11)),
        () => (topLit ? 9 : 11),
        () => 11
      );
      const gy = 4.6, gz = zSlope(gy);
      isoBox(bx - 1.9, gy - 2.0, gz, bx + 1.9, gy + 2.0, gz + 1.9,
        (x, y) => (x < bx - 0.8 || y < gy - 0.8 ? (botLit ? 13 : 12) : (botLit ? 12 : 14)),
        () => (botLit ? 12 : 14),
        () => 14
      );
    }

    // 3D brushed-silver T-bar fader lever pivoting smoothly forward (+y) -> back (-y)
    const ang = -0.65 + leverPos * 1.3; // negative leans front (+y), positive leans back (-y)
    const pZ = zSlope(0.5);
    const topY = 0.5 - Math.sin(ang) * 10.5;
    const topZ = pZ + Math.cos(ang) * 12.0;
    for (let s = 0; s <= 16; s++) {
      const k = s / 16;
      const wy = 0.5 + (topY - 0.5) * k;
      const wz = pZ + (topZ - pZ) * k;
      for (let wx = 11.7; wx <= 13.1; wx += 0.45) {
        plot(Math.round(ox + (wx - wy)), Math.round(oy + (wx + wy) * 0.5 - wz), wx + wy + wz + 1.0, wx < 12.4 ? 7 : 6);
      }
    }
    // Chunky brushed-silver horizontal T-bar crosspiece grip
    isoBox(8.6, topY - 1.6, topZ - 1.2, 16.2, topY + 1.6, topZ + 1.8,
      (x, y) => (y < topY - 0.3 ? 8 : 7),
      () => 7,
      () => 6
    );

    flush();
    return canvas;
  };
})();
return videomixer_iso;
}
]);
