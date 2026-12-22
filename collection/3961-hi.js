window.pixelBatch("3961-hi",[
function(){
const empanada_pie_hi = (() => {
  // エンパナーダ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2e1510"), outM = hex("#4e2214"), outL = hex("#7a3a1a");
  const crustRamp = [
    hex("#6b2b10"), hex("#8c3d15"), hex("#ad521a"), hex("#ca6b22"),
    hex("#e0872e"), hex("#f0a642"), hex("#f9c362"), hex("#ffdc8a"), hex("#ffefc0"), hex("#fff9e2")
  ];
  const steamW = hex("#f7fbff"), steamE = hex("#d5e2f2");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);

  function drawEmpanada(cx, cy, rx, ry, rot, brightBias, sepDark) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -ry - 14; dy <= ry + 14; dy++) {
      for (let dx = -rx - 14; dx <= rx + 14; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = lx / rx;
        const bottomCurve = 0.25 - 0.14 * u * u;
        const r = Math.hypot(u, ly / ry);
        const ang = Math.atan2(ly / ry, u);
        const isTopArc = ly <= bottomCurve * ry;
        const crimpWave = isTopArc ? 0.08 * Math.sin(ang * 14) : 0;
        const limit = 1.0 + crimpWave;
        if (!isTopArc && ly > bottomCurve * ry + 7.5) continue;
        if (r > limit + 0.025) continue;

        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
        const idx = y * S + x;
        if (sepDark && r > limit - 0.045 && occ[idx]) {
          baseBuf[idx] = outD;
          continue;
        }
        occ[idx] = 1;
        const bake = noise(x * 0.16, y * 0.16);
        const fine = hash2(x, y);

        if (r > 0.77 && ly <= bottomCurve * ry + 1.2) {
          // Rope-braided folded pastry edge with plump golden twists
          const twist = Math.sin(ang * 14 + r * 9.2);
          const ridge = (r - 0.77) / 0.25;
          let v = 0.34 + 0.36 * twist + 0.14 * (1 - ridge) - (ly / ry) * 0.18 + brightBias;
          if (twist < -0.58) v = 0.10;
          if (ridge > 0.78 && twist > 0) v -= 0.18;
          if (ly < -ry * 0.45 && twist > 0.4) v += 0.14;
          v += (bake - 0.5) * 0.12;
          baseBuf[idx] = shade(crustRamp, v, x, y, 0.36);
        } else if (!isTopArc && ly > bottomCurve * ry - 1.2) {
          // Warm underside folded lip
          const k = (ly - (bottomCurve * ry - 1.2)) / 8.7;
          let v = 0.42 - k * 0.32 - Math.abs(u) * 0.12 + brightBias;
          baseBuf[idx] = shade(crustRamp, v, x, y, 0.34);
        } else {
          // Plump egg-washed pastry belly with browned patches & flaky blisters
          const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, r * 1.15) ** 2));
          let v = 0.26 + 0.48 * dome - u * 0.22 - (ly / ry) * 0.26 + brightBias;
          v += (bake - 0.5) * 0.24;
          if (fine > 0.96 && v > 0.35) v -= 0.18;
          if (fine < 0.03 && v < 0.72) v += 0.14;
          // Rich browned crease near braided edge
          if (r > 0.68 && ly <= bottomCurve * ry) v -= 0.24 * ((r - 0.68) / 0.10);
          baseBuf[idx] = shade(crustRamp, v, x, y, 0.40);
        }
      }
    }
    // Glossy egg-wash crescent highlight
    const sx = Math.round(cx - rx * 0.26), sy = Math.round(cy - ry * 0.34);
    for (let oy = -4; oy <= 6; oy++) {
      for (let ox = -7; ox <= 8; ox++) {
        const d = Math.hypot((ox + oy * 0.5) * 0.85, (oy - ox * 0.22) * 1.6);
        if (d < 4.5 && ox + oy * 0.5 < 5) {
          const idx = (sy + oy) * S + (sx + ox);
          baseBuf[idx] = d < 2.2 ? crustRamp[9] : crustRamp[8];
        }
      }
    }
  }

  // Back-left empanada tucked behind, front-right hero overlapping
  drawEmpanada(61, 88, 42, 37, -0.32, -0.05, false);
  drawEmpanada(101, 113, 46, 40, 0.22, 0.05, true);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Subtle travelling glossy egg-wash shimmer blink
    if (Math.sin(ph) > 0.35) {
      const gx = 91, gy = 98;
      for (const [ox, oy, c] of [[0,0,9],[1,0,9],[2,0,8],[0,1,8],[-1,1,9],[3,1,8]]) {
        buf[(gy + oy) * S + (gx + ox)] = crustRamp[c];
      }
      buf[74 * S + 52] = crustRamp[9];
      buf[74 * S + 53] = crustRamp[8];
    }

    // Two gentle thin white steam wisps curling upward
    for (const s of [{ bx: 60, by: 49, off: 0, h: 28 }, { bx: 108, by: 67, off: 2.3, h: 31 }]) {
      for (let i = 0; i < s.h; i++) {
        const prog = ((t / N) + s.off * 0.17 + i / 28) % 1;
        const y = s.by - i;
        if (y < 14) continue;
        const x = Math.round(s.bx + Math.sin(prog * Math.PI * 2 + i * 0.28) * 4.2);
        const col = i > s.h - 8 ? steamE : steamW;
        if (i < s.h - 4) {
          fx[y * S + x] = col;
          if (i < s.h - 10) fx[y * S + (x + 1)] = steamE;
        } else if ((t + i) % 3 === 0) {
          fx[y * S + x] = steamE;
        }
      }
    }

    // Selective outline + un-outlined steam
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 112 ? outD : y < 74 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return empanada_pie_hi;
},
function(){
const eggs_benedict_hi = (() => {
  // エッグベネディクト 12fps・36コマ
  const S = 164, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2c1512"), outM = hex("#52261c"), outL = hex("#844820");
  const muffinRamp = [hex("#6b3112"), hex("#8f471c"), hex("#b5642a"), hex("#d48640"), hex("#e8ad66"), hex("#f5ce92"), hex("#ffe6bd")];
  const hamRamp = [hex("#8f2c3c"), hex("#ba4354"), hex("#de6574"), hex("#f08d98"), hex("#f9b2b8"), hex("#ffd8d8")];
  const eggRamp = [hex("#b8c4d9"), hex("#d4ddeb"), hex("#e8eef7"), hex("#f5f8fd"), hex("#ffffff")];
  const sauceRamp = [hex("#9e5208"), hex("#c7720f"), hex("#e89a1c"), hex("#f9bc2e"), hex("#ffda56"), hex("#ffee8c"), hex("#fff9cc"), hex("#ffffff")];
  const herbD = hex("#1d642a"), herbM = hex("#3a9836"), herbL = hex("#6ed050"), pepperCol = hex("#361b12");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  const cx = 82;
  // 1) English muffin bottom half (porous toasted crumb texture)
  for (let y = 97; y <= 137; y++) {
    const k = (y - 97) / 40;
    const rx = Math.round(60 - (k > 0.72 ? (k - 0.72) * 18 : 0));
    for (let dx = -rx; dx <= rx; dx++) {
      const curve = Math.round((dx * dx) / 380);
      const py = y - Math.min(7, curve);
      if (py < 92 || py > 138) continue;
      const x = cx + dx;
      const idx = py * S + x;
      baseOcc[idx] = 1;
      const n = noise(x * 0.25, py * 0.25);
      const fine = hash2(x, py);
      let v = 0.48 - (dx / rx) * 0.22 - k * 0.28 + (n - 0.5) * 0.24;
      if (fine > 0.90 && py > 103 && py < 130) v -= 0.24;
      if (fine < 0.08 && py > 103 && py < 126) v += 0.14;
      if (py > 129 || dx > 42) v -= 0.16;
      baseBuf[idx] = shade(muffinRamp, v, x, py, 0.36);
    }
  }
  for (let dy = -20; dy <= 20; dy++) {
    for (let dx = -60; dx <= 60; dx++) {
      const d = (dx * dx) / 3600 + (dy * dy) / 400;
      if (d <= 1.0) {
        const x = cx + dx, y = 98 + dy;
        const idx = y * S + x;
        baseOcc[idx] = 1;
        const v = 0.56 - dy * 0.015 - dx * 0.004 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.2;
        baseBuf[idx] = shade(muffinRamp, v, x, y, 0.3);
      }
    }
  }

  // 2) Rosy-pink ham slice draping past muffin edge with marbling
  for (let dy = -20; dy <= 20; dy++) {
    for (let dx = -63; dx <= 63; dx++) {
      const d = (dx * dx) / 3969 + (dy * dy) / 400;
      if (d <= 1.0) {
        const x = cx + dx, y = 89 + dy;
        const idx = y * S + x;
        baseOcc[idx] = 1;
        const marble = Math.sin(dx * 0.16 + dy * 0.22 + noise(x * 0.15, y * 0.15) * 2.5);
        let v = 0.56 - dy * 0.018 - dx * 0.005 + (marble > 0.72 ? 0.14 : 0);
        if (d > 0.86 && dy > 0) v -= 0.26;
        baseBuf[idx] = shade(hamRamp, v, x, y, 0.30);
      }
    }
  }
  for (let dx = -42; dx <= 38; dx++) {
    const drop = Math.round(7 + Math.sin((dx + 40) * 0.12) * 3.5);
    for (let k = 0; k < drop; k++) {
      const x = cx + dx, y = 99 + k;
      const idx = y * S + x;
      baseOcc[idx] = 1;
      baseBuf[idx] = shade(hamRamp, 0.62 - (k / drop) * 0.42 - dx * 0.004, x, y, 0.28);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const jx = Math.round(Math.sin(ph) * 2.2);
    const jy = Math.round(Math.sin(ph * 2) * 1.4);
    const shineX = -30 + (t / N) * 62;

    buf.set(baseBuf);
    occ.set(baseOcc);
    data.fill(0);

    // 3) Plump white poached egg gently jiggling
    const ex = cx + jx, ey = 66 + jy;
    for (let dy = -29; dy <= 29; dy++) {
      for (let dx = -50; dx <= 50; dx++) {
        const d = (dx * dx) / 2500 + (dy * dy) / 784;
        if (d <= 1.0) {
          const x = ex + dx, y = ey + 8 + dy;
          const idx = y * S + x;
          occ[idx] = 1;
          const z = Math.sqrt(Math.max(0, 1 - d));
          let v = 0.46 + 0.56 * z - dx * 0.004 - dy * 0.008;
          if (dy > 14 || d > 0.88 && dy > 2) v -= 0.26;
          buf[idx] = shade(eggRamp, v, x, y, 0.28);
        }
      }
    }

    // 4) Rich glossy golden hollandaise sauce blanketing dome with organic drips
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -44; dx <= 44; dx++) {
        const d = (dx * dx) / 1936 + (dy * dy) / 484;
        if (d <= 1.0) {
          const x = ex + dx, y = ey - 8 + dy;
          const idx = y * S + x;
          occ[idx] = 1;
          const z = Math.sqrt(Math.max(0, 1 - d));
          let v = 0.34 + 0.44 * z - dx * 0.005 - dy * 0.008;
          if (Math.abs(dx - shineX) <= 5 && dy >= -15 && dy <= -5) v += 0.22;
          if (dx >= -23 && dx <= -13 && dy >= -16 && dy <= -12) v = Math.max(v, 0.86);
          buf[idx] = shade(sauceRamp, v, x, y, 0.30);
        }
      }
    }
    // Natural wavy sauce skirt + 3 rounded drips letting white egg peek beneath
    for (let dx = -40; dx <= 40; dx++) {
      const wave = Math.sin(dx * 0.145) * 5.2;
      const d1 = Math.max(0, 1 - Math.abs(dx - 8) / 7.5) * 14;
      const d2 = Math.max(0, 1 - Math.abs(dx + 22) / 6.2) * 9;
      const d3 = Math.max(0, 1 - Math.abs(dx - 28) / 5.5) * 8;
      const len = Math.max(0, Math.round(5.5 + wave + d1 + d2 + d3));
      for (let k = 0; k < len; k++) {
        const x = ex + dx, y = ey + 5 + k;
        const idx = y * S + x;
        occ[idx] = 1;
        const edge = k >= len - 2;
        let v = 0.56 - (k / Math.max(1, len)) * 0.32 - dx * 0.004;
        if (edge) v = 0.14;
        else if (k === len - 4 && (d1 > 6 || d2 > 4)) v = 0.85;
        buf[idx] = shade(sauceRamp, v, x, y, 0.28);
      }
    }
    // Crisp glossy specular arc on upper-left sauce crown
    for (const [ox, oy, c] of [[-18,-17,7],[-17,-17,7],[-16,-17,7],[-15,-17,6],[-21,-15,7],[-20,-15,7],[-19,-15,6]]) {
      buf[(ey + oy) * S + (ex + ox)] = sauceRamp[c];
    }

    // 5) Fresh chopped green chives & black pepper flecks
    const herbs = [
      [-14,-12],[ -11,-10],[0,-16],[3,-14],[13,-12],[16,-10],
      [-5,-5],[8,-3],[20,-4],[-22,-4],[5,4],[-10,2],[14,3]
    ];
    for (let i = 0; i < herbs.length; i++) {
      const [hx, hy] = herbs[i];
      const c = i % 3 === 0 ? herbL : herbM;
      for (let oy = 0; oy <= 2; oy++) for (let ox = 0; ox <= 3; ox++) {
        if ((ox === 0 || ox === 3) && oy === 2) continue;
        buf[(ey + hy + oy) * S + (ex + hx + ox)] = oy === 2 ? herbD : c;
      }
    }
    for (const [px, py] of [[-8,-12],[10,-8],[-1,2],[18,-9],[-18,-1]]) {
      buf[(ey + py) * S + (ex + px)] = pepperCol;
      buf[(ey + py) * S + (ex + px + 1)] = pepperCol;
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 108 ? outD : y < 58 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eggs_benedict_hi;
},
function(){
const acai_bowl_hi = (() => {
  // アサイーボウル 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1f142e"), outM = hex("#322048"), outL = hex("#4d3866");
  const bowlRamp = [hex("#8d99b8"), hex("#b2bed6"), hex("#cfd8e8"), hex("#e4eaf5"), hex("#f3f6fc"), hex("#ffffff")];
  const acaiRamp = [hex("#2f1148"), hex("#471b68"), hex("#62268c"), hex("#7e36ae"), hex("#9d4ec9"), hex("#bc74df")];
  const banRamp = [hex("#b68e4a"), hex("#d4b16c"), hex("#ebd298"), hex("#faebc2"), hex("#fff8de")];
  const strawRamp = [hex("#8e1024"), hex("#be1c34"), hex("#e6354a"), hex("#ff606e"), hex("#ff9fa8"), hex("#ffd4d8")];
  const blueRamp = [hex("#18225c"), hex("#263886"), hex("#3a56b8"), hex("#5c7fe0"), hex("#96b4f7"), hex("#e8f2ff")];
  const granRamp = [hex("#7a4414"), hex("#a4601c"), hex("#cb8028"), hex("#e6a642"), hex("#f7cb6a"), hex("#ffe89f")];
  const mistW = hex("#f7fbff"), mistC = hex("#cfe8ff");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy;
          if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
          const idx = y * S + x;
          if (occ) occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);
  const cx = 82;

  // 1) White ceramic bowl foot ring + smooth spherical belly
  paintEll(baseBuf, occ, cx, 134, 34, 10, (x, y, dx, dy) => shade(bowlRamp, 0.42 - dy * 0.04 - dx * 0.008, x, y, 0.25));
  for (let y = 80; y <= 135; y++) {
    const k = (y - 80) / 55;
    const rx = Math.round(62 * Math.sqrt(Math.max(0.18, 1 - k * k * 0.85)));
    for (let dx = -rx; dx <= rx; dx++) {
      const u = dx / Math.max(1, rx);
      const x = cx + dx, idx = y * S + x;
      occ[idx] = 1;
      let v = 0.86 - u * 0.36 - k * 0.36;
      if (u < -0.45 && k < 0.65) v += 0.14;
      baseBuf[idx] = shade(bowlRamp, v, x, y, 0.32);
    }
  }
  // Top ceramic rim ellipse
  paintEll(baseBuf, occ, cx, 80, 62, 31, (x, y, dx, dy, d) => {
    let v = 0.96 - dy * 0.006 - dx * 0.003;
    if (d > 0.88 && dy > 0) v = 0.56;
    return shade(bowlRamp, v, x, y, 0.24);
  });
  // Deep purple acai smoothie pool inside
  paintEll(baseBuf, occ, cx, 80, 53, 25, (x, y, dx, dy, d) => {
    const n = Math.sin(dx * 0.12 + dy * 0.25) * 0.08;
    let v = 0.52 - d * 0.28 - dx * 0.004 + n;
    if (d > 0.80 && dy < 0) v -= 0.24;
    if (dx < -10 && dy < 2) v += 0.16;
    return shade(acaiRamp, v, x, y, 0.34);
  });

  // 2) Golden toasted granola clusters (left row)
  for (const [gx, gy, rx, ry] of [[48,73,8,6],[58,66,7,5],[45,84,8,6],[54,91,8,5],[63,80,7,5],[51,78,6,5]]) {
    paintEll(baseBuf, occ, gx, gy, rx, ry, (x, y, dx, dy, d) => {
      const speck = hash2(x * 3, y * 7) > 0.82 ? -0.22 : 0;
      return shade(granRamp, 0.64 - d * 0.24 - dy * 0.05 - dx * 0.03 + speck, x, y, 0.32);
    });
  }

  // 3) Creamy sliced banana coins (right arc)
  for (const [bx, by] of [[109,70],[116,83],[104,93]]) {
    paintEll(baseBuf, occ, bx, by, 13, 10, (x, y, dx, dy, d) => {
      if (d > 0.78) return shade(banRamp, 0.26 - dy * 0.04, x, y, 0.22);
      const sd = Math.min(Math.hypot(dx + 2, dy), Math.hypot(dx - 2, dy), Math.hypot(dx, dy - 2));
      if (sd < 1.3) return banRamp[0];
      return shade(banRamp, 0.84 - d * 0.22 - dx * 0.015 - dy * 0.02, x, y, 0.24);
    });
  }

  // 4) Vivid sliced strawberries (center-bottom arc)
  for (const [sx, sy] of [[74,90],[91,92],[80,75]]) {
    for (let dy = -10; dy <= 10; dy++) {
      const w = Math.round(10.5 - Math.abs(dy) * 0.68);
      for (let dx = -w; dx <= w; dx++) {
        const x = sx + dx, y = sy + dy, idx = y * S + x;
        const dist = Math.hypot(dx * 0.9, dy);
        if (dy > 6 || dx > w - 2) baseBuf[idx] = strawRamp[0];
        else if (dist < 4.5) baseBuf[idx] = shade(strawRamp, 0.86 - dist * 0.05, x, y, 0.22);
        else {
          const seed = (Math.abs(dx) === 6 && dy % 4 === 0) || (Math.abs(dx) === 4 && (dy + 2) % 4 === 0);
          baseBuf[idx] = seed ? banRamp[3] : shade(strawRamp, 0.56 - dx * 0.03 - dy * 0.03, x, y, 0.26);
        }
      }
    }
    baseBuf[(sy - 5) * S + (sx - 4)] = hex("#ffffff");
    baseBuf[(sy - 5) * S + (sx - 3)] = hex("#ffe4e6");
  }

  // Glossy bowl left specular arc
  for (let y = 90; y <= 104; y++) {
    const lx = 31 + Math.round((y - 90) * 0.45);
    baseBuf[y * S + lx] = bowlRamp[5];
    baseBuf[y * S + lx + 1] = bowlRamp[5];
  }

  const berryPos = [[66,70],[96,66],[69,85],[98,81]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Glossy blueberries with twinkling specular highlight
    const sp = Math.floor(t / 12) % 4;
    for (let i = 0; i < berryPos.length; i++) {
      const [bx, by] = berryPos[i];
      paintEll(buf, null, bx, by, 7, 7, (x, y, dx, dy, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const v = 0.22 + 0.62 * z - dx * 0.04 - dy * 0.05;
        return shade(blueRamp, v, x, y, 0.26);
      });
      buf[(by - 2) * S + (bx - 2)] = i === sp ? blueRamp[5] : blueRamp[4];
      if (i === sp) buf[(by - 2) * S + (bx - 3)] = blueRamp[5];
    }

    // Crisp fruit sparkle
    if (t % 16 < 6) {
      const pts = [[74,80],[109,62],[57,62]];
      const [sx, sy] = pts[Math.floor(t / 16) % 3];
      for (const [ox, oy, c] of [[0,0,mistW],[-2,0,mistC],[2,0,mistC],[0,-2,mistC],[0,2,mistC],[-1,0,mistW],[1,0,mistW],[0,-1,mistW],[0,1,mistW]]) {
        fx[(sy + oy) * S + (sx + ox)] = c;
      }
    }

    // Gentle cool mist wisps floating up off chilled bowl
    for (let i = 0; i < 2; i++) {
      const u = ((t / N) + i * 0.5) % 1;
      const my = Math.round(54 - u * 29);
      const mx = Math.round(62 + i * 40 + Math.sin(ph + i * 2.4) * 6);
      for (const [ox, oy, c] of [[0,0,mistW],[1,0,mistW],[2,0,mistC],[-1,1,mistC],[0,1,mistC],[3,0,mistC]]) {
        if (my + oy > 14) fx[(my + oy) * S + (mx + ox)] = c;
      }
    }

    // Selective outline + mist/sparkle overlay
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 106 ? outD : y < 68 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acai_bowl_hi;
},
function(){
const poke_bowl_hi = (() => {
  // ハワイアンポキボウル 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#211828"), outM = hex("#36263d"), outL = hex("#584561");
  const bowlRamp = [hex("#8f9cb8"), hex("#b4c0d8"), hex("#d0dae9"), hex("#e4ebf5"), hex("#f3f7fc"), hex("#ffffff")];
  const riceRamp = [hex("#cfd6e6"), hex("#e4eaf5"), hex("#f4f6fc"), hex("#ffffff")];
  const salRamp = [hex("#9e2c14"), hex("#c84620"), hex("#eb6d34"), hex("#ff965a"), hex("#ffbe92"), hex("#ffe2cc")];
  const tunaRamp = [hex("#6e0c20"), hex("#9c1830"), hex("#c82640"), hex("#ea465a"), hex("#ff808e"), hex("#ffc6cb")];
  const avoRamp = [hex("#2d6322"), hex("#4c8d30"), hex("#78b842"), hex("#a4da5c"), hex("#cbed86")];
  const edaRamp = [hex("#245e1e"), hex("#408c2e"), hex("#6ec244"), hex("#a6e46a")];
  const sesameCol = hex("#f9ebc0"), sesameSh = hex("#d8b976");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy;
          if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
          const idx = y * S + x;
          if (occ) occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const cx = 82;

  // 1) Wide shallow white ceramic bowl
  paintEll(baseBuf, occ, cx, 131, 38, 10, (x, y, dx, dy) => shade(bowlRamp, 0.42 - dy * 0.04 - dx * 0.008, x, y, 0.25));
  for (let y = 80; y <= 132; y++) {
    const k = (y - 80) / 52;
    const rx = Math.round(64 * Math.sqrt(Math.max(0.24, 1 - k * k * 0.80)));
    for (let dx = -rx; dx <= rx; dx++) {
      const u = dx / Math.max(1, rx), x = cx + dx, idx = y * S + x;
      occ[idx] = 1;
      let v = 0.88 - u * 0.34 - k * 0.38;
      if (u < -0.45 && k < 0.6) v += 0.14;
      baseBuf[idx] = shade(bowlRamp, v, x, y, 0.30);
    }
  }
  paintEll(baseBuf, occ, cx, 80, 64, 29, (x, y, dx, dy, d) => shade(bowlRamp, d > 0.90 && dy > 0 ? 0.54 : 0.96 - dy * 0.005, x, y, 0.22));
  // Fluffy white sushi rice bed with grain texture
  paintEll(baseBuf, occ, cx, 78, 54, 22, (x, y) => {
    const g = Math.sin(x * 0.72 + Math.sin(y * 0.5) * 1.4) * Math.cos(y * 0.85);
    return shade(riceRamp, 0.72 + g * 0.28, x, y, 0.22);
  });

  function drawCube(target, x0, y0, w, hTop, hSide, ramp, marble) {
    // Crisp dark micro-edge separation
    for (let y = y0 - 1; y < y0 + hTop + hSide + 1; y++) {
      for (let x = x0 - 1; x < x0 + w + 1; x++) {
        if ((x === x0 - 1 || x === x0 + w || y === y0 - 1 || y === y0 + hTop + hSide) && target[y * S + x]) {
          target[y * S + x] = ramp[0];
        }
      }
    }
    for (let y = y0; y < y0 + hTop; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const lx = (x - x0) / w, ly = (y - y0) / hTop;
        let v = 0.72 - lx * 0.16 - ly * 0.14;
        if (marble && Math.sin((x + y) * 0.65) > 0.66) v = 0.90;
        else if (!marble && hash2(x, y) > 0.92) v += 0.12;
        if (lx < 0.12 || ly < 0.14) v = Math.min(0.95, v + 0.14);
        target[y * S + x] = shade(ramp, v, x, y, 0.24);
      }
    }
    for (let y = y0 + hTop; y < y0 + hTop + hSide; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const lx = (x - x0) / w;
        const v = lx > 0.68 ? 0.16 : 0.36 - ((y - y0 - hTop) / hSide) * 0.14;
        target[y * S + x] = shade(ramp, v, x, y, 0.24);
      }
    }
  }

  // Avocado cubes (right side)
  const avos = [[93,53],[110,65],[100,76]];
  for (const [x, y] of avos) drawCube(baseBuf, x, y, 18, 12, 8, avoRamp, false);

  // Salmon cubes (left side)
  const salmons = [[40,60],[58,50],[38,76],[56,70]];
  for (const [x, y] of salmons) drawCube(baseBuf, x, y, 18, 12, 8, salRamp, true);

  // Tuna cubes (center)
  const tunas = [[75,48],[73,65],[63,83],[83,83]];
  for (const [x, y] of tunas) drawCube(baseBuf, x, y, 18, 12, 8, tunaRamp, false);

  // Edamame beans nestled along front edge
  for (const [ex, ey] of [[48,93],[59,96],[96,96],[108,92],[118,82]]) {
    paintEll(baseBuf, null, ex, ey, 7, 5, (x, y, dx, dy, d) => shade(edaRamp, 0.68 - d * 0.24 - dy * 0.08 - dx * 0.04, x, y, 0.22));
  }

  // Toasted white sesame seeds
  const seeds = [[48,65],[65,55],[83,53],[80,70],[62,75],[101,58],[116,70],[70,88],[90,88],[46,80]];
  for (const [sx, sy] of seeds) {
    baseBuf[sy * S + sx] = sesameCol;
    baseBuf[sy * S + sx + 1] = sesameCol;
    baseBuf[(sy + 1) * S + sx] = sesameSh;
  }

  // Front crisp bowl rim arc so toppings sit snugly INSIDE
  for (let dx = -62; dx <= 62; dx++) {
    const ry = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (64 * 64))) * 29);
    const y = 80 + ry;
    baseBuf[(y - 1) * S + (cx + dx)] = bowlRamp[5];
    baseBuf[y * S + (cx + dx)] = bowlRamp[5];
    baseBuf[(y + 1) * S + (cx + dx)] = bowlRamp[3];
    baseBuf[(y + 2) * S + (cx + dx)] = bowlRamp[2];
  }

  const fishTops = [...salmons, ...tunas];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenX = 28 + (t / N) * 108;
    buf.set(baseBuf);
    data.fill(0);

    // Subtle glossy wet sheen gliding slowly across diced marinated fish tops
    for (const [fx0, fy0] of fishTops) {
      for (let y = fy0 + 1; y < fy0 + 10; y++) {
        for (let x = fx0 + 1; x < fx0 + 16; x++) {
          const dist = Math.abs((x - sheenX) + (y - fy0) * 0.6);
          if (dist < 2.2) {
            buf[y * S + x] = dist < 1.0 ? hex("#ffffff") : hex("#ffece4");
          }
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 106 ? outD : y < 68 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poke_bowl_hi;
},
function(){
const banh_mi_hi = (() => {
  // バインミー 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2a1610"), outM = hex("#4c2618"), outL = hex("#7a4422");
  const crustRamp = [hex("#6e3010"), hex("#964718"), hex("#bc6322"), hex("#da8436"), hex("#eda854"), hex("#f8cb7a"), hex("#ffe6a8"), hex("#fff8df")];
  const porkRamp = [hex("#581c0e"), hex("#822c18"), hex("#ae4224"), hex("#d46038"), hex("#ec8a5c")];
  const carrotRamp = [hex("#c44a14"), hex("#ee7628"), hex("#ffa652")];
  const daikonRamp = [hex("#d0ccc0"), hex("#ebe6d8"), hex("#faf8f2")];
  const cucRamp = [hex("#1f6420"), hex("#3c9632"), hex("#76c848"), hex("#b2e874")];
  const herbRamp = [hex("#1e5c1f"), hex("#358c2c"), hex("#5eb83c"), hex("#92dc62")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  const cx = 82, cy = 84, ang = -0.58;
  const cs = Math.cos(ang), sn = Math.sin(ang);
  function toLocal(x, y) {
    const dx = x - cx, dy = y - cy;
    return [dx * cs + dy * sn, -dx * sn + dy * cs];
  }

  // Pre-render diagonal crispy baguette + fillings
  for (let y = 18; y <= 148; y++) {
    for (let x = 18; x <= 148; x++) {
      const [u, v] = toLocal(x, y);
      if (Math.abs(u) > 68) continue;
      const hw = 27.5 * Math.sqrt(Math.max(0.06, 1 - (u * u) / (69 * 69)));
      const n = noise(x * 0.19, y * 0.19);
      const idx = y * S + x;

      // Upper crusty half tilted slightly back showing diagonal score slashes
      if (v >= -hw - 5 && v <= -7) {
        baseOcc[idx] = 1;
        const lv = (v + 5) / hw;
        let cv = 0.62 - Math.abs(lv + 0.55) * 0.45 - (v > -13 ? 0.18 : 0) + (n - 0.5) * 0.24;
        if (v < -hw + 2) cv += 0.20;
        const s1 = Math.abs((u + 32) + v * 1.1) < 2.8;
        const s2 = Math.abs((u - 2) + v * 1.1) < 2.8;
        const s3 = Math.abs((u - 34) + v * 1.1) < 2.8;
        if ((s1 || s2 || s3) && v > -hw + 2 && v < -8) {
          cv = (v < -hw + 7) ? 0.46 : 0.14;
        }
        baseBuf[idx] = shade(crustRamp, cv, x, y, 0.36);
        continue;
      }

      // Lower baguette half
      if (v >= 8 && v <= hw + 7) {
        baseOcc[idx] = 1;
        const lv = (v - 8) / hw;
        let cv = 0.50 - lv * 0.36 + (n - 0.5) * 0.22;
        if (v < 13) cv += 0.16;
        baseBuf[idx] = shade(crustRamp, cv, x, y, 0.36);
        continue;
      }

      // Overflowing fillings nestled inside the cut slit (v = -9 .. +9)
      if (Math.abs(u) <= 50 && v >= -10 && v <= 10) {
        baseOcc[idx] = 1;
        // Glazed roast pork slices behind
        baseBuf[idx] = shade(porkRamp, 0.54 - v * 0.03 - u * 0.005 + (n - 0.5) * 0.2, x, y, 0.28);
      } else if (Math.abs(u) > 50 && Math.abs(v) <= hw + 4) {
        // Closed crusty bread tips seamlessly meeting upper & lower halves
        baseOcc[idx] = 1;
        baseBuf[idx] = shade(crustRamp, 0.42 - (v / Math.max(1, hw)) * 0.26 + (n - 0.5) * 0.22, x, y, 0.34);
      }
    }
  }

  // Crisp overlapping cucumber rounds
  for (const cu of [-36, -10, 16, 38]) {
    for (let dv = -11; dv <= 9; dv++) {
      for (let du = -12; du <= 12; du++) {
        const d = (du * du) / 144 + (dv * dv) / 100;
        if (d <= 1.0) {
          const u = cu + du, v = dv - 4;
          const x = Math.round(cx + u * cs - v * sn);
          const y = Math.round(cy + u * sn + v * cs);
          const idx = y * S + x;
          baseOcc[idx] = 1;
          baseBuf[idx] = shade(cucRamp, d > 0.72 ? 0.14 : 0.78 - d * 0.22, x, y, 0.24);
        }
      }
    }
  }

  // Orange carrot & white daikon julienne strips
  for (let u = -44; u <= 44; u += 5) {
    const wave = Math.sin(u * 0.26) * 3.5;
    const isCarrot = Math.abs(u) % 2 === 0;
    const ramp = isCarrot ? carrotRamp : daikonRamp;
    for (let k = -9; k <= 8; k++) {
      const uu = u + (k > 0 ? 2 : 0), vv = k + wave - 1;
      for (let w = 0; w < 3; w++) {
        const x = Math.round(cx + (uu + w) * cs - vv * sn);
        const y = Math.round(cy + (uu + w) * sn + vv * cs);
        const idx = y * S + x;
        baseOcc[idx] = 1;
        baseBuf[idx] = shade(ramp, w === 2 ? 0.18 : 0.74 - Math.abs(k) * 0.03, x, y, 0.2);
      }
    }
  }

  const sprigs = [{ u: -40, v: -14 }, { u: -14, v: -16 }, { u: 12, v: -14 }, { u: 36, v: -13 }];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 2.5);
    const shineU = -54 + (t / N) * 108;

    buf.set(baseBuf);
    occ.set(baseOcc);
    data.fill(0);

    // Sweeping glossy crust glint along top baguette ridge
    for (let y = 26; y <= 130; y++) {
      for (let x = 26; x <= 130; x++) {
        const [u, v] = toLocal(x, y);
        const hw = 27.5 * Math.sqrt(Math.max(0.06, 1 - (u * u) / (69 * 69)));
        if (Math.abs(u - shineU) <= 4.5 && v < -12 && v > -hw + 1 && baseOcc[y * S + x]) {
          buf[y * S + x] = Math.abs(u - shineU) < 2.0 ? crustRamp[7] : crustRamp[6];
        }
      }
    }

    // Swaying fresh leafy green cilantro sprigs poking out
    for (const sp of sprigs) {
      const bx = Math.round(cx + sp.u * cs - sp.v * sn) + sway;
      const by = Math.round(cy + sp.u * sn + sp.v * cs);
      for (const [lx, ly, r] of [[-4,-3,5],[4,-4,5],[0,1,5]]) {
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              const x = bx + lx + dx, y = by + ly + dy;
              const idx = y * S + x;
              occ[idx] = 1;
              buf[idx] = shade(herbRamp, 0.72 - d * 0.1 - dy * 0.08, x, y, 0.24);
            }
          }
        }
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 106 ? outD : y < 60 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banh_mi_hi;
},
function(){
const falafel_pita_hi = (() => {
  // ファラフェルピタ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2a1812"), outM = hex("#4c2e1e"), outL = hex("#7a4d2c");
  const pitaRamp = [hex("#8c5e32"), hex("#b4814b"), hex("#d4a86e"), hex("#e8ca96"), hex("#f4e2bc"), hex("#fcf2dc")];
  const falRamp = [hex("#4d250d"), hex("#6f3915"), hex("#96521e"), hex("#bd702b"), hex("#dc9242"), hex("#efb668")];
  const tomRamp = [hex("#94121c"), hex("#c4222c"), hex("#ea4246"), hex("#ff7472"), hex("#ffd4d2")];
  const letRamp = [hex("#1f5e1c"), hex("#388c2c"), hex("#62be40"), hex("#96de64"), hex("#caf496")];
  const sauceRamp = [hex("#cbd3e2"), hex("#e3e8f2"), hex("#f3f6fc"), hex("#ffffff")];
  const steamW = hex("#f8fbff"), steamE = hex("#d6e2f2");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);
  const cx = 82;

  // 1) Back pita pocket rim
  paintEll(baseBuf, occ, cx, 78, 58, 22, (x, y, dx, dy) => shade(pitaRamp, 0.25 + (dy < -8 ? 0.22 : 0), x, y, 0.28));

  // 2) Ruffled crisp green lettuce leaves emerging from pocket
  for (const [lx, ly, rx, ry] of [[44,63,16,13],[64,54,18,14],[100,56,18,14],[118,68,15,12]]) {
    paintEll(baseBuf, occ, lx, ly, rx, ry, (x, y, dx, dy, d) => {
      const ruff = Math.sin(Math.atan2(dy, dx) * 7) * 0.14;
      return shade(letRamp, 0.60 - d * 0.26 - dy * 0.03 + ruff, x, y, 0.28);
    });
  }

  // 3) Juicy red tomato wedges peeking up behind falafel
  for (const [tx, ty] of [[57,68],[107,70]]) {
    paintEll(baseBuf, occ, tx, ty, 17, 13, (x, y, dx, dy, d) => shade(tomRamp, 0.64 - d * 0.22 - dy * 0.03 - dx * 0.015, x, y, 0.24));
    baseBuf[(ty - 5) * S + (tx - 5)] = tomRamp[4];
    baseBuf[(ty - 5) * S + (tx - 4)] = tomRamp[4];
  }

  // 4) Three crispy golden-brown round falafel balls
  for (const [fx0, fy0, r] of [[61,76,15],[102,76,15],[82,65,17]]) {
    paintEll(baseBuf, occ, fx0, fy0, r, r, (x, y, dx, dy, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const n = noise(x * 0.35, y * 0.35);
      const herb = hash2(x * 5, y * 7) > 0.94;
      if (herb) return letRamp[0];
      const crumb = hash2(x, y) > 0.85 ? -0.18 : 0;
      return shade(falRamp, 0.28 + 0.56 * z - dx * 0.018 - dy * 0.02 + (n - 0.5) * 0.25 + crumb, x, y, 0.32);
    });
  }

  // 5) Front rounded toasted pita pocket belly covering lower half
  for (let y = 79; y <= 140; y++) {
    const k = (y - 79) / 61;
    const rx = Math.round(60 * Math.sqrt(Math.max(0.05, 1 - k * k * 0.96)));
    for (let dx = -rx; dx <= rx; dx++) {
      const u = dx / Math.max(1, rx), x = cx + dx, idx = y * S + x;
      occ[idx] = 1;
      const n = noise(x * 0.16, y * 0.16);
      let v = 0.84 - u * 0.28 - k * 0.34 + (n - 0.5) * 0.14;
      if (y <= 82) v = y === 79 ? 0.32 : 0.96;
      // Signature pita blister sear spots
      for (const [bx, by, br] of [[-22,108,8.5],[27,101,6.8],[6,123,7.5],[-6,95,5.0]]) {
        const bd = Math.hypot(dx - bx, y - by);
        if (bd < br) v -= (1 - bd / br) * 0.58;
      }
      baseBuf[idx] = shade(pitaRamp, v, x, y, 0.32);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const shim = Math.sin(ph) > 0.25;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Glossy creamy white tahini sauce ribbon drizzled across falafel
    for (let dx = -30; dx <= 30; dx++) {
      const sy = Math.round(72 + Math.sin(dx * 0.26) * 8);
      for (let w = -3; w <= 3; w++) {
        const x = cx + dx, y = sy + w;
        const lv = w < 0 ? 0.96 : w > 1 ? 0.25 : (shim && Math.abs(dx) < 12 ? 1.0 : 0.72);
        buf[y * S + x] = shade(sauceRamp, lv, x, y, 0.22);
      }
    }

    // Two gentle thin white steam wisps curling upward
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 70 : 95;
      for (let j = 0; j < 28; j++) {
        const p = ((t / N) + i * 0.45 + j / 28) % 1;
        const y = 44 - j;
        if (y < 14) continue;
        const x = Math.round(bx + Math.sin(p * Math.PI * 2 + j * 0.28) * 3.8);
        fx[y * S + x] = j > 20 ? steamE : steamW;
        if (j < 16) fx[y * S + x + 1] = steamE;
      }
    }

    // Selective outline + un-outlined steam
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 110 ? outD : y < 68 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return falafel_pita_hi;
},
function(){
const shakshuka_pan_hi = (() => {
  // シャクシュカ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#14121d"), outM = hex("#222030"), outL = hex("#3c3c52");
  const ironRamp = [hex("#1f202c"), hex("#323444"), hex("#4a4e62"), hex("#696f86"), hex("#9097b0"), hex("#bfc6da")];
  const tomRamp = [hex("#7a1014"), hex("#a81c1a"), hex("#d42e22"), hex("#ee4f2f"), hex("#ff7f4a"), hex("#ffb478")];
  const whiteRamp = [hex("#bcc6db"), hex("#d6deed"), hex("#ebeff8"), hex("#ffffff")];
  const yolkRamp = [hex("#b85808"), hex("#e28612"), hex("#ffb626"), hex("#ffdc5c"), hex("#fff6b0")];
  const herbD = hex("#1e5e22"), herbL = hex("#58be44");
  const steamW = hex("#f8fbff"), steamE = hex("#d4e0f0");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          if (occ) occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);
  const cx = 76, cy = 96;

  // 1) Cast-iron handle extending right with hanging hole
  for (let y = cy - 10; y <= cy + 10; y++) {
    for (let x = 124; x <= 148; x++) {
      const endCorner = Math.max(0, x - 142) + Math.max(0, Math.abs(y - cy) - 4) > 7;
      if (endCorner) continue;
      if (Math.hypot(x - 137, y - cy) <= 4.2) continue;
      const idx = y * S + x;
      occ[idx] = 1;
      baseBuf[idx] = shade(ironRamp, 0.72 - ((y - (cy - 10)) / 20) * 0.55, x, y, 0.25);
    }
  }
  // Helper ear tab on left edge
  for (let y = cy - 8; y <= cy + 8; y++) {
    for (let x = 17; x <= 29; x++) {
      if (Math.hypot(Math.max(0, 21 - x), Math.max(0, Math.abs(y - cy) - 4)) > 4) continue;
      const idx = y * S + x;
      occ[idx] = 1;
      baseBuf[idx] = shade(ironRamp, 0.68 - ((y - (cy - 8)) / 16) * 0.52, x, y, 0.24);
    }
  }

  // 2) Cast-iron skillet body base & beveled metallic rim
  for (let y = cy; y <= cy + 36; y++) {
    const k = (y - cy) / 36;
    const rx = Math.round(56 * Math.sqrt(Math.max(0.28, 1 - k * k * 0.68)));
    for (let dx = -rx; dx <= rx; dx++) {
      const u = dx / Math.max(1, rx), x = cx + dx, idx = y * S + x;
      occ[idx] = 1;
      baseBuf[idx] = shade(ironRamp, u < -0.5 ? 0.36 - k * 0.2 : 0.14, x, y, 0.26);
    }
  }
  paintEll(baseBuf, occ, cx, cy, 56, 33, (x, y, dx, dy, d) => {
    let v = d > 0.90 && dy < 0 ? 0.85 : d > 0.84 ? 0.42 : 0.16;
    if (d > 0.88 && dy > 8) v = 0.24;
    return shade(ironRamp, v, x, y, 0.24);
  });

  // 3) Rich simmering red tomato sauce with chunky texture
  paintEll(baseBuf, occ, cx, cy, 46, 26, (x, y, dx, dy, d) => {
    const n = noise(x * 0.22, y * 0.22);
    let v = 0.48 + (n - 0.5) * 0.34 - d * 0.18 - dx * 0.005 - dy * 0.006;
    if (d > 0.84) v = 0.14;
    return shade(tomRamp, v, x, y, 0.32);
  });

  // 4) Two bright eggs nestled side by side
  for (const [ex, ey] of [[cx - 19, cy - 2], [cx + 19, cy + 3]]) {
    paintEll(baseBuf, null, ex, ey, 17, 12, (x, y, dx, dy, d) => shade(whiteRamp, 0.96 - d * 0.28 - dy * 0.04, x, y, 0.22));
    paintEll(baseBuf, null, ex, ey - 2, 8, 7, (x, y, dx, dy, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      return shade(yolkRamp, 0.34 + 0.58 * z - dx * 0.04 - dy * 0.05, x, y, 0.24);
    });
    baseBuf[(ey - 5) * S + (ex - 3)] = yolkRamp[4];
    baseBuf[(ey - 5) * S + (ex - 2)] = yolkRamp[4];
  }

  // Fresh green herb flecks
  for (const [hx, hy] of [[cx,cy-14],[cx+5,cy-11],[cx-2,cy+13],[cx+30,cy-13],[cx-33,cy+9],[cx+10,cy+17]]) {
    for (let oy = 0; oy < 3; oy++) for (let ox = 0; ox < 4; ox++) {
      baseBuf[(hy + oy) * S + (hx + ox)] = oy === 2 ? herbD : herbL;
    }
  }

  const bubs = [
    { x: cx - 36, y: cy - 7, off: 0 },
    { x: cx + 2, y: cy - 20, off: 12 },
    { x: cx + 33, y: cy + 12, off: 24 },
    { x: cx - 27, y: cy + 17, off: 36 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Simmering animated sauce bubbles
    for (const b of bubs) {
      const bt = (t + b.off) % 24;
      if (bt < 12) {
        const r = bt >= 3 && bt <= 8 ? 3.5 : 2.0;
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            buf[(b.y + dy) * S + (b.x + dx)] = (dx < 0 && dy < 0 && d < 2.2) ? whiteRamp[3] : d > r - 1.1 ? tomRamp[0] : tomRamp[4];
          }
        }
      }
    }

    // Three gentle steam wisps curling upward
    for (let i = 0; i < 3; i++) {
      const sx0 = cx - 26 + i * 26;
      for (let j = 0; j < 32; j++) {
        const p = ((t / N) + i * 0.33 + j / 32) % 1;
        const y = 60 - j - (i === 1 ? 5 : 0);
        if (y < 14) continue;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.28) * 4.5);
        fx[y * S + x] = j > 22 ? steamE : steamW;
        if (j < 18) fx[y * S + x + 1] = steamE;
      }
    }

    // Selective outline + un-outlined steam
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 112 ? outD : y < 74 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shakshuka_pan_hi;
},
function(){
const hummus_plate_hi = (() => {
  // フムスとピタ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#281a14"), outM = hex("#452f22"), outL = hex("#6b4c36");
  const plateRamp = [hex("#94a2be"), hex("#b8c4da"), hex("#d4dceb"), hex("#e7edf7"), hex("#f4f7fc"), hex("#ffffff")];
  const humRamp = [hex("#9d7b4a"), hex("#bf9b62"), hex("#dab980"), hex("#ecd39f"), hex("#f6e4bc"), hex("#fcf1d4")];
  const oilRamp = [hex("#9e6808"), hex("#cb8e10"), hex("#edb622"), hex("#ffda46"), hex("#fff288"), hex("#ffffff")];
  const papCol = hex("#b82418"), papHi = hex("#dc3b28"), herbCol = hex("#368a2c");
  const pitaRamp = [hex("#7a4a20"), hex("#a46c32"), hex("#cb924c"), hex("#e4b46e"), hex("#f2d094"), hex("#fce4b6")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          if (occ) occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }
  function drawPitaTri(buf, occ, x0, y0, x1, y1, x2, y2, bias) {
    const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
    const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = (x1 - x) * (y2 - y) - (x2 - x) * (y1 - y);
        const w1 = (x2 - x) * (y0 - y) - (x0 - x) * (y2 - y);
        const w2 = area - w0 - w1;
        if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) {
          const idx = y * S + x;
          const e0 = Math.abs(w0) / Math.abs(area);
          const e1 = Math.abs(w1) / Math.abs(area);
          const e2 = Math.abs(w2) / Math.abs(area);
          const minE = Math.min(e0, e1, e2);
          if (minE < 0.03 && occ[idx] && bias > 0) { buf[idx] = outD; continue; }
          occ[idx] = 1;
          const speck = hash2(x * 3, y * 5) > 0.90 ? -0.26 : 0;
          let v = 0.62 + bias - ((y - minY) / (maxY - minY)) * 0.28 + speck;
          if (minE < 0.12) v -= 0.18;
          buf[idx] = shade(pitaRamp, v, x, y, 0.30);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const cx = 72, cy = 96;

  // 1) Back pita triangle angled up-right behind bowl
  drawPitaTri(baseBuf, occ, 86, 70, 113, 33, 138, 70, -0.10);

  // 2) Shallow white ceramic plate
  paintEll(baseBuf, occ, cx, cy + 9, 57, 30, (x, y, dx, dy) => shade(plateRamp, 0.38 - dy * 0.015 - dx * 0.008, x, y, 0.26));
  paintEll(baseBuf, occ, cx, cy, 57, 30, (x, y, dx, dy, d) => {
    let v = 0.94 - dy * 0.005 - dx * 0.002;
    if (d > 0.88 && dy > 0) v = 0.54;
    else if (d > 0.72 && dy < -4) v = 0.66;
    return shade(plateRamp, v, x, y, 0.24);
  });

  // 3) Creamy beige hummus swirled concentrically
  paintEll(baseBuf, occ, cx - 2, cy - 2, 44, 22, (x, y, dx, dy, d) => {
    const ang = Math.atan2(dy / 22, dx / 44);
    const swirl = Math.sin(d * 18 - ang);
    return shade(humRamp, 0.58 + swirl * 0.34 - dx * 0.004 - dy * 0.006, x, y, 0.30);
  });

  // 4) Red paprika flecks & tiny green parsley specks around oil pool
  for (const [ox, oy] of [[-15,-7],[-10,-10],[6,-7],[11,5],[-7,7],[1,-5],[-2,3],[-20,0],[13,-2],[-12,5],[16,3],[-16,-3]]) {
    const rx = cx - 2 + ox, ry = cy - 2 + oy;
    baseBuf[ry * S + rx] = papCol;
    baseBuf[ry * S + rx + 1] = papHi;
    baseBuf[(ry + 1) * S + rx] = papCol;
  }
  for (const [ox, oy] of [[-8,-2],[6,-5],[0,4]]) {
    const rx = cx - 2 + ox, ry = cy - 2 + oy;
    baseBuf[ry * S + rx] = herbCol; baseBuf[ry * S + rx + 1] = herbCol;
    baseBuf[(ry + 1) * S + rx] = herbCol;
  }

  // 5) Front crisp golden pita triangle wedge
  drawPitaTri(baseBuf, occ, 102, 82, 146, 61, 140, 111, 0.08);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const shX = Math.round(Math.sin(ph) * 8);
    buf.set(baseBuf);
    data.fill(0);

    // Shimmering pooled golden olive oil in center well
    paintEll(buf, null, cx - 2, cy - 2, 17, 10, (x, y, dx, dy, d) => {
      let v = 0.68 - d * 0.36 - dy * 0.04;
      if (Math.abs(dx - shX) <= 3 && dy === -2) v = 1.0;
      else if (Math.abs(dx + shX) <= 2 && dy === 2) v = 0.94;
      return shade(oilRamp, v, x, y, 0.24);
    });
    if (Math.sin(ph) > 0.25) {
      const gx = cx - 2 + shX, gy = cy - 4;
      buf[gy * S + gx] = oilRamp[5];
      buf[gy * S + gx + 1] = oilRamp[5];
      if (Math.sin(ph) > 0.7) buf[(gy - 1) * S + gx] = oilRamp[4];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 106 ? outD : y < 60 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hummus_plate_hi;
},
function(){
const quesadilla_wedge_hi = (() => {
  // ケサディーヤ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2e160e"), outM = hex("#522816"), outL = hex("#844720");
  const tortRamp = [hex("#6a2c0e"), hex("#924418"), hex("#ba6624"), hex("#dc903a"), hex("#efb45a"), hex("#f9d282"), hex("#ffe8b4")];
  const chzRamp = [hex("#b66c0a"), hex("#dc9412"), hex("#f6bc22"), hex("#ffd94a"), hex("#fff096"), hex("#ffffff")];
  const tomRamp = [hex("#9a1618"), hex("#d42c24"), hex("#f6563e")];
  const herbCol = hex("#368e2a");
  const steamW = hex("#f8fbff"), steamE = hex("#d4e0f0");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const fx = new Uint32Array(S * S);

  function drawWedge(ox, oy, rx, ry, dripExtra, sepDark) {
    // 1) Exposed gooey cheese & tomato filling along flat bottom seam
    for (let dx = -rx + 4; dx <= rx - 4; dx++) {
      for (let dy = -4; dy <= 10; dy++) {
        const x = ox + dx, y = oy + dy, idx = y * S + x;
        occ[idx] = 1;
        let col = shade(chzRamp, dy > 5 ? 0.25 : 0.68 - Math.abs(dx) * 0.005, x, y, 0.26);
        if ((dx >= -32 && dx <= -19) || (dx >= 10 && dx <= 23)) {
          col = shade(tomRamp, dy > 5 ? 0.2 : 0.72, x, y, 0.22);
        } else if (Math.abs(dx + 6) <= 2 && dy >= 2 && dy <= 5) col = herbCol;
        buf[idx] = col;
      }
    }
    // Dripping glossy melted cheese lobes
    for (const [ldx, lh] of [[-22, 10], [-2, 16 + dripExtra], [24, 12]]) {
      for (let k = 0; k <= lh; k++) {
        const w = Math.round(5.5 - (k / lh) * 2.5);
        for (let wx = -w; wx <= w; wx++) {
          const x = ox + ldx + wx, y = oy + 7 + k, idx = y * S + x;
          occ[idx] = 1;
          let v = 0.68 - (k / lh) * 0.28 - (wx / Math.max(1, w)) * 0.25;
          if (wx < 0 && k < lh - 3 && Math.abs(wx + 2) < 1.5) v = 0.96;
          buf[idx] = shade(chzRamp, v, x, y, 0.24);
        }
      }
    }
    // 2) Crisp half-moon grilled tortilla dome with diagonal net grill marks
    for (let dy = -ry; dy <= 0; dy++) {
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
      for (let dx = -hw; dx <= hw; dx++) {
        const x = ox + dx, y = oy + dy, idx = y * S + x;
        if (sepDark && (Math.abs(dx) >= hw - 2 || dy === -ry) && occ[idx]) {
          buf[idx] = outD; continue;
        }
        occ[idx] = 1;
        const n = noise(x * 0.2, y * 0.2);
        let v = 0.68 - (dx / Math.max(1, hw)) * 0.20 - (dy + ry) / ry * 0.14 + (n - 0.5) * 0.22;
        if (dy > -4) v = 0.86;
        const g1 = ((dx + dy + 144) % 24) <= 2;
        const g2 = ((dx - dy + 144) % 24) <= 2;
        if ((g1 || g2) && dy < -3 && Math.abs(dx) < hw - 4) {
          v = (g1 && g2) ? 0.16 : 0.38;
        }
        buf[idx] = shade(tortRamp, v, x, y, 0.34);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dripExtra = Math.round((Math.sin(ph) * 0.5 + 0.5) * 7);
    buf.fill(0); occ.fill(0); fx.fill(0); data.fill(0);

    drawWedge(65, 86, 48, 39, 0, false);
    drawWedge(95, 111, 51, 41, dripExtra, true);

    // Glossy cheese shine speck
    if (Math.sin(ph) > 0.25) {
      const sy = 124 + Math.min(5, dripExtra);
      buf[sy * S + 91] = chzRamp[5];
      buf[sy * S + 92] = chzRamp[5];
      buf[(sy + 1) * S + 91] = chzRamp[4];
    }

    // Two gentle rising steam wisps
    for (let i = 0; i < 2; i++) {
      const sx0 = 63 + i * 38;
      for (let j = 0; j < 26; j++) {
        const p = ((t / N) + i * 0.5 + j / 26) % 1;
        const y = (i === 0 ? 43 : 64) - j;
        if (y < 14) continue;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.3) * 4);
        fx[y * S + x] = j > 18 ? steamE : steamW;
        if (j < 14) fx[y * S + x + 1] = steamE;
      }
    }

    // Selective outline + un-outlined steam
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 112 ? outD : y < 60 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quesadilla_wedge_hi;
},
function(){
const gnocchi_plate_hi = (() => {
  // トマトソースニョッキ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2c1214"), outM = hex("#521b1b"), outL = hex("#7e2824");
  const tomRamp = [hex("#760f16"), hex("#a41a1d"), hex("#d02924"), hex("#ea4934"), hex("#ff7c52"), hex("#ffb48a")];
  const gnoRamp = [hex("#9e7844"), hex("#c89e5e"), hex("#e4c27e"), hex("#f4dc9e"), hex("#fdefc4"), hex("#fff9df")];
  const chzRamp = [hex("#c4cee0"), hex("#dfe6f2"), hex("#f4f7fc"), hex("#ffffff")];
  const basilRamp = [hex("#16521f"), hex("#2c802e"), hex("#4eb03c"), hex("#84d85e"), hex("#b8f08c")];
  const steamW = hex("#f8fbff"), steamE = hex("#d4e0f0");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function paintEll(buf, occ, cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) {
          const x = cx + dx, y = cy + dy, idx = y * S + x;
          if (occ) occ[idx] = 1;
          buf[idx] = fn(x, y, dx, dy, d);
        }
      }
    }
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);

  // 1) Rich tomato sauce base pool (no plate)
  paintEll(baseBuf, occ, 82, 111, 61, 26, (x, y, dx, dy, d) => shade(tomRamp, 0.46 - d * 0.28 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.16, x, y, 0.28));
  paintEll(baseBuf, occ, 43, 105, 19, 14, (x, y, dx, dy, d) => shade(tomRamp, 0.42 - d * 0.28 - dy * 0.03, x, y, 0.26));
  paintEll(baseBuf, occ, 121, 107, 19, 14, (x, y, dx, dy, d) => shade(tomRamp, 0.38 - d * 0.28 - dy * 0.03, x, y, 0.26));

  function drawGnocchi(gx, gy, rx, ry, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -ry - 4; dy <= ry + 4; dy++) {
      for (let dx = -rx - 4; dx <= rx + 4; dx++) {
        const lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs;
        const d = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry);
        if (d > 1.0) continue;
        const x = gx + dx, y = gy + dy, idx = y * S + x;
        occ[idx] = 1;
        const groove = Math.sin((lx + 40) * 0.85);
        const z = Math.sqrt(Math.max(0, 1 - d));
        let v = 0.56 + 0.32 * z - (ly / ry) * 0.22 + groove * 0.16;
        if (ly > ry * 0.62) { baseBuf[idx] = shade(tomRamp, 0.48 - ly * 0.02, x, y, 0.24); continue; }
        baseBuf[idx] = shade(gnoRamp, v, x, y, 0.28);
      }
    }
  }

  // 2) Piled fork-ridged potato gnocchi dumplings
  drawGnocchi(57, 83, 21, 14, -0.35);
  drawGnocchi(107, 85, 21, 14, 0.35);
  drawGnocchi(82, 73, 21, 14, 0.12);
  drawGnocchi(44, 106, 19, 13, 0.28);
  drawGnocchi(78, 104, 21, 14, -0.20);
  drawGnocchi(114, 108, 21, 13, -0.28);

  // Subtle sauce rim & highlights
  paintEll(baseBuf, null, 82, 92, 40, 16, (x, y, dx, dy, d) => {
    const n = noise(x * 0.22, y * 0.22);
    return shade(tomRamp, 0.54 - d * 0.30 - dx * 0.005 - dy * 0.015 + (n - 0.5) * 0.16, x, y, 0.28);
  });

  // Soft white melted mozzarella cheese dollops
  for (const [mx, my, rx, ry] of [[60,92,12,7],[100,88,10,7],[80,81,10,5]]) {
    paintEll(baseBuf, null, mx, my, rx, ry, (x, y, dx, dy, d) => shade(chzRamp, 0.92 - d * 0.36 - dy * 0.05, x, y, 0.22));
  }

  // Two sculpted fresh veined basil leaves perched on top
  function drawBasil(bx, by, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs;
        const w = 10.5 * (1 - (ly / 16.5) * (ly / 16.5));
        if (Math.abs(ly) <= 15.5 && Math.abs(lx) <= w) {
          const x = bx + dx, y = by + dy, idx = y * S + x;
          occ[idx] = 1;
          const vein = Math.abs(lx) < 1.3 || Math.abs((Math.abs(lx) - (ly + 14) * 0.3) % 6 - 3) < 0.8 && Math.abs(lx) < w * 0.7;
          let v = 0.56 - (Math.abs(lx) / Math.max(1, w)) * 0.28 - ly * 0.018;
          if (vein && ly < 8) v += 0.22;
          baseBuf[idx] = shade(basilRamp, v, x, y, 0.26);
        }
      }
    }
  }
  drawBasil(74, 62, -0.6);
  drawBasil(94, 64, 0.65);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = Math.round(Math.sin(ph) * 10);
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Moving glossy tomato sauce highlight
    for (let dy = -6; dy <= -2; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (dx * dx / 25 + dy * dy / 4 <= 1) {
          buf[(91 + dy) * S + (82 + sheenX + dx)] = dy === -4 ? hex("#ffffff") : tomRamp[5];
        }
      }
    }

    // Two gentle thin rising steam wisps
    for (let i = 0; i < 2; i++) {
      const sx0 = 62 + i * 39;
      for (let j = 0; j < 28; j++) {
        const p = ((t / N) + i * 0.48 + j / 28) % 1;
        const y = 45 - j;
        if (y < 14) continue;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.28) * 4.2);
        fx[y * S + x] = j > 20 ? steamE : steamW;
        if (j < 16) fx[y * S + x + 1] = steamE;
      }
    }

    // Selective outline + un-outlined steam
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 110 ? outD : y < 60 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gnocchi_plate_hi;
}
]);
