window.pixelBatch("3521-16bit",[
function(){
const mirror_salt_flat_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#1e2b3d',
    '#4793e0',
    '#84c4f7',
    '#ccebff',
    '#f7fbff',
    '#c7dffa',
    '#dceeff',
    '#a8d6fa'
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
    const hz = 37;
    // Upper sky + mirrored lower sky across razor-flat salt lake
    for (let y = 11; y <= 62; y++) {
      const dist = Math.abs(y - hz);
      const v = Math.min(1, dist / 25);
      for (let x = 6; x <= 67; x++) {
        p(x, y, y === hz ? 7 : grad(x, y, 1 - v, [2, 3, 4]));
      }
    }
    // Clouds moving right in BOTH sky and exact vertical reflection
    const shift = Math.floor((t / N) * 66);
    const clouds = [[14, 24, 10, 4.2], [44, 20, 8, 3.5]];
    for (const [bx, by, rw, rh] of clouds) {
      const cx = 6 + ((bx + shift) % 66) - 4;
      for (const ox of [cx, cx - 66, cx + 66]) {
        ell(ox, by, rw, rh, 5);
        ell(ox + 2, by + 2, rw * 0.7, rh * 0.55, 6);
        // Mirror reflection below horizon
        const ry = hz + (hz - by);
        ell(ox, ry, rw, rh, 5);
        ell(ox + 2, ry - 2, rw * 0.7, rh * 0.55, 6);
      }
    }
    // Expanding tiny ripple on the shallow mirror water
    const rr = ((t % 24) / 24) * 11;
    for (let y = 47; y <= 58; y++) {
      for (let x = 22; x <= 52; x++) {
        const d = Math.hypot((x - 37) / 1.8, y - 53);
        if (Math.abs(d - rr) < 0.7 && rr > 1) p(x, y, d < rr ? 5 : 8);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 5, 3);
    flush();
    return canvas;
  };
})();
return mirror_salt_flat_16bit;
},
function(){
const tropical_lagoon_noon_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#18303b',
    '#227ce0',
    '#6bc2f7',
    '#c7f0ff',
    '#ffffff',
    '#b8dcf2',
    '#12699c',
    '#1ea8a8',
    '#58e0c9',
    '#a6f7e0',
    '#e6d2a8',
    '#fff0c7'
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
    for (let y = 11; y <= 35; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 24, [2, 3, 4]));
    }
    // Towering sunlit cumulus cloud on horizon
    ell(48, 28, 10, 7, 5); ell(40, 31, 6, 4.5, 5); ell(56, 32, 6, 4, 6);
    ell(18, 30, 7, 4, 5); ell(23, 32, 5, 3, 6);
    // Turquoise tropical lagoon graduating to clear emerald shallows
    for (let y = 36; y <= 62; y++) {
      const v = (y - 36) / 26;
      for (let x = 6; x <= 67; x++) {
        let c = grad(x, y, v, [7, 8, 9]);
        // Shimmering sandy floor caustic pattern in shallows
        if (y >= 42) {
          const ca = Math.sin(x * 0.45 + ph) * Math.cos(y * 0.55 - ph);
          if (ca > 0.65 && v < 0.72) c = 10;
        }
        p(x, y, c);
      }
    }
    // Curved white-sand beach with gentle animated lapping wave foam
    const tide = Math.sin(ph) * 2.2;
    for (let y = 46; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) {
        const edge = 52 + Math.sin(x * 0.08 + 0.5) * 3.5 + tide;
        if (y >= edge + 2) p(x, y, y > edge + 5 ? 12 : 11);
        else if (y >= edge) p(x, y, 5);
        else if (y >= edge - 1.5 && ((x + y) & 1) === 0) p(x, y, 10);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 5, 11);
    flush();
    return canvas;
  };
})();
return tropical_lagoon_noon_16bit;
},
function(){
const autumn_maple_lake_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#24181e',
    '#6193bd',
    '#a8cce0',
    '#e3eef0',
    '#63758c',
    '#8f2424',
    '#cc3c29',
    '#e87b27',
    '#f7bf3b',
    '#1e4d7a',
    '#3978a8',
    '#c77a52'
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
    for (let y = 11; y <= 35; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 24, [2, 3, 4]));
    }
    // Misty distant low mountains
    for (let x = 6; x <= 67; x++) {
      const mh = 34 - Math.round(5 * Math.sin(x * 0.09) + 3 * Math.cos(x * 0.2));
      for (let y = mh; y <= 40; y++) p(x, y, 5);
    }
    // Quiet blue lake with rippling crimson-gold tree reflections
    for (let y = 41; y <= 62; y++) {
      const v = (y - 41) / 21;
      for (let x = 6; x <= 67; x++) {
        const rip = Math.sin(y * 1.6 + ph * 2 + x * 0.2);
        let c = grad(x, y, v, [11, 10]);
        if ((x < 24 || x > 50) && y < 56 && rip > -0.25) c = ((x + y) & 1) ? 12 : 9;
        else if (rip > 0.72) c = 3;
        p(x, y, c);
      }
    }
    // Vibrant red & golden maple groves framing the lake
    const trees = [
      [11, 31, 9, 6, 7], [20, 34, 8, 8, 9], [14, 39, 7, 7, 8],
      [56, 30, 10, 6, 7], [48, 35, 8, 8, 9], [61, 38, 8, 7, 8],
    ];
    for (const [cx, cy, r, c1, c2] of trees) {
      ell(cx, cy, r, r * 0.78, c1);
      ell(cx - 2, cy - 2, r * 0.65, r * 0.55, c2);
      p(cx - 3, cy - 4, 9);
    }
    // Two fluttering falling autumn leaves
    for (let i = 0; i < 2; i++) {
      const progress = ((t + i * 24) % 48) / 47;
      const ly = 20 + Math.floor(progress * 36);
      const lx = (i === 0 ? 30 : 44) + Math.round(Math.sin(progress * Math.PI * 3 + i) * 5);
      p(lx, ly, i === 0 ? 7 : 9);
      p(lx + 1, ly, i === 0 ? 8 : 9);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 9, 10);
    flush();
    return canvas;
  };
})();
return autumn_maple_lake_16bit;
},
function(){
const golden_wheat_field_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#241d15',
    '#2a80e0',
    '#78c4fa',
    '#cceeff',
    '#ffffff',
    '#8f5b19',
    '#c78822',
    '#f0b83a',
    '#ffe578'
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
    for (let y = 11; y <= 34; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 23, [2, 3, 4]));
    }
    // White contrail slowly stretching across the blue sky
    const tip = 14 + Math.floor((t / N) * 50);
    for (let x = 6; x <= Math.min(67, tip); x++) {
      const cy = 24 - Math.round((x - 6) * 0.16);
      p(x, cy, 5);
      if (x < tip - 8) p(x, cy + 1, 4);
    }
    // Golden wheat sea rippling left -> right in big soft waves
    for (let y = 34; y <= 62; y++) {
      const v = (y - 34) / 28;
      for (let x = 6; x <= 67; x++) {
        const wave = Math.sin(x * 0.22 - ph * 2 + y * 0.32);
        let c = wave > 0.55 ? 9 : wave > -0.1 ? 8 : wave > -0.6 ? 7 : 6;
        if (y < 37 && ((x + (t >> 2)) & 1) === 0) c = 9;
        p(x, y, c);
      }
    }
    // Foreground swaying wheat stalks along bottom
    for (let x = 7; x <= 66; x += 3) {
      const sw = Math.round(Math.sin(ph * 2 - x * 0.2) * 1.6);
      line(x, 62, x + sw, 52, 7);
      p(x + sw, 51, 9); p(x + sw + 1, 52, 8);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 5, 6);
    flush();
    return canvas;
  };
})();
return golden_wheat_field_16bit;
},
function(){
const tuscan_cypress_hills_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#211819',
    '#6b4466',
    '#d47b50',
    '#f7b65c',
    '#ffe89e',
    '#6b4c24',
    '#a87832',
    '#d9a646',
    '#f7d26a',
    '#1e331f',
    '#31542d',
    '#4f7a3c',
    '#c7a875'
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
    for (let y = 11; y <= 34; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 23, [2, 3, 4, 5]));
    }
    // Back rolling golden Tuscan hill
    for (let x = 6; x <= 67; x++) {
      const h1 = 33 - Math.round(4.5 * Math.sin(x * 0.08 + 0.2));
      for (let y = h1; y <= 48; y++) p(x, y, y === h1 ? 9 : y < h1 + 3 ? 8 : 7);
    }
    // Mid hillside with gentle S-curved path
    for (let x = 6; x <= 67; x++) {
      const h2 = 42 - Math.round(4.5 * Math.cos(x * 0.075 - 0.6));
      for (let y = h2; y <= 62; y++) {
        const road = 36 + Math.sin((y - 42) * 0.22) * 8;
        let c = Math.abs(x - road) < (y - 38) * 0.12 + 0.8 ? 13 : y === h2 ? 9 : y < h2 + 4 ? 8 : y < h2 + 11 ? 7 : 6;
        p(x, y, c);
      }
    }
    // Slender dark green cypress trees lining the crest & lane
    const sw = Math.sin(ph) * 0.9;
    const trees = [
      [15, 34, 11], [21, 36, 10], [28, 39, 9],
      [42, 41, 10], [49, 43, 12], [56, 46, 13], [34, 48, 12]
    ];
    for (const [bx, by, h] of trees) {
      for (let i = 0; i <= h; i++) {
        const r = i === h ? 0 : Math.max(0.6, Math.sin(i / h * Math.PI) * 2.1);
        const cx = bx + Math.round(sw * (i / h));
        for (let dx = -Math.floor(r); dx <= Math.floor(r); dx++) {
          p(cx + dx, by - i, dx < 0 ? 12 : dx === 0 ? 11 : 10);
        }
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 9, 6);
    flush();
    return canvas;
  };
})();
return tuscan_cypress_hills_16bit;
},
function(){
const thunderstorm_horizon_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0e0f1c',
    '#151c33',
    '#24304f',
    '#3c4a70',
    '#7886b0',
    '#121f36',
    '#223857',
    '#4f6b8f',
    '#d8b8ff',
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
    const flash = (t <= 4) || (t >= 18 && t <= 22) || (t >= 38 && t <= 40);
    // Heavy brooding billowing thundercloud anvil canopy
    for (let y = 11; y <= 44; y++) {
      for (let x = 6; x <= 67; x++) {
        let c = y < 24 ? 2 : 3;
        const rim = Math.sin(x * 0.17) * 3 + Math.cos(x * 0.08) * 2;
        if (y > 33 + rim) c = 2;
        if (y > 16 && y < 30 && Math.sin(x * 0.13 + y * 0.25) > 0.35) c = 4;
        if (flash && Math.hypot(x - 38, y - 28) < 19 && c >= 3) c = 5;
        p(x, y, c);
      }
    }
    // Sharp white-violet lightning fork flashing in distance
    if (flash) {
      const xOff = t >= 38 ? -10 : t >= 18 ? 7 : 0;
      const pts = [[40 + xOff, 24], [36 + xOff, 31], [41 + xOff, 33], [35 + xOff, 44]];
      for (let i = 0; i < pts.length - 1; i++) {
        line(pts[i][0], pts[i][1], pts[i+1][0], pts[i+1][1], 9);
        line(pts[i][0] + 1, pts[i][1], pts[i+1][0] + 1, pts[i+1][1], 10);
      }
      line(38 + xOff, 32, 44 + xOff, 39, 9);
    }
    // Choppy dark stormy ocean
    for (let y = 44; y <= 62; y++) {
      const v = (y - 44) / 18;
      for (let x = 6; x <= 67; x++) {
        const w = Math.sin(x * 0.32 + ph * 2 + y * 1.4);
        let c = grad(x, y, v, [7, 6]);
        if ((y & 1) === 0 && w > 0.65) c = flash && x > 26 && x < 50 ? 10 : 8;
        p(x, y, c);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 4, 6);
    flush();
    return canvas;
  };
})();
return thunderstorm_horizon_16bit;
},
function(){
const summer_cumulus_sky_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#182b47',
    '#1962c7',
    '#3f94eb',
    '#84c9fa',
    '#cceeff',
    '#99b8db',
    '#cfe2f5',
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
    for (let y = 11; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 51, [2, 3, 4, 5]));
    }
    // High thin cirrus wisp drifting right
    const cx = 6 + ((Math.floor((t / N) * 68)) % 68);
    for (const ox of [cx, cx - 68]) {
      line(ox, 17, ox + 13, 16, 8);
      line(ox + 4, 19, ox + 14, 18, 7);
    }
    // Monumental towering 16bit cumulus cloud with crisp cool-blue shadowed underside
    const puff = Math.round(Math.sin(ph) * 1.1);
    const blobs = [
      [37, 27 - puff, 9.5, 8.5],
      [27, 36, 9.5, 8], [46, 35, 10, 8],
      [19, 46, 9, 7.5], [36, 44, 13.5, 9], [52, 47, 9.5, 7.5],
      [26, 55, 13, 7.5], [46, 56, 12.5, 7.5],
    ];
    // Deep slate-blue cloud base shadow
    for (const [bx, by, rx, ry] of blobs) ell(bx + 1.5, by + 3, rx, ry, 6);
    // Soft periwinkle mid-tone lobes
    for (const [bx, by, rx, ry] of blobs) ell(bx + 0.5, by + 0.5, rx - 0.5, ry - 0.5, 7);
    // Dazzling sunlit white puff domes on upper-left side
    for (const [bx, by, rx, ry] of blobs) ell(bx - 1.8, by - 2.2, Math.max(2, rx - 2.2), Math.max(2, ry - 2.2), 8);
    cardBorder(5, 10, 68, 63, 5, 1, 8, 6);
    flush();
    return canvas;
  };
})();
return summer_cumulus_sky_16bit;
},
function(){
const purple_twilight_sky_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#171429',
    '#182352',
    '#39387d',
    '#785299',
    '#bf789e',
    '#f2a699',
    '#ffdbb0',
    '#fff8d6',
    '#a8b8eb',
    '#281f3d'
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
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 51, [2, 3, 4, 5, 6, 7]));
    }
    // Thin crescent moon
    for (let y = 17; y <= 31; y++) {
      for (let x = 18; x <= 32; x++) {
        if (Math.hypot(x - 24, y - 24) <= 5.5 && Math.hypot(x - 26.8, y - 22.8) > 5.0) p(x, y, 8);
      }
    }
    // Evening star gently twinkling beside the moon
    glint(48, 22, 8, (t % 24) < 8 ? 9 : 0);
    p(38, 15, (t % 16) < 8 ? 8 : 9);
    p(57, 30, 9);
    // Dark silhouetted wisps of cloud sliding slowly across the magic hour glow
    const off = Math.floor((t / N) * 68);
    for (const [bx, by, len] of [[8, 43, 22], [38, 49, 24], [20, 56, 18]]) {
      const cx = 6 + ((bx + off) % 68) - 8;
      for (const ox of [cx, cx - 68, cx + 68]) {
        ell(ox, by, len * 0.5, 1.8, 10);
      }
    }
    cardBorder(5, 10, 68, 63, 5, 1, 8, 10);
    flush();
    return canvas;
  };
})();
return purple_twilight_sky_16bit;
},
function(){
const blizzard_whiteout_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#283547',
    '#617891',
    '#849bb3',
    '#a8bfd4',
    '#cfe0ed',
    '#eaf3fa',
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
    const haze = Math.sin(ph) * 0.5 + 0.5;
    for (let y = 11; y <= 62; y++) {
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 51, [4, 5, 6]));
    }
    // Faint mountain crag fading in and out of whiteout
    for (let x = 6; x <= 67; x++) {
      const m = 42 - Math.round(Math.max(0, 18 - Math.abs(x - 31) * 0.9) + Math.max(0, 11 - Math.abs(x - 54) * 0.8));
      for (let y = m; y <= 62; y++) {
        if (haze > 0.35 || ((x + y) & 1) === 0) p(x, y, y < m + 8 ? 3 : 2);
      }
    }
    // Faint foreground spruce silhouettes in fog
    for (const [fx, top] of [[15, 36], [56, 39]]) {
      for (let dy = 0; dy < 26; dy++) {
        const hw = Math.round(dy * 0.35 + (dy % 5 < 2 ? 2 : 0));
        for (let dx = -hw; dx <= hw; dx++) p(fx + dx, top + dy, 3);
      }
    }
    // Fierce diagonal rushing blizzard snow streaks (top-left -> bottom-right)
    for (let i = 0; i < 42; i++) {
      const sp = 2 + (i % 3);
      const sx = 6 + (Math.floor(h2(i, 2) * 62) + t * sp * 2) % 62;
      const sy = 11 + (Math.floor(h2(i, 11) * 52) + Math.floor(t * sp * 1.1)) % 52;
      p(sx, sy, 7);
      if (i % 3 === 0) p(sx + 1, sy + 1, 6);
    }
    cardBorder(5, 10, 68, 63, 5, 1, 7, 4);
    flush();
    return canvas;
  };
})();
return blizzard_whiteout_16bit;
},
function(){
const jungle_rain_canopy_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const HEX = [
    0,
    '#0d1c16',
    '#142e22',
    '#1f4a32',
    '#316b40',
    '#4f9650',
    '#7cc269',
    '#a6cfcf',
    '#e3f7f7'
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
      for (let x = 6; x <= 67; x++) p(x, y, grad(x, y, (y - 11) / 51, [3, 2, 2]));
    }
    // Distant jungle trunks
    for (const tx of [22, 34, 46, 54]) rect(tx, 11, 3, 52, 2);
    // Dense diagonal jungle downpour
    for (let i = 0; i < 36; i++) {
      const rx = 6 + (Math.floor(h2(i, 5) * 62) - t * 2 + 620) % 62;
      const ry = 11 + (Math.floor(h2(i, 13) * 52) + t * 4) % 52;
      line(rx, ry, rx - 1, ry + 3, i % 2 === 0 ? 8 : 7);
    }
    // Swaying broad tropical fern & monstera fronds framing foreground
    const nod = Math.sin(ph * 2) * 1.6;
    const drawFrond = (bx, by, dx, dy, cMain, cHi) => {
      for (let s = 0; s <= 18; s++) {
        const k = s / 18;
        const fx = bx + Math.round(dx * k);
        const fy = by + Math.round(dy * k + k * k * (4 + nod));
        const hw = Math.max(1, Math.round(Math.sin(k * Math.PI) * 3.8));
        for (let w = -hw; w <= hw; w++) p(fx, fy + w, w === -hw ? cHi : cMain);
      }
    };
    drawFrond(6, 22, 24, 6, 4, 6);
    drawFrond(6, 52, 22, -6, 3, 5);
    drawFrond(67, 20, -24, 8, 4, 6);
    drawFrond(67, 50, -24, -4, 3, 5);
    drawFrond(14, 12, 16, 14, 3, 5);
    drawFrond(60, 12, -16, 13, 3, 5);
    cardBorder(5, 10, 68, 63, 5, 1, 5, 2);
    flush();
    return canvas;
  };
})();
return jungle_rain_canopy_16bit;
}
]);
