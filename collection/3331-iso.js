window.pixelBatch("3331-iso",[
function(){
const frostnova_iso = (() => {
  // 極寒の氷結波紋　12fps・48コマ（2:1アイソメ立体）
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
    0xff381e10, // 1: deep frost-navy outline (#101e38)
    0xff985822, // 2: glacial deep blue (#225898)
    0xffe29e44, // 3: crisp azure mid (#449ee2)
    0xfffcd886, // 4: bright ice cyan (#86d8fc)
    0xfffff4ca, // 5: pale frost crystal (#caf4ff)
    0xffffffff, // 6: pure white frost rim (#ffffff)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 43.5;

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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1;
    const exp = 0.68 + 0.32 * Math.sin(u * Math.PI);
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 21.5 * exp;

    // Extruded 6-pointed sharp radial ice crystal nova ring in 2:1 iso
    const segs = 260;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const starMod = Math.pow(Math.abs(Math.cos(a * 3)), 3.0);
      const rM = 0.72 + starMod * 0.28;
      const rr = R * rM;
      const h = 2.0 + starMod * 2.4;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let dr = -1.2; dr <= 1.2; dr += 0.6) {
        const wx = ca * (rr + dr), wy = sa * (rr + dr);
        plotIso(wx, wy, h, starMod > 0.35 ? 6 : 4);
        if (Math.abs(dr) >= 0.9) {
          const isLeft = sa > ca;
          for (let kz = 0; kz < h; kz += 0.7) plotIso(wx, wy, kz, isLeft ? 3 : 2);
        }
      }
    }

    // 6 sharp barbed raised ice spike rays radiating across the floor plane
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      const steps = 26;
      for (let j = 0; j <= steps; j++) {
        const p = j / steps;
        const rr = 3 + p * R * 0.96;
        const hw = (1 - p * 0.65) * 2.0;
        const h = (1 - p * 0.45) * 3.8;
        const nx = -sa, ny = ca;
        for (let s = -hw; s <= hw; s += 0.65) {
          const wx = ca * rr + nx * s, wy = sa * rr + ny * s;
          plotIso(wx, wy, h, Math.abs(s) < hw * 0.35 && p > 0.12 ? 6 : 4);
          if (Math.abs(s) >= hw - 0.65) {
            plotIso(wx, wy, h * 0.45, s > 0 ? 3 : 2);
            plotIso(wx, wy, 0.2, 2);
          }
        }
        if (j === 12 || j === 18) {
          const ba1 = a + 0.52, ba2 = a - 0.52;
          for (let b = 1; b <= 5; b++) {
            plotIso(ca * rr + Math.cos(ba1) * b, sa * rr + Math.sin(ba1) * b, 2.0, b < 3 ? 6 : 4);
            plotIso(ca * rr + Math.cos(ba2) * b, sa * rr + Math.sin(ba2) * b, 2.0, b < 3 ? 6 : 4);
          }
        }
      }
    }

    // Expanding thin white inner frost echo ring
    const ir = ((u + 0.25) % 1) * 0.85 * R;
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      plotIso(Math.cos(a) * ir, Math.sin(a) * ir, 3.0, ir < R * 0.5 ? 6 : 5);
    }

    // Central raised frozen jewel octahedron star
    for (let dz = -3.8; dz <= 4.5; dz += 0.65) {
      const rem = 3.8 - Math.abs(dz * 0.85);
      if (rem < 0) continue;
      for (let dx = -rem; dx <= rem; dx += 0.65) {
        const ym = rem - Math.abs(dx);
        for (let dy = -ym; dy <= ym; dy += 0.65) {
          plotIso(dx, dy, 2.6 + dz, dz > 0.6 ? 6 : dy > dx ? 5 : 3);
        }
      }
    }

    // Floating white cold-mist specks peeling upward off frozen nova
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + 0.2;
      const rr = 12 + sp * 8;
      plotIso(Math.cos(a) * rr, Math.sin(a) * rr, 4 + sp * 16, sp < 0.5 ? 6 : 5);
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
return frostnova_iso;
},
function(){
const sleepbubbles_iso = (() => {
  // 眠りの夢泡エフェクト　12fps・48コマ（2:1アイソメ立体）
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
    0xff482228, // 1: soft twilight-plum outline (#282248)
    0xffba6c62, // 2: periwinkle shadow rim (#626cba)
    0xfff0b292, // 3: dream sky-blue mid rim (#92b2f0)
    0xfff6acc2, // 4: soft lavender soap sheen (#c2acf6)
    0xfffff0e0, // 5: pale translucent glint (#e0f0ff)
    0xffffffff, // 6: pure white bubble shine (#ffffff)
    0xffaef0ff, // 7: tiny dreamy pale-gold star (#fff0ae)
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

  function isoDreamBubble(wx, wy, wz, r, tint) {
    const sx = Math.round(cx + (wx - wy));
    const sy = Math.round(cy + (wx + wy) * 0.5 - wz);
    const d0 = wx + wy + wz;
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const norm = d / r;
        const px = sx + dx, py = sy + dy;
        if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
        const check = ((px + py) & 1) === 0;
        let c = 0;
        if (norm > 0.78) {
          c = dx > 0.25 * r && dy > 0.25 * r ? 2 : dx < -0.2 * r && dy < -0.2 * r ? 5 : (tint ? 4 : 3);
        } else if (norm > 0.62 && check) {
          c = tint ? 4 : 5;
        } else if (dx < -r * 0.22 && dy < -r * 0.22 && norm < 0.76 && norm > 0.32) {
          c = 6;
        } else if (dx > r * 0.25 && dy > r * 0.3 && norm < 0.72 && norm > 0.45) {
          c = tint ? 3 : 4;
        }
        if (c) {
          const idx = py * S + px;
          const z = d0 + Math.sqrt(Math.max(0, r * r - d * d));
          if (z >= zbuf[idx]) {
            zbuf[idx] = z;
            grid[idx] = c;
          }
        }
      }
    }
  }

  function star3D(wx, wy, wz, big) {
    plotIso(wx, wy, wz, big ? 6 : 7);
    if (big) {
      plotIso(wx, wy, wz + 1.1, 7); plotIso(wx, wy, wz - 1.1, 7);
      plotIso(wx - 1.1, wy + 1.1, wz, 7); plotIso(wx + 1.1, wy - 1.1, wz, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 5 dreamy translucent soap bubbles ascending diagonally in 2:1 iso depth
    const bubs = [
      { bx: -7, by: 9, bz: -16, dx: 9, dy: -9, dz: 34, r: 9.8, tint: 0, off: 0.22 },
      { bx: 3, by: 6, bz: -18, dx: 7, dy: -8, dz: 36, r: 6.8, tint: 1, off: 0.56 },
      { bx: -11, by: 3, bz: -9, dx: 8, dy: -6, dz: 30, r: 5.9, tint: 1, off: 0.80 },
      { bx: -3, by: -3, bz: -12, dx: 10, dy: -10, dz: 33, r: 8.0, tint: 0, off: 0.04 },
      { bx: -8, by: 10, bz: -20, dx: 6, dy: -6, dz: 26, r: 5.0, tint: 0, off: 0.40 },
    ];
    for (let i = 0; i < bubs.length; i++) {
      const b = bubs[i];
      const bp = (u + b.off) % 1;
      const sway = Math.sin(bp * TAU + i * 1.4) * 2.2;
      const wx = b.bx + b.dx * bp + sway;
      const wy = b.by + b.dy * bp - sway * 0.5;
      const wz = b.bz + b.dz * bp;
      if (bp < 0.86) {
        const sc = bp < 0.12 ? 0.65 + (bp / 0.12) * 0.35 : 1.0;
        isoDreamBubble(wx, wy, wz, b.r * sc, b.tint);
      } else {
        const pp = (bp - 0.86) / 0.14;
        const sr = b.r * (0.85 + pp * 0.35);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU + i;
          plotIso(wx + Math.cos(a) * sr * 0.7, wy + Math.sin(a) * sr * 0.7, wz + Math.sin(a) * sr * 0.4, pp < 0.5 ? 6 : 4);
        }
      }
    }

    // Tiny pale gold/white dreamy star specks drifting in 3D
    const stars = [
      { x: -13, y: 12, z: 14, big: 1, off: 0.1 },
      { x: 11, y: -12, z: 17, big: 1, off: 0.4 },
      { x: 8, y: -4, z: -10, big: 0, off: 0.7 },
      { x: -12, y: 6, z: -3, big: 0, off: 0.25 },
      { x: -1, y: -6, z: 22, big: 1, off: 0.85 },
      { x: 14, y: -2, z: 2, big: 0, off: 0.55 },
    ];
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sp = (u * 2 + s.off) % 1;
      star3D(s.x, s.y, s.z + Math.sin(phase * 2 + i) * 2.0, s.big && sp < 0.65);
    }

    // 1px soft twilight-plum outline (skip enclosed inner holes!)
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const cnt = (grid[idx - 1] ? 1 : 0) + (grid[idx + 1] ? 1 : 0) + (grid[idx - S] ? 1 : 0) + (grid[idx + S] ? 1 : 0);
        if (cnt > 0 && cnt < 3) out[idx] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) data[i] = PAL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleepbubbles_iso;
},
function(){
const confuseorbit_iso = (() => {
  // 混乱のくるくる星　12fps・48コマ（2:1アイソメ立体）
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
    0xff102236, // 1: warm bronze-brown outline (#362210)
    0xff186ca4, // 2: deep amber star edge (#a46c18)
    0xff24a8e4, // 3: warm golden orbit track (#e4a824)
    0xff3ad4fe, // 4: vivid yellow star (#fed43a)
    0xff86f2ff, // 5: bright lemon highlight (#fff286)
    0xfff6ffff, // 6: pure white front sparkle (#fffff6)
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

  function star3D(wx, wy, wz, rOut, rot, frontGlow) {
    const sx0 = Math.round(cx + (wx - wy));
    const sy0 = Math.round(cy + (wx + wy) * 0.5 - wz);
    const d0 = wx + wy + wz;
    const rIn = rOut * 0.44;
    const ri = Math.ceil(rOut + 2);
    // Extruded beveled 3D thickness (dark bronze back shift -> vivid yellow body -> lemon/white front face)
    for (let layer = -2; layer <= 0; layer++) {
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rOut + 0.5) continue;
          const a = Math.atan2(dy, dx) - rot;
          const sector = (((a % (TAU / 5)) + TAU / 5) % (TAU / 5)) / (TAU / 5);
          const tri = Math.abs(sector - 0.5) * 2;
          const maxR = rIn + (rOut - rIn) * Math.pow(1 - tri, 1.35);
          if (d <= maxR) {
            let c;
            if (layer < 0) c = dy < 0 ? 3 : 2;
            else if (frontGlow) c = d < maxR * 0.56 ? 6 : 5;
            else c = d < maxR * 0.52 ? 5 : dx < 0 && dy < 0 ? 5 : d > maxR * 0.78 ? 2 : 4;
            plotScreen(sx0 + dx - layer * 0.8, sy0 + dy + Math.abs(layer) * 0.8, d0 + layer * 0.5, c);
          }
        }
      }
    }
    if (frontGlow) {
      const fl = Math.round(rOut + 3);
      for (let k = -fl; k <= fl; k++) {
        plotScreen(sx0 + k, sy0, d0 + 6, Math.abs(k) < rOut * 0.6 ? 6 : 5);
        plotScreen(sx0, sy0 + k, d0 + 6, Math.abs(k) < rOut * 0.6 ? 6 : 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 19.5;
    function orbitPos(a) {
      return [Math.cos(a) * R, Math.sin(a) * R, Math.sin(a) * 3.2];
    }

    // Extruded thin 2:1 isometric golden orbit ring track
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      const [ox, oy, oz] = orbitPos(a);
      const front = (ox + oy) > 0;
      plotIso(ox, oy, oz + 0.8, front ? 5 : 4);
      plotIso(ox, oy, oz, front ? 3 : 2);
      plotIso(ox, oy, oz - 0.7, 2);
    }

    // Trailing speed ribbons behind each chasing star
    for (let k = 0; k < 3; k++) {
      const headA = phase + k * (TAU / 3);
      for (let j = 1; j <= 18; j++) {
        const lag = j / 18;
        const [tx, ty, tz] = orbitPos(headA - lag * 0.7);
        const c = lag < 0.35 ? 6 : lag < 0.65 ? 5 : 4;
        plotIso(tx, ty, tz + 1.0, c);
        if (lag < 0.6) plotIso(tx, ty, tz, 3);
      }
    }

    // 3 chunky beveled 3D yellow five-pointed stars chasing in 2:1 iso orbit!
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const [sx, sy, sz] = orbitPos(a);
      const depth = ((sx + sy) / (R * 1.414) + 1) * 0.5;
      star3D(sx, sy, sz + 1.0, 5.2 + depth * 2.5, a * 0.5 - Math.PI * 0.5, depth > 0.76);
    }

    // Tiny floating dizzy sparkles above/below track
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const [sx, sy, sz] = orbitPos(phase - i * 1.05);
      plotIso(sx, sy, sz + (i % 2 ? -5 : 5) * (0.5 + sp * 0.5), sp < 0.5 ? 6 : 5);
    }

    // 1px warm bronze-brown outline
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
return confuseorbit_iso;
},
function(){
const poisondrips_iso = (() => {
  // 滴る毒液エフェクト　12fps・48コマ（2:1アイソメ立体）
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
    0xff200c16, // 1: deep toxic plum outline (#160c20)
    0xff621644, // 2: dark poison purple (#441662)
    0xffb82e88, // 3: rich venomous violet (#882eb8)
    0xffe860c2, // 4: vivid purple glint (#c260e8)
    0xff2aa43e, // 5: dark toxic green (#3ea42a)
    0xff34e888, // 6: vivid venom lime (#88e834)
    0xffa8ffde, // 7: glossy specular highlight (#deffa8)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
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

  function isoDrop(wx, wy, wz, r, tailH, greenMix) {
    const ti = Math.ceil(tailH * 1.1);
    for (let j = 1; j <= ti; j++) {
      const v = j / Math.max(1, ti);
      const tr = Math.max(0.45, r * (1 - v) * 0.7);
      for (let dx = -tr; dx <= tr; dx += 0.65) {
        const ym = Math.sqrt(Math.max(0, tr * tr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.65) {
          plotIso(wx + dx, wy + dy, wz + j * 0.9, dy > dx ? (greenMix ? 6 : 4) : (greenMix ? 5 : 2));
        }
      }
    }
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 0.68) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += 0.68) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.68) {
          const shine = dz > r * 0.3 && dx < 0 && dy > 0;
          const c = shine ? 7 : dz > r * 0.15 ? (greenMix ? 6 : 4) : dy > dx ? (greenMix ? 5 : 3) : 2;
          plotIso(wx + dx, wy + dy, wz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const swell = Math.sin(phase) * 0.5 + 0.5;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Extruded 2:1 isometric bottom swirling poison puddle
    const pR = 16.5;
    for (let wx = -pR; wx <= pR; wx += 0.65) {
      for (let wy = -pR; wy <= pR; wy += 0.65) {
        const d = Math.hypot(wx, wy) / pR;
        if (d > 1.0) continue;
        const green = Math.sin(wx * 0.25 - wy * 0.2 - phase) > 0.12;
        plotIso(wx, wy, 2.2, d > 0.80 ? 2 : green ? 6 : 3);
        if (d > 0.92 && wx + wy > -14) {
          plotIso(wx, wy, 1.1, wy > wx ? (green ? 5 : 3) : 2);
          plotIso(wx, wy, 0.0, 2);
        }
      }
    }

    // Two glossy purple bubbles swelling & popping on the puddle
    const b1p = (u * 2 + 0.1) % 1;
    if (b1p < 0.75) {
      isoDrop(-7, 5, 2.5 + b1p * 2.5, 2.2 + Math.sin(b1p * Math.PI) * 2.3, 0, 0);
    } else {
      const pp = (b1p - 0.75) / 0.25;
      plotIso(-9 - pp * 2, 5, 6 + pp * 3, 4);
      plotIso(-5 + pp * 2, 5, 6 + pp * 3, 7);
    }
    const b2p = (u * 2 + 0.6) % 1;
    if (b2p < 0.75) {
      isoDrop(7, -5, 2.5 + b2p * 2.5, 2.0 + Math.sin(b2p * Math.PI) * 2.1, 0, 1);
    } else {
      const pp = (b2p - 0.75) / 0.25;
      plotIso(5 - pp * 2, -5, 5 + pp * 3, 6);
      plotIso(9 + pp * 2, -5, 5 + pp * 3, 7);
    }

    // 2. Upper hanging 3D viscous poison blob swelling and releasing drops!
    for (let wx = -12; wx <= 12; wx += 0.52) {
      for (let wy = -10; wy <= 10; wy += 0.52) {
        const d2 = (wx / 12) * (wx / 12) + (wy / 10) * (wy / 10);
        if (d2 > 1.0) continue;
        const hBot = 36 - Math.exp(-d2 * 4.0) * (3.5 + swell * 4.5);
        const hTop = 41 + Math.sqrt(Math.max(0, 1 - d2)) * 3.8;
        const green = wx > 2;
        for (let wz = hBot; wz <= hTop; wz += 1.0) {
          const isTop = wz > hTop - 1.1;
          const shine = isTop && wx < -2 && wy > 1;
          plotIso(wx, wy, wz, shine ? 7 : isTop ? (green ? 6 : 4) : (wy > wx ? (green ? 5 : 3) : 2));
        }
      }
    }

    // 3. Falling 3D viscous teardrops plummeting from upper blob to bottom puddle
    const drops = [
      { x: 0, y: 0, off: 0.00, r: 4.1, tail: 7.5, green: 1 },
      { x: -6, y: 5, off: 0.38, r: 3.1, tail: 5.5, green: 0 },
      { x: 7, y: -4, off: 0.68, r: 3.3, tail: 6.0, green: 1 },
    ];
    for (let i = 0; i < drops.length; i++) {
      const dr = drops[i];
      const dp = (u + dr.off) % 1;
      if (dp < 0.78) {
        const k = dp / 0.78;
        const wz = 34 - k * k * 30;
        isoDrop(dr.x, dr.y, wz, dr.r * (0.9 + 0.14 * Math.sin(k * Math.PI)), dr.tail * (0.8 + k * 0.55), dr.green);
      }
    }

    // 1px deep toxic plum outline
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
return poisondrips_iso;
},
function(){
const burnsparks_iso = (() => {
  // 燃え移る火傷炎　12fps・36コマ（2:1アイソメ立体）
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
    0xff100e2e, // 1: deep ember outline (#2e0e10)
    0xff161686, // 2: dark crimson shadow (#861616)
    0xff162ece, // 3: bright burn red (#ce2e16)
    0xff186cf4, // 4: vivid flame orange (#f46c18)
    0xff26b2fe, // 5: bright amber (#feb226)
    0xff5ce4ff, // 6: golden inner lick (#ffe45c)
    0xffccfaff, // 7: hot pale-gold heart (#fffacc)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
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

  function flamelet3D(bx, by, h, rBase, sway, phase) {
    const steps = Math.ceil(h * 1.3);
    for (let j = 0; j <= steps; j++) {
      const v = j / Math.max(1, steps);
      const wz = rBase * 0.55 + v * h;
      const wx = bx + Math.sin(v * 5.0 - phase * 2) * sway * v;
      const wy = by + Math.cos(v * 4.5 - phase * 2) * sway * 0.5 * v;
      const r = v < 0.2 ? rBase * (0.75 + Math.sin(v / 0.2 * Math.PI * 0.5) * 0.25) : rBase * Math.pow(Math.max(0, 1 - v), 0.72);
      if (r < 0.4) continue;
      for (let dx = -r; dx <= r; dx += 0.6) {
        const ym = Math.sqrt(Math.max(0, r * r - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.6) {
          const dist = Math.hypot(dx, dy) / Math.max(0.4, r);
          // Front cutaway heat map so glowing white-gold heart radiates clearly forward!
          const frontGlow = ((dx + dy) > 0 && Math.abs(dx - dy) < r * 0.85) ? 0.38 : 0;
          const heat = (1 - dist * 0.55) * (1 - v * 0.58) + frontGlow + (dy > dx ? 0.08 : -0.15);
          const c = heat > 0.90 ? 7 : heat > 0.72 ? 6 : heat > 0.52 ? 5 : heat > 0.36 ? 4 : heat > 0.2 ? 3 : 2;
          plotIso(wx + dx, wy + dy, wz, c);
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

    // Three irregular flickering 3D burn flamelets arranged in isometric triangle
    flamelet3D(-10, 7, 25 + Math.sin(phase * 2 + 0.2) * 6, 6.2, -3.0, phase + 0.3);
    flamelet3D(11, -5, 23 + Math.cos(phase * 2 + 1.0) * 6, 5.9, 3.2, phase + 2.1);
    flamelet3D(0, 0, 35 + Math.sin(phase * 2 + 2.2) * 7, 7.6, 2.8, phase + 1.2);

    // Floating 3D fiery ember cubes curling upward above flames
    for (let i = 0; i < 6; i++) {
      const ep = (u * 2 + i * 0.17) % 1;
      const a = i * (TAU / 6) + phase * 0.5;
      const rr = 8 + (i % 3) * 4;
      const wz = 22 + ep * 22;
      const c = ep < 0.35 ? 6 : ep < 0.7 ? 4 : 3;
      plotIso(Math.cos(a) * rr, Math.sin(a) * rr, wz, c);
      plotIso(Math.cos(a) * rr, Math.sin(a) * rr, wz + 0.9, c === 6 ? 7 : c);
      plotIso(Math.cos(a) * rr + 0.7, Math.sin(a) * rr, wz, 2);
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
return burnsparks_iso;
},
function(){
const stunbolts_iso = (() => {
  // 痺れの電撃スパーク　12fps・36コマ（2:1アイソメ立体）
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    0x00000000,
    0xff101a24, // 1: dark bronze-black outline (#241a10)
    0xff125a92, // 2: deep amber edge (#925a12)
    0xff1ca8e8, // 3: rich electric gold (#e8a81c)
    0xff34dafe, // 4: vivid paralyze yellow (#feda34)
    0xff98f6ff, // 5: bright lemon glow (#fff698)
    0xffffffff, // 6: pure white spark core (#ffffff)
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
    for (let dx = -r; dx <= r; dx += 0.65) {
      for (let dy = -r; dy <= r; dy += 0.65) plotIso(wx + dx, wy + dy, wz + r, cTop);
      for (let dz = -r; dz <= r; dz += 0.65) plotIso(wx + dx, wy + r, wz + dz, cLeft);
    }
    for (let dy = -r; dy <= r; dy += 0.65) {
      for (let dz = -r; dz <= r; dz += 0.65) plotIso(wx + r, wy + dy, wz + dz, cRight);
    }
  }

  function bolt3D(pts, r, active) {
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
          r, active ? 6 : 4, active ? 4 : 3, 2
        );
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = (t / 3) | 0;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Three extruded 3D jagged lightning bolts snapping alternately in isometric space!
    const a1 = (step % 3) !== 2;
    const j1 = Math.sin(step * 2.1) * 2.0;
    bolt3D([[-15, 11, 16], [-10 + j1, 6, 9], [-12 - j1, 9, 2], [-5, 4, -2]], a1 ? 1.5 : 1.0, a1);

    const a2 = ((step + 1) % 3) !== 2;
    const j2 = Math.cos(step * 2.5) * 2.0;
    bolt3D([[15, -10, 17], [9 + j2, -5, 9], [12 - j2, -8, 2], [6, -3, -3]], a2 ? 1.5 : 1.0, a2);

    const a3 = ((step + 2) % 3) !== 2;
    const j3 = Math.sin(step * 3.1 + 1) * 2.2;
    bolt3D([[-11, -3, -10], [-3, 5 + j3, -13], [4, 2 - j3, -19], [13, 6, -12]], a3 ? 1.6 : 1.1, a3);

    // Connecting central crackling arc
    bolt3D([[-5, 4, -2], [0, Math.sin(step * 2.7) * 2.5, 4], [6, -3, -3]], 0.9, (step % 2) === 0);

    // Crisp 3D twinkling spark cubes bursting around the 3 bolts
    const sparks = [
      [-15, 14, 4], [0, 0, 22], [16, -12, 3], [-8, -10, -21],
      [9, 10, -20], [0, 0, -4], [-10, 10, 22], [10, -10, 21]
    ];
    for (let i = 0; i < sparks.length; i++) {
      if (((step + i) % 3) >= 2) continue;
      const [sx, sy, sz] = sparks[i];
      boxIso(sx, sy, sz, (step + i) % 2 === 0 ? 1.15 : 0.85, 6, 5, 3);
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
return stunbolts_iso;
},
function(){
const speedafterimage_iso = (() => {
  // 加速の疾風リング　12fps・36コマ（2:1アイソメ立体）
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
    0xff3a2210, // 1: deep aero-navy outline (#10223a)
    0xffa86624, // 2: crisp wind blue shade (#2466a8)
    0xffecb24e, // 3: bright sky cyan (#4eb2ec)
    0xffffe4a2, // 4: pale sonic cyan (#a2e4ff)
    0xffffffff, // 5: pure white speed streak (#ffffff)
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

  function windRing3D(posAlong, R, thick) {
    // Move rings from front-right (+posAlong) toward back-left (-posAlong) in isometric perspective
    const cxw = posAlong * 0.72;
    const cyw = -posAlong * 0.72;
    const steps = 140;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Orient ring plane open toward viewer so 3D oval hoops clearly read in 2:1 iso!
      const rx = cxw + ca * R * 0.38;
      const ry = cyw - ca * R * 0.58;
      const rz = sa * R * 1.12;
      const isTop = sa > 0.25;
      const isFront = ca > 0.0;
      for (let dt = -thick; dt <= thick; dt += 0.65) {
        plotIso(rx + dt * 0.55, ry + dt * 0.45, rz, isTop ? 5 : isFront ? 4 : 2);
        plotIso(rx + dt * 0.55, ry + dt * 0.45, rz + 0.65, isTop ? 5 : isFront ? 5 : 3);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 6 sharp 3D speed lines racing right-front -> left-back along iso rush vector
    const lines = [
      { dy: -9, dz: 12, len: 14, off: 0.05 },
      { dy: 8, dz: 7, len: 16, off: 0.42 },
      { dy: -7, dz: -1, len: 14, off: 0.78 },
      { dy: 10, dz: -4, len: 17, off: 0.18 },
      { dy: -4, dz: -11, len: 15, off: 0.60 },
      { dy: 5, dz: -13, len: 14, off: 0.88 },
    ];
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const lp = (u * 2 + ln.off) % 1;
      const posR = 16 - lp * 24;
      for (let j = 0; j < ln.len; j++) {
        const p = j / ln.len;
        const pos = posR - (1 - p) * ln.len * 0.9;
        const wx = pos * 0.72 + ln.dy * 0.55;
        const wy = -pos * 0.72 + ln.dy * 0.55;
        const c = p > 0.7 ? 5 : p > 0.35 ? 4 : 3;
        plotIso(wx, wy, ln.dz, c);
        if (i % 2 === 1 && p > 0.45) plotIso(wx, wy, ln.dz - 0.9, 3);
      }
    }

    // 3 extruded 3D wind rings sweeping backward in iso depth!
    for (let k = 0; k < 3; k++) {
      const rp = (u + k / 3) % 1;
      const pos = 11 - rp * 22;
      const R = 15.0 - rp * 4.8;
      const thick = 1.5 - rp * 0.5;
      windRing3D(pos, R, thick);
    }

    // 1px deep aero-navy outline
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
return speedafterimage_iso;
},
function(){
const drainlink_iso = (() => {
  // 生命吸収の光線　12fps・36コマ（2:1アイソメ立体）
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
    0xff140a2a, // 1: deep maroon-black outline (#2a0a14)
    0xff26127a, // 2: dark blood crimson (#7a1226)
    0xff3a20c6, // 3: vivid life-drain red (#c6203a)
    0xff6c58f4, // 4: bright rose glow (#f4586c)
    0xffbcb2ff, // 5: pale pink pulse (#ffb2bc)
    0xfff8ffff, // 6: pure white glint (#fffff8)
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

  function isoSphere(wx, wy, wz, r, cTop, cLeft, cRight, cCore) {
    const st = 0.72;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += st) {
      const rr = Math.sqrt(Math.max(0, r * r - dz * dz));
      for (let dx = -rr; dx <= rr; dx += st) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += st) {
          const dist = Math.hypot(dx, dy, dz) / Math.max(0.2, r);
          plotIso(wx + dx, wy + dy, wz + dz, dist < 0.48 && dz > 0 ? cCore : dz > r * 0.3 ? cTop : dy > dx ? cLeft : cRight);
        }
      }
    }
  }

  function beamPos(p, phase) {
    const x = -11.5 + p * 23.0;
    const y = 11.5 - p * 23.0;
    const z = Math.sin(p * 8.5 + phase * 2) * 4.8 * Math.sin(p * Math.PI);
    return [x, y, z];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Wavy 3D crimson energy tether linking right source node to left drain orb
    for (let i = 0; i <= 80; i++) {
      const p = i / 80;
      const [bx, by, bz] = beamPos(p, phase);
      const r = 1.45 + Math.sin(p * Math.PI) * 0.7;
      isoSphere(bx, by, bz, r, 4, 3, 2, 5);
    }

    // Helical secondary strand winding around the 3D beam
    for (let i = 0; i <= 80; i++) {
      const p = i / 80;
      const [bx, by, bz] = beamPos(p, phase);
      const a = p * 10 + phase * 3;
      const rad = 5.4 * Math.sin(p * Math.PI);
      plotIso(bx + Math.sin(a) * rad * 0.4, by + Math.sin(a) * rad * 0.4, bz + Math.cos(a) * rad, p < 0.4 ? 5 : 4);
      plotIso(bx + Math.sin(a) * rad * 0.4, by + Math.sin(a) * rad * 0.4, bz + Math.cos(a) * rad - 0.8, 3);
    }

    // 5 bright crimson life-orbs streaming right -> left along tether
    for (let k = 0; k < 5; k++) {
      const op = (u + k / 5) % 1;
      const p = 1 - op;
      const [bx, by, bz] = beamPos(p, phase);
      const r = 2.4 + (op > 0.65 ? (op - 0.65) * 2.1 : 0);
      isoSphere(bx, by, bz, r, 5, 4, 2, 6);
    }

    // Right source drain cluster orb
    isoSphere(11.5, -11.5, 0, 3.6, 5, 4, 2, 6);

    // Left bright pulsing absorption core sphere!
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 5), 1.6);
    const lr = 6.2 + pulse * 2.0;
    isoSphere(-11.5, 11.5, 0, lr, 5, 4, 2, 6);
    const sx = Math.round(cx + (-11.5 - 11.5));
    const sy = Math.round(cy + (-11.5 + 11.5) * 0.5);
    const fl = Math.round(5 + pulse * 5);
    for (let k = -fl; k <= fl; k++) {
      plotScreen(sx + k, sy, 40, Math.abs(k) < 3 ? 6 : 5);
      plotScreen(sx, sy + k, 40, Math.abs(k) < 3 ? 6 : 5);
    }

    // 1px deep maroon-black outline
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
return drainlink_iso;
},
function(){
const charmhearts_iso = (() => {
  // 魅了の桃色ハート波　12fps・48コマ（2:1アイソメ立体）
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
    0xff2c144c, // 1: warm berry-plum outline (#4c142c)
    0xff6030ba, // 2: deep rose heart shade (#ba3060)
    0xff905cee, // 3: vivid charm pink (#ee5c90)
    0xffc6a2ff, // 4: soft blush pink (#ffa2c6)
    0xffecdaff, // 5: pale glossy rim (#ffdaec)
    0xffffffff, // 6: pure white sparkle / shine (#ffffff)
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

  function drawHeart3D(wx, wy, wz, scale) {
    const sx0 = Math.round(cx + (wx - wy));
    const sy0 = Math.round(cy + (wx + wy) * 0.5 - wz);
    const d0 = wx + wy + wz;
    const ri = Math.ceil(scale * 1.4 + 2);
    // Thick extruded beveled 3D heart layers (deep berry back-right rim -> vivid glossy front!)
    for (let layer = -3; layer <= 0; layer++) {
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const nx = dx / scale;
          const ny = -dy / scale + 0.16;
          const v = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
          if (v > 0) continue;
          const dRim = Math.abs(v);
          let c = 3;
          if (layer < 0) c = (ny > 0.35 && nx < 0) ? 4 : 2;
          else if (dRim < 0.35 && nx > 0.1 && ny < 0.1) c = 2;
          else if (dRim < 0.32 && nx < 0 && ny > 0.15) c = 5;
          else if (ny < -0.25 && nx > 0.0) c = 2;
          else if (nx < -0.15 && ny > 0.15) c = 4;
          plotScreen(sx0 + dx - layer * 0.9, sy0 + dy - layer * 0.4, d0 + layer * 0.8, c);
        }
      }
    }
    // Glossy specular twin dot on upper-left lobe
    const hx = Math.round(sx0 - scale * 0.45);
    const hy = Math.round(sy0 - scale * 0.38);
    plotScreen(hx, hy, d0 + 2, 6);
    if (scale >= 6) {
      plotScreen(hx + 1, hy - 1, d0 + 2, 6);
      plotScreen(hx, hy + 1, d0 + 2, 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 3 chunky 3D extruded hearts swaying gracefully upward in isometric space
    const hearts = [
      { bx: 0, by: 0, bz: -18, h: 36, sc: 9.8, sway: 4.5, off: 0.28 },
      { bx: -10, by: 7, bz: -20, h: 38, sc: 7.0, sway: -3.2, off: 0.62 },
      { bx: 10, by: -6, bz: -16, h: 34, sc: 6.4, sway: 3.2, off: 0.02 },
    ];
    for (let i = 0; i < hearts.length; i++) {
      const hr = hearts[i];
      const hp = (u + hr.off) % 1;
      const sway = Math.sin(hp * TAU + i * 1.4) * hr.sway;
      const pop = hp < 0.12 ? 0.65 + (hp / 0.12) * 0.35 : hp > 0.86 ? 1.0 - ((hp - 0.86) / 0.14) * 0.55 : 1.0;
      drawHeart3D(hr.bx + sway * 0.6, hr.by - sway * 0.4, hr.bz + hp * hr.h, hr.sc * pop);
    }

    // Sweet floating light motes & cross sparkles rising softly
    const motes = [
      { x: -13, y: 11, z0: -8, h: 28, off: 0.12 },
      { x: 14, y: -11, z0: -10, h: 29, off: 0.44 },
      { x: -4, y: 3, z0: -14, h: 36, off: 0.72 },
      { x: 5, y: -4, z0: -15, h: 35, off: 0.32 },
      { x: -12, y: 6, z0: 6, h: 18, off: 0.84 },
      { x: 12, y: -6, z0: 5, h: 20, off: 0.56 },
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mp = (u + m.off) % 1;
      const wz = m.z0 + mp * m.h;
      const wx = m.x + Math.sin(phase * 2 + i) * 1.4;
      plotIso(wx, m.y, wz, mp < 0.5 ? 6 : 5);
      if (i < 3 && mp < 0.55) {
        plotIso(wx, m.y, wz + 1.0, 4); plotIso(wx, m.y, wz - 1.0, 4);
        plotIso(wx + 1.0, m.y - 1.0, wz, 4); plotIso(wx - 1.0, m.y + 1.0, wz, 4);
      }
    }

    // 1px warm berry-plum outline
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
return charmhearts_iso;
},
function(){
const fearwave_iso = (() => {
  // 威圧の暗黒波　12fps・36コマ（2:1アイソメ立体）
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
    0xff0c060e, // 1: obsidian outline (#0e060c)
    0xff160c22, // 2: jet-black shadow wave (#220c16)
    0xff221276, // 3: deep menacing maroon (#761222)
    0xff2e1cc6, // 4: dark ominous crimson (#c61c2e)
    0xff443af4, // 5: sharp dread scarlet rim (#f43a44)
    0xff9ea4ff, // 6: crackling pale-red edge glint (#ffa49e)
  ];

  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 39.5;
  const cy = 44.5;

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

  function jaggedWaveWall(baseR, amp, teeth, h, rot, cDark, cMid, cHi, trem) {
    const segs = 220;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      const saw = Math.abs(Math.sin((a + rot) * teeth * 0.5)) * 2 - 1;
      const r = baseR + saw * amp;
      const wx = Math.cos(a) * r + trem;
      const wy = Math.sin(a) * r;
      const isLeft = Math.sin(a) > Math.cos(a);
      plotIso(wx, wy, h, saw > 0.35 ? cHi : cMid);
      plotIso(wx + 0.5, wy, h, saw > 0.4 ? cHi : cMid);
      for (let kz = 0; kz < h; kz += 0.85) {
        plotIso(wx, wy, kz, isLeft ? cMid : cDark);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const trem = Math.sin(phase * 6) * 0.6;
    grid.fill(0);
    zbuf.fill(-1e9);

    // Three extruded 3D menacing jagged sawtooth dread rings pulsing outward in 2:1 iso
    const rings = [0, 0.33, 0.66];
    for (let k = 0; k < rings.length; k++) {
      const rp = (u + rings[k]) % 1;
      const r = 6.2 + rp * 14.5;
      const h = 4.6 * (1 - rp * 0.38) + 1.2;
      const amp = 1.9 + rp * 0.9;
      jaggedWaveWall(
        r, amp, 12, h,
        k * 0.25 + (k % 2 ? 0.1 : -0.1) * Math.sin(phase * 2),
        2, rp < 0.55 ? 4 : 3, rp < 0.45 ? 6 : 5, trem
      );
    }

    // Outer static jagged dark silhouette anchor wall
    jaggedWaveWall(20.0, 2.2, 12, 2.8, phase * 0.125, 2, 3, 5, trem);

    // Central oppressive pulsing 3D dark dread core with crimson glare slit
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    const cr = 4.8 + pulse * 1.1;
    for (let dz = 0; dz <= 6.2; dz += 0.7) {
      const rr = cr * (1 - dz * 0.06);
      for (let dx = -rr; dx <= rr; dx += 0.7) {
        const ym = Math.sqrt(Math.max(0, rr * rr - dx * dx));
        for (let dy = -ym; dy <= ym; dy += 0.7) {
          plotIso(dx + trem, dy, dz, dz > 5.0 ? 4 : dy > dx ? 3 : 2);
        }
      }
    }
    for (let k = -2.2; k <= 2.2; k += 0.6) {
      plotIso(k + trem, -k * 0.5, 6.5, Math.abs(k) < 0.7 ? 6 : 5);
    }

    // 1px obsidian outline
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
return fearwave_iso;
}
]);
