window.pixelBatch("3851-hi",[
function(){
const pothos_vine_hi = (() => {
  // ポトス 12fps・48コマ
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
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
  const dth = (x, y) => (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.47);
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const INK_G = hex("#132b1c");
  const INK_P = hex("#3a455d");
  const INK_S = hex("#2c1914");
  const potR = ramp(["#7686a6", "#9eadc6", "#c6d2e4", "#e4ebf4", "#f6f8fc", "#ffffff"], 12);
  const soilR = ramp(["#34201a", "#4e3026", "#6b4534", "#8a5c44", "#a87a5b"], 8);
  const vineR = ramp(["#143d25", "#1f5e34", "#328641", "#52a84b"], 6);
  const leafR = ramp(["#123c24", "#1b5d33", "#2b833c", "#42aa48", "#6ac852", "#9be064", "#ccf08a"], 14);
  const varR = ramp(["#8ca832", "#bfd440", "#e3ee5e", "#f7f68c", "#fffbd0"], 10);
  const sheenC = hex("#ffffe8");
  const sheenMid = hex("#eef8b4");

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

  // Pre-bake ceramic white pot + soil + rim onto potBuf
  const potBuf = new Uint32Array(S * S);
  (function bakePot() {
    const cx = 82;
    // Soil mound inside rim opening
    for (let y = 24; y <= 37; y++) {
      const hw = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 34) / 10) ** 2)) * 25.5);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const nx = (x - cx) / 26;
        const n = vn(x * 0.35, y * 0.35) * 0.5 + h2(x, y) * 0.5;
        let v = 0.25 + n * 0.45 - nx * 0.14 - (y - 24) * 0.015;
        let c = pick(soilR, v, x, y, 0.12);
        if (h2(x + 9, y + 3) > 0.96 && y < 33) c = hex("#cbb99f"); // tiny perlite fleck
        lay[y * S + x] = c;
      }
    }
    // Pot tapered body (y=41..93)
    for (let y = 41; y <= 93; y++) {
      const t = (y - 41) / 52;
      const hw = 27.5 - t * 8.2;
      const curveEnd = y > 88 ? (y - 88) * 0.5 : 0;
      const xL = Math.ceil(cx - hw + curveEnd), xR = Math.floor(cx + hw - curveEnd);
      for (let x = xL; x <= xR; x++) {
        const nx = (x - cx) / hw;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.92));
        let v = 0.46 + 0.36 * cyl - 0.34 * nx - t * 0.14;
        // Soft glossy ceramic vertical reflection stripe
        if (nx > -0.66 && nx < -0.28 && y > 48 && y < 86) {
          v += 0.24 * Math.sin(((nx + 0.66) / 0.38) * Math.PI);
        }
        // Cast shadow right under rim lip
        if (y < 48) v -= (48 - y) * 0.052;
        // Subtle cool bounce light on right rim edge
        if (nx > 0.72) v += 0.10 * ((nx - 0.72) / 0.28);
        // Tiny warm ceramic speckle
        const sp = h2(x * 3, y * 3);
        if (sp > 0.97) v -= 0.09;
        // Bottom bevel shade
        if (y > 88) v -= (y - 88) * 0.04;
        lay[y * S + x] = pick(potR, v, x, y, 0.07);
      }
    }
    // Thick rounded ceramic rim lip (y=31..43)
    for (let y = 31; y <= 43; y++) {
      const ty = (y - 37) / 6;
      const hw = 30.2 - ty * ty * 2.1;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        let v = 0.56 + 0.32 * cyl - 0.30 * nx - ty * 0.22;
        if (ty < -0.25 && nx < 0.1 && nx > -0.78) v += 0.18;
        if (y === 31) v += 0.08;
        if (y >= 41) v -= 0.22;
        lay[y * S + x] = pick(potR, v, x, y, 0.06);
      }
    }
    // Tiny inner rim lip shadow edge between soil and white rim
    for (let x = cx - 25; x <= cx + 25; x++) {
      const ny = Math.round(31 + Math.sqrt(Math.max(0, 1 - ((x - cx) / 26) ** 2)) * 1.4);
      if (ny > 29 && ny < 35) lay[ny * S + x] = mix(lay[ny * S + x] || INK_S, INK_P, 0.35);
    }
    stampOutline(potBuf, lay, INK_P, 0.72, 46, 20, 118, 98);
    lay.fill(0);
  })();

  // Leaf descriptors matching pothos_vine_16bit layout (scaled ~2.4x to 164px)
  const leafDefs = [
    // Back crown leaves
    { id: 0, bx: 67, by: 27, sz: 16.0, ang: -2.0, pat: 1.0, group: 2, f: 0.4, sIdx: 1, back: true },
    { id: 1, bx: 99, by: 27, sz: 16.0, ang: -1.1, pat: 2.0, group: 2, f: 0.4, sIdx: 2, back: true },
    // Left trailing vine leaves
    { id: 2, bx: 43, by: 58, sz: 16.8, ang: 2.35, pat: 3.1, group: 0, f: 0.30, sIdx: 3 },
    { id: 3, bx: 29, by: 84, sz: 17.5, ang: 1.95, pat: 4.3, group: 0, f: 0.65, sIdx: 4 },
    { id: 4, bx: 36, by: 109, sz: 16.2, ang: 1.40, pat: 5.2, group: 0, f: 0.90, sIdx: -1 },
    { id: 5, bx: 46, by: 132, sz: 15.0, ang: 1.15, pat: 6.4, group: 0, f: 1.15, sIdx: 5 },
    // Right trailing vine leaves
    { id: 6, bx: 121, by: 58, sz: 16.8, ang: 0.78, pat: 7.1, group: 1, f: 0.30, sIdx: 2 },
    { id: 7, bx: 134, by: 84, sz: 17.5, ang: 1.18, pat: 8.2, group: 1, f: 0.65, sIdx: 6 },
    { id: 8, bx: 125, by: 111, sz: 16.2, ang: 1.72, pat: 9.4, group: 1, f: 0.90, sIdx: -1 },
    { id: 9, bx: 113, by: 134, sz: 15.0, ang: 1.98, pat: 10.5, group: 1, f: 1.15, sIdx: 7 },
    // Center overflowing canopy leaves
    { id: 10, bx: 65, by: 44, sz: 16.8, ang: 2.15, pat: 11.1, group: 2, f: 0.30, sIdx: -1 },
    { id: 11, bx: 99, by: 44, sz: 16.8, ang: 0.95, pat: 12.2, group: 2, f: 0.30, sIdx: -1 },
    { id: 12, bx: 82, by: 29, sz: 18.0, ang: -1.57, pat: 13.3, group: 2, f: 0.25, sIdx: 0 },
    { id: 13, bx: 82, by: 70, sz: 15.8, ang: 1.62, pat: 14.4, group: 2, f: 0.55, sIdx: 4 },
    { id: 14, bx: 79, by: 101, sz: 15.0, ang: 1.52, pat: 15.5, group: 2, f: 1.00, sIdx: -1 },
  ];

  // Pre-bake glossy marbled heart leaves (normal & sheen version) for ultra-fast stamping!
  function bakeLeaf(def, sheen) {
    const sz = def.sz, ang = def.ang, pat = def.pat;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(sz * 1.52) + 2;
    const w = rad * 2 + 1;
    const pix = new Uint32Array(w * w);
    const tmp = new Uint32Array(w * w);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = (dx * ca + dy * sa) / sz;
        const v = (-dx * sa + dy * ca) / sz;
        const t = u + 0.38;
        if (t < 0 || t > 1.48) continue;
        let halfW;
        if (t < 0.44) {
          const av = Math.abs(v);
          const q = (av - 0.33) / 0.37;
          if (q * q + ((t - 0.31) / 0.31) ** 2 > 1.0) continue;
          if (av < 0.09 && t < 0.17) continue;
          halfW = 0.72;
        } else {
          const s = (t - 0.44) / 1.04;
          halfW = 0.70 * Math.pow(Math.max(0, 1 - s), 0.76);
          if (Math.abs(v) > halfW) continue;
        }
        const pxX = dx + rad, pxY = dy + rad;
        // 3D folded plump blade profile along central midrib
        const normV = v / Math.max(0.15, halfW);
        const fold = Math.abs(normV);
        const light = 0.56 - dx / (sz * 2.6) - dy / (sz * 2.8) + (1 - fold) * 0.12;
        const veinD = Math.abs(v);
        const isMainVein = veinD < 0.055 && t > 0.18 && t < 1.28;
        // Arched lateral veins
        const latPhase = (t - 0.24 - Math.abs(v) * 0.52) * 3.6;
        const latFrac = latPhase - Math.floor(latPhase);
        const isLatVein = t > 0.28 && t < 1.18 && veinD > 0.07 && Math.abs(latFrac - 0.5) < 0.055;
        // Organic marbled golden variegation
        const nv = vn(u * 2.8 + pat * 1.7, v * 3.2 - pat * 1.3);
        const streak = Math.sin(u * 4.2 + nv * 2.4 + pat) * Math.cos(v * 4.8 - nv * 1.8 - pat * 0.7);
        const isVar = t > 0.18 && t < 1.32 && (streak > 0.22 || (nv > 0.68 && v < 0.2));
        let col;
        if (isVar) {
          const vv = clamp(0.45 + light * 0.42 + (streak - 0.22) * 0.45 - (isLatVein ? 0.14 : 0), 0, 1);
          col = pick(varR, vv, pxX, pxY, 0.09);
        } else {
          let lv = light - (t > 1.05 ? 0.16 : 0) - (isLatVein ? 0.12 : 0) + (fold > 0.78 ? -0.10 : 0);
          if (isMainVein) lv = (v < 0 ? 0.78 : 0.34) - t * 0.15;
          col = pick(leafR, lv, pxX, pxY, 0.09);
        }
        // Soft glossy leaf sheen band
        if (sheen && Math.abs((u - 0.18) + v * 0.65) < 0.14 && t > 0.22 && t < 0.96) {
          col = mix(col, sheenC, 0.68);
        } else if (u < 0.32 && v < -0.10 && v > -0.46 && t > 0.20) {
          col = mix(col, sheenMid, 0.32);
        }
        tmp[pxY * w + pxX] = col;
      }
    }
    // Selective dark forest outline
    for (let y = 1; y < w - 1; y++) {
      const r = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = r + x;
        if (tmp[i]) pix[i] = tmp[i];
        else {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - w] || tmp[i + w];
          if (n) pix[i] = mix(n, INK_G, 0.76);
        }
      }
    }
    return { w, rad, pix };
  }

  const leafBaked = leafDefs.map((d) => [bakeLeaf(d, false), bakeLeaf(d, true)]);

  function drawVine(dst, pts) {
    lay.fill(0);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      const steps = Math.ceil(len) * 2;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const cx = x0 + (x1 - x0) * f;
        const cy = y0 + (y1 - y0) * f;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > 5.0) continue;
            const pxX = Math.round(cx + dx), pxY = Math.round(cy + dy);
            if (pxX < 3 || pxY < 3 || pxX >= S - 3 || pxY >= S - 3) continue;
            const lv = 0.55 - dx * 0.16 - dy * 0.18 + (k % 18 === 0 ? 0.18 : 0);
            lay[pxY * S + pxX] = pick(vineR, lv, pxX, pxY, 0.06);
          }
        }
      }
    }
    stampOutline(dst, lay, INK_G, 0.72, 16, 30, 148, 150);
    lay.fill(0);
  }

  function stampSprite(dst, sp, cx, cy) {
    const ox = Math.round(cx) - sp.rad;
    const oy = Math.round(cy) - sp.rad;
    const w = sp.w, p = sp.pix;
    for (let y = 0; y < w; y++) {
      const ty = oy + y;
      if (ty < 2 || ty >= S - 2) continue;
      const sr = y * w, dr = ty * S;
      for (let x = 0; x < w; x++) {
        const c = p[sr + x];
        if (!c) continue;
        const tx = ox + x;
        if (tx >= 2 && tx < S - 2) dst[dr + tx] = c;
      }
    }
  }

  // Subtle ambient shadow on pot behind trailing center leaves
  function drawLeaf(dst, def, sw, sheenIdx) {
    const sp = leafBaked[def.id][def.sIdx === sheenIdx ? 1 : 0];
    const oy = Math.abs(sw) * 0.35 * def.f;
    stampSprite(dst, sp, def.bx + sw * def.f, def.by + oy);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swL = Math.sin(ph) * 5.0;
    const swR = Math.sin(ph - 0.7) * 5.0;
    const swC = Math.sin(ph + 0.5) * 2.6;
    const sws = [swL, swR, swC];
    const sheenIdx = Math.floor((t / N) * 8);

    work.fill(0);
    // Back leaves above rim
    drawLeaf(work, leafDefs[0], swC, sheenIdx);
    drawLeaf(work, leafDefs[1], swC, sheenIdx);

    // Ceramic pot + soil
    for (let i = 0; i < S * S; i++) if (potBuf[i]) work[i] = potBuf[i];

    // Left, right, center trailing vines
    drawVine(work, [
      [60, 39], [46 + swL * 0.25, 53], [34 + swL * 0.5, 75],
      [29 + swL * 0.8, 99], [34 + swL, 121], [44 + swL * 1.1, 135],
    ]);
    drawVine(work, [
      [104, 39], [118 + swR * 0.25, 53], [130 + swR * 0.5, 77],
      [133 + swR * 0.8, 101], [126 + swR, 123], [116 + swR * 1.1, 137],
    ]);
    drawVine(work, [
      [82, 39], [80 + swC * 0.4, 60], [82 + swC * 0.8, 82], [79 + swC, 101],
    ]);

    // Front leaves
    for (let i = 2; i < leafDefs.length; i++) {
      const d = leafDefs[i];
      drawLeaf(work, d, sws[d.group], sheenIdx);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pothos_vine_hi;
},
function(){
const fiddle_leaf_fig_hi = (() => {
  // ウンベラータ 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const INK_B = hex("#261914");
  const INK_G = hex("#18321e");
  const barkR = ramp(["#4f3122", "#6e4630", "#986946", "#bf9165", "#dec093", "#eed5ae"], 10);
  const leafR = ramp(["#194528", "#276436", "#3d8f48", "#61b658", "#8cd46c", "#b8ea88", "#e2f8b4"], 14);
  const sheenGlow = hex("#eaffc8");
  const sheenPeak = hex("#fcffe8");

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

  // Pre-bake slender S-curved warm-brown umbellata trunk & side branches (no pot)
  const trunkBuf = new Uint32Array(S * S);
  (function bakeTrunk() {
    for (let y = 62; y <= 141; y++) {
      const t = (141 - y) / 79;
      const cx = 80 + Math.sin(t * Math.PI * 1.25 - 0.55) * 11.6;
      const r = y > 130 ? 6.4 + (y - 130) * 1.15 : (5.4 - t * 1.55);
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx++) {
        const nx = dx / Math.max(1, r);
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        const fiber = vn(dx * 0.9, y * 0.14);
        const node = Math.sin(y * 0.36 + nx * 1.5) > 0.92 ? -0.10 : 0;
        let v = 0.35 + cyl * 0.36 - nx * 0.32 + (fiber - 0.5) * 0.22 + node;
        if (y > 137) v -= (y - 137) * 0.06;
        const pxX = Math.round(cx + dx);
        lay[y * S + pxX] = pick(barkR, v, pxX, y, 0.09);
      }
    }
    // Delicate root flare feet
    for (let dx = -15; dx <= 15; dx++) {
      const ax = Math.abs(dx);
      const ry = 141 - Math.floor(ax * 0.22);
      const rx = 74 + dx;
      const h = ax < 8 ? 3 : 2;
      for (let j = 0; j < h; j++) {
        const v = 0.44 - dx / 36 - j * 0.12 + (h2(rx, ry + j) - 0.5) * 0.1;
        if (ry + j < S - 2) lay[(ry + j) * S + rx] = pick(barkR, v, rx, ry + j, 0.08);
      }
    }
    // Graceful forked side branches
    const branches = [
      [[77, 101], [58, 89], [46, 82]],
      [[87, 87], [106, 77], [118, 70]],
      [[84, 67], [70, 50]],
      [[89, 70], [106, 53]],
    ];
    for (const segs of branches) {
      for (let i = 0; i < segs.length - 1; i++) {
        const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
        for (let k = 0; k <= 34; k++) {
          const f = k / 34;
          const bx = x0 + (x1 - x0) * f, by = y0 + (y1 - y0) * f;
          const rr0 = 3.0 - (i * 0.45 + f * 0.55);
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (dx * dx + dy * dy > rr0 * rr0) continue;
              const pxX = Math.round(bx + dx), pxY = Math.round(by + dy);
              const v = 0.55 - dy * 0.14 - dx * 0.08;
              lay[pxY * S + pxX] = pick(barkR, v, pxX, pxY, 0.07);
            }
          }
        }
      }
    }
    stampOutline(trunkBuf, lay, INK_B, 0.78, 38, 44, 126, 148);
    lay.fill(0);
  })();

  // Pre-bake 7 large velvety heart-shaped leaves with stored vein-glow map for fast animation!
  const leafDefs = [
    { cx: 60, cy: 53, sz: 25.4, ang: -2.18, ph: 1, sOff: -0.20 },
    { cx: 106, cy: 50, sz: 24.4, ang: -0.78, ph: 2, sOff: -0.06 },
    { cx: 82, cy: 42, sz: 25.8, ang: -1.52, ph: 0, sOff: 0.00 },
    { cx: 46, cy: 82, sz: 23.6, ang: 2.75, ph: 0, sOff: -0.28 },
    { cx: 118, cy: 75, sz: 24.0, ang: 0.28, ph: 1, sOff: 0.06 },
    { cx: 70, cy: 72, sz: 21.2, ang: 1.95, ph: 2, sOff: -0.14 },
    { cx: 99, cy: 94, sz: 20.6, ang: 0.72, ph: 0, sOff: 0.14 },
  ];

  function bakeLeaf(def) {
    const sz = def.sz, ca = Math.cos(def.ang), sa = Math.sin(def.ang);
    const rad = Math.ceil(sz * 1.48) + 2, w = rad * 2 + 1;
    const baseCol = new Uint32Array(w * w);
    const tmp = new Uint32Array(w * w);
    // veinMask: 0=none, 1=blade near vein, 2=vein line; tPos: quantized 0..255 along leaf
    const veinType = new Uint8Array(w * w);
    const tPos = new Uint8Array(w * w);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = (dx * ca + dy * sa) / sz;
        const v = (-dx * sa + dy * ca) / sz;
        const t = u + 0.44;
        if (t < 0 || t > 1.38) continue;
        let halfW;
        if (t < 0.48) {
          const av = Math.abs(v);
          const q = (av - 0.38) / 0.44;
          if (q * q + ((t - 0.38) / 0.38) ** 2 > 1.0) continue;
          if (av < 0.08 && t < 0.16) continue;
          halfW = 0.84;
        } else {
          const s = (t - 0.48) / 0.90;
          halfW = 0.82 * Math.pow(Math.max(0, 1 - s), 0.72);
          if (Math.abs(v) > halfW) continue;
        }
        const pxX = dx + rad, pxY = dy + rad, idx = pxY * w + pxX;
        const av = Math.abs(v);
        const mainV = av < 0.048 && t > 0.16 && t < 1.24;
        // Arched graceful lateral veins curving outward
        const lp = (t - 0.22 - av * 0.46) * 3.8;
        const lf = lp - Math.floor(lp);
        const sideV = t > 0.25 && t < 1.15 && av > 0.055 && Math.abs(lf - 0.5) < 0.052;
        const dimp = (vn(u * 4.5 + def.cx * 0.1, v * 4.5 + def.cy * 0.1) - 0.5) * 0.12;
        const pillow = Math.sin(clamp(lf, 0, 1) * Math.PI) * 0.06;
        let lv = 0.58 - dx / (sz * 2.5) - dy / (sz * 2.6) + dimp + pillow;
        if (av / Math.max(0.18, halfW) > 0.84) lv -= 0.10;
        if (mainV) {
          lv = (v < 0 ? 0.84 : 0.68) - t * 0.10;
          veinType[idx] = 2;
        } else if (sideV) {
          lv = (lf < 0.5 ? 0.74 : 0.36) - av * 0.08;
          veinType[idx] = 2;
        } else if (av < 0.22) {
          veinType[idx] = 1;
        }
        tmp[idx] = pick(leafR, lv, pxX, pxY, 0.09);
        tPos[idx] = clamp(((t / 1.32) * 255) | 0, 0, 255);
      }
    }
    for (let y = 1; y < w - 1; y++) {
      const r = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = r + x;
        if (tmp[i]) baseCol[i] = tmp[i];
        else {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - w] || tmp[i + w];
          if (n) baseCol[i] = mix(n, INK_G, 0.74);
        }
      }
    }
    return { w, rad, baseCol, veinType, tPos, cx: def.cx, cy: def.cy, ph: def.ph, sOff: def.sOff };
  }

  const baked = leafDefs.map(bakeLeaf);

  function stampLeaf(dst, sp, dy, sheenWave) {
    const ox = sp.cx - sp.rad, oy = sp.cy + dy - sp.rad;
    const w = sp.w, bc = sp.baseCol, vt = sp.veinType, tp = sp.tPos;
    const wave = sheenWave + sp.sOff;
    const active = wave > -0.35 && wave < 1.35;
    for (let y = 0; y < w; y++) {
      const ty = oy + y;
      if (ty < 2 || ty >= S - 2) continue;
      const sr = y * w, dr = ty * S;
      for (let x = 0; x < w; x++) {
        const si = sr + x;
        let c = bc[si];
        if (!c) continue;
        if (active && vt[si]) {
          const dS = Math.abs(tp[si] / 255 - wave);
          if (vt[si] === 2) {
            if (dS < 0.16) c = mix(c, sheenPeak, 0.78);
            else if (dS < 0.30) c = mix(c, sheenGlow, 0.45);
          } else if (dS < 0.10) {
            c = mix(c, sheenGlow, 0.32);
          }
        }
        const tx = ox + x;
        if (tx >= 2 && tx < S - 2) dst[dr + tx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const dys = [
      Math.round(Math.sin(ph) * 2.8),
      Math.round(Math.sin(ph - 1.1) * 2.8),
      Math.round(Math.sin(ph + 1.1) * 2.8),
    ];
    const sheenWave = (t / N) * 1.8 - 0.3;

    work.fill(0);
    // Back canopy leaves
    stampLeaf(work, baked[0], dys[baked[0].ph], sheenWave);
    stampLeaf(work, baked[1], dys[baked[1].ph], sheenWave);
    stampLeaf(work, baked[2], dys[baked[2].ph], sheenWave);

    // Trunk
    for (let i = 0; i < S * S; i++) if (trunkBuf[i]) work[i] = trunkBuf[i];

    // Front canopy leaves
    stampLeaf(work, baked[3], dys[baked[3].ph], sheenWave);
    stampLeaf(work, baked[4], dys[baked[4].ph], sheenWave);
    stampLeaf(work, baked[5], dys[baked[5].ph], sheenWave);
    stampLeaf(work, baked[6], dys[baked[6].ph], sheenWave);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fiddle_leaf_fig_hi;
},
function(){
const pachira_tree_hi = (() => {
  // パキラ 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const INK_B = hex("#261712");
  const INK_G = hex("#122d1a");
  const barkR = ramp(["#472a1c", "#6c4129", "#98633e", "#c28c5a", "#e1b682", "#f0cfa2"], 11);
  const leafR = ramp(["#113c20", "#1e6132", "#328e42", "#4db44e", "#76d15e", "#a8e678", "#d6f9a6"], 13);
  const sheenC = hex("#f0ffcf");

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

  // Pre-bake iconic 3-strand braided pachira trunk (no pot)
  const trunkBuf = new Uint32Array(S * S);
  (function bakeTrunk() {
    const freq = Math.PI * 3.1;
    const strandCols = new Uint32Array(S * S);
    for (let y = 143; y >= 74; y--) {
      const t = (143 - y) / 69;
      const amp = 11.2 - t * 3.4;
      const strands = [0, 1, 2].map((idx) => {
        const a = t * freq + idx * (TAU / 3);
        return { x: 82 + Math.sin(a) * amp, z: Math.cos(a), idx };
      });
      strands.sort((a, b) => a.z - b.z);
      for (const st of strands) {
        const r = y > 133 ? 6.6 + (y - 133) * 0.65 : 5.6;
        const cx = st.x;
        const ir = Math.ceil(r) + 1;
        for (let dx = -ir; dx <= ir; dx++) {
          const pxX = Math.round(cx + dx);
          const ad = Math.abs(pxX - cx);
          if (ad <= r) {
            const nx = (pxX - cx) / r;
            const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
            const grain = (vn(pxX * 0.7, y * 0.16) - 0.5) * 0.16;
            const zShade = (st.z + 1) * 0.22;
            const v = 0.24 + cyl * 0.34 - nx * 0.28 + zShade + grain - (y > 138 ? (y - 138) * 0.05 : 0);
            strandCols[y * S + pxX] = pick(barkR, v, pxX, y, 0.08);
          } else if (ad <= r + 1.05 && st.z > -0.25) {
            strandCols[y * S + pxX] = INK_B;
          }
        }
      }
    }
    stampOutline(trunkBuf, strandCols, INK_B, 0.80, 56, 70, 108, 148);
    // Green leafy crown collar at top of braid
    for (let y = 63; y <= 76; y++) {
      const hw = 7.5 - Math.abs(y - 70) * 0.2;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const nx = (x - 82) / hw;
        const v = 0.48 - nx * 0.26 - (y - 63) * 0.025 + (h2(x, y) - 0.5) * 0.08;
        lay[y * S + x] = pick(leafR, v, x, y, 0.08);
      }
    }
    stampOutline(trunkBuf, lay, INK_G, 0.76, 70, 60, 94, 80);
    lay.fill(0);
  })();

  // Pre-bake 5 palmate 5-leaflet fans (normal & gloss highlight!)
  const clusters = [
    { cx: 60, cy: 50, baseAng: -2.05, sz: 32.5, group: 0, swMul: 0.5, sIdx: 1, back: true },
    { cx: 104, cy: 50, baseAng: -1.08, sz: 32.5, group: 1, swMul: 0.5, sIdx: 4, back: true },
    { cx: 43, cy: 72, baseAng: 2.75, sz: 30.8, group: 0, swMul: 0.8, sIdx: 2, back: false },
    { cx: 121, cy: 72, baseAng: 0.38, sz: 30.8, group: 1, swMul: 0.8, sIdx: 5, back: false },
    { cx: 82, cy: 55, baseAng: -1.57, sz: 34.8, group: 2, swMul: 0.6, sIdx: 0, back: false },
  ];

  function bakeCluster(def, shine) {
    const rMax = Math.ceil(def.sz * 1.25) + 4;
    const w = rMax * 2 + 1;
    const tmp = new Uint32Array(w * w);
    const pix = new Uint32Array(w * w);
    const spread = [-1.22, -0.62, 0.0, 0.62, 1.22];
    const lens = [0.76, 0.94, 1.08, 0.94, 0.76];
    // Draw from outer back leaflets toward central hero leaflet
    const order = [0, 4, 1, 3, 2];
    for (const i of order) {
      const len = def.sz * lens[i];
      const wid = def.sz * 0.225;
      const a = def.baseAng + spread[i];
      const ca = Math.cos(a), sa = Math.sin(a);
      const rad = Math.ceil(len + wid) + 2;
      const oneTmp = new Uint32Array(w * w);
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (u < 0 || u > len) continue;
          const t = u / len;
          const halfW = wid * Math.sin(Math.pow(t, 0.70) * Math.PI);
          if (Math.abs(v) > halfW) continue;
          const pxX = rMax + dx, pxY = rMax + dy;
          if (pxX < 1 || pxY < 1 || pxX >= w - 1 || pxY >= w - 1) continue;
          const nv = v / Math.max(0.5, halfW);
          const isMid = Math.abs(v) < 0.72 && t > 0.12 && t < 0.88;
          const latP = (t - 0.12 - Math.abs(nv) * 0.22) * 8.5;
          const latF = latP - Math.floor(latP);
          const isLat = t > 0.16 && t < 0.86 && Math.abs(v) > 0.9 && Math.abs(latF - 0.5) < 0.08;
          let lv = 0.56 - nv * 0.24 - dy / (len * 3.0) - (t > 0.82 ? 0.18 : 0) - (isLat ? 0.10 : 0);
          if (isMid) lv = (v < 0 ? 0.80 : 0.62) - t * 0.08;
          let c = pick(leafR, lv, pxX, pxY, 0.09);
          if (shine && (i === 1 || i === 2) && t > 0.22 && t < 0.66 && v < 0.4 && v > -halfW * 0.62) {
            c = mix(c, sheenC, 0.58);
          }
          oneTmp[pxY * w + pxX] = c;
        }
      }
      // Subtle internal outline between overlapping leaflets
      for (let y = 1; y < w - 1; y++) {
        const r = y * w;
        for (let x = 1; x < w - 1; x++) {
          const idx = r + x;
          if (oneTmp[idx]) tmp[idx] = oneTmp[idx];
          else if (oneTmp[idx - 1] || oneTmp[idx + 1] || oneTmp[idx - w] || oneTmp[idx + w]) {
            if (tmp[idx]) tmp[idx] = mix(tmp[idx], INK_G, 0.62);
          }
        }
      }
    }
    // Outer selective outline
    for (let y = 1; y < w - 1; y++) {
      const r = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = r + x;
        if (tmp[idx]) pix[idx] = tmp[idx];
        else {
          const n = tmp[idx - 1] || tmp[idx + 1] || tmp[idx - w] || tmp[idx + w];
          if (n) pix[idx] = mix(n, INK_G, 0.78);
        }
      }
    }
    // Tiny bright stem hub dot
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) pix[(rMax + dy) * w + (rMax + dx)] = pick(leafR, 0.72 - (dx + dy) * 0.08, dx, dy, 0.05);
      }
    }
    return { w, rMax, pix };
  }

  const bakedClusters = clusters.map((c) => [bakeCluster(c, false), bakeCluster(c, true)]);

  function drawPetiole(dst, cx, cy) {
    const px0 = 82, py0 = 67;
    lay.fill(0);
    for (let k = 0; k <= 30; k++) {
      const f = k / 30;
      const sx = px0 + (cx - px0) * f, sy = py0 + (cy - py0) * f;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 3.6) continue;
        const ix = Math.round(sx + dx), iy = Math.round(sy + dy);
        lay[iy * S + ix] = pick(leafR, 0.48 - dy * 0.14 - dx * 0.08, ix, iy, 0.05);
      }
    }
    stampOutline(dst, lay, INK_G, 0.74, 34, 42, 130, 82);
    lay.fill(0);
  }

  function stampCluster(dst, def, idx, sw, shineIdx) {
    const dx = Math.round(sw * def.swMul);
    const dy = def.swMul > 0.7 ? Math.round(Math.abs(sw) * 0.45) : 0;
    const cx = def.cx + dx, cy = def.cy + dy;
    drawPetiole(dst, cx, cy);
    const sp = bakedClusters[idx][def.sIdx === shineIdx ? 1 : 0];
    const ox = cx - sp.rMax, oy = cy - sp.rMax;
    const w = sp.w, p = sp.pix;
    // Gentle shear flex at outer tips proportional to distance from center!
    for (let y = 0; y < w; y++) {
      const ty = oy + y;
      if (ty < 2 || ty >= S - 2) continue;
      const sOff = Math.round(sw * 0.03 * (sp.rMax - y) * 0.45);
      const sr = y * w, dr = ty * S;
      for (let x = 0; x < w; x++) {
        const c = p[sr + x];
        if (!c) continue;
        const tx = ox + x + sOff;
        if (tx >= 2 && tx < S - 2) dst[dr + tx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swL = Math.sin(ph) * 3.4;
    const swR = Math.sin(ph - 0.8) * 3.4;
    const swT = Math.sin(ph + 0.6) * 2.6;
    const sws = [swL, swR, swT];
    const shineIdx = Math.floor((t / N) * 6);

    work.fill(0);
    stampCluster(work, clusters[0], 0, sws[0], shineIdx);
    stampCluster(work, clusters[1], 1, sws[1], shineIdx);
    for (let i = 0; i < S * S; i++) if (trunkBuf[i]) work[i] = trunkBuf[i];
    stampCluster(work, clusters[2], 2, sws[0], shineIdx);
    stampCluster(work, clusters[3], 3, sws[1], shineIdx);
    stampCluster(work, clusters[4], 4, sws[2], shineIdx);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pachira_tree_hi;
},
function(){
const staghorn_fern_hi = (() => {
  // ビカクシダ 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const INK_W = hex("#221410");
  const INK_S = hex("#252d1d");
  const INK_F = hex("#183028");
  const woodR = ramp(["#341d14", "#4f2c1c", "#6f4228", "#915d39", "#b37c50", "#cfa070"], 11);
  const shieldR = ramp(["#454b28", "#656d3a", "#899153", "#adb570", "#cfd492"], 10);
  const frondR = ramp(["#28503e", "#3d725b", "#5c977b", "#84bda0", "#b2dcc5", "#d8f2e4", "#f3fff9"], 13);
  const glintC = hex("#f4fff9");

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

  // Pre-bake dark brown wood mounting plaque + overlapping scalloped shield fronds (no wall)
  const backBuf = new Uint32Array(S * S);
  (function bakeBack() {
    for (let y = 21; y <= 112; y++) {
      for (let x = 45; x <= 119; x++) {
        const dx = Math.max(0, Math.abs(x - 82) - 30);
        const dy = Math.max(0, Math.abs(y - 66) - 38);
        if (dx * dx + dy * dy > 56) continue;
        // Rich vertical wood grain + bevel edge
        const grain = vn(x * 0.42 + Math.sin(y * 0.08) * 1.4, y * 0.07) * 0.6 + vn(x * 1.1, y * 0.22) * 0.4;
        let v = 0.34 + grain * 0.42 - (x - 45) / 190 - (y - 21) / 260;
        if (y < 27) v += (27 - y) * 0.045;
        if (x < 50) v += (50 - x) * 0.03;
        if (x > 113) v -= (x - 113) * 0.045;
        if (y > 105) v -= (y - 105) * 0.045;
        // Subtle vertical board seam
        if (Math.abs(x - 82) === 1 && y < 44) v -= 0.14;
        lay[y * S + x] = pick(woodR, v, x, y, 0.08);
      }
    }
    // Hanging brass/iron mounting nail hole near top center
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 9) continue;
        const ix = 82 + dx, iy = 31 + dy;
        lay[iy * S + ix] = d2 < 4 ? (dy < 0 ? hex("#c8ab7c") : hex("#332318")) : hex("#6a4e36");
      }
    }
    stampOutline(backBuf, lay, INK_W, 0.80, 40, 16, 124, 118);
    lay.fill(0);

    // Three overlapping scalloped shield fronds
    const shields = [
      { cx: 72, cy: 65, rx: 25.5, ry: 27.8, base: 0.56 },
      { cx: 94, cy: 65, rx: 24.5, ry: 26.5, base: 0.42 },
      { cx: 82, cy: 73, rx: 22.0, ry: 21.4, base: 0.68 },
    ];
    for (const sh of shields) {
      const irx = Math.ceil(sh.rx * 1.15) + 2, iry = Math.ceil(sh.ry * 1.15) + 2;
      for (let dy = -iry; dy <= iry; dy++) {
        for (let dx = -irx; dx <= irx; dx++) {
          const ang = Math.atan2(dy, dx);
          const sc = 1 + (dy < 0 ? 0.085 * Math.sin(ang * 5.2 + sh.cx * 0.1) : 0.03 * Math.sin(ang * 4));
          const d = Math.hypot(dx / (sh.rx * sc), dy / (sh.ry * sc));
          if (d > 1.0) continue;
          const ix = Math.round(sh.cx + dx), iy = Math.round(sh.cy + dy);
          // Delicate branching papery veins radiating upward
          const vLine = Math.abs(Math.sin(ang * 4.5 + d * 1.6));
          let v = sh.base - d * 0.24 - dy / (sh.ry * 3.0) - dx / (sh.rx * 3.6);
          if (d > 0.2 && d < 0.94 && vLine < 0.12) v -= 0.18;
          // Aged slightly dry brownish rim near outer edges
          let c = pick(shieldR, v, ix, iy, 0.09);
          if (d > 0.85 && dy > 2) c = mix(c, hex("#5c4428"), 0.42);
          lay[iy * S + ix] = c;
        }
      }
      stampOutline(backBuf, lay, INK_S, 0.72, 42, 30, 124, 108);
      lay.fill(0);
    }
  })();

  // Fast segment drawer into lay buffer with sheen factor
  const gTBuf = new Uint8Array(S * S);
  function drawBranch(pts, w0, w1, sheenT) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 22;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const gT = (i + f) / n;
        const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * gT;
        const ir = Math.ceil(r);
        const dS = Math.abs(gT - sheenT);
        for (let dy = -ir; dy <= ir; dy++) {
          const ty = Math.round(y + dy);
          if (ty < 2 || ty >= S - 2) continue;
          const row = ty * S;
          for (let dx = -ir; dx <= ir; dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            const tx = Math.round(x + dx);
            if (tx < 2 || tx >= S - 2) continue;
            const nx = dx / Math.max(1, r), ny = dy / Math.max(1, r);
            // Velvety silver-mint trichome fuzz texture
            const fuzz = (h2(tx, ty) - 0.5) * 0.14;
            let v = 0.56 - nx * 0.30 - ny * 0.28 + fuzz - (1 - gT) * 0.10;
            // Central shallow leaf furrow
            if (Math.abs(nx + 0.1) < 0.18 && gT < 0.72) v -= 0.08;
            let c = pick(frondR, v, tx, ty, 0.09);
            if (dS < 0.10) c = mix(c, glintC, 0.65);
            else if (dS < 0.22 && v > 0.44) c = mix(c, glintC, 0.30);
            lay[row + tx] = c;
          }
        }
      }
    }
  }

  function drawAntler(dst, side, sw, sheenT) {
    const sx = side;
    const s1 = sw * 1.1, s2 = sw * 1.8;
    lay.fill(0);
    drawBranch([
      [82 + sx * 7, 72],
      [82 + sx * 24, 82],
      [82 + sx * 39 + s1 * 0.5, 104],
      [82 + sx * 41 + s1, 125],
    ], 7.4, 5.2, sheenT);
    drawBranch([
      [82 + sx * 39 + s1 * 0.5, 104],
      [82 + sx * 51 + s2 * 0.7, 121],
      [82 + sx * 58 + s2, 138],
    ], 5.3, 3.3, sheenT);
    drawBranch([
      [82 + sx * 39 + s1 * 0.5, 104],
      [82 + sx * 29 + s2 * 0.6, 123],
      [82 + sx * 24 + s2 * 0.9, 142],
    ], 5.0, 3.1, sheenT);
    drawBranch([
      [82 + sx * 24, 82],
      [82 + sx * 46 + s1 * 0.6, 87],
      [82 + sx * 60 + s1, 97],
    ], 4.8, 2.8, sheenT);
    stampOutline(dst, lay, INK_F, 0.78, 12, 62, 152, 152);
    lay.fill(0);
  }
  void gTBuf;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swL = Math.sin(ph) * 3.4;
    const swR = Math.sin(ph - 0.9) * 3.4;
    const swC = Math.sin(ph + 0.5) * 2.6;
    const sheenT = (t / N) * 1.5 - 0.25;

    work.set(backBuf);

    // Center smaller drooping antler frond
    lay.fill(0);
    drawBranch([
      [82, 75],
      [80 + swC * 0.5, 97],
      [75 + swC, 121],
      [70 + swC * 1.2, 138],
    ], 6.8, 3.6, sheenT);
    drawBranch([
      [80 + swC * 0.5, 99],
      [92 + swC * 0.8, 118],
      [96 + swC * 1.1, 135],
    ], 5.1, 3.1, sheenT);
    stampOutline(work, lay, INK_F, 0.78, 56, 65, 112, 146);
    lay.fill(0);

    drawAntler(work, -1, swL, sheenT - 0.1);
    drawAntler(work, 1, swR, sheenT + 0.1);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return staghorn_fern_hi;
},
function(){
const lithops_plant_hi = (() => {
  // リトープス 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const INK_G = hex("#1e2620");
  const INK_T = hex("#2e1614");
  const INK_Y = hex("#683d08");
  const sageR = ramp(["#36463b", "#4e6452", "#728b71", "#98b091", "#bfd0b0", "#dbe4cb"], 11);
  const sageWin = hex("#455b48");
  const terraR = ramp(["#451f1a", "#6c3329", "#984c3c", "#c27057", "#e09c7c", "#efc1a3"], 11);
  const terraWin = hex("#582722");
  const petalR = ramp(["#b3680c", "#d98f16", "#f5be22", "#ffe04c", "#fff59a", "#fffde0"], 12);
  const centerR = ramp(["#9c4e0e", "#cc7416", "#f5b028", "#ffea74", "#fffce0"], 8);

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

  function drawPebble(dst, cx, cy, rx, h, pR, winCol, ink, cleftW, seed) {
    lay.fill(0);
    // Tapered plump stone-like body
    for (let dy = 0; dy <= h; dy++) {
      const t = dy / h;
      const wSc = t < 0.72 ? 1.0 - t * 0.14 : Math.max(0.46, 0.90 - (t - 0.72) * 1.45);
      const hw = rx * wSc;
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / hw;
        if (dy === 0 && Math.abs(nx) > 0.78) continue;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.92));
        const dust = (vn((cx + dx) * 0.25, (cy + dy) * 0.25) - 0.5) * 0.14;
        let v = 0.36 + cyl * 0.34 - nx * 0.28 - t * 0.20 + dust;
        if (dy < 6) v += (6 - dy) * 0.03;
        if (t > 0.80) v -= (t - 0.80) * 0.45;
        const ix = cx + dx, iy = cy + dy;
        lay[iy * S + ix] = pick(pR, v, ix, iy, 0.09);
      }
    }
    // Mottled flat domed top face with translucent markings & central cleft
    const ry = 17.0;
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy - 2;
        if (Math.abs(dx) <= cleftW) {
          const depth = Math.abs(dx) / Math.max(1, cleftW);
          lay[iy * S + ix] = depth < 0.45 ? mix(winCol, ink, 0.72) : mix(winCol, ink, 0.36);
          continue;
        }
        const n1 = vn(dx * 0.18 + seed, dy * 0.22 - seed * 0.5);
        const n2 = vn(dx * 0.42 - seed, dy * 0.42 + seed);
        const net = Math.sin(dx * 0.36 + n1 * 3.8) * Math.cos(dy * 0.46 - n1 * 2.6);
        let v = 0.66 - d * 0.22 - dx / (rx * 3.8) - dy / (ry * 4.2) + (n2 - 0.5) * 0.14;
        let c = pick(pR, v, ix, iy, 0.08);
        // Classic darker sunken translucent lithops fissure channels
        if (net > 0.24 && d < 0.86 && Math.abs(dx) > cleftW + 2) {
          c = mix(c, winCol, clamp((net - 0.24) * 1.4, 0, 0.72));
        }
        // Bright subtle waxy pebble rim highlight
        if (d > 0.76 && d < 0.96 && dy < 3 && dx < 4) c = mix(c, pR[pR.length - 1], 0.36);
        lay[iy * S + ix] = c;
      }
    }
    // Extend cleft vertically down the front lip
    for (let dy = 0; dy <= 24; dy++) {
      const f = dy / 24;
      const cc = f < 0.48 ? mix(winCol, ink, 0.72) : mix(winCol, ink, 0.32 * (1 - f) + 0.1);
      lay[(cy + dy + 5) * S + cx] = cc;
      if (dy < 16) {
        lay[(cy + dy + 5) * S + cx - 1] = mix(lay[(cy + dy + 5) * S + cx - 1] || cc, ink, 0.28);
        lay[(cy + dy + 5) * S + cx + 1] = mix(lay[(cy + dy + 5) * S + cx + 1] || cc, ink, 0.20);
      }
    }
    stampOutline(dst, lay, ink, 0.78, cx - rx - 4, cy - 22, cx + rx + 4, cy + h + 4);
    lay.fill(0);
  }

  // Pre-bake rear terracotta pebble (never moves!) and front sage pebble states (cleft 2 or 4px)
  const terraBuf = new Uint32Array(S * S);
  drawPebble(terraBuf, 108, 88, 32, 46, terraR, terraWin, INK_T, 2, 7.2);

  const sageNarrow = new Uint32Array(S * S);
  sageNarrow.set(terraBuf);
  drawPebble(sageNarrow, 62, 95, 35, 48, sageR, sageWin, INK_G, 2, 2.4);

  const sageWide = new Uint32Array(S * S);
  sageWide.set(terraBuf);
  drawPebble(sageWide, 62, 95, 35, 48, sageR, sageWin, INK_G, 4, 2.4);

  // Draw crisp multi-petal daisy/chrysanthemum yellow lithops flower
  function drawDaisy(dst, cx, cy, openAmt) {
    lay.fill(0);
    // Short olive calyx stem peeking out of cleft
    for (let y = 0; y <= 16; y++) {
      for (let dx = -3; dx <= 2; dx++) {
        const ix = cx + dx, iy = cy + 6 + y;
        lay[iy * S + ix] = pick(sageR, 0.44 - dx * 0.12 - y * 0.015, ix, iy, 0.06);
      }
    }
    stampOutline(dst, lay, INK_G, 0.74, cx - 8, cy + 4, cx + 8, cy + 28);
    lay.fill(0);

    // 20 layered slender chrysanthemum-like yellow petals (back row + front row)
    const count = 20;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = pass; i < count; i += 2) {
        const a = (i / count) * TAU + (pass === 0 ? 0.08 : 0);
        const len = (pass === 0 ? 9.5 : 8.5) + openAmt * (pass === 0 ? 20.5 : 18.0);
        const dxDir = Math.cos(a);
        const dyDir = Math.sin(a) * (0.58 + openAmt * 0.24) - (1 - openAmt) * 0.56;
        const steps = 26;
        for (let k = 0; k <= steps; k++) {
          const f = k / steps;
          const pxX = cx + dxDir * len * f;
          const pxY = cy + dyDir * len * f - Math.sin(f * Math.PI) * 3.4 * (1 - openAmt);
          const w = (f > 0.15 && f < 0.88) ? 2.6 - Math.abs(f - 0.58) * 1.4 : 1.5;
          const ir = Math.ceil(w);
          const pv = 0.26 + f * 0.62 - (pass === 0 ? 0.14 : 0) - (dyDir > 0.25 ? 0.12 : 0);
          for (let oy = -ir; oy <= ir; oy++) {
            for (let ox = -ir; ox <= ir; ox++) {
              if (ox * ox + oy * oy > w * w) continue;
              const ix = Math.round(pxX + ox), iy = Math.round(pxY + oy);
              if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2) continue;
              lay[iy * S + ix] = pick(petalR, pv - oy * 0.06, ix, iy, 0.06);
            }
          }
        }
      }
      stampOutline(dst, lay, INK_Y, pass === 0 ? 0.58 : 0.68, cx - 38, cy - 38, cx + 38, cy + 32);
      lay.fill(0);
    }

    // Lush domed golden stamen cushion with tiny pollen flecks
    const cr = 5.5 + openAmt * 3.4, cry = cr * 0.76;
    const irx = Math.ceil(cr) + 1, iry = Math.ceil(cry) + 1;
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        const d = Math.hypot(dx / cr, dy / cry);
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy;
        const pollen = h2(ix * 2, iy * 2) > 0.65 ? 0.22 : -0.06;
        const v = 0.58 - d * 0.34 - dy / (cry * 2.5) - dx / (cr * 4.5) + pollen;
        lay[iy * S + ix] = pick(centerR, v, ix, iy, 0.08);
      }
    }
    stampOutline(dst, lay, INK_Y, 0.64, cx - 12, cy - 12, cx + 12, cy + 12);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const openAmt = 0.28 + 0.72 * (0.5 - 0.5 * Math.cos(ph));

    work.set(openAmt > 0.65 ? sageWide : sageNarrow);
    drawDaisy(work, 62, Math.round(70 - openAmt * 14), openAmt);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lithops_plant_hi;
},
function(){
const string_of_pearls_hi = (() => {
  // グリーンネックレス 12fps・48コマ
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

  const INK_G = hex("#112918");
  const stemC = hex("#1c4d2c");
  const pearlR = ramp(["#113f22", "#1d6634", "#329644", "#55c252", "#88e16c", "#bff69d", "#efffd9"], 14);
  const sparkC = hex("#fffff6");

  // Pre-bake spherical glossy jade-green pearl sprites (normal & sparkling!)
  function bakePearl(r, gloss) {
    const ir = Math.ceil(r) + 2;
    const w = ir * 2 + 1;
    const tmp = new Uint32Array(w * w);
    const pix = new Uint32Array(w * w);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        // Slight pointed succulent teardrop tip toward lower right!
        const tipStretch = (dx > 0 && dy > 0) ? 0.94 : 1.0;
        const d = Math.hypot(dx, dy) * tipStretch;
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
        // Warm bounced light rim at lower-right + deep top-left specular
        let v = 0.30 + nz * 0.40 - nx * 0.28 - ny * 0.28;
        // Translucent darker epidermal band signature of string-of-pearls
        const winBand = Math.abs(nx * 0.5 + ny * 0.7 - 0.22);
        if (winBand < 0.14 && d < r * 0.85) v -= 0.16;
        if (nx > 0.30 && ny > 0.36 && d > r * 0.65) v += 0.14;
        let c = pick(pearlR, v, dx + ir, dy + ir, 0.08);
        // Glossy specular highlight dot
        const sd = Math.hypot(nx + 0.36, ny + 0.36);
        if (sd < (gloss ? 0.30 : 0.24)) {
          c = sd < 0.15 ? sparkC : mix(c, sparkC, gloss ? 0.82 : 0.58);
        }
        if (gloss && sd < 0.42 && ny < -0.15 && nx < -0.15) c = mix(c, sparkC, 0.3);
        tmp[(dy + ir) * w + (dx + ir)] = c;
      }
    }
    for (let y = 1; y < w - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = row + x;
        if (tmp[i]) pix[i] = tmp[i];
        else {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - w] || tmp[i + w];
          if (n) pix[i] = mix(n, INK_G, 0.78);
        }
      }
    }
    return { w, ir, pix };
  }

  // Distinct pearl sizes matching the three strands + top crown mound
  const pSizes = [11.2, 10.6, 10.2, 9.6, 8.6];
  const pearlCache = pSizes.map((r) => [bakePearl(r, false), bakePearl(r, true)]);

  function stampPearl(dst, cx, cy, szIdx, gloss) {
    const sp = pearlCache[szIdx][gloss ? 1 : 0];
    const ox = Math.round(cx) - sp.ir, oy = Math.round(cy) - sp.ir;
    const w = sp.w, p = sp.pix;
    for (let y = 0; y < w; y++) {
      const ty = oy + y;
      if (ty < 2 || ty >= S - 2) continue;
      const sr = y * w, dr = ty * S;
      for (let x = 0; x < w; x++) {
        const c = p[sr + x];
        if (!c) continue;
        const tx = ox + x;
        if (tx >= 2 && tx < S - 2) dst[dr + tx] = c;
      }
    }
  }

  function drawStem(dst, pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 22;
      for (let k = 0; k <= steps; k++) {
        const g = k / steps;
        const ix = Math.round(x0 + (x1 - x0) * g);
        const iy = Math.round(y0 + (y1 - y0) * g);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1) {
            const tx = ix + dx, ty = iy + dy;
            if (tx >= 2 && ty >= 2 && tx < S - 2 && ty < S - 2) dst[ty * S + tx] = dx < 0 && dy < 0 ? pearlR[4] : stemC;
          }
        }
      }
    }
  }

  function drawStrand(dst, xTop, yTop, curveX, swayPh, count, stepY, baseIdx, glossIdx) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const sway = Math.sin(swayPh) * (f * f * 13.5);
      const arch = Math.sin(f * Math.PI * 0.85) * curveX;
      pts.push([xTop + arch + sway, yTop + i * stepY]);
    }
    drawStem(dst, pts);
    for (let i = 0; i < pts.length; i++) {
      const [bx, by] = pts[i];
      const side = i === 0 ? 0 : (i % 2 === 0 ? -3.4 : 3.4);
      const sIdx = i === count - 1 ? 4 : i === count - 2 ? 3 : baseIdx;
      stampPearl(dst, bx + side, by, sIdx, ((i + glossIdx) % 3) === 0);
    }
  }

  const topCluster = [
    [60, 38, 3], [104, 38, 3], [70, 29, 1], [94, 29, 1], [82, 26, 0], [82, 38, 2],
  ];
  void lay;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glossIdx = Math.floor((t / N) * 8);

    work.fill(0);
    drawStrand(work, 65, 36, -23, ph - 0.5, 6, 16.5, 1, glossIdx);
    drawStrand(work, 99, 36, 23, ph + 0.5, 7, 15.6, 1, glossIdx + 2);
    drawStrand(work, 82, 36, 6, ph, 8, 14.6, 0, glossIdx + 1);

    for (let i = 0; i < topCluster.length; i++) {
      const [pxX, pyY, si] = topCluster[i];
      stampPearl(work, pxX, pyY, si, ((i + glossIdx) % 3) === 0);
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return string_of_pearls_hi;
},
function(){
const air_plant_hi = (() => {
  // エアプランツ 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK_G = hex("#1b2624");
  const INK_B = hex("#2e201a");
  const leafR = ramp(["#25483a", "#3d6d56", "#609679", "#8eb69e", "#bed6cc", "#e2f0ed", "#fbffff"], 14);
  const bulbR = ramp(["#473124", "#6e4d38", "#987154", "#bc9472"], 8);
  const glintC = hex("#ffffff");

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

  function drawCurvedLeaf(dst, bx, by, len, startAng, curl, widthBase, sheenPos, silverTint) {
    lay.fill(0);
    const steps = Math.ceil(len * 1.45);
    let x = bx, y = by;
    const segLen = len / steps;
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = startAng + curl * f * f;
      x += Math.cos(a) * segLen;
      y += Math.sin(a) * segLen;
      const w = widthBase * Math.pow(1 - f, 0.84) + 0.9;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const iw = Math.ceil(w + 0.6);
      const dS = Math.abs(f - sheenPos);
      // Fill solid transverse ribbon (2-pixel thickness stamp prevents gaps)
      for (let s = -iw; s <= iw; s += 0.5) {
        const px0 = x + nx * s, py0 = y + ny * s;
        const sx = Math.round(px0), sy = Math.round(py0);
        if (sx < 3 || sy < 3 || sx >= S - 3 || sy >= S - 3) continue;
        if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
        const ns = s / Math.max(0.8, w);
        if (Math.abs(ns) > 1.0) continue;
        // Fine silver velvety trichome scale texture
        const fuzz = (h2(sx, sy) - 0.5) * 0.14;
        let v = 0.42 + f * 0.36 - ns * 0.26 + fuzz + (silverTint ? 0.11 : -0.06);
        if (f < 0.18) v -= (0.18 - f) * 1.1;
        if (f > 0.86) v += 0.16;
        let c = pick(leafR, v, sx, sy, 0.08);
        if (dS < 0.08 && s <= 0) c = mix(c, glintC, 0.82);
        else if (dS < 0.20) c = mix(c, glintC, 0.35);
        lay[sy * S + sx] = c;
      }
    }
    stampOutline(dst, lay, INK_G, 0.72, minX - 2, minY - 2, maxX + 3, maxY + 3);
    lay.fill(0);
  }

  // Pre-bake tiny rootless dry bulb base (no soil!)
  const bulbBuf = new Uint32Array(S * S);
  (function bakeBulb() {
    for (let dy = -15; dy <= 18; dy++) {
      const w = dy > 5 ? 16 - (dy - 5) * 2.8 : 14.5 + dy * 0.85;
      const iw = Math.ceil(Math.max(1, w));
      for (let dx = -iw; dx <= iw; dx++) {
        const nx = dx / Math.max(1, w);
        const ix = 80 + dx, iy = 112 + dy;
        if (dy > 6) {
          const v = 0.48 - nx * 0.28 - (dy - 6) * 0.04 + (h2(ix, iy) - 0.5) * 0.14;
          lay[iy * S + ix] = pick(bulbR, v, ix, iy, 0.08);
        } else {
          const v = 0.42 - nx * 0.26 - (dy + 15) * 0.015 + (h2(ix, iy) - 0.5) * 0.12;
          lay[iy * S + ix] = pick(leafR, v, ix, iy, 0.08);
        }
      }
    }
    stampOutline(bulbBuf, lay, INK_B, 0.74, 58, 92, 102, 134);
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const breath = Math.sin(ph) * 0.11;
    const sheenPos = (t / N) * 1.4 - 0.15;

    work.fill(0);
    // Back upper radiating silver-frosted leaves
    drawCurvedLeaf(work, 75, 107, 58, -2.05 - breath * 0.5, -0.50, 7.0, sheenPos - 0.2, false);
    drawCurvedLeaf(work, 85, 107, 58, -1.08 + breath * 0.5, 0.50, 7.0, sheenPos - 0.1, false);
    drawCurvedLeaf(work, 80, 107, 63, -1.58, 0.16 * Math.sin(ph), 8.0, sheenPos, true);

    // Outer curling left & right rosette leaves
    drawCurvedLeaf(work, 70, 109, 53, -2.75 - breath, -0.90 - breath, 6.8, sheenPos - 0.25, true);
    drawCurvedLeaf(work, 90, 109, 53, -0.40 + breath, 0.90 + breath, 6.8, sheenPos - 0.05, true);
    drawCurvedLeaf(work, 70, 114, 46, 2.95 + breath * 0.7, -0.70, 6.0, sheenPos + 0.15, false);
    drawCurvedLeaf(work, 90, 114, 46, 0.20 - breath * 0.7, 0.70, 6.0, sheenPos + 0.15, false);

    // Bulb base
    for (let i = 0; i < S * S; i++) if (bulbBuf[i]) work[i] = bulbBuf[i];

    // Front curling leaves over bulb
    drawCurvedLeaf(work, 73, 109, 53, -2.35 - breath * 0.75, -0.80 - breath * 0.45, 6.8, sheenPos - 0.15, true);
    drawCurvedLeaf(work, 87, 109, 53, -0.80 + breath * 0.75, 0.80 + breath * 0.45, 6.8, sheenPos + 0.05, true);
    drawCurvedLeaf(work, 78, 109, 44, -1.85 - breath * 0.4, -0.48, 6.3, sheenPos - 0.05, true);
    drawCurvedLeaf(work, 82, 109, 44, -1.30 + breath * 0.4, 0.48, 6.3, sheenPos + 0.12, true);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return air_plant_hi;
},
function(){
const baobab_tree_hi = (() => {
  // バオバブの木 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const INK_B = hex("#261310");
  const INK_G = hex("#163018");
  const barkR = ramp(["#48211a", "#6e3528", "#984d35", "#bc6d47", "#d89262", "#e9b98c"], 12);
  const leafR = ramp(["#154120", "#24642d", "#3d943b", "#64be4a", "#96df5d", "#cdf583"], 12);
  const petW = hex("#fffdf2"), petS = hex("#d8e2de"), stamenG = hex("#ffd452");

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

  // Pre-bake massive bottle-shaped reddish-brown trunk + gnarled root-like crown branches (no ground)
  const trunkBuf = new Uint32Array(S * S);
  (function bakeTrunk() {
    for (let y = 62; y <= 145; y++) {
      const t = (145 - y) / 83;
      const baseFlare = t < 0.16 ? (0.16 - t) * 48 : 0;
      const hw = Math.round(25.2 - t * 5.2 + Math.sin(t * Math.PI * 0.9) * 3.8 + baseFlare);
      for (let dx = -hw; dx <= hw; dx++) {
        const nx = dx / hw;
        if (y === 145 && Math.abs(nx) > 0.88) continue;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.94));
        const fold = vn(dx * 0.22, y * 0.18) * 0.65 + vn(dx * 0.65, y * 0.08) * 0.35;
        // Classic baobab thick elephantskin horizontal bark wrinkles + vertical grooves
        const hCrease = Math.sin(y * 0.26 + fold * 3.2) > 0.86 ? -0.10 : 0;
        const vGroove = Math.abs(Math.sin(nx * 5.5 + (fold - 0.5) * 0.8)) > 0.94 && y < 134 ? -0.12 : 0;
        let v = 0.34 + cyl * 0.38 - nx * 0.32 + (fold - 0.5) * 0.22 + hCrease + vGroove;
        if (y > 140) v -= (y - 140) * 0.06;
        if (y < 69) v -= (69 - y) * 0.025; // crown canopy shadow
        const ix = 82 + dx;
        lay[y * S + ix] = pick(barkR, v, ix, y, 0.08);
      }
    }
    // Upside-down-root-like gnarled branches spreading wide
    const branches = [
      [[65, 70], [48, 58], [36, 51]],
      [[53, 62], [48, 43]],
      [[75, 65], [67, 43], [62, 36]],
      [[84, 65], [92, 41], [97, 36]],
      [[99, 70], [116, 58], [128, 51]],
      [[111, 62], [116, 43]],
    ];
    for (const segs of branches) {
      for (let i = 0; i < segs.length - 1; i++) {
        const [x0, y0] = segs[i], [x1, y1] = segs[i + 1];
        for (let k = 0; k <= 28; k++) {
          const f = k / 28;
          const r = 6.2 - ((i + f) / segs.length) * 3.5;
          const bx = x0 + (x1 - x0) * f, by = y0 + (y1 - y0) * f;
          const ir = Math.ceil(r);
          for (let dy = -ir; dy <= ir; dy++) {
            for (let dx = -ir; dx <= ir; dx++) {
              if (dx * dx + dy * dy > r * r) continue;
              const ix = Math.round(bx + dx), iy = Math.round(by + dy);
              const v = 0.48 - dy / (r * 2.2) - dx / (r * 2.8) + (h2(ix, iy) - 0.5) * 0.1;
              lay[iy * S + ix] = pick(barkR, v, ix, iy, 0.08);
            }
          }
        }
      }
    }
    stampOutline(trunkBuf, lay, INK_B, 0.80, 26, 28, 138, 150);
    lay.fill(0);
  })();

  // Pre-bake lush dappled leafy puffs (with organic crisp micro-foliage clusters)
  function bakePuffGroup(defs) {
    const buf = new Uint32Array(S * S);
    for (const [cx, cy, rx, ry] of defs) {
      const irx = Math.ceil(rx * 1.25) + 2, iry = Math.ceil(ry * 1.25) + 2;
      for (let dy = -iry; dy <= iry; dy++) {
        for (let dx = -irx; dx <= irx; dx++) {
          const ang = Math.atan2(dy, dx);
          const bump = 1 + 0.14 * Math.sin(ang * 5 + cx * 0.15) + 0.06 * Math.cos(ang * 9 - cy * 0.2);
          const d = Math.hypot(dx / (rx * bump), dy / (ry * bump));
          if (d > 1.0) continue;
          const ix = cx + dx, iy = cy + dy;
          const leafCluster = vn(ix * 0.34, iy * 0.34) * 0.55 + h2(ix, iy) * 0.45;
          let v = 0.56 - dy / (ry * 1.8) - dx / (rx * 4.5) - d * 0.20 + (leafCluster - 0.5) * 0.34;
          lay[iy * S + ix] = pick(leafR, v, ix, iy, 0.09);
        }
      }
    }
    stampOutline(buf, lay, INK_G, 0.78, 16, 12, 148, 70);
    lay.fill(0);
    return buf;
  }

  // Two sway-phase groups for smooth micro-cost parallax canopy
  const backA = bakePuffGroup([[55, 34, 20.5, 13.2]]);
  const backB = bakePuffGroup([[109, 34, 20.5, 13.2], [82, 29, 25.0, 14.0]]);
  const frontA = bakePuffGroup([[41, 48, 16.4, 11.2], [62, 41, 16.4, 10.6], [82, 36, 18.2, 10.8]]);
  const frontB = bakePuffGroup([[123, 48, 16.4, 11.2], [102, 41, 16.4, 10.6]]);

  function blitShift(dst, src, sx, y0, y1) {
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = 14; x < S - 14; x++) {
        const c = src[r + x];
        if (!c) continue;
        const tx = x + sx;
        if (tx >= 2 && tx < S - 2) dst[r + tx] = c;
      }
    }
  }

  function drawBlossom(dst, cx, cy) {
    lay.fill(0);
    // Hanging delicate green stem
    for (let y = -8; y <= -2; y++) {
      lay[(cy + y) * S + cx] = leafR[1];
      lay[(cy + y) * S + cx + 1] = leafR[2];
    }
    // 5 curved creamy white hanging baobab petals
    const petals = [[0, -2, 3.2], [-4.5, 0, 3.0], [4.5, 0, 3.0], [-2.5, 2.5, 2.8], [2.5, 2.5, 2.8], [0, 0.5, 3.5]];
    for (const [ox, oy, rr0] of petals) {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= rr0 * rr0) {
          const ix = Math.round(cx + ox + dx), iy = Math.round(cy + oy + dy);
          lay[iy * S + ix] = oy + dy > 1.2 ? petS : petW;
        }
      }
    }
    // Golden hanging stamen brush center
    for (let dy = 1; dy <= 4; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy - 2) <= 2) lay[(cy + dy) * S + cx + dx] = dy === 4 ? hex("#e3a324") : stamenG;
    }
    stampOutline(dst, lay, INK_G, 0.68, cx - 10, cy - 10, cx + 10, cy + 10);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sw1 = Math.round(Math.sin(ph) * 3.0);
    const sw2 = Math.round(Math.sin(ph + 1.2) * 2.8);

    work.fill(0);
    blitShift(work, backA, sw2, 12, 68);
    blitShift(work, backB, sw1, 12, 68);
    for (let i = 0; i < S * S; i++) if (trunkBuf[i]) work[i] = trunkBuf[i];
    blitShift(work, frontA, sw1, 12, 68);
    blitShift(work, frontB, sw2, 12, 68);
    drawBlossom(work, 114 + Math.round(Math.sin(ph - 0.6) * 3.2), 68);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baobab_tree_hi;
},
function(){
const agave_plant_hi = (() => {
  // アガベ 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK = hex("#10262a");
  const agaveR = ramp(["#11373c", "#1a555a", "#267879", "#3ba29b", "#64c6ba", "#9ce4da", "#d8f6f2"], 14);
  const spineR = ramp(["#341818", "#582a26", "#804036"], 4);
  const toothC = hex("#fffdf2");
  const sheenC = hex("#eefcfa");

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

  function drawSwordLeaf(dst, bx, by, len, wid, ang, curve, sheenPos, isYoung) {
    lay.fill(0);
    const steps = Math.ceil(len * 1.5);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = ang + curve * f * f;
      const cx = bx + Math.cos(a) * (len * f);
      const cy = by + Math.sin(a) * (len * f);
      const nx = -Math.sin(a), ny = Math.cos(a);
      const halfW = wid * (f < 0.28 ? 0.72 + f : Math.pow(Math.max(0, 1 - (f - 0.28) / 0.72), 0.85));
      const iw = Math.ceil(halfW + 0.5);
      const dS = Math.abs(f - sheenPos);
      for (let s = -iw; s <= iw; s += 0.5) {
        const ns = s / Math.max(1, halfW);
        if (Math.abs(ns) > 1.0) continue;
        const sx = Math.round(cx + nx * s), sy = Math.round(cy + ny * s);
        if (sx < 3 || sy < 3 || sx >= S - 3 || sy >= S - 3) continue;
        if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
        // Thick waxy glaucous succulent blade with subtle longitudinal ridge
        const wax = (h2(sx, sy) - 0.5) * 0.09;
        let c;
        if (f > 0.89) {
          c = pick(spineR, 0.55 - ns * 0.3, sx, sy, 0.06);
        } else {
          let v = 0.44 + (isYoung ? 0.12 : 0) - ns * 0.28 + wax - (f < 0.14 ? 0.18 : 0);
          if (Math.abs(ns) < 0.16 && f > 0.18 && f < 0.78) v += 0.12;
          c = pick(agaveR, v, sx, sy, 0.08);
          if (dS < 0.08 && s <= halfW * 0.25) c = mix(c, sheenC, 0.70);
          else if (dS < 0.19 && s < 0) c = mix(c, sheenC, 0.32);
        }
        lay[sy * S + sx] = c;
      }
      // Crisp ivory marginal teeth along blade edges
      if (k > 12 && k < steps - 10 && k % 14 === 0 && halfW >= 3.8) {
        const ox1 = Math.round(cx + nx * (halfW + 1.4)), oy1 = Math.round(cy + ny * (halfW + 1.4));
        const ox2 = Math.round(cx - nx * (halfW + 1.4)), oy2 = Math.round(cy - ny * (halfW + 1.4));
        if (ox1 > 2 && oy1 > 2 && ox1 < S - 2 && oy1 < S - 2) {
          lay[oy1 * S + ox1] = toothC;
          lay[Math.round(cy + ny * (halfW + 2.4)) * S + Math.round(cx + nx * (halfW + 2.4))] = toothC;
        }
        if (ox2 > 2 && oy2 > 2 && ox2 < S - 2 && oy2 < S - 2) {
          lay[oy2 * S + ox2] = toothC;
          lay[Math.round(cy - ny * (halfW + 2.4)) * S + Math.round(cx - nx * (halfW + 2.4))] = toothC;
        }
      }
    }
    stampOutline(dst, lay, INK, 0.80, minX - 2, minY - 2, maxX + 3, maxY + 3);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const rise = (0.5 - 0.5 * Math.cos(ph)) * 5.2;
    const sheenPos = (t / N) * 1.6 - 0.3;

    work.fill(0);
    const bx = 82, by = 122;
    // Lower back broad splayed rosette blades
    drawSwordLeaf(work, bx - 5, by, 57, 12.2, -2.92, 0.08, sheenPos - 0.25, false);
    drawSwordLeaf(work, bx + 5, by, 57, 12.2, -0.22, -0.08, sheenPos - 0.20, false);

    // Mid tier layered sword leaves
    drawSwordLeaf(work, bx - 7, by - 2, 57, 12.8, -2.42, -0.10, sheenPos - 0.15, false);
    drawSwordLeaf(work, bx + 7, by - 2, 57, 12.8, -0.72, 0.10, sheenPos - 0.10, false);

    // Upper angled sword leaves
    drawSwordLeaf(work, bx - 5, by - 5, 64, 12.2, -1.96, -0.06, sheenPos - 0.05, true);
    drawSwordLeaf(work, bx + 5, by - 5, 64, 12.2, -1.18, 0.06, sheenPos + 0.02, true);

    // Central rising young spear leaf
    drawSwordLeaf(work, bx, by - 7 - rise, 68 + rise * 0.5, 11.8, -1.57, 0.0, sheenPos, true);

    // Front cupped overlapping short plump blades
    drawSwordLeaf(work, bx - 7, by + 2, 44, 12.2, -2.62, -0.16, sheenPos + 0.05, false);
    drawSwordLeaf(work, bx + 7, by + 2, 44, 12.2, -0.52, 0.16, sheenPos + 0.08, false);
    drawSwordLeaf(work, bx, by + 5, 34, 13.5, -1.57, 0.0, sheenPos + 0.15, false);

    // Clean rosette base rounding (no pot/ground)
    for (let dy = 0; dy <= 12; dy++) {
      const hw = Math.round(24 - dy * 3.4);
      for (let dx = -hw; dx <= hw; dx++) {
        const ix = bx + dx, iy = by + dy;
        const v = 0.34 - dx / 52 - dy * 0.025;
        work[iy * S + ix] = pick(agaveR, v, ix, iy, 0.08);
      }
    }
    for (let y = by + 1; y <= by + 14; y++) {
      const r = y * S;
      for (let x = bx - 27; x <= bx + 27; x++) {
        const i = r + x;
        if (!work[i] && (work[i - 1] || work[i + 1] || work[i - S])) work[i] = INK;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return agave_plant_hi;
},
function(){
const rafflesia_flower_hi = (() => {
  // ラフレシア 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK = hex("#220b16");
  const petalR = ramp(["#3c0c18", "#5f1621", "#8d242c", "#bc3a34", "#dc5c46", "#f08d6f", "#f8bea4"], 14);
  const spotR = ramp(["#c8ad90", "#e6d6bc", "#fff5de", "#fffef4"], 6);
  const abyssC = hex("#26060d");
  const sporeCore = hex("#fff0aa"), sporeHalo = hex("#d6a85c");

  // Deterministic raised pale mottled wart spots per petal
  const spots = [];
  for (let p = 0; p < 5; p++) {
    const arr = [];
    for (let k = 0; k < 14; k++) {
      const u = 0.22 + ((k * 0.11 + p * 0.07) % 0.66);
      const v = Math.sin(k * 2.7 + p * 1.9) * 0.56;
      const r = (k % 3 === 0) ? 4.2 : (k % 2 === 0 ? 2.8 : 2.0);
      arr.push([u, v, r]);
    }
    spots.push(arr);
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

  // Quantize breathing state into 8 smooth cached steps -> fast init & silky frames!
  const STATES = 8;
  const cx = 82, cy = 89;
  const angles = [
    -Math.PI * 0.5,
    -Math.PI * 0.5 - 1.26,
    -Math.PI * 0.5 + 1.26,
    -Math.PI * 0.5 - 2.52,
    -Math.PI * 0.5 + 2.52,
  ];
  // Precompute petal half-width LUT for speed
  const hwLut = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    hwLut[i] = Math.sin(Math.pow(i / 255, 0.56) * Math.PI * 0.96) * 0.98;
  }

  function bakeFlowerState(openAmt) {
    const buf = new Uint32Array(S * S);
    const len = 56.0 + openAmt * 7.5;
    const wid = 36.8 + openAmt * 2.2;
    const invLen = 1 / len, invWid = 1 / wid;
    const ySqInv = 1 / 0.85;
    const rad = Math.ceil(len) + 2;

    for (let pIdx = 0; pIdx < 5; pIdx++) {
      const ang = angles[pIdx];
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const pSpots = spots[pIdx];
      // Bounding box for this petal direction
      const pcx = ca * len * 0.5, pcy = sa * len * 0.5 * 0.85;
      const x0 = Math.max(-rad, Math.floor(pcx - wid - 12));
      const x1 = Math.min(rad, Math.ceil(pcx + wid + 12));
      const y0 = Math.max(-rad, Math.floor(pcy - wid - 12));
      const y1 = Math.min(rad, Math.ceil(pcy + wid + 12));
      lay.fill(0);
      for (let dy = y0; dy <= y1; dy++) {
        const sy = dy * ySqInv;
        const iy = cy + dy;
        if (iy < 3 || iy >= S - 3) continue;
        const row = iy * S;
        for (let dx = x0; dx <= x1; dx++) {
          const u = (dx * ca + sy * sa) * invLen;
          if (u < 0.05 || u > 1.0) continue;
          const v = (-dx * sa + sy * ca) * invWid;
          const t = (u - 0.05) / 0.95;
          const halfW = hwLut[(t * 255) | 0];
          if (Math.abs(v) > halfW) continue;
          const ix = cx + dx;
          if (ix < 3 || ix >= S - 3) continue;
          const edge = Math.abs(v) / Math.max(0.1, halfW);
          const ridge = Math.sin(v * 14) * 0.032;
          const grain = (h2(ix, iy) - 0.5) * 0.07;
          let lv = 0.58 - dy / 180 - dx / 300 + ridge + grain;
          if (u < 0.30) lv -= (0.30 - u) * 0.65;
          if (edge > 0.86) lv += dy < 0 ? 0.14 : -0.14;
          let c = pick(petalR, lv, ix, iy, 0.08);
          for (let s = 0; s < pSpots.length; s++) {
            const [su, sv, sr] = pSpots[s];
            const ddx = (u - su) * len, ddy = (v - sv) * wid;
            const d2 = ddx * ddx + ddy * ddy;
            const rOut = sr + 0.9;
            if (d2 <= rOut * rOut) {
              if (d2 <= sr * sr) {
                const dist = Math.sqrt(d2);
                const svl = 0.80 - ddx / (sr * 2.5) - ddy / (sr * 2.5) - (dist / sr) * 0.22;
                c = pick(spotR, svl, ix, iy, 0.05);
              } else {
                c = mix(c, INK, 0.34);
              }
              break;
            }
          }
          lay[row + ix] = c;
        }
      }
      stampOutline(buf, lay, INK, 0.78, cx + x0 - 2, cy + y0 - 2, cx + x1 + 3, cy + y1 + 3);
      lay.fill(0);
    }

    // Ribbed central diaphragm collar ring + deep dark crimson abyssal hole
    const rx = 30.0 + openAmt * 2.0, ry = 24.0 + openAmt * 1.4;
    const irx = Math.ceil(rx) + 2, iry = Math.ceil(ry) + 2;
    for (let dy = -iry; dy <= iry; dy++) {
      for (let dx = -irx; dx <= irx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy;
        let c;
        if (d < 0.42) {
          // Deep abyssal chamber with faint concentric inner floor rings
          const rWave = Math.sin(Math.atan2(dy, dx) * 10) * 0.06;
          c = d < 0.26 ? abyssC : pick(petalR, 0.06 + rWave + (d - 0.26) * 0.4, ix, iy, 0.06);
        } else if (d < 0.62) {
          // Recessed ribbed inner wall
          const rib = Math.sin(Math.atan2(dy, dx) * 16) * 0.08;
          c = pick(petalR, 0.24 - dy / (ry * 2.8) + rib, ix, iy, 0.08);
        } else {
          // Thick domed fleshy diaphragm rim lip with creamy speckles
          const arch = Math.sin(((d - 0.62) / 0.38) * Math.PI);
          let v = 0.42 + arch * 0.30 - dy / (ry * 2.5) - dx / (rx * 4.2);
          c = pick(petalR, v, ix, iy, 0.08);
          if (d > 0.72 && d < 0.90 && h2(ix >> 1, iy >> 1) > 0.90) {
            c = pick(spotR, 0.75, ix, iy, 0.05);
          }
        }
        lay[iy * S + ix] = c;
      }
    }
    stampOutline(buf, lay, INK, 0.80, cx - irx - 2, cy - iry - 2, cx + irx + 2, cy + iry + 2);
    lay.fill(0);
    return buf;
  }

  const stateCache = [];
  for (let i = 0; i < STATES; i++) {
    stateCache.push(bakeFlowerState(i / (STATES - 1)));
  }

  const spores = [
    { x0: 75, phOff: 0.00 },
    { x0: 87, phOff: 0.35 },
    { x0: 80, phOff: 0.70 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const openAmt = 0.5 + 0.5 * Math.sin(ph);
    const sIdx = clamp(Math.round(openAmt * (STATES - 1)), 0, STATES - 1);

    work.set(stateCache[sIdx]);

    // Delicate glowing cream spore motes rising softly out of the central chamber
    for (const sp of spores) {
      const f = ((t / N) + sp.phOff) % 1;
      const sx = Math.round(sp.x0 + Math.sin(f * Math.PI * 4) * 5.2);
      const sy = Math.round(80 - f * 48);
      if (sy >= 18 && sy <= 82) {
        work[sy * S + sx] = sporeCore;
        if (f > 0.12 && f < 0.65) {
          work[sy * S + sx + 1] = sporeHalo;
          work[sy * S + sx - 1] = sporeHalo;
          work[(sy - 1) * S + sx] = sporeHalo;
          work[(sy + 1) * S + sx] = sporeHalo;
        }
        if (f > 0.25 && f < 0.50) {
          work[(sy - 1) * S + sx] = sporeCore;
          work[sy * S + sx + 1] = sporeCore;
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rafflesia_flower_hi;
}
]);
