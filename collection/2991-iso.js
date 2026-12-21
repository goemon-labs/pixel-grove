window.pixelBatch("2991-iso",[
function(){
const boardgame_iso = (() => {
  // ボードゲーム盤　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1a1422", // 1 K outline
    "#744828", // 2 rim deep
    "#b07844", // 3 rim mid
    "#e2b276", // 4 rim top / inner cream
    "#f8eed4", // 5 center cream board
    "#de363e", // 6 red tile
    "#fc746c", // 7 red bright
    "#981826", // 8 red deep
    "#f4c62a", // 9 yellow tile
    "#2a92e8", // 10 blue tile
    "#7ed0ff", // 11 blue hi
    "#144a94", // 12 blue deep
    "#30b85c", // 13 green tile
    "#cec2a6", // 14 courtyard crease / shadow
    "#ffffff"  // 15 pure white glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 45;
  function proj(u, v, z) {
    return [ox + u * 0.77 - v * 0.77, oy + u * 0.385 + v * 0.385 - z, u + v + z * 0.08];
  }

  const tileColors = [6, 9, 10, 13];
  function drawPawn(pu, pv, pz, isRed) {
    const dk = isRed ? 8 : 12, mid = isRed ? 6 : 10, hi = isRed ? 7 : 11;
    // Ground contact / hop shadow dot on track
    if (pz > 0.8) {
      for (let du = -2.6; du <= 2.6; du += 0.6) {
        for (let dv = -2.6; dv <= 2.6; dv += 0.6) {
          if (Math.hypot(du, dv) <= 2.6) {
            const [sx, sy, sz] = proj(pu + du, pv + dv, 0.2);
            dot3(sx, sy, sz + 0.1, 14);
          }
        }
      }
    }
    // Base disc + tapered cone body
    for (let z = 0; z <= 7.0; z += 0.5) {
      const r = z < 1.8 ? 3.2 : 2.6 - ((z - 1.8) / 5.2) * 1.4;
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const [sx, sy, sz] = proj(pu + c * r, pv + s * r, pz + z);
        dot3(sx, sy, sz + 0.4, c < -0.2 ? hi : c > 0.4 ? dk : mid);
      }
    }
    // Glossy spherical pawn head
    const [hx, hy, hz] = proj(pu, pv, pz + 9.2);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.9) {
          let col = mid;
          if (dx < -0.5 && dy < -0.5) col = d < 1.2 ? 15 : hi;
          else if (dx > 1.0 || dy > 1.0) col = dk;
          dot3(hx + dx, hy + dy, hz + 2.5, col);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const B = 20.5, F = 18.0;
    // 1. Thick wooden board base & beveled rim walls
    for (let u = -B; u <= B; u += 0.45) {
      for (let z = -6.0; z <= 0; z += 0.65) {
        const [sx, sy, sz] = proj(u, B, z);
        dot3(sx, sy, sz, z < -3.6 ? 2 : 3);
      }
    }
    for (let v = -B; v <= B; v += 0.45) {
      for (let z = -6.0; z <= 0; z += 0.65) {
        const [sx, sy, sz] = proj(B, v, z);
        dot3(sx, sy, sz, 2);
      }
    }

    // 2. Top wooden frame & 5x5 colorful perimeter looping track tiles + cream courtyard
    for (let u = -B; u <= B; u += 0.42) {
      for (let v = -B; v <= B; v += 0.42) {
        let col = 4;
        if (Math.abs(u) > F || Math.abs(v) > F) {
          col = (u + v > 12) ? 2 : 4;
        } else {
          const nu = (u + F) / (F * 2) * 5;
          const nv = (v + F) / (F * 2) * 5;
          const gu = Math.min(4, Math.floor(nu));
          const gv = Math.min(4, Math.floor(nv));
          const fu = nu - gu, fv = nv - gv;
          if (gu === 0 || gu === 4 || gv === 0 || gv === 4) {
            if (fu < 0.08 || fu > 0.92 || fv < 0.08 || fv > 0.92) col = 1;
            else {
              let idx = 0;
              if (gv === 0) idx = gu;
              else if (gu === 4) idx = 4 + gv;
              else if (gv === 4) idx = 8 + (4 - gu);
              else idx = 12 + (4 - gv);
              col = tileColors[idx % 4];
              if (fu < 0.25 && fv < 0.25 && col === 6) col = 7;
            }
          } else {
            col = 5;
            if (Math.abs(u) > 9.4 || Math.abs(v) > 9.4) col = 14;
            else if (Math.abs(u + v) < 1.8 && Math.abs(u - v) < 6.4) col = 14;
            else if (Math.abs(u - v) < 1.8 && Math.abs(u + v) < 6.4) col = 14;
          }
        }
        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.05, col);
      }
    }

    // Tile center helper (gu, gv in 0..4)
    const cellU = (gu) => -F + (gu + 0.5) * (F * 2 / 5);
    const cellV = (gv) => -F + (gv + 0.5) * (F * 2 / 5);

    // 3. Stationary blue pawn on front-left track cell (gu=1, gv=4)
    drawPawn(cellU(1), cellV(4), 0.2, false);

    // 4. Red pawn hopping dynamically between (gu=3, gv=4) and (gu=4, gv=4)
    const u = t / N;
    let hopT = 0;
    if (u < 0.35) hopT = u / 0.35;
    else if (u < 0.50) hopT = 1.0;
    else if (u < 0.85) hopT = 1.0 - (u - 0.50) / 0.35;
    if (t === 0) hopT = 0.45;
    const hopZ = Math.sin(hopT * Math.PI) * 11.5;
    drawPawn(cellU(3.0 + hopT), cellV(4.0), 0.2 + hopZ, true);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boardgame_iso;
},
function(){
const shogiboard_iso = (() => {
  // 将棋盤　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#20140e", // 1 K outline
    "#74461c", // 2 wood foot/side deep
    "#9c642a", // 3 wood right face
    "#c2863e", // 4 wood front face
    "#e0aa5c", // 5 kaya top base
    "#f4ca80", // 6 kaya light grain
    "#ffe8b2", // 7 sheen band
    "#fffae0", // 8 sheen bright crest
    "#2a2018"  // 9 grid ink / star dots
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 38;
  function proj(u, v, z) {
    return [ox + u * 0.85 - v * 0.85, oy + u * 0.425 + v * 0.425 - z, u + v + z * 0.06];
  }

  // Carved octagonal kuchinashi pod foot
  function drawFoot(fu, fv) {
    for (let z = -23.5; z <= -13.5; z += 0.5) {
      const nz = (z + 18.5) / 5.0;
      const r = 4.2 - nz * nz * 1.1;
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        const col = (nz < -0.7 || nz > 0.7 || c > 0.55) ? 2 : c < -0.25 ? 5 : s > 0.2 ? 4 : 3;
        const [sx, sy, sz] = proj(fu + c * r, fv + s * r, z);
        dot3(sx, sy, sz, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const shinePos = -24 + ((t * 2.1) % 68);
    const B = 18.5, Z0 = -13.5, Z1 = 7.5;

    // 1. Four carved wooden feet underneath thick kaya block
    drawFoot(-B + 4.5, B - 4.5);
    drawFoot(B - 4.5, B - 4.5);
    drawFoot(B - 4.5, -B + 4.5);

    // 2. Thick front-left & right vertical kaya wood slab walls
    for (let u = -B; u <= B; u += 0.44) {
      for (let z = Z0; z <= Z1; z += 0.44) {
        let col = 4;
        if (z > Z1 - 1.2) col = 6;
        else if (z < Z0 + 1.2 || u > B - 1.2) col = 2;
        else if (u > B - 3.5 || z < Z0 + 3.2) col = 3;
        if (Math.sin(u * 0.45 + Math.sin(z * 0.2) * 1.2) > 0.78 && z > Z0 + 2 && z < Z1 - 2) col = 3;
        const [sx, sy, sz] = proj(u, B, z);
        dot3(sx, sy, sz, col);
      }
    }
    for (let v = -B; v <= B; v += 0.44) {
      for (let z = Z0; z <= Z1; z += 0.44) {
        let col = 3;
        if (z > Z1 - 1.2 || z < Z0 + 1.2 || v > B - 1.2) col = 2;
        else if (Math.sin(v * 0.42 + Math.sin(z * 0.22) * 1.1) > 0.75) col = 2;
        const [sx, sy, sz] = proj(B, v, z);
        dot3(sx, sy, sz, col);
      }
    }

    // 3. Kaya wood top playing deck with black grid lines, 4 star points & sliding sheen
    const G = 15.2;
    for (let u = -B; u <= B; u += 0.42) {
      for (let v = -B; v <= B; v += 0.42) {
        let col = 5;
        const grain = Math.sin(u * 0.95 + Math.sin(v * 0.22) * 1.3);
        if (grain > 0.70) col = 6;
        else if (grain < -0.78) col = 4;

        // 5x5 stylized crisp grid lines + 4 hoshi star dots so warm kaya wood shines cleanly
        if (Math.abs(u) <= G + 0.4 && Math.abs(v) <= G + 0.4) {
          const bu = (u + G) / (G * 2) * 5;
          const bv = (v + G) / (G * 2) * 5;
          const nearC = Math.abs(bu - Math.round(bu)) < 0.075;
          const nearR = Math.abs(bv - Math.round(bv)) < 0.075;
          if ((nearC && bv >= 0 && bv <= 5) || (nearR && bu >= 0 && bu <= 5)) col = 9;
          for (const [su, sv] of [[1, 1], [4, 1], [1, 4], [4, 4]]) {
            if (Math.hypot(bu - su, bv - sv) < 0.22) col = 9;
          }
        }
        // Diagonal gentle white sheen crossing top wood deck
        const sd = (u + v * 0.8) - shinePos;
        if (sd > -2.4 && sd < 2.2) col = col === 9 ? 2 : 8;
        else if (sd >= 2.2 && sd < 5.6 && col !== 9) col = 7;

        const [sx, sy, sz] = proj(u, v, Z1);
        dot3(sx, sy, sz + 0.1, col);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shogiboard_iso;
},
function(){
const goboard_iso = (() => {
  // 碁盤と碁石　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#1c140e", // 1 K outline
    "#885628", // 2 wood side deep
    "#ba8242", // 3 wood side mid
    "#e2b26a", // 4 wood top base
    "#f4d08e", // 5 wood grain light
    "#30241a", // 6 grid ink
    "#1c202e", // 7 black stone deep
    "#3e445c", // 8 black stone mid
    "#7e88a6", // 9 black stone glint
    "#b0beda", // 10 white stone shadow
    "#e0e8f6", // 11 white stone mid
    "#ffffff", // 12 pure white stone top
    "#a8783a"  // 13 cast shadow on wood
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.85 - v * 0.85, oy + u * 0.425 + v * 0.425 - z, u + v + z * 0.08];
  }

  function drawStone(su, sv, isWhite, liftZ) {
    // Ground contact or drop shadow on wooden board
    const sr = Math.max(1.8, 3.6 - liftZ * 0.12);
    for (let du = -sr; du <= sr; du += 0.55) {
      for (let dv = -sr; dv <= sr; dv += 0.55) {
        if (Math.hypot(du, dv) <= sr) {
          const [sx, sy, sz] = proj(su + du + 0.6, sv + dv + 0.6, 0.2);
          dot3(sx, sy, sz + 0.1, 13);
        }
      }
    }
    // Glossy double-convex clam Go stone
    const [cx0, cy0, cz0] = proj(su, sv, 1.4 + liftZ);
    const rx = 4.2, ry = 3.0;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let col;
        if (isWhite) {
          col = (dy > 1.1 || dx > 2.1) ? 10 : (dx < -0.5 && dy < -0.5) ? 12 : 11;
          if (d > 0.82 && dy > 0) col = 10;
        } else {
          col = (dx < -1.0 && dy < -0.8) ? 9 : (dx < 0.5 && dy < 0.8) ? 8 : 7;
          if (dx === -2 && dy === -1) col = 12;
        }
        dot3(cx0 + dx, cy0 + dy, cz0 + 2.5 - d * 0.4, col);
      }
    }
  }

  const staticStones = [
    [2, 2, false], [3, 2, true], [4, 2, false],
    [2, 3, true],  [3, 3, false],
    [4, 4, true],  [2, 4, false],
    [3, 4, false], [4, 3, true]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const B = 20.0, G = 16.2;

    // 1. Thick wooden board slab edges
    for (let u = -B; u <= B; u += 0.44) {
      for (let z = -9.5; z <= 0; z += 0.5) {
        const [sx, sy, sz] = proj(u, B, z);
        let col = 3;
        if (z > -1.0) col = 5;
        else if (z < -8.0 || u > B - 1.2) col = 2;
        else if ((Math.round(u + z)) % 7 === 0) col = 2;
        dot3(sx, sy, sz, col);
      }
    }
    for (let v = -B; v <= B; v += 0.44) {
      for (let z = -9.5; z <= 0; z += 0.5) {
        const [sx, sy, sz] = proj(B, v, z);
        dot3(sx, sy, sz, (z < -8.0 || v > B - 1.2) ? 2 : 3);
      }
    }

    // 2. Warm wooden Go board top grid & star points
    for (let u = -B; u <= B; u += 0.42) {
      for (let v = -B; v <= B; v += 0.42) {
        let col = 4;
        if (Math.sin(u * 0.8 + Math.sin(v * 0.25)) > 0.72) col = 5;
        if (Math.abs(u) <= G + 0.4 && Math.abs(v) <= G + 0.4) {
          const bu = (u + G) / (G * 2) * 6;
          const bv = (v + G) / (G * 2) * 6;
          const nearC = Math.abs(bu - Math.round(bu)) < 0.11;
          const nearR = Math.abs(bv - Math.round(bv)) < 0.11;
          if ((nearC && bv >= 0 && bv <= 6) || (nearR && bu >= 0 && bu <= 6)) col = 6;
          for (const [hx, hy] of [[1, 1], [5, 1], [3, 3], [1, 5], [5, 5]]) {
            if (Math.hypot(bu - hx, bv - hy) < 0.24) col = 6;
          }
        }
        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.05, col);
      }
    }

    const posU = (gx) => -G + (gx / 6) * (G * 2);
    const posV = (gy) => -G + (gy / 6) * (G * 2);

    for (const [gx, gy, isW] of staticStones) {
      drawStone(posU(gx), posV(gy), isW, 0);
    }

    // Animated descending white Go stone landing on (5, 2) & fading out cleanly
    const nu = posU(5), nv = posV(2);
    if (t < 14) {
      const u = t / 14;
      drawStone(nu, nv, true, (1 - u * u) * 18);
    } else if (t < 30) {
      drawStone(nu, nv, true, 0);
      if (t < 19) {
        const [tx, ty, tz] = proj(nu, nv, 1.8);
        dot3(tx - 6, ty - 1, tz + 4, 12);
        dot3(tx + 6, ty - 1, tz + 4, 12);
      }
    } else if (t < 35) {
      const step = t - 30;
      const [tx, ty, tz] = proj(nu, nv, 1.5);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (((dx + dy) & 1) === 0 && Math.hypot(dx / 4, dy / 3) <= 1.0 - step * 0.16) {
            dot3(tx + dx, ty + dy, tz + 4, 12);
          }
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goboard_iso;
},
function(){
const playingcards_iso = (() => {
  // トランプの束　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#181220", // 1 K outline
    "#8a162a", // 2 red back deep
    "#d42638", // 3 red back bright
    "#fc7678", // 4 red pattern light
    "#bac6e0", // 5 white border shade
    "#e2eaf6", // 6 white card mid
    "#ffffff", // 7 pure white face
    "#1a1a28", // 8 spade black
    "#444a62"  // 9 spade sheen
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function inSpade(lx, ly) {
    const x = Math.abs(lx);
    if (ly >= -7.5 && ly <= 3.0) {
      const u = (ly + 7.5) / 10.5;
      if (u < 0.68) return x <= Math.sin((u / 0.68) * Math.PI * 0.5) * 6.8 + 0.3;
      return Math.hypot(x - 3.0, ly - 0.5) <= 3.5;
    }
    if (ly > 2.5 && ly <= 8.0) {
      return x <= 1.0 + Math.pow((ly - 2.5) / 5.5, 1.4) * 2.8;
    }
    return false;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const spread = 0.5 + 0.5 * Math.cos(phase);
    const step = 0.21 + spread * 0.11;
    const ox = 39, oy = 56;

    // 4 fanned playing cards tilted in 2:1 iso view (slight depth stacking & white card thickness!)
    function drawCard(idx, ang, isFront) {
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const hw = 12.2, hh = 18.8;
      const zLayer = idx * 3.0;
      for (let lx = -hw - 1.2; lx <= hw + 1.2; lx += 0.42) {
        for (let ly = -hh - 1.2; ly <= hh + 1.2; ly += 0.42) {
          const rx = Math.max(0, Math.abs(lx) - (hw - 2.5));
          const ry = Math.max(0, Math.abs(ly) - (hh - 2.5));
          const rd = Math.hypot(rx, ry);
          if (rd > 3.1) continue;
          const by = ly - 20.0;
          const px = lx * cosA - by * sinA + (idx - 1.5) * 1.4;
          const py = lx * sinA + by * cosA;
          // Angled 3/4 iso projection showing crisp layered depth
          const sx = ox + px * 0.94 + zLayer * 0.50;
          const sy = oy + py * 0.90 + zLayer * 0.26;
          const sz = zLayer * 2.0 + (rd > 2.2 ? -0.1 : 0.3);
          if (rd > 2.2) {
            dot3(sx, sy, sz, 1);
            continue;
          }
          // Thin visible white card edge
          if (lx > hw - 0.8 || ly > hh - 0.8) {
            dot3(sx + 1, sy + 1, sz - 0.2, 5);
          }
          let col = 7;
          if (!isFront) {
            if (Math.abs(lx) > hw - 2.6 || Math.abs(ly) > hh - 2.6) {
              col = (lx > hw - 3.8 || ly > hh - 3.8) ? 5 : 7;
            } else {
              const p1 = Math.abs(((lx + ly + 60) % 5) - 2.5);
              const p2 = Math.abs(((lx - ly + 60) % 5) - 2.5);
              if (p1 < 0.7 || p2 < 0.7) col = 7;
              else if (p1 < 1.3 && p2 < 1.3) col = 4;
              else col = (lx > 5 || ly > 8) ? 2 : 3;
            }
          } else {
            col = (lx > hw - 2.5 || ly > hh - 2.5) ? 6 : 7;
            if (Math.abs(lx) > hw - 1.2 || Math.abs(ly) > hh - 1.2) col = 5;
            if (inSpade(lx, ly)) col = (lx < -1 && ly < -1) ? 9 : 8;
            if (inSpade((lx + 9.0) * 2.4, (ly + 14.2) * 2.4)) col = 8;
            if (inSpade((lx - 9.0) * 2.4, (14.2 - ly) * 2.4)) col = 8;
          }
          dot3(sx, sy, sz, col);
        }
      }
    }

    for (let i = 0; i < 4; i++) {
      drawCard(i, (i - 1.7) * step, i === 3);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return playingcards_iso;
},
function(){
const roulettewheel_iso = (() => {
  // カジノルーレット　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#181014", // 1 K outline
    "#442216", // 2 mahogany deep
    "#763e22", // 3 mahogany mid
    "#a86034", // 4 mahogany bright
    "#202230", // 5 black pocket
    "#bc202e", // 6 red pocket
    "#ee4448", // 7 red bright
    "#1a8648", // 8 green pocket
    "#885616", // 9 gold deep
    "#d69a22", // 10 gold mid
    "#fcd44a", // 11 gold bright
    "#fff4b2", // 12 gold glint
    "#d6e0f2", // 13 ivory shade
    "#ffffff"  // 14 pure white ball
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const wheelAng = (t / N) * Math.PI * 2;
    const ballAng = -(t / N) * Math.PI * 2 * 2.0;
    const glintAng = (t / N) * Math.PI * 2;
    const cx = 41, oy = 42, aspect = 0.50;
    const R = 32.0;

    // 1. Thick mahogany cylindrical outer bowl wall (z: -12..0)
    for (let z = -11.5; z <= 0; z += 0.65) {
      for (let j = 0; j < 180; j++) {
        const a = (j / 180) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        if (s < -0.15) continue;
        const col = (z < -9.5 || c > 0.55) ? 2 : c < -0.35 ? 4 : 3;
        dot3(cx + c * R, oy + s * R * aspect - z, s * R, col);
      }
    }

    // 2. Concave isometric roulette bowl surface, pockets, cone & golden turret!
    for (let rx = -R; rx <= R; rx += 0.42) {
      for (let ry = -R; ry <= R; ry += 0.42) {
        const r = Math.hypot(rx, ry);
        if (r > R) continue;
        let ang = Math.atan2(ry, rx);
        if (ang < 0) ang += Math.PI * 2;
        const rotAng = ((ang - wheelAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const sect = Math.floor(rotAng / (Math.PI / 8));
        const sectFrac = (rotAng % (Math.PI / 8)) / (Math.PI / 8);

        let z = 0, col = 3;
        if (r >= 25.8) {
          z = 0.5;
          col = (rx + ry < -9) ? 4 : (rx + ry > 11) ? 2 : 3;
          if (r > 30.6) col = 2;
          if (r < 27.0) col = (rx + ry < 0) ? 11 : 9;
        } else if (r >= 21.2) {
          z = -2.2 + ((r - 21.2) / 4.6) * 2.0;
          col = (rx + ry < 0) ? 2 : 3;
          if (Math.abs(r - 23.6) < 0.7 && rx + ry > 0) col = 4;
        } else if (r >= 13.5) {
          z = -3.4;
          if (sectFrac < 0.11 || sectFrac > 0.89) col = 10;
          else if (sect === 0) col = 8;
          else col = (sect % 2 === 1) ? (r > 18.2 ? 7 : 6) : 5;
          if (r > 20.2 || r < 14.5) col = (rx + ry < 0) ? 11 : 9;
        } else if (r >= 6.8) {
          z = -3.2 + (1 - (r - 6.8) / 6.7) * 5.2;
          col = (rx + ry < 0) ? 4 : (rx + ry > 6) ? 2 : 3;
          if (sectFrac < 0.12) col = 2;
        } else {
          z = 2.4 + (1 - r / 6.8) * 3.8;
          col = (rx + ry < 0) ? 11 : 9;
          if (r < 3.0) col = (rx < 0 && ry < 0) ? 12 : 10;
        }
        dot3(cx + rx, oy + ry * aspect - z, ry + 1.0, col);
      }
    }

    // 3. Raised golden 4-arm cross turret & finial knobs spinning on center axle!
    for (let k = 0; k < 4; k++) {
      const ka = wheelAng + k * (Math.PI * 0.5) + Math.PI / 8;
      const ca = Math.cos(ka), sa = Math.sin(ka);
      const onLight = Math.cos(ka - glintAng) > 0.45;
      for (let d = 1.5; d <= 12.2; d += 0.48) {
        for (let w = -0.8; w <= 0.8; w += 0.55) {
          const rx = ca * d - sa * w, ry = sa * d + ca * w;
          dot3(cx + rx, oy + ry * aspect - 6.0, ry + 10.0, onLight ? 12 : 11);
          dot3(cx + rx, oy + ry * aspect - 4.8, ry + 9.5, 9);
        }
      }
      // Finial knob sphere
      const kx = cx + ca * 12.2, ky = oy + sa * 12.2 * aspect - 6.6;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.2) {
            dot3(kx + dx, ky + dy, sa * 12.2 + 12.0, (dx < 0 && dy < 0) ? 12 : 10);
          }
        }
      }
    }
    // Center turret glistening cap
    dot3(cx + Math.cos(glintAng) * 1.4, oy + Math.sin(glintAng) * 0.7 - 6.6, 16, 14);

    // 4. Glossy ivory white roulette ball racing swiftly along outer track in opposite direction!
    const br = 23.6;
    const bx = cx + Math.cos(ballAng) * br;
    const by = oy + Math.sin(ballAng) * br * aspect - 1.2;
    const bz = Math.sin(ballAng) * br + 15.0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.3) dot3(bx + dx, by + dy, bz, (d < 1.1 && dx <= 0 && dy <= 0) ? 14 : (dx > 0 || dy > 0) ? 13 : 14);
      }
    }
    dot3(cx + Math.cos(ballAng + 0.16) * br, oy + Math.sin(ballAng + 0.16) * br * aspect - 1.2, bz - 1, 13);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roulettewheel_iso;
},
function(){
const pinballtable_iso = (() => {
  // ピンボール台　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#121024", // 1 K outline
    "#162a62", // 2 playfield deep
    "#204a9e", // 3 playfield mid
    "#3a7eda", // 4 lane light
    "#7684a4", // 5 rail/cabinet deep
    "#b6c6e0", // 6 rail bright
    "#e8f0ff", // 7 glint / ball
    "#90182a", // 8 red bumper/flipper deep
    "#e42e3e", // 9 red vivid
    "#ff8480", // 10 red flash
    "#e29e1a", // 11 yellow deep
    "#ffe048", // 12 yellow flash
    "#38cef6", // 13 cyan bumper
    "#ffffff"  // 14 pure white spark
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 41, oy = 42;
  // Slanted 2:1 iso arcade cabinet: back (-v) sits higher than front (+v)!
  function proj(u, v, z) {
    const slope = (v + 24) / 48 * -7.0;
    return [ox + u * 0.86 - v * 0.62, oy + u * 0.28 + v * 0.42 - (z + slope), u + v * 1.4 + z * 0.08];
  }

  const bumpers = [
    { u: -8.5, v: -11.5, col: 9, hi: 10, rim: 8 },
    { u: 8.5, v: -11.5, col: 12, hi: 14, rim: 11 },
    { u: 0, v: 0, col: 13, hi: 14, rim: 4 }
  ];

  function seg3(u0, v0, u1, v1, z, r, col) {
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const [sx, sy, sz] = proj(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, z);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r) dot3(sx + dx, sy + dy, sz + 0.8, col(dy));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    let bu, bv, hitIdx = -1, flipL = 0, flipR = 0;
    if (t < 12) {
      const k = t / 12;
      bu = -7 + (-8.5 + 7) * k - Math.sin(k * Math.PI) * 5;
      bv = 15 + (-6 - 15) * k;
      if (t < 4) flipL = 1;
      if (t >= 10) hitIdx = 0;
    } else if (t < 24) {
      const k = (t - 12) / 12;
      bu = -8.5 + (8.5 + 8.5) * k;
      bv = -6 - Math.sin(k * Math.PI) * 7;
      if (t < 16) hitIdx = 0;
      if (t >= 22) hitIdx = 1;
    } else if (t < 36) {
      const k = (t - 24) / 12;
      bu = 8.5 + (0 - 8.5) * k + Math.sin(k * Math.PI) * 4.5;
      bv = -6 + (5 + 6) * k;
      if (t < 28) hitIdx = 1;
      if (t >= 33) hitIdx = 2;
    } else {
      const k = (t - 36) / 12;
      bu = 0 + (7 - 0) * k - Math.sin(k * Math.PI) * 3.5;
      bv = 5 + (15 - 5) * k;
      if (t >= 43) flipR = 1;
      if (t < 40) hitIdx = 2;
    }

    const U = 18.5, V = 24.0;
    // 1. Dark cabinet sturdy side skirts & short legs
    for (let u = -U; u <= U; u += 0.45) {
      for (let z = -9.0; z <= 0; z += 0.55) {
        const [sx, sy, sz] = proj(u, V, z);
        dot3(sx, sy, sz, z < -6.5 ? 2 : 5);
      }
    }
    for (let v = -V; v <= V; v += 0.45) {
      for (let z = -9.0; z <= 0; z += 0.55) {
        const [sx, sy, sz] = proj(U, v, z);
        dot3(sx, sy, sz, z < -6.5 ? 2 : 5);
      }
    }
    // 2. Blue glossy playfield deck + silver raised side bumper rails
    for (let u = -U; u <= U; u += 0.42) {
      for (let v = -V; v <= V; v += 0.42) {
        const onRail = (Math.abs(u) > U - 2.4 || v < -V + 2.4 || v > V - 3.6);
        let z = onRail ? 2.4 : 0;
        let col = 3;
        if (onRail) col = (u < -U + 2.4 || v < -V + 2.4) ? 6 : 5;
        else {
          col = (Math.abs(u) < 2.8 && v > -15 && v < 12) ? 4 : (v < -14 ? 2 : 3);
          if ((Math.abs(v - 7) < 0.8 || Math.abs(v - 11) < 0.8) && Math.abs(Math.abs(u) - (v - 4)) < 1.0) col = 4;
        }
        const [sx, sy, sz] = proj(u, v, z);
        dot3(sx, sy, sz + (onRail ? 0.4 : 0.05), col);
      }
    }

    // Slingshot silver deflectors guiding ball to flippers
    seg3(-14, 7, -10.5, 14.5, 1.8, 1.3, () => 6);
    seg3(14, 7, 10.5, 14.5, 1.8, 1.3, () => 6);

    // 3. Three chunky 3D glowing pop bumpers
    for (let i = 0; i < bumpers.length; i++) {
      const b = bumpers[i];
      const hit = (hitIdx === i);
      const r = hit ? 5.2 : 4.5;
      for (let z = 0; z <= 3.6; z += 0.8) {
        for (let du = -r; du <= r; du += 0.46) {
          for (let dv = -r; dv <= r; dv += 0.46) {
            const d = Math.hypot(du, dv);
            if (d > r) continue;
            if (z < 2.8 && d < r - 1.2) continue;
            let col = hit ? b.hi : b.col;
            if (z < 2.8) col = b.rim;
            else if (d > r - 1.1) col = hit ? 14 : b.rim;
            else if (d < 1.8) col = 14;
            const [sx, sy, sz] = proj(b.u + du, b.v + dv, z);
            dot3(sx, sy, sz + 0.5, col);
          }
        }
      }
      if (hit) {
        const [kx, ky, kz] = proj(b.u, b.v, 4.5);
        dot3(kx - 5, ky - 2, kz + 5, 14);
        dot3(kx + 5, ky - 2, kz + 5, 14);
        dot3(kx, ky - 5, kz + 5, 12);
      }
    }

    // 4. Pair of bright red snapping mechanical flippers
    seg3(-11.5, 15.5, -2.5, flipL ? 11.5 : 19.0, 2.0, 2.0, (dy) => dy < -0.5 ? 10 : dy > 0.8 ? 8 : 9);
    seg3(11.5, 15.5, 2.5, flipR ? 11.5 : 19.0, 2.0, 2.0, (dy) => dy < -0.5 ? 10 : dy > 0.8 ? 8 : 9);

    // 5. Gleaming steel pinball ricocheting on playfield
    const [bx, by, bz] = proj(bu, bv, 2.4);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) {
          dot3(bx + dx, by + dy, bz + 3.0, (dx < 0 && dy < 0) ? 14 : (dx > 0 || dy > 0) ? 5 : 7);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pinballtable_iso;
},
function(){
const reversiboard_iso = (() => {
  // リバーシ盤　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#121620", // 1 K outline
    "#202230", // 2 frame dark
    "#3e4256", // 3 frame mid bevel
    "#126238", // 4 felt deep
    "#1c904e", // 5 felt mid
    "#34b666", // 6 felt bright
    "#1a1e2c", // 7 black disc
    "#424862", // 8 black disc glint
    "#b0beda", // 9 white disc shade
    "#e2eaf8", // 10 white disc mid
    "#ffffff", // 11 pure white disc top
    "#0e4a2a"  // 12 grid line / shadow
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 45;
  function proj(u, v, z) {
    return [ox + u * 0.77 - v * 0.77, oy + u * 0.385 + v * 0.385 - z, u + v + z * 0.08];
  }

  function drawDisc(du, dv, isWhiteBase, liftZ, flipAng) {
    if (liftZ > 0.5) {
      for (let x = -4.2; x <= 4.2; x += 0.6) {
        for (let y = -4.2; y <= 4.2; y += 0.6) {
          if (Math.hypot(x, y) <= 4.2) {
            const [sx, sy, sz] = proj(du + x, dv + y, 0.2);
            dot3(sx, sy, sz + 0.1, 12);
          }
        }
      }
    }
    const cosF = Math.cos(flipAng), sinF = Math.sin(flipAng);
    const showingWhite = isWhiteBase ? (cosF >= 0) : (cosF < 0);
    const r = 4.6;
    // Flipping disc rotated in 3D space around its u-axis!
    for (let x = -r; x <= r; x += 0.42) {
      for (let y = -r; y <= r; y += 0.42) {
        const d = Math.hypot(x, y);
        if (d > r) continue;
        for (let th = -1.2; th <= 1.2; th += 0.8) {
          const ly = y * cosF - th * sinF;
          const lz = y * sinF + th * cosF;
          const [sx, sy, sz] = proj(du + x, dv + ly, liftZ + 1.4 + lz);
          let col;
          if (Math.abs(th) < 0.6) col = showingWhite ? 7 : 9;
          else {
            const topSide = th > 0 ? showingWhite : !showingWhite;
            if (topSide) col = (x > 1.8 || y > 1.4) ? 9 : (x < -1.0 && y < -0.5) ? 11 : 10;
            else col = (x < -1.4 && y < -0.5) ? 8 : 7;
          }
          dot3(sx, sy, sz + 0.6, col);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const B = 20.5, G = 17.8;

    // 1. Dark beveled outer Reversi cabinet walls
    for (let u = -B; u <= B; u += 0.45) {
      for (let z = -7.0; z <= 0.5; z += 0.6) {
        const [sx, sy, sz] = proj(u, B, z);
        dot3(sx, sy, sz, z < -4.5 ? 2 : 3);
      }
    }
    for (let v = -B; v <= B; v += 0.45) {
      for (let z = -7.0; z <= 0.5; z += 0.6) {
        const [sx, sy, sz] = proj(B, v, z);
        dot3(sx, sy, sz, 2);
      }
    }

    // 2. Green 4x4 felt board top face
    for (let u = -B; u <= B; u += 0.42) {
      for (let v = -B; v <= B; v += 0.42) {
        let col;
        if (Math.abs(u) > G || Math.abs(v) > G) {
          col = (u + v > 0) ? 2 : 3;
        } else {
          const nu = (u + G) / (G * 2) * 4;
          const nv = (v + G) / (G * 2) * 4;
          const cIdx = Math.min(3, Math.floor(nu));
          const rIdx = Math.min(3, Math.floor(nv));
          const fu = nu - cIdx, fv = nv - rIdx;
          if (fu < 0.08 || fu > 0.92 || fv < 0.08 || fv > 0.92) col = 12;
          else col = ((cIdx + rIdx) & 1) ? 5 : 6;
        }
        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.05, col);
      }
    }

    const cPos = (i) => -G + (i + 0.5) * (G * 2 / 4);
    drawDisc(cPos(1), cPos(1), true, 0, 0);
    drawDisc(cPos(1), cPos(2), false, 0, 0);
    drawDisc(cPos(2), cPos(2), true, 0, 0);

    // Animated flipping top-right black disc (2, 1)!
    let flipAng = 0, lift = 0;
    if (t >= 4 && t < 18) {
      const k = (t - 4) / 14;
      flipAng = k * Math.PI;
      lift = Math.sin(k * Math.PI) * 14.0;
    } else if (t >= 18 && t < 28) flipAng = Math.PI;
    else if (t >= 28 && t < 42) {
      const k = (t - 28) / 14;
      flipAng = Math.PI + k * Math.PI;
      lift = Math.sin(k * Math.PI) * 14.0;
    }
    if (t === 0) { flipAng = 1.05; lift = 10.5; }
    drawDisc(cPos(2), cPos(1), false, lift, flipAng);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return reversiboard_iso;
},
function(){
const hanafuda_iso = (() => {
  // 花札　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#10101a", // 1 K outline
    "#201e2a", // 2 black card frame / hill
    "#3c3a4c", // 3 black edge sheen
    "#a41420", // 4 vermilion deep
    "#e0262e", // 5 vermilion sky
    "#fa584a", // 6 red moon glow
    "#fff6e8", // 7 crisp white full moon / grass
    "#d6d2cc", // 8 grass shade
    "#ba1622", // 9 rear card red accent
    "#ffffff"  // 10 pure white hi
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Precompute delicate white pampas grass arc points in local card coords
  const grassPts = [];
  const arcs = [
    { x0: 15, y0: 41, x1: 7,  y1: 23, cX: 9,  cY: 32 },
    { x0: 16, y0: 41, x1: 12, y1: 21, cX: 13, cY: 31 },
    { x0: 16, y0: 41, x1: 20, y1: 22, cX: 18, cY: 31 },
    { x0: 17, y0: 41, x1: 25, y1: 25, cX: 22, cY: 33 }
  ];
  for (const a of arcs) {
    for (let s = 0; s <= 18; s++) {
      const k = s / 18, ik = 1 - k;
      grassPts.push([
        ik * ik * a.x0 + 2 * ik * k * a.cX + k * k * a.x1,
        ik * ik * a.y0 + 2 * ik * k * a.cY + k * k * a.y1,
        k > 0.72 ? 1.15 : 0.70,
        k > 0.72
      ]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const slide = 0.5 + 0.5 * Math.cos(phase);
    const ox = 41, oy = 42;

    // Angled 3/4 iso stacked card slabs (showing crisp thick black hanafuda edges!)
    function proj(u, v, z) {
      return [ox + u * 0.90 + z * 0.55 - v * 0.25, oy + v * 0.88 + z * 0.22 + u * 0.14, z * 4.0 + u * 0.08 + v * 0.06];
    }

    function drawCard(cu, cv, cz, isFront, brightMoon) {
      const W = 31, H = 44;
      // Card thick black edge slab
      for (let bx = 0; bx <= W; bx += 0.55) {
        for (let th = -2.6; th <= 0; th += 0.9) {
          const [sx, sy, sz] = proj(cu + bx - W * 0.5, cv + H * 0.5, cz + th);
          dot3(sx, sy, sz - 0.2, 2);
        }
      }
      for (let by = 0; by <= H; by += 0.55) {
        for (let th = -2.6; th <= 0; th += 0.9) {
          const [sx, sy, sz] = proj(cu + W * 0.5, cv + by - H * 0.5, cz + th);
          dot3(sx, sy, sz - 0.2, 3);
        }
      }
      // Card front art face
      for (let by = 0; by <= H; by += 0.45) {
        for (let bx = 0; bx <= W; bx += 0.45) {
          let col = 2;
          if (bx < 0.8 || by < 0.8) col = 3;
          else if (bx >= 3 && bx <= W - 3 && by >= 3 && by <= H - 3) {
            if (!isFront) {
              col = by < 22 ? 9 : 2;
              if (by >= 16 && by <= 24 && Math.hypot(bx - 16, by - 21) < 6) col = 4;
            } else {
              col = by < 20 ? 5 : 4;
              const md = Math.hypot(bx - 14.5, by - 14.5);
              if (md <= 8.2) {
                col = brightMoon ? (md < 5.0 ? 10 : 7) : (md < 4.5 ? 7 : 8);
              }
              const dxH = (bx - 16) / 14.5;
              const hillY = 25.0 + dxH * dxH * 9.5;
              if (by >= hillY) col = by < hillY + 1.3 ? 3 : 2;
            }
          }
          const [sx, sy, sz] = proj(cu + bx - W * 0.5, cv + by - H * 0.5, cz);
          dot3(sx, sy, sz + 0.1, col);
        }
      }
      if (isFront) {
        for (const [gx, gy, gr, tip] of grassPts) {
          const [sx, sy, sz] = proj(cu + gx - W * 0.5, cv + gy - H * 0.5, cz);
          const col = tip ? (brightMoon ? 10 : 7) : 8;
          dot3(sx, sy, sz + 0.5, col);
          if (gr > 1.0) { dot3(sx + 1, sy, sz + 0.5, col); }
        }
      }
    }

    // Rear card + front sliding August Susuki (満月に芒) card!
    drawCard(-11.0, -3.5, -2.6, false, false);
    drawCard(3.5 + slide * 9.0, 2.5 + slide * 1.6, 2.8, true, slide > 0.45);

    if (slide > 0.72) {
      const [kx, ky, kz] = proj(3.5 + slide * 9.0 + 7.0, 2.5 + slide * 1.6 - 14.0, 3.0);
      dot3(kx, ky, kz + 3, 10);
      dot3(kx - 1, ky, kz + 3, 7); dot3(kx + 1, ky, kz + 3, 7);
      dot3(kx, ky - 1, kz + 3, 7); dot3(kx, ky + 1, kz + 3, 7);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hanafuda_iso;
},
function(){
const karutacards_iso = (() => {
  // かるた札　12fps・48コマ（アイソメトリック）
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#161822", // 1 K outline
    "#165634", // 2 green deep
    "#2a8a4e", // 3 green mid
    "#52b870", // 4 green bright
    "#bac6da", // 5 washi shadow
    "#e4e8f2", // 6 washi shade
    "#fcf8ee", // 7 warm white washi
    "#ffffff", // 8 pure white hi
    "#a4b2c6", // 9 edge thickness / shadow
    "#207242"  // 10 green back weave
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 40, oy = 46;
  function proj(u, v, z) {
    return [ox + u * 0.85 - v * 0.85, oy + u * 0.425 + v * 0.425 - z, u + v + z * 0.14];
  }

  function drawCard(cu, cv, cz, yaw, flipAng, isLeap) {
    const hw = 9.5, hh = 14.0;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cf = Math.cos(flipAng), sf = Math.sin(flipAng);
    const showBack = cf < 0;

    for (let u = -hw; u <= hw; u += 0.42) {
      for (let v = -hh; v <= hh; v += 0.42) {
        // Flip rotation around card's long v-axis!
        const fu = u * cf;
        const fz = u * sf;
        const ru = fu * cy - v * sy;
        const rv = fu * sy + v * cy;
        const edge = Math.abs(u) > hw - 0.8 || Math.abs(v) > hh - 0.8;
        let col;
        if (edge && !isLeap) {
          const [bx, by, bz] = proj(cu + ru, cv + rv, cz + fz - 1.2);
          dot3(bx, by, bz - 0.1, 9);
        }
        if (edge) col = 1;
        else if (showBack) {
          col = ((Math.round(u + v) & 3) === 0) ? 4 : 10;
          if (Math.abs(u) > hw - 2.0 || Math.abs(v) > hh - 2.0) col = 2;
        } else {
          if (Math.abs(u) > hw - 2.5 || Math.abs(v) > hh - 2.5) {
            col = (u < -hw + 2.8 || v < -hh + 2.8) ? 4 : (u > hw - 2.8 || v > hh - 2.8) ? 2 : 3;
          } else {
            col = 7;
            if (u > hw - 3.6 || v > hh - 3.6) col = 6;
            if (((Math.round(u * 2) + Math.round(v * 3)) % 13) === 0) col = 6;
          }
        }
        const [sx, sy0, sz] = proj(cu + ru, cv + rv, cz + fz);
        dot3(sx, sy0, sz + 0.3 + (isLeap ? 8.0 : 0.0), col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // 2 resting green-bordered karuta cards diagonally across iso floor plane
    drawCard(-15, -2, 0.2, -0.25, 0, false);
    drawCard(1, -2, 0.6, -0.15, 0, false);

    // Front card energetically slapping upward-right flipping over to green back!
    const u = t / N;
    let leap = 0, flipAng = 0, extra = 0;
    if (u < 0.36) {
      const k = u / 0.36;
      leap = Math.sin(k * Math.PI * 0.5);
      flipAng = k * Math.PI;
      extra = k * 0.42;
    } else if (u < 0.56) {
      leap = 1.0; flipAng = Math.PI; extra = 0.42;
    } else {
      const k = (u - 0.56) / 0.44;
      leap = 1.0 - k;
      flipAng = (1 - k) * Math.PI;
      extra = (1 - k) * 0.42;
    }
    if (t === 0) { leap = 0.85; flipAng = 2.52; extra = 0.36; }

    // Dithered ground shadow left behind under leaping card
    if (leap > 0.15) {
      for (let du = -5; du <= 5; du += 0.8) {
        for (let dv = -4; dv <= 4; dv += 0.8) {
          if (Math.hypot(du / 5, dv / 4) < 0.9 && ((Math.round(du + dv)) & 1) === 0) {
            const [sx, sy, sz] = proj(13 + du, 4 + dv, 0.1);
            dot3(sx, sy, sz, 9);
          }
        }
      }
    }
    drawCard(13 + leap * 5.0, 4 - leap * 6.0, 1.0 + leap * 20.0, -0.10 + extra, flipAng, true);

    if (leap > 0.25 && leap < 0.95) {
      const [kx, ky, kz] = proj(9, 6, 8 + leap * 10);
      dot3(kx - 2, ky + 6, kz + 6, 8);
      dot3(kx - 5, ky + 8, kz + 6, 6);
      dot3(kx + 2, ky + 9, kz + 6, 8);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return karutacards_iso;
},
function(){
const airhockey_iso = (() => {
  // エアホッケー台　12fps・48コマ（アイソメトリック）　★記念の #3000★
  const size = 84;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = [
    "#000000",
    "#16162a", // 1 K outline
    "#8a98b8", // 2 table side deep
    "#bac8e2", // 3 table skirt shade
    "#e4ecf8", // 4 white playfield cool
    "#ffffff", // 5 pure white surface
    "#164498", // 6 blue rail deep
    "#2a86e4", // 7 blue rail / center line vivid
    "#7accff", // 8 blue rail hi / puck top
    "#92162a", // 9 red mallet deep
    "#e22a3a", // 10 red mallet vivid
    "#ff8686", // 11 red mallet hi
    "#222638", // 12 dark goal slot / legs
    "#444c66", // 13 leg hi
    "#b8d0ec", // 14 air vent pinholes
    "#ffec72"  // 15 impact spark glint
  ];
  const pal32 = new Uint32Array(palette.length);
  for (let i = 1; i < palette.length; i++) {
    const n = parseInt(palette[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const len = size * size;
  const ink = new Uint8Array(len);
  const zbuf = new Float32Array(len);

  function dot3(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  const ox = 42, oy = 42;
  // Sleek elongated 2:1 iso arcade air-hockey table!
  function proj(u, v, z) {
    return [ox + u * 0.85 - v * 0.85, oy + u * 0.425 + v * 0.425 - z, u + v + z * 0.08];
  }

  function puckPosAt(u) {
    if (u < 0.25) {
      const k = u / 0.25;
      return [-0.68 + k * 0.72, 0.05 - k * 0.85, k < 0.25 ? "L" : k > 0.75 ? "W" : ""];
    } else if (u < 0.50) {
      const k = (u - 0.25) / 0.25;
      return [0.04 + k * 0.64, -0.80 + k * 0.78, k < 0.25 ? "W" : k > 0.75 ? "R" : ""];
    } else if (u < 0.75) {
      const k = (u - 0.50) / 0.25;
      return [0.68 - k * 0.72, -0.02 + k * 0.82, k < 0.25 ? "R" : k > 0.75 ? "W" : ""];
    } else {
      const k = (u - 0.75) / 0.25;
      return [-0.04 - k * 0.64, 0.80 - k * 0.75, k < 0.25 ? "W" : k > 0.75 ? "L" : ""];
    }
  }

  function drawMallet(mu, mv) {
    // Wide round red striker base disc + raised vertical red handle knob
    for (let z = 0; z <= 2.4; z += 0.6) {
      for (let du = -4.2; du <= 4.2; du += 0.45) {
        for (let dv = -4.2; dv <= 4.2; dv += 0.45) {
          const d = Math.hypot(du, dv);
          if (d > 4.2) continue;
          if (z < 1.8 && d < 3.0) continue;
          const [sx, sy, sz] = proj(mu + du, mv + dv, z);
          let col = 10;
          if (z < 1.6) col = (du > 1 || dv > 1) ? 9 : 10;
          else if (du < -1 && dv < -1) col = 11;
          else if (d > 3.1 && (du > 0 || dv > 0)) col = 9;
          dot3(sx, sy, sz + 0.5, col);
        }
      }
    }
    for (let z = 2.4; z <= 7.0; z += 0.55) {
      const r = z > 6.0 ? 1.5 : 1.9;
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const [sx, sy, sz] = proj(mu + Math.cos(a) * r, mv + Math.sin(a) * r, z);
        dot3(sx, sy, sz + 0.8, (Math.cos(a) < -0.2 && z > 4.2) ? 11 : Math.cos(a) > 0.4 ? 9 : 10);
      }
    }
    const [tx, ty, tz] = proj(mu, mv, 7.2);
    dot3(tx - 1, ty - 1, tz + 1.2, 5);
  }

  function drawPuck(pu, pv) {
    for (let z = 0; z <= 2.2; z += 0.65) {
      for (let du = -3.0; du <= 3.0; du += 0.45) {
        for (let dv = -3.0; dv <= 3.0; dv += 0.45) {
          const d = Math.hypot(du, dv);
          if (d > 3.0) continue;
          if (z < 1.5 && d < 1.9) continue;
          const [sx, sy, sz] = proj(pu + du, pv + dv, z);
          let col = z < 1.5 ? 6 : (d < 1.6 ? 8 : 7);
          if (z >= 1.5 && du < -0.6 && dv < -0.6) col = 5;
          dot3(sx, sy, sz + 0.45, col);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const U = 25.0, V = 14.5;

    // 1. Four sturdy dark legs underneath table cabinet corners
    for (const [lu, lv] of [[-U + 4, V - 3], [U - 4, V - 3], [U - 4, -V + 3]]) {
      for (let du = -2.2; du <= 2.2; du += 0.65) {
        for (let dv = -2.2; dv <= 2.2; dv += 0.65) {
          for (let z = -15.5; z <= -6.0; z += 0.75) {
            const [sx, sy, sz] = proj(lu + du, lv + dv, z);
            dot3(sx, sy, sz, (du < -0.8 || dv > 1.2) ? 13 : 12);
          }
        }
      }
    }

    // 2. White table side skirt with blue bumper rail lip
    for (let u = -U; u <= U; u += 0.44) {
      for (let z = -6.5; z <= 3.2; z += 0.52) {
        const [sx, sy, sz] = proj(u, V, z);
        let col = 3;
        if (z > 1.2) col = z > 2.2 ? 7 : 6;
        else if (z < -4.2) col = 2;
        else if (u < -U + 2.5 || u > U - 2.5) col = 2;
        dot3(sx, sy, sz, col);
      }
    }
    for (let v = -V; v <= V; v += 0.44) {
      for (let z = -6.5; z <= 3.2; z += 0.52) {
        const [sx, sy, sz] = proj(U, v, z);
        let col = 2;
        if (z > 1.2) col = 6;
        else if (Math.abs(v) < 4.5 && z > -1.0) col = 12; // dark recessed goal slot!
        dot3(sx, sy, sz, col);
      }
    }

    // 3. White air-cushion playfield rink & vibrant blue perimeter rails + goal slots!
    const iU = U - 2.4, iV = V - 2.4;
    for (let u = -U; u <= U; u += 0.40) {
      for (let v = -V; v <= V; v += 0.40) {
        const onRail = (Math.abs(u) > iU || Math.abs(v) > iV);
        if (onRail) {
          let col = 7;
          if (u < -iU || v < -iV) col = 8;
          else if (u > iU || v > iV) col = 6;
          if (Math.abs(v) < 4.4 && Math.abs(u) > iU) col = 12;
          const [sx, sy, sz] = proj(u, v, 3.2);
          dot3(sx, sy, sz + 0.15, col);
          continue;
        }
        let col = 5;
        if (Math.abs(u) > iU - 0.8 || Math.abs(v) > iV - 0.8) col = 4;
        // Center blue dividing line + faceoff circle
        if (Math.abs(u) < 0.75) col = 7;
        const dc = Math.hypot(u, v);
        if (Math.abs(dc - 4.2) < 0.65) col = 7;
        // Red goal crease arcs on both ends
        const dl = Math.hypot(u + iU, v);
        const dr = Math.hypot(u - iU, v);
        if (Math.abs(dl - 4.8) < 0.65 || Math.abs(dr - 4.8) < 0.65) col = 10;
        // Subtle tiny air-cushion pinhole dots
        if (col === 5 && ((Math.round(u + 40) & 3) === 0) && ((Math.round(v + 40) & 3) === 0)) col = 14;
        const [sx, sy, sz] = proj(u, v, 0);
        dot3(sx, sy, sz + 0.05, col);
      }
    }

    // 4. Sliding red mallets & fast ricocheting blue puck + impact spark trail!
    const uPhase = t / N;
    const [pNu, pNv, hit] = puckPosAt(uPhase);
    const [trNu, trNv] = puckPosAt(((t - 1) + N) % N / N);
    const [trx, tryy, trz] = proj(trNu * (iU - 3.0), trNv * (iV - 2.6), 0.6);
    dot3(trx, tryy, trz + 0.3, 8);
    dot3(trx + 1, tryy, trz + 0.3, 8);

    const lMNu = -0.76 + (hit === "L" ? 0.08 : 0);
    const lMNv = Math.max(-0.45, Math.min(0.45, pNv * 0.6));
    const rMNu = 0.76 - (hit === "R" ? 0.08 : 0);
    const rMNv = Math.max(-0.45, Math.min(0.45, -pNv * 0.45));

    drawMallet(lMNu * (iU - 1.2), lMNv * (iV - 2.2));
    drawMallet(rMNu * (iU - 1.2), rMNv * (iV - 2.2));
    drawPuck(pNu * (iU - 3.0), pNv * (iV - 2.6));

    if (hit) {
      const [kx, ky, kz] = proj(pNu * (iU - 3.0), pNv * (iV - 2.6), 3.0);
      dot3(kx - 4, ky - 2, kz + 5, 15);
      dot3(kx + 4, ky - 2, kz + 5, 15);
      dot3(kx, ky - 4, kz + 5, 5);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return airhockey_iso;
}
]);
