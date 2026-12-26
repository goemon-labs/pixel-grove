window.pixelBatch("5861-hi",[
function(){
const monocle_chain_hi = (() => {
  // 金鎖の片眼鏡　12fps・48コマ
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

  const LENS = M("2a55b0 3f86e0 7cbcf6 a8d8fc cbe8ff ffffff");

  function glass() {
    const cx = 27, cy = 26;
    // 金縁
    part(() => {
      ell(cx, cy, 21.2, 21.2, GOLD, { v: 0.2 });
      shape(cx - 21, cy - 21, cx + 21, cy + 21, GOLD, (lx, ly) => {
        const dx = lx - cx, dy = ly - cy, d = Math.hypot(dx, dy);
        if (d > 20.8 || d < 15) return -99;
        const s = (d - 18) / 2.9;
        return light((dx / d) * s, (dy / d) * s, Math.sqrt(Math.max(0, 1 - s * s))) + 0.04 + 0.14 * Math.sin(Math.atan2(dy, dx) * 2 + 0.7);
      });
      for (let k = 0; k < 40; k++) {
        const a = k * TAU / 40;
        ell(cx + Math.cos(a) * 19.4, cy + Math.sin(a) * 19.4, 0.55, 0.55, GOLD, { v: k % 2 ? 0.3 : 0.9 });
      }
    }, 0.08);
    part(() => {
      shape(cx - 16, cy - 16, cx + 16, cy + 16, LENS, (lx, ly) => {
        const nx = (lx - cx) / 15.6, ny = (ly - cy) / 15.6, d = nx * nx + ny * ny;
        if (d > 1) return -99;
        let v = 0.46 + (nx + ny) * 0.14 + d * -0.06;
        if (d > 0.84) v -= (d - 0.84) * 1.6;
        return v;
      });
      for (let k = 0; k < 40; k++) {
        const a = 2.9 + k * 0.045;
        ell(cx + Math.cos(a) * 12.4, cy + Math.sin(a) * 12.4, 0.8 - Math.abs(k - 20) * 0.02, 0.8 - Math.abs(k - 20) * 0.02, LENS, { v: 1 });
      }
      for (let k = 0; k < 20; k++) {
        const a = 0.25 + k * 0.05;
        ell(cx + Math.cos(a) * 12.4, cy + Math.sin(a) * 12.4, 0.55, 0.55, LENS, { v: 0.86 });
      }
      ell(cx - 7, cy - 8, 1.6, 1.1, WHITE, { v: 1 });
    }, 0);
    part(() => {
      ell(45, cy + 7, 3.4, 3.4, GOLD);
      ell(45, cy + 7, 1.3, 1.3, GOLD, { v: 0.18 });
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const by = Math.round(Math.sin(ph) * Z) / Z;
    const cx = 27, cy = 26 + by;
    const sway = Math.sin(ph * 2);
    // 鎖
    const p0 = [44, cy + 8], p1 = [44 + sway * 4, 58], p2 = [56 + sway * 3, 58], p3 = [57 + sway * 3, 34 + by];
    const bez = t => {
      const u = 1 - t;
      return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
    };
    for (let k = 0; k <= 22; k++) {
      const [x, y] = bez(k / 22);
      const [x2, y2] = bez(Math.min(1, k / 22 + 0.02)), [x1, y1] = bez(Math.max(0, k / 22 - 0.02));
      const a = Math.atan2(y2 - y1, x2 - x1), ca = Math.cos(a), sa = Math.sin(a);
      part(() => {
        if (k % 2) {
          shape(x - 2.6, y - 2.6, x + 2.6, y + 2.6, GOLD, (lx, ly) => {
            const u = (lx - x) * ca + (ly - y) * sa, v = -(lx - x) * sa + (ly - y) * ca;
            const d = Math.hypot(u / 2.5, v / 1.9);
            if (d > 1 || d < 0.4) return -99;
            return 0.62 - (lx - x) * 0.12 - (ly - y) * 0.16;
          });
        } else {
          seg(x - ca * 1.7, y - sa * 1.7, x + ca * 1.7, y + sa * 1.7, 0.85, 0.85, GOLD, { b: 0.08 });
        }
      }, 0.1);
    }
    const ex = p3[0], ey = p3[1];
    part(() => {
      cyl(ex - 3, ey - 9, 7, 9, 2, GOLD);
      box(ex - 3, ey - 4, 7, 1.8, 0.4, GOLD, { v: 0.36 });
      ell(ex, ey - 10.2, 2.5, 2.1, GOLD, { b: 0.08 });
      ell(ex - 0.8, ey - 10.8, 0.6, 0.5, WHITE, { v: 1 });
    });
    cached("glass", glass, 0, by);
    // 走る光
    const pos = -30 + (f % 24) * 3;
    clip = [cx, cy, 15.2];
    part(() => {
      shape(cx - 16, cy - 16, cx + 16, cy + 16, LENS, (lx, ly) => {
        const d = (lx - cx) + (ly - cy) - pos;
        if (!((d > 0 && d < 6) || (d > 8.6 && d < 10.6))) return -99;
        const nx = (lx - cx) / 15.6, ny = (ly - cy) / 15.6;
        return 0.74 + (nx + ny) * 0.1 + (d > 1.5 && d < 4 ? 0.2 : 0) - (nx * nx + ny * ny) * 0.08;
      });
    }, 0, 0);
    clip = null;
    if (f % 24 >= 14 && f % 24 < 20) sparkle(12, cy - 15, f % 24 < 17 ? 3 : 2, "ffcb3d");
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
return monocle_chain_hi;
},
function(){
const flexatone_hi = (() => {
  // ひゅるひゅるフレクサトーン　12fps・48コマ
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

  const BALL = M("2e140e 4a2416 73401f a5652f cc8d4b ffe2ae", "wood", 0.1);
  const LEATHER = M("2e140e 4a2416 73401f a5652f cc8d4b ebbd7c", "stone", 0.08);

  function frame3() {
    part(() => {
      seg(31, 48, 23, 38, 1.7, 1.7, STEEL); seg(23, 38, 34, 35, 1.7, 1.7, STEEL);
      seg(37, 48, 45, 38, 1.7, 1.7, STEEL, { b: 0.08 }); seg(45, 38, 34, 35, 1.7, 1.7, STEEL, { b: 0.08 });
      seg(34, 35, 34, 48, 1.5, 1.5, STEEL, { b: -0.15 });
    });
  }
  function grip() {
    part(() => { box(30, 45.6, 9, 3.6, 1, GOLD, { v: 0.66 }); });
    part(() => {
      cyl(29, 49, 11, 13, 4, LEATHER, { b: 0.02 });
      for (let y = 51; y < 61; y += 2.6) {
        line(29, y + 1, 39.6, y - 0.6, 0.6, LEATHER, 0.2, { on: 1 });
        line(29, y + 1.7, 39.6, y + 0.1, 0.45, LEATHER, 0.78, { on: 1 });
      }
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const bend = Math.sin(ph * 4);
    const tip = bend * 4;
    cached("frame", frame3);
    // しなる鋼板
    part(() => {
      const mid = ly => { const k = (38 - ly) / 31; return 34 + tip * k * k; };
      shape(22, 6.5, 46, 38.5, STEEL, (lx, ly) => {
        const k = (38 - ly) / 31, w = 7.3 - 4.2 * k;
        const u = (lx - mid(ly) + w) / (2 * w);
        if (u < 0 || u > 1) return -99;
        let v = 0.92 - u * 0.56 + 0.14 * Math.sin(u * 9 + 1);
        const band = ((ly + f) % 14 + 14) % 14;
        if (band < 3 && u > 0.14 && u < 0.62) v += 0.22;
        if (u > 0.93) v += 0.2;
        return v;
      });
    }, 0.07);
    part(() => {
      box(26, 35, 17, 4.2, 1.4, GOLD, { v: 0.68 });
      for (const x of [28, 40]) { ell(x, 37, 1.4, 1.4, GOLD, { b: -0.1 }); line(x - 0.8, 37, x + 0.8, 37, 0.4, DARK, 0.45); }
    });
    // 二つの玉
    for (const s of [-1, 1]) {
      const k = (38 - 20) / 31;
      const plate = 34 + tip * k * k;
      const gap = 8 + 7 * Math.max(0, -s * bend);
      const bx = plate + s * gap, by = 20 + Math.max(0, -s * bend) * 3;
      part(() => {
        seg(34 + s * 6, 36, 34 + s * 11, 28, 0.7, 0.7, STEEL);
        seg(34 + s * 11, 28, bx, by + 2, 0.7, 0.7, STEEL, { b: 0.1 });
      });
      part(() => {
        ell(bx, by, 5.1, 5.1, BALL);
        ell(bx - 1.8, by - 2, 1.3, 1, BALL, { v: 0.98 });
      });
      if (s * bend > 0.6) sparkle(plate + s * 4, 14, 2, "ffcb3d");
    }
    cached("grip", grip);
    // 波打つ音の線
    for (const s of [-1, 1]) {
      for (let n = 0; n < 2; n++) {
        const x0 = 34 + s * (22 + n * 6);
        part(() => {
          const top = 12 + n * 4, bot = 34 - n * 2;
          for (let y = top; y < bot; y += 1.2) {
            const X = yy => x0 + 1.8 * Math.sin(yy * 0.6 + ph * 6 * s + n * 2);
            const taper = 0.5 + 0.6 * Math.sin((y - top) / (bot - top) * Math.PI);
            seg(X(y), y, X(y + 1.2), y + 1.2, taper, taper, n ? BLUE : GOLD, { v: n ? 0.76 : 0.7 });
          }
        }, 0.08);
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
return flexatone_hi;
},
function(){
const cpap_machine_hi = (() => {
  // 睡眠時無呼吸の送気装置　12fps・48コマ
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

  const CASE = M("3b3e58 5a5f78 8b93ad bcc4d8 e2e8f4 ffffff", "paper", 0.035);
  const SILI = M("1c2f6e 3f86e0 7cbcf6 a8d8fc cbe8ff ffffff");
  const LCD = M("0a1438 0f1a48 1c2f6e 2a55b0");
  const WAVE = M("0c3a48 2e9aa0 4fc9c8 b4f4ee ffffff");

  function unit() {
    part(() => {
      box(6, 40, 34, 21, 5, CASE, { v: 0.6, gx: -0.16 });
      box(6, 40, 34, 6.4, 3, CASE, { v: 0.78 });
      line(9, 41.4, 35, 41.4, 0.5, CASE, 1);
      box(7, 55.6, 32, 4.6, 2, CASE, { v: 0.42, bev: 0.6 });
      for (let x = 29; x < 38; x += 1.6) line(x, 43, x, 45, 0.55, CASE, 0.3);
    });
    part(() => {
      box(9.4, 46.4, 17.2, 10.2, 1.4, DARK, { v: 0.45 });
      box(10, 47, 16, 9, 0.8, LCD, { v: 0.55, bev: -0.7 });
      for (let y = 49; y < 55; y += 2) line(11, y, 24.6, y, 0.3, LCD, 0.78);
    });
    part(() => {
      ell(33, 50, 4.2, 4.2, STEEL, { b: -0.06 });
      ell(33, 50, 3, 3, STEEL, { b: 0.1 });
      for (let k = 0; k < 10; k++) ell(33 + Math.cos(k * TAU / 10) * 3.7, 50 + Math.sin(k * TAU / 10) * 3.7, 0.3, 0.3, DARK, { v: 0.5 });
    });
    part(() => { box(19, 37, 9, 5, 2, STEEL, { v: 0.45 }); box(20, 37.6, 6, 1.2, 0.6, STEEL, { v: 0.7, bev: 0 }); });
  }
  function mask() {
    part(() => {
      seg(51, 24, 60, 14, 1.8, 1.6, BLUE, { b: -0.04 }); seg(52, 33, 60, 40, 1.8, 1.6, BLUE, { b: -0.1 });
      ell(60, 14, 1.3, 1.3, GOLD);
      ell(60, 40, 1.3, 1.3, GOLD);
    });
    part(() => {
      poly([[46, 18], [52, 19], [59, 34], [56, 38], [43, 37], [41, 32]], SILI, { v: 0.56, gx: -0.24, gy: -0.2 });
      poly([[46.4, 20], [50, 21], [52, 31], [44, 33]], SILI, { v: 0.72 });
      line(45, 30, 49, 22, 1.2, SILI, 1);
      line(53.4, 27, 56.4, 33.4, 0.6, SILI, 0.84);
    });
    part(() => {
      ell(50, 36, 10.2, 3.7, SILI, { b: -0.08 });
      ell(50, 35.6, 7.6, 2, SILI, { v: 0.36 });
    });
    part(() => {
      ell(47, 22, 4.6, 4.6, CASE);
      ell(47, 22, 2.6, 2.6, STEEL, { b: -0.06 });
      ell(47, 22, 1.5, 1.5, DARK, { v: 0.25 });
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const breath = Math.sin(ph * 2);
    // 蛇腹の管
    const p0 = [23, 40], p1 = [18, 6], p2 = [42, 5], p3 = [47, 22];
    const bez = t => {
      const u = 1 - t;
      return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
    };
    const r = 3.4 + 0.6 * breath;
    cached("tube" + (f % 24), () => part(() => {
      let a = bez(0);
      for (let k = 1; k <= 30; k++) {
        const b = bez(k / 30);
        seg(a[0], a[1], b[0], b[1], r, r, CASE, { z: 1, b: -0.03 });
        a = b;
      }
      for (let k = 1; k < 30; k += 2) {
        const [x, y] = bez(k / 30), [x2, y2] = bez((k + 0.5) / 30);
        const len = Math.hypot(x2 - x, y2 - y) || 1;
        const nx = -(y2 - y) / len, ny = (x2 - x) / len, tx = (x2 - x) / len, ty = (y2 - y) / len;
        line(x - nx * r, y - ny * r, x + nx * r, y + ny * r, 0.7, STEEL, 0.34, { on: 1 });
        line(x - nx * r * 0.8 + tx, y - ny * r * 0.8 + ty, x + nx * r * 0.8 + tx, y + ny * r * 0.8 + ty, 0.5, CASE, 0.94, { on: 1 });
      }
    }));
    cached("unit", unit);
    // 液晶の波形とつまみ
    part(() => {
      const Y = x => 51.2 - 2.4 * Math.sin((x - 11) * 0.55 - ph * 4);
      for (let x = 11; x < 24.4; x += 0.8) line(x, Y(x), x + 0.8, Y(x + 0.8), 1, WAVE, 0.62);
      line(33, 50, 33 + Math.cos(ph) * 2.6, 50 + Math.sin(ph) * 2.6, 0.8, DARK, 0.3);
      ell(30.8, 57.4, 0.9, 0.9, GREEN, { v: f % 24 < 12 ? 0.88 : 0.55 });
      ell(34.8, 57.4, 0.9, 0.9, STEEL, { v: 0.3 });
    }, 0, 0);
    cached("mask", mask);
    // 息の波
    for (let n = 0; n < 3; n++) {
      const y = 44 + n * 5 + breath * 2;
      const w = 5 + n * 2;
      part(() => {
        const Y = x => y + Math.sin(x * 0.7 + ph * 4 + n) + 0.4;
        for (let x = -w; x < w; x += 1) {
          const rr = 0.95 - 0.45 * Math.abs(x + 0.5) / w;
          seg(51 + x, Y(x), 52 + x, Y(x + 1), rr, rr, BLUE, { v: 0.9 - n * 0.14 });
        }
      }, 0.05);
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
return cpap_machine_hi;
},
function(){
const ping_marker_hi = (() => {
  // 地点を知らせるピン合図　12fps・48コマ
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

  const PIN = M("6a2a08 a8561a d98a1e ffc22e ffe566 fff9c0 ffffff");
  const RING = M("8a3a12 c2701a ffcb3d fff09a ffffff");

  function marker() {
    const w = 16;
    part(() => {
      poly([[34, 10], [34 + w, 29], [34, 51], [34 - w, 29]], PIN, { v: 0.3 });
      poly([[34, 10], [34, 29], [34 - w, 29]], PIN, { v: 0.8, gx: -0.1 });
      poly([[34, 29], [34, 51], [34 - w, 29]], PIN, { v: 0.6, gy: -0.16 });
      poly([[34, 10], [34 + w, 29], [34, 29]], PIN, { v: 0.54, gy: -0.16 });
      poly([[34, 29], [34 + w, 29], [34, 51]], PIN, { v: 0.34, gy: -0.16 });
      line(34, 10.6, 34 - w + 0.6, 29, 1, PIN, 0.98, { on: 1 });
      line(34, 11, 34, 50, 0.45, PIN, 0.72, { on: 1 });
      line(19, 29, 49, 29, 0.45, PIN, 0.74, { on: 1 });
    }, 0.1);
    part(() => {
      poly([[34, 18.4], [42.6, 29], [34, 39.6], [25.4, 29]], PIN, { v: 0.16 });
      poly([[34, 20], [34, 29], [27, 29]], ORANGE, { v: 0.72 });
      poly([[34, 29], [34, 38], [27, 29]], ORANGE, { v: 0.56 });
      poly([[34, 20], [41, 29], [34, 29]], ORANGE, { v: 0.48 });
      poly([[34, 29], [41, 29], [34, 38]], ORANGE, { v: 0.34 });
    }, 0);
    part(() => {
      ell(34, 29, 4, 4, GOLD, { b: -0.14 });
      ell(34, 29, 3, 3, WHITE, { b: 0.14 });
      ell(33, 28, 1, 1, WHITE, { v: 1 });
    });
    part(() => line(33, 13.4, 23.6, 25.4, 0.8, WHITE, 1), 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const hop = Math.round(6 * Math.abs(Math.sin(ph * 2)) * Z) / Z;
    // 波紋
    for (let k = 0; k < 3; k++) {
      const t = ((f % 24) / 24 + k / 3) % 1;
      const rx = 8 + t * 20, ry = rx * 0.34, th = 1.9 - t * 1.1;
      part(() => {
        shape(34 - rx - 1, 51 - ry - 1, 34 + rx + 1, 51 + ry + 2, RING, (lx, ly) => {
          const dx = lx - 34, dy = ly - 51, e = Math.hypot(dx / rx, dy / ry);
          if (e === 0) return -99;
          const dist = Math.abs(e - 1) * Math.hypot(dx, dy) / e;
          if (dist > th * 0.62) return -99;
          return 0.86 - t * 0.5 - dy * 0.012 + (dist < 0.3 ? 0.12 : 0);
        });
      }, 0.06);
    }
    part(() => ell(34, 51, 7 - hop * 0.5, 2.6 - hop * 0.15, ORANGE, { v: 0.2 }), 0);
    cached("marker", marker, 0, -hop);
    const sh = f % 24;
    if (sh < 12) {
      part(() => {
        shape(18, 10 - hop, 50, 51 - hop, WHITE, (lx, ly) => {
          const y = ly + hop;
          if (Math.abs(lx - 34) / 15.4 + Math.abs(y - 29) / (y < 29 ? 18.4 : 21.4) > 1) return -99;
          const d = lx + y - 34 - sh * 4;
          return d > 0 && d < 2.6 ? 1 : d > 4 && d < 5 ? 0.9 : -99;
        });
      }, 0, 0);
    }
    // 落下の勢い線
    if (hop > 2) {
      for (const [x, len] of [[18, 7], [50, 7], [24, 4], [44, 4]]) {
        const y = 14 - (len === 4 ? 6 : 0) + 4 - hop;
        part(() => seg(x + 0.5, y, x + 0.5, y + len, 0.35, 1.1, RING, { v: 0.86 }), 0.06);
      }
    } else {
      for (const [x, y] of [[15, 45], [53, 45], [21, 40], [47, 40]]) sparkle(x, y, 2 - (hop > 1 ? 1 : 0), "ffcb3d");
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
return ping_marker_hi;
},
function(){
const saihai_tassel_hi = (() => {
  // 武将の采配　12fps・48コマ
  const S = 76, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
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

  const PAPER = [M("6a3a0c a8661a cf8d1e ffcb3d fff09a fffbd8", "paper", 0.07), M("4a2406 8a5212 cf8d1e e8ac2a ffdc60 fff6b0", "paper", 0.07),
    M("8a5212 cf8d1e ffcb3d ffe468 fff6a8 ffffff", "paper", 0.07)];
  const LACQ = M("05030a 0f0a18 1b1226 2e2840 5a5f78 bcc4d8");

  function tassel(ph) {
    const th = 0.33 * Math.sin(ph * 2);
    const vel = Math.cos(ph * 2);
    const px = 34, py = 57;
    const hx = px + Math.sin(th) * 21, hy = py - Math.cos(th) * 21;
    const spread = 0.82 + 0.3 * Math.abs(vel);
    const strand = (k, m, len, n) => {
      let a = th - vel * 0.3 + k * spread;
      a = Math.max(-1.3, Math.min(1.3, a));
      const cx = hx + Math.sin(a) * len, cy = hy - Math.cos(a) * len;
      const ex = cx + Math.sin(a) * len * 0.62 - vel * 2, ey = cy - Math.cos(a) * len * 0.45 + 17;
      const at = t => {
        const u = 1 - t;
        return [u * u * hx + 2 * u * t * cx + t * t * ex, u * u * hy + 2 * u * t * cy + t * t * ey];
      };
      part(() => {
        let o = [hx, hy];
        for (let i = 1; i <= 8; i++) {
          const p = at(i / 8);
          seg(o[0], o[1], p[0], p[1], 1.75 - i * 0.05, 1.7 - i * 0.05, m, { z: 1, b: i > 6 ? 0.1 : -0.02 });
          o = p;
        }
        // 紙を裂いた細い筋
        for (let i = 2; i <= 7; i++) {
          const p = at(i / 8), q = at((i + 0.8) / 8);
          line(p[0] + ((i + n) % 3 - 1) * 0.5, p[1], q[0] + ((i + n) % 3 - 1) * 0.5, q[1], 0.4, m, (i + n) % 2 ? 0.94 : 0.42, { on: 1 });
        }
      }, 0.06);
    };
    [-1.3, -0.9, -0.45, 0, 0.45, 0.9, 1.3].forEach((k, i) => strand(k, PAPER[i % 2 ? 0 : 1], 15.5, i));
    [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1].forEach((k, i) => strand(k, PAPER[i % 2 ? 2 : 0], 11, i + 1));
    [-0.5, 0.5, 0].forEach((k, i) => strand(k, PAPER[i % 2 ? 0 : 2], 6, i));
    // 黒塗りの柄
    xf(th, px, py);
    part(() => {
      cyl(31, 38, 7, 23, 2, LACQ, { b: -0.04 });
      line(32.6, 45, 32.6, 53, 0.8, LACQ, 0.96);
      for (const y of [42, 55]) {
        cyl(31, y, 7, 2.4, 0.4, GOLD);
      }
      for (let y = 46; y < 53; y += 3) { ell(35.4, y, 0.8, 0.8, GOLD, { b: -0.05 }); }
    });
    part(() => {
      box(29, 33, 11, 6, 2, GOLD, { v: 0.66, gx: -0.3 });
      line(30, 36.4, 38.6, 36.4, 0.7, GOLD, 0.3);
      for (let x = 31; x < 39; x += 2.2) ell(x, 34.8, 0.6, 0.6, GOLD, { v: 0.94 });
    });
    part(() => { ell(34, 61, 3.5, 2.7, GOLD); ell(34, 61, 1.2, 0.9, GOLD, { v: 0.2 }); });
    part(() => {
      seg(36, 60, 40, 56.4, 0.8, 0.8, RED); seg(40, 56.4, 42, 58, 0.8, 0.8, RED); seg(42, 58, 43, 62, 0.9, 1.7, RED);
      ell(42.2, 58.4, 1.2, 1.2, RED, { b: 0.1 });
    });
    xf();
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const th = 0.33 * Math.sin(ph * 2);
    const vel = Math.cos(ph * 2);
    cached("t" + (f % 24), () => tassel((f % 24) * TAU / 48));
    if (Math.abs(vel) > 0.75) {
      const s = vel > 0 ? -1 : 1;
      for (let i = 0; i < 20; i++) {
        const j = i / 2;
        glint(34 + s * (28 - j * j * 0.08), 40 + j, "8b93ad");
        if (i > 3 && i < 17) glint(34 + s * (24 - j * j * 0.08), 46 + j, "bcc4d8");
      }
    }
    if (f % 16 < 5) sparkle(34 + Math.sin(th) * 21 - 14, 57 - Math.cos(th) * 21 - 13, f % 16 < 3 ? 2 : 1, "ffcb3d");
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
return saihai_tassel_hi;
},
function(){
const auto_stir_cooker_hi = (() => {
  // 自動かき混ぜ調理鍋　12fps・48コマ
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

  const POT = M("2c0414 4a0a18 6e0f1e a3162a d02432 ec3d3c ffc2ae");
  const STEW = M("4a0a18 6e0f1e a3162a d02432 ec3d3c ff7a62 ffb08a", "stone", 0.06);
  const POTATO = M("8a5212 c8901e ffcb3d fff09a fffbd8", "paper", 0.07);
  const BLACK = M("07050c 15101f 251728 3b3e58 5a5f78 8b93ad");

  function body() {
    part(() => {
      for (const x of [2, 57]) { box(x, 37, 9, 6, 2, BLACK, { v: 0.5 }); line(x + 1, 38, x + 7, 38, 0.6, BLACK, 0.86); }
      box(13, 58, 9, 4, 1.2, BLACK, { v: 0.4 }); box(46, 58, 9, 4, 1.2, BLACK, { v: 0.4 });
    });
    part(() => {
      ell(34, 50, 26, 11, POT, { b: -0.06 });
      cyl(8, 33, 53, 18, 0, POT, { b: -0.02 });
      line(15, 36, 15, 52, 1.8, POT, 0.86);
      line(18.2, 40, 18.2, 54, 0.6, POT, 0.78);
      for (let a = 0.1; a < 3.05; a += 0.03) ell(34 + Math.cos(a) * 25.8, 43.4 + Math.sin(a) * 10.6, 0.45, 0.45, STEEL, { v: 0.7 - Math.cos(a) * -0.2 });
    }, 0.08);
    part(() => {
      box(20, 47, 28, 11, 3, BLACK, { v: 0.45 });
      box(23, 49, 11, 6, 1, DARK, { v: 0.2, bev: -0.6 });
    });
    part(() => { ell(44, 52, 2.6, 2.6, STEEL); line(44, 52, 45.2, 50.4, 0.7, DARK, 0.35); });
    part(() => { ell(34, 33, 27, 11, STEEL, { v: 0.74 }); ell(34, 33.6, 25.4, 9.8, STEEL, { v: 0.9 }); });
    part(() => ell(34, 33, 23.4, 8.8, STEEL, { v: 0.34 }), 0);
  }
  function lid() {
    part(() => {
      let ox = 8, oy = 30;
      for (let k = 1; k <= 24; k++) {
        const t = k / 24, x = 8 + t * 52, y = 30 - Math.sin(t * Math.PI) * 11;
        seg(ox, oy, x, y, 2.7, 2.7, STEEL, { z: 1, b: 0.06 });
        ox = x; oy = y;
      }
      for (const x of [9.4, 58.6]) ell(x, 29.6, 1.2, 1.2, BLACK);
    });
    part(() => { cyl(32, 21, 5, 10, 0.5, STEEL); line(33, 22, 33, 30, 0.7, WHITE, 0.95); });
    part(() => {
      box(25, 13, 19, 10, 4, STEEL, { v: 0.74, gx: -0.24 });
      line(29, 14.6, 39, 14.6, 1.1, WHITE, 1);
      box(27, 20, 15, 2, 1, BLACK, { v: 0.45 });
      box(31.6, 16.6, 6, 2.6, 1.2, POT, { v: 0.66 });
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    cached("body", body);
    // 操作部の灯り
    part(() => {
      for (let x = 24; x < 33; x += 3) box(x - 0.2, 50, 2.3, 4, 0.5, GREEN, { v: (f >> 3) % 3 >= (x - 24) / 3 ? 0.86 : 0.25 });
      ell(39, 52, 2.3, 2.3, f % 16 < 8 ? GOLD : GREEN, { b: f % 16 < 8 ? 0.15 : -0.1 });
      ell(38.3, 51.3, 0.7, 0.7, WHITE, { v: 1 });
    });
    // 煮込み
    part(() => {
      shape(12, 26, 56, 42, STEW, (lx, ly) => {
        const dx = (lx - 34) / 22.4, dy = (ly - 34) / 7.8, d = dx * dx + dy * dy;
        if (d > 1) return -99;
        const r = Math.sqrt(d), a = Math.atan2(dy, dx);
        const sw = Math.sin((a - ph * 2) * 2 + r * 9);
        return 0.52 + sw * 0.13 - dy * 0.06 + (sw > 0.88 && r > 0.25 ? 0.17 : 0) - (dy < -0.62 ? 0.22 : 0);
      });
      for (let k = 0; k < 7; k++) {
        const t = ((f + k * 7) % 24) / 24, a = k * 2.4 + ph;
        const x = 34 + Math.cos(a) * (7 + k), y = 34 + Math.sin(a) * (2 + k * 0.4);
        ell(x, y, 0.5 + t * 1.1, 0.4 + t * 0.7, STEW, { b: 0.24 });
      }
    }, 0.06, 0);
    const veg = [ORANGE, POTATO, GREEN, ORANGE, POTATO, GREEN];
    veg.forEach((m, k) => {
      const a = k * TAU / 6 + ph;
      const x = 34 + Math.cos(a) * 15, y = 34 + Math.sin(a) * 5;
      part(() => {
        ell(x, y, 3.3, 2.3, m, { b: 0.04 });
        ell(x - 1, y - 0.8, 1, 0.6, m, { v: 0.94 });
        ell(x, y + 1.9, 3, 0.8, STEW, { v: 0.45 });
      });
    });
    // 回るへら
    const a = ph * 2;
    for (const off of [0, Math.PI]) {
      const x = 34 + Math.cos(a + off) * 17, y = 33 + Math.sin(a + off) * 5.4;
      part(() => {
        seg(34, 29, x, y - 1, 1.6, 1.6, STEEL, { b: 0.04 });
        poly([[x - 4, y - 3], [x + 4, y - 3], [x + 3, y + 2], [x - 3, y + 2]], BLACK, { v: 0.5, gx: -0.3 });
        line(x - 3, y - 2.6, x + 3, y - 2.6, 0.8, STEEL, 0.78);
      });
    }
    cached("lid", lid);
    // 湯気
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24;
      const x = [15, 52, 20, 48][k] + Math.sin(t * TAU + k) * 2.5, y = 29 - t * 20;
      const r = 2.5 - t * 1.2;
      part(() => {
        ell(x, y, r, r, WHITE, { b: 0.2 });
        ell(x + Math.cos(t * TAU + k) * 1.6, y + r, r * 0.6, r * 0.7, WHITE, { b: 0.1 });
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
return auto_stir_cooker_hi;
},
function(){
const rotary_card_file_hi = (() => {
  // 回転式の名刺ホルダー　12fps・48コマ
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

  const CARD = M("8b93ad bcc4d8 e2e8f4 f4f6fc ffffff", "paper", 0.05);
  const BLACK = M("07050c 15101f 251728 3b3e58 5a5f78 8b93ad", "paper", 0.03);

  function stand() {
    part(() => {
      box(7, 55, 55, 7, 3, BLACK, { v: 0.5 });
      line(10, 56.2, 58, 56.2, 0.6, BLACK, 0.82);
      line(10, 60.4, 59, 60.4, 0.6, BLACK, 0.22);
    });
    part(() => {
      poly([[9, 36], [14, 36], [19, 56], [10, 56]], BLACK, { v: 0.52, gx: -0.3 });
      line(10, 37, 12, 54, 0.6, BLACK, 0.86);
    });
  }
  function axle() {
    part(() => { seg(10, 36, 59, 36, 2, 2, STEEL, { b: 0.08 }); });
    part(() => {
      poly([[53, 36], [58, 36], [59, 56], [50, 56]], BLACK, { v: 0.45, gx: -0.3 });
      line(55, 38, 57, 54, 0.6, BLACK, 0.72);
    });
  }

  function scene(f) {
    const ph = f / 48;
    const cy = 36;
    cached("stand", stand);
    const cards = [];
    for (let k = 0; k < 12; k++) {
      const idx = (k + ph * 4) % 12;
      cards.push({ k, th: idx * TAU / 12, idx });
    }
    cards.sort((a, b) => Math.sin(a.th) - Math.sin(b.th));
    for (const c of cards) {
      const near = Math.min(c.idx, 12 - c.idx);
      const popping = c.k % 4 === 0 && near < 1;
      const R = 21 + (popping ? 6 * (1 - near) : 0);
      const co = Math.cos(c.th), si = Math.sin(c.th);
      const P = (X, r) => [X + r * si * 0.34 - 2, cy - r * co * 0.92 + r * si * 0.3];
      const front = si > -0.2;
      const tone = co < -0.3 ? 0.36 : front ? (co > 0.5 ? 0.9 : 0.74) : 0.58;
      part(() => {
        poly([P(18, 3), P(18, R - 3), P(19, R - 1), P(21, R), P(47, R), P(49, R - 1), P(50, R - 3), P(50, 3)], CARD, { v: tone, gx: -0.1, gy: -0.08 });
        line(...P(21, R - 0.4), ...P(47, R - 0.4), 0.5, CARD, Math.min(1, tone + 0.18), { on: 1 });
        const txt = co < -0.3 ? 0.08 : 0.3;
        ell(...P(25, R * 0.66), 1.8, 1.4, BLUE, { v: co < -0.3 ? 0.35 : 0.66, on: 1 });
        line(...P(29, R * 0.68), ...P(c.k % 2 ? 40 : 44, R * 0.68), 0.9, STEEL, txt, { on: 1 });
        if (co < -0.3) return;
        line(...P(23, R * 0.45), ...P(c.k % 3 ? 43 : 37, R * 0.45), 0.6, STEEL, txt + 0.3, { on: 1 });
        line(...P(23, R * 0.31), ...P(c.k % 2 ? 36 : 41, R * 0.31), 0.5, STEEL, txt + 0.3, { on: 1 });
        const tab = [RED, BLUE, GREEN, GOLD][c.k % 4];
        const x0 = 22 + (c.k % 4) * 5;
        poly([P(x0, R - 3.6), P(x0 + 0.6, R), P(x0 + 7.4, R), P(x0 + 8, R - 3.6)], tab, { v: co < -0.3 ? 0.36 : 0.62 });
      }, 0.08);
    }
    cached("axle", axle);
    const spin2 = ph * TAU * 4;
    for (const x of [10, 57]) {
      part(() => {
        ell(x, cy, 6.2, 7.7, BLACK, { b: 0.02 });
        ell(x, cy, 4.6, 5.8, BLACK, { b: 0.12 });
        for (let k = 0; k < 8; k++) {
          const a = spin2 + k * TAU / 8, ca = Math.cos(a), sa = Math.sin(a);
          line(x + ca * 4.2, cy + sa * 5.4, x + ca * 5.6, cy + sa * 7.1, 0.7, BLACK, 0.86);
        }
        ell(x, cy, 3, 4, STEEL);
        for (let k = 0; k < 4; k++) {
          const a = spin2 + k * TAU / 4;
          ell(x + Math.cos(a) * 1.9, cy + Math.sin(a) * 2.6, 0.55, 0.7, DARK, { v: 0.45 });
        }
        ell(x - 1, cy - 1.4, 0.7, 0.9, WHITE, { v: 1 });
      });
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
return rotary_card_file_hi;
},
function(){
const height_limit_gate_hi = (() => {
  // 高さ制限のゲート　12fps・48コマ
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

  const ASPHALT = M("1e1c2e 2e2c42 3b3e58 5a5f78 8b93ad", "stone", 0.11);
  const BEAM = M("6a3a0c a8661a cf8d1e ffcb3d fff09a fffbd8", "brush", 0.06);
  const BLACK = M("07050c 15101f 251728 3b3e58 5a5f78 8b93ad", "brush", 0.06);

  function road() {
    part(() => {
      box(4, 57, 60, 5, 1, ASPHALT, { v: 0.5 });
      line(4, 57.3, 63, 57.3, 0.5, ASPHALT, 0.82);
      for (let x = 6; x < 60; x += 14) rect(x, 60, 7, 1.1, WHITE, 0.82);
    });
  }
  function car() {
    part(() => {
      box(4, 39, 17, 13, 1.4, BLUE, { v: 0.6 });
      for (let x = 7.5; x < 20; x += 3.4) line(x, 41.6, x, 48, 0.5, BLUE, 0.4);
      box(4, 39, 17, 2.2, 0.8, BLUE, { v: 0.76 });
      box(4, 49, 17, 3.2, 0.8, BLUE, { v: 0.36 });
      box(21, 41, 11, 11, 3, ORANGE, { v: 0.68 });
      box(21, 49, 11, 3.2, 0.8, ORANGE, { v: 0.42 });
      box(23.6, 42.6, 7, 5, 1.2, DARK, { v: 0.35 });
      box(24, 43, 6.2, 4.2, 0.9, BLUE, { v: 0.84, gy: -0.3, bev: 0 });
      line(24.6, 46, 27, 43.4, 0.8, WHITE, 1);
      line(22.4, 44, 22.4, 50, 0.4, ORANGE, 0.34);
      ell(30.8, 49.8, 1.2, 1.2, GOLD, { b: 0.2 });
      ell(4.6, 49.6, 0.8, 1.2, RED);
    });
  }
  function frame3() {
    for (const x of [5, 58]) {
      part(() => {
        cyl(x, 14, 6, 44, 1, STEEL, { b: 0.02 });
        for (let y = 40; y < 56; y += 8) cyl(x, y, 6, 4, 0, BEAM);
      });
      part(() => {
        cyl(x - 1, 55, 8, 6, 1.5, STEEL, { b: -0.14 });
        for (const dx of [1, 5]) ell(x + dx, 58.6, 0.7, 0.7, STEEL, { v: 0.85 });
      });
    }
    part(() => {
      box(4, 12, 61, 9.4, 0.8, BEAM, { v: 0.66, gy: -0.34 });
      shape(3.5, 11.5, 64.5, 21, BLACK, (lx, ly) => ((((lx + ly) % 10) + 10) % 10 < 5 ? -99 : 0.42 - (ly - 16) * 0.035), { on: 1 });
      line(4, 12.2, 64, 12.2, 0.5, WHITE, 0.9);
      line(4, 20.4, 64, 20.4, 0.8, GOLD, 0.2);
      for (const x of [6, 25, 44, 62.5]) { ell(x, 16.4, 0.9, 0.9, STEEL, { b: 0.1 }); }
    }, 0.08);
  }
  function lamp(x, lit) {
    part(() => {
      box(x - 4, 10, 9, 3, 1, BLACK, { v: 0.5 });
      ell(x, 9, 3.7, 3.9, RED, { b: lit ? 0.3 : -0.3 });
      ell(x - 1.3, 7.6, lit ? 1.1 : 0.6, lit ? 0.9 : 0.5, WHITE, { v: lit ? 1 : 0.7 });
    });
    if (lit) for (const [dx, dy] of [[-6, 0], [6, 0], [-5, -4], [5, -4], [0, -6]]) {
      glint(x + dx, 9 + dy, "ec3d3c");
      glint(x + dx * 1.2, 9 + dy * 1.15, "ff7a62");
    }
  }

  function scene(f) {
    cached("road", road);
    // 通る車
    const left = ((f * 2 + 46) % 96) - 28;
    cached("car", car, left - 4, 0, [4, 30, 64, 62]);
    for (const w of [5, 22]) {
      const x = left + w;
      if (x < 6 || x > 61) continue;
      part(() => {
        ell(x, 53, 4.6, 4.6, BLACK, { b: -0.04 });
        ell(x, 53, 2.4, 2.4, STEEL, { b: 0.06 });
        for (let k = 0; k < 3; k++) {
          const a = f * 0.8 + k * TAU / 3;
          line(x, 53, x + Math.cos(a) * 1.9, 53 + Math.sin(a) * 1.9, 0.6, DARK, 0.45);
        }
        ell(x, 53, 0.7, 0.7, WHITE, { v: 0.9 });
      });
    }
    // 鈴の鎖
    for (let k = 0; k < 5; k++) {
      const cx = 18 + k * 8;
      const hit = ((((cx - 74) / 2) % 48) + 48) % 48;
      const since = (f - Math.round(hit) + 96) % 48;
      const sw = since < 30 ? Math.sin(since * 0.75) * 6 * Math.exp(-since / 11) : 0;
      const lift = since < 6 ? 2 : 0;
      const bx = cx + sw, by = 33 - lift;
      part(() => {
        for (let i = 0; i < 7; i++) {
          const t = (i + 0.5) / 7.5, x = cx + 0.5 + (bx - cx) * t, y = 20.6 + (by - 20) * t;
          if (i % 2) ell(x, y, 0.6, 1.3, STEEL, { b: -0.08 });
          else ell(x, y, 1.1, 1.2, STEEL, { b: 0.12 });
        }
      }, 0.1);
      part(() => {
        ell(bx + 0.5, by + 1, 2.9, 2.9, GOLD);
        box(bx - 2.4, by + 2.6, 6, 2, 0.8, GOLD, { v: 0.54 });
        ell(bx + 0.5, by + 5, 0.9, 0.8, GOLD, { b: -0.2 });
        ell(bx - 0.5, by, 0.7, 0.7, WHITE, { v: 1 });
      });
    }
    cached("frame", frame3);
    const on = f % 12 < 6;
    lamp(16, on);
    lamp(52, !on);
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
return height_limit_gate_hi;
},
function(){
const redcap_goblin_hi = (() => {
  // 赤帽子の邪妖精レッドキャップ　12fps・48コマ
  const S = 76, size = 164, Z = size / S, OFF = (S - 68) >> 1, TAU = Math.PI * 2, NP = size * size;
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

  const SKIN = M("12301c 1f4a2a 3a7038 5c9a46 8ac25a c4e48a", "stone", 0.07);
  const CAP = M("2c0414 4a0a18 8a0c22 c41a2a e8383a ff7a62 ffc2ae", "weave", 0.045);
  const TUNIC = M("24100c 4a2416 73401f 99582a bc7c3e e0a866", "weave", 0.09);
  const BLADE = M("1e1c2e 5a5f78 8b93ad bcc4d8 e2e8f4 ffffff", "brush", 0.06);
  const CLAW = M("8a7450 cdb694 efe0bc fff8e4 ffffff");
  const IRON = M("0e0a16 1e1c2e 3b3e58 5a5f78 8b93ad e2e8f4", "stone", 0.06);
  const EYE = M("8a5212 ffb020 ffe040 fff9a0 ffffff");

  function scythe() {
    xf(0, 0, 0, -2, -4);
    part(() => {
      seg(54, 61, 51, 10, 1.7, 1.7, WOOD);
      for (let y = 46; y < 56; y += 2.4) { const x = 51 + (y - 10) / 17; line(x - 1.6, y + 1, x + 1.6, y - 0.6, 0.7, TUNIC, 0.35, { on: 1 }); }
    });
    part(() => {
      poly([[50, 13], [46, 8], [38, 7], [31, 11], [28, 18], [34, 14], [41, 13], [46, 15], [50, 18]], BLADE, { v: 0.56, gy: -0.2 });
      poly([[50, 13], [46, 8], [38, 7], [31, 11], [39, 10], [46, 11]], BLADE, { v: 0.76 });
      line(29, 17, 34, 13.6, 0.7, BLADE, 1); line(34, 13.6, 42, 12.6, 0.7, BLADE, 0.96); line(42, 12.6, 49, 16, 0.6, BLADE, 0.9);
      poly([[49, 11], [51, 2.6], [55, 11]], BLADE, { v: 0.62, gx: -0.4 });
      line(51, 4, 50.6, 10, 0.6, BLADE, 1);
      ell(36, 9.6, 0.7, 0.5, RED, { v: 0.4, on: 1 }); ell(33, 11.6, 0.5, 0.5, RED, { v: 0.4, on: 1 });
    });
    part(() => { box(48, 12, 7, 6, 1, GOLD, { v: 0.62, gx: -0.3 }); ell(51.5, 15, 1.2, 1.2, RED); });
    xf();
  }
  function boot(x, y) {
    part(() => {
      box(x - 4, y - 5, 13, 9, 3.4, IRON, { v: 0.55, gx: -0.2 });
      box(x - 3, y - 4.4, 8, 2.2, 1, IRON, { v: 0.76 });
      box(x - 4, y + 2, 13, 2.2, 0.8, IRON, { v: 0.28 });
      line(x + 3.6, y - 3, x + 3.6, y + 1.6, 0.6, IRON, 0.3);
      for (const dx of [-2, 2, 6]) ell(x + dx, y + 0.4, 0.8, 0.8, IRON, { v: 0.9 });
    });
  }
  function upper(slam, glow) {
    xf(0, 0, 0, -3, 3);
    part(() => {
      poly([[22, 34], [39, 34], [43, 50], [39, 48], [35, 52], [31, 48], [26, 52], [23, 48], [18, 50]], TUNIC, { v: 0.5, gx: -0.3 });
      poly([[23, 35], [30, 35], [26, 48], [20, 48]], TUNIC, { v: 0.66 });
      line(34, 36, 36, 50, 0.6, TUNIC, 0.3, { on: 1 }); line(27, 46, 26, 51, 0.6, TUNIC, 0.3, { on: 1 });
      box(22, 43, 19, 3.2, 0.6, WOOD, { v: 0.3 });
      box(29, 42.6, 5, 4, 0.8, GOLD, { v: 0.64 });
      box(30.4, 43.8, 2.2, 1.6, 0.3, DARK, { v: 0.35, bev: 0 });
    });
    part(() => {
      seg(38, 37, 50, 39, 3.5, 2.7, SKIN);
      ell(52, 39, 3.7, 3.7, SKIN);
    });
    part(() => { for (let k = 0; k < 3; k++) seg(52, 37 + k * 2, 58.4, 36 + k * 3, 1, 0.25, CLAW); });
    part(() => {
      seg(23, 37, 13, 42, 3.5, 2.7, SKIN);
      ell(12, 43, 3.7, 3.7, SKIN, { b: 0.05 });
    });
    part(() => { for (let k = 0; k < 3; k++) seg(10 + k * 2, 45, 6 + k * 3, 52.4, 1.1, 0.25, CLAW); });
    part(() => {
      poly([[22, 24], [9, 18], [20, 32]], SKIN, { v: 0.62, gy: -0.3 });
      poly([[40, 24], [50, 21], [42, 32]], SKIN, { v: 0.46, gy: -0.3 });
      poly([[19, 24], [12.6, 20.6], [19.6, 29]], SKIN, { v: 0.36 });
      poly([[41.6, 25], [46.6, 23], [42, 29]], SKIN, { v: 0.28 });
    });
    part(() => {
      ell(31, 28, 12.1, 10.6, SKIN, { b: 0.02 });
      line(24, 31, 26, 33, 0.5, SKIN, 0.36, { on: 1 }); line(38, 31, 36, 33, 0.5, SKIN, 0.36, { on: 1 });
      ell(38, 30.6, 0.8, 0.8, SKIN, { v: 0.78 });
    });
    for (const x of [25, 35]) {
      part(() => {
        ell(x + 0.3, 27, 3.5, 2.7, EYE, { b: glow ? 0.2 : -0.04 });
        ell(x + 0.6, 27.3, 0.8, 1.8, DARK, { v: 0.1 });
        ell(x - 0.8, 26.2, 0.7, 0.6, WHITE, { v: 1 });
      });
    }
    part(() => { seg(21, 22, 28.4, 25.2, 0.8, 1.1, DARK, { v: 0.2 }); seg(39.6, 22, 32.4, 25.2, 0.8, 1.1, DARK, { v: 0.2 }); }, 0);
    part(() => {
      box(24, 33, 14.4, 4.4, 2, CAP, { v: 0.16, bev: 0 });
      for (const x of [25.4, 28.8, 32.4, 35.6]) poly([[x - 0.9, 33], [x + 1.3, 33], [x + 0.2, 35.6]], CLAW, { v: 0.86 });
      for (const x of [27, 34]) poly([[x - 0.9, 37], [x + 1.1, 37], [x + 0.1, 34.6]], CLAW, { v: 0.72 });
    });
    part(() => { seg(30.4, 27.6, 27.4, 33, 1.6, 2.6, SKIN, { b: 0.1 }); ell(26.8, 33, 0.7, 0.6, DARK, { v: 0.3 }); });
    // 真紅の尖り帽
    const tipx = 13 + (slam ? 2 : 0), tipy = 6 + (slam ? 1 : 0);
    part(() => {
      poly([[17, 23], [23, 13], [31, 8], [tipx + 6, tipy - 1], [tipx, tipy + 7], [tipx + 2, tipy + 8], [24, 7], [37, 9], [42, 16], [45, 23], [31, 20]], CAP, { v: 0.5, gx: -0.24 });
      poly([[19, 21], [24, 13], [31, 10], [27, 20]], CAP, { v: glow ? 0.78 : 0.64 });
      poly([[37, 11], [42, 16], [44, 22], [36, 20]], CAP, { v: 0.34 });
      line(23, 13, 31, 9, 0.7, CAP, 0.86, { on: 1 });
      line(tipx + 4, tipy + 1, 25, 8.4, 0.7, CAP, 0.8, { on: 1 });
      line(31, 11, 35, 19, 0.6, CAP, 0.28, { on: 1 });
    });
    part(() => { seg(18, 22, 31, 20, 2.1, 2.1, CAP, { b: -0.26 }); seg(31, 20, 44, 22, 2.1, 2.1, CAP, { b: -0.3 }); });
    part(() => {
      ell(31, 20, 2.8, 2.8, GOLD, { b: glow ? 0.25 : -0.05 });
      ell(31, 20, 1.3, 1.3, glow ? EYE : RED, { b: 0.15 });
      ell(30.2, 19.2, 0.6, 0.6, WHITE, { v: 1 });
    });
    xf();
  }

  function scene(f) {
    const t = f % 24;
    const lift = t < 10 ? 0 : t < 18 ? Math.min(7, (t - 9) * 1.6) : t < 20 ? 3 : 0;
    const slam = t >= 20 && t < 23;
    const by = slam ? 2 : Math.round(-lift * 0.2);
    const glow = f % 16 < 8;
    cached("scythe", scythe);
    // 脚と鉄の靴
    xf(0, 0, 0, -3, 3);
    part(() => seg(35, 46 + by, 35, 54, 3.1, 3, TUNIC, { b: -0.1 }));
    xf();
    cached("bootB", () => { xf(0, 0, 0, -3, 3); boot(33, 57); xf(); });
    xf(0, 0, 0, -3, 3);
    part(() => seg(19, 46 + by, 19, 54 - lift, 3.1, 3, TUNIC, { b: -0.02 }));
    xf();
    cached("bootF", () => { xf(0, 0, 0, -3, 3); boot(17, 57); xf(); }, 0, -lift);
    cached("up" + (slam ? 1 : 0) + (glow ? 1 : 0), () => upper(slam, glow), 0, by);
    if (glow) {
      sparkle(7, 8, f % 8 < 4 ? 1 : 2, "d02432", "fff09a");
      sparkle(43, 19, f % 8 < 4 ? 2 : 1, "ff7a62", "fff09a");
      for (const [x, y] of [[8, 17], [44, 26], [16, 7]]) glint(x, y + (f % 8 < 4 ? 0 : -1), "ff7a62");
    }
    // 足踏みの土煙
    if (t >= 20) {
      const s = t - 20;
      xf(0, 0, 0, -3, 3);
      for (const [dx, dy] of [[-9, 2], [-7, -2], [11, 1], [13, -2]]) {
        const x = Math.max(8, 19 + dx + Math.sign(dx) * s), y = 56 + dy - s;
        part(() => {
          ell(x, y, 3 - s * 0.5, 2.6 - s * 0.4, CREAM, { b: -0.02 });
          ell(x + Math.sign(dx) * 2.4, y + 1.2, 1.6 - s * 0.3, 1.4 - s * 0.3, CREAM, { b: -0.08 });
        });
      }
      xf();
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
return redcap_goblin_hi;
},
function(){
const air_controller_hi = (() => {
  // 航空管制官　12fps・48コマ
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

  const RADAR = M("06181a 0a2420 16442e 23703c 3aa34a 74cc55 cdee8e");
  const SKIN = M("6a3030 a8584a d98a64 f4b78a ffd9b0 ffeed8");
  const HAIR = M("12080c 2a1410 4a2416 73401f a5652f cc8d4b", "fur", 0.1);
  const SHIRT = M("101a48 1c2f6e 2a55b0 3f86e0 7cbcf6 cbe8ff", "weave", 0.055);
  const CONSOLE = M("1e1c2e 3b3e58 5a5f78 8b93ad bcc4d8 e2e8f4", "brush", 0.05);
  const RX = 44, RY = 25;

  function screen() {
    part(() => box(39, 40, 11, 10, 1, CONSOLE, { v: 0.35, gx: -0.3 }));
    part(() => {
      ell(RX, RY, 20.2, 20.2, CONSOLE, { b: 0.02 });
      ell(RX, RY, 17.8, 17.8, CONSOLE, { v: 0.18 });
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; ell(RX + Math.cos(a) * 19, RY + Math.sin(a) * 19, 0.6, 0.6, CONSOLE, { v: 0.95 }); }
    });
  }
  function torso() {
    part(() => {
      poly([[5, 55], [7, 40], [13, 36], [24, 36], [29, 42], [31, 55]], SHIRT, { v: 0.56, gx: -0.34 });
      poly([[7, 41], [13, 37], [15, 55], [5, 55]], SHIRT, { v: 0.68 });
      poly([[25, 38], [29, 42], [31, 55], [24, 55]], SHIRT, { v: 0.4 });
      line(10, 44, 11, 54, 0.6, SHIRT, 0.38, { on: 1 }); line(26, 46, 24, 54, 0.6, SHIRT, 0.28, { on: 1 });
      poly([[14, 36], [23, 36], [19, 43]], WHITE, { v: 0.86 });
      poly([[18, 39], [20, 39], [22, 49], [19, 52], [17, 49]], BLUE, { v: 0.2, gx: -0.2 });
      poly([[14, 36], [17, 36], [16, 41], [13, 38]], SHIRT, { v: 0.84 });
      box(8, 45, 5.4, 3.4, 0.6, GOLD, { v: 0.62 });
    });
  }
  function head() {
    part(() => box(15, 31, 7, 6, 1.5, SKIN, { v: 0.44, gx: -0.2 }));
    part(() => {
      ell(18, 23, 10.2, 10.6, SKIN, { b: 0.08 });
      ell(23.6, 27, 2, 1.4, RED, { v: 0.86 });
    });
    part(() => {
      ell(17, 17, 11.2, 7.2, HAIR);
      poly([[6, 17], [13, 17], [11, 29], [8, 27]], HAIR, { v: 0.42 });
      poly([[17, 19], [28, 18], [25, 14]], HAIR, { v: 0.55 });
      for (const [a, b, c, d] of [[10, 14, 18, 11], [14, 16, 24, 14], [19, 17, 26, 17]]) line(a, b, c, d, 0.6, HAIR, 0.82, { on: 1 });
    });
    part(() => {
      line(19.4, 21.6, 22, 21.4, 0.7, HAIR, 0.3); line(24.6, 21.4, 26.8, 21.8, 0.7, HAIR, 0.3);
      line(27.4, 25, 28, 27.4, 0.6, SKIN, 0.42); line(27.9, 27.5, 26.6, 27.8, 0.6, SKIN, 0.42);
      line(21.6, 30.4, 24.6, 30, 0.8, RED, 0.3);
    }, 0, 0);
    // 通話機
    part(() => {
      for (let k = 0; k <= 24; k++) {
        const a = Math.PI + k * (Math.PI * 0.72) / 24;
        ell(17 + Math.cos(a) * 9.7, 23 + Math.sin(a) * 11.6, 1.2, 1.2, DARK, { b: 0.1 });
      }
      ell(10, 25, 3.9, 4.9, CONSOLE, { b: -0.04 });
      ell(10, 25, 2.6, 3.4, DARK, { b: 0.04 });
    });
  }
  function arm(reach) {
    part(() => {
      seg(22, 41, 27, 46, 3.9, 3.5, SHIRT, { b: 0.04 });
      seg(27, 46, 34 + reach, 39 - reach, 3.5, 2.8, SHIRT, { b: 0.04 });
      line(23, 39, 27.6, 43.4, 0.7, SHIRT, 0.86, { on: 1 });
      line(26, 45, 29, 47.6, 0.6, SHIRT, 0.3, { on: 1 });
      line(32.4 + reach, 38 - reach, 35 + reach, 41 - reach, 1.2, WHITE, 0.8, { on: 1 });
    });
    part(() => {
      ell(36.2 + reach, 37 - reach, 3.1, 3, SKIN, { b: 0.06 });
      seg(37 + reach, 36 - reach, 42.4 + reach, 31.8 - reach, 1.35, 0.9, SKIN, { b: 0.1 });
      line(35.4 + reach, 38.6 - reach, 38.4 + reach, 37 - reach, 0.4, SKIN, 0.4, { on: 1 });
    });
  }
  function desk() {
    part(() => {
      poly([[6, 50], [60, 50], [63, 55], [4, 55]], CONSOLE, { v: 0.62, gx: -0.2 });
      line(6, 50.2, 60, 50.2, 0.6, CONSOLE, 0.86);
      box(4, 55, 60, 8, 1.4, CONSOLE, { v: 0.4, gx: -0.2 });
      line(5, 55.2, 63, 55.2, 0.7, CONSOLE, 0.9);
      for (let x = 9; x < 24; x += 3) box(x, 51.8, 2.2, 1.6, 0.4, WHITE, { v: 0.8 });
      for (let x = 9; x < 30; x += 4) { ell(x + 0.5, 58.6, 1.5, 1.5, DARK, { b: 0.1 }); line(x + 0.5, 58.6, x + 1.3, 57.6, 0.4, WHITE, 0.8); }
      box(44, 57, 14, 3.2, 0.6, RADAR, { v: 0.2, bev: -0.6 });
    });
  }

  function scene(f) {
    const ph = f * TAU / 48;
    cached("screen", screen);
    // 画面の走査線と機影
    const sw = ph * 2;
    part(() => {
      shape(RX - 16.4, RY - 16.4, RX + 16.4, RY + 16.4, RADAR, (lx, ly) => {
        const dx = lx - RX, dy = ly - RY, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 16.2) return -99;
        const back = (((sw - Math.atan2(dy, dx)) % TAU) + TAU) % TAU;
        let v = 0.22 - d * 0.004;
        if (back < 1.1) v += 0.42 * (1 - back / 1.1);
        if (Math.abs(d - 5.5) < 0.28 || Math.abs(d - 11) < 0.28 || Math.abs(dx) < 0.26 || Math.abs(dy) < 0.26) v += 0.17;
        return v;
      });
      line(RX, RY, RX + Math.cos(sw) * 15.6, RY + Math.sin(sw) * 15.6, 0.8, RADAR, 0.96);
      for (const [x, y, vx, vy] of [[-6, -8, 1, 0.3], [8, -3, -0.6, 0.6], [4, 9, -0.3, -1]]) {
        const m = Math.sin(ph) * 3;
        const X = RX + x + vx * m + 0.5, Y = RY + y + vy * m + 0.5;
        poly([[X, Y - 1.6], [X + 1.6, Y], [X, Y + 1.6], [X - 1.6, Y]], GOLD, { v: 0.8 });
        ell(X - vx * 2.4, Y - vy * 2.4, 0.6, 0.6, RADAR, { v: 0.82 });
        ell(X - vx * 4.4, Y - vy * 4.4, 0.45, 0.45, RADAR, { v: 0.66 });
        line(X + 1.6, Y - 2, X + 3.8, Y - 2, 0.4, RADAR, 0.86);
      }
      line(34, 15, 39, 11.4, 1, RADAR, 0.5);
    }, 0);
    const bob = f % 24 < 12 ? 0 : 1;
    cached("torso", torso);
    cached("head", head, 0, bob);
    part(() => {
      const blink = f % 24 === 7 || f % 24 === 8;
      for (const x of [20.4, 25.6]) {
        if (blink) line(x - 1, 25 + bob, x + 1, 25 + bob, 0.7, DARK, 0.2);
        else {
          ell(x, 24.2 + bob, 1.2, 1.7, DARK, { v: 0.15 });
          ell(x - 0.35, 23.5 + bob, 0.45, 0.45, WHITE, { v: 1 });
        }
      }
      ell(10, 25 + bob, 1.5, 2.3, RED, { v: f % 16 < 8 ? 0.85 : 0.45 });
      seg(10, 29 + bob, 15, 33 + bob, 0.7, 0.7, DARK, { v: 0.55 });
      seg(15, 33 + bob, 21.4, 33 + bob, 0.7, 0.7, DARK, { v: 0.55 });
      ell(22.2, 33 + bob, 1.9, 1.7, DARK);
    }, 0);
    const reach = f % 16 < 8 ? 0 : 2;
    cached("arm" + reach, () => arm(reach));
    cached("desk", desk);
    part(() => {
      for (let k = 0; k < 6; k++) {
        const on = (k + (f >> 2)) % 3 === 0;
        ell(35 + k * 4, 52.6, 1.3, 1.1, on ? GREEN : k % 2 ? GOLD : RED, { v: on ? 0.9 : 0.5 });
      }
      rect(45, 58, 2 + ((f >> 1) % 11), 1.2, RADAR, 0.86);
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
return air_controller_hi;
}
]);
