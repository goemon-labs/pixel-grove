window.pixelBatch("5871-hi",[
function(){
const coati_hi = (() => {
  // しま尾のハナグマ　12fps・48コマ
  const S = 72, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NP), scratch = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP), ZB = new Float32Array(NP);
  const PI = new Int32Array(NP), RI = new Int32Array(NP);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const MAT = [null], TEX = {}, CACHE = {}, post = [];
  let tgt = fb, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, bx0, by0, bx1, by1, clip = null, DEPTH = 0;

  function rgb(h) { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感の下地（木目・織り目・石肌・金属の筋・毛並み・紙）
  function texture(name) {
    if (TEX[name]) return TEX[name];
    const t = new Float32Array(65536);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        let v;
        if (name === "wood" || name === "woodv") {
          const a = name === "wood" ? x : y, b = name === "wood" ? y : x;
          v = Math.sin(vn(a * 0.035, b * 0.2) * 17 + vn(a * 0.012, b * 0.06) * 9) * 0.6 + (vn(a * 0.12, b * 0.8) - 0.5);
        } else if (name === "weave") {
          v = ((((x >> 1) + (y >> 1)) & 1) ? 0.55 : -0.45) + (h2(x, y) - 0.5) * 0.6;
        } else if (name === "stone") {
          const k = h2(x, y);
          v = (vn(x * 0.09, y * 0.09) - 0.5) * 1.6 + (vn(x * 0.31, y * 0.31) - 0.5) + (k > 0.95 ? -1 : k < 0.04 ? 0.8 : 0);
        } else if (name === "brush") {
          v = (vn(x * 0.05, y * 0.85) - 0.5) * 1.6;
        } else if (name === "fur") {
          v = (vn((x + y) * 0.55, (x - y) * 0.14) - 0.5) * 2.2;
        } else {
          v = (h2(x, y) - 0.5) * 0.7 + (vn(x * 0.07, y * 0.07) - 0.5) * 0.8;
        }
        t[(y << 8) | x] = v;
      }
    }
    TEX[name] = t;
    return t;
  }
  // 素材：暗→明の色並びと質感
  function M(cols, tex, amp) {
    const c = cols.split(" ").map(rgb), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = (i / 31) * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      r[i] = pack(Math.round(c[k][0] + (c[k + 1][0] - c[k][0]) * t), Math.round(c[k][1] + (c[k + 1][1] - c[k][1]) * t), Math.round(c[k][2] + (c[k + 1][2] - c[k][2]) * t));
    }
    MAT.push({ r, tex: tex || null, amp: amp || 0 });
    return MAT.length - 1;
  }
  function ink(c) { return pack((14 + (c & 255) * 0.3) | 0, (8 + ((c >> 8) & 255) * 0.24) | 0, (22 + ((c >> 16) & 255) * 0.3) | 0); }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0; }

  // fn は明るさを返す（-99 で描かない）。素材 0 は描いた面の明暗だけを足し引きする
  function shape(x0, y0, x1, y1, m, fn, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor((a + OFF + 0.5) * Z) - 1), xb = Math.min(size - 3, Math.ceil((c + OFF + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + OFF + 0.5) * Z) - 1), yb = Math.min(size - 3, Math.ceil((d + OFF + 0.5) * Z));
    const mt = m ? MAT[m] : null, tex = mt && mt.tex ? texture(mt.tex) : null, amp = mt ? mt.amp : 0;
    const on = o && o.on, z = o && o.z;
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5) / Z - 0.5 - OFF - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5) / Z - 0.5 - OFF - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        let v = fn(lx, ly);
        if (v < -9) continue;
        if (clip && (lx - clip[0]) * (lx - clip[0]) + (ly - clip[1]) * (ly - clip[1]) > clip[2] * clip[2]) continue;
        const i = py * size + px;
        if (!m) { if (LM[i]) LV[i] += v; continue; }
        if (on && !LM[i]) continue;
        if (z) { if (LM[i] && ZB[i] > DEPTH) continue; ZB[i] = DEPTH; }
        if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
        LM[i] = m; LV[i] = v;
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  function light(nx, ny, nz) { return 0.22 + 0.72 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 傾きのない楕円と丸棒は専用の塗りで速くする
  function plot(px, py, lx, ly, v, m, tex, amp) {
    const i = py * size + px;
    if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
    LM[i] = m; LV[i] = v;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function first(c) { return Math.max(2, Math.ceil((c + OFF + 0.5) * Z - 0.5)); }
  function last(c) { return Math.min(size - 3, Math.floor((c + OFF + 0.5) * Z - 0.5)); }
  // 球の陰影
  function ell(cx, cy, rx, ry, m, o) {
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on;
      for (let py = first(cy - ry + TY), yb = last(cy + ry + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY, ny = (ly - cy) / ry, s = 1 - ny * ny;
        if (s < 0) continue;
        const half = rx * Math.sqrt(s);
        for (let px = first(cx - half + TX), xb = last(cx + half + TX); px <= xb; px++) {
          if (on && !LM[py * size + px]) continue;
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX, nx = (lx - cx) / rx, nz = s - nx * nx;
          plot(px, py, lx, ly, flat !== null ? flat : light(nx, ny, Math.sqrt(nz > 0 ? nz : 0)) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return -99;
      return flat !== null ? flat : light(nx, ny, Math.sqrt(1 - d)) + bias;
    }, o);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on, z = o && o.z;
      const xa = first(Math.min(x0, x1) - R + TX), xb = last(Math.max(x0, x1) + R + TX);
      for (let py = first(Math.min(y0, y1) - R + TY), yb = last(Math.max(y0, y1) + R + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        for (let px = xa; px <= xb; px++) {
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX;
          let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = qx * qx + qy * qy;
          if (d2 > r * r) continue;
          const i = py * size + px;
          if (on && !LM[i]) continue;
          const nz = Math.sqrt(1 - d2 / (r * r));
          if (z) { if (LM[i] && ZB[i] > nz * r) continue; ZB[i] = nz * r; }
          plot(px, py, lx, ly, flat !== null ? flat : light(qx / r, qy / r, nz) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return -99;
      const nz = Math.sqrt(1 - d2 / (r * r));
      DEPTH = nz * r;
      return flat !== null ? flat : light(px / r, py / r, nz) + bias;
    }, o);
  }
  function line(x0, y0, x1, y1, w, m, v, o) { seg(x0, y0, x1, y1, w / 2, w / 2, m, { v, on: o && o.on }); }
  // 角丸の板（ふちに面取りの光と影）
  function box(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh;
    r = Math.min(r, hw, hh);
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.16;
    const bev = o && o.bev !== undefined ? o.bev : 1.1;
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      const ex = qx > 0 ? qx : 0, ey = qy > 0 ? qy : 0;
      const d = Math.sqrt(ex * ex + ey * ey) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return -99;
      let v = v0 + gx * (ax / w) + gy * (ay / h);
      if (bev && d > -bev) {
        const nx = qx > qy ? (ax < 0 ? -1 : 1) : 0, ny = qx > qy ? 0 : (ay < 0 ? -1 : 1);
        v += (1 + d / bev) * (-0.3 * nx - 0.38 * ny);
      }
      return v;
    }, o);
  }
  // 平らな塗り
  function rect(x, y, w, h, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, m, (lx, ly) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? v : -99), o);
  }
  // 円柱
  function cyl(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh, bias = (o && o.b) || 0;
    r = Math.min(r, hw, hh);
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      if (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r) return -99;
      if (Math.abs(ax) > hw || Math.abs(ay) > hh) return -99;
      const n = (ax / hw) * 0.96;
      return light(n, 0, Math.sqrt(1 - n * n)) + bias - (ay / h) * 0.08;
    }, o);
  }
  function poly(p, m, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.18;
    const w = c - a || 1, h = d - b || 1;
    const xs = [];
    if (m && !SA && CA === 1 && !clip && !(o && o.on)) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null;
      const ya = Math.max(2, Math.ceil((b + TY + OFF + 0.5) * Z - 0.5)), yb = Math.min(size - 3, Math.floor((d + TY + OFF + 0.5) * Z - 0.5));
      for (let py = ya; py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
        xs.sort((q, r) => q - r);
        const base = v0 + gy * ((ly - b) / h - 0.5), tr = (((ly * Z) | 0) & 255) << 8;
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const xa = Math.max(2, Math.ceil((xs[k] + TX + OFF + 0.5) * Z - 0.5)), xb = Math.min(size - 3, Math.floor((xs[k + 1] + TX + OFF + 0.5) * Z - 0.5));
          if (xb < xa) continue;
          if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (py < by0) by0 = py; if (py > by1) by1 = py;
          for (let px = xa; px <= xb; px++) {
            const lx = (px + 0.5) / Z - 0.5 - OFF - TX, i = py * size + px;
            let v = base + gx * ((lx - a) / w - 0.5);
            if (tex) v += tex[tr | (((lx * Z) | 0) & 255)] * mt.amp;
            LM[i] = m; LV[i] = v;
          }
        }
      }
      return;
    }
    let row = NaN;
    shape(a, b, c, d, m, (lx, ly) => {
      if (ly !== row) {
        row = ly; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (lx < xs[i]) inside = !inside;
      return inside ? v0 + gx * ((lx - a) / w - 0.5) + gy * ((ly - b) / h - 0.5) : -99;
    }, o);
  }
  // 一塊を描き、縁の光と影を付けて下の絵との境目に線を入れる
  function part(fn, bev, ol) {
    if (bev === undefined) bev = 0.11;
    bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < 0) return;
    if (ol !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * size + x;
          if (!LM[i] && tgt[i] && (LM[i - 1] || LM[i + 1] || LM[i - size] || LM[i + size])) tgt[i] = ink(tgt[i]);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * size + x, m = LM[i];
        if (!m) continue;
        let v = LV[i];
        if (bev) {
          if (!LM[i - size - 1] || !LM[i - 2 * size - 1]) v += bev;
          else if (!LM[i + size + 1] || !LM[i + 2 * size + 1]) v -= bev;
        }
        const k = ((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.04) * 31 + 0.5) | 0;
        tgt[i] = MAT[m].r[k < 0 ? 0 : k > 31 ? 31 : k];
      }
    }
    for (let y = by0; y <= by1; y++) LM.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 一度だけ描いて使い回す層。dx,dy は移動量、cl は表示範囲 [x0,y0,x1,y1]
  function cached(id, fn, dx, dy, cl) {
    let c = CACHE[id];
    if (!c) {
      const save = tgt, st = [CA, SA, OX, OY, TX, TY], sc = clip, buf = new Uint32Array(NP);
      tgt = buf; clip = null; xf();
      fn();
      tgt = save; clip = sc;
      [CA, SA, OX, OY, TX, TY] = st;
      let n = 0, r = 0;
      for (let i = size; i < NP - size; i++) {
        if (buf[i]) PI[n++] = i;
        else if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) RI[r++] = i;
      }
      const col = new Uint32Array(n);
      for (let k = 0; k < n; k++) col[k] = buf[PI[k]];
      c = CACHE[id] = { pi: PI.slice(0, n), col, ring: RI.slice(0, r) };
    }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    let xa = 1, ya = 1, xb = size - 2, yb = size - 2;
    if (cl) {
      xa = Math.max(1, Math.round((cl[0] + OFF) * Z)); ya = Math.max(1, Math.round((cl[1] + OFF) * Z));
      xb = Math.min(size - 2, Math.round((cl[2] + OFF) * Z) - 1); yb = Math.min(size - 2, Math.round((cl[3] + OFF) * Z) - 1);
    }
    for (let k = 0; k < c.ring.length; k++) {
      const i = c.ring[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x < xa || x > xb || y < ya || y > yb) continue;
      const j = y * size + x;
      if (tgt[j]) tgt[j] = ink(tgt[j]);
    }
    for (let k = 0; k < c.pi.length; k++) {
      const i = c.pi[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x >= xa && x <= xb && y >= ya && y <= yb) tgt[y * size + x] = c.col[k];
    }
  }
  // fn で描いた絵をまとめて回転（支点 ox,oy）して重ねる
  function spin(a, ox, oy, tx, ty, fn) {
    const save = tgt;
    scratch.fill(0); tgt = scratch;
    fn();
    tgt = save;
    const cx = (ox + OFF + 0.5) * Z, cy = (oy + OFF + 0.5) * Z, px = Math.round(tx * Z), py = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const dx = x + 0.5 - cx - px, dy = y + 0.5 - cy - py;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) tgt[y * size + x] = c;
      }
    }
  }
  // 描き終えた層の色を条件つきで光に寄せる
  function glow(test, col, k) {
    const c = rgb(col);
    for (let i = 0; i < NP; i++) {
      const p = tgt[i];
      if (!p || !test(((i % size) + 0.5) / Z - 0.5 - OFF, (((i / size) | 0) + 0.5) / Z - 0.5 - OFF)) continue;
      const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
      tgt[i] = pack((r + (c[0] - r) * k) | 0, (g + (c[1] - g) * k) | 0, (b + (c[2] - b) * k) | 0);
    }
  }
  // 輪郭の外に置くきらめきと粒
  function sparkle(x, y, r, c1, c2) { post.push([0, x, y, r, hex(c1), hex(c2 || "ffffff")]); }
  function glint(x, y, c, n) { post.push([1, x, y, n || 2, hex(c)]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      const x = Math.round((q[1] + OFF + 0.5) * Z), y = Math.round((q[2] + OFF + 0.5) * Z);
      if (q[0]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i - 1, y + j - 1, q[4]);
        continue;
      }
      const L = Math.round(q[3] * Z);
      for (let k = 1; k <= L; k++) {
        const c = k > L * 0.55 ? q[4] : q[5];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? q[4] : q[5]);
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通素材
  const WHITE = M("5a5f78 8b93ad bcc4d8 e2e8f4 ffffff");
  const STEEL = M("1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 f4f8ff", "brush", 0.05);
  const DARK = M("0c0812 1b1226 251728 3b3e58 5a5f78 8b93ad");
  const GOLD = M("4a2406 8a5212 cf8d1e ffcb3d fff09a ffffff", "brush", 0.04);
  const RED = M("35061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ae");
  const BLUE = M("0f1640 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff");
  const GREEN = M("0a2420 16442e 23703c 3aa34a 74cc55 cdee8e");
  const WOOD = M("2e140e 4a2416 73401f a5652f cc8d4b ebbd7c ffe2ae", "wood", 0.09);
  const CREAM = M("7a6055 9c7f66 cdb694 efe0bc fff8e4 ffffff", "paper", 0.05);
  const ORANGE = M("5a1e0a 8a3a12 c85a14 f08a24 ffb648 ffe29a");

  const FUR = M("24100c 4a2416 73401f a5652f cc8d4b ebbd7c", "fur", 0.1);
  const DFUR = M("12080c 24100c 3a1c12 5a3018 7a4824 a5652f", "fur", 0.09);
  const TAN = M("73401f a5652f cc8d4b ebbd7c ffe2ae fff4d8", "fur", 0.09);
  const MUZ = M("a5652f cc8d4b efe0bc fff8e4 ffffff", "fur", 0.07);
  const NOSE = M("05030a 15101f 251728 3b3e58 8b93ad");

  function tail(f) {
    const ph = f * TAU / 48;
    const wag = Math.sin(ph * 2);
    const p0 = [20, 40], p1 = [3, 36], p2 = [8 + wag * 2, 16], p3 = [18 + wag * 9, 9 + Math.abs(wag) * 2];
    const bez = t => {
      const u = 1 - t;
      return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
    };
    part(() => {
      let a = bez(0);
      for (let k = 1; k <= 36; k++) {
        const t = k / 36, b = bez(t);
        const stripe = Math.floor((t - 0.01) * 9) % 2;
        const r = 4.9 - t * 1.3;
        seg(a[0], a[1], b[0], b[1], r, r - 0.04, stripe ? DFUR : TAN, { z: 1 });
        a = b;
      }
      for (let k = 2; k < 36; k += 2) {
        const [x, y] = bez(k / 36);
        const stripe = Math.floor((k / 36 - 0.01) * 9) % 2;
        for (const s of [-1, 1]) {
          const jx = (h2(k, s + 3) - 0.5) * 3;
          line(x + jx, y + s * 1.4, x + jx - 1.4, y + s * 1.4 + 1, 0.4, stripe ? FUR : MUZ, stripe ? 0.55 : 0.62, { on: 1 });
        }
      }
    });
  }
  function body() {
    part(() => {
      seg(29, 46, 31, 56, 3.4, 2.6, DFUR); seg(44, 46, 44, 56, 3.2, 2.4, DFUR);
      ell(33, 57, 4, 2.2, DFUR, { b: -0.08 }); ell(46, 57, 4, 2.2, DFUR, { b: -0.08 });
    });
    part(() => {
      ell(31, 42, 16.2, 11.2, FUR, { b: 0.02 });
      ell(40, 43, 10.2, 10.2, FUR);
      ell(32, 48.4, 11, 4.2, TAN, { on: 1, b: 0.04 });
      for (let k = 0; k < 40; k++) {
        const x = 18 + h2(k, 11) * 28, y = 34 + h2(k, 12) * 13;
        line(x, y, x - 2, y + 1.1, 0.45, FUR, h2(k, 13) > 0.5 ? 0.82 : 0.3, { on: 1 });
      }
    });
    part(() => { seg(22, 45, 20, 56, 4.7, 2.8, FUR, { b: 0.03 }); ell(22, 57.5, 4.7, 2.7, DFUR); });
    part(() => { seg(39, 47, 39, 56, 3.9, 2.6, FUR, { b: -0.03 }); ell(41, 57.5, 4.7, 2.7, DFUR); });
    part(() => {
      for (const x of [23, 25, 42, 44]) seg(x - 0.2, 58, x + 1, 59.6, 0.6, 0.25, CREAM, { b: 0.1 });
    });
  }
  function head() {
    const hy = 39;
    part(() => { ell(41, hy - 9, 3.3, 3.7, DFUR); ell(41, hy - 9, 1.5, 2, SKINP, { b: -0.1 }); });
    part(() => {
      ell(46, hy, 9.6, 9.1, FUR, { b: 0.04 });
      for (const [a, b, c, d] of [[39, 40, 36.6, 43], [41, 43, 39, 46], [44, 34, 40, 33]]) line(a, b, c, d, 0.6, FUR, 0.72, { on: 1 });
    });
  }
  const SKINP = M("73401f a8584a d98a64 f4b78a ffd9b0");

  function scene(f) {
    const ph = f * TAU / 48;
    const sniff = Math.round(1.5 * Math.sin(ph * 4) * Z) / Z;
    const nod = Math.round(1.2 * Math.sin(ph * 2) * Z) / Z;
    cached("tail" + (f % 24), () => tail(f % 24));
    cached("body", body);
    cached("head", head, 0, nod);
    const hy = 39 + nod;
    part(() => {
      seg(49, hy + 2, 57, hy + 9 + sniff, 5.3, 2.7, TAN);
      seg(57, hy + 9 + sniff, 61, hy + 8 + sniff, 2.5, 1.8, TAN, { b: 0.04 });
      line(50, hy - 1.4, 58, hy + 6 + sniff, 1, TAN, 0.86, { on: 1 });
      seg(48, hy + 6, 57, hy + 11 + sniff, 2.3, 1.2, MUZ);
      line(52, hy + 8, 59, hy + 11 + sniff, 0.5, DFUR, 0.3, { on: 1 });
      for (const [x, y] of [[53, 6.4], [55, 7.8], [54.4, 9]]) ell(x, hy + y + sniff * 0.6, 0.35, 0.35, DFUR, { v: 0.3, on: 1 });
    });
    part(() => {
      ell(61.5, hy + 8 + sniff, 2.3, 2.5, NOSE);
      ell(60.8, hy + 7 + sniff, 0.7, 0.6, WHITE, { v: 0.9 });
      ell(62.4, hy + 8.8 + sniff, 0.5, 0.7, NOSE, { v: 0.02 });
    });
    part(() => { ell(38, hy - 7, 3.5, 4.1, FUR, { b: -0.02 }); ell(38, hy - 6.6, 1.6, 2.3, SKINP); line(37, hy - 8, 39, hy - 5, 0.5, MUZ, 0.6, { on: 1 }); });
    part(() => {
      ell(49, hy - 2, 4, 3.5, DFUR, { b: -0.06 });
      line(47, hy - 6, 52, hy - 5.4, 1.1, MUZ, 0.86);
      line(46.6, hy + 2.2, 50.6, hy + 2.6, 1.1, MUZ, 0.86);
      if (f % 24 === 11 || f % 24 === 12) line(48, hy - 2, 51, hy - 2, 0.7, MUZ, 0.7);
      else {
        ell(49.4, hy - 2, 1.7, 1.7, NOSE, { v: 0.1 });
        ell(48.8, hy - 2.7, 0.65, 0.65, WHITE, { v: 1 });
        ell(50.1, hy - 1.2, 0.3, 0.3, WHITE, { v: 0.6 });
      }
      for (const [dx, dy] of [[5.4, -1.4], [5.6, 1.6]]) line(56, hy + 7 + sniff + dy * 0.4, 56 + dx, hy + 4 + dy * 2 + sniff, 0.3, MUZ, 0.8);
    }, 0.04);
    // 地面の匂い
    if (f % 12 < 8) {
      const s = f % 12;
      for (const [dx, dy] of [[0, 0], [-6, 2]]) {
        const x = 58 + dx - s * 0.5, y = 58 + dy - s * 0.6;
        glint(x, y, "cdb694"); glint(x + 1, y - 1, "efe0bc"); glint(x + 3, y + 1, "a5652f");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    clip = null;
    xf();
    scene(f);
    finish();
    return canvas;
  };
})();
return coati_hi;
},
function(){
const suction_tentacle_hi = (() => {
  // 吸盤の並ぶ触手　12fps・48コマ
  const S = 72, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NP), scratch = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP), ZB = new Float32Array(NP);
  const PI = new Int32Array(NP), RI = new Int32Array(NP);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const MAT = [null], TEX = {}, CACHE = {}, post = [];
  let tgt = fb, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, bx0, by0, bx1, by1, clip = null, DEPTH = 0;

  function rgb(h) { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感の下地（木目・織り目・石肌・金属の筋・毛並み・紙）
  function texture(name) {
    if (TEX[name]) return TEX[name];
    const t = new Float32Array(65536);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        let v;
        if (name === "wood" || name === "woodv") {
          const a = name === "wood" ? x : y, b = name === "wood" ? y : x;
          v = Math.sin(vn(a * 0.035, b * 0.2) * 17 + vn(a * 0.012, b * 0.06) * 9) * 0.6 + (vn(a * 0.12, b * 0.8) - 0.5);
        } else if (name === "weave") {
          v = ((((x >> 1) + (y >> 1)) & 1) ? 0.55 : -0.45) + (h2(x, y) - 0.5) * 0.6;
        } else if (name === "stone") {
          const k = h2(x, y);
          v = (vn(x * 0.09, y * 0.09) - 0.5) * 1.6 + (vn(x * 0.31, y * 0.31) - 0.5) + (k > 0.95 ? -1 : k < 0.04 ? 0.8 : 0);
        } else if (name === "brush") {
          v = (vn(x * 0.05, y * 0.85) - 0.5) * 1.6;
        } else if (name === "fur") {
          v = (vn((x + y) * 0.55, (x - y) * 0.14) - 0.5) * 2.2;
        } else {
          v = (h2(x, y) - 0.5) * 0.7 + (vn(x * 0.07, y * 0.07) - 0.5) * 0.8;
        }
        t[(y << 8) | x] = v;
      }
    }
    TEX[name] = t;
    return t;
  }
  // 素材：暗→明の色並びと質感
  function M(cols, tex, amp) {
    const c = cols.split(" ").map(rgb), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = (i / 31) * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      r[i] = pack(Math.round(c[k][0] + (c[k + 1][0] - c[k][0]) * t), Math.round(c[k][1] + (c[k + 1][1] - c[k][1]) * t), Math.round(c[k][2] + (c[k + 1][2] - c[k][2]) * t));
    }
    MAT.push({ r, tex: tex || null, amp: amp || 0 });
    return MAT.length - 1;
  }
  function ink(c) { return pack((14 + (c & 255) * 0.3) | 0, (8 + ((c >> 8) & 255) * 0.24) | 0, (22 + ((c >> 16) & 255) * 0.3) | 0); }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0; }

  // fn は明るさを返す（-99 で描かない）。素材 0 は描いた面の明暗だけを足し引きする
  function shape(x0, y0, x1, y1, m, fn, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor((a + OFF + 0.5) * Z) - 1), xb = Math.min(size - 3, Math.ceil((c + OFF + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + OFF + 0.5) * Z) - 1), yb = Math.min(size - 3, Math.ceil((d + OFF + 0.5) * Z));
    const mt = m ? MAT[m] : null, tex = mt && mt.tex ? texture(mt.tex) : null, amp = mt ? mt.amp : 0;
    const on = o && o.on, z = o && o.z;
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5) / Z - 0.5 - OFF - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5) / Z - 0.5 - OFF - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        let v = fn(lx, ly);
        if (v < -9) continue;
        if (clip && (lx - clip[0]) * (lx - clip[0]) + (ly - clip[1]) * (ly - clip[1]) > clip[2] * clip[2]) continue;
        const i = py * size + px;
        if (!m) { if (LM[i]) LV[i] += v; continue; }
        if (on && !LM[i]) continue;
        if (z) { if (LM[i] && ZB[i] > DEPTH) continue; ZB[i] = DEPTH; }
        if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
        LM[i] = m; LV[i] = v;
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  function light(nx, ny, nz) { return 0.22 + 0.72 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 傾きのない楕円と丸棒は専用の塗りで速くする
  function plot(px, py, lx, ly, v, m, tex, amp) {
    const i = py * size + px;
    if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
    LM[i] = m; LV[i] = v;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function first(c) { return Math.max(2, Math.ceil((c + OFF + 0.5) * Z - 0.5)); }
  function last(c) { return Math.min(size - 3, Math.floor((c + OFF + 0.5) * Z - 0.5)); }
  // 球の陰影
  function ell(cx, cy, rx, ry, m, o) {
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on;
      for (let py = first(cy - ry + TY), yb = last(cy + ry + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY, ny = (ly - cy) / ry, s = 1 - ny * ny;
        if (s < 0) continue;
        const half = rx * Math.sqrt(s);
        for (let px = first(cx - half + TX), xb = last(cx + half + TX); px <= xb; px++) {
          if (on && !LM[py * size + px]) continue;
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX, nx = (lx - cx) / rx, nz = s - nx * nx;
          plot(px, py, lx, ly, flat !== null ? flat : light(nx, ny, Math.sqrt(nz > 0 ? nz : 0)) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return -99;
      return flat !== null ? flat : light(nx, ny, Math.sqrt(1 - d)) + bias;
    }, o);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on, z = o && o.z;
      const xa = first(Math.min(x0, x1) - R + TX), xb = last(Math.max(x0, x1) + R + TX);
      for (let py = first(Math.min(y0, y1) - R + TY), yb = last(Math.max(y0, y1) + R + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        for (let px = xa; px <= xb; px++) {
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX;
          let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = qx * qx + qy * qy;
          if (d2 > r * r) continue;
          const i = py * size + px;
          if (on && !LM[i]) continue;
          const nz = Math.sqrt(1 - d2 / (r * r));
          if (z) { if (LM[i] && ZB[i] > nz * r) continue; ZB[i] = nz * r; }
          plot(px, py, lx, ly, flat !== null ? flat : light(qx / r, qy / r, nz) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return -99;
      const nz = Math.sqrt(1 - d2 / (r * r));
      DEPTH = nz * r;
      return flat !== null ? flat : light(px / r, py / r, nz) + bias;
    }, o);
  }
  function line(x0, y0, x1, y1, w, m, v, o) { seg(x0, y0, x1, y1, w / 2, w / 2, m, { v, on: o && o.on }); }
  // 角丸の板（ふちに面取りの光と影）
  function box(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh;
    r = Math.min(r, hw, hh);
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.16;
    const bev = o && o.bev !== undefined ? o.bev : 1.1;
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      const ex = qx > 0 ? qx : 0, ey = qy > 0 ? qy : 0;
      const d = Math.sqrt(ex * ex + ey * ey) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return -99;
      let v = v0 + gx * (ax / w) + gy * (ay / h);
      if (bev && d > -bev) {
        const nx = qx > qy ? (ax < 0 ? -1 : 1) : 0, ny = qx > qy ? 0 : (ay < 0 ? -1 : 1);
        v += (1 + d / bev) * (-0.3 * nx - 0.38 * ny);
      }
      return v;
    }, o);
  }
  // 平らな塗り
  function rect(x, y, w, h, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, m, (lx, ly) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? v : -99), o);
  }
  // 円柱
  function cyl(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh, bias = (o && o.b) || 0;
    r = Math.min(r, hw, hh);
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      if (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r) return -99;
      if (Math.abs(ax) > hw || Math.abs(ay) > hh) return -99;
      const n = (ax / hw) * 0.96;
      return light(n, 0, Math.sqrt(1 - n * n)) + bias - (ay / h) * 0.08;
    }, o);
  }
  function poly(p, m, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.18;
    const w = c - a || 1, h = d - b || 1;
    const xs = [];
    if (m && !SA && CA === 1 && !clip && !(o && o.on)) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null;
      const ya = Math.max(2, Math.ceil((b + TY + OFF + 0.5) * Z - 0.5)), yb = Math.min(size - 3, Math.floor((d + TY + OFF + 0.5) * Z - 0.5));
      for (let py = ya; py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
        xs.sort((q, r) => q - r);
        const base = v0 + gy * ((ly - b) / h - 0.5), tr = (((ly * Z) | 0) & 255) << 8;
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const xa = Math.max(2, Math.ceil((xs[k] + TX + OFF + 0.5) * Z - 0.5)), xb = Math.min(size - 3, Math.floor((xs[k + 1] + TX + OFF + 0.5) * Z - 0.5));
          if (xb < xa) continue;
          if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (py < by0) by0 = py; if (py > by1) by1 = py;
          for (let px = xa; px <= xb; px++) {
            const lx = (px + 0.5) / Z - 0.5 - OFF - TX, i = py * size + px;
            let v = base + gx * ((lx - a) / w - 0.5);
            if (tex) v += tex[tr | (((lx * Z) | 0) & 255)] * mt.amp;
            LM[i] = m; LV[i] = v;
          }
        }
      }
      return;
    }
    let row = NaN;
    shape(a, b, c, d, m, (lx, ly) => {
      if (ly !== row) {
        row = ly; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (lx < xs[i]) inside = !inside;
      return inside ? v0 + gx * ((lx - a) / w - 0.5) + gy * ((ly - b) / h - 0.5) : -99;
    }, o);
  }
  // 一塊を描き、縁の光と影を付けて下の絵との境目に線を入れる
  function part(fn, bev, ol) {
    if (bev === undefined) bev = 0.11;
    bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < 0) return;
    if (ol !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * size + x;
          if (!LM[i] && tgt[i] && (LM[i - 1] || LM[i + 1] || LM[i - size] || LM[i + size])) tgt[i] = ink(tgt[i]);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * size + x, m = LM[i];
        if (!m) continue;
        let v = LV[i];
        if (bev) {
          if (!LM[i - size - 1] || !LM[i - 2 * size - 1]) v += bev;
          else if (!LM[i + size + 1] || !LM[i + 2 * size + 1]) v -= bev;
        }
        const k = ((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.04) * 31 + 0.5) | 0;
        tgt[i] = MAT[m].r[k < 0 ? 0 : k > 31 ? 31 : k];
      }
    }
    for (let y = by0; y <= by1; y++) LM.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 一度だけ描いて使い回す層。dx,dy は移動量、cl は表示範囲 [x0,y0,x1,y1]
  function cached(id, fn, dx, dy, cl) {
    let c = CACHE[id];
    if (!c) {
      const save = tgt, st = [CA, SA, OX, OY, TX, TY], sc = clip, buf = new Uint32Array(NP);
      tgt = buf; clip = null; xf();
      fn();
      tgt = save; clip = sc;
      [CA, SA, OX, OY, TX, TY] = st;
      let n = 0, r = 0;
      for (let i = size; i < NP - size; i++) {
        if (buf[i]) PI[n++] = i;
        else if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) RI[r++] = i;
      }
      const col = new Uint32Array(n);
      for (let k = 0; k < n; k++) col[k] = buf[PI[k]];
      c = CACHE[id] = { pi: PI.slice(0, n), col, ring: RI.slice(0, r) };
    }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    let xa = 1, ya = 1, xb = size - 2, yb = size - 2;
    if (cl) {
      xa = Math.max(1, Math.round((cl[0] + OFF) * Z)); ya = Math.max(1, Math.round((cl[1] + OFF) * Z));
      xb = Math.min(size - 2, Math.round((cl[2] + OFF) * Z) - 1); yb = Math.min(size - 2, Math.round((cl[3] + OFF) * Z) - 1);
    }
    for (let k = 0; k < c.ring.length; k++) {
      const i = c.ring[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x < xa || x > xb || y < ya || y > yb) continue;
      const j = y * size + x;
      if (tgt[j]) tgt[j] = ink(tgt[j]);
    }
    for (let k = 0; k < c.pi.length; k++) {
      const i = c.pi[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x >= xa && x <= xb && y >= ya && y <= yb) tgt[y * size + x] = c.col[k];
    }
  }
  // fn で描いた絵をまとめて回転（支点 ox,oy）して重ねる
  function spin(a, ox, oy, tx, ty, fn) {
    const save = tgt;
    scratch.fill(0); tgt = scratch;
    fn();
    tgt = save;
    const cx = (ox + OFF + 0.5) * Z, cy = (oy + OFF + 0.5) * Z, px = Math.round(tx * Z), py = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const dx = x + 0.5 - cx - px, dy = y + 0.5 - cy - py;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) tgt[y * size + x] = c;
      }
    }
  }
  // 描き終えた層の色を条件つきで光に寄せる
  function glow(test, col, k) {
    const c = rgb(col);
    for (let i = 0; i < NP; i++) {
      const p = tgt[i];
      if (!p || !test(((i % size) + 0.5) / Z - 0.5 - OFF, (((i / size) | 0) + 0.5) / Z - 0.5 - OFF)) continue;
      const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
      tgt[i] = pack((r + (c[0] - r) * k) | 0, (g + (c[1] - g) * k) | 0, (b + (c[2] - b) * k) | 0);
    }
  }
  // 輪郭の外に置くきらめきと粒
  function sparkle(x, y, r, c1, c2) { post.push([0, x, y, r, hex(c1), hex(c2 || "ffffff")]); }
  function glint(x, y, c, n) { post.push([1, x, y, n || 2, hex(c)]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      const x = Math.round((q[1] + OFF + 0.5) * Z), y = Math.round((q[2] + OFF + 0.5) * Z);
      if (q[0]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i - 1, y + j - 1, q[4]);
        continue;
      }
      const L = Math.round(q[3] * Z);
      for (let k = 1; k <= L; k++) {
        const c = k > L * 0.55 ? q[4] : q[5];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? q[4] : q[5]);
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通素材
  const WHITE = M("5a5f78 8b93ad bcc4d8 e2e8f4 ffffff");
  const STEEL = M("1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 f4f8ff", "brush", 0.05);
  const DARK = M("0c0812 1b1226 251728 3b3e58 5a5f78 8b93ad");
  const GOLD = M("4a2406 8a5212 cf8d1e ffcb3d fff09a ffffff", "brush", 0.04);
  const RED = M("35061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ae");
  const BLUE = M("0f1640 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff");
  const GREEN = M("0a2420 16442e 23703c 3aa34a 74cc55 cdee8e");
  const WOOD = M("2e140e 4a2416 73401f a5652f cc8d4b ebbd7c ffe2ae", "wood", 0.09);
  const CREAM = M("7a6055 9c7f66 cdb694 efe0bc fff8e4 ffffff", "paper", 0.05);
  const ORANGE = M("5a1e0a 8a3a12 c85a14 f08a24 ffb648 ffe29a");

  const TENT = M("2a0630 4a0e4a 781a60 a82a70 d04a84 f07aa0 ffc0d0", "stone", 0.09);
  const CUP = M("8a4a70 c88aa0 f0c4cc ffe8e4 ffffff");

  function scene(f) {
    const ph = f * TAU / 48;
    const curl = 1 + 0.16 * Math.sin(ph);
    const sway = 0.14 * Math.sin(ph * 2);
    const L = 92, n = 92;
    const pts = [];
    let x = 17, y = 57;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const a = -1.5 + sway * s + 1.5 * s * curl + 6.2 * s * s * s * curl;
      pts.push({ x, y, a, s, r: 9 * (1 - s) + 1.6 });
      x += Math.cos(a) * L / n * 0.98;
      y += Math.sin(a) * L / n * 0.98;
    }
    cached("foot", () => part(() => {
      ell(18, 58, 13.2, 4.8, TENT, { b: -0.14 });
      ell(16, 56.8, 8, 2, TENT, { b: 0.02 });
    }));
    part(() => {
      for (let i = 0; i < n;) {
        const j = Math.min(n, i + (i < 52 ? 7 : 4)), p = pts[i], q = pts[j];
        seg(p.x, p.y, q.x, q.y, p.r, q.r, TENT, { z: 1 });
        i = j;
      }
      // 背の斑点と艶
      for (let i = 4; i < n - 6; i += 5) {
        const p = pts[i], nx = Math.sin(p.a), ny = -Math.cos(p.a);
        ell(p.x + nx * p.r * 0.45, p.y + ny * p.r * 0.45, p.r * 0.2, p.r * 0.17, TENT, { v: i % 2 ? 0.3 : 0.82, on: 1 });
        ell(p.x + nx * p.r * 0.12 - 0.5, p.y + ny * p.r * 0.12 - 0.8, p.r * 0.09, p.r * 0.09, TENT, { v: 0.9, on: 1 });
        const q = pts[i + 4];
        line(p.x - p.r * 0.34, p.y - p.r * 0.46, q.x - q.r * 0.34, q.y - q.r * 0.46, p.r * 0.12, TENT, 0.86, { on: 1 });
      }
    }, 0.09);
    for (let k = 0, i = 7; i <= n - 2; k++, i += Math.round(pts[i].r * 0.9) + 2) {
      const p = pts[i];
      const pop = Math.max(0, Math.sin(ph * 3 - k * 0.7));
      const big = pop > 0.75;
      const r = Math.max(1.2, p.r * 0.4) + (big ? 0.8 : 0);
      const off = p.r * 0.6 + (big ? 1 : 0);
      const sx = p.x - Math.sin(p.a) * off, sy = p.y + Math.cos(p.a) * off;
      part(() => {
        ell(sx, sy, r, r, CUP);
        ell(sx, sy, r * 0.56, r * 0.56, CUP, { v: 0.3 });
        ell(sx + r * 0.08, sy + r * 0.1, r * 0.4, r * 0.4, TENT, { v: 0.5 });
        if (r > 1.6) ell(sx - r * 0.45, sy - r * 0.5, r * 0.2, r * 0.2, WHITE, { v: 1 });
      }, 0.08);
      if (big && r > 2.4) glint(sx - Math.sin(p.a) * (r + 1.6), sy + Math.cos(p.a) * (r + 1.6), "ffc0d0");
    }
    // あぶく
    for (const [bx, by, o] of [[55, 56, 0], [9, 26, 16], [59, 40, 32]]) {
      const t = ((f + o) % 24) / 24;
      const yy = by - t * 14, xx = bx + Math.sin(t * TAU) * 2;
      part(() => {
        shape(xx - 2.6, yy - 2.6, xx + 2.6, yy + 2.6, BLUE, (lx, ly) => {
          const d = Math.hypot(lx - xx, ly - yy);
          return d > 2.5 ? -99 : d > 1.6 ? 0.66 - (ly - yy) * 0.06 : 0.86 + (lx - xx + ly - yy) * 0.05;
        });
        ell(xx - 0.9, yy - 0.9, 0.7, 0.6, WHITE, { v: 1 });
      }, 0);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    clip = null;
    xf();
    scene(f);
    finish();
    return canvas;
  };
})();
return suction_tentacle_hi;
},
function(){
const sack_race_hi = (() => {
  // 麻袋の跳びくらべ　12fps・48コマ
  const S = 74, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NP), scratch = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP), ZB = new Float32Array(NP);
  const PI = new Int32Array(NP), RI = new Int32Array(NP);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const MAT = [null], TEX = {}, CACHE = {}, post = [];
  let tgt = fb, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, bx0, by0, bx1, by1, clip = null, DEPTH = 0;

  function rgb(h) { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感の下地（木目・織り目・石肌・金属の筋・毛並み・紙）
  function texture(name) {
    if (TEX[name]) return TEX[name];
    const t = new Float32Array(65536);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        let v;
        if (name === "wood" || name === "woodv") {
          const a = name === "wood" ? x : y, b = name === "wood" ? y : x;
          v = Math.sin(vn(a * 0.035, b * 0.2) * 17 + vn(a * 0.012, b * 0.06) * 9) * 0.6 + (vn(a * 0.12, b * 0.8) - 0.5);
        } else if (name === "weave") {
          v = ((((x >> 1) + (y >> 1)) & 1) ? 0.55 : -0.45) + (h2(x, y) - 0.5) * 0.6;
        } else if (name === "stone") {
          const k = h2(x, y);
          v = (vn(x * 0.09, y * 0.09) - 0.5) * 1.6 + (vn(x * 0.31, y * 0.31) - 0.5) + (k > 0.95 ? -1 : k < 0.04 ? 0.8 : 0);
        } else if (name === "brush") {
          v = (vn(x * 0.05, y * 0.85) - 0.5) * 1.6;
        } else if (name === "fur") {
          v = (vn((x + y) * 0.55, (x - y) * 0.14) - 0.5) * 2.2;
        } else {
          v = (h2(x, y) - 0.5) * 0.7 + (vn(x * 0.07, y * 0.07) - 0.5) * 0.8;
        }
        t[(y << 8) | x] = v;
      }
    }
    TEX[name] = t;
    return t;
  }
  // 素材：暗→明の色並びと質感
  function M(cols, tex, amp) {
    const c = cols.split(" ").map(rgb), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = (i / 31) * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      r[i] = pack(Math.round(c[k][0] + (c[k + 1][0] - c[k][0]) * t), Math.round(c[k][1] + (c[k + 1][1] - c[k][1]) * t), Math.round(c[k][2] + (c[k + 1][2] - c[k][2]) * t));
    }
    MAT.push({ r, tex: tex || null, amp: amp || 0 });
    return MAT.length - 1;
  }
  function ink(c) { return pack((14 + (c & 255) * 0.3) | 0, (8 + ((c >> 8) & 255) * 0.24) | 0, (22 + ((c >> 16) & 255) * 0.3) | 0); }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0; }

  // fn は明るさを返す（-99 で描かない）。素材 0 は描いた面の明暗だけを足し引きする
  function shape(x0, y0, x1, y1, m, fn, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor((a + OFF + 0.5) * Z) - 1), xb = Math.min(size - 3, Math.ceil((c + OFF + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + OFF + 0.5) * Z) - 1), yb = Math.min(size - 3, Math.ceil((d + OFF + 0.5) * Z));
    const mt = m ? MAT[m] : null, tex = mt && mt.tex ? texture(mt.tex) : null, amp = mt ? mt.amp : 0;
    const on = o && o.on, z = o && o.z;
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5) / Z - 0.5 - OFF - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5) / Z - 0.5 - OFF - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        let v = fn(lx, ly);
        if (v < -9) continue;
        if (clip && (lx - clip[0]) * (lx - clip[0]) + (ly - clip[1]) * (ly - clip[1]) > clip[2] * clip[2]) continue;
        const i = py * size + px;
        if (!m) { if (LM[i]) LV[i] += v; continue; }
        if (on && !LM[i]) continue;
        if (z) { if (LM[i] && ZB[i] > DEPTH) continue; ZB[i] = DEPTH; }
        if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
        LM[i] = m; LV[i] = v;
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  function light(nx, ny, nz) { return 0.22 + 0.72 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 傾きのない楕円と丸棒は専用の塗りで速くする
  function plot(px, py, lx, ly, v, m, tex, amp) {
    const i = py * size + px;
    if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
    LM[i] = m; LV[i] = v;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function first(c) { return Math.max(2, Math.ceil((c + OFF + 0.5) * Z - 0.5)); }
  function last(c) { return Math.min(size - 3, Math.floor((c + OFF + 0.5) * Z - 0.5)); }
  // 球の陰影
  function ell(cx, cy, rx, ry, m, o) {
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on;
      for (let py = first(cy - ry + TY), yb = last(cy + ry + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY, ny = (ly - cy) / ry, s = 1 - ny * ny;
        if (s < 0) continue;
        const half = rx * Math.sqrt(s);
        for (let px = first(cx - half + TX), xb = last(cx + half + TX); px <= xb; px++) {
          if (on && !LM[py * size + px]) continue;
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX, nx = (lx - cx) / rx, nz = s - nx * nx;
          plot(px, py, lx, ly, flat !== null ? flat : light(nx, ny, Math.sqrt(nz > 0 ? nz : 0)) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return -99;
      return flat !== null ? flat : light(nx, ny, Math.sqrt(1 - d)) + bias;
    }, o);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on, z = o && o.z;
      const xa = first(Math.min(x0, x1) - R + TX), xb = last(Math.max(x0, x1) + R + TX);
      for (let py = first(Math.min(y0, y1) - R + TY), yb = last(Math.max(y0, y1) + R + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        for (let px = xa; px <= xb; px++) {
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX;
          let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = qx * qx + qy * qy;
          if (d2 > r * r) continue;
          const i = py * size + px;
          if (on && !LM[i]) continue;
          const nz = Math.sqrt(1 - d2 / (r * r));
          if (z) { if (LM[i] && ZB[i] > nz * r) continue; ZB[i] = nz * r; }
          plot(px, py, lx, ly, flat !== null ? flat : light(qx / r, qy / r, nz) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return -99;
      const nz = Math.sqrt(1 - d2 / (r * r));
      DEPTH = nz * r;
      return flat !== null ? flat : light(px / r, py / r, nz) + bias;
    }, o);
  }
  function line(x0, y0, x1, y1, w, m, v, o) { seg(x0, y0, x1, y1, w / 2, w / 2, m, { v, on: o && o.on }); }
  // 角丸の板（ふちに面取りの光と影）
  function box(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh;
    r = Math.min(r, hw, hh);
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.16;
    const bev = o && o.bev !== undefined ? o.bev : 1.1;
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      const ex = qx > 0 ? qx : 0, ey = qy > 0 ? qy : 0;
      const d = Math.sqrt(ex * ex + ey * ey) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return -99;
      let v = v0 + gx * (ax / w) + gy * (ay / h);
      if (bev && d > -bev) {
        const nx = qx > qy ? (ax < 0 ? -1 : 1) : 0, ny = qx > qy ? 0 : (ay < 0 ? -1 : 1);
        v += (1 + d / bev) * (-0.3 * nx - 0.38 * ny);
      }
      return v;
    }, o);
  }
  // 平らな塗り
  function rect(x, y, w, h, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, m, (lx, ly) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? v : -99), o);
  }
  // 円柱
  function cyl(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh, bias = (o && o.b) || 0;
    r = Math.min(r, hw, hh);
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      if (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r) return -99;
      if (Math.abs(ax) > hw || Math.abs(ay) > hh) return -99;
      const n = (ax / hw) * 0.96;
      return light(n, 0, Math.sqrt(1 - n * n)) + bias - (ay / h) * 0.08;
    }, o);
  }
  function poly(p, m, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.18;
    const w = c - a || 1, h = d - b || 1;
    const xs = [];
    if (m && !SA && CA === 1 && !clip && !(o && o.on)) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null;
      const ya = Math.max(2, Math.ceil((b + TY + OFF + 0.5) * Z - 0.5)), yb = Math.min(size - 3, Math.floor((d + TY + OFF + 0.5) * Z - 0.5));
      for (let py = ya; py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
        xs.sort((q, r) => q - r);
        const base = v0 + gy * ((ly - b) / h - 0.5), tr = (((ly * Z) | 0) & 255) << 8;
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const xa = Math.max(2, Math.ceil((xs[k] + TX + OFF + 0.5) * Z - 0.5)), xb = Math.min(size - 3, Math.floor((xs[k + 1] + TX + OFF + 0.5) * Z - 0.5));
          if (xb < xa) continue;
          if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (py < by0) by0 = py; if (py > by1) by1 = py;
          for (let px = xa; px <= xb; px++) {
            const lx = (px + 0.5) / Z - 0.5 - OFF - TX, i = py * size + px;
            let v = base + gx * ((lx - a) / w - 0.5);
            if (tex) v += tex[tr | (((lx * Z) | 0) & 255)] * mt.amp;
            LM[i] = m; LV[i] = v;
          }
        }
      }
      return;
    }
    let row = NaN;
    shape(a, b, c, d, m, (lx, ly) => {
      if (ly !== row) {
        row = ly; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (lx < xs[i]) inside = !inside;
      return inside ? v0 + gx * ((lx - a) / w - 0.5) + gy * ((ly - b) / h - 0.5) : -99;
    }, o);
  }
  // 一塊を描き、縁の光と影を付けて下の絵との境目に線を入れる
  function part(fn, bev, ol) {
    if (bev === undefined) bev = 0.11;
    bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < 0) return;
    if (ol !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * size + x;
          if (!LM[i] && tgt[i] && (LM[i - 1] || LM[i + 1] || LM[i - size] || LM[i + size])) tgt[i] = ink(tgt[i]);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * size + x, m = LM[i];
        if (!m) continue;
        let v = LV[i];
        if (bev) {
          if (!LM[i - size - 1] || !LM[i - 2 * size - 1]) v += bev;
          else if (!LM[i + size + 1] || !LM[i + 2 * size + 1]) v -= bev;
        }
        const k = ((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.04) * 31 + 0.5) | 0;
        tgt[i] = MAT[m].r[k < 0 ? 0 : k > 31 ? 31 : k];
      }
    }
    for (let y = by0; y <= by1; y++) LM.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 一度だけ描いて使い回す層。dx,dy は移動量、cl は表示範囲 [x0,y0,x1,y1]
  function cached(id, fn, dx, dy, cl) {
    let c = CACHE[id];
    if (!c) {
      const save = tgt, st = [CA, SA, OX, OY, TX, TY], sc = clip, buf = new Uint32Array(NP);
      tgt = buf; clip = null; xf();
      fn();
      tgt = save; clip = sc;
      [CA, SA, OX, OY, TX, TY] = st;
      let n = 0, r = 0;
      for (let i = size; i < NP - size; i++) {
        if (buf[i]) PI[n++] = i;
        else if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) RI[r++] = i;
      }
      const col = new Uint32Array(n);
      for (let k = 0; k < n; k++) col[k] = buf[PI[k]];
      c = CACHE[id] = { pi: PI.slice(0, n), col, ring: RI.slice(0, r) };
    }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    let xa = 1, ya = 1, xb = size - 2, yb = size - 2;
    if (cl) {
      xa = Math.max(1, Math.round((cl[0] + OFF) * Z)); ya = Math.max(1, Math.round((cl[1] + OFF) * Z));
      xb = Math.min(size - 2, Math.round((cl[2] + OFF) * Z) - 1); yb = Math.min(size - 2, Math.round((cl[3] + OFF) * Z) - 1);
    }
    for (let k = 0; k < c.ring.length; k++) {
      const i = c.ring[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x < xa || x > xb || y < ya || y > yb) continue;
      const j = y * size + x;
      if (tgt[j]) tgt[j] = ink(tgt[j]);
    }
    for (let k = 0; k < c.pi.length; k++) {
      const i = c.pi[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x >= xa && x <= xb && y >= ya && y <= yb) tgt[y * size + x] = c.col[k];
    }
  }
  // fn で描いた絵をまとめて回転（支点 ox,oy）して重ねる
  function spin(a, ox, oy, tx, ty, fn) {
    const save = tgt;
    scratch.fill(0); tgt = scratch;
    fn();
    tgt = save;
    const cx = (ox + OFF + 0.5) * Z, cy = (oy + OFF + 0.5) * Z, px = Math.round(tx * Z), py = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const dx = x + 0.5 - cx - px, dy = y + 0.5 - cy - py;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) tgt[y * size + x] = c;
      }
    }
  }
  // 描き終えた層の色を条件つきで光に寄せる
  function glow(test, col, k) {
    const c = rgb(col);
    for (let i = 0; i < NP; i++) {
      const p = tgt[i];
      if (!p || !test(((i % size) + 0.5) / Z - 0.5 - OFF, (((i / size) | 0) + 0.5) / Z - 0.5 - OFF)) continue;
      const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
      tgt[i] = pack((r + (c[0] - r) * k) | 0, (g + (c[1] - g) * k) | 0, (b + (c[2] - b) * k) | 0);
    }
  }
  // 輪郭の外に置くきらめきと粒
  function sparkle(x, y, r, c1, c2) { post.push([0, x, y, r, hex(c1), hex(c2 || "ffffff")]); }
  function glint(x, y, c, n) { post.push([1, x, y, n || 2, hex(c)]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      const x = Math.round((q[1] + OFF + 0.5) * Z), y = Math.round((q[2] + OFF + 0.5) * Z);
      if (q[0]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i - 1, y + j - 1, q[4]);
        continue;
      }
      const L = Math.round(q[3] * Z);
      for (let k = 1; k <= L; k++) {
        const c = k > L * 0.55 ? q[4] : q[5];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? q[4] : q[5]);
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通素材
  const WHITE = M("5a5f78 8b93ad bcc4d8 e2e8f4 ffffff");
  const STEEL = M("1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 f4f8ff", "brush", 0.05);
  const DARK = M("0c0812 1b1226 251728 3b3e58 5a5f78 8b93ad");
  const GOLD = M("4a2406 8a5212 cf8d1e ffcb3d fff09a ffffff", "brush", 0.04);
  const RED = M("35061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ae");
  const BLUE = M("0f1640 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff");
  const GREEN = M("0a2420 16442e 23703c 3aa34a 74cc55 cdee8e");
  const WOOD = M("2e140e 4a2416 73401f a5652f cc8d4b ebbd7c ffe2ae", "wood", 0.09);
  const CREAM = M("7a6055 9c7f66 cdb694 efe0bc fff8e4 ffffff", "paper", 0.05);
  const ORANGE = M("5a1e0a 8a3a12 c85a14 f08a24 ffb648 ffe29a");

  const SACK = M("4a2a16 73401f 99683a bc8c52 d8ae72 f0d29c", "weave", 0.11);
  const SKIN = M("6a3030 a8584a d98a64 f4b78a ffd9b0 ffeed8");
  const HAIR = M("12080c 2a1410 4a2416 73401f a5652f cc8d4b", "fur", 0.1);
  const SOIL = M("06201c 16442e 23703c 3aa34a 74cc55 cdee8e", "stone", 0.1);

  function runner(f) {
    const t = (f % 12) / 12;
    const hop = Math.round(6 * Math.sin(t * Math.PI));
    const land = f % 12 === 0 || f % 12 === 1 || f % 12 === 11;
    const squash = land ? 3 : 0;
    xf(0.07 + 0.08 * Math.cos(t * TAU), 34, 55, 0, -hop + squash);
    const top = 33;
    part(() => {
      box(27, 27, 16, 12, 4, RED, { v: 0.6, gx: -0.3 });
      box(27, 32, 16, 2.2, 0.4, WHITE, { v: 0.84, gx: -0.2 });
    });
    const w = squash ? 2 : 0;
    part(() => {
      poly([[23, top + 2], [46, top + 2], [48 + w, 45], [47 + w, 56 - squash], [40, 57 - squash], [35, 54 - squash], [30, 57 - squash], [22 - w, 56 - squash], [21 - w, 45]], SACK, { v: 0.62, gx: -0.2 });
      poly([[23, top + 2], [30, top + 2], [28, 55 - squash], [22 - w, 55 - squash], [21 - w, 45]], SACK, { v: 0.74 });
      poly([[41, top + 2], [46, top + 2], [48 + w, 45], [47 + w, 55 - squash], [41, 55 - squash]], SACK, { v: 0.44 });
      ell(27, 56 - squash, 5, 3, SACK, { b: -0.02 }); ell(43, 56 - squash, 5, 3, SACK, { b: -0.14 });
      if (squash) {
        for (const [a, b, c, d] of [[24, 47, 31, 49], [31, 49, 37, 46], [37, 46, 46, 49], [25, 51, 32, 53], [39, 52, 45, 50]]) {
          line(a, b, c, d, 0.8, SACK, 0.28, { on: 1 });
          line(a, b - 0.9, c, d - 0.9, 0.6, SACK, 0.86, { on: 1 });
        }
      } else {
        line(33, 46, 32, 53, 0.8, SACK, 0.34, { on: 1 }); line(38, 44, 40, 52, 0.8, SACK, 0.34, { on: 1 });
        line(31.9, 46, 30.9, 53, 0.5, SACK, 0.82, { on: 1 }); line(36.9, 44, 38.9, 52, 0.5, SACK, 0.82, { on: 1 });
      }
      for (let y = top + 4; y < 53 - squash; y += 2) line(44.6, y, 45, y + 1, 0.4, CREAM, 0.6, { on: 1 });
    });
    part(() => {
      box(32, 42, 8, 7, 0.8, BLUE, { v: 0.56, gx: -0.2 });
      box(33, 43, 2.4, 2, 0.4, BLUE, { v: 0.8, bev: 0 });
      for (const [x, y] of [[31, 43], [31, 47], [40, 43], [40, 47]]) line(x, y, x + 0.8, y + 0.8, 0.5, CREAM, 0.94);
    });
    part(() => {
      seg(22, top + 2, 47, top + 2, 2.3, 2.3, SACK, { b: 0.1 });
      for (let x = 24; x < 46; x += 3) line(x, top + 0.6, x + 1.2, top + 3.4, 0.5, SACK, 0.3, { on: 1 });
    });
    // 頭
    const flop = 2 * Math.cos(t * TAU);
    part(() => ell(36, 18, 11.6, 11.1, SKIN, { b: 0.1 }));
    part(() => {
      ell(34, 12, 12.6, 7.6, HAIR);
      poly([[22, 12], [28, 12], [26, 24 + flop], [22, 21 + flop]], HAIR, { v: 0.45 });
      poly([[30, 14], [34, 19], [36, 14], [41, 18], [43, 13]], HAIR, { v: 0.5 });
      for (const [a, b, c, d] of [[26, 9, 33, 6], [30, 11, 40, 9], [34, 13, 34.6, 17]]) line(a, b, c, d, 0.7, HAIR, 0.86, { on: 1 });
    });
    part(() => {
      box(23.6, 11.8, 23.4, 2.4, 1, BLUE, { v: 0.66 });
      seg(24, 13, 17, 12 + flop, 1.3, 1.8, BLUE, { b: 0.04 });
      seg(24, 13.6, 19, 16 + flop, 1.1, 1.5, BLUE, { b: -0.08 });
      ell(24, 13.2, 1.7, 1.7, BLUE, { b: 0.1 });
    });
    part(() => {
      for (const x of [35.5, 43.5]) {
        if (land) { line(x - 1.2, 19.8, x + 0.8, 21, 0.8, DARK, 0.18); line(x + 0.8, 21, x - 1.2, 22.2, 0.8, DARK, 0.18); }
        else {
          ell(x, 20.4, 1.25, 2.1, DARK, { v: 0.12 });
          ell(x - 0.4, 19.4, 0.55, 0.6, WHITE, { v: 1 });
        }
      }
      ell(33, 23.8, 1.9, 1.2, RED, { v: 0.86 }); ell(45.6, 23.8, 1.4, 1.2, RED, { v: 0.86 });
    }, 0);
    part(() => {
      box(38, 24, 5, land ? 2 : 4, 1.4, RED, { v: 0.2, bev: 0 });
      if (!land) ell(40.5, 26.8, 1.6, 1, RED, { v: 0.7 });
    });
    part(() => { seg(29, 31, 25, 34, 2.9, 2.4, RED, { b: -0.02 }); ell(25, 35, 2.9, 2.7, SKIN, { b: 0.06 }); });
    part(() => { seg(41, 31, 46, 34, 2.9, 2.4, RED, { b: -0.05 }); ell(46, 35, 2.9, 2.7, SKIN, { b: 0.02 }); line(44.6, 35.4, 47.6, 35.8, 0.4, SKIN, 0.4, { on: 1 }); });
    xf();
  }

  function scene(f) {
    const t = (f % 12) / 12;
    const hop = Math.round(6 * Math.sin(t * Math.PI));
    part(() => {
      box(5, 59, 58, 3.4, 1.4, SOIL, { v: 0.56 });
      line(6, 59, 62, 59, 0.7, SOIL, 0.86);
    });
    part(() => {
      for (let k = 0; k < 4; k++) {
        const x = 9 + (((k * 12 - f) % 48) + 48) % 48;
        rect(x, 61, 4, 1.1, SOIL, 0.24);
        seg(x + 2, 59.4, x + 1, 57.8, 0.5, 0.2, SOIL, { v: 0.74 });
      }
    }, 0, 0);
    if (hop > 3) part(() => ell(35, 59.4, 12 - hop * 0.4, 1.6, SOIL, { v: 0.18 }), 0, 0);
    cached("run" + (f % 12), () => runner(f % 12));
    // 土煙
    if (f % 12 < 5) {
      const s = f % 12;
      for (const [bx, by, d] of [[18, 56, -1], [14, 58, -1], [50, 56, 1], [54, 58, 1]]) {
        const x = bx + d * s * 1.2, y = by - s * 0.8;
        part(() => {
          ell(x, y, 3.6 - s * 0.55, 3 - s * 0.45, CREAM, { b: 0.02 });
          ell(x - d * 2.2, y + 0.8, 2.2 - s * 0.38, 1.8 - s * 0.3, CREAM, { b: -0.04 });
        });
      }
    }
    if (hop > 4) for (let k = 0; k < 3; k++) part(() => seg(7, 26.5 + k * 9, 15 - k, 26.5 + k * 9, 0.3, 0.7, WHITE, { v: 0.9 }), 0.05);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    clip = null;
    xf();
    scene(f);
    finish();
    return canvas;
  };
})();
return sack_race_hi;
},
function(){
const sofa_bed_hi = (() => {
  // 変身ソファベッド　12fps・48コマ
  const S = 72, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NP), scratch = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP), ZB = new Float32Array(NP);
  const PI = new Int32Array(NP), RI = new Int32Array(NP);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const MAT = [null], TEX = {}, CACHE = {}, post = [];
  let tgt = fb, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, bx0, by0, bx1, by1, clip = null, DEPTH = 0;

  function rgb(h) { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感の下地（木目・織り目・石肌・金属の筋・毛並み・紙）
  function texture(name) {
    if (TEX[name]) return TEX[name];
    const t = new Float32Array(65536);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        let v;
        if (name === "wood" || name === "woodv") {
          const a = name === "wood" ? x : y, b = name === "wood" ? y : x;
          v = Math.sin(vn(a * 0.035, b * 0.2) * 17 + vn(a * 0.012, b * 0.06) * 9) * 0.6 + (vn(a * 0.12, b * 0.8) - 0.5);
        } else if (name === "weave") {
          v = ((((x >> 1) + (y >> 1)) & 1) ? 0.55 : -0.45) + (h2(x, y) - 0.5) * 0.6;
        } else if (name === "stone") {
          const k = h2(x, y);
          v = (vn(x * 0.09, y * 0.09) - 0.5) * 1.6 + (vn(x * 0.31, y * 0.31) - 0.5) + (k > 0.95 ? -1 : k < 0.04 ? 0.8 : 0);
        } else if (name === "brush") {
          v = (vn(x * 0.05, y * 0.85) - 0.5) * 1.6;
        } else if (name === "fur") {
          v = (vn((x + y) * 0.55, (x - y) * 0.14) - 0.5) * 2.2;
        } else {
          v = (h2(x, y) - 0.5) * 0.7 + (vn(x * 0.07, y * 0.07) - 0.5) * 0.8;
        }
        t[(y << 8) | x] = v;
      }
    }
    TEX[name] = t;
    return t;
  }
  // 素材：暗→明の色並びと質感
  function M(cols, tex, amp) {
    const c = cols.split(" ").map(rgb), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = (i / 31) * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      r[i] = pack(Math.round(c[k][0] + (c[k + 1][0] - c[k][0]) * t), Math.round(c[k][1] + (c[k + 1][1] - c[k][1]) * t), Math.round(c[k][2] + (c[k + 1][2] - c[k][2]) * t));
    }
    MAT.push({ r, tex: tex || null, amp: amp || 0 });
    return MAT.length - 1;
  }
  function ink(c) { return pack((14 + (c & 255) * 0.3) | 0, (8 + ((c >> 8) & 255) * 0.24) | 0, (22 + ((c >> 16) & 255) * 0.3) | 0); }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0; }

  // fn は明るさを返す（-99 で描かない）。素材 0 は描いた面の明暗だけを足し引きする
  function shape(x0, y0, x1, y1, m, fn, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor((a + OFF + 0.5) * Z) - 1), xb = Math.min(size - 3, Math.ceil((c + OFF + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + OFF + 0.5) * Z) - 1), yb = Math.min(size - 3, Math.ceil((d + OFF + 0.5) * Z));
    const mt = m ? MAT[m] : null, tex = mt && mt.tex ? texture(mt.tex) : null, amp = mt ? mt.amp : 0;
    const on = o && o.on, z = o && o.z;
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5) / Z - 0.5 - OFF - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5) / Z - 0.5 - OFF - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        let v = fn(lx, ly);
        if (v < -9) continue;
        if (clip && (lx - clip[0]) * (lx - clip[0]) + (ly - clip[1]) * (ly - clip[1]) > clip[2] * clip[2]) continue;
        const i = py * size + px;
        if (!m) { if (LM[i]) LV[i] += v; continue; }
        if (on && !LM[i]) continue;
        if (z) { if (LM[i] && ZB[i] > DEPTH) continue; ZB[i] = DEPTH; }
        if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
        LM[i] = m; LV[i] = v;
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  function light(nx, ny, nz) { return 0.22 + 0.72 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 傾きのない楕円と丸棒は専用の塗りで速くする
  function plot(px, py, lx, ly, v, m, tex, amp) {
    const i = py * size + px;
    if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
    LM[i] = m; LV[i] = v;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function first(c) { return Math.max(2, Math.ceil((c + OFF + 0.5) * Z - 0.5)); }
  function last(c) { return Math.min(size - 3, Math.floor((c + OFF + 0.5) * Z - 0.5)); }
  // 球の陰影
  function ell(cx, cy, rx, ry, m, o) {
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on;
      for (let py = first(cy - ry + TY), yb = last(cy + ry + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY, ny = (ly - cy) / ry, s = 1 - ny * ny;
        if (s < 0) continue;
        const half = rx * Math.sqrt(s);
        for (let px = first(cx - half + TX), xb = last(cx + half + TX); px <= xb; px++) {
          if (on && !LM[py * size + px]) continue;
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX, nx = (lx - cx) / rx, nz = s - nx * nx;
          plot(px, py, lx, ly, flat !== null ? flat : light(nx, ny, Math.sqrt(nz > 0 ? nz : 0)) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return -99;
      return flat !== null ? flat : light(nx, ny, Math.sqrt(1 - d)) + bias;
    }, o);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on, z = o && o.z;
      const xa = first(Math.min(x0, x1) - R + TX), xb = last(Math.max(x0, x1) + R + TX);
      for (let py = first(Math.min(y0, y1) - R + TY), yb = last(Math.max(y0, y1) + R + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        for (let px = xa; px <= xb; px++) {
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX;
          let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = qx * qx + qy * qy;
          if (d2 > r * r) continue;
          const i = py * size + px;
          if (on && !LM[i]) continue;
          const nz = Math.sqrt(1 - d2 / (r * r));
          if (z) { if (LM[i] && ZB[i] > nz * r) continue; ZB[i] = nz * r; }
          plot(px, py, lx, ly, flat !== null ? flat : light(qx / r, qy / r, nz) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return -99;
      const nz = Math.sqrt(1 - d2 / (r * r));
      DEPTH = nz * r;
      return flat !== null ? flat : light(px / r, py / r, nz) + bias;
    }, o);
  }
  function line(x0, y0, x1, y1, w, m, v, o) { seg(x0, y0, x1, y1, w / 2, w / 2, m, { v, on: o && o.on }); }
  // 角丸の板（ふちに面取りの光と影）
  function box(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh;
    r = Math.min(r, hw, hh);
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.16;
    const bev = o && o.bev !== undefined ? o.bev : 1.1;
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      const ex = qx > 0 ? qx : 0, ey = qy > 0 ? qy : 0;
      const d = Math.sqrt(ex * ex + ey * ey) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return -99;
      let v = v0 + gx * (ax / w) + gy * (ay / h);
      if (bev && d > -bev) {
        const nx = qx > qy ? (ax < 0 ? -1 : 1) : 0, ny = qx > qy ? 0 : (ay < 0 ? -1 : 1);
        v += (1 + d / bev) * (-0.3 * nx - 0.38 * ny);
      }
      return v;
    }, o);
  }
  // 平らな塗り
  function rect(x, y, w, h, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, m, (lx, ly) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? v : -99), o);
  }
  // 円柱
  function cyl(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh, bias = (o && o.b) || 0;
    r = Math.min(r, hw, hh);
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      if (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r) return -99;
      if (Math.abs(ax) > hw || Math.abs(ay) > hh) return -99;
      const n = (ax / hw) * 0.96;
      return light(n, 0, Math.sqrt(1 - n * n)) + bias - (ay / h) * 0.08;
    }, o);
  }
  function poly(p, m, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.18;
    const w = c - a || 1, h = d - b || 1;
    const xs = [];
    if (m && !SA && CA === 1 && !clip && !(o && o.on)) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null;
      const ya = Math.max(2, Math.ceil((b + TY + OFF + 0.5) * Z - 0.5)), yb = Math.min(size - 3, Math.floor((d + TY + OFF + 0.5) * Z - 0.5));
      for (let py = ya; py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
        xs.sort((q, r) => q - r);
        const base = v0 + gy * ((ly - b) / h - 0.5), tr = (((ly * Z) | 0) & 255) << 8;
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const xa = Math.max(2, Math.ceil((xs[k] + TX + OFF + 0.5) * Z - 0.5)), xb = Math.min(size - 3, Math.floor((xs[k + 1] + TX + OFF + 0.5) * Z - 0.5));
          if (xb < xa) continue;
          if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (py < by0) by0 = py; if (py > by1) by1 = py;
          for (let px = xa; px <= xb; px++) {
            const lx = (px + 0.5) / Z - 0.5 - OFF - TX, i = py * size + px;
            let v = base + gx * ((lx - a) / w - 0.5);
            if (tex) v += tex[tr | (((lx * Z) | 0) & 255)] * mt.amp;
            LM[i] = m; LV[i] = v;
          }
        }
      }
      return;
    }
    let row = NaN;
    shape(a, b, c, d, m, (lx, ly) => {
      if (ly !== row) {
        row = ly; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (lx < xs[i]) inside = !inside;
      return inside ? v0 + gx * ((lx - a) / w - 0.5) + gy * ((ly - b) / h - 0.5) : -99;
    }, o);
  }
  // 一塊を描き、縁の光と影を付けて下の絵との境目に線を入れる
  function part(fn, bev, ol) {
    if (bev === undefined) bev = 0.11;
    bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < 0) return;
    if (ol !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * size + x;
          if (!LM[i] && tgt[i] && (LM[i - 1] || LM[i + 1] || LM[i - size] || LM[i + size])) tgt[i] = ink(tgt[i]);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * size + x, m = LM[i];
        if (!m) continue;
        let v = LV[i];
        if (bev) {
          if (!LM[i - size - 1] || !LM[i - 2 * size - 1]) v += bev;
          else if (!LM[i + size + 1] || !LM[i + 2 * size + 1]) v -= bev;
        }
        const k = ((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.04) * 31 + 0.5) | 0;
        tgt[i] = MAT[m].r[k < 0 ? 0 : k > 31 ? 31 : k];
      }
    }
    for (let y = by0; y <= by1; y++) LM.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 一度だけ描いて使い回す層。dx,dy は移動量、cl は表示範囲 [x0,y0,x1,y1]
  function cached(id, fn, dx, dy, cl) {
    let c = CACHE[id];
    if (!c) {
      const save = tgt, st = [CA, SA, OX, OY, TX, TY], sc = clip, buf = new Uint32Array(NP);
      tgt = buf; clip = null; xf();
      fn();
      tgt = save; clip = sc;
      [CA, SA, OX, OY, TX, TY] = st;
      let n = 0, r = 0;
      for (let i = size; i < NP - size; i++) {
        if (buf[i]) PI[n++] = i;
        else if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) RI[r++] = i;
      }
      const col = new Uint32Array(n);
      for (let k = 0; k < n; k++) col[k] = buf[PI[k]];
      c = CACHE[id] = { pi: PI.slice(0, n), col, ring: RI.slice(0, r) };
    }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    let xa = 1, ya = 1, xb = size - 2, yb = size - 2;
    if (cl) {
      xa = Math.max(1, Math.round((cl[0] + OFF) * Z)); ya = Math.max(1, Math.round((cl[1] + OFF) * Z));
      xb = Math.min(size - 2, Math.round((cl[2] + OFF) * Z) - 1); yb = Math.min(size - 2, Math.round((cl[3] + OFF) * Z) - 1);
    }
    for (let k = 0; k < c.ring.length; k++) {
      const i = c.ring[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x < xa || x > xb || y < ya || y > yb) continue;
      const j = y * size + x;
      if (tgt[j]) tgt[j] = ink(tgt[j]);
    }
    for (let k = 0; k < c.pi.length; k++) {
      const i = c.pi[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x >= xa && x <= xb && y >= ya && y <= yb) tgt[y * size + x] = c.col[k];
    }
  }
  // fn で描いた絵をまとめて回転（支点 ox,oy）して重ねる
  function spin(a, ox, oy, tx, ty, fn) {
    const save = tgt;
    scratch.fill(0); tgt = scratch;
    fn();
    tgt = save;
    const cx = (ox + OFF + 0.5) * Z, cy = (oy + OFF + 0.5) * Z, px = Math.round(tx * Z), py = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const dx = x + 0.5 - cx - px, dy = y + 0.5 - cy - py;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) tgt[y * size + x] = c;
      }
    }
  }
  // 描き終えた層の色を条件つきで光に寄せる
  function glow(test, col, k) {
    const c = rgb(col);
    for (let i = 0; i < NP; i++) {
      const p = tgt[i];
      if (!p || !test(((i % size) + 0.5) / Z - 0.5 - OFF, (((i / size) | 0) + 0.5) / Z - 0.5 - OFF)) continue;
      const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
      tgt[i] = pack((r + (c[0] - r) * k) | 0, (g + (c[1] - g) * k) | 0, (b + (c[2] - b) * k) | 0);
    }
  }
  // 輪郭の外に置くきらめきと粒
  function sparkle(x, y, r, c1, c2) { post.push([0, x, y, r, hex(c1), hex(c2 || "ffffff")]); }
  function glint(x, y, c, n) { post.push([1, x, y, n || 2, hex(c)]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      const x = Math.round((q[1] + OFF + 0.5) * Z), y = Math.round((q[2] + OFF + 0.5) * Z);
      if (q[0]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i - 1, y + j - 1, q[4]);
        continue;
      }
      const L = Math.round(q[3] * Z);
      for (let k = 1; k <= L; k++) {
        const c = k > L * 0.55 ? q[4] : q[5];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? q[4] : q[5]);
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通素材
  const WHITE = M("5a5f78 8b93ad bcc4d8 e2e8f4 ffffff");
  const STEEL = M("1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 f4f8ff", "brush", 0.05);
  const DARK = M("0c0812 1b1226 251728 3b3e58 5a5f78 8b93ad");
  const GOLD = M("4a2406 8a5212 cf8d1e ffcb3d fff09a ffffff", "brush", 0.04);
  const RED = M("35061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ae");
  const BLUE = M("0f1640 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff");
  const GREEN = M("0a2420 16442e 23703c 3aa34a 74cc55 cdee8e");
  const WOOD = M("2e140e 4a2416 73401f a5652f cc8d4b ebbd7c ffe2ae", "wood", 0.09);
  const CREAM = M("7a6055 9c7f66 cdb694 efe0bc fff8e4 ffffff", "paper", 0.05);
  const ORANGE = M("5a1e0a 8a3a12 c85a14 f08a24 ffb648 ffe29a");

  const FAB = M("0a2420 16442e 23703c 3aa34a 74cc55 b4e47a e4fab4", "weave", 0.07);
  const PILLOW = M("9c7f66 cdb694 efe0bc fff8e4 ffffff", "weave", 0.045);

  function back(p) {
    const top = Math.round(12 + 19 * p), inset = Math.round(3 * p);
    part(() => {
      for (const x of [10, 54]) poly([[x, 55], [x + 5, 55], [x + 4, 61], [x + 1, 61]], WOOD, { v: 0.52, gx: -0.4 });
    });
    part(() => {
      if (p < 0.55) {
        box(10 + inset, top, 48 - inset * 2, 44 - top, 6, FAB, { v: 0.52, bev: 2.4 });
        box(12 + inset, top + 2, 44 - inset * 2, 5, 2.4, FAB, { v: 0.68 });
        line(34, top + 7, 34, 42, 0.9, FAB, 0.28, { on: 1 });
        line(34.9, top + 7, 34.9, 42, 0.5, FAB, 0.74, { on: 1 });
        for (const x of [21, 46]) {
          for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) line(x, top + 10.5, x + dx, top + 10.5 + dy, 0.5, FAB, 0.36, { on: 1 });
          ell(x, top + 10.5, 1.3, 1.3, FAB, { b: -0.08 });
          ell(x - 0.4, top + 10.1, 0.45, 0.45, FAB, { v: 0.95 });
        }
      } else {
        poly([[11 + inset, top], [57 - inset, top], [60, 42], [8, 42]], FAB, { v: 0.68, gy: 0.2 });
        line(34, top, 34, 42, 0.8, FAB, 0.34, { on: 1 });
        line(13 + inset, top + 0.4, 55 - inset, top + 0.4, 0.8, FAB, 0.92);
        for (const x of [21, 46]) ell(x, (top + 42) / 2, 1.2, 0.8, FAB, { v: 0.38, on: 1 });
      }
    });
    // 座面と前面
    part(() => {
      poly([[9, 40], [59, 40], [62, 48], [6, 48]], FAB, { v: 0.7, gy: 0.14, gx: -0.14 });
      line(9, 40.3, 59, 40.3, 0.7, FAB, 0.92);
      line(34, 40.5, 34, 47, 0.8, FAB, 0.34, { on: 1 });
    });
    part(() => {
      box(6, 47, 57, 10, 3, FAB, { v: 0.54, gx: -0.14, bev: 1.6 });
      line(8, 48.2, 60, 48.2, 0.6, FAB, 0.82);
      box(6, 54, 57, 3.2, 1.4, FAB, { v: 0.34 });
      line(34, 49, 34, 55.4, 0.8, FAB, 0.22);
      line(8, 50.4, 60, 50.4, 0.35, FAB, 0.34);
    });
    // 起きた状態の肘掛け
    if (p < 0.55) {
      const h = Math.round(34 + 14 * p);
      for (const x of [4, 55]) {
        part(() => {
          box(x, h, 10, 57 - h, 4, FAB, { v: 0.52, gx: -0.24, bev: 1.8 });
          box(x + 1, h + 1, 8, 4.4, 2.2, FAB, { v: 0.72 });
          line(x + 7.4, h + 6, x + 7.4, 55, 0.7, FAB, 0.28);
        });
      }
      part(() => {
        const q = Math.round(8 * p);
        poly([[15, 31 + q], [27, 29 + q], [29, 41], [16, 43]], ORANGE, { v: 0.66, gx: -0.2, gy: -0.3 });
        line(17, 33 + q, 25, 32 + q, 0.7, ORANGE, 0.95);
        line(18, 40.6, 27, 39.4, 0.6, ORANGE, 0.3, { on: 1 });
        ell(22, 36.8 + q * 0.5, 2, 2, GOLD, { b: -0.04 });
        ell(22, 36.8 + q * 0.5, 0.8, 0.8, ORANGE, { v: 0.35 });
      });
    }
  }

  function scene(f) {
    let p;
    if (f < 10) p = 0;
    else if (f < 18) p = (f - 9) / 8;
    else if (f < 37) p = 1;
    else if (f < 45) p = 1 - (f - 36) / 8;
    else p = 0;
    cached("sofa" + Math.round(p * 8), () => back(p));
    // ぽんと現れる枕
    if (f >= 20 && f < 37) {
      const k = f - 20;
      const s = k < 2 ? 0.6 : k < 4 ? 1.18 : k > 14 ? 0.7 : 1;
      const lift = k < 4 ? 4 - k : 0;
      part(() => {
        box(21 - 9 * s, 35 - lift - 5 * s, 18 * s, 10 * s, 3.4, PILLOW, { v: 0.72, gx: -0.16, bev: 2.2 });
        line(21 - 6 * s, 38.6 - lift, 21 + 6 * s, 38.6 - lift, 1.4 * s, FAB, 0.82, { on: 1 });
        line(21 - 6 * s, 32 - lift, 21 + 2 * s, 32 - lift, 0.9, WHITE, 1, { on: 1 });
        for (const d of [-1, 1]) line(21 + d * 8 * s, 35 - lift - 4 * s, 21 + d * 5.6 * s, 35 - lift - 2 * s, 0.5, PILLOW, 0.4, { on: 1 });
      });
      if (k < 6) { sparkle(9, 27, k < 3 ? 2 : 1, "ffcb3d"); sparkle(34, 25, k < 3 ? 2 : 1, "ffcb3d"); }
      if (k > 4) {
        for (let j = 0; j < 2; j++) {
          const zx = 44 + j * 8, zy = 20 - j * 6 - ((f >> 2) % 3);
          part(() => {
            line(zx, zy, zx + 4.4, zy, 1.5, BLUE, 0.82);
            line(zx + 4.4, zy, zx, zy + 4.4, 1.5, BLUE, 0.74);
            line(zx, zy + 4.4, zx + 4.4, zy + 4.4, 1.5, BLUE, 0.66);
          }, 0.1);
        }
      }
    }
    if (p > 0 && p < 1) {
      const top = Math.round(12 + 19 * p);
      for (const x of [6, 60]) {
        const d = x < 34 ? 1 : -1;
        for (let k = 0; k < 5; k++) glint(x + d * k * 0.6, top - k, k < 2 ? "8b93ad" : "bcc4d8");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    clip = null;
    xf();
    scene(f);
    finish();
    return canvas;
  };
})();
return sofa_bed_hi;
},
function(){
const brown_sugar_milk_hi = (() => {
  // 黒糖しましまミルク　12fps・48コマ
  const S = 70, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NP), scratch = new Uint32Array(NP);
  const LM = new Uint8Array(NP), LV = new Float32Array(NP), ZB = new Float32Array(NP);
  const PI = new Int32Array(NP), RI = new Int32Array(NP);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const MAT = [null], TEX = {}, CACHE = {}, post = [];
  let tgt = fb, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, bx0, by0, bx1, by1, clip = null, DEPTH = 0;

  function rgb(h) { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感の下地（木目・織り目・石肌・金属の筋・毛並み・紙）
  function texture(name) {
    if (TEX[name]) return TEX[name];
    const t = new Float32Array(65536);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        let v;
        if (name === "wood" || name === "woodv") {
          const a = name === "wood" ? x : y, b = name === "wood" ? y : x;
          v = Math.sin(vn(a * 0.035, b * 0.2) * 17 + vn(a * 0.012, b * 0.06) * 9) * 0.6 + (vn(a * 0.12, b * 0.8) - 0.5);
        } else if (name === "weave") {
          v = ((((x >> 1) + (y >> 1)) & 1) ? 0.55 : -0.45) + (h2(x, y) - 0.5) * 0.6;
        } else if (name === "stone") {
          const k = h2(x, y);
          v = (vn(x * 0.09, y * 0.09) - 0.5) * 1.6 + (vn(x * 0.31, y * 0.31) - 0.5) + (k > 0.95 ? -1 : k < 0.04 ? 0.8 : 0);
        } else if (name === "brush") {
          v = (vn(x * 0.05, y * 0.85) - 0.5) * 1.6;
        } else if (name === "fur") {
          v = (vn((x + y) * 0.55, (x - y) * 0.14) - 0.5) * 2.2;
        } else {
          v = (h2(x, y) - 0.5) * 0.7 + (vn(x * 0.07, y * 0.07) - 0.5) * 0.8;
        }
        t[(y << 8) | x] = v;
      }
    }
    TEX[name] = t;
    return t;
  }
  // 素材：暗→明の色並びと質感
  function M(cols, tex, amp) {
    const c = cols.split(" ").map(rgb), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = (i / 31) * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      r[i] = pack(Math.round(c[k][0] + (c[k + 1][0] - c[k][0]) * t), Math.round(c[k][1] + (c[k + 1][1] - c[k][1]) * t), Math.round(c[k][2] + (c[k + 1][2] - c[k][2]) * t));
    }
    MAT.push({ r, tex: tex || null, amp: amp || 0 });
    return MAT.length - 1;
  }
  function ink(c) { return pack((14 + (c & 255) * 0.3) | 0, (8 + ((c >> 8) & 255) * 0.24) | 0, (22 + ((c >> 16) & 255) * 0.3) | 0); }
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0; }

  // fn は明るさを返す（-99 で描かない）。素材 0 は描いた面の明暗だけを足し引きする
  function shape(x0, y0, x1, y1, m, fn, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor((a + OFF + 0.5) * Z) - 1), xb = Math.min(size - 3, Math.ceil((c + OFF + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + OFF + 0.5) * Z) - 1), yb = Math.min(size - 3, Math.ceil((d + OFF + 0.5) * Z));
    const mt = m ? MAT[m] : null, tex = mt && mt.tex ? texture(mt.tex) : null, amp = mt ? mt.amp : 0;
    const on = o && o.on, z = o && o.z;
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5) / Z - 0.5 - OFF - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5) / Z - 0.5 - OFF - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        let v = fn(lx, ly);
        if (v < -9) continue;
        if (clip && (lx - clip[0]) * (lx - clip[0]) + (ly - clip[1]) * (ly - clip[1]) > clip[2] * clip[2]) continue;
        const i = py * size + px;
        if (!m) { if (LM[i]) LV[i] += v; continue; }
        if (on && !LM[i]) continue;
        if (z) { if (LM[i] && ZB[i] > DEPTH) continue; ZB[i] = DEPTH; }
        if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
        LM[i] = m; LV[i] = v;
        if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
      }
    }
  }
  function light(nx, ny, nz) { return 0.22 + 0.72 * (-0.45 * nx - 0.55 * ny + 0.7 * nz); }
  // 傾きのない楕円と丸棒は専用の塗りで速くする
  function plot(px, py, lx, ly, v, m, tex, amp) {
    const i = py * size + px;
    if (tex) v += tex[((((ly * Z) | 0) & 255) << 8) | (((lx * Z) | 0) & 255)] * amp;
    LM[i] = m; LV[i] = v;
    if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
  }
  function first(c) { return Math.max(2, Math.ceil((c + OFF + 0.5) * Z - 0.5)); }
  function last(c) { return Math.min(size - 3, Math.floor((c + OFF + 0.5) * Z - 0.5)); }
  // 球の陰影
  function ell(cx, cy, rx, ry, m, o) {
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on;
      for (let py = first(cy - ry + TY), yb = last(cy + ry + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY, ny = (ly - cy) / ry, s = 1 - ny * ny;
        if (s < 0) continue;
        const half = rx * Math.sqrt(s);
        for (let px = first(cx - half + TX), xb = last(cx + half + TX); px <= xb; px++) {
          if (on && !LM[py * size + px]) continue;
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX, nx = (lx - cx) / rx, nz = s - nx * nx;
          plot(px, py, lx, ly, flat !== null ? flat : light(nx, ny, Math.sqrt(nz > 0 ? nz : 0)) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, m, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return -99;
      return flat !== null ? flat : light(nx, ny, Math.sqrt(1 - d)) + bias;
    }, o);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    const R = Math.max(r0, r1), ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    const flat = o && o.v !== undefined ? o.v : null, bias = (o && o.b) || 0;
    if (m && !SA && CA === 1 && !clip) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null, on = o && o.on, z = o && o.z;
      const xa = first(Math.min(x0, x1) - R + TX), xb = last(Math.max(x0, x1) + R + TX);
      for (let py = first(Math.min(y0, y1) - R + TY), yb = last(Math.max(y0, y1) + R + TY); py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        for (let px = xa; px <= xb; px++) {
          const lx = (px + 0.5) / Z - 0.5 - OFF - TX;
          let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = qx * qx + qy * qy;
          if (d2 > r * r) continue;
          const i = py * size + px;
          if (on && !LM[i]) continue;
          const nz = Math.sqrt(1 - d2 / (r * r));
          if (z) { if (LM[i] && ZB[i] > nz * r) continue; ZB[i] = nz * r; }
          plot(px, py, lx, ly, flat !== null ? flat : light(qx / r, qy / r, nz) + bias, m, tex, mt.amp);
        }
      }
      return;
    }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (lx, ly) => {
      let t = ((lx - x0) * ddx + (ly - y0) * ddy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ddx, py = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return -99;
      const nz = Math.sqrt(1 - d2 / (r * r));
      DEPTH = nz * r;
      return flat !== null ? flat : light(px / r, py / r, nz) + bias;
    }, o);
  }
  function line(x0, y0, x1, y1, w, m, v, o) { seg(x0, y0, x1, y1, w / 2, w / 2, m, { v, on: o && o.on }); }
  // 角丸の板（ふちに面取りの光と影）
  function box(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh;
    r = Math.min(r, hw, hh);
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.16;
    const bev = o && o.bev !== undefined ? o.bev : 1.1;
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      const ex = qx > 0 ? qx : 0, ey = qy > 0 ? qy : 0;
      const d = Math.sqrt(ex * ex + ey * ey) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return -99;
      let v = v0 + gx * (ax / w) + gy * (ay / h);
      if (bev && d > -bev) {
        const nx = qx > qy ? (ax < 0 ? -1 : 1) : 0, ny = qx > qy ? 0 : (ay < 0 ? -1 : 1);
        v += (1 + d / bev) * (-0.3 * nx - 0.38 * ny);
      }
      return v;
    }, o);
  }
  // 平らな塗り
  function rect(x, y, w, h, m, v, o) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    shape(x0, y0, x1, y1, m, (lx, ly) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? v : -99), o);
  }
  // 円柱
  function cyl(x, y, w, h, r, m, o) {
    const hw = w / 2, hh = h / 2, cx = x - 0.5 + hw, cy = y - 0.5 + hh, bias = (o && o.b) || 0;
    r = Math.min(r, hw, hh);
    shape(cx - hw, cy - hh, cx + hw, cy + hh, m, (lx, ly) => {
      const ax = lx - cx, ay = ly - cy, qx = Math.abs(ax) - hw + r, qy = Math.abs(ay) - hh + r;
      if (qx > 0 && qy > 0 && qx * qx + qy * qy > r * r) return -99;
      if (Math.abs(ax) > hw || Math.abs(ay) > hh) return -99;
      const n = (ax / hw) * 0.96;
      return light(n, 0, Math.sqrt(1 - n * n)) + bias - (ay / h) * 0.08;
    }, o);
  }
  function poly(p, m, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const v0 = o && o.v !== undefined ? o.v : 0.6, gx = (o && o.gx) || 0, gy = o && o.gy !== undefined ? o.gy : -0.18;
    const w = c - a || 1, h = d - b || 1;
    const xs = [];
    if (m && !SA && CA === 1 && !clip && !(o && o.on)) {
      const mt = MAT[m], tex = mt.tex ? texture(mt.tex) : null;
      const ya = Math.max(2, Math.ceil((b + TY + OFF + 0.5) * Z - 0.5)), yb = Math.min(size - 3, Math.floor((d + TY + OFF + 0.5) * Z - 0.5));
      for (let py = ya; py <= yb; py++) {
        const ly = (py + 0.5) / Z - 0.5 - OFF - TY;
        xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
        xs.sort((q, r) => q - r);
        const base = v0 + gy * ((ly - b) / h - 0.5), tr = (((ly * Z) | 0) & 255) << 8;
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const xa = Math.max(2, Math.ceil((xs[k] + TX + OFF + 0.5) * Z - 0.5)), xb = Math.min(size - 3, Math.floor((xs[k + 1] + TX + OFF + 0.5) * Z - 0.5));
          if (xb < xa) continue;
          if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (py < by0) by0 = py; if (py > by1) by1 = py;
          for (let px = xa; px <= xb; px++) {
            const lx = (px + 0.5) / Z - 0.5 - OFF - TX, i = py * size + px;
            let v = base + gx * ((lx - a) / w - 0.5);
            if (tex) v += tex[tr | (((lx * Z) | 0) & 255)] * mt.amp;
            LM[i] = m; LV[i] = v;
          }
        }
      }
      return;
    }
    let row = NaN;
    shape(a, b, c, d, m, (lx, ly) => {
      if (ly !== row) {
        row = ly; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (lx < xs[i]) inside = !inside;
      return inside ? v0 + gx * ((lx - a) / w - 0.5) + gy * ((ly - b) / h - 0.5) : -99;
    }, o);
  }
  // 一塊を描き、縁の光と影を付けて下の絵との境目に線を入れる
  function part(fn, bev, ol) {
    if (bev === undefined) bev = 0.11;
    bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    if (bx1 < 0) return;
    if (ol !== 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * size + x;
          if (!LM[i] && tgt[i] && (LM[i - 1] || LM[i + 1] || LM[i - size] || LM[i + size])) tgt[i] = ink(tgt[i]);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * size + x, m = LM[i];
        if (!m) continue;
        let v = LV[i];
        if (bev) {
          if (!LM[i - size - 1] || !LM[i - 2 * size - 1]) v += bev;
          else if (!LM[i + size + 1] || !LM[i + 2 * size + 1]) v -= bev;
        }
        const k = ((v + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.04) * 31 + 0.5) | 0;
        tgt[i] = MAT[m].r[k < 0 ? 0 : k > 31 ? 31 : k];
      }
    }
    for (let y = by0; y <= by1; y++) LM.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 一度だけ描いて使い回す層。dx,dy は移動量、cl は表示範囲 [x0,y0,x1,y1]
  function cached(id, fn, dx, dy, cl) {
    let c = CACHE[id];
    if (!c) {
      const save = tgt, st = [CA, SA, OX, OY, TX, TY], sc = clip, buf = new Uint32Array(NP);
      tgt = buf; clip = null; xf();
      fn();
      tgt = save; clip = sc;
      [CA, SA, OX, OY, TX, TY] = st;
      let n = 0, r = 0;
      for (let i = size; i < NP - size; i++) {
        if (buf[i]) PI[n++] = i;
        else if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) RI[r++] = i;
      }
      const col = new Uint32Array(n);
      for (let k = 0; k < n; k++) col[k] = buf[PI[k]];
      c = CACHE[id] = { pi: PI.slice(0, n), col, ring: RI.slice(0, r) };
    }
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    let xa = 1, ya = 1, xb = size - 2, yb = size - 2;
    if (cl) {
      xa = Math.max(1, Math.round((cl[0] + OFF) * Z)); ya = Math.max(1, Math.round((cl[1] + OFF) * Z));
      xb = Math.min(size - 2, Math.round((cl[2] + OFF) * Z) - 1); yb = Math.min(size - 2, Math.round((cl[3] + OFF) * Z) - 1);
    }
    for (let k = 0; k < c.ring.length; k++) {
      const i = c.ring[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x < xa || x > xb || y < ya || y > yb) continue;
      const j = y * size + x;
      if (tgt[j]) tgt[j] = ink(tgt[j]);
    }
    for (let k = 0; k < c.pi.length; k++) {
      const i = c.pi[k], x = (i % size) + ox, y = ((i / size) | 0) + oy;
      if (x >= xa && x <= xb && y >= ya && y <= yb) tgt[y * size + x] = c.col[k];
    }
  }
  // fn で描いた絵をまとめて回転（支点 ox,oy）して重ねる
  function spin(a, ox, oy, tx, ty, fn) {
    const save = tgt;
    scratch.fill(0); tgt = scratch;
    fn();
    tgt = save;
    const cx = (ox + OFF + 0.5) * Z, cy = (oy + OFF + 0.5) * Z, px = Math.round(tx * Z), py = Math.round(ty * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const dx = x + 0.5 - cx - px, dy = y + 0.5 - cy - py;
        const sx = Math.floor(cx + dx * ca + dy * sa), sy = Math.floor(cy - dx * sa + dy * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) tgt[y * size + x] = c;
      }
    }
  }
  // 描き終えた層の色を条件つきで光に寄せる
  function glow(test, col, k) {
    const c = rgb(col);
    for (let i = 0; i < NP; i++) {
      const p = tgt[i];
      if (!p || !test(((i % size) + 0.5) / Z - 0.5 - OFF, (((i / size) | 0) + 0.5) / Z - 0.5 - OFF)) continue;
      const r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
      tgt[i] = pack((r + (c[0] - r) * k) | 0, (g + (c[1] - g) * k) | 0, (b + (c[2] - b) * k) | 0);
    }
  }
  // 輪郭の外に置くきらめきと粒
  function sparkle(x, y, r, c1, c2) { post.push([0, x, y, r, hex(c1), hex(c2 || "ffffff")]); }
  function glint(x, y, c, n) { post.push([1, x, y, n || 2, hex(c)]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const q of post) {
      const x = Math.round((q[1] + OFF + 0.5) * Z), y = Math.round((q[2] + OFF + 0.5) * Z);
      if (q[0]) {
        for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) put(x + i - 1, y + j - 1, q[4]);
        continue;
      }
      const L = Math.round(q[3] * Z);
      for (let k = 1; k <= L; k++) {
        const c = k > L * 0.55 ? q[4] : q[5];
        put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? q[4] : q[5]);
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通素材
  const WHITE = M("5a5f78 8b93ad bcc4d8 e2e8f4 ffffff");
  const STEEL = M("1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 f4f8ff", "brush", 0.05);
  const DARK = M("0c0812 1b1226 251728 3b3e58 5a5f78 8b93ad");
  const GOLD = M("4a2406 8a5212 cf8d1e ffcb3d fff09a ffffff", "brush", 0.04);
  const RED = M("35061a 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ae");
  const BLUE = M("0f1640 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff");
  const GREEN = M("0a2420 16442e 23703c 3aa34a 74cc55 cdee8e");
  const WOOD = M("2e140e 4a2416 73401f a5652f cc8d4b ebbd7c ffe2ae", "wood", 0.09);
  const CREAM = M("7a6055 9c7f66 cdb694 efe0bc fff8e4 ffffff", "paper", 0.05);
  const ORANGE = M("5a1e0a 8a3a12 c85a14 f08a24 ffb648 ffe29a");

  const MILK = M("9c7f66 cdb694 efe0bc fff4dc fffbf0 ffffff", "paper", 0.035);
  const SYRUP = M("1e0a08 2e140e 4a2416 73401f a5652f d89a58", "stone", 0.07);
  const PEARL = M("05030a 120a14 251728 4a3040 8a6a78 e0d0d8");
  const STRAW = M("2c0414 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ae");
  const PLASTIC = M("5a7aa0 8fb4d8 cbe8ff e8f6ff ffffff");

  function straw() {
    part(() => {
      seg(45, 6, 37, 24, 3.3, 3.3, STRAW);
      line(44, 6, 36, 24, 1.1, STRAW, 0.94);
      ell(45, 6, 2.9, 1.9, STRAW, { b: -0.2 });
      ell(45, 5.8, 1.8, 1, STRAW, { v: 0.05 });
    });
  }
  function lid() {
    part(() => {
      box(13, 14, 43, 5.2, 2.2, PLASTIC, { v: 0.62, gx: -0.2 });
      line(15, 14.8, 53, 14.8, 0.6, WHITE, 1);
      line(14, 18.2, 54, 18.2, 0.6, PLASTIC, 0.2);
    });
    part(() => {
      box(19, 11, 31, 4.2, 2, PLASTIC, { v: 0.72, gx: -0.2 });
      line(21, 11.8, 40, 11.8, 0.7, WHITE, 1);
    });
    part(() => {
      seg(43, 9, 40, 13.6, 3.3, 3.3, STRAW);
      line(42, 9, 39, 13.6, 1.1, STRAW, 0.94);
      ell(40, 13.8, 4.4, 1.3, PLASTIC, { v: 0.5 });
    });
  }

  function inside(lx, ly) {
    if (ly < 17 || ly > 62) return 9;
    const half = ly < 60 ? 19 - (ly - 17) * 0.14 : 13 - (ly - 60) * 1.5;
    return (lx - 34) / half;
  }
  const WOB = [], DRIP = [];
  for (let k = 0; k < 170; k++) {
    const lx = (k + 0.5) / Z - 0.5 - OFF;
    WOB.push(4.5 * Math.sin(lx * 0.34 + 1) + 2 * Math.sin(lx * 0.9));
    DRIP.push(Math.sin(lx * 1.05) > 0.55);
  }
  function syrup(slide) {
    part(() => {
      shape(14.5, 22.4, 53.5, 52, SYRUP, (lx, ly) => {
        const u = inside(lx, ly);
        if (u < -1 || u > 1) return -99;
        const col = ((lx + 0.5 + OFF) * Z) | 0;
        const band = (((ly - slide + WOB[col]) % 12) + 12) % 12, w = 5.2 - (ly - 22) / 34 * 3;
        const drip = DRIP[col] && ((ly - slide * 1.5 + lx * 2.3) % 18 + 18) % 18 < 10;
        const tail = band >= w && band < w + 1.8 && ly < 50;
        if (!(band < w || (drip && ly < 46) || tail)) return -99;
        if (tail && !drip) return 0.86 - (band - w) * 0.04 - u * 0.1;
        return 0.48 - u * 0.2 + (band < 1.2 ? 0.22 : 0) - Math.max(0, Math.abs(u) - 0.7) * 0.5;
      });
      line(15.4, 22.4, 52.6, 22.4, 0.6, PLASTIC, 0.86, { on: 1 });
    }, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    cached("straw", straw);
    // 白い乳と黒蜜の虎じま
    cached("milk", () => part(() => {
      shape(14.5, 17, 53.5, 62, MILK, (lx, ly) => {
        const u = inside(lx, ly);
        if (u < -1 || u > 1) return -99;
        const v = 0.8 - u * 0.2 - Math.max(0, Math.abs(u) - 0.68) * 0.7 - (ly - 40) * 0.002;
        return ly < 22.4 ? v * 0.62 : v;
      });
    }, 0.04));
    cached("syrup" + (f % 24), () => syrup((f % 24) * 0.5));
    // 黒い粒
    const pearls = [[25, 57], [31, 58], [37, 57], [43, 57], [28, 52], [35, 52], [41, 52], [23, 51], [32, 47], [45, 49]];
    pearls.forEach(([x, y], k) => {
      const dy = Math.sin(ph * 2 + k * 1.7) * (k > 6 ? 1.5 : 0.7);
      part(() => {
        ell(x, y + dy, 3.1, 3.1, PEARL);
        ell(x - 1.1, y - 1.2 + dy, 0.75, 0.6, PEARL, { v: 0.96 });
        ell(x + 1.1, y + 1.3 + dy, 1, 0.5, PEARL, { v: 0.62 });
      }, 0);
    });
    // 容器の反射と結露
    cached("shine", () => {
      part(() => {
        line(18.6, 24, 23.4, 56, 1.6, WHITE, 1);
        line(21.6, 25, 24.2, 43, 0.6, WHITE, 1);
        line(48.4, 26, 45.6, 46, 1, PLASTIC, 0.86);
        for (const [x, y] of [[44, 33], [46, 29], [22, 46], [40, 27], [45, 52], [27, 29]]) {
          ell(x, y, 0.85, 1.1, PLASTIC, { v: 0.72 });
          ell(x - 0.25, y - 0.35, 0.35, 0.4, WHITE, { v: 1 });
        }
      }, 0, 0);
    });
    cached("lid", lid);
    // しずく
    for (const [x, o] of [[11, 0], [57, 24]]) {
      const t = (f + o) % 48;
      if (t < 30) {
        const y = 22 + t;
        part(() => {
          seg(x, y - 3.4, x, y, 0.3, 2.2, BLUE, { b: 0.2 });
          ell(x - 0.7, y - 0.4, 0.6, 0.8, WHITE, { v: 1 });
        });
      }
    }
    if (f % 24 < 6) sparkle(16, 9, f % 24 < 3 ? 2 : 1, "ffcb3d");
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    clip = null;
    xf();
    scene(f);
    finish();
    return canvas;
  };
})();
return brown_sugar_milk_hi;
},
function(){
const fortune_ball_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const ball = layer(() => {
    ell(34, 34, 26, 26, (nx, ny, nz, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.62 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.03;
      // 右下の照り返しと左上の映り込み
      const rim = Math.sqrt(nx * nx + ny * ny);
      if (rim > 0.86 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.3 * (rim - 0.86) / 0.14;
      const a = (lx - 21) / 7.5 + (ly - 20) / 14, b = (ly - 20) / 4.6 - (lx - 21) / 11, h = a * a + b * b;
      if (h < 1) v += 0.3 * (1 - h);
      return pick(DARK, v, x, y, 0.06);
    });
    ell(19.5, 18.5, 3, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(STEEL, 0.75 + 0.3 * nz, x, y));
    ell(25, 15.5, 1, 0.8, WHITE);
    curve([[22, 55], [27, 57.4], [33, 58.4], [39, 58]], DARK[18], 2);
  });
  const port = layer(() => {
    ell(34, 35, 16.6, 16.6, (nx, ny, nz, lx, ly, x, y, d) => {
      const e = Math.sqrt(d);
      const s = (e - 0.9) / 0.1;
      const v = e > 0.82 ? lt(nx / e * s, ny / e * s, 0.7) : 0.3 - (nx * -0.3 + ny * -0.4);
      return pick(STEEL, v + (h2(x, y) - 0.5) * 0.05, x, y);
    });
    ell(34, 35, 13.6, 13.6, INK);
  });
  const liquid = ramp("081030 16284f 1d3d74 24528c 3280c8 57b4ee");

  function scene(frame) {
    const f = (frame + 32) % N;
    const dx = f < 12 ? [0, 2, 0, -2][f % 4] : 0;
    const cx = 34 + dx, cy = 34, X = Math.round(dx * Z);
    put(ball, X);
    put(port, X);
    const swirl = f < 22 ? 1 - ease(f, 14, 22) : 0;
    ell(cx, cy + 1, 12.6, 12.6, (nx, ny, nz, lx, ly, x, y, d) => {
      let v = 0.5 - ny * 0.2 - d * 0.34;
      const r = Math.sqrt(d), a = Math.atan2(ny, nx);
      v += Math.sin(a * 2 + r * 8 - f * TAU / 12) * 0.14 * swirl;
      v += (vn(x * 0.13 + Math.sin(f * TAU / N) * 2, y * 0.13 + Math.cos(f * TAU / N) * 2) - 0.5) * 0.22;
      return pick(liquid, v, x, y, 0.07);
    });
    const rise = f < 12 ? 0 : f < 42 ? ease(f, 14, 28) : 1 - ease(f, 42, 47);
    if (rise > 0.05) {
      const s = 3 + 7 * rise, ty = cy + 5 - 3 * rise + (f > 28 && f < 42 ? Math.sin(f * 0.6) * 0.6 : 0);
      const hi = rise > 0.7;
      part(() => {
        poly([[cx - s, ty - s * 0.55], [cx + s + 0.5, ty - s * 0.55], [cx + 0.25, ty + s * 0.95]], (lx, ly, x, y, ed) => {
          let v = 0.5 + rise * 0.4 - (lx - cx) * 0.012 - (ly - ty) * 0.024;
          if (ed < 0.9) v += 0.22;
          if (!hi) v -= 0.2;
          return pick(BLUE, v + (h2(x, y) - 0.5) * 0.06, x, y);
        });
      });
      if (hi) {
        spark(cx + 0.2, ty - 0.8, 3, GOLD[18]);
        for (const [ox, oy] of [[-1.8, -2], [1.8, -2], [-1.6, 1.2], [1.6, 1.2]]) dot(cx + ox, ty - 0.8 + oy, GOLD[16], 2);
      }
    }
    if (f < 22) {
      for (let k = 0; k < 11; k++) {
        const a = k * 0.9 + f * 0.55, r = 2.5 + (k % 5) * 2.1;
        const x = cx + Math.cos(a) * r, y = cy + 1 + Math.sin(a) * r, s = 0.6 + (k % 3) * 0.35;
        ell(x, y, s, s, (nx, ny) => ny < 0 && nx < 0.2 ? WHITE : BLUE[19]);
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const t = (f + k * 7) % 20, y = cy + 11 - t, x = cx - 8 + k * 5.2 + Math.sin(t * 0.7 + k) * 0.7;
        if ((x - cx) * (x - cx) + (y - cy - 1) * (y - cy - 1) < 140) { dot(x, y, BLUE[18], 2); dot(x - 0.3, y - 0.3, WHITE, 1); }
      }
    }
    // ガラス面の映り込み
    curve([[cx - 9.5, cy - 3], [cx - 7, cy - 7], [cx - 3, cy - 9.3]], BLUE[21], 2);
    dot(cx - 10.3, cy - 0.5, BLUE[20], 2);
    if (f >= 29 && f < 40) {
      spark(cx + 19, cy - 17, f % 4 < 2 ? 4.5 : 2.5, GOLD[18]);
      spark(cx - 20, cy + 14, f % 4 < 2 ? 2.5 : 3.5, GOLD[18]);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return fortune_ball_hi;
},
function(){
const arm_wrestling_hi = (() => {
  const S = 76;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const skinL = ramp("52221c 8a4030 b86844 d98e5e f0b480 ffd2a0 ffe8c6");
  const skinR = ramp("3e1a16 6e2e22 9a4c34 bc6c46 da9060 f0b480 ffd6a8");
  const barrel = layer(() => {
    part(() => {
      poly([[16, 44], [52, 44], [56, 53], [52, 63], [16, 63], [12, 53]], (lx, ly, x, y) => {
        const half = 22 - Math.abs(ly - 53) * 0.34, u = (lx - 34) / half;
        const a = Math.asin(cl(u, -1, 1)) * 4.3, board = Math.floor(a + 0.5), seam = Math.abs(a + 0.5 - board);
        let v = 0.55 - u * 0.24 - u * u * 0.22 + (h2(board, 3) - 0.5) * 0.16;
        v += (vn(a * 9 + board * 5, ly * 0.45) - 0.5) * 0.26;
        if (seam < 0.09) v -= 0.3; else if (seam < 0.2) v += 0.1;
        return pick(WOOD, v, x, y);
      });
      for (const by of [47.5, 58]) {
        const half = 22 - Math.abs(by + 1.5 - 53) * 0.34 + 0.8;
        rbox(34 - half, by, half * 2, 3.2, 0.6, (lx, ly, x, y, ed, nx, ny) => {
          const u = (lx - 34) / half;
          return pick(STEEL, 0.46 - u * 0.2 - u * u * 0.18 + (bev(ed, nx, ny, 0.9) - 0.66) * 0.7 + (vn(x * 0.7, y * 0.3) - 0.5) * 0.14, x, y);
        });
        for (let x = 17; x < 54; x += 9) ell(x, by + 1.6, 0.9, 0.9, STEEL);
      }
    });
    part(() => {
      ell(34, 44, 19, 4.6, (nx, ny, nz, lx, ly, x, y, d) => {
        const r = Math.sqrt(d), grain = Math.sin(r * 30 + vn(lx * 0.4, ly * 1.2) * 5);
        let v = 0.74 - nx * 0.12 - ny * 0.06 + grain * 0.09;
        if (r > 0.86) v += ny < 0 ? -0.2 : 0.14;
        return pick(WOOD, v, x, y);
      });
    });
  });
  function arm(x0, y0, x1, y1, r0, r1, r) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) + Math.sin(t * Math.PI) * 0.06;
      // 筋肉の筋
      if (Math.abs(s - 0.1 - Math.sin(t * 3) * 0.2) < 0.08 && t > 0.2 && t < 0.8) v -= 0.14;
      v += (vn(x * 0.35, y * 0.35) - 0.5) * 0.09;
      return pick(r, v, x, y);
    });
  }
  function sleeve(x0, y0, x1, y1, r0, r1, r) {
    cap(x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.92 + Math.sin(t * 17 + s * 2.4) * 0.08;
      if ((x + y) % 4 === 0) v -= 0.06;
      return pick(r, v, x, y);
    });
  }
  function scene(f) {
    let lean;
    if (f < 30) lean = 3 * Math.sin(f * TAU / 15) + (f % 2 ? 0.8 : 0);
    else if (f < 42) lean = 11 * ease(f, 30, 35);
    else lean = 11 * (1 - ease(f, 42, 47));
    const hx = 34 + lean, hy = 22 + Math.abs(lean) * 0.55;
    put(barrel);
    part(() => { sleeve(8, 32, 15, 41, 5, 6, RED); arm(17, 42, hx - 4, hy + 4, 6.6, 4.6, skinL); });
    part(() => { sleeve(60, 32, 53, 41, 5, 6, BLUE); arm(51, 42, hx + 4, hy + 4, 6.6, 4.6, skinR); });
    part(() => { sleeve(13.6, 39, 17.4, 42.4, 6.6, 6.6, RED); });
    part(() => { sleeve(54.4, 39, 50.6, 42.4, 6.6, 6.6, BLUE); });
    part(() => { cap(7, 31, 10, 34, 5.6, 5.6, RED); });
    part(() => { cap(61, 31, 58, 34, 5.6, 5.6, BLUE); });
    part(() => {
      ell(hx, hy, 9.2, 8.2, (nx, ny, nz, lx, ly, x, y) => pick(skinL, lt(nx, ny, nz) * 0.95 + 0.04 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y));
    });
    for (let k = 0; k < 4; k++) {
      const y = hy - 5 + k * 3.4;
      part(() => {
        cap(hx - 7.4, y, hx - 1, y + 0.3, 1.75, 1.6, skinL);
        ell(hx - 7.4, y - 0.3, 0.9, 0.7, skinL[21]);
      });
      line(hx - 4.6, y - 1, hx - 4.6, y + 1, skinL[8]);
    }
    part(() => { cap(hx + 6, hy - 6, hx - 1, hy - 8, 2.5, 2, skinR); });
    ell(hx - 0.6, hy - 8.3, 1.2, 0.8, skinR[22]);
    curve([[21, 38.5], [23, 35.5], [24, 33]], skinL[5], 1);
    curve([[47, 38.5], [45, 35.5], [44, 33]], skinR[4], 1);
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 5) % 14;
      if (t < 9) {
        for (const s of [-1, 1]) {
          const x = hx + s * (11 + t * 1.1), y = hy - 5 - k * 3 + t * t * 0.12;
          ell(x, y + 0.6, 1.1, 1.2, BLUE);
          line(x, y, x - s * 1.1, y - 1.6, BLUE[18], 2);
          dot(x - 0.4, y + 0.2, WHITE, 1);
        }
      }
    }
    if (f >= 34 && f < 40) {
      spark(hx + 9, hy + 12, 4, GOLD[16]);
      spark(hx - 12, hy - 8, 3, GOLD[16]);
    } else if (f < 30 && f % 6 < 3) {
      for (const s of [-1, 1]) curve([[hx + s * 3, hy - 13], [hx + s * 4.2, hy - 17]], GOLD[17], 2);
      curve([[hx, hy - 13.5], [hx, hy - 16]], GOLD[17], 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return arm_wrestling_hi;
},
function(){
const napkin_ring_hi = (() => {
  const S = 68;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const ringLayer = layer(() => {
    part(() => {
      rbox(22, 25, 25, 12, 0.5, (lx, ly, x, y) => {
        const u = (lx - 34.5) / 12.6;
        let v = 0.55 - u * 0.24 - u * u * 0.2;
        const g = Math.exp(-(u + 0.42) * (u + 0.42) * 30) * 0.45 + Math.exp(-(u - 0.8) * (u - 0.8) * 60) * 0.25;
        v += g + (vn(x * 0.2, y * 2.3) - 0.5) * 0.09;
        return pick(STEEL, v, x, y);
      });
      ell(34.5, 37, 12.5, 3, (nx, ny, nz, lx, ly, x, y) => pick(STEEL, 0.5 - nx * 0.3 - (ny > 0.7 ? 0.14 : 0), x, y));
    });
    part(() => { ell(34.5, 25, 12.5, 3.6, (nx, ny, nz, lx, ly, x, y, d) => pick(STEEL, 0.82 - nx * 0.18 + (d > 0.7 ? 0.1 : -0.04), x, y)); });
    ell(34.5, 25, 9.4, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(RED, 0.46 + ny * 0.2 - nx * 0.1 + Math.sin(lx * 2.2) * 0.1, x, y));
    // 縁の打ち出し玉
    for (let k = 0; k < 13; k++) {
      const u = -1 + k / 6, x = 34.5 + u * 11.6, s = Math.sqrt(Math.max(0, 1 - u * u * 0.93));
      ell(x, 28 + s * 1.3, 0.65, 0.65, STEEL[k < 6 ? 22 : 17]);
      ell(x, 34.8 + s * 2, 0.65, 0.65, STEEL[k < 6 ? 21 : 15]);
    }
    for (const [fx, k] of [[27, 0.85], [34.5, 1], [42, 0.85]]) {
      for (let p = 0; p < 6; p++) {
        const a = p * TAU / 6, px = fx + Math.cos(a) * 1.9 * k, py = 32 + Math.sin(a) * 1.9;
        ell(px, py, 1.45 * k + 0.1, 1.5, STEEL[5]);
        ell(px - 0.2, py - 0.25, 0.95 * k, 1, STEEL);
      }
      ell(fx, 32, 0.95, 0.95, GOLD);
    }
    curve([[29.8, 31], [31, 33.5], [32, 33]], STEEL[6], 1);
    curve([[37, 31], [38, 30.5], [39.4, 33]], STEEL[6], 1);
  });
  function scene(f) {
    const slide = f < 6 ? 0 : f < 24 ? ease(f, 6, 24) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const open = f < 18 ? 0 : f < 30 ? ease(f, 18, 30) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const flut = Math.sin(f * TAU / 12);
    const ry = 31 + 6 * slide;
    const top = 19 + 7 * open, bot = 9 + 9 * open;
    const cloth = (lx, ly, x, y, fold, band) => {
      const k = Math.floor(fold), t = fold - k;
      let v = 0.46 + (k & 1 ? -0.1 : 0.1) + Math.sin(t * Math.PI) * 0.16 - t * 0.08 - (lx - 34) * 0.004;
      v += ((x & 1) ^ (y & 1) ? 0.025 : -0.025) + (y % 3 === 0 ? -0.03 : 0);
      if (band !== 0) return pick(GOLD, v + 0.22 + (band === 2 ? -0.2 : 0), x, y);
      return pick(RED, v, x, y);
    };
    part(() => {
      const pts = [[28, ry], [40, ry]];
      for (let k = 6; k >= 0; k--) {
        pts.push([34 + (k - 3) / 3 * top, 5 + Math.abs(k - 3) * 2 + (k % 2 ? 4 : -flut) + 2 * (1 - open)]);
      }
      poly(pts, (lx, ly, x, y) => {
        const fold = (lx - 34) / Math.max(1, ry - ly) * 4.2 + 20;
        const e = ly - Math.abs(lx - 34) * 0.4;
        const band = e > 12.6 && e < 15 ? 1 : e > 16 && e < 16.8 ? 2 : 0;
        return cloth(lx, ly, x, y, fold, band);
      });
      curve(pts.slice(2), RED[19], 1);
    });
    part(() => {
      poly([[28, ry], [40, ry], [34 + bot, 59 + flut], [34 + bot * 0.5, 55], [34, 62], [34 - bot * 0.5, 55], [34 - bot, 59 - flut]], (lx, ly, x, y) => {
        const fold = (lx - 34) / Math.max(4, ly - ry) * 5 + 20;
        const band = ly > 50 && ly < 52.6 ? 1 : ly > 53.6 && ly < 54.4 ? 2 : 0;
        return cloth(lx, ly, x, y, fold, band);
      });
      curve([[34 + bot - 0.5, 58.4 + flut], [34 + bot * 0.5, 54.5], [34, 61.2], [34 - bot * 0.5, 54.5], [34 - bot + 0.5, 58.4 - flut]], RED[19], 1);
    });
    const dy = Math.round((ry - 31) * Z);
    put(ringLayer, 0, dy);
    const sh = (f * 2) % 48;
    if (sh < 22) {
      for (let k = 0; k < 9; k++) dot(24 + sh - k * 0.35, ry - 3 + k, WHITE, 2);
      if (sh < 20) for (let k = 2; k < 7; k++) dot(26.4 + sh - k * 0.35, ry - 3 + k, STEEL[22], 1);
    }
    if (f >= 29 && f < 37) { spark(52, ry - 9, 4, GOLD[18]); spark(13, ry + 5, 3, GOLD[18]); }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return napkin_ring_hi;
},
function(){
const smoke_signal_hi = (() => {
  const S = 76;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const rock = ramp("1c1826 3a3448 564f66 7d7890 a5a3b8 ccccda eeeef4");
  function stone(x, y, rx, ry, seed) {
    part(() => {
      area(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (lx, ly, px, py) => {
        const nx = (lx - x) / rx, ny = (ly - y) / ry;
        const d = nx * nx + ny * ny + (vn(lx * 0.6 + seed, ly * 0.6) - 0.5) * 0.34;
        if (d > 1) return 0;
        const g = vn(px * 0.2 + seed * 3, py * 0.2);
        let v = lt(nx * 0.9, ny * 0.9, Math.sqrt(Math.max(0, 1 - d))) * 0.86 + (g - 0.5) * 0.34;
        const sp = h2(px + seed, py);
        if (sp > 0.93) v += 0.16; else if (sp < 0.07) v -= 0.18;
        if (Math.abs(vn(px * 0.09 + seed, py * 0.09) - 0.5) < 0.018) v -= 0.28;
        return pick(rock, v, px, py);
      });
    });
  }
  const back = layer(() => {
    for (const [x, y, s] of [[20, 53, 1], [29, 50, 2], [39, 50, 3], [48, 53, 4]]) stone(x, y, 5.2, 4.2, s);
  });
  const logs = layer(() => {
    for (const [x0, y0, x1, y1] of [[23, 58, 44, 51], [25, 51, 45, 58]]) {
      part(() => {
        cap(x0, y0, x1, y1, 2.9, 2.9, (nx, ny, nz, t, s, lx, ly, x, y) => {
          let v = lt(nx, ny, nz) * 0.8 + (vn(s * 5, t * 3) - 0.5) * 0.4 + (vn(s * 9, t * 14) - 0.5) * 0.18;
          return pick(WOOD, v, x, y);
        });
        const ex = y0 > y1 ? x0 : x1, ey = y0 > y1 ? y0 : y1;
        ell(ex, ey, 2.3, 2.5, (nx, ny, nz, lx, ly, x, y, d) => pick(WOOD, 0.74 + Math.sin(Math.sqrt(d) * 13) * 0.16 - nx * 0.1, x, y));
      });
    }
    curve([[27, 56.5], [33, 54.8], [40, 56]], ORANGE[13], 1);
  });
  const front = layer(() => {
    for (const [x, y, rx, s] of [[15, 57, 6.2, 5], [25, 60, 6.2, 6], [36, 61, 6.4, 7], [46, 60, 6.2, 8], [54, 56, 5.2, 9]]) stone(x, y, rx, 3.8, s);
  });
  const smoke = ramp("5d6580 8b95ad a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  function scene(f) {
    put(back);
    put(logs);
    const flick = [0, 1, 2, 1][Math.floor(f / 2) % 4];
    const fire = (pts, base, seed) => poly(pts, (lx, ly, x, y, ed) => {
      const h = (55 - ly) / 18;
      let v = base - h * 0.32 + Math.min(ed, 2) * 0.1 + (vn(lx * 0.55 + seed, ly * 0.4 + f * TAU / 48 * 4 % 12) - 0.5) * 0.3;
      return pick(v > 0.72 ? GOLD : ORANGE, v > 0.72 ? (v - 0.5) * 1.8 : v + 0.1, x, y, 0.08);
    });
    part(() => {
      fire([[25, 55], [24, 48], [28, 50], [30, 41 - flick], [34, 47], [37, 38 + flick], [40, 47], [44, 44 - flick], [43, 55]], 0.46, 1);
      fire([[28, 55], [28, 50], [31, 51], [33, 44 + flick], [37, 50], [39, 46], [41, 55]], 0.66, 5);
      fire([[30, 55], [32, 49 + flick], [34, 52], [36, 47 - flick], [39, 55]], 0.84, 9);
      ell(34, 53.6, 2.8, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(GOLD, 0.62 + nz * 0.4, x, y));
    });
    put(front);
    for (let k = 2; k >= 0; k--) {
      const age = (f + 40 - k * 16) % N;
      const y = 39 - age * 0.7;
      const r = 3 + Math.min(age, 30) * 0.14 - Math.max(0, age - 40) * 0.5;
      const x = 34 + Math.max(0, age - 12) * 0.45 + Math.sin(age * 0.3) * 1.2;
      if (r < 0.6) continue;
      const lobes = [[-0.75, 0.15, 0.74], [0.82, 0.15, 0.68], [0.05, -0.16, 1], [-0.2, -0.55, 0.66], [0.42, -0.45, 0.62], [0.15, 0.42, 0.62]];
      part(() => {
        for (const [ox, oy, k2] of lobes) {
          const rr = r * k2;
          ell(x + ox * r, y + oy * r, rr, rr * 0.92, (nx, ny, nz, lx, ly, px, py) => {
            let v = lt(nx, ny, nz) * 0.64 + 0.34 - (ly - y) / r * 0.09;
            v += (vn((lx - x) * 0.7 + k * 9, (ly - y) * 0.7 - age * 0.06) - 0.5) * 0.22;
            return pick(smoke, v, px, py, 0.07);
          });
        }
      });
      curve([[x - r * 0.5, y + 0.6], [x - r * 0.1, y - r * 0.15], [x + r * 0.35, y + 0.2], [x + r * 0.15, y + r * 0.35]], smoke[11], 1);
    }
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 7) % 16;
      const x = 26 + k * 3 + Math.sin(t * 0.7 + k) * 2, y = 43 - t * 0.8;
      dot(x, y, t < 8 ? GOLD[17] : ORANGE[15], t < 6 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return smoke_signal_hi;
},
function(){
const pancake_ice_hi = (() => {
  const S = 76;
  const size = 164, O = (S - 68) / 2, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const stack = [new Uint32Array(size * size), new Uint32Array(size * size), new Uint32Array(size * size)];
  let T = fb, depth = 0, bb = [size, size, 0, 0];
  const post = [];

  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function ramp(s) {
    const src = s.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
      const m = s2 => ((a >> s2) & 255) + (((b >> s2) & 255) - ((a >> s2) & 255)) * t + 0.5;
      out[i] = pack(m(16), m(8), m(0));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.05) {
    const k = ((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  // 縁からの距離で丸面取り
  function bev(ed, nx, ny, w) {
    const k = ed >= w ? 0 : 1 - ed / w;
    return lt(nx * k, ny * k, Math.sqrt(1 - k * k * 0.9));
  }

  const STEEL = ramp("1c1c30 3a3f55 5d6580 8b95ad bcc6d8 e4ebf5 ffffff");
  const GOLD = ramp("3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1210 4a2418 733828 9c5430 c47a3c e8a85a f8d492");
  const RED = ramp("300612 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc2ae");
  const BLUE = ramp("0c1430 16284f 24528c 3280c8 57b4ee b4e8ff");
  const PALE = ramp("6d617f a99bb0 d5cbd2 efe7dd fffaf2 ffffff");
  const DARK = ramp("0e0a16 17111f 2b2438 463e58 655c7c 8b85a5");
  const SKIN = ramp("4a2018 7a3a2a a8583c d4875a f0b480 ffd6a8 ffeacc");
  const GREEN = ramp("0c2a20 17462f 256e3a 3f9c45 74c84c bdea78");
  const PURPLE = ramp("1e0e30 3c2058 6a3a94 9c62c4 cfa0ee f0dcff");
  const ORANGE = ramp("4a1408 8a2c10 c2501c f07a24 ffa53c ffd27a");
  const INK = hex("251728"), WHITE = hex("ffffff");

  function ink(c) { return pack(20 + (c & 255) * 0.22, 10 + ((c >>> 8) & 255) * 0.18, 30 + ((c >>> 16) & 255) * 0.24); }

  function area(x0, y0, x1, y1, fn) {
    let xa = Math.ceil((x0 + O) * Z - 0.5), xb = Math.floor((x1 + O) * Z - 0.5);
    let ya = Math.ceil((y0 + O) * Z - 0.5), yb = Math.floor((y1 + O) * Z - 0.5);
    if (xa < 1) xa = 1; if (ya < 1) ya = 1; if (xb > size - 2) xb = size - 2; if (yb > size - 2) yb = size - 2;
    if (xa > xb || ya > yb) return;
    if (xa < bb[0]) bb[0] = xa; if (ya < bb[1]) bb[1] = ya; if (xb > bb[2]) bb[2] = xb; if (yb > bb[3]) bb[3] = yb;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - O;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - O, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  // m: 単色 / 陰影の色階 / 画素ごとの関数
  function ell(cx, cy, rx, ry, m) {
    const kind = typeof m;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (kind === "number") return m;
      const nz = Math.sqrt(1 - d);
      return kind === "function" ? m(nx, ny, nz, lx, ly, x, y, d) : pick(m, lt(nx, ny, nz), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), kind = typeof m;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      if (kind === "number") return m;
      const nx = ex / r, ny = ey / r, nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
      if (kind !== "function") return pick(m, lt(nx, ny, nz), x, y);
      const s = ((ly - y0) * dx - (lx - x0) * dy) / len / r;
      return m(nx, ny, nz, t, s, lx, ly, x, y);
    });
  }
  function poly(p, m, bw = 2) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const kind = typeof m, needEdge = kind === "object" || (kind === "function" && m.length > 4);
    area(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return m;
      if (!needEdge) return m(lx, ly, x, y);
      let best = 1e9, ux = 0, uy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], sx = p[j][0] - xi, sy = p[j][1] - yi;
        const t = cl(((lx - xi) * sx + (ly - yi) * sy) / (sx * sx + sy * sy || 1), 0, 1);
        const ex = xi + sx * t - lx, ey = yi + sy * t - ly, q = ex * ex + ey * ey;
        if (q < best) { best = q; ux = ex; uy = ey; }
      }
      const ed = Math.sqrt(best), k = ed || 1;
      return kind === "function" ? m(lx, ly, x, y, ed, ux / k, uy / k) : pick(m, bev(ed, ux / k, uy / k, bw), x, y);
    });
  }
  // 角丸の箱
  function rbox(x0, y0, w, h, r, m, bw = 2) {
    const cx = x0 + w / 2, cy = y0 + h / 2, kind = typeof m;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - w / 2 + r, qy = Math.abs(dy) - h / 2 + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, out = Math.sqrt(ox * ox + oy * oy);
      const sd = out + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      if (kind === "number") return m;
      let nx, ny;
      if (out > 0) { nx = ox / out * Math.sign(dx); ny = oy / out * Math.sign(dy); }
      else if (qx > qy) { nx = Math.sign(dx); ny = 0; }
      else { nx = 0; ny = Math.sign(dy); }
      return kind === "function" ? m(lx, ly, x, y, -sd, nx, ny) : pick(m, bev(-sd, nx, ny, bw), x, y);
    });
  }
  function block(X, Y, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = X + i, y = Y + j;
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) {
        T[y * size + x] = c;
        if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
      }
    }
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + O) * Z - w / 2, ay = (y0 + O) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) block(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w);
  }
  function curve(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 輪郭を足して下の絵に重ねる
  function part(fn) {
    const base = T, pb = bb, top = stack[depth++];
    T = top; bb = [size, size, 0, 0];
    fn();
    depth--; T = base;
    const b = bb; bb = pb;
    if (b[0] > b[2]) return;
    bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2]); bb[3] = Math.max(bb[3], b[3]);
    for (let y = b[1] - 1; y <= b[3] + 1; y++) for (let x = b[0] - 1; x <= b[2] + 1; x++) {
      const i = y * size + x;
      if (top[i] || !base[i]) continue;
      const n = top[i - size] || top[i - 1] || top[i + 1] || top[i + size];
      if (n) base[i] = ink(n);
    }
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const i = y * size + x;
      if (top[i]) { base[i] = top[i]; top[i] = 0; }
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function layer(fn) {
    const s = new Uint32Array(size * size), base = T, pb = bb;
    T = s; bb = [size, size, 0, 0];
    fn();
    const b = bb; T = base; bb = pb;
    const body = [], edge = [];
    for (let y = Math.max(0, b[1] - 1); y <= Math.min(size - 1, b[3] + 1); y++) {
      for (let x = Math.max(0, b[0] - 1); x <= Math.min(size - 1, b[2] + 1); x++) {
        const i = y * size + x;
        if (s[i]) body.push(x, y, s[i]);
        else {
          const n = s[i - size] || s[i - 1] || s[i + 1] || s[i + size];
          if (n) edge.push(x, y, ink(n));
        }
      }
    }
    return { body: Float64Array.from(body), edge: Float64Array.from(edge) };
  }
  // dx,dy は画素単位。dx は行ごとの関数でもよい
  function put(L, dx = 0, dy = 0) {
    const fx = typeof dx === "function" ? dx : null, ox = fx ? 0 : Math.round(dx), oy = Math.round(dy);
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? L.body : L.edge;
      for (let k = 0; k < a.length; k += 3) {
        const y = a[k + 1] + oy, x = a[k] + (fx ? fx(a[k + 1]) : ox);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (pass || T[i]) {
          T[i] = a[k + 2];
          if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
        }
      }
    }
  }
  // 輪郭の後に重ねる光や粒
  function dot(x, y, c, w = 2) { post.push(Math.round((x + O) * Z - w / 2), Math.round((y + O) * Z - w / 2), c, w); }
  function spark(x, y, r, c) {
    const X = Math.round((x + O) * Z), Y = Math.round((y + O) * Z), R = Math.round(r * Z);
    post.push(X - 1, Y - 1, WHITE, 3);
    for (let k = 2; k <= R; k++) {
      const col = k > R * 0.55 ? c : WHITE;
      post.push(X - k, Y, col, 1, X + k, Y, col, 1, X, Y - k, col, 1, X, Y + k, col, 1);
    }
    for (let k = 2; k <= R * 0.35 + 1; k++) post.push(X - k, Y - k, c, 1, X + k, Y - k, c, 1, X - k, Y + k, c, 1, X + k, Y + k, c, 1);
  }
  function ease(f, a, b) {
    const t = cl((f - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const w = post[k + 3];
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = post[k] + i, y = post[k + 1] + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = post[k + 2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const ice = ramp("24528c 3280c8 57b4ee 8ed0f4 b4e8ff e4f6ff ffffff");
  const sea = ramp("070d22 0f1a38 16284f 1d3d70 24528c 3a74b0");
  const discs = [
    [24, 20, 9, 4.5, 1, 0], [44, 19, 10, 5, -1, 1], [13, 31, 8, 5, 1, 2], [33, 30, 11, 6, 0, 3],
    [54, 32, 8, 5.5, -1, 4], [21, 43, 11, 6.5, 1, 5], [46, 43, 12, 7, -1, 6], [33, 54, 9, 5, 0, 7],
    [14, 53, 5, 3, 1, 8], [52, 54, 6, 3.5, -1, 9]
  ].map(([x0, y0, rx, ry, s, k]) => ({ x0, y0, s, L: layer(() => {
    // 側面
    ell(x0, y0 + 2, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(ice, 0.34 - nx * 0.16 + (vn(x * 0.8, y * 0.2 + k) - 0.5) * 0.25, x, y));
    ell(x0, y0, rx, ry, (nx, ny, nz, lx, ly, x, y, d) => {
      const a = Math.atan2(ny, nx);
      const e = d + (vn(a * 5 + k * 7, 0.5) - 0.5) * 0.16;
      let v;
      if (e > 0.62) {
        // 盛り上がった白い縁
        v = 0.88 - (nx + ny) * 0.1 + (vn(x * 0.55, y * 0.55 + k) - 0.5) * 0.3;
        if (e > 0.92) v -= 0.14;
      } else if (e > 0.44) {
        v = ny < 0 ? 0.42 : 0.74;
        v += (h2(x, y) - 0.5) * 0.08;
      } else {
        v = 0.6 - ny * 0.08 + (vn(x * 0.17 + k * 3, y * 0.24) - 0.5) * 0.36;
        if (h2(x + k, y) > 0.955) v += 0.3;
      }
      return pick(ice, v, x, y);
    });
    curve([[x0 - rx * 0.4, y0 + 1], [x0 - rx * 0.14, y0 + 0.1], [x0 + rx * 0.12, y0 + 0.5]], ice[7], 1);
    curve([[x0 - rx * 0.14, y0 + 0.1], [x0 - rx * 0.06, y0 - ry * 0.3]], ice[7], 1);
  }) }));
  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      ell(34, 37, 30.5, 24.5, (nx, ny, nz, lx, ly, x, y, d) => {
        const w = Math.sin(lx * 0.35 + ly * 0.9 - ph * 2 + Math.sin(lx * 0.17 + ph) * 1.4);
        let v = 0.34 + w * 0.13 + ny * 0.06 - d * 0.14;
        if (w > 0.9) v += 0.3; else if (w > 0.8) v += 0.14;
        return pick(sea, v, x, y, 0.09);
      });
    });
    const push = Math.sin(ph * 2);
    for (const q of discs) {
      put(q.L, Math.round(q.s * push * 1.4 * Z), Math.round(1.8 * Math.sin(ph * 2 - q.x0 * 0.09 - q.y0 * 0.05) * Z));
    }
    if (Math.abs(push) > 0.8) {
      for (const [x, y] of [[34, 17], [22, 33], [45, 31], [34, 45]]) {
        dot(x, y, WHITE, 3); dot(x - 1.3, y - 2, ice[18], 2); dot(x + 2, y - 1.2, WHITE, 2); dot(x + 1.2, y + 1.3, ice[18], 1); dot(x - 2.2, y + 0.4, ice[20], 1);
      }
    }
    spark(44 + (f < 24 ? 0 : -23), f < 24 ? 14 : 39, f % 12 < 6 ? 2.5 : 1.3, ice[17]);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return pancake_ice_hi;
}
]);
