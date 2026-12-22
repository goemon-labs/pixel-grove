window.pixelBatch("3381-mono",[
function(){
const utilitybelt_mono = (() => {
  // 冒険者の薬瓶ベルト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function drawVial(cx, cy, isDarkPot, sway, glow, p) {
    const sx = Math.round(sway);
    // Cork stopper & glass neck
    for (let x = cx - 4; x <= cx + 4; x++) {
      setP(x + sx, cy - 21, p, 0.56);
      setP(x + sx, cy - 20, p, 0.44);
      setP(x + sx, cy - 19, p, 0.14);
      setP(x + sx, cy - 18, p, 0.14);
      for (let y = cy - 17; y <= cy - 12; y++) {
        setP(x + sx, y, p, x < cx ? 0.96 : 0.62);
      }
    }
    // Round glass flask body with glowing liquid inside
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.6) continue;
        let l;
        if (d > 8.4) l = dx < 0 && dy < 0 ? 1.0 : 0.72;
        else if (dy < -2) l = 0.94; // empty upper glass
        else {
          if (isDarkPot) l = dy > 4.5 ? 0.16 : (glow && dy < 2 ? 0.88 : 0.36);
          else l = dy > 4.5 ? 0.44 : (glow && dy < 2 ? 1.0 : 0.72);
        }
        setP(cx + dx + sx, cy + dy, p + 1, l);
      }
    }
    // Bright glass crescent glint
    for (let dy = -6; dy <= -2; dy++) {
      setP(cx - 5 + sx, cy + dy, p + 1, 1.0);
      setP(cx - 4 + sx, cy + dy, p + 1, 1.0);
    }
    if (glow) {
      setP(cx - 3 + sx, cy + 2, p + 1, 1.0);
      setP(cx - 2 + sx, cy + 2, p + 1, 1.0);
      setP(cx - 3 + sx, cy + 3, p + 1, 1.0);
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stepBounce = Math.round(Math.abs(Math.sin(ph * 4)) * 3.4);
    const sway1 = Math.sin(ph * 4) * 2.8;
    const sway2 = Math.sin(ph * 4 + 0.8) * 2.8;
    const sway3 = Math.sin(ph * 4 + 1.6) * 2.8;
    const glowR = (t % 24 < 6);
    const glowB = ((t + 12) % 24 < 6);
    clear();

    // 1: Back leather strap arch
    for (let x = 29; x <= 127; x++) {
      const u = (x - 78) / 49;
      const yTop = 38 + Math.round(u * u * 15);
      for (let dy = 0; dy <= 15; dy++) {
        setP(x, yTop + dy, 1, dy < 3 ? 0.56 : dy > 12 ? 0.12 : 0.28);
      }
    }

    // 2: Main thick curved leather belt front
    for (let x = 21; x <= 135; x++) {
      const u = (x - 78) / 57;
      const yTop = 57 - Math.round(u * u * 13);
      for (let dy = 0; dy <= 19; dy++) {
        let l = dy < 4 ? 0.62 : dy > 15 ? 0.12 : 0.34;
        if (dy === 2 && (x % 8 < 3)) l = 0.08;
        if (dy === 17 && (x % 8 < 3)) l = 0.72;
        if (dy >= 8 && dy <= 10 && (Math.abs(x - 46) < 2 || Math.abs(x - 55) < 2 || Math.abs(x - 105) < 2 || Math.abs(x - 114) < 2)) l = 0.02;
        setP(x, yTop + dy, 2, l);
      }
    }

    // 3: Heavy ornate brass center buckle
    for (let y = 53; y <= 80; y++) {
      for (let x = 65; x <= 91; x++) {
        const border = (y <= 58 || y >= 75 || x <= 70 || x >= 86);
        if (!border) {
          if (y >= 65 && y <= 68) setP(x, y, 3, x < 82 ? 0.98 : 0.62);
          continue;
        }
        setP(x, y, 3, (y <= 58 || x <= 70) ? 0.98 : (y >= 75 || x >= 86) ? 0.36 : 0.74);
      }
    }

    // 4: Leather utility pouch hanging on right side
    const py = 80 + Math.round(stepBounce * 0.5);
    for (let y = py; y <= py + 32; y++) {
      for (let x = 101; x <= 129; x++) {
        if (y > py + 26 && (x < 104 || x > 126)) continue;
        const flap = (y <= py + 13);
        let l = flap ? (y <= py + 2 ? 0.66 : 0.36) : (y > py + 26 ? 0.14 : 0.28);
        if (y === py + 13 || y === py + 14) l = 0.06;
        if (x >= 112 && x <= 118 && y >= py + 11 && y <= py + 17) l = y < py + 15 ? 0.96 : 0.38;
        setP(x, y, 4, l);
      }
    }

    // 5..10: Three dangling potion vials bouncing in walking rhythm
    const lxs = [38, 61, 84];
    const sws = [sway1, sway2, sway3];
    for (let i = 0; i < 3; i++) {
      for (let y = 72; y <= 84; y++) {
        const sx = Math.round(sws[i] * 0.4);
        setP(lxs[i] + sx - 1, y, 5, 0.92);
        setP(lxs[i] + sx, y, 5, 0.92);
        setP(lxs[i] + sx + 1, y, 5, 0.36);
      }
    }
    drawVial(38, 104 + stepBounce, true, sway1, glowR, 6);
    drawVial(61, 108 + (3 - stepBounce), false, sway2, glowB, 8);
    drawVial(84, 104 + stepBounce, true, sway3, glowR, 10);

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return utilitybelt_mono;
},
function(){
const shadowdagger_mono = (() => {
  // 影縫いの双短剣　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  function drawDagger(ang, flipCurve, sweepU, t, seed, basePart) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function plotL(u, v, p, l) {
      const xi = Math.round(78 + u * sa + v * ca);
      const yi = Math.round(78 - u * ca + v * sa);
      if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
      const i = yi * S + xi;
      part[i] = p; lum[i] = l;
    }

    // Thin dark smoke trails drifting from blade tip
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const su = 51 + k * 19;
      const sv = flipCurve * (k * 6.5) + Math.sin(t * 0.25 + k * 4.5 + seed) * 4.6;
      if ((s + Math.floor(t / 2)) % 4 === 0 && k > 0.65) continue;
      for (let d = -1.2; d <= 1.2; d += 0.8) plotL(su, sv + d, basePart, k < 0.4 ? 0.34 : 0.14);
    }

    // Pommel
    for (let u = -55; u <= -44; u += 0.85) {
      const hw = u < -49.5 ? (u + 55) * 0.9 : (-44 - u) * 0.9;
      for (let v = -hw; v <= hw; v += 0.8) plotL(u, v, basePart + 1, v < 0 ? 0.92 : 0.20);
    }
    // Wrapped grip
    for (let u = -44; u <= -21; u += 0.85) {
      for (let v = -4.6; v <= 4.6; v += 0.8) {
        plotL(u, v, basePart + 2, (Math.floor(u + 60) % 6 < 2) ? 0.14 : 0.42);
      }
    }
    // Curved black-iron assassin blade with bright glowing runes & travelling cold flash
    for (let u = -17; u <= 53; u += 0.85) {
      const frac = (u + 17) / 70;
      const curve = flipCurve * (frac * frac * 15.2);
      const hw = frac < 0.62 ? 8.8 : Math.max(0, (1 - frac) * 23.0);
      for (let dv = -hw; dv <= hw; dv += 0.8) {
        const av = Math.abs(dv);
        let l;
        if (av > hw - 2.3) l = dv * flipCurve < 0 ? 0.96 : 0.12;
        else if (av < 1.9 && frac > 0.12 && frac < 0.72) {
          l = (Math.floor(u) % 6 < 3) ? 1.0 : 0.62; // luminous arcane runes
        } else {
          l = dv * flipCurve < 0 ? 0.38 : 0.14;
        }
        if (Math.abs(u - sweepU) < 4.6) l = av < 2.8 ? 1.0 : 0.88;
        plotL(u, curve + dv, basePart + 3, l);
      }
    }
    // Swept jagged guard
    for (let v = -17; v <= 17; v += 0.8) {
      for (let du = -4.0; du <= 4.0; du += 0.8) {
        plotL(-19 + Math.abs(v) * 0.35 + du, v, basePart + 4, du > 1.2 ? 0.94 : 0.22);
      }
    }
    plotL(-19, 0, basePart + 4, 1.0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep1 = t < 24 ? -17 + (t / 24) * 76 : -199;
    const sweep2 = t >= 24 ? -17 + ((t - 24) / 24) * 76 : -199;
    clear();

    drawDagger(-0.78, -1, sweep2, t, 2.2, 1);
    drawDagger(0.78, 1, sweep1, t, 0.0, 10);

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowdagger_mono;
},
function(){
const hourglassorb_mono = (() => {
  // 刻戻しの魔導砂時計　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function seg(x0, y0, x1, y1, r, p, fn) {
    const st = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      const rr = typeof r === "function" ? r(k) : r;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr * rr) setP(bx + dx, by + dy, p, fn(dx / Math.max(0.1, rr), dy / Math.max(0.1, rr), k));
        }
      }
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobY = Math.round(Math.sin(ph * 2) * 4.6);
    const swayX = Math.round(Math.cos(ph) * 2.4);
    const cx = 78 + swayX;
    const cy = 78 + bobY;
    clear();

    // 1: Small ornate golden angel wings flanking the hourglass frame
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bx = cx + side * 23;
        const by = cy - 8 + f * 7.4;
        const tx = cx + side * (52.5 - f * 5.8);
        const ty = cy - 25 + f * 13.8 - Math.round(Math.sin(ph * 2) * 3.2);
        seg(bx, by, tx, ty, (k) => (5.2 - f * 0.6) * (1 - k * 0.25), 1 + f, (dx, dy, k) => {
          if (dy < -0.2) return k > 0.5 ? 1.0 : 0.90;
          return dy > 0.4 ? 0.34 : 0.68;
        });
      }
    }

    // 5: Curved glass hourglass bulbs with star sand flowing UPWARD
    for (let dy = -36; dy <= 36; dy++) {
      const ady = Math.abs(dy);
      let hw;
      if (ady < 4) hw = 5.5;
      else if (ady < 25) hw = 5.5 + Math.sin(((ady - 4) / 21) * (Math.PI / 2)) * 17.2;
      else hw = 22.7 - (ady - 25) * 0.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const isEdge = Math.abs(dx) > hw - 3.2;
        let l = isEdge ? (dx < 0 ? 0.98 : 0.60) : 0.14;
        const fillWave = Math.sin(ph * 2) * 3.0;
        if (dy < 0 && dy > -21 - fillWave && !isEdge) {
          l = dy > -10 ? 0.72 : 0.42;
          if ((Math.abs(dx) + Math.abs(dy)) % 6 < 2 && dy > -18) l = 0.98;
        }
        if (dy > 0 && dy > 21 - fillWave && !isEdge) {
          l = dy < 28 ? 0.76 : 0.40;
          if ((dx + dy + t) % 7 < 2) l = 1.0;
        }
        // Bright specular glass highlight ribbon on left wall
        if (Math.abs(dx + (hw - 5.5)) <= 1.5 && Math.abs(dy) > 6 && Math.abs(dy) < 32) l = 1.0;
        setP(cx + dx, cy + dy, 5, l);
      }
    }

    // Reverse-flowing sparkling star grains floating UPWARD through neck
    for (let k = 0; k < 6; k++) {
      const life = (t + k * 8) % 48;
      const u = life / 48;
      const gy = cy + 25 - u * 50;
      const gx = cx + Math.round(Math.sin(u * Math.PI * 3 + k) * (u < 0.3 || u > 0.7 ? 5.2 : 1.5));
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1) setP(gx + dx, gy + dy, 6, 1.0);
        }
      }
    }

    // 7: Golden hourglass end-caps & sleek side pillars
    for (const sgn of [-1, 1]) {
      const capY = cy + sgn * 38;
      for (let dy = -4; dy <= 4; dy++) {
        const hw = Math.abs(dy) <= 1 ? 29.5 : 27;
        for (let dx = -hw; dx <= hw; dx++) {
          let l = dy < 0 || dx < -12 ? 0.94 : dy > 2 || dx > 12 ? 0.32 : 0.68;
          if (dy === -2 && dx < 0 && dx > -20) l = 1.0;
          setP(cx + dx, capY + dy, 7, l);
        }
      }
      seg(cx, capY + sgn * 6, cx, capY + sgn * 6, 3.0, 8, () => 1.0);
      for (let y = cy - 34; y <= cy + 34; y++) {
        for (let dx = 0; dx < 4; dx++) {
          setP(cx + sgn * (25 + dx), y, 7, sgn < 0 ? (dx < 2 ? 0.98 : 0.42) : (dx < 2 ? 0.72 : 0.24));
        }
      }
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hourglassorb_mono;
},
function(){
const lanternshield_mono = (() => {
  // ランタン仕込みの盾　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flicker = Math.sin(ph * 6) * 1.3 + Math.cos(ph * 4) * 1.1;
    const rimAng = ph;
    clear();

    const cx = 80, cy = 78;
    // 1: Slight 3/4 rim thickness on left side (facing slightly right)
    for (let dy = -56; dy <= 56; dy++) {
      for (let dx = -54; dx <= 50; dx++) {
        if (Math.hypot((dx + 6.5) / 49, dy / 56) <= 1) setP(cx + dx, cy + dy, 1, 0.14);
      }
    }

    // 2: Iron-rimmed wooden round dungeon shield face
    for (let dy = -56; dy <= 56; dy++) {
      for (let dx = -51; dx <= 51; dx++) {
        const d = Math.hypot(dx / 50, dy / 54.5);
        if (d > 1) continue;
        if (d > 0.77) {
          const a = Math.atan2(dy, dx);
          const lit = Math.cos(a - rimAng) > 0.65;
          let l = d > 0.91 ? (dy < 0 && dx < 12 ? 0.84 : 0.16) : (lit ? 1.0 : dx < 0 && dy < 0 ? 0.82 : dy > 16 || dx > 20 ? 0.22 : 0.46);
          const rp = ((a + Math.PI) / (Math.PI * 2)) * 8;
          if (Math.abs(rp - Math.round(rp)) < 0.08 && Math.abs(d - 0.87) < 0.05) l = 1.0;
          setP(cx + dx, cy + dy, 2, l);
        } else {
          const plank = (Math.abs((dx + 50) % 16) < 2);
          const glowDist = Math.hypot(dx / 34, dy / 36);
          const grain = Math.sin(dy * 0.22 + dx * 0.7) > 0.72 ? -0.10 : 0;
          const l = plank ? 0.06 : Math.max(0.08, (glowDist < 0.72 ? 0.64 : dx < -8 && dy < 0 ? 0.36 : 0.20) + grain);
          setP(cx + dx, cy + dy, 3, l);
        }
      }
    }

    // 4: Central brass-grated magic lantern with flickering warm white flame
    const rOut = 24.0;
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const d = Math.hypot(dx / rOut, dy / (rOut * 1.06));
        if (d > 1) continue;
        if (d > 0.75) {
          setP(cx + dx, cy + dy, 4, dy < -4 && dx < 6 ? 0.96 : dy > 8 || dx > 8 ? 0.30 : 0.72);
        } else {
          const fDist = Math.hypot(dx + flicker, (dy - 2.0) * 1.05);
          let l = fDist < 6.0 + flicker ? 1.0 : fDist < 11.2 + flicker ? 0.84 : fDist < 15.8 ? 0.50 : 0.18;
          // Crisp protective cross-lattice bars!
          if (Math.abs(dx) <= 1 || Math.abs(dy) <= 1) {
            l = (dx < 0 || dy < 0) ? 0.96 : 0.12;
          }
          setP(cx + dx, cy + dy, 5, l);
        }
      }
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lanternshield_mono;
},
function(){
const dragonfangspear_mono = (() => {
  // 竜牙の螺旋槍　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ca = Math.SQRT1_2, sa = Math.SQRT1_2;

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function plotL(u, v, p, l) {
    const xi = Math.round(78 + u * sa + v * ca);
    const yi = Math.round(78 - u * ca + v * sa);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function plotLRaw(u, v, col) {
    plotRaw(78 + u * sa + v * ca, 78 - u * ca + v * sa, col);
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const manaU = -4 + ((t / 30) * 82);
    const tipFlash = (t >= 26 && t <= 32);
    clear();

    // 1: Butt-spike cap at bottom-left
    for (let u = -76; u <= -64; u += 0.9) {
      const hw = (u + 76) * 0.45;
      for (let v = -hw; v <= hw; v += 0.8) plotL(u, v, 1, v < 0 ? 0.96 : 0.34);
    }

    // 2: Long spiral-wrapped spear shaft
    for (let u = -64; u <= 13; u += 0.85) {
      const spiral = Math.sin(u * 0.34);
      for (let v = -4.8; v <= 4.8; v += 0.8) {
        const isGold = ((u + v * 1.4 + 85) % 15 < 4.8);
        const l = isGold ? (v < 0 ? 0.96 : 0.34) : (spiral > 0.2 && v < 1.8 ? 0.42 : 0.14);
        plotL(u, v, 2, l);
      }
    }

    // 3: Ornate winged collar guard anchoring giant dragon fang
    for (const sgn of [-1, 1]) {
      for (let w = 0; w <= 22; w += 0.85) {
        const uBase = 13 + w * 0.48;
        const th = w < 11 ? 5.6 : 3.6;
        for (let du = -th; du <= th; du += 0.8) {
          plotL(uBase + du, sgn * w, 3, du > 1.0 ? 0.98 : du < -1.2 ? 0.32 : 0.68);
        }
      }
    }

    // 4: Huge curved silver dragon-fang spearhead with glowing racing mana groove!
    for (let u = 15; u <= 74; u += 0.85) {
      const frac = (u - 15) / 59;
      const curve = Math.sin(frac * Math.PI) * 3.0;
      const hw = frac < 0.22 ? 10.2 + frac * 8.4 : Math.max(0, (1 - frac) * 15.2);
      for (let dv = -hw; dv <= hw; dv += 0.8) {
        const v = curve + dv;
        const av = Math.abs(dv);
        let l;
        if (av > hw - 2.3) l = dv < 0 ? 1.0 : 0.24;
        else if (av < 2.4 && frac < 0.8) {
          const dMana = Math.abs(u - manaU);
          l = dMana < 6.5 ? 1.0 : dMana < 13.0 ? 0.72 : 0.08;
        } else {
          l = dv < 0 ? 0.86 : 0.46;
        }
        if (tipFlash && frac > 0.65) l = av < 3.8 ? 1.0 : 0.90;
        plotL(u, v, 4, l);
      }
    }

    // 5: Flowing tassel banner beneath collar
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const sw = Math.sin((t / N) * Math.PI * 4 + k * 3.5) * 3.8;
      for (let d = -2; d <= 2; d++) {
        plotL(8.5 - k * 17, 9.5 + k * 9.5 + sw + d, 5, d < 0 ? 0.62 : 0.20);
      }
    }

    flush();

    if (tipFlash) {
      const len = (t === 29) ? 13 : 8;
      for (let d = -len - 1; d <= len + 1; d++) {
        plotLRaw(72 + d, -1, 2); plotLRaw(72 + d, 1, 2);
        plotLRaw(71, d, 2); plotLRaw(73, d, 2);
      }
      for (let d = -len; d <= len; d++) {
        plotLRaw(72 + d, 0, 1); plotLRaw(72, d, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonfangspear_mono;
},
function(){
const shieldgauge_mono = (() => {
  // シールド耐久ゲージ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sweepX = 34 + ((t / 30) * 124);
    const pulse = (Math.sin(ph * 4) > 0.3);
    clear();

    // 1: Angular horizontal beveled armor gauge bar
    for (let y = 56; y <= 100; y++) {
      const dy = Math.abs(y - 78);
      const cut = dy > 13 ? dy - 13 : 0;
      const xL = 39;
      const xR = 140 - cut * 1.4;
      for (let x = xL; x <= Math.round(xR); x++) {
        const isBorder = (y <= 63 || y >= 93 || x >= xR - 6.5);
        if (isBorder) {
          let l = y <= 60 ? 1.0 : y <= 62 ? 0.80 : y >= 95 ? 0.24 : 0.48;
          if (x >= xR - 4.5) l = y < 78 ? 0.84 : 0.24;
          if ((y === 63 && x < xR - 4.5) || (y === 93 && x < xR - 4.5)) l = 0.04;
          setP(x, y, 1, l);
        } else {
          // Segmented hexagonal armor cells inside dark recessed track
          const u = x - 43;
          const cell = Math.floor(u / 15);
          const lx = u % 15;
          const ly = y - 78;
          const gap = (lx <= 1 || (lx <= 3 && Math.abs(ly) > 6.5));
          let l;
          if (gap || cell > 5) l = 0.12;
          else {
            l = ly < -4 ? 0.94 : ly < 4 ? 0.68 : 0.40;
            if (Math.abs(ly) >= 11 && lx > 3 && lx < 13) l = 0.28;
            const ds = (x - ly * 0.65) - sweepX;
            if (ds > -5.4 && ds < 5.4) l = Math.abs(ds) < 2.4 ? 1.0 : 0.96;
          }
          setP(x, y, 1, l);
        }
      }
    }
    // Small angular tech brackets above/below gauge
    for (let x = 52; x <= 122; x++) {
      if (Math.abs(x - 69) < 2 || Math.abs(x - 104) < 2) continue;
      setP(x, 53, 1, x < 90 ? 0.86 : 0.48);
      setP(x, 54, 1, x < 90 ? 0.86 : 0.48);
      setP(x, 102, 1, 0.24);
      setP(x, 103, 1, 0.24);
    }

    // 2: Bold pulsing shield crest emblem anchored on left end
    const sx = 37, sy = 78;
    for (let y = 45; y <= 111; y++) {
      const k = (y - 45) / 66;
      let hw;
      if (k < 0.16) hw = 15 + (k / 0.16) * 9.8;
      else if (k < 0.56) hw = 24.8 - (k - 0.16) * 5.4;
      else hw = 22.6 * Math.pow(1 - (k - 0.56) / 0.44, 0.8);
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        const ax = Math.abs(x - sx);
        const bd = Math.min(hw - ax, y - 45, 111 - y);
        let l;
        if (bd < 6.2) {
          l = (x < sx && y < 82) ? 1.0 : (y > 91 || x > sx + 10) ? 0.22 : 0.72;
          if (bd > 4.8) l = 0.04;
        } else {
          l = (x < sx) ? (pulse ? 0.88 : 0.46) : (pulse ? 0.68 : 0.26);
          if ((ax <= 2.5 && y >= 58 && y <= 94) || (Math.abs(y - 76) <= 2.5 && ax <= 11)) {
            l = 1.0;
          }
        }
        setP(x, y, 2, l);
      }
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shieldgauge_mono;
},
function(){
const ultimategauge_mono = (() => {
  // 必殺技チャージゲージ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function seg(x0, y0, x1, y1, r, p, fn) {
    const st = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    const ri = Math.ceil(r);
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) setP(bx + dx, by + dy, p, fn(dx / r, dy / r, k));
        }
      }
    }
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let fillFrac, burst = false;
    if (t < 32) fillFrac = 0.22 + (t / 32) * 0.78;
    else if (t < 40) { fillFrac = 1.0; burst = true; }
    else fillFrac = 0.22;
    const flash = burst && (t >= 33 && t <= 37);
    clear();

    // 1: Ornate golden wing ornaments sweeping off both ends of gauge
    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const bx = 78 + side * 42;
        const by = 78 + (f - 1) * 10.5;
        const tx = 78 + side * (59 - f * 4.6);
        const ty = 57 + f * 18.0;
        seg(bx, by, tx, ty, 5.0 - f * 0.75, 1 + f, (dx, dy, k) => {
          if (flash) return 1.0;
          return dy < -0.2 ? (k > 0.5 ? 1.0 : 0.88) : dy > 0.4 ? 0.28 : 0.64;
        });
      }
    }

    // 4: Horizontal beveled golden frame & charging glowing liquid
    const xL = 31, xR = 125, yT = 59, yB = 97;
    const fillX = xL + 9 + Math.round((xR - xL - 18) * fillFrac);
    for (let y = yT; y <= yB; y++) {
      const bevel = Math.abs(y - 78) > 13 ? 4 : 0;
      for (let x = xL + bevel; x <= xR - bevel; x++) {
        const isBorder = (y <= yT + 7 || y >= yB - 7 || x <= xL + 7 || x >= xR - 7);
        if (isBorder) {
          let l = flash ? 1.0 : (y <= yT + 3 ? 1.0 : y <= yT + 5 ? 0.82 : y >= yB - 4 ? 0.26 : 0.62);
          if (!flash && (y === yT + 7 || y === yB - 7 || x === xL + 7 || x === xR - 7)) l = 0.04;
          setP(x, y, 4, l);
        } else if (x <= fillX) {
          const u = (x - (xL + 8)) / Math.max(1, xR - xL - 16);
          const ly = y - 78;
          const wave = Math.sin(u * 12 - t * 0.55) * 2.4;
          let l;
          if (flash) l = 1.0;
          else if (Math.abs(ly - wave) < 2.8) l = 1.0;
          else if (Math.abs(ly) < 6.4) l = u > 0.7 ? 1.0 : 0.84;
          else if (ly < 0) l = 0.56;
          else l = 0.28;
          if (x >= fillX - 4 && !burst) l = 1.0;
          setP(x, y, 4, l);
        } else {
          setP(x, y, 4, 0.12);
        }
      }
    }

    // 5: Top & bottom central star-gem finials
    for (const sgn of [-1, 1]) {
      const gy = 78 + sgn * 21;
      seg(78, gy, 78, gy, 6.2, 5, (dx, dy) => flash ? 1.0 : (dy < 0 ? 1.0 : 0.42));
      seg(78, gy, 78, gy, 2.5, 6, () => 1.0);
    }

    // Burst rays at 100% full charge!
    if (flash) {
      for (let d = 2; d <= 13; d++) {
        seg(78, 48 - d, 78, 48 - d, 1.5, 7, () => 1.0);
        seg(78, 108 + d, 78, 108 + d, 1.5, 7, () => 1.0);
        seg(25 - d, 78, 25 - d, 78, 1.5, 7, () => 1.0);
        seg(131 + d, 78, 131 + d, 78, 1.5, 7, () => 1.0);
      }
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ultimategauge_mono;
},
function(){
const minimapkey_mono = (() => {
  // ミニマップ鍵印　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const ca = Math.cos(0.78), sa = Math.sin(0.78);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 10.8);
    const sparkle = (t >= 20 && t <= 28);
    clear();

    const cx = 78;
    // 1: Small dark-dithered circular map marker pedestal base with shrinking contact shadow
    for (let dy = -15; dy <= 22; dy++) {
      for (let dx = -45; dx <= 45; dx++) {
        const dBot = Math.hypot(dx / 44, (dy - 5.4) / 15.5);
        const dTop = Math.hypot(dx / 44, dy / 14.8);
        if (dTop <= 1) {
          let l = dy < -4 && dx < 12 ? 0.62 : dy > 6 ? 0.24 : 0.40;
          if (Math.abs(dTop - 0.85) < 0.12 && dy < 0) l = 0.96;
          const sh = 1 - bounce * 0.036;
          if (Math.hypot(dx / (24 * sh), dy / (7.5 * sh)) < 1) l = 0.06;
          setP(cx + dx, 112 + dy, 1, l);
        } else if (dBot <= 1 && dy >= 0) {
          setP(cx + dx, 112 + dy, 1, dy > 11 || dx > 20 ? 0.16 : 0.30);
        }
      }
    }

    // 2: Ornate floating golden key angled diagonally above pedestal
    const ox = cx, oy = 67 - bounce;
    function plotL(u, v, l) {
      setP(ox + u * sa + v * ca, oy - u * ca + v * sa, 2, l);
    }

    for (let du = -45; du <= -6; du += 0.85) {
      for (let dv = -20; dv <= 20; dv += 0.8) {
        const d = Math.hypot((du + 26) / 18.2, dv / 17.6);
        if (d > 1 || d < 0.44) continue;
        plotL(du, dv, (dv < -2 && du < -17) ? 1.0 : dv < 4 ? 0.86 : d > 0.85 ? 0.34 : 0.64);
      }
    }
    for (let du = -9; du <= 47; du += 0.85) {
      const collar = (du >= -9 && du <= -2);
      const hw = collar ? 9.0 : 4.8;
      for (let dv = -hw; dv <= hw; dv += 0.8) {
        plotL(du, dv, dv < -1.0 ? 1.0 : dv > 2.2 ? 0.32 : 0.78);
      }
    }
    for (let du = 24; du <= 32; du += 0.85) {
      for (let dv = 4; dv <= 18.2; dv += 0.8) plotL(du, dv, du < 28 ? 0.88 : 0.34);
    }
    for (let du = 36; du <= 46; du += 0.85) {
      for (let dv = 4; dv <= 22.5; dv += 0.8) plotL(du, dv, du < 41 ? 0.88 : 0.34);
    }

    flush();

    if (sparkle) {
      const sx = Math.round(ox + 43 * sa + 15 * ca);
      const sy = Math.round(oy - 43 * ca + 15 * sa);
      const len = (t === 24) ? 11 : 6;
      for (let d = -len - 1; d <= len + 1; d++) {
        plotRaw(sx + d, sy - 1, 2); plotRaw(sx + d, sy + 1, 2);
        plotRaw(sx - 1, sy + d, 2); plotRaw(sx + 1, sy + d, 2);
      }
      for (let d = -len; d <= len; d++) {
        plotRaw(sx + d, sy, 1); plotRaw(sx, sy + d, 1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapkey_mono;
},
function(){
const minimapstairs_mono = (() => {
  // ミニマップ階段印　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph * 4)) * 8.6);
    clear();

    const cx = 78, cy = 78;
    // 1: Chunky beveled circular map marker frame
    for (let dy = -58; dy <= 58; dy++) {
      for (let dx = -58; dx <= 58; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 58) continue;
        if (d >= 44) {
          let l = dy < -13 && dx < 17 ? 0.96 : dy > 22 || dx > 26 ? 0.30 : 0.66;
          if (d >= 44 && d < 47.5) l = 0.04; // crisp inner bevel ring
          setP(cx + dx, cy + dy, 1, l);
        } else {
          setP(cx + dx, cy + dy, 1, dy < -13 ? 0.24 : 0.10);
        }
      }
    }

    // 2: Three crisp descending white stone stairs steps inside circle
    for (let s = 0; s < 3; s++) {
      const x0 = 45 + s * 13;
      const x1 = 109;
      const yTop = 65 + s * 15;
      const yBot = yTop + 13;
      for (let y = yTop; y <= yBot; y++) {
        for (let x = x0; x <= x1; x++) {
          if (Math.hypot(x - cx, y - cy) >= 43.0) continue;
          let l = (y <= yTop + 5) ? 1.0 : (y <= yTop + 7) ? 0.72 : 0.44;
          if (x <= x0 + 1 && y > yTop + 2) l = 0.86;
          setP(x, y, 2, l);
        }
      }
      for (let x = x0; x <= x1; x++) {
        if (Math.hypot(x - cx, yTop - 2 - cy) < 43.0) {
          setP(x, yTop - 1, 2, 0.04);
          setP(x, yTop - 2, 2, 0.04);
        }
      }
    }

    // 3: Bouncy crisp white downward indicator arrow above stairs
    const ax = 85, ay = 52 + bounce;
    for (let r = 0; r <= 13; r++) {
      const hw = 13 - r;
      for (let dx = -hw; dx <= hw; dx++) {
        setP(ax + dx, ay + r - 6, 3, (r === 0 || dx < 0) ? 1.0 : 0.88);
      }
    }
    for (let y = ay - 15; y <= ay - 7; y++) {
      for (let dx = -3; dx <= 3; dx++) setP(ax + dx, y, 3, dx < 1 ? 1.0 : 0.86);
    }

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapstairs_mono;
},
function(){
const minimapsave_mono = (() => {
  // ミニマップ休息印　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const lum = new Float32Array(S * S);
  const part = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clear() { lum.fill(-1); part.fill(0); out.fill(0); }

  function setP(x, y, p, l) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const i = yi * S + xi;
    part[i] = p; lum[i] = l;
  }
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function flush() {
    for (let y = 4; y < S - 4; y++) {
      const r = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = r + x;
        const l = lum[i];
        if (l < 0) continue;
        const p = part[i];
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1]) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1]) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S]) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S]) { out[i] = 2; continue; }
        out[i] = l >= 0.96 ? 1 : l <= 0.03 ? 2 : (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l ? 1 : 2;
      }
    }
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (lum[i] < 0) continue;
        if (lum[i - 1] >= 0 && lum[i + 1] >= 0 && lum[i - S] >= 0 && lum[i + S] >= 0) continue;
        for (let dy = -2; dy <= 3; dy++) {
          for (let dx = -2; dx <= 3; dx++) {
            if (dx * dx + dy * dy > ((dx > 0 || dy > 0) ? 9 : 6)) continue;
            const ni = (y + dy) * S + (x + dx);
            if (lum[ni] < 0) out[ni] = 2;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0.35;
    const bounce = Math.round(Math.sin(ph * 2) * 4.6);
    const starBright = (Math.sin(ph * 4) > 0.25);
    clear();

    const cx = 78, cy = 78;
    // 1: Beveled diamond frame pulsing softly
    for (let dy = -60; dy <= 60; dy++) {
      for (let dx = -60; dx <= 60; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > 60) continue;
        if (man >= 43) {
          let l;
          if (man <= 45) l = 0.04;
          else if (pulse && dy < 0) l = 1.0;
          else if (dy < -8 && dx < 21) l = 0.90;
          else if (dy > 17 || dx > 21) l = 0.32;
          else l = 0.62;
          setP(cx + dx, cy + dy, 1, l);
        } else {
          setP(cx + dx, cy + dy, 1, 0.14);
        }
      }
    }

    // 2: Luminous floating water droplet in center
    const dyDrop = cy + bounce;
    for (let y = -28; y <= 24; y++) {
      let hw;
      if (y < 0) hw = ((y + 28) / 28) * 20.5;
      else {
        const k = y / 24;
        hw = Math.sqrt(Math.max(0, 1 - k * k)) * 21.0;
      }
      for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        if (Math.abs(x) > hw) continue;
        const rel = x / Math.max(1, hw);
        let l = y < -4 ? 0.96 : rel > 0.35 || y > 15 ? 0.42 : 0.72;
        if (pulse && y < -8 && x < 4) l = 1.0;
        setP(cx + x, dyDrop + y, 2, l);
      }
    }
    // Crisp curved specular droplet highlight
    for (let s = 0; s < 10; s++) {
      setP(cx - 9 + (s > 6 ? 2 : 0), dyDrop + 2 + s, 2, 1.0);
      setP(cx - 8 + (s > 6 ? 2 : 0), dyDrop + 2 + s, 2, 1.0);
    }

    flush();

    // Small cross-star twinkle floating upper-right of droplet
    const sx = cx + 17, sy = cy - 19 - Math.round(bounce * 0.5);
    const r = starBright ? 6 : 3;
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(sx + d, sy - 1, 2); plotRaw(sx + d, sy + 1, 2);
      plotRaw(sx - 1, sy + d, 2); plotRaw(sx + 1, sy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(sx + d, sy, 1); plotRaw(sx, sy + d, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapsave_mono;
}
]);
