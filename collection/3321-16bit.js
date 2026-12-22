window.pixelBatch("3321-16bit",[
function(){
const acidpool_16bit = (() => {
  // 沸き立つ酸だまり　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 36, 14],      // 1: deep moss-black outline
    [42, 98, 22],      // 2: dark toxic olive shadow
    [76, 168, 24],     // 3: deep neon acid green
    [132, 226, 36],    // 4: vivid chartreuse acid
    [194, 250, 74],    // 5: bright lime sheen
    [234, 255, 164],   // 6: pale toxic bubble glint
    [255, 255, 232],   // 7: crisp specular highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function bubble(cx, cy, r) {
    disc(cx, cy, r, 2);
    disc(cx - 0.3, cy - 0.3, r * 0.80, 4);
    disc(cx - 0.5, cy - 0.5, r * 0.55, 5);
    if (r > 2.0) setPx(cx - r * 0.38, cy - r * 0.38, 7);
    else setPx(cx - 0.5, cy - 0.5, 6);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 44.5;
    const rx = 26.5;
    const ry = 13.5;

    // Oblique organic bubbling neon acid pool silhouette
    for (let y = 26; y <= 62; y++) {
      for (let x = 6; x <= 65; x++) {
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx);
        const lobe = 1.0 + 0.08 * Math.sin(a * 5 + phase) + 0.05 * Math.cos(a * 3 - phase * 2);
        const d = Math.hypot((x - cx) / (rx * lobe), (y - cy) / (ry * lobe));
        if (d > 1.0) continue;
        // Swirling toxic surface bands
        const swirl = Math.sin(d * 8.0 - phase * 2 + a * 2);
        let c = 4;
        if (d > 0.86) c = 2;
        else if (d > 0.72) c = 3;
        else if (swirl > 0.45 && d < 0.65) c = 5;
        else if (swirl < -0.5) c = 3;
        if (d < 0.28 && swirl > 0.1) c = 6;
        setPx(x, y, c);
      }
    }

    // Crisp rim highlight crescent along back-top edge
    for (let i = 0; i < 80; i++) {
      const a = Math.PI + (i / 80) * Math.PI;
      const lobe = 1.0 + 0.08 * Math.sin(a * 5 + phase) + 0.05 * Math.cos(a * 3 - phase * 2);
      setPx(cx + Math.cos(a) * rx * 0.88 * lobe, cy + Math.sin(a) * ry * 0.88 * lobe, 5);
    }

    // Rising & popping viscous green bubbles on the acid surface
    const bubs = [
      { ox: -15, oy: 1,  rMax: 4.5, off: 0.00 },
      { ox: -6,  oy: -4, rMax: 5.2, off: 0.22 },
      { ox: 4,   oy: 4,  rMax: 4.2, off: 0.45 },
      { ox: 14,  oy: -2, rMax: 4.8, off: 0.66 },
      { ox: 0,   oy: -1, rMax: 3.8, off: 0.84 },
      { ox: -11, oy: 5,  rMax: 3.4, off: 0.56 },
    ];
    for (let i = 0; i < bubs.length; i++) {
      const b = bubs[i];
      const bp = (u * 2 + b.off) % 1;
      const bx = cx + b.ox;
      const by = cy + b.oy;
      if (bp < 0.78) {
        const r = 1.2 + Math.sin((bp / 0.78) * Math.PI * 0.5) * b.rMax;
        bubble(bx, by - r * 0.35, r);
      } else {
        // Popped splash ring + droplets!
        const pp = (bp - 0.78) / 0.22;
        const sr = b.rMax * (0.85 + pp * 0.45);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU + i;
          setPx(bx + Math.cos(a) * sr, by - 3 - pp * 4 + Math.sin(a) * sr * 0.5, pp < 0.5 ? 6 : 5);
        }
      }
    }

    // Thin pale-green toxic smoke wisps curling softly upward
    const wisps = [
      { ox: -14, h: 24, off: 0.12 },
      { ox: -3,  h: 28, off: 0.48 },
      { ox: 9,   h: 26, off: 0.74 },
      { ox: 18,  h: 20, off: 0.30 },
    ];
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i];
      const wp = (u + w.off) % 1;
      for (let k = 0; k < 7; k++) {
        const p = k / 7;
        const wy = cy - 6 - wp * w.h + k * 1.4;
        if (wy < 8) continue;
        const wx = cx + w.ox + Math.sin(wy * 0.28 + phase * 2 + i) * 2.5;
        const r = (1.5 - p * 0.6) * (wp < 0.75 ? 1.0 : 0.65);
        disc(wx, wy, Math.max(0.45, r), p < 0.4 ? 6 : 5);
      }
    }

    // 1px deep moss-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acidpool_16bit;
},
function(){
const solarflare_16bit = (() => {
  // 太陽の閃炎爆　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 12, 16],      // 1: deep crimson-black outline
    [136, 20, 22],     // 2: dark solar ruby
    [206, 44, 22],     // 3: deep crimson corona
    [244, 106, 22],    // 4: vivid solar orange
    [254, 178, 38],    // 5: bright amber flare
    [255, 228, 86],    // 6: radiant gold
    [255, 248, 184],   // 7: blinding pale-gold
    [255, 255, 246],   // 8: incandescent white-gold core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.cos(phase); // swells big & contracts dazzlingly!
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;

    // 8 radial curving solar corona flame arcs erupting outward from core!
    const rays = 8;
    for (let k = 0; k < rays; k++) {
      const baseA = (k / rays) * TAU + phase * 0.5;
      const long = k % 2 === 0;
      const reach = (long ? 21 : 16) + pulse * (long ? 6.5 : 5.0);
      const curve = (k % 2 ? 1 : -1) * 0.42;
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const r = 6 + p * (reach - 6);
        const a = baseA + Math.sin(p * Math.PI) * curve + Math.sin(phase * 2 + k) * 0.08 * p;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const w = Math.pow(1 - p, 0.72) * (long ? 4.4 : 3.4);
        disc(x, y, Math.max(0.45, w), 2);
        if (w > 0.8) disc(x, y, w * 0.76, 3);
        if (w > 1.0) disc(x, y, w * 0.58, 4);
        if (w > 0.9 && p < 0.78) disc(x, y, w * 0.42, 5);
        if (p < 0.55) disc(x, y, Math.max(0.45, w * 0.28), 6);
      }
    }

    // Main undulating blazing solar sphere
    const baseR = 11.5 + pulse * 3.8;
    disc(cx, cy, baseR + 1.4, 3);
    disc(cx, cy, baseR, 4);
    disc(cx, cy, baseR * 0.82, 5);
    disc(cx, cy, baseR * 0.64, 6);
    disc(cx, cy, baseR * 0.46, 7);
    disc(cx, cy, baseR * 0.28, 8);

    // Sharp cross flash needles at bright peak
    const fl = Math.round(7 + pulse * 7);
    for (let k = -fl; k <= fl; k++) {
      const c = Math.abs(k) < fl * 0.4 ? 8 : Math.abs(k) < fl * 0.72 ? 7 : 6;
      setPx(cx + k, cy, c);
      setPx(cx, cy + k, c);
    }

    // Orbiting solar sparks ejected off corona tips
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + phase * 0.5 + 0.35;
      const d = 17 + sp * 9;
      setPx(cx + Math.cos(a) * d, cy + Math.sin(a) * d, sp < 0.45 ? 7 : sp < 0.75 ? 5 : 3);
    }

    // 1px deep crimson-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solarflare_16bit;
},
function(){
const holycrossbeam_16bit = (() => {
  // 聖十字の裁き光　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [56, 36, 16],      // 1: deep bronze outline
    [156, 108, 28],    // 2: antique gold shadow
    [224, 168, 48],    // 3: rich holy gold
    [252, 214, 92],    // 4: vivid radiant gold
    [255, 240, 166],   // 5: pale glowing gold
    [255, 255, 248],   // 6: pure white judgment beam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = 0.5 + 0.5 * Math.cos(u * TAU);
    const beam = 0.72 + 0.28 * pulse;
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;

    // 4 sharp radiant light beams shooting up, down, left, right!
    const len = 22 + Math.round(beam * 7.5);
    const halfW = 2.0 + pulse * 1.4;
    for (let k = -len; k <= len; k++) {
      const p = Math.abs(k) / len;
      const w = Math.max(0.45, halfW * (1 - p * 0.72));
      const cEdge = p < 0.65 ? 4 : 3;
      const cCore = p < 0.75 ? 6 : 5;
      // Vertical beam
      disc(cx, cy + k, w + 0.9, 2);
      disc(cx, cy + k, w, cEdge);
      disc(cx, cy + k, Math.max(0.45, w * 0.55), cCore);
      // Horizontal beam
      disc(cx + k, cy, w + 0.9, 2);
      disc(cx + k, cy, w, cEdge);
      disc(cx + k, cy, Math.max(0.45, w * 0.55), cCore);
    }

    // Floating ornate golden halo ring behind cross core
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      const r = 11.5 + pulse * 1.0;
      disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.9, 3);
      if (i % 2 === 0) setPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5);
    }

    // Central golden cross emblem with flared serif ends
    // Vertical bar
    for (let dy = -16; dy <= 16; dy++) {
      const flare = Math.abs(dy) > 12 ? 1.5 : 0;
      const hw = 2.6 + flare;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const c = Math.abs(dx) <= 1 ? (pulse > 0.35 ? 6 : 5) : dx < 0 ? 4 : 2;
        setPx(cx + dx, cy + dy, c);
      }
    }
    // Horizontal bar
    for (let dx = -14; dx <= 14; dx++) {
      const flare = Math.abs(dx) > 10 ? 1.5 : 0;
      const hw = 2.6 + flare;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const c = Math.abs(dy) <= 1 ? (pulse > 0.35 ? 6 : 5) : dy < 0 ? 4 : 2;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // Diagonal golden star rays around central flare
    const dLen = 9 + Math.round(pulse * 4);
    for (let k = -dLen; k <= dLen; k++) {
      const c = Math.abs(k) < dLen * 0.45 ? 6 : 4;
      setPx(cx + k, cy + k, c);
      setPx(cx + k, cy - k, c);
    }

    // Bright white central judgment nucleus
    disc(cx, cy, 4.0 + pulse * 1.4, 5);
    disc(cx, cy, 2.5 + pulse * 0.9, 6);

    // 1px deep bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holycrossbeam_16bit;
},
function(){
const shadowtendrils_16bit = (() => {
  // 這い上がる闇の触手　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 8, 20],       // 1: pure abyss outline
    [28, 16, 48],      // 2: jet-black shadow core
    [58, 26, 98],      // 3: deep dark violet body
    [108, 48, 168],    // 4: vivid purple rim glow
    [168, 92, 232],    // 5: bright violet sheen
    [224, 178, 255],   // 6: pale lilac mote
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawTendril(bx, h, baseW, amp, freq, phaseOff, phase) {
    const baseY = 60;
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const y = baseY - p * h;
      const x = bx + Math.sin(p * freq + phase + phaseOff) * amp * Math.pow(p, 0.72);
      const w = Math.max(0.5, baseW * Math.pow(1 - p, 0.78) * (0.9 + 0.14 * Math.sin(p * 12)));
      disc(x, y, w, 3);
      if (w > 1.2) disc(x - 0.5, y, w * 0.72, 2);
      // Glowing violet rim highlighting one sinuous side!
      const side = Math.cos(p * freq + phase + phaseOff) > 0 ? 1 : -1;
      setPx(x + side * (w - 0.4), y, p > 0.45 ? 5 : 4);
      if (w > 2.2) setPx(x + side * (w - 1.3), y, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const rise = 0.76 + 0.24 * Math.sin(phase); // surges up high then sinks subtly back
    grid.fill(0);

    // Shadow puddle wreath linking base of the three tendrils
    for (let y = 55; y <= 63; y++) {
      for (let x = 14; x <= 57; x++) {
        const d = Math.hypot((x - 35.5) / 20.5, (y - 59.0) / 4.2);
        if (d <= 1.0) setPx(x, y, d > 0.76 ? 4 : d > 0.48 ? 3 : 2);
      }
    }

    // Three writhing dark-violet & jet-black tentacles intertwining upward!
    drawTendril(23, 39 * rise, 5.2, 7.5, 4.8, 0.2, phase);
    drawTendril(48, 37 * rise, 4.9, -7.2, 5.2, 2.3, phase);
    drawTendril(35.5, 47 * rise, 6.2, 8.8, 5.6, 1.1, phase);

    // Rising violet shadow motes drifting off writhing tips
    const motes = [
      { ox: -16, off: 0.10, h: 42 },
      { ox: -5,  off: 0.35, h: 48 },
      { ox: 8,   off: 0.62, h: 44 },
      { ox: 17,  off: 0.85, h: 38 },
      { ox: -10, off: 0.50, h: 46 },
      { ox: 2,   off: 0.20, h: 49 },
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mp = (u * 2 + m.off) % 1;
      const mx = 35.5 + m.ox + Math.sin(mp * TAU + i) * 2.5;
      const my = 56 - mp * m.h;
      const c = mp < 0.35 ? 6 : mp < 0.7 ? 5 : 4;
      setPx(mx, my, c);
      if (mp < 0.4 && i % 2 === 0) setPx(mx, my + 1, 4);
    }

    // 1px pure abyss outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowtendrils_16bit;
},
function(){
const soulharvest_16bit = (() => {
  // 魂の吸収流　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 10, 30],      // 1: deep obsidian-plum outline
    [34, 18, 62],      // 2: dark violet vortex core
    [88, 38, 148],     // 3: deep amethyst ring
    [164, 86, 232],    // 4: vivid purple pulse
    [68, 168, 224],    // 5: soul aqua tail
    [152, 232, 255],   // 6: pale soul cyan orb
    [244, 254, 255],   // 7: pure white soul core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;
    // Strong pulse on core each time one of the 3 wisps absorbs!
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 3), 2.5);

    // Three curved pale-cyan soul wisps spiraling inward toward the dark-violet core!
    for (let k = 0; k < 3; k++) {
      const baseA = k * (TAU / 3);
      const wp = (u + k / 3) % 1; // 0 far out -> 1 absorbed in center
      // Draw curving comet tail behind each soul orb
      for (let j = 0; j < 28; j++) {
        const lag = j / 28;
        const tp = Math.max(0.0, wp - lag * 0.42);
        const r = 25.5 * (1 - tp * 0.72);
        const a = baseA + tp * TAU * 0.85;
        const tx = cx + Math.cos(a) * r;
        const ty = cy + Math.sin(a) * r;
        const tw = (1 - lag) * 2.5;
        if (tw > 0.4) disc(tx, ty, tw, lag > 0.55 ? 5 : 6);
        if (lag < 0.3) setPx(tx, ty, 7);
      }
      // Bright glowing soul wisp head
      const hr = 25.5 * (1 - wp * 0.72);
      const ha = baseA + wp * TAU * 0.85;
      const hx = cx + Math.cos(ha) * hr;
      const hy = cy + Math.sin(ha) * hr;
      const sz = 4.2 * (wp > 0.85 ? (1 - wp) / 0.15 * 0.5 + 0.5 : 1.0);
      disc(hx, hy, sz, 5);
      disc(hx - 0.3, hy - 0.3, sz * 0.72, 6);
      disc(hx - 0.4, hy - 0.4, sz * 0.42, 7);
    }

    // Central pulsing black-violet absorption vortex core
    const cr = 8.2 + pulse * 3.0;
    disc(cx, cy, cr + 1.6, 4);
    disc(cx, cy, cr, 3);
    disc(cx, cy, cr * 0.72, 2);
    // Inner glowing swirl crescent hints inside black core
    for (let k = 0; k < 2; k++) {
      const a0 = -phase * 2 + k * Math.PI;
      for (let j = 0; j < 10; j++) {
        const a = a0 + j * 0.22;
        const r = cr * 0.45 * (1 - j / 16);
        setPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r, pulse > 0.4 ? 7 : 6);
      }
    }

    // Crisp rim spark flecks spiraling in
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const r = 24 - sp * 13;
      const a = i * (TAU / 6) + sp * 1.4;
      setPx(cx + Math.cos(a) * r, cy + Math.sin(a) * r, sp < 0.5 ? 6 : 4);
    }

    // 1px deep obsidian-plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soulharvest_16bit;
},
function(){
const meteorrain_16bit = (() => {
  // 小隕石の連撃　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 16, 16],      // 1: dark burnt outline
    [98, 62, 54],      // 2: rocky meteor shade
    [152, 108, 92],    // 3: rocky meteor lit
    [176, 36, 22],     // 4: deep flame tail crimson
    [236, 92, 24],     // 5: bright fiery orange
    [254, 178, 42],    // 6: vivid amber trail
    [255, 240, 146],   // 7: white-hot nose glow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawMeteor(hx, hy, r, tailLen, phase) {
    // Blazing crimson/orange/amber flame trail sweeping up-right behind meteor
    const steps = Math.ceil(tailLen);
    for (let i = steps; i >= 1; i--) {
      const p = i / steps; // 1 tip .. 0 head
      const tx = hx + p * tailLen * 0.72 + Math.sin(p * 7 - phase * 4) * 1.1;
      const ty = hy - p * tailLen * 0.72 + Math.cos(p * 7 - phase * 4) * 0.8;
      const tr = Math.max(0.45, r * 1.18 * Math.pow(1 - p, 0.72));
      const c = p > 0.72 ? 4 : p > 0.44 ? 5 : p > 0.18 ? 6 : 7;
      disc(tx, ty, tr, c);
    }
    // Fiery envelope around front edge
    disc(hx, hy, r + 1.1, 5);
    // Rocky scorched asteroid core with lit top-left crater facets
    disc(hx, hy, r, 2);
    disc(hx - r * 0.25, hy - r * 0.25, r * 0.65, 3);
    setPx(hx - r * 0.4, hy + r * 0.4, 7);
    setPx(hx + r * 0.2, hy + r * 0.2, 2); // crater dot
    setPx(hx - 0.5, hy + 0.5, 6);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Three mini meteors streaking diagonally top-right -> bottom-left in staggered rhythm!
    const meteors = [
      { sx: 48, sy: 14, dx: -30, dy: 38, r: 4.5, tail: 22, off: 0.00 },
      { sx: 58, sy: 24, dx: -28, dy: 33, r: 4.0, tail: 20, off: 0.34 },
      { sx: 38, sy: 12, dx: -24, dy: 34, r: 3.6, tail: 18, off: 0.67 },
    ];

    for (let i = 0; i < meteors.length; i++) {
      const m = meteors[i];
      const mp = (u * 2 + m.off) % 1;
      if (mp < 0.80) {
        const k = mp / 0.80;
        const hx = m.sx + m.dx * k;
        const hy = m.sy + m.dy * k;
        drawMeteor(hx, hy, m.r, m.tail * (0.75 + k * 0.25), phase + i * 2);
      } else {
        // Impact orange spark scatter burst near bottom-left end!
        const sp = (mp - 0.80) / 0.20;
        const ix = m.sx + m.dx;
        const iy = m.sy + m.dy;
        disc(ix, iy, 3.2 * (1 - sp * 0.5), sp < 0.5 ? 7 : 5);
        for (let s = 0; s < 5; s++) {
          const a = -Math.PI + s * 0.78 + i;
          const d = 3.5 + sp * 7.5;
          setPx(ix + Math.cos(a) * d, iy + Math.sin(a) * d, sp < 0.5 ? 6 : 4);
        }
      }
    }

    // Scattered trailing orange ember sparks along the diagonal paths
    for (let i = 0; i < 6; i++) {
      const sp = (u * 3 + i * 0.17) % 1;
      setPx(54 - i * 5 - sp * 3, 18 + i * 6 + sp * 2, i % 2 ? 6 : 5);
    }

    // 1px dark burnt outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteorrain_16bit;
},
function(){
const crystalspike_16bit = (() => {
  // 水晶棘の噴出　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 14, 48],      // 1: deep plum-black outline
    [76, 30, 128],     // 2: dark amethyst shadow facet
    [136, 62, 206],    // 3: rich crystal violet
    [194, 124, 244],   // 4: translucent bright lilac
    [234, 198, 255],   // 5: pale gleaming facet
    [255, 255, 255],   // 6: crisp white glint / tip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function drawSpike(bx, by, h, hw, lean, flash) {
    const hi = Math.ceil(h);
    const tipH = h * 0.42;
    for (let j = 0; j <= hi; j++) {
      const y = by - j;
      const v = j / Math.max(1, h);
      const fromTop = hi - j;
      const taper = fromTop < tipH ? fromTop / Math.max(1, tipH) : 1.0 - (1 - v) * 0.12;
      const half = Math.max(0.5, hw * taper);
      const cx = bx + lean * v;
      const x0 = Math.round(cx - half);
      const x1 = Math.round(cx + half);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(0.5, half);
        let c;
        if (fromTop < 2 || x === x0) c = flash ? 6 : 5;
        else if (u < -0.25) c = flash && v > 0.45 ? 6 : 5;
        else if (u < 0.25) c = (((x + y) & 1) === 0 && v > 0.5) ? 4 : 3;
        else c = u > 0.65 ? 2 : 3;
        if (Math.abs(u + 0.18) < 0.16 && fromTop > 2) c = 6;
        if (Math.abs(u - 0.35) < 0.15 && fromTop > 2) c = 2;
        setPx(x, y, c);
      }
    }
    if (flash) {
      const tx = bx + lean, ty = by - h;
      for (let k = -4; k <= 4; k++) {
        setPx(tx + k, ty, Math.abs(k) <= 1 ? 6 : 5);
        setPx(tx, ty + k, Math.abs(k) <= 1 ? 6 : 5);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.40) % 1; // frame 0 shows spikes tall & gleaming!
    const surge = u < 0.26
      ? Math.sin((u / 0.26) * Math.PI * 0.5)
      : u < 0.72
        ? 1.0
        : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.38;
    const flashPeak = u >= 0.26 && u <= 0.62;
    grid.fill(0);

    const cx = 35.5;
    const baseY = 58.5;

    // Sharp purple crystal spike cluster erupting upward (tall center shoots first!)
    const spikes = [
      { ox: -18, oy: -2, h: 27, hw: 4.5, lean: -7.5, delay: 0.14 },
      { ox: 18,  oy: -2, h: 26, hw: 4.4, lean: 7.5,  delay: 0.14 },
      { ox: -9,  oy: -1, h: 35, hw: 5.2, lean: -4.2, delay: 0.06 },
      { ox: 9,   oy: -1, h: 34, hw: 5.1, lean: 4.2,  delay: 0.06 },
      { ox: 0,   oy: 0,  h: 47, hw: 6.4, lean: 0.0,  delay: 0.00 },
      { ox: -13, oy: 2,  h: 19, hw: 4.0, lean: -5.5, delay: 0.18 },
      { ox: 13,  oy: 2,  h: 18, hw: 3.9, lean: 5.2,  delay: 0.18 },
    ];

    for (let i = 0; i < spikes.length; i++) {
      const s = spikes[i];
      const st = Math.max(0.24, Math.min(1.0, surge * (1.06 - s.delay)));
      drawSpike(cx + s.ox, baseY + s.oy, s.h * st, s.hw, s.lean * st, i === 4 && flashPeak);
    }

    // Floating crystalline purple sparkles drifting off cluster
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const sx = cx + Math.sin(i * 2.0 + u * TAU) * 20;
      const sy = baseY - 12 - sp * 34;
      setPx(sx, sy, sp < 0.45 ? 6 : sp < 0.75 ? 5 : 4);
    }

    // 1px deep plum-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystalspike_16bit;
},
function(){
const whirlpoolwave_16bit = (() => {
  // 渦巻く水魔法　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 26, 52],      // 1: deep ocean-navy outline
    [18, 62, 134],     // 2: abyssal cobalt trough
    [34, 118, 206],    // 3: rich ocean blue
    [68, 178, 240],    // 4: vivid aqua current
    [144, 224, 255],   // 5: bright cyan crest
    [255, 255, 255],   // 6: pure white seafoam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 38.5;
    const rx = 27.0;
    const ry = 17.5;

    // Oblique swirling water disc vortex with layered spiral currents & white foam!
    for (let y = 16; y <= 60; y++) {
      for (let x = 6; x <= 65; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const r = Math.hypot(nx, ny);
        if (r > 1.0) continue;
        const a = Math.atan2(ny, nx);
        // 3 logarithmic spiral arms swirling inward smoothly!
        const sp = Math.sin(a * 3 + r * 9.5 - phase * 2);
        const sp2 = Math.cos(a * 3 + r * 9.5 - phase * 2);
        let c = 3;
        if (r < 0.22) c = 2; // dark sunken vortex eye
        else if (r > 0.90) c = sp > 0.1 ? 5 : 4;
        else if (sp > 0.62) c = 6; // bright white foam streak
        else if (sp > 0.25) c = 5;
        else if (sp > -0.15) c = 4;
        else if (sp < -0.60) c = 2;
        if (r < 0.30 && r > 0.18 && sp2 > 0.2) c = 6;
        setPx(x, y, c);
      }
    }

    // Raised crest splashes hopping off the outer spinning water rim!
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + phase * 0.5 * 2;
      const sx = cx + Math.cos(a) * (rx * 0.92);
      const sy = cy + Math.sin(a) * (ry * 0.92) - 2.5 - Math.abs(Math.sin(phase * 2 + k)) * 3.5;
      disc(sx, sy, 1.8, 4);
      setPx(sx, sy - 1, 6);
      setPx(sx + 1, sy - 2, 5);
    }

    // Tiny leaping droplets arching upward around the whirlpool
    for (let i = 0; i < 6; i++) {
      const dp = (u * 2 + i * 0.17) % 1;
      const a = i * (TAU / 6) + phase * 0.5;
      const r = 18 + dp * 9;
      const dx = cx + Math.cos(a) * r;
      const dy = cy + Math.sin(a) * r * 0.55 - Math.sin(dp * Math.PI) * 14;
      setPx(dx, dy, dp < 0.5 ? 6 : 5);
    }

    // 1px deep ocean-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whirlpoolwave_16bit;
},
function(){
const darkaura_16bit = (() => {
  // 暗黒の瘴気オーラ　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 8, 20],       // 1: pure abyss outline
    [28, 14, 48],      // 2: jet-black core miasma
    [62, 24, 102],     // 3: heavy deep purple
    [116, 48, 178],    // 4: vivid dark-aura violet
    [182, 98, 246],    // 5: bright crackling purple
    [244, 214, 255],   // 6: sharp electric spark white-lilac
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix] || (c === 2 && grid[iy * S + ix] === 0)) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawPlume(bx, by, h, baseW, sway, phase, bias) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = by - j;
      const x = bx + Math.sin(v * 5.2 - phase * 2) * sway * Math.pow(v, 0.85);
      const hw = baseW * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.35) continue;
      const xi = Math.ceil(hw);
      for (let dx = -xi; dx <= xi; dx++) {
        const d = Math.abs(dx) / Math.max(0.5, hw);
        const depth = (1 - d * 0.85) * (1 - v * 0.45) + bias;
        let c = 4;
        if (depth > 0.62) c = 2; // jet-black heavy heart!
        else if (depth > 0.36) c = 3;
        else if (d > 0.80 && v < 0.85) c = 5; // crackling bright violet rim
        const idx = Math.round(y) * S + Math.round(x + dx);
        if (Math.round(x + dx) >= 4 && Math.round(x + dx) < S - 4 && Math.round(y) >= 4 && Math.round(y) < S - 4) {
          if (c < grid[idx] || grid[idx] === 0 || (c === 5 && grid[idx] < 5 && d > 0.85)) grid[idx] = c;
        }
      }
    }
  }

  function bolt(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        disc(x, y, 0.85, 5);
        setPx(x, y, 6);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const step = (t / 3) | 0;
    grid.fill(0);

    const cx = 35.5;
    const baseY = 58.0;

    // Heavy billowing dark purple & black miasma flames roaring upward with sharp jagged tongues!
    drawPlume(cx - 17, baseY - 2, 23 + Math.sin(phase * 2 + 0.5) * 4, 6.2, -5.8, phase + 0.6, -0.06);
    drawPlume(cx + 17, baseY - 2, 24 + Math.cos(phase * 2 + 0.2) * 4, 6.2, 5.8, phase + 1.5, -0.06);
    drawPlume(cx - 9,  baseY,     35 + Math.sin(phase * 2 + 1.1) * 5, 8.2, -4.5, phase + 0.9, 0.04);
    drawPlume(cx + 9,  baseY,     37 + Math.cos(phase * 2 + 0.9) * 5, 8.0, 4.5, phase + 2.0, 0.04);
    drawPlume(cx,      baseY + 1, 50 + Math.sin(phase * 2) * 4, 10.5, 4.2, phase, 0.14);

    // Base pooling dark surge wave
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx / 21.5, dy / 4.8);
        if (d <= 1.0) {
          const px = Math.round(cx + dx), py = Math.round(baseY + dy);
          if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) {
            grid[py * S + px] = d < 0.55 ? 2 : d < 0.85 ? 3 : 4;
          }
        }
      }
    }

    // Two sharp small purple electric sparks crackling inside the dark aura!
    if ((step % 2) === 0 || (step % 3) === 0) {
      const lx = cx - 9 + (step % 3) * 2;
      const ly = 36 + (step % 2) * 4;
      bolt([[lx - 4, ly - 5], [lx + 2, ly - 1], [lx - 2, ly + 4], [lx + 4, ly + 8]]);
    }
    if ((step % 2) === 1 || (step % 4) === 0) {
      const rx = cx + 9 - (step % 3) * 2;
      const ry = 28 + (step % 2) * 6;
      bolt([[rx + 4, ry - 4], [rx - 2, ry], [rx + 3, ry + 5], [rx - 2, ry + 9]]);
    }

    // Drifting purple wisps peeling away above
    for (let i = 0; i < 6; i++) {
      const wp = (u * 2 + i * 0.17) % 1;
      const wx = cx + Math.sin(i * 2.2 + phase) * 14;
      const wy = 42 - wp * 30;
      setPx(wx, wy, wp < 0.45 ? 6 : 5);
    }

    // 1px pure abyss outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkaura_16bit;
},
function(){
const holyaura_16bit = (() => {
  // 祝福の黄金オーラ　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [66, 44, 18],      // 1: warm bronze outline
    [168, 120, 34],    // 2: antique gold base
    [228, 178, 56],    // 3: warm golden ribbon
    [252, 218, 102],   // 4: vivid radiant gold
    [255, 244, 178],   // 5: pale blessing cream
    [255, 255, 248],   // 6: pure white starlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function crossStar(cx, cy, len) {
    disc(cx, cy, 1.1, 6);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) < len * 0.45 ? 6 : 4;
      setPx(cx + k, cy, c);
      setPx(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const baseY = 58.0;

    // Gentle glowing golden base ring anchoring the rising aura
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const x = cx + Math.cos(a) * 23.0;
      const y = baseY + Math.sin(a) * 6.5;
      disc(x, y, 1.4, 2);
      setPx(x, y, Math.sin(a) > 0 ? 6 : 4);
    }

    // Soft tapered golden light ribbons ascending smoothly from the ring!
    const bands = [
      { ox: -16, w: 3.0, h: 32, off: 0.05 },
      { ox: -9,  w: 3.6, h: 42, off: 0.32 },
      { ox: -1,  w: 4.5, h: 48, off: 0.60 },
      { ox: 8,   w: 3.6, h: 41, off: 0.18 },
      { ox: 16,  w: 2.9, h: 33, off: 0.78 },
    ];
    for (let b = 0; b < bands.length; b++) {
      const bd = bands[b];
      const hi = Math.ceil(bd.h);
      for (let j = 0; j <= hi; j++) {
        const v = j / bd.h;
        const wave = Math.sin(v * 4.5 - phase * 2 + b * 1.1) * 1.6;
        const px = cx + bd.ox + wave;
        const py = baseY - j;
        const env = Math.sin(Math.pow(1 - v, 0.7) * Math.PI * 0.5);
        const pulse = 0.78 + 0.22 * Math.sin(v * 5.0 - phase * 2 + b);
        const hw = bd.w * env * pulse;
        if (hw < 0.42) continue;
        disc(px, py, hw, v > 0.6 ? 4 : 3);
        if (hw > 0.8) disc(px, py, hw * 0.66, 5);
        if (hw > 0.9 && v < 0.75) setPx(px, py, 6);
      }
    }

    // Twinkling large & small golden cross stars ascending gently upward!
    const stars = [
      { ox: -19, h: 38, len: 3, off: 0.12 },
      { ox: -7,  h: 46, len: 4, off: 0.44 },
      { ox: 4,   h: 49, len: 4, off: 0.70 },
      { ox: 16,  h: 40, len: 3, off: 0.25 },
      { ox: 11,  h: 44, len: 2, off: 0.88 },
      { ox: -12, h: 43, len: 2, off: 0.58 },
    ];
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sp = (u + s.off) % 1;
      const sx = cx + s.ox + Math.sin(sp * TAU + i) * 1.6;
      const sy = baseY - 2 - sp * s.h;
      const sz = Math.max(1, Math.round(s.len * Math.sin(sp * Math.PI)));
      crossStar(sx, sy, sz);
    }

    // 1px warm bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holyaura_16bit;
}
]);
