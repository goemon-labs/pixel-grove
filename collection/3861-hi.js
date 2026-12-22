window.pixelBatch("3861-hi",[
function(){
const strelitzia_flower_hi = (() => {
  // 極楽鳥花 12fps・48コマ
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

  const INK_G = hex("#132b1c");
  const INK_O = hex("#471a0a");
  const INK_B = hex("#101a4a");
  const INK_P = hex("#361224");
  const greenR = ramp(["#154328", "#23683a", "#38944c", "#5fb85c", "#95dc74"], 10);
  const magR = ramp(["#4a1732", "#78264c", "#ad3864", "#d8567f", "#f086a2"], 8);
  const orangeR = ramp(["#8e2c0e", "#c94814", "#f0721a", "#ff9e24", "#ffc846", "#fff09c"], 12);
  const blueR = ramp(["#102068", "#1a389e", "#265ee0", "#4f92ff", "#88c6ff", "#c4e4ff"], 11);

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

  function drawBlade(dst, bx, by, len, wid, ang, curve, pal, ink, hasMidRib) {
    lay.fill(0);
    const steps = Math.ceil(len * 1.45);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = ang + curve * f * f;
      const x = bx + Math.cos(a) * len * f;
      const y = by + Math.sin(a) * len * f;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const hw = wid * Math.sin(Math.pow(f, 0.52) * Math.PI * 0.94);
      const iw = Math.ceil(hw + 0.6);
      for (let s = -iw; s <= iw; s += 0.5) {
        const ns = s / Math.max(0.8, hw);
        if (Math.abs(ns) > 1.0) continue;
        const ix = Math.round(x + nx * s), iy = Math.round(y + ny * s);
        if (ix < 3 || iy < 3 || ix >= S - 3 || iy >= S - 3) continue;
        if (ix < minX) minX = ix; if (ix > maxX) maxX = ix;
        if (iy < minY) minY = iy; if (iy > maxY) maxY = iy;
        let v = 0.52 - ns * 0.34 - (f < 0.16 ? 0.24 : 0) + (f > 0.35 && f < 0.72 && ns < -0.35 ? 0.20 : 0);
        if (hasMidRib && Math.abs(ns) < 0.14 && f > 0.12 && f < 0.85) v += 0.14;
        lay[iy * S + ix] = pick(pal, v, ix, iy, 0.08);
      }
    }
    stampOutline(dst, lay, ink, 0.76, minX - 2, minY - 2, maxX + 3, maxY + 3);
    lay.fill(0);
  }

  function drawSpathe(dst, bx, by) {
    lay.fill(0);
    const len = 89;
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let k = 0; k <= len * 2; k++) {
      const f = k / (len * 2);
      const x = bx + f * len;
      const y = by - f * 24 + Math.sin(f * Math.PI) * 4.0;
      const hwTop = (1 - f) * 12.6 + 0.8;
      const hwBot = (1 - Math.pow(f, 1.3)) * 14.0 + 0.8;
      for (let dy = -Math.ceil(hwTop); dy <= Math.ceil(hwBot); dy += 0.5) {
        const ix = Math.round(x), iy = Math.round(y + dy);
        if (ix < 3 || iy < 3 || ix >= S - 3 || iy >= S - 3) continue;
        if (ix < minX) minX = ix; if (ix > maxX) maxX = ix;
        if (iy < minY) minY = iy; if (iy > maxY) maxY = iy;
        // Classic boat spathe: green body edged sharply with magenta-crimson top rim & tip!
        let c;
        if (dy < -hwTop + 5.2 || (f > 0.72 && dy < 1.2)) {
          const mv = 0.42 + (f * 0.45) - (dy + hwTop) * 0.04;
          c = pick(magR, mv, ix, iy, 0.08);
        } else {
          const gv = 0.56 - dy / (hwBot * 2.2) - f * 0.14;
          c = pick(greenR, gv, ix, iy, 0.08);
          if (Math.abs(dy + hwTop - 5.8) < 1.2 && f < 0.72) c = mix(c, magR[2], 0.45);
        }
        lay[iy * S + ix] = c;
      }
    }
    stampOutline(dst, lay, INK_P, 0.78, minX - 2, minY - 2, maxX + 3, maxY + 3);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const flex = Math.sin(ph) * 3.8;
    const flap = Math.sin(ph - 0.5) * 0.14;

    work.fill(0);
    // Curved sturdy green stem
    lay.fill(0);
    for (let y = 92; y <= 145; y++) {
      const f = (145 - y) / 53;
      const sx = 58 - Math.sin(f * Math.PI * 0.55) * 8.4 + flex * f;
      const r = 6.2 - f * 0.7;
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (Math.abs(dx) > r) continue;
        const ix = Math.round(sx + dx);
        const nx = dx / r;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        lay[y * S + ix] = pick(greenR, 0.34 + cyl * 0.38 - nx * 0.28, ix, y, 0.08);
      }
    }
    stampOutline(work, lay, INK_G, 0.78, 36, 86, 76, 150);
    lay.fill(0);

    const hx = 50 + flex;
    const hy = 94 + Math.round(Math.abs(flex) * 0.25);

    // 3 vivid orange upward-swept crest sepals
    drawBlade(work, hx + 17, hy - 7, 68, 11.2, -2.05 + flap * 0.70, 0.28, orangeR, INK_O, true);
    drawBlade(work, hx + 29, hy - 10, 72, 12.0, -1.48 - flap * 0.85, 0.20, orangeR, INK_O, true);
    drawBlade(work, hx + 41, hy - 12, 60, 10.8, -1.02 + flap * 0.90, 0.15, orangeR, INK_O, true);

    // Royal-blue arrowhead double petal jutting right
    drawBlade(work, hx + 34, hy - 5, 70, 10.2, -0.58 - flap * 0.95, 0.18, blueR, INK_B, true);
    drawBlade(work, hx + 38, hy - 2, 53, 7.2, -0.32 - flap * 0.60, 0.10, blueR, INK_B, false);

    // Pointed boat spathe in front
    drawSpathe(work, hx, hy);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return strelitzia_flower_hi;
},
function(){
const sundew_plant_hi = (() => {
  // モウセンゴケ 12fps・48コマ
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

  const INK_G = hex("#142b1a");
  const INK_R = hex("#380a16");
  const leafR = ramp(["#154224", "#246834", "#3d9442", "#68c254", "#9ee070"], 10);
  const tentR = ramp(["#6b0f24", "#aa1a32", "#dc3040", "#ff5e5e", "#ffa09c"], 8);
  const dewRim = hex("#86d8f8"), dewMid = hex("#d8f6ff"), dewPeak = hex("#ffffff");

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

  // Pre-bake static green spoon leaves rosette underneath (only tentacles curl & dew twinkles!)
  const cx = 82, cy = 84;
  const leaves = [
    { a: -1.57, len: 41.0 },
    { a: -2.42, len: 41.0 },
    { a: -0.72, len: 41.0 },
    { a: 3.12,  len: 43.0 },
    { a: 0.02,  len: 43.0 },
    { a: 2.30,  len: 41.0 },
    { a: 0.84,  len: 41.0 },
    { a: 1.57,  len: 37.5 },
  ];

  const padBuf = new Uint32Array(S * S);
  const tentData = [];
  (function bakePads() {
    for (let li = 0; li < leaves.length; li++) {
      const { a, len } = leaves[li];
      const ca = Math.cos(a), sa = Math.sin(a);
      lay.fill(0);
      for (let k = 0; k <= 34; k++) {
        const f = k / 34;
        const bx = cx + ca * (f * len), by = cy + sa * (f * len) * 0.80;
        const r = f < 0.42 ? 4.8 : (f < 0.96 ? 4.8 + Math.sin(((f - 0.42) / 0.54) * Math.PI * 0.85) * 10.6 : 4.2);
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const ix = Math.round(bx + dx), iy = Math.round(by + dy);
          const v = 0.50 - dy / (r * 2.4) - dx / (r * 3.8) + (f > 0.5 ? 0.14 : -0.14);
          lay[iy * S + ix] = pick(leafR, v, ix, iy, 0.08);
        }
      }
      stampOutline(padBuf, lay, INK_G, 0.78, 18, 18, 146, 146);
      lay.fill(0);

      // Save outer + inner crimson tentacles anchor info
      const pxTip = cx + ca * (len * 0.78), pyTip = cy + sa * (len * 0.78) * 0.80;
      const tCount = 7;
      for (let i = 0; i < tCount; i++) {
        const ta = a + (i - (tCount - 1) / 2) * 0.48;
        const tx0 = pxTip + Math.cos(ta) * 8.6;
        const ty0 = pyTip + Math.sin(ta) * 7.2;
        const tLen = 13.5 + (i % 2) * 3.8;
        tentData.push({ tx0, ty0, ta, a, tLen, phase: li * 0.9 + i * 1.1 });
      }
    }
    // Compact lush rosette center heart
    for (let dy = -10; dy <= 10; dy++) for (let dx = -12; dx <= 12; dx++) {
      if (Math.hypot(dx / 12, dy / 10) > 1) continue;
      const ix = cx + dx, iy = cy + dy;
      padBuf[iy * S + ix] = pick(leafR, 0.55 - dy * 0.03 - dx * 0.02, ix, iy, 0.08);
    }
  })();

  function drawDew(dst, x, y, bright, r) {
    for (let dy = -r; dy <= r; dy++) {
      const ty = y + dy;
      if (ty < 2 || ty >= S - 2) continue;
      const row = ty * S;
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.6) continue;
        const tx = x + dx;
        if (tx < 2 || tx >= S - 2) continue;
        let c = dewRim;
        if (dx < 0 && dy < 0) c = bright ? dewPeak : dewMid;
        else if (d2 < r * r * 0.5) c = bright ? dewMid : dewRim;
        if (dx === -1 && dy === -1 && bright) c = dewPeak;
        dst[row + tx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const curl = (0.5 - 0.5 * Math.cos(ph)) * 5.2;

    work.set(padBuf);
    // Crisp crimson glandular tentacles curling subtly inward + glistening mucilage dew droplets
    for (let i = 0; i < tentData.length; i++) {
      const td = tentData[i];
      const ex = td.tx0 + Math.cos(td.ta) * td.tLen - Math.cos(td.a) * curl;
      const ey = td.ty0 + Math.sin(td.ta) * td.tLen * 0.82 - Math.sin(td.a) * curl * 0.8 - curl * 0.45;
      const steps = 14;
      for (let k = 0; k <= steps; k++) {
        const g = k / steps;
        const hx = Math.round(td.tx0 + (ex - td.tx0) * g);
        const hy = Math.round(td.ty0 + (ey - td.ty0) * g);
        if (hx < 3 || hy < 3 || hx >= S - 3 || hy >= S - 3) continue;
        const tc = pick(tentR, 0.25 + g * 0.62, hx, hy, 0.05);
        work[hy * S + hx] = tc;
        if (g < 0.45) work[hy * S + hx + 1] = mix(tc, INK_R, 0.35);
      }
      const dx = Math.round(ex), dy = Math.round(ey);
      const bright = Math.sin(ph + td.phase) > 0.28;
      // Subtle tiny dark red gland head right beneath dew pearl
      work[dy * S + dx] = tentR[5];
      drawDew(work, dx, dy, bright, i % 3 === 0 ? 3 : 2);
    }

    // Center crimson bristles & one sparkling center dew bead
    for (let i = 0; i < leaves.length; i++) {
      const { a, len } = leaves[i];
      const pxTip = cx + Math.cos(a) * (len * 0.78), pyTip = cy + Math.sin(a) * (len * 0.78) * 0.80;
      for (let b = 0; b < 5; b++) {
        const ba = a + (b - 2) * 0.62;
        const bx = Math.round(pxTip + Math.cos(ba) * 5.6);
        const by = Math.round(pyTip + Math.sin(ba) * 4.6);
        work[by * S + bx] = tentR[5];
        work[(by - 1) * S + bx] = Math.sin(ph + i + b) > 0.55 ? dewPeak : tentR[7];
      }
    }
    work[(cy - 2) * S + cx] = dewPeak;
    work[(cy - 1) * S + cx - 1] = tentR[6];
    work[(cy + 1) * S + cx + 1] = tentR[4];

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sundew_plant_hi;
},
function(){
const protea_flower_hi = (() => {
  // キングプロテア 12fps・48コマ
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

  const INK_G = hex("#162c1c");
  const INK_P = hex("#451b2c");
  const INK_W = hex("#7a7284");
  const greenR = ramp(["#194228", "#2d683c", "#4b9452", "#7cc26c", "#aee092"], 10);
  const bractR = ramp(["#6d2c44", "#a04868", "#d16e8d", "#efa2b8", "#fbd0dc", "#fff0f4"], 13);
  const fluffR = ramp(["#b2a8bc", "#cfc8d6", "#e8e4ee", "#f8f6fc", "#ffffff"], 10);
  const glowTint = hex("#ffe4ec");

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

  // Pre-bake thick stout stem + stiff flanking leaves
  const stemBuf = new Uint32Array(S * S);
  (function bakeStem() {
    for (let y = 98; y <= 145; y++) {
      for (let dx = -7; dx <= 7; dx++) {
        const nx = dx / 7;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        lay[y * S + 82 + dx] = pick(greenR, 0.34 + cyl * 0.36 - nx * 0.28, 82 + dx, y, 0.08);
      }
    }
    const leaves = [{ bx: 75, by: 125, ang: -2.65, len: 31 }, { bx: 89, by: 125, ang: -0.49, len: 31 }];
    for (const lf of leaves) {
      const ca = Math.cos(lf.ang), sa = Math.sin(lf.ang);
      for (let k = 0; k <= 34; k++) {
        const f = k / 34;
        const hw = 7.6 * Math.sin(Math.pow(f, 0.65) * Math.PI);
        const lx = lf.bx + ca * lf.len * f, ly = lf.by + sa * lf.len * f;
        for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s += 0.5) {
          const ns = s / Math.max(1, hw);
          if (Math.abs(ns) > 1) continue;
          const ix = Math.round(lx - sa * s), iy = Math.round(ly + ca * s);
          lay[iy * S + ix] = pick(greenR, 0.50 - ns * 0.28, ix, iy, 0.07);
        }
      }
    }
    stampOutline(stemBuf, lay, INK_G, 0.78, 38, 94, 126, 150);
    lay.fill(0);
  })();

  function drawBract(dst, bx, by, len, wid, ang, tipBright) {
    lay.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    const x0 = Math.max(3, Math.floor(bx - rad)), x1 = Math.min(S - 3, Math.ceil(bx + rad));
    const y0 = Math.max(3, Math.floor(by - rad)), y1 = Math.min(S - 3, Math.ceil(by + rad));
    for (let iy = y0; iy < y1; iy++) {
      const dy = iy - by;
      const row = iy * S;
      for (let ix = x0; ix < x1; ix++) {
        const dx = ix - bx;
        const u = dx * ca + dy * sa;
        if (u < 0 || u > len) continue;
        const v = -dx * sa + dy * ca;
        const f = u / len;
        const hw = wid * (f < 0.55 ? 0.65 + (f / 0.55) * 0.35 : Math.pow(Math.max(0, 1 - (f - 0.55) / 0.45), 0.78));
        if (Math.abs(v) > hw) continue;
        const nv = Math.abs(v) / Math.max(0.5, hw);
        let val = 0.44 + f * 0.26 - (v > 0 ? 0.14 : -0.10) + (f < 0.26 ? -0.22 : 0);
        // Frosted pale-pink rim edge characteristic of King Protea bracts
        if (nv > 0.66) val += tipBright ? 0.32 : 0.20;
        if (f > 0.78) val += 0.22;
        // Subtle velvety longitudinal fiber
        if (h2(ix, iy) > 0.85) val += 0.05;
        lay[row + ix] = pick(bractR, val, ix, iy, 0.08);
      }
    }
    stampOutline(dst, lay, INK_P, 0.72, x0 - 1, y0 - 1, x1 + 2, y1 + 2);
    lay.fill(0);
  }

  function drawFluff(dst, glowAmt) {
    lay.fill(0);
    const cx = 82, cy = 70;
    for (let dy = -28; dy <= 24; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        const ang = Math.atan2(dy, dx);
        const fluff = 1 + 0.075 * Math.sin(ang * 13) + 0.035 * Math.cos(ang * 23);
        const d = Math.hypot(dx / (27.8 * fluff), dy / (25.2 * fluff));
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy;
        const fuzz = (h2(ix, iy) - 0.5) * 0.22;
        let v = 0.68 - d * 0.26 - dy / 72 - dx / 130 + fuzz;
        let c = pick(fluffR, v, ix, iy, 0.08);
        if (glowAmt > 0 && d < 0.65) c = mix(c, glowTint, glowAmt * (0.65 - d));
        lay[iy * S + ix] = c;
      }
    }
    stampOutline(dst, lay, INK_W, 0.58, 48, 38, 116, 100);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const open = (0.5 - 0.5 * Math.cos(ph)) * 0.16;
    const glowAmt = Math.max(0, Math.sin(ph)) * 0.55;

    work.set(stemBuf);

    // Back tall crown bracts
    drawBract(work, 67, 87, 63, 11.2, -1.88 - open * 0.6, true);
    drawBract(work, 82, 82, 65, 11.6, -1.57, true);
    drawBract(work, 97, 87, 63, 11.2, -1.26 + open * 0.6, true);

    // Wide outer flaring bracts
    drawBract(work, 60, 94, 60, 11.6, -2.35 - open * 1.1, true);
    drawBract(work, 104, 94, 60, 11.6, -0.79 + open * 1.1, true);

    // Snowy fluffy cotton center dome
    drawFluff(work, glowAmt);

    // Front overlapping cup-shaped crown bracts
    drawBract(work, 58, 101, 46, 11.0, -2.18 - open * 0.85, false);
    drawBract(work, 106, 101, 46, 11.0, -0.96 + open * 0.85, false);
    drawBract(work, 70, 104, 39, 11.2, -1.78 - open * 0.35, true);
    drawBract(work, 94, 104, 39, 11.2, -1.36 + open * 0.35, true);
    drawBract(work, 82, 106, 36, 12.6, -1.57, true);

    // Rounded calyx collar joining crown neatly to stem
    lay.fill(0);
    for (let dy = 0; dy <= 12; dy++) {
      const hw = Math.round(24 - dy * 3.4);
      for (let dx = -hw; dx <= hw; dx++) {
        const ix = 82 + dx, iy = 94 + dy;
        lay[iy * S + ix] = pick(bractR, 0.56 - dx / 48 - dy * 0.025, ix, iy, 0.08);
      }
    }
    stampOutline(work, lay, INK_P, 0.72, 54, 90, 110, 112);
    lay.fill(0);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return protea_flower_hi;
},
function(){
const blue_poppy_hi = (() => {
  // ヒマラヤの青いケシ 12fps・48コマ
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

  const INK_G = hex("#142b1a");
  const INK_B = hex("#13264c");
  const INK_Y = hex("#5b3808");
  const greenR = ramp(["#194626", "#2b6c36", "#469c46", "#74c85c", "#ace682"], 10);
  const blueR = ramp(["#164d9e", "#2278d2", "#3ca8f4", "#72ceff", "#a9e4ff", "#dbf7ff"], 14);
  const goldR = ramp(["#9b580c", "#d88a18", "#f8be2a", "#ffe666", "#fffcd0"], 9);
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

  function drawPetal(dst, cx, cy, ang, rx, ry, flutter) {
    lay.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(Math.max(rx, ry) * 1.48) + 2;
    const x0 = Math.max(3, Math.floor(cx - rad)), x1 = Math.min(S - 3, Math.ceil(cx + rad));
    const y0 = Math.max(3, Math.floor(cy - rad)), y1 = Math.min(S - 3, Math.ceil(cy + rad));
    for (let iy = y0; iy < y1; iy++) {
      const dy = iy - cy, row = iy * S;
      for (let ix = x0; ix < x1; ix++) {
        const dx = ix - cx;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const pa = Math.atan2(v, u);
        const crinkle = 1 + 0.075 * Math.sin(pa * 7 + flutter);
        const d = Math.hypot((u - rx * 0.62) / (rx * crinkle), v / (ry * crinkle));
        if (d > 1.0) continue;
        // Translucent papery Himalayan sky-blue shading + delicate radial silk folds
        const crease = Math.sin(pa * 8.5 + 0.3) * 0.085;
        let val = 0.44 + (u / rx) * 0.28 + crease - (u < rx * 0.35 ? (0.35 - u / rx) * 0.9 : 0);
        if (d > 0.72 && dy < 10) val += 0.24; // luminous backlit edge
        else if (v < -ry * 0.1) val += 0.09;
        lay[row + ix] = pick(blueR, val, ix, iy, 0.08);
      }
    }
    stampOutline(dst, lay, INK_B, 0.66, x0 - 1, y0 - 1, x1 + 2, y1 + 2);
    lay.fill(0);
  }

  // Pre-bake 12 flutter states of the flower head (petals + golden stamen crown) -> ultra-fast frames!
  const STATES = 12;
  const HW = 132, HC = 66;
  const headCache = [];

  function stampLocalOutline(dst, src, ink, k) {
    for (let y = 1; y < HW - 1; y++) {
      const r = y * HW;
      for (let x = 1; x < HW - 1; x++) {
        const i = r + x;
        if (!src[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - HW] || src[i + HW];
          if (n) dst[i] = mix(n, ink, k);
        }
      }
    }
    for (let i = 0; i < HW * HW; i++) if (src[i]) dst[i] = src[i];
  }

  function bakeHead(fl, sparkle) {
    const buf = new Uint32Array(HW * HW);
    const loc = new Uint32Array(HW * HW);
    const pDefs = [
      [-Math.PI * 0.5, 36.0, 32.0, fl],
      [Math.PI + 0.15, 36.0, 30.0, -fl],
      [-0.15, 36.0, 30.0, fl * 0.8],
      [Math.PI * 0.5, 33.5, 31.5, -fl * 0.7],
    ];
    for (const [ang, rx, ry, flutter] of pDefs) {
      loc.fill(0);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rad = Math.ceil(Math.max(rx, ry) * 1.48) + 2;
      for (let dy = -rad; dy <= rad; dy++) {
        const iy = HC + dy;
        if (iy < 2 || iy >= HW - 2) continue;
        const row = iy * HW;
        for (let dx = -rad; dx <= rad; dx++) {
          const ix = HC + dx;
          if (ix < 2 || ix >= HW - 2) continue;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          const pa = Math.atan2(v, u);
          const crinkle = 1 + 0.075 * Math.sin(pa * 7 + flutter);
          const d = Math.hypot((u - rx * 0.62) / (rx * crinkle), v / (ry * crinkle));
          if (d > 1.0) continue;
          const crease = Math.sin(pa * 8.5 + 0.3) * 0.085;
          let val = 0.44 + (u / rx) * 0.28 + crease - (u < rx * 0.35 ? (0.35 - u / rx) * 0.9 : 0);
          if (d > 0.72 && dy < 10) val += 0.24;
          else if (v < -ry * 0.1) val += 0.09;
          loc[row + ix] = pick(blueR, val, ix, iy, 0.08);
        }
      }
      stampLocalOutline(buf, loc, INK_B, 0.66);
    }
    loc.fill(0);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + 0.12;
      const flLen = 13.0 + (i % 2) * 3.0;
      for (let k = 0; k <= 10; k++) {
        const ix = Math.round(HC + Math.cos(a) * flLen * (k / 10));
        const iy = Math.round(HC + Math.sin(a) * flLen * (k / 10));
        loc[iy * HW + ix] = k > 8 ? (sparkle && i % 2 === 0 ? glintC : goldR[8]) : goldR[4];
      }
      const ax = Math.round(HC + Math.cos(a) * flLen), ay = Math.round(HC + Math.sin(a) * flLen);
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 1) loc[(ay + oy) * HW + ax + ox] = sparkle && i % 3 === 0 ? glintC : goldR[7];
      }
    }
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 8.6) continue;
      const ix = HC + dx, iy = HC + dy;
      loc[iy * HW + ix] = d < 5.0 ? pick(greenR, 0.62 - dx * 0.05 - dy * 0.05, ix, iy, 0.05) : pick(goldR, 0.55 - dy * 0.03, ix, iy, 0.06);
    }
    stampLocalOutline(buf, loc, INK_Y, 0.64);
    return buf;
  }

  for (let i = 0; i < STATES; i++) {
    const p = (i / STATES) * TAU;
    headCache.push(bakeHead(Math.sin(p * 2) * 0.45, Math.sin(p + 0.5) > 0.42));
  }
  void drawPetal;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 5.2;

    work.fill(0);
    // Slender gracefully curving stem + small delicate leaves
    lay.fill(0);
    for (let y = 72; y <= 144; y++) {
      const f = (144 - y) / 72;
      const sx = 82 + sway * f * f;
      for (let dx = -3; dx <= 3; dx++) {
        const ix = Math.round(sx + dx);
        lay[y * S + ix] = pick(greenR, 0.48 - dx * 0.12, ix, y, 0.06);
      }
    }
    for (let k = 0; k <= 22; k++) {
      const g = k / 22;
      const w = Math.sin(g * Math.PI) * 5.2;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
        const lix = Math.round(80 + sway * 0.10 - k * 1.05), liy = Math.round(122 - k * 0.55 + s);
        const rix = Math.round(84 + sway * 0.15 + k * 0.95), riy = Math.round(115 - k * 0.50 + s);
        lay[liy * S + lix] = pick(greenR, 0.52 - s / (w + 1) * 0.25, lix, liy, 0.06);
        lay[riy * S + rix] = pick(greenR, 0.52 - s / (w + 1) * 0.25, rix, riy, 0.06);
      }
    }
    stampOutline(work, lay, INK_G, 0.76, 52, 68, 114, 148);
    lay.fill(0);

    const hx = Math.round(82 + sway), hy = 65 + Math.round(Math.abs(sway) * 0.25);
    const sIdx = Math.floor((t / N) * STATES) % STATES;
    const head = headCache[sIdx];
    const ox = hx - HC, oy = hy - HC;
    for (let y = 0; y < HW; y++) {
      const ty = oy + y;
      if (ty < 2 || ty >= S - 2) continue;
      const sr = y * HW, dr = ty * S;
      for (let x = 0; x < HW; x++) {
        const c = head[sr + x];
        if (!c) continue;
        const tx = ox + x;
        if (tx >= 2 && tx < S - 2) work[dr + tx] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_poppy_hi;
},
function(){
const edelweiss_flower_hi = (() => {
  // エーデルワイス 12fps・48コマ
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

  const INK_G = hex("#203628");
  const INK_W = hex("#4c556c");
  const INK_Y = hex("#6c4b10");
  const sageR = ramp(["#254834", "#3d6e4c", "#5e9869", "#8ec08e", "#bcdab8"], 10);
  const woolR = ramp(["#929cb6", "#b6bfd4", "#d6dce9", "#eef1f8", "#ffffff"], 12);
  const goldR = ramp(["#96600e", "#c98b1a", "#efb92c", "#ffe26a", "#fff6b2"], 9);
  const silverC = hex("#ffffff");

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

  function drawBract(dst, cx, cy, len, wid, ang, silverPos) {
    lay.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    const x0 = Math.max(3, Math.floor(cx - rad)), x1 = Math.min(S - 3, Math.ceil(cx + rad));
    const y0 = Math.max(3, Math.floor(cy - rad)), y1 = Math.min(S - 3, Math.ceil(cy + rad));
    for (let iy = y0; iy < y1; iy++) {
      const dy = iy - cy, row = iy * S;
      for (let ix = x0; ix < x1; ix++) {
        const dx = ix - cx;
        const u = dx * ca + dy * sa;
        if (u < 0 || u > len) continue;
        const v = -dx * sa + dy * ca;
        const f = u / len;
        const fuzzEdge = 1 + 0.08 * Math.sin(f * 24) + (h2(ix, iy) - 0.5) * 0.05;
        const hw = wid * Math.sin(Math.pow(f, 0.6) * Math.PI) * fuzzEdge;
        if (Math.abs(v) > hw) continue;
        const nv = v / Math.max(0.5, hw);
        // Soft furry wool shading (felt-like speckle grain)
        const wool = (h2(ix, iy) - 0.5) * 0.16;
        let val = 0.66 - nv * 0.28 + wool - (f < 0.22 ? 0.22 : 0) + (f > 0.82 ? 0.18 : 0);
        let c = pick(woolR, val, ix, iy, 0.08);
        const dS = Math.abs(f - silverPos);
        if (dS < 0.14 && Math.abs(nv) > 0.35) c = mix(c, silverC, 0.78);
        else if (dS < 0.24) c = mix(c, silverC, 0.30);
        lay[row + ix] = c;
      }
    }
    stampOutline(dst, lay, INK_W, 0.66, x0 - 1, y0 - 1, x1 + 2, y1 + 2);
    lay.fill(0);
  }

  const florets = [
    [0, 0, 9.2], [-10.4, 2.4, 6.8], [10.4, 2.0, 6.8],
    [-4.8, -8.5, 6.2], [5.8, -7.8, 6.2], [0, 8.6, 6.4],
  ];
  const bracts = [
    { a: -1.57, len: 49, wid: 11.0 },
    { a: -2.25, len: 44, wid: 10.0 },
    { a: -0.90, len: 51, wid: 10.8 },
    { a: -2.90, len: 53, wid: 11.2 },
    { a: -0.25, len: 49, wid: 10.2 },
    { a: 2.55,  len: 42, wid: 9.8 },
    { a: 0.52,  len: 44, wid: 10.2 },
    { a: 1.92,  len: 46, wid: 10.8 },
    { a: 1.18,  len: 42, wid: 9.8 },
  ];

  // Pre-bake white woolly star head + radial sheen map once -> super fast frames!
  const HW = 124, HC = 62;
  const headBase = new Uint32Array(HW * HW);
  const headPos = new Uint8Array(HW * HW); // 0=none/center, 1..255 = radial pos for silver sheen
  const headEdge = new Uint8Array(HW * HW);
  (function bakeHead() {
    const loc = new Uint32Array(HW * HW);
    for (let i = 0; i < bracts.length; i++) {
      const b = bracts[i];
      const ca = Math.cos(b.a), sa = Math.sin(b.a);
      const rad = Math.ceil(b.len + b.wid) + 2;
      loc.fill(0);
      const x0 = Math.max(2, HC - rad), x1 = Math.min(HW - 2, HC + rad);
      const y0 = Math.max(2, HC - rad), y1 = Math.min(HW - 2, HC + rad);
      for (let iy = y0; iy < y1; iy++) {
        const dy = iy - HC, row = iy * HW;
        for (let ix = x0; ix < x1; ix++) {
          const dx = ix - HC;
          const u = dx * ca + dy * sa;
          if (u < 0 || u > b.len) continue;
          const v = -dx * sa + dy * ca;
          const f = u / b.len;
          const fuzzEdge = 1 + 0.08 * Math.sin(f * 24) + (h2(ix, iy) - 0.5) * 0.05;
          const hw = b.wid * Math.sin(Math.pow(f, 0.6) * Math.PI) * fuzzEdge;
          if (Math.abs(v) > hw) continue;
          const nv = v / Math.max(0.5, hw);
          const wool = (h2(ix, iy) - 0.5) * 0.16;
          let val = 0.66 - nv * 0.28 + wool - (f < 0.22 ? 0.22 : 0) + (f > 0.82 ? 0.18 : 0);
          loc[row + ix] = pick(woolR, val, ix, iy, 0.08);
          headPos[row + ix] = clamp(((f - (i % 3) * 0.08) * 240) | 0, 1, 255);
          headEdge[row + ix] = Math.abs(nv) > 0.35 ? 2 : 1;
        }
      }
      for (let y = Math.max(1, y0 - 1); y < Math.min(HW - 1, y1 + 1); y++) {
        const r = y * HW;
        for (let x = Math.max(1, x0 - 1); x < Math.min(HW - 1, x1 + 1); x++) {
          const k = r + x;
          if (loc[k]) headBase[k] = loc[k];
          else {
            const n = loc[k - 1] || loc[k + 1] || loc[k - HW] || loc[k + HW];
            if (n) headBase[k] = mix(n, INK_W, 0.66);
          }
        }
      }
    }
    // Golden disc florets in center
    for (const [ox, oy, r] of florets) {
      loc.fill(0);
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const ix = Math.round(HC + ox + dx), iy = Math.round(HC + oy + dy);
        const pollen = h2(ix * 2, iy * 2) > 0.65 ? 0.16 : -0.06;
        loc[iy * HW + ix] = pick(goldR, 0.62 - d / r * 0.30 - (dx + dy) / (r * 3.0) + pollen, ix, iy, 0.08);
        headEdge[iy * HW + ix] = 0;
      }
      for (let y = 1; y < HW - 1; y++) {
        const row = y * HW;
        for (let x = 1; x < HW - 1; x++) {
          const k = row + x;
          if (loc[k]) headBase[k] = loc[k];
          else {
            const n = loc[k - 1] || loc[k + 1] || loc[k - HW] || loc[k + HW];
            if (n) { headBase[k] = mix(n, INK_Y, 0.62); headEdge[k] = 0; }
          }
        }
      }
    }
  })();
  void drawBract;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 3.4;
    const silverPos = (t / N) * 1.4 - 0.15;

    work.fill(0);
    // Frosted sage-green stem + narrow leaves (no rock!)
    lay.fill(0);
    for (let y = 90; y <= 144; y++) {
      const f = (144 - y) / 54;
      const sx = 82 + sway * 0.6 * f;
      for (let dx = -3; dx <= 3; dx++) {
        const ix = Math.round(sx + dx);
        lay[y * S + ix] = pick(sageR, 0.50 - dx * 0.12 + (h2(ix, y) - 0.5) * 0.12, ix, y, 0.06);
      }
    }
    for (let k = 0; k <= 26; k++) {
      const g = k / 26;
      const w = Math.sin(g * Math.PI) * 4.4;
      for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) {
        const lx1 = Math.round(79 - k * 1.1), ly1 = Math.round(129 - k * 0.55 + s);
        const lx2 = Math.round(85 + k * 1.1), ly2 = Math.round(122 - k * 0.50 + s);
        lay[ly1 * S + lx1] = pick(sageR, 0.54 - s / (w + 1) * 0.25, lx1, ly1, 0.06);
        lay[ly2 * S + lx2] = pick(sageR, 0.54 - s / (w + 1) * 0.25, lx2, ly2, 0.06);
      }
    }
    stampOutline(work, lay, INK_G, 0.72, 46, 86, 118, 148);
    lay.fill(0);

    const cx = Math.round(82 + sway), cy = 69 + Math.round(Math.abs(sway) * 0.2);
    const ox = cx - HC, oy = cy - HC;
    for (let y = 0; y < HW; y++) {
      const ty = oy + y;
      if (ty < 2 || ty >= S - 2) continue;
      const sr = y * HW, dr = ty * S;
      for (let x = 0; x < HW; x++) {
        let c = headBase[sr + x];
        if (!c) continue;
        const e = headEdge[sr + x];
        if (e) {
          const dS = Math.abs(headPos[sr + x] / 240 - silverPos);
          if (dS < 0.14 && e === 2) c = mix(c, silverC, 0.78);
          else if (dS < 0.24) c = mix(c, silverC, 0.30);
        }
        const tx = ox + x;
        if (tx >= 2 && tx < S - 2) work[dr + tx] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return edelweiss_flower_hi;
},
function(){
const plumeria_flower_hi = (() => {
  // プルメリア 12fps・48コマ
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

  const INK = hex("#584c66");
  const whiteR = ramp(["#b4bcd6", "#d0d6e8", "#e8ebf4", "#f8f9fd", "#ffffff"], 10);
  const goldR = ramp(["#c86c0e", "#ee9e1c", "#ffcf38", "#ffea82", "#fff8c8"], 11);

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

  function drawPetal(dst, cx, cy, ang, warmPulse) {
    lay.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const distC = 35.0;
    const pcx = cx + ca * distC - sa * 4.5;
    const pcy = cy + sa * distC + ca * 4.5;
    const rx = 31.0, ry = 23.4;
    const x0 = Math.max(4, Math.floor(pcx - 42)), x1 = Math.min(S - 4, Math.ceil(pcx + 42));
    const y0 = Math.max(4, Math.floor(pcy - 42)), y1 = Math.min(S - 4, Math.ceil(pcy + 42));
    for (let iy = y0; iy < y1; iy++) {
      const oy = iy - pcy, dy = iy - cy, row = iy * S;
      for (let ix = x0; ix < x1; ix++) {
        const ox = ix - pcx, dx = ix - cx;
        const u = ox * ca + oy * sa;
        const v = -ox * sa + oy * ca;
        const rxEff = u > 0 ? rx : rx * 1.25;
        const d = Math.hypot(u / rxEff, v / ry);
        if (d > 1.0) continue;
        // Creamy pure white blending smoothly into glowing golden-amber throat!
        const dc = Math.hypot(dx, dy);
        const wFactor = clamp(1 - (dc - 6.0) / (30.0 + warmPulse * 5.0), 0, 1);
        const curlShade = v > ry * 0.12 ? (v - ry * 0.12) / (ry * 0.88) : 0;
        const wv = 0.82 - curlShade * 0.56 - (dy > 32 ? 0.14 : 0) + (d > 0.84 && v < 0 ? 0.14 : 0);
        let c = pick(whiteR, wv, ix, iy, 0.08);
        if (wFactor > 0.02) {
          const gv = 0.25 + (1 - Math.pow(wFactor, 0.85)) * 0.72 + warmPulse * 0.08;
          const gc = pick(goldR, gv, ix, iy, 0.08);
          c = mix(c, gc, clamp(wFactor * 1.25, 0, 1));
        }
        // Subtle silk crease shadow radiating from center along overlap edge
        if (Math.abs(v - ry * 0.42) < 1.8 && dc > 14 && dc < 42) c = mix(c, whiteR[1], 0.35);
        lay[row + ix] = c;
      }
    }
    stampOutline(dst, lay, INK, 0.58, x0 - 1, y0 - 1, x1 + 2, y1 + 2);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.085;
    const warmPulse = 0.5 + 0.5 * Math.sin(ph * 2);

    work.fill(0);
    const cx = 82, cy = 82;
    for (let i = 0; i < 5; i++) {
      drawPetal(work, cx, cy, -Math.PI * 0.5 + i * (TAU / 5) + tilt, warmPulse);
    }

    // Crisp warm swirling golden heart center
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 4.6) continue;
      work[(cy + dy) * S + cx + dx] = pick(goldR, 0.15 + (d / 4.6) * 0.55 + warmPulse * 0.18, cx + dx, cy + dy, 0.05);
    }
    work[cy * S + cx] = goldR[0];

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plumeria_flower_hi;
},
function(){
const cosmos_flower_hi = (() => {
  // コスモス 12fps・48コマ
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

  const INK_G = hex("#142b1a");
  const INK_P = hex("#521b34");
  const INK_Y = hex("#5c3a0a");
  const greenR = ramp(["#174724", "#286c34", "#449e46", "#74cc5e", "#a8e684"], 10);
  const pinkR = ramp(["#a83c6b", "#d16292", "#ec8fb8", "#fcbcd8", "#ffe2ee", "#fff5f9"], 13);
  const goldR = ramp(["#9c5e0e", "#d68f1c", "#f6be28", "#ffe466", "#fff6b0"], 9);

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

  function drawPetal(dst, cx, cy, ang, len, wid) {
    lay.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    const x0 = Math.max(3, Math.floor(cx - rad)), x1 = Math.min(S - 3, Math.ceil(cx + rad));
    const y0 = Math.max(3, Math.floor(cy - rad)), y1 = Math.min(S - 3, Math.ceil(cy + rad));
    for (let iy = y0; iy < y1; iy++) {
      const dy = iy - cy, row = iy * S;
      for (let ix = x0; ix < x1; ix++) {
        const dx = ix - cx;
        const u = dx * ca + dy * sa;
        if (u < 2 || u > len) continue;
        const v = -dx * sa + dy * ca;
        const f = u / len;
        const hw = wid * (0.35 + 0.65 * Math.pow(f, 0.55)) * (f > 0.85 ? 1 - (f - 0.85) * 1.4 : 1);
        if (Math.abs(v) > hw) continue;
        // Signature scalloped central tip notch!
        if (f > 0.87 && Math.abs(v) < 2.6) continue;
        // Delicate silky longitudinal petal creases
        const crease = (Math.abs(v) < 1.2 || Math.abs(Math.abs(v) - hw * 0.52) < 0.7) && f > 0.25 && f < 0.82 ? -0.14 : 0;
        let val = 0.42 + f * 0.36 - (v / Math.max(1, hw)) * 0.16 + crease;
        if (f < 0.28) val -= (0.28 - f) * 1.1;
        lay[row + ix] = pick(pinkR, val, ix, iy, 0.08);
      }
    }
    stampOutline(dst, lay, INK_P, 0.62, x0 - 1, y0 - 1, x1 + 2, y1 + 2);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 10.0;

    work.fill(0);
    // Slender curving green stem + feathery pinnate cosmos leaves
    lay.fill(0);
    for (let y = 70; y <= 145; y++) {
      const f = (145 - y) / 75;
      const sx = 82 + sway * f * f;
      for (let dx = -2; dx <= 2; dx++) {
        const ix = Math.round(sx + dx);
        lay[y * S + ix] = pick(greenR, 0.50 - dx * 0.14, ix, y, 0.06);
      }
    }
    const twigs = [
      [80 + sway * 0.12, 126, -2.5, 22],
      [82 + sway * 0.18, 118, -0.6, 22],
      [80 + sway * 0.25, 108, -2.4, 17],
    ];
    for (const [tx, ty, a, l] of twigs) {
      for (let k = 0; k <= l; k++) {
        const ix = Math.round(tx + Math.cos(a) * k), iy = Math.round(ty + Math.sin(a) * k);
        lay[iy * S + ix] = greenR[5];
        lay[(iy + 1) * S + ix] = greenR[3];
        if (k > 6 && k % 6 === 0) {
          for (let j = 1; j <= 5; j++) {
            lay[(iy - j) * S + ix + (a < -1.5 ? 1 : -1)] = greenR[6 - (j > 3 ? 2 : 0)];
          }
        }
      }
    }
    stampOutline(work, lay, INK_G, 0.72, 48, 66, 116, 148);
    lay.fill(0);

    const hx = 82 + sway;
    const hy = 62 + Math.round(Math.abs(sway) * 0.35);
    const tilt = sway * 0.018;

    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * 0.5 + i * (TAU / 8) + tilt;
      drawPetal(work, hx, hy, a, 42.0 + (i % 2) * 2.0, 13.0);
    }

    // Sunny golden textured button heart
    lay.fill(0);
    for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 11.8) continue;
      const ix = Math.round(hx + dx), iy = Math.round(hy + dy);
      const pollen = h2(ix * 2, iy * 2) > 0.62 ? 0.18 : -0.06;
      lay[iy * S + ix] = pick(goldR, 0.58 - d / 11.8 * 0.28 - (dx + dy) / 28 + pollen, ix, iy, 0.08);
    }
    stampOutline(work, lay, INK_Y, 0.64, Math.round(hx - 14), Math.round(hy - 14), Math.round(hx + 15), Math.round(hy + 15));
    lay.fill(0);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cosmos_flower_hi;
},
function(){
const anthurium_flower_hi = (() => {
  // アンスリウム 12fps・48コマ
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

  const INK_G = hex("#132b1a");
  const INK_R = hex("#3a0814");
  const INK_Y = hex("#613b08");
  const greenR = ramp(["#154326", "#266c36", "#449e46", "#74c85e"], 8);
  const redR = ramp(["#4f0816", "#881022", "#be1a2a", "#e4343e", "#f76363", "#ffa8a6"], 14);
  const goldR = ramp(["#96590e", "#d48d18", "#f6c12a", "#ffe66b", "#fffad0"], 9);
  const lacquerC = hex("#ffffff");
  const lacquerSoft = hex("#ffd4d8");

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

  function drawHeart(dst, cx, cy, ang, sheenPos) {
    lay.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sz = 48.0;
    const x0 = Math.max(3, cx - 58), x1 = Math.min(S - 3, cx + 58);
    const y0 = Math.max(3, cy - 62), y1 = Math.min(S - 3, cy + 68);
    for (let iy = y0; iy < y1; iy++) {
      const dy = iy - cy, row = iy * S;
      for (let ix = x0; ix < x1; ix++) {
        const dx = ix - cx;
        const v = (dx * ca + dy * sa) / sz;
        const u = (-dx * sa + dy * ca) / sz;
        const t = u + 0.55;
        if (t < 0 || t > 1.72) continue;
        let halfW;
        if (t < 0.56) {
          const av = Math.abs(v);
          const q = (av - 0.36) / 0.44;
          if (q * q + ((t - 0.42) / 0.42) ** 2 > 1.0) continue;
          if (av < 0.08 && t < 0.22) continue;
          halfW = 0.80;
        } else {
          const s = (t - 0.56) / 1.16;
          halfW = 0.80 * Math.pow(Math.max(0, 1 - s), 0.78);
          if (Math.abs(v) > halfW) continue;
        }
        const av = Math.abs(v);
        // Sculptural puffy waxy crimson heart with dimpled veins
        const rib = Math.sin(t * 7.8 - av * 4.6);
        let val = 0.56 - v * 0.42 - Math.max(0, t - 0.65) * 0.40 + (rib > 0.45 && av > 0.10 && t < 1.1 ? 0.12 : 0);
        if (av < 0.055 && t > 0.28 && t < 1.40) val -= 0.28; // central depressed vein
        if (rib < -0.78 && av > 0.12 && av < 0.65 && t > 0.32 && t < 1.05) val -= 0.14;
        let c = pick(redR, val, ix, iy, 0.08);
        // Sliding glossy white lacquer band
        const dS = Math.abs((t * 0.68 + v * 0.52) - sheenPos);
        if (v < 0.36 && t > 0.22 && t < 1.24) {
          if (dS < 0.07) c = mix(c, lacquerC, 0.88);
          else if (dS < 0.18) c = mix(c, lacquerSoft, 0.52);
        }
        // Crisp permanent upper-left specular crescent on waxy lobe
        const sd = Math.hypot((v + 0.36) * 1.4, (t - 0.40) * 1.1);
        if (sd < 0.18) c = mix(c, lacquerC, 0.90);
        else if (sd < 0.26) c = mix(c, lacquerSoft, 0.45);
        lay[row + ix] = c;
      }
    }
    stampOutline(dst, lay, INK_R, 0.78, x0 - 1, y0 - 1, x1 + 2, y1 + 2);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.08;
    const sheenPos = (t / N) * 1.9 - 0.35;

    work.fill(0);
    // Stout green stem emerging underneath the heart spathe
    lay.fill(0);
    for (let y = 94; y <= 145; y++) {
      const f = (y - 94) / 51;
      const sx = 84 - f * 6.0 + tilt * 19;
      for (let dx = -5; dx <= 5; dx++) {
        const ix = Math.round(sx + dx);
        lay[y * S + ix] = pick(greenR, 0.48 - dx * 0.09, ix, y, 0.07);
      }
    }
    stampOutline(work, lay, INK_G, 0.78, 66, 90, 96, 148);
    lay.fill(0);

    drawHeart(work, 82, 70, tilt - 0.06, sheenPos);

    // Golden-yellow slender bumpy spadix poking diagonally up-right
    lay.fill(0);
    const sx0 = 80, sy0 = 62;
    for (let k = 0; k <= 34; k++) {
      const f = k / 34;
      const pxX = sx0 + f * 36 + tilt * 14;
      const pyY = sy0 - f * 34 - Math.sin(f * Math.PI) * 5.2;
      const r = f < 0.85 ? 5.8 - f * 1.2 : 3.6;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const ix = Math.round(pxX + dx), iy = Math.round(pyY + dy);
        // Tiny spiral corn-like nub texture on spadix
        const nub = ((k + dx + dy) & 3) === 0 ? -0.18 : 0.08;
        lay[iy * S + ix] = pick(goldR, 0.56 - dx / (r * 2.2) - dy / (r * 2.2) + nub, ix, iy, 0.07);
      }
    }
    stampOutline(work, lay, INK_Y, 0.74, 70, 20, 128, 72);
    lay.fill(0);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return anthurium_flower_hi;
},
function(){
const lupine_flower_hi = (() => {
  // ルピナス 12fps・48コマ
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

  const INK_G = hex("#142a1a");
  const INK_V = hex("#1d184a");
  const greenR = ramp(["#174424", "#286b34", "#449c46", "#74c85c", "#a8e684"], 10);
  const violetR = ramp(["#2c267e", "#4642b8", "#6568df", "#969cf6", "#cfd4fc", "#f6f8ff"], 13);
  const whiteTip = hex("#ffffff");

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

  function drawFloret(cx, cy, r, waveBright) {
    const ir = Math.ceil(r) + 1;
    const ry = r * 0.85;
    for (let dy = -ir; dy <= ir; dy++) {
      const iy = Math.round(cy + dy);
      if (iy < 3 || iy >= S - 3) continue;
      const row = iy * S;
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx / r, dy / ry);
        if (d > 1.0) continue;
        const ix = Math.round(cx + dx);
        if (ix < 3 || ix >= S - 3) continue;
        // Classic pea floret: crisp white upper banner + blue-violet lower wing keel
        let v = dy < -ry * 0.10 ? 0.78 - d * 0.14 : 0.42 - dy / (ry * 2.2) - dx / (r * 3.8);
        if (waveBright > 0) v += waveBright * 0.30;
        lay[row + ix] = pick(violetR, v, ix, iy, 0.08);
      }
    }
  }

  // Pre-bake base palmate leaves (no ground!)
  const leafBuf = new Uint32Array(S * S);
  (function bakeLeaves() {
    const leafAngles = [-2.55, -2.18, -0.96, -0.58];
    for (const a of leafAngles) {
      for (let k = 0; k <= 34; k++) {
        const f = k / 34;
        const lx = 82 + Math.cos(a) * k, ly = 130 + Math.sin(a) * k;
        const hw = Math.sin(f * Math.PI) * 4.6;
        for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
          const ix = Math.round(lx), iy = Math.round(ly + s);
          lay[iy * S + ix] = pick(greenR, 0.50 - s / (hw + 1) * 0.25, ix, iy, 0.07);
        }
      }
    }
    stampOutline(leafBuf, lay, INK_G, 0.76, 46, 98, 118, 142);
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 6.8;
    const waveY = 120 - (t / N) * 114;

    work.fill(0);
    // Upright green stem
    lay.fill(0);
    for (let y = 86; y <= 145; y++) {
      const f = (145 - y) / 59;
      const sx = 82 + sway * f * 0.25;
      for (let dx = -4; dx <= 4; dx++) {
        const ix = Math.round(sx + dx);
        lay[y * S + ix] = pick(greenR, 0.48 - dx * 0.11, ix, y, 0.07);
      }
    }
    stampOutline(work, lay, INK_G, 0.76, 70, 82, 94, 148);
    lay.fill(0);
    for (let i = 0; i < S * S; i++) if (leafBuf[i]) work[i] = leafBuf[i];

    // Tall conical spire packed densely with blue-violet & white pea florets
    const rows = 15;
    for (let r = 0; r < rows; r++) {
      const f = r / (rows - 1);
      const fy = 116 - f * 90;
      const fxBase = 82 + sway * Math.pow(f, 1.45);
      const halfSpan = (1 - f * 0.85) * 23.0;
      const count = r > 12 ? 1 : r > 9 ? 2 : r > 5 ? 3 : 4;
      const distW = Math.abs(fy - waveY);
      const waveBright = distW < 18 ? 1 - distW / 18 : 0;
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        const ox = u * halfSpan;
        const oy = i % 2 === 0 ? -1.4 : 2.1;
        const rad = 7.8 - f * 2.2;
        drawFloret(fxBase + ox, fy + oy, rad, waveBright);
      }
    }
    // Crisp pale unopened bud tip at apex
    const tx = Math.round(82 + sway);
    for (let dy = 0; dy <= 5; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) <= (dy > 2 ? 2 : 1)) lay[(19 + dy) * S + tx + dx] = dy < 3 ? whiteTip : greenR[4];
    }
    stampOutline(work, lay, INK_V, 0.72, 42, 14, 122, 128);
    lay.fill(0);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lupine_flower_hi;
},
function(){
const glowing_mushroom_hi = (() => {
  // ヤコウタケ 12fps・48コマ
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

  const INK = hex("#0f2b22");
  const glowR = ramp(["#114b34", "#1b784c", "#2cb466", "#58e87e", "#9cff9d", "#d8ffd4", "#f8fff6"], 15);
  const flashC = hex("#fffff8");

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

  function drawShroom(dst, cx, cy, capR, stemH, lean, glowAmt) {
    // Slender translucent glowing stem
    lay.fill(0);
    for (let k = 0; k <= stemH; k++) {
      const f = k / stemH;
      const sx = cx + Math.sin(f * Math.PI * 0.7) * lean;
      const sy = cy + stemH - k;
      const r = f < 0.15 ? 5.2 : 3.6;
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx++) {
        if (Math.abs(dx) > r) continue;
        const ix = Math.round(sx + dx), iy = Math.round(sy);
        const nx = dx / r;
        const v = 0.42 - nx * 0.24 + (f > 0.72 ? 0.16 : 0) + glowAmt * 0.22;
        lay[iy * S + ix] = pick(glowR, v, ix, iy, 0.08);
      }
    }
    stampOutline(dst, lay, INK, 0.72, cx - 18, cy - 2, cx + 18, cy + stemH + 3);
    lay.fill(0);

    const tx = cx + Math.sin(Math.PI * 0.7) * lean;
    const ty = cy;
    // Luminous radial gill underside ellipse
    const gillH = Math.ceil(capR * 0.38);
    for (let dy = 0; dy <= gillH; dy++) {
      for (let dx = -capR; dx <= capR; dx++) {
        const d = Math.hypot(dx / (capR * 0.96), dy / gillH);
        if (d > 1.0) continue;
        const ix = Math.round(tx + dx), iy = Math.round(ty + dy + 2);
        const ang = Math.atan2(dy + 4, dx);
        const gill = Math.sin(ang * 20) * 0.14;
        const v = 0.56 - d * 0.22 + gill + glowAmt * 0.24 + (d < 0.45 ? 0.16 : 0);
        lay[iy * S + ix] = pick(glowR, v, ix, iy, 0.08);
      }
    }
    // Rounded bell cap dome with translucent inner glow
    const capH = Math.ceil(capR * 0.85);
    for (let dy = -capH; dy <= 2; dy++) {
      const ny = dy / capH;
      const hw = capR * Math.sqrt(Math.max(0, 1 - ny * ny));
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / Math.max(1, hw);
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
        const ix = Math.round(tx + dx), iy = Math.round(ty + dy);
        // Translucent radial striation lines near rim of glowing Mycena cap
        const rimLine = dy > -capH * 0.35 && Math.sin(nx * 14) > 0.55 ? 0.10 : 0;
        let v = 0.36 + nz * 0.34 - nx * 0.18 - ny * 0.18 + rimLine + glowAmt * 0.22;
        let c = pick(glowR, v, ix, iy, 0.08);
        // Wet specular pill highlight on upper-left dome
        const sd = Math.hypot(nx + 0.35, ny + 0.54);
        if (sd < 0.20) c = mix(c, flashC, 0.72 + glowAmt * 0.22);
        lay[iy * S + ix] = c;
      }
    }
    stampOutline(dst, lay, INK, 0.70, Math.round(tx - capR - 3), Math.round(ty - capH - 3), Math.round(tx + capR + 4), Math.round(ty + gillH + 5));
    lay.fill(0);
  }

  const motes = [
    { x: 44, phOff: 0.00 },
    { x: 86, phOff: 0.25 },
    { x: 116, phOff: 0.55 },
    { x: 64, phOff: 0.78 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glowAmt = 0.5 + 0.5 * Math.sin(ph);

    work.fill(0);
    drawShroom(work, 49, 79, 22, 52, -6.2, glowAmt);
    drawShroom(work, 114, 89, 20, 42, 6.2, glowAmt);
    drawShroom(work, 79, 54, 30, 77, 3.0, glowAmt);

    // Rising bioluminescent spore motes
    for (const m of motes) {
      const f = ((t / N) + m.phOff) % 1;
      const mx = Math.round(m.x + Math.sin(f * Math.PI * 4) * 5.0);
      const my = Math.round(74 - f * 52);
      if (my >= 14 && my <= 84) {
        const c = f < 0.65 ? (glowAmt > 0.6 ? flashC : glowR[12]) : glowR[8];
        work[my * S + mx] = c;
        if (f < 0.45 && glowAmt > 0.3) {
          work[my * S + mx + 1] = glowR[10];
          work[my * S + mx - 1] = glowR[9];
          work[(my - 1) * S + mx] = glowR[10];
          work[(my + 1) * S + mx] = glowR[9];
        }
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_mushroom_hi;
}
]);
