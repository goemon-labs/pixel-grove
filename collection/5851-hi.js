window.pixelBatch("5851-hi",[
function(){
const tombo_beads_hi = (() => {
  // 模様入りのとんぼ玉　12fps・48コマ
  const S = 68, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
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

  const GB = M("0b1038 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff");
  const GR = M("2c0414 6e0f1e a3162a d02432 ec3d3c ff8a72");
  const GG = M("06201c 16442e 23703c 3aa34a 74cc55 c6ee8a");
  const PALE = M("cf8d1e ffcb3d fff09a fffbd8 ffffff");

  function scene(f) {
    const ph = f * TAU / 48;
    const beads = [
      { x: 34, y: 20, m: GB, flower: 1, pet: WHITE, mid: GOLD, off: 0 },
      { x: 20, y: 45, m: GR, flower: 0, pet: WHITE, mid: PALE, off: 1.3 },
      { x: 48, y: 45, m: GG, flower: 1, pet: PALE, mid: ORANGE, off: 2.6 }
    ];
    beads.forEach((b, n) => {
      const x = b.x + 1.4 * Math.sin(ph + n * 2.1), y = b.y, r = 14.2;
      const dx = Math.round(1.4 * Math.sin(ph + n * 2.1) * Z) / Z;
      cached("bead" + n, () => part(() => {
        // ガラスの地色：縁が濃く、右下に透けた光がたまる
        shape(b.x - r, b.y - r, b.x + r, b.y + r, b.m, (lx, ly) => {
          const nx = (lx - b.x) / r, ny = (ly - b.y) / r, d = nx * nx + ny * ny;
          if (d > 1) return -99;
          let v = 0.3 + 0.36 * (-0.5 * nx - 0.6 * ny + Math.sqrt(1 - d) * 0.6);
          const c = Math.hypot(nx - 0.28, ny - 0.36);
          if (c < 0.62) v += (0.62 - c) * 0.34;
          if (d > 0.82) v -= (d - 0.82) * 1.1;
          if (nx + ny > 0.95 && d > 0.7 && d < 0.93) v += 0.26;
          return v + (vn(lx * 0.45 + n * 9, ly * 0.45) - 0.5) * 0.1;
        });
      }, 0.05), dx, 0);
      // 中に閉じ込めた花と水玉
      clip = [x, y, r - 1.2];
      const list = b.flower ? [[0, -0.1], [2.1, 0.4], [4.2, -0.35]]
        : [[0, -0.5], [1.05, 0.35], [2.1, -0.15], [3.15, 0.55], [4.2, -0.45], [5.25, 0.2], [0.55, 0.75], [3.7, 0.05]];
      for (const [lon, lat] of list) {
        const a = lon + ph + b.off, c = Math.cos(a);
        if (c < 0.1) continue;
        const px = x + Math.sin(a) * Math.cos(lat) * r * 0.9, py = y + Math.sin(lat) * r * 0.9;
        const dim = -0.22 * (1 - c);
        if (!b.flower) {
          part(() => {
            ell(px, py, 0.6 + 2.2 * c, 2.6, b.pet, { b: dim });
            ell(px, py, (0.6 + 2.2 * c) * 0.55, 1.45, b.m, { b: 0.12 });
            ell(px, py, 0.3 + 0.8 * c, 0.9, b.mid, { b: 0.2 });
          }, 0, 0);
        } else {
          part(() => {
            for (let k = 0; k < 5; k++) {
              const t = k * TAU / 5 - TAU / 4;
              ell(px + Math.cos(t) * 3.3 * c, py + Math.sin(t) * 3.3, 0.6 + 1.7 * c, 2.3, b.pet, { b: dim + 0.08 });
              line(px + Math.cos(t) * 1.6 * c, py + Math.sin(t) * 1.6, px + Math.cos(t) * 3.8 * c, py + Math.sin(t) * 3.8, 0.45, b.m, 0.78, { on: 1 });
            }
          }, -0.08);
          part(() => {
            ell(px, py, 0.5 + 1.4 * c, 1.9, b.mid, { b: dim + 0.05 });
            for (let k = 0; k < 4; k++) ell(px + Math.cos(k * 1.6) * 0.8 * c, py + Math.sin(k * 1.6) * 0.8, 0.3, 0.3, ORANGE, { v: 0.3 });
          }, 0);
        }
      }
      clip = null;
      // 表面の艶
      part(() => {
        ell(x - 6, y - 7, 2.9, 2.1, WHITE, { v: 0.98 });
        ell(x - 4.6, y - 6, 2.3, 1.6, b.m, { v: 0.72, on: 1 });
        ell(x - 6.3, y - 7.2, 1.7, 1.2, WHITE, { v: 1 });
        ell(x - 8.4, y - 3, 0.7, 0.9, WHITE, { v: 0.92 });
        ell(x - 2.6, y - 10.2, 0.6, 0.55, WHITE, { v: 0.92 });
        for (let k = 0; k < 26; k++) {
          const t = 0.35 + k * 0.045;
          ell(x + Math.cos(t) * (r - 2), y + Math.sin(t) * (r - 2), 0.42, 0.42, b.m, { v: 0.92 - Math.abs(k - 13) * 0.015 });
        }
      }, 0, 0);
    });
    const tw = f % 16;
    if (tw < 6) sparkle(55, 14, tw < 3 ? tw + 1 : 6 - tw, "ffcb3d");
    if ((f + 8) % 16 < 4) sparkle(9, 22, 2, "7cbcf6");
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
return tombo_beads_hi;
},
function(){
const fishing_boat_flags_hi = (() => {
  // 大漁旗の漁船　12fps・48コマ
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

  const SAIL = [M("4a0a18 6e0f1e a3162a d02432 ec3d3c ff7a62", "weave", 0.035), M("6a3a0c a8661a cf8d1e ffcb3d fff09a fffbd8", "weave", 0.035),
    M("101a48 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff", "weave", 0.035)];
  const HULL = M("5a5f78 8b93ad bcc4d8 e2e8f4 ffffff", "wood", 0.05);
  const SEA = M("0f1640 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff ffffff", "paper", 0.06);

  function flag(x1, y0, w, h, m, mark, seed, ph) {
    const wave = i => Math.sin(i * 0.55 - ph * 4 + seed) * Math.min(1.8, i * 0.2);
    const fold = i => 0.64 - 0.2 * Math.cos(i * 0.55 - ph * 4 + seed);
    const cloth = (mm, test, tone) => shape(x1 - w + 0.5, y0 - 2.5, x1 + 0.5, y0 + h + 2, mm, (lx, ly) => {
      const i = x1 - lx + 0.5, j = ly - y0 - wave(i) + 0.5;
      if (i < 0 || i > w || j < 0 || j > h) return -99;
      return test(i, j) ? fold(i) + tone(i, j) : -99;
    });
    part(() => {
      cloth(m, () => true, (i, j) => (j < 1 ? 0.22 : j > h - 0.8 ? -0.16 : 0));
      const cy = h / 2;
      if (mark === "sun") {
        const rad = (i, j) => Math.hypot(i - w / 2, j - cy);
        cloth(GOLD, (i, j) => {
          const d = rad(i, j);
          if (d < 3.3) return true;
          const a = Math.atan2(j - cy, i - w / 2);
          return d < 5 && Math.cos(a * 9) > 0.45;
        }, () => 0.12);
        cloth(WHITE, (i, j) => rad(i, j) < 1.8, () => 0.2);
      }
      if (mark === "band") {
        cloth(WHITE, (i, j) => Math.abs(j - cy) < 1.6, () => 0.18);
        cloth(GOLD, (i, j) => Math.abs(Math.abs(j - cy) - 2.3) < 0.35, () => 0.05);
      }
      if (mark === "wave") {
        cloth(SAIL[0], (i, j) => Math.abs(j - cy - 2 * Math.sin(i * 0.8)) < 1.1, () => -0.04);
        cloth(WHITE, (i, j) => Math.abs(j - cy - 2 * Math.sin(i * 0.8) + 1.5) < 0.45, () => 0.2);
      }
      cloth(CREAM, i => i < 1.1, () => 0);
    }, 0.06);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const by = Math.round(1.4 * Math.sin(ph * 2) * Z) / Z;
    cached("mast", () => {
      part(() => {
        cyl(44, 6, 2, 38, 1, WOOD);
        cyl(24, 9, 2, 32, 1, WOOD);
      });
      part(() => { ell(44.5, 5.6, 1.4, 1.3, GOLD); ell(24.5, 8.6, 1.4, 1.3, GOLD); });
      part(() => {
        line(45, 7, 58, 37, 0.55, DARK, 0.45);
        line(24, 10, 9, 40, 0.55, DARK, 0.45);
        line(24.5, 10, 44, 8, 0.45, DARK, 0.45);
      }, 0, 0);
    }, 0, by);
    cached("flags" + (f % 12), () => {
      const q = (f % 12) * TAU / 48;
      flag(43.5, 8, 15, 11, SAIL[0], "sun", 0, q);
      flag(23.5, 12, 16, 10, SAIL[1], "wave", 2, q);
      flag(43.5, 22, 13, 9, SAIL[2], "band", 4, q);
      flag(23.5, 25, 13, 8, SAIL[0], "band", 1, q);
      part(() => poly([[45, 5], [56, 6 + Math.sin(q * 4)], [45, 11]], GOLD, { v: 0.66, gy: -0.4 }));
    }, 0, by);
    cached("boat", () => {
      // 操舵室
      part(() => {
        box(11, 35, 17, 12, 2, WHITE, { v: 0.66 });
        box(10.5, 34.5, 18, 3.4, 1, BLUE, { v: 0.55 });
        for (const x of [14, 21]) {
          box(x - 0.3, 39.6, 5.2, 4.8, 0.8, DARK, { v: 0.45 });
          box(x, 40, 4.6, 4.2, 0.5, BLUE, { v: 0.72, gy: -0.3, bev: 0 });
          line(x, 43, x + 3, 40, 0.7, WHITE, 0.95);
        }
        line(12, 45.5, 26, 45.5, 0.4, STEEL, 0.4);
      });
      // 船体
      const hull = [[6, 43], [30, 46], [46, 44], [62, 37], [57, 50], [52, 56], [14, 56], [9, 50]];
      part(() => {
        poly(hull, HULL, { v: 0.76, gx: -0.14, gy: -0.3 });
        shape(5, 49.6, 63, 52, BLUE, (lx, ly) => 0.55 - (lx - 34) * 0.004 - (ly - 50.8) * 0.06, { on: 1 });
        shape(5, 52, 63, 57, RED, (lx, ly) => (ly > 54 ? 0.3 : 0.55) - (lx - 34) * 0.004, { on: 1 });
        line(5, 52, 62, 52, 0.5, GOLD, 0.62, { on: 1 });
        for (const x of [14, 22, 31, 40, 49]) line(x, 45, x - 0.6, 49, 0.3, HULL, 0.4, { on: 1 });
        line(7, 47.6, 58, 45.4, 0.35, HULL, 0.45, { on: 1 });
      }, 0.1);
      part(() => {
        line(6.5, 43, 30, 46, 1.2, WOOD, 0.62);
        line(30, 46, 46, 44, 1.2, WOOD, 0.62);
        line(46, 44, 61.5, 37.2, 1.2, WOOD, 0.66);
      });
      part(() => {
        for (const x of [18, 27, 36]) {
          ell(x, 48, 1.7, 1.7, GOLD);
          ell(x, 48, 1, 1, BLUE, { b: -0.2 });
          ell(x - 0.35, 47.6, 0.35, 0.35, WHITE, { v: 1 });
        }
        for (let x = 10; x < 56; x += 4) ell(x, 51, 0.3, 0.3, WHITE, { v: 0.9 });
      }, 0, 0);
    }, 0, by);
    // 波
    cached("sea" + (f % 12), () => part(() => {
      const q = (f % 12) * TAU / 48;
      const top = lx => 54 + 1.8 * Math.sin(lx * 0.4 + q * 4);
      shape(3.5, 51.5, 63.5, 62.5, SEA, (lx, ly) => {
        const t = top(lx), edge = lx < 7 || lx > 60 ? 60.5 : 62.5;
        if (ly < t - 0.5 || ly > edge) return -99;
        const d = ly - t;
        let v = d < 0.5 ? 0.92 : d < 1.6 ? 0.68 : 0.56 - (d - 1.6) * 0.055;
        const rip = Math.sin(lx * 0.8 + q * 4 + Math.sin(ly * 1.4) * 2);
        if (d > 2 && rip > 0.82) v += 0.17;
        return v;
      });
    }, 0.05));
    part(() => {
      for (let k = 0; k < 5; k++) {
        const x = 8 + ((k * 13 + f) % 48);
        box(x, 58.6 + (k % 2) * 1.4, 4, 0.9, 0.45, SEA, { v: 0.8, bev: 0 });
      }
    }, 0.05);
    // 船首のしぶき
    for (let k = 0; k < 9; k++) {
      const t = ((f + k * 5) % 16) / 16;
      const x = Math.min(61, 54 + t * (3 + (k % 4) * 2)), y = 53 - Math.sin(t * Math.PI) * (6 + (k % 3) * 4);
      const r = t < 0.5 ? 1.5 : 1;
      part(() => {
        ell(x, y, r, r, SEA, { b: 0.3 });
        ell(x - 1.6, y + 1.8, 0.55, 0.55, SEA, { v: 0.9 });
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
return fishing_boat_flags_hi;
},
function(){
const newsstand_kiosk_hi = (() => {
  // 街角の新聞スタンド　12fps・48コマ
  const S = 68, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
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

  const ROOF = M("06201c 16442e 23703c 3aa34a 74cc55 cdee8e", "brush", 0.06);
  const BODY = M("06201c 16442e 23703c 3aa34a 74cc55", "woodv", 0.07);
  const PINK = M("4a1040 8a2a70 d46ab8 f49ad6 ffd0ee");
  const AQUA = M("0c3a48 1c6a74 2e9aa0 4fc9c8 b4f4ee");
  const LIT = M("8a5212 cf8d1e ffcb3d fff09a fffbd8", "paper", 0.04);
  const NIGHT = M("140a10 251728 4a2416 73401f", "paper", 0.04);
  const STRIPE = M("9c7f66 cdb694 efe0bc fff8e4 ffffff", "weave", 0.04);
  const AWN = M("0a2420 16442e 23703c 3aa34a 74cc55 cdee8e", "weave", 0.05);

  function lower(lit) {
    part(() => {
      cyl(11, 55, 46, 7, 2, STEEL, { b: -0.04 });
      line(11, 58.4, 56, 58.4, 0.4, DARK, 0.4);
    });
    part(() => {
      box(13, 22, 42, 34, 1.5, BODY, { v: 0.52, gx: -0.3 });
      box(17, 25, 34, 22, 0.8, lit ? LIT : NIGHT, { v: lit ? 0.74 : 0.55, gy: lit ? -0.3 : 0.2, bev: 0 });
      rect(17, 25, 34, 2.4, lit ? LIT : DARK, lit ? 0.3 : 0.25);
      rect(17, 25, 1.4, 22, lit ? LIT : DARK, lit ? 0.4 : 0.2);
      line(14.4, 24, 14.4, 46, 0.5, BODY, 0.82);
    });
    const cols = [RED, BLUE, GOLD, GREEN, PINK, ORANGE, AQUA, RED];
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k < 6; k++) {
        const x = 18 + k * 5 + (row ? 1 : 0), y = 30 + row * 9 + (k % 3 === 1 ? 0.6 : 0);
        const c = cols[(k + row * 3) % cols.length], d = lit ? 0 : -0.2;
        part(() => {
          box(x, y, 4.3, 7.4, 0.5, c, { v: 0.62 + d, bev: 0.6 });
          rect(x + 0.6, y + 0.6, 3, 0.8, WHITE, 0.95 + d);
          if ((k + row) % 2) { ell(x + 1.8, y + 3.3, 1.3, 1.4, CREAM, { b: d }); rect(x + 0.7, y + 4.6, 2.6, 1, DARK, 0.5); }
          else { rect(x + 0.7, y + 2.2, 2.6, 2.4, WHITE, 0.8 + d); rect(x + 1.1, y + 2.6, 1.6, 1.4, c, 0.35 + d); }
          rect(x + 0.4, y + 5.8, 3.4, 0.5, CREAM, 0.85 + d);
        });
      }
      part(() => box(17, 37 + row * 9, 34, 2, 0.5, WOOD, { v: 0.58 + (lit ? 0.08 : -0.1), bev: 0.7 }));
    }
    part(() => {
      box(13, 47, 42, 3, 0.8, WOOD, { v: 0.7 });
      box(16, 50, 36, 6, 0.5, BODY, { v: 0.32, gx: -0.2 });
      for (let x = 20; x < 50; x += 6) line(x, 50.5, x, 55, 0.35, BODY, 0.18);
    });
    for (const [x, y, w] of [[15, 52, 13], [17, 49, 10], [41, 52, 12], [31, 54, 8]]) {
      part(() => {
        box(x, y, w, 5, 0.6, CREAM, { v: 0.68, gx: -0.14 });
        for (let j = 1; j < 5; j += 1.2) line(x + 0.3, y + j, x + w - 1.3, y + j, 0.32, CREAM, 0.42);
        box(x + w / 2 - 1, y - 0.3, 1.8, 5.4, 0.4, RED, { v: 0.55 });
        for (let i = 1; i < w / 2 - 2; i += 1.5) rect(x + i, y + 0.3, 0.9, 0.5, DARK, 0.6);
      });
    }
  }
  function roof() {
    part(() => {
      const p = [[7, 22], [14, 14], [25, 10], [43, 10], [54, 14], [61, 22], [52, 25], [16, 25]];
      poly(p, ROOF, { v: 0.55, gy: 0 });
      const faces = [[[7, 22], [14, 14], [25, 10], [19, 24], [13, 24.4]], [[25, 10], [32, 9.8], [31, 25], [19, 24.6]], [[43, 10], [54, 14], [61, 22], [52, 25], [48, 24.6]]];
      poly(faces[0], 0, { v: 0.2, gy: -0.2 });
      poly(faces[1], 0, { v: 0.06, gy: -0.2 });
      poly(faces[2], 0, { v: -0.17, gy: -0.1 });
      // 瓦の段
      for (let y = 13; y < 22; y += 3) {
        for (let x = 8; x < 60; x += 4) {
          const ox = x + (y % 2) * 2;
          line(ox, y, ox + 1.5, y + 0.9, 0.4, ROOF, 0.32, { on: 1 });
          line(ox + 1.5, y + 0.9, ox + 3, y, 0.4, ROOF, 0.32, { on: 1 });
        }
      }
      for (const [a, b] of [[14, 27], [25, 31], [37, 43], [48, 54]]) {
        line(b, 10.6, a, 24, 1, ROOF, 0.24, { on: 1 });
        line(b - 0.8, 10.6, a - 0.8, 24, 0.5, ROOF, 0.82, { on: 1 });
      }
    });
    part(() => {
      box(8, 22, 53, 2.2, 1, ROOF, { v: 0.76 });
      box(14, 24.2, 41, 1.2, 0.5, ROOF, { v: 0.25 });
      for (let x = 11; x < 60; x += 4) ell(x, 23, 0.55, 0.55, GOLD);
    });
    part(() => {
      ell(34, 9.6, 7.4, 2.8, ROOF, { b: 0.06 });
      cyl(33, 5, 3, 3.4, 0.5, GOLD);
      ell(34, 4.8, 2.3, 2.1, GOLD);
    });
  }

  function scene(f) {
    const open = f < 30 ? 1 : f < 36 ? 1 - (f - 30) / 6 : f < 42 ? 0 : (f - 42) / 6;
    const lit = open > 0.8;
    cached("low" + (lit ? 1 : 0), () => lower(lit));
    // 雨よけ
    const h = 22 - 17 * open, spread = 5 * open;
    cached("awn" + Math.round(open * 24), () => part(() => {
      const p = [[15, 23], [52, 23], [52 + spread, 23 + h], [15 - spread, 23 + h]];
      const band = lx => Math.floor((lx - 15 + spread * (lx - 34) / -40) / 5);
      poly(p, STRIPE, { v: 0.72, gy: -0.24, gx: -0.1 });
      shape(10, 23, 58, 23 + h, AWN, (lx, ly) => {
        if (((band(lx) % 2) + 2) % 2 !== 0) return -99;
        return 0.62 - (ly - 23) / h * 0.16 - (lx - 34) * 0.004;
      }, { on: 1 });
      shape(10, 23 + h - 3, 58, 23 + h, 0, () => -0.14);
      for (let x = 16 - spread; x < 52 + spread; x += 5) {
        const even = ((band(x + 2) % 2) + 2) % 2 === 0;
        ell(x + 2, 23 + h, 2.45, 1.8, even ? AWN : STRIPE, { b: -0.04 });
      }
      line(15, 23.4, 52, 23.4, 0.9, STEEL, 0.62);
    }));
    // 灯り
    if (lit) {
      part(() => {
        line(34, 27, 34, 30, 0.8, DARK, 0.5);
        box(32.4, 28.8, 3.6, 2, 0.6, DARK, { v: 0.55 });
        ell(34, 32.4, 2.5, 2.5, LIT, { b: 0.24 });
        ell(33.3, 31.6, 0.9, 0.9, WHITE, { v: 1 });
      });
      const r = f % 8 < 4 ? 0 : 1;
      for (const [dx, dy] of [[-5, 0], [5, 0], [-4, 3], [4, 3]]) {
        glint(34 + dx, 32 + dy, "ffffff");
        glint(34 + dx + Math.sign(dx) * (0.8 + r), 32 + dy + Math.sign(dy) * (0.6 + r), "ffcb3d");
      }
    }
    cached("roof", roof);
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
return newsstand_kiosk_hi;
},
function(){
const scan_document_hi = (() => {
  // 書類のスキャン取り込み　12fps・48コマ
  const S = 68, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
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

  const PAPER = M("8b93ad bcc4d8 e2e8f4 f4f6fc ffffff", "paper", 0.05);
  const ROUGH = M("5a5f78 8b93ad bcc4d8 e2e8f4", "paper", 0.14);
  const PRINT = M("251728 3b3e58 5a5f78 8b93ad");
  const BLUR = M("5a5f78 8b93ad bcc4d8", "paper", 0.3);
  const WIDTHS = [26, 22, 26, 18, 26, 24, 14];

  function clean() {
    part(() => {
      box(17, 11, 34, 46, 0.8, PAPER, { v: 0.86, gx: -0.1, gy: -0.1, bev: 0.9 });
      poly([[46, 11], [51, 16], [46, 16]], PAPER, { v: 0.5 });
    });
    part(() => {
      box(21, 15, 12, 8, 0.4, BLUE, { v: 0.74, gy: -0.3, bev: 0 });
      poly([[21, 22.5], [25, 17], [28, 20.5], [30, 19], [32.5, 22.5]], GREEN, { v: 0.55, gy: -0.3 });
      poly([[25, 17], [23.8, 18.8], [26, 19]], WHITE, { v: 0.9 });
      ell(30, 17, 1.3, 1.3, GOLD);
    }, 0.1);
    part(() => {
      box(36, 15.6, 11, 1.9, 0.6, PRINT, { v: 0.35, bev: 0 });
      box(36, 19.8, 8, 1.4, 0.5, PRINT, { v: 0.5, bev: 0 });
      for (let k = 0; k < WIDTHS.length; k++) {
        const y = 27 + k * 4;
        let x = 21;
        const end = 21 + WIDTHS[k];
        let n = 0;
        while (x < end - 0.5) {
          const w = Math.min(end - x, 2.4 + h2(k, n) * 3.4);
          box(x, y, w, k ? 1.5 : 2.2, 0.3, k ? PRINT : BLUE, { v: k ? 0.3 : 0.4, bev: 0 });
          x += w + 0.9; n++;
        }
      }
    }, 0, 0);
  }
  function dirty() {
    part(() => {
      for (let y = 11; y < 57; y += 2) {
        const off = 1.6 + ((y >> 2) % 2) * 0.9;
        rect(17 + off, y, 34, 2, ROUGH, y > 54 ? 0.42 : 0.72 - h2(y, 3) * 0.08);
      }
      shape(17, 11, 54, 57, 0, (lx, ly) => (vn(lx * 0.2, ly * 0.2) > 0.66 ? -0.12 : -99));
    }, 0.06);
    part(() => {
      box(23, 15, 12, 8, 1.5, BLUR, { v: 0.35, bev: 0 });
      box(37, 16, 10, 2, 1, BLUR, { v: 0.3, bev: 0 });
      box(38, 20, 7, 2, 1, BLUR, { v: 0.4, bev: 0 });
      for (let k = 0; k < 7; k++) {
        box(22 + (k % 3), 27 + k * 4, WIDTHS[k] - 1, 1.8, 0.9, BLUR, { v: 0.3, bev: 0 });
        box(23 + (k % 3), 28 + k * 4, WIDTHS[k] - 6, 0.9, 0.4, BLUR, { v: 0.52, bev: 0 });
      }
      for (let k = 0; k < 26; k++) ell(20 + h2(k, 1) * 29, 13 + h2(k, 2) * 42, 0.4, 0.4, PRINT, { v: 0.6, on: 0 });
    }, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const sy = Math.round(34 + 20 * Math.sin(ph));
    cached("dirty", dirty, 0, 0, [0, sy, 68, 68]);
    cached("clean", clean, 0, 0, [0, 0, 68, sy]);
    // 青い光の線
    part(() => {
      box(11, sy - 1.6, 46, 4.2, 2, BLUE, { v: 0.55, gy: 0, bev: 0 });
      box(11.5, sy - 0.8, 45, 2.6, 1.2, BLUE, { v: 0.78, gy: 0, bev: 0 });
      box(13, sy, 42, 1.1, 0.5, BLUE, { v: 1, gy: 0, bev: 0 });
      const run = 13 + ((f * 3) % 42);
      ell(run, sy + 0.1, 3, 1.1, WHITE, { v: 1 });
    }, 0);
    for (let k = 0; k < 7; k++) {
      const x = 19 + k * 5 + h2(k, 7) * 2, d = 2.6 + ((f + k * 5) % 8) * 0.5;
      glint(x, sy + (Math.cos(ph) > 0 ? -d : d), k % 2 ? "cbe8ff" : "7cbcf6");
    }
    sparkle(11, sy, 2, "7cbcf6");
    sparkle(56, sy, 2, "7cbcf6");
    // 四隅の枠
    const bright = f % 12 < 6 ? 0 : 1;
    cached("corner" + bright, () => {
      for (const [x, y, dx, dy] of [[7, 6, 1, 1], [60, 6, -1, 1], [7, 61, 1, -1], [60, 61, -1, -1]]) {
        part(() => {
          const v = bright ? 0.74 : 0.56;
          box(dx > 0 ? x : x - 11, dy > 0 ? y : y - 2, 12, 3, 1.2, BLUE, { v });
          box(dx > 0 ? x : x - 2, dy > 0 ? y : y - 11, 3, 12, 1.2, BLUE, { v, gy: 0, gx: -0.2 });
          ell(x + dx, y + dy, 0.9, 0.9, WHITE, { v: 0.95 });
        });
      }
    });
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
return scan_document_hi;
},
function(){
const tortilla_press_hi = (() => {
  // トルティーヤ押し器　12fps・48コマ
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

  const IRON = M("0e0a16 1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 f4f8ff", "stone", 0.05);
  const DOUGH = M("8a6440 b89466 cdb694 efe0bc fff4d4 ffffff", "paper", 0.09);

  function base() {
    part(() => { ell(16, 58, 4.2, 3.2, IRON, { b: -0.1 }); ell(46, 59, 4.2, 3.2, IRON, { b: -0.1 }); });
    part(() => {
      ell(31, 52, 23, 8, IRON, { v: 0.26 });
      cyl(8, 47.5, 47, 5, 0, IRON);
      ell(31, 47, 23, 8, IRON, { v: 0.62 });
      line(10, 52.6, 30, 57, 0.4, IRON, 0.5);
    });
    part(() => {
      ell(31, 47, 20.5, 6.4, IRON, { v: 0.3 });
      ell(31, 47.3, 19.6, 5.7, IRON, { v: 0.46 });
      ell(31, 47.2, 16.5, 4.8, IRON, { v: 0.34 });
      for (const rx of [6, 11]) {
        for (let a = 0; a < 90; a++) {
          const t = a * TAU / 90;
          ell(31 + Math.cos(t) * rx, 47.2 + Math.sin(t) * rx * 0.3, 0.3, 0.3, IRON, { v: Math.sin(t) > 0 ? 0.55 : 0.22 });
        }
      }
    });
  }
  function hinge() {
    part(() => {
      box(3, 41, 8, 10, 2, IRON, { v: 0.5 });
      box(4, 42, 2.4, 7, 1, IRON, { v: 0.66 });
      ell(7.4, 45, 1.8, 1.8, STEEL);
      line(6.4, 45, 8.4, 45, 0.45, DARK, 0.4);
    });
  }
  function top(a, push) {
    xf(-a, 9, 44, 0, push);
    part(() => {
      ell(31, 43, 22, 6.5, IRON, { v: 0.25 });
      cyl(9, 38.5, 45, 5, 0, IRON);
      ell(31, 39, 22, 6.5, IRON, { b: -0.02 });
      ell(31, 38.6, 17, 4.8, IRON, { v: 0.32 });
      ell(31, 38.4, 15.6, 4.2, IRON, { v: 0.52 });
      ell(31, 38.4, 13, 3.4, IRON, { b: -0.08 });
      ell(31, 38, 4.2, 1.9, IRON, { b: 0.1 });
      ell(29.6, 37.4, 1.4, 0.6, WHITE, { v: 0.85 });
    });
    part(() => {
      seg(46, 36, 57, 36, 2.7, 2.7, IRON, { b: 0.06 });
      line(47, 34.8, 56, 34.8, 0.6, IRON, 0.86);
      seg(53, 36, 59.5, 36, 3.5, 3.5, WOOD, { b: 0.04 });
      for (const x of [53.4, 55.4]) line(x, 32.9, x, 39.1, 0.5, WOOD, 0.3, { on: 1 });
    });
    xf();
  }

  function scene(f) {
    let a, dough;
    if (f < 10) { a = 0.7; dough = "ball"; }
    else if (f < 18) { a = 0.7 * (1 - (f - 9) / 9); dough = "ball"; }
    else if (f < 27) { a = 0; dough = "none"; }
    else if (f < 34) { a = 0.7 * (f - 26) / 8; dough = "flat"; }
    else if (f < 45) { a = 0.7; dough = "flat"; }
    else { a = 0.7; dough = "ball"; }
    const push = f >= 18 && f < 26 && f % 4 < 2 ? 1 : 0;
    cached("base", base);
    if (dough === "ball") cached("ball", () => part(() => {
      ell(31, 43, 7.6, 6.6, DOUGH, { b: 0.06 });
      for (let k = 0; k < 9; k++) ell(26 + h2(k, 3) * 10, 40 + h2(k, 4) * 7, 0.5, 0.4, DOUGH, { v: 0.42, on: 1 });
      line(29, 39, 33, 38.5, 0.5, DOUGH, 0.9, { on: 1 });
    }));
    if (dough === "flat") cached("flat", () => part(() => {
      ell(31, 47, 17.2, 5.5, DOUGH, { v: 0.62 });
      ell(31, 46.7, 15.8, 4.7, DOUGH, { v: 0.72 });
      ell(27, 45.5, 9, 2.4, DOUGH, { v: 0.83 });
      for (const [x, y] of [[22, 47], [28, 49], [36, 45], [41, 48], [33, 50], [25, 44], [39, 46], [30, 46]]) {
        ell(x + 1, y + 0.3, 1.6, 0.8, WOOD, { v: 0.62 });
        ell(x + 1.3, y + 0.4, 0.7, 0.4, WOOD, { v: 0.42 });
      }
    }));
    cached("hinge", hinge);
    cached("top" + Math.round(a * 1000) + "_" + push, () => top(a, push));
    if (f >= 18 && f < 23) {
      sparkle(58, 56, 2, "ffcb3d");
      sparkle(6, 57, 2, "ffcb3d");
      sparkle(34, 30, f - 17 > 3 ? 1 : 3, "ffcb3d");
    }
    if (f >= 34 && f < 46) {
      for (let k = 0; k < 3; k++) {
        const y = 40 - ((f + k * 4) % 12);
        const x = 22 + k * 10 + Math.sin((f + k * 3) * 0.8);
        part(() => {
          seg(x, y + 2.6, x + 0.9, y + 1.2, 0.5, 0.8, WHITE, { v: 0.86 });
          seg(x + 0.9, y + 1.2, x, y - 0.4, 0.8, 0.45, WHITE, { v: 0.94 });
        }, 0);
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
return tortilla_press_hi;
},
function(){
const antibody_hi = (() => {
  // Y字の抗体　12fps・48コマ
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

  const HEAVY = M("0f1640 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff", "paper", 0.07);
  const LIGHT = M("0c3a48 1c6a74 2e9aa0 4fc9c8 8ce8e0 e4fffa", "paper", 0.07);
  const GERM = M("3a0a4a 6a1a80 a033b0 d45ac8 f49ae0 ffd8f4", "stone", 0.08);

  function bead(x0, y0, x1, y1, r, m) {
    seg(x0, y0, x1, y1, r * 0.92, r * 0.92, m, { z: 1, b: -0.04 });
    for (let k = 0; k <= 4; k++) {
      const x = x0 + (x1 - x0) * k / 4, y = y0 + (y1 - y0) * k / 4;
      seg(x, y, x, y, r + 0.35, r + 0.35, m, { z: 1 });
      ell(x - r * 0.32, y - r * 0.38, r * 0.2, r * 0.17, m, { v: 0.94 });
    }
  }
  function body() {
    part(() => { bead(30, 56, 30, 41, 4.4, HEAVY); bead(30, 41, 17, 25, 4.4, HEAVY); });
    part(() => { bead(38, 56, 38, 41, 4.4, HEAVY); bead(38, 41, 51, 25, 4.4, HEAVY); });
    part(() => bead(10, 29, 21, 42, 3.4, LIGHT));
    part(() => bead(58, 29, 47, 42, 3.4, LIGHT));
    part(() => {
      for (const y of [44.4, 49.4]) {
        box(29, y, 11, 1.8, 0.9, GOLD, { v: 0.66 });
        ell(29.6, y + 0.4, 1.2, 1.2, GOLD);
        ell(39.4, y + 0.4, 1.2, 1.2, GOLD);
      }
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const by = Math.round(1.8 * Math.sin(ph) * Z) / Z;
    const bx = Math.round(1.2 * Math.sin(ph * 2) * Z) / Z;
    cached("body", body, bx, by);
    // 異物をつかまえる
    for (const [dir, lag] of [[-1, 0], [1, 24]]) {
      const t = (f + lag) % 48;
      const tipx = 34 + dir * 19 + bx, tipy = 19 + by;
      let x = tipx, y = tipy - 5, r = 6, show = true;
      if (t >= 24 && t < 30) r = 6 - (t - 23) * 0.8;
      else if (t >= 30 && t < 34) show = false;
      else if (t >= 34) {
        const k = (48 - t) / 14;
        x = tipx + dir * 3 * k; y = tipy - 5 + 16 * k; r = 5;
      }
      if (show) {
        part(() => {
          for (let k = 0; k < 8; k++) {
            const a = k * TAU / 8 + ph * 3 * dir;
            const ex = x + Math.cos(a) * (r + 1.5), ey = y + Math.sin(a) * (r + 1.5);
            seg(x, y, ex, ey, 0.9, 0.55, GERM);
            ell(ex, ey, 0.95, 0.95, GERM, { b: 0.08 });
          }
          ell(x, y, r, r, GERM);
          for (let k = 0; k < 4; k++) ell(x + Math.cos(k * 1.7 + 0.4) * r * 0.62, y + Math.sin(k * 1.7 + 0.4) * r * 0.62, r * 0.13, r * 0.13, GERM, { v: 0.32 });
          if (r > 4) {
            for (const s of [-2, 2]) {
              ell(x + s, y, 1.1, 1.3, DARK, { v: 0.15 });
              ell(x + s - 0.4, y - 0.5, 0.4, 0.4, WHITE, { v: 1 });
            }
            line(x - 1.2, y + 2.6, x, y + 2, 0.6, DARK, 0.2);
            line(x, y + 2, x + 1.2, y + 2.6, 0.6, DARK, 0.2);
          }
        });
      }
      part(() => {
        for (const s of [-7, 7]) {
          seg(tipx + s, tipy + 5, tipx + s * 0.93, tipy - 2, 2.5, 1.5, LIGHT, { b: 0.08 });
          ell(tipx + s * 0.93 - 0.4, tipy - 2.4, 0.5, 0.5, WHITE, { v: 0.95 });
        }
      });
      if (t < 8) {
        const s = 4 + t;
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 + 0.3;
          const px = Math.max(3, Math.min(64, x + Math.cos(a) * s * 1.2)), py = Math.max(3, y + Math.sin(a) * s);
          sparkle(px, py, t < 5 ? 1.2 : 0.5, "ffcb3d");
        }
      }
      if (t >= 30 && t < 34) sparkle(tipx, tipy - 5, t - 28, "4fc9c8");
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
return antibody_hi;
},
function(){
const space_suit_hi = (() => {
  // 白い船外活動服　12fps・48コマ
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

  const SUIT = M("3b3e58 5a5f78 8b93ad bcc4d8 e2e8f4 ffffff", "weave", 0.045);
  const VISOR = M("2e140e 73401f c8741a ffb026 ffe07a fffbd8");

  function behind() {
    part(() => {
      box(17, 21, 34, 26, 4, STEEL, { v: 0.6 });
      box(19, 23, 4, 20, 1.5, STEEL, { v: 0.72 });
      box(46, 23, 3, 22, 1.2, STEEL, { v: 0.45 });
      for (let y = 26; y < 42; y += 3) line(46.5, y, 48, y, 0.5, DARK, 0.4);
    });
    for (const s of [-1, 1]) {
      const b = s < 0 ? 0.03 : -0.07;
      part(() => {
        seg(34 + s * 6, 44, 34 + s * 9, 54, 5.2, 4.6, SUIT, { b });
        for (const y of [47.4, 52.6]) line(34 + s * (y - 40) - 4, y, 34 + s * (y - 40) + 4, y + 0.4, 0.5, SUIT, 0.4, { on: 1 });
        box(34 + s * 8 - 4, 49, 9, 2.2, 1, ORANGE, { v: 0.62 });
      });
      part(() => {
        ell(34 + s * 10, 56, 5.6, 4.1, STEEL, { b: 0.08 });
        box(34 + s * 10 - 5, 58, 11, 2.4, 1.1, STEEL, { v: 0.4 });
        for (let x = -3; x <= 4; x += 2.4) line(34 + s * 10 + x, 59, 34 + s * 10 + x, 60, 0.6, DARK, 0.4);
      });
    }
    part(() => {
      box(23, 28, 22, 21, 6, SUIT, { v: 0.74, gx: -0.3 });
      for (const [x0, y0, x1, y1] of [[25, 46, 30, 41], [43, 45, 39, 41], [30, 30, 31, 33]]) line(x0, y0, x1, y1, 0.5, SUIT, 0.46, { on: 1 });
      box(24, 44, 20, 3.2, 1, STEEL, { v: 0.62 });
      box(32, 44, 4, 3.2, 0.6, GOLD, { v: 0.68 });
      box(33.2, 45, 1.6, 1.2, 0.3, DARK, { v: 0.4, bev: 0 });
    });
  }
  function front() {
    part(() => {
      cyl(26, 27, 16, 4, 1.5, STEEL, { b: 0.04 });
      for (let x = 28; x < 41; x += 2.6) line(x, 27.5, x, 30, 0.4, DARK, 0.45);
    });
    part(() => {
      ell(34, 17, 13.2, 12.6, SUIT, { b: 0.08 });
      ell(34, 18, 10.4, 8.9, GOLD, { b: -0.1 });
      ell(34, 18, 9.4, 8, DARK, { v: 0.2 });
      shape(25, 10.5, 43, 26, VISOR, (lx, ly) => {
        const nx = (lx - 34) / 8.9, ny = (ly - 18.2) / 7.5, d = nx * nx + ny * ny;
        if (d > 1) return -99;
        let v = 0.56 - ny * 0.14 - nx * 0.1 - (d > 0.7 ? (d - 0.7) * 0.7 : 0);
        const horizon = 0.34 + nx * nx * 0.2;
        if (ny > horizon) v -= 0.2;
        if (Math.abs(ny - horizon) < 0.07) v += 0.2;
        if (Math.hypot(nx - 0.45, ny + 0.2) < 0.2) v += 0.18;
        return v;
      });
      line(28.4, 16.4, 31.6, 13, 1.5, VISOR, 0.96);
      line(27.8, 18.6, 28.2, 17.8, 1, VISOR, 0.96);
      line(36, 23, 41, 19, 0.7, VISOR, 0.82);
    });
    part(() => {
      for (const x of [21.5, 46.5]) {
        ell(x, 17, 2.4, 4.2, STEEL, { b: 0.06 });
        ell(x, 17, 1, 1.8, DARK, { v: 0.45 });
      }
      line(45, 9, 48, 6, 0.8, STEEL, 0.55);
      ell(48.2, 5.8, 1.1, 1.1, RED);
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const a = 0.3 * Math.sin(ph);
    const by = 1.5 * Math.sin(ph * 2);
    const blink = (f >> 3) % 3;
    spin(a, 34, 34, 0, by, () => {
      cached("behind", behind);
      // 腕
      for (const s of [-1, 1]) {
        const wave = s > 0 ? Math.round(3 * Math.sin(ph * 2)) : -Math.round(2 * Math.sin(ph * 2));
        const b = s < 0 ? 0.03 : -0.07;
        cached("arm" + s + "_" + wave, () => {
          part(() => {
            seg(34 + s * 11, 33, 34 + s * 18, 39, 5, 4.4, SUIT, { b });
            seg(34 + s * 18, 39, 34 + s * 21, 33 + wave, 4.4, 3.8, SUIT, { b });
            line(34 + s * 11, 30.6, 34 + s * 17, 35.6, 1.4, SUIT, 0.94, { on: 1 });
            line(34 + s * 13, 38, 34 + s * 16.4, 32.6, 2.2, RED, 0.55, { on: 1 });
            line(34 + s * 16, 41.6, 34 + s * 19.6, 37, 0.5, SUIT, 0.4, { on: 1 });
          });
          part(() => {
            ell(34 + s * 21.5, 30 + wave, 4.3, 4.5, STEEL, { b: 0.14 });
            ell(34 + s * 18.4, 30.6 + wave, 1.6, 2.4, STEEL, { b: 0.08 });
            for (const dx of [-1.4, 1]) line(34 + s * 21.5 + dx, 26.6 + wave, 34 + s * 21.5 + dx, 29 + wave, 0.4, STEEL, 0.35, { on: 1 });
            box(34 + s * 21 - 3, 33 + wave, 7, 2.2, 1, ORANGE, { v: 0.55 });
          });
        });
      }
      // 胸の装置
      cached("chest" + blink, () => part(() => {
        box(27, 34, 14, 9, 2, STEEL, { v: 0.7 });
        const lamps = [[29, RED, blink === 0], [33, GREEN, blink === 1], [37, BLUE, blink === 2]];
        for (const [x, m, lit] of lamps) {
          box(x - 0.4, 35.6, 2.9, 2.9, 0.9, DARK, { v: 0.35 });
          ell(x + 1, 37, 1.1, 1.1, m, { v: lit ? 0.88 : 0.24 });
          if (lit) ell(x + 0.6, 36.6, 0.45, 0.45, WHITE, { v: 1 });
        }
        box(29, 39.8, 10, 1.6, 0.6, DARK, { v: 0.4, bev: 0 });
        rect(29.6, 40.2, 3 + ((blink * 3) % 8), 0.7, GREEN, 0.75);
      }));
      cached("front", front);
    });
    for (const [x, y, o] of [[8, 10, 0], [58, 55, 12], [59, 9, 24], [9, 56, 36]]) {
      const t = (f + o) % 48;
      if (t < 8) sparkle(x, y, t < 4 ? 2 : 1, "7cbcf6");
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
return space_suit_hi;
},
function(){
const flight_stick_hi = (() => {
  // 飛行操縦スティック　12fps・48コマ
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

  const BASE = M("0e0a16 1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8", "stone", 0.05);
  const GRIP = M("07050c 15101f 251728 3b3e58 5a5f78 8b93ad", "weave", 0.05);
  const LAMP = M("0c3a48 1c6a74 2e9aa0 4fc9c8 b4f4ee ffffff");

  function base() {
    part(() => {
      ell(34, 57, 27, 6, BASE, { v: 0.2 });
      cyl(7, 49.5, 55, 8, 0, BASE, { b: -0.04 });
      ell(34, 50, 27, 8, BASE, { v: 0.6 });
      ell(34, 49.6, 25, 7, BASE, { v: 0.5 });
      ell(34, 49, 19, 5.5, BASE, { v: 0.3 });
      ell(34, 48.8, 17.4, 4.6, BASE, { v: 0.42 });
      for (const x of [10, 58]) { ell(x, 50, 1.1, 0.8, STEEL); line(x - 0.7, 50, x + 0.7, 50, 0.35, DARK, 0.4); }
    });
    for (const [x, m] of [[14, RED], [21, GOLD]]) part(() => {
      ell(x, 56.3, 2.8, 2.2, DARK, { v: 0.3 });
      ell(x, 55.7, 2.4, 1.8, m);
      ell(x - 0.9, 55.1, 0.6, 0.45, WHITE, { v: 1 });
    });
    part(() => box(43, 54.6, 13, 3.8, 0.8, DARK, { v: 0.3 }));
  }
  function stick() {
    part(() => cyl(31, 31, 7, 13, 1, STEEL));
    part(() => {
      poly([[27, 34], [42, 34], [40, 26], [43, 19], [44, 11], [38, 7], [29, 8], [25, 13], [27, 22], [28, 28]], GRIP, { v: 0.5, gx: -0.1 });
      seg(31, 12, 33, 31, 4.6, 4, GRIP, { on: 1, b: 0.04 });
      seg(38, 12, 37, 20, 4.5, 3.6, GRIP, { on: 1, b: -0.08 });
      line(29.4, 11.6, 28.6, 20, 0.9, GRIP, 0.82, { on: 1 });
      line(30, 24, 31.4, 31, 0.9, GRIP, 0.72, { on: 1 });
      for (let y = 22; y <= 30; y += 2.6) {
        line(34, y + 1, 40.6, y - 1.2, 0.7, GRIP, 0.16, { on: 1 });
        line(34, y + 1.8, 40.6, y - 0.4, 0.5, GRIP, 0.66, { on: 1 });
      }
    });
    part(() => {
      poly([[25, 17], [20, 19], [20, 24], [24, 28], [27, 26], [24, 22], [27, 20]], RED, { v: 0.55, gx: -0.2, gy: -0.3 });
      line(21, 20, 24.4, 18.6, 0.8, RED, 0.9);
    });
    part(() => {
      ell(36, 11, 4.8, 3.8, STEEL, { b: -0.04 });
      ell(36, 9.6, 2.4, 2, DARK, { b: 0.02 });
      for (const [dx, dy] of [[-0.9, 0], [0.9, 0], [0, -0.7], [0, 0.7]]) ell(36 + dx, 9.6 + dy, 0.35, 0.35, WHITE, { v: 0.7 });
    });
    part(() => {
      ell(30, 12, 2.3, 2.3, STEEL, { b: -0.1 });
      ell(30, 12, 1.7, 1.7, RED, { b: 0.04 });
      ell(29.4, 11.4, 0.5, 0.5, WHITE, { v: 1 });
    });
    part(() => {
      box(29, 33, 13, 3.2, 1, GOLD, { v: 0.68 });
      for (let x = 31; x < 41; x += 2.4) line(x, 33.6, x, 35.2, 0.4, GOLD, 0.35);
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const tilt = 0.26 * Math.sin(ph);
    const fb2 = Math.round(3 * Math.sin(ph * 2));
    cached("base", base);
    part(() => {
      box(44.4 + ((f >> 2) % 9), 55.2, 2.2, 2.6, 0.5, LAMP, { v: 0.78 });
    }, 0, 0);
    // 付け根の灯
    const dir = Math.atan2(Math.cos(ph * 2) * 0.8, Math.sin(ph));
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      const d = Math.abs(Math.atan2(Math.sin(a - dir), Math.cos(a - dir)));
      const x = 34 + Math.cos(a) * 16, y = 49 + Math.sin(a) * 4.5;
      part(() => {
        ell(x, y, 2, 1.4, LAMP, { v: d < 0.45 ? 0.92 : d < 1.2 ? 0.58 : 0.12 });
        if (d < 1.2) ell(x - 0.5, y - 0.3, 0.6, 0.4, WHITE, { v: 1 });
      }, 0);
      if (d < 0.45) sparkle(x, y, 2, "4fc9c8");
    }
    // じゃばら
    part(() => {
      for (const [dx, y, rx, ry] of [[0, 48, 11, 4], [8, 45, 8.5, 3.4], [15, 42, 6.5, 2.8]]) {
        ell(34 + tilt * dx, y, rx, ry, BASE, { v: 0.2 });
        ell(34 + tilt * dx, y - 0.7, rx - 0.6, ry - 0.8, BASE, { b: -0.08 });
      }
    });
    spin(tilt, 34, 49, 0, fb2, () => cached("stick", stick));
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
return flight_stick_hi;
},
function(){
const morning_kitchen_hi = (() => {
  // 朝日の台所　12fps・48コマ
  const S = 68, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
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

  const WALL = M("9c7f66 b89c80 cdb694 e4d2ac efe0bc fff8e4", "paper", 0.06);
  const SKY = M("3f86e0 7cbcf6 cbe8ff fff8e4 fff09a ffffff");
  const CURT = M("35061a 6e0f1e a3162a d02432 ec3d3c ff7a62", "weave", 0.06);
  const COPPER = M("4a1c0c 8a3a12 c2662a e8934a ffc47e fff0d0", "brush", 0.06);

  function back() {
    part(() => {
      box(5, 6, 58, 56, 3, WALL, { v: 0.66, gy: -0.1 });
      // 腰壁のタイル
      for (let y = 34.6; y < 47; y += 4) line(5, y, 62, y, 0.4, WALL, 0.42, { on: 1 });
      for (let j = 0; j < 3; j++) for (let x = 8 + (j % 2) * 3; x < 62; x += 6) line(x, 34.6 + j * 4, x, 38.6 + j * 4, 0.4, WALL, 0.42, { on: 1 });
    });
    part(() => {
      box(17, 9, 30, 27, 1, WOOD, { v: 0.66 });
      shape(18.5, 10.5, 44.5, 33.5, SKY, (lx, ly) => 0.1 + (ly - 10.5) / 23 * 0.78);
      ell(38, 21, 5.6, 5.6, SKY, { v: 0.86 });
      ell(38, 21, 4.4, 4.4, GOLD, { b: 0.22 });
      for (const [x, y, rx] of [[24, 15, 4.6], [27.6, 14, 3.2], [41, 14.4, 3]]) ell(x, y, rx, 1.6, WHITE, { b: 0.18 });
      clip = [31.5, 22, 17];
      for (const [x, y, rx, ry] of [[21, 31, 5, 4], [26, 31.5, 4, 3.5], [23, 29, 3, 3], [41, 32, 5, 3.6], [44, 30, 2.6, 3]]) ell(x, y, rx, ry, GREEN);
      clip = null;
      box(30.6, 11, 1.9, 23, 0.4, WOOD, { v: 0.7 });
      box(19, 21.6, 26, 1.9, 0.4, WOOD, { v: 0.7 });
      box(16, 34.6, 32, 2.6, 0.8, WOOD, { v: 0.78 });
    });
    glow((x, y) => { const d = x * 0.75 - y * 0.66; return y > 14 && y < 47 && ((d > -20 && d < -12) || (d > -8 && d < -4)); }, "fff8c8", 0.34);
  }
  function front() {
    // 流し台
    part(() => {
      box(6, 48, 56, 13, 1, WOOD, { v: 0.52 });
      box(6, 47.6, 56, 4.4, 1, STEEL, { v: 0.76 });
      for (const x of [9, 26, 43]) {
        box(x, 53, 16, 8, 1, WOOD, { v: 0.66 });
        box(x + 2, 54.6, 12, 5, 0.6, WOOD, { v: 0.56, bev: -0.7 });
        box(x + 7, 55.4, 2, 3, 0.9, GOLD, { v: 0.6 });
      }
    });
    part(() => { box(11, 47, 18, 4, 1.6, STEEL, { v: 0.4, bev: -0.8 }); ell(22, 49.4, 1.4, 0.7, DARK, { v: 0.4 }); });
    part(() => {
      cyl(17, 38, 3, 10, 1, STEEL, { b: 0.08 });
      seg(18.2, 39.4, 24.6, 39.4, 1.5, 1.5, STEEL, { b: 0.1 });
      seg(24.8, 39.6, 24.8, 42, 1.3, 1.2, STEEL);
      ell(18.2, 45, 2.2, 1.2, GOLD);
    });
    // コンロと赤いやかん
    part(() => {
      box(34, 47, 23, 3.2, 0.8, DARK, { v: 0.5 });
      box(38, 45.8, 15, 1.4, 0.6, ORANGE, { v: 0.6 });
    });
    part(() => {
      for (let k = 0; k <= 20; k++) {
        const a = Math.PI + k * Math.PI / 20;
        ell(45 + Math.cos(a) * 7, 38 + Math.sin(a) * 6, 1.1, 1.1, DARK, { b: 0.1 });
      }
    });
    part(() => {
      seg(39, 42, 33, 36, 2.5, 1.3, RED);
      ell(45, 42, 9.6, 6.1, RED);
      box(37, 45, 17, 2.4, 1, RED, { v: 0.3 });
      ell(41.6, 39.6, 2.4, 1.3, RED, { v: 0.86 });
      ell(40.8, 39.2, 1, 0.7, WHITE, { v: 1 });
      ell(33, 36, 1.3, 1, DARK, { v: 0.4 });
      line(48, 45, 52, 42, 0.7, RED, 0.62);
    });
    part(() => {
      box(41.6, 35, 7, 2.2, 1, DARK, { v: 0.45 });
      ell(45, 34, 1.9, 1.5, GOLD);
    });
    glow((x, y) => y > 46 && ((x * 0.75 - y * 0.66 > -20 && x * 0.75 - y * 0.66 < -12) || (x * 0.75 - y * 0.66 > -8 && x * 0.75 - y * 0.66 < -4)), "fff8c8", 0.2);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    cached("back", back);
    cached("curtain" + (f % 24), () => curtains((f % 24) * TAU / 48));
    cached("rod", () => part(() => {
      seg(10.5, 8.5, 57.5, 8.5, 1.1, 1.1, WOOD, { b: -0.05 });
      ell(10, 8.5, 1.8, 1.8, GOLD); ell(58, 8.5, 1.8, 1.8, GOLD);
      box(48, 13.6, 14, 2, 0.6, STEEL, { v: 0.55 });
    }));
    hanging(f, ph);
  }
  function curtains(ph) {
    for (const s of [-1, 1]) {
      part(() => {
        const at = ly => {
          const k = Math.max(0, Math.min(1, (ly - 9) / 24));
          const sway = 2.5 * k * Math.sin(ph * 2 - k * 2.5 + (s > 0 ? 0.8 : 0));
          const w = 9 - 3 * Math.sin(k * Math.PI);
          return [(s < 0 ? 14 : 51 - w) + sway - 0.5, w];
        };
        shape(11, 9, 54, 32.8, CURT, (lx, ly) => {
          if (s < 0 && lx > 27) return -99;
          if (s > 0 && lx < 38) return -99;
          const [x0, w] = at(ly), u = (lx - x0) / w;
          if (u < 0 || u > 1) return -99;
          const hem = ly > 32.8 - 0.7 * Math.abs(Math.sin(u * 3 * Math.PI)) ? -99 : 0;
          return hem < -9 ? -99 : 0.52 + 0.24 * Math.sin(u * TAU * 2.6 + 0.6) - u * 0.1;
        });
        shape(11, 29.8, 54, 31.6, GOLD, (lx, ly) => {
          const [x0, w] = at(ly), u = (lx - x0) / w;
          return u < 0 || u > 1 || (s < 0 && lx > 27) || (s > 0 && lx < 38) ? -99 : 0.66 + 0.2 * Math.sin(u * TAU * 2.6 + 0.6);
        });
      }, 0.05);
    }
  }
  function hanging(f, ph) {
    // 吊り鍋
    const sw = 1.4 * Math.sin(ph);
    part(() => {
      line(55, 15.6, 55 + sw, 25, 0.8, DARK, 0.4);
      ell(55, 15.8, 0.9, 0.9, GOLD);
    });
    part(() => {
      ell(55 + sw, 29, 5.6, 5.6, COPPER);
      box(49.8 + sw, 23.8, 11.4, 2.8, 1, COPPER, { v: 0.72 });
      ell(53 + sw, 29.4, 0.8, 2, COPPER, { v: 0.95 });
      for (const dx of [-2.6, 0, 2.6]) ell(55 + sw + dx, 25.2, 0.4, 0.4, GOLD, { v: 0.9 });
    });
    cached("front", front);
    const dr = f % 12;
    if (dr < 5) part(() => { seg(24.8, 43 + dr, 24.8, 44 + dr, 0.5, 0.9, BLUE, { b: 0.18 }); }, 0);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8) % 24) / 24;
      const x = 32 - t * 3 + Math.sin(t * TAU + k) * 2, y = 33 - t * 17;
      part(() => {
        ell(x, y, 1.2 + t * 1.5, 1.2 + t * 1.2, WHITE, { b: 0.18 });
        ell(x + 1 + t, y + 1, 0.8 + t, 0.8 + t * 0.8, WHITE, { b: 0.1 });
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
return morning_kitchen_hi;
},
function(){
const updraft_vent_hi = (() => {
  // 上昇気流の吹き出し口　12fps・48コマ
  const S = 68, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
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

  const ROCK = M("1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 e2e8f4", "stone", 0.13);
  const AIR = M("3f86e0 7cbcf6 cbe8ff e8f6ff ffffff");
  const LEAF = M("5a1e0a 8a3a12 c85a14 f08a24 ffb648 ffe29a", "paper", 0.06);

  function vent() {
    part(() => {
      ell(34, 55, 26, 7, ROCK, { v: 0.2 });
      cyl(8, 49, 53, 6, 0, ROCK, { b: -0.2 });
      ell(34, 49, 26, 9, ROCK, { v: 0.34 });
    });
    for (let k = 0; k < 11; k++) {
      const a = k * TAU / 11 + 0.15;
      const x = 34 + Math.cos(a) * 20, y = 49 + Math.sin(a) * 6.4;
      part(() => {
        ell(x, y, 6.2, 3.7, ROCK, { b: k % 3 === 0 ? 0.08 : -0.03 });
        line(x - 2 + (k % 3), y - 1.6, x + (k % 2), y + 0.4, 0.4, ROCK, 0.3, { on: 1 });
        if (k % 4 === 1) for (let j = 0; j < 5; j++) ell(x - 3 + j * 1.3, y - 2.4 + h2(k, j), 1.1, 0.8, GREEN, { b: -0.04 });
      }, 0.1);
    }
    part(() => {
      ell(34, 49, 15.2, 4.7, ROCK, { v: 0.22 });
      ell(34, 49.7, 13, 3.6, DARK, { v: 0.3 });
      ell(34, 50.4, 10.6, 2.6, DARK, { v: 0.08 });
      ell(34, 48, 7, 1, AIR, { v: 0.2 });
    });
    part(() => {
      for (const [x, y] of [[13, 56], [30, 59], [49, 57]]) {
        for (const [dx, h] of [[-1, 2.6], [0.5, 3.4], [2, 2.2]]) seg(x + 0.5, y + 1.4, x + dx * 1.4, y + 1 - h, 0.9, 0.35, GREEN, { b: 0.1 });
      }
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    cached("vent", vent);
    // 風の筋
    for (let k = 0; k < 4; k++) {
      const bx = [24, 31, 38, 45][k];
      const X = y => bx + Math.sin(y * 0.22 + k * 1.7) * 2.4 + (bx - 34) * (49 - y) / 80;
      const head = 48 - ((f * 2 + k * 13) % 48);
      part(() => {
        for (let j = 0; j < 3; j++) {
          const h = head + j * 16 > 48 ? head + j * 16 - 48 : head + j * 16;
          for (let i = 0; i < 11; i += 1.5) {
            const y = h + i;
            if (y < 8 || y > 49) continue;
            const r0 = 1.45 * (1 - i / 14), y2 = Math.min(49, y + 1.5);
            seg(X(y), y, X(y2), y2, r0, r0 * 0.85, AIR, { v: 0.96 - i * 0.06 });
          }
          if (h > 10 && h < 46) glint(X(h + 5) + 2.6, h + 5, "cbe8ff");
        }
      }, 0);
    }
    // 舞い上がる葉と羽根
    const items = [[0, "leaf", GREEN], [0.2, "feather", WHITE], [0.4, "leaf", LEAF], [0.6, "leaf", GREEN], [0.8, "feather", AIR]];
    items.forEach(([off, kind, m], n) => {
      const t = (f / 48 + off) % 1;
      const y = 47 - t * 38;
      const x = 34 + Math.sin(t * TAU * 1.5 + n * 2) * (6 + t * 15);
      const a = t * TAU * 3 + n;
      const c = Math.cos(a), s = Math.sin(a), len = t < 0.08 || t > 0.93 ? 3 : 5.2;
      const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
      part(() => {
        if (kind === "leaf") {
          poly([P(-len, 0), P(-len * 0.45, 2.4), P(len * 0.2, 2.7), P(len, 0), P(len * 0.2, -2.7), P(-len * 0.45, -2.4)], m, { v: 0.56 });
          poly([P(-len, 0), P(-len * 0.45, 2.4), P(len * 0.2, 2.7), P(len, 0)], m, { v: 0.74 });
          line(...P(-len - 1.2, 0), ...P(len - 1, 0), 0.55, m, 0.3);
          for (const u of [-0.45, -0.05, 0.35]) {
            line(...P(len * u, 0), ...P(len * u + 1.4, 1.8), 0.35, m, 0.42, { on: 1 });
            line(...P(len * u, 0), ...P(len * u + 1.4, -1.8), 0.35, m, 0.38, { on: 1 });
          }
        } else {
          seg(...P(-len * 0.6, 0), ...P(len * 0.3, 0), 2.5, 2.1, m, { b: 0.14 });
          seg(...P(len * 0.3, 0), ...P(len, -0.4), 2.1, 0.5, m, { b: 0.14 });
          for (let u = -0.5; u < 0.6; u += 0.3) {
            line(...P(len * u, 0), ...P(len * u + 1.6, 2), 0.35, m, 0.45, { on: 1 });
            line(...P(len * u, 0), ...P(len * u + 1.6, -2), 0.35, m, 0.45, { on: 1 });
          }
          line(...P(-len - 1.4, 0.2), ...P(len * 0.8, -0.2), 0.6, STEEL, 0.6);
        }
      }, 0.08);
    });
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
return updraft_vent_hi;
}
]);
