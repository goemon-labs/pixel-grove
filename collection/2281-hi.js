window.pixelBatch("2281-hi",[
function(){
const paralysisstatus_hi = (() => {
  // 麻痺状態　12fps・36コマ
  const S = 160;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#301d07");
  const OUT_M = hex("#54340c");
  const BOLT = new Uint32Array([
    hex("#a85e0d"), hex("#dc9214"), hex("#f8c422"), hex("#ffe852"),
    hex("#fff8b6"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.5;
    let i = Math.floor(v * (BOLT.length - 1) + d);
    return BOLT[i < 0 ? 0 : i >= BOLT.length ? BOLT.length - 1 : i];
  }

  const valBuf = new Float32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  let minX = S, maxX = 0, minY = S, maxY = 0;

  function mark(x, y, v) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    const idx = y * S + x;
    if (v > valBuf[idx]) valBuf[idx] = v;
    if (!maskBuf[idx]) {
      maskBuf[idx] = 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  function drawZigBolt(pts, thick, bright) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(dist * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u;
        const env = (i === 0 ? Math.min(1, u * 2.2) : 1) * (i === pts.length - 2 ? Math.min(1, (1 - u) * 2.2) : 1);
        const r = Math.max(1.6, thick * env);
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          const y = Math.round(py + dy);
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            const v = (1 - d / r * 0.85) + (bright ? 0.25 : 0);
            mark(Math.round(px + dx), y, Math.min(1, v));
          }
        }
      }
    }
  }

  const jit1 = [0, -4, 2, -2, 4, 0];
  const jit2 = [0, 4, -2, 2, -4, 0];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    valBuf.fill(0);
    maskBuf.fill(0);
    minX = S; maxX = 0; minY = S; maxY = 0;

    const j1 = jit1[t % 6];
    const j2 = jit2[(t + 2) % 6];
    const flash = (t % 9 < 3);

    const boltA = [
      [26 + j1, 30], [58 + j1, 49], [49 + j1, 66], [80, 80],
      [106 + j1, 96], [94 + j1, 115], [132 + j1, 132]
    ];
    const boltB = [
      [132 + j2, 28], [99 + j2, 52], [110 + j2, 66], [80, 80],
      [52 + j2, 96], [64 + j2, 113], [26 + j2, 132]
    ];

    drawZigBolt(boltA, 6.4, flash);
    drawZigBolt(boltB, 6.4, flash);

    // Sharp white intersection burst flashing repeatedly
    const cR = flash ? 19.0 : 10.0;
    const cr = Math.ceil(cR);
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dx = -cr; dx <= cr; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= cR) mark(80 + dx, 80 + dy, Math.min(1, 1.15 - man / cR * 0.52));
      }
    }
    if (flash) {
      for (let i = 1; i <= 21; i++) {
        const v = i < 13 ? 1.0 : 0.72;
        mark(80 + i, 80, v); mark(80 - i, 80, v);
        mark(80, 80 + i, v); mark(80, 80 - i, v);
        if (i < 12) {
          mark(80 + i, 79, v * 0.85); mark(80 - i, 79, v * 0.85);
          mark(79, 80 + i, v * 0.85); mark(79, 80 - i, v * 0.85);
        }
      }
    }

    data.fill(0);
    const x0 = Math.max(1, minX - 1), x1 = Math.min(S - 2, maxX + 1);
    const y0 = Math.max(1, minY - 1), y1 = Math.min(S - 2, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = dither(valBuf[idx], x, y);
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paralysisstatus_hi;
},
function(){
const regenstatus_hi = (() => {
  // 継続回復　12fps・42コマ
  const S = 160;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0b2615");
  const OUT_M = hex("#143f24");
  const HEART = new Uint32Array([
    hex("#125229"), hex("#1c7d3c"), hex("#2ea84e"), hex("#54cf68"),
    hex("#8eee92"), hex("#caffc4"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (HEART.length - 1) + d);
    return HEART[i < 0 ? 0 : i >= HEART.length ? HEART.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function drawHeart(cx, cy, scale, pulse) {
    const s = 34.0 * scale;
    for (let y = 26; y <= 138; y++) {
      const dy = (y - cy) / s;
      for (let x = 22; x <= 138; x++) {
        const dx = (x - cx) / s;
        const inL = Math.hypot(dx + 0.56, dy + 0.42) <= 0.62;
        const inR = Math.hypot(dx - 0.56, dy + 0.42) <= 0.62;
        let inB = false;
        if (dy >= -0.35 && dy <= 1.05) {
          const u = (dy + 0.35) / 1.40;
          if (Math.abs(dx) <= 1.18 * Math.pow(Math.max(0, 1 - u), 0.78)) inB = true;
        }
        if (!inL && !inR && !inB) continue;
        // Lush plump jewel shading matching approved.png heart volume!
        const lit = -(dx * 0.38 + dy * 0.48) * 0.46 + 0.48 + pulse * 0.12;
        let v = lit;
        // Soft bounce light on lower-right edge
        if (dx > 0.32 && dy > 0.25 && dy < 0.72) v += 0.10;
        let col = dither(Math.min(1, Math.max(0, v)), x, y);
        const spec = Math.hypot((dx + 0.65) * 1.15, (dy + 0.52) * 1.25);
        if (spec < 0.22) col = HEART[6];
        else if (spec < 0.34) col = HEART[5];
        else if (Math.hypot(dx + 0.42, dy + 0.22) < 0.08) col = HEART[6];
        const idx = y * S + x;
        colBuf[idx] = col;
        maskBuf[idx] = 1;
      }
    }
  }

  function drawCross(cx, cy, arm, thick, lit) {
    const xi = Math.round(cx), yi = Math.round(cy);
    for (let dy = -arm; dy <= arm; dy++) {
      for (let dx = -arm; dx <= arm; dx++) {
        if (Math.abs(dx) > thick && Math.abs(dy) > thick) continue;
        const x = xi + dx, y = yi + dy;
        if (x < 14 || x >= S - 14 || y < 14 || y >= S - 14) continue;
        const d = (Math.abs(dx) + Math.abs(dy)) / (arm + thick);
        const v = (lit ? 0.96 : 0.72) - d * 0.34;
        colBuf[y * S + x] = dither(Math.max(0.25, v), x, y);
        maskBuf[y * S + x] = 2;
      }
    }
  }

  const crosses = [
    { ox: -47, y0: 112, rise: 78, off: 0.08, arm: 8 },
    { ox: 47,  y0: 108, rise: 78, off: 0.40, arm: 8 },
    { ox: 0,   y0: 50,  rise: 26, off: 0.70, arm: 7 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    drawHeart(79.5, 86.0, 0.94 + pulse * 0.08, pulse);

    for (const cr of crosses) {
      const u = (t / N + cr.off) % 1;
      const mx = 79.5 + cr.ox + Math.sin(u * TAU) * 3.0;
      const my = cr.y0 - u * cr.rise;
      if (my < 18 || my > 140) continue;
      drawCross(mx, my, u > 0.85 ? 5 : cr.arm, 2, u < 0.65);
    }

    data.fill(0);
    for (let y = 14; y < S - 14; y++) {
      const row = y * S;
      for (let x = 14; x < S - 14; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = y > 96 ? OUT_D : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return regenstatus_hi;
},
function(){
const criticon_hi = (() => {
  // クリティカル印　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#2c070c");
  const RED = new Uint32Array([
    hex("#6c0c18"), hex("#a21420"), hex("#d62224"), hex("#f24834"), hex("#ff8862")
  ]);
  const GOLD = new Uint32Array([
    hex("#8a4b0f"), hex("#c87c18"), hex("#f2b426"), hex("#ffdc52"),
    hex("#fff4aa"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function makeStar(cx, cy, oR, iR, rot) {
    const pts = [];
    for (let k = 0; k < 16; k++) {
      const a = rot + (k * Math.PI) / 8;
      const r = (k & 1) ? iR : oR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const inMask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);
    inMask.fill(0);

    const cx = 79.5, cy = 79.5;
    const pop = Math.pow(Math.max(0, Math.sin(phase)), 1.5);
    const scale = 0.88 + pop * 0.14;
    const rot = Math.sin(phase) * 0.12;

    const outerPts = makeStar(cx, cy, 57.5 * scale, 28.5 * scale, rot);
    const innerPts = makeStar(cx, cy, 41.0 * scale, 19.2 * scale, rot + Math.PI / 8);

    // 1. Deep crimson outer 8-point faceted star
    for (let y = 16; y < 144; y++) {
      for (let x = 16; x < 144; x++) {
        if (!insidePoly(x, y, outerPts)) continue;
        const dx = x - cx, dy = y - cy;
        const relA = Math.atan2(dy, dx) - rot;
        const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
        let v = (wedge & 1 ? 0.42 : 0.72) - (dx + dy) * 0.004;
        const idx = y * S + x;
        colBuf[idx] = dither(RED, Math.min(1, Math.max(0, v)), x, y);
        maskBuf[idx] = 1;
      }
    }

    // 2. Faceted golden inner 8-point star with crisp inner border
    for (let y = 26; y < 134; y++) {
      for (let x = 26; x < 134; x++) {
        if (insidePoly(x, y, innerPts)) inMask[y * S + x] = 1;
      }
    }
    for (let y = 25; y < 135; y++) {
      const row = y * S;
      for (let x = 25; x < 135; x++) {
        const idx = row + x;
        if (inMask[idx]) {
          const dx = x - cx, dy = y - cy;
          const relA = Math.atan2(dy, dx) - (rot + Math.PI / 8);
          const wedge = Math.floor(((((relA % TAU) + TAU) % TAU) / TAU) * 16);
          let v = (wedge & 1 ? 0.46 : 0.78) - (dx + dy) * 0.004;
          colBuf[idx] = dither(GOLD, Math.min(1, Math.max(0, v)), x, y);
          maskBuf[idx] = 2;
        } else if (inMask[idx - 1] || inMask[idx + 1] || inMask[idx - S] || inMask[idx + S]) {
          colBuf[idx] = OUT_D;
          maskBuf[idx] = 3;
        }
      }
    }

    // 3. Blazing white core diamond
    const cR = 10.5 + pop * 7.0;
    const cr = Math.ceil(cR);
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dx = -cr; dx <= cr; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= cR) {
          const idx = Math.round(cy + dy) * S + Math.round(cx + dx);
          colBuf[idx] = m < cR * 0.75 ? GOLD[5] : GOLD[4];
          maskBuf[idx] = 2;
        }
      }
    }

    // 4. Four corner diamond sparks
    if (pop > 0.14) {
      const spD = 47.0 + pop * 13.0;
      const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (const [sx, sy] of dirs) {
        const px = Math.round(cx + sx * spD * 0.85);
        const py = Math.round(cy + sy * spD * 0.85);
        for (let i = -4; i <= 4; i++) {
          const c = Math.abs(i) <= 1 ? GOLD[5] : Math.abs(i) <= 2 ? GOLD[3] : RED[3];
          colBuf[py * S + (px + i)] = c; maskBuf[py * S + (px + i)] = 1;
          colBuf[(py + i) * S + px] = c; maskBuf[(py + i) * S + px] = 1;
        }
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return criticon_hi;
},
function(){
const comboicon_hi = (() => {
  // コンボ連鎖印　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#2e0f0a");
  const RAMP = new Uint32Array([
    hex("#8a240e"), hex("#c44214"), hex("#ea6e1b"), hex("#fa9d24"),
    hex("#ffca3a"), hex("#ffeb88"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (RAMP.length - 1) + d);
    return RAMP[i < 0 ? 0 : i >= RAMP.length ? RAMP.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const tmpMask = new Uint8Array(S * S);

  function drawChevron(tipX, cy, halfH, thick, glow, tier) {
    tmpMask.fill(0);
    for (let dy = -halfH; dy <= halfH; dy++) {
      const xr = tipX - Math.abs(dy) * 0.78;
      const xl = xr - thick;
      const y = Math.round(cy + dy);
      for (let x = Math.floor(xl); x <= Math.ceil(xr); x++) {
        if (x >= 12 && x < S - 12 && y >= 14 && y < S - 14) tmpMask[y * S + x] = 1;
      }
    }
    // Crisp dark border line separating overlapping chevrons
    for (let y = 14; y < S - 14; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (tmpMask[idx]) continue;
        if (maskBuf[idx] && (tmpMask[idx - 1] || tmpMask[idx + 1] || tmpMask[idx - S] || tmpMask[idx + S])) {
          colBuf[idx] = OUT_D;
        }
      }
    }
    const baseV = tier === 0 ? 0.34 : tier === 1 ? 0.52 : 0.70;
    for (let y = 14; y < S - 14; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (!tmpMask[idx]) continue;
        const dy = y - cy;
        const topEdge = dy < -1 && (!tmpMask[idx - S] || !tmpMask[idx - S * 2]);
        const botEdge = dy > 2 && (!tmpMask[idx + S] || !tmpMask[idx + S * 2]);
        const frontEdge = !tmpMask[idx + 1] || !tmpMask[idx + 2];
        const backEdge = !tmpMask[idx - 1] || !tmpMask[idx - 2];
        // Beveled 3D split across horizontal centerline
        let v = baseV + (dy < 0 ? 0.12 : -0.10) + glow * 0.44;
        if (topEdge || frontEdge) v += 0.16;
        if (botEdge || backEdge) v -= 0.22;
        if (glow > 0.55 && Math.abs(dy) < halfH * 0.56) v = 1.0;
        colBuf[idx] = dither(Math.min(1, Math.max(0, v)), x, y);
        maskBuf[idx] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const punch = Math.pow(Math.max(0, Math.sin(phase - 1.1)), 2) * 7.0;
    const sh = Math.round(punch);

    const g0 = Math.max(0, Math.sin(phase + 0.5));
    const g1 = Math.max(0, Math.sin(phase - 0.55));
    const g2 = Math.max(0, Math.sin(phase - 1.6));

    drawChevron(66 + sh, 79.5, 44, 20.0, g0, 0);
    drawChevron(99 + sh, 79.5, 44, 20.0, g1, 1);
    drawChevron(132 + sh, 79.5, 44, 20.0, g2, 2);

    // Speed trail ticks during rightward punch
    if (punch > 2.6) {
      for (let k = -1; k <= 1; k++) {
        const ty = 79 + k * 21;
        for (let dx = 0; dx < 7; dx++) {
          const idx = ty * S + (16 + dx);
          colBuf[idx] = dx > 3 ? RAMP[5] : RAMP[4];
          colBuf[idx + S] = RAMP[3];
          maskBuf[idx] = 1; maskBuf[idx + S] = 1;
        }
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return comboicon_hi;
},
function(){
const gachasummon_hi = (() => {
  // ガチャ召喚　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#181026");
  const GOLD = new Uint32Array([
    hex("#76410b"), hex("#b26814"), hex("#e29e20"), hex("#fcc83a"),
    hex("#ffeb88"), hex("#ffffff")
  ]);
  const VIOLET = new Uint32Array([
    hex("#1e1354"), hex("#322084"), hex("#4d34b2"), hex("#7254d8"), hex("#a284f2"), hex("#e6ddff")
  ]);
  const SILVER = new Uint32Array([
    hex("#6b748e"), hex("#96a0bc"), hex("#c2cae0"), hex("#e2e7f4"), hex("#ffffff")
  ]);
  const BEAM = new Uint32Array([
    hex("#f84c68"), hex("#ffc638"), hex("#4ee484"), hex("#44b8ff"), hex("#9c68ff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const stMask = new Uint8Array(S * S);

  function mark(x, y, col) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    colBuf[y * S + x] = col;
    maskBuf[y * S + x] = 1;
  }

  function drawStar(cx, cy, oR, iR, rot) {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k & 1) ? iR : oR;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    const rMax = Math.ceil(oR + 2);
    const x0 = Math.max(12, Math.floor(cx - rMax)), x1 = Math.min(S - 13, Math.ceil(cx + rMax));
    const y0 = Math.max(12, Math.floor(cy - rMax)), y1 = Math.min(S - 13, Math.ceil(cy + rMax));
    stMask.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (insidePoly(x, y, pts)) stMask[y * S + x] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        if (stMask[idx]) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          let v = d < oR * 0.34 ? 1.0 : 0.62 - (dx * 0.25 + dy * 0.45) / oR * 0.42;
          mark(x, y, dither(GOLD, Math.min(1, Math.max(0.05, v)), x, y));
        } else if (stMask[idx - 1] || stMask[idx + 1] || stMask[idx - S] || stMask[idx + S]) {
          mark(x, y, OUT_D);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.36) % 1;
    colBuf.fill(0);
    maskBuf.fill(0);

    const cx = 79.5, baseCy = 95.5, R = 37.5;
    const open = (u >= 0.14 && u < 0.80) ? Math.sin(((u - 0.14) / 0.66) * Math.PI) : 0;

    const gap = Math.round(open * 15.0);
    const botCy = baseCy + Math.round(gap * 0.55) - 2;
    const topCy = baseCy - gap - 7 - Math.round(open * 6.0);
    const tcx = cx - Math.round(open * 14.0);

    // 1. Vivid rainbow beam pillar shooting straight up through open sphere
    if (open > 0.10) {
      const beamTop = Math.round(baseCy - 38 - open * 42);
      const beamBot = botCy + 2;
      for (let y = beamTop; y <= beamBot; y++) {
        const bu = (beamBot - y) / Math.max(1, beamBot - beamTop);
        const hw = 15.0 + bu * 20.0 * open;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const x = Math.round(cx + dx);
          if (Math.abs(dx) < hw * 0.25) mark(x, y, GOLD[5]);
          else {
            const band = (Math.floor((dx + hw) / 7.5) + Math.floor(t / 3)) % BEAM.length;
            mark(x, y, BEAM[band]);
          }
        }
      }
    }

    // 2. Lower pearl-silver hemisphere with beveled gold collar
    for (let dy = 0; dy <= Math.ceil(R); dy++) {
      const y = Math.round(botCy + dy);
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const x = Math.round(cx + dx);
        if (dy < 7.2) {
          mark(x, y, dither(GOLD, 0.56 - dx / R * 0.42 + (dy < 2 ? 0.16 : 0), x, y));
        } else {
          const lit = -(dx * 0.48 + dy * 0.55) / R;
          mark(x, y, dither(SILVER, Math.min(1, Math.max(0.05, 0.52 + lit * 0.44 - (d > R - 3 ? 0.22 : 0))), x, y));
        }
      }
    }

    // 3. Upper royal-violet hemisphere popping up-left with gold star crest & gloss
    for (let dy = -Math.ceil(R); dy <= 0; dy++) {
      const y = Math.round(topCy + dy);
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const x = Math.round(tcx + dx);
        if (dy > -7.2) {
          mark(x, y, dither(GOLD, 0.56 - dx / R * 0.42 + (dy > -2 ? 0.16 : 0), x, y));
        } else {
          const lit = -(dx * 0.48 + dy * 0.65) / R;
          let col = dither(VIOLET, Math.min(0.88, Math.max(0.05, 0.36 + lit * 0.46)), x, y);
          // Gold star emblem etched onto lid
          if (Math.abs(dx) + Math.abs(dy + 21) <= 5.5) col = GOLD[3];
          // Crisp glossy white rim highlight
          if (Math.hypot(dx + 16, dy + 19) < 4.5) col = VIOLET[5];
          mark(x, y, col);
        }
      }
    }

    // 4. Emerging golden 5-pointed star (or closed center clasp button)
    if (open > 0.12) {
      drawStar(cx + open * 17.5, baseCy - 18 - open * 31.0, 12.5 + open * 8.2, (12.5 + open * 8.2) * 0.48, open * 0.30);
    } else {
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const d = Math.hypot(dx, dy);
          const x = Math.round(cx + dx), y = Math.round(baseCy + dy - 2);
          if (d <= 9.8 && d > 7.6) mark(x, y, OUT_D);
          else if (d <= 7.6) mark(x, y, dither(GOLD, 0.92 - d / 10 * 0.55, x, y));
        }
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gachasummon_hi;
},
function(){
const achievementcup_hi = (() => {
  // 実績トロフィー　12fps・42コマ
  const S = 160;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#1b150e");
  const GOLD = new Uint32Array([
    hex("#6b3b0a"), hex("#9e5c12"), hex("#ce861c"), hex("#f2b830"),
    hex("#ffe068"), hex("#fff5b8"), hex("#ffffff")
  ]);
  const LEAF = new Uint32Array([
    hex("#0e3e1c"), hex("#1b682e"), hex("#2e9c44"), hex("#5ac85c"), hex("#9ee884")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5;
  const wreathCol = new Uint32Array(S * S);
  const wreathMask = new Uint8Array(S * S);

  function markW(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    wreathCol[iy * S + ix] = col;
    wreathMask[iy * S + ix] = 1;
  }

  function drawLeaf(lx0, ly0, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.55) {
      const u = i / len;
      const hw = wid * Math.sin(u * Math.PI);
      for (let s = -hw; s <= hw; s += 0.55) {
        const px = lx0 + ca * i + nx * s, py = ly0 + sa * i + ny * s;
        let v = 0.52 - (s / Math.max(0.5, hw)) * 0.34 - (u < 0.2 ? 0.16 : 0);
        if (Math.abs(s) < 0.65) v += 0.18;
        markW(px, py, dither(LEAF, Math.min(1, Math.max(0, v)), Math.round(px), Math.round(py)));
      }
    }
  }

  // Pre-render curved green laurel wreath at init
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const ang = side > 0 ? Math.PI * 0.34 - u * 1.38 : Math.PI * 0.66 + u * 1.38;
      const bx = cx + Math.cos(ang) * 47.0;
      const by = 81.5 + Math.sin(ang) * 43.5;
      drawLeaf(bx, by, ang + side * 0.45, 14.8, 5.4);
      drawLeaf(bx, by, ang - side * 0.72, 12.6, 4.8);
    }
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.set(wreathCol);
    maskBuf.set(wreathMask);

    const lift = Math.round(Math.max(0, Math.sin(phase)) * -7.0);
    const flash = Math.pow(Math.max(0, Math.sin(phase)), 3);
    const cy = 66 + lift;

    // Sculpted side handles
    for (const side of [-1, 1]) {
      for (let a = -1.2; a <= 1.2; a += 0.05) {
        const hx = cx + side * (24.5 + Math.cos(a) * 9.0);
        const hy = cy - 7 + Math.sin(a) * 12.2;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.8) {
              mark(hx + dx, hy + dy, dither(GOLD, (side < 0 ? 0.56 : 0.34) - dy * 0.12, Math.round(hx + dx), Math.round(hy + dy)));
            }
          }
        }
      }
    }

    // Wide sculpted golden chalice bowl
    for (let dy = -26; dy <= 16; dy++) {
      const u = (dy + 26) / 42;
      const hw = 26.4 * (1 - Math.pow(u, 2.2) * 0.48);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / Math.max(1, hw);
        let v = 0.58 - nx * 0.34 - (dy > 11 ? 0.22 : 0) + (dy < -20 ? 0.16 : 0);
        if (flash > 0.48 && nx < 0.32) v = 1.0;
        else if (flash > 0.22 && nx < -0.1) v = 1.0;
        mark(cx + dx, cy + dy, dither(GOLD, Math.min(1, Math.max(0, v)), Math.round(cx + dx), Math.round(cy + dy)));
      }
    }

    // Bright embossed star emblem on goblet belly
    for (let i = -5; i <= 5; i++) {
      mark(cx + i, cy - 5, Math.abs(i) < 3 ? GOLD[6] : GOLD[4]);
      mark(cx, cy - 5 + i, Math.abs(i) < 3 ? GOLD[6] : GOLD[4]);
    }
    mark(cx - 2, cy - 3, GOLD[5]); mark(cx + 2, cy - 3, GOLD[5]);
    mark(cx - 2, cy - 7, GOLD[5]); mark(cx + 2, cy - 7, GOLD[5]);

    // Stem & stepped pedestal base
    for (let dy = 17; dy <= 33; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        mark(cx + dx, cy + dy, dither(GOLD, 0.56 - dx * 0.08, Math.round(cx + dx), Math.round(cy + dy)));
      }
    }
    for (let dy = 34; dy <= 45; dy++) {
      const hw = dy < 39 ? 14 : 19;
      for (let dx = -hw; dx <= hw; dx++) {
        let v = 0.48 - dx / hw * 0.30;
        if (dy === 34 || dy === 39) v += 0.26;
        else if (dy === 45) v -= 0.22;
        mark(cx + dx, cy + dy, dither(GOLD, Math.min(1, Math.max(0, v)), Math.round(cx + dx), Math.round(cy + dy)));
      }
    }

    // Tiny golden sparkles twinkling on left & right laurel leaves
    const gL = Math.pow(Math.max(0, Math.sin(phase + 0.8)), 3);
    const gR = Math.pow(Math.max(0, Math.sin(phase - 1.4)), 3);
    if (gL > 0.25) {
      for (let i = -4; i <= 4; i++) {
        mark(28 + i, 56, Math.abs(i) < 2 ? GOLD[6] : GOLD[4]);
        mark(28, 56 + i, Math.abs(i) < 2 ? GOLD[6] : GOLD[4]);
      }
    }
    if (gR > 0.25) {
      for (let i = -4; i <= 4; i++) {
        mark(130 + i, 68, Math.abs(i) < 2 ? GOLD[6] : GOLD[4]);
        mark(130, 68 + i, Math.abs(i) < 2 ? GOLD[6] : GOLD[4]);
      }
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return achievementcup_hi;
},
function(){
const skilltree_hi = (() => {
  // スキルツリー　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#141126");
  const GOLD = new Uint32Array([
    hex("#6b3e0b"), hex("#a86416"), hex("#dc9820"), hex("#fcc638"),
    hex("#ffea88"), hex("#ffffff")
  ]);
  const ORB = new Uint32Array([
    hex("#102c6c"), hex("#1c4cb0"), hex("#2e7ce0"), hex("#62b8ff"),
    hex("#bce8ff"), hex("#ffffff")
  ]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(x, y, col) {
    if (x < 12 || x >= S - 12 || y < 12 || y >= S - 12) return;
    colBuf[y * S + x] = col;
    maskBuf[y * S + x] = 1;
  }

  function drawLine(x0, y0, x1, y1, pulseU) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      const isP = pulseU >= 0 && Math.abs(u - pulseU) < 0.14;
      const r = isP ? 5.6 : 4.6;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dy);
          if (dist > r) continue;
          const v = isP ? (1.0 - dist / r * 0.45) : (0.58 - (dx * 0.35 + dy * 0.45) / r * 0.42);
          mark(Math.round(x + dx), Math.round(y + dy), dither(GOLD, Math.min(1, Math.max(0, v)), Math.round(x + dx), Math.round(y + dy)));
        }
      }
    }
  }

  function drawNode(cx, cy, R, litGlow) {
    const ri = Math.ceil(R + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      const y = Math.round(cy + dy);
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const x = Math.round(cx + dx);
        const lit = -(dx * 0.48 + dy * 0.64) / R;
        if (d > R - 5.0) {
          const ridge = 1 - Math.abs((d - (R - 2.5)) / 2.5);
          mark(x, y, dither(GOLD, Math.min(1, Math.max(0, 0.34 + lit * 0.42 + ridge * 0.24)), x, y));
        } else {
          let v = 0.48 + lit * 0.36 + litGlow * 0.42;
          let col = dither(ORB, Math.min(1, Math.max(0, v)), x, y);
          if (Math.hypot(dx + R * 0.28, dy + R * 0.30) < R * 0.22) col = ORB[5];
          else if (litGlow > 0.55 && d < R * 0.42) col = ORB[5];
          mark(x, y, col);
        }
      }
    }
  }

  const root = [79.5, 115.5];
  const tops = [[36.5, 52.0], [79.5, 37.5], [122.5, 52.0]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.fill(0);
    maskBuf.fill(0);

    const pulses = [-1, -1, -1];
    const glows = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const dt = (t - i * 14 + N) % N;
      if (dt < 12) pulses[i] = dt / 12;
      if (dt >= 9 && dt < 22) glows[i] = Math.sin(((dt - 9) / 13) * Math.PI);
    }

    for (let i = 0; i < 3; i++) drawLine(root[0], root[1], tops[i][0], tops[i][1], pulses[i]);
    drawNode(root[0], root[1], 20.2, t < 6 ? 0.6 : 0.25);
    for (let i = 0; i < 3; i++) drawNode(tops[i][0], tops[i][1], 17.5, glows[i]);

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skilltree_hi;
},
function(){
const upgradehammer_hi = (() => {
  // 強化ハンマー　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#181320");
  const STEEL = new Uint32Array([
    hex("#3e4860"), hex("#64708f"), hex("#8e9cb8"), hex("#bfcbe2"), hex("#ecf2fc")
  ]);
  const GOLD = new Uint32Array([
    hex("#76420b"), hex("#b26a14"), hex("#e29e20"), hex("#fcc83a"), hex("#ffed92"), hex("#ffffff")
  ]);
  const WOOD = new Uint32Array([hex("#462310"), hex("#6c391c"), hex("#9c582a"), hex("#c2763e")]);
  const RING = new Uint32Array([hex("#1646a6"), hex("#2e7be8"), hex("#68c4ff"), hex("#d4f5ff")]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  function drawStar(cx, cy, arm) {
    if (arm < 2) return;
    const ai = Math.ceil(arm);
    for (let dy = -ai; dy <= ai; dy++) {
      for (let dx = -ai; dx <= ai; dx++) {
        if (Math.pow(Math.abs(dx) / arm, 0.58) + Math.pow(Math.abs(dy) / arm, 0.58) > 1.0) continue;
        const v = 1.0 - Math.hypot(dx, dy) / arm * 0.65;
        mark(cx + dx, cy + dy, dither(GOLD, Math.min(1, v), Math.round(cx + dx), Math.round(cy + dy)));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.50) % 1;
    colBuf.fill(0);
    maskBuf.fill(0);

    // 1. Floating blue upgrade anvil ring below
    const rcx = 94.0, rcy = 117.5;
    const hitP = (u >= 0.44 && u < 0.74) ? Math.sin(((u - 0.44) / 0.30) * Math.PI) : 0;
    const rx = 37.5 + hitP * 8.8, ry = 12.6 + hitP * 2.0;
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * TAU;
      const px = rcx + Math.cos(a) * rx;
      const py = rcy + Math.sin(a) * ry;
      const front = Math.sin(a) >= 0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7.2) {
            mark(px + dx, py + dy, dither(RING, hitP * 0.42 + (front ? 0.56 : 0.24) - dy * 0.08, Math.round(px + dx), Math.round(py + dy)));
          }
        }
      }
    }

    // 2. Dynamic rotating steel & gold forge hammer
    const pivX = 35.0, pivY = 110.0;
    let ang;
    if (u < 0.34) ang = -0.82 - Math.sin((u / 0.34) * Math.PI * 0.5) * 0.34;
    else if (u < 0.48) { const p = (u - 0.34) / 0.14; ang = -1.16 + p * p * 0.90; }
    else { const p = (u - 0.48) / 0.52; ang = -0.26 - Math.sin(p * Math.PI * 0.5) * 0.56; }
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // Turned wooden handle with gold pommel & collar
    for (let lx = -5; lx <= 78; lx += 0.55) {
      for (let ly = -6.0; ly <= 6.0; ly += 0.55) {
        const px = pivX + lx * ca - ly * sa;
        const py = pivY + lx * sa + ly * ca;
        const isGold = lx < 7 || lx > 68;
        const v = 0.56 - (ly / 6.0) * 0.38;
        mark(px, py, dither(isGold ? GOLD : WOOD, Math.min(1, Math.max(0, v)), Math.round(px), Math.round(py)));
      }
    }

    // Chunky beveled steel & gold forge hammer head
    for (let lx = 51; lx <= 87; lx += 0.55) {
      for (let ly = -32; ly <= 32; ly += 0.55) {
        if (Math.abs(ly) > 28 && (lx < 56 || lx > 82)) continue;
        const px = pivX + lx * ca - ly * sa;
        const py = pivY + lx * sa + ly * ca;
        const isGold = Math.abs(ly) > 23.5 || Math.abs(ly) < 7.8;
        const v = 0.56 - (lx - 69) / 18 * 0.38 - (Math.abs(ly) > 28 ? 0.12 : 0);
        mark(px, py, dither(isGold ? GOLD : STEEL, Math.min(1, Math.max(0, v)), Math.round(px), Math.round(py)));
      }
    }

    // 3. Three golden 4-point star sparks popping off impact
    if (u >= 0.45 && u < 0.86) {
      const su = (u - 0.45) / 0.41;
      const sx0 = 98, sy0 = 105;
      drawStar(sx0 - 38 * su - 7, sy0 - 52 * su - 9, 9.4 * (1 - su * 0.42));
      drawStar(sx0 + 26 * su + 9, sy0 - 56 * su - 14, 9.8 * (1 - su * 0.42));
      drawStar(sx0 + 38 * su + 11, sy0 - 16 * su - 5, 7.6 * (1 - su * 0.45));
    }

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return upgradehammer_hi;
},
function(){
const reroll_hi = (() => {
  // 引き直しボタン　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0f2618");
  const GREEN = new Uint32Array([
    hex("#124f26"), hex("#1c823a"), hex("#32ba52"), hex("#6ce87a"), hex("#c2ffc8")
  ]);
  const DIE = new Uint32Array([
    hex("#76829d"), hex("#a2aec7"), hex("#ccd5e8"), hex("#eef2fa"), hex("#ffffff")
  ]);
  const PIP_K = hex("#21273b");
  const PIP_R = hex("#dc2832");
  const PIP_RL = hex("#ff6a64");
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const colBuf = new Uint32Array(S * S);
  const maskBuf = new Uint8Array(S * S);
  const dMask = new Uint8Array(S * S);
  const dExt = new Uint8Array(S * S);

  function mark(px, py, col) {
    const ix = Math.round(px), iy = Math.round(py);
    if (ix < 12 || ix >= S - 12 || iy < 12 || iy >= S - 12) return;
    colBuf[iy * S + ix] = col;
    maskBuf[iy * S + ix] = 1;
  }

  function drawCurvedArrow(cx, cy, R, aStart, aLen) {
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const a = aStart + (i / steps) * aLen;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let dr = -5.2; dr <= 5.2; dr += 0.55) {
        const px = cx + ca * (R + dr), py = cy + sa * (R + dr);
        const v = 0.52 - dr / 5.2 * 0.36;
        mark(px, py, dither(GREEN, Math.min(1, Math.max(0, v)), Math.round(px), Math.round(py)));
      }
    }
    const aTip = aStart + aLen;
    const tx = -Math.sin(aTip), ty = Math.cos(aTip);
    const nx = Math.cos(aTip), ny = Math.sin(aTip);
    const hx = cx + nx * R, hy = cy + ny * R;
    for (let f = -3.5; f <= 15.2; f += 0.55) {
      const hw = 12.6 * Math.max(0, 1 - (f + 3.5) / 18.7);
      for (let s = -hw; s <= hw; s += 0.55) {
        const px = hx + tx * f + nx * s, py = hy + ty * f + ny * s;
        mark(px, py, dither(GREEN, Math.min(1, Math.max(0, 0.56 - s / 12.6 * 0.38)), Math.round(px), Math.round(py)));
      }
    }
  }

  const pipSets = {
    1: [[0, 0]],
    3: [[-12.2, -12.2], [0, 0], [12.2, 12.2]],
    4: [[-12.2, -12.2], [12.2, -12.2], [-12.2, 12.2], [12.2, 12.2]],
    5: [[-12.2, -12.2], [12.2, -12.2], [0, 0], [-12.2, 12.2], [12.2, 12.2]],
  };

  function drawDie(cx, cy, ang, topFace) {
    const hs = 26.8;
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const caf = Math.cos(ang), saf = Math.sin(ang);
    dMask.fill(0); dExt.fill(0);
    for (let dy = -38; dy <= 38; dy++) {
      for (let dx = -38; dx <= 38; dx++) {
        const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
        const qx = Math.abs(lx) - (hs - 7.0), qy = Math.abs(ly) - (hs - 7.0);
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 7.0;
        if (sd <= 0) {
          const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
          dMask[iy * S + ix] = 1;
          dExt[(iy + 5) * S + ix] = 1;
          dExt[(iy + 3) * S + ix] = 1;
          dExt[(iy + 2) * S + ix] = 1;
          dExt[(iy + 4) * S + ix] = 1;
        }
      }
    }
    for (let y = 34; y < 126; y++) {
      const row = y * S;
      for (let x = 34; x < 126; x++) {
        const idx = row + x;
        if (dMask[idx] || dExt[idx]) continue;
        if (dMask[idx - 1] || dMask[idx + 1] || dMask[idx - S] || dMask[idx + S]
          || dExt[idx - 1] || dExt[idx + 1] || dExt[idx - S] || dExt[idx + S]) {
          colBuf[idx] = OUT_D; maskBuf[idx] = 1;
        }
      }
    }
    for (let y = 34; y < 126; y++) {
      const row = y * S;
      for (let x = 34; x < 126; x++) {
        const idx = row + x;
        if (dExt[idx]) { colBuf[idx] = DIE[0]; maskBuf[idx] = 1; }
      }
    }
    for (let y = 34; y < 126; y++) {
      const row = y * S;
      for (let x = 34; x < 126; x++) {
        const idx = row + x;
        if (!dMask[idx]) continue;
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
        let v = 0.92;
        if (lx > hs - 5.5 || ly > hs - 5.5) v = 0.24;
        else if (lx > hs - 9.2 || ly > hs - 9.2) v = 0.56;
        else v = 0.94 - (lx + ly) / 140;
        colBuf[idx] = dither(DIE, Math.min(1, Math.max(0, v)), x, y);
        maskBuf[idx] = 1;
      }
    }
    const pips = pipSets[topFace];
    const pr = topFace === 1 ? 8.0 : 5.0;
    for (const [px, py] of pips) {
      const rx = px * caf - py * saf, ry = px * saf + py * caf;
      const ri = Math.ceil(pr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > pr) continue;
          const col = topFace === 1 ? (dx + dy < -2 ? PIP_RL : PIP_R) : PIP_K;
          mark(cx + rx + dx, cy + ry + dy, col);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    colBuf.fill(0);
    maskBuf.fill(0);

    const cx = 79.5, cy = 77.5;
    drawCurvedArrow(cx, cy + 1.5, 53.5, phase - Math.PI * 0.85, 2.05);
    drawCurvedArrow(cx, cy + 1.5, 53.5, phase + Math.PI * 0.15, 2.05);

    const half = Math.floor(t / 24);
    const localU = (t % 24) / 24;
    const spin = localU < 0.55 ? Math.sin((localU / 0.55) * Math.PI * 0.5) * (Math.PI * 0.5) : 0;
    const faces = [5, 1, 4, 3];
    drawDie(cx, cy, spin, faces[(half * 2 + (localU >= 0.55 ? 1 : 0)) & 3]);

    data.fill(0);
    for (let y = 12; y < S - 12; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const idx = row + x;
        if (maskBuf[idx]) data[idx] = colBuf[idx];
        else if (maskBuf[idx - 1] || maskBuf[idx + 1] || maskBuf[idx - S] || maskBuf[idx + S]) {
          data[idx] = OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reroll_hi;
},
function(){
const battletimer_hi = (() => {
  // 制限タイマー　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }

  const OUT_D = hex("#0b0f22");
  const RIM = new Uint32Array([
    hex("#131c42"), hex("#1f2e66"), hex("#324a94"), hex("#5474c4"), hex("#96b4ec")
  ]);
  const DIAL = new Uint32Array([hex("#111630"), hex("#1a2248"), hex("#283466")]);
  const RED = new Uint32Array([
    hex("#76101b"), hex("#b41a24"), hex("#e22e34"), hex("#ff6a56"), hex("#ffb49e")
  ]);
  const WHITE = new Uint32Array([hex("#9cb0d0"), hex("#dce6f5"), hex("#ffffff")]);
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function dither(ramp, v, x, y) {
    const d = (BAYER[((y & 3) << 2) | (x & 3)] * 0.0625 - 0.5) * 0.45;
    let i = Math.floor(v * (ramp.length - 1) + d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const cx = 79.5, cy = 83.5, R = 57.5;
  const base = new Uint32Array(S * S);

  // Top stopwatch crown stem & push button
  for (let dy = -7; dy <= 2; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      base[Math.round(cy - R - 2 + dy) * S + Math.round(cx + dx)] = dither(RIM, 0.56 - dx / 7 * 0.36, Math.round(cx + dx), Math.round(cy - R - 2 + dy));
    }
  }
  for (let dy = -10; dy <= -6; dy++) {
    for (let dx = -14; dx <= 14; dx++) {
      base[Math.round(cy - R - 2 + dy) * S + Math.round(cx + dx)] = dither(RIM, 0.68 - dx / 14 * 0.36 - (dy + 8) * 0.14, Math.round(cx + dx), Math.round(cy - R - 2 + dy));
    }
  }
  // Stopwatch outer bevel rim
  for (let y = 20; y < S - 14; y++) {
    for (let x = 18; x < S - 18; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const lit = -(dx * 0.52 + dy * 0.7) / R;
      if (d > R - 12.2) {
        const ridge = 1 - Math.abs((d - (R - 6.1)) / 6.1);
        base[y * S + x] = dither(RIM, 0.32 + lit * 0.42 + ridge * 0.24, x, y);
      } else if (d > R - 15.0) {
        base[y * S + x] = OUT_D;
      } else {
        base[y * S + x] = dither(DIAL, Math.max(0, 0.38 - d / R * 0.42), x, y);
      }
    }
  }
  // Precompute crisp 1px outer outline onto base
  const baseOut = new Uint32Array(S * S);
  for (let y = 12; y < S - 10; y++) {
    const row = y * S;
    for (let x = 12; x < S - 10; x++) {
      const idx = row + x;
      if (base[idx]) baseOut[idx] = base[idx];
      else if (base[idx - 1] || base[idx + 1] || base[idx - S] || base[idx + S]) baseOut[idx] = OUT_D;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.28) % 1;
    const remain = Math.max(0.08, 1.0 - u);
    const urgent = remain < 0.30 && (t % 4 < 2);
    data.set(baseOut);

    // Remaining red countdown pie sector
    const dIn = R - 15.2;
    const di = Math.ceil(dIn);
    for (let dy = -di; dy <= di; dy++) {
      const y = Math.round(cy + dy);
      for (let dx = -di; dx <= di; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > dIn || d <= 7.0) continue;
        const a = (Math.atan2(dy, dx) + Math.PI / 2 + TAU) % TAU;
        const frac = a / TAU;
        if (frac < u) continue;
        const x = Math.round(cx + dx);
        let v = urgent ? 0.72 : 0.50;
        if (d > R - 23.0) v += 0.24;
        else if (dy > 12) v -= 0.16;
        if (Math.abs(frac - u) < 0.012 || frac > 0.988) v = 0.08;
        data[y * S + x] = dither(RED, Math.min(1, Math.max(0, v)), x, y);
      }
    }

    // 4 subtle cardinal tick marks (no numbers!)
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = R - 21.5; r <= R - 16.5; r += 0.5) {
        const tx = Math.round(cx + ca * r), ty = Math.round(cy + sa * r);
        data[ty * S + tx] = WHITE[1];
        data[(ty + 1) * S + tx] = WHITE[0];
        data[ty * S + (tx + 1)] = WHITE[0];
      }
    }

    // Crisp white tapering clock hand + center pin
    const handA = -Math.PI / 2 + u * TAU;
    const ca = Math.cos(handA), sa = Math.sin(handA);
    const nx = -sa, ny = ca;
    for (let r = -4; r <= R - 19.0; r += 0.5) {
      const hw = r > R - 27.0 ? 2.2 : 3.4;
      for (let s = -hw; s <= hw; s += 0.5) {
        const px = Math.round(cx + ca * r + nx * s), py = Math.round(cy + sa * r + ny * s);
        data[py * S + px] = Math.abs(s) < hw * 0.58 ? WHITE[2] : WHITE[0];
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) data[Math.round(cy + dy) * S + Math.round(cx + dx)] = d < 3.6 ? WHITE[2] : WHITE[0];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return battletimer_hi;
}
]);
