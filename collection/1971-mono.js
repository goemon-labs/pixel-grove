window.pixelBatch("1971-mono",[
function(){
const zucchini_mono = (() => {
  // ズッキーニ　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Soft gently-curved organic gourd axis from plump bottom-left (41, 116) to neck (109, 48)
  const ax = 41, ay = 116, bx = 109, by = 48;
  const adx = bx - ax, ady = by - ay;
  const alen = Math.sqrt(adx * adx + ady * ady);
  const ux = adx / alen, uy = ady / alen;
  const nx = -uy, ny = ux;

  const bx0 = 12, by0 = 24, bw = 124, bh = 122;
  const bodyBuf = new Uint8Array(bw * bh);
  // Pre-bake quantized cylindrical coords (-127..127 and 0..100) for zero-float frame updates!
  const bodyVq = new Int8Array(bw * bh);
  const bodyUq = new Uint8Array(bw * bh);

  for (let ly = 0; ly < bh; ly++) {
    const y = by0 + ly;
    for (let lx = 0; lx < bw; lx++) {
      const x = bx0 + lx;
      const rx = x - ax, ry = y - ay;
      const t = (rx * ux + ry * uy) / alen;
      if (t < -0.32 || t > 1.07) continue;
      const bend = Math.sin(clamp(t, 0, 1) * Math.PI) * 3.8;
      const rBase = 26.8 - clamp(t, 0, 1) * 10.2 + Math.sin(clamp(t, 0, 1) * Math.PI) * 1.4;
      const perp = (rx * nx + ry * ny) + bend;
      let d;
      if (t < 0) {
        const px = ax - nx * bend, py = ay - ny * bend;
        d = rBase - Math.sqrt((x - px) ** 2 + (y - py) ** 2);
      } else if (t > 1) {
        d = rBase - Math.sqrt((x - bx) ** 2 + (y - by) ** 2);
      } else {
        d = rBase - Math.abs(perp);
      }
      if (d < 0) continue;
      const idx = ly * bw + lx;
      if (d < 2.8) { bodyBuf[idx] = 2; continue; }
      const v = clamp(perp / Math.max(1, rBase), -1, 1);
      bodyVq[idx] = Math.round(v * 100);
      bodyUq[idx] = (t > 0.12 && t < 0.88) ? (t < 0.46 || t > 0.56 ? Math.round((t < 0.5 ? Math.sin((t - 0.12) / 0.34 * Math.PI) : Math.sin((t - 0.56) / 0.32 * Math.PI)) * 16) : 0) : 0;

      const bm = bayer[y & 3][x & 3];
      const stripe = Math.sin(v * 11.0 + Math.sin(t * 7.5) * 0.45);
      const sp = hash2(Math.floor(x / 2), Math.floor(y / 2));
      let density = 9.2 - v * 4.2 + (stripe > 0.30 ? 2.4 : -1.5);
      if (v < -0.45) density += 2.2;
      if (v < -0.78 && v > -0.92 && t > 0.06 && t < 0.90) density -= 4.2;
      if (t < 0.0) density += (-t) * 7.5;
      if (sp > 0.85 && v > -0.3) density -= 4.0;
      else if (sp < 0.12 && v < 0.3) density += 2.0;
      const scarD2 = (x - 24) ** 2 + (y - 131) ** 2;
      if (scarD2 < 14) { bodyBuf[idx] = scarD2 < 5 ? 1 : 2; bodyUq[idx] = 0; continue; }
      bodyBuf[idx] = bm < density ? 2 : 1;
    }
  }

  // Sculpted chunky flared yellow-green stem (stalk)
  const sx0 = 88, sy0 = 12, sw = 58, sh = 58;
  const stalkBuf = new Uint8Array(sw * sh);
  const stAx = 104, stAy = 52, stBx = 131, stBy = 25;
  const sdx = stBx - stAx, sdy = stBy - stAy;
  const slen = Math.sqrt(sdx * sdx + sdy * sdy);
  const sux = sdx / slen, suy = sdy / slen;
  const snx = -suy, sny = sux;
  for (let ly = 0; ly < sh; ly++) {
    const y = sy0 + ly;
    for (let lx = 0; lx < sw; lx++) {
      const x = sx0 + lx;
      const rx = x - stAx, ry = y - stAy;
      const u = (rx * sux + ry * suy) / slen;
      if (u < -0.14 || u > 1.08) continue;
      const perp = rx * snx + ry * sny;
      const flare = Math.max(0, 1 - u * 2.5) * 12.5;
      const bulge = u > 0.72 ? Math.sin((u - 0.72) / 0.32 * Math.PI) * 2.2 : 0;
      const halfW = 7.4 + flare + bulge;
      const scallop = u < 0.34 ? Math.sin(perp * 0.44) * 3.0 : 0;
      const d = Math.min(halfW - Math.abs(perp), (0.98 - u) * slen, (u + 0.08) * slen + scallop);
      if (d < 0) continue;
      const idx = ly * sw + lx;
      if (d < 2.5) { stalkBuf[idx] = 2; continue; }
      const bm = bayer[y & 3][x & 3];
      if (u > 0.84) { stalkBuf[idx] = bm < 1.2 ? 2 : 1; continue; }
      const ridge = Math.sin(perp * 0.72);
      if (Math.abs(ridge) < 0.16 && u > 0.12) { stalkBuf[idx] = 2; continue; }
      stalkBuf[idx] = bm < (3.0 - (perp / halfW) * 2.2 + (ridge > 0.4 ? -2.0 : 1.5)) ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Ultra-fast 16.16 fixed-point integer rotation (zero float / Math.round inside inner loops!)
  return function(frame = 0) {
    const t = ((frame % 50) + 50) % 50;
    data.fill(0);
    const turn = pulse(t, 3, 17, 23, 43);

    const bcx = 74, bcy = 82;
    const bAng = -0.09 * turn;
    const cdx = (Math.cos(bAng) * 65536) | 0;
    const sdxI = (Math.sin(bAng) * 65536) | 0;
    const targetVq = (42 - turn * 44) | 0;
    const baseBx = ((bcx - bx0) * 65536 + 32768) | 0;
    const baseBy = ((bcy - by0) * 65536 + 32768) | 0;

    const px0B = 10, py0B = 18;
    let rfx = baseBx + (px0B - bcx) * cdx + (py0B - bcy) * sdxI;
    let rfy = baseBy - (px0B - bcx) * sdxI + (py0B - bcy) * cdx;
    for (let py = py0B; py < 146; py++) {
      let fx = rfx, fy = rfy;
      const dstRow = py * size;
      const byRow = bayer[py & 3];
      for (let px = px0B; px < 140; px++) {
        const ix = fx >> 16;
        const iy = fy >> 16;
        if (ix >= 0 && ix < bw && iy >= 0 && iy < bh) {
          const si = iy * bw + ix;
          let v = bodyBuf[si];
          if (v) {
            const bulge = bodyUq[si];
            if (bulge) {
              const dv = bodyVq[si] - targetVq;
              const ad = dv < 0 ? -dv : dv;
              if (ad < bulge) v = 1;
              else if (ad < bulge + 6 && byRow[px & 3] < 4) v = 1;
            }
            data[dstRow + px] = v === 2 ? BLACK : WHITE;
          }
        }
        fx += cdx;
        fy -= sdxI;
      }
      rfx += sdxI;
      rfy += cdx;
    }

    const scx = 109, scy = 48;
    const sAng = 0.14 * turn;
    const scdx = (Math.cos(sAng) * 65536) | 0;
    const ssdx = (Math.sin(sAng) * 65536) | 0;
    const offS = Math.round(turn * 1.5);
    const baseSx = ((scx - sx0) * 65536 + 32768) | 0;
    const baseSy = ((scy - sy0) * 65536 + 32768) | 0;
    const px0S = 84, py0S = 8;
    let srfx = baseSx + (px0S - scx + offS) * scdx + (py0S - scy + offS) * ssdx;
    let srfy = baseSy - (px0S - scx + offS) * ssdx + (py0S - scy + offS) * scdx;
    for (let py = py0S; py < 74; py++) {
      let fx = srfx, fy = srfy;
      const dstRow = py * size;
      for (let px = px0S; px < 148; px++) {
        const ix = fx >> 16;
        const iy = fy >> 16;
        if (ix >= 0 && ix < sw && iy >= 0 && iy < sh) {
          const v = stalkBuf[iy * sw + ix];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
        fx += scdx;
        fy -= ssdx;
      }
      srfx += ssdx;
      srfy += scdx;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return zucchini_mono;
},
function(){
const radish_mono = (() => {
  // ラディッシュ　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 1. Plump round radish root + white bottom tip + cute curly whisker tail
  const rx0 = 32, ry0 = 48, rw = 94, rh = 96;
  const rootBuf = new Uint8Array(rw * rh);
  const cx = 78, cy = 87;
  const tailPts = [[78, 119, 5.2], [80, 126, 3.8], [76, 133, 2.7], [70, 139, 1.9]];

  for (let ly = 0; ly < rh; ly++) {
    const y = ry0 + ly;
    for (let lx = 0; lx < rw; lx++) {
      const x = rx0 + lx;
      const ty = (y - cy) / 36;
      const taper = ty > 0 ? 1 - ty * 0.22 : 1 + ty * 0.03;
      const tx = (x - cx) / (40 * Math.max(0.4, taper));
      const q = tx * tx + ty * ty;
      let dGlobe = q <= 1.2 ? (1 - Math.sqrt(q)) * 37 : -10;
      const dip = Math.max(0, 1 - Math.abs(x - cx) / 14) * (y < 60 ? 2.5 : 0);
      dGlobe -= dip;

      let dTail = -10;
      if (y > 115 && x > 64 && x < 88) {
        for (let i = 0; i < tailPts.length - 1; i++) {
          const a = tailPts[i], b = tailPts[i + 1];
          const dx = b[0] - a[0], dy = b[1] - a[1];
          const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
          const r = a[2] + (b[2] - a[2]) * u;
          const sd = r - Math.sqrt((x - (a[0] + dx * u)) ** 2 + (y - (a[1] + dy * u)) ** 2);
          if (sd > dTail) dTail = sd;
        }
      }
      const d = Math.max(dGlobe, dTail);
      if (d < 0) continue;
      const idx = ly * rw + lx;
      const bm = bayer[y & 3][x & 3];
      if (d < (dTail > dGlobe ? 2.0 : 2.8)) { rootBuf[idx] = 2; continue; }
      if (dTail >= dGlobe || y > 114) {
        rootBuf[idx] = (x > 79 && bm < 3.0) ? 2 : 1;
        continue;
      }

      const lxn = (x - cx) / 39, lyn = (y - cy) / 35;
      // Bold crisp glossy highlight crescent + droplet glint on upper-left shoulder
      const h1 = ((x - 58) / 10.5) ** 2 + ((y - 72) / 6.8) ** 2;
      const h2 = ((x - 51) / 3.8) ** 2 + ((y - 84) / 3.4) ** 2;
      if (h1 < 1.0 || h2 < 1.0) { rootBuf[idx] = 1; continue; }
      // Smooth red-to-white bottom fade
      if (lyn > 0.34) {
        const fade = clamp((0.68 - lyn) / 0.34, 0, 1);
        rootBuf[idx] = bm < (fade * 7.6 + (lxn > 0.35 ? 2.5 : 0)) ? 2 : 1;
        continue;
      }
      let density = 6.8 + lxn * 3.8 + lyn * 2.2;
      if (y < 61) density += (61 - y) * 0.42;
      if (d < 6.0 && lxn < -0.15 && lyn > 0) density -= 3.8;
      rootBuf[idx] = bm < density ? 2 : 1;
    }
  }

  // 2. Lush organic deeply-lobed rounded green radish leaves (overlapping curved puff-lobes!)
  const lx0 = 26, ly0 = 10, lw = 106, lh = 56;
  const leavesBuf = new Uint8Array(lw * lh);
  // Each leaf is a smooth chain of plump rounded overlapping leaf-lobes [x, y, r, leafId]
  const blobs = [
    // Left arching leaf (0)
    [71, 52, 6.2, 0], [63, 44, 8.2, 0], [54, 38, 9.6, 0], [45, 32, 10.2, 0],
    [39, 28, 7.6, 0], [48, 25, 7.4, 0],
    // Right arching leaf (2)
    [85, 52, 6.2, 2], [94, 44, 8.4, 2], [103, 38, 9.8, 2], [112, 33, 10.0, 2],
    [118, 29, 7.4, 2], [108, 26, 7.2, 2],
    // Center tall waving leaf (1)
    [78, 51, 7.0, 1], [79, 41, 10.0, 1], [82, 31, 11.4, 1], [82, 21, 9.2, 1],
    [73, 27, 8.2, 1], [91, 28, 7.8, 1]
  ];
  const leafMidribs = [
    [73, 52, 42, 29],
    [78, 52, 82, 22],
    [83, 52, 114, 30]
  ];

  for (let ly = 0; ly < lh; ly++) {
    const y = ly0 + ly;
    for (let lx = 0; lx < lw; lx++) {
      const x = lx0 + lx;
      let bestD = -10, bestLeaf = -1;
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const dx = x - b[0], dy = y - b[1];
        const d2 = dx * dx + dy * dy;
        const r = b[2];
        if (d2 > r * r) continue;
        const sd = r - Math.sqrt(d2);
        if (sd > bestD) { bestD = sd; bestLeaf = b[3]; }
      }
      if (bestD < 0) continue;
      const idx = ly * lw + lx;
      if (bestD < 2.5) { leavesBuf[idx] = 2; continue; }
      const bm = bayer[y & 3][x & 3];
      // Subtle organic curved midrib vein
      const mr = leafMidribs[bestLeaf];
      const mdx = mr[2] - mr[0], mdy = mr[3] - mr[1];
      const mu = clamp(((x - mr[0]) * mdx + (y - mr[1]) * mdy) / (mdx * mdx + mdy * mdy), 0, 1);
      if (mu < 0.85) {
        const qx = x - (mr[0] + mdx * mu), qy = y - (mr[1] + mdy * mu);
        if (qx * qx + qy * qy < (1.6 - mu * 0.7) ** 2) {
          leavesBuf[idx] = 1; continue;
        }
      }
      // Richer botanical shading with bright sun-lit upper scalloped rims
      let density = 5.4 + (bestLeaf === 1 ? -0.6 : 0.8) + (y - 22) * 0.11;
      if (y < 30 && bestD < 5.2) density -= 3.2;
      leavesBuf[idx] = bm < density ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    data.fill(0);
    const lean = Math.sin(t * Math.PI / 23);
    const hop = Math.round(3 * pulse(t, 9, 14, 15, 22));

    for (let ly = 0; ly < rh; ly++) {
      const dstRow = (ry0 + ly) * size;
      const srcRow = ly * rw;
      for (let lx = 0; lx < rw; lx++) {
        const v = rootBuf[srcRow + lx];
        if (v) data[dstRow + rx0 + lx] = v === 2 ? BLACK : WHITE;
      }
    }
    for (let ly = 0; ly < lh; ly++) {
      const y = ly0 + ly;
      const py = y - hop;
      if (py < 0 || py >= size) continue;
      const sx = Math.round(Math.max(0, 58 - y) * lean * 0.22);
      const srcRow = ly * lw, dstRow = py * size;
      for (let lx = 0; lx < lw; lx++) {
        const v = leavesBuf[srcRow + lx];
        if (v) data[dstRow + lx0 + lx + sx] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return radish_mono;
},
function(){
const bokchoy_mono = (() => {
  // チンゲンサイ　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeLayer(ox, oy, w, h) {
    return { ox, oy, w, h, buf: new Uint8Array(w * h) };
  }

  // Lush organically scalloped bok choy leaf blade built from 3 overlapping rounded lobes + stalk + veins!
  function bakeLeaf(cx, cy, rMain, neckX, neckY, toneBias) {
    const lobes = [
      [cx, cy, rMain],
      [cx - rMain * 0.56, cy + rMain * 0.14, rMain * 0.66],
      [cx + rMain * 0.56, cy + rMain * 0.14, rMain * 0.66],
      [cx - rMain * 0.25, cy - rMain * 0.44, rMain * 0.64],
      [cx + rMain * 0.25, cy - rMain * 0.44, rMain * 0.64]
    ];
    let x0 = Math.min(cx - rMain * 1.3, neckX - 12);
    let x1 = Math.max(cx + rMain * 1.3, neckX + 12);
    let y0 = Math.min(cy - rMain * 1.25, neckY - 10);
    let y1 = Math.max(cy + rMain * 1.1, neckY + 10);
    x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(size - 1, Math.ceil(x1));
    y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(size - 1, Math.ceil(y1));
    const layer = makeLayer(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    const mdx = cx - neckX, mdy = cy - neckY;
    const mlen2 = mdx * mdx + mdy * mdy;
    for (let ly = 0; ly < layer.h; ly++) {
      const y = y0 + ly;
      for (let lx = 0; lx < layer.w; lx++) {
        const x = x0 + lx;
        let d = -10;
        for (let i = 0; i < lobes.length; i++) {
          const lb = lobes[i];
          const qx = x - lb[0], qy = y - lb[1];
          const d2 = qx * qx + qy * qy;
          if (d2 <= lb[2] * lb[2]) {
            const sd = lb[2] - Math.sqrt(d2);
            if (sd > d) d = sd;
          }
        }
        const u = clamp(((x - neckX) * mdx + (y - neckY) * mdy) / mlen2, 0, 1);
        const px = neckX + mdx * u, py = neckY + mdy * u;
        const rStalk = 8 + u * 10;
        const dStalk = rStalk - Math.sqrt((x - px) ** 2 + (y - py) ** 2);
        if (dStalk > d) d = dStalk;
        if (d < 0) continue;

        const idx = ly * layer.w + lx;
        if (d < 2.6) { layer.buf[idx] = 2; continue; }
        const bm = bayer[y & 3][x & 3];
        const distRib = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
        if (distRib < (2.4 - u * 1.1) && u < 0.88) {
          layer.buf[idx] = bm < 0.8 ? 2 : 1; continue;
        }
        // Subtle organic angled light vein ticks inside upper blade
        const perpX = (x - cx), perpY = (y - cy);
        if (d > 4.5 && Math.abs(perpX) > 4 && Math.abs(perpX) < rMain * 0.72) {
          const vWave = Math.abs(Math.sin((perpY * 0.14 - Math.abs(perpX) * 0.09) * Math.PI));
          if (vWave > 0.94) { layer.buf[idx] = 1; continue; }
        }
        let density = 7.4 + toneBias + (y - (cy - rMain)) / (rMain * 2.2) * 3.0;
        const hlQ = ((x - (cx - rMain * 0.25)) / (rMain * 0.5)) ** 2 + ((y - (cy - rMain * 0.35)) / (rMain * 0.4)) ** 2;
        if (hlQ < 1.0) density -= 3.6;
        if (d < 5.0 && y < cy + 2) density -= 2.6;
        layer.buf[idx] = bm < density ? 2 : 1;
      }
    }
    return layer;
  }

  const midLeaf = bakeLeaf(78, 43, 21, 78, 86, -0.4);
  const leftLeaf = bakeLeaf(47, 63, 19, 70, 96, 1.1);
  const rightLeaf = bakeLeaf(109, 64, 19, 86, 96, 1.5);

  // Foreground plump bulbous white-green petiole vase
  const sx0 = 36, sy0 = 66, sw = 84, sh = 74;
  const stemBuf = new Uint8Array(sw * sh);
  const bcy = 109;
  for (let ly = 0; ly < sh; ly++) {
    const y = sy0 + ly;
    for (let lx = 0; lx < sw; lx++) {
      const x = sx0 + lx;
      const ty = (y - bcy) / 27;
      const neckR = y < 98 ? Math.max(18, 34 - (98 - y) * 0.48) : 34;
      const bulbQ = ((x - 78) / 34) ** 2 + ((y - 109) / 26) ** 2;
      const dBulb = bulbQ <= 1.25 ? (1 - Math.sqrt(bulbQ)) * 30 : -10;
      const dNeck = y <= 108 && y >= 72 ? (neckR - Math.abs(x - 78)) : -10;
      const tipQ = ((x - 78) / 14) ** 2 + ((y - 78) / 12) ** 2;
      const dTip = tipQ <= 1.2 ? (1 - Math.sqrt(tipQ)) * 12 : -10;
      const d = Math.max(dBulb, dNeck, dTip);
      if (d < 0) continue;

      const idx = ly * sw + lx;
      const bm = bayer[y & 3][x & 3];
      if (y > 130 && Math.abs(x - 78) < 16) {
        stemBuf[idx] = d < 2.2 || y < 131.5 ? 2 : (bm < 6.5 ? 2 : 1);
        continue;
      }
      if (d < 2.7) { stemBuf[idx] = 2; continue; }

      const relY = (y - 102) / 30;
      const seamX = 13.5 + (1 - relY * relY) * 5.2;
      if (Math.abs(Math.abs(x - 78) - seamX) < 1.1 && y > 76 && y < 129) {
        stemBuf[idx] = bm < 11.5 ? 2 : 1; continue;
      }
      const seam2X = 24.0 + (1 - relY * relY) * 3.8;
      if (Math.abs(Math.abs(x - 78) - seam2X) < 0.9 && y > 88 && y < 124) {
        stemBuf[idx] = bm < 8.0 ? 2 : 1; continue;
      }

      const nx = (x - 78) / 34;
      let density = 0.6 + (nx > 0 ? nx * 3.2 : -nx * 1.4);
      if (ty > 0.45) density += (ty - 0.45) * 4.8;
      if (x > 67 && x < 77 && y > 82 && y < 122) density = 0.0;
      stemBuf[idx] = bm < density ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Ultra-fast 16.16 fixed-point integer rotation!
  function blitRot(layer, cx, cy, angle) {
    const { ox, oy, w, h, buf } = layer;
    const cdx = (Math.cos(angle) * 65536) | 0;
    const sdx = (Math.sin(angle) * 65536) | 0;
    const x0 = Math.max(0, ox - 8), x1 = Math.min(size - 1, ox + w + 8);
    const y0 = Math.max(0, oy - 6), y1 = Math.min(size - 1, oy + h + 6);
    const bx = ((cx - ox) * 65536 + 32768) | 0;
    const by = ((cy - oy) * 65536 + 32768) | 0;
    let rfx = bx + (x0 - cx) * cdx + (y0 - cy) * sdx;
    let rfy = by - (x0 - cx) * sdx + (y0 - cy) * cdx;
    for (let py = y0; py <= y1; py++) {
      let fx = rfx, fy = rfy;
      const dstRow = py * size;
      for (let px = x0; px <= x1; px++) {
        const lx = fx >> 16;
        const ly = fy >> 16;
        if (lx >= 0 && lx < w && ly >= 0 && ly < h) {
          const v = buf[ly * w + lx];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
        fx += cdx;
        fy -= sdx;
      }
      rfx += sdx;
      rfy += cdx;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    data.fill(0);
    const fan = pulse(t, 4, 16, 21, 41);
    blitRot(midLeaf, 78, 86, 0.11 * Math.sin(t * Math.PI / 23));
    blitRot(leftLeaf, 70, 96, -0.19 * fan);
    blitRot(rightLeaf, 86, 96, 0.17 * fan);
    for (let ly = 0; ly < sh; ly++) {
      const srcRow = ly * sw, dstRow = (sy0 + ly) * size;
      for (let lx = 0; lx < sw; lx++) {
        const v = stemBuf[srcRow + lx];
        if (v) data[dstRow + sx0 + lx] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bokchoy_mono;
},
function(){
const parsley_mono = (() => {
  // パセリ　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function makeLayer(ox, oy, w, h) {
    return { ox, oy, w, h, buf: new Uint8Array(w * h) };
  }

  const stemsLayer = makeLayer(36, 48, 80, 94);
  const branches = [
    [52, 135, 73, 96, 6.2],
    [73, 96, 44, 72, 4.8],
    [73, 96, 78, 52, 4.9],
    [73, 96, 108, 68, 4.8]
  ];
  for (let ly = 0; ly < stemsLayer.h; ly++) {
    const y = stemsLayer.oy + ly;
    for (let lx = 0; lx < stemsLayer.w; lx++) {
      const x = stemsLayer.ox + lx;
      let bestD = -10, bestSide = 0;
      for (let i = 0; i < branches.length; i++) {
        const [ax, ay, bx, by, r] = branches[i];
        const dx = bx - ax, dy = by - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        const cx = ax + dx * t, cy = ay + dy * t;
        const qx = x - cx, qy = y - cy;
        const rad = r - t * 0.6;
        const d2 = qx * qx + qy * qy;
        if (d2 > rad * rad) continue;
        const d = rad - Math.sqrt(d2);
        if (d > bestD) { bestD = d; bestSide = qx * 0.8 + qy * 0.4; }
      }
      if (bestD < 0) continue;
      stemsLayer.buf[ly * stemsLayer.w + lx] = bestD < 2.3 ? 2 : (bestSide > 1.0 && bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
    }
  }

  function bakeFloretCluster(cx, cy, lobes) {
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (const [lx, ly, r] of lobes) {
      if (lx - r - 3 < x0) x0 = Math.floor(lx - r - 3);
      if (ly - r - 3 < y0) y0 = Math.floor(ly - r - 3);
      if (lx + r + 3 > x1) x1 = Math.ceil(lx + r + 3);
      if (ly + r + 3 > y1) y1 = Math.ceil(ly + r + 3);
    }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0);
    x1 = Math.min(size - 1, x1); y1 = Math.min(size - 1, y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const layer = makeLayer(x0, y0, w, h);
    const maxD = new Float32Array(w * h); maxD.fill(-10);
    const secD = new Float32Array(w * h); secD.fill(-10);
    const bestI = new Int8Array(w * h);
    const bestLx = new Float32Array(w * h);
    const bestLy = new Float32Array(w * h);

    for (let i = 0; i < lobes.length; i++) {
      const L = lobes[i];
      const lx0 = Math.max(0, Math.floor(L[0] - L[2] - 2 - x0));
      const lx1 = Math.min(w - 1, Math.ceil(L[0] + L[2] + 2 - x0));
      const ly0 = Math.max(0, Math.floor(L[1] - L[2] - 2 - y0));
      const ly1 = Math.min(h - 1, Math.ceil(L[1] + L[2] + 2 - y0));
      const r2 = L[2] * L[2];
      for (let ly = ly0; ly <= ly1; ly++) {
        const y = y0 + ly, dy = y - L[1], dy2 = dy * dy, row = ly * w;
        for (let lx = lx0; lx <= lx1; lx++) {
          const x = x0 + lx, dx = x - L[0], d2 = dx * dx + dy2;
          if (d2 > r2) continue;
          const d = L[2] - Math.sqrt(d2);
          const idx = row + lx;
          if (d > maxD[idx]) {
            secD[idx] = maxD[idx]; maxD[idx] = d;
            bestI[idx] = i; bestLx[idx] = dx; bestLy[idx] = dy;
          } else if (d > secD[idx]) secD[idx] = d;
        }
      }
    }

    for (let ly = 0; ly < h; ly++) {
      const y = y0 + ly, row = ly * w;
      for (let lx = 0; lx < w; lx++) {
        const idx = row + lx, d = maxD[idx];
        if (d < 0) continue;
        if (d < 2.3) { layer.buf[idx] = 2; continue; }
        const L = lobes[bestI[idx]], seam = d - secD[idx];
        if (seam < 1.25 && d < 5.5 && L[3] === 0) { layer.buf[idx] = 2; continue; }
        const x = x0 + lx, bm = bayer[y & 3][x & 3];
        const light = (-bestLx[idx] * 0.65 - bestLy[idx] * 0.75) / Math.max(1, L[2]);
        if (d < 4.5 && light > 0.25) { layer.buf[idx] = bm < 1.4 ? 2 : 1; continue; }
        const n = hash2(x >> 1, y >> 1);
        const relTop = (cy - y) * 0.08 + (cx - x) * 0.04;
        let density = 7.4 - relTop - light * 3.8 + (L[3] ? 2.4 : 0) + (n - 0.5) * 1.8;
        if (d > 5.8 && seam < 2.0) density += 2.8;
        layer.buf[idx] = bm < density ? 2 : 1;
      }
    }
    return layer;
  }

  const leftCluster = bakeFloretCluster(44, 70, [
    [31, 66, 9.8, 0], [40, 56, 10.6, 0], [53, 59, 9.8, 0],
    [29, 79, 9.6, 0], [41, 72, 11.8, 0], [54, 74, 10.2, 0],
    [38, 86, 9.5, 1], [50, 86, 9.0, 1], [45, 64, 7.6, 0],
    [34, 72, 6.8, 0], [56, 67, 7.0, 0]
  ]);
  const crownCluster = bakeFloretCluster(78, 44, [
    [64, 41, 10.2, 0], [74, 29, 11.2, 0], [87, 31, 10.6, 0],
    [95, 43, 9.8, 0], [63, 53, 9.5, 1], [76, 46, 12.2, 0],
    [89, 53, 9.6, 1], [73, 59, 9.8, 1], [83, 59, 9.0, 1],
    [79, 36, 7.6, 0], [69, 46, 7.2, 0], [88, 43, 7.4, 0]
  ]);
  const rightCluster = bakeFloretCluster(109, 68, [
    [97, 59, 9.6, 0], [108, 52, 10.8, 0], [120, 58, 9.8, 0],
    [96, 72, 9.8, 1], [109, 68, 11.8, 0], [122, 71, 9.8, 0],
    [101, 83, 9.5, 1], [114, 83, 9.5, 1], [122, 81, 7.8, 1],
    [104, 61, 7.2, 0], [115, 63, 7.2, 0]
  ]);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function blitStatic(layer, dy) {
    const { ox, oy, w, h, buf } = layer;
    for (let ly = 0; ly < h; ly++) {
      const dstRow = (oy + ly + dy) * size, srcRow = ly * w;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  // Ultra-fast 16.16 fixed-point integer rotation!
  function blitRot(layer, cx, cy, angle) {
    const { ox, oy, w, h, buf } = layer;
    const cdx = (Math.cos(angle) * 65536) | 0;
    const sdx = (Math.sin(angle) * 65536) | 0;
    const x0 = Math.max(0, ox - 8), x1 = Math.min(size - 1, ox + w + 8);
    const y0 = Math.max(0, oy - 8), y1 = Math.min(size - 1, oy + h + 8);
    const bx = ((cx - ox) * 65536 + 32768) | 0;
    const by = ((cy - oy) * 65536 + 32768) | 0;
    let rfx = bx + (x0 - cx) * cdx + (y0 - cy) * sdx;
    let rfy = by - (x0 - cx) * sdx + (y0 - cy) * cdx;
    for (let py = y0; py <= y1; py++) {
      let fx = rfx, fy = rfy;
      const dstRow = py * size;
      for (let px = x0; px <= x1; px++) {
        const lx = fx >> 16;
        const ly = fy >> 16;
        if (lx >= 0 && lx < w && ly >= 0 && ly < h) {
          const v = buf[ly * w + lx];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
        fx += cdx;
        fy -= sdx;
      }
      rfx += sdx;
      rfy += cdx;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 50) + 50) % 50;
    data.fill(0);
    const uL = pulse(t, 3, 16, 20, 39);
    const uC = pulse(t, 10, 20, 23, 41);
    const uR = pulse(t, 7, 20, 24, 45);
    blitStatic(stemsLayer, 0);
    blitStatic(crownCluster, -Math.round(5 * uC));
    blitRot(leftCluster, 68, 92, -0.15 * uL);
    blitRot(rightCluster, 82, 92, 0.16 * uR);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return parsley_mono;
},
function(){
const adzukibean_mono = (() => {
  // 小豆　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const bx0 = 16, by0 = 32, bw = 124, bh = 92;
  const seedBuf = new Uint8Array(bw * bh);
  const cx = 78, cy = 78;
  const rx = 59, ry = 44;

  for (let ly = 0; ly < bh; ly++) {
    const y = by0 + ly;
    for (let lx = 0; lx < bw; lx++) {
      const x = bx0 + lx;
      const tx = (x - cx) / rx;
      const topPinch = y < cy ? Math.max(0, 1 - tx * tx) * 0.08 : 0;
      const ty = (y - cy) / (ry * (1 - topPinch));
      const q = tx * tx + ty * ty;
      if (q > 1.0) continue;
      const d = (1 - Math.sqrt(q)) * 46;
      const idx = ly * bw + lx;
      if (d < 2.8) { seedBuf[idx] = 2; continue; }

      const bm = bayer[y & 3][x & 3];
      const sp1 = ((x - 53) / 16.5) ** 2 + ((y - 58) / 7.2) ** 2;
      const sp2 = ((x - 36) / 5.4) ** 2 + ((y - 71) / 3.8) ** 2;
      if (sp1 < 0.56 || sp2 < 0.65) { seedBuf[idx] = 1; continue; }
      if (sp1 < 0.96 || sp2 < 1.0) { seedBuf[idx] = bm < 2.5 ? 2 : 1; continue; }

      let density = 8.4 + tx * 2.4 + ty * 3.4;
      if (ty > 0.30 && ty < 0.78) density += 2.2;
      if (ty > 0.72 && d > 3.2 && d < 7.8 && tx > -0.60 && tx < 0.68) density -= 5.6;
      if (ty < -0.25 && tx < 0.20) density -= 1.8;
      seedBuf[idx] = bm < density ? 2 : 1;
    }
  }

  const hw = 58, hh = 18;
  const hilumBuf = new Uint8Array(hw * hh);
  for (let ly = 0; ly < hh; ly++) {
    const dy = ly - hh / 2 + 0.5;
    for (let lx = 0; lx < hw; lx++) {
      const dx = lx - hw / 2 + 0.5;
      const u = dx / 25, v = dy / 5.8;
      const q = u * u * 0.85 + v * v * 1.15;
      if (q > 1.0) continue;
      const idx = ly * hw + lx;
      if (q > 0.58) { hilumBuf[idx] = 2; continue; }
      if (Math.abs(dy) < 0.95 && Math.abs(dx) < 15) { hilumBuf[idx] = 2; continue; }
      hilumBuf[idx] = 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    data.fill(0);
    const roll = pulse(t, 3, 15, 18, 35) - 0.13 * pulse(t, 35, 38, 39, 42);
    const shiftX = Math.round(5 * roll);
    const seedAngle = -0.09 - 0.14 * roll;
    const cdx = (Math.cos(seedAngle) * 65536) | 0;
    const sdx = (Math.sin(seedAngle) * 65536) | 0;
    const baseIx = ((cx - bx0) * 65536 + 32768) | 0;
    const baseIy = ((cy - by0) * 65536 + 32768) | 0;

    const px0 = 12, py0 = 24;
    let rfx = baseIx + (px0 - cx - shiftX) * cdx + (py0 - cy) * sdx;
    let rfy = baseIy - (px0 - cx - shiftX) * sdx + (py0 - cy) * cdx;
    for (let py = py0; py < 132; py++) {
      let fx = rfx, fy = rfy;
      const dstRow = py * size;
      for (let px = px0; px < 146; px++) {
        const ix = fx >> 16;
        const iy = fy >> 16;
        if (ix >= 0 && ix < bw && iy >= 0 && iy < bh) {
          const v = seedBuf[iy * bw + ix];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
        fx += cdx;
        fy -= sdx;
      }
      rfx += sdx;
      rfy += cdx;
    }

    const hcx = cx + shiftX - 2;
    const hcy = cy + 2 - Math.round(18 * roll);
    const hAngle = -0.14 - 0.11 * roll;
    const ch = Math.cos(hAngle), sh = Math.sin(hAngle);
    const invSy = 1 / (1.0 - 0.22 * Math.abs(roll));
    const hdx = (ch * 65536) | 0;
    const hdy = (-sh * 65536) | 0;
    const hvx = (sh * invSy * 65536) | 0;
    const hvy = (ch * invSy * 65536) | 0;
    const hx0 = Math.floor(hcx - 32), hx1 = Math.ceil(hcx + 32);
    const hy0 = Math.floor(hcy - 14), hy1 = Math.ceil(hcy + 14);
    let hrfx = ((hw / 2) * 65536) + (hx0 - hcx) * hdx + (hy0 - hcy) * hvx;
    let hrfy = ((hh / 2) * 65536) + (hx0 - hcx) * hdy + (hy0 - hcy) * hvy;
    for (let py = hy0; py <= hy1; py++) {
      let fx = hrfx | 0, fy = hrfy | 0;
      const dstRow = py * size;
      for (let px = hx0; px <= hx1; px++) {
        if (data[dstRow + px]) {
          const lx = fx >> 16;
          const ly = fy >> 16;
          if (lx >= 0 && lx < hw && ly >= 0 && ly < hh) {
            const v = hilumBuf[ly * hw + lx];
            if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
          }
        }
        fx += hdx;
        fy += hdy;
      }
      hrfx += hvx;
      hrfy += hvy;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return adzukibean_mono;
},
function(){
const breadroll_mono = (() => {
  // バターロール　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeLayer(ox, oy, w, h) {
    return { ox, oy, w, h, buf: new Uint8Array(w * h) };
  }

  const baseLayer = makeLayer(14, 52, 128, 66);
  for (let ly = 0; ly < baseLayer.h; ly++) {
    const y = baseLayer.oy + ly;
    for (let lx = 0; lx < baseLayer.w; lx++) {
      const x = baseLayer.ox + lx;
      const lQ = ((x - 42) / 26) ** 2 + ((y - 83) / 25) ** 2;
      const rQ = ((x - 114) / 26) ** 2 + ((y - 83) / 25) ** 2;
      const mQ = ((x - 78) / 56) ** 2 + ((y - 96) / 19) ** 2;
      const d = Math.max(
        lQ <= 1.15 ? (1 - Math.sqrt(lQ)) * 26 : -10,
        rQ <= 1.15 ? (1 - Math.sqrt(rQ)) * 26 : -10,
        mQ <= 1.15 ? (1 - Math.sqrt(mQ)) * 24 : -10
      );
      if (d < 0 || y > 113) continue;
      const idx = ly * baseLayer.w + lx;
      if (d < 2.7 || y > 110.2) { baseLayer.buf[idx] = 2; continue; }
      const bm = bayer[y & 3][x & 3];
      if (y > 100) {
        baseLayer.buf[idx] = bm < clamp((110 - y) * 0.35, 0, 2.2) ? 2 : 1;
        continue;
      }
      const glL = ((x - 35) / 8.5) ** 2 + ((y - 70) / 5.5) ** 2;
      const glR = ((x - 119) / 7.5) ** 2 + ((y - 71) / 5.0) ** 2;
      if (glL < 0.72 || glR < 0.65) { baseLayer.buf[idx] = 1; continue; }
      const sideDist = Math.abs(x - 78);
      let density = 4.8 + (y - 68) * 0.14;
      if (sideDist < 42) density += (42 - sideDist) * 0.16;
      if (x > 112 && y > 84) density += 2.4;
      baseLayer.buf[idx] = bm < density ? 2 : 1;
    }
  }

  const domeLayer = makeLayer(30, 40, 96, 76);
  for (let ly = 0; ly < domeLayer.h; ly++) {
    const y = domeLayer.oy + ly;
    for (let lx = 0; lx < domeLayer.w; lx++) {
      const x = domeLayer.ox + lx;
      const ty = (y - 79) / 35;
      const taper = ty > 0 ? 1 + ty * 0.12 : 1 - Math.abs(ty) * 0.14;
      const tx = (x - 78) / (44 * taper);
      const q = tx * tx + ty * ty;
      if (q > 1.0 || y > 112) continue;
      const d = (1 - Math.sqrt(q)) * 36;
      const idx = ly * domeLayer.w + lx;
      if (d < 2.7 || y > 109.2) { domeLayer.buf[idx] = 2; continue; }
      const bm = bayer[y & 3][x & 3];
      if (y > 96) {
        domeLayer.buf[idx] = bm < clamp((109 - y) * 0.42, 0, 2.8) ? 2 : 1;
        continue;
      }
      const h1 = ((x - 62) / 13.5) ** 2 + ((y - 62) / 8.5) ** 2;
      const h2 = ((x - 52) / 4.8) ** 2 + ((y - 76) / 3.8) ** 2;
      if (h1 < 0.72 || h2 < 0.85) { domeLayer.buf[idx] = 1; continue; }
      if (h1 < 1.12) { domeLayer.buf[idx] = bm < 1.4 ? 2 : 1; continue; }
      let density = 3.2 + tx * 3.0 + (ty + 0.5) * 3.2;
      if (tx > 0.32) density += (tx - 0.32) * 4.8;
      if (Math.abs(y - (57 + (x - 78) * (x - 78) * 0.015)) < 1.1 && x > 56 && x < 100) {
        domeLayer.buf[idx] = bm < 7.5 ? 2 : 1; continue;
      }
      domeLayer.buf[idx] = bm < density ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Reusable lookup array for ultra-fast zero-math stretch blitting!
  const xLut = new Int16Array(size);
  function blitStretch(layer, ax, ay, sx, sy) {
    const { ox, oy, w, h, buf } = layer;
    const x0 = Math.max(0, Math.floor(ax + (ox - ax) * sx));
    const x1 = Math.min(size - 1, Math.ceil(ax + (ox + w - ax) * sx));
    const y0 = Math.max(0, Math.floor(ay + (oy - ay) * sy));
    const y1 = Math.min(size - 1, Math.ceil(ay + (oy + h - ay) * sy));
    const invX = 1 / sx, invY = 1 / sy;
    const bx = ax - ox, by = ay - oy;
    for (let px = x0; px <= x1; px++) {
      const lx = Math.round((px - ax) * invX + bx);
      xLut[px] = (lx >= 0 && lx < w) ? lx : -1;
    }
    for (let py = y0; py <= y1; py++) {
      const ly = Math.round((py - ay) * invY + by);
      if (ly < 0 || ly >= h) continue;
      const srcRow = ly * w, dstRow = py * size;
      for (let px = x0; px <= x1; px++) {
        const lx = xLut[px];
        if (lx >= 0) {
          const v = buf[srcRow + lx];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    data.fill(0);
    const rise = pulse(t, 1, 14, 18, 43);
    blitStretch(baseLayer, 78, 112, 1 + 0.036 * rise, 1 + 0.062 * rise);
    blitStretch(domeLayer, 78, 110, 1 + 0.065 * rise, 1 + 0.145 * rise);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return breadroll_mono;
},
function(){
const rusk_mono = (() => {
  // ラスク　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Larger tilted upper-right oval slice of crisp toasted baguette rusk (occ ~ 80%!)
  const angle = -0.54;
  const ca = Math.cos(-angle), sa = Math.sin(-angle);
  const fcx = 72, fcy = 72, rx = 60, ry = 40;
  const dxWall = 10, dyWall = 12;

  function faceQ(x, y, cx, cy) {
    const px = x - cx, py = y - cy;
    const u = ca * px - sa * py;
    const v = sa * px + ca * py;
    return { q: (u / rx) ** 2 + (v / ry) ** 2, u, v };
  }

  // Irregular organic baked air pores (varied almond holes & tiny pinholes!)
  const pores = [
    [-38, -8, 5.0, 3.2], [-25, -18, 3.8, 2.8], [-12, -5, 5.6, 3.6],
    [-30, 12, 4.4, 3.0], [-5, 16, 5.2, 3.4], [6, -16, 4.4, 3.1],
    [16, -2, 5.8, 3.6], [19, 18, 4.2, 2.9], [31, -13, 4.6, 3.1],
    [37, 4, 5.2, 3.4], [3, 2, 3.2, 2.2], [-43, 6, 3.4, 2.4],
    [44, -7, 3.4, 2.4], [-17, 22, 3.2, 2.2], [27, 12, 2.8, 2.2],
    [-19, 4, 2.4, 1.9], [20, -10, 2.6, 2.0]
  ];

  const staticCrystals = [
    [40, 94], [56, 76], [70, 86], [62, 56], [84, 62],
    [96, 72], [108, 52], [46, 72], [90, 48], [76, 98]
  ];

  const base = new Uint8Array(size * size);

  // Fast analytical crust side wall (golden-brown irregular toasted texture, NO barcode stripes!)
  for (let y = 20; y < 142; y++) {
    for (let x = 14; x < 146; x++) {
      const rB = faceQ(x - dxWall, y - dyWall, fcx, fcy);
      const rF = faceQ(x, y, fcx, fcy);
      if (rB.q <= 1.0 || rF.q <= 1.0) {
        const dB = rB.q <= 1.0 ? (1 - Math.sqrt(rB.q)) * 46 : -10;
        const idx = y * size + x;
        if (rB.q <= 1.0 && rF.q > 1.0) {
          if (dB < 2.6) { base[idx] = 2; continue; }
          const bm = bayer[y & 3][x & 3];
          const n = hash2(Math.floor(x / 2), Math.floor(y / 2));
          let density = 7.4 + (n - 0.5) * 4.0;
          if (y > 98 && x > 78) density += 1.6;
          base[idx] = bm < density ? 2 : 1;
        }
      }
    }
  }
  // Fill thin bridge gaps along upper-right / lower-left tangent rim
  for (let y = 20; y < 142; y++) {
    for (let x = 14; x < 146; x++) {
      const rM = faceQ(x - dxWall * 0.5, y - dyWall * 0.5, fcx, fcy);
      const rF = faceQ(x, y, fcx, fcy);
      if (rM.q <= 1.0 && rF.q > 1.0 && base[y * size + x] === 0) {
        const dM = (1 - Math.sqrt(rM.q)) * 46;
        const n = hash2(Math.floor(x / 2), Math.floor(y / 2));
        base[y * size + x] = dM < 2.6 ? 2 : (bayer[y & 3][x & 3] < (7.6 + (n - 0.5) * 3.8) ? 2 : 1);
      }
    }
  }

  // Pass 2: Golden porous cut crumb face with thin crust bevel rim
  for (let y = 14; y < 130; y++) {
    for (let x = 8; x < 138; x++) {
      const r = faceQ(x, y, fcx, fcy);
      if (r.q > 1.0) continue;
      const d = (1 - Math.sqrt(r.q)) * 46;
      const idx = y * size + x;
      if (d < 2.6) { base[idx] = 2; continue; }
      const bm = bayer[y & 3][x & 3];
      if (d < 6.4) {
        base[idx] = bm < (d < 4.5 ? 8.2 : 4.8) ? 2 : 1;
        continue;
      }
      let poreHit = 0;
      for (let i = 0; i < pores.length; i++) {
        const p = pores[i];
        const pu = (r.u - p[0]) / p[2], pv = (r.v - p[1]) / p[3];
        const pq = pu * pu + pv * pv;
        if (pq <= 1.0) {
          poreHit = (pu + pv < -0.35 && pq > 0.42) ? 2 : (bm < 7.6 ? 2 : 1);
          break;
        }
      }
      if (poreHit) { base[idx] = poreHit; continue; }
      const n = hash2(Math.floor(x / 2), Math.floor(y / 2));
      let density = 1.6 + (r.v / ry) * 1.4 + (r.u / rx) * 0.9;
      if (r.v < -14 && r.u < 16) density -= 1.0;
      if (n > 0.88) density -= 1.8;
      else if (n < 0.08) density += 2.2;
      base[idx] = bm < density ? 2 : 1;
    }
  }

  for (const [cx, cy] of staticCrystals) {
    if (cy > 1 && cy < size - 2 && cx > 1 && cx < size - 2) {
      base[cy * size + cx] = 1;
      base[cy * size + cx + 1] = 1;
      base[(cy + 1) * size + cx] = 2;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) { plot(cx + i, cy, BLACK); plot(cx, cy + i, BLACK); }
    const mr = Math.max(2, Math.floor(r * 0.45));
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (Math.abs(i) + Math.abs(j) <= mr) plot(cx + i, cy + j, BLACK);
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
    plot(cx, cy, WHITE);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const twinkles = [
    [34, 92, 0], [48, 72, 6], [62, 84, 12], [74, 58, 18],
    [84, 74, 23], [98, 50, 30], [108, 44, 34]
  ];

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    for (const [x, y, start] of twinkles) {
      const p = pulse(t, start, start + 4, start + 5, start + 10);
      const r = Math.round(7 * p);
      if (r >= 2) sparkle(x, y, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rusk_mono;
},
function(){
const friedtofu_mono = (() => {
  // 油揚げ　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
  }

  const cx = 78, cy = 69, ang = -0.54;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const hw = 51, hh = 34, rad = 11, extrude = 16;
  const hwr = hw - rad, hhr = hh - rad;

  // Fast rounded-rect SDF with precomputed rotated coords
  function sdRRRot(lx, ly) {
    const qx = (lx < 0 ? -lx : lx) - hwr;
    const qy = (ly < 0 ? -ly : ly) - hhr;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    const m = qx > qy ? qx : qy;
    return (ox || oy ? Math.sqrt(ox * ox + oy * oy) : 0) + (m < 0 ? m : 0) - rad;
  }

  const blisters = [
    -30, -12, 7.5, -10, -17, 8.8, 12, -13, 8.0, 29, -9, 6.8,
    -24, 3, 8.2, -3, -2, 9.8, 18, 2, 8.4, 32, 7, 6.0,
    -31, 14, 6.5, -13, 15, 8.2, 7, 17, 7.5, 24, 16, 6.8
  ];

  const xMin = 14, xMax = 142, yMin = 14, yMax = 142;
  const raw = new Uint8Array(size * size);
  const riseMap = new Int8Array(size);
  for (let x = 0; x < size; x++) {
    const dx = x - cx;
    let f = 1 - (dx * dx) / 2600;
    if (f < -0.35) f = -0.35;
    else if (f > 1) f = 1;
    riseMap[x] = Math.round(f * 6.5);
  }

  // Precompute wobble grid (39x39)
  const wob = new Float32Array(40 * 40);
  for (let j = 0; j < 40; j++) {
    for (let i = 0; i < 40; i++) wob[j * 40 + i] = (hash2(i, j) - 0.5) * 0.65;
  }

  const dExtLx = -extrude * sa;
  const dExtLy = -extrude * ca;

  for (let y = yMin; y <= yMax; y++) {
    const row = y * size;
    const bRow = (y & 3) << 2;
    const wRow = (y >> 2) * 40;
    const dy0 = y - cy;
    let lx0 = (xMin - cx) * ca + dy0 * sa;
    let ly0 = -(xMin - cx) * sa + dy0 * ca;
    for (let x = xMin; x <= xMax; x++, lx0 += ca, ly0 -= sa) {
      const w = wob[wRow + (x >> 2)];
      const dTop = sdRRRot(lx0, ly0) + w;
      const dBot = sdRRRot(lx0 + dExtLx, ly0 + dExtLy) + w;
      if (dTop > 0 && dBot > 0) {
        if (sdRRRot(lx0 + dExtLx * 0.5, ly0 + dExtLy * 0.5) + w > 0) continue;
      }

      const idx = row + x;
      const bVal = BAYER[bRow | (x & 3)];
      const nGrain = hash2(x >> 1, y >> 1);

      if (dTop <= 0) {
        const edgeDist = -dTop;
        if (edgeDist < 2.2 && (ly0 > 2 || lx0 > hw - 14)) {
          raw[idx] = 2;
          continue;
        }
        let fEdge = (14 - edgeDist) * 0.0714;
        if (fEdge < 0) fEdge = 0;
        else if (fEdge > 1) fEdge = 1;
        let density = 1.0 + fEdge * 4.4 + (lx0 / hw) * 0.8 + (ly0 / hh) * 1.3;
        if (edgeDist < 4.5 && ly0 > 4) density = 0.0;

        for (let i = 0; i < blisters.length; i += 3) {
          const bx = lx0 - blisters[i];
          const by = ly0 - blisters[i + 1];
          const br = blisters[i + 2];
          const d2 = bx * bx + by * by;
          if (d2 > br * br) continue;
          if (d2 < br * br * 0.46) density += ((bx + by) / (br * 1.4)) * 2.8 - 1.2;
          else if (bx + by > br * 0.25) density += 3.8;
        }
        if (nGrain > 0.88 && edgeDist > 4) density += 3.2;
        if (nGrain < 0.14 && edgeDist > 4) density -= 1.8;
        raw[idx] = bVal < density ? 2 : 1;
      } else {
        const lx = lx0 + dExtLx;
        let v = -dBot / (extrude * 0.92);
        if (v < 0) v = 0;
        else if (v > 1) v = 1;
        const stripe = ((y - ((lx * 0.14) | 0)) & 3) === 0 ? 2.4 : 0;
        let density = 6.2 + (1 - v) * 4.5 + stripe + (lx / hw) * 1.6;
        if (v > 0.64 && v < 0.84 && lx < 16) density = 1.6;
        if (nGrain > 0.88 && v > 0.2 && v < 0.8) density -= 3.5;
        raw[idx] = bVal < density ? 2 : 1;
      }
    }
  }

  const outline = new Uint8Array(size * size);
  for (let y = yMin; y <= yMax; y++) {
    const row = y * size;
    for (let x = xMin; x <= xMax; x++) {
      const idx = row + x;
      const v = raw[idx];
      if (!v) continue;
      if (!raw[idx - 2] || !raw[idx + 2] || !raw[idx - 312] || !raw[idx + 312] || !raw[idx - 313] || !raw[idx + 313]) {
        outline[idx] = 2;
      } else {
        outline[idx] = v;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    const puff = pulse(t, 2, 18, 21, 40);
    data.fill(0);
    for (let x = xMin; x <= xMax; x++) {
      const rise = Math.round(riseMap[x] * puff);
      for (let y = yMin; y <= yMax; y++) {
        const v = outline[y * size + x];
        if (v) data[(y - rise) * size + x] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return friedtofu_mono;
},
function(){
const potatosalad_mono = (() => {
  // ポテトサラダ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
  }

  function fastOutline(buf, x0, y0, x1, y1) {
    const out = new Uint8Array(buf.length);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (!v) continue;
        if (!buf[idx - 2] || !buf[idx + 2] || !buf[idx - 312] || !buf[idx + 312] || !buf[idx - 313] || !buf[idx + 313]) {
          out[idx] = 2;
        } else {
          out[idx] = v;
        }
      }
    }
    return out;
  }

  const cx = 78;
  const bowlBodyRaw = new Uint8Array(size * size);
  const frontLipRaw = new Uint8Array(size * size);

  for (let y = 62; y <= 141; y++) {
    const row = y * size;
    const bRow = (y & 3) << 2;
    const rimOy2 = ((y - 84) / 21) ** 2;
    const bodyOy2 = ((y - 86) / 48) ** 2;
    const inOy2 = ((y - 83) / 14.2) ** 2;
    const ny = Math.max(0, Math.min(1, (y - 85) / 48));

    for (let x = 16; x <= 140; x++) {
      const idx = row + x;
      const bVal = BAYER[bRow | (x & 3)];
      const dx = x - cx;

      const dRimOuter = (dx / 60) * (dx / 60) + rimOy2;
      const dBody = (dx / 56) * (dx / 56) + bodyOy2;
      // Gently rounded ceramic foot base (softer than boxy flat step!)
      const foot = y >= 126 && y <= 138 && (dx * dx) / (25 * 25) + ((y - 126) / 13) * ((y - 126) / 13) <= 1.05;
      const dIn = (dx / 52) * (dx / 52) + inOy2;

      if (dRimOuter <= 1.0 && y <= 98) {
        if (dIn <= 1.0 && y < 86) {
          bowlBodyRaw[idx] = bVal < 11 ? 2 : 1;
        } else {
          let dens = (dx < -8 && dx > -50 && y > 82) ? 0.5 : 2.6 + (dx / 60) * 3.0;
          if (dIn > 0.92 && dIn < 1.08) dens = 14;
          bowlBodyRaw[idx] = bVal < dens ? 2 : 1;
        }
      }

      if ((dBody <= 1.0 && y >= 85 && y <= 131) || foot) {
        const nx = dx / 56;
        if (foot && y >= 131) {
          const dens = y >= 135 ? 14.5 : 8.5 + nx * 3.0;
          bowlBodyRaw[idx] = bVal < dens ? 2 : 1;
        } else {
          // Glossy curved porcelain bowl shading with bold crisp white highlight patch!
          let dens = 4.2 + ny * 7.2 + nx * 3.8;
          const specDist = Math.abs(nx + 0.48 - Math.sin(ny * 2.1) * 0.08);
          if (ny > 0.18 && ny < 0.72 && specDist < 0.19) dens = 0.0;
          else if (ny > 0.14 && ny < 0.78 && specDist < 0.27 && nx < 0) dens = 1.0;
          if (y < 97 + ((1 - nx * nx) * 14 | 0)) dens += 2.6;
          if (ny > 0.84) dens += 2.8;
          if (nx > 0.70 && nx < 0.85 && ny > 0.22 && ny < 0.64) dens = 2.6;
          bowlBodyRaw[idx] = bVal < dens ? 2 : 1;
        }
      }

      if (y >= 80 && y <= 107) {
        const outSq = 1 - (dx / 60) * (dx / 60);
        if (outSq >= 0) {
          const inSq = 1 - (dx / 53) * (dx / 53);
          const outerY = 82 + 23.0 * Math.sqrt(outSq);
          const innerY = 80 + 16.0 * Math.sqrt(inSq > 0 ? inSq : 0);
          if (y >= innerY - 1 && y <= outerY + 1 && !(Math.abs(dx) > 52 && y < 86)) {
            const t = (y - innerY) / Math.max(1, outerY - innerY);
            let dens = 0.8 + (dx / 60) * 2.2;
            if (t < 0.20 || t > 0.82) dens = 16.0;
            else if (dx > -46 && dx < -8) dens = 0.0;
            else if (dx > 20) dens = 4.4 + (dx - 20) * 0.08;
            frontLipRaw[idx] = bVal < dens ? 2 : 1;
          }
        }
      }
    }
  }

  const bowlBody = fastOutline(bowlBodyRaw, 14, 60, 142, 142);

  function toSparse(buf, x0, y0, x1, y1) {
    let n = 0;
    for (let y = y0; y <= y1; y++) {
      const r = y * size;
      for (let x = x0; x <= x1; x++) if (buf[r + x]) n++;
    }
    const out = new Uint32Array(n * 2);
    let k = 0;
    for (let y = y0; y <= y1; y++) {
      const r = y * size;
      for (let x = x0; x <= x1; x++) {
        const v = buf[r + x];
        if (v) { out[k++] = r + x; out[k++] = v === 2 ? BLACK : WHITE; }
      }
    }
    return out;
  }
  const bowlSparse = toSparse(bowlBody, 14, 60, 142, 142);
  const lipSparse = toSparse(frontLipRaw, 16, 78, 140, 108);

  // Potato salad dome
  const saladRaw = new Uint8Array(size * size);
  const lumps = [
    78, 43, 24, 55, 56, 22, 100, 56, 21,
    41, 74, 18, 114, 74, 17, 78, 66, 27,
    62, 79, 20, 95, 79, 20, 67, 37, 16, 90, 41, 16
  ];
  const carrots = [
    [49, 64, 6.2, Math.cos(-0.35), Math.sin(-0.35)],
    [95, 42, 5.8, Math.cos(0.40), Math.sin(0.40)],
    [104, 67, 6.5, Math.cos(0.15), Math.sin(0.15)]
  ];

  for (let y = 18; y <= 96; y++) {
    const row = y * size;
    const bRow = (y & 3) << 2;
    for (let x = 22; x <= 134; x++) {
      let best = -999, sec = -999, bestI = -1;
      for (let i = 0; i < 30; i += 3) {
        const r = lumps[i + 2];
        const dx = x - lumps[i];
        if (dx > r + 1 || dx < -r - 1) continue;
        const dy = y - lumps[i + 1];
        if (dy > r + 1 || dy < -r - 1) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 > (r + 0.6) * (r + 0.6)) continue;
        const d = r - Math.sqrt(d2);
        if (d > best) { sec = best; best = d; bestI = i; }
        else if (d > sec) sec = d;
      }
      if (best < -0.5 || bestI < 0) continue;

      const bVal = BAYER[bRow | (x & 3)];
      const n = hash2(x >> 1, y >> 1);
      const r = lumps[bestI + 2];
      let dens = 0.5 + Math.max(0, ((x - lumps[bestI]) * 1.4 + (y - lumps[bestI + 1]) * 2.2) / r) * 1.5;
      if (best - sec < 2.3 && best > 3) dens += (2.3 - (best - sec)) * 3.8;
      if (y > 76) dens += (y - 76) * 0.24;
      if (x > 92 && y > 56) dens += 2.0;
      if (n > 0.88 && best > 3) dens += 2.0;

      for (let c = 0; c < 3; c++) {
        const cr = carrots[c];
        const dx = x - cr[0], dy = y - cr[1];
        if (dx > 8 || dx < -8 || dy > 8 || dy < -8) continue;
        const rx = dx * cr[3] + dy * cr[4];
        const ry = -dx * cr[4] + dy * cr[3];
        const boxD = Math.max(Math.abs(rx) - cr[2], Math.abs(ry) - cr[2] * 0.72);
        if (boxD <= 0) {
          dens = boxD > -1.7 ? 16.0 : (rx < -1 && ry < -1 ? 1.8 : 7.8 + (ry + rx) * 0.45);
          break;
        }
      }
      saladRaw[row + x] = bVal < dens ? 2 : 1;
    }
  }
  const salad = fastOutline(saladRaw, 20, 16, 136, 98);

  // Crisp cucumber round slice template
  const sDim = 34, sHalf = 17;
  const sBuf = new Uint8Array(sDim * sDim);
  for (let y = 0; y < sDim; y++) {
    const bRow = (y & 3) << 2;
    for (let x = 0; x < sDim; x++) {
      const dx = x - sHalf;
      const dy = (y - sHalf) * 1.25;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 13.8) continue;
      if (d > 11.4) sBuf[y * sDim + x] = 2;
      else if (d > 8.6) sBuf[y * sDim + x] = (dx < -4 && dy < -3) ? (BAYER[bRow | (x & 3)] < 4 ? 2 : 1) : (BAYER[bRow | (x & 3)] < 12.2 ? 2 : 1);
      else if (d > 7.2) sBuf[y * sDim + x] = 1;
      else {
        const seedRing = d > 2.2 && d < 5.9 && Math.cos(Math.atan2(dy, dx) * 3 + 0.5) > 0.62;
        sBuf[y * sDim + x] = seedRing ? (BAYER[bRow | (x & 3)] < 10.2 ? 2 : 1) : 1;
      }
    }
  }

  function blitSlice(tx, ty, angle) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let dy = -15; dy <= 15; dy++) {
      const py = (ty + dy) | 0;
      const row = py * size;
      let sx = sHalf + (-15) * ca + dy * sa;
      let sy = sHalf - (-15) * sa + dy * ca;
      for (let dx = -15; dx <= 15; dx++, sx += ca, sy -= sa) {
        const ix = sx | 0, iy = sy | 0;
        if (ix >= 0 && ix < sDim && iy >= 0 && iy < sDim) {
          const v = sBuf[iy * sDim + ix];
          if (v) data[row + ((tx + dx) | 0)] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    const settle = pulse(t, 2, 12, 16, 24) - 0.44 * pulse(t, 24, 27, 28, 35);
    const press = settle * 7.5;
    data.fill(0);

    for (let i = 0; i < bowlSparse.length; i += 2) data[bowlSparse[i]] = bowlSparse[i + 1];

    const invSx = 1 / (1 + 0.028 * settle);
    const invSy = 1 / (1 - 0.13 * settle);
    for (let y = 16; y <= 98; y++) {
      const srcY = (92 + (y - 92) * invSy) | 0;
      if (srcY < 16 || srcY > 98) continue;
      const dstRow = y * size;
      const srcRow = srcY * size;
      let sx = cx + (20 - cx) * invSx;
      for (let x = 20; x <= 136; x++, sx += invSx) {
        const ix = sx | 0;
        if (ix < 20 || ix > 136) continue;
        const v = salad[srcRow + ix];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    blitSlice(58, 49 + press, -0.22 + 0.18 * settle);
    blitSlice(89, 77 + press * 0.32, 0.72);

    for (let i = 0; i < lipSparse.length; i += 2) data[lipSparse[i]] = lipSparse[i + 1];

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return potatosalad_mono;
},
function(){
const dryspaghetti_mono = (() => {
  // スパゲッティの乾麺　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 77;
  const cy = 79;
  const ang = -0.77;
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const nx = -uy;
  const ny = ux;

  // Individual pasta rods: [nOff, lenHalf, topExtra, shadeBias, animIdx]
  const strands = [
    [-22.5, 58, 0, 0.0, -1],
    [-17.2, 60, 0, 0.5, 0],
    [-12.0, 61, 1, -0.4, 1],
    [-6.8,  61, 0, 0.2, 2],
    [-1.5,  62, 1, -0.5, 3],
    [3.8,   61, 0, 0.4, 4],
    [9.0,   60, 1, -0.2, -1],
    [14.2,  59, 0, 0.7, -1],
    [19.5,  58, 0, 1.3, -1],
    [24.4,  56, -1, 1.8, -1]
  ];

  // Helper to paint a cylindrical rod + cute circular cut cross-section into any target buffer
  function paintRod(buf, nOff, lenHalf, extra, shadeBias) {
    const r = 3.2;
    const uMin = -lenHalf;
    const uMax = lenHalf + extra;
    const ox = cx + nx * nOff;
    const oy = cy + ny * nOff;
    const uSteps = Math.ceil((uMax - uMin) * 1.5);
    for (let iu = 0; iu <= uSteps; iu++) {
      const u = uMin + ((uMax - uMin) * iu) / uSteps;
      const isTail = u < uMin + 2.1;
      for (let v = -r - 1.0; v <= r + 1.0; v += 0.72) {
        const px = Math.round(ox + ux * u + nx * v);
        const py = Math.round(oy + uy * u + ny * v);
        if (px < 6 || px >= size - 6 || py < 6 || py >= size - 6) continue;
        const idx = py * size + px;
        if (Math.abs(v) > r - 0.1 || isTail) {
          buf[idx] = 2;
        } else {
          let dens = ((v + r) / (2 * r)) * 5.8 + shadeBias;
          if (v < -0.5 && v > -2.3) dens = 0.0;
          if (v > r - 1.15) dens = 12.0;
          buf[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
    // Crisp round circular cut-face cap at upper-right end
    const pcx = ox + ux * (uMax - 0.5);
    const pcy = oy + uy * (uMax - 0.5);
    for (let dy = -4; dy <= 4; dy++) {
      const py = Math.round(pcy + dy);
      if (py < 6 || py >= size - 6) continue;
      for (let dx = -4; dx <= 4; dx++) {
        const px = Math.round(pcx + dx);
        if (px < 6 || px >= size - 6) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 > 14.5) continue;
        const idx = py * size + px;
        if (d2 > 5.5) buf[idx] = 2;
        else if (dx > 0.6 && dy > 0.6) buf[idx] = bayer[py & 3][px & 3] < 7 ? 2 : 1;
        else buf[idx] = 1;
      }
    }
  }

  // Pre-bake static bottom strands + static cut caps ONCE
  const staticBuf = new Uint8Array(size * size);
  for (let i = 0; i < strands.length; i++) {
    const st = strands[i];
    if (st[4] === -1) paintRod(staticBuf, st[0], st[1], st[2], st[3]);
  }

  // Pre-bake each of the 5 animated strands as a tight compact pixel list for ultra-fast rotation/slide!
  const animStrands = [];
  for (let i = 0; i < strands.length; i++) {
    const st = strands[i];
    if (st[4] < 0) continue;
    const tmp = new Uint8Array(size * size);
    paintRod(tmp, st[0], st[1], st[2], st[3]);
    const pts = [];
    for (let y = 8; y < size - 8; y++) {
      const row = y * size;
      for (let x = 8; x < size - 8; x++) {
        const v = tmp[row + x];
        if (v) pts.push(x - cx, y - cy, v === 2 ? BLACK : WHITE);
      }
    }
    animStrands.push({ idx: st[4], pts: new Int32Array(pts) });
  }

  // Pre-bake glossy red paper band + dark edge border as a sparse overlay!
  const bandRaw = new Uint8Array(size * size);
  const bandHalfLen = 19.5;
  const bandHalfWid = 29.0;
  for (let y = 30; y <= 130; y++) {
    const row = y * size;
    const bRow = bayer[y & 3];
    for (let x = 30; x <= 130; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const u = dx * ux + dy * uy;
      const v = dx * nx + dy * ny;
      const curve = (v / bandHalfWid) * (v / bandHalfWid) * 2.2;
      const du = Math.abs(u) - (bandHalfLen - curve * 0.4);
      const dv = Math.abs(v) - bandHalfWid;
      if (du > 0 || dv > 0) continue;

      const idx = row + x;
      if (du > -2.8 || dv > -2.8) {
        bandRaw[idx] = 2;
        continue;
      }

      const vn = v / bandHalfWid;
      const un = u / bandHalfLen;
      let dens = 8.4 + vn * 4.8 + Math.abs(un) * 1.4;
      // Bold crisp glossy white highlight stripe curving across upper-left of red paper sleeve
      const glint = Math.abs(v + 12.0 - u * 0.12);
      if (glint < 4.2) dens = 0.0;
      else if (glint < 6.4 && un > -0.72 && un < 0.72) dens = 1.6;
      if (Math.abs(v + 4.8 - u * 0.12) < 1.3 && un > -0.82 && un < 0.82) dens = 0.6;
      if (vn > 0.62) dens = 14.2;
      if (du > -5.5 && vn > -0.15) dens += 3.5;

      bandRaw[idx] = bRow[x & 3] < dens ? 2 : 1;
    }
  }

  function toSparse(buf) {
    const out = [];
    for (let i = 0; i < buf.length; i++) {
      if (buf[i]) out.push(i, buf[i] === 2 ? BLACK : WHITE);
    }
    return new Uint32Array(out);
  }
  const staticSparse = toSparse(staticBuf);
  const bandSparse = toSparse(bandRaw);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const flare = pulse(t, 4, 19, 23, 42);
    data.fill(0);

    // 1) Static outer noodles
    for (let i = 0; i < staticSparse.length; i += 2) data[staticSparse[i]] = staticSparse[i + 1];

    // 2) Animated fanning & sliding top noodles (zero trig per pixel -> blazing fast!)
    for (let s = 0; s < animStrands.length; s++) {
      const A = animStrands[s];
      const slide = (A.idx & 1 ? 9.5 : 3.2) * flare;
      const sxOff = ux * slide;
      const syOff = uy * slide;
      const fan = 0.056 * (A.idx - 2) * flare;
      const ca = Math.cos(fan);
      const sa = Math.sin(fan);
      const pts = A.pts;
      for (let i = 0; i < pts.length; i += 3) {
        const lx = pts[i];
        const ly = pts[i + 1];
        const px = Math.round(cx + sxOff + lx * ca - ly * sa);
        const py = Math.round(cy + syOff + lx * sa + ly * ca);
        if (px >= 6 && px < size - 6 && py >= 6 && py < size - 6) {
          data[py * size + px] = pts[i + 2];
        }
      }
    }

    // 3) Glossy red paper band wrapping tightly on top
    for (let i = 0; i < bandSparse.length; i += 2) data[bandSparse[i]] = bandSparse[i + 1];

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dryspaghetti_mono;
}
]);
