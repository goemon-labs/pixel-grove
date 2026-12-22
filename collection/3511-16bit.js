window.pixelBatch("3511-16bit",[
function(){
const plane_window_clouds_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#22293b',
    '#9da9bf',
    '#ced6e3',
    '#edf1f7',
    '#ffffff',
    '#0e2d6e',
    '#1e54ab',
    '#4d8ee0',
    '#9ecdf7',
    '#cfdef0',
    '#9eb3cf',
    '#8491a6',
    '#e8f2ff'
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

    // Tall rounded-oval aircraft cabin frame
    const inOuter = (x, y) => rrectIn(x, y, 13, 6, 61, 67, 20);
    const inGlass = (x, y) => rrectIn(x, y, 20, 13, 54, 60, 14);
    clip = inGlass;
    for (let y = 13; y <= 43; y++) {
      for (let x = 20; x <= 54; x++) p(x, y, grad(x, y, (y - 13) / 30, [6, 7, 8, 9]));
    }
    // Bright billowing white cloud carpet scrolling backward
    const off = (t / N) * 36;
    for (let y = 40; y <= 60; y++) {
      for (let x = 20; x <= 54; x++) {
        const ridge = 42.5 + Math.sin((x + off) * 0.25) * 1.8 + Math.cos((x + off) * 0.55) * 1.1;
        if (y < ridge) continue;
        const d = y - ridge;
        const puff = Math.sin((x + off) * 0.32) + Math.cos(y * 0.45);
        let c = d < 3 ? 5 : puff > 0.15 ? 5 : d < 9 ? 10 : 11;
        p(x, y, c);
      }
    }
    // Curved airplane wing + engine fairing peeking cleanly from right edge
    for (let x = 36; x <= 54; x++) {
      const wy = 46 + Math.round((x - 36) * 0.19);
      const th = x > 48 ? 3 : 2;
      for (let y = wy; y < wy + th; y++) p(x, y, y === wy ? 5 : 12);
    }
    ell(45, 49.5, 2.8, 1.8, 12); p(43, 49, 5);
    if ((t % 16) < 5) glint(37, 46, 13, 5);
    // White oval cabin bezel with recessed inner lip
    clip = null;
    for (let y = 6; y <= 67; y++) {
      for (let x = 13; x <= 61; x++) {
        if (!inOuter(x, y) || inGlass(x, y)) continue;
        const inLip = rrectIn(x, y, 18, 11, 56, 62, 16);
        let c = inLip ? (y < 36 ? 2 : 3) : (x < 24 || y < 14 ? 5 : x > 50 || y > 58 ? 3 : 4);
        raw(x, y, c);
      }
    }
    // Tiny cabin bleed-air pinhole near bottom of pane
    raw(37, 57, 2);
    outline(1);
    flush();
    return canvas;
  };
})();
return plane_window_clouds_16bit;
},
function(){
const rainy_cafe_window_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1a1216',
    '#2e1b18',
    '#543225',
    '#804f36',
    '#12192e',
    '#1c2a4a',
    '#2a406b',
    '#ff9638',
    '#ffd369',
    '#57b2f2',
    '#b8e3ff',
    '#6c94bd'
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

    setCard(8, 11, 65, 62, 4);
    for (let y = 12; y <= 61; y++) {
      for (let x = 9; x <= 64; x++) p(x, y, grad(x, y, (y - 12) / 49, [5, 6, 7, 5]));
    }
    // Distant dark cafe street buildings & eaves silhouetted behind bokeh lights
    rect(9, 26, 14, 35, 5); rect(51, 22, 13, 39, 5);
    rect(26, 38, 10, 23, 5); rect(38, 35, 11, 26, 5);
    line(18, 22, 18, 55, 5); line(45, 21, 45, 55, 5);
    // Soft out-of-focus warm orange & cool blue street bokeh lights
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    const bokeh = [
      [19, 30, 5.5, 8, 9], [31, 39, 4.5, 10, 11], [44, 27, 6.2, 8, 9],
      [53, 41, 4.8, 8, 9], [25, 49, 5.2, 10, 11], [41, 50, 4.6, 8, 9],
    ];
    for (let i = 0; i < bokeh.length; i++) {
      const [bx, by, br, cOut, cIn] = bokeh[i];
      const wobble = Math.sin(ph + i * 1.4) > 0.2 ? 0.5 : 0;
      const r = br + (i % 2 === 0 ? (pulse > 0.5 ? 0.5 : 0) : wobble);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r * 0.52) p(bx + dx, by + dy, cIn);
          else if (d <= r * 0.85) p(bx + dx, by + dy, cOut);
          else if (d <= r && ((dx + dy) & 1) === 0) p(bx + dx, by + dy, cOut);
        }
      }
    }
    // Sliding raindrops & wet glass trails
    for (let i = 0; i < 8; i++) {
      const rx = 12 + Math.floor(h2(i, 4) * 49);
      const speed = 1 + (i % 2);
      const ry = 13 + ((Math.floor(h2(i, 12) * 48) + t * speed) % 48);
      for (let tr = 1; tr <= 6; tr++) {
        if ((tr & 1) === 0) p(rx, ry - tr, 12);
      }
      p(rx, ry, 11);
      p(rx, ry + 1, 11);
      p(rx + 1, ry, 12);
    }
    // Thick warm dark wood cafe frame
    clip = null;
    for (let y = 9; y <= 64; y++) {
      for (let x = 6; x <= 67; x++) {
        if (!rrectIn(x, y, 6, 9, 67, 64, 4)) continue;
        if (rrectIn(x, y, 12, 15, 61, 58, 2)) continue;
        const c = (x < 10 || y < 13) ? 4 : (x > 63 || y > 60) ? 2 : 3;
        raw(x, y, c);
      }
    }
    // Warm sill rim glint
    rect(12, 58, 50, 2, 4);
    cardBorder(6, 9, 67, 64, 4, 1, 0, 0);
    flush();
    return canvas;
  };
})();
return rainy_cafe_window_16bit;
},
function(){
const porthole_blue_sea_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#241812',
    '#63411e',
    '#a87528',
    '#e3b242',
    '#fff0a8',
    '#2b7de0',
    '#72baf5',
    '#c7ebff',
    '#0d4c8a',
    '#1e77ba',
    '#4db2db',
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

    const cx = 37, cy = 37;
    const inGlass = (x, y) => Math.hypot(x - cx, y - cy) <= 20.5;
    clip = inGlass;
    // Gently rocking horizon simulating ship motion
    const roll = Math.sin(ph) * 0.14;
    const heave = Math.sin(ph) * 2.2;
    for (let y = 16; y <= 58; y++) {
      for (let x = 16; x <= 58; x++) {
        const hz = 38 + heave + (x - cx) * roll;
        if (y < hz) {
          let c = grad(x, y, (y - 16) / Math.max(1, hz - 16), [6, 7, 8]);
          if (Math.hypot((x - 30) / 1.5, y - 27) < 4.5 || Math.hypot((x - 35) / 1.3, y - 28.5) < 3.6) c = 12;
          p(x, y, c);
        } else {
          const v = (y - hz) / Math.max(1, 58 - hz);
          let c = grad(x, y, v, [9, 10, 11]);
          const rowH = ((y - Math.round(hz)) % (v < 0.4 ? 3 : 4)) === 0;
          const wv = Math.sin((x - t * 0.9) * (0.4 - v * 0.14) + y * 2.1);
          if (rowH && wv > 0.52) c = 12;
          p(x, y, c);
        }
      }
    }
    // Crisp riveted brass circular porthole ring
    clip = null;
    for (let y = 7; y <= 67; y++) {
      for (let x = 7; x <= 67; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 29.5 || d <= 20.5) continue;
        const lit = (cx - x) * 0.6 + (cy - y) * 0.8;
        let c = d < 22 || d > 27.8 ? 2 : lit > 16 ? 5 : lit > 3 ? 4 : lit > -12 ? 3 : 2;
        raw(x, y, c);
      }
    }
    // 8 brass rivets spaced cleanly around the ring
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8;
      const rx = Math.round(cx + Math.cos(a) * 25.2);
      const ry = Math.round(cy + Math.sin(a) * 25.2);
      raw(rx, ry, 2); raw(rx - 1, ry - 1, 5);
    }
    outline(1);
    flush();
    return canvas;
  };
})();
return porthole_blue_sea_16bit;
},
function(){
const cabin_window_snow_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1e1416',
    '#402418',
    '#6e4028',
    '#a8683a',
    '#f5b856',
    '#283c63',
    '#5877a8',
    '#9ab6db',
    '#1e3b38',
    '#315c4e',
    '#d8e8fa',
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

    setCard(9, 11, 64, 62, 2);
    for (let y = 12; y <= 61; y++) {
      for (let x = 10; x <= 63; x++) p(x, y, grad(x, y, (y - 12) / 49, [6, 7, 8, 11]));
    }
    // Snow-covered fir trees outside
    for (const [fx, top, w] of [[22, 21, 9], [49, 18, 10], [36, 26, 8]]) {
      for (let dy = 0; dy < 32; dy++) {
        const tier = dy % 8;
        const hw = Math.round((dy / 32) * w + (tier < 4 ? tier * 0.9 : 2));
        for (let dx = -hw; dx <= hw; dx++) {
          let c = tier < 2 && Math.abs(dx) > 0 ? 12 : tier === 2 ? 11 : dx < 0 ? 10 : 9;
          p(fx + dx, top + dy, c);
        }
      }
    }
    // Falling snowflakes drifting diagonally
    for (let i = 0; i < 22; i++) {
      const sx = 10 + (Math.floor(h2(i, 3) * 54) + Math.floor(t * 0.6) + 540) % 54;
      const sy = 12 + (Math.floor(h2(i, 8) * 50) + Math.floor(t * (i % 2 ? 1.04 : 0.7))) % 50;
      p(sx, sy, 12);
      if (i % 5 === 0) { p(sx + 1, sy, 11); p(sx, sy + 1, 11); }
    }
    // Thick warm wooden frame + cross mullions
    clip = null;
    const warm = Math.sin(ph * 2) > 0.2;
    for (let y = 8; y <= 65; y++) {
      for (let x = 6; x <= 67; x++) {
        const outer = x >= 6 && x <= 67 && y >= 8 && y <= 65;
        const pane = x >= 11 && x <= 62 && y >= 13 && y <= 60;
        const cross = (x >= 35 && x <= 38) || (y >= 35 && y <= 38);
        if (!outer) continue;
        if (pane && !cross) continue;
        let c = 3;
        if (x < 10 || y < 12 || x === 35 || y === 35) c = 4;
        if (x > 63 || y > 61 || x === 38 || y === 38) c = 2;
        if (warm && (y === 60 || (x >= 11 && x <= 20 && y === 61))) c = 5;
        raw(x, y, c);
      }
    }
    // Soft snow pillow perched on outer sill ledge
    for (let x = 10; x <= 63; x++) {
      const sh = Math.round(2.4 + Math.sin(x * 0.22) * 1.1);
      for (let y = 60 - sh; y <= 60; y++) raw(x, y, y === 60 - sh ? 12 : 11);
    }
    cardBorder(6, 8, 67, 65, 2, 1, 0, 0);
    flush();
    return canvas;
  };
})();
return cabin_window_snow_16bit;
},
function(){
const sleeper_train_night_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0e101c',
    '#1e2438',
    '#3a4461',
    '#5d6c91',
    '#0c1530',
    '#172854',
    '#243d75',
    '#fff4c4',
    '#d9e6ff',
    '#7d97cc',
    '#0d1724',
    '#ffbd54'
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

    setCard(8, 12, 65, 61, 6);
    for (let y = 13; y <= 46; y++) {
      for (let x = 9; x <= 64; x++) p(x, y, grad(x, y, (y - 13) / 33, [5, 6, 7]));
    }
    // Stars twinkling softly
    for (let i = 0; i < 20; i++) {
      const sx = 10 + Math.floor(h2(i, 6) * 54);
      const sy = 18 + Math.floor(h2(i, 14) * 20);
      p(sx, sy, (Math.floor(t / 6) + i) % 5 === 0 ? 9 : 10);
    }
    // Crescent moon
    for (let y = 17; y <= 29; y++) {
      for (let x = 44; x <= 57; x++) {
        if (Math.hypot(x - 50, y - 23) <= 5.2 && Math.hypot(x - 52.5, y - 21.8) > 4.7) p(x, y, 8);
      }
    }
    // Distant dark pine forest & warm village dots scrolling left
    const off = Math.floor((t / N) * 64);
    for (let x = 9; x <= 64; x++) {
      const wx = x + off;
      const th = 46 - Math.round(Math.abs(Math.sin(wx * 0.25)) * 7 + Math.abs(Math.cos(wx * 0.6)) * 3);
      for (let y = th; y <= 60; y++) p(x, y, 11);
      if (wx % 19 === 0 && th > 40) p(x, 49, 12);
      if (wx % 29 === 7) p(x, 51, 12);
    }
    // Sleeper car frame + partial pleated blind header
    clip = null;
    for (let y = 9; y <= 64; y++) {
      for (let x = 5; x <= 68; x++) {
        if (!rrectIn(x, y, 5, 9, 68, 64, 8)) continue;
        if (rrectIn(x, y, 10, 14, 63, 59, 5)) {
          if (y <= 18) raw(x, y, (y & 1) ? 3 : 2);
          continue;
        }
        raw(x, y, (x < 9 || y < 13) ? 4 : (x > 64 || y > 60) ? 2 : 3);
      }
    }
    cardBorder(5, 9, 68, 64, 8, 1, 0, 0);
    flush();
    return canvas;
  };
})();
return sleeper_train_night_16bit;
},
function(){
const savannah_golden_dusk_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1e1217',
    '#6b2126',
    '#b53b26',
    '#e66f2b',
    '#f7a838',
    '#ffd96e',
    '#e03f26',
    '#ff7b3b',
    '#472219',
    '#80401f',
    '#c47227',
    '#1d1112'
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
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 35, [2, 3, 4, 5, 6]));
    }
    // Giant red setting sun
    ell(34, 39, 11.5, 11, 7);
    ell(34, 36, 9, 7, 8);
    // Thin drifting dusk cloud streaks crossing the sun
    const cOff = (t / N) * 64;
    for (const [bx, by, len] of [[12, 32, 16], [44, 38, 14], [76, 41, 18]]) {
      const cx = 6 + ((bx - cOff + 128) % 64);
      rect(cx, by, len, 2, 4);
      rect(cx - 64, by, len, 2, 4);
    }
    // Flat savannah grassland swaying in wind
    for (let y = 46; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) {
        p(x, y, grad(x, y, (y - 46) / 16, [11, 10, 9]));
      }
    }
    for (let x = 6; x <= 67; x += 2) {
      const sw = Math.round(Math.sin(ph + x * 0.25) * 1.4);
      const gh = 4 + (x % 3);
      line(x, 48, x + sw, 48 - gh, 12);
      if (x % 4 === 0) line(x, 54, x + sw, 51, 11);
    }
    // Iconic flat-topped acacia tree silhouette
    const tx = 49, base = 51;
    line(tx, base, tx - 2, 36, 12); line(tx + 1, base, tx - 1, 36, 12);
    line(tx - 1, 39, tx - 11, 31, 12);
    line(tx, 39, tx + 9, 32, 12);
    line(tx - 1, 36, tx - 3, 29, 12);
    const tipSway = Math.round(Math.sin(ph) * 1);
    ell(48 + tipSway, 29, 15, 3.2, 12);
    ell(42 + tipSway, 30, 9, 2.4, 12);
    ell(55 + tipSway, 30, 7, 2.1, 12);
    cardBorder(5, 10, 68, 63, 5, 1, 6, 9);
    flush();
    return canvas;
  };
})();
return savannah_golden_dusk_16bit;
},
function(){
const fjord_emerald_bay_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#141f24',
    '#6190ab',
    '#9bc0cf',
    '#ddebf0',
    '#263332',
    '#3f524c',
    '#607569',
    '#849c85',
    '#0e454a',
    '#1d6f70',
    '#47a89c',
    '#e6f7fa',
    '#9ed4de'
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
    // Mirror-calm emerald fjord water winding deep into distance
    for (let y = 39; y <= 62; y++) {
      const v = (y - 39) / 23;
      for (let x = 6; x <= 67; x++) {
        const center = 37 + Math.sin(v * 2.2) * 3;
        const edge = Math.abs(x - center) / (6 + v * 21);
        const rip = Math.sin(y * 1.6 - ph * 2 + x * 0.12);
        let c = edge > 0.72 ? 9 : grad(x, y, v * 0.7, [11, 10, 9]);
        if (edge < 0.65 && (y & 1) === 0 && rip > 0.68) c = 13;
        if (y > 46 && Math.abs(x - 21) < 2 && rip > -0.1) c = 13;
        p(x, y, c);
      }
    }
    // Distant alpine ridge closing the fjord horizon
    for (let x = 23; x <= 51; x++) {
      const py = 39 - Math.round(Math.max(0, 11 - Math.abs(x - 37) * 0.85));
      for (let y = py; y <= 39; y++) p(x, y, y < py + 2 ? 4 : y < py + 5 ? 7 : 6);
    }
    // Dramatic rugged left towering cliff wall
    for (let y = 13; y <= 58; y++) {
      const rEdge = Math.round(28 - (y - 13) * 0.13 + Math.sin(y * 0.25) * 2.2);
      for (let x = 6; x <= rEdge; x++) {
        const top = y < 17 + Math.sin(x * 0.35) * 1.8;
        const facet = ((x + Math.floor(y * 0.4)) % 7 === 0);
        const c = top ? 8 : x > rEdge - 2 ? 7 : x > rEdge - 5 ? (facet ? 5 : 6) : 5;
        p(x, y, c);
      }
    }
    // Dramatic rugged right towering cliff wall
    for (let y = 15; y <= 60; y++) {
      const lEdge = Math.round(45 + (y - 15) * 0.16 + Math.cos(y * 0.27) * 2.2);
      for (let x = lEdge; x <= 67; x++) {
        const top = y < 19 + Math.cos(x * 0.28) * 1.8;
        const facet = ((x - Math.floor(y * 0.35)) % 7 === 0);
        const c = top ? 8 : x < lEdge + 2 ? 7 : x < lEdge + 5 ? (facet ? 5 : 6) : 5;
        p(x, y, c);
      }
    }
    // Flowing white thin waterfall down left cliff face
    for (let y = 19; y <= 46; y++) {
      const drop = (y - t) & 3;
      p(21, y, drop < 2 ? 12 : 13);
      p(22, y, drop === 1 ? 13 : 12);
    }
    // Splash mist puff at base of waterfall
    const mw = Math.sin(ph * 2) > 0 ? 3 : 2;
    ell(21.5, 47, mw, 1.5, 12);
    cardBorder(5, 10, 68, 63, 5, 1, 8, 9);
    flush();
    return canvas;
  };
})();
return fjord_emerald_bay_16bit;
},
function(){
const red_canyon_sunset_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#211218',
    '#472552',
    '#823964',
    '#d46759',
    '#ffad66',
    '#4f1d1b',
    '#802f22',
    '#b84828',
    '#db6e35',
    '#f7a652',
    '#fce0c7'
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
    for (let y = 11; y <= 36; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 25, [2, 3, 4, 5]));
    }
    // Pulsing sunset glow hitting canyon strata
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    // Far stratified canyon wall
    for (let x = 22; x <= 52; x++) {
      const top = 30 + Math.round(Math.sin(x * 0.25) * 1.5);
      for (let y = top; y <= 62; y++) {
        const band = ((y >> 1) + (x > 37 ? 1 : 0)) % 4;
        p(x, y, band === 0 ? 8 : band === 1 ? 7 : 6);
      }
    }
    // Drifting thin white clouds weaving between canyon walls
    const cx = Math.sin(ph) * 5;
    for (let y = 32; y <= 41; y++) {
      for (let x = 22; x <= 52; x++) {
        const w = Math.sin((x + cx) * 0.2 + y * 0.8);
        if (Math.abs(y - 35) < 2 && w > 0.2 && ((x + y) & 1) === 0) p(x, y, 11);
        if (Math.abs(y - 40) < 1.5 && w < -0.3) p(x, y, 11);
      }
    }
    // Steep layered left & right canyon cliffs
    for (let y = 16; y <= 62; y++) {
      const stepL = Math.round(13 + (y - 16) * 0.34 + ((y % 7 < 3) ? 2 : 0));
      for (let x = 6; x <= stepL; x++) {
        const strata = Math.floor(y / 3) % 4;
        let c = x >= stepL - 1 ? (pulse > 0.45 ? 10 : 9) : strata === 0 ? 9 : strata === 1 ? 8 : strata === 2 ? 7 : 6;
        p(x, y, c);
      }
      const stepR = Math.round(60 - (y - 16) * 0.34 - ((y % 6 < 3) ? 2 : 0));
      for (let x = stepR; x <= 67; x++) {
        const strata = Math.floor((y + 1) / 3) % 4;
        let c = x <= stepR + 1 ? (pulse > 0.55 ? 10 : 9) : strata === 0 ? 8 : strata === 1 ? 7 : strata === 2 ? 6 : 8;
        p(x, y, c);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 10, 6);
    flush();
    return canvas;
  };
})();
return red_canyon_sunset_16bit;
},
function(){
const lavender_hill_breeze_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#211833',
    '#479cf0',
    '#84c8fa',
    '#cceeff',
    '#ffffff',
    '#4a6b38',
    '#78a64e',
    '#47286e',
    '#7242ab',
    '#a870de',
    '#dab8ff'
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
    for (let y = 11; y <= 33; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 22, [2, 3, 4]));
    }
    // Small white cloud drifting right
    const cx = 6 + ((Math.floor((t / N) * 70)) % 70);
    for (const ox of [cx, cx - 70]) {
      ell(ox, 20, 7, 3.2, 5);
      ell(ox - 4, 21.5, 4, 2, 5);
      ell(ox + 4, 21.5, 4, 2, 5);
    }
    // Gentle rolling hill packed with vanishing rows of vivid purple lavender
    const vx = 37, vy = 26;
    for (let y = 30; y <= 62; y++) {
      const hillTop = 30 + Math.round(2.4 * Math.sin((y - 30) * 0.05));
      for (let x = 6; x <= 67; x++) {
        const slope = 30 + Math.round(Math.pow((x - 37) / 31, 2) * 5);
        if (y < slope) continue;
        const depth = (y - vy) / 36;
        const fan = (x - vx) / Math.max(0.18, depth);
        const row = Math.sin(fan * 0.95);
        // Wind ripple wave sweeping upward/back into the distance
        const breeze = Math.sin(y * 0.45 + ph * 2 - Math.abs(x - vx) * 0.1);
        let c;
        if (row > -0.15) {
          c = breeze > 0.55 ? 11 : row > 0.45 ? 10 : row > 0.1 ? 9 : 8;
        } else {
          c = depth > 0.55 ? 6 : 7;
        }
        p(x, y, c);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 5, 8);
    flush();
    return canvas;
  };
})();
return lavender_hill_breeze_16bit;
},
function(){
const alpine_flower_valley_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1a2433',
    '#286ec7',
    '#6db0f0',
    '#c4e6ff',
    '#465d82',
    '#8aa2c4',
    '#dceafa',
    '#ffffff',
    '#24592c',
    '#3f873a',
    '#78b848',
    '#ffe14a',
    '#fff8e0'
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
    // Asymmetric craggy snow-capped Dolomite/Matterhorn peaks
    for (let x = 6; x <= 67; x++) {
      const p1 = 36 - Math.max(0, 21 - Math.abs(x - 24) * 1.15 - (x < 24 ? 2 : 0));
      const p2 = 37 - Math.max(0, 14 - Math.abs(x - 43) * 0.95);
      const p3 = 38 - Math.max(0, 16 - Math.abs(x - 58) * 1.05);
      const top = Math.min(p1, p2, p3);
      const mainPeak = p1 <= p2 && p1 <= p3 ? 24 : p2 <= p3 ? 43 : 58;
      const ridge = mainPeak + Math.round(Math.sin((36 - top) * 0.5) * 1.4);
      const isLit = x < ridge;
      for (let y = Math.round(top); y <= 42; y++) {
        const snowLine = y < top + 5 + Math.sin(x * 0.6) * 2.5;
        let c = snowLine ? (isLit ? 8 : 7) : isLit ? 6 : 5;
        if (y === Math.round(top) && isLit) c = 8;
        p(x, y, c);
      }
    }
    // Drifting thin cloud skimming the peak
    const cx = 6 + ((Math.floor((t / N) * 68)) % 68);
    for (const ox of [cx, cx - 68]) {
      ell(ox, 22, 8, 2.2, 8);
      ell(ox + 4, 23, 5, 1.8, 7);
    }
    // Lush green alpine meadow
    for (let y = 40; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) {
        const slope = 40 + Math.round(Math.sin(x * 0.08 + 1.5) * 2.5);
        if (y < slope) continue;
        p(x, y, grad(x, y, (y - slope) / 22, [11, 10, 9]));
      }
    }
    // Swaying yellow and white foreground alpine flowers
    for (let i = 0; i < 24; i++) {
      const fx = 8 + Math.floor(h2(i, 3) * 58);
      const fy = 45 + Math.floor(h2(i, 9) * 16);
      const sw = Math.round(Math.sin(ph + i * 0.7) * 0.9);
      const col = i % 2 === 0 ? 12 : 13;
      p(fx + sw, fy, col);
      if (fy > 52) { p(fx, fy + 1, 9); p(fx + sw + 1, fy, col); }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 8, 9);
    flush();
    return canvas;
  };
})();
return alpine_flower_valley_16bit;
}
]);
