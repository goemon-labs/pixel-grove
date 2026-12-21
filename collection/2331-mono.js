window.pixelBatch("2331-mono",[
function(){
const rollback_mono = (() => {
  // バージョン戻し　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function inDiamond(px, py, cx, cy, rx, ry) {
    return (Math.abs(px - cx) / rx + Math.abs(py - cy) / ry) <= 1.0;
  }

  function drawPlate(cx, cy, glow) {
    const rx = 56.0, ry = 24.0, thick = 14;
    // Lower side thickness skirt
    for (let y = Math.floor(cy); y <= Math.ceil(cy + ry + thick); y++) {
      const row = y * S;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = Math.abs(x - cx) / rx;
        const botEdge = cy + (1 - dx) * ry;
        if (y < botEdge - 1.0 || y > botEdge + thick) continue;
        const edge = (y > botEdge + thick - 2.6) || (Math.abs(x - cx) > rx - 3.0);
        if (edge) { mask[row + x] = 2; continue; }
        let density = x < cx ? 7.6 : 12.2;
        if (glow > 0.35 && x < cx) density = 3.2;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Top beveled diamond surface
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dDia = (Math.abs(x - cx) / rx + Math.abs(y - cy) / ry);
        if (dDia > 1.0) continue;
        if (dDia > 0.925) { mask[row + x] = 2; continue; }
        let density = 3.4;
        if (glow > 0.25) density = (glow > 0.55 && x < cx + 16) ? 0.0 : 1.0;
        else if (x > cx + 10 && y > cy) density = 6.8;
        else if (dDia > 0.84 && y < cy) density = 0.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  const arrowDist = new Float32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    mask.fill(0);

    const lowGlow = (p >= 0.48 && p < 0.86) ? Math.sin(((p - 0.48) / 0.38) * Math.PI) : 0;
    drawPlate(77, 103, lowGlow);
    drawPlate(77, 71, 0);

    // Orange counterclockwise rewind arrow over plates (SDF so rim never swallows interior)
    const angMax = p < 0.56 ? (0.45 + 0.55 * (p / 0.56)) : 1.0;
    const cx = 78, cy = 62, rx = 44.8, ry = 33.4;
    const totalSpan = Math.PI * 0.92;
    const endAng = 0.02 - totalSpan * angMax;
    arrowDist.fill(99);

    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const a = 0.02 - (i / steps) * (totalSpan * angMax);
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      for (let dy = -12; dy <= 12; dy++) {
        const iy = Math.round(py + dy);
        if (iy < 8 || iy >= S - 8) continue;
        const row = iy * S;
        for (let dx = -12; dx <= 12; dx++) {
          const ix = Math.round(px + dx);
          if (ix < 8 || ix >= S - 8) continue;
          const d = Math.hypot(ix - px, iy - py) - 8.2;
          if (d < arrowDist[row + ix]) arrowDist[row + ix] = d;
        }
      }
    }
    // Arrowhead SDF
    const tipX = cx + Math.cos(endAng - 0.16) * rx;
    const tipY = cy + Math.sin(endAng - 0.16) * ry + 7;
    const baseX = cx + Math.cos(endAng + 0.16) * rx;
    const baseY = cy + Math.sin(endAng + 0.16) * ry;
    const vx = tipX - baseX, vy = tipY - baseY;
    const vLen = Math.hypot(vx, vy) || 1;
    const ux = vx / vLen, uy = vy / vLen, nx = -uy, ny = ux;
    for (let dy = -26; dy <= 26; dy++) {
      const iy = Math.round(baseY + dy);
      if (iy < 8 || iy >= S - 8) continue;
      const row = iy * S;
      for (let dx = -26; dx <= 26; dx++) {
        const ix = Math.round(baseX + dx);
        if (ix < 8 || ix >= S - 8) continue;
        const along = (ix - baseX) * ux + (iy - baseY) * uy;
        const perp = (ix - baseX) * nx + (iy - baseY) * ny;
        if (along >= -2 && along <= vLen + 5) {
          const hw = (1 - Math.max(0, along) / (vLen + 5)) * 17.5;
          const margin = hw - Math.abs(perp);
          if (margin >= 0) {
            const eff = -Math.min(margin, along + 2, (vLen + 5 - along) * 0.72);
            if (eff < arrowDist[row + ix]) arrowDist[row + ix] = eff;
          }
        }
      }
    }

    const sweepAng = 0.02 - (p * 1.3) * totalSpan;
    for (let y = 12; y <= 116; y++) {
      const row = y * S;
      for (let x = 12; x <= 144; x++) {
        const d = arrowDist[row + x];
        if (d > 2.6) continue;
        if (d > -2.6) { mask[row + x] = 2; continue; }
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx);
        // Orange arrow: distinct crosshatched bright-edged engraving
        let density = 5.4;
        if (y < cy - 26) density = 0.4;
        else if (y > cy + 4 || x > cx + 40) density = 9.8;
        else if (((x + y) & 3) === 0) density += 2.6;
        if (Math.abs(a - sweepAng) < 0.28) density = 0.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rollback_mono;
},
function(){
const sandboxenv_mono = (() => {
  // 検証サンドボックス　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function isoProj(x, y, z, cx, cy, scale) {
    return [cx + (x - z) * 0.866 * scale, cy + (x + z) * 0.5 * scale - y * scale];
  }
  function pointInQuad(px, py, q) {
    let pos = false, neg = false;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cr > 0) pos = true; else if (cr < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }

  const dashBuf = new Float32Array(S * S);
  function drawDashedEdge(a, b, front, pulseU) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const steps = Math.ceil(len * 1.4);
    const r = front ? 3.2 : 2.3;
    const x0 = Math.max(8, Math.floor(Math.min(a[0], b[0]) - 6));
    const x1 = Math.min(S - 9, Math.ceil(Math.max(a[0], b[0]) + 6));
    const y0 = Math.max(8, Math.floor(Math.min(a[1], b[1]) - 6));
    const y1 = Math.min(S - 9, Math.ceil(Math.max(a[1], b[1]) + 6));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) dashBuf[row + x] = 99;
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      if (Math.sin(u * Math.PI * 3.4) < -0.1) continue;
      const px = a[0] + dx * u, py = a[1] + dy * u;
      for (let oy = -5; oy <= 5; oy++) {
        const iy = Math.round(py + oy);
        if (iy < y0 || iy > y1) continue;
        const row = iy * S;
        for (let ox = -5; ox <= 5; ox++) {
          const ix = Math.round(px + ox);
          if (ix < x0 || ix > x1) continue;
          const d = Math.hypot(ix - px, iy - py);
          if (d < dashBuf[row + ix]) dashBuf[row + ix] = d;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const d = dashBuf[row + x];
        if (d > r + 2.0) continue;
        const u = ((x - a[0]) * dx + (y - a[1]) * dy) / (len * len || 1);
        const lit = pulseU >= 0 && Math.abs(u - pulseU) < 0.22;
        if (d > r - 0.5) mask[row + x] = 2;
        else if (lit) mask[row + x] = 1;
        else mask[row + x] = front ? 1 : (bayer[y & 3][x & 3] < 7.5 ? 2 : 1);
      }
    }
  }

  const cx = 77.5, cy = 77.5, oScale = 29.0;
  const outerV = [
    [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1],
    [-1,  1, -1], [1,  1, -1], [1,  1, 1], [-1,  1, 1]
  ];
  const oPts = outerV.map(v => isoProj(v[0], v[1], v[2], cx, cy, oScale));
  const outerBackEdges = [[0, 1], [0, 3], [0, 4]];
  const outerFrontEdges = [[1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [7, 4], [1, 5], [2, 6], [3, 7]];
  const ringOrder = [[4, 5], [5, 6], [6, 7], [7, 4], [3, 7], [2, 3], [1, 2], [1, 5]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rotY = p * (Math.PI / 2);
    const bob = Math.sin(p * Math.PI * 2) * 3.8;
    mask.fill(0);

    const edgePos = p * ringOrder.length;
    const activePair = ringOrder[Math.floor(edgePos) % ringOrder.length];
    const activeU = edgePos - Math.floor(edgePos);
    function pulseFor(e) {
      return ((e[0] === activePair[0] && e[1] === activePair[1]) || (e[0] === activePair[1] && e[1] === activePair[0]))
        ? activeU : -1;
    }

    // 1. Back dashed wireframe edges
    for (const e of outerBackEdges) drawDashedEdge(oPts[e[0]], oPts[e[1]], false, -1);

    // 2. Floating rotating green mini cube in exact center
    const cr = Math.cos(rotY), sr = Math.sin(rotY);
    const mScale = 15.2;
    const m3 = outerV.map(([x, y, z]) => [x * cr - z * sr, y, x * sr + z * cr]);
    const m2 = m3.map(([x, y, z]) => isoProj(x, y, z, cx, cy + bob, mScale));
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
      let density = 4.5;
      if (f.n[1] > 0.5) density = 0.0;
      else if (f.n[0] < f.n[2] - 0.1) density = 3.2;
      else density = 8.4;

      const minX = Math.max(10, Math.floor(Math.min(...q.map(v => v[0]))));
      const maxX = Math.min(S - 11, Math.ceil(Math.max(...q.map(v => v[0]))));
      const minY = Math.max(10, Math.floor(Math.min(...q.map(v => v[1]))));
      const maxY = Math.min(S - 11, Math.ceil(Math.max(...q.map(v => v[1]))));
      for (let y = minY; y <= maxY; y++) {
        const row = y * S;
        for (let x = minX; x <= maxX; x++) {
          if (!pointInQuad(x, y, q)) continue;
          const edge = !pointInQuad(x - 2, y, q) || !pointInQuad(x + 2, y, q) ||
                       !pointInQuad(x, y - 2, q) || !pointInQuad(x, y + 2, q);
          mask[row + x] = edge ? 2 : (bayer[y & 3][x & 3] < density ? 2 : 1);
        }
      }
    }

    // 3. Front dashed wireframe edges with traveling pulse
    for (const e of outerFrontEdges) drawDashedEdge(oPts[e[0]], oPts[e[1]], true, pulseFor(e));

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sandboxenv_mono;
},
function(){
const apitest_mono = (() => {
  // 疎通テスト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const cx = 77.0, bCy = 103.0, bR = 32.5;

    // 1. Neck tube & flared lip
    for (let y = 62; y <= 90; y++) {
      const row = y * S;
      for (let x = 62; x <= 92; x++) {
        const edge = x <= 64 || x >= 90;
        if (edge) { mask[row + x] = 2; continue; }
        const wall = x <= 68 || x >= 86;
        if (wall) mask[row + x] = bayer[y & 3][x & 3] < (x <= 68 ? 1.5 : 10.5) ? 2 : 1;
        else mask[row + x] = bayer[y & 3][x & 3] < 13.5 ? 2 : 1;
      }
    }
    for (let y = 59; y <= 67; y++) {
      const row = y * S;
      for (let x = 55; x <= 99; x++) {
        const d = rrDist(x, y, 55, 59, 99, 67, 3.0);
        if (d > 0) continue;
        if (d > -2.0) { mask[row + x] = 2; continue; }
        mask[row + x] = y <= 62 ? 1 : (bayer[y & 3][x & 3] < 8.5 ? 2 : 1);
      }
    }

    // 2. Round-bottom glass bulb + sloshing cyan-light liquid
    const sloshSlope = Math.sin(u) * 0.14;
    const sloshY = 97.5 + Math.cos(u * 2) * 2.0;
    for (let y = 69; y <= 137; y++) {
      const row = y * S;
      for (let x = 42; x <= 112; x++) {
        const dx = x - cx, dy = y - bCy;
        const d = Math.hypot(dx, dy);
        if (d > bR) continue;
        if (d > bR - 2.8) { mask[row + x] = 2; continue; }
        if (d > bR - 5.6) {
          // Outer glossy glass rim
          const density = dx < -9 ? 1.2 : (dx > 12 || dy > 18 ? 11.4 : 6.0);
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        } else {
          const surfaceY = sloshY + dx * sloshSlope;
          if (y >= surfaceY) {
            // Sloshing liquid: crisp white meniscus, rich woodcut liquid body
            let density = y - surfaceY < 4.5 ? 0.0 : (y > 116 || dx > 12 ? 12.2 : 8.4);
            if (((x - y) & 3) === 0 && y - surfaceY >= 4.5) density += 1.4;
            mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
          } else {
            // Clear upper glass interior (airy bright)
            mask[row + x] = bayer[y & 3][x & 3] < 1.5 ? 2 : 1;
          }
        }
        // Bright curved vertical specular reflection highlight on left glass face
        if (dx > -26.5 && dx < -18.5 && dy > -14 && dy < 14) {
          mask[row + x] = 1;
        }
      }
    }

    // Small rising white bubbles inside liquid
    const bub1Y = Math.round(124 - ((t * 1.8) % 23));
    const bub2Y = Math.round(115 - (((t + 20) * 1.8) % 20));
    for (const [bx, by] of [[69, bub1Y], [87, bub2Y]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.3) mask[(by + dy) * S + bx + dx] = d > 2.2 ? 2 : 1;
        }
      }
    }

    // 3. Floating bouncing green circular checkmark badge above mouth
    const bounce = Math.round(Math.abs(Math.sin(u)) * 8.8);
    const badgeCy = 39 - bounce, badgeR = 19.2;
    for (let dy = -20; dy <= 20; dy++) {
      const row = (badgeCy + dy) * S;
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dy) / badgeR;
        if (d > 1.0) continue;
        if (d > 0.86) { mask[row + Math.round(cx) + dx] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / badgeR;
        let density = lit > 0.35 ? 0.5 : (lit < -0.35 ? 8.2 : 3.8);
        if (((Math.round(cx) + dx - (badgeCy + dy)) & 3) === 0 && lit <= 0.35) density += 1.6;
        mask[row + Math.round(cx) + dx] = bayer[(badgeCy + dy) & 3][(Math.round(cx) + dx) & 3] < density ? 2 : 1;
      }
    }
    // Bold crisp white checkmark with ink backing rim
    const chk = [
      [-9, 0], [-7, 2], [-5, 4], [-3, 6], [-2, 7],
      [0, 5], [2, 3], [4, 1], [6, -1], [8, -3], [10, -5]
    ];
    for (const [ox, oy] of chk) {
      for (let ty = -4; ty <= 4; ty++) {
        for (let tx = -4; tx <= 4; tx++) {
          if (Math.hypot(tx, ty) <= 4.0) mask[(badgeCy + oy + ty) * S + Math.round(cx) + ox + tx] = 2;
        }
      }
    }
    for (const [ox, oy] of chk) {
      for (let ty = -2; ty <= 2; ty++) {
        for (let tx = -2; tx <= 2; tx++) {
          if (Math.hypot(tx, ty) <= 2.3) mask[(badgeCy + oy + ty) * S + Math.round(cx) + ox + tx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return apitest_mono;
},
function(){
const schematable_mono = (() => {
  // データ構造図　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function linkPt(u) {
    if (u < 0.25) return [62 + (u / 0.25) * 16, 60];
    if (u < 0.75) return [78, 60 + ((u - 0.25) / 0.50) * 36];
    return [78 + ((u - 0.75) / 0.25) * 14, 96];
  }

  function drawTable(x0, y0, w, h, activeRow) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const d = rrDist(x, y, x0, y0, x1, y1, 7.2);
        if (d > 0) continue;
        if (d > -2.8) { mask[row + x] = 2; continue; }
        if (y <= y0 + 18) {
          if (y >= y0 + 16) { mask[row + x] = 2; continue; }
          const density = y <= y0 + 5 ? 2.2 : 8.4;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        } else {
          const density = y >= y1 - 6 ? 5.6 : (x >= x1 - 4 ? 2.8 : 0.0);
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }
    const rowYs = [y0 + 28, y0 + 48, y0 + 68];
    for (let r = 0; r < 3; r++) {
      const ry = rowYs[r];
      const lit = r === activeRow;
      if (lit) {
        for (let y = ry - 6; y <= ry + 10; y++) {
          const row = y * S;
          for (let x = x0 + 4; x <= x1 - 4; x++) {
            mask[row + x] = (y === ry - 6 || y === ry + 10) ? 2 : (bayer[y & 3][x & 3] < 3.6 ? 2 : 1);
          }
        }
      }
      // Abstract clean row bar stub
      for (let y = ry + 1; y <= ry + 3; y++) {
        for (let x = x0 + 9; x <= x1 - 12; x++) {
          mask[y * S + x] = (lit || y === ry + 2) ? 2 : (x & 1 ? 2 : 1);
        }
      }
      if (r < 2) {
        for (let x = x0 + 4; x <= x1 - 4; x++) {
          mask[(ry + 13) * S + x] = (x & 1) === 0 ? 2 : 1;
        }
      }
    }
  }

  // Precompute orthogonal elbow connector SDF
  const linkDist = new Float32Array(S * S).fill(99);
  for (let i = 0; i <= 80; i++) {
    const [px, py] = linkPt(i / 80);
    for (let y = Math.floor(py - 8); y <= Math.ceil(py + 8); y++) {
      for (let x = Math.floor(px - 8); x <= Math.ceil(px + 8); x++) {
        const d = Math.hypot(x - px, y - py);
        const idx = y * S + x;
        if (d < linkDist[idx]) linkDist[idx] = d;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    mask.fill(0);

    const leftActive = p < 0.35 || p > 0.85 ? 0 : -1;
    const rightActive = p >= 0.55 && p < 0.94 ? 1 : -1;

    // 1. Orthogonal connector line
    for (let y = 50; y <= 106; y++) {
      const row = y * S;
      for (let x = 56; x <= 98; x++) {
        const d = linkDist[row + x];
        if (d > 6.2) continue;
        if (d > 3.6) mask[row + x] = 2;
        else mask[row + x] = bayer[y & 3][x & 3] < 4.2 ? 2 : 1;
      }
    }
    // Traveling bright white spark racing left row -> right row
    if (p >= 0.12 && p <= 0.72) {
      const u = (p - 0.12) / 0.60;
      for (let lag = 7; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.03);
        const [px, py] = linkPt(lu);
        const r = lag < 3 ? 4.4 : 2.8;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            if (Math.hypot(dx, dy) <= r) mask[Math.round(py + dy) * S + Math.round(px + dx)] = 1;
          }
        }
      }
    }

    // 2. Two white tables with blue headers
    drawTable(14, 30, 50, 89, leftActive);
    drawTable(92, 39, 50, 89, rightActive);

    // Anchor node dots
    for (const [ax, ay] of [[62, 60], [92, 96]]) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.8) mask[(ay + dy) * S + ax + dx] = d > 3.4 ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return schematable_mono;
},
function(){
const ratethrottle_mono = (() => {
  // 通信制限　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function halfPipe(x) {
    const d = Math.abs(x - 77.0) / 59.6;
    return 15.6 + (1.0 - Math.exp(-d * d * 8.5)) * 24.4;
  }

  const cy = 77.0;
  // Precompute pinched hourglass pipe & end flanges
  for (let x = 18; x <= 136; x++) {
    const hh = halfPipe(x);
    const yTop = Math.round(cy - hh), yBot = Math.round(cy + hh);
    for (let y = yTop; y <= yBot; y++) {
      const distTop = y - yTop, distBot = yBot - y;
      if (distTop < 2.8 || distBot < 2.8) { base[y * S + x] = 2; continue; }
      if (distTop <= 8.5) {
        base[y * S + x] = bayer[y & 3][x & 3] < (distTop <= 5.5 ? 0.5 : 6.0) ? 2 : 1;
      } else if (distBot <= 8.5) {
        base[y * S + x] = bayer[y & 3][x & 3] < (distBot <= 5.5 ? 11.8 : 7.8) ? 2 : 1;
      } else {
        // Dark inner glass channel so white beads POP!
        const density = distBot <= 12 ? 12.6 : ((y & 3) === 0 && (x & 3) === 1 ? 13.5 : 15.2);
        base[y * S + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  for (const [fx0, fx1] of [[14, 22], [132, 140]]) {
    for (let y = 32; y <= 122; y++) {
      const row = y * S;
      for (let x = fx0; x <= fx1; x++) {
        if (y <= 34 || y >= 120 || x === fx0 || x === fx1) { base[row + x] = 2; continue; }
        let density = 7.8;
        if (y <= 44) density = 0.4;
        else if (y <= 56) density = 3.2;
        else if (y >= 106) density = 12.2;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    mask.set(base);

    // Four luminous white beads flowing left -> right, spaced evenly after center neck
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % N) / N;
      let bx, by;
      if (p < 0.42) {
        const lp = p / 0.42;
        bx = 23 + lp * 51;
        by = cy + (i % 2 === 0 ? -1 : 1) * (1 - lp) * 14.8;
      } else {
        bx = 74 + ((p - 0.42) / 0.58) * 61;
        by = cy;
      }
      const ix = Math.round(bx), iy = Math.round(by);
      for (let dy = -9; dy <= 9; dy++) {
        const yy = iy + dy;
        const row = yy * S;
        for (let dx = -9; dx <= 9; dx++) {
          const xx = ix + dx;
          const d = Math.hypot(dx, dy);
          if (d <= 8.2 && xx >= 23 && xx <= 131 && base[row + xx] !== 0) {
            mask[row + xx] = d > 6.4 ? 2 : 1;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ratethrottle_mono;
},
function(){
const apikey_mono = (() => {
  // 認証キー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  // Precompute unified golden key SDF (bow + collar + shaft + 4 stepped circuit teeth)
  const bx = 42.5, by = 72.5;
  const teeth = [[87, 94, 94], [99, 106, 106], [112, 119, 99], [124, 133, 108]];
  const keyDist = new Float32Array(S * S).fill(99);
  for (let y = 40; y <= 114; y++) {
    const row = y * S;
    for (let x = 10; x <= 140; x++) {
      const dBow = Math.hypot(x - bx, y - by) - 28.0;
      const dCollar = Math.max(Math.abs(x - 68) - 4.5, Math.abs(y - 72.5) - 13.0);
      const dShaft = Math.max(Math.max(62 - x, x - 135), Math.abs(y - 72.5) - 8.5);
      let dMin = Math.min(dBow, dCollar, dShaft);
      for (const [tx0, tx1, ty1] of teeth) {
        const dt = Math.max(Math.max(tx0 - x, x - tx1), Math.max(78 - y, y - ty1));
        if (dt < dMin) dMin = dt;
      }
      keyDist[row + x] = dMin;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    mask.fill(0);

    const gemGlow = p < 0.34 ? Math.sin((p / 0.34) * Math.PI) : 0;
    const glintX = p >= 0.16 && p <= 0.68 ? 50 + ((p - 0.16) / 0.52) * 90 : -40;

    // 1. Gold key body & teeth with sweeping bright white gleam
    for (let y = 40; y <= 114; y++) {
      const row = y * S;
      for (let x = 10; x <= 140; x++) {
        const d = keyDist[row + x];
        if (d > 0) continue;
        if (d > -2.8) { mask[row + x] = 2; continue; }
        let density = 2.8;
        const db = Math.hypot(x - bx, y - by);
        if (db < 28) {
          const lit = -((x - bx) * 0.45 + (y - by) * 0.72) / 28;
          density = lit > 0.42 ? 0.0 : (lit < -0.3 ? 8.2 : (lit < 0.05 ? 4.4 : 1.6));
          if (db > 23 && y > by + 4) density = 9.2;
        } else if (x >= 63.5 && x <= 72.5 && y <= 85.5 && y >= 59.5) {
          density = y <= 65 ? 0.0 : (y >= 80 ? 8.8 : 4.0);
        } else if (y <= 81) {
          density = y <= 68 ? 0.0 : (y >= 77 ? 8.8 : 3.2);
        } else {
          density = 4.6;
          if (y > 96 || ((x & 1) === 0 && y > 88)) density = 7.4;
        }
        // Sharp diagonal flash running along shaft & teeth
        if (x >= 60 && Math.abs((x + (y - 72) * 0.8) - glintX) < 7.5) density = 0.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Crisp tiny collar separator line
    for (let y = 62; y <= 83; y++) {
      mask[y * S + 63] = 2;
      mask[y * S + 72] = 2;
    }

    // 2. Faceted round BLUE gem inlaid in bow (NOT a keyhole!)
    for (let y = 56; y <= 89; y++) {
      const row = y * S;
      for (let x = 26; x <= 59; x++) {
        const dx = x - bx, dy = y - by;
        const d = Math.hypot(dx, dy);
        if (d > 14.8) continue;
        if (d > 12.0) { mask[row + x] = 2; continue; }
        let density;
        if (gemGlow > 0.35) {
          density = d < 5.0 ? 0.0 : (dx + dy < 0 ? 3.2 : 7.6);
        } else {
          density = (dx < -2 && dy < -2 && d < 8.0) ? 0.0 : (dx + dy < 1.0 ? 4.8 : (d > 8.4 ? 12.6 : 9.4));
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // Crisp white flash sparkle ticks at right tooth tip when glint arrives
    if (p >= 0.58 && p <= 0.74) {
      for (const [sx, sy] of [[142, 71], [137, 62], [137, 81]]) {
        for (let k = -3; k <= 3; k++) {
          mask[sy * S + sx + k] = Math.abs(k) >= 2 ? 2 : 1;
          mask[(sy + k) * S + sx] = Math.abs(k) >= 2 ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return apikey_mono;
},
function(){
const twofactorauth_mono = (() => {
  // 二段階認証　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }
  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 26.4 + v * 28;
    if (v < 0.50) return 29.8;
    return 29.8 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  // Precompute static smartphone casing + screen
  const x0 = 23, y0 = 18, x1 = 96, y1 = 133;
  for (let y = y0; y <= y1; y++) {
    const row = y * S;
    for (let x = x0; x <= x1; x++) {
      const d = rrDist(x, y, x0, y0, x1, y1, 14);
      if (d > 0) continue;
      if (d > -3.2) { base[row + x] = 2; continue; }
      const dScr = rrDist(x, y, 32, 32, 87, 112, 5);
      if (dScr <= 0) {
        if (dScr > -2.0) { base[row + x] = 2; continue; }
        base[row + x] = bayer[y & 3][x & 3] < 14.8 ? 2 : 1;
      } else {
        let density = 10.6;
        if (y <= y0 + 6 || x <= x0 + 5) density = 3.2;
        else if (y >= y1 - 8 || x >= x1 - 5) density = 14.8;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  // Speaker notch & bottom home pill
  for (let x = 50; x <= 69; x++) { base[24 * S + x] = 2; base[25 * S + x] = 2; base[121 * S + x] = 1; base[122 * S + x] = 1; }
  // Subtle decorative horizontal stub bars below dots
  for (let y = 80; y <= 83; y++) for (let x = 39; x <= 76; x++) base[y * S + x] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
  for (let y = 92; y <= 95; y++) for (let x = 39; x <= 65; x++) base[y * S + x] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;

  // Precompute shield SDF mask
  const scx = 102, sTop = 64, sH = 69;
  const shieldMask = new Uint8Array(S * S);
  for (let y = sTop; y <= sTop + sH; y++) {
    const v = (y - sTop) / sH;
    const hw = shieldHW(v);
    const row = y * S;
    for (let x = Math.ceil(scx - hw); x <= Math.floor(scx + hw); x++) {
      const dx = x - scx;
      if (Math.abs(dx) > hw - 3.0 || v < 0.045 || v > 0.96) { shieldMask[row + x] = 2; continue; }
      let density = 7.4;
      if (Math.abs(dx) > hw - 6.0 || v < 0.095) density = dx < 0 ? 1.5 : 11.4;
      else if (dx < 0) density = v < 0.35 ? 1.2 : 3.6;
      else if (dx > 10 || v > 0.72) density = 11.8;
      shieldMask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    mask.set(base);

    // 1. Three sequential login dots on dark phone screen
    const litCount = p < 0.14 ? 0 : p < 0.28 ? 1 : p < 0.42 ? 2 : p < 0.86 ? 3 : 0;
    const dotXs = [44, 60, 76];
    for (let i = 0; i < 3; i++) {
      const lit = i < litCount;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.0) continue;
          mask[(60 + dy) * S + dotXs[i] + dx] = lit ? 1 : (bayer[(60 + dy) & 3][(dotXs[i] + dx) & 3] < 10 ? 2 : 1);
        }
      }
    }

    // 2. Blue beveled heraldic shield overlapping lower-right
    for (let y = sTop; y <= sTop + sH; y++) {
      const row = y * S;
      for (let x = 70; x <= 135; x++) {
        if (shieldMask[row + x]) mask[row + x] = shieldMask[row + x];
      }
    }

    // 3. Vivid white checkmark pops inside shield when all 3 dots light
    if (litCount === 3) {
      const checkPulse = p >= 0.42 && p < 0.72 ? Math.sin(((p - 0.42) / 0.30) * Math.PI) : 0;
      const chk = [
        [-14, 0], [-11, 3], [-8, 6], [-5, 9], [-4, 10],
        [-1, 7], [2, 4], [5, 1], [8, -2], [11, -5], [14, -8]
      ];
      for (const [ox, oy] of chk) {
        for (let ty = -5; ty <= 5; ty++) {
          for (let tx = -5; tx <= 5; tx++) {
            if (Math.hypot(tx, ty) <= 4.8) mask[(99 + oy + ty) * S + (scx + ox + tx)] = 2;
          }
        }
      }
      for (const [ox, oy] of chk) {
        for (let ty = -3; ty <= 3; ty++) {
          for (let tx = -3; tx <= 3; tx++) {
            if (Math.hypot(tx, ty) <= 2.9) mask[(99 + oy + ty) * S + (scx + ox + tx)] = 1;
          }
        }
      }
      if (checkPulse > 0.45) {
        for (const [sx, sy] of [[116, 75], [123, 81]]) {
          mask[sy * S + sx] = 1;
          mask[sy * S + sx + 1] = 1;
          mask[(sy - 1) * S + sx] = 1;
          mask[(sy + 1) * S + sx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return twofactorauth_mono;
},
function(){
const ssopass_mono = (() => {
  // 統合ログイン　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const panelYs = [[28, 53], [64, 89], [101, 126]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    mask.fill(0);

    const turnWave = p >= 0.16 && p <= 0.68 ? Math.sin(((p - 0.16) / 0.52) * Math.PI) : 0;
    const isGreen = turnWave > 0.35;
    const keyAng = -Math.PI / 2 + turnWave * 0.36;

    // 1. Fanning rays from key to 3 stacked rounded mini panels
    for (const [py0, py1] of panelYs) {
      const cyP = (py0 + py1) * 0.5;
      const xMin = 50, xMax = 96;
      const yMin = Math.floor(Math.min(76, cyP) - 5);
      const yMax = Math.ceil(Math.max(76, cyP) + 5);
      for (let y = yMin; y <= yMax; y++) {
        const row = y * S;
        for (let x = xMin; x <= xMax; x++) {
          const d = distSeg(x, y, 53, 76, 94, cyP);
          if (d > 4.2) continue;
          if (d > 2.2) mask[row + x] = 2;
          else mask[row + x] = isGreen ? 1 : (bayer[y & 3][x & 3] < 6.0 ? 2 : 1);
        }
      }
    }

    // 2. Left sculpted silver key rotating subtly
    const kCx = 37, kCy = 90;
    const ca = Math.cos(keyAng), sa = Math.sin(keyAng);
    for (let y = 24; y <= 128; y++) {
      const row = y * S;
      for (let x = 10; x <= 70; x++) {
        const rx = x - kCx, ry = y - kCy;
        const lx = rx * ca + ry * sa;
        const ly = -rx * sa + ry * ca;
        const dBow = Math.abs(Math.hypot(lx + 13.8, ly) - 14.2) - 6.0;
        const dShaft = Math.max(Math.abs(ly) - 5.5, Math.max(2.3 - lx, lx - 48.2));
        const dT1 = Math.max(Math.abs(lx - 33) - 3.2, Math.max(4.6 - ly, ly - 16.5));
        const dT2 = Math.max(Math.abs(lx - 44.5) - 3.2, Math.max(4.6 - ly, ly - 19.2));
        const d = Math.min(dBow, dShaft, dT1, dT2);
        if (d > 0) continue;
        if (d > -2.4) { mask[row + x] = 2; continue; }
        let density = (ly < -1.0 || (dBow <= 0 && lx < -7)) ? 0.5 : (ly > 3.0 ? 7.2 : 3.0);
        if (turnWave > 0.4 && dShaft <= 0 && lx > 23) density = 0.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 3. Right three stacked rounded mini panels (turn airy bright green on auth!)
    for (const [py0, py1] of panelYs) {
      const bx0 = 96, bx1 = 138;
      for (let y = py0; y <= py1; y++) {
        const row = y * S;
        for (let x = bx0; x <= bx1; x++) {
          const d = rrDist(x, y, bx0, py0, bx1, py1, 7.2);
          if (d > 0) continue;
          if (d > -2.6) { mask[row + x] = 2; continue; }
          let density;
          if (isGreen) {
            density = y <= py0 + 5 ? 0.0 : (y >= py1 - 5 ? 7.2 : 2.6);
            if (((x - y) & 3) === 0 && y > py0 + 5 && y < py1 - 5) density += 1.6;
          } else {
            density = y <= py0 + 5 ? 1.5 : (y >= py1 - 5 ? 12.0 : 8.2);
          }
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
      // Small bright indicator dot + horizontal stub line inside each panel
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 3.0) mask[(py0 + 12 + dy) * S + bx0 + 10 + dx] = 1;
        }
      }
      for (let y = py0 + 11; y <= py0 + 14; y++) {
        for (let x = bx0 + 18; x <= bx1 - 8; x++) {
          mask[y * S + x] = isGreen ? 1 : (y === py0 + 14 ? 2 : 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ssopass_mono;
},
function(){
const encryptionlock_mono = (() => {
  // 通信暗号化　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  const cx = 77.0, cy = 77.0;
  // Precompute silver curved padlock shackle arch
  const shR_out = 21.8, shR_in = 12.8, shCy = 70.0;
  for (let y = 44; y <= 82; y++) {
    const row = y * S;
    for (let x = 53; x <= 101; x++) {
      const dx = x - cx, dy = y - shCy;
      let dIn = 99;
      if (y <= shCy) {
        const d = Math.hypot(dx, dy);
        if (d >= shR_in && d <= shR_out) dIn = Math.min(d - shR_in, shR_out - d);
      } else if (Math.abs(dx) >= shR_in && Math.abs(dx) <= shR_out) {
        dIn = Math.min(Math.abs(dx) - shR_in, shR_out - Math.abs(dx));
      }
      if (dIn < 99) {
        if (dIn < 2.3) base[row + x] = 2;
        else base[row + x] = bayer[y & 3][x & 3] < (dx < -3 ? 0.4 : (dx > 12 ? 7.6 : 2.8)) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(u * 2);
    mask.set(base);

    // 1. Central blue rounded beveled padlock body
    const bx0 = 48, by0 = 73, bx1 = 106, by1 = 115;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const d = rrDist(x, y, bx0, by0, bx1, by1, 9.2);
        if (d > 0) continue;
        if (d > -2.8) { mask[row + x] = 2; continue; }
        let density = 7.8;
        if (y <= by0 + 6) density = pulse > 0.55 ? 0.0 : 1.5;
        else if (x <= bx0 + 5) density = 2.4;
        else if (y >= by1 - 8 || x >= bx1 - 5) density = 12.2;
        if (pulse > 0.6 && Math.hypot(x - cx, y - 94) < 12.5) density = 2.2;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Crisp dark keyhole emblem
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx, dy) <= 5.4) mask[(89 + dy) * S + Math.round(cx) + dx] = 2;
      }
    }
    for (let y = 93; y <= 104; y++) {
      mask[y * S + 74] = 2; mask[y * S + 75] = 2; mask[y * S + 76] = 2;
      mask[y * S + 77] = 2; mask[y * S + 78] = 2; mask[y * S + 79] = 2;
    }

    // 2. Eight luminous dots orbiting continuously clockwise at radius 56px
    const orbR = 56.0;
    for (let i = 0; i < 8; i++) {
      const a = u + (i * Math.PI * 2) / 8;
      const ox = Math.round(cx + Math.cos(a) * orbR);
      const oy = Math.round(cy + Math.sin(a) * orbR);
      const rDot = (i % 2 === 0) ? 7.2 : 5.8;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rDot) continue;
          mask[(oy + dy) * S + ox + dx] = d > rDot - 2.2 ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return encryptionlock_mono;
},
function(){
const permissionrole_mono = (() => {
  // 権限管理　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    mask.fill(0);

    const glow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const tiltAng = -0.35 + glow * 0.30;
    const cx = 63.0;

    // 1. Blue sculpted user bust silhouette: head circle + rounded broad shoulders
    for (let y = 25; y <= 78; y++) {
      const row = y * S;
      for (let x = 35; x <= 91; x++) {
        const dx = x - cx, dy = y - 52.0;
        const d = Math.hypot(dx, dy) / 24.8;
        if (d > 1.0) continue;
        if (d > 0.88) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / 24.8;
        let density = lit > 0.42 ? 0.6 : (lit > 0.1 ? 4.4 : (lit < -0.35 ? 12.2 : 8.2));
        if (d > 0.76 && glow > 0.3) density = 0.0;
        else if (d > 0.80 && dy > 0.2) density = 12.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    for (let y = 78; y <= 125; y++) {
      const row = y * S;
      for (let x = 18; x <= 108; x++) {
        const dx = (x - cx) / 43.5;
        const dy = (y - 124.0) / 44.5;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.93 || y >= 122) { mask[row + x] = 2; continue; }
        let density = 8.0;
        if (d > 0.84 && glow > 0.3) density = 0.0;
        else if (y >= 115 || dx > 0.35) density = 12.0;
        else if (dx < -0.35 && dy < -0.3) density = 2.4;
        if (y <= 80 && Math.abs(x - cx) <= 14) density = 12.5;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Small golden role key nestled at lower-right corner
    const kCx = 100, kCy = 106;
    const ca = Math.cos(tiltAng), sa = Math.sin(tiltAng);
    for (let y = 74; y <= 138; y++) {
      const row = y * S;
      for (let x = 72; x <= 142; x++) {
        const rx = x - kCx, ry = y - kCy;
        const lx = rx * ca + ry * sa;
        const ly = -rx * sa + ry * ca;
        const dBow = Math.abs(Math.hypot(lx, ly) - 11.2) - 4.8;
        const dShaft = Math.max(Math.abs(ly) - 4.8, Math.max(11.4 - dxClamp(lx), lx - 38.0));
        const dT1 = Math.max(Math.abs(lx - 27.5) - 2.4, Math.max(4.5 - ly, ly - 12.6));
        const dT2 = Math.max(Math.abs(lx - 35.5) - 2.4, Math.max(4.5 - ly, ly - 15.0));
        const d = Math.min(dBow, dShaft, dT1, dT2);
        if (d > 2.6) continue;
        if (d > -2.0) { mask[row + x] = 2; continue; }
        let density = ly < -1.0 ? (glow > 0.5 ? 0.0 : 1.0) : (ly > 2.8 ? 6.2 : 2.6);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    function dxClamp(v) { return v; }

    // Sparkle star glint above key bow
    if (glow > 0.4) {
      const sx = 114, sy = 80;
      for (let k = -5; k <= 5; k++) {
        mask[sy * S + sx + k] = Math.abs(k) >= 4 ? 2 : 1;
        mask[(sy + k) * S + sx] = Math.abs(k) >= 4 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return permissionrole_mono;
}
]);
