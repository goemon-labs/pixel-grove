window.pixelBatch("3391-mono",[
function(){
const dungeonlever_mono = (() => {
  // 迷宮の仕掛けスイッチ　12fps・48コマ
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
  function drawGem(cx, cy, r, pressed, isLeft, glow, p) {
    for (let dy = -r - 4; dy <= r + 6; dy++) {
      for (let dx = -r - 4; dx <= r + 4; dx++) {
        if (Math.hypot(dx, dy) <= r + 4.5) setP(cx + dx, cy + dy, p, dy > 4 ? 0.08 : 0.18);
      }
    }
    const gy = cy + (pressed ? 2 : -4);
    if (!pressed) {
      for (let dy = 0; dy <= r + 2; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.hypot(dx, dy - 2) <= r) setP(cx + dx, gy + dy + 4, p + 1, isLeft ? 0.16 : 0.30);
        }
      }
    }
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let l;
        if (isLeft) {
          l = (glow && d < r * 0.55) ? 0.88 : dy < -2 && dx < 4 ? 0.72 : dy > 6 || dx > 6 ? 0.16 : 0.38;
        } else {
          l = (glow && d < r * 0.62) ? 1.0 : dy < -2 && dx < 4 ? 0.96 : dy > 6 || dx > 6 ? 0.36 : 0.68;
        }
        setP(cx + dx, gy + dy, p + 1, l);
      }
    }
    for (let dy = -6; dy <= -3; dy++) {
      for (let dx = -6; dx <= -3; dx++) {
        if (Math.abs(dx - dy) <= 2) setP(cx + dx, gy + dy, p + 1, 1.0);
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
    const switchPhase = (t >= 8 && t < 30) ? Math.sin(((t - 8) / 22) * Math.PI) : 0;
    const active = switchPhase > 0.35;
    clear();

    // 1: Thick beveled mossy ancient stone switch tablet
    for (let y = 38; y <= 122; y++) {
      for (let x = 23; x <= 133; x++) {
        const cxD = Math.abs(x - 78), cyD = Math.abs(y - 80);
        if (cxD + cyD > 89) continue;
        const isFrontLip = (y >= 105);
        const isTopBevel = (y <= 46 || x <= 29);
        let l = isFrontLip ? 0.24 : isTopBevel ? 0.72 : 0.48;
        if (y <= 41) l = 0.94;
        if (y >= 103 && y <= 105) l = 0.04;
        if ((Math.abs(x - 78) <= 1 && y > 47 && y < 101) || (Math.abs(x - 40) <= 1 && y > 76 && y < 93)) l = 0.14;
        if ((x * 3 + y * 5) % 41 === 0 && !isFrontLip) l = 0.80;
        if ((x * 2 + y * 7) % 37 === 0 && !isFrontLip) l = 0.20;
        setP(x, y, 1, l);
      }
    }

    // 2: Mossy vine tufts draped across stone corners
    const mossSpots = [[29, 44, 10], [40, 40, 8], [116, 44, 8], [122, 53, 6], [32, 103, 8], [110, 105, 8], [67, 40, 6]];
    for (const [mx, my, mr] of mossSpots) {
      for (let dy = -mr; dy <= mr; dy++) {
        for (let dx = -mr; dx <= mr; dx++) {
          if (Math.hypot(dx, dy) <= mr - ((dx + dy) & 1) * 0.8) {
            setP(mx + dx, my + dy, 2, dy < -2 ? 0.62 : dy > 2 ? 0.12 : 0.30);
          }
        }
      }
    }

    // 3..6: Two round jewel switch buttons side by side (dark-toned left vs bright-toned right)
    drawGem(55, 74, 15, active, true, !active, 3);
    drawGem(101, 74, 15, !active, false, active, 5);

    flush();

    if (active && switchPhase > 0.6) {
      const sp = [[101, 46], [82, 65], [120, 65]];
      for (const [sx, sy] of sp) {
        for (let d = -3; d <= 3; d++) {
          plotRaw(sx + d, sy - 1, 2); plotRaw(sx + d, sy + 1, 2);
          plotRaw(sx - 1, sy + d, 2); plotRaw(sx + 1, sy + d, 2);
        }
        for (let d = -3; d <= 3; d++) {
          plotRaw(sx + d, sy, 1); plotRaw(sx, sy + d, 1);
        }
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
return dungeonlever_mono;
},
function(){
const trapwarning_mono = (() => {
  // 罠感知の警告印　12fps・48コマ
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
    const pulse = (t >= 2 && t <= 7) || (t >= 16 && t <= 21);
    let bite = 0;
    if (t >= 10 && t < 18) bite = Math.sin(((t - 10) / 8) * Math.PI);
    const fangShift = Math.round(bite * 10.6);
    clear();

    const cx = 78, cy = 78;
    const outerR = 57 + (pulse ? 3 : 0);
    const innerR = 40;

    // 1: Bold diamond trap warning frame pulsing twice
    for (let dy = -outerR; dy <= outerR; dy++) {
      for (let dx = -outerR; dx <= outerR; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > outerR) continue;
        if (man >= innerR) {
          let l;
          if (man <= innerR + 2) l = 0.04;
          else if (pulse) l = (dy < 4 || man > outerR - 4) ? 1.0 : 0.72;
          else l = (dy < -8 && dx < 21) ? 0.78 : (dy > 17 || dx > 21) ? 0.24 : 0.48;
          setP(cx + dx, cy + dy, 1, l);
        } else {
          setP(cx + dx, cy + dy, 1, 0.08);
        }
      }
    }

    // 2: Three sharp gleaming bear-trap fangs snapping shut from top & bottom
    const cols = [-17, 0, 17];
    for (let i = 0; i < 3; i++) {
      const fx = cx + cols[i];
      const botBase = cy + 25 - fangShift;
      const toothH = (i === 1) ? 21 : 17;
      for (let r = 0; r <= toothH; r++) {
        const hw = Math.round((1 - r / toothH) * 6.4);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(cx - (fx + dx)) + Math.abs(cy - (botBase - r)) >= innerR - 1) continue;
          setP(fx + dx, botBase - r, 2, dx < 0 ? 1.0 : dx === 0 ? 0.86 : 0.48);
        }
      }
      const topBase = cy - 23 + fangShift;
      const topH = (i === 1) ? 15 : 13;
      for (let r = 0; r <= topH; r++) {
        const hw = Math.round((1 - r / topH) * 5.2);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(cx - (fx + dx)) + Math.abs(cy - (topBase + r)) >= innerR - 1) continue;
          setP(fx + dx, topBase + r, 2, dx < 0 ? 0.96 : 0.46);
        }
      }
    }
    // Metallic jaw bars
    for (let dx = -23; dx <= 23; dx++) {
      for (let w = 0; w <= 2; w++) {
        if (Math.abs(dx) + Math.abs(25 - fangShift + w) < innerR) setP(cx + dx, cy + 25 - fangShift + w, 2, w === 0 ? 0.82 : 0.34);
        if (Math.abs(dx) + Math.abs(-23 + fangShift - w) < innerR) setP(cx + dx, cy - 23 + fangShift - w, 2, w === 0 ? 0.82 : 0.34);
      }
    }

    if (bite > 0.7) {
      for (let d = -2; d <= 2; d++) {
        setP(cx - 8 + d, cy, 3, 1.0);
        setP(cx + 8 + d, cy, 3, 1.0);
        setP(cx, cy - 2 + d, 3, 1.0);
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
return trapwarning_mono;
},
function(){
const lockpickicon_mono = (() => {
  // 鍵開け操作印　12fps・48コマ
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
    let ang = 0, flash = false;
    if (t < 18) ang = Math.sin((t / 18) * Math.PI * 2) * 0.42;
    else if (t < 28) { ang = 0; flash = (t >= 20 && t <= 26); }
    else ang = Math.sin(((t - 28) / 20) * Math.PI) * -0.28;
    clear();

    const cx = 78, cy = 78;
    // 1: Thick circular beveled brass lock cylinder escutcheon
    for (let dy = -56; dy <= 56; dy++) {
      for (let dx = -56; dx <= 56; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 56) continue;
        let l;
        if (d > 45) {
          l = flash ? 1.0 : (dy < -11 && dx < 17 ? 0.98 : dy > 17 || dx > 21 ? 0.28 : 0.62);
        } else if (d > 38) {
          l = (dy < 0 && dx < 0) ? 0.16 : 0.88; // recessed chamfer ring
        } else {
          l = (dy < -13 && dx < 13) ? 0.88 : dy > 17 || dx > 17 ? 0.30 : 0.64;
          if (Math.abs(Math.abs(dx) - 25) <= 3.5 && Math.abs(Math.abs(dy) - 25) <= 3.5) {
            l = (Math.abs(Math.abs(dx) - 25) <= 0.8 || Math.abs(Math.abs(dy) - 25) <= 0.8) ? 0.04 : 0.98;
          }
        }
        setP(cx + dx, cy + dy, 1, l);
      }
    }

    // 2: Deep classic keyhole slot in center (flashes dazzling white on unlock!)
    for (let dy = -26; dy <= 30; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const topC = Math.hypot(dx, dy + 8.5) <= 13.2;
        const botS = (dy >= 0 && dy <= 28 && Math.abs(dx) <= 5.6 + dy * 0.14);
        if (topC || botS) setP(cx + dx, cy + dy, 2, flash ? 1.0 : 0.04);
      }
    }

    // 3: Slender silver lockpick needle probing & locking into keyhole center
    const pxTip = cx, pyTip = cy - 8.5;
    const len = 55;
    const hx = pxTip + Math.sin(ang) * len;
    const hy = pyTip + Math.cos(ang) * len;
    seg(pxTip, pyTip, hx, hy, 3.2, 3, (dx) => dx < 0 ? 1.0 : 0.42);
    seg(pxTip - 4, pyTip - 2, pxTip - 2, pyTip - 4, 2.0, 3, () => 1.0);
    seg(hx - Math.sin(ang) * 8.5, hy - Math.cos(ang) * 8.5, hx, hy, 5.8, 3, (dx, dy) => dy < 0 ? 0.98 : 0.36);

    flush();

    if (flash) {
      const fLen = (t === 23) ? 20 : 13;
      for (let d = -fLen - 1; d <= fLen + 1; d++) {
        plotRaw(cx + d, cy - 10, 2); plotRaw(cx + d, cy - 7, 2);
        plotRaw(cx - 2, cy - 8 + d, 2); plotRaw(cx + 2, cy - 8 + d, 2);
      }
      for (let d = -fLen; d <= fLen; d++) {
        plotRaw(cx + d, cy - 8, 1); plotRaw(cx + d, cy - 9, 1);
        plotRaw(cx, cy - 8 + d, 1); plotRaw(cx + 1, cy - 8 + d, 1);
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
return lockpickicon_mono;
},
function(){
const taunticon_mono = (() => {
  // 挑発ヘイト印　12fps・48コマ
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
    const lunge = Math.pow(Math.sin((t % 24) / 24 * Math.PI), 0.7) * 10.6;
    const glare = (t % 24 >= 8 && t % 24 <= 15);
    clear();

    const cx = 78, cy = 78;
    // 1: Dark circular anger emblem disc
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 34) continue;
        const l = d > 28 ? (glare ? 1.0 : 0.78) : d > 24 ? 0.36 : 0.14;
        setP(cx + dx, cy + dy, 1, l);
      }
    }

    // 2: Fierce stylized angry eye crest in center
    for (let dx = -23; dx <= 23; dx++) {
      const adx = Math.abs(dx);
      const topH = Math.max(0, 11.6 - adx * 0.45);
      const slant = adx < 15 ? (15 - adx) * 0.4 : 0;
      const botH = Math.max(0, 13.0 - adx * 0.56);
      for (let dy = -Math.ceil(topH - slant * 0.3); dy <= Math.ceil(botH); dy++) {
        if (adx === 23 && dy !== 0) continue;
        let l = (Math.hypot(dx, dy) < 9.5) ? (glare ? 1.0 : 0.90) : 0.56;
        if (adx <= 2 && Math.abs(dy) <= 6) l = 0.02; // vertical slit pupil!
        if (dy < -2 && adx > 9) l = 0.16;
        setP(cx + dx, cy + dy + 2, 2, l);
      }
    }
    if (glare) {
      setP(cx - 4, cy - 2, 2, 1.0); setP(cx - 5, cy - 2, 2, 1.0);
      setP(cx + 4, cy - 2, 2, 1.0); setP(cx + 5, cy - 2, 2, 1.0);
    }

    // 3: Four bold inward-pointing aggro arrows thrusting from the 4 corners!
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const dist = 53 - lunge;
        const tipX = cx + sx * (dist - 21);
        const tipY = cy + sy * (dist - 21);
        const tailX = cx + sx * dist;
        const tailY = cy + sy * dist;
        seg(tailX, tailY, tipX + sx * 6.5, tipY + sy * 6.5, 4.6, 3, (dx, dy) => dy < 0 ? 0.80 : 0.24);
        for (let k = 0; k <= 15; k++) {
          const pxBase = tipX + sx * k;
          const pyBase = tipY + sy * k;
          const spread = k * 0.85;
          for (let w = -Math.ceil(spread); w <= Math.ceil(spread); w++) {
            const ax = pxBase - sy * w * 0.7;
            const ay = pyBase + sx * w * 0.7;
            setP(ax, ay, 3, glare ? 1.0 : (k < 6 ? 1.0 : w < 0 ? 0.74 : 0.36));
          }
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
return taunticon_mono;
},
function(){
const aggroeye_mono = (() => {
  // 索敵アラート目印　12fps・48コマ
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
    const alert = (t >= 10 && t < 30);
    const openFrac = t < 8 ? 0.45 : t < 11 ? 0.45 + ((t - 8) / 3) * 0.55 : t < 30 ? 1.0 : Math.max(0.45, 1.0 - (t - 30) / 8 * 0.55);
    const pupilW = alert ? 3.8 : 9.0;
    clear();

    const cx = 78, cy = 82;
    const eyeHW = 49;
    const eyeHH = Math.round(13 + openFrac * 23);

    // 1: Heavy almond eyelid frame
    for (let dx = -eyeHW - 4; dx <= eyeHW + 4; dx++) {
      const u = dx / (eyeHW + 4);
      if (Math.abs(u) > 1) continue;
      const h = (1 - u * u) * (eyeHH + 7.5);
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        setP(cx + dx, cy + dy, 1, dy < -h + 5.5 ? 0.44 : 0.14);
      }
    }

    // 2: Glowing monitoring eye sclera shifting bright -> dark-alert with luminous ring
    for (let dx = -eyeHW; dx <= eyeHW; dx++) {
      const u = dx / eyeHW;
      const h = (1 - u * u) * eyeHH;
      for (let dy = -Math.floor(h); dy <= Math.floor(h); dy++) {
        const dC = Math.hypot(dx, dy);
        let l;
        if (alert) {
          l = dC > 32 ? 0.22 : dy < -4 ? 0.62 : 0.42;
          if (dC < 18 && dC >= 11.5) l = 1.0; // stark glowing iris ring!
        } else {
          l = dy < -6 ? 1.0 : Math.abs(dy) > h - 4.8 ? 0.56 : 0.84;
        }
        setP(cx + dx, cy + dy, 2, l);
      }
    }

    // 3: Constricting iris & vertical slit pupil
    for (let dy = -19; dy <= 19; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > eyeHH - 2 || d > 18) continue;
        if (Math.abs(dx) <= pupilW && Math.abs(dy) <= (alert ? 17 : 13)) {
          setP(cx + dx, cy + dy, 3, 0.02);
        } else if (d < 18 && !alert) {
          setP(cx + dx, cy + dy, 3, dy < 0 ? 0.42 : 0.16);
        }
      }
    }
    // Crisp catchlight glint on pupil
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 1; dx++) setP(cx - 4 + dx, cy - 6 + dy, 4, 1.0);
    }

    // 4 short sharp alert burst lines popping outward when spotted!
    if (alert) {
      const burst = Math.min(1, (t - 10) / 5);
      const d0 = 40 + Math.round(burst * 6.5);
      const d1 = d0 + 13;
      const dirs = [[-0.65, -0.8], [0, -1], [0.65, -0.8], [0.85, -0.45]];
      for (const [ux, uy] of dirs) {
        seg(cx + ux * d0, cy + uy * d0, cx + ux * d1, cy + uy * d1, 3.2, 5, (dx, dy) => dy < 0 ? 1.0 : 0.52);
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
return aggroeye_mono;
},
function(){
const charmstatus_mono = (() => {
  // 魅了状態　12fps・48コマ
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
    const hx = 78 + Math.round(Math.sin(ph * 2) * 4.2);
    const hy = 80 - Math.round(Math.sin(ph * 2) * 5.2);
    const starLBig = (t % 24 < 12);
    clear();

    const cx = 78, cy = 78;
    // 1: Soft plump circular frame
    for (let dy = -58; dy <= 58; dy++) {
      for (let dx = -58; dx <= 58; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 58) continue;
        if (d >= 44) {
          let l = dy < -13 && dx < 17 ? 0.98 : dy > 22 || dx > 25 ? 0.36 : 0.72;
          if (d >= 44 && d < 47.5) l = 0.04;
          setP(cx + dx, cy + dy, 1, l);
        } else {
          setP(cx + dx, cy + dy, 1, 0.14);
        }
      }
    }

    // 2: Plump glossy heart floating diagonally upward inside frame
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -28; dx <= 28; dx++) {
        const nx = dx / 23.6;
        const ny = -(dy - 3.2) / 22.4;
        const v = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
        if (v > 0.05) continue;
        let l = 0.62;
        if (ny > 0.15 && nx < 0.05) l = 0.92;
        if (ny < -0.35 || nx > 0.45) l = 0.34;
        if (v > -0.18) l = (ny > 0 && nx < 0.1) ? 0.98 : 0.24;
        setP(hx + dx, hy + dy, 2, l);
      }
    }
    // Glossy white heart lobe specular highlight
    for (let dy = -12; dy <= -6; dy++) {
      for (let dx = -15; dx <= -9; dx++) {
        if (Math.hypot((dx + 12) * 0.85, (dy + 9) * 1.1) < 3.6) setP(hx + dx, hy + dy, 2, 1.0);
      }
    }

    flush();

    // Two twinkling flanking stars alternating size
    drawStar(cx - 24, cy + 15, starLBig);
    drawStar(cx + 26, cy - 17, !starLBig);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charmstatus_mono;
},
function(){
const petrifystatus_mono = (() => {
  // 石化状態　12fps・48コマ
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
  function crackPath(pts, maxSeg, bright) {
    for (let i = 0; i < Math.min(pts.length - 1, maxSeg); i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const st = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4);
      for (let s = 0; s <= st; s++) {
        const k = s / Math.max(1, st);
        const x = Math.round(x0 + (x1 - x0) * k);
        const y = Math.round(y0 + (y1 - y0) * k);
        setP(x + 2, y, 2, 0.02);
        setP(x + 1, y, 2, 0.02);
        setP(x, y, 2, bright ? 1.0 : 0.90);
        setP(x - 1, y, 2, bright ? 1.0 : 0.85);
        setP(x - 2, y, 2, 0.14);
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
        if (p !== part[i - 1] && part[i - 1] && p < part[i - 1] && p !== 2 && part[i - 1] !== 2) { out[i] = 2; continue; }
        if (p !== part[i + 1] && part[i + 1] && p < part[i + 1] && p !== 2 && part[i + 1] !== 2) { out[i] = 2; continue; }
        if (p !== part[i - S] && part[i - S] && p < part[i - S] && p !== 2 && part[i - S] !== 2) { out[i] = 2; continue; }
        if (p !== part[i + S] && part[i + S] && p < part[i + S] && p !== 2 && part[i + S] !== 2) { out[i] = 2; continue; }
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
    let segs = 5, bright = false, chipDrop = 0;
    if (t < 8) segs = 1;
    else if (t < 20) {
      segs = 1 + Math.floor(((t - 8) / 12) * 5);
      bright = (t >= 14 && t <= 22);
    } else if (t < 34) {
      segs = 5;
      chipDrop = Math.round(Math.sin(((t - 20) / 14) * Math.PI) * 10.6);
    } else segs = 2;
    clear();

    // 1: Heavy dark beveled stone square block (chipped lower-right corner)
    for (let y = 27; y <= 126; y++) {
      for (let x = 27; x <= 124; x++) {
        const cxD = Math.abs(x - 76), cyD = Math.abs(y - 77);
        if (cxD + cyD > 82) continue;
        if (x > 97 && y > 99 && (x - 97) + (y - 99) > 19) continue;
        const border = (y <= 36 || y >= 117 || x <= 36 || x >= 115);
        let l;
        if (border) {
          l = (y <= 33 || x <= 33) ? 0.90 : (y >= 120 || x >= 118) ? 0.16 : 0.56;
          if ((y === 36 || y === 116) && x >= 36 && x <= 115) l = 0.04;
          if ((x === 36 || x === 115) && y >= 36 && y <= 116) l = 0.04;
        } else {
          l = (x + y < 135) ? 0.52 : 0.30;
          if ((x * 3 + y * 5) % 29 === 0) l = 0.12;
          if ((x * 5 - y * 2) % 31 === 0) l = 0.78;
        }
        setP(x, y, 1, l);
      }
    }

    // 2: Crisp upward fracture cracks shooting across face
    const mainPts = [[72, 116], [80, 97], [63, 80], [86, 61], [72, 44], [78, 32]];
    crackPath(mainPts, segs, bright);
    if (segs >= 3) crackPath([[63, 80], [44, 72], [38, 61]], 2, bright);
    if (segs >= 4) crackPath([[86, 61], [103, 53], [112, 44]], 2, bright);

    // 3: Chipped falling small stone pebble drifting downward at lower-right
    const chX = 110, chY = 112 + chipDrop;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.abs(dx) * 0.9 + Math.abs(dy) > 9.0) continue;
        setP(chX + dx, chY + dy, 3, dy < -2 ? 0.92 : dy > 2 ? 0.16 : 0.54);
      }
    }
    if (chipDrop > 2) {
      setP(122, 110 + chipDrop, 3, 0.96); setP(123, 110 + chipDrop, 3, 0.96);
      setP(103, 125 + chipDrop, 3, 0.48); setP(104, 125 + chipDrop, 3, 0.48);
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
return petrifystatus_mono;
},
function(){
const weakpoint_mono = (() => {
  // 弱点露出マーカー　12fps・48コマ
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
    const squeeze = Math.round((Math.sin((t / N) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) * 12.6);
    const blink = (t >= 10 && t <= 15) || (t >= 22 && t <= 27);
    clear();

    const cx = 78, cy = 78;
    const dist = 56 - squeeze;

    // 1: Four crisp corner lock-on brackets
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const cornerX = cx + sx * dist;
        const cornerY = cy + sy * dist;
        const armLen = 28;
        const thick = 9;
        for (let i = 0; i < armLen; i++) {
          for (let j = 0; j < thick; j++) {
            const x = cornerX - sx * i;
            const y = cornerY - sy * j;
            let l = sy < 0 ? (j < 2 ? 1.0 : j < 5 ? 0.88 : 0.62) : (j < 2 ? 0.34 : 0.62);
            if (i >= armLen - 2) l = 0.24;
            setP(x, y, 1, l);
          }
        }
        for (let i = 0; i < armLen; i++) {
          for (let j = 0; j < thick; j++) {
            const x = cornerX - sx * j;
            const y = cornerY - sy * i;
            let l = sx < 0 ? (j < 2 ? 1.0 : j < 5 ? 0.88 : 0.62) : (j < 2 ? 0.34 : 0.62);
            if (i >= armLen - 2) l = 0.24;
            setP(x, y, 1, l);
          }
        }
        // Corner lock pip
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            setP(cornerX - sx * 13 + dx, cornerY - sy * 13 + dy, 2, blink ? 1.0 : 0.90);
          }
        }
      }
    }

    // 3: Sharp diamond weak-point core blinking twice
    const coreR = blink ? 28 : 24;
    for (let dy = -coreR; dy <= coreR; dy++) {
      for (let dx = -coreR; dx <= coreR; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > coreR) continue;
        let l;
        if (blink) l = man < 9 ? 1.0 : man < 17 ? 0.88 : 0.62;
        else {
          if (man < 9) l = (dx < 2 && dy < 2) ? 0.96 : 0.68;
          else if (dx < 0 && dy < 0) l = 0.62;
          else if (dx > 0 || dy > 4) l = 0.16;
          else l = 0.38;
        }
        setP(cx + dx, cy + dy, 3, l);
      }
    }
    // Crisp crosshair gleam needles touching core
    for (let d = 1; d <= 9; d++) {
      for (let w = -1; w <= 1; w++) {
        setP(cx + w, cy - coreR - d, 4, blink ? 1.0 : 0.72);
        setP(cx + w, cy + coreR + d, 4, blink ? 1.0 : 0.30);
        setP(cx - coreR - d, cy + w, 4, blink ? 1.0 : 0.72);
        setP(cx + coreR + d, cy + w, 4, blink ? 1.0 : 0.30);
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
return weakpoint_mono;
},
function(){
const guildrank_mono = (() => {
  // ギルドランク紋章　12fps・48コマ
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
  function drawStarOrb(ox, oy, lit, p) {
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        let l;
        if (lit) l = d < 5.0 ? 1.0 : d < 7.8 ? 0.90 : 0.72;
        else l = d > 7.8 ? 0.22 : (dy < -2 && dx < 2 ? 0.62 : 0.34);
        setP(ox + dx, oy + dy, p, l);
      }
    }
  }
  function drawOrbGlow(ox, oy) {
    for (let d = -13; d <= 13; d++) {
      if (Math.abs(d) > 10) {
        plotRaw(ox + d, oy - 1, 2); plotRaw(ox + d, oy + 1, 2); plotRaw(ox + d, oy, 1);
        plotRaw(ox - 1, oy + d, 2); plotRaw(ox + 1, oy + d, 2); plotRaw(ox, oy + d, 1);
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
    const sweep = -55 + ((t / N) * 168);
    const lit0 = (t >= 4 && t <= 36);
    const lit1 = (t >= 14 && t <= 36);
    const lit2 = (t >= 24 && t <= 36);
    clear();

    const cx = 78;
    // 1: Golden laurel wreath curving gracefully around shield
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const a = 0.25 + i * 0.34;
        const bx = cx + side * (Math.sin(a) * 42 + 6.5);
        const by = 122 - Math.cos(a - 0.1) * 38 - i * 6.5;
        const lx = bx + side * (13 - i * 0.4);
        const ly = by - 11;
        seg(bx, by, lx, ly, 4.8, 1 + i * 2, (dx, dy, k) => dy < -0.2 || k > 0.65 ? 0.96 : dy > 0.4 ? 0.32 : 0.72);
        seg(bx, by, bx + side * 3.2, by - 8.5, 3.2, 2 + i * 2, (dx, dy) => dy < 0 ? 0.92 : 0.34);
      }
    }
    seg(cx - 11, 124, cx + 11, 124, 4.2, 15, (dx, dy) => dy < 0 ? 0.94 : 0.30);

    // 16: Central crimson adventurer guild shield
    for (let y = 52; y <= 120; y++) {
      const k = (y - 52) / 68;
      let hw;
      if (k < 0.18) hw = 27.5 + (k / 0.18) * 6.5;
      else if (k < 0.56) hw = 34 - (k - 0.18) * 4.2;
      else hw = 32.4 * Math.pow(1 - (k - 0.56) / 0.44, 0.78);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        const bd = Math.min(hw - ax, y - 52, 120 - y);
        let l;
        if (bd < 6.4) {
          l = bd > 4.8 ? 0.04 : ((x < cx && y < 93) ? 0.96 : (y > 99 || x > cx + 13) ? 0.34 : 0.72);
        } else {
          l = (x < cx) ? 0.42 : 0.22;
          if (y < 67 && x < cx) l = 0.56;
          const ds = (x - cx) + (y - 84) - sweep + 34;
          if (Math.abs(ds) < 6.8) l = Math.abs(ds) < 2.6 ? 1.0 : 0.86;
        }
        setP(x, y, 16, l);
      }
    }

    // Minimal geometric double chevron emblem inside shield
    for (let dx = -17; dx <= 17; dx++) {
      const cyOff = 93 - Math.abs(dx) * 0.65;
      for (let w = 0; w < 5; w++) setP(cx + dx, cyOff + w, 17, w < 2 ? 1.0 : w > 3 ? 0.24 : 0.78);
      for (let w = 0; w < 4; w++) setP(cx + dx, cyOff - 13 + w, 17, w < 2 ? 0.96 : 0.68);
    }

    // 18..20: Three floating star orbs lighting sequentially left -> right
    drawStarOrb(cx - 30, 40, lit0, 18);
    drawStarOrb(cx, 31, lit1, 19);
    drawStarOrb(cx + 30, 40, lit2, 20);

    flush();

    if (lit0) drawOrbGlow(cx - 30, 40);
    if (lit1) drawOrbGlow(cx, 31);
    if (lit2) drawOrbGlow(cx + 30, 40);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guildrank_mono;
},
function(){
const fasttravel_mono = (() => {
  // ファストトラベル印　12fps・60コマ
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
    const rot = (t / N) * Math.PI * 2;
    const flap = (t >= 12 && t < 36) ? Math.sin(((t - 12) / 24) * Math.PI) * 10.6 : 0;
    clear();

    const cx = 78, cy = 78;
    // 1: Slowly rotating compass-rose star ring
    for (let dy = -56; dy <= 56; dy++) {
      for (let dx = -56; dx <= 56; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 56) continue;
        const a = Math.atan2(dy, dx) - rot;
        const star = Math.pow(Math.abs(Math.cos(a * 4)), 6) * 12.6;
        if (d <= 44 + star && d >= 34.5) {
          let l = dy < -8 && dx < 12 ? 0.88 : dy > 17 || dx > 21 ? 0.28 : 0.58;
          if (d > 45.5) l = (Math.sin(a * 4) > 0) ? 1.0 : 0.78;
          if (d < 37) l = 0.04;
          setP(cx + dx, cy + dy, 1, l);
        } else if (d < 34.5) {
          const cross = (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
          setP(cx + dx, cy + dy, 1, cross ? 0.30 : 0.12);
        }
      }
    }

    // 4 rotating compass pip markers around ring
    for (let i = 0; i < 4; i++) {
      const a = rot + i * (Math.PI / 2);
      const gx = cx + Math.cos(a) * 39.5;
      const gy = cy + Math.sin(a) * 39.5;
      seg(gx, gy, gx, gy, 2.5, 2, () => 1.0);
    }

    // 3..10: Graceful white winged travel feather flapping once cleanly!
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        const bx = cx + side * 8.4;
        const by = cy + 4.2 + f * 4.6;
        const tx = cx + side * (46.5 - f * 6.4);
        const ty = cy - 19 + f * 11.0 - flap * (1 - f * 0.14);
        seg(bx, by, tx, ty, (k) => (5.8 - f * 0.72) * (1 - k * 0.2), 3 + f, (dx, dy, k) => {
          if (dy < -0.2) return k > 0.4 ? 1.0 : 0.90;
          return dy > 0.45 ? 0.56 : 0.88;
        });
      }
    }
    // Central diagonal white quill feather rising boldly across compass
    seg(cx - 6.4, cy + 25.5, cx + 8.4, cy - 27.5, (k) => 7.2 * (1 - k * 0.15), 11, (dx, dy, k) => {
      if (k > 0.85) return 1.0;
      return dx < -0.15 ? 1.0 : dx > 0.5 ? 0.60 : 0.90;
    });
    // Crisp dark quill shaft spine
    seg(cx - 8.4, cy + 29.5, cx + 4.2, cy - 19, 1.1, 12, () => 0.12);
    // Tiny tip sparkle
    if (flap > 5) {
      for (let d = -3; d <= 3; d++) {
        setP(cx + 10 + d, cy - 30, 12, 1.0);
        setP(cx + 10, cy - 30 + d, 12, 1.0);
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
return fasttravel_mono;
}
]);
