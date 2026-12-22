window.pixelBatch("3491-mono",[
function(){
const optical_fiber_coil_mono = (() => {
  // 光ファイバーコイル 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn, 1);
  }
  function ellipse(cx, cy, rx, ry, fn, k = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, ny, Math.sqrt(d)) : fn, k);
    }
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      const diff = Math.abs(d - 1.0) * Math.min(rx, ry);
      if (diff <= thick * 0.55) {
        px(i, j, fn(i, j, Math.atan2(ny, nx), diff / (thick * 0.55)), 1);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 78, cy = 76;
    buf.fill(0); kind.fill(0);

    // 1. Loose exiting fiber tails
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const fx = 105 + u * 28;
      const fy = 95 + Math.sin(u * Math.PI * 0.7) * 19;
      ellipse(fx, fy, 4.4, 4.4, (x, y, ny, d) => d > 0.78 ? 2 : (ny < 0 ? 1 : dither(x, y, 8.5)));
    }
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const fx = 46 - u * 23;
      const fy = 55 - Math.sin(u * Math.PI * 0.6) * 17;
      ellipse(fx, fy, 4.4, 4.4, (x, y, ny, d) => d > 0.78 ? 2 : (ny < 0 ? 1 : dither(x, y, 8.5)));
    }

    // 2. Neatly wound circular multi-strand optical fiber coil
    [45, 37, 29].forEach((r, ri) => {
      const ry = r * 0.88;
      ring(cx, cy, r, ry, 7.6, (x, y, ang, edge) => {
        if (edge > 0.76) return 2;
        const pAng = ph * 2 + ri * 1.9;
        const da = Math.abs(Math.atan2(Math.sin(ang - pAng), Math.cos(ang - pAng)));
        if (da < 0.28) return 1;
        if (da < 0.58) return dither(x, y, 1.8);
        if (Math.sin(ang) < -0.25) return dither(x, y, 2.2);
        if (Math.sin(ang) > 0.55) return dither(x, y, 9.8);
        return dither(x, y, 5.2);
      });
    });

    // 3. Two dark metallic cable tie-wraps
    rect(25, 72, 32, 8.5, (x, y) => (y === 72 || y === 79 || x === 25 || x === 56) ? 2 : (y <= 74 ? 1 : dither(x, y, 13.5)));
    rect(99, 72, 32, 8.5, (x, y) => (y === 72 || y === 79 || x === 99 || x === 130) ? 2 : (y <= 74 ? 1 : dither(x, y, 13.5)));

    // 4. Flashing light flare bursts at both cable tips
    const tipFlash = (t % 12) < 6;
    ellipse(134, 110, 5.5, 5.5, (x, y, ny, d) => d > 0.7 ? 2 : 1, 2);
    spark(134, 110, tipFlash ? 8 : 5);
    ellipse(23, 40, 4.8, 4.8, (x, y, ny, d) => d > 0.7 ? 2 : 1, 2);
    spark(23, 40, tipFlash ? 5 : 7);

    flush();
    return canvas;
  };
})();
return optical_fiber_coil_mono;
},
function(){
const antimatter_capsule_mono = (() => {
  // 反物質格納カプセル 12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, Math.sqrt(d)) : fn);
    }
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, fn(i, j, Math.atan2(ny, nx)));
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const jibX = (t % 6 === 0) ? (t & 1 ? 2 : -2) : 0;
    const jibY = Math.round(Math.sin(ph * 3) * 2.5);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Clear glass containment cylinder interior (no pedestal)
    rect(44, 38, 63, 76, (x, y) => {
      if (x === 44 || x === 106) return 2;
      if (x <= 50 || x >= 100) return dither(x, y, 6.2);
      return dither(x, y, 13.8);
    });

    // 2. Upper & lower magnetic field containment cones
    for (let y = 40; y <= 57; y++) {
      const half = 23 - (y - 40) * 0.6;
      for (let x = 76 - half; x <= 76 + half; x++) {
        if ((y & 2) === 0) px(x, y, pulse > 0.4 ? 1 : dither(x, y, 3.5));
      }
    }
    for (let y = 95; y <= 112; y++) {
      const half = 23 - (112 - y) * 0.6;
      for (let x = 76 - half; x <= 76 + half; x++) {
        if ((y & 2) === 0) px(x, y, pulse > 0.4 ? 1 : dither(x, y, 3.5));
      }
    }

    // 3. Trembling dark antimatter orb in center with bright swirling ring
    const ox = 76 + jibX, oy = 76 + jibY;
    const hr = 17 + (pulse > 0.5 ? 2 : 0);
    ellipse(ox, oy, hr, hr, (x, y, d) => {
      if (d > 0.85) return 1;
      if (d > 0.65) return dither(x, y, 11.2);
      return dither(x, y, 15.2);
    });
    ring(ox, oy, hr + 3.5, hr * 0.45, 2.2, (x, y, a) => Math.sin(a * 2 + ph * 3) > 0.1 ? 1 : 2);
    ellipse(ox - 4, oy - 4, 2.5, 2.5, 1);

    // Glass specular streaks
    for (let y = 40; y <= 110; y++) {
      if ((y % 6) < 4) { px(50, y, 1); px(51, y, 1); }
      if ((y & 1) === 0) px(97, y, 1);
    }

    // 4. Twin vertical black strut bars
    rect(40, 36, 7, 80, (x, y) => (x === 40 || x === 46) ? 2 : (x === 41 ? 1 : 2));
    rect(105, 36, 7, 80, (x, y) => (x === 105 || x === 111) ? 2 : (x === 106 ? 1 : 2));

    // 5. Top & bottom black & gold-tone magnetic field clamp rings
    const drawCap = (cy) => {
      rrect(32, cy, 88, 21, 6, (x, y) => y < cy + 6 ? dither(x, y, 11.2) : dither(x, y, 14.5));
      rect(36, cy + 6, 80, 9, (x, y) => (y === cy + 6 || y === cy + 14) ? 2 : (y <= cy + 8 ? 1 : dither(x, y, 3.8)));
      const gy = cy < 63 ? cy + 18 : cy;
      rect(40, gy, 72, 4, (x, y) => (y === gy || y === gy + 3) ? 2 : (pulse > 0.4 ? 1 : dither(x, y, 4.2)));
    };
    drawCap(17);
    drawCap(114);

    flush();
    return canvas;
  };
})();
return antimatter_capsule_mono;
},
function(){
const lunar_ore_sample_mono = (() => {
  // 月面鉱石サンプル 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tilt = Math.sin((t / N) * Math.PI * 2) * 0.08 - 0.16;
    const glow = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2 * 2);
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const cx = 78, cy = 78;
    buf.fill(0); kind.fill(0);

    for (let y = 14; y <= 140; y++) {
      for (let x = 21; x <= 135; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cos + dy * sin;
        const ly = -dx * sin + dy * cos;
        if (Math.abs(lx) > 36 || Math.abs(ly) > 53) continue;

        // Top & bottom silver reinforced end caps
        if (ly < -38 || ly > 38) {
          let v;
          if (Math.abs(ly) > 50 || Math.abs(lx) > 34) v = 2;
          else if (Math.abs(ly) > 37.5 && Math.abs(ly) < 40.5) v = 2;
          else if (lx < -19) v = 1;
          else if (lx < 0) v = dither(x, y, 4.5);
          else if (lx > 21) v = dither(x, y, 12.2);
          else v = dither(x, y, 8.2);
          px(x, y, v, 1);
          continue;
        }
        // Craggy lunar rock chunk encased inside
        const rAng = Math.atan2(ly, lx);
        const rockR = 24 + Math.sin(rAng * 3 + 0.4) * 4.2 + Math.cos(rAng * 5) * 2.5;
        const dRock = Math.hypot(lx / 1.05, ly / 1.15);
        if (dRock <= rockR) {
          if (dRock > rockR - 1.8) { px(x, y, 2, 1); continue; }
          const v1 = Math.abs(lx + ly * 0.4 - 3.2) < 2.8 && ly > -19 && ly < 17;
          const v2 = Math.abs(ly - lx * 0.5 - 6.3) < 2.3 && lx > -15 && lx < 11;
          const v3 = Math.hypot(lx + 8.5, ly + 8.5) < 4.6;
          let v;
          if (v1 || v2 || v3) v = glow > 0.35 ? 1 : dither(x, y, 2.2);
          else if (Math.abs(lx + ly * 0.4 - 3.2) < 4.8 && ly > -19 && ly < 17) v = 2;
          else {
            const light = -lx * 0.028 - ly * 0.028;
            let tone = light > 0.25 ? 4.5 : light > -0.22 ? 8.2 : 11.8;
            if (Math.hypot(lx - 8.5, ly + 10.5) < 4.8 || Math.hypot(lx + 6.3, ly - 12.5) < 4.2) tone = 13.8;
            v = dither(x, y, tone);
          }
          px(x, y, v, 1);
          continue;
        }
        // Clear glass wall rim & specular streaks
        if (Math.abs(lx) > 32) px(x, y, 2, 1);
        else if (lx > -27 && lx < -21) px(x, y, 1, 1);
        else if (lx > 19 && lx < 25 && ((Math.round(ly) & 6) < 3)) px(x, y, 1, 1);
        else if (((x + y) & 3) === 0) px(x, y, 1, 1);
      }
    }

    if (glow > 0.55) {
      const sx = cx + 2 * cos - (-4) * sin;
      const sy = cy + 2 * sin + (-4) * cos;
      spark(sx, sy, 5);
    }

    flush();
    return canvas;
  };
})();
return lunar_ore_sample_mono;
},
function(){
const nano_alloy_ingot_mono = (() => {
  // ナノ合金インゴット 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function line(x0, y0, x1, y1, fn, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const isFn = typeof fn === "function";
    for (;;) {
      if (r <= 0) px(ax, ay, isFn ? fn(ax, ay) : fn, 1);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, isFn ? fn(ax + ox, ay + oy) : fn, 1);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn, 1);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = -21 + (t / N) * 181;
    buf.fill(0); kind.fill(0);

    // 1. Shaded right side facet
    poly([[103,48],[133,72],[122,110],[97,95]], (x, y) => dither(x, y, y > 91 ? 14.5 : 11.2));
    // 2. Angled trapezoidal front face
    poly([[21,76],[97,95],[122,110],[32,112]], (x, y) => dither(x, y, y > 101 ? 13.8 : 10.2));
    poly([[21,76],[97,95],[97,118],[32,112]], (x, y) => dither(x, y, x > 76 ? 12.8 : 9.2));
    // 3. Main beveled top face with crisp isometric hexagon pattern
    poly([[48,42],[105,48],[97,95],[21,76]], (x, y) => {
      const s = 12.0;
      const sx = x + (y - 68) * 0.25;
      const sy = (y - 42) * 1.15;
      const q = (sx * 2 / 3) / s;
      const r = (-sx / 3 + Math.sqrt(3) / 3 * sy) / s;
      const cx0 = q, cz0 = r, cy0 = -q - r;
      let rx = Math.round(cx0), ry = Math.round(cy0), rz = Math.round(cz0);
      const dx = Math.abs(rx - cx0), dy = Math.abs(ry - cy0), dz = Math.abs(rz - cz0);
      if (dx > dy && dx > dz) rx = -ry - rz;
      else if (dy > dz) ry = -rx - rz;
      else rz = -rx - ry;
      const hx = s * 1.5 * rx;
      const hy = s * Math.sqrt(3) * (rz + rx * 0.5);
      const lx = sx - hx, ly = sy - hy;
      const dHex = Math.max(Math.abs(ly), Math.abs(ly * 0.5 + lx * 0.866), Math.abs(ly * 0.5 - lx * 0.866));
      const onHex = dHex > s * 0.72 && dHex < s * 0.88;
      if (onHex && x > 30 && x < 98 && y > 45 && y < 88) {
        return Math.abs(x - sheen) < 16 ? 1 : 2;
      }
      const d = Math.abs(x + y * 0.45 - sheen);
      if (d < 4.5) return 1;
      if (d < 11) return dither(x, y, 2.2);
      if (d < 17) return dither(x, y, 5.2);
      if (y < 53) return 1;
      return dither(x, y, x < 65 ? 3.2 : 6.2);
    });
    // Left angled bevel cheek
    poly([[21,76],[32,112],[38,89]], (x, y) => dither(x, y, 7.2));

    // Crisp bevel seam ridge lines & moving sheen glint
    [[48,42,105,48],[21,76,97,95],[21,76,48,42],[97,95,105,48],[97,95,97,118]].forEach(([x0,y0,x1,y1]) => {
      line(x0, y0, x1, y1, 2, 1);
      line(x0, y0, x1, y1, (x) => Math.abs(x - sheen) < 9 ? 1 : 1, 0);
    });

    if (sheen > 30 && sheen < 105) {
      const gx = Math.round(Math.max(30, Math.min(101, sheen)));
      spark(gx, 44 + Math.round((gx - 48) * 0.1), 5);
    }

    flush();
    return canvas;
  };
})();
return nano_alloy_ingot_mono;
},
function(){
const cyber_courier_mono = (() => {
  // 電脳メッセンジャー 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, nx, ny, Math.sqrt(d)) : fn);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph * 4);
    const bob = Math.abs(Math.round(Math.cos(ph * 4) * 4));
    const caseOn = (t % 16) < 8;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Jogging legs & boots (leaning forward right)
    const fLeg = Math.round(step * 8.5);
    const bLeg = -fLeg;
    line(76, 101 - bob, 67 + bLeg, 122, 2, 6);
    rrect(59 + bLeg, 122, 19, 13, 4, (x, y) => y >= 131 ? 2 : dither(x, y, 13.5));
    rect(72 + bLeg, 127, 4, 3, 1);

    line(82, 101 - bob, 93 + fLeg, 122, 2, 6);
    line(82, 101 - bob, 93 + fLeg, 122, (x, y) => dither(x, y, 10.5), 3);
    rrect(86 + fLeg, 122, 19, 13, 4, (x, y) => y >= 131 ? 2 : dither(x, y, 12.2));
    rect(99 + fLeg, 127, 4, 3, 1);

    // 2. Large glowing courier delivery backpack on back
    const bx = 30, by = 59 - bob;
    rrect(bx, by, 38, 46, 6, (x, y) => x < bx + 8 ? dither(x, y, 7.5) : y > by + 34 ? dither(x, y, 14.5) : dither(x, y, 11.2));
    rect(bx + 6, by + 8, 25, 27, (x, y) => {
      if (x === bx + 6 || x === bx + 30 || y === by + 8 || y === by + 34) return 2;
      return caseOn ? 1 : dither(x, y, 4.5);
    });
    if (caseOn) {
      rect(bx + 11, by + 13, 15, 17, (x, y) => (x === bx + 11 && y < by + 20) ? 2 : 1);
      rect(bx + 6, by + 38, 25, 4, 1);
    }
    // Shoulder strap
    line(63, 65 - bob, 86, 86 - bob, 2, 3);
    line(63, 65 - bob, 86, 86 - bob, 1, 0);

    // 3. Lean-forward hooded dark jacket torso
    poly([[63,63-bob],[95,61-bob],[99,103-bob],[61,103-bob]], (x, y) => {
      if (x < 69) return dither(x, y, 6.2);
      if (x > 89) return dither(x, y, 14.2);
      return dither(x, y, 10.5);
    });
    // Crisp trim stripe on jacket hem
    rect(63, 97 - bob, 34, 4, (x, y) => (y === 97 - bob || y === 100 - bob) ? 2 : 1);
    // Front pumping arm
    line(84, 72 - bob, 101 + Math.round(bLeg * 0.6), 86 - bob, 2, 5);
    line(84, 72 - bob, 101 + Math.round(bLeg * 0.6), 86 - bob, 1, 0);
    line(101 + Math.round(bLeg * 0.6), 86 - bob, 112 + Math.round(bLeg * 0.5), 78 - bob, 2, 5);
    ellipse(114 + Math.round(bLeg * 0.5), 78 - bob, 5.2, 5.2, 2);

    // 4. Expressive hooded head
    ellipse(91, 44 - bob, 25, 23, (x, y, nx, ny, d) => {
      if (d > 0.88) return 2;
      if (x < 78) return dither(x, y, 6.5);
      if (y > 55 - bob) return dither(x, y, 14.2);
      return dither(x, y, 10.5);
    });
    poly([[61,44-bob],[74,25-bob],[86,36-bob],[67,57-bob]], (x, y) => dither(x, y, 12.2));
    // Face inside hood opening
    ellipse(97, 46 - bob, 13.5, 13.5, (x, y, nx, ny, d) => d > 0.85 ? 2 : 1);
    // Vivid curved glowing cyber visor
    rrect(86, 38 - bob, 27, 13, 4, (x, y) => {
      if (y === 38 - bob || y === 50 - bob || x === 86 || x === 112) return 2;
      if (y <= 43 - bob && x >= 90 && x <= 107) return 1;
      return dither(x, y, 6.2);
    });
    if (caseOn) {
      px(117, 42 - bob, 1, 2); px(118, 42 - bob, 2, 2); px(116, 42 - bob, 2, 2);
    }

    flush();
    return canvas;
  };
})();
return cyber_courier_mono;
},
function(){
const mecha_engineer_mono = (() => {
  // 宇宙船メカ整備士 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, Math.sqrt(d)) : fn);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swing = Math.sin(ph * 2) * 0.45;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 2);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Sturdy boots & jumpsuit legs
    rect(55, 108, 17, 25, (x, y) => dither(x, y, 6.2));
    rrect(51, 124, 21, 13, 3, 2);
    rect(80, 108, 17, 25, (x, y) => dither(x, y, 4.5));
    rrect(80, 124, 21, 13, 3, 2);

    // 2. Jumpsuit torso (orange-tone -> mid engraved dither) + dark straps & belt
    rrect(51, 70 - bob, 50, 44, 10, (x, y) => dither(x, y, x < 61 ? 3.2 : x > 89 ? 8.2 : 5.2));
    rect(59, 70 - bob, 8, 32, 2);
    rect(84, 70 - bob, 8, 32, 2);
    rect(48, 99 - bob, 55, 8.5, 2);
    rect(70, 99 - bob, 13, 8.5, (x, y) => (x === 70 || x === 82 || y === 99 - bob || y === 107 - bob) ? 2 : 1);

    // Swaying leather tool pouch on left hip
    const sway = Math.round(Math.sin(ph * 2) * 4);
    rrect(38 + sway, 97 - bob, 17, 19, 4, (x, y) => dither(x, y, 12.2));
    rect(40 + sway, 97 - bob, 13, 4, 1);

    // Left arm resting on belt
    line(51, 76 - bob, 40, 93 - bob, 2, 5);
    line(51, 76 - bob, 40, 93 - bob, (x, y) => dither(x, y, 4.5), 3);
    ellipse(40, 95 - bob, 6.2, 5.8, 1);

    // 3. Cheerful head + fluffy hair + friendly eyes & grin
    ellipse(76, 46 - bob, 25, 23, (x, y, d) => d > 0.88 ? 2 : 1);
    ellipse(76, 32 - bob, 26, 13.5, (x, y) => dither(x, y, y < 27 - bob ? 14.2 : 10.8));
    ellipse(55, 42 - bob, 8.5, 10.5, (x, y) => dither(x, y, 11.5));
    ellipse(97, 42 - bob, 8.5, 10.5, (x, y) => dither(x, y, 12.5));
    // Eyes & smile
    rect(65, 48 - bob, 6, 8, 2); px(66, 49 - bob, 1); px(67, 49 - bob, 1);
    rect(82, 48 - bob, 6, 8, 2); px(83, 49 - bob, 1); px(84, 49 - bob, 1);
    rect(72, 59 - bob, 10, 2, 2);

    // Welding goggles perched on forehead
    rect(53, 32 - bob, 46, 4, 2);
    rrect(55, 25 - bob, 19, 15, 4, 2);
    rrect(78, 25 - bob, 19, 15, 4, 2);
    rect(59, 29 - bob, 11, 7, 1); px(60, 30 - bob, 2);
    rect(82, 29 - bob, 11, 7, 1); px(83, 30 - bob, 2);

    // 4. Right arm swinging glowing plasma wrench overhead!
    const ax = 103, ay = 76 - bob;
    const ang = -0.8 + swing;
    const hx = ax + Math.cos(ang + 0.5) * 17;
    const hy = ay + Math.sin(ang + 0.5) * 17;
    line(ax - 4, ay, hx, hy, 2, 5);
    line(ax - 4, ay, hx, hy, (x, y) => dither(x, y, 5.2), 3);
    ellipse(hx, hy, 6.2, 6.2, 1);

    const wx = hx + Math.cos(ang - 0.9) * 34;
    const wy = hy + Math.sin(ang - 0.9) * 34;
    line(hx, hy, wx, wy, 2, 4);
    line(hx, hy, wx, wy, 1, 1);
    ellipse(wx, wy, 9.5, 9.5, (x, y, d) => d > 0.78 ? 2 : (d < 0.45 ? 1 : dither(x, y, 4.5)));
    if (swing < -0.15) {
      spark(wx + 4, wy - 6, 6);
      spark(wx - 8, wy - 10, 2);
      spark(wx + 10, wy + 4, 2);
    }

    flush();
    return canvas;
  };
})();
return mecha_engineer_mono;
},
function(){
const orbital_navigator_mono = (() => {
  // 軌道スター航海士 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, Math.sqrt(d)) : fn);
    }
  }
  function ring(cx, cy, rx, ry, thick, v) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, v, 2);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const capeSway = Math.round(Math.sin(ph * 2) * 5);
    const bob = Math.round(Math.sin(ph * 2) * 2);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Flowing navy navigator mini cape behind torso
    poly([[55,70-bob],[88,70-bob],[88,118],[29+capeSway,122],[36+capeSway,95]], (x, y) => dither(x, y, x < 51 ? 10.5 : 13.8));
    line(31 + capeSway, 120, 86, 116, 1, 0);

    // 2. Legs & white/navy starfleet boots
    rect(61, 105, 13, 27, 2); rect(57, 124, 17, 13, 1);
    rect(78, 105, 13, 27, 2); rect(78, 124, 19, 13, 1);

    // 3. Crisp white & navy starfleet uniform jacket
    rrect(53, 70 - bob, 42, 42, 8, (x, y) => y < 86 - bob ? 1 : dither(x, y, 13.5));
    rect(53, 68 - bob, 42, 6, 2);
    // Epaulets, chest emblem, belt
    rect(48, 68 - bob, 11, 6, (x, y) => (y === 68 - bob || x === 48) ? 2 : 1);
    rect(88, 68 - bob, 11, 6, (x, y) => (y === 68 - bob || x === 98) ? 2 : 1);
    rect(70, 76 - bob, 8, 6, 2);
    rect(53, 95 - bob, 42, 4, 1);

    // 4. Big poised head & swept slate hair
    ellipse(74, 46 - bob, 23, 22, (x, y, d) => d > 0.88 ? 2 : 1);
    ellipse(72, 32 - bob, 25, 13, (x, y) => dither(x, y, y < 27 - bob ? 14.5 : 10.8));
    poly([[48,34-bob],[61,25-bob],[59,53-bob],[46,48-bob]], (x, y) => dither(x, y, 12.2));
    // Calm expressive eyes
    rect(65, 46 - bob, 6, 8, 2); px(66, 47 - bob, 1);
    rect(82, 46 - bob, 6, 8, 2); px(83, 47 - bob, 1);
    px(76, 57 - bob, 2);

    // 5. Right arm extending toward hologram star map
    const fy = Math.round(Math.sin(ph * 4) * 2.5);
    line(91, 76 - bob, 108, 80 - bob + fy, 2, 4);
    line(91, 76 - bob, 108, 80 - bob + fy, 1, 2);
    ellipse(110, 80 - bob + fy, 5.2, 5.2, 1);

    // 6. Rotating holographic star map sphere
    curK = 2;
    const hcx = 118, hcy = 53 + Math.round(Math.sin(ph * 2) * 3.2);
    ellipse(hcx, hcy, 18, 18, (x, y, d) => {
      if (d > 0.86) return 2;
      return ((x + y) & 3) === 0 ? 2 : 1;
    });
    ring(hcx, hcy, 18, 6.2, 2.0, 2);
    ring(hcx, hcy, Math.max(2.5, Math.abs(Math.cos(ph)) * 17), 18, 2.0, 2);
    for (let s = 0; s < 4; s++) {
      const a = ph * 2 + s * Math.PI * 0.5;
      const sx = hcx + Math.cos(a) * 10.5;
      const sy = hcy + Math.sin(a) * 7.5;
      px(sx, sy, 2, 2); px(sx + 1, sy, 2, 2); px(sx, sy + 1, 2, 2);
    }
    spark(hcx, hcy, 4);

    flush();
    return canvas;
  };
})();
return orbital_navigator_mono;
},
function(){
const astro_botanist_mono = (() => {
  // 宇宙植物学者 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, Math.sqrt(d)) : fn);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2);
    const sway = Math.round(Math.sin(ph * 2) * 3.2);
    const lampOn = (t % 16) < 8;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Legs & white lightweight env-suit boots
    rect(55, 108, 15, 23, (x, y) => dither(x, y, 4.5));
    rrect(51, 124, 19, 11, 3, (x, y) => dither(x, y, 8.2));
    rect(78, 108, 15, 23, (x, y) => dither(x, y, 2.5));
    rrect(78, 124, 19, 11, 3, (x, y) => dither(x, y, 6.2));

    // 2. Lightweight white & pastel-green env-suit torso
    rrect(48, 74 - bob, 50, 40, 10, (x, y) => x < 59 ? 1 : dither(x, y, x > 89 ? 6.2 : 2.5));
    rrect(51, 70 - bob, 46, 8.5, 4, (x, y) => dither(x, y, 7.5));
    rect(48, 99 - bob, 50, 6, (x, y) => dither(x, y, 8.2));

    // 3. Round clear astronaut glass helmet
    ellipse(74, 46 - bob, 29, 27, (x, y, d) => {
      if (d > 0.88) return 2;
      if (d > 0.76) return dither(x, y, 4.2);
      return 1;
    });
    // Head/hair inside helmet
    ellipse(74, 48 - bob, 20, 19, (x, y, d) => d > 0.88 ? 2 : 1);
    ellipse(74, 36 - bob, 21, 10.5, (x, y) => dither(x, y, 11.2));
    rect(65, 48 - bob, 4, 6, 2);
    rect(80, 48 - bob, 4, 6, 2);
    rect(72, 57 - bob, 8, 2, 2);
    // Helmet glare arc
    line(53, 34 - bob, 61, 27 - bob, 2, 1);
    line(53, 34 - bob, 61, 27 - bob, 1, 0);
    // Side blinking green lamp pod
    rect(99, 40 - bob, 8, 13, 2);
    rect(103, 44 - bob, 4, 5, lampOn ? 1 : dither(103, 44, 9));
    if (lampOn) spark(108, 45 - bob, 3);

    // 4. Arms cradling round plant dome in front
    line(51, 78 - bob, 51, 93 - bob, 2, 4);
    line(51, 78 - bob, 51, 93 - bob, 1, 2);
    line(97, 78 - bob, 97, 93 - bob, 2, 4);
    line(97, 78 - bob, 97, 93 - bob, (x, y) => dither(x, y, 4.2), 2);

    // Terrarium dome base plate
    ellipse(74, 101 - bob, 23, 7.5, (x, y) => y < 99 - bob ? dither(x, y, 6.2) : dither(x, y, 13.8));
    // Clear dome sphere enclosing glowing twin-leaf sprout
    ellipse(74, 86 - bob, 22, 20, (x, y, d) => {
      if (d > 0.88) return 2;
      if (d > 0.78) return dither(x, y, 5.5);
      return dither(x, y, 1.5);
    });
    // Twin-leaf glowing sprout inside dome (crisp ink rim + stippled leaves)
    line(74, 97 - bob, 74 + sway, 82 - bob, 2, 1);
    ellipse(66 + sway, 81 - bob, 8.2, 5.2, (x, y, d) => d > 0.65 ? 2 : (d < 0.3 ? 1 : dither(x, y, 5.2)));
    ellipse(82 + sway, 81 - bob, 8.2, 5.2, (x, y, d) => d > 0.65 ? 2 : (d < 0.3 ? 1 : dither(x, y, 5.2)));
    spark(74 + sway, 74 - bob, lampOn ? 4 : 2);
    line(59, 76 - bob, 63, 72 - bob, 2, 0);

    // Hands cradling dome sides
    ellipse(53, 93 - bob, 6.2, 5.2, 1);
    ellipse(95, 93 - bob, 6.2, 5.2, 1);

    flush();
    return canvas;
  };
})();
return astro_botanist_mono;
},
function(){
const cyborg_scout_mono = (() => {
  // 義眼のサイボーグ偵察員 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, Math.sqrt(d)) : fn);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const eyeLock = ((t + 16) % 24) >= 14 && ((t + 16) % 24) <= 21;
    const handOpen = Math.sin((t / N) * Math.PI * 2 * 2) > 0;
    const bob = (t % 24) >= 12 ? 2 : 0;
    const sway = Math.round(Math.sin((t / N) * Math.PI * 2 * 2) * 3.2);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Legs & heavy boots
    rect(55, 108, 17, 25, 2); rect(51, 124, 21, 13, 2);
    rect(80, 108, 17, 25, 2); rect(80, 124, 21, 13, 2);

    // 2. Sweeping dark-gray high-collar trench coat
    poly([[48,68-bob],[99,68-bob],[110+sway,116],[42+sway,116]], (x, y) => {
      if (x < 59) return dither(x, y, 7.5);
      if (x > 89) return dither(x, y, 13.8);
      return dither(x, y, 10.5);
    });
    // High dramatic collar wrapping chin
    poly([[48,59-bob],[99,59-bob],[103,74-bob],[44,74-bob]], (x, y) => dither(x, y, 14.2));
    rect(72, 72 - bob, 8, 44, 2);
    line(55, 70 - bob, 68, 89 - bob, 1, 0);
    line(93, 70 - bob, 80, 89 - bob, 1, 0);

    // 3. Head & cool messy dark hair
    ellipse(74, 46 - bob, 23, 21, (x, y, d) => d > 0.88 ? 2 : 1);
    ellipse(74, 32 - bob, 25, 13, (x, y) => dither(x, y, 14.5));
    poly([[48,34-bob],[59,25-bob],[53,51-bob]], 2);
    poly([[97,32-bob],[101,46-bob],[88,40-bob]], 2);
    // Calm normal right eye
    rect(63, 46 - bob, 6, 6, 2); px(64, 47 - bob, 1);
    // Left cyber plate & glowing red optical bionic eye
    rect(78, 42 - bob, 15, 13, (x, y) => (x === 78 || x === 92 || y === 42 - bob || y === 54 - bob) ? 2 : dither(x, y, 9.5));
    ellipse(84, 48 - bob, 5, 5, 2);
    ellipse(84, 48 - bob, 3, 3, 1);
    if (eyeLock) {
      spark(84, 48 - bob, 8);
      px(95, 40 - bob, 2, 2); px(74, 40 - bob, 2, 2);
      px(95, 57 - bob, 2, 2); px(74, 57 - bob, 2, 2);
    }

    // 4. Left arm tucked inside coat
    line(51, 76 - bob, 40, 97 - bob, 2, 5);
    line(51, 76 - bob, 40, 97 - bob, (x, y) => dither(x, y, 9.5), 3);

    // 5. Right gleaming silver cybernetic arm lightly opening & closing
    line(99, 76 - bob, 112, 93 - bob, 2, 5);
    line(99, 76 - bob, 112, 93 - bob, 1, 2);
    ellipse(114, 97 - bob, 6.8, 6.8, (x, y, d) => d > 0.78 ? 2 : 1);
    if (handOpen) {
      line(118, 93 - bob, 125, 91 - bob, 2, 1); line(118, 93 - bob, 125, 91 - bob, 1, 0);
      line(119, 97 - bob, 126, 97 - bob, 2, 1); line(119, 97 - bob, 126, 97 - bob, 1, 0);
      line(117, 102 - bob, 123, 105 - bob, 2, 1);
      line(112, 103 - bob, 112, 108 - bob, 2, 1);
    } else {
      rect(116, 95 - bob, 7, 8, (x, y) => (x === 116 || x === 122 || y === 95 - bob || y === 102 - bob) ? 2 : 1);
    }

    flush();
    return canvas;
  };
})();
return cyborg_scout_mono;
},
function(){
const exo_geologist_mono = (() => {
  // 惑星地質調査員 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, Math.sqrt(d)) : fn);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const scanPhase = ((t + 8) % 24) / 24;
    const scanning = scanPhase < 0.72;
    const tilt = scanning ? 0.35 : -0.15;
    const bob = Math.round(Math.sin(ph * 2) * 2);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Thick yellow hazard suit legs & black sturdy boots
    rect(44, 105, 17, 25, (x, y) => dither(x, y, 4.5));
    rrect(40, 124, 21, 13, 3, 2);
    rect(68, 105, 17, 25, (x, y) => dither(x, y, 2.2));
    rrect(68, 124, 21, 13, 3, 2);

    // 2. Bright yellow hazard suit torso & dark harness straps
    rrect(38, 70 - bob, 50, 42, 10, (x, y) => x < 48 ? 1 : dither(x, y, x > 76 ? 5.2 : 2.0));
    rect(46, 70 - bob, 6, 38, 2);
    rect(72, 70 - bob, 6, 38, 2);
    rect(38, 95 - bob, 50, 6, 2);
    rect(59, 93 - bob, 8.5, 10.5, (x, y) => (x === 59 || x === 67 || y === 93 - bob || y === 103 - bob) ? 2 : 1);

    // 3. Round clear helmet with neck collar ring
    ellipse(63, 44 - bob, 28, 26, (x, y, d) => {
      if (d > 0.88) return 2;
      if (d > 0.76) return dither(x, y, 4.2);
      return 1;
    });
    rect(42, 65 - bob, 42, 8.5, (x, y) => (y === 65 - bob || y === 73 - bob) ? 2 : dither(x, y, 8.5));
    // Face inside helmet
    ellipse(63, 46 - bob, 19, 18, (x, y, d) => d > 0.88 ? 2 : 1);
    rect(55, 44 - bob, 6, 6, 2); px(56, 45 - bob, 1);
    rect(70, 44 - bob, 6, 6, 2); px(71, 45 - bob, 1);
    rect(61, 55 - bob, 10, 2, 2);
    line(42, 32 - bob, 51, 25 - bob, 2, 1);
    line(42, 32 - bob, 51, 25 - bob, 1, 0);

    // 4. Right arm holding tilted sci-fi scanner rod
    const ax = 86, ay = 80 - bob;
    const rx = ax + 15, ry = ay + Math.round(tilt * 13);
    line(ax, ay, rx, ry, 2, 5);
    line(ax, ay, rx, ry, (x, y) => dither(x, y, 3.2), 3);
    ellipse(rx, ry, 6.2, 6.2, 1);

    const tx = rx + Math.cos(tilt) * 21;
    const ty = ry + Math.sin(tilt) * 21;
    line(rx, ry, tx, ty, 2, 3);
    line(rx, ry, tx, ty, 1, 1);
    ellipse(tx, ty, 5.8, 5.8, (x, y, d) => d > 0.72 ? 2 : 1);

    // 5. Expanding translucent fan-shaped scanning beam sweeping forward
    if (scanning) {
      curK = 2;
      const reach = Math.round(9 + Math.sin(Math.min(1, scanPhase / 0.6) * Math.PI) * 29);
      for (let d = 5; d <= reach; d++) {
        const half = Math.round(d * 0.58);
        const bx = Math.round(tx + d);
        for (let dy = -half; dy <= half; dy++) {
          const by = Math.round(ty + d * 0.25 + dy);
          if (d === reach || Math.abs(dy) === half) px(bx, by, 2, 2);
          else if (((bx + by) & 1) === 0) px(bx, by, 1, 2);
          else if (d > reach * 0.55 && ((bx + by) % 4 === 0)) px(bx, by, 2, 2);
        }
      }
      spark(tx, ty, 4);
    }

    flush();
    return canvas;
  };
})();
return exo_geologist_mono;
}
]);
