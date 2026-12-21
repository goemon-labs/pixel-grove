window.pixelBatch("2651-hi",[
function(){
const lava_floor_hi = (() => {
  // 溶岩の床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_ROCK = makeRamp(["#221018", "#351a20", "#4b2526", "#64322d", "#804032", "#a25034", "#c66434"], 14);
  const R_SIDE = makeRamp(["#1a0b12", "#2b141a", "#3f1e24", "#55282c", "#6c3432"], 10);
  const R_LAVA = makeRamp(["#7a1812", "#b83014", "#e65a1a", "#fa8c22", "#ffc038", "#ffe46c", "#fff6ba"], 16);
  const OUT_D = hex("#1b0a10"), OUT_M = hex("#301319"), OUT_L = hex("#522424");
  const LAVA_D = R_LAVA[2], LAVA_M = R_LAVA[7], LAVA_H = R_LAVA[11], LAVA_W = R_LAVA[15];

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  const cx = 81.5, cy = 69;

  const seeds = [
    [34, 41], [66, 36], [100, 39], [129, 46],
    [32, 70], [60, 62], [101, 68], [130, 75],
    [41, 98], [74, 99], [112, 96], [83, 52],
    [52, 86], [114, 52]
  ];

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    if (tl < 6 || tr < 6 || bl < 6 || br < 6) return false;
    if (Math.abs(y - 58) <= 2 && (x === X0 || x === X1)) return false;
    if (Math.abs(y - 92) <= 1 && x === X0) return false;
    return true;
  }

  // Precompute static geometry, rock base buffer, and lava pixel map
  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cls = new Uint8Array(S * S); // 0=none, 1=out, 2=topRock, 3=lava, 4=sideRock, 5=sideLava, 6=lavaRim
  const heatBase = new Float32Array(S * S);
  const lavaIdx = [];
  const rimIdx = [];
  const sideLavaIdx = [];

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      occ[i] = 1;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) {
        cls[i] = 1;
        base[i] = y >= SY1 - 2 || x >= X1 - 2 ? OUT_D : y <= TY0 + 3 ? OUT_L : OUT_M;
        continue;
      }

      if (y <= TY1) {
        const warp = (snoise(x * 0.08, y * 0.08) - 0.5) * 8.5 + (snoise(x * 0.22, y * 0.22) - 0.5) * 2.5;
        let d1 = 999, d2 = 999, id1 = 0;
        for (let k = 0; k < seeds.length; k++) {
          const dist = Math.hypot((x - seeds[k][0]) * 0.92, (y - seeds[k][1]) * 1.15) + warp * 0.5;
          if (dist < d1) { d2 = d1; d1 = dist; id1 = k; }
          else if (dist < d2) d2 = dist;
        }
        const gap = d2 - d1;
        const cDist = Math.hypot((x - cx) * 0.82, (y - cy) * 1.24) + (snoise(x * 0.14, y * 0.14) - 0.5) * 3.0;
        const inPool = cDist < 16.5;
        const inCrack = gap < 5.0;

        if (inPool || inCrack) {
          cls[i] = 3;
          const hPool = inPool ? clamp((16.5 - cDist) / 14.0, 0, 1) : 0;
          const hCrack = inCrack ? clamp((5.0 - gap) / 4.2, 0, 1) : 0;
          heatBase[i] = Math.max(hPool, hCrack * 0.92);
          lavaIdx.push(i);
          base[i] = R_LAVA[clamp((heatBase[i] * 14) | 0, 0, 15)];
        } else {
          const rimD = Math.min(gap - 5.0, cDist - 16.5);
          const n1 = snoise(x * 0.12, y * 0.12);
          const n2 = snoise(x * 0.34, y * 0.34);
          const grit = hash2(x, y);
          if (rimD < 4.5) {
            cls[i] = 6;
            heatBase[i] = clamp(1 - rimD / 4.5, 0, 1);
            rimIdx.push(i);
            const rv = clamp(0.45 + heatBase[i] * 0.45 + (n2 - 0.5) * 0.18, 0, 1);
            base[i] = R_ROCK[clamp((rv * 13 + (dit - 0.5) * 0.4) | 0, 0, 13)];
          } else {
            cls[i] = 2;
            const plateTone = ((id1 * 7) % 5 - 2) * 0.05;
            let rv = 0.34 + plateTone + (n1 - 0.5) * 0.28 + (n2 - 0.5) * 0.16;
            if (grit > 0.92) rv -= 0.14;
            else if (grit < 0.06) rv += 0.10;
            if (y <= TY0 + 3) rv += 0.18;
            if (y >= TY1 - 3) rv += 0.22; // bright beveled front lip
            else if (rimD < 7.5) rv += 0.10;
            base[i] = R_ROCK[clamp((rv * 13 + (dit - 0.5) * 0.45) | 0, 0, 13)];
          }
        }
      } else {
        const dy = y - TY1;
        const v1 = Math.abs(x - 52 - Math.sin(y * 0.18) * 3.8);
        const v2 = Math.abs(x - 104 + Math.cos(y * 0.16) * 3.4);
        const v3 = Math.abs(x - 78 + Math.sin(y * 0.24) * 2.2);
        if ((v1 < 3.0 && dy < 22) || (v2 < 2.6 && dy < 19) || (v3 < 1.8 && dy < 12)) {
          cls[i] = 5;
          heatBase[i] = v1 < 3.0 ? clamp(1 - v1 / 3.0, 0, 1) : v2 < 2.6 ? clamp(1 - v2 / 2.6, 0, 1) : clamp(1 - v3 / 1.8, 0, 1);
          sideLavaIdx.push(i);
          base[i] = R_LAVA[clamp((0.25 + heatBase[i] * 0.65) * 15 | 0, 0, 15)];
        } else {
          cls[i] = 4;
          const n1 = snoise(x * 0.1, y * 0.22);
          const strata = Math.sin(dy * 0.45 + n1 * 2.5) * 0.16;
          const crack = Math.abs(Math.sin(x * 0.15 + dy * 0.2 + n1 * 3.0)) < 0.06;
          let sv = 0.62 - (dy / 26) * 0.42 + strata + (crack ? -0.32 : 0);
          if (dy <= 2) sv = 0.22; // shadow under top lip
          if (v1 < 5.0 || v2 < 4.5) sv += 0.24; // warm rock bounce beside lava drip
          base[i] = v1 < 5.0 && dy < 22 || v2 < 4.5 && dy < 19
            ? mix(R_SIDE[clamp((sv * 9) | 0, 0, 9)], LAVA_M, 0.35)
            : R_SIDE[clamp((sv * 9 + (dit - 0.5) * 0.45) | 0, 0, 9)];
        }
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  const lavaLen = lavaIdx.length;
  const rimLen = rimIdx.length;
  const sideLen = sideLavaIdx.length;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const pulse2 = 0.5 + 0.5 * Math.sin(ph * 2 - 0.8);
    data.set(base);

    // Animated magma heat currents inside cracks and central pool
    for (let k = 0; k < lavaLen; k++) {
      const i = lavaIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const wave = Math.sin(x * 0.16 + y * 0.12 - ph) * 0.5 + 0.5;
      const hot = heatBase[i] * 0.58 + pulse * 0.26 + wave * 0.18;
      data[i] = R_LAVA[clamp((hot * 15 + (dit - 0.5) * 0.42) | 0, 0, 15)];
    }

    // Subtle breathing glow on heated rock crust rims
    for (let k = 0; k < rimLen; k++) {
      const i = rimIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const rv = clamp(0.42 + heatBase[i] * (0.28 + pulse * 0.30) + (dit - 0.5) * 0.06, 0, 1);
      data[i] = R_ROCK[clamp((rv * 13) | 0, 0, 13)];
    }

    // Molten veins pulsing down front cliff face
    for (let k = 0; k < sideLen; k++) {
      const i = sideLavaIdx[k];
      const y = (i / S) | 0;
      const drip = 0.5 + 0.5 * Math.sin(y * 0.42 - ph * 2);
      const hot = heatBase[i] * 0.62 + drip * 0.38;
      data[i] = R_LAVA[clamp((hot * 15) | 0, 0, 15)];
    }

    // Central viscous lava bubble swelling & popping (frame 0 = mid-swell showcase!)
    const bt = (t + 18) % N;
    const bcx = 82, bcy = 69;
    if (bt < 30) {
      const r = bt < 22 ? 2.4 + (bt / 22) * 9.6 : 12.0 + (bt - 22) * 0.55;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy * 1.18);
          if (dist <= r) {
            const x = bcx + dx, y = bcy + dy;
            const dit = BAYER[y & 3][x & 3] / 16;
            const u = dist / r;
            if (u > 0.87) plot(x, y, LAVA_D);
            else {
              const lit = clamp(0.62 - (dx / r) * 0.28 - (dy / r) * 0.35 + (1 - u) * 0.32, 0, 1);
              const idx = clamp((lit * 15 + (dit - 0.5) * 0.45) | 0, 2, 15);
              plot(x, y, R_LAVA[idx]);
            }
          }
        }
      }
      // Crisp dome highlight glint
      const hr = Math.max(1, Math.round(r * 0.25));
      for (let dy = -hr; dy <= 0; dy++) {
        for (let dx = -hr; dx <= 0; dx++) {
          if (dx * dx + dy * dy <= hr * hr) plot(bcx - Math.round(r * 0.32) + dx, bcy - Math.round(r * 0.34) + dy, LAVA_W);
        }
      }
    } else if (bt < 42) {
      const pt = bt - 30;
      const rr = 7.5 + pt * 1.18;
      for (let dy = -20; dy <= 20; dy++) {
        for (let dx = -20; dx <= 20; dx++) {
          const dist = Math.hypot(dx, dy * 1.18);
          const dR = Math.abs(dist - rr);
          if (dR < 1.65) {
            plot(bcx + dx, bcy + dy, dR < 0.85 && pt < 6 ? LAVA_W : LAVA_H);
          }
        }
      }
      if (pt < 11) {
        const dropOff = Math.round(pt * 1.6);
        const dropUp = Math.round(pt * 2.6 - pt * pt * 0.26);
        plot(bcx - 5 - dropOff, bcy - dropUp, LAVA_W); plot(bcx - 4 - dropOff, bcy - dropUp, LAVA_H);
        plot(bcx + 5 + dropOff, bcy - dropUp - 2, LAVA_W); plot(bcx + 6 + dropOff, bcy - dropUp - 1, LAVA_M);
        plot(bcx, bcy - dropUp - 5, LAVA_W); plot(bcx, bcy - dropUp - 4, LAVA_H);
      }
    }

    // Small rising volcanic embers
    const embers = [[48, 52, 0], [116, 84, 16], [92, 46, 32]];
    for (const [ex0, ey0, del] of embers) {
      const et = (t + del) % 24;
      if (et < 14) {
        const ex = ex0 + Math.round(Math.sin(et * 0.5 + del) * 1.8);
        const ey = ey0 - et;
        plot(ex, ey, et < 6 ? LAVA_W : et < 10 ? LAVA_H : LAVA_M);
        if (et < 5) plot(ex, ey + 1, LAVA_M);
      }
    }

    // Dripping glowing ember head on front left magma vein
    const dt = (t + 8) % 24;
    if (dt < 18) {
      const dy = TY1 + 2 + dt;
      const dx = Math.round(52 + Math.sin(dy * 0.18) * 3.8);
      plot(dx, dy, LAVA_W); plot(dx + 1, dy, LAVA_H); plot(dx, dy + 1, LAVA_H);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lava_floor_hi;
},
function(){
const poison_swamp_hi = (() => {
  // 毒沼の床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_BANK = makeRamp(["#22132a", "#362040", "#4f324c", "#664658", "#7c5e66"], 10);
  const R_SLUDGE = makeRamp(["#2b1046", "#4b1972", "#6e2794", "#3d5e48", "#3a7f3e", "#67bc44", "#a4ea5f", "#d6ff98"], 16);
  const R_BUB = makeRamp(["#220d36", "#481c6d", "#742eb0", "#a650dc", "#cf92fa", "#f2dcff"], 12);
  const OUT = hex("#180c22");
  const MIST_L = hex("#bef29e"), MIST_D = hex("#76b672");
  const TOX_M = hex("#58b23e"), TOX_H = hex("#a4ea5f");

  const X0 = 18, X1 = 145, TY0 = 36, TY1 = 114, SY1 = 140;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 7 && tr >= 7 && bl >= 7 && br >= 7;
  }
  function bankDist(x, y) {
    const wave = Math.sin(x * 0.11) * 4.0 + Math.cos(y * 0.14) * 3.8 + (snoise(x * 0.08, y * 0.08) - 0.5) * 4.0;
    return Math.min(x - X0, X1 - x, y - TY0, TY1 - y) + wave * 0.48;
  }

  const base = new Uint32Array(S * S);
  const swampIdx = [];
  const dripIdx = [];

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      if (y <= TY1) {
        const bd = bankDist(x, y);
        if (bd < 10.5) {
          const n = snoise(x * 0.16, y * 0.16);
          const lit = y < TY0 + 9 || y >= TY1 - 3 ? 0.25 : 0;
          const rimAO = bd > 8.6 ? -0.25 : 0;
          const val = clamp(0.42 + (n - 0.5) * 0.42 + lit + rimAO, 0, 1);
          base[i] = R_BANK[clamp((val * 9 + (dit - 0.5) * 0.45) | 0, 0, 9)];
        } else {
          swampIdx.push(i);
          base[i] = R_SLUDGE[3];
        }
      } else {
        const dy = y - TY1;
        const drip1 = Math.abs(x - 44) <= 2 && dy < 15 + Math.sin(x) * 2;
        const drip2 = Math.abs(x - 82) <= 2 && dy < 19 + Math.cos(x) * 1.5;
        const drip3 = Math.abs(x - 118) <= 2 && dy < 12;
        if (drip1 || drip2 || drip3) {
          dripIdx.push(i);
          base[i] = TOX_M;
        } else if (dy <= 2 || dy >= 22) {
          base[i] = OUT;
        } else {
          const n = snoise(x * 0.11, y * 0.24);
          const strata = Math.sin(dy * 0.5 + n * 2.0) * 0.18;
          base[i] = R_BANK[clamp(((0.56 - dy / 34 + strata) * 9 + (dit - 0.5) * 0.42) | 0, 0, 9)];
        }
      }
    }
  }

  const bubbles = [[54, 66, 0], [108, 82, 16], [70, 96, 32]];
  const swampLen = swampIdx.length;
  const dripLen = dripIdx.length;

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // Swirling viscous purple & toxic green liquid
    for (let k = 0; k < swampLen; k++) {
      const i = swampIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const s1 = Math.sin(x * 0.088 + y * 0.056 + ph);
      const s2 = Math.cos(x * 0.064 - y * 0.105 - ph);
      const s3 = Math.sin((x + y) * 0.055 + ph * 2) * 0.3;
      const v = clamp((s1 + s2 + s3 + 2.1) / 4.2, 0, 1);
      const bd = bankDist(x, y);
      const shoreDark = bd < 13.5 ? (13.5 - bd) * 0.08 : 0;
      const idx = clamp(((v - shoreDark) * 15 + (dit - 0.5) * 0.48) | 0, 0, 15);
      data[i] = R_SLUDGE[idx];
    }

    // Animated glistening toxic drips down cliff face
    for (let k = 0; k < dripLen; k++) {
      const i = dripIdx[k];
      const y = (i / S) | 0;
      const pulse = Math.sin(y * 0.55 - ph * 2);
      data[i] = pulse > 0.35 ? TOX_H : TOX_M;
    }

    // Three sequential swelling & popping purple bubbles
    for (const [bx, by, delay] of bubbles) {
      const bt = (t + N - delay) % N;
      if (bt < 20) {
        const grow = bt < 14 ? bt / 14 : 1 + (bt - 14) * 0.085;
        const r = 3.0 + grow * 7.8;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const dist = Math.hypot(dx, dy * 1.16);
            if (dist <= r) {
              const x = bx + dx, y = by + dy;
              const u = dist / r;
              if (u > 0.87) plot(x, y, OUT);
              else {
                const dit = BAYER[y & 3][x & 3] / 16;
                const lit = clamp(0.45 - (dx / r) * 0.35 - (dy / r) * 0.38 + (1 - u) * 0.28, 0, 1);
                plot(x, y, R_BUB[clamp((lit * 11 + (dit - 0.5) * 0.4) | 0, 1, 11)]);
              }
            }
          }
        }
        const sx = bx - Math.round(r * 0.35), sy = by - Math.round(r * 0.36);
        plot(sx, sy, R_BUB[11]); plot(sx + 1, sy, R_BUB[11]); plot(sx, sy + 1, R_BUB[10]);
      } else if (bt < 30) {
        const pt = bt - 20;
        const rr = 6.2 + pt * 1.25;
        for (let dy = -19; dy <= 19; dy++) {
          for (let dx = -19; dx <= 19; dx++) {
            const dist = Math.hypot(dx, dy * 1.2);
            if (Math.abs(dist - rr) < 1.35) {
              plot(bx + dx, by + dy, pt < 4 ? R_BUB[11] : TOX_H);
            }
          }
        }
      }
    }

    // Pale green sheer rising mist wisps (100% opaque Bayer-dithered RGB!)
    for (let m = 0; m < 3; m++) {
      const mt = (t + m * 16) % N;
      const u = mt / N;
      const my = Math.round(88 - u * 64); // stays >= 24
      const mx = Math.round(44 + m * 38 + Math.sin(ph + m * 2.1) * 7);
      const fade = u < 0.2 ? u / 0.2 : u > 0.72 ? (1 - u) / 0.28 : 1.0;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -16; dx <= 16; dx++) {
          const w = (1 - (dx * dx) / 260 - (dy * dy) / 38) * fade;
          if (w <= 0.14) continue;
          const x = mx + dx, y = my + dy;
          if (x < 10 || x >= S - 10 || y < 14 || y >= S - 10) continue;
          const dit = BAYER[y & 3][x & 3] / 16;
          if (w * 0.68 > dit) {
            plot(x, y, w > 0.56 ? MIST_L : MIST_D);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poison_swamp_hi;
},
function(){
const ice_floor_hi = (() => {
  // 氷の床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_ICE = makeRamp(["#265ca8", "#3a7ec8", "#58a8e4", "#84cef6", "#b8ecff", "#e2faff", "#ffffff"], 16);
  const R_SIDE = makeRamp(["#1a3e7c", "#295ea8", "#3e82cc", "#64b2ea", "#a8e6ff", "#e8fbff"], 12);
  const OUT_D = hex("#162c56"), OUT_M = hex("#264a84"), OUT_L = hex("#5890c8");
  const PALE = hex("#dcf8ff"), WHITE = hex("#ffffff");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const crackMask = new Uint8Array(S * S);
  function drawCrack(x0, y0, x1, y1, w = 0) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      if (x >= X0 + 2 && x <= X1 - 2 && y >= TY0 + 2 && y <= TY1 - 2) {
        crackMask[y * S + x] = 1;
        if (w && x + 1 < X1) crackMask[y * S + x + 1] = 1;
      }
    }
  }
  drawCrack(34, 48, 56, 62, 1); drawCrack(56, 62, 66, 80, 0); drawCrack(56, 62, 80, 56, 0);
  drawCrack(102, 42, 112, 60, 1); drawCrack(112, 60, 130, 68, 0); drawCrack(112, 60, 99, 76, 0);
  drawCrack(44, 92, 62, 102, 0); drawCrack(90, 88, 108, 100, 0);

  const crystals = [[52, 58], [92, 70], [68, 90]];
  const base = new Uint32Array(S * S);
  const topIdx = [];

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) {
        base[i] = y >= SY1 - 2 || x >= X1 - 2 ? OUT_D : y <= TY0 + 3 ? OUT_L : OUT_M;
        continue;
      }

      if (y <= TY1) {
        topIdx.push(i);
        const diag = ((x - X0) * 0.52 + (y - TY0) * 0.78) / 132;
        const frost = (snoise(x * 0.09, y * 0.11) - 0.5) * 0.16;
        let v = clamp(0.76 - diag * 0.60 + frost, 0.06, 0.96);

        // Deep buried faceted diamond crystal inclusions
        for (const [cx, cy] of crystals) {
          const dx = x - cx, dy = (y - cy) * 1.15;
          const dm = Math.abs(dx) + Math.abs(dy);
          if (dm < 10) {
            v = dx < 0 && dy < 0 ? Math.max(v, 0.80) : dx > 0 ? Math.min(v, 0.25) : v + 0.12;
          } else if (dm < 14) {
            v -= 0.12;
          }
        }
        // Crisp frosty bevel along top/left/front edge
        if (y <= TY0 + 3 || y >= TY1 - 2) v = Math.max(v, 0.88);
        else if (x <= X0 + 3) v = Math.max(v, 0.72);
        base[i] = R_ICE[clamp((v * 15 + (dit - 0.5) * 0.45) | 0, 0, 15)];
      } else {
        const dy = y - TY1;
        const facet = Math.sin(x * 0.13 + (snoise(x * 0.06, 0.4) - 0.5) * 1.8) * 0.16;
        const stripe = ((x + dy * 1.6) % 42);
        let sv = clamp(0.78 - (dy / 26) * 0.64 + facet, 0.05, 0.96);
        if (stripe < 3.5) sv = Math.min(1, sv + 0.30);
        if (dy <= 2) sv = 0.95;
        base[i] = R_SIDE[clamp((sv * 11 + (dit - 0.5) * 0.4) | 0, 0, 11)];
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }
  function sparkle(cx, cy, r, col, rim) {
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, Math.abs(i) < r - 1 ? col : rim);
      plot(cx, cy + i, Math.abs(i) < r - 1 ? col : rim);
    }
    if (r >= 4) {
      plot(cx - 1, cy - 1, col); plot(cx + 1, cy - 1, rim);
      plot(cx - 1, cy + 1, rim); plot(cx + 1, cy + 1, rim);
    }
  }

  const topLen = topIdx.length;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = ((t + 16) % N) / N * 260 - 44;
    data.set(base);

    // Sweeping glossy diagonal reflection band + illuminated surface cracks
    for (let k = 0; k < topLen; k++) {
      const i = topIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dp = (x - X0) + (y - TY0) * 0.8 - sheenPos;
      if (crackMask[i]) {
        data[i] = Math.abs(dp) < 12 ? WHITE : PALE;
      } else if (Math.abs(dp) < 4.5) {
        data[i] = WHITE;
      } else if (Math.abs(dp - 10.0) < 2.2) {
        data[i] = PALE;
      } else if (Math.abs(dp) < 7.8) {
        const dit = BAYER[y & 3][x & 3] / 16;
        if (dit < 0.55) data[i] = PALE;
      }
    }

    // Embedded crystals sparkle sharply when sheen passes over them
    for (let c = 0; c < crystals.length; c++) {
      const [cx, cy] = crystals[c];
      const hitPos = (cx - X0) + (cy - TY0) * 0.8;
      const delta = Math.abs(sheenPos - hitPos);
      if (delta < 32) {
        const r = delta < 9 ? 8 : delta < 20 ? 5 : 3;
        sparkle(cx, cy, r, WHITE, PALE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ice_floor_hi;
},
function(){
const snowfield_tile_hi = (() => {
  // 雪原のタイル 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_SNOW = makeRamp(["#86a6d0", "#a6c2e4", "#c6daf2", "#e2eefb", "#f4f9ff", "#ffffff"], 14);
  const R_SIDE = makeRamp(["#4f6e9c", "#6c8db8", "#8aa9d0", "#a9c5e4"], 8);
  const OUT_D = hex("#2e446c"), OUT_M = hex("#425c8a"), OUT_L = hex("#6c88b4");
  const WHITE = hex("#ffffff"), GLINT_C = hex("#a4e8ff"), SHAD_D = hex("#8caad0");

  const X0 = 18, X1 = 145, TY0 = 30, TY1 = 112, SY1 = 138;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = Math.hypot(Math.max(0, X0 + 13 - x), Math.max(0, TY0 + 10 - y));
    const tr = Math.hypot(Math.max(0, x - (X1 - 13)), Math.max(0, TY0 + 10 - y));
    const bl = Math.hypot(Math.max(0, X0 + 11 - x), Math.max(0, y - (SY1 - 11)));
    const br = Math.hypot(Math.max(0, x - (X1 - 11)), Math.max(0, y - (SY1 - 11)));
    return tl <= 13.5 && tr <= 13.5 && bl <= 11.2 && br <= 11.2;
  }

  const height = new Float32Array(S * S);
  for (let y = TY0; y <= TY1 + 10; y++) {
    for (let x = X0; x <= X1; x++) {
      const m1 = Math.exp(-(((x - 56) ** 2) / 880 + ((y - 58) ** 2) / 420));
      const m2 = Math.exp(-(((x - 108) ** 2) / 760 + ((y - 66) ** 2) / 460));
      const m3 = Math.exp(-(((x - 76) ** 2) / 1100 + ((y - 92) ** 2) / 360));
      const n = (snoise(x * 0.08, y * 0.08) - 0.5) * 0.14;
      const edgeFall = clamp(Math.min(x - X0, X1 - x, y - TY0, TY1 + 4 - y) / 14, 0, 1);
      height[y * S + x] = (m1 * 0.92 + m2 * 0.78 + m3 * 0.86 + n) * edgeFall;
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) {
        base[i] = y >= SY1 - 3 || x >= X1 - 2 ? OUT_D : y <= TY0 + 4 ? OUT_L : OUT_M;
        continue;
      }
      const droop = Math.round(Math.sin(x * 0.105) * 3.8 + Math.cos(x * 0.06) * 2.6);
      const lipY = TY1 + droop;

      if (y <= lipY) {
        const h = height[y * S + x];
        const hx = height[y * S + Math.min(X1, x + 1)] - h;
        const hy = height[Math.min(TY1 + 10, y + 1) * S + x] - h;
        let lit = clamp(0.62 + h * 0.34 - hx * 5.2 - hy * 6.5, 0, 1);
        if (y >= lipY - 4) lit -= (1 - (lipY - y) / 4) * 0.42;
        if (hash2(x, y) > 0.94 && lit > 0.55) lit = 1.0;
        base[i] = R_SNOW[clamp((lit * 13 + (dit - 0.5) * 0.42) | 0, 0, 13)];
      } else {
        const dy = y - lipY;
        const strata = (snoise(x * 0.12, dy * 0.25) - 0.5) * 0.26;
        let sv = clamp(0.64 - dy / 28 + strata, 0.05, 0.95);
        if (dy <= 2) sv = 0.08;
        base[i] = R_SIDE[clamp((sv * 7 + (dit - 0.5) * 0.42) | 0, 0, 7)];
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }
  function drawStar(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.55) ? WHITE : GLINT_C;
      plot(cx + i, cy, col); plot(cx, cy + i, col);
    }
    if (r >= 4) {
      plot(cx - 1, cy - 1, GLINT_C); plot(cx + 1, cy - 1, GLINT_C);
      plot(cx - 1, cy + 1, GLINT_C); plot(cx + 1, cy + 1, GLINT_C);
      if (r >= 6) {
        plot(cx - 2, cy - 2, SHAD_D); plot(cx + 2, cy + 2, SHAD_D);
        plot(cx + 2, cy - 2, SHAD_D); plot(cx - 2, cy + 2, SHAD_D);
      }
    }
  }

  const sparkles = [[48, 56, 0], [108, 70, 16], [72, 92, 32]];
  const micro = [[38, 82, 4], [122, 50, 12], [86, 48, 20], [56, 98, 28], [124, 94, 36]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(base);

    for (let i = 0; i < sparkles.length; i++) {
      const [sx, sy, del] = sparkles[i];
      const st = (t + 6 + N - del) % N;
      if (st < 15) {
        const r = st < 4 ? 3 : st < 10 ? 7 : 5;
        drawStar(sx, sy, r);
      } else if (st < 20) {
        plot(sx, sy, GLINT_C);
      }
    }

    for (const [mx, my, del] of micro) {
      const gt = (t + del) % 24;
      if (gt < 8) {
        plot(mx, my, WHITE);
        if (gt >= 2 && gt <= 5) {
          plot(mx - 1, my, GLINT_C); plot(mx + 1, my, GLINT_C);
          plot(mx, my - 1, GLINT_C); plot(mx, my + 1, GLINT_C);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snowfield_tile_hi;
},
function(){
const cobblestone_tile_hi = (() => {
  // 石畳のタイル 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_ST = makeRamp(["#463d38", "#5f544d", "#7a6d62", "#968879", "#b2a494", "#cec2b4", "#ebe5dd"], 14);
  const R_MOSS = makeRamp(["#224a25", "#367234", "#549d44", "#7ac058"], 8);
  const OUT_D = hex("#221c20"), OUT_M = hex("#362d30"), OUT_L = hex("#564a46");
  const MORTAR = hex("#372f2d"), WET_HI = hex("#f2f6fc"), WET_M = hex("#d8e0ea");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const stones = [
    [22, 31, 27, 17, 0.08], [52, 31, 36, 17, -0.02], [91, 31, 22, 17, -0.08], [116, 31, 25, 17, 0.06],
    [22, 51, 19, 19, -0.04], [44, 51, 29, 19, 0.10], [76, 51, 32, 19, -0.02], [111, 51, 30, 19, -0.09],
    [22, 73, 34, 17, -0.07], [59, 73, 24, 17, 0.09], [86, 73, 27, 17, 0.01], [116, 73, 25, 17, 0.08],
    [22, 93, 25, 16, 0.07], [50, 93, 34, 16, -0.03], [87, 93, 22, 16, -0.08], [112, 93, 29, 16, 0.02]
  ];

  const base = new Uint32Array(S * S);
  const stoneMask = new Uint8Array(S * S);
  const stoneLit = new Float32Array(S * S);
  const stoneIdx = [];

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) {
        base[i] = y >= SY1 - 2 || x >= X1 - 2 ? OUT_D : y <= TY0 + 3 ? OUT_L : OUT_M;
        continue;
      }
      if (y <= TY1) {
        const mn = snoise(x * 0.25, y * 0.25);
        base[i] = mn > 0.65 ? hex("#443a37") : MORTAR;
      } else {
        const dy = y - TY1;
        const row = (dy / 12) | 0;
        const off = row & 1 ? 16 : 0;
        const isMort = dy <= 2 || dy === 12 || ((x + off) % 34 === 0);
        const n = snoise(x * 0.14, y * 0.22);
        base[i] = isMort ? MORTAR : R_ST[clamp(((0.44 - dy / 42 + (n - 0.5) * 0.26) * 13 + (dit - 0.5) * 0.4) | 0, 0, 11)];
      }
    }
  }

  for (const [sx, sy, sw, sh, ts] of stones) {
    for (let dy = 0; dy < sh; dy++) {
      for (let dx = 0; dx < sw; dx++) {
        // Rounded hand-cut stone corners
        const cxD = Math.min(dx, sw - 1 - dx), cyD = Math.min(dy, sh - 1 - dy);
        if (cxD === 0 && cyD === 0) continue;
        if ((cxD === 0 && cyD === 1) || (cxD === 1 && cyD === 0)) {
          if (hash2(sx + dx, sy + dy) > 0.35) continue;
        }
        const x = sx + dx, y = sy + dy;
        const i = y * S + x;
        if (!insideSlab(x, y) || y > TY1) continue;
        const dit = BAYER[y & 3][x & 3] / 16;
        const n1 = snoise(x * 0.18, y * 0.18);
        const n2 = hash2(x, y);
        let lit = 0.50 + ts + (n1 - 0.5) * 0.28 + (n2 > 0.9 ? -0.14 : n2 < 0.07 ? 0.1 : 0);
        if (dy <= 1 || dx <= 1) lit += 0.22;
        else if (dy === sh - 1 || dx === sw - 1) lit -= 0.28;
        else if (dy === sh - 2) lit -= 0.12;
        stoneMask[i] = 1;
        stoneLit[i] = clamp(lit, 0, 1);
        stoneIdx.push(i);
        base[i] = R_ST[clamp((lit * 13 + (dit - 0.5) * 0.45) | 0, 0, 12)];
      }
    }
  }

  // Lush velvet green moss nestled inside stone mortar seams
  const mossSpots = [
    [50, 39, 5], [89, 49, 6], [51, 50, 5], [42, 60, 5], [74, 71, 6],
    [109, 71, 6], [57, 82, 5], [85, 91, 6], [114, 91, 5], [48, 102, 4], [108, 104, 4]
  ];
  for (const [mx, my, r] of mossSpots) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy * 1.15);
        const n = snoise((mx + dx) * 0.45, (my + dy) * 0.45);
        if (d < r * (0.65 + n * 0.55)) {
          const x = mx + dx, y = my + dy;
          if (!insideSlab(x, y)) continue;
          const i = y * S + x;
          if (stoneMask[i] && d > r * 0.65) continue;
          const mv = clamp(0.75 - dy / (r * 2.2) + (n - 0.5) * 0.4, 0, 1);
          base[i] = R_MOSS[clamp((mv * 7) | 0, 0, 7)];
          stoneMask[i] = 0;
        }
      }
    }
  }
  // Subtle cliff seam moss tufts
  for (let x = 24; x < 140; x += 26) {
    for (let dy = 2; dy < 7; dy++) {
      if (hash2(x, dy) > 0.35) base[(TY1 + dy) * S + x] = R_MOSS[2];
    }
  }

  const stLen = stoneIdx.length;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = ((t + 16) % N) / N * 250 - 38;
    data.set(base);

    // Slow diagonal wet sheen gliding smoothly over stone tops
    for (let k = 0; k < stLen; k++) {
      const i = stoneIdx[k];
      if (!stoneMask[i]) continue;
      const x = i % S, y = (i / S) | 0;
      const dp = (x - X0) + (y - TY0) * 0.85 - sheen;
      if (Math.abs(dp) < 5.5) {
        const lit = stoneLit[i];
        data[i] = lit > 0.6 ? WET_HI : Math.abs(dp) < 2.8 ? WET_M : R_ST[12];
      } else if (Math.abs(dp - 10.5) < 2.5 && stoneLit[i] > 0.42) {
        const dit = BAYER[y & 3][x & 3] / 16;
        if (dit < 0.5) data[i] = R_ST[11];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobblestone_tile_hi;
},
function(){
const sand_ripple_tile_hi = (() => {
  // 砂紋の砂地 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_SAND = makeRamp(["#a66e34", "#c68946", "#dea558", "#eec274", "#f8da94", "#ffefc0", "#fffbe4"], 14);
  const R_SIDE = makeRamp(["#6e4320", "#8e5a2c", "#b0743a", "#cd924d"], 8);
  const OUT_D = hex("#422514"), OUT_M = hex("#5c361d"), OUT_L = hex("#8a5830");
  const SPARK = hex("#fffce4"), SAND_HI = hex("#ffefc0");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const base = new Uint32Array(S * S);
  const crestIdx = [];
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) {
        base[i] = y >= SY1 - 2 || x >= X1 - 2 ? OUT_D : y <= TY0 + 3 ? OUT_L : OUT_M;
        continue;
      }

      if (y <= TY1) {
        const warp = Math.sin(x * 0.056 + y * 0.02) * 3.8 + (snoise(x * 0.06, y * 0.06) - 0.5) * 2.2;
        const p = ((y - TY0) * 0.375 + warp * 0.42);
        const s = Math.sin(p) + 0.22 * Math.sin(p * 2 - 0.5);
        const grain = (hash2(x, y) - 0.5) * 0.08;
        let v = clamp(0.46 + s * 0.42 + grain, 0, 1);
        if (y >= TY1 - 2) v = Math.max(v, 0.72);
        base[i] = R_SAND[clamp((v * 12 + (dit - 0.5) * 0.45) | 0, 0, 12)];
        if (s > 0.74) crestIdx.push(i);
      } else {
        const dy = y - TY1;
        const strata = Math.sin(x * 0.07 + dy * 0.45) * 0.22 + (snoise(x * 0.14, dy * 0.25) - 0.5) * 0.16;
        let sv = clamp(0.68 - dy / 30 + strata, 0.04, 0.96);
        if (dy <= 2) sv = 0.12;
        base[i] = R_SIDE[clamp((sv * 7 + (dit - 0.5) * 0.42) | 0, 0, 7)];
      }
    }
  }

  const grains = [
    [0, 44, 1], [36, 58, 2], [72, 78, 1], [104, 96, 1],
    [22, 88, 2], [56, 48, 2], [94, 68, 1], [18, 72, 1],
    [48, 102, 2], [86, 54, 1], [116, 82, 2]
  ];
  const crestLen = crestIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // Rippling sunlit glints traveling rightward along sand crests
    for (let k = 0; k < crestLen; k++) {
      const i = crestIdx[k];
      const x = i % S, y = (i / S) | 0;
      const g = Math.sin((x - t * 2.8) * 0.068 + y * 0.05);
      if (g > 0.78) {
        data[i] = g > 0.92 ? SPARK : SAND_HI;
      }
    }

    // Fine wind-blown sand particles skimming rightward across tile
    const span = X1 - X0 - 10;
    for (const [gx0, gy, sp] of grains) {
      const gx = X0 + 5 + ((gx0 + Math.round((t * sp * span) / N)) % span);
      const bob = Math.round(Math.sin(ph * 2 + gx0) * 1.8);
      const y = clamp(gy + bob, TY0 + 5, TY1 - 4);
      plot(gx, y, SPARK);
      plot(gx - 1, y, SAND_HI);
      if (gx > X0 + 7 && sp === 2) plot(gx - 2, y, R_SAND[10]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_ripple_tile_hi;
},
function(){
const oasis_spring_hi = (() => {
  // 砂漠のオアシス 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_SAND = makeRamp(["#a26a32", "#c88d48", "#e2ad5c", "#f5d484", "#fff0bc"], 12);
  const R_SIDE = makeRamp(["#6a401f", "#8a562a", "#ad7138"], 8);
  const R_WATER = makeRamp(["#0e5c78", "#168aa6", "#2ab8c8", "#6ce2e6", "#d8fbff"], 12);
  const R_GRASS = makeRamp(["#1f5e2c", "#3a8c3a", "#62bc46", "#a2e056"], 8);
  const R_TRUNK = makeRamp(["#442818", "#6f4225", "#9c6236", "#c4844e"], 8);
  const R_LEAF = makeRamp(["#154e2c", "#267c38", "#48ac44", "#8cd652"], 8);
  const OUT = hex("#261812"), FOAM = hex("#eeffff"), WHITE = hex("#ffffff");

  const X0 = 18, X1 = 145, TY0 = 52, TY1 = 122, SY1 = 144;
  const pcx = 72, pcy = 90;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 7 && tr >= 7 && bl >= 7 && br >= 7;
  }

  const base = new Uint32Array(S * S);
  const waterIdx = [];
  const waterPD = new Float32Array(S * S);

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      if (y <= TY1) {
        const pd = Math.hypot((x - pcx) / 36, (y - pcy) / 21.5) + (snoise(x * 0.14, y * 0.14) - 0.5) * 0.16;
        if (pd < 1.0) {
          waterPD[i] = pd;
          waterIdx.push(i);
          base[i] = R_WATER[clamp(((1 - pd * 0.72) * 11) | 0, 0, 11)];
        } else if (pd < 1.24) {
          const gn = snoise(x * 0.28, y * 0.28);
          const lit = clamp(0.45 + (1.24 - pd) * 0.8 + (gn - 0.5) * 0.55, 0, 1);
          base[i] = R_GRASS[clamp((lit * 7 + (dit - 0.5) * 0.45) | 0, 0, 7)];
        } else {
          const dune = Math.sin(y * 0.26 + x * 0.045) * 0.25 + (snoise(x * 0.1, y * 0.1) - 0.5) * 0.18;
          let sv = clamp(0.56 + dune + (y >= TY1 - 2 ? 0.22 : 0), 0, 1);
          // Soft cast shadow from palm trunk on sand
          if (x > 106 && x < 130 && y > 76 && y < 87) sv -= 0.25;
          base[i] = R_SAND[clamp((sv * 11 + (dit - 0.5) * 0.45) | 0, 0, 11)];
        }
      } else {
        const dy = y - TY1;
        const strata = (snoise(x * 0.12, dy * 0.25) - 0.5) * 0.26;
        base[i] = dy <= 2 ? R_SIDE[0] : R_SIDE[clamp(((0.66 - dy / 26 + strata) * 7 + (dit - 0.5) * 0.4) | 0, 0, 7)];
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  // Reusable outline + fill buffer for palm tree
  const treeOcc = new Uint8Array(S * S);
  const treeCol = new Uint32Array(S * S);
  const fronds = [
    [-28, -6, -2], [-22, -20, -1], [-3, -24, 0], [18, -20, 1], [28, -6, 2], [22, 6, 3]
  ];
  const waterLen = waterIdx.length;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 3.4;
    data.set(base);

    // Crystal turquoise spring with double expanding white ripples & subtle caustics
    for (let k = 0; k < waterLen; k++) {
      const i = waterIdx[k];
      const x = i % S, y = (i / S) | 0;
      const pd = waterPD[i];
      const dit = BAYER[y & 3][x & 3] / 16;
      const c1 = Math.sin(x * 0.14 + y * 0.12 + ph) * Math.cos(x * 0.1 - y * 0.16 - ph);
      let v = clamp(0.18 + pd * 0.58 + c1 * 0.12, 0, 0.92);
      if (pd > 0.89 && y < pcy + 4) v = 0.08;
      let col = R_WATER[clamp((v * 11 + (dit - 0.5) * 0.4) | 0, 0, 11)];
      for (const off of [0, 24]) {
        const rp = ((t + off) % N) / N;
        const rr = rp * 0.94;
        if (Math.abs(pd - rr) < 0.055 && rp < 0.93) {
          col = rp < 0.48 ? FOAM : R_WATER[10];
        }
      }
      data[i] = col;
    }
    if ((t % 12) < 5) { plot(pcx - 10, pcy - 5, WHITE); plot(pcx - 9, pcy - 5, FOAM); }
    if (((t + 6) % 12) < 5) { plot(pcx + 14, pcy + 3, WHITE); plot(pcx + 15, pcy + 3, FOAM); }

    // Palm tree rendered into clean scratch mask then selective outlined onto canvas
    const bx0 = 112, by0 = 81;
    let tMinX = 164, tMaxX = 0, tMinY = 164, tMaxY = 0;
    function markTree(x, y, c) {
      if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
      const i = y * S + x;
      treeOcc[i] = 1;
      treeCol[i] = c;
      if (x < tMinX) tMinX = x; if (x > tMaxX) tMaxX = x;
      if (y < tMinY) tMinY = y; if (y > tMaxY) tMaxY = y;
    }

    let topX = bx0, topY = by0 - 44;
    for (let s = 0; s <= 44; s++) {
      const f = s / 44;
      const tx = Math.round(bx0 + Math.sin(f * 1.4) * 7.5 + sway * f * 0.65);
      const ty = by0 - s;
      topX = tx; topY = ty;
      const hw = f < 0.25 ? 5 : f < 0.6 ? 4 : 3;
      const ring = (s % 5) === 0;
      for (let dx = -hw; dx <= hw; dx++) {
        const shade = clamp(0.55 - dx / (hw * 1.6) - (ring ? 0.35 : 0), 0, 1);
        markTree(tx + dx, ty, R_TRUNK[clamp((shade * 7) | 0, 0, 7)]);
      }
    }
    // Coconuts tucked under crown
    for (const [ox, oy] of [[-3, 4], [2, 5], [0, 3]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) markTree(topX + ox + dx, topY + oy + dy, dx < 0 && dy < 0 ? R_TRUNK[4] : R_TRUNK[1]);
      }
    }
    // 6 swaying feathered arching palm fronds
    for (const [fx, fy, side] of fronds) {
      const sx = fx + sway * 1.15;
      const sy = fy + Math.sin(ph + side) * 2.4;
      for (let s = 0; s <= 32; s++) {
        const f = s / 32;
        const px = topX + sx * f;
        const py = topY + sy * f + f * f * 17.5;
        const ribX = Math.round(px), ribY = Math.round(py);
        markTree(ribX, ribY, f < 0.5 ? R_LEAF[7] : R_LEAF[5]);
        // Drooping leaflets
        const dropLen = Math.round(Math.sin(f * Math.PI) * 7.5);
        for (let k = 1; k <= dropLen; k++) {
          const col = k < 3 ? R_LEAF[5] : k < 5 ? R_LEAF[3] : R_LEAF[1];
          markTree(ribX, ribY + k, col);
          if (f > 0.15 && f < 0.85 && k <= Math.ceil(dropLen * 0.5)) {
            markTree(ribX, ribY - (k >> 1), R_LEAF[6]);
          }
        }
      }
    }

    // Stamp outline + filled pixels, then clear bounding rect
    for (let y = tMinY - 1; y <= tMaxY + 1; y++) {
      for (let x = tMinX - 1; x <= tMaxX + 1; x++) {
        const i = y * S + x;
        if (treeOcc[i]) {
          data[i] = treeCol[i];
        } else if (treeOcc[i - 1] || treeOcc[i + 1] || treeOcc[i - S] || treeOcc[i + S]) {
          data[i] = OUT;
        }
      }
    }
    for (let y = tMinY; y <= tMaxY; y++) {
      treeOcc.fill(0, y * S + tMinX, y * S + tMaxX + 1);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oasis_spring_hi;
},
function(){
const crystal_cave_hi = (() => {
  // 水晶の洞窟 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_ROCK = makeRamp(["#1a1426", "#2c223c", "#423458", "#594872", "#74628e"], 10);
  const R_GLOW = makeRamp(["#0c0c20", "#162452", "#28508c", "#4e92d4", "#98dcff"], 12);
  const R_BL = makeRamp(["#163886", "#2c6ed2", "#58b0f6", "#a8e6ff", "#ffffff"], 10);
  const R_PU = makeRamp(["#3e197a", "#6e32ba", "#a45cf0", "#dca6ff", "#ffffff"], 10);
  const OUT = hex("#100a1a"), WHITE = hex("#ffffff");

  const cx = 82, cy = 84;
  function inRock(x, y) {
    if (y > 134 || y < 24) return false;
    const nx = (x - cx) / 57.5, ny = (y - cy) / 52.5;
    const bump = Math.sin(x * 0.11) * 0.08 + Math.cos(y * 0.13) * 0.08 + (snoise(x * 0.08, y * 0.08) - 0.5) * 0.12;
    const flatBase = y >= 114 && Math.abs(x - cx) < 56;
    return flatBase || (nx * nx + ny * ny + bump < 1.0);
  }
  function inOpening(x, y) {
    if (y > 124) return false;
    const nx = (x - cx) / 35.5, ny = (y - 91) / 38.0;
    return nx * nx + ny * ny + (snoise(x * 0.12, y * 0.12) - 0.5) * 0.08 < 1.0;
  }

  const base = new Uint32Array(S * S);
  const caveIdx = [];
  const caveDist = new Float32Array(S * S);

  for (let y = 22; y <= 136; y++) {
    for (let x = 20; x <= 144; x++) {
      if (!inRock(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !inRock(x - 1, y) || !inRock(x + 1, y) || !inRock(x, y - 1) || !inRock(x, y + 1);
      if (edge) { base[i] = OUT; continue; }
      if (inOpening(x, y)) {
        caveIdx.push(i);
        caveDist[i] = Math.hypot((x - cx) / 35, (y - 96) / 34);
        base[i] = R_GLOW[0];
      } else {
        const inner = inOpening(x - 1, y) || inOpening(x + 1, y) || inOpening(x, y - 1) || inOpening(x, y + 1);
        if (inner) { base[i] = OUT; continue; }
        const n = snoise(x * 0.09, y * 0.11);
        const strata = Math.sin(x * 0.09 + y * 0.15 + n * 2.2) * 0.24;
        const lit = clamp(0.46 + (y < 60 ? 0.22 : y > 118 ? -0.26 : 0) + strata + (n - 0.5) * 0.22, 0, 1);
        base[i] = R_ROCK[clamp((lit * 9 + (dit - 0.5) * 0.45) | 0, 0, 9)];
      }
    }
  }

  // Faceted crystal cluster geometry precomputed
  const crystals = [
    [54, 118, 30, 64, 10, false, 0],
    [58, 121, 45, 86, 7.5, true, 1],
    [109, 118, 132, 70, 10, true, 2],
    [104, 121, 118, 89, 7.5, false, 3],
    [68, 52, 76, 75, 7, false, 4],
    [97, 52, 89, 73, 7, true, 5],
    [38, 101, 56, 94, 6, true, 6],
    [125, 104, 108, 97, 5.5, false, 7]
  ];

  // Rasterize each crystal once: store pixel indices + along(tA) + base shaded color
  const crystalData = crystals.map(([bx, by, tx, ty, hw, isPurp, order]) => {
    const vx = tx - bx, vy = ty - by, len = Math.hypot(vx, vy);
    const nx = -vy / len, ny = vx / len;
    const ramp = isPurp ? R_PU : R_BL;
    const pts = [];
    const minX = Math.floor(Math.min(bx, tx) - hw - 3), maxX = Math.ceil(Math.max(bx, tx) + hw + 3);
    const minY = Math.floor(Math.min(by, ty) - hw - 3), maxY = Math.ceil(Math.max(by, ty) + hw + 3);
    const mask = new Set();
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - bx, py = y - by;
        const along = (px * vx + py * vy) / len;
        if (along < 0 || along > len) continue;
        const side = px * nx + py * ny;
        const tA = along / len;
        const wH = tA < 0.7 ? hw : hw * (1 - (tA - 0.7) / 0.3);
        if (Math.abs(side) > wH) continue;
        const facet = side < -hw * 0.25 ? 0.78 : side > hw * 0.28 ? 0.22 : 0.56;
        const ridge = Math.abs(side) < 1.3;
        const col = ramp[clamp(((facet + tA * 0.14) * 8) | 0, 0, 8)];
        pts.push([y * S + x, tA, col, ridge]);
        mask.add(y * S + x);
      }
    }
    const outline = [];
    for (const [idx] of pts) {
      for (const d of [-1, 1, -S, S]) {
        const ni = idx + d;
        if (!mask.has(ni)) outline.push(ni);
      }
    }
    return { pts, outline, order, hiCol: ramp[7] };
  });

  const caveLen = caveIdx.length;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = 0.55 + 0.45 * Math.sin(ph);
    data.set(base);

    // Pulsing bioluminescent cavern recess
    for (let k = 0; k < caveLen; k++) {
      const i = caveIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const v = clamp((1 - caveDist[i] * 0.92) * (0.48 + glow * 0.52), 0, 1);
      data[i] = R_GLOW[clamp((v * 11 + (dit - 0.5) * 0.48) | 0, 0, 11)];
    }

    // Faceted crystals with traveling white ridge gleams
    for (const cr of crystalData) {
      const localT = ((t + cr.order * 6) % N) / N;
      const pulseT = localT < 0.42 ? localT / 0.42 : -1;
      for (let k = 0; k < cr.outline.length; k++) data[cr.outline[k]] = OUT;
      for (let k = 0; k < cr.pts.length; k++) {
        const [idx, tA, col, ridge] = cr.pts[k];
        if (ridge) {
          const d = Math.abs(tA - pulseT);
          data[idx] = d < 0.14 ? WHITE : d < 0.24 ? cr.hiCol : cr.hiCol;
        } else {
          data[idx] = Math.abs(tA - pulseT) < 0.08 ? cr.hiCol : col;
        }
      }
    }

    // Shimmering reflected floor spots inside cavern
    const fc = glow > 0.45 ? R_GLOW[10] : R_GLOW[7];
    data[114 * S + 76] = fc; data[114 * S + 77] = WHITE; data[115 * S + 77] = fc;
    data[116 * S + 88] = fc; data[116 * S + 89] = fc;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_cave_hi;
},
function(){
const dungeon_stairs_down_hi = (() => {
  // ダンジョンの下り階段 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRGB(c, r2, g2, b2, amt) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((r + (r2 - r) * amt + 0.5) | 0) | (((g + (g2 - g) * amt + 0.5) | 0) << 8) | (((b + (b2 - b) * amt + 0.5) | 0) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      const a = cs[j], b = cs[j + 1];
      out[i] = mixRGB(a, b & 255, (b >> 8) & 255, (b >> 16) & 255, f - j);
    }
    return out;
  }

  const R_ST = makeRamp(["#3e3c4a", "#585666", "#747282", "#9290a0", "#b2b0be"], 10);
  const R_PIT = makeRamp(["#0e0a16", "#1f1928", "#342d3e", "#4f4658", "#6f6476"], 10);
  const OUT = hex("#16121e"), TORCH_R = hex("#d84c18"), TORCH_O = hex("#f8942a"), TORCH_Y = hex("#ffe060"), TORCH_W = hex("#fffac8");
  const IRON_D = hex("#262430"), IRON_H = hex("#5a586a");

  const X0 = 18, X1 = 145, TY0 = 24, TY1 = 112, SY1 = 138;
  const PX0 = 44, PX1 = 119, PY0 = 38, PY1 = 100;
  const tx = 34, ty = 48;

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const base = new Uint32Array(S * S);
  const litIdx = [];
  const litStr = [];

  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      const n = snoise(x * 0.14, y * 0.14);
      if (y <= TY1) {
        if (x >= PX0 && x <= PX1 && y >= PY0 && y <= PY1) {
          if (x === PX0 || x === PX1 || y === PY0 || y === PY1) { base[i] = OUT; continue; }
          const ry = y - PY0;
          if (x <= PX0 + 8 || x >= PX1 - 8) {
            const depth = ry / (PY1 - PY0);
            const mortar = (ry % 12 === 0);
            base[i] = mortar ? R_PIT[0] : R_PIT[clamp(((1 - depth * 0.85) * 8 + (n - 0.5) * 0.8) | 0, 1, 8)];
            if (x < PX0 + 10 && ry < 36) {
              const dist = Math.hypot(x - tx, y - ty);
              if (dist < 58) { litIdx.push(i); litStr.push(clamp((1 - dist / 58) * 0.72, 0, 1)); }
            }
          } else {
            const stepIdx = (ry / 10) | 0;
            const inStep = ry % 10;
            if (stepIdx >= 5) {
              base[i] = OUT;
            } else {
              const baseVal = 0.86 - stepIdx * 0.19;
              let sv = inStep === 9 ? 0.06 : inStep === 0 ? baseVal + 0.12 : baseVal + (n - 0.5) * 0.14;
              base[i] = R_PIT[clamp((sv * 9 + (dit - 0.5) * 0.4) | 0, 0, 9)];
              if (stepIdx < 3) {
                const dist = Math.hypot(x - tx, y - ty);
                if (dist < 62) { litIdx.push(i); litStr.push(clamp((1 - dist / 62) * (0.78 - stepIdx * 0.14), 0, 1)); }
              }
            }
          }
        } else {
          const seam = ((x % 28 === 0) || (y % 26 === 0));
          let sv = seam ? 0.12 : 0.56 + (n - 0.5) * 0.24;
          if (y <= TY0 + 3 || y >= TY1 - 2 || (y >= PY1 + 1 && y <= PY1 + 3 && x >= PX0 && x <= PX1)) sv = 0.82;
          base[i] = R_ST[clamp((sv * 9 + (dit - 0.5) * 0.42) | 0, 0, 9)];
          const dist = Math.hypot(x - tx, y - ty);
          if (dist < 50) { litIdx.push(i); litStr.push(clamp((1 - dist / 50) * 0.56, 0, 1)); }
        }
      } else {
        const dy = y - TY1;
        const seam = dy <= 2 || dy === 12 || (x % 32 === 0);
        base[i] = seam ? R_ST[0] : R_ST[clamp(((0.45 - dy / 46 + (n - 0.5) * 0.24) * 9 + (dit - 0.5) * 0.4) | 0, 0, 6)];
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  const litLen = litIdx.length;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flick = 0.80 + Math.sin(ph * 3) * 0.14 + Math.cos(ph * 5) * 0.08;
    data.set(base);

    // Warm flickering torchlight wash over floor and top 3 steps
    for (let k = 0; k < litLen; k++) {
      const i = litIdx[k];
      data[i] = mixRGB(data[i], 255, 162, 62, litStr[k] * flick * 0.68);
    }

    // Wall iron sconce
    for (let dy = 3; dy <= 12; dy++) {
      plot(tx - 1, ty + dy, IRON_H); plot(tx, ty + dy, IRON_D); plot(tx + 1, ty + dy, OUT);
    }
    for (let dx = -3; dx <= 3; dx++) plot(tx + dx, ty + 3, Math.abs(dx) === 3 ? OUT : IRON_H);
    for (let dx = -2; dx <= 2; dx++) plot(tx + dx, ty + 4, IRON_D);

    // Animated torch flame
    const sway = Math.round(Math.sin(ph * 4) * 1.8);
    for (let dy = -9; dy <= 2; dy++) {
      const f = (dy + 9) / 11;
      const hw = dy < -6 ? 1 : dy < -2 ? 2.5 : 3.5;
      const ox = dy < -2 ? Math.round(sway * (1 - f)) : 0;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const dist = Math.hypot(dx / hw, (dy + 1) / 7);
        const col = dist < 0.36 ? TORCH_W : dist < 0.62 ? TORCH_Y : dist < 0.86 ? TORCH_O : TORCH_R;
        plot(tx + dx + ox, ty + dy, col);
      }
    }
    // Rising spark
    const et = (t + 5) % 16;
    if (et < 11) {
      plot(tx + sway + Math.round(Math.sin(et) * 1.5), ty - 10 - et, et < 6 ? TORCH_Y : TORCH_O);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_stairs_down_hi;
},
function(){
const dungeon_stairs_up_hi = (() => {
  // ダンジョンの上り階段 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRGB(c, r2, g2, b2, amt) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((r + (r2 - r) * amt + 0.5) | 0) | (((g + (g2 - g) * amt + 0.5) | 0) << 8) | (((b + (b2 - b) * amt + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      const a = cs[j], b = cs[j + 1];
      out[i] = mixRGB(a, b & 255, (b >> 8) & 255, (b >> 16) & 255, f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const R_WALL = makeRamp(["#343642", "#4e5060", "#6b6f82", "#8e92a6", "#b2b6c6"], 10);
  const R_STEP = makeRamp(["#424656", "#64697c", "#8b92a6", "#b8c0d2", "#e4edf8", "#fffef2"], 12);
  const OUT = hex("#181822"), SUN_W = hex("#fffef2"), SUN_L = hex("#e2ecf6");

  const X0 = 18, X1 = 145, Y0 = 24, Y1 = 140;
  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const tl = (x - X0) + (y - Y0), tr = (X1 - x) + (y - Y0);
    const bl = (x - X0) + (Y1 - y), br = (X1 - x) + (Y1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const base = new Uint32Array(S * S);
  const beamIdx = [];
  const beamStr = [];

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      const n = snoise(x * 0.14, y * 0.14);
      const inShaft = x >= 50 && x <= 113 && y >= 33 && y <= 122;
      if (inShaft) {
        if (x === 50 || x === 113) { base[i] = OUT; continue; }
        if (y < 48) {
          base[i] = y < 41 ? SUN_W : SUN_L;
        } else {
          const ry = y - 48;
          const stepIdx = (ry / 14) | 0;
          const inS = ry % 14;
          const topLit = 1 - stepIdx / 5.5;
          let v = inS >= 12 ? 0.10 : inS <= 1 ? topLit * 0.92 + 0.08 : topLit * 0.72 + (n - 0.5) * 0.12;
          base[i] = R_STEP[clamp((v * 11 + (dit - 0.5) * 0.38) | 0, 0, 11)];
        }
        const beamC = 76 + (y - 36) * 0.28;
        const beamW = 20.5 + (y - 36) * 0.15;
        const bd = Math.abs(x - beamC);
        if (bd < beamW && y >= 36) {
          const str = clamp((1 - bd / beamW) * (1 - (y - 36) / 114) * 0.62, 0, 0.85);
          beamIdx.push(i);
          beamStr.push(str);
        }
      } else {
        const row = ((y - Y0) / 14) | 0;
        const off = (row & 1) ? 12 : 0;
        const mortar = ((y - Y0) % 14 === 0) || ((x + off) % 24 === 0);
        let v = mortar ? 0.06 : 0.54 + (n - 0.5) * 0.24;
        if (x === 49 || x === 114) v = 0.88;
        if (y >= 123) v = (y === 123 || mortar) ? 0.14 : 0.48 + (n - 0.5) * 0.16;
        if (y <= Y0 + 2 || y >= Y1 - 2) v = 0.24;
        base[i] = R_WALL[clamp((v * 9 + (dit - 0.5) * 0.42) | 0, 0, 9)];
      }
    }
  }

  const motes = [
    [68, 48, 0], [82, 62, 10], [64, 80, 22], [94, 72, 32],
    [76, 94, 40], [88, 52, 16], [70, 106, 6], [98, 86, 28]
  ];
  const beamLen = beamIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.84 + Math.sin(ph) * 0.16;
    data.set(base);

    // Diagonal opaque-dithered daylight beam
    for (let k = 0; k < beamLen; k++) {
      const i = beamIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const s = beamStr[k] * pulse;
      if (s > 0.14 || dit < s * 2.5) {
        data[i] = mixRGB(data[i], 255, 254, 240, s);
      }
    }

    // Drifting bright dust motes floating inside light shaft
    for (const [mx, my, delay] of motes) {
      const mt = (t + delay) % N;
      const py = Math.round(my - (mt / N) * 24 + 12);
      const px = Math.round(mx + Math.sin(ph + delay) * 4.0);
      if (px >= 54 && px <= 109 && py >= 40 && py <= 118) {
        const bright = (mt % 16) < 10;
        const c = bright ? SUN_W : SUN_L;
        plot(px, py, c); plot(px + 1, py, c); plot(px, py + 1, SUN_L);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeon_stairs_up_hi;
}
]);
