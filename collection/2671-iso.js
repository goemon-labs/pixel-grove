window.pixelBatch("2671-iso",[
function(){
const bamboo_bridge_iso = (() => {
  // 竹の丸木橋（iso） 12fps・48コマ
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

  const OUT = pack(26, 28, 22);
  const BG_D = pack(46, 86, 36);
  const BG_M = pack(88, 146, 52);
  const BG_H = pack(152, 206, 82);
  const BY_D = pack(118, 94, 42);
  const BY_M = pack(168, 138, 66);
  const BY_H = pack(218, 192, 108);
  const ROPE_D = pack(98, 68, 36);
  const ROPE_M = pack(156, 114, 62);
  const ROPE_H = pack(208, 166, 98);

  const cx = 39.5, cy = 40.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function pset(x, y, c) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) colBuf[y * S + x] = c;
  }

  // 5 bundled bamboo logs spanning along u axis
  const poles = [
    [-9.2, false], [-4.6, true], [0, false], [4.6, true], [9.2, false]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sag = Math.max(0, Math.sin(ph - 0.3)) * 3.2;
    const ropeSway = Math.round(Math.sin(ph * 2) * 0.9);
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Cross support timber logs tucked under both ends
    for (const su of [-15.0, 15.0]) {
      for (let v = -12.0; v <= 12.0; v += 0.5) {
        for (let a = 0; a < 10; a++) {
          const ang = (a / 10) * TAU;
          const u = su + Math.cos(ang) * 1.8;
          const z = -2.2 + Math.sin(ang) * 1.8;
          const c = Math.sin(ang) > 0.4 ? BY_H : Math.sin(ang) < -0.2 ? BY_D : BY_M;
          psetWorld(u, v, z, c);
        }
      }
    }

    // 2. Five thick round bamboo poles flexing slightly downward in the middle
    const U0 = -20.5, U1 = 20.5;
    for (const [pv, isOchre] of poles) {
      const cD = isOchre ? BY_D : BG_D;
      const cM = isOchre ? BY_M : BG_M;
      const cH = isOchre ? BY_H : BG_H;
      for (let u = U0; u <= U1; u += 0.38) {
        const f = (u - U0) / (U1 - U0);
        const zC = 1.6 - Math.sin(f * Math.PI) * sag;
        const isNode = Math.abs(u + 10) < 0.55 || Math.abs(u) < 0.55 || Math.abs(u - 10) < 0.55;
        for (let a = 0; a < 18; a++) {
          const ang = (a / 18) * TAU;
          const rad = isNode ? 2.45 : 2.15;
          const v = pv + Math.cos(ang) * rad;
          const z = zC + Math.sin(ang) * rad;
          let c;
          if (isNode) c = Math.sin(ang) > 0.3 ? cH : cD;
          else if (Math.sin(ang) > 0.45) c = cH;
          else if (Math.sin(ang) < -0.15 || Math.cos(ang) > 0.6) c = cD;
          else c = cM;
          psetWorld(u, v, z, c);
        }
        // Hollow bamboo end caps at U0/U1
        if (u > U1 - 0.55) {
          for (let r = 0; r <= 1.5; r += 0.6) {
            for (let a = 0; a < 8; a++) {
              psetWorld(u + 0.1, pv + Math.cos(a) * r, zC + Math.sin(a) * r, r < 0.9 ? OUT : cH);
            }
          }
        }
      }
    }

    // 3. Hemp rope bindings wrapping both bridge ends + dangling knot tails
    for (const [ru, side] of [[-15.0, -1], [15.0, 1]]) {
      for (let v = -12.2; v <= 12.2; v += 0.5) {
        for (let du = -1.7; du <= 1.7; du += 0.55) {
          const twist = ((Math.floor(v + 20) + Math.floor(du + 4)) % 3) === 0;
          const col = twist ? ROPE_D : (du < -0.5 ? ROPE_H : ROPE_M);
          psetWorld(ru + du, v, 4.1, col);
          psetWorld(ru + du, 12.2, 4.1 - Math.abs(du) * 0.4, col);
        }
      }
      for (let z = -3.8; z <= 4.0; z += 0.55) {
        for (let du = -1.5; du <= 1.5; du += 0.55) {
          const twist = (Math.floor(z + 10) + Math.floor(du + 4)) % 3 === 0;
          psetWorld(ru + du, 12.3, z, twist ? ROPE_D : ROPE_M);
          psetWorld(ru + du, -12.3, z, twist ? ROPE_D : ROPE_H);
        }
      }
      // Dangling knotted rope tail gently swaying in breeze
      const tx = Math.round(cx + (ru - 12.5));
      const ty = Math.round(cy + (ru + 12.5) * 0.5 + 3);
      for (let k = 0; k < 5; k++) {
        const sw = k >= 2 ? ropeSway * side : 0;
        pset(tx + sw, ty + k, k === 4 ? ROPE_D : ROPE_M);
      }
    }

    // Small decorative bamboo leaf sprig at back-right rope knot
    const lx = Math.round(cx + (16 - (-12.5))), ly = Math.round(cy + (16 + (-12.5)) * 0.5 - 5);
    pset(lx + 1, ly + (ropeSway > 0 ? 1 : 0), BG_H);
    pset(lx + 2, ly - 1 + (ropeSway > 0 ? 1 : 0), BG_M);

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
return bamboo_bridge_iso;
},
function(){
const stone_arch_bridge_iso = (() => {
  // 石の太鼓橋（iso） 12fps・48コマ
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

  const OUT = pack(26, 26, 36);
  const ARCH_D = pack(46, 48, 60);
  const ST_D = pack(84, 86, 98);
  const ST_M = pack(126, 128, 140);
  const ST_L = pack(170, 172, 184);
  const ST_HI = pack(224, 228, 236);
  const SHAD = pack(62, 68, 86);
  const SHAD_D = pack(42, 46, 62);
  const RAIL_M = pack(148, 150, 162);
  const RAIL_H = pack(196, 198, 208);

  const cx = 39.5, cy = 48.5;
  const U = 19.5, V = 9.0;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.05;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function deckZ(u) {
    const f = u / U;
    return 15.0 * (1 - f * f) + 2.5;
  }
  function archZ(u) {
    const a = u / 11.2;
    if (Math.abs(a) >= 1) return -1;
    return Math.sqrt(Math.max(0, 1 - a * a)) * 11.8;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheenU = -U + ((t + 12) % N) / N * (U * 2.4) - 4;
    const shWave = Math.sin(ph * 2) * 1.1;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Subtle swaying shadow strip underneath arch span
    for (let u = -10.5; u <= 10.5; u += 0.6) {
      for (let v = -V + 0.5; v <= V - 0.5; v += 0.7) {
        const wob = Math.sin(u * 0.5 + ph) * 0.6 + shWave * 0.3;
        if (((Math.floor(u + 20) + Math.floor(v + 12 + wob)) % 3) !== 0) {
          psetWorld(u, v, -0.5, Math.abs(u) < 6 ? SHAD_D : SHAD);
        }
      }
    }

    // 2. Curved cobblestone arch bridge body + stone piers
    for (let u = -U; u <= U; u += 0.45) {
      const dz = deckZ(u);
      const az = archZ(u);
      // Curved cobblestone deck surface
      const jointU = (Math.abs(u + U) % 4.0) < 0.55;
      const distSheen = Math.abs(u - sheenU);
      for (let v = -V; v <= V; v += 0.45) {
        const jointV = (Math.abs(v + V) % 4.5) < 0.55;
        let c = (jointU || jointV) ? ST_D : (Math.abs(v) > V - 1.5 ? ST_L : ST_M);
        if (distSheen < 3.6 && !jointU) c = distSheen < 1.6 ? ST_HI : ST_L;
        psetWorld(u, v, dz, c);
      }

      // Front-left masonry arch flank (v = +V)
      const zMin = az > 0 ? az : 0;
      for (let z = zMin; z <= dz; z += 0.45) {
        const row = Math.floor(z / 3.8);
        const mortar = (z % 3.8 < 0.5) || (((u + U + (row & 1) * 2.5) % 5.0) < 0.55);
        let c = mortar ? ST_D : ST_M;
        if (az > 0 && z < az + 2.2) {
          const kStone = Math.abs(u) < 1.8;
          const vSeam = Math.abs(Math.floor(u / 2.6) - (u / 2.6)) < 0.14;
          c = vSeam ? ARCH_D : kStone ? ST_HI : ST_L;
        }
        psetWorld(u, V, z, c);
      }
      // Underside arch barrel ceiling visible on back wall
      if (az > 0) {
        for (let v = -V; v <= V; v += 0.7) {
          psetWorld(u, v, az, ARCH_D);
        }
      }
      // Bridge right abutment wall (u = +U)
      if (u > U - 0.5) {
        for (let v = -V; v <= V; v += 0.5) {
          for (let z = 0; z <= dz; z += 0.5) {
            const mortar = (z % 3.8 < 0.5) || (((v + V) % 4.5) < 0.55);
            psetWorld(U, v, z, mortar ? ARCH_D : ST_D);
          }
        }
      }
    }

    // 3. Low stone balustrades & capped posts on both sides of the curved deck
    const posts = [-18.5, -9.2, 0, 9.2, 18.5];
    for (const rv of [-V + 0.6, V - 0.6]) {
      for (let u = -U + 0.3; u <= U - 0.3; u += 0.45) {
        const dz = deckZ(u);
        const isPost = posts.some(p => Math.abs(u - p) < 1.0);
        const railH = isPost ? 6.8 : 5.0;
        for (let h = 0.2; h <= railH; h += 0.45) {
          if (!isPost && h > 1.2 && h < railH - 1.5 && ((Math.floor((u + U) * 0.8)) & 1) === 0) continue;
          const col = h > railH - 1.1 ? RAIL_H : isPost ? (h < 1.5 ? ST_D : RAIL_M) : (rv > 0 ? RAIL_M : ST_D);
          psetWorld(u, rv, dz + h, col);
          if (h > railH - 1.1) psetWorld(u, rv - 0.45, dz + h, RAIL_H);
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
return stone_arch_bridge_iso;
},
function(){
const volcanic_crater_iso = (() => {
  // 火山の火口（iso） 12fps・48コマ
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

  const OUT = pack(22, 12, 16);
  const RK_D = pack(46, 28, 28);
  const RK_M = pack(76, 46, 42);
  const RK_H = pack(114, 68, 54);
  const RK_R = pack(58, 34, 34);
  const RK_RIM = pack(156, 74, 42);
  const MAG_D = pack(164, 34, 18);
  const MAG_M = pack(232, 88, 24);
  const MAG_H = pack(255, 174, 48);
  const MAG_W = pack(255, 240, 146);
  const SM_D = pack(96, 90, 104);
  const SM_L = pack(152, 146, 162);

  const cx = 39.5, cy = 50.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  const sparks = [[28, 0, -1], [38, 10, 0], [46, 22, 1], [34, 30, -0.5], [42, 40, 0.8]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const boil = 0.5 + 0.5 * Math.sin(ph * 2);
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. 3D volcanic crater cone built layer by layer in iso coords
    for (let z = 0; z <= 20; z += 0.55) {
      const f = z / 20;
      const rOut = 20.4 - f * 7.2;
      for (let a = 0; a < 96; a++) {
        const ang = (a / 96) * TAU;
        const jag = Math.sin(ang * 7 + z * 0.25) * 0.9 + Math.cos(ang * 5) * 0.7;
        const r = rOut + jag;
        const u = Math.cos(ang) * r;
        const v = Math.sin(ang) * r;
        const zTop = z + Math.sin(ang * 6) * 0.9 * f;
        const rightSide = u > v;
        const ridge = Math.sin(ang * 11 + z * 0.4) > 0.35;
        let c;
        if (z > 15.6) c = boil > 0.35 ? RK_RIM : RK_H;
        else if (rightSide) c = z < 4 ? RK_D : (ridge ? RK_M : RK_R);
        else c = z < 4 ? RK_D : (ridge ? RK_H : RK_M);
        psetWorld(u, v, zTop, c);
      }
    }

    // Thick rim lip + glowing inner crater walls
    for (let a = 0; a < 80; a++) {
      const ang = (a / 80) * TAU;
      for (let r = 8.4; r <= 12.2; r += 0.6) {
        const u = Math.cos(ang) * r, v = Math.sin(ang) * r;
        const z = 16.5 - (12.2 - r) * 0.5 + Math.sin(ang * 6) * 0.6;
        psetWorld(u, v, z, r < 9.6 ? RK_RIM : (boil > 0.4 && r < 10.6 ? RK_RIM : RK_H));
      }
    }

    // 2. Boiling red-orange-white magma pool inside crater mouth
    for (let u = -9.5; u <= 9.5; u += 0.55) {
      for (let v = -9.5; v <= 9.5; v += 0.55) {
        const dist = Math.hypot(u, v) / 9.4;
        if (dist >= 1.0) continue;
        const w1 = Math.sin(u * 0.5 + ph);
        const w2 = Math.cos(v * 0.6 - ph * 2);
        const heat = (1 - dist * 0.65) + (w1 + w2) * 0.22 + boil * 0.18;
        const c = heat > 1.05 ? MAG_W : heat > 0.72 ? MAG_H : heat > 0.36 ? MAG_M : MAG_D;
        psetWorld(u, v, 14.0, c);
      }
    }

    // Subtle glowing lava trickle spilling down front-left flank
    for (let z = 6; z <= 16; z += 0.6) {
      const f = z / 18;
      const r = 18.8 - f * 6.5 + 0.5;
      const ang = 2.0 + Math.sin(z * 0.5) * 0.08;
      psetWorld(Math.cos(ang) * r, Math.sin(ang) * r, z, ((Math.floor(z) + (t >> 2)) & 1) ? MAG_H : MAG_M);
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // 3. Billowing gray dithered smoke puffs drifting upward cleanly (NO dark outline crust!)
    const puffs = [[0, 38, 0], [12, 42, 1], [24, 39, -1], [36, 41, 0.5]];
    for (const [delay, sx0, dir] of puffs) {
      const pt = (t + delay) % N;
      const u = pt / N;
      if (u > 0.88) continue;
      const py = Math.round(33 - u * 23);
      const px = Math.round(sx0 + u * 8 + dir * 2 + Math.sin(ph + delay) * 1.6);
      const rad = 2.8 + u * 4.0;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri - 1; dx <= ri + 1; dx++) {
          const dist = Math.hypot(dx / (rad * 1.25), dy / (rad * 0.78));
          if (dist > 1.0) continue;
          const gx = px + dx, gy = py + dy;
          if (gx < 4 || gx >= S - 4 || gy < 4 || gy >= S - 4) continue;
          if (u > 0.55 && ((gx + gy) & 1) === 1) continue;
          if (dist > 0.72 && ((gx + gy) & 1) === 0) continue;
          data[gy * S + gx] = (dist < 0.48 && dy < 0) ? SM_L : SM_D;
        }
      }
    }

    // 4. Hot sparks leaping up out of boiling magma
    for (const [sx0, delay, drift] of sparks) {
      const st = (t + delay) % 24;
      if (st > 16) continue;
      const sx = Math.round(sx0 + drift * st * 0.6);
      const sy = Math.round(35 - st * 1.4 + st * st * 0.045);
      if (sx >= 4 && sx < S - 4 && sy >= 6 && sy < S - 4) {
        data[sy * S + sx] = st < 7 ? MAG_W : st < 12 ? MAG_H : MAG_M;
        if (st < 6) data[(sy + 1) * S + sx] = MAG_H;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_crater_iso;
},
function(){
const floating_island_iso = (() => {
  // 浮遊島（iso） 12fps・48コマ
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

  const OUT = pack(24, 24, 30);
  const DIRT_D = pack(64, 44, 36);
  const DIRT_M = pack(104, 70, 50);
  const DIRT_H = pack(146, 102, 72);
  const ROCK_D = pack(74, 70, 82);
  const ROCK_M = pack(112, 106, 118);
  const GRASS_D = pack(32, 98, 42);
  const GRASS_M = pack(68, 166, 56);
  const GRASS_H = pack(144, 222, 82);
  const TRUNK_D = pack(84, 50, 28);
  const TRUNK_M = pack(132, 82, 46);
  const LEAF_D = pack(24, 86, 40);
  const LEAF_M = pack(52, 148, 56);
  const LEAF_H = pack(128, 212, 78);

  const cx = 39.5, baseCy = 39.5;
  const H = 13.6;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, cy, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function paintPuff(pu, pv, pz, ru, rv, rz, cy) {
    for (let dv = -rv; dv <= rv; dv += 0.55) {
      for (let du = -ru; du <= ru; du += 0.55) {
        const nu = du / ru, nv = dv / rv;
        const r2 = nu * nu + nv * nv;
        if (r2 > 1.0) continue;
        const hz = rz * Math.sqrt(Math.max(0, 1 - r2));
        for (let dz = -hz * 0.65; dz <= hz; dz += 0.6) {
          const lit = dz / rz - nu * 0.35 - nv * 0.25;
          const c = lit > 0.38 ? LEAF_H : lit < -0.22 ? LEAF_D : LEAF_M;
          psetWorld(pu + du, pv + dv, pz + dz, cy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const cy = baseCy + bob;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Inverted jagged diamond/cone rock underside tapering downward
    for (let z = -22; z <= 0; z += 0.55) {
      const f = (z + 22) / 22; // 0=tip, 1=top rim
      const hw = Math.max(0.8, f * H + Math.sin(z * 0.85) * 0.9 * (1 - f * 0.5));
      // Front-left face (v=+hw)
      for (let u = -hw; u <= hw; u += 0.5) {
        const turf = z > -3.5 - Math.abs(Math.sin(u * 0.8) * 1.6);
        let c;
        if (turf) c = z < -3.0 ? GRASS_D : GRASS_M;
        else if (f > 0.52) c = (Math.floor(u + 10) * 3 + Math.floor(z + 20)) % 7 === 0 ? DIRT_D : DIRT_H;
        else c = (Math.floor(u + 10) * 5 + Math.floor(z + 20)) % 9 === 0 ? ROCK_D : ROCK_M;
        psetWorld(u, hw, z, cy, c);
      }
      // Front-right shadow face (u=+hw)
      for (let v = -hw; v <= hw; v += 0.5) {
        const turf = z > -3.5 - Math.abs(Math.cos(v * 0.8) * 1.6);
        let c;
        if (turf) c = GRASS_D;
        else if (f > 0.52) c = (Math.floor(v + 10) * 3 + Math.floor(z + 20)) % 7 === 0 ? DIRT_D : DIRT_M;
        else c = ROCK_D;
        psetWorld(hw, v, z, cy, c);
      }
    }

    // 2. Lush green grass iso top cap
    for (let u = -H; u <= H; u += 0.45) {
      for (let v = -H; v <= H; v += 0.45) {
        const lit = u < -2 && v < -2 || Math.sin(u * 0.55) * Math.cos(v * 0.5) > 0.4;
        const rim = u > H - 1.2 || v > H - 1.2;
        psetWorld(u, v, 0.2, cy, rim ? GRASS_H : (lit ? GRASS_H : GRASS_M));
      }
    }

    // Tiny rock pebble resting on right side of island
    for (let du = -1.6; du <= 1.6; du += 0.55) {
      for (let dv = -1.4; dv <= 1.4; dv += 0.55) {
        if (du * du + dv * dv <= 2.4) psetWorld(6.5 + du, -3.5 + dv, 1.3, cy, du < 0 ? ROCK_M : ROCK_D);
      }
    }

    // 3. Cute 3D tree rising on left side (-3.5, 2.5)
    const tu = -3.8, tv = 2.0;
    for (let z = 0.4; z <= 11.5; z += 0.55) {
      for (let du = -1.3; du <= 1.3; du += 0.5) {
        for (let dv = -1.3; dv <= 1.3; dv += 0.5) {
          if (du * du + dv * dv <= 1.8) {
            psetWorld(tu + du, tv + dv, z, cy, (du > 0.3 || dv > 0.3) ? TRUNK_D : TRUNK_M);
          }
        }
      }
    }
    paintPuff(tu, tv, 15.8, 6.2, 6.2, 5.4, cy);
    paintPuff(tu - 4.2, tv + 2.5, 13.0, 4.4, 4.4, 4.0, cy);
    paintPuff(tu + 3.8, tv - 2.2, 13.2, 4.2, 4.2, 3.8, cy);

    // 4. Single falling little rock pebble below the bottom tip
    const pt = (t + 10) % 24;
    if (pt < 18) {
      const py = Math.min(72, Math.round(cy + 25 + pt * pt * 0.03));
      const px = Math.round(cx + Math.sin(ph) * 0.6);
      if (py >= 4 && py < S - 4) {
        colBuf[py * S + px] = ROCK_M;
        colBuf[py * S + px + 1] = ROCK_D;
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
return floating_island_iso;
},
function(){
const cyber_grid_floor_iso = (() => {
  // 電脳グリッド床（iso） 12fps・48コマ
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

  const OUT = pack(14, 30, 52);
  const BASE_D = pack(8, 10, 18);
  const BASE_M = pack(14, 18, 30);
  const SL_D = pack(16, 26, 46);
  const SL_M = pack(24, 44, 70);
  const SR_D = pack(10, 18, 34);
  const SR_M = pack(18, 32, 54);
  const GRID_D = pack(24, 96, 134);
  const GRID_M = pack(48, 188, 224);
  const GRID_H = pack(140, 240, 255);
  const WHITE = pack(242, 255, 255);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  const gridLines = [-10.5, -3.5, 3.5, 10.5];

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

  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Pulse sweeps cleanly back-to-front along depth (u + v)
    const pulseZ = -H * 2.2 + ((t + 10) % N) / N * (H * 4.8);
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const onU = gridLines.some(g => Math.abs(u - g) < 0.62);
        const onV = gridLines.some(g => Math.abs(v - g) < 0.62);
        const rim = u > H - 1.0 || v > H - 1.0 || u < -H + 1.0 || v < -H + 1.0;
        const dp = Math.abs((u + v) - pulseZ);
        if (onU && onV) colBuf[i] = dp < 7.0 ? WHITE : GRID_H;
        else if (onU || onV) colBuf[i] = dp < 2.8 ? WHITE : dp < 7.0 ? GRID_H : GRID_M;
        else if (rim) colBuf[i] = (u > 0 || v > 0) ? GRID_M : GRID_D;
        else {
          const near = gridLines.some(g => Math.abs(u - g) < 1.5 || Math.abs(v - g) < 1.5);
          colBuf[i] = (near && dp < 6.0) ? GRID_D : (((x + y) % 4 === 0) ? BASE_M : BASE_D);
        }
      } else if (k === 2) {
        const dz = zMap[i], u = uMap[i];
        const trace = gridLines.some(g => Math.abs(u - g) < 0.7) && dz < 7.5;
        colBuf[i] = trace ? (dz < 3.0 ? GRID_H : GRID_M) : (dz < 1.3 ? GRID_M : Math.abs(dz - 5.8) < 0.6 ? GRID_D : (dz > THICK - 2 ? SL_D : SL_M));
      } else {
        const dz = zMap[i], v = vMap[i];
        const trace = gridLines.some(g => Math.abs(v - g) < 0.7) && dz < 7.5;
        colBuf[i] = trace ? (dz < 3.0 ? GRID_M : GRID_D) : (dz < 1.3 ? GRID_D : Math.abs(dz - 5.8) < 0.6 ? GRID_D : (dz > THICK - 2 ? SR_D : SR_M));
      }
    }

    // Extra glowing cross-star highlight at intersections hit by pulse
    for (const gu of gridLines) {
      for (const gv of gridLines) {
        if (Math.abs((gu + gv) - pulseZ) < 5.5) {
          const px = Math.round(cx + (gu - gv));
          const py = Math.round(cy + (gu + gv) * 0.5);
          if (px >= 3 && px < S - 3 && py >= 3 && py < S - 3) {
            colBuf[py * S + px] = WHITE;
            colBuf[py * S + px - 1] = GRID_H;
            colBuf[py * S + px + 1] = GRID_H;
            colBuf[(py - 1) * S + px] = GRID_H;
            colBuf[(py + 1) * S + px] = GRID_H;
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
return cyber_grid_floor_iso;
},
function(){
const gas_lamp_iso = (() => {
  // レトロなガス灯（iso） 12fps・48コマ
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

  const OUT = pack(20, 18, 28);
  const IR_D = [36, 38, 50];
  const IR_M = [64, 68, 84];
  const IR_H = [108, 114, 134];
  const GL_BG = pack(92, 62, 42);
  const GL_HI = pack(196, 224, 240);
  const FL_R = pack(214, 82, 24);
  const FL_O = pack(250, 156, 46);
  const FL_Y = pack(255, 226, 102);
  const FL_W = pack(255, 252, 214);
  const WARM = [255, 178, 82];

  function warmTint(rgb, amt) {
    const a = Math.max(0, Math.min(1, amt));
    return pack(
      Math.min(255, Math.round(rgb[0] + (WARM[0] - rgb[0]) * a)),
      Math.min(255, Math.round(rgb[1] + (WARM[1] - rgb[1]) * a)),
      Math.min(255, Math.round(rgb[2] + (WARM[2] - rgb[2]) * a))
    );
  }

  const cx = 39.5, cy = 62.5, SC = 0.84;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v) * SC);
    const y = Math.round(cy + ((u + v) * 0.5 - z) * SC);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function isoDisc(r, z, rgb, warmAmt) {
    for (let v = -r; v <= r; v += 0.55) {
      for (let u = -r; u <= r; u += 0.55) {
        if (u * u + v * v <= r * r) psetWorld(u, v, z, warmTint(rgb, warmAmt));
      }
    }
  }

  function isoCyl(r0, r1, z0, z1, glow) {
    for (let z = z0; z <= z1; z += 0.55) {
      const f = (z - z0) / Math.max(0.01, z1 - z0);
      const r = r0 + (r1 - r0) * f;
      const w = z > 28 ? Math.max(0, (z - 28) / 14) * 0.42 * glow : 0;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * TAU;
        const u = Math.cos(ang) * r, v = Math.sin(ang) * r;
        const shade = u < -r * 0.25 && v > -r * 0.4 ? IR_H : (u > r * 0.35 ? IR_D : IR_M);
        psetWorld(u, v, z, warmTint(shade, w));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph * 3) * 0.9;
    const glow = 0.72 + Math.sin(ph * 4) * 0.16 + Math.cos(ph * 2) * 0.12;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Stepped isometric cast-iron square pedestal base
    for (const [hw, z0, z1] of [[9.5, -4, 0], [7.2, 0, 3.8], [4.5, 3.8, 7.5]]) {
      for (let z = z0; z <= z1; z += 0.55) {
        for (let u = -hw; u <= hw; u += 0.55) {
          psetWorld(u, hw, z, warmTint(z > z1 - 0.8 ? IR_H : IR_M, 0));
          psetWorld(hw, u, z, warmTint(IR_D, 0));
        }
      }
      for (let u = -hw; u <= hw; u += 0.6) {
        for (let v = -hw; v <= hw; v += 0.6) {
          psetWorld(u, v, z1, warmTint(IR_H, 0));
        }
      }
    }

    // 2. Ornate cast-iron post & decorative rings
    isoCyl(2.6, 2.0, 7.5, 34, glow);
    isoCyl(3.8, 3.8, 16, 18.2, glow * 0.2);
    isoCyl(4.4, 3.2, 31.5, 35.0, glow);

    // Decorative scroll brackets under lantern housing
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 10; s++) {
        const f = s / 10;
        const r = 3.2 + f * 6.0;
        const z = 32.5 + Math.sin(f * Math.PI) * 3.2;
        psetWorld(side * r, -side * r * 0.4, z, warmTint(IR_H, 0.35 * glow));
      }
    }

    // 3. Hexagonal 3D glass lantern cage (z=35..51) glowing warm amber
    for (let z = 35; z <= 51; z += 0.55) {
      const f = (z - 35) / 16;
      const r = 5.4 + f * 2.8;
      for (let a = 0; a < 6; a++) {
        const a0 = (a / 6) * TAU + 0.25;
        const a1 = ((a + 1) / 6) * TAU + 0.25;
        const u0 = Math.cos(a0) * r, v0 = Math.sin(a0) * r;
        const u1 = Math.cos(a1) * r, v1 = Math.sin(a1) * r;
        for (let s = 0; s <= 12; s++) {
          const sf = s / 12;
          const u = u0 + (u1 - u0) * sf;
          const v = v0 + (v1 - v0) * sf;
          const isBar = s === 0 || s === 12 || z < 36.1 || z > 49.9;
          let c;
          if (isBar) c = warmTint(IR_M, 0.55 * glow);
          else {
            const dist = Math.hypot(sf - 0.5, (z - 43) / 7.5);
            c = dist < 0.36 ? FL_Y : dist < 0.62 ? FL_O : dist < 0.85 ? FL_R : GL_BG;
            if (a === 2 && sf < 0.3 && z > 44) c = GL_HI;
          }
          psetWorld(u, v, z, c);
        }
      }
    }

    // 4. Stepped hexagonal iron dome cap & finial spire
    isoDisc(9.2, 51.0, IR_D, 0.3 * glow);
    for (let z = 51.2; z <= 57.5; z += 0.55) {
      const f = (z - 51.2) / 6.3;
      const r = 8.4 * (1 - f * 0.82);
      for (let a = 0; a < 36; a++) {
        const ang = (a / 36) * TAU;
        const u = Math.cos(ang) * r, v = Math.sin(ang) * r;
        const shade = u < -r * 0.2 ? IR_H : u > r * 0.3 ? IR_D : IR_M;
        psetWorld(u, v, z, warmTint(shade, z < 52.5 ? 0.35 * glow : 0));
      }
    }
    for (let z = 57.5; z <= 61.5; z += 0.55) psetWorld(0, 0, z, warmTint(IR_H, 0));

    // Flickering gas flame gleaming brightly inside lantern glass
    const fx = Math.round(cx), fy = Math.round(cy - 43 * SC);
    for (let dy = -4; dy <= 2; dy++) {
      const hw = dy <= -3 ? 0 : dy <= -1 ? 1 : 2;
      for (let dx = -hw; dx <= hw; dx++) {
        const ox = dy <= -2 ? Math.round(sway) : 0;
        const c = (dx === 0 && dy >= -1 && dy <= 1) ? FL_W : (Math.abs(dx) <= 1 && dy >= -2) ? FL_Y : FL_O;
        colBuf[(fy + dy) * S + (fx + dx + ox)] = c;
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
return gas_lamp_iso;
},
function(){
const bulletin_board_iso = (() => {
  // 街の掲示板（iso） 12fps・48コマ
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

  const OUT = pack(34, 24, 20);
  const ROOF_D = pack(56, 62, 78);
  const ROOF_M = pack(88, 96, 114);
  const ROOF_H = pack(132, 142, 162);
  const WD_D = pack(84, 50, 28);
  const WD_M = pack(128, 78, 42);
  const WD_L = pack(174, 116, 64);
  const WD_HI = pack(228, 182, 118);
  const BACK_D = pack(98, 66, 38);
  const BACK_M = pack(134, 94, 54);
  const PAP_W = pack(252, 250, 242);
  const PAP_WS = pack(208, 204, 194);
  const PAP_Y = pack(252, 236, 168);
  const PAP_YS = pack(212, 190, 120);
  const PIN_R = pack(216, 54, 48);
  const PIN_B = pack(66, 134, 214);

  const cx = 39.5, cy = 58.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cTop, cL, cR) {
    for (let u = u0; u <= u1; u += 0.5) {
      for (let v = v0; v <= v1; v += 0.5) psetWorld(u, v, z1, cTop);
      for (let z = z0; z <= z1; z += 0.5) psetWorld(u, v1, z, cL);
    }
    for (let v = v0; v <= v1; v += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) psetWorld(u1, v, z, cR);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheenU = -18 + ((t + 8) % N) / N * 40;
    const curl = Math.max(0, Math.sin(ph)) * 3.2;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Two sturdy wooden support legs + footing pads
    for (const lu of [-14.0, 14.0]) {
      box(lu - 2.6, lu + 2.6, -2.6, 2.6, 0, 2.2, ROOF_H, ROOF_M, ROOF_D);
      box(lu - 1.6, lu + 1.6, -1.6, 1.6, 2.2, 18.0, WD_L, WD_M, WD_D);
    }

    // 2. Wooden board frame & cork backing facing front-left (v = +2.6)
    const U = 18.5, V = 2.6, Z0 = 16.5, Z1 = 41.0;
    box(-U, U, -V, V, Z0, Z1, WD_L, WD_M, WD_D);
    // Cork inner recessed area + top beam traveling sheen
    for (let u = -U + 2.2; u <= U - 2.2; u += 0.5) {
      for (let z = Z0 + 2.2; z <= Z1 - 2.2; z += 0.5) {
        const plank = Math.floor(z) % 5 === 0;
        psetWorld(u, V + 0.15, z, plank ? BACK_D : BACK_M);
      }
      // Top frame highlight sheen
      for (let z = Z1 - 2.0; z <= Z1 - 0.1; z += 0.5) {
        const c = Math.abs(u - sheenU) < 4.0 ? (Math.abs(u - sheenU) < 1.8 ? WD_HI : WD_L) : WD_L;
        psetWorld(u, V + 0.15, z, c);
      }
    }

    // 3. Four blank flyers pinned to the board (NO text!)
    const notes = [
      [-14.5, -5.5, 30.0, 37.5, false],
      [-2.5, 5.8, 29.0, 37.2, true],
      [8.2, 14.5, 29.5, 37.0, false],
      [-13.5, -3.5, 20.0, 27.2, true]
    ];
    for (const [u0, u1, z0, z1, isYel] of notes) {
      const col = isYel ? PAP_Y : PAP_W;
      const sh = isYel ? PAP_YS : PAP_WS;
      for (let u = u0; u <= u1; u += 0.45) {
        for (let z = z0; z <= z1; z += 0.45) {
          const edge = u < u0 + 0.6 || u > u1 - 0.6 || z < z0 + 0.6 || z > z1 - 0.6;
          psetWorld(u, V + 0.45, z, edge ? OUT : z < z0 + 1.5 ? sh : col);
        }
      }
      psetWorld((u0 + u1) * 0.5, V + 0.65, z1 - 1.5, isYel ? PIN_B : PIN_R);
    }

    // Bottom-right curling flyer flapping gently in wind
    const cAmt = curl;
    for (let u = 2.0; u <= 13.8; u += 0.45) {
      for (let z = 19.8; z <= 27.0; z += 0.45) {
        const fold = (u - (13.8 - cAmt)) + ((19.8 + cAmt) - z);
        if (fold > 0.6) continue;
        if (cAmt > 0.6 && fold > -0.7) {
          psetWorld(u, V + 0.95 + cAmt * 0.35, z, PAP_YS);
        } else {
          const edge = u < 2.5 || u > 13.3 || z < 20.3 || z > 26.5;
          psetWorld(u, V + 0.45, z, edge ? OUT : z < 21.1 ? PAP_WS : PAP_W);
        }
      }
    }
    psetWorld(7.8, V + 0.65, 25.6, PIN_R);

    // 4. Small tiled gable roof capping the bulletin board
    const RU = 21.2, RV = 7.2, RZ = 40.5, RH = 8.0;
    for (let u = -RU; u <= RU; u += 0.48) {
      const tile = (Math.floor((u + RU) * 0.55) & 1) === 0;
      for (let v = -RV; v <= RV; v += 0.48) {
        const z = RZ + RH * (1 - Math.abs(v) / RV);
        const ridge = Math.abs(v) < 1.0;
        let c;
        if (ridge) c = ROOF_H;
        else if (v > 0) c = tile ? ROOF_H : ROOF_M;
        else c = tile ? ROOF_M : ROOF_D;
        psetWorld(u, v, z, c);
      }
      // Roof fascia trim
      psetWorld(u, RV, RZ - 0.6, ROOF_D);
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
return bulletin_board_iso;
},
function(){
const bronze_statue_iso = (() => {
  // 広場の銅像（iso） 12fps・48コマ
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

  const OUT = pack(18, 28, 30);
  const BR_DD = pack(26, 54, 50);
  const BR_D = pack(42, 86, 78);
  const BR_M = pack(72, 142, 126);
  const BR_L = pack(122, 196, 174);
  const BR_HI = pack(186, 238, 214);
  const ST_D = pack(76, 78, 92);
  const ST_M = pack(122, 124, 138);
  const ST_L = pack(174, 178, 192);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 60.5, SC = 0.90;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);
  const isMetal = new Uint8Array(NN);

  function psetWorld(u, v, z, c, metal) {
    const x = Math.round(cx + (u - v) * SC);
    const y = Math.round(cy + ((u + v) * 0.5 - z) * SC);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
      isMetal[i] = metal ? 1 : 0;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR, metal) {
    for (let u = u0; u <= u1; u += 0.5) {
      for (let v = v0; v <= v1; v += 0.5) psetWorld(u, v, z1, cT, metal);
      for (let z = z0; z <= z1; z += 0.5) psetWorld(u, v1, z, cL, metal);
    }
    for (let v = v0; v <= v1; v += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) psetWorld(u1, v, z, cR, metal);
    }
  }

  function ell(cu, cv, cz, ru, rv, rz, cH, cM, cD) {
    for (let du = -ru; du <= ru; du += 0.55) {
      for (let dv = -rv; dv <= rv; dv += 0.55) {
        for (let dz = -rz; dz <= rz; dz += 0.55) {
          if ((du / ru) ** 2 + (dv / rv) ** 2 + (dz / rz) ** 2 <= 1.0) {
            const lit = dz / rz - du / ru * 0.35 - dv / rv * 0.2;
            psetWorld(cu + du, cv + dv, cz + dz, lit > 0.35 ? cH : lit < -0.25 ? cD : cM, 1);
          }
        }
      }
    }
  }

  function seg(u0, v0, z0, u1, v1, z1, r, cH, cM, cD) {
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      ell(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, z0 + (z1 - z0) * f, r, r, r, cH, cM, cD);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = 18 + ((t + 14) % N) / N * 70;
    colBuf.fill(0);
    zBuf.fill(-999);
    isMetal.fill(0);
    data.fill(0);

    // 1. Tiered 3D isometric stone pedestal
    box(-11.0, 11.0, -11.0, 11.0, -2, 2.5, ST_L, ST_M, ST_D, 0);
    box(-8.0, 8.0, -8.0, 8.0, 2.5, 13.0, ST_L, ST_M, ST_D, 0);
    box(-9.6, 9.6, -9.6, 9.6, 13.0, 16.0, ST_L, ST_M, ST_D, 0);

    // Verdigris bronze plaque mounted on front-left pedestal face
    for (let u = -4.6; u <= 4.6; u += 0.5) {
      for (let z = 5.2; z <= 10.2; z += 0.5) {
        const edge = u < -3.9 || z > 9.5;
        psetWorld(u, 8.2, z, edge ? BR_L : (u > 3.9 || z < 5.9 ? BR_DD : BR_M), 1);
      }
    }

    // 2. Sculpted verdigris bronze hero figure standing on pedestal (z >= 16)
    box(-3.8, -0.8, -1.6, 1.6, 16.0, 24.5, BR_L, BR_M, BR_D, 1);
    box(1.2, 4.2, -2.2, 1.1, 16.0, 24.5, BR_L, BR_M, BR_DD, 1);
    // Flowing cape sweeping down behind back-left shoulder
    for (let z = 19.5; z <= 36.5; z += 0.55) {
      const f = (36.5 - z) / 17;
      const w = 3.8 + f * 4.0;
      for (let v = -w; v <= w * 0.4; v += 0.55) {
        const u = -3.4 - f * 3.8 + Math.sin(v * 0.5) * 0.8;
        psetWorld(u, v, z, v < -1.8 ? BR_D : (z > 32 ? BR_L : BR_M), 1);
      }
    }
    // Armored torso & broad shoulder pauldrons
    ell(0, -0.4, 30.5, 4.8, 3.8, 6.6, BR_L, BR_M, BR_D);
    ell(-4.5, -0.4, 35.2, 2.7, 2.5, 2.4, BR_HI, BR_L, BR_M);
    ell(4.3, -0.4, 35.2, 2.7, 2.5, 2.4, BR_L, BR_M, BR_D);
    // Helmeted head + crest
    ell(0, -0.2, 40.5, 3.3, 3.1, 3.5, BR_HI, BR_L, BR_D);
    // Raised right arm holding gleaming upward sword!
    seg(4.3, -0.4, 35.2, 8.6, -4.0, 42.2, 1.65, BR_L, BR_M, BR_D);
    // Crossguard
    seg(6.2, -2.2, 42.8, 11.0, -5.6, 41.0, 0.9, BR_L, BR_M, BR_DD);
    // Tapered upward sword blade
    for (let s = 0; s <= 20; s++) {
      const f = s / 20;
      const su = 8.6 + f * 5.2;
      const sv = -4.0 - f * 3.6;
      const sz = 42.8 + f * 13.0;
      psetWorld(su, sv, sz, f > 0.7 ? BR_HI : BR_L, 1);
      if (f < 0.85) { psetWorld(su - 0.55, sv + 0.45, sz, BR_M, 1); psetWorld(su + 0.55, sv - 0.45, sz, BR_D, 1); }
    }

    // Apply gliding diagonal metallic sheen across bronze metal pixels only
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!colBuf[i] || !isMetal[i]) continue;
        const dp = x + y * 0.65 - sheenPos;
        if (Math.abs(dp) < 1.9) colBuf[i] = WHITE;
        else if (Math.abs(dp - 3.2) < 1.3) colBuf[i] = BR_HI;
      }
    }

    // Sword tip 4-point twinkling star gleam
    const tipX = Math.round(cx + (13.8 - (-7.6)) * SC);
    const tipY = Math.round(cy + ((13.8 + (-7.6)) * 0.5 - 55.8) * SC);
    const gt = (t + 4) % 24;
    if (gt < 12) {
      const r = gt < 4 ? 1 : gt < 8 ? 3 : 2;
      for (let k = -r; k <= r; k++) {
        if (tipX + k >= 2 && tipX + k < S - 2 && tipY >= 2 && tipY < S - 2) colBuf[tipY * S + (tipX + k)] = WHITE;
        if (tipX >= 2 && tipX < S - 2 && tipY + k >= 2 && tipY + k < S - 2) colBuf[(tipY + k) * S + tipX] = WHITE;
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
return bronze_statue_iso;
},
function(){
const brick_flowerbed_iso = (() => {
  // レンガの花壇（iso） 12fps・48コマ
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

  const OUT = pack(34, 18, 18);
  const BR_LD = pack(124, 52, 40);
  const BR_LM = pack(172, 76, 54);
  const BR_LH = pack(216, 118, 86);
  const BR_RD = pack(92, 38, 30);
  const BR_RM = pack(138, 58, 42);
  const MORT = pack(72, 44, 38);
  const SOIL_D = pack(46, 28, 22);
  const SOIL_M = pack(72, 46, 34);
  const LEAF_D = pack(26, 86, 40);
  const LEAF_M = pack(56, 152, 58);
  const LEAF_H = pack(128, 212, 78);
  const RED = pack(234, 58, 66);
  const RED_L = pack(255, 134, 134);
  const YEL = pack(250, 212, 62);
  const YEL_L = pack(255, 246, 158);
  const WHT = pack(252, 252, 255);
  const ORG = pack(238, 128, 38);

  const cx = 39.5, cy = 48.5;
  const U = 18.0, V = 11.2, Z = 10.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);
  const baseCol = new Uint32Array(NN);

  function psetWorld(u, v, z, c, buf) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      buf[i] = c;
    }
  }

  // Static isometric terracotta brick planter filled with dark soil
  zBuf.fill(-999);
  for (let u = -U; u <= U; u += 0.45) {
    for (let v = -V; v <= V; v += 0.45) {
      const isRim = Math.abs(u) > U - 2.6 || Math.abs(v) > V - 2.6;
      if (isRim) {
        const seam = ((Math.abs(u) > U - 2.6) ? Math.abs(v + V) % 5.5 < 0.6 : Math.abs(u + U) % 6.0 < 0.6);
        psetWorld(u, v, Z, seam ? MORT : (u > U - 1.1 || v > V - 1.1 ? BR_LH : BR_LM), baseCol);
      } else {
        const clump = ((Math.floor(u + 20) * 7 + Math.floor(v + 20) * 13) % 9);
        psetWorld(u, v, Z - 1.2, clump < 3 ? SOIL_D : SOIL_M, baseCol);
      }
    }
    // Front-left brick wall (v = +V)
    for (let z = 0; z <= Z; z += 0.45) {
      const row = Math.floor(z / 3.5);
      const off = (row & 1) ? 3.2 : 0;
      const mortar = (z % 3.5 < 0.55) || (((u + U + off) % 6.4) < 0.6);
      psetWorld(u, V, z, mortar ? MORT : (z > Z - 1.8 ? BR_LH : z < 2 ? BR_LD : BR_LM), baseCol);
    }
  }
  // Front-right brick wall (u = +U)
  for (let v = -V; v <= V; v += 0.45) {
    for (let z = 0; z <= Z; z += 0.45) {
      const row = Math.floor(z / 3.5);
      const off = (row & 1) ? 2.8 : 0;
      const mortar = (z % 3.5 < 0.55) || (((v + V + off) % 5.6) < 0.6);
      psetWorld(U, v, z, mortar ? MORT : (z < 2 ? BR_RD : BR_RM), baseCol);
    }
  }

  const flowers = [
    [-11.5, -3.5, RED, RED_L, YEL],
    [-5.0, 2.5, YEL, YEL_L, ORG],
    [1.0, -3.8, WHT, WHT, YEL],
    [7.5, 2.8, RED, RED_L, YEL],
    [11.8, -2.2, YEL, YEL_L, ORG],
    [-3.2, -5.0, WHT, WHT, YEL],
    [3.8, 3.2, WHT, WHT, YEL],
    [-10.2, 4.0, RED, RED_L, YEL]
  ];
  flowers.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.max(0, Math.sin(ph)) * 1.4;
    colBuf.set(baseCol);
    data.fill(0);

    // 2. Swaying leafy green bed & blossoms in screen space sorted back-to-front
    const pset = (px, py, c) => { if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) colBuf[py * S + px] = c; };
    for (let i = 0; i < flowers.length; i++) {
      const [fu, fv] = flowers[i];
      const bx = Math.round(cx + (fu - fv) + (sway > 0.5 ? 1 : 0));
      const by = Math.round(cy + (fu + fv) * 0.5 - Z - 1);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy * 1.25) <= 3.6) {
            pset(bx + dx, by + dy, dy > 1 ? LEAF_D : dy < -1 ? LEAF_H : LEAF_M);
          }
        }
      }
    }
    for (let i = 0; i < flowers.length; i++) {
      const [fu, fv, cM, cL, cMid] = flowers[i];
      const sw = Math.round(Math.max(0, Math.sin(ph - i * 0.3)) * 1.6);
      const px = Math.round(cx + (fu - fv) + sw);
      const py = Math.round(cy + (fu + fv) * 0.5 - Z - 5);
      pset(px, py + 3, LEAF_M); pset(px, py + 4, LEAF_D);
      pset(px - 1, py - 1, cL); pset(px + 1, py - 1, cM);
      pset(px - 1, py + 1, cM); pset(px + 1, py + 1, cM);
      pset(px - 2, py, cL); pset(px + 2, py, cM);
      pset(px, py - 2, cL); pset(px, py + 2, cM);
      pset(px - 1, py, cL); pset(px + 1, py, cL);
      pset(px, py - 1, cL); pset(px, py + 1, cM);
      pset(px, py, cMid);
    }

    // 3. Fluttering red petal floating up and right
    const pt = (t + 12) % N;
    if (pt < 42) {
      const ppx = Math.round(42 + (pt / N) * 20);
      const ppy = Math.round(31 - Math.sin((pt / N) * Math.PI) * 14 + Math.sin(ph * 3) * 1.5);
      if (ppx < S - 4 && ppy >= 5) {
        pset(ppx, ppy, RED); pset(ppx + 1, ppy, RED_L);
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
return brick_flowerbed_iso;
},
function(){
const iron_arch_gate_iso = (() => {
  // 鉄のアーチ門（iso） 12fps・48コマ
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

  const OUT = pack(18, 18, 26);
  const IR_D = pack(34, 36, 48);
  const IR_M = pack(64, 68, 84);
  const IR_H = pack(122, 128, 148);
  const ST_D = pack(74, 74, 86);
  const ST_M = pack(120, 122, 134);
  const ST_L = pack(172, 174, 186);
  const GOLD = pack(242, 206, 98);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 61.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z * 1.1;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = c;
    }
  }

  function box(u0, u1, v0, v1, z0, z1, cT, cL, cR) {
    for (let u = u0; u <= u1; u += 0.5) {
      for (let v = v0; v <= v1; v += 0.5) psetWorld(u, v, z1, cT);
      for (let z = z0; z <= z1; z += 0.5) {
        const mortar = (Math.floor(z) % 8 === 0);
        psetWorld(u, v1, z, mortar ? ST_D : cL);
      }
    }
    for (let v = v0; v <= v1; v += 0.5) {
      for (let z = z0; z <= z1; z += 0.5) {
        const mortar = (Math.floor(z) % 8 === 0);
        psetWorld(u1, v, z, mortar ? ST_D : cR);
      }
    }
  }

  function ball(cu, cv, cz, r) {
    for (let du = -r; du <= r; du += 0.5) {
      for (let dv = -r; dv <= r; dv += 0.5) {
        for (let dz = -r; dz <= r; dz += 0.5) {
          if (du * du + dv * dv + dz * dz <= r * r) {
            psetWorld(cu + du, cv + dv, cz + dz, dz > 0.6 || du < -0.6 ? ST_L : dz < -0.6 ? ST_D : ST_M);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swing = Math.sin(ph) * 0.42; // subtle swinging angle of double gate doors!
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Flanking isometric stone pillars with caps & round finials
    for (const pu of [-16.8, 16.8]) {
      box(pu - 3.6, pu + 3.6, -3.6, 3.6, 0, 24.5, ST_L, ST_M, ST_D);
      box(pu - 4.4, pu + 4.4, -4.4, 4.4, 24.5, 27.5, ST_L, ST_M, ST_D);
      ball(pu, 0, 30.2, 2.5);
    }

    // 2. Ornate wrought-iron double arch curving between pillar tops
    for (let a = 0; a <= 180; a += 1.0) {
      const rad = (a * Math.PI) / 180;
      const uIn = Math.cos(rad) * 15.2;
      const zIn = 23.0 + Math.sin(rad) * 15.0;
      const uOut = Math.cos(rad) * 18.6;
      const zOut = 23.0 + Math.sin(rad) * 18.6;
      for (const dv of [-0.65, 0.65]) {
        psetWorld(uIn, dv, zIn, IR_M);
        psetWorld(uOut, dv, zOut, IR_H);
      }
      if (a % 18 < 2) {
        const um = (uIn + uOut) * 0.5, zm = (zIn + zOut) * 0.5;
        psetWorld(um, 0, zm, IR_H);
        psetWorld(um, 0, zm - 1, IR_M);
      }
    }
    // Decorative apex spearhead finial
    for (let dz = 0; dz <= 6.0; dz += 0.5) {
      const hw = dz > 4.2 ? 0.5 : dz > 1.8 ? 1.3 : 0.75;
      for (let du = -hw; du <= hw; du += 0.45) {
        psetWorld(du, 0, 41.2 + dz, du < 0 ? IR_H : GOLD);
      }
    }

    // 3. Double swinging low wrought-iron gate doors pivoting inward/outward
    for (const side of [-1, 1]) {
      const hingeU = side * 13.0;
      const ang = swing * side;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      for (let s = 0; s <= 11.4; s += 0.45) {
        const u = hingeU - side * s * cosA;
        const v = s * sinA;
        psetWorld(u, v, 2.5, IR_D);
        psetWorld(u, v, 10.0, IR_M);
        psetWorld(u, v, 16.5, IR_H);
        if (Math.abs((s % 2.9)) < 0.45 || s < 0.5 || s > 11.0) {
          for (let z = 2.5; z <= 17.5; z += 0.5) {
            psetWorld(u, v, z, z > 16.8 ? GOLD : (s < 0.5 ? IR_H : IR_D));
          }
        }
      }
    }

    // Crisp glint flashing at apex spearhead
    const gx = Math.round(cx), gy = Math.round(cy - 47);
    const gt = t % 24;
    if (gt < 10) {
      const r = gt < 3 ? 1 : gt < 7 ? 3 : 2;
      for (let k = -r; k <= r; k++) {
        if (gx + k >= 2 && gx + k < S - 2 && gy >= 2 && gy < S - 2) colBuf[gy * S + (gx + k)] = WHITE;
        if (gx >= 2 && gx < S - 2 && gy + k >= 2 && gy + k < S - 2) colBuf[(gy + k) * S + gx] = WHITE;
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
return iron_arch_gate_iso;
}
]);
