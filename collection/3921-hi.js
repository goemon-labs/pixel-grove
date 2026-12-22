window.pixelBatch("3921-hi",[
function(){
const debug_breakpoint_hi = (() => {
  // ブレークポイント 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rNavy = makeRamp([[16,22,48],[26,38,74],[42,60,114],[68,94,154],[116,144,200]], 9);
  const rBlue = makeRamp([[18,62,152],[32,108,214],[64,160,248],[144,218,255],[234,250,255]], 9);
  const rRed = makeRamp([[96,14,28],[156,24,44],[234,44,60],[255,118,124],[255,204,204],[255,255,255]], 10);
  const outD = pack(20, 18, 38), outL = pack(58, 76, 128), outRedD = pack(66, 16, 26);

  function drawBar(x0, y0, w, h, ramp, lit) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    for (let y = y0 - 2; y <= y0 + h + 2; y++) {
      for (let x = x0 - 2; x <= x0 + w + 2; x++) {
        const d = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, 8);
        if (d > 1.5) continue;
        if (d > 0) { buf[y * S + x] = y > cy + 2 ? outD : outL; continue; }
        const ty = (y - y0) / h;
        let v = (lit ? 0.90 : 0.72) - ty * 0.56;
        if (y < y0 + 4) v += 0.22;
        if (y > y0 + h - 4) v -= 0.16;
        buf[y * S + x] = sample(ramp, clamp(v, 0.04, 1), x, y, 0.4);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const active = u >= 0.22 && u < 0.78;
    const dotR = 17.5 + pulse * 5.2;
    const haloR = dotR + 4.8 + (active ? Math.sin(((u - 0.22) / 0.56) * Math.PI) * 5.5 : 0);

    // 3 chunky code bars on right
    drawBar(66, 36, 78, 21, rNavy, false);
    drawBar(66, 72, 78, 21, active ? rBlue : rNavy, active);
    drawBar(66, 108, 62, 21, rNavy, false);

    // Pulsing outer halo behind active red breakpoint dot
    const dx0 = 38, dy0 = 82;
    if (active) {
      for (let y = Math.floor(dy0 - haloR - 2); y <= Math.ceil(dy0 + haloR + 2); y++) {
        for (let x = Math.floor(dx0 - haloR - 2); x <= Math.ceil(dx0 + haloR + 2); x++) {
          if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
          const d = Math.hypot(x - dx0, y - dy0);
          if (d <= haloR && d >= haloR - 3.6 && !buf[y * S + x]) {
            buf[y * S + x] = ((x + y) & 1) ? rRed[7] : rRed[6];
          }
        }
      }
    }

    // Vivid glossy crimson red stop breakpoint sphere
    for (let y = Math.floor(dy0 - dotR - 2); y <= Math.ceil(dy0 + dotR + 2); y++) {
      for (let x = Math.floor(dx0 - dotR - 2); x <= Math.ceil(dx0 + dotR + 2); x++) {
        const d = Math.hypot(x - dx0, y - dy0);
        if (d > dotR + 1.6) continue;
        if (d > dotR) { buf[y * S + x] = y > dy0 + 4 ? outRedD : outD; continue; }
        const nx = (x - dx0) / dotR, ny = (y - dy0) / dotR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.28 + nz * 0.44 - nx * 0.24 - ny * 0.34;
        if (Math.hypot(nx + 0.32, ny + 0.34) < 0.28) v = 1.0;
        buf[y * S + x] = sample(rRed, clamp(v, 0.06, 1), x, y, 0.38);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return debug_breakpoint_hi;
},
function(){
const code_refactor_hi = (() => {
  // コード整形 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function star4Dist(px, py, cx, cy, r) {
    const ax = Math.abs(px - cx) / r, ay = Math.abs(py - cy) / r;
    if (ax > 1.05 || ay > 1.05) return 5;
    return (Math.pow(ax, 0.56) + Math.pow(ay, 0.56) - 1.0) * r * 0.65;
  }

  const rBlue = makeRamp([[16,52,138],[26,90,196],[48,140,242],[118,204,255],[214,244,255],[255,255,255]], 10);
  const rCyan = makeRamp([[16,96,144],[30,148,202],[64,198,240],[152,232,255],[234,251,255]], 9);
  const rOrg = makeRamp([[136,46,14],[192,84,22],[246,132,36],[255,196,102],[255,244,208]], 9);
  const rGold = makeRamp([[134,62,12],[204,122,22],[255,198,42],[255,242,138],[255,255,244]], 9);
  const outD = pack(24, 20, 42), outL = pack(66, 92, 148), outGoldD = pack(86, 38, 12);
  const white = pack(255, 255, 255);

  const rows = [
    { x0: 48, w: 72, y: 36, r: rBlue },
    { x0: 64, w: 58, y: 62, r: rCyan },
    { x0: 41, w: 77, y: 88, r: rOrg },
    { x0: 71, w: 52, y: 114, r: rBlue }
  ];
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let align = 0;
    if (u >= 0.18 && u < 0.36) align = ease((u - 0.18) / 0.18);
    else if (u >= 0.36 && u < 0.68) align = 1;
    else if (u >= 0.68 && u < 0.86) align = 1 - ease((u - 0.68) / 0.18);
    const starPop = u >= 0.14 && u < 0.42;

    // Subtle vertical left alignment guide line when aligned
    if (align > 0.65) {
      for (let y = 32; y <= 134; y += 6) {
        for (let dy = 0; dy < 3; dy++) {
          buf[(y + dy) * S + 25] = rCyan[3];
          buf[(y + dy) * S + 26] = rCyan[3];
        }
      }
    }

    for (const row of rows) {
      const bx = Math.round(row.x0 + (32 - row.x0) * align);
      const by = row.y, bw = row.w, bh = 18;
      for (let y = by - 2; y <= by + bh + 2; y++) {
        for (let x = bx - 2; x <= bx + bw + 2; x++) {
          const d = sdRRect(x, y, bx + bw * 0.5, by + bh * 0.5, bw * 0.5, bh * 0.5, 6);
          if (d > 1.5) continue;
          if (d > 0) { buf[y * S + x] = y > by + 11 ? outD : outL; continue; }
          const ty = (y - by) / bh;
          let v = 0.82 - ty * 0.56;
          if (y < by + 4) v += 0.20;
          if (y > by + bh - 4) v -= 0.18;
          buf[y * S + x] = sample(row.r, clamp(v, 0.06, 1), x, y, 0.38);
        }
      }
      for (let x = bx + 6; x < bx + bw - 8; x++) buf[(by + 3) * S + x] = white;
    }

    // Golden 4-point star at upper right
    const scx = 127, scy = 33, sr = starPop ? 20 : 15;
    const x0 = scx - 22, x1 = scx + 22, y0 = scy - 22, y1 = scy + 22;
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpM.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (star4Dist(x, y, scx, scy, sr) > 0) continue;
        tmpM[y * S + x] = 1;
        const ax = (x - scx) / sr, ay = (y - scy) / sr;
        let v = 0.96 - Math.hypot(ax, ay) * 0.52 - (ax * 0.14 + ay * 0.18);
        if (Math.abs(ax) < 0.09 || Math.abs(ay) < 0.09) v += 0.2;
        buf[y * S + x] = sample(rGold, clamp(v, 0.1, 1), x, y, 0.35);
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outGoldD;
        if (!tmpM[i + 1]) buf[i + 1] = outGoldD;
        if (!tmpM[i - S]) buf[i - S] = outGoldD;
        if (!tmpM[i + S]) buf[i + S] = outGoldD;
      }
    }
    if (starPop) {
      for (const [gx, gy] of [[105, 20], [142, 48]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rGold[6]; buf[(gy + 1) * S + gx] = rGold[6];
        buf[gy * S + gx - 1] = rGold[6]; buf[gy * S + gx + 1] = rGold[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return code_refactor_hi;
},
function(){
const package_registry_hi = (() => {
  // パッケージ導入 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function fillPoly(pts, ramp, vFn, mask) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.max(4, Math.ceil(xs[k])), xb = Math.min(S - 5, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          buf[i] = sample(ramp, clamp(vFn(x, y), 0, 1), x, y, 0.42);
          if (mask) mask[i] = 1;
        }
      }
    }
  }
  function outline(m, x0, y0, x1, y1, olD, olL) {
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!m[i]) continue;
        const ol = y > 96 ? olD : olL;
        if (!m[i - 1]) buf[i - 1] = ol;
        if (!m[i + 1]) buf[i + 1] = ol;
        if (!m[i - S]) buf[i - S] = ol;
        if (!m[i + S]) buf[i + S] = ol;
      }
    }
  }

  const rBox = makeRamp([[46,42,58],[78,66,68],[118,98,88],[166,136,112],[214,182,148],[242,218,188]], 10);
  const rSlate = makeRamp([[42,50,74],[78,96,126],[116,142,174],[164,190,220]], 8);
  const rCyan = makeRamp([[16,96,154],[26,138,200],[56,196,246],[144,232,255],[234,250,255],[255,255,255]], 10);
  const outD = pack(24, 20, 38), outL = pack(66, 72, 98), white = pack(255, 255, 255);
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let ay = 22, flash = false;
    if (u < 0.36) ay = 22 + ease(u / 0.36) * 46;
    else if (u < 0.58) { ay = 68; flash = true; }
    else if (u < 0.84) ay = 68 - ease((u - 0.58) / 0.26) * 46;

    // Back inside opening + back upper flaps
    tmpM.fill(0);
    fillPoly([[38, 74], [82, 56], [126, 74], [82, 92]], rBox, () => 0.08, tmpM);
    fillPoly([[38, 74], [82, 56], [69, 43], [28, 61]], rSlate, (_x, y) => 0.62 - (y - 43) * 0.012, tmpM);
    fillPoly([[126, 74], [82, 56], [95, 43], [136, 61]], rSlate, (_x, y) => 0.36 - (y - 43) * 0.008, tmpM);
    outline(tmpM, 26, 41, 138, 94, outD, outL);

    // Vivid cyan downward arrow gliding into box opening
    const clipY = 92;
    const sTop = Math.round(ay), sBot = Math.min(clipY, sTop + 29);
    tmpM.fill(0);
    if (sBot > sTop) {
      fillPoly([[72, sTop], [92, sTop], [92, sBot], [72, sBot]], rCyan, (x, y) => 0.80 - (x - 72) / 20 * 0.35 - (y - sTop) * 0.006, tmpM);
    }
    const hTop = sTop + 23;
    if (hTop < clipY) {
      const hBot = Math.min(clipY + 2, sTop + 52);
      fillPoly([[53, hTop], [111, hTop], [82, hBot]], rCyan, (x, y) => 0.88 - (y - hTop) / 29 * 0.34 - (x - 53) / 140, tmpM);
    }
    outline(tmpM, 50, Math.max(4, sTop - 2), 114, clipY + 4, outD, outL);

    // Front 3/4 cube body faces + front open flaps
    tmpM.fill(0);
    const boost = flash ? 0.24 : 0;
    fillPoly([[38, 90], [82, 105], [82, 141], [38, 124]], rBox, (x, y) => 0.56 + boost - (y - 90) / 51 * 0.22 + (hash2(x, y) - 0.5) * 0.05, tmpM);
    fillPoly([[82, 105], [126, 90], [126, 124], [82, 141]], rBox, (x, y) => 0.34 + boost - (y - 90) / 51 * 0.20 + (hash2(x, y) - 0.5) * 0.05, tmpM);
    // Cool blue packing tape seam on center corner
    for (let y = 104; y <= 140; y++) {
      for (let x = 80; x <= 84; x++) buf[y * S + x] = flash ? white : rSlate[2];
    }
    // Front open angled flaps folded forward
    fillPoly([[38, 74], [82, 92], [67, 108], [23, 90]], rSlate, (x, y) => 0.84 + boost - (y - 74) * 0.008 - (x - 23) * 0.003, tmpM);
    fillPoly([[126, 74], [82, 92], [97, 108], [141, 90]], rSlate, (x, y) => 0.62 + boost - (y - 74) * 0.008, tmpM);
    outline(tmpM, 21, 72, 143, 143, outD, outL);

    // Crisp rim specular on left flap
    for (let k = 0; k < 38; k++) {
      buf[Math.round(90 + k * 0.42) * S + (25 + k)] = white;
    }
    if (flash) {
      for (const [sx, sy] of [[28, 108], [136, 104], [82, 42]]) {
        buf[sy * S + sx] = white;
        buf[(sy - 1) * S + sx] = rCyan[4]; buf[(sy + 1) * S + sx] = rCyan[4];
        buf[sy * S + sx - 1] = rCyan[4]; buf[sy * S + sx + 1] = rCyan[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return package_registry_hi;
},
function(){
const edge_cdn_hi = (() => {
  // エッジ配信網 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }

  const rOcean = makeRamp([[14,48,134],[22,82,188],[42,134,240],[98,190,255],[182,232,255],[255,255,255]], 10);
  const rLand = makeRamp([[20,118,80],[44,188,124],[98,228,158],[172,248,200]], 7);
  const rCyan = makeRamp([[18,98,144],[30,148,198],[66,204,248],[164,238,255],[255,255,255]], 9);
  const outD = pack(20, 20, 42), outL = pack(54, 108, 178), white = pack(255, 255, 255);

  const cx = 82, cy = 82, gr = 35;
  const nodes = [[30, 30], [134, 30], [30, 134], [134, 134]];

  // Precompute globe
  const globeBuf = new Uint32Array(S * S);
  const globeMask = new Uint8Array(S * S);
  for (let y = cy - gr - 2; y <= cy + gr + 2; y++) {
    for (let x = cx - gr - 2; x <= cx + gr + 2; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > gr + 1.6) continue;
      const i = y * S + x;
      if (d > gr) { globeBuf[i] = y > cy + 8 ? outD : outL; continue; }
      globeMask[i] = 1;
      const nx = (x - cx) / gr, ny = (y - cy) / gr;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let l = 0.24 + nz * 0.48 - nx * 0.28 - ny * 0.34;
      // Continents
      const p1 = Math.hypot((nx + 0.28) / 0.34, (ny + 0.26) / 0.26);
      const p2 = Math.hypot((nx - 0.30) / 0.30, (ny - 0.22) / 0.24);
      const p3 = Math.hypot((nx + 0.08) / 0.20, (ny - 0.36) / 0.16);
      const isLand = p1 < 1.0 || p2 < 1.0 || p3 < 1.0;
      if (isLand) {
        globeBuf[i] = sample(rLand, clamp(l + 0.16, 0.1, 1), x, y, 0.38);
      } else {
        // Subtle longitude/latitude grid curves
        const lat = Math.abs(ny + 0.30) < 0.04 || Math.abs(ny - 0.34) < 0.04;
        const lon = Math.abs(Math.abs(nx) - 0.42 * nz) < 0.04;
        if (lat || lon) l += 0.20;
        if (Math.hypot(nx + 0.34, ny + 0.36) < 0.26) l = 0.98;
        globeBuf[i] = sample(rOcean, clamp(l, 0.06, 1), x, y, 0.4);
      }
    }
  }

  function paintSphere(cx0, cy0, r, ramp, ol) {
    for (let y = Math.floor(cy0 - r - 2); y <= Math.ceil(cy0 + r + 2); y++) {
      for (let x = Math.floor(cx0 - r - 2); x <= Math.ceil(cx0 + r + 2); x++) {
        const d = Math.hypot(x - cx0, y - cy0);
        if (d > r + 1.4) continue;
        if (d > r) { buf[y * S + x] = ol; continue; }
        const nx = (x - cx0) / r, ny = (y - cy0) / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.28 + nz * 0.44 - nx * 0.26 - ny * 0.34;
        if (Math.hypot(nx + 0.32, ny + 0.34) < 0.28) v = 1.0;
        buf[y * S + x] = sample(ramp, clamp(v, 0.08, 1), x, y, 0.35);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const sigT = u < 0.55 ? u / 0.55 : -1;
    const hitFlash = u >= 0.50 && u < 0.78;

    // 4 radial conduit lines + moving packets
    for (const [nx, ny] of nodes) {
      const x0 = Math.min(cx, nx) - 5, x1 = Math.max(cx, nx) + 5;
      const y0 = Math.min(cy, ny) - 5, y1 = Math.max(cy, ny) + 5;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = sdSeg(x, y, cx, cy, nx, ny);
          if (d > 4.2) continue;
          if (d > 2.8) { buf[y * S + x] = outD; continue; }
          buf[y * S + x] = hitFlash ? white : sample(rCyan, clamp(0.75 - d / 2.8 * 0.45, 0.1, 1), x, y, 0.25);
        }
      }
      if (sigT >= 0) {
        const sx = cx + (nx - cx) * (0.28 + sigT * 0.72);
        const sy = cy + (ny - cy) * (0.28 + sigT * 0.72);
        paintSphere(sx, sy, 5.2, rCyan, outL);
      }
    }

    // Stamp precomputed globe
    for (let y = cy - gr - 2; y <= cy + gr + 2; y++) {
      const r = y * S;
      for (let x = cx - gr - 2; x <= cx + gr + 2; x++) {
        const c = globeBuf[r + x];
        if (c) buf[r + x] = c;
      }
    }

    // 4 corner edge nodes
    for (const [nx, ny] of nodes) {
      paintSphere(nx, ny, hitFlash ? 15.2 : 13.4, rCyan, hitFlash ? rCyan[6] : outD);
      if (hitFlash) {
        buf[(ny - 18) * S + nx] = white;
        buf[(ny + 18) * S + nx] = white;
        buf[ny * S + (nx - 18)] = white;
        buf[ny * S + (nx + 18)] = white;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return edge_cdn_hi;
},
function(){
const feature_flag_hi = (() => {
  // 機能フラグ切替 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rGray = makeRamp([[56,66,88],[88,100,128],[126,142,170],[172,186,214],[224,234,248]], 9);
  const rGreen = makeRamp([[12,78,48],[22,130,80],[40,198,114],[116,242,168],[212,255,228],[255,255,255]], 10);
  const rKnob = makeRamp([[142,158,188],[194,208,232],[232,240,252],[255,255,255]], 8);
  const rPole = makeRamp([[104,116,144],[164,178,204],[224,234,248],[255,255,255]], 7);
  const outD = pack(24, 20, 40), outL = pack(78, 92, 128), white = pack(255, 255, 255);
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let k = 0;
    if (u < 0.22) k = ease(u / 0.22);
    else if (u < 0.68) k = 1;
    else if (u < 0.90) k = 1 - ease((u - 0.68) / 0.22);
    const isOn = k > 0.55;
    const wave = isOn ? Math.sin(u * Math.PI * 10) * 5.2 : 0;
    const fc = isOn ? rGreen : rGray;

    // Upper-right flagpole + fluttering pennant flag
    tmpM.fill(0);
    // Base mount foot
    for (let y = 78; y <= 90; y++) {
      for (let x = 64; x <= 86; x++) {
        if (sdRRect(x, y, 75, 84, 11, 5.5, 3) <= 0) {
          tmpM[y * S + x] = 1;
          buf[y * S + x] = sample(rGray, y < 83 ? 0.65 : 0.20, x, y, 0.3);
        }
      }
    }
    // Pole shaft
    for (let y = 26; y <= 82; y++) {
      for (let x = 70; x <= 79; x++) {
        tmpM[y * S + x] = 1;
        buf[y * S + x] = sample(rPole, clamp(0.85 - Math.abs(x - 73) / 5 * 0.65, 0.08, 1), x, y, 0.3);
      }
    }
    // Pole finial ball
    for (let y = 18; y <= 34; y++) {
      for (let x = 66; x <= 83; x++) {
        const d = Math.hypot(x - 74.5, y - 26);
        if (d <= 6.8) {
          tmpM[y * S + x] = 1;
          buf[y * S + x] = sample(fc, clamp(0.88 - d / 6.8 * 0.58 - (y - 26) * 0.03, 0.1, 1), x, y, 0.35);
        }
      }
    }
    // Fluttering flag body
    for (let lx = 0; lx < 58; lx++) {
      const wOff = wave * (lx / 58);
      const topY = Math.round(30 + wOff);
      const botY = Math.round(67 + wOff - (lx > 42 ? (lx - 42) * 0.45 : 0));
      const foldShade = isOn ? Math.cos((lx / 58) * Math.PI * 2.2) * 0.12 : 0;
      for (let y = topY; y <= botY; y++) {
        const ty = (y - topY) / (botY - topY || 1);
        let v = 0.72 - ty * 0.48 + foldShade;
        if (y < topY + 4) v += 0.22;
        if (y > botY - 4) v -= 0.18;
        if (isOn && lx >= 15 && lx <= 18 && y >= topY + 10 && y <= botY - 10) v = 0.98;
        const x = 80 + lx;
        tmpM[y * S + x] = 1;
        buf[y * S + x] = sample(fc, clamp(v, 0.06, 1), x, y, 0.4);
      }
    }
    for (let y = 17; y <= 92; y++) {
      const r = y * S;
      for (let x = 62; x <= 140; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        const ol = y > 62 ? outD : outL;
        if (!tmpM[i - 1]) buf[i - 1] = ol;
        if (!tmpM[i + 1]) buf[i + 1] = ol;
        if (!tmpM[i - S]) buf[i - S] = ol;
        if (!tmpM[i + S]) buf[i + S] = ol;
      }
    }

    // Lower rounded horizontal toggle switch track
    const tx0 = 24, ty0 = 93, tw = 98, th = 46;
    const tcx = tx0 + tw * 0.5, tcy = ty0 + th * 0.5;
    for (let y = ty0 - 2; y <= ty0 + th + 2; y++) {
      for (let x = tx0 - 2; x <= tx0 + tw + 2; x++) {
        const d = sdRRect(x, y, tcx, tcy, tw * 0.5, th * 0.5, 23);
        if (d > 1.6) continue;
        if (d > 0) { buf[y * S + x] = y > tcy + 6 ? outD : outL; continue; }
        const ty = (y - ty0) / th;
        let v = 0.34 + ty * 0.46;
        if (d > -4.5 && y < tcy) v -= 0.24;
        buf[y * S + x] = sample(fc, clamp(v, 0.06, 1), x, y, 0.4);
      }
    }
    // Sliding glossy round white knob
    const kx = 47 + k * 52, ky = tcy, kr = 18.2;
    for (let y = Math.floor(ky - kr - 2); y <= Math.ceil(ky + kr + 2); y++) {
      for (let x = Math.floor(kx - kr - 2); x <= Math.ceil(kx + kr + 2); x++) {
        const d = Math.hypot(x - kx, y - ky);
        if (d > kr + 1.5) continue;
        if (d > kr) { buf[y * S + x] = outD; continue; }
        const nx = (x - kx) / kr, ny = (y - ky) / kr;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.28 + nz * 0.48 - nx * 0.22 - ny * 0.30;
        if (Math.hypot(nx + 0.30, ny + 0.32) < 0.28) v = 1.0;
        buf[y * S + x] = sample(rKnob, clamp(v, 0.12, 1), x, y, 0.35);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return feature_flag_hi;
},
function(){
const cron_schedule_hi = (() => {
  // 定期ジョブ実行 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function sdTri(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const c0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const c1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const c2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const d0 = Math.hypot(v0x - e0x * c0, v0y - e0y * c0);
    const d1 = Math.hypot(v1x - e1x * c1, v1y - e1y * c1);
    const d2 = Math.hypot(v2x - e2x * c2, v2y - e2y * c2);
    const s = Math.sign(e0x * e2y - e0y * e2x);
    const inside = s * (v0x * e0y - v0y * e0x) >= 0 && s * (v1x * e1y - v1y * e1x) >= 0 && s * (v2x * e2y - v2y * e2x) >= 0;
    return inside ? -Math.min(d0, d1, d2) : Math.min(d0, d1, d2);
  }

  const rBlue = makeRamp([[14,48,134],[24,86,190],[46,138,242],[112,196,255],[196,236,255],[255,255,255]], 10);
  const rCyan = makeRamp([[18,98,154],[32,152,208],[66,204,248],[164,238,255],[255,255,255]], 9);
  const rFace = makeRamp([[144,186,232],[188,218,248],[224,242,255],[248,252,255],[255,255,255]], 8);
  const outD = pack(20, 20, 42), outL = pack(34, 68, 128), white = pack(255, 255, 255);

  const cx = 82, cy = 83, rOut = 62, rIn = 50;
  const baseOut = new Uint32Array(S * S);
  const ringMask = new Uint8Array(S * S);

  // Outer cyan clockwise circular loop arrow + bold arrowhead
  for (let y = 12; y <= 150; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      let hit = false;
      if (d >= rIn && d <= rOut) {
        let a = Math.atan2(dy, dx);
        while (a < 0) a += Math.PI * 2;
        if (a >= 0.35 && a <= Math.PI * 2 - 1.15) hit = true;
      }
      if (!hit && sdTri(x, y, 106, 22, 82, 16, 86, 40) <= 0) hit = true;
      if (!hit) continue;
      const i = y * S + x;
      ringMask[i] = 1;
      let v = 0.72 - (dy / 60) * 0.24;
      if (d > rOut - 3.5) v += 0.20;
      if (d < rIn + 3.0) v -= 0.22;
      baseOut[i] = sample(rCyan, clamp(v, 0.08, 1), x, y, 0.38);
    }
  }
  const framed = new Uint32Array(S * S);
  for (let y = 10; y <= 152; y++) {
    const r = y * S;
    for (let x = 12; x <= 152; x++) {
      const i = r + x;
      if (ringMask[i]) { framed[i] = baseOut[i]; continue; }
      if (ringMask[i - 1] || ringMask[i + 1] || ringMask[i - S] || ringMask[i + S]) {
        framed[i] = y > 92 ? outD : outL;
      }
    }
  }

  // Central blue clock disc
  const cr = 40;
  for (let y = cy - cr - 2; y <= cy + cr + 2; y++) {
    for (let x = cx - cr - 2; x <= cx + cr + 2; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > cr + 1.6) continue;
      const i = y * S + x;
      if (d > cr) { framed[i] = y > cy + 8 ? outD : outL; continue; }
      if (d >= 31.2) {
        const nx = (x - cx) / cr, ny = (y - cy) / cr;
        let v = 0.54 - ny * 0.34 - nx * 0.20;
        if (Math.hypot(nx + 0.38, ny + 0.42) < 0.28) v = 0.96;
        framed[i] = sample(rBlue, clamp(v, 0.08, 1), x, y, 0.4);
      } else {
        const ny = (y - cy) / 31.2;
        let v = 0.88 - ny * 0.22;
        if (d > 27.6) v -= ny < 0 ? 0.24 : -0.06;
        framed[i] = sample(rFace, clamp(v, 0.14, 1), x, y, 0.36);
      }
    }
  }
  // 4 cardinal tick marks (NO numbers!)
  for (const [x0, y0, w, h] of [[80, 56, 4, 7], [80, 103, 4, 7], [56, 81, 7, 4], [103, 81, 7, 4]]) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) framed[y * S + x] = rBlue[1];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(framed);

    const pulseAng = 1.65 + u * Math.PI * 2;
    const handAng = -Math.PI * 0.5 + u * Math.PI * 2;

    // Moving white light glint around outer cyan loop
    for (let y = 18; y <= 148; y++) {
      const r = y * S;
      for (let x = 18; x <= 148; x++) {
        if (!ringMask[r + x]) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d < rIn + 1 || d > rOut - 1) continue;
        let a = Math.atan2(y - cy, x - cx) - pulseAng;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        if (a <= 0.85) buf[r + x] = (a > 0.25 && a < 0.65) ? white : rCyan[7];
      }
    }

    // Steady vertical minute hand + rotating short hour hand
    const hx = cx + Math.cos(handAng) * 20;
    const hy = cy + Math.sin(handAng) * 20;
    for (let y = cy - 28; y <= cy + 28; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        const dMin = sdSeg(x, y, cx, cy, cx, cy - 22);
        const dHr = sdSeg(x, y, cx, cy, hx, hy);
        const d = Math.min(dMin, dHr);
        if (d <= 2.9) buf[y * S + x] = d < 1.2 ? rBlue[3] : rBlue[0];
      }
    }
    // Center hub pin
    for (let y = cy - 6; y <= cy + 6; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 5.2) buf[y * S + x] = d < 2.2 ? white : rBlue[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cron_schedule_hi;
},
function(){
const serverless_bolt_hi = (() => {
  // サーバーレス関数 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function ptInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const rCloud = makeRamp([[22,102,164],[44,148,216],[78,194,248],[144,226,255],[212,246,255],[255,255,255]], 10);
  const rGold = makeRamp([[134,68,12],[204,126,20],[255,204,32],[255,240,126],[255,255,240]], 9);
  const outD = pack(20, 24, 52), outL = pack(48, 114, 178), outGoldD = pack(86, 42, 14);
  const white = pack(255, 255, 255);

  const puffs = [[48, 93, 27], [70, 64, 30], [100, 69, 27], [118, 93, 25], [82, 100, 30]];
  function cloudD(x, y) {
    let m = sdRRect(x, y, 83, 109, 44, 12, 11);
    for (const [px, py, r] of puffs) {
      const d = Math.hypot(x - px, (y - py) * 1.05) - r;
      if (d < m) m = d;
    }
    return m;
  }
  const boltPts = [[90, 48], [58, 90], [80, 90], [70, 126], [110, 77], [87, 77]];

  function bakeScene(mode) {
    const out = new Uint32Array(S * S);
    const m = new Uint8Array(S * S);
    for (let y = 26; y < 134; y++) {
      for (let x = 14; x < 150; x++) {
        const d = cloudD(x, y);
        if (d > 0) continue;
        const i = y * S + x;
        m[i] = 1;
        if (mode === 2 && d > -5.0) { out[i] = white; continue; }
        if (mode === 1 && d > -4.0) { out[i] = rCloud[8]; continue; }
        let v = (mode > 0 ? 0.72 : 0.58) - (y - 38) / 86 * 0.42 - (x - 50) / 140 * 0.14;
        if (Math.hypot(x - 68, y - 54) < 20) v += 0.18;
        if (d > -4.5 && y > 106) v -= 0.24;
        out[i] = sample(rCloud, clamp(v, 0.08, 1), x, y, 0.42);
      }
    }
    for (let y = 25; y < 135; y++) {
      const r = y * S;
      for (let x = 13; x < 151; x++) {
        const i = r + x;
        if (!m[i]) continue;
        const ol = y > 92 ? outD : outL;
        if (!m[i - 1]) out[i - 1] = ol;
        if (!m[i + 1]) out[i + 1] = ol;
        if (!m[i - S]) out[i - S] = ol;
        if (!m[i + S]) out[i + S] = ol;
      }
    }
    m.fill(0);
    for (let y = 45; y <= 130; y++) {
      for (let x = 54; x <= 114; x++) {
        if (!ptInPoly(x, y, boltPts)) continue;
        const i = y * S + x;
        m[i] = 1;
        if (mode === 2) { out[i] = Math.hypot(x - 84, y - 86) < 24 ? white : rGold[7]; }
        else {
          let v = (mode === 1 ? 0.88 : 0.72) - (y - 48) / 78 * 0.36;
          if (x < 80 && y < 90) v += 0.14;
          out[i] = sample(rGold, clamp(v, 0.14, 1), x, y, 0.35);
        }
      }
    }
    for (let y = 44; y <= 131; y++) {
      const r = y * S;
      for (let x = 53; x <= 115; x++) {
        const i = r + x;
        if (!m[i]) continue;
        if (!m[i - 1]) out[i - 1] = outGoldD;
        if (!m[i + 1]) out[i + 1] = outGoldD;
        if (!m[i - S]) out[i - S] = outGoldD;
        if (!m[i + S]) out[i + S] = outGoldD;
      }
    }
    return out;
  }
  const sNormal = bakeScene(0);
  const sGlow = bakeScene(1);
  const sPeak = bakeScene(2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const fAmt = (u >= 0.28 && u < 0.72) ? Math.sin(((u - 0.28) / 0.44) * Math.PI) : 0;
    const src = fAmt > 0.75 ? sPeak : fAmt > 0.35 ? sGlow : sNormal;
    const bob = Math.round(Math.sin(u * Math.PI * 2) * 3.0);

    buf.fill(0);
    for (let y = 24; y < 136; y++) {
      const ty = y + bob;
      if (ty < 2 || ty >= S - 2) continue;
      buf.set(src.subarray(y * S, y * S + S), ty * S);
    }
    if (fAmt > 0.75) {
      const cy = 84 + bob;
      for (let k = -8; k <= 8; k++) {
        buf[cy * S + 84 + k] = white;
        buf[(cy + k) * S + 84] = white;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return serverless_bolt_hi;
},
function(){
const console_inspect_hi = (() => {
  // 要素インスペクタ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function ptInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const rCyan = makeRamp([[18,96,154],[32,148,208],[68,200,248],[158,236,255],[255,255,255]], 9);
  const rFill = makeRamp([[178,224,252],[204,238,255],[228,246,255]], 5);
  const rPtr = makeRamp([[142,158,192],[196,210,236],[236,244,255],[255,255,255]], 7);
  const outD = pack(22, 22, 46), outL = pack(26, 76, 134), white = pack(255, 255, 255);
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const nudge = u < 0.35 ? ease(u / 0.35) : u < 0.65 ? 1 : 1 - ease((u - 0.65) / 0.35);
    const glow = nudge > 0.35;
    const dashOff = Math.floor(t * 0.75);

    // Soft pale-blue interior glow fill when pointer enters
    if (glow) {
      for (let y = 38; y <= 118; y++) {
        for (let x = 38; x <= 118; x++) {
          if (sdRRect(x, y, 78, 78, 41, 41, 8) <= 0) {
            buf[y * S + x] = sample(rFill, nudge > 0.72 ? 0.85 - (y - 38) * 0.005 : 0.35 - (y - 38) * 0.003, x, y, 0.35);
          }
        }
      }
    }

    // Thick rounded dashed cyan selection frame
    const x0 = 26, y0 = 26, sz = 104, cx = 78, cy = 78;
    for (let y = y0 - 2; y <= y0 + sz + 2; y++) {
      for (let x = x0 - 2; x <= x0 + sz + 2; x++) {
        const dO = sdRRect(x, y, cx, cy, 52, 52, 16);
        const dI = sdRRect(x, y, cx, cy, 41, 41, 9);
        if (dO > 1.4 || dI < -1.4) continue;
        // Marching-ants perimeter coordinate
        let k;
        if (y < y0 + 14) k = x - x0;
        else if (x > x0 + sz - 14) k = sz + (y - y0);
        else if (y > y0 + sz - 14) k = sz * 2 + (x0 + sz - x);
        else k = sz * 3 + (y0 + sz - y);
        const mod = ((k + dashOff) % 28 + 28) % 28;
        if (mod >= 16) continue;
        if (dO > 0 || dI < 0) { buf[y * S + x] = y > 96 ? outD : outL; continue; }
        buf[y * S + x] = sample(rCyan, (glow ? 0.78 : 0.62) - (y - y0) / sz * 0.32, x, y, 0.35);
      }
    }

    // Crisp angled white mouse arrow pointer entering from lower right
    const ax = Math.round(104 - nudge * 18);
    const ay = Math.round(104 - nudge * 18);
    const ptr = [
      [ax, ay], [ax + 39, ay + 16], [ax + 24, ay + 24],
      [ax + 36, ay + 36], [ax + 28, ay + 44], [ax + 16, ay + 31], [ax + 8, ay + 44]
    ];
    tmpM.fill(0);
    const minX = Math.max(4, ax - 2), maxX = Math.min(S - 5, ax + 42);
    const minY = Math.max(4, ay - 2), maxY = Math.min(S - 5, ay + 46);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (!ptInPoly(x, y, ptr)) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        buf[i] = sample(rPtr, clamp(0.95 - ((y - ay) * 0.012 + (x - ax) * 0.004), 0.25, 1), x, y, 0.28);
      }
    }
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outD;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }
    if (ax + 4 < S - 4 && ay + 6 < S - 4) buf[(ay + 6) * S + (ax + 4)] = white;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return console_inspect_hi;
},
function(){
const passkey_auth_hi = (() => {
  // パスキー認証 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }

  const rGreen = makeRamp([[12,78,48],[22,126,78],[42,196,112],[126,246,174],[228,255,238],[255,255,255]], 10);
  const rBlue = makeRamp([[14,48,134],[24,86,192],[48,142,244],[118,204,255],[214,244,255],[255,255,255]], 10);
  const rGold = makeRamp([[104,56,10],[176,104,18],[242,182,36],[255,224,96],[255,248,186],[255,255,250]], 10);
  const outD = pack(20, 22, 42), outL = pack(48, 114, 92), outGoldD = pack(78, 38, 10);
  const white = pack(255, 255, 255);

  const cx = 82, cy = 82, rOut = 61, rIn = 51;
  const baseOut = new Uint32Array(S * S);
  const ringMask = new Uint8Array(S * S);
  for (let y = 18; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > rOut + 1.6) continue;
      const i = y * S + x;
      if (d >= rIn && d <= rOut + 1.6) {
        if (d > rOut || d < rIn) { baseOut[i] = y > 92 ? outD : outL; continue; }
        ringMask[i] = 1;
        baseOut[i] = sample(rGreen, clamp(0.68 - (y - 20) / 120 * 0.42, 0.08, 1), x, y, 0.35);
      }
    }
  }
  // Blue person bust inside ring
  const bx = 77, shY = 118, hdY = 64, hdR = 18.6;
  const bustM = new Uint8Array(S * S);
  for (let y = 42; y <= 130; y++) {
    for (let x = 36; x <= 118; x++) {
      const inRing = Math.hypot(x - cx, y - cy) <= 47.5;
      const inSh = inRing && y >= 85 && Math.hypot((x - bx) / 34.5, (y - shY) / 32) <= 1.0;
      const inHd = Math.hypot(x - bx, y - hdY) <= hdR;
      if (!inSh && !inHd) continue;
      const i = y * S + x;
      bustM[i] = 1;
      if (inHd) {
        const nx = (x - bx) / hdR, ny = (y - hdY) / hdR;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.24 + nz * 0.46 - nx * 0.26 - ny * 0.34;
        if (Math.hypot(nx + 0.32, ny + 0.34) < 0.28) v = 1.0;
        baseOut[i] = sample(rBlue, clamp(v, 0.06, 1), x, y, 0.38);
      } else {
        const nx = (x - bx) / 34.5, ny = (y - shY) / 32;
        let v = 0.56 - ny * 0.24 - nx * 0.28;
        if (ny < -0.58 && nx < -0.15) v += 0.24;
        baseOut[i] = sample(rBlue, clamp(v, 0.08, 1), x, y, 0.4);
      }
    }
  }
  for (let y = 41; y <= 131; y++) {
    const r = y * S;
    for (let x = 35; x <= 119; x++) {
      const i = r + x;
      if (!bustM[i]) continue;
      if (!bustM[i - 1]) baseOut[i - 1] = outD;
      if (!bustM[i + 1]) baseOut[i + 1] = outD;
      if (!bustM[i - S]) baseOut[i - S] = outD;
      if (!bustM[i + S]) baseOut[i + S] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(baseOut);

    const sweep = -Math.PI * 0.5 + u * Math.PI * 2;
    const keyRot = u < 0.35 ? ease(u / 0.35) * 0.35 : u < 0.65 ? 0.35 : (1 - ease((u - 0.65) / 0.35)) * 0.35;

    // Sweeping clockwise highlight arc on green ring
    for (let y = 18; y <= 146; y++) {
      const r = y * S;
      for (let x = 18; x <= 146; x++) {
        if (!ringMask[r + x]) continue;
        let a = Math.atan2(y - cy, x - cx) - sweep;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        if (a <= 1.40) buf[r + x] = (a > 0.55 && a < 1.25) ? white : rGreen[8];
      }
    }

    // Small golden key overlapping lower-right
    const kx = 100, ky = 106, ang = -0.55 + keyRot;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const kp = (lx, ly) => [kx + lx * ca - ly * sa, ky + lx * sa + ly * ca];
    const s0 = kp(7, 0), s1 = kp(36, 0);
    const t1a = kp(23, 0), t1b = kp(23, 12);
    const t2a = kp(33, 0), t2b = kp(33, 14);
    for (let y = 78; y <= 138; y++) {
      for (let x = 80; x <= 148; x++) {
        const dShaft = sdSeg(x, y, s0[0], s0[1], s1[0], s1[1]) - 4.2;
        const dT1 = sdSeg(x, y, t1a[0], t1a[1], t1b[0], t1b[1]) - 3.2;
        const dT2 = sdSeg(x, y, t2a[0], t2a[1], t2b[0], t2b[1]) - 3.2;
        const dBow = Math.hypot(x - kx, y - ky) - 14.0;
        const d = Math.min(dShaft, dT1, dT2, dBow);
        if (d > 1.5) continue;
        const i = y * S + x;
        if (d > 0) { buf[i] = outGoldD; continue; }
        const dh = Math.hypot(x - kx, y - ky);
        if (dh < 5.2) { buf[i] = dh > 3.6 ? outGoldD : outD; continue; }
        let v = 0.72 - (y - ky + 14) / 38 * 0.44;
        if (dBow <= 0) v = 0.62 - (y - ky) * 0.025 - (x - kx) * 0.015;
        if (dBow > -3 && dBow <= 0 && y < ky) v += 0.22;
        buf[i] = sample(rGold, clamp(v, 0.08, 1), x, y, 0.36);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return passkey_auth_hi;
},
function(){
const magic_link_mail_hi = (() => {
  // マジックリンク認証 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function ptInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function star4Dist(px, py, cx, cy, r) {
    const ax = Math.abs(px - cx) / r, ay = Math.abs(py - cy) / r;
    if (ax > 1.05 || ay > 1.05) return 5;
    return (Math.pow(ax, 0.56) + Math.pow(ay, 0.56) - 1.0) * r * 0.65;
  }

  const rPaper = makeRamp([[118,136,174],[168,184,218],[212,224,244],[238,244,254],[255,255,255]], 9);
  const rBlue = makeRamp([[14,48,134],[26,88,194],[50,144,244],[122,208,255],[214,244,255],[255,255,255]], 10);
  const rGold = makeRamp([[134,62,12],[204,122,22],[255,198,38],[255,244,148],[255,255,244]], 9);
  const outD = pack(24, 22, 46), outL = pack(42, 54, 92), outGoldD = pack(86, 38, 12);
  const white = pack(255, 255, 255);

  const backBuf = new Uint32Array(S * S);
  const backM = new Uint8Array(S * S);
  const flapPts = [[22, 74], [82, 27], [142, 74]];
  for (let y = 25; y <= 75; y++) {
    for (let x = 20; x <= 144; x++) {
      if (!ptInPoly(x, y, flapPts)) continue;
      backM[y * S + x] = 1;
      backBuf[y * S + x] = sample(rPaper, 0.36 - (y - 27) * 0.005, x, y, 0.35);
    }
  }
  const pocketBuf = new Uint32Array(S * S);
  const pocketM = new Uint8Array(S * S);
  for (let y = 73; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = sdRRect(x, y, 82, 106.5, 60, 33.5, 9);
      if (d > 0) continue;
      const i = y * S + x;
      pocketM[i] = 1;
      let v = 0.88 - (y - 73) / 67 * 0.24;
      const dLeft = sdSeg(x, y, 22, 74, 82, 113);
      const dRight = sdSeg(x, y, 142, 74, 82, 113);
      const dBL = sdSeg(x, y, 22, 138, 65, 102);
      const dBR = sdSeg(x, y, 142, 138, 99, 102);
      if (dLeft < 1.8 || dRight < 1.8 || dBL < 1.5 || dBR < 1.5) v = 0.14;
      else if (dLeft < 3.4 || dRight < 3.4) v += 0.16;
      if (y > 134) v = 0.22;
      pocketBuf[i] = sample(rPaper, clamp(v, 0.06, 1), x, y, 0.38);
    }
  }
  const tmpM = new Uint8Array(S * S);

  function drawLink(cx, cy) {
    const rx = 18.5, ry = 10.2, ang = 0.64;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const x0 = Math.floor(cx - 24), x1 = Math.ceil(cx + 24);
    const y0 = Math.floor(cy - 24), y1 = Math.ceil(cy + 24);
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpM.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const ell = Math.hypot(lx / rx, ly / ry);
        if (ell >= 0.56 && ell <= 1.18) {
          tmpM[y * S + x] = 1;
          buf[y * S + x] = sample(rBlue, clamp(0.76 - (y - cy) / 22 * 0.44 - Math.abs(ell - 0.87) * 0.45, 0.1, 1), x, y, 0.36);
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outD;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const floatY = Math.sin(u * Math.PI * 2) * 6.0;
    const twinkle = (u >= 0.18 && u < 0.32) || (u >= 0.56 && u < 0.70);

    // Back open flap
    for (let y = 25; y <= 75; y++) {
      const r = y * S;
      for (let x = 20; x <= 144; x++) {
        const i = r + x;
        if (!backM[i]) continue;
        buf[i] = backBuf[i];
        if (!backM[i - 1]) buf[i - 1] = outD;
        if (!backM[i + 1]) buf[i + 1] = outD;
        if (!backM[i - S]) buf[i - S] = outD;
      }
    }

    // Two rising interlocking blue chain links
    drawLink(62, 63 + floatY);
    drawLink(89, 45 + floatY);

    // Front pocket of envelope (covers lower edge of rising links)
    for (let y = 73; y <= 140; y++) {
      const r = y * S;
      for (let x = 22; x <= 142; x++) {
        const i = r + x;
        if (!pocketM[i]) continue;
        buf[i] = pocketBuf[i];
        const ol = y > 118 ? outD : outL;
        if (!pocketM[i - 1]) buf[i - 1] = ol;
        if (!pocketM[i + 1]) buf[i + 1] = ol;
        if (!pocketM[i - S]) buf[i - S] = outL;
        if (!pocketM[i + S]) buf[i + S] = outD;
      }
    }

    // Twinkling golden 4-point star at upper right
    const scx = 123, scy = Math.round(44 + floatY * 0.5), sr = twinkle ? 18 : 13;
    const sx0 = scx - 20, sx1 = scx + 20, sy0 = scy - 20, sy1 = scy + 20;
    for (let y = sy0 - 1; y <= sy1 + 1; y++) tmpM.fill(0, y * S + sx0 - 1, y * S + sx1 + 2);
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (star4Dist(x, y, scx, scy, sr) > 0) continue;
        tmpM[y * S + x] = 1;
        const ax = (x - scx) / sr, ay = (y - scy) / sr;
        buf[y * S + x] = sample(rGold, clamp(0.96 - Math.hypot(ax, ay) * 0.52, 0.1, 1), x, y, 0.35);
      }
    }
    for (let y = sy0; y <= sy1; y++) {
      const r = y * S;
      for (let x = sx0; x <= sx1; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outGoldD;
        if (!tmpM[i + 1]) buf[i + 1] = outGoldD;
        if (!tmpM[i - S]) buf[i - S] = outGoldD;
        if (!tmpM[i + S]) buf[i + S] = outGoldD;
      }
    }
    if (twinkle) {
      for (const [gx, gy] of [[108, 28], [139, 58]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rGold[6]; buf[(gy + 1) * S + gx] = rGold[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magic_link_mail_hi;
}
]);
