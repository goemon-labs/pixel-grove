window.pixelBatch("3871-hi",[
function(){
const veiled_lady_fungus_hi = (() => {
  // キヌガサタケ 12fps・48コマ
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

  const INK_W = hex("#424a62");
  const INK_C = hex("#222014");
  const laceR = ramp(["#8f9ab4", "#b8c0d4", "#dbe0ed", "#f2f4fa", "#ffffff"], 10);
  const capR = ramp(["#252412", "#3c391c", "#5b5526", "#7e7538", "#a49850"], 10);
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

  // Pre-bake white stalk + rounded volva base + dark olive-brown pitted cap
  const stalkBuf = new Uint32Array(S * S);
  const capBuf = new Uint32Array(S * S);
  (function bakeStatic() {
    for (let y = 58; y <= 145; y++) {
      const hw = y > 130 ? 11.5 - (y - 130) * 1.1 : 9.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        const pore = (h2(dx + 90, y) - 0.5) * 0.08;
        lay[y * S + 82 + dx] = pick(laceR, 0.34 + cyl * 0.34 - nx * 0.36 + pore, 82 + dx, y, 0.07);
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      const hw = 15.0 - Math.abs(dy) * 2.1;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        lay[(138 + dy) * S + 82 + dx] = pick(laceR, 0.44 - nx * 0.32 - dy * 0.05, 82 + dx, 138 + dy, 0.07);
      }
    }
    stampOutline(stalkBuf, lay, INK_W, 0.82, 62, 54, 102, 149);
    lay.fill(0);

    // Pitted conical olive-brown cap with white apex collar
    for (let y = 24; y <= 63; y++) {
      const f = (y - 24) / 39;
      const hw = f < 0.16 ? 7.8 + f * 34 : 13.2 + Math.sin((f - 0.16) * Math.PI * 0.6) * 11.6;
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / Math.max(1, hw);
        const pit = Math.sin(dx * 0.55 + Math.cos(y * 0.45) * 1.4) * Math.cos(y * 0.48);
        let v = 0.50 - nx * 0.28 - (f > 0.85 ? 0.24 : 0) + (pit > 0.32 ? 0.22 : -0.14);
        lay[y * S + 82 + dx] = pick(capR, v, 82 + dx, y, 0.08);
      }
    }
    for (let dy = 0; dy <= 3; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.abs(dx) <= 5 - dy) lay[(24 + dy) * S + 82 + dx] = Math.abs(dx) < 2 && dy < 2 ? capR[0] : (dx < 0 ? glintC : laceR[6]);
      }
    }
    stampOutline(capBuf, lay, INK_C, 0.82, 52, 18, 112, 68);
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 5.2;
    const sheenY = 62 + (t / N) * 72;

    work.set(stalkBuf);

    // Airy wide-open hexagonal/diamond lacy bridal skirt veil
    lay.fill(0);
    for (let y = 60; y <= 123; y++) {
      const f = (y - 60) / 63;
      const hw = 15.6 + Math.pow(f, 0.78) * 39.8;
      const sx = 82 + sway * f * f;
      const ihw = Math.ceil(hw);
      const sheen = Math.abs(y - sheenY) < 10.5;
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / hw;
        const scY = y + Math.round(Math.cos(nx * Math.PI * 5) * (f > 0.85 ? 3.5 : 0));
        if (scY >= 125 || scY < 58) continue;
        // Crisp 13px diamond lace cells with 2px delicate white strands!
        const u = (((dx + scY) % 13) + 13) % 13;
        const v = (((dx - scY) % 13) + 13) % 13;
        const isStrand = u <= 1 || v <= 1 || f > 0.94 || Math.abs(dx) >= hw - 2.6;
        const ix = Math.round(sx + dx);
        if (isStrand) {
          let val = 0.62 - nx * 0.28 + (sheen ? 0.30 : 0);
          if (u === 1 || v === 1) val -= 0.14;
          lay[scY * S + ix] = pick(laceR, val, ix, scY, 0.06);
        }
      }
    }
    stampOutline(work, lay, INK_W, 0.62, 18, 56, 146, 130);
    lay.fill(0);

    for (let i = 0; i < S * S; i++) if (capBuf[i]) work[i] = capBuf[i];

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veiled_lady_fungus_hi;
},
function(){
const morel_mushroom_hi = (() => {
  // アミガサタケ 12fps・48コマ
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

  const INK_S = hex("#584c44");
  const INK_C = hex("#22120a");
  const stalkR = ramp(["#a8988a", "#c6b8aa", "#e2d8cc", "#f4eee4", "#fffbf4"], 10);
  const capR = ramp(["#2c160c", "#4b2816", "#6f4022", "#9d6636", "#c99252", "#e8be80", "#fae0ae"], 14);
  const glintC = hex("#fff1cc");

  // Deterministic Voronoi honeycomb pits inside conical cap
  const cells = [];
  for (let row = 0; row < 7; row++) {
    const u = 0.12 + row * 0.128;
    const cols = row === 0 ? 1 : row === 1 ? 2 : row === 2 ? 3 : 4;
    for (let col = 0; col < cols; col++) {
      const v = cols === 1 ? 0 : ((col / (cols - 1)) * 2 - 1) * 0.72;
      const jit = (h2(row * 13 + col, col * 7 + row) - 0.5) * 0.08;
      cells.push([u + jit, v + jit]);
    }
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

  // Pre-bake cap honeycomb color & ridge map into local buffer for lightning-fast sway+sheen!
  const capW = 80, capH = 84;
  const capBase = new Uint32Array(capW * capH);
  const capRidge = new Uint8Array(capW * capH);
  (function bakeCap() {
    const loc = new Uint32Array(capW * capH);
    const lRdg = new Uint8Array(capW * capH);
    for (let y = 0; y < 78; y++) {
      const f = y / 77;
      const hw = f < 0.68 ? 6.0 + Math.pow(f / 0.68, 0.72) * 27.5 : 33.5 - Math.pow((f - 0.68) / 0.32, 1.3) * 8.5;
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / Math.max(1, hw);
        let d1 = 99, d2 = 99;
        for (let i = 0; i < cells.length; i++) {
          const cu = cells[i][0], cv = cells[i][1];
          const dist = Math.hypot((f - cu) * 3.2, (nx - cv) * 1.45);
          if (dist < d1) { d2 = d1; d1 = dist; } else if (dist < d2) d2 = dist;
        }
        const edge = d2 - d1;
        const ix = 40 + dx, iy = 3 + y;
        let v;
        if (edge < 0.22) {
          v = 0.68 - nx * 0.28 + (h2(ix, iy) - 0.5) * 0.08;
          if (nx < 0.38) lRdg[iy * capW + ix] = 1;
        } else if (edge < 0.36) {
          v = 0.34 - nx * 0.16;
        } else {
          v = 0.08 + (edge - 0.36) * 0.04;
        }
        if (f > 0.92) v = 0.28 - nx * 0.12;
        loc[iy * capW + ix] = pick(capR, v, ix, iy, 0.08);
      }
    }
    for (let y = 1; y < capH - 1; y++) {
      const r = y * capW;
      for (let x = 1; x < capW - 1; x++) {
        const k = r + x;
        if (loc[k]) { capBase[k] = loc[k]; capRidge[k] = lRdg[k]; }
        else {
          const n = loc[k - 1] || loc[k + 1] || loc[k - capW] || loc[k + capW];
          if (n) capBase[k] = mix(n, INK_C, 0.80);
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bend = Math.sin(ph) * 5.2;
    const sheenY = 98 - (t / N) * 92;

    work.fill(0);
    // Thick sturdy creamy-white stalk (no soil!)
    lay.fill(0);
    for (let y = 88; y <= 142; y++) {
      const f = (142 - y) / 54;
      const hw = f < 0.25 ? 20.0 - f * 11.0 : 17.2 - f * 1.2;
      const sx = 82 + bend * f * 0.4;
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        if (y === 142 && Math.abs(dx) > hw * 0.75) continue;
        const nx = dx / hw;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.9));
        let v = 0.40 + cyl * 0.36 - nx * 0.28 + (h2(dx + 80, y) - 0.5) * 0.09;
        if (y < 97) v -= (97 - y) * 0.036; // cast shadow under cap skirt
        if (y > 137) v -= (y - 137) * 0.05;
        lay[y * S + Math.round(sx + dx)] = pick(stalkR, v, dx, y, 0.07);
      }
    }
    stampOutline(work, lay, INK_S, 0.72, 54, 84, 110, 148);
    lay.fill(0);

    // Sheared honeycomb cap with ascending warm ridge highlight
    for (let y = 0; y < capH; y++) {
      const f = clamp(y / 80, 0, 1);
      const sx = Math.round(42 + bend * (0.4 + (1 - f) * 0.85));
      const ty = 17 + y;
      const dS = Math.abs(ty - sheenY);
      const sr = y * capW, dr = ty * S;
      for (let x = 0; x < capW; x++) {
        let c = capBase[sr + x];
        if (!c) continue;
        if (capRidge[sr + x] && dS < 10.5) c = mix(c, glintC, 0.65 * (1 - dS / 10.5));
        work[dr + sx + x] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return morel_mushroom_hi;
},
function(){
const blue_entoloma_hi = (() => {
  // ソライロタケ 12fps・48コマ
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

  const INK = hex("#10244a");
  const blueR = ramp(["#113f88", "#1c68c4", "#2e98ea", "#62c6fc", "#a6e6ff", "#def7ff"], 14);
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

  function drawSkyShroom(dst, cx, capY, capH, capW, stemH, lean, sheenPos) {
    // Slender translucent sky-blue stem
    lay.fill(0);
    const botY = capY + capH + stemH;
    for (let y = capY + capH - 5; y <= botY; y++) {
      const f = (botY - y) / (stemH + 5);
      const sx = cx + lean * f;
      const hw = f < 0.14 ? 6.8 : 5.2;
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        if (Math.abs(dx) > hw) continue;
        const nx = dx / hw;
        const ix = Math.round(sx + dx);
        let v = 0.44 - nx * 0.30 + (f > 0.25 && f < 0.78 && Math.abs(nx + 0.3) < 0.22 ? 0.24 : 0);
        if (f > 0.85) v -= (f - 0.85) * 1.4;
        lay[y * S + ix] = pick(blueR, v, ix, y, 0.07);
      }
    }
    stampOutline(dst, lay, INK, 0.76, cx - 22, capY + capH - 8, cx + 22, botY + 3);
    lay.fill(0);

    // Conical cap with tiny nipple peak & glossy flowing white sheen
    const tx = cx + lean;
    for (let dy = 0; dy <= 7; dy++) {
      const hw = capW * (1 - dy * 0.18);
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const ix = Math.round(tx + dx), iy = capY + capH + dy - 2;
        lay[iy * S + ix] = pick(blueR, 0.24 - dy * 0.03 + (dx < 0 ? 0.08 : -0.05), ix, iy, 0.06);
      }
    }
    for (let dy = 0; dy <= capH; dy++) {
      const f = dy / capH;
      const hw = f < 0.15 ? 3.5 + f * 30 : 8.0 + Math.pow((f - 0.15) / 0.85, 0.78) * (capW - 8.0);
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const nx = dx / Math.max(1, hw);
        const ix = Math.round(tx + dx), iy = capY + dy;
        let v = 0.44 - nx * 0.34 - (f > 0.86 ? 0.22 : 0) + (nx < -0.35 && f > 0.20 && f < 0.78 ? 0.18 : 0);
        let c = pick(blueR, v, ix, iy, 0.08);
        const diag = f * 0.7 + (nx + 1) * 0.35;
        const dS = Math.abs(diag - sheenPos);
        if (nx < 0.42) {
          if (dS < 0.10) c = mix(c, glintC, 0.85);
          else if (dS < 0.22) c = mix(c, glintC, 0.40);
        }
        lay[iy * S + ix] = c;
      }
    }
    stampOutline(dst, lay, INK, 0.76, Math.round(tx - capW - 4), capY - 2, Math.round(tx + capW + 5), capY + capH + 10);
    lay.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sw1 = Math.sin(ph) * 3.4;
    const sw2 = Math.sin(ph - 0.8) * 3.2;
    const sheenPos = (t / N) * 1.65 - 0.25;

    work.fill(0);
    drawSkyShroom(work, 108, 59, 37, 28.5, 47, 7.2 + sw2, sheenPos - 0.15);
    drawSkyShroom(work, 61, 24, 47, 36.0, 72, -6.2 + sw1, sheenPos);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_entoloma_hi;
},
function(){
const coral_fungus_hi = (() => {
  // ホウキタケ 12fps・48コマ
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

  const INK = hex("#3d180c");
  const coralR = ramp(["#88300f", "#bf4e16", "#e67c1d", "#fba828", "#ffd44c", "#fff09c", "#fffbe0"], 14);
  const baseR = ramp(["#9c6a38", "#c89658", "#e8be82", "#f6d8aa"], 8);
  const glintC = hex("#ffffe8");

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

  function drawTine(pts, w0, w1, litTip) {
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 16;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const g = (i + f) / segs;
        const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
        const r = w0 + (w1 - w0) * g;
        const ir = Math.ceil(r);
        for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const ix = Math.round(x + dx), iy = Math.round(y + dy);
          let v = 0.24 + g * 0.56 - dx / (r * 2.5) - dy / (r * 2.8);
          let c = pick(coralR, v, ix, iy, 0.08);
          if (litTip && g > 0.68) c = mix(c, glintC, 0.72 * ((g - 0.68) / 0.32));
          lay[iy * S + ix] = c;
        }
      }
    }
  }

  // Pre-bake pale amber fleshy trunk base (no ground)
  const baseBuf = new Uint32Array(S * S);
  (function bakeBase() {
    for (let y = 110; y <= 142; y++) {
      const f = (142 - y) / 32;
      const hw = 13.2 + Math.sin(f * Math.PI * 0.8) * 9.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (y === 142 && Math.abs(dx) > 10) continue;
        const nx = dx / hw;
        const v = 0.52 - nx * 0.30 - (y > 136 ? 0.24 : 0);
        lay[y * S + 82 + dx] = pick(baseR, v, 82 + dx, y, 0.08);
      }
    }
    stampOutline(baseBuf, lay, INK, 0.78, 56, 106, 108, 146);
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sw = Math.sin(ph) * 3.4;
    const litIdx = Math.floor((t / N) * 7);

    work.set(baseBuf);

    // Back row coral arms
    lay.fill(0);
    drawTine([[70, 118], [48, 94], [34 + sw, 62]], 8.6, 4.8, litIdx === 0);
    drawTine([[48, 94], [43 + sw * 0.8, 72], [46 + sw, 46]], 6.8, 4.3, litIdx === 1);
    drawTine([[94, 118], [116, 94], [130 + sw, 62]], 8.6, 4.8, litIdx === 6);
    drawTine([[116, 94], [121 + sw * 0.8, 72], [118 + sw, 46]], 6.8, 4.3, litIdx === 5);
    stampOutline(work, lay, INK, 0.76, 18, 36, 146, 128);
    lay.fill(0);

    // Middle tall coral boughs
    drawTine([[75, 113], [63, 79], [58 + sw * 0.9, 36]], 9.1, 4.8, litIdx === 2);
    drawTine([[63, 79], [72 + sw * 0.6, 58], [72 + sw, 29]], 6.2, 4.3, litIdx === 3);
    drawTine([[89, 113], [101, 79], [106 + sw * 0.9, 36]], 9.1, 4.8, litIdx === 4);
    drawTine([[101, 79], [92 + sw * 0.6, 58], [92 + sw, 29]], 6.2, 4.3, litIdx === 3);
    stampOutline(work, lay, INK, 0.76, 44, 20, 120, 124);
    lay.fill(0);

    // Front short forked coral florets
    drawTine([[67, 118], [53, 104], [38 + sw * 0.5, 87]], 7.2, 4.6, litIdx === 1);
    drawTine([[82, 116], [82 + sw * 0.4, 82], [82 + sw * 0.7, 51]], 8.2, 4.8, litIdx === 3);
    drawTine([[82 + sw * 0.4, 82], [75 + sw * 0.6, 70], [67 + sw * 0.8, 63]], 5.5, 4.1, litIdx === 2);
    drawTine([[82 + sw * 0.4, 82], [89 + sw * 0.6, 70], [97 + sw * 0.8, 63]], 5.5, 4.1, litIdx === 4);
    drawTine([[97, 118], [111, 104], [126 + sw * 0.5, 87]], 7.2, 4.6, litIdx === 5);
    stampOutline(work, lay, INK, 0.76, 26, 42, 138, 128);
    lay.fill(0);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_fungus_hi;
},
function(){
const lions_mane_fungus_hi = (() => {
  // ヤマブシタケ 12fps・48コマ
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

  const INK = hex("#4c5674");
  const whiteR = ramp(["#8e9ab8", "#b4bfd6", "#d6dced", "#eef1f8", "#ffffff"], 12);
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

  function drawStrand(x0, y0, len, w0, sw, sheen) {
    for (let k = 0; k <= len; k++) {
      const f = k / len;
      const sx = x0 + sw * f * f;
      const sy = Math.round(y0 + k);
      const hw = w0 * (1 - f * 0.85);
      const ihw = Math.ceil(hw);
      for (let dx = -ihw; dx <= ihw; dx++) {
        const ix = Math.round(sx + dx);
        const nx = dx / Math.max(0.6, hw);
        let v = 0.68 - nx * 0.30 - f * 0.24;
        if (sheen && f < 0.55) v += 0.24;
        lay[sy * S + ix] = pick(whiteR, v, ix, sy, 0.06);
      }
    }
  }

  // Pre-bake soft snowy round pom-pom fungus base body
  const bodyBuf = new Uint32Array(S * S);
  (function bakeBody() {
    for (let dy = -44; dy <= 38; dy++) {
      for (let dx = -52; dx <= 52; dx++) {
        const d = Math.hypot(dx / 51.5, dy / 42.0);
        if (d > 1.0) continue;
        const ix = 82 + dx, iy = 68 + dy;
        const v = 0.66 - dy / 80 - dx / 135 - d * 0.16;
        lay[iy * S + ix] = pick(whiteR, v, ix, iy, 0.08);
      }
    }
    stampOutline(bodyBuf, lay, INK, 0.64, 24, 20, 140, 114);
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheenX = 30 + (t / N) * 104;

    work.set(bodyBuf);
    // Subtle sheen wave over pom-pom body
    for (let y = 26; y <= 84; y++) {
      const dX = Math.abs(sheenX - 82);
      const r = y * S;
      for (let x = Math.max(30, Math.round(sheenX - 14)); x < Math.min(134, Math.round(sheenX + 14)); x++) {
        if (!work[r + x]) continue;
        const f = 1 - Math.abs(x - sheenX) / 14;
        if (f > 0 && dX < 52) work[r + x] = mix(work[r + x], glintC, f * 0.35);
      }
    }

    // Three cascading tiers of scalloped icicle-like silky white spines
    lay.fill(0);
    for (let i = 0; i < 15; i++) {
      const u = (i / 14) * 2 - 1;
      const x = 82 + u * 44.5;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const y0 = 78 - Math.round(arch * 7);
      const len = Math.round(19 + arch * 44 + (i % 2) * 5);
      const sw = Math.sin(ph - i * 0.45) * 4.5;
      drawStrand(x, y0, len, 4.3, sw, Math.abs(x - sheenX) < 15);
    }
    stampOutline(work, lay, INK, 0.56, 20, 62, 144, 152);
    lay.fill(0);

    for (let i = 0; i < 13; i++) {
      const u = (i / 12) * 2 - 1;
      const x = 82 + u * 38.5;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const y0 = 59 - Math.round(arch * 9);
      const len = Math.round(18 + arch * 31 + ((i + 1) % 2) * 5);
      const sw = Math.sin(ph - i * 0.45 + 0.6) * 3.5;
      drawStrand(x, y0, len, 4.3, sw, Math.abs(x - sheenX) < 15);
    }
    stampOutline(work, lay, INK, 0.54, 24, 42, 140, 128);
    lay.fill(0);

    for (let i = 0; i < 9; i++) {
      const u = (i / 8) * 2 - 1;
      const x = 82 + u * 27.5;
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const y0 = 42 - Math.round(arch * 11);
      const len = Math.round(14 + arch * 20);
      const sw = Math.sin(ph - i * 0.45 + 1.1) * 2.4;
      drawStrand(x, y0, len, 4.1, sw, Math.abs(x - sheenX) < 15);
    }
    stampOutline(work, lay, INK, 0.52, 34, 24, 130, 90);
    lay.fill(0);

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lions_mane_fungus_hi;
},
function(){
const ammonite_fossil_hi = (() => {
  // アンモナイトの化石 12fps・48コマ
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
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const INK = hex("#261c18");
  const rockR = ramp(["#3f352e", "#5b4d43", "#7b6a5b", "#9d8b77", "#bfae96"], 11);
  const shellR = ramp(["#473222", "#6e5136", "#9a7b54", "#c6a87c", "#e4cfa4", "#f8ecd2"], 13);
  const sheenC = hex("#fff9ea");

  // Pre-bake 128x128 slab + spiral rib sheen mask -> ultra fast rocking tilt & radial wave!
  const LW = 136, LC = 68;
  const slab = new Uint32Array(LW * LW);
  const ribDist = new Uint8Array(LW * LW); // 0=not rib, 1..255 = radial dist
  (function bakeSlab() {
    const loc = new Uint32Array(LW * LW);
    for (let dy = -64; dy <= 64; dy++) {
      for (let dx = -64; dx <= 64; dx++) {
        const ang = Math.atan2(dy, dx);
        const rockR0 = 58.2 + 4.4 * Math.sin(ang * 3 + 0.6) + 2.8 * Math.cos(ang * 5 - 0.8);
        const dist = Math.hypot(dx, dy);
        if (dist > rockR0) continue;
        const ix = LC + dx, iy = LC + dy;
        const rockN = (vn(ix * 0.22, iy * 0.22) - 0.5) * 0.24 + (h2(ix, iy) - 0.5) * 0.12;
        let c;
        if (dist <= 46.5) {
          // Carved logarithmic spiral ammonite shell
          const logR = Math.log(Math.max(2.6, dist));
          const sp = (((logR * 1.48 - (ang + Math.PI) / TAU) % 1) + 1) % 1;
          const rib = Math.sin(ang * 22 + logR * 6.5);
          if (dist < 6.4) {
            c = pick(shellR, 0.10 + dist * 0.02, ix, iy, 0.06);
          } else if (sp < 0.14 || sp > 0.90) {
            c = pick(shellR, 0.12, ix, iy, 0.06);
          } else {
            const bulge = Math.sin(((sp - 0.14) / 0.76) * Math.PI);
            let sv = 0.34 + bulge * 0.30 + rib * 0.24 - dx / 160 - dy / 170;
            c = pick(shellR, sv, ix, iy, 0.08);
            if (sp >= 0.14 && sp <= 0.48 && rib > 0.08) {
              ribDist[iy * LW + ix] = clamp((dist * 4) | 0, 1, 255);
            }
          }
        } else if (dist <= 49.6) {
          // Crisp carved relief lip around fossil shell
          const rv = (dx + dy < 0) ? 0.20 : 0.84;
          c = pick(rockR, rv + rockN * 0.5, ix, iy, 0.08);
        } else {
          // Organic grey-brown stone matrix slab
          let rv = 0.50 - (dx + dy) / 210 + rockN;
          if (dist > rockR0 - 6.0) rv -= (dx + dy > 0 ? 0.26 : -0.14);
          c = pick(rockR, rv, ix, iy, 0.09);
        }
        loc[iy * LW + ix] = c;
      }
    }
    for (let y = 1; y < LW - 1; y++) {
      const r = y * LW;
      for (let x = 1; x < LW - 1; x++) {
        const k = r + x;
        if (loc[k]) slab[k] = loc[k];
        else {
          const n = loc[k - 1] || loc[k + 1] || loc[k - LW] || loc[k + LW];
          if (n) slab[k] = mix(n, INK, 0.82);
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.06;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const waveR = (t / N) * 54;

    work.fill(0);
    const cx = 82, cy = 82;
    for (let dy = -LC; dy < LC; dy++) {
      const ty = cy + dy;
      const dr = ty * S;
      for (let dx = -LC; dx < LC; dx++) {
        const sx = Math.round(LC + dx * ca + dy * sa);
        const sy = Math.round(LC - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= LW || sy >= LW) continue;
        const si = sy * LW + sx;
        let c = slab[si];
        if (!c) continue;
        const rd = ribDist[si];
        if (rd) {
          const dW = Math.abs(rd * 0.25 - waveR);
          if (dW < 5.2) c = mix(c, sheenC, 0.72 * (1 - dW / 5.2));
        }
        work[dr + cx + dx] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ammonite_fossil_hi;
},
function(){
const dino_footprint_hi = (() => {
  // 恐竜の足跡化石 12fps・48コマ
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

  const INK = hex("#261210");
  const rockR = ramp(["#341512", "#52211b", "#7a3628", "#a45038", "#c8704e", "#e29a6f", "#f0ba94"], 14);
  const sandHi = hex("#ffe8bc"), sandLo = hex("#dfb986");

  function inToe(pxX, pxY, x0, y0, x1, y1, r0, r1) {
    const vx = x1 - x0, vy = y1 - y0;
    const t = clamp(((pxX - x0) * vx + (pxY - y0) * vy) / (vx * vx + vy * vy), 0, 1);
    const r = r0 + (r1 - r0) * t;
    const dx = pxX - (x0 + vx * t), dy = pxY - (y0 + vy * t);
    return dx * dx + dy * dy <= r * r;
  }

  function inPrint(x, y) {
    const dx = (x - 82) / 15.2, dy = (y - 107) / 16.0;
    if (dx * dx + dy * dy <= 1.0) return true;
    if (inToe(x, y, 82, 97, 82, 35, 11.4, 2.0)) return true;
    if (inToe(x, y, 75, 102, 42, 55, 10.2, 2.0)) return true;
    if (inToe(x, y, 89, 102, 122, 55, 10.2, 2.0)) return true;
    return false;
  }

  // Pre-bake dry reddish sandstone slab + footprint mask
  const rockBase = new Uint32Array(S * S);
  const printMask = new Uint8Array(S * S);
  const printCoords = [];
  (function bakeRock() {
    for (let y = 18; y <= 145; y++) {
      for (let x = 16; x <= 148; x++) {
        const dx = x - 82, dy = y - 82;
        const ang = Math.atan2(dy, dx);
        const rad = 60.8 + 5.8 * Math.sin(ang * 4 + 0.3) + 3.6 * Math.cos(ang * 5 - 0.7);
        if (dx * dx + dy * dy > rad * rad) continue;
        const grain = (vn(x * 0.22, y * 0.22) - 0.5) * 0.22 + (h2(x, y) - 0.5) * 0.12;
        const crack = Math.abs(Math.sin(x * 0.08 + vn(x * 0.1, y * 0.1) * 3.0)) > 0.992 ? -0.22 : 0;
        let v = 0.54 - (dx + dy) / 220 + grain + crack;
        if (dx + dy > 38 || y > 128) v -= 0.20;
        if (dx + dy < -36) v += 0.14;
        if (inPrint(x, y)) {
          printMask[y * S + x] = 1;
          printCoords.push((y << 8) | x);
          lay[y * S + x] = pick(rockR, 0.18 + grain * 0.4, x, y, 0.08);
        } else {
          if (inPrint(x - 3, y - 3) || inPrint(x, y - 3)) v += 0.24; // sunlit lip edge
          else if (inPrint(x + 2, y + 2)) v -= 0.12;
          lay[y * S + x] = pick(rockR, v, x, y, 0.09);
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) rockBase[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) rockBase[i] = mix(n, INK, 0.82);
        }
      }
    }
    lay.fill(0);
  })();

  const deepC = rockR[0], midC = rockR[2], wallC = rockR[3];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const shShift = Math.round(Math.sin(ph) * 3.4);

    work.set(rockBase);
    // Subtle shifting depth shadow inside carved 3-toed cavity
    for (let i = 0; i < printCoords.length; i++) {
      const packed = printCoords[i];
      const x = packed & 255, y = packed >>> 8;
      const sx = x + 5 + shShift, sy = y + 5;
      const lit = (sx >= 0 && sy >= 0 && sx < S && sy < S && printMask[sy * S + sx]);
      if (lit) work[y * S + x] = deepC;
      else if (x + 2 < S && y + 2 < S && !printMask[(y + 2) * S + x + 2]) work[y * S + x] = wallC;
      else work[y * S + x] = midC;
    }

    // Dry drifting sand grain dancing gracefully along the footprint contour
    const u = t / N;
    let gx, gy;
    if (u < 0.33) {
      const k = u / 0.33;
      gx = 46 + k * 36;
      gy = 60 + k * 39 - Math.sin(k * Math.PI) * 7;
    } else if (u < 0.66) {
      const k = (u - 0.33) / 0.33;
      gx = 82 + Math.sin(k * Math.PI) * 6;
      gy = 99 - k * 62;
    } else {
      const k = (u - 0.66) / 0.34;
      gx = 82 + k * 38;
      gy = 37 + k * 23 - Math.sin(k * Math.PI) * 5;
    }
    const ix = Math.round(gx), iy = Math.round(gy);
    work[iy * S + ix] = sandHi;
    work[iy * S + ix + 1] = sandLo;
    work[(iy - 1) * S + ix] = sandLo;
    work[(iy + 1) * S + ix + 1] = sandLo;

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dino_footprint_hi;
},
function(){
const fern_fossil_hi = (() => {
  // シダ植物の化石 12fps・48コマ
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

  const INK = hex("#181a22");
  const shaleR = ramp(["#2c303a", "#444956", "#606776", "#838b9c", "#aab3c4"], 12);
  const sheenHi = hex("#edf4ff"), sheenMid = hex("#bcc8de");
  const fernDark = hex("#15161e"), fernEdge = hex("#2e303c");

  // Pre-bake chipped flat shale slab & delicate ancient pinnate fern carbon imprint!
  const slabBuf = new Uint32Array(S * S);
  const fernMask = new Uint8Array(S * S);
  (function bake() {
    for (let k = 0; k <= 120; k++) {
      const f = k / 120;
      const sx = 42 + f * 78;
      const sy = 124 - f * 86 - Math.sin(f * Math.PI) * 7;
      const ix = Math.round(sx), iy = Math.round(sy);
      fernMask[iy * S + ix] = 2;
      if (f < 0.72) {
        fernMask[iy * S + ix + 1] = 2;
        fernMask[(iy + 1) * S + ix] = 2;
      }
      if (k >= 12 && k <= 112 && k % 10 === 0) {
        const len = (1 - Math.abs(f - 0.42) * 1.45) * 32.0;
        for (const side of [-1, 1]) {
          const ang = -0.82 + side * 0.96;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          for (let j = 1; j <= Math.ceil(len * 1.5); j++) {
            const dist = j / 1.5;
            const lf = dist / len;
            const lx = sx + ca * dist, ly = sy + sa * dist;
            const w = Math.sin(lf * Math.PI) * 4.1;
            for (let s = -Math.ceil(w); s <= Math.ceil(w); s += 0.5) {
              const tx = Math.round(lx - sa * s), ty = Math.round(ly + ca * s);
              if (tx >= 12 && tx < S - 12 && ty >= 12 && ty < S - 12) {
                fernMask[ty * S + tx] = Math.abs(s) < 1.3 ? 2 : (fernMask[ty * S + tx] === 2 ? 2 : 1);
              }
            }
          }
        }
      }
    }

    for (let y = 20; y <= 144; y++) {
      for (let x = 20; x <= 144; x++) {
        const dx = x - 82, dy = y - 82;
        const ang = Math.atan2(dy, dx);
        const edge = Math.max(Math.abs(dx) * 0.92, Math.abs(dy) * 0.92) + 5.2 * Math.sin(ang * 3 + 0.5) + 3.0 * Math.cos(ang * 5);
        if (edge > 56.4) continue;
        // Layered sedimentary rock strata & tiny cleavage fractures
        const grain = (vn(x * 0.16, y * 0.45) - 0.5) * 0.22 + (h2(x, y) - 0.5) * 0.08;
        let v = 0.52 - (dx + dy) / 240 + grain;
        if (edge > 50.5) v += (dx + dy > 8) ? -0.24 : 0.16;
        let c = pick(shaleR, v, x, y, 0.09);
        const m = fernMask[y * S + x];
        if (m === 2) c = fernDark;
        else if (m === 1) c = fernEdge;
        lay[y * S + x] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) slabBuf[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) slabBuf[i] = mix(n, INK, 0.84);
        }
      }
    }
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const band = (t / N) * 270 - 48;

    work.set(slabBuf);
    // Diagonal pale light sweep making charcoal fern silhouette pop sharply
    for (let y = 20; y <= 144; y++) {
      const yTerm = y * 0.75 - band;
      const r = y * S;
      const xStart = Math.max(20, Math.floor(-yTerm - 22));
      const xEnd = Math.min(144, Math.ceil(-yTerm + 22));
      for (let x = xStart; x <= xEnd; x++) {
        const i = r + x;
        if (!slabBuf[i]) continue;
        const dB = Math.abs(x + yTerm);
        const m = fernMask[i];
        if (m === 2) { work[i] = fernDark; continue; }
        if (m === 1) { work[i] = dB < 16 ? fernDark : fernEdge; continue; }
        if (dB < 7.5) work[i] = mix(slabBuf[i], sheenHi, 0.80);
        else if (dB < 19.0) work[i] = mix(slabBuf[i], sheenMid, 0.45 * (1 - (dB - 7.5) / 11.5));
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fern_fossil_hi;
},
function(){
const petrified_wood_hi = (() => {
  // 珪化木 12fps・48コマ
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
  const pick = (r, v, x, y, a = 0.08) => r[clamp(((v + dth(x, y) * a) * r.length) | 0, 0, r.length - 1)];
  const h2 = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const INK = hex("#221216");
  const barkR = ramp(["#342622", "#503d37", "#745a50", "#987a6a", "#ba9a88"], 11);
  const agateR = ramp(["#5a1614", "#8e241c", "#be4626", "#e07b2e", "#f4b856", "#fae4c2", "#fffcf2"], 15);
  const sheenC = hex("#fffdf4");

  // Pre-bake rough stone-bark log + polished agate cross-section face mask (scaled up for ~78% occ!)
  const logBuf = new Uint32Array(S * S);
  const faceMask = new Uint8Array(S * S);
  (function bake() {
    for (let dy = 0; dy <= 72; dy++) {
      const cy = 66 + dy * 0.68, cx = 70 + dy * 0.50;
      for (let a = -36; a <= 64; a++) for (let b = -36; b <= 44; b++) {
        const rx = a * 0.9, ry = b * 1.15;
        const ang = Math.atan2(ry, rx);
        const bump = 1 + 0.08 * Math.sin(ang * 7);
        const d = Math.hypot(rx / (47.0 * bump), ry / (37.2 * bump));
        if (d > 1.0) continue;
        const sx = Math.round(cx + a * 0.74), sy = Math.round(cy + b * 0.70);
        if (sx < 5 || sy < 5 || sx >= S - 5 || sy >= S - 5) continue;
        const furrow = Math.sin((a + b * 0.5) * 0.62) > 0.55 ? -0.18 : 0;
        let v = 0.48 - dy / 120 - b / 80 + furrow + (h2(sx, sy) - 0.5) * 0.1;
        lay[sy * S + sx] = pick(barkR, v, sx, sy, 0.08);
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) logBuf[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) logBuf[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);

    // Oblique polished agate growth-ring cut face
    const fcx = 65, fcy = 63;
    for (let dy = -56; dy <= 56; dy++) {
      for (let dx = -60; dx <= 60; dx++) {
        const u = dx * 0.88 - dy * 0.48;
        const v = dx * 0.48 + dy * 0.88;
        const ang = Math.atan2(v, u);
        const rimBump = 1 + 0.07 * Math.sin(ang * 7 + 0.4);
        const d = Math.hypot(u / (49.5 * rimBump), v / (39.0 * rimBump));
        if (d > 1.0) continue;
        const ix = fcx + dx, iy = fcy + dy;
        if (ix < 5 || iy < 5 || ix >= S - 5 || iy >= S - 5) continue;
        if (d > 0.84) {
          const bv = 0.52 - (u + v) / 160 + (h2(ix, iy) - 0.5) * 0.14;
          lay[iy * S + ix] = pick(barkR, bv, ix, iy, 0.08);
        } else {
          const ring = ((d * 6.8 + 0.22 * Math.sin(ang * 3) + 0.05 * Math.cos(ang * 11)) % 1 + 1) % 1;
          const ray = Math.abs(Math.sin(ang * 18)) > 0.92 ? -0.10 : 0;
          let av;
          if (d < 0.14) av = 0.12;
          else if (ring < 0.24) av = 0.18 + ring * 0.8;
          else if (ring < 0.52) av = 0.42 + (ring - 0.24) * 0.6;
          else if (ring < 0.78) av = 0.64 + (ring - 0.52) * 0.6;
          else av = 0.85;
          lay[iy * S + ix] = pick(agateR, av + ray, ix, iy, 0.07);
          faceMask[iy * S + ix] = 1;
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) logBuf[i] = lay[i];
        else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) logBuf[i] = mix(n, INK, 0.80);
        }
      }
    }
    lay.fill(0);
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = (t / N) * 230 - 68;

    work.set(logBuf);
    for (let y = 10; y <= 122; y++) {
      const r = y * S;
      const yTerm = (y - 63) * 0.85 - sheenPos;
      for (let x = 10; x <= 124; x++) {
        const i = r + x;
        if (!faceMask[i]) continue;
        const dS = Math.abs((x - 65) + yTerm);
        if (dS < 6.0) work[i] = mix(logBuf[i], sheenC, 0.88);
        else if (dS < 13.0) work[i] = mix(logBuf[i], sheenC, 0.42 * (1 - (dS - 6.0) / 7.0));
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return petrified_wood_hi;
},
function(){
const desert_rose_stone_hi = (() => {
  // 砂漠のバラ 12fps・48コマ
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

  const INK = hex("#362018");
  const sandR = ramp(["#6c4832", "#986d4b", "#c09368", "#dcb98e", "#f0d9b5", "#fcf0d8"], 13);
  const glintC = hex("#fffff4");

  const blades = [
    { ox: 0,   oy: -24, rx: 34.5, ry: 22.0, a: 0.05 },
    { ox: -29, oy: -14, rx: 32.0, ry: 19.6, a: -0.65 },
    { ox: 29,  oy: -14, rx: 32.0, ry: 19.6, a: 0.65 },
    { ox: -36, oy: 10,  rx: 29.5, ry: 18.4, a: -0.25 },
    { ox: 36,  oy: 10,  rx: 29.5, ry: 18.4, a: 0.25 },
    { ox: -14, oy: 29,  rx: 29.5, ry: 18.4, a: 0.45 },
    { ox: 17,  oy: 29,  rx: 29.5, ry: 18.4, a: -0.45 },
    { ox: 0,   oy: 2,   rx: 25.8, ry: 16.0, a: -0.15 },
    { ox: -12, oy: -5,  rx: 18.4, ry: 11.0, a: 0.80 },
    { ox: 10,  oy: 5,   rx: 18.4, ry: 11.0, a: -0.70 },
  ];

  // Pre-bake rosette stone + per-blade rim id map -> crisp tilting & sparkling rim glints!
  const LW = 148, LC = 74;
  const stoneBuf = new Uint32Array(LW * LW);
  const rimId = new Uint8Array(LW * LW); // 1..10 = blade edge group
  (function bakeRose() {
    const loc = new Uint32Array(LW * LW);
    const lRim = new Uint8Array(LW * LW);
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const ca = Math.cos(b.a), sa = Math.sin(b.a);
      const rad = Math.ceil(Math.max(b.rx, b.ry)) + 2;
      loc.fill(0); lRim.fill(0);
      for (let dy = -rad; dy <= rad; dy++) {
        const iy = Math.round(LC + b.oy + dy);
        if (iy < 2 || iy >= LW - 2) continue;
        const row = iy * LW;
        for (let dx = -rad; dx <= rad; dx++) {
          const ix = Math.round(LC + b.ox + dx);
          if (ix < 2 || ix >= LW - 2) continue;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          const d = Math.hypot(u / b.rx, v / b.ry);
          if (d > 1.0) continue;
          const grain = (h2(ix, iy) - 0.5) * 0.14;
          let val = 0.52 - dy / (b.ry * 2.2) - dx / (b.rx * 3.0) + grain;
          if (d > 0.80) {
            val += (dy < 5 && dx < 10) ? 0.34 : 0.18; // frosted gypsum blade edge!
            if (dy < 2) lRim[row + ix] = (i % 8) + 1;
          }
          loc[row + ix] = pick(sandR, val, ix, iy, 0.08);
        }
      }
      for (let y = 1; y < LW - 1; y++) {
        const r = y * LW;
        for (let x = 1; x < LW - 1; x++) {
          const k = r + x;
          if (loc[k]) { stoneBuf[k] = loc[k]; rimId[k] = lRim[k]; }
          else {
            const n = loc[k - 1] || loc[k + 1] || loc[k - LW] || loc[k + LW];
            if (n) { stoneBuf[k] = mix(n, INK, 0.72); rimId[k] = 0; }
          }
        }
      }
    }
  })();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) * 0.06;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const gIdx = Math.floor((t / N) * 8) + 1;

    work.fill(0);
    const cx = 82, cy = 84;
    for (let dy = -LC; dy < LC; dy++) {
      const ty = cy + dy;
      if (ty < 2 || ty >= S - 2) continue;
      const dr = ty * S;
      for (let dx = -LC; dx < LC; dx++) {
        const sx = Math.round(LC + dx * ca + dy * sa);
        const sy = Math.round(LC - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= LW || sy >= LW) continue;
        const si = sy * LW + sx;
        let c = stoneBuf[si];
        if (!c) continue;
        if (rimId[si] === gIdx) c = glintC;
        const tx = cx + dx;
        if (tx >= 2 && tx < S - 2) work[dr + tx] = c;
      }
    }

    out.set(work);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_rose_stone_hi;
}
]);
