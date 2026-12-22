window.pixelBatch("3371-iso",[
function(){
const clockworkcrossbow_iso = (() => {
  // 連射の歯車弩 (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#181014", // 1 outline
    "#442416", // 2 dark wood shadow (right)
    "#744224", // 3 wood mid oak (left)
    "#a46636", // 4 wood light (top)
    "#764c12", // 5 brass shadow
    "#c28a24", // 6 brass mid
    "#f4c648", // 7 brass bright
    "#fff09e", // 8 brass glint
    "#40465c", // 9 steel dark
    "#7e88a8", // 10 steel mid
    "#c6d2ec", // 11 steel bright
    "#f4f8ff", // 12 bowstring pale
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 46;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }
  function box3(u0, v0, h0, u1, v1, h1, fn) {
    for (let u = u0; u <= u1; u += 0.5)
      for (let v = v0; v <= v1; v += 0.5)
        put3(u, v, h1, fn(0, u, v, h1));
    for (let u = u0; u <= u1; u += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u, v1, h, fn(1, u, v1, h));
    for (let v = v0; v <= v1; v += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u1, v, h, fn(2, u1, v, h));
  }
  function line3(p0, p1, c) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const st = Math.max(8, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.8));
    for (let i = 0; i <= st; i++) {
      const k = i / st;
      put3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, c);
    }
  }
  function gearSide(cu, cv, ch, rOut, teeth, angle) {
    for (let dh = -rOut - 2; dh <= rOut + 2; dh += 0.5) {
      for (let du = -rOut - 2; du <= rOut + 2; du += 0.5) {
        const d = Math.hypot(du, dh);
        const a = Math.atan2(dh, du) + angle;
        const tooth = (Math.cos(a * teeth) > 0.2) ? 1.8 : 0;
        if (d > rOut + tooth || d < rOut * 0.32) continue;
        if (d > rOut * 0.5 && d < rOut * 0.72 && Math.cos(a * 4) > 0.5) continue;
        const c = d > rOut && dh > 0 ? 8 : dh > 1 ? 7 : dh < -1.5 ? 5 : 6;
        put3(cu + du, cv, ch + dh, c);
        put3(cu + du, cv - 0.8, ch + dh, 5);
      }
    }
    for (let a = 0; a < Math.PI * 2; a += 0.5)
      put3(cu + Math.cos(a) * 1.6, cv + 0.4, ch + Math.sin(a) * 1.6, Math.sin(a) > 0 ? 11 : 9);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const drawBack = t < 30 ? (t / 30) * 6.0 : Math.max(0, 6.0 - (t - 30) * 2.0);
    const gearAng = ph * 2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Steel prod bow limbs curving horizontally across front (+u)
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 20; s++) {
        const k = s / 20;
        const u = 18 - k * k * 4.5;
        const v = side * (2.5 + k * 19.5);
        const h = 4 + k * 0.5;
        box3(u - 1.2, v - 1.2, h - 1.5, u + 1.2, v + 1.2, h + 1.5, f => f === 0 ? 11 : f === 1 ? 10 : 9);
      }
      // Brass bow tips
      box3(12.2, side * 21.5 - 1.5, 2.8, 15.2, side * 21.5 + 1.5, 6.5, f => f === 0 ? 8 : f === 1 ? 7 : 5);
    }

    // Pale bowstring pulling smoothly back to catch!
    const catchU = 11 - drawBack;
    line3([13.5, 21.5, 5.2], [catchU, 0, 6.2], 12);
    line3([13.5, -21.5, 5.2], [catchU, 0, 6.2], 12);

    // Dark oak wooden stock extending back-left (-u)
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const u = -22 + k * 16;
      const h = -5 + k * 7;
      box3(u - 1.4, -2.8, h - 3.0, u + 1.4, 2.8, h + 3.0, f => f === 0 ? 4 : f === 1 ? 3 : 2);
    }
    // Brass buttstock plate
    box3(-24.2, -3.1, -8.5, -22.2, 3.1, -1.8, f => f === 0 ? 8 : f === 1 ? 7 : 5);

    // Main horizontal crossbow rail & steel bolt track along +u
    box3(-10, -3.6, 0, 20, 3.6, 6.8, (f, u, v, h) => {
      if (u > 14.5) return f === 0 ? 8 : f === 1 ? 7 : 5; // brass muzzle nose
      if (f === 0) return Math.abs(v) < 1.5 ? 11 : 10; // steel bolt track
      return f === 1 ? (h > 4.5 ? 4 : 3) : 2;
    });
    // Lower grip & brass trigger guard
    box3(-11, -2.0, -9, -7, 2.0, 0, f => f === 0 ? 4 : f === 1 ? 3 : 2);
    box3(-7, -1.2, -4.5, 1, 1.2, -3.2, () => 6);
    put3(-3, 0, -2, 10); put3(-3, 0, -1, 10);

    // Rotary brass repeating drum magazine cylinder atop mid stock!
    for (let u = -3; u <= 8; u += 0.5) {
      const isCap = u < -1.2 || u > 6.2;
      for (let a = 0; a < Math.PI * 2; a += 0.16) {
        const dv = Math.cos(a) * 6.0, dh = Math.sin(a) * 6.0;
        const slot = !isCap && (Math.abs((a + gearAng) % 1.05 - 0.52) < 0.14);
        let c = isCap ? (dh > 1 ? 11 : dh < -1.5 ? 9 : 10) : slot ? 2 : (dh > 2 ? 8 : dh > -1 ? 7 : dh > -3.5 ? 6 : 5);
        put3(u, dv, 13.0 + dh, c);
      }
    }
    // Feed strut from drum into rail
    box3(0, -2.4, 6.4, 5, 2.4, 8.2, f => f === 0 ? 11 : 10);

    // Large spinning brass clockwork gear on near side (+v) & interlocking pinion gear!
    gearSide(-2, 4.4, 2.8, 6.6, 8, gearAng);
    gearSide(8.2, 4.4, 2.0, 4.2, 6, -gearAng * 1.33);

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
return clockworkcrossbow_iso;
},
function(){
const mirroraegis_iso = (() => {
  // 魔法反射の鏡盾 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1a1424", // 1 outline
    "#784a12", // 2 gold shadow (right)
    "#c28822", // 3 gold mid (left)
    "#f4c644", // 4 gold bright (top)
    "#fff4a4", // 5 gold highlight
    "#7684a4", // 6 mirror edge silver shadow
    "#a8b6d6", // 7 mirror cool silver
    "#d8e4f8", // 8 mirror bright silver
    "#f6faff", // 9 pure mirror white flash
    "#ffc0da", // 10 pale rainbow pink
    "#c0f6e0", // 11 pale rainbow mint
    "#ced8ff", // 12 pale rainbow sky
    "#fff2ba", // 13 pale rainbow gold
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 42;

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
    const sweep = -26 + (t / N) * 86;
    const flash = (t >= 20 && t <= 26);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D beveled ornate kite mirror shield standing tilted in 2:1 iso (front faces +u/+v)
    const thick = 4.6;
    for (let h = -24; h <= 24; h += 0.5) {
      const k = (24 - h) / 48; // 0 top -> 1 bottom tip
      let hw;
      if (k < 0.18) hw = 11.5 + Math.sin((k / 0.18) * Math.PI * 0.5) * 8.5;
      else if (k < 0.56) hw = 20 - (k - 0.18) * 5;
      else hw = 18.1 * Math.pow(Math.max(0, 1 - (k - 0.56) / 0.44), 0.78);
      if (Math.abs(h) > 23.5) hw = Math.min(hw, 2.5);
      for (let v = -hw; v <= hw; v += 0.5) {
        const av = Math.abs(v);
        const bd = Math.min(hw - av, 24 - h, h + 24);
        const curveU = Math.cos((v / Math.max(1, hw)) * 0.9) * 2.2;
        let c;
        if (bd < 4.2) {
          const lit = v * 0.5 + h * 0.8;
          if (bd > 3.4) c = 2;
          else if (lit > 12) c = 5;
          else if (lit > -2) c = 4;
          else if (lit > -14) c = 3;
          else c = 2;
          if (bd >= 1.2 && bd <= 2.6 && ((Math.round(v + h) & 5) === 0)) c = 5;
        } else {
          const diag = -v + (24 - h);
          c = diag < 14 ? 8 : diag < 32 ? 7 : 6;
          const dBand = diag - sweep;
          if (dBand > -7 && dBand < -3.5) c = 10;
          else if (dBand >= -3.5 && dBand < 0) c = 13;
          else if (dBand >= 0 && dBand < 3.5) c = 11;
          else if (dBand >= 3.5 && dBand < 7) c = 12;
          if (diag > 2 && diag < 7) c = 9;
          if (av < 0.7 && !flash) c = 8;
        }
        put3(curveU + thick * 0.5, v, h, c);
        // Thick 3D gold rim extrusion depth on top, right, and outer edge
        if (bd < 1.1) {
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.8) {
            put3(curveU + du, v, h, h > 16 ? 5 : v < 0 ? 2 : 3);
          }
        }
      }
    }

    // Ornate golden top crown crest & side wings
    for (let v = -5; v <= 5; v += 0.5) {
      put3(3.2, v, 25, Math.abs(v) < 2.5 ? 5 : 4);
      if (Math.abs(v) < 3.2) put3(3.0, v, 26.2, 4);
    }
    for (const sgn of [-1, 1]) {
      put3(1.5, sgn * 21.2, 11, 4); put3(1.5, sgn * 22.0, 12.5, 5);
      put3(1.2, sgn * 21.0, 9.8, 3); put3(1.2, sgn * 19.8, 8.8, 2);
      put3(3.4, sgn * 16.5, 2, 5);
    }

    // Brief dazzling white defensive starburst flare at shield center!
    if (flash) {
      const len = (t === 22 || t === 23) ? 12 : 8;
      const sx = ox + 4, sy = oy - 3, fd = 120;
      for (let d = -len; d <= len; d++) {
        putS(sx + d, sy, fd, Math.abs(d) < 4 ? 9 : 12);
        putS(sx, sy + d, fd, Math.abs(d) < 4 ? 9 : 12);
      }
      for (let d = -5; d <= 5; d++) {
        putS(sx + d, sy + d, fd, 9);
        putS(sx + d, sy - d, fd, 9);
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
return mirroraegis_iso;
},
function(){
const dragonshield_iso = (() => {
  // 竜鱗の大盾 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0c12", // 1 outline
    "#5c1018", // 2 crimson scale dark
    "#981a22", // 3 crimson scale mid
    "#ce302c", // 4 crimson scale bright
    "#f8724c", // 5 hot scale sheen
    "#ffe098", // 6 bright fiery flash
    "#7e4c12", // 7 gold shadow
    "#cc9022", // 8 gold mid
    "#f8ce44", // 9 gold bright
    "#fff6a4", // 10 gold highlight
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 42;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }

  const emblem = [
    "....GGGGGGGG....",
    "..GGYYYYYYYYGG..",
    ".GYYDDDYYDDDYYG.",
    ".GYYDYYGGYYDYYG.",
    "..GGGYYYYYYGGG..",
    ".GGGGYYYYYYGGGG.",
    "GYYYYDDYYDDYYYYG",
    "GYYYDYYWWYYDYYYG",
    ".GYYDYYWWYYDYYG.",
    "..GYYYYYYYYYYG..",
    "...GGGYYYYGGG...",
    ".....GGYYGG.....",
    "......GGGG......",
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph * 2) * 0.06;
    const bobH = Math.cos(ph * 2) * 1.1;
    const sheenH = 22 - (t / N) * 46;
    const thick = 5.0;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D crimson dragon-scale tower shield with riveted golden rim
    for (let h = -22; h <= 22; h += 0.5) {
      const k = (22 - h) / 44;
      let hw;
      if (k < 0.14) hw = 15 + (k / 0.14) * 5;
      else if (k < 0.58) hw = 20 - (k - 0.14) * 3.5;
      else hw = 18.4 * (1 - Math.pow((k - 0.58) / 0.42, 1.3));
      const vShift = h * tilt;
      for (let v = -hw; v <= hw; v += 0.5) {
        const av = Math.abs(v);
        const bd = Math.min(hw - av, 22 - h, h + 22);
        const curveU = Math.cos((v / Math.max(1, hw)) * 0.85) * 2.4;
        let c;
        if (bd < 4.0) {
          c = bd > 3.2 ? 7 : (v > -3 && h > -6 ? 9 : h < -10 ? 7 : 8);
          if (bd >= 1.2 && bd <= 2.4 && ((Math.abs(Math.round(h)) % 10 === 0) || (h > 19 && Math.abs(Math.round(v)) % 6 === 0))) c = 10;
        } else {
          const sy = Math.floor((22 - h) / 5);
          const off = (sy & 1) * 3.5;
          const lv = ((v + 30 + off) % 7) - 3.5;
          const lh = ((22 - h) % 5) - 2;
          const edge = (lv * lv * 0.28 + (lh + 1) * (lh + 1) > 4.2);
          c = edge ? 2 : (lh < 0 ? 4 : 3);
          const ds = Math.abs(h - sheenH);
          if (ds < 3.0 && !edge) c = ds < 1.1 ? 6 : 5;
        }
        put3(curveU + thick * 0.5, v + vShift, h + bobH, c);
        if (bd < 1.1) {
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.8)
            put3(curveU + du, v + vShift, h + bobH, h > 16 ? 10 : v < 0 ? 7 : 8);
        }
      }
    }

    // Sweeping golden dragon horn ornaments rising from upper corners!
    for (const sgn of [-1, 1]) {
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const hv = sgn * (17 + u * 5.2);
        const hh = 18 + bobH + u * 7.5 + u * u * 2;
        const r = (1 - u * 0.65) * 2.5;
        for (let dv = -r; dv <= r; dv += 0.6)
          for (let dh = -r; dh <= r; dh += 0.6)
            if (dv * dv + dh * dh <= r * r)
              put3(2.4, hv + dv, hh + dh, dh > 0 ? (u > 0.65 ? 10 : 9) : 7);
      }
    }

    // Raised 3D golden dragon-head crest emblem at center of front face!
    for (let j = 0; j < emblem.length; j++) {
      const row = emblem[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const c = ch === "W" ? 10 : ch === "Y" ? 9 : ch === "G" ? 8 : 7;
        const v = (8 - i) * 0.95;
        const h = (6 - j) * 1.05 + bobH + 2;
        put3(5.6, v + h * tilt, h, c);
        put3(4.8, v + h * tilt, h, 7);
      }
    }
    put3(5.9, 2.8, 1 + bobH, 4);
    put3(5.9, -2.0, 1 + bobH, 4);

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
return dragonshield_iso;
},
function(){
const phoenixbow_iso = (() => {
  // 不死鳥の黄金弓 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#200c12", // 1 outline
    "#76121c", // 2 crimson feather dark
    "#c22624", // 3 crimson feather mid
    "#f46226", // 4 flame orange feather
    "#925612", // 5 gold shadow
    "#e0a222", // 6 gold mid
    "#fcd648", // 7 gold bright
    "#fff498", // 8 gold highlight
    "#fffff4", // 9 pure spark white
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
  function line3(p0, p1, c) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const st = Math.max(8, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.8));
    for (let i = 0; i <= st; i++) {
      const k = i / st;
      put3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, c);
    }
  }
  function seg3(p0, p1, r0, r1, fn) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const st = Math.max(1, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.3));
    for (let i = 0; i <= st; i++) {
      const k = i / st;
      ball3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k,
        r0 + (r1 - r0) * k, (du, dv, dh) => fn(du, dv, dh, k));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pull = t < 26 ? Math.sin((t / 26) * Math.PI) * 8.5 : 0;
    const tipPull = pull * 0.16;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // 3D bow plane rotated diagonally in iso (aiming toward +u)
    const topTip = [-8 - tipPull, 0, 26 - tipPull * 0.3];
    const botTip = [-8 - tipPull, 0, -26 + tipPull * 0.3];
    const midStr = [-8 - pull, 0, 0];

    // Glowing orange energy bowstring drawing back & returning!
    line3(topTip, midStr, 7);
    line3(midStr, botTip, 7);
    if (pull > 3) {
      put3(midStr[0] - 1, 0, 0, 9);
      put3(midStr[0], 0, 1.2, 8);
      put3(midStr[0], 0, -1.2, 8);
    }

    // Spread-wing crimson & golden phoenix bow limbs!
    for (const sgn of [-1, 1]) {
      for (let s = 0; s <= 24; s++) {
        const k = s / 24;
        const bu = 14 - Math.sin(k * Math.PI * 0.65) * 12 - k * k * 10 - tipPull * k;
        const bh = sgn * (k * 26);
        const r = 3.0 - k * 1.3;
        seg3([bu, 0, bh], [bu, 0, bh], r, r, (du, dv, dh) =>
          k > 0.72 ? (dh * sgn > 0 ? 8 : 6) : du > 0.5 ? 7 : dv < -0.5 ? 5 : 6);
      }
      // Layered sculpted crimson feathers fanning backward along each limb!
      for (let f = 0; f < 4; f++) {
        const bk = 0.22 + f * 0.18;
        const bu = 14 - Math.sin(bk * Math.PI * 0.65) * 12 - bk * bk * 10;
        const bh = sgn * (bk * 26);
        const len = 9.5 - f * 1.3;
        seg3([bu - 1, 0, bh], [bu - len * 0.9, 0, bh - sgn * len * 0.35], 2.1 - f * 0.22, 0.9,
          (du, dv, dh, k) => k > 0.78 ? 4 : dh * sgn > 0 ? 3 : 2);
      }
      // Golden phoenix horn tips
      seg3([-8 - tipPull, 0, sgn * 26], [-12 - tipPull, 0, sgn * 27], 1.7, 1.0, (du, dv, dh) => dh * sgn > 0 ? 8 : 4);
    }

    // Central golden phoenix crest grip & fierce bird head pointing +u!
    seg3([12, 0, -4], [12, 0, 4], 3.4, 3.4, (du, dv) => du > 0.5 ? 7 : dv < -0.8 ? 5 : 6);
    seg3([14, 0, 0], [21, 0, 1], 2.8, 1.3, (du, dv, dh) => dh > 0.3 ? 8 : 4);
    put3(22, 0, 0.8, 8); put3(23, 0, 0, 7);
    put3(18.5, 1.6, 1.2, 9); put3(18.5, -1.6, 1.2, 9);
    seg3([9, 0, 0], [5, 0, 0], 1.9, 1.1, () => 3);

    // Two tiny golden fire sparks twinkling near feather trims
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 18) {
        const su = -1 - (life / 18) * 5;
        const sh = (k === 0 ? 18 : -18) + (k === 0 ? 1 : -1) * (life / 18) * 4;
        put3(su, 0, sh, life < 9 ? 9 : 8);
        if (life < 8) { put3(su - 1.2, 0, sh, 4); put3(su + 1.2, 0, sh, 7); }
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
return phoenixbow_iso;
},
function(){
const crystalstaff_iso = (() => {
  // 星晶の大杖 (2:1 iso) 12fps・60コマ
  const S = 80, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#10162a", // 1 cold indigo outline
    "#424a66", // 2 silver shaft dark (right)
    "#7a86aa", // 3 silver mid
    "#c2ceec", // 4 silver bright (left)
    "#f4f8ff", // 5 silver specular (top)
    "#1c4e98", // 6 crystal deep blue
    "#3692e0", // 7 crystal mid blue
    "#76cefc", // 8 crystal cyan bright
    "#c2f2ff", // 9 crystal frost edge
    "#ffffff", // 10 pure white sparkle
    "#8e5c16", // 11 gold accent band
    "#f2c644", // 12 gold highlight
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 46;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function star3(u, v, h, big) {
    const sx = ox + (u - v), sy = oy + (u + v) * 0.5 - h, d = u + v + h;
    putS(sx, sy, d, 10);
    putS(sx - 1, sy, d, big ? 10 : 9); putS(sx + 1, sy, d, big ? 10 : 9);
    putS(sx, sy - 1, d, big ? 10 : 9); putS(sx, sy + 1, d, big ? 10 : 9);
    if (big) {
      putS(sx - 2, sy, d, 8); putS(sx + 2, sy, d, 8);
      putS(sx, sy - 2, d, 8); putS(sx, sy + 2, d, 8);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hoverH = Math.sin(ph * 2) * 1.6;
    const pulse = (Math.sin(ph * 4) > 0.3);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Slight heroic diagonal 3D staff shaft
    for (let h = -28; h <= 4; h += 0.5) {
      const gold = (h >= 1 && h <= 3.5) || (h >= -26 && h <= -23.5);
      const r = h < -26 ? 1.4 : 2.1;
      for (let a = 0; a < Math.PI * 2; a += 0.32) {
        const du = Math.cos(a) * r, dv = Math.sin(a) * r;
        put3(du, dv, h, gold ? (dv > 0 ? 12 : 11) : (dv > 0.6 ? 5 : dv > 0 ? 4 : du > 0.5 ? 2 : 3));
      }
    }
    put3(0, 0, -29.5, 3);

    // Graceful spiral silver cradle branches wrapping up around the crystal!
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 24; s++) {
        const k = s / 24;
        const ang = k * Math.PI * 0.9 + (side > 0 ? 0 : Math.PI);
        const rad = Math.sin(k * Math.PI * 0.85) * 12.2;
        const bu = Math.cos(ang) * rad, bv = Math.sin(ang) * rad;
        const bh = 2 + k * 21;
        const r = (1 - k * 0.5) * 2.2;
        for (let du = -r; du <= r; du += 0.7)
          for (let dv = -r; dv <= r; dv += 0.7)
            for (let dh = -r; dh <= r; dh += 0.7)
              if (du * du + dv * dv + dh * dh <= r * r)
                put3(bu + du, bv + dv, bh + dh, dh > 0.3 || dv > 0.2 ? 4 : 2);
      }
      // Small gold flourish tip
      const angTip = Math.PI * 0.9 + (side > 0 ? 0 : Math.PI);
      put3(Math.cos(angTip) * 5.8, Math.sin(angTip) * 5.8, 23, 12);
    }

    // Hovering rotating 3D octahedron cyan star crystal!
    const ch = 16.5 + hoverH;
    const rot = ph * 2;
    for (let dh = -9.5; dh <= 9.5; dh += 0.5) {
      const rMax = (1 - Math.abs(dh) / 9.8) * 7.8;
      if (rMax <= 0.2) continue;
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        // square octahedron cross-section rotating smoothly!
        const la = a - rot;
        const sect = Math.PI / 2;
        const da = ((la % sect) + sect) % sect - sect * 0.5;
        const edge = rMax / Math.cos(da);
        const u = Math.cos(a) * edge * 0.78;
        const v = Math.sin(a) * edge * 0.78;
        const faceIdx = Math.floor((((la % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / sect);
        const lit = (faceIdx === 1 || faceIdx === 2) ? 1 : 0;
        let c = dh > 0 ? (lit ? (pulse ? 9 : 8) : 7) : (lit ? 7 : 6);
        if (Math.abs(da) > 0.62 && dh > -2) c = 10;
        if (Math.abs(dh) > 6.5 && dh > 0) c = 10;
        put3(u, v, ch + dh, c);
      }
    }

    // Two orbiting white star motes in true 2:1 isometric ellipse!
    star3(Math.cos(ph) * 16.5, Math.sin(ph) * 15, 16 + Math.sin(ph * 2) * 2.5, t % 12 < 5);
    star3(Math.cos(ph + Math.PI) * 16.5, Math.sin(ph + Math.PI) * 15, 13 + Math.cos(ph * 2) * 2.5, (t + 6) % 12 < 5);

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
return crystalstaff_iso;
},
function(){
const skullstaff_iso = (() => {
  // 死霊の骸骨杖 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#160e1c", // 1 deep dark outline
    "#34221c", // 2 gnarled wood shadow (right)
    "#583a2e", // 3 ancient wood mid
    "#825c4a", // 4 wood bark highlight (left)
    "#9a92a0", // 5 bone shadow
    "#d6d0d6", // 6 bone mid
    "#f8f6f2", // 7 white skull bright
    "#421662", // 8 dark purple smoke
    "#7a2ab8", // 9 purple orb dark
    "#b856f2", // 10 purple orb bright
    "#f0b6ff", // 11 ghost wisp glow
    "#ffffff", // 12 pure glint
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 44;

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
      ball3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, r0 + (r1 - r0) * k, fn);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wispBright = (Math.sin(ph * 4) > 0.2);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Rising thin dark purple necrotic smoke tendrils above orb!
    for (let k = 0; k < 2; k++) {
      const bu = k === 0 ? -4 : 4, bv = k === 0 ? 4 : -4;
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const su = bu + Math.sin(ph * 2 + u * 4.5 + k * 2.2) * (1.5 + u * 2.2);
        const sh = 18 + u * 13 + k * 1.5;
        if ((s + Math.floor(t / 2)) % 3 === 0 && u > 0.65) continue;
        put3(su, bv, sh, u < 0.35 ? 9 : 8);
        if (u < 0.55) put3(su + 0.8, bv, sh, 8);
      }
    }

    // Twisted gnarled dark ancient wood staff shaft!
    for (let h = -28; h <= 4; h += 0.8) {
      const k = (h + 28) / 32;
      const su = Math.sin(k * Math.PI * 2.5) * 2.2;
      const sv = Math.cos(k * Math.PI * 2.5) * 1.2;
      ball3(su, sv, h, 2.2 + k * 0.4, (nu, nv) => nv > 0.25 ? 4 : nu > 0.3 ? 2 : 3);
    }
    // Gnarled branch claws wrapping up around skull & purple orb
    seg3([0, 0, 2], [-3, 9, 11], 2.2, 1.8, (nu, nv, nh) => nh > 0.2 ? 4 : 2);
    seg3([-3, 9, 11], [-1, 7, 23], 1.8, 1.2, (nu, nv) => nv > 0 ? 4 : 2);
    seg3([0, 0, 2], [3, -9, 10], 2.2, 1.8, (nu, nv, nh) => nh > 0.2 ? 4 : 2);
    seg3([3, -9, 10], [2, -7, 22], 1.7, 1.2, (nu, nv) => nv > 0 ? 3 : 2);

    // Floating glowing purple necromancer orb perched atop skull horns!
    const oh = 18.5 + Math.sin(ph * 2) * 1.2;
    ball3(0, 0, oh, 5.8, (nu, nv, nh) => {
      const lit = -nu * 0.4 + nv * 0.4 + nh * 0.75;
      if (lit > 0.72) return wispBright ? 12 : 11;
      if (lit > 0.3) return 10;
      if (lit > -0.2) return 9;
      return 8;
    });

    // Sculpted 3D white skull mounted right below orb facing +u/+v
    ball3(1.2, 0.8, 7.5, 5.8, (nu, nv, nh) =>
      nh > 0.35 && nv > -0.1 ? 7 : nh < -0.45 || nu > 0.55 ? 5 : 6);
    // Jaw & little bone teeth facing camera-right-front
    for (let v = -3.2; v <= 3.2; v += 1.0) {
      put3(5.6, v + 0.8, 2.2, ((Math.round(v + 4) & 1) === 0) ? 7 : 5);
      put3(5.2, v + 0.8, 1.2, 5);
    }
    // Dark eye sockets + flickering purple ghostfire!
    const e1x = ox + 4.0, e1y = oy - 5, e2x = ox + 0.5, e2y = oy - 4, ed = 160;
    const eyeCol = wispBright ? 11 : 10;
    for (const [ex, ey] of [[e1x, e1y], [e2x, e2y]]) {
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          putS(ex + dx, ey + dy, ed, 1);
      putS(ex, ey, ed + 1, eyeCol);
      if (wispBright) putS(ex, ey - 1, ed + 1, 12);
    }
    putS(ox + 2.5, oy - 2, ed, 1); putS(ox + 2.5, oy - 1, ed, 1);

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
return skullstaff_iso;
},
function(){
const dragonhelm_iso = (() => {
  // 竜角の兜 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#120c16", // 1 deep outline
    "#221e2e", // 2 obsidian shadow (right)
    "#3a344c", // 3 obsidian mid (left)
    "#5e5878", // 4 obsidian highlight (top)
    "#68121e", // 5 crimson trim dark
    "#b8222e", // 6 crimson trim mid
    "#f44e48", // 7 visor red glow / bright trim
    "#7e4e12", // 8 horn gold shadow
    "#ce9422", // 9 horn gold mid
    "#fad04a", // 10 horn gold bright
    "#fff8b2", // 11 horn glint highlight
    "#ffffff", // 12 pure white glint
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 48;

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
    const sheenU = (t < 30) ? (t / 30) : -1;
    const eyeGlow = Math.sin(ph * 4) > 0.1;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Sweeping back crimson crest fin curving up over helmet dome!
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const cu = -14 + k * 14;
      const ch = 12 + Math.sin(k * Math.PI * 0.85) * 14;
      ball3(cu, 0, ch, 2.8 - k * 0.5, (nu, nv, nh) => nh > 0.2 ? 7 : nu > 0.3 ? 5 : 6);
    }

    // Main 3D obsidian full-helm dome & flared gorget facing +u!
    for (let h = -12; h <= 22; h += 0.5) {
      const k = (22 - h) / 34; // 0 top crown -> 1 neckguard bottom
      let r = k < 0.36 ? 6 + Math.sin((k / 0.36) * Math.PI * 0.5) * 7.8 : 13.8 - (k - 0.36) * 2.5;
      if (h < -5) r += (-5 - h) * 0.55; // flared gorget neckguard
      const da = 0.42 / Math.max(2, r);
      for (let a = -Math.PI * 0.85; a <= Math.PI * 0.85; a += da) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const isTrim = (Math.abs(v) < 1.5 && h > 4) || (h >= -6 && h <= -3.5) || (h >= 7.5 && h <= 9.5);
        let c;
        if (isTrim) c = v > -1 && h > -4 ? 6 : 5;
        if (isTrim && (Math.abs(h - 9.0) < 0.8 || Math.abs(h + 4.2) < 0.8)) c = 7;
        if (!isTrim) c = h > 16 ? 4 : v > 0.3 * r ? 3 : u > 0.5 * r ? 2 : 3;
        // Visor slit across right-front (+u) face!
        if (u > 0.42 * r && Math.abs(v) < 9.5) {
          const slitH = 4.2 - Math.abs(v) * 0.12;
          if (Math.abs(h - slitH) < 1.9) {
            c = 1;
            if (Math.abs(h - slitH) < 0.8 && Math.abs(v) < 6.5) {
              c = eyeGlow ? 7 : 6;
              if (eyeGlow && (Math.abs(v - 2.6) < 0.9 || Math.abs(v + 2.6) < 0.9)) c = 11;
            }
          }
          // Vertical breath slits along lower chin plate
          if (h >= -3 && h <= 2 && Math.abs(v) < 6.5 && (Math.round(v + 10) % 3 === 0)) c = 1;
        }
        put3(u, v, h, c);
      }
    }

    // Solid crown cap
    ball3(0, 0, 14, 10.5, (nu, nv, nh) =>
      Math.abs(nv) < 0.14 ? 7 : nh > 0.55 ? 4 : nv > 0.25 ? 3 : 2);

    // Pair of powerful curved golden dragon horns sweeping outward & upward!
    for (const side of [-1, 1]) {
      ball3(1.5, side * 12.2, 8.5, 3.6, (nu, nv, nh) => nh > 0.2 ? 10 : 8);
      for (let s = 0; s <= 22; s++) {
        const k = s / 22;
        const hu = 1.5 - k * 2.5 + k * k * 4.5;
        const hv = side * (12.5 + k * 11.5 - k * k * 2.0);
        const hh = 8.5 + k * 17.5 + Math.sin(k * Math.PI) * 2.2;
        const r = Math.max(1.0, (1 - k * 0.74) * 4.2);
        const glint = sheenU >= 0 && Math.abs(k - sheenU) < 0.14;
        const ridge = (s % 4 === 0);
        ball3(hu, hv, hh, r, (nu, nv, nh) =>
          glint && nh > 0.1 ? 12 : ridge ? 8 : nh > 0.4 ? 11 : nh > 0 ? 10 : nh < -0.45 ? 8 : 9);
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
return dragonhelm_iso;
},
function(){
const valkyriearmor_iso = (() => {
  // 白銀の聖乙女鎧 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1a1a30", // 1 steel-indigo outline
    "#7a86a8", // 2 silver shadow (right)
    "#b0bcda", // 3 silver mid
    "#e0e8f8", // 4 pure white-silver plate (left)
    "#ffffff", // 5 radiant white highlight (top)
    "#8e6018", // 6 gold trim shadow
    "#e0ae30", // 7 gold trim mid
    "#ffe878", // 8 gold highlight
    "#183e94", // 9 sapphire gem dark
    "#3080e4", // 10 sapphire gem mid
    "#7eceff", // 11 sapphire gem glow
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 46;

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
    const wingLift = Math.sin(ph * 2) * 2.2;
    const gemPulse = (Math.sin(ph * 4) > 0.35);
    const wingGlint = (t % 24 < 6);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Flared white & gold waist tassets (3D armor skirt rings)
    for (let h = -20; h <= -6; h += 0.55) {
      const k = (-6 - h) / 14;
      const ru = 6.2 + k * 3.8, rv = 9.0 + k * 5.2;
      const da = 0.42 / rv;
      for (let a = 0; a < Math.PI * 2; a += da) {
        const u = Math.cos(a) * ru, v = Math.sin(a) * rv;
        if (u > ru * 0.72 && Math.abs(v) < 2.2 && h < -13) continue; // front split
        const isTrim = h < -17.8 || Math.abs(v) < 1.0 && u > 0;
        put3(u, v, h, isTrim ? (v > 0 ? 8 : 7) : (v > rv * 0.3 ? 5 : u > ru * 0.4 ? 2 : 4));
      }
    }

    // Sculpted 3D white-silver breastplate cuirass facing +u
    for (let h = -7; h <= 20; h += 0.55) {
      const k = (20 - h) / 27;
      let ru = 6.8, rv = 10.5;
      if (k < 0.25) { ru = 6.5 + (k / 0.25) * 2.8; rv = 9.5 + (k / 0.25) * 4.0; }
      else if (k < 0.65) { ru = 9.3 - (k - 0.25) * 5.2; rv = 13.5 - (k - 0.25) * 9.0; }
      else { ru = 7.2; rv = 9.9 + (k - 0.65) * 1.5; }
      const da = 0.42 / rv;
      for (let a = 0; a < Math.PI * 2; a += da) {
        const u = Math.cos(a) * ru, v = Math.sin(a) * rv;
        if (h > 15.5 && u > 2 && Math.abs(v) < 4.5 - (20 - h) * 0.7) continue; // neckline dip
        const isGold = h < -4.2 || h > 19.0 || (Math.abs(h - 6.0) < 0.9 && u > 0) || (Math.abs(v) < 0.9 && u > 0 && h < 7);
        let c;
        if (isGold) c = v > 0 ? 8 : h < -5 ? 6 : 7;
        else c = v > rv * 0.35 ? 5 : v > -rv * 0.15 ? 4 : u > ru * 0.35 ? 2 : 3;
        put3(u, v, h, c);
      }
    }

    // Small white angel wing pauldrons fluttering gently on both shoulders!
    for (const side of [-1, 1]) {
      ball3(0, side * 12.2, 13.5, 4.0, (nu, nv, nh) => nh > 0.2 ? 8 : nh < -0.35 ? 6 : 7);
      for (let f = 0; f < 4; f++) {
        const steps = 10;
        const bv = side * (12.2 + f * 0.9), bh = 15 - f * 2.8;
        const tv = side * (22.0 - f * 1.8), th = 19.5 - f * 4.0 + wingLift * (1 - f * 0.15);
        for (let s = 0; s <= steps; s++) {
          const k = s / steps;
          ball3(-k * 2.5, bv + (tv - bv) * k, bh + (th - bh) * k, 2.6 - f * 0.25,
            (nu, nv, nh) => wingGlint && k > 0.65 ? 5 : nh > 0.2 ? 5 : k < 0.25 ? 3 : nh < -0.35 ? 2 : 4);
        }
      }
    }

    // Pulsing glowing sapphire gem mounted in golden bezel on chest center!
    const gx = ox + 9.2, gy = oy - 6.5, gd = 140;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const ad = Math.abs(dx) * 1.2 + Math.abs(dy);
        if (ad > 5.0) continue;
        if (ad > 3.6) { putS(gx + dx, gy + dy, gd, dy < 0 ? 8 : 6); continue; }
        putS(gx + dx, gy + dy, gd + 1, dy < 0 && dx < 1 ? (gemPulse ? 5 : 11) : dy < 2 ? 10 : 9);
      }
    }
    putS(gx - 1, gy - 2, gd + 2, 5);
    if (gemPulse) {
      putS(gx, gy - 6, gd + 2, 11); putS(gx, gy + 6, gd + 2, 11);
      putS(gx - 5, gy, gd + 2, 11); putS(gx + 5, gy, gd + 2, 11);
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
return valkyriearmor_iso;
},
function(){
const phoenixcloak_iso = (() => {
  // 不死鳥の羽マント (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#220c12", // 1 deep ember outline
    "#6a101a", // 2 crimson feather deep
    "#ac1c22", // 3 crimson feather mid
    "#e03e22", // 4 vermilion mid-lower
    "#f87c20", // 5 fiery orange layer
    "#fcc030", // 6 golden yellow tip
    "#fff092", // 7 pale gold highlight
    "#fffff4", // 8 pure spark white
    "#8a5412", // 9 clasp gold dark
    "#e8ae2a", // 10 clasp gold bright
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 42, oy = 42;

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
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Sweeping dramatic 3D layered phoenix feather cloak billowing behind-down!
    for (let h = -24; h <= 19; h += 0.45) {
      const k = (19 - h) / 43; // 0 collar -> 1 hem tips
      const waveU = Math.sin(ph * 2 - k * 4.2) * (1.2 + k * 4.6);
      const halfV = 9.5 + k * 10.5;
      const centerU = -k * 10.0 + waveU * 0.65;
      for (let v = -halfV; v <= halfV; v += 0.5) {
        const uNorm = (v + halfV) / (2 * halfV); // 0 right-back -> 1 left-front
        // Scalloped feathered tips along bottom hem!
        if (k > 0.78) {
          const tip = 0.88 + Math.abs(Math.sin(uNorm * Math.PI * 5)) * 0.12;
          if (k > tip) continue;
        }
        // 3D curved cloth drape bowing outward around shoulders
        const curveU = Math.cos((uNorm - 0.5) * 2.2) * (5.2 - k * 1.2) + Math.sin(uNorm * Math.PI * 3 + ph * 2) * (0.8 + k * 1.6);
        const plumeRow = k * 5.0 + Math.sin(uNorm * Math.PI * 5) * 0.35;
        const rimLine = (plumeRow - Math.floor(plumeRow) > 0.86);
        let c;
        if (k < 0.32) c = rimLine ? 2 : (uNorm > 0.68 ? 4 : uNorm < 0.25 ? 2 : 3);
        else if (k < 0.58) c = rimLine ? 3 : (uNorm > 0.65 ? 5 : 4);
        else if (k < 0.80) c = rimLine ? 4 : (uNorm > 0.6 ? 6 : 5);
        else c = uNorm > 0.62 ? 7 : 6;
        if (Math.sin(uNorm * 9 + ph * 2 - k * 3) < -0.65 && k > 0.2 && k < 0.82) c = Math.max(2, c - 1);
        put3(centerU + curveU, v, h, c);
        // Thick underside edge shadow
        if (k > 0.05 && k < 0.96) put3(centerU + curveU - 1.2, v, h, 2);
      }
    }

    // Thick crimson feather mantle collar framing top shoulders in 3D ring!
    for (let h = 15; h <= 22.5; h += 0.55) {
      const k = (22.5 - h) / 7.5;
      const r = 8.2 + k * 3.0;
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        if (Math.cos(a) > 0.65 && Math.abs(Math.sin(a)) < 0.55 && h > 19.5) continue;
        const u = Math.cos(a) * r * 0.72, v = Math.sin(a) * r;
        if (h < 16.5 && (Math.round(a * 6) & 1) === 0) continue;
        put3(u + 1, v, h, h > 20 ? 4 : h < 17 ? 2 : 3);
      }
    }

    // Golden phoenix wing clasp across front chest (+u)
    for (let s = 0; s <= 10; s++) {
      const k = s / 10;
      put3(8.5, k * 7.5, 16.5 + k * 2.5, 7); put3(8.5, k * 7.5, 15.5 + k * 2.5, 9);
      put3(8.5, -k * 7.5, 16.5 + k * 2.5, 7); put3(8.5, -k * 7.5, 15.5 + k * 2.5, 9);
    }
    for (let dv = -2; dv <= 2; dv += 0.6)
      for (let dh = -2; dh <= 2; dh += 0.6)
        if (dv * dv + dh * dh <= 4.2) put3(9.4, dv, 16.5 + dh, dh > 0 ? 10 : 9);
    put3(9.6, 0.8, 17.5, 8);

    // Two golden fire sparks twinkling near lower feather tips!
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 18) {
        const wave = Math.sin(ph * 2 - 4.2) * 3.5;
        const su = -10 + wave + (k === 0 ? 2 : -1);
        const sv = (k === 0 ? 14 : -14);
        const sh = -21 + (life / 18) * 6;
        put3(su, sv, sh, life < 9 ? 8 : 7);
        if (life < 9) put3(su + 0.8, sv, sh, 6);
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
return phoenixcloak_iso;
},
function(){
const grapplegauntlet_iso = (() => {
  // 鎖鉤付きの籠手 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#16121c", // 1 outline
    "#363c52", // 2 steel shadow (right)
    "#667090", // 3 steel mid
    "#a4b0d0", // 4 steel bright (left)
    "#e2eafa", // 5 steel glint (top)
    "#ffffff", // 6 pure white flash
    "#7e4e12", // 7 brass shadow
    "#c68e22", // 8 brass mid
    "#f8cc48", // 9 brass bright
    "#fff29a", // 10 brass highlight
    "#442418", // 11 leather inner cuff
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 38, oy = 46;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }
  function box3(u0, v0, h0, u1, v1, h1, fn) {
    for (let u = u0; u <= u1; u += 0.5)
      for (let v = v0; v <= v1; v += 0.5)
        put3(u, v, h1, fn(0, u, v, h1));
    for (let u = u0; u <= u1; u += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u, v1, h, fn(1, u, v1, h));
    for (let v = v0; v <= v1; v += 0.5)
      for (let h = h0; h <= h1; h += 0.5)
        put3(u1, v, h, fn(2, u1, v, h));
  }
  function seg3(p0, p1, r, fn) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const st = Math.max(6, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.8));
    for (let s = 0; s <= st; s++) {
      const k = s / st;
      const cu = u0 + (u1 - u0) * k, cv = v0 + (v1 - v0) * k, ch = h0 + (h1 - h0) * k;
      for (let du = -r; du <= r; du += 0.65)
        for (let dv = -r; dv <= r; dv += 0.65)
          for (let dh = -r; dh <= r; dh += 0.65)
            if (du * du + dv * dv + dh * dh <= r * r)
              put3(cu + du, cv + dv, ch + dh, fn(du, dv, dh));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let ext = 0;
    if (t >= 6 && t < 12) ext = (t - 6) / 6;
    else if (t >= 12 && t < 20) ext = 1;
    else if (t >= 20 && t < 34) ext = 1 - (t - 20) / 14;
    const brassFlash = (t >= 10 && t <= 16);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Extending chain links from top wrist launcher toward +u / up-right!
    const lu = 3, lh = 10.5;
    const dist = 4 + ext * 16;
    const hu = lu + dist, hh = lh + ext * 4;
    const links = Math.max(1, Math.floor(dist / 3.0));
    for (let i = 0; i <= links; i++) {
      const k = i / Math.max(1, links);
      const u = lu + (hu - lu) * k, h = lh + (hh - lh) * k;
      put3(u, 0, h, i % 2 === 0 ? 5 : 3);
      put3(u, 0.8, h - 0.8, 2);
      put3(u + 0.8, 0, h + 0.6, i % 2 === 0 ? 4 : 3);
    }

    // Sharp silver 3-prong grappling claw hook!
    seg3([hu - 1, 0, hh], [hu + 4, 0, hh + 1], 1.6, (du, dv, dh) => dh > 0 ? 5 : 3);
    seg3([hu + 3, 0, hh + 1], [hu - 1.5, 4.5, hh + 4.5], 1.3, (du, dv, dh) => dh > 0 ? 6 : 4);
    seg3([hu + 3, 0, hh + 1], [hu - 1.5, -4.5, hh + 4.5], 1.3, (du, dv, dh) => dh > 0 ? 5 : 2);
    seg3([hu + 3, 0, hh + 1], [hu + 1.5, 0, hh - 4.5], 1.3, (du, dv, dh) => du > 0 ? 4 : 2);
    put3(hu + 5.2, 0, hh + 1.2, 6);

    // Heavy armored 3D steel forearm vambrace cuff along +u (open dark leather back)
    box3(-18, -7.2, -6.5, 2, 7.2, 6.5, (f, u, v, h) => {
      if (u < -16.5 && f === 1) return 11;
      if (u < -16.5 || u > 0.6) return f === 0 ? 9 : f === 1 ? 8 : 7; // brass edge bands
      if (Math.abs(u + 8) < 0.8) return 2; // plate seam
      if (f === 0) return v > 1 ? 5 : 4;
      if (f === 1) return h > 2 ? 4 : 3;
      return 2;
    });
    // Leather cuff opening hint at rear (-u)
    for (let v = -5.5; v <= 5.5; v += 0.7)
      for (let h = -4.8; h <= 4.8; h += 0.7)
        put3(-18.2, v, h, 11);

    // Armored fist handplates & clenched knuckles (+u)
    box3(2, -6.8, -5.8, 12.5, 6.8, 5.8, (f, u, v, h) => {
      if (f === 2 && Math.abs(h + 1) < 3.5 && (Math.round(v + 10) % 3 === 0)) return 2; // knuckle creases
      return f === 0 ? 4 : f === 1 ? 3 : 2;
    });
    // Brass knuckle ridge guard
    box3(6.8, -7.1, -5.5, 8.8, 7.1, 6.1, f => brassFlash ? 10 : f === 0 ? 9 : f === 1 ? 8 : 7);
    // Armored curled thumb on near side (+v)
    seg3([3, 7.2, -2], [9, 7.8, -4.5], 2.5, (du, dv, dh) => dh > 0 ? 4 : 2);

    // Compact brass grapple-launcher cylinder box mounted on top of wrist!
    box3(-12, -4.2, 6.2, 4, 4.2, 13.5, (f, u, v, h) => {
      if (u > 2.8) return 2; // muzzle recess
      if (Math.abs(u + 6) < 0.8 || Math.abs(u - 1) < 0.8) return 7;
      if (f === 0) return brassFlash ? 10 : 9;
      return f === 1 ? 8 : 7;
    });
    if (brassFlash) {
      put3(-4, 4.8, 10, 6); put3(-5.2, 4.8, 10, 10);
      put3(-2.8, 4.8, 10, 10); put3(-4, 4.8, 11.2, 10);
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
return grapplegauntlet_iso;
}
]);
