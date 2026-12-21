window.pixelBatch("2721-mono",[
function(){
const apple_juice_mono = (() => {
  // りんごジュース　12fps・48コマ
  const S = 152;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 76, topY = 42, botY = 132, liqY = 60, ry = 16.5;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 44.6 - v * 5.4;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawIce(icx, icy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = sz * 0.5;
    const lim = Math.ceil(sz * 0.78);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry2) > hs) continue;
        if (Math.abs(rx) > hs - 2.1 && Math.abs(ry2) > hs - 2.1) continue;
        const x = Math.round(icx + dx), y = Math.round(icy + dy);
        if (Math.abs(rx) > hs - 2.0 || Math.abs(ry2) > hs - 2.0) px(x, y, 2);
        else {
          const lit = rx < 1.5 && ry2 < 2.0;
          px(x, y, bayer[y & 3][x & 3] < (lit ? 0.0 : (rx > hs - 3.8 || ry2 > hs - 3.8 ? 5.2 : 2.2)) ? 2 : 1);
        }
      }
    }
  }

  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 3); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 2. Short clear glass & luminous golden apple juice
    for (let y = topY; y <= botY + 7; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 6.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.8) {
          const dens = y > botArc - 4.8 ? 6.4 : (u < -0.2 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.88) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.6 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 4.2;
        if (u > 0.48 || y > botArc - 17) dens = 7.4;
        else if (u < -0.32) dens = 2.2;
        if (u > -0.60 && u < -0.24 && y > liqY + 18 && y < botArc - 24) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Liquid top ellipse with softly shimmering bright light ring (behind ice cubes!)
    const hwL = halfW(liqY) - 4.2;
    const ringR = 0.28 + 0.30 * (0.5 + 0.5 * Math.sin(p));
    for (let y = Math.floor(liqY - 12.8); y <= Math.ceil(liqY + 12.8); y++) {
      const ny = (y - liqY) / 12.0;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const r = Math.sqrt(d);
        if (r > 0.78) out[row + x] = ny < 0 ? 2 : 1;
        else if (Math.abs(r - ringR) < 0.09) out[row + x] = 1;
        else if (d < 0.65 && nx < 0.1) out[row + x] = bayer[y & 3][x & 3] < 2.2 ? 2 : 1;
      }
    }

    // 4. Two bobbing crystal ice cubes cleanly on top
    drawIce(cx - 13.4, 63 + Math.sin(p) * 3.0, 20, 0.22 + Math.sin(p) * 0.08);
    drawIce(cx + 14.5, 66 + Math.cos(p) * 2.8, 20, -0.26 + Math.cos(p) * 0.08);

    // 5. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.75 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 6. Crisp vertical white glass highlight
    for (let y = topY + 13; y <= botY - 18; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.68);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 7 !== 0 && y < botY - 28) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apple_juice_mono;
},
function(){
const grape_juice_mono = (() => {
  // ぶどうジュース　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, topY = 31, botY = 138, liqBase = 47, ry = 15.2;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 41.2 + Math.sin(v * Math.PI) * 11.6 - v * 5.2;
  }

  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 5.2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 3); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 2. Rounded clear glass & rich deep purple grape juice
    for (let y = topY; y <= botY + 9; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 8.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.4) {
          const dens = y > botArc - 4.4 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.89) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.8 : 0.9) ? 2 : 1;
          continue;
        }
        let dens = 10.6;
        if (u > 0.48 || y > botArc - 20) dens = 13.0;
        else if (u < -0.32) dens = 7.8;
        if (u > -0.62 && u < -0.30 && y > ly + 20 && y < botArc - 30) dens = 4.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Tilting glossy purple juice surface ellipse with traveling sparkle sheen
    const hwL = halfW(liqBase) - 4.6;
    const gleamPos = Math.sin(p) * 0.65;
    for (let y = Math.floor(liqBase - 16.0); y <= Math.ceil(liqBase + 16.0); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 12.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 7.8;
        if (d > 0.82) dens = ny < 0 ? 13.5 : 2.2;
        else if (nx > 0.35) dens = 10.6;
        else if (nx < -0.2 && ny > -0.2 && ny < 0.35) dens = 4.4;
        if (d > 0.72 && Math.abs(nx - gleamPos) < 0.26 && ny > 0.14) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Front glass rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.75 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 5. Curved specular glass streak + base glint
    for (let y = topY + 13; y <= botY - 17; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.70);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 8 !== 0 && y < botY - 34) out[y * S + lx + 2] = 1;
    }
    for (let x = cx - 20; x <= cx - 4; x++) {
      out[(botY - 6) * S + x] = 1;
      out[(botY - 5) * S + x] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grape_juice_mono;
},
function(){
const tomato_juice_mono = (() => {
  // トマトジュース　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 74, hw = 33.0, topY = 46, botY = 140, liqY = 59, ry = 10.4;
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawCelery(p, sStart) {
    const sway = Math.sin(p) * 3.0;
    for (let s = sStart; s <= 56; s++) {
      const u = s / 56;
      const sx = cx + 13 + u * 14.0 + u * sway * 0.5;
      const sy = liqY + 4 - u * 33;
      if (sStart > 0 && sy >= liqY - 2) continue;
      for (let w = -4; w <= 4; w++) {
        const x = Math.round(sx + w), y = Math.round(sy);
        if (Math.abs(w) === 4) px(x, y, 2);
        else px(x, y, bayer[y & 3][x & 3] < (w > 1 ? 8.2 : (w < -1 ? 1.4 : 4.2)) ? 2 : 1);
      }
    }
    const tipX = cx + 26.5 + sway * 0.8;
    const tipY = liqY - 25;
    // Serrated botanical celery leaflets (sharp angled fans + crisp mid-veins!)
    const fronds = [
      { ox: -10, oy: -4, ang: -1.1, len: 12, wid: 5.5 },
      { ox: -2, oy: -12, ang: -0.25, len: 13, wid: 5.8 },
      { ox: 8, oy: -6, ang: 0.72, len: 12, wid: 5.5 },
      { ox: 10, oy: 4, ang: 1.45, len: 10, wid: 4.8 },
      { ox: -6, oy: 4, ang: -2.0, len: 9, wid: 4.4 }
    ];
    for (let pass = 0; pass < 2; pass++) {
      for (const fr of fronds) {
        const c = Math.cos(fr.ang), s = Math.sin(fr.ang);
        const pad = pass === 0 ? 2.2 : 0;
        for (let ly = -fr.len - 2; ly <= fr.len + 2; ly++) {
          for (let lx = -Math.ceil(fr.wid) - 2; lx <= Math.ceil(fr.wid) + 2; lx++) {
            const v = (ly + fr.len) / (fr.len * 2);
            if (v < -0.08 || v > 1.08) continue;
            // Serrated leaf width envelope
            const serrate = 1 + Math.sin(v * Math.PI * 5.0) * 0.22;
            const env = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * fr.wid * serrate + pad;
            if (Math.abs(lx) > env) continue;
            const x = Math.round(tipX + fr.ox + lx * c - ly * s);
            const y = Math.round(tipY + fr.oy + lx * s + ly * c);
            if (pass === 0) px(x, y, 2);
            else {
              const dens = Math.abs(lx) < 0.9 ? 0.0 : (lx > 1.5 ? 9.2 : 5.4);
              px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : 1;
      }
    }

    // 2. Celery garnish behind front glass lip
    drawCelery(p, 0);

    // 3. Straight cylindrical glass & thick red tomato juice with pulp texture
    for (let y = topY; y <= botY + 6; y++) {
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.2) {
          const dens = y > botArc - 4.2 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const wave = Math.sin(u * 4.0 + p) * 1.8;
        if (y < liqY + wave) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 8.4;
        if (u > 0.45 || y > botArc - 17) dens = 11.4;
        else if (u < -0.35) dens = 6.0;
        if (((x * 13 + y * 17) % 53) === 0 && Math.abs(u) < 0.72) dens = 13.8;
        if (((x * 7 + y * 29) % 61) === 0 && u < 0.3) dens = 3.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Rippling thick tomato surface ellipse
    const lrx = hw - 4.0;
    for (let y = Math.floor(liqY - 9.0); y <= Math.ceil(liqY + 9.0); y++) {
      const ny = (y - liqY) / 8.2;
      const row = y * S;
      for (let x = Math.floor(cx - lrx); x <= Math.ceil(cx + lrx); x++) {
        const nx = (x - cx) / lrx;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 9 - p);
        let dens = 6.2;
        if (d > 0.80) dens = 11.8;
        else if (nx > 0.35) dens = 8.6;
        else if (rip > 0.65 && d < 0.68) dens = 1.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 5. Redraw upper celery stalk sitting cleanly over rim
    drawCelery(p, 5);

    // 6. Front glass rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const nx = (x - cx) / hw;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 7. Vertical white specular highlight
    for (let y = topY + 13; y <= botY - 17; y++) {
      const lx = Math.round(cx - hw * 0.66);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 7 !== 0 && y < botY - 28) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tomato_juice_mono;
},
function(){
const milk_bottle_mono = (() => {
  // ガラス瓶の牛乳　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78;
  const out = new Uint8Array(S * S);

  function bottleHalfW(y) {
    if (y < 30) return 23.0;
    if (y < 39) return 20.8;
    if (y < 78) {
      const u = (y - 39) / 39;
      return 20.8 + Math.pow(u, 1.35) * 14.8;
    }
    if (y <= 132) {
      const u = (y - 78) / 54;
      return 35.6 + Math.sin(u * Math.PI) * 2.4;
    }
    return Math.max(0, 35.6 - (y - 132) * 5.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const liqY = 50 + Math.sin(p) * 3.0;
    out.fill(0);

    // 1. Thick clear glass milk bottle & pure white milk inside
    for (let y = 28; y <= 141; y++) {
      const hw = bottleHalfW(y);
      if (hw < 2) continue;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 136.5 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        // Thick glass base refraction band
        if (y > botArc - 9.0) {
          const dens = y > botArc - 4.4 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        // Clear side wall rim
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const wave = Math.sin(u * 3.8 + p) * 1.5;
        if (y < liqY + wave) {
          // Empty upper glass neck (soft clear stipple + horizontal meniscus)
          const dens = u < -0.35 ? 0.0 : (u > 0.45 ? 4.4 : 1.4);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (y < liqY + wave + 2.2) {
          out[row + x] = 2;
          continue;
        }
        // Creamy pure white milk (very clean snowy white + subtle cool shade on right)
        let dens = 0.0;
        if (u > 0.56 || y > botArc - 13) dens = 4.6;
        else if (u > 0.24) dens = 1.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Classic thick rolled glass bottle collar
    for (let y = 26; y <= 35; y++) {
      const hw = 23.4;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.5 || y >= 33) out[row + x] = 2;
        else out[row + x] = bayer[y & 3][x & 3] < (u < -0.15 ? 0.0 : (u > 0.48 ? 4.8 : 1.4)) ? 2 : 1;
      }
    }

    // 3. Nostalgic red crimped paper cap (engraved dark mid + vertical crimp pleats!)
    for (let y = 14; y <= 27; y++) {
      const hw = y < 17 ? 21.2 + (y - 14) * 1.1 : 25.0;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (y < 16 || y > 25 || hw - Math.abs(x - cx) < 2.4) { out[row + x] = 2; continue; }
        if (y <= 18) {
          out[row + x] = bayer[y & 3][x & 3] < (u < 0.2 ? 3.2 : 6.4) ? 2 : 1;
        } else {
          const crimp = (Math.floor(x / 2) & 1) === 0;
          let dens = crimp ? 7.8 : 11.4;
          if (u > 0.45) dens += 2.6;
          else if (u < -0.35) dens -= 2.8;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 4. Gliding bright vertical specular highlight (ink edge where milk is snowy white!)
    const sweep = Math.sin(p) * 0.14;
    for (let y = 44; y <= 126; y++) {
      const hw = bottleHalfW(y);
      const lx = Math.round(cx - hw * (0.62 + sweep));
      const row = y * S;
      // Thin engraved frame around specular bar over pure white milk
      if (y > liqY) { out[row + lx - 1] = 2; out[row + lx + 3] = 2; }
      out[row + lx] = 1; out[row + lx + 1] = 1; out[row + lx + 2] = 1;
      if (y > 60 && y < 118 && (y & 1) === 0) {
        out[row + Math.round(cx + hw * 0.72)] = 1;
      }
    }
    for (let x = cx - 22; x <= cx - 6; x++) { out[130 * S + x] = 1; out[131 * S + x] = 1; }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return milk_bottle_mono;
},
function(){
const strawberry_milk_mono = (() => {
  // いちごミルク　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 74, topY = 46, botY = 138, liqY = 62, ry = 13.8;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 40.2 + Math.sin(v * Math.PI) * 9.6 - v * 4.8;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawStraw(yEnd) {
    for (let y = 15; y <= yEnd; y++) {
      const sx = cx + 25.5 - (y - 15) * 0.30;
      for (let w = -5; w <= 5; w++) {
        const x = Math.round(sx + w);
        if (Math.abs(w) >= 5) px(x, y, 2);
        else if (y <= 17 && Math.abs(w) <= 3) px(x, y, 2);
        else {
          const stripe = ((Math.floor(y * 0.52 + w * 0.8) % 6) + 6) % 6 < 3;
          px(x, y, stripe ? (bayer[y & 3][x & 3] < 10.6 ? 2 : 1) : (w > 2 ? (bayer[y & 3][x & 3] < 4.5 ? 2 : 1) : 1));
        }
      }
    }
  }

  const hwTop = halfW(topY);
  const bits = [
    [-20, 108], [-9, 115], [2, 106], [13, 113], [22, 108],
    [-13, 121], [7, 119], [-2, 124], [17, 121]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Striped straw behind front lip
    drawStraw(liqY + 4);

    // 2. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 3); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 3. Rounded glass & pastel strawberry milk + rich berry sauce pooling below
    for (let y = topY; y <= botY + 8; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 7.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.2) {
          const dens = y > botArc - 4.4 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.88) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 2.4;
        if (y < liqY + wave) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 2.8;
        if (u > 0.48 || y > botArc - 16) dens = 5.4;
        else if (u < -0.32) dens = 1.2;
        const sauceTop = 110.5 + Math.sin(u * 5.0 + p * 0.5) * 4.4;
        if (y > sauceTop) {
          dens = u > 0.45 ? 11.4 : (u < -0.25 ? 6.6 : 9.2);
        }
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Swaying dark strawberry pulp flecks near bottom
    for (let i = 0; i < bits.length; i++) {
      const [bx, by] = bits[i];
      const dx = Math.round(cx + bx + Math.sin(p + i * 1.1) * 2.2);
      const dy = Math.round(by + Math.cos(p + i * 0.9) * 1.5);
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 3; ox++) {
          if (ox * ox + oy * oy <= 5) px(dx + ox, dy + oy, (oy < 0 && ox < 0) ? 1 : 2);
        }
      }
    }

    // 5. Softly undulating pink milk surface ellipse
    const hwL = halfW(liqY) - 4.4;
    for (let y = Math.floor(liqY - 12.0); y <= Math.ceil(liqY + 12.0); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqY + Math.sin(nx * 4.0 + p) * 1.6)) / 10.6;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 2.0;
        if (d > 0.80) dens = 8.4;
        else if (nx < -0.15) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 6. Redraw lower straw entering liquid
    drawStraw(liqY + 2);

    // 7. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.75 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 8. Curved white specular bar
    for (let y = topY + 13; y <= botY - 17; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.70);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 7 !== 0 && y < botY - 30) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return strawberry_milk_mono;
},
function(){
const banana_milk_mono = (() => {
  // バナナミルク　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, topY = 35, botY = 136, liqY = 51, ry = 16.0;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 45.6 - v * 6.2 + Math.sin(v * Math.PI) * 3.1;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  const hwTop = halfW(topY);
  const bubbles = [
    [-20, -2, 4.4], [-9, 4, 3.3], [2, -4, 4.4], [13, 2, 4.4], [24, -2, 3.1],
    [-15, 4, 2.8], [7, 4, 3.1], [-2, 0, 4.0], [18, 4, 2.8], [-24, 2, 2.8]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 3); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 2. Slightly wide clear glass & creamy pale-yellow banana milk
    for (let y = topY; y <= botY + 8; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 7.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.0) {
          const dens = y > botArc - 4.4 ? 6.4 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.89) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 2.4;
        if (u > 0.50 || y > botArc - 16) dens = 5.4;
        else if (u < -0.32) dens = 1.0;
        if (y < liqY + 10) dens = u > 0.45 ? 1.8 : 0.0; // frothy collar
        if (((x * 19 + y * 23) % 79) === 0 && y > liqY + 12 && Math.abs(u) < 0.7) dens = 10.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Frothy top surface with gently swaying microfoam bubbles
    const hwL = halfW(liqY) - 4.4;
    for (let y = Math.floor(liqY - 12.8); y <= Math.ceil(liqY + 12.8); y++) {
      const ny = (y - liqY) / 12.0;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 0.0;
        if (d > 0.82) dens = 5.6;
        else if (nx > 0.35 && ny > 0.1) dens = 1.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    for (let i = 0; i < bubbles.length; i++) {
      const [bx, by, br] = bubbles[i];
      const ox = Math.sin(p + i * 0.9) * 2.4;
      const oy = Math.cos(p + i * 1.1) * 1.3;
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= br + 0.3) px(Math.round(cx + bx + ox + dx), Math.round(liqY + by + oy + dy), dd > br - 1.1 ? 2 : 1);
        }
      }
    }

    // 4. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.72 && (ny >= -0.05 || d >= 0.88)) {
          out[row + x] = (d > 0.93 || (d < 0.78 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 5. Gliding vertical white highlight (thin ink edge so it pops on pale banana milk)
    const sweepY = 58 + (0.5 + 0.5 * Math.sin(p)) * 48;
    for (let y = topY + 14; y <= botY - 17; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.68);
      const bright = Math.abs(y - sweepY) < 15;
      if (y > liqY + 8) {
        out[y * S + lx - 1] = 2;
        out[y * S + lx + (bright ? 4 : 2)] = 2;
      }
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (bright) {
        out[y * S + lx + 2] = 1;
        out[y * S + lx + 3] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banana_milk_mono;
},
function(){
const drinkable_yogurt_mono = (() => {
  // 飲むヨーグルト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78;
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  function bottleHalfW(y) {
    if (y < 31) return 22.8;
    if (y < 51) {
      const u = (y - 31) / 20;
      return 22.8 + Math.sin(u * Math.PI * 0.5) * 15.2;
    }
    if (y < 80) {
      const u = (y - 51) / 29;
      return 38.0 - Math.sin(u * Math.PI) * 5.0;
    }
    if (y <= 132) {
      const u = (y - 80) / 52;
      return 38.0 + Math.sin(u * Math.PI) * 3.0;
    }
    return Math.max(0, 38.0 - (y - 132) * 6.0);
  }

  // Contoured white plastic bottle with sky-blue horizontal band & wavy motif (no text!)
  for (let y = 29; y <= 141; y++) {
    const hw = bottleHalfW(y);
    if (hw < 2) continue;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = 135.0 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { base[row + x] = 2; continue; }
      const inMainBand = (y >= 76 && y <= 109);
      const inThinStripe = (y >= 115 && y <= 119);
      if (inMainBand || inThinStripe) {
        if (y === 76 || y === 109 || y === 115 || y === 119) { base[row + x] = 2; continue; }
        let dens = 6.2;
        if (u > 0.45) dens = 9.4;
        else if (u < -0.35) dens = 3.8;
        if (u > -0.68 && u < -0.44 && inMainBand) dens = 0.0;
        const waveY = 93 + Math.sin(u * 4.2) * 4.8;
        if (inMainBand && Math.abs(y - waveY) < 3.0 && Math.abs(u) < 0.78) dens = 0.0;
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      } else {
        let dens = 0.6;
        if (u > 0.56 || y > botArc - 5.6) dens = 7.4;
        else if (u > 0.18) dens = 3.2;
        else if (u < -0.36) dens = 0.0;
        if (u > -0.68 && u < -0.46 && y > 40 && y < 128) dens = 0.0;
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  // Rolled open drinking lip
  for (let y = 22; y <= 34; y++) {
    const hw = 23.6;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.6 || y >= 32) base[row + x] = 2;
      else base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.5 ? 6.8 : 1.6)) ? 2 : 1;
    }
  }
  // Open mouth ellipse revealing thick white yogurt inside
  for (let y = 15; y <= 27; y++) {
    const ny = (y - 21) / 6.2;
    const row = y * S;
    for (let x = cx - 20; x <= cx + 20; x++) {
      const nx = (x - cx) / 19.6;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      if (d > 0.68) base[row + x] = 2;
      else base[row + x] = bayer[y & 3][x & 3] < (d < 0.35 && nx < 0.1 ? 0.0 : (ny > 0.25 ? 3.2 : 0.8)) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    // Thick creamy white yogurt drop swelling over front lip and retracting
    const swell = 0.5 - 0.5 * Math.cos(p);
    const len = 5.5 + swell * 18.0;
    const dx0 = cx - 4.5;
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const py = 27 + u * len;
      const r = u > 0.58 ? 5.6 * Math.sin(((1 - u) / 0.42) * Math.PI * 0.5 + 0.35) : 3.5;
      const ri = Math.ceil(r + 2.2);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd > r + 2.2) continue;
          px(out, Math.round(dx0 + dx), Math.round(py + dy), dd > r ? 2 : (dx > r - 1.8 && u > 0.5 ? (bayer[(py | 0) & 3][(dx0 + dx | 0) & 3] < 4 ? 2 : 1) : 1));
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drinkable_yogurt_mono;
},
function(){
const craft_beer_glass_mono = (() => {
  // クラフトビール　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80, rimY = 50, foamBot = 63, bowlBot = 121;
  const out = new Uint8Array(S * S);

  function tulipHalfW(y) {
    if (y < 50) return 32.8;
    if (y < 78) {
      const u = (y - 50) / 28;
      return 32.8 - Math.sin(u * Math.PI * 0.65) * 3.0 + u * 5.2;
    }
    if (y < 119) {
      const u = (y - 78) / 41;
      return 35.0 + Math.sin(u * Math.PI * 0.65) * 5.2 - Math.pow(u, 2.2) * 17.6;
    }
    if (y < 132) return 13.4;
    return 13.4 + (y - 132) * 3.8;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  const bubbles = [
    { bx: -13, off: 0 }, { bx: 4, off: 8 }, { bx: -2, off: 16 },
    { bx: 11, off: 24 }, { bx: -9, off: 32 }, { bx: 7, off: 40 },
    { bx: -17, off: 11 }, { bx: 15, off: 28 }, { bx: 0, off: 5 },
    { bx: 10, off: 19 }, { bx: -12, off: 37 }
  ];
  const puffs = [
    { dx: -19.5, dy: -4.2, rx: 14.0, ry: 12.0 },
    { dx: 17.5, dy: -2.2, rx: 14.0, ry: 11.2 },
    { dx: -6.5, dy: -15.0, rx: 16.2, ry: 14.6 },
    { dx: 8.6, dy: -13.0, rx: 14.6, ry: 13.0 },
    { dx: 0.0, dy: -21.5, rx: 11.4, ry: 9.8 },
    { dx: 0.0, dy: 0.0, rx: 30.8, ry: 10.4 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) * 2.2;
    out.fill(0);

    // 1. Short flared glass stem & foot
    for (let y = bowlBot; y <= 143; y++) {
      const hw = tulipHalfW(y);
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.6 || y >= 141) out[row + x] = 2;
        else out[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.42 ? 6.4 : 2.6)) ? 2 : 1;
      }
    }

    // 2. Waisted tulip bowl filled with rich amber craft beer
    for (let y = rimY; y <= bowlBot; y++) {
      const hw = tulipHalfW(y);
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.8 || y > bowlBot - 2.6) { out[row + x] = 2; continue; }
        if (Math.abs(u) > 0.88) { out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
        if (y > bowlBot - 6.6) { out[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : 4.2) ? 2 : 1; continue; }
        const wave = Math.sin(u * 4.5 + p) * 1.8;
        if (y < foamBot + wave) {
          let dens = 0.0;
          if (u > 0.45 || y > foamBot - 3.2) dens = 5.4;
          else if (u > 0.12) dens = 2.2;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        let dens = 8.4;
        if (u > 0.48 || y > bowlBot - 14) dens = 11.4;
        else if (u < -0.32) dens = 5.6;
        if (u > -0.62 && u < -0.28 && y > foamBot + 9 && y < bowlBot - 20) dens = 3.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Continuous tiny white bubbles rising upward
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t + b.off) % N) / N;
      const by = Math.round((bowlBot - 11) - u * (bowlBot - 11 - foamBot));
      const bx = Math.round(cx + b.bx + Math.sin(u * Math.PI * 3 + b.off) * 1.8);
      px(bx, by, 1); px(bx + 1, by, 1); px(bx, by - 1, 1);
    }

    // 4. Tall plump creamy white foam crown (black outer contour pass then white/shaded fill!)
    for (const pf of puffs) {
      const pfx = cx + pf.dx;
      const pfy = rimY + pf.dy + bounce * (pf.dy < -8 ? 1.0 : 0.3);
      for (let y = Math.floor(pfy - pf.ry - 2.6); y <= Math.ceil(pfy + pf.ry + 2.6); y++) {
        const ny = (y - pfy) / (pf.ry + 2.6);
        const row = y * S;
        for (let x = Math.floor(pfx - pf.rx - 2.6); x <= Math.ceil(pfx + pf.rx + 2.6); x++) {
          const nx = (x - pfx) / (pf.rx + 2.6);
          if (nx * nx + ny * ny <= 1.0) out[row + x] = 2;
        }
      }
    }
    for (const pf of puffs) {
      const pfx = cx + pf.dx;
      const pfy = rimY + pf.dy + bounce * (pf.dy < -8 ? 1.0 : 0.3);
      for (let y = Math.floor(pfy - pf.ry); y <= Math.ceil(pfy + pf.ry); y++) {
        const ny = (y - pfy) / pf.ry;
        const row = y * S;
        for (let x = Math.floor(pfx - pf.rx); x <= Math.ceil(pfx + pf.rx); x++) {
          const nx = (x - pfx) / pf.rx;
          if (nx * nx + ny * ny > 1.0) continue;
          let dens = 0.0;
          if (ny > 0.45 || nx > 0.52) dens = 5.4;
          else if (nx > 0.16 || ny > 0.2) dens = 2.0;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // Tiny foam crater bubbles
    for (const [ox, oy, r] of [[-12, -6, 2], [7, -9, 2], [15, 2, 2], [-3, -17, 1.5]]) {
      const bx = Math.round(cx + ox), by = Math.round(rimY + oy + bounce * 0.5);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (Math.hypot(dx, dy) <= r + 0.2 && Math.hypot(dx, dy) > r - 0.9) px(bx + dx, by + dy, 2);
        }
      }
    }

    // 5. Crisp curved specular glass highlight on bowl
    for (let y = foamBot + 5; y <= bowlBot - 11; y++) {
      const hw = tulipHalfW(y);
      const lx = Math.round(cx - hw * 0.68);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 6 !== 0 && y < bowlBot - 22) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return craft_beer_glass_mono;
},
function(){
const dark_stout_beer_mono = (() => {
  // 黒ビール　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80, topY = 26, botY = 142, ry = 12.2;
  const out = new Uint8Array(S * S);

  function pintHalfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    const bulge = v < 0.35 ? Math.sin((v / 0.35) * Math.PI * 0.5) * 3.4 : 3.4 * (1 - (v - 0.35) / 0.65);
    return 39.0 - v * 9.5 + bulge;
  }

  const hwTop = pintHalfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const foamSplit = 60.5 + (0.5 - 0.5 * Math.cos(p)) * 4.8;
    out.fill(0);

    // 1. Sturdy imperial pint glass body
    for (let y = topY; y <= botY + 6; y++) {
      const hw = pintHalfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 5.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 8.8) {
          const dens = y > botArc - 4.0 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.88) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const wave = Math.sin(u * 4.5 + p * 0.5) * 1.8;
        const bSplit = foamSplit + wave;
        if (y < bSplit) {
          // Creamy thick tan stout foam head
          let dens = 2.6;
          if (u > 0.45) dens = 7.4;
          else if (u > 0.14) dens = 4.6;
          else if (u < -0.35) dens = 0.4;
          if (y > bSplit - 5.0) dens = 6.8 + ((x + y) & 1) * 3.0;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          // Jet-black stout with rich engraved texture (never featureless flat slab!)
          let dens = 14.5;
          if (y < bSplit + 6.0 && ((x * 3 + y * 5 + (t >> 1)) % 7 === 0)) dens = 6.0;
          else if (u < -0.45 && y < botArc - 19) dens = 11.4;
          else if (u < -0.10) dens = 13.0;
          else if ((y & 3) === 0 && u < 0.25) dens = 13.2;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 2. Smooth creamy tan foam top ellipse
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry); y++) {
      const ny = (y - topY) / (ry - 1.0);
      const row = y * S;
      for (let x = Math.floor(cx - hwTop + 2); x <= Math.ceil(cx + hwTop - 2); x++) {
        const nx = (x - cx) / (hwTop - 2.6);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 0.8;
        if (d > 0.80) dens = ny < 0 ? 4.4 : 0.0;
        else if (nx > 0.35) dens = 3.6;
        else if (nx < -0.18 && ny < 0.25) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Crisp glass lip highlight
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.80 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 4. Crisp sweeping vertical white highlight gliding down dark glass side
    const glintY = 66 + (t / N) * 56;
    for (let y = topY + 13; y <= botY - 17; y++) {
      const hw = pintHalfW(y);
      const lx = Math.round(cx - hw * 0.66);
      const isHot = Math.abs(y - glintY) < 15;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (isHot) {
        out[y * S + lx + 2] = 1;
        out[y * S + lx + 3] = 1;
      }
    }
    for (let x = cx - 20; x <= cx - 6; x++) {
      out[(botY - 6) * S + x] = 1;
      out[(botY - 5) * S + x] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dark_stout_beer_mono;
},
function(){
const white_wine_glass_mono = (() => {
  // 白ワイン　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 80, topY = 20, bowlBot = 93, liqBase = 56, ry = 9.0;
  const out = new Uint8Array(S * S);

  function bowlHalfW(y) {
    if (y < topY || y > bowlBot) return 0;
    const v = (y - topY) / (bowlBot - topY);
    if (v < 0.45) return 27.2 + Math.sin((v / 0.45) * Math.PI * 0.5) * 9.0;
    const u = (v - 0.45) / 0.55;
    return 36.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  const hwTop = bowlHalfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 6.0;
    out.fill(0);

    // 1. Tall slender stem & broad flat circular foot
    for (let y = bowlBot - 2; y <= 136; y++) {
      const row = y * S;
      for (let x = cx - 6; x <= cx + 6; x++) {
        const dx = x - cx;
        if (Math.abs(dx) >= 4) out[row + x] = 2;
        else out[row + x] = dx < 0 ? 1 : (bayer[y & 3][x & 3] < (dx > 1 ? 6.8 : 2.2) ? 2 : 1);
      }
    }
    for (let y = 134; y <= 145; y++) {
      const v = (y - 134) / 11;
      const hw = 8.6 + Math.pow(v, 0.72) * 26.0;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.6 || y >= 143) out[row + x] = 2;
        else out[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.8 : 2.4)) ? 2 : 1;
      }
    }

    // 2. Back rim of wine glass
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : 1;
      }
    }

    // 3. Graceful bowl & tilting pale golden white wine
    for (let y = topY; y <= bowlBot; y++) {
      const hw = bowlHalfW(y);
      if (hw < 3) continue;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.8) { out[row + x] = 2; continue; }
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.5 ? 3.5 : 0.4) ? 2 : 1;
          continue;
        }
        let dens = 3.2;
        if (u > 0.48 || y > bowlBot - 10) dens = 6.2;
        else if (u < -0.32) dens = 1.6;
        if (u > -0.62 && u < -0.28 && y > ly + 6 && y < bowlBot - 13) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Gently swirling wine surface ellipse
    const hwL = bowlHalfW(liqBase) - 4.4;
    for (let y = Math.floor(liqBase - 14.0); y <= Math.ceil(liqBase + 14.0); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 8.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 1.6;
        if (d > 0.78) dens = ny < 0 ? 6.8 : 0.0;
        else if (nx < -0.15) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 5. Crisp rim lip with traveling sparkling glint
    const glintX = Math.sin(p) * 0.78;
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.88)) {
          out[row + x] = Math.abs(nx - glintX) < 0.22 ? 1 : ((d > 0.93 || d < 0.78) ? 2 : 1);
        }
      }
    }
    // Crisp traveling diamond sparkle along rim
    const sgx = Math.round(cx + glintX * hwTop);
    const sgy = Math.round(topY + Math.sqrt(Math.max(0, 1 - glintX * glintX)) * ry * 0.92);
    for (let k = -4; k <= 4; k++) {
      if (sgx + k >= 3 && sgx + k < S - 3) out[sgy * S + sgx + k] = Math.abs(k) < 3 ? 1 : 2;
      if (sgy + k >= 3 && sgy + k < S - 3) out[(sgy + k) * S + sgx] = Math.abs(k) < 3 ? 1 : 2;
    }

    // 6. Curved vertical white highlight on left bowl wall
    for (let y = topY + 13; y <= bowlBot - 11; y++) {
      const hw = bowlHalfW(y);
      if (hw < 9) continue;
      const lx = Math.round(cx - hw * 0.68);
      if (y > liqBase + 6) out[y * S + lx - 1] = 2;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return white_wine_glass_mono;
}
]);
