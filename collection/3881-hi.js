window.pixelBatch("3881-hi",[
function(){
const bismuth_crystal_hi = (() => {
  // ビスマス結晶 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);

  const INK = hex("#181126");
  const wallDark = hex("#1c1438");
  const wallIndigo = hex("#2f3498");
  const glintC = hex("#fffff6");
  const sheenGold = hex("#fff0b0");

  // Iridescent bismuth rainbow hues (indigo, cyan-teal, mint, gold, rose-magenta, violet)
  const irides = [
    hex("#363da8"),
    hex("#22abc9"),
    hex("#44e29a"),
    hex("#f8cf46"),
    hex("#ee52ab"),
    hex("#864be2"),
  ];
  function iridColor(t) {
    const u = ((t % irides.length) + irides.length) % irides.length;
    const k = Math.floor(u), f = u - k;
    return mix(irides[k], irides[(k + 1) % irides.length], f);
  }

  function stampOutline(dst, src, ink, k, x0, y0, x1, y1) {
    const a = Math.max(1, x0 | 0), b = Math.max(1, y0 | 0);
    const c = Math.min(S - 1, x1 | 0), d = Math.min(S - 1, y1 | 0);
    for (let y = b; y < d; y++) {
      const r = y * S;
      for (let x = a; x < c; x++) {
        const i = r + x;
        if (!src[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = mix(n, ink, k);
        }
      }
    }
    for (let y = b; y < d; y++) {
      const r = y * S;
      for (let x = a; x < c; x++) {
        const i = r + x;
        if (src[i]) dst[i] = src[i];
      }
    }
  }

  function drawIsoFrame(dst, cx, cy, r, h, cTop, cLeft, cRight, hollow) {
    lay.fill(0);
    const ry = r * 0.56;
    const x0 = Math.max(3, Math.floor(cx - r - 2)), x1 = Math.min(S - 3, Math.ceil(cx + r + 2));
    const y0 = Math.max(3, Math.floor(cy - ry - 2)), y1 = Math.min(S - 3, Math.ceil(cy + ry + h + 2));

    // Extruded vertical metallic stepped walls
    for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) {
      const edgeY = (1 - Math.abs(x) / r) * ry;
      const ix = Math.round(cx + x);
      if (ix < 3 || ix >= S - 3) continue;
      for (let k = 1; k <= h; k++) {
        const iy = Math.round(cy + edgeY + k);
        if (iy < 3 || iy >= S - 3) continue;
        const grad = 1 - (k / h) * 0.35;
        let wc = x < 0 ? cLeft : cRight;
        wc = mix(wc, wallDark, 1 - grad);
        if (Math.abs(x) < 2) wc = mix(wc, glintC, 0.45);
        lay[iy * S + ix] = wc;
      }
    }

    // Isometric diamond terrace top with inner hollow pit!
    for (let y = -Math.ceil(ry) - 1; y <= Math.ceil(ry) + 1; y++) {
      const iy = Math.round(cy + y);
      if (iy < 3 || iy >= S - 3) continue;
      const ay = Math.abs(y) / ry;
      for (let x = -Math.ceil(r) - 1; x <= Math.ceil(r) + 1; x++) {
        const d = Math.abs(x) / r + ay;
        if (d > 1.0) continue;
        if (hollow && d < 0.62) continue;
        const ix = Math.round(cx + x);
        if (ix < 3 || ix >= S - 3) continue;
        // Subtle metallic rainbow gradient across each bevel step
        let c = mix(cTop, iridColor(((x + y) / r) * 0.9), 0.16);
        if (d > 0.90 && y < 0) c = mix(c, glintC, 0.78);
        else if (d > 0.92 && y >= 0) c = mix(c, sheenGold, 0.35);
        if (hollow && d < 0.70) c = mix(c, wallDark, 0.45);
        lay[iy * S + ix] = c;
      }
    }
    stampOutline(dst, lay, INK, 0.84, x0 - 1, y0 - 1, x1 + 2, y1 + 2);
    lay.fill(0);
  }

  function drawStar(dst, gx, gy) {
    for (let k = -5; k <= 5; k++) {
      const c = Math.abs(k) < 2 ? glintC : sheenGold;
      if (gx + k > 2 && gx + k < S - 2) dst[gy * S + gx + k] = c;
      if (gy + k > 2 && gy + k < S - 2) dst[(gy + k) * S + gx] = c;
    }
    dst[(gy - 1) * S + gx - 1] = sheenGold;
    dst[(gy - 1) * S + gx + 1] = sheenGold;
    dst[(gy + 1) * S + gx - 1] = sheenGold;
    dst[(gy + 1) * S + gx + 1] = sheenGold;
  }

  const corners = [[82, 29], [124, 67], [38, 72], [82, 128]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = (t / N) * 6;
    const glintIdx = Math.floor((t / N) * 4);

    work.fill(0);
    // 3D stacked isometric metallic hopper-crystal pyramid spiraling inward!
    drawIsoFrame(work, 82, 97,  54, 27, iridColor(shift + 0), wallIndigo, wallDark, false);
    drawIsoFrame(work, 112, 72, 32, 20, iridColor(shift + 2), iridColor(shift + 5), wallDark, true);
    drawIsoFrame(work, 52, 77,  30, 20, iridColor(shift + 4), iridColor(shift + 1), wallIndigo, true);
    drawIsoFrame(work, 82, 67,  42, 17, iridColor(shift + 1), iridColor(shift + 3), wallDark, true);
    drawIsoFrame(work, 82, 60,  27, 13, iridColor(shift + 3), iridColor(shift + 5), wallIndigo, true);
    drawIsoFrame(work, 82, 54,  15, 8,  iridColor(shift + 5), iridColor(shift + 4), wallDark, false);

    // Deep dark recessed center hopper pit
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 3) work[(54 + dy) * S + 82 + dx] = wallDark;
    }

    const [gx, gy] = corners[glintIdx];
    drawStar(work, gx, gy);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bismuth_crystal_hi;
},
function(){
const opal_gem_hi = (() => {
  // オパール 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.07) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];

  const INK = hex("#4c526e");
  const opalR = ramp(["#8e9ab8", "#b4bfd8", "#d8deee", "#f0f2f9", "#ffffff"], 12);
  const fireCols = [hex("#2ee08e"), hex("#32adf8"), hex("#ff8838"), hex("#ffd452"), hex("#ae78f8")];
  const glintC = hex("#ffffff");
  const bounceC = hex("#84d4ff");

  // Organic internal opalescent play-of-color fire patches
  const flecks = [
    [-20, -12, 11.5, 7.6, 0],
    [15, -18,  10.2, 8.2, 1],
    [-8, 10,   14.0, 9.0, 2],
    [23, 8,    10.8, 9.0, 3],
    [-28, 15,  9.0,  7.2, 4],
    [3, 28,    12.2, 6.6, 1],
    [3, -5,    9.6,  7.6, 2],
    [-3, -30,  9.2,  6.4, 3],
    [-16, -24, 6.8,  5.2, 4],
    [18, -3,   7.5,  5.5, 0],
  ];

  // Pre-bake milky dome base + fleck ownership mask for super-fast hue shimmer!
  const opalBase = new Uint32Array(S * S);
  const fleckMask = new Uint8Array(S * S); // 0=none, (fi+1)*16 + edgeFade(0..15)
  const specMask = new Uint8Array(S * S);
  const rimBounce = new Uint8Array(S * S);
  (function bakeOpal() {
    const cx = 82, cy = 82, rx = 52.0, ry = 62.0;
    const loc = new Uint32Array(S * S);
    for (let dy = -64; dy <= 64; dy++) {
      for (let dx = -54; dx <= 54; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        let v = 0.48 + nz * 0.36 - dx / 180 - dy / 220;
        if (d > 0.80 && (dx > 5 || dy > 10)) v -= 0.24;
        loc[iy * S + ix] = pick(opalR, v, ix, iy, 0.08);
        if (d < 0.86) {
          for (let fi = 0; fi < flecks.length; fi++) {
            const [fx, fy, frx, fry] = flecks[fi];
            const fd = Math.hypot((dx - fx) / frx, (dy - fy) / fry);
            if (fd < 1.0) {
              const str = clamp(((1 - fd) * 15) | 0, 1, 15);
              fleckMask[iy * S + ix] = ((fi + 1) << 4) | str;
              break;
            }
          }
        }
        if (d > 0.82 && d < 0.94 && dy > 24 && dx > -4) rimBounce[iy * S + ix] = 1;
        const hl = Math.hypot((dx + 20) / 10.6, (dy + 25) / 19.0);
        if (hl < 1.0 && (dx + dy) < -24) specMask[iy * S + ix] = 2;
        else if (Math.hypot((dx + 25) / 3.8, (dy + 5) / 3.8) < 1.0) specMask[iy * S + ix] = 2;
        else if (hl < 1.25 && (dx + dy) < -20) specMask[iy * S + ix] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (loc[i]) opalBase[i] = loc[i];
        else {
          const n = loc[i - 1] || loc[i + 1] || loc[i - S] || loc[i + S];
          if (n) opalBase[i] = mix(n, INK, 0.72);
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hueShift = (t / N) * 5;

    work.set(opalBase);
    for (let y = 18; y <= 146; y++) {
      const r = y * S;
      for (let x = 28; x <= 136; x++) {
        const i = r + x;
        if (!opalBase[i]) continue;
        const fm = fleckMask[i];
        if (fm) {
          const fi = (fm >>> 4) - 1;
          const str = (fm & 15) / 15;
          const fOff = flecks[fi][4];
          const tw = Math.sin(ph + fOff * 1.3);
          if (tw > -0.3) {
            const hU = (fOff + hueShift) % 5;
            const hk = Math.floor(hU), hf = hU - hk;
            const fc = mix(fireCols[hk], fireCols[(hk + 1) % 5], hf);
            const alpha = clamp((tw + 0.3) * 0.85, 0, 1) * Math.min(1, str * 1.8);
            let c = mix(opalBase[i], fc, alpha * 0.90);
            if (tw > 0.65 && str > 0.52) c = mix(c, glintC, 0.72);
            work[i] = c;
          }
        }
        if (rimBounce[i]) work[i] = mix(work[i], bounceC, 0.48);
        const sm = specMask[i];
        if (sm === 2) work[i] = glintC;
        else if (sm === 1) work[i] = mix(work[i], glintC, 0.45);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opal_gem_hi;
},
function(){
const lapis_lazuli_hi = (() => {
  // ラピスラズリ 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK = hex("#0c0f28");
  const lapisR = ramp(["#0e1b62", "#172d92", "#2246c2", "#386ce2", "#659af6", "#9cc2fc"], 13);
  const calciteC = hex("#cfd6ed");
  const goldDim = hex("#c8931d"), goldBri = hex("#ffe058"), starC = hex("#fffee0");

  // Pre-bake angular faceted rough lapis lazuli stone
  const LW = 136, LC = 68;
  const stone = new Uint32Array(LW * LW);
  (function bakeStone() {
    const loc = new Uint32Array(LW * LW);
    for (let dy = -64; dy <= 64; dy++) {
      for (let dx = -64; dx <= 64; dx++) {
        const ang = Math.atan2(dy, dx);
        const r = 55.2 + 7.2 * Math.cos(ang * 5 + 0.5) + 4.1 * Math.sin(ang * 3 - 0.8);
        if (Math.hypot(dx, dy) > r) continue;
        const ix = LC + dx, iy = LC + dy;
        const grit = (h2(ix, iy) - 0.5) * 0.14;
        // Distinct planar rock facet lighting
        let v = 0.48 + grit;
        if (dy > 18 || (dx > 22 && dy > -5)) v -= 0.24;
        else if (dx < -10 && dy < -2) v += 0.22;
        if (dy < -25 && dx < 10 && dx > -30) v += 0.18;
        // Sharp internal crystal facet ridges
        if (Math.abs(dx * 0.6 + dy * 0.8 - 11.5) < 1.8) v -= 0.28;
        if (Math.abs(dx - dy * 0.9 + 14.0) < 1.8 && dy < 12) v += 0.30;
        let c = pick(lapisR, v, ix, iy, 0.08);
        // Subtle natural pale calcite mineral streak
        if (Math.abs(dx * 0.45 - dy - 16.5) < 2.2 && dx > -26 && dx < 28) c = mix(c, calciteC, 0.72);
        loc[iy * LW + ix] = c;
      }
    }
    for (let y = 1; y < LW - 1; y++) {
      const r = y * LW;
      for (let x = 1; x < LW - 1; x++) {
        const k = r + x;
        if (loc[k]) stone[k] = loc[k];
        else {
          const n = loc[k - 1] || loc[k + 1] || loc[k - LW] || loc[k + LW];
          if (n) stone[k] = mix(n, INK, 0.84);
        }
      }
    }
  })();

  // Starry golden pyrite flecks embedded in deep blue lapis
  const stars = [
    [-28, -18, 0], [-10, -30, 1], [15, -23, 2], [30, -5, 3],
    [-33, 8, 4],   [-8, -5, 5],   [10, 3, 6],   [26, 20, 7],
    [-18, 25, 2],  [3, 30, 4],    [-3, 13, 0],  [20, -13, 5],
    [-23, 3, 3],   [15, 18, 1],   [-15, -14, 6],[3, -17, 7],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.055;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const twGrp = Math.floor((t / N) * 8);

    work.fill(0);
    const cx = 82, cy = 82;
    for (let dy = -LC; dy < LC; dy++) {
      const ty = cy + dy, dr = ty * S;
      for (let dx = -LC; dx < LC; dx++) {
        const sx = Math.round(LC + dx * ca + dy * sa);
        const sy = Math.round(LC - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= LW || sy >= LW) continue;
        const c = stone[sy * LW + sx];
        if (c) work[dr + cx + dx] = c;
      }
    }
    // Starry golden pyrite grains glittering alternately
    for (const [sx, sy, grp] of stars) {
      const x = Math.round(cx + sx * ca - sy * sa);
      const y = Math.round(cy + sx * sa + sy * ca);
      const lit = (grp === twGrp) || ((grp + 4) % 8 === twGrp);
      if (lit) {
        work[y * S + x] = starC;
        work[y * S + x + 1] = goldBri;
        work[y * S + x - 1] = goldBri;
        work[(y - 1) * S + x] = goldBri;
        work[(y + 1) * S + x] = goldBri;
      } else {
        work[y * S + x] = goldDim;
        if (grp % 2 === 0) work[y * S + x + 1] = goldDim;
        if (grp % 3 === 0) work[(y + 1) * S + x] = goldDim;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lapis_lazuli_hi;
},
function(){
const turquoise_stone_hi = (() => {
  // ターコイズ 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK = hex("#12262e");
  const turqR = ramp(["#0f5a75", "#198dae", "#2bb6d2", "#5fd6e8", "#a8eef6", "#e6fcff"], 13);
  const veinDark = hex("#261814"), veinEdge = hex("#583a2c");
  const glintC = hex("#ffffff");

  // Pre-bake dark black-brown webbing matrix cracks
  const veinMask = new Uint8Array(S * S);
  function drawCrack(pts, thick) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 46;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const jit = Math.sin(k * 0.65 + i * 2.1) * 1.6;
        const x = Math.round(x0 + (x1 - x0) * f + jit);
        const y = Math.round(y0 + (y1 - y0) * f);
        if (x < 8 || y < 8 || x >= S - 8 || y >= S - 8) continue;
        veinMask[y * S + x] = 2;
        if (thick > 1) {
          if (veinMask[y * S + x + 1] < 2) veinMask[y * S + x + 1] = (k % 2 === 0 ? 2 : 1);
          if (veinMask[(y + 1) * S + x] < 2) veinMask[(y + 1) * S + x] = 1;
        } else if (k % 3 === 0) {
          veinMask[y * S + x + 1] = Math.max(veinMask[y * S + x + 1], 1);
        }
      }
    }
  }
  drawCrack([[41, 59], [66, 74], [92, 64], [120, 79]], 2);
  drawCrack([[66, 74], [59, 105], [79, 125]], 1);
  drawCrack([[92, 64], [82, 41], [100, 28]], 1);
  drawCrack([[92, 64], [105, 97], [84, 112]], 1);
  drawCrack([[46, 92], [59, 105]], 1);
  drawCrack([[105, 97], [126, 105]], 1);
  drawCrack([[66, 74], [50, 50]], 1);
  drawCrack([[105, 97], [116, 120]], 1);

  // Pre-bake smooth turquoise stone body (scaled up cleanly for ~76% occ)
  const stoneBuf = new Uint32Array(S * S);
  const brightBuf = new Uint32Array(S * S);
  (function bakeStone() {
    const cx = 82, cy = 82;
    const loc = new Uint32Array(S * S);
    for (let dy = -60; dy <= 60; dy++) {
      for (let dx = -65; dx <= 65; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 58.0 + 4.8 * Math.cos(ang * 3 + 0.5);
        const ry = 51.5 + 3.8 * Math.sin(ang * 4 - 0.3);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const mott = (h2(ix >> 1, iy >> 1) - 0.5) * 0.08;
        let v = 0.44 + nz * 0.30 - dx / 180 - dy / 180 + mott;
        if (d > 0.78 && (dx > 5 || dy > 8)) v -= 0.22;
        loc[iy * S + ix] = pick(turqR, v, ix, iy, 0.08);
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (loc[i]) {
          const vm = veinMask[i];
          if (vm === 2) { stoneBuf[i] = veinDark; brightBuf[i] = veinDark; }
          else if (vm === 1) { stoneBuf[i] = veinEdge; brightBuf[i] = veinEdge; }
          else {
            stoneBuf[i] = loc[i];
            brightBuf[i] = mix(loc[i], turqR[10], 0.28);
          }
        } else {
          const n = loc[i - 1] || loc[i + 1] || loc[i - S] || loc[i + S];
          if (n) { const oc = mix(n, INK, 0.80); stoneBuf[i] = oc; brightBuf[i] = oc; }
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = (t / N) * 235 - 35;
    const boost = Math.sin((t / N) * TAU) > 0.32;

    work.set(boost ? brightBuf : stoneBuf);
    for (let y = 24; y <= 140; y++) {
      const r = y * S;
      const yTerm = y * 0.85 - sheenPos;
      for (let x = 16; x <= 148; x++) {
        const i = r + x;
        if (!stoneBuf[i] || veinMask[i] >= 2) continue;
        const dS = Math.abs(x + yTerm);
        if (dS < 6.2) work[i] = mix(work[i], glintC, 0.84);
        else if (dS < 13.0) work[i] = mix(work[i], turqR[11], 0.45 * (1 - (dS - 6.2) / 6.8));
      }
    }
    // Crisp permanent upper-left specular dome highlight
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      if (dx * dx + dy * dy <= 32) {
        const i = (56 + dy) * S + (54 + dx);
        if (veinMask[i] < 2) work[i] = mix(work[i], glintC, 0.82);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return turquoise_stone_hi;
},
function(){
const fluorite_octahedron_hi = (() => {
  // 蛍石の八面体 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.06) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];

  const INK = hex("#18112e");
  const purpR = ramp(["#2c1464", "#4f22a0", "#7b40d4", "#aa76f4", "#d8beff"], 11);
  const tealR = ramp(["#0d565f", "#18888d", "#2ab9b2", "#64e4d0", "#bafbf0"], 11);
  const ridgeC = hex("#eafffc"), glintC = hex("#ffffff");

  // Pre-bake regular octahedron crystal in local buffer with ridge & translucent top flags!
  const LW = 136, LC = 68;
  const gemBuf = new Uint32Array(LW * LW);
  const gemFlag = new Uint8Array(LW * LW); // 1=top face, 2=ridge line
  (function bakeGem() {
    const loc = new Uint32Array(LW * LW);
    const rx = 53.5, ry = 62.5;
    const ridgeX = -6.0, ridgeY = 3.8;
    for (let dy = -64; dy <= 64; dy++) {
      for (let dx = -56; dx <= 56; dx++) {
        const d = Math.abs(dx) / rx + Math.abs(dy) / ry;
        if (d > 1.0) continue;
        const ix = LC + dx, iy = LC + dy;
        const left = dx < ridgeX + (dy / ry) * 2.0;
        const top = dy < ridgeY + Math.abs(dx) * 0.06;
        const bandV = (dy + ry) / (ry * 2);
        const isGreen = (bandV > 0.28 && bandV < 0.62) || (bandV > 0.82);
        const pal = isGreen ? tealR : purpR;
        let v = (top && left) ? 0.78 : (top ? 0.56 : (left ? 0.44 : 0.22));
        // Subtle soft translucent internal color banding
        const distBand = Math.min(Math.abs(bandV - 0.28), Math.abs(bandV - 0.62), Math.abs(bandV - 0.82));
        if (distBand < 0.03) v += 0.14;
        if (d < 0.24 && top && left) v += 0.20;
        loc[iy * LW + ix] = pick(pal, v - d * 0.08, ix, iy, 0.07);
        if (top) gemFlag[iy * LW + ix] = 1;
        const dVert = Math.abs(dx - (ridgeX + (dy / ry) * 2.0));
        const dHori = Math.abs(dy - (ridgeY + Math.abs(dx) * 0.06));
        if (dVert < 1.5 || dHori < 1.5) {
          loc[iy * LW + ix] = ridgeC;
          gemFlag[iy * LW + ix] = 2;
        }
      }
    }
    for (let y = 1; y < LW - 1; y++) {
      const r = y * LW;
      for (let x = 1; x < LW - 1; x++) {
        const k = r + x;
        if (loc[k]) gemBuf[k] = loc[k];
        else {
          const n = loc[k - 1] || loc[k + 1] || loc[k - LW] || loc[k + LW];
          if (n) gemBuf[k] = mix(n, INK, 0.82);
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.09;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const glow = Math.sin(ph * 2) > 0.25;
    const sheenY = 26 + (t / N) * 112;

    work.fill(0);
    const cx = 82, cy = 82;
    for (let dy = -LC; dy < LC; dy++) {
      const ty = cy + dy, dr = ty * S;
      const dS = Math.abs(ty - sheenY);
      for (let dx = -LC; dx < LC; dx++) {
        const sx = Math.round(LC + dx * ca + dy * sa);
        const sy = Math.round(LC - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= LW || sy >= LW) continue;
        const si = sy * LW + sx;
        let c = gemBuf[si];
        if (!c) continue;
        const fl = gemFlag[si];
        if (fl === 2 && dS < 11.5) c = glintC;
        else if (fl === 1 && dS < 6.0) c = mix(c, ridgeC, 0.65);
        else if (glow && fl === 1) c = mix(c, glintC, 0.14);
        work[dr + cx + dx] = c;
      }
    }
    if (glow) {
      const ax = Math.round(cx + Math.sin(tilt) * 62);
      const ay = Math.round(cy - Math.cos(tilt) * 62);
      for (let k = -4; k <= 4; k++) {
        work[ay * S + ax + k] = Math.abs(k) < 2 ? glintC : ridgeC;
        work[(ay + k) * S + ax] = Math.abs(k) < 2 ? glintC : ridgeC;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluorite_octahedron_hi;
},
function(){
const pyrite_cube_hi = (() => {
  // 黄鉄鉱の立方体 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.06) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];

  const INK = hex("#221412");
  const goldR = ramp(["#4f320d", "#7d5118", "#b37c26", "#deaa3c", "#f4cf62", "#fceb9e", "#fffbe4"], 14);
  const glintC = hex("#ffffff");

  function inTri(pxX, pxY, a, b, c) {
    const d1 = (pxX - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (pxY - b[1]);
    const d2 = (pxX - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (pxY - c[1]);
    const d3 = (pxX - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (pxY - a[1]);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  // Pre-bake interpenetrating striated golden pyrite cubes + face group mask!
  const cubeBuf = new Uint32Array(S * S);
  const faceMask = new Uint8Array(S * S); // 0=none, 1=back cube, 2=front cube
  const litFace = new Uint8Array(S * S);
  function bakeCube(cx, cy, r, rot, grp) {
    lay.fill(0);
    const lMask = new Uint8Array(S * S);
    const lLit = new Uint8Array(S * S);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const verts = [
      [0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5], [0, 0]
    ].map(([vx, vy]) => [cx + (vx * ca - vy * sa) * r, cy + (vx * sa + vy * ca) * r]);

    function fillQuad(p0, p1, p2, p3, baseV, dir, lit) {
      const x0 = Math.max(4, Math.floor(Math.min(p0[0], p1[0], p2[0], p3[0])));
      const x1 = Math.min(S - 4, Math.ceil(Math.max(p0[0], p1[0], p2[0], p3[0])));
      const y0 = Math.max(4, Math.floor(Math.min(p0[1], p1[1], p2[1], p3[1])));
      const y1 = Math.min(S - 4, Math.ceil(Math.max(p0[1], p1[1], p2[1], p3[1])));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inTri(x, y, p0, p1, p2) && !inTri(x, y, p0, p2, p3)) continue;
          // Natural fine parallel metallic pyrite striations!
          const coord = dir === 0 ? (x + y * 0.5) : dir === 1 ? y : x;
          const stri = Math.sin(coord * 0.9) * 0.06 + (Math.round(coord) % 7 === 0 ? -0.10 : 0);
          lay[y * S + x] = pick(goldR, baseV + stri, x, y, 0.07);
          lMask[y * S + x] = grp;
          lLit[y * S + x] = lit;
        }
      }
      // Crisp bright bevel edge highlight
      for (let k = 0; k <= 40; k++) {
        const f = k / 40;
        const ix = Math.round(p0[0] + (p1[0] - p0[0]) * f);
        const iy = Math.round(p0[1] + (p1[1] - p0[1]) * f);
        if (ix >= 4 && iy >= 4 && ix < S - 4 && iy < S - 4) lay[iy * S + ix] = baseV >= 0.6 ? goldR[12] : goldR[9];
      }
    }
    fillQuad(verts[0], verts[1], verts[6], verts[5], 0.72, 0, 2);
    fillQuad(verts[5], verts[6], verts[3], verts[4], 0.48, 1, 1);
    fillQuad(verts[6], verts[1], verts[2], verts[3], 0.24, 2, 0);

    // Sharp bevel ridge lines from center vertex
    for (const vi of [1, 3, 5]) {
      const a = verts[6], b = verts[vi];
      for (let k = 0; k <= 36; k++) {
        const f = k / 36;
        const ix = Math.round(a[0] + (b[0] - a[0]) * f);
        const iy = Math.round(a[1] + (b[1] - a[1]) * f);
        lay[iy * S + ix] = vi === 5 ? goldR[12] : vi === 1 ? goldR[10] : INK;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (lay[i]) { cubeBuf[i] = lay[i]; faceMask[i] = lMask[i]; litFace[i] = lLit[i]; }
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) { cubeBuf[i] = mix(n, INK, 0.84); faceMask[i] = 0; }
        }
      }
    }
    lay.fill(0);
  }

  bakeCube(106, 65, 36.0, 0.42, 1);
  bakeCube(66, 92, 46.5, -0.06, 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = (t / N) * 230 - 18;
    const glint = (t % 24) < 6;

    work.set(cubeBuf);
    for (let y = 20; y <= 144; y++) {
      const r = y * S;
      for (let x = 18; x <= 146; x++) {
        const i = r + x;
        const fm = faceMask[i];
        if (!fm) continue;
        const diag = x * 0.9 + y * 0.6;
        const sp = fm === 1 ? sheenPos - 20 : sheenPos;
        const dS = Math.abs(diag - sp);
        if (dS < 4.5) work[i] = glintC;
        else if (dS < 10.5 && litFace[i] >= 1) work[i] = mix(work[i], goldR[13], 0.72);
        else if (dS < 16.5 && litFace[i] >= 1) work[i] = mix(work[i], goldR[11], 0.42);
      }
    }
    if (glint) {
      const gx = 63, gy = 47;
      for (let k = -5; k <= 5; k++) {
        const c = Math.abs(k) < 2 ? glintC : goldR[12];
        work[gy * S + gx + k] = c;
        work[(gy + k) * S + gx] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pyrite_cube_hi;
},
function(){
const malachite_ore_hi = (() => {
  // 孔雀石 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];

  const INK = hex("#0b1a16");
  const malaR = ramp(["#082f1e", "#0f5232", "#187a46", "#29a85a", "#52d176", "#98efaa", "#dffce6"], 15);
  const glintC = hex("#f4fff8");

  // Pre-bake polished botryoidal kidney-shaped malachite slab!
  const stoneBuf = new Uint32Array(S * S);
  const boostBuf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);
  (function bake() {
    const cx = 82, cy = 82;
    const loc = new Uint32Array(S * S);
    for (let dy = -60; dy <= 60; dy++) {
      for (let dx = -65; dx <= 65; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 59.5 + 4.8 * Math.sin(ang * 3 + 0.2);
        const ry = 53.0 + 4.2 * Math.cos(ang * 4 - 0.5);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy;
        // Hypnotic dual botryoidal concentric emerald bullseye bands
        const e1 = Math.hypot(dx + 18, dy + 10);
        const e2 = Math.hypot(dx - 23, dy - 15);
        const wave = Math.min(e1 * 0.90, e2 * 1.05);
        const band = ((wave / 10.6) % 1 + 1) % 1;
        let v = band < 0.22 ? 0.14 : band < 0.48 ? 0.36 + (band - 0.22) * 0.4 : band < 0.78 ? 0.62 + (band - 0.48) * 0.4 : 0.80;
        if (d > 0.85 && (dx > 0 || dy > 5)) v -= 0.20;
        let c = pick(malaR, v, ix, iy, 0.08);
        // Subtle permanent curved rim gloss
        if (d > 0.72 && d < 0.86 && dx < -15 && dy < -10) c = mix(c, glintC, 0.45);
        loc[iy * S + ix] = c;
        mask[iy * S + ix] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (loc[i]) {
          stoneBuf[i] = loc[i];
          boostBuf[i] = mix(loc[i], malaR[12], 0.18);
        } else {
          const n = loc[i - 1] || loc[i + 1] || loc[i - S] || loc[i + S];
          if (n) { const oc = mix(n, INK, 0.82); stoneBuf[i] = oc; boostBuf[i] = oc; }
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = (t / N) * 235 - 45;
    const boost = Math.sin((t / N) * TAU) > 0.38;

    work.set(boost ? boostBuf : stoneBuf);
    for (let y = 24; y <= 140; y++) {
      const r = y * S;
      const yTerm = y * 0.65 - sheenPos;
      for (let x = 16; x <= 148; x++) {
        const i = r + x;
        if (!mask[i]) continue;
        const dS = Math.abs(x + yTerm);
        if (dS < 6.0) work[i] = mix(work[i], glintC, 0.82);
        else if (dS < 12.5) work[i] = mix(work[i], malaR[13], 0.42 * (1 - (dS - 6.0) / 6.5));
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return malachite_ore_hi;
},
function(){
const tourmaline_prism_hi = (() => {
  // ウォーターメロントルマリン 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.07) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];

  const INK = hex("#181122");
  const greenR = ramp(["#0c3e26", "#16683c", "#269854", "#55c66e", "#9ce6aa"], 11);
  const paleRing = hex("#c8f4d4");
  const pinkR = ramp(["#921942", "#c92b5e", "#ee5084", "#ff88ae", "#ffc6d8", "#ffedf2"], 13);
  const glintC = hex("#ffffff");

  function hexDist(x, y, rx, ry) {
    const ax = Math.abs(x) / rx, ay = Math.abs(y) / ry;
    return Math.max(ax, ax * 0.5 + ay * 0.866);
  }

  // Pre-bake lower hexagonal crystal barrel + top watermelon cross-section slice
  const baseBuf = new Uint32Array(S * S);
  const heartZone = new Uint8Array(S * S); // 1=barrel center, 2=pink core
  const heartDist = new Uint8Array(S * S);
  (function bake() {
    for (let y = 66; y <= 140; y++) {
      const f = (y - 66) / 74;
      for (let dx = -48; dx <= 48; dx++) {
        if (y > 134 && Math.abs(dx) > 30 + (140 - y) * 3) continue;
        const ix = 82 + dx;
        let v = dx < -22 ? 0.72 : (dx > 20 ? 0.22 : (dx < 0 ? 0.52 : 0.34));
        // Characteristic vertical crystal prism striations
        v += Math.sin(dx * 0.9) * 0.04;
        if (dx === -22 || dx === 20 || dx === -23 || dx === 21) v += 0.24;
        lay[y * S + ix] = pick(greenR, v - f * 0.10, ix, y, 0.07);
        if (Math.abs(dx) < 20 && f > 0.35 && f < 0.78) heartZone[y * S + ix] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) baseBuf[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) baseBuf[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);

    // Front-angled hexagonal watermelon cross-section slice on top
    const fcx = 82, fcy = 60;
    for (let dy = -42; dy <= 42; dy++) {
      for (let dx = -54; dx <= 54; dx++) {
        const d = hexDist(dx, dy, 49.0, 34.0);
        if (d > 1.0) continue;
        const ix = fcx + dx, iy = fcy + dy;
        let c;
        if (d > 0.78) {
          const gv = (dx < -8 && dy < 0) ? 0.74 : (dx > 12 || dy > 10) ? 0.26 : 0.50;
          c = pick(greenR, gv, ix, iy, 0.07);
        } else if (d > 0.67) {
          c = mix(paleRing, glintC, dx < 0 && dy < 0 ? 0.35 : 0);
        } else {
          const pv = 0.78 - (d / 0.67) * 0.44 - dx / 180 - dy / 140;
          c = pick(pinkR, pv, ix, iy, 0.07);
          heartZone[iy * S + ix] = 2;
          heartDist[iy * S + ix] = clamp(((d / 0.67) * 255) | 0, 0, 255);
        }
        lay[iy * S + ix] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) baseBuf[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || locCheck(i);
          if (n) baseBuf[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);
  })();
  function locCheck(i) { return lay[i + S]; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const sheenIdx = Math.floor((t / N) * 4);

    work.set(baseBuf);
    // Gentle inner pink core pulse + faint translucent pink glow through barrel facets
    for (let y = 24; y <= 130; y++) {
      const r = y * S;
      for (let x = 34; x <= 130; x++) {
        const i = r + x;
        const hz = heartZone[i];
        if (hz === 2) {
          const d = heartDist[i] / 255;
          if (d < 0.72) work[i] = mix(work[i], glintC, (0.72 - d) * pulse * 0.65);
        } else if (hz === 1 && pulse > 0.55) {
          work[i] = mix(work[i], pinkR[4], (pulse - 0.55) * 0.48);
        }
      }
    }
    // Sequential crisp facet highlights
    if (sheenIdx === 0) {
      for (let y = 70; y <= 132; y++) for (let x = 36; x <= 58; x++) if (baseBuf[y * S + x]) work[y * S + x] = mix(work[y * S + x], glintC, 0.25);
    } else if (sheenIdx === 1) {
      for (let y = 78; y <= 136; y++) { work[y * S + 60] = glintC; work[y * S + 102] = glintC; }
    } else if (sheenIdx === 2) {
      for (let y = 32; y <= 50; y++) for (let x = 44; x <= 74; x++) if (baseBuf[y * S + x]) work[y * S + x] = mix(work[y * S + x], glintC, 0.35);
    } else {
      for (let k = -8; k <= 8; k++) work[(60 + k) * S + (82 - k)] = glintC;
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tourmaline_prism_hi;
},
function(){
const philosophers_stone_hi = (() => {
  // 賢者の石 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.06) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];

  const INK = hex("#260814");
  const rubyR = ramp(["#3f0614", "#6e0a20", "#a6122c", "#d82236", "#f54c46", "#ff8c52"], 13);
  const goldPeak = hex("#fff59c"), goldCore = hex("#f8ba30"), glintC = hex("#ffffff");

  // Pre-bake dramatic multi-faceted crimson alchemy gem + central heart table distance map!
  const LW = 126, LC = 63;
  const gemBuf = new Uint32Array(LW * LW);
  const tableDist = new Uint8Array(LW * LW); // 0=pavilion, 1..255 = distance from arcane center
  (function bakeGem() {
    const loc = new Uint32Array(LW * LW);
    for (let dy = -60; dy <= 60; dy++) {
      for (let dx = -56; dx <= 56; dx++) {
        const rx = Math.abs(dx) / 52.0, ry = Math.abs(dy) / 57.0;
        if (rx + ry * 0.65 > 1.06 || ry + rx * 0.68 > 1.08) continue;
        const ix = LC + dx, iy = LC + dy;
        const dTable = Math.max(Math.abs(dx) / 24.0, Math.abs(dy) / 29.0);
        const tableEdge = Math.abs(dx) / 24.0 + Math.abs(dy) / 29.0;
        const ang = Math.atan2(dy, dx);
        const sector = Math.floor(((ang + Math.PI) / TAU) * 8);
        if (tableEdge < 1.32 && dTable < 1.0) {
          const dist = Math.hypot(dx / 20.5, dy / 24.0);
          loc[iy * LW + ix] = pick(rubyR, 0.78 - dist * 0.28 + (dx < -7 && dy < -7 ? 0.16 : 0), ix, iy, 0.06);
          tableDist[iy * LW + ix] = clamp((dist * 240) | 0, 1, 255);
        } else {
          let v;
          if (sector === 1 || sector === 2) v = 0.86;
          else if (sector === 0 || sector === 3) v = 0.66;
          else if (sector === 4 || sector === 7) v = 0.44;
          else v = 0.20;
          if (sector % 2 === 1 && dy > 5) v -= 0.14;
          let c = pick(rubyR, v, ix, iy, 0.06);
          if (Math.abs(tableEdge - 1.34) < 0.07 && dy < 0 && dx < 0) c = glintC;
          loc[iy * LW + ix] = c;
        }
      }
    }
    for (let y = 1; y < LW - 1; y++) {
      const r = y * LW;
      for (let x = 1; x < LW - 1; x++) {
        const k = r + x;
        if (loc[k]) gemBuf[k] = loc[k];
        else {
          const n = loc[k - 1] || loc[k + 1] || loc[k - LW] || loc[k + LW];
          if (n) gemBuf[k] = mix(n, INK, 0.84);
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph * 0.5) * 2.5);
    const glint = (t % 24) < 6;

    work.fill(0);
    const ox = 82 - LC, oy = 82 + bob - LC;
    for (let y = 0; y < LW; y++) {
      const ty = oy + y, sr = y * LW, dr = ty * S;
      for (let x = 0; x < LW; x++) {
        const si = sr + x;
        let c = gemBuf[si];
        if (!c) continue;
        const td = tableDist[si];
        if (td) {
          const dist = td / 240;
          if (dist < 0.36 + pulse * 0.24) c = mix(c, goldPeak, 0.82);
          else if (dist < 0.72 + pulse * 0.16) c = mix(c, goldCore, 0.70 * (1 - (dist - 0.36) / 0.56));
        }
        work[dr + ox + x] = c;
      }
    }

    // Crisp diamond cross glint on upper-left cut facet
    if (glint) {
      const gx = 59, gy = 48 + bob;
      for (let k = -5; k <= 5; k++) {
        const c = Math.abs(k) < 2 ? glintC : goldPeak;
        work[gy * S + gx + k] = c;
        work[(gy + k) * S + gx] = c;
      }
    }

    // Two tiny red-gold floating arcane motes drifting upward & vanishing
    for (const m of [{ x0: 34, phOff: 0.0 }, { x0: 130, phOff: 0.5 }]) {
      const f = ((t / N) + m.phOff) % 1;
      const mx = Math.round(m.x0 + Math.sin(f * Math.PI * 3) * 6.0);
      const my = Math.round(112 - f * 70);
      if (f < 0.85 && my >= 18 && my <= 130) {
        const c = f < 0.45 ? goldPeak : f < 0.7 ? rubyR[11] : rubyR[7];
        work[my * S + mx] = c;
        work[my * S + mx + 1] = c;
        work[(my + 1) * S + mx] = f < 0.45 ? goldCore : rubyR[7];
        if (f > 0.15 && f < 0.55) {
          work[(my - 1) * S + mx] = rubyR[11];
          work[my * S + mx - 1] = rubyR[11];
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return philosophers_stone_hi;
},
function(){
const mercury_droplet_hi = (() => {
  // 銀の水銀滴 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const work = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const rr = (c) => c & 255, gg = (c) => (c >>> 8) & 255, bb = (c) => (c >>> 16) & 255;
  const pk = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  const mix = (a, b, t) => pk(rr(a) + (rr(b) - rr(a)) * t, gg(a) + (gg(b) - gg(a)) * t, bb(a) + (bb(b) - bb(a)) * t);
  const ramp = (stops, n) => {
    const cs = stops.map(hex), r = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, t | 0);
      r.push(mix(cs[k], cs[k + 1], t - k));
    }
    return r;
  };
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dth = (x, y) => BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47;
  const pick = (r, v, x, y, a = 0.06) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];

  const INK = hex("#181928");
  const chromeR = ramp(["#25283d", "#454a66", "#747e9c", "#adb7d0", "#dce4f4", "#ffffff"], 14);
  const glintC = hex("#ffffff");

  function drawDrop(dst, cx, cy, rx, ry, wobbleX, sheenShift) {
    lay.fill(0);
    const maxY = Math.ceil(ry) + 3, maxX = Math.ceil(rx * 1.25) + 2;
    const x0 = Math.max(3, Math.floor(cx - maxX)), x1 = Math.min(S - 3, Math.ceil(cx + maxX));
    const y0 = Math.max(3, Math.floor(cy - maxY)), y1 = Math.min(S - 3, Math.ceil(cy + maxY));
    for (let iy = y0; iy <= y1; iy++) {
      const dy = iy - cy, v = dy / ry;
      const nxWob = wobbleX * (-v);
      const xStr = v > 0.25 ? 1.0 + (v - 0.25) * 0.16 : 1.0;
      const invR = 1 / (rx * xStr);
      const row = iy * S;
      for (let ix = x0; ix <= x1; ix++) {
        const u = (ix - cx - nxWob) * invR;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        // High-contrast liquid chrome mirror horizon bands!
        const horiz = v - Math.sin(u * 2.5) * 0.08;
        let val;
        if (v > 0.48) val = 0.10;
        else if (horiz > 0.16) val = 0.26;
        else if (horiz > -0.05) val = 0.46;
        else val = 0.72 + (-v) * 0.16;
        // Crisp bright lower-rim bounce reflection characteristic of mercury metal
        if (d2 > 0.52 && d2 < 0.78 && v > 0.24) val = 0.78;
        let c = pick(chromeR, val, ix, iy, 0.07);
        // Smooth sliding specular highlight pill on upper-left dome
        const hx = u + 0.34 - sheenShift * 0.18, hy = v + 0.38;
        const hd2 = (hx / 0.24) * (hx / 0.24) + (hy / 0.18) * (hy / 0.18);
        if (hd2 < 1.0) c = glintC;
        else if ((u + 0.28) * (u + 0.28) / 0.176 + (v + 0.34) * (v + 0.34) / 0.078 < 1.0) c = mix(c, glintC, 0.55);
        // Secondary crisp pinpoint glint
        const gd2 = (u - 0.45) * (u - 0.45) + (v + 0.20) * (v + 0.20);
        if (gd2 < 0.013) c = glintC;
        lay[row + ix] = c;
      }
    }
    for (let y = Math.max(1, y0 - 1); y < Math.min(S - 1, y1 + 2); y++) {
      const r = y * S;
      for (let x = Math.max(1, x0 - 1); x < Math.min(S - 1, x1 + 2); x++) {
        const i = r + x;
        if (lay[i]) dst[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) dst[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const wob = Math.sin(ph) * 6.0;
    const squash = Math.cos(ph) * 2.2;

    work.fill(0);
    // Heavy gleaming silver mercury puddle bead (no floor/container!)
    drawDrop(work, 67 + wob * 0.3, 86, 48.0 + squash * 1.4, 37.0 - squash * 1.0, wob, Math.sin(ph));
    // Companion smaller droplet beside it
    drawDrop(work, 129, 106, 15.2, 12.8, wob * 0.25, -Math.sin(ph));

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mercury_droplet_hi;
}
]);
