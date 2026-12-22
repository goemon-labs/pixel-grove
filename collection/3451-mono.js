window.pixelBatch("3451-mono",[
function(){
const holo_billboard_pole_mono = (() => {
  // ホログラム広告塔 12fps・48コマ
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
    const isFn = typeof v === "function";
    for (;;) {
      if (r <= 0) px(ax, ay, isFn ? v(ax, ay) : v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, isFn ? v(ax + ox, ay + oy) : v);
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

  const verts = [
    [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
    [-1,-1, 1],[1,-1, 1],[1,1, 1],[-1,1, 1]
  ];
  const faces = [
    [0,1,2,3, 1.5], [4,5,6,7, 8.8],
    [0,1,5,4, 4.2], [2,3,7,6, 11.4],
    [0,3,7,4, 6.2], [1,2,6,5, 2.8]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ang = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ang * 2) * 2);
    buf.fill(0); kind.fill(0);

    // 1. Heavy pedestal base (dark machined metal with crisp white bevels)
    curK = 1;
    poly([[48,139],[108,139],[101,126],[55,126]], (x, y) => {
      if (y <= 128) return 1;
      return dither(x, y, x < 72 ? 8.5 : x < 92 ? 11.5 : 13.5);
    });
    rect(48, 137, 60, 7, (x, y) => {
      if (y === 137 || y === 143) return 2;
      if (y === 138) return x < 86 ? 1 : dither(x, y, 6);
      return dither(x, y, x < 68 ? 11.5 : 14.2);
    });
    // Bolts on pedestal
    [[56,132],[99,132],[55,140],[100,140]].forEach(([bx, by]) => {
      rect(bx, by, 3, 3, 2);
      px(bx + 1, by + 1, 1);
    });
    // Collar mount
    rect(61, 117, 34, 9, (x, y) => {
      if (y === 117 || y === 125) return 2;
      if (y === 118) return 1;
      return dither(x, y, x < 74 ? 9.5 : 13.0);
    });

    // 2. Ribbed vertical column
    for (let y = 86; y <= 118; y++) {
      const seam = (y % 8 === 0 || y % 8 === 1);
      rect(67, y, 22, 1, (x) => {
        if (x === 67 || x === 88) return 2;
        if (seam) return 2;
        if (x <= 70) return 1;
        if (x <= 73) return dither(x, y, 3.5);
        if (x <= 79) return dither(x, y, 8.8);
        return dither(x, y, 13.5);
      });
    }
    // Side conduit pipes
    line(62, 117, 62, 92, 2, 1);
    line(61, 116, 61, 93, 1, 0);
    line(93, 117, 93, 92, 2, 1);
    line(94, 116, 94, 93, 1, 0);
    // Center indicator bar (blinks)
    const ledOn = (t % 24) < 12;
    rect(75, 96, 6, 10, 2);
    rect(76, 97, 4, 8, (x, y) => ledOn ? (y < 100 && x < 79 ? 1 : dither(x, y, 2)) : dither(x, y, 11));
    if (ledOn) spark(78, 99, 3);

    // 3. Top projector emitter dish
    poly([[46,79],[110,79],[98,90],[58,90]], (x, y) => {
      if (y === 89) return 2;
      if (y <= 81 && x < 92) return 1;
      return dither(x, y, y < 84 ? 8.5 : 13.0);
    });
    rect(46, 77, 64, 4, (x, y) => (y === 77 || y === 80) ? 2 : (x < 88 ? 1 : dither(x, y, 6)));
    // Glowing lens aperture
    curK = 2;
    rect(55, 73, 46, 4, (x, y) => (y === 73 || y === 76 || x === 55 || x === 100) ? 2 : 1);
    // Projection fan light rays (airy woodcut stipple streaks)
    for (let y = 65; y <= 72; y++) {
      const half = 22 + (72 - y) * 5;
      for (let x = 78 - half; x <= 78 + half; x++) {
        if ((x + y * 2 + t) % 5 === 0) px(x, y, 2, 2);
        else if ((x - y + t) % 7 === 0) px(x, y, 1, 2);
      }
    }

    // 4. Translucent floating hologram screen (two-tone split: airy left, denser right)
    const fx0 = 24, fx1 = 131;
    const fy0 = 14 + bob, fy1 = 64 + bob;
    // Outer frame border (thick inked rim + crisp white inner tube)
    rect(fx0, fy0, fx1 - fx0 + 1, fy1 - fy0 + 1, (x, y) => {
      const dx = Math.min(x - fx0, fx1 - x);
      const dy = Math.min(y - fy0, fy1 - y);
      const edge = Math.min(dx, dy);
      if (edge === 0 || edge === 4) return 2;
      if (edge >= 1 && edge <= 3) {
        const rightSide = x > 78;
        if (edge === 2) return 1;
        return rightSide ? dither(x, y, 5.5) : 1;
      }
      // Interior translucent field
      const splitX = 81 + Math.round((y - (fy0 + 25)) * 0.45);
      const scanStripe = (y % 4 === 0);
      if (x > splitX) {
        // Pink-side hologram tone: delicate woodcut cross-band dither
        return scanStripe ? dither(x, y, 5.5) : dither(x, y, 2.2);
      }
      // Cyan-side hologram tone: airy near-white scan field
      return scanStripe ? dither(x, y, 3.0) : dither(x, y, 0.8);
    });
    // Crisp corner brackets
    const drawCorner = (cx, cy, sx, sy) => {
      rect(sx > 0 ? cx : cx - 12, sy > 0 ? cy : cy - 3, 13, 4, (x, y) => {
        const bx = sx > 0 ? x - cx : cx - x;
        const by = sy > 0 ? y - cy : cy - y;
        return (bx === 0 || bx === 12 || by === 0 || by === 3) ? 2 : 1;
      });
      rect(sx > 0 ? cx : cx - 3, sy > 0 ? cy : cy - 12, 4, 13, (x, y) => {
        const bx = sx > 0 ? x - cx : cx - x;
        const by = sy > 0 ? y - cy : cy - y;
        return (bx === 0 || bx === 3 || by === 0 || by === 12) ? 2 : 1;
      });
    };
    drawCorner(fx0 - 2, fy0 - 2, 1, 1);
    drawCorner(fx1 + 2, fy0 - 2, -1, 1);
    drawCorner(fx0 - 2, fy1 + 2, 1, -1);
    drawCorner(fx1 + 2, fy1 + 2, -1, -1);

    // Side decorative non-text HUD bars
    const drawBar = (x, y, w, dark) => {
      rect(x, y, w, 5, (px0, py0) => {
        if (px0 === x || px0 === x + w - 1 || py0 === y || py0 === y + 4) return 2;
        return dark ? dither(px0, py0, 9.5) : 1;
      });
    };
    drawBar(fx0 + 9, fy0 + 10, 14, false);
    drawBar(fx0 + 9, fy0 + 19, 10, true);
    drawBar(fx0 + 9, fy0 + 28, 16, false);
    drawBar(fx1 - 23, fy0 + 10, 14, true);
    drawBar(fx1 - 19, fy0 + 19, 10, false);
    drawBar(fx1 - 25, fy0 + 28, 16, true);

    // 5. Rotating 3D geometric cube inside holo frame
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const cb = Math.cos(0.45), sb = Math.sin(0.45);
    const proj = verts.map(([x, y, z]) => {
      const x1 = x * ca + z * sa;
      const z1 = -x * sa + z * ca;
      const y2 = y * cb - z1 * sb;
      const z2 = y * sb + z1 * cb;
      const sc = 15.6 / (1 + z2 * 0.14);
      return [78 + x1 * sc, 39 + bob + y2 * sc, z2];
    });
    const order = faces.map((f, idx) => ({
      f, idx, z: (proj[f[0]][2] + proj[f[1]][2] + proj[f[2]][2] + proj[f[3]][2]) / 4
    })).sort((a, b) => b.z - a.z);
    for (const o of order.slice(2)) {
      const f = o.f;
      const pts = [0,1,2,3].map(k => [proj[f[k]][0], proj[f[k]][1]]);
      poly(pts, (x, y) => dither(x, y, f[4]));
      for (let e = 0; e < 4; e++) {
        const a = pts[e], b = pts[(e + 1) & 3];
        line(a[0], a[1], b[0], b[1], 2, 1);
        line(a[0], a[1], b[0], b[1], 1, 0);
      }
    }

    // 6. Horizontal scanline sweeping smoothly bottom -> top
    const scanY = fy1 - 5 - ((t * 2) % 40);
    if (scanY > fy0 + 5 && scanY < fy1 - 5) {
      for (let x = fx0 + 5; x <= fx1 - 5; x++) {
        px(x, scanY - 1, 2, 2);
        px(x, scanY, 1, 2);
        px(x, scanY + 1, (x & 1) ? 1 : 2, 2);
        if (scanY + 2 < fy1 - 5 && (x % 3 === 0)) px(x, scanY + 2, 2, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return holo_billboard_pole_mono;
},
function(){
const cyber_neon_lamp_mono = (() => {
  // サイバー街灯 12fps・48コマ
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
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    const isFn = typeof v === "function";
    for (;;) {
      if (r <= 0) px(ax, ay, isFn ? v(ax, ay) : v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, isFn ? v(ax + ox, ay + oy) : v);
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
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Compact pedestal base (no road)
    poly([[24,135],[64,135],[57,124],[31,124]], (x, y) => {
      if (y <= 126) return 1;
      return dither(x, y, x < 42 ? 9.5 : 13.5);
    });
    rect(24, 134, 40, 6, (x, y) => y === 134 || y === 139 ? 2 : dither(x, y, x < 40 ? 11 : 14.5));
    rect(33, 114, 22, 10, (x, y) => x < 38 ? 1 : dither(x, y, x < 44 ? 9 : 13.5));

    // 2. Angled obsidian smart pole shaft
    poly([[34,114],[51,114],[51,70],[34,70]], (x, y) => {
      if (x <= 36) return 1;
      if (x <= 39) return dither(x, y, 5.5);
      if (x <= 44) return dither(x, y, 12.2);
      return dither(x, y, 14.8);
    });
    // Knee bend joint
    poly([[32,72],[53,72],[65,42],[46,38]], (x, y) => {
      const d = x - (34 + (72 - y) * 0.4);
      if (d < 3) return 1;
      if (d < 7) return dither(x, y, 6);
      return dither(x, y, 13.8);
    });
    rect(34, 67, 19, 6, (x, y) => (y === 67 || y === 72) ? 2 : (y === 68 ? 1 : dither(x, y, 10.5)));
    // Upper diagonal segment
    poly([[46,42],[63,46],[85,25],[72,17]], (x, y) => y < 27 ? dither(x, y, 6.5) : dither(x, y, 12.5));
    // Cantilevered head arm
    poly([[69,17],[123,17],[127,27],[72,32]], (x, y) => {
      if (y <= 19) return 1;
      if (y <= 22) return dither(x, y, 6.0);
      return dither(x, y, 13.5);
    });
    line(72, 21, 120, 21, 1, 0);
    // Steel bolt seams on lower shaft
    rect(35, 97, 15, 2, 2);
    rect(35, 84, 15, 2, 2);
    px(37, 69, 1); px(55, 45, 1); px(75, 20, 1);

    // 3. Pulsing magenta side neon strip travelling bottom -> top
    const pulsePos = (t / N) * 92;
    const stripTone = (s) => {
      let d = Math.abs(s - pulsePos);
      if (d > 46) d = 92 - d;
      if (d < 8) return 1;
      if (d < 16) return ((Math.round(s) & 1) === 0) ? 1 : 2;
      return 2;
    };
    for (let y = 110; y >= 72; y--) {
      px(42, y, 2, 1); px(44, y, 2, 1);
      const v = stripTone(110 - y);
      px(43, y, v, 1);
      if (v === 1 && ((110 - y) % 3 === 0)) px(42, y, 1, 1);
    }
    line(43, 72, 57, 40, (x, y) => stripTone(38 + (72 - y)), 0);
    line(42, 72, 56, 40, 2, 0);
    line(57, 40, 76, 23, (x, y) => stripTone(70 + (40 - y)), 0);

    // 4. Glowing cyan LED bar under luminaire head
    const breath = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2 * 2);
    curK = 2;
    rect(75, 29, 48, 7, (x, y) => {
      if (y === 29 || y === 35 || x === 75 || x === 122) return 2;
      if (y === 32 || y === 33) return 1;
      return breath > 0.4 ? 1 : dither(x, y, 3.0);
    });
    spark(99, 32, breath > 0.5 ? 5 : 3);

    // 5. Crisp downward woodcut light rays (no road)
    for (let y = 38; y <= 84; y++) {
      const k = (y - 38) / 46;
      const lx = Math.round(77 - k * 19);
      const rx = Math.round(120 + k * 11);
      for (let x = lx; x <= rx; x++) {
        // Slanted diagonal engraving light beams
        const ray = Math.sin((x - 98) * 0.28 - k * 1.4);
        if (y < 49) {
          if (((x + y + t) & 1) === 0 && ray > -0.5) px(x, y, 1, 2);
          else if ((x + y) % 4 === 0) px(x, y, 2, 2);
        } else if (y < 66) {
          if (((x + y) & 1) === 0 && ((x + (y >> 1)) % 3 !== 0) && ray > -0.25) {
            px(x, y, ((x + t) & 1) === 0 ? 1 : 2, 2);
          }
        } else {
          if (((x - y + t) % 5 === 0) && ray > 0.1) px(x, y, 1, 2);
          else if (((x + y) % 7 === 0) && ray > 0.25) px(x, y, 2, 2);
        }
      }
    }
    // Floating falling light sparkles
    const sy1 = 44 + ((t * 3) % 34);
    const sy2 = 48 + ((t * 3 + 17) % 32);
    const sy3 = 42 + ((t * 2 + 9) % 30);
    spark(88, sy1, 2);
    spark(112, sy2, 2);
    px(101, sy3, 1, 2);

    flush();
    return canvas;
  };
})();
return cyber_neon_lamp_mono;
},
function(){
const hover_parking_dock_mono = (() => {
  // 浮遊車ドック 12fps・48コマ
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
    const isFn = typeof v === "function";
    for (;;) {
      if (r <= 0) px(ax, ay, isFn ? v(ax, ay) : v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, isFn ? v(ax + ox, ay + oy) : v);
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
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Bumper skirt underside
    poly([[17,108],[139,108],[135,123],[21,123]], (x, y) => {
      if (y >= 119) return dither(x, y, 14.0);
      return dither(x, y, x < 68 ? 10.2 : 12.6);
    });
    for (let x = 38; x <= 114; x += 13) {
      rect(x, 112, 8, 5, (px0, py0) => py0 === 112 ? 1 : 2);
    }
    rect(31, 112, 4, 4, 1); rect(121, 112, 4, 4, 1);

    // 2. Main slanted landing plate (3/4 oblique perspective)
    poly([[38,53],[118,53],[139,108],[17,108]], (x, y) => {
      if (y <= 55) return 1;
      if (y >= 106) return 2;
      const dx = Math.abs(x - 78);
      if (dx < 26 && y > 63 && y < 98) {
        // Textured non-slip metal bay
        return ((x + y) & 3) === 0 ? dither(x, y, 6.2) : dither(x, y, 2.2);
      }
      return dither(x, y, x < 78 ? 3.5 : 6.2);
    });
    // Panel seam lines
    line(46, 53, 29, 108, 2, 0);
    line(47, 53, 30, 108, 1, 0);
    line(110, 53, 127, 108, 2, 0);
    line(109, 53, 126, 108, 1, 0);

    // 3. Recessed sequential chevrons moving toward back
    for (let r = 0; r < 3; r++) {
      const cy = 65 + r * 13;
      const active = Math.floor((t / 4) % 3) === (2 - r);
      const span = 15 + r * 3;
      line(78 - span, cy + 5, 78, cy, 2, 2);
      line(78, cy, 78 + span, cy + 5, 2, 2);
      if (active) {
        line(78 - span, cy + 5, 78, cy, 1, 1);
        line(78, cy, 78 + span, cy + 5, 1, 1);
      } else {
        line(78 - span, cy + 5, 78, cy, (x, y) => ((x + y) & 1) ? 1 : 2, 0);
        line(78, cy, 78 + span, cy + 5, (x, y) => ((x + y) & 1) ? 1 : 2, 0);
      }
    }

    // 4. Left & right raised guide pillars with flowing guide lights
    const drawGuide = (isLeft) => {
      const xB = isLeft ? 17 : 139;
      const xT = isLeft ? 38 : 118;
      const s = isLeft ? 1 : -1;
      curK = 1;
      poly([[xB,104],[xB + s * 13,104],[xT + s * 11,50],[xT,50]], (x, y) => {
        if (isLeft) return dither(x, y, x < xB + 6 ? 6.5 : 12.2);
        return dither(x, y, x > xB - 6 ? 13.5 : 8.5);
      });
      // Front & rear raised bollards
      const fx = isLeft ? 17 : 126;
      rect(fx, 89, 13, 19, (x, y) => y <= 92 ? 1 : dither(x, y, isLeft ? 8.5 : 11.8));
      rect(fx, 92, 13, 2, 2);
      const bx = isLeft ? 34 : 109;
      rect(bx, 42, 13, 17, (x, y) => y <= 45 ? 1 : dither(x, y, isLeft ? 8.5 : 11.8));
      rect(bx, 45, 13, 2, 2);

      // Flowing blue guide lights heading inward toward back
      for (let k = 0; k < 6; k++) {
        const u = ((k / 6) + (t / N) * 2) % 1;
        const gx = Math.round(xB + s * 6 + (xT - xB) * u);
        const gy = Math.round(99 - 46 * u);
        rect(gx - 3, gy - 3, 7, 5, (px0, py0) => {
          const edge = px0 === gx - 3 || px0 === gx + 3 || py0 === gy - 3 || py0 === gy + 1;
          if (edge) return 2;
          return u > 0.55 ? 1 : dither(px0, py0, 4.5);
        });
      }
    };
    drawGuide(true);
    drawGuide(false);

    // 5. Back-right articulated charging arm
    curK = 1;
    rect(105, 36, 15, 21, (x, y) => y < 40 ? 1 : x < 110 ? dither(x, y, 4.5) : dither(x, y, 12.0));
    rect(105, 40, 15, 2, 2);
    // Struts
    line(113, 38, 118, 25, 2, 3);
    line(113, 38, 118, 25, 1, 1);
    line(118, 25, 91, 29, 2, 3);
    line(118, 25, 91, 29, 1, 1);
    // Joint cap
    ellipse(118, 25, 5, 5, (x, y, nx, ny, d) => d > 0.72 ? 2 : (nx < 0.2 && ny < 0.2 ? 1 : dither(x, y, 6)));
    // Charging head pod
    rect(78, 25, 18, 13, (x, y) => {
      if (y === 25 || y === 37 || x === 78 || x === 95) return 2;
      if (y <= 28) return 1;
      return dither(x, y, 10.5);
    });
    // Blinking green status lamp at arm tip
    const gOn = (t % 24) < 12;
    ellipse(80, 32, 5, 5, (x, y, nx, ny, d) => {
      if (d > 0.75) return 2;
      return gOn ? 1 : dither(x, y, 9.5);
    });
    if (gOn) spark(80, 32, 6);

    flush();
    return canvas;
  };
})();
return hover_parking_dock_mono;
},
function(){
const cyber_vend_kiosk_mono = (() => {
  // 未来自販機キオスク 12fps・48コマ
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
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j, dx, dy) : fn);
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
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Sturdy feet
    rect(44, 132, 15, 9, (x, y) => y >= 137 ? 2 : dither(x, y, 12.5));
    rect(97, 132, 15, 9, (x, y) => y >= 137 ? 2 : dither(x, y, 13.5));

    // 2. Main streamlined rounded silver & black body
    rrect(34, 25, 88, 109, 13, (x, y) => {
      if (x < 44) return 1;
      if (x < 54) return dither(x, y, 2.5);
      if (x > 106) return dither(x, y, 12.5);
      if (x > 96) return dither(x, y, 8.5);
      return dither(x, y, 5.0);
    });
    // Top aerodynamic dark crown cap
    rrect(40, 15, 76, 19, 8, (x, y) => {
      if (y <= 18 && x > 46 && x < 98) return 1;
      return dither(x, y, y < 22 ? 10.5 : 13.8);
    });
    // Bright top neon strip
    rect(55, 23, 46, 5, (x, y) => (y === 23 || y === 27 || x === 55 || x === 100) ? 2 : 1);

    // 3. Inner dark bezel
    rrect(44, 32, 68, 95, 6, (x, y) => (x < 47 ? dither(x, y, 10.5) : dither(x, y, 14.5)));
    // Vertical silver side armor ribs
    rect(34, 42, 8, 76, (x, y) => (x === 41 ? 2 : x < 39 ? 1 : dither(x, y, 3.5)));
    rect(114, 42, 8, 76, (x, y) => (x === 114 ? 2 : x < 118 ? dither(x, y, 5.5) : dither(x, y, 10.5)));

    // 4. Touch glass display (3 shelves x 4 gleaming bottles)
    const gx0 = 49, gy0 = 36, gw = 58, gh = 57;
    rect(gx0, gy0, gw, gh, (x, y) => {
      if (x === gx0 || y === gy0) return 1;
      // Subtle diagonal glass reflection stripe
      const diag = (x - gx0) + (y - gy0);
      if ((diag > 16 && diag < 23) || (diag > 64 && diag < 68)) return dither(x, y, 1.5);
      return dither(x, y, y < 56 ? 4.2 : 6.8);
    });
    const shelves = [51, 68, 85];
    // Bottle visual styles (0=white, 1=striped, 2=dithered dark, 3=checkered)
    const bStyles = [
      [2, 0, 1, 3],
      [3, 2, 0, 1],
      [1, 3, 2, 0]
    ];
    for (let r = 0; r < 3; r++) {
      const sy = shelves[r];
      rect(gx0 + 1, sy, gw - 2, 2, 1);
      rect(gx0 + 1, sy + 2, gw - 2, 1, 2);
      for (let b = 0; b < 4; b++) {
        const bx = 55 + b * 13;
        const st = bStyles[r][b];
        // Bottle neck & cap
        rect(bx + 2, sy - 13, 5, 3, (px0, py0) => (py0 === sy - 13 || px0 === bx + 2 || px0 === bx + 6) ? 2 : 1);
        // Bottle body (9x10 with crisp black outline & white specular)
        rect(bx, sy - 10, 9, 10, (px0, py0) => {
          const lx = px0 - bx, ly = py0 - (sy - 10);
          if (lx === 0 || lx === 8 || ly === 0 || ly === 9) return 2;
          if (lx === 2 && ly >= 2 && ly <= 4) return 1; // crisp glint
          if (st === 0) return ly > 6 ? dither(px0, py0, 4.5) : 1;
          if (st === 1) return (ly === 3 || ly === 6) ? 2 : 1;
          if (st === 2) return dither(px0, py0, 11.5);
          return ((lx + ly) & 1) === 0 ? 2 : 1;
        });
      }
    }
    // Bottom selector dots inside glass
    rect(gx0 + 1, 88, gw - 2, 4, 2);
    for (let i = 0; i < 4; i++) rect(56 + i * 13, 89, 7, 2, 1);

    // 5. Smooth up/down white scan bar across touch glass
    const ping = Math.abs(((t / N) * 2) - 1);
    const scanY = Math.round(38 + ping * 49);
    for (let x = gx0; x < gx0 + gw; x++) {
      px(x, scanY, 1);
      if (scanY > gy0 + 1 && (x & 1)) px(x, scanY - 1, 1);
      if (scanY < gy0 + gh - 2) px(x, scanY + 1, (x % 3 === 0) ? 1 : 2);
    }

    // 6. Dispensing slot cavity & gently pulsing magenta LED
    const pWave = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2 * 2);
    rect(55, 97, 46, 5, (x, y) => {
      if (y === 97 || y === 101 || x === 55 || x === 100) return 2;
      if (pWave > 0.62) return 1;
      if (pWave > 0.28) return dither(x, y, 5.5);
      return dither(x, y, 11.5);
    });
    rrect(51, 103, 54, 19, 4, (x, y) => {
      if (y <= 106) return dither(x, y, 10.5);
      if (pWave > 0.62 && y <= 109 && (x % 3 === 0)) return 1;
      return dither(x, y, 14.5);
    });
    // Coin/card tap indicator on right bezel
    rect(108, 101, 2, 2, 1);
    rect(108, 106, 2, 2, 1);

    flush();
    return canvas;
  };
})();
return cyber_vend_kiosk_mono;
},
function(){
const plasma_barrier_gate_mono = (() => {
  // プラズマ遮断ゲート 12fps・48コマ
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
    buf.fill(0); kind.fill(0);

    const drawPole = (px0, isLeft) => {
      curK = 1;
      // Stepped base collar (no floor)
      rect(px0 - 4, 112, 30, 11, (x, y) => {
        if (y >= 119) return dither(x, y, 14.5);
        return dither(x, y, x < px0 + 9 ? 6.5 : 11.5);
      });
      rect(px0 - 2, 110, 26, 3, 1);
      // Cylindrical armored body
      rect(px0, 42, 22, 69, (x, y) => {
        if (y % 17 === 0 || y % 17 === 1) return 2;
        if (x < px0 + 5) return 1;
        if (x < px0 + 10) return dither(x, y, 4.2);
        if (x < px0 + 16) return dither(x, y, 9.8);
        return dither(x, y, 13.8);
      });
      // Outer recessed bevel stripe
      rect(px0 + (isLeft ? 3 : 15), 50, 4, 52, 2);
      // Three inward emitter nozzles
      const nx = isLeft ? px0 + 19 : px0 - 6;
      [53, 74, 95].forEach((ey) => {
        rect(nx, ey - 5, 9, 11, (x, y) => {
          if (y === ey - 5 || y === ey + 5) return 2;
          return y === ey - 4 ? 1 : dither(x, y, 10.5);
        });
        px(isLeft ? nx + 8 : nx, ey, 1, 2);
      });
      // Top collar
      rect(px0 - 2, 38, 26, 5, (x, y) => y === 38 ? 1 : dither(x, y, 8.5));
      rect(px0, 35, 22, 3, 1);
      // Alternating red warning dome
      const redOn = isLeft ? ((t % 24) < 12) : ((t % 24) >= 12);
      ellipse(px0 + 11, 29, 8, 8, (x, y, nx0, ny0, d) => {
        if (d > 0.78) return 2;
        if (redOn) return (nx0 < 0.15 && ny0 < 0.15) ? 1 : dither(x, y, 2.5);
        return dither(x, y, 11.5);
      });
      if (redOn) spark(px0 + 11, 27, 7);
    };
    drawPole(18, true);
    drawPole(112, false);

    // Three horizontal flickering plasma energy beams
    curK = 2;
    [53, 74, 95].forEach((ey, bi) => {
      for (let x = 44; x <= 107; x++) {
        const wave = Math.sin(x * 0.24 + t * 0.9 + bi * 2.1);
        const jit = Math.abs(wave) > 0.74 ? (wave > 0 ? 2 : -2) : (Math.abs(wave) > 0.42 ? (wave > 0 ? 1 : -1) : 0);
        const flick = ((t + bi * 3 + x) % 6) === 0;
        px(x, ey - 3 + jit, 2, 2);
        px(x, ey - 2 + jit, flick ? 1 : 2, 2);
        px(x, ey - 1 + jit, 1, 2);
        px(x, ey + jit, 1, 2);
        px(x, ey + 1 + jit, flick ? 1 : dither(x, ey + 1 + jit, 5.5), 2);
        px(x, ey + 2 + jit, 2, 2);
      }
      // Travelling bright spark pulses left <-> right
      const dir = bi === 1 ? -1 : 1;
      const p1 = 46 + (((t * 5 * dir + bi * 21) % 60) + 60) % 60;
      const p2 = 46 + (((t * 5 * dir + bi * 21 + 30) % 60) + 60) % 60;
      spark(p1, ey, 4);
      spark(p2, ey, 3);
      // Detached crackling particles
      const sx = 49 + (((t * 9 + bi * 31) % 52) + 52) % 52;
      const sy = ey + (((t + bi) & 1) ? -7 : 7);
      px(sx, sy, 1, 2); px(sx + 1, sy, 2, 2); px(sx, sy + 1, 2, 2);
      // Nozzle glow prongs
      lineNozzle(44, ey);
      lineNozzle(107, ey);
    });
    function lineNozzle(x, y) {
      px(x, y - 5, 1, 2); px(x, y + 5, 1, 2);
    }

    flush();
    return canvas;
  };
})();
return plasma_barrier_gate_mono;
},
function(){
const drone_landing_pad_mono = (() => {
  // ドローン充電パッド 12fps・48コマ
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
  function line(x0, y0, x1, y1, v) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(ax, ay, v);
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
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
        px(i, j, isFn ? fn(i, j, d) : fn);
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
    buf.fill(0); kind.fill(0);
    curK = 1;
    const cx = 76, cy = 73;

    // 1. Lower cylindrical armored skirt
    ellipse(cx, cy + 15, 61, 38, (x, y) => {
      if (y > cy + 32) return dither(x, y, 14.5);
      return dither(x, y, x < cx - 18 ? 9.5 : x > cx + 22 ? 14.0 : 12.2);
    });
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.34) {
      const vx = cx + Math.cos(a) * 55;
      const vy = cy + Math.sin(a) * 34 + 14;
      rect(vx - 2, vy - 3, 5, 7, (x, y) => y === Math.round(vy - 3) ? 1 : 2);
    }

    // 2. Top dark circular landing deck
    ellipse(cx, cy, 61, 38, (x, y, nx, ny, d) => {
      if (d > 0.94) return ny < 0 ? 1 : dither(x, y, 8.5);
      if (d > 0.88) return 2;
      return ((x + y) & 7) === 0 ? dither(x, y, 8.5) : dither(x, y, 12.5);
    });
    // Cross docking guide lines
    line(cx - 46, cy, cx + 46, cy, 1);
    line(cx, cy - 28, cx, cy + 28, 1);

    // 3. Concentric target rings converging outer -> inner
    const phase = (t / N) * 3;
    [0.77, 0.54, 0.32].forEach((rk, ri) => {
      const dist = Math.abs((phase % 1) - (ri / 3));
      const hit = dist < 0.22 || dist > 0.78;
      ring(cx, cy, 57 * rk, 35 * rk, hit ? 4.4 : 2.8, (x, y) => hit ? 1 : dither(x, y, 4.5));
    });
    // Animated inward ripple ring
    const rip = 0.82 - ((t % 16) / 16) * 0.68;
    ring(cx, cy, 57 * rip, 35 * rip, 2.5, 1);

    // 4. Central pulsing charging core
    const corePulse = (t % 16) >= 12;
    ellipse(cx, cy, 9, 6, (x, y, nx, ny, d) => {
      if (d > 0.80) return 2;
      return corePulse || d < 0.55 ? 1 : dither(x, y, 4.0);
    });
    if (corePulse) spark(cx, cy, 5);

    // 5. Four corner guide beacon pads blinking clockwise
    const beacons = [
      [cx - 42, cy - 23],
      [cx + 42, cy - 23],
      [cx + 46, cy + 25],
      [cx - 46, cy + 25]
    ];
    const activeB = Math.floor((t / 6) % 4);
    beacons.forEach(([bx, by], i) => {
      curK = 1;
      ellipse(bx, by + 3, 9, 6, 2);
      ellipse(bx, by, 8, 5, (x, y, nx, ny, d) => d > 0.78 ? 2 : dither(x, y, 5.5));
      const on = i === activeB;
      const near = ((i + 1) % 4) === activeB;
      ellipse(bx, by - 2, 4.8, 3.6, (x, y, nx, ny, d) => {
        if (d > 0.75) return 2;
        if (on) return 1;
        return near ? dither(x, y, 4.5) : dither(x, y, 11.5);
      });
      if (on) spark(bx, by - 4, 5);
    });

    flush();
    return canvas;
  };
})();
return drone_landing_pad_mono;
},
function(){
const holo_wayfinder_pillar_mono = (() => {
  // ホログラム案内柱 12fps・48コマ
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
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, isFn ? fn(i, j) : fn);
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
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Stepped base plinth
    poly([[44,137],[112,137],[103,126],[53,126]], (x, y) => y <= 128 ? 1 : dither(x, y, 7.5));
    rect(44, 135, 68, 6, (x, y) => y === 135 || y === 140 ? 2 : dither(x, y, x < 72 ? 11.5 : 14.2));

    // 2. Tall rectangular pillar (3/4 view)
    // Front black glass face
    poly([[53,126],[82,126],[82,63],[53,63]], (x, y) => {
      if (x === 53 || x === 81 || y === 63) return 2;
      if (x < 57) return dither(x, y, 10.5);
      return dither(x, y, 14.5);
    });
    // Right silver side face
    poly([[82,126],[99,120],[99,57],[82,63]], (x, y) => {
      if (x === 82) return 2;
      if (y < 67) return 1;
      return dither(x, y, x < 90 ? 2.8 : 6.2);
    });
    // Top beveled emitter aperture
    poly([[53,63],[82,63],[99,57],[70,57]], (x, y) => dither(x, y, 3.0));
    poly([[59,61],[80,61],[91,57],[70,57]], 2);

    // Flowing side LED strips ascending upward
    for (let y = 120; y >= 69; y--) {
      const s = 120 - y;
      const d = Math.abs(s - ((t * 2.5) % 51));
      const lit = d < 9;
      rect(56, y, 3, 1, lit ? 1 : dither(56, y, 9.5));
      rect(76, y, 3, 1, lit ? 1 : dither(76, y, 9.5));
      if (y % 8 === 0) rect(89, y - 2, 3, 3, d < 12 ? 1 : 2);
    }
    // Decorative non-text front icon bars
    rect(63, 76, 10, 4, 1);
    rect(63, 86, 10, 2, 1);
    rect(63, 95, 10, 2, 1);
    rect(63, 103, 8, 4, 1);

    // 3. Emitter lens & projection rays
    curK = 2;
    rect(63, 57, 23, 4, (x, y) => (y === 57 || y === 60) ? 2 : 1);
    for (let y = 42; y <= 55; y++) {
      const spread = (55 - y) * 3 + 11;
      for (let x = 76 - spread; x <= 76 + spread; x++) {
        if ((x + y * 2 + t) % 5 === 0) px(x, y, 2, 2);
        else if ((x - y + t) % 6 === 0) px(x, y, 1, 2);
      }
    }

    // 4. Floating map ring plane
    const bob = Math.round(Math.sin((t / N) * Math.PI * 2 * 2) * 4);
    const hy = 44 + bob;
    ring(76, hy + 4, 34, 9.5, 3.0, (x, y) => ((x + t * 2) % 8 < 4) ? 1 : 2);
    ring(76, hy + 4, 21, 5.8, 2.0, 1);

    // 5. Floating translucent directional right arrow
    const ay = 27 + bob;
    const bright = Math.sin((t / N) * Math.PI * 2 * 4) > 0.25;
    const arrowPts = [
      [53, ay], [78, ay], [78, ay - 11],
      [104, ay + 4],
      [78, ay + 19], [78, ay + 8], [53, ay + 8]
    ];
    poly(arrowPts, (x, y) => {
      const scan = (y % 4 === 0);
      if (bright) return scan ? dither(x, y, 3.2) : 1;
      return scan ? dither(x, y, 6.2) : dither(x, y, 2.2);
    });
    for (let i = 0; i < arrowPts.length; i++) {
      const a = arrowPts[i], b = arrowPts[(i + 1) % arrowPts.length];
      line(a[0], a[1], b[0], b[1], 2, 1);
      line(a[0], a[1], b[0], b[1], 1, 0);
    }
    // Floating holo dust sparkles
    spark(45, ay - 2 + (t % 5), 2);
    spark(108, ay + 6 - (t % 5), 2);

    flush();
    return canvas;
  };
})();
return holo_wayfinder_pillar_mono;
},
function(){
const pneumatic_tube_post_mono = (() => {
  // エアシューター輸送柱 12fps・48コマ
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
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Back frame struts
    rect(48, 25, 6, 108, 2);
    rect(102, 25, 6, 108, 2);

    // 2. Transparent vertical cylindrical glass tube
    rect(59, 27, 38, 101, (x, y) => {
      if (x === 59 || x === 96) return 2;
      if (x >= 61 && x <= 64) return 1;
      if (x >= 91) return dither(x, y, 2.5);
      if (x === 68 || x === 69) return 1;
      return ((x + y) & 3) === 0 ? 1 : dither(x, y, 5.5);
    });

    // 3. Red transport capsule racing upward inside tube (bold contrast!)
    const ct = (t + 14) % 48;
    let capY = 999;
    if (ct < 34) capY = Math.round(126 - (ct / 33) * 112);
    if (capY < 138 && capY > 6) {
      // Crisp vertical speed streaks behind capsule
      for (let sy = capY + 29; sy <= Math.min(125, capY + 52); sy++) {
        if ((sy & 1) === 0) { px(68, sy, 2); px(87, sy, 1); }
        px(77, sy, sy < capY + 40 ? 2 : 1);
        px(78, sy, sy < capY + 40 ? 2 : 1);
      }
      // Glossy cylindrical capsule (29px tall, high-contrast dark banded with crisp white highlight)
      for (let dy = 0; dy < 29; dy++) {
        const y = capY + dy;
        if (y < 29 || y > 123) continue;
        const rCap = dy < 4 || dy > 24 ? 11 : 13;
        for (let x = 78 - rCap; x <= 78 + rCap; x++) {
          if (x < 61 || x > 94) continue;
          const rim = x === 78 - rCap || x === 78 + rCap || dy === 0 || dy === 28;
          if (rim) { px(x, y, 2); continue; }
          if (dy <= 3 || dy >= 25) { px(x, y, dither(x, y, dy === 2 || dy === 26 ? 2.0 : 6.0)); continue; }
          if (dy === 13 || dy === 14) { px(x, y, 1); continue; }
          if (dy >= 5 && dy <= 10 && x >= 70 && x <= 73) { px(x, y, 1); continue; }
          px(x, y, dither(x, y, x < 74 ? 8.5 : x < 84 ? 11.8 : 14.5));
        }
      }
    }

    // Glass specular streaks overlaid across front
    for (let y = 29; y <= 125; y++) {
      if ((y % 7) < 3) px(63, y, 1);
      if ((y & 1) === 0) px(92, y, 1);
    }

    // 4. Horizontal clamp rings
    [46, 105].forEach((ry) => {
      rect(50, ry, 56, 5, (x, y) => {
        if (y === ry || y === ry + 4 || x === 50 || x === 105) return 2;
        return y === ry + 1 ? 1 : dither(x, y, 10.5);
      });
      px(53, ry + 2, 1); px(102, ry + 2, 1);
    });

    // 5. Twin front silver frame struts
    rect(50, 25, 9, 108, (x, y) => {
      if (x === 50 || x === 58) return 2;
      if (x <= 53) return 1;
      return dither(x, y, 6.2);
    });
    rect(97, 25, 9, 108, (x, y) => {
      if (x === 97 || x === 105) return 2;
      if (x <= 99) return dither(x, y, 4.5);
      return dither(x, y, 11.8);
    });

    // 6. Top domed cap & bottom receiver housing
    rrect(44, 15, 68, 17, 7, (x, y) => {
      if (y <= 18) return 1;
      if (y >= 26) return dither(x, y, 13.0);
      return dither(x, y, 6.0);
    });
    rect(55, 25, 46, 4, 2);
    const topFlash = t >= 24 && t <= 31;
    rect(74, 19, 8, 4, (x, y) => (topFlash && y > 19 && y < 22) ? 1 : 2);
    if (topFlash) { px(77, 18, 1); px(78, 18, 1); }

    rrect(40, 124, 76, 17, 5, (x, y) => {
      if (y <= 127) return 1;
      if (y >= 135) return dither(x, y, 13.5);
      return dither(x, y, 8.8);
    });
    const botFlash = t <= 6 || t >= 44;
    rect(57, 129, 42, 4, (x, y) => (y === 129 || y === 132) ? 2 : (botFlash ? 1 : dither(x, y, 12.0)));
    // Side dispatch status lights
    rect(43, 131, 6, 4, (t < 30) ? 1 : 2);
    rect(107, 131, 6, 4, (t < 30) ? 2 : 1);

    flush();
    return canvas;
  };
})();
return pneumatic_tube_post_mono;
},
function(){
const airlock_blast_door_mono = (() => {
  // 宇宙船エアロック扉 12fps・48コマ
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
  function octPoly(cx, cy, r) {
    const k = r * 0.43;
    return [
      [cx - k, cy - r], [cx + k, cy - r],
      [cx + r, cy - k], [cx + r, cy + k],
      [cx + k, cy + r], [cx - k, cy + r],
      [cx - r, cy + k], [cx - r, cy - k]
    ];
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
    buf.fill(0); kind.fill(0);
    curK = 1;
    const cx = 78, cy = 78;

    // 1. Heavy octagonal white armor outer frame
    poly(octPoly(cx, cy, 61), (x, y) => {
      if (y < 30 || x < 34) return 1;
      if (y > 122 || x > 118) return dither(x, y, 4.5);
      return dither(x, y, 1.5);
    });
    // Outer seam ring around hazard band
    poly(octPoly(cx, cy, 55), 2);
    // 2. Bold diagonal warning hazard stripes
    poly(octPoly(cx, cy, 52), (x, y) => {
      const stripe = ((x + y) >> 3) & 1;
      if (stripe) return y > 96 ? dither(x, y, 2.5) : 1;
      return 2;
    });
    poly(octPoly(cx, cy, 46), 2);
    // 3. Inner bright cavity glowing out when doors open
    poly(octPoly(cx, cy, 43), (x, y) => {
      const d = Math.hypot((x - cx) / 29, (y - cy) / 38);
      if (d < 0.45) return 1;
      if (d < 0.78) return dither(x, y, 1.5);
      return dither(x, y, 4.8);
    });

    // Animation timeline: lock turns -> doors slide apart -> hold -> close -> lock turns back
    let open = 0, rot = 0;
    if (t < 8) rot = (t / 8) * Math.PI * 0.5;
    else if (t < 18) { rot = Math.PI * 0.5; open = (t - 8) / 10; }
    else if (t < 28) { rot = Math.PI * 0.5; open = 1; }
    else if (t < 38) { rot = Math.PI * 0.5; open = 1 - (t - 28) / 10; }
    else { rot = (1 - (t - 38) / 10) * Math.PI * 0.5; }
    const shift = Math.round(open * 17);

    // 4. Sliding left/right heavy blast doors clipped inside inner octagon
    for (let y = cy - 42; y <= cy + 42; y++) {
      const dy = Math.abs(y - cy);
      const maxDx = dy <= 19 ? 42 : Math.floor(42 - (dy - 19));
      for (let x = cx - maxDx; x <= cx + maxDx; x++) {
        if (x < cx - shift) {
          let v;
          if (x >= cx - shift - 2) v = 2;
          else if (open > 0 && x >= cx - shift - 5) v = 1;
          else if (Math.abs(y - (cy - 15)) <= 1 || Math.abs(y - (cy + 15)) <= 1) v = 2;
          else if (y < cy - 24 || x < cx - 28) v = dither(x, y, 3.2);
          else if (y > cy + 24) v = dither(x, y, 10.5);
          else v = dither(x, y, 6.2);
          px(x, y, v);
        } else if (x > cx + shift) {
          let v;
          if (x <= cx + shift + 2) v = 2;
          else if (open > 0 && x <= cx + shift + 5) v = 1;
          else if (Math.abs(y - (cy - 15)) <= 1 || Math.abs(y - (cy + 15)) <= 1) v = 2;
          else if (y < cy - 24) v = dither(x, y, 3.2);
          else if (y > cy + 24 || x > cx + 28) v = dither(x, y, 10.5);
          else v = dither(x, y, 7.2);
          px(x, y, v);
        }
      }
    }

    // 5. Rotating 4-spoke mechanical lock disc mounted on left door edge
    const lx = cx - shift;
    ellipse(lx, cy, 17, 17, (x, y, nx, ny, d) => {
      if (d > 0.85) return 2;
      if (d > 0.68) return 1;
      return dither(x, y, 11.8);
    });
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI * 0.5;
      line(lx + Math.cos(a) * 4, cy + Math.sin(a) * 4, lx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 2, 2);
      line(lx + Math.cos(a) * 4, cy + Math.sin(a) * 4, lx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 1, 1);
    }
    ellipse(lx, cy, 6, 6, (x, y, nx, ny, d) => {
      if (d > 0.72) return 2;
      return open > 0.2 ? 1 : dither(x, y, 9.5);
    });
    px(lx - 1, cy - 1, 1);

    // 6. Corner rivet bolts & top indicator lamp
    [[48,25],[108,25],[25,48],[131,48],[25,108],[131,108],[48,131],[108,131]].forEach(([bx, by]) => {
      rect(bx - 1, by - 1, 4, 4, 2);
      px(bx, by, 1);
    });
    rect(cx - 9, 19, 18, 7, 2);
    rect(cx - 7, 21, 14, 3, open > 0.1 ? 1 : dither(cx, 22, 8.5));

    flush();
    return canvas;
  };
})();
return airlock_blast_door_mono;
},
function(){
const cyber_data_booth_mono = (() => {
  // 電脳通信ブース 12fps・48コマ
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
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, nx, ny, Math.sqrt(d)) : fn);
    }
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, isFn ? fn(i, j) : fn);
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
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Hexagonal base platform
    poly([[29,118],[55,135],[101,135],[127,118],[110,105],[46,105]], (x, y) => dither(x, y, 7.5));
    poly([[29,118],[55,135],[101,135],[127,118],[127,126],[101,141],[55,141],[29,126]], (x, y) => dither(x, y, 13.8));
    line(31, 118, 55, 133, 1, 0);
    line(55, 133, 101, 133, 1, 0);
    line(101, 133, 125, 118, 1, 0);

    // 2. Three translucent glass panes
    poly([[36,46],[59,38],[59,112],[36,118]], (x, y) => ((x + y) % 5 === 0) ? 1 : dither(x, y, 5.2));
    poly([[59,38],[97,38],[97,112],[59,112]], (x, y) => {
      const diag = (x - 59) + (y - 38);
      if (diag > 22 && diag < 30) return 1;
      return dither(x, y, 7.2);
    });
    poly([[97,38],[120,46],[120,118],[97,112]], (x, y) => ((x - y) % 5 === 0) ? 1 : dither(x, y, 9.2));

    // 3. Inside black operation console pedestal
    rect(68, 86, 20, 32, (x, y) => (x === 68 || x === 87) ? 2 : dither(x, y, 14.0));
    poly([[57,84],[99,84],[93,93],[63,93]], (x, y) => y <= 86 ? 1 : dither(x, y, 10.5));
    rect(65, 86, 4, 2, 1);
    rect(73, 86, 4, 2, 1);
    rect(81, 86, 4, 2, 1);
    rect(88, 86, 3, 2, 1);

    // 4. Floating circular hologram screen flickering inside
    const holoBright = Math.sin((t / N) * Math.PI * 2 * 3) > -0.2;
    const hcx = 78, hcy = 65;
    ellipse(hcx, hcy, 18, 16, (x, y, nx, ny, d) => {
      if (d > 0.87) return 2;
      if (d > 0.78) return 1;
      if (((y + t) % 4) === 0) return holoBright ? 1 : dither(x, y, 4.5);
      return dither(x, y, holoBright ? 1.8 : 6.2);
    });
    ring(hcx, hcy, 11, 10, 2.0, holoBright ? 1 : 2);
    const bar = Math.round(Math.sin(t * 0.5) * 6);
    line(hcx - 9, hcy, hcx + 9, hcy + bar * 0.45, 2, 1);
    line(hcx - 9, hcy, hcx + 9, hcy + bar * 0.45, 1, 0);

    // 5. Vertical glass reflections & sturdy mullions
    line(42, 54, 42, 105, 1, 0);
    line(114, 54, 114, 105, 1, 0);
    rect(34, 44, 6, 74, (x, y) => (x === 34 || x === 39) ? 2 : (x <= 36 ? 1 : dither(x, y, 8.5)));
    rect(57, 42, 5, 82, (x, y) => (x === 57 || x === 61) ? 2 : dither(x, y, 7.5));
    rect(94, 42, 5, 82, (x, y) => (x === 94 || x === 98) ? 2 : dither(x, y, 9.5));
    rect(116, 44, 6, 74, (x, y) => (x === 116 || x === 121) ? 2 : dither(x, y, 12.2));

    // 6. Hexagonal roof cap
    poly([[29,44],[53,23],[103,23],[127,44],[101,53],[55,53]], (x, y) => {
      if (y < 32) return dither(x, y, 6.5);
      if (y < 42) return dither(x, y, 11.2);
      return dither(x, y, 14.0);
    });
    poly([[29,44],[55,53],[101,53],[127,44],[127,49],[101,57],[55,57],[29,49]], 2);

    // 7. Pulsing pink-style neon roof rim
    curK = 2;
    const pOn = (t % 16) < 9;
    const rimV = (x, y) => pOn ? 1 : (((x + y) & 1) === 0 ? 1 : 2);
    line(29, 44, 53, 23, rimV, 1);
    line(53, 23, 103, 23, pOn ? 1 : 2, 1);
    line(103, 23, 127, 44, rimV, 1);
    line(29, 46, 55, 55, rimV, 1);
    line(55, 55, 101, 55, rimV, 1);
    line(101, 55, 127, 46, rimV, 1);
    if (pOn) {
      spark(53, 23, 4);
      spark(103, 23, 4);
    }

    flush();
    return canvas;
  };
})();
return cyber_data_booth_mono;
}
]);
