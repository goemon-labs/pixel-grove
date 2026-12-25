window.pixelBatch("4931-hi",[
function(){
const jollof_rice_hi = (() => {
  // ジョロフライス　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = R("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = R("173f2c 236b37 36983f 62c24a aee86a");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const IV = R("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");

  function scene(f, ph) {
    keep("pot", () => {
      ell(10, 46, 6, 4, DK, null, TX_.brush);
      ell(62, 46, 6, 4, DK, null, TX_.brush);
      ell(9.5, 46, 2.8, 1.6, DK, null, () => -0.4);
      ell(62.5, 46, 2.8, 1.6, DK, null, () => -0.4);
      ell(36, 48, 27, 18, DK, null, (u, v) => -0.12 + TX_.brush(u, v));
      ell(36, 42, 28.8, 10.2, DK, null, () => 0.12);
      ell(36, 42, 26, 8, DK, null, () => -0.4);
      for (let i = 0; i <= 40; i++) {
        const a = 0.25 + i * 0.066;
        dot(36 + Math.cos(a) * 27.4, 42 + Math.sin(a) * 9.1, i > 24 && i < 34 ? DK[15] : DK[11], 1);
      }
      line(13, 52, 16, 57, DK[13], 2); line(16.5, 58, 21, 61.5, DK[12], 1);
      for (const x of [16, 56]) dot(x, 46, DK[14], 2);
    });
    keep("rice", () => {
      const grain = (u, v) => TX_.grit(u, v) * 0.6;
      ell(36, 39, 24, 10, OR, null, grain);
      ell(34, 34, 17, 10, OR, null, grain);
      const tone = [RD[9], OR[14], OR[11], OR[16], OR[7]];
      for (let i = 0; i < 420; i++) {
        const x = 13 + (i * 29.37) % 47, y = 26 + (i * 17.71) % 22;
        const dx = (i % 3 - 1) * 0.7;
        shape(x - 1, y - 0.6, x + 1, y + 0.6, (u, v) => (Math.abs((v - y) - (u - x) * dx) < 0.36 ? tone[i % 5] : 0), OR);
      }
      for (let i = 0; i < 16; i++) {
        const x = 16 + (i * 23.3) % 40, y = 30 + (i * 11.7) % 16;
        part(() => ell(x, y, 1.1, 0.9, i % 2 ? GR : RD));
      }
      part(() => {
        tube(30, 30, 20, 24, 4, 1.8, IV, null, TX_.speck);
        ell(17.5, 22, 2.9, 2.9, IV); ell(19, 26, 2.7, 2.7, IV);
      });
      const roast = (u, v) => TX_.grit(u, v) * 0.9 + (((u * 0.45 + v) % 3.4 + 3.4) % 3.4 < 0.7 ? -0.28 : 0);
      part(() => {
        tube(36, 35, 29, 30, 9, 4.5, BR, null, roast);
        line(31, 28, 36, 28.6, TN[13], 2); line(28, 30, 29.6, 29, TN[15], 2);
        dot(38, 30, GD[12]); dot(41, 33, GD[10]);
      });
      for (const q of [[50, 33, 0.5], [55, 40, 0.2], [45, 42, -0.3]]) {
        part(() => {
          xf(q[2], q[0], q[1]);
          ell(q[0], q[1], 7.6, 4.7, BR, null, TX_.grit);
          ell(q[0], q[1] - 0.5, 6.1, 3.3, GD, null, TX_.speck);
          for (let k = 0; k < 6; k++) {
            const a = k * Math.PI / 3;
            line(q[0], q[1] - 0.5, q[0] + Math.cos(a) * 3, q[1] - 0.5 + Math.sin(a) * 1.5, GD[9], 1);
          }
          dot(q[0] - 1, q[1] - 1, BR[9], 1); dot(q[0] + 1, q[1] - 1, BR[9], 1); dot(q[0], q[1], BR[9], 1);
          dot(q[0] - 3.5, q[1] - 2, GD[16]);
          still();
        });
      }
    });
    steam(22, 19, f, 12, 0, IC);
    steam(43, 24, f, 18, 8, IC);
    steam(56, 25, f, 14, 16, IC);
    const s = f % 12;
    if (s < 6) {
      const k = Math.floor(f / 12);
      spark([20, 40, 26, 48][k], [38, 39, 43, 44][k], s > 1 && s < 4 ? 2.4 : 1.4, GD[14]);
      glint([52, 17, 44, 30][k], [45, 33, 29, 45][k], GD[16]);
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return jollof_rice_hi;
},
function(){
const remora_hi = (() => {
  // コバンザメ　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = R("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");

  function scene(f, ph) {
    const wave = x => Math.sin(ph * 4 + x * 0.11) * Math.max(0, 46 - x) * 0.11;
    const half = x => x > 56 ? 11 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 56) / 11, 2))) : 3 + 8 * Math.pow(Math.max(0, (x - 12) / 44), 0.7);
    const cy = x => 39 + wave(x);
    part(() => {
      const y = cy(14);
      poly([[17, y], [8, y - 13], [4, y - 11], [8, y - 2], [8, y + 2], [4, y + 11], [8, y + 13]], DK, null, TX_.soft);
      for (const s of [-1, 1]) {
        line(14, y, 6, y + s * 10, DK[14], 1); line(13, y + s, 9, y + s * 11, DK[12], 1);
        line(12, y + s * 0.5, 5.5, y + s * 6.5, DK[11], 1); line(5, y + s * 11, 8, y + s * 12.4, IC[10], 1);
      }
    });
    part(() => {
      for (let x = 17.6; x < 38; x += 0.44) {
        const h = 6 * Math.sin((x - 18) / 20 * Math.PI) + 2;
        const top = cy(x) - half(x), bot = cy(x) + half(x);
        const c = (x * 1.15) % 2.6 < 0.6 ? DK[14] : DK[7];
        rect(x, top - h + 0.5, 0.44, h + 2, c);
        rect(x, bot - 1, 0.44, h + 0.5, c);
      }
    });
    part(() => {
      shape(12, 22, 67, 56, (x, y, px, py) => {
        const h = half(x), v = (y - cy(x)) / h;
        if (h <= 0 || Math.abs(v) > 1) return 0;
        const sx = Math.floor((x + (Math.floor((y - cy(x)) * 1.3) & 1) * 0.8) * 1.3);
        const sc = (nz(sx, Math.floor((y - cy(x)) * 1.3)) - 0.5) * 0.18;
        const sheen = v > -0.66 && v < -0.54 && x > 30 && x < 56 ? 0.24 : 0;
        if (v < -0.68) return pick(DK, 0.55 - (v + 0.68) * 1.1 + sc, px, py);
        if (v < -0.28) return pick(WH, 0.88 - (v + 0.5) * (v + 0.5) * 2 + sc * 0.5 + sheen, px, py);
        if (v < 0.22) return pick(DK, 0.32 - v * 0.3 + sc, px, py);
        if (v < 0.56) return pick(WH, 0.9 - (v - 0.22) * 0.5 + sc * 0.5, px, py);
        return pick(GY, 0.75 - (v - 0.56) * 1.3 + sc, px, py);
      });
    });
    part(() => {
      box(36, 24, 25, 8, GY, 4, null, TX_.speck);
      ell(48.5, 28, 11, 2.9, GY, null, () => 0.15);
      for (let x = 39.5; x <= 58; x += 2.4) {
        line(x + 1, 25.6, x - 0.2, 30, DK[5], 2);
        line(x + 1.9, 25.8, x + 0.8, 30, GY[15], 1);
      }
      line(38.5, 27.9, 58.5, 27.9, GY[3], 1);
      line(40, 24.4, 55, 24.4, GY[16], 1);
    });
    const flap = Math.sin(ph * 4) * 2;
    part(() => {
      poly([[50, 41], [37, 49 + flap], [39, 52 + flap], [50, 46]], DK, null, TX_.soft);
      line(49, 42.5, 39, 50 + flap, DK[14], 1); line(49, 44, 40, 51 + flap, DK[12], 1);
    });
    part(() => {
      ell(58, 37, 4.2, 4.2, WH, null, () => 0.25);
      ell(59, 37, 2.8, 3, K);
      ell(59.2, 37.2, 1.7, 2, BL, null, () => -0.45);
      dot(58.2, 35.8, W, 3); dot(60.2, 38.6, IC[11], 1);
    });
    line(62, 43, 66, 40, K); line(58, 43, 62, 43, K); line(59, 44.4, 63, 44, GY[14], 1);
    for (let i = 0; i <= 10; i++) dot(51 - i * 0.2 + Math.sin(i / 10 * Math.PI) * 1.6, 34 + i, DK[4], 1);
    dot(64, 37, DK[4], 1);
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = 62 - k * 9, y = 20 - t * 12 + k * 2;
      arc(x, y, 1.6 + (k % 2), 0, 6.3, BL[12], 1);
      arc(x, y, 1 + (k % 2) * 0.8, 3.4, 4.6, IC[13], 1);
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return remora_hi;
},
function(){
const nopperabo_hi = (() => {
  // のっぺらぼう　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = R("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = R("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const SK = R("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const PK = R("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  function scene(f, ph) {
    const shake = (f < 16 || f >= 40) ? [0, 1, 0, -1][Math.floor(f / 2) % 4] * 0.9 : 0;
    const face = f >= 20 && f < 36;
    let hx = 57, hy = 48;
    if (f >= 16 && f < 24) { hx = 44; hy = 30 - (f - 16) * 2; }
    else if (f >= 24 && f < 32) { hx = 56; hy = 40; }
    else if (f >= 32 && f < 40) { hx = 44; hy = 14 + (f - 32) * 2.4; }
    keep("feet", () => {
      for (const x of [31, 45]) {
        part(() => {
          box(x - 4, 61, 9, 4, SK, 2);
          box(x - 6, 64, 13, 2, BR, 0, null, TX_.wood);
          line(x - 2, 61, x + 0.5, 63, RD[9], 2); line(x + 3, 61, x + 0.5, 63, RD[9], 2);
        });
      }
    });
    const sh = shake;
    keep("yukata", () => {
      const cloth = (u, v) => TX_.weave(u, v) * 0.7;
      poly([[27, 31], [50, 31], [53, 45], [52, 62.5], [23, 62.5], [25, 45]], BL, null, (u, v) => -0.38 + cloth(u, v));
      poly([[27, 33], [34, 31], [31, 61], [24, 61], [26, 45]], BL, null, (u, v) => -0.14 + cloth(u, v));
      for (let y = 36; y < 61; y += 7) {
        for (let x = 27 + (y % 2) * 3; x < 51; x += 8) {
          for (let k = 0; k < 4; k++) {
            const a = k * Math.PI / 2 + 0.3;
            shape(x + Math.cos(a) * 1.3 - 0.8, y + Math.sin(a) * 1.3 - 0.8, x + Math.cos(a) * 1.3 + 0.8, y + Math.sin(a) * 1.3 + 0.8, () => IC[11], BL);
          }
          dot(x, y, GD[12], 1);
        }
      }
      line(38, 46, 36, 61, BL[1], 1); line(39, 46, 37.4, 61, BL[12], 1);
      line(46, 51, 47, 61, BL[2], 1); line(29, 52, 28, 61, BL[11], 1);
      poly([[32, 31], [38, 40], [44, 31], [41, 31], [38, 35], [35, 31]], WH, null, cloth);
      part(() => {
        box(25, 43, 28, 7, RD, 1, null, (u, v) => TX_.twill(u, v));
        line(26, 46.5, 51, 46.5, GD[13], 2);
        for (let x = 27; x < 51; x += 3) dot(x, 44.6, GD[9], 1);
      });
    }, 0, sh);
    part(() => {
      xf(0, 0, 0, shake, 0);
      tube(38, 28, 38, 33, 4, 4, SK, null, () => -0.18);
      ell(38, 19, 13, 14.5, SK, null, TX_.soft);
      ell(25.5, 21, 2.2, 3, SK); ell(50.5, 21, 2.2, 3, SK);
      line(25.5, 20, 25.5, 22.5, SK[4], 1); line(50.5, 20, 50.5, 22.5, SK[4], 1);
      ell(33, 10, 3.4, 2.2, SK, null, () => 0.4);
      dot(31.5, 9.4, W, 2);
      if (face) {
        for (const x of [32, 43]) {
          ell(x, 19.5, 1.8, 2.2, K); dot(x - 0.6, 18.6, W, 2);
          line(x - 2, 18, x + 2, 17.6, K, 2);
          line(x - 2.4, 15, x + 2.4, 14, BR[5], 2);
        }
        line(38, 21, 37, 24, SK[5], 1); line(37, 24, 39.4, 24, SK[5], 1);
        line(35, 27, 36.5, 28, RD[5], 2); line(36.5, 28, 39.5, 28, RD[5], 2); line(39.5, 28, 41, 27, RD[5], 2);
        line(36.5, 29, 39.5, 29, PK[9], 1);
      } else {
        ell(30, 25, 2.8, 1.7, PK, null, () => 0.25); ell(46, 25, 2.8, 1.7, PK, null, () => 0.25);
      }
    });
    keep("arm", () => {
      tube(28, 35, 19, 41, 4.5, 4, BL, null, TX_.weave);
      poly([[18, 40], [27, 39], [24, 49], [18, 47]], BL, null, (u, v) => -0.3 + TX_.weave(u, v));
      ell(17, 40, 3, 3, SK);
      line(15, 39, 18.5, 39.4, SK[5], 1);
    }, 0, sh);
    const sw = Math.sin(ph * 2) * 1.6;
    part(() => { tube(18, 39, 10, 34.4, 0.7, 0.7, BR); line(10.2, 35, 12 + sw, 41, K, 1); });
    part(() => {
      const lit = f % 8 < 4;
      shape(3, 40, 22, 62, (u, v, x, y) => {
        const nx = (u - 12 - sw) / 8.2, ny = (v - 51) / 10.2, d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        const gx = (u - 12 - sw) / 4.5, gy = (v - 50) / 6, glow = Math.max(0, 1 - gx * gx - gy * gy);
        const rib = ((v - 42) % 2.7 + 2.7) % 2.7 < 0.55 ? -0.2 : 0;
        const l = 0.42 - 0.24 * nx - 0.18 * ny + rib + TX_.speck(u - sw, v) * 0.5 + (lit ? 0.07 : 0);
        return glow > 0.12 ? pick(GD, 0.25 + glow * 0.75 + rib * 0.6 + (lit ? 0.1 : 0), x, y) : pick(OR, l, x, y);
      });
      box(8 + sw, 40, 9, 3, DK, 1); box(8 + sw, 60, 9, 3, DK, 1);
      line(10 + sw, 63, 10 + sw, 65, RD[10], 1); line(12.5 + sw, 63, 12.5 + sw, 66, RD[9], 2);
    });
    part(() => {
      const mx = (48 + hx) / 2 + 6, my = (38 + hy) / 2 + 3;
      tube(48, 35 + sh, mx, my, 4.5, 4, BL, null, TX_.weave);
      tube(mx, my, hx + 2, hy + 3, 3.5, 2.5, BL, null, TX_.weave);
    });
    part(() => {
      ell(hx, hy, 4.4, 4.6, SK);
      for (let k = -1; k <= 1; k++) line(hx + k * 2 - 1, hy - 4, hx + k * 2 - 1, hy - 1, SK[5], 1);
      line(hx - 3.4, hy + 1.4, hx - 1, hy + 2.6, SK[5], 1);
    });
    if (f < 16 || f >= 40) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const s of [-1, 1]) {
        arc(38 + s * (15 + d), 30, 3.6, s > 0 ? -0.7 : 2.44, s > 0 ? 0.7 : 3.84, GY[9], 2);
        arc(38 + s * (17 + d), 30, 4.4, s > 0 ? -0.55 : 2.6, s > 0 ? 0.55 : 3.69, GY[11], 1);
      }
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return nopperabo_hi;
},
function(){
const cape_coat_hi = (() => {
  // ケープコート　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const DG = R("0f2b2a 17463a 236148 337f58 58a872");
  const IV = R("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");

  // 24コマで一巡するので、姿勢ごとに一度だけ描く
  function scene(f, ph) {
    keep("pose" + (f % 24), () => pose(f % 24, (f % 24) * Math.PI / 24));
    if (f % 24 < 6) spark(30, 21, f % 24 < 3 ? 1.6 : 2.6, GD[14]);
  }
  function pose(f, ph) {
    const w = Math.sin(ph * 2), lift = (w + 1) / 2;
    const plaid = (u, v, x, y) => {
      const a = ((u % 7) + 7) % 7, b = ((v % 7) + 7) % 7;
      const weave = ((x + y) & 2) ? 0.08 : -0.06;
      if (Math.abs(a - 3.3) < 0.25 || Math.abs(b - 3.3) < 0.25) return pick(GD, 0.72 + weave, x, y);
      if (a < 2 && b < 2) return pick(DG, 0.4 + weave, x, y);
      if (a < 2 || b < 2) return pick(RD, 0.3 + weave, x, y);
      if (Math.abs(a - 5) < 0.2 || Math.abs(b - 5) < 0.2) return pick(IV, 0.7, x, y);
      return pick(RD, 0.68 + weave, x, y);
    };
    const hem = x => 62 + Math.sin(x * 0.22 - ph * 4) * 2;
    const wool = (u, v) => TX_.twill(u, v) + TX_.speck(u, v) * 0.5;
    const fold = k => (u, v, x, y) => pick(DG, k + Math.sin(u * 0.75 + (v - 30) * 0.06) * 0.13 - (v - 40) * 0.004 + wool(u, v), x, y);
    part(() => {
      const p = [[26, 14], [46, 14], [60, hem(60) - 2]];
      for (let x = 56; x >= 14; x -= 3) p.push([x, hem(x) + 1]);
      p.push([12, hem(12) - 2]);
      poly(p, plaid);
    });
    part(() => {
      const p = [[27, 13], [35, 16], [33, 36], [31 - lift * 3, hem(31)]];
      for (let x = 27; x >= 11; x -= 4) p.push([x, hem(x)]);
      p.push([8, hem(8) - 4], [16, 30]);
      poly(p, fold(0.55));
      tube(22, 34, 17, hem(17) - 3, 0.9, 0.9, DG, null, () => -0.25);
      line(23.5, 36, 19.5, hem(19) - 4, DG[13], 1);
      for (let x = 11; x < 30; x += 1.6) dot(x, hem(x) - 1.6, DG[13], 1);
    });
    const fx = 46 + lift * 16, fy = 56 - lift * 16;
    part(() => {
      const p = [[45, 13], [37, 16], [39, 36], [41, hem(41)], [44.5, hem(44.5)], [48, hem(48)], [fx, fy], [56, 30]];
      poly(p, fold(0.48));
      tube(48, 32, 49, 52, 0.9, 0.9, DG, null, () => -0.25);
      line(40.6, 30, 42, hem(42) - 2, DG[13], 1);
    });
    part(() => {
      poly([[48, hem(48)], [fx, fy], [64, hem(62) - lift * 10], [56, hem(56) + 1]], plaid);
      tube(48, hem(48), fx, fy, 1.4, 1.4, DG, null, wool);
    });
    part(() => {
      const d = w;
      const shade = k => (u, v) => k + wool(u, v) + Math.sin(u * 0.62 + v * 0.1) * 0.08;
      poly([[28, 11], [35, 17], [34, 36 + d], [24, 34], [12, 37 - d], [13, 26], [19, 15]], DG, null, shade(-0.18));
      poly([[44, 11], [37, 17], [38, 36 - d], [48, 34], [60, 37 + d], [59, 26], [53, 15]], DG, null, shade(-0.26));
      poly([[28, 12], [19, 16], [14, 27], [13, 34], [20, 24], [26, 17]], DG, null, shade(0.02));
      poly([[53, 17], [58, 26], [59, 35], [53, 33], [52, 24]], DG, null, shade(-0.42));
      line(14, 36 - d, 24, 33, DG[15], 1); line(24, 33, 33, 35 + d, DG[15], 1);
      line(39, 35 - d, 48, 33, DG[13], 1); line(48, 33, 59, 36 + d, DG[13], 1);
      line(14, 34.4 - d, 24, 31.5, GD[10], 1); line(24, 31.5, 33, 33.4 + d, GD[10], 1);
      line(39, 33.4 - d, 48, 31.5, GD[9], 1); line(48, 31.5, 58.5, 34.4 + d, GD[9], 1);
      line(22, 20, 19, 30, DG[3], 1); line(48, 19, 52, 29, DG[3], 1);
    });
    keep("collar", () => {
      part(() => { ell(36, 11, 8, 4, DG, null, wool); ell(36, 11, 5.5, 2.4, DK, null, () => -0.4); });
      part(() => { poly([[27, 8], [34, 13], [33, 20], [25, 14]], DG, null, wool); line(28, 9, 33, 13, DG[16], 1); line(33, 14, 32.4, 19, DG[14], 1); });
      part(() => { poly([[45, 8], [38, 13], [39, 20], [47, 14]], DG, null, (u, v) => -0.15 + wool(u, v)); line(44, 9, 39, 13, DG[15], 1); line(39, 14, 39.6, 19, DG[13], 1); });
      for (let x = 33.5; x <= 38.5; x += 0.9) dot(x, 22.5 + Math.sin((x - 33.5) / 5 * Math.PI) * 1.8, Math.round(x * 1.1) % 2 ? GD[6] : GD[14], 2);
      for (const q of [[31.5, 22, 3], [40.5, 22, 3], [32, 30, 2]]) {
        part(() => { ell(q[0], q[1], q[2], q[2], GD); ell(q[0], q[1], q[2] * 0.5, q[2] * 0.5, GD, null, () => -0.3); dot(q[0] - 1, q[1] - 1, W, 2); });
      }
    });
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cape_coat_hi;
},
function(){
const arepa_hi = (() => {
  // アレパサンド　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const DG = R("0f2b2a 17463a 236148 337f58 58a872");
  const LM = R("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");

  const corn = R("a86a20 d9992f f4bf48 ffd966 fff0a8");
  const crumb = (u, v) => TX_.grit(u, v) * 0.65;
  const toast = (cx, cy, list) => list.forEach((q, i) => {
    const ragged = (rx, ry, c) => shape(cx + q[0] - rx, cy + q[1] - ry, cx + q[0] + rx, cy + q[1] + ry, (u, v, x, y) => {
      const d = Math.hypot((u - cx - q[0]) / rx, (v - cy - q[1]) / ry) + (sn(u * 1.1 + i * 7, v * 1.1) - 0.5) * 0.8;
      return d < 0.9 ? pick(c, 0.55 + crumb(u, v), x, y) : 0;
    }, corn);
    ragged(q[2] * 1.15, q[2] * 0.72, TN);
    ragged(q[2] * 0.65, q[2] * 0.4, BR);
  });
  function scene(f, ph) {
    const hop = Math.abs(Math.sin(ph * 3)) * 3;
    keep("bottom", () => {
      ell(36, 52, 29, 13, corn, null, crumb);
      ell(36, 47, 27, 6, corn, null, (u, v) => 0.14 + crumb(u, v));
      toast(36, 55, [[-15, 1, 4], [3, 4, 5], [17, -1, 3.5], [-4, 6, 2.2]]);
    });
    keep("meat", () => {
      ell(36, 44, 25, 7, BR, null, (u, v) => -0.3 + crumb(u, v));
      for (let i = 0; i < 46; i++) {
        const x = 13 + (i * 13.7) % 43, y = 40 + (i * 7.3) % 9;
        tube(x, y, x + 6, y + (i % 3) - 1, 0.55, 0.35, BR, null, () => (i % 4) * 0.07 - 0.02);
      }
    }, 0, -hop * 0.45);
    const meat = R("6e2418 a0412a cc6a3c eb9a60");
    [[10, 43, 21, 39], [11, 39, 20, 45], [13, 46, 23, 44], [12, 41, 22, 42]].forEach((q, i) => {
      const y = -hop * (i % 2 ? 0.7 : 0.4);
      keep("strip" + i, () => {
        const mx = (q[0] + q[2]) / 2, my = (q[1] + q[3]) / 2 - 2;
        path([[q[0], q[1]], [mx, my], [q[2], q[3]]], 1.7, 1.1, meat, null, TX_.grit);
        line(q[0] + 0.5, q[1] - 0.6, mx, my - 0.8, meat[15], 1); line(mx, my - 0.8, q[2] - 1, q[3] - 0.8, meat[13], 1);
      }, 0, y);
    });
    for (let k = 0; k < 3; k++) {
      const x = 44 + k * 5, y = 43 - k + (k % 2);
      keep("avo" + k, () => {
        xf(0.5, x, y);
        ell(x, y, 9, 4.6, DG, null, TX_.grit);
        ell(x, y - 0.8, 8, 3.4, LM, null, TX_.soft);
        ell(x - 1, y - 1.4, 5.2, 1.7, LM, null, () => 0.35);
        line(x - 4, y - 2, x + 1, y - 2.4, LM[16], 1);
        for (let i = -6; i < 7; i += 3) line(x + i, y - 1, x + i + 1.4, y + 1.4, LM[9], 1);
        still();
      }, 0, -hop);
    }
    [[28, 41], [35, 40], [27, 46], [38, 45], [32, 45]].forEach((q, n) => {
      keep("bean" + n, () => {
        ell(q[0], q[1], 3.9, 3.4, DK, null, () => -0.14);
        line(q[0] - 1, q[1] + 1, q[0] + 2, q[1] + 0.4, DK[9], 1);
        dot(q[0] - 1.2, q[1] - 1.2, DK[15], 2); dot(q[0] - 2, q[1] - 1.4, W, 1);
      }, 0, -(q[0] % 4 ? hop : hop * 0.5));
    });
    keep("top", () => {
      const top = 30;
      shape(8, top - 16, 64, top + 8, (u, v, x, y) => {
        const nx = (u - 36) / 27, ny = (v - top) / (v < top ? 13 : 6);
        const d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        return pick(corn, 0.12 - 0.3 * nx - 0.45 * ny + 0.55 * Math.sqrt(1 - d) + crumb(u, v), x, y);
      });
      toast(36, top - 3, [[-13, -2, 4.5], [2, -6, 3.5], [12, 1, 5], [-3, 3, 3], [21, -1, 2.2], [-20, 3, 2]]);
      line(19, top - 7.4, 22, top - 9, corn[16], 2); line(22, top - 9, 28, top - 10.4, corn[16], 1);
      for (let i = 0; i < 30; i++) dot(16 + (i * 11.3) % 40, top - 8 + (i * 4.9) % 10, i % 2 ? corn[15] : corn[5], 1);
    }, 0, -hop);
    steam(20, 14, f, 7, 0, IC);
    steam(38, 13, f, 8, 8, IC);
    steam(54, 15, f, 9, 16, IC);
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return arepa_hi;
},
function(){
const mime_artist_hi = (() => {
  // パントマイマー　12fps・48コマ
  const S = 164, SPAN = 77, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = R("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const PK = R("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  function scene(f, ph) {
    const stage = Math.floor(f / 12);
    const s = f % 12, ease = Math.min(1, s / 5);
    const posL = [[13, 33], [13, 22]], posR = [[59, 26], [59, 39]];
    const lerp = (a, b) => [a[0] + (b[0] - a[0]) * ease, a[1] + (b[1] - a[1]) * ease - Math.sin(ease * Math.PI) * 4];
    const L = stage === 0 ? lerp(posL[1], posL[0]) : stage === 1 ? posL[0] : stage === 2 ? lerp(posL[0], posL[1]) : posL[1];
    const M = stage === 0 ? posR[1] : stage === 1 ? lerp(posR[1], posR[0]) : stage === 2 ? posR[0] : lerp(posR[0], posR[1]);
    const lean = [-1, 1, -1, 1][stage];
    const blink = f % 24 === 20 || f % 24 === 21;
    keep("legs", () => {
      part(() => {
        tube(32, 46, 27, 61, 4.5, 3.5, DK, null, TX_.twill);
        tube(40, 46, 46, 61, 4.5, 3.5, DK, null, TX_.twill);
        box(28, 43, 17, 8, DK, 2, null, TX_.twill);
        line(36.5, 46, 36.5, 51, DK[1], 1);
        line(31, 49, 28, 58, DK[11], 1); line(41, 49, 44.6, 58, DK[9], 1);
      });
      for (const x of [25, 48]) {
        part(() => {
          ell(x, 62, 7, 3, DK, null, () => -0.15);
          line(x - 4, 60.4, x - 1, 59.8, DK[15], 1); dot(x - 4.5, 61, W, 1);
        });
      }
    });
    keep("torso", () => {
      poly([[27, 30], [45, 30], [45, 45], [27, 45]], (u, v, x, y) => {
        const l = 0.82 - (u - 27) * 0.025 + Math.sin(u * 0.8 + v * 0.2) * 0.07 + TX_.weave(u, v) * 0.5;
        return Math.floor((v - 30) / 2.4) % 2 ? pick(DK, l * 0.45, x, y) : pick(WH, l, x, y);
      });
      box(27, 43, 19, 4, DK);
      box(34.5, 43.6, 3, 2.8, GY, 0);
      for (const x of [30.5, 41.5]) {
        box(x - 0.8, 30, 2.4, 14, DK, 0);
        ell(x + 0.4, 42.4, 1, 1, GD);
      }
    }, lean);
    for (const q of [[28, L, -1, 0], [44, M, 1, 1]]) {
      keep("arm" + q[3] + "_" + f, () => {
        const hx = q[1][0], hy = q[1][1], sx = q[0] + lean;
        const ex = (sx + hx) / 2, ey = Math.max(33, hy) + 6;
        const stripe = (x0, y0, x1, y1) => {
          for (let k = 0; k < 6; k++) {
            tube(x0 + (x1 - x0) * k / 6, y0 + (y1 - y0) * k / 6, x0 + (x1 - x0) * (k + 1) / 6, y0 + (y1 - y0) * (k + 1) / 6, 3, 3, k % 2 ? DK : WH, null, TX_.weave);
          }
        };
        stripe(sx, 33, ex, ey);
        stripe(ex, ey, hx, hy + 6);
      });
    }
    keep("head" + (blink ? 1 : 0), () => {
      part(() => {
        tube(36, 27, 36, 30, 3, 3, WH, null, () => -0.2);
        ell(36, 19, 11, 11, WH, null, TX_.soft);
        ell(25.5, 20, 2, 2.6, WH); ell(46.5, 20, 2, 2.6, WH);
        line(25.5, 19, 25.5, 21, WH[3], 1); line(46.5, 19, 46.5, 21, WH[3], 1);
        for (const x of [31, 41]) {
          line(x, 13.6, x, 16.2, K, 2);
          if (blink) line(x - 1.4, 19, x + 1.4, 19, K, 2);
          else { ell(x, 19, 1.7, 1.9, K); dot(x - 0.6, 18.2, W, 2); line(x - 2, 17, x + 2, 16.6, K, 1); }
          line(x, 21.6, x, 23.6, K, 2);
        }
        ell(36, 22, 1.2, 0.9, WH, null, () => -0.25);
        line(33, 25, 36, 26, RD[6], 2); line(36, 26, 39, 25, RD[6], 2); line(34.4, 26.8, 37.6, 26.8, RD[11], 1);
        ell(29.5, 24, 2, 1.4, PK, null, () => 0.3); ell(42.5, 24, 2, 1.4, PK, null, () => 0.3);
      });
      part(() => {
        ell(33, 9, 13, 4.6, DK, null, TX_.speck);
        box(27, 9, 19, 3, DK, 1);
        ell(32, 4.8, 1.6, 1.6, DK);
        ell(29, 7.6, 4.4, 1.2, DK, null, () => 0.4);
        line(28, 11, 45, 11, RD[6], 1);
      });
    }, lean);
    for (const q of [[L, 0], [M, 1]]) {
      const hx = q[0][0], hy = q[0][1], side = hx < 36 ? 1 : -1;
      part(() => {
        for (let k = 0; k < 4; k++) tube(hx - 4.5 + k * 3, hy, hx - 4.5 + k * 3, hy - 7 + (k === 0 || k === 3 ? 2 : 0), 1.2, 1.15, WH);
        tube(hx + side * 3, hy + 4, hx + side * 8, hy, 1.6, 1.4, WH);
        box(hx - 6, hy - 1, 12, 8, WH, 3, null, TX_.soft);
        for (let k = 0; k < 3; k++) line(hx - 3 + k * 3, hy - 4, hx - 3 + k * 3, hy + 0.6, WH[1], 1);
        line(hx - 3, hy + 3, hx + side * 1.5, hy + 4.4, WH[5], 1);
        box(hx - 4, hy + 7, 9, 3, DK, 1);
        ell(hx + side * 2, hy + 8.4, 0.8, 0.8, GD);
      });
    }
    if (s >= 5 && s < 10) {
      const q = stage % 2 === 0 ? L : M, col = stage % 2 === 0 ? BL[12] : BL[10];
      const g0 = (s - 5) * 0.4;
      for (const d of [[-0.72, -0.72], [0.72, -0.72], [0, -1]]) {
        for (let k = 0; k < 10; k++) {
          const r = 9.4 + g0 + k * 0.4;
          glint(q[0] + d[0] * r, q[1] + d[1] * r, col, k < 5 ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mime_artist_hi;
},
function(){
const sprout_observation_hi = (() => {
  // 発芽の観察ポット　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = R("173f2c 236b37 36983f 62c24a aee86a");
  const LM = R("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const IV = R("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");

  function scene(f, ph) {
    const g2 = f < 30 ? 0.3 + 0.7 * f / 30 : f < 38 ? 1 : 1 - 0.7 * (f - 37) / 11;
    keep("jar", () => {
      box(14, 30, 45, 36, IC, 7);
      box(17, 32, 39, 31, IC, 5, null, (u, v) => 0.04 + Math.sin(u * 0.28 - 1) * 0.08);
      line(18, 33.5, 55, 33.5, IC[5], 1);
      for (let y = 40; y <= 52; y += 4) line(50, y, y % 8 ? 53 : 54.4, y, IC[4], 1);
    });
    keep("cotton", () => {
      part(() => {
        const fluff = (u, v) => (sn(u * 0.8, v * 0.8) - 0.5) * 0.45;
        for (const q of [[23, 56, 7], [32, 57, 8], [43, 56, 8], [50, 57, 6]]) ell(q[0], q[1], q[2], q[2] * 0.8, WH, null, fluff);
        box(18, 56, 37, 7, WH, 4, null, fluff);
        for (let i = 0; i < 40; i++) {
          const x = 19 + (i * 17.3) % 35, y = 53 + (i * 5.7) % 9;
          line(x, y, x + 1.4, y + (i % 3 - 1) * 0.7, i % 3 ? WH[3] : IC[5], 1);
        }
      });
    });
    part(() => {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14 * Math.min(1, g2 * 1.2);
        p.push([33 - u * 7 + Math.sin(u * 7) * 2.5, 49 + u * 12]);
      }
      path(p, 2.1, 0.5, IV, null, TX_.speck);
      for (let i = 2; i < 13; i += 2) line(p[i][0], p[i][1], p[i][0] + (i % 4 ? -2.6 : 2.6), p[i][1] + 1, IV[12], 1);
      if (g2 > 0.6) {
        line(29, 53, 23, 55, IV[9], 1); line(30, 57, 36, 61, IV[9], 1);
        line(25.6, 54, 23.6, 57, IV[13], 1); line(33.6, 59.4, 34, 62, IV[13], 1);
      }
    });
    const top = 45 - g2 * 24, sway = Math.sin(ph * 2) * 1.5 * g2;
    part(() => {
      path([[36, 47], [38.2, 43.6], [39, 40], [38.6, (40 + top) / 2], [37, (top * 2 + 40) / 3], [36 + sway, top]], 2.4, 1.6, LM, null, TX_.speck);
    });
    keep("seed", () => {
      const skin = (u, v) => TX_.grit(u, v) * 0.5;
      part(() => { xf(-0.35, 34, 48); ell(31, 49, 7, 5.4, TN, null, skin); line(27, 50.6, 34, 49.6, TN[5], 1); still(); });
      part(() => {
        xf(0.45, 40, 48); ell(41, 48.5, 5.5, 4.4, TN, null, skin); line(38, 50, 44, 49, TN[5], 1); still();
        dot(28, 47, TN[15], 3); dot(29.4, 45.8, W, 2);
      });
    });
    const sz = 0.3 + g2 * 0.75, cx = 36 + sway;
    for (const s of [-1, 1]) {
      part(() => {
        xf(-s * (0.95 - g2 * 0.6), cx, top);
        ell(cx + s * 9 * sz, top, 10 * sz, 6 * sz, GR, null, TX_.soft);
        line(cx + s, top, cx + s * 16 * sz, top, GR[14], 2);
        for (let k = 1; k <= 3; k++) {
          const x = cx + s * k * 4 * sz;
          line(x, top, x + s * 3 * sz, top - 3.2 * sz, GR[12], 1);
          line(x, top, x + s * 3 * sz, top + 3.2 * sz, GR[11], 1);
        }
        still();
      });
    }
    part(() => ell(cx, top, 2.4, 2.4, LM));
    keep("glass", () => {
      part(() => { box(13, 29, 6, 4, IC, 2); });
      part(() => { box(54, 29, 6, 4, IC, 2); });
      line(18.4, 36, 18.4, 50, W, 2); line(20, 37, 20, 43, W, 1); line(18.4, 53, 18.4, 56, W, 2);
      line(54.4, 39, 54.4, 52, IC[13], 1);
    });
    const t = (f % 24) / 24;
    part(() => { ell(50, 38 + t * 14, 1.1, 1.5, BL, null, () => 0.3); });
    glint(49.6, 37.4 + t * 14, W);
    if (f >= 28 && f < 40) spark(cx + 13, top - 8, f % 4 < 2 ? 2.4 : 1.4, GD[13]);
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sprout_observation_hi;
},
function(){
const audiometry_headset_hi = (() => {
  // 聴力検査ヘッドホン　12fps・48コマ
  const S = 164, SPAN = 77, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = R("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");

  function scene(f, ph) {
    const left = f < 24, s = f % 24;
    const press = s >= 12 && s < 20;
    const arcPts = (a, b) => {
      const p = [];
      for (let i = a; i <= b; i++) {
        const q = Math.PI + i * Math.PI / 28;
        p.push([36 + Math.cos(q) * 18, 27 + Math.sin(q) * 20]);
      }
      return p;
    };
    keep("band", () => {
      part(() => { path(arcPts(0, 28), 3, 3, GY, null, TX_.speck); });
      part(() => {
        path(arcPts(6, 22), 3.9, 3.9, DK, null, TX_.grit);
        const p = arcPts(7, 21);
        for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1] - 2, p[i + 1][0], p[i + 1][1] - 2, DK[13], 1);
      });
      part(() => {
        path([[18, 40], [15, 46], [15.6, 53], [20, 59], [25, 60.4], [29, 59], [32, 56]], 1.2, 1.2, DK);
        path([[54, 40], [57, 46], [56.4, 53], [52, 59], [48, 60.4], [44, 59], [40, 56]], 1.2, 1.2, DK);
      });
    });
    for (const q of [[21, -1, BL, "l"], [51, 1, RD, "r"]]) {
      const x = q[0], d = q[1];
      keep("ear" + q[3], () => {
        part(() => { box(x - 3, 20, 7, 9, GY, 2, null, TX_.brush); line(x + 0.5, 22, x + 0.5, 27, GY[3], 1); });
        part(() => {
          ell(x - d * 5, 35, 5, 11, DK, null, TX_.grit);
          ell(x - d * 5.6, 35, 2.4, 7.6, DK, null, () => -0.3);
        });
        part(() => {
          ell(x + d * 1, 35, 8, 13, q[2], null, TX_.speck);
          ell(x + d * 2, 35, 5, 9, q[2], null, () => -0.22);
          ell(x + d * 2, 35, 4, 7.6, q[2], null, TX_.speck);
          ell(x + d * 2, 35, 2.1, 3.1, GY, null, TX_.brush);
          dot(x + d * 2 - 0.8, 33.4, W, 2);
          line(x - 3.6 + d, 28, x - 1.6 + d, 25, q[2][15], 1);
        });
      });
      if ((d < 0) === left && s < 16) {
        for (let k = 0; k < 3; k++) {
          const r = 9 + ((s + k * 2.6) % 8);
          const a = d < 0 ? Math.PI : 0;
          arc(x + d * 1, 35, r, a - 0.58, a + 0.58, q[2][11], 2);
          arc(x + d * 1, 35, r + 1, a - 0.4, a + 0.4, q[2][7], 1);
        }
      }
    }
    const dy = press ? 2 : 0;
    keep(press ? "btn1" : "btn0", () => {
      part(() => {
        box(30, 37 + dy, 13, 8, press ? GD : RD, 4);
        ell(34, 39.4 + dy, 2, 1, press ? GD : RD, null, () => 0.45);
        dot(33, 39 + dy, W, 2);
      });
      part(() => {
        box(28, 43, 17, 22, WH, 6, null, TX_.speck);
        box(30, 43, 13, 4, GY, 1, null, TX_.brush);
        ell(36.5, 54, 3.6, 3.6, GY, null, () => -0.2);
        ell(36.5, 54, 2.8, 2.8, press ? GD : DK);
        if (press) dot(35.4, 53, W, 2);
        for (let x = 33; x <= 40; x += 1.8) dot(x, 60.6, WH[3], 2);
        line(31, 62.8, 41, 62.8, WH[4], 1);
      });
    });
    if (press) {
      spark(27, 38, s % 4 < 2 ? 2.2 : 1.2, GD[13]);
      spark(46, 38, s % 4 < 2 ? 1.2 : 2.2, GD[13]);
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return audiometry_headset_hi;
},
function(){
const lizard_tail_hi = (() => {
  // トカゲのしっぽ　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const GY = R("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const LM = R("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IV = R("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PK = R("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  function scene(f, ph) {
    const hop = Math.abs(Math.sin(ph * 4)) * 3;
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, v = 1 - u;
      const x = v * v * v * 17 + 3 * v * v * u * 40 + 3 * v * u * u * 72 + u * u * u * 40;
      const y = v * v * v * 54 + 3 * v * v * u * 71 + 3 * v * u * u * 34 + u * u * u * 11;
      const w = Math.sin(ph * 4 - u * 4.5) * 5 * u;
      const r = 0.8 + 10 * Math.pow(v, 0.8);
      pts.push([x + w, y + w * 0.4 - hop, r, 1 / (r * r), 0]);
    }
    for (let i = 1; i <= 60; i++) pts[i][4] = pts[i - 1][4] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    // 12コマで一巡するので姿勢ごとに一度だけ描く
    keep("tail" + (f % 12), () => {
      shape(6, 4, 69, 69, (x, y, px, py) => {
        let best = 1.0001, bi = -1;
        for (let i = 0; i <= 60; i++) {
          const p = pts[i], dx = x - p[0], dy = y - p[1], d = (dx * dx + dy * dy) * p[3];
          if (d < best) { best = d; bi = i; }
        }
        if (bi < 0) return 0;
        const a = pts[Math.max(0, bi - 1)], b = pts[Math.min(60, bi + 1)], p = pts[bi];
        let tx = b[0] - a[0], ty = b[1] - a[1];
        const len = Math.hypot(tx, ty) || 1;
        tx /= len; ty /= len;
        const u = ((x - p[0]) * -ty + (y - p[1]) * tx) / p[2];
        const along = p[4] + (x - p[0]) * tx + (y - p[1]) * ty;
        const lit = 0.55 - ((x - p[0]) * 0.55 + (y - p[1]) * 0.8) / p[2] * 0.5;
        // うろこ
        const cell = 2.3, row = Math.floor((u * p[2] + 20) / cell);
        const sa = (along + (row & 1) * cell / 2) / cell, sb = (u * p[2] + 20) / cell;
        const ex = sa - Math.floor(sa) - 0.5, ey = sb - Math.floor(sb) - 0.5;
        const rim = ex * ex + ey * ey > 0.22 ? -0.18 : ex < -0.1 && ey < 0 ? 0.14 : 0;
        if (Math.abs(u) < 0.15) return pick(BL, 0.72 + rim + (lit - 0.5) * 0.5, px, py);
        if (Math.abs(Math.abs(u) - 0.56) < 0.12 && bi < 50) return pick(BL, lit * 0.6 + rim * 0.7, px, py);
        return pick(LM, lit * 0.92 + rim, px, py);
      });
    });
    const p = pts[0];
    part(() => {
      xf(-0.75, p[0], p[1]);
      ell(p[0] - 3, p[1] + 1, 6.5, 9.5, PK);
      ell(p[0] - 3.5, p[1] + 1, 4.4, 7, RD, null, TX_.grit);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        line(p[0] - 4 + Math.cos(a) * 1.6, p[1] + 1 + Math.sin(a) * 2.4, p[0] - 3.6 + Math.cos(a) * 3.4, p[1] + 1 + Math.sin(a) * 5.6, PK[13], 1);
      }
      ell(p[0] - 4, p[1] + 1, 1.7, 2.5, IV);
      still();
    });
    const s = f % 12;
    spark(p[0] - 5, p[1] - 6, s < 6 ? 3 : 1.4, GD[14]);
    if (s >= 4) spark(p[0] + 4, p[1] + 10, s < 8 ? 1.4 : 2.2, GD[13]);
    const d = Math.sin(ph * 4) > 0 ? 0 : 2;
    arc(46, 22, 16 + d, -0.55, 0.15, GY[10], 2);
    arc(36, 33, 24 + d, 3.5, 4.1, GY[10], 2);
    arc(46, 22, 19 + d, -0.45, 0.05, GY[12], 1);
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return lizard_tail_hi;
},
function(){
const senbon_kuji_hi = (() => {
  // 千本引きのひもくじ　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = R("173f2c 236b37 36983f 62c24a aee86a");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = R("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");
  const SK = R("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const PU = R("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");
  const PK = R("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  function scene(f, ph) {
    const p = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : 1 - (f - 35) / 13;
    const jump = f >= 16 && f < 36 ? Math.abs(Math.sin((f - 16) * Math.PI / 10)) * 3 : 0;
    const up = p * 11 + jump;
    const boxes = [[7, 46, 12, BL], [20, 44, 11, GR], [31, 42, 12, RD], [44, 45, 10, PU], [54, 47, 11, TE]];
    keep("table", () => {
      part(() => {
        box(5, 55, 62, 5, TN, 1, null, TX_.wood);
        box(8, 60, 56, 6, BR, 1, null, TX_.wood);
        for (let x = 12; x < 62; x += 8) {
          const red = x % 16 === 12;
          box(x, 61, 4.4, 4.4, red ? RD : WH, 0, null, TX_.weave);
        }
        line(6, 59.4, 66, 59.4, TN[2], 1);
      });
    });
    const knot = [36, 17];
    const col = [BL, GR, RD, PU, TE];
    boxes.forEach((b, i) => {
      const bx = b[0] + b[2] / 2, by = b[1] - (i === 2 ? up : 0);
      const m = [(knot[0] + bx) / 2 + (bx - 36) * 0.18, (knot[1] + by) / 2 - 2];
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8, v = 1 - u;
        pts.push([v * v * knot[0] + 2 * u * v * m[0] + u * u * bx, v * v * knot[1] + 2 * u * v * m[1] + u * u * by]);
      }
      keep(i === 2 ? "cord2_" + f : "cord" + i, () => {
        path(pts, 0.65, 0.65, col[i], null, (u, v) => ((v * 1.4) % 2 < 0.8 ? 0.45 : 0.1));
      });
    });
    const pull = p * 4;
    boxes.forEach((b, i) => {
      const win = i === 2;
      const x = b[0], y = b[1] - (win ? up : 0), w = b[2], h = 55 - b[1];
      keep("gift" + i, () => {
        const y0 = b[1];
        part(() => {
          box(x, y0, w, h, b[3], 1, null, (u, v) => ((u + v) % 4 < 1 ? 0.1 : 0) + TX_.speck(u, v) * 0.4);
          box(x + Math.floor(w / 2) - 1, y0, 3, h, win ? GD : WH, 0);
          box(x, y0 + Math.floor(h / 2), w, 2.2, win ? GD : WH, 0);
          for (let k = 2; k < w - 1; k += 4) dot(x + k, y0 + 2, b[3][15], 1);
        });
        part(() => {
          const cx = x + Math.floor(w / 2);
          const rib = win ? GD : WH;
          ell(cx - 3, y0 - 1, 3, 2.2, rib); ell(cx + 3, y0 - 1, 3, 2.2, rib);
          ell(cx - 3, y0 - 1, 1.3, 0.8, rib, null, () => -0.4); ell(cx + 3, y0 - 1, 1.3, 0.8, rib, null, () => -0.4);
          ell(cx, y0 - 0.5, 1.7, 1.7, rib, null, () => -0.1);
        });
      }, 0, y - b[1]);
    });
    keep("tassel" + (f % 24), () => {
      [[-13, 8, BL], [-8, 12, GR], [8, 12, PU], [13, 8, TE]].forEach((t, i) => {
        const sx = Math.sin((f % 24) * Math.PI / 12 + i) * 1.2;
        const ex = 36 + t[0] + sx;
        path([[36, 16], [36 + t[0] * 0.45, 11.4], [36 + t[0] * 0.75, 11.2], [ex, 10 + t[1]]], 0.7, 0.7, t[2]);
        part(() => {
          ell(ex, 12 + t[1], 2.3, 3.2, t[2]);
          for (let k = -1; k <= 1; k++) line(ex + k * 0.9, 12 + t[1], ex + k * 1.3, 15 + t[1], t[2][4], 1);
          box(ex - 1.4, 9.4 + t[1], 2.8, 1.4, GD);
        });
      });
    });
    keep("band", () => {
      part(() => {
        box(31, 15, 11, 6, GD, 2);
        for (let x = 32.5; x < 41; x += 2) line(x, 15.6, x, 19.8, GD[6], 1);
        line(32, 17.6, 40, 17.6, RD[8], 2);
      });
    });
    const hy = 13 - pull;
    part(() => { tube(36, 16, 37, hy + 2, 1.2, 1.2, RD, null, (u, v) => (v % 1.6 < 0.6 ? 0.3 : 0)); });
    keep("hand", () => {
      part(() => {
        tube(43, 14, 54, 14, 3.6, 4.4, SK, null, TX_.soft);
        ell(40, 14, 4.4, 4.2, SK);
        ell(36.5, 15.5, 2.4, 1.8, SK, null, () => -0.1);
        ell(37, 12.5, 2.6, 1.8, SK);
        line(39, 16, 42, 16, SK[4], 1); line(38.6, 13.8, 41.6, 14.2, SK[4], 1);
        dot(36.2, 11.8, SK[16], 2); line(42.6, 12, 42.6, 16, SK[6], 1);
      });
      part(() => { box(54, 9, 10, 11, BL, 2, null, TX_.twill); line(56, 10, 56, 18, IC[9], 2); });
    }, 0, hy - 13);
    if (f >= 16 && f < 36) {
      const r = f % 6 < 3 ? 3 : 1.4;
      spark(24, 25, r, GD[13]); spark(52, 30, 4.4 - r, GD[13]); spark(19, 36, r - 0.6, PK[13]); spark(57, 40, 3.6 - r, PK[13]);
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return senbon_kuji_hi;
}
]);
