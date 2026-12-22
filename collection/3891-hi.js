window.pixelBatch("3891-hi",[
function(){
const sulfur_crystal_hi = (() => {
  // 硫黄の結晶 12fps・48コマ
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
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK = hex("#281e12");
  const sulfR = ramp(["#85600a", "#c49614", "#ecc624", "#fae44c", "#fff59a", "#ffffdc"], 14);
  const glintC = hex("#ffffff");

  // Pre-bake base cluster + crystal group ID mask for blazingly fast sparkle pulses!
  const baseBuf = new Uint32Array(S * S);
  const boostBuf = new Uint32Array(S * S);
  const crystalId = new Uint8Array(S * S); // 1..5 = prism idx, 6 = matrix
  const tips = [];

  function bakePrism(bx, by, len, wid, ang, id) {
    lay.fill(0);
    const lId = new Uint8Array(S * S);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.ceil(len + wid) + 2;
    const x0 = Math.max(4, Math.floor(bx - rad)), x1 = Math.min(S - 4, Math.ceil(bx + rad));
    const y0 = Math.max(4, Math.floor(by - rad)), y1 = Math.min(S - 4, Math.ceil(by + rad));
    for (let iy = y0; iy < y1; iy++) {
      const dy = iy - by, row = iy * S;
      for (let ix = x0; ix < x1; ix++) {
        const dx = ix - bx;
        const u = dx * ca + dy * sa;
        if (u < 0 || u > len) continue;
        const v = -dx * sa + dy * ca;
        const f = u / len;
        const hw = f < 0.72 ? wid : wid * (1 - (f - 0.72) / 0.28);
        if (Math.abs(v) > hw) continue;
        let val = v < -hw * 0.20 ? 0.74 : (v > hw * 0.35 ? 0.32 : 0.54);
        if (f < 0.16 && v > 0) val -= 0.18;
        if (Math.abs(v) < 1.5 && f < 0.85) val = v < 0 ? 0.90 : 0.76;
        if (f > 0.72 && v < 0) val = 0.88;
        lay[row + ix] = pick(sulfR, val + (f > 0.6 ? 0.08 : 0), ix, iy, 0.07);
        lId[row + ix] = f > 0.72 ? id : 0;
      }
    }
    for (let y = Math.max(1, y0 - 1); y < Math.min(S - 1, y1 + 1); y++) {
      const r = y * S;
      for (let x = Math.max(1, x0 - 1); x < Math.min(S - 1, x1 + 1); x++) {
        const i = r + x;
        if (lay[i]) { baseBuf[i] = lay[i]; crystalId[i] = lId[i]; }
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) { baseBuf[i] = mix(n, INK, 0.78); crystalId[i] = 0; }
        }
      }
    }
    tips.push([Math.round(bx + ca * len), Math.round(by + sa * len)]);
    lay.fill(0);
  }

  bakePrism(60, 104, 67, 15.4, -2.18, 1);
  bakePrism(107, 102, 62, 14.4, -0.95, 5);
  bakePrism(82, 109, 84, 19.4, -1.62, 3);
  bakePrism(50, 114, 42, 13.0, -2.55, 2);
  bakePrism(114, 114, 45, 12.4, -0.60, 4);

  // Chunky crusty ochre-yellow mineral base matrix
  (function bakeBase() {
    for (let dy = -18; dy <= 25; dy++) {
      for (let dx = -50; dx <= 50; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 46.0 + 4.4 * Math.sin(ang * 5);
        const ry = 21.0 + 3.0 * Math.cos(ang * 4);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const ix = 82 + dx, iy = 114 + dy;
        const grain = (h2(ix, iy) - 0.5) * 0.22;
        const v = 0.36 - dy / 46 - dx / 130 + grain;
        lay[iy * S + ix] = pick(sulfR, v, ix, iy, 0.09);
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) { baseBuf[i] = lay[i]; crystalId[i] = 0; }
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) { baseBuf[i] = mix(n, INK, 0.80); crystalId[i] = 0; }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (baseBuf[i]) boostBuf[i] = mix(baseBuf[i], sulfR[12], 0.16);
    }
    lay.fill(0);
  })();

  const tipOrder = [tips[0], tips[3], tips[2], tips[4], tips[1]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gIdx = Math.floor((t / N) * 5);
    const boost = Math.sin((t / N) * TAU) > 0.3;
    const activeId = gIdx + 1;

    work.set(boost ? boostBuf : baseBuf);
    for (let y = 16; y <= 104; y++) {
      const r = y * S;
      for (let x = 14; x <= 150; x++) {
        const i = r + x;
        if (crystalId[i] === activeId) work[i] = mix(work[i], glintC, 0.55);
      }
    }
    const [gx, gy] = tipOrder[gIdx];
    for (let k = -5; k <= 5; k++) {
      const c = Math.abs(k) < 2 ? glintC : sulfR[12];
      if (gx + k > 2 && gx + k < S - 2) work[gy * S + gx + k] = c;
      if (gy + k > 2 && gy + k < S - 2) work[(gy + k) * S + gx] = c;
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sulfur_crystal_hi;
},
function(){
const mandrake_root_hi = (() => {
  // マンドレイクの根 12fps・48コマ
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

  const INK_B = hex("#261610");
  const INK_G = hex("#132b1a");
  const rootR = ramp(["#472b1a", "#6e4429", "#9b663c", "#c48d59", "#e2b580", "#f0cea2"], 12);
  const leafR = ramp(["#154122", "#236834", "#3d9842", "#6ec654", "#a8e674", "#d6f8a2"], 12);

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

  // Pre-bake plump blank root torso & rounded bulb head (no face, no soil!)
  const bodyBuf = new Uint32Array(S * S);
  (function bakeBody() {
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const taper = dy < 0 ? 0.85 : 1.0 - (dy / 27) * 0.08;
        const d = Math.hypot(dx / (24.4 * taper), dy / 26.0);
        if (d > 1.0) continue;
        const ix = 82 + dx, iy = 92 + dy;
        const soilGrit = (h2(ix, iy) - 0.5) * 0.14;
        const crease = (Math.abs(dy + 7) < 1.2 || Math.abs(dy - 10) < 1.2) && Math.abs(dx) < 15 ? -0.18 : 0;
        let v = 0.48 - dx / 52 - dy / 64 + soilGrit + crease;
        lay[iy * S + ix] = pick(rootR, v, ix, iy, 0.08);
      }
    }
    for (let dy = -17; dy <= 17; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx / 19.4, dy / 17.2);
        if (d > 1.0) continue;
        const ix = 82 + dx, iy = 62 + dy;
        const soilGrit = (h2(ix, iy) - 0.5) * 0.12;
        lay[iy * S + ix] = pick(rootR, 0.50 - dx / 44 - dy / 42 + soilGrit, ix, iy, 0.08);
      }
    }
    stampOutline(bodyBuf, lay, INK_B, 0.80, 52, 40, 112, 126);
    lay.fill(0);
  })();

  function drawRootLimb(dst, pts, w0, w1) {
    lay.fill(0);
    const segs = pts.length - 1;
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let k = 0; k <= 16; k++) {
        const f = k / 16, g = (i + f) / segs;
        const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * g;
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const ix = Math.round(x + dx), iy = Math.round(y + dy);
          if (ix < minX) minX = ix; if (ix > maxX) maxX = ix;
          if (iy < minY) minY = iy; if (iy > maxY) maxY = iy;
          lay[iy * S + ix] = pick(rootR, 0.48 - dx / (r * 2.2) - dy / (r * 2.4) + (h2(ix, iy) - 0.5) * 0.1, ix, iy, 0.08);
        }
      }
    }
    stampOutline(dst, lay, INK_B, 0.78, minX - 2, minY - 2, maxX + 3, maxY + 3);
    lay.fill(0);
  }

  function drawLeaf(dst, bx, by, len, wid, ang, curve) {
    lay.fill(0);
    const steps = Math.ceil(len * 1.35);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const a = ang + curve * f * f;
      const lx = bx + Math.cos(a) * len * f, ly = by + Math.sin(a) * len * f;
      const hw = wid * Math.sin(Math.pow(f, 0.65) * Math.PI);
      const nx = -Math.sin(a), ny = Math.cos(a);
      const ihw = Math.ceil(hw + 0.5);
      for (let s = -ihw; s <= ihw; s += 0.5) {
        const ns = s / Math.max(0.8, hw);
        if (Math.abs(ns) > 1.0) continue;
        const ix = Math.round(lx + nx * s), iy = Math.round(ly + ny * s);
        if (ix < 3 || iy < 3 || ix >= S - 3 || iy >= S - 3) continue;
        if (ix < minX) minX = ix; if (ix > maxX) maxX = ix;
        if (iy < minY) minY = iy; if (iy > maxY) maxY = iy;
        let v = 0.54 - ns * 0.28 + (f > 0.70 ? 0.14 : -0.10);
        if (Math.abs(ns) < 0.12 && f > 0.14 && f < 0.85) v += 0.18;
        lay[iy * S + ix] = pick(leafR, v, ix, iy, 0.08);
      }
    }
    stampOutline(dst, lay, INK_G, 0.76, minX - 2, minY - 2, maxX + 3, maxY + 3);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const wrigA = Math.sin(ph) * 5.2;
    const wrigL = Math.sin(ph + 1.4) * 4.5;
    const tremble = Math.sin(ph * 4) * 0.09;

    work.fill(0);
    // Forked stubby root legs & twisted little root arms wiggling playfully
    drawRootLimb(work, [[72, 109], [62, 126], [57 + wrigL * 0.6, 141]], 9.8, 3.3);
    drawRootLimb(work, [[92, 109], [102, 126], [107 - wrigL * 0.6, 141]], 9.8, 3.3);
    drawRootLimb(work, [[60, 84], [42, 89 + wrigA * 0.5], [35, 101 + wrigA]], 8.0, 3.0);
    drawRootLimb(work, [[104, 84], [122, 89 - wrigA * 0.5], [129, 101 - wrigA]], 8.0, 3.0);

    for (let i = 0; i < S * S; i++) if (bodyBuf[i]) work[i] = bodyBuf[i];

    // Lush lively green leafy tuft sprouting from crown
    drawLeaf(work, 77, 50, 42, 10.4, -2.35 + tremble, -0.35);
    drawLeaf(work, 87, 50, 42, 10.4, -0.80 - tremble, 0.35);
    drawLeaf(work, 82, 47, 45, 11.0, -1.57 + tremble * 0.8, 0.12);
    drawLeaf(work, 74, 52, 32, 8.4, -2.85 + tremble, -0.2);
    drawLeaf(work, 90, 52, 32, 8.4, -0.30 - tremble, 0.2);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandrake_root_hi;
},
function(){
const stardust_vial_hi = (() => {
  // 星屑の小瓶 12fps・48コマ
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
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK = hex("#18152b");
  const corkR = ramp(["#5a341d", "#895632", "#bc824e", "#e2b278", "#f4d0a0"], 10);
  const glassR = ramp(["#6984ae", "#9bb4d8", "#cadff2", "#edf5ff", "#ffffff"], 10);
  const cosmosR = ramp(["#0b1138", "#132062", "#22398e", "#3d5cc2", "#6c86e8", "#9cb4fc"], 12);
  const goldDim = hex("#e3b43c"), goldBri = hex("#ffeb80"), silvC = hex("#d2e4ff"), whiteC = hex("#ffffff");

  // Pre-bake cork, glass rim, neck & interior coordinate mask!
  const cx = 82, bcy = 99, br = 44.5;
  const bottleBase = new Uint32Array(S * S);
  const innerMask = new Uint8Array(S * S);
  const hlMask = new Uint8Array(S * S);
  (function bakeBottle() {
    // Cork stopper
    for (let y = 20; y <= 44; y++) {
      const hw = y < 34 ? 13.5 - (34 - y) * 0.25 : 12.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ix = cx + dx;
        const nx = dx / hw;
        const pore = (h2(ix, y) - 0.5) * 0.20 + (h2(ix >> 1, y >> 1) > 0.85 ? -0.18 : 0);
        lay[y * S + ix] = pick(corkR, 0.52 - nx * 0.28 - (y > 39 ? 0.22 : 0) + pore, ix, y, 0.08);
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) bottleBase[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) bottleBase[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);

    // Glass neck + lip collar
    for (let y = 40; y <= 60; y++) {
      const hw = y <= 45 ? 20.5 : 15.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ix = cx + dx, nx = dx / hw;
        let v = 0.62 - nx * 0.30 - (y === 46 ? 0.22 : 0);
        if (nx > -0.78 && nx < -0.45) v += 0.30;
        lay[y * S + ix] = pick(glassR, v, ix, y, 0.07);
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) bottleBase[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) bottleBase[i] = mix(n, INK, 0.78);
        }
      }
    }
    lay.fill(0);

    // Round potion vial sphere
    for (let dy = -46; dy <= 46; dy++) {
      for (let dx = -46; dx <= 46; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const ix = cx + dx, iy = bcy + dy;
        if (d > br - 6.2) {
          const v = 0.45 - (dx + dy) / 96 + (d > br - 3.0 ? 0.14 : -0.10);
          lay[iy * S + ix] = pick(glassR, v, ix, iy, 0.07);
        } else if (dy < -27) {
          lay[iy * S + ix] = pick(glassR, 0.68 - dx / 90, ix, iy, 0.06);
        } else {
          innerMask[iy * S + ix] = 1;
          lay[iy * S + ix] = cosmosR[1];
        }
        // Glossy curved specular arc along upper-left sphere
        if (d > 26 && d < 33 && dx < -10 && dy < 16 && dy > -22) hlMask[iy * S + ix] = 2;
        else if (d > 28 && d < 33 && dx < -14 && dy >= 18 && dy < 25) hlMask[iy * S + ix] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) bottleBase[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) bottleBase[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);
  })();

  const stars = [
    { r: 20, a0: 0.0, y0: 102, spd: 1, col: goldBri },
    { r: 25, a0: 1.5, y0: 87,  spd: 1, col: silvC },
    { r: 15, a0: 2.8, y0: 112, spd: -1, col: goldBri },
    { r: 27, a0: 4.1, y0: 97,  spd: 1, col: goldDim },
    { r: 13, a0: 5.2, y0: 82,  spd: 1, col: silvC },
    { r: 22, a0: 0.8, y0: 117, spd: -1, col: goldBri },
    { r: 10, a0: 3.4, y0: 92,  spd: 1, col: whiteC },
    { r: 29, a0: 2.1, y0: 107, spd: 1, col: silvC },
    { r: 18, a0: 4.9, y0: 95,  spd: -1, col: goldBri },
    { r: 24, a0: 5.8, y0: 105, spd: 1, col: silvC },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;

    work.set(bottleBase);
    // Swirling cosmic indigo nebula filling inside of bottle
    for (let y = 70; y <= 140; y++) {
      const dy = y - bcy, r = y * S;
      for (let x = 42; x <= 122; x++) {
        const i = r + x;
        if (!innerMask[i]) continue;
        const dx = x - cx;
        const swirl = Math.sin(dx * 0.10 + dy * 0.08 + ph) * Math.cos(dy * 0.11 - dx * 0.06);
        let v = 0.20 + Math.max(0, swirl) * 0.70;
        if (Math.abs(dy + 26) < 2.2) v = 0.82; // crisp glowing meniscus rim
        work[i] = pick(cosmosR, v, x, y, 0.08);
      }
    }

    // Orbiting gold & silver stardust specks inside bottle
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const a = s.a0 + ph * s.spd;
      const sx = Math.round(cx + Math.cos(a) * s.r);
      const sy = Math.round(s.y0 + Math.sin(a * 2 + i) * 7.8 - ((t / N) * 32 + i * 7) % 32 + 16);
      if (sy >= 74 && sy < 138 && innerMask[sy * S + sx]) {
        const tw = Math.sin(ph * 2 + i * 1.4) > 0.2;
        const col = tw ? whiteC : s.col;
        work[sy * S + sx] = col;
        if (tw) {
          if (innerMask[sy * S + sx + 1]) work[sy * S + sx + 1] = s.col;
          if (innerMask[sy * S + sx - 1]) work[sy * S + sx - 1] = s.col;
          if (innerMask[(sy - 1) * S + sx]) work[(sy - 1) * S + sx] = s.col;
          if (innerMask[(sy + 1) * S + sx]) work[(sy + 1) * S + sx] = s.col;
        }
      }
    }

    // Crisp glossy glass curve reflection drawn over cosmos
    for (let y = 74; y <= 128; y++) {
      const r = y * S;
      for (let x = 44; x <= 76; x++) {
        const hm = hlMask[r + x];
        if (hm === 2) work[r + x] = whiteC;
        else if (hm === 1) work[r + x] = mix(work[r + x], whiteC, 0.78);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stardust_vial_hi;
},
function(){
const dragon_resin_hi = (() => {
  // 竜血の樹脂 12fps・48コマ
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

  const INK = hex("#260a12");
  const resinR = ramp(["#3f0612", "#6e0d1d", "#a61724", "#d6302d", "#f55e49", "#ff9e78"], 14);
  const goldR = ramp(["#b87312", "#eab426", "#ffe26a", "#fffcd0"], 8);
  const glintC = hex("#ffffff");

  // Pre-bake translucent blood-red resin nugget + gloss dome mask
  const nuggetBuf = new Uint32Array(S * S);
  const domeMask = new Uint8Array(S * S);
  const specMask = new Uint8Array(S * S);
  (function bake() {
    const cx = 82, cy = 82;
    const loc = new Uint32Array(S * S);
    for (let dy = -66; dy <= 66; dy++) {
      for (let dx = -64; dx <= 64; dx++) {
        const ang = Math.atan2(dy, dx);
        const rx = 58.0 + 4.8 * Math.sin(ang * 3 + 0.6);
        const ry = 59.5 + 5.0 * Math.cos(ang * 2 - 0.5);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const ix = cx + dx, iy = cy + dy;
        // Rich glowing translucent heart + warm backlit bottom crescent rim!
        let v = 0.44 + (1 - d) * 0.40;
        if (d > 0.78 && (dx > 5 || dy > 5)) v -= 0.24;
        if (d > 0.68 && d < 0.86 && dy > 20 && dx > -10) v += 0.34;
        if (d < 0.38 && dy > 5) v += 0.14;
        loc[iy * S + ix] = pick(resinR, v, ix, iy, 0.08);
        if (d < 0.90 && dy < 26) domeMask[iy * S + ix] = 1;
        const hl = Math.hypot((dx + 22) / 11.2, (dy + 25) / 14.5);
        if (hl < 1.0 && dx + dy < -30) specMask[iy * S + ix] = 2;
        else if (hl < 1.3 && dx + dy < -26) specMask[iy * S + ix] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (loc[i]) nuggetBuf[i] = loc[i];
        else {
          const n = loc[i - 1] || loc[i + 1] || loc[i - S] || loc[i + S];
          if (n) nuggetBuf[i] = mix(n, INK, 0.84);
        }
      }
    }
  })();

  function drawBubble(dst, cx, cy, r, pulse) {
    const ir = Math.ceil(r) + 1;
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > r) continue;
      const f = d / r;
      let v = 0.72 - f * 0.45 - (dx + dy) / (r * 3.0) + Math.max(0, pulse) * 0.25;
      let c = pick(goldR, v, cx + dx, cy + dy, 0.06);
      if (dx < -r * 0.15 && dy < -r * 0.15 && f < 0.55) c = mix(c, glintC, 0.55 + Math.max(0, pulse) * 0.4);
      dst[(cy + dy) * S + (cx + dx)] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheenPos = (t / N) * 235 - 48;

    work.set(nuggetBuf);
    // Three glowing golden air bubbles suspended inside crimson resin
    drawBubble(work, 64, 95, 11.2, Math.sin(ph));
    drawBubble(work, 97, 72, 9.2,  Math.sin(ph + 2.1));
    drawBubble(work, 92, 112, 7.2, Math.sin(ph + 4.2));

    // Smooth glossy white sliding dome reflection + permanent upper-left highlight
    for (let y = 20; y <= 110; y++) {
      const r = y * S;
      const yTerm = y * 0.7 - sheenPos;
      for (let x = 20; x <= 144; x++) {
        const i = r + x;
        if (!nuggetBuf[i]) continue;
        if (domeMask[i]) {
          const dS = Math.abs(x + yTerm);
          if (dS < 4.5) work[i] = mix(work[i], glintC, 0.85);
          else if (dS < 9.5) work[i] = mix(work[i], glintC, 0.38 * (1 - (dS - 4.5) / 5.0));
        }
        const sm = specMask[i];
        if (sm === 2) work[i] = mix(work[i], glintC, 0.90);
        else if (sm === 1) work[i] = mix(work[i], glintC, 0.42);
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragon_resin_hi;
},
function(){
const ebony_timber_hi = (() => {
  // 黒檀の角材 12fps・48コマ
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

  const INK = hex("#0f0b12");
  const woodR = ramp(["#181216", "#261c1d", "#3c2b26", "#583c2b", "#785339", "#9b6d49"], 12);
  const edgeSheen = hex("#9d98aa"), sheenPeak = hex("#dedae8");

  function inTri(pxX, pxY, a, b, c) {
    const d1 = (pxX - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (pxY - b[1]);
    const d2 = (pxX - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (pxY - c[1]);
    const d3 = (pxX - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (pxY - a[1]);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  // Pre-bake diagonal square ebony timber beam in local buffer + top-face sheen mask!
  const LW = 152, LC = 76;
  const beamBuf = new Uint32Array(LW * LW);
  const topMask = new Uint8Array(LW * LW);
  (function bake() {
    const loc = new Uint32Array(LW * LW);
    const fBL = [20, 108], fBR = [53, 126], fTR = [53, 86], fTL = [20, 68];
    const bTL = [101, 25], bTR = [134, 43], bBR = [134, 83];
    for (let y = 16; y <= 136; y++) {
      for (let x = 14; x <= 140; x++) {
        if (inTri(x, y, fTL, bTL, bTR) || inTri(x, y, fTL, bTR, fTR)) {
          // Top polished ebony face with dense fine espresso wood grain
          const u = (x - fTL[0]) * 0.72 + (y - fTL[1]) * -0.45;
          const v = (x - fTL[0]) * 0.45 + (y - fTL[1]) * 0.72;
          const grain = Math.sin(v * 0.55 + Math.sin(u * 0.08) * 1.4);
          let val = 0.34 + grain * 0.24;
          loc[y * LW + x] = pick(woodR, val, x, y, 0.07);
          topMask[y * LW + x] = 1;
        } else if (inTri(x, y, fTR, bTR, bBR) || inTri(x, y, fTR, bBR, fBR)) {
          // Shaded right side face
          const v = y + x * 0.5;
          const grain = Math.sin(v * 0.65) * 0.14;
          loc[y * LW + x] = pick(woodR, 0.16 + grain, x, y, 0.07);
        } else if (inTri(x, y, fTL, fTR, fBR) || inTri(x, y, fTL, fBR, fBL)) {
          // Crisp cut end-grain cross-section showing tight concentric warm growth rings!
          const ecx = (fBL[0] + fTR[0]) * 0.5, ecy = (fBL[1] + fTR[1]) * 0.5;
          const d = Math.hypot(x - ecx, (y - ecy) * 0.9);
          const ring = ((d / 5.4) % 1 + 1) % 1;
          loc[y * LW + x] = pick(woodR, d < 4.5 ? 0.58 : (ring < 0.48 ? 0.84 : 0.24), x, y, 0.07);
        }
      }
    }
    function line(a, b, col) {
      for (let k = 0; k <= 64; k++) {
        const f = k / 64;
        const ix = Math.round(a[0] + (b[0] - a[0]) * f);
        const iy = Math.round(a[1] + (b[1] - a[1]) * f);
        if (ix >= 0 && iy >= 0 && ix < LW && iy < LW) loc[iy * LW + ix] = col;
      }
    }
    line(fTL, fTR, edgeSheen);
    line(fTR, bTR, edgeSheen);
    line(fTR, fBR, INK);
    for (let y = 1; y < LW - 1; y++) {
      const r = y * LW;
      for (let x = 1; x < LW - 1; x++) {
        const k = r + x;
        if (loc[k]) beamBuf[k] = loc[k];
        else {
          const n = loc[k - 1] || loc[k + 1] || loc[k - LW] || loc[k + LW];
          if (n) beamBuf[k] = mix(n, INK, 0.86);
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.045;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const sheenPos = (t / N) * 230 - 30;

    work.fill(0);
    const cx = 82, cy = 82;
    for (let dy = -LC; dy < LC; dy++) {
      const ty = cy + dy;
      if (ty < 2 || ty >= S - 2) continue;
      const dr = ty * S;
      for (let dx = -LC; dx < LC; dx++) {
        const sx = Math.round(LC + dx * ca + dy * sa);
        const sy = Math.round(LC - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= LW || sy >= LW) continue;
        const si = sy * LW + sx;
        let c = beamBuf[si];
        if (!c) continue;
        if (topMask[si]) {
          const dS = Math.abs((cx + dx + ty * 0.5) - sheenPos);
          if (dS < 5.2) c = mix(c, sheenPeak, 0.72);
          else if (dS < 12.2) c = mix(c, edgeSheen, 0.42 * (1 - (dS - 5.2) / 7.0));
        }
        const tx = cx + dx;
        if (tx >= 2 && tx < S - 2) work[dr + tx] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ebony_timber_hi;
},
function(){
const bamboo_bundle_hi = (() => {
  // 青竹の束 12fps・48コマ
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

  const INK_G = hex("#132818");
  const INK_R = hex("#2f1f10");
  const bamR = ramp(["#143d22", "#226630", "#389440", "#62c052", "#9ee072", "#d4f5a6"], 13);
  const rimBuff = hex("#cfc084"), rimDark = hex("#1e4826");
  const ropeR = ramp(["#472d16", "#704924", "#9c6b36", "#c69454", "#e4ba78"], 10);
  const sheenC = hex("#f8ffe6");

  // Pre-bake 3 bundled bamboo culms + culm mask for super-fast sequential sheen!
  const culmBuf = new Uint32Array(S * S);
  const culmId = new Uint8Array(S * S); // 1=left, 2=center, 3=right
  const culmLit = new Uint8Array(S * S);
  function bakeCulm(cx, topY, botY, r, id) {
    lay.fill(0);
    const lId = new Uint8Array(S * S);
    const lLit = new Uint8Array(S * S);
    for (let y = topY; y <= botY; y++) {
      const n1 = topY + 32, n2 = topY + 72;
      const isNode = Math.abs(y - n1) <= 1 || Math.abs(y - n2) <= 1;
      const isNodeSh = y === n1 + 2 || y === n2 + 2;
      const hw = isNode ? r + 2.0 : r;
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / hw;
        const ix = Math.round(cx + dx);
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        let v = 0.34 + cyl * 0.36 - nx * 0.30;
        if (nx > -0.78 && nx < -0.45) v += 0.22;
        if (isNode) v += 0.20;
        if (isNodeSh) v -= 0.28;
        // Subtle vertical waxy culm fiber striation
        if (dx % 4 === 0) v -= 0.04;
        lay[y * S + ix] = pick(bamR, v, ix, y, 0.07);
        lId[y * S + ix] = id;
        if (nx < 0.25) lLit[y * S + ix] = 1;
      }
    }
    // Hollow pale buff cut-top ellipse!
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx / r, dy / 5.5);
        if (d > 1.0) continue;
        const ix = Math.round(cx + dx), iy = topY + dy;
        lay[iy * S + ix] = d < 0.52 ? rimDark : rimBuff;
        lId[iy * S + ix] = 0;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (lay[i]) { culmBuf[i] = lay[i]; culmId[i] = lId[i]; culmLit[i] = lLit[i]; }
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) { culmBuf[i] = mix(n, INK_G, 0.80); culmId[i] = 0; }
        }
      }
    }
    lay.fill(0);
  }
  bakeCulm(50, 31, 138, 12.6, 1);
  bakeCulm(114, 31, 138, 12.6, 3);
  bakeCulm(82, 23, 142, 14.0, 2);

  function drawRope(dst, tighten) {
    lay.fill(0);
    const rw = 51 - tighten * 2;
    for (let y = 74; y <= 94; y++) {
      const bandTop = y <= 84;
      for (let dx = -rw; dx <= rw; dx++) {
        const nx = dx / rw;
        if (Math.abs(nx) > 0.96 && (y === 74 || y === 94)) continue;
        const coil = ((dx + y * (bandTop ? 1 : -1)) & 7) / 7;
        let v = 0.25 + Math.sin(coil * Math.PI) * 0.55 - nx * 0.28;
        if (Math.abs(y - 84) < 1.5 && Math.abs(dx) > 12) v -= 0.28;
        lay[y * S + 82 + dx] = pick(ropeR, v, 82 + dx, y, 0.08);
      }
    }
    // Chunky foreground tied knot
    for (let dy = -8; dy <= 8; dy++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx / 9.2, dy / 7.8);
      if (d > 1.0) continue;
      lay[(85 + dy) * S + 82 + dx] = pick(ropeR, 0.62 - (dx + dy) / 22, 82 + dx, 85 + dy, 0.08);
    }
    // Short stubby frayed rope tails
    for (let k = 0; k <= 14; k++) {
      const v = 0.58 - k * 0.015;
      for (let w = -1; w <= 1; w++) {
        lay[(92 + Math.round(k * 0.7) + w) * S + (72 - k)] = pick(ropeR, v - w * 0.14, k, w, 0.06);
        lay[(92 + Math.round(k * 0.8) + w) * S + (92 + k)] = pick(ropeR, v - 0.14 - w * 0.14, k, w, 0.06);
      }
    }
    for (let y = 70; y <= 112; y++) {
      const r = y * S;
      for (let x = 24; x <= 140; x++) {
        const i = r + x;
        if (lay[i]) dst[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) dst[i] = mix(n, INK_R, 0.82);
        }
      }
    }
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tighten = Math.sin(ph) > 0.25 ? 1 : 0;
    const phase = (t / N) * 3;
    const activeId = Math.floor(phase) + 1;
    const localF = phase - Math.floor(phase);
    const sheenY = activeId === 2 ? 24 + localF * 116 : 32 + localF * 106;

    work.set(culmBuf);
    for (let y = Math.max(20, Math.round(sheenY - 9)); y <= Math.min(142, Math.round(sheenY + 9)); y++) {
      const f = 1 - Math.abs(y - sheenY) / 9;
      const r = y * S;
      for (let x = 34; x <= 130; x++) {
        const i = r + x;
        if (culmId[i] === activeId && culmLit[i]) work[i] = mix(work[i], sheenC, f * 0.72);
      }
    }
    drawRope(work, tighten);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_bundle_hi;
},
function(){
const gold_brocade_hi = (() => {
  // 金襴の織物 12fps・48コマ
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

  const INK = hex("#260c16");
  const silkR = ramp(["#420a14", "#6e1222", "#9e1d2c", "#c8323d", "#e4585c"], 12);
  const goldR = ramp(["#96600e", "#c98e1e", "#f0be38", "#ffe476", "#fffcd2"], 10);
  const woodCore = hex("#c09e6c"), woodDark = hex("#7a5a36");
  const glintC = hex("#ffffea");

  function isGoldDiamond(u, v) {
    const mu = (((Math.round(u) % 24) + 24) % 24);
    const mv = (((Math.round(v) % 24) + 24) % 24);
    const md = Math.abs(mu - 12) + Math.abs(mv - 12);
    return md === 12 || md === 11 || md <= 3;
  }

  // Pre-bake diagonal rolled crimson silk brocade bolt + gold mask
  const rollBuf = new Uint32Array(S * S);
  const rollGold = new Uint8Array(S * S);
  (function bakeRoll() {
    for (let s = 0; s <= 194; s++) {
      const f = s * 0.5;
      const cx = 44 + f * 0.72, cy = 80 - f * 0.44;
      for (let a = -22; a <= 22; a++) {
        const rx = Math.round(cx + a * 0.52), ry = Math.round(cy + a * 0.86);
        const nx = a / 22;
        const v = 0.52 - nx * 0.34 + ((rx + ry) & 1 ? 0.04 : -0.04);
        const g = isGoldDiamond(f, a + 24);
        const c = g ? pick(goldR, 0.58 - nx * 0.28, rx, ry, 0.06) : pick(silkR, v, rx, ry, 0.07);
        for (let ox = 0; ox <= 1; ox++) {
          lay[ry * S + rx + ox] = c;
          if (g) rollGold[ry * S + rx + ox] = 1;
        }
      }
    }
    for (let dy = -22; dy <= 22; dy++) for (let dx = -17; dx <= 17; dx++) {
      const d = Math.hypot(dx / 15.6, dy / 21.2);
      if (d > 1.0) continue;
      const ix = 42 + dx, iy = 80 + dy;
      const c = d < 0.35 ? woodDark : (d < 0.52 ? woodCore : ((Math.round(d * 8) % 2 === 0) ? silkR[2] : silkR[5]));
      lay[iy * S + ix] = c;
      rollGold[iy * S + ix] = 0;
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) rollBuf[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) rollBuf[i] = mix(n, INK, 0.82);
        }
      }
    }
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const flutter = Math.sin(ph) * 5.2;
    const flashX = 22 + (t / N) * 126;

    work.fill(0);
    // Sweeping unrolled crimson silk cloth spilling forward-right with rippling edge!
    lay.fill(0);
    for (let v = 0; v <= 62; v++) {
      const f = v / 62;
      const waveY = Math.sin(f * Math.PI * 1.5 + ph) * (f * 5.4) + flutter * f * 0.4;
      const yRow = Math.round(80 + v * 0.85 + waveY);
      const xL = Math.round(39 + v * 0.45), xR = Math.round(111 + v * 0.48);
      for (let x = xL; x <= xR; x++) {
        const u = x - xL;
        const g = isGoldDiamond(u, v);
        const shade = 0.54 - (v > 52 ? 0.24 : 0) - (u > 60 ? 0.16 : 0) + (u < 16 && v < 28 ? 0.16 : 0);
        let c;
        if (g) {
          const dF = Math.abs(x - flashX);
          c = dF < 8.5 ? glintC : (dF < 18.0 ? mix(goldR[7], glintC, 0.48) : pick(goldR, shade, x, yRow, 0.06));
        } else {
          c = pick(silkR, shade + ((x + yRow) & 1 ? 0.04 : -0.04), x, yRow, 0.07);
        }
        lay[yRow * S + x] = c;
        lay[(yRow + 1) * S + x] = c;
      }
    }
    for (let y = 74; y <= 148; y++) {
      const r = y * S;
      for (let x = 32; x <= 148; x++) {
        const i = r + x;
        if (lay[i]) work[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) work[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);

    // Rolled bolt drawn cleanly in front with sweeping gold glimmer
    for (let y = 14; y <= 108; y++) {
      const r = y * S;
      for (let x = 22; x <= 144; x++) {
        const i = r + x;
        const c = rollBuf[i];
        if (!c) continue;
        if (rollGold[i]) {
          const dF = Math.abs(x - flashX);
          work[i] = dF < 8.5 ? glintC : (dF < 18.0 ? mix(c, glintC, 0.48) : c);
        } else work[i] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gold_brocade_hi;
},
function(){
const denim_bolt_hi = (() => {
  // デニム生地 12fps・48コマ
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

  const INK = hex("#101428");
  const denimR = ramp(["#111e46", "#1b336b", "#294b92", "#4370be", "#6d96dc", "#a3c0ee"], 12);
  const backR = ramp(["#aab2ca", "#cfd6e8", "#eceff6", "#ffffff"], 8);
  const stitchC = hex("#d89c44");
  const sheenC = hex("#c8dcfa");

  // Pre-bake thick rolled cylindrical denim bolt + left spiral cross-section cap!
  const rollBuf = new Uint32Array(S * S);
  const rollMask = new Uint8Array(S * S);
  (function bakeRoll() {
    for (let x = 33; x <= 128; x++) {
      const f = (x - 33) / 95;
      const cy = 53 - f * 6.0;
      for (let dy = -24; dy <= 24; dy++) {
        const ny = dy / 24;
        const iy = Math.round(cy + dy);
        // Diagonal heavy cotton denim twill weave
        const twill = ((x + dy) % 3) === 0 ? 0.14 : -0.05;
        const cyl = Math.sqrt(Math.max(0, 1 - ny * ny));
        lay[iy * S + x] = pick(denimR, 0.30 + cyl * 0.30 - ny * 0.28 + twill, x, iy, 0.07);
        rollMask[iy * S + x] = 1;
      }
    }
    // Spiral rolled white-and-indigo layered cross-section end cap on left!
    for (let dy = -24; dy <= 24; dy++) for (let dx = -17; dx <= 17; dx++) {
      const d = Math.hypot(dx / 16.4, dy / 23.6);
      if (d > 1.0) continue;
      const ang = Math.atan2(dy, dx);
      const sp = (((d * 3.8 + ang / TAU) % 1) + 1) % 1;
      const ix = 36 + dx, iy = 53 + dy;
      lay[iy * S + ix] = d < 0.22 ? denimR[2] : (sp < 0.42 ? pick(backR, 0.72 - dy / 48, ix, iy, 0.06) : pick(denimR, 0.40 - dy / 48, ix, iy, 0.06));
      rollMask[iy * S + ix] = 0;
    }
    // Tiny white selvedge curl edge right side
    for (let dy = 0; dy <= 5; dy++) {
      lay[(42 + dy) * S + 129] = dy < 3 ? backR[7] : backR[4];
      lay[(42 + dy) * S + 130] = backR[5];
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) rollBuf[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) rollBuf[i] = mix(n, INK, 0.82);
        }
      }
    }
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 5.2;
    const sheenPos = (t / N) * 235 - 40;

    work.fill(0);
    // Draped indigo twill denim tail cascading downward with flipped creamy-white backing corner!
    lay.fill(0);
    for (let v = 0; v <= 72; v++) {
      const f = v / 72;
      const sx = sway * f * f;
      const xL = Math.round(41 + sx + v * 0.28);
      const xR = Math.round(108 + sx + v * 0.34);
      const y = 62 + v;
      for (let x = xL; x <= xR; x++) {
        const u = x - xL;
        const isBacking = u > 52 && v > 28 && v < 70;
        let c;
        if (isBacking) {
          c = pick(backR, 0.80 - (v > 56 ? 0.30 : 0), x, y, 0.06);
        } else {
          const twill = ((x + y) % 3) === 0 ? 0.14 : -0.05;
          let dv = 0.48 + twill - (v > 60 || u > 46 ? 0.20 : 0) + (u < 12 ? 0.12 : 0);
          const dS = Math.abs((x + y * 0.5) - sheenPos);
          if (dS < 11.0) dv += 0.22 * (1 - dS / 11.0);
          c = pick(denimR, dv, x, y, 0.07);
          if (v === 69 && (x % 6 < 3)) c = stitchC;
        }
        lay[y * S + x] = c;
      }
    }
    for (let y = 58; y <= 140; y++) {
      const r = y * S;
      for (let x = 32; x <= 146; x++) {
        const i = r + x;
        if (lay[i]) work[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) work[i] = mix(n, INK, 0.82);
        }
      }
    }
    lay.fill(0);

    // Cylindrical bolt on top with soft moving twill sheen
    for (let y = 18; y <= 84; y++) {
      const r = y * S;
      for (let x = 14; x <= 138; x++) {
        const i = r + x;
        let c = rollBuf[i];
        if (!c) continue;
        if (rollMask[i]) {
          const dS = Math.abs((x + (y - 52) * 0.6) - sheenPos);
          if (dS < 10.5 && y < 60) c = mix(c, sheenC, 0.36 * (1 - dS / 10.5));
        }
        work[i] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return denim_bolt_hi;
},
function(){
const linen_skein_hi = (() => {
  // 麻糸の綛 12fps・48コマ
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

  const INK = hex("#2e2018");
  const flaxR = ramp(["#644d35", "#8f7452", "#b99d73", "#d9c298", "#efe0be", "#fbf4df"], 13);
  const tieR = ramp(["#47311e", "#6e4d2e", "#9a7147", "#be9260"], 8);
  const sheenC = hex("#fffdf2");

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

  function drawTwistTube(dst, sign, bounce, sheenY) {
    lay.fill(0);
    for (let y = 29; y <= 134; y++) {
      const f = (y - 29) / 105;
      const yB = Math.round(y + bounce * Math.sin(f * Math.PI));
      const loopAmp = 21.8 * Math.sin(f * TAU) * sign;
      const r = (f < 0.14 || f > 0.86) ? 15.8 : 12.6 - Math.abs(f - 0.5) * 1.2;
      const cx = 82 + loopAmp;
      const ir = Math.ceil(r);
      const dS = Math.abs(yB - sheenY);
      for (let dx = -ir; dx <= ir; dx++) {
        const nx = dx / r;
        const ix = Math.round(cx + dx);
        // Fine individual spun flax yarn thread lines spiraling along the strand!
        const th = Math.sin((dx + f * 44 * sign) * 0.95);
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        let v = 0.42 + cyl * 0.28 - nx * 0.26 + th * 0.16;
        let c = pick(flaxR, v, ix, yB, 0.08);
        if (dS < 10.0 && nx < 0.35) c = mix(c, sheenC, 0.52 * (1 - dS / 10.0));
        lay[yB * S + ix] = c;
      }
    }
    stampOutline(dst, lay, INK, 0.78, 42, 22, 122, 144);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.sin(ph) * 3.4;
    const sheenY = 24 + (t / N) * 116;

    work.fill(0);
    // Plush folded rounded top & bottom loop caps of figure-8 skein
    lay.fill(0);
    for (const [cy, isTop] of [[36, true], [126, false]]) {
      const yOff = Math.round(bounce * (isTop ? -0.4 : 0.4));
      for (let dy = -15; dy <= 15; dy++) for (let dx = -29; dx <= 29; dx++) {
        const d = Math.hypot(dx / 27.2, dy / 14.2);
        if (d > 1.0) continue;
        const ix = 82 + dx, iy = cy + dy + yOff;
        const th = Math.sin((dx + dy) * 0.85) * 0.14;
        const v = (isTop ? 0.58 : 0.46) - dy / 30 - dx / 68 + th;
        lay[iy * S + ix] = pick(flaxR, v, ix, iy, 0.08);
      }
    }
    stampOutline(work, lay, INK, 0.78, 46, 18, 118, 148);
    lay.fill(0);

    // Two intertwined figure-8 twisted linen fiber bundles
    drawTwistTube(work, -1, bounce, sheenY);
    drawTwistTube(work, 1, -bounce * 0.6, sheenY + 14);

    // Cinched darker twine middle tie band
    lay.fill(0);
    for (let y = 76; y <= 88; y++) {
      for (let dx = -24; dx <= 24; dx++) {
        if (Math.abs(dx) >= 23 && (y === 76 || y === 88)) continue;
        const nx = dx / 24;
        const coil = Math.sin((dx + y) * 0.8) * 0.12;
        lay[y * S + 82 + dx] = pick(tieR, 0.52 - nx * 0.30 - (y > 85 ? 0.22 : 0) + coil, 82 + dx, y, 0.07);
      }
    }
    stampOutline(work, lay, INK, 0.82, 52, 72, 112, 92);
    lay.fill(0);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return linen_skein_hi;
},
function(){
const patchwork_felt_hi = (() => {
  // フェルト布の重ね 12fps・48コマ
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

  const INK_T = hex("#102c2e");
  const INK_M = hex("#452b0a");
  const INK_R = hex("#3d0c16");
  const tealR = ramp(["#0d3f40", "#166263", "#24908d", "#4dbab0", "#82dad0"], 11);
  const mustR = ramp(["#6e480c", "#a87416", "#dfa626", "#f4cc56", "#fde68f"], 11);
  const redR = ramp(["#5a0c18", "#8f1826", "#cb2d37", "#ec5b5a", "#f8938b"], 11);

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

  function drawFelt(dst, cx, cy, hw, hh, ang, pal, ink, curl) {
    lay.fill(0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let minX = S, minY = S, maxX = 0, maxY = 0;
    // Draw thick fuzzy lower edge slab first, then soft wool top surface!
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 7;
      for (let dy = -64; dy <= 64; dy++) {
        for (let dx = -64; dx <= 64; dx++) {
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          const qx = Math.max(0, Math.abs(u) - (hw - 5));
          const qy = Math.max(0, Math.abs(v) - (hh - 5));
          if (qx * qx + qy * qy > 28) continue;
          let lift = 0;
          if (curl > 0 && u > hw - 32 && v > hh - 32) {
            const dc = Math.max(0, (u + v) - (hw + hh - 32));
            lift = Math.round(dc * curl * 0.45);
          }
          const ix = Math.round(cx + dx), iy = Math.round(cy + dy + oy - lift);
          if (ix < 3 || iy < 3 || ix >= S - 3 || iy >= S - 3) continue;
          if (ix < minX) minX = ix; if (ix > maxX) maxX = ix;
          if (iy < minY) minY = iy; if (iy > maxY) maxY = iy;
          // Soft mottled woolen felt fiber texture
          const wool = (h2(ix, iy) - 0.5) * 0.24 + (h2(ix >> 1, iy >> 1) - 0.5) * 0.12;
          let val;
          if (pass === 1) val = 0.22 + wool * 0.5;
          else {
            val = 0.56 - (u + v) / 145 + wool;
            if (u < -hw + 6 || v < -hh + 6) val += 0.18;
            if (lift >= 4 && (u + v) > (hw + hh - 17)) val = 0.12;
          }
          lay[iy * S + ix] = pick(pal, val, ix, iy, 0.08);
        }
      }
    }
    stampOutline(dst, lay, ink, 0.78, minX - 2, minY - 2, maxX + 3, maxY + 3);
    lay.fill(0);
  }

  // Pre-bake bottom teal & middle mustard felt sheets!
  const backBuf = new Uint32Array(S * S);
  drawFelt(backBuf, 95, 97, 42, 34.5, 0.22, tealR, INK_T, 0);
  drawFelt(backBuf, 80, 82, 42, 34.5, -0.06, mustR, INK_M, 0);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const curl = 0.5 - 0.5 * Math.cos(ph);

    work.set(backBuf);
    drawFelt(work, 67, 67, 42, 34.5, -0.26, redR, INK_R, curl);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patchwork_felt_hi;
}
]);
