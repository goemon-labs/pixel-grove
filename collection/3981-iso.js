window.pixelBatch("3981-iso",[
function(){
const espresso_tonic_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y);
    }
  }
  function orangeWheel(ox, oy, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        if (d > 0.86) dot(11, ox + dx, oy + dy);
        else if (d > 0.72) dot(10, ox + dx, oy + dy);
        else {
          const spoke = Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.14;
          dot(spoke || d < 0.2 ? 10 : 9, ox + dx, oy + dy);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0);

    const cx = 39, topY = 18, botY = 63, rx = 17.5, asp = 0.42;
    const ry = rx * asp;

    // 1. Orange wheel peeking behind top-right rim
    orangeWheel(cx + 12, topY + 2, 10);

    // 2. Thick clear glass base foot
    for (let y = botY + 3; y >= botY - 2; y--) {
      oval(y >= botY + 1 ? 4 : y >= botY - 1 ? 3 : 2, cx, y, rx - 0.5, (rx - 0.5) * asp);
    }

    // 3. Back interior glass rim wall
    for (let y = topY; y <= topY + 9; y++) {
      oval(y < topY + 3 ? 12 : 2, cx, y, rx, ry);
    }
    for (let y = topY + 1; y <= topY + 9; y++) {
      for (let x = Math.ceil(cx - rx + 1.5); x <= Math.floor(cx + rx - 1.5); x++) {
        const u = (x - cx) / (rx - 1.5);
        if (Math.abs(u) > 0.75) dot(3, x, y);
        else if (u < -0.2) dot(12, x, y);
      }
    }

    // 4. Layered body: sparkling clear tonic lower half + rich dark espresso upper half
    const surfBaseY = 23;
    const splitBaseY = 42;
    for (let y = surfBaseY - 2; y <= botY + 3; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const wave = Math.sin(ph + u * 4.5) * 1.4;
        const surfY = surfBaseY + wave * 0.4;
        const splitY = splitBaseY + wave;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * ry - 1.0;
        if (y < surfY || y > botCurve + 1.8) continue;
        if (Math.abs(u) > 0.89) {
          dot(u < -0.85 ? 5 : u > 0.86 ? 4 : 3, x, y);
        } else if (y > botCurve - 1.5) {
          dot(y > botCurve ? 4 : 3, x, y);
        } else if (y < splitY) {
          // Dark espresso upper layer
          dot(y < surfY + 3.5 ? 8 : u > 0.48 ? 6 : 7, x, y);
        } else if (y <= splitY + 2.5) {
          dot(8, x, y); // amber crema transition band
        } else {
          // Sparkling clear tonic water lower layer
          dot(u > 0.58 ? 4 : u < -0.45 ? 12 : u < 0.1 ? 2 : 3, x, y);
        }
      }
    }

    // 5. Crisp espresso top meniscus surface
    const rSurf = rx - 1.8, rySurf = rSurf * asp;
    for (let y = Math.floor(surfBaseY - rySurf - 2); y <= Math.ceil(surfBaseY + rySurf + 2); y++) {
      for (let x = Math.ceil(cx - rSurf); x <= Math.floor(cx + rSurf); x++) {
        const u = (x - cx) / rSurf;
        const ly = surfBaseY + Math.sin(ph + u * 4.5) * 0.5;
        const v = (y - ly) / rySurf;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.80 ? 8 : u < -0.2 ? 7 : 6, x, y);
      }
    }

    // 6. Floating translucent 3D ice cubes peeking out of espresso layer
    for (const [ix, iy, sz] of [[cx - 9, surfBaseY - 2, 7], [cx + 1, surfBaseY - 1, 6]]) {
      const by = Math.round(iy + Math.sin(ph + ix) * 0.9);
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          let c = 12;
          if (dx === 0 || dy === 0) c = 5;
          else if (dx === sz - 1 || dy === sz - 1) c = 3;
          else if (dx > 2 && dy > 2) c = 2;
          dot(c, ix + dx, by + dy);
        }
      }
    }

    // Orange half-slice dipping inside right rim
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = (dx * dx) / 36 + (dy * dy) / 25;
        if (d <= 1.0) dot(d > 0.72 ? 11 : dy < 0 ? 10 : 9, cx + 8 + dx, surfBaseY + 1 + dy);
      }
    }

    // 7. Rising crisp white carbonation bubbles inside clear tonic lower layer
    const bubs = [[-11, 0], [-6, 12], [-1, 24], [5, 8], [10, 34], [-8, 40], [3, 18], [-3, 4]];
    for (const [dx, off] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(botY - 1 - prog * 21);
      const sx = cx + dx + Math.sin(prog * 6 + off) * 0.8;
      if (by > splitBaseY + 1 && by < botY + 1) {
        dot(5, sx, by);
        if (off % 24 === 0 && by > splitBaseY + 4) dot(2, sx + 1, by);
      }
    }

    // 8. Clear glass bottom highlight curve & front rim lip + vertical reflection streak
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const u = (x - cx) / rx;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * ry + 1.0;
      dot(u < 0.1 ? 12 : 2, x, arcY);
      dot(u < 0 ? 5 : 3, x, arcY + 1);
    }
    for (let a = 0; a <= Math.PI * 2; a += 0.028) {
      const x = cx + Math.cos(a) * (rx + 0.6);
      const y = topY + Math.sin(a) * ((rx + 0.6) * asp);
      const front = Math.sin(a) >= 0;
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 2) : 12, x, y);
      if (front) dot(3, x, y + 1);
    }
    for (let y = surfBaseY + 5; y <= botY - 2; y++) {
      dot(5, cx - rx + 3, y);
      if ((y & 1) === 0) dot(12, cx - rx + 4, y);
    }

    // 1px dark outline
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return espresso_tonic_iso;
},
function(){
const dalgona_coffee_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(x, y, dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.round(Math.sin(ph) * 1.4);
    const sheenX = 28 + Math.round((t / N) * 24);
    ink.fill(0);

    const cx = 40, topY = 35, botY = 58, topRx = 23.0, botRx = 20.0, asp = 0.42;

    // 1. Thick clear glass base foot & rounded white milk tumbler body
    for (let y = Math.ceil(botY + botRx * asp + 4); y >= topY; y--) {
      const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
      const rx = topRx + (botRx - topRx) * q * q;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * asp);
        if (y > botCurve + 3.0) continue;
        let c = 2;
        if (y > botCurve - 1.2) {
          c = y > botCurve + 0.8 ? 4 : (u < 0.25 ? 2 : 3);
        } else if (u > 0.66) c = 4;
        else if (u > 0.28) c = 3;
        else if (u < -0.78) c = 3;
        dot(c, x, y);
      }
    }

    // Crisp vertical specular reflection on milk glass
    for (let y = topY + 6; y <= botY - 2; y++) {
      dot(2, cx - topRx + 5, y);
      dot(2, cx - topRx + 6, y);
    }

    // Isometric rim lip arc curving beneath cream overhang
    for (let x = Math.ceil(cx - topRx); x <= Math.floor(cx + topRx); x++) {
      const u = (x - cx) / topRx;
      const ry = topY + Math.sqrt(Math.max(0, 1 - u * u)) * (topRx * asp);
      dot(u > 0.4 ? 4 : 3, x, ry + 1);
    }

    // 2. Fluffy cloud-like whipped dalgona coffee cream dome gently wobbling!
    oval(6, cx, topY + 1, 20.5, 9.0, (x, y, dx, dy, d) => {
      if (dy > 4 || dx > 12 || (d > 0.85 && dy > 0)) return 5;
      if (dx < -4 && dy < 0) return 7;
      return 6;
    });
    oval(7, cx - 8 + wob, topY - 5, 11.5, 8.2, (x, y, dx, dy) => {
      return dy > 3.5 || dx > 6 ? 5 : dx < -2 && dy < -1 ? 8 : 7;
    });
    oval(6, cx + 8 + wob, topY - 5, 11.5, 8.2, (x, y, dx, dy) => {
      return dy > 3.5 || dx > 4.5 ? 5 : dy < -2 ? 7 : 6;
    });
    oval(7, cx + wob, topY - 11, 15.0, 9.5, (x, y, dx, dy, d) => {
      const swirl = Math.sin(d * 8 + dx * 0.16);
      let c = 7;
      if (dy > 4.5 || dx > 7.5 || swirl < -0.55) c = 6;
      if (dy > 5.8 && dx > 3.5) c = 5;
      if (dx < -2 && dy < -1) c = 8;
      if (Math.abs(x - sheenX) <= 1.2 && dy >= -5.5 && dy <= -2) c = 2;
      return c;
    });

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dalgona_coffee_iso;
},
function(){
const vienna_coffee_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function fpx(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) fx[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tipSway = Math.round(Math.sin(ph) * 1.4);
    ink.fill(0);
    fx.fill(0);

    const cx = 33, topY = 41, botY = 60, rx = 21.5, asp = 0.42;

    // 1. Sturdy white ceramic mug right-side handle (NO saucer!)
    const hX = cx + rx - 1;
    for (let y = topY + 2; y <= botY - 1; y++) {
      const ny = (y - (topY + botY) * 0.5) / 10.0;
      const outX = hX + 13.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny));
      for (let x = hX; x <= outX; x++) {
        const inner = Math.hypot((x - (hX + 1.5)) / 7.2, (y - (topY + botY) * 0.5) / 5.8) < 1.0;
        if (inner) continue;
        dot(y > botY - 6 || x > outX - 2 ? 4 : y < topY + 7 ? 2 : 3, x, y);
      }
    }

    // 2. Plump rounded white ceramic mug body
    for (let y = Math.ceil(botY + rx * asp + 3); y >= topY; y--) {
      const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
      const curRx = rx - (q > 0.78 ? (q - 0.78) * 12 : 0);
      for (let x = Math.ceil(cx - curRx); x <= Math.floor(cx + curRx); x++) {
        const u = (x - cx) / curRx;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (curRx * asp);
        if (y > botCurve + 1.2) continue;
        let c = 2;
        if (u > 0.62 || y > botCurve - 1.2) c = 4;
        else if (u > 0.25 || y > botCurve - 3.0) c = 3;
        dot(c, x, y);
      }
    }

    // Mug top rim ellipse & rich black coffee pool
    oval(2, cx, topY, rx, rx * asp, (dx, dy, d) => d > 0.85 && dy > 0 ? 3 : 2);
    oval(5, cx, topY, rx - 3.2, (rx - 3.2) * asp, (dx, dy, d) => d > 0.78 ? 6 : 5);

    // 3. Tall swirled pure-white whipped cream spiral rising out of black coffee
    oval(2, cx, topY - 3, 14.0, 7.2, (dx, dy) => dy > 2.4 || dx > 6.5 ? 4 : dy > 0.4 || dx > 3.8 ? 3 : 2);
    oval(2, cx, topY - 10, 11.4, 6.8, (dx, dy) => dy > 2.2 || dx > 5.0 ? 3 : 2);
    oval(2, cx + Math.round(tipSway * 0.5), topY - 17, 7.8, 5.6, (dx, dy) => dy > 2.0 || dx > 3.4 ? 3 : 2);
    oval(2, cx + tipSway, topY - 22, 4.8, 4.4, (dx, dy) => dx > 2.0 || dy > 1.2 ? 3 : 2);
    dot(2, cx + tipSway - 1, topY - 27);
    dot(2, cx + tipSway, topY - 27);
    dot(3, cx + tipSway + 1, topY - 26);
    for (let dx = -9; dx <= 9; dx++) dot(3, cx + dx, topY - 5);
    for (let dx = -7; dx <= 7; dx++) dot(3, cx + dx, topY - 12);

    // Re-ink crisp front mug rim edge
    for (let x = Math.ceil(cx - rx + 1); x <= Math.floor(cx + rx - 1); x++) {
      const u = (x - cx) / rx;
      const ry = topY + Math.sqrt(Math.max(0, 1 - u * u)) * (rx * asp);
      dot(2, x, ry);
      dot(3, x, ry + 1);
    }

    // 4. Thin warm white steam wisps rising beside mug
    for (let i = 0; i < 2; i++) {
      const sx0 = i === 0 ? 17 : 51;
      for (let j = 0; j < 15; j++) {
        const p = ((t / N) + i * 0.5 + j / 20) % 1;
        const y = 30 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.9);
        if (y < 7) continue;
        fpx(j > 11 ? 7 : 2, x, y);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = fx[i] || ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vienna_coffee_iso;
},
function(){
const butterfly_pea_tea_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);
    const shift = Math.sin(ph) * 0.08;
    ink.fill(0);

    const cx = 39, topY = 17, botY = 63, topRx = 16.5, botRx = 14.5, asp = 0.42;
    function rxAt(y) {
      const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
      return topRx + (botRx - topRx) * q;
    }

    // 1. Yellow lemon wheel peeking up behind upper-right rim
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy) / 9;
        if (d > 1.0) continue;
        if (d > 0.86) dot(11, cx + 10 + dx, topY + 1 + bob + dy);
        else if (d > 0.70) dot(12, cx + 10 + dx, topY + 1 + bob + dy);
        else {
          const spoke = Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.14;
          dot(spoke || d < 0.2 ? 12 : 10, cx + 10 + dx, topY + 1 + bob + dy);
        }
      }
    }

    // 2. Tall slender clear glass with iconic indigo -> violet -> magenta shimmering gradient!
    const surfY = topY + 5;
    for (let y = topY; y <= botY + 5; y++) {
      const rx = rxAt(y);
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * asp);
        if (y > botCurve + 2.4) continue;
        let c = 8;
        if (y > botCurve - 1.5) {
          c = y > botCurve + 0.6 ? 2 : (u < -0.1 ? 9 : 7);
        } else if (y < surfY) {
          c = u > 0.72 ? 7 : 8;
        } else if (Math.abs(u) > 0.88) {
          c = u < -0.84 ? 9 : 7;
        } else {
          const g = Math.max(0, Math.min(1, (y - surfY) / (botCurve - surfY) + shift + Math.sin(u * 6 + ph) * 0.03));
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
        dot(c, x, y);
      }
    }

    // 3. Top isometric deep indigo liquid meniscus
    const sRx = rxAt(surfY) - 1.6;
    for (let y = Math.floor(surfY - sRx * asp - 1); y <= Math.ceil(surfY + sRx * asp + 1); y++) {
      for (let x = Math.ceil(cx - sRx); x <= Math.floor(cx + sRx); x++) {
        const u = (x - cx) / sRx, v = (y - surfY) / (sRx * asp);
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.82 ? 3 : 2, x, y);
      }
    }

    // 4. Translucent ice cubes bobbing inside upper indigo layer
    for (const [ox, oy, sz] of [[-9, 3 + bob, 7], [2, 6 - bob, 6]]) {
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          dot(dx === 0 || dy === 0 ? 9 : dx === sz - 1 || dy === sz - 1 ? 7 : dx > 2 && dy > 2 ? 3 : 8, cx + ox + dx, surfY + oy + dy);
        }
      }
    }

    // Crisp rim oval & vertical specular streak
    for (let a = 0; a <= Math.PI * 2; a += 0.03) {
      const x = cx + Math.cos(a) * (topRx + 0.5);
      const y = topY + Math.sin(a) * ((topRx + 0.5) * asp);
      dot(Math.sin(a) >= 0 ? (Math.cos(a) < 0.2 ? 9 : 8) : 9, x, y);
    }
    for (let y = surfY + 4; y <= botY - 2; y++) {
      const rx = rxAt(y);
      dot(9, cx - rx + 3, y);
      if ((y & 1) === 0) dot(8, cx - rx + 4, y);
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return butterfly_pea_tea_iso;
},
function(){
const sangria_glass_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobA = Math.round(Math.sin(ph) * 1.1);
    const bobB = Math.round(Math.sin(ph + 2.1) * 1.1);
    ink.fill(0);

    const cx = 40, asp = 0.42;

    // 1. Circular isometric foot & slender stem
    oval(2, cx, 64, 14.0, 14.0 * asp, (dx, dy) => dy > 1.5 || dx > 6 ? 3 : dx < -4 ? 4 : 2);
    for (let y = 46; y <= 63; y++) {
      dot(4, cx - 1, y); dot(2, cx, y); dot(3, cx + 1, y);
    }

    // 2. Plump rounded clear wine glass bowl
    const topY = 14, botY = 47, surfY = 25;
    function hwAt(y) {
      const v = (y - topY) / (botY - topY);
      return 12.5 + 10.0 * Math.sin(v * Math.PI * 0.86);
    }
    for (let y = topY; y <= botY; y++) {
      const hw = hwAt(y);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const wave = Math.sin(ph + u * 4.5) * 1.0;
        let c = 2;
        if (y < surfY + wave) {
          c = u > 0.72 ? 3 : 2;
        } else {
          c = 6;
          if (u > 0.55 || y > botY - 5) c = 5;
          else if (u < -0.45 && y < botY - 9) c = 7;
        }
        dot(c, x, y);
      }
    }

    // 3. Rippling ruby sangria isometric top meniscus
    const sR = hwAt(surfY) - 1.2;
    oval(6, cx, surfY, sR, sR * asp, (dx, dy, d) => {
      const rip = Math.sin(ph + dx * 0.25);
      return rip > 0.55 ? 7 : d > 0.78 ? 7 : 6;
    });

    // 4. Floating colorful fruit slices bobbing gently inside ruby wine
    oval(8, cx - 8, surfY + 2 + bobA, 6.2, 5.0, (dx, dy, d) => d > 0.78 ? 8 : d > 0.62 ? 9 : 8);
    dot(9, cx - 9, surfY + 1 + bobA);
    oval(10, cx + 8, surfY + 3 + bobB, 5.6, 4.4, (dx, dy, d) => d > 0.8 && dy < 1 ? 7 : 10);
    dot(4, cx + 7, surfY + 2 + bobB);

    // Floating red berries
    for (const [bx, by, bo] of [[cx + 1, surfY + 2, bobA], [cx - 4, surfY + 10, bobB], [cx + 5, surfY + 13, bobA]]) {
      oval(7, bx, by + bo, 2.3, 2.3, (dx, dy) => dx < 0 && dy < 0 ? 4 : dy > 0 ? 5 : 7);
    }

    // Travelling specular shine along ruby wine surface
    const sheenX = cx - 12 + Math.round((t / N) * 24);
    if (sheenX > cx - 15 && sheenX < cx + 15) dot(4, sheenX, surfY - 1);

    // Crisp rim oval & glossy left glass curve reflection
    const rTop = hwAt(topY);
    for (let a = 0; a <= Math.PI * 2; a += 0.03) {
      dot(Math.sin(a) < 0 ? 4 : 2, cx + Math.cos(a) * rTop, topY + Math.sin(a) * rTop * asp);
    }
    for (let y = topY + 6; y <= botY - 5; y++) {
      const hw = hwAt(y);
      dot(4, cx - hw + 3.5, y);
      if (y > 26 && y < 38) dot(2, cx - hw + 4.5, y);
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sangria_glass_iso;
},
function(){
const kombucha_bottle_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        dot(fn ? fn((x - cx) / rx, (y - cy) / ry) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamY = 29 + Math.round((t / N) * 34);
    ink.fill(0);

    const cx = 40, asp = 0.42;

    // 1. Round-shouldered clear glass bottle filled with glowing amber kombucha (NO text!)
    const topY = 19, botY = 63;
    function hwAt(y) {
      if (y < 26) return 6.2;
      if (y < 38) {
        const k = (y - 26) / 12;
        return 6.2 + 10.6 * Math.sin(k * Math.PI * 0.5);
      }
      if (y <= botY) return 16.8;
      return Math.max(2, 16.8 - (y - botY));
    }

    for (let y = botY + 5; y >= topY; y--) {
      const rx = hwAt(Math.min(y, botY));
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (16.8 * asp);
        if (y > botCurve + 1.0) continue;
        let c = 4;
        if (y < 29) {
          c = u > 0.45 ? 5 : u < -0.45 ? 9 : 4;
        } else if (y > botCurve - 2.4) {
          c = y > botCurve - 0.6 ? 6 : 5;
        } else {
          c = 7;
          if (u > 0.52) c = 6;
          else if (u < -0.35 && y < botY - 4) c = 8;
          if (Math.abs(u) < 0.25 && y > 38 && y < botY - 5) c = 8;
        }
        dot(c, x, y);
      }
    }

    // Crisp amber liquid meniscus ring inside bottle shoulder
    oval(8, cx, 30, 11.2, 11.2 * asp, (u, v) => v > 0.35 ? 7 : 8);

    // 2. Matte black ribbed screw cap perched on top neck (isometric top cap + curved cylinder)
    for (let y = 18; y >= 12; y--) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        const u = (x - cx) / 7;
        let c = 2;
        if (u < -0.2) c = 3;
        if (((x & 1) === 0) && y >= 13 && y <= 17) c = 1;
        dot(c, x, y);
      }
    }
    oval(3, cx, 12, 7.2, 7.2 * asp, (u, v) => u + v > 0.5 ? 2 : 3);

    // 3. Rising crisp white fizz bubbles inside amber bottle
    const bubs = [[-8, 0, 1], [-2, 12, 0], [6, 24, 1], [10, 6, 0], [-5, 30, 0], [2, 18, 1], [-10, 42, 0], [7, 36, 0]];
    for (const [dx, off, big] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(62 - prog * 31);
      const sx = cx + dx + Math.sin(prog * 6 + off) * 0.7;
      if (by > 30 && by < 64) {
        dot(9, sx, by);
        if (big && by > 33) { dot(8, sx + 1, by); dot(9, sx, by - 1); }
      }
    }

    // 4. Curved vertical glass specular streak with travelling sparkle
    for (let y = 31; y <= 60; y++) {
      const rx = hwAt(y);
      const gx = cx - rx + 3.5;
      dot(Math.abs(y - gleamY) <= 2 ? 9 : (y & 1) === 0 ? 9 : 4, gx, y);
      if (Math.abs(y - gleamY) <= 1) dot(9, gx + 1, y);
    }
    dot(9, cx - 8, 30); dot(9, cx - 7, 29);

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kombucha_bottle_iso;
},
function(){
const aperol_spritz_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);
    ink.fill(0);

    const cx = 39, asp = 0.42;

    // 1. Long slender wine glass stem & circular isometric foot
    oval(2, cx, 64, 13.0, 13.0 * asp, (dx, dy) => dy > 1.5 || dx > 5 ? 3 : dx < -4 ? 4 : 2);
    for (let y = 45; y <= 63; y++) {
      dot(4, cx - 1, y); dot(2, cx, y); dot(3, cx + 1, y);
    }

    // 2. Orange wheel slice peeking out upper-right behind rim
    oval(6, cx + 11, 16 + bob, 8.2, 8.2, (dx, dy, d) => d > 0.85 ? 5 : d > 0.68 ? 8 : 6);

    // 3. Large rounded clear wine bowl with radiant sunset orange gradient
    const topY = 14, botY = 46, surfY = 23;
    function hwAt(y) {
      const v = (y - topY) / (botY - topY);
      return 13.5 + 9.0 * Math.sin(v * Math.PI * 0.88);
    }
    for (let y = topY; y <= botY; y++) {
      const hw = hwAt(y);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const wave = Math.sin(ph + u * 4.5) * 0.9;
        let c = 2;
        if (y < surfY + wave) {
          c = u > 0.72 ? 3 : 2;
        } else {
          const g = (y - surfY) / (botY - surfY);
          c = g > 0.68 ? 5 : g > 0.25 ? 6 : 7;
          if (u > 0.62) c = 5;
          else if (u < -0.52 && g < 0.75) c = 7;
        }
        dot(c, x, y);
      }
    }

    // Top sunny orange meniscus ellipse
    const sR = hwAt(surfY) - 1.2;
    oval(7, cx, surfY, sR, sR * asp, (dx, dy, d) => d > 0.82 ? 6 : dx < -4 ? 8 : 7);

    // 4. Translucent ice cubes & half-submerged orange slice
    for (const [ox, oy, sz] of [[-10, surfY + 1 + bob, 7], [2, surfY + 4 - bob, 6]]) {
      for (let dy = 0; dy < sz; dy++) {
        for (let dx = 0; dx < sz; dx++) {
          dot(dx === 0 || dy === 0 ? 4 : dx === sz - 1 || dy === sz - 1 ? 3 : 9, cx + ox + dx, oy + dy);
        }
      }
    }
    oval(6, cx + 8, surfY + 2 + bob, 6.2, 4.4, (dx, dy, d) => d > 0.72 ? 5 : dy < 0 ? 8 : 6);

    // 5. Fine sparkling prosecco fizz bubbles rising continuously
    const bubs = [[-9, 0], [-3, 8], [3, 16], [8, 4], [-6, 20], [1, 12]];
    for (const [dx, off] of bubs) {
      const prog = ((t + off) % 24) / 24;
      const by = Math.round(botY - 2 - prog * 21);
      if (by > surfY && by < botY) dot(4, cx + dx, by);
    }

    // Crisp rim oval & glossy left reflection streak
    const rTop = hwAt(topY);
    for (let a = 0; a <= Math.PI * 2; a += 0.03) {
      dot(Math.sin(a) < 0 ? 4 : 2, cx + Math.cos(a) * rTop, topY + Math.sin(a) * rTop * asp);
    }
    for (let y = topY + 6; y <= botY - 5; y++) {
      dot(4, cx - hwAt(y) + 3.5, y);
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aperol_spritz_iso;
},
function(){
const margarita_glass_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sparkIdx = Math.floor(t / 12) % 4;
    ink.fill(0);

    const cx = 37, asp = 0.36;

    // 1. Foot & slender stem
    oval(2, cx, 62, 14.5, 14.5 * asp, (dx, dy) => dy > 1.5 || dx > 6 ? 3 : dx < -4 ? 4 : 2);
    for (let y = 43; y <= 61; y++) {
      dot(4, cx - 1, y); dot(2, cx, y); dot(3, cx + 1, y);
    }

    // 2. Classic double-well flared Margarita glass bowl
    const topY = 20, botY = 44, topR = 23.5;
    for (let y = topY; y <= botY; y++) {
      let hw;
      if (y <= 31) hw = topR - 9.0 * ((y - topY) / 11);
      else if (y <= 39) hw = 14.5 - 8.2 * Math.sin(((y - 31) / 8) * Math.PI * 0.5);
      else hw = Math.max(2.5, 6.3 - (y - 39) * 0.8);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 6;
        if (y > 40) c = 3;
        else if (u > 0.55 || y > 36) c = 5;
        else if (u < -0.5) c = 7;
        dot(c, x, y);
      }
    }

    // 3. Frosty pale lime-green rippling cocktail surface
    oval(6, cx, topY + 1, topR, topR * asp, (dx, dy, d) => {
      const ripple = Math.sin(ph + dx * 0.25 + dy * 0.4);
      return ripple > 0.45 ? 7 : d > 0.8 ? 5 : 6;
    });

    // 4. Sparkling bumpy white salt rim ring encrusting wide top edge
    for (let a = 0; a < 56; a++) {
      const ang = (a / 56) * Math.PI * 2;
      const sx = cx + Math.cos(ang) * topR;
      const sy = topY + Math.sin(ang) * (topR * asp);
      dot(4, sx, sy);
      if (a % 3 === 0) dot(4, sx, sy - 1);
      if (Math.sin(ang) > 0 && (a & 1) === 0) dot(2, sx, sy + 1);
    }

    // 5. Crisp green lime wedge clipped to right glass rim
    const lx = cx + topR, ly = topY;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (dx < -2 && dy > 2) continue;
        const d = Math.hypot(dx, dy) / 8;
        if (d > 1.0) continue;
        dot(d > 0.8 ? 8 : d > 0.65 ? 7 : dy < 0 ? 9 : 6, lx + dx, ly + dy);
      }
    }
    dot(4, lx, ly - 2);

    // Subtle crisp vertical specular highlight on bowl curve
    for (let y = 26; y <= 36; y++) {
      dot(4, cx - 14 + (y - 26) * 0.65, y);
    }

    // Sparkling twinkle dots popping along the white salt rim
    const spts = [[cx - 20, topY - 4], [cx - 6, topY - 8], [cx + 9, topY - 8], [cx + 3, topY + 7]];
    const [tx, ty] = spts[sparkIdx];
    dot(4, tx, ty); dot(4, tx, ty - 1); dot(4, tx, ty + 1);
    dot(4, tx - 1, ty); dot(4, tx + 1, ty);

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return margarita_glass_iso;
},
function(){
const mulled_wine_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function fpx(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) fx[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0);
    fx.fill(0);

    const cx = 34, topY = 28, botY = 61, rx = 18.5, asp = 0.42;

    // 1. Clear heat-resistant glass mug right-side handle
    const hX = cx + rx - 1;
    for (let y = topY + 5; y <= botY - 5; y++) {
      const ny = (y - (topY + botY) * 0.5) / 11.5;
      const outX = hX + 12.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny));
      for (let x = hX; x <= outX; x++) {
        const inner = Math.hypot((x - (hX + 1.5)) / 7.2, (y - (topY + botY) * 0.5) / 7.0) < 1.0;
        if (inner) continue;
        dot(y > botY - 10 || x > outX - 2 ? 3 : y < topY + 9 ? 4 : 2, x, y);
      }
    }

    // 2. Clear glass mug body filled with deep crimson mulled wine
    const surfY = topY + 6;
    for (let y = Math.ceil(botY + rx * asp + 3); y >= topY; y--) {
      const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
      const curRx = rx - (q > 0.85 ? (q - 0.85) * 14 : 0);
      for (let x = Math.ceil(cx - curRx); x <= Math.floor(cx + curRx); x++) {
        const u = (x - cx) / curRx;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (curRx * asp);
        if (y > botCurve + 1.8) continue;
        let c = 2;
        if (y > botCurve - 2.4) {
          c = y > botCurve - 0.3 ? 3 : (u < 0 ? 4 : 2);
        } else if (y < surfY) {
          c = u > 0.72 ? 3 : 2;
        } else if (Math.abs(u) > 0.88) {
          c = u < -0.84 ? 4 : 3;
        } else {
          c = 6;
          if (u > 0.62 || y > botCurve - 4.2) c = 5;
          else if (u < -0.32 && y < botCurve - 8) c = 7;
        }
        dot(c, x, y);
      }
    }

    // 3. Rippling hot crimson wine isometric surface
    const sR = rx - 2.0;
    oval(6, cx, surfY, sR, sR * asp, (dx, dy, d) => {
      const rip = Math.sin(ph + dx * 0.3);
      return rip > 0.45 ? 7 : d > 0.78 ? 5 : 6;
    });

    // Floating vivid orange wheel slice
    oval(10, cx + 6, surfY + 1.5, 6.2, 3.6, (dx, dy, d) => d > 0.76 ? 10 : d > 0.6 ? 11 : 10);

    // Cute 6-point star anise spice floating on surface
    const ax = cx - 4, ay = surfY + 1;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + 0.25;
      for (let r = 0; r <= 4.2; r += 0.5) {
        dot(r < 2 ? 9 : 8, ax + Math.cos(ang) * r, ay + Math.sin(ang) * r * 0.55);
      }
    }
    dot(11, ax, ay);

    // Cinnamon stick leaning out upper-left above rim
    for (let k = 0; k < 20; k++) {
      const sx = cx - 6 - k * 0.46;
      const sy = surfY + 2 - k;
      for (let w = -2; w <= 2; w++) dot(w >= 1 ? 8 : 9, sx + w, sy);
    }

    // Crisp rim highlight & left vertical reflection streak
    for (let a = 0; a <= Math.PI * 2; a += 0.03) {
      dot(Math.sin(a) < 0 ? 4 : 2, cx + Math.cos(a) * rx, topY + Math.sin(a) * rx * asp);
    }
    for (let y = surfY + 5; y <= botY - 2; y++) {
      dot(4, cx - rx + 3.5, y);
      if ((y & 1) === 0) dot(2, cx - rx + 4.5, y);
    }

    // Cozy white steam wisps rising gracefully
    for (let i = 0; i < 2; i++) {
      const sx0 = 31 + i * 13;
      for (let j = 0; j < 14; j++) {
        const p = ((t / N) + i * 0.5 + j / 20) % 1;
        const y = 22 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 2.0);
        if (y < 6) continue;
        fpx(j > 10 ? 12 : 4, x, y);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = fx[i] || ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mulled_wine_iso;
},
function(){
const irish_coffee_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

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
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function fpx(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) fx[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gleamY = 28 + Math.round((t / N) * 24);
    ink.fill(0);
    fx.fill(0);

    const cx = 36, asp = 0.42;

    // 1. Foot & short thick clear glass pedestal stem
    oval(2, cx, 64, 14.5, 14.5 * asp, (dx, dy) => dy > 1.5 || dx > 6 ? 3 : dx < -4 ? 4 : 2);
    for (let y = 52; y <= 63; y++) {
      const w = y < 56 ? 4.5 : 3.5;
      for (let dx = -w; dx <= w; dx++) dot(dx > 1 ? 3 : dx < -1 ? 4 : 2, cx + dx, y);
    }

    // 2. Curved clear glass handle on right side
    const topY = 21, botY = 53;
    for (let y = 29; y <= 48; y++) {
      const ny = (y - 38.5) / 9.5;
      const outX = 50 + 10.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny));
      for (let x = 48; x <= outX; x++) {
        const inner = Math.hypot((x - 50.5) / 5.8, (y - 38.5) / 6.2) < 1.0;
        if (inner) continue;
        dot(y > 44 || x > outX - 2 ? 3 : y < 32 ? 4 : 2, x, y);
      }
    }

    // 3. Flared tall clear Irish coffee pedestal glass
    function hwAt(y) {
      const v = (y - topY) / (botY - topY);
      return 16.5 - 5.2 * v * v;
    }
    for (let y = Math.ceil(botY + 12 * asp + 2); y >= topY; y--) {
      const hw = hwAt(Math.min(y, botY));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (11.3 * asp);
        if (y > botCurve) continue;
        let c = 6;
        if (y <= topY + 8) {
          c = u > 0.58 || y === topY + 8 ? 5 : 4;
        } else if (y > botCurve - 3.0) {
          c = y > botCurve - 1.2 ? 3 : (u < 0 ? 4 : 2);
        } else {
          c = u < -0.58 ? 8 : u < -0.35 ? 7 : 6;
        }
        dot(c, x, y);
      }
    }

    // Puffed pure-white heavy cream oval top layer
    oval(4, cx, topY, 16.5, 16.5 * asp, (dx, dy, d) => d > 0.85 && dy > 0 ? 5 : 4);

    // Crisp horizontal curved cream-to-coffee meniscus boundary
    const rCre = hwAt(topY + 8);
    for (let x = Math.ceil(cx - rCre + 1); x <= Math.floor(cx + rCre - 1); x++) {
      const u = (x - cx) / rCre;
      const cy = topY + 8 + Math.sqrt(Math.max(0, 1 - u * u)) * (rCre * asp);
      dot(5, x, cy - 1);
      dot(8, x, cy);
    }

    // Travelling crisp white glass specular streak along left curve
    for (let y = 24; y <= 50; y++) {
      const hw = hwAt(y);
      const gx = cx - hw + 3.2;
      dot(Math.abs(y - gleamY) <= 3 ? 4 : (y & 1) === 0 ? 4 : 2, gx, y);
      if (Math.abs(y - gleamY) <= 2) dot(4, gx + 1, y);
    }

    // Delicate thin warm white steam wisps curling upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 30 + i * 12;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.5 + j / 16) % 1;
        const y = 16 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.55) * 1.8);
        if (y < 5) continue;
        fpx(j > 7 ? 3 : 4, x, y);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = fx[i] || ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return irish_coffee_iso;
}
]);
