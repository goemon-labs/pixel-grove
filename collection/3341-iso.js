window.pixelBatch("3341-iso",[
function(){
const gelatinouscube_iso = (() => {
  // ゼラチンキューブ　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff3c2810, // 1: deep aqua-slate outline (#10283c)
    0xff946c1c, // 2: deep jelly shadow (#1c6c94)
    0xffcea836, // 3: mid cyan jelly (#36a8ce)
    0xfff0da76, // 4: bright translucent cyan (#76daf0)
    0xfffcf2ba, // 5: pale glossy rim (#baf2fc)
    0xfffffef4, // 6: pure white jelly shine (#f4feff)
    0xff98a2a8, // 7: bone shadow (#a8a298)
    0xffd2e0e8, // 8: ivory bone (#e8e0d2)
    0xfff0faff, // 9: bone highlight (#fffaf0)
    0xff2c4268, // 10: rusty blade dark brown (#68422c)
    0xff365e9c, // 11: rust orange patch (#9c5e36)
    0xffb2a49a, // 12: iron blade steel (#9aa4b2)
    0xffe8ded4, // 13: sword glint (#d4dee8)
    0xff386a8a, // 14: bronze hilt (#8a6a38)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 42.5;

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

  function isoSphere(wx, wy, wz, r, cTop, cLeft, cRight) {
    const st = 0.65;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, dz > r * 0.35 ? cTop : dy > dx ? cLeft : cRight);
        }
      }
    }
  }

  function seg3D(x0, y0, z0, x1, y1, z1, r, cTop, cLeft, cRight) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.0);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      isoSphere(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p, r, cTop, cLeft, cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const jig = Math.sin(phase * 2) * 1.4;
    const sq = Math.cos(phase * 2) * 1.2;
    grid.fill(0);
    zbuf.fill(-1e9);

    const H = 14.5 - sq * 0.8;
    const R = 14.2 + sq * 0.35;

    // 1. Back translucent interior walls (drawn at deeper depth so debris floats in front!)
    for (let z = -H; z <= H; z += 0.65) {
      const shear = ((z + H) / (2 * H)) * jig;
      for (let s = -R; s <= R; s += 0.65) {
        // Back-left wall (wx = -R)
        plotIso(-R + shear, s, z, 2);
        // Back-right wall (wy = -R)
        plotIso(s + shear, -R, z, 3);
      }
    }
    // Bottom floor plane inside cube
    for (let x = -R; x <= R; x += 0.65) {
      for (let y = -R; y <= R; y += 0.65) {
        const check = ((Math.round(x) + Math.round(y)) & 1) === 0;
        plotIso(x, y, -H, check ? 2 : 3);
      }
    }

    // 2. Internal floating debris #1: 3D White femur bone tilting gently inside!
    const bt = Math.sin(phase) * 0.16;
    const bx = -4.5 + jig * 0.45, by = 3.5, bz = -1.0 + Math.sin(phase * 2) * 1.3;
    const bdx = Math.sin(bt) * 4.0, bdy = Math.cos(0.45) * 7.2, bdz = Math.sin(0.45 + bt) * 6.5;
    seg3D(bx - bdx, by - bdy, bz - bdz, bx + bdx, by + bdy, bz + bdz, 1.45, 9, 8, 7);
    isoSphere(bx - bdx - 0.8, by - bdy + 1.0, bz - bdz - 0.8, 1.8, 9, 8, 7);
    isoSphere(bx - bdx + 0.8, by - bdy - 1.0, bz - bdz + 0.8, 1.8, 9, 8, 7);
    isoSphere(bx + bdx - 0.8, by + bdy + 1.0, bz + bdz + 0.8, 1.8, 9, 8, 7);
    isoSphere(bx + bdx + 0.8, by + bdy - 1.0, bz + bdz - 0.8, 1.8, 9, 8, 7);

    // 3. Internal floating debris #2: 3D rusty iron sword with bronze crossguard & hilt!
    const swx = 4.5 + jig * 0.4, swy = -3.8, swz = 1.0 - Math.sin(phase * 2) * 1.1;
    const s0x = swx - 2.0, s0y = swy - 3.5, s0z = swz - 7.5;
    const s1x = swx + 2.5, s1y = swy + 4.5, s1z = swz + 7.5;
    for (let i = 0; i <= 16; i++) {
      const p = i / 16;
      const isRust = (i >= 4 && i <= 6) || (i >= 11 && i <= 13);
      isoSphere(
        s0x + (s1x - s0x) * p, s0y + (s1y - s0y) * p, s0z + (s1z - s0z) * p,
        p < 0.82 ? 1.2 : 0.75,
        isRust ? 11 : 13, isRust ? 11 : 12, 10
      );
    }
    const gx = s0x + (s1x - s0x) * 0.16;
    const gy = s0y + (s1y - s0y) * 0.16;
    const gz = s0z + (s1z - s0z) * 0.16;
    seg3D(gx - 3.4, gy + 1.8, gz - 0.8, gx + 3.4, gy - 1.8, gz + 0.8, 0.95, 14, 14, 10);
    seg3D(gx, gy, gz, s0x - 1.2, s0y - 2.2, s0z - 3.8, 0.85, 14, 14, 10);

    // 4. Internal floating jelly bubbles
    const bubs = [
      [-8, -5, 5, 1.5], [7, 7, -6, 1.4], [-2, -8, -4, 1.3],
      [8, -7, 7, 1.2], [-7, 8, -7, 1.2]
    ];
    for (let i = 0; i < bubs.length; i++) {
      const b = bubs[i];
      isoSphere(b[0] + jig * 0.3, b[1], b[2] + Math.sin(phase * 2 + i * 1.4) * 1.2, b[3], 6, 5, 4);
    }

    // 5. Front translucent dithered jelly faces (exact 2:1 isometric cube!)
    // Front-left (+Y = +R), Front-right (+X = +R), Top (+Z = +H)
    for (let s = -R; s <= R; s += 0.55) {
      for (let t2 = -R; t2 <= R; t2 += 0.55) {
        const sx = Math.round(cx + ((s + jig) - t2));
        const sy = Math.round(cy + ((s + jig) + t2) * 0.5 - H);
        const rim = Math.abs(s) > R - 1.7 || Math.abs(t2) > R - 1.7;
        const spec = Math.abs(s + 5.5) < 1.8 && t2 > -6 && t2 < 4;
        if (rim) {
          plotIso(s + jig, t2, H, (s < 0 || t2 > 0) ? 6 : 5);
        } else if (spec) {
          plotIso(s + jig, t2, H, 6);
        } else if (((sx + sy) & 1) === 0) {
          plotIso(s + jig, t2, H, 5);
        }
      }
    }
    for (let z = -H; z <= H; z += 0.55) {
      const shear = ((z + H) / (2 * H)) * jig;
      for (let s = -R; s <= R; s += 0.55) {
        // Front-left face (+Y)
        const rimL = Math.abs(s) > R - 1.5 || Math.abs(z) > H - 1.5;
        const specL = Math.abs(s + 8) < 1.2 && z > -6 && z < 8;
        const sxL = Math.round(cx + ((s + shear) - R));
        const syL = Math.round(cy + ((s + shear) + R) * 0.5 - z);
        if (rimL) plotIso(s + shear, R, z, z > H - 1.5 || s < -R + 1.5 ? 5 : 3);
        else if (specL) plotIso(s + shear, R, z, 6);
        else if (((sxL + syL) & 1) === 0) plotIso(s + shear, R, z, 4);

        // Front-right face (+X)
        const rimR = Math.abs(s) > R - 1.5 || Math.abs(z) > H - 1.5;
        const sxR = Math.round(cx + ((R + shear) - s));
        const syR = Math.round(cy + ((R + shear) + s) * 0.5 - z);
        if (rimR) plotIso(R + shear, s, z, z > H - 1.5 ? 4 : 2);
        else if (((sxR + syR) & 1) === 0) plotIso(R + shear, s, z, 3);
      }
    }

    // Crisp bright front cube edge crease highlight
    for (let z = -H; z <= H; z += 0.5) {
      const shear = ((z + H) / (2 * H)) * jig;
      plotIso(R + shear, R, z, z > 0 ? 6 : 4);
    }

    // 1px deep aqua-slate outer outline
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
return gelatinouscube_iso;
},
function(){
const tentaclemage_iso = (() => {
  // 深淵の触手魔導士　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff220c16, // 1: deep plum-black outline (#160c22)
    0xff4a1630, // 2: dark abyssal robe (#30164a)
    0xff802858, // 3: mid mystic purple robe (#582880)
    0xffba488a, // 4: vivid purple mantle / head (#8a48ba)
    0xffe07cba, // 5: bright lavender highlight (#ba7ce0)
    0xfff6b8e0, // 6: crisp specular head rim (#e0b8f6)
    0xff267ab0, // 7: antique gold trim shadow (#b07a26)
    0xff4cc6f4, // 8: bright gold collar trim (#f4c64c)
    0xff301ace, // 9: sharp crimson eye glow (#ce1a30)
    0xff7a76ff, // 10: eye core spark (#ff767a)
    0xff581e42, // 11: tentacle shadow (#421e58)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 54.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          const ny = dy / ry;
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, ny, nz));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.sin(phase) * 2.5;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Flowing tattered 3D conical purple robe
    for (let z = 0; z <= 31; z += 0.65) {
      const v = z / 31; // 0 hem -> 1 shoulder
      const r = 12.6 - v * 5.2;
      const sway = Math.sin(phase + (1 - v) * 2.2) * (1 - v) * 1.8;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * TAU;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const tat = Math.sin(ang * 4 + phase) * 2.4;
        if (v < 0.14 && z < 3.0 + tat) continue;
        const fold = Math.sin(ang * 5) * 0.5 + 0.5;
        let c = sa > ca ? (fold > 0.45 ? 4 : 3) : (fold < 0.35 ? 2 : 3);
        // Gold center front sash ribbon facing front-right (+X, +Y)
        if (Math.abs(ang - 0.78) < 0.22 && v < 0.92) c = ang > 0.78 ? 8 : 7;
        plotIso(ca * r + sway, sa * r, z + 3 + bob, c);
      }
    }

    // 2. High flared mystic shoulder collar with gold trim
    isoEll(0, 0, 32.5 + bob, 11.2, 11.2, 4.2, (nx, ny, nz) => {
      if (nz < -0.25) return nz < -0.6 ? 7 : 8;
      return nz > 0.45 ? 5 : ny > nx ? 4 : 2;
    });

    // 3. Tucked floating cloak sleeves on left & right shoulders
    isoEll(-7.8, 7.2, 26.5 + bob, 4.2, 4.5, 6.8, (nx, ny, nz) => nz > 0.3 ? 4 : ny > nx ? 3 : 2);
    isoEll(7.8, -7.2, 26.5 + bob, 4.2, 4.5, 6.8, (nx, ny, nz) => nz > 0.35 ? 5 : ny > nx ? 4 : 2);

    // 4. Bulbous 3D octopus mage head facing front-right (+X/+Y)
    isoEll(1.0, 1.0, 41.5 + bob, 8.6, 8.6, 8.8, (nx, ny, nz) => {
      if (nz < -0.45) return 11;
      if (nz > 0.58 && ny > -0.2) return 6;
      if (nz > 0.25 && ny > nx * 0.2) return 5;
      return ny > nx ? 4 : 3;
    });
    // Back octopus cranial dome bulge
    isoEll(-4.2, -3.6, 43.2 + bob, 5.2, 5.2, 5.6, (nx, ny, nz) => nz > 0.35 ? 4 : ny > nx ? 3 : 2);

    // 5. Sharp glowing crimson eyes on front-right face
    isoEll(8.0, 4.0, 40.5 + bob, 1.4, 1.8, 1.5, (_, ny, nz) => nz > 0.1 && ny > -0.1 ? 10 : 9);
    isoEll(4.2, 8.0, 40.5 + bob, 1.8, 1.4, 1.5, (_, ny, nz) => nz > 0.1 && ny > -0.1 ? 10 : 9);

    // 6. Four wriggling 3D purple mouth tentacles curling prominently below face!
    const tents = [
      { ox: 6.2, oy: 9.0, len: 18, amp: 2.3, ph: 0.0, r: 1.85 },
      { ox: 8.2, oy: 6.5, len: 21, amp: 2.6, ph: 1.4, r: 1.95 },
      { ox: 9.8, oy: 3.8, len: 20, amp: 2.5, ph: 2.9, r: 1.85 },
      { ox: 10.8, oy: 1.0, len: 17, amp: 2.2, ph: 4.3, r: 1.65 },
    ];
    for (let k = 0; k < tents.length; k++) {
      const tn = tents[k];
      for (let i = 0; i <= 24; i++) {
        const p = i / 24;
        const wx = tn.ox + p * 2.5 + Math.sin(p * 4.5 + phase * 2 + tn.ph) * tn.amp * p;
        const wy = tn.oy + p * 1.8 + Math.cos(p * 4.0 + phase * 2 + tn.ph) * tn.amp * 0.6 * p;
        const wz = 36.2 + bob - p * tn.len;
        const r = Math.max(0.65, tn.r * (1 - p * 0.58));
        isoEll(wx, wy, wz, r, r, r, (_, ny, nz) => nz > 0.2 ? 5 : ny > 0 ? 4 : 11);
      }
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
return tentaclemage_iso;
},
function(){
const owlbear_iso = (() => {
  // アウルベア　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff101420, // 1: deep bark-black outline (#201410)
    0xff1a2a44, // 2: dark bear fur shadow (#442a1a)
    0xff2a4874, // 3: rich bear brown mid (#74482a)
    0xff3e6ca4, // 4: lit brown fur highlight (#a46c3e)
    0xff7698b0, // 5: owl feather ruff shade (#b09876)
    0xffa8cce0, // 6: cream owl face ruff (#e0cca8)
    0xffd4f0fc, // 7: bright brow tuft (#fcf0d4)
    0xff2286ce, // 8: beak dark gold (#ce8622)
    0xff3ec6fe, // 9: sharp owl beak gold (#fec63e)
    0xff229af4, // 10: fierce amber eye (#f49a22)
    0xffd4e0e4, // 11: sharp ivory claw (#e4e0d4)
    0xfff4ffff, // 12: claw specular tip (#fffff4)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 53.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz));
        }
      }
    }
  }

  function claws(wx, wy, wz) {
    for (let k = -1; k <= 1; k++) {
      for (let s = 0; s <= 4; s++) {
        plotIso(wx + s * 0.9, wy + k * 2.0, wz + 0.6 - s * 0.25, s >= 3 ? 12 : 11);
        plotIso(wx + s * 0.9, wy + k * 2.0, wz - 0.1 - s * 0.25, 11);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const breath = Math.sin(phase * 2) * 1.4;
    const clawShift = Math.sin(phase * 2 - 0.6) * 1.5;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Four sturdy 3D bear legs (no wings!)
    isoEll(-10, -5, 8.5, 5.2, 5.0, 8.2, () => 2); // far hind
    claws(-5, -5, 1.5);
    isoEll(-5, 9, 8.5, 5.6, 5.2, 8.4, (nx, ny, nz) => nz > 0.3 ? 4 : ny > nx ? 3 : 2); // near hind
    claws(0, 9, 1.5);
    isoEll(9, -6, 9.5 + clawShift * 0.3, 5.2, 4.8, 9.0, () => 2); // far fore
    claws(14, -6, 2.0 + clawShift * 0.3);
    isoEll(8, 8, 10.5 - breath * 0.3 + clawShift, 5.8, 5.2, 9.8, (nx, ny, nz) => nz > 0.35 ? 4 : ny > nx ? 3 : 2); // near fore
    claws(13.5, 8, 2.8 + clawShift);

    // 2. Massive hunched 3D bear torso & shaggy hump
    isoEll(-1.5, 1.0, 19.5 - breath * 0.5, 13.5, 10.6, 11.2 + breath * 0.4, (nx, ny, nz) => {
      if (nz < -0.45) return 2;
      if (nz > 0.48) return (Math.sin(nx * 6 + ny * 5) > 0) ? 4 : 3;
      return ny > nx ? 3 : 2;
    });
    // Fluffy cream chest ruff facing front-right (+X)
    isoEll(8.5, 2.5, 18.0 - breath * 0.3, 6.2, 6.8, 6.4, (_, ny, nz) => nz > 0.25 ? 7 : ny > 0 ? 6 : 5);

    // 3. Owl feathered head facing front-right (+X) with brow tufts
    isoEll(10.0, 2.2, 30.5 - breath, 8.8, 8.8, 8.6, (nx, ny, nz) => {
      if (nz < -0.45) return 5;
      if (nx < -0.35) return 3;
      if (nz > 0.45) return 7;
      return ny > nx * 0.2 ? 6 : 5;
    });
    // Ear feather brow tufts clearly flanking both sides of owl head
    for (let j = 0; j < 6; j++) {
      isoEll(5.2 - j * 0.4, 8.8 + j * 0.6, 37.8 - breath + j * 0.9, 1.7 - j * 0.14, 1.5 - j * 0.14, 1.6, () => j > 3 ? 7 : 4);
      isoEll(10.2 + j * 0.2, -5.8 - j * 0.6, 37.8 - breath + j * 0.9, 1.7 - j * 0.14, 1.5 - j * 0.14, 1.6, () => j > 3 ? 7 : 5);
    }

    // 4. Hooked golden owl beak + fierce amber eyes
    for (let s = 0; s <= 6; s++) {
      const p = s / 6;
      const r = Math.max(0.6, 2.6 * (1 - p * 0.65));
      isoEll(17.5 + p * 4.5, 2.2, 29.8 - breath - p * p * 3.2, r, r, r, (_, __, nz) => nz > 0.15 ? 9 : 8);
    }
    isoEll(15.2, 6.2, 32.5 - breath, 1.4, 1.5, 1.4, (_, ny, nz) => nz > 0.3 ? 7 : ny > 0 ? 10 : 1);
    isoEll(16.0, -2.0, 32.5 - breath, 1.4, 1.5, 1.4, (_, ny, nz) => nz > 0.3 ? 7 : ny > 0 ? 10 : 1);

    // 1px deep bark-black outline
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
return owlbear_iso;
},
function(){
const mandrake_iso = (() => {
  // 叫ぶマンドレイク　12fps・36コマ（2:1アイソメ立体）
  const S = 82;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff101622, // 1: deep bark-black outline (#221610)
    0xff1e3452, // 2: dark root shadow (#52341e)
    0xff365c88, // 3: warm brown root mid (#885c36)
    0xff5286b8, // 4: lit woody highlight (#b88652)
    0xff72acd8, // 5: pale belly highlight (#d8ac72)
    0xff244c1c, // 6: deep leaf forest shade (#1c4c24)
    0xff389236, // 7: vivid sprout green (#369238)
    0xff4ece7a, // 8: bright fresh leaf light (#7ace4e)
    0xff80f2bc, // 9: sunny leaf specular (#bcf280)
    0xff221862, // 10: dark screaming mouth (#621822)
    0xff4c44d8, // 11: inner tongue red (#d8444c)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 54.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz));
        }
      }
    }
  }

  function leaf3D(bx, by, bz, ax, ay, len, wid) {
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const wx = bx + ax * p * len;
      const wy = by + ay * p * len;
      const wz = bz + p * len * 0.92 - p * p * 3.5;
      const hw = Math.sin(Math.pow(p, 0.72) * Math.PI) * wid;
      const px = -ay, py = ax;
      const pl = Math.max(0.01, Math.hypot(px, py));
      for (let s = -hw; s <= hw; s += 0.6) {
        let c = 7;
        if (Math.abs(s) < 0.55 && p < 0.85) c = 6;
        else if (s < 0 && p > 0.2 && p < 0.82) c = p > 0.5 ? 9 : 8;
        else if (s > hw * 0.6) c = 6;
        plotIso(wx + (px / pl) * s, wy + (py / pl) * s, wz + (hw - Math.abs(s)) * 0.25, c);
        plotIso(wx + (px / pl) * s, wy + (py / pl) * s, wz - 0.5, 6);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const scream = u < 0.72;
    const vibX = scream ? Math.sin(phase * 12) * 1.1 : 0;
    const vibZ = scream ? Math.cos(phase * 12) * 0.8 : 0;
    const whip = scream ? Math.sin(phase * 9) * 0.28 : Math.sin(phase * 2) * 0.08;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Gnarled splayed 3D root legs
    for (let s = 0; s <= 12; s++) {
      const p = s / 12;
      const r = Math.max(0.9, 3.0 * (1 - p * 0.55));
      isoEll(-3.5 - p * 4.5 + vibX, 4.0 + p * 4.5, 11 - p * 10, r, r, r, (_, ny, nz) => nz > 0.2 ? 4 : ny > 0 ? 3 : 2);
      isoEll(3.5 + p * 4.5 + vibX, -4.0 - p * 4.5, 11 - p * 10, r, r, r, (_, ny, nz) => nz > 0.2 ? 4 : ny > 0 ? 3 : 2);
    }

    // 2. Chunky bulbous 3D brown root body/head
    isoEll(vibX, 0, 21 + vibZ, 9.6, 9.6, 12.2, (nx, ny, nz) => {
      if (nz < -0.5) return 2;
      if (ny > 0.25 && nz > 0.1) return 5;
      if (nz > 0.35 || ny > nx) return 4;
      if (nx > 0.45) return 2;
      return 3;
    });
    // Green stem collar rim wrapping top of head
    isoEll(vibX, 0, 32.5 + vibZ, 5.2, 5.2, 2.2, (_, ny, nz) => nz > 0.2 ? 8 : 6);

    // 3. Three lush curved 3D crown leaves whipping wildly!
    leaf3D(vibX, 0, 33.5 + vibZ, -0.75 + whip, 0.45, 16.5, 4.2);
    leaf3D(vibX, 0, 33.5 + vibZ, 0.72 - whip, -0.45, 16.5, 4.2);
    leaf3D(vibX, 0, 34.0 + vibZ, -0.1 + whip * 0.7, -0.15, 18.5, 4.6);

    // 4. Stubby waving raised root arms
    const lift = scream ? Math.sin(phase * 9) * 2.5 : 0;
    for (let s = 0; s <= 10; s++) {
      const p = s / 10;
      const r = Math.max(0.9, 2.4 * (1 - p * 0.45));
      isoEll(-7 - p * 6 + vibX, 7 + p * 5, 22 + p * 5 + lift, r, r, r, (_, __, nz) => nz > 0.15 ? 4 : 2);
      isoEll(7 + p * 6 + vibX, -7 - p * 5, 22 + p * 5 - lift, r, r, r, (_, __, nz) => nz > 0.15 ? 4 : 2);
    }

    // 5. Expressive face facing front-right (+X/+Y)
    if (scream) {
      // > < squeezed eyes
      plotIso(7.2 + vibX, 8.2, 25.5 + vibZ, 1);
      plotIso(7.6 + vibX, 7.6, 24.5 + vibZ, 1);
      plotIso(7.2 + vibX, 8.2, 23.5 + vibZ, 1);
      plotIso(8.8 + vibX, 3.2, 25.5 + vibZ, 1);
      plotIso(8.5 + vibX, 3.8, 24.5 + vibZ, 1);
      plotIso(8.8 + vibX, 3.2, 23.5 + vibZ, 1);
      // Wide-open oval screaming mouth with red tongue!
      isoEll(7.5 + vibX, 6.2, 18.2 + vibZ, 2.6, 3.0, 3.8, (_, __, nz) => nz < -0.25 ? 11 : 10);
    } else {
      plotIso(7.4 + vibX, 7.8, 24.5 + vibZ, 1);
      plotIso(7.4 + vibX, 7.8, 23.5 + vibZ, 1);
      plotIso(8.6 + vibX, 3.4, 24.5 + vibZ, 1);
      plotIso(8.6 + vibX, 3.4, 23.5 + vibZ, 1);
      isoEll(7.5 + vibX, 6.2, 18.2 + vibZ, 1.8, 2.0, 1.3, () => 10);
    }

    // 1px deep bark-black outline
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
return mandrake_iso;
},
function(){
const dryad_iso = (() => {
  // 森の精霊ドライアド　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff12161a, // 1: deep bark-plum outline (#1a1612)
    0xff243858, // 2: wood branch shadow (#583824)
    0xff3a5e8a, // 3: warm bark skin mid (#8a5e3a)
    0xff5c8aba, // 4: lit bark-tan skin (#ba8a5c)
    0xff264818, // 5: deep forest moss shadow (#184826)
    0xff3a8a30, // 6: lush emerald hair / dress (#308a3a)
    0xff4cc66c, // 7: fresh young leaf light (#6cc64c)
    0xff7eeeb6, // 8: sunny leaf specular (#b6ee7e)
    0xff4ac2f4, // 9: woodland flower gold (#f4c24a)
    0xffeefaff, // 10: eye glint (#faffee)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 57.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz));
        }
      }
    }
  }

  function seg3D(x0, y0, z0, x1, y1, z1, r, cTop, cLeft, cRight) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      isoEll(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p, r, r, r, (_, ny, nz) => nz > 0.2 ? cTop : ny > 0 ? cLeft : cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const sway = Math.sin(phase) * 2.0;
    const bob = Math.sin(phase * 2) * 0.8;
    const blink = (t === 30 || t === 31);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Slender 3D woody legs
    seg3D(-2.0, 2.2, 0, -1.6, 1.8, 17, 1.8, 4, 3, 2);
    seg3D(2.2, -2.0, 0, 1.8, -1.6, 17, 1.8, 4, 3, 2);

    // 2. Fluttering 3D moss & young-leaf petal skirt dress
    for (let z = 0; z <= 18; z += 0.65) {
      const v = z / 18; // 0 hem -> 1 waist
      const r = 10.5 - v * 5.8;
      const drift = sway * (1 - v) * 0.85;
      for (let a = 0; a < 44; a++) {
        const ang = (a / 44) * TAU;
        const petal = Math.abs(Math.sin(ang * 4)) * 2.2;
        if (v < 0.2 && z < petal) continue;
        const c = Math.sin(ang) > Math.cos(ang) ? (v > 0.7 ? 7 : 6) : 5;
        plotIso(Math.cos(ang) * r + drift, Math.sin(ang) * r - drift * 0.5, z + 11 + bob, c);
      }
    }
    // Gold woodland flower sash accent
    isoEll(3.2, 3.6, 26.5 + bob, 1.9, 1.9, 1.7, () => 9);

    // 3. Slender bark-tan upper torso & arms cleanly out to sides
    isoEll(0, 0, 31.5 + bob, 4.4, 4.8, 5.8, (nx, ny, nz) => nz > 0.3 ? 4 : ny > nx ? 3 : 2);
    seg3D(2.2, -3.5, 34 + bob, 6.2, -8.5, 30 + bob + sway * 0.25, 1.45, 4, 3, 2);
    seg3D(-2.2, 3.5, 34 + bob, -4.8, 8.2, 29 + bob - sway * 0.25, 1.45, 4, 3, 2);

    // 4. Flowing long emerald leaf hair cascading to back-left in breeze
    for (let i = 0; i <= 22; i++) {
      const v = i / 22;
      const hx = -4.5 - v * 5.2 + Math.sin(phase + v * 2.4) * (1.0 + v * 1.8);
      const hy = 3.2 + v * 4.2;
      const hz = 42 + bob - v * 25;
      const r = 3.6 + Math.sin(v * Math.PI) * 2.2;
      isoEll(hx, hy, hz, r, r * 0.72, 2.0, (nx, ny, nz) => nz > 0.3 ? 7 : ny > nx ? 6 : 5);
    }

    // 5. Serene face facing front-right + leaf bangs + blinking eye
    isoEll(0.8, 0.4, 41.5 + bob, 5.2, 5.2, 5.6, (nx, ny, nz) => nz > 0.3 || ny > nx ? 4 : 3);
    isoEll(-0.6, 0.2, 45.4 + bob, 5.6, 5.6, 3.0, (nx, ny, nz) => nz > 0.35 ? 8 : ny > nx ? 7 : 6);
    if (blink) {
      plotIso(5.4, 2.8, 41.2 + bob, 1); plotIso(5.8, 1.8, 41.2 + bob, 1);
    } else {
      plotIso(5.6, 2.8, 41.6 + bob, 1); plotIso(5.6, 2.8, 40.6 + bob, 1);
      plotIso(5.8, 1.8, 41.6 + bob, 10);
    }

    // 6. Forked 3D wood branch antlers with fluttering green leaves!
    seg3D(-1.8, 3.2, 46.5 + bob, -6.5, 6.2, 53.5 + bob, 1.0, 3, 2, 2);
    seg3D(-4.2, 4.8, 50.0 + bob, -8.5, 8.2, 51.0 + bob, 0.7, 3, 2, 2);
    seg3D(2.2, -3.0, 46.5 + bob, 6.5, -6.2, 53.5 + bob, 1.0, 3, 2, 2);
    seg3D(4.5, -4.6, 50.0 + bob, 8.5, -8.0, 50.5 + bob, 0.7, 3, 2, 2);
    isoEll(-7.0 + sway * 0.35, 6.5, 54.5 + bob, 2.2, 2.0, 1.8, (_, __, nz) => nz > 0.2 ? 8 : 7);
    isoEll(-9.0 + sway * 0.35, 8.5, 51.5 + bob, 1.8, 1.6, 1.6, () => 6);
    isoEll(7.0 + sway * 0.35, -6.5, 54.5 + bob, 2.2, 2.0, 1.8, (_, __, nz) => nz > 0.2 ? 8 : 7);
    isoEll(9.0 + sway * 0.35, -8.5, 51.0 + bob, 1.9, 1.7, 1.6, () => 7);

    // 1px deep bark-plum outline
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
return dryad_iso;
},
function(){
const gnoll_iso = (() => {
  // ハイエナ戦士ノール　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff101420, // 1: dark bark-black outline (#201410)
    0xff284262, // 2: dark hyena coat shadow / spots (#624228)
    0xff44709c, // 3: warm spotted hyena tan (#9c7044)
    0xff6ca4ce, // 4: lit tan fur highlight (#cea46c)
    0xff1c2a42, // 5: ragged leather dark (#422a1c)
    0xff2a4876, // 6: ragged leather strap (#76482a)
    0xff62544c, // 7: iron cleaver shadow (#4c5462)
    0xffb29e92, // 8: heavy cleaver steel (#929eb2)
    0xfff2e8e0, // 9: razor steel glint / fangs (#e0e8f2)
    0xff2686ea, // 10: fierce amber eye (#ea8626)
    0xff3e3ac2, // 11: snarling mouth red (#c23a3e)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 54.5;

  function plotIso(wx, wy, wz, c) {
    const sc = 1.18;
    const sx = Math.round(cx + (wx - wy) * sc);
    const sy = Math.round(cy + 3 + (wx + wy) * 0.5 * sc - wz * sc);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const d = wx + wy + wz;
    const idx = sy * S + sx;
    if (d >= zbuf[idx]) {
      zbuf[idx] = d;
      grid[idx] = c;
    }
  }

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz, wx + dx, wy + dy, wz + dz));
        }
      }
    }
  }

  function seg3D(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      isoEll(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p, r, r, r, fn);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pant = Math.sin(phase * 3) * 1.4;
    const tilt = Math.sin(phase * 2) * 1.8;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Far digitigrade hind leg + shaggy tail
    seg3D(-9, -2, 16, -15, -5, 19 + pant * 0.4, 2.2, () => 2);
    seg3D(-4, -5, 16, -6, -6, 8, 2.8, () => 2);
    seg3D(-6, -6, 8, -3, -5, 1, 2.3, () => 2);
    seg3D(-3, -5, 1, 0, -5, 0.5, 1.9, () => 2);

    // 2. Hunched spotted 3D hyena torso with dark dorsal mane & ragged leather armor
    isoEll(0, 0, 22 - pant * 0.4, 9.2, 7.6, 10.5 + pant * 0.3, (nx, ny, nz, x, y, z) => {
      if (nz > 0.55) return 2;
      const sp = ((Math.round(x * 0.45) + Math.round(z * 0.45)) % 3 === 0) && (Math.abs(Math.round(y)) % 3 < 2);
      if (sp && nz > -0.3) return 2;
      if (nz < -0.45 || nx < -0.45) return 2;
      return ny > nx ? 4 : 3;
    });
    // Ragged leather chest strap & loincloth
    seg3D(-5, 6, 29 - pant * 0.4, 5, 6, 17 - pant * 0.4, 1.8, (_, __, nz) => nz > 0 ? 6 : 5);
    isoEll(0, 0, 14.5, 8.6, 7.2, 3.6, (_, ny, nz) => nz < -0.25 || (Math.round(ny * 4) & 1) === 0 ? 5 : 6);

    // 3. Sturdy near digitigrade leg
    seg3D(-2, 6, 15, 2, 7, 8, 3.1, (_, ny, nz) => nz > 0.25 ? 4 : ny > 0 ? 3 : 2);
    seg3D(2, 7, 8, 0, 6, 1.2, 2.5, (_, ny) => ny > 0 ? 3 : 2);
    seg3D(0, 6, 1.2, 4, 6, 0.5, 2.1, () => 3);

    // 4. Huge jagged gleaming iron cleaver gripped in right hand!
    const hx = 9.5, hy = 5.5, hz = 21.5 + tilt * 0.5;
    seg3D(hx - 1, hy, hz - 3, hx + 6, hy - 3, hz + 10 + tilt, 1.1, () => 5);
    for (let j = 0; j <= 28; j++) {
      const p = j / 28;
      const bx = hx + 4 + p * 5.2;
      const by = hy - 2 - p * 3.0;
      const bz = hz + 4 + p * 16.5 + tilt;
      const wid = 3.2 + p * 2.8;
      const notch = (j >= 8 && j <= 10) || (j >= 19 && j <= 21) ? -1.4 : 0;
      for (let s = -wid * 0.6; s <= wid + notch; s += 0.6) {
        let c = 8;
        if (s < -wid * 0.2) c = 7;
        else if (s >= wid + notch - 1.1) c = 9;
        plotIso(bx + s * 0.85, by + s * 0.25, bz, c);
        plotIso(bx + s * 0.85, by + s * 0.25 + 0.7, bz, s > 0 ? c : 7);
      }
    }

    // 5. Muscular near arm clutching cleaver
    seg3D(2, 6, 26 - pant * 0.3, hx, hy, hz, 2.8, (_, ny, nz) => nz > 0.2 ? 4 : ny > 0 ? 3 : 2);

    // 6. Snarling hyena head facing front-right with pointed ears & sharp white fangs!
    for (let j = 0; j <= 6; j++) {
      const r = Math.max(0.55, 2.4 - j * 0.3);
      isoEll(3.5 - j * 0.2, 6.2, 37.5 - pant + j * 1.1, r, r * 0.8, 1.4, () => j > 3 ? 2 : 3);
      isoEll(8.5 + j * 0.1, -3.5, 37.5 - pant + j * 1.1, r, r * 0.8, 1.4, () => j > 3 ? 2 : 4);
    }
    isoEll(7.5, 1.5, 32.5 - pant, 6.5, 6.2, 6.2, (_, ny, nz) => nz > 0.35 ? 4 : ny > -0.2 ? 3 : 2);
    isoEll(13.5, 2.2, 31.0 - pant, 4.6, 3.2, 3.0, (_, __, nz) => nz < -0.3 ? 2 : nz > 0.2 ? 4 : 3);
    // Open red snarling jaw + fangs + snout tip + fierce amber eye
    for (let s = -1; s <= 4; s++) plotIso(11 + s, 4.2, 29.5 - pant, 11);
    plotIso(12, 4.5, 30.2 - pant, 9); plotIso(14.5, 4.4, 30.2 - pant, 9);
    plotIso(13.2, 4.5, 28.6 - pant, 9);
    plotIso(17.5, 2.4, 31.8 - pant, 1);
    plotIso(10.8, 5.2, 34.5 - pant, 10); plotIso(11.6, 4.6, 34.5 - pant, 10);

    // 1px dark bark-black outline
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
return gnoll_iso;
},
function(){
const satyr_iso = (() => {
  // 角笛のサテュロス　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff101420, // 1: deep bark-black outline (#201410)
    0xff1c2e4c, // 2: shaggy goat fur shadow (#4c2e1c)
    0xff345484, // 3: rich brown goat fur / hair (#845434)
    0xff527eb6, // 4: lit brown fur highlight (#b67e52)
    0xff6c92c2, // 5: shaded skin tone (#c2926c)
    0xff9ec6ee, // 6: warm sunlit skin (#eec69e)
    0xff4880a4, // 7: goat horn / flute shadow (#a48048)
    0xff7cc0e0, // 8: curled horn / wood flute highlight (#e0c07c)
    0xff346c24, // 9: woodland green sash shadow (#246c34)
    0xff4cb24e, // 10: vivid sash green (#4eb24c)
    0xff8efca8, // 11: tiny floating green light mote (#a8fc8e)
    0xfff0ffff, // 12: crisp glint (#fffff0)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 56.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz));
        }
      }
    }
  }

  function seg3D(x0, y0, z0, x1, y1, z1, r, cTop, cLeft, cRight) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      isoEll(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p, r, r, r, (_, ny, nz) => nz > 0.25 ? cTop : ny > 0 ? cLeft : cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.abs(Math.sin(phase * 2)) * 2.0;
    const tap = Math.max(0, Math.sin(phase * 4)) * 3.0;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Far & near shaggy 3D goat legs with rhythmic hoof tapping!
    seg3D(-3.5, -4, 18 + bob * 0.4, -5.5, -5, 9, 3.0, 3, 2, 2);
    seg3D(-5.5, -5, 9, -3.5, -4, 1.5, 2.0, 3, 2, 2);
    isoEll(-2.0, -4, 1.0, 2.4, 2.0, 1.3, () => 2);

    seg3D(1.5, 4.5, 18 + bob * 0.4, 4.5, 5.5, 9 + tap * 0.4, 3.2, 4, 3, 2);
    seg3D(4.5, 5.5, 9 + tap * 0.4, 2.5, 4.5, 1.8 + tap, 2.1, 4, 3, 2);
    isoEll(4.2, 4.5, 1.2 + tap, 2.5, 2.1, 1.4, (_, __, nz) => nz > 0.1 ? 7 : 2);
    // Cute little goat tail tuft
    isoEll(-7.0, -1.0, 17.5 + bob * 0.4, 2.0, 1.8, 1.8, () => 3);

    // 2. Human upper torso & woodland green shoulder sash
    isoEll(0, 0, 28 + bob, 5.4, 5.4, 7.2, (_, ny, nz) => nz > 0.25 || ny > 0 ? 6 : 5);
    seg3D(-4.5, 4.5, 34 + bob, 4.5, 4.5, 23 + bob, 1.8, 10, 10, 9);

    // 3. Head facing front-right + tousled brown hair + pointed ear
    isoEll(0.8, 0.8, 39.5 + bob, 5.6, 5.6, 5.8, (_, ny, nz) => nz > 0.25 || ny > 0 ? 6 : 5);
    isoEll(-1.2, -0.8, 43.2 + bob, 6.2, 6.2, 3.2, (_, ny, nz) => nz > 0.35 ? 4 : ny > 0 ? 3 : 2);
    seg3D(-4.2, 4.0, 39.5 + bob, -7.2, 5.8, 41.2 + bob, 1.2, 6, 6, 5);
    plotIso(5.6, 3.8, 39.5 + bob, 1); plotIso(6.0, 2.9, 39.5 + bob, 1);

    // 4. Twin curled 3D goat horns sweeping backward above head!
    for (let k = 0; k < 2; k++) {
      const sy = k === 0 ? 4.8 : -4.8;
      for (let i = 0; i <= 16; i++) {
        const p = i / 16;
        const a = -0.8 - p * 3.0;
        const hx = -2.0 - p * 5.2 + Math.cos(a) * 4.0;
        const hy = sy + (k === 0 ? 1 : -1) * p * 2.5;
        const hz = 46.5 + bob + Math.sin(a) * 4.2 + p * 1.2;
        const r = Math.max(0.7, 1.9 * (1 - p * 0.45));
        isoEll(hx, hy, hz, r, r, r, (_, __, nz) => nz > 0.15 ? 8 : 7);
      }
    }

    // 5. Horizontal wooden flute cleanly out to right + separated arms!
    seg3D(4.2, -1.5, 38.2 + bob, 16.5, -8.5, 38.2 + bob, 1.15, 8, 8, 7);
    plotIso(8.5, -3.9, 39.3 + bob, 1); plotIso(11.5, -5.6, 39.3 + bob, 1); plotIso(14.0, -7.1, 39.3 + bob, 1);
    seg3D(2.2, 4.2, 31 + bob, 7.8, -1.8, 37.5 + bob, 1.45, 6, 6, 5);
    seg3D(-1.5, -4.2, 31 + bob, 11.2, -5.2, 37.5 + bob, 1.45, 6, 5, 5);

    // 6. Single tiny green light mote floating upward from flute music!
    const mx = 16.5 + Math.sin(u * TAU) * 2.2;
    const my = -8.5;
    const mz = 42 + u * 11;
    isoEll(mx, my, mz, 1.5, 1.5, 1.5, (_, __, nz) => nz > 0.35 ? 12 : 11);

    // 1px deep bark-black outline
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
return satyr_iso;
},
function(){
const lamia_iso = (() => {
  // 蛇女のラミア　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff161a14, // 1: deep forest-black outline (#141a16)
    0xff345214, // 2: deep emerald shadow (#145234)
    0xff549226, // 3: rich glossy emerald scales (#269254)
    0xff76d45e, // 4: vivid scale specular rim (#5ed476)
    0xff8ee2c2, // 5: pale belly scale cream (#c2e28e)
    0xffbcf6e8, // 6: bright belly plate ridge (#e8f6bc)
    0xff7e98c6, // 7: skin shadow (#c6987e)
    0xffb2cef4, // 8: warm human upper skin (#f4ceb2)
    0xff5c1c44, // 9: dark violet hair / ornate top (#441c5c)
    0xffa83880, // 10: vivid purple bodice / hair (#8038a8)
    0xffe072ba, // 11: glossy purple highlight (#ba72e0)
    0xff44c6f4, // 12: gold armlet / bangle (#f4c644)
    0xffe8faff, // 13: glint (#fffae8)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 42.5;
  const cy = 54.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz));
        }
      }
    }
  }

  function seg3D(x0, y0, z0, x1, y1, z1, r, cTop, cLeft, cRight) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      isoEll(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p, r, r, r, (_, ny, nz) => nz > 0.2 ? cTop : ny > 0 ? cLeft : cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const sway = Math.sin(phase) * 1.8;
    const blink = (t === 32 || t === 33);
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Long glossy emerald S-coiled 3D giant snake tail sweeping across 2:1 iso plane!
    const steps = 68;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const sx = 6 - p * 22 + sway * (1 - p) * 0.4;
      const sy = 1 + p * 18 + Math.sin(p * 6.5 - phase * 2) * 5.2 * p;
      const sz = 20 * Math.pow(1 - p, 1.35) + 3.2;
      const r = 6.2 * (1 - p * 0.68);
      isoEll(sx, sy, sz, r, r, r * 0.86, (nx, ny, nz) => {
        if (nz < -0.35) return 2;
        if (nx > 0.3 && nz > -0.25 && nz < 0.25 && p < 0.72) return (i % 4 < 2) ? 6 : 5;
        if (nz > 0.42) return 4;
        return ny > nx ? 3 : 2;
      });
    }

    const ux = 6.5 + sway;
    const uy = 1.0;

    // 2. Flowing dark violet hair cascading behind head to back-left
    for (let i = 0; i <= 16; i++) {
      const v = i / 16;
      const hx = ux - 4.8 - v * 3.5 + Math.sin(phase + v * 2.0) * 1.2;
      const hy = uy + 2.8 + v * 3.5;
      const hz = 42 - v * 19;
      isoEll(hx, hy, hz, 3.6, 3.2, 2.2, (_, ny, nz) => nz > 0.3 ? 11 : ny > 0 ? 10 : 9);
    }

    // 3. Human upper torso with purple ornate bodice & golden waist girdle
    isoEll(ux, uy, 29.0, 4.8, 4.8, 6.8, (_, ny, nz) => {
      if (nz < -0.45) return 12;
      if (nz > -0.2 && nz < 0.32) return nz > 0.15 ? 11 : ny > 0 ? 10 : 9;
      return ny > 0 ? 8 : 7;
    });
    // Graceful arms cleanly swept outward with gold armlets
    seg3D(ux + 2.5, uy - 3.8, 33, ux + 6.5, uy - 8.2, 26, 1.5, 8, 8, 7);
    isoEll(ux + 4.8, uy - 6.4, 28.5, 1.6, 1.6, 1.2, () => 12);
    seg3D(ux - 2.5, uy + 3.8, 33, ux - 4.2, uy + 8.5, 25, 1.5, 8, 7, 7);
    isoEll(ux - 3.6, uy + 6.8, 28.5, 1.6, 1.6, 1.2, () => 12);

    // 4. Serene head facing front-right with violet bangs, gold circlet & blinking eye
    isoEll(ux + 0.6, uy + 0.4, 40.6, 5.2, 5.2, 5.6, (_, ny, nz) => nz > 0.25 || ny > 0 ? 8 : 7);
    isoEll(ux - 0.8, uy + 0.2, 44.2, 5.8, 5.8, 3.0, (_, ny, nz) => nz > 0.35 ? 11 : ny > 0 ? 10 : 9);
    for (let a = -0.8; a <= 1.2; a += 0.25) {
      plotIso(ux + Math.cos(a) * 5.6, uy + Math.sin(a) * 5.6, 43.0, 12);
    }
    plotIso(ux + 4.4, uy + 3.8, 43.2, 13);
    if (blink) {
      plotIso(ux + 5.0, uy + 2.6, 40.2, 1); plotIso(ux + 5.4, uy + 1.6, 40.2, 1);
    } else {
      plotIso(ux + 5.2, uy + 2.6, 40.5, 1); plotIso(ux + 5.2, uy + 2.6, 39.6, 1);
      plotIso(ux + 5.5, uy + 1.6, 40.6, 13);
    }

    // 1px deep forest-black outline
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
return lamia_iso;
},
function(){
const siren_iso = (() => {
  // 歌うセイレーン　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff301812, // 1: deep sea-navy outline (#121830)
    0xff984a20, // 2: deep azure wing shadow (#204a98)
    0xffe08a3e, // 3: rich sea-bird azure wing / hair (#3e8ae0)
    0xfff8c680, // 4: bright sky feather edge (#80c6f8)
    0xfffff2e0, // 5: pale feather crest / singing mote (#e0f2ff)
    0xffffffff, // 6: pure white feather crest (#ffffff)
    0xff92a8ce, // 7: skin shadow (#cea892)
    0xffc0d6f8, // 8: warm graceful skin (#f8d6c0)
    0xffb28034, // 9: sea-witch teal dress (#3480b2)
    0xffe0c468, // 10: lit teal skirt rim (#68c4e0)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 40.5;
  const cy = 54.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz));
        }
      }
    }
  }

  function seg3D(x0, y0, z0, x1, y1, z1, r, cTop, cLeft, cRight) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      isoEll(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p, r, r, r, (_, ny, nz) => nz > 0.25 ? cTop : ny > 0 ? cLeft : cRight);
    }
  }

  function drawWing3D(bx, by, bz, side, flap) {
    for (let f = 0; f < 5; f++) {
      const len = 19 - f * 2.0;
      const elev = 0.35 - f * 0.24 + flap;
      const dx = side * -0.55;
      const dy = side * 0.82;
      for (let i = 0; i <= 16; i++) {
        const q = i / 16;
        const wx = bx + dx * q * len;
        const wy = by + dy * q * len;
        const wz = bz + Math.sin(elev) * q * len + Math.sin(q * Math.PI) * 2.6;
        const r = Math.max(0.65, (2.4 - f * 0.25) * (1 - q * 0.45));
        const c = q > 0.72 ? 6 : f === 0 ? 4 : q < 0.35 ? 2 : 3;
        isoEll(wx, wy, wz, r, r, r * 0.65, (_, __, nz) => nz > 0.3 && q > 0.55 ? 6 : c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const flap = Math.sin(phase * 2) * 0.26;
    const bob = Math.sin(phase * 2 - 0.5) * 2.2;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Pair of large layered 3D azure sea-bird wings flapping behind shoulders!
    drawWing3D(-2.5, -2.5, 31 + bob, -1, flap);
    drawWing3D(-2.5, 2.5, 31 + bob, 1, flap);

    // 2. Flowing royal-blue hair cascading down behind back
    for (let i = 0; i <= 18; i++) {
      const v = i / 18;
      isoEll(-3.5 - v * 6.5 + Math.sin(phase + v * 2.4) * 1.4, -2.0 - v * 2.5, 42 + bob - v * 26, 3.6, 3.2, 1.9, (_, ny, nz) => nz > 0.3 ? 4 : ny > 0 ? 3 : 2);
    }

    // 3. Hovering slender legs
    seg3D(-1.8, 1.8, 18 + bob, -3.5, 2.5, 7 + bob, 1.5, 8, 8, 7);
    seg3D(1.8, -1.8, 18 + bob, 1.0, -2.0, 5 + bob, 1.6, 8, 8, 7);

    // 4. Feathered teal sea-witch dress flaring gently
    for (let z = 0; z <= 14; z += 0.65) {
      const v = z / 14;
      const r = 9.0 - v * 4.8;
      for (let a = 0; a < 42; a++) {
        const ang = (a / 42) * TAU;
        const notch = Math.abs(Math.sin(ang * 4)) * 1.8;
        if (v < 0.22 && z < notch) continue;
        plotIso(Math.cos(ang) * r, Math.sin(ang) * r, z + 15 + bob, v < 0.28 ? 5 : Math.sin(ang) > Math.cos(ang) ? 10 : 9);
      }
    }

    // 5. Graceful upper torso & arm cleanly raised outward singing
    isoEll(0, 0, 31 + bob, 4.0, 4.2, 5.2, (_, ny, nz) => nz > 0.25 || ny > 0 ? 8 : 7);
    seg3D(2.2, -3.2, 33 + bob, 6.2, -7.8, 30 + bob, 1.35, 8, 8, 7);

    // 6. Head facing front-right + white feather crest + peaceful singing expression!
    isoEll(0.8, 0.4, 41.2 + bob, 5.0, 5.0, 5.4, (_, ny, nz) => nz > 0.25 || ny > 0 ? 8 : 7);
    isoEll(-0.8, 0.2, 44.8 + bob, 5.4, 5.4, 3.0, (_, ny, nz) => nz > 0.3 ? 4 : ny > 0 ? 3 : 2);
    for (let j = 0; j < 6; j++) {
      isoEll(-2.5 - j * 0.9, 1.5 + j * 0.4, 47.0 + bob + j * 0.5, 1.5 - j * 0.14, 1.4 - j * 0.14, 1.3, () => j < 3 ? 6 : 5);
    }
    plotIso(5.0, 2.6, 41.2 + bob, 1); plotIso(5.4, 1.6, 41.2 + bob, 1);
    plotIso(5.4, 2.4, 38.6 + bob, 2);

    // 7. Three pale-blue glowing singing motes floating upward from lips!
    for (let i = 0; i < 3; i++) {
      const mp = (u + i * 0.33) % 1;
      const mx = 9 + mp * 8 + Math.sin(mp * TAU + i) * 1.4;
      const my = 4 - mp * 3;
      const mz = 38 + bob + mp * 12;
      isoEll(mx, my, mz, 1.25, 1.25, 1.25, (_, __, nz) => nz > 0.3 && mp < 0.55 ? 6 : 5);
    }

    // 1px deep sea-navy outline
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
return siren_iso;
},
function(){
const grimreaper_iso = (() => {
  // 大鎌の死神リーパー　12fps・48コマ（2:1アイソメ立体）
  const S = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff160c0e, // 1: pure void-indigo outline (#0e0c16)
    0xff2c1a1c, // 2: jet-black cloak shadow (#1c1a2c)
    0xff4c3034, // 3: deep slate-charcoal robe (#34304c)
    0xff7a5458, // 4: lit indigo cloak edge fold (#58547a)
    0xff98a2a8, // 5: skull bone shadow (#a8a298)
    0xffd0dee4, // 6: pale ivory skull / bony hand (#e4ded0)
    0xffeefaff, // 7: skull specular crest (#fffafe)
    0xff867266, // 8: scythe dark steel (#667286)
    0xffd4bcac, // 9: gleaming silver scythe blade (#acbcd4)
    0xfffff2e8, // 10: cold silver razor glint (#e8f2ff)
    0xffffffff, // 11: pure icy blade shine (#ffffff)
    0xff2e486a, // 12: dark wood scythe handle (#6a482e)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 36.5;
  const cy = 54.5;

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

  function isoEll(wx, wy, wz, rx, ry, rz, fn) {
    const st = 0.65;
    for (let dz = -rz; dz <= rz; dz += st) {
      const nz = dz / rz;
      const sc = Math.sqrt(Math.max(0, 1 - nz * nz));
      const ex = rx * sc, ey = ry * sc;
      for (let dx = -ex; dx <= ex; dx += st) {
        const nx = dx / rx;
        const ym = ey * Math.sqrt(Math.max(0, 1 - (dx / Math.max(0.1, ex)) * (dx / Math.max(0.1, ex))));
        for (let dy = -ym; dy <= ym; dy += st) {
          plotIso(wx + dx, wy + dy, wz + dz, fn(nx, dy / ry, nz));
        }
      }
    }
  }

  function seg3D(x0, y0, z0, x1, y1, z1, r, cTop, cLeft, cRight) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      isoEll(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p, r, r, r, (_, ny, nz) => nz > 0.25 ? cTop : ny > 0 ? cLeft : cRight);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.sin(phase) * 2.2;
    const glintPos = u * 1.6 - 0.2;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Towering long wooden scythe shaft rising diagonally up-right in 3D!
    const shX0 = -8, shY0 = 8, shZ0 = 4 + bob * 0.4;
    const shX1 = 12, shY1 = -7, shZ1 = 44 + bob;
    seg3D(shX0, shY0, shZ0, shX1, shY1, shZ1, 1.15, 12, 12, 8);

    // Huge curved gleaming silver 3D scythe blade arcing prominently down-right!
    for (let i = 0; i <= 54; i++) {
      const p = i / 54;
      const bx = shX1 + Math.sin(p * Math.PI * 0.72) * 11.5 - p * 3.0;
      const by = shY1 - p * 3.5;
      const bz = shZ1 + 1.5 - p * 21.0 + Math.sin(p * Math.PI * 0.85) * 4.5;
      const w = (1 - Math.pow(p, 1.25)) * 3.6 + 0.55;
      const glint = Math.abs(p - glintPos) < 0.14;
      for (let s = -w; s <= w; s += 0.65) {
        const c = s > w * 0.25 ? (glint ? 11 : 10) : s > -w * 0.35 ? (glint ? 11 : 9) : 8;
        plotIso(bx + s * 0.75, by + s * 0.35, bz, c);
        plotIso(bx + s * 0.75, by + s * 0.35 + 0.7, bz, s > 0 ? c : 8);
      }
    }
    // Cold blade sparkle star near sweep tip
    if (glintPos > 0.1 && glintPos < 0.9) {
      const gp = glintPos;
      const gx = shX1 + Math.sin(gp * Math.PI * 0.72) * 11.5 - gp * 3.0;
      const gy = shY1 - gp * 3.5;
      const gz = shZ1 + 1.5 - gp * 21.0 + Math.sin(gp * Math.PI * 0.85) * 4.5;
      const sx = Math.round(cx + (gx - gy));
      const sy = Math.round(cy + (gx + gy) * 0.5 - gz);
      const sd = gx + gy + gz + 14;
      for (let k = -3; k <= 3; k++) {
        plotScreen(sx + k, sy, sd, Math.abs(k) <= 1 ? 11 : 10);
        plotScreen(sx, sy + k, sd, Math.abs(k) <= 1 ? 11 : 10);
      }
    }

    // 2. Flowing tattered 3D jet-black hooded cloak
    for (let z = 0; z <= 32; z += 0.65) {
      const v = z / 32;
      const r = 11.6 - v * 5.0;
      const sway = Math.sin(phase + (1 - v) * 2.2) * (1 - v) * 2.0;
      for (let a = 0; a < 44; a++) {
        const ang = (a / 44) * TAU;
        const tat = Math.sin(ang * 4.5 + phase * 2) * 2.6;
        if (v < 0.16 && z < 3.2 + tat) continue;
        const fold = Math.sin(ang * 5) * 0.5 + 0.5;
        let c = Math.sin(ang) > Math.cos(ang) ? (fold > 0.5 ? 4 : 3) : 2;
        if (v < 0.25 && fold < 0.35) c = 2;
        plotIso(Math.cos(ang) * r + sway, Math.sin(ang) * r, z + 3 + bob, c);
      }
    }

    // 3. Pointed grim hood overhanging deep hollow void
    isoEll(0, 0, 39.5 + bob, 8.2, 8.2, 8.8, (nx, ny, nz) => {
      if (nx > 0.22 && ny > 0.15 && nz > -0.25 && nz < 0.55) return 1;
      if (nz > 0.52) return 4;
      return ny > nx ? 3 : 2;
    });
    // Trailing pointed hood tip backward-left
    seg3D(-4.5, -2.5, 45.5 + bob, -12.0, -4.5, 42.5 + bob + Math.sin(phase) * 1.4, 2.8, 3, 2, 2);

    // 4. Crisp pale ivory skull face peeking from inside dark hood facing front-right!
    isoEll(4.6, 3.2, 38.8 + bob, 4.2, 4.2, 4.4, (_, ny, nz) => nz > 0.3 || ny > 0.2 ? 7 : nz < -0.55 ? 5 : 6);
    isoEll(7.6, 4.8, 39.2 + bob, 1.1, 1.1, 1.2, () => 1);
    plotIso(8.2, 2.8, 37.2 + bob, 1);
    plotIso(6.8, 5.2, 35.6 + bob, 1); plotIso(7.8, 4.2, 35.6 + bob, 1);

    // 5. Cloaked sleeves & pale skeletal bony hands clutching scythe shaft!
    seg3D(4.5, 2.0, 29 + bob, 6.2, -2.2, 32 + bob, 2.6, 3, 2, 2);
    isoEll(6.4, -2.4, 32 + bob, 2.0, 2.0, 1.9, (_, __, nz) => nz > 0.3 ? 7 : 6);
    seg3D(-3.5, 4.8, 25 + bob, -3.5, 5.0, 15 + bob, 2.5, 3, 2, 2);
    isoEll(-3.5, 5.2, 14.5 + bob, 1.9, 1.9, 1.8, (_, __, nz) => nz > 0.3 ? 7 : 6);

    // 1px pure void-indigo outline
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
return grimreaper_iso;
}
]);
