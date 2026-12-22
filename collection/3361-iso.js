window.pixelBatch("3361-iso",[
function(){
const rustmonster_iso = (() => {
  // 鉄食い虫ラストモンスター (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1c0e10", // 1 outline
    "#521e16", // 2 rust shell deep shadow (right)
    "#86341e", // 3 rust carapace dark
    "#ba522a", // 4 rust carapace mid (left)
    "#e27e44", // 5 rust highlight (top)
    "#f8c082", // 6 chitin specular
    "#ce985c", // 7 antenna feather mid
    "#f4d49a", // 8 antenna feather light
    "#341a14", // 9 dark leg joint
    "#f6d648", // 10 small yellow eye
    "#984a2a", // 11 belly underplate
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 40, oy = 49;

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
  function seg3(p0, p1, r0, r1, fn) {
    const [u0, v0, h0] = p0, [u1, v1, h1] = p1;
    const steps = Math.max(5, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const r = r0 + (r1 - r0) * k;
      ell3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, r, r, r, (du, dv, dh) => fn(du, dv, dh, k));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 4) * 1.0;
    const shiftU = Math.sin(ph * 2) * 1.1;
    const tw1 = Math.sin(ph * 6) * 2.4 + Math.sin(ph * 2) * 1.4;
    const tw2 = Math.sin(ph * 6 + 1.5) * 2.2 - Math.sin(ph * 2) * 1.2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Long armored tail curving back-left (-u) with flat paddle fin tip
    const tw = Math.sin(ph * 2) * 2.0;
    for (let s = 0; s <= 16; s++) {
      const k = s / 16;
      const tu = -9 + shiftU * (1 - k) - k * 12;
      const tv = tw * k + Math.sin(k * Math.PI) * 1.4;
      const th = 9 + bob * 0.5 + k * 6.5 + Math.sin(k * Math.PI) * 3.0;
      const r = k > 0.72 ? 2.8 + (k - 0.72) * 4.0 : (1 - k * 0.52) * 4.0;
      ell3(tu, tv, th, r, k > 0.72 ? r * 1.35 : r, k > 0.72 ? 1.8 : r * 0.85, (du, dv, dh) =>
        k > 0.72 && Math.abs(du) < 0.45 ? 5 : dh > 0.35 ? 5 : du > 0.35 ? 2 : 4);
    }

    // 4 bracing armored insect legs in isometric stance
    for (const [lu, side] of [[-7, -1], [7, -1], [-7, 1], [7, 1]]) {
      const near = side > 0;
      const hu = lu + shiftU, hv = side * 7.5, hh = 6 + bob;
      const ku = lu - (near ? 1.5 : 0), kv = side * 11.5, kh = 1;
      const fu = lu + 2, fv = side * 12.2, fh = -4.5;
      seg3([hu, hv, hh], [ku, kv, kh], 2.2, 1.8, (du, dv, dh) => near ? (dh > 0 ? 4 : 2) : 2);
      seg3([ku, kv, kh], [fu, fv, fh], 1.7, 1.5, () => near ? 9 : 2);
      put3(fu + 1, fv + side * 0.8, fh - 0.4, 2);
    }

    // Segmented reddish-brown armored carapace body with ribbed plate seams!
    ell3(shiftU, 0, 11 + bob, 13.5, 9.8, 9.5, (du, dv, dh) => {
      if (dh < -0.58) return 11;
      const band = Math.abs((du * 3.8 + 4) % 1 - 0.5);
      if (band > 0.42 && dh > -0.45) return 2;
      if (dh > 0.65 && du < 0.25 && dv > -0.25) return 6;
      if (dh > 0.32 || dv > 0.42) return 5;
      if (du > 0.38 || dh < -0.25) return 2;
      return du > 0 ? 3 : 4;
    });

    // Armored insectoid head facing +u
    const hu = 14 + shiftU, hh = 10 + bob;
    ell3(hu, 0, hh, 6.2, 5.8, 5.6, (du, dv, dh) =>
      dh > 0.42 ? 5 : du > 0.42 || dh < -0.35 ? 2 : 4);
    // Yellow eyes & mandible lip
    put3(hu + 5.2, 3.2, hh + 1.2, 1); put3(hu + 5.6, 3.4, hh + 1.4, 10); put3(hu + 5.4, 3.6, hh + 2.2, 6);
    put3(hu + 5.2, -3.2, hh + 1.2, 1); put3(hu + 5.6, -3.4, hh + 1.4, 10);
    put3(hu + 5.8, 1.5, hh - 2.8, 9); put3(hu + 5.8, -1.5, hh - 2.8, 9);

    // Two iconic long feathery twitching antennae arching forward & apart!
    const drawAnt = (side, tipH, twAmt, bright) => {
      for (let s = 0; s <= 16; s++) {
        const k = s / 16;
        const au = hu + 3 + k * 6.5 + Math.sin(k * Math.PI) * 2.2;
        const av = side * (2.2 + k * 7.8) + twAmt * k * 0.55;
        const ah = hh + 2.5 + k * tipH + Math.sin(k * Math.PI) * 4.2 + twAmt * k * 0.45;
        put3(au, av, ah, bright ? 8 : 7);
        put3(au, av, ah - 1, 4);
        if (s > 3 && s % 3 === 0) {
          put3(au, av + side * 1.3, ah + 1.2, 8);
          put3(au - 0.8, av - side * 1.2, ah - 0.8, 7);
        }
      }
    };
    drawAnt(1, 16, tw1, true);
    drawAnt(-1, 11, tw2, false);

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
return rustmonster_iso;
},
function(){
const mimicdoor_iso = (() => {
  // かみつき扉ミミック (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#1a0e14", // 1 outline
    "#402216", // 2 wood deep shadow (right)
    "#683a22", // 3 wood dark plank
    "#92562e", // 4 wood mid oak (left)
    "#ba7844", // 5 wood highlight (top)
    "#3e4252", // 6 iron band shadow
    "#6a7288", // 7 iron band mid
    "#a4aec4", // 8 iron rivet glint
    "#280c16", // 9 maw void dark
    "#8a182e", // 10 tongue shadow
    "#d62e44", // 11 tongue vivid red
    "#ff767e", // 12 tongue wet highlight
    "#dcd4c2", // 13 fang shadow
    "#fffcf2", // 14 sharp white fang
    "#ffda2e", // 15 glowing yellow eye
    "#fffcb0", // 16 eye bright center
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 60;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }

  function drawLeaf(side, openAngle, leafW, totalH, archH, thick) {
    // side = -1 (left/+v side leaf), +1 (right/-v side leaf)
    // Hinge sits firmly at (u=0, v=-side*leafW), inner jaw swings outward toward +u
    const ca = Math.cos(openAngle), sa = Math.sin(openAngle);
    const hingeV = -side * (leafW + 0.5);
    const dirV = side; // inward toward center v=0
    for (let s = 0; s <= leafW; s += 0.5) {
      const fracOut = 1 - s / leafW;
      const hMax = fracOut > 0.25 ? totalH - Math.pow((fracOut - 0.25) / 0.75, 2) * archH : totalH;
      const lu = s * sa;
      const lv = hingeV + dirV * s * ca;
      for (let h = 0; h <= hMax; h += 0.5) {
        const isRim = h <= 2.2 || h >= hMax - 2.2 || s <= 2.2;
        const isBand = (h >= 10 && h <= 13.5) || (h >= 24 && h <= 27.5);
        const isSeam = Math.abs(s - 4.8) < 0.35 || Math.abs(s - 9.6) < 0.35;
        const rivet = isBand && (Math.abs(s - 4) < 0.8 || Math.abs(s - 9.5) < 0.8) &&
          (Math.abs(h - 11.7) < 0.8 || Math.abs(h - 25.7) < 0.8);
        let c;
        if (rivet) c = 8;
        else if (isRim || isBand) c = (h >= 12.8 || h >= 26.8 || h <= 1.2) ? 6 : (h <= 10.7 || h <= 24.7 || h >= hMax - 1.2) ? 8 : 7;
        else if (isSeam) c = 2;
        else {
          const grain = ((Math.round(h) + Math.round(s) * 3) % 7 === 0);
          c = side < 0 ? (grain ? 3 : 4) : (grain ? 2 : 3);
          if (side < 0 && s > 7 && !grain) c = 5;
        }
        if (s > leafW - 0.9 && !isBand) c = 2;
        put3(lu + thick * 0.5, lv, h, c);
        if (h >= hMax - 0.7)
          for (let th = -thick * 0.5; th <= thick * 0.5; th += 0.65)
            put3(lu + th, lv, h, isRim ? 8 : 5);
        if (s >= leafW - 0.6)
          for (let th = -thick * 0.5; th <= thick * 0.5; th += 0.65)
            put3(lu + th, lv, h, isBand ? 6 : 2);
        if (s <= 0.6)
          for (let th = -thick * 0.5; th <= thick * 0.5; th += 0.65)
            put3(lu + th, lv, h, side < 0 ? 7 : 6);
      }
    }
    // Iron door ring handle on right leaf
    if (side > 0) {
      const s = 7.5, lv = hingeV + dirV * s * ca, lu = s * sa + thick * 0.6 + 0.4;
      for (let a = 0; a < Math.PI * 2; a += 0.35)
        put3(lu + 0.3, lv + Math.cos(a) * 1.8, 17.5 + Math.sin(a) * 2.0, Math.sin(a) > 0.3 ? 8 : 6);
    }
    // Glowing yellow mimic eye on upper wood leaf
    const es = 9.0, ev = hingeV + dirV * es * ca, eu = es * sa + thick * 0.6 + 0.6;
    const ex = ox + (eu - ev), ey = Math.round(oy + (eu + ev) * 0.5 - 31);
    const ed = eu + ev + 60;
    for (let dx = -2; dx <= 2; dx++) putS(ex + dx, ey - 1, ed, 1);
    putS(ex - 2, ey, ed, 1); putS(ex - 1, ey, ed, 15); putS(ex, ey, ed, 16);
    putS(ex + 1, ey, ed, 15); putS(ex + 2, ey, ed, 1);
    putS(ex - 1, ey + 1, ed, 15); putS(ex, ey + 1, ed, 1); putS(ex + 1, ey + 1, ed, 15);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    let gap;
    if (t < 10) gap = 11 - t * 0.6;
    else if (t < 14) gap = 5 - (t - 10) * 1.1;
    else if (t < 20) gap = 1 + (t - 14) * 1.7;
    else if (t < 34) gap = 11 + Math.sin(t * 0.8);
    else gap = 11;
    gap = Math.max(2, Math.min(12, gap));
    const openAng = (gap / 12) * 0.44;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    const leafW = 16.5, totalH = 49, archH = 11.5, thick = 4.6;
    // Solid arched dark interior doorway maw behind both leaves
    for (let h = 0; h <= totalH; h += 0.65) {
      const frac = Math.min(1, h / totalH);
      const wMax = frac > 0.72 ? (leafW + 0.5) * Math.sqrt(Math.max(0, 1 - Math.pow((frac - 0.72) / 0.28, 2))) : leafW + 0.5;
      for (let v = -wMax; v <= wMax; v += 0.65) put3(-2.5, v, h, 9);
    }

    drawLeaf(-1, openAng, leafW, totalH, archH, thick);
    drawLeaf(1, openAng, leafW, totalH, archH, thick);

    // Sharp jagged white 3D fangs lining both jaws!
    const fangRows = [8, 15, 22, 29, 36, 42];
    for (let i = 0; i < fangRows.length; i++) {
      const fh = fangRows[i];
      const fLen = Math.min(gap * 0.55 + 1.8, 4.6 + (i % 2) * 0.8);
      for (const side of [-1, 1]) {
        const edgeV = -side * ((leafW + 0.5) - leafW * Math.cos(openAng));
        const edgeU = leafW * Math.sin(openAng) + 1.2;
        const hBase = side > 0 ? fh + 2 : fh;
        if (hBase > 36) continue;
        for (let d = 0; d <= fLen; d += 0.5) {
          const hw = Math.max(0.4, (1 - d / (fLen + 0.5)) * 1.7);
          for (let dh = -hw; dh <= hw; dh += 0.5)
            put3(edgeU + 0.4, edgeV + side * d, hBase + dh, d < fLen - 1.0 && dh > -0.25 ? 14 : 13);
        }
      }
    }

    // Long writhing wet red 3D tongue poking out when maw is open!
    if (gap >= 5) {
      const tLen = (gap - 3) * 1.8;
      for (let s = 0; s <= 14; s++) {
        const k = s / 14;
        const tu = 1.5 + k * tLen;
        const tv = Math.sin(ph * 4 + k * 3.8) * (1.6 + k * 2.8);
        const th = 18 - k * 7 + Math.cos(k * 2.5) * 1.3;
        const r = (1 - k * 0.45) * 2.5;
        for (let du = -r; du <= r; du += 0.65)
          for (let dv = -r; dv <= r; dv += 0.65)
            for (let dh = -r; dh <= r; dh += 0.65)
              if (du * du + dv * dv + dh * dh <= r * r)
                put3(tu + du, tv + dv, th + dh, dh > 0.5 ? 12 : dh < -0.5 ? 10 : 11);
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
return mimicdoor_iso;
},
function(){
const kelpie_iso = (() => {
  // 湖底の魔馬ケルピー (2:1 iso) 12fps・60コマ
  const S = 82, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#0e1c24", // 1 deep teal outline
    "#164456", // 2 water horse deep shade (right)
    "#247286", // 3 teal mid
    "#44aec0", // 4 translucent aqua body (left)
    "#8ee0e8", // 5 foam highlight (top)
    "#e2fafc", // 6 water splash bright
    "#ffffff", // 7 glowing white eye/spark
    "#145230", // 8 seaweed dark green
    "#26844a", // 9 seaweed mid green
    "#52ba6c", // 10 wet seaweed highlight
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 54;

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
      ball3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, r0 + (r1 - r0) * k,
        (nu, nv, nh) => fn(nu, nv, nh, k));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rear = Math.sin(ph * 2) * 1.6;
    const paw = Math.sin(ph * 4);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Splashing long watery tail flowing back-left (-u)
    for (let s = 0; s <= 18; s++) {
      const k = s / 18;
      const tu = -11 - k * 14;
      const tv = Math.sin(ph * 2 - k * 4.2) * (2.0 + k * 2.5);
      const th = 14 - k * 12 + Math.cos(ph * 2 - k * 3.5) * 1.6;
      ball3(tu, tv, th, Math.max(1.2, (1 - k * 0.5) * 4.2), (nu, nv, nh) =>
        k > 0.7 ? (nh > 0 ? 7 : 6) : nh > 0.25 ? 5 : 4);
    }

    // Wet flowing green seaweed mane streaming cleanly along back of neck!
    for (let m = 0; m < 4; m++) {
      for (let s = 0; s <= 12; s++) {
        const k = s / 12;
        const mu = 7 - m * 1.1 - k * (10 + m * 2.0);
        const mv = (m % 2 === 0 ? 1.8 : -1.8) + k * 2.5 + Math.sin(ph * 2 - k * 4.2 + m) * (1.5 + k * 1.2);
        const mh = 34 + rear - m * 3.8 - k * 6 + Math.cos(ph * 2 - k * 3.6 + m) * 1.4;
        ball3(mu, mv, mh, Math.max(1.0, (1 - k * 0.6) * 2.2), (nu, nv, nh) =>
          nh > 0.2 ? 10 : nu > 0.35 ? 8 : 9);
      }
    }

    // Far hind leg (-v) & pawing far front leg
    seg3([-8, -4.5, 11], [-12, -5.5, 0], 2.8, 2.2, () => 2);
    seg3([-12, -5.5, 0], [-11, -5.8, -6], 2.2, 1.9, () => 3);
    const fu2 = 16 + paw * 3.2, fh2 = 12 - Math.cos(ph * 4) * 3.0;
    seg3([8, -4.5, 18 + rear], [fu2, -5.5, fh2], 2.2, 1.9, () => 2);
    seg3([fu2, -5.5, fh2], [fu2 + 3.5, -5.5, fh2 - 7], 1.8, 1.6, () => 3);

    // Muscular rearing translucent aqua horse torso
    seg3([-9, 0, 12], [7, 0, 20 + rear], 6.8, 6.2, (nu, nv, nh) =>
      nh > 0.58 ? 6 : nh > 0.2 ? 5 : nh < -0.45 ? 2 : nv > 0 ? 4 : 3);

    // Foreground hind leg (+v)
    seg3([-9, 5, 10], [-13, 6.5, 2], 3.2, 2.4, (nu, nv) => nv > 0 ? 5 : 3);
    seg3([-13, 6.5, 2], [-11, 6.8, -6], 2.2, 2.0, (nu, nv) => nv > 0 ? 4 : 2);
    seg3([-11, 6.8, -6], [-8, 7.0, -6.5], 2.0, 1.8, () => 2);

    // Foreground front leg rearing & pawing!
    const fu1 = 17 - paw * 3.6, fh1 = 16 + rear + Math.sin(ph * 4) * 3.4;
    seg3([7, 4.8, 19 + rear], [fu1, 6.0, fh1], 2.5, 2.1, (nu, nv, nh) => nh > 0.2 ? 5 : 3);
    seg3([fu1, 6.0, fh1], [fu1 + 3.5, 6.2, fh1 - 8], 2.1, 1.8, (nu, nv) => nv > 0 ? 5 : 3);
    put3(fu1 + 5.5, 6.2, fh1 - 6.5, 7);
    put3(fu1 + 4.5, 6.5, fh1 - 9.5, 6);

    // Arched equine neck & head facing +u
    seg3([7, 0, 21 + rear], [9, 0, 35 + rear], 5.0, 4.0, (nu, nv, nh) => nv > 0.25 ? 5 : nu > 0.35 ? 2 : 4);
    const hu = 11, hh = 36 + rear;
    seg3([hu - 1, 0, hh], [hu + 7, 0, hh - 3.5], 3.6, 2.8, (nu, nv, nh) => nh > 0.3 ? 5 : nh < -0.35 ? 2 : 4);
    seg3([hu + 7, 0, hh - 3.5], [hu + 11, 0, hh - 5.2], 2.4, 2.0, (nu, nv, nh) => nh > 0.15 ? 5 : 3);

    // Pointed wet ears & seaweed forelock tuft
    for (const side of [-1, 1]) {
      put3(hu - 0.5, side * 2.5, hh + 4.2, 4);
      put3(hu, side * 2.2, hh + 5.3, 5);
    }
    seg3([hu + 1, 0.5, hh + 3.2], [hu + 5.5, 0.8, hh + 1.2], 1.2, 0.9, () => 10);

    // Glowing eerie white eyes
    put3(hu + 3.2, 3.0, hh + 0.4, 1); put3(hu + 3.8, 3.1, hh + 0.4, 7);
    put3(hu + 3.2, -3.0, hh + 0.4, 1); put3(hu + 3.8, -3.1, hh + 0.4, 7);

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
return kelpie_iso;
},
function(){
const frostgiant_iso = (() => {
  // 霜の巨人 (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#121a2c", // 1 deep frost outline
    "#4c6c98", // 2 pale-blue skin shadow (right)
    "#7aa0ce", // 3 skin mid
    "#acd0f0", // 4 skin light (left)
    "#e0f2ff", // 5 beard/snow pale highlight
    "#ffffff", // 6 pure frost white
    "#4a342a", // 7 fur/belt dark brown
    "#7a5842", // 8 fur loincloth mid
    "#a88462", // 9 fur trim light
    "#2a76ba", // 10 ice axe deep blue
    "#62bef4", // 11 ice axe cyan
    "#c0f0ff", // 12 ice axe crystal edge
    "#68482c", // 13 axe handle wood
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 42, oy = 59;

  function putS(sx, sy, depth, c) {
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function put3(u, v, h, c) {
    putS(ox + (u - v), oy + (u + v) * 0.5 - h, u + v + h, c);
  }
  function box3(u0, v0, h0, u1, v1, h1, fn) {
    for (let u = u0; u <= u1; u += 0.55)
      for (let v = v0; v <= v1; v += 0.55)
        put3(u, v, h1, fn(0, u, v, h1));
    for (let u = u0; u <= u1; u += 0.55)
      for (let h = h0; h <= h1; h += 0.55)
        put3(u, v1, h, fn(1, u, v1, h));
    for (let v = v0; v <= v1; v += 0.55)
      for (let h = h0; h <= h1; h += 0.55)
        put3(u1, v, h, fn(2, u1, v, h));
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
    const steps = Math.max(5, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.3));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      ball3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, r0 + (r1 - r0) * k, fn);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const heave = Math.sin(ph * 2) * 2.0;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Massive glacial ice battleaxe resting over back left shoulder (+v, -u)
    const axH = heave;
    seg3([-8, 12, 41 + axH], [6, -12, 16 + axH], 2.0, 2.0, (nu, nv, nh) => nh > 0.2 ? 9 : 13);
    // Massive jagged crescent glacial ice battleaxe blade!
    for (let dh = -10; dh <= 11; dh += 0.55) {
      const k = (dh + 10) / 21;
      const bladeLen = 6 + Math.sin(k * Math.PI) * 11;
      for (let du = -bladeLen; du <= 2; du += 0.55) {
        const notch = Math.sin(k * Math.PI * 3) * 1.1;
        if (du < -bladeLen + Math.max(0, notch)) continue;
        const edge = du < -bladeLen + 2.6;
        const th = edge ? 1.1 : 2.6;
        for (let dv = -th; dv <= th; dv += 0.95) {
          let c = dv > 0.5 ? 12 : dv < -0.6 ? 10 : 11;
          if (edge && dv >= 0) c = 6;
          if (du > -1) c = 10;
          put3(-7 + du * 0.72, 13 - du * 0.45 + dv, 42 + axH + dh, c);
        }
      }
    }
    // Cold mist flakes falling from ice axe!
    for (let k = 0; k < 3; k++) {
      const life = (t + k * 16) % 48;
      if (life < 28) {
        put3(-12 + k * 2.5, 16 - k * 1.5 + Math.sin(life * 0.4 + k) * 1.8, 32 - (life / 28) * 16, life < 16 ? 6 : 12);
      }
    }

    // Thick legs & brown fur boots
    seg3([-1, 6, 17], [-2, 6.5, 3], 4.2, 3.8, (nu, nv) => nv > 0.1 ? 4 : nu > 0.3 ? 2 : 3);
    seg3([-1, -6, 17], [1, -6.5, 3], 4.2, 3.8, (nu, nv) => nv > 0.1 ? 3 : 2);
    box3(-5.5, 3.0, -2, 4.5, 10.2, 4.5, (f, u, v, h) => f === 0 ? 9 : f === 1 ? 8 : 7);
    box3(-3.5, -10.2, -2, 6.5, -3.0, 4.5, (f, u, v, h) => f === 0 ? 8 : 7);

    // Shaggy brown fur loincloth & heavy belt
    box3(-7.5, -11.5, 13, 7.5, 11.5, 24, (f, u, v, h) => {
      if (h > 21.8) return 7;
      if (h < 15.2 && ((Math.round(v + u) & 3) === 0)) return 7;
      if (f === 0) return 9;
      if (f === 1) return (Math.round(u) % 3 === 0) ? 7 : 9;
      return (Math.round(v) % 3 === 0) ? 7 : 8;
    });

    // Huge muscular pale-blue barrel torso breathing heavily
    const ty = heave;
    box3(-8.5, -11.8, 23 + ty, 8.8, 11.8, 39 + ty, (f, u, v, h) => {
      if (f === 0) return 4;
      if (f === 1) return 4;
      if (Math.abs(h - (31 + ty)) < 0.7 && Math.abs(v) < 8) return 2;
      return 3;
    });
    // Fur shoulder wrap on right shoulder
    ball3(1, -10.5, 37 + ty, 5.2, (nu, nv, nh) => nh > 0.25 ? 9 : 8);

    // Right foreground arm resting near hip/fist
    seg3([2, -13, 35 + ty], [5, -15, 21 + ty], 4.2, 3.8, (nu, nv) => nv > 0 ? 4 : 2);
    // Left muscular arm raised holding axe shaft
    seg3([-2, 13, 35 + ty], [-3, 15, 27 + ty], 4.4, 3.8, (nu, nv) => nv > 0 ? 4 : 3);
    seg3([-3, 15, 27 + ty], [-4, 12, 34 + ty], 3.8, 3.6, (nu, nv, nh) => nh > 0 ? 4 : 2);

    // Stern giant head facing +u
    ball3(1, 0, 44 + ty, 6.4, (nu, nv, nh) => nh > 0.35 ? 4 : nu > 0.4 ? 2 : 3);
    // Frosted white brows & glowing cyan eyes
    for (let v = -4.5; v <= 4.5; v += 0.6) put3(6.8, v, 46.8 + ty, 5);
    put3(7.1, 2.5, 44.8 + ty, 1); put3(7.3, 1.9, 44.8 + ty, 12);
    put3(7.1, -2.5, 44.8 + ty, 1); put3(7.3, -3.1, 44.8 + ty, 12);

    // Long frozen icicle-tipped white beard cascading down chest!
    for (let h = 21; h <= 42; h += 0.55) {
      const k = (42 - h) / 21;
      const hw = (1 - k * 0.72) * 7.6;
      for (let v = -hw; v <= hw; v += 0.55) {
        const edge = Math.abs(v) > hw - 1.0;
        const strand = ((Math.round(v + 10) % 3) === 0);
        let c = edge ? 2 : v > 0.8 ? 6 : v < -2 ? 4 : 5;
        if (strand && k > 0.25 && !edge) c = 11;
        if (k > 0.82 && !edge) c = 6;
        put3(8.5 + (1 - k) * 1.4, v, h + ty, c);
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
return frostgiant_iso;
},
function(){
const goblinking_iso = (() => {
  // ゴブリンキング (2:1 iso) 12fps・48コマ
  const S = 82, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#16101a", // 1 outline
    "#2a4a1c", // 2 goblin green shadow (right)
    "#4c802a", // 3 goblin green mid
    "#7ab43e", // 4 goblin green light (left)
    "#acda66", // 5 goblin highlight (top)
    "#72101c", // 6 tattered cape dark red
    "#ba1e2a", // 7 cape crimson mid
    "#ea423e", // 8 cape bright red
    "#966012", // 9 crown gold dark
    "#f4c22e", // 10 crown gold bright
    "#fff498", // 11 crown highlight
    "#52301c", // 12 club wood dark
    "#885630", // 13 club wood mid
    "#b8824c", // 14 club wood light
    "#9ea8c0", // 15 iron spikes
    "#ffe03a", // 16 wicked yellow eye
  ].map(h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  });

  const ink = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const ox = 41, oy = 57;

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
    const steps = Math.max(5, Math.ceil(Math.hypot(u1 - u0, v1 - v0, h1 - h0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      ball3(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k, h0 + (h1 - h0) * k, r0 + (r1 - r0) * k,
        (nu, nv, nh) => fn(nu, nv, nh, k));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.8;
    const capeWave = Math.sin(ph * 2 - 0.7) * 2.8;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Tattered crimson royal cape fluttering behind (-u)!
    for (let h = 2; h <= 34; h += 0.65) {
      const k = (34 - h) / 32;
      const cu = -6 - k * 14 + capeWave * k * 0.4;
      const hw = 7 + k * 5.5;
      for (let v = -hw; v <= hw; v += 0.65) {
        if (h < 7 && ((Math.round(v + 20) % 5) < 2)) continue;
        const swayV = Math.sin(ph * 2 + k * 2.2) * 1.5 * k;
        put3(cu, v + swayV, h, v > hw * 0.35 ? 8 : v < -hw * 0.35 ? 6 : 7);
      }
    }

    // Thick wooden spiked club resting over left shoulder (+v)
    const ch = bob * 0.5;
    seg3([-6, 9, 28 + ch], [-11, 14, 48 + ch], 2.3, 4.6, (nu, nv, nh) => nh > 0.25 ? 14 : nu > 0.35 ? 12 : 13);
    for (const [su, sv, sh] of [[-12, 16, 51], [-8, 17, 45], [-14, 13, 45], [-10, 11, 49]]) {
      put3(su, sv, sh + ch, 15);
      put3(su + 0.6, sv + 0.4, sh + 0.8 + ch, 11);
    }

    // Short sturdy goblin legs & wide bare toes
    seg3([-1, 5.2, 9], [-1, 5.5, 0], 3.4, 3.0, (nu, nv) => nv > 0 ? 3 : 2);
    seg3([-1, -5.2, 9], [1, -5.5, 0], 3.4, 3.0, (nu, nv) => nv > 0 ? 3 : 2);
    seg3([-1, 5.5, -1], [4.5, 5.8, -1.5], 2.2, 2.0, (nu, nv, nh) => nh > 0 ? 4 : 2);
    seg3([1, -5.5, -1], [6.5, -5.8, -1.5], 2.2, 2.0, (nu, nv, nh) => nh > 0 ? 4 : 2);

    // Big proud pot-belly torso leaning back slightly!
    const by = bob;
    ball3(2, 0, 17 + by, 10.2, (nu, nv, nh) => nh > 0.42 ? 4 : nh < -0.45 || nu > 0.5 ? 2 : 3);
    // Leather belt & golden buckle wrapping belly
    for (let a = -Math.PI * 0.65; a <= Math.PI * 0.65; a += 0.08) {
      const bu = 2 + Math.cos(a) * 10.4, bv = Math.sin(a) * 10.4;
      const isBuckle = Math.abs(a) < 0.25;
      put3(bu, bv, 13.5 + by * 0.5, isBuckle ? 11 : 12);
      put3(bu, bv, 12.2 + by * 0.5, isBuckle ? 10 : 12);
      put3(bu, bv, 11.0 + by * 0.5, isBuckle ? 9 : 12);
    }

    // Upper chest & shoulders
    ball3(0, 0, 27 + by, 8.6, (nu, nv, nh) => nh > 0.35 ? 4 : nu > 0.4 ? 2 : 3);
    // Left arm raised gripping club handle
    seg3([-1, 9, 28 + by], [-4, 10, 34 + ch], 3.3, 2.9, (nu, nv) => nv > 0 ? 4 : 2);
    // Right arm proudly on hip
    seg3([1, -8.8, 26 + by], [2, -13, 19 + by], 3.1, 2.7, (nu, nv) => nv > 0 ? 4 : 2);
    seg3([2, -13, 19 + by], [5, -9, 15 + by], 2.7, 2.4, (nu, nv, nh) => nh > 0 ? 4 : 2);

    // Big cheeky goblin king head facing +u
    const hh = 37 + by;
    ball3(1.5, 0, hh, 7.6, (nu, nv, nh) => nh > 0.45 ? 5 : nh > 0.08 ? 4 : nh < -0.45 ? 2 : 3);
    // Long jagged pointed ears sticking out sideways
    seg3([0, 7, hh + 1], [-3, 14, hh + 4], 2.4, 0.9, (nu, nv, nh) => nh > 0 ? 4 : 2);
    seg3([0, -7, hh + 1], [-2, -14, hh + 4], 2.2, 0.9, () => 3);
    // Long hooked nose facing +u
    seg3([7.5, 0, hh], [12.5, 0, hh - 2.2], 2.1, 1.3, (nu, nv, nh) => nh > 0 ? 5 : 3);
    // Grinning mouth & sharp white tusks
    for (let v = -3.8; v <= 3.8; v += 0.6) put3(8.2, v, hh - 3.6, 1);
    put3(8.6, 2.2, hh - 2.7, 11); put3(8.6, -2.2, hh - 2.7, 11);
    // Wicked yellow eyes clearly visible facing right-front!
    const ex = ox + (7.8 - 0), ey = Math.round(oy + 3.9 - (hh + 1.5));
    putS(ex - 2, ey, 200, 1); putS(ex - 1, ey, 200, 16);
    putS(ex + 2, ey - 1, 200, 1); putS(ex + 3, ey - 1, 200, 16);

    // Small ornate golden crown tilted jauntily on head!
    const crH = hh + 7.2;
    for (let a = 0; a < Math.PI * 2; a += 0.14) {
      const cu = 1.0 + Math.cos(a) * 4.4, cv = Math.sin(a) * 4.4;
      put3(cu, cv, crH, Math.sin(a) > 0 ? 10 : 9);
      put3(cu, cv, crH + 1.1, Math.cos(a) > 0.3 ? 11 : 10);
      if (Math.abs((a * 3 / Math.PI) % 2 - 1) < 0.25) {
        put3(cu, cv, crH + 2.4, 10);
        put3(cu, cv, crH + 3.4, 11);
      }
    }
    put3(5.6, 0, crH + 0.9, 8); // tiny ruby jewel in crown center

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
return goblinking_iso;
},
function(){
const frostbrand_iso = (() => {
  // 氷結の魔剣 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#101a34", // 1 cold navy outline
    "#204a8a", // 2 ice blade deep blue (right)
    "#3a8ad6", // 3 ice crystal mid
    "#72c6f8", // 4 clear cyan blade (left)
    "#b6ecff", // 5 frost pale edge
    "#f0fcff", // 6 bright sheen (top)
    "#ffffff", // 7 pure sparkle white
    "#4c5672", // 8 silver shadow
    "#929ebc", // 9 silver mid
    "#d6e0f2", // 10 silver bright
    "#183066", // 11 grip deep blue
    "#3660ae", // 12 grip wrap mid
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

  // Broad iconic hero 3D diagonal basis pointing upper-right so blade face & guard pop!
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
    const ph = (t / N) * Math.PI * 2;
    const sweep = -10 + (t / N) * 52;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Crystal diamond pommel (s = -34..-26)
    for (let s = -34; s <= -26; s += 0.5) {
      const hw = s < -30 ? (s + 34) * 1.15 : (-26 - s) * 1.15;
      for (let w = -hw; w <= hw; w += 0.5) {
        const thMax = (1 - Math.abs(w) / Math.max(0.6, hw)) * hw * 0.65;
        for (let th = -thMax; th <= thMax; th += 0.8) {
          sw(s, w, th, th > 0.3 && w < 0 ? 6 : w < 0 ? 5 : s < -30 ? 4 : 9);
        }
      }
    }
    sw(-30, -1, 2.2, 7);

    // Wrapped deep-blue & silver cylindrical hilt grip
    for (let s = -26; s <= -12; s += 0.5) {
      const ring = (Math.floor(s + 40) % 3 === 0);
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        const w = Math.cos(a) * 2.4, th = Math.sin(a) * 2.2;
        sw(s, w, th, ring ? (th > 0 ? 10 : 8) : (w < 0 || th > 0.5 ? 12 : 11));
      }
    }

    // Thick 3D faceted cyan crystal blade!
    for (let s = -10; s <= 35; s += 0.5) {
      let hw = s < 22 ? 5.2 : Math.max(0, (35 - s) * 0.41);
      if (s > 5 && s < 11) hw += 0.5;
      const thPeak = s > 24 ? Math.max(0.8, (35 - s) * 0.25) : 2.6;
      for (let w = -hw; w <= hw; w += 0.5) {
        const aw = Math.abs(w);
        const thS = (1 - (aw / Math.max(0.6, hw)) * 0.82) * thPeak;
        for (let th = -thS; th <= thS; th += 0.85) {
          const top = th >= thS - 0.85;
          let c;
          if (!top) c = w < 0 ? 3 : 2;
          else if (aw > hw - 1.15) c = w < 0 ? 6 : 2;
          else if (w < 0) c = aw < 1.1 ? 5 : 4;
          else c = aw < 1.1 ? 4 : 3;
          if (top && s > -4 && s < 23 && Math.abs((s - aw * 1.2) % 8) < 0.9 && w < 0.5) c = 5;
          const ds = Math.abs(s - sweep);
          if (top && ds < 2.2) c = w < 0.6 ? 7 : 6;
          else if (top && ds < 3.5 && w < 0) c = 5;
          sw(s, w, th, c);
        }
      }
    }

    // Ornate 3D silver snowflake crossguard!
    for (let w = -11.5; w <= 11.5; w += 0.5) {
      const aw = Math.abs(w);
      const dsMax = aw < 4.5 ? 2.8 : 1.7;
      const thMax = aw < 4.5 ? 3.2 : 2.1;
      for (let ds = -dsMax; ds <= dsMax; ds += 0.5) {
        for (let th = -thMax; th <= thMax; th += 0.9) {
          sw(-11 + ds, w, th, th > thMax - 1.0 ? 10 : ds > 0.6 ? 10 : ds < -0.8 ? 8 : 9);
        }
      }
    }
    for (const side of [-1, 1]) {
      for (let k = 2; k <= 8.5; k += 0.5) {
        sw(-11 + k * 0.72, side * k * 0.72, 1.0, k > 6 ? 7 : 10);
        sw(-11 - k * 0.62, side * k * 0.62, 0.8, 8);
      }
      sw(-11, side * 12, 0.8, 7);
      sw(-9, side * 10.5, 1.0, 6);
      sw(-13, side * 10.5, 0.5, 9);
    }
    // Glowing frost core diamond at guard hub
    for (let ds = -2.2; ds <= 2.2; ds += 0.5)
      for (let dw = -2.2; dw <= 2.2; dw += 0.5)
        if (Math.abs(ds) + Math.abs(dw) <= 2.4) sw(-11 + ds, dw, 3.4, ds - dw > 0 ? 7 : 4);

    // Floating cold mist motes drifting along blade
    for (let k = 0; k < 4; k++) {
      const life = (t + k * 12) % 48;
      const s = -2 + k * 9 + (life / 48) * 6;
      const side = (k % 2 === 0 ? -1 : 1);
      const w = side * (7.2 + Math.sin(ph * 2 + k) * 2.5 + (life / 48) * 2.2);
      const bright = life < 20;
      sw(s, w, 1.5, bright ? 7 : 5);
      if (life < 12) { sw(s - 1.2, w, 1.5, 5); sw(s + 1.2, w, 1.5, 5); }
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
return frostbrand_iso;
},
function(){
const flamebrand_iso = (() => {
  // 紅蓮の炎剣 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#220e12", // 1 deep ember outline
    "#5e1614", // 2 dark lava steel (right)
    "#ac2214", // 3 red-hot blade rim
    "#ee5c16", // 4 fiery orange lava (left)
    "#ffb224", // 5 molten gold-yellow
    "#fff092", // 6 white-yellow core
    "#fffff2", // 7 pure spark white
    "#885212", // 8 gold guard shadow
    "#e0a222", // 9 gold guard mid
    "#ffe060", // 10 gold guard bright
    "#421a1a", // 11 dark hilt grip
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
    const ph = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Gold ember pommel
    for (let s = -34; s <= -26; s += 0.5) {
      const hw = s < -30 ? (s + 34) * 1.15 : (-26 - s) * 1.15;
      for (let w = -hw; w <= hw; w += 0.5) {
        const thMax = (1 - Math.abs(w) / Math.max(0.6, hw)) * hw * 0.65;
        for (let th = -thMax; th <= thMax; th += 0.85)
          sw(s, w, th, th > 0.3 && w < 0 ? 10 : w < 0 ? 9 : 8);
      }
    }
    sw(-30, 0, 2.1, 5);

    // Dark crimson wrapped grip
    for (let s = -26; s <= -12; s += 0.5) {
      const wrap = (Math.floor(s + 40) % 3 === 0);
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        const w = Math.cos(a) * 2.4, th = Math.sin(a) * 2.2;
        sw(s, w, th, wrap ? (th > 0 ? 9 : 8) : (w < 0 ? 3 : 11));
      }
    }

    // Thick 3D red-hot lava-patterned greatsword blade!
    for (let s = -10; s <= 35; s += 0.5) {
      const hw = s < 22 ? 5.2 : Math.max(0, (35 - s) * 0.41);
      const thPeak = s > 24 ? Math.max(0.8, (35 - s) * 0.25) : 2.6;
      for (let w = -hw; w <= hw; w += 0.5) {
        const aw = Math.abs(w);
        const thS = (1 - (aw / Math.max(0.6, hw)) * 0.82) * thPeak;
        const vein = Math.sin(s * 0.65 - ph * 4) * 1.2 + Math.cos(w * 1.3 + s * 0.3);
        for (let th = -thS; th <= thS; th += 0.85) {
          const top = th >= thS - 0.85;
          let c;
          if (!top) c = w < 0 ? 3 : 2;
          else if (aw > hw - 1.15) c = w < 0 ? 5 : 2;
          else if (aw < 1.15 || vein > 1.25) c = (Math.sin(ph * 4 + s * 0.4) > 0.2 && aw < 0.8) ? 6 : 5;
          else if (vein > 0.1) c = 4;
          else c = 3;
          sw(s, w, th, c);
        }
      }
    }

    // Sweeping 3D golden flame-shaped crossguard
    for (let w = -12; w <= 12; w += 0.5) {
      const aw = Math.abs(w);
      const wing = aw < 4.5 ? 3.2 : 2.0;
      const sweepS = aw > 3 ? (aw - 3) * 0.55 : 0;
      const thMax = aw < 4.5 ? 3.3 : 2.2;
      for (let ds = -wing; ds <= wing; ds += 0.5)
        for (let th = -thMax; th <= thMax; th += 0.9)
          sw(-11 + sweepS + ds, w, th, th > thMax - 1.0 ? 10 : ds > 0.8 ? 10 : ds < -0.9 ? 8 : 9);
    }
    // Glowing ruby heart in guard hub
    for (let ds = -2.2; ds <= 2.2; ds += 0.5)
      for (let dw = -2.2; dw <= 2.2; dw += 0.5)
        if (Math.abs(ds) + Math.abs(dw) <= 2.4) sw(-11 + ds, dw, 3.5, ds - dw > 0 ? 6 : 4);

    // Flame wisps flickering off blade edges!
    for (let k = 0; k < 5; k++) {
      const bs = -2 + k * 6.8;
      const side = (k % 2 === 0 ? -1 : 1);
      const flick = Math.sin(ph * 4 + k * 1.9) * 2.0 + 3.2;
      for (let q = 0; q <= Math.ceil(flick); q++) {
        const ds = q * 0.85;
        const dw = side * (5.2 + q * 0.8 + Math.sin(ph * 6 + k + q) * 0.7);
        sw(bs + ds, dw, 0.8, q === 0 ? 5 : q < flick * 0.6 ? 4 : 3);
        sw(bs + ds, dw, 1.5, q === 0 ? 6 : 4);
      }
    }

    // Two rising fire sparks near tip!
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 28) {
        const su = 27 + (life / 28) * 10;
        const sv = (k === 0 ? -1 : 1) * (3.5 + Math.sin(life * 0.5) * 2.4);
        sw(su, sv, 1.2, life < 12 ? 7 : 5);
        if (life < 16) sw(su - 1.2, sv, 1.2, 4);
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
return flamebrand_iso;
},
function(){
const thunderblade_iso = (() => {
  // 雷鳴の魔剣 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#10142a", // 1 storm navy outline
    "#303e6c", // 2 blue-silver shadow (right)
    "#607ab8", // 3 blue-silver mid
    "#a8c6f0", // 4 blue-silver bright (left)
    "#e8f4ff", // 5 cold steel glint (top)
    "#8e5c12", // 6 wing gold shadow
    "#e0a824", // 7 wing gold mid
    "#ffe052", // 8 golden lightning yellow
    "#fff8a4", // 9 electric bright
    "#ffffff", // 10 pure white flash
    "#202a52", // 11 dark hilt grip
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
    const tipFlash = (t >= 20 && t <= 26);
    const sparkS = -8 + ((t * 2.1) % 44);
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Gold pommel
    for (let s = -34; s <= -26; s += 0.5) {
      const hw = s < -30 ? (s + 34) * 1.15 : (-26 - s) * 1.15;
      for (let w = -hw; w <= hw; w += 0.5) {
        const thMax = (1 - Math.abs(w) / Math.max(0.6, hw)) * hw * 0.65;
        for (let th = -thMax; th <= thMax; th += 0.85)
          sw(s, w, th, w < 0 && th > 0 ? 8 : w < 0 ? 7 : 6);
      }
    }
    // Navy & gold wrapped hilt
    for (let s = -26; s <= -12; s += 0.5) {
      const ring = (Math.floor(s + 40) % 3 === 0);
      for (let a = 0; a < Math.PI * 2; a += 0.35)
        sw(s, Math.cos(a) * 2.4, Math.sin(a) * 2.2, ring ? 7 : (Math.sin(a) > 0 ? 2 : 11));
    }

    // Thick 3D jagged lightning-shaped blue-silver blade!
    for (let s = -10; s <= 35; s += 0.5) {
      const zig = s < 25 ? Math.sin((s + 8) * 0.56) * 3.0 : Math.sin(33 * 0.56) * 3.0 * (1 - (s - 25) / 10);
      const hw = s < 22 ? 4.4 : Math.max(0, (35 - s) * 0.35);
      const thPeak = s > 24 ? Math.max(0.8, (35 - s) * 0.25) : 2.5;
      for (let dw = -hw; dw <= hw; dw += 0.5) {
        const w = zig + dw;
        const aw = Math.abs(dw);
        const thS = (1 - (aw / Math.max(0.6, hw)) * 0.82) * thPeak;
        for (let th = -thS; th <= thS; th += 0.85) {
          const top = th >= thS - 0.85;
          let c;
          if (!top) c = dw < 0 ? 3 : 2;
          else if (aw > hw - 1.1) c = dw < 0 ? 5 : 2;
          else if (aw < 0.9) c = tipFlash ? 10 : 4;
          else c = dw < 0 ? 4 : 3;
          if (top && tipFlash && s > 22) c = aw < 1.8 ? 10 : 9;
          sw(s, w, th, c);
        }
      }
    }

    // Golden winged 3D crossguard!
    for (const side of [-1, 1]) {
      for (let w = 0; w <= 13; w += 0.5) {
        const sBase = -11 + w * 0.42;
        const dsMax = w < 5 ? 3.0 : w < 9 ? 2.4 : 1.5;
        const thMax = w < 5 ? 3.2 : 2.1;
        for (let ds = -dsMax; ds <= dsMax; ds += 0.5) {
          const feather = (Math.floor(w) % 4 === 0 && ds < -0.5);
          for (let th = -thMax; th <= thMax; th += 0.9)
            sw(sBase + ds, side * w, th, feather ? 6 : (th > thMax - 1.0 || ds > 0.8 ? 9 : 7));
        }
      }
    }
    // Electric yellow orb in guard hub
    for (let ds = -2.2; ds <= 2.2; ds += 0.5)
      for (let dw = -2.2; dw <= 2.2; dw += 0.5)
        if (ds * ds + dw * dw <= 4.8) sw(-11 + ds, dw, 3.4, ds < 0 && dw < 0 ? 10 : 8);

    // Thin yellow crackling electric sparks racing along blade!
    for (let k = 0; k <= 12; k++) {
      const s = sparkS - 6 + k;
      if (s < -7 || s > 32) continue;
      const side = ((k + Math.floor(t / 2)) % 2 === 0 ? -1 : 1);
      const zig = Math.sin((s + 8) * 0.56) * 3.0;
      const w = zig + side * (4.8 + ((k * 7 + t) % 3));
      sw(s, w, 1.4, k % 3 === 0 ? 10 : 8);
    }

    // Sharp white flash star at blade tip!
    if (tipFlash) {
      const rad = (t === 23) ? 6 : 4;
      for (let d = -rad; d <= rad; d++) {
        sw(33 + d, 0, 2.2, Math.abs(d) <= 1 ? 10 : 9);
        sw(33, d, 2.2, Math.abs(d) <= 1 ? 10 : 9);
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
return thunderblade_iso;
},
function(){
const twinblade_iso = (() => {
  // 双刃のツインブレード (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#16121e", // 1 outline
    "#424860", // 2 silver deep shadow (right)
    "#7a84a6", // 3 silver mid
    "#bac4e0", // 4 silver bright (left)
    "#eef4ff", // 5 steel sheen (top)
    "#ffffff", // 6 pure glint flash
    "#621420", // 7 red leather dark
    "#b02434", // 8 red leather mid
    "#e44e54", // 9 red leather highlight
    "#926218", // 10 brass collar dark
    "#eebc3e", // 11 brass collar bright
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const yaw = Math.sin(ph * 2) * 0.11;
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    // Diagonal 3D axis pivoting gently back & forth around center grip
    const axU = 0.62 * cY - 0.34 * sY;
    const axV = -0.34 * cY - 0.62 * sY;
    const axH = 0.56;
    const bxU = 0.34, bxV = 0.48, bxH = -0.68;
    const txU = -0.42, txV = 0.60, txH = 0.68;
    const tL = Math.hypot(txU, txV, txH);
    const nu = txU / tL, nv = txV / tL, nh = txH / tL;

    function sw(s, w, th, c) {
      put3(axU * s + bxU * w + nu * th, axV * s + bxV * w + nv * th, axH * s + bxH * w + nh * th, c);
    }

    const sweepR = (t < 24) ? 10 + (t / 24) * 24 : -99;
    const sweepL = (t >= 24) ? -10 - ((t - 24) / 24) * 24 : 99;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Opposite-curving thick 3D crescent silver twin blades!
    for (const sgn of [-1, 1]) {
      for (let k = 8; k <= 34; k += 0.5) {
        const s = sgn * k;
        const frac = (k - 8) / 26;
        const curve = sgn * (frac * frac * 8.6);
        const hw = frac < 0.55 ? 4.1 + frac * 1.4 : Math.max(0, (1 - frac) * 10.6);
        const thPeak = frac > 0.7 ? Math.max(0.8, (1 - frac) * 8.0) : 2.5;
        for (let dw = -hw; dw <= hw; dw += 0.5) {
          const w = curve + dw;
          const aw = Math.abs(dw);
          const thS = (1 - (aw / Math.max(0.6, hw)) * 0.82) * thPeak;
          for (let th = -thS; th <= thS; th += 0.85) {
            const top = th >= thS - 0.85;
            let c;
            if (!top) c = dw * sgn < 0 ? 3 : 2;
            else if (aw > hw - 1.15) c = dw * sgn < 0 ? 5 : 2;
            else if (aw < 0.8) c = 2;
            else c = dw * sgn < 0 ? 4 : 3;
            const swPos = sgn > 0 ? sweepR : sweepL;
            if (top && Math.abs(s - swPos) < 2.2) c = dw * sgn < 0.8 ? 6 : 5;
            sw(s, w, th, c);
          }
        }
      }
      // Brass 3D collar guards at both ends of grip
      for (let ds = -1.8; ds <= 1.8; ds += 0.5)
        for (let w = -4.6; w <= 4.6; w += 0.5)
          for (let th = -2.8; th <= 2.8; th += 0.9)
            sw(sgn * 8.5 + ds, w, th, th > 1.5 || w < 0 ? 11 : 10);
    }

    // Central red leather wrapped cylindrical grip + brass center ring
    for (let s = -7; s <= 7; s += 0.5) {
      const rib = (Math.floor(s + 20) % 3 === 0);
      for (let a = 0; a < Math.PI * 2; a += 0.35) {
        const w = Math.cos(a) * 2.8, th = Math.sin(a) * 2.5;
        sw(s, w, th, Math.abs(s) < 0.7 ? (th > 0 ? 11 : 10) : (rib ? 7 : (th > 0.3 ? 9 : 8)));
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
return twinblade_iso;
},
function(){
const whipsword_iso = (() => {
  // 蛇腹の鞭剣 (2:1 iso) 12fps・48コマ
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const PAL = [
    "#000000",
    "#16121e", // 1 outline
    "#424862", // 2 silver shadow (right)
    "#7e88aa", // 3 silver mid
    "#c2cce8", // 4 silver bright (left)
    "#f8faff", // 5 bright steel edge (top)
    "#825212", // 6 gold shadow
    "#d69e24", // 7 gold mid
    "#fcde5c", // 8 gold bright
    "#441a24", // 9 grip dark leather
    "#802c36", // 10 grip mid red-brown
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

  const axU = 0.62, axV = -0.34, axH = 0.56;
  const bxU = 0.34, bxV = 0.48, bxH = -0.68;
  const txU = -0.42, txV = 0.60, txH = 0.68;
  const tL = Math.hypot(txU, txV, txH);
  const nu = txU / tL, nv = txV / tL, nh = txH / tL;
  function sw(s, w, th, c) {
    put3(axU * s + bxU * w + nu * th, axV * s + bxV * w + nv * th, axH * s + bxH * w + nh * th, c);
  }
  function link3(p0, p1) {
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const s = p0[0] + (p1[0] - p0[0]) * k, w = p0[1] + (p1[1] - p0[1]) * k;
      sw(s, w, 0.2, 7); sw(s, w, 1.0, 8); sw(s, w, -0.6, 6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let flex = 0;
    if (t >= 6 && t < 32) flex = Math.sin(((t - 6) / 26) * Math.PI);
    const wavePh = ((t - 6) / 26) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-1e9);
    data.fill(0);

    // Pommel & red-brown leather grip
    for (let s = -34; s <= -27; s += 0.5) {
      const hw = s < -30.5 ? (s + 34) : (-27 - s);
      for (let w = -hw; w <= hw; w += 0.5)
        for (let th = -2.0; th <= 2.0; th += 0.9)
          sw(s, w, th, th > 0.4 || w < 0 ? 8 : 6);
    }
    for (let s = -27; s <= -13; s += 0.5) {
      const band = (Math.floor(s + 40) % 3 === 0);
      for (let a = 0; a < Math.PI * 2; a += 0.35)
        sw(s, Math.cos(a) * 2.4, Math.sin(a) * 2.2, band ? 9 : 10);
    }
    // Mechanical gold & silver crossguard
    for (let w = -9.5; w <= 9.5; w += 0.5)
      for (let ds = -2.4; ds <= 2.4; ds += 0.5)
        for (let th = -2.8; th <= 2.8; th += 0.9)
          sw(-12 + ds, w, th, th > 1.2 || ds > 0.7 ? 8 : ds < -0.9 ? 6 : 7);

    // 7 articulated 3D beveled blade segments separating & undulating like a whip!
    const segCount = 7;
    let prevTip = [-9, 0];
    for (let segIdx = 0; segIdx < segCount; segIdx++) {
      const flexAmt = segIdx < 2 ? 0 : flex * ((segIdx - 1) / (segCount - 2));
      const gap = flexAmt * 1.4;
      const sStart = -10 + segIdx * 5.7 + (segIdx > 1 ? gap * (segIdx - 1) * 0.35 : 0);
      const wOff = Math.sin(wavePh - segIdx * 0.85) * flexAmt * 5.8;
      const hwBase = segIdx === segCount - 1 ? 3.5 : 4.5 - segIdx * 0.16;

      if (segIdx > 0 && gap > 0.25) link3(prevTip, [sStart, wOff]);

      const len = segIdx === segCount - 1 ? 6.8 : 4.9;
      for (let ds = 0; ds <= len; ds += 0.5) {
        const hw = segIdx === segCount - 1 ? Math.max(0, (len - ds) * 0.55) : hwBase;
        const thPeak = segIdx === segCount - 1 ? Math.max(0.8, (len - ds) * 0.35) : 2.4;
        for (let dw = -hw; dw <= hw; dw += 0.5) {
          const aw = Math.abs(dw);
          const thS = (1 - (aw / Math.max(0.6, hw)) * 0.8) * thPeak;
          for (let th = -thS; th <= thS; th += 0.85) {
            const top = th >= thS - 0.85;
            let c;
            if (ds < 1.1 && segIdx < segCount - 1) c = top ? 8 : 6;
            else if (!top) c = dw < 0 ? 3 : 2;
            else if (aw > hw - 1.1) c = dw < 0 ? 5 : 2;
            else c = dw < 0 ? 4 : 3;
            sw(sStart + ds, wOff + dw, th, c);
          }
        }
      }
      prevTip = [sStart + len, wOff];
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
return whipsword_iso;
}
]);
