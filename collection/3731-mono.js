window.pixelBatch("3731-mono",[
function(){
const steelpan_mono = (() => {
  // スチールパン 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function ln(x0, y0, x1, y1, t, c) {
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, R(Math.hypot(dx, dy)));
    const r = t / 2;
    for (let i = 0; i <= steps; i++) {
      const cx0 = x0 + dx * i / steps, cy0 = y0 + dy * i / steps;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++)
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++)
          if (ox * ox + oy * oy <= r * r + .3) px(cx0 + ox, cy0 + oy, c);
    }
  }

  const cx = 78, cy = 60, rx = 54, ry = 34;

  // Tripod legs with dark outlines & horizontal collar ring
  ln(48, 84, 28, 131, 9, 2); ln(48, 84, 28, 131, 4, 1);
  ln(108, 84, 128, 131, 9, 2); ln(108, 84, 128, 131, 4, 1);
  put(rect(74, 90, 8, 41), (x, y) => x < 77 ? 1 : D(10)(x, y), 2);
  put(rect(24, 128, 10, 6), D(13), 2);
  put(rect(122, 128, 10, 6), D(13), 2);
  put(rect(53, 98, 50, 6), (x, y) => y < 100 ? 1 : D(10)(x, y), 2);

  // Shallow rounded silver outer skirt below pan rim
  const skirt = mk(cx - rx - 3, cy + 4, cx + rx + 3, cy + 42, (x, y) => {
    const dy = y - (cy + 4);
    if (dy < 0) return false;
    return Math.hypot((x - cx) / (rx + 2), dy / 37) <= 1.0;
  });
  put(skirt, (x, y) => {
    const dx = x - cx, dy = y - (cy + 4);
    if (dx > 25 || dy > 27) return D(9)(x, y);
    if (dx < -17 && dy < 24) return D(2.5)(x, y);
    return D(5.5)(x, y);
  }, 3);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const rimAng = (t / N) * PI * 2;
    const activePetal = Math.floor((t / N) * 8);

    // Concave silver drum playing dish with 8 petal-shaped dimple tone pads
    const dish = mk(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (x, y) =>
      Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1.0);
    put(dish, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx / rx, dy / ry);
      const a = Math.atan2(dy / ry, dx / rx);
      if (d >= 0.87) {
        // Circulating bright metallic sheen racing around outer pan rim
        const diff = Math.abs(Math.atan2(sin(a - rimAng), cos(a - rimAng)));
        if (diff < 0.45) return 1;
        if (diff < 0.90) return D(2)(x, y);
        return (dy > 8 || dx > 14) ? D(10)(x, y) : D(6)(x, y);
      }
      // Concave petal note dividers
      const sector = ((a + PI) / (PI * 2)) * 8;
      const secIdx = Math.floor(sector) % 8;
      const frac = sector - Math.floor(sector);
      if (d > 0.32 && d < 0.84) {
        if (frac < 0.06 || frac > 0.94 || Math.abs(d - 0.34) < 0.04 || Math.abs(d - 0.82) < 0.04) return 2;
        if (secIdx === activePetal) return d > 0.44 && d < 0.72 ? 1 : D(1.5)(x, y);
        if (secIdx === (activePetal + 7) % 8) return D(2)(x, y);
      }
      if (d < 0.32) return D(6)(x, y);
      return (dx < -7 && dy < 4) ? D(2.2)(x, y) : ((dx > 19 || dy > 17) ? D(7)(x, y) : D(4.2)(x, y));
    }, 3);

    // Center raised tiny dimple note circle
    const center = mk(cx - 10, cy - 8, cx + 10, cy + 8, (x, y) => Math.hypot((x - cx) / 9, (y - cy) / 6.5) <= 1.0);
    put(center, (x, y) => (t % 8 < 2) ? 1 : D(3)(x, y), 2);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steelpan_mono;
},
function(){
const symphonicgong_mono = (() => {
  // オーケストラのゴング 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }

  // Sturdy black orchestral metal stand frame
  put(rr(17, 126, 26, 10, 2), (x, y) => y < 129 ? 1 : D(13)(x, y), 2);
  put(rr(113, 126, 26, 10, 2), (x, y) => y < 129 ? 1 : D(13)(x, y), 2);
  put(rect(23, 21, 11, 107), (x, y) => x < 26 ? D(5)(x, y) : D(13)(x, y), 2);
  put(rect(122, 21, 11, 107), (x, y) => x < 125 ? D(5)(x, y) : D(13)(x, y), 2);
  put(rr(19, 19, 118, 11, 2), (x, y) => y < 22 ? 1 : D(13)(x, y), 2);
  put(rect(34, 30, 7, 7, 0), D(10), 2);
  put(rect(115, 30, 7, 7, 0), D(10), 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;

    const swingX = R(sin((t / N) * PI * 4) * 3.0);
    const waveR = ((t % 16) / 16) * 42;
    const gx = 78 + swingX, gy = 82;

    // Two thick hanging cords linking crossbar to gong rim
    put(rect(gx - 24, 30, 5, 22), D(8), 2);
    put(rect(gx + 19, 30, 5, 22), D(8), 2);

    // Huge gleaming hammered brass tam-tam gong disc
    const rad = 41;
    const disc = mk(gx - rad - 1, gy - rad - 1, gx + rad + 1, gy + rad + 1, (x, y) =>
      Math.hypot(x - gx, y - gy) <= rad);
    put(disc, (x, y) => {
      const dx = x - gx, dy = y - gy;
      const d = Math.hypot(dx, dy);
      // Expanding resonant sound wave ring radiating across gong surface
      if (waveR > 5 && waveR < 37 && Math.abs(d - waveR) < 3.6) return 1;
      if (d >= 36.5) return (dx < 8 && dy < 8) ? D(3.5)(x, y) : D(10.5)(x, y);
      if (d >= 31.8) return (dx < 0 && dy < 0) ? 1 : D(11)(x, y);
      if (d <= 11.5) {
        if (dx < -2 && dy < -2 && d < 9.5) return 1;
        return d < 6.2 ? D(9.5)(x, y) : D(6)(x, y);
      }
      const a = Math.atan2(dy, dx);
      const sheen = cos(a + 0.8);
      let tone = sheen > 0.35 ? 3.8 : sheen < -0.55 ? 9.8 : 6.8;
      if (Math.abs((d % 8.5) - 4.2) < 0.75) tone += 2.0; // hammered concentric ring texture
      return bay(x, y) < tone ? 2 : 1;
    }, 3);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return symphonicgong_mono;
},
function(){
const marchingbass_mono = (() => {
  // マーチングバスドラム 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const boomAge = t % 12;
    const bounceY = boomAge < 2 ? 4 : boomAge === 2 ? 2 : 0;
    const ringR = boomAge * 4.1;
    const dcx = 60, dcy = 84 + bounceY;

    // Black shoulder harness carrier rising above the drum
    put(rect(51, 43 + bounceY, 9, 22), D(13), 2);
    put(rect(69, 43 + bounceY, 9, 22), D(13), 2);
    put(rr(38, 36 + bounceY, 52, 11, 3), (x, y) => y < 40 + bounceY ? D(6)(x, y) : D(13)(x, y), 2);
    for (const sx of [41, 84]) {
      for (let i = 0; i <= 20; i++) {
        const p = i / 20;
        const hx = R(sx + (sx < 64 ? -4 : 4) * sin(p * PI));
        const hy = R(36 - sin(p * PI * 0.9) * 17) + bounceY;
        put(rect(hx - 3, hy, 8, 7), (x, y) => y < hy + 2 ? D(6)(x, y) : D(13)(x, y), 1);
      }
    }

    // Thick red cylindrical drum shell extending right-back
    const rx = 37, ry = 41;
    const shell = mk(dcx, dcy - ry - 1, dcx + 66, dcy + ry + 1, (x, y) => {
      const dy = y - dcy;
      if (Math.abs(dy) > ry) return false;
      const sideCap = Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * 12;
      return x >= dcx && x <= dcx + 50 + sideCap;
    });
    put(shell, (x, y) => {
      const dy = y - dcy;
      const sideCap = Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * 12;
      const xEnd = dcx + 50 + sideCap;
      // White front & back hoop collars
      if (Math.abs(dy) >= ry - 4.5 || x >= xEnd - 6.5) return (dy < 0 && x < xEnd - 2) ? 1 : D(3)(x, y);
      // Chrome tension lugs running horizontally across red shell
      if (Math.abs(dy + 23) < 2.2 || Math.abs(dy + 6) < 2.2 || Math.abs(dy - 11) < 2.2 || Math.abs(dy - 26) < 2.2) {
        if (x > dcx + 6 && x < xEnd - 10) return y % 2 === 0 ? 1 : D(4)(x, y);
      }
      if (dy < -22) return D(1.8)(x, y);
      if (dy < -13) return D(4)(x, y);
      if (dy > 19) return D(11)(x, y);
      return D(7.5)(x, y);
    }, 3);

    // Huge round white front drumhead with forceful rippling boom concave impact
    const head = mk(dcx - rx - 1, dcy - ry - 1, dcx + rx + 1, dcy + ry + 1, (x, y) =>
      Math.hypot((x - dcx) / rx, (y - dcy) / ry) <= 1.0);
    put(head, (x, y) => {
      const dx = x - dcx, dy = y - dcy;
      const d = Math.hypot(dx / rx, dy / ry);
      if (d > 0.86) return (dx < 0 && dy < 0) ? 1 : D(3)(x, y);
      if (d > 0.79) return 2; // hoop shadow crease
      const distPx = Math.hypot(dx, dy);
      if (boomAge <= 2 && distPx < 12) return D(6.5)(x, y);
      if (Math.abs(distPx - ringR) < 4.5 && ringR < 33) return D(6)(x, y);
      if (Math.abs(distPx - (ringR - 7)) < 3.2 && ringR < 34) return D(3)(x, y);
      return 1;
    }, 3);
    fr(dcx - 24, dcy - 25, 4, 2, 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marchingbass_mono;
},
function(){
const cowbell_mono = (() => {
  // カウベル 12fps・28コマ
  const S = 156, N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
    const n = p.length;
    return mk(a, b, c, e, (x, y) => {
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    let vibX = 0;
    if (t < 8) vibX = (t % 2 === 0 ? 1 : -1) * (t < 4 ? 4 : 2);
    else if (t >= 12 && t < 20) vibX = (t % 2 === 0 ? 1 : -1) * (t < 16 ? 4 : 2);
    const glint1 = t >= 1 && t <= 4;
    const glint2 = t >= 13 && t <= 16;
    const cx = 74 + vibX;

    // Top mounting clamp bracket + silver wing bolt
    put(rect(cx - 11, 20, 22, 16), D(10), 2);
    put(rect(cx - 4, 15, 8, 6), 1, 2);
    put(rect(cx - 9, 13, 18, 5), 1, 2);
    fr(cx - 5, 25, 10, 6, 2);

    // 3D right angled dark iron side wall
    put(poly([[cx + 22, 36], [cx + 31, 36], [cx + 62, 118], [cx + 47, 126]]), D(14), 3);

    // Flat trapezoidal dark iron cowbell front face
    const front = poly([[cx - 22, 36], [cx + 22, 36], [cx + 48, 125], [cx - 48, 125]]);
    put(front, (x, y) => {
      const k = (y - 36) / 89;
      const hw = 22 + k * 26;
      const u = (x - cx) / Math.max(1, hw);
      if (y <= 41) return D(5)(x, y);
      if (Math.abs(u + 0.35) < 0.14 && y > 43 && y < 118) return D(3.5)(x, y); // brushed hammer-weld sheen
      if (y >= 119) return u < 0 ? 1 : D(3)(x, y); // bright lower striking lip
      if (u < -0.58) return D(7)(x, y);
      if (u > 0.65) return D(13.5)(x, y);
      return D(10.5)(x, y);
    }, 3);

    // Hollow dark bottom mouth opening
    put(poly([[cx - 45, 123], [cx + 45, 123], [cx + 40, 135], [cx - 40, 135]]), D(15.5), 3);
    // Crisp bright striking lip highlight across bottom rim
    fr(cx - 42, 122, 62, 2, 1);

    // Two sharp crisp white sparkles flashing on the bottom opening rim
    if (glint1 || glint2) {
      const sx = glint1 ? cx - 22 : cx + 18;
      const sy = 123;
      const r = 7;
      for (let i = -r - 1; i <= r + 1; i++) {
        px(sx + i, sy - 1, 2); px(sx + i, sy + 1, 2);
        px(sx - 1, sy + i, 2); px(sx + 1, sy + i, 2);
      }
      for (let i = -r; i <= r; i++) { px(sx + i, sy, 1); px(sx, sy + i, 1); }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cowbell_mono;
},
function(){
const vibraslap_mono = (() => {
  // ヴィブラスラップ 12fps・28コマ
  const S = 156, N = 28;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function ln(x0, y0, x1, y1, t, c) {
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, R(Math.hypot(dx, dy)));
    const r = t / 2;
    for (let i = 0; i <= steps; i++) {
      const cx0 = x0 + dx * i / steps, cy0 = y0 + dy * i / steps;
      for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++)
        for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++)
          if (ox * ox + oy * oy <= r * r + .3) px(cx0 + ox, cy0 + oy, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const ballTap = t < 4 ? sin((t / 4) * PI) * 5.2 : 0;
    const buzzAmp = (t >= 2 && t < 24) ? Math.exp(-(t - 2) * 0.14) * 5.8 : 0;
    const buzzY = R(sin(t * 2.6) * buzzAmp);
    const rattleTeeth = sin(t * 3.1) * buzzAmp * 0.78;

    // Thick black L-shaped bent spring steel wire
    ln(48, 109, 116, 109, 9, 2); ln(48, 107, 116, 107, 2, 1);
    for (let a = 0; a <= 16; a++) {
      const ang = (a / 16) * (PI / 2);
      const bx = R(116 + sin(ang) * 15), by = R(94 + cos(ang) * 15);
      put(ell(bx, by, 4, 4), 2, 0);
      px(bx - 1, by - 1, 1);
    }
    ln(131, 56, 131, 94, 9, 2); ln(129, 56, 129, 94, 2, 1);
    // Curved upper spring arm dipping to attach inside wooden box back
    for (let x = 95; x <= 131; x++) {
      const k = (131 - x) / 36;
      const wy = R(54 - sin(k * PI * 0.7) * 10 + buzzY * k * 0.6);
      put(rect(x, wy - 3, 2, 7), 2, 0);
      px(x, wy - 2, 1);
    }

    // Round polished wooden slap ball at lower-left
    const bx = 39, by = R(108 + ballTap);
    put(ell(bx, by, 18, 18), (x, y) => {
      const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy);
      if (dx < -4 && dy < -4 && d < 12) return 1;
      if (dx > 6 || dy > 8 || d > 15) return D(12)(x, y);
      if (dx < -2 && dy < -2) return D(4)(x, y);
      return D(7.5)(x, y);
    }, 3);

    // Triangular hollow wooden jawbone rattle chamber hovering upper-left
    const rx0 = 26, rx1 = 104, baseCY = 47 + buzzY;
    const chamber = mk(rx0, baseCY - 30, rx1, baseCY + 30, (x, y) => {
      const k = (x - rx0) / (rx1 - rx0);
      const hh = 27 * (1 - k * 0.72);
      return Math.abs(y - baseCY) <= hh;
    });
    put(chamber, (x, y) => {
      const k = (x - rx0) / (rx1 - rx0);
      const hh = 27 * (1 - k * 0.72);
      const dy = y - baseCY;
      const wall = Math.abs(dy) >= hh - 6.5 || x >= rx1 - 9;
      if (!wall) return 2; // dark hollow mouth cavity
      if (dy < -hh + 3 && x < rx1 - 12) return 1;
      if (dy > hh - 4 || x >= rx1 - 4) return D(11)(x, y);
      return D(6.5)(x, y);
    }, 3);

    // 6 rattling metallic pins/teeth buzzing rapidly inside open jaw
    for (let i = 0; i < 6; i++) {
      const tx = R(34 + i * 9.5);
      const tShift = R(rattleTeeth * (i % 2 === 0 ? 1 : -1));
      const h = 11 - i;
      put(rect(tx, baseCY - h + tShift, 4, h * 2), (x, y) => (Math.abs(rattleTeeth) > 1.2 || y < baseCY + tShift) ? 1 : D(4)(x, y), 1);
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vibraslap_mono;
},
function(){
const airfryer_mono = (() => {
  // ノンフライヤー 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const pull = R(Math.max(0, sin((t / N) * PI * 2 - 0.5)) * 10);
    const ledGlow = 0.5 + 0.5 * sin((t / N) * PI * 4);
    const cx = 78;

    // Small rubber feet
    put(rr(45, 127, 13, 7, 2), D(13), 2);
    put(rr(98, 127, 13, 7, 2), D(13), 2);

    // Rounded glossy black vertical egg-shaped air fryer body
    const body = mk(30, 22, 126, 131, (x, y) => {
      if (y < 23 || y > 130) return false;
      const k = (y - 23) / 107;
      let hw = 44.5;
      if (k < 0.22) hw = 35.5 + sin((k / 0.22) * PI * 0.5) * 9.0;
      else if (k > 0.85) hw = 39.0 + cos(((k - 0.85) / 0.15) * PI * 0.5) * 5.5;
      return Math.abs(x - cx) <= hw;
    });
    put(body, (x, y) => {
      const k = (y - 23) / 107;
      const hw = k < 0.22 ? 35.5 + sin((k / 0.22) * PI * 0.5) * 9.0 : (k > 0.85 ? 39.0 + cos(((k - 0.85) / 0.15) * PI * 0.5) * 5.5 : 44.5);
      const u = (x - cx) / hw;
      if (y <= 26 && Math.abs(u) < 0.65) return 1;
      if (u < -0.68 && u > -0.82 && y > 32 && y < 116) return 1;
      if (u > 0.50 || y > 120) return D(14)(x, y);
      if (u < -0.35) return D(8)(x, y);
      return D(11.5)(x, y);
    }, 3);

    // Slanted top glossy control bezel facing slightly upward
    put(ell(cx, 41, 26, 12), (x, y) => y < 35 ? D(8)(x, y) : D(14.5)(x, y), 2);
    // Blinking indicator lamp + side dots
    put(ell(cx, 41, 11, 5), ledGlow > 0.45 ? 1 : D(6), 1);
    put(ell(cx - 16, 41, 2, 2), ledGlow > 0.4 ? 1 : D(10), 1);
    put(ell(cx + 16, 41, 2, 2), ledGlow > 0.5 ? D(3) : D(14), 1);

    // Recess seam visible inside body when basket is pulled forward
    if (pull > 0) {
      put(rect(39, 73, 78, 48), D(14.5), 2);
      put(rect(43, 75, 70, 7), D(5), 1);
    }

    // Pull-out lower basket drawer sliding smoothly forward
    const dyB = pull;
    const hwB = 41 + (pull > 4 ? 2 : 0);
    const drawer = mk(cx - hwB - 1, 75 + dyB, cx + hwB + 1, 124 + dyB, (x, y) => {
      const k = (y - (75 + dyB)) / 48;
      const wn = hwB - (k > 0.8 ? (k - 0.8) * 26 : 0);
      return Math.abs(x - cx) <= wn;
    });
    put(drawer, (x, y) => {
      const ly = y - (75 + dyB);
      if (ly <= 2 || ly === 3 || ly === 4) return 1; // sleek chrome trim strip
      const u = (x - cx) / hwB;
      if (u < -0.68 && u > -0.82 && ly > 8 && ly < 40) return 1;
      if (u > 0.52 || ly > 42) return D(14)(x, y);
      if (u < -0.35) return D(8)(x, y);
      return D(11.5)(x, y);
    }, 3);

    // Prominent vertical curved silver grab handle on basket front
    put(rr(cx - 9, 85 + dyB, 18, 32, 4), (x, y) => x < cx - 3 ? 1 : (x > cx + 4 ? D(8)(x, y) : D(3)(x, y)), 2);
    fr(cx - 4, 90 + dyB, 8, 6, 2); // thumb release slot

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airfryer_mono;
},
function(){
const breadmaker_mono = (() => {
  // ホームベーカリー 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
    const n = p.length;
    return mk(a, b, c, e, (x, y) => {
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const rise = R(sin((t / N) * PI * 2) * 3.8);

    // Short feet
    put(rr(41, 129, 13, 7, 2), D(8), 2);
    put(rr(102, 129, 13, 7, 2), D(8), 2);

    // White rounded upright breadmaker body
    put(rr(34, 62, 88, 68, 5), (x, y) => {
      if (x >= 106 && x <= 116 && y >= 86 && y <= 114 && (y % 6 < 2)) return 2; // side vent louvers
      if (x > 102 || y > 122) return D(5.5)(x, y);
      if (x > 86 || y > 113) return D(2.5)(x, y);
      return 1;
    }, 3);

    // Rounded slanted top lid housing
    put(poly([[44, 34], [112, 34], [122, 66], [34, 66]]), (x, y) => {
      if (y <= 38) return 1;
      if (y >= 61 || x > 114) return D(5)(x, y);
      return D(1)(x, y);
    }, 3);
    // Lid seam line
    fr(36, 66, 84, 3, 2);

    // Top transparent viewing pane showing rising golden bread loaf inside
    put(rr(50, 39, 55, 23, 2), D(14.5), 2);
    put(rect(53, 42, 49, 17), (x, y) => {
      const arch = R(sin(((x - 53) / 49) * PI) * 6.5);
      const loafTop = 53 - arch - rise;
      // Subtle diagonal glossy reflection stripe across pane
      if (Math.abs((x - y) - 18) < 2) return 1;
      if (y >= loafTop) {
        if (y <= loafTop + 3) return D(2)(x, y);
        if (y >= 56) return D(11)(x, y);
        return D(6.5)(x, y);
      }
      return D(13.5)(x, y);
    }, 1);

    // Front clean control panel with indicator bars & blinking dots (no text or digits)
    put(rr(46, 76, 48, 24, 2), D(14), 2);
    put(rr(52, 82, 20, 9, 1), D(4), 1);
    put(rr(76, 83, 5, 5, 1), (t % 18) < 9 ? 1 : D(10), 1);
    put(rr(84, 83, 5, 5, 1), 1, 1);
    fr(52, 94, 9, 3, 1); fr(65, 94, 9, 3, 1); fr(78, 94, 9, 3, 1);

    // Gentle wisps of white baking steam rising subtly from rear lid seam
    for (let w = 0; w < 2; w++) {
      const p = ((t / N) + w * 0.5) % 1;
      const sy = R(29 - p * 17);
      const sx = R((w === 0 ? 64 : 89) + sin(p * PI * 2 + w) * 5.2);
      if (sy >= 8) {
        put(rr(sx - 2, sy - 2, 5, 5, 2), 1, 1);
        if (p < 0.6) fr(sx + 1, sy - 5, 3, 3, 1);
      }
    }

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return breadmaker_mono;
},
function(){
const inductionhob_mono = (() => {
  // 卓上IH調理器 12fps・32コマ
  const S = 156, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function poly(p) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
    const n = p.length;
    return mk(a, b, c, e, (x, y) => {
      let ins = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  // Sleek front skirt lip
  put(rr(12, 102, 132, 16, 4), (x, y) => y <= 105 ? 1 : (y >= 113 ? 2 : D(12)(x, y)), 3);
  // Angled sleek glossy black ceramic glass top deck
  put(poly([[28, 41], [128, 41], [144, 104], [12, 104]]), (x, y) => {
    if (y <= 45) return 1;
    if (y <= 48) return D(5)(x, y);
    const sheen = Math.abs((x - y * 1.1) - 8);
    if (sheen < 2.8) return D(6)(x, y);
    if (sheen < 8.5) return D(10.5)(x, y);
    return D(13.8)(x, y);
  }, 3);
  fr(34, 43, 88, 2, 1);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const heat = 0.5 - 0.5 * cos((t / N) * PI * 2);

    // Central circular heating guide rings pulsing from dashed calm -> blazing solid bright
    const cx = 78, cy = 69, rx = 32, ry = 20.5;
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -36; dx <= 36; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        const outerRing = d >= 0.88 && d <= 1.04;
        const innerRing = d >= 0.48 && d <= 0.64;
        if (outerRing || innerRing) {
          if (outerRing && heat < 0.22 && ((R(Math.atan2(dy, dx) * 6) & 1) === 0)) continue;
          const bright = heat > 0.6 ? 1 : (heat > 0.3 ? (bay(cx + dx, cy + dy) < (innerRing ? 2 : 5) ? 2 : 1) : (bay(cx + dx, cy + dy) < (innerRing ? 5 : 9) ? 2 : 1));
          px(cx + dx, cy + dy, bright);
        } else if (d < 0.48 && heat > 0.35) {
          const density = heat > 0.72 ? 5.5 : 10.5;
          px(cx + dx, cy + dy, bay(cx + dx, cy + dy) < density ? 2 : 1);
        }
      }
    }
    fr(cx - 2, cy - 1, 5, 3, heat > 0.5 ? 1 : D(6)(cx, cy));

    // Front touch operation buttons
    for (const bx of [39, 54, 96, 111]) {
      put(rr(bx, 93, 9, 6, 1), D(11), 1);
      fr(bx + 2, 95, 5, 2, 1);
    }
    // Central power button glowing with heat + indicator dot
    put(rr(73, 93, 10, 6, 1), heat > 0.4 ? 1 : D(5), 1);
    fr(76, 95, 4, 2, heat > 0.6 ? 1 : 2);
    fr(66, 95, 3, 2, 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inductionhob_mono;
},
function(){
const standmixer_mono = (() => {
  // スタンドミキサー 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
  let L = base;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  // Red solid base platform
  put(rr(24, 114, 100, 21, 5), (x, y) => y <= 118 ? 1 : (y >= 127 || x > 110 ? D(10.5)(x, y) : D(6.5)(x, y)), 3);

  // Rear vertical red column
  const colMask = mk(88, 38, 128, 116, (x, y) => {
    const bulge = sin(((y - 38) / 78) * PI) * 5.2;
    return x >= 93 - bulge * 0.4 && x <= 121 + bulge;
  });
  put(colMask, (x, y) => {
    const bulge = sin(((y - 38) / 78) * PI) * 5.2;
    const xL = 93 - bulge * 0.4, xR = 121 + bulge;
    if (x < xL + 8 && x > xL + 3 && y > 52 && y < 104) return 1;
    if (x > xR - 9) return D(10.5)(x, y);
    if (x < xL + 9) return D(3.5)(x, y);
    return D(6.5)(x, y);
  }, 3);

  // Streamlined rounded red mixer head extending over bowl
  const head = mk(24, 22, 130, 62, (x, y) => {
    const dF = Math.hypot((x - 52) / 27, (y - 43) / 19);
    const dB = Math.hypot((x - 104) / 24, (y - 42) / 18);
    const bridge = x >= 48 && x <= 108 && y >= 24 && y <= 60;
    return dF <= 1.0 || dB <= 1.0 || bridge;
  });
  put(head, (x, y) => {
    if (y === 45 || y === 46 || y === 47) return x > 104 ? D(8)(x, y) : 1; // chrome racing belt trim
    if (y >= 26 && y <= 31 && x > 38 && x < 104) return 1;
    if (y >= 54 || (x > 112 && y > 39)) return D(10.5)(x, y);
    if (y <= 34) return D(3.5)(x, y);
    return D(6.5)(x, y);
  }, 3);
  // Attachment nose cap & speed knob
  put(rr(23, 38, 8, 16, 2), (x, y) => y < 44 ? 1 : D(6)(x, y), 2);
  put(rr(99, 49, 11, 7, 2), 1, 2);

  // Chrome drop shaft
  put(rect(54, 60, 12, 10), (x, y) => x < 59 ? 1 : D(7)(x, y), 2);
  put(rect(58, 70, 5, 14), 1, 1);

  // Back inner wall of stainless mixing bowl
  const inner = mk(26, 73, 96, 122, (x, y) => {
    const dy = y - 86;
    if (dy < 0) return Math.hypot((x - 61) / 33, dy / 12) <= 1.0;
    const hw = 33 - (dy / 35) * 9.5;
    return Math.abs(x - 61) <= hw;
  });
  put(inner, D(12.5), 2);

  // Bowl side handle
  put(rr(21, 91, 8, 20, 3), (x, y) => x < 25 ? 1 : D(7)(x, y), 2);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.set(base); L = cur;
    const spinAng = (t / N) * PI * 2;

    // Spinning 3-wire balloon whisk rotating inside bowl
    for (let w = 0; w < 3; w++) {
      const a = spinAng + (w * PI * 2) / 3;
      const spread = sin(a) * 14;
      const bright = cos(a) > 0;
      for (let s = 0; s <= 24; s++) {
        const k = s / 24;
        const wy = R(73 + k * 21);
        const wx = R(61 + spread * sin(k * PI));
        fr(wx - 1, wy, 3, 2, bright ? 1 : 2);
        if (bright) px(wx, wy, 1);
      }
    }
    fr(59, 71, 3, 18, 1);

    // Front gleaming stainless steel mixing bowl hiding bottom of whisk
    const bowl = mk(25, 84, 97, 121, (x, y) => {
      const dy = y - 85;
      if (dy < 0 || dy > 35) return false;
      const hw = 34 * Math.sqrt(Math.max(0.25, 1 - ((dy / 35) ** 2) * 0.65));
      return Math.abs(x - 61) <= hw;
    });
    put(bowl, (x, y) => {
      const dy = y - 85;
      const hw = Math.max(1, 34 * Math.sqrt(Math.max(0.25, 1 - ((dy / 35) ** 2) * 0.65)));
      const u = (x - 61) / hw;
      if (dy <= 3) return u < 0.3 ? 1 : D(2.5)(x, y); // flared lip
      if (u > -0.58 && u < -0.34 && dy > 4 && dy < 29) return 1; // vertical bright chrome stripe
      if (u > 0.45 || dy > 28) return D(9.5)(x, y);
      if (u < -0.25 && u > -0.68) return D(2)(x, y);
      return D(5)(x, y);
    }, 3);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return standmixer_mono;
},
function(){
const foodprocessor_mono = (() => {
  // フードプロセッサー 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out32 = new Uint32Array(img.data.buffer);
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const cur = new Uint8Array(S * S);
  let L = cur;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
  const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
  const R = Math.round, PI = Math.PI, cos = Math.cos;
  function mk(x0, y0, x1, y1, f) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
    const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
    const d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
    return { x0, y0, w, h, d };
  }
  const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
  function rr(x, y, w, h, r) {
    return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
      const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
      const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
      return Math.hypot(px - cx, py - cy) <= r + .4;
    });
  }
  function put(m, fill, ol = 2) {
    const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
    const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!d[y * w + x]) continue;
      let c;
      if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
      else c = fn ? fill(x + m.x0, y + m.y0) : fill;
      if (c) L[(y + m.y0) * S + x + m.x0] = c;
    }
  }
  const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
  function fr(x, y, w, h, c) { x = R(x); y = R(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    cur.fill(0); L = cur;

    const vibX = (t % 2 === 0 ? 1 : -1) * (t % 4 < 2 ? 2 : 0);
    const cx = 75 + vibX;
    const spin = (t / N) * PI * 8;

    // Upper-left vertical clear feed chute
    put(rr(cx - 20, 17, 19, 27, 2), (x, y) => x < cx - 13 ? 1 : (x > cx - 6 ? D(5)(x, y) : D(2)(x, y)), 3);

    // Clear lid collar
    put(rr(cx - 37, 41, 74, 13, 4), (x, y) => y < 45 ? 1 : (y > 49 ? D(5)(x, y) : D(2)(x, y)), 3);

    // Thick clear container handle protruding rightward
    const handle = mk(cx + 34, 56, cx + 49, 89, (x, y) => {
      const hole = y >= 62 && y <= 82 && x <= cx + 42;
      return !hole;
    });
    put(handle, (x, y) => y < 62 ? 1 : (x > cx + 44 ? D(5)(x, y) : D(2)(x, y)), 3);

    // Transparent rounded work bowl
    const bowl = mk(cx - 36, 52, cx + 36, 95, (x, y) => {
      const k = (y - 52) / 43;
      const hw = 35.5 - k * 3.0;
      return Math.abs(x - cx) <= hw;
    });
    put(bowl, (x, y) => {
      const k = (y - 52) / 43;
      const hw = Math.max(1, 35.5 - k * 3.0);
      const u = (x - cx) / hw;
      if (Math.abs(x - cx) <= 4.5 && y > 57 && y < 93) return x < cx ? 1 : D(10)(x, y); // drive spindle shaft
      if (u > -0.78 && u < -0.45 && y > 56 && y < 91) return 1; // vertical glass reflection
      if (u > 0.65) return D(5)(x, y);
      return D(1.8)(x, y);
    }, 3);

    // High-speed spinning silver S-blade + crisp motion blur ring
    const bladeY = 82;
    for (let dx = -28; dx <= 28; dx++) {
      const norm = Math.abs(dx) / 28;
      if (norm > 0.35 && ((dx + t * 4) % 4 === 0)) {
        fr(cx + dx, bladeY - 2, 2, 2, 2);
        fr(cx + dx, bladeY, 2, 2, 1);
      }
    }
    const span = R(cos(spin) * 24);
    for (let s = 0; s <= Math.abs(span); s++) {
      const dir = span >= 0 ? 1 : -1;
      fr(cx + dir * s - 1, bladeY - 2, 3, 5, 2);
      px(cx + dir * s, bladeY - 1, 1);
      fr(cx - dir * s - 1, bladeY - 1, 3, 5, 2);
      px(cx - dir * s, bladeY + 1, 1);
    }

    // Sturdy wide white motor base supporting bowl
    put(rr(cx - 37, 129, 15, 7, 2), D(13), 2);
    put(rr(cx + 22, 129, 15, 7, 2), D(13), 2);
    const baseBody = mk(cx - 46, 94, cx + 46, 130, (x, y) => {
      const k = (y - 94) / 36;
      const hw = 34.5 + k * 9.8;
      return Math.abs(x - cx) <= hw;
    });
    put(baseBody, (x, y) => {
      const k = (y - 94) / 36;
      const hw = 34.5 + k * 9.8;
      const u = (x - cx) / hw;
      if (y <= 97 || (u < -0.7 && y < 120)) return 1;
      if (u > 0.45 || y > 123) return D(5.5)(x, y);
      if (u > 0.15 || y > 114) return D(2.5)(x, y);
      return 1;
    }, 3);

    // Recessed dark front button bar + power light
    put(rr(cx - 22, 108, 44, 13, 2), D(14), 2);
    put(rr(cx - 17, 112, 9, 5, 1), 1, 1);
    put(rr(cx - 4, 112, 9, 5, 1), D(2), 1);
    put(rr(cx + 9, 112, 9, 5, 1), D(5), 1);

    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foodprocessor_mono;
}
]);
