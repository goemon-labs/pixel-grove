window.pixelBatch("2331-hi",[
function(){
const rollback_hi = (() => {
  // バージョン戻し　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e142a");
  const OUT_B = hex("#183c82");
  const OUT_O = hex("#6c260a");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const ORANGE = makeRamp([hex("#7a2808"), hex("#c65010"), hex("#f28220"), hex("#ffbc48"), hex("#ffea98"), hex("#ffffff")], 16);

  function inDia(px, py, cx, cy, rx, ry) {
    return (Math.abs(px - cx) / rx + Math.abs(py - cy) / ry) <= 1.0;
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function drawPlate(cx, cy, glow) {
    const rx = 57.5, ry = 24.5, thick = 14;
    for (let y = Math.floor(cy); y <= cy + Math.ceil(ry) + thick; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = Math.abs(x - cx) / rx;
        const bot = cy + (1 - dx) * ry;
        if (y < bot - 1 || y > bot + thick) continue;
        const i = y * S + x; occ[i] = 1; partBuf[i] = 1;
        const v = (x < cx ? 0.44 : 0.22) + glow * 0.28 - (y >= bot + thick - 2.5 ? 0.14 : 0);
        colBuf[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
      }
    }
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        if (!inDia(x, y, cx, cy, rx, ry)) continue;
        const i = y * S + x; occ[i] = 1; partBuf[i] = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        let v = 0.72 - ((x - cx) / rx) * 0.16 - ((y - cy) / ry) * 0.14 + glow * 0.34 + dither;
        if (!inDia(x, y - 2, cx, cy, rx, ry) && y < cy) v = 0.90;
        colBuf[i] = glow > 0.6 && x < cx + 14 ? WHITE : BLUE[clamp(Math.floor(v * 15), 0, 15)];
      }
    }
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const sy = Math.round(cy + (1 - Math.abs(x - cx) / rx) * ry);
      colBuf[sy * S + x] = OUT_D; colBuf[(sy + 1) * S + x] = OUT_D;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    const lowGlow = (p >= 0.48 && p < 0.86) ? Math.sin(((p - 0.48) / 0.38) * Math.PI) : 0;
    drawPlate(79, 106, lowGlow);
    drawPlate(79, 73, 0);

    // Sweeping orange counterclockwise rewind arc arrow
    const angMax = p < 0.56 ? (0.45 + 0.55 * (p / 0.56)) : 1.0;
    const cx = 80, cy = 63, rx = 46, ry = 34;
    const arrowMask = new Uint8Array(S * S);
    const totalSpan = Math.PI * 0.92;
    const endAng = 0.02 - totalSpan * angMax;
    for (let i = 0; i <= 140; i++) {
      const a = 0.02 - (i / 140) * (totalSpan * angMax);
      const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
      for (let y = Math.floor(py - 8.2); y <= Math.ceil(py + 8.2); y++) {
        for (let x = Math.floor(px - 8.2); x <= Math.ceil(px + 8.2); x++) {
          if (Math.hypot(x - px, y - py) <= 8.2 && x >= 6 && x < S - 6 && y >= 6 && y < S - 6) arrowMask[y * S + x] = 1;
        }
      }
    }
    const tipX = cx + Math.cos(endAng - 0.16) * rx, tipY = cy + Math.sin(endAng - 0.16) * ry + 7;
    const baseX = cx + Math.cos(endAng + 0.16) * rx, baseY = cy + Math.sin(endAng + 0.16) * ry;
    const vx = tipX - baseX, vy = tipY - baseY, vLen = Math.hypot(vx, vy) || 1;
    const ux = vx / vLen, uy = vy / vLen, nx = -uy, ny = ux;
    for (let dy = -24; dy <= 24; dy++) for (let dx = -24; dx <= 24; dx++) {
      const px = baseX + dx, py = baseY + dy;
      const along = (px - baseX) * ux + (py - baseY) * uy;
      const perp = (px - baseX) * nx + (py - baseY) * ny;
      if (along >= -2 && along <= vLen + 5) {
        const hw = (1 - Math.max(0, along) / (vLen + 5)) * 17.5;
        if (Math.abs(perp) <= hw) {
          const ix = Math.round(px), iy = Math.round(py);
          if (ix >= 6 && ix < S - 6 && iy >= 6 && iy < S - 6) arrowMask[iy * S + ix] = 1;
        }
      }
    }

    const sweepAng = 0.02 - (p * 1.3) * totalSpan;
    for (let y = 5; y < S - 5; y++) for (let x = 5; x < S - 5; x++) {
      const i = y * S + x;
      if (!arrowMask[i]) continue;
      for (const off of [-1, 1, -S, S, -2, 2]) {
        if (!arrowMask[i + off] && occ[i + off]) colBuf[i + off] = OUT_D;
      }
      const a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      let v = clamp(0.60 - ((y - (cy - 34)) / 68) * 0.44, 0, 1);
      if (Math.abs(a - sweepAng) < 0.25) v = 0.92 + lowGlow * 0.08;
      occ[i] = 1; partBuf[i] = 2; colBuf[i] = v > 0.95 ? WHITE : ORANGE[clamp(Math.floor(v * 15), 0, 15)];
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occ[i - 1]) n = i - 1;
      else if (occ[i + 1]) n = i + 1;
      else if (occ[i - S]) n = i - S;
      else if (occ[i + S]) n = i + S;
      if (!n) continue;
      data[i] = partBuf[n] === 2 ? OUT_O : (y > 102 ? OUT_D : OUT_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rollback_hi;
},
function(){
const sandboxenv_hi = (() => {
  // 検証サンドボックス　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function isoProj(x, y, z, cx, cy, scale) {
    return [cx + (x - z) * 0.866 * scale, cy + (x + z) * 0.5 * scale - y * scale];
  }
  function inQuad(px, py, q) {
    let pos = false, neg = false;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cr > 0) pos = true; else if (cr < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162a");
  const OUT_B = hex("#18548c");
  const CYAN_BACK = hex("#1876c4"), CYAN_FRONT = hex("#48ceff"), CYAN_HI = hex("#c8f6ff");
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#b8ffc8")], 10);

  const outerV = [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]];
  const backEdges = [[0, 1], [0, 3], [0, 4]];
  const frontEdges = [[1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [7, 4], [1, 5], [2, 6], [3, 7]];
  const ringOrder = [[4, 5], [5, 6], [6, 7], [7, 4], [3, 7], [2, 3], [1, 2], [1, 5]];

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  function stampDashedEdge(a, b, front, pulseU) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const steps = Math.ceil(len * 1.5);
    const r = front ? 3.2 : 2.4;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      if (Math.sin(u * Math.PI * 3.4) < -0.1) continue;
      const px = a[0] + dx * u, py = a[1] + dy * u;
      let col = front ? CYAN_FRONT : CYAN_BACK;
      if (pulseU >= 0 && Math.abs(u - pulseU) < 0.22) col = Math.abs(u - pulseU) < 0.10 ? WHITE : CYAN_HI;
      for (let oy = -4; oy <= 4; oy++) for (let ox = -4; ox <= 4; ox++) {
        if (Math.hypot(ox, oy) <= r) {
          const ix = Math.round(px + ox), iy = Math.round(py + oy);
          if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) {
            occ[iy * S + ix] = 1; colBuf[iy * S + ix] = oy < -1 ? mixCol(col, WHITE, 0.35) : col;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rotY = p * (Math.PI / 2);
    const bob = Math.sin(p * Math.PI * 2) * 3.8;
    const cx = 79, cy = 79;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    const oPts = outerV.map(v => isoProj(v[0], v[1], v[2], cx, cy, 29.8));
    const edgePos = p * ringOrder.length;
    const activePair = ringOrder[Math.floor(edgePos) % ringOrder.length];
    const activeU = edgePos - Math.floor(edgePos);
    const pulseFor = e => ((e[0] === activePair[0] && e[1] === activePair[1]) || (e[0] === activePair[1] && e[1] === activePair[0])) ? activeU : -1;

    for (const e of backEdges) stampDashedEdge(oPts[e[0]], oPts[e[1]], false, -1);

    // Inner rotating glossy green mini cube
    const cr = Math.cos(rotY), sr = Math.sin(rotY);
    const m3 = outerV.map(([x, y, z]) => [x * cr - z * sr, y, x * sr + z * cr]);
    const m2 = m3.map(([x, y, z]) => isoProj(x, y, z, cx, cy + bob, 15.6));
    const faces = [
      { idx: [4, 5, 6, 7], n: [0, 1, 0] },
      { idx: [0, 1, 5, 4], n: [sr, 0, -cr] },
      { idx: [1, 2, 6, 5], n: [cr, 0, sr] },
      { idx: [2, 3, 7, 6], n: [-sr, 0, cr] },
      { idx: [3, 0, 4, 7], n: [-cr, 0, -sr] }
    ].map(f => ({ ...f, depth: f.idx.reduce((s, vi) => s + m3[vi][0] + m3[vi][2], 0) / 4 }))
     .sort((a, b) => a.depth - b.depth);

    for (const f of faces) {
      if (f.n[0] * 0.65 + f.n[2] * 0.65 + f.n[1] * 0.5 < -0.05) continue;
      const q = f.idx.map(vi => m2[vi]);
      const baseV = f.n[1] > 0.5 ? 0.85 : (f.n[0] < f.n[2] - 0.1 ? 0.56 : 0.25);
      const minX = Math.max(8, Math.floor(Math.min(...q.map(v => v[0]))));
      const maxX = Math.min(S - 9, Math.ceil(Math.max(...q.map(v => v[0]))));
      const minY = Math.max(8, Math.floor(Math.min(...q.map(v => v[1]))));
      const maxY = Math.min(S - 9, Math.ceil(Math.max(...q.map(v => v[1]))));
      for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
        if (!inQuad(x, y, q)) continue;
        const edge = !inQuad(x - 1.4, y, q) || !inQuad(x + 1.4, y, q) || !inQuad(x, y - 1.4, q) || !inQuad(x, y + 1.4, q);
        const i = y * S + x; occ[i] = 1;
        colBuf[i] = edge ? OUT_D : GREEN[Math.min(9, Math.max(0, Math.floor((baseV + (1 - (y - minY) / Math.max(1, maxY - minY)) * 0.16) * 9)))];
      }
    }

    for (const e of frontEdges) stampDashedEdge(oPts[e[0]], oPts[e[1]], true, pulseFor(e));

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 96 ? OUT_D : OUT_B;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sandboxenv_hi;
},
function(){
const apitest_hi = (() => {
  // 疎通テスト　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e182e");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const GLASS = makeRamp([hex("#164296"), hex("#3282de"), hex("#7ac8fa"), hex("#e2f8ff")], 10);
  const INNER = hex("#122244");
  const LIQ = makeRamp([hex("#106fb4"), hex("#24b8f2"), hex("#7ce8ff"), hex("#e6fcff")], 10);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const cx = 79, bCy = 106, bR = 33.4;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    // 1. Flask neck & flared lip
    for (let y = 63; y <= 92; y++) for (let x = 64; x <= 94; x++) {
      const i = y * S + x; occ[i] = 1; partBuf[i] = 1;
      const isWall = x <= 68 || x >= 90;
      colBuf[i] = isWall ? GLASS[x <= 68 ? 7 : 1] : INNER;
    }
    for (let y = 61; y <= 69; y++) for (let x = 57; x <= 101; x++) {
      if (rrSDF(x, y, 57, 61, 101, 69, 3.2) > 0) continue;
      const i = y * S + x; occ[i] = 1; partBuf[i] = 1;
      colBuf[i] = y <= 63 ? GLASS[8] : (y >= 67 ? GLASS[1] : GLASS[x < cx ? 6 : 3]);
    }

    // 2. Round-bottom glass bulb + sloshing cyan liquid + rising bubbles
    const slope = Math.sin(u) * 0.14;
    const sloshY = 100 + Math.cos(u * 2) * 2.2;
    for (let y = 71; y <= 141; y++) for (let x = 44; x <= 114; x++) {
      const dx = x - cx, dy = y - bCy, d = Math.hypot(dx, dy);
      if (d > bR) continue;
      const i = y * S + x; occ[i] = 1; partBuf[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      if (d > bR - 5.4) {
        const v = clamp(0.55 - (dx * 0.42 + dy * 0.40) / bR + dither, 0, 1);
        colBuf[i] = GLASS[clamp(Math.floor(v * 9), 0, 9)];
      } else {
        const sy = sloshY + dx * slope;
        if (y >= sy) {
          const depth = (y - sy) / 36;
          let lv = clamp(0.76 - depth * 0.46 - (dx / bR) * 0.22 + dither, 0, 1);
          if (y - sy < 3.6) lv = 0.94;
          colBuf[i] = LIQ[clamp(Math.floor(lv * 9), 0, 9)];
        } else {
          colBuf[i] = INNER;
        }
      }
      // Glossy curved left glass reflection streak
      if (dx > -26.5 && dx < -19.5 && dy > -14 && dy < 14 && d < bR - 1.5) colBuf[i] = WHITE;
    }

    // Tiny bubbles inside liquid
    for (const [bx, by] of [[71, Math.round(126 - ((t * 1.9) % 24))], [89, Math.round(118 - (((t + 20) * 1.9) % 22))]]) {
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (Math.hypot(ox, oy) <= 2.3) colBuf[(by + oy) * S + (bx + ox)] = ox < 0 && oy < 0 ? WHITE : LIQ[8];
      }
    }

    // 3. Bouncing floating green circular check badge above flask mouth
    const bounce = Math.round(Math.abs(Math.sin(u)) * 8.8);
    const badgeCy = 40 - bounce, badgeR = 19.8;
    for (let dy = -21; dy <= 21; dy++) for (let dx = -21; dx <= 21; dx++) {
      const r = Math.hypot(dx, dy) / badgeR;
      if (r > 1.0) continue;
      const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
      const diff = clamp((dx / badgeR) * -0.45 + (dy / badgeR) * -0.60 + nz * 0.66, 0, 1);
      const i = (badgeCy + dy) * S + (cx + dx);
      occ[i] = 1; partBuf[i] = 2;
      colBuf[i] = GREEN[clamp(Math.floor((0.16 + diff * 0.78) * 15), 0, 15)];
    }
    const segs = [[-9, 1, -2, 8], [-2, 8, 10, -6]];
    for (const [ax, ay, bx, by] of segs) {
      for (let k = 0; k <= 26; k++) {
        const px = Math.round(cx + ax + (bx - ax) * k / 26);
        const py = Math.round(badgeCy + ay + (by - ay) * k / 26);
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.4) colBuf[(py + oy) * S + (px + ox)] = WHITE;
        }
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occ[i - 1]) n = i - 1;
      else if (occ[i + 1]) n = i + 1;
      else if (occ[i - S]) n = i - S;
      else if (occ[i + S]) n = i + S;
      if (!n) continue;
      data[i] = partBuf[n] === 2 ? OUT_G : (y > 118 ? OUT_D : OUT_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apitest_hi;
},
function(){
const schematable_hi = (() => {
  // データ構造図　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e162a");
  const OUT_M = hex("#3a4e7c");
  const PAPER = makeRamp([hex("#7a8eb4"), hex("#a8b9d8"), hex("#d0dcef"), hex("#eef4fc"), hex("#ffffff")], 10);
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#3294f2"), hex("#80d0ff")], 10);
  const CYAN = makeRamp([hex("#1476be"), hex("#48ceff"), hex("#c8f6ff")], 6);
  const DIV = hex("#b4c4e0");
  const STUB = hex("#9cb0d0");

  function linkPt(u) {
    if (u < 0.25) return [64 + (u / 0.25) * 16, 61];
    if (u < 0.75) return [80, 61 + ((u - 0.25) / 0.50) * 38];
    return [80 + ((u - 0.75) / 0.25) * 15, 99];
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  function drawTable(x0, y0, w, h, activeRow) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (rrSDF(x, y, x0, y0, x1, y1, 7) > 0) continue;
      const i = y * S + x; occ[i] = 1;
      if (y <= y0 + 19) {
        colBuf[i] = y >= y0 + 18 ? OUT_D : BLUE[clamp(Math.floor((0.76 - ((y - y0) / 19) * 0.55) * 9), 0, 9)];
      } else {
        const pv = clamp(0.84 - ((y - y0) / h) * 0.26 - (y >= y1 - 5 ? 0.34 : 0), 0, 1);
        colBuf[i] = PAPER[clamp(Math.floor(pv * 9), 0, 9)];
      }
    }
    const rowYs = [y0 + 28, y0 + 49, y0 + 70];
    for (let r = 0; r < 3; r++) {
      const ry = rowYs[r], lit = r === activeRow;
      if (lit) {
        for (let y = ry - 5; y <= ry + 10; y++) for (let x = x0 + 4; x <= x1 - 4; x++) {
          colBuf[y * S + x] = y <= ry - 3 ? CYAN[3] : CYAN[5];
        }
      }
      for (let y = ry; y <= ry + 4; y++) for (let x = x0 + 9; x <= x1 - 14; x++) {
        colBuf[y * S + x] = lit ? BLUE[5] : STUB;
      }
      if (r < 2) for (let x = x0 + 5; x <= x1 - 5; x++) colBuf[(ry + 14) * S + x] = DIV;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    for (let i = 0; i <= 110; i++) {
      const [px, py] = linkPt(i / 110);
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx, dy) > 4.2) continue;
        const idx = Math.round(py + dy) * S + Math.round(px + dx);
        occ[idx] = 1; colBuf[idx] = dy < 0 || dx < 0 ? CYAN[3] : CYAN[0];
      }
    }
    if (p >= 0.12 && p <= 0.72) {
      const u = (p - 0.12) / 0.60;
      for (let lag = 0; lag < 12; lag++) {
        const lu = Math.max(0, u - lag * 0.02);
        const [px, py] = linkPt(lu);
        const col = lag < 5 ? WHITE : CYAN[4];
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 3.2) colBuf[Math.round(py + dy) * S + Math.round(px + dx)] = col;
        }
      }
    }

    drawTable(14, 31, 52, 92, (p < 0.35 || p > 0.85) ? 0 : -1);
    drawTable(94, 40, 52, 92, (p >= 0.55 && p < 0.94) ? 1 : -1);

    for (const [ax, ay] of [[64, 61], [95, 99]]) {
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.6) colBuf[(ay + dy) * S + (ax + dx)] = d < 2.5 ? WHITE : CYAN[3];
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 106 ? OUT_D : OUT_M;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return schematable_hi;
},
function(){
const ratethrottle_hi = (() => {
  // 通信制限　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162e");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const CHAN = makeRamp([hex("#0b1634"), hex("#12234c"), hex("#1a3268")], 6);
  const BEAD = makeRamp([hex("#2098e6"), hex("#68d8ff"), hex("#e0faff"), hex("#ffffff")], 8);

  const cy = 79;
  function halfPipe(x) {
    const d = Math.abs(x - 79) / 61.0;
    return 16.0 + (1.0 - Math.exp(-d * d * 8.5)) * 24.8;
  }

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  for (let x = 19; x <= 139; x++) {
    const hh = halfPipe(x), yTop = Math.round(cy - hh), yBot = Math.round(cy + hh);
    for (let y = yTop; y <= yBot; y++) {
      const i = y * S + x; occ[i] = 1;
      const dt = y - yTop, db = yBot - y;
      if (dt <= 8) baseCol[i] = BLUE[clamp(Math.floor((0.92 - dt / 12) * 15), 0, 15)];
      else if (db <= 8) baseCol[i] = BLUE[clamp(Math.floor((0.18 + db / 16) * 15), 0, 15)];
      else baseCol[i] = CHAN[clamp(Math.floor(((y - yTop) / (yBot - yTop)) * 5), 0, 5)];
    }
  }
  for (const [fx0, fx1] of [[14, 22], [136, 144]]) {
    for (let y = 33; y <= 125; y++) for (let x = fx0; x <= fx1; x++) {
      const i = y * S + x; occ[i] = 1;
      const v = clamp(0.84 - ((y - 33) / 92) * 0.68, 0, 1);
      baseCol[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
    }
  }
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { outlineBuf[i] = baseCol[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) outlineBuf[i] = y > 96 ? OUT_D : OUT_B;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(outlineBuf);

    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % N) / N;
      let bx, by;
      if (p < 0.42) {
        const lp = p / 0.42;
        bx = 24 + lp * 52;
        by = cy + (i % 2 === 0 ? -1 : 1) * (1 - lp) * 15.2;
      } else {
        bx = 76 + ((p - 0.42) / 0.58) * 62;
        by = cy;
      }
      const ix = Math.round(bx), iy = Math.round(by);
      for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.6) continue;
        const px = ix + dx, py = iy + dy;
        if (px >= 24 && px <= 134 && occ[py * S + px]) {
          data[py * S + px] = d < 3.6 ? WHITE : BEAD[clamp(Math.floor((1 - d / 8.6) * 7), 0, 7)];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ratethrottle_hi;
},
function(){
const apikey_hi = (() => {
  // 認証キー　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#1c120a");
  const OUT_L = hex("#7a440e");
  const GOLD = makeRamp([hex("#6e360a"), hex("#b26212"), hex("#e4981e"), hex("#ffca3a"), hex("#ffe67a"), hex("#fff8c8")], 16);
  const GEM = makeRamp([hex("#0e388f"), hex("#1c7ce0"), hex("#54d0ff"), hex("#ccf8ff"), hex("#ffffff")], 12);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    const gemGlow = p < 0.34 ? Math.sin((p / 0.34) * Math.PI) : 0;
    const glintX = (p >= 0.16 && p <= 0.68) ? 52 + ((p - 0.16) / 0.52) * 92 : -40;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    // 1. Sleek golden horizontal shaft + collar ring
    for (let y = 66; y <= 83; y++) for (let x = 63; x <= 139; x++) {
      const i = y * S + x; occ[i] = 1;
      const v = clamp(0.76 - ((y - 66) / 17) * 0.62 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04, 0, 1);
      colBuf[i] = Math.abs((x + (y - 74) * 0.8) - glintX) < 7.5 ? WHITE : GOLD[clamp(Math.floor(v * 15), 0, 15)];
    }
    for (let y = 61; y <= 88; y++) for (let x = 66; x <= 73; x++) {
      const i = y * S + x; occ[i] = 1;
      colBuf[i] = GOLD[clamp(Math.floor((0.80 - ((y - 61) / 27) * 0.68) * 15), 0, 15)];
    }

    // 2. Stepped circuit-style golden teeth underneath right shaft
    for (const [tx0, tx1, ty1] of [[89, 97, 97], [101, 109, 108], [115, 123, 101], [127, 137, 111]]) {
      for (let y = 82; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
        const i = y * S + x; occ[i] = 1;
        const v = clamp(x <= tx0 + 2 ? 0.68 : (x >= tx1 - 1 || y >= ty1 - 3 ? 0.20 : 0.48), 0, 1);
        colBuf[i] = Math.abs((x + (y - 84) * 0.6) - glintX) < 6.5 ? WHITE : GOLD[clamp(Math.floor(v * 15), 0, 15)];
      }
    }
    for (let y = 89; y <= 94; y++) for (let x = 104; x <= 106; x++) colBuf[y * S + x] = y < 91 ? GEM[8] : GEM[5];

    // 3. Sculpted golden bow/head on left
    const bx = 43.5, by = 74.0;
    for (let y = 44; y <= 104; y++) for (let x = 14; x <= 72; x++) {
      const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy);
      if (d > 28.8) continue;
      const i = y * S + x; occ[i] = 1;
      const lit = clamp(0.56 - (dx * 0.42 + dy * 0.68) / 28.8 * 0.46 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04, 0, 1);
      colBuf[i] = GOLD[clamp(Math.floor(lit * 15), 0, 15)];
    }

    // 4. Faceted blue round jewel inlaid in bow (no keyhole)
    for (let y = 58; y <= 90; y++) for (let x = 28; x <= 59; x++) {
      const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy);
      if (d > 15.2) continue;
      const i = y * S + x;
      if (d > 12.6) { colBuf[i] = OUT_D; continue; }
      let v = clamp(0.72 - (dx * 0.40 + dy * 0.55) / 14 + gemGlow * 0.35, 0, 1);
      colBuf[i] = (gemGlow > 0.35 && d < 7.0) || Math.hypot(dx + 4.0, dy + 4.0) < 2.8 ? WHITE : GEM[clamp(Math.floor(v * 11), 0, 11)];
    }

    if (p >= 0.58 && p <= 0.74) {
      for (const [gx, gy] of [[146, 73], [141, 66], [141, 80]]) {
        for (let d = -2; d <= 2; d++) {
          occ[gy * S + gx + d] = 2; colBuf[gy * S + gx + d] = d === 0 ? WHITE : GEM[8];
          occ[(gy + d) * S + gx] = 2; colBuf[(gy + d) * S + gx] = d === 0 ? WHITE : GEM[8];
        }
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] === 1 || occ[i + 1] === 1 || occ[i - S] === 1 || occ[i + S] === 1) {
        data[i] = y > 92 ? OUT_D : OUT_L;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apikey_hi;
},
function(){
const twofactorauth_hi = (() => {
  // 二段階認証　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 27.0 + v * 28;
    if (v < 0.50) return 30.8;
    return 30.8 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0b0f20");
  const OUT_B = hex("#183c82");
  const CASING = makeRamp([hex("#141a34"), hex("#222c56"), hex("#3a4a82"), hex("#6f85c4")], 10);
  const SCREEN = hex("#0d152c");
  const UI_DIM = hex("#1b2b52");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0d5c32"), hex("#22b862"), hex("#68f294"), hex("#ffffff")], 10);

  const occ = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const basePart = new Uint8Array(S * S);
  for (let y = 19; y <= 136; y++) for (let x = 24; x <= 99; x++) {
    if (rrSDF(x, y, 24, 19, 99, 136, 14) > 0) continue;
    const i = y * S + x; occ[i] = 1; basePart[i] = 1;
    let v = 0.48 - ((y - 19) / 117) * 0.30;
    if (y <= 24) v = 0.85;
    if (y >= 129) v = 0.12;
    baseCol[i] = CASING[clamp(Math.floor(v * 9), 0, 9)];
    if (rrSDF(x, y, 33, 33, 89, 115, 5) <= 0) baseCol[i] = SCREEN;
  }
  for (let y = 25; y <= 27; y++) for (let x = 52; x <= 71; x++) baseCol[y * S + x] = UI_DIM;
  for (let y = 123; y <= 126; y++) for (let x = 52; x <= 71; x++) baseCol[y * S + x] = CASING[7];
  for (let y = 82; y <= 85; y++) for (let x = 40; x <= 80; x++) baseCol[y * S + x] = UI_DIM;
  for (let y = 94; y <= 97; y++) for (let x = 40; x <= 68; x++) baseCol[y * S + x] = UI_DIM;

  // Bake heraldic shield mask
  const scx = 104.5, sTop = 66, sH = 70;
  const shieldMask = new Uint8Array(S * S);
  for (let y = sTop; y <= sTop + sH; y++) {
    const hw = shieldHW((y - sTop) / sH);
    for (let x = Math.ceil(scx - hw); x <= Math.floor(scx + hw); x++) {
      if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) shieldMask[y * S + x] = 1;
    }
  }

  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);
  const occBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    occBuf.set(occ); colBuf.set(baseCol); partBuf.set(basePart); data.fill(0);

    // 1. Sequential 3 login code dots
    const litCount = p < 0.14 ? 0 : p < 0.28 ? 1 : p < 0.42 ? 2 : p < 0.86 ? 3 : 0;
    for (let i = 0; i < 3; i++) {
      const dxC = 44 + i * 17, lit = i < litCount;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) colBuf[(61 + dy) * S + (dxC + dx)] = lit ? (d < 2.6 ? WHITE : BLUE[11]) : UI_DIM;
      }
    }

    // 2. Glossy blue heraldic shield overlapping lower-right (with subtle diagonal sheen sweep)
    const sheenPos = -40 + p * 165;
    for (let y = sTop; y <= sTop + sH; y++) {
      const v = (y - sTop) / sH, hw = shieldHW(v);
      for (let x = Math.ceil(scx - hw); x <= Math.floor(scx + hw); x++) {
        const i = y * S + x;
        for (const off of [-1, 1, -S, S, -2, 2]) {
          if (!shieldMask[i + off] && occBuf[i + off] && partBuf[i + off] === 1) colBuf[i + off] = OUT_D;
        }
        const dx = x - scx;
        let bv = 0.56 - (dx / hw) * 0.26 - v * 0.22;
        if (Math.abs(dx) > hw - 6 || v < 0.09) bv += dx < 0 ? 0.24 : -0.24;
        if (Math.abs((x - scx) + (y - sTop) - sheenPos) < 6.5) bv += 0.16;
        occBuf[i] = 1; partBuf[i] = 2; colBuf[i] = BLUE[clamp(Math.floor(bv * 15), 0, 15)];
      }
    }

    // 3. Vivid emerald checkmark pops inside shield when all 3 dots lit
    if (litCount === 3) {
      const checkPulse = (p >= 0.42 && p < 0.72) ? Math.sin(((p - 0.42) / 0.30) * Math.PI) : 0;
      const segs = [[-14, 1, -4, 11], [-4, 11, 15, -9]];
      for (const [ax, ay, bx, by] of segs) {
        for (let k = 0; k <= 32; k++) {
          const px = Math.round(scx + ax + (bx - ax) * k / 32);
          const py = Math.round(101 + ay + (by - ay) * k / 32);
          for (let oy = -5; oy <= 5; oy++) for (let ox = -5; ox <= 5; ox++) {
            const d = Math.hypot(ox, oy);
            if (d <= 5.0) colBuf[(py + oy) * S + (px + ox)] = OUT_D;
          }
        }
      }
      for (const [ax, ay, bx, by] of segs) {
        for (let k = 0; k <= 32; k++) {
          const px = Math.round(scx + ax + (bx - ax) * k / 32);
          const py = Math.round(101 + ay + (by - ay) * k / 32);
          for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
            if (Math.hypot(ox, oy) <= 3.1) {
              colBuf[(py + oy) * S + (px + ox)] = oy < 0 || checkPulse > 0.5 ? WHITE : GREEN[6];
            }
          }
        }
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occBuf[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occBuf[i - 1]) n = i - 1;
      else if (occBuf[i + 1]) n = i + 1;
      else if (occBuf[i - S]) n = i - S;
      else if (occBuf[i + S]) n = i + S;
      if (!n) continue;
      data[i] = partBuf[n] === 2 ? OUT_B : OUT_D;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return twofactorauth_hi;
},
function(){
const ssopass_hi = (() => {
  // 統合ログイン　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e162a");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const SILVER = makeRamp([hex("#4c5c78"), hex("#8c9eba"), hex("#cad6ea"), hex("#eef4ff"), hex("#ffffff")], 12);
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff")], 12);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#c8ffd4")], 12);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function stampRay(x0, y0, x1, y1, lit) {
    const steps = 65;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, px = Math.round(x0 + (x1 - x0) * u), py = Math.round(y0 + (y1 - y0) * u);
      for (let oy = -2; oy <= 2; oy++) {
        const idx = (py + oy) * S + px;
        occ[idx] = 1; partBuf[idx] = lit ? 2 : 1;
        colBuf[idx] = lit ? (oy <= 0 ? WHITE : GREEN[8]) : (oy <= 0 ? BLUE[9] : BLUE[5]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    const turnWave = (p >= 0.16 && p <= 0.68) ? Math.sin(((p - 0.16) / 0.52) * Math.PI) : 0;
    const isGreen = turnWave > 0.35;
    const keyAng = -Math.PI / 2 + turnWave * 0.36;

    const panelYs = [[28, 54], [66, 92], [104, 130]];
    for (const [py0, py1] of panelYs) stampRay(54, 78, 98, Math.round((py0 + py1) * 0.5), isGreen);

    // Sculpted silver key rotating subtly on left
    const kCx = 38, kCy = 92, ca = Math.cos(keyAng), sa = Math.sin(keyAng);
    for (let y = 24; y <= 130; y++) for (let x = 12; x <= 72; x++) {
      const rx = x - kCx, ry = y - kCy;
      const lx = rx * ca + ry * sa, ly = -rx * sa + ry * ca;
      const dBow = Math.hypot(lx + 14, ly);
      const inBow = dBow <= 20.6 && dBow >= 8.4;
      const inShaft = Math.abs(ly) <= 5.6 && lx >= 2 && lx <= 49;
      const inT1 = lx >= 30 && lx <= 37 && ly >= 4 && ly <= 17;
      const inT2 = lx >= 42 && lx <= 49 && ly >= 4 && ly <= 20;
      if (!inBow && !inShaft && !inT1 && !inT2) continue;
      let v = clamp(0.60 - (ly / 14) * 0.42 + (turnWave > 0.4 && inShaft && lx > 22 ? 0.35 : 0), 0, 1);
      if (inBow && dBow > 15 && lx < -7) v += 0.20;
      const i = y * S + x; occ[i] = 1; partBuf[i] = 3; colBuf[i] = SILVER[clamp(Math.floor(v * 11), 0, 11)];
    }

    // Three right rounded mini panels turning bright green together
    const ramp = isGreen ? GREEN : BLUE;
    for (const [py0, py1] of panelYs) {
      const x0 = 99, x1 = 141;
      for (let y = py0; y <= py1; y++) for (let x = x0; x <= x1; x++) {
        if (rrSDF(x, y, x0, py0, x1, py1, 7) > 0) continue;
        let v = 0.56 - ((y - py0) / 26) * 0.36;
        if (y <= py0 + 4) v += 0.28;
        else if (y >= py1 - 5) v -= 0.28;
        const i = y * S + x; occ[i] = 1; partBuf[i] = isGreen ? 2 : 1;
        colBuf[i] = ramp[clamp(Math.floor(v * 11), 0, 11)];
      }
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.4) colBuf[(py0 + 13 + dy) * S + (x0 + 10 + dx)] = WHITE;
      }
      for (let y = py0 + 12; y <= py0 + 15; y++) for (let x = x0 + 18; x <= x1 - 9; x++) {
        colBuf[y * S + x] = isGreen ? WHITE : BLUE[10];
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occ[i - 1]) n = i - 1;
      else if (occ[i + 1]) n = i + 1;
      else if (occ[i - S]) n = i - S;
      else if (occ[i + S]) n = i + S;
      if (!n) continue;
      data[i] = partBuf[n] === 2 ? OUT_G : (partBuf[n] === 1 ? OUT_B : OUT_D);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ssopass_hi;
},
function(){
const encryptionlock_hi = (() => {
  // 通信暗号化　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162e");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const SILVER = makeRamp([hex("#526480"), hex("#96a8c6"), hex("#d0dcef"), hex("#ffffff")], 10);
  const CYAN = makeRamp([hex("#1274be"), hex("#48d0ff"), hex("#ccf8ff"), hex("#ffffff")], 8);

  const cx = 79, cy = 79;
  const shCy = 72, shROut = 22.4, shRIn = 13.2;
  const shOcc = new Uint8Array(S * S);
  const shCol = new Uint32Array(S * S);
  for (let y = 42; y <= 84; y++) for (let x = 54; x <= 104; x++) {
    const dx = x - cx, dy = y - shCy;
    let inSh = false;
    if (y <= shCy) { const d = Math.hypot(dx, dy); inSh = d >= shRIn && d <= shROut; }
    else inSh = Math.abs(dx) >= shRIn && Math.abs(dx) <= shROut;
    if (!inSh) continue;
    const i = y * S + x; shOcc[i] = 1;
    shCol[i] = SILVER[clamp(Math.floor((0.64 - (dx / shROut) * 0.42) * 9), 0, 9)];
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(u * 2);
    occ.set(shOcc); colBuf.set(shCol); data.fill(0);

    // Central beveled blue padlock body
    const bx0 = 49, by0 = 75, bx1 = 108, by1 = 118;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      if (rrSDF(x, y, bx0, by0, bx1, by1, 9.5) > 0) continue;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      let v = 0.54 - ((y - by0) / 43) * 0.34 + pulse * 0.16 + dither;
      if (y <= by0 + 5) v += 0.24;
      else if (y >= by1 - 6) v -= 0.26;
      const i = y * S + x; occ[i] = 1;
      colBuf[i] = (pulse > 0.62 && Math.hypot(x - cx, y - 96) < 13) ? BLUE[13] : BLUE[clamp(Math.floor(v * 15), 0, 15)];
    }
    // Crisp dark keyhole cutout
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      if (Math.hypot(dx, dy) <= 5.4) colBuf[(92 + dy) * S + (cx + dx)] = OUT_D;
    }
    for (let y = 96; y <= 107; y++) for (let x = cx - 2; x <= cx + 2; x++) colBuf[y * S + x] = OUT_D;

    // Eight orbiting cyan luminous beads
    const orbR = 57.6;
    for (let i = 0; i < 8; i++) {
      const a = u + (i * Math.PI * 2) / 8;
      const ox = Math.round(cx + Math.cos(a) * orbR);
      const oy = Math.round(cy + Math.sin(a) * orbR);
      const bright = i % 2 === 0;
      for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.6) continue;
        const idx = (oy + dy) * S + (ox + dx);
        occ[idx] = 1;
        colBuf[idx] = d < 2.8 ? WHITE : CYAN[bright ? clamp(Math.floor((1 - d / 6.6) * 7), 0, 7) : clamp(Math.floor((0.8 - d / 7.5) * 6), 0, 6)];
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) data[i] = y > 106 ? OUT_D : OUT_B;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return encryptionlock_hi;
},
function(){
const permissionrole_hi = (() => {
  // 権限管理　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e162a");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#6c3a0a");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GOLD = makeRamp([hex("#7a3a08"), hex("#be6c10"), hex("#eeaa20"), hex("#ffda4a"), hex("#fff2a2"), hex("#ffffff")], 14);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    const glow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const tiltAng = -0.35 + glow * 0.30;
    const cx = 65;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    // 1. Blue sculpted user bust silhouette
    for (let y = 26; y <= 80; y++) for (let x = 35; x <= 95; x++) {
      const dx = (x - cx) / 25.4, dy = (y - 53) / 25.4, r = Math.hypot(dx, dy);
      if (r > 1.0) continue;
      const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
      const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
      let v = 0.16 + diff * 0.72 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      if (r > 0.80 && glow > 0.25) v = 0.92;
      const i = y * S + x; occ[i] = 1; partBuf[i] = 1; colBuf[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
    }
    for (let y = 80; y <= 128; y++) for (let x = 19; x <= 111; x++) {
      const dx = (x - cx) / 44.6, dy = (y - 127) / 45.8, r = Math.hypot(dx, dy);
      if (r > 1.0 || y > 127) continue;
      let v = 0.56 - dx * 0.34 - (y - 80) / 48 * 0.22 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      if (r > 0.86 && glow > 0.25) v = 0.92;
      else if (y <= 82 && Math.abs(x - cx) <= 14) v = 0.16;
      const i = y * S + x; occ[i] = 1; partBuf[i] = 1; colBuf[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)];
    }

    // 2. Small golden tilting key nestled lower-right
    const kCx = 104, kCy = 108, ca = Math.cos(tiltAng), sa = Math.sin(tiltAng);
    const keyMask = new Uint8Array(S * S);
    for (let y = 76; y <= 141; y++) for (let x = 76; x <= 146; x++) {
      const rx = x - kCx, ry = y - kCy;
      const lx = rx * ca + ry * sa, ly = -rx * sa + ry * ca;
      const dBow = Math.hypot(lx, ly);
      const inBow = dBow <= 16.4 && dBow >= 6.6;
      const inShaft = Math.abs(ly) <= 4.9 && lx >= 12 && lx <= 39;
      const inT1 = lx >= 26 && lx <= 30.5 && ly >= 4 && ly <= 13;
      const inT2 = lx >= 34 && lx <= 38.5 && ly >= 4 && ly <= 15;
      if (inBow || inShaft || inT1 || inT2) keyMask[y * S + x] = 1;
    }
    for (let y = 74; y <= 143; y++) for (let x = 74; x <= 148; x++) {
      const i = y * S + x;
      if (!keyMask[i]) continue;
      for (const off of [-1, 1, -S, S, -2, 2]) {
        if (!keyMask[i + off] && occ[i + off]) colBuf[i + off] = OUT_D;
      }
      const rx = x - kCx, ry = y - kCy, ly = -rx * sa + ry * ca;
      const v = clamp(0.66 - (ly / 12) * 0.44 + glow * 0.30, 0, 1);
      occ[i] = 1; partBuf[i] = 2; colBuf[i] = glow > 0.52 && ly < 1 ? WHITE : GOLD[clamp(Math.floor(v * 13), 0, 13)];
    }
    if (glow > 0.38) {
      for (let d = -4; d <= 4; d++) {
        occ[82 * S + 118 + d] = 2; colBuf[82 * S + 118 + d] = Math.abs(d) <= 1 ? WHITE : GOLD[10];
        occ[(82 + d) * S + 118] = 2; colBuf[(82 + d) * S + 118] = Math.abs(d) <= 1 ? WHITE : GOLD[10];
      }
    }

    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { data[i] = colBuf[i]; continue; }
      let n = 0;
      if (occ[i - 1] === 1) n = i - 1;
      else if (occ[i + 1] === 1) n = i + 1;
      else if (occ[i - S] === 1) n = i - S;
      else if (occ[i + S] === 1) n = i + S;
      if (!n) continue;
      data[i] = partBuf[n] === 2 ? OUT_G : (y > 110 ? OUT_D : OUT_B);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return permissionrole_hi;
}
]);
