window.pixelBatch("5031-hi",[
function(){
const speed_camera_hi = (() => {
  // 速度取締カメラ　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("1c2030 353a4c 565e74 7f89a0 aab3c6 d8deea f8faff");
  const glassR = ramp("0e1a3c 1f4a86 2f70b4 4a9ad8 a8dcff");
  const redR = ramp("50040e c3142c ff3b3b ff9a78 ffe0d0");
  const road = ramp("2c2834 4a4656 6a6676 8c8898");
  const car = ramp("10142a 1c2140 333b68 55619a 8c9cd0");
  const ylw = C("ffe98a");
  function lens(cx, cy, r) {
    ell(cx, cy, r, r, M(steel, 0.62, 1.1, TX.brush(0.8)));
    ell(cx, cy, r - 1.6, r - 1.6, M(steel, 0.3, -0.8));
    ell(cx, cy, r - 2.3, r - 2.3, steel[0]);
    ell(cx, cy, r - 3, r - 3, (l, x, y, lx, ly, nx, ny) => tone(glassR, 0.22 + Math.max(0, nx + ny) * 0.5 + (Math.hypot(nx, ny) > 0.82 ? 0.25 : 0), x, y));
    ell(cx - 1.8, cy - 1.8, 1.4, 1.2, WHITE);
    ell(cx + 2, cy + 2, 0.8, 0.7, glassR[10]);
  }
  const ground = layer(() => {
    rect(6, 60, 66, 65.4, (l, x, y, lx, ly) => tone(road, (ly < 61 ? 0.8 : 0.4) + TX.stone(lx, ly, x, y), x, y));
    for (let x = 9; x < 58; x += 14) rect(x, 62.8, x + 7, 64.2, steel[14]);
  });
  const post0 = layer(() => {
    const br = TX.brush(Math.PI / 2);
    rect(22, 36, 31, 61, (l, x, y, lx, ly) => {
      const u = (lx - 26.5) / 4.6;
      return tone(steel, lit(u, 0, Math.sqrt(Math.max(0, 1 - u * u))) * 0.82 + br(lx, ly), x, y);
    });
    rect(18, 57, 35, 61, M(steel, 0.42, 0, br));
    line([[18, 57.2], [35, 57.2]], steel[13]);
    for (const x of [20, 33]) ell(x, 59, 0.9, 0.9, M(steel, 0.7, 1));
    rect(20, 40, 33, 43.4, M(steel, 0.6, 0, br));
    line([[20, 40.2], [33, 40.2]], steel[15]);
  });
  const box = layer(() => {
    const br = TX.brush(0);
    poly([[9, 13], [46, 13], [52, 9], [15, 9]], M(steel, 0.82, 0, br));
    poly([[46, 13], [52, 9], [52, 33], [46, 39]], M(steel, 0.34, 0, (lx, ly) => (ly - 24) * -0.005));
    rect(9, 13, 46, 39, (l, x, y, lx, ly) => tone(steel, (ly < 15 ? 0.86 : lx < 11 ? 0.74 : ly > 36.6 ? 0.36 : 0.6 - (lx - 27) * 0.005 - (ly - 25) * 0.004) + br(lx, ly) * 0.6, x, y));
    line([[48, 16], [48, 32]], steel[2]); line([[49.6, 15], [49.6, 31]], steel[2]);
    poly([[7, 12], [46, 12], [48, 16], [7, 17]], M(steel, 0.72, 0, br));
    line([[7, 12.2], [46, 12.2]], steel[15]); line([[7, 16.8], [47.6, 16]], steel[4]);
  });
  const lenses = layer(() => {
    lens(19, 27, 8.4); lens(36, 27, 7.2);
    ell(28, 36, 1.3, 1.1, M(redR, 0.55, 1));
    for (const q of [[11.4, 36.4], [43.6, 36.4], [43.6, 19]]) ell(q[0], q[1], 0.9, 0.9, M(steel, 0.3, 1.2));
  }, 0.5);
  const lampOff = layer(() => {
    rect(27, 4, 42, 12, M(steel, 0.38, 0, (lx, ly) => (ly < 5.2 ? 0.34 : 0) - (lx - 34) * 0.008));
    rect(29, 5.6, 40, 10, (l, x, y, lx, ly) => tone(redR, 0.42 - (ly - 7.8) * 0.06 + ((x % 4) === 0 ? -0.12 : 0), x, y));
    line([[29.4, 6.2], [39.6, 6.2]], redR[8]);
  });
  const lampOn = layer(() => {
    rect(27, 4, 42, 12, M(steel, 0.6, 0));
    rect(29, 5.6, 40, 10, (l, x, y, lx, ly) => tone(redR, 1.05 - Math.hypot((lx - 34.5) / 7, (ly - 7.8) / 3) * 0.3, x, y));
    ell(34.5, 7.6, 3, 1.5, WHITE);
  });
  function render(f) {
    const p = (f + 14) % 48;
    const flash = p >= 22 && p <= 26;
    stamp(ground); stamp(post0); stamp(box); stamp(lenses);
    stamp(flash ? lampOn : lampOff);
    if (flash) {
      const k = p - 22, R = [11, 14, 12, 8, 4][k];
      for (let d = 8; d <= R + 6; d += 0.5) {
        const c = ((d * 2) | 0) % 3 ? redR[8] : redR[11];
        fx(34 + d, 7.6, c, 1); fx(34 - d, 7.6, c, 1);
        if (d < R + 3) { fx(34 + d, 7.6 + d * 0.6, redR[10], 1); fx(34 - d * 0.8, 7.6 - d * 0.18, redR[8], 1); }
      }
      if (k < 3) { spark(34.5, 8, 4.2 - k, ylw, WHITE); spark(52, 22, 3, redR[8], WHITE); spark(58, 40, 2, redR[10], WHITE); }
    }
    const cx = 94 - p * 2.5;
    const cl = (pts) => pts.map((q) => [Math.max(5, Math.min(66.5, q[0])), q[1]]);
    if (cx > -10 && cx < 82) {
      part(() => {
        const body = [[cx - 16, 52], [cx - 9, 51], [cx - 4, 44], [cx + 8, 44], [cx + 13, 51], [cx + 17, 53], [cx + 17, 60], [cx - 17, 60], [cx - 17, 55]];
        poly(cl(body), (l, x, y, lx, ly) => tone(car, (ly < 45.4 ? 0.8 : ly < 52 ? 0.55 : ly < 54 ? 0.7 : ly > 58 ? 0.22 : 0.42) + ((lx - cx + ly * 2 + 200) % 23 < 2 ? 0.16 : 0), x, y));
        const g = (lx, ly) => ((lx - cx - ly + 100) % 7 < 1.6 ? 0.3 : 0);
        poly(cl([[cx - 7, 51], [cx - 3, 46], [cx + 1, 46], [cx + 1, 51]]), M(glassR, 0.55, 0, g));
        poly(cl([[cx + 3, 46], [cx + 7, 46], [cx + 10.4, 51], [cx + 3, 51]]), M(glassR, 0.5, 0, g));
        line(cl([[cx - 16, 54], [cx + 16, 54]]), car[11]);
        line(cl([[cx + 2, 46], [cx + 2, 59]]), car[1]);
        for (const w of [cx - 10, cx + 10]) {
          if (w > 9.5 && w < 62) {
            ell(w, 60, 4.6, 4.6, M(car, 0.1, 0.5));
            ell(w, 60, 2.3, 2.3, M(steel, 0.6, 1.2));
            const a = -f * TAU / 8;
            line([[w - Math.cos(a) * 1.8, 60 - Math.sin(a) * 1.8], [w + Math.cos(a) * 1.8, 60 + Math.sin(a) * 1.8]], steel[3]);
          }
        }
        if (cx - 16 >= 5 && cx - 16 < 64) ell(cx - 15.6, 55.8, 1.2, 1.1, ylw);
      }, 0.7);
      for (let k = 0; k < 3; k++) {
        const x = cx + 20 + k * 2, y = 47 + k * 5;
        for (let i = 0; i < 6 - k; i += 0.5) if (x + i > 6 && x + i < 66) fx(x + i, y, i > 3 ? car[8] : car[11], 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return speed_camera_hi;
},
function(){
const tetrapod_hi = (() => {
  // 消波ブロック　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const con = ramp("262430 4c4a58 6e6b76 94909a b8b4b8 dcd8d4 f8f4ec");
  const sea = ramp("08203e 0f3468 175a9e 2486cc 4cb6e8 a4e4fa f4feff");
  const moss = C("5c7a5a");
  const tex = (lx, ly, x, y) => TX.stone(lx, ly, x, y) * 1.15;
  function pod(cx, cy, s, tilt, seed) {
    const leg = (a, len) => layer(() => {
      const x = cx + Math.cos(a) * len * s, y = cy + Math.sin(a) * len * s;
      cap(cx, cy, x, y, 7.6 * s, 4.6 * s, M(con, 0.56, 0.8, tex));
      const fx0 = x + Math.cos(a) * 1.6, fy0 = y + Math.sin(a) * 1.6;
      ell(fx0, fy0, 4.2 * s, 4.2 * s, M(con, 0.68, 0.7, tex));
      ell(fx0 + 0.3, fy0 + 0.3, 2.8 * s, 2.8 * s, M(con, 0.62, 0.3, tex));
    }, 0.6);
    const legs = [leg(-Math.PI / 2 + tilt, 17), leg(Math.PI * 0.86 + tilt, 16), leg(Math.PI * 0.14 + tilt, 16)];
    const hub = layer(() => {
      ell(cx, cy + 1, 7.6 * s, 7.6 * s, M(con, 0.58, 0.8, tex));
      cap(cx, cy + 1, cx + 2 * s, cy + 9 * s, 6 * s, 5.2 * s, M(con, 0.54, 0.8, tex));
      ell(cx + 2 * s, cy + 9.5 * s, 5 * s, 4.6 * s, M(con, 0.74, 0.7, tex));
      for (let k = 0; k < 9; k++) {
        const x = cx - 6 + ((k * 7 + seed) % 13), y = cy - 8 + ((k * 11 + seed) % 17);
        line([[x, y], [x + 0.7, y + 0.4]], k % 2 ? con[3] : con[14], true);
      }
      line([[cx - 4 * s, cy + 3 * s], [cx - 2 * s, cy + 5 * s], [cx - 2.6 * s, cy + 7 * s]], con[3], true);
      for (let k = 0; k < 14; k++) dot(cx - 3 + h2(k, seed) * 9, cy + 10 + h2(seed, k) * 3, moss, 1);
    }, 0.5);
    return legs.concat([hub]);
  }
  const pods = [pod(36, 27, 0.9, 0.04, 1), pod(22, 41, 0.84, -0.25, 5), pod(50, 41, 0.84, 0.28, 9)];
  function render(f) {
    const ph = f * TAU / 48;
    for (const p of pods) for (const L of p) stamp(L);
    const surf = (x) => 52 + 2.6 * Math.sin(x * 0.24 + ph * 2) + 1.2 * Math.sin(x * 0.55 - ph);
    part(() => {
      for (let x = Math.round(5 * Z); x < Math.round(67 * Z); x++) {
        const lx = (x + 0.5) / Z;
        const edge = lx < 9 ? 9 - lx : lx > 63 ? lx - 63 : 0;
        const top = surf(lx) + edge, bot = 66 - edge;
        const t2 = Math.sin(lx * 0.55 - ph * 3) * 0.9;
        for (let y = Math.round(top * Z); y < Math.round(bot * Z); y++) {
          const ly = (y + 0.5) / Z, d = ly - top;
          let v = d < 0.9 ? 1 : d < 2 ? 0.84 : 0.72 - (d - 2) * 0.052;
          const w = Math.sin((lx + t2 * 2) * 0.65 + ly * 1.7 - ph * 2) + Math.sin(lx * 0.3 - ly * 0.9 + ph);
          if (d > 2.4 && w > 1.25) v += 0.2;
          else if (d > 4 && w < -1.3) v -= 0.1;
          if (d > 1 && d < 3.4 && h2(x - f * 2, y) > 0.9) v += 0.2;
          set(x, y, tone(sea, v, x, y));
        }
      }
    }, 0);
    const splash = (sx, sy, off) => {
      const t = ((f + off) % 24) / 24;
      if (t > 0.75) return;
      if (t < 0.4) {
        part(() => {
          ell(sx, sy, 3 + t * 8, 2 + t * 4, M(sea, 0.92, 0.45, TX.stone));
          ell(sx + 3, sy + 1, 2, 2, M(sea, 0.82, 0.4));
          ell(sx - 2.6, sy - 0.6, 1.6, 1.6, M(sea, 0.95, 0.4));
        }, 0, 0);
      }
      for (let k = 0; k < 17; k++) {
        const a = -Math.PI / 2 + (k - 8) * 0.15, v = 12 + (k * 5) % 9;
        const x = sx + Math.cos(a) * v * t * 0.8, y = sy + Math.sin(a) * v * t * 1.6 + 14 * t * t;
        fx(x, y, t < 0.4 ? WHITE : sea[14], k % 3 ? 2 : 3);
        if (k % 2 === 0 && t < 0.5) fx(x + 0.9, y + 1.1, sea[13], 1);
      }
    };
    splash(31, 51, 4); splash(56, 51, 16); splash(15, 52, 13);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return tetrapod_hi;
},
function(){
const toll_gate_hi = (() => {
  // 料金所のゲート　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const stl = ramp("2c3048 4a5068 747c94 a4acc0 d2d8e4 f6f8fc");
  const red = ramp("50081a a8182c e8343c ff7a68 ffc4b0");
  const wall = ramp("143a66 1c5c8c 2c86b8 4cb4d8 a0e4f4");
  const gls = ramp("0c2440 143a66 2c6ea8 62b0dc b8e8f8");
  const yl = ramp("7a4a08 c08818 ffd24a fff0a0");
  const road = ramp("2c2834 4a4656 6a6676 8c8898");
  const grn = C("48e070"), lg = C("c8ffb8"), rd = C("e8343c"), rdl = C("ff9a80");
  const ground = layer(() => {
    rect(5, 59, 67, 65, (l, x, y, lx, ly) => tone(road, (ly < 60 ? 0.85 : 0.42) + TX.stone(lx, ly, x, y), x, y));
    for (let x = 40; x < 66; x += 8) rect(x, 62, x + 4, 63.4, yl[7]);
  });
  const booth = layer(() => {
    rect(9, 20, 33, 60, (l, x, y, lx, ly) => tone(stl, (lx < 11 ? 0.98 : lx > 30 ? 0.62 : 0.82) - (ly - 40) * 0.003 + (h2(x, y) - 0.5) * 0.04, x, y));
    rect(9, 47, 33, 60, (l, x, y, lx, ly) => tone(wall, (lx < 11 ? 0.76 : lx > 30 ? 0.28 : 0.5) - (ly - 53) * 0.012 + (h2(x, y) - 0.5) * 0.04, x, y));
    rect(9, 47, 33, 49, M(stl, 0.95, 0));
    for (let x = 15; x < 32; x += 6) line([[x, 49.4], [x, 59]], wall[3]);
    rect(14, 52, 26, 57, M(wall, 0.28, 0)); rect(15, 53, 25, 54.2, wall[9]); rect(15, 55, 22, 55.8, wall[7]);
  });
  const win = layer(() => {
    rect(12, 25, 30, 43, M(stl, 0.45, 0));
    rect(13, 26, 29, 42, (l, x, y, lx, ly) => {
      const d = (lx + ly) % 19;
      return tone(gls, (d < 3 ? 0.95 : d < 6 ? 0.72 : ly > 36 ? 0.18 : 0.46) - (ly - 34) * 0.006, x, y);
    });
    rect(20.6, 26, 22, 42, M(stl, 0.82, 0));
    rect(12, 43, 30, 45.2, (l, x, y, lx, ly) => tone(stl, ly < 44 ? 0.98 : 0.6, x, y));
  });
  const roof = layer(() => {
    poly([[9, 9], [34, 9], [39, 18], [5, 18]], (l, x, y, lx, ly) => {
      const s = (lx - 22) / (1 + (ly - 9) * 0.035) + 60;
      const t = s % 5;
      return tone(red, (ly < 10.6 ? 0.82 : 0.55) + (t < 1 ? -0.2 : t < 2 ? 0.16 : 0) - (lx - 22) * 0.004, x, y);
    });
    rect(5, 18, 40, 21, (l, x, y, lx, ly) => tone(red, ly < 19 ? 0.72 : 0.26, x, y));
  });
  const lampBox = layer(() => {
    rect(33, 24, 42, 41, M(stl, 0.24, 0, (lx) => (lx - 37) * -0.02));
    line([[33, 24.2], [42, 24.2]], stl[7]);
    ell(37.5, 28, 3.4, 3.4, stl[1]); ell(37.5, 36, 3.4, 3.4, stl[1]);
  });
  const lampStop = layer(() => {
    ell(37.5, 28, 2.7, 2.7, M(red, 0.66, 0.9));
    ell(36.5, 27, 0.8, 0.7, WHITE);
    ell(37.5, 36, 2.7, 2.7, M(stl, 0.18, 0.6));
  }, 0, 0);
  const lampGo = layer(() => {
    ell(37.5, 28, 2.7, 2.7, M(stl, 0.18, 0.6));
    ell(37.5, 36, 2.7, 2.7, (l) => mix(C("1c8a42"), lg, Math.max(0, l - 0.3) * 1.3));
    ell(36.5, 35, 0.8, 0.7, WHITE);
  }, 0, 0);
  const machine = layer(() => {
    rect(34, 46, 44, 61, (l, x, y, lx) => tone(yl, lx < 36 ? 0.86 : lx > 41.4 ? 0.3 : 0.62, x, y));
    for (let y = 50; y < 60; y += 5) cap(34.6, y + 2.6, 43.4, y - 0.4, 0.7, 0.7, stl[1]);
    rect(33, 59, 45, 61.2, M(stl, 0.4, 0));
  });
  const hub = layer(() => { ell(39, 48, 3.2, 3.2, M(stl, 0.62, 1.1)); ell(39, 48, 1, 1, stl[1]); });
  function render(f) {
    const k = f < 10 ? 0 : f < 22 ? (f - 10) / 12 : f < 32 ? 1 : f < 44 ? 1 - (f - 32) / 12 : 0;
    const go = f >= 7 && f < 34;
    const ang = -1.15 * (k * k * (3 - 2 * k));
    stamp(ground); stamp(booth); stamp(win); stamp(roof); stamp(lampBox);
    stamp(go ? lampGo : lampStop);
    if (go) { fx(43.6, 34, grn); fx(44.6, 36, grn); fx(43.6, 38, grn); fx(46.4, 36, lg); fx(45.8, 33, lg, 1); fx(45.8, 39, lg, 1); }
    else { fx(43.6, 26, rd); fx(44.6, 28, rdl); fx(43.6, 30, rd); }
    const px = 39, py = 48, len = 26;
    const ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len;
    part(() => {
      cap(px, py, ex, ey, 2.4, 2, (l, x, y, lx, ly, t) => tone(Math.floor(t * 6) % 2 === 0 ? red : stl, 0.64 + (l - 0.6) * 0.8 + (Math.floor(t * 6) % 2 ? 0.2 : 0), x, y));
    }, 0.6);
    stamp(machine); stamp(hub);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return toll_gate_hi;
},
function(){
const exit_light_hi = (() => {
  // 緑の避難誘導灯　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const stl = ramp("1c2234 2c3448 59647c 98a4b8 d4dce8 f4f8fc");
  const gp = ramp("0c5a3a 128a52 22b468 7ce8a8 c4f8d4 e4ffe8 ffffff");
  const bracket = layer(() => {
    for (const x of [21, 47]) rect(x, 8, x + 4, 20, (l, px, py, lx) => tone(stl, lx < x + 1.4 ? 0.82 : lx > x + 2.8 ? 0.2 : 0.46, px, py));
    rect(17, 6, 55, 10, M(stl, 0.66, 0, (lx, ly) => (ly < 7.2 ? 0.24 : ly > 9 ? -0.2 : 0) + TX.brush(0)(lx, ly)));
    for (const x of [19.5, 52.5]) ell(x, 8, 0.9, 0.9, M(stl, 0.4, 1.2));
  });
  const frame = layer(() => {
    const br = TX.brush(0);
    rect(7, 18, 65, 57, (l, x, y, lx, ly) => tone(stl, (ly < 19.6 ? 0.96 : ly > 54 ? 0.36 : lx < 9 ? 0.86 : lx > 63 ? 0.5 : 0.7) + br(lx, ly) * 0.5, x, y));
    rect(10, 21, 62, 54, M(stl, 0.34, 0));
    for (const q of [[9, 20], [63, 20], [9, 55], [63, 55]]) ell(q[0], q[1], 0.8, 0.8, stl[3]);
  });
  const door = layer(() => {
    rect(45, 25, 58, 53, gp[0]);
    rect(47, 27, 56, 53, M(gp, 0.86, 0, (lx, ly) => (lx - 51) * 0.03 + (ly - 40) * 0.004));
    poly([[47, 27], [50, 29], [50, 51], [47, 53]], (l, x, y, lx) => tone(gp, 0.42 - (lx - 48.5) * 0.06, x, y));
    ell(49, 41, 0.6, 0.9, gp[0]);
    rect(43, 51, 45.4, 53, gp[2]);
  }, 0, 0);
  // 灯の明るさ3段階ぶんの面を先に焼く
  const panels = [-1, -0.5, 0, 0.5, 1].map((glow) => layer(() => {
    rect(11, 22, 61, 53, (l, x, y, lx, ly) => {
      const dx = (lx - 36) / 27, dy = (ly - 37) / 18;
      return tone(gp, 0.86 - (dx * dx + dy * dy) * 0.36 + glow * 0.11 + (x % 3 === 0 && y % 3 === 0 ? -0.04 : 0), x, y);
    });
  }, 0, gp[1]));
  function render(f) {
    const ph = f * TAU / 24;
    const glow = Math.sin(ph);
    stamp(bracket); stamp(frame);
    stamp(panels[Math.round(glow * 2) + 2]);
    stamp(door);
    const step = Math.floor(f / 8);
    const x0 = 17 + step * 5;
    const pose = Math.floor(f / 4) % 2;
    part(() => {
      const body = (l, x, y) => (x + 0.5) / Z < 58 ? tone(gp, 0.05 + l * 0.2, x, y) : 0;
      const limb = (ax, ay, bx, by, r) => cap(x0 + ax, ay, x0 + bx, by, r, r, body);
      ell(x0 + 5, 28, 3.3, 3.3, body);
      limb(3, 33, 0, 41, 2.6);
      if (pose === 0) {
        limb(3, 33, 8, 36, 1.4); limb(8, 36, 11, 34, 1.3);
        limb(2, 33, -3, 34, 1.4); limb(-3, 34, -5, 38, 1.3);
        limb(1, 41, 7, 44, 1.9); limb(7, 44, 7, 50, 1.6);
        limb(0, 41, -3, 46, 1.9); limb(-3, 46, -8, 48, 1.6);
        limb(7, 50.4, 9.6, 50.4, 1.2);
      } else {
        limb(3, 33, 6, 37, 1.4); limb(6, 37, 9, 38, 1.3);
        limb(2, 33, -1, 36, 1.4); limb(-1, 36, -1, 39, 1.3);
        limb(1, 41, 3, 46, 1.9); limb(3, 46, 1, 50, 1.6);
        limb(0, 41, 0, 46, 1.9); limb(0, 46, -4, 46, 1.6);
        limb(1, 50.4, 3.6, 50.4, 1.2);
      }
      line([[x0 + 3, 32], [x0 + 1, 38]], gp[5], true);
    }, 0, 0);
    part(() => {
      for (let i = 0; i < 3; i++) if (x0 - 14 + i * 2 > 11) cap(x0 - 14 + i * 2, 33 + i * 5, x0 - 10.4 + i * 2, 33 + i * 5, 0.5, 0.5, gp[3]);
      line([[12, 52], [44, 52]], gp[5]);
    }, 0, 0);
    if (glow > 0.3) {
      for (let i = 0; i < 4; i++) { fx(9 + i * 17, 60, gp[5]); fx(10 + i * 17, 61.4 + (glow > 0.8 ? 1 : 0), gp[4]); }
      for (const q of [[5, 30], [5, 44], [67, 30], [67, 44]]) { fx(q[0], q[1], gp[5]); fx(q[0], q[1] + 1.4, gp[4], 1); }
    }
    dot(14, 55, gp[2]); dot(15.4, 55, glow > 0 ? gp[8] : gp[5]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return exit_light_hi;
},
function(){
const hanfu_robe_hi = (() => {
  // 漢服の襦裙　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const jade = ramp("1c4450 2c6c74 479c98 72c4b4 a6e2cc d8f8e4 f8fff8");
  const red = ramp("4c0818 8c142c c4243c ee4a50 ff8c78 ffc8b0");
  const gold = ramp("7a4c0c c48a24 ffd052 ffeea0");
  const pink = C("ffb4c4"), coral = C("ff8c78");
  const weave = TX.weave;
  function render(f) {
    const ph = f * TAU / 48;
    const w = Math.sin(ph * 2), w2 = Math.sin(ph * 2 - 1.2);
    // 裙
    part(() => {
      const hem = [];
      for (let i = 0; i <= 24; i++) hem.push([15 + i * 1.75 + w * 2 * (i / 24) + w2 * 1.2, 62 + 1.8 * Math.sin(i * 0.75 - ph * 3)]);
      poly([[27, 31], [45, 31]].concat(hem.slice().reverse()), (l, x, y, lx, ly) => {
        const u = (lx - 36) / (9 + (ly - 31) * 0.4);
        const s = Math.sin(u * 11 + Math.sin(ly * 0.12 - ph * 2) * 1.2);
        return tone(jade, 0.6 + s * 0.22 - u * 0.12 + Math.cos(u * 33 + ly * 0.1) * 0.035 + weave(lx, ly, x, y), x, y);
      });
      line(hem.map((q) => [q[0], q[1] - 5.2]), jade[14], true);
      line(hem.map((q) => [q[0], q[1] - 3.4]), gold[6], true);
      line(hem.map((q) => [q[0], q[1] - 2.8]), gold[8], true);
      for (let i = 1; i < 24; i += 2) { const q = hem[i]; dot(q[0], q[1] - 1.9, gold[5], 2); }
    }, 0.6);
    // 長い袖
    const sleeve = (dir, sw) => {
      const X = (d) => 36 + dir * d;
      part(() => {
        const pts = spline([[X(6), 14], [X(16), 18], [X(24), 26], [X(27) + sw * 0.8, 35], [X(27) + sw * 1.3, 47], [X(21) + sw * 1.3, 50], [X(15) + sw, 45], [X(13), 35], [X(8), 27]], true, 7);
        const lift = dir < 0 ? 0.1 : -0.04;
        poly(pts, (l, x, y, lx, ly) => {
          const s = Math.sin(lx * dir * 0.55 - ly * 0.35 + sw * 0.4);
          return tone(jade, 0.68 + lift + s * 0.18 + Math.max(0, s - 0.85) * 0.8 + weave(lx, ly, x, y), x, y);
        });
        line(spline([[X(12), 20], [X(19), 29], [X(21) + sw, 40]], false, 8), jade[7], true);
        line(spline([[X(18), 21], [X(23) + sw * 0.6, 31], [X(25) + sw, 41]], false, 8), jade[13], true);
        cap(X(25) + sw * 1.1, 42.4, X(19.6) + sw * 1.4, 47.6, 2.2, 2.2, M(red, 0.54, 0.8, weave));
        line([[X(25) + sw * 1.1, 41.2], [X(20) + sw * 1.4, 46.2]], gold[8], true);
        line([[X(26) + sw * 1.1, 43], [X(21) + sw * 1.4, 48]], gold[5], true);
      }, 0.7);
    };
    sleeve(-1, w * 2.2);
    sleeve(1, w2 * 2.2);
    part(() => {
      poly([[28, 10], [44, 10], [51, 16], [46, 25], [45, 32], [27, 32], [26, 25], [21, 16]], (l, x, y, lx, ly) => tone(jade, 0.72 - (lx - 36) * 0.013 + Math.sin(lx * 1.1 + ly * 0.4) * 0.05 + weave(lx, ly, x, y), x, y));
    }, 0.6);
    part(() => {
      poly([[31, 9], [41, 9], [36, 19]], M(jade, 0.98, 0));
      cap(42, 10, 29, 27, 2.3, 2.3, M(red, 0.58, 0.6, weave));
      line([[41.4, 9], [29, 25.2]], coral);
      cap(30, 10, 36, 18, 2.3, 2.3, M(red, 0.62, 0.6, weave));
      line([[31, 9], [37, 17]], coral);
      line([[33, 9], [36, 14], [39, 9]], C("251728"));
      for (let k = 0; k < 4; k++) dot(40 - k * 2.7, 12.6 + k * 3.5, gold[7], 2);
    }, 0.4);
    part(() => {
      rect(26, 26, 47, 32, (l, x, y, lx, ly) => tone(red, (ly < 27.2 ? 0.82 : ly > 30.8 ? 0.26 : lx > 42 ? 0.44 : 0.6) + weave(lx, ly, x, y), x, y));
      rect(26, 28.6, 47, 29.8, (l, x, y) => tone(gold, x % 5 < 2 ? 0.9 : 0.56, x, y));
    }, 0.4);
    part(() => {
      cap(34, 31, 31 + w * 2, 50, 1.4, 2, M(red, 0.64, 0.8, weave));
      cap(37, 31, 40 + w2 * 2.5, 53, 1.4, 2, M(red, 0.52, 0.8, weave));
      for (const q of [[31 + w * 2, 50], [40.4 + w2 * 2.5, 53]]) {
        ell(q[0], q[1], 1.9, 1.9, M(gold, 0.6, 1));
        for (let k = -1; k <= 1; k++) line([[q[0] + k, q[1] + 1.6], [q[0] + k * 1.6 + w * 0.5, q[1] + 4.4]], gold[k ? 5 : 8]);
      }
    });
    part(() => {
      ell(31, 28, 3.6, 2.6, M(red, 0.64, 1));
      ell(40, 28, 3.6, 2.6, M(red, 0.56, 1));
      ell(35.5, 29, 2.1, 2.1, M(gold, 0.66, 1.1));
      ell(35, 28.4, 0.6, 0.6, WHITE);
    });
    const petal = (x, off) => {
      const t = ((f + off) % 48) / 48;
      const px = x + Math.sin(t * TAU * 2) * 3, py = 8 + t * 52;
      part(() => {
        ell(px, py, 1.4, 1, pink);
        ell(px + 0.8, py + 0.3, 0.7, 0.6, coral);
        dot(px - 0.8, py - 0.7, WHITE, 1);
      }, 0, 0);
    };
    petal(10, 5); petal(62, 28); petal(58, 44);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return hanfu_robe_hi;
},
function(){
const toga_drape_hi = (() => {
  // 古代のトーガ　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const linen = ramp("4c4468 77708e a49cb8 ccc6da ece8f2 ffffff");
  const tun = ramp("8c7458 a89070 cbb48c ead9b2 f8edd0 fffaea");
  const purple = ramp("2c0c40 4a1660 76269a a84cc8 d890f0");
  const leafR = ramp("14401c 2c6a30 4c9c3c 90d45c d0f4a0");
  const gold = ramp("5c3a08 b87c1c ffd24a fff0a8");
  const wd = ramp("2c160c 5a3018 8c5228 c08448 e8b478");
  const weave = TX.weave;
  const stand = layer(() => {
    rect(32, 6, 41, 14, (l, x, y, lx) => { const u = (lx - 36.5) / 4.6; return tone(wd, lit(u, 0, Math.sqrt(Math.max(0, 1 - u * u))) * 0.75, x, y); });
    ell(36.5, 6, 6, 2.4, M(wd, 0.62, 0.8, TX.wood(0)));
  });
  const tunic = layer(() => {
    poly([[30, 11], [33, 14], [39, 14], [42, 11], [53, 14], [62, 27], [54, 32], [50, 24], [51, 60], [21, 60], [22, 24], [18, 29], [11, 25], [19, 14]], (l, x, y, lx, ly) => tone(tun, 0.7 - (lx - 36) * 0.008 + Math.sin(lx * 0.9 - ly * 0.1) * 0.05 + weave(lx, ly, x, y), x, y));
    line([[30, 12], [33, 15], [39, 15], [42, 12]], gold[5]);
    line([[55, 30], [61, 26]], gold[6]); line([[54.4, 28.8], [60.4, 24.8]], gold[3]);
    line([[51, 18], [50, 26]], tun[3]); line([[45, 17], [47, 24]], tun[4]);
  });
  function render(f) {
    const ph = f * TAU / 48;
    const w = (k) => Math.sin(ph * 2 - k);
    stamp(stand); stamp(tunic);
    const hem = [];
    for (let i = 0; i <= 20; i++) hem.push([16 + i * 2 + w(i * 0.2) * 1.3, 63 + 1.6 * Math.sin(i * 0.85 - ph * 3)]);
    part(() => {
      poly([[17, 14], [27, 12], [34, 23], [43, 29], [52, 30], [54 + w(1) * 1.5, 45]].concat(hem.slice().reverse()).concat([[18 + w(2) * 1.5, 44], [18, 27]]), (l, x, y, lx, ly) => {
        const s = Math.sin((lx - 22) * 0.45 - (ly - 10) * 0.08 + Math.sin(ly * 0.14 - ph * 2) * 1.2);
        return tone(linen, 0.7 + s * 0.22 - (lx - 36) * 0.004 + weave(lx, ly, x, y), x, y);
      });
      const band = (dy, c) => line(hem.map((q) => [q[0], q[1] - dy]), c, true);
      band(5, gold[5]);
      for (let k = 0; k < 6; k++) band(3.9 - k * 0.45, purple[k < 2 ? 8 : k < 4 ? 6 : 3]);
      band(0.9, gold[4]);
    }, 0.6);
    const fold = (pts, thick) => {
      const s = spline(pts, false, 10);
      part(() => {
        for (let i = 1; i < s.length; i++) cap(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], thick, thick, M(linen, 0.72, 0.62));
        line(s.map((q) => [q[0], q[1] + thick - 1.5]), purple[7], true);
        line(s.map((q) => [q[0], q[1] + thick - 1.05]), purple[5], true);
        line(s.map((q) => [q[0], q[1] + thick - 0.6]), purple[3], true);
        line(s.map((q) => [q[0], q[1] - thick + 1.3]), linen[linen.length - 1], true);
      }, 0.35);
    };
    fold([[21, 17], [24, 34], [34, 45 + w(2) * 1.5], [52, 37]], 3.6);
    fold([[22, 16], [28, 28], [39, 36 + w(1)], [53, 29]], 4);
    fold([[23, 14], [30, 22], [39, 28], [51, 25]], 3);
    const sw = w(0.5) * 2;
    part(() => {
      poly([[15, 16], [26, 11], [27, 22], [23 + sw, 40], [24 + sw * 1.4, 54], [11 + sw * 1.4, 51], [13 + sw, 36]], (l, x, y, lx, ly) => tone(linen, 0.72 + Math.sin(lx * 0.8 - sw * 0.6 + ly * 0.06) * 0.2 + weave(lx, ly, x, y), x, y));
      stroke([[16, 18], [13 + sw, 36], [11 + sw * 1.4, 50], [24 + sw * 1.4, 53]], 1.3, M(purple, 0.55, 0.8));
      line([[13 + sw * 1.4, 48.6], [22 + sw * 1.4, 50.6]], gold[7]);
      line([[15 + sw, 36], [13 + sw * 1.4, 48]], gold[6]);
    }, 0.6);
    part(() => { line([[12, 18], [21, 13.4], [30, 9]], gold[4]); line([[12, 18.5], [30, 9.5]], gold[3]); }, 0, 1);
    const leaf = (x, y, dx, dy) => part(() => {
      cap(x, y, x + dx * 0.5, y + dy * 0.5, 0.8, 2, M(leafR, 0.6, 0.9));
      cap(x + dx * 0.5, y + dy * 0.5, x + dx, y + dy, 2, 0.4, M(leafR, 0.55, 0.9));
      line([[x, y], [x + dx * 0.8, y + dy * 0.8]], leafR[9], true);
    }, 0.4);
    leaf(15, 16, -6, -2); leaf(16, 17, -2, 6); leaf(19, 15, -3, -7); leaf(24, 12, -1, -7); leaf(25, 13, 5, 3); leaf(27, 11, 4, -5);
    part(() => {
      ell(21, 14, 3.7, 3.7, M(gold, 0.6, 1.1));
      ell(21, 14, 1.9, 1.9, M(purple, 0.55, 1.1));
      ell(20.4, 13.4, 0.6, 0.6, WHITE);
    });
    const k = Math.floor(f / 8) % 3, sp = [[11, 9], [27, 5], [33, 16]][k];
    if (f % 8 < 5) spark(sp[0], sp[1], f % 8 === 2 ? 3 : 2, gold[7], WHITE);
    if (f % 24 < 8) spark(60, 11, 1 + (f % 2), purple[10], WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return toga_drape_hi;
},
function(){
const cowboy_boots_hi = (() => {
  // ウエスタンブーツ　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function rot(pts, cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map((q) => [cx + (q[0] - cx) * c - (q[1] - cy) * s + (dx || 0), cy + (q[0] - cx) * s + (q[1] - cy) * c + (dy || 0)]);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const lthF = ramp("200c0a 3c1a14 632c18 8e441e b86428 dc8c3c f8bc68 ffe4a8");
  const lthB = ramp("180808 30140e 4c2214 6e3418 944e22 b86c30 d89050");
  const stl = ramp("2c3048 4c5470 8890a8 c4cce0 ffffff");
  const gold = C("ffd858"), dust = C("ffe4a8"), sole = C("1e1018"), stitch = C("ffe4a8"), stitch2 = C("f0b870");
  const outline = [[31, 9], [37, 13], [43, 10], [49, 13], [55, 9], [54, 24], [52, 37], [55, 48], [55, 56], [43, 57], [37, 61], [27, 62], [15, 62], [7, 60], [12, 56], [22, 51], [31, 45], [33, 36], [33, 24]];
  function boot(dx, dy, tilt, dark, spur, f) {
    const R = (pts) => rot(pts, 16, 60, tilt, dx, dy);
    const r = dark ? lthB : lthF;
    const st = dark ? r[r.length - 3] : stitch;
    part(() => {
      poly(R([[43, 55], [55, 54], [54, 64], [45, 64]]), M(r, 0.2, 0, TX.wood(0, 0.9)));
      poly(R([[45, 62], [54, 62], [54, 65], [45, 65]]), sole);
      line(R([[45, 57], [53, 56]]), r[r.length >> 1]);
      line(R([[45, 59.6], [54, 59]]), r[3]);
    }, 0.6);
    part(() => {
      const g = TX.leather;
      poly(R(outline), (l, x, y, lx, ly) => {
        const u = lx - dx, v = ly - dy;
        let b = u > 50 ? 0.36 : u > 45 ? 0.5 : u > 37 ? 0.68 - Math.abs(u - 41) * 0.012 : u > 34 ? 0.55 : v > 50 && u > 24 ? 0.54 : 0.66;
        if (v > 58) b = 0.2;
        else if (v > 45 && u < 33) b += Math.max(0, 1 - Math.hypot(u - 22, (v - 53) * 1.6) / 9) * 0.22;
        b += Math.max(0, Math.sin(v * 0.9 + u * 0.3) - 0.9) * 1.1 * (v > 38 && v < 50 ? -1 : 0);
        return tone(r, b + g(lx, ly, x, y) * 0.8, x, y);
      });
      const P = (pts, c) => line(spline(R(pts), false, 10), c, true);
      P([[32, 11], [37, 15], [43, 12], [49, 15], [54, 11]], st);
      P([[32.4, 13], [37, 17], [43, 14], [49, 17], [53.6, 13]], r[3]);
      P([[43, 18], [38, 22], [37, 28], [41, 30], [43, 27], [40, 25]], st);
      P([[43, 18], [48, 22], [49, 28], [45, 30], [43, 27], [46, 25]], st);
      P([[43, 19.4], [39.4, 23], [39, 26.4]], stitch2);
      P([[43, 19.4], [46.6, 23], [47, 26.4]], stitch2);
      P([[36, 33], [40, 37], [43, 41], [46, 37], [50, 33]], st);
      P([[36, 35.4], [40, 39.4], [43, 43.4], [46, 39.4], [50, 35.4]], stitch2);
      P([[43, 31], [43, 36]], st);
      P([[33, 43], [38, 47], [43, 50], [49, 47], [54, 43]], r[1]);
      P([[33, 44.2], [38, 48.2], [43, 51.2], [49, 48.2], [54, 44.2]], r[r.length - 3]);
      P([[13, 58], [20, 55], [25, 56], [31, 53], [37, 55]], st);
      P([[10, 59.4], [15, 57.4], [20, 58], [26, 59]], stitch2);
      P([[9, 61], [27, 61], [37, 59], [43, 55], [55, 55]], r[r.length - 4]);
      line(R([[36, 40], [35, 46], [25, 53], [16, 58]]).slice(1), r[r.length - 2], true);
      const jew = R([[43, 27]])[0];
      ell(jew[0], jew[1], 1.2, 1.2, M(stl, 0.66, 1.1));
    }, 0.75);
    if (!spur) return;
    const s = R([[52, 52], [58, 54], [44, 52]]);
    part(() => {
      cap(s[2][0], s[2][1], s[0][0] + 2, s[0][1], 1.3, 1.3, M(stl, 0.58, 1));
      cap(s[0][0] + 1, s[0][1], s[1][0], s[1][1], 1.5, 1.2, M(stl, 0.68, 1));
      ell(s[2][0] + 2, s[2][1], 1.3, 1.3, M(stl, 0.7, 1.2));
    });
    const cx = s[1][0], cy = s[1][1] + 1, a0 = f * TAU / 24;
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = a0 * 1 + i * TAU / 8;
        cap(cx, cy, cx + Math.cos(a) * 5.6, cy + Math.sin(a) * 5.6, 1.2, 0.3, M(stl, i % 2 ? 0.66 : 0.52, 0.9));
      }
      ell(cx, cy, 2.3, 2.3, M(stl, 0.62, 1.2));
      ell(cx, cy, 0.8, 0.8, stl[0]);
    }, 0.5);
  }
  function render(f) {
    const p = f % 24;
    const lift = p < 10 ? 3.5 * Math.sin(p / 10 * Math.PI) : 0;
    boot(-2, -6, 0.0, true, false, f);
    boot(2, -2, -lift * 0.028, false, true, f);
    if (p >= 10 && p < 15) {
      const k = p - 10;
      spark(46 - k, 64, 2.2, gold, WHITE);
      fx(60 + k / 2, 64 - k, gold); fx(40 - k, 65, dust); fx(54 + k, 65, dust); fx(64, 62 - k, dust, 1);
    }
    if (f % 16 < 4) spark(40, 16, 1.2 + (f % 2), gold, WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return cowboy_boots_hi;
},
function(){
const tricorne_hat_hi = (() => {
  // 三角帽子　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function rot(pts, cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map((q) => [cx + (q[0] - cx) * c - (q[1] - cy) * s + (dx || 0), cy + (q[0] - cx) * s + (q[1] - cy) * c + (dy || 0)]);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const felt = ramp("0c0812 14101c 2a2638 433e56 605a78 857e9c b0a8c4");
  const gold = ramp("5a3408 b47a1c e8ac30 ffd24c fff2a4 ffffff");
  const plume = ramp("6c7098 8d92b4 c4c8de eceef8 ffffff");
  const red = ramp("48081c 801430 c8283c f06058");
  const nap = (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.09 + (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.09;
  function render(f) {
    const ph = f * TAU / 48;
    const tilt = 0.1 * Math.sin(ph);
    const sway = Math.sin(ph * 2 - 0.8);
    const R = (pts) => rot(pts, 36, 48, tilt);
    const goldTrim = (pts, thick) => {
      const s = R(spline(pts, false, 10));
      for (let i = 1; i < s.length; i++) cap(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], thick, thick, M(gold, 0.6, 0.9, (lx, ly) => (((lx * 2 + ly) % 3) < 0.8 ? -0.18 : 0.04)));
    };
    part(() => {
      poly(R(spline([[17, 42], [18, 30], [25, 23], [36, 21], [47, 23], [54, 30], [55, 42], [36, 46]], true, 8)), (l, x, y, lx, ly) => {
        const nx = (lx - 31) / 22, ny = (ly - 24) / 15, d = nx * nx + ny * ny;
        return tone(felt, 0.72 - d * 0.4 + nap(lx, ly, x, y), x, y);
      });
      const crease = R(spline([[19, 33], [27, 30], [36, 29], [45, 30], [53, 33]], false, 10));
      line(crease, felt[1], true);
      stroke(crease.map((q) => [q[0], q[1] + 1.4]), 0.8, M(red, 0.52, 0.8, TX.weave));
    }, 0.6);
    const quill = R(spline([[23, 46], [18, 35], [18 + sway, 24], [25 + sway * 2, 14], [38 + sway * 3, 9]], false, 12));
    part(() => {
      for (let i = 4; i < quill.length; i++) {
        const t = i / (quill.length - 1), q = quill[i];
        const len = 9 * Math.sin(Math.min(1, t * 0.9 + 0.08) * Math.PI) + 1;
        const n = quill[Math.min(quill.length - 1, i + 1)], m = quill[i - 1];
        const d = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
        const ux = (n[0] - m[0]) / d, uy = (n[1] - m[1]) / d;
        ell(q[0], q[1], 2, 2, plume[11]);
        if (i % 5 === 0) continue;
        const a = [q[0] + (uy - ux * 0.5) * len, q[1] + (-ux - uy * 0.5) * len];
        const b = [q[0] - (uy + ux * 0.5) * len * 0.6, q[1] + (ux - uy * 0.5) * len * 0.6];
        cap(q[0], q[1], a[0], a[1], 1.2, 0.35, M(plume, i % 3 === 0 ? 0.52 : i % 3 === 1 ? 0.72 : 0.88, 0.4));
        cap(q[0], q[1], b[0], b[1], 1.1, 0.35, M(plume, i % 3 === 0 ? 0.62 : 0.94, 0.4));
      }
      line(quill, plume[2]);
    }, 0.3);
    part(() => {
      const flap = R(spline([[8, 31], [17, 35], [28, 41], [36, 47], [44, 41], [55, 35], [64, 31], [56, 46], [46, 53], [36, 58], [26, 53], [16, 46]], true, 8));
      poly(flap, (l, x, y, lx, ly) => {
        const q = rot([[lx, ly]], 36, 48, -tilt)[0];
        let v = q[0] < 30 ? (q[1] < 44 ? 0.66 : 0.52) : q[0] < 44 ? 0.48 : q[1] < 44 ? 0.46 : 0.3;
        v += Math.max(0, 1 - Math.abs(q[0] - 20) / 14) * 0.08 - Math.max(0, q[1] - 50) * 0.012;
        return tone(felt, v + nap(lx, ly, x, y), x, y);
      });
      line(R([[36, 48], [36, 57]]), felt[1], true);
      line(R(spline([[14, 39], [23, 47], [33, 53]], false, 8)), felt[4], true);
      line(R(spline([[58, 39], [49, 47], [39, 53]], false, 8)), felt[1], true);
      goldTrim([[9, 31], [18, 35], [28, 41], [36, 47], [44, 41], [54, 35], [63, 31]], 1.3);
      goldTrim([[9, 33], [17, 46], [27, 54], [36, 58], [45, 54], [55, 46], [63, 33]], 1.05);
    }, 0.7);
    const c = R([[22, 45]])[0];
    part(() => {
      ell(c[0], c[1], 5.1, 5.1, (l, x, y, lx, ly) => tone(red, 0.3 + l * 0.6 + (Math.sin(Math.atan2(ly - c[1], lx - c[0]) * 12) > 0.3 ? -0.2 : 0), x, y));
      ell(c[0], c[1], 2.7, 2.7, M(gold, 0.6, 1.1));
      ell(c[0] - 0.8, c[1] - 0.8, 0.7, 0.7, WHITE);
    });
    const g0 = R([[55, 35], [36, 58], [17, 35]])[Math.floor(f / 16) % 3];
    if (f % 16 < 5) spark(g0[0], g0[1], f % 16 === 2 ? 3 : 2, gold[10], WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return tricorne_hat_hi;
},
function(){
const gaiwan_tea_hi = (() => {
  // 蓋碗の工夫茶　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function rot(pts, cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map((q) => [cx + (q[0] - cx) * c - (q[1] - cy) * s + (dx || 0), cy + (q[0] - cx) * s + (q[1] - cy) * c + (dy || 0)]);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const porc = ramp("56628c 6e7ca4 a8b6d4 d6e0f0 f2f6fc ffffff");
  const cobalt = ramp("0c1a50 14286c 2448ac 5a86dc 9cbcf4");
  const tea = ramp("6c3804 a8600c e09418 ffc83c fff094");
  const st1 = C("dce4f4"), st2 = C("aab8d8");
  const CX = 27, CY = 29;
  const c1 = cobalt[4], c2 = cobalt[7], c3 = cobalt[10];
  function render(f) {
    const ph = f * TAU / 48;
    const tilt = 0.46 + 0.035 * Math.sin(ph * 2);
    const R = (pts) => rot(pts.map((q) => [q[0] + CX, q[1] + CY]), CX, CY, tilt);
    const C0 = Math.cos(tilt), S0 = Math.sin(tilt);
    const porcelain = (l, x, y, lx, ly) => {
      const u = (lx - CX) * C0 + (ly - CY) * S0, v = -(lx - CX) * S0 + (ly - CY) * C0;
      let b = 0.82 - (u + 6) * (u + 6) * 0.0014 - Math.max(0, v - 8) * 0.022;
      if (u > -11 && u < -8.6 && v > -5 && v < 9) b = 1;
      return tone(porc, b, x, y);
    };
    const P = (pts, c, step) => line(spline(R(pts), false, step || 10), c, true);
    part(() => {
      poly(R(spline([[-19, 12], [-10, 10], [10, 10], [19, 12], [12, 18], [0, 19], [-12, 18]], true, 8)), porcelain);
      P([[-16, 13], [-8, 16], [0, 17], [8, 16], [16, 13]], c2);
      P([[-15, 14], [-8, 17.2], [0, 18], [8, 17.2], [15, 14]], c3);
      P([[-17, 11.6], [-8, 11], [0, 11], [8, 11], [17, 11.6]], porc[14]);
    }, 0.6);
    part(() => {
      poly(R(spline([[-18, -7], [-6, -8], [6, -8], [18, -7], [15, 2], [10, 10], [6, 13], [-6, 13], [-10, 10], [-15, 2]], true, 8)), porcelain);
      P([[-16, -4], [-6, -3], [6, -3], [16, -4]], c2);
      P([[-15.6, -2.8], [-6, -1.8], [6, -1.8], [15.6, -2.8]], c3);
      stroke(R(spline([[-12, 3], [-8, 0], [-4, 4], [0, 1], [4, 5], [8, 1], [12, 3]], false, 8)), 0.5, c1);
      P([[-10, 6], [-5, 8], [0, 5], [5, 8], [10, 6]], c3, 8);
      for (const q of R([[-8, 3], [0, 4], [8, 4], [-4, 0], [4, 1]])) {
        for (let k = 0; k < 5; k++) ell(q[0] + Math.cos(k * TAU / 5) * 1.3, q[1] + Math.sin(k * TAU / 5) * 1.3, 0.8, 0.8, c2);
        ell(q[0], q[1], 0.7, 0.7, c3);
      }
      P([[-7, 10.6], [0, 11], [7, 10.6]], c2);
      line(R([[-17, -7.4], [17, -7.4]]), WHITE);
      line(R([[-17, -6.4], [17, -6.4]]), tea[6], true);
    }, 0.6);
    part(() => {
      poly(R(spline([[-19, -9], [-16, -13], [-8, -16], [0, -16], [8, -13], [11, -9], [-4, -8]], true, 8)), porcelain);
      P([[-16, -11], [-4, -10], [9, -11]], c2);
      P([[-15, -12], [-4, -11.2], [8, -12]], c3);
      for (const q of R([[-10, -13], [-2, -13], [5, -12]])) { ell(q[0], q[1], 1.4, 1.2, c3); ell(q[0], q[1], 0.6, 0.6, c1); }
    }, 0.7);
    part(() => {
      poly(R([[-9, -20], [0, -20], [-2, -16], [-7, -16]]), porcelain);
      line(R([[-9, -18.6], [0, -18.6]]), c2);
    }, 0.6);
    const lip = R([[17, -6]])[0];
    const surf = 49;
    part(() => {
      poly(spline([[41, 49], [53, 47], [65, 49], [62, 59], [58, 63], [48, 63], [44, 59]], true, 8), (l, x, y, lx) => tone(porc, 0.86 - (lx - 48) * (lx - 48) * 0.002 + (lx > 44.6 && lx < 46.4 ? 0.14 : 0), x, y));
      rect(49, 63, 58, 66, M(porc, 0.42, 0, (lx) => (53 - lx) * 0.03));
      ell(53, surf, 11.2, 3.7, porc[15]);
      ell(53, surf + 0.4, 9.2, 2.5, (l, x, y, lx, ly) => tone(tea, 0.52 - (lx - 52) * 0.022 + (ly < surf - 0.6 ? -0.2 : 0), x, y));
      ell(50.6, surf + 0.6, 3.4, 0.9, tea[9]);
      stroke(spline([[44, 55], [48, 58], [53, 55], [58, 58], [62, 54]], false, 8), 0.45, c2);
      ell(53, 57, 1.8, 1.8, c1); ell(53, 57, 0.7, 0.7, c3);
      line([[45, 60.6], [61, 60.6]], c3, true);
    }, 0.6);
    const stream = spline([[lip[0] - 1, lip[1]], [lip[0] + 4, lip[1] + 1], [lip[0] + 7, lip[1] + 7], [52, surf]], false, 16);
    part(() => {
      stroke(stream, 1.15, M(tea, 0.66, 0.7));
      for (let i = 0; i < stream.length; i++) if ((i - f * 4 + 480) % 12 < 4) dot(stream[i][0] - 0.5, stream[i][1] - 0.4, tea[tea.length - 1], 2);
    }, 0, 1);
    const rip = f % 8;
    fx(50 - rip / 2, surf, tea[12]); fx(54 + rip / 2, surf, tea[12]);
    if (rip < 4) { fx(49 - rip, surf - 2 - rip, tea[10]); fx(56 + rip, surf - 2 - rip, tea[10]); }
    const steam = (x, y0, off, h) => {
      for (let k = 0; k < h; k += 0.5) {
        const t = (k + f / 2) % h;
        const y = y0 - t, sx = x + Math.sin(t * 0.45 + off) * 2.4;
        if ((k % 7) < 4.5) { fx(sx, y, t > h * 0.6 ? st2 : st1, t > h * 0.75 ? 1 : 2); }
      }
    };
    steam(52, 41, 0, 18);
    steam(60, 43, 2.5, 14);
    steam(42, 17, 4, 12);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return gaiwan_tea_hi;
},
function(){
const kvass_hi = (() => {
  // ライ麦の微発泡クワス　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const clay = ramp("2c100c 4c2016 7a3820 a8582c d0803c eeac60 ffd89a");
  const drink = ramp("2c0804 3a1008 6c2408 a44408 d8740c ffb038 fff0b8");
  const bread = ramp("2c140c 4c2814 784624 a46c38 c89458 e8c088");
  const mug = layer(() => {
    const g = TX.stone;
    for (let a = 0; a < 40; a++) {
      const t = -1.9 + a * 0.1;
      ell(12.5 - Math.cos(t) * 5.5, 43 + Math.sin(t) * 10, 3, 3, M(clay, 0.52, 0.55, (lx, ly, x, y) => g(lx, ly, x, y) * 0.3));
    }
  }, 0.7);
  const body = layer(() => {
    poly(spline([[10, 28], [30, 26], [50, 28], [53, 40], [50, 54], [42, 63], [30, 65], [18, 63], [10, 54], [7, 40]], true, 10), (l, x, y, lx, ly) => {
      const nx = (lx - 30) / 24, ny = (ly - 42) / 25;
      const v = 0.66 - nx * 0.42 - ny * 0.3 - nx * nx * 0.3;
      return tone(clay, v + (h2(x, y) > 0.93 ? -0.14 : 0) + (vn(lx * 0.5, ly * 0.9) - 0.5) * 0.12 + Math.sin(ly * 2.1) * 0.025, x, y);
    });
    const wave = (dy) => { const p = []; for (let x = 8; x <= 53; x++) p.push([x, 42 + dy + 3 * Math.sin((x - 30) / 14 + 1.57)]); return p; };
    line(wave(-1.6), clay[2], true);
    line(wave(0), clay[clay.length - 1], true); line(wave(0.5), clay[14], true); line(wave(1), clay[12], true);
    line(wave(7), clay[3], true); line(wave(7.5), clay[14], true);
    for (let x = 11; x <= 50; x += 6) {
      const y = 46.4 + 3 * Math.sin((x - 30) / 14 + 1.57);
      cap(x, y - 0.6, x + 2, y + 1.2, 0.7, 0.7, clay[3]);
      dot(x + 3.6, y + 0.4, clay[13], 2);
    }
    ell(16.6, 36, 1.8, 4.2, M(clay, 0.96, 0.3));
    dot(16, 34, WHITE, 2);
  }, 0.6);
  const lip = layer(() => {
    ell(30, 28, 22.2, 8.2, M(clay, 0.7, 0.8, TX.soft));
    ell(30, 28.4, 19.6, 6.4, clay[4]);
    ell(30, 28.7, 18.6, 5.8, drink[3]);
    ell(30, 29.6, 17, 4.8, (l, x, y, lx, ly) => {
      const d = Math.hypot((lx - 26) / 14, (ly - 30) / 4);
      return tone(drink, 0.72 - d * 0.3 + (vn(lx * 0.7, ly * 1.4) - 0.5) * 0.12, x, y);
    });
    ell(22, 30.4, 3.6, 0.9, drink[drink.length - 3]);
  }, 0.5);
  const loaf = layer(() => {
    poly(spline([[41, 48], [45, 40], [54, 38], [62, 41], [65, 48], [62, 52], [63, 64], [53, 66], [43, 64], [44, 52]], true, 8), (l, x, y, lx, ly) => tone(bread, 0.34 - (lx - 52) * 0.008 - (ly - 50) * 0.004 + TX.leather(lx, ly, x, y), x, y));
    poly(spline([[44, 47], [47, 43], [54, 41], [61, 43], [63, 48], [59, 50], [60, 62], [53, 63], [46, 62], [47, 50]], true, 8), (l, x, y, lx, ly) => {
      const n = vn(lx * 1.1, ly * 1.1);
      return tone(bread, 0.68 - (lx - 52) * 0.006 + (n > 0.7 ? -0.3 : n < 0.3 ? 0.14 : 0) + (h2(x, y) - 0.5) * 0.14, x, y);
    });
    for (const q of [[49, 46], [56, 48], [52, 55], [57, 59], [49, 59], [58, 45], [50, 51]]) {
      ell(q[0], q[1], 0.9, 0.7, bread[1]);
      line([[q[0] - 0.6, q[1] + 1], [q[0] + 0.8, q[1] + 0.8]], bread[bread.length - 2], true);
    }
    line(spline([[45, 41], [54, 39], [62, 41]], false, 10), bread[9], true);
    for (let k = 0; k < 9; k++) dot(46 + h2(k, 3) * 14, 39.6 + h2(3, k) * 2.6, bread[13], 1);
  }, 0.7);
  function render(f) {
    stamp(mug); stamp(body); stamp(lip);
    const bubble = (x, y, r) => {
      ell(x, y, r, r, drink[drink.length - 4]);
      if (r >= 1.4) { ell(x + 0.2, y + 0.2, r - 0.6, r - 0.6, drink[12]); dot(x - r * 0.55, y - r * 0.55, drink[drink.length - 1], 1); }
    };
    part(() => {
      for (let k = 0; k < 11; k++) {
        const x = 14.5 + k * 3.1, y = 26 + (k * 5) % 7 * 0.9;
        const t = (f + k * 7) % 24;
        if (t < 16) bubble(x, y, t < 6 ? 0.9 : t < 11 ? 1.5 : 2);
      }
    }, 0, 0);
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 14 + (k * 13) % 33 + Math.sin(t * 7 + k) * 1.6;
      const y = 27 - t * 18;
      if (t < 0.72) {
        part(() => {
          const r = k % 2 ? 1.5 : 1;
          ell(x, y, r, r, drink[drink.length - 4]);
          ell(x + 0.25, y + 0.25, r * 0.55, r * 0.55, drink[11]);
          dot(x - r * 0.6, y - r * 0.6, drink[drink.length - 1], 1);
        }, 0, 1);
      } else {
        const s = t < 0.86 ? 1 : 1.5;
        for (const d of [[-2, 0], [2, 0], [0, -2], [-1.2, -1.2], [1.2, 1.2], [1.2, -1.2]]) fx(x + d[0] * s, y + d[1] * s, t < 0.86 ? drink[drink.length - 1] : drink[drink.length - 4], 1 + (d[1] === 0 ? 1 : 0));
      }
    }
    stamp(loaf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return kvass_hi;
}
]);
