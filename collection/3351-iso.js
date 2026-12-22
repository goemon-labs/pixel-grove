window.pixelBatch("3351-iso",[
function(){
const hauntedsword_iso = (() => {
  // 呪いの浮遊魔剣 (2:1 iso) 12fps・60コマ
  const S = 80, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#18101e", // 1 outline
    "#2a2638", // 2 black-iron dark (right face)
    "#44425c", // 3 black-iron mid (left face)
    "#6c6c8c", // 4 black-iron light (top face)
    "#a4aacc", // 5 iron sheen / bevel
    "#f2f6ff", // 6 pure glint
    "#764812", // 7 gold shadow (right)
    "#c28622", // 8 gold mid (left)
    "#f2c444", // 9 gold bright (top)
    "#fff094", // 10 gold highlight
    "#5c0e1c", // 11 eye socket dark
    "#ba182c", // 12 ruby iris mid
    "#ff3a40", // 13 glowing red eye
    "#ffaa8c", // 14 eye flare
    "#522276", // 15 dark aura violet
    "#9244ce", // 16 eerie aura glow
    "#361624", // 17 grip dark leather
    "#602634", // 18 grip mid leather
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  let ox = 40, oy = 42;
  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function box3(u0, v0, h0, u1, v1, h1, cTop, cLeft, cRight) {
    for (let u = u0; u <= u1; u += 0.5)
      for (let v = v0; v <= v1; v += 0.5)
        put3(u, v, h1, typeof cTop === "function" ? cTop(u, v) : cTop);
    for (let u = u0; u <= u1; u += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u, v1, h, typeof cLeft === "function" ? cLeft(u, h) : cLeft);
    for (let v = v0; v <= v1; v += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u1, v, h, typeof cRight === "function" ? cRight(v, h) : cRight);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const bob = Math.sin(ph * 2) * 2.5;
    const tilt = Math.sin(ph) * 0.04;
    ox = 38 + Math.round(Math.sin(ph) * 1.1);
    oy = 46 - Math.round(bob);

    // Sword axis pointing diagonally upper-right-back (classic hero 3D float)
    const dirU = 0.62, dirV = -0.34 + tilt, dirH = 0.72;
    const lenD = Math.hypot(dirU, dirV, dirH);
    const axU = dirU / lenD, axV = dirV / lenD, axH = dirH / lenD;
    // Across-blade vector (horizontal-ish across sword face so broad side faces camera-left-top)
    const wU = 0.42, wV = 0.88, wH = -0.14;
    const lenW = Math.hypot(wU, wV, wH);
    const bxU = wU / lenW, bxV = wV / lenW, bxH = wH / lenW;
    // Thickness normal (cross of axis and width)
    const nx = axV * bxH - axH * bxV;
    const ny = axH * bxU - axU * bxH;
    const nz = axU * bxV - axV * bxU;
    // Orient normal upward-left toward camera
    const signN = (nx + ny + nz) >= 0 ? 1 : -1;
    const txU = nx * signN, txV = ny * signN, txH = nz * signN;

    function swordPt(s, w, th, c) {
      put3(
        axU * s + bxU * w + txU * th,
        axV * s + bxV * w + txV * th,
        axH * s + bxH * w + txH * th,
        c
      );
    }

    // Orbiting cursed violet wisps in 3D space
    for (let k = 0; k < 3; k++) {
      const a = ph * (k === 1 ? -1 : 1) + k * 2.1;
      const rad = 16 + k * 2;
      const wu = Math.cos(a) * rad;
      const wv = Math.sin(a) * rad;
      const wh = (k === 2 ? 12 : -4) + Math.sin(ph * 2 + k) * 4;
      const big = ((t + k * 7) % 15 < 5);
      put3(wu, wv, wh, 15);
      if (big) {
        put3(wu, wv, wh + 1.2, 16);
        put3(wu + 0.8, wv - 0.8, wh + 0.5, 16);
        put3(wu - 0.8, wv + 0.8, wh - 0.6, 15);
      }
    }

    // 1. Pommel spike & heavy gold orb (s = -29..-21)
    for (let s = -29; s <= -21; s += 0.5) {
      const r = s < -26 ? Math.max(0.6, (s + 29.5) * 1.0) : 3.4 - Math.abs(s + 23.5) * 0.42;
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        const w = Math.cos(a) * r, th = Math.sin(a) * r;
        const lit = -Math.cos(a) * 0.45 + Math.sin(a) * 0.72;
        const c = s < -26 ? (th > 0 ? 10 : 8) : lit > 0.55 ? 10 : lit > 0.15 ? 9 : lit > -0.35 ? 8 : 7;
        swordPt(s, w, th, c);
      }
    }

    // 2. Dark leather wrapped cylindrical grip (s = -21..-9)
    for (let s = -21; s <= -9; s += 0.5) {
      const band = ((Math.round(s + 30) % 3) === 0);
      for (let a = 0; a < Math.PI * 2; a += 0.28) {
        const w = Math.cos(a) * 2.5, th = Math.sin(a) * 2.2;
        const c = band ? (th > 0.4 ? 11 : 17) : (th > 0.5 ? 18 : w > 0.8 ? 17 : 1);
        swordPt(s, w, th, c);
      }
    }

    // 3. Thick 3D black-iron greatsword blade with diamond cross-section & gold runes
    const sweep = -4 + ((t * 1.35) % 42);
    for (let s = -6; s <= 31; s += 0.45) {
      let halfW = 6.2 - Math.max(0, s - 15) * 0.32;
      if (s > 20) halfW = Math.max(0, (31 - s) * 0.44);
      if (s < -1) halfW = 5.6;
      const notchL = (s > 11 && s < 13) ? 1.2 : (s > 2 && s < 4 ? 0.65 : 0);
      const thickMax = s > 22 ? Math.max(0.8, (31 - s) * 0.28) : 2.6;
      for (let w = -halfW; w <= halfW; w += 0.45) {
        if (w < -halfW + notchL) continue;
        const aw = Math.abs(w);
        const edgeRatio = aw / Math.max(0.5, halfW);
        const thSurf = (1 - edgeRatio * 0.82) * thickMax;
        // Draw top-facing facet, bottom-facing rim, and sharp side edges
        for (let th = -thSurf; th <= thSurf; th += 0.55) {
          let c;
          const isTopSide = th >= thSurf - 0.65;
          const isEdge = aw >= halfW - 1.35 - (w < 0 ? notchL : 0);
          if (isEdge) {
            c = w < 0 ? 5 : 2;
          } else if (!isTopSide) {
            c = w < 0 ? 3 : 2;
          } else if (aw < 1.0 && s < 20) {
            c = (Math.floor(s) % 4 < 2) ? 1 : 15;
            if (s > 1 && s < 10 && Math.floor(s) % 2 === 0) c = 13;
          } else if (w < 0) {
            c = aw < 2.2 ? 5 : 4;
          } else {
            c = 3;
          }
          // Sweeping metallic glint along upper facet
          if (isTopSide && Math.abs(s - sweep) < 1.7 && w < 2.2 && aw > 0.8) c = 5;
          if (isTopSide && Math.abs(s - sweep) < 0.8 && w < -1.0) c = 6;
          swordPt(s, w, th, c);
        }
      }
    }

    // 4. Chunky 3D ornate hooked gold crossguard housing
    for (let w = -12.5; w <= 12.5; w += 0.45) {
      const aw = Math.abs(w);
      const wingS = aw < 5.2 ? 4.0 : aw < 9.2 ? 2.7 : 1.7;
      const curve = aw > 4.2 ? (aw - 4.2) * 0.46 : 0;
      const wingTh = aw < 5.2 ? 3.8 : aw < 9 ? 2.8 : 2.0;
      for (let ds = -wingS; ds <= wingS; ds += 0.45) {
        const s = -7.5 + curve + ds;
        for (let th = -wingTh; th <= wingTh; th += 0.65) {
          let c = 8;
          if (th > wingTh - 0.85) c = ds > 0.5 ? 10 : 9; // bright top
          else if (ds > wingS - 0.9) c = 9; // lit front-blade rim
          else if (th < -wingTh + 0.9 || ds < -wingS + 0.9) c = 7; // dark underside/back
          if (Math.abs(ds) < 0.65 && aw > 5.8 && aw < 8.8 && th > 0) c = 1;
          swordPt(s, w, th, c);
        }
      }
    }

    // Curved 3D horn spikes on crossguard ends
    for (const sgn of [-1, 1]) {
      for (let k = 0; k <= 6; k += 0.35) {
        const s = -3.2 + k * 0.9;
        const w = sgn * (12.0 - k * 0.35);
        const r = Math.max(0.7, 1.5 - k * 0.16);
        for (let dth = -r; dth <= r; dth += 0.5)
          for (let dw = -r; dw <= r; dw += 0.5)
            swordPt(s, w + dw, dth, dth > 0.2 ? (k > 3.5 ? 10 : 9) : dth < -0.4 ? 7 : 8);
      }
    }

    // 5. Recessed bezel & blinking demonic red eye centered on upper crossguard face
    const es = -7.5, ew = 0, eth = 3.9;
    const eyeSx = ox + (axU * es + bxU * ew + txU * eth - (axV * es + bxV * ew + txV * eth));
    const eyeSy = oy + (axU * es + bxU * ew + txU * eth + (axV * es + bxV * ew + txV * eth)) * 0.5
      - (axH * es + bxH * ew + txH * eth);
    const eyeD = (axU + axV + axH) * es + (bxU + bxV + bxH) * ew + (txU + txV + txH) * eth + 14;
    const ex = Math.round(eyeSx), ey = Math.round(eyeSy);

    const blink = t % 30;
    const closed = blink === 14 || blink === 15;
    const half = blink === 13 || blink === 16;
    const flare = blink < 5;

    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d2 = (dx / 5.2) ** 2 + (dy / 4.5) ** 2;
        if (d2 > 1) continue;
        let c = 1;
        if (d2 <= 0.72 && d2 > 0.50) c = dy < 0 ? 9 : 7;
        else if (d2 <= 0.50) c = 1;
        putS(ex + dx, ey + dy, eyeD, c);
      }
    }
    if (closed) {
      for (let dx = -3; dx <= 3; dx++) putS(ex + dx, ey, eyeD + 1, Math.abs(dx) <= 1 ? 13 : 11);
    } else if (half) {
      for (let dx = -3; dx <= 3; dx++) {
        putS(ex + dx, ey, eyeD + 1, Math.abs(dx) <= 1 ? 13 : 12);
        if (Math.abs(dx) <= 2) putS(ex + dx, ey - 1, eyeD + 1, 11);
      }
      putS(ex, ey, eyeD + 2, 14);
    } else {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = (dx / 3.1) ** 2 + (dy / 2.2) ** 2;
          if (d > 1) continue;
          let c = d < 0.52 ? 13 : 12;
          if (dx === 0 && Math.abs(dy) <= 1) c = 1;
          putS(ex + dx, ey + dy, eyeD + 1, c);
        }
      }
      putS(ex - 1, ey - 1, eyeD + 2, 14);
      if (flare) {
        putS(ex - 1, ey - 2, eyeD + 2, 6);
        putS(ex, ey - 1, eyeD + 2, 14);
        putS(ex + 1, ey - 1, eyeD + 2, 14);
        putS(ex - 2, ey, eyeD + 2, 13);
      }
    }

    // 1px dark silhouette outline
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
return hauntedsword_iso;
},
function(){
const magmagolem_iso = (() => {
  // 溶岩ゴーレム (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#160e18", // 1 outline
    "#26202e", // 2 obsidian shadow (right face)
    "#3a3246", // 3 obsidian dark
    "#584e66", // 4 obsidian mid (left face)
    "#80768e", // 5 obsidian light (top face)
    "#aca2ba", // 6 obsidian edge specular
    "#7c120e", // 7 magma deep red
    "#c62a12", // 8 magma crimson
    "#f46614", // 9 magma orange
    "#ffb82a", // 10 magma bright amber
    "#fff4a6", // 11 magma white-yellow core
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 56;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }

  // Faceted craggy isometric rock block with distinct top/left/right shading & glowing cracks
  function rockBox(u0, v0, h0, u1, v1, h1, pulse, crackFn, seed) {
    const bevel = 1.1;
    function rockCol(face, u, v, h) {
      const n = ((Math.round(u * 2 + seed) * 13 + Math.round(v * 2) * 7 + Math.round(h * 3) * 17) & 15);
      const isEdgeTop = (face === 0 && (u > u1 - bevel || v > v1 - bevel)) ||
        ((face === 1 || face === 2) && h > h1 - bevel);
      const isCorner = (face === 1 && u > u1 - bevel) || (face === 2 && v > v1 - bevel);
      if (crackFn) {
        const cm = crackFn(face, u, v, h);
        if (cm === 2) return pulse === 2 ? 11 : pulse === 1 ? 10 : 9;
        if (cm === 1) return pulse === 2 ? 9 : pulse === 1 ? 8 : 7;
      }
      if (face === 0) { // top (+h) brightest
        if (isEdgeTop) return 6;
        return n < 3 ? 6 : n > 12 ? 4 : 5;
      }
      if (face === 1) { // left-front (+v) mid
        if (isEdgeTop || isCorner) return 5;
        return n < 3 ? 5 : n > 12 ? 3 : 4;
      }
      // right-front (+u) darkest
      if (isEdgeTop) return 4;
      if (isCorner) return 3;
      return n < 3 ? 3 : 2;
    }
    for (let u = u0; u <= u1; u += 0.45) {
      for (let v = v0; v <= v1; v += 0.45) {
        // slightly chamfer outer top corners for boulder look
        if ((u - u0 < 1.2 || u1 - u < 1.2) && (v - v0 < 1.2 || v1 - v < 1.2)) continue;
        put3(u, v, h1, rockCol(0, u, v, h1));
      }
    }
    for (let u = u0; u <= u1; u += 0.45) {
      for (let h = h0; h <= h1; h += 0.45) {
        if ((u - u0 < 1.0 || u1 - u < 1.0) && (h - h0 < 1.0 || h1 - h < 1.0)) continue;
        put3(u, v1, h, rockCol(1, u, v1, h));
      }
    }
    for (let v = v0; v <= v1; v += 0.45) {
      for (let h = h0; h <= h1; h += 0.45) {
        if ((v - v0 < 1.0 || v1 - v < 1.0) && (h - h0 < 1.0 || h1 - h < 1.0)) continue;
        put3(u1, v, h, rockCol(2, u1, v, h));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const heave = Math.sin(ph * 2) * 2.2;
    const pw = Math.sin(ph * 4);
    const pulse = pw > 0.35 ? 2 : pw > -0.35 ? 1 : 0;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Legs facing +u (down-right) in wide heroic isometric stance
    // Right leg (further right-back)
    rockBox(-4, -12, 0, 5, -3, 14, pulse, (f, u, v, h) =>
      (f === 2 && Math.abs(v + 7 - Math.sin(h * 0.4) * 1.4) < 0.9) ? 2 : 0, 3);
    rockBox(-3, -12, -2, 8, -3, 3, pulse, null, 5); // right foot

    // Left leg (foreground left)
    rockBox(-5, 3, 0, 5, 12, 15, pulse, (f, u, v, h) =>
      (f === 1 && Math.abs(u - Math.sin(h * 0.35) * 1.5) < 0.9) ? 2 :
      (f === 2 && Math.abs(h - 7) < 0.9) ? 1 : 0, 7);
    rockBox(-4, 3, -2, 9, 13, 3, pulse, null, 9); // left foot

    // Waist magma core ring
    const wy = heave * 0.35;
    rockBox(-6, -8, 12 + wy, 6, 8, 20 + wy, pulse, (f, u, v, h) => {
      if (f >= 1 && Math.abs(h - (16 + wy)) < 1.2) return 2;
      if (f >= 1 && Math.abs(h - (16 + wy)) < 2.2) return 1;
      return 0;
    }, 11);

    // Huge barrel obsidian chest (facing +u)
    const ty = heave;
    rockBox(-10, -12, 20 + ty, 11, 12, 39 + ty, pulse, (f, u, v, h) => {
      if (f === 2) { // front-right chest face with glowing molten heart diamond & fissures!
        const dv = v - 0, dh = h - (30 + ty);
        if (Math.abs(dv) + Math.abs(dh) < 2.7) return 2;
        if (Math.abs(dv) + Math.abs(dh) < 4.1) return 1;
        if (Math.abs(dv - Math.sin(dh * 0.35) * 2.0) < 0.9) return 2;
        if (Math.abs(dh - 2 + Math.sin(dv * 0.4) * 1.2) < 0.9) return 1;
        if (Math.abs(dh + 5 - dv * 0.4) < 0.85) return 1;
      }
      if (f === 1) { // left side chest cracks
        if (Math.abs(u - 2 - Math.sin(h * 0.4) * 1.8) < 1.0 && h > 23 + ty && h < 36 + ty) return 2;
        if (Math.abs(h - (28 + ty) + u * 0.3) < 0.9) return 1;
      }
      if (f === 0) { // top shoulder slab fissure
        if (Math.abs(v - u * 0.5) < 1.0 && u > -6 && u < 7) return 1;
      }
      return 0;
    }, 13);

    // Massive recessed obsidian head facing +u
    rockBox(-3, -6, 38 + ty, 9, 6, 49 + ty, pulse, (f, u, v, h) => {
      if (f === 2) { // glowing magma eyes & jaw slit!
        if (h > 44.2 + ty && h < 46.2 + ty && ((v > -4.2 && v < -1.3) || (v > 1.3 && v < 4.2))) return 2;
        if (h > 40.2 + ty && h < 41.6 + ty && Math.abs(v) < 3.6) return 1;
        if (h > 43.2 + ty && h < 44.2 + ty && Math.abs(v) < 5) return 0;
      }
      return 0;
    }, 17);
    // Dark brow crevice shadow over front face
    for (let v = -5; v <= 5; v += 0.5) put3(9.1, v, 46.5 + ty, 1);

    // Far (right) shoulder boulder & massive forearm
    const rAy = heave * 0.9;
    rockBox(-8, -21, 29 + rAy, 4, -11, 41 + rAy, pulse, (f, u, v, h) =>
      (f === 2 && Math.abs(v + 16 + Math.sin(h * 0.4) * 1.3) < 0.9) ? 1 : 0, 19);
    rockBox(-4, -22, 14 + rAy, 7, -13, 30 + rAy, pulse, (f, u, v, h) =>
      (f >= 1 && Math.abs(h - (22 + rAy) + Math.sin(u * 0.5) * 1.5) < 1.0) ? 2 : 0, 23);

    // Foreground (left) colossal shoulder boulder & giant stone fist
    rockBox(-8, 12, 29 + ty, 5, 22, 42 + ty, pulse, (f, u, v, h) => {
      if (f === 1 && Math.abs(u + 1 - Math.sin(h * 0.38) * 1.6) < 1.0) return 2;
      if (f === 0 && Math.abs(u + v * 0.4 - 7) < 0.9) return 1;
      return 0;
    }, 29);
    rockBox(-5, 13, 13 + rAy, 8, 23, 30 + rAy, pulse, (f, u, v, h) => {
      if (f === 1 && Math.abs(h - (21 + rAy) - u * 0.35) < 1.1) return 2;
      if (f === 2 && Math.abs(v - 18) < 1.0) return 2;
      if (f === 1 && Math.abs(h - (21 + rAy) - u * 0.35) < 2.1) return 1;
      return 0;
    }, 31);

    // Rising ember sparks above shoulders
    const sp = t % 12;
    if (sp < 9) {
      put3(-2 + Math.sin(t * 0.7) * 2, 16, 44 + sp * 1.2, sp % 3 === 0 ? 11 : 9);
      put3(1, -16, 43 + ((t + 5) % 10), 10);
      put3(3, 15, 48 + sp * 0.9, 8);
    }

    // Crisp 1px outer silhouette outline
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
return magmagolem_iso;
},
function(){
const iceelemental_iso = (() => {
  // 氷の精霊 (2:1 iso) 12fps・60コマ
  const S = 80, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#121c36", // 1 cold navy outline
    "#204a8a", // 2 deep ice blue (right)
    "#3880ca", // 3 ice shadow mid
    "#68bcf2", // 4 clear ice cyan (left)
    "#ace8ff", // 5 pale ice crystal (top)
    "#e8faff", // 6 bright frost highlight
    "#ffffff", // 7 pure sparkle white
    "#766cd6", // 8 subtle violet refraction
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 56;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function disk3(cu, cv, ch, r, fn) {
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
  // Fast solid hexagonal crystal prism frustum (only visible front faces + top cap!)
  function hexSlice(cu, cv, h0, h1, r0, r1, phaseA, capTop, cFn) {
    const verts0 = [], verts1 = [];
    for (let k = 0; k < 6; k++) {
      const a = phaseA + k * Math.PI / 3;
      verts0.push([cu + Math.cos(a) * r0, cv + Math.sin(a) * r0]);
      verts1.push([cu + Math.cos(a) * r1, cv + Math.sin(a) * r1]);
    }
    // 6 side faces (skip back-facing ones where outward normal dot (1,1) < -0.1)
    for (let k = 0; k < 6; k++) {
      const nk = (k + 1) % 6;
      const midA = phaseA + (k + 0.5) * Math.PI / 3;
      if (Math.cos(midA) + Math.sin(midA) < -0.18) continue;
      const [u0a, v0a] = verts0[k], [u0b, v0b] = verts0[nk];
      const [u1a, v1a] = verts1[k], [u1b, v1b] = verts1[nk];
      const stepsH = Math.max(2, Math.ceil((h1 - h0) * 1.4));
      const stepsW = Math.max(2, Math.ceil(Math.hypot(u1b - u1a, v1b - v1a) * 1.5));
      for (let ih = 0; ih <= stepsH; ih++) {
        const kh = ih / stepsH;
        const h = h0 + (h1 - h0) * kh;
        const ua = u0a + (u1a - u0a) * kh, va = v0a + (v1a - v0a) * kh;
        const ub = u0b + (u1b - u0b) * kh, vb = v0b + (v1b - v0b) * kh;
        for (let iw = 0; iw <= stepsW; iw++) {
          const kw = iw / stepsW;
          put3(ua + (ub - ua) * kw, va + (vb - va) * kw, h, cFn(midA, kh, kw, false));
        }
      }
    }
    if (capTop) {
      for (let u = -r1; u <= r1; u += 0.65) {
        for (let v = -r1; v <= r1; v += 0.65) {
          if (Math.hypot(u, v) > r1 * 0.92) continue;
          put3(cu + u, cv + v, h1, cFn(Math.atan2(v, u), 1, 0, true));
        }
      }
    }
  }
  function shard(p0, p1, r0, r1) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const steps = Math.max(6, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      disk3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, Math.max(0.85, r0 + (r1 - r0) * k),
        (nu, nv, nh) => {
          if (k > 0.85 && nh > 0) return 7;
          const lit = -nu * 0.5 + nv * 0.45 + nh * 0.72;
          return lit > 0.55 ? 6 : lit > 0.18 ? 5 : lit > -0.25 ? (k > 0.3 && k < 0.65 && (s % 4 === 0) ? 8 : 4) : 2;
        });
    }
  }
  function mote(u, v, h, bright) {
    const sx = ox + (u - v), sy = oy + (u + v) * 0.5 - h, d = u + v + h;
    putS(sx, sy, d, 7);
    putS(sx - 1, sy, d, bright ? 6 : 5); putS(sx + 1, sy, d, bright ? 6 : 5);
    putS(sx, sy - 1, d, bright ? 6 : 5); putS(sx, sy + 1, d, bright ? 6 : 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 2.2;
    const armDy = Math.sin(ph * 2 - 0.8) * 3.5;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Fast crisp swirling hexagonal frost vortex tail (4 stacked frustums!)
    for (let i = 0; i < 4; i++) {
      const k0 = i / 4, k1 = (i + 1) / 4;
      const h0 = -8 + k0 * 24 + bob * (0.3 + k0 * 0.7);
      const h1 = -8 + k1 * 24 + bob * (0.3 + k1 * 0.7);
      const su = Math.sin(ph * 2 - k0 * 4.0) * (1 - k0) * 2.8;
      const sv = Math.cos(ph * 2 - k0 * 4.0) * (1 - k0) * 2.0;
      hexSlice(su, sv, h0, h1, 1.5 + k0 * 8.8, 1.5 + k1 * 8.8, k0 * 1.4 + ph * 0.4, false, (a, kh) => {
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca > 0.5) return 2;
        if (sa > 0.45 && ca < 0.2) return kh > 0.7 ? 6 : 5;
        if (i === 1 && ca < 0.3 && kh < 0.35) return 8;
        return 4;
      });
    }

    const ty = bob;
    // Crisp faceted hexagonal ice torso (2 frustums for sculpted waist & broad chest!)
    hexSlice(0, 0, 16 + ty, 27 + ty, 5.8, 10.6, 0.28, false, (a, kh, kw) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      if (kw < 0.08 && ca > 0.2 && sa > 0.2) return 2;
      return ca > 0.45 ? 2 : sa > 0.35 ? 5 : sa > -0.2 ? 6 : 3;
    });
    hexSlice(0, 0, 27 + ty, 35 + ty, 10.6, 9.2, 0.28, true, (a, kh, kw, top) => {
      if (top) return Math.cos(a) > 0.3 ? 4 : Math.sin(a) > 0 ? 6 : 5;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (kh > 0.85 && sa > -0.2) return 7;
      return ca > 0.45 ? 2 : sa > 0.35 ? 5 : 4;
    });

    // Bright pure-white diamond core on chest front-right
    const cxCore = ox + 8.5, cyCore = oy + 4.5 - (25 + ty), dCore = 100;
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -3; dx <= 3; dx++)
        if (Math.abs(dx) + Math.abs(dy) * 0.85 <= 3.1)
          putS(cxCore + dx, cyCore + dy, dCore, Math.abs(dx) + Math.abs(dy) < 1.5 ? 7 : dy < 0 ? 6 : 5);

    // Angular crystal head + 3 sharp crown spikes
    hexSlice(0.5, 0, 35 + ty, 45 + ty, 5.2, 5.8, 0.28, true, (a, kh, kw, top) =>
      top ? (Math.sin(a) > 0 ? 6 : 5) : (Math.cos(a) > 0.4 ? 3 : Math.sin(a) > 0.2 ? 5 : 4));
    shard([-2, 3, 44 + ty], [-5, 7, 54 + ty], 2.5, 0.4);
    shard([0, 0, 45 + ty], [1, 1, 57 + ty], 2.9, 0.4);
    shard([2, -3, 44 + ty], [5, -6, 53 + ty], 2.4, 0.4);

    // Glowing eyes facing +u
    put3(6.2, 2.0, 40.5 + ty, 1); put3(6.6, 1.4, 40.5 + ty, 7);
    put3(6.2, -2.0, 40.5 + ty, 1); put3(6.6, -2.6, 40.5 + ty, 7);

    // Crystal arms
    shard([1, -9, 31 + ty - armDy * 0.6], [4, -15, 26 + ty - armDy], 3.1, 2.0);
    shard([4, -15, 26 + ty - armDy], [13, -18, 17 + ty - armDy], 2.2, 0.4);
    shard([-1, 9, 32 + ty + armDy * 0.6], [-2, 15, 26 + ty + armDy], 3.8, 2.2);
    shard([-2, 15, 26 + ty + armDy], [7, 20, 14 + ty + armDy], 2.5, 0.4);

    // Two orbiting white crystal motes
    mote(Math.cos(ph) * 20, Math.sin(ph) * 18, 28 + Math.sin(ph * 2) * 3, t % 12 < 6);
    mote(Math.cos(ph + Math.PI) * 20, Math.sin(ph + Math.PI) * 18, 20 + Math.cos(ph * 2) * 3, (t + 6) % 12 < 6);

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
return iceelemental_iso;
},
function(){
const fireelemental_iso = (() => {
  // 炎の精霊 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#260c12", // 1 deep ember outline
    "#761212", // 2 dark crimson edge (right)
    "#c42812", // 3 vivid red flame
    "#f66814", // 4 blazing orange (left)
    "#ffb422", // 5 golden yellow (top/core)
    "#ffee7c", // 6 pale yellow heat
    "#fffff4", // 7 pure white eye/spark
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 58;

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
  function tongue(p0, p1, r0, ph, shift) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const sway = Math.sin(k * Math.PI * 1.6 + ph + shift) * (1 - k * 0.3) * 2.6;
      const cu = u0 + (u1 - u0) * k + sway * 0.5;
      const cv = v0 + (v1 - v0) * k - sway * 0.7;
      const ch = h0 + (h1 - h0) * k;
      const r = Math.max(0.85, (1 - k * 0.88) * r0);
      ball3(cu, cv, ch, r, (nu, nv, nh) => {
        if (k > 0.85) return 2;
        if (k > 0.68) return 3;
        if (nh > 0.35 && k < 0.45 && nv > 0) return 6;
        if (k < 0.52 && nv > -0.1) return 5;
        if (nu > 0.42) return 2;
        return 4;
      });
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Solid stacked roaring 3D flame pillar core (zero slits!)
    for (let s = 0; s <= 22; s++) {
      const k = s / 22;
      const h = k * 39;
      const lick = Math.sin(ph * 4 - k * 5.8) * 2.0 * k;
      const sway = Math.cos(ph * 2 - k * 3.2) * 1.2;
      const r = k < 0.3 ? 6.5 + k * 21 : k < 0.72 ? 12.8 + Math.sin((k - 0.3) / 0.42 * Math.PI) * 1.6 : 12.8 - (k - 0.72) * 18;
      ball3(sway + lick * 0.3, -lick * 0.3, h, r, (nu, nv, nh) => {
        const heat = 0.55 + (1 - Math.abs(nu - nv) * 0.4) * 0.25 + Math.sin(ph * 6 + h * 0.3) * 0.14 - k * 0.16;
        if (nu > 0.55 && heat < 0.68) return 2;
        if (nu > 0.28 && nh < 0.1) return 3;
        if (heat > 0.76 && k > 0.12 && k < 0.62) return 6;
        if (heat > 0.56) return 5;
        if (heat > 0.32) return 4;
        return 3;
      });
    }

    // Wild crown flame tongues curling upward
    tongue([-4, 5, 34], [-8, 9, 49 + Math.sin(ph * 4) * 2.8], 4.2, ph * 4, 0.2);
    tongue([0, 0, 36], [-1, 1, 54 + Math.cos(ph * 4) * 2.8], 5.0, ph * 4, 1.4);
    tongue([4, -5, 35], [6, -7, 50 + Math.sin(ph * 4 + 1) * 2.8], 4.4, ph * 4, 2.5);
    tongue([5, 4, 34], [8, 6, 46 + Math.cos(ph * 4 + 1) * 2.5], 3.7, ph * 4, 3.6);

    // Expressive curled flame arms
    const liftL = Math.sin(ph * 4) * 3.0;
    const liftR = Math.sin(ph * 4 + 1.8) * 3.0;
    tongue([1, -10, 21], [5, -20, 37 + liftR], 4.9, ph * 4, 2.2);
    tongue([3, -15, 29 + liftR * 0.4], [2, -19, 42 + liftR], 2.7, ph * 4, 3.4);
    tongue([0, 10, 21], [-3, 20, 36 + liftL], 5.1, ph * 4, 0.8);
    tongue([-2, 15, 28 + liftL * 0.4], [-1, 19, 41 + liftL], 2.7, ph * 4, 2.1);

    // Fierce white glowing angular eyes cleanly overlaid on front face
    const ey = oy - 24 - Math.round(Math.sin(ph * 2) * 1.1);
    const ex = ox + 5;
    const eD = 200;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 1; dx++) putS(ex - 4 + dx, ey + dy, eD, 2);
      for (let dx = -1; dx <= 3; dx++) putS(ex + 4 + dx, ey + dy, eD, 2);
    }
    putS(ex - 6, ey - 1, eD + 1, 7); putS(ex - 5, ey, eD + 1, 7);
    putS(ex - 4, ey, eD + 1, 7); putS(ex - 3, ey + 1, eD + 1, 7);
    putS(ex - 5, ey + 1, eD + 1, 6); putS(ex - 4, ey + 1, eD + 1, 6);
    putS(ex + 3, ey + 1, eD + 1, 7); putS(ex + 4, ey, eD + 1, 7);
    putS(ex + 5, ey, eD + 1, 7); putS(ex + 6, ey - 1, eD + 1, 7);
    putS(ex + 4, ey + 1, eD + 1, 6); putS(ex + 5, ey + 1, eD + 1, 6);

    // Rising bright ember sparks above crown
    for (let k = 0; k < 3; k++) {
      const life = (t + k * 16) % 48;
      if (life < 26) {
        const sh = 46 + (life / 26) * 11;
        const su = -4 + k * 4 + Math.sin(life * 0.5 + k) * 3;
        put3(su, 3 - k * 3, sh, life < 12 ? 7 : 5);
        if (life < 14) put3(su, 3 - k * 3, sh - 1.2, 4);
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
return fireelemental_iso;
},
function(){
const stormelemental_iso = (() => {
  // 雷の精霊 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#0e1024", // 1 deep storm outline
    "#1c244c", // 2 dark thundercloud shadow (right)
    "#304078", // 3 cloud navy mid (left)
    "#526aae", // 4 cloud blue-gray light (top)
    "#8aa8e4", // 5 cloud crisp rim highlight
    "#ba7e0e", // 6 gold-amber arc shade
    "#fac824", // 7 golden lightning
    "#fff480", // 8 bright electric yellow
    "#fffffa", // 9 white-hot flash
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 56;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function puff3(cu, cv, ch, ru, rv, rh) {
    const cx = ox + cu - cv, cy = oy + (cu + cv) * 0.5 - ch, cd = cu + cv + ch;
    const iu = 1 / (ru * ru), iv = 1 / (rv * rv), ih = 1 / (rh * rh);
    const A = iu + iv + ih;
    const rx = Math.ceil(Math.max(ru, rv) * 1.5), ry = Math.ceil(rh * 1.4 + Math.max(ru, rv) * 0.6);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const p0u = dx * 0.5, p0v = -dx * 0.5, p0h = -dy;
        const B = 2 * (p0u * iu + p0v * iv + p0h * ih);
        const C = p0u * p0u * iu + p0v * p0v * iv + p0h * p0h * ih - 1;
        const disc = B * B - 4 * A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / (2 * A);
        const u = p0u + t, v = p0v + t, h = p0h + t;
        const nu = u / ru, nv = v / rv, nh = h / rh;
        const lit = -nu * 0.45 + nv * 0.42 + nh * 0.78;
        let c = lit > 0.72 ? 5 : lit > 0.3 ? 4 : lit > -0.15 ? 3 : 2;
        if (nh < -0.55) c = 2;
        putS(cx + dx, cy + dy, cd + u + v + h, c);
      }
    }
  }
  function bolt3(pts, r, flash) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [u0, v0, h0] = pts[i], [u1, v1, h1] = pts[i + 1];
      const steps = Math.max(8, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.9));
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        const cu = u0 + (u1 - u0) * k, cv = v0 + (v1 - v0) * k, ch = h0 + (h1 - h0) * k;
        const sx = ox + cu - cv, sy = oy + (cu + cv) * 0.5 - ch, d = cu + cv + ch;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const dist = Math.hypot(dx, dy);
            if (dist > r + 0.1) continue;
            const core = dist < r * 0.48;
            putS(sx + dx, sy + dy, d + 2, flash ? (core ? 9 : 8) : (core ? 8 : r > 1.2 ? 7 : 6));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 2.2;
    const pulse = Math.sin(ph * 4) * 1.1;
    const flashL = (t % 12 < 4);
    const flashR = ((t + 6) % 12 < 4);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Solid stacked billowing swirling funnel tail (zero slits!)
    for (let s = 0; s <= 16; s++) {
      const k = s / 16;
      const h = -6 + k * 23;
      const r = 1.9 + k * 8.2;
      const su = Math.sin(ph * 4 + k * 5.0) * (1 - k) * 3.0;
      const sv = Math.cos(ph * 4 + k * 5.0) * (1 - k) * 2.4;
      puff3(su, sv, h + bob * 0.5, r, r, Math.max(2.0, r * 0.48));
    }

    const by = bob;
    // Billowing multi-puff 3D thundercloud torso
    puff3(-5, 8, 25 + by, 8.2 + pulse, 8.2 + pulse, 7.8);
    puff3(5, -8, 26 + by, 7.8 + pulse, 7.8 + pulse, 7.2);
    puff3(0, 0, 21 + by, 12, 11.5, 8.2 + pulse * 0.6);
    puff3(-4, -3, 34 + by, 7.6, 7.2, 6.8);
    puff3(3, 4, 33 + by, 7.2, 7.2, 6.5);
    puff3(0, 0, 28 + by, 9.2, 9.2, 7.8);

    // Crown lightning horns
    bolt3([[-4, 4, 40 + by], [-6, 6, 49 + by]], 1.0, flashL);
    bolt3([[4, -4, 39 + by], [6, -6, 48 + by]], 1.0, flashR);

    // Far & near zig-zag golden lightning arms (tucked neatly inside canvas)
    const rJit = (t % 6 < 3) ? -2 : 2;
    bolt3([
      [4, -10, 26 + by], [6, -15, 33 + by + rJit], [5, -17, 25 + by],
      [8, -21, 29 + by - rJit], [10, -18, 19 + by]
    ], 1.6, flashR);
    const lJit = (t % 6 < 3) ? 2 : -2;
    bolt3([
      [-3, 10, 26 + by], [-4, 15, 32 + by + lJit], [-2, 16, 24 + by],
      [-5, 21, 27 + by - lJit], [-2, 18, 16 + by]
    ], 1.7, flashL);

    // Chest lightning bolt & fierce glowing eyes cleanly overlaid on front!
    const fx = ox + 3, fy = oy - 24 - Math.round(by), dFront = 200;
    const drawS = (dx, dy, c) => putS(fx + dx, fy + dy, dFront, c);
    // Crisp glowing yellow eyes
    for (let dx = -5; dx <= -1; dx++) drawS(dx, -9, 1);
    for (let dx = 1; dx <= 5; dx++) drawS(dx, -9, 1);
    drawS(-4, -9, 8); drawS(-3, -9, 9); drawS(-2, -9, 8); drawS(-3, -10, 7);
    drawS(2, -9, 8); drawS(3, -9, 9); drawS(4, -9, 8); drawS(3, -10, 7);
    // Crackling chest bolt
    const bCol = (flashL || flashR) ? 9 : 8;
    for (const [dx, dy, c] of [
      [-1, -2, bCol], [0, -1, bCol], [1, 0, bCol], [2, 1, bCol],
      [1, 1, 7], [0, 2, bCol], [-1, 3, bCol], [0, 4, bCol], [1, 5, bCol], [2, 6, 7],
      [-2, 3, 6], [2, 2, 6]
    ]) drawS(dx, dy, c);

    if (flashL) { put3(-5, 21, 34 + by, 9); put3(-2, 18, 13 + by, 8); }
    if (flashR) { put3(8, -20, 35 + by, 9); put3(10, -18, 16 + by, 8); }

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
return stormelemental_iso;
},
function(){
const undine_iso = (() => {
  // 水の精霊ウンディーネ (2:1 iso) 12fps・60コマ
  const S = 80, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#101a38", // 1 deep indigo outline
    "#1a448a", // 2 deep water blue (right)
    "#2a76ca", // 3 azure mid blue
    "#4caeee", // 4 translucent sky blue (left)
    "#92deff", // 5 clear aqua light (top)
    "#dcf8ff", // 6 foam / pale skin highlight
    "#ffffff", // 7 pure sparkle / droplet
    "#70bce2", // 8 skin shadow aqua
    "#c2ecfa", // 9 skin translucent light
    "#225ca2", // 10 dress deep fold
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 42, oy = 55;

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
  function ribbon3(steps, fn) {
    for (let s = 0; s <= steps; s++) {
      const [u, v, h, r, cFn] = fn(s / steps);
      ball3(u, v, h, r, cFn);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 2.0;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Flowing long water hair streaming left-back in smooth solid 3D waves
    ribbon3(22, k => [
      -2 - k * 15,
      2 + k * 7 + Math.sin(ph * 2 - k * 4.5) * (2.0 + k * 2.0),
      42 + bob - k * 16 + Math.cos(ph * 2 - k * 3.5) * 1.8,
      (1 - k * 0.7) * 4.4 + 1.0,
      (nu, nv, nh) => nh > 0.3 ? 5 : nu > 0.3 ? 3 : 4
    ]);
    ribbon3(16, k => [
      -3 - k * 12,
      -2 - k * 5 + Math.sin(ph * 2 - k * 4.0 + 0.9) * 2.1,
      43 + bob - k * 8,
      (1 - k * 0.72) * 3.1 + 0.8,
      (nu, nv, nh) => nh > 0.2 ? 6 : 4
    ]);

    // Solid sculpted water dress skirt with smooth vertical folds & scalloped foam hem!
    for (let h = 0; h <= 25; h += 0.5) {
      const k = (25 - h) / 25; // 0 waist -> 1 hem
      const waveU = Math.sin(ph * 2 - k * 4.6) * (1.0 + k * 2.4);
      const waveV = Math.cos(ph * 2 - k * 4.6) * (0.8 + k * 1.8);
      const r = 4.4 + k * 11.4 + Math.sin(k * Math.PI * 1.4) * 1.4;
      const hh = h + bob * (1 - k * 0.4);
      const da = Math.min(0.12, 0.38 / r);
      for (let a = 0; a < Math.PI * 2; a += da) {
        if (k > 0.80) {
          const scallop = Math.sin(a * 6 + ph * 4) * 0.09 + 0.90;
          if (k > scallop) continue;
        }
        const du = Math.cos(a) * r, dv = Math.sin(a) * r;
        const fold = Math.sin(a * 5 - k * 2.5 + ph * 2);
        let c = fold > 0.42 ? 5 : fold > -0.22 ? 4 : fold > -0.62 ? 3 : 10;
        if (du > 0.52 * r) c = 2;
        if (dv > 0.35 * r && c !== 10 && c < 6) c = Math.min(6, c + 1);
        if (k > 0.74 && fold > 0.05) c = 6;
        if (k > 0.84) c = 7;
        put3(waveU + du, waveV + dv, hh, c);
      }
      // Solid interior fill on upper slices so skirt never looks hollow
      if (k < 0.25) {
        for (let u = -r; u <= r; u += 0.7)
          for (let v = -r; v <= r; v += 0.7)
            if (u * u + v * v <= r * r) put3(waveU + u, waveV + v, hh, 3);
      }
    }

    // Floating splash foam droplets around hem
    for (let i = 0; i < 4; i++) {
      const ang = ph * 2 + i * 1.57;
      const du = Math.cos(ang) * 16.5, dv = Math.sin(ang) * 16;
      const dh = 1.5 + Math.sin(ang * 2) * 2.0 + bob * 0.3;
      put3(du, dv, dh, 6);
      put3(du, dv, dh + 1.2, 7);
    }

    // Subtle contoured aqua-white sash tightly hugging waist
    for (let a = 0; a < Math.PI * 2; a += 0.09) {
      put3(Math.cos(a) * 4.8, Math.sin(a) * 4.8, 25.5 + bob, Math.sin(a) > 0 ? 6 : 5);
    }

    // Graceful upper torso & dress bodice facing +u
    const ty = bob;
    for (let h = 25.5; h <= 35; h += 0.55) {
      const r = 4.3 + (h - 25.5) * 0.06;
      ball3(0, 0, h + ty, r, (nu, nv, nh) =>
        h < 32 ? (nu > 0.35 ? 2 : nv > 0 ? 5 : 4) : (nu > 0.4 ? 8 : 9));
    }

    // Raised graceful right arm reaching forward holding floating glowing water orb
    ribbon3(10, k => [
      2 + k * 9.5, -4 - k * 4.5, 33 + ty + k * 4.5 + Math.sin(ph * 2 + k * 2) * 1.2,
      1.8 - k * 0.3, (nu, nv, nh) => nh > 0 ? 9 : 4
    ]);
    ball3(12.5, -8.5, 42 + ty + Math.sin(ph * 2) * 1.4, 3.0, (nu, nv, nh) =>
      Math.hypot(nu + 0.3, nv - 0.3, nh - 0.35) < 0.55 ? 7 : nh > 0 ? 5 : 4);

    // Near left arm curving gracefully down
    ribbon3(10, k => [
      -1 + k * 1.5, 4.5 + k * 4.0, 33 + ty - k * 8.5 + Math.sin(ph * 2) * 1.0,
      1.7 - k * 0.25, (nu, nv) => nv > 0 ? 9 : 8
    ]);

    // Head facing right-front (+u)
    ball3(0.5, 0, 40.5 + ty, 5.2, (nu, nv, nh) =>
      nh > 0.35 ? 6 : nu > 0.45 ? 8 : nv > 0 ? 6 : 9);
    ball3(-0.8, 0, 43.8 + ty, 5.0, (nu, nv, nh) => nh > 0.3 ? 5 : nu > 0.4 ? 3 : 4);
    put3(2.2, 0, 49.0 + ty, 7); put3(2.0, -1.2, 47.8 + ty, 6); put3(2.0, 1.2, 47.8 + ty, 6);
    put3(5.4, -1.8, 40.6 + ty, 2); put3(5.6, -1.8, 41.4 + ty, 7);
    put3(5.4, 1.8, 40.6 + ty, 2); put3(5.6, 1.8, 41.4 + ty, 7);
    put3(5.3, 0, 38.4 + ty, 3);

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
return undine_iso;
},
function(){
const giantscarab_iso = (() => {
  // 黄金の巨大スカラベ (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#18101a", // 1 outline
    "#623c10", // 2 bronze gold shadow
    "#a47018", // 3 gold dark (right)
    "#e0aa28", // 4 gold mid (left)
    "#fcda5c", // 5 gold bright (top)
    "#fff8c6", // 6 white-gold sheen
    "#ffffff", // 7 pure specular flash
    "#122462", // 8 lapis dark (right)
    "#204ab0", // 9 lapis mid (left)
    "#4686e8", // 10 lapis bright (top)
    "#90c8ff", // 11 lapis highlight
    "#362212", // 12 dark underside leg joint
    "#f24234", // 13 glowing red eye
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 47;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }

  function legSeg(p0, p1, r, cTop, cBot) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cu = u0 + (u1 - u0) * k, cv = v0 + (v1 - v0) * k, ch = h0 + (h1 - h0) * k;
      for (let du = -r; du <= r; du += 0.6)
        for (let dv = -r; dv <= r; dv += 0.6)
          for (let dh = -r; dh <= r; dh += 0.6)
            if (du * du + dv * dv + dh * dh <= r * r)
              put3(cu + du, cv + dv, ch + dh, dh > 0 ? cTop : cBot);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 8) * 0.7;
    const sweepPos = -20 + ((t * 1.15) % 48);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Alternating tripod gait legs (3 on left/+v, 3 on right/-v)
    const anchors = [-13, -3, 7];
    for (let side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const phase = ph * 8 + ((i + (side > 0 ? 1 : 0)) % 2 === 0 ? 0 : Math.PI);
        const step = Math.sin(phase);
        const lift = Math.max(0, step) * 3.0;
        const hipU = anchors[i], hipV = side * 12, hipH = 6 + bob;
        const kneeU = hipU + step * 2.2, kneeV = side * 16.5, kneeH = 9.5 + lift;
        const footU = hipU + step * 3.8, footV = side * 19.0, footH = -3.0 + lift;
        legSeg([hipU, hipV, hipH], [kneeU, kneeV, kneeH], 1.8, side > 0 ? 4 : 3, 2);
        legSeg([kneeU, kneeV, kneeH], [footU, footV, footH], 1.4, side > 0 ? 9 : 8, 12);
        put3(footU + 1, footV + side * 0.8, footH - 0.5, 5);
        put3(footU + 2, footV + side * 1.0, footH - 0.5, 5);
      }
    }

    // Domed 3D lapis-blue & golden carapace abdomen aligned along +u
    for (let u = -21; u <= 11; u += 0.45) {
      for (let v = -14; v <= 14; v += 0.45) {
        const du = (u + 5) / 16.5, dv = v / 14.0;
        const r2 = du * du + dv * dv;
        if (r2 > 1) continue;
        const dh = Math.sqrt(1 - r2);
        const h = 6 + dh * 14 + bob;
        // outer gold rim & dorsal wing-case seam & Egyptian stripes
        const edgeGold = (r2 > 0.72 || u > 7);
        const seam = Math.abs(v) < 0.9 && u < 7;
        const stripe = Math.abs((u + 18) % 8.5) < 1.1 && r2 <= 0.72 && Math.abs(v) > 1.2;
        let c;
        if (edgeGold || seam || stripe) {
          c = dh > 0.72 ? 5 : dv > 0 ? 4 : du > 0.4 ? 2 : 3;
        } else {
          c = dh > 0.78 ? 11 : dv > 0.15 ? 10 : du > 0.35 ? 8 : 9;
        }
        // Moving white-gold specular glint band sweeping diagonally!
        const dSweep = Math.abs((u + v * 0.55) - sweepPos);
        if (dSweep < 2.2 && dh > 0.42) c = c >= 8 ? 11 : 6;
        if (dSweep < 0.95 && dh > 0.65) c = 7;
        put3(u, v, h, c);
        // skirt side edge down to dark underside
        if (r2 > 0.80) {
          for (let z = 3 + bob; z < h; z += 0.6)
            put3(u, v, z, dv > 0 ? 3 : 12);
        }
      }
    }

    // Thick golden armored pronotum (thorax shield)
    for (let u = 7; u <= 19; u += 0.45) {
      for (let v = -11; v <= 11; v += 0.45) {
        const du = (u - 12) / 7.5, dv = v / 11.2;
        const r2 = du * du + dv * dv;
        if (r2 > 1) continue;
        const dh = Math.sqrt(1 - r2);
        const h = 5 + dh * 10.5 + bob;
        let c = dh > 0.7 ? 5 : dv > 0.1 ? 4 : du > 0.4 ? 2 : 3;
        if (u < 8.4) c = 1; // crisp dark crease separating thorax from shell
        if (Math.abs((u + v * 0.55) - sweepPos) < 2.0 && dh > 0.4) c = 6;
        put3(u, v, h, c);
        if (r2 > 0.80) for (let z = 3 + bob; z < h; z += 0.6) put3(u, v, z, 2);
      }
    }

    // Head shield & red jewel eyes facing +u
    for (let u = 17; u <= 25; u += 0.45) {
      for (let v = -6.5; v <= 6.5; v += 0.45) {
        const du = (u - 20.5) / 5.0, dv = v / 6.5;
        const r2 = du * du + dv * dv;
        if (r2 > 1) continue;
        const dh = Math.sqrt(1 - r2);
        const h = 4 + dh * 6.5 + bob;
        put3(u, v, h, dh > 0.6 ? 10 : dv > 0 ? 9 : 8);
      }
    }
    put3(23.5, 4.2, 7.2 + bob, 1); put3(24.0, 4.4, 7.5 + bob, 13); put3(23.6, 4.8, 8.2 + bob, 7);
    put3(23.5, -4.2, 7.2 + bob, 1); put3(24.0, -4.4, 7.5 + bob, 13);

    // Sweeping golden rhinoceros-scarab horn curving forward & upward!
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const hu = 22.5 + k * 7.8 - k * k * 2.2;
      const hh = 7 + bob + k * 11 + k * k * 3.0;
      const r = Math.max(0.9, (1 - k * 0.72) * 2.9);
      for (let du = -r; du <= r; du += 0.5)
        for (let dv = -r; dv <= r; dv += 0.5)
          for (let dh = -r; dh <= r; dh += 0.5)
            if (du * du + dv * dv + dh * dh <= r * r)
              put3(hu + du, dv, hh + dh, dh > 0.2 ? (k > 0.6 ? 6 : 5) : dv > 0 ? 4 : 3);
    }

    // Lower mandible pincers
    legSeg([23, 3.5, 4 + bob], [28, 1.5, 3 + bob], 1.1, 5, 2);
    legSeg([23, -3.5, 4 + bob], [28, -1.5, 3 + bob], 1.1, 5, 2);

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
return giantscarab_iso;
},
function(){
const anubisguard_iso = (() => {
  // 遺跡のジャッカル番人 (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#100c16", // 1 outline
    "#201e2c", // 2 jackal jet-black shadow (right)
    "#343046", // 3 jackal dark slate (left)
    "#524e6c", // 4 jackal rim highlight (top)
    "#7e7a9e", // 5 specular fur sheen
    "#7e5212", // 6 gold shadow (right)
    "#c28a20", // 7 gold mid (left)
    "#f4c842", // 8 gold bright (top)
    "#fff29e", // 9 gold highlight
    "#fffff8", // 10 pure white glint
    "#162e72", // 11 royal blue cloth dark
    "#265cbc", // 12 royal blue mid
    "#5698ee", // 13 royal blue light
    "#f8c638", // 14 glowing amber eye
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 60;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }

  function box3(u0, v0, h0, u1, v1, h1, fn) {
    for (let u = u0; u <= u1; u += 0.45)
      for (let v = v0; v <= v1; v += 0.45)
        put3(u, v, h1, fn(0, u, v, h1));
    for (let u = u0; u <= u1; u += 0.45)
      for (let h = h0; h <= h1; h += 0.45)
        put3(u, v1, h, fn(1, u, v1, h));
    for (let v = v0; v <= v1; v += 0.45)
      for (let h = h0; h <= h1; h += 0.45)
        put3(u1, v, h, fn(2, u1, v, h));
  }

  function seg3(p0, p1, r, fn) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cu = u0 + (u1 - u0) * k, cv = v0 + (v1 - v0) * k, ch = h0 + (h1 - h0) * k;
      for (let du = -r; du <= r; du += 0.55)
        for (let dv = -r; dv <= r; dv += 0.55)
          for (let dh = -r; dh <= r; dh += 0.55)
            if (du * du + dv * dv + dh * dh <= r * r)
              put3(cu + du, cv + dv, ch + dh, fn(du, dv, dh, k));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const br = Math.sin(ph * 2) * 1.4;
    const spearFlash = (t >= 34 && t <= 42);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Legs in dignified upright guardian stance facing +u
    seg3([-2, 5, 16], [-1, 5.5, 2], 3.0, (du, dv, dh) => dv > 0 ? 3 : du > 0.8 ? 2 : 3);
    seg3([-1, -5, 16], [1, -5.5, 2], 3.0, (du, dv, dh) => dv > 0 ? 3 : 2);
    // Gold ankle greaves & dark sandals facing +u
    box3(-3.8, 2.8, 2.5, 1.8, 8.2, 5.5, f => f === 0 ? 9 : f === 1 ? 8 : 6);
    box3(-1.8, -8.2, 2.5, 3.8, -2.8, 5.5, f => f === 0 ? 9 : f === 1 ? 8 : 6);
    box3(-3, 3, -1, 5.5, 8.2, 2.5, f => f === 0 ? 4 : f === 1 ? 3 : 2);
    box3(-1, -8, -1, 7.5, -2.8, 2.5, f => f === 0 ? 4 : f === 1 ? 3 : 2);

    // Royal blue pleated waist cloth (shendyt) with golden belt & front gold apron panel
    for (let h = 13; h <= 27; h += 0.45) {
      const k = (27 - h) / 14; // 0 waist -> 1 hem
      const rx = 6.2 + k * 2.2, ry = 8.8 + k * 2.2;
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const u = Math.cos(a) * rx, v = Math.sin(a) * ry;
        const pleat = (Math.round(a * 6) & 1) === 0;
        let c = pleat ? 11 : u > 0.3 * rx ? 12 : v > 0 ? 13 : 12;
        if (h < 15.5) c = u > 0.4 * rx ? 7 : 8; // gold hem
        if (u > 0.72 * rx && Math.abs(v) < 2.4) c = v > 0.8 ? 9 : v < -0.8 ? 6 : 8; // front gold panel
        put3(u, v, h, c);
      }
    }
    // Golden waist belt
    box3(-6.8, -9.2, 26.5, 6.8, 9.2, 29.8, (f, u, v) =>
      f === 0 ? 9 : (f === 2 && Math.abs(v) < 1.5 ? 13 : f === 1 ? 8 : 6));

    // Muscular dark slate torso breathing upward
    for (let h = 29; h <= 42; h += 0.45) {
      const k = (h - 29) / 13;
      const ru = 5.4 + k * 1.6, rv = 7.4 + k * 2.4;
      for (let a = 0; a < Math.PI * 2; a += 0.16) {
        const u = Math.cos(a) * ru, v = Math.sin(a) * rv;
        put3(u, v, h + br, v > 0.3 * rv ? 4 : u > 0.4 * ru ? 2 : 3);
      }
    }

    // Broad ornate golden Egyptian collar (usekh) with lapis beads
    for (let h = 36; h <= 43; h += 0.45) {
      const k = (43 - h) / 7;
      const ru = 5.8 + k * 2.6, rv = 8.0 + k * 3.8;
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const u = Math.cos(a) * ru, v = Math.sin(a) * rv;
        let c = v > 0 ? 9 : u > 0.3 * ru ? 7 : 8;
        if ((Math.round(h) === 39 || Math.round(h) === 41) && (Math.round(a * 5) % 2 === 0)) c = 12;
        if (h > 42.3) c = 9;
        put3(u, v, h + br, c);
      }
    }

    // Back arm (right side, -v) gripping the tall golden spear-staff
    seg3([1, -9.5, 39 + br], [4, -14.5, 31 + br], 2.4, (du, dv) => dv > 0 ? 3 : 2);
    box3(2, -16.8, 28 + br, 6.2, -12.5, 32 + br, f => f === 0 ? 9 : f === 1 ? 8 : 6);

    // Foreground left arm (+v) bent in guardian pose
    seg3([0, 10, 39 + br], [2, 13.5, 29 + br], 2.5, (du, dv, dh) => dv > 0 ? 4 : 3);
    box3(-0.2, 11.2, 26.5 + br, 4.2, 15.8, 30.5 + br, f => f === 0 ? 9 : f === 1 ? 8 : 6);

    // Tall vertical golden spear-staff held in right hand (+u, -v)
    const su = 4, sv = -15.5;
    for (let h = -2; h <= 46; h += 0.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.5) {
        put3(su + Math.cos(a) * 1.4, sv + Math.sin(a) * 1.4, h, Math.sin(a) > 0 ? 8 : Math.cos(a) > 0 ? 6 : 7);
      }
    }
    // Ornate blue & gold collar bands below spearhead
    for (let h of [42, 44.5])
      for (let a = 0; a < Math.PI * 2; a += 0.35)
        put3(su + Math.cos(a) * 2.4, sv + Math.sin(a) * 2.4, h, h === 42 ? 12 : 9);
    // Golden leaf-shaped spearhead blade!
    for (let h = 46; h <= 59; h += 0.45) {
      const k = (h - 46) / 13;
      const hw = k < 0.45 ? k * 7.8 : (1 - k) * 6.4;
      for (let dv = -hw; dv <= hw; dv += 0.45) {
        let c = dv > 0 ? 9 : Math.abs(dv) < 0.6 ? 10 : 7;
        if (spearFlash) c = dv > -0.5 || h > 53 ? 10 : 9;
        put3(su + (Math.abs(dv) < 0.8 ? 0.6 : 0), sv + dv, h, c);
      }
    }
    // Crisp golden-white cross star flare at spear tip (t = 34..42)!
    if (spearFlash) {
      const fLen = (t === 37 || t === 38) ? 6 : 4;
      const sx = ox + (su - sv);
      const sy = Math.round(oy + (su + sv) * 0.5 - 57);
      const tipD = su + sv + 68;
      for (let d = -fLen; d <= fLen; d++) {
        const sc = Math.abs(d) <= 1 ? 10 : 9;
        const ix1 = sx + d, iy1 = sy;
        const ix2 = sx, iy2 = sy + d;
        if (ix1 >= 2 && ix1 < S - 2 && iy1 >= 2 && iy1 < S - 2) { zbuf[iy1 * S + ix1] = tipD; ink[iy1 * S + ix1] = sc; }
        if (ix2 >= 2 && ix2 < S - 2 && iy2 >= 2 && iy2 < S - 2) { zbuf[iy2 * S + ix2] = tipD; ink[iy2 * S + ix2] = sc; }
      }
    }

    // Striped gold & royal-blue Nemes headdress flaps framing head
    box3(-5.5, -7.2, 41 + br, 3.2, 7.2, 50.5 + br, (f, u, v, h) => {
      const stripe = (Math.floor(h) & 1) === 0;
      if (f === 0) return stripe ? 13 : 9;
      if (f === 1) return stripe ? 12 : 8;
      return stripe ? 11 : 7;
    });

    // Jackal skull & iconic long sharp muzzle pointing +u (right-front)
    seg3([-2, 0, 46 + br], [2, 0, 46.5 + br], 4.6, (du, dv, dh) => dh > 0.35 ? 4 : du > 0.4 ? 2 : 3);
    box3(2, -2.5, 43.2 + br, 11.8, 2.5, 46.8 + br, (f, u, v, h) => f === 0 ? 4 : f === 1 ? 3 : 2);
    put3(11.8, 0, 46.8 + br, 5); // snout highlight rim

    // Tall pointed jackal ears (iconic silhouette!)
    for (const side of [-1, 1]) {
      for (let h = 49; h <= 61; h += 0.45) {
        const k = (h - 49) / 12;
        const hw = Math.max(0.5, (1 - k) * 2.2);
        for (let dv = -hw; dv <= hw; dv += 0.45) {
          put3(-0.5, side * 4.0 + dv, h + br,
            dv > 0.2 ? 4 : Math.abs(dv) < 0.7 && k < 0.6 ? 7 : 2);
        }
      }
    }
    // Glowing golden amber jackal eyes
    put3(3.8, 3.6, 47.4 + br, 1); put3(4.3, 3.6, 47.4 + br, 14); put3(4.6, 3.3, 47.4 + br, 9);
    put3(3.8, -3.6, 47.4 + br, 1); put3(4.3, -3.6, 47.4 + br, 14);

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
return anubisguard_iso;
},
function(){
const shadowpanther_iso = (() => {
  // 双尾の漆黒魔豹 (2:1 iso) 12fps・60コマ
  const S = 82, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#0e0c16", // 1 deep void outline
    "#1c182c", // 2 panther shadow black (right)
    "#302a4a", // 3 sleek purple-black mid (left)
    "#524878", // 4 muscle highlight indigo (top)
    "#827aae", // 5 glossy rim sheen
    "#105638", // 6 emerald deep
    "#2ac676", // 7 emerald glow eye
    "#acffc0", // 8 emerald flash / fang
    "#5e3494", // 9 faint shadow tail tip glow
    "#9e66e2", // 10 shadow wisp tip
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 50;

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
  function seg3(p0, p1, r0, r1, fn) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const steps = Math.max(6, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cu = u0 + (u1 - u0) * k, cv = v0 + (v1 - v0) * k, ch = h0 + (h1 - h0) * k;
      ball3(cu, cv, ch, r0 + (r1 - r0) * k, (nu, nv, nh) => fn(nu, nv, nh, k));
    }
  }
  function drawTail(bu, bv, bh, ph, riseH, spreadV, dir) {
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const u = bu - k * 14 + Math.sin(ph + k * 4.2) * (2.2 + k * 2.5) * dir;
      const v = bv + k * spreadV + Math.cos(ph + k * 3.8) * (2.4 + k * 2.2) * dir;
      const h = bh + k * riseH + Math.sin(ph + k * 3.5) * 2.5;
      const r = Math.max(1.05, (1 - k * 0.52) * 2.4);
      ball3(u, v, h, r, (nu, nv, nh) =>
        k > 0.78 ? (nh > 0 ? 10 : 9) : (nh > 0.35 ? 4 : nu > 0.3 ? 2 : 3));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const crouch = (Math.sin(ph * 2) * 0.5 + 0.5) * 2.2;
    const glare = (t % 30 < 6);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Distinct twin shadow tails waving independently!
    drawTail(-14, 1, 13 - crouch, ph * 2, 24, 9, 1);
    drawTail(-14, -2, 11 - crouch, ph * 2 + 1.8, 12, -13, -1);

    // Far-side legs (-v)
    seg3([-11, -5, 11 - crouch], [-13, -6, 3], 2.9, 2.2, () => 2);
    seg3([-13, -6, 3], [-10, -6.5, -2], 2.2, 1.9, () => 2);
    seg3([9, -5, 10 - crouch], [12, -6, 3], 2.6, 2.0, () => 2);
    seg3([12, -6, 3], [16, -6, -2], 2.0, 1.8, () => 2);

    // Sleek crouching torso spine along +u
    for (let s = 0; s <= 16; s++) {
      const k = s / 16;
      const u = -13 + k * 27;
      const h = 12 - crouch + Math.sin(k * Math.PI) * 2.0 - (k > 0.65 ? (k - 0.65) * 5.5 : 0);
      const r = 5.4 + Math.sin(k * Math.PI) * 1.3;
      ball3(u, 0, h, r, (nu, nv, nh) =>
        (nh > 0.62 && k > 0.1 && k < 0.85) ? 5 : (nh > 0.18 || nv > 0.35) ? 4 : (nh < -0.35 || nu > 0.4) ? 2 : 3);
    }

    // Foreground hind haunch & front leg (+v)
    seg3([-10, 5, 12 - crouch], [-14, 7.5, 4 - crouch * 0.3], 4.2, 2.6, (nu, nv, nh) => nh > 0.25 ? 4 : nv > 0 ? 3 : 2);
    seg3([-14, 7.5, 4 - crouch * 0.3], [-10, 8, -2], 2.5, 2.2, (nu, nv, nh) => nh > 0 ? 4 : 2);
    seg3([9, 5, 10 - crouch], [12, 7, 3 - crouch * 0.3], 3.1, 2.4, (nu, nv) => nv > 0 ? 4 : 3);
    seg3([12, 7, 3 - crouch * 0.3], [17, 7.5, -2], 2.3, 2.0, (nu, nv, nh) => nh > 0 ? 4 : 2);

    // Lowered predatory neck & panther head facing +u
    const hu = 19, hh = 13 - crouch;
    seg3([11, 0, 10 - crouch], [hu - 3, 0, hh], 4.2, 4.0, (nu, nv, nh) => nh > 0.25 ? 4 : nv > 0 ? 3 : 2);
    seg3([hu - 3, 0, hh], [hu + 2, 0, hh - 0.5], 4.4, 3.8, (nu, nv, nh) => nh > 0.5 ? 5 : nh > 0.05 ? 4 : nh < -0.38 ? 2 : 3);
    seg3([hu + 2, 0, hh - 1.5], [hu + 6.5, 0, hh - 2.0], 2.7, 2.3, (nu, nv, nh) => nh > 0.2 ? 4 : 2);

    // Pointed cat ears
    for (const side of [-1, 1]) {
      put3(hu - 2, side * 3.0, hh + 4.5, 3);
      put3(hu - 1.5, side * 2.8, hh + 5.6, 4);
      put3(hu - 2, side * 2.2, hh + 4.2, 3);
    }
    // Sharp white fang under upper lip
    put3(hu + 5.5, 2.2, hh - 3.9, 8);
    // Bright piercing glowing emerald eyes clearly visible on screen!
    const ex = ox + (hu + 3 - 2.2), ey = Math.round(oy + (hu + 3 + 2.2) * 0.5 - (hh + 0.5));
    const ed = 200;
    putS(ex - 1, ey, ed, 1); putS(ex, ey, ed, glare ? 8 : 7); putS(ex + 1, ey, ed, 7);
    putS(ex, ey + 1, ed, 6);
    if (glare) { putS(ex + 1, ey - 1, ed, 8); putS(ex + 2, ey, ed, 8); }
    putS(ex + 5, ey - 2, ed, glare ? 8 : 7); putS(ex + 4, ey - 2, ed, 1);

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
return shadowpanther_iso;
},
function(){
const carbuncle_iso = (() => {
  // 紅玉の幻獣カーバンクル (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#221428", // 1 soft plum outline
    "#b0aecc", // 2 fur cool lavender shadow (right)
    "#d6d6ec", // 3 fur pale blue-white shade
    "#f4f4fc", // 4 pure white fur mid (left)
    "#ffffff", // 5 bright white highlight (top)
    "#e8a6ba", // 6 inner ear soft pink
    "#facad8", // 7 inner ear pale pink
    "#7a1028", // 8 ruby deep shadow
    "#ce1c3e", // 9 ruby crimson mid
    "#fc4a66", // 10 ruby bright facet
    "#ffc2d2", // 11 ruby sparkle pink
    "#2a2438", // 12 cute dark eye
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 53;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function ell3(cu, cv, ch, ru, rv, rh, fn) {
    const cx = ox + cu - cv, cy = oy + (cu + cv) * 0.5 - ch, cd = cu + cv + ch;
    const iu = 1 / (ru * ru), iv = 1 / (rv * rv), ih = 1 / (rh * rh);
    const A = iu + iv + ih;
    const rx = Math.ceil(Math.max(ru, rv) * 1.48), ry = Math.ceil(rh * 1.35 + Math.max(ru, rv) * 0.55);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const p0u = dx * 0.5, p0v = -dx * 0.5, p0h = -dy;
        const B = 2 * (p0u * iu + p0v * iv + p0h * ih);
        const C = p0u * p0u * iu + p0v * p0v * iv + p0h * p0h * ih - 1;
        const disc = B * B - 4 * A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / (2 * A);
        const u = p0u + t, v = p0v + t, h = p0h + t;
        putS(cx + dx, cy + dy, cd + u + v + h, fn(u / ru, v / rv, h / rh));
      }
    }
  }
  function ear3(p0, p1, r, innerSide) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cu = u0 + (u1 - u0) * k, cv = v0 + (v1 - v0) * k, ch = h0 + (h1 - h0) * k;
      const rr = r * (1 - k * 0.35);
      ell3(cu, cv, ch, rr * 0.65, rr, rr * 0.9, (du, dv, dh) => {
        if (k > 0.85) return 5;
        if (du > 0.25 && k > 0.22 && k < 0.82 && Math.abs(dv) < 0.65)
          return innerSide > 0 ? 7 : 6;
        return dh > 0.2 || dv > 0.2 ? 5 : du > 0.3 ? 3 : 4;
      });
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const earSway = Math.sin(ph * 2 - 0.5) * 2.5;
    const tailSway = Math.sin(ph * 2 + 0.7) * 3.0;
    const rubyGlow = (Math.sin(ph * 4) > 0.45);
    const blink = (t % 36 === 18);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Big fluffy waving white tail behind body (-u)
    for (let s = 0; s <= 14; s++) {
      const k = s / 14;
      const tu = -7 - k * 14 + Math.sin(k * Math.PI) * 1.5;
      const tv = tailSway * k * 1.2 + Math.sin(k * 2.2) * 2.0;
      const th = 7 + k * 21 + Math.cos(k * Math.PI) * 2.5;
      const r = 3.0 + Math.sin(k * Math.PI) * 4.8;
      ell3(tu, tv, th, r, r, r, (du, dv, dh) =>
        dh > 0.3 && dv > -0.2 ? 5 : dh < -0.35 || du < -0.5 ? 2 : du > 0.35 ? 3 : 4);
    }

    // Plump sitting white body facing +u
    ell3(-2, 0, 11 + bob, 9.8, 9.8, 10.2, (du, dv, dh) =>
      dh > 0.3 && dv > -0.1 ? 5 : dh < -0.45 || du > 0.55 ? 2 : du > 0.25 ? 3 : 4);
    // Fluffy white neck ruff
    ell3(2, 0, 20 + bob, 8.2, 8.5, 4.2, (du, dv, dh) => dh > 0.2 ? 5 : dh < -0.35 ? 2 : 4);

    // Sitting hind thighs & paws
    ell3(-4, 7.5, 5, 5.2, 4.2, 4.5, (du, dv, dh) => dh > 0.2 ? 4 : dh < -0.3 ? 2 : 3);
    ell3(1, 7.8, 1.5, 3.8, 2.8, 2.2, (du, dv, dh) => dh > 0 ? 5 : 2);
    ell3(-4, -7.5, 5, 5.2, 4.2, 4.5, () => 2);
    // Cute front paws
    ell3(7, 4.2, 4, 2.8, 2.8, 4.6, (du, dv) => dv > 0 ? 5 : 3);
    ell3(9, 4.4, 1.0, 3.1, 2.6, 2.0, (du, dv, dh) => dh > 0 ? 5 : 2);
    ell3(7, -4.2, 4, 2.8, 2.8, 4.6, () => 3);
    ell3(9, -4.4, 1.0, 3.1, 2.6, 2.0, (du, dv, dh) => dh > 0 ? 4 : 2);

    // Large cute rounded white head facing +u
    ell3(3.5, 0, 28.5 + bob, 9.5, 9.6, 8.8, (du, dv, dh) =>
      dh > 0.25 && dv > -0.2 ? 5 : dh < -0.5 || du > 0.52 ? 2 : du > 0.2 ? 3 : 4);

    // Long swaying ears with soft pink interiors
    ear3([1, 6.2, 34 + bob], [-1.5, 11.5 + earSway, 49 + bob], 3.7, 1);
    ear3([1, -6.2, 34 + bob], [2.5, -10.5 + earSway * 0.8, 50 + bob], 3.4, -1);

    // Soft pink cheek blushes & cute pink nose
    put3(11.6, 4.8, 26.2 + bob, 7); put3(11.2, 5.8, 26.2 + bob, 7);
    put3(12.8, 0, 26.5 + bob, 6);

    // Expressive dark eyes with bright catchlight (periodic blink!)
    const eD = 250;
    const e1x = ox + (11.6 - 3.8), e1y = Math.round(oy + (11.6 + 3.8) * 0.5 - (28.8 + bob));
    const e2x = ox + (11.6 + 3.8), e2y = Math.round(oy + (11.6 - 3.8) * 0.5 - (28.8 + bob));
    if (blink) {
      for (let dx = -1; dx <= 1; dx++) { putS(e1x + dx, e1y, eD, 12); putS(e2x + dx, e2y, eD, 12); }
    } else {
      for (const [ex, ey] of [[e1x, e1y], [e2x, e2y]]) {
        for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) putS(ex + dx, ey + dy, eD, 12);
        putS(ex - 1, ey - 2, eD + 1, 5);
      }
    }

    // Iconic glowing crimson ruby jewel embedded on forehead!
    const rx = ox + 11.0, ry = Math.round(oy + 5.5 - (34.2 + bob));
    const rDepth = 300;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = (dx / 3.6) ** 2 + (dy / 4.2) ** 2;
        if (d > 1) continue;
        let c = 1;
        if (d <= 0.68) {
          if (rubyGlow) c = Math.hypot(dx + 0.8, dy + 1) < 1.2 ? 5 : 10;
          else c = dy < -0.5 ? 10 : dx > 0.8 || dy > 0.8 ? 8 : 9;
        }
        putS(rx + dx, ry + dy, rDepth, c);
      }
    }
    if (rubyGlow) {
      for (const [dx, dy] of [[0, -5], [0, 5], [-5, 0], [5, 0]])
        putS(rx + dx, ry + dy, rDepth + 1, dy === -5 ? 5 : 11);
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
return carbuncle_iso;
}
]);
