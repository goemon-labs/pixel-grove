window.pixelBatch("3471-mono",[
function(){
const mag_grapple_gauntlet_mono = (() => {
  // 磁気グラップル籠手 12fps・48コマ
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
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, d) : fn);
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
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    px(cx - 1, cy - 1, 2, 2); px(cx + 1, cy - 1, 2, 2);
    px(cx - 1, cy + 1, 2, 2); px(cx + 1, cy + 1, 2, 2);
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
    const gt = (t + 6) % N;
    let ext = 0;
    if (gt < 8) ext = gt / 8;
    else if (gt < 18) ext = 1;
    else if (gt < 30) ext = 1 - (gt - 18) / 12;
    const hookX = Math.round(95 + ext * 36);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Wrist socket collar
    rect(17, 59, 15, 42, (x, y) => dither(x, y, y < 70 ? 6.5 : y > 88 ? 13.8 : 10.5));
    // 2. Main forearm vambrace (dark silver + vivid light accent stripe)
    poly([[30,55],[76,57],[76,101],[30,103]], (x, y) => {
      if (y < 63) return 1;
      if (y < 73) return dither(x, y, 4.5);
      if (y > 93) return dither(x, y, 13.8);
      return dither(x, y, 10.2);
    });
    // Vivid orange-tone side guard stripe
    poly([[34,74],[72,74],[72,88],[34,88]], (x, y) => {
      if (y === 74 || y === 87) return 2;
      if (y < 79) return 1;
      return dither(x, y, 3.8);
    });
    // 3. Heavy clenched fist & armored knuckles
    rrect(72, 59, 25, 40, 6, (x, y) => {
      if (y < 67) return 1;
      if (y > 89) return dither(x, y, 12.2);
      return dither(x, y, 5.5);
    });
    for (let y = 65; y <= 91; y += 8.5) rect(88, y, 9, 4, 2);
    rrect(74, 91, 17, 11, 4, (x, y) => dither(x, y, 11.2));

    // 4. Mounted magnetic winch spool/reel on top
    rect(44, 40, 30, 19, (x, y) => y < 46 ? 1 : dither(x, y, 9.5));
    ellipse(59, 48, 10.5, 8.5, (x, y, d) => {
      if (d > 0.85) return 2;
      return ((Math.floor(x / 2) + (ext > 0.1 ? t : 0)) % 2 === 0) ? 2 : 1;
    });
    rect(46, 38, 6, 21, (x, y) => (x === 46 || x === 51) ? 2 : dither(x, y, 3.2));
    rect(65, 38, 6, 21, (x, y) => (x === 65 || x === 70) ? 2 : dither(x, y, 3.2));

    // 5. Trailing bright cable when launched
    if (ext > 0.05) {
      curK = 2;
      line(72, 51, hookX - 4, 55, 2, 2);
      line(72, 51, hookX - 4, 55, 1, 0);
      for (let x = 76; x < hookX - 4; x += 8) {
        if (((x + t * 2) % 16) < 6) {
          px(x, 47, 1, 2); px(x, 46, 2, 2);
        }
      }
    }

    // 6. Magnetic grapple claw hook at tip
    curK = 2;
    const hy = 55;
    rect(hookX - 6, hy - 6, 11, 15, (x, y) => (x === hookX - 6 || x === hookX + 4 || y === hy - 6 || y === hy + 8) ? 2 : 1);
    // Twin curved prongs
    const claw = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, 2, 2); line(x0, y0, x1, y1, 1, 0); };
    claw(hookX + 2, hy - 4, hookX + 13, hy - 11);
    claw(hookX + 13, hy - 11, hookX + 8, hy - 4);
    claw(hookX + 2, hy + 4, hookX + 13, hy + 11);
    claw(hookX + 13, hy + 11, hookX + 8, hy + 4);
    px(hookX + 6, hy, 1, 2);
    if (ext > 0.2 && ext < 1.0) spark(hookX + 10, hy, 4);

    flush();
    return canvas;
  };
})();
return mag_grapple_gauntlet_mono;
},
function(){
const stealth_optic_cloak_mono = (() => {
  // 光学迷彩マント 12fps・48コマ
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
    const scanY = 129 - ((t * 2.9) % 72);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Sweeping hooded cloak (no person inside)
    for (let y = 23; y <= 127; y++) {
      let half;
      if (y < 48) half = 17 + (y - 23) * 0.45;
      else if (y < 65) half = 27 + (y - 48) * 1.1;
      else half = 44 + (y - 65) * 0.25;
      const sway = y > 63 ? Math.round(Math.sin((t / N) * Math.PI * 2 + y * 0.068) * ((y - 63) * 0.085)) : 0;
      const xL = Math.round(78 - half + sway);
      const xR = Math.round(78 + half + sway);
      for (let x = xL; x <= xR; x++) {
        // Scalloped waving hem bottom edge
        if (y > 120 && Math.abs(Math.sin((x + sway) * 0.2)) > 0.78) continue;
        // Hood hollow dark opening
        if (y >= 32 && y <= 55 && Math.abs(x - 78) < (y < 42 ? 11.5 : 9.5 - (y - 42) * 0.3)) {
          px(x, y, dither(x, y, 14.5));
          continue;
        }
        // Subtle vertical drape folds
        const fold = Math.sin((x - 78 - sway) * 0.16);
        let d = fold > 0.35 ? 4.8 : fold < -0.45 ? 11.8 : 8.2;
        if (x < xL + 6 && y < 101) d = 1.5;
        if (x > xR - 6) d = 12.8;
        let v = dither(x, y, d);

        // Hexagonal optical camo grid emerging on lower cloak hem!
        if (y >= 72) {
          const hx = (((x - sway) % 12) + 12) % 12;
          const hy = (((y + ((Math.floor((x - sway) / 12) & 1) ? 6 : 0)) % 12) + 12) % 12;
          const onHexEdge = (hx <= 1 || hy <= 1 || (hx === 2 && hy === 2) || (hx === 10 && hy === 2));
          const distScan = Math.abs(y - scanY);
          // Flickering disappearing cloak bottom
          if (y > 110 && ((x + y + Math.floor(t / 2)) % 5 === 0)) continue;
          if (onHexEdge) {
            if (distScan < 8) v = 1;
            else if (distScan < 16 || y > 101) v = 1;
            else v = ((x + y) & 1) ? 1 : 2;
          } else if (distScan < 5 && ((x + y) & 1) === 0) {
            v = 1;
          }
        }
        px(x, y, v);
      }
    }

    // 2. Crisp silver collar clasp bar
    rect(68, 57, 21, 6, (x, y) => (y === 57 || y === 62 || x === 68 || x === 88) ? 2 : 1);
    rect(75, 59, 6, 2, 2);

    // 3. Rising optic sparkle motes off camo hem
    curK = 2;
    for (let k = 0; k < 5; k++) {
      const sx = 40 + k * 19;
      const sy = Math.round(122 - ((t * 4 + k * 14) % 34));
      px(sx, sy, 1, 2); px(sx, sy - 1, 2, 2); px(sx, sy + 1, 2, 2);
      px(sx - 1, sy, 2, 2); px(sx + 1, sy, 2, 2);
    }

    flush();
    return canvas;
  };
})();
return stealth_optic_cloak_mono;
},
function(){
const glowing_nebula_mono = (() => {
  // 発光星雲 12fps・48コマ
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
    for (let i = -r - 1; i <= r + 1; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (Math.abs(i) + Math.abs(j) <= 2) px(cx + i, cy + j, 1, 2);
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

  const lobes = [
    [78, 76, 36, 29, 0.0],
    [44, 65, 27, 21, 1.3],
    [112, 74, 27, 21, 2.5],
    [67, 42, 23, 19, 3.7],
    [99, 105, 25, 19, 4.9],
    [53, 103, 23, 19, 5.8],
    [107, 44, 19, 17, 0.8],
    [34, 84, 17, 15, 2.1]
  ];
  const stars = [
    [78, 74, 6, 0],
    [48, 63, 4, 12],
    [105, 78, 4, 24],
    [65, 46, 3, 36],
    [93, 101, 4, 18],
    [110, 44, 3, 6],
    [55, 103, 3, 30]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.fill(0); kind.fill(0);

    const lox = [], loy = [], lirx = [], liry = [], lmx = [], lmy = [];
    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      lox[i] = l[0] + Math.sin(ph + l[4]) * 4.2;
      loy[i] = l[1] + Math.cos(ph + l[4]) * 3.4;
      lirx[i] = 1 / (l[2] * l[2]);
      liry[i] = 1 / (l[3] * l[3]);
      lmx[i] = l[2] * 1.25;
      lmy[i] = l[3] * 1.25;
    }

    // Organic marbled cosmic gas cloud (no box background)
    for (let y = 17; y <= 137; y++) {
      const syWave = Math.sin(ph + y * 0.042) * 1.1;
      for (let x = 17; x <= 137; x++) {
        let field = 0;
        for (let i = 0; i < lobes.length; i++) {
          const dx = x - lox[i];
          if (dx > lmx[i] || dx < -lmx[i]) continue;
          const dy = y - loy[i];
          if (dy > lmy[i] || dy < -lmy[i]) continue;
          const d2 = dx * dx * lirx[i] + dy * dy * liry[i];
          if (d2 < 1.35) field += 1.25 - Math.sqrt(d2);
        }
        if (field < 0.36) continue;
        const swirl = Math.sin((x - 78) * 0.068 + (y - 76) * 0.052 + syWave);
        let d;
        if (field > 1.85) d = swirl > 0 ? 1.0 : 3.2;
        else if (field > 1.22) d = swirl > 0.2 ? 3.5 : swirl < -0.22 ? 6.5 : 10.5;
        else if (field > 0.72) d = swirl > 0.12 ? 5.8 : swirl < -0.18 ? 9.5 : 12.2;
        else d = 14.2;
        // Subtle crisp woodcut filament contour lines
        if (Math.abs(swirl) < 0.04 && field > 0.65) d = 1.0;
        px(x, y, dither(x, y, d), 1);
      }
    }

    // Young sparkling white stars embedded in gas cloud
    stars.forEach(([sx, sy, baseR, offset]) => {
      const tw = (t + offset) % 24;
      const r = tw < 4 ? baseR + 4 : tw < 8 ? baseR + 2 : baseR;
      spark(sx, sy, r);
    });

    flush();
    return canvas;
  };
})();
return glowing_nebula_mono;
},
function(){
const pulsar_neutron_star_mono = (() => {
  // パルサー中性子星 12fps・48コマ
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

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 1);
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
    const ang = -0.62 + Math.sin(ph * 2) * 0.36;
    const bright = 0.5 + 0.5 * Math.cos(ph * 4);
    buf.fill(0); kind.fill(0);
    const cx = 76, cy = 76;
    const cR = Math.cos(ang + 1.57), sR = Math.sin(ang + 1.57);

    // 1. Rear magnetic accretion ring
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      if (Math.sin(a) >= 0) continue;
      const rx = Math.cos(a) * 38, ry = Math.sin(a) * 12;
      const x = cx + rx * cR - ry * sR;
      const y = cy + rx * sR + ry * cR;
      const v = ((i + t) % 6 < 2) ? 1 : 2;
      px(x, y, v, 1); px(x + 1, y, 2, 1);
    }

    // 2. Twin sharp diagonal polar light beams
    [-1, 1].forEach((dir) => {
      const dx = Math.cos(ang + Math.PI * 0.5) * dir;
      const dy = Math.sin(ang + Math.PI * 0.5) * dir;
      const nx = -dy, ny = dx;
      const len = 61;
      for (let d = 9; d <= len; d++) {
        const w = 2.6 + (d / len) * (bright > 0.4 ? 8.2 : 6.0);
        for (let k = -Math.ceil(w); k <= Math.ceil(w); k++) {
          const pxX = cx + dx * d + nx * k;
          const pxY = cy + dy * d + ny * k;
          const ad = Math.abs(k) / w;
          let v;
          if (ad > 0.85) v = 2;
          else if (ad < 0.36) v = 1;
          else if (ad < 0.68) v = dither(pxX, pxY, d < 42 ? 2.5 : 5.5);
          else v = ((d + Math.round(k) + t) & 1) ? 2 : 1;
          px(pxX, pxY, v, 2);
        }
      }
    });

    // 3. Dazzling high-density neutron star core
    ellipse(cx, cy, 17, 17, (x, y, d) => {
      if (d > 0.88) return 2;
      if (d < 0.52) return 1;
      return dither(x, y, d * 9.5);
    });
    // Cross glare rays
    for (let i = -12; i <= 12; i++) {
      if (Math.abs(i) > 7) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    }

    // 4. Front magnetic accretion ring
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      if (Math.sin(a) < 0) continue;
      const rx = Math.cos(a) * 38, ry = Math.sin(a) * 12;
      const x = cx + rx * cR - ry * sR;
      const y = cy + rx * sR + ry * cR;
      px(x, y - 1, 2, 1);
      px(x, y, ((i + t) % 5 < 2) ? 1 : 2, 1);
      px(x, y + 1, 2, 1);
    }

    // 5. Orbiting cosmic dust motes
    for (let i = 0; i < 8; i++) {
      const a = ph + i * Math.PI * 0.25;
      const rad = 34 + (i % 3) * 10;
      const sx = cx + Math.cos(a) * rad;
      const sy = cy + Math.sin(a) * rad * 0.8;
      if ((i + t) % 3 !== 0) {
        px(sx, sy, 1, 2); px(sx + 1, sy, 2, 2); px(sx - 1, sy, 2, 2);
        px(sx, sy + 1, 2, 2); px(sx, sy - 1, 2, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return pulsar_neutron_star_mono;
},
function(){
const binary_star_pair_mono = (() => {
  // 連星ペア 12fps・48コマ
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
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 1);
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
    buf.fill(0); kind.fill(0);
    const cx = 78, cy = 78;

    const bx = cx + Math.cos(ph) * 34;
    const by = cy + Math.sin(ph) * 19;
    const ox = cx - Math.cos(ph) * 34;
    const oy = cy - Math.sin(ph) * 19;
    const bFront = Math.sin(ph) >= 0;

    // 1. Subtle dotted orbital ring
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      if (i % 2 === 0) px(cx + Math.cos(a) * 36, cy + Math.sin(a) * 21, 2, 2);
    }

    // 2. Swaying plasma bridge stream connecting the two stars
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const sx = bx + (ox - bx) * u;
      const sy = by + (oy - by) * u + Math.sin(u * Math.PI * 2 - ph * 3) * 6.8;
      ellipse(sx, sy, 4.4, 4.4, (x, y, d) => d > 0.72 ? 2 : ((i + t) % 5 === 0 ? 1 : dither(x, y, 4.2)));
    }

    const drawBlue = () => {
      const r = bFront ? 25 : 20;
      ellipse(bx, by, r, r, (x, y, d) => {
        if (d > 0.88) return 2;
        if (d > 0.68) return dither(x, y, 5.2);
        if (d > 0.36) return dither(x, y, 1.5);
        return 1;
      });
      spark(bx - 4, by - 4, 5);
    };
    const drawOrange = () => {
      const r = bFront ? 21 : 26;
      ellipse(ox, oy, r, r, (x, y, d) => {
        if (d > 0.88) return 2;
        if (d > 0.65) return dither(x, y, 11.8);
        if (d > 0.35) return dither(x, y, 7.2);
        return dither(x, y, 2.2);
      });
      spark(ox - 4, oy - 4, 5);
    };

    if (bFront) { drawOrange(); drawBlue(); }
    else { drawBlue(); drawOrange(); }

    // Tiny plasma spark flecks near bridge
    px(cx + Math.round(Math.cos(ph * 3) * 13), cy - 13, 1, 2);
    px(cx - Math.round(Math.sin(ph * 2) * 17), cy + 13, 2, 2);

    flush();
    return canvas;
  };
})();
return binary_star_pair_mono;
},
function(){
const supernova_shell_mono = (() => {
  // 超新星残骸 12fps・48コマ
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
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 2);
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
    const pulse = Math.sin(ph * 2) * 4.2;
    const cx = 78, cy = 78;
    buf.fill(0); kind.fill(0);

    // 1. Lacy expanding supernova gas shell filaments
    for (let y = 14; y <= 141; y++) {
      for (let x = 14; x <= 141; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 66 || r < 22) continue;
        const a = Math.atan2(dy, dx);
        const baseR = 48 + pulse + Math.sin(a * 7 + ph * 0.5) * 5.2 + Math.cos(a * 4 - ph) * 3.8;
        const diff = Math.abs(r - baseR);
        if (diff < 11.5) {
          const lace = Math.sin(a * 11 + r * 0.26) * Math.cos(a * 6 - r * 0.19 + ph);
          if (lace > -0.22 || diff < 4.0) {
            const warm = Math.sin(a * 3 + 0.5) > 0;
            let v;
            if (diff < 3.4) v = 1;
            else if (diff < 7.2) v = dither(x, y, warm ? 8.5 : 3.5);
            else v = dither(x, y, warm ? 12.2 : 9.2);
            px(x, y, v, 1);
          }
        }
        // Inner lacy tendrils
        const inR = 29 + pulse * 0.6;
        if (Math.abs(r - inR) < 4.6 && Math.sin(a * 9 - ph * 2) > 0.15) {
          px(x, y, dither(x, y, Math.sin(a * 4) > 0 ? 7.5 : 2.5), 1);
        }
      }
    }

    // 2. Central tiny white remnant neutron star
    ellipse(cx, cy, 8.8, 8.8, (x, y, d) => d > 0.72 ? 2 : 1);
    spark(cx, cy, Math.sin(ph * 4) > 0 ? 11 : 8);

    // 3. Twinkling stardust motes
    const dust = [
      [53, 59, 0], [103, 57, 8], [55, 97, 16], [101, 97, 24],
      [78, 42, 32], [42, 80, 40], [114, 78, 12], [80, 112, 28]
    ];
    dust.forEach(([dx, dy, off]) => {
      if (((t + off) % 16) < 7) spark(dx, dy, 2);
    });

    flush();
    return canvas;
  };
})();
return supernova_shell_mono;
},
function(){
const asteroid_cluster_mono = (() => {
  // 小惑星クラスター 12fps・48コマ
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

  const rocks = [
    { cx: 63, cy: 67, r: 29, spd: 1, ph: 0.0 },
    { cx: 108, cy: 48, r: 20, spd: -2, ph: 1.2 },
    { cx: 101, cy: 101, r: 22, spd: 1, ph: 2.4 },
    { cx: 40, cy: 105, r: 16, spd: 2, ph: 3.8 },
    { cx: 38, cy: 36, r: 14, spd: -1, ph: 5.0 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.fill(0); kind.fill(0);

    rocks.forEach((rk, ri) => {
      const bob = Math.round(Math.sin(ph + rk.ph) * 2.5);
      const rcx = rk.cx;
      const rcy = rk.cy + bob;
      const rot = ph * rk.spd + rk.ph;
      for (let y = Math.floor(rcy - rk.r - 6); y <= Math.ceil(rcy + rk.r + 6); y++) {
        for (let x = Math.floor(rcx - rk.r - 6); x <= Math.ceil(rcx + rk.r + 6); x++) {
          const dx = x - rcx, dy = y - rcy;
          const a = Math.atan2(dy, dx);
          const rr = rk.r * (0.86 + 0.14 * Math.sin(a * 3 + rot) + 0.08 * Math.cos(a * 5 - rot * 0.7));
          const d = Math.hypot(dx, dy);
          if (d > rr) continue;
          const lx = dx / rr, ly = dy / rr;
          const light = -lx * 0.55 - ly * 0.65;
          let tone = light > 0.45 ? 1.8 : light > 0.15 ? 4.8 : light > -0.25 ? 8.2 : light > -0.6 ? 11.8 : 14.5;
          // Rotating surface crater pits
          const crD = Math.hypot(lx - Math.cos(rot) * 0.35, ly - Math.sin(rot) * 0.25);
          if (crD < 0.26 && rk.r > 15) {
            tone = crD < 0.17 ? 14.5 : (lx > Math.cos(rot) * 0.35 ? 1.2 : 10.2);
          }
          px(x, y, dither(x, y, tone), 1);
        }
      }
      // Glittering embedded metallic ore vein
      const ox = rcx + Math.round(Math.cos(rot + 0.8) * (rk.r * 0.46));
      const oy = rcy + Math.round(Math.sin(rot + 0.8) * (rk.r * 0.36));
      const glint = ((t + ri * 9) % 16) < 4;
      px(ox, oy, 1, 1); px(ox + 1, oy, 1, 1); px(ox, oy + 1, 1, 1);
      if (glint) spark(ox, oy, 4);
    });

    flush();
    return canvas;
  };
})();
return asteroid_cluster_mono;
},
function(){
const volcanic_exoplanet_mono = (() => {
  // 灼熱の系外惑星 12fps・48コマ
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
    const breathe = Math.sin(ph * 2);
    const cx = 78, cy = 78, R = 55;
    buf.fill(0); kind.fill(0);

    for (let y = cy - R - 1; y <= cy + R + 1; y++) {
      for (let x = cx - R - 1; x <= cx + R + 1; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

        const n1 = Math.sin(lon * 3.0 + Math.sin(lat * 4.0) * 1.1);
        const n2 = Math.cos(lat * 5.0 - Math.cos(lon * 2.0) * 1.3);
        const ridge = Math.abs(n1 + n2 * 0.65);

        const light = -nx * 0.48 - ny * 0.52 + nz * 0.55;
        let v;
        if (ridge < 0.14) {
          v = 1;
        } else if (ridge < 0.28) {
          v = breathe > -0.2 ? 1 : dither(x, y, 3.2);
        } else if (ridge < 0.42) {
          v = dither(x, y, 6.2);
        } else {
          // Dark obsidian basalt crust
          const crust = light > 0.65 ? 8.2 : light > 0.35 ? 11.2 : light > -0.1 ? 13.8 : 15.2;
          v = dither(x, y, crust);
          if (nz < 0.25 && nx < 0 && ridge < 0.7) v = dither(x, y, 5.8);
        }
        if (r > R - 3 && light < -0.25) v = 2;
        px(x, y, v, 1);
      }
    }

    // Top-left atmospheric specular arc
    px(38, 46, 1, 2); px(40, 44, 1, 2); px(42, 42, 1, 2);
    // Drifting volcanic ember spark
    const ey = 55 - ((t * 2.4) % 26);
    px(137, ey, 1, 2); px(137, ey - 1, 2, 2); px(137, ey + 1, 2, 2);

    flush();
    return canvas;
  };
})();
return volcanic_exoplanet_mono;
},
function(){
const ice_exoplanet_mono = (() => {
  // 氷結の系外惑星 12fps・48コマ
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
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, fn(i, j), 2);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    px(cx - 1, cy - 1, 2, 2); px(cx + 1, cy - 1, 2, 2);
    px(cx - 1, cy + 1, 2, 2); px(cx + 1, cy + 1, 2, 2);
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
    const cx = 78, cy = 84, R = 50;
    buf.fill(0); kind.fill(0);

    // 1. Subtle outer atmospheric halo ring
    ring(cx, cy, R + 4.5, R + 4.5, 2.2, (x, y) => ((x + y) & 1) ? 1 : 2);

    // 2. Main frozen rotating spherical ice planet
    for (let y = cy - R - 1; y <= cy + R + 1; y++) {
      for (let x = cx - R - 1; x <= cx + R + 1; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

        const crack1 = Math.abs(Math.sin(lon * 3.0 + Math.cos(lat * 4.2) * 0.9));
        const crack2 = Math.abs(Math.sin(lat * 5.0 - lon * 2.2 + 0.6));
        const band = Math.sin(lat * 6.0 + lon * 1.2) > 0.55;
        const light = -nx * 0.55 - ny * 0.5 + nz * 0.45;
        let v;
        if (crack1 < 0.14 || (crack2 < 0.11 && ny > -0.5)) v = 2;
        else if (crack1 < 0.24) v = dither(x, y, 9.8);
        else if (Math.abs(ny) > 0.72) v = light > 0.05 ? 1 : dither(x, y, 2.2);
        else if (light > 0.62) v = 1;
        else if (light > 0.32) v = band ? 1 : dither(x, y, 2.2);
        else if (light > 0.02) v = dither(x, y, band ? 2.5 : 5.2);
        else if (light > -0.32) v = dither(x, y, band ? 6.2 : 9.2);
        else v = dither(x, y, 12.2);
        if (r > R - 4.5 && nx > 0.2 && ny > 0.1) v = 2;
        px(x, y, v, 1);
      }
    }

    // 3. Cryovolcanic ice plume erupting from top surface (airy frost spray!)
    const u = ((t + 10) % 36) / 36;
    if (u < 0.88) {
      const baseX = 70, baseY = 34;
      const plumeH = Math.sin(Math.min(1, u / 0.72) * Math.PI) * 23;
      for (let h = 1; h <= Math.round(plumeH); h++) {
        const k = h / Math.max(1, plumeH);
        const halfW = 1.5 + k * 9.5;
        const py = baseY - h;
        for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
          const ad = Math.abs(dx) / halfW;
          if (ad > 0.85) {
            if (((h + dx + t) & 1) === 0) px(baseX + dx, py, 1, 2);
          } else if (ad < 0.45 && k < 0.75) {
            px(baseX + dx, py, 1, 2);
          } else if (((h + dx) & 1) === 0) {
            px(baseX + dx, py, ((dx + h) & 2) ? 1 : 2, 2);
          }
        }
      }
      if (u > 0.2 && u < 0.85) {
        spark(baseX - 8, baseY - Math.round(plumeH) - 1, 3);
        spark(baseX + 7, baseY - Math.round(plumeH) + 2, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return ice_exoplanet_mono;
},
function(){
const crystal_alien_flora_mono = (() => {
  // 異星の発光結晶草 12fps・48コマ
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
    const open = Math.sin(ph * 2) * 4.5;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Curved dark alien stem (no ground slab)
    for (let y = 72; y <= 133; y++) {
      const u = (y - 72) / 61;
      const sx = 78 + Math.sin(u * Math.PI * 0.9) * 7.5;
      const w = 5.5 - (1 - u) * 1.3;
      ellipse(sx, y, w, 3.8, (x, y0) => dither(x, y0, x < sx - 1 ? 8.2 : x > sx + 2 ? 14.2 : 11.5));
    }
    ellipse(80, 131, 11.5, 6.2, (x, y) => dither(x, y, y < 129 ? 9.2 : 14.5));

    // Twin curled alien leaves flanking stem with bright center veins
    poly([[76,110],[40,97],[46,89],[78,101]], (x, y) => dither(x, y, y < 97 ? 9.5 : 13.8));
    poly([[82,105],[116,93],[110,84],[80,97]], (x, y) => dither(x, y, y < 93 ? 10.5 : 14.2));
    line(46, 93, 72, 103, 1, 0);
    line(110, 89, 84, 99, 1, 0);

    // Calyx cup
    ellipse(78, 76, 16, 8.5, (x, y) => dither(x, y, y < 74 ? 9.2 : 14.5));

    // 2. Faceted translucent crystal flower petals radiating
    const drawPetal = (ang, len, wid, isPink) => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const tipX = 78 + dx * len, tipY = 70 + dy * len;
      const mX = 78 + dx * (len * 0.58), mY = 70 + dy * (len * 0.58);
      const pts = [
        [78 + nx * 4, 70 + ny * 4],
        [mX + nx * wid, mY + ny * wid],
        [tipX, tipY],
        [mX - nx * wid, mY - ny * wid],
        [78 - nx * 4, 70 - ny * 4]
      ];
      curK = 1;
      poly(pts, (x, y) => {
        const side = (x - 78) * nx + (y - 70) * ny;
        if (isPink) return side < 0 ? 1 : dither(x, y, 5.2);
        return side < 0 ? dither(x, y, 2.2) : dither(x, y, 8.5);
      });
      line(78, 70, tipX, tipY, 2, 0);
      line(78 + nx, 70 + ny, tipX, tipY, 1, 0);
      line(pts[1][0], pts[1][1], tipX, tipY, 2, 0);
      line(pts[3][0], pts[3][1], tipX, tipY, 2, 0);
      px(tipX, tipY, 1, 1);
    };

    drawPetal(-Math.PI * 0.5 - 0.85 - open * 0.038, 42, 11, true);
    drawPetal(-Math.PI * 0.5 + 0.85 + open * 0.038, 42, 11, true);
    drawPetal(-Math.PI * 0.5 - 0.42 - open * 0.02, 48, 12, false);
    drawPetal(-Math.PI * 0.5 + 0.42 + open * 0.02, 48, 12, false);
    drawPetal(-Math.PI * 0.5, 52, 10.5, true);

    // Center luminous pistil core
    ellipse(78, 67, 8, 6.8, (x, y, nx, ny, d) => d > 0.72 ? 2 : 1);
    px(76, 65, 2, 1); px(80, 65, 2, 1);

    // Floating luminous spore motes drifting gently upward
    const spores = [[38, 0], [55, 12], [99, 24], [116, 36], [67, 18], [91, 6]];
    spores.forEach(([sx, off]) => {
      const u = ((t + off) % 36) / 36;
      const py = Math.round(80 - u * 61);
      const pxX = sx + Math.round(Math.sin(u * Math.PI * 2 + off) * 4);
      px(pxX, py, 1, 2); px(pxX + 1, py, 2, 2); px(pxX, py + 1, 2, 2);
    });

    flush();
    return canvas;
  };
})();
return crystal_alien_flora_mono;
}
]);
