window.pixelBatch("3961-iso",[
function(){
const empanada_pie_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [46, 22, 16],      // 1 warm dark brown outline
    [136, 62, 22],     // 2 deep baked fold / bottom
    [186, 98, 34],     // 3 golden brown shade
    [224, 142, 56],    // 4 baked amber main
    [244, 186, 92],    // 5 warm golden light
    [255, 224, 152],   // 6 egg-wash highlight
    [255, 248, 220],   // 7 crisp specular glint
    [228, 236, 246],   // 8 steam cool edge
    [255, 255, 255],   // 9 steam pure white
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 46;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawEmpanada(cu, cv, ch, R, yaw, brightShift) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    // 3D half-moon dome resting flat on ground with rope-braided outer arc
    for (let lv = -R - 2; lv <= R * 0.45; lv += 0.45) {
      for (let lu = -R - 2; lu <= R + 2; lu += 0.45) {
        const nu = lu / R, nv = lv / R;
        const r = Math.hypot(nu, nv);
        const ang = Math.atan2(nv, nu);
        const crimp = nv < 0.08 ? 0.08 * Math.sin(ang * 13) : 0;
        const limit = 1.0 + crimp;
        if (nv > 0.14 || r > limit) continue;
        // Smooth puffed belly height, flatter along crimped rim
        const isRim = r > 0.72 && nv < 0.08;
        const domeFrac = isRim ? 0.18 + 0.12 * Math.sin(ang * 13) : Math.max(0.22, Math.sqrt(Math.max(0, 1 - (r / 0.78) * (r / 0.78) * 0.85)));
        const maxH = domeFrac * R * 0.72;
        const u = cu + lu * cs - lv * sn;
        const v = cv + lu * sn + lv * cs;

        // Top surface
        let c;
        if (isRim) {
          const twist = Math.sin(ang * 13 + r * 8);
          c = twist > 0.35 ? 5 : twist > -0.25 ? 4 : twist > -0.65 ? 3 : 2;
          if (r > limit - 0.08) c = twist > 0 ? 3 : 2;
          if (nu < -0.2 && nv < -0.3 && twist > 0.45) c = 6;
        } else {
          const light = -nu * 0.45 - nv * 0.45 + domeFrac * 0.35 + brightShift;
          c = light > 0.85 ? 6 : light > 0.55 ? 5 : light > 0.25 ? 4 : light > 0.0 ? 3 : 2;
          if (((Math.round(lu * 3) + Math.round(lv * 7)) & 31) === 0 && c >= 4) c = 3;
        }
        isoPx(u, v, ch + maxH, c);

        // Straight folded back-edge / perimeter vertical wall for crisp 3D thickness
        const nearEdge = nv > 0.14 - 0.5 || r > limit - 0.08;
        if (nearEdge) {
          const wallC = lu > R * 0.2 ? 2 : nv > 0.05 ? 3 : 2;
          for (let h = 0; h < maxH; h += 0.48) {
            isoPx(u, v, ch + h, h < 1.2 ? 2 : wallC);
          }
        }
      }
    }
    // Glossy egg-wash specular spot on upper-left dome
    const su = cu - R * 0.22 * cs + R * 0.25 * sn;
    const sv = cv - R * 0.22 * sn - R * 0.25 * cs;
    const sh = ch + R * 0.68;
    isoPx(su, sv, sh, 7); isoPx(su + 0.8, sv, sh, 7); isoPx(su + 1.6, sv, sh, 6);
    isoPx(su - 0.6, sv + 0.7, sh, 7); isoPx(su + 0.2, sv + 0.7, sh, 6);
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // Back-left empanada resting on ground
    drawEmpanada(-10, -5, 0, 17, -0.42, -0.05);
    // Front-right hero empanada overlapping at angle
    drawEmpanada(7, 9, 0, 18.5, 0.35, 0.08);

    // Blinking warm egg-wash gleam
    if (Math.sin(ph) > 0.45) {
      isoPx(3, 5, 13.2, 7); isoPx(4, 5, 13.2, 7); isoPx(4, 6, 13.0, 7);
      isoPx(-13, -8, 12.2, 7);
    }

    // Two gentle thin white steam wisps curling upward
    const steamCfg = [
      { bx: 30, by: 27, off: 0, h: 12 },
      { bx: 50, by: 36, off: 2.2, h: 13 },
    ];
    for (const s of steamCfg) {
      for (let i = 0; i < s.h; i++) {
        const prog = ((t / N) + s.off * 0.17 + i / 20) % 1;
        const y = Math.round(s.by - i);
        const x = Math.round(s.bx + Math.sin(prog * Math.PI * 2 + i * 0.55) * 1.8);
        if (y < 8) continue;
        if (i < s.h - 2) {
          fpx(x, y, i > s.h - 5 ? 8 : 9);
          if (i % 3 === 1) fpx(x + 1, y, 8);
        } else if ((t + i) % 3 === 0) {
          fpx(x, y, 8);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return empanada_pie_iso;
},
function(){
const eggs_benedict_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [44, 22, 18],      // 1 outline
    [138, 72, 28],     // 2 muffin crust deep
    [194, 122, 56],    // 3 muffin golden brown
    [232, 182, 114],   // 4 muffin crumb pale
    [184, 72, 86],     // 5 ham deep shade
    [232, 124, 134],   // 6 ham rosy pink
    [252, 182, 182],   // 7 ham highlight
    [214, 222, 236],   // 8 poached egg shade
    [255, 255, 255],   // 9 egg pure white / shine
    [198, 124, 18],    // 10 hollandaise deep amber
    [244, 178, 36],    // 11 hollandaise rich gold
    [255, 222, 88],    // 12 hollandaise bright yellow
    [255, 246, 174],   // 13 sauce glossy glint
    [34, 116, 48],     // 14 herb deep green
    [82, 184, 68],     // 15 herb bright green
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 54;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const jiggleU = Math.sin(ph) * 0.85;
    const jiggleH = Math.sin(ph * 2) * 0.7;
    const shineAng = -2.2 + (t / N) * 3.0;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Thick cylindrical English muffin bottom
    const mR = 20.5, mH = 12;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const u = Math.cos(a) * mR, v = Math.sin(a) * mR;
      const sx = u - v;
      for (let h = 0; h <= mH; h += 0.45) {
        let c = sx > 6 || h < 2.2 ? 2 : sx < -10 ? 4 : 3;
        if (((Math.round(a * 28) + Math.round(h * 3)) & 15) === 0 && h > 2) c = 2;
        if (((Math.round(a * 17) + Math.round(h * 5)) & 31) === 0 && h > 3) c = 4;
        isoPx(u, v, h, c);
      }
    }
    for (let v = -mR; v <= mR; v += 0.45) {
      for (let u = -mR; u <= mR; u += 0.45) {
        const d = Math.hypot(u, v) / mR;
        if (d <= 1.0) isoPx(u, v, mH, d > 0.88 ? 2 : u + v < -4 ? 4 : 3);
      }
    }

    // 2. Folded rosy-pink ham slice draping past muffin edge
    const hR = 22.0, hamH = mH + 3.2;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const wave = 1.6 * Math.sin(a * 3 + 0.4);
      const u = Math.cos(a) * hR, v = Math.sin(a) * hR;
      const sx = u - v;
      const drop = Math.max(0.8, 3.0 + wave);
      for (let h = hamH - drop; h <= hamH; h += 0.45) {
        isoPx(u, v, h, h < hamH - drop + 1.0 || sx > 7 ? 5 : sx < -9 ? 7 : 6);
      }
    }
    for (let v = -hR; v <= hR; v += 0.45) {
      for (let u = -hR; u <= hR; u += 0.45) {
        const d = Math.hypot(u, v) / hR;
        if (d <= 1.0) isoPx(u, v, hamH, d > 0.9 && u + v > 0 ? 5 : u - v < -8 ? 7 : 6);
      }
    }

    // 3. Plump white poached egg dome jiggling softly on top (solid watertight grid)
    const eR = 17.5, eBase = hamH + 0.5 + jiggleH, eTop = 14.2;
    for (let v = -eR; v <= eR; v += 0.42) {
      for (let u = -eR; u <= eR; u += 0.42) {
        const rF = Math.hypot(u, v) / eR;
        if (rF > 1.0) continue;
        const dh = Math.sqrt(Math.max(0, 1 - rF * rF)) * eTop;
        const sx = u - v;
        let c = 9;
        if (rF > 0.80 && (sx > 2 || u + v > 2)) c = 8;
        if (dh < 4.5 && sx > 5) c = 8;
        isoPx(jiggleU + u, v, eBase + dh, c);
      }
    }

    // 4. Glossy golden hollandaise sauce blanketing upper dome with organic drips
    for (let v = -eR - 0.8; v <= eR + 0.8; v += 0.42) {
      for (let u = -eR - 0.8; u <= eR + 0.8; u += 0.42) {
        const a = Math.atan2(v, u);
        const drip = 0.16 * Math.sin(a * 5 + 0.5) + (Math.abs(Math.sin(a * 2)) > 0.88 ? 0.18 : 0);
        const maxRF = 0.72 + drip;
        const rF = Math.hypot(u, v) / (eR + 0.6);
        if (rF > maxRF) continue;
        const dh = Math.sqrt(Math.max(0, 1 - Math.min(1, rF * rF * 0.96))) * (eTop + 1.0);
        const sx = u - v;
        let c = 11;
        if (rF > maxRF - 0.11 || sx > 9) c = 10;
        else if (sx < -3 && u + v < 2) c = 12;
        if (Math.abs(a - shineAng) < 0.25 && rF > 0.15 && rF < 0.55) c = 13;
        isoPx(jiggleU + u, v, eBase + dh + 0.6, c);
      }
    }

    // Crisp glossy white specular dot on crown
    for (const [du, dv] of [[-5, -4], [-4, -4], [-3, -4], [-6, -3], [-5, -3]]) {
      const rF = Math.hypot(du, dv) / (eR + 0.6);
      const dh = Math.sqrt(Math.max(0, 1 - rF * rF)) * (eTop + 1.0);
      isoPx(jiggleU + du, dv, eBase + dh + 1.1, du === -3 ? 13 : 9);
    }

    // 5. Vibrant green chopped chives & pepper flecks
    const herbs = [
      [-4, -3], [-2, -5], [2, -4], [4, -1], [-1, 3], [5, 2],
      [-7, 1], [1, -1], [-3, 5], [3, 5],
    ];
    herbs.forEach(([hu, hv], i) => {
      const rF = Math.hypot(hu, hv) / (eR + 0.6);
      const dh = Math.sqrt(Math.max(0, 1 - rF * rF)) * (eTop + 1.0);
      isoPx(jiggleU + hu, hv, eBase + dh + 1.15, i % 2 === 0 ? 15 : 14);
      isoPx(jiggleU + hu + 0.7, hv, eBase + dh + 1.15, i % 2 === 0 ? 15 : 14);
    });
    isoPx(jiggleU - 1, -2, eBase + eTop + 1.5, 1);
    isoPx(jiggleU + 4, 3, eBase + eTop - 0.1, 1);

    flush();
    return canvas;
  };
})();
return eggs_benedict_iso;
},
function(){
const acai_bowl_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 20, 44],      // 1 deep plum outline
    [255, 255, 255],   // 2 white bowl / glint
    [224, 228, 240],   // 3 bowl soft shade
    [176, 186, 208],   // 4 bowl deep shade / foot
    [68, 26, 98],      // 5 acai deep violet
    [112, 46, 146],    // 6 acai rich purple
    [156, 82, 186],    // 7 acai highlight
    [250, 232, 178],   // 8 banana cream
    [214, 178, 108],   // 9 banana rim/seeds
    [198, 28, 52],     // 10 strawberry deep red
    [244, 68, 84],     // 11 strawberry vivid red
    [255, 198, 202],   // 12 strawberry inner flesh
    [36, 52, 128],     // 13 blueberry dark
    [76, 112, 206],    // 14 blueberry glossy blue
    [172, 112, 34],    // 15 granola amber shade
    [232, 176, 68],    // 16 granola golden crunch
    [218, 238, 255],   // 17 cool mist
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 52;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawDisc(cu, cv, ch, r, th, fn) {
    for (let v = -r; v <= r; v += 0.45) {
      for (let u = -r; u <= r; u += 0.45) {
        const d = Math.hypot(u, v) / r;
        if (d <= 1.0) isoPx(cu + u, cv + v, ch + th, fn("top", u, v, d));
      }
    }
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      const u = Math.cos(a) * r, v = Math.sin(a) * r;
      for (let h = 0; h < th; h += 0.5) isoPx(cu + u, cv + v, ch + h, fn("side", u, v, 1));
    }
  }

  function drawBerry(cu, cv, ch, r, spark) {
    for (let dh = -r; dh <= r; dh += 0.48) {
      for (let dv = -r; dv <= r; dv += 0.48) {
        for (let du = -r; du <= r; du += 0.48) {
          const d = Math.hypot(du, dv, dh);
          if (d > r || d < r - 1.1) continue;
          let c = dh > 0.4 && du < 0.2 ? 14 : 13;
          if (spark && dh > 0.8 && du < -0.4) c = 2;
          isoPx(cu + du, cv + dv, ch + dh, c);
        }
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. White ceramic curved bowl with foot ring
    const topR = 22.5, footR = 11.5, hBowl = 16.5;
    for (let h = 0; h <= hBowl; h += 0.42) {
      const k = h / hBowl;
      const r = h < 2.5 ? footR : footR + (topR - footR) * Math.sqrt(Math.max(0, (k - 0.1) / 0.9));
      for (let a = 0; a < Math.PI * 2; a += 0.024) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const sx = u - v;
        let c = 2;
        if (h < 2.5 || sx > r * 0.65) c = 4;
        else if (sx > r * 0.22 || h < 5.5) c = 3;
        isoPx(u, v, h, c);
      }
    }
    // White bowl thick rim ring
    for (let v = -topR; v <= topR; v += 0.45) {
      for (let u = -topR; u <= topR; u += 0.45) {
        const d = Math.hypot(u, v);
        if (d <= topR && d >= topR - 3.0) {
          isoPx(u, v, hBowl, u - v > 8 && u + v > 0 ? 3 : 2);
        }
      }
    }

    // 2. Deep purple acai smoothie pool inside
    const poolR = topR - 2.9;
    const hPool = hBowl - 0.6;
    for (let v = -poolR; v <= poolR; v += 0.45) {
      for (let u = -poolR; u <= poolR; u += 0.45) {
        const d = Math.hypot(u, v) / poolR;
        if (d > 1.0) continue;
        let c = 6;
        if (d > 0.80 && u + v < -2) c = 5;
        else if (d < 0.48 && u + v > 2) c = 7;
        else if (u - v < -5 && u + v < 0) c = 7;
        isoPx(u, v, hPool, c);
      }
    }

    // 3. Golden toasted granola clusters (left arc)
    for (const [gu, gv] of [[-12, 2], [-8, -6], [-11, 9], [-5, 11], [-6, 3]]) {
      drawDisc(gu, gv, hPool, 3.0, 2.2, (f, lu, lv) => f === "side" || lu + lv > 1.2 ? 15 : (lu < -1 && lv < -1 ? 8 : 16));
    }

    // 4. Creamy banana slices (right arc)
    for (const [bu, bv] of [[8, -9], [12, -1], [10, 7]]) {
      drawDisc(bu, bv, hPool, 4.4, 2.0, (f, lu, lv, d) => {
        if (f === "side" || d > 0.74) return 9;
        if ((Math.abs(lu) < 1.2 && Math.abs(lv) < 1.2)) return 9;
        return 8;
      });
    }

    // 5. Vivid sliced red strawberries (center arc)
    for (const [su, sv] of [[-1, 5], [4, 1], [-1, -5]]) {
      drawDisc(su, sv, hPool + 0.3, 4.1, 2.1, (f, lu, lv, d) => {
        if (f === "side" || (d > 0.75 && lu + lv > 0)) return 10;
        if (d < 0.42) return 12;
        if (lu < -1.2 && lv < -1.2) return 2;
        return 11;
      });
    }

    // 6. Glossy blueberries tucked cleanly
    const sp = Math.floor(t / 12) % 3;
    drawBerry(-5, -10, hPool + 1.8, 2.4, sp === 0);
    drawBerry(3, -12, hPool + 1.8, 2.4, sp === 1);
    drawBerry(4, 11, hPool + 1.8, 2.4, sp === 2);
    drawBerry(0, 13, hPool + 1.8, 2.3, sp === 0);

    // Sparkling glint pixel on fruit
    if (t % 16 < 6) {
      const pts = [[41, 31], [52, 33], [29, 32]];
      const [sx, sy] = pts[Math.floor(t / 16) % 3];
      fpx(sx, sy, 2); fpx(sx - 1, sy, 17); fpx(sx + 1, sy, 17);
      fpx(sx, sy - 1, 17); fpx(sx, sy + 1, 17);
    }

    // Gentle cool mist wisps drifting upward
    for (let i = 0; i < 2; i++) {
      const u = ((t / N) + i * 0.5) % 1;
      const my = Math.round(25 - u * 12);
      const mx = Math.round(31 + i * 18 + Math.sin(ph + i * 2.5) * 2.5);
      fpx(mx, my, 17);
      fpx(mx + 1, my, 2);
      if (u < 0.7) fpx(mx - 1, my + 1, 17);
    }

    flush();
    return canvas;
  };
})();
return acai_bowl_iso;
},
function(){
const poke_bowl_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [34, 24, 36],      // 1 outline
    [255, 255, 255],   // 2 white bowl / rice / glint
    [224, 230, 240],   // 3 bowl shade
    [172, 184, 204],   // 4 bowl deep shade
    [244, 128, 62],    // 5 salmon orange
    [255, 178, 126],   // 6 salmon marbling / light
    [194, 72, 34],     // 7 salmon deep shade
    [164, 26, 46],     // 8 tuna deep ruby
    [226, 52, 68],     // 9 tuna vivid red
    [255, 124, 128],   // 10 tuna highlight
    [94, 166, 58],     // 11 avocado left shade
    [162, 222, 86],    // 12 avocado creamy top
    [62, 128, 42],     // 13 edamame / avocado right dark
    [248, 234, 186],   // 14 sesame seed cream
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 52;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function drawPokeCube(u0, v0, h0, sz, cTop, cLeft, cRight, cLine, sheenPos) {
    const st = 0.45;
    for (let u = 0; u <= sz; u += st) {
      for (let v = 0; v <= sz; v += st) {
        let c = cTop;
        if (cLine && (Math.round(u + v) % 3 === 0)) c = cLine;
        const sx = CX + (u0 + u) - (v0 + v);
        if (Math.abs(sx - sheenPos) <= 1.8 && v < sz * 0.7) c = 2;
        isoPx(u0 + u, v0 + v, h0 + sz, c);
      }
      for (let h = 0; h <= sz; h += st) {
        isoPx(u0 + u, v0 + sz, h0 + h, cLeft);
      }
    }
    for (let v = 0; v <= sz; v += st) {
      for (let h = 0; h <= sz; h += st) {
        isoPx(u0 + sz, v0 + v, h0 + h, cRight);
      }
    }
  }

  function drawBean(cu, cv, ch) {
    for (let dh = -1.6; dh <= 1.6; dh += 0.45) {
      for (let dv = -2.2; dv <= 2.2; dv += 0.45) {
        for (let du = -2.8; du <= 2.8; du += 0.45) {
          if ((du * du) / 7.8 + (dv * dv) / 4.8 + (dh * dh) / 2.6 <= 1.0) {
            isoPx(cu + du, cv + dv, ch + dh, dh > 0.6 ? 12 : du - dv > 0.8 ? 13 : 11);
          }
        }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = 18 + (t / N) * 44;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Wide shallow white ceramic bowl
    const topR = 23.0, footR = 13.0, hBowl = 14.5;
    for (let h = 0; h <= hBowl; h += 0.42) {
      const k = h / hBowl;
      const r = h < 2.2 ? footR : footR + (topR - footR) * Math.sqrt(Math.max(0, (k - 0.1) / 0.9));
      for (let a = 0; a < Math.PI * 2; a += 0.024) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const sx = u - v;
        isoPx(u, v, h, h < 2.2 || sx > r * 0.65 ? 4 : sx > r * 0.2 || h < 5 ? 3 : 2);
      }
    }
    for (let v = -topR; v <= topR; v += 0.45) {
      for (let u = -topR; u <= topR; u += 0.45) {
        const d = Math.hypot(u, v);
        if (d <= topR && d >= topR - 2.6) {
          isoPx(u, v, hBowl, u - v > 8 && u + v > 0 ? 3 : 2);
        }
      }
    }

    // 2. Fluffy white sushi rice bed
    const riceR = topR - 2.4, hRice = hBowl - 0.5;
    for (let v = -riceR; v <= riceR; v += 0.45) {
      for (let u = -riceR; u <= riceR; u += 0.45) {
        if (u * u + v * v <= riceR * riceR) {
          isoPx(u, v, hRice + (1 - (u * u + v * v) / (riceR * riceR)) * 1.4, ((Math.round(u * 3) + Math.round(v * 5)) & 7) === 0 ? 3 : 2);
        }
      }
    }

    // 3. True 3D isometric diced poke cubes!
    // Avocado cubes (right side)
    drawPokeCube(4, -12, hRice, 6.2, 12, 11, 13, 0, -99);
    drawPokeCube(9, -4, hRice, 6.2, 12, 11, 13, 0, -99);
    drawPokeCube(2, -3, hRice + 1.0, 6.0, 12, 11, 13, 0, -99);

    // Orange marbled salmon cubes (left-back side)
    drawPokeCube(-13, -7, hRice, 6.4, 5, 5, 7, 6, sheenPos);
    drawPokeCube(-14, 1, hRice, 6.2, 5, 5, 7, 6, sheenPos);
    drawPokeCube(-6, -11, hRice + 0.8, 6.4, 5, 5, 7, 6, sheenPos);
    drawPokeCube(-6, -3, hRice + 1.2, 6.4, 5, 5, 7, 6, sheenPos);

    // Deep ruby-red tuna cubes (center & front)
    drawPokeCube(-6, 5, hRice + 0.4, 6.2, 9, 9, 8, 10, sheenPos);
    drawPokeCube(2, 5, hRice + 0.5, 6.2, 9, 9, 8, 10, sheenPos);
    drawPokeCube(-1, -1, hRice + 1.6, 6.2, 9, 9, 8, 10, sheenPos);

    // 4. Plump bright green edamame beans along front edge
    drawBean(-11, 11, hRice + 1.8);
    drawBean(-4, 14, hRice + 1.8);
    drawBean(4, 14, hRice + 1.8);
    drawBean(11, 9, hRice + 1.8);
    drawBean(13, 3, hRice + 1.8);

    // 5. Toasted white sesame seeds dotted across fish & avocado
    for (const [su, sv] of [[-10, -4], [-3, -8], [1, 2], [-3, 8], [7, -9], [12, -1], [5, 8], [-11, 4]]) {
      isoPx(su, sv, hRice + 8.0, 14);
    }

    flush();
    return canvas;
  };
})();
return poke_bowl_iso;
},
function(){
const banh_mi_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [42, 22, 16],      // 1 outline
    [136, 68, 24],     // 2 crust deep brown
    [194, 114, 44],    // 3 crust golden amber
    [234, 174, 88],    // 4 crust light crisp
    [255, 224, 148],   // 5 crust highlight / glint
    [118, 42, 22],     // 6 roast pork deep
    [176, 76, 42],     // 7 roast pork glazed
    [244, 122, 42],    // 8 pickled carrot orange
    [248, 244, 232],   // 9 pickled daikon white
    [42, 118, 38],     // 10 cilantro/cucumber deep
    [82, 176, 56],     // 11 herb bright green
    [146, 222, 92],    // 12 cucumber pale highlight
    [255, 252, 232],   // 13 glossy shine
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 46;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sway = Math.sin((t / N) * Math.PI * 2) * 1.1;
    const shineV = -22 + (t / N) * 44;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 3D crusty baguette running diagonally along v (+v front-left -> -v back-right)
    const len = 27.5;
    for (let v = -len; v <= len; v += 0.42) {
      const tap = Math.sqrt(Math.max(0.08, 1 - (v / (len + 0.5)) * (v / (len + 0.5))));
      const rad = 10.5 * tap;
      // Lower baguette bun half (bowl cradling fillings)
      for (let a = 0; a <= Math.PI; a += 0.045) {
        const u = Math.cos(a) * rad;
        const h = 7.0 - Math.sin(a) * rad * 0.65;
        let c = 3;
        if (a < 0.7 || h < 2.2) c = 2;
        else if (a > 2.2) c = 4;
        isoPx(u, v, h, c);
      }
      // Upper crispy baguette dome hinged back slightly toward -u
      for (let a = 0.05; a <= Math.PI - 0.05; a += 0.045) {
        const u = -3.8 - Math.cos(a) * rad * 0.85;
        const h = 11.2 + Math.sin(a) * rad * 0.82;
        let c = 4;
        if (Math.sin(a) > 0.78 && Math.cos(a) > -0.2) c = 5;
        else if (Math.cos(a) < -0.55) c = 3;
        if (Math.abs(v - shineV) <= 2.2 && h > 13.5 && u < -2) c = 13;
        // Diagonal baguette score slash marks
        const s1 = Math.abs((v + 12) + u * 0.9) < 1.05;
        const s2 = Math.abs(v + u * 0.9) < 1.05;
        const s3 = Math.abs((v - 12) + u * 0.9) < 1.05;
        if ((s1 || s2 || s3) && a > 0.45 && a < 2.6) c = 2;
        isoPx(u, v, h, c);
      }
    }

    // Overflowing savory fillings along the open front-right slit (+u side)
    // Glazed roast pork slices
    for (let v = -19; v <= 19; v += 0.48) {
      if (Math.abs(Math.round(v)) % 6 === 5) continue;
      for (let u = -1.5; u <= 6.2; u += 0.5) {
        for (let h = 6.2; h <= 10.6; h += 0.55) {
          isoPx(u, v, h, u > 4.2 || h < 7.6 ? 6 : 7);
        }
      }
    }

    // Crisp overlapping green cucumber rounds peeking out
    for (const cv of [-14, -4, 6, 15]) {
      for (let dv = -4.2; dv <= 4.2; dv += 0.45) {
        for (let dh = -3.8; dh <= 3.8; dh += 0.45) {
          const d = dv * dv + dh * dh;
          if (d <= 16.5) {
            isoPx(4.8, cv + dv, 10.2 + dh, d > 11.5 ? 10 : 12);
          }
        }
      }
    }

    // Vibrant orange carrot & white daikon julienne pickles
    for (let v = -17; v <= 17; v += 2.6) {
      for (let k = -3.0; k <= 3.5; k += 0.48) {
        const h = 10.5 + Math.sin(v * 0.6) * 1.4 + k * 0.65;
        const u = 5.4 + (k > 0 ? 1.0 : 0.0);
        isoPx(u, v + k * 0.4, h, Math.round(v) % 2 === 0 ? 8 : 9);
        isoPx(u + 0.6, v + k * 0.4, h, Math.round(v) % 2 === 0 ? 8 : 9);
      }
    }

    // Playful green cilantro sprigs poking out and swaying gently
    for (const sv of [-16, -6, 4, 14]) {
      for (let dv = -2.8; dv <= 2.8; dv += 0.45) {
        for (let dh = -2.0; dh <= 3.2; dh += 0.45) {
          if (Math.abs(dv) + Math.abs(dh) <= 3.2) {
            isoPx(6.8 + sway * 0.6, sv + dv + sway * 0.4, 12.2 + dh, dh > 1.2 ? 12 : dh > -0.2 ? 11 : 10);
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return banh_mi_iso;
},
function(){
const falafel_pita_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [42, 24, 18],      // 1 outline
    [248, 236, 206],   // 2 pita pale cream
    [224, 198, 152],   // 3 pita mid shade
    [176, 132, 82],    // 4 pita toasted spot / bevel
    [118, 66, 28],     // 5 falafel deep brown
    [168, 102, 42],    // 6 falafel crispy golden
    [214, 152, 74],    // 7 falafel highlight
    [186, 28, 38],     // 8 tomato deep
    [242, 66, 68],     // 9 tomato vivid red
    [46, 128, 38],     // 10 lettuce deep green
    [104, 196, 62],    // 11 lettuce crisp green
    [174, 236, 114],   // 12 lettuce highlight
    [255, 255, 255],   // 13 white sauce / glint / steam
    [226, 232, 242],   // 14 sauce shade / steam edge
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const baseGrid = new Uint8Array(S * S);
  const baseZ = new Float32Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 60;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawSphere(cu, cv, ch, r, fn) {
    const st = 0.62;
    for (let dh = -r; dh <= r; dh += st) {
      const rr = r * r - dh * dh;
      if (rr < 0) continue;
      for (let dv = -r; dv <= r; dv += st) {
        const uu = rr - dv * dv;
        if (uu < 0) continue;
        const maxU = Math.sqrt(uu);
        for (let du = -maxU; du <= maxU; du += st) {
          if (Math.abs(du) < maxU - 1.3 && Math.abs(dv) < r * 0.65 && Math.abs(dh) < r * 0.65) continue;
          isoPx(cu + du, cv + dv, ch + dh, fn(du, dv, dh, Math.hypot(du, dv, dh) / r));
        }
      }
    }
  }

  // Precompute static toasted pita pocket + fillings once at init
  zbuf.fill(-1e9);
  const W = 25.0, H = 30.0, depth = 11.0;
  for (let h = 0; h <= H; h += 0.48) {
    const k = 1 - h / H;
    const halfU = W * Math.sqrt(Math.max(0.08, 1 - k * k * 0.92));
    const d = depth * (0.45 + 0.55 * (1 - k * 0.72));
    for (let u = -halfU; u <= halfU; u += 0.48) {
      isoPx(u, -d * 0.5, h, u > halfU * 0.5 || h < 7 ? 4 : 3);
      const vFront = d * 0.5 + (1 - Math.abs(u) / Math.max(1, halfU)) * 3.8;
      let c = 2;
      if (u > halfU * 0.35 || h < 8.5) c = 3;
      if (u > halfU * 0.72 || h < 3.4) c = 4;
      if (h > H - 1.8) c = h > H - 0.8 ? 4 : 2;
      if (Math.hypot(u + 8, h - 15) < 3.6 ||
          Math.hypot(u - 9, h - 18) < 3.0 ||
          Math.hypot(u - 1, h - 9) < 3.2) c = 4;
      isoPx(u, vFront, h, c);
    }
    for (let v = -d * 0.5; v <= d * 0.5; v += 0.48) {
      isoPx(-halfU, v, h, 3);
      isoPx(halfU, v, h, 4);
    }
  }
  for (const [lu, lv, lh, lr] of [[-14, -2, 32, 6.2], [-6, -4, 35, 6.8], [7, -4, 34, 6.8], [15, -2, 31, 6.0]]) {
    drawSphere(lu, lv, lh, lr, (du, dv, dh, d) => dh < -2.0 || d > 0.9 ? 10 : dh > 2.0 ? 12 : 11);
  }
  for (const [tu, tv, th] of [[-9, 1.0, 33], [10.5, 1.0, 32.5]]) {
    drawSphere(tu, tv, th, 5.6, (du, dv, dh) => dh > 2.5 && du < 0 ? 13 : dh < -1.8 || du > 2.2 ? 8 : 9);
  }
  const falafels = [[-8.5, 4.0, 32.5, 6.2], [8.5, 4.0, 32.5, 6.2], [0.0, 2.2, 37.8, 6.6]];
  for (const [fu, fv, fh, fr] of falafels) {
    drawSphere(fu, fv, fh, fr, (du, dv, dh) => {
      let c = 6;
      if (dh < -2.0 || du - dv > 2.8) c = 5;
      else if (dh > 2.2 && du < 1.2) c = 7;
      const hash = Math.round(du * 7 + dv * 5 + dh * 3);
      if ((hash & 7) === 0 && c === 6) c = 5;
      if ((hash & 15) === 0) c = 10;
      return c;
    });
  }
  baseGrid.set(grid);
  baseZ.set(zbuf);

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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.set(baseGrid);
    zbuf.set(baseZ);
    fx.fill(0);

    // Shimmering white tahini sauce ribbon draped right over the 3 falafel balls
    const shimmer = Math.sin(ph) > 0.3;
    for (let u = -11.5; u <= 11.5; u += 0.45) {
      const h = 34.8 + Math.sin(u * 0.58) * 3.0;
      const v = Math.abs(u) < 4.8 ? 8.8 : 10.2;
      isoPx(u, v, h, shimmer && Math.abs(u) < 5 ? 13 : 13);
      isoPx(u, v, h - 1.0, 14);
      isoPx(u, v, h + 0.8, 13);
    }

    // Fine warm steam wisps drifting up from hot falafel
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.45 + j / 18) % 1;
        const sy = 16 - j;
        const sx = Math.round((i === 0 ? 35 : 46) + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.6);
        if (sy < 6) continue;
        fpx(sx, sy, j > 7 ? 14 : 13);
      }
    }

    flush();
    return canvas;
  };
})();
return falafel_pita_iso;
},
function(){
const shakshuka_pan_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [22, 18, 28],      // 1 outline
    [48, 48, 62],      // 2 cast iron dark
    [78, 82, 98],      // 3 cast iron mid rim
    [122, 128, 146],   // 4 cast iron glint
    [164, 24, 28],     // 5 tomato sauce deep crimson
    [216, 46, 38],     // 6 tomato sauce rich red
    [248, 92, 56],     // 7 tomato bubble / bright orange-red
    [218, 224, 238],   // 8 egg white shade
    [255, 255, 255],   // 9 egg pure white / steam
    [222, 128, 16],    // 10 yolk deep orange
    [255, 198, 44],    // 11 yolk golden yellow
    [255, 242, 144],   // 12 yolk specular glint
    [34, 118, 42],     // 13 herb deep green
    [82, 188, 66],     // 14 herb bright green
    [226, 234, 244],   // 15 steam cool edge
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 39, CY = 50;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawEgg(eu, ev, h) {
    for (let dv = -6; dv <= 6; dv += 0.45) {
      for (let du = -6.5; du <= 6.5; du += 0.45) {
        const d = (du * du) / 42 + (dv * dv) / 36;
        if (d <= 1.0) isoPx(eu + du, ev + dv, h + (1 - d) * 1.4, d > 0.78 && du + dv > 0 ? 8 : 9);
      }
    }
    // Rounded golden yolk dome
    for (let dh = 0; dh <= 3.0; dh += 0.45) {
      const r = 3.2 * Math.sqrt(Math.max(0, 1 - (dh / 3.0) * (dh / 3.0)));
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const du = Math.cos(a) * r, dv = Math.sin(a) * r;
        isoPx(eu + du, ev + dv, h + 1.2 + dh, du - dv > 1.2 || dh < 0.9 ? 10 : 11);
      }
    }
    isoPx(eu - 0.8, ev - 0.8, h + 4.2, 12);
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    const R = 20.5, panH = 9.5;

    // 1. Cast-iron main handle extending along +u (right-down) with hanging hole
    for (let u = R - 1; u <= R + 12; u += 0.44) {
      for (let v = -3.4; v <= 3.4; v += 0.44) {
        if (u > R + 9.5 && Math.abs(v) > 2.0) continue;
        if (u > R + 5 && u < R + 8 && Math.abs(v) < 1.3) continue;
        isoPx(u, v, panH, v < -2.0 ? 4 : 3);
        isoPx(u, v, panH - 2.4, 2);
      }
      isoPx(u, 3.4, panH - 1.2, 2);
    }
    // Helper ear tab on opposite side (-u)
    for (let u = -R - 4.5; u <= -R + 1; u += 0.44) {
      for (let v = -3.0; v <= 3.0; v += 0.44) {
        isoPx(u, v, panH - 0.3, v < -1.2 ? 4 : 3);
        isoPx(u, v, panH - 2.2, 2);
      }
    }

    // 2. Round 3D black cast-iron skillet walls & thick rim
    for (let h = 0; h <= panH; h += 0.44) {
      const r = 16.5 + (R - 16.5) * (h / panH);
      for (let a = 0; a < Math.PI * 2; a += 0.025) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const sx = u - v;
        isoPx(u, v, h, sx < -r * 0.45 && h > 2.5 ? 3 : 2);
      }
    }
    for (let v = -R; v <= R; v += 0.45) {
      for (let u = -R; u <= R; u += 0.45) {
        const d = Math.hypot(u, v);
        if (d <= R && d >= R - 2.8) {
          isoPx(u, v, panH, u + v < -4 ? 4 : 3);
        }
      }
    }

    // 3. Rich bubbling bright red tomato sauce inside
    const sR = R - 2.6, sH = panH - 1.2;
    for (let v = -sR; v <= sR; v += 0.45) {
      for (let u = -sR; u <= sR; u += 0.45) {
        const d = Math.hypot(u, v) / sR;
        if (d > 1.0) continue;
        let c = 6;
        if (d > 0.80) c = 5;
        else if (u - v < -5 && u + v < 0) c = 7;
        const hash = Math.round(u * 5 + v * 9);
        if ((hash & 15) === 0 && d < 0.78) c = 7;
        if ((hash & 31) === 0 && d < 0.78) c = 5;
        isoPx(u, v, sH, c);
      }
    }

    // 4. Two poached eggs nestled side by side
    drawEgg(-7.5, 2.0, sH + 0.1);
    drawEgg(6.5, -2.5, sH + 0.1);

    // 5. Fresh green herb flecks
    for (const [hu, hv] of [[0, -6], [2, -5], [-1, 6], [11, -5], [-11, 5], [5, 7]]) {
      isoPx(hu, hv, sH + 0.45, 14);
      isoPx(hu + 0.8, hv + 0.6, sH + 0.45, 13);
    }

    // 6. Simmering sauce bubbles popping around edge
    const bubs = [
      { u: -12, v: -5, off: 0 },
      { u: 2, v: -12, off: 12 },
      { u: 12, v: 5, off: 24 },
      { u: -9, v: 10, off: 36 },
    ];
    for (const b of bubs) {
      const bt = (t + b.off) % 24;
      if (bt < 12) {
        isoPx(b.u, b.v, sH + 0.5, 7);
        if (bt >= 3 && bt <= 8) {
          isoPx(b.u - 0.9, b.v, sH + 0.7, 5);
          isoPx(b.u + 0.9, b.v, sH + 0.7, 7);
          isoPx(b.u, b.v, sH + 1.4, 9);
        }
      }
    }

    // 7. Three delicate white steam wisps curling upward
    for (let i = 0; i < 3; i++) {
      const sx0 = 28 + i * 11;
      for (let j = 0; j < 13; j++) {
        const p = ((t / N) + i * 0.33 + j / 20) % 1;
        const y = 30 - j - (i === 1 ? 2 : 0);
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 2.0);
        if (y < 8) continue;
        fpx(x, y, j > 9 ? 15 : 9);
      }
    }

    flush();
    return canvas;
  };
})();
return shakshuka_pan_iso;
},
function(){
const hummus_plate_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [40, 28, 22],      // 1 outline
    [255, 255, 255],   // 2 white plate / glint
    [220, 226, 238],   // 3 plate bevel shade
    [172, 184, 206],   // 4 plate outer rim bottom
    [248, 234, 198],   // 5 hummus cream highlight
    [228, 204, 156],   // 6 hummus main warm beige
    [194, 162, 112],   // 7 hummus swirl groove shade
    [214, 158, 26],    // 8 olive oil deep gold
    [252, 208, 56],    // 9 olive oil bright gold
    [198, 46, 32],     // 10 paprika vivid red
    [62, 152, 48],     // 11 herb dot green
    [224, 178, 108],   // 12 pita golden crust
    [248, 224, 174],   // 13 pita crisp light
    [174, 118, 58],    // 14 pita sear deep
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 35, CY = 46;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function drawPitaWedge(u0, v0, h0, u1, v1, h1, u2, v2, h2, shadeBias) {
    // 3D thick toasted triangular pita wedge
    const st = 32;
    for (let i = 0; i <= st; i++) {
      const a = i / st;
      for (let j = 0; j <= st - i; j++) {
        const b = j / st;
        const k = 1 - a - b;
        const u = u0 * a + u1 * b + u2 * k;
        const v = v0 * a + v1 * b + v2 * k;
        const h = h0 * a + h1 * b + h2 * k;
        let c = shadeBias ? 12 : 13;
        if (k < 0.14 || b > 0.85) c = 14;
        else if (a > 0.82) c = 13;
        const hs = Math.round(u * 5 + v * 9 + h * 3);
        if ((hs & 15) === 0 && c === 13) c = 12;
        if ((hs & 31) === 0) c = 14;
        isoPx(u, v, h, c);
        isoPx(u + 1.4, v + 0.6, h - 0.8, 14);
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
      const c = out[i];
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const shineShift = Math.sin(ph) * 3.2;
    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Shallow white ceramic plate with thick curved bottom rim
    const R = 19.5, plateH = 6.2;
    for (let h = 0; h <= plateH; h += 0.44) {
      const r = 16.5 + (R - 16.5) * (h / plateH);
      for (let a = 0; a < Math.PI * 2; a += 0.024) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        isoPx(u, v, h, u - v > 5 || h < 2.2 ? 4 : 3);
      }
    }
    for (let v = -R; v <= R; v += 0.44) {
      for (let u = -R; u <= R; u += 0.44) {
        const d = Math.hypot(u, v) / R;
        if (d <= 1.0) isoPx(u, v, plateH, d > 0.88 && u + v > 0 ? 3 : 2);
      }
    }

    // 2. Creamy beige hummus swirled concentrically in raised spiral ridges
    const hR = 15.2;
    for (let v = -hR; v <= hR; v += 0.44) {
      for (let u = -hR; u <= hR; u += 0.44) {
        const d = Math.hypot(u, v) / hR;
        if (d > 1.0) continue;
        const ang = Math.atan2(v, u);
        const swirl = Math.sin(d * 18 - ang);
        const ridgeH = (1 - d * d) * 2.2 + swirl * 0.55;
        let c = swirl > 0.42 ? 5 : swirl < -0.52 ? 7 : 6;
        // Central oil pool
        if (d < 0.36) {
          c = d > 0.28 || u + v > 2 ? 8 : 9;
          if (Math.abs((u - v) - shineShift) <= 1.2 && u + v < 0) c = 2;
        }
        isoPx(u, v, plateH + ridgeH, c);
      }
    }

    // 3. Vibrant red paprika flakes & green parsley specks
    for (const [pu, pv] of [[-5, -2], [-3, -5], [3, -4], [5, 2], [-3, 4], [1, -2], [-1, 2], [-7, 1], [6, -1]]) {
      isoPx(pu, pv, plateH + 2.7, 10);
    }
    isoPx(-3, -1, plateH + 2.8, 11);
    isoPx(2, -2, plateH + 2.8, 11);
    isoPx(0, 2, plateH + 2.8, 11);

    // 4. Two distinct fanned golden triangle pita wedges propped beside right rim
    drawPitaWedge(2, -19, plateH + 2, 11, -24, plateH + 20, 14, -12, plateH + 2, true);
    drawPitaWedge(15, -4, plateH + 1, 20, -14, plateH + 19, 25, 3, plateH + 1, false);

    // Twinkling glint in olive oil center
    if (Math.sin(ph) > 0.25) {
      isoPx(shineShift * 0.6, -shineShift * 0.6, plateH + 3.0, 2);
    }

    flush();
    return canvas;
  };
})();
return hummus_plate_iso;
},
function(){
const quesadilla_wedge_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [46, 22, 14],      // 1 outline
    [134, 62, 22],     // 2 sear grill dark brown
    [194, 116, 42],    // 3 tortilla golden shade
    [234, 174, 78],    // 4 tortilla warm main
    [252, 214, 128],   // 5 tortilla highlight
    [224, 152, 20],    // 6 melted cheese deep
    [255, 208, 42],    // 7 melted cheese vivid yellow
    [255, 242, 128],   // 8 cheese glossy glint
    [196, 36, 34],     // 9 tomato deep red
    [244, 78, 56],     // 10 tomato bright red
    [62, 156, 46],     // 11 herb fleck green
    [226, 236, 246],   // 12 steam edge
    [255, 255, 255],   // 13 steam / shine white
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 46;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawQuesadilla(cu, cv, h0, R, dripExtra) {
    const hCheese = 4.6;
    const hTop = h0 + hCheese + 2.0;
    // Half-moon lying flat at 2:1 iso angle, flat cut seam facing front-left (+v)!
    for (let lv = -R; lv <= 0.5; lv += 0.44) {
      for (let lu = -R; lu <= R; lu += 0.44) {
        if (lu * lu + lv * lv > R * R) continue;
        // Bottom crispy tortilla rim
        isoPx(cu + lu, cv + lv, h0, 3);
        // Top crisp grilled tortilla with diagonal net grill marks!
        let c = 4;
        if (lv > -2.0 || lu > R - 3.5) c = 3;
        else if (lv < -R * 0.65 && lu < 4) c = 5;
        const g1 = ((Math.round(lu + lv) + 60) % 7) <= 1;
        const g2 = ((Math.round(lu - lv) + 60) % 7) <= 1;
        if ((g1 || g2) && lv < -1 && Math.abs(lu) < R - 2) {
          c = (g1 && g2) ? 2 : 3;
        }
        isoPx(cu + lu, cv + lv, hTop, c);
        // Curved back outer rim
        if (Math.hypot(lu, lv) > R - 0.8) {
          for (let h = h0; h <= hTop; h += 0.5) isoPx(cu + lu, cv + lv, h, h > h0 + 1.5 && h < hTop - 1.5 ? 7 : 3);
        }
      }
    }
    // Exposed straight cut front face (+v = 0.5) showing gooey yellow cheese & red tomato chunks!
    for (let lu = -R + 1.0; lu <= R - 1.0; lu += 0.44) {
      // Lower tortilla crust lip
      isoPx(cu + lu, cv + 0.5, h0 + 0.6, 3);
      isoPx(cu + lu, cv + 0.5, h0 + 1.3, 4);
      // Gooey melted cheese band
      for (let h = h0 + 1.8; h <= hTop - 1.3; h += 0.44) {
        let c = h < h0 + 2.8 ? 6 : 7;
        if ((lu > -10 && lu < -5.5) || (lu > 4 && lu < 9)) {
          c = h > h0 + 3.2 ? 10 : 9;
        }
        if (Math.abs(lu + 1.5) < 0.8 || Math.abs(lu - 12) < 0.8) c = 11;
        isoPx(cu + lu, cv + 0.5, h, c);
      }
      // Upper tortilla crisp lip
      isoPx(cu + lu, cv + 0.5, hTop - 0.7, 5);
      isoPx(cu + lu, cv + 0.5, hTop, 5);
    }
    // Dripping golden melted cheese lobes flowing down the cut face!
    const drips = [[-7.5, 3.0], [-0.5, 5.2 + dripExtra], [8.5, 3.6]];
    for (const [du, len] of drips) {
      for (let k = 0; k <= len; k += 0.44) {
        const w = k > len - 1.0 ? 0.9 : 1.8;
        for (let wu = -w; wu <= w; wu += 0.44) {
          let c = 7;
          if (wu > w - 0.6 || k > len - 0.7) c = 6;
          else if (wu < -0.5 && k < len - 1.2) c = 8;
          isoPx(cu + du + wu, cv + 0.95, h0 + 3.4 - k, c);
        }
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dripExtra = (Math.sin(ph) * 0.5 + 0.5) * 2.5;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // Back stacked wedge peeking cleanly out behind upper-left
    drawQuesadilla(-12, -11, 0, 23.0, 0);
    // Front overlapping hero wedge
    drawQuesadilla(6, 9, 5.2, 23.5, dripExtra);

    // Glossy cheese shine glint
    if (Math.sin(ph) > 0.25) {
      isoPx(5.2, 10.1, 7.2 - Math.min(2, dripExtra * 0.6), 13);
      isoPx(6.0, 10.1, 7.2 - Math.min(2, dripExtra * 0.6), 8);
    }

    // Two delicate white steam curls rising from warm tortillas
    for (let i = 0; i < 2; i++) {
      const sx0 = 28 + i * 22;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.5 + j / 16) % 1;
        const y = (i === 0 ? 19 : 25) - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.6) * 1.8);
        if (y < 6) continue;
        fpx(x, y, j > 7 ? 12 : 13);
      }
    }

    flush();
    return canvas;
  };
})();
return quesadilla_wedge_iso;
},
function(){
const gnocchi_plate_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [42, 18, 20],      // 1 outline
    [146, 20, 26],     // 2 tomato sauce deep
    [208, 42, 38],     // 3 tomato sauce vivid red
    [244, 88, 62],     // 4 tomato sauce highlight
    [214, 178, 118],   // 5 gnocchi ridge shade
    [246, 224, 172],   // 6 gnocchi plump cream-gold
    [255, 246, 212],   // 7 gnocchi top highlight
    [255, 255, 255],   // 8 mozzarella / shine / steam
    [216, 224, 236],   // 9 cheese / steam shade
    [32, 116, 42],     // 10 basil deep green
    [74, 178, 62],     // 11 basil bright leaf
    [136, 224, 102],   // 12 basil vein highlight
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 50;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }
  function fpx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    fx[yi * S + xi] = c;
  }

  function drawGnocchi(gu, gv, gh, yaw) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const ru = 6.8, rv = 4.6, rh = 4.4;
    for (let dh = -rh; dh <= rh; dh += 0.45) {
      for (let dv = -rv; dv <= rv; dv += 0.45) {
        for (let du = -ru; du <= ru; du += 0.45) {
          const d = (du * du) / (ru * ru) + (dv * dv) / (rv * rv) + (dh * dh) / (rh * rh);
          if (d > 1.0 || d < 0.55) continue;
          const u = gu + du * cs - dv * sn;
          const v = gv + du * sn + dv * cs;
          // Signature parallel fork grooves along potato dumpling
          const groove = Math.abs((du + 20) % 2.8 - 1.4) < 0.45;
          let c = 6;
          if (dh < -1.0 || du - dv > 3.5) c = 5;
          else if (dh > 2.0) c = 7;
          if (groove) c = 5;
          if (dh < -1.8) c = 3;
          isoPx(u, v, gh + dh, c);
        }
      }
    }
  }

  function drawBasil(bu, bv, bh, yaw) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    for (let t = -5.5; t <= 5.5; t += 0.42) {
      const w = 3.8 * (1 - (t / 5.7) * (t / 5.7));
      for (let s = -w; s <= w; s += 0.42) {
        const u = bu + t * cs - s * sn;
        const v = bv + t * sn + s * cs;
        const arch = (1 - (t / 5.7) * (t / 5.7)) * 2.8;
        let c = 11;
        if (Math.abs(s) > w - 0.9 || t > 3.2) c = 10;
        else if (Math.abs(s) < 0.6 && t < 1.5 && t > -3.0) c = 12;
        isoPx(u, v, bh + arch, c);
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
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenU = Math.sin(ph) * 6.0;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Rich glossy red tomato sauce pool base (NO plate!)
    for (let v = -21; v <= 21; v += 0.45) {
      for (let u = -21; u <= 21; u += 0.45) {
        const ang = Math.atan2(v, u);
        const wobble = 1.0 + 0.1 * Math.sin(ang * 5);
        const d = Math.hypot(u, v) / (19.5 * wobble);
        if (d > 1.0) continue;
        const h = (1 - d * d) * 2.5;
        isoPx(u, v, h, d > 0.78 && u + v > 0 ? 2 : u - v < -5 ? 4 : 3);
        if (d > 0.92) isoPx(u, v, 0, 2);
      }
    }

    // 2. Plump piled ridged gnocchi dumplings
    drawGnocchi(-9, 3, 5.2, 0.35);
    drawGnocchi(9, -3, 5.2, -0.35);
    drawGnocchi(-1, 10, 5.0, -0.2);
    drawGnocchi(8, 8, 5.0, 0.4);
    drawGnocchi(-8, -7, 5.5, -0.25);
    drawGnocchi(0, -1, 9.2, 0.15);

    // 3. Ladled glossy red tomato sauce cascading across center mound with sheen
    for (let v = -11; v <= 11; v += 0.45) {
      for (let u = -11; u <= 11; u += 0.45) {
        const d = Math.hypot(u, v) / 11.2;
        if (d > 1.0) continue;
        let c = 3;
        if (d > 0.78 && u + v > 1) c = 2;
        else if (u < 0 && v < 0) c = 4;
        if (Math.abs((u - v) - sheenU) < 1.8 && u + v < 1.5) c = 8;
        isoPx(u, v, 11.2 + (1 - d * d) * 2.8, c);
      }
    }

    // 4. Melting soft white mozzarella / parmesan dollops
    for (const [mu, mv, mh, mr] of [[-5, 2, 12.6, 3.2], [5, -1, 12.5, 2.8], [0, -6, 12.0, 2.6]]) {
      for (let dv = -mr; dv <= mr; dv += 0.45) {
        for (let du = -mr; du <= mr; du += 0.45) {
          const d = Math.hypot(du, dv) / mr;
          if (d <= 1.0) isoPx(mu + du, mv + dv, mh + (1 - d * d) * 1.6, du + dv > 1.0 ? 9 : 8);
        }
      }
    }

    // 5. Two vibrant green basil leaves on top
    drawBasil(-2.5, -2.5, 14.5, -0.65);
    drawBasil(3.5, -1.5, 14.5, 0.7);

    // 6. Thin warm steam wisps rising upward
    for (let i = 0; i < 2; i++) {
      const sx0 = 33 + i * 14;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.48 + j / 18) % 1;
        const y = 23 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.5) * 1.8);
        if (y < 8) continue;
        fpx(x, y, j > 7 ? 9 : 8);
      }
    }

    flush();
    return canvas;
  };
})();
return gnocchi_plate_iso;
}
]);
