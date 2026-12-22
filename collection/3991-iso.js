window.pixelBatch("3991-iso",[
function(){
const pour_over_dripper_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 22, 26],      // 1 outline
    [255, 255, 255],   // 2 white dripper / glass glint
    [224, 232, 244],   // 3 white shade / glass tint
    [172, 188, 212],   // 4 glass shade / rim deep
    [186, 134, 82],    // 5 brown paper filter main
    [142, 94, 52],     // 6 paper filter shade
    [224, 178, 122],   // 7 paper filter highlight
    [42, 20, 14],      // 8 black coffee pool deep
    [82, 42, 24],      // 9 coffee ripple / sheen
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const splashPhase = t % 18;
    ink.fill(0);

    const cx = 36, asp = 0.38;

    // 1. Glass server right-side handle
    for (let y = 44; y <= 61; y++) {
      const ny = (y - 52.5) / 8.5;
      const outX = 56 + 8.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny));
      for (let x = 51; x <= outX; x++) {
        if (Math.hypot((x - 53.5) / 5.2, (y - 52.5) / 5.4) < 1.0) continue;
        dot(y > 57 || x > outX - 2 ? 4 : 3, x, y);
      }
    }

    // 2. Round clear glass coffee server below
    const sTop = 38, sBot = 60;
    function serverHw(y) {
      if (y <= 42) return 11.5;
      const v = (y - 42) / (sBot - 42);
      return 11.5 + 10.5 * Math.sin(v * Math.PI * 0.85);
    }
    for (let y = Math.ceil(sBot + 16 * asp + 4); y >= sTop; y--) {
      const hw = serverHw(Math.min(y, sBot));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botCurve = sBot + Math.sqrt(Math.max(0, 1 - u * u)) * (16.5 * asp);
        if (y > botCurve) continue;
        let c = 3;
        if (y >= 51) c = y > botCurve - 2.0 ? 4 : u < -0.52 ? 9 : 8;
        else c = u > 0.65 ? 4 : u < -0.55 ? 2 : 3;
        dot(c, x, y);
      }
    }

    // Coffee surface ellipse + animated ripple ring
    oval(8, cx, 51, 19.2, 19.2 * asp, (dx, dy, d) => {
      if (splashPhase >= 11 && splashPhase <= 17) {
        const rr = ((splashPhase - 11) / 6) * 13;
        if (Math.abs(Math.hypot(dx, dy * 2.4) - rr) < 1.4) return 9;
      } else if (d > 0.80) return 9;
      return 8;
    });

    // Specular streak on glass server
    for (let y = 44; y <= 59; y++) {
      dot(2, cx - serverHw(y) + 3.2, y);
    }

    // Falling dark coffee drop from dripper tip -> pool!
    if (splashPhase < 12) {
      const dy = Math.round(37 + (splashPhase / 11) * 13);
      dot(8, cx, dy); dot(8, cx - 1, dy + 1); dot(9, cx, dy + 1); dot(8, cx + 1, dy + 1); dot(8, cx, dy + 2);
    }

    // 3. White dripper side ear handle on right
    for (let y = 24; y <= 34; y++) {
      for (let x = 51; x <= 58; x++) {
        if (x >= 52 && x <= 55 && y >= 26 && y <= 32) continue;
        dot(y > 31 || x > 56 ? 4 : 2, x, y);
      }
    }

    // 4. Flat ceramic flange collar resting cleanly over glass server neck
    oval(4, cx, 38, 17.5, 17.5 * asp, (dx, dy) => dy > 1.0 ? 4 : 3);
    oval(2, cx, 36, 17.5, 17.5 * asp, (dx, dy) => dy > 2.5 ? 3 : 2);

    // 5. Fluted white ceramic conical V60 dripper body
    for (let y = 19; y <= 36; y++) {
      const v = (y - 19) / 17;
      const hw = 18.0 - v * 12.2;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rib = Math.sin(u * 9 + v * 2);
        let c = 2;
        if (u > 0.45 || rib < -0.5) c = 3;
        if (u > 0.78 || y === 36) c = 4;
        dot(c, x, y);
      }
    }

    // 6. Folded brown cone paper filter rising inside top of white dripper
    for (let y = 12; y <= 21; y++) {
      const hw = 15.5 - (y - 12) * 0.25;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dx = x - cx;
        let c = 5;
        if (dx > hw - 4.5) c = 6;
        else if (dx < -4.5) c = 7;
        if (Math.abs(dx - 8.5) < 1.8) c = 6;
        dot(c, x, y);
      }
    }
    oval(9, cx, 13, 14.5, 14.5 * asp, (dx, dy) => dy > 0.5 ? 8 : 9);

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pour_over_dripper_iso;
},
function(){
const french_press_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [26, 22, 28],      // 1 outline
    [46, 48, 56],      // 2 matte black handle
    [82, 86, 98],      // 3 handle highlight
    [138, 152, 174],   // 4 silver deep shade
    [194, 206, 224],   // 5 silver mid
    [244, 248, 255],   // 6 silver gleaming highlight / glass streak
    [214, 232, 246],   // 7 clear glass top tint
    [76, 38, 22],      // 8 coffee deep brown
    [122, 66, 34],     // 9 coffee rich highlight
    [168, 98, 48],     // 10 coffee crema rim
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function oval(c, cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx / rx, dy / ry);
        dot(fn ? fn(dx, dy, d) : c, x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const press = Math.round((Math.sin(ph - Math.PI / 2) * 0.5 + 0.5) * 7);
    ink.fill(0);

    const cx = 35, rx = 15.5, asp = 0.38, topY = 29, botY = 61;

    // 1. Matte-black curved handle on right attached to silver cage
    const hX = cx + rx;
    for (let y = 32; y <= 57; y++) {
      const ny = (y - 44.5) / 12.5;
      const outX = hX + 12.5 * Math.sqrt(Math.max(0.05, 1 - ny * ny));
      for (let x = hX; x <= outX; x++) {
        if (Math.hypot((x - (hX + 2.2)) / 6.2, (y - 44.5) / 8.8) < 1.0) continue;
        dot(x < outX - 2 && y < 40 ? 3 : 2, x, y);
      }
    }

    // 2. Silver pouring spout lip on upper-left
    for (let y = 27; y <= 33; y++) {
      for (let x = cx - rx - 5; x <= cx - rx + 1; x++) {
        if (x < cx - rx - 5 + (y - 27)) continue;
        dot(y <= 28 ? 6 : 5, x, y);
      }
    }

    // 3. Plunger rod & round metallic knob above lid (presses smoothly down!)
    const knobY = 12 + press;
    for (let y = knobY + 3; y <= 26; y++) {
      dot(6, cx - 1, y); dot(5, cx, y); dot(4, cx + 1, y);
    }
    oval(5, cx, knobY + 1, 4.5, 4.5, (dx, dy) => dx < 0 && dy < 0 ? 6 : dy > 1.2 || dx > 1.2 ? 4 : 5);

    // 4. Clear glass cylindrical carafe with coffee + moving plunger mesh disc!
    const meshY = 40 + press;
    for (let y = Math.ceil(botY + rx * asp + 3); y >= topY; y--) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (rx * asp);
        if (y > botCurve) continue;
        const surfY = 36 + Math.sin(ph + u * 4.5) * 0.8;
        let c = 7;
        if (y < surfY) c = u > 0.7 ? 4 : u < -0.5 ? 6 : 7;
        else {
          c = 8;
          if (Math.abs(y - surfY) < 1.2) c = 10;
          else if (u < -0.25 && y < botY - 4) c = 9;
          // Internal silver plunger shaft passing down through coffee
          if (Math.abs(x - cx) <= 1.1 && y < meshY) c = x < cx ? 6 : 4;
          // Internal silver filter press disc sinking smoothly inside coffee
          if (Math.abs(y - meshY) <= 1.2) {
            c = y < meshY ? 6 : 5;
            if (((Math.round(x)) & 1) === 0 && Math.abs(y - meshY) < 0.6) c = 4;
          }
        }
        dot(c, x, y);
      }
    }

    // 5. Metallic silver frame cage: side struts, sturdy curved bottom band, top collar & domed lid
    for (let y = topY; y <= botY + 2; y++) {
      dot(6, cx - rx - 1, y); dot(5, cx - rx, y);
      dot(5, cx + rx, y); dot(4, cx + rx + 1, y);
    }
    // Sturdy curved silver bottom skirt band
    for (let y = botY - 4; y <= Math.ceil(botY + (rx + 1.5) * asp + 2); y++) {
      const bRx = rx + 1.5;
      for (let x = Math.ceil(cx - bRx); x <= Math.floor(cx + bRx); x++) {
        const u = (x - cx) / bRx;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (bRx * asp);
        const topCurve = botCurve - 5.5;
        if (y < topCurve || y > botCurve + 1.0) continue;
        dot(u < -0.4 ? 6 : u > 0.45 || y > botCurve ? 4 : 5, x, y);
      }
    }
    // Top metallic collar band & domed silver lid
    for (let y = topY + 2; y >= topY - 4; y--) {
      for (let x = Math.ceil(cx - rx - 1); x <= Math.floor(cx + rx + 1); x++) {
        const u = (x - cx) / (rx + 1);
        const colCurve = y + Math.sqrt(Math.max(0, 1 - u * u)) * ((rx + 1) * asp);
        if (colCurve > topY + 6) continue;
        dot(u < -0.4 ? 6 : u > 0.45 ? 4 : 5, x, colCurve - 1);
      }
    }
    oval(5, cx, topY - 4, rx + 0.8, (rx + 0.8) * asp, (dx, dy) => dy < -1 && dx < 4 ? 6 : dx > 6 ? 4 : 5);

    // Crisp vertical specular glass reflection streak
    for (let y = topY + 5; y <= botY - 4; y++) {
      dot(6, cx - rx + 4, y);
      if ((y & 1) === 0) dot(7, cx - rx + 5, y);
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return french_press_iso;
},
function(){
const moka_pot_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 34],      // 1 outline
    [46, 48, 56],      // 2 black handle/knob dark
    [82, 86, 98],      // 3 black handle highlight
    [118, 132, 152],   // 4 silver deep facet
    [168, 182, 202],   // 5 silver mid facet
    [216, 228, 242],   // 6 silver bright facet
    [255, 255, 255],   // 7 crisp metallic glint / steam
    [206, 176, 102],   // 8 brass safety valve dot
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 39, CY = 62;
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

  function octRadiusAt(ang, r) {
    const seg = Math.PI / 4;
    const local = ((ang % seg) + seg) % seg - seg * 0.5;
    return r * Math.cos(seg * 0.5) / Math.cos(local);
  }

  function drawOctFrustum(h0, h1, r0, r1, gleamFacet) {
    for (let h = h0; h <= h1; h += 0.42) {
      const k = (h - h0) / Math.max(0.1, h1 - h0);
      const r = r0 + (r1 - r0) * k;
      for (let f = 0; f < 8; f++) {
        const a0 = f * Math.PI / 4, a1 = (f + 1) * Math.PI / 4;
        const am = (a0 + a1) * 0.5;
        const nx = Math.cos(am) - Math.sin(am);
        let c = nx < -0.5 ? 6 : nx < 0.35 ? 5 : 4;
        if (f === gleamFacet) c = nx < -0.5 ? 7 : 6;
        for (let s = 0; s <= 18; s++) {
          const a = a0 + (a1 - a0) * (s / 18);
          const rr = octRadiusAt(a, r);
          const col = (s === 0 || s === 18) ? 4 : c;
          isoPx(Math.cos(a) * rr, Math.sin(a) * rr, h, h < h0 + 1.0 ? 4 : col);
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
    const gleamFacet = (Math.floor((t / N) * 4) + 2) % 4;
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 1. Wide flared octagonal lower boiler base (no stove!)
    drawOctFrustum(0, 18, 17.5, 11.8, gleamFacet);
    // Brass safety pressure valve dot on front-left facet
    for (let du = -1.2; du <= 1.2; du += 0.5) {
      for (let dh = -1.2; dh <= 1.2; dh += 0.5) {
        isoPx(-3.5 + du, 13.8, 12.2 + dh, du < 0 && dh > 0 ? 8 : 4);
      }
    }

    // 2. Pinched dark waist collar groove
    drawOctFrustum(18, 20.5, 11.2, 11.2, -1);

    // 3. Flared upper octagonal brewing chamber
    drawOctFrustum(20.5, 37.5, 11.5, 16.5, gleamFacet);

    // 4. Hinged faceted octagonal lid dome + matte-black rounded top finial knob
    drawOctFrustum(37.5, 42.5, 16.5, 5.2, gleamFacet);
    for (let dh = 0; dh <= 6.2; dh += 0.45) {
      const r = dh > 3.5 ? 4.8 : 3.2;
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        isoPx(Math.cos(a) * r, Math.sin(a) * r, 42.5 + dh, Math.cos(a) - Math.sin(a) < 0 ? 3 : 2);
      }
    }
    for (let r = 0; r <= 4.8; r += 0.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.18) isoPx(Math.cos(a) * r, Math.sin(a) * r, 48.7, 3);
    }

    // 5. Angular triangular silver pouring spout projecting upper-left (-u)
    for (let s = 0; s <= 7.5; s += 0.45) {
      const topH = 38.5 - s * 0.15;
      const botH = 31.0 + s * 0.85;
      for (let h = botH; h <= topH; h += 0.45) {
        for (let v = -2.2 + s * 0.22; v <= 2.2 - s * 0.22; v += 0.45) {
          isoPx(-14.5 - s, v, h, h > topH - 1.2 ? 7 : 6);
        }
      }
    }

    // 6. Geometric curved matte-black handle extending right (+u)
    for (let h = 16; h <= 39; h += 0.44) {
      const reach = h > 34 ? 14 + (39 - h) * 1.4 : h > 24 ? 21 : 21 - (24 - h) * 1.0;
      const inner = h > 34 ? 12 : h > 23 ? 16.5 : 16.5 - (23 - h) * 0.9;
      for (let u = inner; u <= reach; u += 0.44) {
        for (let v = -1.6; v <= 1.6; v += 0.6) {
          isoPx(u, v, h, h > 34 || v < -0.8 ? 3 : 2);
        }
      }
    }

    // 7. Delicate white steam wisps puffing up from lid seam
    for (let i = 0; i < 2; i++) {
      const sx0 = i === 0 ? 23 : 54;
      for (let j = 0; j < 11; j++) {
        const p = ((t / N) + i * 0.5 + j / 15) % 1;
        const y = 22 - j;
        const x = Math.round(sx0 + Math.sin(p * Math.PI * 2 + j * 0.55) * 1.9);
        if (y < 6) continue;
        fpx(x, y, j > 7 ? 6 : 7);
      }
    }

    flush();
    return canvas;
  };
})();
return moka_pot_iso;
},
function(){
const milk_frother_iso = (() => {
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 24, 34],      // 1 outline
    [46, 48, 56],      // 2 muted black handle dark
    [76, 80, 92],      // 3 handle mid
    [114, 120, 136],   // 4 handle matte highlight
    [142, 156, 178],   // 5 silver deep shade
    [198, 210, 228],   // 6 silver mid
    [255, 255, 255],   // 7 pure white glint / spin flash
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 42;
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
    const vib = (t & 1) === 0 ? -0.9 : 0.9;
    const spin = Math.cos((t / N) * Math.PI * 8);
    grid.fill(0);
    fx.fill(0);
    zbuf.fill(-1e9);

    // 3D diagonal wand: handle upper-right (-v, +h) -> whisk tip lower-left (+v, -h)
    // Axis vector parameterized by s in [-25 .. +24]
    function axisPt(s) {
      return [0, s * 0.85, -s * 0.72];
    }

    // 1. Ergonomic muted-black rounded cylindrical handle (s: -25 .. -1)
    for (let s = -25; s <= -1; s += 0.42) {
      const [pu, pv, ph] = axisPt(s);
      const tap = s < -21 ? Math.sqrt(Math.max(0.15, 1 - ((-21 - s) / 4.2) ** 2)) : 1.0;
      const r = 4.9 * tap;
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const du = Math.cos(a) * r;
        const dh = Math.sin(a) * r;
        const c = dh > 1.8 || du < -2.0 ? 4 : dh < -1.8 || du > 2.0 ? 2 : 3;
        isoPx(pu + du, pv, ph + dh, c);
      }
    }
    // Silver collar ring connecting handle to shaft
    const [cu, cv, ch] = axisPt(-1);
    for (let a = 0; a < Math.PI * 2; a += 0.12) {
      const du = Math.cos(a) * 4.2, dh = Math.sin(a) * 4.2;
      isoPx(cu + du, cv, ch + dh, dh > 0 ? 7 : 5);
    }
    // Little raised silver power button bump on top face of handle
    const [bu, bv, bh] = axisPt(-13);
    for (let ds = -2.6; ds <= 2.6; ds += 0.5) {
      isoPx(bu - 0.5, bv + ds * 0.85, bh + 5.2 - ds * 0.72, 7);
      isoPx(bu + 0.6, bv + ds * 0.85, bh + 5.2 - ds * 0.72, 6);
    }

    // 2. Slender gleaming silver metal shaft (s: -1 .. +20)
    for (let s = -1; s <= 20; s += 0.4) {
      const [pu, pv, ph] = axisPt(s);
      const j = s > 11 ? vib * 0.7 : 0;
      isoPx(pu + j, pv, ph + 1.1, 7);
      isoPx(pu + j, pv, ph, 6);
      isoPx(pu + j + 0.8, pv, ph - 0.9, 5);
    }

    // 3. Fast buzzing spinning coiled wire whisk ring at lower-left tip (NO cup!)
    const [wu, wv, wh] = axisPt(22);
    const rRing = 8.4;
    const rCross = Math.max(4.0, Math.abs(spin) * rRing);
    for (let a = 0; a < 72; a++) {
      const th = (a / 72) * Math.PI * 2;
      const du = Math.cos(th) * rCross;
      const dv = Math.sin(th) * 4.0;
      const dh = Math.sin(th) * 5.2;
      const col = Math.sin(th * 14) > 0.15 ? 7 : 6;
      isoPx(wu + vib + du, wv + dv, wh + dh, col);
      isoPx(wu + vib + du + 0.6, wv + dv, wh + dh - 0.6, 5);
    }

    // Crisp spinning sparkle ticks around whisk tip
    const sx = Math.round(CX + wu - wv), sy = Math.round(CY + (wu + wv) * 0.5 - wh);
    if (t % 4 < 2) {
      fpx(sx - 11, sy - 3, 7);
      fpx(sx + 10, sy + 5, 7);
      fpx(sx - 3, sy + 10, 6);
    } else {
      fpx(sx - 10, sy + 4, 7);
      fpx(sx + 11, sy - 3, 7);
      fpx(sx + 2, sy - 10, 6);
    }

    flush();
    return canvas;
  };
})();
return milk_frother_iso;
},
function(){
const tumbler_cup_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 34, 30],      // 1 outline
    [94, 122, 102],    // 2 matte sage green deep
    [134, 164, 142],   // 3 matte sage green main
    [174, 202, 182],   // 4 matte sage highlight
    [214, 232, 218],   // 5 soft sweeping sheen
    [54, 62, 68],      // 6 lid dark charcoal
    [92, 102, 112],    // 7 lid highlight
    [164, 178, 194],   // 8 silver straw shade
    [224, 234, 246],   // 9 silver straw mid
    [255, 255, 255],   // 10 crisp white glint
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.08;
    const sheenU = -0.9 + (t / N) * 1.8;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const pivX = 39, pivY = 63, asp = 0.42;
    ink.fill(0);

    function rdot(c, lx, ly) {
      dot(c, pivX + lx * cs - ly * sn, pivY + lx * sn + ly * cs);
    }
    function roval(cx, cy, rx, ry, fn) {
      for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
        const v = (y - cy) / ry;
        const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) {
          rdot(fn((x - cx) / rx, (y - cy) / ry), x, y);
        }
      }
    }

    // 1. Matte sage-green tapered stainless tumbler body (NO text!)
    const hBody = 39, rTop = 14.2, rBot = 11.2;
    for (let ly = 0; ly >= -hBody; ly -= 0.5) {
      const v = -ly / hBody; // 0 bottom -> 1 top
      const rx = rBot + (rTop - rBot) * v;
      const curveRy = rx * asp;
      for (let lx = -rx; lx <= rx; lx += 0.5) {
        const u = lx / rx;
        const drop = Math.sqrt(Math.max(0, 1 - u * u)) * curveRy;
        const py = ly + drop;
        let c = 3;
        if (ly > -3.0) {
          c = u < -0.2 ? 10 : u > 0.35 ? 8 : 9; // metallic stainless base lip
        } else {
          if (u > 0.42) c = 2;
          else if (u < -0.35) c = 4;
          const dist = Math.abs(u - sheenU);
          if (dist < 0.24) c = dist < 0.1 ? 5 : 4;
        }
        rdot(c, lx, py);
      }
    }

    // 2. Snug matte-charcoal snap lid cylinder with isometric top face!
    for (let ly = -hBody; ly >= -hBody - 6; ly -= 0.5) {
      const rx = 15.0;
      for (let lx = -rx; lx <= rx; lx += 0.5) {
        const u = lx / rx;
        const drop = Math.sqrt(Math.max(0, 1 - u * u)) * (rx * asp);
        rdot(u < -0.35 ? 7 : 6, lx, ly + drop);
      }
    }
    roval(0, -hBody - 6, 15.0, 15.0 * asp, (u, v) => (u + v < -0.2 || Math.hypot(u, v) > 0.85) ? 7 : 6);
    // Tiny lid seam groove
    for (let lx = -14.5; lx <= 14.5; lx += 0.5) {
      const u = lx / 14.5;
      rdot(1, lx, -hBody + Math.sqrt(Math.max(0, 1 - u * u)) * (14.5 * asp));
    }

    // 3. Slender angled silver straw rising from center of lid
    for (let k = 0; k <= 19; k += 0.45) {
      const lx = 2.0 + k * 0.62;
      const ly = -hBody - 6.0 - k * 0.72;
      rdot(10, lx - 1, ly);
      rdot(9, lx, ly);
      rdot(8, lx + 1, ly);
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tumbler_cup_iso;
},
function(){
const tea_infuser_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [24, 28, 38],      // 1 outline
    [112, 126, 148],   // 2 silver mesh deep shade
    [168, 182, 204],   // 3 silver mid
    [222, 232, 246],   // 4 silver bright highlight
    [255, 255, 255],   // 5 crisp metallic spark glint
    [62, 74, 92],      // 6 dark mesh interior pores
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 40, CY = 44;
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
    const ang = Math.sin(ph) * 0.24;
    grid.fill(0);
    zbuf.fill(-1e9);

    const pivH = 30.0;

    // 1. Tiny silver leaf-shaped charm perched at top anchor
    for (let du = -5.5; du <= 5.5; du += 0.45) {
      const w = 3.8 * (1 - (du / 5.7) * (du / 5.7));
      for (let dv = -w; dv <= w; dv += 0.45) {
        let c = 3;
        if (dv < -1 || du < -2) c = 4;
        else if (dv > 1 || du > 2) c = 2;
        if (Math.abs(dv) < 0.6 && du > -3 && du < 3) c = 5;
        isoPx(du, dv, pivH, c);
      }
    }

    // 2. Swinging slender linked silver chain down to spherical mesh tea ball
    const len = 36.0;
    const ballU = Math.sin(ang) * len;
    const ballH = pivH - Math.cos(ang) * len;

    for (let k = 4; k < len - 13; k += 2.2) {
      const cu = Math.sin(ang) * k;
      const ch = pivH - Math.cos(ang) * k;
      isoPx(cu, 0, ch, (Math.round(k) & 2) === 0 ? 4 : 3);
      isoPx(cu + 0.6, 0.5, ch - 0.7, 2);
    }

    // Hook loop collar sitting on top of sphere
    const hu = Math.sin(ang) * (len - 14.5);
    const hh = pivH - Math.cos(ang) * (len - 14.5);
    for (let a = 0; a < Math.PI * 2; a += 0.25) {
      isoPx(hu + Math.cos(a) * 2.2, 0, hh + Math.sin(a) * 2.2, Math.sin(a) > 0 ? 4 : 2);
    }

    // 3. True 3D spherical silver mesh tea infuser ball with clasp equator band!
    const R = 14.2;
    for (let dh = -R; dh <= R; dh += 0.48) {
      const rr = R * R - dh * dh;
      if (rr < 0) continue;
      for (let dv = -R; dv <= R; dv += 0.48) {
        const uu = rr - dv * dv;
        if (uu < 0) continue;
        const maxU = Math.sqrt(uu);
        for (let du = -maxU; du <= maxU; du += 0.48) {
          if (Math.abs(du) < maxU - 1.2 && Math.abs(dv) < R * 0.72 && Math.abs(dh) < R * 0.72) continue;
          const sx = du - dv;
          // Raised horizontal isometric clasp rim band
          if (Math.abs(dh) <= 1.45) {
            const c = sx < -5 ? 4 : sx > 5 || dh < -0.3 ? 2 : 3;
            isoPx(ballU + du * 1.05, dv * 1.05, ballH + dh, c);
            continue;
          }
          const pore = ((Math.round(du * 1.05) & 1) === 0 && (Math.round(dh * 1.05) & 1) === 0);
          let c = 3;
          if (pore) c = (sx < -4 && dh > 3) ? 3 : 6;
          else if (dh < -5 || sx > 6) c = 2;
          else if (sx < -4 && dh > 2) c = 4;
          isoPx(ballU + du, dv, ballH + dh, c);
        }
      }
    }

    // Side clasp latch hinge tab
    isoPx(ballU + R + 1.2, 0, ballH + 0.6, 4);
    isoPx(ballU + R + 2.0, 0, ballH, 3);
    isoPx(ballU + R + 1.2, 0, ballH - 0.8, 2);

    // Specular gleaming metallic sparkle sliding across sphere curve
    const glintOn = Math.abs(Math.sin(ph)) > 0.65;
    isoPx(ballU - 7.5, 4.5, ballH + 7.5, 5);
    isoPx(ballU - 6.5, 4.5, ballH + 7.5, 5);
    if (glintOn) {
      isoPx(ballU - 7.5, 4.5, ballH + 8.6, 5);
      isoPx(ballU - 8.5, 4.5, ballH + 7.5, 5);
    }

    flush();
    return canvas;
  };
})();
return tea_infuser_iso;
},
function(){
const foam_soap_pump_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [32, 34, 48],      // 1 outline
    [255, 255, 255],   // 2 fluffy pure white foam / ceramic hi
    [232, 232, 238],   // 3 muted white ceramic bottle
    [194, 198, 212],   // 4 bottle soft shade
    [152, 160, 178],   // 5 bottle deep shade / shadow
    [214, 224, 240],   // 6 foam cool shade
    [186, 198, 218],   // 7 pump neck metallic mid
    [122, 134, 156],   // 8 pump neck deep shade
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 43, CY = 60;
  function isoPx(u, v, h, c) {
    const xi = Math.round(CX + u - v);
    const yi = Math.round(CY + (u + v) * 0.5 - h);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const z = u + v + h;
    const i = yi * S + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function drawSphere(cu, cv, ch, r, fn) {
    for (let dh = -r; dh <= r; dh += 0.5) {
      const rr = r * r - dh * dh;
      if (rr < 0) continue;
      for (let dv = -r; dv <= r; dv += 0.5) {
        const uu = rr - dv * dv;
        if (uu < 0) continue;
        const maxU = Math.sqrt(uu);
        for (let du = -maxU; du <= maxU; du += 0.5) {
          if (Math.abs(du) < maxU - 1.2 && Math.abs(dv) < r * 0.6 && Math.abs(dh) < r * 0.6) continue;
          isoPx(cu + du, cv + dv, ch + dh, fn(du, dv, dh));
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
    let press = 0, foamAmt = 0;
    if (t < 10) {
      press = (t / 10) * 5.2;
      foamAmt = Math.max(0, (t - 4) / 6);
    } else if (t < 30) {
      press = 5.2;
      foamAmt = 1.0 + 0.14 * Math.sin(((t - 10) / 20) * Math.PI * 2);
    } else if (t < 40) {
      const k = (t - 30) / 10;
      press = 5.2 * (1 - k);
      foamAmt = Math.max(0, 1 - k * 1.15);
    }

    grid.fill(0);
    zbuf.fill(-1e9);

    // 1. Plump rounded matte-white ceramic soap bottle body
    const bR = 14.5, bH = 29.0;
    for (let h = 0; h <= bH; h += 0.44) {
      let r = bR;
      if (h > bH - 6.5) r = bR * Math.sqrt(Math.max(0.28, 1 - ((h - (bH - 6.5)) / 8.5) ** 2));
      else if (h < 3.5) r = bR - (3.5 - h) * 0.7;
      for (let a = 0; a < Math.PI * 2; a += 0.03) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r;
        const sx = u - v;
        let c = 3;
        if (sx < -r * 0.45 && h > 4 && h < bH - 4) c = 2;
        else if (sx > r * 0.55 || h < 2.2) c = 5;
        else if (sx > r * 0.2 || h < 5.0) c = 4;
        isoPx(u, v, h, c);
      }
    }

    // 2. Silver metallic screw neck collar
    for (let h = bH - 1.5; h <= bH + 4.0; h += 0.44) {
      for (let a = 0; a < Math.PI * 2; a += 0.05) {
        const u = Math.cos(a) * 8.2, v = Math.sin(a) * 8.2;
        isoPx(u, v, h, u - v < -3 ? 2 : u - v > 3 ? 8 : 7);
      }
    }

    // 3. Pump stem & wide ergonomic white pump head (depresses smoothly!)
    const headH = bH + 14.0 - press;
    for (let h = bH + 4.0; h <= headH; h += 0.44) {
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const u = Math.cos(a) * 3.4, v = Math.sin(a) * 3.4;
        isoPx(u, v, h, u - v < -1 ? 2 : u - v > 1 ? 8 : 7);
      }
    }
    for (let h = headH; h <= headH + 4.5; h += 0.44) {
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        const u = Math.cos(a) * 10.5, v = Math.sin(a) * 10.5;
        isoPx(u, v, h, u - v > 4 || h < headH + 1.0 ? 4 : 3);
      }
    }
    for (let v = -10.5; v <= 10.5; v += 0.5) {
      for (let u = -10.5; u <= 10.5; u += 0.5) {
        if (u * u + v * v <= 110) isoPx(u, v, headH + 4.5, u + v > 4 ? 3 : 2);
      }
    }
    // Angled foam dispenser nozzle pointing front-left (-u)
    for (let s = 0; s <= 10.5; s += 0.45) {
      const nu = -9.0 - s, nh = headH + 2.8 - s * 0.25;
      for (let dv = -2.0; dv <= 2.0; dv += 0.5) {
        isoPx(nu, dv, nh + 1.2, 2);
        isoPx(nu, dv, nh, 3);
        isoPx(nu, dv, nh - 1.0, 4);
      }
    }

    // 4. Fluffy white cloud puff of soap foam popping out from nozzle tip!
    if (foamAmt > 0.08) {
      const fu = -20.5, fv = 0, fh = headH - 3.2;
      const sc = foamAmt;
      const puffs = [[0, 0, 5.0], [-4, 1.5, 3.5], [3.5, 1.5, 3.4], [0, -1, 3.6]];
      for (const [ou, oh, rr] of puffs) {
        drawSphere(fu + ou * sc, fv, fh + oh * sc, Math.max(1.2, rr * sc), (du, dv, dh) => dh < -1.0 || du - dv > 1.8 ? 6 : 2);
      }
      if (sc > 0.7) {
        drawSphere(fu - 2.0, fv, fh - 8.2 * sc, 2.0, (du, dv, dh) => dh < 0 ? 6 : 2);
      }
    }

    flush();
    return canvas;
  };
})();
return foam_soap_pump_iso;
},
function(){
const bath_bomb_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [48, 34, 58],      // 1 soft plum outline
    [252, 186, 206],   // 2 pastel pink main
    [226, 134, 168],   // 3 pastel pink shade
    [255, 224, 234],   // 4 pale pink highlight
    [154, 212, 246],   // 5 pastel blue main
    [108, 166, 218],   // 6 pastel blue shade
    [206, 238, 255],   // 7 pale blue highlight
    [255, 255, 255],   // 8 white marble / fizz glint
    [224, 198, 246],   // 9 soft lavender blend band
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const ink = new Uint8Array(S * S);
  const fx = new Uint8Array(S * S);
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) ink[yi * S + xi] = c;
  }
  function fpx(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) fx[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const jitX = (t % 6 === 1 || t % 6 === 4) ? 1 : (t % 6 === 2 ? -1 : 0);
    const jitY = (t % 8 === 3) ? -1 : 0;
    ink.fill(0);
    fx.fill(0);

    const cx = 40 + jitX, cy = 42 + jitY, r = 21.5;

    // 1. Marbled pastel-pink & sky-blue spherical bath bomb (NO water/background!)
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2) / r;
        const u = dx / r, v = dy / r;
        // 3D curved marbled diagonal swirls
        const swirl = Math.sin(u * 3.8 + v * 2.8 + Math.sin(v * 3.2 - u * 1.5) * 1.4);
        const shade = (dx * 0.45 + dy * 0.55) / r + (d > 0.82 ? 0.35 : 0);
        let c;
        if (swirl > 0.35) c = shade > 0.38 ? 3 : shade < -0.35 ? 4 : 2;
        else if (swirl < -0.35) c = shade > 0.38 ? 6 : shade < -0.35 ? 7 : 5;
        else c = shade > 0.42 ? 3 : shade < -0.38 ? 8 : 9;
        if (((Math.round(dx) * 7 + Math.round(dy) * 13) & 15) === 0 && d < 0.88) {
          c = c === 2 ? 4 : c === 5 ? 7 : 8;
        }
        // Curved 2:1 isometric equatorial mold seam arc tilting slightly around sphere!
        const seamY = -Math.sin(Math.asin(Math.max(-1, Math.min(1, u)))) * 1.5 + Math.cos(u * 1.2) * 3.5;
        if (Math.abs(dy - (seamY - 1)) < 0.9 && d < 0.96) {
          c = swirl > 0 ? 3 : 6;
        }
        dot(c, cx + dx, cy + dy);
      }
    }
    // Crisp specular round highlight on top-left
    dot(8, cx - 9, cy - 9); dot(8, cx - 8, cy - 9);
    dot(8, cx - 10, cy - 8); dot(4, cx - 9, cy - 8);

    // 2. Pastel fizzy micro-bubbles popping out all around & drifting upward!
    const bubs = [
      { bx: 17, by: 34, r: 2, c: 2, off: 0 },
      { bx: 63, by: 36, r: 2, c: 5, off: 8 },
      { bx: 24, by: 19, r: 2, c: 8, off: 16 },
      { bx: 56, by: 20, r: 2, c: 4, off: 24 },
      { bx: 35, by: 15, r: 1, c: 7, off: 32 },
      { bx: 47, by: 17, r: 1, c: 9, off: 40 },
      { bx: 14, by: 46, r: 1, c: 7, off: 20 },
      { bx: 66, by: 48, r: 1, c: 4, off: 28 },
      { bx: 26, by: 62, r: 1, c: 5, off: 12 },
      { bx: 54, by: 62, r: 1, c: 2, off: 36 },
    ];
    for (const b of bubs) {
      const prog = ((t + b.off) % 24) / 24;
      const by = Math.round(b.by - prog * 10);
      const bx = Math.round(b.bx + Math.sin(prog * Math.PI * 2) * 1.4);
      if (by < 6 || by > 72) continue;
      if (b.r === 2 && prog < 0.78) {
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (Math.abs(ox) + Math.abs(oy) <= 2) fpx(ox < 0 && oy < 0 ? 8 : b.c, bx + ox, by + oy);
          }
        }
      } else {
        fpx(b.c, bx, by);
        if (prog < 0.5) fpx(8, bx + 1, by);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0;
      const c = fx[i] || ink[i] ||
        ((x > 0 && ink[i - 1]) || (x < S - 1 && ink[i + 1]) ||
         (y > 0 && ink[i - S]) || (y < S - 1 && ink[i + S]) ? 1 : 0);
      data32[i] = c ? PAL32[c] : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bath_bomb_iso;
},
function(){
const eco_shopping_bag_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [28, 34, 24],      // 1 outline
    [82, 96, 58],      // 2 muted olive deep fold / right wall
    [126, 144, 88],    // 3 muted olive main cloth
    [164, 182, 120],   // 4 muted olive highlight
    [194, 212, 152],   // 5 nylon fabric sheen
    [102, 118, 72],    // 6 stitched pocket border / back strap
  ];
  const PAL32 = PAL.map(([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);

  const CX = 41, CY = 60;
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
    const breeze = Math.sin(ph) * 2.0;
    grid.fill(0);
    zbuf.fill(-1e9);

    const w = 31.0, d = 12.0, H = 31.0;

    // 1. Back loop handle strap rising above opening (open gap inside!)
    for (let a = 0; a <= Math.PI; a += 0.04) {
      const u = Math.cos(a) * 11.5;
      const h = H + Math.sin(a) * 16.0;
      for (let th = -2.2; th <= 2.2; th += 0.6) {
        isoPx(u + breeze * 0.15, -d * 0.5 + 0.8, h + th, 6);
      }
    }

    // 2. Soft boxy 3D olive-green nylon eco tote bag (slight breeze sway & cloth folds!)
    for (let h = 0; h <= H; h += 0.44) {
      const vFrac = 1 - h / H;
      const sway = breeze * vFrac * vFrac;
      const flare = vFrac * 3.0;
      const hw = w * 0.5 + flare * 0.5 - (h < 2.2 ? (2.2 - h) * 0.6 : 0);
      const hd = d * 0.5 + flare * 0.25;
      // Front-left face (+v = hd)
      for (let u = -hw; u <= hw; u += 0.44) {
        const un = u / hw;
        const fold = Math.sin(un * 4.5 + vFrac * 2.2 - Math.sin(ph) * 0.9);
        const bulge = Math.cos(un * 1.4) * 1.4;
        let c = 3;
        if (fold > 0.4 && un < 0.35) c = 4;
        else if (fold < -0.45 || h < 2.4) c = 2;
        if (fold > 0.78 && un < -0.1 && vFrac < 0.72) c = 5;
        if (h > H - 1.2) c = 4;
        isoPx(u + sway, hd + bulge, h, c);
      }
      // Right gusset thickness wall (+u = hw)
      for (let v = -hd; v <= hd; v += 0.44) {
        isoPx(hw + sway, v, h, h > H - 1.5 ? 6 : 2);
      }
      // Back upper rim visible slightly at top opening
      if (h > H - 4.0) {
        for (let u = -hw; u <= hw; u += 0.44) {
          isoPx(u + sway, -hd, h, h > H - 1.0 ? 3 : 2);
        }
      }
    }

    // Dark interior shadow cavity at top opening
    for (let u = -w * 0.48; u <= w * 0.48; u += 0.5) {
      for (let v = -d * 0.42; v <= d * 0.42; v += 0.5) {
        isoPx(u, v, H - 1.2, 2);
      }
    }

    // 3. Small stitched square folding storage pocket on lower-right corner of front face
    const pSway = breeze * 0.65;
    for (let lh = 0; lh <= 9.5; lh += 0.44) {
      for (let lu = 0; lu <= 10.5; lu += 0.44) {
        const edge = lh < 0.9 || lh > 8.6 || lu < 0.9 || lu > 9.6;
        let c = 3;
        if (edge) c = ((Math.round(lu) + Math.round(lh)) & 1) === 0 ? 2 : 6;
        else if (lh > 7.6) c = 4;
        isoPx(3.0 + lu + pSway, d * 0.5 + 2.0, 5.5 + lh, c);
      }
    }
    isoPx(8.0 + pSway, d * 0.5 + 2.2, 11.8, 5);
    isoPx(8.0 + pSway, d * 0.5 + 2.2, 10.8, 2);

    // 4. Front curved pair of handles with wide clear gap
    for (let a = 0; a <= Math.PI; a += 0.035) {
      const u = Math.cos(a) * 11.5;
      const h = H + Math.sin(a) * 16.0;
      for (let th = -2.2; th <= 2.2; th += 0.55) {
        isoPx(u, d * 0.5 + 1.0, h + th, h > H + 12 ? 4 : u > 4 ? 2 : 3);
      }
    }
    // Front strap attachment tabs overlapping bag rim
    for (const side of [-1, 1]) {
      for (let h = H - 5.0; h <= H + 0.5; h += 0.45) {
        for (let du = -1.8; du <= 1.8; du += 0.45) {
          isoPx(side * 11.2 + du, d * 0.5 + 1.2, h, du < -0.5 ? 4 : du > 0.8 ? 2 : 3);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return eco_shopping_bag_iso;
},
function(){
const lunch_bento_box_iso = (() => {
  // 二段ランチボックス 12fps・48コマ ★記念の #4000★
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data32 = new Uint32Array(img.data.buffer);

  const PAL = [
    [0, 0, 0],
    [30, 22, 28],      // 1 outline
    [255, 255, 255],   // 2 white container highlight / glint
    [224, 228, 240],   // 3 white container main
    [176, 184, 206],   // 4 white container deep shade
    [156, 98, 46],     // 5 warm wood grain dark
    [206, 146, 78],    // 6 warm wood lid main
    [238, 192, 118],   // 7 bright wood lid highlight
    [24, 38, 86],      // 8 navy elastic band deep
    [42, 66, 134],     // 9 navy elastic band main
    [82, 118, 196],    // 10 navy band highlight
    [76, 48, 30],      // 11 inner dark bento lip shadow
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

  function ovalIn(u, v, ru, rv) {
    return (u * u) / (ru * ru) + (v * v) / (rv * rv) <= 1.0;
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
    // Wooden lid lifts smoothly up 7 units, pauses open, settles gently closed!
    let lift = 0;
    if (t >= 8 && t < 16) lift = ((t - 8) / 8) * 7.0;
    else if (t >= 16 && t < 28) lift = 7.0;
    else if (t >= 28 && t < 36) lift = (1 - (t - 28) / 8) * 7.0;
    const sheenU = -18 + (t / N) * 36;

    grid.fill(0);
    zbuf.fill(-1e9);

    const ru = 21.5, rv = 13.5;
    const tierH = 11.5;

    // 1. Lower & upper white oval bento tiers stacked cleanly
    for (let h = 0; h <= tierH * 2; h += 0.44) {
      const isSeam = Math.abs(h - tierH) < 0.55;
      const trim = h < 2.2 ? (2.2 - h) * 0.7 : 0;
      const curU = ru - trim, curV = rv - trim * 0.7;
      for (let a = 0; a < Math.PI * 2; a += 0.025) {
        const u = Math.cos(a) * curU, v = Math.sin(a) * curV;
        if (isSeam) { isoPx(u, v, h, 1); continue; }
        const sx = u - v;
        let c = 3;
        if (sx < -curU * 0.35) c = 2;
        else if (sx > curU * 0.48 || h < 2.0) c = 4;
        if (Math.abs(u - sheenU) < 1.6 && sx < 5 && h > 2.5 && h < tierH * 2 - 1) c = 2;
        isoPx(u, v, h, c);
      }
    }

    // Inner dark recessed top opening revealed cleanly when wooden lid lifts!
    for (let v = -rv; v <= rv; v += 0.45) {
      for (let u = -ru; u <= ru; u += 0.45) {
        if (!ovalIn(u, v, ru, rv)) continue;
        isoPx(u, v, tierH * 2, ovalIn(u, v, ru - 2.0, rv - 2.0) ? 11 : 2);
      }
    }

    // 2. Deep navy elastic band wrapping vertically around middle of box
    for (let h = 0; h <= tierH * 2 + 0.5; h += 0.44) {
      for (let u = -4.8; u <= 4.8; u += 0.42) {
        const v = Math.sqrt(Math.max(0, 1 - (u * u) / (ru * ru))) * rv + 0.55;
        let c = 9;
        if (u < -2.0) c = 10;
        else if (u > 2.4 || h < 2.2) c = 8;
        if (Math.abs(h - tierH) < 0.5) c = 8;
        if (Math.sin(ph) > 0.4 && Math.abs(u + 2.0) < 0.5 && h > 3 && h < tierH * 2 - 2) c = 2;
        isoPx(u, v, h, c);
      }
    }

    // 3. Warm honey wood-grain oval lid floating up with lift!
    const lidH = tierH * 2 + lift;
    const lidThick = 4.2;
    for (let h = lidH; h <= lidH + lidThick; h += 0.44) {
      for (let a = 0; a < Math.PI * 2; a += 0.025) {
        const u = Math.cos(a) * (ru + 0.4), v = Math.sin(a) * (rv + 0.4);
        const sx = u - v;
        isoPx(u, v, h, sx > 8 || h < lidH + 0.8 ? 5 : sx < -8 ? 7 : 6);
      }
    }
    for (let v = -rv - 0.5; v <= rv + 0.5; v += 0.42) {
      for (let u = -ru - 0.5; u <= ru + 0.5; u += 0.42) {
        if (!ovalIn(u, v, ru + 0.4, rv + 0.4)) continue;
        const grain = Math.sin((v + Math.sin(u * 0.16) * 2.0) * 1.15);
        let c = 6;
        if (grain > 0.55 || (u < -5 && v < -2)) c = 7;
        else if (grain < -0.58) c = 5;
        if (Math.abs(u - sheenU) < 1.8 && v < -1.5 && v > -6.5) c = 2;
        isoPx(u, v, lidH + lidThick, c);
      }
    }

    // Navy band wraps smoothly across lid top & sides when lid is closed!
    if (lift <= 1.2) {
      for (let v = -rv - 0.5; v <= rv + 0.5; v += 0.42) {
        for (let u = -4.8; u <= 4.8; u += 0.42) {
          if (ovalIn(u, v, ru + 0.6, rv + 0.6)) {
            isoPx(u, v, lidH + lidThick + 0.4, u < -2.0 ? 10 : u > 2.4 ? 8 : 9);
          }
        }
      }
      for (let h = lidH; h <= lidH + lidThick; h += 0.44) {
        for (let u = -4.8; u <= 4.8; u += 0.42) {
          const v = Math.sqrt(Math.max(0, 1 - (u * u) / ((ru + 0.5) * (ru + 0.5)))) * (rv + 0.5) + 0.4;
          isoPx(u, v, h, u < -2.0 ? 10 : u > 2.4 ? 8 : 9);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return lunch_bento_box_iso;
}
]);
