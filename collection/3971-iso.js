window.pixelBatch("3971-iso",[
function(){
const risotto_mushroom_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [44, 28, 18],      // 1 outline
    [206, 174, 108],   // 2 risotto cream deep
    [238, 214, 152],   // 3 risotto golden cream
    [252, 238, 194],   // 4 risotto light grain
    [255, 252, 232],   // 5 glossy sheen / white steam
    [98, 58, 34],      // 6 mushroom deep seared
    [152, 98, 58],     // 7 mushroom roasted brown
    [206, 162, 118],   // 8 mushroom pale stem/slice
    [42, 128, 42],     // 9 parsley deep
    [94, 192, 68],     // 10 parsley bright
    [226, 236, 246],   // 11 steam cool edge
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 50;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawMushroomSlice(mu, mv, mh, yaw) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    for (let lv = -4.8; lv <= 4.8; lv += 0.45) {
      for (let lu = -5.6; lu <= 5.6; lu += 0.45) {
        const inCap = lv <= 0.5 && (lu * lu) / 31 + (lv * lv) / 18 <= 1.0;
        const inStem = lv > 0.5 && lv <= 4.6 && Math.abs(lu) <= 2.1;
        if (!inCap && !inStem) continue;
        const u = mu + lu * cs - lv * sn;
        const v = mv + lu * sn + lv * cs;
        let c = 8;
        if (inCap) c = lv < -2.3 || Math.abs(lu) > 3.6 ? 6 : lv < -0.9 ? 7 : 8;
        else c = lu > 0.9 || lv > 3.6 ? 7 : 8;
        isoPx(u, v, mh + 1.4, c);
        isoPx(u, v, mh + 0.5, 6);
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenSX = 20 + (t / N) * 40;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // Creamy pale-golden 3D dome mound of risotto (NO plate!)
    const R = 21.5;
    function moundH(u, v) {
      const d = Math.hypot(u, v) / R;
      if (d >= 1.0) return 0;
      return Math.pow(Math.max(0, 1 - d * d), 0.72) * 13.5;
    }
    for (let v = -R; v <= R; v += 0.45) {
      for (let u = -R; u <= R; u += 0.45) {
        const d = Math.hypot(u, v) / R;
        if (d > 1.0) continue;
        const h = moundH(u, v);
        const grain = Math.sin(u * 1.4 + v * 0.9) + Math.cos(v * 1.5 - u * 0.6);
        let c = 3;
        if (d > 0.80 && u + v > 0 || u - v > 13) c = 2;
        else if (grain > 0.7 || u + v < -9) c = 4;
        const sx = CX + u - v;
        if (Math.abs(sx - sheenSX) < 1.6 && h > 5.0 && grain > 0.45) c = 5;
        isoPx(u, v, h, c);
        if (d > 0.92) isoPx(u, v, 0, 2);
      }
    }

    // Sautéed brown sliced mushrooms sitting cleanly ON TOP of risotto mound
    for (const [mu, mv, yaw] of [[-9, -3, -0.45], [9, -2, 0.52], [0, -1, 0.12], [-4, 8, -0.2], [6, 7, 0.38]]) {
      drawMushroomSlice(mu, mv, moundH(mu, mv) + 0.9, yaw);
    }

    // Finely chopped green parsley garnish on surface
    for (const [hu, hv] of [[0, 5], [-12, 5], [12, 3], [-5, -10], [5, -9], [-1, 13], [8, 12], [-10, -8]]) {
      const hh = moundH(hu, hv) + 1.8;
      isoPx(hu, hv, hh, 10);
      isoPx(hu + 0.8, hv, hh, 9);
    }

    // Two gentle white steam wisps rising upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 32 + i * 16;
      for (let j = 0; j < 13; j++) {
        const p = ((t / N) + i * 0.5 + j / 18) % 1;
        const y = 26 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.9);
        if (y < 8) continue;
        fpx(x, y, j > 9 ? 11 : 5);
        if (j % 3 === 0) fpx(x + 1, y, 11);
      }
    }

    flush();
    return canvas;
  };
})();
return risotto_mushroom_iso;
},
function(){
const biryani_plate_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [42, 22, 16],      // 1 outline
    [255, 255, 255],   // 2 basmati white / egg white / steam
    [224, 226, 232],   // 3 white rice shade
    [250, 206, 56],    // 4 saffron yellow rice / yolk
    [214, 154, 24],    // 5 saffron deep shade
    [244, 118, 34],    // 6 spiced orange rice
    [194, 72, 22],     // 7 spiced orange shade
    [138, 52, 22],     // 8 roast chicken deep skin
    [192, 88, 34],     // 9 roast chicken glossy amber
    [238, 148, 66],    // 10 roast chicken highlight
    [34, 118, 42],     // 11 herb deep green
    [88, 188, 66],     // 12 herb bright green
    [226, 236, 246],   // 13 steam cool edge
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 52;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Fluffy 3D three-color spiced biryani rice mound (NO plate!)
    const R = 21.5;
    function riceH(u, v) {
      const d = Math.hypot(u, v) / R;
      if (d >= 1.0) return 0;
      return Math.pow(Math.max(0, 1 - d * d), 0.65) * 14.2 + 0.7 * Math.sin(u * 0.45) * Math.cos(v * 0.45);
    }
    for (let v = -R; v <= R; v += 0.45) {
      for (let u = -R; u <= R; u += 0.45) {
        const d = Math.hypot(u, v) / R;
        if (d > 1.0) continue;
        const h = riceH(u, v);
        const wave = Math.sin(u * 0.25 + v * 0.22);
        const grain = ((Math.round(u * 2) + Math.round(v * 4)) & 3) === 0;
        const shaded = h < 4.0 || u - v > 12;
        let c;
        if (wave < -0.3) c = (grain || shaded) ? 7 : 6;
        else if (wave > 0.25) c = (grain || shaded) ? 5 : 4;
        else c = (grain || shaded) ? 3 : 2;
        isoPx(u, v, h, c);
        if (d > 0.92) isoPx(u, v, 0, shaded ? 7 : 5);
      }
    }

    // 2. Caramelized roasted chicken drumstick sitting clearly ON the front-left slope!
    const cU = -7, cV = 9, cH = riceH(cU, cV) + 3.0;
    for (let dh = -4.2; dh <= 4.2; dh += 0.45) {
      for (let dv = -4.6; dv <= 4.6; dv += 0.45) {
        for (let du = -6.8; du <= 6.8; du += 0.45) {
          const d = (du * du) / 46 + (dv * dv) / 21 + (dh * dh) / 17.5;
          if (d <= 1.0 && d >= 0.55) {
            isoPx(cU + du, cV + dv, cH + dh, dh < -1.2 || du - dv > 3.5 ? 8 : (dh > 1.8 && du < -1 ? 10 : 9));
          }
        }
      }
    }
    for (let s = 0; s <= 4.8; s += 0.45) {
      isoPx(cU - 6.5 - s, cV + 2.5 + s * 0.5, cH - 1.2, 2);
      isoPx(cU - 6.5 - s, cV + 2.5 + s * 0.5, cH - 2.1, 3);
    }
    if (Math.sin(ph) > 0.1) {
      isoPx(cU - 2, cV - 1, cH + 4.4, 2);
      isoPx(cU - 1, cV - 1, cH + 4.4, 10);
    }

    // 3. Halved boiled egg resting prominently ON the front-right slope!
    const eU = 8.5, eV = 4.5, eH = riceH(eU, eV) + 1.8;
    for (let dv = -5.5; dv <= 5.5; dv += 0.45) {
      for (let du = -4.6; du <= 4.6; du += 0.45) {
        const d = (du * du) / 21 + (dv * dv) / 30;
        if (d <= 1.0) isoPx(eU + du, eV + dv, eH + (1 - d) * 2.2, d > 0.8 && du + dv > 0 ? 3 : 2);
      }
    }
    for (let dv = -3.0; dv <= 3.0; dv += 0.45) {
      for (let du = -2.8; du <= 2.8; du += 0.45) {
        const d = Math.hypot(du, dv) / 2.9;
        if (d <= 1.0) isoPx(eU + du, eV + dv, eH + 2.2 + (1 - d * d) * 1.6, du - dv > 1.0 ? 5 : 4);
      }
    }
    isoPx(eU - 0.8, eV - 0.8, eH + 3.8, 2);

    // 4. Fresh green mint & cilantro herb sprigs crowning mound
    for (const [lu, lv] of [[-2, -4], [2, -5], [0, 0], [10, -8], [-10, -5]]) {
      const lh = riceH(lu, lv) + 1.6;
      for (let du = -2.4; du <= 2.4; du += 0.45) {
        for (let dv = -1.8; dv <= 1.8; dv += 0.45) {
          if (Math.abs(du) + Math.abs(dv) <= 2.8) isoPx(lu + du, lv + dv, lh, du + dv > 0.8 ? 11 : 12);
        }
      }
    }

    // 5. Aromatic white steam wisps curling gently upward
    for (let i = 0; i < 3; i++) {
      const sx0 = 28 + i * 12;
      for (let j = 0; j < 13; j++) {
        const p = ((t / N) + i * 0.34 + j / 19) % 1;
        const y = (i === 1 ? 22 : 27) - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.52) * 1.9);
        if (y < 7) continue;
        fpx(x, y, j > 9 ? 13 : 2);
      }
    }

    flush();
    return canvas;
  };
})();
return biryani_plate_iso;
},
function(){
const croffle_plate_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [44, 22, 14],      // 1 outline
    [122, 54, 18],     // 2 waffle pocket deep
    [176, 92, 32],     // 3 croffle golden brown
    [224, 144, 58],    // 4 croffle crisp amber
    [248, 194, 102],   // 5 flaky crust highlight
    [255, 255, 255],   // 6 whipped cream / glint
    [222, 226, 238],   // 7 whipped cream shade
    [194, 114, 16],    // 8 maple syrup deep amber
    [246, 174, 34],    // 9 maple syrup liquid gold
    [255, 228, 108],   // 10 syrup bright highlight
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 52;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dripStretch = (Math.sin(ph) * 0.5 + 0.5) * 3.8;
    grid.fill(0);
    zbuf.fill(-1e9);

    const ru = 25.0, rv = 16.5, hTop = 12.0;

    // 1. Thick flaky laminated oval croffle body (NO plate or fork!)
    for (let v = -rv; v <= rv; v += 0.44) {
      for (let u = -ru; u <= ru; u += 0.44) {
        const d = (u * u) / (ru * ru) + (v * v) / (rv * rv);
        if (d > 1.0) continue;
        // Top waffle pocket grid!
        const cu = ((u + 120) % 6.8);
        const cv = ((v + 120) % 6.8);
        const inPocket = cu > 1.5 && cu < 5.3 && cv > 1.5 && cv < 5.3 && d < 0.88;
        const h = inPocket ? hTop - 1.8 : hTop;
        let c = 4;
        if (inPocket) c = (cu < 3.0 || cv < 3.0) ? 2 : 3;
        else if (u < 4 && v < 2) c = 5;
        else if (d > 0.85 && u + v > 2) c = 3;
        isoPx(u, v, h, c);
        // Outer flaky layered side wall
        if (d > 0.90) {
          for (let lh = 0; lh < hTop; lh += 0.45) {
            const stripe = (Math.round(lh * 1.5) & 1) === 0;
            isoPx(u, v, lh, (u - v > 8 || lh < 2.0) ? 2 : stripe ? 3 : 4);
          }
        }
      }
    }

    // 2. Glossy golden maple syrup pooling on top & dripping smoothly down front-left edge
    for (let v = -8.5; v <= 14.5; v += 0.44) {
      for (let u = -12.5; u <= 12.5; u += 0.44) {
        if ((u * u) / 145 + (v * v) / 90 <= 1.0) {
          let c = 9;
          if (u + v > 7) c = 8;
          else if (u < -2 && v < 0) c = 10;
          isoPx(u, v, hTop + 0.55, c);
        }
      }
    }
    const drips = [
      { u: -8.5, h: 6.0 },
      { u: -1.0, h: 7.5 + dripStretch },
      { u: 6.5, h: 6.5 },
    ];
    for (const d of drips) {
      const edgeV = Math.sqrt(Math.max(0, 1 - (d.u * d.u) / (ru * ru))) * rv + 0.4;
      for (let k = 0; k <= d.h; k += 0.44) {
        const w = k > d.h - 1.2 ? 1.0 : 2.1;
        for (let wu = -w; wu <= w; wu += 0.44) {
          let c = 9;
          if (wu > w - 0.6 || k > d.h - 0.8) c = 8;
          else if (wu < -0.6 && k < d.h - 1.5) c = 10;
          isoPx(d.u + wu, edgeV, hTop - k, c);
        }
      }
      if (d.u === -1.0) isoPx(d.u - 0.6, edgeV + 0.2, hTop - d.h + 1.4, 6);
    }

    // 3. Tall swirled pure-white whipped cream puff crowning the croffle
    const tiers = [
      { h0: hTop + 0.4, r: 10.0, ht: 6.5 },
      { h0: hTop + 5.8, r: 7.4, ht: 6.0 },
      { h0: hTop + 10.8, r: 4.6, ht: 5.2 },
    ];
    for (const tr of tiers) {
      for (let dh = 0; dh <= tr.ht; dh += 0.44) {
        const rad = tr.r * Math.sqrt(Math.max(0.08, 1 - Math.pow(dh / tr.ht, 1.8) * 0.72));
        for (let a = 0; a < Math.PI * 2; a += 0.05) {
          const u = Math.cos(a) * rad, v = Math.sin(a) * rad;
          isoPx(u, v, tr.h0 + dh, u - v > rad * 0.35 || dh < 1.0 ? 7 : 6);
        }
      }
    }
    isoPx(0, 0, hTop + 16.6, 6);
    isoPx(0.5, 0, hTop + 17.6, 6);
    isoPx(0.8, 0.5, hTop + 18.4, 6);

    // Glossy glint sweeping across syrup pool
    const gu = -9 + (t / N) * 18;
    isoPx(gu, 4.5, hTop + 0.9, 6);
    isoPx(gu + 0.9, 4.5, hTop + 0.9, 10);

    flush();
    return canvas;
  };
})();
return croffle_plate_iso;
},
function(){
const opera_cake_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 14, 16],      // 1 outline
    [42, 22, 20],      // 2 mirror glaze deepest dark choco
    [68, 36, 30],      // 3 dark chocolate ganache
    [118, 68, 42],     // 4 coffee buttercream brown
    [168, 114, 68],    // 5 coffee cream light
    [224, 184, 122],   // 6 almond joconde sponge
    [194, 146, 86],    // 7 sponge shade
    [255, 255, 255],   // 8 pure mirror white sheen
    [176, 194, 212],   // 9 cool mirror reflection edge
    [214, 152, 28],    // 10 gold leaf deep
    [255, 218, 72],    // 11 gold leaf bright
    [255, 250, 178],   // 12 gold sparkle glint
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 52;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = -18 + (t / N) * 70;
    grid.fill(0);
    zbuf.fill(-1e9);

    const layers = [
      { h: 3.1, cL: 6, cR: 7 }, // bottom sponge base
      { h: 3.1, cL: 3, cR: 2 }, // chocolate ganache
      { h: 3.1, cL: 5, cR: 4 }, // coffee buttercream
      { h: 3.1, cL: 6, cR: 7 }, // sponge
      { h: 3.1, cL: 3, cR: 2 }, // chocolate ganache
      { h: 3.1, cL: 5, cR: 4 }, // coffee buttercream
      { h: 3.1, cL: 6, cR: 7 }, // sponge
      { h: 2.7, cL: 2, cR: 2 }, // top mirror glaze lip
    ];
    const u0 = -19, w = 38, v0 = -12, d = 24, totalH = 24.4;

    // 1. Front-left layered face (+v = v0 + d)
    for (let lu = 0; lu <= w; lu += 0.42) {
      let acc = 0;
      for (const l of layers) {
        for (let k = 0; k < l.h; k += 0.42) {
          let c = l.cL;
          if (l.cL === 6 && ((Math.round(lu * 3 + acc + k)) & 7) === 0) c = 7;
          if (k < 0.6 && l.cL === 5) c = 4;
          isoPx(u0 + lu, v0 + d, acc + k, c);
        }
        acc += l.h;
      }
    }

    // 2. Right shaded layered face (+u = u0 + w)
    for (let lv = 0; lv <= d; lv += 0.42) {
      let acc = 0;
      for (const l of layers) {
        for (let k = 0; k < l.h; k += 0.42) {
          isoPx(u0 + w, v0 + lv, acc + k, lv > d - 0.6 ? 1 : l.cR);
        }
        acc += l.h;
      }
    }

    // 3. Glossy mirror dark-chocolate top face with travelling diagonal sheen!
    for (let lv = 0; lv <= d; lv += 0.42) {
      for (let lu = 0; lu <= w; lu += 0.42) {
        let c = 2;
        if (lv < 1.3 || lu < 1.3) c = 3;
        const diag = lu + lv * 1.4;
        const dist = Math.abs(diag - sheenPos);
        if (dist < 2.2) c = 8;
        else if (dist < 4.0) c = 9;
        isoPx(u0 + lu, v0 + lv, totalH, c);
      }
    }

    // 4. Delicate glittering gold leaf flake perched near center-top
    const gBright = t >= 10 && t <= 26;
    for (let dv = -2.8; dv <= 2.8; dv += 0.42) {
      for (let du = -3.8; du <= 3.8; du += 0.42) {
        if ((du * du) / 14 + (dv * dv) / 7 <= 1.0) {
          let c = 11;
          if (du > 1.2 || dv > 1.0) c = 10;
          if (gBright && du <= 0 && dv <= 0) c = 12;
          isoPx(du, dv, totalH + 0.5, c);
        }
      }
    }
    if (gBright && t >= 15 && t <= 23) {
      isoPx(0, 0, totalH + 3.8, 12);
      isoPx(0, 0, totalH + 2.6, 11);
      isoPx(-3.2, 0, totalH + 1.8, 12);
      isoPx(3.2, 0, totalH + 1.8, 8);
    }

    flush();
    return canvas;
  };
})();
return opera_cake_iso;
},
function(){
const sacher_torte_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 14, 18],      // 1 outline
    [46, 22, 20],      // 2 deep dark choco shade
    [76, 38, 30],      // 3 rich glossy choco main
    [118, 64, 46],     // 4 warm cocoa mid highlight
    [164, 96, 66],     // 5 chocolate specular rim
    [255, 255, 255],   // 6 pure white cream / shine
    [224, 228, 240],   // 7 whipped cream soft shade
    [186, 194, 214],   // 8 whipped cream deep crease
    [194, 108, 38],    // 9 subtle apricot glaze line
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 39, CY = 52;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = -14 + (t / N) * 56;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Triangular glossy chocolate Sacher torte wedge (NO plate!)
    // Tip at (-20, +6), fanning back-right along +u with curved crust edge
    const hTop = 22.0;
    for (let r = 0; r <= 39; r += 0.44) {
      const f = r / 39;
      const halfAng = 0.48;
      const a0 = -halfAng - 0.14, a1 = halfAng - 0.14;
      for (let a = a0; a <= a1; a += 0.022) {
        const u = -25 + Math.cos(a) * r;
        const v = 6 + Math.sin(a) * r;
        let c = 3;
        if (a > a1 - 0.1 || f > 0.88) c = 4;
        if (f > 0.94) c = 5;
        const diag = r * 1.1 + (a - a0) * 14;
        const dist = Math.abs(diag - sheenPos);
        if (dist < 2.0) c = 6;
        else if (dist < 3.6) c = 5;
        isoPx(u, v, hTop, c);

        if (f > 0.96) {
          for (let h = 0; h < hTop; h += 0.45) isoPx(u, v, h, h > hTop - 2.2 ? 3 : 2);
        }
        if (a > a1 - 0.03) {
          for (let h = 0; h < hTop; h += 0.45) {
            let fc = 2;
            if (h > hTop - 2.4) fc = 4;
            else if (h > 9.6 && h < 11.8) fc = 9;
            else if (Math.abs(r - sheenPos * 0.85) < 2.0 && h > 2.5 && h < hTop - 3) fc = 4;
            else if (f < 0.15) fc = 3;
            isoPx(u, v, h, fc);
          }
          isoPx(u, v, hTop - 0.4, 1);
        }
      }
    }

    const wu = 19, wv = 12;
    const tiers = [
      { h0: 0, r: 9.2, ht: 6.2 },
      { h0: 5.0, r: 6.6, ht: 5.4 },
      { h0: 9.4, r: 3.9, ht: 4.8 },
    ];
    for (const tr of tiers) {
      for (let dh = 0; dh <= tr.ht; dh += 0.44) {
        const rad = tr.r * Math.sqrt(Math.max(0.08, 1 - Math.pow(dh / tr.ht, 1.8) * 0.72));
        for (let a = 0; a < Math.PI * 2; a += 0.06) {
          const u = Math.cos(a) * rad, v = Math.sin(a) * rad;
          isoPx(wu + u, wv + v, tr.h0 + dh, u - v > rad * 0.35 || dh < 1.0 ? 8 : (dh < 2.2 ? 7 : 6));
        }
      }
    }
    isoPx(wu, wv, 13.0, 6);
    isoPx(wu + 0.5, wv, 13.8, 6);

    flush();
    return canvas;
  };
})();
return sacher_torte_iso;
},
function(){
const panna_cotta_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [44, 18, 28],      // 1 deep plum outline
    [255, 255, 255],   // 2 creamy pure white / glint
    [232, 232, 240],   // 3 panna cotta soft shade
    [194, 198, 216],   // 4 panna cotta deep bottom shade
    [154, 16, 42],     // 5 berry sauce deep crimson
    [214, 28, 62],     // 6 berry sauce vivid red
    [252, 92, 114],    // 7 berry sauce glossy highlight
    [32, 118, 46],     // 8 mint leaf deep green
    [82, 188, 72],     // 9 mint leaf bright green
    [144, 232, 118],   // 10 mint highlight
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 58;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function drawMintLeaf(bu, bv, bh, dir) {
    for (let t = 0; t <= 7.5; t += 0.45) {
      const w = 3.2 * Math.sin((t / 7.5) * Math.PI);
      for (let s = -w; s <= w; s += 0.45) {
        const u = bu + t * dir;
        const v = bv + s;
        const arch = Math.sin((t / 7.5) * Math.PI) * 3.0;
        isoPx(u, v, bh + arch, Math.abs(s) > w - 0.8 ? 8 : Math.abs(s) < 0.6 ? 10 : 9);
      }
    }
  }

  function drawBerry(bu, bv, bh, r) {
    for (let dh = -r; dh <= r; dh += 0.5) {
      for (let dv = -r; dv <= r; dv += 0.5) {
        for (let du = -r; du <= r; du += 0.5) {
          const d = Math.hypot(du, dv, dh);
          if (d > r || d < r - 1.2) continue;
          let c = dh < -1.0 || du - dv > 1.8 ? 5 : d < 0.65 * r ? 7 : 6;
          if (du < -1.2 && dv < -0.5 && dh > 1.4) c = 2;
          isoPx(bu + du, bv + dv, bh + dh, c);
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wobble = Math.sin(ph * 2) * Math.exp(-0.2 * (t % 18) / 18) * 2.1;
    const squash = Math.sin(ph * 2) * 0.8;
    grid.fill(0);
    zbuf.fill(-1e9);

    const H = 26.0 - squash;
    const rBot = 20.0, rTop = 14.5;

    // 1. Silky white tapered panna cotta frustum body (NO plate!)
    for (let h = 0; h <= H; h += 0.42) {
      const k = h / H;
      const shear = k * wobble;
      const r = rBot + (rTop - rBot) * k - (h < 2.2 ? (2.2 - h) * 0.8 : 0);
      for (let a = 0; a < Math.PI * 2; a += 0.025) {
        const u = shear + Math.cos(a) * r;
        const v = Math.sin(a) * r;
        const sx = u - v;
        let c = 2;
        if (sx > r * 0.65 || h < 1.8) c = 4;
        else if (sx > r * 0.22 || h < 3.6) c = 3;
        isoPx(u, v, h, c);
      }
    }
    // Top white disk cap
    for (let v = -rTop; v <= rTop; v += 0.45) {
      for (let u = -rTop; u <= rTop; u += 0.45) {
        if (u * u + v * v <= rTop * rTop) isoPx(wobble + u, v, H, 2);
      }
    }

    // 2. Glossy crimson berry sauce top pool & cascading organic drips!
    for (let v = -rTop - 0.5; v <= rTop + 0.5; v += 0.45) {
      for (let u = -rTop - 0.5; u <= rTop + 0.5; u += 0.45) {
        const d = Math.hypot(u, v) / (rTop + 0.2);
        if (d > 1.0) continue;
        isoPx(wobble + u, v, H + 0.5, d > 0.82 && u + v > 2 ? 5 : u - v < -4 ? 7 : 6);
      }
    }
    // Glossy specular arc on glaze
    isoPx(wobble - 6, -4, H + 0.9, 2);
    isoPx(wobble - 5, -4, H + 0.9, 2);
    isoPx(wobble - 4, -4, H + 0.9, 7);

    // 5 cascading berry sauce drips around visible front side
    const drips = [
      { ang: 0.25, len: 10 },
      { ang: 0.85, len: 16 },
      { ang: 1.45, len: 12 },
      { ang: 2.05, len: 17 },
      { ang: 2.65, len: 9 },
    ];
    for (const d of drips) {
      for (let k = 0; k <= d.len; k += 0.44) {
        const h = H - k;
        if (h < 2) continue;
        const frac = h / H;
        const r = rBot + (rTop - rBot) * frac + 0.45;
        const sh = frac * wobble;
        const da = k > d.len - 2.0 ? 0.08 : 0.14;
        for (let a = d.ang - da; a <= d.ang + da; a += 0.03) {
          const u = sh + Math.cos(a) * r;
          const v = Math.sin(a) * r;
          let c = 6;
          if (a > d.ang + da * 0.4 || k > d.len - 1.2) c = 5;
          else if (a < d.ang - da * 0.2 && k < d.len - 2) c = 7;
          if (k > d.len - 2.8 && k < d.len - 1.5 && Math.abs(a - d.ang) < 0.03) c = 2;
          isoPx(u, v, h, c);
        }
      }
    }

    // 3. Two vivid green mint leaves & two plump glossy red berries crowning top
    drawMintLeaf(wobble + 1.5, -1.0, H + 1.0, 1);
    drawMintLeaf(wobble - 2.0, -0.5, H + 1.0, -1);
    drawBerry(wobble - 2.5, 0.5, H + 3.8, 4.0);
    drawBerry(wobble + 3.5, 1.5, H + 3.2, 3.4);

    flush();
    return canvas;
  };
})();
return panna_cotta_iso;
},
function(){
const focaccia_bread_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [46, 26, 16],      // 1 outline
    [136, 72, 26],     // 2 deep golden crust / dimple
    [188, 114, 42],    // 3 golden crust shade
    [228, 162, 68],    // 4 warm focaccia top
    [248, 204, 114],   // 5 crust highlight
    [244, 218, 164],   // 6 fluffy bread crumb side
    [214, 174, 112],   // 7 crumb pore shade
    [255, 224, 68],    // 8 olive oil glistening pool
    [32, 98, 42],      // 9 rosemary deep green
    [76, 158, 62],     // 10 rosemary leaf bright
    [255, 255, 255],   // 11 salt crystal / glint / steam
    [226, 236, 246],   // 12 steam cool edge
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 46;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function rIn(x, y, w, d, r) {
    const dx = x < r ? r - x : x > w - r ? x - (w - r) : 0;
    const dy = y < r ? r - y : y > d - r ? y - (d - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  function drawRosemary(ru, rv, rh, ang) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let t = -5.5; t <= 5.5; t += 0.45) {
      const su = ru + t * cs, sv = rv + t * sn;
      isoPx(su, sv, rh + 0.5, 9);
      if (Math.abs(Math.round(t)) % 2 === 0 && t > -5 && t < 5) {
        for (const side of [-1, 1]) {
          for (let k = 0.8; k <= 2.6; k += 0.5) {
            isoPx(su + (k * 0.35) * cs - side * k * sn, sv + (k * 0.35) * sn + side * k * cs, rh + 0.8, k > 2 ? 10 : 9);
          }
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const oilShine = Math.floor(t / 12) % 4;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    const u0 = -19, v0 = -14, w = 38, d = 28, ht = 12.5, r = 3.6;

    // 1. Thick square/rectangular golden focaccia loaf with airy crumb sides (NO plate!)
    for (let lv = 0; lv <= d; lv += 0.45) {
      for (let lu = 0; lu <= w; lu += 0.45) {
        if (!rIn(lu, lv, w, d, r)) continue;
        // Golden baked top crust face
        let c = 4;
        if (lu < 2.2 || lv < 2.2) c = 5;
        else if (lu > w - 2.6 || lv > d - 2.6) c = 3;
        if (((Math.round(lu * 3) + Math.round(lv * 5)) & 31) === 0 && c === 4) c = 5;
        isoPx(u0 + lu, v0 + lv, ht, c);

        // Airy cream crumb side walls
        const fv = !rIn(lu, lv + 0.48, w, d, r);
        const fu = !rIn(lu + 0.48, lv, w, d, r);
        if (fv || fu) {
          for (let lh = 0; lh < ht; lh += 0.45) {
            const rightFace = fu && (!fv || lu > w - r * 0.9);
            let wc = rightFace ? 7 : 6;
            if (lh > ht - 2.0) wc = rightFace ? 2 : 3;
            else if (lh < 1.8) wc = 3;
            else if ((((Math.round(lu * 4 + lv * 3) + Math.round(lh * 5)) & 15) === 0)) wc = rightFace ? 2 : 7;
            isoPx(u0 + lu, v0 + lv, lh, wc);
          }
        }
      }
    }

    // 2. Signature pressed finger dimples glistening with olive oil pools
    const dimples = [
      [-11, -7], [0, -8], [11, -6],
      [-7, 1], [3, 0], [12, 3],
      [-12, 7], [-1, 8], [9, 9],
    ];
    dimples.forEach(([du, dv], idx) => {
      for (let oy = -2.2; oy <= 2.2; oy += 0.45) {
        for (let ox = -2.6; ox <= 2.6; ox += 0.45) {
          const dd = (ox * ox) / 6.8 + (oy * oy) / 4.8;
          if (dd <= 1.0) isoPx(du + ox, dv + oy, ht + (dd < 0.45 ? -0.3 : 0.15), dd < 0.48 ? 8 : (oy < 0 ? 2 : 3));
        }
      }
      if (idx % 4 === oilShine) isoPx(du - 0.6, dv, ht + 0.25, 11);
    });

    // Flaky white sea salt crystals
    for (const [su, sv] of [[-5, -9], [7, -9], [-2, -3], [10, -2], [-9, 4], [4, 5]]) {
      isoPx(su, sv, ht + 0.35, 11);
    }

    // Aromatic green rosemary sprigs
    drawRosemary(-9, -2, ht, -0.35);
    drawRosemary(9, 1, ht, 0.45);
    drawRosemary(0, 4, ht, -0.15);

    // 3. Thin warm white steam wisps curling gently upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 31 + i * 18;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.48 + j / 16) % 1;
        const y = 26 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.52) * 1.9);
        if (y < 8) continue;
        fpx(x, y, j > 7 ? 12 : 11);
      }
    }

    flush();
    return canvas;
  };
})();
return focaccia_bread_iso;
},
function(){
const kouign_amann_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [42, 18, 12],      // 1 outline
    [98, 38, 16],      // 2 deep caramelized amber
    [154, 68, 24],     // 3 rich caramel mid
    [206, 114, 38],    // 4 crisp golden fold
    [238, 162, 68],    // 5 flaky amber crest
    [255, 214, 122],   // 6 sugar-glass glint
    [255, 252, 232],   // 7 crisp diagonal shine white
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 49;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenDiag = -28 + (t / N) * 56;
    grid.fill(0);
    zbuf.fill(-1e9);

    const R = 21.0, H = 14.5;

    // 1. Pleated fluted caramelized round base wall
    for (let h = 0; h <= H; h += 0.44) {
      const k = h / H;
      const rBase = R * (0.86 + 0.14 * k);
      for (let a = 0; a < Math.PI * 2; a += 0.025) {
        const petal = 0.05 * Math.sin(a * 8 + 0.5);
        const r = rBase * (1 + petal);
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const sx = u - v;
        const pleat = Math.sin(a * 14) * 0.5;
        let c = pleat > 0.15 ? 3 : 2;
        if (h < 2.2 || sx > r * 0.5) c = 2;
        else if (sx < -r * 0.55 && pleat > 0.1) c = 4;
        isoPx(u, v, h, c);
      }
    }

    // 2. Top laminated petal-fold rosette surface gleaming with caramelized sugar!
    for (let v = -R - 2; v <= R + 2; v += 0.44) {
      for (let u = -R - 2; u <= R + 2; u += 0.44) {
        const ang = Math.atan2(v, u);
        const petalBump = 0.05 * Math.sin(ang * 8 + 0.5);
        const d = Math.hypot(u, v) / R;
        if (d > 1.0 + petalBump) continue;
        const spiral = Math.sin(d * 18 - ang * 4) + 0.45 * Math.sin(d * 34 + ang * 8);
        const rimDark = d > 0.88 ? -0.45 : 0;
        const light = -(u + v) / R * 0.25 + spiral * 0.5 + rimDark;
        const bumpH = spiral * 0.9 + (d < 0.18 ? -1.4 : 0);
        let c = 3;
        if (light > 0.72) c = 6;
        else if (light > 0.30) c = 5;
        else if (light > -0.08) c = 4;
        else if (light < -0.42) c = 2;
        if (d < 0.17 && spiral < 0.2) c = 2;

        // Travelling crisp diagonal sugar-glass sheen slicing across top!
        const diagDist = Math.abs((u - v) - sheenDiag);
        if (diagDist < 2.0 && d < 0.92 && light > -0.25) c = 7;
        else if (diagDist < 3.4 && d < 0.92 && c >= 4) c = 6;

        isoPx(u, v, H + bumpH, c);
      }
    }
    // Static crisp specular beads on upper-left rim petals
    isoPx(-10, -8, H + 0.9, 7);
    isoPx(-9, -8, H + 0.9, 6);

    flush();
    return canvas;
  };
})();
return kouign_amann_iso;
},
function(){
const kugelhopf_cake_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [42, 20, 14],      // 1 outline
    [98, 44, 18],      // 2 deep fluted crease brown
    [154, 78, 30],     // 3 rich baked golden-brown
    [206, 122, 50],    // 4 warm crust amber
    [238, 174, 86],    // 5 baked ridge highlight
    [255, 255, 255],   // 6 snowy powdered sugar white
    [224, 228, 240],   // 7 powdered sugar soft shade
    [186, 118, 56],    // 8 almond toasted tan
    [128, 66, 26],     // 9 almond deep shade
    [255, 246, 204],   // 10 warm light glow glint
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 58;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = Math.sin(ph) * 0.5 + 0.5;
    grid.fill(0);
    zbuf.fill(-1e9);

    const H = 31.0;

    // 1. Tall crown-shaped deeply fluted twisted Kugelhopf bundt cake (NO plate!)
    for (let h = 0; h <= H; h += 0.42) {
      const v = 1 - h / H; // 0 top crown -> 1 bottom base
      const baseR = v < 0.2 ? 12.0 + v * 28 : 17.6 + (v - 0.2) * 6.0;
      const botRound = h < 3.0 ? (3.0 - h) * 0.8 : 0;
      const rAvg = Math.max(6, baseR - botRound);
      for (let a = 0; a < Math.PI * 2; a += 0.022) {
        const rib = Math.sin(a * 10 + v * 1.8);
        const r = rAvg + rib * 1.45;
        const u = Math.cos(a) * r, w = Math.sin(a) * r;
        const sx = u - w;
        const shade = rib * 0.65 - (sx / rAvg) * 0.35;
        let c = 3;
        if (shade > 0.50) c = 5;
        else if (shade > 0.14) c = 4;
        else if (shade < -0.35 || h < 2.2) c = 2;

        // Snowy powdered sugar draped generously over crown
        const sugarEdge = 0.28 + 0.12 * rib;
        if (v < sugarEdge) {
          c = (rib < -0.15 || sx > rAvg * 0.45) ? 7 : 6;
          if (v < sugarEdge - 0.08 && glow > 0.55 && sx < 4) c = 10;
        } else if (v < sugarEdge + 0.1 && (((Math.round(a * 24) + Math.round(h * 3)) & 3) === 0)) {
          c = rib > 0 ? 6 : 7;
        }
        isoPx(u, w, h, c);
      }
    }

    // Top flat ring with recessed dark center bundt hole
    for (let w = -13; w <= 13; w += 0.45) {
      for (let u = -13; u <= 13; u += 0.45) {
        const d = Math.hypot(u, w);
        if (d > 12.6) continue;
        if (d < 4.5) isoPx(u, w, H - 1.5, 2);
        else isoPx(u, w, H + 0.2, (u - w > 4) ? 7 : (glow > 0.6 && u + w < -2 ? 10 : 6));
      }
    }

    // 2. Toasted golden almonds nestled visibly along upper crown flutes
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI * 2 / 6) + 0.4;
      const au = Math.cos(a) * 12.2, av = Math.sin(a) * 12.2;
      for (let du = -2.2; du <= 2.2; du += 0.44) {
        for (let dv = -2.2; dv <= 2.2; dv += 0.44) {
          if (Math.abs(du) + Math.abs(dv) <= 2.6) {
            isoPx(au + du, av + dv, H - 0.4, du - dv > 0.8 ? 9 : 8);
          }
        }
      }
      isoPx(au - 0.6, av - 0.6, H + 0.3, 5);
    }

    // 3. Soft warm sparkling gleam drifting across powdered sugar top
    if (glow > 0.4) {
      const gu = -6 + (t / N) * 12;
      isoPx(gu, -3, H + 1.4, 6);
      isoPx(gu + 0.8, -3, H + 1.4, 10);
      if (glow > 0.72) {
        isoPx(gu, -3, H + 2.8, 10);
        isoPx(gu, -3, H + 0.5, 6);
      }
    }

    flush();
    return canvas;
  };
})();
return kugelhopf_cake_iso;
},
function(){
const tarte_tatin_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [42, 18, 12],      // 1 outline
    [108, 42, 16],     // 2 deep caramel mahogany
    [164, 74, 24],     // 3 caramelized apple shade
    [214, 118, 36],    // 4 amber apple main
    [244, 168, 62],    // 5 golden apple light
    [255, 224, 124],   // 6 caramel glaze glint
    [194, 142, 72],    // 7 puff pastry crust shade
    [234, 192, 114],   // 8 puff pastry golden bottom
    [255, 255, 255],   // 9 pure shine / white steam
    [226, 236, 246],   // 10 steam cool edge
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 52;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = -20 + (t / N) * 58;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Thin crisp golden puff pastry triangular wedge base (NO plate!)
    const hCrust = 6.0;
    for (let r = 0; r <= 42; r += 0.44) {
      const f = r / 42;
      const a0 = -0.62, a1 = 0.48;
      for (let a = a0; a <= a1; a += 0.022) {
        const u = -24 + Math.cos(a) * r;
        const v = 6 + Math.sin(a) * r;
        isoPx(u, v, hCrust, 2);
        if (f > 0.96 || a > a1 - 0.03 || a < a0 + 0.03) {
          for (let h = 0; h < hCrust; h += 0.44) {
            isoPx(u, v, h, h > hCrust - 1.1 ? 2 : h < 1.3 || a > a1 - 0.03 ? 7 : 8);
          }
        }
      }
    }

    // 2. Plump caramelized amber-mahogany apple domes tightly packed atop pastry crust!
    const apples = [
      { u: -11, v: 5.5, ru: 7.0, rv: 6.2, rh: 8.6 },
      { u: -1, v: -1.5, ru: 8.0, rv: 7.0, rh: 10.2 },
      { u: 0, v: 10.8, ru: 7.8, rv: 6.8, rh: 9.8 },
      { u: 11, v: -6.8, ru: 8.2, rv: 7.2, rh: 10.5 },
      { u: 12, v: 4.0, ru: 8.4, rv: 7.4, rh: 10.8 },
      { u: 12, v: 15.0, ru: 7.6, rv: 6.4, rh: 9.2 },
    ];
    for (const ap of apples) {
      for (let dv = -ap.rv; dv <= ap.rv; dv += 0.44) {
        for (let du = -ap.ru; du <= ap.ru; du += 0.44) {
          const d = (du * du) / (ap.ru * ap.ru) + (dv * dv) / (ap.rv * ap.rv);
          if (d > 1.0) continue;
          const dh = Math.sqrt(Math.max(0, 1 - d)) * ap.rh;
          let c = 4;
          if (d > 0.78 && du + dv > 0) c = 2;
          else if (du - dv > ap.ru * 0.45 || dh < 3.0) c = 3;
          else if (du < -0.5 && dv < -0.5 && dh > 5.0) c = 5;
          const diag = ap.u + du - (ap.v + dv);
          const dist = Math.abs(diag - sheenPos);
          if (dist < 1.8 && d < 0.72 && dh > 4.2) c = 9;
          else if (dist < 3.4 && d < 0.82 && c >= 4) c = 6;
          isoPx(ap.u + du, ap.v + dv, hCrust + dh, c);
          if (d > 0.88) {
            for (let lh = 0; lh < dh; lh += 0.55) isoPx(ap.u + du, ap.v + dv, hCrust + lh, lh < 2 ? 2 : 3);
          }
        }
      }
      isoPx(ap.u - 2.2, ap.v - 1.8, hCrust + ap.rh * 0.92, 6);
    }

    // 3. Delicate faint warm white steam wisps curling off caramelized apples
    for (let i = 0; i < 2; i++) {
      const sx0 = 33 + i * 16;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.52 + j / 18) % 1;
        const y = 27 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.8);
        if (y < 8) continue;
        fpx(x, y, j > 7 ? 10 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return tarte_tatin_iso;
}
]);
