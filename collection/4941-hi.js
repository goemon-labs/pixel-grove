window.pixelBatch("4941-hi",[
function(){
const food_waste_dryer_hi = (() => {
  // 生ごみ処理機　12fps・48コマ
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
  const GR = R("173f2c 236b37 36983f 62c24a aee86a");
  const DG = R("0f2b2a 17463a 236148 337f58 58a872");
  const LM = R("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");

  function scene(f, ph) {
    const open = f < 14;
    const dry = f >= 32;
    if (open) {
      keep("lid1", () => {
        part(() => {
          xf(0.5, 54, 25);
          box(20, 19, 34, 7, GR, 3, null, TX_.speck);
          box(31, 16, 12, 4, DG, 1);
          line(23, 24.6, 51, 24.6, WH[11], 2);
          line(24, 20.4, 40, 20.4, GR[15], 1);
          still();
        });
      });
    }
    keep("body", () => {
      part(() => {
        box(16, 24, 40, 38, WH, 7, null, TX_.speck);
        box(16, 24, 40, 9, GR, 4, null, TX_.speck);
        rect(17, 33, 38, 2, DG[7]);
        line(19, 25.4, 52, 25.4, GR[16], 1);
        line(18, 58.6, 54, 58.6, WH[4], 1);
      });
      part(() => box(20, 61, 8, 4, DK));
      part(() => box(44, 61, 8, 4, DK));
    });
    if (open) {
      keep("mouth", () => {
        part(() => {
          ell(36, 26, 15, 3.8, GY, null, TX_.brush);
          ell(36, 26.2, 13, 2.8, DK, null, () => -0.35);
        });
      });
    } else {
      keep("lid0", () => {
        part(() => {
          box(18, 18, 36, 8, GR, 4, null, TX_.speck);
          box(30, 15, 12, 4, DG, 1);
          line(23, 20, 33, 20, GR[16], 2);
          line(20, 24.4, 52, 24.4, DG[6], 1);
        });
      });
    }
    keep("porthole", () => {
      part(() => {
        ell(36, 46, 14.5, 14.5, GY, null, TX_.brush);
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.4; dot(36 + Math.cos(a) * 13, 46 + Math.sin(a) * 13, GY[2], 2); }
      });
      part(() => { ell(36, 46, 11.5, 11.5, DK, null, () => -0.18); });
    });
    const bits = [[OR, 4, 2.4], [LM, 4, 3], [GD, 3.4, 2], [GR, 3.6, 2.6], [RD, 2.4, 2.4]];
    if (f >= 8 && !dry) {
      const a0 = f * Math.PI / 6;
      bits.forEach((q, i) => {
        const a = a0 + i * 1.26, x = 36 + Math.cos(a) * 6.5, y = 46 + Math.sin(a) * 6.5;
        part(() => {
          xf(a, x, y);
          ell(x, y, q[1], q[2], q[0], null, TX_.grit);
          line(x - q[1] * 0.6, y, x + q[1] * 0.6, y, q[0][13], 1);
          still();
        });
      });
      arc(36, 46, 10, a0, a0 + 1.2, WH[9], 2);
      arc(36, 46, 10, a0 + 3.14, a0 + 4.3, WH[9], 2);
      arc(36, 46, 3, a0 + 1, a0 + 3.4, GY[11], 1);
    } else {
      keep("pile", () => {
        part(() => {
          ell(36, 55, 9, 5.5, BR, null, TX_.grit);
          for (let i = 0; i < 90; i++) dot(28.6 + (i * 11.3) % 15, 51.4 + (i * 7.7) % 6, i % 3 ? TN[9] : i % 2 ? TN[15] : GR[9], 1);
        });
      });
      if (dry) for (let i = 0; i < 12; i++) glint(29 + (i * 5.3) % 14, 39 + ((f * 2 + i * 7) % 13), i % 3 ? TN[12] : TN[15], i % 2 ? 2 : 1);
    }
    for (let i = 0; i <= 14; i++) {
      const a = 3.5 + i * 0.07;
      dot(36 + Math.cos(a) * 9.6, 46 + Math.sin(a) * 9.6, IC[9], i > 3 && i < 11 ? 2 : 1);
    }
    dot(29, 42, W, 2);
    const lamp = dry ? GR : open ? BL : f % 6 < 3 ? OR : GD;
    part(() => { ell(48.5, 29, 2.8, 2.8, lamp); });
    dot(47.6, 28, W, 2);
    line(21, 29, 30, 29, GR[14], 2); dot(33, 29, GR[14], 2);
    line(20, 37, 20, 55, W, 2); line(21.4, 39, 21.4, 46, WH[13], 1);
    if (f < 12) {
      const y = 8 + f * 1.5;
      xf(0, 0, 0, 13 - f * 0.9, 0);
      part(() => { tube(28, y, 33, y + 4, 3, 0.7, OR, null, (u, v) => ((u + v) % 2 < 0.6 ? -0.2 : 0)); line(27, y - 2, 24, y - 4, GR[9], 2); line(27.4, y - 2.4, 27, y - 5, GR[13], 1); });
      part(() => { xf(0.6 + f * 0.2, 39, y - 1); ell(39, y - 1, 5, 2.8, LM, null, TX_.soft); line(35, y - 1, 43, y - 1, LM[15], 1); line(38, y - 1, 40, y - 3, LM[13], 1); line(38, y - 1, 40, y + 1, LM[13], 1); still(); });
      part(() => { path([[43, y + 6], [46, y + 3], [49, y + 6], [48, y + 9]], 1.2, 1.2, GD, null, TX_.speck); });
      still();
    }
    if (dry && f % 8 < 4) { spark(10, 30, 2.2, GR[12]); spark(61, 45, 1.4, GR[12]); }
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
return food_waste_dryer_hi;
},
function(){
const makgeolli_hi = (() => {
  // マッコリ　12fps・48コマ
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
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");

  const brass = R("8a5a10 c28c18 edba28 ffdb48 fff6a6");
  const milk = R("b9a98e d9ccb0 efe6cf fbf6e6 ffffff");
  const dent = (u, v) => TX_.speck(u, v) * 0.5 + (sn(u * 0.3, v * 0.3) - 0.5) * 0.3 + TX_.brush(u, v) * 0.4;
  function scene(f, ph) {
    const bob = Math.sin(ph * 2);
    keep("bowl", () => {
      ell(43, 60, 15, 6, brass, null, () => -0.25);
      shape(19, 54, 67, 65, (u, v, x, y) => {
        const nx = (u - 43) / 23, ny = (v - 54) / 11;
        if (v < 54 || nx * nx + ny * ny > 1) return 0;
        return pick(brass, 0.6 - nx * 0.45 - ny * 0.25 + dent(u, v) + (Math.abs(nx + 0.55) < 0.07 ? 0.3 : 0), x, y);
      });
      ell(43, 54, 23, 6.5, brass, null, dent);
      ell(43, 54.3, 20.6, 5.1, brass, null, () => -0.35);
      ell(43, 54.6, 20, 4.6, milk, null, (u, v) => -0.08 + TX_.speck(u, v) * 0.5);
    });
    const rr = (f % 12) / 12;
    shape(24, 50, 62, 59, (u, v) => {
      const d = Math.hypot((u - 50) / (3 + rr * 9), (v - 55) / (1 + rr * 2.5));
      return d > 0.82 && d < 1.04 ? milk[3] : 0;
    }, milk);
    // やかん（上下に揺れるので揺れ幅ごとに使い回す）
    const lift = Math.round(bob * Z) / Z;
    keep("kettle", () => {
      xf(0.3, 24, 28);
      part(() => {
        path([[12, 24], [11, 17], [13, 12], [18, 8], [28, 8], [33, 11], [35, 15], [36, 22]], 2.1, 2.1, GY, null, TX_.brush);
        path([[16, 9.5], [23, 7.5], [30, 9.5]], 2.8, 2.8, BR, null, TX_.wood);
      });
      part(() => { path([[34, 32], [38, 30.4], [42, 28], [45, 25.6], [47, 23]], 4.2, 2.4, brass, null, dent); });
      part(() => {
        ell(23, 30, 17, 14, brass, null, dent);
        box(9, 36, 29, 8, brass, 4, null, dent);
        for (const d of [[14, 33, 4, 3.4], [31, 38, 3, 2], [27, 26, 2.2, 1.6]]) {
          ell(d[0], d[1], d[2], d[3], brass, null, () => -0.32);
          ell(d[0] - 0.7, d[1] - 0.6, d[2] * 0.62, d[3] * 0.62, brass, null, () => -0.02);
        }
        ell(17, 23, 4.2, 2.6, brass, null, () => 0.4);
        line(10, 40.4, 36, 40.4, brass[4], 1);
        line(12, 28, 13.6, 24.4, brass[16], 2); dot(15, 22.6, W, 2);
      });
      part(() => { ell(23, 18.5, 10, 3.6, brass, null, TX_.brush); ell(23, 14.5, 2.8, 2.6, BR); });
      still();
    }, 0, lift);
    xf(0.3, 24, 28, 0, bob);
    const tip = fwd(48, 22);
    still();
    part(() => {
      const p = [[tip[0], tip[1]], [tip[0] + 2, tip[1] + 1.4], [tip[0] + 3.4, tip[1] + 4], [tip[0] + 4, tip[1] + 11], [51, 54]];
      path(p, 1.6, 2.4, milk, null, (u, v) => (sn(u * 1.4, v * 0.3 - f * 1.1) - 0.5) * 0.4);
    });
    for (let k = 0; k < 5; k++) {
      const t = ((f * 2 + k * 5) % 24) / 24;
      dot(tip[0] + 3 + t * 1.5 + (k % 2), tip[1] + 3 + t * (50 - tip[1]), W, k % 2 ? 2 : 1);
    }
    ell(51, 54.5, 4 + (f % 4 < 2 ? 1 : 0), 1.8, milk, null, () => 0.3);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9 + f * 0.8;
      dot(51 + Math.cos(a) * 4.6, 54 + Math.sin(a) * 1.8, W, 2);
    }
    [[30, 54, 0], [37, 56, 5], [58, 54, 9], [44, 57, 13], [34, 52, 18], [60, 56, 21]].forEach(q => {
      const t = (f + q[2]) % 24;
      if (t < 14) {
        const r = 0.8 + t / 8;
        ell(q[0], q[1], r + 0.4, r + 0.4, milk[2]);
        ell(q[0], q[1], r - 0.15, r - 0.15, milk, null, () => 0.12);
        dot(q[0] - r * 0.4, q[1] - r * 0.4, W, 2);
      } else if (t < 18) {
        const d = (t - 14) * 0.5;
        glint(q[0] - 2.4 - d, q[1] - 1.6 - d * 0.5, milk[3], 2); glint(q[0] + 2.4 + d, q[1] - 1.6 - d * 0.5, milk[3], 2); glint(q[0], q[1] - 3 - d, milk[3], 2);
      }
    });
    if (f % 16 < 6) spark(56, 45, f % 16 < 3 ? 1.4 : 2.4, GD[13]);
    if ((f + 8) % 16 < 6) spark(63, 36, 1.4, GD[13]);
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
return makgeolli_hi;
},
function(){
const obidome_netsuke_hi = (() => {
  // 根付の飾り　12fps・48コマ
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

  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const TE = R("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const IV = R("9c7a62 c4a383 e2c9a4 f4e4c4 fffaea");
  const PK = R("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  function scene(f, ph) {
    const sw = Math.sin(ph) * 3.5;
    const tw = (f >= 20 && f < 32) ? [0, -0.18, -0.3, -0.1, 0.05, -0.22, -0.3, -0.15, 0, 0.05, 0, 0][f - 20] : 0;
    const breath = Math.sin(ph * 2) * 0.6;
    const braid = (p, r) => {
      part(() => {
        path(p, r, r, RD);
        let len = 0;
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i], b = p[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
          for (let t = (1.7 - len % 1.7) % 1.7; t < d; t += 1.7) {
            const x = a[0] + ux * t, y = a[1] + uy * t;
            line(x - uy * r * 0.7 - ux * 0.5, y + ux * r * 0.7 - uy * 0.5, x, y, RD[2], 1);
            line(x, y, x + uy * r * 0.7 - ux * 0.5, y - ux * r * 0.7 - uy * 0.5, RD[2], 1);
            dot(x + 0.6 * ux, y + 0.6 * uy - 0.3, RD[15], 1);
          }
          len += d;
        }
      });
    };
    const bx = 46 + sw * 0.6;
    braid([[bx, 22], [bx - 6 + sw * 0.7, 18], [bx - 8 + sw, 13], [bx - 7 + sw, 8], [bx - 4 + sw, 6], [bx + 6 + sw, 6], [bx + 9 + sw, 9], [bx + 9 + sw, 12], [bx + 6 + sw * 0.6, 18], [bx, 22]], 1.4);
    braid([[bx, 24], [49 + sw * 0.3, 31], [46, 39]], 1.5);
    braid([[bx + 1, 24], [57 + sw, 28], [61 + sw, 37]], 1.2);
    part(() => {
      poly([[59 + sw, 37], [63 + sw, 37], [66 + sw * 0.8, 47], [57 + sw * 0.8, 47]], RD);
      for (let k = 0; k < 9; k++) line(59.4 + sw + k * 0.42, 40, 57.8 + sw * 0.8 + k * 0.98, 46.6, k % 2 ? RD[3] : RD[13], 1);
      box(58 + sw, 35, 7, 4, GD, 1);
      line(58.4 + sw, 39, 64.4 + sw, 39, GD[5], 1);
    });
    part(() => {
      ell(bx, 22, 5.5, 5.5, TE, null, (u, v) => (sn(u * 0.7 - bx, v * 0.7) - 0.5) * 0.3);
      line(bx - 4.4, 23, bx - 1, 23.4, GD[13], 1); line(bx - 1, 23.4, bx + 4.4, 20.6, GD[13], 1);
      dot(bx - 2, 19.4, W, 3); dot(bx + 0.4, 18.4, TE[15], 2);
    });
    const ivory = (u, v) => TX_.speck(u, v) * 0.35 + (Math.sin((v + sn(u * 0.2, v * 0.2) * 3) * 2.4) > 0.8 ? -0.07 : 0);
    part(() => {
      ell(39, 50 - breath * 0.5, 24, 16 + breath, IV, null, ivory);
      ell(54, 54, 9, 9, IV, null, (u, v) => -0.14 + ivory(u, v));
      arc(52, 55, 10, 2.6, 4.6, IV[4], 2);
      line(38, 62, 50, 62, IV[4], 1);
      for (let i = 0; i < 24; i++) {
        const x = 30 + (i * 13.7) % 28, y = 39 + (i * 5.3) % 13;
        line(x, y, x + 1.8, y + 0.7, i % 3 ? IV[7] : IV[15], 1);
      }
    });
    part(() => ell(62, 50, 5, 5, IV, null, (u, v) => (sn(u * 1.3, v * 1.3) - 0.5) * 0.35));
    part(() => {
      xf(-0.32 + tw * 0.5, 30, 40);
      ell(42, 36, 13, 4.2, IV, null, () => -0.15);
      line(34, 36, 50, 35.6, IV[5], 1);
      still();
    });
    keep("head", () => {
      ell(24, 50, 15, 13, IV, null, ivory);
      ell(15, 55, 7, 6, IV, null, ivory);
    });
    part(() => {
      xf(-0.02 + tw, 28, 41);
      ell(42, 41, 15, 5.2, IV, null, ivory);
      ell(43, 41.5, 11.4, 2.3, PK, null, () => 0.3);
      line(34, 41.4, 52, 41.4, PK[10], 1);
      still();
    });
    keep("face", () => {
      line(15, 49, 17, 51, BR[4], 2); line(17, 51, 21, 51, BR[4], 2); line(21, 51, 23, 49, BR[4], 2);
      line(16, 51.6, 15.4, 53, BR[5], 1); line(19, 52, 19, 53.4, BR[5], 1); line(22, 51, 23, 52.4, BR[5], 1);
      rect(10, 54, 3, 2, PK[5]);
      line(11, 56, 11, 58, BR[7], 1); line(11, 58, 14, 59, BR[7], 1); line(11, 58, 9.6, 59.4, BR[7], 1);
      ell(21, 56, 2.8, 1.7, PK, null, () => 0.35);
      line(8, 56, 4.6, 55, IV[5], 1); line(8, 58, 5, 59, IV[5], 1);
      for (let i = 0; i <= 12; i++) dot(47 + Math.cos(3.4 + i * 0.1) * 9, 52 + Math.sin(3.4 + i * 0.1) * 9, IV[4], 2);
      dot(29.6, 45.4, W, 3); dot(32, 43.4, W, 2);
    });
    keep("paws", () => {
      for (const x of [20, 32]) {
        part(() => {
          ell(x, 63, 6, 3, IV);
          line(x - 2, 62, x - 2, 65, IV[4], 1); line(x + 1, 62, x + 1, 65.4, IV[4], 1);
        });
      }
    });
    const z = f % 24;
    if (z < 16) {
      const x = 9 + z * 0.3, y = 36 - z * 0.7, s = 2.4 + z * 0.08;
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        glint(x + t * s, y, BL[9], 2); glint(x + s - t * s, y + t * s, BL[9], 2); glint(x + t * s, y + s, BL[9], 2);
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
return obidome_netsuke_hi;
},
function(){
const baseball_base_hi = (() => {
  // 滑り込みのベース　12fps・48コマ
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
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");

  const dirt = R("6e3a1e 95542a bd7438 d99650 f0bb74");
  const dust = R("b0855c cfa678 e6c69a f4ddb8");
  const soil = (u, v) => TX_.grit(u, v) * 1.1;
  function scene(f, ph) {
    const off = f < 12 ? -4 + 4 * Math.sin(f / 12 * Math.PI / 2) : f < 36 ? 0 : -4 * (f - 36) / 12;
    const bump = f >= 11 && f < 23 ? [-2, -3, -2, 0, 1, 0, -1, -1, 0, 0, 0, 0][f - 11] : 0;
    keep("ground", () => {
      ell(36, 55, 31, 12, dirt, null, soil);
      for (let i = 0; i < 110; i++) {
        const x = 8 + (i * 23.7) % 56, y = 45 + (i * 7.9) % 21;
        const big = i % 7 === 0;
        shape(x, y, x + (big ? 1.3 : 0.6), y + (big ? 0.9 : 0.5), () => (i % 3 ? dirt[3] : dirt[14]), dirt);
      }
      line(8, 58, 30, 62, dirt[4], 2); line(10, 55, 28, 58, dirt[4], 1);
      line(8.4, 59, 30, 63, dirt[13], 1); line(10.4, 56, 28, 59, dirt[13], 1);
    });
    keep("bag", () => {
      part(() => {
        const cv = (u, v) => TX_.weave(u, v) * 0.7 + TX_.speck(u, v) * 0.5;
        poly([[30, 49], [47, 58], [47, 63], [30, 54]], WH, null, (u, v) => -0.36 + cv(u, v));
        poly([[47, 58], [66, 49], [66, 54], [47, 63]], WH, null, (u, v) => -0.56 + cv(u, v));
        poly([[30, 49], [49, 40], [66, 49], [47, 58]], WH, null, cv);
        poly([[35, 49], [49, 43], [61, 49], [47, 55]], WH, null, (u, v) => 0.08 + cv(u, v));
        line(31, 49, 47, 57, WH[8], 1); line(47, 57, 65, 49, WH[8], 1); line(47, 59, 47, 62, WH[3], 1);
        for (let k = 1; k < 9; k++) { dot(30 + k * 2, 50.4 + k * 1.06, WH[5], 1); dot(47 + k * 2.1, 57.4 - k, WH[5], 1); }
        for (let i = 0; i < 9; i++) dot(36 + (i * 7.3) % 17, 46 + (i * 3.7) % 8, dirt[13], 1);
      });
    }, 0, bump);
    keep("leg", () => {
      part(() => {
        tube(18, 19, 25, 31, 7.5, 6.5, WH, null, TX_.weave);
        line(13, 18, 21, 34, RD[9], 2); line(14.4, 17.6, 22.4, 33.6, RD[5], 1);
        line(19, 28, 24, 25, WH[5], 1); line(21, 32, 27, 29, WH[5], 1);
      });
      part(() => {
        tube(24, 31, 34, 39, 5.6, 4.6, BL, null, TX_.weave);
        line(22, 35, 27, 28, WH[14], 2); line(23.4, 36.2, 28.4, 29.2, WH[9], 1);
        for (let t = 0; t < 8; t += 1.6) line(28 + t * 0.6, 37 + t * 0.4, 31 + t * 0.6, 33.6 + t * 0.4, BL[3], 1);
      });
      part(() => {
        xf(0.5, 41, 43);
        box(32, 37, 17, 11, DK, 4, null, TX_.grit);
        ell(48, 43.5, 8, 5.5, DK, null, TX_.grit);
        box(32, 47, 25, 4, GY, 1, null, TX_.brush);
        for (let k = 0; k < 5; k++) poly([[34 + k * 5, 50], [38 + k * 5, 50], [36 + k * 5, 55]], GY, null, TX_.brush);
        for (let k = 0; k < 4; k++) line(40 + k * 2.6, 37.6, 39 + k * 2.6, 41, WH[14], 1);
        line(34, 40, 39, 38.6, DK[15], 1); line(34, 44.6, 46, 45.4, GY[10], 1);
        line(49, 39.6, 53, 41, DK[16], 2);
        still();
      });
    }, off, 0);
    const t = f < 12 ? f / 12 * 0.4 : (f - 12) / 36;
    [[17, 50, 5.5, -5, -8], [24, 54, 4.5, -2, -4], [12, 56, 3.5, -2, -3], [56, 40, 3, 3, -10], [31, 57, 3, 0, 3]].forEach((q, i) => {
      if (i === 3 && (f < 11 || f > 34)) return;
      const s = Math.sin(Math.min(1, t * 1.1 + 0.25) * Math.PI);
      const r = q[2] * (0.45 + 0.65 * s), x = q[0] + q[3] * t, y = q[1] + q[4] * t;
      part(() => {
        const puff = (u, v) => TX_.speck(u - x, v - y) * 0.6;
        ell(x, y, r, r * 0.75, dust, null, puff);
        ell(x + r * 0.9, y + 1, r * 0.6, r * 0.5, dust, null, puff);
        ell(x - r * 0.6, y - r * 0.6, r * 0.45, r * 0.45, dust, null, puff);
      });
      glint(x - r - 2, y - 2, dust[6], 2); glint(x + r, y - r - 1, dust[6], 2); glint(x - r * 0.4, y - r - 2.6, dust[10], 1);
    });
    if (f >= 11 && f < 30) {
      for (let k = 0; k < 11; k++) {
        const u = (f - 11) / 18, a = -2.7 + k * 0.24, v = 0.7 + (k % 3) * 0.18;
        glint(48 + Math.cos(a) * 20 * u * v, 42 + Math.sin(a) * 26 * u * v + 18 * u * u, dirt[k % 2 ? 4 : 9], k % 3 ? 2 : 3);
      }
      if (f < 18) { spark(62, 36, 3, GD[13]); spark(55, 30, 1.4, GD[13]); }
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
return baseball_base_hi;
},
function(){
const finless_porpoise_hi = (() => {
  // スナメリ　12fps・48コマ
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

  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const PK = R("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const hide = R("56627e 7b89a6 a3b1c9 c6d2e2 e6eef7");
  const wet = (u, v) => TX_.speck(u, v) * 0.22 + (sn(u * 0.35, v * 0.35) - 0.5) * 0.1;
  function scene(f, ph) {
    const bob = Math.sin(ph * 2) * 2;
    let sx = 1;
    if (f >= 30) {
      const c = Math.cos((f - 30) / 18 * Math.PI * 2);
      sx = Math.abs(c) < 0.45 ? (c < 0 ? -0.45 : 0.45) : c;
    }
    const flip = Math.sin(ph * 4) * 3;
    const tilt = Math.sin(ph * 2 + 1) * 0.08;
    xf(tilt, 32, 39, 0, bob, sx);
    part(() => {
      poly([[14, 39], [9, 32 + flip * 0.6], [6, 27 + flip], [10, 28 + flip], [15, 34], [17, 39]], hide, null, (u, v) => -0.25 + wet(u, v));
      poly([[14, 40], [9, 45 + flip * 0.6], [7, 49 + flip], [12, 49 + flip], [17, 43], [17, 39]], hide, null, (u, v) => -0.42 + wet(u, v));
      line(14, 38, 8, 30 + flip, hide[13], 1); line(14, 41, 9, 47 + flip, hide[8], 1);
    });
    part(() => { tube(43, 45, 49, 56, 3, 0.8, hide, null, () => -0.25); });
    part(() => {
      tube(13, 39, 36, 37, 3, 12, hide, null, wet);
      ell(39, 37, 18, 15, hide, null, wet);
    });
    shape(20, 37, 56, 52, (u, v, x, y) => {
      const nx = (u - 41) / 16, ny = (v - 48) / 7, d = nx * nx + ny * ny;
      return d < 1 ? pick(hide, 0.98 - (v - 46) * 0.05 - d * 0.08 + wet(u, v), x, y) : 0;
    }, hide);
    if (sx > 0) {
      if (f % 24 === 14 || f % 24 === 15) { line(46, 35, 48, 36, K, 2); line(48, 36, 50.4, 35, K, 2); }
      else {
        part(() => { ell(48, 35, 2.8, 3.2, K); ell(48, 36, 1.8, 1.8, BL, null, () => -0.4); });
        dot(47.2, 33.6, W, 3); dot(49.2, 36.6, IC[12], 1);
      }
      line(45, 30.4, 47, 29, hide[3], 1); line(47, 29, 49.6, 29.2, hide[3], 1);
      line(46.6, 43.6, 50, 45, K, 1); line(50, 45, 53, 44.2, K, 1); line(53, 44.2, 55.4, 42, K, 1); dot(46, 43, K, 2);
      ell(45, 40.5, 2.8, 1.6, PK, null, () => 0.35);
      ell(36, 27, 6, 2.4, hide, null, () => 0.45);
      dot(33.6, 26.4, W, 2); dot(52, 30, hide[16], 3);
    }
    part(() => { tube(34, 45, 29 - flip * 0.4, 56, 4, 1, hide, null, wet); line(32, 48, 29.6 - flip * 0.3, 54, hide[13], 1); });
    still();
    if (f < 30) {
      for (let k = 0; k < 2; k++) {
        const t = (f - k * 10) / 20;
        if (t < 0 || t > 1) continue;
        const x = 56 + t * 5, y = 40 - t * 20 + bob, rx = 2.4 + t * 2.2, ry = 3.4 + t * 3.6;
        part(() => {
          shape(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (px, py) => {
            const d = Math.hypot((px - x) / rx, (py - y) / ry);
            const e = Math.hypot((px - x) / Math.max(0.8, rx - 1.1), (py - y) / Math.max(0.8, ry - 1.1));
            return d <= 1 && e > 1 ? (py < y ? IC[12] : BL[12]) : 0;
          });
        });
        glint(x - rx * 0.5, y - ry * 0.7, W, 2);
      }
    }
    [[10, 16, 0], [20, 61, 17], [58, 57, 31], [27, 11, 40]].forEach(q => {
      const t = ((f + q[2]) % 48) / 48;
      arc(q[0], q[1] - t * 6, 1.8, 0, 6.3, BL[12], 1);
      arc(q[0], q[1] - t * 6, 1, 3.4, 4.6, IC[13], 1);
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
return finless_porpoise_hi;
},
function(){
const water_bed_hi = (() => {
  // ウォーターベッド　12fps・48コマ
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
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");

  const water = R("1b3f94 2766c4 3b93e6 6cc0f6 c4ecff");
  function scene(f, ph) {
    const surf = x => 39 + Math.sin(ph * 3 - x * 0.2) * 3.2 * Math.sin(Math.max(0, Math.min(1, (x - 11) / 49)) * Math.PI) - 1;
    keep("boards", () => {
      part(() => { box(5, 22, 9, 40, BR, 3, null, TX_.vwood); box(7, 26, 4, 20, TN, 2, null, TX_.vwood); });
      part(() => { box(60, 36, 7, 26, BR, 3, null, TX_.vwood); box(62, 40, 3, 12, TN, 1.4, null, TX_.vwood); });
      part(() => { ell(9.5, 22.6, 3, 1.8, GD); });
      part(() => { box(5, 61, 7, 6, BR, 1); });
      part(() => { box(60, 61, 7, 6, BR, 1); });
    });
    part(() => {
      shape(12, 30, 62, 55, (x, y, px, py) => {
        const t = surf(x), edge = x < 15 ? 15 - x : x > 59 ? x - 59 : 0;
        if (y < t + edge || y > 55 - edge * 0.5) return 0;
        const d = y - t;
        if (d < 1) return water[16];
        if (d < 2) return water[14];
        // 水中の光の網目
        const c1 = Math.sin(x * 0.42 + y * 0.55 - ph * 4), c2 = Math.sin(x * 0.3 - y * 0.62 - ph * 2);
        let l = 0.72 - (y - 38) * 0.034 - (x - 36) * 0.003;
        if (d < 5) l += 0.14;
        if (Math.abs(c1 + c2) < 0.22) l += 0.17;
        else if (c1 > 0.86) l += 0.08;
        if (x < 15.4) l += 0.12;
        if (x > 58) l -= 0.14;
        return pick(water, l, px, py);
      });
      for (let x = 17; x < 57; x += 1) if ((x * 7) % 19 < 9) dot(x, surf(x) + 2.6, water[13], 1);
      line(16, 47, 16, 52, water[15], 2); line(17.6, 49, 17.6, 51.4, water[13], 1); line(58, 47, 58, 51, water[12], 1);
    });
    [[22, 0, 1.6], [31, 13, 2.2], [42, 29, 1.6], [52, 7, 2], [37, 38, 1.2], [47, 20, 1.2], [27, 25, 0.8], [56, 34, 0.8]].forEach(q => {
      const t = ((f + q[1]) % 48) / 48;
      const x = q[0] + Math.sin(t * 12) * 1.5, y = 52 - t * (50 - surf(q[0]));
      ell(x, y, q[2] + 0.5, q[2] + 0.5, water[15], water);
      ell(x + 0.4, y + 0.4, q[2] - 0.2, q[2] - 0.2, water[9], water);
      shape(x - q[2] * 0.6, y - q[2] * 0.6, x - 0.1, y - 0.1, () => W, water);
    });
    keep("frame", () => {
      part(() => {
        box(10, 54, 53, 8, BR, 1, null, TX_.wood);
        line(12, 58.4, 61, 58.4, BR[2], 1); line(12, 59.2, 61, 59.2, BR[11], 1);
        for (let x = 20; x < 60; x += 12) { ell(x, 57, 1.4, 1.4, GD); }
      });
    });
    const py = surf(23) - 4;
    part(() => {
      xf((surf(30) - surf(16)) * 0.03, 23, py);
      const cloth = (u, v) => TX_.weave(u, v) * 0.6 + Math.sin((u - 23) * 0.9 + (v - py) * 0.4) * 0.05;
      ell(23, py, 11, 6.4, WH, null, cloth);
      box(15, py - 3, 17, 8, WH, 4, null, cloth);
      line(19, py - 1, 27, py - 2, W, 2); line(17, py + 2, 29, py + 2, WH[5], 1);
      line(16.6, py - 1.4, 18.4, py + 0.4, WH[6], 1); line(29.4, py - 1.6, 28, py + 0.2, WH[6], 1);
      still();
    });
    [[36, 0], [48, 16], [54, 32]].forEach(q => {
      const t = ((f + q[1]) % 24) / 24;
      if (t < 0.7) {
        const u = t / 0.7;
        const x = q[0] + u * 4, y = surf(q[0]) - 3 - Math.sin(u * Math.PI) * 12;
        part(() => { ell(x, y, 1.8, 2.2, water, null, () => 0.12); });
        glint(x - 0.6, y - 0.8, W, 2);
      }
    });
    if (f % 16 < 8) spark(30, 24, f % 16 < 4 ? 1.4 : 2.4, IC[9]);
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
return water_bed_hi;
},
function(){
const sos_emergency_post_hi = (() => {
  // 非常通報ポール　12fps・48コマ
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

  const yel = R("8a5a08 c48a0c f0b814 ffd828 fff07a");
  const lampc = R("14287a 1e48c0 2a78ee 54b0ff c8ecff");
  const hot = R("c01c28 ee3030 ff5a48 ff9078 ffd0b0");
  function scene(f, ph) {
    const glow = f % 12 < 6;
    keep("post", () => {
      part(() => { box(20, 62, 33, 5, GY, 2, null, TX_.grit); });
      part(() => {
        box(25, 58, 23, 5, DK, 1, null, TX_.speck);
        for (const x of [27.5, 45]) ell(x, 60.4, 0.9, 0.9, GY);
      });
      part(() => {
        const metal = (u, v) => TX_.speck(u, v) * 0.3 + (Math.abs(u - 30) < 1 ? 0.16 : u > 42 ? -0.14 : 0);
        box(26, 24, 21, 35, yel, 3, null, metal);
        for (let v = 52; v < 56.4; v += 0.44) for (let u = 27; u < 46; u += 0.44) if ((((u + v) / 2.6) % 2 + 2) % 2 < 1) rect(u, v, 0.44, 0.44, DK[3]);
        line(27, 51.6, 46, 51.6, yel[2], 1); line(27, 56.8, 46, 56.8, yel[2], 1);
        line(29, 27, 29, 49, yel[15], 2);
        for (const q of [[28.4, 26.4], [44.4, 26.4], [28.4, 49], [44.4, 49]]) { ell(q[0], q[1], 0.9, 0.9, GY); dot(q[0] - 0.3, q[1] - 0.3, W, 1); }
      });
      part(() => { ell(36.5, 33, 8.2, 8.2, WH, null, TX_.speck); ell(36.5, 33, 6.6, 6.6, GY, null, () => -0.2); });
      part(() => {
        box(30, 43, 14, 8, GY, 2, null, TX_.brush);
        for (let y = 45; y <= 49; y += 1.8) for (let x = 32.4; x <= 41.6; x += 1.3) dot(x, y, DK[2], 2);
      });
      part(() => { box(27, 20, 19, 5, GY, 1, null, TX_.brush); line(28, 23, 45, 23, GY[3], 1); });
    });
    const col = glow ? hot : RD;
    keep(glow ? "btn1" : "btn0", () => {
      part(() => {
        ell(36.5, 33, 5.7, 5.7, col);
        ell(36.5, 33.4, 3.8, 3.8, col, null, () => -0.06);
        dot(34.2, 30.4, W, 3); dot(35.8, 29.8, W, 2); dot(33.6, 31.8, col[15], 2);
        for (let i = 0; i <= 8; i++) dot(36.5 + Math.cos(0.3 + i * 0.13) * 4.6, 33 + Math.sin(0.3 + i * 0.13) * 4.6, col[14], 1);
      });
    });
    keep("lamp" + (f % 12), () => {
      part(() => {
        shape(29, 6, 44, 19, (u, v, x, y) => {
          const nx = (u - 36.5) / 7.5, ny = (v - 15) / 9;
          if (ny < 0 && nx * nx + ny * ny > 1) return 0;
          if (Math.abs(nx) > 1) return 0;
          const sweep = Math.asin(Math.max(-1, Math.min(1, nx))) / Math.PI + 0.5;
          const d = ((sweep - (f % 12) / 12) % 1 + 1) % 1;
          const rib = ((v - 6) % 3 + 3) % 3 < 0.5 ? -0.14 : 0;
          if (d < 0.14) return pick(lampc, 1 + rib * 0.6, x, y);
          if (d < 0.28) return pick(lampc, 0.76 + rib, x, y);
          return pick(lampc, 0.34 - nx * 0.28 - ny * 0.1 + rib, x, y);
        });
        line(33, 8.6, 31.4, 10.6, W, 2); dot(31, 12.6, W, 2);
        line(29.6, 18, 43.4, 18, lampc[2], 1);
      });
    });
    for (let k = 0; k < 2; k++) {
      const r = 12 + ((f + k * 6) % 12);
      arc(36.5, 14, r, -0.45, 0.45, lampc[12], 2);
      arc(36.5, 14, r, Math.PI - 0.45, Math.PI + 0.45, lampc[12], 2);
      arc(36.5, 14, r + 1.2, -0.3, 0.3, lampc[8], 1);
      arc(36.5, 14, r + 1.2, Math.PI - 0.3, Math.PI + 0.3, lampc[8], 1);
    }
    if (glow) {
      for (const s of [-1, 1]) {
        for (let k = 0; k <= 8; k++) {
          const t = k * 0.4;
          glint(36.5 + s * (13 + t), 33, RD[11], 2);
          glint(36.5 + s * (12.4 + t * 0.8), 27.6 - t * 0.6, RD[11], 2);
          glint(36.5 + s * (12.4 + t * 0.8), 38.4 + t * 0.6, RD[11], 2);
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
return sos_emergency_post_hi;
},
function(){
const mine_tunnel_rails_hi = (() => {
  // 灯りの灯る坑道　12fps・48コマ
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
  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");

  const rock = R("241c30 3a3048 54475f 716279 958598");
  const soil = R("2e1f18 4a3426 5e432c 7a5a3a");
  const warm = R("a0661a d99a20 ffc636 ffe668 fffbd0");
  const stone = (u, v) => TX_.grit(u, v) * 0.9;
  function scene(f, ph) {
    keep("tunnel", () => {
      part(() => {
        box(6, 7, 60, 59, rock, 9, null, stone);
        for (let i = 0; i < 110; i++) {
          const x = 8 + (i * 31.7) % 57, y = 9 + (i * 19.3) % 55, r = 1.6 + (i % 4);
          ell(x, y, r, r * 0.75, rock, rock, (u, v) => -0.14 + stone(u, v));
          if (i % 5 === 0) line(x - r * 0.5, y + r * 0.3, x + r * 0.4, y + r * 0.6, rock[1], 1);
        }
      });
      const hole = (x0, x1, y0, y1, base_, amp) => {
        const cx = (x0 + x1 - 1) / 2, hw = (x1 - x0) / 2;
        shape(x0 - 1.5, y0 - 1.5, x1 + 0.5, y1, (u, v, x, y) => {
          const j = (sn(u * 0.55 + y0, v * 0.55) - 0.5) * 2.2;
          const inBox = u >= x0 - 0.5 + j * 0.5 && u <= x1 - 0.5 + j * 0.5 && v >= y0 + 7 + j;
          const d = Math.hypot((u - cx) / hw, (v - y0 - 7) / 7);
          if (!inBox && !(v < y0 + 7 + j && d < 1 + j * 0.07)) return 0;
          return pick(rock, base_ + stone(u, v) * amp + (d > 0.88 && v < y0 + 8 ? 0.14 : 0), x, y);
        });
      };
      hole(14, 59, 12, 64, 0.27, 0.45);
      hole(21, 52, 18, 54, 0.06, 0.3);
      hole(28, 45, 24, 46, -0.04, 0.12);
      shape(33, 29, 40, 42, (u, v) => Math.hypot((u - 36.5) / 3.6, Math.min(0, v - 35) / 6) < 1 ? hex("0c0814") : 0);
      poly([[10, 65], [31, 41], [42, 41], [63, 65]], (u, v, x, y) => pick(soil, 0.2 + (v - 41) * 0.012 + TX_.grit(u, v), x, y));
      poly([[16, 65], [33, 42], [40, 42], [57, 65]], (u, v, x, y) => pick(soil, 0.45 + (v - 41) * 0.012 + TX_.grit(u, v), x, y));
      for (let i = 0; i < 40; i++) {
        const v = 43 + (i * 7.3) % 21, hw = (v - 39) * 0.75;
        dot(36.5 - hw + (i * 11.9) % (hw * 2), v, i % 3 ? soil[2] : soil[15], i % 4 ? 1 : 2);
      }
      for (let k = 0; k < 6; k++) {
        const u = [0.02, 0.2, 0.42, 0.68, 0.84, 0.95][k];
        const y = 64 - u * 21, hw = 18 - u * 15;
        part(() => { box(36.5 - hw, y, hw * 2 + 1, k < 3 ? 2.6 : 1.6, BR, 0, null, TX_.wood); });
      }
      part(() => {
        for (const s of [-1, 1]) {
          tube(36.5 + s * 13, 65, 36.5 + s * 2, 42, 1.3, 0.45, GY, null, TX_.speck);
          line(36.5 + s * 13 - 0.8, 64, 36.5 + s * 2 - 0.2, 42, GY[15], 1);
        }
      });
      const prop = (x0, x1, top, bot, w, k) => {
        const grain = (u, v) => TX_.vwood(u, v) + k;
        part(() => {
          cyl(x0, top, w, bot - top, BR, null, grain);
          cyl(x1 - w, top, w, bot - top, BR, null, grain);
          box(x0 - 1, top - w + 1, x1 - x0 + 2, w, BR, 1, null, (u, v) => TX_.wood(u, v) + k);
          tube(x0 + w - 1, top + w + 1, x0 + w + 2, top, 1, 1, BR, null, grain);
          tube(x1 - w, top + w + 1, x1 - w - 3, top, 1, 1, BR, null, grain);
          for (let y = top + 4; y < bot - 2; y += 7) { dot(x0 + w * 0.4, y, BR[1], 2); dot(x1 - w * 0.6, y + 2, BR[1], 2); }
          if (w > 3) for (const x of [x0 + 1, x1 - 3]) { ell(x + 0.5, top - w / 2 + 1, 0.9, 0.9, GY); }
        });
      };
      prop(28, 46, 29, 46, 2, -0.26);
      prop(21, 53, 23, 54, 3, -0.13);
      prop(11, 63, 17, 66, 5, 0.02);
      for (const o of [[9, 30], [63, 40], [17, 47], [56, 25], [9, 52], [50, 52]]) {
        const x = o[0], y = o[1];
        part(() => {
          poly([[x - 3, y + 3], [x - 2, y - 3], [x, y - 1], [x + 1, y + 3]], BL[10]);
          poly([[x - 1, y + 3], [x + 2, y - 5], [x + 4, y], [x + 3, y + 3]], BL[7]);
          poly([[x + 2, y - 5], [x + 4, y], [x + 3, y + 3], [x + 2, y + 1]], BL[4]);
          line(x + 2, y - 3.6, x, y + 2, BL[15], 1); line(x - 2, y - 2, x - 2, y + 2, IC[10], 1);
        });
      }
    });
    [[9, 30, 0], [63, 40, 12], [17, 47, 24], [56, 25, 36], [9, 52, 30], [50, 52, 6]].forEach(o => {
      const t = (f + o[2]) % 24;
      if (t < 8) spark(o[0] + 2, o[1] - 4, t > 2 && t < 6 ? 3 : 1.4, BL[15]);
    });
    const a = Math.sin(ph * 2) * 0.28;
    const flame = f % 8 < 4;
    xf(a, 36, 17);
    part(() => {
      for (let y = 17; y < 24; y += 1.6) ell(36, y + 0.4, 0.8, 1, GY);
      box(32, 24, 9, 3, DK, 1, null, TX_.brush);
      box(32, 27, 9, 9, flame ? GD : warm, 2);
      ell(36.5, 31.5, 2.4, 3.4, warm, null, () => 0.1);
      ell(36.5, 32, 1.1, 2, W);
      line(33.6, 27, 33.6, 35, DK[4], 1); line(39.4, 27, 39.4, 35, DK[4], 1);
      box(31, 35, 11, 3, DK, 1, null, TX_.brush);
      line(33, 25, 39, 25, DK[13], 1);
    });
    const c = fwd(36.5, 31);
    still();
    for (let k = 0; k < 8; k++) {
      const q = k * Math.PI / 4 + 0.39, r = 9 + (flame ? 0 : 1);
      for (let j = 0; j < 4; j++) glint(c[0] + Math.cos(q) * (r + j * 0.5), c[1] + Math.sin(q) * (r + j * 0.5), j < 2 ? GD[13] : GD[9], j < 2 ? 2 : 1);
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
return mine_tunnel_rails_hi;
},
function(){
const raised_bog_hi = (() => {
  // 苔の高層湿原　12fps・48コマ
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
  const LM = R("3d5c1c 679022 94bf2c c4e244 eefb8a");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");

  const red = R("5a1a2a 8a2c34 b4463c d8694a f39a68");
  const moss = R("28421c 406622 62902c 8fba38 c6e25a");
  const sprig = (u, v) => (sn(u * 0.9, v * 0.9) - 0.5) * 0.4;
  function scene(f, ph) {
    keep("land", () => {
      part(() => {
        ell(36, 54, 31, 13, BR, null, TX_.grit);
        ell(36, 49, 31, 12, moss, null, sprig);
        for (let i = 0; i < 40; i++) {
          const x = 9 + (i * 13.7) % 54, y = 58 + (i * 3.1) % 7;
          line(x, y, x + 1.6, y + 0.3, i % 3 ? BR[2] : BR[11], 1);
        }
      });
      const mound = (x, y, rx, ry, c) => {
        part(() => {
          ell(x, y, rx, ry, c, null, sprig);
          for (let i = 0; i < rx * ry * 0.8; i++) {
            const dx = ((i * 7.31) % (rx * 2)) - rx, dy = ((i * 4.73) % (ry * 1.8)) - ry * 0.9;
            const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
            if (d > 0.86) continue;
            const hi = i % 2 ? (dx + dy < 0 ? 15 : 12) : 3;
            dot(x + dx, y + dy, c[hi], 1);
            if (i % 2) { dot(x + dx - 0.45, y + dy + 0.45, c[hi - 3], 1); dot(x + dx + 0.45, y + dy + 0.45, c[hi - 3], 1); }
          }
        });
      };
      mound(16, 43, 11, 8, red);
      mound(31, 39, 12, 8, moss);
      mound(50, 40, 13, 9, red);
      mound(60, 50, 6, 6, moss);
      mound(11, 53, 6, 5, moss);
      part(() => {
        ell(27, 52, 15, 7.5, BR, null, TX_.grit);
        ell(27, 52.6, 13.6, 6.4, BL, null, () => -0.18);
        ell(27, 53.4, 11.4, 4.6, BL, null, TX_.soft);
      });
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      shape(12, 45, 42, 60, (x, y) => {
        const d = Math.hypot((x - 27) / (3 + t * 10), (y - 52) / (1.2 + t * 4.4));
        return d > 0.88 && d < 1.04 ? IC[9] : 0;
      }, BL);
    }
    line(18, 50.4, 23, 49.2, W, 2); line(24.6, 49, 26, 49, W, 1); line(31, 55.6, 35, 55, IC[11], 1);
    keep("boardwalk", () => {
      [[58, 63], [54, 59], [49, 55], [44, 50], [40, 45]].forEach((q, i) => {
        part(() => {
          const w = 7 - i * 0.7, x = q[0], y = q[1];
          const grain = (u, v) => TX_.wood(u + v, v - u * 0.5);
          poly([[x - w, y - 1], [x + w * 0.5, y - 5 + i * 0.4], [x + w, y - 1], [x - w * 0.5, y + 3 - i * 0.3]], TN, null, grain);
          line(x - w + 1, y - 1, x + w * 0.4, y - 4 + i * 0.4, TN[15], 1);
          line(x - w * 0.4, y + 2 - i * 0.3, x + w - 1, y - 1, BR[7], 2);
          dot(x - w * 0.5, y + 0.2, BR[4], 1); dot(x + w * 0.45, y - 2.6, BR[4], 1);
        });
      });
    });
    [[11, 46, 18, 0], [17, 40, 26, 1], [25, 37, 17, 2], [44, 37, 13, 3], [54, 38, 20, 4], [59, 46, 17, 5]].forEach(q => {
      const s = Math.sin(ph * 2 + q[3] * 0.9) * 2.5;
      const x = q[0] + s, y = q[1] - q[2];
      part(() => { path([[q[0], q[1]], [q[0] + s * 0.15, q[1] - q[2] * 0.3], [q[0] + s * 0.4, q[1] - q[2] * 0.65], [x, y]], 0.45, 0.45, LM); });
      part(() => {
        const down = (u, v) => (sn((u - x) * 1.5 + 9, (v - y) * 1.5 + 9) - 0.5) * 0.45;
        ell(x, y, 4, 3.4, WH, null, down);
        ell(x - 2.4, y + 1.6, 2, 2, WH, null, down);
        ell(x + 2.4, y - 1.2, 2.2, 2, WH, null, down);
        for (let k = 0; k < 7; k++) {
          const a = k * 0.9 - 2.9;
          line(x, y, x + Math.cos(a) * 4.6, y + Math.sin(a) * 4, k % 2 ? W : WH[10], 1);
        }
        dot(x, y + 2.4, TN[11], 2);
      });
    });
    const t = (f % 48) / 48;
    const sx = 12 + t * 46, sy = 14 + Math.sin(t * 19) * 3;
    glint(sx, sy, W, 3); glint(sx + 1.2, sy - 0.8, WH[10], 2); glint(sx - 1.2, sy - 0.8, WH[10], 2); glint(sx, sy + 1.2, WH[6], 1);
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
return raised_bog_hi;
},
function(){
const quena_hi = (() => {
  // ケーナ　12fps・48コマ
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
  const GR = R("173f2c 236b37 36983f 62c24a aee86a");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const TE = R("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const SK = R("a0584a c87c62 eaa582 ffc9a0 ffe4c8");
  const PU = R("2f1c55 4d2f82 7447ae a06ad6 d3a8f5");

  const bam = R("7a3f10 ad6518 d98f28 f2b445 ffdc80");
  const cane = (u, v) => TX_.vwood(u, v) * 0.45 + TX_.speck(u, v) * 0.35;
  function scene(f, ph) {
    keep("flute", () => {
      xf(0.34, 32, 36);
      part(() => {
        cyl(26, 7, 13, 59, bam, null, cane);
        shape(29, 6, 36, 13, (x, y) => Math.hypot((x - 32.5) / 3.6, (y - 7) / 5.5) < 1 ? (y < 8 ? K : BR[2]) : 0);
        line(29, 10, 32, 13, bam[15], 1); line(36, 10, 33, 13, bam[3], 1);
        line(26.4, 6.8, 29, 6.8, bam[16], 1); line(36, 6.8, 38, 6.8, bam[12], 1);
      });
      for (const y of [25, 57]) {
        part(() => { box(25, y, 15, 3, bam, 1, null, cane); line(26, y + 1.6, 38, y + 1.6, bam[2], 1); });
      }
      line(29, 28, 29, 34, W, 2); line(29, 59, 29, 63, bam[15], 2); line(29, 38, 29, 52, bam[14], 1);
      part(() => {
        box(25, 16, 15, 8, RD, 1, null, TX_.weave);
        for (let x = 25.5; x < 39; x += 0.5) {
          const z = Math.abs(((x - 25.5) % 4) - 2);
          dot(x, 17.6 + z * 0.6, GR[12], 2);
          dot(x, 22.4 - z * 0.6, GR[10], 2);
        }
        for (let x = 27; x < 39; x += 4) { dot(x, 20, GD[13], 2); dot(x, 19.4, GD[15], 1); }
        line(25.4, 16.4, 38.4, 16.4, RD[13], 1);
      });
    });
    xf(0.34, 32, 36);
    const step = Math.floor(f / 4) % 12;
    const closed = step <= 6 ? step : 12 - step;
    keep("holes" + closed, () => {
      xf(0.34, 32, 36);
      [30, 35, 40, 45, 49.5, 54].forEach((y, i) => {
        ell(33, y, 2.3, 2, BR, null, () => -0.3);
        ell(33, y - 0.3, 1.5, 1.2, DK, null, () => -0.45);
        if (i < closed) {
          part(() => {
            tube(33, y, 38.5, y + 0.6, 2, 2.1, SK, null, TX_.soft);
            ell(32.5, y, 1.3, 1.3, SK, null, () => 0.25);
            line(35.4, y - 1.2, 35.4, y + 1.6, SK[5], 1);
          });
        }
      });
      still();
    });
    const knot = fwd(26, 22);
    still();
    const s = Math.sin(ph * 2) * 2.5;
    part(() => {
      const kx = knot[0], ky = knot[1];
      path([[kx, ky], [kx - 5, ky + 1.6], [kx - 8, ky + 4], [kx - 10 + s * 0.5, ky + 10], [kx - 10 + s, ky + 16]], 1.1, 1.1, RD, null, TX_.twill);
      path([[kx, ky], [kx - 2.6, ky + 3.6], [kx - 4, ky + 8], [kx - 4 + s, ky + 14]], 1.1, 1.1, GR, null, TX_.twill);
      ell(kx, ky, 1.6, 1.6, GD);
    });
    for (const q of [[-10, 16, RD], [-4, 14, GR]]) {
      part(() => {
        const x = knot[0] + q[0] + s, y = knot[1] + q[1];
        poly([[x - 2, y], [x + 2, y], [x + 3.5, y + 9], [x - 3.5, y + 9]], q[2]);
        for (let k = -2; k <= 2; k++) line(x + k * 0.6, y + 2, x + k * 1.4, y + 8.6, q[2][k & 1 ? 3 : 14], 1);
        box(x - 2, y - 1, 5, 3, GD, 1);
      });
    }
    [[0, TE], [16, PU], [32, BL]].forEach(q => {
      const t = ((f + q[0]) % 48) / 48;
      const x = 50 + t * 10 + Math.sin(t * 9) * 3, y = 13 + t * 40;
      part(() => {
        ell(x, y + 7, 3.2, 2.6, q[1]);
        rect(x + 2, y, 1.4, 7, q[1][8]);
        tube(x + 3, y, x + 6, y + 4, 1, 0.5, q[1]);
        dot(x - 1.2, y + 6, W, 2);
      });
      for (let i = 0; i < 26; i++) {
        const k = i * 0.36;
        glint(48 + t * 8 + k, 9 + t * 34 + Math.sin(k * 0.7 + ph * 4) * 1.5, IC[i < 13 ? 2 : 6], i > 4 && i < 20 ? 2 : 1);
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
return quena_hi;
}
]);
