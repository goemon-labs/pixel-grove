window.pixelBatch("3501-16bit",[
function(){
const sunset_ocean_bay_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1e1326',
    '#3a1b3b',
    '#6e2647',
    '#b83a3e',
    '#e35c36',
    '#f68d38',
    '#ffc452',
    '#ffe88a',
    '#fff8d6',
    '#28182e',
    '#46243d',
    '#6d3448',
    '#4f1f3e',
    '#8f2f45',
    '#cf4f3d',
    '#f58f3d',
    '#ffda6e',
    '#4a2a42'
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
    const hz = 38;
    for (let y = 11; y < hz; y++) {
      const v = (y - 11) / (hz - 11);
      for (let x = 6; x <= 67; x++) {
        p(x, y, grad(x, y, Math.pow(v, 1.08), [2, 3, 4, 5, 6, 7]));
      }
    }
    // Thin sunset cloud streaks
    for (let y = 15; y < 34; y++) {
      for (let x = 6; x <= 67; x++) {
        const w = Math.sin(x * 0.14 + y * 0.7) * Math.cos(x * 0.06 - y * 0.35 + Math.sin(ph) * 0.25);
        if (y >= 17 && y <= 20 && w > 0.56) p(x, y, 5);
        if (y >= 24 && y <= 27 && w > 0.45) p(x, y, y === 27 ? 8 : 6);
        if (y >= 30 && y <= 32 && Math.sin(x * 0.11 + 1.2 + Math.sin(ph) * 0.15) > 0.42) p(x, y, 8);
      }
    }
    // Sun disc + glow
    const sunX = 37, sunY = 34;
    for (let y = 22; y <= 37; y++) {
      for (let x = 24; x <= 50; x++) {
        const d = Math.hypot(x - sunX, y - sunY);
        if (d <= 6.2) p(x, y, 9);
        else if (d <= 8.2) p(x, y, 8);
        else if (d <= 11.2 && ((x + y) & 1) === 0) p(x, y, 7);
      }
    }
    // Distant horizon headlands
    for (let x = 6; x <= 67; x++) {
      const mh = Math.round(2.5 * Math.sin(x * 0.14) + 1.8 * Math.cos(x * 0.31) + 2);
      if (x < 25 || x > 50) for (let y = hz - mh; y < hz; y++) p(x, y, 18);
    }
    // Sea surface
    for (let y = hz; y <= 62; y++) {
      const v = (y - hz) / (62 - hz);
      for (let x = 6; x <= 67; x++) {
        let c = grad(x, y, v, [15, 14, 13, 13]);
        const wave = Math.sin(y * 0.85 - ph * 2 + x * 0.18);
        if (wave > 0.72 && v < 0.75) c = 16;
        // Distant alternating sea sparkles
        if (y <= hz + 7 && h2(x, y) > 0.93 && (((x + y + (t >> 2)) & 3) === 0)) c = 17;
        p(x, y, c);
      }
    }
    // Shimmering sun reflection road
    for (let y = hz; y <= 61; y++) {
      const v = (y - hz) / (61 - hz);
      const halfW = 3.5 + v * 9.5;
      const sway = Math.round(Math.sin(y * 0.65 - ph * 2) * (1.2 + v * 1.6));
      for (let x = Math.round(sunX - halfW); x <= Math.round(sunX + halfW); x++) {
        const d = Math.abs(x - (sunX + sway)) / halfW;
        const band = Math.sin(y * 1.4 - ph * 3 + x * 0.25);
        if (d < 0.36 && band > -0.35) p(x, y, y < hz + 6 ? 9 : 8);
        else if (d < 0.72 && band > 0.05) p(x, y, 17);
        else if (d < 1.0 && band > 0.35) p(x, y, 16);
      }
    }
    // Left rock cape silhouette
    for (let y = 32; y <= 62; y++) {
      const edge = Math.round(14 + Math.max(0, y - 34) * 0.55 + Math.sin(y * 0.37) * 2.2 - (y < 38 ? (38 - y) * 1.4 : 0));
      for (let x = 6; x <= edge; x++) {
        const c = x >= edge - 1 && y < 52 ? 12 : x >= edge - 4 ? 11 : 10;
        p(x, y, c);
      }
    }
    // Right rock cape silhouette
    for (let y = 35; y <= 62; y++) {
      const edge = Math.round(59 - Math.max(0, y - 37) * 0.52 - Math.cos(y * 0.41) * 2.0 + (y < 41 ? (41 - y) * 1.3 : 0));
      for (let x = edge; x <= 67; x++) {
        const c = x <= edge + 1 && y < 54 ? 12 : x <= edge + 4 ? 11 : 10;
        p(x, y, c);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 12, 10);
    flush();
    return canvas;
  };
})();
return sunset_ocean_bay_16bit;
},
function(){
const aurora_snow_ridge_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#121426',
    '#0b1024',
    '#121e3b',
    '#1c3052',
    '#1d6b5e',
    '#2eb87e',
    '#7bf2ab',
    '#c9ffe0',
    '#583482',
    '#9d5ec4',
    '#dce8ff',
    '#7a91bf',
    '#111629',
    '#1e2b45',
    '#466c80',
    '#84c4b2',
    '#d5f5eb'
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
      const v = (y - 11) / 51;
      for (let x = 6; x <= 67; x++) {
        p(x, y, grad(x, y, v, [2, 2, 3, 4]));
      }
    }
    // Stars
    for (let i = 0; i < 26; i++) {
      const sx = 8 + Math.floor(h2(i, 7) * 58);
      const sy = 12 + Math.floor(h2(i, 19) * 26);
      const tw = (Math.floor(t / 6) + i) % 5;
      p(sx, sy, tw === 0 ? 11 : tw < 3 ? 12 : 11);
    }
    // Undulating smooth aurora curtains sweeping gracefully overhead
    const glow = Math.sin(ph) * 0.5 + 0.5;
    for (let x = 6; x <= 67; x++) {
      const u = (x - 6) / 61;
      // Back violet-emerald upper curtain
      const base1 = 27 + Math.round(4.5 * Math.sin(u * 5.0 - ph) + 2.2 * Math.cos(u * 2.4 + ph));
      const h1 = 11 + Math.round(3.5 * Math.sin(u * 4.0 - ph));
      const sh1 = Math.sin(x * 0.28 - ph * 1.5) * 0.5 + 0.5;
      for (let dy = 0; dy < h1; dy++) {
        const y = base1 - dy;
        const t1 = dy / Math.max(1, h1);
        if (t1 > 0.72 && ((x + y) & 1) === 0 && sh1 < 0.7) continue;
        if (t1 > 0.88 && ((x + y) & 1)) continue;
        let c = dy === 0 ? 7 : dy < 3 ? 6 : dy < 5 ? (sh1 > 0.55 ? 6 : 5) : t1 < 0.72 ? 9 : 10;
        if (dy === 1 && sh1 > 0.72) c = 8;
        p(x, y, c);
      }
      // Front bright emerald sweeping ribbon
      const base2 = 38 + Math.round(3.8 * Math.sin(u * 4.2 + ph + 1.0) + 1.8 * Math.sin(u * 7.5 - ph));
      const h2v = 10 + Math.round(2.5 * Math.cos(u * 3.8 + ph));
      const sh2 = Math.sin(x * 0.34 + ph * 2) * 0.5 + 0.5;
      for (let dy = 0; dy < h2v; dy++) {
        const y = base2 - dy;
        const t2 = dy / Math.max(1, h2v);
        if (t2 > 0.65 && sh2 < 0.38 && ((x + y) & 1)) continue;
        if (t2 > 0.85 && ((x + y) & 1) === 0) continue;
        let c = dy === 0 ? 8 : dy < 2 ? 7 : dy < 5 ? (sh2 > 0.6 ? 7 : 6) : dy < 7 ? 5 : 9;
        p(x, y, c);
      }
    }
    // Sharp jagged snow mountain ridge silhouettes with emerald reflection
    for (let x = 6; x <= 67; x++) {
      const u = (x - 6) / 61;
      const far = 44 - Math.round(Math.max(0, 10 - Math.abs(u - 0.36) * 44) + Math.max(0, 8 - Math.abs(u - 0.66) * 40));
      for (let y = far; y <= 62; y++) {
        let c = 14;
        if (y === far) c = glow > 0.4 ? 17 : 16;
        else if (y === far + 1) c = 16;
        else if (y <= far + 3) c = 15;
        p(x, y, c);
      }
      const pL = Math.max(0, 14 - Math.abs(x - 16) * 0.88);
      const pR = Math.max(0, 12 - Math.abs(x - 56) * 0.78);
      const near = Math.round(54 - Math.max(pL, pR) + Math.sin(x * 0.4) * 0.8);
      for (let y = near; y <= 62; y++) {
        let c = 13;
        const litSlope = (x < 16) || (x > 42 && x < 56);
        if (y === near) c = glow > 0.35 ? 17 : 16;
        else if (y <= near + 2 && litSlope) c = glow > 0.5 ? 16 : 15;
        else if (y <= near + 5 && litSlope && ((x + y) & 1) === 0) c = 15;
        p(x, y, c);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 15, 13);
    flush();
    return canvas;
  };
})();
return aurora_snow_ridge_16bit;
},
function(){
const twilight_cloud_sea_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#18162b',
    '#182047',
    '#28346e',
    '#47488a',
    '#845e9c',
    '#cc8ba5',
    '#f5c4ba',
    '#393357',
    '#584c78',
    '#84709c',
    '#bd95b0',
    '#f2ced0',
    '#fff6e0',
    '#99a8db',
    '#231f3d'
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
    for (let y = 11; y <= 40; y++) {
      const v = (y - 11) / 29;
      for (let x = 6; x <= 67; x++) {
        p(x, y, grad(x, y, v * v * 0.9 + v * 0.1, [2, 3, 4, 5, 6, 7]));
      }
    }
    // First evening star twinkling quietly
    const stPhase = t % 24;
    const big = stPhase < 6 || (stPhase >= 12 && stPhase < 15);
    glint(55, 18, 13, big ? 14 : 0);
    // Tiny secondary stars
    p(17, 15, (t % 16) < 8 ? 14 : 13);
    p(29, 13, 14);
    p(42, 16, (t % 12) < 6 ? 13 : 14);
    // Distant alpine ridge poking above cloud sea
    for (let x = 6; x <= 67; x++) {
      const mh = Math.max(0, 8 - Math.abs(x - 20) * 0.65) + Math.max(0, 5 - Math.abs(x - 50) * 0.55);
      for (let y = 39 - Math.round(mh); y <= 42; y++) p(x, y, y < 39 ? 15 : 8);
    }
    // Rolling cloud sea layers moving gently toward foreground
    for (let layer = 0; layer < 4; layer++) {
      const shift = ((t / N) * (layer + 1) * 8) % 64;
      const baseY = 38 + layer * 6 + Math.round(((t / N) * (layer === 3 ? 2 : 1)) % 2);
      const amp = 2.6 + layer * 0.7;
      for (let x = 6; x <= 67; x++) {
        const u = x + shift * (layer % 2 === 0 ? 1 : -1);
        const top = Math.round(baseY - amp * Math.abs(Math.sin(u * 0.095 + layer * 1.3)) - 1.5 * Math.sin(u * 0.23 - layer));
        for (let y = top; y <= 62; y++) {
          const d = y - top;
          let c;
          if (layer === 0) c = d === 0 ? 12 : d < 3 ? 11 : 10;
          else if (layer === 1) c = d === 0 ? 12 : d < 2 ? 11 : d < 5 ? 10 : 9;
          else if (layer === 2) c = d === 0 ? 11 : d < 3 ? 10 : d < 6 ? 9 : 8;
          else c = d === 0 ? 10 : d < 3 ? 9 : 8;
          if (d === 2 && ((x + y) & 1) === 0 && layer >= 1) c = layer === 1 ? 11 : 10;
          p(x, y, c);
        }
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 5, 8);
    flush();
    return canvas;
  };
})();
return twilight_cloud_sea_16bit;
},
function(){
const misty_cedar_trail_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#141f1c',
    '#22382f',
    '#2e5040',
    '#467355',
    '#6da16d',
    '#1a2620',
    '#3a312c',
    '#614f41',
    '#8f785e',
    '#a8c4b8',
    '#cfe3d9',
    '#eef7f0',
    '#fffce0',
    '#3d5c4c'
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
    // Soft misty forest sky background
    for (let y = 11; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) {
        p(x, y, grad(x, y, (y - 11) / 51, [11, 10, 3, 2]));
      }
    }
    // Far cedar silhouettes
    for (const [cx, top, w] of [[24,18,7],[31,22,6],[41,20,7],[49,17,8],[36,24,5]]) {
      for (let y = top; y <= 50; y++) {
        const hw = Math.round(((y - top) / 30) * w + (y % 4 === 0 ? 1 : 0));
        for (let x = cx - hw; x <= cx + hw; x++) p(x, y, y < top + 14 ? 3 : 2);
      }
    }
    // Winding forest trail vanishing into mist
    for (let y = 39; y <= 62; y++) {
      const v = (y - 39) / 23;
      const cx = 37 + Math.round(Math.sin(v * 2.2) * 3);
      const hw = 2 + Math.round(v * 11);
      for (let x = 6; x <= 67; x++) {
        const d = Math.abs(x - cx);
        if (d <= hw) {
          p(x, y, d < hw * 0.45 ? 9 : d < hw * 0.8 ? 8 : 7);
        } else {
          p(x, y, ((x + y) & 1) === 0 ? 14 : 2);
        }
      }
    }
    // Drifting morning mist bands between trees
    const mx1 = Math.sin(ph) * 4;
    const mx2 = Math.cos(ph) * 5;
    for (let y = 31; y <= 46; y++) {
      for (let x = 6; x <= 67; x++) {
        const b1 = Math.sin((x + mx1) * 0.16) * 1.6 + 35;
        if (Math.abs(y - b1) < 2.2 && ((x + y) & 1 || Math.abs(y - b1) < 1.1)) p(x, y, 11);
        const b2 = Math.cos((x - mx2) * 0.13) * 1.5 + 42;
        if (Math.abs(y - b2) < 1.8 && ((x + y) & 1) === 0) p(x, y, 10);
      }
    }
    // Soft diagonal morning sunbeams behind foreground trees
    const bShift = Math.sin(ph) * 2.0;
    for (let y = 11; y <= 55; y++) {
      for (let x = 14; x <= 60; x++) {
        const rx = x - (y - 11) * 0.48 - bShift;
        const inB1 = rx > 22 && rx < 28;
        const inB2 = rx > 34 && rx < 39;
        if (inB1 || inB2) {
          const core = (rx > 24 && rx < 26) || (rx > 36 && rx < 37);
          if (core) p(x, y, ((x + y) & 1) === 0 ? 13 : 12);
          else if ((x + y) % 3 === 0) p(x, y, 12);
        }
      }
    }
    // Layered organic cedar trees framing the mossy winding path
    const trees = [
      { cx: 12, tw: 3, tiers: [[12, 6], [19, 9], [28, 11], [37, 13]] },
      { cx: 22, tw: 2, tiers: [[17, 6], [24, 8], [32, 9]] },
      { cx: 61, tw: 3, tiers: [[11, 7], [19, 9], [27, 12], [37, 13]] },
      { cx: 51, tw: 2, tiers: [[16, 6], [23, 8], [31, 9]] },
    ];
    for (const tr of trees) {
      rect(tr.cx - (tr.tw >> 1), tr.tiers[0][0] + 6, tr.tw, 62 - tr.tiers[0][0], 6);
      for (const [ty, maxW] of tr.tiers) {
        for (let dy = 0; dy < 11; dy++) {
          const hw = Math.round((dy / 10) * maxW + (dy % 3 === 2 ? 1 : 0));
          for (let dx = -hw; dx <= hw; dx++) {
            const c = dy < 3 && dx < 1 ? 5 : dx < 0 ? 4 : dy > 8 ? 6 : 3;
            p(tr.cx + dx, ty + dy, c);
          }
        }
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 5, 6);
    flush();
    return canvas;
  };
})();
return misty_cedar_trail_16bit;
},
function(){
const desert_oasis_dusk_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#211424',
    '#4f1f3d',
    '#9c3240',
    '#d95d39',
    '#f79f40',
    '#ffd978',
    '#6e342b',
    '#ad5632',
    '#db863d',
    '#f7be5e',
    '#1e4d6e',
    '#2e7fa3',
    '#69b8cc',
    '#f79d6a',
    '#1f1520',
    '#3a2a28'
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
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 25, [2, 3, 4, 5, 6]));
    }
    // Setting sun
    ell(42, 32, 6, 5.5, 6);
    // Back dunes
    for (let x = 6; x <= 67; x++) {
      const y1 = 35 - Math.round(4.5 * Math.sin(x * 0.08 + 0.3) + 2);
      for (let y = y1; y <= 46; y++) p(x, y, y < y1 + 3 ? 10 : y < y1 + 7 ? 9 : 8);
    }
    // Mid dune hollow holding the oasis
    for (let x = 6; x <= 67; x++) {
      const y2 = 43 + Math.round(3.5 * Math.sin((x - 16) * 0.11));
      for (let y = y2; y <= 62; y++) p(x, y, y < y2 + 2 ? 10 : x < 34 ? 9 : 8);
    }
    // Foreground dune sweep
    for (let x = 6; x <= 67; x++) {
      const y3 = 52 + Math.round(3.5 * Math.cos(x * 0.08 - 0.6));
      for (let y = y3; y <= 62; y++) p(x, y, x > 40 ? 7 : y === y3 ? 10 : 8);
    }
    // Clear blue oasis pool reflecting sunset
    for (let y = 44; y <= 55; y++) {
      for (let x = 18; x <= 54; x++) {
        const dx = (x - 36) / 16.5, dy = (y - 49.2) / 5.2;
        if (dx * dx + dy * dy <= 1) {
          let c = dy < -0.25 ? 12 : 11;
          const rip = Math.sin(y * 1.9 + ph * 2 + x * 0.3);
          if (Math.abs(x - 39) < 6 && rip > 0.15) c = 14;
          else if (rip > 0.62) c = 13;
          if (dy > 0.72) c = 7;
          p(x, y, c);
        }
      }
    }
    // Palm trees swaying softly
    const sway = Math.round(Math.sin(ph) * 1.4);
    const palms = [[23, 47, 23, 19, -1], [50, 48, 25, 16, 1]];
    for (const [bx, by, h, fronds, dir] of palms) {
      for (let i = 0; i <= h; i++) {
        const tx = bx + Math.round(dir * Math.sin(i / h * 1.3) * 4 + sway * (i / h));
        const ty = by - i;
        p(tx, ty, 15); p(tx + 1, ty, i % 3 === 0 ? 16 : 15);
      }
      const cx = bx + Math.round(dir * Math.sin(1.3) * 4 + sway);
      const cy = by - h;
      for (let a = 0; a < 6; a++) {
        const ang = [-2.6, -2.0, -1.2, -0.5, 0.25, 0.9][a] + Math.sin(ph + a) * 0.09;
        const len = fronds * (a === 2 ? 0.45 : 0.55);
        for (let s = 1; s <= len; s++) {
          const fx = cx + Math.round(Math.cos(ang) * s);
          const fy = cy + Math.round(Math.sin(ang) * s * 0.6 + (s * s) * 0.045);
          p(fx, fy, 15);
          if (s > 2 && s < len - 1) p(fx, fy + 1, 15);
        }
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 6, 7);
    flush();
    return canvas;
  };
})();
return desert_oasis_dusk_16bit;
},
function(){
const snowy_plain_twilight_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1d2138',
    '#28386b',
    '#4d5a99',
    '#8d7cb5',
    '#d99eb8',
    '#f7cdd1',
    '#6d82b5',
    '#8ea6d4',
    '#b6cce8',
    '#dbe8f7',
    '#f7fbff',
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
    for (let y = 11; y <= 39; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 28, [2, 3, 4, 5, 6]));
    }
    // Distant low snow hills
    for (let x = 6; x <= 67; x++) {
      const h1 = 38 - Math.round(2.8 * Math.sin(x * 0.09) + 1.5 * Math.cos(x * 0.19));
      for (let y = h1; y <= 44; y++) p(x, y, y === h1 ? 9 : 7);
    }
    // Vast blue-white twilight snow plain
    for (let y = 41; y <= 62; y++) {
      const v = (y - 41) / 21;
      for (let x = 6; x <= 67; x++) {
        const drift = Math.sin(x * 0.08 + y * 0.25) * 0.18;
        let c = grad(x, y, Math.max(0, Math.min(1, v * 0.85 + drift)), [10, 9, 8]);
        // Twinkling pale snow glints
        const spk = h2(x, y);
        if (spk > 0.94 && ((Math.floor(t / 4) + x * 3 + y) % 7 === 0)) c = 11;
        p(x, y, c);
      }
    }
    // Soft foreground snow ridge
    for (let x = 6; x <= 67; x++) {
      const r1 = 50 + Math.round(3.2 * Math.sin(x * 0.075 + 1.1));
      for (let y = r1; y <= 62; y++) p(x, y, y === r1 ? 11 : y < r1 + 3 ? 10 : y < r1 + 8 ? 9 : 8);
    }
    // Diagonal drifting powder snow blowing left-down
    for (let i = 0; i < 28; i++) {
      const speedX = 1 + (i % 2);
      const fx = 6 + (Math.floor(h2(i, 3) * 62) - Math.floor(t * speedX * 1.3) + 620) % 62;
      const fy = 11 + (Math.floor(h2(i, 11) * 52) + Math.floor(t * 1.083) + 520) % 52;
      p(fx, fy, i % 3 === 0 ? 12 : 11);
      if (i % 7 === 0) p(fx + 1, fy, 11);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 10, 8);
    flush();
    return canvas;
  };
})();
return snowy_plain_twilight_16bit;
},
function(){
const desert_starry_dunes_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0e1021',
    '#0d1533',
    '#182854',
    '#283e75',
    '#dce7ff',
    '#8da6db',
    '#171c36',
    '#29355c',
    '#4f628f',
    '#a8bde0',
    '#eef4ff'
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
    // Starfield alternating twinkle
    for (let i = 0; i < 34; i++) {
      const sx = 7 + Math.floor(h2(i, 5) * 60);
      const sy = 12 + Math.floor(h2(i, 13) * 28);
      const on = ((Math.floor(t / 6) + i * 3) % 6);
      if (on === 0 && i % 5 === 0) glint(sx, sy, 5, 6);
      else p(sx, sy, on < 3 ? 5 : 6);
    }
    // Pale silver crescent moon
    for (let y = 14; y <= 26; y++) {
      for (let x = 14; x <= 26; x++) {
        if (Math.hypot(x - 19, y - 20) <= 5 && Math.hypot(x - 21.6, y - 18.8) > 4.6) p(x, y, 5);
      }
    }
    // Layered starry dunes edged with silver moonlight
    for (let x = 6; x <= 67; x++) {
      const d1 = 42 - Math.round(5 * Math.sin(x * 0.08 + 0.7));
      for (let y = d1; y <= 62; y++) {
        const slopeL = Math.cos(x * 0.08 + 0.7) > 0;
        p(x, y, y === d1 ? (slopeL ? 10 : 9) : y === d1 + 1 && slopeL ? 9 : slopeL ? 8 : 7);
      }
      const d2 = 49 - Math.round(6.5 * Math.sin(x * 0.095 - 1.3));
      for (let y = d2; y <= 62; y++) {
        const slopeL = Math.cos(x * 0.095 - 1.3) > 0;
        p(x, y, y === d2 ? 10 : y <= d2 + 2 && slopeL ? 9 : slopeL ? 8 : 7);
      }
    }
    // Fine silver sand wisps drifting off dune crest
    for (let i = 0; i < 2; i++) {
      const crestX = i === 0 ? 31 : 50;
      const base = (t * 2 + i * 24) % 48;
      if (base < 28) {
        const wx = crestX + Math.floor(base * 0.45);
        const wy = (i === 0 ? 43 : 39) - Math.floor(Math.sin(base * 0.25) * 2 + 1);
        p(wx, wy, 11);
        if (base < 20) p(wx + 2, wy - 1, 10);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 9, 7);
    flush();
    return canvas;
  };
})();
return desert_starry_dunes_16bit;
},
function(){
const campfire_night_vista_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#101122',
    '#0e1633',
    '#1a2854',
    '#2c4073',
    '#e2ecff',
    '#86a0d1',
    '#122126',
    '#1f3b32',
    '#4f3224',
    '#7d4f32',
    '#6b3220',
    '#c93f1f',
    '#f57c24',
    '#ffcb42',
    '#fff8c4',
    '#595a69'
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
    // Twinkling stars
    for (let i = 0; i < 24; i++) {
      const sx = 8 + Math.floor(h2(i, 9) * 58);
      const sy = 12 + Math.floor(h2(i, 17) * 24);
      p(sx, sy, (Math.floor(t / 6) + i) % 4 === 0 ? 5 : 6);
    }
    // Distant pine tree line silhouette
    for (let x = 6; x <= 67; x++) {
      const h = 42 - Math.round(Math.abs(Math.sin(x * 0.43)) * 5 + Math.sin(x * 0.13) * 2);
      for (let y = h; y <= 48; y++) p(x, y, 7);
    }
    // Dark grass ground + warm campfire bounce ring
    const pulse = Math.sin(ph * 3) * 0.5 + 0.5;
    for (let y = 45; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) {
        const d = Math.hypot((x - 37) / 1.45, y - 54);
        let c = y < 48 || ((x + y) & 1) === 0 ? 7 : 8;
        if (d < 10 + pulse * 2.5) c = d < 6 ? 13 : 11;
        else if (d < 15 && ((x + y) & 1) === 0) c = 11;
        p(x, y, c);
      }
    }
    // Campfire stones & crossed logs
    ell(37, 56, 8, 2.5, 16);
    line(30, 55, 43, 52, 9); line(31, 56, 44, 53, 10);
    line(30, 52, 43, 55, 9); line(31, 51, 44, 54, 10);
    // Swaying layered orange-yellow-white flame
    const sway = Math.sin(ph * 2);
    for (let dy = 0; dy <= 14; dy++) {
      const r = 1 - dy / 14;
      const hw = Math.max(0.6, r * 6.2 + Math.sin(dy * 0.8 + ph * 3) * 0.8);
      const cx = 37 + Math.round((1 - r) * sway * 2.2);
      const y = 53 - dy;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ad = Math.abs(dx) / hw;
        if (ad <= 1) {
          let c = ad > 0.72 || dy > 11 ? 12 : ad > 0.42 || dy > 8 ? 13 : ad > 0.2 || dy > 5 ? 14 : 15;
          p(cx + dx, y, c);
        }
      }
    }
    // Two rising glowing sparks
    for (let i = 0; i < 2; i++) {
      const life = (t + i * 24) % 48;
      const sy = 40 - Math.floor((life / 47) * 20);
      const sx = 37 + Math.round(Math.sin(life * 0.35 + i * 2) * 3.5);
      if (life < 42) p(sx, sy, life < 16 ? 15 : 14);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 4, 7);
    flush();
    return canvas;
  };
})();
return campfire_night_vista_16bit;
},
function(){
const tent_view_sunrise_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#14211c',
    '#1c382c',
    '#2a5741',
    '#46805a',
    '#6db077',
    '#2f4070',
    '#68548c',
    '#d96b61',
    '#ffa95e',
    '#ffe58c',
    '#fffbe0',
    '#344b7a',
    '#586e9e',
    '#eef7fa',
    '#5e4332',
    '#8c6444'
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

    // Triangular tent doorway frame mask (centered, ~78% occ)
    const inTri = (x, y) => {
      if (y < 11 || y > 62) return false;
      const half = 5 + ((y - 11) / 51) * 24;
      return Math.abs(x - 37) <= half;
    };
    const inInner = (x, y) => {
      if (y < 19 || y > 56) return false;
      const half = 2 + ((y - 19) / 37) * 18;
      return Math.abs(x - 37) <= half;
    };
    clip = inInner;
    // Sunrise sky
    for (let y = 19; y <= 46; y++) {
      for (let x = 16; x <= 58; x++) p(x, y, grad(x, y, (y - 19) / 27, [6, 7, 8, 9, 10]));
    }
    // Pulsing rising sun & soft rays
    const pr = Math.sin(ph) * 0.5 + 0.5;
    for (let y = 26; y <= 45; y++) {
      for (let x = 22; x <= 52; x++) {
        const dx = x - 37, dy = y - 42;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const ray = Math.sin(ang * 8 + ph * 0.4) > 0.78;
        if (d <= 5.2) p(x, y, 11);
        else if (d <= 7.4 + pr * 1.2) p(x, y, 10);
        else if (ray && d < 14 + pr * 3 && ((x + y) & 1) === 0) p(x, y, 10);
      }
    }
    // Layered blue morning mountain peaks
    for (let x = 16; x <= 58; x++) {
      const m1 = 44 - Math.round(Math.max(0, 9 - Math.abs(x - 28) * 0.85) + Math.max(0, 7 - Math.abs(x - 48) * 0.8));
      for (let y = m1; y <= 56; y++) p(x, y, y === m1 ? 13 : 12);
    }
    // Drifting white morning mist ribbon
    const mx = Math.sin(ph) * 3.5;
    for (let y = 45; y <= 51; y++) {
      for (let x = 16; x <= 58; x++) {
        const wave = 47 + Math.sin((x + mx) * 0.22) * 1.2;
        if (Math.abs(y - wave) < 1.6 && ((x + y) & 1 || Math.abs(y - wave) < 0.7)) p(x, y, 14);
      }
    }
    // Foreground meadow sill right outside tent
    for (let x = 16; x <= 58; x++) {
      const fy = 52 + Math.round(Math.sin(x * 0.2));
      for (let y = fy; y <= 56; y++) p(x, y, y === fy ? 4 : 2);
    }
    // Tent triangular outer shell & flap bevels
    clip = null;
    for (let y = 11; y <= 62; y++) {
      for (let x = 8; x <= 66; x++) {
        if (!inTri(x, y) || inInner(x, y)) continue;
        if (y >= 57) { raw(x, y, y === 57 ? 16 : 15); continue; }
        const half = 5 + ((y - 11) / 51) * 24;
        const innerH = 2 + ((y - 19) / 37) * 18;
        const distIn = y >= 19 ? Math.abs(Math.abs(x - 37) - innerH) : 99;
        const c = distIn < 1.5 ? 5 : distIn < 3.4 ? 4 : Math.abs(x - 37) > half - 2.4 ? 2 : 3;
        raw(x, y, c);
      }
    }
    // Tent center zipper ridge accent
    line(37, 11, 37, 18, 1);
    outline(1);
    flush();
    return canvas;
  };
})();
return tent_view_sunrise_16bit;
},
function(){
const train_window_coast_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1e2030',
    '#606a82',
    '#9da7bd',
    '#dce2ed',
    '#f7f9fc',
    '#2a2f40',
    '#3f87d9',
    '#78bdfa',
    '#c7e8ff',
    '#ffffff',
    '#b8d4ed',
    '#195ea8',
    '#2a86c9',
    '#6ac2e6',
    '#d9f2ff'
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

    setCard(8, 12, 65, 61, 8);
    // Bright blue coastal sky
    for (let y = 13; y <= 39; y++) {
      for (let x = 9; x <= 64; x++) p(x, y, grad(x, y, (y - 13) / 26, [7, 8, 9]));
    }
    // Smoothly scrolling cumulus clouds (right -> left)
    const cxOff = Math.floor((t / N) * 64);
    for (const [bx, by, rw, rh] of [[18, 29, 13, 8], [48, 26, 11, 7], [78, 30, 14, 8]]) {
      const cx = 9 + ((bx - cxOff + 128) % 64) - 8;
      for (const ox of [cx, cx + 64, cx - 64]) {
        ell(ox, by, rw, rh, 10);
        ell(ox - 4, by + 3, rw * 0.6, rh * 0.6, 10);
        ell(ox + 4, by + 4, rw * 0.65, rh * 0.45, 11);
      }
    }
    // Ocean waves scrolling horizontally right -> left in perspective
    const wxOff = (t / N) * 48;
    for (let y = 40; y <= 60; y++) {
      const v = (y - 40) / 20;
      for (let x = 9; x <= 64; x++) {
        let c = grad(x, y, v, [12, 13, 14]);
        const rowH = ((y - 40) % (v < 0.35 ? 3 : 4)) === 0;
        const seg = Math.sin((x + wxOff * (0.7 + v * 1.1)) * (0.38 - v * 0.14) + y * 2.3);
        if (rowH && seg > (v < 0.4 ? 0.55 : 0.48)) c = 10;
        p(x, y, c);
      }
    }
    // Moving diagonal glass sheen
    const sheenX = 12 + ((t / N) * 76) - 10;
    for (let y = 13; y <= 60; y++) {
      const sx = Math.round(sheenX + (y - 13) * 0.4);
      if ((y & 1) === 0) { p(sx, y, 15); p(sx + 1, y, 15); }
    }
    // Rounded train interior frame with dark gasket
    clip = null;
    for (let y = 9; y <= 64; y++) {
      for (let x = 5; x <= 68; x++) {
        if (!rrectIn(x, y, 5, 9, 68, 64, 10)) continue;
        if (rrectIn(x, y, 11, 15, 62, 58, 6)) continue;
        const inGask = rrectIn(x, y, 9, 13, 64, 60, 8);
        const c = inGask ? 6 : y < 14 || x < 9 ? 5 : y > 58 || x > 64 ? 2 : y < 18 ? 4 : 3;
        raw(x, y, c);
      }
    }
    // Sill lip ledge
    rect(8, 60, 58, 3, 2);
    rect(9, 59, 56, 2, 4);
    cardBorder(5, 9, 68, 64, 10, 1, 0, 0);
    flush();
    return canvas;
  };
})();
return train_window_coast_16bit;
}
]);
