window.pixelBatch("3541-16bit",[
function(){
const rice_terraces_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#18241d',
    '#472e21',
    '#784e34',
    '#28612b',
    '#49963b',
    '#84cc52',
    '#1e62a8',
    '#4fa3e3',
    '#99d4f7',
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

    // 5 lush curved stepped rice paddy terraces seen from 3/4 oblique view
    const tiers = [
      { cx: 37, cy: 19, rx: 14, ry: 5.5, h: 6 },
      { cx: 37, cy: 26, rx: 20, ry: 7.0, h: 6 },
      { cx: 37, cy: 34, rx: 25, ry: 8.2, h: 6 },
      { cx: 37, cy: 42, rx: 29, ry: 9.2, h: 7 },
      { cx: 37, cy: 50, rx: 31, ry: 9.8, h: 8 },
    ];
    const cShift = Math.sin(ph) * 5;
    for (let k = tiers.length - 1; k >= 0; k--) {
      const tr = tiers[k];
      // Soil / grassy vertical riser under this tier
      for (let dy = 1; dy <= tr.h; dy++) {
        for (let x = Math.round(tr.cx - tr.rx); x <= Math.round(tr.cx + tr.rx); x++) {
          const dx = (x - tr.cx) / tr.rx;
          const rimY = tr.cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * tr.ry;
          const y = Math.round(rimY + dy);
          p(x, y, dy < 3 ? (dx < 0 ? 5 : 4) : (dx < 0.1 ? 3 : 2));
        }
      }
      // Green levee rim + mirror water pool inside each paddy terrace
      for (let y = Math.floor(tr.cy - tr.ry); y <= Math.ceil(tr.cy + tr.ry); y++) {
        for (let x = Math.floor(tr.cx - tr.rx); x <= Math.ceil(tr.cx + tr.rx); x++) {
          const d = Math.hypot((x - tr.cx) / tr.rx, (y - tr.cy) / tr.ry);
          if (d > 1) continue;
          if (d > 0.85) { p(x, y, y < tr.cy ? 6 : 5); continue; }
          let c = d > 0.72 ? 7 : ((x - tr.cx) < 2 ? 9 : 8);
          // Moving reflected cloud patch across water surface
          const rc = Math.sin((x + cShift + k * 7) * 0.22);
          if (rc > 0.65 && y < tr.cy + 3) c = 10;
          // Swaying green rice seedling rows inside the flooded step
          if (y > tr.cy - 2 && ((x + (Math.sin(ph + k) > 0 ? 1 : 0)) % 5 === 0) && (y % 3 === 0)) c = 6;
          p(x, y, c);
        }
      }
    }
    outline(1);
    flush();
    return canvas;
  };
})();
return rice_terraces_16bit;
},
function(){
const lava_plateau_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#140e12',
    '#241e26',
    '#3c3440',
    '#5c5261',
    '#a82419',
    '#e34b1e',
    '#ff9624',
    '#ffe866'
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

    // Thick dark basalt plateau slab
    for (let y = 34; y <= 55; y++) {
      for (let x = 7; x <= 67; x++) {
        const dx = (x - 37) / 30;
        const bot = 47 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 8.5;
        if (y <= bot) p(x, y, (x < 32 ? 3 : 2));
      }
    }
    // Plateau top oval with winding magma fissures flowing down
    for (let y = 18; y <= 46; y++) {
      for (let x = 7; x <= 67; x++) {
        const dx = (x - 37) / 30, dy = (y - 32) / 14;
        if (dx * dx + dy * dy > 1) continue;
        // Three branching lava rivers
        const f1 = Math.abs(x - (34 + Math.sin((y - 18) * 0.25) * 7));
        const f2 = Math.abs(x - (47 - (y - 24) * 0.45 + Math.cos(y * 0.3) * 3));
        const f3 = Math.abs(x - (22 + (y - 22) * 0.38));
        const flow = Math.sin(y * 0.7 - ph * 3);
        let c = dx * dx + dy * dy > 0.85 ? 4 : ((x + y * 2) % 7 === 0 ? 4 : 3);
        if (f1 < 2.2 || (y > 23 && f2 < 1.8) || (y > 22 && f3 < 1.6)) {
          const minD = Math.min(f1, f2, f3);
          c = minD < 0.9 && flow > -0.2 ? 8 : minD < 1.4 ? 7 : minD < 1.9 ? 6 : 5;
        }
        p(x, y, c);
      }
    }
    // Spillover magma stream cascading over front edge
    for (let y = 43; y <= 55; y++) {
      const mx = 37 + Math.round(Math.sin(y * 0.45) * 2);
      const pulse = ((y - t) & 3) < 2;
      p(mx, y, pulse ? 8 : 7); p(mx + 1, y, 6); p(mx - 1, y, 5);
    }
    // Rising hot sparks
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      const sx = 22 + i * 11 + Math.round(Math.sin(life * 0.4) * 2);
      const sy = 36 - Math.floor(life * 0.45);
      if (life < 32) p(sx, sy, life < 12 ? 8 : 7);
    }
    outline(1);
    flush();
    return canvas;
  };
})();
return lava_plateau_16bit;
},
function(){
const glacier_crevasse_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#14243b',
    '#0b2c69',
    '#175eb5',
    '#2eb5f2',
    '#8ae8ff',
    '#82a8cf',
    '#b8d8f2',
    '#e6f4ff',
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

    // Angular jagged glacier ice block cutaway sliced deeply by glowing blue crevasse
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    for (let y = 16; y <= 58; y++) {
      for (let x = 8; x <= 66; x++) {
        // Isometric faceted diamond/hexagon ice cliff silhouette
        const topOK = y >= 17 + Math.abs(x - 36) * 0.34;
        const botOK = y <= 57 - Math.abs(x - 37) * 0.28;
        const sideOK = x >= 8 + Math.max(0, 26 - y) * 0.45 && x <= 66 - Math.max(0, 26 - y) * 0.45;
        if (!topOK || !botOK || !sideOK) continue;
        // Front vertical cliff wall vs flat top snow deck
        const cliffY = 44 - Math.abs(x - 37) * 0.22;
        const isCliff = y > cliffY;
        const crackX = 35 + (y - 30) * 0.55 + Math.sin(y * 0.45) * 1.4;
        const cw = isCliff ? 3.5 : Math.max(1.2, 4.6 - Math.abs(y - 30) * 0.14);
        const dist = Math.abs(x - crackX);
        if (dist <= cw && y >= 20 && y <= 53) {
          const inner = dist / cw;
          p(x, y, inner < 0.36 ? (pulse > 0.45 ? 5 : 4) : inner < 0.72 ? 3 : 2);
        } else if (!isCliff) {
          p(x, y, dist <= cw + 1.5 ? 5 : x < 34 ? 9 : 8);
        } else {
          p(x, y, x < 37 ? 7 : 6);
        }
      }
    }
    // Crisp drifting frost wisps off the chasm rim
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      const sx = 28 + i * 5 + Math.floor(life * 0.22);
      const sy = 31 - Math.floor(life * 0.2);
      if (life < 28) p(sx, sy, 9);
    }
    outline(1);
    flush();
    return canvas;
  };
})();
return glacier_crevasse_16bit;
},
function(){
const sky_waterfall_isle_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1a212b',
    '#3f332c',
    '#6b5444',
    '#9c7d61',
    '#285c2d',
    '#4f963d',
    '#8cd459',
    '#2682c7',
    '#9ee8ff',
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

    // Gentle floating bobbing cycle (stays safely inside frame margin, ~80% occ!)
    const bob = Math.round(Math.sin(ph) * 2.2);
    const ty = 21 + bob;
    // Tapered craggy floating rock island underside cone
    for (let dy = 0; dy <= 25; dy++) {
      const w = Math.round(Math.pow(1 - dy / 26, 0.85) * 27 + Math.sin(dy * 0.65) * 1.8);
      for (let dx = -w; dx <= w; dx++) {
        p(37 + dx, ty + 3 + dy, dx < -w * 0.28 ? 4 : dx < w * 0.35 ? 3 : 2);
      }
    }
    // Tiny floating satellite rock pebbles flanking the island
    ell(12, ty + 20 - Math.round(Math.sin(ph + 1) * 1.5), 2.2, 2.0, 3);
    ell(62, ty + 16 + Math.round(Math.sin(ph + 2) * 1.5), 2.0, 1.8, 3);
    // Lush overhanging mossy turf top
    for (let y = ty - 6; y <= ty + 5; y++) {
      for (let x = 9; x <= 65; x++) {
        const dx = (x - 37) / 28, dy = (y - ty) / 6.2;
        if (dx * dx + dy * dy <= 1) {
          p(x, y, y > ty + 2 ? 5 : (dy < -0.2 || dx < -0.2) ? 7 : 6);
        }
      }
    }
    // Lush mossy rock + miniature canopy tree & spring pool feeding waterfall
    ell(23, ty - 6, 5.5, 4.5, 6); ell(22, ty - 7, 3.8, 2.8, 7);
    ell(42, ty - 1, 9, 3.2, 8); ell(43, ty - 1.5, 5, 1.6, 9);
    // Continuous cascading white-cyan waterfall plunging into void
    for (let y = ty; y <= 60 + bob; y++) {
      const v = (y - ty) / Math.max(1, 60 + bob - ty);
      const drop = (y - t * 2 + 120) & 3;
      const spread = v > 0.72 ? 1 : 0;
      p(44, y, drop < 2 ? 10 : 9);
      p(45, y, drop === 1 ? 9 : 10);
      if (spread) { p(43, y, 9); p(46, y, 10); }
    }
    // Bubbling falling mist puffs at the tail of the waterfall
    const mf = (t % 12) < 6 ? 1 : 0;
    ell(44.5, 60 + bob, 4.5 + mf, 2, 10);
    p(40, 59 + bob - mf, 10); p(49, 58 + bob + mf, 9);
    outline(1);
    flush();
    return canvas;
  };
})();
return sky_waterfall_isle_16bit;
},
function(){
const coral_atoll_ring_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#122b38',
    '#17639e',
    '#28a8ba',
    '#61e8cf',
    '#b8fff0',
    '#f27c93',
    '#ffadc2',
    '#e3c691',
    '#fff0c7',
    '#39853b',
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

    // Oblique 3/4 ring-shaped tropical atoll island
    const waveR = Math.sin(ph) * 0.05;
    for (let y = 16; y <= 58; y++) {
      for (let x = 7; x <= 67; x++) {
        const dx = (x - 37) / 29, dy = (y - 37) / 18;
        const d = Math.hypot(dx, dy);
        if (d > 1.03) continue;
        // White surf ring lapping outer coral edge
        if (d > 0.94 + waveR) { p(x, y, ((x + y) & 1) ? 11 : 2); continue; }
        // Pink coral reef outer shelf
        if (d > 0.78) { p(x, y, d < 0.85 ? 7 : 6); continue; }
        // Golden-white sandy atoll ring (with tiny inlet gap on lower right!)
        const isGap = x > 48 && y > 40 && y < 48 && d > 0.5;
        if (d > 0.56 && !isGap) {
          p(x, y, d < 0.68 ? 9 : 8);
          continue;
        }
        // Glowing emerald shallow lagoon inside the ring
        const spark = Math.sin(x * 0.45 + ph * 2) * Math.cos(y * 0.6 - ph);
        p(x, y, spark > 0.68 ? 5 : d > 0.44 ? 3 : 4);
      }
    }
    // Small tropical green foliage tuft on north sand bar
    ell(29, 25, 4.5, 2.5, 10);
    ell(45, 24, 3.5, 2.0, 10);
    outline(1);
    flush();
    return canvas;
  };
})();
return coral_atoll_ring_16bit;
},
function(){
const ancient_step_ruins_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#211b19',
    '#614d3d',
    '#8f7356',
    '#c2a47d',
    '#e3cca4',
    '#285931',
    '#4f8c44',
    '#fff5b8'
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

    // Grand stepped stone ruins staircase with broken side balustrades
    for (let s = 0; s < 6; s++) {
      const yTop = 19 + s * 6;
      const hw = 14 + s * 2.5;
      const x0 = Math.round(37 - hw), x1 = Math.round(37 + hw);
      // Step riser + tread
      rect(x0, yTop, x1 - x0, 4, s % 2 === 0 ? 4 : 5);
      rect(x0, yTop + 4, x1 - x0, 3, 2);
      // Side stone balustrade blocks (weathered/cracked heights)
      const bH = s === 2 ? 4 : 6;
      rect(x0 - 4, yTop - 3, 5, bH + 4, 3);
      rect(x0 - 4, yTop - 3, 5, 2, 5);
      rect(x1, yTop - 2, 5, (s === 4 ? 3 : 6) + 3, 2);
      rect(x1, yTop - 2, 5, 2, 4);
      // Cracks & mossy patches along stone steps
      p(x0 + 4 + s * 2, yTop + 2, 2);
      if (s % 2 === 0) { rect(x0 + 1, yTop, 5, 2, 7); p(x0 + 2, yTop + 2, 6); }
      else { rect(x1 - 6, yTop + 1, 5, 2, 6); }
    }
    // Swaying green hanging vines draping over left & right rails
    const sw = Math.round(Math.sin(ph) * 1.1);
    line(19, 24, 19 + sw, 36, 7); line(20, 26, 20 + sw, 33, 6);
    line(54, 29, 54 + sw, 43, 7); line(55, 31, 55 + sw, 40, 6);
    // Floating golden ruin dust motes rising gently
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      const mx = 26 + i * 8 + Math.round(Math.sin(life * 0.25) * 2);
      const my = 52 - Math.floor(life * 0.65);
      if (life < 40) p(mx, my, 8);
    }
    outline(1);
    flush();
    return canvas;
  };
})();
return ancient_step_ruins_16bit;
},
function(){
const travertine_terraces_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#24303d',
    '#99adc2',
    '#cad6e3',
    '#edf2f7',
    '#ffffff',
    '#1e90b8',
    '#58d4ed',
    '#c7f8ff'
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

    // Organic scalloped Pamukkale-style white limestone pools (~82% width)
    const pools = [
      { cx: 37, cy: 19, rx: 16, ry: 5.5, h: 7 },
      { cx: 25, cy: 31, rx: 17, ry: 6.2, h: 8 },
      { cx: 49, cy: 33, rx: 17, ry: 6.2, h: 8 },
      { cx: 37, cy: 46, rx: 27, ry: 8.5, h: 10 },
    ];
    for (let k = 0; k < pools.length; k++) {
      const pl = pools[k];
      // Scalloped pure white stalactite wall under each basin
      for (let dy = 1; dy <= pl.h; dy++) {
        for (let x = Math.round(pl.cx - pl.rx); x <= Math.round(pl.cx + pl.rx); x++) {
          const dx = (x - pl.cx) / pl.rx;
          const rimY = pl.cy + Math.sqrt(Math.max(0, 1 - dx * dx)) * pl.ry;
          const flute = Math.sin(x * 0.85) > 0.2 ? 4 : dx > 0.22 ? 2 : 3;
          p(x, Math.round(rimY + dy), flute);
        }
      }
      // Clear pale cyan pool nested inside snowy white rounded rim
      for (let y = Math.floor(pl.cy - pl.ry); y <= Math.ceil(pl.cy + pl.ry); y++) {
        for (let x = Math.floor(pl.cx - pl.rx); x <= Math.ceil(pl.cx + pl.rx); x++) {
          const d = Math.hypot((x - pl.cx) / pl.rx, (y - pl.cy) / pl.ry);
          if (d > 1) continue;
          if (d > 0.78) p(x, y, 5);
          else {
            const gl = Math.sin(x * 0.55 + ph * 2 + k) > 0.68;
            p(x, y, gl ? 8 : d > 0.52 ? 6 : 7);
          }
        }
      }
    }
    // Thin glistening overflow water ribbons dripping from upper rim down
    for (const [wx, y0, y1] of [[28, 24, 31], [46, 24, 32], [29, 38, 45], [46, 40, 46], [37, 55, 62]]) {
      for (let y = y0; y <= y1; y++) p(wx, y, ((y - t) & 1) ? 8 : 7);
    }
    outline(1);
    flush();
    return canvas;
  };
})();
return travertine_terraces_16bit;
},
function(){
const basalt_columns_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#14151c',
    '#282a38',
    '#404457',
    '#5e657d',
    '#848ea8',
    '#b8e3fa',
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

    // Tightly packed stepped cluster of hexagonal basalt pillars
    const cols = [
      [17, 41, 18, 6], [26, 33, 26, 6], [35, 22, 37, 7], [44, 29, 30, 6],
      [53, 39, 20, 6], [21, 45, 14, 6], [31, 38, 21, 6], [40, 35, 24, 6],
      [49, 44, 15, 6], [58, 47, 12, 5], [12, 48, 11, 5]
    ];
    for (const [cx, topY, h, hw] of cols) {
      // Hexagonal column body (left lit facet, center mid, right dark)
      for (let y = topY; y <= topY + h; y++) {
        for (let dx = -hw; dx <= hw; dx++) {
          let c = dx < -1 ? 3 : dx > 2 ? 2 : 3;
          if (dx === -hw) c = 4;
          p(cx + dx, y, c);
        }
      }
      // Crisp isometric hexagonal flat cap on top
      for (let dy = -3; dy <= 3; dy++) {
        const w = hw - Math.abs(dy);
        for (let dx = -w; dx <= w; dx++) {
          const wet = ((cx + topY + (t >> 2)) % 5 === 0) && dy === -1 && dx === 0;
          p(cx + dx, topY + dy, wet ? 7 : dy < 0 ? 5 : 4);
        }
      }
    }
    // White sea spray cresting against column bases
    for (let x = 9; x <= 64; x++) {
      const wave = Math.sin(x * 0.3 + ph * 2) * 1.8;
      const y = Math.round(58 + wave);
      if (wave > -0.4) { p(x, y, 7); p(x, y + 1, 6); }
    }
    outline(1);
    flush();
    return canvas;
  };
})();
return basalt_columns_16bit;
},
function(){
const desert_rock_arch_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#241412',
    '#59241c',
    '#8f3924',
    '#c4562d',
    '#e67c3c',
    '#f7b267',
    '#fce5c7'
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

    // Thick flat sandstone mesa pedestal
    for (let y = 49; y <= 59; y++) {
      for (let x = 8; x <= 66; x++) {
        const dx = (x - 37) / 29;
        const bot = 53 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 6;
        if (y <= bot) p(x, y, y < 52 ? 5 : y < 55 ? 4 : 3);
      }
    }
    // Rugged asymmetric Delicate-Arch inspired wind-eroded red rock bridge!
    for (let y = 16; y <= 52; y++) {
      for (let x = 11; x <= 63; x++) {
        // Slightly squarer wind-carved outer shoulders + crooked arch bridge
        const shelfL = Math.max(0, (37 - x) - 18) * 0.35;
        const ox = (x - 36) / (x < 36 ? 24 : 23);
        const oy = (y - 47) / 29;
        const outer = (Math.pow(Math.abs(ox), 2.5) + Math.pow(Math.max(0, -oy), 2.3) <= 1.05) && y >= 17 + Math.sin(x * 0.25) * 1.6 - (x < 30 ? shelfL * 0.15 : 0);
        const ix = (x - 39) / 11.5;
        const iy = (y - 50) / 19.5;
        const hole = ix * ix + iy * iy <= 1;
        if (!outer || hole) continue;
        // Layered sedimentary red rock strata bands
        const band = Math.floor(y / 3) % 4;
        const topEdge = y <= 20 + Math.sin(x * 0.25) * 1.6;
        let c = topEdge ? 6 : (x > 46 && y > 24 ? 2 : band === 0 ? 5 : band === 1 ? 4 : band === 2 ? 3 : 4);
        p(x, y, c);
      }
    }
    outline(1);
    // Dry pale dust ribbon blowing right through the arch opening (no dark outline around dust!)
    const off = (t / N) * 28;
    for (let k = 0; k < 2; k++) {
      const startX = 27 + Math.floor((off + k * 14) % 20);
      const baseY = k === 0 ? 40 : 44;
      for (let dx = 0; dx < 7; dx++) {
        const lx = startX + dx;
        if (lx >= 28 && lx <= 49) p(lx, baseY + Math.round(Math.sin(lx * 0.35 + ph) * 1.1), 7);
      }
    }
    flush();
    return canvas;
  };
})();
return desert_rock_arch_16bit;
},
function(){
const red_mesa_butte_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#241414',
    '#59221a',
    '#8f3723',
    '#bf542d',
    '#e37b3d',
    '#f7b269',
    '#fcead4'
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

    // Monumental flat-topped red rock table mountain (mesa / butte)
    const shadeShift = Math.sin(ph) > 0 ? 1 : 0;
    // Flat tabletop plateau ellipse
    for (let y = 18; y <= 27; y++) {
      for (let x = 18; x <= 56; x++) {
        const dx = (x - 37) / 19, dy = (y - 22.5) / 4.2;
        if (dx * dx + dy * dy <= 1) p(x, y, dy < 0 ? 6 : 5);
      }
    }
    // Steep layered cliffs flaring neatly to ~81% width (x=8..66)
    for (let y = 23; y <= 57; y++) {
      const v = (y - 23) / 34;
      const hw = Math.min(29, Math.round(16.5 + (v < 0.45 ? v * 5 : 2.25 + (v - 0.45) * 18) + Math.sin(y * 0.65) * 0.8));
      for (let x = 37 - hw; x <= 37 + hw; x++) {
        const rim = 37 + 4 + Math.round(Math.sin(y * 0.4) * 2) + shadeShift;
        const strata = Math.floor(y / 3) % 4;
        let c;
        if (x > rim) c = strata === 0 ? 3 : 2;
        else if (x < 37 - hw + 2) c = 5;
        else c = strata === 0 ? 5 : strata === 1 ? 4 : strata === 2 ? 3 : 4;
        p(x, y, c);
      }
    }
    // Curved flat bottom rim
    for (let x = 9; x <= 65; x++) {
      const dx = (x - 37) / 28;
      const bot = 54 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 4.5;
      for (let y = Math.floor(bot); y <= 59; y++) if (y <= bot) p(x, y, 2);
    }
    // Crisp dry white sand wind sweeping across the flat mesa top edge
    const wx = 14 + Math.floor((t / N) * 48);
    if (wx < 58) { line(wx, 18, Math.min(60, wx + 8), 18, 7); p(wx + 2, 17, 7); }
    const wx2 = 14 + Math.floor(((t + 24) % 48) / 48 * 48);
    if (wx2 < 58) { line(wx2, 20, Math.min(60, wx2 + 6), 20, 7); }
    outline(1);
    flush();
    return canvas;
  };
})();
return red_mesa_butte_16bit;
}
]);
