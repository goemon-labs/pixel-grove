window.pixelBatch("3751-iso",[
function(){
const tumbledryer_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 42],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 249],   // 3: white body light
    [198, 210, 228],   // 4: white body shade
    [156, 171, 196],   // 5: side deep shade
    [120, 134, 158],   // 6: seam / dark steel
    [176, 188, 208],   // 7: silver mid
    [220, 230, 244],   // 8: silver hi
    [40, 48, 68],      // 9: drum dark
    [60, 74, 102],     // 10: drum mid
    [28, 34, 48],      // 11: rubber foot / slot
    [82, 184, 244],    // 12: cloth sky mid
    [146, 222, 255],   // 13: cloth sky hi
    [44, 130, 198],    // 14: cloth sky shade
    [248, 202, 62],    // 15: cloth yellow mid
    [255, 236, 132],   // 16: cloth yellow hi
    [206, 146, 30],    // 17: cloth yellow shade
    [208, 236, 255],   // 18: glass sheen
    [64, 218, 128],    // 19: green led
    [255, 168, 56],    // 20: amber led
    [108, 118, 140],   // 21: dial dark edge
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
        // Top (+z)
        const tx = dx * 0.5 + (dy + z1);
        const ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        // Left (+y, front facing down-left)
        const lx = y1 + dx;
        const lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        // Right (+x, side facing down-right)
        const ry = x1 - dx;
        const rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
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

  // Cabinet bounds (2:1 isometric cube)
  const bx = 16, by = 14, zBot = -19, zTop = 18;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ang = (t / N) * Math.PI * 2;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 4 dark rubber feet under cabinet corners
    const feet = [
      [-bx + 2, -by + 2], [bx - 6, -by + 2],
      [-bx + 2, by - 6], [bx - 6, by - 6]
    ];
    for (const [fx0, fy0] of feet) {
      isoBox(fx0, fy0, zBot - 3, fx0 + 4, fy0 + 4, zBot + 0.5,
        () => 6, () => 11, () => 11);
    }

    // Main cabinet
    const b1x = Math.cos(ang) * 4.4;
    const b1z = Math.sin(ang) * 4.4;
    const b2x = Math.cos(ang + Math.PI) * 4.4;
    const b2z = Math.sin(ang + Math.PI) * 4.4;
    const ledAmber = (t % 12 < 8) ? 20 : 10;

    isoBox(-bx, -by, zBot, bx, by, zTop,
      // Top face (brightest white with subtle beveled edge)
      (x, y) => {
        if (x > bx - 1.5 || y > by - 1.5) return 2;
        if (x < -bx + 1.2 || y < -by + 1.2) return 2;
        if (Math.abs(y - (by - 4)) < 0.7 && x > -bx + 2 && x < bx - 2) return 4;
        if (x > bx - 7 && x < bx - 2 && y > -by + 4 && y < by - 6) return 4;
        return 3;
      },
      // Front-left face (+y): control panel, drawer handle, silver dial, round drum door
      (x, z) => {
        // outer bevel edges
        if (z > zTop - 1.2) return 2;
        if (x < -bx + 1.2) return 2;
        if (z < zBot + 1.2) return 5;
        if (x > bx - 1.2) return 4;
        // bottom plinth seam
        if (Math.abs(z - (zBot + 4.2)) < 0.7 && x > -bx + 1 && x < bx - 1) return 5;
        if (z < zBot + 4.2) return 4;
        // control bar groove
        if (z >= 8.5 && z < 9.6) return 6;
        if (z >= 7.4 && z < 8.5) return 2;
        // control bar region
        if (z >= 9.6) {
          // left drawer pull handle
          if (x >= -13 && x <= -4 && z >= 11 && z <= 15.6) {
            if (z > 14.6 || x < -12) return 5;
            if (z < 11.8 || x > -5) return 2;
            if (Math.abs(z - 13) < 0.7 && x > -11.5 && x < -5.5) return 6;
            return 4;
          }
          // status display with LEDs
          if (x >= -1.5 && x <= 5.5 && z >= 11.5 && z <= 15) {
            if (x >= -0.3 && x <= 1.2 && z >= 12.6 && z <= 14.0) return 19;
            if (x >= 2.6 && x <= 4.1 && z >= 12.6 && z <= 14.0) return ledAmber;
            return 9;
          }
          // round dial spot
          if (Math.hypot(x - 10.5, z - 13.3) <= 3.1) {
            const dd = Math.hypot(x - 10.5, z - 13.3);
            if (dd > 2.3) return 21;
            if (x - 10.5 < 0 && z - 13.3 > 0) return 2;
            if (x - 10.5 < 0.6 && z - 13.3 > -0.6) return 8;
            return 7;
          }
          return 3;
        }
        // round glass drum door centered at (0, -3)
        const dx = x, dz = z + 3.0;
        const d = Math.hypot(dx, dz);
        if (d <= 11.6) {
          if (d >= 8.9) {
            if (dx > 8.6 && Math.abs(dz) < 1.6) return 11;
            if (dx > 7.6 && Math.abs(dz) < 2.5) return 6;
            if (d > 10.7) return (dx - dz > 2) ? 6 : 1;
            if (dx < -3 && dz > 3) return 2;
            if (dx - dz < -4.5) return 8;
            if (dx - dz > 5.5) return 5;
            return 7;
          }
          // interior dark drum + swirling cloth blobs
          let c = d > 7.4 ? 11 : 9;
          const ribA = Math.atan2(dz, dx) - ang;
          if (d > 4.6 && d < 8.1 && Math.cos(ribA * 3) > 0.86) c = 10;

          // sky blue cloth blob
          const d1 = Math.hypot(dx - b1x, dz - b1z);
          const w1 = Math.sin(ang * 2 + Math.atan2(dz - b1z, dx - b1x) * 2) * 0.9;
          if (d1 < 5.0 + w1) {
            if (d1 < 2.2 && dz > b1z - 0.8) c = 13;
            else if (d1 > 3.6 + w1 || dz < b1z - 1.5) c = 14;
            else c = 12;
          }
          // yellow cloth blob opposite
          const d2 = Math.hypot(dx - b2x, dz - b2z);
          const w2 = Math.sin(ang * 2 + Math.atan2(dz - b2z, dx - b2x) * 2 + 1) * 0.9;
          if (d2 < 4.7 + w2) {
            if (d2 < 2.0 && dz > b2z - 0.8) c = 16;
            else if (d2 > 3.4 + w2 || dz < b2z - 1.5) c = 17;
            else c = 15;
          }
          // glass specular arcs
          if (d > 6.2 && d < 7.8 && dx < -0.5 && dz > 0.8 && -dx + dz > 5.2 && -dx + dz < 10.2) {
            c = (-dx + dz > 8.2) ? 2 : 18;
          }
          if (d > 6.4 && d < 7.6 && dx > 3.0 && dz < -2.6 && dx - dz > 7.5 && dx - dz < 10.0) {
            c = 18;
          }
          return c;
        }
        return 3;
      },
      // Right side face (+x): shaded cool grey-white with subtle vents & recessed panel
      (y, z) => {
        if (z > zTop - 1.2) return 4;
        if (y > by - 1.2) return 6;
        if (z < zBot + 1.2) return 6;
        if (Math.abs(z - 9.0) < 0.7) return 6;
        // subtle recessed side stamping
        if (y > -by + 4 && y < by - 4 && z > zBot + 6 && z < 6) {
          if (Math.abs(y - (-by + 4.5)) < 0.8 || Math.abs(y - (by - 4.5)) < 0.8) return 6;
          if (z < zBot + 7 || z > 5) return 6;
        }
        if (z < zBot + 4.2) return 5;
        if (y < -by + 2) return 5;
        // side louvers near bottom-back
        if (y > -by + 5 && y < by - 10 && z > zBot + 9 && z < zBot + 16 && ((Math.round(z) & 1) === 0)) return 6;
        return 4;
      }
    );

    // Protruding 3D silver dial cap on front-left control bar
    isoBox(9.0, by, 11.7, 12.1, by + 2.0, 14.8,
      () => 2,
      (x, z) => (x < 10.2 && z > 13.5 ? 2 : Math.hypot(x - 10.55, z - 13.25) < 1.3 ? 8 : 7),
      () => 6);

    // Protruding 3D subtle door rim ring highlight lip along outer circle
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const lx = Math.cos(a) * 10.5;
      const lz = -3.0 + Math.sin(a) * 10.5;
      const ly = by + 1.2;
      const px = Math.round(ox + (lx - ly));
      const py = Math.round(oy + (lx + ly) * 0.5 - lz);
      const c = Math.sin(a) > 0.35 && Math.cos(a) < 0.25 ? 2 : (Math.sin(a) > -0.2 ? 8 : 7);
      const d = lx + ly + lz;
      plot(px, py, d, c);
      if (Math.sin(a) > -0.4) {
        const px2 = Math.round(ox + (lx - (by + 0.5)));
        const py2 = Math.round(oy + (lx + (by + 0.5)) * 0.5 - lz);
        plot(px2, py2, lx + by + 0.5 + lz, Math.cos(a) > 0.4 ? 5 : 6);
      }
    }

    flush();
    return canvas;
  };
})();
return tumbledryer_iso;
},
function(){
const shoedryer_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 42],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [232, 239, 249],   // 3: white light
    [194, 207, 226],   // 4: white shade
    [150, 166, 192],   // 5: white deep
    [42, 114, 176],    // 6: blue hose deep
    [76, 168, 228],    // 7: blue hose mid
    [138, 214, 255],   // 8: blue hose hi
    [198, 238, 255],   // 9: blue ridge shine
    [28, 52, 86],      // 10: nozzle dark bore
    [255, 134, 62],    // 11: warm orange wave deep
    [255, 186, 112],   // 12: warm orange wave mid
    [255, 228, 178],   // 13: warm orange wave pale
    [230, 48, 56],     // 14: red led on
    [120, 26, 34],     // 15: red led dim
    [255, 152, 148],   // 16: red led hi
    [98, 112, 138],    // 17: vent / button
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 52;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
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
    const roundOk = (u, v, u0, v0, u1, v1) => {
      if (!rad) return true;
      const du = Math.max(0, u0 + rad - u, u - (u1 - rad));
      const dv = Math.max(0, v0 + rad - v, v - (v1 - rad));
      return du * du + dv * dv <= rad * rad;
    };
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        const dx = px - ox, dy = py - oy;
        const tx = dx * 0.5 + (dy + z1), ty = (dy + z1) - dx * 0.5;
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && roundOk(tx, ty, x0, y0, x1, y1)) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && roundOk(lx, lz, x0, z0, x1, z1)) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && roundOk(ry, rz, y0, z0, y1, z1)) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
        }
      }
    }
  }

  function drawSphere3D(wx, wy, wz, r, shadeFn) {
    const cx = ox + (wx - wy);
    const cy = oy + (wx + wy) * 0.5 - wz;
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const rr = dx * dx + dy * dy;
        if (rr > r * r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr / (r * r)));
        const d = wx + wy + wz + nz * r * 1.4;
        plot(Math.round(cx + dx), Math.round(cy + dy), d, shadeFn(dx / r, dy / r, nz));
      }
    }
  }

  function drawNozzle(side) {
    // side = -1 (left-back port sweeping left-up), +1 (right-front port sweeping right-up)
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const spread = 5.4 + u * 12.2 + Math.sin(u * 1.5) * 1.2;
      // Spread along world x-y diagonal so nozzles form a bold V in iso view
      const wx = side * spread * 0.86;
      const wy = -side * spread * 0.42;
      const wz = 3 + u * 20;
      const rad = 3.9 + (u > 0.84 ? (u - 0.84) * 9.5 : 0);
      const rib = i % 3;
      drawSphere3D(wx, wy, wz, rad + (rib === 0 ? 0.55 : 0), (nx, ny) => {
        if (rib === 2) return 6;
        if (rib === 0 && (ny < -0.15 || nx < -0.2)) return 9;
        if (ny < -0.35 && nx < 0.25) return 8;
        if (nx > 0.42 || ny > 0.48) return 6;
        return 7;
      });
    }
    // Blue collar ring where hose enters base
    const bx = side * 4.8, by = -side * 2.3, bz = 2.4;
    drawSphere3D(bx, by, bz, 4.6, (nx, ny) => (ny < -0.2 ? 8 : (nx > 0.3 ? 6 : 7)));

    // Flared nozzle dark bore opening on top
    const tx = side * (5.4 + 12.2 + Math.sin(1.5) * 1.2) * 0.86;
    const ty = -side * (5.4 + 12.2 + Math.sin(1.5) * 1.2) * 0.42;
    const tz = 23.8;
    const cx = ox + (tx - ty);
    const cy = oy + (tx + ty) * 0.5 - tz;
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const dd = Math.hypot(dx / 4.4, dy / 2.6);
        if (dd <= 1.0) {
          plot(Math.round(cx + dx), Math.round(cy + dy), tx + ty + tz + 6, dy < -1 ? 11 : 10);
        }
      }
    }
    return [cx, cy - 2];
  }

  function drawHeatWaves(cx, cy, phase) {
    for (let w = 0; w < 3; w++) {
      const p = (phase + w * 0.33) % 1;
      if (p > 0.88) continue;
      const lift = p * 12;
      const y = Math.round(cy - lift);
      const sway = Math.round(Math.sin(p * Math.PI * 2.5 + w) * 2.4);
      const halfW = Math.round(2.5 + p * 3.8);
      const c = p < 0.32 ? 11 : (p < 0.64 ? 12 : 13);
      for (let dx = -halfW; dx <= halfW; dx++) {
        const arc = Math.round(Math.cos((dx / Math.max(1, halfW)) * 1.4) * 1.5);
        const px = Math.round(cx + sway + dx);
        const py = y - arc;
        if (py >= 4 && px >= 4 && px <= S - 5) {
          setFx(px, py, c);
          if (Math.abs(dx) < halfW - 1 && p < 0.72) setFx(px, py + 1, c === 13 ? 12 : 11);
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
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      data[i] = P32[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 18) < 13;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // Compact rubber feet under base
    const feet = [[-11, -8], [7, -8], [-11, 5], [7, 5]];
    for (const [fx0, fy0] of feet) {
      isoBox(fx0, fy0, -17, fx0 + 4, fy0 + 3, -14, () => 17, () => 10, () => 10);
    }

    // White rounded iso compact base unit
    isoBox(-14, -10, -14, 14, 10, 3,
      // Top face bright white with recessed collar seam
      (x, y) => {
        if (x < -11 || y < -8) return 2;
        if (Math.hypot(x - 5.6, y + 2.7) < 6.2 || Math.hypot(x + 5.6, y - 2.7) < 6.2) return 4;
        if (Math.abs(x) < 11 && Math.abs(y) < 7 && (Math.abs(x) > 10 || Math.abs(y) > 6)) return 4;
        return 3;
      },
      // Front-left face (+y): intake grille, dial button, glowing red LED
      (x, z) => {
        if (z > 1.8) return 2;
        if (z < -12.2) return 5;
        if (x < -12) return 2;
        if (x > 11.5) return 4;
        // Intake grille slots along lower front
        if (z <= -6 && z >= -11 && x >= -10 && x <= 10 && Math.abs(Math.round(x) % 3) === 0) return 17;
        // Center round dial
        const dd = Math.hypot(x, z + 2.2);
        if (dd <= 2.9) return dd < 1.2 ? 4 : (x < 0 && z > -2.2 ? 2 : 5);
        // Red operation lamp on left
        if (x >= -8.8 && x <= -5.8 && z >= -3.8 && z <= -0.8) {
          if (!ledOn) return 15;
          return (x < -7.4 && z > -2.2) ? 16 : 14;
        }
        return 3;
      },
      // Right side face (+x): darker cool shade with side seam
      (y, z) => {
        if (z > 1.8) return 4;
        if (z < -11.5 || y < -8) return 5;
        if (z >= -9 && z <= -4 && Math.abs(Math.round(y) % 4) === 0) return 17;
        return 4;
      },
      2.6
    );

    // Two sky-blue corrugated V-shaped nozzles
    const tipL = drawNozzle(-1);
    const tipR = drawNozzle(1);

    // Alternating gentle warm orange air waves rising from left & right nozzle tips
    drawHeatWaves(tipL[0], tipL[1], u);
    drawHeatWaves(tipR[0], tipR[1], (u + 0.5) % 1);

    flush();
    return canvas;
  };
})();
return shoedryer_iso;
},
function(){
const futondryer_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 24, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [232, 238, 248],   // 3: white light
    [194, 206, 224],   // 4: white shade
    [152, 166, 188],   // 5: white deep
    [232, 202, 158],   // 6: pale wood hi
    [210, 174, 126],   // 7: pale wood mid
    [176, 138, 92],    // 8: pale wood grain
    [136, 102, 62],    // 9: wood deep rim
    [82, 90, 110],     // 10: vent dark
    [44, 50, 66],      // 11: dark slot / foot
    [255, 162, 82],    // 12: warm wind deep
    [255, 202, 136],   // 13: warm wind mid
    [255, 236, 198],   // 14: warm wind pale
    [244, 106, 62],    // 15: led on
    [128, 136, 154],   // 16: hose ring shadow
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 31, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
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
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
        }
      }
    }
  }

  function drawSphere3D(wx, wy, wz, r, shadeFn) {
    const cx = ox + (wx - wy);
    const cy = oy + (wx + wy) * 0.5 - wz;
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const rr = dx * dx + dy * dy;
        if (rr > r * r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr / (r * r)));
        plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + nz * r * 1.4, shadeFn(dx / r, dy / r, nz));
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
    for (let i = 0; i < S * S; i++) data[i] = P32[fx[i] || out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const lift = Math.sin(u * Math.PI * 2) * 2.8;
    const ledPulse = (t % 18) < 12;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // Compact dark rubber feet
    for (const [fx0, fy0] of [[-11, -9], [7, -9], [-11, 6], [7, 6]]) {
      isoBox(fx0, fy0, -19, fx0 + 4, fy0 + 3, -16, () => 10, () => 11, () => 11);
    }

    // Main white & pale-wood box cabinet
    isoBox(-12, -10, -16, 12, 10, 10,
      // Top bright white face with recessed carry handle
      (x, y) => {
        if (x < -10.5 || y < -8.5) return 2;
        if (x >= -5 && x <= 5 && y >= -3 && y <= 1.5) return (y > 0.5 ? 6 : 5);
        return 3;
      },
      // Front-left face (+y): pale wood grain decorative inset panel + buttons + warm LED
      (x, z) => {
        if (z > 8.7 || x < -10.7) return 2;
        if (z < -14.5) return 5;
        if (x > 10.7) return 4;
        // Top button row & warm orange LED
        if (z >= 4.2 && z <= 6.2) {
          if (x >= 5 && x <= 7.8) return ledPulse ? 15 : 12;
          if (x >= -7 && x <= 2 && ((Math.floor(x + 7) % 3) < 2)) return 10;
        }
        // Decorative pale wood grain panel
        if (x >= -8.5 && x <= 8.5 && z >= -11 && z <= 2.2) {
          if (z > 1.2 || x < -7.5) return 6;
          if (z < -10.0 || x > 7.5) return 9;
          const gz = Math.round(z) + (Math.round(x * 0.75));
          if (Math.abs(gz) % 4 === 0) return 8;
          if ((Math.round(z) + 12) % 5 === 1 && x < 5) return 6;
          return 7;
        }
        return 3;
      },
      // Right side face (+x): shaded panel with hose port collar
      (y, z) => {
        if (z > 8.7) return 4;
        if (z < -14.5 || y < -8.5) return 5;
        if (Math.hypot(y, z + 3) < 5.6) return 5;
        return 4;
      }
    );

    // Hose collar extending out right side (+x)
    isoBox(11.5, -4.5, -7.5, 14.5, 4.5, 1.5,
      () => 3, () => 4, () => 5);

    // Thick white corrugated flexible hose sweeping right and tilting upward
    const steps = 24;
    let tipX = 24, tipY = 0, tipZ = 9;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = 12.5 + k * 17.0;
      const wy = -k * 5.2;
      const wz = -2.5 + Math.sin(k * 1.65) * 7.0 + k * (9.2 + lift);
      const rad = k > 0.84 ? 4.4 + (k - 0.84) * 9.0 : 4.0;
      const rib = i % 3;
      drawSphere3D(wx, wy, wz, rad + (rib === 0 ? 0.55 : 0), (nx, ny) => {
        if (rib === 2) return 16;
        if (ny < -0.35 && nx < 0.3) return 2;
        if (ny > 0.42 || nx > 0.42) return 5;
        if (rib === 1) return 4;
        return 3;
      });
      if (i === steps) { tipX = wx; tipY = wy; tipZ = wz; }
    }

    // Flared nozzle bore opening facing upper-right
    const ncx = ox + (tipX - tipY) + 2;
    const ncy = oy + (tipX + tipY) * 0.5 - tipZ;
    for (let dy = -5; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 2.6, dy / 4.4) <= 1.0) {
          plot(Math.round(ncx + dx), Math.round(ncy + dy), tipX + tipY + tipZ + 10,
            dx >= 1 ? 12 : (dy < -1 ? 2 : 10));
        }
      }
    }

    // Warm orange wind particles drifting out and up from nozzle
    for (let p = 0; p < 8; p++) {
      const phase = (u + p * 0.125) % 1;
      const px = Math.round(ncx + 2 + phase * 9 + (p % 2));
      const py = Math.round(ncy - phase * 10 - (p % 3) * 1.1 + Math.sin(phase * 6.28 + p) * 1.4);
      if (px > S - 6 || py < 6) continue;
      const c = phase < 0.35 ? 15 : (phase < 0.7 ? 12 : 13);
      setFx(px, py, c);
      if (phase < 0.75) {
        setFx(px + 1, py, phase < 0.45 ? 12 : 13);
        if (p % 2 === 0 && phase < 0.55) setFx(px, py - 1, 14);
      }
    }

    flush();
    return canvas;
  };
})();
return futondryer_iso;
},
function(){
const automatedfeeder_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 248],   // 3: white light
    [194, 206, 224],   // 4: white shade
    [152, 166, 188],   // 5: white deep
    [206, 232, 248],   // 6: tank glass tint
    [158, 202, 228],   // 7: tank glass shade
    [122, 72, 34],     // 8: kibble dark
    [168, 102, 46],    // 9: kibble mid
    [214, 148, 76],    // 10: kibble hi
    [118, 130, 152],   // 11: silver deep
    [176, 190, 210],   // 12: silver mid
    [224, 234, 246],   // 13: silver hi
    [42, 48, 66],      // 14: chute dark
    [66, 208, 140],    // 15: led green
    [82, 174, 224],    // 16: button cyan
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 44, oy = 50;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function isoCyl(cx, cy, z0, z1, r0, r1, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    const maxR = Math.max(r0, r1) + 1;
    const syTop = oy + (cx + cy) * 0.5 - z1 - maxR * 0.55;
    const syBot = oy + (cx + cy) * 0.5 - z0 + maxR * 0.55;
    const ix0 = Math.max(2, Math.floor(scx - maxR - 1));
    const ix1 = Math.min(S - 3, Math.ceil(scx + maxR + 1));
    const iy0 = Math.max(2, Math.floor(syTop - 1));
    const iy1 = Math.min(S - 3, Math.ceil(syBot + 1));

    for (let z = z0; z <= z1; z += 0.45) {
      const k = (z1 === z0) ? 0 : (z - z0) / (z1 - z0);
      const r = r0 + (r1 - r0) * k;
      const ry = r * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const sy = Math.round(yc + v * ry);
        const wx = cx + (u + v) * r * 0.707;
        const wy = cy + (v - u) * r * 0.707;
        plot(x, sy, wx + wy + z, fnSide(u, k, z));
        if (z + 0.45 > z1) {
          // ensure clean rim seam
          plot(x, Math.round(yc + v * ry - 0.5), wx + wy + z + 0.1, fnSide(u, 1, z1));
        }
      }
    }
    if (fnTop) {
      const ry = r1 * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z1;
      for (let py = Math.max(iy0, Math.floor(yc - ry - 1)); py <= Math.min(iy1, Math.ceil(yc + ry + 1)); py++) {
        for (let px = ix0; px <= ix1; px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1);
          const wy = (dy + z1) - dx * 0.5;
          const rx = wx - cx, ryw = wy - cy;
          const d = Math.hypot(rx, ryw);
          if (d <= r1) {
            plot(px, py, wx + wy + z1 + 0.15, fnTop(rx / Math.max(0.001, r1), ryw / Math.max(0.001, r1), d / Math.max(0.001, r1)));
          }
        }
      }
    }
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
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
        }
      }
    }
  }

  function drawPellet(wx, wy, wz) {
    const px = Math.round(ox + (wx - wy));
    const py = Math.round(oy + (wx + wy) * 0.5 - wz);
    const d = wx + wy + wz + 14;
    plot(px, py, d, 10);
    plot(px + 1, py, d, 9);
    plot(px, py + 1, d, 9);
    plot(px + 1, py + 1, d, 8);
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
    const shift = Math.sin(u * Math.PI * 2) * 0.9;
    const ledOn = (t % 12) < 8;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Protruding round silver feeding bowl sitting forward-left (+y)
    isoCyl(0, 12.5, -19, -12, 13.5, 16.5,
      (u0, k) => {
        if (k > 0.88) return u0 < 0 ? 2 : 13;
        if (u0 < -0.45) return k > 0.45 ? 2 : 13;
        if (u0 > 0.45 || k < 0.22) return 11;
        return 12;
      },
      (rx, ry, d) => {
        if (d > 0.80) return (rx < -0.2 || ry > 0.2) ? 2 : (rx > 0.45 ? 11 : 13);
        // kibble mound inside bowl
        if (d < 0.56) {
          const h = ((Math.round(rx * 11) * 5 + Math.round(ry * 13) * 9) % 5 + 5) % 5;
          return h === 0 && d < 0.42 ? 10 : (h > 3 ? 8 : 9);
        }
        return ry < 0 ? 11 : 12;
      }
    );

    // 2. Rounded white vertical dispenser tower base
    isoCyl(0, -3.5, -15, 7, 13.5, 12.0,
      (u0, k) => {
        if (k > 0.92) return 5;
        // Front control button & green LED facing down-left
        const frontAng = u0 + 0.52;
        if (Math.abs(frontAng) < 0.14 && k >= 0.65 && k <= 0.78) return 16;
        if (Math.abs(frontAng) < 0.14 && k >= 0.48 && k <= 0.56) return ledOn ? 15 : 14;
        // Dark dispensing chute opening at bottom front
        if (Math.abs(frontAng) < 0.34 && k >= 0.04 && k <= 0.38) {
          return k > 0.31 ? 1 : 14;
        }
        if (u0 < -0.42) return 2;
        if (u0 > 0.52) return 5;
        if (u0 > 0.18) return 4;
        return 3;
      },
      (rx, ry, d) => (d > 0.88 ? 4 : 3)
    );

    // 3. Clear cylindrical glass food tank with brown kibble pellets inside
    isoCyl(0, -3.5, 7, 25, 11.4, 11.4,
      (u0, k) => {
        const wave = Math.sin((u0 + 1) * 3.1 + shift) * 0.08;
        const fill = 0.62 + wave;
        // Crisp glass highlight strip on left
        if (u0 > -0.78 && u0 < -0.58) return 2;
        if (k <= fill) {
          const cell = ((Math.round((u0 + 1) * 14 + shift) * 7 + Math.round(k * 20) * 13) % 11 + 11) % 11;
          if (cell < 3 && k > 0.15) return 10;
          if (cell > 7 || u0 > 0.45 || k < 0.14) return 8;
          return 9;
        }
        if (Math.abs(u0) > 0.72) return 7;
        return 6;
      },
      (rx, ry, d) => (d < 0.85 ? 6 : 2)
    );

    // 4. White snap-on top lid & small handle knob
    isoCyl(0, -3.5, 25, 29, 12.6, 11.0,
      (u0, k) => (k < 0.25 ? 4 : (u0 < -0.35 ? 2 : (u0 > 0.45 ? 5 : 3))),
      (rx, ry, d) => (d > 0.88 ? 4 : (rx < -0.2 ? 2 : 3))
    );
    isoBox(-2, -5.5, 29, 2, -1.5, 31.2, () => 2, () => 3, () => 4);

    // 5. Three brown food pellets dropping sequentially out of chute into bowl
    for (let k = 0; k < 3; k++) {
      const p = (u + k * 0.24) % 1;
      if (p > 0.58) continue;
      const kp = p / 0.58;
      const wx = -2 + k * 2 + Math.sin(kp * 3.14) * (k - 1) * 1.4;
      const wy = 9.0 + kp * 3.8;
      let wz = -6.0 - kp * kp * 7.8;
      if (kp > 0.84) wz += Math.sin(((kp - 0.84) / 0.16) * Math.PI) * 2.0;
      drawPellet(wx, wy, wz);
    }

    flush();
    return canvas;
  };
})();
return automatedfeeder_iso;
},
function(){
const smartlock_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [16, 16, 30],      // 1: outline
    [32, 36, 50],      // 2: matte black body deep
    [48, 54, 72],      // 3: body mid
    [72, 82, 106],     // 4: body bevel hi
    [108, 120, 148],   // 5: chamfer crisp hi
    [118, 130, 152],   // 6: silver deep
    [176, 190, 212],   // 7: silver mid
    [224, 234, 248],   // 8: silver hi
    [255, 255, 255],   // 9: pure white spark
    [24, 96, 186],     // 10: blue ring dim
    [52, 174, 255],    // 11: blue ring mid
    [138, 224, 255],   // 12: blue ring bright
    [20, 24, 34],      // 13: dark groove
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
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
        }
      }
    }
  }

  function ease(x) {
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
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
    grid.fill(0);
    zbuf.fill(-1e9);

    let ringSweep = 0, ringGlow = 0, turnAng = 0;
    if (t < 16) {
      ringSweep = t / 15; ringGlow = 1;
    } else if (t < 24) {
      ringSweep = 1; ringGlow = 1;
      turnAng = ease((t - 16) / 7) * (Math.PI / 2);
    } else if (t < 33) {
      ringSweep = 1;
      ringGlow = 0.75 + 0.25 * Math.sin(((t - 24) / 9) * Math.PI);
      turnAng = Math.PI / 2;
    } else {
      ringSweep = Math.max(0, 1 - (t - 33) / 14);
      ringGlow = 1 - (t - 33) / 15;
      turnAng = ease(1 - (t - 33) / 14) * (Math.PI / 2);
    }

    const bx = 14, by = 7.5, z0 = -25, z1 = 23;

    // Main matte-black vertical rounded iso smartlock body
    isoBox(-bx, -by, z0, bx, by, z1,
      // Top bevel face (brightest dark-slate sheen)
      (x, y) => {
        if (x < -bx + 1.5 || y > by - 1.5) return 5;
        return 4;
      },
      // Front-left face (+y): sensor bar, glowing blue ring, silver bezel, recessed dish
      (x, z) => {
        if (z > z1 - 1.4 || x < -bx + 1.4) return 5;
        if (z > z1 - 2.6 || x < -bx + 2.6) return 4;
        if (z < z0 + 2.0 || x > bx - 1.8) return 2;
        // upper metallic line & LED
        if (Math.abs(z - 16.5) < 0.8 && x >= -6.5 && x <= 6.5) return x < 0 ? 4 : 2;
        if (Math.abs(z - 13.5) < 1.1 && Math.abs(x) < (ringGlow > 0.25 ? 2.2 : 1.0)) {
          return ringGlow > 0.7 ? 12 : (ringGlow > 0.25 ? 11 : 10);
        }
        // circular blue light ring & silver bezel centered at (0, -2.5)
        const dx = x, dz = z + 2.5;
        const d = Math.hypot(dx, dz);
        if (d <= 12.6) {
          if (d >= 10.0) {
            let ang = Math.atan2(dx, dz);
            if (ang < 0) ang += Math.PI * 2;
            const frac = ang / (Math.PI * 2);
            if (frac <= ringSweep && ringGlow > 0.05) {
              const dl = Math.abs(frac - ringSweep);
              if (dl < 0.09 && t < 16) return 9;
              if (dl < 0.20 || ringGlow > 0.85) return 12;
              return ringGlow > 0.5 ? 11 : 10;
            }
            return 13;
          }
          if (d >= 8.0) {
            if (dx - dz < -8) return 9;
            if (dx - dz < -3.5) return 8;
            if (dx - dz > 4.5) return 6;
            return 7;
          }
          return d > 7.0 ? 13 : (dx - dz < -1.5 ? 3 : 2);
        }
        return 3;
      },
      // Shaded right side face (+x) with mounting seam
      (y, z) => {
        if (z > z1 - 1.5) return 4;
        if (Math.abs(y - (-by + 2.5)) < 0.7) return 13;
        return y < 0 ? 13 : 2;
      },
      3.5
    );

    // 3D raised rotating thumbturn knob handle bar protruding forward (+y) from front-left face
    const ca = Math.cos(turnAng), sa = Math.sin(turnAng);
    const knobLayer = (yFront, isSide) => {
      const cx = ox - yFront;
      const cy = oy + yFront * 0.5 + 2.5;
      for (let py = Math.floor(cy - 14); py <= Math.ceil(cy + 14); py++) {
        for (let px = Math.floor(cx - 14); px <= Math.ceil(cx + 14); px++) {
          const lx = yFront + (px - ox);
          const lz = (lx + yFront) * 0.5 - (py - oy) + 2.5;
          // Rotate local face coords (lx, lz) by turnAng
          const rx = lx * ca - lz * sa;
          const rz = lx * sa + lz * ca;
          if (Math.abs(rz) <= 7.6 && Math.abs(rx) <= 2.9) {
            const cap = Math.abs(rz) > 5.8 && Math.hypot(rx, Math.abs(rz) - 5.8) > 2.8;
            if (cap) continue;
            let c;
            if (isSide) {
              c = (lx - lz > 2) ? 6 : (lx < -1 || lz > 2 ? 8 : 7);
            } else {
              c = 3;
              if (Math.abs(rx) > 2.0 || Math.abs(rz) > 6.6) c = (lx - lz < 0) ? 8 : 6;
              else if (rx < -0.7) c = 4;
              else if (rx > 1.0) c = 2;
              if (Math.abs(rx) <= 0.7 && Math.abs(rz) <= 5.0) c = 7;
              if (Math.abs(rx) <= 0.5 && rz > 0.8 && rz < 4.5) c = 9;
              if (Math.hypot(rx, rz - 5.2) < 0.9) c = 12;
            }
            plot(px, py, lx + yFront + (lz - 2.5) + (isSide ? 0 : 0.4), c);
          }
        }
      }
    };
    knobLayer(by + 1.0, true);
    knobLayer(by + 2.0, true);
    knobLayer(by + 3.0, true);
    knobLayer(by + 3.8, false);

    flush();
    return canvas;
  };
})();
return smartlock_iso;
},
function(){
const dehumidifier_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 249],   // 3: white light
    [194, 207, 226],   // 4: white shade
    [148, 162, 186],   // 5: white deep
    [42, 48, 66],      // 6: dark vent / inner groove
    [76, 86, 108],     // 7: handle / bezel
    [52, 152, 218],    // 8: water deep
    [102, 198, 248],   // 9: water mid
    [176, 232, 255],   // 10: water crest / hi
    [214, 240, 255],   // 11: tank glass tint
    [72, 224, 178],    // 12: cyan-green led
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
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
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
    const u = t / N;
    const open = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    grid.fill(0);
    zbuf.fill(-1e9);

    const bx = 13.5, by = 10.5, zBot = -23, zTop = 19;

    // Slim dark base feet
    for (const [fx0, fy0] of [[-bx + 1.5, -by + 1.5], [bx - 5.5, -by + 1.5], [-bx + 1.5, by - 5.5], [bx - 5.5, by - 5.5]]) {
      isoBox(fx0, fy0, zBot - 2.5, fx0 + 4, fy0 + 4, zBot + 0.5, () => 7, () => 6, () => 6);
    }

    // Tall slim white dehumidifier cabinet
    const sheenPos = -8 + ((u * 14) % 14);
    isoBox(-bx, -by, zBot, bx, by, zTop,
      // Top face with dark exhaust opening behind hinged louver vane
      (x, y) => {
        if (x > -bx + 2.5 && x < bx - 2.5 && y > -by + 2.5 && y < 3.5) {
          if (Math.abs(y - (-by + 5.5)) < 0.7 || Math.abs(y - (-by + 8.5)) < 0.7) return 7;
          return 6;
        }
        if (y > by - 1.5 || x < -bx + 1.5) return 2;
        return 3;
      },
      // Front-left face (+y): LED control strip, seam, transparent water tank with swaying water
      (x, z) => {
        if (z > zTop - 1.2 || x < -bx + 1.2) return 2;
        if (z < zBot + 1.2) return 5;
        if (x > bx - 1.2) return 4;
        // Upper tank separation groove
        if (Math.abs(z + 1.2) < 0.6) return 5;
        if (z >= -0.6 && z < 0.5) return 2;
        // Control panel dots & cyan-green LED near top front
        if (z >= 10 && z <= 12 && x >= -8.5 && x <= 8.5) return z > 11 ? 4 : 3;
        if (z >= 13.5 && z <= 15.2) {
          if (x >= -7 && x <= -4.5) return 12;
          if (Math.abs(x + 1) < 0.9 || Math.abs(x - 3.5) < 0.9 || Math.abs(x - 7) < 0.9) return 7;
        }
        // Lower transparent water tank cutout
        if (x >= -9.8 && x <= 9.8 && z >= -19.5 && z <= -3.2) {
          if (z > -4.2 || x < -8.9) return 7;
          if (z < -18.5 || x > 8.9) return 5;
          const wave = Math.sin((x + 10) * 0.42 + u * Math.PI * 4) * 1.15;
          const surf = -10.5 + wave;
          let c;
          if (z <= surf) {
            if (Math.abs(z - surf) < 1.1) c = 10;
            else if (z > -14.8) c = 9;
            else c = 8;
          } else {
            c = x > 6.5 ? 4 : 11;
          }
          // Moving diagonal sheen band
          if (Math.abs((x - sheenPos) - (z + 11) * 0.5) < 1.15 && z > -18.2 && z < -4.4) {
            c = z > surf ? 2 : 10;
          }
          // Right-edge gauge ticks
          if (x > 7.2 && x < 8.6 && (Math.abs(z + 7) < 0.6 || Math.abs(z + 11) < 0.6 || Math.abs(z + 15) < 0.6)) c = 7;
          return c;
        }
        return 3;
      },
      // Right side face (+x): shaded cool side + carry recess + tank pull seam
      (y, z) => {
        if (z > zTop - 1.2) return 4;
        if (z < zBot + 1.2 || y < -by + 1.2) return 5;
        if (Math.abs(z + 1.2) < 0.6) return 7;
        if (z >= 4 && z <= 13 && y >= -4 && y <= 2) return 5;
        if (z >= -18 && z <= -2 && Math.abs(y) < 0.8) return 7;
        return 4;
      }
    );

    // Hinged top louver flap rotating cleanly open from zTop upward
    const vaneAng = open * 1.12; // 0 = flat closed, 1.12 = tilted open
    const vLen = 11.2;
    const hY = -by + 2.8, hZ = zTop + 0.3;
    for (let s = 0; s <= 24; s++) {
      const k = s / 24;
      const ly = hY + Math.cos(vaneAng) * (k * vLen);
      const lz = hZ + Math.sin(vaneAng) * (k * vLen);
      for (let wx = -bx + 2.5; wx <= bx - 2.5; wx += 0.45) {
        const px = Math.round(ox + (wx - ly));
        const py = Math.round(oy + (wx + ly) * 0.5 - lz);
        let c = k < 0.14 || k > 0.9 ? 2 : (k < 0.55 ? 3 : 4);
        if (open > 0.3 && k > 0.2 && k < 0.85 && Math.abs(Math.round(wx) % 5) === 0) c = 5;
        plot(px, py, wx + ly + lz + 1.2, c);
        plot(px, py + 1, wx + ly + lz + 0.6, 5);
      }
    }

    flush();
    return canvas;
  };
})();
return dehumidifier_iso;
},
function(){
const circulator_iso = (() => {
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
    [32, 36, 50],      // 2: matte black base deep
    [52, 58, 76],      // 3: black housing mid
    [82, 92, 118],     // 4: black highlight
    [122, 134, 162],   // 5: rim specular / grille hi
    [22, 26, 38],      // 6: deep cage interior
    [152, 166, 192],   // 7: blade silver mid
    [206, 218, 238],   // 8: blade silver hi
    [92, 102, 126],    // 9: blade shade
    [62, 196, 248],    // 10: cyan power dot
    [255, 255, 255],   // 11: crisp dot highlight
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

  function isoCyl(cx, cy, z0, z1, r0, r1, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    const maxR = Math.max(r0, r1) + 1;
    for (let z = z0; z <= z1; z += 0.45) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const r = r0 + (r1 - r0) * k;
      const ry = r * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const sy = Math.round(yc + v * ry);
        const wx = cx + (u + v) * r * 0.707;
        const wy = cy + (v - u) * r * 0.707;
        plot(x, sy, wx + wy + z, fnSide(u, k));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1;
      const ry = r1 * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r1 - 1); px <= Math.ceil(scx + r1 + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const rx = wx - cx, ryw = wy - cy, d = Math.hypot(rx, ryw);
          if (d <= r1) plot(px, py, wx + wy + z1 + 0.15, fnTop(rx / r1, ryw / r1, d / r1));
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

  // Transform point in head-local coords (u=right, v=up, w=forward out of grille)
  // Head tilts upward slightly (pitch ~0.35 rad) and oscillates yaw around vertical z-axis
  function headProj(u, v, w, yaw, pitch, hx, hy, hz) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    // Tilt around local right axis (u)
    const v1 = v * cp + w * sp;
    const w1 = -v * sp + w * cp;
    // Facing down-left (+y) by default, rotated by yaw around z
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    // Basis in world (x, y, z): right = (1, 0, 0), forward = (0, 1, 0)
    const wx = hx + u * cy + w1 * sy;
    const wy = hy - u * sy + w1 * cy;
    const wz = hz + v1;
    return [ox + (wx - wy), oy + (wx + wy) * 0.5 - wz, wx + wy + wz];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const yaw = Math.sin(u * Math.PI * 2) * 0.48;
    const pitch = 0.28; // angled slightly upward
    const bladeAng = u * Math.PI * 8;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Round matte-black pedestal base
    isoCyl(0, 0, -21, -15, 18.0, 16.5,
      (u0, k) => (k < 0.2 ? 6 : (u0 < -0.35 ? 3 : 2)),
      (rx, ry, d) => {
        if (d > 0.88) return 2;
        if (ry > 0.42 && Math.abs(rx) < 0.14) return 10;
        if (ry > 0.42 && (Math.abs(rx + 0.36) < 0.1 || Math.abs(rx - 0.36) < 0.1)) return 5;
        if (rx < -0.15 && ry < 0.1) return 4;
        return 3;
      }
    );

    // 2. Stout neck stalk
    isoCyl(0, 0, -15, -5, 4.8, 4.2,
      (u0) => (u0 < -0.3 ? 4 : (u0 > 0.4 ? 2 : 3)), null);

    // 3. Pivoting U-shaped yoke cradle supporting drum head
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (let s = -1; s <= 1; s += 2) {
      for (let k = 0; k <= 24; k++) {
        const q = k / 24;
        const lu = s * (6 + q * 13.5);
        const lv = -16 + Math.pow(q, 0.72) * 20;
        const [px, py, d] = headProj(lu, lv, 0, yaw, 0, 0, 0, 8);
        const c = s === -1 ? 4 : 2;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            plot(Math.round(px + dx), Math.round(py + dy), d, c);
          }
        }
      }
    }
    // bottom crossbar of yoke
    for (let lu = -8; lu <= 8; lu += 0.5) {
      const [px, py, d] = headProj(lu, -16, 0, yaw, 0, 0, 0, 8);
      plot(Math.round(px), Math.round(py), d, 3);
      plot(Math.round(px), Math.round(py + 1), d - 0.1, 2);
    }

    // 4. Barrel drum cylinder body (back motor shell -> front bezel ring)
    const R = 17.8;
    const stepsW = 28;
    for (let iw = 0; iw <= stepsW; iw++) {
      const kw = iw / stepsW;
      const lw = -10.5 + kw * 16.5;
      const rad = R * (kw < 0.25 ? 0.76 + kw * 0.96 : 1.0);
      for (let a = 0; a < Math.PI * 2; a += 0.045) {
        const lu = Math.cos(a) * rad;
        const lv = Math.sin(a) * rad;
        const [px, py, d] = headProj(lu, lv, lw, yaw, pitch, 0, 0, 9.5);
        let c = 3;
        if (lv > 0.35 * rad && lu < 0.3 * rad) c = kw > 0.8 ? 5 : 4;
        else if (lv < -0.35 * rad || lu > 0.45 * rad) c = 2;
        if (kw > 0.82 && kw < 0.96) c = (lv > 0.2 * rad && lu < 0.2 * rad) ? 5 : (lv < -0.4 * rad ? 2 : 4);
        plot(Math.round(px), Math.round(py), d, c);
      }
    }
    // Back cap disc
    for (let lv = -14; lv <= 14; lv += 0.7) {
      for (let lu = -14; lu <= 14; lu += 0.7) {
        if (lu * lu + lv * lv > 13.5 * 13.5) continue;
        const [px, py, d] = headProj(lu, lv, -10.5, yaw, pitch, 0, 0, 9.5);
        plot(Math.round(px), Math.round(py), d, lv > 2 ? 3 : 2);
      }
    }

    // 5. Recessed dark drum cavity + 3 spinning silver blades + radial grille guard
    const fw = 5.6;
    for (let lv = -R; lv <= R; lv += 0.45) {
      for (let lu = -R; lu <= R; lu += 0.45) {
        const dd = Math.hypot(lu, lv) / R;
        if (dd > 1.0) continue;
        const [px, py, d] = headProj(lu, lv, fw, yaw, pitch, 0, 0, 9.5);
        // Bezel rim
        if (dd >= 0.84) {
          let c = 3;
          if (lv > 0.25 * R && lu < 0.25 * R) c = 5;
          else if (lv - lu > 0.2 * R) c = 4;
          else if (lu - lv > 0.5 * R) c = 2;
          plot(Math.round(px), Math.round(py), d + 0.5, c);
          continue;
        }
        // Dark cage interior
        let c = 6;
        let zOff = -1.8;
        // 3 spinning blades inside
        const ang = Math.atan2(lv, lu);
        for (let b = 0; b < 3; b++) {
          let da = ang - (bladeAng + b * (Math.PI * 2 / 3));
          da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          const bw = 0.26 + dd * 0.34;
          if (dd > 0.14 && dd < 0.82 && Math.abs(da) < bw) {
            c = da < -0.05 ? 8 : (da > 0.14 ? 9 : 7);
            zOff = -0.6;
          }
        }
        // Front spiral/radial grille ribs overlaying blades
        const spokeA = ang + Math.sin(dd * 2.4) * 0.24;
        const spokes = Math.abs(Math.sin(spokeA * 6));
        const ringHit = Math.abs(dd - 0.56) < 0.055 || Math.abs(dd - 0.32) < 0.045;
        if (spokes < 0.11 || ringHit) {
          c = (lv - lu > 0 && dd > 0.3) ? 4 : 3;
          zOff = 0.4;
        }
        // Center circular hub cap
        if (dd < 0.22) {
          c = (lu < -0.04 * R && lv > 0.04 * R) ? 5 : (dd < 0.14 ? 4 : 2);
          if (Math.hypot(lu + 0.9, lv - 0.9) < 0.9) c = 11;
          zOff = 0.8;
        }
        plot(Math.round(px), Math.round(py), d + zOff, c);
      }
    }

    flush();
    return canvas;
  };
})();
return circulator_iso;
},
function(){
const oilheater_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: outline
    [255, 255, 255],   // 2: pure white
    [234, 240, 248],   // 3: fin light
    [196, 208, 224],   // 4: fin shade
    [152, 166, 188],   // 5: fin deep groove
    [118, 130, 152],   // 6: seam shadow
    [34, 38, 52],      // 7: caster wheel dark
    [66, 74, 96],      // 8: wheel bracket
    [236, 48, 56],     // 9: red lamp on
    [146, 30, 38],     // 10: red lamp dim
    [255, 162, 156],   // 11: red lamp hi
    [255, 174, 92],    // 12: heat shimmer deep
    [255, 212, 152],   // 13: heat shimmer mid
    [255, 238, 202],   // 14: heat shimmer pale
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 48;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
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
        if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1 && ok(tx, ty, x0, y0, x1, y1)) {
          plot(px, py, tx + ty + z1, fnTop(tx, ty));
        }
        const lx = y1 + dx, lz = (lx + y1) * 0.5 - dy;
        if (lx >= x0 && lx <= x1 && lz >= z0 && lz <= z1 && ok(lx, lz, x0, z0, x1, z1)) {
          plot(px, py, lx + y1 + lz, fnLeft(lx, lz));
        }
        const ry = x1 - dx, rz = (x1 + ry) * 0.5 - dy;
        if (ry >= y0 && ry <= y1 && rz >= z0 && rz <= z1 && ok(ry, rz, y0, z0, y1, z1)) {
          plot(px, py, x1 + ry + rz, fnRight(ry, rz));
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
    for (let i = 0; i < S * S; i++) data[i] = P32[fx[i] || out[i]];
    ctx.putImageData(img, 0, 0);
  }

  function drawCaster(cx) {
    // Horizontal cross bracket across y
    isoBox(cx - 1.5, -10.5, -17.5, cx + 1.5, 10.5, -15.5, () => 8, () => 8, () => 7);
    // Front & back tiny caster wheels
    for (const wy of [-8.5, 8.5]) {
      isoBox(cx - 2.0, wy - 1.6, -21.5, cx + 2.0, wy + 1.6, -17.2,
        () => 8, () => 7, () => 7, 1.0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const lampBright = (t % 18) < 12;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Two caster wheel brackets underneath front & back ends
    drawCaster(-18.5);
    drawCaster(15.0);

    // 2. Inner horizontal oil pipe bridges connecting all 8 fins
    isoBox(-17, -2.5, -12, 20, 2.5, -9, () => 6, () => 6, () => 6);
    isoBox(-17, -2.5, 8, 20, 2.5, 11, () => 6, () => 6, () => 6);

    // 3. Control housing column on -x end (facing left-down toward viewer)
    isoBox(-23.5, -8.5, -16, -15.2, 8.5, 16,
      // Top cap bright white
      (x, y) => (x < -22 || y > 7 ? 2 : 3),
      // Front-left side panel (+y)
      (x, z) => (z > 14.5 ? 2 : (z < -14 ? 5 : (x < -22 ? 2 : 3))),
      // End face hidden mostly behind fin 0, only inner seam shows
      () => 6,
      1.2
    );
    // Control column controls placed on the front-left (+y) & exposed top-front face (-x? Wait: -x is hidden; place controls on the +y front-left face!)
    // Actually let's orient the radiator along +y -> wait: control box at y = +14..+22 faces us on BOTH front sides!
    // Wait: right now our fins run along +x (from -14 to +22) and control box is at -x (-23..-15). In 2:1 iso:
    // Moving +x goes down-right, moving +y goes down-left. So control box at -x is at upper-left, showing its +y face (lit mid) clearly!
    // Let's put the recessed handle, dial, and red heating lamp squarely on its +y front-left face so they are super visible!
    for (let z = -16; z <= 16; z += 0.45) {
      for (let x = -23.5; x <= -15.2; x += 0.45) {
        const y = 8.5;
        const px = Math.round(ox + (x - y));
        const py = Math.round(oy + (x + y) * 0.5 - z);
        const d = x + y + z + 0.3;
        // Handle slot cutout
        if (x >= -21.2 && x <= -17.5 && z >= 8 && z <= 12.2) {
          plot(px, py, d, 7);
          continue;
        }
        // Thermostat dial knob
        const dd = Math.hypot(x + 19.3, z - 0.5);
        if (dd <= 2.6) {
          plot(px, py, d, x + 19.3 - z < -0.5 ? 5 : 8);
          continue;
        }
        // Glowing red heating lamp
        if (x >= -20.8 && x <= -17.8 && z >= -8.5 && z <= -5.5) {
          plot(px, py, d, lampBright ? ((x < -19.5 && z > -7.0) ? 11 : 9) : 10);
          continue;
        }
        if (x > -16.2) plot(px, py, d, 6);
      }
    }

    // 4. Eight distinct vertical fluted white oil fins along +x axis
    for (let f = 0; f < 8; f++) {
      const fx0 = -13.6 + f * 4.7;
      const fx1 = fx0 + 3.2;
      isoBox(fx0, -8.5, -16, fx1, 8.5, 16,
        // Top cap bright white highlight
        (x, y) => (x < fx0 + 1.4 || y > 7 ? 2 : 3),
        // Left-front narrow fluted edge (+y)
        (x, z) => {
          if (z > 14.4) return 2;
          if (z < -14) return 5;
          if (x < fx0 + 1.1) return 2;
          if (x > fx1 - 0.9) return 5;
          return 3;
        },
        // Right broad fin face (+x): cool shaded with 2 horizontal oil rib creases
        (y, z) => {
          if (z > 14.4) return 3;
          if (z < -14) return 5;
          if (Math.abs(z - 4.5) < 0.9 || Math.abs(z + 5.5) < 0.9) return 5;
          if (y > 6.5) return 5;
          if (y < -6.5) return 3;
          return 4;
        },
        1.2
      );
    }

    // 5. Warm pale-orange shimmering heat haze rising from gaps between the 8 fins
    for (let g = 0; g < 6; g++) {
      const gx = -11.5 + g * 5.4;
      const gy = 0;
      const gz = 17.5;
      const scx = ox + (gx - gy);
      const scy = oy + (gx + gy) * 0.5 - gz;
      const p = (u + g * 0.19) % 1;
      for (let h = 0; h < 12; h++) {
        const life = h / 12;
        const sway = Math.round(Math.sin(p * Math.PI * 2 + h * 0.55 + g) * (0.9 + life * 0.9));
        if ((h + Math.round(p * 6)) % 3 === 0 && h > 5) continue;
        const c = life < 0.4 ? 12 : (life < 0.78 ? 13 : 14);
        const py = Math.round(scy - h - (p * 3) % 2);
        const px = Math.round(scx + sway);
        if (py >= 4 && px >= 4 && px <= S - 5) {
          setFx(px, py, c);
          if (h < 6 && (h & 1) === 0) setFx(px + 1, py, 13);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return oilheater_iso;
},
function(){
const towerfan_iso = (() => {
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [18, 20, 32],      // 1: outline
    [32, 36, 52],      // 2: matte black deep
    [54, 62, 82],      // 3: black mid
    [88, 98, 124],     // 4: black hi
    [122, 134, 158],   // 5: silver deep
    [176, 190, 212],   // 6: silver mid
    [224, 234, 248],   // 7: silver hi
    [255, 255, 255],   // 8: pure white gleam
    [120, 214, 255],   // 9: air stream sky mid
    [194, 240, 255],   // 10: air stream pale
    [56, 192, 248],    // 11: cyan power led
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 36, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
  }

  function isoCyl(cx, cy, z0, z1, r0, r1, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.45) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const r = r0 + (r1 - r0) * k;
      const ry = r * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const sy = Math.round(yc + v * ry);
        const wx = cx + (u + v) * r * 0.707;
        const wy = cy + (v - u) * r * 0.707;
        plot(x, sy, wx + wy + z, fnSide(u, k, z));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1;
      const ry = r1 * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r1 - 1); px <= Math.ceil(scx + r1 + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const rx = wx - cx, ryw = wy - cy, d = Math.hypot(rx, ryw);
          if (d <= r1) plot(px, py, wx + wy + z1 + 0.15, fnTop(rx / r1, ryw / r1, d / r1));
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
    for (let i = 0; i < S * S; i++) data[i] = P32[fx[i] || out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const osc = Math.sin(u * Math.PI * 2);
    const slitU = 0.25 + osc * 0.32;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Round matte-black pedestal base
    isoCyl(0, 0, -23, -18, 16.5, 15.0,
      (u0, k) => (k < 0.25 ? 2 : (u0 < -0.35 ? 3 : 2)),
      (rx, ry, d) => (d > 0.86 ? 2 : (rx < -0.2 && ry < 0 ? 4 : 3))
    );

    // 2. Slender vertical silver & black cylindrical tower body
    isoCyl(0, 0, -18, 25, 10.6, 10.0,
      (u0, k, z) => {
        if (k < 0.08) return Math.abs(u0 - slitU) < 0.5 ? 3 : 2;
        if (k > 0.94) return u0 < 0 ? 7 : 5;
        // Front vertical dark airflow slit oscillating smoothly
        if (Math.abs(u0 - slitU) <= 0.30 && k >= 0.14 && k <= 0.88) {
          return (Math.round(z) % 3 === 0) ? 3 : 2;
        }
        if (Math.abs(u0 - slitU) <= 0.43 && k >= 0.11 && k <= 0.91) return 3;
        // Silver metallic wrap with crisp vertical highlight gleam
        if (u0 > -0.52 && u0 < -0.30) return 8;
        if (u0 < -0.52) return 7;
        if (u0 > 0.52) return 5;
        return 6;
      },
      // Dark top control cap ellipse with glowing cyan power LED
      (rx, ry, d) => {
        if (d > 0.86) return rx < 0 ? 7 : 5;
        if (Math.hypot(rx - 0.18, ry - 0.32) < 0.14) return 11;
        if (Math.hypot(rx + 0.02, ry - 0.32) < 0.09) return 8;
        if (rx < -0.1 && ry < 0.1) return 4;
        return 2;
      }
    );

    // 3. Delicate sky-blue air-stream ribbons sweeping outward from vertical slit
    for (let s = 0; s < 5; s++) {
      const p = (u * 2 + s * 0.21) % 1;
      const baseZ = -10 + s * 7.5;
      const dist = 12 + p * 18;
      const len = 7 + Math.sin(p * Math.PI) * 5;
      const wx0 = Math.cos(-0.2 + osc * 0.35) * dist;
      const wy0 = Math.sin(-0.2 + osc * 0.35) * dist;
      const sx0 = ox + (wx0 - wy0) + slitU * 6;
      const sy0 = oy + (wx0 + wy0) * 0.5 - baseZ;
      for (let i = 0; i < len; i++) {
        const px = Math.round(sx0 + i);
        const py = Math.round(sy0 + i * 0.25 + Math.sin((i + p * 6) * 0.7) * 1.1);
        if (px < 4 || px > S - 5 || py < 4 || py > S - 5) continue;
        const c = (p > 0.72 || i >= len - 2) ? 10 : (p < 0.25 && i < 2 ? 11 : 9);
        setFx(px, py, c);
      }
    }

    flush();
    return canvas;
  };
})();
return towerfan_iso;
},
function(){
const facialsteamer_iso = (() => {
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 22, 38],      // 1: outline
    [255, 255, 255],   // 2: pure white / mist
    [250, 240, 244],   // 3: pearl white light
    [224, 206, 214],   // 4: pearl shade
    [186, 166, 178],   // 5: pearl deep
    [255, 226, 216],   // 6: rose gold hi
    [234, 152, 138],   // 7: rose gold mid
    [184, 98, 90],     // 8: rose gold shade
    [66, 54, 68],      // 9: nozzle dark bore
    [255, 118, 178],   // 10: pink led on
    [176, 62, 112],    // 11: pink led dim
    [255, 206, 232],   // 12: pink led hi
    [228, 242, 255],   // 13: mist soft pale blue-white
    [194, 224, 248],   // 14: mist faint edge
  ];
  const P32 = PAL.map(([r, g, b], i) => i ? ((0xff000000 | r | (g << 8) | (b << 16)) >>> 0) : 0);

  const grid = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 29, oy = 47;

  function plot(px, py, d, c) {
    if (c <= 0 || px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    const i = py * S + px;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function setFx(px, py, c) {
    if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) return;
    fx[py * S + px] = c;
  }

  function drawSphere3D(wx, wy, wz, r, shadeFn) {
    const cx = ox + (wx - wy);
    const cy = oy + (wx + wy) * 0.5 - wz;
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const rr = dx * dx + dy * dy;
        if (rr > r * r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr / (r * r)));
        plot(Math.round(cx + dx), Math.round(cy + dy), wx + wy + wz + nz * r * 1.4, shadeFn(dx / r, dy / r, nz));
      }
    }
  }

  function isoCyl(cx, cy, z0, z1, r0, r1, fnSide, fnTop) {
    const scx = ox + (cx - cy);
    for (let z = z0; z <= z1; z += 0.45) {
      const k = z1 === z0 ? 0 : (z - z0) / (z1 - z0);
      const r = r0 + (r1 - r0) * k;
      const ry = r * 0.5;
      const yc = oy + (cx + cy) * 0.5 - z;
      for (let x = Math.ceil(scx - r); x <= Math.floor(scx + r); x++) {
        const u = (x - scx) / Math.max(0.001, r);
        if (Math.abs(u) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u * u));
        const sy = Math.round(yc + v * ry);
        const wx = cx + (u + v) * r * 0.707;
        const wy = cy + (v - u) * r * 0.707;
        plot(x, sy, wx + wy + z, fnSide(u, k, z));
      }
    }
    if (fnTop) {
      const yc = oy + (cx + cy) * 0.5 - z1;
      const ry = r1 * 0.5;
      for (let py = Math.floor(yc - ry - 1); py <= Math.ceil(yc + ry + 1); py++) {
        for (let px = Math.floor(scx - r1 - 1); px <= Math.ceil(scx + r1 + 1); px++) {
          const dx = px - ox, dy = py - oy;
          const wx = dx * 0.5 + (dy + z1), wy = (dy + z1) - dx * 0.5;
          const rx = wx - cx, ryw = wy - cy, d = Math.hypot(rx, ryw);
          if (d <= r1) plot(px, py, wx + wy + z1 + 0.15, fnTop(rx / r1, ryw / r1, d / r1));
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
    for (let i = 0; i < S * S; i++) data[i] = P32[fx[i] || out[i]];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = Math.sin(u * Math.PI * 2) > -0.2;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Rose-gold rounded pedestal base
    isoCyl(0, 0, -21, -16, 15.8, 15.2,
      (u0, k) => (k > 0.72 && u0 < 0.2 ? 6 : (u0 > 0.42 || k < 0.22 ? 8 : 7)),
      (rx, ry, d) => (d > 0.85 ? 6 : 7)
    );

    // 2. Smooth pearl-white egg/dome body using dense height-slice radii
    const zBot = -17, zTop = 14;
    for (let z = zBot; z <= zTop; z += 0.42) {
      const k = (z - zBot) / (zTop - zBot);
      const ny = (0.5 - k) * 2; // +1 at bottom, -1 at top
      const r = (14.6 - k * 2.4) * Math.sqrt(Math.max(0.05, 1 - ny * ny * 0.66));
      const ry = r * 0.5;
      const yc = oy - z;
      for (let x = Math.ceil(ox - r); x <= Math.floor(ox + r); x++) {
        const u0 = (x - ox) / Math.max(0.001, r);
        if (Math.abs(u0) > 1) continue;
        const v = Math.sqrt(Math.max(0, 1 - u0 * u0));
        const sy = Math.round(yc + v * ry);
        const wx = (u0 + v) * r * 0.707;
        const wy = (v - u0) * r * 0.707;
        let c = 3;
        if (u0 < -0.38 && k > 0.3) c = 2;
        else if (u0 > 0.48 || k < 0.14) c = 5;
        else if (u0 > 0.18 || k < 0.28) c = 4;
        // Rose-gold waist band collar
        if (z >= -4.2 && z <= -1.8) {
          c = u0 < -0.3 ? 6 : (u0 > 0.4 ? 8 : 7);
        }
        // Top rose-gold rim cap
        if (z >= 11.4) {
          c = u0 < -0.2 ? 6 : (u0 > 0.4 ? 8 : 7);
        }
        // Pulsing pink LED on front-right lower body
        if (u0 >= 0.18 && u0 <= 0.42 && z >= -11.5 && z <= -8.5) {
          c = glow ? (u0 < 0.28 && z > -10 ? 12 : 10) : 11;
        }
        plot(x, sy, wx + wy + z, c);
      }
    }
    // Top rose-gold dome lid
    isoCyl(0, 0, 13.5, 14.2, 8.2, 7.6, () => 7, (rx, ry, d) => (d > 0.72 || rx < -0.1 ? 6 : 7));

    // 3. Angled upward-right circular mist nozzle protruding from upper body
    const steps = 14;
    let tipX = 18, tipY = -6, tipZ = 14;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const wx = 4 + k * 14.0;
      const wy = -k * 5.2;
      const wz = 5 + k * 10.2;
      const r = 4.9 - k * 0.6;
      drawSphere3D(wx, wy, wz, r, (nx, ny) => {
        const rose = i >= 10;
        if (ny < -0.32 && nx < 0.22) return rose ? 6 : 2;
        if (ny > 0.42 || nx > 0.42) return rose ? 8 : 4;
        return rose ? 7 : 3;
      });
      if (i === steps) { tipX = wx; tipY = wy; tipZ = wz; }
    }
    const ncx = ox + (tipX - tipY) + 1;
    const ncy = oy + (tipX + tipY) * 0.5 - tipZ - 1;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 2.6) {
          plot(Math.round(ncx + dx), Math.round(ncy + dy), tipX + tipY + tipZ + 9, dy < 0 ? 13 : 9);
        }
      }
    }

    // 4. Fine curving pure-white mist puffs billowing up-right from nozzle
    for (let p = 0; p < 14; p++) {
      const ph = (u + p * 0.071) % 1;
      const sx = ncx + 2 + ph * 22 + Math.sin(ph * 5.2 + p * 0.5) * 2.1;
      const sy = ncy - 1 - Math.pow(ph, 0.78) * 19 + Math.cos(ph * 4 + p * 0.7) * 1.4;
      const rad = 1.6 + ph * 3.4;
      if (sx > S - 5 || sy < 5) continue;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            if (ph > 0.72 && ((Math.round(sx + dx) + Math.round(sy + dy)) & 1) === 0) continue;
            if (d > rad - 0.85 && ph > 0.42 && ((p + dx + dy) & 1) === 0) continue;
            const c = d < rad * 0.58 ? 2 : (d > rad - 0.85 ? 14 : 13);
            setFx(Math.round(sx + dx), Math.round(sy + dy), c);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return facialsteamer_iso;
}
]);
