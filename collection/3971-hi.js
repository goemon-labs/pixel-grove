window.pixelBatch("3971-hi",[
function(){
const risotto_mushroom_hi = (() => {
  // きのこリゾット 12fps・48コマ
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

  const outD = hex("#2c1c12"), outM = hex("#4c301c"), outL = hex("#7a5432");
  const risRamp = [hex("#9e7d3c"), hex("#c4a256"), hex("#dfc278"), hex("#f0d998"), hex("#f9e9bd"), hex("#fff7de"), hex("#ffffff")];
  const mushRamp = [hex("#452513"), hex("#693b1f"), hex("#8f5732"), hex("#b57c52"), hex("#d4a478"), hex("#e9c7a0")];
  const herbD = hex("#1f6426"), herbL = hex("#58bc42");
  const steamW = hex("#ffffff"), steamE = hex("#d8e4f2");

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

  // Creamy golden-ivory arborio risotto mound (no plate)
  paintEll(baseBuf, occ, 82, 111, 63, 27, (x, y, dx, dy, d) => {
    const grain = Math.sin(dx * 0.62 + Math.sin(dy * 0.5) * 1.3) + Math.cos(dy * 0.72);
    let v = 0.52 + grain * 0.16 - dy * 0.015 - d * 0.22;
    return shade(risRamp, v, x, y, 0.30);
  });
  paintEll(baseBuf, occ, 82, 92, 47, 24, (x, y, dx, dy, d) => {
    const grain = Math.sin(dx * 0.68 - dy * 0.54);
    let v = 0.60 + grain * 0.18 - d * 0.22 - dy * 0.012;
    return shade(risRamp, v, x, y, 0.30);
  });

  // Plump individual rice grain highlights
  for (let i = 0; i < 36; i++) {
    const rx = 38 + ((i * 29) % 88);
    const ry = 82 + ((i * 19) % 44);
    if (occ[ry * S + rx]) {
      baseBuf[ry * S + rx] = risRamp[5];
      baseBuf[ry * S + rx + 1] = risRamp[5];
      baseBuf[ry * S + rx + 2] = risRamp[4];
      baseBuf[(ry + 1) * S + rx + 1] = risRamp[3];
    }
  }

  function drawMushroomSlice(mx, my, rot) {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs;
        const inCap = ly <= 1.2 && (lx * lx) / 225 + (ly * ly) / 144 <= 1.0;
        const inStem = ly > 1.2 && ly <= 13 && Math.abs(lx) <= 6.2;
        if (!inCap && !inStem) continue;
        const x = mx + dx, y = my + dy, idx = y * S + x;
        occ[idx] = 1;
        let v;
        if (inCap) {
          v = (ly < -5 || Math.abs(lx) > 10.5) ? 0.18 : ly < -1.5 ? 0.48 : 0.80;
          if (ly > -2 && ly < 1.2 && Math.abs(lx) > 3.5) v = 0.28 + Math.sin(lx * 1.4) * 0.12;
          if (hash2(x, y) > 0.90) v -= 0.14;
        } else {
          v = lx > 2.2 || ly > 10 ? 0.42 : 0.84;
        }
        baseBuf[idx] = shade(mushRamp, v, x, y, 0.26);
      }
    }
  }

  // Sautéed golden-brown sliced mushrooms generously arranged
  drawMushroomSlice(56, 85, -0.45);
  drawMushroomSlice(106, 87, 0.50);
  drawMushroomSlice(82, 72, 0.10);
  drawMushroomSlice(70, 105, -0.20);
  drawMushroomSlice(96, 107, 0.35);

  // Finely chopped fresh green parsley garnish
  for (const [hx, hy] of [[82,88],[85,91],[50,99],[114,102],[68,73],[95,71],[78,116],[58,112],[104,116],[88,99]]) {
    for (let oy = 0; oy < 3; oy++) for (let ox = 0; ox < 4; ox++) {
      baseBuf[(hy + oy) * S + (hx + ox)] = oy === 2 ? herbD : herbL;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenX = 38 + (t / N) * 88;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Subtle creamy starch gloss gliding horizontally across risotto grains
    for (let y = 78; y <= 122; y++) {
      for (let x = Math.max(30, Math.floor(sheenX - 6)); x <= Math.min(134, Math.ceil(sheenX + 6)); x++) {
        const idx = y * S + x;
        if (baseBuf[idx] === risRamp[4] || baseBuf[idx] === risRamp[3]) {
          if (Math.abs(x - sheenX) < 3.5 && ((x + y) & 1) === 0) buf[idx] = risRamp[6];
        }
      }
    }

    // Two delicate white rising steam wisps
    for (let i = 0; i < 2; i++) {
      const sx0 = 60 + i * 44;
      for (let j = 0; j < 32; j++) {
        const p = ((t / N) + i * 0.5 + j / 32) % 1;
        const y = 56 - j;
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
return risotto_mushroom_hi;
},
function(){
const biryani_plate_hi = (() => {
  // ビリヤニ 12fps・48コマ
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

  const outD = hex("#2a1610"), outM = hex("#4c2618"), outL = hex("#7a4422");
  const wRice = [hex("#c8cedc"), hex("#e2e6f0"), hex("#f5f7fb"), hex("#ffffff")];
  const yRice = [hex("#b67a0e"), hex("#dc9e18"), hex("#f6c22e"), hex("#ffe16a")];
  const oRice = [hex("#9d320e"), hex("#cc4e18"), hex("#ee7224"), hex("#ffa24a")];
  const chikRamp = [hex("#5c200e"), hex("#8c3416"), hex("#bd4f20"), hex("#e07634"), hex("#f5ab5a"), hex("#ffe0a4")];
  const boneRamp = [hex("#c8cbd6"), hex("#e8eaf2"), hex("#ffffff")];
  const yolkRamp = [hex("#be6a0c"), hex("#ec9c18"), hex("#ffd038"), hex("#fff2a0")];
  const herbD = hex("#1e5e22"), herbL = hex("#58be44");
  const steamW = hex("#ffffff"), steamE = hex("#d8e4f2");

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
  const fx = new Uint8Array(S * S);

  // 1) Fluffy rounded dome mound of tri-color basmati rice (no plate)
  const lobes = [[82,82,36,27],[51,106,31,24],[113,109,31,24],[82,112,54,27]];
  for (const [lx, ly, rx, ry] of lobes) {
    paintEll(baseBuf, occ, lx, ly, rx, ry, (x, y) => {
      const warp = Math.sin(y * 0.11 - x * 0.04) * 1.1 + (hash2(x >> 2, y >> 2) - 0.5) * 1.0;
      const wave = Math.sin(x * 0.065 + y * 0.04 + warp * 0.75);
      const grain = Math.sin(x * 0.8 + y * 1.4) * Math.cos(x * 0.5 - y * 0.9);
      const ramp = wave < -0.28 ? oRice : wave > 0.24 ? yRice : wRice;
      let v = 0.66 + grain * 0.28 - (y > 122 ? (y - 122) * 0.032 : 0) - (hash2(x, y) > 0.9 ? 0.22 : 0);
      return shade(ramp, v, x, y, 0.28);
    });
  }

  // 2) Caramelized roasted chicken drumstick on left slope with crisp separation rim
  paintEll(baseBuf, occ, 38, 108, 7, 5, (x, y, dx, dy, d) => d > 0.72 ? outM : shade(boneRamp, 0.72 - dy * 0.1, x, y, 0.22));
  paintEll(baseBuf, occ, 63, 99, 22, 15, (x, y, dx, dy, d) => {
    if (d > 0.89 && dy > 2) return chikRamp[0];
    const z = Math.sqrt(Math.max(0, 1 - d));
    return shade(chikRamp, 0.24 + 0.56 * z - dx * 0.015 - dy * 0.025 + (hash2(x, y) > 0.93 ? -0.18 : 0), x, y, 0.30);
  });

  // 3) Crisp halved boiled egg nestled on right slope
  paintEll(baseBuf, occ, 106, 99, 17, 12, (x, y, dx, dy, d) => shade(wRice, 0.92 - d * 0.30 - dy * 0.03, x, y, 0.22));
  paintEll(baseBuf, occ, 106, 96, 10, 7, (x, y, dx, dy, d) => {
    const z = Math.sqrt(Math.max(0, 1 - d));
    return shade(yolkRamp, 0.30 + 0.62 * z - dx * 0.03 - dy * 0.05, x, y, 0.22);
  });
  baseBuf[93 * S + 103] = yolkRamp[3];

  // 4) Fresh green mint & cilantro sprigs crowning mound
  for (const [lx, ly, r] of [[75,60,7],[84,58,8],[92,62,6],[67,65,6],[114,82,5],[46,84,5]]) {
    paintEll(baseBuf, occ, lx, ly, r, Math.max(4, r - 2), (x, y, dx, dy, d) => dy > 1 || d > 0.78 ? herbD : herbL);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Subtle glaze shimmer on roasted drumstick
    if (Math.sin(ph) > 0.1) {
      buf[91 * S + 55] = chikRamp[5];
      buf[91 * S + 56] = chikRamp[5];
      buf[92 * S + 56] = chikRamp[4];
    }

    // Three delicate aromatic white steam wisps curling upward
    for (let i = 0; i < 3; i++) {
      const sx0 = 55 + i * 27;
      for (let j = 0; j < 32; j++) {
        const p = ((t / N) + i * 0.34 + j / 32) % 1;
        const y = (i === 1 ? 49 : 60) - j;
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
          data[i] = y > 110 ? outD : y < 64 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return biryani_plate_hi;
},
function(){
const croffle_plate_hi = (() => {
  // クロッフル 12fps・48コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2c160e"), outM = hex("#4e2715"), outL = hex("#7f4420");
  const crofRamp = [hex("#5c260d"), hex("#823b15"), hex("#aa561f"), hex("#cd762e"), hex("#e69844"), hex("#f6bc64"), hex("#ffdc92"), hex("#fff2c8")];
  const syrRamp = [hex("#8e4a08"), hex("#c2700e"), hex("#e89a1a"), hex("#fcbd2e"), hex("#ffdd66"), hex("#fff6bd"), hex("#ffffff")];
  const crmRamp = [hex("#aeb8ce"), hex("#cbd3e4"), hex("#e2e7f2"), hex("#f3f6fc"), hex("#ffffff")];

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
  const cx = 82, cy = 99;

  // 1) Layered flaky croissant base wall + tapered end tips (no plate/fork)
  paintEll(baseBuf, occ, cx - 53, cy + 7, 13, 12, (x, y, dx, dy, d) => shade(crofRamp, 0.44 - d * 0.24 - dy * 0.03, x, y, 0.28));
  paintEll(baseBuf, occ, cx + 53, cy + 7, 13, 12, (x, y, dx, dy, d) => shade(crofRamp, 0.36 - d * 0.24 - dy * 0.03, x, y, 0.28));
  paintEll(baseBuf, occ, cx, cy + 12, 60, 31, (x, y, dx, dy, d) => {
    const layer = Math.sin(y * 1.45) * 0.14;
    return shade(crofRamp, 0.46 + layer - dy * 0.015 - dx * 0.005, x, y, 0.32);
  });

  // 2) Crisp golden diagonal waffle grid top surface
  paintEll(baseBuf, occ, cx, cy - 2, 58, 31, (x, y, dx, dy, d) => {
    const u = dx * 0.72 + dy * 1.15;
    const v = -dx * 0.72 + dy * 1.15;
    const cu = ((u + 300) % 19.5) / 19.5;
    const cv = ((v + 300) % 19.5) / 19.5;
    const inP = cu > 0.22 && cu < 0.80 && cv > 0.22 && cv < 0.80 && d < 0.86;
    if (inP) {
      return shade(crofRamp, (cu < 0.4 || cv < 0.4) ? 0.10 : 0.34, x, y, 0.28);
    }
    return shade(crofRamp, 0.74 - dx * 0.004 - dy * 0.010 - (d > 0.85 && dy > 4 ? 0.26 : 0), x, y, 0.30);
  });

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dripExt = Math.round((Math.sin(ph) * 0.5 + 0.5) * 10);
    buf.set(baseBuf);
    data.fill(0);

    // 3) Glossy golden maple syrup pool + stretching animated drips
    paintEll(buf, null, cx, cy - 7, 34, 17, (x, y, dx, dy, d) => {
      let v = 0.64 - d * 0.34 - dx * 0.005 - dy * 0.015;
      return shade(syrRamp, v, x, y, 0.24);
    });
    const drips = [{ ox: -27, h: 21 }, { ox: -5, h: 29 + dripExt }, { ox: 19, h: 24 }, { ox: 34, h: 15 }];
    for (const d of drips) {
      for (let k = 0; k <= d.h; k++) {
        const w = k === d.h ? 2 : k > d.h - 6 ? 4 : 5.5;
        for (let wx = -Math.ceil(w); wx <= Math.ceil(w); wx++) {
          if (Math.abs(wx) > w) continue;
          const x = cx + d.ox + wx, y = cy + 3 + k;
          let v = 0.62 - (wx / Math.max(1, w)) * 0.28 - (k / d.h) * 0.16;
          if (wx < -1 && k < d.h - 3) v = Math.max(v, 0.84);
          if (d.ox === -5 && k === d.h - 4 && wx === -2) v = 1.0;
          buf[y * S + x] = shade(syrRamp, v, x, y, 0.22);
        }
      }
    }

    // 4) Fluffy swirled pure-white whipped cream puff crowning the croffle
    const tiers = [[0, -19, 24, 14], [0, -34, 19, 14], [-2, -49, 12, 12]];
    for (const [ox, oy, rx, ry] of tiers) {
      paintEll(buf, occ, cx + ox, cy + oy, rx, ry, (x, y, dx, dy, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        let v = 0.56 + 0.46 * z - dx * 0.012 - dy * 0.022;
        if (dy > ry * 0.55) v -= 0.24;
        return shade(crmRamp, v, x, y, 0.24);
      });
    }
    // Delicate curled swirl peak tip
    for (let k = 0; k <= 10; k++) {
      const px = cx - 3 + Math.round(k * 0.25), py = cy - 60 - Math.round((10 - k) * 0.4);
      for (let w = 0; w <= (k >> 1); w++) {
        buf[(py + w) * S + (px + w)] = w > 2 ? crmRamp[1] : crmRamp[4];
        occ[(py + w) * S + (px + w)] = 1;
      }
    }

    // Travelling bright syrup glint
    const gx = cx - 22 + Math.round((t / N) * 44);
    if (gx >= cx - 24 && gx <= cx + 22) {
      buf[(cy - 2) * S + gx] = syrRamp[6];
      buf[(cy - 2) * S + gx + 1] = syrRamp[5];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 110 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return croffle_plate_hi;
},
function(){
const opera_cake_hi = (() => {
  // オペラケーキ 12fps・48コマ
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

  const outD = hex("#180d10"), outM = hex("#2e1818"), outL = hex("#522f28");
  const glazeRamp = [hex("#1f0f0e"), hex("#331a16"), hex("#4d2a22"), hex("#764638"), hex("#b2c4d6"), hex("#ffffff")];
  const ganRamp = [hex("#24110f"), hex("#3a1c17"), hex("#542a21")];
  const cofRamp = [hex("#5c311b"), hex("#824829"), hex("#aa663c"), hex("#c88656")];
  const spgRamp = [hex("#a47036"), hex("#c6904c"), hex("#e0b26e"), hex("#f0cf92")];
  const goldRamp = [hex("#aa720e"), hex("#dc9e18"), hex("#ffd43b"), hex("#fff6b0"), hex("#ffffff")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);

  const layers = [
    { h: 7, ramp: glazeRamp, b: 0.14 },
    { h: 8, ramp: spgRamp, b: 0.72, pore: true },
    { h: 7, ramp: cofRamp, b: 0.66 },
    { h: 7, ramp: ganRamp, b: 0.52 },
    { h: 8, ramp: spgRamp, b: 0.68, pore: true },
    { h: 7, ramp: cofRamp, b: 0.62 },
    { h: 7, ramp: ganRamp, b: 0.48 },
    { h: 8, ramp: spgRamp, b: 0.62, pore: true }
  ];
  const totalH = 59;

  // Front-left layered face (x: 22..112, sloping down-right +19px)
  for (let x = 22; x <= 112; x++) {
    const u = (x - 22) / 90;
    const topY = Math.round(68 + u * 19);
    let acc = 0;
    for (const l of layers) {
      for (let k = 0; k < l.h; k++) {
        const y = topY + acc + k, idx = y * S + x;
        occ[idx] = 1;
        let v = l.b - (k / l.h) * 0.18;
        if (l.pore && hash2(x, y) > 0.84) v -= 0.30;
        baseBuf[idx] = shade(l.ramp, v, x, y, 0.25);
      }
      acc += l.h;
    }
    baseBuf[(topY + totalH) * S + x] = glazeRamp[0];
    occ[(topY + totalH) * S + x] = 1;
  }

  // Right side layered face receding back-right (depth 30px)
  for (let s = 0; s <= 30; s++) {
    const x = 112 + s;
    const topY = Math.round(87 - s * 0.90);
    let acc = 0;
    for (const l of layers) {
      for (let k = 0; k < l.h; k++) {
        const y = topY + acc + k, idx = y * S + x;
        occ[idx] = 1;
        let v = l.b - 0.38 - (k / l.h) * 0.12;
        if (s === 0) { baseBuf[idx] = outD; continue; }
        if (l.pore && hash2(x, y) > 0.84) v -= 0.24;
        baseBuf[idx] = shade(l.ramp, v, x, y, 0.22);
      }
      acc += l.h;
    }
    baseBuf[(topY + totalH) * S + x] = glazeRamp[0];
    occ[(topY + totalH) * S + x] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = -32 + (t / N) * 160;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Glossy mirror-glaze dark chocolate top with sliding diagonal reflection
    for (let s = 0; s <= 30; s++) {
      for (let uPx = 0; uPx <= 90; uPx++) {
        const x = 22 + uPx + s;
        const y = Math.round(68 + (uPx / 90) * 19 - s * 0.90);
        const idx = y * S + x;
        occ[idx] = 1;
        let col = (s <= 2 || uPx <= 2) ? glazeRamp[2] : glazeRamp[1];
        const dist = Math.abs((uPx + s * 1.45) - sheenPos);
        if (dist < 5.0) col = glazeRamp[5];
        else if (dist < 9.5) col = glazeRamp[4];
        else if (dist < 14.0) col = glazeRamp[3];
        buf[idx] = col;
        buf[(y + 1) * S + x] = col;
      }
    }
    // Crisp dark rim overhang under mirror top
    for (let x = 22; x <= 112; x++) {
      const topY = Math.round(68 + ((x - 22) / 90) * 19);
      buf[(topY + 4) * S + x] = glazeRamp[0];
    }

    // Delicate glittering gold leaf flake perched near center-top
    const gx = 79, gy = 63;
    const gBright = t >= 10 && t <= 26;
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -9; dx <= 8; dx++) {
        if ((dx * dx) / 68 + (dy * dy) / 28 <= 1.0 && !(dx > 5 && dy < -3)) {
          let v = 0.62 - dx * 0.04 - dy * 0.05;
          if (gBright && dx <= 1 && dy <= 0) v = 0.96;
          buf[(gy + dy) * S + (gx + dx)] = shade(goldRamp, v, gx + dx, gy + dy, 0.22);
        }
      }
    }
    if (gBright && t >= 14 && t <= 23) {
      for (const [ox, oy, c] of [[0,-11,4],[0,-9,3],[-13,-2,4],[-11,-2,3],[12,-2,4],[0,7,3]]) {
        fx[(gy + oy) * S + (gx + ox)] = goldRamp[c];
      }
    }

    // Selective outline + un-outlined sparkle
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 110 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opera_cake_hi;
},
function(){
const sacher_torte_hi = (() => {
  // ザッハトルテ 12fps・48コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#1a0e12"), outM = hex("#301818"), outL = hex("#582e26");
  const chocoRamp = [hex("#210f0d"), hex("#381a15"), hex("#522820"), hex("#723a2c"), hex("#96523e"), hex("#be745c"), hex("#e6b6a2"), hex("#ffffff")];
  const jamRamp = [hex("#8f4614"), hex("#cb6d20"), hex("#e69334")];
  const crmRamp = [hex("#aab5cc"), hex("#c8d0e3"), hex("#e1e6f2"), hex("#f3f6fc"), hex("#ffffff")];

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

  // Curved thick chocolate rear lip
  for (let y = 39; y <= 145; y++) {
    const v = (y - 39) / 106;
    const xBase = 108 + Math.round(Math.sin(Math.min(1, v * 1.4) * Math.PI) * 7);
    for (let k = -4; k <= 3; k++) {
      if (y > 96 && k > 1) continue;
      const idx = y * S + (xBase + k);
      occ[idx] = 1;
      baseBuf[idx] = shade(chocoRamp, k < 0 ? 0.25 : 0.08, xBase + k, y, 0.22);
    }
  }

  // Right-rear wall visible behind side edge
  for (let u = 80; u <= 86; u++) {
    for (let k = 0; k <= 50; k++) {
      const x = 22 + u, y = 94 + k;
      occ[y * S + x] = 1;
      baseBuf[y * S + x] = chocoRamp[0];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = -18 + (t / N) * 145;
    buf.set(baseBuf);
    data.fill(0);

    // 1) Glossy chocolate-coated triangular top surface
    for (let u = 0; u <= 86; u++) {
      const f = u / 86;
      const x = 22 + u;
      const yTop = Math.round(80 - f * 41);
      const yBot = Math.round(80 + f * 15);
      for (let y = yTop; y <= yBot; y++) {
        const idx = y * S + x;
        occ[idx] = 1;
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        let lv = 0.34 - v * 0.14 + f * 0.22;
        if (u > 77) lv += 0.14;
        const diag = u * 1.1 + (y - 48) * 0.65;
        const dist = Math.abs(diag - sheenPos);
        if (dist < 4.2) lv = 1.0;
        else if (dist < 8.5) lv = Math.max(lv, 0.72);
        buf[idx] = shade(chocoRamp, lv, x, y, 0.26);
      }
    }

    // 2) Vertical front side face with faint golden apricot jam seam
    for (let u = 0; u <= 86; u++) {
      const f = u / 86;
      const x = 22 + u;
      const yStart = Math.round(80 + f * 15);
      for (let k = 0; k <= 51; k++) {
        const y = yStart + k, idx = y * S + x;
        occ[idx] = 1;
        if (k === 0) { buf[idx] = outD; continue; }
        if (k >= 24 && k <= 27) {
          buf[idx] = shade(jamRamp, k === 25 ? 0.85 : 0.42, x, y, 0.2);
          continue;
        }
        let lv = 0.14;
        if (k <= 4) lv = 0.36;
        else if (u < 10) lv = 0.28;
        if (Math.abs(u - sheenPos * 0.82) < 4.5 && k >= 4 && k <= 44) lv = Math.max(lv, 0.48);
        buf[idx] = shade(chocoRamp, lv, x, y, 0.24);
      }
    }

    // 3) Plump round dollop of pure-white whipped cream perched right beside cake
    const wx = 121, wy = 115;
    for (const [ox, oy, rx, ry] of [[0, 6, 24, 17], [0, -7, 17, 12], [-2, -19, 10, 10]]) {
      paintEll(buf, occ, wx + ox, wy + oy, rx, ry, (x, y, dx, dy, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        let v = 0.56 + 0.44 * z - dx * 0.014 - dy * 0.022;
        if (dy > ry * 0.55) v -= 0.22;
        return shade(crmRamp, v, x, y, 0.22);
      });
    }
    for (let k = 0; k <= 7; k++) {
      buf[(wy - 31 + k) * S + (wx - 2 + (k >> 2))] = crmRamp[4];
      occ[(wy - 31 + k) * S + (wx - 2 + (k >> 2))] = 1;
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 114 ? outD : y < 60 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sacher_torte_hi;
},
function(){
const panna_cotta_hi = (() => {
  // パンナコッタ 12fps・36コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#2b121c"), outM = hex("#4c1a2a"), outL = hex("#7a283e");
  const pcRamp = [hex("#9ea8c2"), hex("#bec7dc"), hex("#d8deec"), hex("#eaedf5"), hex("#f5f7fc"), hex("#ffffff")];
  const berryRamp = [hex("#6b081b"), hex("#9c0e2a"), hex("#ca183b"), hex("#eb3252"), hex("#ff6880"), hex("#ffa8b6"), hex("#ffffff")];
  const mintRamp = [hex("#165422"), hex("#2e8a38"), hex("#54be48"), hex("#92e674")];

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

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  function drawMintLeaf(bx, by, dir) {
    for (let dy = -15; dy <= 5; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const sx = dx * dir;
        if (sx < 0) continue;
        const d = ((sx - 8) * (sx - 8)) / 88 + ((dy + 5) * (dy + 5)) / 92;
        if (d <= 1.0 && sx <= 18) {
          const x = bx + dx, y = by + dy, idx = y * S + x;
          occ[idx] = 1;
          let v = 0.62 - d * 0.30 - dy * 0.03;
          if (Math.abs(sx + dy) < 2.2) v = 0.94;
          buf[idx] = shade(mintRamp, v, x, y, 0.24);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wobble = Math.sin(ph * 2) * Math.exp(-0.2 * (t % 18) / 18) * 4.8;
    const squash = Math.sin(ph * 2) * 1.6;
    buf.fill(0); occ.fill(0); data.fill(0);

    const cx = 82, botY = 136, topY = 55 + Math.round(squash);
    const topShear = Math.round(wobble);

    // 1) Pure-white silky domed panna cotta body (no plate)
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const shear = Math.round((1 - v) * wobble);
      const halfW = Math.round(41 + v * 18);
      const curveIn = y > botY - 9 ? Math.round((y - (botY - 9)) * 1.8) : 0;
      const hw = Math.max(12, halfW - curveIn);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        const x = cx + shear + dx, idx = y * S + x;
        occ[idx] = 1;
        let lv = 0.88 - u * 0.36 - (v > 0.8 ? (v - 0.8) * 1.4 : 0);
        if (u > -0.78 && u < -0.45 && v > 0.16 && v < 0.86) lv = 1.0;
        buf[idx] = shade(pcRamp, lv, x, y, 0.26);
      }
    }
    paintEll(buf, occ, cx + topShear, topY, 41, 17, (x, y, dx, dy, d) => shade(pcRamp, 0.94 - d * 0.22, x, y, 0.2));

    // 2) Glossy crimson red berry sauce cascading down top with plump drips
    paintEll(buf, occ, cx + topShear, topY + 2, 42, 18, (x, y, dx, dy, d) => {
      let lv = 0.56 - d * 0.24 - dx * 0.008 - dy * 0.015;
      return shade(berryRamp, lv, x, y, 0.26);
    });
    const drips = [{ ox: -31, h: 27 }, { ox: -15, h: 44 }, { ox: 2, h: 31 }, { ox: 20, h: 50 }, { ox: 34, h: 24 }];
    for (const d of drips) {
      for (let k = 0; k <= d.h; k++) {
        const y = topY + 5 + k;
        const v = (y - topY) / (botY - topY);
        const sh = Math.round((1 - v) * wobble);
        const w = k === d.h ? 2 : k > d.h - 6 ? 5.5 : 7.5;
        for (let wx = -Math.ceil(w); wx <= Math.ceil(w); wx++) {
          if (Math.abs(wx) > w) continue;
          const x = cx + sh + d.ox + wx, idx = y * S + x;
          occ[idx] = 1;
          let lv = 0.54 - (wx / Math.max(1, w)) * 0.28 - (k / d.h) * 0.14;
          if (wx < -1.5 && k < d.h - 5) lv = Math.max(lv, 0.78);
          if (k === d.h - 5 && wx === -2) lv = 1.0;
          buf[idx] = shade(berryRamp, lv, x, y, 0.24);
        }
      }
    }
    // Glossy specular crescent on sauce crown
    for (const [ox, oy, c] of [[-19,-5,6],[-18,-5,6],[-17,-5,6],[-16,-5,5],[-22,-3,6],[-21,-3,5]]) {
      buf[(topY + oy) * S + (cx + topShear + ox)] = berryRamp[c];
    }

    // 3) Two vivid veined green mint leaves
    drawMintLeaf(cx + topShear + 5, topY - 12, 1);
    drawMintLeaf(cx + topShear - 7, topY - 10, -1);

    // 4) Two plump glossy red berries perched on crown
    for (const [bx, by, r] of [[cx + topShear - 7, topY - 15, 12], [cx + topShear + 10, topY - 10, 10]]) {
      paintEll(buf, occ, bx, by, r, r, (x, y, dx, dy, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        return shade(berryRamp, 0.26 + 0.56 * z - dx * 0.03 - dy * 0.04, x, y, 0.24);
      });
      buf[(by - 4) * S + (bx - 4)] = berryRamp[6];
      buf[(by - 4) * S + (bx - 3)] = berryRamp[6];
      buf[(by - 3) * S + (bx - 4)] = berryRamp[5];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 110 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return panna_cotta_hi;
},
function(){
const focaccia_bread_hi = (() => {
  // ローズマリーフォカッチャ 12fps・48コマ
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

  const outD = hex("#2e1910"), outM = hex("#522b18"), outL = hex("#844c22");
  const crustRamp = [hex("#6a3312"), hex("#964f1c"), hex("#bc702a"), hex("#da9240"), hex("#eeb45c"), hex("#f8cf80")];
  const crumbRamp = [hex("#a97a42"), hex("#cca060"), hex("#e6c286"), hex("#f5dcb0")];
  const oilRamp = [hex("#c99812"), hex("#f5c624"), hex("#ffea6a"), hex("#ffffff")];
  const rosD = hex("#185422"), rosM = hex("#2e8032"), rosL = hex("#5db84c");
  const saltCol = hex("#ffffff");
  const steamW = hex("#ffffff"), steamE = hex("#d8e4f2");

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function rrDist(x, y, x0, y0, w, h, r) {
    const dx = Math.max(Math.abs(x - (x0 + w * 0.5)) - (w * 0.5 - r), 0);
    const dy = Math.max(Math.abs(y - (y0 + h * 0.5)) - (h * 0.5 - r), 0);
    return Math.hypot(dx, dy) - r;
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const fx = new Uint32Array(S * S);

  const x0 = 21, w = 122, yTop = 51, yBot = 102, thick = 34;

  // 1) Front airy crumb wall
  for (let y = yBot - 6; y <= yBot + thick; y++) {
    for (let x = x0; x <= x0 + w; x++) {
      if (rrDist(x, y, x0, yBot - 10, w, thick + 10, 10) > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const v = (y - yBot) / thick;
      const n = noise(x * 0.28, y * 0.28);
      if (v < 0.16 || v > 0.84 || x > x0 + w - 9) {
        baseBuf[idx] = shade(crustRamp, 0.44 - v * 0.22 + (n - 0.5) * 0.18, x, y, 0.28);
      } else {
        const pore = hash2(x, y) > 0.90 || n < 0.26;
        baseBuf[idx] = shade(crumbRamp, (pore ? 0.16 : 0.78) - ((x - x0) / w) * 0.22, x, y, 0.28);
      }
    }
  }

  // 2) Golden baked crust top face
  for (let y = yTop; y <= yBot; y++) {
    for (let x = x0; x <= x0 + w; x++) {
      const d = rrDist(x, y, x0, yTop, w, yBot - yTop + 1, 13);
      if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const n = noise(x * 0.16, y * 0.16);
      let v = 0.66 - ((x - x0) / w) * 0.22 - ((y - yTop) / (yBot - yTop)) * 0.18 + (n - 0.5) * 0.22;
      if (y >= yBot - 2) v = 0.14;
      else if (d > -3.5 && y < yTop + 16) v += 0.16;
      baseBuf[idx] = shade(crustRamp, v, x, y, 0.34);
    }
  }

  const dimples = [[43,68],[77,63],[111,68],[58,82],[95,82],[124,85],[39,92],[77,94],[106,94]];
  // Flaky sea salt crystals
  for (const [sx, sy] of [[63,61],[102,60],[70,76],[117,77],[53,91],[90,89]]) {
    baseBuf[sy * S + sx] = saltCol; baseBuf[sy * S + sx + 1] = saltCol;
    baseBuf[(sy + 1) * S + sx] = saltCol;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const oilShine = Math.floor(t / 12) % 4;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Glistening pressed finger dimples filled with golden olive oil
    dimples.forEach(([dx, dy], idx) => {
      for (let oy = -5; oy <= 5; oy++) {
        for (let ox = -8; ox <= 8; ox++) {
          const d = (ox * ox) / 64 + (oy * oy) / 25;
          if (d <= 1.0) {
            if (d < 0.46) buf[(dy + oy) * S + (dx + ox)] = shade(oilRamp, 0.56 - d * 0.4, dx + ox, dy + oy, 0.2);
            else buf[(dy + oy) * S + (dx + ox)] = shade(crustRamp, oy < 0 ? 0.14 : 0.36, dx + ox, dy + oy, 0.24);
          }
        }
      }
      if (idx % 4 === oilShine) {
        buf[dy * S + dx - 2] = oilRamp[3];
        buf[dy * S + dx - 1] = oilRamp[3];
      }
    });

    // Draw rosemary sprigs directly onto buf so oil dimples never cover sprigs
    for (const [rx, ry, ang] of [[53,73,-0.35],[106,77,0.42],[82,89,-0.15]]) {
      const cs = Math.cos(ang), sn = Math.sin(ang);
      for (let u = -14; u <= 14; u++) {
        const sx = Math.round(rx + u * cs), sy = Math.round(ry + u * sn);
        buf[sy * S + sx] = rosD; buf[(sy + 1) * S + sx] = rosD;
        if (Math.abs(u) % 4 === 0 && u > -14 && u < 14) {
          for (const side of [-1, 1]) {
            for (let k = 1; k <= 8; k++) {
              const nx = Math.round(sx + k * 0.45 * cs - side * k * sn);
              const ny = Math.round(sy + k * 0.45 * sn + side * k * cs);
              buf[ny * S + nx] = k >= 6 ? rosL : k >= 3 ? rosM : rosD;
            }
          }
        }
      }
    }

    // Two gentle thin rising steam wisps
    for (let i = 0; i < 2; i++) {
      const sx0 = 58 + i * 48;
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
return focaccia_bread_hi;
},
function(){
const kouign_amann_hi = (() => {
  // クイニーアマン 12fps・48コマ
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

  const outD = hex("#26110a"), outM = hex("#451e12"), outL = hex("#743818");
  const carRamp = [
    hex("#4f1c0b"), hex("#742b11"), hex("#9d3f18"), hex("#c45b20"),
    hex("#df7d2e"), hex("#f0a144"), hex("#f9c86a"), hex("#ffe49e"), hex("#fff8de"), hex("#ffffff")
  ];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const valMap = new Float32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const cx = 82, cy = 78, rx = 62, ry = 46;

  // 1) Deep caramelized pleated side wall
  for (let y = cy + 6; y <= cy + 49; y++) {
    const v = (y - (cy + 6)) / 43;
    const w = Math.round(rx * (1 - v * 0.14));
    for (let dx = -w; dx <= w; dx++) {
      const u = dx / Math.max(1, w);
      const pleat = Math.sin(u * 12) * 0.22;
      const x = cx + dx, idx = y * S + x;
      occ[idx] = 1;
      const lv = 0.22 + pleat - v * 0.18 - u * 0.16;
      valMap[idx] = lv;
      baseBuf[idx] = shade(carRamp, lv, x, y, 0.34);
    }
  }

  // 2) Top laminated petal-fold rosette surface
  for (let dy = -ry - 5; dy <= ry + 5; dy++) {
    for (let dx = -rx - 5; dx <= rx + 5; dx++) {
      const ang = Math.atan2(dy / ry, dx / rx);
      const petalBump = 0.06 * Math.sin(ang * 8 + 0.5);
      const d = Math.hypot(dx / rx, dy / ry);
      if (d > 1.0 + petalBump) continue;
      const x = cx + dx, y = cy + dy - 2, idx = y * S + x;
      occ[idx] = 1;
      const spiral = Math.sin(d * 18 - ang * 4) + 0.48 * Math.sin(d * 34 + ang * 8);
      let lv = 0.44 + spiral * 0.30 - (dx / rx) * 0.18 - (dy / ry) * 0.22;
      if (d > 0.87) lv -= 0.34;
      if (d < 0.16 && spiral < 0.25) lv = 0.06;
      lv += (hash2(x, y) - 0.5) * 0.08;
      valMap[idx] = lv;
      baseBuf[idx] = shade(carRamp, lv, x, y, 0.36);
    }
  }
  // Crisp amber static glint on upper-left rim petals
  for (const [ox, oy, c] of [[-29,-27,9],[-28,-27,8],[-30,-25,8],[-29,-25,7]]) {
    baseBuf[(cy + oy) * S + (cx + ox)] = carRamp[c];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenDiag = -88 + (t / N) * 176;
    buf.set(baseBuf);
    data.fill(0);

    // Sweeping diagonal sugar-glass sheen slicing across top rosette
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d >= 0.91) continue;
        const dist = Math.abs((dx + dy) - sheenDiag);
        if (dist < 9.5) {
          const idx = (cy + dy - 2) * S + (cx + dx);
          if (valMap[idx] > 0.20) {
            buf[idx] = dist < 4.5 ? carRamp[9] : carRamp[7];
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
          data[i] = y > 102 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kouign_amann_hi;
},
function(){
const kugelhopf_cake_hi = (() => {
  // クグロフ 12fps・48コマ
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

  const outD = hex("#28130d"), outM = hex("#4a2416"), outL = hex("#7a4020");
  const cakeRamp = [hex("#4d1f0d"), hex("#723215"), hex("#9a4a1f"), hex("#c26a2e"), hex("#df9148"), hex("#f2b86c")];
  const sugarRamp = [hex("#c4cee0"), hex("#dce3f0"), hex("#eff3fa"), hex("#ffffff"), hex("#fff7d6")];
  const almRamp = [hex("#6d3614"), hex("#a45c26"), hex("#cf8846"), hex("#ecb274")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const cx = 82;

  // Tall crown-shaped deeply fluted Kugelhopf cake (no plate)
  for (let y = 29; y <= 135; y++) {
    const v = (y - 29) / 106;
    const baseW = v < 0.16 ? 27 + Math.sin(v / 0.16 * Math.PI * 0.5) * 14 : 41 + (v - 0.16) * 26;
    const bottomCurve = y > 124 ? (1 - Math.sqrt(Math.max(0, 1 - ((y - 124) / 11) ** 2))) * 28 : 0;
    const hw = Math.round(Math.max(12, baseW - bottomCurve));
    for (let dx = -hw; dx <= hw; dx++) {
      const x = cx + dx, idx = y * S + x;
      occ[idx] = 1;
      const u = dx / Math.max(1, hw);
      const ang = Math.asin(clamp(u, -1, 1));
      const rib = Math.sin(ang * 7.5 + v * 2.2);
      const lv = 0.48 + rib * 0.36 - u * 0.24 - (y > 126 ? 0.32 : 0);

      // Smooth rounded crown center hole
      if ((dx * dx) / 100 + ((y - 34) * (y - 34)) / 24 <= 1.0) {
        baseBuf[idx] = y <= 31 ? sugarRamp[1] : cakeRamp[0];
        continue;
      }

      // Snowy powdered sugar draped over upper crown
      const sugarEdge = 0.28 + 0.13 * rib + 0.05 * Math.sin(dx * 0.6);
      if (v < sugarEdge) {
        baseBuf[idx] = shade(sugarRamp, 0.72 + rib * 0.22 - u * 0.26, x, y, 0.24);
      } else if (v < sugarEdge + 0.10 && hash2(x, y) < (1 - (v - sugarEdge) / 0.10) * 0.55) {
        baseBuf[idx] = rib > 0 ? sugarRamp[3] : sugarRamp[1];
      } else {
        baseBuf[idx] = shade(cakeRamp, lv, x, y, 0.32);
      }
    }
  }

  // Neatly placed toasted almonds along crown flutes
  for (const [ax, ay] of [[cx - 24, 48], [cx - 9, 53], [cx + 9, 53], [cx + 24, 48]]) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = (dx * dx) / 22 + (dy * dy) / 34;
        if (d <= 1.0) {
          baseBuf[(ay + dy) * S + (ax + dx)] = shade(almRamp, 0.72 - d * 0.36 - dx * 0.06 - dy * 0.05, ax + dx, ay + dy, 0.24);
        }
      }
    }
    baseBuf[(ay - 2) * S + (ax - 2)] = almRamp[3];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = Math.sin(ph) * 0.5 + 0.5;
    buf.set(baseBuf);
    data.fill(0);

    // Warm soft pale sunlight sparkle drifting across powdered sugar top
    if (glow > 0.35) {
      const gx = cx - 22 + Math.round((t / N) * 44);
      const gy = 36;
      const rad = glow > 0.72 ? 6 : 3;
      for (let d = -rad; d <= rad; d++) {
        const col = Math.abs(d) <= 1 ? sugarRamp[3] : sugarRamp[4];
        if (occ[gy * S + gx + d]) buf[gy * S + gx + d] = col;
        if (occ[(gy + d) * S + gx]) buf[(gy + d) * S + gx] = col;
      }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 106 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kugelhopf_cake_hi;
},
function(){
const tarte_tatin_hi = (() => {
  // タルトタタン 12fps・48コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const outD = hex("#28110a"), outM = hex("#4c2012"), outL = hex("#7d3b18");
  const appleRamp = [hex("#3f1206"), hex("#63200a"), hex("#8c3210"), hex("#b54d16"), hex("#d87224"), hex("#f0a242"), hex("#ffd47c"), hex("#ffffff")];
  const crustRamp = [hex("#8f5e24"), hex("#ba8538"), hex("#dbad54"), hex("#f0cf7d")];
  const steamW = hex("#ffffff"), steamE = hex("#d8e4f2");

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

  // Stacked caramelized amber apple domes packed snugly over pastry
  const apples = [
    { cx: 117, cy: 84, rx: 24, ry: 21 },
    { cx: 88, cy: 74, rx: 26, ry: 23 },
    { cx: 56, cy: 84, rx: 24, ry: 21 },
    { cx: 107, cy: 101, rx: 24, ry: 19 },
    { cx: 76, cy: 99, rx: 26, ry: 19 },
    { cx: 43, cy: 102, rx: 20, ry: 15 }
  ];
  for (const a of apples) {
    paintEll(baseBuf, occ, a.cx, a.cy, a.rx, a.ry, (x, y, dx, dy, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      return shade(appleRamp, 0.14 + 0.62 * z - dx * 0.012 - dy * 0.016, x, y, 0.30);
    });
    // Caramel bead glint
    baseBuf[(a.cy - 9) * S + (a.cx - 9)] = appleRamp[6];
    baseBuf[(a.cy - 9) * S + (a.cx - 8)] = appleRamp[6];
    baseBuf[(a.cy - 8) * S + (a.cx - 10)] = appleRamp[5];
  }

  // Thin crisp flaky golden puff-pastry bottom crust overlapping lower apple edge
  for (let x = 22; x <= 140; x++) {
    const f = (x - 22) / 118;
    const yBase = Math.round(108 + f * 22 - (f > 0.78 ? (f - 0.78) * 34 : 0));
    for (let k = 0; k <= 12; k++) {
      const idx = (yBase + k) * S + x;
      occ[idx] = 1;
      if (k <= 1) baseBuf[idx] = appleRamp[1];
      else baseBuf[idx] = shade(crustRamp, k >= 10 ? 0.22 : (k % 3 === 0 ? 0.88 : 0.56), x, yBase + k, 0.24);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = -40 + (t / N) * 145;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Sweeping silky diagonal white gloss across caramelized apple domes
    for (const a of apples) {
      for (let dy = -a.ry; dy <= 2; dy++) {
        for (let dx = -a.rx; dx <= a.rx; dx++) {
          const d = (dx * dx) / (a.rx * a.rx) + (dy * dy) / (a.ry * a.ry);
          if (d >= 0.76) continue;
          const x = a.cx + dx, y = a.cy + dy;
          const dist = Math.abs(((x - 24) + (y - 54) * 0.9) - sheenPos);
          if (dist < 4.5) buf[y * S + x] = dist < 2.1 ? appleRamp[7] : appleRamp[6];
        }
      }
    }

    // Two delicate warm steam wisps curling upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 63 + i * 40;
      for (let j = 0; j < 26; j++) {
        const p = ((t / N) + i * 0.52 + j / 26) % 1;
        const y = 48 - j;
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
return tarte_tatin_hi;
}
]);
