window.pixelBatch("3501-mono",[
function(){
const sunset_ocean_bay_mono = (() => {
  // 夕焼けの入り江海　12fps・48コマ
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
  function set(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 0 && x < S && y >= 0 && y < S) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) {
          g[y * S + x] = 2;
        } else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          const topLeft = y <= y0 + 5 || x <= x0 + 5;
          g[y * S + x] = topLeft ? 1 : (bayer(x, y, 0.72));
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

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11, HZ = 80;
  const SUNX = 78, SUNY = 71;
  // Precompute static left & right rock cape edges and distant headlands
  const leftEdge = new Int16Array(S);
  const rightEdge = new Int16Array(S);
  const headH = new Int16Array(S);
  for (let x = X0; x <= X1; x++) {
    const sx = x / 2.1;
    headH[x] = Math.round((2.5 * Math.sin(sx * 0.14) + 1.8 * Math.cos(sx * 0.31) + 2.2) * 2.1);
  }
  for (let y = 65; y <= Y1; y++) {
    const sy = y / 2.1;
    leftEdge[y] = Math.round((14 + Math.max(0, sy - 34) * 0.56 + Math.sin(sy * 0.37) * 2.4 - (sy < 38 ? (38 - sy) * 1.4 : 0)) * 2.1);
    rightEdge[y] = Math.round((59 - Math.max(0, sy - 37) * 0.53 - Math.cos(sy * 0.41) * 2.2 + (sy < 41 ? (41 - sy) * 1.3 : 0)) * 2.1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);

    for (let y = Y0 + 4; y <= Y1 - 4; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        let v = 1;
        if (y < HZ) {
          const sv = (y - (Y0 + 4)) / (HZ - (Y0 + 4));
          let tone = 0.86 * Math.pow(1 - sv, 1.12);
          // Thin drifting sunset clouds
          const sx = x * 0.47, sy = y * 0.47;
          const w = Math.sin(sx * 0.14 + sy * 0.7) * Math.cos(sx * 0.06 - sy * 0.35 + Math.sin(ph) * 0.35);
          if (y >= 34 && y <= 43 && w > 0.48) tone = y >= 41 ? 0.16 : 0.68;
          else if (y >= 49 && y <= 57 && w > 0.42) tone = y >= 55 ? 0.04 : 0.48;
          else if (y >= 63 && y <= 68 && Math.sin(sx * 0.11 + 1.2 + Math.sin(ph) * 0.25) > 0.4) tone = 0.08;
          v = bayer(x, y, tone);

          // Glowing sun disc and luminous halo
          const d = Math.hypot(x - SUNX, y - SUNY);
          if (d <= 13.5) v = 1;
          else if (d <= 18.5) v = bayer(x, y, (d - 13.5) / 5 * 0.22);
          else if (d <= 25) v = bayer(x, y, Math.min(tone, 0.25 + (d - 18.5) / 6.5 * 0.3));

          // Distant horizon headlands
          if ((x < 52 || x > 106) && y >= HZ - headH[x]) {
            v = y === HZ - headH[x] ? 1 : bayer(x, y, 0.84);
          }
        } else {
          const sv = (y - HZ) / (Y1 - 4 - HZ);
          // Engraved ocean wave lines + darker foreground water
          const wave = Math.sin(y * 0.42 - ph * 2 + x * 0.09);
          let tone = 0.56 + sv * 0.36;
          if (wave > 0.66 && sv < 0.82) tone -= 0.36;
          else if (wave < -0.78 && sv > 0.15) tone += 0.12;
          // Horizontal woodcut ripple engraving
          if ((y % 3) === 0 && wave > 0.2) tone -= 0.12;
          v = bayer(x, y, tone);

          // Shimmering sun reflection road
          const halfW = 7.5 + sv * 21;
          const sway = Math.sin(y * 0.31 - ph * 2) * (2.6 + sv * 3.4);
          const dx = Math.abs(x - (SUNX + sway)) / halfW;
          const band = Math.sin(y * 0.68 - ph * 3 + x * 0.12);
          if (dx < 0.42 && band > -0.45) v = 1;
          else if (dx < 0.78 && band > 0.02) v = bayer(x, y, 0.15);
          else if (dx < 1.0 && band > 0.35) v = bayer(x, y, 0.38);

          // Distant alternating sea sparkles
          if (y <= HZ + 16 && h2(x >> 1, y >> 1) > 0.92 && (((x >> 1) + (y >> 1) + (t >> 2)) & 3) === 0) {
            v = 1;
          }
        }

        // Left & right craggy rock capes with sunlit inner rim
        if (y >= 68 && x <= leftEdge[y]) {
          const dRim = leftEdge[y] - x;
          if (dRim === 0) v = 2;
          else if (dRim <= 2 && y < 112) v = 1;
          else if (dRim <= 8) v = ((x + y) & 3) === 0 ? 1 : 2;
          else if (dRim <= 16 && ((x - y) % 5 === 0)) v = 1;
          else v = 2;
        }
        if (y >= 74 && x >= rightEdge[y]) {
          const dRim = x - rightEdge[y];
          if (dRim === 0) v = 2;
          else if (dRim <= 2 && y < 116) v = 1;
          else if (dRim <= 8) v = ((x + y) & 3) === 0 ? 1 : 2;
          else if (dRim <= 16 && ((x + y) % 5 === 0)) v = 1;
          else v = 2;
        }
        g[y * S + x] = v;
      }
    }
    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return sunset_ocean_bay_mono;
},
function(){
const aurora_snow_ridge_mono = (() => {
  // オーロラと雪稜の景色　12fps・48コマ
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
  function star(cx, cy, big) {
    plot(cx, cy, 1);
    if (big) {
      plot(cx - 1, cy, 1); plot(cx + 1, cy, 1);
      plot(cx, cy - 1, 1); plot(cx, cy + 1, 1);
      plot(cx - 2, cy, 1); plot(cx + 2, cy, 1);
      plot(cx, cy - 2, 1); plot(cx, cy + 2, 1);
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
  const stars = [];
  for (let i = 0; i < 32; i++) {
    stars.push([18 + Math.floor(h2(i, 7) * 119), 28 + Math.floor(h2(i, 19) * 52), i % 6 === 0]);
  }
  const farRidge = new Int16Array(S);
  const nearRidge = new Int16Array(S);
  for (let x = X0; x <= X1; x++) {
    const u = (x - 16) / 123;
    farRidge[x] = Math.round(92 - Math.max(0, 21 - Math.abs(u - 0.36) * 92) - Math.max(0, 17 - Math.abs(u - 0.66) * 84));
    const sx = x / 2.1;
    const pL = Math.max(0, 14 - Math.abs(sx - 16) * 0.88);
    const pR = Math.max(0, 12 - Math.abs(sx - 56) * 0.78);
    nearRidge[x] = Math.round((54 - Math.max(pL, pR) + Math.sin(sx * 0.4) * 0.8) * 2.1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const glow = Math.sin(ph) * 0.5 + 0.5;
    g.fill(0);

    // Night sky gradient (deep ink top to subtle textured lower night)
    for (let y = Y0 + 4; y <= Y1 - 4; y++) {
      const sv = (y - (Y0 + 4)) / (Y1 - Y0 - 8);
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        g[y * S + x] = bayer(x, y, 0.99 - sv * 0.14);
      }
    }

    // Crisp twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, isBig] = stars[i];
      const tw = (Math.floor(t / 6) + i) % 5;
      if (tw === 0 || (isBig && tw < 2)) star(sx, sy, isBig && tw === 0);
      else if (tw < 4) plot(sx, sy, 1);
    }

    // Two undulating striated aurora curtains sweeping across the sky
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const u = (x - (X0 + 4)) / 123;
      const b1 = 58 + Math.round(9.5 * Math.sin(u * 5.0 - ph) + 4.5 * Math.cos(u * 2.4 + ph));
      const h1 = 23 + Math.round(7.5 * Math.sin(u * 4.0 - ph));
      const sh1 = Math.sin(x * 0.14 - ph * 1.5) * 0.5 + 0.5;
      for (let dy = 0; dy < h1; dy++) {
        const y = b1 - dy;
        if (y < Y0 + 4 || y > Y1 - 4) continue;
        const r = dy / Math.max(1, h1);
        const ray = ((x + (t >> 1)) % 3 === 0) ? -0.14 : 0.08;
        const tone = r < 0.12 ? 0.0 : r < 0.35 ? 0.25 + ray : r < 0.72 ? 0.55 - sh1 * 0.2 + ray : 0.8 + r * 0.18;
        if (bayer(x, y, tone) === 1) plot(x, y, 1);
      }

      const b2 = 81 + Math.round(8.0 * Math.sin(u * 4.2 + ph + 1.0) + 3.8 * Math.sin(u * 7.5 - ph));
      const h2v = 22 + Math.round(5.5 * Math.cos(u * 3.8 + ph));
      const sh2 = Math.sin(x * 0.17 + ph * 2) * 0.5 + 0.5;
      for (let dy = 0; dy < h2v; dy++) {
        const y = b2 - dy;
        if (y < Y0 + 4 || y > Y1 - 4) continue;
        const r = dy / Math.max(1, h2v);
        const ray = ((x - (t >> 1)) % 4 === 0) ? -0.16 : 0.05;
        const tone = r < 0.14 ? 0.0 : r < 0.36 ? 0.18 + ray : r < 0.65 ? 0.45 - sh2 * 0.22 + ray : 0.74 + r * 0.2;
        if (bayer(x, y, tone) === 1) plot(x, y, 1);
      }
    }

    // Far snow mountain ridge with aurora reflection glow
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const top = farRidge[x];
      for (let y = top; y <= Y1 - 4; y++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const dy = y - top;
        let v = 2;
        if (dy <= (glow > 0.45 ? 2 : 1)) v = 1;
        else if (dy <= 6) v = bayer(x, y, 0.35);
        else if (dy <= 14) v = ((x + y) % 4 === 0) ? 1 : 2;
        g[y * S + x] = v;
      }
    }

    // Near jagged snow peaks silhouetted in dark ink with bright reflected crests
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const top = nearRidge[x];
      const litSlope = (x < 34) || (x > 88 && x < 118);
      for (let y = top; y <= Y1 - 4; y++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const dy = y - top;
        let v = 2;
        if (dy <= (glow > 0.35 ? 2 : 1)) v = 1;
        else if (litSlope && dy <= 7) v = bayer(x, y, glow > 0.5 ? 0.28 : 0.45);
        else if (litSlope && dy <= 16 && ((x - y) % 5 === 0)) v = 1;
        else if (!litSlope && dy <= 8 && ((x + y) % 7 === 0)) v = 1;
        g[y * S + x] = v;
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return aurora_snow_ridge_mono;
},
function(){
const twilight_cloud_sea_mono = (() => {
  // 群青の夕暮れ雲海　12fps・48コマ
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
  function glint(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    if (r >= 3) {
      plot(cx - 1, cy - 1, 1); plot(cx + 1, cy - 1, 1);
      plot(cx - 1, cy + 1, 1); plot(cx + 1, cy + 1, 1);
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
  const ridge = new Int16Array(S);
  for (let x = X0; x <= X1; x++) {
    const sx = x / 2.1;
    ridge[x] = Math.round((39 - (Math.max(0, 8 - Math.abs(sx - 20) * 0.65) + Math.max(0, 5 - Math.abs(sx - 50) * 0.55))) * 2.1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.fill(0);

    // Dusk twilight sky gradient (deep dark top -> luminous horizon)
    for (let y = Y0 + 4; y <= 88; y++) {
      const sv = (y - (Y0 + 4)) / 62;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        g[y * S + x] = bayer(x, y, 0.94 * (1 - sv * sv * 0.78));
      }
    }

    // Quietly twinkling evening star + subtle small stars
    const stPhase = t % 24;
    const big = stPhase < 6 || (stPhase >= 12 && stPhase < 15);
    glint(116, 38, big ? 4 : 2);
    glint(36, 32, (t % 16) < 8 ? 2 : 1);
    plot(61, 29, 1); plot(62, 29, 1);
    glint(88, 34, (t % 12) < 6 ? 2 : 1);

    // Distant alpine peaks emerging over cloud sea
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const top = ridge[x];
      if (top < 82) {
        for (let y = top; y <= 88; y++) {
          g[y * S + x] = y <= top + 1 ? 1 : bayer(x, y, (x < 42 || (x > 96 && x < 105)) ? 0.58 : 0.85);
        }
      }
    }

    // Four rolling cloud-sea layers drifting toward foreground
    for (let layer = 0; layer < 4; layer++) {
      const shift = ((t / N) * (layer + 1) * 16.8);
      const baseY = 80 + layer * 12.6 + ((t / N) * (layer === 3 ? 4 : 2) % 3);
      const amp = 5.6 + layer * 1.6;
      const baseTone = 0.08 + layer * 0.21;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        const u = (x + shift * (layer % 2 === 0 ? 1 : -1)) * 0.47;
        const top = Math.round(baseY - amp * Math.abs(Math.sin(u * 0.095 + layer * 1.3)) - 3.2 * Math.sin(u * 0.23 - layer));
        for (let y = top; y <= Y1 - 4; y++) {
          if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
          const d = y - top;
          let v;
          if (d === 0) v = 2;
          else if (d <= (layer < 2 ? 3 : 2)) v = 1;
          else {
            const shade = baseTone + Math.min(0.45, d * 0.025);
            const curl = ((d > 5 && ((x + (y << 1)) % 7 === 0)) ? 0.14 : 0);
            v = bayer(x, y, Math.min(0.95, shade + curl));
          }
          g[y * S + x] = v;
        }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return twilight_cloud_sea_mono;
},
function(){
const misty_cedar_trail_mono = (() => {
  // 朝霧の針葉樹林道　12fps・48コマ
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
  // Precompute static backdrop (misty sky, distant cedars, winding trail)
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= Y1 - 4; y++) {
    const sv = (y - (Y0 + 4)) / (Y1 - Y0 - 8);
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.08 + sv * 0.74);
    }
  }
  // Distant misty cedar spires
  for (const [cx, top, w] of [[50, 38, 15], [65, 46, 13], [86, 42, 15], [103, 36, 17], [76, 51, 11]]) {
    for (let y = top; y <= 106; y++) {
      const hw = Math.round(((y - top) / 63) * w + ((y % 8 < 2) ? 2 : 0));
      for (let x = cx - hw; x <= cx + hw; x++) {
        if (x >= X0 + 4 && x <= X1 - 4) bg[y * S + x] = bayer(x, y, y < top + 28 ? 0.56 : 0.74);
      }
    }
  }
  // Winding dirt forest trail vanishing into morning mist
  for (let y = 82; y <= Y1 - 4; y++) {
    const v = (y - 82) / 48;
    const cx = 78 + Math.sin(v * 2.2) * 6.5;
    const hw = 4.5 + v * 23;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const d = Math.abs(x - cx);
      if (d <= hw) {
        const edge = d / hw;
        bg[y * S + x] = bayer(x, y, 0.14 + edge * 0.38);
      } else {
        bg[y * S + x] = ((x + (y >> 1)) % 5 === 0) ? 1 : 2;
      }
    }
  }

  // Foreground cedar tree layer (overlayed in front of mist and sunbeams)
  const fg = new Uint8Array(S * S);
  const trees = [
    { cx: 25, tw: 6, tiers: [[25, 13], [40, 19], [58, 24], [78, 28]] },
    { cx: 46, tw: 4, tiers: [[36, 13], [50, 17], [67, 19]] },
    { cx: 129, tw: 6, tiers: [[23, 15], [40, 19], [57, 25], [78, 28]] },
    { cx: 107, tw: 4, tiers: [[34, 13], [48, 17], [65, 19]] }
  ];
  for (const tr of trees) {
    for (let y = tr.tiers[0][0] + 12; y <= Y1 - 4; y++) {
      for (let x = tr.cx - (tr.tw >> 1); x < tr.cx + (tr.tw >> 1); x++) {
        if (x >= X0 + 4 && x <= X1 - 4) fg[y * S + x] = 2;
      }
    }
    for (const [ty, maxW] of tr.tiers) {
      for (let dy = 0; dy < 23; dy++) {
        const hw = Math.round((dy / 22) * maxW + ((dy % 6 >= 4) ? 2 : 0));
        const y = ty + dy;
        if (y > Y1 - 4) continue;
        for (let dx = -hw; dx <= hw; dx++) {
          const x = tr.cx + dx;
          if (x < X0 + 4 || x > X1 - 4) continue;
          if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
          const isRim = dx === -hw || dy <= 1 || (dy < 6 && dx < 0 && ((x + y) & 1) === 0);
          const tone = isRim ? 0.16 : dx < 0 ? 0.62 : 0.88;
          fg[y * S + x] = dy > 19 || dx === hw ? 2 : bayer(x, y, tone);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Drifting morning mist bands between distant trees
    const mx1 = Math.sin(ph) * 8.5;
    const mx2 = Math.cos(ph) * 10.5;
    for (let y = 64; y <= 98; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        const b1 = Math.sin((x + mx1) * 0.08) * 3.4 + 73;
        const b2 = Math.cos((x - mx2) * 0.065) * 3.2 + 88;
        const d1 = Math.abs(y - b1), d2 = Math.abs(y - b2);
        if (d1 < 4.5 && bayer(x, y, d1 / 4.5 * 0.45) === 1) g[y * S + x] = 1;
        else if (d2 < 3.8 && bayer(x, y, 0.35 + d2 / 3.8 * 0.4) === 1) g[y * S + x] = 1;
      }
    }

    // Soft diagonal morning sunbeams behind foreground trees
    const bShift = Math.sin(ph) * 4.5;
    for (let y = Y0 + 4; y <= 116; y++) {
      for (let x = 28; x <= 128; x++) {
        const rx = x - (y - 23) * 0.48 - bShift;
        const in1 = rx > 46 && rx < 59;
        const in2 = rx > 71 && rx < 82;
        if (in1 || in2) {
          const core = (rx > 50 && rx < 55) || (rx > 74 && rx < 78);
          if (core || bayer(x, y, 0.45) === 1) g[y * S + x] = 1;
        }
      }
    }

    // Foreground framing cedars
    for (let i = 0; i < S * S; i++) {
      if (fg[i]) g[i] = fg[i];
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return misty_cedar_trail_mono;
},
function(){
const desert_oasis_dusk_mono = (() => {
  // 夕暮れの砂漠オアシス　12fps・48コマ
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
  for (let y = Y0 + 4; y <= Y1 - 4; y++) {
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const sv = Math.min(1, (y - 26) / 52);
      bg[y * S + x] = bayer(x, y, 0.85 * Math.pow(1 - sv, 1.05));
    }
  }
  // Setting sun disc
  for (let y = 52; y <= 82; y++) {
    for (let x = 72; x <= 104; x++) {
      const d = Math.hypot((x - 88) / 13, (y - 67) / 12);
      if (d <= 1) bg[y * S + x] = 1;
      else if (d <= 1.25 && bayer(x, y, 0.25) === 1) bg[y * S + x] = 1;
    }
  }
  // Back dunes
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const y1 = Math.round((35 - (4.5 * Math.sin(sx * 0.08 + 0.3) + 2)) * 2.1);
    for (let y = y1; y <= 98; y++) {
      const d = y - y1;
      bg[y * S + x] = d <= 1 ? 2 : d <= 5 ? 1 : bayer(x, y, Math.min(0.75, 0.2 + d * 0.025));
    }
    const y2 = Math.round((43 + 3.5 * Math.sin((sx - 16) * 0.11)) * 2.1);
    for (let y = y2; y <= Y1 - 4; y++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const d = y - y2;
      const tone = x < 72 ? 0.22 + d * 0.01 : 0.48 + d * 0.012;
      bg[y * S + x] = d <= 1 ? 2 : d <= 4 ? 1 : bayer(x, y, Math.min(0.84, tone));
    }
    const y3 = Math.round((52 + 3.5 * Math.cos(sx * 0.08 - 0.6)) * 2.1);
    for (let y = y3; y <= Y1 - 4; y++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const d = y - y3;
      const hatch = ((x - y) % 5 === 0) ? 1 : 2;
      bg[y * S + x] = d <= 1 ? 2 : d <= 3 ? 1 : x > 86 ? (d > 6 ? hatch : bayer(x, y, 0.72)) : bayer(x, y, 0.36 + d * 0.018);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Clear oasis pool reflecting sunset ripples
    for (let y = 92; y <= 116; y++) {
      for (let x = 38; x <= 114; x++) {
        const dx = (x - 76) / 35, dy = (y - 103.5) / 11;
        if (dx * dx + dy * dy <= 1) {
          let v;
          if (dx * dx + dy * dy > 0.86) v = 2;
          else if (dy > 0.68) v = bayer(x, y, 0.78);
          else {
            const rip = Math.sin(y * 0.9 + ph * 2 + x * 0.14);
            if (Math.abs(x - 82) < 12 && rip > 0.1) v = 1;
            else if (rip > 0.65) v = 1;
            else v = bayer(x, y, dy < -0.25 ? 0.52 : 0.72);
          }
          g[y * S + x] = v;
        }
      }
    }

    // Swaying silhouetted palm trees framing the oasis
    const sway = Math.sin(ph) * 3.0;
    const palms = [[48, 99, 48, 39, -1], [105, 101, 52, 34, 1]];
    for (const [bx, by, h, fronds, dir] of palms) {
      for (let i = 0; i <= h; i++) {
        const k = i / h;
        const tx = Math.round(bx + dir * Math.sin(k * 1.3) * 8.5 + sway * k);
        const ty = by - i;
        plot(tx - 1, ty, 2); plot(tx, ty, 2); plot(tx + 1, ty, 2);
        if (i % 6 === 0) plot(tx + 1, ty, 1);
      }
      const cx = bx + dir * Math.sin(1.3) * 8.5 + sway;
      const cy = by - h;
      const angs = [-2.65, -2.05, -1.25, -0.5, 0.25, 0.9];
      for (let a = 0; a < 6; a++) {
        const ang = angs[a] + Math.sin(ph + a) * 0.09;
        const len = fronds * (a === 2 ? 0.52 : 0.62);
        for (let s = 1; s <= len; s++) {
          const fx = Math.round(cx + Math.cos(ang) * s);
          const fy = Math.round(cy + Math.sin(ang) * s * 0.58 + s * s * 0.022);
          plot(fx, fy, 2);
          plot(fx, fy + 1, 2);
          if (s > 4 && s < len - 2 && (s & 1) === 0) plot(fx, fy + 2, 2);
        }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return desert_oasis_dusk_mono;
},
function(){
const snowy_plain_twilight_mono = (() => {
  // 青い夕暮れの雪原　12fps・48コマ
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
  const glints = [];
  for (let y = Y0 + 4; y <= 84; y++) {
    const sv = (y - (Y0 + 4)) / 58;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.88 * (1 - sv * 0.86));
    }
  }
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const h1 = Math.round((38 - (2.8 * Math.sin(sx * 0.09) + 1.5 * Math.cos(sx * 0.19))) * 2.1);
    for (let y = h1; y <= 92; y++) {
      bg[y * S + x] = y === h1 ? 2 : y <= h1 + 2 ? 1 : bayer(x, y, 0.44);
    }
  }
  for (let y = 86; y <= Y1 - 4; y++) {
    const sv = (y - 86) / 44;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const drift = Math.sin(x * 0.038 + y * 0.12) * 0.14;
      bg[y * S + x] = bayer(x, y, Math.max(0.05, Math.min(0.45, 0.08 + sv * 0.28 + drift)));
      if (y < 105 && h2(x >> 1, y >> 1) > 0.96 && (x & 1) === 0 && (y & 1) === 0) glints.push([x, y]);
    }
  }
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const r1 = Math.round((50 + 3.2 * Math.sin(sx * 0.075 + 1.1)) * 2.1);
    for (let y = r1; y <= Y1 - 4; y++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const d = y - r1;
      bg[y * S + x] = d === 0 ? 2 : d <= 4 ? 1 : bayer(x, y, Math.min(0.36, 0.04 + d * 0.015));
    }
  }
  const flakes = [];
  for (let i = 0; i < 38; i++) {
    flakes.push([
      Math.floor(h2(i, 3) * 124),
      Math.floor(h2(i, 11) * 104),
      1 + (i % 2),
      i % 6 === 0
    ]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.set(bg);

    // Subtle shimmering pale snow glints
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy] = glints[i];
      if ((Math.floor(t / 4) + i) % 5 === 0) {
        plot(gx, gy, 1); plot(gx - 1, gy, 1); plot(gx + 1, gy, 1);
      }
    }

    // Diagonal powder snow blowing left-down
    for (let i = 0; i < flakes.length; i++) {
      const [bx, by, sp, big] = flakes[i];
      const fx = X0 + 4 + ((bx - Math.round(t * sp * 2.583) + 1240) % 124);
      const fy = Y0 + 4 + ((by + Math.round(t * 2.167) + 1040) % 104);
      if (fy < 74) {
        plot(fx, fy, 1);
        if (big) { plot(fx + 1, fy, 1); plot(fx, fy + 1, 1); }
      } else {
        // Ink shadow dot underneath snowflake on bright snowfield so motion reads sharply
        plot(fx, fy + 1, 2);
        plot(fx, fy, 1);
        if (big) { plot(fx + 1, fy, 1); plot(fx + 1, fy + 1, 2); }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return snowy_plain_twilight_mono;
},
function(){
const desert_starry_dunes_mono = (() => {
  // 星空と砂丘の夜　12fps・48コマ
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
  function glint(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 1); plot(cx, cy + i, 1);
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
      bg[y * S + x] = bayer(x, y, 0.99 - sv * 0.14);
    }
  }
  // Pale silver crescent moon
  for (let y = 28; y <= 56; y++) {
    for (let x = 28; x <= 56; x++) {
      if (Math.hypot(x - 40, y - 42) <= 10.6 && Math.hypot(x - 45.4, y - 39.5) > 9.6) {
        bg[y * S + x] = 1;
      }
    }
  }
  // Starlit layered sand dunes with moonlit silver crests
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const d1 = Math.round((42 - 5 * Math.sin(sx * 0.08 + 0.7)) * 2.1);
    const lit1 = Math.cos(sx * 0.08 + 0.7) > 0;
    for (let y = d1; y <= Y1 - 4; y++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const dy = y - d1;
      bg[y * S + x] = dy <= 1 ? (lit1 ? 1 : 2) : lit1 ? bayer(x, y, 0.44 + Math.min(0.4, dy * 0.02)) : bayer(x, y, 0.9);
    }
    const d2 = Math.round((49 - 6.5 * Math.sin(sx * 0.095 - 1.3)) * 2.1);
    const lit2 = Math.cos(sx * 0.095 - 1.3) > 0;
    for (let y = d2; y <= Y1 - 4; y++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const dy = y - d2;
      bg[y * S + x] = dy <= 2 ? 1 : lit2 ? bayer(x, y, 0.56 + Math.min(0.32, dy * 0.015)) : ((x + y * 2) % 9 === 0 ? 1 : 2);
    }
  }
  const stars = [];
  for (let i = 0; i < 42; i++) {
    const sx = 17 + Math.floor(h2(i, 5) * 121);
    const sy = 27 + Math.floor(h2(i, 13) * 56);
    if (Math.hypot(sx - 40, sy - 42) < 13) continue;
    stars.push([sx, sy, i % 5 === 0]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.set(bg);

    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, big] = stars[i];
      const on = (Math.floor(t / 6) + i * 3) % 6;
      if (on === 0 && big) glint(sx, sy, 2);
      else if (on < 3) plot(sx, sy, 1);
    }

    // Fine silver sand wisps drifting off dune crests
    for (let i = 0; i < 2; i++) {
      const crestX = i === 0 ? 64 : 105;
      const life = (t * 2 + i * 24) % 48;
      if (life < 32) {
        for (let k = 0; k < 5; k++) {
          const wx = crestX + Math.round(life * 0.85) + k * 2;
          const wy = (i === 0 ? 90 : 81) - Math.round(Math.sin((life + k * 2) * 0.25) * 4 + 2);
          plot(wx, wy, 1);
        }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return desert_starry_dunes_mono;
},
function(){
const campfire_night_vista_mono = (() => {
  // 焚き火と夜営の星空　12fps・48コマ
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
      bg[y * S + x] = bayer(x, y, 0.99 - sv * 0.14);
    }
  }
  // Distant jagged pine treeline silhouette
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const h = Math.round((42 - (Math.abs(Math.sin(sx * 0.43)) * 5 + Math.sin(sx * 0.13) * 2)) * 2.1);
    for (let y = h; y <= 102; y++) bg[y * S + x] = 2;
  }
  const stars = [];
  for (let i = 0; i < 28; i++) {
    stars.push([18 + Math.floor(h2(i, 9) * 119), 27 + Math.floor(h2(i, 17) * 49)]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.sin(ph * 3) * 0.5 + 0.5;
    g.set(bg);

    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      if ((Math.floor(t / 6) + i) % 4 === 0) {
        plot(sx, sy, 1); plot(sx + 1, sy, 1);
      } else if ((Math.floor(t / 6) + i) % 2 === 0) plot(sx, sy, 1);
    }

    // Dark grass ground + pulsing warm firelight bounce halo
    for (let y = 94; y <= Y1 - 4; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const d = Math.hypot((x - 78) / 1.48, y - 114);
        const rad = 22 + pulse * 5;
        let v = ((x + y) % 5 === 0 && y > 100) ? 1 : 2;
        if (d < rad * 0.55) v = 1;
        else if (d < rad) v = bayer(x, y, (d / rad - 0.35) * 0.85);
        else if (d < rad * 1.45) v = bayer(x, y, 0.72 + (d - rad) / (rad * 0.45) * 0.25);
        g[y * S + x] = v;
      }
    }

    // Hearth stones
    for (let y = 112; y <= 123; y++) {
      for (let x = 60; x <= 96; x++) {
        const d = Math.hypot((x - 78) / 17.5, (y - 117.5) / 5.5);
        if (d <= 1) g[y * S + x] = d > 0.75 ? 2 : (y < 117 ? 1 : bayer(x, y, 0.6));
      }
    }
    // Crossed logs with bright top highlight protruding cleanly outside flame base
    for (let k = -2; k <= 2; k++) {
      line(60, 114 + k, 94, 107 + k, k === -2 ? 1 : 2);
      line(60, 107 + k, 94, 114 + k, k === -2 ? 1 : 2);
    }

    // Swaying multi-layer campfire flame
    const sway = Math.sin(ph * 2);
    for (let dy = 0; dy <= 31; dy++) {
      const r = 1 - dy / 31;
      const hw = Math.max(1.2, r * 14.0 + Math.sin(dy * 0.38 + ph * 3) * 2.0);
      const cx = 78 + (1 - r) * sway * 5.0;
      const y = 111 - dy;
      for (let dx = -Math.ceil(hw + 1); dx <= Math.ceil(hw + 1); dx++) {
        const ad = Math.abs(dx) / hw;
        if (ad <= 1.08) {
          if (ad > 0.9 || dy > 28) plot(cx + dx, y, 2);
          else if (ad > 0.62 || dy > 21) plot(cx + dx, y, bayer(cx + dx, y, 0.45));
          else plot(cx + dx, y, 1);
        }
      }
    }
    // Small side flame flickers near base
    const sideLift = Math.round(Math.sin(ph * 3) * 2);
    plot(68, 101 + sideLift, 1); plot(68, 102 + sideLift, 1); plot(67, 102 + sideLift, 2);
    plot(88, 100 - sideLift, 1); plot(88, 101 - sideLift, 1); plot(89, 101 - sideLift, 2);

    // Two rising glowing sparks
    for (let i = 0; i < 2; i++) {
      const life = (t + i * 24) % 48;
      if (life < 42) {
        const sy = 84 - Math.floor((life / 47) * 44);
        const sx = 78 + Math.round(Math.sin(life * 0.35 + i * 2) * 7.5);
        plot(sx, sy, 1); plot(sx + 1, sy, 1);
        if (life < 18) { plot(sx, sy + 1, 1); plot(sx + 1, sy + 1, 1); }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return campfire_night_vista_mono;
},
function(){
const tent_view_sunrise_mono = (() => {
  // テント入口のご来光　12fps・48コマ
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
  function inTri(x, y) {
    if (y < 22 || y > 133) return false;
    const half = 10.5 + ((y - 22) / 111) * 51;
    return Math.abs(x - 78) <= half;
  }
  function inInner(x, y) {
    if (y < 39 || y > 119) return false;
    const half = 4.5 + ((y - 39) / 80) * 38;
    return Math.abs(x - 78) <= half;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 0 && x < S && y >= 0 && y < S && inInner(x, y)) g[y * S + x] = v;
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Precompute tent fabric frame and mountain ridge
  const mtn = new Int16Array(S);
  for (let x = 30; x <= 126; x++) {
    const sx = x / 2.1;
    mtn[x] = Math.round((44 - (Math.max(0, 9 - Math.abs(sx - 28) * 0.85) + Math.max(0, 7 - Math.abs(sx - 48) * 0.8))) * 2.1);
  }

  const tent = new Uint8Array(S * S);
  for (let y = 19; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      if (!inTri(x, y) || inInner(x, y)) continue;
      const half = 10.5 + ((y - 22) / 111) * 51;
      const distOut = Math.min(half - Math.abs(x - 78), y - 22, 133 - y);
      const innerH = 4.5 + ((y - 39) / 80) * 38;
      const distIn = y >= 39 && y <= 119 ? Math.abs(Math.abs(x - 78) - innerH) : 99;
      if (distOut < 3.0 || (y >= 39 && y <= 120 && distIn < 2.2)) {
        tent[y * S + x] = 2;
      } else if (y >= 121) {
        tent[y * S + x] = y <= 123 ? 1 : bayer(x, y, 0.72);
      } else if (distIn < 6.0) {
        tent[y * S + x] = bayer(x, y, 0.25);
      } else if (Math.abs(x - 78) <= 1.2 && y <= 39) {
        tent[y * S + x] = 2;
      } else {
        const cloth = Math.abs(x - 78) > half - 7 ? 0.86 : 0.62;
        const seam = ((y % 8 === 0) && (distIn < 10)) ? 0.2 : 0;
        tent[y * S + x] = bayer(x, y, cloth + seam);
      }
    }
  }
  // Outer thick ink border around tent triangle
  const tentOut = new Uint8Array(tent);
  for (let y = 19; y <= 136; y++) {
    for (let x = 14; x <= 142; x++) {
      if (tent[y * S + x]) continue;
      if (tent[y * S + x - 1] || tent[y * S + x + 1] || tent[(y - 1) * S + x] || tent[(y + 1) * S + x]) {
        tentOut[y * S + x] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const pr = Math.sin(ph) * 0.5 + 0.5;
    g.fill(0);

    // Sunrise sky & pulsing radiating sunbeams inside triangular doorway
    for (let y = 39; y <= 98; y++) {
      const sv = (y - 39) / 59;
      for (let x = 34; x <= 122; x++) {
        if (!inInner(x, y)) continue;
        let v = bayer(x, y, 0.82 * (1 - sv * 0.84));
        const dx = x - 78, dy = y - 89;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const ray = Math.sin(ang * 8 + ph * 0.4) > 0.72;
        if (d <= 11.2) v = 1;
        else if (d <= 15.8 + pr * 2.5) v = bayer(x, y, (d - 11.2) / 6 * 0.25);
        else if (ray && d < 30 + pr * 6) v = 1;
        g[y * S + x] = v;
      }
    }

    // Layered blue morning mountains
    for (let x = 34; x <= 122; x++) {
      const top = mtn[x];
      for (let y = top; y <= 119; y++) {
        if (!inInner(x, y)) continue;
        g[y * S + x] = y <= top + 1 ? 1 : bayer(x, y, x < 62 ? 0.65 : 0.86);
      }
    }

    // Drifting white morning mist ribbon tucked cleanly beneath sun disc
    const mx = Math.sin(ph) * 7.5;
    for (let y = 98; y <= 112; y++) {
      for (let x = 34; x <= 122; x++) {
        if (!inInner(x, y)) continue;
        const wave = 104 + Math.sin((x + mx) * 0.105) * 2.2;
        const d = Math.abs(y - wave);
        if (d < 3.0 && (d < 1.3 || bayer(x, y, 0.35) === 1)) g[y * S + x] = 1;
      }
    }

    // Foreground meadow sill
    for (let x = 34; x <= 122; x++) {
      const fy = Math.round(110 + Math.sin(x * 0.095) * 2.1);
      for (let y = fy; y <= 119; y++) {
        plot(x, y, y <= fy + 1 ? 1 : 2);
      }
    }

    // Composite tent canvas frame
    for (let i = 0; i < S * S; i++) {
      if (tentOut[i]) g[i] = tentOut[i];
    }

    flush();
    return canvas;
  };
})();
return tent_view_sunrise_mono;
},
function(){
const train_window_coast_mono = (() => {
  // 列車車窓の海辺風景　12fps・48コマ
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
    const x0 = Math.max(20, Math.floor(cx - rx)), x1 = Math.min(135, Math.ceil(cx + rx));
    const y0 = Math.max(28, Math.floor(cy - ry)), y1 = Math.min(84, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1) g[y * S + x] = tone === undefined ? v : bayer(x, y, tone);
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

  // Precompute rounded carriage frame with dark gasket and sill ledge
  const frameBuf = new Uint8Array(S * S);
  for (let y = 18; y <= 136; y++) {
    for (let x = 11; x <= 144; x++) {
      if (!rrect(x, y, 11, 18, 144, 136, 21)) continue;
      if (rrect(x, y, 24, 31, 131, 123, 13)) continue;
      const outBorder = !rrect(x, y, 14, 21, 141, 133, 18);
      const inGask = rrect(x, y, 20, 27, 135, 127, 16);
      if (outBorder || inGask) frameBuf[y * S + x] = 2;
      else if (y < 26 || x < 18) frameBuf[y * S + x] = 1;
      else if (y > 128 || x > 136) frameBuf[y * S + x] = bayer(x, y, 0.78);
      else frameBuf[y * S + x] = bayer(x, y, 0.25 + (y - 26) / 104 * 0.25);
    }
  }
  // Sill ledge across bottom interior
  for (let y = 123; y <= 130; y++) {
    for (let x = 18; x <= 137; x++) {
      if (!rrect(x, y, 14, 21, 141, 133, 18)) continue;
      frameBuf[y * S + x] = y === 123 || y === 130 ? 2 : y <= 125 ? 1 : bayer(x, y, 0.65);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.fill(0);

    // Coastal sky gradient (airy halftone top -> white horizon)
    for (let y = 30; y <= 84; y++) {
      const sv = (y - 30) / 54;
      for (let x = 23; x <= 132; x++) {
        g[y * S + x] = bayer(x, y, 0.42 * (1 - sv * 0.92));
      }
    }

    // Scrolling cumulus clouds (right -> left)
    const span = 136;
    const cxOff = (t / N) * span;
    for (const [bx, by, rw, rh] of [[38, 61, 27, 16], [100, 55, 23, 14], [158, 63, 28, 16]]) {
      const cx = 20 + ((bx - cxOff + span * 2) % span) - 18;
      for (const ox of [cx, cx + span, cx - span]) {
        ell(ox + 2, by + 5, rw, rh, 2, 0.36);
        ell(ox, by, rw - 2, rh - 2, 1);
        ell(ox - 8, by + 6, rw * 0.58, rh * 0.55, 1);
      }
    }

    // Ocean waves scrolling right -> left in perspective
    const wxOff = (t / N) * 102;
    for (let y = 85; y <= 124; y++) {
      const v = (y - 85) / 39;
      for (let x = 23; x <= 132; x++) {
        let val = bayer(x, y, 0.84 - v * 0.24);
        const rowH = ((y - 85) % (v < 0.35 ? 6 : 8)) < 2;
        const seg = Math.sin((x + wxOff * (0.7 + v * 1.1)) * (0.18 - v * 0.06) + y * 1.05);
        if (rowH && seg > (v < 0.4 ? 0.52 : 0.45)) val = 1;
        g[y * S + x] = val;
      }
    }

    // Sweeping diagonal glass sheen
    const sheenX = 24 + (t / N) * 160 - 22;
    for (let y = 30; y <= 124; y++) {
      const sx = Math.round(sheenX + (y - 30) * 0.4);
      if (sx >= 23 && sx <= 132 && (y & 3) < 2) {
        g[y * S + sx] = 1;
        if (sx + 2 <= 132) g[y * S + sx + 2] = 1;
        if (sx + 4 <= 132) g[y * S + sx + 4] = 1;
      }
    }

    // Composite frame
    for (let i = 0; i < S * S; i++) {
      if (frameBuf[i]) g[i] = frameBuf[i];
    }

    flush();
    return canvas;
  };
})();
return train_window_coast_mono;
}
]);
