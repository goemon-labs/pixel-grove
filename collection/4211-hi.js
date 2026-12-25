window.pixelBatch("4211-hi",[
function(){
const nightjar_bird_hi = (() => {
  // ヨタカ　12fps・48コマ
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

  const feather = ["#33241f", "#574034", "#7d604a", "#a5876a", "#cfb490", "#eddcb8"];
  const K = "#251728";
  // 樹皮のようなまだら模様
  const bark = (shift = 0) => (x, y, nx, ny) => {
    const a = nz(x * 0.55, y * 1.3), b = nz(x * 1.3 + 20, y * 1.6 + 11);
    let v = lit(nx, ny) + shift + (a - 0.5) * 0.55 + (b > 0.72 ? 0.2 : b < 0.28 ? -0.26 : 0);
    const wave = Math.sin((y + Math.sin(x * 0.5) * 1.6) * 2.2);
    if (wave > 0.75 && a > 0.45) v -= 0.22;
    return flat(feather.slice(0, 5), v);
  };
  const quill = (x0, y0, x1, y1, c, d) => { line(x0, y0, x1, y1, c); line(x0, y0 + 0.7, x1, y1 + 0.7, d); };
  function perch() {
    const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
    part(() => {
      seg(8, 62, 64, 53, 4.5, 3.8, tex(wood, streak(-0.16, 0.55, 2)));
      seg(19, 61, 13, 68, 2.5, 1.5, tex(wood, streak(2.2, 0.5, 2)));
      for (let x = 8; x < 62; x += 7) {
        path([[x, 62 - (x - 5) * 0.15], [x + 2, 61.4 - (x - 5) * 0.15], [x + 4, 62 - (x - 5) * 0.15]], "#3a2418");
        line(x + 2, 59.4 - (x - 5) * 0.14, x + 5, 59 - (x - 5) * 0.14, "#d0a268");
      }
      ell(56, 55, 1.8, 1.4, "#3a2418"); ell(56, 55, 0.9, 0.7, "#845630");
    });
    part(() => {
      ell(10, 67, 4, 2.2, ["#2f5a22", "#4e8a32", "#88bc52"], -0.3);
      line(7, 68, 13, 66, "#c8ec90");
    });
    part(() => {
      poly([[5, 59], [20, 41], [29, 52], [11, 62]], (x, y) => {
        const u = (x * 0.8 - y * 0.6 + 60) % 3.2, w = (x + y * 2) % 7;
        return flat(feather.slice(0, 5), u < 0.6 ? 0.12 : w < 2 ? 0.28 : nz(x, y) > 0.68 ? 0.85 : 0.52);
      }, 2);
      for (let k = 0; k < 4; k++) quill(7 + k * 1.5, 58 - k * 1.5, 20 + k * 2, 44 + k * 2.6, "#cfb490", "#33241f");
    });
  }
  function body(br) {
    part(() => {
      ell(33, 46 - br, 23, 12 + br, bark(0));
      for (let i = 0; i < 26; i++) {
        const x = 16 + (i * 11) % 36, y = 39 + (i * 7) % 15;
        line(x, y, x + 2.2, y - 0.8, i % 3 ? "#33241f" : "#eddcb8");
        dot(x + 0.6, y + 0.8, i % 3 ? "#cfb490" : "#574034");
      }
    });
    part(() => {
      poly([[20, 41 - br], [36, 37 - br], [47, 46], [38, 55], [13, 57], [4, 60]], bark(-0.14), 2.5);
      for (let k = 0; k < 4; k++) quill(14 + k * 7, 55 - k * 2, 27 + k * 6, 45 + k, k % 2 ? "#eddcb8" : "#a5876a", "#33241f");
      for (let k = 0; k < 6; k++) path(bez([17 + k * 4.4, 44 - br + k * 0.2], [20 + k * 4.4, 47], [23 + k * 4.4, 43 - br]), "#eddcb8");
    });
  }
  function head() {
    part(() => {
      ell(49, 36, 16, 14, bark(0.1));
      for (let i = 0; i < 18; i++) {
        const x = 38 + (i * 7) % 19, y = 25 + (i * 5) % 11;
        line(x, y, x - 1.6, y + 1.2, i % 3 ? "#33241f" : "#eddcb8");
      }
    });
    for (let x = 37; x < 56; x += 2) { line(x, 25 + (x % 6 === 1 ? 1 : 0), x - 0.8, 28, "#33241f", 2); dot(x + 0.8, 25, "#cfb490"); }
    part(() => {
      poly([[35, 27], [33, 19], [37, 22], [41, 24]], tex(feather.slice(1, 5), streak(1.2, 0.5, 3)), 1.5);
      line(34, 20, 37.5, 25, "#eddcb8");
    });
    path(bez([39, 45], [50, 48], [59, 47]), "#eddcb8", 2); path(bez([40, 46], [48, 50], [56, 48]), "#cfb490");
    for (let k = 0; k < 6; k++) line(41 + k * 2.8, 46.5, 40 + k * 2.8, 49, "#eddcb8");
  }

  function scene(f, ph) {
    at("perch", 0, 0, perch);
    const br = Math.round(Math.sin(ph * 2) * 0.6 + 0.4);
    at("body" + br, 0, 0, () => body(br));
    at("head", 0, 0, head);
    const open = Math.max(0, Math.min(1, (f - 6) / 3, (42 - f) / 3));
    const m = Math.max(0, Math.min(1, (f - 16) / 5, (36 - f) / 5));
    if (open < 0.3) {
      path(bez([45, 32], [51, 37.5], [56, 32]), K, 2);
      path(bez([46, 31], [50, 29], [54, 30]), "#eddcb8");
      for (let k = 0; k < 3; k++) line(48 + k * 3, 35, 47.4 + k * 3, 36.6, K);
    } else {
      const ry = 6 * open;
      ell(50, 32, 6.6, ry + 0.9, K);
      ell(50, 32, 5.6, ry - 0.1, ["#c86c00", "#f09400", "#ffb21e", "#ffd858"]);
      ell(50.5, 32, 3.2, Math.max(1, ry - 2), "#1c1020");
      if (open > 0.7) { ell(48.4, 29.8, 1.2, 1.2, "#ffffff"); dot(52.4, 34.2, "#ffffff", 2); }
      path(bez([43.6, 32], [50, 29.6 - ry], [56.6, 31.6]), "#eddcb8");
    }
    const up = m * 6, dn = m * 8;
    if (m > 0) {
      part(() => {
        poly([[45, 41], [67, 39 - up], [64, 41 + dn], [52, 44 + dn * 0.5]], ["#4e0c1c", "#7a1c30", "#9c2c40"]);
        poly([[50, 42], [62, 40 - up * 0.4], [62, 40 + dn * 0.7], [54, 43 + dn * 0.4]], ["#d8506c", "#ff7a8a", "#ffaab4"], 2);
        line(52, 42.4 + dn * 0.15, 61, 40.4 + dn * 0.3, "#c0405c");
      });
    }
    part(() => {
      poly([[53, 37], [62, 35 - up], [69, 38 - up], [68, 41 - up], [62, 40 - up * 0.8], [46, 42]], ["#3a2a24", "#6a5040", "#a08468", "#c4a888"], 1.8);
      line(55, 37, 66, 37 - up, "#d8c0a0");
      dot(62, 37 - up, K, 2);
    });
    if (m > 0) part(() => poly([[45, 41], [52, 44 + dn * 0.6], [66, 40 + dn], [58, 45 + dn], [48, 45 + dn * 0.4]], ["#574034", "#a5876a", "#cfb490"], 1.8));
    else path(bez([46, 42], [56, 42.6], [66, 40]), K, 2);
    path(bez([55, 36], [59, 31], [65, 29]), "#33241f"); path(bez([58, 37], [62, 33], [67, 33]), "#33241f");
    part(() => {
      for (const [x0, x1, y1] of [[30, 30, 60], [42, 43, 58]]) {
        seg(x0, 56, x1, y1, 1.2, 1.2, ["#b07458", "#d99a7a", "#f4c4a8"]);
        for (const k of [-2, 0, 2]) { line(x1, y1, x1 + k, y1 + 2, "#d99a7a", 2); dot(x1 + k, y1 + 2.4, "#3a2418"); }
      }
    }, "#5c2a20");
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
return nightjar_bird_hi;
},
function(){
const serval_cat_hi = (() => {
  // サーバル　12fps・48コマ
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

  const fur = ["#8a4c14", "#bd7822", "#e6a438", "#f9c65a", "#ffe192"];
  const cream = ["#c9a67c", "#e8cfa6", "#fdeccb", "#fff8e8"];
  const spot = "#2e1a14";
  const coat = tex(fur, streak(1.45, 0.42, 2.4));
  const soft = tex(cream, streak(1.5, 0.34, 2.6));
  const spots = (list, rx = 1.6, ry = 1.3) => list.forEach(p => {
    ell(p[0], p[1], rx, ry, spot, ((p[0] * 7 + p[1]) % 5) * 0.2 - 0.4);
    dot(p[0] - rx * 0.4, p[1] - ry * 0.5, "#6a3a1c");
  });
  function tail(tip) {
    part(() => {
      chain([[47, 62], [58, 64], [64, 57]], 3.8, 3.2, coat);
      chain([[64, 57], [66, 48], tip], 3.2, 2.6, coat);
    });
    spots([[55, 63], [63, 59], [65, 51]], 1.3, 2);
    ell(tip[0], tip[1], 2.6, 3.2, spot);
    dot(tip[0] - 1, tip[1] - 1.4, "#6a3a1c", 2);
  }
  function body() {
    part(() => ell(45, 54, 14, 12, coat));
    spots([[46, 46], [52, 50], [55, 56], [48, 54], [42, 50], [50, 60]]);
    spots([[50, 44], [56, 51], [44, 58]], 0.8, 0.7);
    part(() => {
      ell(51, 65, 7, 3, soft);
      for (const x of [49, 52, 55]) line(x, 65.6, x, 67.6, "#c9a67c");
    });
    part(() => ell(33, 46, 13, 15, coat));
    ell(31, 45, 6, 10, soft);
    ell(31, 41, 4, 5, tex(["#fdeccb", "#fff8e8", "#ffffff"], streak(1.5, 0.5, 2.6)));
    spots([[23, 44], [25, 51], [40, 42], [42, 49], [38, 55], [22, 37], [39, 36]]);
    spots([[27, 57], [35, 52], [41, 55]], 0.8, 0.7);
    for (const x of [26, 39]) {
      part(() => {
        seg(x, 48, x - 1, 65, 4.6, 3.6, coat);
        ell(x - 1, 66, 4.6, 3, soft);
      });
      spots([[x - 1, 52], [x + 1, 57], [x - 2, 61]], 1.2, 1);
      for (const k of [-2.6, 0, 2.6]) { line(x - 1 + k, 66.4, x - 1 + k, 68.6, "#8a4c14"); dot(x - 1 + k, 68.4, "#fff8e8", 2); }
    }
  }
  function ear(base1, base2, apex, inner) {
    part(() => {
      const mid1 = [(base1[0] + apex[0]) / 2 - 3, (base1[1] + apex[1]) / 2 - 1];
      const mid2 = [(base2[0] + apex[0]) / 2 + 3, (base2[1] + apex[1]) / 2 - 1];
      poly([base1, mid1, [apex[0] - 2, apex[1]], [apex[0] + 2, apex[1]], mid2, base2], coat, 2.6);
      poly([[base1[0] + 3, base1[1] - 1], [mid1[0] + 3.4, mid1[1]], [apex[0] - 2 + inner, apex[1] + 6], [apex[0] + 2 + inner, apex[1] + 6], [mid2[0] - 3.4, mid2[1]], [base2[0] - 3, base2[1] - 1]], ["#c86868", "#f09a92", "#ffc0b4"], 2.5);
      poly([[apex[0] - 3.6, apex[1] + 4.6], [apex[0] - 2, apex[1]], [apex[0] + 2, apex[1]], [apex[0] + 3.6, apex[1] + 4.6]], spot);
      line(apex[0] - 1, apex[1] + 1, apex[0] + 1, apex[1] + 1, "#6a3a1c");
      for (let k = 0; k < 4; k++) path(bez([base1[0] + 4 + k * 1.6, base1[1] - 2], [mid1[0] + 4 + k, mid1[1]], [apex[0] - 1.6 + inner + k * 1.2, apex[1] + 8 + k * 1.6]), k % 2 ? "#fdeccb" : "#fff8e8");
    });
  }
  function head() {
    part(() => ell(33, 27, 14.5, 12, coat));
    for (const x of [28.5, 37.5]) ell(x, 32.5, 6, 4.5, soft);
    ell(33, 36, 5, 3, soft);
    ell(26, 21.4, 4, 1.4, "#ffe192", -0.2); ell(40, 21.4, 4, 1.4, "#ffe192", 0.2);
    poly([[30, 30], [36, 30], [33, 33]], ["#b83c50", "#d85a6a", "#f08894"], 1.2);
    dot(32, 30.6, "#ffc0c8", 2);
    line(33, 33, 33, 35, spot); path(bez([33, 35], [31.6, 36.8], [29.8, 36]), spot); path(bez([33, 35], [34.4, 36.8], [36.2, 36]), spot);
    path(bez([29, 27], [29.6, 29], [30.4, 31]), spot, 2); path(bez([37, 27], [36.4, 29], [35.6, 31]), spot, 2);
    line(30, 17, 31, 22, spot, 2); line(36, 17, 35, 22, spot, 2); line(33, 16, 33, 19.6, spot, 2);
    line(27, 17.6, 27.8, 20, spot); line(39, 17.6, 38.2, 20, spot);
    spots([[22, 29], [44, 29], [24, 33], [42, 33]], 1, 1);
    for (const [x, y] of [[27, 31], [28.6, 33], [30, 31.6], [39, 31], [37.4, 33], [36, 31.6]]) dot(x, y, "#8a4c14");
    for (const p of [[25, 33, 16, 31], [25, 34.4, 15, 35], [26, 35.6, 18, 39], [41, 33, 50, 31], [41, 34.4, 51, 35], [40, 35.6, 48, 39]]) {
      path(bez([p[0], p[1]], [(p[0] + p[2]) / 2, p[1] - 0.6], [p[2], p[3]]), "#ffffff");
    }
  }
  function eyes(blink) {
    for (const x of [26, 40]) {
      if (blink) { path(bez([x - 3.4, 24.6], [x, 27.6], [x + 3.4, 24.6]), spot, 2); continue; }
      ell(x, 25, 4, 3.4, spot);
      ell(x, 25, 3, 2.5, ["#88a420", "#b0cc30", "#c8e040", "#ecf888"]);
      ell(x, 25, 0.8, 2.3, spot);
      dot(x - 1.4, 23.8, "#ffffff", 2);
      dot(x + 1.4, 26, "#f4ffd0");
      path(bez([x - 4.2, 23], [x, 20.6], [x + 4.2, 23]), "#fff0c8");
    }
  }

  function scene(f, ph) {
    const tw = Math.max(0, Math.sin(ph * 3)) * (f < 32 ? 1 : 0);
    const tx = 63 + Math.round(tw * 2), ty = 40 - Math.round(tw * 4);
    at("tail" + tx + "_" + ty, 0, 0, () => tail([tx, ty]));
    at("body", 0, 0, body);
    const rotE = Math.max(-1, Math.min(1, Math.sin(ph) * 1.8));
    at("earL", 0, 0, () => ear([16, 24], [30, 17], [14, 4], 1));
    const ex = 52 + Math.round(rotE * 5), ey = 4 + Math.round(Math.abs(rotE) * 2), inner = Math.round(-rotE * 3);
    at("earR" + ex + "_" + ey + "_" + inner, 0, 0, () => ear([36, 17], [50, 24], [ex, ey], inner));
    at("head", 0, 0, head);
    const blink = f > 44;
    at("eye" + (blink ? 1 : 0), 0, 0, () => eyes(blink), false);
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
return serval_cat_hi;
},
function(){
const fossa_animal_hi = (() => {
  // フォッサ　12fps・48コマ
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

  const fur = ["#5a2414", "#83381a", "#ab5222", "#cf7032", "#ee9a54"];
  const dark = ["#461c12", "#652a16", "#86391c", "#a04c28"];
  const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
  const coat = tex(fur, streak(0.15, 0.4, 2.2));
  const K = "#251728";
  function branch() {
    part(() => {
      seg(7, 62, 63, 56, 4, 4, tex(wood, streak(-0.1, 0.55, 2)));
      seg(54, 58, 62, 66, 2.6, 1.6, tex(wood, streak(0.8, 0.5, 2)));
      for (let x = 7; x < 62; x += 8) {
        path([[x, 62 - x * 0.1], [x + 2, 61.3 - x * 0.1], [x + 4, 62 - x * 0.1]], "#3a2418");
        line(x + 3, 59.4 - x * 0.1, x + 6, 59 - x * 0.1, "#d0a268");
      }
      ell(17, 61, 1.8, 1.5, "#3a2418"); ell(17, 61, 0.9, 0.7, "#ab7a46");
    });
    part(() => {
      ell(62, 66, 4.5, 2.5, ["#2f5a22", "#4e8a32", "#88bc52"], 0.3);
      line(59, 65, 66, 67, "#c8ec90");
    });
  }
  function torso() {
    part(() => {
      seg(25, 37, 46, 37, 10, 9.5, coat);
      seg(44, 36, 54, 29, 8.5, 6.5, coat);
    });
    path(bez([27, 45], [36, 47], [45, 44.6]), "#ee9a54", 2);
    for (let x = 27; x < 45; x += 2) line(x, 45.4, x - 0.8, 47.2, "#f9bc7c");
    path(bez([22, 31], [34, 27], [46, 29]), "#f4b070");
  }
  function head() {
    for (const e of [[50, 18], [61, 18]]) {
      part(() => {
        ell(e[0], e[1], 4.8, 5, coat);
        ell(e[0], e[1] + 0.5, 2.8, 3.2, ["#c87064", "#f2a48a", "#ffc4ac"]);
        line(e[0] - 1, e[1] + 2.6, e[0] + 0.4, e[1] - 1, "#ffdcc4");
      });
    }
    part(() => { ell(56, 27, 10, 9, coat); ell(63, 31, 6.5, 4.8, coat); });
    ell(62, 33, 5, 2.6, tex(["#d8a070", "#f6c896", "#ffe4c0"], streak(0.3, 0.4, 2.6)));
    ell(56, 30.6, 3.4, 2, "#ee9a54", 0.3);
    path(bez([50, 23], [56, 19.6], [63, 24]), "#83381a", 2);
    part(() => {
      ell(66, 29.5, 2.2, 2, ["#2a1418", "#4a2a30", "#7a5058"]);
      dot(65.4, 28.6, "#c8a0a8", 2);
    });
    ell(58, 25, 3, 3, K);
    ell(58, 25, 2.1, 2.1, ["#c87c00", "#f4a818", "#ffc22e", "#ffe070"]);
    ell(58.2, 25.2, 0.7, 1.6, "#1c1020");
    dot(57, 24, "#ffffff", 2); dot(59, 26.4, "#fff4c0");
    path(bez([60, 34], [63, 35], [66.4, 33]), "#5a2414", 2);
    for (const [a, b, c] of [[[61, 32], [65, 32], [68, 36]], [[61, 33], [63, 36], [64, 40]], [[62, 31], [66, 30], [69, 32]]]) path(bez(a, b, c), "#ffe6cc");
    for (const [x, y] of [[62, 32], [63.6, 31.4], [62.4, 33.4]]) dot(x, y, "#83381a");
  }
  function leg(ph, bob, x, y, off, col) {
    const s = Math.sin(ph * 4 + off), lift = Math.max(0, Math.cos(ph * 4 + off)) * 3;
    const fx = x + s * 4, fy = 57 - (fx - 36) * 0.1 - lift;
    part(() => {
      const c = tex(col, streak(1.4, 0.32, 2.4));
      chain([[x, y + bob], [x + s * 1.5 - 1, (y + fy) / 2 + 2], [fx, fy]], 4.6, 2.6, c);
      ell(fx + 2, fy, 4, 2.4, c);
      for (let k = 0; k < 3; k++) { line(fx + 2 + k * 1.5, fy + 0.6, fx + 2.6 + k * 1.5, fy + 2.4, "#461c12"); dot(fx + 2.9 + k * 1.5, fy + 2.4, "#f6e0c8"); }
    });
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 4) * 0.8);
    const sway = Math.sin(ph * 2);
    const tailPath = bez([22, 37 + bob], [4 + sway * 2, 38], [13 + sway * 5, 10 - sway * 2], 16);
    part(() => {
      chain(tailPath, 5.5, 3, (x, y, nx, ny, t) => flat(fur, lit(nx, ny) + (nz(x * 1.3, y * 1.3) - 0.5) * 0.36 + (Math.sin(t * 34) > 0.6 ? -0.12 : 0)));
      for (let i = 3; i < 16; i += 2) line(tailPath[i][0] - 2.6, tailPath[i][1] - 0.6, tailPath[i][0] - 4.2, tailPath[i][1] + 1, "#ee9a54");
    });
    leg(ph, bob, 27, 40, Math.PI, dark);
    leg(ph, bob, 48, 40, 0, dark);
    at("branch", 0, 0, branch);
    at("torso", 0, bob, torso);
    leg(ph, bob, 23, 40, 0, fur);
    leg(ph, bob, 45, 41, Math.PI, fur);
    at("head", 0, bob, head);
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
return fossa_animal_hi;
},
function(){
const emperor_tamarin_hi = (() => {
  // コウテイタマリン　12fps・48コマ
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

  const grey = ["#34323e", "#4e4c5c", "#6c6a7c", "#908ea2", "#bab8c8"];
  const rust = ["#6a200e", "#983416", "#c4501e", "#e8762c", "#ffa152"];
  const white = ["#a9aecb", "#cfd4ea", "#eef1fb", "#ffffff"];
  const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
  const K = "#251728";
  const coat = tex(grey, streak(1.5, 0.44, 2.6));
  function perch() {
    part(() => {
      seg(8, 58, 62, 55, 3.6, 3.6, tex(wood, streak(-0.05, 0.6, 2)));
      for (let x = 9; x < 60; x += 9) { path([[x, 58.4], [x + 2, 57.6], [x + 4, 58.2]], "#3a2418"); line(x + 2, 55.4, x + 5, 55.2, "#d0a268"); }
    });
    part(() => {
      for (const [x, y, rx, ry, a] of [[11, 52, 5, 3, -0.5], [12, 63, 4, 2.6, 0.5]]) {
        ell(x, y, rx, ry, ["#2f5a22", "#4e8a32", "#88bc52"], a);
        line(x - rx * 0.7 * Math.cos(a), y - rx * 0.7 * Math.sin(a), x + rx * 0.7 * Math.cos(a), y + rx * 0.7 * Math.sin(a), "#c8ec90");
      }
    });
    part(() => ell(36, 44, 13, 13, coat));
    ell(35, 46, 6, 8, tex(["#8c889c", "#a8a4b6", "#c4c0d0"], streak(1.55, 0.5, 2.6)));
  }
  function limbs() {
    for (const x of [23, 49]) part(() => {
      ell(x, 50, 7, 7, coat);
      path(bez([x - 4, 48], [x, 44.6], [x + 4, 48]), "#bab8c8");
      ell(x + (x < 36 ? 1 : -1), 56, 5, 2.8, tex(rust.slice(0, 4), streak(0, 0.4, 2.6)));
      for (const k of [-2.6, 0, 2.6]) line(x + k, 56.6, x + k, 58.6, "#6a200e");
    });
    for (const x of [29, 43]) part(() => {
      const d = x < 36 ? 1 : -1;
      seg(x, 40, x + d, 54, 3.6, 2.6, coat);
      ell(x + d, 55.5, 3.4, 2.4, ["#24222c", "#3a3844", "#5a5868"]);
      for (const k of [-2, 0, 2]) { line(x + d + k, 56, x + d + k, 58.4, "#3a3844", 2); dot(x + d + k, 58.6, "#b0aec0"); }
    });
  }
  function head() {
    for (const x of [21, 47]) part(() => {
      ell(x, 16, 5, 5, coat);
      ell(x, 16, 2.6, 3, ["#a86c74", "#d8a0a0", "#f4c4bc"]);
      dot(x, 15, "#ffe0d8", 2);
    });
    part(() => ell(34, 23, 14, 12.5, coat));
    ell(34, 15, 6, 3, tex(["#34323e", "#4e4c5c", "#6c6a7c"], streak(1.5, 0.6, 2.6)));
    for (let x = 30; x <= 38; x += 2) line(x, 12, x + 0.6, 15, "#908ea2");
    part(() => ell(34, 27, 9, 7.5, tex(["#3a2a34", "#584450", "#7a6270"], grain(0.9, 0.3))), "#2a2030");
    for (const x of [29, 39]) {
      ell(x, 23, 3, 3, K);
      orb(x, 23, 2.3, 2.4, "#8a4a18");
      path(bez([x - 3.6, 19.6], [x, 18], [x + 3.6, 19.8]), "#bab8c8", 2);
    }
    ell(34, 27, 2.4, 1.5, "#1c141c");
    dot(33, 26.4, "#a890a0", 2);
    line(34, 28.4, 34, 31, "#2a1620");
  }

  function scene(f, ph) {
    const sw = Math.sin(ph);
    const tilt = 0.24 * Math.max(-1, Math.min(1, Math.sin(ph) * 1.7));
    const R = (x, y) => {
      const dx = x - 34, dy = y - 34;
      return [34 + dx * Math.cos(tilt) - dy * Math.sin(tilt), 34 + dx * Math.sin(tilt) + dy * Math.cos(tilt)];
    };
    at("perch", 0, 0, perch);
    const t1 = bez([43, 50], [66, 40], [59 + sw * 2, 58], 12), t2 = bez([59 + sw * 2, 58], [55 + sw * 4, 70], [46 + sw * 6, 66], 10);
    part(() => {
      const c = (x, y, nx, ny, t) => flat(rust, lit(nx, ny) + (nz(x * 1.2, y * 1.2) - 0.5) * 0.42 + (Math.sin(t * 26) > 0.7 ? -0.14 : 0));
      chain(t1, 4.4, 3.8, c);
      chain(t2, 3.8, 2.6, c);
      path(t1.slice(1, 10).map(p => [p[0] - 1.4, p[1] - 1.6]), "#ffa152");
    });
    at("limbs", 0, 0, limbs);
    rot("head", tilt, 34, 34, 0, 0, head);
    const lag = Math.sin(ph - 0.8) * 4;
    for (const d of [-1, 1]) {
      const a = R(34 + d * 2, 30), b = R(34 + d * 17, 27);
      const c = [34 + d * 18 + lag * 0.8, 50 - d * lag * 0.5];
      part(() => {
        const main = bez(a, b, c, 16);
        chain(main, 3.2, 1, white);
        chain(bez(R(34 + d * 2, 31), R(34 + d * 11, 34), [34 + d * 12 + lag * 0.6, 45], 10), 2, 0.6, white);
        path(bez(a, [b[0], b[1] + 1.4], c, 16), "#a9aecb");
        path(bez([a[0], a[1] - 1], [b[0], b[1] - 1.6], [c[0] - d, c[1] - 2], 16), "#ffffff");
      }, "#55587a");
    }
    const m = R(34, 33.5);
    path(bez([m[0] - 2.4, m[1] - 0.4], [m[0], m[1] + 1], [m[0] + 2.4, m[1] - 0.4]), "#2a1620", 2);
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
return emperor_tamarin_hi;
},
function(){
const thorny_devil_hi = (() => {
  // モロクトカゲ　12fps・48コマ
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

  const sand = ["#8a5222", "#bd8034", "#e2ac54", "#f5d07e", "#ffeab0"];
  const red = ["#6a2416", "#98381e", "#c0562a", "#e27c3e", "#f4a060"];
  const K = "#251728";
  const grit = (a, b) => { const g = grain(1.1, a), s = speck(1.5, 0.74, b); return (x, y) => g(x, y) + s(x, y); };
  function ground() {
    part(() => ell(36, 63, 30, 5, tex(["#a8783c", "#d4a75c", "#ecc97e", "#f8dfa0"], grit(0.3, -0.25))));
    for (let i = 0; i < 40; i++) {
      const x = 9 + (i * 13) % 55, y = 61 + (i * 5) % 6;
      dot(x, y, i % 2 ? "#a8783c" : "#fff0c0", i % 3 ? 1 : 2);
    }
    for (const [x, y] of [[12, 64], [58, 66], [30, 66]]) part(() => ell(x, y, 2, 1.3, ["#8a5a30", "#bc8c54", "#e4bc80"]));
  }
  function cone(x, y, ax, ay, w, col = sand) {
    part(() => {
      const vx = ax - x, vy = ay - y, l = Math.hypot(vx, vy) || 1;
      const px = -vy / l * w, py = vx / l * w;
      poly([[x + px, y + py], [x + px * 0.42 + vx * 0.55, y + py * 0.42 + vy * 0.55], [ax, ay], [x - px * 0.42 + vx * 0.55, y - py * 0.42 + vy * 0.55], [x - px, y - py]], col.slice(1, 5), 1.6);
      const side = px + py < 0 ? 1 : -1;
      line(x + px * 0.45 * side, y + py * 0.45 * side, ax, ay, col[4] || "#fff0c0");
      line(x - px * 0.4 * side, y - py * 0.4 * side, ax - vx * 0.25, ay - vy * 0.25, col[1]);
      dot(ax, ay, "#fff6d8", 2);
    });
  }
  function leg(dx, x, y, fx, lift, col) {
    part(() => {
      chain([[x + dx, y], [(x + fx) / 2 + dx + (fx > x ? 3 : -3), y + 3 - lift], [fx, 61 - lift]], 4, 2.6, tex(col, grit(0.3, -0.2)));
      for (let k = -3; k <= 3; k += 3) { line(fx, 61 - lift, fx + k + 1, 64 - lift, "#6a3416", 2); dot(fx + k + 1, 64.3 - lift, "#ffeab0"); }
      for (let k = 0; k < 3; k++) dot((x + fx) / 2 + dx + k - 1, y + 2 - lift + k * 2, "#ffeab0", 2);
    });
  }
  function body() {
    for (const s of [[20, 36, 15, 24], [28, 32, 25, 19], [37, 31, 38, 18], [45, 34, 49, 23]]) cone(s[0], s[1], s[2], s[3], 4.5, red);
    part(() => ell(33, 43, 20, 13.5, (x, y, nx, ny) => {
      const v = Math.sin(x * 0.42) + Math.sin(y * 0.55 + x * 0.14);
      const g = (nz(x * 1.2, y * 1.2) - 0.5) * 0.3 + (nz(x * 1.6 + 30, y * 1.6) > 0.73 ? 0.2 : 0);
      return flat(v > 0.45 ? red : sand, lit(nx, ny) + g - (Math.abs(v - 0.45) < 0.14 ? 0.18 : 0));
    }));
    for (let i = 0; i < 30; i++) {
      const x = 17 + (i * 11) % 33, y = 34 + (i * 7) % 20;
      if (((x - 33) / 18) ** 2 + ((y - 43) / 12) ** 2 > 1) continue;
      line(x, y + 1, x + 0.6, y - 0.6, "#fff0c0"); dot(x + 1, y + 1, "#8a5222", 2);
    }
    for (const s of [[21, 40, 17, 33], [30, 37, 28, 28], [40, 38, 41, 29], [25, 47, 20, 43], [35, 46, 33, 38], [45, 47, 46, 40], [30, 54, 27, 49], [40, 53, 40, 47], [16, 45, 12, 40]]) cone(s[0], s[1], s[2], s[3], 3, s[0] % 2 ? red : sand);
    cone(56, 31, 57, 19, 3.5, red);
    part(() => { ell(53, 39, 10, 8.5, tex(sand, grit(0.3, -0.2))); ell(61, 42, 6.5, 5, tex(sand, grit(0.3, -0.2))); });
    ell(52, 44, 5, 2, "#ffeab0");
    cone(50, 33, 45, 25, 3);
    cone(60, 36, 66, 28, 2.5);
    ell(56, 37, 3.1, 3.1, K);
    ell(56, 37, 2.2, 2.2, ["#d89000", "#ffb820", "#ffcc30", "#ffee80"]);
    ell(56.2, 37.2, 0.9, 1.1, "#1c1020");
    dot(55, 36, "#ffffff", 2);
    path(bez([52, 34], [56, 32], [60, 35]), "#c0562a", 2);
    path(bez([59, 45], [63, 45.4], [66.4, 42.6]), "#6a2416", 2); dot(65, 40, "#6a2416", 2);
    path(bez([46, 42], [49, 44.6], [53, 45]), "#c0562a", 2);
  }

  function scene(f, ph) {
    const rock = [0, 1, 2, 2, 1, 0, -1, -1][(f >> 1) % 8];
    const step = Math.max(0, Math.sin(ph)) * 4;
    const dx = rock + Math.round(Math.sin(ph));
    at("ground", 0, 0, ground);
    leg(dx, 24, 47, 25, 4 - step, red);
    leg(dx, 45, 46, 51, step, red);
    part(() => chain(bez([22 + dx, 45], [11 + dx, 50], [8, 32 - Math.abs(rock)], 12), 7, 1.6, tex(sand, grit(0.34, -0.24))));
    cone(10 + dx / 2, 45, 6, 44, 2.5);
    cone(13 + dx / 2, 42, 9, 35, 2.8);
    at("body", dx, 0, body);
    leg(dx, 21, 49, 16, step, sand);
    leg(dx, 43, 50, 46, 4 - step, sand);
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
return thorny_devil_hi;
},
function(){
const soft_shell_turtle_hi = (() => {
  // スッポン　12fps・48コマ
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

  const shell = ["#2f3a18", "#4a5a24", "#677a32", "#88993f", "#b4be62"];
  const skin = ["#3c4a1c", "#5e702c", "#859a3e", "#aebc58", "#d8da88"];
  const belly = ["#b09850", "#d8c272", "#f2e2a0", "#fff2c4"];
  const K = "#251728";
  const hide = tex(skin, (x, y) => grain(0.9, 0.24)(x, y) + speck(1.4, 0.73, -0.22)(x, y));
  function flipper(x, y, a, b, col) {
    part(() => {
      chain([[x, y], [a, b]], 4.5, 3.2, tex(col, grain(0.9, 0.24)));
      poly([[a - 3, b - 3], [a + 6, b - 2], [a + 9, b + 4], [a + 4, b + 3], [a + 3, b + 6], [a - 1, b + 3], [a - 5, b + 5], [a - 4, b]], col.slice(1, 5), 2);
      for (const k of [-3, 2, 6]) {
        const tipY = b + 5 - (k > 3 ? 1 : 0);
        line(a + k * 0.3, b - 1, a + k, tipY - 1, col[col.length - 1]);
        line(a + k, tipY - 0.8, a + k + 0.6, tipY + 0.4, "#fdf4c8", 2);
      }
    });
  }
  function rear() {
    flipper(17, 52, 11, 59, skin.slice(0, 4));
    flipper(40, 52, 45, 59, skin.slice(0, 4));
    part(() => chain([[8, 50], [5, 54]], 3, 1, hide));
  }
  function trunk() {
    part(() => {
      ell(28, 51, 24, 9, tex(belly, grain(0.6, 0.25)));
      for (let k = -2; k <= 2; k++) path(bez([28 + k * 9 - 2, 55], [28 + k * 9, 57.6], [28 + k * 9 + 1, 59.4]), "#b09850");
    });
    part(() => ell(28, 45, 23, 13.5, tex(shell, (x, y) => grain(0.45, 0.22)(x, y) + speck(1.7, 0.77, -0.2)(x, y))));
    for (let i = 0; i < 40; i++) {
      const x = 9 + (i * 17) % 39, y = 36 + (i * 7) % 16;
      if (((x - 28) / 20) ** 2 + ((y - 45) / 11) ** 2 < 0.9) {
        ell(x, y, 0.8, 0.55, i % 3 ? "#4a5a24" : "#b4be62");
        if (i % 3) dot(x + 0.6, y + 0.8, "#b4be62");
      }
    }
    path(bez([11, 43], [28, 34], [46, 44]), "#677a32");
    for (let k = -3; k <= 3; k++) path(bez([28 + k * 4.4, 39.4 + k * k * 0.35], [28 + k * 5.4, 45], [28 + k * 6, 50 - k * k * 0.4]), "#677a32");
    path(bez([15, 38.6], [19, 34.6], [27, 33.6]), "#d8da88", 2); line(30, 33.6, 33, 34, "#d8da88", 2); dot(13, 41, "#d8da88", 2);
    for (let x = 8; x <= 48; x += 0.4) {
      const y = 45 + 10 * Math.sqrt(1 - ((x - 28) / 21) ** 2);
      dot(x, y, "#b4be62", 2); dot(x, y + 1, "#4a5a24");
    }
  }
  function head() {
    part(() => {
      ell(51, 37, 7, 6, hide);
      seg(55, 37.5, 61, 38.5, 3, 1.8, hide);
    });
    ell(52, 35, 2.7, 2.7, K);
    ell(52, 35, 2, 2, ["#d8a000", "#ffd84a", "#fff090"]);
    ell(52.5, 35, 1, 1.4, "#1c1020");
    dot(51, 34, "#ffffff", 2);
    dot(61, 38, K, 2); dot(61, 36.8, "#d8da88");
    path(bez([52, 40], [56, 41.2], [60, 39.6]), "#2f3a18", 2);
    path(bez([45, 37], [47, 34.6], [49, 34]), "#2f3a18", 2);
    path(bez([46, 34], [50, 31.4], [55, 33]), "#d8da88");
    line(53, 38, 58, 38.4, "#f2e2a0");
  }

  function scene(f, ph) {
    const e = Math.max(0, Math.min(1, 0.5 - 0.8 * Math.cos(ph)));
    at("rear", 0, 0, rear);
    const hx = 51 + Math.round(e * 6), hy = 37 - Math.round(e * 14);
    part(() => {
      chain(bez([42, 47], [52, 45 - e * 4], [hx - 1, hy + 2], 12), 7, 5, hide);
      path(bez([45, 50], [52, 48 - e * 4], [hx - 1, hy + 7]), "#f2e2a0", 2);
      for (const t of [0.35, 0.55, 0.75]) {
        const u = 1 - t;
        const x = u * u * 42 + 2 * u * t * 52 + t * t * (hx - 1), y = u * u * 47 + 2 * u * t * (45 - e * 4) + t * t * (hy + 2);
        path(bez([x - 3, y - 3], [x + 0.6, y - 1], [x + 1, y + 3]), "#5e702c");
      }
    });
    at("head", hx - 51, hy - 37, head);
    at("trunk", 0, 0, trunk);
    at("frontA", 0, 0, () => flipper(14, 53, 9, 61, skin));
    at("frontB", 0, 0, () => flipper(36, 54, 40, 62, skin));
    for (const d of [[57, 58, 9, 0], [60, 60, 13, 0.3], [54, 63, 6, 0.6], [23, 65, 5, 0.15], [63, 52, 8, 0.75]]) {
      const t = (f / 24 + d[3]) % 1, x = d[0] + (t - 0.5) * 7, y = d[1] + 6 - Math.sin(t * Math.PI) * d[2];
      post(() => {
        ell(x, y, 1.5, 1.8, ["#3c8ce0", "#7fd0ff", "#bfe8ff"]);
        poly([[x - 1.6, y - 0.8], [x, y - 3.8], [x + 1.6, y - 0.8]], "#7fd0ff");
        dot(x - 0.7, y - 0.6, "#ffffff", 2);
      }, "#2a5a9a");
    }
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
return soft_shell_turtle_hi;
},
function(){
const frogfish_hi = (() => {
  // カエルアンコウ　12fps・48コマ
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

  const yel = ["#a85c06", "#d68a08", "#f6b812", "#ffd832", "#fff086"];
  const fin = ["#b8600a", "#e08a10", "#fcae22", "#ffcc50", "#ffe590"];
  const coral = ["#a8284a", "#e0506a", "#ff8c92", "#ffc0bc"];
  const K = "#251728";
  const warty = tex(yel, (x, y) => grain(0.8, 0.2)(x, y) + speck(1.2, 0.73, 0.2)(x, y) + speck(1.6, 0.76, -0.24)(y, x));
  function floor() {
    part(() => ell(36, 65, 31, 4.5, tex(["#a88850", "#d2b274", "#ead092", "#f8e4b0"], grain(1.3, 0.45))));
    part(() => {
      seg(63, 64, 65, 52, 2.4, 1.6, tex(coral, speck(1.6, 0.7, 0.3)));
      seg(64, 59, 68, 55, 1.6, 1.2, tex(coral, speck(1.6, 0.7, 0.3)));
      seg(64, 56, 61, 52, 1.2, 0.9, coral);
    });
    part(() => {
      ell(9, 64, 4, 3, tex(["#6a5a8a", "#9484b0", "#beb0d4"], grain(1.2, 0.4)));
      path(bez([6.6, 63], [8, 61.4], [10.4, 61.8]), "#e0d4f0");
    });
    for (let i = 0; i < 30; i++) dot(12 + (i * 11) % 50, 63 + (i * 3) % 5, i % 2 ? "#a88850" : "#fff4cc", i % 3 ? 1 : 2);
  }
  function hand(ph, bob, x, y, off) {
    const c = Math.sin(ph * 2 + off) * 3.5, lift = Math.max(0, Math.cos(ph * 2 + off)) * 3;
    const fx = x + c, fy = 62 - lift;
    part(() => {
      seg(x, y + bob, fx, fy - 2, 4.5, 3, tex(fin, grain(1.1, 0.24)));
      for (const k of [-4, 0, 4, 7]) seg(fx, fy - 2, fx + k, fy + 1, 2, 1.3, fin);
      for (const k of [-4, 0, 4, 7]) { line(fx + k * 0.2, fy - 2.4, fx + k * 0.85, fy + 0.2, "#ffe590"); dot(fx + k, fy + 1.4, "#fff6c0", 2); }
    });
  }
  function body() {
    part(() => {
      poly([[18, 27], [20, 21], [22, 17], [25, 22], [28, 17], [30, 15], [32.6, 20], [34, 24]], tex(fin, streak(1.2, 0.5, 2.6)), 2);
      line(22, 18, 23, 24, "#b8600a"); line(30, 16, 29, 23, "#b8600a");
    });
    part(() => ell(34, 39, 22, 19, warty));
    ell(37, 50, 14, 6.5, tex(["#f6b812", "#ffd832", "#fff086", "#fff8c0"], speck(1.3, 0.72, -0.2)));
    for (const d of [[20, 32, 3], [27, 26, 2], [18, 43, 2], [29, 50, 2.6], [38, 27, 1.5], [24, 37, 1.3], [32, 32, 1]]) {
      ell(d[0], d[1], d[2], d[2] * 0.85, ["#b8660a", "#e08a10", "#f4a418"]);
      ell(d[0] - 0.5, d[1] - 0.5, d[2] - 1.1, d[2] - 1.3, "#ffcc30");
      path(bez([d[0] - d[2], d[1] + d[2] * 0.7], [d[0] + d[2] * 0.6, d[1] + d[2]], [d[0] + d[2], d[1] - d[2] * 0.3]), "#fff086");
    }
    for (let i = 0; i < 26; i++) {
      const x = 16 + (i * 13) % 33, y = 27 + (i * 7) % 27;
      dot(x, y, "#fff6b0", i % 3 ? 1 : 2); dot(x + 0.6, y + 0.8, "#d68a08");
    }
    part(() => {
      poly([[39, 45], [43, 41.4], [48, 39], [57, 38], [56, 45], [50, 50], [43, 50]], ["#4e140c", "#6a2010", "#8a2a1a"], 3);
      ell(50, 47, 4.2, 2.3, ["#b83c4c", "#e8606a", "#ff949c"]);
      line(50, 45.6, 50, 48, "#c04858");
    });
    path(bez([40, 44], [45, 38], [56, 37]), "#fff086", 2);
    path(bez([43, 51], [52, 52], [57, 45]), "#ffd832", 2);
    for (const t of [[46, 40], [49.4, 39], [53, 38.6]]) poly([[t[0] - 1, t[1] + 0.4], [t[0] + 1.2, t[1]], [t[0] + 0.2, t[1] + 2.8]], "#ffffff");
    for (const t of [[45, 49.6], [53, 47.6]]) poly([[t[0] - 1, t[1]], [t[0], t[1] - 2.2], [t[0] + 1, t[1] - 0.4]], "#f4f0ff");
    part(() => ell(47, 30, 6, 6, ["#c8a860", "#f2deb0", "#ffffff"]));
    ell(48, 30, 3.8, 4, K);
    ell(48.2, 30.4, 2.6, 2.8, "#5a2a10");
    ell(48.2, 30.4, 1.5, 1.8, "#140a14");
    ell(46.5, 28, 1.3, 1.3, "#ffffff"); dot(50, 32.6, "#fff0d8", 2);
    path(bez([40, 27], [46, 21.6], [54, 26]), "#d68a08", 2);
  }
  function chest() {
    part(() => {
      ell(31, 45, 6, 4.5, tex(fin, streak(0.2, 0.4, 2.6)));
      for (const k of [-2, 0, 2]) path(bez([27, 45 + k * 0.5], [31, 45 + k], [36, 46 + k * 1.4]), "#b8600a");
    });
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 4));
    const s = Math.sin(ph * 2);
    at("floor", 0, 0, floor);
    hand(ph, bob, 45, 49, Math.PI);
    part(() => {
      poly([[16, 36 + bob], [10, 31 + bob + s], [4, 25 + bob + s * 2], [6, 31 + bob + s], [7, 37 + bob], [5.6, 42 + bob], [3, 49 + bob - s * 2], [9, 48 + bob - s], [17, 45 + bob]], tex(fin, streak(0.1, 0.34, 2.6)), 2);
      for (const [ex, ey] of [[5.6, 28 + s * 2], [8, 34 + s], [7, 40], [5, 46 - s * 2]]) line(15, 40 + bob, ex, ey + bob, "#a85c06");
    });
    at("body", 0, bob, body);
    hand(ph, bob, 27, 51, 0);
    at("chest", 0, bob, chest);
    const sw = Math.sin(ph * 2) * 6;
    const end = [57 + sw, 15 - Math.abs(sw) * 0.3];
    part(() => chain(bez([43, 22 + bob], [47 + sw * 0.4, 4], end, 14), 1.2, 0.8, fin));
    part(() => {
      for (const k of [[-3, 3], [3, 3], [0, 5]]) seg(end[0], end[1], end[0] + k[0] + sw * 0.15, end[1] + k[1], 1.4, 1, ["#c03060", "#ff6a9a", "#ffb0cc"]);
      ell(end[0], end[1], 3.4, 3.2, ["#c03060", "#ee4c80", "#ff86ac", "#ffd0e0"]);
      ell(end[0] - 1, end[1] - 1.2, 0.9, 0.8, "#ffffff");
    });
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const x = 62 + Math.sin(t * 12 + k) * 2, y = 34 - t * 26;
      post(() => {
        ell(x, y, 1.6, 1.6, "#bfeaff");
        ell(x + 0.2, y + 0.3, 0.7, 0.7, "#8cd0f8");
        dot(x - 0.8, y - 0.8, "#ffffff", 2);
      }, "#3a70b0");
    }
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
return frogfish_hi;
},
function(){
const chambered_nautilus_hi = (() => {
  // オウムガイ　12fps・48コマ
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

  const white = ["#b09a94", "#d8c6b8", "#f4e8da", "#fffaf0"];
  const orange = ["#8a2a0c", "#b84212", "#dc621c", "#f68a32"];
  const flesh = ["#a85a48", "#d08066", "#eea88a", "#ffd0b0"];
  const K = "#251728";
  const cx = 27, cy = 34;
  function shell() {
    part(() => ell(cx, cy, 24, 23, (x, y, nx, ny) => {
      const dx = x - cx - 3, ey = y - cy - 4;
      const a = Math.atan2(ey, dx), d = Math.hypot(dx, ey);
      const band = Math.sin(a * 9 + d * 0.2 + (nz(x * 0.6, y * 0.6) - 0.5) * 1.1);
      const growth = Math.sin(a * 46 + d * 0.9);
      const on = band > 0.25 && a < 0.9 && d > 8 && !(nx > 0.3 && ny > 0.3);
      let v = lit(nx, ny) + (growth > 0.8 ? -0.1 : 0) + (nz(x * 1.4, y * 1.4) - 0.5) * 0.12;
      // 真珠の光沢
      const g = Math.hypot(nx + 0.42, ny + 0.5);
      if (g < 0.22) v += 0.3;
      return flat(on ? orange : white, v);
    }));
    const sp = [];
    for (let a = 0; a < 13; a += 0.2) {
      const r = 1 + a * 1.02;
      sp.push([cx + 4 + Math.cos(a + 1.5) * r, cy + 5 + Math.sin(a + 1.5) * r]);
    }
    path(sp, "#8a5a50", 2);
    path(sp.map(p => [p[0] - 0.8, p[1] - 0.8]), "#fffaf0");
    ell(cx + 4, cy + 5, 2.6, 2.6, orange);
    dot(cx + 3, cy + 4, "#ffc080", 2);
    path(bez([10, 29], [12, 20], [21, 15.4]), "#ffffff", 2);
    path(bez([8.6, 37], [8.4, 33], [9.4, 31]), "#e8e0ff", 2);
  }
  function face() {
    part(() => ell(44, 43, 11, 13, tex(flesh, (x, y) => grain(0.8, 0.2)(x, y) + speck(1.4, 0.76, -0.2)(x, y))));
  }
  function hood() {
    part(() => {
      poly([[34, 31], [38, 27], [44, 25], [50, 26.6], [54, 30], [59, 38], [52, 38], [47, 36.6], [42, 37], [36, 40]], tex(["#5a1e0e", "#8a3414", "#b85420", "#e8823a"], grain(1.0, 0.36)), 2.5);
      for (const d of [[42, 30], [48, 31], [52, 35], [45, 34], [39, 34], [44, 27.4], [55, 37]]) {
        ell(d[0], d[1], 1.4, 1.2, ["#d8c0b0", "#f4e8da", "#ffffff"]);
        dot(d[0] + 1, d[1] + 0.8, "#5a1e0e", 2);
      }
      path(bez([35, 31], [44, 23.6], [54, 30]), "#ffb060");
    });
    part(() => ell(46, 43, 6, 6, ["#a88a30", "#dcc050", "#fff09a"]));
    ell(47, 43, 3.2, 3.6, K);
    ell(47, 43.4, 1.8, 2.4, "#140a14");
    ell(45.5, 41.5, 1.2, 1.2, "#ffffff"); dot(48.6, 45.2, "#fff0d8", 2);
    path(bez([41.4, 39], [46, 35.6], [51.6, 39.6]), "#8a3414", 2);
  }

  function scene(f, ph) {
    const dy = Math.round(Math.sin(ph) * 3);
    function tent(i, back) {
      const y0 = 40 + i * 2.2 + dy, w = Math.sin(ph * 2 + i * 1.3) * 3.5;
      const x1 = 64 - Math.abs(i - 3) * 1.6 + Math.sin(ph * 2 + i) * 1.5;
      const y1 = y0 + (i - 2.5) * 4 + w;
      part(() => {
        const p = bez([44, y0], [55, y0 - w], [x1, y1], 9);
        chain(p, 2.1, 1, back ? flesh.slice(0, 3) : flesh);
        for (let k = 2; k < p.length - 1; k++) {
          dot(p[k][0], p[k][1] - 0.2, "#b84212", 2);
          if (!back) dot(p[k][0] - 0.4, p[k][1] - 1, "#ffe8d0");
        }
        dot(p[9][0], p[9][1], "#ffd0b0", 2);
      }, "#5a2420");
    }
    for (const i of [0, 2, 4, 6]) tent(i, true);
    at("shell", 0, dy, shell);
    at("face", 0, dy, face);
    for (const i of [1, 3, 5]) tent(i, false);
    at("hood", 0, dy, hood);
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const x = 61 + Math.sin(t * 10 + k * 2) * 2.5, y = 30 - t * 23, r = 1.2 + k * 0.5;
      post(() => {
        ell(x, y, r, r, "#bfeaff");
        ell(x + 0.2, y + 0.3, r * 0.45, r * 0.45, "#8cd0f8");
        dot(x - r * 0.5, y - r * 0.5, "#ffffff", 2);
      }, "#3a70b0");
    }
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
return chambered_nautilus_hi;
},
function(){
const stick_insect_hi = (() => {
  // ナナフシ　12fps・48コマ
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

  const body = ["#3a4a14", "#5a7020", "#809a2e", "#aac244", "#d6e476"];
  const wood = ["#3a2418", "#5c3a22", "#845630", "#ab7a46", "#d0a268"];
  const leaf = ["#1f5a2a", "#318838", "#54b046", "#96d860"];
  const K = "#251728";
  function leafAt(a, b) {
    part(() => {
      const dx = b[0] - a[0], dy = b[1] - a[1], px = -dy * 0.28, py = dx * 0.28;
      const at1 = (t, s) => [a[0] + dx * t + px * s, a[1] + dy * t + py * s];
      poly([a, at1(0.25, 0.8), at1(0.55, 1), at1(0.82, 0.6), b, at1(0.8, -0.65), at1(0.52, -1), at1(0.24, -0.75)], tex(leaf, grain(0.9, 0.2)), 2);
      line(a[0], a[1], b[0], b[1], "#c8f08a");
      for (const t of [0.25, 0.45, 0.65]) for (const s of [0.65, -0.65]) {
        const m = at1(t, 0), e = at1(t + 0.2, s);
        line(m[0], m[1], e[0], e[1], "#96d860");
      }
    });
  }
  function twig() {
    part(() => {
      seg(6, 66, 65, 50, 3.8, 2.6, tex(wood, streak(-0.27, 0.6, 2)));
      seg(22, 61, 14, 52, 2, 1.2, tex(wood, streak(2.3, 0.5, 2)));
      seg(50, 54, 62, 62, 2, 1.2, tex(wood, streak(0.6, 0.5, 2)));
      for (let x = 8; x < 60; x += 9) {
        path([[x, 66 - (x - 4) * 0.27], [x + 1.8, 65 - (x - 4) * 0.27], [x + 3.6, 65 - (x - 4) * 0.27]], "#3a2418");
        line(x + 3, 62.6 - (x - 4) * 0.27, x + 6, 62 - (x - 4) * 0.27, "#d0a268");
      }
      ell(40, 56.6, 1.5, 1.2, "#3a2418");
    });
    leafAt([14, 53], [5, 42]);
    leafAt([60, 61], [67, 68]);
    leafAt([62, 49], [66, 38]);
  }

  function scene(f, ph) {
    const sx = Math.round(Math.sin(ph) * 3), sy = Math.round(Math.sin(ph * 2));
    at("twig", 0, 0, twig);
    const P = (x, y, k = 1) => [x + sx * k, y + sy * k];
    function leg(root, knee, foot, col) {
      part(() => {
        const skin = tex(col, grain(1.4, 0.3));
        chain([root, knee], 1.7, 1.3, skin);
        chain([knee, foot], 1.3, 0.9, skin);
        ell(knee[0], knee[1], 1.7, 1.7, skin);
        line(root[0], root[1] - 0.6, knee[0], knee[1] - 0.8, col[col.length - 1]);
        const m = [(knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2];
        line(m[0], m[1], m[0] + 1.6, m[1] - 0.6, "#3a4a14");
        line(foot[0], foot[1], foot[0] + 3, foot[1] + 1, "#3a4a14", 2);
        line(foot[0], foot[1], foot[0] + 1, foot[1] + 2, "#3a4a14");
      });
    }
    const back = body.slice(0, 3);
    leg(P(22, 40), P(20, 31, 0.6), [30, 58], back);
    leg(P(34, 34), P(37, 24, 0.6), [45, 54], back);
    const up = Math.max(0, Math.sin(ph * 2)) * 9;
    leg(P(48, 24), P(55, 17 - up * 0.5, 0.8), [60, 49], back);
    part(() => {
      const stem = tex(body, streak(-0.6, 0.5, 2.6));
      chain([P(9, 46, 0.3), P(20, 41)], 1.6, 3.2, stem);
      chain([P(20, 41), P(34, 33)], 3.4, 2.8, stem);
      chain([P(34, 33), P(50, 23)], 2.6, 2.4, stem);
      path([P(12, 44, 0.5), P(21, 39), P(34, 31), P(49, 21.6)], "#d6e476");
    });
    for (const s of [[14, 43], [18, 42], [24, 39], [34, 33], [45, 26]]) {
      const p = P(s[0], s[1]);
      line(p[0] - 1, p[1] - 3, p[0] + 2, p[1] + 2, "#5c3a22", 2);
      line(p[0], p[1] - 3, p[0] + 3, p[1] + 2, "#d6e476");
      dot(p[0] - 1.4, p[1] - 3.6, "#5a7020", 2);
    }
    part(() => {
      ell(54 + sx, 20 + sy, 5.5, 4.2, tex(body, grain(1.2, 0.26)));
      path(bez([50 + sx, 19 + sy], [53 + sx, 15.6 + sy], [57 + sx, 17 + sy]), "#d6e476");
    });
    ell(56 + sx, 19 + sy, 2.2, 2.2, K);
    ell(56 + sx, 19 + sy, 1.3, 1.3, "#6a2a10");
    dot(55.2 + sx, 18.2 + sy, "#ffffff", 2);
    line(58 + sx, 22 + sy, 60 + sx, 23.6 + sy, "#3a4a14", 2);
    const aw = Math.sin(ph * 2) * 2;
    path(bez([56 + sx, 16 + sy], [57 + sx + aw, 8], [59 + sx + aw, 4]), "#5a7020", 2);
    line(59 + sx + aw, 4, 63 + sx + aw, 3, "#5a7020", 2);
    path(bez([58 + sx, 18 + sy], [63, 16 - aw], [65, 11 - aw]), "#809a2e", 2);
    leg(P(20, 42), P(9, 40, 0.6), [11, 65], body);
    leg(P(33, 35), P(27, 50, 0.6), [33, 59], body);
    leg(P(46, 27), P(47, 41, 0.6), [53, 52], body);
    sparkle(30, 14, f, 5, "#d6f09a");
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
return stick_insect_hi;
},
function(){
const longhorn_beetle_hi = (() => {
  // カミキリムシ　12fps・48コマ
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

  const blue = ["#14327a", "#1f58b0", "#2f86d8", "#62bcf0", "#c4ecff"];
  const black = ["#14101c", "#262036", "#40385a", "#6a6290"];
  const K = "#251728";
  function legs() {
    function leg(d, a, b, c) {
      part(() => {
        const m = p => [36 + d * p[0], p[1]];
        chain([m(a), m(b)], 3, 2.2, black);
        chain([m(b), m(c)], 1.9, 1.3, tex(blue, grain(1.3, 0.3)));
        const e = m(c), u = m(b);
        line(a[0] * d + 36, a[1] - 1.4, u[0], u[1] - 1.2, "#6a6290");
        ell(u[0], u[1], 1.8, 1.8, black);
        for (const t of [0.4, 0.7]) dot(u[0] + (e[0] - u[0]) * t, u[1] + (e[1] - u[1]) * t, "#14101c", 2);
        line(e[0], e[1], e[0] + d * 3, e[1] + 2, "#14101c", 2);
        line(e[0], e[1], e[0] + d * 3.6, e[1] - 0.4, "#262036");
      });
    }
    for (const d of [-1, 1]) {
      leg(d, [8, 32], [20, 27], [23, 36]);
      leg(d, [9, 42], [21, 45], [24, 56]);
      leg(d, [8, 52], [17, 58], [18, 67]);
    }
  }
  function carapace() {
    part(() => ell(36, 48, 14, 20, tex(blue, (x, y) => grain(1.3, 0.16)(x, y) + speck(1.8, 0.78, 0.18)(x, y))));
    line(36, 31, 36, 67.6, "#14101c", 2);
    path(bez([37.4, 32], [38, 50], [37.2, 66]), "#62bcf0");
    for (const s of [[29, 39, 3.4, 3], [43, 39, 3.4, 3], [27.5, 51, 3, 4], [44.5, 51, 3, 4], [31, 61, 2.4, 2.4], [41, 61, 2.4, 2.4]]) {
      scan(s[0] - 5, s[1] - 5, s[0] + 5, s[1] + 5, (x, y) => {
        const d = Math.hypot((x - s[0]) / (s[2] + 0.3), (y - s[1]) / (s[3] + 0.3)) + (nz(x * 1.1, y * 1.1) - 0.5) * 0.45;
        return d < 1 ? flat(black, 0.3 - ((x - s[0]) + (y - s[1])) * 0.07) : d < 1.18 ? hex("#1f58b0") : 0;
      });
      dot(s[0] - 1.2, s[1] - 1.4, "#6a6290", 2);
    }
    path(bez([25, 48], [24, 37], [31, 32]), "#c4ecff", 2);
    path(bez([28, 63], [25.6, 60], [24.6, 55]), "#62bcf0");
    dot(25, 51, "#ffffff", 2);
    part(() => {
      ell(36, 28, 10, 7, tex(blue, grain(1.3, 0.16)));
      poly([[24.6, 27], [28, 24.6], [28, 30]], blue, 1);
      poly([[47.4, 27], [44, 24.6], [44, 30]], blue, 1);
    });
    ell(31.5, 29, 2.4, 2, "#14101c"); ell(40.5, 29, 2.4, 2, "#14101c");
    dot(30.6, 28, "#6a6290", 2); dot(39.6, 28, "#6a6290", 2);
    path(bez([29, 25], [34, 21.8], [41, 23.6]), "#c4ecff");
    poly([[34, 32], [38, 32], [36, 36]], ["#14101c", "#262036", "#40385a"], 1);
  }
  function face() {
    part(() => ell(36, 19, 7.5, 6, tex(black, grain(1.4, 0.3))));
    for (const x of [30.5, 41.5]) {
      ell(x, 18, 2.8, 3, K);
      ell(x, 18, 2.2, 2.4, ["#1f58b0", "#2f86d8", "#62bcf0", "#c4ecff"]);
      ell(x, 18.2, 1.3, 1.6, "#14101c");
      dot(x - 1, 17, "#ffffff", 2);
    }
    line(34, 15, 38, 15, "#6a6290", 2);
    line(36, 15, 36, 23, "#14101c");
  }

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const gap = f % 8 < 4 ? 3 : 0.6;
    at("legs", 0, 0, legs);
    for (const d of [-1, 1]) {
      const w = sw * d * 5 + sw * 3;
      const p = bez([36 + d * 5, 17], [36 + d * 25 + w, -5], [36 + d * 29 + w * 0.5, 30 - w * d], 18);
      part(() => {
        chain(p, 1.5, 1.4, (x, y, nx, ny, t) => {
          const u = (t * 9) % 1;
          return flat(u < 0.45 ? black : blue, lit(nx, ny) + 0.05);
        });
        for (let i = 2; i < p.length; i += 2) {
          ell(p[i][0], p[i][1], i % 4 ? 1.5 : 2, i % 4 ? 1.5 : 2, black);
          dot(p[i][0] - 0.8, p[i][1] - 0.8, "#6a6290", 2);
        }
      });
    }
    at("carapace", 0, 0, carapace);
    part(() => {
      chain(bez([33, 15], [28 - gap, 9], [35.5 - gap, 7]), 2.2, 1, black);
      chain(bez([39, 15], [44 + gap, 9], [36.5 + gap, 7]), 2.2, 1, black);
      path(bez([32, 13.6], [28.6 - gap, 10], [33 - gap, 7.6]), "#6a6290");
      path(bez([39, 13.6], [42.6 + gap, 10], [39 + gap, 7.6]), "#6a6290");
    });
    at("face", 0, 0, face);
    sparkle(30, 37, f, 3, "#c4ecff");
    sparkle(44, 56, f, 15, "#c4ecff");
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
return longhorn_beetle_hi;
}
]);
