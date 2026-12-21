window.pixelBatch("2501-mono",[
function(){
const greatsword_mono = (() => {
  // 大剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const sheenMask = new Uint8Array(size * size);
  const uMap = new Int8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ; // -78 pommel .. +78 tip
      const v = (x - CX) * SQ + (y - CY) * SQ; // - upper-left(lit) .. + lower-right(shade)
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];
      uMap[idx] = clamp(Math.round(u), -127, 127);

      // Blade: u from -22 to 76
      let bw = 0;
      if (u >= -22 && u <= 76) {
        if (u < 54) bw = 12.2 - (u + 22) * 0.015;
        else bw = 11.0 * clamp(1 - (u - 54) / 22, 0, 1);
        if (av <= bw + 0.3) {
          const rim = av > bw - 2.3;
          if (rim) { base[idx] = 2; continue; }
          // Ricasso collar near guard
          if (u < -15) {
            base[idx] = (u < -20 || av < 2.2) ? 2 : (bth < (v < 0 ? 3 : 8.5) ? 2 : 1);
            continue;
          }
          // Clean recessed fuller channel from u=-15 to u=43
          const fEnd = 43;
          const fw = u < fEnd ? 3.0 * clamp((fEnd - u) / 14, 0.3, 1) : 0;
          if (fw > 0.6 && av <= fw) {
            if (Math.abs(av - fw) < 0.85 || (u > fEnd - 1.2)) base[idx] = 2;
            else base[idx] = v < -0.2 ? 2 : 1; // dark top inner wall, crisp white lower wall
            continue;
          }
          // Ridge line toward tip
          if (u >= fEnd && av < 0.85) { base[idx] = 2; continue; }
          // Lit facet (-v) vs shaded facet (+v)
          if (v < 0) {
            const bevel = bw - av;
            base[idx] = bevel < 3.6 ? 1 : (bth < (1.2 + (bevel / bw) * 2.2) ? 2 : 1);
          } else {
            const bevel = bw - av;
            if (bevel < 2.5) base[idx] = bth < 1.8 ? 2 : 1;
            else if (bevel < 3.9) base[idx] = 2;
            else base[idx] = bth < 8.4 ? 2 : 1;
          }
          sheenMask[idx] = 1;
          uMap[idx] = clamp(Math.round(u), -127, 127);
          continue;
        }
      }

      // Gold Crossguard: u around -25, v from -32 to +32
      const gu = u + 25;
      if (av <= 33) {
        const ghw = 4.6 + (av > 24 ? (av - 24) * 0.48 : 0) + (av < 8 ? (8 - av) * 0.45 : 0);
        const endCap = Math.hypot(gu, av - 29.5) < 6.4;
        if (Math.abs(gu) <= ghw || endCap) {
          const edge = endCap
            ? Math.hypot(gu, av - 29.5) > 4.2
            : (Math.abs(gu) > ghw - 2.1 || (av > 31.0));
          if (edge) { base[idx] = 2; continue; }
          // Center collar ridge / quatrefoil diamond
          const dm = Math.abs(gu) + av * 0.65;
          if (av < 8.5 && Math.abs(dm - 6.8) < 1.0) { base[idx] = 2; continue; }
          if (Math.abs(gu) < 0.9 && av > 7 && av < 24) { base[idx] = 2; continue; }
          const gLit = gu > 0.6 ? (v < 0 ? 1.0 : 3.0) : (v < 0 ? 6.5 : 10.5);
          base[idx] = bth < gLit ? 2 : 1;
          continue;
        }
      }

      // Long dark leather grip: u from -66 to -27
      if (u >= -66 && u <= -27) {
        const ghw = 5.4 - Math.sin(((u + 66) / 39) * Math.PI) * 0.6;
        if (av <= ghw) {
          if (av > ghw - 2.0) { base[idx] = 2; continue; }
          // Diagonal cross-wrap leather cord grooves
          const w1 = ((u + v * 1.15) % 8 + 8) % 8;
          const w2 = ((u - v * 1.15) % 8 + 8) % 8;
          if (w1 < 1.35 || w2 < 1.35) { base[idx] = 2; continue; }
          const d = v < -1.0 ? 5.2 : (v < 1.4 ? 8.8 : 12.2);
          base[idx] = bth < d ? 2 : 1;
          continue;
        }
      }

      // Heavy faceted gold pommel: u centered at -70
      const pd = Math.hypot((u + 70) * 1.05, v * 0.95);
      if (pd <= 10.5) {
        if (pd > 8.1) { base[idx] = 2; continue; }
        const inner = Math.hypot((u + 70) * 1.1, v);
        if (Math.abs(inner - 4.4) < 0.9) { base[idx] = 2; continue; }
        const lit = (u + 70) * -0.5 + v * 0.8;
        base[idx] = (lit < -2.2) ? 1 : (bth < clamp(lit * 1.6 + 5.5, 1, 13) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK);
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 3.0);
    const sheenOn = t >= 4 && t <= 34;
    const sheenU = -20 + ((t - 4) / 30) * 102;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (!v) continue;
        if (v === 2) {
          if (sheenOn && sheenMask[sOff + x]) {
            const du = Math.abs(uMap[sOff + x] - sheenU);
            if (du < 7.0 || (du < 10.5 && ((x + y) & 1))) { data[rOff + x] = WHITE; continue; }
          }
          data[rOff + x] = BLACK;
        } else {
          data[rOff + x] = WHITE;
        }
      }
    }
    // Showcase sparkle at tip (also visible around frame 30; keep clean f0 glint near fuller)
    if (t >= 26 && t <= 34) {
      const r = Math.max(0, 6 - Math.abs(t - 30) * 2);
      if (r >= 2) sparkle(128, 28 + dy, r);
    } else if (t <= 3) {
      sparkle(114, 42 + dy, 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return greatsword_mono;
},
function(){
const scimitar_mono = (() => {
  // シミター　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Spine curve of boldly sweeping scimitar blade (base 50,98 -> sharp curved tip 124,18)
  const spine = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const x = (1-k)*(1-k)*50 + 2*(1-k)*k*112 + k*k*124;
    const y = (1-k)*(1-k)*98 + 2*(1-k)*k*86 + k*k*18;
    const w = k < 0.72
      ? 6.2 + Math.sin(clamp(k / 0.72, 0, 1) * Math.PI * 0.85) * 8.2
      : 10.6 * clamp(1 - (k - 0.72) / 0.28, 0, 1) + 0.5;
    spine.push([x, y, w]);
  }
  const bow = [];
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    bow.push([
      (1-k)*(1-k)*49 + 2*(1-k)*k*14 + k*k*26,
      (1-k)*(1-k)*89 + 2*(1-k)*k*82 + k*k*120
    ]);
  }

  const base = new Uint8Array(size * size);

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Curved blade (fast bounding guard)
      if (x > 40 && x < 136 && y > 14 && y < 112) {
        let bestD = 999, bestK = 0, bestW = 1, bestSide = 0;
        for (let i = 0; i < spine.length - 1; i++) {
          const a = spine[i], b = spine[i + 1];
          if (x < Math.min(a[0], b[0]) - 18 || x > Math.max(a[0], b[0]) + 18) continue;
          if (y < Math.min(a[1], b[1]) - 18 || y > Math.max(a[1], b[1]) + 18) continue;
          const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (res.d < bestD) {
            bestD = res.d;
            bestK = (i + res.t) / (spine.length - 1);
            bestW = a[2] + (b[2] - a[2]) * res.t;
            const tx = b[0] - a[0], ty = b[1] - a[1];
            bestSide = (x - a[0]) * (-ty) + (y - a[1]) * tx;
          }
        }
        if (bestD <= bestW) {
          const edgeDist = bestW - bestD;
          if (edgeDist < 2.2) { base[idx] = 2; continue; }
          if (bestSide < 0) {
            // Convex outer honed cutting edge (bright silver belly)
            if (edgeDist < 6.0) base[idx] = 1;
            else if (edgeDist < 7.3) base[idx] = 2;
            else base[idx] = bth < (6.5 + bestK * 2.0) ? 2 : 1;
          } else {
            // Concave inner spine/back bevel
            if (bestD < 1.8 && bestK < 0.72) base[idx] = bth < 3.0 ? 2 : 1;
            else base[idx] = bth < (2.4 + bestD * 0.45) ? 2 : 1;
          }
          continue;
        }
      }

      // Red cord-wrapped grip
      if (x < 60 && y > 92 && y < 132) {
        const gRes = distSeg(x, y, 50, 102, 28, 124);
        if (gRes.d < 6.5) {
          if (gRes.d > 4.2) { base[idx] = 2; continue; }
          if (((gRes.t * 8.0) % 1) < 0.24) { base[idx] = 2; continue; }
          const side = (x - 40) + (y - 112);
          base[idx] = bth < (side < 0 ? 5.2 : 11.2) ? 2 : 1;
          continue;
        }
      }

      // Ornate gold knuckle-bow
      if (x < 56 && y > 76 && y < 126) {
        let bd = 999;
        for (let i = 0; i < bow.length - 1; i++) {
          const res = distSeg(x, y, bow[i][0], bow[i][1], bow[i + 1][0], bow[i + 1][1]);
          if (res.d < bd) bd = res.d;
        }
        if (bd < 4.5) {
          if (bd > 2.3) { base[idx] = 2; continue; }
          base[idx] = bth < (y < 96 ? 1.8 : 5.5) ? 2 : 1;
          continue;
        }
      }

      // Sculpted gold crossguard & finial spheres
      if (x > 34 && x < 72 && y > 76 && y < 124) {
        const gd = distSeg(x, y, 42, 86, 62, 114);
        if (gd.d < 6.2 - gd.t * 0.5) {
          if (gd.d > 3.9 - gd.t * 0.5) { base[idx] = 2; continue; }
          base[idx] = bth < (gd.t * 4.5) ? 2 : 1;
          continue;
        }
        const df1 = Math.hypot(x - 40, y - 84);
        const df2 = Math.hypot(x - 63, y - 115);
        if (df1 < 5.6 || df2 < 5.6) {
          const dd = Math.min(df1, df2);
          if (dd > 3.5) { base[idx] = 2; continue; }
          base[idx] = dd < 1.8 ? 1 : (bth < 4.5 ? 2 : 1);
          continue;
        }
      }

      // Round gold pommel
      const pd = Math.hypot(x - 25, y - 127);
      if (pd < 9.4) {
        if (pd > 7.0) { base[idx] = 2; continue; }
        const lit = (x - 22) * 0.55 + (y - 124) * 0.75;
        base[idx] = lit < -1.5 ? 1 : (bth < clamp(lit * 1.4 + 4.8, 0, 12) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 42, PY = 112;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = -0.08 * pulse(t, 4, 18, 24, 38);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const gx = (1-k)*(1-k)*58 + 2*(1-k)*k*119 + k*k*123;
      const gy = (1-k)*(1-k)*101 + 2*(1-k)*k*89 + k*k*20;
      const rx = Math.round(c * (gx - PX) - s * (gy - PY) + PX);
      const ry = Math.round(s * (gx - PX) + c * (gy - PY) + PY);
      sparkle(rx, ry, k > 0.78 ? 5 : 3);
    } else if (t <= 4) {
      sparkle(117, 36, 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scimitar_mono;
},
function(){
const claymore_mono = (() => {
  // クレイモア　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const uMap = new Int8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];
      uMap[idx] = clamp(Math.round(u), -127, 127);

      // Slender double-edged silver blade (u: -22..76)
      if (u >= -22 && u <= 76) {
        const bw = u < 56 ? 8.0 - (u + 22) * 0.012 : 7.0 * clamp(1 - (u - 56) / 20, 0, 1);
        if (av <= bw + 0.2) {
          if (av > bw - 2.1) { base[idx] = 2; continue; }
          if (av < 0.75 && u < 68) { base[idx] = 2; continue; } // sharp median ridge
          if (v < 0) {
            base[idx] = (bw - av) < 3.0 ? 3 : (bth < 1.8 ? 2 : 3);
          } else {
            const bev = bw - av;
            base[idx] = bev < 2.2 ? (bth < 2.0 ? 2 : 4) : (bth < 8.6 ? 2 : 4);
          }
          continue;
        }
      }

      // Iconic V-shaped upturned black iron quillons with quatrefoil clover terminals!
      const vOff = av;
      const quTarget = -25 + vOff * 0.68; // sweeps sharply up toward blade!
      if (vOff <= 32 && Math.abs(u - quTarget) < (vOff < 8 ? 5.6 : 3.9)) {
        const hw = vOff < 8 ? 5.6 : 3.9;
        const dd = Math.abs(u - quTarget);
        if (dd > hw - 1.9) { base[idx] = 2; continue; }
        // Crisp bright white top-left bevel edge on black iron so it reads distinctly!
        const lit = (u - quTarget) > 0.6 ? 2.0 : 10.5;
        base[idx] = bth < lit ? 2 : 1;
        continue;
      }
      // Quatrefoil rings at both quillon tips (v = +-33, u = -2)
      const qdx = u - (-2), qdy = av - 33.5;
      const qRing = Math.hypot(qdx, qdy);
      const q1 = Math.hypot(qdx - 4.4, qdy - 4.4);
      const q2 = Math.hypot(qdx + 4.4, qdy - 4.4);
      const q3 = Math.hypot(qdx - 4.4, qdy + 4.4);
      const q4 = Math.hypot(qdx + 4.4, qdy + 4.4);
      if (qRing < 6.4 || q1 < 4.1 || q2 < 4.1 || q3 < 4.1 || q4 < 4.1) {
        if (q1 < 1.8 || q2 < 1.8 || q3 < 1.8 || q4 < 1.8) continue; // open clover holes!
        const outer = qRing < 6.4 && q1 > 3.6 && q2 > 3.6 && q3 > 3.6 && q4 > 3.6;
        if (q1 > 2.6 || q2 > 2.6 || q3 > 2.6 || q4 > 2.6) {
          if (outer && qRing < 4.5) { base[idx] = bth < 5.5 ? 2 : 1; continue; }
          base[idx] = 2;
        } else base[idx] = bth < 7.0 ? 2 : 1;
        continue;
      }

      // Center langet diamond down ricasso
      if (u >= -26 && u <= -12 && av <= 4.5 * (1 - Math.abs(u + 19) / 8.5)) {
        base[idx] = av > 2.4 ? 2 : (bth < 4.0 ? 2 : 1);
        continue;
      }

      // Long dark leather-wrapped grip (-66..-28)
      if (u >= -66 && u <= -28) {
        const ghw = 4.6 - Math.sin(((u + 66) / 38) * Math.PI) * 0.5;
        if (av <= ghw) {
          if (av > ghw - 1.9) { base[idx] = 2; continue; }
          const wrap = ((u + v * 0.9) % 7 + 7) % 7;
          if (wrap < 1.3) { base[idx] = 2; continue; }
          base[idx] = bth < (v < 0 ? 5.0 : 11.2) ? 2 : 1;
          continue;
        }
      }

      // Iron wheel pommel (-71)
      const pd = Math.hypot(u + 71, v);
      if (pd < 9.5) {
        if (pd > 7.2) { base[idx] = 2; continue; }
        if (pd < 3.6) { base[idx] = pd > 2.0 ? 2 : 1; continue; }
        base[idx] = bth < (v < 0 ? 4.2 : 10.2) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  const PX = 44, PY = 112;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.06 * Math.sin(t * Math.PI / 24);
    const c = Math.cos(ang), s = Math.sin(ang);
    const sheenOn = t >= 8 && t <= 34;
    const sheenU = -18 + ((t - 8) / 26) * 98;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const sIdx = sy * size + sx;
        const v = base[sIdx];
        if (!v) continue;
        if (v === 2) data[rOff + x] = BLACK;
        else if (v === 1) data[rOff + x] = WHITE;
        else {
          const du = sheenOn ? Math.abs(uMap[sIdx] - sheenU) : 99;
          if (du < 6.5) data[rOff + x] = WHITE;
          else data[rOff + x] = v === 3 ? WHITE : (bayer[sy & 3][sx & 3] < 8.5 ? BLACK : WHITE);
        }
      }
    }
    if (t >= 26 && t <= 36) sparkle(128, 28, Math.max(2, 6 - Math.abs(t - 31)));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return claymore_mono;
},
function(){
const broadsword_mono = (() => {
  // ブロードソード　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const diagMap = new Int8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];
      diagMap[idx] = clamp(Math.round(u + v * 0.35), -127, 127);

      // Standard-width steel blade (u: -22..72)
      if (u >= -22 && u <= 72) {
        const bw = u < 48 ? 11.4 - (u + 22) * 0.015 : 10.3 * clamp(1 - (u - 48) / 24, 0, 1);
        if (av <= bw + 0.2) {
          if (av > bw - 2.2) { base[idx] = 2; continue; }
          // Clean central fuller channel
          if (u > -16 && u < 38 && av < 2.9) {
            if (av > 1.8) { base[idx] = 2; continue; }
            base[idx] = bth < (v < 0 ? 10.2 : 3.5) ? 2 : 1;
            continue;
          }
          if (u >= 38 && av < 0.85) { base[idx] = 2; continue; }
          if (v < 0) {
            base[idx] = (bw - av) < 3.4 ? 3 : (bth < 1.8 ? 2 : 3);
          } else {
            const bev = bw - av;
            base[idx] = bev < 2.6 ? (bth < 2.2 ? 2 : 4) : (bev < 3.8 ? 2 : (bth < 8.4 ? 2 : 4));
          }
          continue;
        }
      }

      // Straight brass crossguard with flared ends
      if (av <= 28.5) {
        const gu = u + 24;
        const ghw = 4.8 + (av > 19 ? (av - 19) * 0.32 : 0);
        if (Math.abs(gu) <= ghw) {
          if (Math.abs(gu) > ghw - 2.0 || av > 26.4) { base[idx] = 2; continue; }
          if (av < 6.5 && Math.abs(gu) < 2.8) { base[idx] = bth < 2.0 ? 2 : 1; continue; }
          const d = gu > 0 ? (v < 0 ? 1.2 : 3.2) : (v < 0 ? 6.2 : 9.8);
          base[idx] = bth < d ? 2 : 1;
          continue;
        }
      }

      // Blue cloth-wrapped grip (-60..-27)
      if (u >= -60 && u <= -27) {
        const ghw = 5.4;
        if (av <= ghw) {
          if (av > ghw - 2.0) { base[idx] = 2; continue; }
          const band = ((u + v * 0.85) % 6.5 + 6.5) % 6.5;
          if (band < 1.2) { base[idx] = 2; continue; }
          // Woven cloth dither tone
          const d = v < -1.0 ? 4.2 : (v < 1.6 ? 7.2 : 11.2);
          base[idx] = bth < d ? 2 : 1;
          continue;
        }
      }

      // Round brass pommel (-66)
      const pd = Math.hypot(u + 66, v);
      if (pd < 10.2) {
        if (pd > 7.8) { base[idx] = 2; continue; }
        const lit = (u + 66) * -0.45 + v * 0.82;
        if (Math.hypot(u + 64, v + 3.0) < 2.3) { base[idx] = 1; continue; }
        base[idx] = bth < clamp(lit * 1.45 + 5.2, 0.5, 12.5) ? 2 : 1;
      }
    }
  }

  const PX = 45, PY = 109;

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const ang = 0.05 * Math.sin(t * Math.PI / 22);
    const c = Math.cos(ang), s = Math.sin(ang);
    const sheenOn = t >= 6 && t <= 28;
    const sheenPos = -18 + ((t - 6) / 22) * 96;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const sIdx = sy * size + sx;
        const v = base[sIdx];
        if (!v) continue;
        if (v === 2) data[rOff + x] = BLACK;
        else if (v === 1) data[rOff + x] = WHITE;
        else {
          const dd = sheenOn ? Math.abs(diagMap[sIdx] - sheenPos) : 99;
          if (dd < 6.8) data[rOff + x] = WHITE;
          else if (dd < 9.5 && v === 4) data[rOff + x] = ((x + y) & 1) ? WHITE : BLACK;
          else data[rOff + x] = v === 3 ? WHITE : (bayer[sy & 3][sx & 3] < 8.4 ? BLACK : WHITE);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return broadsword_mono;
},
function(){
const holysword_mono = (() => {
  // 聖剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);
  const uMap = new Int8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];
      uMap[idx] = clamp(Math.round(u), -127, 127);

      // Radiant silver-white blade (u: -22..76)
      if (u >= -22 && u <= 76) {
        const bw = u < 52 ? 10.6 - (u + 22) * 0.01 : 10.0 * clamp(1 - (u - 52) / 24, 0, 1);
        if (av <= bw + 0.2) {
          if (av > bw - 2.2) { base[idx] = 2; continue; }
          // Engraved central bright spine ridge & subtle holy chevron lines
          if (av < 0.85) { base[idx] = 2; continue; }
          if (u < 16 && u > -14 && Math.abs((u + 22) % 9 - 4.5) < 0.7 && av < 3.6) { base[idx] = 2; continue; }
          if (v < 0) {
            base[idx] = (bw - av) < 4.0 ? 3 : (bth < 1.2 ? 2 : 3);
          } else {
            const bev = bw - av;
            base[idx] = bev < 3.0 ? (bth < 1.5 ? 2 : 4) : (bev < 4.4 ? 2 : (bth < 6.4 ? 2 : 4));
          }
          continue;
        }
      }

      // Swept gold winged crossguard (3 layered wing feathers curving forward toward blade!)
      const gu = u + 24;
      if (av >= 5.5 && av <= 38) {
        const wn = clamp((av - 5.5) / 32.5, 0, 1);
        const wingSweep = Math.pow(wn, 0.78) * 19.5;
        const wh = 6.8 * (1 - wn * 0.68) + (av < 14 ? 1.5 : 0);
        const du = gu - wingSweep;
        if (Math.abs(du) <= wh) {
          if (Math.abs(du) > wh - 2.0 || av > 36.2) { base[idx] = 2; continue; }
          if (av > 11 && ((Math.round(av) % 7 === 0) && du < 1.2)) { base[idx] = 2; continue; }
          const d = du > 0.4 ? (v < 0 ? 0.5 : 2.6) : (v < 0 ? 5.2 : 9.4);
          base[idx] = bth < d ? 2 : 1;
          continue;
        }
      }

      // Center diamond gold bezel holding faceted blue gem!
      const cdm = Math.abs(gu) * 0.88 + av * 0.92;
      if (cdm <= 12.2) {
        if (cdm > 9.6) { base[idx] = 2; continue; }
        if (cdm > 6.6) {
          base[idx] = bth < (gu > 0 ? 1.5 : 6.0) ? 2 : 1;
          continue;
        }
        // Faceted glowing blue gem (code 5 for subtle pulse)
        base[idx] = (Math.abs(gu) < 2.2 && Math.abs(v) < 2.2) ? 1 : (bth < (v < 0 ? 4.5 : 9.5) ? 2 : 5);
        continue;
      }

      // White cord-wrapped grip (-60..-32)
      if (u >= -60 && u <= -32) {
        const ghw = 5.0;
        if (av <= ghw) {
          if (av > ghw - 1.9) { base[idx] = 2; continue; }
          const wrap = ((u + v * 0.9) % 7 + 7) % 7;
          if (wrap < 1.2) { base[idx] = 2; continue; }
          base[idx] = bth < (v < 0 ? 1.2 : 5.4) ? 2 : 1;
          continue;
        }
      }

      // Faceted gold diamond pommel (-67)
      const pdm = Math.abs(u + 67) * 0.85 + av * 0.95;
      if (pdm <= 10.5) {
        if (pdm > 8.1) { base[idx] = 2; continue; }
        if (pdm > 4.6 && Math.abs(u + 67) < 0.8) { base[idx] = 2; continue; }
        const lit = (u + 67) * -0.4 + v * 0.8;
        base[idx] = lit < -1.5 ? 1 : (bth < clamp(lit * 1.4 + 4.8, 0.8, 11.5) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const gemX = Math.round(CX - 24 * SQ), gemY = Math.round(CY + 24 * SQ);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const gp = Math.max(pulse(t, 2, 12, 16, 28), t < 2 ? 0.5 : 0);
    const sheenOn = t >= 10 && t <= 34;
    const sheenU = -20 + ((t - 10) / 24) * 102;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (!v) { data[i] = 0; continue; }
      if (v === 2) data[i] = BLACK;
      else if (v === 1) data[i] = WHITE;
      else if (v === 5) data[i] = gp > 0.55 ? WHITE : BLACK;
      else {
        const du = sheenOn ? Math.abs(uMap[i] - sheenU) : 99;
        if (du < 9.5) data[i] = WHITE;
        else data[i] = v === 3 ? WHITE : (bayer[((i / size) | 0) & 3][(i % size) & 3] < 6.4 ? BLACK : WHITE);
      }
    }
    if (gp > 0.45) sparkle(gemX, gemY, Math.round(5 + gp * 4));
    if (t >= 28 && t <= 40) {
      const r = Math.round(9 * pulse(t, 28, 33, 35, 40));
      if (r >= 2) sparkle(130, 26, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return holysword_mono;
},
function(){
const darkblade_mono = (() => {
  // 魔剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // Jagged obsidian greatsword with glowing sigils
  const base = new Uint8Array(size * size);
  const sigilCenters = [-6, 8, 22, 36, 50];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Sawtooth barbed obsidian blade (u: -22..74)
      if (u >= -22 && u <= 74) {
        const taper = u < 54 ? 12.6 - (u + 22) * 0.025 : 10.7 * clamp(1 - (u - 54) / 20, 0, 1);
        // Wicked barbed teeth along both edges
        let tooth = 0;
        if (u > -12 && u < 56) {
          const ph = ((u + 12) % 13 + 13) % 13;
          tooth = ph < 4.5 ? ph * 0.92 : (ph < 9 ? (9 - ph) * 0.35 : -1.2);
        }
        const bw = taper + tooth;
        if (av <= bw) {
          if (av > bw - 2.3) { base[idx] = 2; continue; }
          // Crisp carved white rim highlight on upper-left jagged edge so obsidian shape gleams!
          if (v < 0 && av > bw - 4.7) { base[idx] = 1; continue; }
          // Dark etched fuller channel with crisp outer lines
          if (u > -14 && u < 56 && av < 3.6) {
            if (Math.abs(av - 3.0) < 0.7) { base[idx] = 1; continue; }
            base[idx] = bth < 13.5 ? 2 : 1;
            continue;
          }
          // Carved obsidian facets: deep engraved dark stone/steel with crisp hatch highlights
          if (v < 0) {
            base[idx] = bth < (9.5 + (bw - av) * 0.45) ? 2 : 1;
          } else {
            const bev = bw - av;
            if (bev < 3.4) base[idx] = bth < 7.0 ? 2 : 1;
            else base[idx] = bth < 12.8 ? 2 : 1;
          }
          continue;
        }
      }

      // Spiked dark iron guard (sweeping slightly upward with sharp tips)
      const gu = u + 24;
      if (av <= 35) {
        const arc = (av > 10 ? (av - 10) * 0.34 : 0);
        const ghw = 5.4 * (1 - clamp(av / 42, 0, 0.72));
        if (Math.abs(gu - arc) <= ghw) {
          if (Math.abs(gu - arc) > ghw - 2.0 || av > 33.2) { base[idx] = 2; continue; }
          base[idx] = (gu - arc > 0.6 && v < 0) ? 1 : (bth < (gu > arc ? 6.0 : 12.0) ? 2 : 1);
          continue;
        }
      }
      // Center red gem in spiked bezel
      const dm = Math.abs(gu) * 0.9 + av * 0.9;
      if (dm <= 11.4) {
        if (dm > 8.8) { base[idx] = 2; continue; }
        if (dm > 5.8) { base[idx] = bth < (gu > 0 ? 3.5 : 10.0) ? 2 : 1; continue; }
        base[idx] = (gu < 0 && v < 0) ? 1 : (bth < 10.5 ? 2 : 1);
        continue;
      }

      // Dark wrapped grip (-62..-32)
      if (u >= -62 && u <= -32) {
        const ghw = 5.2;
        if (av <= ghw) {
          if (av > ghw - 2.0) { base[idx] = 2; continue; }
          const wrap = ((u - v * 0.9) % 7 + 7) % 7;
          if (wrap < 1.5) { base[idx] = 1; continue; }
          base[idx] = bth < (v < 0 ? 9.5 : 13.5) ? 2 : 1;
          continue;
        }
      }

      // Horned dark iron pommel (-68)
      const pd = Math.hypot(u + 68, v);
      if (pd < 9.8) {
        if (pd > 7.4) { base[idx] = 2; continue; }
        base[idx] = (u > -69 && v < -1.5) ? 1 : (bth < 11.0 ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function drawRune(u0, tx, bright) {
    const rx = Math.round(CX + u0 * SQ) + tx;
    const ry = Math.round(CY - u0 * SQ);
    const col = bright > 0.5 ? WHITE : BLACK;
    const halo = bright > 0.2 ? WHITE : BLACK;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          plot(rx + dx, ry + dy, (dx === 0 || dy === 0) ? col : (bright > 0.72 ? halo : BLACK));
        }
      }
    }
    if (bright > 0.65) { plot(rx - 2, ry - 2, WHITE); plot(rx + 2, ry + 2, WHITE); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const gemX = Math.round(CX - 24 * SQ), gemY = Math.round(CY + 24 * SQ);

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const tx = (t >= 18 && t <= 26 && (t & 1) === 0) ? 2 : (t >= 34 && t <= 38 && (t & 1) === 1 ? -2 : 0);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const rOff = y * size;
      for (let x = 0; x < size; x++) {
        const sx = x - tx;
        if (sx < 0 || sx >= size) continue;
        const v = base[rOff + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    // Waving flickering purple runes down the dark obsidian spine
    for (let i = 0; i < sigilCenters.length; i++) {
      const w = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48 - i * 0.95);
      drawRune(sigilCenters[i], tx, w);
    }
    // Blinking red gem
    const gp = pulse(t, 6, 12, 14, 22) + pulse(t, 30, 34, 36, 42);
    if (gp > 0.25 || t < 3) {
      sparkle(gemX + tx, gemY, gp > 0.6 ? 6 : 4);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return darkblade_mono;
},
function(){
const odachi_mono = (() => {
  // 大太刀　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Long graceful gently curved Japanese great blade from tsuba (54,100) to tip (136,18)
  const blade = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    const x = (1-k)*(1-k)*52 + 2*(1-k)*k*102 + k*k*136;
    const y = (1-k)*(1-k)*100 + 2*(1-k)*k*66 + k*k*18;
    const w = k < 0.85 ? (7.4 - k * 1.4) : 6.0 * clamp(1 - (k - 0.85) / 0.15, 0.12, 1);
    blade.push([x, y, w]);
  }

  const base = new Uint8Array(size * size);
  const kMap = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Curved long blade
      let bd = 999, bk = 0, bw = 1, side = 0;
      for (let i = 0; i < blade.length - 1; i++) {
        const a = blade[i], b = blade[i + 1];
        const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
        if (res.d < bd) {
          bd = res.d; bk = (i + res.t) / (blade.length - 1);
          bw = a[2] + (b[2] - a[2]) * res.t;
          const tx = b[0] - a[0], ty = b[1] - a[1];
          side = (x - a[0]) * (-ty) + (y - a[1]) * tx;
        }
      }
      if (bd <= bw && (x + (156 - y)) > 106) {
        kMap[idx] = Math.round(bk * 255);
        if (bw - bd < 1.9) { base[idx] = 2; continue; }
        // Shinogi spine ridge & wavy hamon temper line!
        const hamon = Math.sin(bk * Math.PI * 15) * 0.9;
        if (side < 0) {
          // Outer convex cutting edge (bright silver + wavy hamon line!)
          const edge = bw - bd;
          if (edge < 3.6 + hamon * 0.6) base[idx] = 3;
          else if (edge < 4.5 + hamon * 0.6) base[idx] = bth < 7.0 ? 2 : 1;
          else base[idx] = bth < 4.0 ? 2 : 1;
        } else {
          // Upper-left mune/ji flat face
          base[idx] = bth < (bd < 1.6 ? 9.5 : 5.0) ? 2 : 1;
        }
        continue;
      }

      // Gold collar (habaki) just past guard
      const hRes = distSeg(x, y, 51, 102, 57, 96);
      if (hRes.d < 6.4 && hRes.t > 0 && hRes.t < 1) {
        base[idx] = hRes.d > 4.4 ? 2 : (bth < (hRes.t > 0.5 ? 2.5 : 6.0) ? 2 : 1);
        continue;
      }

      // Round ornate gold tsuba guard centered at (50, 103), rotated along blade axis
      const dxT = x - 50, dyT = y - 103;
      const uT = (dxT - dyT) * Math.SQRT1_2;
      const vT = (dxT + dyT) * Math.SQRT1_2;
      if (Math.hypot(uT * 2.1, vT * 0.85) <= 13.0) {
        const rd = Math.hypot(uT * 2.1, vT * 0.85);
        if (rd > 10.6) { base[idx] = 2; continue; }
        base[idx] = bth < (uT > 0.5 ? 1.8 : 7.0) ? 2 : 1;
        continue;
      }

      // Long black tsuka-ito diamond-wrap handle from (49,104) to (21,132)
      const gRes = distSeg(x, y, 49, 104, 21, 132);
      if (gRes.d < 5.8) {
        if (gRes.d > 3.9) { base[idx] = 2; continue; }
        // Diamond hishimaki cord wrap pattern showing white rayskin diamonds!
        const uG = gRes.t * 39;
        const vG = ((x - 35) + (y - 118)) * Math.SQRT1_2;
        const dia = Math.abs(((uG % 8) - 4)) + Math.abs(vG) * 1.15;
        if (dia < 2.2) {
          base[idx] = bth < 2.2 ? 2 : 1; // pale rayskin diamond!
        } else {
          base[idx] = bth < (vG < 0 ? 11.2 : 14.0) ? 2 : 1; // dark silk wrap
        }
        continue;
      }

      // Gold kashira pommel cap at (20, 133)
      const pd = Math.hypot(x - 20, y - 133);
      if (pd < 6.4) {
        if (pd > 4.4) { base[idx] = 2; continue; }
        base[idx] = bth < ((x - 19) + (y - 132) < 0 ? 1.5 : 6.5) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.5);
    const sheenOn = t >= 6 && t <= 34;
    const sk = (t - 6) / 28;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (!v) continue;
        if (v === 2) data[rOff + x] = BLACK;
        else if (v === 3) data[rOff + x] = WHITE;
        else data[rOff + x] = WHITE;
      }
    }
    if (sheenOn) {
      const sx = Math.round((1-sk)*(1-sk)*56 + 2*(1-sk)*sk*106 + sk*sk*135);
      const sy = Math.round((1-sk)*(1-sk)*102 + 2*(1-sk)*sk*68 + sk*sk*20) + dy;
      sparkle(sx, sy, sk > 0.8 ? 5 : 3);
    } else if (t <= 4) {
      sparkle(116, 48 + dy, 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return odachi_mono;
},
function(){
const halberd_mono = (() => {
  // ハルバード　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]).d;
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Crescent axe blade on upper-left of pole head
  const axePoly = [
    [91, 61], [82, 50], [67, 29], [56, 40], [50, 56], [52, 74], [58, 91], [76, 80], [88, 70]
  ];
  // Spear spike continuing along pole diagonal to (134, 18)
  const spearPoly = [
    [96, 56], [108, 38], [134, 18], [116, 46], [102, 62]
  ];
  // Rear armor-piercing fluke hook
  const hookPoly = [
    [98, 66], [118, 64], [132, 74], [128, 86], [116, 75], [96, 74]
  ];

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Spear head
      const dSp = polyDist(x, y, spearPoly);
      if (dSp >= 0) {
        if (dSp < 2.2) { base[idx] = 2; continue; }
        const lit = (x - 98) + (y - 58); // diagonal split along spear
        base[idx] = Math.abs(lit) < 0.9 ? 2 : (lit < 0 ? 1 : (bth < 7.8 ? 2 : 1));
        continue;
      }

      // Crescent axe blade
      const dAx = polyDist(x, y, axePoly);
      if (dAx >= 0) {
        if (dAx < 2.3) { base[idx] = 2; continue; }
        // Carve crisp curved inner cheek vs bright white honed crescent edge!
        const rEdge = Math.hypot(x - 88, y - 62);
        if (rEdge > 27) base[idx] = 1; // broad gleaming crescent edge
        else if (rEdge > 25.2) base[idx] = 2; // bevel ridge
        else base[idx] = bth < (3.0 + (26 - rEdge) * 0.35) ? 2 : 1;
        continue;
      }

      // Rear fluke hook
      const dHk = polyDist(x, y, hookPoly);
      if (dHk >= 0) {
        if (dHk < 2.1) { base[idx] = 2; continue; }
        base[idx] = bth < (y < 71 ? 3.5 : 10.5) ? 2 : 1;
        continue;
      }

      // Long wooden pole shaft from (22,134) to (98,58)
      const sRes = distSeg(x, y, 22, 134, 98, 58);
      if (sRes.d <= 5.4) {
        if (sRes.d > 3.4) { base[idx] = 2; continue; }
        const side = ((x - 22) + (y - 134));
        // Iron butt cap & socket collar straps
        if (sRes.t < 0.08 || sRes.t > 0.85) {
          const rivet = Math.abs(sRes.t - 0.92) < 0.025 && Math.abs(side) < 2;
          base[idx] = rivet ? 2 : (bth < (side < 0 ? 1.8 : 7.5) ? 2 : 1);
        } else {
          // Wood grain engraving lines along shaft
          const grain = (Math.floor(side + Math.sin(sRes.t * 14) * 0.7) % 3 === 0);
          base[idx] = (grain && bth > 2) ? 2 : (bth < (side < -1 ? 2.5 : (side < 1.5 ? 6.2 : 10.5)) ? 2 : 1);
        }
        continue;
      }

      // Socket iron collar box at head junction (94, 64)
      const cRes = distSeg(x, y, 88, 69, 100, 57);
      if (cRes.d <= 7.8) {
        if (cRes.d > 5.4) { base[idx] = 2; continue; }
        const rv = Math.hypot(x - 94, y - 63) < 2.2;
        base[idx] = rv ? 1 : (bth < (cRes.t < 0.5 ? 8.8 : 4.2) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 28, PY = 128;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = -0.06 * pulse(t, 4, 18, 24, 38);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 12 && t <= 23) sparkle(66, 38, Math.round(6 * pulse(t, 12, 16, 18, 23)) + 1);
    if (t >= 26 && t <= 36) sparkle(130, 22, Math.round(6 * pulse(t, 26, 30, 32, 36)) + 1);
    if (t <= 3) sparkle(62, 42, 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return halberd_mono;
},
function(){
const battleaxe_mono = (() => {
  // 戦斧　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]).d;
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Thick crescent single battleaxe blade facing lower-right
  const blade = [
    [82, 46], [96, 36], [116, 28], [128, 44], [134, 66], [128, 92], [114, 114], [94, 100], [84, 80], [72, 66]
  ];
  // Rear fastener/lug on upper-left of head
  const rearLug = [
    [76, 56], [62, 42], [54, 52], [68, 66]
  ];

  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Main curved single axe blade
      const dB = polyDist(x, y, blade);
      if (dB >= 0) {
        if (dB < 2.5) { base[idx] = 2; continue; }
        const arc = Math.hypot(x - 76, y - 68);
        if (arc > 44) {
          // Wide gleaming white sharpened crescent edge
          base[idx] = bth < 1.0 ? 2 : 1;
        } else if (arc > 41.5) {
          base[idx] = 2; // sharp bevel ridge
        } else {
          // Forged heavy gray iron cheek with dark patina shading toward socket
          const d = 4.2 + (41.5 - arc) * 0.24 + (y > 74 ? 2.5 : 0);
          base[idx] = bth < d ? 2 : 1;
        }
        continue;
      }

      // Rear iron fastener lug
      const dL = polyDist(x, y, rearLug);
      if (dL >= 0) {
        if (dL < 2.2) { base[idx] = 2; continue; }
        base[idx] = bth < (x + y < 120 ? 3.2 : 9.2) ? 2 : 1;
        continue;
      }

      // Leather-wrapped short wooden shaft (26,128) to (92,48)
      const sRes = distSeg(x, y, 26, 128, 92, 48);
      if (sRes.d <= 8.0 && sRes.t <= 0.98) {
        if (sRes.d > 5.6) { base[idx] = 2; continue; }
        const side = (x - 26) * 0.77 + (y - 128) * 0.64;
        if (sRes.t < 0.14) {
          base[idx] = bth < (side < 0 ? 2.2 : 8.5) ? 2 : 1; // iron butt cap
        } else if (sRes.t < 0.62) {
          // Cross-wrapped leather grip
          const wr = (sRes.t * 14) % 1;
          if (wr < 0.22) base[idx] = 2;
          else base[idx] = bth < (side < -1 ? 4.2 : (side < 2 ? 8.2 : 12.0)) ? 2 : 1;
        } else {
          // Bare wood top with grain lines
          base[idx] = bth < (side < 0 ? 2.8 : 7.8) ? 2 : 1;
        }
        continue;
      }

      // Eye socket iron collar + rivet
      const cRes = distSeg(x, y, 70, 56, 86, 72);
      if (cRes.d <= 9.6) {
        if (cRes.d > 7.2) { base[idx] = 2; continue; }
        if (Math.hypot(x - 78, y - 64) < 2.6) { base[idx] = 1; continue; }
        base[idx] = bth < (cRes.t < 0.5 ? 5.2 : 11.2) ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const PX = 35, PY = 118;

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const ang = -0.09 * pulse(t, 4, 16, 22, 34);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 10 && t <= 28) {
      const k = (t - 10) / 18;
      const gx = 122 + Math.sin(k * Math.PI) * 10 - k * 4;
      const gy = 38 + k * 64;
      const rx = Math.round(c * (gx - PX) - s * (gy - PY) + PX);
      const ry = Math.round(s * (gx - PX) + c * (gy - PY) + PY);
      sparkle(rx, ry, k > 0.3 && k < 0.7 ? 6 : 4);
    } else if (t <= 3) {
      sparkle(126, 56, 4);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return battleaxe_mono;
},
function(){
const greataxe_mono = (() => {
  // 両手大斧　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);      // 0 empty, 1 white, 2 black
  const sheenMask = new Uint8Array(size * size); // 0 none, 1 left blade, 2 right blade

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Huge symmetrical double blades centered at u = 18
      const du = u - 18;
      if (av >= 8 && av <= 56) {
        const spread = clamp((av - 8) / 48, 0, 1);
        const halfH = 12 + spread * 25.5;
        const outerR = Math.hypot(du * 0.92, av - 2);
        if (Math.abs(du) <= halfH && outerR <= 52.0) {
          const edge = Math.min(halfH - Math.abs(du), 52.0 - outerR);
          if (edge < 2.5) { base[idx] = 2; continue; }
          const isLeft = v < 0;
          sheenMask[idx] = isLeft ? 1 : 2;
          if (outerR > 43.0) {
            base[idx] = 1; // broad white sharpened steel arc
          } else if (outerR > 40.6) {
            base[idx] = 2; // sharp bevel ridge
          } else if (Math.abs(du) > halfH - 5.2 && spread > 0.25) {
            base[idx] = bth < (isLeft ? 1.8 : 6.0) ? 2 : 1;
          } else {
            const dens = isLeft ? (2.6 + (41 - outerR) * 0.14) : (6.6 + (41 - outerR) * 0.14);
            base[idx] = bth < dens ? 2 : 1;
          }
          continue;
        }
      }

      // Long dark steel-banded shaft (-68..+70)
      if (u >= -68 && u <= 70) {
        const shw = u > 52 ? 5.6 * clamp(1 - (u - 52) / 18, 0.22, 1) : 6.0;
        if (av <= shw) {
          if (av > shw - 2.0) { base[idx] = 2; continue; }
          if (u > 52) {
            base[idx] = bth < (v < 0 ? 1.0 : 8.5) ? 2 : 1;
          } else {
            if ((u + 68) % 14 < 2.2) base[idx] = 2;
            else base[idx] = bth < (v < -1.0 ? 5.0 : (v < 1.5 ? 9.2 : 12.8)) ? 2 : 1;
          }
          continue;
        }
      }

      // Heavy central iron collar with gold studs at u = 18
      if (Math.abs(du) <= 13.5 && av <= 12.2) {
        if (Math.abs(du) > 11.1 || av > 9.8) { base[idx] = 2; continue; }
        const r1 = Math.hypot(du, v);
        const r2 = Math.hypot(du - 6.5, v);
        const r3 = Math.hypot(du + 6.5, v);
        if (r1 < 3.6 || r2 < 2.2 || r3 < 2.2) {
          const dd = Math.min(r1, r2 + 1.4, r3 + 1.4);
          base[idx] = dd > 2.4 ? 2 : (du < 0.8 && v < 0.8 ? 1 : (bth < 4.0 ? 2 : 1));
        } else {
          base[idx] = bth < (v < 0 ? 6.2 : 11.8) ? 2 : 1;
        }
        continue;
      }

      // Gold pommel cap (-71)
      const pd = Math.hypot(u + 71, v);
      if (pd < 8.8) {
        if (pd > 6.5) { base[idx] = 2; continue; }
        base[idx] = bth < (v < 0 ? 1.5 : 7.0) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 3.0);
    const lOn = t >= 4 && t <= 22;
    const lPos = 30 + ((t - 4) / 18) * 62;
    const rOn = t >= 24 && t <= 42;
    const rPos = 74 + ((t - 24) / 18) * 62;
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (!v) continue;
        if (v === 2) {
          const sm = sheenMask[sOff + x];
          if (sm) {
            const p = x + sy * 0.35;
            if ((sm === 1 && lOn && Math.abs(p - lPos) < 5.5) || (sm === 2 && rOn && Math.abs(p - rPos) < 5.5)) {
              data[rOff + x] = WHITE;
              continue;
            }
          }
          data[rOff + x] = BLACK;
        } else {
          data[rOff + x] = WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return greataxe_mono;
}
]);
