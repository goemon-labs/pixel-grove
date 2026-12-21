window.pixelBatch("2301-mono",[
function(){
const aisparkle_mono = (() => {
  // AIスパークル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S); // 0=empty, 1=white, 2=black

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function drawStar4(cx, cy, rx, ry, pinch, flash, small) {
    const x0 = Math.max(4, Math.floor(cx - rx - 4));
    const x1 = Math.min(S - 5, Math.ceil(cx + rx + 4));
    const y0 = Math.max(4, Math.floor(cy - ry - 4));
    const y1 = Math.min(S - 5, Math.ceil(cy + ry + 4));
    const rim = small ? 2.5 : 3.0;
    const invRx = 1 / rx, invRy = 1 / ry;

    for (let y = y0; y <= y1; y++) {
      const dyRaw = (y - cy) * invRy;
      const ay = Math.abs(dyRaw);
      const ayP = Math.pow(ay, pinch);
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dxRaw = (x - cx) * invRx;
        const ax = Math.abs(dxRaw);
        const d = Math.pow(ax, pinch) + ayP;
        if (d > 1.0) continue;

        // Approximate inward distance for crisp uniform ink outline
        const eps = 0.04;
        const g1 = (Math.pow(ax + eps, pinch) + ayP - d) / eps;
        const g2 = (Math.pow(ay + eps, pinch) + Math.pow(ax, pinch) - d) / eps;
        const grad = Math.hypot(g1 / rx, g2 / ry) || 1;
        const pxDist = (1 - d) / grad;

        const botBias = (dyRaw > 0.1 || dxRaw > 0.1) ? 0.5 : 0.0;
        if (pxDist < rim + botBias) {
          mask[row + x] = 2;
          continue;
        }

        const r = Math.hypot(dxRaw, dyRaw);
        const ridge = Math.min(ax, ay);
        const gradTone = clamp(0.5 + dxRaw * 0.42 - dyRaw * 0.48, 0, 1);
        const sameSign = (dxRaw >= 0) === (dyRaw >= 0);
        const by = bayer[y & 3][x & 3];

        // Crisp 4-quadrant engraved gemstone facets (snowy white top-left, woodcut mid bottom-right)
        let density = 0;
        if (r < 0.24 + flash * 0.18) {
          density = 0;
        } else if (small) {
          // Companion stars: airy, luminous white-heavy engraving
          if (dxRaw < 0 && dyRaw < 0) density = 0;
          else if (sameSign) density = flash > 0.4 ? 1.5 : 4.2;
          else density = flash > 0.4 ? 0.5 : 2.0;
          if (pxDist < rim + 2.2 && dyRaw > 0 && dxRaw > 0) density = Math.max(density, 6.0);
        } else {
          if (dxRaw < 0 && dyRaw < 0) {
            // Lit top-left quadrant: pure white with delicate tip bevel
            density = d > 0.72 ? (1.0 - gradTone) * 2.5 : 0.2;
          } else if (dxRaw > 0 && dyRaw > 0) {
            // Deep shaded lower-right quadrant: classic woodcut diagonal lines + Bayer
            density = 6.2 + (1.0 - gradTone) * 3.8 + d * 1.4;
            if (((x - y) & 3) === 0 && pxDist > rim + 3.0) density += 2.8;
            if (pxDist < rim + 2.8) density -= 4.2; // crisp reflected edge lip
          } else if (dyRaw < 0) {
            // Upper-right quadrant: airy cyan-like halftone
            density = 1.6 + (1.0 - gradTone) * 2.8;
            if (pxDist < rim + 2.6) density = 0.0;
          } else {
            // Lower-left quadrant: rich mid-violet-like halftone
            density = 3.2 + (1.0 - gradTone) * 3.6;
            if (((x + y) & 3) === 0 && r > 0.35) density += 1.6;
          }
          // Sharp engraved axial cross divider & snowy ridge gleam
          if (ridge < 0.018 && r > 0.26 && r < 0.86) density = 14.5;
          else if (ridge < 0.085 && r < 0.82 && (dxRaw <= 0 || dyRaw <= 0)) density = 0.0;
          else if (ridge < 0.06 && r < 0.78) density = Math.min(density, 2.2);
          // Inner facet seam around bright core
          if (Math.abs(r - (0.28 + flash * 0.14)) < 0.025 && ridge > 0.08 && flash < 0.45) density = Math.max(density, 6.5);
        }

        // Dynamic twinkle flash clears core and rays to pure paper white
        if (flash > 0.3 && r < 0.36 + flash * 0.24 && ridge < 0.13 + flash * 0.08) density = 0;
        else if (flash > 0.55 && d < 0.44) density = r < 0.34 ? 0 : Math.min(density, 1.5);
        else if (flash > 0.65 && ridge < 0.095 && r < 0.90) density = 0;

        mask[row + x] = by < density ? 2 : 1;
      }
    }
  }

  function plot(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) mask[yi * S + xi] = v;
  }

  function glintCross(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, 2);
      plot(cx, cy + i, 2);
      if (Math.abs(i) <= r - 1) {
        plot(cx + i, cy - 1, 2);
        plot(cx + i, cy + 1, 2);
        plot(cx - 1, cy + i, 2);
        plot(cx + 1, cy + i, 2);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      plot(cx + i, cy, 1);
      plot(cx, cy + i, 1);
    }
    plot(cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const swell = 0.5 + 0.5 * Math.sin(u + 0.9);
    const bigFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.7)), 3);
    const bigRx = 45.5 + swell * 4.8;
    const bigRy = 48.0 + swell * 5.2;

    const s1Flash = Math.pow(Math.max(0, Math.cos(u * 2)), 2);
    const s2Flash = Math.pow(Math.max(0, -Math.cos(u * 2)), 2);
    const s1R = 18.8 + s1Flash * 4.6;
    const s2R = 12.2 + s2Flash * 4.0;

    if (bigFlash > 0.5) {
      glintCross(30, 44, 5);
      glintCross(94, 124, 4);
    }
    if (s1Flash > 0.7) {
      glintCross(136, 30, 3);
    }

    drawStar4(62.5, 87.5, bigRx, bigRy, 0.58, bigFlash, false);
    drawStar4(117.5, 51.5, s1R, s1R + 2.2, 0.56, s1Flash, true);
    drawStar4(97.5, 27.5, s2R, s2R + 1.8, 0.56, s2Flash, true);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return aisparkle_mono;
},
function(){
const aiagent_mono = (() => {
  // AIエージェント　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    return Math.hypot(x - cx, y - cy) - r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const bob = Math.round(Math.sin(u) * 2.5);
    const hBob = Math.round(Math.sin(u + 0.6) * 2.0);
    const cx = 77.5;
    const headCy = 92 + bob;

    // 1. Floating engraved elliptical halo ring above head
    const haloCy = 29 + hBob;
    const hRx = 42.5, hRy = 12.2;
    const sparkAng = u + 2.2;
    const sx = Math.cos(sparkAng), sy = Math.sin(sparkAng);
    const hy0 = Math.max(4, haloCy - 20), hy1 = Math.min(S - 5, haloCy + 20);
    for (let y = hy0; y <= hy1; y++) {
      const row = y * S;
      for (let x = 24; x <= 131; x++) {
        const dx = (x - cx) / hRx;
        const dy = (y - haloCy) / hRy;
        const ell = Math.hypot(dx, dy);
        if (ell < 0.62 || ell > 1.24) continue;
        // Crisp 2.6px outer & inner black ink contour on torus ring
        if (ell < 0.72 || ell > 1.13) {
          mask[row + x] = 2;
          continue;
        }
        const dot = (dx * sx + dy * sy) / (ell || 1);
        const oppDot = -dot;
        let density = dy > 0 ? 5.8 : 9.2;
        if (ell < 0.86 && dy > 0) density = 2.8;
        if (ell > 1.02 && dy > 0) density = 10.5;
        if (dot > 0.90) density = 0.0;
        else if (dot > 0.68) density = 1.8;
        else if (dot > 0.42) density = 4.0;
        else if (oppDot > 0.88) density = 2.2;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Side ear pods behind head
    for (const side of [-1, 1]) {
      const ex0 = side < 0 ? 15 : 124;
      const ex1 = side < 0 ? 32 : 141;
      const ey0 = headCy - 13, ey1 = headCy + 15;
      for (let y = ey0 - 1; y <= ey1 + 1; y++) {
        const row = y * S;
        for (let x = ex0 - 1; x <= ex1 + 1; x++) {
          const d = rrDist(x, y, ex0, ey0, ex1, ey1, 5.5);
          if (d > 0) continue;
          if (d > -2.8) { mask[row + x] = 2; continue; }
          let density = y < headCy - 2 ? 4.5 : (y > headCy + 7 ? 11.2 : 7.8);
          if (side < 0 && y < headCy - 4 && x < ex0 + 6) density = 0.8;
          if (x > ex0 + 4 && x < ex1 - 4 && y === headCy - 5) density = 1.5;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    // 3. Round sculpted snowy-white robot head (classic Macintosh porcelain shade)
    const rx = 50.5, ry = 42.0;
    const ry0 = headCy - 45, ry1 = headCy + 45;
    for (let y = ry0; y <= ry1; y++) {
      const row = y * S;
      for (let x = 24; x <= 131; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - headCy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        const rim = dy > 0.25 || dx > 0.25 ? 0.078 : 0.062;
        if (d > 1.0 - rim) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.48 + dy * 0.72);
        let density = 0.6;
        if (lit > 0.36) density = 0.0;
        else if (lit > 0.02) density = 1.1;
        else if (lit > -0.28) density = 3.2;
        else if (lit > -0.55) density = 5.8;
        else density = 8.4;
        // Soft reflected edge band along lower contour
        if (d > 0.85 && dy > 0.3) density += 2.6;
        // Glossy forehead pure-white oval
        const hx = (x - 55) / 13.0;
        const hy = (y - (headCy - 24)) / 6.8;
        if (hx * hx + hy * hy <= 1.0) density = 0.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 4. Recessed dark-navy rounded visor screen with crisp rim bevel
    const vx0 = 38, vx1 = 117, vy0 = headCy - 21, vy1 = headCy + 19, vr = 16.5;
    for (let y = vy0 - 3; y <= vy1 + 4; y++) {
      const row = y * S;
      for (let x = vx0 - 3; x <= vx1 + 3; x++) {
        const d = rrDist(x, y, vx0, vy0, vx1, vy1, vr);
        if (d > 2.2) continue;
        if (d > 0 && y > vy1 - 2 && Math.abs(x - cx) < 28) {
          // Crisp bright chin bevel reflection under visor
          mask[row + x] = 1;
          continue;
        }
        if (d > 0) continue;
        if (d > -3.0) { mask[row + x] = 2; continue; }
        // Subtle dark engraving visor tone with fine horizontal Mac screen texture
        let density = 14.5;
        if (y < vy0 + 8) density = 15.6;
        else if (y > vy1 - 6) density = 12.2;
        else if ((y & 1) === 0) density = 13.5;
        // Faint diagonal visor glass streak
        if (Math.abs((x - vx0) + (y - vy0) * 1.15 - 24) < 3.5 && y < vy0 + 22) density = 9.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 5. Two glowing round eyes (blink t=18..23, brighten t=24..34)
    let eyeScaleY = 1.0;
    let eyeBright = 0;
    if (t >= 18 && t <= 23) {
      const bp = Math.abs(t - 20.5) / 2.5;
      eyeScaleY = 0.22 + 0.78 * bp;
    } else if (t >= 24 && t <= 34) {
      eyeBright = Math.sin(((t - 24) / 10) * Math.PI);
    }

    const eyeY = headCy - 1;
    for (const ex of [59.5, 95.5]) {
      const erx = 11.2, ery = 11.8 * eyeScaleY;
      for (let y = vy0 + 4; y <= vy1 - 4; y++) {
        const row = y * S;
        for (let x = Math.floor(ex - 15); x <= Math.ceil(ex + 15); x++) {
          const dx = (x - ex) / erx;
          const dy = (y - eyeY) / ery;
          const d = Math.hypot(dx, dy);
          if (d > 1.32) continue;
          if (d > 1.0) {
            // Soft luminous dotted halo ring in dark visor
            if (bayer[y & 3][x & 3] < (eyeBright > 0.3 ? 10 : 5)) mask[row + x] = 1;
            continue;
          }
          if (eyeBright > 0.35 || eyeScaleY < 0.45) {
            mask[row + x] = 1;
          } else {
            // Bright white eye with delicate inner cyan-like edge stipple
            let density = d > 0.80 && dy > 0.15 ? 4.2 : 0.0;
            if (dx < -0.15 && dy < -0.15 && d < 0.65) density = 0.0;
            mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
          }
        }
      }
      // Subtle happy sparkle cross inside eye at bright peak
      if (eyeBright > 0.6) {
        for (let k = -4; k <= 4; k++) {
          if (Math.abs(k) >= 2) {
            mask[Math.round(eyeY) * S + Math.round(ex + k)] = 1;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return aiagent_mono;
},
function(){
const chatbot_mono = (() => {
  // チャットボット　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }
  function triDist(px, py, ax, ay, bx, by, cx, cy) {
    function sdist(x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1;
      const t = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy), 0, 1);
      return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
    }
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const inside = !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
    const d = Math.min(sdist(ax, ay, bx, by), sdist(bx, by, cx, cy), sdist(cx, cy, ax, ay));
    return inside ? -d : d;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const sway = Math.sin(u) * 4.2;
    const bob = Math.round(Math.sin(u * 2) * 1.4);
    const bx0 = 18, by0 = 25 + bob, bx1 = 136, by1 = 110 + bob, br = 25;
    const tipX = 33 + sway, tipY = 135 + bob;

    // 1. Speech bubble body union swaying tail using exact signed distance
    const yMax = Math.ceil(tipY + 2);
    for (let y = by0 - 1; y <= yMax; y++) {
      const row = y * S;
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const dBox = rrDist(x, y, bx0, by0, bx1, by1, br);
        const dTail = triDist(x, y, 36, by1 - 12, 66, by1 - 12, tipX, tipY);
        const d = Math.min(dBox, dTail);
        if (d > 0) continue;
        const rim = y > by1 - 6 ? 3.4 : 2.8;
        if (d > -rim) { mask[row + x] = 2; continue; }

        // Engraved vivid blue 3D speech bubble (mid Bayer + bright top bevel ribbon)
        let density = 7.4;
        if (y <= by0 + 8) density = 2.6;
        if (y >= by0 + 4 && y <= by0 + 7 && x >= bx0 + 26 && x <= bx1 - 30) density = 0.0;
        if (x <= bx0 + 6 && y < by1 - 16) density = Math.min(density, 2.5);
        if (y >= by1 - 11 && dTail > 0) density = 11.8;
        else if (y >= by1 - 14 && y < by1 - 11 && x >= bx0 + 20 && x <= bx1 - 20 && dTail > 0) density = 1.6;
        if (x >= bx1 - 7 && y > by0 + 18) density = 11.2;
        // Tail shade
        if (dTail < 0 && y >= by1 - 6) {
          density = y > tipY - 9 ? 11.6 : (x < 43 + sway * 0.4 ? 3.2 : 8.2);
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Top mini antenna stub on bot face
    const antCx = 77;
    for (let y = 33 + bob; y <= 44 + bob; y++) {
      const row = y * S;
      for (let x = antCx - 4; x <= antCx + 4; x++) {
        const d = Math.hypot(x - antCx, y - (36 + bob));
        if (y <= 38 + bob) {
          if (d > 4.2) continue;
          mask[row + x] = d > 2.3 ? 2 : 1;
        } else {
          if (Math.abs(x - antCx) > 2.8) continue;
          mask[row + x] = Math.abs(x - antCx) > 1.2 ? 2 : 1;
        }
      }
    }

    // 3. Cute snowy-white rounded electronic bot face floating inside bubble
    const fx0 = 39, fy0 = 42 + bob, fx1 = 115, fy1 = 94 + bob, fr = 16;
    for (let y = fy0 - 4; y <= fy1 + 4; y++) {
      const row = y * S;
      for (let x = fx0 - 4; x <= fx1 + 4; x++) {
        const d = rrDist(x, y, fx0, fy0, fx1, fy1, fr);
        if (d > 3.0) continue;
        if (d > -2.8) { mask[row + x] = 2; continue; }
        let density = 0.2;
        if (y <= fy0 + 6 && x <= fx1 - 12) density = 0.0;
        else if (y >= fy1 - 6) density = 4.5;
        else if (y >= fy1 - 10 || x >= fx1 - 5) density = 2.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 4. Recessed dark electronic visor bar
    const vx0 = 48, vy0 = 50 + bob, vx1 = 106, vy1 = 72 + bob;
    for (let y = vy0; y <= vy1; y++) {
      const row = y * S;
      for (let x = vx0; x <= vx1; x++) {
        const d = rrDist(x, y, vx0, vy0, vx1, vy1, 7);
        if (d > 0) continue;
        mask[row + x] = (d > -1.8 || (y & 1) === 1 || bayer[y & 3][x & 3] < 14.5) ? 2 : 1;
      }
    }

    // Two bright white digital eyes inside visor (blink t=38..41)
    const eyeBlink = (t >= 38 && t <= 41);
    for (const ex of [62, 92]) {
      const ey = 61 + bob;
      for (let dy = -6; dy <= 6; dy++) {
        if (eyeBlink && Math.abs(dy) > 1) continue;
        const row = (ey + dy) * S;
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx, dy) <= 5.4) mask[row + ex + dx] = 1;
        }
      }
    }

    // 5. Three mouth typing dots: light left -> center -> right, then clear
    const phase = (t + 14) % N;
    const dotXs = [60, 77, 94];
    const dotY = 83 + bob;
    for (let i = 0; i < 3; i++) {
      const start = i * 9;
      const lit = phase >= start && phase < 36;
      const peak = phase >= start && phase < start + 6;
      const rOut = peak ? 6.2 : 5.4;
      for (let dy = -7; dy <= 7; dy++) {
        const row = (dotY + dy) * S;
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rOut) continue;
          if (!lit) {
            // Unlit dot: engraved mid-grey circle
            mask[row + dotXs[i] + dx] = bayer[(dotY + dy) & 3][(dotXs[i] + dx) & 3] < (d > 3.6 ? 13 : 6.5) ? 2 : 1;
          } else if (peak) {
            // Peak active dot: bold crisp black ring with luminous white center
            mask[row + dotXs[i] + dx] = d > 3.6 ? 2 : 1;
          } else {
            // Lit steady dot: solid crisp dark-ink engraved dot with tiny white glint
            const glint = dx <= -1 && dy <= -1 && d < 2.2;
            mask[row + dotXs[i] + dx] = glint ? 1 : 2;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chatbot_mono;
},
function(){
const promptbox_mono = (() => {
  // プロンプト入力　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static dark-navy rounded input bar & inner recessed field
  const x0 = 12, y0 = 41, x1 = 143, y1 = 113, rOut = 23;
  const ix0 = 21, iy0 = 50, ix1 = 134, iy1 = 102, rIn = 16;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, rOut);
      if (d > 0) continue;
      if (d > -3.2) { base[row + x] = 2; continue; }
      const dIn = rrDist(x, y, ix0, iy0, ix1, iy1, rIn);
      if (dIn <= 0) {
        if (dIn > -2.8) { base[row + x] = 2; continue; }
        // Dark recessed prompt field (rich Mac ink tone with subtle faint grid texture)
        let density = 14.2;
        if (y <= iy0 + 5 || x <= ix0 + 4) density = 15.8;
        else if ((y & 3) === 0 && (x & 3) === 2) density = 12.6;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      } else {
        // Chunky dark-navy outer bezel with crisp white top chamfer & bottom lip
        let density = 10.6;
        if (y <= y0 + 8 && d > -9) density = 2.6;
        if (y >= y0 + 4 && y <= y0 + 7 && x >= x0 + 24 && x <= x1 - 30) density = 0.0;
        if (x <= x0 + 7 && y < y1 - 14) density = 4.5;
        if (y >= y1 - 9) density = 14.6;
        else if (y >= y1 - 12 && x >= x0 + 22 && x <= x1 - 22) density = 3.2;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  // Faint placeholder baseline rule inside field (clear gap around I-beam caret)
  for (let x = 80; x <= 91; x++) {
    base[76 * S + x] = 1;
    base[77 * S + x] = (x & 1) === 0 ? 1 : 2;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.set(base);

    // 1. Left glowing 4-point sparkle star inside dark prompt field
    const stPulse = 0.5 + 0.5 * Math.sin(u * 2 + 0.5);
    const stCx = 42.5, stCy = 76.0;
    const stR = 15.2 + stPulse * 2.8;
    for (let y = 56; y <= 96; y++) {
      const row = y * S;
      for (let x = 23; x <= 62; x++) {
        const dx = Math.abs(x - stCx) / stR;
        const dy = Math.abs(y - stCy) / (stR + 1.4);
        const d = Math.pow(dx, 0.58) + Math.pow(dy, 0.58);
        if (d > 1.0) continue;
        const dist = Math.hypot(dx, dy);
        // Pure white glowing sparkle with subtle hatched lower-right facet
        let density = 0.0;
        if (x > stCx + 1 && y > stCy + 1 && dist > 0.34 + stPulse * 0.14) density = 4.2;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Blinking white vertical I-beam text caret
    const caretOn = (t < 17) || (t >= 25 && t < 41);
    const caretDim = (t === 16 || t === 40);
    if (caretOn) {
      const cx = 71;
      for (let y = 59; y <= 92; y++) {
        const row = y * S;
        const col = caretDim && (y & 1) ? 2 : 1;
        mask[row + cx] = col;
        mask[row + cx + 1] = col;
        mask[row + cx + 2] = col;
        mask[row + cx + 3] = col;
      }
      // Crisp serif ticks top & bottom
      for (let dx = -3; dx <= 6; dx++) {
        mask[59 * S + cx + dx] = 1;
        mask[60 * S + cx + dx] = caretDim ? 2 : 1;
        mask[91 * S + cx + dx] = caretDim ? 2 : 1;
        mask[92 * S + cx + dx] = 1;
      }
    }

    // 3. Right chunky send button with bouncing right arrow
    let pushX = 0;
    let btnFlash = false;
    if (t >= 10 && t <= 19) {
      const p = Math.sin(((t - 10) / 9) * Math.PI);
      pushX = Math.round(p * 5.2);
      btnFlash = p > 0.45;
    }
    const bx0 = 96, by0 = 55, bx1 = 129, by1 = 97, br = 10;
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      const row = y * S;
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const d = rrDist(x, y, bx0, by0, bx1, by1, br);
        if (d > 1.8) continue;
        if (d > -2.5) { mask[row + x] = 2; continue; }
        let density = btnFlash ? 2.5 : 6.8;
        if (y <= by0 + 5) density = btnFlash ? 0.0 : 1.5;
        else if (y >= by1 - 6) density = btnFlash ? 6.0 : 11.4;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Crisp bold white right-pointing arrow inside send button
    const ax = 104 + pushX;
    const ay = 76;
    for (let x = ax; x <= ax + 13; x++) {
      for (let dy = -3; dy <= 3; dy++) {
        if (x <= 126) mask[(ay + dy) * S + x] = (dy === 3 || dy === -3) ? 2 : 1;
      }
    }
    for (let k = 0; k <= 10; k++) {
      const px = ax + 7 + (10 - k);
      for (let tOff = -4; tOff <= 0; tOff++) {
        const tx = px + tOff;
        if (tx >= bx0 + 3 && tx <= bx1 - 2) {
          mask[(ay - k) * S + tx] = 1;
          mask[(ay + k) * S + tx] = 1;
        }
      }
    }
    // Dark outline shadow pixel under arrowhead edge for razor pop
    for (let k = 0; k <= 11; k++) {
      const px = ax + 8 + (10 - k);
      if (px <= bx1 - 2) mask[(ay + k + 1) * S + px] = 2;
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return promptbox_mono;
},
function(){
const workflowbranch_mono = (() => {
  // ワークフロー分岐　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function sampleBranch(u, topSign) {
    if (u <= 0.42) {
      return [39 + (u / 0.42) * 37, 77];
    }
    const p = (u - 0.42) / 0.58;
    const x0 = 76, y0 = 77;
    const x1 = 94, y1 = 77;
    const x2 = 92, y2 = 77 + topSign * 38;
    const x3 = 117, y3 = 77 + topSign * 38;
    const ip = 1 - p;
    return [
      ip * ip * ip * x0 + 3 * ip * ip * p * x1 + 3 * ip * p * p * x2 + p * p * p * x3,
      ip * ip * ip * y0 + 3 * ip * ip * p * y1 + 3 * ip * p * p * y2 + p * p * p * y3
    ];
  }

  // Precompute static pipe silhouette & green engraved texture
  const pipeDist = new Float32Array(S * S).fill(99);
  const pipeDy = new Float32Array(S * S);
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 160; i++) {
      const [px, py] = sampleBranch(i / 160, sgn);
      for (let y = Math.floor(py - 11); y <= Math.ceil(py + 11); y++) {
        for (let x = Math.floor(px - 11); x <= Math.ceil(px + 11); x++) {
          const d = Math.hypot(x - px, y - py);
          const idx = y * S + x;
          if (d < pipeDist[idx]) { pipeDist[idx] = d; pipeDy[idx] = y - py; }
        }
      }
    }
  }
  // Small junction collar at split (75, 77)
  for (let y = 64; y <= 90; y++) {
    for (let x = 62; x <= 88; x++) {
      const d = Math.hypot(x - 75, y - 77) * 0.72;
      const idx = y * S + x;
      if (d < pipeDist[idx]) { pipeDist[idx] = d; pipeDy[idx] = (y - 77) * 0.75; }
    }
  }

  function stampNode(cx, cy, rad, isGreen, glow) {
    const x0 = Math.floor(cx - rad - 1), x1 = Math.ceil(cx + rad + 1);
    const y0 = Math.floor(cy - rad - 1), y1 = Math.ceil(cy + rad + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const rim = dy > 0.2 || dx > 0.2 ? 0.145 : 0.125;
        if (d > 1.0 - rim) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let density;
        if (isGreen) {
          // Green nodes: airy lighter diagonal-striped engraving
          density = 4.2;
          if (lit > 0.42) density = 0.0;
          else if (lit > 0.12) density = 2.0;
          else if (lit < -0.35) density = 8.4;
          else if (((x - y) & 3) === 0) density = 6.2;
        } else {
          // Blue node: classic denser smooth Bayer sphere
          density = 8.4;
          if (lit > 0.45) density = 1.2;
          else if (lit > 0.14) density = 4.8;
          else if (lit < -0.32) density = 12.2;
        }
        if (d > 0.78 && dy > 0.15) density = Math.max(density, 11.4);
        if (glow > 0.25) {
          if (d < 0.38 + glow * 0.28) density = 0.0;
          else if (d < 0.72) density = Math.min(density, 1.5);
          else density = Math.min(density, 5.2);
        } else if (Math.hypot(dx + rad * 0.28, dy + rad * 0.30) < rad * 0.22) {
          density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    mask.fill(0);

    // 1. Draw green branch pipes
    const rPipe = 9.8;
    for (let i = 0; i < S * S; i++) {
      const d = pipeDist[i];
      if (d > rPipe) continue;
      const x = i % S, y = (i / S) | 0;
      if (d > rPipe - 2.8) { mask[i] = 2; continue; }
      const dy = pipeDy[i];
      let density = 4.4;
      if (dy < -3.0) density = 0.0;
      else if (dy < -1.0) density = 2.0;
      else if (dy > 3.2) density = 9.6;
      else if (((x - y) & 3) === 0) density = 6.2;
      mask[i] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }

    // 2. Traveling white pulse packet gliding stem -> splits both ways
    let leftGlow = 0, rightGlow = 0;
    if (p < 0.16) leftGlow = 1 - p / 0.16;
    if (p >= 0.70 && p < 0.96) rightGlow = Math.sin(((p - 0.70) / 0.26) * Math.PI);

    if (p >= 0.04 && p <= 0.76) {
      const u = Math.min(1, (p - 0.04) / 0.70);
      const signs = u > 0.42 ? [-1, 1] : [-1];
      for (const sgn of signs) {
        for (let lag = 13; lag >= 0; lag--) {
          const lu = Math.max(0, u - lag * 0.015);
          const [px, py] = sampleBranch(lu, sgn);
          const r = lag < 4 ? 6.2 : lag < 8 ? 4.8 : 3.4;
          for (let y = Math.floor(py - r - 2); y <= Math.ceil(py + r + 2); y++) {
            const row = y * S;
            for (let x = Math.floor(px - r - 2); x <= Math.ceil(px + r + 2); x++) {
              const dist = Math.hypot(x - px, y - py);
              if (pipeDist[row + x] <= rPipe - 1.2) {
                if (lag < 5 && dist <= r + 1.5 && dist > r - 0.6) mask[row + x] = 2;
                else if (dist <= r) mask[row + x] = 1;
              }
            }
          }
        }
      }
    }

    // 3. Expanding engraved sparkle burst ring around both right nodes upon arrival
    if (rightGlow > 0.35) {
      for (const cy of [39, 115]) {
        const rr = 23 + (1 - rightGlow) * 7.5;
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const rx = Math.round(119 + Math.cos(ang) * rr);
          const ry = Math.round(cy + Math.sin(ang) * rr);
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) <= 2) {
                const xx = rx + dx, yy = ry + dy;
                if (xx >= 5 && xx < S - 5 && yy >= 5 && yy < S - 5) {
                  mask[yy * S + xx] = (dx === 0 && dy === 0) ? 1 : 2;
                }
              }
            }
          }
        }
      }
    }

    stampNode(35.5, 77, 22.0, false, leftGlow);
    stampNode(119, 39, 19.0, true, rightGlow);
    stampNode(119, 115, 19.0, true, rightGlow);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return workflowbranch_mono;
},
function(){
const workflowloop_mono = (() => {
  // 自動ループ処理　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function topArc(u) {
    const ang = Math.PI + u * Math.PI;
    return [77 + Math.cos(ang) * 43.5, 63 + Math.sin(ang) * 34.5];
  }
  function botArc(u) {
    const ang = u * Math.PI;
    return [77 + Math.cos(ang) * 43.5, 91 + Math.sin(ang) * 34.5];
  }

  // Precompute static arcs + triangular arrowheads SDF
  const arcDist = new Float32Array(S * S).fill(99);
  const arcDy = new Float32Array(S * S);
  function addArc(fn) {
    for (let i = 0; i <= 110; i++) {
      const [px, py] = fn((i / 110) * 0.84);
      for (let y = Math.floor(py - 12); y <= Math.ceil(py + 12); y++) {
        for (let x = Math.floor(px - 12); x <= Math.ceil(px + 12); x++) {
          const d = Math.hypot(x - px, y - py);
          const idx = y * S + x;
          if (d < arcDist[idx]) { arcDist[idx] = d; arcDy[idx] = y - py; }
        }
      }
    }
    const tip = fn(0.955), prev = fn(0.745);
    const vx = tip[0] - prev[0], vy = tip[1] - prev[1];
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
    const cxA = (tip[0] + prev[0]) * 0.5, cyA = (tip[1] + prev[1]) * 0.5;
    for (let y = Math.floor(cyA - 28); y <= Math.ceil(cyA + 28); y++) {
      for (let x = Math.floor(cxA - 28); x <= Math.ceil(cxA + 28); x++) {
        const along = (x - prev[0]) * ux + (y - prev[1]) * uy;
        const perp = (x - prev[0]) * nx + (y - prev[1]) * ny;
        if (along >= 0 && along <= len) {
          const hw = (1 - along / len) * 15.2;
          const margin = hw - Math.abs(perp);
          if (margin >= 0) {
            const backDist = Math.min(along, (len - along) * 0.72);
            const eff = 9.5 - Math.min(margin, backDist);
            const idx = y * S + x;
            if (eff < arcDist[idx]) { arcDist[idx] = eff; arcDy[idx] = perp * 0.5; }
          }
        }
      }
    }
  }
  addArc(topArc);
  addArc(botArc);

  function stampNode(cx, cy, rad, glow) {
    for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        if (d > 1.0 - (dy > 0.2 ? 0.14 : 0.12)) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let density = 7.6;
        if (lit > 0.48) density = 0.0;
        else if (lit > 0.14) density = 3.6;
        else if (lit < -0.32) density = 12.2;
        if (d > 0.78 && dy > 0.18) density = 11.8;
        if (glow > 0.2) {
          if (d < 0.38 + glow * 0.24) density = 0.0;
          else if (d < 0.72) density = Math.min(density, 1.5);
          else density = Math.min(density, 5.0);
        } else if (Math.hypot(dx + 6.4, dy + 6.8) < 4.8) {
          density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    mask.fill(0);

    const rArc = 9.5;
    for (let i = 0; i < S * S; i++) {
      const d = arcDist[i];
      if (d > rArc) continue;
      const x = i % S, y = (i / S) | 0;
      if (d > rArc - 2.6) { mask[i] = 2; continue; }
      const dy = arcDy[i];
      let density = dy < -2.4 ? 1.2 : (dy > 2.8 ? 11.4 : 6.4);
      mask[i] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }

    // Continuous white comet bead racing clockwise along arcs
    for (let lag = 15; lag >= 0; lag--) {
      const lp = (p - lag * 0.012 + 1) % 1;
      const [px, py] = lp < 0.5 ? topArc(lp * 2) : botArc((lp - 0.5) * 2);
      const r = lag < 4 ? 6.4 : lag < 9 ? 4.8 : 3.4;
      for (let y = Math.floor(py - r - 2); y <= Math.ceil(py + r + 2); y++) {
        const row = y * S;
        for (let x = Math.floor(px - r - 2); x <= Math.ceil(px + r + 2); x++) {
          const dist = Math.hypot(x - px, y - py);
          if (arcDist[row + x] <= rArc - 1.2) {
            if (lag < 5 && dist <= r + 1.4 && dist > r - 0.5) mask[row + x] = 2;
            else if (dist <= r) mask[row + x] = 1;
          }
        }
      }
    }

    const dRight = Math.min(Math.abs(p - 0.5), 1 - Math.abs(p - 0.5));
    const dLeft = Math.min(p, 1 - p);
    const rightGlow = dRight < 0.14 ? 1 - dRight / 0.14 : 0;
    const leftGlow = dLeft < 0.14 ? 1 - dLeft / 0.14 : 0;

    stampNode(33.5, 77, 21.2, leftGlow);
    stampNode(120.5, 77, 21.2, rightGlow);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return workflowloop_mono;
},
function(){
const apiconnect_mono = (() => {
  // API接続　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function fillBox(x0, y0, x1, y1, fn) {
    const ix0 = Math.max(4, Math.floor(x0)), ix1 = Math.min(S - 5, Math.ceil(x1));
    const iy0 = Math.max(4, Math.floor(y0)), iy1 = Math.min(S - 5, Math.ceil(y1));
    for (let y = iy0; y <= iy1; y++) {
      const row = y * S;
      for (let x = ix0; x <= ix1; x++) {
        mask[row + x] = fn(x, y);
      }
    }
  }

  function rayBurst(cx, cy, dir) {
    // Crisp ink-outlined electric starburst spark ray shooting up/down
    for (let k = -6; k <= 6; k++) {
      const y = cy + k;
      if (y < 6 || y >= S - 6) continue;
      for (let dx = -2; dx <= 2; dx++) {
        const edge = Math.abs(dx) === 2 || Math.abs(k) === 6;
        mask[y * S + cx + dx] = edge ? 2 : 1;
      }
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 10; i++) {
        const px = Math.round(cx + s * (10 + i * 0.7));
        const py = Math.round(cy + dir * (-5 + i * 0.7));
        if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const d = Math.abs(ox) + Math.abs(oy);
            if (d <= 2) mask[(py + oy) * S + (px + ox)] = d >= 2 ? 2 : 1;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    mask.fill(0);

    let gap = 0, spark = 0;
    if (p < 0.30) gap = 9;
    else if (p < 0.42) gap = Math.round(9 * (1 - (p - 0.30) / 0.12));
    else if (p < 0.72) {
      gap = 0;
      if (p < 0.62) spark = Math.sin(((p - 0.42) / 0.20) * Math.PI);
    } else {
      gap = Math.round(9 * Math.min(1, (p - 0.72) / 0.18));
    }

    const midX = 76, cy = 78;

    // 1. Left blue plug + cord (denser smooth Bayer mid-tone)
    const px1 = midX - gap - 4;
    const px0 = px1 - 37;
    const cordL0 = Math.max(14, px0 - 17);
    fillBox(cordL0, cy - 9, px0 + 2, cy + 9, (x, y) => {
      if (y <= cy - 7 || y >= cy + 7 || x <= cordL0 + 2) return 2;
      const density = y <= cy - 3 ? 1.5 : (y >= cy + 3 ? 11.8 : 7.8);
      return bayer[y & 3][x & 3] < density ? 2 : 1;
    });
    for (let y = cy - 27; y <= cy + 27; y++) {
      const row = y * S;
      for (let x = px0 - 1; x <= px1; x++) {
        const d = rrDist(x, y, px0, cy - 26, px1 + 12, cy + 26, 16);
        if (d > 0) continue;
        if (d > -3.0) { mask[row + x] = 2; continue; }
        let density = 8.4;
        if (y <= cy - 19) density = 2.0;
        if (y >= cy - 22 && y <= cy - 18 && x >= px0 + 10 && x <= px1 - 5) density = 0.0;
        if (y >= cy + 16) density = 12.2;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Silver prong plate & two prongs
    fillBox(px1, cy - 26, px1 + 6, cy + 26, (x, y) => {
      if (x === px1 || x >= px1 + 5 || y <= cy - 24 || y >= cy + 24) return 2;
      return y < cy - 8 ? 1 : (y > cy + 12 ? (bayer[y & 3][x & 3] < 8 ? 2 : 1) : 1);
    });
    const prongLen = gap > 0 ? 12 : 4;
    for (const py of [cy - 14, cy + 7]) {
      fillBox(px1 + 5, py, px1 + 6 + prongLen, py + 8, (x, y) => {
        if (y === py || y >= py + 7 || x >= px1 + 5 + prongLen) return 2;
        return y <= py + 3 ? 1 : (bayer[y & 3][x & 3] < 9 ? 2 : 1);
      });
    }

    // 2. Right green socket + cord (lighter airy diagonal engraving)
    const sx0 = midX + gap + 6;
    const sx1 = sx0 + 37;
    const cordR1 = Math.min(S - 15, sx1 + 16);
    fillBox(sx1 - 2, cy - 9, cordR1, cy + 9, (x, y) => {
      if (y <= cy - 7 || y >= cy + 7 || x >= cordR1 - 2) return 2;
      let density = y <= cy - 3 ? 0.5 : (y >= cy + 3 ? 9.6 : 4.2);
      if (((x - y) & 3) === 0 && y > cy - 3 && y < cy + 3) density += 2.2;
      return bayer[y & 3][x & 3] < density ? 2 : 1;
    });
    for (let y = cy - 29; y <= cy + 29; y++) {
      const row = y * S;
      for (let x = sx0; x <= sx1 + 1; x++) {
        const d = rrDist(x, y, sx0 - 12, cy - 28, sx1, cy + 28, 16);
        if (d > 0) continue;
        if (d > -3.0) { mask[row + x] = 2; continue; }
        let density = 4.2;
        if (((x - y) & 3) === 0) density = 6.2;
        if (y <= cy - 20) density = 0.0;
        if (y >= cy + 18) density = 9.8;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Silver collar trim + dark prong slots when open
    fillBox(sx0 - 5, cy - 28, sx0 + 1, cy + 28, (x, y) => {
      if (x <= sx0 - 4 || x >= sx0 + 1 || y <= cy - 26 || y >= cy + 26) return 2;
      return y < cy - 8 ? 1 : (y > cy + 12 ? (bayer[y & 3][x & 3] < 8 ? 2 : 1) : 1);
    });
    if (gap > 0) {
      fillBox(sx0 - 3, cy - 14, sx0 + 2, cy - 6, () => 2);
      fillBox(sx0 - 3, cy + 7, sx0 + 2, cy + 15, () => 2);
    }

    // 3. Snap seam glow & vertical starburst sparks at exact contact
    if (gap === 0 && spark > 0.1) {
      fillBox(midX - 2, cy - 29, midX + 3, cy + 29, (x, y) => {
        if (x === midX - 2 || x === midX + 3) return 2;
        return 1;
      });
      const dist = 37 + Math.round((1 - spark) * 11);
      rayBurst(midX, cy - dist, -1);
      rayBurst(midX, cy + dist, 1);
    } else if (gap > 0) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 3) {
            mask[(cy + dy) * S + (midX + dx)] = (dx === 0 && dy === 0) ? 1 : 2;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return apiconnect_mono;
},
function(){
const pluginmodule_mono = (() => {
  // プラグイン拡張　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function sparkleRay(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      const a = cx + i, b = cy + i;
      if (a >= 5 && a < S - 5) mask[cy * S + a] = 2;
      if (b >= 5 && b < S - 5) mask[b * S + cx] = 2;
    }
    for (let i = -r + 1; i <= r - 1; i++) {
      mask[cy * S + cx + i] = 1;
      mask[(cy + i) * S + cx] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    mask.fill(0);

    let gap = 0, ledGlow = 0;
    if (p < 0.24) gap = 11;
    else if (p < 0.38) gap = Math.round(11 * (1 - (p - 0.24) / 0.14));
    else if (p < 0.72) {
      gap = 0;
      ledGlow = Math.sin(((p - 0.38) / 0.34) * Math.PI);
    } else {
      gap = Math.round(11 * Math.min(1, (p - 0.72) / 0.18));
    }

    const cy = 89;
    const y0 = 51, y1 = 127;

    // 1. Small top connection status LED dome & compact pedestal
    const lampCx = 78, lampCy = 40;
    for (let y = 45; y <= 54; y++) {
      for (let x = 67; x <= 89; x++) {
        mask[y * S + x] = (x <= 69 || x >= 87) ? 2 : (x < 74 ? 1 : (bayer[y & 3][x & 3] < 10 ? 2 : 1));
      }
    }
    for (let y = 26; y <= 48; y++) {
      const row = y * S;
      for (let x = 64; x <= 92; x++) {
        const dx = (x - lampCx) / 12.2, dy = (y - lampCy) / 12.0;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.78) { mask[row + x] = 2; continue; }
        if (ledGlow > 0.2) {
          mask[row + x] = (dy > 0.45 && bayer[y & 3][x & 3] < 4) ? 2 : 1;
        } else {
          const density = (dx < -0.2 && dy < -0.2) ? 1.5 : 11.4;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }
    if (ledGlow > 0.4) {
      sparkleRay(56, 30, 5);
      sparkleRay(100, 30, 5);
      sparkleRay(78, 18, 4);
    }

    // 2. Right green female puzzle block with circular left notch (airy diagonal engraving)
    const gx0 = 75 + Math.ceil(gap * 0.5);
    const gx1 = gx0 + 53;
    const notchCx = gx0 + 5.8;
    const notchR = 17.2;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = gx0; x <= gx1; x++) {
        const dBox = rrDist(x, y, gx0, y0, gx1, y1, 11.5);
        if (dBox > 0) continue;
        const dNotch = Math.hypot(x - notchCx, y - cy);
        if (dNotch < notchR && x < gx0 + 22) continue;
        const rim = (dBox > -2.8) || (dNotch < notchR + 2.8 && x < gx0 + 23);
        if (rim) { mask[row + x] = 2; continue; }
        let density = 4.2;
        if (((x - y) & 3) === 0) density = 6.2;
        if (y <= y0 + 8) density = 0.0;
        else if (y >= y1 - 8 || x >= gx1 - 6) density = 9.8;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 3. Left blue male puzzle block with right circular knob (smooth rich Bayer mid-tone)
    const bx1 = 71 - Math.floor(gap * 0.5);
    const bx0 = bx1 - 48;
    const tabCx = bx1 + 8.2;
    const tabR = 14.4;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1 + 25; x++) {
        const dBody = rrDist(x, y, bx0, y0, bx1, y1, 11.5);
        const inNeck = x >= bx1 - 4 && x <= bx1 + 5 && Math.abs(y - cy) <= 8.2;
        const dKnob = Math.hypot(x - tabCx, y - cy) - tabR;
        const inShape = dBody <= 0 || inNeck || dKnob <= 0;
        if (!inShape) continue;

        const onOuterBody = dBody <= 0 && dBody > -2.8 && !inNeck && dKnob > 0;
        const onOuterKnob = dKnob <= 0 && dKnob > -2.8 && !inNeck;
        const onOuterNeck = inNeck && Math.abs(y - cy) > 5.4 && dBody > 0 && dKnob > 0;
        const onSeam = gap === 0 && (
          (dBody <= 0 && x >= bx1 - 2 && Math.abs(y - cy) > 9.5) ||
          (dKnob <= 0 && dKnob > -2.6 && x > bx1 + 3)
        );
        if (onOuterBody || onOuterKnob || onOuterNeck || onSeam) {
          mask[row + x] = 2;
          continue;
        }
        let density = 8.4;
        if (dBody <= 0) {
          if (y <= y0 + 8) density = 1.6;
          if (y >= y0 + 4 && y <= y0 + 7 && x >= bx0 + 10 && x <= bx1 - 8) density = 0.0;
          if (x <= bx0 + 5 && y < y1 - 12) density = 2.6;
          if (y >= y1 - 8) density = 12.2;
        } else {
          const lit = -((x - tabCx) * 0.4 + (y - cy) * 0.7) / tabR;
          density = lit > 0.42 ? 0.8 : lit > 0.12 ? 4.4 : lit < -0.35 ? 12.0 : 8.2;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pluginmodule_mono;
},
function(){
const toolbridge_mono = (() => {
  // ツール連携　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function arcPt(u) {
    return [46 + u * 64, 61 - Math.pow(Math.sin(u * Math.PI), 0.72) * 32.0];
  }

  // Precompute static bridge arc SDF
  const arcDist = new Float32Array(S * S).fill(99);
  const arcDy = new Float32Array(S * S);
  for (let i = 0; i <= 110; i++) {
    const [px, py] = arcPt(i / 110);
    for (let y = Math.floor(py - 9); y <= Math.ceil(py + 9); y++) {
      for (let x = Math.floor(px - 9); x <= Math.ceil(px + 9); x++) {
        const d = Math.hypot(x - px, y - py);
        const idx = y * S + x;
        if (d < arcDist[idx]) { arcDist[idx] = d; arcDy[idx] = y - py; }
      }
    }
  }

  // Precompute static right green angled spanner wrench mask
  const wrench = new Uint8Array(S * S);
  const wCx = 110, wCy = 96;
  const ca = Math.cos(0.72), sa = Math.sin(0.72);
  for (let y = wCy - 40; y <= wCy + 40; y++) {
    const row = y * S;
    for (let x = wCx - 38; x <= wCx + 38; x++) {
      const rx = x - wCx, ry = y - wCy;
      const lx = rx * ca - ry * sa;
      const ly = rx * sa + ry * ca;
      const dShaft = Math.max(Math.abs(ly) - 8.6, Math.max(-23 - lx, lx - 27));
      const dEnd = Math.hypot(lx - 26.5, ly) - 10.0;
      const dHead = Math.hypot(lx + 21.8, ly) - 19.2;
      const dJaw = Math.max(lx + 23.0, Math.abs(ly) - 7.6);
      const dJawBase = Math.hypot(lx + 24.0, ly) - 7.6;
      const dOuter = Math.min(dShaft, dEnd, dHead);
      const dCut = Math.min(dJaw, dJawBase);
      const d = Math.max(dOuter, -dCut);
      if (d > 0) continue;
      if (d > -2.8) { wrench[row + x] = 2; continue; }
      // Green spanner: airy diagonal engraving with recessed dark handle groove
      let density = 4.2;
      if (((x - y) & 3) === 0) density = 6.2;
      if (ly < -3.2) density = 0.4;
      else if (ly > 5.2) density = 9.8;
      if (dShaft < 0 && Math.abs(ly) <= 2.2 && lx > -9 && lx < 18) density = 12.2;
      wrench[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  function drawGear(cx, cy, ang) {
    const outerR = 31.8, innerR = 22.8, holeR = 9.8;
    for (let y = Math.floor(cy - 34); y <= Math.ceil(cy + 34); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - 34); x <= Math.ceil(cx + 34); x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < holeR || r > outerR) continue;
        const a = Math.atan2(dy, dx) + ang;
        const wave = Math.cos(a * 8);
        const toothR = wave > 0.08 ? outerR : innerR;
        if (r > toothR) continue;
        const edgeAng = Math.abs(wave - 0.08) < 0.22 && r > innerR - 1.5;
        if (r > toothR - 2.8 || r < holeR + 2.8 || edgeAng) {
          mask[row + x] = 2;
          continue;
        }
        const lit = -(dx * 0.48 + dy * 0.72) / outerR;
        let density = 8.2;
        if (lit > 0.42) density = 0.8;
        else if (lit > 0.12) density = 4.6;
        else if (lit < -0.32) density = 12.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    // 1. Connecting bright cyan-white arc bridge above gear & wrench
    for (let i = 0; i < S * S; i++) {
      const d = arcDist[i];
      if (d > 7.4) continue;
      if (d > 4.8) { mask[i] = 2; continue; }
      const x = i % S, y = (i / S) | 0;
      const density = arcDy[i] < 0 ? 0.5 : 5.2;
      mask[i] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
    // Small circular anchor pins at arc ends
    for (const endU of [0, 1]) {
      const [ax, ay] = arcPt(endU);
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 8.6) continue;
          mask[Math.round(ay + dy) * S + Math.round(ax + dx)] = d > 6.0 ? 2 : (dy < 0 ? 1 : 2);
        }
      }
    }
    // Traveling bright white bead gliding back and forth along arc
    const beadU = 0.5 + 0.45 * Math.sin(u);
    const dir = Math.cos(u) >= 0 ? -1 : 1;
    for (let lag = 7; lag >= 0; lag--) {
      const lu = Math.max(0.02, Math.min(0.98, beadU + dir * lag * 0.022));
      const [px, py] = arcPt(lu);
      const r = lag < 3 ? 6.6 : 4.2;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 1.8 && lag < 3 && d > r - 0.5) mask[Math.round(py + dy) * S + Math.round(px + dx)] = 2;
          else if (d <= r) mask[Math.round(py + dy) * S + Math.round(px + dx)] = 1;
        }
      }
    }

    // 2. Rotating blue gear
    drawGear(46, 96, Math.sin(u) * 0.45);

    // 3. Static green wrench
    for (let i = 0; i < S * S; i++) {
      if (wrench[i]) mask[i] = wrench[i];
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toolbridge_mono;
},
function(){
const eventhook_mono = (() => {
  // イベント通知連携　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function polyDist(px, py, pts) {
    let inside = false, dMin = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
      const d = distSeg(px, py, xj, yj, xi, yi);
      if (d < dMin) dMin = d;
    }
    return inside ? -dMin : dMin;
  }

  const boltPts = [
    [50.5, 32], [69, 32], [55, 69], [78, 69], [37, 124], [50.5, 85], [30, 85]
  ];
  const dotPos = [[124, 39], [131, 78], [124, 117]];
  const dotStarts = [0.16, 0.28, 0.40];

  // Precompute ring mask & bolt mask
  const rCx = 54, rCy = 78, rOut = 36.2, rIn = 23.0;
  const ringBase = new Uint8Array(S * S);
  for (let y = 39; y <= 117; y++) {
    const row = y * S;
    for (let x = 15; x <= 93; x++) {
      const dx = x - rCx, dy = y - rCy;
      const r = Math.hypot(dx, dy);
      if (r < rIn || r > rOut) continue;
      if (r < rIn + 2.6 || r > rOut - 2.6) { ringBase[row + x] = 2; continue; }
      const lit = -(dx * 0.45 + dy * 0.72) / rOut;
      let density = lit > 0.44 ? 0.6 : lit > 0.12 ? 4.4 : lit < -0.35 ? 12.2 : 8.2;
      if (r > rOut - 4.4 && dy > 0) density = 11.8;
      ringBase[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  const boltDist = new Float32Array(S * S).fill(99);
  for (let y = 28; y <= 128; y++) {
    const row = y * S;
    for (let x = 26; x <= 82; x++) {
      boltDist[row + x] = polyDist(x, y, boltPts);
    }
  }

  function drawWire(x0, y0, x1, y1, lit) {
    const xMin = Math.floor(Math.min(x0, x1) - 6), xMax = Math.ceil(Math.max(x0, x1) + 6);
    const yMin = Math.floor(Math.min(y0, y1) - 6), yMax = Math.ceil(Math.max(y0, y1) + 6);
    for (let y = yMin; y <= yMax; y++) {
      const row = y * S;
      for (let x = xMin; x <= xMax; x++) {
        const d = distSeg(x, y, x0, y0, x1, y1);
        if (d > 5.4) continue;
        if (d > 3.0) mask[row + x] = 2;
        else mask[row + x] = lit ? 1 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 8) % N) / N;
    mask.fill(0);

    const boltFlash = p < 0.25 ? Math.sin((p / 0.25) * Math.PI) : 0;

    // 1. Three fan-out wires
    for (let i = 0; i < 3; i++) {
      const lit = p >= dotStarts[i] && p < 0.78;
      drawWire(78, 78, dotPos[i][0], dotPos[i][1], lit);
    }

    // 2. Central blue ring
    for (let i = 0; i < S * S; i++) if (ringBase[i]) mask[i] = ringBase[i];

    // 3. Golden lightning bolt piercing straight through ring with sharp ink separation rim
    for (let y = 29; y <= 127; y++) {
      const row = y * S;
      for (let x = 27; x <= 81; x++) {
        const d = boltDist[row + x];
        if (d > 2.6) continue;
        if (d > -2.4) { mask[row + x] = 2; continue; }
        let density = 1.6;
        if (boltFlash > 0.55) density = 0.0;
        else if (boltFlash > 0.25 && y < 64) density = 0.0;
        else if (y > 90 || x > 66) density = 5.4;
        else if (x < 48 && y > 70) density = 4.2;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 4. Lower-right ring arc crosses in front of lower lightning waist (3D thread effect)
    for (let y = 89; y <= 116; y++) {
      const row = y * S;
      for (let x = 50; x <= 91; x++) {
        const dx = x - rCx, dy = y - rCy;
        const r = Math.hypot(dx, dy);
        if (dx > 0 && dy > 14 && r >= rIn && r <= rOut) {
          mask[row + x] = ringBase[row + x];
        }
      }
    }

    // 5. Three right circular output dots lighting top -> middle -> bottom
    for (let i = 0; i < 3; i++) {
      const [dxC, dyC] = dotPos[i];
      const st = dotStarts[i];
      const lit = p >= st && p < 0.78;
      const peak = p >= st && p < st + 0.14;
      const rDot = peak ? 14.5 : 13.0;
      for (let dy = -15; dy <= 15; dy++) {
        const row = (dyC + dy) * S;
        for (let dx = -15; dx <= 15; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rDot) continue;
          if (d > rDot - 2.6) { mask[row + dxC + dx] = 2; continue; }
          if (peak) {
            mask[row + dxC + dx] = 1;
          } else if (lit) {
            mask[row + dxC + dx] = (d < 7.5 || bayer[(dyC + dy) & 3][(dxC + dx) & 3] < 3.0) ? 1 : 2;
          } else {
            const density = dy < -3.5 ? 2.5 : (dy > 5.0 ? 11.8 : 8.2);
            mask[row + dxC + dx] = bayer[(dyC + dy) & 3][(dxC + dx) & 3] < density ? 2 : 1;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eventhook_mono;
}
]);
