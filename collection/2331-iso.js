window.pixelBatch("2331-iso",[
function(){
const rollback_iso = (() => {
  // バージョン戻し（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e142a", // 1 dark outline
    "#143890", // 2 blue deep wall
    "#2270dc", // 3 blue rich mid
    "#52b4ff", // 4 blue bright top
    "#b0ecff", // 5 cyan flash highlight
    "#9c380e", // 6 orange deep wall
    "#e46616", // 7 orange mid
    "#ffa630", // 8 orange bright bevel
    "#ffe492", // 9 orange specular glint
    "#ffffff", // 10 pure white flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inDiamond(px, py, cx, cy, rx, ry) {
    return (Math.abs(px - cx) / rx + Math.abs(py - cy) / ry) <= 1.0;
  }

  function drawPlate(cx, cy, glow) {
    const rx = 28.0, ry = 13.0, thick = 7;
    // Left & right extruded vertical walls (2:1 isometric diamond slab)
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const dx = Math.abs(x - cx) / rx;
      const botY = Math.round(cy + (1 - dx) * ry);
      for (let y = botY; y <= botY + thick; y++) {
        let c = x < cx ? 3 : 2;
        if (glow > 0.35 && x < cx) c = 4;
        if (y >= botY + thick - 1) c = 2;
        setPx(x, y, c);
      }
    }
    // Top beveled diamond surface
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (!inDiamond(x, y, cx, cy, rx, ry)) continue;
        const edge = !inDiamond(x - 1, y, cx, cy, rx, ry) || !inDiamond(x + 1, y, cx, cy, rx, ry) ||
                     !inDiamond(x, y - 1, cx, cy, rx, ry) || !inDiamond(x, y + 1, cx, cy, rx, ry);
        let c = 4;
        if (glow > 0.25) c = glow > 0.6 && x < cx + 7 ? 10 : 5;
        else if (x > cx + 6 && y > cy) c = 3;
        else if (edge && y < cy) c = 5;
        setPx(x, y, c);
      }
    }
    // Crisp seam rim along front diamond lip
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      const dx = Math.abs(x - cx) / rx;
      setPx(x, Math.round(cy + (1 - dx) * ry), 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    grid.fill(0);

    const lowGlow = (p >= 0.48 && p < 0.86) ? Math.sin(((p - 0.48) / 0.38) * Math.PI) : 0;

    drawPlate(39.5, 51, lowGlow);
    drawPlate(39.5, 36, 0);

    // Extruded 3D orange counterclockwise rewind arrow arching above plates
    const angMax = p < 0.56 ? (0.45 + 0.55 * (p / 0.56)) : 1.0;
    const cx = 40.0, cy = 30.0, rx = 22.0, ry = 16.0;
    const totalSpan = Math.PI * 0.92;
    const endAng = 0.02 - totalSpan * angMax;
    const arrowMask = new Uint8Array(S * S);

    for (let i = 0; i <= 78; i++) {
      const a = 0.02 - (i / 78) * (totalSpan * angMax);
      const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) <= 3.9) {
            const ix = Math.round(px + dx), iy = Math.round(py + dy);
            if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) arrowMask[iy * S + ix] = 1;
          }
        }
      }
    }
    const tipX = cx + Math.cos(endAng - 0.16) * rx;
    const tipY = cy + Math.sin(endAng - 0.16) * ry + 3.5;
    const baseX = cx + Math.cos(endAng + 0.16) * rx;
    const baseY = cy + Math.sin(endAng + 0.16) * ry;
    const vx = tipX - baseX, vy = tipY - baseY;
    const vLen = Math.hypot(vx, vy) || 1;
    const ux = vx / vLen, uy = vy / vLen, nx = -uy, ny = ux;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const along = (baseX + dx - baseX) * ux + (baseY + dy - baseY) * uy;
        const perp = (baseX + dx - baseX) * nx + (baseY + dy - baseY) * ny;
        if (along >= -1 && along <= vLen + 2) {
          const hw = (1 - Math.max(0, along) / (vLen + 2)) * 8.2;
          if (Math.abs(perp) <= hw) {
            const ix = Math.round(baseX + dx), iy = Math.round(baseY + dy);
            if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) arrowMask[iy * S + ix] = 1;
          }
        }
      }
    }

    // Extruded shadow thickness under arrow
    for (let d = 4; d >= 1; d--) {
      for (let y = 4; y < S - 6; y++) {
        const row = y * S;
        for (let x = 4; x < S - 6; x++) {
          if (arrowMask[row + x]) setPx(x + d * 0.65, y + d * 0.72, 6);
        }
      }
    }
    // Crisp 1px separator seam
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!arrowMask[i]) continue;
        if (!arrowMask[i - 1] && grid[i - 1]) grid[i - 1] = 1;
        if (!arrowMask[i + 1] && grid[i + 1]) grid[i + 1] = 1;
        if (!arrowMask[i - S] && grid[i - S]) grid[i - S] = 1;
        if (!arrowMask[i + S] && grid[i + S]) grid[i + S] = 1;
      }
    }
    const sweepAng = 0.02 - p * 1.3 * totalSpan;
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        if (!arrowMask[row + x]) continue;
        const a = Math.atan2((y - cy) / ry, (x - cx) / rx);
        let c = 7;
        if (y < cy - 11) c = 8;
        if (y < cy - 14) c = 9;
        if (y > cy + 2 || x > cx + 20) c = 6;
        if (Math.abs(a - sweepAng) < 0.26) c = lowGlow > 0.3 ? 10 : 9;
        setPx(x, y, c);
      }
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rollback_iso;
},
function(){
const sandboxenv_iso = (() => {
  // 検証サンドボックス（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162a", // 1 dark outline
    "#1876c6", // 2 back strut deep cyan
    "#48ceff", // 3 front strut vivid cyan
    "#b0f2ff", // 4 bright highlight
    "#ffffff", // 5 pure white traveling light
    "#0e5830", // 6 cube dark shaded face
    "#1ca652", // 7 cube mid emerald face
    "#4ee474", // 8 cube bright lit face
    "#b0ffbe", // 9 cube top bevel highlight
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function isoProj(x, y, z, cx, cy, scale) {
    return [cx + (x - z) * 0.8944 * scale, cy + (x + z) * 0.4472 * scale - y * scale];
  }

  function stampDashedEdge(a, b, front, pulseU) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const steps = Math.ceil(len * 1.8);
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (Math.sin(s * Math.PI * 3.4) < -0.1) continue;
      const px = a[0] + dx * s, py = a[1] + dy * s;
      const r = front ? 1.65 : 1.2;
      let col = front ? 3 : 2;
      if (pulseU >= 0 && Math.abs(s - pulseU) < 0.22) col = Math.abs(s - pulseU) < 0.1 ? 5 : 4;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= r) setPx(px + ox, py + oy, col);
        }
      }
    }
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

  const outerV = [
    [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1],
    [-1,  1, -1], [1,  1, -1], [1,  1, 1], [-1,  1, 1],
  ];
  const backE = [[0, 1], [0, 3], [0, 4]];
  const frontE = [[1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [7, 4], [1, 5], [2, 6], [3, 7]];
  const ringOrder = [[4, 5], [5, 6], [6, 7], [7, 4], [3, 7], [2, 3], [1, 2], [1, 5]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    const rotY = p * (Math.PI / 2);
    const bob = Math.sin(p * Math.PI * 2) * 1.9;
    grid.fill(0);

    const cx = 39.5, cy = 39.5;
    const oPts = outerV.map(v => isoProj(v[0], v[1], v[2], cx, cy, 16.0));
    const edgePos = p * ringOrder.length;
    const activePair = ringOrder[Math.floor(edgePos) % ringOrder.length];
    const activeU = edgePos - Math.floor(edgePos);

    function pulseFor(e) {
      return ((e[0] === activePair[0] && e[1] === activePair[1]) || (e[0] === activePair[1] && e[1] === activePair[0])) ? activeU : -1;
    }

    for (const e of backE) stampDashedEdge(oPts[e[0]], oPts[e[1]], false, -1);

    // Floating rotating 3D emerald mini cube
    const cr = Math.cos(rotY), sr = Math.sin(rotY);
    const m3 = outerV.map(([x, y, z]) => [x * cr - z * sr, y, x * sr + z * cr]);
    const m2 = m3.map(([x, y, z]) => isoProj(x, y, z, cx, cy + bob, 8.2));
    const faces = [
      { idx: [4, 5, 6, 7], n: [0, 1, 0] },
      { idx: [0, 1, 5, 4], n: [sr, 0, -cr] },
      { idx: [1, 2, 6, 5], n: [cr, 0, sr] },
      { idx: [2, 3, 7, 6], n: [-sr, 0, cr] },
      { idx: [3, 0, 4, 7], n: [-cr, 0, -sr] },
    ].map(f => ({
      idx: f.idx, n: f.n,
      depth: f.idx.reduce((s, vi) => s + m3[vi][0] + m3[vi][2], 0) / 4
    })).sort((a, b) => a.depth - b.depth);

    for (const f of faces) {
      if (f.n[0] * 0.65 + f.n[2] * 0.65 + f.n[1] * 0.5 < -0.05) continue;
      const q = f.idx.map(vi => m2[vi]);
      const col = f.n[1] > 0.5 ? 9 : (f.n[0] < f.n[2] - 0.1 ? 8 : 6);
      const minX = Math.max(4, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
      const maxX = Math.min(S - 5, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
      const minY = Math.max(4, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
      const maxY = Math.min(S - 5, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (!inQuad(x, y, q)) continue;
          const onEdge = !inQuad(x - 1, y, q) || !inQuad(x + 1, y, q) || !inQuad(x, y - 1, q) || !inQuad(x, y + 1, q);
          setPx(x, y, onEdge ? 1 : col);
        }
      }
    }

    for (const e of frontE) stampDashedEdge(oPts[e[0]], oPts[e[1]], true, pulseFor(e));

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sandboxenv_iso;
},
function(){
const apitest_iso = (() => {
  // 疎通テスト（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e182e", // 1 dark outline
    "#164498", // 2 glass deep blue shadow
    "#3686e0", // 3 glass mid blue
    "#86ccfa", // 4 glass bright sheen
    "#e4f8ff", // 5 glass specular streak
    "#122244", // 6 interior dark glass bg
    "#168ad0", // 7 liquid deep shade
    "#44d0ff", // 8 liquid bright cyan
    "#b0f6ff", // 9 liquid meniscus / bubbles
    "#105630", // 10 badge shadow / wall
    "#20ae56", // 11 badge vivid green
    "#62f084", // 12 badge bright highlight
    "#ffffff", // 13 crisp white checkmark
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    const cx = 39.5;
    const bCy = 52.0, bR = 17.5;
    const sloshTilt = Math.sin(u) * 2.2;
    const surfBaseY = 47.0 + Math.cos(u * 2) * 0.9;

    // 1. Round-bottom glass bulb with isometric curved liquid meniscus
    for (let y = 34; y <= 70; y++) {
      for (let x = 21; x <= 58; x++) {
        const dx = x - cx, dy = y - bCy;
        const d = Math.hypot(dx, dy);
        if (d > bR) continue;
        if (d > bR - 2.6) {
          setPx(x, y, dx < -5 ? 4 : (dx > 6 || dy > 10 ? 2 : 3));
        } else {
          const sY = surfBaseY + (dx / bR) * sloshTilt;
          if (y >= sY) {
            let c = 8;
            if (y > 60 || dx > 6) c = 7;
            setPx(x, y, c);
          } else setPx(x, y, 6);
        }
        if (dx > -14.2 && dx < -10.2 && dy > -7 && dy < 7) setPx(x, y, 5);
      }
    }

    // Swaying isometric elliptical liquid meniscus surface inside bulb!
    const inBulbR = Math.sqrt(Math.max(0, bR * bR - (surfBaseY - bCy) ** 2)) - 2.2;
    const mRy = inBulbR * 0.38;
    for (let y = Math.floor(surfBaseY - mRy - 3); y <= Math.ceil(surfBaseY + mRy + 3); y++) {
      for (let x = Math.ceil(cx - inBulbR); x <= Math.floor(cx + inBulbR); x++) {
        const nu = (x - cx) / inBulbR;
        const localY = surfBaseY + nu * sloshTilt;
        const nv = (y - localY) / mRy;
        const rr = nu * nu + nv * nv;
        if (rr > 1.0) continue;
        setPx(x, y, rr > 0.78 ? (nv < 0 ? 7 : 5) : (nu < -0.15 ? 9 : 8));
      }
    }

    // Small rising bubbles
    const b1Y = 63 - ((t * 0.85) % 12);
    const b2Y = 58 - (((t + 20) * 0.85) % 10);
    for (const [bx, by] of [[34, Math.round(b1Y)], [45, Math.round(b2Y)]]) {
      setPx(bx, by, 9); setPx(bx + 1, by, 13);
    }

    // 2. Cylindrical glass neck + flared 3/4 isometric rim ellipse opening!
    for (let y = 30; y <= 41; y++) {
      for (let dx = -7.5; dx <= 7.5; dx += 0.65) {
        const curveY = y + Math.sqrt(Math.max(0, 1 - (dx / 7.5) ** 2)) * 2.5;
        setPx(cx + dx, curveY, Math.abs(dx) > 5.4 ? (dx < 0 ? 4 : 2) : 6);
      }
    }
    const rimRx = 11.2, rimRy = 4.5;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / rimRx, dy / rimRy);
        if (d > 1.0) continue;
        if (d < 0.68) setPx(cx + dx, 29 + dy, dy < -0.5 ? 2 : 6);
        else setPx(cx + dx, 29 + dy, dy < 0 ? (dx < 0 ? 5 : 4) : (dx < 0 ? 4 : 2));
      }
    }
    for (let a = 0; a <= Math.PI * 2; a += 0.05) {
      if (Math.sin(a) >= 0) {
        setPx(cx + Math.cos(a) * rimRx, 30.2 + Math.sin(a) * rimRy, Math.cos(a) < 0 ? 5 : 3);
      }
    }

    // 3. Raised 3D emerald green checkmark coin bouncing cleanly above flask mouth!
    const bounce = Math.round(Math.abs(Math.sin(u)) * 4.5);
    const badgeCy = 19 - bounce, bRad = 9.4;
    for (let d = 4; d >= 0; d--) {
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const dd = Math.hypot(dx, dy) / bRad;
          if (dd > 1.0) continue;
          let c = d > 0 ? 10 : 11;
          if (d === 0) {
            const lit = -(dx * 0.45 + dy * 0.72) / bRad;
            if (dd > 0.78 && dy > 0.1) c = 10;
            else if (lit > 0.35) c = 12;
            else if (lit < -0.35) c = 10;
          }
          setPx(cx + dx + d * 0.72, badgeCy + dy + d * 0.42, c);
        }
      }
    }
    const chk = [[-4, 0], [-3, 1], [-2, 2], [-1, 3], [0, 2], [1, 1], [2, 0], [3, -1], [4, -2]];
    for (const [ox, oy] of chk) {
      setPx(cx + ox, badgeCy + oy, 13);
      setPx(cx + ox, badgeCy + oy - 1, 13);
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apitest_iso;
},
function(){
const schematable_iso = (() => {
  // データ構造図（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162a", // 1 dark outline
    "#8094ba", // 2 table deep wall shade
    "#c6d6ee", // 3 row divider / cool tint
    "#f0f6ff", // 4 paper bright
    "#ffffff", // 5 pure white highlight
    "#163c94", // 6 blue shadow
    "#2476e2", // 7 blue mid
    "#52b6ff", // 8 blue bright bevel
    "#1886ce", // 9 link shadow
    "#4cd6ff", // 10 link vivid cyan
    "#baf6ff", // 11 lit row highlight
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function mapT(cx, cy, lx, ly, d) {
    return [cx + lx * 0.88 + d * 0.88, cy + ly + lx * 0.16 + d * 0.52];
  }

  function drawTable(cx, cy, activeRow) {
    const hw = 12.0, hh = 21.5;
    for (let d = 5; d >= 1; d--) {
      for (let ly = -hh; ly <= hh; ly++) {
        for (let lx = -hw; lx <= hw; lx++) {
          if (!inRR(lx, ly, -hw, -hh, hw, hh, 3.0)) continue;
          const [px, py] = mapT(cx, cy, lx, ly, d);
          setPx(px, py, ly < -hh + 10 ? 6 : (d > 2 ? 2 : 3));
        }
      }
    }
    for (let ly = -hh; ly <= hh; ly++) {
      for (let lx = -hw; lx <= hw; lx++) {
        if (!inRR(lx, ly, -hw, -hh, hw, hh, 3.0)) continue;
        const [px, py] = mapT(cx, cy, lx, ly, 0);
        let c = 4;
        if (ly <= -hh + 9) c = ly <= -hh + 2 ? 8 : (ly >= -hh + 8 ? 1 : 7);
        else if (ly >= hh - 2) c = 2;
        else if (lx >= hw - 1.5) c = 3;
        setPx(px, py, c);
      }
    }
    const rowYs = [-7, 2, 11];
    for (let r = 0; r < 3; r++) {
      const ry = rowYs[r], lit = r === activeRow;
      if (lit) {
        for (let ly = ry - 2; ly <= ry + 4; ly++) {
          for (let lx = -hw + 2; lx <= hw - 2; lx++) {
            const [px, py] = mapT(cx, cy, lx, ly, 0);
            setPx(px, py, ly === ry - 2 ? 10 : 11);
          }
        }
      }
      for (let lx = -hw + 4; lx <= hw - 5; lx++) {
        const [px, py] = mapT(cx, cy, lx, ry, 0);
        setPx(px, py, lit ? 7 : 3);
        setPx(px, py + 1, lit ? 8 : 3);
      }
      if (r < 2) {
        for (let lx = -hw + 2; lx <= hw - 2; lx++) {
          const [px, py] = mapT(cx, cy, lx, ry + 6, 0);
          setPx(px, py, 3);
        }
      }
    }
  }

  function linkPt(s) {
    if (s < 0.25) return [31 + (s / 0.25) * 9, 28];
    if (s < 0.75) return [40, 28 + ((s - 0.25) / 0.50) * 20];
    return [40 + ((s - 0.75) / 0.25) * 8, 48];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    const leftActive = p < 0.35 || p > 0.85 ? 0 : -1;
    const rightActive = p >= 0.55 && p < 0.94 ? 1 : -1;

    // 1. Extruded 3D cyan orthogonal elbow link
    for (let d = 3; d >= 0; d--) {
      for (let i = 0; i <= 50; i++) {
        const [px, py] = linkPt(i / 50);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) > 2.2) continue;
            setPx(px + dx + d * 0.7, py + dy + d * 0.45, d > 0 ? 9 : (dy < 0 || dx < 0 ? 10 : 9));
          }
        }
      }
    }
    if (p >= 0.12 && p <= 0.72) {
      const s = (p - 0.12) / 0.60;
      for (let lag = 0; lag < 8; lag++) {
        const [px, py] = linkPt(Math.max(0, s - lag * 0.03));
        const col = lag < 4 ? 5 : 11;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) setPx(px + dx, py + dy, col);
        }
      }
    }

    // 2. Two staggered 3D isometric table slabs
    drawTable(57.5, 42.0, rightActive);
    drawTable(18.5, 35.0, leftActive);

    // Anchor node dots
    for (const [ax, ay] of [[31, 28], [48, 48]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.4) setPx(ax + dx, ay + dy, 10);
        }
      }
      setPx(ax, ay, 5);
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return schematable_iso;
},
function(){
const ratethrottle_iso = (() => {
  // 通信制限（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162e", // 1 dark outline
    "#143892", // 2 blue deep underside wall
    "#2472e0", // 3 blue wall mid
    "#52b4ff", // 4 blue upper bevel rim
    "#ace8ff", // 5 blue top glint
    "#0e1a38", // 6 channel bg
    "#162a56", // 7 channel lower highlight
    "#2ab2f2", // 8 bead halo
    "#80ecff", // 9 bead bright cyan
    "#ffffff", // 10 pure white core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Isometric pipe centerline running upper-left -> lower-right
  function pipeCenter(s) {
    return [39.5 + s * 0.88, 39.5 + s * 0.34];
  }

  function halfPipe(s) {
    const d = Math.abs(s) / 28.0;
    return 7.4 + (1.0 - Math.exp(-d * d * 8.5)) * 11.4;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Extruded 3D pinched hourglass pipe shell slanted diagonally in iso view
    for (let s = -28; s <= 28; s += 0.65) {
      const [cx, cy] = pipeCenter(s);
      const hh = halfPipe(s);
      for (let d = 5; d >= 0; d--) {
        for (let dy = -hh; dy <= hh; dy += 0.7) {
          const distTop = dy + hh, distBot = hh - dy;
          let c = 6;
          if (d > 0) c = distTop < 3.5 ? 3 : 2;
          else if (distTop <= 3.2) c = distTop < 1.2 ? 4 : (distTop < 2.2 ? 5 : 3);
          else if (distBot <= 3.2) c = distBot < 1.2 ? 2 : 3;
          else if (distBot <= 5.5) c = 7;
          setPx(cx + d * 0.62, cy + dy - d * 0.45, c);
        }
      }
    }

    // Flared 3D elliptical flange cuffs at both ends
    for (const s of [-28, 28]) {
      const [cx, cy] = pipeCenter(s);
      for (let d = -2.0; d <= 2.0; d += 0.65) {
        const rx = 6.2, ry = 20.5;
        for (let dy = -ry; dy <= ry; dy += 0.65) {
          for (let dx = -rx; dx <= rx; dx += 0.65) {
            const rr = Math.hypot(dx / rx, dy / ry);
            if (rr > 1.0) continue;
            let c;
            if (s === 28 && rr < 0.72 && d >= 1.2) c = 6;
            else if (dy < -14) c = 5;
            else if (dy < -8) c = 4;
            else if (dy > 13) c = 2;
            else c = dx < 0 ? 4 : 3;
            setPx(cx + dx + d * 0.88, cy + dy + d * 0.34, c);
          }
        }
      }
    }

    // 2. Four glowing cyan beads flowing left -> right through pinched neck
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % N) / N;
      let s, dyOff;
      if (p < 0.42) {
        const lp = p / 0.42;
        s = -24 + lp * 24;
        dyOff = (i % 2 === 0 ? -1 : 1) * (1 - lp) * 6.5;
      } else {
        const rp = (p - 0.42) / 0.58;
        s = rp * 25;
        dyOff = 0;
      }
      const [cx, cy] = pipeCenter(s);
      const bx = cx, by = cy + dyOff;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd > 3.8) continue;
          const px = Math.round(bx + dx), py = Math.round(by + dy);
          if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) {
            const cur = grid[py * S + px];
            if (cur === 6 || cur === 7 || dd < 2.5) {
              setPx(px, py, dd < 1.6 ? 10 : (dd < 2.7 ? 9 : 8));
            }
          }
        }
      }
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ratethrottle_iso;
},
function(){
const apikey_iso = (() => {
  // 認証キー（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#1c120a", // 1 dark warm outline
    "#8a4a0c", // 2 bronze deep wall shadow
    "#ce8616", // 3 antique gold mid
    "#f8c834", // 4 vivid bright gold
    "#fff086", // 5 gold specular bevel
    "#103e98", // 6 gem deep blue
    "#2492f2", // 7 gem vivid cyan-blue
    "#76e2ff", // 8 gem glowing cyan
    "#ffffff", // 9 pure white flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  // Classic Pixel Grove isometric key plane (matches review.png row 4 col 5 bold readability!)
  function iso(u, v, z) {
    return [39.0 + u * 0.90 - v * 0.34, 42.0 - u * 0.30 + v * 0.78 - z];
  }

  function inKeyBody(u, v) {
    if (Math.hypot(u + 16, v) <= 13.8) return 1; // bow
    if (u >= -5 && u <= -0.5 && Math.abs(v) <= 6.6) return 2; // collar
    if (u >= -3 && u <= 27 && Math.abs(v) <= 4.3) return 3; // shaft
    if (u >= 6 && u <= 9.8 && v >= 3 && v <= 11.5) return 4; // tooth 1
    if (u >= 12 && u <= 15.8 && v >= 3 && v <= 16.5) return 4; // tooth 2
    if (u >= 18 && u <= 21.8 && v >= 3 && v <= 13.0) return 4; // tooth 3
    if (u >= 23 && u <= 27.0 && v >= 3 && v <= 17.5) return 4; // tooth 4
    return 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    grid.fill(0);

    const gemGlow = p < 0.34 ? Math.sin((p / 0.34) * Math.PI) : 0;
    const glintU = p >= 0.16 && p <= 0.68 ? -14 + ((p - 0.16) / 0.52) * 44 : -99;

    const step = 0.68;
    for (let v = -15; v <= 18; v += step) {
      for (let u = -31; u <= 28; u += step) {
        const part = inKeyBody(u, v);
        if (!part) continue;
        const edge = !inKeyBody(u + step, v) || !inKeyBody(u, v + step);
        const sx = 39.0 + u * 0.90 - v * 0.34;
        const syBase = 42.0 - u * 0.30 + v * 0.78;
        if (edge) {
          for (let z = 0; z < 6; z++) setPx(sx, syBase - z, z < 3 ? 2 : 3);
        }
        let c;
        const onGlint = Math.abs((u + v * 0.6) - glintU) < 3.6;
        if (onGlint) c = 9;
        else if (part === 1) {
          const d = Math.hypot(u + 16, v);
          const lit = -((u + 16) * 0.45 + v * 0.72) / 13.8;
          c = d > 11.4 && v > 2 ? 2 : (lit > 0.42 ? 5 : (lit < -0.3 ? 2 : (lit < 0.05 ? 3 : 4)));
        } else if (part === 2) {
          c = v < -2 ? 5 : (v > 3 ? 2 : 4);
        } else if (part === 3) {
          c = v < -1.8 ? 5 : (v > 2.2 ? 2 : (v > 0.6 ? 3 : 4));
        } else {
          c = v > 13 ? 2 : ((u > 6 && u < 7.2) || (u > 12 && u < 13.2) || (u > 18 && u < 19.2) || (u > 23 && u < 24.2) ? 4 : 3);
        }
        setPx(sx, syBase - 6, edge ? 1 : c);
      }
    }

    // Circuit trace dot inlay on middle tooth
    const [tx, ty] = iso(13.8, 8.8, 6.2);
    setPx(tx, ty, 8); setPx(tx, ty + 1, 7);

    // Raised faceted round blue gem inlaid in center of golden bow (NO keyhole!)
    for (let z = 6; z <= 8; z++) {
      for (let dv = -7.5; dv <= 7.5; dv += 0.58) {
        for (let du = -7.5; du <= 7.5; du += 0.58) {
          const d = Math.hypot(du, dv);
          if (d > 7.4) continue;
          const [px, py] = iso(-16 + du, dv, z);
          if (d > 6.1) setPx(px, py, 1);
          else if (gemGlow > 0.35) setPx(px, py, d < 3.4 ? 9 : 8);
          else if (du < -1 && dv < -1 && d < 3.8) setPx(px, py, 9);
          else if (du + dv < 0.5) setPx(px, py, 8);
          else if (d > 4.2) setPx(px, py, 6);
          else setPx(px, py, 7);
        }
      }
    }

    if (p >= 0.58 && p <= 0.74) {
      const [sx, sy] = iso(30, 0, 7);
      setPx(sx, sy, 9); setPx(sx - 2, sy - 4, 8); setPx(sx - 2, sy + 4, 8);
    }

    // 1px dark warm outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apikey_iso;
},
function(){
const twofactorauth_iso = (() => {
  // 二段階認証（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c1020", // 1 dark outline
    "#161c38", // 2 phone casing deep wall
    "#263056", // 3 phone casing mid navy
    "#445486", // 4 phone casing top bevel
    "#0e162e", // 5 screen bg
    "#182648", // 6 unlit dot / UI stub
    "#143892", // 7 shield deep blue wall
    "#2472e0", // 8 shield vivid blue mid
    "#52b4ff", // 9 shield bright bevel
    "#b0e8ff", // 10 cyan dot lit / shield sheen
    "#1eb258", // 11 check green shadow
    "#62f68a", // 12 check bright mint-green
    "#ffffff", // 13 pure white glint
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function mapP(lx, ly, d) {
    return [30.0 + lx * 0.90 + d * 0.88, 37.5 + ly + lx * 0.16 + d * 0.54];
  }

  function shieldHW(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.14) return 12.2 + v * 12;
    if (v < 0.50) return 14.0;
    return 14.0 * Math.pow(Math.max(0, 1 - (v - 0.50) / 0.50), 0.72);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    grid.fill(0);

    // 1. Thick extruded 3/4 isometric dark-navy smartphone body
    const x0 = -17, y0 = -26, x1 = 17, y1 = 26;
    for (let d = 7; d >= 1; d--) {
      for (let ly = y0; ly <= y1; ly++) {
        for (let lx = x0; lx <= x1; lx++) {
          if (!inRR(lx, ly, x0, y0, x1, y1, 6)) continue;
          const [px, py] = mapP(lx, ly, d);
          setPx(px, py, d > 3 ? 2 : 3);
        }
      }
    }
    for (let ly = y0; ly <= y1; ly++) {
      for (let lx = x0; lx <= x1; lx++) {
        if (!inRR(lx, ly, x0, y0, x1, y1, 6)) continue;
        const [px, py] = mapP(lx, ly, 0);
        let c = 3;
        if (ly <= y0 + 2 || lx <= x0 + 1) c = 4;
        else if (ly >= y1 - 3 || lx >= x1 - 1) c = 2;
        if (inRR(lx, ly, -13, -20, 13, 17, 2)) c = 5;
        setPx(px, py, c);
      }
    }
    // Speaker notch & home indicator pill
    for (let lx = -4; lx <= 4; lx++) {
      const [sx, sy] = mapP(lx, -23, 0); setPx(sx, sy, 6);
      const [hx, hy] = mapP(lx, 21, 0); setPx(hx, hy, 4);
    }

    // Three login dots lighting sequentially
    const litCount = p < 0.14 ? 0 : p < 0.28 ? 1 : p < 0.42 ? 2 : p < 0.86 ? 3 : 0;
    for (let i = 0; i < 3; i++) {
      const lit = i < litCount;
      const cxDot = [-8, 0, 8][i];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 2.2) continue;
          const [px, py] = mapP(cxDot + dx, -7 + dy, 0);
          setPx(px, py, lit ? (Math.hypot(dx, dy) < 1.1 ? 13 : 10) : 6);
        }
      }
    }
    for (let lx = -10; lx <= 8; lx++) {
      const [px, py] = mapP(lx, 2, 0); setPx(px, py, 6);
    }
    for (let lx = -10; lx <= 3; lx++) {
      const [px, py] = mapP(lx, 7, 0); setPx(px, py, 6);
    }

    // 2. Raised 3D blue heraldic shield overlapping lower-right corner
    const scx = 51.5, sTop = 34, sH = 31;
    const sMask = new Uint8Array(S * S);
    for (let d = 5; d >= 0; d--) {
      for (let ly = 0; ly <= sH; ly++) {
        const v = ly / sH;
        const hw = shieldHW(v);
        for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
          const px = Math.round(scx + lx * 0.90 + d * 0.85);
          const py = Math.round(sTop + ly + lx * 0.14 + d * 0.50);
          if (px < 3 || px >= S - 3 || py < 3 || py >= S - 3) continue;
          if (d === 0) sMask[py * S + px] = 1;
          let c = d > 0 ? 7 : 8;
          if (d === 0) {
            if (Math.abs(lx) > hw - 2.2 || v < 0.09) c = lx < 0 ? 9 : 7;
            else if (lx < 0) c = v < 0.35 ? 10 : 9;
            else if (lx > 4 || v > 0.72) c = 7;
          }
          setPx(px, py, c);
        }
      }
    }
    // Crisp dark separator rim behind shield over phone
    for (let y = sTop - 1; y <= sTop + sH + 4; y++) {
      for (let x = 35; x < S - 4; x++) {
        if (!sMask[y * S + x]) continue;
        for (const off of [-1, 1, -S, S]) {
          const ni = y * S + x + off;
          if (!sMask[ni] && grid[ni] >= 2 && grid[ni] <= 6) grid[ni] = 1;
        }
      }
    }

    // 3. Vivid green checkmark pops inside shield
    if (litCount === 3) {
      const checkPulse = p >= 0.42 && p < 0.72 ? Math.sin(((p - 0.42) / 0.30) * Math.PI) : 0;
      const chkPts = [
        [-6, 0], [-5, 1], [-4, 2], [-3, 3], [-2, 4],
        [-1, 3], [0, 2], [1, 1], [2, 0], [3, -1], [4, -2], [5, -3], [6, -4]
      ];
      for (const [ox, oy] of chkPts) {
        const px = Math.round(scx + ox * 0.90), py = Math.round(sTop + 15 + oy + ox * 0.14);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 1.8) setPx(px + dx, py + dy, 1);
          }
        }
      }
      for (const [ox, oy] of chkPts) {
        const px = Math.round(scx + ox * 0.90), py = Math.round(sTop + 15 + oy + ox * 0.14);
        setPx(px, py, checkPulse > 0.5 ? 13 : 12);
        setPx(px, py - 1, 13);
        setPx(px, py + 1, 11);
      }
      if (checkPulse > 0.4) {
        setPx(59, 39, 13); setPx(63, 41, 12);
      }
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return twofactorauth_iso;
},
function(){
const ssopass_iso = (() => {
  // 統合ログイン（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162a", // 1 dark outline
    "#62728e", // 2 silver deep wall shadow
    "#b0c2dc", // 3 silver mid
    "#e8f0fc", // 4 silver bright bevel
    "#ffffff", // 5 pure white gleam
    "#143a94", // 6 blue deep wall
    "#2472e0", // 7 blue mid
    "#52b4ff", // 8 blue bright / ray cyan
    "#106234", // 9 green deep wall
    "#24bc5e", // 10 green mid
    "#76f898", // 11 green bright flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function stampRay(x0, y0, x1, y1, lit) {
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const px = x0 + (x1 - x0) * s, py = y0 + (y1 - y0) * s;
      setPx(px, py, lit ? 5 : 8);
      setPx(px, py + 1, lit ? 11 : 7);
      setPx(px, py + 2, lit ? 9 : 6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    const turnWave = p >= 0.16 && p <= 0.68 ? Math.sin(((p - 0.16) / 0.52) * Math.PI) : 0;
    const isGreen = turnWave > 0.35;
    const keyAng = -Math.PI / 2 + turnWave * 0.36;

    // 1. Three fanning 3D energy rays linking key to 3 stacked iso panels
    const panels = [[48, 21], [50, 39], [52, 57]];
    for (const [px, py] of panels) stampRay(26, 39, px - 6, py, isGreen);

    // 2. Extruded 3D silver key on left rotating gently
    const kCx = 18.5, kCy = 46;
    const ca = Math.cos(keyAng), sa = Math.sin(keyAng);
    for (let d = 4; d >= 0; d--) {
      for (let y = 13; y <= 65; y++) {
        for (let x = 5; x <= 34; x++) {
          const rx = x - kCx, ry = y - kCy;
          const lx = rx * ca + ry * sa, ly = -rx * sa + ry * ca;
          const dBow = Math.hypot(lx + 7, ly);
          const inBow = dBow <= 10.2 && dBow >= 4.0;
          const inShaft = Math.abs(ly) <= 2.6 && lx >= 1 && lx <= 24;
          const inT1 = lx >= 15 && lx <= 18.2 && ly >= 2 && ly <= 8.2;
          const inT2 = lx >= 20.5 && lx <= 23.8 && ly >= 2 && ly <= 9.6;
          if (!inBow && !inShaft && !inT1 && !inT2) continue;
          let c = d > 0 ? 2 : 3;
          if (d === 0) {
            if (ly < -0.6 || (inBow && dBow > 7.5 && lx < -3)) c = 4;
            if (turnWave > 0.4 && inShaft && lx > 11) c = 5;
            if (ly > 1.5 || (inBow && ly > 5.0)) c = 2;
          }
          setPx(x + d * 0.72, y + d * 0.44, c);
        }
      }
    }

    // 3. Three thick extruded 3/4 isometric rounded panels turning green together
    const base = isGreen ? 9 : 6;
    for (const [cx, cy] of panels) {
      const hw = 10.5, hh = 6.2;
      for (let d = 5; d >= 0; d--) {
        for (let ly = -hh; ly <= hh; ly++) {
          for (let lx = -hw; lx <= hw; lx++) {
            if (!inRR(lx, ly, -hw, -hh, hw, hh, 2.8)) continue;
            const px = cx + lx * 0.90 + d * 0.85;
            const py = cy + ly + lx * 0.16 + d * 0.52;
            let c = d > 0 ? base : (ly <= -hh + 1.8 ? base + 2 : (ly >= hh - 1.8 ? base : base + 1));
            if (d === 0 && isGreen && ly <= -hh + 1.5 && lx >= -hw + 3 && lx <= hw - 4) c = 5;
            setPx(px, py, c);
          }
        }
      }
      // Indicator dot & abstract stub bar
      setPx(cx - 5, cy - 1, 5); setPx(cx - 5, cy, base + 2);
      for (let lx = -2; lx <= 7; lx++) setPx(cx + lx * 0.90, cy + lx * 0.16, isGreen ? 5 : 8);
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ssopass_iso;
},
function(){
const encryptionlock_iso = (() => {
  // 通信暗号化（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0c162e", // 1 dark outline
    "#143892", // 2 blue deep wall shadow
    "#2472e0", // 3 blue vivid mid
    "#52b4ff", // 4 blue upper bevel
    "#b0e8ff", // 5 cyan pulse sheen
    "#667694", // 6 silver shade
    "#baccE4", // 7 silver mid
    "#f4f8ff", // 8 silver bright
    "#1c8ee0", // 9 dot outer blue
    "#5cdaff", // 10 dot bright cyan
    "#ffffff", // 11 pure white core
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : (x > x1 - r ? x - (x1 - r) : 0);
    const dy = y < y0 + r ? y0 + r - y : (y > y1 - r ? y - (y1 - r) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawOrb(ox, oy, bright) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.0) continue;
        setPx(ox + dx, oy + dy, d < 1.3 ? 11 : (bright ? 10 : 9));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(u * 2);
    grid.fill(0);

    const cx = 39.5, cy = 41.0;
    const orbRx = 29.0, orbRy = 20.5;

    // 1. Back half of the 8 orbiting cyan spheres (tilted 3D ellipse orbit!)
    const orbs = [];
    for (let i = 0; i < 8; i++) {
      const a = u + (i * Math.PI * 2) / 8;
      orbs.push({ x: cx + Math.cos(a) * orbRx, y: cy + Math.sin(a) * orbRy * 0.92 + Math.cos(a) * 6.5, front: Math.sin(a) > 0, bright: i % 2 === 0 });
    }
    for (const o of orbs) if (!o.front) drawOrb(o.x, o.y, o.bright);

    // 2. Extruded 3D silver shackle arch
    const shR_out = 10.6, shR_in = 6.2, shCy = 35.0;
    for (let d = 5; d >= 0; d--) {
      for (let y = 21; y <= 41; y++) {
        for (let x = 25; x <= 53; x++) {
          const dx = x - (cx - 2.0), dy = y - shCy;
          let hit = false;
          if (y <= shCy) {
            const rr = Math.hypot(dx, dy);
            hit = rr >= shR_in && rr <= shR_out;
          } else {
            hit = Math.abs(dx) >= shR_in && Math.abs(dx) <= shR_out;
          }
          if (!hit) continue;
          const c = d > 0 ? 6 : (dx < -1 ? 8 : (dx > 5 ? 6 : 7));
          setPx(x + d * 0.78, y + d * 0.45, c);
        }
      }
    }

    // 3. Thick extruded 3/4 isometric blue padlock body
    const hw = 14.5, hh = 11.2;
    for (let d = 9; d >= 0; d--) {
      for (let ly = -hh; ly <= hh; ly++) {
        for (let lx = -hw; lx <= hw; lx++) {
          if (!inRR(lx, ly, -hw, -hh, hw, hh, 4.0)) continue;
          const px = (cx - 2.5) + lx * 0.90 + d * 0.85;
          const py = (cy + 5.5) + ly + lx * 0.16 + d * 0.50;
          let c;
          if (d > 0) c = d > 4 ? 2 : 3;
          else {
            c = 3;
            if (ly <= -hh + 1.8) c = pulse > 0.55 ? 5 : 4;
            else if (Math.abs(ly - (-hh + 2.4)) < 0.6) c = 1;
            else if (lx <= -hw + 2.0) c = 4;
            else if (ly >= hh - 2.8 || lx >= hw - 2.2) c = 2;
            if (pulse > 0.65 && Math.hypot(lx, ly) < 6.0) c = 5;
          }
          setPx(px, py, c);
        }
      }
    }
    // Crisp vertical keyhole recessed into front padlock face
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.5) setPx(cx - 2.5 + dx, cy + 3.0 + dy, 1);
      }
    }
    for (let y = cy + 5; y <= cy + 10; y++) {
      setPx(cx - 3, y, 1); setPx(cx - 2, y, 1);
    }

    // 4. Front half of the 8 orbiting cyan spheres
    for (const o of orbs) if (o.front) drawOrb(o.x, o.y, o.bright);

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return encryptionlock_iso;
},
function(){
const permissionrole_iso = (() => {
  // 権限管理（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e162a", // 1 dark outline
    "#143a92", // 2 blue deep wall shadow
    "#2472e0", // 3 blue vivid mid
    "#52b4ff", // 4 blue upper bevel
    "#b0ecff", // 5 cyan rim glow highlight
    "#98540c", // 6 gold bronze wall
    "#e4a218", // 7 gold mid
    "#ffe048", // 8 gold bright
    "#ffffe8", // 9 pure white sparkle flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    grid.fill(0);

    const glow = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const tiltAng = -0.35 + glow * 0.30;
    const cx = 31.0;

    // 1. Extruded 3D blue user bust silhouette (thick shoulders + 3D sphere head)
    for (let d = 7; d >= 0; d--) {
      for (let y = 39; y <= 63; y++) {
        for (let x = 10; x <= 52; x++) {
          const dx = (x - cx) / 20.5, dy = (y - 61.5) / 21.5;
          const dd = Math.hypot(dx, dy);
          if (dd > 1.0) continue;
          const px = x + d * 0.85, py = y + d * 0.46;
          let c = d > 0 ? 2 : 3;
          if (d === 0) {
            if (dd > 0.86 && glow > 0.3) c = 5;
            else if (y >= 59 || dx > 0.38) c = 2;
            else if (dx < -0.35 && dy < -0.3) c = 4;
            if (y === 39 && Math.abs(x - cx) <= 6.5) c = 2;
          }
          setPx(px, py, c);
        }
      }
      for (let y = 13; y <= 39; y++) {
        for (let x = 17; x <= 45; x++) {
          const dx = x - cx, dy = y - 26.0;
          const dd = Math.hypot(dx, dy) / 12.2;
          if (dd > 1.0) continue;
          const px = x + d * 0.72, py = y + d * 0.40;
          let c = d > 0 ? 2 : 3;
          if (d === 0) {
            const lit = -(dx * 0.45 + dy * 0.72) / 12.2;
            if (dd > 0.80 && glow > 0.3) c = 5;
            else if (dd > 0.84 && dy > 0.2) c = 2;
            else if (lit > 0.42) c = 5;
            else if (lit > 0.1) c = 4;
            else if (lit < -0.35) c = 2;
          }
          setPx(px, py, c);
        }
      }
    }

    // 2. Raised 3D golden key nestled at lower-right corner
    const kCx = 50.0, kCy = 55.0;
    const ca = Math.cos(tiltAng), sa = Math.sin(tiltAng);
    const kPts = [];
    for (let y = 39; y <= 71; y++) {
      for (let x = 37; x <= 71; x++) {
        const rx = x - kCx, ry = y - kCy;
        const lx = rx * ca + ry * sa, ly = -rx * sa + ry * ca;
        const dBow = Math.hypot(lx, ly);
        const inBow = dBow <= 7.8 && dBow >= 3.0;
        const inShaft = Math.abs(ly) <= 2.3 && lx >= 5.5 && lx <= 18.5;
        const inT1 = lx >= 12 && lx <= 14.2 && ly >= 2 && ly <= 6.2;
        const inT2 = lx >= 16 && lx <= 18.2 && ly >= 2 && ly <= 7.2;
        if (!inBow && !inShaft && !inT1 && !inT2) continue;
        let c = 7;
        if (ly < -0.5) c = glow > 0.55 ? 9 : 8;
        else if (ly > 1.3) c = 6;
        kPts.push([x, y, c]);
      }
    }
    for (let d = 3; d >= 1; d--) {
      for (const [kx, ky] of kPts) setPx(kx + d * 0.72, ky + d * 0.44, 6);
    }
    for (const [kx, ky] of kPts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = kx + ox, ny = ky + oy;
        if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && grid[ny * S + nx] >= 2 && grid[ny * S + nx] <= 5) {
          setPx(nx, ny, 1);
        }
      }
    }
    for (const [kx, ky, col] of kPts) setPx(kx, ky, col);

    if (glow > 0.4) {
      setPx(57, 42, 9); setPx(57, 41, 9); setPx(57, 43, 9); setPx(56, 42, 8); setPx(58, 42, 8);
    }

    // 1px dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return permissionrole_iso;
}
]);
