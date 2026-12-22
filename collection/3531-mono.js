window.pixelBatch("3531-mono",[
function(){
const blue_grotto_cavern_mono = (() => {
  // 青の洞窟の水面　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.8);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    // Glowing cavern water radiating from center arch
    for (let y = 82; y <= Y1 - 4; y++) {
      const v = (y - 82) / 48;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const d = Math.abs(x - 78) / (31 + v * 34);
        const w = Math.sin(x * 0.17 + ph * 2) * Math.cos(y * 0.34 - ph * 2);
        let tone = d < 0.38 ? 0.08 : d < 0.68 ? 0.34 : d < 0.96 ? 0.64 : 0.9;
        if (v > 0.25 && (y & 3) < 2 && w > 0.5 && d < 0.78) tone = 0.0;
        g[y * S + x] = bayer(x, y, tone);
      }
    }

    // Luminous sea-cave opening arch
    for (let y = 55; y <= 87; y++) {
      for (let x = 46; x <= 110; x++) {
        const d = Math.hypot((x - 78) / 23, (y - 84) / 24);
        if (d <= 1) g[y * S + x] = (y > 76 || d < 0.62) ? 1 : bayer(x, y, 0.2);
      }
    }

    // Rugged arching cavern ceiling with dancing caustic light web
    for (let y = Y0 + 4; y <= 116; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const jag = Math.sin(x * 0.21) * 3.0;
        const open = Math.hypot((x - 78) / 43, (y - (84 + jag)) / 41) <= 1;
        if (open) continue;
        if (y > 87 && x > 30 && x < 126) continue;
        const cDist = Math.hypot((x - 78) / 50, (y - 84) / 48);
        const caustic = Math.sin(x * 0.2 + ph) + Math.cos(y * 0.24 - ph * 1.5);
        if (cDist <= 1.01 && y < 86) {
          g[y * S + x] = 2;
        } else if (cDist <= 1.14 && y < 74) {
          g[y * S + x] = caustic > 1.15 ? 1 : caustic > 0.55 ? bayer(x, y, 0.35) : bayer(x, y, 0.78);
        } else {
          g[y * S + x] = y < 44 ? 2 : bayer(x, y, 0.88 + (((x - y) % 9 === 0) ? 0.08 : -0.06));
        }
      }
    }

    // Rough rocky stalactite teeth on arch rim
    for (const [sx, len] of [[50, 11], [67, 9], [90, 9], [105, 11]]) {
      for (let dy = 0; dy <= len; dy++) {
        const hw = Math.max(1, Math.round((1 - dy / len) * 2.5));
        for (let dx = -hw; dx <= hw; dx++) {
          g[(42 + dy) * S + (sx + dx)] = (dx === hw && dy < len - 2) ? 1 : 2;
        }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return blue_grotto_cavern_mono;
},
function(){
const arctic_midnight_sun_mono = (() => {
  // 白夜の北極海　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function ell(cx, cy, rx, ry, v, tone) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(129, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, 15, 25, 140, 130, 8)) continue;
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
          g[y * S + x] = tone === undefined ? v : bayer(x, y, tone);
        }
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 84; y++) {
    const sv = (y - (Y0 + 4)) / 58;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.74 * (1 - sv * 0.92));
    }
  }
  // Low unsetting midnight sun hovering just above horizon
  for (let y = 55; y <= 84; y++) {
    for (let x = 60; x <= 96; x++) {
      const d = Math.hypot((x - 78) / 13.2, (y - 71.5) / 12.6);
      if (d <= 1) bg[y * S + x] = 1;
      else if (d <= 1.25 && bayer(x, y, 0.2) === 1) bg[y * S + x] = 1;
    }
  }

  const floes = [
    [34, 101, 17, 5.5, 0],
    [113, 97, 19, 6.0, 1.5],
    [57, 118, 21, 6.8, 3.1],
    [105, 122, 15, 4.8, 4.4]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Polar sea with golden vertical reflection ribbon
    for (let y = 84; y <= Y1 - 4; y++) {
      const v = (y - 84) / 46;
      const sway = Math.sin(y * 0.52 - ph * 2) * 3.2;
      const hw = 4.6 + v * 7.5;
      const band = Math.sin(y * 0.8 - ph * 3);
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        let val = bayer(x, y, 0.62 + v * 0.3);
        if (Math.abs(x - (78 + sway)) < hw && band > -0.25) val = 1;
        g[y * S + x] = val;
      }
    }

    // Floating bobbing ice floes with crisp ink base lines
    for (const [fx, fy, rw, rh, offset] of floes) {
      const by = fy + Math.round(Math.sin(ph + offset) * 2.4);
      ell(fx, by + 2.5, rw + 1, rh + 1, 2);
      ell(fx, by + 1.5, rw, rh, 2, 0.36);
      ell(fx, by - 0.5, rw - 2, rh - 1.2, 1);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return arctic_midnight_sun_mono;
},
function(){
const mediterranean_cliffs_mono = (() => {
  // 地中海の白亜の断崖　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 82; y++) {
    const sv = (y - (Y0 + 4)) / 56;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.56 * (1 - sv * 0.9));
    }
  }
  for (let y = 82; y <= Y1 - 4; y++) {
    const sv = (y - 82) / 48;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = y === 82 ? 2 : bayer(x, y, 0.62 + sv * 0.32);
    }
  }
  // Dramatic sheer white chalk cliff headland on left
  for (let y = 42; y <= 116; y++) {
    const sy = y / 2.1;
    const edge = Math.round((32 + Math.sin(sy * 0.25) * 2.5 + Math.max(0, sy - 42) * 0.6) * 2.1);
    for (let x = X0 + 4; x <= edge; x++) {
      const grassTop = Math.round((26 + Math.sin((x / 2.1) * 0.2) * 1.4) * 2.1);
      if (y === 42 || x === edge) bg[y * S + x] = 2;
      else if (y < grassTop) bg[y * S + x] = y === grassTop - 1 ? 2 : bayer(x, y, y < grassTop - 6 ? 0.52 : 0.78);
      else {
        const stria = Math.sin(x * 0.24 + y * 0.058);
        bg[y * S + x] = x > edge - 6 ? 1 : stria > 0.22 ? bayer(x, y, 0.08) : bayer(x, y, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Animated white surf crashing against cliff base
    const surf = Math.sin(ph * 2) * 4.5;
    for (let x = 36; x <= 94; x++) {
      const wy = Math.round(115 + Math.sin(x * 0.165 + ph) * 2.2);
      if (x < 84 + surf) {
        plot(x, wy - 1, 1); plot(x, wy, 1);
        if ((x & 1) === 0) plot(x, wy + 1, 1);
        plot(x, wy + 2, 2);
      }
    }

    // Two gliding seabirds
    for (let i = 0; i < 2; i++) {
      const bx = 86 + ((t * 2 + i * 26) % 52);
      const by = 38 + i * 13 + Math.round(Math.sin(ph * 2 + i) * 3.0);
      plot(bx, by, 2);
      plot(bx - 1, by - 1, 2); plot(bx - 2, by - 2, 2); plot(bx - 3, by - 2, 2); plot(bx - 4, by - 1, 2);
      plot(bx + 1, by - 1, 2); plot(bx + 2, by - 2, 2); plot(bx + 3, by - 2, 2); plot(bx + 4, by - 1, 2);
      plot(bx - 2, by - 1, 1); plot(bx + 2, by - 1, 1);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return mediterranean_cliffs_mono;
},
function(){
const iceberg_starry_sea_mono = (() => {
  // 氷山と星降る極海　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.8);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 92; y++) {
    const sv = (y - (Y0 + 4)) / 66;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.98 - sv * 0.14);
    }
  }
  // Faceted crystalline iceberg rising cleanly from dark polar water
  for (let y = 42; y <= 93; y++) {
    const sy = y / 2.1;
    const halfL = Math.round(((sy - 20) * 0.7 + Math.sin(sy * 0.55) * 1.4) * 2.1);
    const halfR = Math.round((sy - 20) * 0.85 * 2.1);
    const xL = 74 - halfL, xR = 74 + halfR;
    const ridge = Math.round(71 + Math.sin(sy * 0.25) * 5.2);
    for (let x = xL; x <= xR; x++) {
      if (x === xL || x === xR || y === 42) bg[y * S + x] = 2;
      else if (x === ridge) bg[y * S + x] = 2;
      else if (x < ridge) bg[y * S + x] = (x === xL + 1 || y < 55) ? 1 : bayer(x, y, 0.12);
      else bg[y * S + x] = x < ridge + 10 ? bayer(x, y, 0.36) : bayer(x, y, 0.68);
    }
  }

  const stars = [];
  for (let i = 0; i < 36; i++) {
    const sx = 17 + Math.floor(h2(i, 4) * 121);
    const sy = 27 + Math.floor(h2(i, 15) * 52);
    if (sy > 40 && Math.abs(sx - 74) < 8 + (sy - 40) * 0.9) continue;
    stars.push([sx, sy]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      if ((Math.floor(t / 6) + i * 2) % 5 === 0) {
        plot(sx, sy, 1); plot(sx + 1, sy, 1);
      } else if ((Math.floor(t / 6) + i) % 3 !== 0) plot(sx, sy, 1);
    }

    // Dark polar sea with tapering shimmering reflection ripples
    for (let y = 92; y <= Y1 - 4; y++) {
      const v = (y - 92) / 38;
      const width = (1 - v) * 32 + 6;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const w = Math.sin(x * 0.17 + ph + y * 0.8);
        let val = 2;
        if (Math.abs(x - 76) < width && (y & 3) < 2 && w > 0.25) val = w > 0.62 ? 1 : bayer(x, y, 0.35);
        else if ((y % 6 === 0) && w > 0.8) val = 1;
        g[y * S + x] = val;
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return iceberg_starry_sea_mono;
},
function(){
const misty_harbor_dawn_mono = (() => {
  // 朝霧の港町遠景　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 88; y++) {
    const sv = (y - (Y0 + 4)) / 62;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.56 * (1 - sv * 0.92));
    }
  }
  // Distant jetty & lighthouse silhouette
  for (let y = 84; y <= 90; y++) for (let x = 16; x <= 68; x++) bg[y * S + x] = 2;
  for (let y = 55; y <= 86; y++) for (let x = 36; x <= 44; x++) bg[y * S + x] = x === 36 || x === 37 ? bayer(x, y, 0.5) : 2;
  for (let y = 50; y <= 55; y++) for (let x = 34; x <= 46; x++) bg[y * S + x] = 2;
  for (let y = 46; y <= 50; y++) for (let x = 37; x <= 43; x++) bg[y * S + x] = 2;

  // Distant docked sailboat hulls, masts, and rigging
  const boats = [[80, 34], [101, 40], [120, 32]];
  for (const [mx, mh] of boats) {
    for (let y = 88 - mh; y <= 88; y++) { bg[y * S + mx] = 2; bg[y * S + mx + 1] = 2; }
    for (let y = 86; y <= 90; y++) for (let x = mx - 9; x <= mx + 10; x++) bg[y * S + x] = 2;
    bg[85 * S + mx + 10] = 2; bg[85 * S + mx - 9] = 2;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const on = (t % 24) < 10;
    g.set(bg);

    // Sailboat slanted rigging
    for (const [mx, mh] of boats) {
      line(mx, 88 - mh + 4, mx + 11, 86, 2);
      line(mx, 88 - mh + 6, mx - 8, 86, 2);
    }

    // Regularly blinking lighthouse beacon & beam
    if (on) {
      for (let i = -5; i <= 5; i++) { plot(40 + i, 52, 1); plot(40, 52 + i, 1); }
      plot(39, 51, 1); plot(41, 51, 1); plot(39, 53, 1); plot(41, 53, 1);
      for (let dx = 7; dx <= 38; dx++) {
        const y = 52 - Math.round(dx * 0.12);
        const spread = Math.max(0, Math.floor(dx / 12));
        for (let dy = -spread; dy <= spread; dy++) {
          if ((dx + dy) % 2 === 0) plot(40 + dx, y + dy, 1);
        }
      }
    } else {
      plot(40, 52, 1); plot(41, 52, 1);
    }

    // Calm rippling dawn harbor water
    for (let y = 90; y <= Y1 - 4; y++) {
      const v = (y - 90) / 40;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const rip = Math.sin(y * 0.68 + ph * 2 + x * 0.085);
        let val = bayer(x, y, 0.48 + v * 0.4);
        if (on && Math.abs(x - 40) < 4.5 && rip > 0.08) val = 1;
        else if (rip > 0.68) val = 1;
        g[y * S + x] = val;
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return misty_harbor_dawn_mono;
},
function(){
const sunlit_coral_shallows_mono = (() => {
  // 光差し込む珊瑚の海　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function lineW(x0, y0, x1, y1, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0, v); plot(x0 + 1, y0, v);
      plot(x0, y0 + 1, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= Y1 - 4; y++) {
    const sv = (y - (Y0 + 4)) / (Y1 - Y0 - 8);
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.14 + sv * 0.78);
    }
  }
  // Dark reef bed floor
  const floorY = new Int16Array(S);
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    floorY[x] = Math.round(118 + Math.sin(x * 0.076) * 5.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const rs = Math.sin(ph) * 5.2;
    g.set(bg);

    // Wavy overhead sunlit surface
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const sy = Math.round(31 + Math.sin(x * 0.12 + ph) * 3.0);
      for (let y = Y0 + 4; y <= sy; y++) {
        g[y * S + x] = y === sy ? 2 : 1;
      }
    }

    // Diagonal shimmering god rays slicing downward
    for (let y = 30; y <= 118; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        const u = x - (y - 30) * 0.35 - rs;
        if ((u > 38 && u < 51) || (u > 76 && u < 86) || (u > 105 && u < 114)) {
          const core = u > 42 && u < 47;
          if (core || bayer(x, y, 0.36) === 1) plot(x, y, 1);
        }
      }
    }

    // Reef floor
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      for (let y = floorY[x]; y <= Y1 - 4; y++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        g[y * S + x] = 2;
      }
    }

    // Sculptural coral branches (outlined dark then lit pure white inside)
    const drawCoral = (cx, by, h) => {
      lineW(cx, by, cx, by - h, 1);
      lineW(cx, by - Math.floor(h * 0.45), cx - 6, by - Math.floor(h * 0.8), 1);
      lineW(cx, by - Math.floor(h * 0.6), cx + 6, by - h, 1);
      plot(cx - 1, by - Math.floor(h * 0.8), 2);
      plot(cx + 8, by - h, 2);
    };
    drawCoral(38, 120, 19);
    drawCoral(63, 122, 15);
    drawCoral(97, 118, 21);
    drawCoral(118, 120, 17);

    // Rising tiny silver air bubbles
    for (let i = 0; i < 7; i++) {
      const prog = ((t + i * 7) % 48) / 47;
      const bx = 34 + i * 16 + Math.round(Math.sin(prog * Math.PI * 3 + i) * 4.2);
      const by = 114 - Math.floor(prog * 80);
      plot(bx, by, 1); plot(bx + 1, by, 1);
      plot(bx, by + 1, 1); plot(bx + 1, by + 1, 2);
      if (i % 2 === 0) { plot(bx - 1, by, 2); plot(bx, by - 1, 2); }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return sunlit_coral_shallows_mono;
},
function(){
const himalayan_snow_peaks_mono = (() => {
  // 雪嶺のヒマラヤ遠景　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 98; y++) {
    const sv = (y - (Y0 + 4)) / 72;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.88 * (1 - sv * 0.86));
    }
  }
  // Three razor-sharp towering snow peaks
  const peaks = [[42, 61, 36], [80, 40, 46], [118, 59, 34]];
  for (const [px0, py0, hw] of peaks) {
    for (let y = py0; y <= Y1 - 4; y++) {
      const span = Math.round(((y - py0) / (Y1 - 4 - py0)) * hw * 1.45);
      const ridge = Math.round(px0 + Math.sin(y * 0.165) * 2.5);
      for (let x = px0 - span; x <= px0 + span; x++) {
        if (x < X0 + 4 || x > X1 - 4) continue;
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        if (x === px0 - span || x === px0 + span || y === py0) bg[y * S + x] = 2;
        else if (x === ridge) bg[y * S + x] = 2;
        else if (x < ridge) {
          bg[y * S + x] = ((y - py0) % 14 === 0 && x > ridge - 9) ? bayer(x, y, 0.28) : 1;
        } else {
          bg[y * S + x] = x < ridge + 6 ? bayer(x, y, 0.36) : (((x + y) % 5 === 0) ? 1 : bayer(x, y, 0.78));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Continuous spindrift snow plume blowing right from summit
    for (let dx = 2; dx <= 44; dx++) {
      const py = 40 + Math.round(Math.sin(dx * 0.165 - ph * 2) * 2.6 + dx * 0.08);
      if (((dx - t) & 7) < 6) {
        plot(80 + dx, py, 1);
        plot(80 + dx, py + 1, 1);
        if (dx < 30 && (dx & 1) === 0) plot(80 + dx, py + 2, 1);
      }
    }

    // Ice wall specular glint
    if ((t % 12) < 4) {
      for (let i = -3; i <= 3; i++) {
        plot(65 + i, 65, 2); plot(65, 65 + i, 2);
      }
      plot(65, 65, 1); plot(64, 65, 1); plot(66, 65, 1);
      plot(65, 64, 1); plot(65, 66, 1);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return himalayan_snow_peaks_mono;
},
function(){
const mars_red_horizon_mono = (() => {
  // 火星の赤砂地平線　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function ell(cx, cy, rx, ry, v, tone) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(129, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
          g[y * S + x] = tone === undefined ? v : bayer(x, y, tone);
        }
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.78);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 82; y++) {
    const sv = (y - (Y0 + 4)) / 56;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.72 * (1 - sv * 0.88));
    }
  }
  // Distant mesas and rolling rusty sand plains
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const m = x > 22 && x < 50 ? 72 : x > 103 && x < 132 ? 69 : 82;
    for (let y = m; y <= 97; y++) {
      bg[y * S + x] = y === m ? 2 : y === m + 1 ? 1 : bayer(x, y, 0.78);
    }
  }
  for (let y = 94; y <= Y1 - 4; y++) {
    const sv = (y - 94) / 36;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const dune = Math.sin(x * 0.068 + y * 0.165) * 0.16;
      bg[y * S + x] = bayer(x, y, Math.max(0.15, Math.min(0.95, 0.34 + sv * 0.56 + dune)));
    }
  }
  // Foreground sculpted dark boulders
  for (const [bx, by, rx, ry] of [[36, 113, 13, 7], [116, 120, 15, 8]]) {
    for (let y = Math.floor(by - ry); y <= Math.ceil(by + ry); y++) {
      for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) {
        const d = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2;
        if (d <= 1) bg[y * S + x] = d > 0.78 ? 2 : (y < by - 1 && x < bx + 3 ? bayer(x, y, 0.35) : 2);
      }
    }
  }

  const dust = [];
  for (let i = 0; i < 20; i++) {
    dust.push([Math.floor(h2(i, 4) * 124), 82 + (i % 5) * 2]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Small pale Martian sun with pulsing circular halo
    const halo = Math.sin(ph) > 0 ? 10.5 : 8.8;
    ell(78, 72, halo, halo, 1, 0.18);
    ell(78, 72, 5.8, 5.8, 1);

    // Thin pale dust ribbon drifting slowly right along horizon
    const off = Math.floor((t / N) * 144);
    for (let i = 0; i < dust.length; i++) {
      const [bx, dy] = dust[i];
      const dx = X0 + 4 + ((bx + off) % 124);
      plot(dx, dy, 1); plot(dx + 1, dy, 1); plot(dx + 2, dy, 1);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return mars_red_horizon_mono;
},
function(){
const alien_ring_horizon_mono = (() => {
  // 環の惑星を望む地平　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.8);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 104; y++) {
    const sv = (y - (Y0 + 4)) / 78;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.99 - sv * 0.1);
    }
  }
  // Alien moon horizon silhouette
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const h = Math.round((48 + Math.sin(sx * 0.16) * 2.5 + Math.cos(sx * 0.39) * 1.4) * 2.1);
    for (let y = h; y <= Y1 - 4; y++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const dy = y - h;
      bg[y * S + x] = dy <= 1 ? 1 : dy <= 9 ? bayer(x, y, 0.72) : 2;
    }
  }
  const stars = [];
  for (let i = 0; i < 34; i++) {
    stars.push([17 + Math.floor(h2(i, 7) * 121), 27 + Math.floor(h2(i, 19) * 68)]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const glintPos = (t / N) * Math.PI * 2;
    g.set(bg);

    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      if ((Math.floor(t / 6) + i) % 5 === 0) { plot(sx, sy, 1); plot(sx + 1, sy, 1); }
      else if ((Math.floor(t / 6) + i) % 2 === 0) plot(sx, sy, 1);
    }

    const drawRing = (front) => {
      for (let y = 26; y <= 100; y++) {
        for (let x = 18; x <= 138; x++) {
          const dx = x - 78, dy = y - 61;
          const rx = dx * 0.9 - dy * 0.43;
          const ry = (dx * 0.43 + dy * 0.9) * 3.1;
          if ((front && ry < 0) || (!front && ry >= 0)) continue;
          const d = Math.hypot(rx, ry);
          if (d >= 34 && d <= 55 && Math.abs(d - 43) > 2.2) {
            const ang = Math.atan2(ry, rx);
            const lit = Math.cos(ang - glintPos) > 0.72;
            const v = lit ? 1 : d > 46 ? bayer(x, y, 0.14) : bayer(x, y, 0.48);
            plot(x, y, v);
          }
        }
      }
    };
    drawRing(false);

    // Huge gas giant sphere
    for (let y = 34; y <= 88; y++) {
      for (let x = 50; x <= 106; x++) {
        const dx = x - 78, dy = y - 61;
        const d = Math.hypot(dx, dy);
        if (d <= 25.5) {
          if (d > 24) plot(x, y, 2);
          else {
            const band = Math.sin(dy * 0.26 + dx * 0.07) * 0.18;
            const lit = (-dx * 0.65 - dy * 0.55) / 25 + band;
            const tone = lit > 0.45 ? 0.04 : lit > 0.08 ? 0.28 : lit > -0.35 ? 0.62 : 0.92;
            plot(x, y, bayer(x, y, tone));
          }
        }
      }
    }

    drawRing(true);

    // Re-draw horizon crest so front ring sits cleanly above moon ridge
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const sx = x / 2.1;
      const h = Math.round((48 + Math.sin(sx * 0.16) * 2.5 + Math.cos(sx * 0.39) * 1.4) * 2.1);
      for (let y = h; y <= Y1 - 4; y++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const dy = y - h;
        g[y * S + x] = dy <= 1 ? 1 : dy <= 9 ? bayer(x, y, 0.72) : 2;
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return alien_ring_horizon_mono;
},
function(){
const neon_rain_alley_bg_mono = (() => {
  // 雨夜のサイバー路地遠景　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function rect(x, y, w, h, v) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) plot(i, j, v);
  }
  function line(x0, y0, x1, y1, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.8);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 98; y++) {
    const sv = (y - (Y0 + 4)) / 72;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.96 - sv * 0.22);
    }
  }
  // Towering dark cyberpunk skyscrapers closing in toward alley
  for (let y = 26; y <= 99; y++) {
    for (let x = 16; x <= 48; x++) bg[y * S + x] = (x === 47 || x === 48) ? 1 : (y % 14 === 0 && x < 46 ? bayer(x, y, 0.72) : 2);
    for (let x = 107; x <= 139; x++) bg[y * S + x] = (x === 107 || x === 108) ? 1 : (y % 16 === 0 && x > 109 ? bayer(x, y, 0.72) : 2);
  }
  // Mid-depth skyline blocks
  for (let y = 38; y <= 99; y++) {
    for (let x = 49; x <= 67; x++) bg[y * S + x] = bayer(x, y, 0.82);
  }
  for (let y = 34; y <= 99; y++) {
    for (let x = 86; x <= 106; x++) bg[y * S + x] = bayer(x, y, 0.82);
  }

  const drops = [];
  for (let i = 0; i < 32; i++) {
    drops.push([Math.floor(h2(i, 6) * 124), Math.floor(h2(i, 12) * 104)]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const blink = (t % 24) < 18;
    g.set(bg);

    // Vertical glowing neon sign bars (no text!)
    rect(23, 36, 11, 27, 1);
    rect(25, 38, 7, 23, blink ? 1 : 2);
    rect(26, 39, 5, 21, blink ? 1 : 2);
    if (!blink) {
      for (let y = 39; y < 60; y += 2) for (let x = 26; x < 31; x += 2) plot(x, y, 1);
    }
    rect(38, 59, 6, 23, 1);
    rect(40, 61, 2, 19, 1);
    rect(111, 32, 11, 31, 1);
    rect(113, 34, 7, 27, 1);
    rect(124, 61, 8, 23, 1);
    rect(126, 63, 4, 19, 1);
    rect(53, 52, 8, 17, 1);
    rect(95, 48, 8, 19, 1);

    // Wet rain-slicked alley pavement reflecting glowing signs
    for (let y = 99; y <= Y1 - 4; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const rip = Math.sin(y * 0.9 + ph * 2 + x * 0.12);
        let val = 2;
        if (x >= 23 && x <= 44 && rip > 0.0) val = (blink || x > 36) ? 1 : bayer(x, y, 0.4);
        else if (x >= 109 && x <= 132 && rip > -0.1) val = 1;
        else if (x >= 53 && x <= 103 && rip > 0.35) val = bayer(x, y, 0.35);
        g[y * S + x] = val;
      }
    }

    // Crisp slanted falling rain streaks
    for (let i = 0; i < drops.length; i++) {
      const [bx, by] = drops[i];
      const rx = X0 + 4 + ((bx - t * 4 + 1240) % 124);
      const ry = Y0 + 4 + ((by + t * 8) % 104);
      line(rx, ry, rx - 2, ry + 5, 1);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return neon_rain_alley_bg_mono;
}
]);
