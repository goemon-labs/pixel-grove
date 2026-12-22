window.pixelBatch("3391-iso",[
function(){
const dungeonlever_iso = (() => {
  // 迷宮の仕掛けスイッチ (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#161620", // 1 outline
    "#383c4a", // 2 stone dark shadow (right)
    "#5e6272", // 3 stone mid (left)
    "#8a90a0", // 4 stone highlight (top)
    "#b8bece", // 5 stone crisp rim
    "#224e2a", // 6 moss dark green
    "#42863a", // 7 moss mid green
    "#76ba58", // 8 moss light green
    "#7a1420", // 9 red gem dark
    "#d62a36", // 10 red gem mid
    "#ff7476", // 11 red gem bright
    "#166236", // 12 green gem dark
    "#2eba5c", // 13 green gem mid
    "#7ef498", // 14 green gem glow
    "#fffffa", // 15 pure specular glint
    "#262630", // 16 recessed socket shadow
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
  function gem3(cu, cv, r, pressed, isRed, glow) {
    // Dark recessed bezel socket on stone surface (h=4)
    for (let du = -r - 2; du <= r + 2; du += 0.5)
      for (let dv = -r - 2; dv <= r + 2; dv += 0.5)
        if (Math.hypot(du, dv) <= r + 2.0) put3(cu + du, cv + dv, 4.3, du > 1 ? 16 : 2);
    const topH = pressed ? 5.8 : 9.2;
    // Cylinder base skirt of popped gem
    const da = 0.42 / r;
    for (let h = 4.3; h <= topH; h += 0.55)
      for (let a = 0; a < Math.PI * 2; a += da)
        put3(cu + Math.cos(a) * r, cv + Math.sin(a) * r, h, isRed ? 9 : 12);
    // Glowing jewel dome cap
    for (let du = -r; du <= r; du += 0.5)
      for (let dv = -r; dv <= r; dv += 0.5) {
        const d = Math.hypot(du, dv) / r;
        if (d > 1) continue;
        const dh = Math.sqrt(1 - d * d) * 3.0;
        let c;
        if (isRed) c = (glow && d < 0.55) ? 11 : (dv > 0.5 && du < 1) ? 11 : (du > 2 || dv < -2) ? 9 : 10;
        else c = (glow && d < 0.6) ? 14 : (dv > 0.5 && du < 1) ? 14 : (du > 2 || dv < -2) ? 12 : 13;
        if (d < 0.28 && dv > 0 && du < 0.5) c = 15;
        put3(cu + du, cv + dv, topH + dh, c);
      }
  }
  function moss3(cu, cv, ch, r) {
    for (let du = -r; du <= r; du += 0.6)
      for (let dv = -r; dv <= r; dv += 0.6) {
        const d = Math.hypot(du, dv) / r;
        if (d > 1) continue;
        put3(cu + du, cv + dv, ch + Math.sqrt(1 - d * d) * 2.2, d < 0.45 ? 8 : du > 0.5 ? 6 : 7);
      }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sw = (t >= 8 && t < 30) ? Math.sin(((t - 8) / 22) * Math.PI) : 0;
    const redDown = sw > 0.35;
    const greenUp = sw > 0.35;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick beveled 3D isometric ancient mossy stone slab tablet!
    const u0 = -15, u1 = 15, v0 = -18, v1 = 18, h0 = -9, h1 = 4;
    for (let u = u0; u <= u1; u += 0.5)
      for (let v = v0; v <= v1; v += 0.5) {
        if (Math.abs(u) + Math.abs(v) > 28) continue;
        const rim = u < u0 + 1.5 || v > v1 - 1.5;
        const crack = (Math.abs(v) < 0.7 && u > -10 && u < 10) || (Math.abs(u - 6) < 0.6 && v > 8 && v < 14);
        const grain = ((Math.round(u * 3) + Math.round(v * 5)) % 17 === 0);
        put3(u, v, h1, crack ? 2 : rim ? 5 : grain ? 3 : 4);
      }
    for (let u = u0; u <= u1; u += 0.5)
      for (let h = h0; h <= h1; h += 0.55) {
        if (Math.abs(u) + v1 > 28) continue;
        put3(u, v1, h, h > h1 - 1.2 ? 4 : h < h0 + 2 ? 2 : 3);
      }
    for (let v = v0; v <= v1; v += 0.5)
      for (let h = h0; h <= h1; h += 0.55) {
        if (u1 + Math.abs(v) > 28) continue;
        put3(u1, v, h, h > h1 - 1.2 ? 3 : 2);
      }

    // Lush mossy vine tufts draped across stone corners!
    moss3(-12, 13, 4.3, 3.8);
    moss3(-13, -12, 4.3, 3.2);
    moss3(11, -13, 4.3, 3.4);
    moss3(12, 12, 4.3, 2.8);
    moss3(-4, 15, 3.5, 2.6);

    // Two 3D domed gem switch buttons side by side: Red (left/+v) & Green (right/-v)
    gem3(0, 8.2, 5.5, redDown, true, !redDown);
    gem3(0, -8.2, 5.5, !greenUp, false, greenUp);

    // Glowing green sparkles when activated!
    if (greenUp && sw > 0.6) {
      put3(0, -8.2, 15.0, 15); put3(0, -8.2, 16.2, 14);
      put3(-6, -12, 11.0, 14); put3(6, -4, 11.0, 14);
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
return dungeonlever_iso;
},
function(){
const trapwarning_iso = (() => {
  // 罠感知の警告印 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0c12", // 1 deep outline
    "#76121c", // 2 crimson frame dark
    "#c4222c", // 3 vivid red frame mid
    "#f84e48", // 4 bright warning red
    "#ffc6bc", // 5 pulse flash white-pink
    "#26101a", // 6 dark trap void bg
    "#929cb6", // 7 sharp fang iron shadow
    "#d6e0f2", // 8 fang mid white-silver
    "#ffffff", // 9 pure sharp glint
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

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
    const pulse = (t >= 2 && t <= 7) || (t >= 16 && t <= 21);
    let bite = 0;
    if (t >= 10 && t < 18) bite = Math.sin(((t - 10) / 8) * Math.PI);
    const shift = bite * 3.4;
    const R = 14.5 + (pulse ? 0.9 : 0);
    const inner = 10.2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D isometric crimson diamond warning tile pulsing twice!
    for (let u = -R; u <= R; u += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const man = Math.max(Math.abs(u), Math.abs(v));
        if (man > R) continue;
        if (man >= inner) {
          let c = man < inner + 0.9 ? 1 : pulse ? ((v > 0 || man > R - 1.5) ? 5 : 4) : (v > 3 && u < 8 ? 4 : u > 6 ? 2 : 3);
          put3(u, v, 0, c);
          if (man > R - 0.8) {
            for (let h = -7.5; h < 0; h += 0.7)
              put3(u, v, h, pulse ? 4 : (u > R - 1.4 || h < -4.5 ? 2 : 3));
          }
        } else {
          put3(u, v, -2.5, 6);
        }
      }
    }

    // Three sharp 3D iron bear-trap fangs snapping shut from both sides!
    for (const col of [-5.2, 0, 5.2]) {
      const th = col === 0 ? 6.8 : 5.4;
      // Lower teeth pointing up
      const bU = 7.2 - shift;
      for (let r = 0; r <= th; r += 0.5) {
        const hw = (1 - r / th) * 2.2;
        for (let dv = -hw; dv <= hw; dv += 0.5)
          for (let dh = -1.2; dh <= 2.2; dh += 0.85)
            put3(bU - r, col + dv, dh, dh > 0.8 ? (dv > 0 ? 9 : 8) : 7);
      }
      // Upper teeth pointing down
      const tU = -7.2 + shift;
      for (let r = 0; r <= th * 0.82; r += 0.5) {
        const hw = (1 - r / (th * 0.82)) * 1.9;
        for (let dv = -hw; dv <= hw; dv += 0.5)
          for (let dh = -1.2; dh <= 2.2; dh += 0.85)
            put3(tU + r, col + dv, dh, dh > 0.8 ? 8 : 7);
      }
    }
    // Iron jaw bars
    for (let v = -9; v <= 9; v += 0.6) {
      put3(8.5 - shift, v, 0.5, 7);
      put3(-8.5 + shift, v, 0.5, 7);
    }
    // Snap sparks when jaws clamp shut!
    if (bite > 0.7) {
      put3(0, -3.5, 3.2, 9); put3(0, 3.5, 3.2, 9); put3(0, 0, 3.8, 5);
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
return trapwarning_iso;
},
function(){
const lockpickicon_iso = (() => {
  // 鍵開け操作印 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#181216", // 1 outline
    "#764a12", // 2 brass shadow
    "#c28a22", // 3 brass mid
    "#f4c442", // 4 brass bright
    "#fff094", // 5 brass highlight
    "#18121c", // 6 deep keyhole recess
    "#626c8a", // 7 silver pick shadow
    "#acb8d6", // 8 silver pick mid
    "#eaf2ff", // 9 silver pick bright
    "#ffffff", // 10 pure white unlock flash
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let ang = 0, flash = false;
    if (t < 18) ang = Math.sin((t / 18) * Math.PI * 2) * 0.44;
    else if (t < 28) { ang = 0; flash = (t >= 20 && t <= 26); }
    else ang = Math.sin(((t - 28) / 20) * Math.PI) * -0.30;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D circular brass lock cylinder standing angled facing +u!
    const R = 21.5, thick = 6.2;
    for (let h = -R; h <= R; h += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const d = Math.hypot(v, h) / R;
        if (d > 1) continue;
        // Classic keyhole recess at center!
        const topHole = Math.hypot(v, h - 3.5) <= 5.2;
        const botSlot = (h <= 0.5 && h >= -11.0 && Math.abs(v) <= 2.2 - h * 0.14);
        let c;
        if (topHole || botSlot) {
          c = flash ? 10 : 6;
          put3(thick * 0.5 - 1.5, v, h, c);
          continue;
        }
        if (d > 0.80) c = flash ? 10 : (h > 4 && v > -6 ? 5 : h < -6 || v < -8 ? 2 : 3);
        else if (d > 0.68) c = (h > 0 && v > 0) ? 2 : 4;
        else {
          c = (h > 5 && v > -5) ? 4 : h < -6 || v < -6 ? 2 : 3;
          if (Math.abs(Math.abs(v) - 10) <= 1.3 && Math.abs(Math.abs(h) - 10) <= 1.3)
            c = (Math.abs(v) === 10 && Math.abs(h) === 10) ? 1 : 5;
        }
        put3(thick * 0.5, v, h, c);
        if (d > 0.92) {
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.85)
            put3(du, v, h, flash ? 10 : (h > 6 ? 4 : 2));
        }
      }
    }

    // Slender 3D silver lockpick needle inserted into keyhole probing & unlocking!
    const len = 24;
    for (let s = 0; s <= len; s += 0.5) {
      const pu = 3.5 + s * 0.55;
      const pv = Math.sin(ang) * s;
      const ph = 3.5 - Math.cos(ang) * s * 0.72;
      const r = s > len - 4.5 ? 2.4 : 1.3;
      for (let dv = -r; dv <= r; dv += 0.65)
        for (let dh = -r; dh <= r; dh += 0.65)
          if (dv * dv + dh * dh <= r * r)
            put3(pu, pv + dv, ph + dh, dh > 0 ? 9 : 7);
    }
    put3(3.0, 1.5, 4.5, 10);

    // Dazzling white sweet-spot unlock cross flare!
    if (flash) {
      const fLen = (t === 23) ? 9 : 6;
      const sx = ox + 4, sy = oy - 2;
      for (let d = -fLen; d <= fLen; d++) {
        putS(sx + d, sy, 200, Math.abs(d) <= 2 ? 10 : 5);
        putS(sx, sy + d, 200, Math.abs(d) <= 2 ? 10 : 5);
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
return lockpickicon_iso;
},
function(){
const taunticon_iso = (() => {
  // 挑発ヘイト印 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0a10", // 1 deep crimson outline
    "#760e1c", // 2 dark blood red
    "#c21c2c", // 3 vivid crimson mid
    "#f8423e", // 4 bright taunt red
    "#ffa490", // 5 hot rim highlight
    "#fffff0", // 6 fierce white eye flash
    "#ffe044", // 7 sharp yellow-gold iris glare
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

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
    const lunge = Math.pow(Math.sin(((t % 24) / 24) * Math.PI), 0.7) * 4.5;
    const glare = (t % 24 >= 8 && t % 24 <= 15);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D isometric crimson circular anger emblem disc!
    const R = 12.6, thick = 4.6;
    for (let h = -R; h <= R; h += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const d = Math.hypot(v, h);
        if (d > R) continue;
        let c = d > R - 2.6 ? (glare ? 5 : 4) : d > R - 4.2 ? 3 : 2;
        put3(thick * 0.5, v, h, c);
        if (d > R - 0.9)
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.85)
            put3(du, v, h, h > 4 ? 4 : 2);
      }
    }

    // Fierce angry eye crest inside disc facing +u!
    for (let v = -9.5; v <= 9.5; v += 0.5) {
      const av = Math.abs(v);
      const topH = Math.max(0, 4.8 - av * 0.45) - (av < 6 ? (6 - av) * 0.16 : 0);
      const botH = Math.max(0, 5.2 - av * 0.54);
      for (let h = -botH; h <= topH; h += 0.5) {
        let c = Math.hypot(v, h) < 3.8 ? (glare ? 6 : 7) : 4;
        if (av <= 1.0 && Math.abs(h) <= 2.8) c = 1;
        if (h > 1.2 && av > 3.5) c = 2;
        put3(thick * 0.5 + 0.8, v, h - 0.4, c);
      }
    }
    if (glare) { put3(thick * 0.5 + 1.1, 2, 1.2, 6); put3(thick * 0.5 + 1.1, -2, 1.2, 6); }

    // Four chunky 3D crimson aggro arrows lunging sharply inward from the 4 corners!
    for (const sv of [-1, 1]) {
      for (const sh of [-1, 1]) {
        const dist = 18.8 - lunge;
        const tipV = sv * (dist - 7.8), tipH = sh * (dist - 7.8);
        const tailV = sv * dist, tailH = sh * dist;
        // Shaft
        for (let k = 0; k <= 10; k++) {
          const f = k / 10;
          const v = tailV + (tipV + sv * 2.5 - tailV) * f;
          const h = tailH + (tipH + sh * 2.5 - tailH) * f;
          for (let dv = -1.6; dv <= 1.6; dv += 0.7)
            for (let dh = -1.6; dh <= 1.6; dh += 0.7)
              for (let du = -1.5; du <= 1.8; du += 1.0)
                put3(du, v + dv, h + dh, du > 0.8 ? (dh > 0 ? 4 : 3) : 2);
        }
        // Arrowhead pointing sharply toward center eye!
        for (let k = 0; k <= 6.5; k += 0.5) {
          const bv = tipV + sv * k, bh = tipH + sh * k;
          const sp = k * 0.82;
          for (let w = -sp; w <= sp; w += 0.55) {
            const av = bv - sh * w * 0.7, ah = bh + sv * w * 0.7;
            put3(2.2, av, ah, glare ? 5 : (k < 2.8 ? 5 : w > 0 ? 4 : 3));
            put3(0.8, av, ah, 2);
          }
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
return taunticon_iso;
},
function(){
const aggroeye_iso = (() => {
  // 索敵アラート目印 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0c12", // 1 deep outline
    "#8a121c", // 2 alert red dark
    "#d6262e", // 3 alert red mid
    "#fc5c4a", // 4 bright crimson flare
    "#c27a12", // 5 yellow sclera dark
    "#f8c62c", // 6 glowing yellow eye
    "#fff080", // 7 bright yellow sheen
    "#fffffa", // 8 pure white highlight
    "#362a3e", // 9 heavy eyelid dark
    "#62526e", // 10 eyelid rim light
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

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
    const alert = (t >= 10 && t < 30);
    const openFrac = t < 8 ? 0.45 : t < 11 ? 0.45 + ((t - 8) / 3) * 0.55 : t < 30 ? 1.0 : Math.max(0.45, 1.0 - (t - 30) / 8 * 0.55);
    const pupilW = alert ? 1.8 : 4.2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick 3D sculpted almond monitoring eye medallion facing +u!
    const eyeHV = 25.0, eyeHH = 6.2 + openFrac * 11.5, thick = 5.8;
    for (let v = -eyeHV - 2; v <= eyeHV + 2; v += 0.5) {
      const u = v / (eyeHV + 2);
      if (Math.abs(u) > 1) continue;
      const hMax = (1 - u * u) * (eyeHH + 3.4);
      for (let h = -hMax; h <= hMax; h += 0.5) {
        const domeU = Math.cos(u * 1.1) * Math.cos((h / (eyeHH + 4)) * 1.1) * 3.0;
        const cLid = h > hMax - 2.6 ? 10 : 9;
        put3(domeU + thick * 0.5, v, h, cLid);
        if (Math.abs(h) > hMax - 1.1)
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.85)
            put3(domeU + du, v, h, h > 0 ? 10 : 9);
      }
    }

    // Glowing almond sclera (yellow -> alert crimson!)
    for (let v = -eyeHV; v <= eyeHV; v += 0.5) {
      const u = v / eyeHV;
      const hMax = (1 - u * u) * eyeHH;
      for (let h = -hMax; h <= hMax; h += 0.5) {
        const domeU = Math.cos(u * 1.0) * Math.cos((h / (eyeHH + 1)) * 1.0) * 3.5 + thick * 0.5 + 0.6;
        const dC = Math.hypot(v, h);
        let c;
        if (alert) {
          c = dC > 14 ? 2 : h > 2 ? 4 : 3;
          if (dC < 8.0 && dC >= 5.2) c = 7;
        } else {
          c = h > 3 ? 7 : Math.abs(h) > hMax - 2.0 ? 5 : 6;
        }
        // Iris & vertical slit pupil
        if (dC < eyeHH - 0.8 && dC < 8.2) {
          if (Math.abs(v) <= pupilW && Math.abs(h) <= (alert ? 7.5 : 5.8)) c = 1;
          else if (!alert) c = h > 0 ? 3 : 2;
        }
        put3(domeU, v, h, c);
      }
    }
    // Fierce white catchlight glint on pupil
    put3(thick * 0.5 + 4.4, 2.0, 2.8, 8);
    if (alert) { put3(thick * 0.5 + 4.4, 2.0, 3.8, 8); put3(thick * 0.5 + 4.4, 3.0, 2.8, 7); }

    // 4 sharp crimson alert lines bursting upward-outward when spotted!
    if (alert) {
      const burst = Math.min(1, (t - 10) / 5);
      const d0 = 18.5 + burst * 2.5, d1 = d0 + 5.5;
      for (const [uv, uh] of [[0.65, 0.8], [0, 1], [-0.65, 0.8], [-0.85, 0.45]]) {
        for (let s = 0; s <= 10; s++) {
          const r = d0 + (d1 - d0) * (s / 10);
          put3(2.2, uv * r, uh * r, uh > 0.6 ? 4 : 3);
          put3(2.2, uv * r + 0.8, uh * r, 4);
          put3(1.2, uv * r, uh * r, 2);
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
return aggroeye_iso;
},
function(){
const charmstatus_iso = (() => {
  // 魅了状態 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#240e1c", // 1 deep berry outline
    "#8a2456", // 2 pink frame dark
    "#e25e98", // 3 pink frame mid
    "#ffa8ce", // 4 pink frame bright
    "#361228", // 5 inner dark plum backdrop
    "#921242", // 6 deep heart magenta
    "#e42a6c", // 7 plump vivid pink heart
    "#ff78a8", // 8 heart highlight pink
    "#ffe0f0", // 9 pure glossy heart glint
    "#fff492", // 10 twinkling gold-white star
    "#ffffff", // 11 pure white sparkle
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
  function starS(sx, sy, big) {
    putS(sx, sy, 200, 11);
    putS(sx - 1, sy, 200, big ? 11 : 10); putS(sx + 1, sy, 200, big ? 11 : 10);
    putS(sx, sy - 1, 200, big ? 11 : 10); putS(sx, sy + 1, 200, big ? 11 : 10);
    if (big) {
      putS(sx - 2, sy, 200, 10); putS(sx + 2, sy, 200, 10);
      putS(sx, sy - 2, 200, 10); putS(sx, sy + 2, 200, 10);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hv = Math.sin(ph * 2) * 1.8;
    const hh = 2.0 + Math.sin(ph * 2) * 2.4;
    const starLBig = (t % 24 < 12);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick beveled 3D circular pink frame badge angled facing +u!
    const R = 26.2, thick = 6.0;
    for (let h = -R; h <= R; h += 0.5) {
      for (let v = -R; v <= R; v += 0.5) {
        const d = Math.hypot(v, h);
        if (d > R) continue;
        if (d >= R - 6.0) {
          let c = d < R - 5.1 ? 1 : (h > 4 && v > -6 ? 4 : h < -6 || v < -8 ? 2 : 3);
          put3(thick * 0.5, v, h, c);
          if (d > R - 0.9)
            for (let du = -thick * 0.5; du < thick * 0.5; du += 0.85)
              put3(du, v, h, h > 6 ? 4 : 2);
        } else {
          put3(thick * 0.5 - 1.6, v, h, 5);
        }
      }
    }

    // Plump glossy 3D deep-pink heart floating diagonally upward in front!
    for (let dh = -12.5; dh <= 12.5; dh += 0.5) {
      for (let dv = -13.5; dv <= 13.5; dv += 0.5) {
        const nx = dv / 11.4, ny = (dh + 1.2) / 11.0;
        const val = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
        if (val > 0.05) continue;
        const bulge = Math.sqrt(Math.max(0, 0.25 - Math.max(-0.2, val) * 0.3)) * 5.0;
        let c = 7;
        if (ny > 0.15 && nx > -0.05) c = 8;
        if (ny < -0.35 || nx < -0.45) c = 6;
        put3(thick * 0.5 + 1.2 + bulge, dv + hv, dh + hh, c);
        if (val > -0.18) {
          put3(thick * 0.5 + 0.2, dv + hv, dh + hh, 6);
          put3(thick * 0.5 - 0.8, dv + hv, dh + hh, 6);
        }
      }
    }
    // Glossy specular cluster on upper-left heart lobe
    put3(thick * 0.5 + 5.2, hv + 5.0, hh + 3.8, 11);
    put3(thick * 0.5 + 5.2, hv + 4.0, hh + 3.8, 9);
    put3(thick * 0.5 + 5.2, hv + 5.0, hh + 2.8, 11);
    put3(thick * 0.5 + 5.2, hv + 6.0, hh + 2.8, 9);
    put3(thick * 0.5 + 5.2, hv + 6.0, hh + 1.8, 8);

    // Two tiny stars flanking heart alternating sparkle!
    starS(ox - 10, oy + 7, starLBig);
    starS(ox + 12, oy - 9, !starLBig);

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
return charmstatus_iso;
},
function(){
const petrifystatus_iso = (() => {
  // 石化状態 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#12141a", // 1 deep slate outline
    "#30343e", // 2 dark stone shadow (right)
    "#525662", // 3 stone mid gray (left)
    "#7e828e", // 4 stone light gray (top)
    "#b0b4c0", // 5 stone pale rim highlight
    "#e0e4ee", // 6 crisp pale crack glint
    "#ffffff", // 7 sharp crack flash white
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }

  function crack3(pts, maxSeg, bright, uFace) {
    for (let i = 0; i < Math.min(pts.length - 1, maxSeg); i++) {
      const [v0, h0] = pts[i], [v1, h1] = pts[i + 1];
      const st = Math.max(8, Math.ceil(Math.hypot(v1 - v0, h1 - h0) * 2));
      for (let s = 0; s <= st; s++) {
        const k = s / st;
        const v = v0 + (v1 - v0) * k, h = h0 + (h1 - h0) * k;
        put3(uFace, v - 0.8, h, 1);
        put3(uFace + 0.3, v, h, bright ? 7 : 6);
        put3(uFace, v + 0.8, h, 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let segs = 5, bright = false, chipDrop = 0;
    if (t < 8) segs = 1;
    else if (t < 20) {
      segs = 1 + Math.floor(((t - 8) / 12) * 5);
      bright = (t >= 14 && t <= 22);
    } else if (t < 34) {
      segs = 5;
      chipDrop = Math.sin(((t - 20) / 14) * Math.PI) * 5.0;
    } else segs = 2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Thick beveled 3D dark-gray chipped stone square block facing +u (lower-right chipped!)
    const R = 21.0, thick = 7.4;
    for (let h = -R; h <= R; h += 0.55) {
      for (let v = -R; v <= R; v += 0.55) {
        if (Math.abs(v) + Math.abs(h) > 35) continue;
        // Missing lower-right corner notch (v < -7.5, h < -7.5)
        if (v < -7.5 && h < -7.5 && (-v - 7.5) + (-h - 7.5) > 8.5) continue;
        const border = Math.abs(h) > R - 3.6 || Math.abs(v) > R - 3.6;
        let c;
        if (border) {
          c = (h > R - 2.6 || v > R - 2.6) ? 5 : (h < -R + 2.6 || v < -R + 2.6) ? 2 : 4;
          if (Math.abs(h) > R - 3.8 && Math.abs(h) < R - 2.9 || Math.abs(v) > R - 3.8 && Math.abs(v) < R - 2.9) c = 2;
        } else {
          c = (v + h > 4) ? 4 : 3;
          if (((Math.round(v) * 3 + Math.round(h) * 5) % 17) === 0) c = 2;
          if (((Math.round(v) * 5 - Math.round(h) * 2) % 19) === 0) c = 5;
        }
        put3(thick * 0.5, v, h, c);
        if (h >= R - 0.65)
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.7)
            put3(du, v, h, v > 6 ? 5 : 4);
        if (v >= R - 0.65)
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.7)
            put3(du, v, h, h > 6 ? 4 : 3);
        if (v <= -R + 0.65 || h <= -R + 0.65 || (v < -7.5 && h < -7.5 && (-v - 7.5) + (-h - 7.5) > 7.5))
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.8)
            put3(du, v, h, 2);
      }
    }

    // Crisp upward shooting gray-white fracture crack!
    const mainPts = [[2.2, -16], [-1.8, -8], [5.2, -1], [-4.8, 7], [1.8, 13], [-0.5, 18.2]];
    crack3(mainPts, segs, bright, thick * 0.5 + 0.4);
    if (segs >= 3) crack3([[5.2, -1], [13.2, 2.5], [16, 7]], 2, bright, thick * 0.5 + 0.4);
    if (segs >= 4) crack3([[-4.8, 7], [-11.5, 10.5], [-15, 14]], 2, bright, thick * 0.5 + 0.4);

    // Detached falling chipped 3D stone pebble at lower-right corner!
    const cu = thick * 0.5 + 1.0, cv = -15.5, ch = -15.5 - chipDrop;
    for (let u = cu - 2.6; u <= cu + 2.6; u += 0.65)
      for (let v = cv - 3.2; v <= cv + 3.2; v += 0.65)
        for (let h = ch - 2.4; h <= ch + 2.4; h += 0.65)
          if (Math.abs(v - cv) + Math.abs(h - ch) <= 4.2)
            put3(u, v, h, h > ch + 1.2 ? 5 : u > cu + 1.4 ? 4 : v < cv - 1.5 ? 2 : 3);
    if (chipDrop > 1.0) {
      put3(cu, cv - 4.5, ch + 1, 5);
      put3(cu, cv + 2.5, ch - 3.8, 3);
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
return petrifystatus_iso;
},
function(){
const weakpoint_iso = (() => {
  // 弱点露出マーカー (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0e14", // 1 outline
    "#865212", // 2 gold bracket dark
    "#d69e22", // 3 gold bracket mid
    "#fcd648", // 4 gold bracket bright
    "#fff8ae", // 5 gold highlight
    "#76101e", // 6 core ruby deep
    "#ce1c30", // 7 core crimson mid
    "#ff484e", // 8 core crimson bright
    "#ffd4d6", // 9 core blink pink-white
    "#ffffff", // 10 pure white flash
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 42;

  function put3(u, v, h, c) {
    const sx = Math.round(ox + (u - v));
    const sy = Math.round(oy + (u + v) * 0.5 - h);
    if (sx < 2 || sx >= S - 2 || sy < 2 || sy >= S - 2) return;
    const i = sy * S + sx;
    const d = u + v + h;
    if (d >= zbuf[i]) { zbuf[i] = d; ink[i] = c; }
  }
  function box3(u0, v0, h0, u1, v1, h1, cTop, cLeft, cRight) {
    for (let u = u0; u <= u1; u += 0.55)
      for (let v = v0; v <= v1; v += 0.55)
        put3(u, v, h1, cTop);
    for (let u = u0; u <= u1; u += 0.55)
      for (let h = h0; h <= h1; h += 0.55)
        put3(u, v1, h, cLeft);
    for (let v = v0; v <= v1; v += 0.55)
      for (let h = h0; h <= h1; h += 0.55)
        put3(u1, v, h, cRight);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const squeeze = (Math.sin((t / N) * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5) * 5.2;
    const blink = (t >= 10 && t <= 15) || (t >= 22 && t <= 27);
    const dist = 20.5 - squeeze;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Four chunky 3D golden corner lock-on brackets squeezing inward!
    for (const sv of [-1, 1]) {
      for (const sh of [-1, 1]) {
        const cv = sv * dist, ch = sh * dist;
        const arm = 10.5, th = 3.2;
        const vMin = sv > 0 ? cv - arm : cv, vMax = sv > 0 ? cv : cv + arm;
        const hMin = sh > 0 ? ch - th : ch, hMax = sh > 0 ? ch : ch + th;
        box3(-2.0, vMin, hMin, 2.5, vMax, hMax, 5, 4, 2);
        const vvMin = sv > 0 ? cv - th : cv, vvMax = sv > 0 ? cv : cv + th;
        const hhMin = sh > 0 ? ch - arm : ch, hhMax = sh > 0 ? ch : ch + arm;
        box3(-2.0, vvMin, hhMin, 2.5, vvMax, hhMax, 5, 4, 2);
        put3(2.8, cv - sv * 4.8, ch - sh * 4.8, blink ? 10 : 5);
      }
    }

    // Glowing sharp 3D crimson octahedron diamond weak-point core blinking twice!
    const coreR = blink ? 10.8 : 9.2;
    for (let h = -coreR; h <= coreR; h += 0.5) {
      const rSlice = coreR - Math.abs(h);
      if (rSlice < 0.2) continue;
      for (let u = -rSlice; u <= rSlice; u += 0.55) {
        const vMax = rSlice - Math.abs(u);
        for (let v = -vMax; v <= vMax; v += 0.55) {
          if (Math.abs(u) + Math.abs(v) < rSlice - 1.2) continue;
          let c;
          if (blink) c = Math.abs(h) + Math.abs(u) + Math.abs(v) < 6 ? 10 : Math.abs(h) < 4 ? 9 : 8;
          else if (h > 0 && v > 0 && u < 3) c = 9;
          else if (h > 0) c = 8;
          else if (u > 2) c = 6;
          else c = 7;
          put3(u, v, h, c);
        }
      }
    }
    // Crisp crosshair gleam needles touching core!
    for (let d = 1; d <= 3.5; d += 0.6) {
      put3(0, 0, coreR + d, blink ? 10 : 8);
      put3(0, 0, -coreR - d, blink ? 10 : 6);
      put3(0, coreR + d, 0, blink ? 10 : 8);
      put3(0, -coreR - d, 0, blink ? 10 : 6);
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
return weakpoint_iso;
},
function(){
const guildrank_iso = (() => {
  // ギルドランク紋章 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0e14", // 1 deep outline
    "#7a4a12", // 2 laurel gold shadow
    "#ce9422", // 3 gold mid
    "#fad048", // 4 gold bright
    "#fff6a6", // 5 gold highlight
    "#6a101c", // 6 shield crimson dark
    "#ba1e2c", // 7 shield crimson mid
    "#f44848", // 8 shield crimson bright
    "#ffc6c6", // 9 shield sheen pink-white
    "#8a8698", // 10 unlit star orb shadow
    "#ced2e2", // 11 unlit star orb mid
    "#ffffff", // 12 lit white star flash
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
  function drawOrb(cu, cv, ch, lit) {
    ball3(cu, cv, ch, 4.9, (nu, nv, nh) => {
      if (lit) return Math.hypot(nu, nv, nh) < 0.7 && nh > 0.25 ? 12 : nh > 0.1 ? 5 : 4;
      return nh > 0.25 && nv > 0 ? 11 : nh < -0.45 ? 2 : 10;
    });
    if (lit) {
      put3(cu + 1.0, cv, ch + 6.0, 12); put3(cu + 1.0, cv, ch - 6.0, 5);
      put3(cu + 1.0, cv + 6.0, ch, 5); put3(cu + 1.0, cv - 6.0, ch, 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -26 + (t / N) * 78;
    const lit0 = (t >= 4 && t <= 36);
    const lit1 = (t >= 14 && t <= 36);
    const lit2 = (t >= 24 && t <= 36);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Golden 3D laurel wreath curving gracefully around both sides of shield!
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const a = 0.25 + i * 0.34;
        const bv = side * (Math.sin(a) * 19.5 + 3.0);
        const bh = -17 + Math.cos(a - 0.1) * 16.5 + i * 3.0;
        const lv = bv + side * (6.0 - i * 0.2), lh = bh + 4.8;
        for (let s = 0; s <= 5; s++) {
          const k = s / 5;
          ball3(0, bv + (lv - bv) * k, bh + (lh - bh) * k, 2.3, (nu, nv, nh) =>
            nh > 0.2 || k > 0.65 ? 4 : nh < -0.35 ? 2 : 3);
        }
        put3(0.5, lv, lh, 5);
      }
    }
    ball3(1.5, 0, -17.5, 3.0, (nu, nv, nh) => nh > 0 ? 4 : 2);

    // Thick beveled 3D crimson guild shield facing +u!
    const thick = 5.4;
    for (let h = -17; h <= 17; h += 0.55) {
      const k = (17 - h) / 34;
      let hw;
      if (k < 0.18) hw = 12.6 + (k / 0.18) * 3.4;
      else if (k < 0.56) hw = 16.0 - (k - 0.18) * 2.2;
      else hw = 15.1 * Math.pow(Math.max(0, 1 - (k - 0.56) / 0.44), 0.78);
      for (let v = -hw; v <= hw; v += 0.55) {
        const av = Math.abs(v);
        const bd = Math.min(hw - av, 17 - h, h + 17);
        let c;
        if (bd < 3.1) c = (v > 0 && h > -3) ? 4 : (h < -7 || v < -6) ? 2 : 3;
        else {
          c = v > 0 ? 7 : 6;
          if (h > 9 && v > 0) c = 8;
          const ds = -v + (-h) - sweep + 16;
          if (Math.abs(ds) < 3.4) c = Math.abs(ds) < 1.3 ? 9 : 8;
        }
        put3(thick * 0.5, v, h, c);
        if (bd < 1.2)
          for (let du = -thick * 0.5; du < thick * 0.5; du += 0.85)
            put3(du, v, h, h > 9 ? 4 : 2);
      }
    }

    // Minimal golden chevron emblem embossed on shield face (no text/numbers!)
    for (let v = -8.5; v <= 8.5; v += 0.55) {
      const ch = -3.6 + Math.abs(v) * 0.62;
      put3(thick * 0.5 + 0.9, v, ch, 5);
      put3(thick * 0.5 + 0.9, v, ch - 1.2, 4);
      put3(thick * 0.5 + 0.9, v, ch - 2.3, 2);
      put3(thick * 0.5 + 0.9, v, ch + 6.2, 4);
      put3(thick * 0.5 + 0.9, v, ch + 5.0, 3);
    }

    // Three floating 3D star orbs crowning top of crest, lighting left (+v) -> right (-v)!
    drawOrb(2.0, 13.8, 24.0, lit0);
    drawOrb(2.0, 0, 28.0, lit1);
    drawOrb(2.0, -13.8, 24.0, lit2);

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
return guildrank_iso;
},
function(){
const fasttravel_iso = (() => {
  // ファストトラベル印 (2:1 iso) 12fps・60コマ
  const S = 80, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#101a34", // 1 deep indigo outline
    "#164292", // 2 azure compass deep
    "#2c7ee0", // 3 azure compass mid
    "#6cc4ff", // 4 sky-blue compass bright
    "#cef0ff", // 5 frost sheen cyan
    "#122a5c", // 6 inner night-sky disc
    "#acb8d6", // 7 white wing feather shadow
    "#e0e8f8", // 8 white wing feather mid
    "#ffffff", // 9 pure white wing/sparkle
    "#fad65c", // 10 compass gold accent dot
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
    const rot = (t / N) * Math.PI * 2;
    const flap = (t >= 12 && t < 36) ? Math.sin(((t - 12) / 24) * Math.PI) * 5.0 : 0;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Slowly rotating 3D isometric azure 8-point compass-rose star ring disc!
    const Rmax = 22.0;
    for (let u = -Rmax; u <= Rmax; u += 0.55) {
      for (let v = -Rmax; v <= Rmax; v += 0.55) {
        const d = Math.hypot(u, v);
        if (d > Rmax) continue;
        const a = Math.atan2(v, u) - rot;
        const star = Math.pow(Math.abs(Math.cos(a * 4)), 6) * 5.2;
        const inRing = (d <= 16.5 + star && d >= 12.2);
        if (inRing) {
          let c = d < 13.0 ? 1 : (v > 2 && u < 6 ? 4 : u > 6 ? 2 : 3);
          if (d > 17.0) c = Math.sin(a * 4) > 0 ? 5 : 4;
          put3(u, v, 0, c);
          if (d > 15.8 + star) {
            for (let h = -5.5; h < 0; h += 0.85)
              put3(u, v, h, u > 4 || h < -3.5 ? 2 : 3);
          }
        } else if (d < 12.2) {
          const cross = Math.abs(u) < 0.8 || Math.abs(v) < 0.8;
          put3(u, v, -1.8, cross ? 2 : 6);
        }
      }
    }

    // 4 rotating gold compass notch pips around ring!
    for (let i = 0; i < 4; i++) {
      const a = rot + i * Math.PI * 0.5;
      const gu = Math.cos(a) * 14.5, gv = Math.sin(a) * 14.5;
      put3(gu, gv, 0.8, 10); put3(gu + 0.8, gv, 0.8, 9);
    }

    // Floating pure-white 3D winged travel feather hovering above compass!
    const fhBase = 12.5;
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bv = side * 3.2, bh = fhBase - f * 2.0;
        const tv = side * (17.5 - f * 2.5);
        const th = fhBase + 8.5 - f * 4.2 + flap * (1 - f * 0.14);
        const steps = 7;
        for (let s = 0; s <= steps; s++) {
          const k = s / steps;
          ball3(0, bv + (tv - bv) * k, bh + (th - bh) * k, 2.3 - f * 0.28,
            (nu, nv, nh) => nh > 0.2 ? (k > 0.45 ? 9 : 8) : nh < -0.35 ? 7 : 8);
        }
      }
    }
    // Central diagonal white quill feather rising cleanly across center!
    for (let s = 0; s <= 12; s++) {
      const k = s / 12;
      ball3(1.5, -2.5 + k * 5.0, fhBase - 8 + k * 21, 2.9 - k * 0.6,
        (nu, nv, nh) => k > 0.82 ? 9 : nv > 0.2 ? 9 : nu > 0.4 ? 7 : 8);
    }
    // Crisp dark quill shaft spine
    for (let s = 0; s <= 10; s++) {
      const k = s / 10;
      put3(4.3, -2.8 + k * 4.2, fhBase - 9 + k * 18, 3);
    }
    // Sparkle glint near quill tip
    put3(2.2, 3.2, fhBase + 14.5, 9);
    if (flap > 2.5) {
      put3(2.2, 4.4, fhBase + 14.5, 5); put3(2.2, 2.0, fhBase + 14.5, 5);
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
return fasttravel_iso;
}
]);
