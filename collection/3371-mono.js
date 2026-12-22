window.pixelBatch("3371-mono",[
function(){
const clockworkcrossbow_mono = (() => {
  // 連射の歯車弩　12fps・48コマ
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
  function lineP(x0, y0, x1, y1, p, l, thick = 1) {
    const st = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      for (let dy = -thick; dy <= thick; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          if (dx * dx + dy * dy <= thick * thick + 0.2) setP(bx + dx, by + dy, p, l);
        }
      }
    }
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
  function drawGear(cx, cy, rOut, teeth, angle, p) {
    const ri = Math.ceil(rOut + 5);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut + 4.2 || d < rOut * 0.34) continue;
        const a = Math.atan2(dy, dx) + angle;
        const tooth = (Math.cos(a * teeth) > 0.2) ? 3.8 : 0;
        if (d > rOut + tooth) continue;
        if (d > rOut * 0.5 && d < rOut * 0.72 && Math.cos(a * 4) > 0.5) continue;
        let l = dy < -2 && dx < 4 ? 0.94 : dy > 4 ? 0.32 : 0.70;
        if (d > rOut && dy < 0) l = 1.0;
        if (d < rOut * 0.44) l = 0.08;
        setP(cx + dx, cy + dy, p, l);
      }
    }
    seg(cx, cy, cx, cy, 3.8, p + 1, (dx, dy) => dy < 0 ? 0.96 : 0.25);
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
    const drawBack = (t < 30 ? (t / 30) * 6.5 : Math.max(0, 6.5 - (t - 30) * 2.2)) * 2.1;
    const gearAng = ph * 2;
    clear();

    // 1: Bow limbs curving vertically at front right
    seg(112, 74, 131, 34, 5.2, 1, (dx) => dx < 0 ? 0.92 : 0.24);
    seg(112, 74, 131, 114, 5.2, 1, (dx) => dx < 0 ? 0.78 : 0.22);
    seg(132, 32, 132, 32, 3.6, 2, () => 0.96);
    seg(132, 116, 132, 116, 3.6, 2, () => 0.78);

    // 3: Taut bowstring pulling back onto catch
    const catchX = 101 - Math.round(drawBack);
    lineP(131, 34, catchX, 72, 3, 1.0, 1);
    lineP(131, 114, catchX, 76, 3, 1.0, 1);

    // 4: Dark oak wooden stock & buttstock brass plate
    seg(23, 99, 61, 86, 9.2, 4, (dx, dy) => dy < -0.35 ? 0.56 : dy > 0.4 ? 0.14 : 0.30);
    seg(19, 93, 23, 110, 4.2, 5, () => 0.78);

    // 6: Main horizontal rail body with steel bolt track & brass muzzle
    for (let x = 48; x <= 120; x++) {
      for (let y = 66; y <= 84; y++) {
        let l = y < 71 ? 0.54 : y > 80 ? 0.14 : 0.28;
        if (y <= 69) l = x > 89 ? 0.96 : 0.62;
        if (x >= 110 && x <= 120) l = y < 72 ? 0.94 : 0.56;
        if (y === 74 && x > 56 && x < 108) l = 0.08;
        setP(x, y, 6, l);
      }
    }
    // Lower grip & brass trigger guard
    seg(55, 86, 46, 108, 6.2, 7, (dx) => dx < 0 ? 0.52 : 0.16);
    lineP(57, 93, 72, 93, 7, 0.80, 2);
    lineP(63, 86, 63, 91, 7, 0.65, 1);

    // 8: Rotary repeating brass drum magazine mounted on top
    const mx = 82, my = 50;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        if (Math.hypot(dx / 17.0, dy / 15.0) > 1) continue;
        let l = dy < -4 ? 0.94 : dy > 5 ? 0.34 : 0.68;
        const slot = (Math.floor((dy + 17 + (t * 0.55)) % 10) < 2 && Math.abs(dx) < 12);
        if (slot) l = 0.08;
        if (Math.abs(dx) > 12) l = dy < 0 ? 0.96 : 0.28;
        setP(mx + dx, my + dy, 8, l);
      }
    }
    // Feed struts into rail
    for (let y = 63; y <= 70; y++) {
      setP(76, y, 9, 0.78); setP(77, y, 9, 0.96); setP(78, y, 9, 0.50);
      setP(86, y, 9, 0.78); setP(87, y, 9, 0.96); setP(88, y, 9, 0.50);
    }

    // 10 & 12: Interlocking spinning brass clockwork gears!
    drawGear(67, 78, 15.2, 8, gearAng, 10);
    drawGear(93, 80, 9.2, 6, -gearAng * 1.33, 12);

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockworkcrossbow_mono;
},
function(){
const mirroraegis_mono = (() => {
  // 魔法反射の鏡盾　12fps・48コマ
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
    const sweep = -64 + ((t / N) * 212);
    const flash = (t >= 20 && t <= 26);
    clear();

    const cx = 78, cy = 78;
    // 1: Ornate kite/aegis mirror shield with sculpted gold border & dazzling diagonal prism sheen
    for (let y = 19; y <= 137; y++) {
      const k = (y - 19) / 118;
      let hw;
      if (k < 0.18) hw = 29 + Math.sin((k / 0.18) * (Math.PI / 2)) * 21;
      else if (k < 0.56) hw = 50 - (k - 0.18) * 12.6;
      else hw = 45.2 * Math.pow(1 - (k - 0.56) / 0.44, 0.78);
      if (y === 19 || y === 137) hw = Math.min(hw, 6);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        const bd = Math.min(hw - ax, y - 19, 137 - y);
        let l;
        if (bd < 10.5) {
          const lit = (x - cx) * -0.6 + (y - cy) * -0.8;
          if (bd > 8.6) l = 0.04; // inner bevel crease
          else if (lit > 28) l = 0.96;
          else if (lit > -8) l = 0.74;
          else if (lit > -36) l = 0.46;
          else l = 0.22;
          if (bd >= 3.2 && bd <= 6.2 && ((x + y) % 12 < 3)) l = 1.0;
          setP(x, y, 2, l);
        } else {
          // Pristine silver mirror face with travelling prismatic ribbon
          const diag = (x - cx) + (y - cy);
          l = diag < -21 ? 0.88 : diag < 21 ? 0.68 : 0.44;
          const dBand = diag - (sweep - 42);
          if (dBand > -16 && dBand < -8) l = 0.98;
          else if (dBand >= -8 && dBand < 0) l = 0.36;
          else if (dBand >= 0 && dBand < 8) l = 0.96;
          else if (dBand >= 8 && dBand < 16) l = 0.58;
          if (diag > -50 && diag < -37) l = 0.98; // permanent upper glass gleam
          if (ax <= 1 && !flash) l = 0.96; // central vertical prism ridge
          setP(x, y, 1, l);
        }
      }
    }

    // 3: Ornate top crown crest & side wing spurs
    for (let dx = -12; dx <= 12; dx++) {
      setP(cx + dx, 17, 3, Math.abs(dx) < 6 ? 1.0 : 0.76);
      setP(cx + dx, 16, 3, Math.abs(dx) < 6 ? 0.96 : 0.68);
      if (Math.abs(dx) < 8) setP(cx + dx, 14, 3, 0.92);
      if (Math.abs(dx) < 8) setP(cx + dx, 15, 3, 0.88);
    }
    for (const sgn of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        setP(cx + sgn * (51 + k * 0.8), 46 - k * 1.1, 3, 0.96);
        setP(cx + sgn * (51 + k * 0.8), 47 - k * 1.1, 3, 0.68);
        setP(cx + sgn * (51 + k * 0.8), 48 - k * 1.1, 3, 0.30);
      }
    }

    flush();

    // Brief dazzling white defensive starburst flare at center!
    if (flash) {
      const len = (t === 23 || t === 22) ? 26 : 16;
      const sy = cy - 6;
      for (let d = -len - 1; d <= len + 1; d++) {
        plotRaw(cx + d, sy - 2, 2); plotRaw(cx + d, sy + 2, 2);
        plotRaw(cx - 2, sy + d, 2); plotRaw(cx + 2, sy + d, 2);
      }
      for (let d = -len; d <= len; d++) {
        for (let w = -1; w <= 1; w++) {
          plotRaw(cx + d, sy + w, 1);
          plotRaw(cx + w, sy + d, 1);
        }
      }
      for (let d = -12; d <= 12; d++) {
        plotRaw(cx + d, sy + d, 1);
        plotRaw(cx + d, sy - d, 1);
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
return mirroraegis_mono;
},
function(){
const dragonshield_mono = (() => {
  // 竜鱗の大盾　12fps・48コマ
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
    "......GGGG......"
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tiltX = Math.round(Math.sin(ph * 2) * 3.0);
    const bobY = Math.round(Math.cos(ph * 2) * 2.0);
    const sheenY = 25 + ((t / N) * 122);
    clear();

    const cx = 78 + tiltX;
    // 1: Heavy crimson dragon-scale tower shield with riveted golden rim
    for (let y = 25; y <= 133; y++) {
      const k = (y - 25) / 108;
      let hw;
      if (k < 0.14) hw = 38 + (k / 0.14) * 12.6;
      else if (k < 0.58) hw = 50.6 - (k - 0.14) * 8.4;
      else hw = 46.9 * (1 - Math.pow((k - 0.58) / 0.42, 1.3));
      const rowShift = Math.round((y - 78) * Math.sin(ph * 2) * 0.04);
      for (let x = Math.round(cx + rowShift - hw); x <= Math.round(cx + rowShift + hw); x++) {
        const ax = Math.abs(x - (cx + rowShift));
        const bd = Math.min(hw - ax, y - 25, 133 - y);
        if (bd < 9.5) {
          const lit = (x - cx) < 8 && y < 84;
          let l = bd > 7.6 ? 0.04 : (lit ? 0.94 : (y > 101 ? 0.34 : 0.72));
          if (bd >= 3.2 && bd <= 5.8 && ((y % 22 < 4) || (y < 32 && ax % 14 < 4))) l = 1.0;
          setP(x, y + bobY, 2, l);
        } else {
          // Overlapping arched dragon scales
          const sy = Math.floor(y / 12);
          const ox = (sy % 2) * 8;
          const lx = ((x + ox) % 16) - 8;
          const ly = (y % 12) - 2;
          const dArc = Math.hypot(lx * 0.9, ly * 1.1);
          const rim = (dArc >= 6.8 && dArc <= 8.6) || (ly >= 8 && Math.abs(lx) <= 5);
          let l = rim ? 0.04 : (ly < 3 ? 0.62 : 0.34);
          if (ly === 0 && Math.abs(lx) < 5) l = 0.78;
          const ds = Math.abs(y - sheenY);
          if (ds < 7.5 && !rim) l = ds < 3.0 ? 1.0 : 0.88;
          setP(x, y + bobY, 1, l);
        }
      }
    }

    // 3: Sweeping golden dragon horn ornaments rising from upper corners
    for (const sgn of [-1, 1]) {
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const hx = cx + sgn * (40 + u * 12.6);
        const hy = 34 + bobY - u * 16.8 - u * u * 4.2;
        const r = (1 - u * 0.68) * 5.8;
        seg(hx, hy, hx, hy, r, 3, (dx, dy) => dy < 0 ? (u > 0.6 ? 1.0 : 0.92) : 0.36);
      }
    }

    // 4: Central raised golden dragon-head crest emblem (crisp 2.5px scale!)
    const ex = cx, ey = 74 + bobY;
    for (let j = 0; j < emblem.length; j++) {
      const row = emblem[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const l = ch === "W" ? 1.0 : ch === "Y" ? 0.92 : ch === "G" ? 0.68 : 0.14;
        const bx = ex - 20 + Math.round(i * 2.5);
        const by = ey - 16 + Math.round(j * 2.5);
        for (let dy = 0; dy < 3; dy++) {
          for (let dx = 0; dx < 3; dx++) setP(bx + dx, by + dy, 4, l);
        }
      }
    }
    // Fiery dragon eyes in crest
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        setP(ex - 8 + dx, ey + 2 + dy, 5, 0.04);
        setP(ex + 5 + dx, ey + 2 + dy, 5, 0.04);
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
return dragonshield_mono;
},
function(){
const phoenixbow_mono = (() => {
  // 不死鳥の黄金弓　12fps・48コマ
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
  function lineP(x0, y0, x1, y1, p, l, thick = 1) {
    const st = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
    for (let i = 0; i <= st; i++) {
      const k = i / Math.max(1, st);
      const bx = x0 + (x1 - x0) * k, by = y0 + (y1 - y0) * k;
      for (let dy = -thick; dy <= thick; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          if (dx * dx + dy * dy <= thick * thick + 0.2) setP(bx + dx, by + dy, p, l);
        }
      }
    }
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
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function spark(cx, cy, r) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d === r + 1) plotRaw(cx + dx, cy + dy, 2);
        else if (d <= r) plotRaw(cx + dx, cy + dy, 1);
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
    const pull = (t < 26 ? Math.sin((t / 26) * Math.PI) * 9.0 : 0) * 2.1;
    const tipPull = pull * 0.16;
    clear();

    const topTip = [55 - tipPull, 21 + tipPull * 0.4];
    const botTip = [55 - tipPull, 135 - tipPull * 0.4];
    const midStr = [55 - pull, 78];

    // 1: Glowing phoenix energy bowstring
    lineP(topTip[0], topTip[1], midStr[0], midStr[1], 1, 1.0, 1);
    lineP(midStr[0], midStr[1], botTip[0], botTip[1], 1, 1.0, 1);
    if (pull > 6) {
      seg(midStr[0], midStr[1], midStr[0], midStr[1], 3.2, 1, () => 1.0);
    }

    // 2: Spread-wing crimson & golden phoenix bow limbs & feathers
    for (const sgn of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const baseU = 0.22 + f * 0.18;
        const bx = 101 - Math.sin(baseU * Math.PI * 0.65) * 29.5 - baseU * baseU * 21;
        const by = 78 + sgn * (baseU * 57);
        const len = 21 - f * 3.0;
        seg(bx - 2, by, bx - len * 0.85, by + sgn * len * 0.35, (k) => (4.6 - f * 0.5) * (1 - k * 0.35), 2, (dx, dy, k) => {
          if (k > 0.78) return 0.96;
          return dy * sgn < 0 ? 0.48 : 0.18;
        });
      }
      for (let s = 0; s <= 38; s++) {
        const u = s / 38;
        const bx = 101 - Math.sin(u * Math.PI * 0.65) * 29.5 - u * u * 21 - tipPull * u;
        const by = 78 + sgn * (u * 57);
        const r = 6.8 - u * 3.0;
        seg(bx, by, bx, by, r, 3, (dx, dy) => {
          if (u > 0.72) return dy * sgn < 0 ? 1.0 : 0.58;
          return dx > 0.25 ? 0.96 : dx < -0.35 ? 0.34 : 0.72;
        });
      }
      // Swept gold horn at bow tip
      seg(55 - tipPull, 78 + sgn * 57, 46 - tipPull, 78 + sgn * 59, 3.8, 3, (dx, dy) => dy * sgn < 0 ? 1.0 : 0.42);
    }

    // 4: Central golden phoenix crest grip & fierce beak pointing right
    seg(97, 69, 97, 87, 7.6, 4, (dx) => dx > 0.2 ? 0.96 : dx < -0.4 ? 0.34 : 0.74);
    seg(101, 78, 118, 76, 6.2, 5, (dx, dy) => dy < -0.2 ? 1.0 : 0.52);
    seg(118, 76, 123, 78, 2.8, 5, () => 0.92);
    setP(112, 76, 6, 0.04); setP(113, 76, 6, 0.04); setP(112, 75, 6, 1.0);
    seg(91, 78, 80, 78, 4.2, 2, () => 0.38);

    flush();

    // Two tiny fire sparks twinkling near feather trims
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 18) {
        const sx = 67 - Math.round((life / 18) * 11);
        const sy = (k === 0 ? 38 : 118) + (k === 0 ? -1 : 1) * Math.round((life / 18) * 8);
        spark(sx, sy, life < 9 ? 3 : 2);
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
return phoenixbow_mono;
},
function(){
const crystalstaff_mono = (() => {
  // 星晶の大杖　12fps・60コマ
  const S = 156;
  const N = 60;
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
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function drawStar(sx, sy, big) {
    const r = big ? 6 : 4;
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(sx + d, sy - 1, 2); plotRaw(sx + d, sy + 1, 2);
      plotRaw(sx - 1, sy + d, 2); plotRaw(sx + 1, sy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(sx + d, sy, 1); plotRaw(sx, sy + d, 1);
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
    const hoverY = Math.round(Math.sin(ph * 2) * 3.0);
    const spin = Math.cos(ph * 2);
    clear();

    const cx = 78;
    // 1: Sleek vertical silver staff shaft with gold accent bands
    for (let y = 70; y <= 133; y++) {
      const goldBand = (y >= 72 && y <= 76) || (y >= 128 && y <= 132);
      for (let dx = -5; dx <= 5; dx++) {
        const l = goldBand ? (dx < 0 ? 0.98 : 0.42) : (dx < -2 ? 0.86 : dx === -1 ? 1.0 : dx <= 1 ? 0.54 : 0.24);
        setP(cx + dx, y, 1, l);
      }
    }
    // Pointed ferrule tip
    for (let dy = 1; dy <= 5; dy++) {
      const hw = Math.max(1, 5 - dy);
      for (let dx = -hw; dx <= hw; dx++) setP(cx + dx, 133 + dy, 1, dx < 0 ? 0.84 : 0.32);
    }

    // 2: Graceful spiral silver branches cradling the floating crystal
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 32; s++) {
        const u = s / 32;
        const bx = cx + side * (Math.sin(u * Math.PI * 0.85) * 26.5);
        const by = 76 - u * 44;
        const r = (1 - u * 0.55) * 5.0;
        seg(bx, by, bx, by, r, 2, (dx, dy) => dy < 0 || dx < -0.2 ? 0.90 : 0.32);
      }
      seg(cx + side * 12.6, 32, cx + side * 12.6, 32, 3.0, 3, () => 0.98);
    }

    // 4: Large hovering multifaceted star crystal spinning & pulsing
    const oy = 44 + hoverY;
    const pulse = (Math.sin(ph * 4) > 0.3);
    for (let dy = -21; dy <= 21; dy++) {
      const hw = (1 - Math.abs(dy) / 22.0) * 16.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const ridge = spin * 6.8;
        let l;
        if (Math.abs(dx - ridge) < 1.2) l = 0.04; // crisp rotating crystal ridge seam!
        else if (dx < ridge) l = dy < 0 ? (pulse ? 1.0 : 0.90) : 0.62;
        else l = dy < 0 ? 0.66 : 0.34;
        if (Math.abs(dy) > 15 && Math.abs(dx) <= 2 && dy < 0) l = 1.0;
        setP(cx + dx, oy + dy, 4, l);
      }
    }
    // Crisp specular glint on crystal
    setP(cx - 4, oy - 9, 4, 1.0); setP(cx - 3, oy - 10, 4, 1.0); setP(cx - 4, oy - 10, 4, 1.0);

    flush();

    // Orbiting crisp white star motes (back/front visual pulse)
    const s1x = cx + Math.cos(ph) * 36;
    const s1y = 44 + Math.sin(ph) * 13;
    const s2x = cx + Math.cos(ph + Math.PI) * 36;
    const s2y = 50 + Math.sin(ph + Math.PI) * 13;
    drawStar(s1x, s1y, t % 12 < 5);
    drawStar(s2x, s2y, (t + 6) % 12 < 5);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystalstaff_mono;
},
function(){
const skullstaff_mono = (() => {
  // 死霊の骸骨杖　12fps・48コマ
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
    const ph = (t / N) * Math.PI * 2;
    const wispBright = (Math.sin(ph * 4) > 0.2);
    clear();

    // 1: Rising thin dark necrotic smoke tendrils above orb & skull
    for (let k = 0; k < 2; k++) {
      const bx = k === 0 ? 64 : 96;
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const sx = bx + Math.sin(ph * 2 + u * 4.5 + k * 2.2) * (3.2 + u * 5.2);
        const sy = 50 - u * 31 - k * 4;
        if ((s + Math.floor(t / 2)) % 4 === 0 && u > 0.68) continue;
        seg(sx, sy, sx, sy, 2.2 - u * 0.8, 1, () => u < 0.35 ? 0.36 : 0.14);
      }
    }

    // 2: Twisted gnarled dark ancient wood staff shaft
    for (let y = 67; y <= 136; y++) {
      const k = (y - 67) / 69;
      const sx = 78 + Math.sin(k * Math.PI * 2.5) * 6.0;
      const r = 5.4 - k * 0.8;
      seg(sx, y, sx, y, r, 2, (dx) => dx < -0.25 ? 0.56 : dx > 0.35 ? 0.12 : 0.28);
    }
    // Gnarled branch claws wrapping up around skull & orb
    seg(78, 72, 50, 53, 4.8, 2, (dx, dy) => dy < 0 ? 0.58 : 0.14);
    seg(50, 53, 59, 27, 3.8, 2, (dx) => dx < 0 ? 0.56 : 0.14);
    seg(78, 72, 105, 55, 4.8, 2, (dx, dy) => dy < 0 ? 0.52 : 0.14);
    seg(105, 55, 99, 32, 3.6, 2, (dx) => dx < 0 ? 0.44 : 0.12);

    // 3: Floating glowing dark-rimmed purple orb perched above skull
    const oy = 38 + Math.round(Math.sin(ph * 2) * 2.4);
    const ox = 78;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 12.2) continue;
        let l = d < 5.0 && dx < 2 && dy < 2 ? (wispBright ? 1.0 : 0.90) : d < 8.4 && dy < 2 ? 0.52 : d < 10.6 ? 0.24 : 0.10;
        setP(ox + dx, oy + dy, 3, l);
      }
    }

    // 4: Sculpted white skull mounted beneath orb
    const sx = 78, sy = 61;
    seg(sx, sy - 2, sx, sy, 13.0, 4, (dx, dy) => dy < -0.25 && dx < 0.35 ? 1.0 : dy > 0.45 || dx > 0.52 ? 0.62 : 0.88);
    // Jaw & crisp teeth
    for (let x = sx - 8; x <= sx + 8; x++) {
      for (let y = sy + 9; y <= sy + 14; y++) {
        setP(x, y, 4, y < sy + 12 ? ((Math.abs(x - sx) % 4 < 2) ? 0.96 : 0.14) : 0.72);
      }
    }
    // Deep dark eye sockets & nose triangle
    for (const ex of [sx - 5, sx + 5]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.5) setP(ex + dx, sy + dy, 5, 0.02);
        }
      }
      // Flickering ghostfire inside both sockets!
      setP(ex, sy, 5, wispBright ? 1.0 : 0.86);
      setP(ex + 1, sy, 5, wispBright ? 1.0 : 0.78);
      if (wispBright) setP(ex, sy - 1, 5, 1.0);
    }
    for (let dy = 0; dy <= 3; dy++) {
      for (let dx = -dy + 1; dx <= dy - 1; dx++) setP(sx + dx, sy + 4 + dy, 5, 0.04);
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
return skullstaff_mono;
},
function(){
const dragonhelm_mono = (() => {
  // 竜角の兜　12fps・48コマ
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
    const ph = (t / N) * Math.PI * 2;
    const sheenU = (t < 30) ? (t / 30) : -1;
    const eyeGlow = Math.sin(ph * 4) > 0.1;
    clear();

    const ox = -6, oy = 4;

    // 1: Back right golden dragon horn curving boldly up & back
    for (let s = 0; s <= 32; s++) {
      const u = s / 32;
      const hx = ox + 98 + u * 36 - Math.sin(u * Math.PI) * 7;
      const hy = oy + 65 - u * 36 - u * u * 7;
      const r = Math.max(2.2, (1 - u * 0.78) * 10.0);
      const glint = sheenU >= 0 && Math.abs(u - sheenU) < 0.14;
      seg(hx, hy, hx, hy, r, 1, (dx, dy) => {
        if (glint && dy < 0.25) return 1.0;
        if (dy < -0.35 || dx < -0.25) return 0.94;
        if (s % 5 === 0) return 0.24; // ridged dragon horn ring
        return dy > 0.35 ? 0.36 : 0.72;
      });
    }

    // 2: Crimson back crest fin along crown of helm
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const fx = ox + 64 - u * 27;
      const fy = oy + 44 + u * 40;
      const r = 7.2 - u * 1.8;
      seg(fx, fy, fx - 4, fy - 4, r, 2, (dx, dy) => dy < 0 ? 0.68 : 0.24);
    }

    // 3: Main dark obsidian full-helm dome facing slightly right
    for (let y = 39; y <= 128; y++) {
      const k = (y - 39) / 89;
      let hw = k < 0.35 ? 27 + Math.sin((k / 0.35) * (Math.PI / 2)) * 9.5 : 36.5 - (k - 0.35) * 10.8;
      if (y > 110) hw += (y - 110) * 1.15; // subtle flared gorget neckguard
      const cx = ox + 81 + k * 5.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        if (y > 121 && x > ox + 93) continue;
        const rel = (x - cx) / hw;
        const isTrim = (Math.abs(x - (cx + 2)) < 4.0 && y < 84) || (y >= 110 && y <= 115) || (y >= 75 && y <= 80);
        let l;
        if (isTrim) {
          l = rel < 0.1 ? 0.64 : 0.26;
          if (y === 110 || y === 111 || (y === 75 && rel < 0.4)) l = 0.88;
        } else {
          l = rel < -0.35 && k < 0.5 ? 0.66 : rel > 0.35 || k > 0.72 ? 0.12 : 0.28;
        }
        // Sharp angular dark visor slit with glowing eyes
        const slitY = 85 + (x > ox + 88 ? (ox + 88 - x) * 0.25 : (x - (ox + 88)) * -0.15);
        if (x >= ox + 65 && x <= ox + 111 && Math.abs(y - slitY) < 4.8) {
          l = 0.02;
          if (Math.abs(y - slitY) < 2.0 && x >= ox + 76 && x <= ox + 102) {
            l = eyeGlow ? 0.96 : 0.52;
            if (eyeGlow && (Math.abs(x - (ox + 84)) <= 2 || Math.abs(x - (ox + 95)) <= 2)) l = 1.0;
          }
        }
        // Vertical breath slits on chin guard
        if (y >= 96 && y <= 110 && x >= ox + 78 && x <= ox + 104 && (x % 6 < 2)) l = 0.02;
        setP(x, y, 3, l);
      }
    }

    // 4: Foreground left golden dragon horn curving boldly up & forward
    for (let s = 0; s <= 34; s++) {
      const u = s / 34;
      const hx = ox + 64 - u * 36 + u * u * 7;
      const hy = oy + 65 - u * 41 - Math.sin(u * Math.PI) * 4.5;
      const r = Math.max(2.4, (1 - u * 0.76) * 10.8);
      const glint = sheenU >= 0 && Math.abs(u - sheenU) < 0.14;
      seg(hx, hy, hx, hy, r, 4, (dx, dy) => {
        if (glint && dy < 0.25) return 1.0;
        if (dy < -0.35) return 0.98;
        if (s % 5 === 0) return 0.22;
        return dy > 0.35 ? 0.34 : dx < -0.15 ? 0.90 : 0.68;
      });
    }
    seg(ox + 64, oy + 65, ox + 69, oy + 71, 8.8, 5, (dx, dy) => dy < 0 ? 0.96 : 0.34);

    flush();

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonhelm_mono;
},
function(){
const valkyriearmor_mono = (() => {
  // 白銀の聖乙女鎧　12fps・48コマ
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
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function sparkle(cx, cy, r) {
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(cx + d, cy - 1, 2); plotRaw(cx + d, cy + 1, 2);
      plotRaw(cx - 1, cy + d, 2); plotRaw(cx + 1, cy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(cx + d, cy, 1); plotRaw(cx, cy + d, 1);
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
    const wingLift = Math.sin(ph * 2) * 4.6;
    const gemPulse = (Math.sin(ph * 4) > 0.35);
    const wingGlint = (t % 24 < 6);
    clear();

    const cx = 78;
    // 1: Small angel wing pauldrons fluttering gently on both shoulders
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bx = cx + side * (29.5 + f * 2.5);
        const by = 46 + f * 8.0;
        const tx = cx + side * (59 - f * 4.6);
        const ty = 25 + f * 12.6 - wingLift * (1 - f * 0.15);
        seg(bx, by, tx, ty, 6.4 - f * 0.75, 1 + f, (dx, dy, k) => {
          if (wingGlint && k > 0.6) return 1.0;
          if (dy < -0.2) return 1.0;
          if (k < 0.25) return 0.56;
          return dy > 0.45 ? 0.38 : 0.88;
        });
      }
      seg(cx + side * 29.5, 51, cx + side * 40, 59, 9.2, 6, (dx, dy) => dy < -0.2 ? 0.96 : dy > 0.35 ? 0.34 : 0.72);
    }

    // 7: Ornate flared white-silver waist tassets
    for (let y = 99; y <= 129; y++) {
      const k = (y - 99) / 30;
      const hw = 21 + k * 15.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        if (ax < 6.5 && y > 114) continue;
        const isTrim = y >= 124 || Math.abs(ax - (hw - 2)) < 2.6 || Math.abs(ax - 6.5) < 1.5;
        const l = isTrim ? (x < cx ? 0.92 : 0.44) : (x < cx - 6 ? 1.0 : x > cx + 10 ? 0.48 : 0.86);
        setP(x, y, 7, l);
      }
    }

    // 8: Sculpted white-silver sacred breastplate cuirass
    for (let y = 36; y <= 103; y++) {
      const k = (y - 36) / 67;
      let hw;
      if (k < 0.25) hw = 23 + (k / 0.25) * 12.6;
      else if (k < 0.65) hw = 35.6 - (k - 0.25) * 29.5;
      else hw = 23.8 + (k - 0.65) * 8.4;
      if (y < 44) {
        const neckCut = 13.8 - (y - 36) * 2.9;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          if (Math.abs(x - cx) < neckCut) continue;
          const isRim = Math.abs(Math.abs(x - cx) - neckCut) < 3.6 || y <= 37;
          setP(x, y, 8, isRim ? 0.88 : (x < cx ? 0.92 : 0.62));
        }
        continue;
      }
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        const rel = (x - cx) / hw;
        const isTrim = (y >= 97) || (ax >= hw - 3.6) || (Math.abs(y - 72) <= 2 && ax < 17);
        let l;
        if (isTrim) l = x < cx ? 0.92 : (y > 99 ? 0.34 : 0.60);
        else {
          l = rel < -0.3 ? 1.0 : rel < 0.15 ? 0.90 : rel < 0.55 ? 0.62 : 0.34;
          if (ax <= 1 && y > 70) l = 0.22;
          if (Math.abs(ax - 15) <= 1 && y > 51 && y < 93) l = 0.36;
        }
        setP(x, y, 8, l);
      }
    }

    // 9: Pulsing sapphire gem embedded at chest center
    const gx = cx, gy = 59;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.abs(dx) * 1.25 + Math.abs(dy);
        if (d > 10.6) continue;
        if (d > 7.8) { setP(gx + dx, gy + dy, 9, dy < 0 ? 0.94 : 0.28); continue; }
        let l = dy < 0 && dx < 2 ? (gemPulse ? 1.0 : 0.82) : dy < 4 ? 0.42 : 0.16;
        setP(gx + dx, gy + dy, 10, l);
      }
    }
    setP(gx - 2, gy - 4, 10, 1.0); setP(gx - 1, gy - 4, 10, 1.0);

    flush();

    if (gemPulse) {
      sparkle(gx, gy, 10);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return valkyriearmor_mono;
},
function(){
const phoenixcloak_mono = (() => {
  // 不死鳥の羽マント　12fps・48コマ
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
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function spark(cx, cy, r) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d === r + 1) plotRaw(cx + dx, cy + dy, 2);
        else if (d <= r) plotRaw(cx + dx, cy + dy, 1);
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
    clear();

    // 1: Dramatic feathered phoenix cloak shifting dark crimson -> bright gold at hem
    for (let y = 30; y <= 134; y++) {
      const k = (y - 30) / 104;
      const wave = Math.sin(ph * 2 - k * 4.4) * (2.8 + k * 12.0);
      const xL = 56 - k * 31 + wave * 0.85;
      const xR = 96 + k * 27 + wave * 0.55;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const u = (x - xL) / Math.max(1, xR - xL);
        if (k > 0.78) {
          const tip = 0.88 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.12;
          if (k > tip) continue;
        }
        // Layered overlapping phoenix plume scallops shifting dark -> bright!
        const plumeRow = k * 5.0 + Math.sin(u * Math.PI * 5) * 0.35;
        const rimLine = (plumeRow - Math.floor(plumeRow) > 0.86);
        let l;
        if (k < 0.32) l = rimLine ? 0.04 : (u < 0.3 ? 0.42 : u > 0.75 ? 0.12 : 0.24);
        else if (k < 0.58) l = rimLine ? 0.06 : (u < 0.35 ? 0.64 : 0.42);
        else if (k < 0.80) l = rimLine ? 0.08 : (u < 0.4 ? 0.88 : 0.68);
        else l = u < 0.35 ? 1.0 : 0.84;
        if (Math.sin(u * 9 + ph * 2 - k * 3) < -0.62 && k > 0.2 && k < 0.82) l = Math.max(0.08, l - 0.18);
        setP(x, y, 1, l);
      }
    }

    // 2: Thick feather mantle collar framing top shoulders
    for (let y = 23; y <= 44; y++) {
      const k = (y - 23) / 21;
      const xL = 49 - k * 9.5, xR = 103 + k * 4.8;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y > 39 && (x % 9 < 2)) continue;
        setP(x, y, 2, y < 30 ? 0.52 : y > 37 ? 0.14 : 0.30);
      }
    }

    // 3: Golden phoenix wing clasp across upper chest
    const cy = 35;
    seg(72, cy, 56, cy - 7, 4.6, 3, (dx, dy) => dy < 0 ? 1.0 : 0.34);
    seg(82, cy, 100, cy - 7, 4.6, 3, (dx, dy) => dy < 0 ? 1.0 : 0.34);
    seg(77, cy, 77, cy, 6.0, 4, (dx, dy) => dy < 0 ? 1.0 : 0.40);

    flush();

    // Two tiny fire sparks twinkling near lower feather tips
    for (let k = 0; k < 2; k++) {
      const life = (t + k * 24) % 48;
      if (life < 18) {
        const wave = Math.sin(ph * 2 - 4.4) * 11.5;
        const sx = (k === 0 ? 40 : 108) + Math.round(wave * 0.6);
        const sy = 128 - Math.round((life / 18) * 12);
        spark(sx, sy, life < 9 ? 3 : 2);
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
return phoenixcloak_mono;
},
function(){
const grapplegauntlet_mono = (() => {
  // 鎖鉤付きの籠手　12fps・48コマ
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
  function plotRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3) out[iy * S + ix] = col;
  }
  function sparkle(cx, cy, r) {
    for (let d = -r - 1; d <= r + 1; d++) {
      plotRaw(cx + d, cy - 1, 2); plotRaw(cx + d, cy + 1, 2);
      plotRaw(cx - 1, cy + d, 2); plotRaw(cx + 1, cy + d, 2);
    }
    for (let d = -r; d <= r; d++) {
      plotRaw(cx + d, cy, 1); plotRaw(cx, cy + d, 1);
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
    let ext = 0;
    if (t >= 6 && t < 12) ext = (t - 6) / 6;
    else if (t >= 12 && t < 20) ext = 1;
    else if (t >= 20 && t < 34) ext = 1 - (t - 20) / 14;
    const brassFlash = (t >= 10 && t <= 16);
    clear();

    // 1: Extending chain links & sharp 3-prong grappling hook shooting upper-right!
    const launchX = 91, launchY = 55;
    const hookDist = (4 + ext * 16) * 2.1;
    const hx = launchX + hookDist * 0.88;
    const hy = launchY - hookDist * 0.42;
    const links = Math.max(1, Math.floor(hookDist / 6.8));
    for (let i = 0; i <= links; i++) {
      const u = i / Math.max(1, links);
      const lx = launchX + (hx - launchX) * u;
      const ly = launchY + (hy - launchY) * u;
      seg(lx, ly, lx, ly, 2.5, 1, (dx, dy) => (i % 2 === 0 && dy < 0) ? 1.0 : 0.44);
    }
    seg(hx - 2, hy, hx + 8.5, hy - 4.2, 3.8, 2, (dx, dy) => dy < 0 ? 0.96 : 0.42);
    seg(hx + 6.4, hy - 4.2, hx - 4.2, hy - 14.8, 3.2, 2, (dx, dy) => dy < 0 ? 1.0 : 0.56);
    seg(hx + 6.4, hy - 4.2, hx + 4.2, hy + 8.4, 3.2, 2, (dx) => dx > 0 ? 0.54 : 0.22);

    // 3: Inner dark leather cuff opening
    for (let y = 78; y <= 116; y++) {
      for (let x = 23; x <= 40; x++) {
        const dx = (x - 31.5) / 8.5, dy = (y - 97) / 19;
        if (dx * dx + dy * dy <= 1) setP(x, y, 3, 0.14);
      }
    }
    // 4: Thick flared steel vambrace with brass rims
    for (let y = 70; y <= 118; y++) {
      const k = (y - 70) / 48;
      const xL = 27 + (y > 97 ? 2 : 0);
      const xR = 82 - k * 4.2;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const relY = (y - 94) / 24;
        let l = relY < -0.45 ? 0.96 : relY < -0.05 ? 0.72 : relY < 0.45 ? 0.42 : 0.18;
        if (x <= Math.round(xL) + 3 || x >= Math.round(xR) - 3) l = relY < 0 ? 0.94 : 0.34;
        if (x >= 52 && x <= 54) l = 0.06; // crisp armor plate seam
        setP(x, y, 4, l);
      }
    }

    // 5: Armored fist handplates & clenched knuckles
    for (let y = 70; y <= 110; y++) {
      for (let x = 80; x <= 112; x++) {
        const dx = (x - 95) / 16.8, dy = (y - 90) / 20;
        if (dx * dx + dy * dy > 1) continue;
        let l = dy < -0.35 ? 0.76 : dy > 0.35 ? 0.18 : 0.44;
        if (x >= 99 && x <= 108 && (y % 8 < 2)) l = 0.04;
        setP(x, y, 5, l);
      }
    }
    // Brass knuckle ridge guard
    for (let y = 74; y <= 103; y++) {
      for (let x = 93; x <= 97; x++) setP(x, y, 6, brassFlash ? 1.0 : (y < 86 ? 0.96 : 0.62));
    }
    seg(82, 103, 97, 110, 6.2, 6, (dx, dy) => dy < 0 ? 0.80 : 0.20);

    // 7: Compact brass grapple launcher cylinder atop wrist
    for (let y = 51; y <= 72; y++) {
      for (let x = 48; x <= 93; x++) {
        const relY = (y - 61.5) / 10.5;
        let l = relY < -0.35 ? (brassFlash ? 1.0 : 0.96) : relY > 0.35 ? 0.34 : 0.72;
        if ((x >= 58 && x <= 60) || (x >= 79 && x <= 81)) l = 0.16;
        if (x > 86) l = 0.12;
        setP(x, y, 7, l);
      }
    }

    flush();

    if (brassFlash) sparkle(70, 56, 7);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grapplegauntlet_mono;
}
]);
