window.pixelBatch("4201-hi",[
function(){
const corn_dog_hi = (() => {
  // アメリカンドッグ　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ["#8a5a2c", "#c28f52", "#e6bd7e", "#fbe0aa"];
  const dough = ["#8a3a12", "#bf661a", "#e48e28", "#fbb445", "#ffd57a"];
  const ax = 29, ay = 45, bx = 47, by = 19;
  const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
  function dog() {
    part(() => {
      seg(27, 47, 15, 64, 2.6, 2.6, tex(wood, streak(2.18, 0.34, 2.4)));
      line(24, 50, 16, 62, "#a8743c");
      line(25, 51, 18, 61, "#fbe8bc");
    });
    part(() => {
      const rough = grain(0.85, 0.2), pit = speck(1.5, 0.74, -0.2), crisp = speck(1.3, 0.76, 0.16);
      seg(ax, ay, bx, by, 11.5, 11.5, tex(dough, (x, y) => rough(x, y) + pit(x, y) + crisp(y, x)));
      for (let i = 0; i < 64; i++) {
        const t = (i * 0.618) % 1, o = ((i * 0.377) % 1) * 19 - 9.5;
        const x = ax + (bx - ax) * t + o * 0.82, y = ay + (by - ay) * t + o * 0.57;
        const c = i % 3;
        dot(x, y, c === 0 ? "#ffe6a0" : c === 1 ? "#c9741f" : "#a85414", 2);
        dot(x + 0.5, y + 0.5, c === 0 ? "#e48e28" : "#ffd57a");
      }
    });
    function wave(side, amp, shift, cols) {
      const pts = [];
      for (let s = -3; s <= len + 4; s += 1) {
        const o = side + amp * Math.sin(s * 0.78 + shift);
        pts.push([ax + ux * s - uy * o, ay + uy * s + ux * o]);
      }
      part(() => {
        chain(pts, 1.6, 1.6, cols.slice(0, 3));
        for (let i = 0; i < pts.length - 1; i++) {
          if (i % 7 < 4) line(pts[i][0] - 0.7, pts[i][1] - 0.7, pts[i + 1][0] - 0.7, pts[i + 1][1] - 0.7, cols[3]);
          if (i % 7 === 1) dot(pts[i][0] - 0.8, pts[i][1] - 0.8, "#ffffff", 2);
        }
      }, "#7a3010");
    }
    wave(-3.5, 3.2, 0, ["#8a0c14", "#d4202a", "#f4503c", "#ffa890"]);
    wave(4.5, 2.6, 2.4, ["#b87c00", "#ffc400", "#ffe23c", "#fffab4"]);
  }

  function scene(f, ph) {
    const dy = Math.round(Math.sin(ph));
    at("dog", 0, dy, dog);
    const s = (f % 24) / 24 * len;
    for (let k = -4; k <= 4; k++) {
      const px = ax + ux * (s + k * 0.8), py = ay + dy + uy * (s + k * 0.8);
      dot(px + uy * 8.3, py - ux * 8.3, "#fff6cf", 2);
      if (Math.abs(k) < 3) dot(px + uy * 7.2, py - ux * 7.2, "#fffdf0", 2);
    }
    steam(20, 26, f, 0, 17);
    steam(58, 40, f, 0.5, 16);
    sparkle(52, 14, f, 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return corn_dog_hi;
},
function(){
const champon_noodles_hi = (() => {
  // 長崎ちゃんぽん　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  function bowl() {
    const china = ["#8d96bd", "#bcc4df", "#dfe5f5", "#f6f8ff", "#ffffff"];
    part(() => {
      ell(36, 46, 30, 19, (x, y, nx) => y < 45 ? 0 : tone(china, nx * 0.9, (y - 52) / 22));
    });
    part(() => poly([[26, 63], [46, 63], [44, 68], [28, 68]], china));
    for (let x = 8; x <= 64; x += 0.3) {
      const y = 53 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 36) / 29) ** 2));
      line(x, y, x, y + 1.2, x < 20 ? "#e0443c" : x > 54 ? "#90161c" : "#c8262c");
      dot(x, y - 1.2, "#e8b040");
      const u = (x + 100) % 6;
      if (u < 3) line(x, y - 3.4, x, y - 2.4, "#3f57a8");
      if (u > 0.9 && u < 2.1) dot(x, y - 4.2, "#6c86cc");
      if (u > 4 && u < 5) dot(x, y - 2.9, "#3f57a8", 2);
    }
    part(() => {
      ell(36, 45, 30.5, 10.5, china);
      ell(36, 45, 27, 8.5, tex(["#d9b97e", "#ecd6a0", "#f7e9c2", "#fdf4da"], grain(0.5, 0.3)));
    });
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * 6.283;
      dot(36 + Math.cos(a) * 28.8, 45 + Math.sin(a) * 9.6, "#3f57a8", i % 2 ? 1 : 2);
    }
    for (let i = 0; i < 22; i++) {
      const x = 12 + (i * 17) % 48, y = 46 + (i * 5) % 7;
      ell(x, y, 0.7 + (i % 3) * 0.25, 0.4, "#f8e096"); dot(x - 0.3, y - 0.3, "#fffdf0");
    }
    const noodle = ["#c98f2a", "#f0c457", "#ffe38e", "#fff4c0"];
    for (let i = 0; i < 5; i++) {
      part(() => chain(bez([12 + i * 2, 44 + i], [24 + i * 7, 56 - i * 2], [44 + i * 4, 46 + i % 3 * 3], 16), 1.5, 1.5, noodle), "#a86a18");
    }
    const cab = ["#5f9a3a", "#97c954", "#c9e784", "#ecf9bd"];
    for (const [cx, cy, rx, ry] of [[26, 40, 11, 8], [45, 39, 12, 8], [35, 34, 11, 9]]) {
      part(() => {
        ell(cx, cy, rx, ry, tex(cab, grain(0.7, 0.22)));
        for (let k = -2; k <= 2; k++) path(bez([cx, cy + ry * 0.7], [cx + k * 2, cy], [cx + k * rx * 0.36, cy - ry * 0.55 + Math.abs(k)]), "#e8f8b8");
      });
    }
    for (let i = 0; i < 11; i++) {
      const x = 22 + (i * 11) % 29, y = 31 + (i * 7) % 13, carrot = i % 2 === 0;
      part(() => chain([[x, y], [x + 4.5, y - 1 + i % 3]], 0.55, 0.45, carrot ? ["#c2521a", "#f47a24", "#ffa850"] : ["#c8c4a4", "#f6f4dc", "#ffffff"]), carrot ? "#8a3410" : "#8a9060");
    }
    const mush = ["#2a1d26", "#4b3440", "#6d5060", "#97748a"];
    part(() => {
      for (const [x, y] of [[31, 30], [50, 43]]) {
        ell(x, y, 3.5, 2.5, mush);
        path(bez([x - 2, y], [x, y - 1.6], [x + 2.2, y + 0.4]), "#b89aa8");
      }
    });
    const ebi = ["#b8391f", "#ea6230", "#ff9455", "#ffd0a0"];
    part(() => {
      chain(bez([49, 40], [50, 22], [36, 27], 18), 4.6, 2.2, tex(ebi, grain(0.8, 0.16)));
      poly([[37, 26], [31, 22], [33, 26.5], [30.5, 28], [33, 29], [31, 33], [37, 29]], ebi);
    });
    for (const p of [[47, 34], [47, 30], [44, 27], [40, 26]]) {
      path(bez([p[0] - 3, p[1] + 0.5], [p[0] - 0.5, p[1] + 0.5], [p[0] + 1, p[1] - 3]), "#fff0dc", 2);
      path(bez([p[0] - 3, p[1] + 1.5], [p[0], p[1] + 1.4], [p[0] + 2, p[1] - 2.2]), "#c84820");
    }
    part(() => chain(bez([16, 41], [13, 24], [28, 30], 18), 4, 3.2, (x, y, nx, ny) => {
      const cut = (x + y + 100) % 3.4 < 0.8 || (x - y + 100) % 3.4 < 0.8;
      return tone(cut ? ["#a890b0", "#cdbfd6", "#ddd0e4"] : ["#d8ccdc", "#f4ecf6", "#ffffff"], nx, ny, cut ? 0 : 0.08);
    }), "#6a4a62");
    for (const [x, y] of [[24, 46], [43, 49]]) {
      part(() => {
        ell(x, y, 6.5, 7, (u, v, nx, ny) => {
          if (v > y + 1) return 0;
          const q = nx * nx + ny * ny;
          return q > 0.55 ? tone(["#d83c6c", "#ff6f96", "#ff9cb8"], nx, ny) : q > 0.45 ? "#ffc4d4" : tone(["#e0d0d4", "#fff4ee", "#ffffff"], nx, ny, 0.1);
        });
        path(bez([x - 4.6, y - 1.5], [x - 4, y - 5], [x - 0.5, y - 6.2]), "#ffd4dc");
        line(x - 6, y + 1.2, x + 6, y + 1.2, "#e8a0b4");
      });
    }
    for (let i = 0; i < 12; i++) {
      const x = 25 + (i * 13) % 24, y = 33 + (i * 5) % 12;
      dot(x, y, "#4c9a2c", 2); dot(x + 0.5, y, "#a0d860");
    }
    path(bez([10, 42], [16, 36], [30, 35.5]), "#ffffff");
  }

  function scene(f, ph) {
    at("bowl", 0, 0, bowl);
    steam(21, 26, f, 0, 17);
    steam(36, 22, f, 0.35, 17);
    steam(52, 27, f, 0.68, 18);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return champon_noodles_hi;
},
function(){
const goya_champuru_hi = (() => {
  // ゴーヤチャンプルー　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  function dish() {
    const clay = ["#8b6a48", "#c4a476", "#e4cc9c", "#f5e6bf"];
    part(() => ell(36, 55, 31, 13, tex(["#5a3422", "#80492c", "#a5653a"], grain(0.6, 0.35))));
    part(() => {
      ell(36, 52, 31, 13, tex(clay, speck(1.4, 0.78, -0.3)));
      ell(36, 52, 24, 9, tex(["#d6bd8c", "#e9d6a8", "#f3e4bc"], grain(0.5, 0.4)));
    });
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * 6.283, x = 36 + Math.cos(a) * 27.5, y = 52 + Math.sin(a) * 11;
      if (i % 2) {
        ell(x, y, 1.9, 1.3, "#2f5c9a"); ell(x, y, 0.8, 0.5, "#8ab0e0");
      } else {
        line(x - 1.6, y, x, y - 1, "#8a4a22"); line(x, y - 1, x + 1.6, y, "#8a4a22"); line(x - 1, y + 1, x + 1, y + 1, "#b87440");
      }
    }
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * 6.283;
      dot(36 + Math.cos(a) * 24.6, 52 + Math.sin(a) * 9.4, "#b8985c");
    }
    const pork = ["#7d3426", "#b05a3e", "#d98a66", "#f4bb98"];
    const egg = ["#c87a08", "#f2ab14", "#ffd63a", "#fff190"];
    const curd = (cx, cy, rx, ry) => part(() => {
      ell(cx, cy, rx, ry, tex(egg, grain(0.55, 0.42)));
      ell(cx - rx * 0.5, cy + ry * 0.3, rx * 0.5, ry * 0.5, tex(egg, grain(0.7, 0.3)));
      ell(cx + rx * 0.5, cy - ry * 0.2, rx * 0.5, ry * 0.55, tex(egg, grain(0.7, 0.3)));
      path(bez([cx - rx * 0.6, cy - 1], [cx - 1, cy + 1], [cx + rx * 0.5, cy - ry * 0.4]), "#e89a10");
    }, "#a85c08");
    function cube(x, y) {
      part(() => {
        poly([[x, y], [x + 6, y - 3], [x + 12, y], [x + 6, y + 3]], tex(["#e8cc88", "#fff3cc", "#fffbe8"], grain(0.9, 0.3)), 1);
        poly([[x, y], [x + 6, y + 3], [x + 6, y + 10], [x, y + 7]], tex(["#d8bc7c", "#f0dca6", "#f8ecc4"], speck(1.5, 0.76, -0.25)), 1);
        poly([[x + 6, y + 3], [x + 12, y], [x + 12, y + 7], [x + 6, y + 10]], tex(["#b09050", "#d3b06c", "#e4c888"], speck(1.5, 0.76, -0.25)), 1);
        line(x + 0.6, y + 0.4, x + 5.6, y + 2.9, "#c4822c", 2);
        line(x + 6.6, y + 2.8, x + 11, y + 0.6, "#e0a448");
        line(x + 6, y + 4, x + 6, y + 9, "#fff6d8");
      });
    }
    function goya(cx, cy, r, ang) {
      part(() => {
        scan(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          const side = dx * Math.cos(ang) + dy * Math.sin(ang);
          const bump = Math.cos(Math.atan2(dy, dx) * 11);
          const R = r + bump * 0.9 + 0.3;
          if (side > 1.5 || d > R || d < r * 0.35) return 0;
          const sun = -(dx + dy) / (r * 1.4);
          if (d > r - 2.2) return flat(["#1f4c18", "#2f6e22", "#4f9a2c", "#7cc040"], 0.42 + sun * 0.42 + bump * 0.16 + (nz(x * 1.3, y * 1.3) - 0.5) * 0.3);
          if (d > r - 3.6) return flat(["#86b840", "#a9dc5c", "#c4ec7c"], 0.55 + sun * 0.3);
          return flat(["#c4e088", "#e2f4a8", "#f4fccc"], 0.6 + sun * 0.3 + (nz(x, y) - 0.5) * 0.5);
        });
        for (const q of [1.9, 3.1, 4.3]) {
          const x = cx + Math.cos(ang + q) * r * 0.5, y = cy + Math.sin(ang + q) * r * 0.5;
          if ((x - cx) * Math.cos(ang) + (y - cy) * Math.sin(ang) < 0.5) { dot(x, y, "#f8ecd0", 2); dot(x + 0.6, y + 0.6, "#c8b890"); }
        }
      });
    }
    function meat(p, a, b) {
      part(() => {
        poly(p, tex(pork, grain(0.8, 0.32)));
        line(a[0], a[1], b[0], b[1], "#ffd9c0", 2);
        line(a[0] + 0.5, a[1] + 2, b[0] - 0.5, b[1] + 2, "#eab098");
        for (let k = 0; k < 4; k++) {
          const x = a[0] + (b[0] - a[0]) * k / 4 + 1;
          line(x, a[1] + (b[1] - a[1]) * k / 4 + 0.8, x + 1.6, a[1] + (b[1] - a[1]) * k / 4 + 3, "#6e2818");
        }
      });
    }
    curd(22, 46, 8, 6);
    curd(49, 47, 9, 6);
    cube(30, 31);
    meat([[13, 46], [23, 40], [28, 46], [18, 52]], [15, 46], [23, 42]);
    goya(25, 39, 9, 1.2);
    goya(47, 38, 9, 2.0);
    cube(14, 44);
    goya(37, 48, 9.5, 1.5);
    curd(36, 39, 7, 5);
    meat([[45, 46], [56, 42], [59, 48], [49, 53]], [47, 46.6], [55, 43.8]);
    cube(20, 49);
    goya(52, 51, 7, 1.0);
    for (let i = 0; i < 26; i++) {
      const x = 16 + (i * 23) % 41, y = 37 + (i * 7) % 20;
      dot(x, y, i % 4 ? "#3a2418" : "#e8342c", i % 3 ? 1 : 2);
    }
  }

  function scene(f, ph) {
    at("dish", 0, 0, dish);
    const flakes = [[24, 34, 0], [35, 29, 1.7], [46, 32, 3.1], [33, 41, 4.4], [50, 40, 5.2]];
    for (const [x, y, o] of flakes) {
      const lift = Math.round(2 + 2 * Math.sin(ph * 2 + o));
      const tw = Math.sin(ph * 3 + o) * 3;
      part(() => {
        const wood = ["#c47a4e", "#e9ac7a", "#ffd9ae"];
        poly([[x - 5, y - lift + tw], [x - 2.5, y - 2 - lift + tw * 0.4], [x - 1, y - 3 - lift], [x + 1.5, y - 1.6 - lift - tw * 0.3], [x + 5, y - 1 - lift - tw], [x + 3, y + 0.6 - lift], [x + 2, y + 2 - lift], [x - 1, y - lift]], tex(wood, streak(-0.2, 0.5, 2.2)), 1.5);
        line(x - 3.5, y - lift + tw / 2, x + 3.5, y - 1 - lift - tw / 2, "#fff0d6");
        line(x - 1, y - 0.6 - lift, x + 0.5, y - 2 - lift, "#d8905c");
        line(x + 1, y - 0.6 - lift, x + 2.5, y + 0.6 - lift - tw * 0.3, "#d8905c");
      }, "#8a4a2c");
    }
    steam(17, 27, f, 0.2, 15);
    steam(56, 25, f, 0.7, 15);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return goya_champuru_hi;
},
function(){
const sata_andagi_hi = (() => {
  // サーターアンダギー　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  function paper() {
    part(() => poly([[4, 54], [36, 40], [68, 53], [37, 69]], tex(["#c7cfe6", "#e9eefb", "#ffffff"], grain(0.9, 0.18)), 2));
    line(8, 55, 37, 66, "#d9605a", 2); line(37, 66, 64, 54, "#d9605a", 2);
    line(11, 55, 37, 64.4, "#eea090"); line(37, 64.4, 61, 54, "#eea090");
    line(36, 41, 20, 49, "#ffffff"); line(37, 66, 37, 68.5, "#c7cfe6");
    for (let i = 0; i < 16; i++) { const x = 14 + (i * 19) % 46; dot(x, 60 + (i % 4) - Math.abs(x - 37) * 0.14, "#e0a448", i % 3 ? 1 : 2); }
  }
  function ball(cx, cy, rx, ry, tilt) {
    const crust = ["#5e2408", "#8c3c0e", "#b85a16", "#d97e24", "#f3a53c"];
    const bumps = grain(0.62, 0.3), pores = speck(1.4, 0.75, -0.22), crisp = speck(1.1, 0.77, 0.18);
    part(() => ell(cx, cy, rx, ry, tex(crust, (x, y) => bumps(x, y) + pores(x, y) + crisp(y, x))));
    const mx = cx + tilt, my = cy - ry * 0.35;
    part(() => {
      poly([[mx - 10, my - 2], [mx - 6, my - 2.6], [mx - 3, my - 2], [mx - 2, my - 8], [mx, my - 4.6], [mx + 2, my - 3], [mx + 7, my - 6], [mx + 4, my], [mx + 10, my + 3], [mx + 5, my + 2.6], [mx + 2, my + 2], [mx + 3, my + 8], [mx, my + 4.4], [mx - 2, my + 3], [mx - 7, my + 6], [mx - 4, my + 1]], tex(["#eaa23a", "#ffc050", "#ffd878", "#ffeaa0"], grain(1.1, 0.38)), 1.6);
    }, "#6a2a06");
    path([[mx - 5.5, my - 0.4], [mx - 2, my + 0.8], [mx + 1, my + 0.2], [mx + 4.5, my + 1.4]], "#a85414", 2);
    path([[mx - 1, my - 4], [mx, my - 1], [mx - 0.4, my + 1], [mx + 1.2, my + 3.6]], "#a85414", 2);
    line(mx - 4, my - 1.2, mx - 1, my - 0.4, "#fff0b8");
    line(mx + 1, my - 1.6, mx + 3, my - 3, "#fff0b8");
    for (let i = 0; i < 24; i++) {
      const x = cx + ((i * 7) % 17 - 8) * rx / 11, y = cy + ((i * 5) % 13 - 3) * ry / 11;
      if (i % 4) { dot(x, y, "#8c3c0e", 2); dot(x, y - 0.6, "#f3a53c"); }
      else { dot(x, y, "#fff2cc", 2); dot(x - 0.4, y - 0.4, "#ffffff"); }
    }
  }

  function scene(f, ph) {
    at("base", 0, 0, () => { paper(); ball(22, 49, 14, 12, -2); ball(50, 49, 14, 12, 2); });
    const hop = Math.max(0, Math.sin(ph * 2));
    const squash = Math.sin(ph * 2) < -0.5 ? 1 : 0;
    at("top" + squash, Math.round(Math.sin(ph) * 2), squash - Math.round(hop * 11), () => ball(36, 31, 14 + squash, 12.5 - squash, 0));
    sparkle(18, 45, f, 0, "#fff6cf");
    sparkle(55, 44, f, 8, "#fff6cf");
    sparkle(43, 56, f, 16, "#fff6cf");
    sparkle(58, 22, f, 12);
    sparkle(13, 26, f, 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return sata_andagi_hi;
},
function(){
const sasa_dango_hi = (() => {
  // 笹団子　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  function bundle() {
    const leaf = ["#1f4f26", "#2f7a32", "#49a23c", "#72c24c", "#aadc6c"];
    const straw = ["#8a6a1e", "#c9a63c", "#f0d670"];
    const veins = streak(1.62, 0.34, 2.6);
    function tie(ax, ay, bx, by, r) {
      part(() => {
        seg(ax, ay, bx, by, r, r, tex(straw, streak(0.1, 0.4, 3)));
        line(ax, ay - 0.4, bx, by - 0.4, "#fff0a8");
      }, "#4a3408");
    }
    function dango(x, y, r, len) {
      const tx = x, bx = x + (x - 36) * 0.25, mx = (tx + bx) / 2, my = y + len / 2;
      line(36, 9, tx, y - 4, "#c9a63c", 2);
      line(37, 9, tx + 1, y - 4, "#8a6a1e");
      part(() => {
        poly([[tx - 1, y - 7], [tx + 2, y - 7], [tx + 2.4, y], [tx - 2.4, y]], leaf, 1.4);
        chain([[tx, y], [mx, my]], 3, r, tex(leaf, veins));
        chain([[mx, my], [bx, y + len]], r, 2, tex(leaf, veins));
        ell(mx, my, r, r * 1.35, tex(leaf, veins));
        path(bez([tx, y], [mx - 4, my - 3], [mx - 2, my + 2]), "#c8ec8a");
        path(bez([mx - 2, my + 2], [mx, my + 8], [bx, y + len - 1]), "#c8ec8a");
        path(bez([tx + 1, y + 1], [mx + 5, my], [bx, y + len - 1]), "#1f4f26", 2);
        path(bez([tx, y - 5], [mx + 1, y + 6], [mx + r * 0.6, my + 4]), "#aadc6c");
        for (const t of [0.22, 0.52, 0.8]) {
          const cx = tx + (bx - tx) * t, cy = y + len * t, w = t < 0.5 ? 3 + (r - 3) * t * 2 : r + (2 - r) * (t - 0.5) * 2;
          tie(cx - w, cy, cx + w, cy + 1, 1);
          line(cx + w - 1, cy + 1.5, cx + w + 1.6, cy + 3.6, "#c9a63c");
        }
      });
    }
    dango(21, 20, 7, 33);
    dango(51, 20, 7, 33);
    dango(36, 16, 7, 30);
    line(36, 9, 39, 31, "#f0d670", 2);
    part(() => {
      for (const [a, b, c] of [[[36, 52], [20, 45], [19, 31]], [[44, 52], [58, 48], [59, 34]]]) {
        chain(bez(a, b, c, 16), 4.5, 1, tex(leaf, streak(1.0, 0.3, 2.4)));
        path(bez(a, b, c, 16), "#c8ec8a");
      }
    });
    part(() => ell(40, 43, 9, 13, tex(["#3b5e1c", "#59812a", "#7ea53c", "#a4c956", "#d6ea8c"], (x, y) => speck(1.2, 0.72, -0.2)(x, y) + grain(0.8, 0.14)(x, y))));
    ell(37, 37, 1.8, 2.8, "#eef7b8");
    ell(36.6, 36, 0.8, 1.2, "#fffff0");
    dot(43, 50, "#d6ea8c", 2); dot(44.5, 47, "#eef7b8");
    part(() => {
      poly([[30, 49], [40, 53], [50, 48], [48.5, 54], [46, 60], [40, 67], [35, 59], [32, 55]], tex(leaf, veins), 2.4);
      line(40, 54, 40, 65.5, "#c8ec8a", 2);
      for (let k = 0; k < 3; k++) { line(40, 57 + k * 3, 35 + k, 54 + k * 3, "#72c24c"); line(40, 57 + k * 3, 46 - k * 1.6, 54 + k * 3, "#72c24c"); }
      tie(32, 54, 49, 54, 1.3);
    });
    part(() => {
      ell(36, 9, 4, 3.5, tex(straw, streak(0.7, 0.6, 2.4)));
      line(32, 8, 26, 4, "#c9a63c", 2);
      line(40, 8, 47, 5, "#c9a63c", 2);
      line(33, 7.4, 29, 5, "#f0d670");
      line(34, 9, 38, 10, "#8a6a1e"); line(34, 7, 38, 8, "#8a6a1e");
    });
  }

  function scene(f, ph) {
    const sway = Math.sin(ph) * 4;
    at("bundle", 0, 0, bundle, "", y => sway * (y - 6) / 60);
    sparkle(43 + sway * 0.73, 38, f, 6, "#f4ffd0");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return sasa_dango_hi;
},
function(){
const pumpkin_pie_hi = (() => {
  // パンプキンパイ　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  const crust = ["#8a4a14", "#bd7422", "#e39f3c", "#f8c566", "#ffe29c"];
  const fill = ["#a8430c", "#d2600f", "#ee8018", "#ff9d2e", "#ffba55"];
  const bake = () => {
    const a = grain(0.75, 0.24), b = speck(1.4, 0.76, -0.18);
    return (x, y) => a(x, y) + b(x, y);
  };
  function pie() {
    part(() => {
      ell(36, 57, 30, 10, tex(crust, bake()));
      for (let i = 0; i < 22; i++) {
        const a = i / 22 * 6.283;
        const x = 36 + Math.cos(a) * 29, y = 52 + Math.sin(a) * 11.5;
        part(() => ell(x, y, 3, 2.6, tex(crust, bake())), "#8a4a14");
        dot(x - 1, y - 1.2, "#fff0c0", 2);
      }
    });
    for (let x = 12; x < 62; x += 5) {
      const y = 62 + (x < 20 || x > 52 ? -2 : 1);
      line(x, y, x + 1, 65 - (x < 20 || x > 52 ? 2 : 0), "#8a4a14", 2);
      line(x + 1, y, x + 1.8, y + 2, "#e39f3c");
    }
    part(() => ell(36, 52, 25, 9, tex(fill, (x, y) => grain(0.4, 0.2)(x, y) + speck(1.6, 0.8, -0.3)(x, y))));
    path(bez([15, 50], [20, 45], [33, 44]), "#ffcc78");
    path(bez([50, 58], [58, 55], [59, 50]), "#c8560c");
    part(() => {
      poly([[36, 52], [23, 63], [32, 66], [42, 66], [50, 62]], tex(["#4e1e08", "#6e3010", "#8a3e14"], grain(1.1, 0.45)), 1.5);
      poly([[36, 52], [27, 60], [45, 60]], tex(["#6e3010", "#8e4416", "#a85820"], grain(1.1, 0.45)), 1);
      line(36, 53, 27, 60, "#b4682c");
    });
  }
  function slice() {
    part(() => {
      poly([[14, 27], [48, 40], [48, 46], [14, 33]], tex(fill.slice(0, 3), grain(0.8, 0.22)), 1);
      poly([[14, 33], [48, 46], [48, 49], [14, 36]], tex(crust.slice(1, 4), grain(1.4, 0.45)), 1);
      poly([[48, 40], [61, 27], [61, 36], [48, 49]], tex(crust.slice(0, 3), bake()), 1.5);
      poly([[14, 27], [33, 21], [61, 27], [48, 40]], tex(fill.slice(2), (x, y) => grain(0.5, 0.28)(x, y) + speck(1.6, 0.79, -0.35)(x, y)), 2);
      line(14.5, 27, 47.5, 39.8, "#ffd488", 2);
      line(15, 27, 33, 21.4, "#ffe0a0");
      line(14, 33, 48, 46, "#8a3608");
    });
    part(() => {
      for (let i = 0; i <= 5; i++) {
        const x = 61 - i * 2.6, y = 27 + i * 2.6;
        part(() => ell(x, y, 3.4, 3, tex(crust, bake())), "#8a4a14");
        dot(x - 1.2, y - 1.4, "#fff0c0", 2);
      }
    });
  }
  function cream(w) {
    const milk = ["#c9b9b0", "#ece0d6", "#fdf7ee", "#ffffff"];
    part(() => {
      part(() => ell(36, 27, 11, 5.5, milk), "#b89c90");
      part(() => ell(36 + w * 0.5, 22, 8, 5, milk), "#b89c90");
      part(() => ell(36 + w, 17, 5, 4, milk), "#b89c90");
      part(() => poly([[33 + w, 15], [39 + w, 15], [39 + w * 2, 8.5]], milk, 1.6), "#b89c90");
      for (let k = -2; k <= 2; k++) {
        path(bez([36 + k * 4.4 - 2, 28 - Math.abs(k) * 0.5], [36 + k * 4 + 1, 27], [36 + w * 0.5 + k * 2.6, 23]), "#d8c4bc");
      }
      for (const k of [-1, 1]) path(bez([36 + w * 0.5 + k * 5 - 1, 23], [36 + w + k * 3, 21], [36 + w + k, 17]), "#d8c4bc");
      path(bez([28, 25], [30, 22.6], [33, 22]), "#ffffff", 2);
    });
    for (const [x, y] of [[32, 25], [40, 24], [36 + w, 16], [44, 28], [29, 28.5], [38 + w, 20]]) { dot(x, y, "#a8601c", 2); dot(x, y - 0.5, "#e0a060"); }
  }

  function scene(f, ph) {
    at("pie", 0, 0, pie);
    const b = Math.round(Math.sin(ph) * 1.5);
    at("slice", 0, b, slice);
    const w = Math.round(Math.sin(ph * 4) * 1.4);
    at("cream" + w, 0, b, () => cream(w));
    steam(13, 22, f, 0, 15);
    steam(58, 20, f, 0.5, 14);
    sparkle(24, 31 + b, f, 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return pumpkin_pie_hi;
},
function(){
const tajine_pot_dish_hi = (() => {
  // タジン鍋料理　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  const teal = ["#0f4a5c", "#17707e", "#23989a", "#4cc2b4", "#a0e8d0"];
  const gold = ["#b86c08", "#e89a12", "#ffc52e", "#ffe47a"];
  function pot() {
    const clay = ["#6e2a18", "#9c4022", "#c4592c", "#e07a3e", "#f6a35e"];
    part(() => ell(36, 57, 30, 11, tex(clay, grain(0.55, 0.22))));
    part(() => {
      ell(36, 53, 30, 9, tex(clay, grain(0.55, 0.22)));
      ell(36, 53, 25, 6.5, tex(["#7e3a10", "#a85414", "#c97420", "#e29434"], grain(0.6, 0.35)));
    });
    for (let i = 0; i < 70; i++) {
      const a = i / 70 * 6.283;
      dot(36 + Math.cos(a) * 27.8, 53 + Math.sin(a) * 7.8, i % 2 ? "#ffc52e" : "#ffe47a");
    }
    for (let x = 12; x <= 60; x += 6) {
      const y = 58 + 5 * Math.sqrt(1 - ((x - 36) / 30) ** 2);
      poly([[x, y - 2.2], [x + 2, y], [x, y + 2.2], [x - 2, y]], "#ffc52e");
      ell(x, y, 0.8, 0.8, "#23989a"); dot(x - 0.3, y - 0.3, "#a0e8d0");
      dot(x + 3, y - 0.2, "#fff0cc", 2);
    }
    const meat = ["#7a3608", "#ac5a12", "#d9861f", "#f6b044", "#ffd986"];
    for (const [x, y, rx, ry] of [[26, 49, 9, 6.5], [46, 48, 10, 7], [36, 46, 9, 7]]) {
      part(() => {
        ell(x, y, rx, ry, tex(meat, (u, v) => grain(0.6, 0.3)(u, v) + speck(1.3, 0.76, -0.25)(u, v)));
        path(bez([x - rx * 0.6, y - 1], [x - 2, y - ry * 0.7], [x + 2, y - ry * 0.55]), "#ffe8a8");
        line(x - 2, y + 1, x + 3, y + 2.6, "#ac5a12");
      });
    }
    part(() => {
      seg(50, 45, 55, 41, 1.6, 2.2, ["#cbb89a", "#f6ecd4", "#ffffff"]);
      ell(56, 40, 2.4, 2, ["#cbb89a", "#f6ecd4", "#ffffff"]);
      dot(56, 40, "#cbb89a", 2);
    });
    for (const [x, y] of [[18, 51], [41, 53]]) {
      part(() => {
        ell(x, y, 7, 5, tex(gold, speck(1.6, 0.74, -0.25)));
        ell(x, y, 5.4, 3.8, "#fff8c4");
        ell(x, y, 4.6, 3.1, tex(["#f2c31e", "#ffdc48", "#ffef90"], grain(1.3, 0.5)));
        for (let a = 0; a < 7; a++) line(x, y, x + Math.cos(a * 0.9) * 4.6, y + Math.sin(a * 0.9) * 3.1, "#fff8c4");
        ell(x, y, 0.8, 0.6, "#fffbe0");
      });
    }
    for (const [x, y] of [[29, 54], [52, 53], [33, 42], [51, 45]]) {
      part(() => {
        ell(x, y, 3.4, 2.8, ["#3a4a10", "#5c741a", "#84a02a", "#c4d866"]);
        ell(x + 1.2, y + 0.2, 1.1, 0.9, "#c84828");
        dot(x - 1.4, y - 1.2, "#eef8b0", 2);
      });
    }
    for (const [x, y] of [[23, 45], [40, 48], [45, 43], [31, 50], [49, 50]]) {
      part(() => { ell(x, y, 1.6, 1, ["#2c6a1c", "#4c9a2c", "#86c850"], 0.5); ell(x + 1.8, y + 0.6, 1.2, 0.8, ["#2c6a1c", "#4c9a2c", "#86c850"], -0.4); }, "#2a4a10");
    }
  }
  function lid(t) {
    const by = 32, ax = 41 + t, ay = 9;
    part(() => {
      const L = bez([14, by], [31, by - 8], [ax - 4, ay + 2], 14);
      const R = bez([ax + 4, ay + 2], [46, by - 12], [60, by - 5], 14);
      poly(L.concat(R, bez([60, by - 5], [40, by + 9], [14, by], 18)), (x, y) => {
        const v = (x - ax) * 0.9 / (y - ay + 8);
        let k = 0.66 - v * 0.55 + (nz(x * 1.4, y * 1.4) - 0.5) * 0.1;
        if (v > -0.62 && v < -0.46) k += 0.4;
        if (v > 0.72) k += 0.2;
        const d = y - ay + (x - 36) * (x - 36) * 0.006 + (x - 36) * 0.12;
        const u = v * 9 + 40;
        if (d > 16 && d < 24) {
          if (d > 18 && d < 22) {
            const dm = Math.abs((u % 2) - 1) * 2 + Math.abs(d - 20) * 0.8;
            return dm < 1.1 ? flat(gold, k) : dm < 1.5 ? "#fff0cc" : flat(teal, k - 0.14);
          }
          return flat(["#c8a878", "#f0dcb0", "#fff0cc"], k);
        }
        if (d > 7 && d < 10) return d > 8 && d < 9 && (u % 1.4) < 0.5 ? "#a83c20" : flat(gold, k);
        if (d > 11.5 && d < 14 && Math.abs((u % 1.6) - 0.8) + Math.abs(d - 12.7) * 0.5 < 0.55) return "#fff0cc";
        return flat(teal, k);
      });
      path(bez([14, by], [40, by + 9], [60, by - 5], 24), "#0f4a5c", 2);
      path(bez([14.5, by - 1], [40, by + 7.6], [59.5, by - 6], 24), "#a0e8d0");
    });
    part(() => {
      ell(ax, ay, 5, 3.5, gold);
      ell(ax, ay - 2.4, 3, 1.6, gold);
      line(ax - 3, ay + 1.4, ax + 3, ay + 1.4, "#b86c08");
      dot(ax - 2.4, ay - 1.4, "#ffffff", 2);
    });
  }

  function scene(f, ph) {
    at("pot", 0, 0, pot);
    const up = Math.round(1.5 + 1.5 * Math.sin(ph));
    const t = Math.round(Math.sin(ph * 2));
    at("lid" + t, 0, -up, () => lid(t));
    steam(14, 41, f, 0, 18);
    steam(56, 38, f, 0.4, 19);
    steam(31, 41, f, 0.75, 9);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return tajine_pot_dish_hi;
},
function(){
const nasi_goreng_hi = (() => {
  // ナシゴレン　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  function back() {
    const china = ["#8d96bd", "#bcc4df", "#dfe5f5", "#f6f8ff", "#ffffff"];
    const cracker = ["#d98c5c", "#f4bd8a", "#ffdcae", "#fff2d6"];
    part(() => ell(36, 53, 32, 15, china));
    ell(36, 52, 26.5, 11.3, "#b8c0dc");
    ell(36, 52.3, 26, 11, "#d5dcf0");
    for (let i = 0; i < 52; i++) {
      const a = i / 52 * 6.283;
      dot(36 + Math.cos(a) * 29, 53 + Math.sin(a) * 13, "#3f57a8", i % 2 ? 1 : 2);
      if (i % 4 === 0) dot(36 + Math.cos(a) * 30.6, 53 + Math.sin(a) * 14, "#6c86cc");
    }
    for (const c of [[15, 36, 9, 8], [57, 35, 9, 8]]) {
      part(() => ell(c[0], c[1], c[2], c[3], tex(cracker, grain(0.5, 0.36))));
      for (let i = 0; i < 12; i++) {
        const x = c[0] + (i * 5) % 11 - 5, y = c[1] + (i * 3) % 9 - 4;
        ell(x, y, 0.9, 0.7, "#e8a470"); ell(x - 0.3, y - 0.3, 0.5, 0.4, "#fff2d6"); dot(x + 0.8, y + 0.5, "#c87848");
      }
    }
    const rice = ["#7a3a10", "#a85c18", "#cf8226", "#eaa63c", "#ffcb68"];
    part(() => {
      ell(36, 46, 23, 15, tex(rice, grain(0.8, 0.3)));
      let n = 0;
      for (let y = 32; y < 60; y += 1.7) {
        for (let x = 14 + (n % 3) * 0.8; x < 59; x += 2.5) {
          n++;
          const jx = x + NT[n] - 0.5, jy = y + NT[n + 500] - 0.5;
          const nx = (jx - 36) / 21.4, ny = (jy - 46) / 13.6;
          if (nx * nx + ny * ny > 1) continue;
          const v = NT[n + 900] * 100, shade = lit(nx * 0.9, ny * 0.9);
          if (v < 6) { ell(jx, jy, 0.9, 0.8, ["#9a1418", "#d8342a", "#ff7050"]); continue; }
          if (v < 14) { ell(jx, jy, 0.9, 0.8, ["#2c6a1c", "#4f9a2c", "#90d050"]); continue; }
          const g = ["#b86c1c", "#e09a34", "#ffc45c", "#ffd98a", "#fff0b8"];
          ell(jx, jy, 0.75, 0.3, flat(g, shade + (v - 55) / 260), (NT[n + 1400] - 0.5) * 2.4);
          dot(jx + 0.6, jy + 0.6, "#8a4612");
        }
      }
    });
    part(() => {
      const white = ["#c9bcc4", "#ece5e8", "#fbf8f6", "#ffffff"];
      ell(35, 34, 16, 8, white);
      ell(25, 37, 7, 5, white); ell(46, 36, 6, 5, white);
      for (let i = 0; i < 30; i++) {
        const a = i / 30 * 6.283;
        dot(35 + Math.cos(a) * (15 + (i % 3) * 0.5), 35 + Math.sin(a) * 7.6, i % 3 ? "#c87820" : "#e8a040", 2);
      }
      ell(29, 38, 1.4, 1, "#e4dce0"); ell(43, 32, 1, 0.8, "#e4dce0");
    }, "#8a4a14");
  }
  function yolk(w) {
    part(() => {
      const x = 35 + w, y = 31 - Math.abs(w) * 0.5, rx = 7.5 + Math.abs(w) * 0.4, ry = 6.5 - Math.abs(w) * 0.4;
      ell(x, y, rx, ry, ["#d2680a", "#f59412", "#ffb81e", "#ffd83a", "#fff08a"]);
      ell(x - 3, y - 2, 1.7, 1.3, "#ffffff", -0.5);
      dot(x - 4, y + 0.6, "#fff8c0", 2);
      path(bez([x + 5, y - 1], [x + 4.6, y + 3.6], [x, y + 4.8]), "#ffcc30");
    }, "#b85a0a");
  }
  function front() {
    for (const c of [[13, 54], [19, 59], [27, 61]]) {
      part(() => {
        ell(c[0], c[1], 6, 4.5, ["#1f5a24", "#2f7a2c", "#48983a", "#68b848"]);
        ell(c[0], c[1] - 0.5, 4.8, 3.4, tex(["#b0d878", "#cdeb98", "#e4f8b8"], grain(1.2, 0.4)));
        ell(c[0], c[1] - 0.5, 2.2, 1.6, "#eaf8c4");
        for (let a = 0; a < 6; a++) {
          const x = c[0] + Math.cos(a * 1.05) * 1.8, y = c[1] - 0.5 + Math.sin(a * 1.05) * 1.2;
          dot(x, y, "#8fc45a", 2); dot(x, y - 0.4, "#fffff0");
        }
      });
    }
    for (const t of [[52, 57], [59, 52]]) {
      part(() => {
        poly([[t[0] - 8, t[1] - 2], [t[0] - 2, t[1] - 5.6], [t[0] + 5, t[1] - 7], [t[0] + 5, t[1] - 1], [t[0] + 3, t[1] + 2], [t[0], t[1] + 4], [t[0] - 5, t[1] + 3]], ["#9a1418", "#cf2a24", "#f04a34", "#ff8060"], 2.6);
        poly([[t[0] - 5, t[1] - 1.6], [t[0] + 3.4, t[1] - 5], [t[0] + 3.4, t[1] - 1], [t[0], t[1] + 1.6], [t[0] - 3.6, t[1] + 1]], ["#d83c30", "#f8705c", "#ffa088"], 1);
        line(t[0] - 7, t[1] - 2.4, t[0] + 4, t[1] - 6.2, "#ffd0a8");
        for (const [dx, dy] of [[-2, -0.6], [0.6, -1.8], [2, -3.4], [-0.6, 0.6]]) { dot(t[0] + dx, t[1] + dy, "#ffe08a", 2); dot(t[0] + dx - 0.4, t[1] + dy - 0.4, "#fff8d8"); }
      });
    }
  }

  function scene(f, ph) {
    at("back", 0, 0, back);
    const w = Math.round(Math.sin(ph * 4) * 1.3);
    at("yolk" + w, 0, 0, () => yolk(w));
    at("front", 0, 0, front);
    steam(26, 25, f, 0, 16);
    steam(48, 24, f, 0.5, 16);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return nasi_goreng_hi;
},
function(){
const raclette_cheese_hi = (() => {
  // ラクレット　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  const cheese = ["#c97e08", "#eaa411", "#ffc928", "#ffe25c", "#fff3a4"];
  function plate() {
    const china = ["#3c466e", "#586494", "#7986b6", "#a4b0d8"];
    const potato = ["#8a5a1c", "#bb8630", "#e2b14c", "#f9d578", "#ffeaa4"];
    part(() => ell(37, 59, 31, 9, china));
    ell(37, 58, 26, 6, "#4a5684");
    ell(37, 58.6, 25, 5.4, "#586494");
    path(bez([9, 60], [20, 69], [42, 67.6]), "#c4d0f0");
    for (const [x, y, rx, ry] of [[50, 57, 11, 8], [28, 60, 10, 7], [61, 55, 6, 6]]) {
      part(() => {
        ell(x, y, rx, ry, tex(potato, (u, v) => grain(0.6, 0.22)(u, v) + speck(1.4, 0.77, -0.3)(u, v)));
        path(bez([x - rx * 0.6, y - 1], [x - 1, y - ry * 0.85], [x + rx * 0.4, y - ry * 0.55]), "#fff4c4");
      });
    }
    for (const [x, y] of [[47, 55], [54, 59], [25, 62], [61, 53], [31, 57], [44, 61]]) { dot(x, y, "#8a5a1c", 2); dot(x, y + 0.6, "#ffeaa4"); }
    part(() => {
      ell(14, 59, 4, 6, tex(["#2f5a1a", "#4a8226", "#76ae38", "#b0d860"], speck(1.2, 0.68, 0.22)));
      line(14, 53, 16, 50, "#76ae38", 2);
    });
    part(() => {
      const top = bez([4, 20], [9, -2], [40, 6], 18);
      poly(top.concat([[51, 27], [15, 41]]), tex(["#6a3410", "#96521a", "#c07a28", "#e0a448"], (x, y) => grain(0.7, 0.3)(x, y) + speck(1.7, 0.78, 0.2)(x, y)));
    });
    path(bez([6, 18], [11, 2], [37, 7], 20), "#f4c468");
    part(() => poly([[6, 21], [39, 8], [49, 26], [15, 39]], tex(["#eaa411", "#ffc928", "#ffe25c", "#fff3a4"], grain(0.35, 0.3)), 2));
    for (const h of [[17, 25, 2.5], [29, 17, 2], [34, 27, 3], [22, 32, 1.6], [39, 20, 1.2], [27, 31, 0.9], [13, 30, 1]]) {
      ell(h[0], h[1], h[2], h[2] * 0.8, "#d98e0a");
      ell(h[0] + 0.5, h[1] + 0.5, h[2] - 0.7, h[2] * 0.8 - 0.7, ["#c97e08", "#eaa411", "#f8c020"]);
      path(bez([h[0] - h[2] * 0.6, h[1] + h[2]], [h[0] + h[2], h[1] + h[2]], [h[0] + h[2] + 0.4, h[1] - h[2] * 0.2]), "#fff3a4");
    }
    line(8, 22, 37, 10.6, "#fff9cc", 2);
    line(39, 9.5, 48.4, 26, "#ffe25c");
  }

  function scene(f, ph) {
    at("plate", 0, 0, plate);
    const s = Math.sin(ph);
    part(() => {
      poly([[14, 38], [49, 24], [52, 32], [50, 37], [47, 33], [40, 36], [33, 40], [31, 45 + s * 2], [28, 40], [22, 42], [18, 47 + Math.sin(ph + 2) * 2], [15, 43]], (x, y, nx, ny) => {
        const d = y - (38 - (x - 14) * 0.4);
        return flat(cheese, (d < 3 ? 0.86 : d < 4 ? 0.74 : 0.62) - nx * 0.25 - ny * 0.3);
      }, 2);
      ell(31, 45 + s * 2, 1.6, 2, cheese);
      ell(18, 47 + Math.sin(ph + 2) * 2, 1.5, 1.9, cheese);
      chain([[46, 27], [50, 36], [48 + s, 44], [49, 54]], 5.5, 3.5 - s * 0.8, cheese);
      ell(49, 52, 10 + s, 4.5, cheese);
      chain([[42, 53], [39, 57 + s]], 2.5, 2, cheese);
      chain([[58, 53], [59, 57 - s]], 2.5, 1.8, cheese);
      path([[45, 29], [47.6, 36], [46 + s, 44], [46.6, 50]], "#fff3a4", 2);
      path([[50.6, 34], [50.4 + s, 45], [52, 50]], "#eaa411");
      path(bez([40, 53], [44, 49], [50, 49.6]), "#fff3a4");
      line(15, 38, 48, 24.6, "#fff9cc");
    }, "#a85c04");
    for (let k = 0; k < 2; k++) {
      const t = ((f % 24) / 24 + k * 0.5) % 1;
      const y = 29 + t * 22, x = 46 + Math.min(1, t * 2.5) * 3;
      line(x, y, x, y + 3, "#fff9cc", 2);
      dot(x, y + 4, "#ffffff", 2);
    }
    ell(46, 50, 2.5, 1, "#fff9cc");
    dot(30, 44 + s * 2, "#ffffff", 2);
    steam(62, 42, f, 0, 17);
    steam(10, 53, f, 0.5, 8);
    sparkle(26, 14, f, 2, "#ffffff");
    sparkle(55, 51, f, 14, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return raclette_cheese_hi;
},
function(){
const croquembouche_hi = (() => {
  // クロカンブッシュ　12fps・48コマ
  // 座標は16bit版と同じ設計座標（72マス）。それを164pxで画素ごとに描き直す
  const S = 164, Z = 2.1, O = 2.2, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const PX = x => (x + 2.5) * Z + O;
  const DX = p => (p + 0.5 - O) / Z - 2.5;
  const pool = [], cache = {}, later = [], hexes = {}, ramps = {};
  let T = fb, depth = 0, free = false, qx = 0, qy = 0;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = pack(n >> 16, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(u + (((b >> 16) & 255) - u) * t));
  }
  // 輪郭色：隣の色を暗くして紫に寄せる
  function ink(c, k) {
    return pack((c & 255) * k + 18 | 0, ((c >> 8) & 255) * k * 0.85 + 8 | 0, ((c >> 16) & 255) * k + 26 | 0);
  }
  // 暗→明の色並びを、暗部と照りを足した多段階の階調にする
  function ramp(stops) {
    if (stops.ready) return stops.ready;
    const key = stops.join();
    let r = ramps[key];
    if (!r) {
      const src = stops.map(hex);
      src.unshift(mix(src[0], hex("#2c0c36"), 0.3));
      src.push(mix(src[src.length - 1], hex("#ffffff"), 0.4));
      const n = (src.length - 1) * 2 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const f = i / 2, k = Math.min(src.length - 2, f | 0);
        r[i] = mix(src[k], src[k + 1], f - k);
      }
      ramps[key] = r;
    }
    return (stops.ready = r);
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v) {
    const k = Math.floor(v * (r.length - 1) + (bayer[((qy & 3) << 2) | (qx & 3)] / 16 - 0.47) * 0.8 + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 光は左上。右下の縁には照り返し
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.17;
    if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.16;
    return v;
  }
  const tone = (stops, nx, ny, dv = 0) => pick(ramp(stops), lit(nx, ny) + dv);
  const flat = (stops, v) => pick(ramp(stops), v);

  // 質感用のなめらかな乱数
  const NT = new Float32Array(4096);
  for (let i = 0, s = 9173; i < 4096; i++) { s = (s * 16807) % 2147483647; NT[i] = s / 2147483647; }
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = NT[(xi & 63) | ((yi & 63) << 6)], b = NT[((xi + 1) & 63) | ((yi & 63) << 6)];
    const c = NT[(xi & 63) | (((yi + 1) & 63) << 6)], d = NT[((xi + 1) & 63) | (((yi + 1) & 63) << 6)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const tex = (r, t) => ({ r, t });
  // むら・粒・筋
  const grain = (f, a) => (x, y) => (nz(x * f, y * f) - 0.5) * a + (nz(x * f * 2.7 + 9, y * f * 2.7 + 5) - 0.5) * a * 0.6;
  const speck = (f, th, a) => (x, y) => (nz(x * f + 3, y * f + 7) > th ? a : 0);
  const streak = (ang, a, f = 1.6) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (nz((x * c + y * s) * 0.28, (y * c - x * s) * f) - 0.5) * a;
  };

  function shader(col) {
    if (typeof col === "string") { const c = hex(col); return () => c; }
    if (typeof col === "number") return () => col;
    if (typeof col === "function") {
      return (x, y, nx, ny, t) => {
        const v = col(x, y, nx, ny, t);
        return typeof v === "string" ? hex(v) : v;
      };
    }
    const t = col.t, r = ramp(col.r || col);
    return t ? (x, y, nx, ny) => pick(r, lit(nx, ny) + t(x, y)) : (x, y, nx, ny) => pick(r, lit(nx, ny));
  }
  function grow(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function plot(x, y, c) {
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) { T[y * S + x] = c; grow(x, y); }
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0)) - 1), xb = Math.min(S - 3, Math.ceil(PX(x1)) + 1);
    const ya = Math.max(2, Math.floor(PX(y0)) - 1), yb = Math.min(S - 3, Math.ceil(PX(y1)) + 1);
    for (let y = ya; y <= yb; y++) {
      const dy = DX(y);
      for (let x = xa; x <= xb; x++) {
        qx = x; qy = y;
        const c = fn(DX(x), dy);
        if (c) { T[y * S + x] = c; grow(x, y); }
      }
    }
  }
  function ell(cx, cy, rx, ry, col, ang = 0) {
    const sh = shader(col), a = rx + 0.4, b = Math.max(0.3, ry + 0.4), m = Math.max(a, b);
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(cx - (ang ? m : a), cy - (ang ? m : b), cx + (ang ? m : a), cy + (ang ? m : b), (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
      if (u * u + v * v > 1) return 0;
      return sh(x, y, u * c - v * s, u * s + v * c);
    });
  }
  // 多角形。縁を丸めた面取りで立体にする
  function poly(p, col, bevel = 3) {
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    const solid = typeof col === "string";
    const fn = typeof col === "function" ? shader(col) : null;
    const c0 = solid ? hex(col) : 0;
    const r = solid || fn ? null : ramp(col.r || col), t = col.t;
    scan(a, b, e, h, (x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        if (!solid) {
          const dx = xj - xi, dy = yj - yi;
          let k = ((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const px = xi + dx * k - x, py = yi + dy * k - y, d = px * px + py * py;
          if (d < best) { best = d; ox = px; oy = py; }
        }
      }
      if (!inside) return 0;
      if (solid) return c0;
      const d = Math.sqrt(best) || 0.01, k = Math.max(0, 1 - d / bevel);
      const nx = (ox / d) * k * 0.85, ny = (oy / d) * k * 0.85;
      if (fn) return fn(x, y, nx, ny);
      const g = ((x - a) / (e - a + 1) + (y - b) / (h - b + 1)) / 2;
      return pick(r, 0.66 - (g - 0.5) * 0.5 + (-0.45 * nx - 0.55 * ny) * 0.5 + (t ? t(x, y) : 0));
    });
  }
  // 太さが変わる丸い線（折れ線をまとめて一本の筒にする）
  function chain(p, r0, r1, col) {
    const sh = shader(col), n = p.length - 1, R = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, h = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); h = Math.max(h, q[1]); }
    scan(a - R, b - R, e + R, h + R, (x, y) => {
      let best = 1, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        let k = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ox = x - x0 - k * dx, oy = y - y0 - k * dy, tt = (i + k) / n;
        const r = r0 + (r1 - r0) * tt + 0.4, d = (ox * ox + oy * oy) / (r * r);
        if (d <= best) { best = d; nx = ox / r; ny = oy / r; bt = tt; }
      }
      return nx || ny || best < 1 ? sh(x, y, nx, ny, bt) : 0;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, col) => chain([[x0, y0], [x1, y1]], r0, r1, col);
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // w は画素単位の太さ
  function line(x0, y0, x1, y1, col, w = 1) {
    const c = hex(col), ax = PX(x0), ay = PX(y0), dx = PX(x1) - ax, dy = PX(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, c);
    }
  }
  function path(p, col, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], col, w);
  }
  function dot(x, y, col, w = 1) {
    const c = hex(col), px = Math.floor(PX(x) - (w - 1) / 2), py = Math.floor(PX(y) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(px + k, py + j, c);
  }

  // 部品ごとに重ね、下の絵との境目に色つきの輪郭を引く
  function part(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1];
    const buf = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; T = buf; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    depth--; T = base;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    if (x1 < 0) return;
    const oc = ol ? hex(ol) : 0;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x, c = buf[i];
        if (c) { T[i] = c; grow(x, y); }
        else if (ol !== false && (free || T[i])) {
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { T[i] = oc || ink(n, 0.36); grow(x, y); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
  }
  // 動かない部品・形を変えずに動く部品は一度だけ描いて使い回す
  function make(fn, ol) {
    const base = T, box = [bx0, by0, bx1, by1], was = free;
    const d = new Uint32Array(S * S), m = new Uint8Array(S * S);
    T = d; free = false; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    T = base; free = was;
    const bb = [bx0 - 1, by0 - 1, bx1 + 1, by1 + 1], list = [];
    bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    const oc = ol ? hex(ol) : 0, src = d.slice();
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (src[i]) { m[i] = 1; list.push(i); continue; }
        if (ol === false) continue;
        const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
        if (n) { d[i] = oc || ink(n, 0.36); m[i] = 2; list.push(i); }
      }
    }
    return { d, m, bb, list: Int32Array.from(list) };
  }
  function stamp(L, x, y, i) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const j = y * S + x;
    if (L.m[i] === 1 || free || T[j]) { T[j] = L.d[i]; grow(x, y); }
  }
  // tx,ty は設計座標の移動量。shift を渡すと行ごとに横へずらす
  function at(id, tx, ty, fn, ol, shift) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const ox = Math.round(tx * Z), oy = Math.round(ty * Z);
    let last = -1, sx = ox;
    for (let k = 0; k < L.list.length; k++) {
      const i = L.list[k], y = (i / S) | 0;
      if (shift && y !== last) { last = y; sx = ox + Math.round(shift(DX(y)) * Z); }
      stamp(L, (i % S) + sx, y + oy, i);
    }
  }
  // (cx,cy) を支点に回して置く
  function rot(id, ang, cx, cy, tx, ty, fn, ol) {
    const L = cache[id] || (cache[id] = make(fn, ol));
    const px = PX(cx), py = PX(cy), ox = tx * Z, oy = ty * Z, c = Math.cos(ang), s = Math.sin(ang), bb = L.bb;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? bb[2] + 1 : bb[0]) - px, v = (k & 2 ? bb[3] + 1 : bb[1]) - py;
      const x = px + ox + u * c - v * s, y = py + oy + u * s + v * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const sx = Math.floor(px + u * c + v * s), sy = Math.floor(py - u * s + v * c);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const i = sy * S + sx;
        if (L.m[i]) stamp(L, x, y, i);
      }
    }
  }
  const post = (fn, ol) => later.push([fn, ol]);
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const puff = ["#c3cde6", "#dbe3f6", "#eef2fd", "#ffffff"];
    post(() => {
      ell(sx, sy, r, r, puff);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, puff);
      ell(sx - r * 0.75, sy + r * 0.55, r * 0.4, r * 0.4, puff);
    }, "#9aa4c6");
  }
  function sparkle(x, y, f, off, col = "#ffe680") {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [0.8, 1.4, 2.2, 3, 3.4, 2.8, 2, 1.4, 0.8][t];
    post(() => {
      line(x - r, y, x + r, y, col); line(x, y - r, x, y + r, col);
      line(x - r * 0.5, y, x + r * 0.5, y, "#ffffff", 2); line(x, y - r * 0.5, x, y + r * 0.5, "#ffffff", 2);
      if (r > 2) for (const d of [-1, 1]) { dot(x + d, y + d, col); dot(x + d, y - d, col); }
    }, false);
  }
  // 大きめの瞳（黒目・虹彩・二つの光）
  function orb(x, y, rx, ry, iris) {
    ell(x, y, rx, ry, "#1c1020");
    if (iris) {
      ell(x, y, rx - 0.7, ry - 0.7, iris);
      ell(x, y + 0.1, rx * 0.42, ry * 0.55, "#150a18");
    }
    dot(x - rx * 0.4, y - ry * 0.4, "#ffffff", 2);
    dot(x + rx * 0.4, y + ry * 0.4, "#e8e4ff");
  }

  const rim = [];
  function compose() {
    rim.length = 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fb[i]) continue;
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) rim.push(i, ink(n, 0.2));
      }
    }
    for (let k = 0; k < rim.length; k += 2) fb[rim[k]] = rim[k + 1] >>> 0;
    free = true;
    for (const [fn, ol] of later) part(fn, ol);
    free = false;
    out.set(fb);
    ctx.putImageData(img, 0, 0);
  }

  function tower() {
    const puff = ["#8a4410", "#bd6e1a", "#e59a2e", "#fbc24e", "#ffe394"];
    part(() => ell(36, 64, 27, 4.5, ["#6a7098", "#9ca4c8", "#d0d6ee", "#ffffff"]));
    line(14, 65.6, 58, 65.6, "#ffc52e");
    const rows = [[7, 58], [6, 51], [5, 44], [4, 37], [3, 30], [2, 23], [1, 16]];
    let n = 0;
    for (const [count, y] of rows) {
      for (let i = 0; i < count; i++) {
        const x = 36 + (i - (count - 1) / 2) * 7.2;
        const side = (x - 36) / 40;
        n++;
        part(() => {
          const rough = grain(0.9, 0.2);
          ell(x, y, 4.8, 4.6, tex(puff, (u, v) => rough(u, v) - side * 0.35));
          ell(x - 0.5, y - 2.5, 3, 1.5, ["#8a3a08", "#b45c10", "#d07c1c"]);
          path(bez([x - 2.8, y - 2.4], [x - 1, y - 4.4], [x + 1.4, y - 3.4]), "#ffd77a");
          dot(x - 1.8, y - 3.1, "#ffffff", 2);
          path(n % 2 ? [[x - 2.4, y + 0.4], [x - 0.6, y + 1.4], [x + 1.8, y + 0.6]] : [[x - 1, y + 2], [x + 1, y + 0.6], [x + 3, y + 1]], "#a85a12");
          dot(x - 2.6, y - 0.4, "#fff0b8", 2);
        }, "#5a2408");
      }
    }
  }
  function flowers() {
    const bloom = (x, y, c, d) => {
      part(() => {
        for (let a = 0; a < 5; a++) {
          const q = a * 1.2566 - 1.57;
          part(() => ell(x + Math.cos(q) * 2.6, y + Math.sin(q) * 2.6, 2.3, 2, c, q), "#a84870");
          line(x + Math.cos(q) * 1.4, y + Math.sin(q) * 1.4, x + Math.cos(q) * 3.2, y + Math.sin(q) * 3.2, c[0]);
        }
        ell(x, y, 1.6, 1.6, ["#b87000", d, "#fff0a0"]);
        for (let a = 0; a < 5; a++) dot(x + Math.cos(a * 1.26) * 0.9, y + Math.sin(a * 1.26) * 0.9, "#8a4a10");
        dot(x - 0.6, y - 0.6, "#ffffff");
      }, "#8a2a50");
    };
    const pink = ["#d8427c", "#ff79a8", "#ffb4cc"], white = ["#d0c4dc", "#f6f0fa", "#ffffff"];
    part(() => {
      for (const [a, b, c] of [[[13, 60], [11, 54], [7, 54]], [[60, 61], [64, 62], [66, 56]]]) {
        chain(bez(a, b, c), 2.4, 0.6, ["#2f6a28", "#56a03a", "#a0d860"]);
        path(bez(a, b, c), "#c8ec90");
      }
    });
    bloom(14, 60, pink, "#ffd23a");
    bloom(58, 61, white, "#ffb61e");
    bloom(46, 47, pink, "#ffd23a");
    bloom(26, 37, white, "#ffb61e");
    bloom(42, 24, pink, "#ffd23a");
    bloom(36, 8, white, "#ffb61e");
  }

  function scene(f, ph) {
    at("tower", 0, 0, tower);
    const threads = [[[12, 58], [30, 68], [59, 51]], [[15, 50], [40, 56], [52, 36]], [[20, 42], [34, 46], [50, 29]], [[25, 29], [40, 34], [41, 18]], [[55, 58], [30, 36], [30, 17]], [[24, 62], [56, 46], [36, 8]]];
    threads.forEach((t, k) => {
      const p = bez(t[0], t[1], t[2], 56);
      for (let i = 0; i < p.length - 1; i++) {
        const u = (i / 4 + k * 3 - Math.floor(f / 2) + 24) % 8;
        line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], u < 2 ? "#fffbe0" : u < 3 ? "#ffec80" : "#ffd23a");
        if (u < 1 && i % 4 === 0) dot(p[i][0], p[i][1], "#ffffff", 2);
      }
    });
    at("flowers", 0, 0, flowers);
    sparkle(19, 45, f, 0);
    sparkle(56, 38, f, 8);
    sparkle(24, 17, f, 16);
    sparkle(48, 14, f, 5);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    later.length = 0;
    scene(f, f * Math.PI * 2 / N);
    compose();
    return canvas;
  };
})();
return croquembouche_hi;
}
]);
