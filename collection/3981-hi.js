window.pixelBatch("3981-hi",[
function(){
const espresso_tonic_hi = (() => {
  // エスプレッソトニック 12fps・48コマ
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

  const outD = hex("#181320"), outM = hex("#2c2236"), outL = hex("#4e4260");
  const tonicRamp = [hex("#6b9fd0"), hex("#8dbbe2"), hex("#b2d4f0"), hex("#d4e9fa"), hex("#edf7ff"), hex("#ffffff")];
  const espRamp = [hex("#241008"), hex("#3e1c0e"), hex("#5e2d16"), hex("#874420"), hex("#b8662c"), hex("#df8c40")];
  const orangeRamp = [hex("#b63e0e"), hex("#e2681a"), hex("#f89828"), hex("#ffcc56"), hex("#fff0b0")];
  const iceRamp = [hex("#8cbbe0"), hex("#bde0f8"), hex("#dff3ff"), hex("#ffffff")];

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

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 80, xL = 46, xR = 114, yTop = 34, yBot = 143;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.fill(0); occ.fill(0); data.fill(0);

    // 1) Orange citrus wheel peeking behind upper-right rim
    paintEll(buf, occ, 104, 44, 22, 22, (x, y, dx, dy, d) => {
      if (d > 0.87) return orangeRamp[0];
      if (d > 0.72) return orangeRamp[4];
      const ang = Math.atan2(dy, dx);
      if (Math.abs(Math.sin(ang * 4)) < 0.14 || d < 0.18) return orangeRamp[4];
      return shade(orangeRamp, 0.58 - d * 0.25 - dy * 0.015, x, y, 0.22);
    });

    // 2) Clear cylindrical glass with crisp two-layer espresso/tonic split
    for (let y = yTop; y <= yBot; y++) {
      const inset = y > yBot - 7 ? y - (yBot - 7) : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL);
        const idx = y * S + x;
        occ[idx] = 1;
        if (y >= yBot - 12) {
          const lv = y >= yBot - 5 ? 0.12 : (u < 0.36 ? 0.88 : 0.42 - u * 0.2);
          buf[idx] = shade(tonicRamp, lv, x, y, 0.26);
        } else {
          const wave = Math.sin(ph + u * 5.2) * 2.8;
          const splitY = 80 + wave;
          if (y < yTop + 7) {
            buf[idx] = shade(tonicRamp, u > 0.74 ? 0.36 : 0.78, x, y, 0.24);
          } else if (y < splitY - 2) {
            const k = (y - (yTop + 7)) / Math.max(1, splitY - yTop - 9);
            let lv = 0.44 - u * 0.36 - k * 0.16;
            if (y < yTop + 14) lv = 0.82 - u * 0.3;
            buf[idx] = shade(espRamp, lv, x, y, 0.30);
          } else if (y <= splitY + 5) {
            // Glowing amber crema transition band
            const bk = (y - (splitY - 2)) / 7;
            buf[idx] = shade(espRamp, 0.96 - Math.abs(bk - 0.5) * 0.55 - u * 0.22, x, y, 0.28);
          } else {
            // Sparkling crystal-clear tonic water lower layer
            const lv = 0.74 - u * 0.56 + (u < 0.22 ? 0.18 : 0);
            buf[idx] = shade(tonicRamp, lv, x, y, 0.28);
          }
        }
      }
    }

    // 3) Translucent ice cubes floating inside upper espresso layer
    for (const [ix, iy, sz] of [[58, 51, 17], [87, 56, 15]]) {
      const by = iy + Math.round(Math.sin(ph + ix * 0.1) * 1.8);
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          const idx = (by + dy) * S + (ix + dx);
          let v = 0.68 - (dx + dy) / (sz * 2.2);
          if (dx <= 1 || dy <= 1) v = 0.98;
          else if (dx >= sz - 2 || dy >= sz - 2) v = 0.14;
          buf[idx] = shade(iceRamp, v, ix + dx, by + dy, 0.22);
        }
      }
    }

    // 4) Orange half-slice visible inside upper-right glass rim
    paintEll(buf, null, 99, 49, 15, 10, (x, y, dx, dy, d) => {
      if (d > 0.74) return orangeRamp[0];
      if (d > 0.58) return orangeRamp[4];
      return shade(orangeRamp, 0.58 - d * 0.2, x, y, 0.2);
    });

    // 5) Crisp fine round white carbonation bubbles rising continuously from bottom tonic
    const bubs = [[56,0,2],[68,12,1],[80,24,2],[92,8,1],[102,34,1],[63,40,1],[87,18,2],[75,4,1],[96,28,1]];
    for (const [bx, off, sz] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(126 - prog * 48);
      const sx = bx + Math.round(Math.sin(prog * 6 + off) * 2.0);
      if (by > 79 && by < 130) {
        if (sz === 1) {
          buf[by * S + sx] = tonicRamp[5];
        } else {
          buf[by * S + sx] = tonicRamp[5];
          buf[by * S + sx + 1] = tonicRamp[5];
          buf[(by + 1) * S + sx] = tonicRamp[5];
          buf[(by + 1) * S + sx + 1] = tonicRamp[3];
        }
      }
    }

    // 6) Clean oval glass rim highlight & left vertical specular streak
    paintEll(buf, occ, cx, yTop, 34, 9, (x, y, dx, dy, d) => {
      if (d > 0.68) return dy < 0 ? tonicRamp[5] : tonicRamp[3];
      return buf[y * S + x];
    });
    for (let y = yTop + 10; y <= yBot - 16; y++) {
      buf[y * S + (xL + 5)] = tonicRamp[5];
      buf[y * S + (xL + 6)] = tonicRamp[5];
      if ((y & 1) === 0) buf[y * S + (xL + 7)] = tonicRamp[3];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return espresso_tonic_hi;
},
function(){
const dalgona_coffee_hi = (() => {
  // ダルゴナコーヒー 12fps・36コマ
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

  const outD = hex("#241614"), outM = hex("#422822"), outL = hex("#6d4638");
  const milkRamp = [hex("#9eb0ca"), hex("#c1cee2"), hex("#dce4f0"), hex("#eef2f9"), hex("#f8faff"), hex("#ffffff")];
  const foamRamp = [hex("#582d14"), hex("#7a401e"), hex("#9d582c"), hex("#be7440"), hex("#d8945c"), hex("#edb882"), hex("#f9d6ae"), hex("#fff2df")];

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
  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 82, xL = 35, xR = 129, yRim = 69, yBot = 144;

  // Short plump clear glass tumbler filled with chilled white milk (no straw)
  for (let y = yRim; y <= yBot; y++) {
    const inset = y > yBot - 11 ? Math.round((y - (yBot - 11)) * 1.1) : 0;
    for (let x = xL + inset; x <= xR - inset; x++) {
      const u = (x - xL) / (xR - xL), idx = y * S + x;
      baseOcc[idx] = 1;
      if (y >= yBot - 12) {
        baseBuf[idx] = shade(milkRamp, y >= yBot - 5 ? 0.14 : (u < 0.36 ? 0.90 : 0.42), x, y, 0.25);
      } else {
        let lv = 0.90 - u * 0.36;
        if (u < 0.14) lv = 0.52;
        if (u > 0.84) lv = 0.22;
        baseBuf[idx] = shade(milkRamp, lv, x, y, 0.24);
      }
    }
  }
  for (let y = yRim + 8; y <= yBot - 15; y++) {
    baseBuf[y * S + (xL + 9)] = milkRamp[5];
    baseBuf[y * S + (xL + 10)] = milkRamp[5];
    baseBuf[y * S + (xL + 11)] = milkRamp[4];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.round(Math.sin(ph) * 2.8);
    const sheenX = 58 + (t / N) * 48;
    buf.set(baseBuf);
    occ.set(baseOcc);
    data.fill(0);

    // Pillowy whipped caramel-mocha dalgona coffee cream mound
    paintEll(buf, occ, cx, yRim + 2, 44, 18, (x, y, dx, dy, d) => shade(foamRamp, 0.46 - d * 0.26 - dx * 0.008 - dy * 0.015, x, y, 0.30));
    paintEll(buf, occ, cx - 19 + wob, yRim - 11, 26, 18, (x, y, dx, dy, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      return shade(foamRamp, 0.26 + 0.56 * z - dx * 0.014 - dy * 0.02, x, y, 0.30);
    });
    paintEll(buf, occ, cx + 19 + wob, yRim - 11, 26, 18, (x, y, dx, dy, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      return shade(foamRamp, 0.16 + 0.48 * z - dx * 0.014 - dy * 0.02, x, y, 0.30);
    });
    paintEll(buf, occ, cx + wob, yRim - 25, 33, 21, (x, y, dx, dy, d) => {
      const z = Math.sqrt(Math.max(0, 1 - d));
      const swirl = Math.sin(d * 8.5 + dx * 0.08) * 0.14;
      let lv = 0.28 + 0.54 * z + swirl - dx * 0.012 - dy * 0.018;
      if (Math.abs(x - sheenX) < 3.5 && dy >= -12 && dy <= -4) lv = 0.99;
      return shade(foamRamp, lv, x, y, 0.30);
    });

    // Crisp glass rim curve peeking beneath front edge of foam
    for (let x = xL + 3; x <= xR - 3; x++) {
      const u = (x - cx) / 44;
      const ry = yRim + 12 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 7);
      buf[ry * S + x] = milkRamp[2];
      buf[(ry + 1) * S + x] = milkRamp[1];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 106 ? outD : y < 58 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dalgona_coffee_hi;
},
function(){
const vienna_coffee_hi = (() => {
  // ウインナーコーヒー 12fps・48コマ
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

  const outD = hex("#20171d"), outM = hex("#382834"), outL = hex("#5a4456");
  const mugRamp = [hex("#9ea9c4"), hex("#bcc6dc"), hex("#d8deec"), hex("#ebeff7"), hex("#f6f8fd"), hex("#ffffff")];
  const cofRamp = [hex("#1f0f0b"), hex("#381c14"), hex("#5e3220"), hex("#874d32")];
  const steamW = hex("#ffffff"), steamE = hex("#d4e0f0");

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
  const baseOcc = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const fx = new Uint32Array(S * S);
  const cx = 70, xL = 31, xR = 109, yRim = 75, yBot = 140;

  // 1) White ceramic mug right-side handle (no saucer)
  for (let y = 84; y <= 124; y++) {
    const ny = (y - 104) / 20;
    const hx = Math.round(xR + 22 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
    for (let x = xR - 2; x <= hx; x++) {
      if (Math.hypot((x - (xR + 2)) / 12.6, (y - 104) / 11.8) < 1.0) continue;
      const idx = y * S + x;
      baseOcc[idx] = 1;
      baseBuf[idx] = shade(mugRamp, (y > 113 || x > hx - 5) ? 0.25 : y < 92 ? 0.96 : 0.64, x, y, 0.24);
    }
  }

  // 2) Plump white ceramic mug body
  for (let y = yRim; y <= yBot; y++) {
    const inset = y > yBot - 12 ? Math.round((y - (yBot - 12)) * 1.1) : 0;
    for (let x = xL + inset; x <= xR - inset; x++) {
      const u = (x - xL) / (xR - xL), idx = y * S + x;
      baseOcc[idx] = 1;
      baseBuf[idx] = shade(mugRamp, 0.94 - u * 0.44 - (y > yBot - 10 ? (y - (yBot - 10)) * 0.04 : 0), x, y, 0.26);
    }
  }
  paintEll(baseBuf, baseOcc, cx, yRim, 39, 17, (x, y, dx, dy, d) => shade(mugRamp, d > 0.85 && dy > 0 ? 0.56 : 0.96, x, y, 0.2));
  paintEll(baseBuf, baseOcc, cx, yRim, 31, 12, (x, y, dx, dy, d) => shade(cofRamp, d > 0.78 ? 0.74 : 0.22, x, y, 0.26));

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tipSway = Math.round(Math.sin(ph) * 2.8);
    buf.set(baseBuf);
    occ.set(baseOcc);
    fx.fill(0);
    data.fill(0);

    // 3) Tall swirled pure-white whipped cream rising above dark coffee
    const tiers = [
      [0, -5, 27, 14],
      [0, -19, 22, 14],
      [Math.round(tipSway * 0.5), -32, 15, 12],
      [tipSway, -43, 10, 10]
    ];
    for (const [ox, oy, rx, ry] of tiers) {
      paintEll(buf, occ, cx + ox, yRim + oy, rx, ry, (x, y, dx, dy, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        let v = 0.54 + 0.48 * z - dx * 0.012 - dy * 0.022;
        if (dy > ry * 0.5) v -= 0.26;
        return shade(mugRamp, v, x, y, 0.24);
      });
    }
    // Delicate curled swirl peak tip
    for (let k = 0; k <= 10; k++) {
      const px = cx + tipSway - 2 + Math.round(k * 0.25);
      const py = yRim - 52 - Math.round((10 - k) * 0.4);
      for (let w = 0; w <= (k >> 1); w++) {
        buf[(py + w) * S + (px + w)] = w > 2 ? mugRamp[2] : mugRamp[5];
        occ[(py + w) * S + (px + w)] = 1;
      }
    }

    // Re-ink crisp front mug rim arc
    for (let x = xL + 3; x <= xR - 3; x++) {
      const u = (x - cx) / 39;
      const ry = yRim + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 17);
      buf[ry * S + x] = mugRamp[5];
      buf[(ry + 1) * S + x] = mugRamp[5];
      buf[(ry + 2) * S + x] = mugRamp[2];
    }

    // 4) Thin warm white steam wisps rising gently from mug sides
    for (let i = 0; i < 2; i++) {
      const sx0 = i === 0 ? 36 : 104;
      for (let j = 0; j < 34; j++) {
        const p = ((t / N) + i * 0.5 + j / 34) % 1;
        const y = 63 - j;
        if (y < 14) continue;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.28) * 4.2);
        fx[y * S + x] = j > 24 ? steamE : steamW;
        if (j < 20) fx[y * S + x + 1] = steamE;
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
          data[i] = y > 112 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vienna_coffee_hi;
},
function(){
const butterfly_pea_tea_hi = (() => {
  // バタフライピーティー 12fps・48コマ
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

  const outD = hex("#18102b"), outM = hex("#2c1d4c"), outL = hex("#4c387a");
  const gradRamp = [
    hex("#16237a"), hex("#2439ad"), hex("#3a4fd4"), hex("#5e49d6"),
    hex("#8944cb"), hex("#b53fbe"), hex("#d843a3"), hex("#ef5290")
  ];
  const glassRamp = [hex("#8cb2d8"), hex("#bad7f0"), hex("#e0f1fc"), hex("#ffffff")];
  const lemonRamp = [hex("#b69214"), hex("#e2c226"), hex("#fce14c"), hex("#fff6b0"), hex("#ffffff")];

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

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 80, xL = 48, xR = 116, yTop = 29, yBot = 144;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    const shift = Math.sin(ph) * 0.08;
    buf.fill(0); occ.fill(0); data.fill(0);

    // 1) Yellow lemon wheel peeking up behind top-right rim
    paintEll(buf, occ, 99, 34 + bob, 19, 19, (x, y, dx, dy, d) => {
      if (d > 0.86) return lemonRamp[0];
      if (d > 0.70) return lemonRamp[4];
      const ang = Math.atan2(dy, dx);
      if (Math.abs(Math.sin(ang * 4)) < 0.14 || d < 0.18) return lemonRamp[4];
      return shade(lemonRamp, 0.58 - d * 0.2, x, y, 0.22);
    });

    // 2) Tall slender clear glass with iconic indigo -> violet -> magenta gradient
    for (let y = yTop; y <= yBot; y++) {
      const v = (y - yTop) / (yBot - yTop);
      const inset = y > yBot - 8 ? y - (yBot - 8) : Math.floor(v * 5);
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL), idx = y * S + x;
        occ[idx] = 1;
        if (y >= yBot - 11) {
          buf[idx] = y >= yBot - 4 ? gradRamp[7] : shade(glassRamp, u < 0.36 ? 0.94 : 0.32, x, y, 0.24);
        } else if (y < yTop + 9) {
          buf[idx] = shade(glassRamp, u > 0.74 ? 0.25 : 0.78, x, y, 0.22);
        } else {
          const g = clamp((y - (yTop + 9)) / (yBot - yTop - 20) + shift + Math.sin(u * 5.8 + ph) * 0.035, 0, 1);
          buf[idx] = shade(gradRamp, g, x, y, 0.42);
        }
      }
    }

    // 3) Clear glistening ice cubes bobbing gently inside upper blue layer
    for (const [ix, iy, sz] of [[60, 50 + bob, 17], [87, 60 - bob, 15]]) {
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          const idx = (iy + dy) * S + (ix + dx);
          if (dx <= 1 || dy <= 1) buf[idx] = glassRamp[3];
          else if (dx >= sz - 2 || dy >= sz - 2) buf[idx] = glassRamp[0];
          else if (dx > 5 && dy > 5) buf[idx] = gradRamp[2];
          else buf[idx] = glassRamp[2];
        }
      }
    }

    // Crisp rim oval & vertical specular glass reflection streak
    paintEll(buf, occ, cx + 2, yTop, 34, 9, (x, y, dx, dy, d) => {
      if (d > 0.65) return dy < 0 ? glassRamp[3] : glassRamp[2];
      return buf[y * S + x];
    });
    for (let y = yTop + 10; y <= yBot - 16; y++) {
      const v = (y - yTop) / (yBot - yTop);
      const inset = Math.floor(v * 5);
      buf[y * S + (xL + inset + 6)] = glassRamp[3];
      buf[y * S + (xL + inset + 7)] = glassRamp[3];
      if ((y & 1) === 0) buf[y * S + (xL + inset + 8)] = glassRamp[2];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return butterfly_pea_tea_hi;
},
function(){
const sangria_glass_hi = (() => {
  // サングリア 12fps・48コマ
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

  const outD = hex("#22101c"), outM = hex("#3d1b2e"), outL = hex("#68324c");
  const glassRamp = [hex("#88aec9"), hex("#b5d1e6"), hex("#dcedfa"), hex("#ffffff")];
  const wineRamp = [hex("#490717"), hex("#6f0c24"), hex("#991431"), hex("#c22342"), hex("#e3435a"), hex("#f97886")];
  const orangeRamp = [hex("#b63e0e"), hex("#e8741e"), hex("#ffab3e"), hex("#ffe69c")];
  const appleFlesh = hex("#f7e7ba"), appleRim = hex("#d8283e");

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

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 82;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobA = Math.round(Math.sin(ph) * 2.5);
    const bobB = Math.round(Math.sin(ph + 2.1) * 2.5);
    buf.fill(0); occ.fill(0); data.fill(0);

    // 1) Foot & slender glass stem
    paintEll(buf, occ, cx, 138, 27, 7, (x, y, dx, dy) => shade(glassRamp, (dy > 2 || dx > 12) ? 0.14 : dx < -8 ? 0.96 : 0.56, x, y, 0.22));
    for (let y = 99; y <= 136; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const idx = y * S + (cx + dx);
        occ[idx] = 1;
        buf[idx] = dx >= 2 ? glassRamp[0] : dx <= -1 ? glassRamp[3] : glassRamp[2];
      }
    }

    // 2) Rounded plump clear wine glass bowl with deep ruby sangria
    for (let y = 26; y <= 99; y++) {
      const v = (y - 26) / 73;
      const hw = Math.round(26 + 21 * Math.sin(v * Math.PI * 0.85));
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw), idx = y * S + (cx + dx);
        occ[idx] = 1;
        const surfY = 48 + Math.sin(ph + u * 4.5) * 2.4;
        if (y < surfY) {
          buf[idx] = shade(glassRamp, u > 0.7 ? 0.22 : 0.74, cx + dx, y, 0.2);
        } else {
          let lv = 0.54 - u * 0.36 - (v > 0.78 ? (v - 0.78) * 1.4 : 0);
          if (u < -0.45 && v < 0.72) lv += 0.22;
          buf[idx] = shade(wineRamp, lv, cx + dx, y, 0.30);
        }
      }
    }

    // 3) Rippling ruby wine surface ellipse
    const sheenX = cx - 24 + (t / N) * 48;
    paintEll(buf, null, cx, 48, 41, 12, (x, y, dx, dy, d) => {
      const rip = Math.sin(ph + dx * 0.12) * 0.18;
      return shade(wineRamp, 0.62 + rip + (d > 0.78 ? 0.18 : 0), x, y, 0.26);
    });

    // 4) Floating colorful sangria fruit slices gently bobbing
    paintEll(buf, null, cx - 17, 56 + bobA, 14, 11, (x, y, dx, dy, d) => {
      if (d > 0.80) return orangeRamp[0];
      if (d > 0.64) return orangeRamp[3];
      return shade(orangeRamp, 0.54 - d * 0.2, x, y, 0.22);
    });
    paintEll(buf, null, cx + 17, 58 + bobB, 12, 9, (x, y, dx, dy, d) => d > 0.76 && dy < 2 ? appleRim : appleFlesh);
    buf[(55 + bobB) * S + (cx + 15)] = glassRamp[3];

    // Glossy tiny red berries inside & floating
    for (const [bx, by, bo] of [[cx + 2, 53, bobA], [cx - 7, 70, bobB], [cx + 12, 77, bobA]]) {
      paintEll(buf, null, bx, by + bo, 5, 5, (x, y, dx, dy, d) => shade(wineRamp, 0.78 - d * 0.45 - dx * 0.08 - dy * 0.08, x, y, 0.22));
      buf[(by + bo - 2) * S + (bx - 2)] = glassRamp[3];
    }

    // Travelling specular shine along ruby wine surface
    if (sheenX > cx - 32 && sheenX < cx + 32) {
      const sx = Math.round(sheenX);
      buf[45 * S + sx] = glassRamp[3];
      buf[45 * S + sx + 1] = glassRamp[3];
    }

    // Crisp rim oval & glossy curved left reflection streak
    paintEll(buf, occ, cx, 26, 26, 7, (x, y, dx, dy, d) => {
      if (d > 0.60) return dy < 0 ? glassRamp[3] : glassRamp[2];
      return buf[y * S + x];
    });
    for (let y = 41; y <= 87; y++) {
      const v = (y - 26) / 73;
      const hw = Math.round(26 + 21 * Math.sin(v * Math.PI * 0.85));
      buf[y * S + (cx - hw + 6)] = glassRamp[3];
      buf[y * S + (cx - hw + 7)] = glassRamp[3];
      if (y > 53 && y < 77) buf[y * S + (cx - hw + 9)] = glassRamp[2];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 114 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sangria_glass_hi;
},
function(){
const kombucha_bottle_hi = (() => {
  // コンブチャ 12fps・48コマ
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

  const outD = hex("#1c1216"), outM = hex("#362224"), outL = hex("#5b3b36");
  const capRamp = [hex("#1f202a"), hex("#343744"), hex("#505566"), hex("#747b90")];
  const glassRamp = [hex("#88aec9"), hex("#b5d2e6"), hex("#dff0fb"), hex("#ffffff")];
  const amberRamp = [hex("#7a340b"), hex("#a84d12"), hex("#d46d18"), hex("#ee9226"), hex("#fab83c"), hex("#ffdc72"), hex("#fff4bd")];

  function shade(ramp, v, x, y, amt) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }

  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const buf = new Uint32Array(S * S);
  const cx = 82;

  // 1) Matte black ribbed cap
  for (let y = 19; y <= 35; y++) {
    for (let x = cx - 12; x <= cx + 12; x++) {
      const idx = y * S + x; occ[idx] = 1;
      let v = 0.62 - ((x - (cx - 12)) / 24) * 0.56;
      if (y === 19 || y === 20) v += 0.25;
      if ((x & 3) === 0 && y >= 24 && y <= 32) v = 0.04;
      baseBuf[idx] = shade(capRamp, v, x, y, 0.2);
    }
  }

  // 2) Clear round-shouldered glass bottle filled with glowing honey-amber kombucha (no text)
  function bottleHW(y) {
    if (y < 48) return 10;
    if (y < 72) return Math.round(10 + 22 * Math.sin(((y - 48) / 24) * Math.PI * 0.5));
    if (y <= 135) return 32;
    return Math.max(20, 32 - (y - 135));
  }
  for (let y = 36; y <= 142; y++) {
    const hw = bottleHW(y);
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / Math.max(1, hw), idx = y * S + (cx + dx);
      occ[idx] = 1;
      if (y < 58) {
        baseBuf[idx] = shade(glassRamp, 0.68 - u * 0.48 + (u < -0.5 ? 0.22 : 0), cx + dx, y, 0.24);
      } else if (y >= 134) {
        baseBuf[idx] = y >= 139 ? amberRamp[0] : shade(glassRamp, u < 0 ? 0.58 : 0.24, cx + dx, y, 0.22);
      } else {
        // Warm glowing translucent center back-light inside amber bottle
        let lv = 0.66 - Math.abs(u) * 0.46 - u * 0.14 - (y > 125 ? (y - 125) * 0.04 : 0);
        if (Math.abs(u) < 0.35 && y > 74 && y < 120) lv += 0.16;
        baseBuf[idx] = shade(amberRamp, lv, cx + dx, y, 0.34);
      }
    }
  }
  // Crisp shoulder highlight dot
  for (const [ox, oy] of [[-14,58],[-13,57],[-12,56],[-14,59],[-13,58]]) {
    baseBuf[oy * S + (cx + ox)] = glassRamp[3];
  }

  const bubs = [
    [cx - 14, 0, 2], [cx - 2, 12, 1], [cx + 12, 24, 2], [cx + 19, 6, 1],
    [cx - 9, 30, 1], [cx + 5, 18, 2], [cx - 19, 42, 1], [cx + 14, 36, 1], [cx - 5, 8, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamY = 60 + (t / N) * 74;
    buf.set(baseBuf);
    data.fill(0);

    // 3) Fine round white carbonation bubbles rising continuously
    for (const [bx, off, sz] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(130 - prog * 68);
      const sx = bx + Math.round(Math.sin(prog * 6 + off) * 1.8);
      if (by > 60 && by < 133) {
        if (sz === 1) {
          buf[by * S + sx] = glassRamp[3];
        } else {
          buf[by * S + sx] = glassRamp[3];
          buf[by * S + sx + 1] = glassRamp[3];
          buf[(by + 1) * S + sx] = glassRamp[3];
          buf[(by + 1) * S + sx + 1] = amberRamp[6];
        }
      }
    }

    // 4) Curved vertical glass specular highlight streak + travelling sparkle
    for (let y = 63; y <= 128; y++) {
      const hw = bottleHW(y);
      const gx = cx - hw + 6;
      const near = Math.abs(y - gleamY) <= 6;
      buf[y * S + gx] = near ? glassRamp[3] : glassRamp[2];
      buf[y * S + gx + 1] = glassRamp[3];
      if (near) { buf[y * S + gx + 2] = glassRamp[3]; buf[y * S + gx + 3] = amberRamp[6]; }
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 112 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kombucha_bottle_hi;
},
function(){
const aperol_spritz_hi = (() => {
  // アペロールスプリッツ 12fps・48コマ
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

  const outD = hex("#261218"), outM = hex("#452028"), outL = hex("#70363e");
  const glassRamp = [hex("#88aec9"), hex("#b5d2e6"), hex("#dff0fb"), hex("#ffffff")];
  const spritzRamp = [hex("#aa240c"), hex("#d64416"), hex("#f56e1e"), hex("#ff9e32"), hex("#ffc95a"), hex("#ffea9e")];
  const iceRamp = [hex("#9ec9e6"), hex("#cae9fc"), hex("#eef9ff"), hex("#ffffff")];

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

  const buf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const cx = 80;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.5);
    buf.fill(0); occ.fill(0); data.fill(0);

    // 1) Long slender wine glass stem & circular foot
    paintEll(buf, occ, cx, 140, 24, 7, (x, y, dx, dy) => shade(glassRamp, (dy > 2 || dx > 10) ? 0.14 : dx < -7 ? 0.96 : 0.56, x, y, 0.22));
    for (let y = 99; y <= 138; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const idx = y * S + (cx + dx); occ[idx] = 1;
        buf[idx] = dx >= 2 ? glassRamp[0] : dx <= -1 ? glassRamp[3] : glassRamp[2];
      }
    }

    // 2) Orange slice peeking behind upper-right rim
    paintEll(buf, occ, 108, 30 + bob, 17, 17, (x, y, dx, dy, d) => {
      if (d > 0.85) return spritzRamp[0];
      if (d > 0.68) return spritzRamp[5];
      return shade(spritzRamp, 0.52 - d * 0.2, x, y, 0.22);
    });

    // 3) Large rounded clear bowl filled with radiant sunset orange spritz
    for (let y = 24; y <= 99; y++) {
      const v = (y - 24) / 75;
      const hw = Math.round(29 + 18 * Math.sin(v * Math.PI * 0.88));
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw), idx = y * S + (cx + dx);
        occ[idx] = 1;
        const surfY = 43 + Math.sin(ph + u * 4.5) * 2.2;
        if (y < surfY) {
          buf[idx] = shade(glassRamp, u > 0.7 ? 0.22 : 0.74, cx + dx, y, 0.2);
        } else {
          const g = (y - surfY) / (99 - surfY);
          let lv = 0.86 - g * 0.68 - Math.max(0, u - 0.15) * 0.35;
          if (u < -0.45 && g < 0.78) lv += 0.18;
          buf[idx] = shade(spritzRamp, lv, cx + dx, y, 0.34);
        }
      }
    }

    // 4) Clear ice cubes & half-submerged orange slice
    for (const [ix, iy, sz] of [[57, 46 + bob, 15], [84, 53 - bob, 15]]) {
      for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) {
        const idx = (iy + dy) * S + (ix + dx);
        buf[idx] = (dx <= 1 || dy <= 1) ? iceRamp[3] : (dx >= sz - 2 || dy >= sz - 2) ? iceRamp[0] : iceRamp[1];
      }
    }
    paintEll(buf, null, 95, 51 + bob, 12, 9, (x, y, dx, dy, d) => d > 0.72 ? spritzRamp[0] : dy < 0 ? spritzRamp[5] : spritzRamp[2]);

    // 5) Fine round sparkling prosecco bubbles rising continuously
    const bubs = [[62,0,2],[74,8,1],[86,16,2],[96,4,1],[69,20,1],[81,12,2],[91,22,1]];
    for (const [bx, off, sz] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(94 - prog * 46);
      if (by > 44 && by < 96) {
        if (sz === 1) {
          buf[by * S + bx] = glassRamp[3];
        } else {
          buf[by * S + bx] = glassRamp[3];
          buf[by * S + bx + 1] = glassRamp[3];
          buf[(by + 1) * S + bx] = glassRamp[3];
          buf[(by + 1) * S + bx + 1] = iceRamp[1];
        }
      }
    }

    // Crisp rim oval & left curve reflection
    paintEll(buf, occ, cx, 24, 29, 7, (x, y, dx, dy, d) => {
      if (d > 0.58) return dy < 0 ? glassRamp[3] : glassRamp[2];
      return buf[y * S + x];
    });
    for (let y = 39; y <= 88; y++) {
      const v = (y - 24) / 75;
      const hw = Math.round(29 + 18 * Math.sin(v * Math.PI * 0.88));
      buf[y * S + (cx - hw + 6)] = glassRamp[3];
      buf[y * S + (cx - hw + 7)] = glassRamp[3];
    }

    // Selective outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 114 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aperol_spritz_hi;
},
function(){
const margarita_glass_hi = (() => {
  // マルガリータ 12fps・48コマ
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

  const outD = hex("#18211f"), outM = hex("#2c3c36"), outL = hex("#4c645a");
  const glassRamp = [hex("#88aec9"), hex("#b5d2e6"), hex("#dff0fb"), hex("#ffffff")];
  const margRamp = [hex("#60b034"), hex("#8bd14c"), hex("#b6ea76"), hex("#ddf9b2"), hex("#f2ffdc")];
  const limeRamp = [hex("#1c6020"), hex("#3c922c"), hex("#74cb48"), hex("#c8f294"), hex("#ffffff")];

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
  const cx = 76;

  // 1) Foot & slender glass stem
  paintEll(baseBuf, occ, cx, 138, 29, 7, (x, y, dx, dy) => shade(glassRamp, (dy > 2 || dx > 14) ? 0.14 : dx < -9 ? 0.96 : 0.56, x, y, 0.22));
  for (let y = 94; y <= 136; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      const idx = y * S + (cx + dx); occ[idx] = 1;
      baseBuf[idx] = dx >= 2 ? glassRamp[0] : dx <= -1 ? glassRamp[3] : glassRamp[2];
    }
  }

  // 2) Classic double-well flared Margarita bowl
  for (let y = 39; y <= 94; y++) {
    let hw;
    if (y <= 63) hw = Math.round(50 - 19 * ((y - 39) / 24));
    else if (y <= 82) hw = Math.round(31 - 17 * Math.sin(((y - 63) / 19) * Math.PI * 0.5));
    else hw = Math.max(5, 14 - Math.round((y - 82) * 1.1));
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / Math.max(1, hw), idx = y * S + (cx + dx);
      occ[idx] = 1;
      if (y > 85) baseBuf[idx] = shade(glassRamp, 0.42 - u * 0.34, cx + dx, y, 0.22);
      else baseBuf[idx] = shade(margRamp, 0.56 - u * 0.36 - (y > 76 ? 0.22 : 0), cx + dx, y, 0.30);
    }
  }

  // Subtle curved left specular reflection on bowl
  for (let y = 50; y <= 75; y++) {
    const lx = cx - 29 + Math.floor((y - 50) * 0.6);
    baseBuf[y * S + lx] = glassRamp[3];
    baseBuf[y * S + lx + 1] = glassRamp[3];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sparkIdx = Math.floor(t / 12) % 4;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // 3) Rippling frosty pale lime-green surface ellipse
    paintEll(buf, occ, cx, 41, 50, 12, (x, y, dx, dy, d) => {
      const rip = Math.sin(ph + dx * 0.12 + dy * 0.22) * 0.22;
      return shade(margRamp, 0.66 + rip - (d > 0.8 ? 0.35 : 0), x, y, 0.26);
    });

    // 4) Frosted bumpy white salt rim encrusting wide top edge
    for (let a = 0; a < 100; a++) {
      const ang = (a / 100) * Math.PI * 2;
      const sx = Math.round(cx + Math.cos(ang) * 50);
      const sy = Math.round(39 + Math.sin(ang) * 12);
      const lump = (a % 3 === 0) ? 2 : 1;
      for (let dy = -lump; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const idx = (sy + dy) * S + (sx + dx);
        occ[idx] = 1;
        buf[idx] = (dy === 1 && Math.sin(ang) > 0) ? glassRamp[2] : glassRamp[3];
      }
    }

    // 5) Crisp green lime wedge clipped to right glass rim
    paintEll(buf, occ, cx + 50, 39, 17, 17, (x, y, dx, dy, d) => {
      if (dx < -4 && dy > 4) return buf[y * S + x];
      if (d > 0.80) return limeRamp[0];
      if (d > 0.64) return limeRamp[4];
      return shade(limeRamp, 0.66 - dy * 0.025, x, y, 0.22);
    });

    // Sparkling twinkle popping along the white salt rim
    const spts = [[cx - 43, 31], [cx - 15, 27], [cx + 20, 27], [cx + 5, 49]];
    const [tx, ty] = spts[sparkIdx];
    for (let d = -5; d <= 5; d++) {
      fx[ty * S + tx + d] = glassRamp[3];
      fx[(ty + d) * S + tx] = glassRamp[3];
    }

    // Selective outline + sparkle overlay
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (fx[i]) { data[i] = fx[i]; continue; }
        if (occ[i]) { data[i] = buf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 112 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return margarita_glass_hi;
},
function(){
const mulled_wine_hi = (() => {
  // ホットワイン 12fps・48コマ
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

  const outD = hex("#221016"), outM = hex("#3f1b24"), outL = hex("#6c323c");
  const glassRamp = [hex("#88aec9"), hex("#b5d2e6"), hex("#dff0fb"), hex("#ffffff")];
  const wineRamp = [hex("#490714"), hex("#720e20"), hex("#9d1828"), hex("#c62a34"), hex("#e64d4e"), hex("#ff887c")];
  const cinRamp = [hex("#4f230e"), hex("#783819"), hex("#a45427"), hex("#cb743e")];
  const orangeRamp = [hex("#b63e0e"), hex("#e8741e"), hex("#ffab3e"), hex("#ffe69c")];
  const steamW = hex("#ffffff"), steamE = hex("#d4e0f0");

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
  const cx = 70, xL = 31, xR = 109, yRim = 58, yBot = 140;

  // 1) Cinnamon stick leaning out upper-left
  for (let k = 0; k < 48; k++) {
    const sx = 58 - Math.round(k * 0.48), sy = 77 - k;
    for (let w = -5; w <= 5; w++) {
      const idx = sy * S + (sx + w); occ[idx] = 1;
      baseBuf[idx] = shade(cinRamp, 0.72 - ((w + 5) / 10) * 0.56, sx + w, sy, 0.22);
    }
  }

  // 2) Clear glass mug right-side handle
  for (let y = 70; y <= 118; y++) {
    const ny = (y - 94) / 24;
    const hx = Math.round(xR + 23 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
    for (let x = xR - 2; x <= hx; x++) {
      if (Math.hypot((x - (xR + 2)) / 13.0, (y - 94) / 15.0) < 1.0) continue;
      const idx = y * S + x; occ[idx] = 1;
      baseBuf[idx] = shade(glassRamp, (y > 108 || x > hx - 5) ? 0.16 : y < 80 ? 0.96 : 0.62, x, y, 0.22);
    }
  }

  // 3) Clear heat-resistant glass mug body with deep ruby mulled wine
  for (let y = yRim; y <= yBot; y++) {
    const inset = y > yBot - 10 ? y - (yBot - 10) : 0;
    for (let x = xL + inset; x <= xR - inset; x++) {
      const u = (x - xL) / (xR - xL), idx = y * S + x; occ[idx] = 1;
      if (y >= yBot - 12) {
        baseBuf[idx] = y >= yBot - 5 ? glassRamp[0] : shade(glassRamp, u < 0.36 ? 0.96 : 0.56, x, y, 0.22);
      } else if (y < yRim + 12) {
        baseBuf[idx] = shade(glassRamp, u > 0.72 ? 0.26 : 0.76, x, y, 0.2);
      } else {
        let lv = 0.56 - u * 0.36 - (y > yBot - 22 ? 0.22 : 0);
        if (u < 0.28 && y < yBot - 28) lv += 0.20;
        baseBuf[idx] = shade(wineRamp, lv, x, y, 0.30);
      }
    }
  }

  // Left vertical glass specular highlight streak
  for (let y = yRim + 12; y <= yBot - 17; y++) {
    baseBuf[y * S + (xL + 7)] = glassRamp[3];
    baseBuf[y * S + (xL + 8)] = glassRamp[3];
    if ((y & 1) === 0) baseBuf[y * S + (xL + 9)] = glassRamp[2];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Rippling hot wine surface ellipse
    paintEll(buf, null, cx, yRim + 12, 34, 10, (x, y, dx, dy, d) => {
      const rip = Math.sin(ph + dx * 0.14) * 0.22;
      return shade(wineRamp, 0.62 + rip - (d > 0.78 ? 0.26 : 0), x, y, 0.26);
    });

    // Floating bright orange slice
    paintEll(buf, null, cx + 14, yRim + 21, 14, 11, (x, y, dx, dy, d) => {
      if (d > 0.76) return orangeRamp[0];
      if (d > 0.60) return orangeRamp[3];
      return shade(orangeRamp, 0.58 - d * 0.2, x, y, 0.22);
    });

    // Cute 6-point star anise spice floating on front surface
    const ax = cx - 10, ay = yRim + 19;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + 0.25;
      for (let r = 0; r <= 10; r++) {
        const sx = Math.round(ax + Math.cos(ang) * r), sy = Math.round(ay + Math.sin(ang) * r * 0.75);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          buf[(sy + dy) * S + (sx + dx)] = r < 4 ? cinRamp[2] : cinRamp[0];
        }
      }
    }
    buf[ay * S + ax] = orangeRamp[3]; buf[ay * S + ax + 1] = orangeRamp[3];

    // Crisp glass rim oval
    paintEll(buf, occ, cx, yRim, 39, 9, (x, y, dx, dy, d) => {
      if (d > 0.65) return dy < 0 ? glassRamp[3] : glassRamp[2];
      return buf[y * S + x];
    });

    // Cozy white steam wisps rising gently
    for (let i = 0; i < 2; i++) {
      const sx0 = 60 + i * 26;
      for (let j = 0; j < 34; j++) {
        const p = ((t / N) + i * 0.5 + j / 34) % 1;
        const y = 50 - j;
        if (y < 14) continue;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.28) * 4.5);
        fx[y * S + x] = j > 24 ? steamE : steamW;
        if (j < 20) fx[y * S + x + 1] = steamE;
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
          data[i] = y > 114 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mulled_wine_hi;
},
function(){
const irish_coffee_hi = (() => {
  // アイリッシュコーヒー 12fps・48コマ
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

  const outD = hex("#1c161c"), outM = hex("#322832"), outL = hex("#544554");
  const glassRamp = [hex("#88aec9"), hex("#b5d2e6"), hex("#dff0fb"), hex("#ffffff")];
  const creamRamp = [hex("#c4cde0"), hex("#dde3ef"), hex("#f2f5fb"), hex("#ffffff")];
  const cofRamp = [hex("#130b0b"), hex("#261613"), hex("#472a1e"), hex("#70442d")];
  const steamW = hex("#ffffff"), steamE = hex("#d4e0f0");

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
  const cx = 75;

  // 1) Foot & thick clear glass pedestal stem
  paintEll(baseBuf, occ, cx, 140, 29, 7, (x, y, dx, dy) => shade(glassRamp, (dy > 2 || dx > 12) ? 0.14 : dx < -9 ? 0.96 : 0.56, x, y, 0.22));
  for (let y = 118; y <= 138; y++) {
    const w = y < 126 ? 10 : 7;
    for (let dx = -w; dx <= w; dx++) {
      const idx = y * S + (cx + dx); occ[idx] = 1;
      baseBuf[idx] = shade(glassRamp, 0.72 - (dx / w) * 0.54, cx + dx, y, 0.2);
    }
  }

  // 2) Curved clear glass handle on right side
  for (let y = 63; y <= 104; y++) {
    const ny = (y - 83.5) / 20.5;
    const hx = Math.round(109 + 21 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
    for (let x = 104; x <= hx; x++) {
      if (Math.hypot((x - 109) / 11.6, (y - 83.5) / 13.0) < 1.0) continue;
      const idx = y * S + x; occ[idx] = 1;
      baseBuf[idx] = shade(glassRamp, (y > 96 || x > hx - 5) ? 0.16 : y < 70 ? 0.96 : 0.62, x, y, 0.22);
    }
  }

  // 3) Slightly flared clear Irish coffee glass cup
  for (let y = 44; y <= 118; y++) {
    const v = (y - 44) / 74;
    const hw = Math.round(34 - 10 * v * v);
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / Math.max(1, hw), idx = y * S + (cx + dx); occ[idx] = 1;
      if (y <= 60) {
        // Thick pure-white heavy cream layer neatly floating on top
        baseBuf[idx] = shade(creamRamp, (u > 0.55 || y >= 59) ? 0.28 : 0.94 - u * 0.22, cx + dx, y, 0.22);
      } else if (y >= 111) {
        baseBuf[idx] = y >= 115 ? glassRamp[0] : shade(glassRamp, u < 0 ? 0.94 : 0.54, cx + dx, y, 0.22);
      } else {
        // Pitch-black hot coffee with warm amber-brown rim refraction
        baseBuf[idx] = shade(cofRamp, u < -0.58 ? 0.85 : u < -0.35 ? 0.42 : 0.08, cx + dx, y, 0.24);
      }
    }
  }
  // Puffed top cream oval rim
  paintEll(baseBuf, occ, cx, 44, 34, 9, (x, y, dx, dy, d) => shade(creamRamp, d > 0.84 && dy > 0 ? 0.36 : 0.98, x, y, 0.2));

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamY = 63 + (t / N) * 48;
    buf.set(baseBuf);
    fx.fill(0);
    data.fill(0);

    // Travelling white glass specular streak down left wall
    for (let y = 51; y <= 108; y++) {
      const v = (y - 44) / 74;
      const hw = Math.round(34 - 10 * v * v);
      const gx = cx - hw + 6;
      const near = Math.abs(y - gleamY) <= 7;
      buf[y * S + gx] = near ? glassRamp[3] : glassRamp[2];
      buf[y * S + gx + 1] = glassRamp[3];
      if (near) buf[y * S + gx + 2] = glassRamp[3];
    }

    // Delicate rising steam curls
    for (let i = 0; i < 2; i++) {
      const sx0 = 63 + i * 24;
      for (let j = 0; j < 26; j++) {
        const p = ((t / N) + i * 0.5 + j / 26) % 1;
        const y = 37 - j;
        if (y < 14) continue;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.3) * 4.2);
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
          data[i] = y > 116 ? outD : y < 56 ? outL : outM;
        } else {
          data[i] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return irish_coffee_hi;
}
]);
