window.pixelBatch("3381-iso",[
function(){
const utilitybelt_iso = (() => {
  // 冒険者の薬瓶ベルト (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1a0e12", // 1 outline
    "#482616", // 2 leather shadow (right)
    "#764224", // 3 leather mid (left)
    "#a46234", // 4 leather bright (top)
    "#7e4e12", // 5 brass shadow
    "#ce9424", // 6 brass mid
    "#fad04e", // 7 brass bright
    "#a4c2dc", // 8 glass rim shade
    "#e0f2ff", // 9 glass highlight
    "#ffffff", // 10 pure glass glint
    "#981626", // 11 red potion deep
    "#e42e3e", // 12 red potion bright
    "#ff868e", // 13 red potion glow
    "#164aa8", // 14 blue potion deep
    "#3090ee", // 15 blue potion bright
    "#90daff", // 16 blue potion glow
    "#885c36", // 17 cork stopper
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 40;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function ball3(cu, cv, ch, r, fn) {
    const cx = ox + cu - cv, cy = oy + (cu + cv) * 0.5 - ch, cd = cu + cv + ch;
    const rx = Math.ceil(r * 1.45), ry = Math.ceil(r * 1.3);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const p0u = dx * 0.5, p0v = -dx * 0.5, p0h = -dy;
        const B = 2 * (p0u + p0v + p0h);
        const C = p0u * p0u + p0v * p0v + p0h * p0h - r * r;
        const disc = B * B - 12 * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / 6;
        const u = p0u + t, v = p0v + t, h = p0h + t;
        putS(cx + dx, cy + dy, cd + u + v + h, fn(u / r, v / r, h / r));
      }
    }
  }
  function vial3(cu, cv, ch, isRed, glow) {
    // Cork stopper & glass neck
    for (let h = ch + 5.2; h <= ch + 9.2; h += 0.65) {
      const r = h > ch + 7.2 ? 2.1 : 1.8;
      for (let a = 0; a < Math.PI * 2; a += 0.35)
        put3(cu + Math.cos(a) * r, cv + Math.sin(a) * r, h,
          h > ch + 7.6 ? (Math.sin(a) > 0 ? 17 : 2) : (Math.sin(a) > 0 ? 9 : 8));
    }
    // Round glass flask body with glowing colored potion inside!
    ball3(cu, cv, ch, 5.1, (nu, nv, nh) => {
      if (nh > 0.38) return nv > 0 ? 9 : 8;
      if (Math.hypot(nu + 0.3, nv - 0.5, nh - 0.25) < 0.28) return 10;
      if (isRed) return nh < -0.45 ? 11 : (glow && nh > 0.08 ? 13 : 12);
      return nh < -0.45 ? 14 : (glow && nh > 0.08 ? 16 : 15);
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph * 4)) * 1.6;
    const s1 = Math.sin(ph * 4) * 1.4;
    const s2 = Math.sin(ph * 4 + 0.8) * 1.4;
    const s3 = Math.sin(ph * 4 + 1.6) * 1.4;
    const glowR = (t % 24 < 6);
    const glowB = ((t + 12) % 24 < 6);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // 3D curved oval leather belt loop tilted cleanly in 2:1 iso!
    const ru = 16.5, rv = 19.5;
    for (let h = 2; h <= 11.5; h += 0.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.035) {
        const u = Math.cos(a) * ru, v = Math.sin(a) * rv;
        const inner = Math.sin(a) < 0 && Math.cos(a) < -0.2;
        const isEdge = h > 10.6 || h < 2.8;
        const stitch = (h > 9.4 && h < 10.2) && (Math.round(a * 16) % 2 === 0);
        let c = inner ? 2 : (h > 10.6 ? 4 : h < 2.8 ? 2 : Math.cos(a) > 0.4 ? 2 : 3);
        if (stitch) c = 2;
        if (!inner && !isEdge && Math.abs(Math.sin(a)) > 0.65 && Math.abs(h - 6.8) < 0.8 && Math.cos(a) > 0.25) c = 1;
        put3(u, v, h, c);
        if (h > 10.8) put3(u * 0.9, v * 0.9, h, 4);
      }
    }

    // Ornate square brass center buckle at front (+u, v=0)!
    for (let h = 0.5; h <= 13.0; h += 0.5) {
      for (let v = -5.5; v <= 5.5; v += 0.5) {
        const border = h < 2.8 || h > 10.8 || Math.abs(v) > 3.2;
        if (!border && Math.abs(h - 6.8) > 0.9) continue;
        put3(ru + 1.0, v, h, !border ? (v > 0 ? 7 : 6) : (h > 10.8 || v > 3.2 ? 7 : h < 2.8 || v < -3.2 ? 5 : 6));
        put3(ru + 0.1, v, h, 5);
      }
    }

    // Leather utility pouch hanging on right-front side (a = -0.95)!
    const pu = 8.5, pv = -17.5, phTop = 0 - bounce * 0.5;
    for (let u = pu - 4.5; u <= pu + 4.5; u += 0.55)
      for (let v = pv - 3.5; v <= pv + 3.5; v += 0.55)
        for (let h = phTop - 13; h <= phTop; h += 0.6) {
          const onShell = u >= pu + 3.8 || v <= pv - 2.8 || h >= phTop - 0.7 || v >= pv + 2.8;
          if (!onShell) continue;
          const flap = h >= phTop - 5.5;
          let c = h >= phTop - 0.7 ? 4 : flap ? (u > pu + 2.5 ? 3 : 4) : (u > pu + 3.5 ? 2 : 3);
          if (Math.abs(h - (phTop - 5.5)) < 0.7) c = 2;
          put3(u, v, h, c);
        }
    put3(pu + 4.8, pv, phTop - 6.2, 7); put3(pu + 4.8, pv, phTop - 7.5, 5);

    // Three dangling round glass potion vials bouncing in walking rhythm (Red, Blue, Red)!
    const vPos = [
      [14.5, 11.5, -13 - bounce, true, s1, glowR],
      [6.5, 18.5, -15 - (1.6 - bounce), false, s2, glowB],
      [-4.5, 20.0, -13 - bounce, true, s3, glowR],
    ];
    for (const [vu, vv, vh, isRed, sw, gl] of vPos) {
      for (let h = vh + 8.5; h <= 2.8; h += 0.7) {
        put3(vu + sw * 0.3, vv + sw * 0.4, h, 6);
        put3(vu + 0.6 + sw * 0.3, vv + sw * 0.4, h, 5);
      }
      vial3(vu + sw * 0.6, vv + sw * 0.8, vh, isRed, gl);
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return utilitybelt_iso;
},
function(){
const shadowdagger_iso = (() => {
  // 影縫いの双短剣 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#120c1a", // 1 deep void outline
    "#282438", // 2 black-iron shadow
    "#464262", // 3 black-iron mid
    "#7a769e", // 4 steel edge bright
    "#e2e8ff", // 5 cold white glint
    "#ffffff", // 6 pure flash
    "#4e1a7a", // 7 dark purple smoke
    "#923ad6", // 8 purple rune bright
    "#d694ff", // 9 rune sparkle
    "#3c1a2a", // 10 hilt leather dark
    "#6e2e48", // 11 hilt leather mid
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 40;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }

  function dagger3(axDir, flipCurve, zOff, sweepS, t, seed) {
    // Broad iconic crossed X-layout tilted in 2:1 iso (both blades broadside to camera!)
    const axU = axDir > 0 ? 0.58 : -0.58;
    const axV = axDir > 0 ? -0.34 : 0.34;
    const axH = 0.56;
    const bxU = axDir > 0 ? 0.34 : -0.35;
    const bxV = axDir > 0 ? 0.48 : 0.35;
    const bxH = axDir > 0 ? -0.68 : -0.78;
    const nu = -0.42, nv = 0.60, nh = 0.68;
    const dPt = (s, w, th, c) =>
      put3(axU * s + bxU * w + nu * (th + zOff),
           axV * s + bxV * w + nv * (th + zOff),
           axH * s + bxH * w + nh * (th + zOff), c);

    // Thin dark purple smoke trails rising from blade tip!
    for (let k = 0; k <= 12; k++) {
      const f = k / 12;
      const s = 23 + f * 9;
      const w = flipCurve * (f * 3) + Math.sin(t * 0.25 + f * 4.5 + seed) * 2.0;
      if ((k + Math.floor(t / 2)) % 3 === 0 && f > 0.65) continue;
      dPt(s, w, 0.8, f < 0.4 ? 8 : 7);
    }
    // Pommel
    for (let s = -25; s <= -20; s += 0.5) {
      const hw = s < -22.5 ? (s + 25) * 0.9 : (-20 - s) * 0.9;
      for (let w = -hw; w <= hw; w += 0.5)
        for (let th = -1.6; th <= 1.6; th += 0.85)
          dPt(s, w, th, th > 0.4 || w < 0 ? 4 : 2);
    }
    // Dark purple leather grip
    for (let s = -20; s <= -9; s += 0.5) {
      const band = (Math.floor(s + 30) % 3 === 0);
      for (let a = 0; a < Math.PI * 2; a += 0.4)
        dPt(s, Math.cos(a) * 2.2, Math.sin(a) * 2.0, band ? 10 : 11);
    }
    // Thick 3D curved black-iron blade with glowing purple runes!
    for (let s = -8; s <= 25; s += 0.5) {
      const frac = (s + 8) / 33;
      const curve = flipCurve * (frac * frac * 6.8);
      const hw = frac < 0.62 ? 4.3 : Math.max(0, (1 - frac) * 11.4);
      const thPeak = frac > 0.72 ? Math.max(0.8, (1 - frac) * 8.0) : 2.2;
      for (let dw = -hw; dw <= hw; dw += 0.5) {
        const aw = Math.abs(dw);
        const thS = (1 - (aw / Math.max(0.6, hw)) * 0.8) * thPeak;
        for (let th = -thS; th <= thS; th += 0.85) {
          const top = th >= thS - 0.85;
          let c;
          if (!top) c = 2;
          else if (aw > hw - 1.1) c = dw * flipCurve < 0 ? 4 : 2;
          else if (aw < 0.95 && frac > 0.12 && frac < 0.72) c = (Math.floor(s) % 3 === 0) ? 9 : 8;
          else c = dw * flipCurve < 0 ? 3 : 2;
          if (top && Math.abs(s - sweepS) < 2.2) c = aw < 1.3 ? 6 : 5;
          dPt(s, curve + dw, th, c);
        }
      }
    }
    // Swept jagged guard
    for (let w = -8.5; w <= 8.5; w += 0.5)
      for (let ds = -2.0; ds <= 2.0; ds += 0.5)
        for (let th = -2.2; th <= 2.2; th += 0.9)
          dPt(-9 + Math.abs(w) * 0.35 + ds, w, th, th > 0.8 || ds > 0.6 ? 4 : 2);
    dPt(-9, 0, 2.5, 8);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep1 = t < 24 ? -8 + (t / 24) * 35 : -99;
    const sweep2 = t >= 24 ? -8 + ((t - 24) / 24) * 35 : -99;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Crossed pair of 3D curved shadow daggers (offset in depth so zero Z-fighting!)
    dagger3(-1, -1, -2.5, sweep2, t, 2.2);
    dagger3(1, 1, 2.5, sweep1, t, 0.0);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowdagger_iso;
},
function(){
const hourglassorb_iso = (() => {
  // 刻戻しの魔導砂時計 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1a1224", // 1 deep indigo outline
    "#7e4e12", // 2 wing gold shadow (right)
    "#ce9422", // 3 gold mid (left)
    "#fad048", // 4 gold bright (top)
    "#fff4a2", // 5 gold highlight
    "#a4c6e8", // 6 glass edge blue-silver
    "#e0f2ff", // 7 glass highlight
    "#421a6c", // 8 deep purple interior
    "#7e30c6", // 9 star sand dark
    "#c260fc", // 10 star sand bright
    "#f4c0ff", // 11 sparkling sand glow
    "#ffffff", // 12 pure white star grain
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function ball3(cu, cv, ch, r, fn) {
    const cx = ox + cu - cv, cy = oy + (cu + cv) * 0.5 - ch, cd = cu + cv + ch;
    const rx = Math.ceil(r * 1.45), ry = Math.ceil(r * 1.3);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const p0u = dx * 0.5, p0v = -dx * 0.5, p0h = -dy;
        const B = 2 * (p0u + p0v + p0h);
        const C = p0u * p0u + p0v * p0v + p0h * p0h - r * r;
        const disc = B * B - 12 * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / 6;
        const u = p0u + t, v = p0v + t, h = p0h + t;
        putS(cx + dx, cy + dy, cd + u + v + h, fn(u / r, v / r, h / r));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bobH = Math.sin(ph * 2) * 2.2;
    const swayU = Math.cos(ph) * 0.8;
    const fillWave = Math.sin(ph * 2) * 1.2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Small ornate golden angel wings flanking hourglass frame!
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bv = side * 12, bh = 5 - f * 3.5 + bobH;
        const tv = side * (25 - f * 2.6), th = 12 - f * 6.0 + bobH + Math.sin(ph * 2) * 1.5;
        const steps = 8;
        for (let s = 0; s <= steps; s++) {
          const k = s / steps;
          ball3(swayU - k * 2, bv + (tv - bv) * k, bh + (th - bh) * k, 2.3 - f * 0.28,
            (nu, nv, nh) => nh > 0.25 ? (k > 0.55 ? 5 : 4) : nh < -0.35 ? 2 : 3);
        }
      }
    }

    // Translucent 3D hourglass glass bulbs containing glowing purple star sand!
    for (let h = -16; h <= 16; h += 0.48) {
      const ah = Math.abs(h);
      let r;
      if (ah < 2) r = 2.6;
      else if (ah < 11) r = 2.6 + Math.sin(((ah - 2) / 9) * Math.PI * 0.5) * 7.6;
      else r = 10.2 - (ah - 11) * 0.2;
      const da = Math.min(0.18, 0.45 / r);
      for (let a = 0; a < Math.PI * 2; a += da) {
        const u = Math.cos(a) * r + swayU, v = Math.sin(a) * r;
        const front = Math.cos(a) + Math.sin(a) > 0;
        let c = front ? (Math.sin(a) > 0.3 ? 7 : 6) : 8;
        // Glowing purple star sand inside both chambers
        if (h > 0 && h < 10 + fillWave) {
          c = h < 5 ? 10 : 9;
          if (((Math.round(a * 6) + Math.round(h)) % 4 === 0) && h < 9) c = 11;
        }
        if (h < 0 && h < -10 + fillWave) {
          c = h > -13 ? 10 : 9;
          if (((Math.round(a * 5) + Math.round(h) + t) % 5 === 0)) c = 12;
        }
        if (Math.sin(a) > 0.72 && Math.cos(a) < 0.2 && ah > 2.5 && ah < 14) c = 7;
        put3(u, v, h + bobH, c);
      }
    }

    // Reverse-flowing glowing purple star sand grains floating UPWARD through center neck!
    for (let k = 0; k < 6; k++) {
      const life = (t + k * 8) % 48;
      const u = life / 48;
      const gh = -11 + u * 22 + bobH;
      const gv = Math.sin(u * Math.PI * 3 + k) * (u < 0.3 || u > 0.7 ? 2.2 : 0.6);
      put3(swayU + 2.8, gv, gh, k % 2 === 0 ? 12 : 11);
    }

    // Beveled golden circular end-caps & sleek side frame struts!
    for (const sgn of [-1, 1]) {
      const capH = bobH + sgn * 17.5;
      for (let dh = -2.2; dh <= 2.2; dh += 0.55) {
        const rCap = Math.abs(dh) > 1.5 ? 11.4 : 12.6;
        const da = 0.42 / rCap;
        for (let a = 0; a < Math.PI * 2; a += da) {
          const u = Math.cos(a) * rCap + swayU, v = Math.sin(a) * rCap;
          put3(u, v, capH + dh, dh > 1.2 ? 5 : Math.sin(a) > 0.2 ? 4 : Math.cos(a) > 0.4 ? 2 : 3);
        }
      }
      // Solid top cap surface
      for (let u = -11; u <= 11; u += 0.65)
        for (let v = -11; v <= 11; v += 0.65)
          if (u * u + v * v <= 125) put3(swayU + u, v, capH + 2.2, v > 2 ? 5 : u > 3 ? 3 : 4);
      // Finial jewel
      ball3(swayU, 0, capH + sgn * 3.5, 2.0, (nu, nv, nh) => nh > 0.2 ? 5 : 3);
      // Thin golden frame struts linking caps
      for (let h = -16; h <= 16; h += 0.6) {
        put3(swayU + 0.5, sgn * 11.2, h + bobH, sgn > 0 ? 4 : 3);
        put3(swayU - 0.5, sgn * 11.8, h + bobH, sgn > 0 ? 3 : 2);
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hourglassorb_iso;
},
function(){
const lanternshield_iso = (() => {
  // ランタン仕込みの盾 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#16121c", // 1 outline
    "#363c52", // 2 iron rim shadow
    "#687290", // 3 iron mid
    "#a4b0d0", // 4 iron bright
    "#e2ecfc", // 5 iron rim dull glint
    "#62381e", // 6 dark oak shield face shadow
    "#92562e", // 7 wood mid plank
    "#ba7844", // 8 wood light plank
    "#764c12", // 9 brass lattice dark
    "#c68e22", // 10 brass mid
    "#f8cc48", // 11 brass bright
    "#c23416", // 12 warm lantern deep orange
    "#f87a1c", // 13 lantern orange flame
    "#ffd04a", // 14 lantern bright amber
    "#fffac6", // 15 lantern white-warm core
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 42;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || iyClamp(sy)) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }
  function iyClamp(sy) { return sy < 2 || sy >= S - 2; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flicker = Math.sin(ph * 6) * 0.55 + Math.cos(ph * 4) * 0.45;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D beveled iron-rimmed round oak dungeon shield facing +u (right-front)
    const R = 26.5, thick = 5.4;
    for (let h = -R; h <= R; h += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const d = Math.hypot(v, h) / R;
        if (d > 1) continue;
        const domeU = Math.sqrt(Math.max(0, 1 - d * d)) * 2.4;
        let c;
        if (d > 0.77) {
          const a = Math.atan2(h, v);
          const lit = Math.cos(a - ph) > 0.65;
          c = d > 0.91 ? (h > 4 && v > -6 ? 4 : 2) : (lit ? 5 : h > 4 && v > 0 ? 4 : h < -8 || v < -8 ? 2 : 3);
          const rv = ((a + Math.PI) / (Math.PI * 2)) * 8;
          if (Math.abs(rv - Math.round(rv)) < 0.08 && Math.abs(d - 0.86) < 0.05) c = 5;
        } else {
          const plank = (Math.abs((Math.round(v) + 24) % 7) === 0);
          const glow = Math.hypot(v / 14, h / 14);
          c = plank ? 6 : (glow < 0.72 ? 8 : v > 3 && h > 0 ? 7 : 6);
        }
        put3(domeU + thick * 0.5, v, h, c);
        if (d > 0.92) {
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.85)
            put3(domeU + du, v, h, h > 8 ? 4 : 2);
        }
      }
    }

    // Embedded projecting 3D brass-grated magic lantern housing at center!
    const rL = 12.2, projU = 7.4;
    for (let h = -rL; h <= rL; h += 0.5) {
      for (let v = -rL; v <= rL; v += 0.5) {
        const d = Math.hypot(v, h) / rL;
        if (d > 1) continue;
        if (d > 0.74) {
          const c = h > 2 && v > -2 ? 11 : h < -3 || v < -3 ? 9 : 10;
          put3(projU, v, h, c);
          if (d > 0.84) {
            for (let du = 2.6; du < projU; du += 0.8)
              put3(du, v, h, h > 2 ? 10 : 9);
          }
        } else {
          const fd = Math.hypot(v + flicker * 0.7, h + 0.5);
          let c = fd < 2.6 + flicker * 0.4 ? 15 : fd < 4.8 + flicker * 0.4 ? 14 : fd < 6.8 ? 13 : 12;
          if (Math.abs(v) < 0.75 || Math.abs(h) < 0.75) c = (v > 0 || h > 0) ? 11 : 9;
          put3(projU - 0.5, v, h, c);
        }
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lanternshield_iso;
},
function(){
const dragonfangspear_iso = (() => {
  // 竜牙の螺旋槍 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0c14", // 1 outline
    "#66101c", // 2 crimson spiral dark
    "#ba202a", // 3 crimson spiral mid
    "#fc4a44", // 4 glowing red mana pulse
    "#ffb294", // 5 mana hot highlight
    "#825212", // 6 gold trim shadow
    "#d69e24", // 7 gold mid
    "#fcde5c", // 8 gold bright
    "#76809e", // 9 dragon fang silver shadow
    "#bcc6e2", // 10 fang mid white-silver
    "#eef4ff", // 11 fang bright sheen
    "#ffffff", // 12 pure white tip flash
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 40;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }

  // Broad iconic diagonal 3D basis matching batch 2b swords!
  const axU = 0.62, axV = -0.34, axH = 0.56;
  const bxU = 0.34, bxV = 0.48, bxH = -0.68;
  const txU = -0.42, txV = 0.60, txH = 0.68;
  const tL = Math.hypot(txU, txV, txH);
  const nu = txU / tL, nv = txV / tL, nh = txH / tL;
  function sw(s, w, th, c) {
    put3(axU * s + bxU * w + nu * th, axV * s + bxV * w + nv * th, axH * s + bxH * w + nh * th, c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const manaS = -2 + (t / 30) * 38;
    const tipFlash = (t >= 26 && t <= 32);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Gold butt-spike cap
    for (let s = -34; s <= -28; s += 0.5) {
      const hw = (s + 34) * 0.48;
      for (let w = -hw; w <= hw; w += 0.5)
        for (let th = -hw * 0.7; th <= hw * 0.7; th += 0.85)
          sw(s, w, th, w < 0 || th > 0.2 ? 8 : 6);
    }

    // Long red & gold spiral-wrapped cylindrical spear shaft!
    for (let s = -28; s <= 6; s += 0.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        const w = Math.cos(a) * 2.3, th = Math.sin(a) * 2.1;
        const isGold = ((s + w * 1.4 + 40) % 7 < 2.2);
        sw(s, w, th, isGold ? (th > 0 ? 8 : 6) : (th > 0.2 ? 3 : 2));
      }
    }

    // Ornate golden wing-collar guard anchoring the massive dragon fang!
    for (const sgn of [-1, 1]) {
      for (let w = 0; w <= 10; w += 0.5) {
        const sBase = 6 + w * 0.48;
        const dsMax = w < 5 ? 2.6 : 1.7;
        for (let ds = -dsMax; ds <= dsMax; ds += 0.5)
          for (let th = -2.4; th <= 2.4; th += 0.9)
            sw(sBase + ds, sgn * w, th, th > 0.8 || ds > 0.5 ? 8 : ds < -0.6 ? 6 : 7);
      }
    }

    // Massive curved beveled silver 3D dragon-fang spearhead!
    for (let s = 7; s <= 35; s += 0.5) {
      const frac = (s - 7) / 28;
      const curve = Math.sin(frac * Math.PI) * 1.5;
      const hw = frac < 0.22 ? 5.0 + frac * 4 : Math.max(0, (1 - frac) * 7.5);
      const thPeak = frac > 0.72 ? Math.max(0.8, (1 - frac) * 8.0) : 2.6;
      for (let dw = -hw; dw <= hw; dw += 0.5) {
        const aw = Math.abs(dw);
        const thS = (1 - (aw / Math.max(0.6, hw)) * 0.8) * thPeak;
        for (let th = -thS; th <= thS; th += 0.85) {
          const top = th >= thS - 0.85;
          let c;
          if (!top) c = 9;
          else if (aw > hw - 1.15) c = dw < 0 ? 11 : 9;
          else if (aw < 1.15 && frac < 0.8) {
            const dMana = Math.abs(s - manaS);
            c = dMana < 3.0 ? 5 : dMana < 6.0 ? 4 : 2;
          } else c = dw < 0 ? 10 : 9;
          if (top && tipFlash && frac > 0.65) c = aw < 1.8 ? 12 : 11;
          sw(s, curve + dw, th, c);
        }
      }
    }

    // Streaming crimson tassel banner waving beneath collar!
    for (let k = 0; k <= 10; k++) {
      const f = k / 10;
      const wave = Math.sin((t / N) * Math.PI * 4 + f * 3.5) * 1.8;
      sw(4 - f * 8, 4.5 + f * 4.5 + wave, -1.2, f < 0.5 ? 3 : 2);
      sw(4 - f * 8, 5.5 + f * 4.5 + wave, -0.5, 4);
    }

    // Crisp white flash starburst at spear tip!
    if (tipFlash) {
      const len = (t === 29) ? 6 : 4;
      for (let d = -len; d <= len; d++) {
        sw(34 + d, 0, 2.2, Math.abs(d) <= 1 ? 12 : 11);
        sw(34, d, 2.2, Math.abs(d) <= 1 ? 12 : 11);
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonfangspear_iso;
},
function(){
const shieldgauge_iso = (() => {
  // シールド耐久ゲージ (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#10162a", // 1 deep navy outline
    "#364466", // 2 steel-blue frame shadow (right)
    "#687ca8", // 3 silver-blue mid (left)
    "#b0c2e4", // 4 silver-blue bright (top)
    "#e4eeff", // 5 frame highlight
    "#10244a", // 6 inner dark track
    "#1a62b8", // 7 cyan hex dark
    "#30a6ee", // 8 cyan hex mid
    "#76deff", // 9 cyan hex bright
    "#e2faff", // 10 defense sheen white-cyan
    "#ffffff", // 11 pure white flash
    "#2056ae", // 12 shield badge blue dark
    "#4494f0", // 13 shield badge blue mid
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 42;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sweepU = -20 + (t / 30) * 58;
    const pulse = (Math.sin(ph * 4) > 0.3);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D isometric horizontal armored gauge bar along +u!
    const u0 = -16, u1 = 27, v0 = -4.5, v1 = 4.5, h0 = -8.5, h1 = 8.5;
    // Top cap (+h)
    for (let u = u0; u <= u1; u += 0.5)
      for (let v = v0; v <= v1; v += 0.5)
        put3(u, v, h1, u > u1 - 2.5 ? 4 : v > 2.5 ? 5 : 4);
    // Right end cap (+u)
    for (let v = v0; v <= v1; v += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u1, v, h, h > 4 ? 3 : 2);
    // Main left-front beveled face (+v) with 6 glowing cyan hexagonal armor cells!
    for (let u = u0; u <= u1; u += 0.5) {
      for (let h = h0; h <= h1; h += 0.5) {
        const cut = Math.abs(h) > 5.5 ? Math.abs(h) - 5.5 : 0;
        if (u > u1 - cut * 1.1) continue;
        const isBorder = h > h1 - 2.6 || h < h0 + 2.6 || u > u1 - 2.8 - cut * 1.1;
        if (isBorder) {
          let c = h > h1 - 1.5 ? 5 : h > h1 - 2.6 ? 1 : h < h0 + 1.5 ? 2 : h < h0 + 2.6 ? 1 : 3;
          put3(u, v1, h, c);
        } else {
          const relU = u - (u0 + 2);
          const cell = Math.floor(relU / 6.5);
          const lu = ((relU % 6.5) + 6.5) % 6.5;
          const gap = (lu < 1.0 || (lu < 1.8 && Math.abs(h) > 2.6));
          let c;
          if (gap || cell < 0 || cell > 5) c = 6;
          else {
            c = h > 2.0 ? 9 : h > -2.0 ? 8 : 7;
            if (Math.abs(h) > 4.6 && lu > 1.5 && lu < 5.5) c = 7;
            const ds = (u + h * 0.55) - sweepU;
            if (ds > -2.2 && ds < 2.2) c = Math.abs(ds) < 0.9 ? 11 : 10;
          }
          put3(u, v1 - 0.8, h, c);
        }
      }
    }

    // Small silver accent rails top/bottom
    for (let u = -12; u <= 20; u += 0.6) {
      if (Math.abs(u + 2) < 1.2 || Math.abs(u - 11) < 1.2) continue;
      put3(u, v1, h1 + 0.9, u < 5 ? 4 : 3);
      put3(u, v1, h0 - 0.9, 2);
    }

    // Bold pulsing 3D shield crest emblem anchored on left end (-u)!
    const su = -17.5;
    for (let h = -13.5; h <= 13.5; h += 0.5) {
      const k = (13.5 - h) / 27;
      let hw;
      if (k < 0.16) hw = 6.2 + (k / 0.16) * 4.0;
      else if (k < 0.56) hw = 10.2 - (k - 0.16) * 2.2;
      else hw = 9.3 * Math.pow(Math.max(0, 1 - (k - 0.56) / 0.44), 0.8);
      for (let du = -hw; du <= hw; du += 0.5) {
        const ad = Math.abs(du);
        const bd = Math.min(hw - ad, 13.5 - h, h + 13.5);
        let c;
        if (bd < 2.5) c = (du < 0 && h > 0) ? 5 : (h < -5 || du > 4) ? 2 : 4;
        else {
          c = du < 0 ? (pulse ? 9 : 13) : (pulse ? 8 : 12);
          if (ad < 1.2 && h > -7 && h < 7.5) c = pulse ? 11 : 10;
          if (Math.abs(h - 1.0) < 1.2 && ad < 4.8) c = pulse ? 11 : 10;
        }
        put3(su + du, v1 + 2.5, h, c);
        if (bd < 1.2) {
          put3(su + du, v1 + 1.5, h, 3);
          put3(su + du, v1 + 0.5, h, 2);
        }
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shieldgauge_iso;
},
function(){
const ultimategauge_iso = (() => {
  // 必殺技チャージゲージ (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#220e12", // 1 deep ember outline
    "#764610", // 2 gold frame dark (right)
    "#c2861e", // 3 gold frame mid (left)
    "#f8c63e", // 4 gold frame bright (top)
    "#fff29a", // 5 gold highlight
    "#341618", // 6 dark empty bar track
    "#a42216", // 7 fiery deep red liquid
    "#ea6016", // 8 blazing orange liquid
    "#ffb224", // 9 amber-gold liquid
    "#ffee92", // 10 platinum bright liquid
    "#fffff8", // 11 dazzling white flash
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 40;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function wingSeg(p0, p1, r0, r1, flash) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const st = 10;
    for (let i = 0; i <= st; i++) {
      const k = i / st;
      const cu = u0 + (u1 - u0) * k, cv = v0 + (v1 - v0) * k, ch = h0 + (h1 - h0) * k;
      const r = r0 + (r1 - r0) * k;
      for (let du = -r; du <= r; du += 0.65)
        for (let dh = -r; dh <= r; dh += 0.65)
          if (du * du + dh * dh <= r * r) {
            put3(cu + du, cv, ch + dh, flash ? 11 : (dh > 0.3 ? (k > 0.5 ? 5 : 4) : dh < -0.6 ? 2 : 3));
            put3(cu + du, cv - 0.8, ch + dh, flash ? 11 : 2);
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
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Ornate golden wing ornaments sweeping off both ends!
    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const bu = side * 19.5, bh = (1 - f) * 4.5;
        const tu = side * (28 - f * 2.2), th = 9.5 - f * 7.8;
        wingSeg([bu, 1.5, bh], [tu, 1.5, th], 2.2 - f * 0.3, 1.0, flash);
      }
    }

    // Thick 3D beveled golden horizontal gauge frame along +u!
    const u0 = -19.5, u1 = 19.5, v0 = -4.2, v1 = 4.2, h0 = -8.5, h1 = 8.5;
    const fillU = u0 + 3 + (u1 - u0 - 6) * fillFrac;
    // Top cap
    for (let u = u0; u <= u1; u += 0.5)
      for (let v = v0; v <= v1; v += 0.5)
        put3(u, v, h1, flash ? 11 : (v > 2 ? 5 : 4));
    // Right end cap
    for (let v = v0; v <= v1; v += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u1, v, h, flash ? 11 : (h > 4 ? 3 : 2));
    // Front face (+v) with burning orange-platinum liquid!
    for (let u = u0; u <= u1; u += 0.5) {
      for (let h = h0; h <= h1; h += 0.5) {
        const bevel = Math.abs(h) > 6 ? 1.8 : 0;
        if (u < u0 + bevel || u > u1 - bevel) continue;
        const isBorder = h > h1 - 2.6 || h < h0 + 2.6 || u < u0 + 2.8 || u > u1 - 2.8;
        if (isBorder) {
          let c = flash ? 11 : (h > h1 - 1.5 ? 5 : h > h1 - 2.6 ? 1 : h < h0 + 1.5 ? 2 : h < h0 + 2.6 ? 1 : 3);
          put3(u, v1, h, c);
        } else if (u <= fillU) {
          const frac = (u - (u0 + 2.8)) / (u1 - u0 - 5.6);
          const wave = Math.sin(frac * 12 - t * 0.55) * 1.1;
          let c;
          if (flash) c = Math.abs(h) < 3 ? 11 : 10;
          else if (Math.abs(h - wave) < 1.2) c = 10;
          else if (Math.abs(h) < 2.8) c = frac > 0.72 ? 10 : 9;
          else c = h > 0 ? 8 : 7;
          if (u >= fillU - 2.0 && !burst) c = 11;
          put3(u, v1 - 0.8, h, c);
        } else {
          put3(u, v1 - 0.8, h, 6);
        }
      }
    }

    // Top & bottom central golden star-gem finials
    for (const sgn of [-1, 1]) {
      for (let du = -2.6; du <= 2.6; du += 0.6)
        for (let dh = -2.6; dh <= 2.6; dh += 0.6)
          if (du * du + dh * dh <= 6.8)
            put3(du, v1 + 0.8, sgn * 9.5 + dh, flash ? 11 : (dh > 0 ? 5 : 3));
      put3(0, v1 + 1.2, sgn * 9.5, flash ? 11 : 10);
    }

    // Burst rays at 100% charge!
    if (flash) {
      for (let d = 1; d <= 5; d++) {
        const c = d < 3 ? 11 : 5;
        put3(0, v1, 12.5 + d, c); put3(0, v1, -12.5 - d, c);
        put3(-29 - d, v1, 0, c); put3(29 + d, v1, 0, c);
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ultimategauge_iso;
},
function(){
const minimapkey_iso = (() => {
  // ミニマップ鍵印 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0e16", // 1 outline
    "#761220", // 2 red pedestal shadow
    "#c02230", // 3 red pedestal mid
    "#f44e52", // 4 red pedestal bright
    "#ffa298", // 5 pedestal highlight
    "#7e4c10", // 6 gold shadow
    "#ce9420", // 7 gold mid
    "#fad048", // 8 gold bright
    "#fff6a8", // 9 gold highlight
    "#ffffff", // 10 crisp white star sparkle
    "#420e18", // 11 ground contact shadow
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 52;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph * 2)) * 5.2;
    const sparkle = (t >= 20 && t <= 28);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D circular red map marker pedestal disc!
    const R = 17.5;
    for (let u = -R; u <= R; u += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const d = Math.hypot(u, v) / R;
        if (d > 1) continue;
        // Top red disc surface with shrinking contact shadow
        let c = v > 2 && u < 8 ? 4 : u > 6 ? 2 : 3;
        if (d > 0.84 && v > 0) c = 5;
        const shScale = 1 - bounce * 0.08;
        if (Math.hypot(u / (9.5 * shScale), v / (6.5 * shScale)) < 1) c = 11;
        put3(u, v, 0, c);
        if (d > 0.88) {
          for (let h = -5.5; h < 0; h += 0.7)
            put3(u, v, h, u > 6 || h < -3.5 ? 2 : 3);
        }
      }
    }

    // Thick 3D ornate floating golden key angled diagonally above pedestal!
    const kBaseH = 22 + bounce;
    const axU = 0.62, axV = -0.34, axH = 0.55;
    const bxU = 0.34, bxV = 0.48, bxH = -0.68;
    const nu = -0.42, nv = 0.60, nh = 0.68;
    const keyPt = (s, w, th, c) =>
      put3(axU * s + bxU * w + nu * th, axV * s + bxV * w + nv * th, kBaseH + axH * s + bxH * w + nh * th, c);

    // Bow ring
    for (let s = -21; s <= -3; s += 0.5) {
      for (let w = -8.5; w <= 8.5; w += 0.5) {
        const d = Math.hypot((s + 12) / 8.2, w / 8.0);
        if (d > 1 || d < 0.45) continue;
        for (let th = -2.2; th <= 2.2; th += 0.85)
          keyPt(s, w, th, th > 0.8 ? (w < -1 && s < -8 ? 9 : 8) : (d > 0.85 || th < -1 ? 6 : 7));
      }
    }
    // Collar & cylindrical shaft
    for (let s = -4; s <= 22; s += 0.5) {
      const collar = (s >= -4 && s <= -1);
      const hw = collar ? 4.2 : 2.3;
      for (let w = -hw; w <= hw; w += 0.5)
        for (let th = -2.2; th <= 2.2; th += 0.85)
          keyPt(s, w, th, th > 0.8 ? 9 : w > 0.8 || th < -1 ? 6 : 8);
    }
    // Twin ornate key teeth
    for (const [s0, s1, wMax] of [[11, 15, 8.8], [17, 21.5, 10.6]])
      for (let s = s0; s <= s1; s += 0.5)
        for (let w = 2; w <= wMax; w += 0.5)
          for (let th = -2.0; th <= 2.0; th += 0.85)
            keyPt(s, w, th, th > 0.6 ? 8 : s > s0 + 2 ? 6 : 7);

    // Crisp white 4-point star sparkle blinking once on key teeth!
    if (sparkle) {
      const s = 19, w = 8;
      const sx = Math.round(ox + axU * s + bxU * w - (axV * s + bxV * w));
      const sy = Math.round(oy + (axU * s + bxU * w + axV * s + bxV * w) * 0.5 - (kBaseH + axH * s + bxH * w));
      const len = (t === 24) ? 5 : 3;
      for (let d = -len; d <= len; d++) {
        putS(sx + d, sy, 200, Math.abs(d) <= 1 ? 10 : 9);
        putS(sx, sy + d, 200, Math.abs(d) <= 1 ? 10 : 9);
      }
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapkey_iso;
},
function(){
const minimapstairs_iso = (() => {
  // ミニマップ階段印 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#101a30", // 1 deep navy outline
    "#165e98", // 2 cyan ring shadow
    "#30a8e4", // 3 cyan ring mid
    "#7adeff", // 4 cyan ring bright
    "#16223e", // 5 inner abyss dark blue
    "#2c4068", // 6 abyss mid blue
    "#8e9cb8", // 7 stone step riser shadow
    "#cedaee", // 8 stone step mid
    "#f4f8ff", // 9 stone step top white
    "#ffffff", // 10 pure white arrow
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }
  function box3(u0, v0, h0, u1, v1, h1, cTop, cLeft, cRight) {
    for (let u = u0; u <= u1; u += 0.5)
      for (let v = v0; v <= v1; v += 0.5)
        put3(u, v, h1, cTop);
    for (let u = u0; u <= u1; u += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u, v1, h, cLeft);
    for (let v = v0; v <= v1; v += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u1, v, h, cRight);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph * 4)) * 4.5;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Chunky 3D circular cyan map marker platform with dark stairwell abyss recess!
    const R = 21.5;
    for (let u = -R; u <= R; u += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const d = Math.hypot(u, v) / R;
        if (d > 1) continue;
        if (d >= 0.72) {
          let c = v > 2 && u < 8 ? 4 : u > 6 ? 2 : 3;
          if (d < 0.78) c = 1;
          put3(u, v, 0, c);
          if (d > 0.90) {
            for (let h = -8.5; h < 0; h += 0.7)
              put3(u, v, h, u > 6 || h < -5 ? 2 : 3);
          }
        } else {
          put3(u, v, -3.5, v > -2 && u < 2 ? 6 : 5);
        }
      }
    }

    // Three crisp 3D stepped white stone stairs ascending out of the dark well!
    box3(-12, -8, -3.5, -4, 9, 10, 9, 8, 7);
    box3(-4, -8, -3.5, 4, 9, 4.5, 9, 8, 7);
    box3(4, -8, -3.5, 11.5, 9, -0.5, 9, 8, 7);

    // Cute bouncy 3D white downward triangle indicator arrow bobbing above stairs!
    const ah = 18 + bounce;
    for (let r = 0; r <= 7; r += 0.5) {
      const hw = (7 - r) * 0.95;
      for (let v = -hw; v <= hw; v += 0.5)
        for (let u = -1.8; u <= 1.8; u += 0.75)
          put3(u, v, ah - r, u > 0.8 ? 8 : v > 0 ? 10 : 9);
    }
    // Arrow stem
    box3(-1.8, -1.8, ah, 1.8, 1.8, ah + 5.5, 10, 10, 8);

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapstairs_iso;
},
function(){
const minimapsave_iso = (() => {
  // ミニマップ休息印 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#0e1c1c", // 1 deep forest-teal outline
    "#166a3e", // 2 vivid green frame dark
    "#2ab25c", // 3 vivid green frame mid
    "#6ce886", // 4 bright green frame glow
    "#ceffd4", // 5 pulse mint-white rim
    "#122e38", // 6 dark recessed center bg
    "#1860ac", // 7 droplet deep blue
    "#36aef0", // 8 droplet cyan mid
    "#8ae4ff", // 9 droplet aqua bright
    "#ffffff", // 10 pure white glint & cross star
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0.35;
    const bounce = Math.sin(ph * 2) * 2.4;
    const starBright = (Math.sin(ph * 4) > 0.25);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Chunky 3D isometric green beveled diamond tile plaque pulsing gently!
    const R = 15.2;
    for (let u = -R; u <= R; u += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const man = Math.max(Math.abs(u), Math.abs(v)); // square in iso = diamond on screen!
        if (man > R) continue;
        if (man >= R - 4.2) {
          let c = man < R - 3.5 ? 1 : pulse ? 5 : (v > 3 && u < 8 ? 4 : u > 6 ? 2 : 3);
          put3(u, v, 0, c);
          if (man > R - 0.8) {
            for (let h = -7.0; h < 0; h += 0.7)
              put3(u, v, h, u > R - 1.5 || h < -4 ? 2 : 3);
          }
        } else {
          put3(u, v, -2.2, 6);
        }
      }
    }

    // Translucent 3D cyan water droplet floating gently above the green basin!
    const dropH = 12 + bounce;
    for (let dh = -10; dh <= 13; dh += 0.5) {
      let r;
      if (dh > 0) r = Math.max(0.2, (1 - dh / 13) * 8.2);
      else { const k = -dh / 10; r = Math.sqrt(Math.max(0, 1 - k * k)) * 8.2; }
      const da = Math.min(0.22, 0.45 / Math.max(1, r));
      for (let a = 0; a < Math.PI * 2; a += da) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        if (u + v < -r * 0.25) continue;
        let c = dh > 2 ? 9 : u > r * 0.35 || dh < -5 ? 7 : 8;
        if (pulse && dh > 4 && v > 0) c = 10;
        put3(u, v, dropH + dh, c);
      }
    }
    // Crisp specular droplet reflection curve!
    put3(-1, 6.2, dropH - 1, 10); put3(-1, 6.6, dropH - 2, 10);
    put3(-1, 6.2, dropH - 3, 9); put3(0, 5.8, dropH - 4, 10);

    // Floating white cross-star twinkle upper-right of droplet!
    const sx = ox + 10, sy = Math.round(oy - (dropH + 11));
    putS(sx, sy, 200, 10);
    putS(sx - 1, sy, 200, 9); putS(sx + 1, sy, 200, 9);
    putS(sx, sy - 1, 200, 9); putS(sx, sy + 1, 200, 9);
    if (starBright) {
      putS(sx - 2, sy, 200, 10); putS(sx + 2, sy, 200, 10);
      putS(sx, sy - 2, 200, 10); putS(sx, sy + 2, 200, 10);
    }

    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const i = row + x;
        const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
          (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
        if (c) data[i] = PAL[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minimapsave_iso;
}
]);
