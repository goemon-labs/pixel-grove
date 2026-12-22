window.pixelBatch("3981-16bit",[
function(){
const espresso_tonic_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 32],      // 1 outline
    [214, 236, 250],   // 2 clear tonic icy top
    [164, 206, 238],   // 3 tonic glass body shade
    [118, 168, 214],   // 4 glass base thick tint
    [255, 255, 255],   // 5 specular white / fizz bubble
    [54, 26, 16],      // 6 espresso deep dark
    [102, 48, 24],     // 7 espresso rich brown
    [168, 92, 42],     // 8 crema amber transition edge
    [244, 134, 34],    // 9 orange slice vivid flesh
    [255, 192, 78],    // 10 orange highlight / pith
    [218, 92, 22],     // 11 orange rind deep
    [224, 246, 255],   // 12 ice cube highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    const cx = 33, xL = 19, xR = 47, yTop = 14, yBot = 59;

    // 1) Orange citrus wheel peeking out behind top-right rim
    ellipse(43, 18, 9, 9, (x, y, dx, dy, d) => {
      if (d > 0.88) px(x, y, 11);
      else if (d > 0.72) px(x, y, 10);
      else {
        const ang = Math.atan2(dy, dx);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.14;
        px(x, y, spoke ? 10 : d < 0.2 ? 10 : 9);
      }
    });

    // 2) Clear cylindrical glass walls & thick rounded glass base
    for (let y = yTop; y <= yBot; y++) {
      const inset = y > yBot - 3 ? y - (yBot - 3) : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL);
        let c = 2;
        if (y >= yBot - 5) {
          c = y >= yBot - 2 ? 4 : (u < 0.35 ? 5 : 3);
        } else {
          // Two distinct crisp layers: dark espresso on top, sparkling tonic below
          const wave = Math.round(Math.sin(ph + u * 5.2) * 1.1);
          const splitY = 33 + wave;
          if (y < yTop + 3) {
            c = u > 0.75 ? 3 : 2;
          } else if (y < splitY) {
            c = y < yTop + 6 ? 8 : (u > 0.72 ? 6 : 7);
          } else if (y <= splitY + 2) {
            c = 8; // glowing amber espresso-tonic blend border!
          } else {
            c = u > 0.75 ? 4 : u < 0.25 ? 2 : 3;
          }
        }
        px(x, y, c);
      }
    }

    // 3) Translucent ice cubes floating inside upper espresso layer
    for (const [ix, iy, sz] of [[24, 21, 7], [36, 23, 6]]) {
      const by = iy + (Math.sin(ph + ix) > 0.35 ? 1 : 0);
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          let c = 12;
          if (dx === 0 || dy === 0) c = 5;
          else if (dx === sz - 1 || dy === sz - 1) c = 3;
          else if (dx > 2 && dy > 2) c = 2;
          px(ix + dx, by + dy, c);
        }
      }
    }

    // 4) Orange half-slice visible through upper-right glass rim
    ellipse(41, 20, 6, 4, (x, y, dx, dy, d) => {
      px(x, y, d > 0.72 ? 11 : dy < 0 ? 10 : 9);
    });

    // 5) Crisp fine white carbonation bubbles rising continuously from bottom tonic!
    const bubs = [
      [23, 0], [28, 12], [33, 24], [38, 8], [42, 34], [26, 40], [36, 18], [31, 4],
    ];
    for (const [bx, off] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(52 - prog * 21);
      const sx = bx + Math.round(Math.sin(prog * 6 + off) * 0.8);
      if (by > 32 && by < 54) {
        px(sx, by, 5);
        if (off % 24 === 0 && by > 36) px(sx + 1, by, 2);
      }
    }

    // 6) Clean oval glass rim highlight & vertical left specular glass streak
    ellipse(cx, yTop, 14, 4, (x, y, dx, dy, d) => {
      if (d > 0.65) px(x, y, dy < 0 ? 5 : 2);
    });
    for (let y = yTop + 4; y <= yBot - 7; y++) {
      px(xL + 2, y, 5);
      if (y % 2 === 0) px(xL + 3, y, 2);
    }

    flush();
    return canvas;
  };
})();
return espresso_tonic_16bit;
},
function(){
const dalgona_coffee_16bit = (() => {
  const S = 68, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 22, 20],      // 1 outline
    [255, 255, 255],   // 2 cold white milk / glint
    [224, 232, 244],   // 3 milk cool shade / glass
    [176, 192, 214],   // 4 glass thick bottom shade
    [122, 66, 32],     // 5 dalgona cream deep brown
    [168, 102, 52],    // 6 dalgona cream rich mocha
    [218, 158, 96],    // 7 dalgona cream light caramel
    [248, 210, 152],   // 8 whipped cream glossy crest
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.round(Math.sin(ph) * 1.1);
    const sheenX = 24 + Math.round((t / N) * 20);
    grid.fill(0);

    const cx = 34, xL = 16, xR = 52, yRim = 29, yBot = 58;

    // 1) Short plump clear glass tumbler filled with crisp white cold milk (NO straw!)
    for (let y = yRim; y <= yBot; y++) {
      const inset = y > yBot - 4 ? Math.round((y - (yBot - 4)) * 1.1) : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL);
        let c = 2;
        if (y >= yBot - 5) {
          c = y >= yBot - 2 ? 4 : (u < 0.35 ? 2 : 3);
        } else {
          if (u > 0.68) c = 3;
          if (u > 0.86) c = 4;
          if (u < 0.14) c = 3;
        }
        px(x, y, c);
      }
    }
    for (let y = yRim + 3; y <= yBot - 6; y++) {
      px(xL + 4, y, 2);
      px(xL + 5, y, 2);
    }

    // 2) Fluffy wide rounded dome of whipped caramel-brown dalgona coffee cream!
    ellipse(cx, yRim + 1, 17, 7, (x, y, dx, dy, d) => {
      let c = 6;
      if (dy > 3 || dx > 10 || d > 0.85 && dy > 0) c = 5;
      else if (dx < -4 && dy < 0) c = 7;
      px(x, y, c);
    });
    // Wide cloud-like swirled puffs sitting softly over milk rim
    ellipse(cx - 7 + wob, yRim - 4, 10, 7, (x, y, dx, dy) => {
      px(x, y, dy > 3 || dx > 5 ? 5 : dx < -2 && dy < -1 ? 8 : 7);
    });
    ellipse(cx + 7 + wob, yRim - 4, 10, 7, (x, y, dx, dy) => {
      px(x, y, dy > 3 || dx > 4 ? 5 : dy < -2 ? 7 : 6);
    });
    ellipse(cx + wob, yRim - 9, 13, 8, (x, y, dx, dy, d) => {
      const swirl = Math.sin(d * 8 + dx * 0.15);
      let c = 7;
      if (dy > 4 || dx > 7 || swirl < -0.55) c = 6;
      if (dy > 5 && dx > 3) c = 5;
      if (dx < -2 && dy < -1) c = 8;
      if (Math.abs(x - sheenX) <= 1 && dy >= -5 && dy <= -2) c = 2;
      px(x, y, c);
    });

    // Crisp rim curve peeking underneath front edge
    for (let x = xL + 1; x <= xR - 1; x++) {
      const u = (x - cx) / 18;
      const ry = yRim + 5 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 3);
      px(x, ry, 3);
    }

    flush();
    return canvas;
  };
})();
return dalgona_coffee_16bit;
},
function(){
const vienna_coffee_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 24, 30],      // 1 outline
    [255, 255, 255],   // 2 white mug / cream / steam
    [224, 228, 240],   // 3 mug/cream soft shade
    [176, 184, 206],   // 4 mug deep shade
    [48, 26, 20],      // 5 black coffee deep
    [94, 52, 34],      // 6 coffee rim sheen
    [206, 218, 234],   // 7 steam cool edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tipSway = Math.round(Math.sin(ph) * 1.1);
    grid.fill(0);
    fx.fill(0);

    const cx = 29, xL = 13, xR = 45, yRim = 31, yBot = 58;

    // 1) White ceramic mug right-side handle (NO saucer!)
    for (let y = 35; y <= 51; y++) {
      const ny = (y - 43) / 8;
      const hx = Math.round(xR + 9 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
      for (let x = xR - 1; x <= hx; x++) {
        const inner = Math.hypot((x - (xR + 1)) / 5.2, (y - 43) / 4.8) < 1.0;
        if (inner) continue;
        px(x, y, y > 47 || x > hx - 2 ? 4 : y < 38 ? 2 : 3);
      }
    }

    // 2) Plump white ceramic mug body
    for (let y = yRim; y <= yBot; y++) {
      const inset = y > yBot - 5 ? Math.round((y - (yBot - 5)) * 1.1) : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL);
        let c = 2;
        if (u > 0.62 || y >= yBot - 3) c = 3;
        if (u > 0.84 || y >= yBot - 1) c = 4;
        px(x, y, c);
      }
    }
    // Mug top rim ellipse & rich black coffee surface inside
    ellipse(cx, yRim, 16, 7, (x, y, dx, dy, d) => {
      px(x, y, d > 0.85 && dy > 0 ? 3 : 2);
    });
    ellipse(cx, yRim, 13, 5, (x, y, dx, dy, d) => {
      px(x, y, d > 0.78 ? 6 : 5);
    });

    // 3) Tall swirled pure-white whipped cream rising above the black coffee
    ellipse(cx, yRim - 2, 11, 6, (x, y, dx, dy) => {
      px(x, y, dy > 2 || dx > 5 ? 4 : dy > 0 || dx > 3 ? 3 : 2);
    });
    ellipse(cx, yRim - 8, 9, 6, (x, y, dx, dy) => {
      px(x, y, dy > 2 || dx > 4 ? 3 : 2);
    });
    ellipse(cx + Math.round(tipSway * 0.5), yRim - 13, 6, 5, (x, y, dx, dy) => {
      px(x, y, dy > 2 || dx > 3 ? 3 : 2);
    });
    ellipse(cx + tipSway, yRim - 18, 4, 4, (x, y, dx, dy) => {
      px(x, y, dx > 2 || dy > 1 ? 3 : 2);
    });
    // Tall curled cream tip peak
    px(cx + tipSway - 1, yRim - 22, 2);
    px(cx + tipSway, yRim - 22, 2);
    px(cx + tipSway + 1, yRim - 21, 3);

    // Subtle swirl shadow creases
    for (let dx = -7; dx <= 7; dx++) px(cx + dx, yRim - 4, 3);
    for (let dx = -5; dx <= 5; dx++) px(cx + dx, yRim - 10, 3);

    // Re-ink clean crisp mug rim arc along front edge
    for (let x = xL + 1; x <= xR - 1; x++) {
      const u = (x - cx) / 16;
      const ry = yRim + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 7);
      px(x, ry, 2);
      px(x, ry + 1, 3);
    }

    // 4) Thin warm white steam wisps drifting up from the side of the mug
    for (let i = 0; i < 2; i++) {
      const sx0 = i === 0 ? 15 : 43;
      for (let j = 0; j < 14; j++) {
        const p = ((t / N) + i * 0.5 + j / 20) % 1;
        const y = 26 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.8);
        if (y < 7) continue;
        fpx(x, y, j > 10 ? 7 : 2);
      }
    }

    flush();
    return canvas;
  };
})();
return vienna_coffee_16bit;
},
function(){
const butterfly_pea_tea_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 16, 42],      // 1 deep indigo outline
    [28, 42, 138],     // 2 deep butterfly-pea indigo
    [54, 78, 198],     // 3 vivid cobalt blue
    [108, 72, 206],    // 4 blend royal violet
    [172, 62, 194],    // 5 bright orchid purple
    [224, 68, 152],    // 6 vivid magenta bottom
    [164, 198, 232],   // 7 clear glass base / ice shade
    [228, 246, 255],   // 8 ice highlight
    [255, 255, 255],   // 9 pure white glass streak
    [252, 224, 68],    // 10 lemon flesh vivid yellow
    [214, 178, 34],    // 11 lemon rind shade
    [255, 246, 182],   // 12 lemon pith / highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);
    const shift = Math.sin(ph) * 0.08;
    grid.fill(0);

    const cx = 34, xL = 20, xR = 48, yTop = 12, yBot = 60;

    // 1) Yellow lemon wheel peeking up out of glass rim (back-right)
    ellipse(41, 14 + bob, 8, 8, (x, y, dx, dy, d) => {
      if (d > 0.86) px(x, y, 11);
      else if (d > 0.7) px(x, y, 12);
      else {
        const ang = Math.atan2(dy, dx);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.14;
        px(x, y, spoke || d < 0.2 ? 12 : 10);
      }
    });

    // 2) Tall slender clear glass with iconic indigo -> violet -> magenta gradient!
    for (let y = yTop; y <= yBot; y++) {
      const v = (y - yTop) / (yBot - yTop);
      const inset = y > yBot - 3 ? y - (yBot - 3) : Math.floor(v * 2);
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL);
        let c = 7;
        if (y >= yBot - 5) {
          c = y >= yBot - 2 ? 2 : (u < 0.35 ? 9 : 7);
        } else if (y < yTop + 4) {
          c = u > 0.75 ? 7 : 8;
        } else {
          // Smooth shimmering dithered gradient (deep indigo -> cobalt -> violet -> orchid -> magenta)
          const g = Math.max(0, Math.min(1, (y - (yTop + 4)) / (yBot - yTop - 9) + shift + Math.sin(u * 6 + ph) * 0.03));
          const checker = ((x + y) & 1) === 0;
          if (g < 0.22) c = 2;
          else if (g < 0.34) c = checker ? 2 : 3;
          else if (g < 0.48) c = 3;
          else if (g < 0.58) c = checker ? 3 : 4;
          else if (g < 0.68) c = 4;
          else if (g < 0.78) c = checker ? 4 : 5;
          else if (g < 0.88) c = 5;
          else c = checker ? 5 : 6;
          if (g > 0.91) c = 6;
        }
        px(x, y, c);
      }
    }

    // 3) Clear glistening ice cubes bobbing gently inside upper blue layer
    for (const [ix, iy, sz] of [[25, 21 + bob, 7], [36, 25 - bob, 6]]) {
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          let c = 8;
          if (dx === 0 || dy === 0) c = 9;
          else if (dx === sz - 1 || dy === sz - 1) c = 7;
          else if (dx > 2 && dy > 2) c = 3;
          px(ix + dx, iy + dy, c);
        }
      }
    }

    // Crisp glass rim oval
    ellipse(cx, yTop, 14, 4, (x, y, dx, dy, d) => {
      if (d > 0.62) px(x, y, dy < 0 ? 9 : 8);
    });

    // Vertical pure-white specular glass highlight strip
    for (let y = yTop + 4; y <= yBot - 7; y++) {
      px(xL + 3, y, 9);
      if ((y & 1) === 0) px(xL + 4, y, 8);
    }

    flush();
    return canvas;
  };
})();
return butterfly_pea_tea_16bit;
},
function(){
const sangria_glass_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 16, 28],      // 1 outline
    [224, 240, 252],   // 2 clear glass tint
    [164, 192, 218],   // 3 glass shade / stem
    [255, 255, 255],   // 4 specular white glint
    [98, 14, 34],      // 5 ruby wine deep
    [164, 22, 48],     // 6 ruby wine vivid main
    [224, 58, 76],     // 7 wine highlight / red berry
    [244, 134, 34],    // 8 orange slice vivid
    [255, 206, 98],    // 9 orange pith / highlight
    [248, 232, 186],   // 10 apple wedge pale flesh
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobA = Math.round(Math.sin(ph) * 1.1);
    const bobB = Math.round(Math.sin(ph + 2.1) * 1.1);
    grid.fill(0);

    const cx = 34;

    // 1) Foot & slender glass stem
    ellipse(cx, 57, 11, 3, (x, y, dx, dy) => px(x, y, dy > 1 || dx > 5 ? 3 : dx < -3 ? 4 : 2));
    for (let y = 41; y <= 56; y++) {
      px(cx - 1, y, 4);
      px(cx, y, 2);
      px(cx + 1, y, 3);
    }

    // 2) Rounded plump clear wine glass bowl
    for (let y = 11; y <= 41; y++) {
      const v = (y - 11) / 30;
      const hw = Math.round(11 + 8.5 * Math.sin(v * Math.PI * 0.85));
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        const wave = Math.round(Math.sin(ph + u * 4.5) * 1.0);
        const surfY = 20 + wave;
        let c = 2;
        if (y < surfY) {
          c = u > 0.72 ? 3 : 2;
        } else {
          // Deep ruby red sangria wine
          c = 6;
          if (u > 0.55 || v > 0.82) c = 5;
          else if (u < -0.45 && v < 0.72) c = 7;
        }
        px(cx + dx, y, c);
      }
    }

    // 3) Rippling ruby surface ellipse at top of wine
    const sheenX = cx - 10 + Math.round(((t / N) * 20));
    ellipse(cx, 20, 17, 5, (x, y, dx, dy, d) => {
      const rip = Math.sin(ph + dx * 0.25);
      px(x, y, rip > 0.55 ? 7 : d > 0.75 ? 7 : 6);
    });

    // 4) Floating colorful sangria fruit slices gently bobbing!
    // Orange wheel slice (left)
    ellipse(cx - 7, 23 + bobA, 6, 5, (x, y, dx, dy, d) => {
      px(x, y, d > 0.78 ? 8 : d > 0.62 ? 9 : 8);
    });
    px(cx - 8, 22 + bobA, 9);

    // Crisp pale-cream apple wedge with vivid red peel rim (right)
    ellipse(cx + 7, 24 + bobB, 5, 4, (x, y, dx, dy, d) => {
      px(x, y, d > 0.8 && dy < 1 ? 7 : 10);
    });
    px(cx + 6, 23 + bobB, 4);

    // Glossy floating tiny red berries near surface & inside ruby wine
    for (const [bx, by, bo] of [[cx + 1, 22, bobA], [cx - 3, 29, bobB], [cx + 5, 32, bobA]]) {
      ellipse(bx, by + bo, 2, 2, (x, y, dx, dy) => px(x, y, dx < 0 && dy < 0 ? 4 : dy > 0 ? 5 : 7));
    }

    // Travelling specular shine along ruby wine surface
    if (sheenX > cx - 13 && sheenX < cx + 13) {
      px(sheenX, 19, 4);
    }

    // Crisp glass rim oval
    ellipse(cx, 11, 11, 3, (x, y, dx, dy, d) => {
      if (d > 0.55) px(x, y, dy < 0 ? 4 : 2);
    });

    // Glossy curved left reflection streak on wine glass bowl
    for (let y = 17; y <= 36; y++) {
      const v = (y - 11) / 30;
      const hw = Math.round(11 + 8.5 * Math.sin(v * Math.PI * 0.85));
      px(cx - hw + 3, y, 4);
      if (y > 22 && y < 32) px(cx - hw + 4, y, 2);
    }

    flush();
    return canvas;
  };
})();
return sangria_glass_16bit;
},
function(){
const kombucha_bottle_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 22],      // 1 outline
    [48, 48, 58],      // 2 black screw cap dark
    [82, 86, 98],      // 3 black cap highlight
    [214, 232, 246],   // 4 clear glass top neck
    [164, 192, 214],   // 5 clear glass shade
    [168, 86, 24],     // 6 amber kombucha deep
    [224, 134, 34],    // 7 amber kombucha vivid honey
    [252, 194, 72],    // 8 amber glowing light
    [255, 255, 255],   // 9 pure white glass glint / fizz bubble
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamY = 24 + Math.round(((t / N) * 32));
    grid.fill(0);

    const cx = 34;

    // 1) Matte black ribbed cap
    for (let y = 8; y <= 14; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        let c = 2;
        if (x < cx - 1 || y === 8) c = 3;
        if ((x & 1) === 0 && y >= 10 && y <= 13) c = 1;
        px(x, y, c);
      }
    }

    // 2) Clear round-shouldered glass bottle filled with glowing amber kombucha (NO text!)
    for (let y = 15; y <= 59; y++) {
      let hw = 4;
      if (y < 20) hw = 4;
      else if (y < 30) {
        const k = (y - 20) / 10;
        hw = Math.round(4 + 9 * Math.sin(k * Math.PI * 0.5));
      } else if (y <= 56) hw = 13;
      else hw = 13 - (y - 56);

      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        let c = 4;
        if (y < 24) {
          c = u > 0.45 ? 5 : u < -0.45 ? 9 : 4;
        } else if (y >= 56) {
          c = y >= 58 ? 6 : 5;
        } else {
          // Glowing amber fizzy liquid
          c = 7;
          if (u > 0.52 || y >= 54) c = 6;
          else if (u < -0.35 && y < 50) c = 8;
          if (Math.abs(u) < 0.25 && y > 30 && y < 50) c = 8;
        }
        px(cx + dx, y, c);
      }
    }

    // 3) Subtle crisp white fizz bubbles rising continuously inside amber bottle
    const bubs = [
      [cx - 6, 0, 1], [cx - 1, 12, 0], [cx + 5, 24, 1], [cx + 8, 6, 0],
      [cx - 4, 30, 0], [cx + 2, 18, 1], [cx - 8, 42, 0], [cx + 6, 36, 0],
    ];
    for (const [bx, off, big] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(54 - prog * 28);
      const sx = bx + Math.round(Math.sin(prog * 6 + off) * 0.7);
      if (by > 25 && by < 55) {
        px(sx, by, 9);
        if (big && by > 27) {
          px(sx + 1, by, 8);
          px(sx, by - 1, 9);
        }
      }
    }

    // 4) Curved vertical glass specular highlight streak + travelling glint sparkle!
    for (let y = 26; y <= 53; y++) {
      const hw = y < 30 ? Math.round(4 + 9 * Math.sin(((y - 20) / 10) * Math.PI * 0.5)) : 13;
      const gx = cx - hw + 3;
      px(gx, y, Math.abs(y - gleamY) <= 2 ? 9 : (y & 1) === 0 ? 9 : 4);
      if (Math.abs(y - gleamY) <= 1) px(gx + 1, y, 9);
    }

    // Crisp shoulder glint dot
    px(cx - 6, 24, 9); px(cx - 5, 23, 9);

    flush();
    return canvas;
  };
})();
return kombucha_bottle_16bit;
},
function(){
const aperol_spritz_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [38, 18, 24],      // 1 outline
    [224, 240, 252],   // 2 clear glass rim
    [164, 192, 218],   // 3 glass shade / stem
    [255, 255, 255],   // 4 pure white fizz / glint
    [214, 68, 24],     // 5 sunset orange deep
    [248, 114, 34],    // 6 aperol vivid orange
    [255, 174, 58],    // 7 sunny golden orange top
    [255, 224, 134],   // 8 orange pith / ice glint
    [224, 248, 255],   // 9 ice cube pale cyan
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);
    grid.fill(0);

    const cx = 34;

    // 1) Long slender wine glass stem & circular foot
    ellipse(cx, 58, 10, 3, (x, y, dx, dy) => px(x, y, dy > 1 || dx > 4 ? 3 : dx < -3 ? 4 : 2));
    for (let y = 41; y <= 57; y++) {
      px(cx - 1, y, 4);
      px(cx, y, 2);
      px(cx + 1, y, 3);
    }

    // 2) Orange slice peeking out upper-right behind rim
    ellipse(43, 14 + bob, 7, 7, (x, y, dx, dy, d) => {
      px(x, y, d > 0.85 ? 5 : d > 0.68 ? 8 : 6);
    });

    // 3) Large rounded clear wine bowl filled with radiant sunset orange spritz
    for (let y = 10; y <= 41; y++) {
      const v = (y - 10) / 31;
      const hw = Math.round(12 + 7.5 * Math.sin(v * Math.PI * 0.88));
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        const surfY = 18 + Math.round(Math.sin(ph + u * 4.5) * 0.9);
        let c = 2;
        if (y < surfY) {
          c = u > 0.72 ? 3 : 2;
        } else {
          // Sunset orange gradient bottom deep -> vivid orange -> golden top
          const g = (y - surfY) / (41 - surfY);
          c = g > 0.68 ? 5 : g > 0.25 ? 6 : 7;
          if (u > 0.62) c = 5;
          else if (u < -0.52 && g < 0.75) c = 7;
        }
        px(cx + dx, y, c);
      }
    }

    // 4) Clear ice cubes & bright orange wheel half-submerged
    for (const [ix, iy, sz] of [[24, 19 + bob, 6], [35, 22 - bob, 6]]) {
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          px(ix + dx, iy + dy, dx === 0 || dy === 0 ? 4 : dx === sz - 1 || dy === sz - 1 ? 3 : 9);
        }
      }
    }
    ellipse(40, 21 + bob, 5, 4, (x, y, dx, dy, d) => {
      px(x, y, d > 0.72 ? 5 : dy < 0 ? 8 : 6);
    });

    // 5) Fine sparkling prosecco fizz bubbles rising continuously
    const bubs = [[26, 0], [31, 8], [36, 16], [40, 4], [29, 20], [34, 12]];
    for (const [bx, off] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(39 - prog * 19);
      if (by > 18 && by < 40) px(bx, by, 4);
    }

    // Crisp rim oval & glossy left curve highlight
    ellipse(cx, 10, 12, 3, (x, y, dx, dy, d) => {
      if (d > 0.55) px(x, y, dy < 0 ? 4 : 2);
    });
    for (let y = 16; y <= 36; y++) {
      const v = (y - 10) / 31;
      const hw = Math.round(12 + 7.5 * Math.sin(v * Math.PI * 0.88));
      px(cx - hw + 3, y, 4);
    }

    flush();
    return canvas;
  };
})();
return aperol_spritz_16bit;
},
function(){
const margarita_glass_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 32, 30],      // 1 outline
    [224, 240, 250],   // 2 clear glass rim / tint
    [164, 192, 214],   // 3 glass shade / stem
    [255, 255, 255],   // 4 sparkling white salt / glint
    [122, 198, 72],    // 5 pale lime shade
    [176, 236, 118],   // 6 pale lime cocktail main
    [222, 252, 178],   // 7 frosty lime surface highlight
    [38, 124, 42],     // 8 lime wedge dark rind
    [88, 184, 58],     // 9 lime wedge bright flesh
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sparkIdx = Math.floor(t / 12) % 4;
    grid.fill(0);

    const cx = 32;

    // 1) Foot & slender stem
    ellipse(cx, 57, 12, 3, (x, y, dx, dy) => px(x, y, dy > 1 || dx > 6 ? 3 : dx < -4 ? 4 : 2));
    for (let y = 39; y <= 56; y++) {
      px(cx - 1, y, 4);
      px(cx, y, 2);
      px(cx + 1, y, 3);
    }

    // 2) Classic double-well flared Margarita glass bowl
    for (let y = 16; y <= 39; y++) {
      let hw;
      if (y <= 26) {
        const k = (y - 16) / 10;
        hw = Math.round(21 - 8 * k);
      } else if (y <= 34) {
        const k = (y - 26) / 8;
        hw = Math.round(13 - 7 * Math.sin(k * Math.PI * 0.5));
      } else {
        hw = Math.max(2, 6 - (y - 34));
      }
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        let c = 6;
        if (y > 35) c = 3;
        else if (u > 0.55 || y > 32) c = 5;
        else if (u < -0.5) c = 7;
        px(cx + dx, y, c);
      }
    }

    // 3) Pale frosty lime-green rippling cocktail surface
    ellipse(cx, 17, 21, 5, (x, y, dx, dy, d) => {
      const ripple = Math.sin(ph + dx * 0.25 + dy * 0.4);
      px(x, y, ripple > 0.45 ? 7 : d > 0.8 ? 5 : 6);
    });

    // 4) Frosted sparkling white salt rim encrusting wide top edge!
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const sx = Math.round(cx + Math.cos(ang) * 21);
      const sy = Math.round(16 + Math.sin(ang) * 5);
      const lump = (a % 3 === 0) ? 1 : 0;
      px(sx, sy, 4);
      if (lump) px(sx, sy - 1, 4);
      if (Math.sin(ang) > 0 && (a & 1) === 0) px(sx, sy + 1, 2);
    }

    // 5) Crisp green lime wedge clipped to right glass rim
    ellipse(cx + 21, 16, 7, 7, (x, y, dx, dy, d) => {
      // Half-moon diagonal notch cut over rim
      if (dx < -2 && dy > 2) return;
      if (d > 0.8) px(x, y, 8);
      else if (d > 0.65) px(x, y, 7);
      else px(x, y, dy < 0 ? 9 : 6);
    });
    px(cx + 21, 14, 4);

    // Subtle crisp vertical specular highlight on bowl curve
    for (let y = 21; y <= 31; y++) {
      px(cx - 12 + Math.floor((y - 21) * 0.6), y, 4);
    }

    // Sparkling twinkle dots popping along the white salt rim
    const spts = [[cx - 18, 13], [cx - 6, 11], [cx + 8, 11], [cx + 2, 20]];
    const [tx, ty] = spts[sparkIdx];
    px(tx, ty, 4); px(tx, ty - 1, 4); px(tx, ty + 1, 4);
    px(tx - 1, ty, 4); px(tx + 1, ty, 4);

    flush();
    return canvas;
  };
})();
return margarita_glass_16bit;
},
function(){
const mulled_wine_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 16, 22],      // 1 outline
    [224, 240, 250],   // 2 clear heat glass rim
    [164, 192, 214],   // 3 glass shade
    [255, 255, 255],   // 4 pure white steam / glint
    [98, 16, 30],      // 5 mulled red wine deep
    [164, 28, 42],     // 6 mulled wine rich crimson
    [222, 62, 66],     // 7 wine highlight
    [122, 62, 28],     // 8 cinnamon / star anise deep
    [176, 98, 48],     // 9 cinnamon stick brown
    [244, 134, 34],    // 10 orange slice vivid
    [255, 206, 98],    // 11 orange pith highlight
    [216, 232, 244],   // 12 steam cool edge
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);
    fx.fill(0);

    const cx = 29, xL = 13, xR = 45, yRim = 24, yBot = 58;

    // 1) Cinnamon stick leaning out upper-left of glass mug
    for (let k = 0; k < 20; k++) {
      const sx = 24 - Math.round(k * 0.48);
      const sy = 32 - k;
      for (let w = -2; w <= 2; w++) {
        px(sx + w, sy, w >= 1 ? 8 : 9);
      }
    }

    // 2) Clear glass mug right-side handle
    for (let y = 29; y <= 49; y++) {
      const ny = (y - 39) / 10;
      const hx = Math.round(xR + 9.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
      for (let x = xR - 1; x <= hx; x++) {
        const inner = Math.hypot((x - (xR + 1)) / 5.4, (y - 39) / 6.2) < 1.0;
        if (inner) continue;
        px(x, y, y > 45 || x > hx - 2 ? 3 : y < 33 ? 4 : 2);
      }
    }

    // 3) Clear cylindrical heat-resistant glass mug body with deep red mulled wine
    for (let y = yRim; y <= yBot; y++) {
      const inset = y > yBot - 4 ? y - (yBot - 4) : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL);
        let c = 2;
        if (y >= yBot - 5) {
          c = y >= yBot - 2 ? 3 : (u < 0.35 ? 4 : 2);
        } else if (y < yRim + 5) {
          c = u > 0.72 ? 3 : 2;
        } else {
          // Deep ruby red wine
          c = 6;
          if (u > 0.62 || y >= yBot - 8) c = 5;
          else if (u < 0.32 && y < yBot - 12) c = 7;
        }
        px(x, y, c);
      }
    }

    // Rippling hot wine surface ellipse
    ellipse(cx, yRim + 5, 14, 4, (x, y, dx, dy, d) => {
      const rip = Math.sin(ph + dx * 0.3);
      px(x, y, rip > 0.45 ? 7 : d > 0.78 ? 5 : 6);
    });

    // Floating bright orange slice
    ellipse(cx + 6, yRim + 9, 6, 5, (x, y, dx, dy, d) => {
      px(x, y, d > 0.76 ? 10 : d > 0.6 ? 11 : 10);
    });

    // Cute 6-point star anise spice floating on front surface
    const ax = cx - 4, ay = yRim + 8;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + 0.25;
      for (let r = 0; r <= 4; r++) {
        px(Math.round(ax + Math.cos(ang) * r), Math.round(ay + Math.sin(ang) * r * 0.75), r < 2 ? 9 : 8);
      }
    }
    px(ax, ay, 11);

    // Glass rim highlight & left vertical glossy reflection streak
    ellipse(cx, yRim, 16, 4, (x, y, dx, dy, d) => {
      if (d > 0.65) px(x, y, dy < 0 ? 4 : 2);
    });
    for (let y = yRim + 5; y <= yBot - 7; y++) {
      px(xL + 3, y, 4);
      if ((y & 1) === 0) px(xL + 4, y, 2);
    }

    // Cozy white steam wisps rising gracefully from hot mulled wine
    for (let i = 0; i < 2; i++) {
      const sx0 = 25 + i * 11;
      for (let j = 0; j < 14; j++) {
        const p = ((t / N) + i * 0.5 + j / 20) % 1;
        const y = 21 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 2.0);
        if (y < 7) continue;
        fpx(x, y, j > 10 ? 12 : 4);
      }
    }

    flush();
    return canvas;
  };
})();
return mulled_wine_16bit;
},
function(){
const irish_coffee_16bit = (() => {
  const S = 68, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 28],      // 1 outline
    [224, 240, 250],   // 2 clear glass rim / tint
    [164, 192, 214],   // 3 glass shade / stem
    [255, 255, 255],   // 4 thick cream layer / steam / glint
    [226, 228, 238],   // 5 cream soft bottom shade
    [24, 16, 16],      // 6 pitch-black coffee deep
    [54, 34, 28],      // 7 coffee glossy mid brown
    [98, 62, 42],      // 8 coffee warm edge reflection
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);

  function px(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function fpx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    fx[y * S + x] = c;
  }

  function ellipse(cx, cy, rx, ry, fn) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d <= 1.0) fn(cx + dx, cy + dy, dx, dy, d);
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = fx[i] || out[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamY = 26 + Math.round(((t / N) * 20));
    grid.fill(0);
    fx.fill(0);

    const cx = 31;

    // 1) Foot & short thick clear glass pedestal stem
    ellipse(cx, 58, 12, 3, (x, y, dx, dy) => px(x, y, dy > 1 || dx > 5 ? 3 : dx < -4 ? 4 : 2));
    for (let y = 49; y <= 57; y++) {
      const w = y < 52 ? 4 : 3;
      for (let dx = -w; dx <= w; dx++) {
        px(cx + dx, y, dx > 1 ? 3 : dx < -1 ? 4 : 2);
      }
    }

    // 2) Curved clear glass handle on right side
    for (let y = 26; y <= 43; y++) {
      const ny = (y - 34.5) / 8.5;
      const hx = Math.round(45 + 8.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny)));
      for (let x = 43; x <= hx; x++) {
        const inner = Math.hypot((x - 45) / 4.8, (y - 34.5) / 5.4) < 1.0;
        if (inner) continue;
        px(x, y, y > 40 || x > hx - 2 ? 3 : y < 29 ? 4 : 2);
      }
    }

    // 3) Slightly flared tall clear Irish coffee glass cup
    for (let y = 18; y <= 49; y++) {
      const v = (y - 18) / 31;
      const hw = Math.round(14 - 4.2 * v * v);
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        let c = 6;
        if (y <= 25) {
          // Crisp thick pure-white heavy cream layer neatly floating on top!
          c = u > 0.6 || y === 25 ? 5 : 4;
        } else if (y >= 46) {
          // Thick glass bottom base
          c = y >= 48 ? 3 : (u < 0 ? 4 : 2);
        } else {
          // Pitch-black hot coffee body
          c = u < -0.58 ? 8 : u < -0.35 ? 7 : 6;
        }
        px(cx + dx, y, c);
      }
    }

    // Soft puffed top cream oval rim
    ellipse(cx, 18, 14, 4, (x, y, dx, dy, d) => {
      px(x, y, d > 0.85 && dy > 0 ? 5 : 4);
    });

    // Travelling crisp white glass specular streak along left curve
    for (let y = 21; y <= 45; y++) {
      const v = (y - 18) / 31;
      const hw = Math.round(14 - 4.2 * v * v);
      const gx = cx - hw + 3;
      px(gx, y, Math.abs(y - gleamY) <= 3 ? 4 : (y & 1) === 0 ? 4 : 2);
      if (Math.abs(y - gleamY) <= 2) px(gx + 1, y, 4);
    }

    // Delicate thin warm white steam curls drifting upward from white cream
    for (let i = 0; i < 2; i++) {
      const sx0 = 26 + i * 10;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.5 + j / 16) % 1;
        const y = 15 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.55) * 1.8);
        if (y < 6) continue;
        fpx(x, y, j > 7 ? 3 : 4);
      }
    }

    flush();
    return canvas;
  };
})();
return irish_coffee_16bit;
}
]);
