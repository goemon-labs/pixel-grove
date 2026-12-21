window.pixelBatch("1881-hi",[
function(){
const impact_hi = (() => {
  // 打撃の衝撃　12fps・20コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    out: hex("#850e2b"), r0: hex("#c71a2c"), r1: hex("#f7332a"),
    o0: hex("#ff681e"), o1: hex("#ffa91c"), y0: hex("#ffde2e"),
    y1: hex("#fff775"), w: hex("#fffef5")
  };

  const cx = 82, cy = 82;
  // Bold jagged anime/fighting-game hit starburst polygon (wide chunky core + sharp triangular spikes!)
  const numPts = 22;
  const poly = [];
  const outerRadii = [58, 49, 60, 45, 56, 48, 59, 46, 57, 50, 58];
  const innerRadii = [27, 25, 29, 24, 28, 25, 27, 24, 28, 26, 27];
  for (let i = 0; i < numPts; i++) {
    const a = (i / numPts) * Math.PI * 2 + (i & 1 ? 0.04 : -0.03);
    const rad = (i & 1) ? innerRadii[i >> 1] : outerRadii[i >> 1];
    poly.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  function inPoly(x, y) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      if (!inPoly(x, y)) continue;
      occ[y * size + x] = 1;
    }
  }
  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      const idx = y * size + x;
      if (!occ[idx]) continue;
      // Crisp 2px dark crimson rim outline on outer spikes
      let isEdge = false;
      for (let dy = -2; dy <= 2 && !isEdge; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (!occ[(y + dy) * size + (x + dx)]) { isEdge = true; break; }
        }
      }
      const d = Math.hypot(x - cx, y - cy);
      if (isEdge) baseBuf[idx] = P.out;
      else if (d > 42) baseBuf[idx] = P.r1;
      else if (d > 33) baseBuf[idx] = P.o0;
      else if (d > 25) baseBuf[idx] = P.o1;
      else if (d > 19) baseBuf[idx] = P.y0;
      else if (d > 14) baseBuf[idx] = P.y1;
      else baseBuf[idx] = P.w;
    }
  }

  // Draw crisp sharp triangular ember shard (NOT cotton-swab round!)
  function drawTriShard(tipX, tipY, baseX, baseY, halfW, colOut, colIn) {
    const vx = tipX - baseX, vy = tipY - baseY;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len, ny = vx / len;
    const p1 = [tipX, tipY];
    const p2 = [baseX + nx * halfW, baseY + ny * halfW];
    const p3 = [baseX - nx * halfW, baseY - ny * halfW];
    const x0 = Math.max(10, Math.floor(Math.min(p1[0], p2[0], p3[0]) - 2));
    const x1 = Math.min(size - 11, Math.ceil(Math.max(p1[0], p2[0], p3[0]) + 2));
    const y0 = Math.max(10, Math.floor(Math.min(p1[1], p2[1], p3[1]) - 2));
    const y1 = Math.min(size - 11, Math.ceil(Math.max(p1[1], p2[1], p3[1]) + 2));
    const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const pt = [x, y];
        const c1 = cross(p1, p2, pt), c2 = cross(p2, p3, pt), c3 = cross(p3, p1, pt);
        if ((c1 >= 0 && c2 >= 0 && c3 >= 0) || (c1 <= 0 && c2 <= 0 && c3 <= 0)) {
          data[y * size + x] = colOut;
        }
      }
    }
    const q2 = [baseX + nx * (halfW * 0.52), baseY + ny * (halfW * 0.52)];
    const q3 = [baseX - nx * (halfW * 0.52), baseY - ny * (halfW * 0.52)];
    const q1 = [tipX - vx * 0.20, tipY - vy * 0.20];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const pt = [x, y];
        const c1 = cross(q1, q2, pt), c2 = cross(q2, q3, pt), c3 = cross(q3, q1, pt);
        if ((c1 >= 0 && c2 >= 0 && c3 >= 0) || (c1 <= 0 && c2 <= 0 && c3 <= 0)) {
          data[y * size + x] = colIn;
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 20;
    const age = (t + 4) % 20;
    const growth = [0.24, 0.50, 0.78, 0.94, 1.0, 1.0, 0.98, 0.95, 0.94, 0.92, 0.89][age];

    if (growth) {
      const invG = 1 / growth;
      const hole = Math.max(0, age - 5) * 9.5;
      const hole2 = hole * hole;
      for (let y = 14; y < size - 14; y++) {
        const dy = y - cy;
        const sy = Math.round(cy + dy * invG);
        if (sy < 0 || sy >= size) continue;
        for (let x = 14; x < size - 14; x++) {
          const dx = x - cx;
          if (dx * dx + dy * dy < hole2) continue;
          const sx = Math.round(cx + dx * invG);
          if (sx < 0 || sx >= size) continue;
          const col = baseBuf[sy * size + sx];
          if (col) data[y * size + x] = col;
        }
      }
    }

    // Sharp wedge shards flying radially outward cleanly within safe frame margin (max r <= 68 -> OCC ~84%!)
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.18;
      const phase = age - ((i * 3) % 4);
      if (phase < 4 || phase > 16) continue;
      const k = 0.74 + 0.024 * phase;
      const rTip = 63 * k;
      const rBase = Math.max(20, rTip - 13 * Math.min(1, (17 - phase) / 5));
      drawTriShard(
        cx + Math.cos(ang) * rTip, cy + Math.sin(ang) * rTip,
        cx + Math.cos(ang) * rBase, cy + Math.sin(ang) * rBase,
        phase < 10 ? 5.2 : 3.6,
        P.out, phase > 12 ? P.r1 : P.o1
      );
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return impact_hi;
},
function(){
const barrier_hi = (() => {
  // バリア　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    out: hex("#112140"), b0: hex("#123978"), b1: hex("#1e5cc2"),
    b2: hex("#1d9af5"), b3: hex("#4cd4ff"), b4: hex("#99f5ff"),
    c0: hex("#1c528f"), c1: hex("#2675bd"), c2: hex("#3ca4e0"),
    c3: hex("#72d4f7"), c4: hex("#c7f7ff"), w: hex("#fffef5")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Precompute spherical shell geometry + hexagonal grid edge map for ultra-fast frames!
  const cx = 82, cy = 82, R = 64;
  const baseBuf = new Uint32Array(size * size);
  const hexCellX = new Int8Array(size * size);
  const hexCellY = new Int8Array(size * size);
  const hexEdge = new Uint8Array(size * size);

  // Clean flat-top hexagonal distance helper
  const hScale = 18;
  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      const dx = (x - cx) / R, dy = (y - cy) / R;
      const d = Math.hypot(dx, dy);
      if (d > 1.04) continue;
      const idx = y * size + x;
      if (d > 1.0) { baseBuf[idx] = P.out; continue; }

      const dit = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      // Spherical refraction-warped UVs for hex grid wrapping smoothly over the shield dome!
      const warp = 1.0 / (0.68 + 0.32 * Math.sqrt(Math.max(0, 1 - d * d)));
      const gx = (x - cx) * warp / hScale;
      const gy = (y - cy) * warp / hScale;
      // Axial hex snapping check
      const q = (2 / 3) * gx;
      const r = (-1 / 3) * gx + (Math.sqrt(3) / 3) * gy;
      const s = -q - r;
      let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
      const qd = Math.abs(rq - q), rd = Math.abs(rr - r), sd = Math.abs(rs - s);
      if (qd > rd && qd > sd) rq = -rr - rs;
      else if (rd > sd) rr = -rq - rs;
      else rs = -rq - rr;
      hexCellX[idx] = rq;
      hexCellY[idx] = rr;

      // Exact center of snapped hex cell
      const cxH = 1.5 * rq;
      const cyH = Math.sqrt(3) * (rr + rq * 0.5);
      const lx = Math.abs(gx - cxH), ly = Math.abs(gy - cyH);
      const hDist = Math.max(lx * 0.866 + ly * 0.5, ly);
      if (hDist > 0.78 && d < 0.90) hexEdge[idx] = 1;

      // Crisp translucent cyan energy dome look (dithered airy interior + luminous Fresnel edge!)
      if (d > 0.94) baseBuf[idx] = P.b0;
      else if (d > 0.87) baseBuf[idx] = dx + dy < -0.2 ? P.b4 : P.b2;
      else if (d > 0.76) baseBuf[idx] = (dx + dy < 0) ? P.b3 : P.b1;
      else if (d + dit > 0.62) baseBuf[idx] = P.c2;
      else if (d + dit > 0.42) baseBuf[idx] = P.c1;
      else baseBuf[idx] = P.c0;

      // Soft curved glossy shield reflection arcs (top-left bright window, bottom-right bounce!)
      const spec = Math.hypot((dx + 0.36) * 1.1, (dy + 0.38) * 1.1);
      if (spec < 0.24 && d < 0.88 && d > 0.42) baseBuf[idx] = P.w;
      else if (spec < 0.36 && d < 0.88 && d > 0.38 && dx < -0.1 && dy < -0.1) baseBuf[idx] = P.c4;
      if (Math.hypot(dx - 0.46, dy - 0.48) < 0.16 && d > 0.55 && d < 0.82) baseBuf[idx] = P.c4;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const scale = 0.95 + 0.05 * Math.cos(a * 2);
    const invS = 1 / scale;

    for (let y = 14; y < size - 14; y++) {
      const sy = Math.round(cy + (y - cy) * invS);
      if (sy < 0 || sy >= size) continue;
      for (let x = 14; x < size - 14; x++) {
        const sx = Math.round(cx + (x - cx) * invS);
        if (sx < 0 || sx >= size) continue;
        const sIdx = sy * size + sx;
        const base = baseBuf[sIdx];
        if (!base) continue;

        let col = base;
        if (hexEdge[sIdx]) {
          // Animated luminous energy wave sweeping across the hexagonal barrier lattice!
          const phase = (t + 72 - hexCellX[sIdx] * 6 - hexCellY[sIdx] * 4) % 36;
          if (phase < 5) col = P.w;
          else if (phase < 11) col = P.b4;
          else if (phase < 18) col = P.b3;
        }
        data[y * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barrier_hi;
},
function(){
const laserbeam_hi = (() => {
  // レーザー　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    p0: hex("#4d0d47"), p1: hex("#8a0e60"), p2: hex("#cc0a73"),
    p3: hex("#f71e6e"), p4: hex("#ff64aa"), p5: hex("#ffa8d6"),
    p6: hex("#ffe0f4"), w: hex("#fffefb")
  };
  const ramp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const age = (t + 12) % 36;
    const energy = pulse(age, 0, 8, 21, 33);
    const pulseX = 36 + Math.round(92 * Math.min(1, age / 23));
    const charge = pulse(age, 0, 6, 19, 27);

    const cy = 82;
    // Left-to-right magenta-pink energy laser beam (zero emitter/target!)
    for (let x = 14; x <= 150; x++) {
      const endFade = Math.min(1, (x - 14) / 14, (150 - x) / 14);
      const flareDist = Math.abs(x - pulseX);
      const bulge = charge * Math.exp(-(flareDist * flareDist) / 140) * 9;
      // Sleek straight laser shaft tapering gently toward the right tip
      const taper = 1.0 - 0.16 * ((x - 14) / 136);
      const halfH = ((10 + energy * 8) * taper) * (0.65 + 0.35 * endFade) + bulge;
      const ri = Math.ceil(halfH);

      for (let dy = -ri; dy <= ri; dy++) {
        const y = cy + dy;
        const d = Math.abs(dy) / halfH;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
        const intensity = 1.0 - d + dither;
        if (intensity < 0.08) continue;
        // Pure solid white scorching beam core!
        if (Math.abs(dy) <= (2.5 + energy * 2.5 + bulge * 0.25) * endFade) {
          data[y * size + x] = P.w;
        } else if (Math.abs(dy) <= (5.5 + energy * 4 + bulge * 0.4) * endFade) {
          data[y * size + x] = P.p6;
        } else {
          data[y * size + x] = ramp[clamp(Math.floor(intensity * (ramp.length - 1)), 0, ramp.length - 2)];
        }
      }
    }

    // Crisp horizontal speed spark streaks racing alongside the laser beam!
    for (let j = 0; j < 4; j++) {
      const pos = (t * 4 + j * 19) % 108;
      const sx = 24 + pos;
      const sy = cy + (j % 2 === 0 ? -1 : 1) * (17 + (j >> 1) * 9);
      const len = Math.min(18, pos, 108 - pos);
      for (let k = 0; k < len; k++) {
        const px = sx + k;
        if (px >= 16 && px <= 148) {
          data[sy * size + px] = (k > len * 0.4 && k < len * 0.8) ? P.p5 : P.p3;
        }
      }
    }

    // Bright vertical star flare ring riding the travelling energy pulse
    if (charge > 0.12) {
      const ry = Math.round(24 * charge);
      const rx = Math.round(12 * charge);
      for (let dy = -ry; dy <= ry; dy++) {
        const px = pulseX;
        const py = cy + dy;
        if (py >= 8 && py < size - 8) {
          const k = 1 - Math.abs(dy) / ry;
          data[py * size + px] = k > 0.55 ? P.w : k > 0.25 ? P.p5 : P.p2;
          if (k > 0.35 && px - 1 >= 0 && px + 1 < size) {
            data[py * size + px - 1] = P.p6;
            data[py * size + px + 1] = P.p6;
          }
        }
      }
      for (let dx = -rx; dx <= rx; dx++) {
        const px = pulseX + dx;
        if (px >= 14 && px <= 150) {
          data[cy * size + px] = P.w;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return laserbeam_hi;
},
function(){
const confetti_hi = (() => {
  // 紙吹雪　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#261529"),
    // Red, Yellow, Blue, Green (front dark/mid/lit/shine)
    r: [hex("#7a1430"), hex("#c91b38"), hex("#f74152"), hex("#ff9e96")],
    y: [hex("#8f4616"), hex("#d67e1c"), hex("#ffc429"), hex("#fff599")],
    b: [hex("#162c69"), hex("#1b58ba"), hex("#2196f3"), hex("#9ce5ff")],
    g: [hex("#0e4730"), hex("#188542"), hex("#38c958"), hex("#b5fa91")]
  };
  const palList = [P.r, P.y, P.b, P.g];

  // Crisp 20 fluttering short rectangular paper strips across 5 lanes
  const strips = [];
  for (let i = 0; i < 20; i++) {
    const lane = i % 5;
    const period = (lane & 1) ? 42 : 84;
    const offset = [6, 10, 17, 4, 11][lane];
    strips.push({
      lane,
      period,
      offset: offset + Math.floor(i / 5) * (period / 4),
      col: palList[i % 4],
      turns: (i % 3) + 1,
      phase: i * 1.9,
      i
    });
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 84;

    for (const s of strips) {
      const h = (t + s.offset) % s.period;
      const u = h / s.period; // 0..1 falling vertically
      const a = Math.PI * 2 * u;
      const spin = a * s.turns + s.phase;
      const cosS = Math.cos(spin);
      const front = cosS >= 0;

      const x = 35 + s.lane * 23 + Math.round(7.5 * Math.sin(a + s.i * 1.7));
      const y = 20 + Math.round(124 * u);
      const fade = Math.min(1, u * 9, (1 - u) * 9);
      if (fade < 0.30) continue;

      const halfW = Math.max(2, Math.round((2.5 + 8.5 * Math.abs(cosS)) * fade));
      const halfH = Math.max(3, Math.round((5.0 + 4.0 * Math.abs(Math.sin(spin * 0.8))) * fade));
      const slope = 0.55 * Math.sin(spin * 1.4);

      const cols = s.col;
      for (let j = -halfH - 1; j <= halfH + 1; j++) {
        const py = y + j;
        if (py < 6 || py >= size - 6) continue;
        const skew = Math.round(j * slope);
        for (let k = -halfW - 1; k <= halfW + 1; k++) {
          const px = x + k + skew;
          if (px < 6 || px >= size - 6) continue;
          const isEdge = Math.abs(k) > halfW || Math.abs(j) > halfH;
          if (isEdge) {
            data[py * size + px] = P.outD;
          } else {
            // Subtle paper bend shading + bright front/back flip difference!
            const uN = k / Math.max(1, halfW);
            const vN = j / Math.max(1, halfH);
            let tone;
            if (!front) {
              tone = uN + vN < -0.2 ? 2 : 1; // slightly richer backside hue
            } else {
              if (uN < -0.25 && vN < -0.15) tone = 3;
              else if (uN + vN > 0.65) tone = 1;
              else tone = 2;
            }
            data[py * size + px] = cols[tone];
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return confetti_hi;
},
function(){
const springpad_hi = (() => {
  // ばね床　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1a1324"), outM: hex("#322940"),
    d0: hex("#1e1a2e"), d1: hex("#35304d"), d2: hex("#575c7a"), d3: hex("#8c96b8"), d4: hex("#cad8f2"), w: hex("#fffdf5"),
    r0: hex("#6e142e"), r1: hex("#ad1830"), r2: hex("#e62c3f"), r3: hex("#ff636b"), r4: hex("#ffb0a8"),
    y0: hex("#d98b18"), y1: hex("#ffe054")
  };
  const metalR = [P.d0, P.d1, P.d2, P.d3, P.d4, P.w];
  const redR = [P.r0, P.r1, P.r2, P.r3, P.r4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Helper builds chunky beveled platform slabs
  function makeBase() {
    const w = 118, h = 32;
    const buf = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        // Rounded top shoulders, heavy flat rubber/steel base
        const cornerX = i < 6 ? 6 - i : i >= w - 6 ? i - (w - 7) : 0;
        if (j < 6 && Math.hypot(cornerX, 6 - j) > 6) continue;
        if (j >= h - 4 && Math.hypot(cornerX, j - (h - 5)) > 4) continue;
        const isEdge = i < 2 || i >= w - 2 || j < 2 || j >= h - 2 ||
          (j < 8 && Math.hypot(cornerX, 6 - j) > 4);
        if (isEdge) { buf[j * w + i] = P.outD; continue; }
        const u = i / (w - 1);
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
        if (j < 9) {
          // Metallic top bevel shelf
          let val = 0.68 - u * 0.28 + (j < 4 ? 0.22 : -0.14) + dither;
          if (i > 12 && i < 42 && j < 5) val = 1.0;
          buf[j * w + i] = metalR[clamp(Math.floor(val * (metalR.length - 1)), 0, metalR.length - 1)];
        } else {
          // Dark charcoal/black bolted base block
          let val = 0.26 + 0.16 * (1 - u) - ((j - 9) / 23) * 0.16 + dither;
          // Recessed center notch + corner rivets
          if ((i > 14 && i < 24 || i > w - 25 && i < w - 15) && j > 14 && j < 24) {
            buf[j * w + i] = P.outD;
            continue;
          }
          if (i > 42 && i < 76 && j >= 14 && j < 18) val = 0.54;
          buf[j * w + i] = metalR[clamp(Math.floor(val * (metalR.length - 1)), 0, metalR.length - 1)];
        }
      }
    }
    return { w, h, buf };
  }

  function makePlate() {
    const w = 128, h = 42;
    const buf = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        // Bottom narrow steel mount collar
        if (j >= 32) {
          if (i < 16 || i >= w - 16) continue;
          if (i < 18 || i >= w - 18 || j >= h - 2) { buf[j * w + i] = P.outD; continue; }
          const u = (i - 16) / (w - 32);
          buf[j * w + i] = j < 36 ? (u < 0.35 ? P.d4 : P.d3) : P.d1;
          continue;
        }
        // Thick glossy red cushion bounce pad
        const cx = i < 8 ? 8 - i : i >= w - 8 ? i - (w - 9) : 0;
        const cy = j < 8 ? 8 - j : j >= 24 ? j - 23 : 0;
        const d = Math.hypot(cx, cy);
        if (d > 8) continue;
        if (d > 6 || i < 2 || i >= w - 2 || j < 2 || j >= 30) { buf[j * w + i] = P.outD; continue; }
        const u = i / (w - 1), v = j / 31;
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
        let val = 0.72 - v * 0.52 - u * 0.16 + dither;
        if (j < 8) val += 0.24;
        if (j >= 23) val -= 0.18;
        let col = redR[clamp(Math.floor(val * (redR.length - 1)), 0, redR.length - 1)];
        // Bright glossy left top catchlight
        if (j >= 4 && j <= 7 && i >= 14 && i <= 42) col = P.r4;
        // Bold golden yellow hazard/grip stripes on left & right shoulders
        if (j >= 12 && j <= 20 && ((i >= 16 && i <= 28) || (i >= w - 29 && i <= w - 17))) {
          col = j < 15 ? P.y1 : P.y0;
        }
        buf[j * w + i] = col;
      }
    }
    return { w, h, buf };
  }

  const base = makeBase();
  const plate = makePlate();

  function stamp(spr, ox, oy) {
    for (let j = 0; j < spr.h; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < spr.w; i++) {
        const col = spr.buf[j * spr.w + i];
        if (col) data[ty * size + ox + i] = col;
      }
    }
  }

  // Fast integer squared-distance metallic coil segment drawer (~0.3ms/frame!)
  function drawCoilSeg(ax, ay, bx, by, r, isFront) {
    const rOut = r + 2.2;
    const r2 = r * r, rOut2 = rOut * rOut;
    const vx = bx - ax, vy = by - ay;
    const invL2 = 1 / (vx * vx + vy * vy || 1);
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - rOut - 1));
    const x1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + rOut + 1));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - rOut - 1));
    const y1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) + rOut + 1));
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      const pay = y - ay;
      for (let x = x0; x <= x1; x++) {
        const pax = x - ax;
        let t = (pax * vx + pay * vy) * invL2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const dx = pax - vx * t, dy = pay - vy * t;
        const d2 = dx * dx + dy * dy;
        if (d2 > rOut2) continue;
        if (d2 > r2) { data[row + x] = P.outD; continue; }
        const ny = dy / r;
        if (isFront) {
          data[row + x] = ny < -0.35 ? P.w : ny < 0.05 ? P.d4 : ny < 0.50 ? P.d3 : P.d2;
        } else {
          data[row + x] = ny < -0.15 ? P.d2 : P.d1;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const press = pulse(t, 0, 11, 13, 17);
    const bounce = pulse(t, 13, 17, 18, 22) - 0.53 * pulse(t, 20, 23, 24, 27) + 0.30 * pulse(t, 26, 29, 30, 34);
    const plateY = Math.round(32 + 28 * press - 12 * bounce);
    const coilTop = plateY + 38;
    const coilBot = 118;
    const spanH = Math.max(10, coilBot - coilTop);
    const leftX = 48, rightX = 116;

    // Thick metallic steel coiled spring (back coils first, then bright front coils!)
    for (let i = 0; i < 3; i++) {
      const yA = coilTop + (i / 3) * spanH;
      const yB = coilTop + ((i + 0.5) / 3) * spanH;
      drawCoilSeg(rightX, yA, leftX, yB, 5.2, false);
    }
    for (let i = 0; i < 3; i++) {
      const yA = coilTop + ((i + 0.5) / 3) * spanH;
      const yB = coilTop + ((i + 1.0) / 3) * spanH;
      drawCoilSeg(leftX, yA, rightX, yB, 5.8, true);
    }

    stamp(base, 23, 116);
    stamp(plate, 18, plateY);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return springpad_hi;
},
function(){
const domino_hi = (() => {
  // ドミノ牌　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1d1624"), outM: hex("#3d364d"),
    i0: hex("#575469"), i1: hex("#878ea8"), i2: hex("#bcc2d6"), i3: hex("#e4e8f2"), i4: hex("#f7f4e8"), w: hex("#fffdf2"),
    p0: hex("#171320"), p1: hex("#2e293d"), p2: hex("#595670")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render standing chunky ivory domino tile with beveled edges & thick shaded right/top sides!
  const tw = 96, th = 140;
  const tileBuf = new Uint32Array(tw * th);
  const occ = new Uint8Array(tw * th);

  const fx0 = 10, fy0 = 14, fw = 62, fh = 114;
  const depthX = 16, depthY = -8;

  // Thick extruded right & top sides (3D ivory domino thickness)
  for (let s = 16; s >= 0; s--) {
    const f = s / 16;
    const ox = Math.round(fx0 + depthX * f);
    const oy = Math.round(fy0 + depthY * f);
    for (let j = 0; j < fh; j++) {
      for (let i = 0; i < fw; i++) {
        // Rounded corners
        const cx0 = i < 6 ? 6 - i : i >= fw - 6 ? i - (fw - 7) : 0;
        const cy0 = j < 6 ? 6 - j : j >= fh - 6 ? j - (fh - 7) : 0;
        if (Math.hypot(cx0, cy0) > 6) continue;
        const x = ox + i, y = oy + j;
        if (x < 2 || x >= tw - 2 || y < 2 || y >= th - 2) continue;
        const idx = y * tw + x;
        occ[idx] = 1;
        if (s > 0) {
          // Shaded side thickness (top bright ivory, right cool gray-blue shadow)
          if (j < 6) tileBuf[idx] = f < 0.5 ? P.i3 : P.i2;
          else tileBuf[idx] = f < 0.35 ? P.i2 : f < 0.72 ? P.i1 : P.i0;
        } else {
          // Crisp glossy front ivory face
          const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.05;
          const u = i / fw, v = j / fh;
          let col = P.w;
          if (i < 4 || j < 4) col = P.w;
          else if (i >= fw - 4 || j >= fh - 4) col = P.i2;
          else if (u * 0.4 + v * 0.6 + dither > 0.72) col = P.i3;
          else if (u * 0.4 + v * 0.6 + dither > 0.42) col = P.i4;
          tileBuf[idx] = col;
        }
      }
    }
  }

  // Horizontal engraved divider groove across middle of front face
  const midY = fy0 + Math.floor(fh / 2);
  for (let i = fx0 + 6; i < fx0 + fw - 6; i++) {
    tileBuf[(midY - 2) * tw + i] = P.i2;
    tileBuf[(midY - 1) * tw + i] = P.i0;
    tileBuf[midY * tw + i] = P.p1;
    tileBuf[(midY + 1) * tw + i] = P.i1;
    tileBuf[(midY + 2) * tw + i] = P.w;
  }

  // Recessed glossy black pips (6-1? 16bit has 3-2 on top? Wait: 16bit has 2 cols x 3 rows = 6? Let's draw 5 on top or 6 on top and 2 on bottom!)
  // 16bit top has: (L,top),(R,top),(L,mid),(R,mid),(L,bot),(R,bot) = 6; bottom has (L,top),(R,bot) = 2! Exact classic 6-2 domino!
  const pips = [
    [fx0 + 18, fy0 + 14], [fx0 + 44, fy0 + 14],
    [fx0 + 18, fy0 + 30], [fx0 + 44, fy0 + 30],
    [fx0 + 18, fy0 + 46], [fx0 + 44, fy0 + 46],
    [fx0 + 18, fy0 + 74], [fx0 + 44, fy0 + 98]
  ];
  for (const [px, py] of pips) {
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.8) continue;
        const x = px + dx, y = py + dy;
        if (d > 5.4) tileBuf[y * tw + x] = dy < 0 ? P.i1 : P.w;
        else if (d > 4.2) tileBuf[y * tw + x] = P.p0;
        else if (dx > 0.5 && dy > 0.5 && d < 3.4) tileBuf[y * tw + x] = P.p2;
        else tileBuf[y * tw + x] = P.p1;
      }
    }
  }

  const sprite = new Uint32Array(tw * th);
  for (let j = 1; j < th - 1; j++) {
    for (let i = 1; i < tw - 1; i++) {
      const idx = j * tw + i;
      if (occ[idx]) { sprite[idx] = tileBuf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - tw] || occ[idx + tw]) {
        sprite[idx] = j > 110 || i > 72 ? P.outD : P.outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 68;
    const lean = pulse(t, 4, 22, 28, 46) - 0.19 * pulse(t, 46, 50, 51, 56);
    const ang = 0.21 * lean;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 94, pivY = 140;
    const sPivX = 72, sPivY = 128;

    for (let y = 8; y < size - 8; y++) {
      const dy = y - pivY;
      for (let x = 14; x < size - 10; x++) {
        const dx = x - pivX;
        const sx = Math.round(sPivX + ca * dx + sa * dy);
        const sy = Math.round(sPivY + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= tw || sy < 0 || sy >= th) continue;
        const col = sprite[sy * tw + sx];
        if (col) data[y * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return domino_hi;
},
function(){
const pokerchip_hi = (() => {
  // ポーカーチップ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#261221"), outM: hex("#57142b"),
    r0: hex("#5c0d26"), r1: hex("#87112f"), r2: hex("#bd1834"),
    r3: hex("#e82e42"), r4: hex("#ff666b"), r5: hex("#ffb0aa"),
    w0: hex("#8e91ab"), w1: hex("#bfc6dc"), w2: hex("#e3ecfa"), w3: hex("#fffdf5")
  };
  const redR = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5];
  const whiteR = [P.w0, P.w1, P.w2, P.w3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, rx = 63, ry = 46, thick = 18;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const spin = t * Math.PI / 32;
    const bob = Math.round(3.5 * Math.sin(spin * 2));
    const cy = 76 + bob;

    const outBuf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);

    // 1. Thick extruded vertical rim wall + tilted glossy elliptical top face!
    for (let y = cy - ry - 2; y <= cy + ry + thick + 2; y++) {
      for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        const dx = (x - cx) / rx;
        const dyTop = (y - cy) / ry;
        const dTop = Math.hypot(dx, dyTop);
        const dyBot = (y - (cy + thick)) / ry;
        const dBot = Math.hypot(dx, dyBot);
        const idx = y * size + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

        if (dTop <= 1.0) {
          occ[idx] = 1;
          const ang = Math.atan2(dyTop, dx);
          // 10 evenly spaced rotating white edge stripes around the outer collar
          let stripeAngle = ((ang - spin) % (Math.PI / 5) + Math.PI / 5) % (Math.PI / 5);
          const onStripe = dTop > 0.66 && dTop < 0.96 && stripeAngle < (Math.PI / 13.5);

          if (dTop > 0.64) {
            if (onStripe) {
              const val = clamp(0.76 - dyTop * 0.22 - dx * 0.16 + dither, 0, 1);
              outBuf[idx] = whiteR[clamp(Math.floor(val * (whiteR.length - 1)), 0, whiteR.length - 1)];
            } else {
              let val = 0.62 - dyTop * 0.24 - dx * 0.14 + dither;
              if (dTop > 0.93) val -= 0.16;
              outBuf[idx] = redR[clamp(Math.floor(val * (redR.length - 1)), 0, redR.length - 1)];
            }
          } else if (dTop > 0.58) {
            // Crisp recessed bevel ring framing center inlay (NO text!)
            outBuf[idx] = (dx + dyTop < 0) ? P.r1 : P.r4;
          } else {
            // Glossy sunken circular red clay center with delicate concentric lathe rings
            const ring = Math.sin(dTop * 28.0) * 0.04;
            let val = 0.44 - dyTop * 0.20 - dx * 0.18 + ring + dither;
            if (dx < -0.15 && dyTop < -0.15 && dTop < 0.48) val += 0.22;
            outBuf[idx] = redR[clamp(Math.floor(val * (redR.length - 1)), 0, redR.length - 1)];
          }
        } else if (dBot <= 1.0 && y > cy) {
          occ[idx] = 1;
          // Thick front cylindrical edge with wrapping rotating white stripes!
          const u = clamp(dx, -1, 1);
          const ang = Math.acos(u); // 0 (right) -> PI (left)
          let stripeAngle = ((ang - spin) % (Math.PI / 5) + Math.PI / 5) % (Math.PI / 5);
          const onStripe = stripeAngle < (Math.PI / 13.5);
          const depthT = clamp((y - (cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry)) / thick, 0, 1);

          if (onStripe) {
            let val = 0.58 - Math.abs(u) * 0.28 - depthT * 0.30 + dither;
            outBuf[idx] = whiteR[clamp(Math.floor(val * (whiteR.length - 1)), 0, whiteR.length - 1)];
          } else {
            let val = 0.32 - Math.abs(u) * 0.20 - depthT * 0.16 + dither;
            outBuf[idx] = redR[clamp(Math.floor(val * (redR.length - 1)), 0, redR.length - 1)];
          }
        }
      }
    }

    // Selective crisp outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { data[i] = outBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > cy + 28 ? P.outD : P.outM;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pokerchip_hi;
},
function(){
const shogipiece_hi = (() => {
  // 将棋の駒　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#26161b"), outM: hex("#522618"), outL: hex("#82421e"),
    w0: hex("#542818"), w1: hex("#803f1c"), w2: hex("#ad5d24"),
    w3: hex("#d48533"), w4: hex("#eead4c"), w5: hex("#ffd075"), w6: hex("#ffea9e"),
    ink0: hex("#1a1019"), ink1: hex("#331f24")
  };
  const woodR = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5, P.w6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render tapered pentagonal wooden shogi piece face + thick front base wall!
  const fw = 122, fh = 116;
  const faceBuf = new Uint32Array(fw * fh);
  const faceOcc = new Uint8Array(fw * fh);

  const poly = [[61, 8], [108, 34], [116, 108], [6, 108], [14, 34]];
  function inPoly(x, y) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  for (let j = 2; j < fh - 2; j++) {
    for (let i = 2; i < fw - 2; i++) {
      if (!inPoly(i, j)) continue;
      const idx = j * fw + i;
      faceOcc[idx] = 1;
      const u = (i - 6) / 110;
      const v = (j - 8) / 100;
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
      // Fine straight Japanese boxwood (tsuge) grain
      const grain = Math.sin(i * 0.36 + Math.sin(j * 0.04) * 1.4) * 0.055 + (hash2(i, j >> 3) - 0.5) * 0.05;
      let val = 0.78 - u * 0.18 - v * 0.14 + grain + dither;
      // Crisp bevel sheen along top-left & front bottom edge
      if (j > 99) val = 0.88 - u * 0.12;
      else if (j > 103) val = 0.52;
      if (i < 16 && v > 0.25) val += 0.10;
      faceBuf[idx] = woodR[clamp(Math.floor(val * (woodR.length - 1)), 0, woodR.length - 1)];
    }
  }

  // Crisp brush-calligraphy kanji 「王」 carved & inked cleanly in the center!
  function drawBrush(ax, ay, bx, by, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      // Slight elegant calligraphic flare at stroke ends
      const r = thick * (0.86 + 0.32 * Math.pow(Math.abs(f - 0.5) * 2, 2));
      const cx0 = ax + (bx - ax) * f, cy0 = ay + (by - ay) * f;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const x = Math.round(cx0 + dx), y = Math.round(cy0 + dy);
            if (x >= 0 && x < fw && y >= 0 && y < fh) {
              faceBuf[y * fw + x] = (dx < 0 && dy < 0) ? P.ink0 : P.ink1;
            }
          }
        }
      }
    }
  }
  drawBrush(42, 42, 80, 39, 3.6); // Top horizontal stroke
  drawBrush(45, 62, 77, 60, 3.4); // Middle horizontal stroke
  drawBrush(35, 86, 87, 83, 4.0); // Wide bottom horizontal stroke
  drawBrush(61, 41, 61, 84, 3.9); // Strong central vertical stroke

  const faceSprite = new Uint32Array(fw * fh);
  for (let j = 1; j < fh - 1; j++) {
    for (let i = 1; i < fw - 1; i++) {
      const idx = j * fw + i;
      if (faceOcc[idx]) { faceSprite[idx] = faceBuf[idx]; continue; }
      if (faceOcc[idx - 1] || faceOcc[idx + 1] || faceOcc[idx - fw] || faceOcc[idx + fw]) {
        faceSprite[idx] = j > 95 ? P.outD : j < 28 ? P.outL : P.outM;
      }
    }
  }

  // Thick front wooden heel edge
  const bw = 114, bh = 28;
  const sideBuf = new Uint32Array(bw * bh);
  for (let j = 0; j < bh; j++) {
    for (let i = 0; i < bw; i++) {
      if (i < 2 || i >= bw - 2 || j < 2 || j >= bh - 2) { sideBuf[j * bw + i] = P.outD; continue; }
      const u = i / bw, v = j / bh;
      const grain = Math.sin(i * 0.28) * 0.06;
      const val = clamp(0.46 - u * 0.20 - v * 0.28 + grain, 0, 1);
      sideBuf[j * bw + i] = woodR[clamp(Math.floor(val * (woodR.length - 1)), 0, woodR.length - 1)];
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const raise = pulse(t, 3, 14, 18, 23);
    const slide = pulse(t, 12, 21, 34, 53);
    const flick = pulse(t, 23, 25, 26, 30);

    const dy = -Math.round(14 * slide);
    const sideH = Math.round(bh * (1.0 + raise * 0.55));
    const sideY = 140 - sideH + dy;

    // 1. Thick wooden front thickness heel
    for (let j = 0; j < sideH; j++) {
      const sj = Math.min(bh - 1, Math.floor(j * bh / sideH));
      const ty = sideY + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < bw; i++) {
        const col = sideBuf[sj * bw + i];
        if (col) data[ty * size + 25 + i] = col;
      }
    }

    // 2. Pentagonal top face slightly foreshortening as piece tips up and snaps down!
    const faceSy = 1.0 - raise * 0.14 - flick * 0.025;
    const faceH = Math.round(fh * faceSy);
    const faceTop = sideY + 12 - faceH;
    for (let j = 0; j < faceH; j++) {
      const sj = Math.min(fh - 1, Math.floor(j * fh / faceH));
      const ty = faceTop + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < fw; i++) {
        const col = faceSprite[sj * fw + i];
        if (col) data[ty * size + 21 + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shogipiece_hi;
},
function(){
const dart_hi = (() => {
  // ダーツの矢　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1e1526"), outM: hex("#3b354d"),
    s0: hex("#32354f"), s1: hex("#576385"), s2: hex("#899ec2"), s3: hex("#c4d8f2"), s4: hex("#eef7ff"), w: hex("#ffffff"),
    r0: hex("#591124"), r1: hex("#91142c"), r2: hex("#cf2135"), r3: hex("#fa4b52"), r4: hex("#ff9994"),
    g0: hex("#b87c20"), g1: hex("#ffe085")
  };
  const silverR = [P.s0, P.s1, P.s2, P.s3, P.s4, P.w];
  const redR = [P.r0, P.r1, P.r2, P.r3, P.r4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Diagonal dart axis pointing cleanly upper-right (angle = -PI/4)
  // Coordinates along dart axis u (0 = center, + = upper-right steel tip, - = lower-left red flights)
  const cx = 82, cy = 82;
  const invS = 1 / Math.SQRT2;

  function drawDart(shiftX, shiftY, twist) {
    const outBuf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);

    // 1. Cross-shaped large glossy red flights spinning around the shaft axis
    const fSpread = 24 * Math.cos(twist);
    const fEdge = 24 * Math.sin(twist);

    for (let y = 14; y < size - 14; y++) {
      for (let x = 14; x < size - 14; x++) {
        const dx = x - (cx + shiftX);
        const dy = y - (cy + shiftY);
        const u = (dx - dy) * invS; // along dart shaft (+ = upper-right tip)
        const v = (dx + dy) * invS; // perpendicular across shaft
        const idx = y * size + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

        // A. Steel needle point (u: 24..68)
        if (u >= 24 && u <= 69) {
          const t = (u - 24) / 45;
          const r = 3.2 * (1 - t) + 0.5;
          if (Math.abs(v) <= r) {
            occ[idx] = 1;
            const n = v / Math.max(0.5, r);
            const val = clamp(0.68 - 0.42 * n + dither, 0, 1);
            outBuf[idx] = silverR[clamp(Math.floor(val * (silverR.length - 1)), 0, silverR.length - 1)];
            continue;
          }
        }
        // B. Heavy knurled silver barrel grip (u: -14..24)
        if (u >= -14 && u <= 24) {
          const t = (u + 14) / 38;
          const profile = 4.6 + Math.sin(t * Math.PI) * 5.2;
          if (Math.abs(v) <= profile) {
            occ[idx] = 1;
            const n = v / profile;
            const groove = (t > 0.16 && t < 0.84 && (Math.round(u) % 5 === 0)) ? -0.28 : 0;
            // Subtle warm gold trim rings
            if (Math.abs(u - 15) < 1.5 || Math.abs(u + 6) < 1.5) {
              outBuf[idx] = n < 0 ? P.g1 : P.g0;
            } else {
              let val = 0.60 - 0.40 * n + groove + dither;
              if (n > -0.68 && n < -0.25 && groove === 0) val += 0.30;
              outBuf[idx] = silverR[clamp(Math.floor(val * (silverR.length - 1)), 0, silverR.length - 1)];
            }
            continue;
          }
        }
        // C. Slim shaft stem joining barrel to red flights (u: -38..-14)
        if (u >= -38 && u < -14 && Math.abs(v) <= 3.6) {
          occ[idx] = 1;
          outBuf[idx] = v < -0.5 ? P.s4 : v < 1.5 ? P.s2 : P.s1;
          continue;
        }
        // D. Cross-intersecting red dart flights (u: -64..-26)
        if (u >= -64 && u <= -24) {
          const t = (u + 64) / 40; // 0 = rear tail, 1 = front taper
          const maxSpan = Math.sin(Math.pow(clamp(t, 0, 1), 0.72) * Math.PI) * 1.15;
          const w1 = Math.max(2.0, Math.abs(fSpread) * maxSpan);
          const w2 = Math.max(2.0, Math.abs(fEdge) * maxSpan);

          // Main broad red fin plane
          if (Math.abs(v) <= w1 && t > 0.04 && t < 0.98) {
            occ[idx] = 1;
            const vn = v / Math.max(1, w1);
            let val = 0.56 - vn * 0.28 + (t > 0.72 ? 0.14 : 0) + dither;
            if (Math.abs(vn) > 0.85) val -= 0.16;
            if (vn > -0.65 && vn < -0.25 && t > 0.25 && t < 0.65) val += 0.24;
            outBuf[idx] = redR[clamp(Math.floor(val * (redR.length - 1)), 0, redR.length - 1)];
          } else if (Math.abs(v) <= w2 && t > 0.04 && t < 0.98) {
            // Perpendicular fin showing edge perspective when dart twists!
            occ[idx] = 1;
            outBuf[idx] = v < 0 ? P.r2 : P.r0;
          }
          // Thin silver center collar spine inside flights
          if (Math.abs(v) <= 2.4 && u >= -58) {
            occ[idx] = 1;
            outBuf[idx] = v < 0 ? P.s3 : P.s1;
          }
        }
      }
    }

    // Selective crisp outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { data[i] = outBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : P.outM;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const fly = pulse(t, 9, 16, 23, 42);
    const shift = Math.round(10 * fly);
    const twist = pulse(t, 2, 14, 18, 31) * 1.15;
    drawDart(shift, -shift, twist);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dart_hi;
},
function(){
const poolball_hi = (() => {
  // ビリヤード球　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#110d1a"),
    k0: hex("#181524"), k1: hex("#28273d"), k2: hex("#3d3e59"),
    k3: hex("#5a6080"), k4: hex("#8792b5"), k5: hex("#c7cee3"),
    w0: hex("#b8bed6"), w1: hex("#e4eaf7"), w2: hex("#fffef8"), w: hex("#ffffff")
  };
  const ramp = [P.k0, P.k1, P.k2, P.k3, P.k4, P.k5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render obsidian ball base & fixed studio reflection highlight once (~1ms init, ~0.25ms/frame!)
  const R = 59;
  const bw = (R + 3) * 2 + 1;
  const bc = R + 3;
  const ballBuf = new Uint32Array(bw * bw);
  const glossMask = new Uint8Array(bw * bw); // 1 = pure white, 2 = soft pale white

  for (let j = 0; j < bw; j++) {
    for (let i = 0; i < bw; i++) {
      const dx = (i - bc) / R;
      const dy = (j - bc) / R;
      const d = Math.hypot(dx, dy);
      if (d > 1 + 2.4 / R) continue;
      const idx = j * bw + i;
      if (d > 1.0) { ballBuf[idx] = P.outD; continue; }

      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
      const diff = clamp(dx * -0.46 + dy * -0.56 + nz * 0.69, 0, 1);
      const hLen = Math.hypot(-0.34, -0.48, 0.81);
      const ndh = clamp((dx * -0.34 + dy * -0.48 + nz * 0.81) / hLen, 0, 1);
      const spec = Math.pow(ndh, 24);
      const rim = (d > 0.78 && dy > 0.45) ? 0.22 * ((d - 0.78) / 0.22) : 0;
      const val = 0.06 + Math.pow(diff, 1.55) * 0.64 + rim + dither;
      let col = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      if (Math.hypot(dx - 0.44, dy - 0.56) < 0.09 && d > 0.65 && d < 0.88) col = P.k4;
      ballBuf[idx] = col;

      if (spec > 0.74 || Math.hypot(dx + 0.48, dy + 0.14) < 0.055) glossMask[idx] = 1;
      else if (spec > 0.56) glossMask[idx] = 2;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const roll = pulse(t, 3, 28, 37, 65);
    const cx = 74 + Math.round(16 * roll);
    const cy = 82;
    const ox = cx - bc, oy = cy - bc;

    // 1. Blit pre-rendered glossy black ball
    for (let j = 0; j < bw; j++) {
      const dRow = (oy + j) * size + ox;
      const sRow = j * bw;
      for (let i = 0; i < bw; i++) {
        const col = ballBuf[sRow + i];
        if (col) data[dRow + i] = col;
      }
    }

    // 2. Rolling foreshortened white circle + numeral "8"
    const spotShiftX = Math.round(24 * roll) - 6;
    const spotCx = cx + spotShiftX;
    const spotCy = cy + 4;
    const spotRot = 0.42 * roll;
    const ca = Math.cos(spotRot), sa = Math.sin(spotRot);
    const sq = 1.0 - 0.14 * Math.abs(spotShiftX / 24);
    const rMax = R * 0.94;
    const rMax2 = rMax * rMax;

    for (let dy = -27; dy <= 27; dy++) {
      const wy = spotCy + dy;
      const dby = wy - cy;
      const row = wy * size;
      for (let dx = -27; dx <= 27; dx++) {
        const wx = spotCx + dx;
        const dbx = wx - cx;
        if (dbx * dbx + dby * dby > rMax2) continue;
        const bx = dx / (27 * sq), by = dy / 27;
        const bd2 = bx * bx + by * by;
        if (bd2 >= 1.0) continue;
        let col = bd2 > 0.77 ? P.w0 : (bx + by > 0.42 ? P.w1 : P.w2);
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const t1x = lx / 8.0, t1y = (ly + 6.8) / 7.2;
        const t2x = lx / 9.4, t2y = (ly - 6.8) / 8.0;
        const d1 = t1x * t1x + t1y * t1y;
        const d2 = t2x * t2x + t2y * t2y;
        if ((d1 >= 0.16 && d1 <= 1.0) || (d2 >= 0.16 && d2 <= 1.0)) col = P.outD;
        data[row + wx] = col;
      }
    }

    // 3. Re-stamp fixed overhead studio reflection highlight so "8" passes cleanly beneath it!
    for (let j = 0; j < 46; j++) {
      const dRow = (oy + j) * size + ox;
      const sRow = j * bw;
      for (let i = 0; i < 64; i++) {
        const m = glossMask[sRow + i];
        if (m) data[dRow + i] = m === 1 ? P.w : P.w1;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return poolball_hi;
}
]);
