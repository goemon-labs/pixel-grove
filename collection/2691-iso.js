window.pixelBatch("2691-iso",[
function(){
const starry_night_sky_iso = (() => {
  // 満天の星空（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(14, 14, 34);
  const SKY_TOP = [14, 18, 52];
  const SKY_MID = [32, 24, 78];
  const SKY_BOT = [66, 36, 108];
  const WL_COL = pack(24, 22, 66);
  const WR_COL = pack(14, 14, 42);
  const MW_A = pack(82, 74, 146);
  const MW_B = pack(138, 128, 198);
  const MW_C = pack(208, 204, 246);
  const STAR_W = pack(255, 255, 255);
  const STAR_B = pack(176, 224, 255);
  const STAR_Y = pack(255, 240, 178);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN); // 0=empty,1=top,2=left,3=right
  const baseCol = new Uint32Array(NN);
  const colBuf = new Uint32Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        kind[i] = 1;
        const f = (u + v + 2 * H) / (4 * H);
        let c = f < 0.5 ? mixPack(SKY_TOP, SKY_MID, f / 0.5) : mixPack(SKY_MID, SKY_BOT, (f - 0.5) / 0.5);
        // Diagonal Milky Way stardust band sweeping along u axis
        const dMW = Math.abs(u * 0.65 - v * 0.45 + Math.sin(u * 0.25) * 2.2);
        if (dMW < 7.2) {
          const den = 1 - dMW / 7.2;
          const n = ((x * 13 + y * 29) & 7) / 7;
          if (den > 0.62 && (n > 0.35 || ((x + y) & 1))) c = MW_B;
          else if (den > 0.25 && ((x + y) & 1) === 0) c = MW_A;
          if (den > 0.8 && ((x * 7 + y * 11) % 13 === 0)) c = MW_C;
        }
        baseCol[i] = c;
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; baseCol[i] = WL_COL; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; baseCol[i] = WR_COL; }
        }
      }
    }
  }

  // Deterministic twinkling stars placed on top diamond surface
  const tinyStars = [];
  for (let s = 0; s < 34; s++) {
    const su = -H + 1.8 + ((s * 17.3 + 4.1) % (H * 2 - 3.6));
    const sv = -H + 1.8 + ((s * 23.7 + 7.2) % (H * 2 - 3.6));
    tinyStars.push([Math.round(cx + (su - sv)), Math.round(cy + (su + sv) * 0.5), s % 16, s % 3]);
  }
  const bigStars = [
    [-8, -7, 0], [8, -6, 10], [-4, 8, 20], [9, 6, 30], [0, -11, 40]
  ].map(([su, sv, d]) => [Math.round(cx + (su - sv)), Math.round(cy + (su + sv) * 0.5), d]);

  function pset(x, y, c) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) {
      const i = y * S + x;
      if (kind[i] === 1) colBuf[i] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.set(baseCol);
    data.fill(0);

    for (const [sx, sy, del, k] of tinyStars) {
      const ph = (t + del * 3) % 24;
      pset(sx, sy, ph < 4 ? MW_A : ph > 18 ? STAR_W : (k === 0 ? STAR_W : k === 1 ? STAR_B : STAR_Y));
    }
    for (const [bx, by, del] of bigStars) {
      const ph = (t + del) % 24;
      pset(bx, by, STAR_W);
      if (ph < 14) {
        pset(bx - 1, by, STAR_B); pset(bx + 1, by, STAR_B);
        pset(bx, by - 1, STAR_B); pset(bx, by + 1, STAR_B);
      }
      if (ph >= 4 && ph < 10) {
        pset(bx - 2, by, MW_C); pset(bx + 2, by, MW_C);
        pset(bx, by - 2, MW_C); pset(bx, by + 2, MW_C);
      }
    }

    // Crisp shooting star streaking upper-right -> lower-left across night sky!
    const mt = (t + 12) % N;
    if (mt < 22) {
      const p = mt / 22;
      const hx = Math.round(58 - p * 38);
      const hy = Math.round(25 + p * 22);
      for (let k = 0; k <= 12; k++) {
        const tx = Math.round(hx + k * 1.1);
        const ty = Math.round(hy - k * 0.65);
        if (tx >= 3 && tx < S - 3 && ty >= 3 && ty < S - 3) {
          colBuf[ty * S + tx] = k <= 2 ? STAR_W : k <= 6 ? STAR_B : MW_C;
        }
      }
      if (hx >= 4 && hx < S - 4 && hy >= 4 && hy < S - 4) {
        colBuf[hy * S + hx] = STAR_W;
        colBuf[hy * S + hx - 1] = STAR_W;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starry_night_sky_iso;
},
function(){
const sunset_sky_iso = (() => {
  // 茜色の夕焼け空（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(34, 16, 36);
  const TOP = [32, 46, 108];
  const UMID = [108, 48, 108];
  const CRIMSON = [204, 58, 72];
  const ORANGE = [246, 134, 52];
  const GOLD = [255, 224, 118];
  const WL_COL = pack(108, 42, 62);
  const WR_COL = pack(66, 26, 44);
  const CL_D = pack(64, 34, 62);
  const CL_M = pack(122, 48, 74);
  const CL_RIM = pack(248, 146, 86);
  const STAR = pack(224, 228, 255);

  const cx = 39.5, cy = 37.5;
  const H = 15.8, THICK = 11;
  const WRAP = 44.0;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) { zBuf[i] = d; colBuf[i] = c; }
  }

  function drawIsoBand(cu, cv, cz, lenU, widV, rimLit) {
    for (let dv = -widV; dv <= widV; dv += 0.55) {
      for (let du = -lenU; du <= lenU; du += 0.55) {
        const nu = du / lenU, nv = dv / widV;
        if (nu * nu + nv * nv > 1.0) continue;
        const u = cu + du, v = cv + dv;
        if (Math.abs(u) > H - 0.6 || Math.abs(v) > H - 0.6) continue;
        const cTop = (Math.abs(nv) > 0.55 && rimLit && v > cv) ? CL_RIM : CL_M;
        psetWorld(u, v, cz + 1.4, cTop);
        psetWorld(u, v, cz, rimLit ? CL_RIM : CL_D);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Thick extruded twilight diamond slab
    for (let y = 16; y < S - 2; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        const dx = x - cx, dy = y - cy;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) <= H && Math.abs(v) <= H) {
          const f = (u + v + 2 * H) / (4 * H);
          let c;
          if (f < 0.28) c = mixPack(TOP, UMID, f / 0.28);
          else if (f < 0.56) c = mixPack(UMID, CRIMSON, (f - 0.28) / 0.28);
          else if (f < 0.82) c = mixPack(CRIMSON, ORANGE, (f - 0.56) / 0.26);
          else c = mixPack(ORANGE, GOLD, ((f - 0.82) / 0.18) * (0.65 + glow * 0.35));
          colBuf[i] = c;
          zBuf[i] = u + v;
          continue;
        }
        if (dx <= 0 && dx >= -2 * H - 0.5) {
          const uw = dx + H;
          if (Math.abs(uw) <= H + 0.4) {
            const dz = y - (cy + (uw + H) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WL_COL; zBuf[i] = -500; continue; }
          }
        }
        if (dx > 0 && dx <= 2 * H + 0.5) {
          const vw = H - dx;
          if (Math.abs(vw) <= H + 0.4) {
            const dz = y - (cy + (H + vw) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WR_COL; zBuf[i] = -500; }
          }
        }
      }
    }

    // Tiny early evening stars peeking in upper deep blue corner
    if ((t % 24) < 18) psetWorld(-10, -11, 0.2, STAR);
    if (((t + 12) % 24) < 18) psetWorld(-6, -12, 0.2, STAR);

    // 2. Floating 3D dark trailing sunset cloud bands drifting smoothly rightward
    const s1 = (t / N) * WRAP;
    const s2 = ((t * 2) / N) * WRAP;
    const bands = [
      [10 + s1, -8.5, 2.5, 7.5, 2.6, false],
      [28 + s2, -1.0, 3.2, 8.8, 3.0, true],
      [12 + s2, 7.5, 2.8, 7.0, 2.4, true]
    ];
    for (const [st, bv, bz, lu, wv, rim] of bands) {
      const raw = st % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const bu = raw + sh - WRAP * 0.5;
        if (bu > -H - 9 && bu < H + 9) drawIsoBand(bu, bv, bz, lu, wv, rim);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunset_sky_iso;
},
function(){
const full_moon_night_iso = (() => {
  // 満月の夜空（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(12, 16, 36);
  const SKY_D = [14, 22, 54];
  const SKY_M = [24, 36, 82];
  const WL_COL = pack(24, 32, 68);
  const WR_COL = pack(14, 20, 44);
  const HALO_1 = pack(44, 66, 122);
  const HALO_2 = pack(84, 112, 168);
  const MOON_S = pack(204, 212, 228);
  const MOON_M = pack(242, 240, 214);
  const MOON_W = pack(255, 254, 242);
  const CL_D = pack(46, 58, 92);
  const CL_M = pack(76, 94, 134);
  const CL_L = pack(118, 138, 178);

  const cx = 39.5, cy = 47.5;
  const H = 15.6, THICK = 10;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const stars = [[-11, -9], [-8, 6], [10, -8], [11, 5], [-4, 11], [6, 11]];
  const WRAP = 56;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const breathe = Math.sin(ph) * 1.4;
    colBuf.fill(0);
    data.fill(0);

    // 1. Glowing full moon + breathing halo rising behind the back ridge (neonhorizon style!)
    const mx = 39.5, my = 27.5, mr = 14.0;
    for (let y = Math.floor(my - mr - 7); y <= Math.ceil(my + mr + 2); y++) {
      for (let x = Math.floor(mx - mr - 7); x <= Math.ceil(mx + mr + 7); x++) {
        if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) continue;
        const r = Math.hypot(x - mx, y - my);
        if (r <= mr) {
          const c1 = Math.hypot(x - 36, y - 23) < 3.8;
          const c2 = Math.hypot(x - 44, y - 29) < 3.2;
          const c3 = Math.hypot(x - 38, y - 32) < 2.2;
          colBuf[y * S + x] = (c1 || c2 || c3) ? MOON_S : (r < 10.6 ? MOON_W : MOON_M);
        } else if (r < mr + 3.2 + breathe && ((x + y) & 1) === 0) {
          colBuf[y * S + x] = HALO_2;
        } else if (r < mr + 5.8 + breathe && ((x + y) & 1) === 0 && ((x - y) & 1) === 0) {
          colBuf[y * S + x] = HALO_1;
        }
      }
    }

    // 2. Thick extruded indigo night diamond slab reflecting moonlight
    for (let y = 26; y < S - 2; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        const dx = x - cx, dy = y - cy;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) <= H && Math.abs(v) <= H) {
          const f = (u + v + 2 * H) / (4 * H);
          const dist = Math.hypot(u + 6, v + 6);
          let c = mixPack(SKY_D, SKY_M, f);
          if (dist < 10 + breathe) c = HALO_2;
          else if (dist < 16 + breathe && ((x + y) & 1)) c = HALO_1;
          colBuf[i] = c;
          continue;
        }
        if (dx <= 0 && dx >= -2 * H - 0.5) {
          const uw = dx + H;
          if (Math.abs(uw) <= H + 0.4) {
            const dz = y - (cy + (uw + H) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WL_COL; continue; }
          }
        }
        if (dx > 0 && dx <= 2 * H + 0.5) {
          const vw = H - dx;
          if (Math.abs(vw) <= H + 0.4) {
            const dz = y - (cy + (H + vw) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WR_COL; }
          }
        }
      }
    }

    // Quiet distant stars reflected on top slab
    for (let si = 0; si < stars.length; si++) {
      const [su, sv] = stars[si];
      const sx = Math.round(cx + (su - sv)), sy = Math.round(cy + (su + sv) * 0.5);
      colBuf[sy * S + sx] = ((t + si * 7) % 24 < 6) ? HALO_2 : MOON_W;
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // 3. Sheer wispy night clouds drifting smoothly right across the moon face (no dark halo crust!)
    const s1 = (t / N) * WRAP;
    const clouds = [[10 + s1, 24, 24, 3], [38 + s1, 31, 26, 3]];
    for (const [bx, by, w, h] of clouds) {
      const raw = bx % WRAP;
      for (const sh of [-WRAP, 0, WRAP]) {
        const px = Math.round(raw + sh + 12);
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const x = px + dx, y = by + dy;
            if (x < 18 || x > 62 || y < 14 || y > 40) continue;
            const nx = (dx / w - 0.5) * 2, ny = (dy / h - 0.5) * 2;
            if (nx * nx + ny * ny > 0.9) continue;
            if ((Math.abs(nx) > 0.55 || dy === h - 1) && ((x + y) & 1) === 1) continue;
            const nearMoon = Math.hypot(x - mx, y - my) < 14.2;
            if (!nearMoon && !colBuf[y * S + x]) continue;
            data[y * S + x] = dy === 0 ? (nearMoon ? MOON_S : CL_L) : dy === h - 1 ? CL_D : CL_M;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return full_moon_night_iso;
},
function(){
const cyber_city_skyline_iso = (() => {
  // サイバー都市の遠景（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(14, 10, 28);
  const BASE_TOP = pack(34, 20, 62);
  const WL_COL = pack(24, 16, 48);
  const WR_COL = pack(14, 10, 32);
  const B_TOP = pack(66, 42, 108);
  const B_L = pack(30, 20, 56);
  const B_R = pack(16, 14, 34);
  const B_FAR = pack(42, 26, 72);
  const CYAN = pack(78, 232, 250);
  const CYAN_D = pack(32, 104, 134);
  const PINK = pack(250, 96, 184);
  const PINK_D = pack(122, 34, 88);
  const WHITE = pack(255, 252, 255);

  const cx = 39.5, cy = 49.5;
  const H = 15.6, THICK = 9;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) { zBuf[i] = d; colBuf[i] = c; }
  }

  // [u0, u1, v0, v1, h, neonPink, isFar, hasSpire]
  const towers = [
    [-14, -6, -14, -6, 22, true, true, true],
    [-4, 5, -14, -7, 26, false, true, true],
    [6, 14, -14, -6, 19, true, true, false],
    [-14, -5, -4, 4, 17, false, false, false],
    [-4, 4, -5, 4, 24, true, false, true],
    [6, 14, -4, 5, 19, false, false, false],
    [-13, -6, 6, 14, 12, true, false, false],
    [-3, 4, 6, 13, 15, false, false, false],
    [6, 13, 6, 13, 10, true, false, false]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Thick extruded dark purple-navy city diorama slab
    for (let u = -H; u <= H; u += 0.55) {
      for (let v = -H; v <= H; v += 0.55) {
        const edge = u > H - 1.0 || v > H - 1.0;
        psetWorld(u, v, 0, edge ? PINK_D : BASE_TOP);
      }
    }
    for (let z = -THICK; z < 0; z += 0.6) {
      for (let u = -H; u <= H; u += 0.6) psetWorld(u, H, z, z > -1.2 ? CYAN_D : WL_COL);
      for (let v = -H; v <= H; v += 0.6) psetWorld(H, v, z, z > -1.2 ? PINK_D : WR_COL);
    }

    // 2. Layered 3D isometric neon skyscrapers with blinking cyan & pink glass lights
    for (let ti = 0; ti < towers.length; ti++) {
      const [u0, u1, v0, v1, h, neonPink, isFar, hasSpire] = towers[ti];
      const trim = neonPink ? PINK : CYAN;
      const bodyL = isFar ? B_FAR : B_L;
      for (let u = u0; u <= u1; u += 0.55) {
        for (let v = v0; v <= v1; v += 0.55) {
          const roofEdge = u < u0 + 0.8 || v < v0 + 0.8 || u > u1 - 0.8 || v > v1 - 0.8;
          psetWorld(u, v, h, roofEdge ? trim : B_TOP);
        }
        for (let z = 0; z <= h; z += 0.55) {
          let c = bodyL;
          if (z > h - 1.2) c = trim;
          else if (z > 2 && z < h - 2 && (Math.floor(z) % 3 === 0) && (Math.floor(u + 20) % 2 === 0) && u > u0 + 0.8 && u < u1 - 0.8) {
            const hash = Math.floor(u * 11 + z * 17 + ti * 23);
            if (((hash + Math.floor(t / 8)) % 4) !== 0) {
              const br = ((hash + t) % 24) < 6;
              c = (hash % 3 === 0) ? (br ? WHITE : PINK) : (br ? WHITE : CYAN);
            }
          }
          psetWorld(u, v1, z, c);
        }
      }
      for (let v = v0; v <= v1; v += 0.55) {
        for (let z = 0; z <= h; z += 0.55) {
          let c = B_R;
          if (z > h - 1.2) c = neonPink ? PINK_D : CYAN_D;
          else if (z > 2 && z < h - 2 && (Math.floor(z) % 3 === 0) && (Math.floor(v + 20) % 2 === 0) && v > v0 + 0.8 && v < v1 - 0.8) {
            const hash = Math.floor(v * 13 + z * 19 + ti * 11);
            if (((hash + Math.floor(t / 6)) % 5) !== 0) {
              c = (hash & 1) ? CYAN_D : PINK_D;
            }
          }
          psetWorld(u1, v, z, c);
        }
      }
      if (hasSpire) {
        const su = (u0 + u1) * 0.5, sv = (v0 + v1) * 0.5;
        for (let dz = 0; dz <= 4; dz += 0.6) psetWorld(su, sv, h + dz, B_R);
        psetWorld(su, sv, h + 4.5, ((t + ti * 8) % 16 < 8) ? PINK : CYAN);
      }
    }

    // 3. Small glowing flying craft cruising smoothly rightward across upper skyline!
    const fx = Math.round(14 + ((t + 10) % N) / N * 52);
    const fy = Math.round(18 + Math.sin(ph) * 1.5);
    if (fx >= 6 && fx < S - 6) {
      colBuf[fy * S + fx] = WHITE;
      colBuf[fy * S + fx - 1] = CYAN;
      colBuf[fy * S + fx - 2] = PINK;
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_city_skyline_iso;
},
function(){
const sea_of_clouds_iso = (() => {
  // 朝焼けの雲海（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(48, 56, 98);
  const SKY_TOP = [58, 138, 214];
  const SKY_HZ = [248, 206, 186];
  const WL_COL = pack(112, 102, 148);
  const WR_COL = pack(84, 74, 120);
  const CL_HI = pack(255, 255, 255);
  const CL_MID = pack(244, 196, 202);
  const CL_SH = pack(156, 132, 178);
  const GOLD = pack(255, 228, 132);

  const cx = 39.5, cy = 40.5;
  const H = 15.6, THICK = 10;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) { zBuf[i] = d; colBuf[i] = c; }
  }

  const WRAP = 40.0;
  const puffs = [
    [-12, -8, 6.2, 4.8, 5.2, 1], [2, -9, 6.8, 5.0, 5.8, 1], [14, -7, 5.8, 4.5, 4.8, 1],
    [-10, 0, 6.6, 5.2, 6.2, -1], [4, 1, 7.2, 5.6, 6.8, -1], [16, 0, 6.0, 4.8, 5.4, -1],
    [-11, 8, 6.8, 5.0, 5.8, 1], [3, 9, 7.0, 5.4, 6.4, 1], [15, 8, 6.2, 4.8, 5.2, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const goldU = -H + ((t + 10) % N) / N * (H * 2.5) - 4;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Thick morning sky-blue diamond slab
    for (let y = 18; y < S - 2; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        const dx = x - cx, dy = y - cy;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) <= H && Math.abs(v) <= H) {
          const f = (u + v + 2 * H) / (4 * H);
          colBuf[i] = mixPack(SKY_TOP, SKY_HZ, f);
          zBuf[i] = u + v;
          continue;
        }
        if (dx <= 0 && dx >= -2 * H - 0.5) {
          const uw = dx + H;
          if (Math.abs(uw) <= H + 0.4) {
            const dz = y - (cy + (uw + H) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WL_COL; zBuf[i] = -500; continue; }
          }
        }
        if (dx > 0 && dx <= 2 * H + 0.5) {
          const vw = H - dx;
          if (Math.abs(vw) <= H + 0.4) {
            const dz = y - (cy + (H + vw) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WR_COL; zBuf[i] = -500; }
          }
        }
      }
    }

    // 2. Plush undulating 3D cumulus cloud-sea mounds with traveling golden crest gleam!
    for (let pi = 0; pi < puffs.length; pi++) {
      const [pu0, pv, ru, rv, rz, dir] = puffs[pi];
      const raw = ((pu0 + (t / N) * WRAP * dir) % WRAP + WRAP) % WRAP - WRAP * 0.5;
      const bob = Math.sin(ph + pi * 0.9) * 1.1;
      for (const sh of [-WRAP, 0, WRAP]) {
        const cu = raw + sh;
        if (cu < -H - 6 || cu > H + 6) continue;
        for (let dv = -rv; dv <= rv; dv += 0.6) {
          for (let du = -ru; du <= ru; du += 0.6) {
            const nu = du / ru, nv = dv / rv;
            const r2 = nu * nu + nv * nv;
            if (r2 > 1.0) continue;
            const u = cu + du, v = pv + dv;
            if (Math.abs(u) > H - 0.6 || Math.abs(v) > H - 0.6) continue;
            const h = rz * Math.sqrt(Math.max(0, 1 - r2 * 0.68));
            const litGold = Math.abs(u - goldU) < 4.5;
            for (let dz = 0; dz <= h; dz += 0.75) {
              const c = dz >= h - 0.75 ? (litGold ? GOLD : CL_HI) : (dz < 1.8 || du > ru * 0.3 ? CL_SH : CL_MID);
              psetWorld(u, v, 0.8 + bob + dz, c);
            }
          }
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sea_of_clouds_iso;
},
function(){
const deep_sea_rays_iso = (() => {
  // 深海の光線（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(8, 16, 40);
  const TOP = [18, 92, 152];
  const MID = [12, 48, 96];
  const BOT = [8, 18, 46];
  const RAY_1 = pack(44, 146, 198);
  const RAY_2 = pack(98, 212, 238);
  const RAY_3 = pack(176, 244, 255);
  const WHITE = pack(242, 255, 255);

  const cx = 39.5, cy = 34.5;
  const H = 15.8, THICK = 14;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) { kind[i] = 1; uMap[i] = u; vMap[i] = v; continue; }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; uMap[i] = uw; zMap[i] = dz; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; vMap[i] = vw; zMap[i] = dz; }
        }
      }
    }
  }

  const rays = [[-9.5, 4.2, 0.35, 0], [0.5, 5.2, 0.32, 1.8], [10.0, 3.8, 0.36, 3.6]];
  const bubbles = [[24, 0], [34, 12], [44, 24], [52, 36], [30, 18], [40, 6], [48, 30]];
  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const f = (u + v + 2 * H) / (4 * H);
        let c = mixPack(TOP, MID, f * 0.85);
        const caus = Math.abs(Math.sin(u * 0.36 + ph) + Math.cos(v * 0.36 - ph));
        if (caus < 0.25) c = RAY_3;
        else if (caus < 0.5) c = ((x + y) & 1) ? RAY_2 : RAY_1;
        colBuf[i] = c;
      } else if (k === 2 || k === 3) {
        const dz = zMap[i];
        const frac = dz / THICK;
        const coord = k === 2 ? uMap[i] : vMap[i];
        let c = frac < 0.5 ? mixPack(TOP, MID, frac / 0.5) : mixPack(MID, BOT, (frac - 0.5) / 0.5);
        let str = 0;
        for (const [r0, rw, sl, off] of rays) {
          const dist = Math.abs(coord - (r0 + dz * sl + Math.sin(ph + off) * 1.8));
          if (dist < rw) str = Math.max(str, (1 - dist / rw) * (1 - frac * 0.65));
        }
        if (str > 0.68) c = ((x + y) & 1) ? RAY_3 : RAY_2;
        else if (str > 0.42) c = RAY_2;
        else if (str > 0.22) c = ((x + y) & 1) ? RAY_2 : RAY_1;
        else if (str > 0.1 && ((x + y) & 1)) c = RAY_1;
        if (dz < 1.2 && k === 2) c = RAY_3;
        colBuf[i] = c;
      }
    }

    // Tiny white bubbles rising serenely inside the deep water cube
    for (const [bx0, del] of bubbles) {
      const bt = (t + del) % N;
      const by = Math.round(52 - (bt / N) * 28);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + del) * 1.4);
      if (bx >= 14 && bx < 66 && by >= 20 && by < 58 && colBuf[by * S + bx]) {
        colBuf[by * S + bx] = WHITE;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deep_sea_rays_iso;
},
function(){
const meteor_shower_sky_iso = (() => {
  // 流星群の夜空（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(8, 12, 30);
  const SKY_T = [8, 10, 28];
  const SKY_B = [18, 26, 62];
  const WL_COL = pack(14, 20, 48);
  const WR_COL = pack(10, 14, 34);
  const ST_DIM = pack(92, 108, 152);
  const ST_W = pack(255, 255, 255);
  const TAIL_B = pack(148, 218, 255);
  const TAIL_D = pack(64, 118, 194);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const baseCol = new Uint32Array(NN);
  const colBuf = new Uint32Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        kind[i] = 1;
        const f = (u + v + 2 * H) / (4 * H);
        baseCol[i] = mixPack(SKY_T, SKY_B, f);
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; baseCol[i] = WL_COL; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; baseCol[i] = WR_COL; }
        }
      }
    }
  }

  const stars = [];
  for (let s = 0; s < 30; s++) {
    const su = -H + 1.8 + ((s * 19.1 + 3.4) % (H * 2 - 3.6));
    const sv = -H + 1.8 + ((s * 27.3 + 5.7) % (H * 2 - 3.6));
    stars.push([Math.round(cx + (su - sv)), Math.round(cy + (su + sv) * 0.5), s % 16]);
  }
  const meteors = [
    [54, 24, 0], [43, 21, 16], [58, 34, 32]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.set(baseCol);
    data.fill(0);

    for (const [sx, sy, del] of stars) {
      const ph = (t + del * 3) % 24;
      const i = sy * S + sx;
      if (kind[i] === 1) colBuf[i] = ph < 5 ? ST_DIM : ph > 18 ? ST_W : TAIL_B;
    }

    // Three staggered blue-white meteors sweeping top-right -> bottom-left (frame 0 mid-streak!)
    for (const [sx0, sy0, del] of meteors) {
      const mt = (t + 10 + N - del) % N;
      if (mt > 20) continue;
      const p = mt / 20;
      const hx = Math.round(sx0 - p * 34);
      const hy = Math.round(sy0 + p * 20);
      for (let k = 0; k <= 14; k++) {
        const tx = Math.round(hx + k * 1.15);
        const ty = Math.round(hy - k * 0.68);
        if (tx >= 3 && tx < S - 3 && ty >= 3 && ty < S - 3) {
          const i = ty * S + tx;
          if (k <= 2) colBuf[i] = ST_W;
          else if (k <= 7) colBuf[i] = TAIL_B;
          else if ((k & 1) === 0) colBuf[i] = TAIL_D;
        }
      }
      if (hx >= 4 && hx < S - 4 && hy >= 4 && hy < S - 4) {
        colBuf[hy * S + hx] = ST_W;
        colBuf[hy * S + hx - 1] = ST_W;
        colBuf[(hy - 1) * S + hx] = TAIL_B;
        colBuf[(hy + 1) * S + hx] = TAIL_B;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteor_shower_sky_iso;
},
function(){
const sakura_sky_breeze_iso = (() => {
  // 桜吹雪の春空（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(34, 78, 128);
  const SKY_T = [68, 168, 236];
  const SKY_M = [122, 206, 250];
  const SKY_B = [184, 232, 255];
  const WL_COL = pack(64, 146, 214);
  const WR_COL = pack(42, 108, 174);
  const CL_HI = pack(255, 255, 255);
  const CL_SH = pack(212, 232, 248);
  const PK_D = pack(212, 82, 128);
  const PK_M = pack(248, 146, 186);
  const PK_H = pack(255, 224, 238);

  const cx = 39.5, cy = 40.5;
  const H = 15.6, THICK = 10;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) { zBuf[i] = d; colBuf[i] = c; }
  }

  function drawIsoCloud(cu, cv, cz, ru, rv, rz) {
    for (let dv = -rv; dv <= rv; dv += 0.6) {
      for (let du = -ru; du <= ru; du += 0.6) {
        const r2 = (du / ru) ** 2 + (dv / rv) ** 2;
        if (r2 > 1.0) continue;
        const u = cu + du, v = cv + dv;
        if (Math.abs(u) > H - 0.8 || Math.abs(v) > H - 0.8) continue;
        const h = rz * Math.sqrt(Math.max(0, 1 - r2 * 0.7));
        for (let dz = 0; dz <= h; dz += 0.75) {
          psetWorld(u, v, cz + dz, dz >= h - 0.8 ? CL_HI : CL_SH);
        }
      }
    }
  }

  const petals = [
    [-10, -8, 0, 1], [-2, -4, 8, 2], [8, -9, 16, 1], [11, 2, 24, 2],
    [-6, 4, 32, 1], [3, 6, 40, 2], [9, 8, 12, 1], [-1, 11, 20, 1],
    [-11, 6, 28, 2], [7, -2, 36, 1], [-8, -1, 4, 1], [4, -10, 14, 2]
  ];
  const WRAP = 44.0;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    for (let y = 18; y < S - 2; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        const dx = x - cx, dy = y - cy;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) <= H && Math.abs(v) <= H) {
          const f = (u + v + 2 * H) / (4 * H);
          colBuf[i] = f < 0.55 ? mixPack(SKY_T, SKY_M, f / 0.55) : mixPack(SKY_M, SKY_B, (f - 0.55) / 0.45);
          zBuf[i] = u + v;
          continue;
        }
        if (dx <= 0 && dx >= -2 * H - 0.5) {
          const uw = dx + H;
          if (Math.abs(uw) <= H + 0.4) {
            const dz = y - (cy + (uw + H) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WL_COL; zBuf[i] = -500; continue; }
          }
        }
        if (dx > 0 && dx <= 2 * H + 0.5) {
          const vw = H - dx;
          if (Math.abs(vw) <= H + 0.4) {
            const dz = y - (cy + (H + vw) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WR_COL; zBuf[i] = -500; }
          }
        }
      }
    }

    // Soft floating white spring clouds
    const cs = (t / N) * WRAP;
    for (const [bu0, bv, bz, ru, rv, rz] of [[-4, -6, 2.0, 6.2, 3.8, 3.6], [8, 6, 2.6, 7.2, 4.2, 4.2]]) {
      const raw = ((bu0 - cs) % WRAP + WRAP) % WRAP - WRAP * 0.5;
      for (const sh of [-WRAP, 0, WRAP]) {
        const cu = raw + sh;
        if (cu > -H - 8 && cu < H + 8) drawIsoCloud(cu, bv, bz, ru, rv, rz);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // Swirling rotating pink sakura petals drifting above & across the spring sky!
    for (let pi = 0; pi < petals.length; pi++) {
      const [pu0, pv0, del, sz] = petals[pi];
      const f = ((t + del) % N) / N;
      const u = ((pu0 - f * 30 + 15) % 30 + 30) % 30 - 15;
      const v = ((pv0 + f * 30 + 15) % 30 + 30) % 30 - 15;
      const px = Math.round(cx + (u - v) + Math.sin(ph * 2 + pi) * 1.5);
      const py = Math.round(cy + (u + v) * 0.5 - 8 - Math.cos(ph + pi) * 2.5);
      const spin = Math.floor((t + pi * 3) / 4) % 3;
      if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
      if (sz === 2) {
        if (spin === 0) {
          data[py * S + px] = PK_D; data[py * S + px + 1] = PK_M;
          data[(py + 1) * S + px] = PK_M; data[(py + 1) * S + px + 1] = PK_H;
        } else if (spin === 1) {
          data[py * S + px] = PK_D; data[py * S + px + 1] = PK_M; data[py * S + px + 2] = PK_H;
        } else {
          data[py * S + px] = PK_D; data[(py + 1) * S + px] = PK_M; data[(py + 2) * S + px] = PK_H;
        }
      } else {
        data[py * S + px] = PK_M;
        data[(py + (spin & 1)) * S + px + 1] = PK_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sakura_sky_breeze_iso;
},
function(){
const dawn_ocean_horizon_iso = (() => {
  // 朝焼けの水平線（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(24, 34, 62);
  const SKY_HZ = [255, 224, 156];
  const SUN_HI = [255, 252, 220];
  const SUN_M = [255, 206, 98];
  const SUN_BOT = [242, 148, 128];
  const SEA_FAR = [118, 92, 134];
  const SEA_MID = [42, 78, 128];
  const SEA_NEAR = [22, 46, 86];
  const WL_COL = pack(28, 56, 102);
  const WR_COL = pack(18, 36, 68);
  const GOLD = pack(255, 218, 118);
  const WHITE = pack(255, 252, 232);

  const cx = 39.5, cy = 46.5;
  const H = 15.8, THICK = 10;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    data.fill(0);

    // 1. Glowing half-risen morning sun peeking above back horizon ridge (neonhorizon style!)
    const sunCx = 39.5, sunCy = 31.5, sunR = 13.8;
    for (let y = Math.floor(sunCy - sunR); y <= Math.ceil(sunCy + 2); y++) {
      for (let x = Math.floor(sunCx - sunR); x <= Math.ceil(sunCx + sunR); x++) {
        const r = Math.hypot(x - sunCx, y - sunCy);
        if (r > sunR) continue;
        const sv = (y - (sunCy - sunR)) / (sunR * 1.4);
        colBuf[y * S + x] = r < 7.2 ? pack(SUN_HI[0], SUN_HI[1], SUN_HI[2]) : (sv < 0.7 ? mixPack(SUN_M, SKY_HZ, 0.25) : mixPack(SUN_M, SUN_BOT, (sv - 0.7) / 0.5));
      }
    }

    // 2. Thick dawn ocean iso diamond slab with shimmering golden sun path
    for (let y = 26; y < S - 2; y++) {
      for (let x = 4; x < S - 4; x++) {
        const i = y * S + x;
        const dx = x - cx, dy = y - cy;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) <= H && Math.abs(v) <= H) {
          const f = (u + v + 2 * H) / (4 * H);
          let c = f < 0.35 ? mixPack(SEA_FAR, SEA_MID, f / 0.35) : mixPack(SEA_MID, SEA_NEAR, (f - 0.35) / 0.65);

          // Shimmering undulating golden reflection trail down center
          const pathW = 2.6 + f * 6.4;
          const wave = Math.sin((u + v) * 0.5 - ph * 2) * 1.2;
          const dp = Math.abs((u - v) * 0.5 - wave);
          if (dp < pathW) {
            const band = ((Math.floor((u + v) * 0.8) + (t >> 2)) % 3) === 0;
            if (dp < pathW * 0.55) c = band ? WHITE : GOLD;
            else if (((x + y) & 1) === 0 && Math.sin(u * 0.6 + v * 0.8 + ph) > -0.2) c = GOLD;
          } else {
            const sp = Math.sin(u * 0.72 + v * 1.3 + ph) * Math.cos(v * 0.45 - ph);
            if (sp > 0.88 && ((x + y) & 1) === 0) c = WHITE;
          }
          colBuf[i] = c;
          continue;
        }
        if (dx <= 0 && dx >= -2 * H - 0.5) {
          const uw = dx + H;
          if (Math.abs(uw) <= H + 0.4) {
            const dz = y - (cy + (uw + H) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WL_COL; continue; }
          }
        }
        if (dx > 0 && dx <= 2 * H + 0.5) {
          const vw = H - dx;
          if (Math.abs(vw) <= H + 0.4) {
            const dz = y - (cy + (H + vw) * 0.5);
            if (dz > 0 && dz <= THICK) { colBuf[i] = WR_COL; }
          }
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dawn_ocean_horizon_iso;
},
function(){
const misty_forest_depth_iso = (() => {
  // 霧の森の奥行き（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function mixPack(a, b, f) {
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    );
  }

  const OUT = pack(16, 28, 28);
  const BASE_TOP = pack(34, 62, 58);
  const WL_COL = pack(26, 48, 46);
  const WR_COL = pack(16, 32, 32);
  const MIST_1 = pack(212, 226, 236);
  const MIST_W = pack(244, 248, 252);

  // Depth layers from hazy pale back pines to deep dark foreground pines
  const L0 = [108, 138, 152];
  const L1 = [64, 102, 106];
  const L2 = [32, 72, 66];
  const L3 = [14, 38, 34];
  const TRUNK = pack(48, 34, 28);

  const cx = 39.5, cy = 49.5;
  const H = 15.6, THICK = 9;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) { zBuf[i] = d; colBuf[i] = c; }
  }

  // [u, v, height, baseR, layer]
  const trees = [
    [-11, -11, 25, 4.6, 0], [-2, -12, 28, 5.0, 0], [7, -11, 24, 4.6, 0],
    [-12, -3, 24, 4.8, 1], [-4, -4, 27, 5.2, 1], [5, -4, 26, 5.0, 1], [12, -3, 21, 4.4, 1],
    [-11, 5, 22, 5.0, 2], [-2, 4, 25, 5.2, 2], [7, 5, 23, 5.0, 2],
    [-8, 11, 19, 4.8, 3], [2, 11, 20, 5.0, 3], [11, 10, 18, 4.5, 3]
  ];

  function drawPine(tu, tv, h, br, colRgb, pulse) {
    const cMain = pack(colRgb[0], colRgb[1], colRgb[2]);
    const cTip = pulse > 0 ? mixPack(colRgb, [244, 248, 252], pulse) : cMain;
    for (let z = 0; z < 4; z += 0.6) psetWorld(tu, tv, z, TRUNK);
    for (let z = 3; z <= h; z += 0.6) {
      const f = (z - 3) / (h - 3);
      const tier = ((z % 5.0) / 5.0);
      const r = br * (1 - f * 0.9) * (0.72 + tier * 0.42);
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * TAU;
        const u = tu + Math.cos(ang) * r, v = tv + Math.sin(ang) * r;
        psetWorld(u, v, z, z > h - 4 ? cTip : cMain);
      }
      if (r < 1.2) psetWorld(tu, tv, z, cTip);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const farPulse = 0.25 + 0.25 * Math.sin(ph);
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Misty forest floor diamond slab
    for (let u = -H; u <= H; u += 0.55) {
      for (let v = -H; v <= H; v += 0.55) {
        const f = (u + v + 2 * H) / (4 * H);
        psetWorld(u, v, 0, f < 0.35 ? pack(88, 122, 134) : BASE_TOP);
      }
    }
    for (let z = -THICK; z < 0; z += 0.6) {
      for (let u = -H; u <= H; u += 0.6) psetWorld(u, H, z, WL_COL);
      for (let v = -H; v <= H; v += 0.6) psetWorld(H, v, z, WR_COL);
    }

    // 2. Layered 3D conifer pine silhouettes receding into cool mist
    const cols = [L0, L1, L2, L3];
    for (const [tu, tv, h, br, layer] of trees) {
      drawPine(tu, tv, h, br, cols[layer], layer === 0 ? farPulse : layer === 1 ? farPulse * 0.45 : 0);
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // 3. Soft drifting opaque dithered white mist ribbons winding between conifer layers!
    const off1 = (t / N) * 56;
    for (const [yMid, spd] of [[28, 1], [37, 2], [46, 1]]) {
      const off = off1 * spd;
      for (let dy = -2; dy <= 2; dy++) {
        const y = yMid + dy;
        const cw = 1 - Math.abs(dy) / 2.6;
        for (let x = 18; x <= 61; x++) {
          if (!data[y * S + x]) continue;
          const wave = Math.sin((x - off) * 0.14 + dy * 0.6) * 0.5 + 0.5;
          const den = wave * cw;
          if (den > 0.48 || (den > 0.3 && ((x + y) & 1) === 0)) {
            data[y * S + x] = den > 0.68 ? MIST_W : MIST_1;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return misty_forest_depth_iso;
}
]);
