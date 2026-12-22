window.pixelBatch("3531-16bit",[
function(){
const blue_grotto_cavern_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0b101f',
    '#141a2b',
    '#26314a',
    '#3c5273',
    '#0e4da3',
    '#1482d9',
    '#3bc2f7',
    '#9eeeff',
    '#e3fcff'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    // Glowing blue cavern water at bottom
    for (let y = 39; y <= 62; y++) {
      const v = (y - 39) / 23;
      for (let x = 6; x <= 67; x++) {
        const d = Math.abs(x - 37) / (15 + v * 16);
        const w = Math.sin(x * 0.35 + ph * 2) * Math.cos(y * 0.7 - ph * 2);
        let c = d < 0.38 ? 8 : d < 0.68 ? 7 : d < 0.96 ? 6 : 5;
        if (v > 0.3 && (y & 1) === 0 && w > 0.55 && d < 0.75) c = 9;
        p(x, y, c);
      }
    }
    // Luminous sea-cave opening arch glowing cyan-to-white
    for (let y = 26; y <= 41; y++) {
      for (let x = 22; x <= 52; x++) {
        const d = Math.hypot((x - 37) / 11, (y - 40) / 11.5);
        if (d <= 1) p(x, y, y > 36 ? 9 : d < 0.6 ? 8 : 7);
      }
    }
    // Organic rugged arching cavern ceiling with dancing cyan caustic reflections
    for (let y = 11; y <= 55; y++) {
      for (let x = 6; x <= 67; x++) {
        const jag = Math.sin(x * 0.45) * 1.4;
        const open = Math.hypot((x - 37) / 20.5, (y - (40 + jag)) / 19.5) <= 1;
        if (open) continue;
        if (y > 41 && x > 14 && x < 60) continue;
        const cDist = Math.hypot((x - 37) / 24, (y - 40) / 23);
        const caustic = Math.sin(x * 0.42 + ph) + Math.cos(y * 0.5 - ph * 1.5);
        let c = y < 20 ? 2 : 3;
        if (cDist <= 1.07 && y < 34) c = caustic > 1.25 ? 8 : caustic > 0.65 ? 7 : 4;
        p(x, y, c);
      }
    }
    // Rough rocky stalactite teeth on arch rim
    for (const [sx, len] of [[24, 5], [32, 4], [43, 4], [50, 5]]) {
      line(sx, 20, sx, 20 + len, 2);
      p(sx + 1, 20 + 1, 4);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 4, 5);
    flush();
    return canvas;
  };
})();
return blue_grotto_cavern_16bit;
},
function(){
const arctic_midnight_sun_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1a2233',
    '#28406e',
    '#58709e',
    '#b8a3b5',
    '#f2cfa0',
    '#fff5c4',
    '#0e3d6b',
    '#1f6391',
    '#c7e0f0',
    '#f5fbff',
    '#ffdd88'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 39; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 28, [2, 3, 4, 5]));
    }
    // Low unsetting pale gold midnight sun hovering just above horizon
    ell(37, 34, 6.2, 6, 6);
    // Polar sea with golden reflection ribbon
    for (let y = 40; y <= 62; y++) {
      const v = (y - 40) / 22;
      for (let x = 6; x <= 67; x++) {
        let c = grad(x, y, v, [8, 7]);
        const sway = Math.sin(y * 1.1 - ph * 2) * 1.5;
        if (Math.abs(x - (37 + sway)) < 2.2 + v * 3.5 && Math.sin(y * 1.7 - ph * 3) > -0.25) c = 11;
        p(x, y, c);
      }
    }
    // Floating bobbing ice floes
    const floes = [[16, 48, 8, 2.5, 0], [54, 46, 9, 2.8, 1.5], [27, 56, 10, 3.2, 3.1], [50, 58, 7, 2.2, 4.4]];
    for (const [fx, fy, rw, rh, offset] of floes) {
      const by = fy + Math.round(Math.sin(ph + offset) * 1.1);
      ell(fx, by + 1, rw, rh, 9);
      ell(fx, by, rw - 1, rh - 0.6, 10);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 6, 7);
    flush();
    return canvas;
  };
})();
return arctic_midnight_sun_16bit;
},
function(){
const mediterranean_cliffs_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#182738',
    '#1d69d1',
    '#69b8f7',
    '#c7ebff',
    '#28752f',
    '#58a840',
    '#c2bab0',
    '#e8e2d8',
    '#ffffff',
    '#0b3e8c',
    '#1c6cc2'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 38; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 27, [2, 3, 4]));
    }
    // Deep cobalt Mediterranean sea
    for (let y = 39; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 39) / 23, [11, 10]));
    }
    // Dramatic sheer white chalk cliff headland on left
    for (let y = 20; y <= 55; y++) {
      const edge = Math.round(32 + Math.sin(y * 0.25) * 2.5 + Math.max(0, y - 42) * 0.6);
      for (let x = 6; x <= edge; x++) {
        if (y < 26 + Math.round(Math.sin(x * 0.2) * 1.4)) p(x, y, y < 23 ? 6 : 5);
        else {
          const stria = Math.sin(x * 0.5 + y * 0.12);
          p(x, y, x > edge - 3 ? 9 : stria > 0.25 ? 8 : 7);
        }
      }
    }
    // Animated white surf crashing against cliff base
    const surf = Math.sin(ph * 2) * 2;
    for (let x = 18; x <= 44; x++) {
      const wy = 55 + Math.round(Math.sin(x * 0.35 + ph) * 1.1);
      if (x < 40 + surf) { p(x, wy, 9); if ((x & 1) === 0) p(x, wy + 1, 9); }
    }
    // Two gliding white seabird silhouettes
    for (let i = 0; i < 2; i++) {
      const bx = 42 + ((t + i * 24) % 24);
      const by = 18 + i * 6 + Math.round(Math.sin(ph * 2 + i) * 1.4);
      p(bx, by, 9); p(bx - 1, by - 1, 9); p(bx - 2, by - 1, 9);
      p(bx + 1, by - 1, 9); p(bx + 2, by - 1, 9);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 9, 10);
    flush();
    return canvas;
  };
})();
return mediterranean_cliffs_16bit;
},
function(){
const iceberg_starry_sea_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0b1021',
    '#0d193d',
    '#1a2d61',
    '#294480',
    '#e3eeff',
    '#84a1d4',
    '#39638f',
    '#7fb3d9',
    '#c7e8ff',
    '#f2fbff',
    '#0e203d',
    '#213e63'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 43; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 32, [2, 3, 4]));
    }
    // Starry polar sky
    for (let i = 0; i < 30; i++) {
      const sx = 7 + Math.floor(h2(i, 4) * 60);
      const sy = 12 + Math.floor(h2(i, 15) * 26);
      p(sx, sy, (Math.floor(t / 6) + i * 2) % 5 === 0 ? 5 : 6);
    }
    // Faceted crystalline iceberg rising from dark polar water
    for (let y = 20; y <= 44; y++) {
      const halfL = Math.round((y - 20) * 0.7 + Math.sin(y * 0.55) * 1.4);
      const halfR = Math.round((y - 20) * 0.85);
      for (let x = 35 - halfL; x <= 35 + halfR; x++) {
        const ridge = 34 + Math.round(Math.sin(y * 0.25) * 2.5);
        const c = x < ridge ? (x === 35 - halfL || y < 26 ? 10 : 9) : (x < ridge + 5 ? 8 : 7);
        p(x, y, c);
      }
    }
    // Dark polar sea with delicate tapering shimmer reflection
    for (let y = 44; y <= 62; y++) {
      const v = (y - 44) / 18;
      for (let x = 6; x <= 67; x++) {
        const w = Math.sin(x * 0.35 + ph + y * 1.7);
        let c = 11;
        const width = (1 - v) * 15 + 3;
        if (Math.abs(x - 36) < width && (y & 1) === 0 && w > 0.25) c = w > 0.65 ? 9 : 8;
        else if ((y % 3 === 0) && w > 0.82) c = 12;
        p(x, y, c);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 9, 11);
    flush();
    return canvas;
  };
})();
return iceberg_starry_sea_16bit;
},
function(){
const misty_harbor_dawn_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1e2430',
    '#61728a',
    '#8b9eb5',
    '#c4d2e0',
    '#f0e2d6',
    '#283445',
    '#3f5066',
    '#fff5b8',
    '#2a3d54',
    '#4f6b87',
    '#a8bfcf'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 41; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 30, [2, 3, 4, 5]));
    }
    // Distant jetty & lighthouse silhouette
    rect(6, 40, 26, 3, 7);
    rect(17, 26, 4, 15, 6);
    rect(16, 24, 6, 2, 6);
    // Regularly blinking lighthouse beacon
    const on = (t % 24) < 10;
    if (on) {
      glint(19, 25, 8, 5);
      for (let dx = 3; dx <= 16; dx++) {
        const y = 25 - Math.round(dx * 0.12);
        if ((dx & 1) === 0) p(19 + dx, y, 8);
      }
    } else {
      p(19, 25, 5);
    }
    // Distant docked sailboat silhouettes with curved hulls & slanted rigging
    for (const [mx, mh] of [[38, 16], [48, 19], [57, 15]]) {
      line(mx, 42, mx, 42 - mh, 6);
      line(mx, 42 - mh + 2, mx + 5, 41, 7);
      line(mx, 42 - mh + 3, mx - 4, 41, 7);
      rect(mx - 4, 41, 9, 2, 6); p(mx + 5, 40, 6); p(mx - 4, 40, 6);
    }
    // Calm rippling dawn harbor water
    for (let y = 43; y <= 62; y++) {
      const v = (y - 43) / 19;
      for (let x = 6; x <= 67; x++) {
        const rip = Math.sin(y * 1.4 + ph * 2 + x * 0.18);
        let c = grad(x, y, v, [10, 9]);
        if (on && Math.abs(x - 19) < 2 && rip > 0.1) c = 8;
        else if (rip > 0.65) c = 11;
        p(x, y, c);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 5, 9);
    flush();
    return canvas;
  };
})();
return misty_harbor_dawn_16bit;
},
function(){
const sunlit_coral_shallows_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0b2429',
    '#0e5463',
    '#1a8c8f',
    '#47cfb8',
    '#9ef7e3',
    '#e6fff9',
    '#243d45',
    '#e05c70',
    '#f7944d',
    '#f7d65e'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 51, [5, 4, 3, 2]));
    }
    // Wavy overhead sunlit water surface
    for (let x = 6; x <= 67; x++) {
      const sy = 14 + Math.round(Math.sin(x * 0.25 + ph) * 1.4);
      for (let y = 11; y <= sy; y++) p(x, y, y === sy ? 6 : 5);
    }
    // Diagonal shimmering god rays slicing into the water
    const rs = Math.sin(ph) * 2.5;
    for (let y = 14; y <= 56; y++) {
      for (let x = 6; x <= 67; x++) {
        const u = x - (y - 14) * 0.35 - rs;
        if ((u > 18 && u < 24) || (u > 36 && u < 41) || (u > 50 && u < 54)) {
          if (((x + y) & 1) === 0 || (u > 20 && u < 22)) p(x, y, u > 20 && u < 22 ? 6 : 5);
        }
      }
    }
    // Colorful coral reef bed along the bottom
    for (let x = 6; x <= 67; x++) {
      const floor = 56 + Math.round(Math.sin(x * 0.16) * 2.5);
      for (let y = floor; y <= 62; y++) p(x, y, 7);
    }
    // Coral branches (pink, orange, yellow)
    const drawCoral = (cx, by, h, c) => {
      line(cx, by, cx, by - h, c);
      line(cx, by - Math.floor(h * 0.45), cx - 3, by - Math.floor(h * 0.8), c);
      line(cx, by - Math.floor(h * 0.6), cx + 3, by - h, c);
      p(cx - 3, by - Math.floor(h * 0.8), c); p(cx + 3, by - h, c);
    };
    drawCoral(18, 57, 9, 8);
    drawCoral(30, 58, 7, 10);
    drawCoral(46, 56, 10, 9);
    drawCoral(56, 57, 8, 8);
    // Tiny silver rising air bubbles
    for (let i = 0; i < 6; i++) {
      const prog = ((t + i * 8) % 48) / 47;
      const bx = 16 + i * 8 + Math.round(Math.sin(prog * Math.PI * 3 + i) * 2);
      const by = 54 - Math.floor(prog * 38);
      p(bx, by, 6);
      if (i % 2 === 0) p(bx + 1, by, 5);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 6, 2);
    flush();
    return canvas;
  };
})();
return sunlit_coral_shallows_16bit;
},
function(){
const himalayan_snow_peaks_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#142038',
    '#12409c',
    '#286bc7',
    '#7cbdf5',
    '#2d4978',
    '#6182b3',
    '#b8d4f0',
    '#ffffff'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 46; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 35, [2, 3, 4]));
    }
    // Razor-sharp towering Himalayan snow peaks
    const peaks = [[20, 29, 17], [38, 19, 22], [56, 28, 16]];
    for (const [px, py, hw] of peaks) {
      for (let y = py; y <= 62; y++) {
        const span = Math.round(((y - py) / (62 - py)) * hw * 1.45);
        for (let x = px - span; x <= px + span; x++) {
          const ridge = px + Math.round(Math.sin(y * 0.35) * 1.2);
          let c;
          if (x < ridge) c = (y - py) % 7 === 0 && x > ridge - 4 ? 7 : 8;
          else c = x < ridge + 3 ? 7 : ((x + y) & 1) === 0 ? 6 : 5;
          p(x, y, c);
        }
      }
    }
    // Continuous white spindrift snow plume blowing right from summit!
    for (let dx = 1; dx <= 20; dx++) {
      const py = 19 + Math.round(Math.sin(dx * 0.35 - ph * 2) * 1.3 + dx * 0.08);
      if (((dx - (t >> 1)) & 3) !== 3) p(38 + dx, py, dx < 10 ? 8 : 7);
      if (dx < 14 && (dx & 1) === 0) p(38 + dx, py + 1, 7);
    }
    // Twinkling ice wall specular glint
    if ((t % 12) < 4) glint(31, 31, 8, 7);
    cardBorder(5, 10, 68, 63, 5, 1, 8, 5);
    flush();
    return canvas;
  };
})();
return himalayan_snow_peaks_16bit;
},
function(){
const mars_red_horizon_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#241414',
    '#614042',
    '#a86452',
    '#e39c76',
    '#4f1d17',
    '#8f3422',
    '#c7542e',
    '#e87e45',
    '#b8d8ff',
    '#ffffff',
    '#f2b38c'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 38; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 27, [2, 3, 4]));
    }
    // Martian iconic small pale-blue setting sun & subtle pulsing halo
    const halo = Math.sin(ph) > 0 ? 4.8 : 4.2;
    ell(37, 34, halo, halo, 9);
    ell(37, 34, 2.7, 2.7, 10);
    // Distant mesas and rolling rusty sand plains
    for (let x = 6; x <= 67; x++) {
      const m = 39 - Math.round(x > 10 && x < 24 ? 5 : x > 49 && x < 63 ? 6 : 0);
      for (let y = m; y <= 46; y++) p(x, y, y === m ? 8 : 6);
    }
    for (let y = 45; y <= 62; y++) {
      const v = (y - 45) / 17;
      for (let x = 6; x <= 67; x++) {
        const dune = Math.sin(x * 0.14 + y * 0.35) * 0.2;
        p(x, y, grad(x, y, Math.max(0, Math.min(1, v * 0.8 + dune)), [8, 7, 6, 5]));
      }
    }
    // Foreground dark red boulders
    ell(17, 54, 6, 3.2, 5); ell(16, 53, 4.5, 2, 7);
    ell(55, 57, 7, 3.8, 5); ell(54, 55.5, 5, 2, 7);
    // Thin reddish dust ribbon drifting slowly right along horizon
    const off = Math.floor((t / N) * 68);
    for (let i = 0; i < 16; i++) {
      const dx = 6 + (Math.floor(h2(i, 4) * 62) + off) % 62;
      const dy = 39 + (i % 5);
      p(dx, dy, 11); p(dx + 1, dy, 11);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 8, 5);
    flush();
    return canvas;
  };
})();
return mars_red_horizon_16bit;
},
function(){
const alien_ring_horizon_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#110c1c',
    '#0b0d1f',
    '#191e40',
    '#ffffff',
    '#8499c7',
    '#28628c',
    '#479cc4',
    '#84d6f0',
    '#d9f7ff',
    '#58a8c7',
    '#261b38',
    '#493463',
    '#785999'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 49; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 38, [2, 2, 3]));
    }
    // Twinkling stars
    for (let i = 0; i < 28; i++) {
      const sx = 7 + Math.floor(h2(i, 7) * 60);
      const sy = 12 + Math.floor(h2(i, 19) * 34);
      p(sx, sy, (Math.floor(t / 6) + i) % 5 === 0 ? 4 : 5);
    }
    // Back half of giant tilted ice-cyan planetary ring
    const glintPos = (t / N) * Math.PI * 2;
    const drawRing = (front) => {
      for (let y = 12; y <= 47; y++) {
        for (let x = 8; x <= 65; x++) {
          const dx = x - 37, dy = y - 29;
          const rx = dx * 0.9 - dy * 0.43;
          const ry = (dx * 0.43 + dy * 0.9) * 3.1;
          if ((front && ry < 0) || (!front && ry >= 0)) continue;
          const d = Math.hypot(rx, ry);
          if (d >= 16 && d <= 26 && Math.abs(d - 20.5) > 1.1) {
            const ang = Math.atan2(ry, rx);
            const lit = Math.cos(ang - glintPos) > 0.72;
            p(x, y, lit ? 4 : d > 22 ? 9 : 10);
          }
        }
      }
    };
    drawRing(false);
    // Huge gas giant sphere
    for (let y = 16; y <= 42; y++) {
      for (let x = 24; x <= 50; x++) {
        const dx = x - 37, dy = y - 29;
        if (dx * dx + dy * dy <= 144) {
          const band = Math.sin(dy * 0.55 + dx * 0.15) * 0.2;
          const lit = (-dx * 0.65 - dy * 0.55) / 12 + band;
          p(x, y, lit > 0.35 ? 8 : lit > -0.25 ? 7 : 6);
        }
      }
    }
    drawRing(true);
    // Craggy dark purple alien moon horizon
    for (let x = 6; x <= 67; x++) {
      const h = 48 + Math.round(Math.sin(x * 0.16) * 2.5 + Math.cos(x * 0.39) * 1.4);
      for (let y = h; y <= 62; y++) {
        p(x, y, y === h ? 13 : y < h + 4 ? 12 : 11);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 8, 11);
    flush();
    return canvas;
  };
})();
return alien_ring_horizon_16bit;
},
function(){
const neon_rain_alley_bg_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0d0b18',
    '#141226',
    '#242042',
    '#3a3461',
    '#ff4fa3',
    '#ffb8de',
    '#36e3ff',
    '#c7f8ff',
    '#242c47',
    '#9cb8d4'
  ];
  const PAL = HEX.map(h => h ? [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)] : [0,0,0]);
  const g = new Uint8Array(S * S);
  const o = new Uint8Array(S * S);
  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let clip = null;

  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function p(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    if (clip && !clip(x, y)) return;
    g[y * S + x] = c;
  }
  function raw(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = x | 0, y0 = y | 0, x1 = x0 + (w | 0), y1 = y0 + (h | 0);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) p(i, j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      p(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) p(x, y, c);
      }
    }
  }
  function grad(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    const frac = f - i;
    return frac * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function rrectIn(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function setCard(x0, y0, x1, y1, r) {
    clip = (x, y) => rrectIn(x, y, x0, y0, x1, y1, r);
  }
  function outline(oc) {
    o.set(g);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) o[i] = oc;
      }
    }
    g.set(o);
  }
  function cardBorder(x0, y0, x1, y1, r, oc, hi, lo) {
    clip = null;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrectIn(x, y, x0, y0, x1, y1, r)) continue;
        const inner = rrectIn(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, Math.max(0, r - 1));
        if (!inner) { raw(x, y, oc); continue; }
        const inner2 = rrectIn(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, Math.max(0, r - 2));
        if (!inner2) {
          if (hi && (y === y0 + 1 || x === x0 + 1)) raw(x, y, hi);
          else if (lo && (y === y1 - 1 || x === x1 - 1)) raw(x, y, lo);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = g[i], k = i << 2;
      if (!c) { data[k] = data[k+1] = data[k+2] = data[k+3] = 0; }
      else { const col = PAL[c]; data[k] = col[0]; data[k+1] = col[1]; data[k+2] = col[2]; data[k+3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  function sp(x, y, c) { p(x, y, c); }
  function glint(cx, cy, c, c2) { p(cx, cy, c); if (c2) { p(cx-1,cy,c2); p(cx+1,cy,c2); p(cx,cy-1,c2); p(cx,cy+1,c2); } }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.fill(0);
    clip = null;

    setCard(5, 10, 68, 63, 5);
    for (let y = 11; y <= 46; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 35, [2, 3]));
    }
    // Tall dark cyberpunk skyscrapers closing in toward alley center
    rect(6, 11, 17, 37, 2); rect(22, 11, 1, 37, 4);
    rect(51, 11, 17, 37, 2); rect(51, 11, 1, 37, 4);
    // Mid-depth skyline blocks
    rect(23, 18, 9, 30, 3); rect(41, 16, 10, 32, 3);
    // Vertical pink & cyan glowing neon sign bars (no text!)
    const blink = (t % 24) < 18;
    rect(11, 17, 5, 13, 5); rect(12, 18, 3, 11, blink ? 6 : 5);
    rect(18, 28, 3, 11, 7); rect(19, 29, 1, 9, 8);
    rect(53, 15, 5, 15, 7); rect(54, 16, 3, 13, 8);
    rect(59, 29, 4, 11, 5); rect(60, 30, 2, 9, 6);
    rect(25, 25, 4, 8, 5);
    rect(45, 23, 4, 9, 7);
    // Wet neon-reflecting rain-slicked alley street
    for (let y = 47; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) {
        const rip = Math.sin(y * 1.9 + ph * 2 + x * 0.25);
        let c = 9;
        if (x >= 11 && x <= 21 && rip > 0) c = x < 17 ? 5 : 7;
        else if (x >= 52 && x <= 63 && rip > -0.1) c = x < 58 ? 7 : 5;
        else if (x >= 25 && x <= 49 && rip > 0.35) c = x < 37 ? 5 : 7;
        p(x, y, c);
      }
    }
    // Crisp slanted falling rain streaks
    for (let i = 0; i < 28; i++) {
      const rx = 6 + (Math.floor(h2(i, 6) * 62) - t * 2 + 620) % 62;
      const ry = 11 + (Math.floor(h2(i, 12) * 52) + t * 4) % 52;
      line(rx, ry, rx - 1, ry + 2, 10);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 7, 5);
    flush();
    return canvas;
  };
})();
return neon_rain_alley_bg_16bit;
}
]);
