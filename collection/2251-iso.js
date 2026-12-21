window.pixelBatch("2251-iso",[
function(){
const auraflare_iso = (() => {
  // 闘気オーラ（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#300c12", // 1 K deep crimson-black outline
    "#76101a", // 2 dark ruby shadow flame
    "#ba1e1c", // 3 crimson mid flame
    "#ea4818", // 4 blazing scarlet-orange
    "#f88618", // 5 bright amber flame
    "#ffc630", // 6 vivid golden aura
    "#fff080", // 7 pale lemon core
    "#ffffe8", // 8 white-gold intense core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }
  function setMax(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) {
      const idx = yi * S + xi;
      if (c > grid[idx]) grid[idx] = c;
    }
  }

  function drawIsoDisc(cx, cy, rx, ry, phase, bias) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        const r = Math.hypot(nx, ny);
        if (r > 1.0) continue;
        const ang = Math.atan2(ny, nx);
        const ripple = Math.sin(ang * 5 - phase * 2) * 0.08;
        const heat = (1 - r * 0.88) + bias + ripple - nx * 0.10;
        let c = 2;
        if (heat > 0.80) c = 8;
        else if (heat > 0.65) c = 7;
        else if (heat > 0.50) c = 6;
        else if (heat > 0.36) c = 5;
        else if (heat > 0.22) c = 4;
        else if (heat > 0.08) c = 3;
        setMax(cx + dx, cy + dy, c);
      }
    }
  }

  function drawTongue(bx, by, h, bw, sway, phase, tierBias, maxOnly) {
    const hInt = Math.ceil(h);
    for (let j = 0; j <= hInt; j++) {
      const v = j / Math.max(1, h);
      const y = by - j;
      if (y < 4 || y >= S - 3) continue;
      const wave = Math.sin(v * 5.2 - phase * 2) * sway * Math.pow(v, 0.85)
        + Math.sin(v * 9.0 - phase * 3 + bx * 0.1) * sway * 0.22 * v;
      const taper = Math.pow(Math.max(0, 1 - v), 0.72) * (0.86 + 0.14 * Math.sin(v * 8.0 - phase * 2));
      const hw = bw * taper;
      if (hw < 0.35) continue;
      const cx = bx + wave;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        if (x < 3 || x >= S - 3) continue;
        const dn = (x - cx) / Math.max(0.5, hw);
        // Subtle top-left lighting across 3D flame tongue
        const lit = (1 - Math.abs(dn) * 0.85) * (1 - v * 0.66) + tierBias - dn * 0.10;
        let c = 2;
        if (lit > 0.84) c = 8;
        else if (lit > 0.68) c = 7;
        else if (lit > 0.54) c = 6;
        else if (lit > 0.40) c = 5;
        else if (lit > 0.26) c = 4;
        else if (lit > 0.13) c = 3;
        const idx = Math.round(y) * S + x;
        if (!maxOnly || c > grid[idx]) grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const baseY = 58.0;
    const ringRx = 22.0;
    const ringRy = 9.5; // 2:1 iso aspect

    // 1. Isometric glowing ground energy pool (outer crimson -> golden heart)
    drawIsoDisc(cx, baseY + 1, ringRx + 4.5, ringRy + 2.2, phase, -0.05);
    drawIsoDisc(cx, baseY, ringRx + 1.0, ringRy + 0.6, phase, 0.14);

    // 2. Back ring of roaring crimson outer flame tongues (depth-ordered behind core)
    const backFlames = [
      { ang: -Math.PI * 0.78, h: 32, w: 7.4, sw: -5.2, ph: 0.4, b: -0.08 },
      { ang: -Math.PI * 0.50, h: 42, w: 9.2, sw: 2.2,  ph: 1.1, b: -0.04 },
      { ang: -Math.PI * 0.22, h: 33, w: 7.4, sw: 5.2,  ph: 1.9, b: -0.08 },
      { ang: -Math.PI * 0.96, h: 24, w: 6.0, sw: -4.2, ph: 2.6, b: -0.10 },
      { ang: -Math.PI * 0.04, h: 25, w: 6.0, sw: 4.2,  ph: 3.3, b: -0.10 },
    ];
    for (const fl of backFlames) {
      const bx = cx + Math.cos(fl.ang) * ringRx * 0.92;
      const by = baseY + Math.sin(fl.ang) * ringRy * 0.92;
      const hh = fl.h + Math.sin(phase * 2 + fl.ph) * 4.5;
      drawTongue(bx, by, hh, fl.w, fl.sw, phase + fl.ph, fl.b, true);
    }

    // 3. Central soaring golden-white spear of ki rising from iso center
    drawTongue(cx - 5.5, baseY - 1, 44 + Math.sin(phase * 2 + 0.9) * 4.5, 9.5, -2.8, phase + 0.6, 0.16, true);
    drawTongue(cx + 5.5, baseY - 1, 42 + Math.cos(phase * 2 + 1.2) * 4.5, 9.2, 2.8, phase + 1.6, 0.14, true);
    drawTongue(cx, baseY + 1, 51 + Math.sin(phase * 2) * 3.5, 11.8, 2.4, phase, 0.28, true);

    // 4. Front half of isometric flame ring wrapping forward around base
    const frontFlames = [
      { ang: Math.PI * 0.85, h: 22, w: 6.0, sw: -3.8, ph: 0.7, b: 0.04 },
      { ang: Math.PI * 0.15, h: 23, w: 6.2, sw: 3.8,  ph: 2.1, b: 0.04 },
      { ang: Math.PI * 0.66, h: 26, w: 6.8, sw: -2.4, ph: 1.4, b: 0.16 },
      { ang: Math.PI * 0.34, h: 24, w: 6.6, sw: 2.4,  ph: 2.8, b: 0.16 },
      { ang: Math.PI * 0.50, h: 21, w: 7.4, sw: 1.8,  ph: 0.2, b: 0.26 },
    ];
    for (const fl of frontFlames) {
      const bx = cx + Math.cos(fl.ang) * (ringRx * 0.80);
      const by = baseY + Math.sin(fl.ang) * (ringRy * 0.82);
      const hh = fl.h + Math.cos(phase * 3 + fl.ph) * 3.4;
      drawTongue(bx, by, hh, fl.w, fl.sw, phase + fl.ph, fl.b, true);
    }

    // 5. Rising golden core highlight swirl at center base
    drawIsoDisc(cx, baseY + 1, 10.5, 4.5, phase, 0.42);

    // 6. Rising golden spark embers spiraling around the 3D iso cylinder
    const sparks = [
      { ang0: 0.2, sp: 1, off: 0.08, h: 46, r: 23 },
      { ang0: 1.1, sp: 2, off: 0.32, h: 48, r: 20 },
      { ang0: 2.3, sp: 1, off: 0.55, h: 44, r: 24 },
      { ang0: 3.4, sp: 2, off: 0.18, h: 40, r: 25 },
      { ang0: 4.5, sp: 1, off: 0.72, h: 42, r: 22 },
      { ang0: 5.2, sp: 2, off: 0.84, h: 50, r: 19 },
      { ang0: 0.8, sp: 1, off: 0.42, h: 46, r: 21 },
      { ang0: 3.9, sp: 1, off: 0.63, h: 38, r: 24 },
    ];
    for (const sk of sparks) {
      const u = ((t / N) * sk.sp + sk.off) % 1;
      const a = sk.ang0 + u * 2.2 + phase * 0.5;
      const r = sk.r * (1 - u * 0.22);
      const sx = cx + Math.cos(a) * r;
      const sy = baseY - 6 - u * sk.h + Math.sin(a) * 3.8;
      if (sy < 5 || sy > S - 5) continue;
      if (u < 0.48) {
        setPx(sx, sy, 8);
        setPx(sx, sy - 1, 6);
        setPx(sx, sy + 1, 5);
        setPx(sx - 1, sy, 6);
        setPx(sx + 1, sy, 6);
      } else if (u < 0.82) {
        setPx(sx, sy, 7);
        setPx(sx, sy - 1, 5);
      } else {
        setPx(sx, sy, 6);
      }
    }

    // 1px dark crimson outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return auraflare_iso;
},
function(){
const manacharge_iso = (() => {
  // 魔力充填（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#160e34", // 1 K deep indigo-violet outline
    "#341c80", // 2 deep violet shadow
    "#5834bc", // 3 rich royal purple
    "#8258e8", // 4 vivid amethyst
    "#3876ec", // 5 cobalt mana blue
    "#4cb4ff", // 6 bright azure mana
    "#9ce8ff", // 7 ice cyan sheen
    "#fafcff", // 8 dazzling pure white flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function plotBlob(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawRibbon(cx, phase, armOffset, frontHalf) {
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 bottom wide iso orbit -> 1 core
      const y = 63 - u * 31;
      const rx = 24.5 * Math.pow(1 - u, 0.72) + 3.0;
      const ry = rx * 0.44; // true 2:1 iso ellipse
      const ang = armOffset + u * Math.PI * 3.3 - phase * 2;
      const z = Math.sin(ang);
      if (frontHalf ? z < 0 : z >= 0) continue;
      const x = cx + Math.cos(ang) * rx;
      const yy = y + z * ry;
      const thick = (frontHalf ? 2.5 : 1.9) * (0.48 + 0.52 * Math.sin(u * Math.PI));
      const cOuter = frontHalf ? (u > 0.48 ? 5 : 3) : 2;
      const cInner = frontHalf ? (u > 0.58 ? 7 : 6) : 4;
      plotBlob(x, yy, thick, cOuter);
      if (thick > 1.2) plotBlob(x, yy - 0.6, thick * 0.55, cInner);
    }
  }

  function drawDiamond(cx, cy, rad, cMain, cCore) {
    const r = Math.max(1, Math.round(rad));
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= r) setPx(cx + dx, cy + dy, man <= r - 2 ? cCore : cMain);
      }
    }
  }

  function drawIsoBaseRing(cx, cy, rx, ry, frontHalf) {
    const steps = 100;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const x = cx + Math.cos(a) * rx;
      const y = cy + s * ry;
      plotBlob(x, y, frontHalf ? 2.0 : 1.5, frontHalf ? 5 : 2);
      plotBlob(x, y - 0.5, frontHalf ? 1.0 : 0.7, frontHalf ? 7 : 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const coreY = 30.0;
    const wave = 0.5 + 0.5 * Math.cos(phase - 0.2);
    const flash = Math.pow(Math.max(0, Math.sin(phase * 0.5 + 0.55)), 10);
    const coreR = 11.0 + wave * 3.6 + flash * 2.8;

    // 1. Back base vortex ring & back spiral arms
    drawIsoBaseRing(cx, 61.0, 23.0 + Math.sin(phase * 2) * 1.8, 9.8, false);
    drawRibbon(cx, phase, 0, false);
    drawRibbon(cx, phase, Math.PI, false);

    // 2. Back half of orbiting diamond motes
    const motes = [];
    for (let i = 0; i < 8; i++) {
      const u = (t / N + i / 8) % 1;
      const y = 63 - u * 35;
      const rx = 24.0 * Math.pow(1 - u, 0.65) + 4.2;
      const ang = i * 2.1 + u * TAU * 1.4 - phase;
      const z = Math.sin(ang);
      motes.push({
        x: cx + Math.cos(ang) * rx,
        y: y + z * rx * 0.44,
        z, u, i
      });
    }
    for (const m of motes) {
      if (m.z >= 0) continue;
      drawDiamond(m.x, m.y, m.u > 0.85 ? 1.8 : 2.8, 3, m.u > 0.5 ? 7 : 4);
    }

    // 3. Central 3D shaded glowing mana orb
    const ri = Math.ceil(coreR + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > coreR) continue;
        const n = d / coreR;
        const lit = -(dx * 0.48 + dy * 0.58) / coreR;
        let c = 5;
        if (flash > 0.45) {
          c = n < 0.72 ? 8 : (n < 0.88 ? 7 : 6);
        } else {
          if (n < 0.34 + wave * 0.08) c = 8;
          else if (n < 0.56) c = 7;
          else if (n < 0.76) c = 6;
          else if (lit > 0.14) c = 6;
          else if (n > 0.88 && lit < -0.1) c = 3;
          else c = 5;
          if (Math.hypot(dx + coreR * 0.34, dy + coreR * 0.36) < coreR * 0.24) c = 8;
        }
        setPx(cx + dx, coreY + dy, c);
      }
    }

    // Crisp axial + iso-diagonal flare spikes
    const spLen = Math.round(5 + wave * 5 + flash * 6);
    for (let k = 1; k <= spLen; k++) {
      const c = k <= spLen * 0.42 ? 8 : (k <= spLen * 0.75 ? 7 : 6);
      setPx(cx + coreR * 0.58 + k, coreY, c);
      setPx(cx - coreR * 0.58 - k, coreY, c);
      setPx(cx, coreY - coreR * 0.58 - k, c);
      setPx(cx, coreY + coreR * 0.58 + k, c);
    }

    // 4. Front spiral ribbons + front base ring
    drawIsoBaseRing(cx, 61.0, 23.0 + Math.sin(phase * 2) * 1.8, 9.8, true);
    drawRibbon(cx, phase, 0, true);
    drawRibbon(cx, phase, Math.PI, true);

    // 5. Front diamond mana motes
    for (const m of motes) {
      if (m.z < 0) continue;
      const sz = m.u > 0.85 ? 2.0 : (m.i % 2 === 0 ? 3.5 : 2.8);
      drawDiamond(m.x, m.y, sz, m.i % 2 === 0 ? 6 : 4, m.u > 0.5 ? 8 : 7);
    }

    // 1px deep indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manacharge_iso;
},
function(){
const buffup_iso = (() => {
  // 強化の光輪（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#46260c", // 1 K deep bronze-brown outline
    "#985610", // 2 dark amber shadow
    "#d68c16", // 3 rich antique gold
    "#f8c62c", // 4 vivid bright gold
    "#ffec72", // 5 pale lemon sheen
    "#ffffe4", // 6 crisp ivory-white gleam
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }
  function setMax(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) {
      const i = yi * S + xi;
      if (c > grid[i]) grid[i] = c;
    }
  }

  // Beveled 3D isometric torus halo with top sunlit rim & bronze underside
  function drawTorusHalf(cx, cy, rx, ry, thick, frontHalf, bright) {
    const steps = 160;
    const h = thick;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(a) * rx;
      const py = cy + s * ry;
      const ri = Math.ceil(h);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > h * h) continue;
          let c = frontHalf ? 4 : 3;
          if (dy < -0.6) c = bright ? 6 : 5;
          else if (dy > 0.45) c = 2;
          else if (bright && frontHalf) c = 5;
          else if (Math.cos(a) < -0.25 && dy <= 0) c = 5;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawStreak(x, yBot, len, w, bright) {
    for (let j = 0; j <= len; j++) {
      const u = j / Math.max(1, len);
      const y = yBot - j;
      if (y < 4 || y >= S - 3) continue;
      const env = Math.sin(u * Math.PI);
      const hw = w * env;
      if (hw < 0.35) continue;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const d = Math.abs(dx) / Math.max(0.5, hw);
        let c = 3;
        if (d < 0.38 && u > 0.22 && u < 0.85) c = 6;
        else if (d < 0.68 || bright > 0.5) c = 5;
        else c = 4;
        setMax(x + dx, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 39.5;
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 60.5 - u * 43;
      const rx = 21.5 + Math.sin(u * Math.PI) * 6.5;
      const ry = rx * 0.43; // crisp 2:1 iso ellipse
      const thick = u > 0.86 ? 1.5 : (u < 0.12 ? 1.7 : 2.3);
      rings.push({ y, rx, ry, thick, bright: u > 0.30 && u < 0.78 });
    }

    // Vertical upward buff streaks arranged around 3D cylinder
    const streaks = [
      { ang: -2.4, r: 22, off: 0.12, len: 34, w: 1.9 },
      { ang: -1.6, r: 20, off: 0.48, len: 42, w: 2.3 },
      { ang: -0.7, r: 22, off: 0.25, len: 38, w: 2.1 },
      { ang: 2.3,  r: 18, off: 0.72, len: 36, w: 2.1 },
      { ang: 1.5,  r: 10, off: 0.35, len: 48, w: 2.8 },
      { ang: 0.7,  r: 19, off: 0.60, len: 33, w: 1.9 },
    ];

    // 1. Back streaks + back halves of rising golden halos
    for (const st of streaks) {
      if (Math.sin(st.ang) >= 0) continue;
      const u = (t / N + st.off) % 1;
      const sx = cx + Math.cos(st.ang) * st.r;
      drawStreak(sx, 62 - u * 16, st.len * (0.78 + 0.22 * Math.sin(u * Math.PI)), st.w, Math.sin(u * Math.PI));
    }
    for (const r of rings) drawTorusHalf(cx, r.y, r.rx, r.ry, r.thick, false, r.bright);

    // 2. Center & front vertical light streaks piercing inside the rings
    for (const st of streaks) {
      if (Math.sin(st.ang) < 0) continue;
      const u = (t / N + st.off) % 1;
      const sx = cx + Math.cos(st.ang) * st.r;
      drawStreak(sx, 64 - u * 16, st.len * (0.78 + 0.22 * Math.sin(u * Math.PI)), st.w, Math.sin(u * Math.PI));
    }

    // 3. Front halves of the 3 rising beveled halos (dark seam below for crisp separation)
    for (const r of rings) {
      const steps = 120;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI;
        const px = Math.round(cx + Math.cos(a) * r.rx);
        const py = Math.round(r.y + Math.sin(a) * r.ry + r.thick + 0.8);
        if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2 && grid[py * S + px] >= 4) {
          grid[py * S + px] = 2;
        }
      }
      drawTorusHalf(cx, r.y, r.rx, r.ry, r.thick, true, r.bright);
    }

    // 4. Tiny upward-popping golden light motes orbiting around the cylinder
    const motes = [
      { ox: -25, off: 0.05 }, { ox: -15, off: 0.52 },
      { ox: -5,  off: 0.28 }, { ox: 7,   off: 0.78 },
      { ox: 17,  off: 0.16 }, { ox: 26,  off: 0.62 },
    ];
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const mx = cx + m.ox;
      const my = 60 - u * 48;
      if (my < 6 || my > S - 5) continue;
      if (u < 0.88) {
        setPx(mx, my, 6);
        setPx(mx, my - 1, 5);
        setPx(mx, my + 1, 4);
        if (u > 0.2 && u < 0.7) {
          setPx(mx - 1, my, 5);
          setPx(mx + 1, my, 5);
          setPx(mx, my + 2, 3);
        }
      } else {
        setPx(mx, my, 5);
      }
    }

    // 1px deep bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return buffup_iso;
},
function(){
const debuffdown_iso = (() => {
  // 弱体の暗雲（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#160c22", // 1 K near-black plum outline
    "#301c46", // 2 deep gloomy violet
    "#4c3068", // 3 muted plum mid
    "#6c4e84", // 4 dusty slate-purple
    "#8e72a2", // 5 dull lavender rim
    "#b098c2", // 6 pale muted mist highlight
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    const steps = 150;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(a) * rx;
      const py = cy + s * ry;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > thick * thick) continue;
          let c = frontHalf ? 3 : 2;
          if (dy < -0.5) c = frontHalf ? 5 : 4;
          else if (dy > 0.7) c = 2;
          else if (Math.cos(a) < -0.3 && frontHalf) c = 4;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawSphereWisp(cx, cy, rx, ry, bias) {
    const mx = Math.ceil(rx + 1), my = Math.ceil(ry + 1);
    for (let dy = -my; dy <= my; dy++) {
      for (let dx = -mx; dx <= mx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const lit = -(dx / rx * 0.50 + dy / ry * 0.68) + bias;
        let c = 4;
        if (lit > 0.32) c = 6;
        else if (lit > 0.02) c = 5;
        else if (lit > -0.35) c = 4;
        else c = 3;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawHeavyMote(x, y, sz) {
    setPx(x, y, 5);
    setPx(x, y + 1, 4);
    setPx(x, y + 2, 2);
    if (sz >= 2) {
      setPx(x - 1, y, 4);
      setPx(x + 1, y, 3);
      setPx(x, y - 1, 4);
      setPx(x, y - 2, 3);
    }
    if (sz >= 3) {
      setPx(x - 1, y - 1, 5);
      setPx(x + 1, y - 1, 3);
      setPx(x, y - 3, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const u = (t / N + i / 3) % 1;
      const y = 20.0 + u * 41.0;
      const rx = 25.5 - u * 9.5;
      const ry = rx * 0.43; // 2:1 iso ellipse narrowing downward
      const thick = u > 0.86 ? 1.5 : 2.3;
      rings.push({ y, rx, ry, thick });
    }

    // 1. Back halves of sinking dark-purple iso rings
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, false);

    // 2. Heavy volumetric dark cloud wisps arranged in 3D iso cluster
    const wisps = [
      { ox: -16, oy: 28, rx: 9.0, ry: 5.5, ph: 0.2, b: -0.1 },
      { ox: 14,  oy: 34, rx: 9.6, ry: 5.8, ph: 1.8, b: -0.2 },
      { ox: -4,  oy: 44, rx: 10.8, ry: 6.2, ph: 3.1, b: 0.05 },
      { ox: 15,  oy: 51, rx: 7.4, ry: 4.5, ph: 4.5, b: -0.15 },
      { ox: -17, oy: 52, rx: 7.2, ry: 4.4, ph: 5.2, b: -0.05 },
      { ox: 2,   oy: 30, rx: 8.5, ry: 5.2, ph: 2.4, b: 0.1 },
    ];
    for (const w of wisps) {
      const dx = Math.sin(phase + w.ph) * 2.5;
      const dy = Math.cos(phase + w.ph) * 1.8;
      const br = 0.88 + 0.14 * Math.sin(phase * 2 + w.ph);
      drawSphereWisp(cx + w.ox + dx, w.oy + dy, w.rx * br, w.ry * br, w.b);
    }

    // 3. Heavy sinking gray-purple droplets around iso cylinder
    const motes = [
      { ang: 0.4,  r: 22, off: 0.05, sz: 2 },
      { ang: 1.4,  r: 18, off: 0.38, sz: 3 },
      { ang: 2.5,  r: 20, off: 0.14, sz: 3 },
      { ang: 3.5,  r: 23, off: 0.62, sz: 2 },
      { ang: 4.6,  r: 19, off: 0.26, sz: 3 },
      { ang: 5.6,  r: 24, off: 0.78, sz: 2 },
      { ang: 0.9,  r: 13, off: 0.70, sz: 2 },
    ];
    for (const m of motes) {
      const u = (t / N + m.off) % 1;
      const rx = m.r * (1 - u * 0.25);
      const my = 15 + u * 48 + Math.sin(m.ang) * 4.5;
      const mx = cx + Math.cos(m.ang) * rx;
      drawHeavyMote(mx, my, u > 0.8 ? 1 : m.sz);
    }

    // 4. Front halves of sinking dark halos overlapping cloud & droplets
    for (const r of rings) drawRingHalf(cx, r.y, r.rx, r.ry, r.thick, true);

    // 1px near-black plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return debuffdown_iso;
},
function(){
const reviveglow_iso = (() => {
  // 蘇生の光（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#6a4a1c", // 1 K warm antique bronze outline
    "#c29842", // 2 warm golden edge band
    "#eece72", // 3 pale honey gold
    "#fcecb2", // 4 soft cream glow
    "#fffce8", // 5 sunlit ivory
    "#ffffff", // 6 pure white center
    "#bacae0", // 7 feather cool soft shadow
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    const steps = 150;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(a) * rx;
      const py = cy + s * ry;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > thick * thick) continue;
          let c = frontHalf ? 4 : 3;
          if (dy < -0.4) c = 6;
          else if (dy > 0.7) c = 2;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawFeather(cx, cy, flip, tilt) {
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    const pts = [
      [0, -3, 6], [0, -2, 6], [flip, -2, 7],
      [-flip, -1, 7], [0, -1, 6], [flip, -1, 7],
      [-flip, 0, 7], [0, 0, 6], [flip, 0, 2],
      [0, 1, 7], [-flip, 1, 7],
      [0, 2, 2], [0, 3, 2],
    ];
    for (const [lx, ly, col] of pts) {
      setPx(cx + lx * cT - ly * sT, cy + lx * sT + ly * cT, col);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const pulse = 0.5 + 0.5 * Math.sin(phase);
    const baseY = 61.5;

    // 1. Isometric glowing base disc pool
    const baseRx = 26.0 + pulse * 1.5;
    const baseRy = baseRx * 0.42;
    for (let dy = -Math.ceil(baseRy); dy <= Math.ceil(baseRy); dy++) {
      for (let dx = -Math.ceil(baseRx); dx <= Math.ceil(baseRx); dx++) {
        const d = Math.hypot(dx / baseRx, dy / baseRy);
        if (d > 1.0) continue;
        let c = 2;
        if (d < 0.45) c = 6;
        else if (d < 0.68) c = 5;
        else if (d < 0.85) c = 4;
        else c = 3;
        setPx(cx + dx, baseY + dy, c);
      }
    }

    // 2. Back halves of two gentle rising golden halos
    const r1u = (t / N) % 1;
    const r2u = (t / N + 0.5) % 1;
    const r1y = 60 - r1u * 44;
    const r2y = 60 - r2u * 44;
    const r1x = 22.0 + r1u * 5.0;
    const r2x = 22.0 + r2u * 5.0;
    drawRingHalf(cx, r1y, r1x, r1x * 0.42, 1.9, false);
    drawRingHalf(cx, r2y, r2x, r2x * 0.42, 1.9, false);

    // 3. Soft 3D cylindrical white-gold light pillar with rounded iso top & base curves
    const topY = 12;
    for (let y = topY; y <= baseY + 3; y++) {
      const u = (baseY + 3 - y) / (baseY + 3 - topY);
      const baseFlare = Math.pow(Math.max(0, 1 - u), 1.8) * 5.5;
      const topFlare = Math.pow(u, 3.0) * 3.0;
      const hw = 13.0 + baseFlare + topFlare + Math.sin(phase + u * 2.5) * 1.1;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dn = (x - cx) / Math.max(1, hw);
        const d = Math.abs(dn);
        if (y > baseY - 2 && Math.hypot(dn, (y - baseY) / (hw * 0.42)) > 1.0) continue;
        let c = 2;
        const shift = dn * 0.14;
        if (d + shift < 0.36 - u * 0.08 + pulse * 0.08) c = 6;
        else if (d + shift < 0.62) c = 5;
        else if (d + shift < 0.80) c = 4;
        else if (d < 0.92) c = 3;
        else c = 2;
        setPx(x, y, c);
      }
    }
    // Elliptical glowing iso top cap
    const capRx = 15.8 + Math.sin(phase + 2.5) * 1.0;
    const capRy = capRx * 0.42;
    for (let dy = -Math.ceil(capRy); dy <= Math.ceil(capRy); dy++) {
      for (let dx = -Math.ceil(capRx); dx <= Math.ceil(capRx); dx++) {
        const d = Math.hypot(dx / capRx, dy / capRy);
        if (d > 1.0) continue;
        setPx(cx + dx, topY + dy, d < 0.58 ? 6 : (d < 0.84 ? 5 : 4));
      }
    }

    // Subtle rising shimmer arcs on the cylinder front
    for (let b = 0; b < 3; b++) {
      const bu = (t / N + b / 3) % 1;
      const by = 57 - bu * 43;
      const brx = 13.5 + Math.pow(1 - bu, 1.8) * 4;
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI;
        const px = cx + Math.cos(a) * brx;
        const py = by + Math.sin(a) * (brx * 0.36);
        setPx(px, py, Math.abs(Math.cos(a)) < 0.72 ? 6 : 4);
      }
    }

    // 4. Floating white feather particles spiraling gently upward
    const feathers = [
      { ox: -12, off: 0.05, flip: 1 },
      { ox: 10,  off: 0.36, flip: -1 },
      { ox: -2,  off: 0.68, flip: 1 },
      { ox: 14,  off: 0.82, flip: -1 },
      { ox: -15, off: 0.52, flip: 1 },
      { ox: 5,   off: 0.20, flip: -1 },
    ];
    for (const f of feathers) {
      const u = (t / N + f.off) % 1;
      const fy = 58 - u * 44;
      const sway = Math.sin(u * TAU * 2 + f.off * 5) * 4.2;
      const tilt = Math.cos(u * TAU * 2 + f.off * 5) * 0.35;
      drawFeather(cx + f.ox + sway, fy, f.flip, tilt);
    }

    // 5. Front halves of the two rising golden halos
    drawRingHalf(cx, r1y, r1x, r1x * 0.42, 1.9, true);
    drawRingHalf(cx, r2y, r2x, r2x * 0.42, 1.9, true);

    // 1px warm bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reviveglow_iso;
},
function(){
const smokebomb_iso = (() => {
  // 煙幕の爆発（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#202230", // 1 K crisp dark slate-navy outline
    "#424658", // 2 deep charcoal smoke shadow
    "#6c7286", // 3 mid dark gray smoke
    "#a4aabc", // 4 soft cool gray body
    "#dee2ee", // 5 bright silver-white puff
    "#ffffff", // 6 pure white sunlit puff crown
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawPuff(cx, cy, r, shadeBias) {
    if (r < 1.3) return;
    const ri = Math.ceil(r + 1);
    const x0 = Math.max(3, Math.floor(cx - ri));
    const x1 = Math.min(S - 4, Math.ceil(cx + ri));
    const y0 = Math.max(3, Math.floor(cy - ri));
    const y1 = Math.min(S - 4, Math.ceil(cy + ri));
    // Crisp dark overlap contour rim on brighter puffs behind
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 0.85 || d <= r - 0.15) continue;
        const idx = y * S + x;
        if (grid[idx] >= 4 && shadeBias >= -0.05) grid[idx] = 2;
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) continue;
        const nx = (x - cx) / r, ny = (y - cy) / r;
        const lit = -(nx * 0.55 + ny * 0.72) + shadeBias;
        let c = 4;
        if (lit > 0.42) c = 6;
        else if (lit > 0.08) c = 5;
        else if (lit > -0.28) c = 4;
        else if (lit > -0.60) c = 3;
        else c = 2;
        if (d > r - 1.1 && lit < -0.25) c = 2;
        grid[y * S + x] = c;
      }
    }
  }

  // 3D isometric billowing cluster: (x, y, z) projected to 2:1 iso view
  const PUFFS = [
    // Low base puffs spread on iso ground ellipse
    { x: -17, y: 10, z: -8,  r: 11.2, s: -0.20 },
    { x: 16,  y: 11, z: -9,  r: 10.6, s: -0.28 },
    { x: -3,  y: 16, z: -10, r: 10.5, s: -0.32 },
    { x: -19, y: -3, z: -2,  r: 10.8, s: 0.05 },
    { x: 18,  y: -2, z: -2,  r: 10.2, s: -0.08 },
    // Mid billowing layer
    { x: -12, y: 2,  z: 8,   r: 11.8, s: 0.14 },
    { x: 11,  y: 4,  z: 7,   r: 11.2, s: 0.04 },
    { x: -1,  y: -11, z: 6,  r: 11.8, s: 0.22 },
    { x: 14,  y: -10, z: 4,  r: 9.2,  s: 0.12 },
    { x: -14, y: -11, z: 5,  r: 9.4,  s: 0.20 },
    // High sunlit dome puff crown + dense core puffs (clearly distinct from hollow vanishpoof ring!)
    { x: -4,  y: -2, z: 18,  r: 12.2, s: 0.30 },
    { x: 6,   y: -6, z: 16,  r: 10.6, s: 0.24 },
    { x: -1,  y: 5,  z: 7,   r: 12.6, s: 0.16 },
    { x: 6,   y: 8,  z: 2,   r: 10.8, s: 0.05 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.08) % 1;
    grid.fill(0);

    const cx = 39.5;
    const cy = 44.5;
    const swell = Math.sin(u * Math.PI);
    const spread = 0.78 + swell * 0.26;
    const cFade = u < 0.34 ? 1.0 : (u < 0.70 ? Math.max(0.58, 1.0 - (u - 0.34) * 1.1) : 0.60 + (u - 0.70) * 1.3);

    // Depth sort back-to-front by (y + z * 0.2)
    const list = PUFFS.map((p, i) => {
      const lift = p.z * (0.78 + swell * 0.28);
      const sx = cx + p.x * spread;
      const sy = cy + p.y * 0.56 * spread - lift;
      const isCenter = Math.abs(p.x) < 6 && Math.abs(p.y) < 5;
      const rad = p.r * (0.78 + 0.24 * Math.sin(u * Math.PI * 1.15 + i * 0.35)) * (isCenter ? cFade : 1.0);
      return { sx, sy, rad, s: p.s, depth: p.y + p.z * 0.15 };
    });
    list.sort((a, b) => a.depth - b.depth);

    for (const p of list) {
      drawPuff(p.sx, p.sy, p.rad, p.s);
    }

    // 1px dark slate-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smokebomb_iso;
},
function(){
const guardspark_iso = (() => {
  // 防御の火花（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#141a36", // 1 K crisp dark navy outline
    "#2252b2", // 2 deep cobalt barrier outer
    "#4498f0", // 3 azure guard arc
    "#98e0ff", // 4 icy pale cyan sheen
    "#ffffff", // 5 pure white impact core
    "#b06210", // 6 amber spark shade
    "#f4b222", // 7 golden yellow spark
    "#ffec5c", // 8 vivid yellow flash spark
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawLine(x0, y0, x1, y1, thick, cOut, cIn) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      const r = thick * (1 - u * 0.42);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(x + dx, y + dy, d <= r * 0.48 && u < 0.72 ? cIn : cOut);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.14) % 1;
    grid.fill(0);

    const hit = u < 0.78 ? Math.sin(Math.pow(u / 0.78, 0.72) * Math.PI) : 0.0;
    const thick = 3.2 + hit * 3.8;
    const cy = 40.0;
    const cx = 62.0 - hit * 2.0; // center of curvature behind barrier on right
    const arcR = 28.0 + (1 - hit) * 1.5;
    const halfV = 0.80 + hit * 0.24;

    // 1. Back/thick extruded 3D isometric energy barrier shell (curved along iso depth!)
    const steps = 160;
    for (let depth = 7; depth >= 0; depth--) {
      const ox = depth * 0.9;
      const oy = depth * 0.42;
      for (let i = 0; i <= steps; i++) {
        const uu = i / steps;
        const ang = Math.PI + (uu - 0.5) * 2 * halfV;
        const env = Math.sin(uu * Math.PI);
        const hw = thick * Math.pow(env, 0.65);
        if (hw < 0.4) continue;
        const px = cx + Math.cos(ang) * arcR + ox;
        const py = cy + Math.sin(ang) * (arcR * 0.92) + oy;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        for (let s = -hw; s <= hw; s += 0.45) {
          const d = Math.abs(s) / hw;
          let c = 2;
          if (depth > 0) {
            c = depth <= 2 ? 3 : 2;
          } else {
            if (d < 0.34 && (hit > 0.25 || env > 0.65)) c = 5;
            else if (d < 0.66) c = 4;
            else if (s < 0) c = 3;
            else c = 2;
          }
          setPx(px + nx * s, py + ny * s, c);
        }
      }
    }

    // 2. Sharp incoming deflection diamond flash on outer left curve
    const ix = cx - arcR - 1.5;
    const iy = cy;
    const starR = 4.6 + hit * 4.4;
    for (let dy = -Math.ceil(starR); dy <= Math.ceil(starR); dy++) {
      for (let dx = -Math.ceil(starR); dx <= Math.ceil(starR); dx++) {
        const man = Math.abs(dx) * 1.1 + Math.abs(dy) * 0.65;
        if (man <= starR) {
          setPx(ix + dx, iy + dy, man < starR * 0.45 ? 5 : (man < starR * 0.78 ? 4 : 3));
        }
      }
    }

    // 3. Long razor-sharp yellow sparks bursting in 3D up, down, and iso-diagonal
    const sparks = [
      { vx: 0.48,  vy: -1.00, len: 14, start: 0.00 },
      { vx: -0.35, vy: -0.94, len: 12, start: 0.05 },
      { vx: 0.88,  vy: -0.64, len: 13, start: 0.08 },
      { vx: 0.42,  vy: 1.00,  len: 14, start: 0.02 },
      { vx: -0.34, vy: 0.94,  len: 12, start: 0.06 },
      { vx: 0.90,  vy: 0.60,  len: 13, start: 0.10 },
      { vx: 0.98,  vy: -0.22, len: 10, start: 0.12 },
      { vx: 0.96,  vy: 0.24,  len: 10, start: 0.14 },
    ];
    for (const sp of sparks) {
      const su = (u - sp.start + 1) % 1;
      if (su > 0.66) continue;
      const p = su / 0.66;
      const d0 = 4 + p * 20;
      const d1 = d0 + sp.len * (1 - p * 0.56);
      drawLine(ix + sp.vx * d0, iy + sp.vy * d0, ix + sp.vx * d1, iy + sp.vy * d1,
        p < 0.45 ? 1.30 : 0.95, p > 0.45 ? 7 : 8, 5);
    }

    // Incoming iso-angled strike streak from lower-left
    if (u < 0.36) {
      const lu = u / 0.36;
      const tx0 = Math.round(9 + lu * 8);
      const tx1 = Math.round(ix - 3);
      if (tx1 > tx0) drawLine(tx0, iy + (tx1 - tx0) * 0.28, tx1, iy, 1.9 * (1 - lu * 0.4), 7, 5);
    } else if (u > 0.72) {
      setPx(ix - 4, iy - 13, 8);
      setPx(ix + 12, iy + 15, 8);
    }

    // 1px deep navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guardspark_iso;
},
function(){
const parryflash_iso = (() => {
  // パリィ閃光（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#44260c", // 1 K deep bronze-brown outline
    "#a86212", // 2 dark amber edge
    "#e8a61e", // 3 rich golden ray
    "#ffe05a", // 4 vivid bright gold
    "#fffff0", // 5 pure dazzling white core
    "#183e94", // 6 deep royal blue parry ring
    "#3486f0", // 7 bright cobalt blue ring
    "#98e2ff", // 8 icy cyan ring glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawBlueRingHalf(cx, cy, rx, ry, thick, frontHalf) {
    const steps = 150;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (frontHalf ? s < 0 : s >= 0) continue;
      const px = cx + Math.cos(a) * rx;
      const py = cy + s * ry;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const c = dy < -0.5 ? 8 : (frontHalf ? 7 : 6);
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawFacetedRay(cx, cy, dx, dy, len, baseW, brightSide) {
    const dist = Math.hypot(dx, dy);
    const ux = dx / dist, uy = dy / dist;
    const nx = -uy, ny = ux;
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const hw = baseW * Math.pow(Math.max(0, 1 - u), 1.38);
      if (hw < 0.25) continue;
      const px = cx + ux * (u * len);
      const py = cy + uy * (u * len);
      for (let s = -hw; s <= hw; s += 0.45) {
        const edge = Math.abs(s) / hw;
        const side = s * brightSide;
        let c = 3;
        if (edge < 0.40 && u < 0.85) c = 5;
        else if (side <= 0 && edge < 0.82) c = 4;
        else if (u > 0.72 || edge > 0.75) c = 2;
        setPx(px + nx * s, py + ny * s, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.28) % 1;
    grid.fill(0);

    const cx = 39.5;
    const cy = 39.5;

    let rayLen, rayW, diagLen;
    if (u < 0.26) {
      const p = u / 0.26;
      rayLen = 17 + p * 15.5;
      rayW = 3.8 + p * 3.0;
      diagLen = 8 + p * 6.0;
    } else if (u < 0.82) {
      const p = (u - 0.26) / 0.56;
      rayLen = 32.5 - p * 4.5;
      rayW = 6.8 * (1 - p * 0.70);
      diagLen = 14.0 * (1 - p * 0.80);
    } else {
      const p = (u - 0.82) / 0.18;
      rayLen = 14 + p * 3.5;
      rayW = 2.0 + p * 1.8;
      diagLen = 5 + p * 2.5;
    }

    // 1. Back half of expanding 2:1 isometric blue parry ring
    let showRing = u < 0.65;
    let ringRx = 0, ringThick = 0;
    if (showRing) {
      const ru = u / 0.65;
      ringRx = 9.0 + Math.pow(ru, 0.72) * 18.0;
      ringThick = 2.6 * (1 - ru * 0.50);
      drawBlueRingHalf(cx, cy, ringRx, ringRx * 0.44, ringThick, false);
    }

    // 2. Crisp 3D axial starburst cross (vertical spire + isometric tilted horizontal cross!)
    drawFacetedRay(cx, cy, 0, -1, rayLen, rayW, -1); // up
    drawFacetedRay(cx, cy, 0, 1, rayLen, rayW, -1);  // down
    drawFacetedRay(cx, cy, -1, -0.22, rayLen * 0.96, rayW * 0.92, -1); // iso left-back
    drawFacetedRay(cx, cy, 1, 0.22, rayLen * 0.96, rayW * 0.92, 1);    // iso right-front
    // Shorter crisp depth rays perpendicular in iso plane
    if (diagLen > 1.5) {
      drawFacetedRay(cx, cy, 0.88, -0.45, diagLen, rayW * 0.45, -1);
      drawFacetedRay(cx, cy, -0.88, 0.45, diagLen, rayW * 0.45, 1);
    }

    // 3. Re-anchor blazing white faceted diamond core
    const coreR = Math.max(2.6, rayW * 0.90);
    for (let dy = -Math.ceil(coreR); dy <= Math.ceil(coreR); dy++) {
      for (let dx = -Math.ceil(coreR); dx <= Math.ceil(coreR); dx++) {
        if (Math.hypot(dx, dy) <= coreR) setPx(cx + dx, cy + dy, 5);
      }
    }

    // 4. Front half of isometric blue shockwave ring wrapping in front!
    if (showRing) {
      drawBlueRingHalf(cx, cy, ringRx, ringRx * 0.44, ringThick, true);
    }

    // 1px deep bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parryflash_iso;
},
function(){
const critflash_iso = (() => {
  // 会心の閃光（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#340a10", // 1 K crisp dark crimson-black outline
    "#881218", // 2 deep scarlet edge / extrusion
    "#d0261c", // 3 fiery crimson
    "#f4661a", // 4 blazing orange-red
    "#ffbc2a", // 5 bright rich gold
    "#fff294", // 6 pale lemon core
    "#fffff5", // 7 pure dazzling white center
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function drawSpark(x0, y0, ang, len, cOut, cIn) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i <= len; i++) {
      const px = x0 + c * i, py = y0 + s * i;
      setPx(px, py, i < len * 0.45 ? cIn : cOut);
      if (i > 0 && i < len * 0.65) {
        setPx(px - s * 0.8, py + c * 0.8, cOut);
        setPx(px + s * 0.8, py - c * 0.8, cOut);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 38.5;
    const cy = 38.5;
    const beat = 0.5 + 0.5 * Math.cos(phase * 2);
    const outerMajor = 27.5 + beat * 4.5;
    const outerMinor = 21.0 + (1 - beat) * 4.2;
    const innerR = 8.4 + beat * 1.6;
    const rot = Math.sin(phase) * 0.08;

    // Project 8-point starburst in slight 3/4 isometric tilt
    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = (k % 2 === 1) ? innerR : ((k % 4 === 0) ? outerMajor : outerMinor);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      pts.push([cx + px * 0.94 - py * 0.14, cy + py * 0.88 + px * 0.10]);
    }

    // 1. Red flying sparks erupting outward in 8 isometric directions
    for (let s = 0; s < 8; s++) {
      const u = (t / N + (s % 2) * 0.35 + s * 0.07) % 1;
      if (u > 0.72) continue;
      const p = u / 0.72;
      const ang = (s * TAU) / 8 + Math.PI / 8 + (s % 2 === 0 ? 0.12 : -0.12);
      const startR = 16.0 + p * 12.5;
      const len = 5.4 * (1 - p * 0.55);
      const sx = cx + Math.cos(ang) * startR * 0.94;
      const sy = cy + Math.sin(ang) * startR * 0.88;
      drawSpark(sx, sy, ang, len, 3, p < 0.4 ? 5 : 4);
    }

    // 2. Extruded 3D thickness wall behind starburst (lower-right iso depth!)
    const rMax = Math.ceil(Math.max(outerMajor, outerMinor) + 5);
    for (let d = 3; d >= 1; d--) {
      const ox = d * 0.9;
      const oy = d * 0.75;
      for (let dy = -rMax; dy <= rMax; dy++) {
        for (let dx = -rMax; dx <= rMax; dx++) {
          if (insidePoly(cx + dx - ox, cy + dy - oy, pts)) {
            setPx(cx + dx, cy + dy, d > 1 ? 2 : 3);
          }
        }
      }
    }

    // 3. Faceted front 8-point starburst shaded bright top-left -> crimson lower-right
    for (let dy = -rMax; dy <= rMax; dy++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const px = cx + dx, py = cy + dy;
        if (!insidePoly(px, py, pts)) continue;
        const d = Math.hypot(dx, dy);
        const relA = Math.atan2(dy, dx) - rot;
        const norm = (((relA % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4));
        const rayEdge = Math.abs(norm - Math.PI / 8) / (Math.PI / 8);
        const n = d / outerMajor;
        let c = 3;
        if (d < innerR * 0.85 + beat * 1.4) c = 7;
        else if (d < innerR * 1.38 || (n < 0.62 && rayEdge > 0.72)) c = 6;
        else if (n < 0.56 || rayEdge > 0.64) c = 5;
        else if (n < 0.74) c = 4;
        else if (n < 0.90) c = 3;
        else c = 2;
        if (dx + dy > 16 && c > 2) c--;
        setPx(px, py, c);
      }
    }

    // 4. Blazing white faceted diamond center
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 5) setPx(cx + dx, cy + dy, 7);
      }
    }

    // 1px dark crimson-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return critflash_iso;
},
function(){
const vanishpoof_iso = (() => {
  // 消失の煙輪（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#2a2e44", // 1 K crisp slate-indigo outline
    "#768098", // 2 cool gray puff underside
    "#b2bcd0", // 3 soft silver puff mid
    "#e4eaf6", // 4 off-white puff body
    "#ffffff", // 5 pure white puff highlight
    "#a86612", // 6 amber star edge
    "#f8c62e", // 7 golden star body
    "#fff49c", // 8 bright lemon star sparkle
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawPuff(cx, cy, r) {
    if (r < 1.2) return;
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.7 || d <= r - 0.2) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) {
          if (grid[iy * S + ix] >= 4) grid[iy * S + ix] = 2;
        }
      }
    }
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.50 + ny * 0.72);
        let c = 4;
        if (lit > 0.28) c = 5;
        else if (lit > -0.18) c = 4;
        else if (lit > -0.56) c = 3;
        else c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawStarSpark(cx, cy, arm) {
    if (arm < 1) return;
    setPx(cx, cy, 5);
    const aInt = Math.round(arm);
    for (let i = 1; i <= aInt; i++) {
      const col = i === 1 ? 8 : (i < aInt ? 7 : 6);
      setPx(cx + i, cy, col);
      setPx(cx - i, cy, col);
      setPx(cx, cy + i, col);
      setPx(cx, cy - i, col);
    }
    if (arm >= 2.8) {
      setPx(cx - 1, cy - 1, 7);
      setPx(cx + 1, cy - 1, 7);
      setPx(cx - 1, cy + 1, 7);
      setPx(cx + 1, cy + 1, 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.44) % 1;
    grid.fill(0);

    const cx = 39.5;
    const cy = 41.0;

    // Gather puffs with isometric depth ordering so front puffs overlap stars cleanly
    const backPuffs = [];
    const frontPuffs = [];

    if (u < 0.24) {
      const p = u / 0.24;
      backPuffs.push({ x: cx - 7, y: cy - 6, r: 8.5 + p * 1.4 });
      backPuffs.push({ x: cx + 7, y: cy - 5, r: 8.0 + p * 1.2 });
      backPuffs.push({ x: cx, y: cy, r: 13.5 + p * 3.0 });
      frontPuffs.push({ x: cx - 6, y: cy + 6, r: 7.4 + p * 1.2 });
      frontPuffs.push({ x: cx + 6, y: cy + 6, r: 7.6 + p * 1.2 });
    } else if (u < 0.80) {
      const p = (u - 0.24) / 0.56;
      const rx = 20.5 + p * 7.5;
      const ry = rx * 0.50; // true 2:1 isometric smoke ring
      const baseR = 9.4 * (1 - Math.pow(p, 1.15) * 0.68);
      const count = 10;
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count + 0.14 + p * 0.20;
        const s = Math.sin(a);
        const pf = {
          x: cx + Math.cos(a) * rx,
          y: cy + s * ry,
          r: baseR * (s >= 0 ? 1.05 : 0.88) * (i % 2 === 0 ? 1.0 : 0.86),
        };
        if (s < 0) backPuffs.push(pf);
        else frontPuffs.push(pf);
      }
    } else {
      const p = (u - 0.80) / 0.20;
      const d = 13.0 * (1 - p);
      backPuffs.push({ x: cx - d, y: cy - d * 0.35, r: 6.2 + p * 1.2 });
      backPuffs.push({ x: cx + d, y: cy - d * 0.30, r: 6.0 + p * 1.2 });
      backPuffs.push({ x: cx, y: cy, r: 9.5 + p * 4.2 });
      frontPuffs.push({ x: cx, y: cy + d * 0.55, r: 6.4 + p * 1.2 });
    }

    // 1. Back half of isometric smoke ring
    for (const p of backPuffs) drawPuff(p.x, p.y, p.r);

    // 2. Three floating golden star sparkles twinkling inside opened iso ring
    const stars = [
      { ox: -7.5, oy: -4.5, t0: 0.28, t1: 0.80 },
      { ox: 8.2,  oy: -2.0, t0: 0.34, t1: 0.84 },
      { ox: -0.5, oy: 2.5,  t0: 0.40, t1: 0.88 },
    ];
    for (const s of stars) {
      if (u >= s.t0 && u <= s.t1) {
        const su = (u - s.t0) / (s.t1 - s.t0);
        const twinkle = Math.sin(su * Math.PI);
        drawStarSpark(cx + s.ox, cy + s.oy, 1.8 + twinkle * 3.8);
      }
    }

    // 3. Front half of isometric smoke ring overlapping lower interior
    for (const p of frontPuffs) drawPuff(p.x, p.y, p.r);

    // 1px slate-indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vanishpoof_iso;
}
]);
