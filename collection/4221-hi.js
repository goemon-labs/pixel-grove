window.pixelBatch("4221-hi",[
function(){
const calligrapher_hi = (() => {
  // 書道家　12fps・48コマ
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

  const skin = ["#c97a58", "#eaa47a", "#ffc99c", "#ffe2c2"];
  const hair = ["#140e1c", "#2a2038", "#463a5c", "#6c5e88"];
  const navy = ["#121a3e", "#1f2e64", "#30468c", "#4a66b4"];
  const white = ["#a9aecb", "#d2d6ea", "#f2f3fb", "#ffffff"];
  const red = ["#8a1220", "#c8262c", "#f4604a"];
  const K = "#251728", INK = "#17121f";
  const weave = (x, y) => (((Math.floor(PX(x)) + Math.floor(PX(y))) & 3) === 0 ? -0.14 : 0) + grain(0.6, 0.12)(x, y);
  function hands(p) {
    part(() => {
      ell(p[0], p[1], 3.2, 3, skin);
      for (const k of [-1.2, 0.4, 2]) line(p[0] - 2.4, p[1] + k, p[0] + 0.4, p[1] + k + 0.3, "#c97a58");
      dot(p[0] - 1.2, p[1] - 1.8, "#fff0dc", 2);
    });
  }
  function clothes() {
    part(() => {
      poly([[18, 46], [35, 46], [43, 65], [11, 65]], tex(navy.slice(0, 3), weave), 2);
      for (const [a, b] of [[22, 17], [27, 27], [32, 37]]) {
        line(a, 49, b, 64.6, "#121a3e", 2);
        line(a + 1, 49, b + 1, 64.6, "#4a66b4");
      }
      line(12, 64, 42, 64, "#30468c");
    });
    part(() => {
      for (const x of [17, 37]) { ell(x, 66, 6, 2.6, white); line(x - 3, 66.6, x + 4, 66.6, "#a9aecb"); line(x + 1, 64.4, x + 1.6, 66, "#8a1220"); }
    });
    part(() => poly([[18, 33], [35, 33], [37, 48], [16, 48]], tex(white, weave), 3));
    seg(16, 47, 37, 47, 1.8, 1.8, tex(["#121a3e", "#1f2e64", "#30468c"], weave));
    ell(27, 48, 2.4, 2, navy);
    line(26, 49, 24, 54, "#30468c", 2); line(28, 49, 30, 54, "#30468c", 2);
    path(bez([27, 33], [25, 37], [23.6, 41]), "#a9aecb"); path(bez([27, 33], [29, 37], [31.4, 41]), "#a9aecb");
    line(19, 34, 34, 45, "#c8262c", 2); line(20, 33.6, 35, 44.6, "#f4604a");
    line(34, 34, 19, 45, "#c8262c", 2); line(33, 33.6, 18, 44.6, "#f4604a");
  }
  function head() {
    part(() => ell(27, 22, 13, 12, skin));
    part(() => {
      const strand = streak(1.35, 0.5, 3);
      ell(26, 17, 14.5, 10, (x, y, nx, ny) => y > 17 && x > 19 ? 0 : tone(hair, nx, ny, strand(x, y)));
      poly([[13, 16], [22, 14], [20, 22], [18, 29], [15.6, 27], [14, 24]], tex(hair, strand), 2);
      poly([[19, 14], [42, 15], [40, 20], [36, 16], [32, 20], [29, 16], [22, 21], [22.6, 16.6]], tex(hair, strand), 1.5);
    });
    path(bez([16, 14], [20, 9], [29, 8.6]), "#8a7cac", 2); path(bez([30, 9], [36, 10], [39, 13]), "#6c5e88");
    part(() => {
      ell(15, 15, 3, 4, red);
      line(14, 13, 16, 17, "#f4604a"); dot(13.6, 13, "#ffb0a0", 2);
    });
    for (const x of [28, 37]) {
      ell(x, 23, 1.4, 2, "#1c1020");
      dot(x - 0.5, 22, "#ffffff", 2); dot(x + 0.5, 24, "#7a5a70");
    }
    path(bez([25.6, 20], [28, 18.8], [30.4, 19.8]), INK, 2); path(bez([34.6, 19.8], [37, 18.8], [39.4, 20]), INK, 2);
    ell(23.6, 27.6, 2.2, 1.2, "#ff9c90"); ell(38.6, 27.6, 1.6, 1.2, "#ff9c90");
    path(bez([31.6, 29], [33, 30], [34.6, 28.8]), "#8a3a30", 2);
    line(32.6, 25.6, 33.4, 26.4, "#c97a58", 2);
  }
  function brush() {
    const px = 31, py = 44;
    part(() => {
      seg(px, py + 13, px, py - 20, 2.4, 2.4, tex(["#6a3410", "#a8601c", "#d98e34", "#f8c066"], streak(1.57, 0.55, 3)));
      ell(px, py + 13, 2.8, 2.8, red);
      line(px, py + 15, px - 2, py + 19, "#c8262c", 2);
      dot(px - 1, py + 12, "#ffc0b0", 2);
    });
    part(() => {
      seg(px, py - 19, px, py - 23, 4.2, 4.2, ["#4a3420", "#8a6a3a", "#c8a860", "#f0d890"]);
      line(px - 4, py - 20, px + 4, py - 20, "#4a3420");
      line(px - 4, py - 22.4, px + 4, py - 22.4, "#f0d890");
    });
  }

  function scene(f, ph) {
    const u = (f + 20) % 48;
    const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const sw = u < 34 ? ease((u - 10) / 10) : 1 - ease((u - 34) / 14);
    const deg = a => a * Math.PI / 180;
    const a = deg(8 + sw * 105);
    const px = 31 + Math.round(sw * 4), py = 44;
    const P = d => [px + Math.sin(a) * d, py - Math.cos(a) * d];
    part(() => {
      const p = bez([20, 17], [6, 16], [8 - sw * 3, 36 + Math.sin(ph * 2) * 2], 14);
      chain(p, 5, 1.5, hair);
      path(p.slice(1, 13).map(q => [q[0] - 1.4, q[1] - 1]), "#8a7cac");
      path(p.slice(2, 14).map(q => [q[0] + 1.4, q[1]]), "#140e1c");
    });
    at("clothes", 0, 0, clothes);
    at("head", 0, 0, head);
    if (u >= 12 && u < 40) {
      const from = deg(8 + 105 * ease((u - 24) / 16));
      post(() => {
        for (let t = from; t <= a; t += 0.03) {
          const k = (t - from) / (a - from + 0.01);
          const r = 33 + Math.sin(t * 7) * 0.6;
          const x = px + Math.sin(t) * r, y = py - Math.cos(t) * r;
          ell(x, y, 0.8 + k * 2.8, 0.8 + k * 2.8, INK);
        }
        for (let t = from + 0.1; t <= a - 0.05; t += 0.03) {
          const k = (t - from) / (a - from + 0.01);
          for (const [o, c, gate] of [[2.4, "#6a6488", 0.45], [-1.2, "#463a5c", 0.38], [3.6, "#8a84a8", 0.66]]) {
            const r = 33 + Math.sin(t * 7) * 0.6 + o * k;
            if (nz(t * 14, o * 3) > gate) dot(px + Math.sin(t) * r, py - Math.cos(t) * r, c);
          }
        }
      }, false);
    }
    rot("brush", a, 31, 44, px - 31, 0, brush);
    part(() => {
      const b0 = P(25), b1 = P(29), b2 = P(37);
      const bend = Math.sin(a) * 2 * (sw > 0 && sw < 1 ? 1 : 0.3);
      seg(b0[0], b0[1], b1[0], b1[1], 4, 5, ["#8a7a6a", "#c8bca8", "#f2e9d8", "#fffaf0"]);
      const tip = [b2[0] - bend, b2[1] + bend];
      seg(b1[0], b1[1], tip[0], tip[1], 5, 0.8, [INK, "#2a2038", "#463a5c"]);
      for (const k of [-2.6, 0, 2.4]) {
        const nx = Math.cos(a) * k, ny = Math.sin(a) * k;
        line(b0[0] + nx, b0[1] + ny, b1[0] + nx * 1.2, b1[1] + ny * 1.2, "#c8bca8");
        line(b1[0] + nx, b1[1] + ny, tip[0], tip[1], "#6c5e88");
      }
    });
    const h1 = P(-4), h2 = P(8);
    part(() => {
      chain([[19, 37], [21, 47], h1], 4.4, 3.4, tex(white, weave));
      path(bez([18, 40], [19, 47], [h1[0] - 1, h1[1] + 1]), "#a9aecb");
    });
    hands(h1);
    part(() => {
      chain([[34, 36], [40, 40 + sw * 4], h2], 4.4, 3.2, tex(white, weave));
      path(bez([36, 36], [40, 39 + sw * 4], [h2[0], h2[1] - 1]), "#ffffff");
      path(bez([35, 39], [39, 43 + sw * 4], [h2[0] - 1, h2[1] + 1.6]), "#a9aecb");
    });
    hands(h2);
    if (u >= 17 && u < 34) {
      const t = (u - 17) / 17;
      for (const d of [[57, 50, 9, 6], [50, 57, 4, 9], [62, 40, 5, -4], [59, 58, 7, 8], [44, 61, -3, 6]]) {
        const x = d[0] + d[2] * t, y = Math.min(d[1] + d[3] * t + t * t * 3, 67), r = 2.2 * (1 - t * 0.6);
        post(() => {
          ell(x, y, r, r, INK);
          ell(x - d[2] * 0.2, y - d[3] * 0.2, r * 0.45, r * 0.45, INK);
          dot(x - r * 0.4, y - r * 0.4, "#6a6488");
        }, false);
      }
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
return calligrapher_hi;
},
function(){
const gyoji_referee_hi = (() => {
  // 相撲の行司　12fps・48コマ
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

  const skin = ["#c97a58", "#eaa47a", "#ffc99c", "#ffe2c2"];
  const gold = ["#8a5408", "#c48a10", "#f0b81e", "#ffdc50", "#fff4a8"];
  const purple = ["#2e1450", "#4c2278", "#6e36a4", "#9656cc"];
  const black = ["#0e0a16", "#221a30", "#3a2e50", "#665884"];
  const red = ["#8a1220", "#c8262c", "#f4604a", "#ffa080"];
  const K = "#251728";
  // 金襴：紫地に金の菱と丸紋
  const brocade = (x, y, nx, ny) => {
    const u = ((x + y) % 8 + 8) % 8, v = ((x - y) % 8 + 8) % 8;
    const du = Math.min(u, 8 - u), dv = Math.min(v, 8 - v);
    const cu = u - 4, cv = v - 4, d = Math.hypot(cu, cv);
    if (du < 0.55 && dv < 0.55) return "#fff4a8";
    if (du + dv < 1.8) return "#f0b81e";
    if (d < 0.8) return "#ffdc50";
    if (d > 1.6 && d < 2.2) return "#c48a10";
    const weft = (Math.floor(PX(y)) & 1) * 0.07;
    return flat(purple, 0.56 - nx * 0.45 - ny * 0.5 - (x - 30) * 0.008 - (y > 62 ? 0.18 : 0) - weft);
  };
  function robe() {
    part(() => {
      poly([[19, 46], [43, 46], [49, 65], [13, 65]], brocade);
      for (const [a, b, c, d] of [[31, 52, 31, 65], [24, 50, 20, 64], [38, 50, 42, 64]]) { line(a, b, c, d, "#2e1450", 2); line(a + 0.8, b, c + 0.8, d, "#9656cc"); }
      line(13.6, 64.4, 48.4, 64.4, "#f0b81e", 2);
    });
    part(() => {
      for (const x of [21, 41]) { ell(x, 66, 6, 2.6, ["#a9aecb", "#d2d6ea", "#ffffff"]); line(x - 4, 66.8, x + 4, 66.8, "#a9aecb"); }
    });
    part(() => poly([[20, 34], [42, 34], [43, 49], [19, 49]], brocade));
    part(() => poly([[25, 34], [31, 44], [37, 34]], ["#d2d6ea", "#ffffff"], 2));
    line(24, 34, 31, 46, "#f0b81e", 2); line(38, 34, 31, 46, "#f0b81e", 2);
    line(25.4, 34, 31.4, 44, "#c8262c");
    part(() => {
      seg(19, 48, 43, 48, 2.4, 2.4, tex(gold, (x, y) => (x * 1.4 % 2 < 0.6 ? -0.2 : 0)));
      line(19, 48, 43, 48, "#c48a10");
      ell(31, 48, 2.6, 2.2, red); dot(30, 47, "#ffc0a0", 2);
    });
    part(() => poly([[20, 35], [12, 41], [9.6, 47], [7, 53], [16, 56], [19, 50], [22, 44]], brocade));
    line(7, 53, 16, 56, "#ffdc50", 2);
    path(bez([19, 37], [13, 44], [11, 51]), "#9656cc");
    part(() => {
      ell(11, 56, 3, 3, skin);
      for (const k of [-1.4, 0.2, 1.6]) line(11 + k, 57, 11 + k - 0.3, 59, "#c97a58");
    });
  }
  function head() {
    part(() => ell(30, 25, 12.5, 11, skin));
    part(() => {
      const strand = streak(1.57, 0.4, 3);
      poly([[17, 20], [22, 17], [21, 31], [18, 29]], tex(black, strand), 1.5);
      poly([[38, 17], [43, 20], [42, 29], [39, 31]], tex(black, strand), 1.5);
    });
    part(() => {
      const lacquer = grain(0.9, 0.12);
      poly([[18, 19], [19, 10], [21, 6.4], [24, 4], [28.6, 3], [33, 3], [37, 4.4], [40, 7], [41.4, 12], [42, 19], [30, 16]], tex(black, lacquer), 4);
      path(bez([21, 13], [21.4, 6], [29, 4.8]), "#8a7cac", 2);
      path(bez([33, 4.6], [39, 8], [39.6, 14]), "#3a2e50");
      seg(18, 18, 42, 18, 1.8, 1.8, black);
      line(19, 17, 41, 17, "#665884");
      ell(30, 10, 2.2, 2.2, gold); ell(30, 10, 1, 1, "#c8262c");
    });
    path(bez([19, 20], [19.6, 30], [25, 35]), "#f4f0ff", 2); path(bez([41, 20], [40.4, 30], [35, 35]), "#f4f0ff", 2);
    ell(30, 36.4, 1.4, 1.1, "#ffffff");
    line(30, 36.4, 28.4, 39, "#ffffff", 2); line(30, 36.4, 31.6, 39, "#d8d4f0", 2);
    for (const x of [25, 35]) {
      ell(x, 25, 1.4, 1.9, "#1c1020");
      dot(x - 0.5, 24.2, "#ffffff", 2); dot(x + 0.5, 26, "#7a5a70");
    }
    path(bez([21.6, 22.4], [24, 20.4], [27.4, 21]), "#140e1c", 2); path(bez([32.6, 21], [36, 20.4], [38.4, 22.4]), "#140e1c", 2);
    ell(21, 29.8, 2.2, 1.2, "#ff9c90"); ell(39, 29.8, 2.2, 1.2, "#ff9c90");
    line(29.6, 27.8, 30.4, 28.4, "#c97a58", 2);
  }
  function gunbai() {
    const hx = 49, hy = 47;
    part(() => {
      seg(hx, hy + 6, hx + 3, hy - 12, 1.6, 1.6, ["#4a2008", "#8a4a14", "#c07a28", "#e8a850"]);
      for (let k = 0; k < 4; k++) line(hx - 1.2 + k * 0.45, hy + 3 - k * 2.6, hx + 1.8 + k * 0.45, hy + 2 - k * 2.6, "#c8262c");
    });
    const fx = hx + 5, fy = hy - 20;
    part(() => {
      ell(fx, fy - 4, 10, 9, gold);
      ell(fx - 1, fy + 5, 7.5, 6.5, gold);
    });
    const lacquer = tex(black, grain(0.7, 0.14));
    ell(fx, fy - 4, 8, 7, lacquer);
    ell(fx - 1, fy + 5, 5.5, 4.5, lacquer);
    ell(fx, fy - 3, 3.8, 3.8, "#ffdc50");
    ell(fx, fy - 3, 3, 3, red);
    dot(fx - 1.2, fy - 4.4, "#ffd0c0", 2);
    path(bez([fx - 6.4, fy - 4], [fx - 6, fy - 9.6], [fx, fy - 10]), "#ffffff");
    for (let a = 0; a < 10; a++) dot(fx + Math.cos(a * 0.628) * 9.2, fy - 4 + Math.sin(a * 0.628) * 8.2, "#8a5408", 2);
    for (const [x, y] of [[fx + 5, fy - 2], [fx - 4, fy + 6], [fx + 1, fy + 6.6]]) { dot(x, y, "#f0b81e", 2); }
  }
  const mouth = open => {
    if (open) { ell(30, 32, 2.2, 1.9, "#6a1a1e"); ell(30, 33, 1.4, 0.8, "#e8606a"); line(28.8, 30.8, 31.2, 30.8, "#ffffff"); }
    else path(bez([27.8, 31.6], [30, 32.8], [32.2, 31.6]), "#8a3a30", 2);
  };

  function scene(f, ph) {
    const lift = Math.max(0, Math.min(1, 0.5 - 0.85 * Math.cos(ph)));
    const L = Math.round(lift * 11);
    at("robe", 0, 0, robe);
    at("head", 0, 0, head);
    const open = f % 24 < 12;
    at("mouth" + (open ? 1 : 0), 0, 0, () => mouth(open), false);
    const hx = 49, hy = 47 - L;
    part(() => {
      chain([[40, 37], [47, 44 - L * 0.4], [hx, hy]], 4.6, 4, tex(gold, (x, y) => (((x + y) % 3 + 3) % 3 < 0.8 ? -0.18 : 0)));
    });
    part(() => poly([[41, 37], [49, 41 - L * 0.5], [47, 54 - L * 0.7], [40, 48 - L * 0.3]], brocade));
    line(49, 41 - L * 0.5, 47, 54 - L * 0.7, "#ffdc50", 2);
    at("gunbai", 0, -L, gunbai);
    part(() => {
      ell(hx + 0.5, hy, 3.4, 3.2, skin);
      for (const k of [-1.2, 0.4, 2]) line(hx - 1.6, hy + k, hx + 1.4, hy + k + 0.2, "#c97a58");
    });
    const t = Math.sin(ph - 1) * 3;
    part(() => {
      const a = [[hx, hy + 7], [hx - 2 + t, hy + 12], [hx - 2 + t * 1.5, hy + 15]];
      const b = [[hx + 1, hy + 7], [hx + 5 + t * 0.6, hy + 11], [hx + 6 + t, hy + 14]];
      chain(a, 1, 2.6, red);
      chain(b, 1, 2.4, red);
      for (const p of [a, b]) for (const k of [-1.2, 0, 1.2]) line(p[1][0] + k * 0.5, p[1][1], p[2][0] + k * 1.4, p[2][1] + 2, k ? "#8a1220" : "#ffa080");
      ell(hx, hy + 7, 2, 2, gold);
      dot(hx - 0.8, hy + 6.2, "#ffffff", 2);
    });
    sparkle(hx + 11, hy - 29, f, 4);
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
return gyoji_referee_hi;
},
function(){
const yamabushi_hi = (() => {
  // 山伏　12fps・48コマ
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

  const skin = ["#b86a48", "#dc946a", "#f8ba8c", "#ffd8b4"];
  const white = ["#9ca2c4", "#c8cde4", "#eceef8", "#ffffff"];
  const black = ["#0e0a16", "#221a30", "#3a2e50", "#665884"];
  const orange = ["#a83c08", "#e06410", "#ff9428", "#ffc468"];
  const gold = ["#8a5408", "#c48a10", "#f0b81e", "#ffdc50", "#fff4a8"];
  const shell = ["#a8663c", "#d49a66", "#f2c692", "#ffe8c4", "#fff8ea"];
  const K = "#251728";
  const linen = (x, y) => (((Math.floor(PX(x)) + 2 * Math.floor(PX(y))) % 5) === 0 ? -0.12 : 0) + grain(0.6, 0.12)(x, y);
  function staff() {
    part(() => {
      seg(8, 19, 8, 67, 1.4, 1.4, tex(["#4a2a14", "#7a4a20", "#b07c3c", "#d8a860"], streak(1.57, 0.6, 3)));
      for (const y of [30, 52]) line(6.6, y, 9.4, y, "#ffdc50", 2);
      seg(8, 64, 8, 68, 1.6, 1, gold);
    });
    part(() => {
      scan(2, 4, 14, 18, (x, y) => {
        const d = Math.hypot((x - 8) / 5.8, (y - 11) / 7.2);
        return d <= 1 && d > 0.66 ? flat(gold, 0.55 - (x - 8) * 0.05 - (y - 11) * 0.045 + (d > 0.88 ? 0.12 : -0.08)) : 0;
      });
      seg(8, 5, 8, 17, 0.8, 0.8, gold);
      ell(8, 5, 1.8, 2, gold); ell(8, 18, 2.6, 1.8, gold);
      dot(7.2, 4, "#ffffff", 2);
    });
  }
  function rings(j) {
    for (const x of [4, 12]) part(() => scan(x - 4, 13, x + 4, 22, (X, Y) => {
      const d = Math.hypot(X - x - (x < 8 ? j : -j) * 0.5, Y - 17);
      return d <= 3 && d > 1.6 ? flat(gold, 0.66 - (X - x) * 0.1 - (Y - 17) * 0.12) : 0;
    }), "#6a3a08");
  }
  function body() {
    for (const x of [20, 34]) part(() => {
      seg(x, 56, x, 62, 4, 3.4, tex(white, linen));
      for (const y of [58, 60.4]) line(x - 3.6, y, x + 3.6, y + 0.6, "#9ca2c4");
      ell(x + 1, 66, 5.5, 2.4, tex(["#5a3414", "#8a5a24", "#bc8c44", "#e0b868"], (u, v) => (u * 1.3 % 2 < 0.7 ? -0.3 : 0.06)));
      line(x - 2, 63.6, x + 1, 65.4, "#5a3414", 2); line(x + 4, 63.6, x + 1, 65.4, "#5a3414", 2);
    });
    part(() => {
      poly([[17, 44], [36, 44], [42, 58], [29, 59], [27, 54], [25, 59], [12, 58]], tex(white.slice(0, 3), linen), 2);
      for (const [a, b, c, d] of [[21, 47, 18, 57], [33, 47, 36, 57], [24, 48, 22.6, 57.6], [30, 48, 32, 57.6]]) { line(a, b, c, d, "#9ca2c4", 2); line(a + 0.8, b, c + 0.8, d, "#ffffff"); }
    });
    part(() => poly([[17, 33], [35, 33], [38, 47], [15, 47]], tex(white, linen)));
    part(() => {
      seg(15, 46, 38, 46, 2, 2, black);
      line(16, 45, 37, 45, "#665884");
      ell(27, 47, 2.2, 1.8, black);
      line(26, 48, 24, 53, "#221a30", 2); line(28, 48, 29.6, 53, "#221a30", 2);
    });
    line(21, 33, 24, 44, "#c48a10", 2); line(22.4, 33, 25.4, 44, "#ffdc50");
    line(35, 33, 31, 44, "#c48a10", 2); line(33.6, 33, 29.6, 44, "#ffdc50");
    for (const p of [[22, 37], [23, 43], [33, 37], [32, 43]]) {
      part(() => {
        ell(p[0], p[1], 3, 3, tex(orange, grain(2, 0.5)));
        for (let a = 0; a < 12; a++) dot(p[0] + Math.cos(a * 0.524) * 3.4, p[1] + Math.sin(a * 0.524) * 3.4, a > 5 && a < 11 ? "#ffc468" : "#e06410");
        dot(p[0] - 1.2, p[1] - 1.2, "#ffe4a8", 2);
      }, "#5a1e04");
    }
    part(() => {
      chain([[18, 36], [11, 44], [9, 41]], 4.4, 3, tex(white, linen));
      path(bez([17, 39], [12, 46], [8, 44]), "#9ca2c4");
    });
    part(() => {
      ell(8.5, 40, 3, 3, skin);
      for (const k of [-1.2, 0.4, 1.8]) line(6.4, 40 + k, 9.6, 40 + k + 0.2, "#b86a48");
    });
  }
  function head(puff) {
    part(() => ell(27, 22, 12.5, 11.5, skin));
    part(() => {
      const strand = streak(1.3, 0.5, 3);
      ell(24, 20, 12.5, 11, (x, y, nx, ny) => (y > 16 && x > 20) ? 0 : tone(black, nx, ny, strand(x, y)));
      poly([[13, 18], [21, 17], [20.6, 25], [20, 31], [16.6, 30], [14, 28]], tex(black, strand), 2);
    });
    path(bez([15, 17], [18, 11], [26, 10]), "#8a7cac");
    part(() => {
      poly([[27, 8], [32, 6], [37, 8], [38, 14], [32, 15], [27, 13]], tex(black, grain(1.1, 0.14)), 2.5);
      for (const x of [29.6, 32.4, 35.2]) line(x, 7, x + 0.6, 14, "#0e0a16");
    });
    path(bez([29, 9], [31, 7.4], [34, 8]), "#8a7cac", 2);
    line(27, 14, 16, 16, "#c48a10", 2); line(38, 14, 39, 19, "#c48a10", 2);
    path(bez([26.6, 19], [29, 19.6], [31.4, 22]), "#140e1c", 2); path(bez([36.4, 21.4], [38, 19.4], [40, 19.6]), "#140e1c", 2);
    path([[28.6, 23], [31, 24], [28.8, 25.4]], "#140e1c", 2);
    path(bez([37, 23.6], [38.2, 22.6], [39.8, 23]), "#140e1c", 2);
    ell(25, 28, 2.6 + puff * 0.7, 2 + puff * 0.5, ["#e86c68", "#ff8c82", "#ffb0a4"]);
    dot(24, 27, "#ffd0c4", 2);
    line(34.4, 26, 35.4, 27, "#b86a48", 2);
  }
  function conch() {
    part(() => {
      poly([[34, 29], [37, 27.4], [40, 26], [45, 23], [49, 23.4], [53, 25], [55, 33], [54, 38], [52, 42], [48.6, 41.6], [45, 40], [39, 34], [34, 32]], tex(shell, grain(1.0, 0.18)), 3.5);
      for (const [a, b, c] of [[[40, 27], [42.4, 31], [41, 35]], [[45, 24], [47, 31], [44, 39]], [[50, 25], [52, 32], [48, 40]]]) {
        path(bez(a, b, c), "#a8663c", 2);
        path(bez([a[0] + 1, a[1]], [b[0] + 1, b[1]], [c[0] + 1, c[1]]), "#fff8ea");
      }
      for (const d of [[42, 29], [47, 28], [47, 34], [42, 33], [51, 29], [50, 37]]) {
        ell(d[0], d[1], 1.3, 1.2, ["#8a4a24", "#b8703c", "#d89458"]);
        dot(d[0] - 0.6, d[1] - 0.6, "#ffe8c4");
      }
    });
    part(() => {
      ell(53, 34, 4.5, 9, shell);
      ell(54, 34.5, 2.8, 6.8, ["#6a2414", "#8a3420", "#c86048", "#f49a7c"]);
      path(bez([52.4, 27], [49.4, 34], [52.4, 41.6]), "#fff8ea");
    });
    part(() => {
      seg(33, 30, 36, 30, 1.4, 1.4, gold);
    });
    path(bez([37, 33], [42, 40], [48, 40.6]), "#c48a10", 2);
  }

  function scene(f, ph) {
    at("staff", 0, 0, staff);
    const j = Math.round(Math.sin(ph * 4));
    at("rings" + j, 0, 0, () => rings(j));
    at("body", 0, 0, body);
    const puff = (f % 24) < 16 ? 1 : 0;
    at("head" + puff, 0, 0, () => head(puff));
    at("conch", 0, 0, conch);
    part(() => {
      chain([[33, 38], [42, 44], [44, 38]], 4.4, 3, tex(white, linen));
      path(bez([33, 41], [42, 48], [46.4, 40]), "#9ca2c4");
    });
    part(() => {
      ell(44, 37, 3.6, 3.4, skin);
      for (const k of [-1.4, 0.2, 1.8]) line(43, 37 + k, 46.4, 36.6 + k, "#b86a48");
    });
    for (let k = 0; k < 3; k++) {
      const t = (f / 24 + k / 3) % 1, r = 4 + t * 9;
      post(() => scan(54, 34 - r - 1, 54 + r + 1, 34 + r + 1, (x, y) => {
        const d = Math.hypot(x - 54, y - 34), a = Math.atan2(y - 34, x - 54);
        if (Math.abs(d - r) > 0.85 || Math.abs(a) > 1.05 || x <= 58) return 0;
        return hex(d < r - 0.25 ? "#fff6b0" : t < 0.5 ? "#ffe04a" : "#ffb22a");
      }), "#8a4a10");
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
return yamabushi_hi;
},
function(){
const chocolatier_hi = (() => {
  // ショコラティエ　12fps・48コマ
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

  const skin = ["#c97a58", "#eaa47a", "#ffc99c", "#ffe2c2"];
  const hair = ["#5a2a14", "#86431c", "#b4642a", "#dc8c42"];
  const white = ["#a9aecb", "#d2d6ea", "#f2f3fb", "#ffffff"];
  const brown = ["#3a1c14", "#5e2e1c", "#844428", "#aa603a"];
  const choco = ["#2c120c", "#4a2012", "#6e321a", "#984c26", "#d08850"];
  const silver = ["#6a7090", "#949cba", "#bec6dc", "#e4e9f6", "#ffffff"];
  const K = "#251728";
  const cloth = (x, y) => (((Math.floor(PX(x)) + Math.floor(PX(y))) & 3) === 0 ? -0.12 : 0);
  function body() {
    part(() => {
      poly([[22, 32], [48, 32], [52, 50], [19, 50]], tex(white, cloth));
      for (const y of [38, 42]) { ell(24.6, y, 0.8, 0.8, "#d2d6ea"); dot(24.2, y - 0.4, "#ffffff"); }
    });
    part(() => poly([[27, 37], [43, 37], [45, 52], [25, 52]], tex(brown, cloth), 2));
    line(28, 37, 24, 32, "#844428", 2); line(42, 37, 46, 32, "#844428", 2);
    line(30, 42, 40, 42, "#3a1c14"); path([[31, 43], [31.4, 47], [38.6, 47], [39, 43]], "#aa603a", 2);
    for (let x = 28; x <= 42; x += 1.6) dot(x, 38.6, "#d08850");
    part(() => {
      poly([[31, 32], [35, 36], [39, 32]], ["#9a141c", "#c8262c", "#f4604a"], 1.5);
      ell(35, 34.4, 1.2, 1.2, "#e83c34"); line(35, 35, 33.4, 38.6, "#c8262c", 2); line(35, 35, 36.8, 38.4, "#9a141c", 2);
    });
  }
  function head(blink) {
    part(() => ell(35, 23, 12, 10.5, skin));
    part(() => {
      const strand = streak(1.25, 0.5, 3);
      ell(35, 19, 13.5, 8, (x, y, nx, ny) => y > 19 ? 0 : tone(hair, nx, ny, strand(x, y)));
      poly([[22, 18], [27, 17], [26, 23], [25, 29], [22, 26]], tex(hair, strand), 2);
      poly([[43, 17], [48, 18], [48.4, 22], [48, 26], [45, 29], [44.6, 23]], tex(hair, strand), 2);
      poly([[25, 18], [34, 16], [31, 19], [28, 22]], tex(hair, strand), 1.4);
    });
    path(bez([23, 17], [26, 14.6], [31, 14.6]), "#f4b060");
    part(() => {
      const fold = streak(1.57, 0.16, 1.4);
      part(() => ell(29, 9, 6.5, 5.5, tex(white, fold)), "#a9aecb");
      part(() => ell(41, 9, 6.5, 5.5, tex(white, fold)), "#a9aecb");
      part(() => ell(35, 8, 7.5, 6, tex(white, fold)), "#a9aecb");
      part(() => poly([[26, 11], [44, 11], [43, 17], [27, 17]], tex(white, fold), 2), "#a9aecb");
    });
    line(27.6, 14, 42.4, 14, "#a9aecb", 2);
    for (const x of [31, 35, 39]) line(x, 10, x, 13.4, "#d2d6ea", 2);
    for (const x of [31, 40]) {
      if (blink) { path(bez([x - 2, 23], [x, 25], [x + 2, 23]), "#1c1020", 2); continue; }
      ell(x, 23, 1.4, 1.9, "#1c1020");
      dot(x - 0.5, 22.2, "#ffffff", 2); dot(x + 0.5, 24, "#7a5a70");
    }
    path(bez([28.4, 20], [31, 18.8], [33.4, 19.8]), "#86431c", 2); path(bez([37.6, 19.8], [40, 18.8], [42.6, 20]), "#86431c", 2);
    ell(27, 27.8, 2.2, 1.2, "#ff9c90"); ell(44, 27.8, 2.2, 1.2, "#ff9c90");
    path(bez([32.4, 28.6], [35, 31.6], [37.6, 28.6]), "#8a3a30", 2);
    line(35, 25.4, 36, 26.4, "#c97a58", 2);
  }
  function table() {
    for (const x of [11, 58]) part(() => {
      seg(x, 57, x, 66, 2.4, 2, silver);
      line(x - 0.8, 58, x - 0.8, 65.6, "#ffffff");
    });
    part(() => poly([[11, 45], [61, 45], [68, 57], [4, 57]], (x, y) => {
      const s = (x + y * 2) % 23;
      let v = 0.56 + (y - 45) * 0.012 + (nz(x * 0.2, y * 2.6) - 0.5) * 0.24;
      if (s < 4) v += 0.34; else if (s > 9 && s < 10.5) v += 0.18;
      return flat(silver.slice(0, 4), v);
    }, 1));
    line(11.6, 45.4, 60.4, 45.4, "#ffffff");
    part(() => poly([[4, 58], [68, 58], [68, 62], [4, 62]], tex(silver.slice(0, 4), streak(0, 0.3, 3)), 1.5));
    line(4.6, 58.4, 67.4, 58.4, "#ffffff", 2);
    part(() => {
      ell(35, 52, 24, 5, (x, y, nx, ny) => {
        const gl = Math.sin(x * 0.5 + Math.sin(y * 1.1) * 2);
        return flat(choco.slice(0, 4), (ny < -0.45 ? 0.3 : ny > 0.55 ? 0.78 : 0.52) + (gl > 0.86 ? 0.2 : 0));
      });
      ell(13, 54, 5, 2, choco.slice(1, 5));
    });
    path(bez([14, 51], [24, 47.8], [34, 48.4]), "#d08850");
    line(16, 52, 22, 50, "#e8a870", 2); line(46, 55, 53, 54, "#e8a870", 2);
    dot(12, 53, "#f8c890", 2);
  }
  function tool(dir) {
    const sx = 35;
    part(() => {
      seg(sx + dir * 2, 48, sx - dir * 4, 38, 1.8, 2.2, ["#8a5418", "#c08030", "#eab058", "#ffd890"]);
      for (const t of [0.55, 0.8]) dot(sx + dir * 2 - dir * 6 * t, 48 - 10 * t, "#8a5418", 2);
    });
    part(() => {
      poly([[sx - 7, 52], [sx - 5, 45], [sx + 6, 45], [sx + 8, 52]], (x, y) => {
        const s = ((x - sx + y) % 11 + 11) % 11;
        return flat(silver, s < 2.4 ? 0.95 : y > 49 ? 0.34 : 0.62 - (x - sx) * 0.012);
      }, 1);
      line(sx - 6, 52, sx + 7, 52, "#4a2012", 2);
      line(sx - 4.6, 45.6, sx + 5.6, 45.6, "#ffffff");
    });
    part(() => {
      seg(sx + dir * 9, 52, sx + dir * 11, 53, 2.2, 1.4, choco.slice(2));
      dot(sx + dir * 9, 51, "#f8c890", 2);
    });
  }

  function scene(f, ph) {
    at("body", 0, 0, body);
    const blink = f > 44;
    at("head" + (blink ? 1 : 0), 0, 0, () => head(blink));
    at("table", 0, 0, table);
    const sx = 35 + Math.round(Math.sin(ph * 2) * 12);
    const dir = Math.cos(ph * 2) > 0 ? 1 : -1;
    for (const k of [0, 1]) {
      const wx = sx - dir * (10 + k * 7);
      if (wx < 15 || wx > 55) continue;
      part(() => chain(bez([wx - dir * 4, 49], [wx + dir * 4, 51 - k], [wx - dir * 2, 55], 10), 2.2 - k * 0.6, 1.2, choco.slice(1)), "#2c120c");
      path(bez([wx - dir * 3, 48.4], [wx + dir * 2.4, 49.6 - k], [wx + dir * 1.6, 52]), "#f8c890");
    }
    at("tool" + dir, sx - 35, 0, () => tool(dir));
    const h = [sx - dir * 4, 37];
    for (const [a, b, c] of [[[47, 35], [55, 42], [h[0] + 3, h[1]]], [[23, 35], [15, 42], [h[0] - 3, h[1] + 1]]]) {
      part(() => {
        chain([a, b, c], 4.2, 3, tex(white, cloth));
        path(bez([a[0], a[1] + 2.4], [b[0], b[1] + 3], [c[0], c[1] + 2]), "#a9aecb");
        ell(c[0] + (b[0] - c[0]) * 0.18, c[1] + (b[1] - c[1]) * 0.18, 2.4, 2.4, ["#c8262c", "#e84c40", "#f4806a"]);
      });
    }
    part(() => {
      ell(h[0] - 2.5, h[1], 3.2, 3, skin);
      ell(h[0] + 2.5, h[1] - 0.5, 3.2, 3, skin);
      for (const k of [-1, 0.8]) { line(h[0] - 4.6, h[1] + k, h[0] - 1.4, h[1] + k + 0.6, "#c97a58"); line(h[0] + 1.4, h[1] + k + 0.2, h[0] + 4.6, h[1] + k - 0.6, "#c97a58"); }
    });
    sparkle(17, 50, f, 0, "#fff2c0");
    sparkle(53, 51, f, 12, "#fff2c0");
    sparkle(58, 20, f, 7);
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
return chocolatier_hi;
},
function(){
const tengu_yokai_hi = (() => {
  // 大天狗　12fps・48コマ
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

  const red = ["#7a1014", "#ac1c1c", "#d83428", "#f4563c", "#ff8a66"];
  const wing = ["#14101e", "#241e36", "#3a3254", "#574c78"];
  const white = ["#9ca2c4", "#c8cde4", "#eceef8", "#ffffff"];
  const green = ["#1c5224", "#2c7a2c", "#48a438", "#80cc48", "#c4ee78"];
  const orange = ["#a83c08", "#e06410", "#ff9428", "#ffc468"];
  const black = ["#0e0a16", "#221a30", "#3a2e50", "#665884"];
  const K = "#251728";
  const linen = (x, y) => (((Math.floor(PX(x)) + 2 * Math.floor(PX(y))) % 5) === 0 ? -0.12 : 0);
  function legs() {
    for (const x of [26, 39]) part(() => {
      seg(x, 52, x, 59, 3.6, 3, tex(white, linen));
      line(x - 3, 55, x + 3, 56, "#9ca2c4"); line(x - 3, 57.6, x + 3, 58.4, "#9ca2c4");
      seg(x - 4, 62, x + 4, 62, 1.4, 1.4, tex(["#6a3410", "#a8601c", "#d98e34", "#f4b860"], streak(0, 0.5, 3)));
      poly([[x - 2, 63], [x + 2, 63], [x + 2, 66], [x - 2, 66]], ["#6a3410", "#a8601c", "#c87a28"], 1);
      line(x - 2, 60, x, 61.6, "#c8262c", 2); line(x + 2, 60, x, 61.6, "#c8262c", 2);
    });
    part(() => {
      poly([[23, 44], [41, 44], [46, 55], [34, 56], [32, 52], [30, 56], [18, 55]], tex(["#2e1450", "#4c2278", "#6e36a4", "#8a4cbc"], linen), 2);
      for (const [a, b] of [[25, 21], [28, 26.6], [36, 37.4], [39, 43]]) { line(a, 46, b, 55, "#2e1450", 2); line(a + 0.8, 46, b + 0.8, 55, "#8a4cbc"); }
    });
  }
  function robe() {
    part(() => poly([[23, 33], [41, 33], [43, 46], [21, 46]], tex(white, linen)));
    part(() => {
      seg(21, 45, 43, 45, 2, 2, black);
      line(22, 44, 42, 44, "#665884");
    });
    line(27, 34, 29, 43, "#c48a10", 2); line(38, 34, 36, 43, "#c48a10", 2);
    line(28, 34, 30, 43, "#ffdc50"); line(37, 34, 35, 43, "#ffdc50");
    for (const p of [[27, 37], [28, 42], [38, 37], [37, 42]]) part(() => {
      ell(p[0], p[1], 2.6, 2.6, tex(orange, grain(2, 0.5)));
      for (let a = 0; a < 10; a++) dot(p[0] + Math.cos(a * 0.628) * 3, p[1] + Math.sin(a * 0.628) * 3, a > 4 && a < 9 ? "#ffc468" : "#e06410");
      dot(p[0] - 1, p[1] - 1, "#ffe4a8", 2);
    }, "#5a1e04");
  }
  function head() {
    const mane = streak(1.1, 0.34, 2.6);
    part(() => {
      ell(30, 23, 12.5, 12.5, tex(white, mane));
      for (const p of [[21, 30], [23, 34], [42, 32], [20, 24]]) ell(p[0], p[1], 3.8, 3.8, tex(white, mane));
      for (const [a, b, c] of [[[24, 14], [17, 20], [20, 29]], [[22, 18], [19, 28], [24, 35]], [[20, 24], [17, 30], [20, 33]]]) path(bez(a, b, c), "#9ca2c4");
    });
    part(() => ell(33, 24, 11, 11, tex(red, grain(0.8, 0.14))));
    part(() => {
      poly([[20, 16], [24, 13], [30, 11], [38, 13], [44, 16], [36, 17], [31, 15], [26, 20]], tex(white, mane), 2);
    });
    part(() => {
      poly([[30, 8], [33, 5], [38, 7], [39, 13], [34, 14], [30, 12]], tex(black, grain(1.1, 0.14)), 2.4);
      line(33, 6, 34, 13, "#0e0a16");
    });
    path(bez([31, 8.4], [33, 6.2], [36.4, 7]), "#8a7cac", 2);
    line(26, 14, 30.6, 12, "#c8262c"); line(39, 12, 41, 15, "#c8262c");
    path(bez([25.6, 17], [29, 17.6], [32.4, 21.4]), "#ffffff", 2); path(bez([26, 18.6], [28.6, 19.4], [31, 21]), "#c8cde4", 2);
    path(bez([39.6, 21], [41, 18], [45, 17.6]), "#ffffff", 2); path(bez([40.4, 21.6], [42, 20], [44, 19.4]), "#c8cde4", 2);
    for (const x of [29, 40]) {
      ell(x, 23.5, 2.5, 2.1, K);
      ell(x, 23.5, 1.6, 1.3, ["#e0a000", "#ffd830", "#fff080"]);
      ell(x + 0.6, 23.5, 0.6, 1, "#1c1020");
      dot(x - 0.8, 22.8, "#ffffff", 2);
    }
    part(() => {
      poly([[26, 30], [33, 31], [41, 30], [39, 36], [37, 34.6], [35, 34], [33, 40], [31.4, 36], [29, 34]], tex(white, streak(1.57, 0.44, 2.6)), 1.8);
      line(33, 35, 33, 39, "#9ca2c4"); line(28.6, 32, 30, 34, "#9ca2c4"); line(39, 32, 37.6, 34.4, "#9ca2c4");
    });
    path(bez([29.6, 31], [34.6, 32.2], [39.4, 30.8]), "#5a0c10", 2);
    for (const x of [31, 37]) poly([[x - 0.8, 31.4], [x + 0.8, 31.4], [x, 33.6]], "#ffffff");
    part(() => {
      seg(36, 27, 50, 27, 3, 2.8, tex(red, grain(0.8, 0.14)));
      ell(50, 27, 3.6, 3.4, tex(red, grain(0.8, 0.14)));
      path(bez([37, 25], [43, 24.6], [49, 24.4]), "#ff8a66");
      dot(49, 25.6, "#ffc0a0", 2); dot(50.4, 24.8, "#fff0e0", 2);
    });
    line(37, 29.6, 46, 29.8, "#ac1c1c");
  }
  function fan() {
    const hx = 50, hy = 44;
    const R = (a, r) => [hx + 4 + Math.sin(a) * r, hy - 5 - Math.cos(a) * r];
    part(() => {
      seg(hx - 1, hy + 4, hx + 4, hy - 5, 1.3, 1.3, ["#6a3410", "#a8601c", "#d98e34", "#f4b860"]);
      const pts = [R(3.14, 1)];
      [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.1].forEach(a => {
        pts.push(R(a - 0.3, 6), R(a - 0.12, 10), R(a, 13 - Math.abs(a - 0.2) * 1.2), R(a + 0.14, 9.6));
      });
      pts.push(R(2.45, 5));
      poly(pts, tex(green, grain(0.9, 0.18)), 2);
      for (const a of [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.1]) {
        const s = R(0, 0), e = R(a, 11 - Math.abs(a - 0.2));
        line(s[0], s[1], e[0], e[1], "#d8f890");
        for (const k of [0.45, 0.68]) {
          const m = [s[0] + (e[0] - s[0]) * k, s[1] + (e[1] - s[1]) * k];
          for (const d of [-0.34, 0.34]) { const q = R(a + d * 0.6, (11 - Math.abs(a - 0.2)) * (k + 0.14)); line(m[0], m[1], q[0], q[1], "#80cc48"); }
        }
      }
      ell(hx + 4, hy - 5, 1.6, 1.6, ["#8a5408", "#f0b81e", "#fff4a8"]);
    });
  }

  function wings(lift) {
    for (const d of [-1, 1]) {
      const m = (x, y) => [32 + d * x, y];
      part(() => {
        poly([m(7, 33), m(12, 24 - lift * 0.4), m(17, 16 - lift * 0.6), m(23, 13 - lift * 0.85), m(30, 13 - lift), m(28, 21 - lift * 0.8), m(31, 27 - lift * 0.7), m(27, 33 - lift * 0.5), m(29, 42 - lift * 0.4), m(23, 42 - lift * 0.3), m(24, 52 - lift * 0.2), m(16, 48), m(8, 45)], wing, 3);
        for (const q of [[28, 17], [27, 22], [29, 27], [26, 33], [27, 40], [22, 41], [22, 50], [17, 46]]) {
          const s = m(9, 34), e = m(q[0], q[1] - lift * q[0] / 30), c = m(q[0] * 0.55, q[1] * 0.4 + 16 - lift * 0.4);
          path(bez(s, c, e, 8), "#6c5e96");
          path(bez([s[0], s[1] + 1.2], [c[0], c[1] + 1.4], [e[0], e[1] + 1.2], 8), "#14101e");
        }
        const s = m(8, 31), c = m(17, 15 - lift * 0.6), e = m(29, 13 - lift);
        chain(bez(s, c, e, 12), 2.2, 1.2, wing);
        path(bez([s[0], s[1] - 1.4], [c[0], c[1] - 1.4], [e[0], e[1] - 0.8], 12), "#8a7cac");
      });
    }
  }

  function scene(f, ph) {
    const lift = Math.round(Math.sin(ph * 2) * 8);
    const b = Math.round(-Math.cos(ph * 2) * 2);
    at("wings" + lift, 0, b, () => wings(lift));
    at("legs", 0, b, legs);
    at("robe", 0, b, robe);
    at("head", 0, b, head);
    part(() => {
      chain([[24, 36 + b], [17, 45 + b], [21, 50 + b]], 4, 2.8, tex(white, linen));
      path(bez([22, 39 + b], [15, 47 + b], [21, 52.6 + b]), "#9ca2c4");
    });
    part(() => {
      ell(22, 50 + b, 3, 3, red);
      for (const k of [-1.2, 0.4, 1.8]) line(21, 50 + b + k, 24.4, 50 + b + k + 0.2, "#7a1014");
    });
    const wave = Math.sin(ph * 4) * 0.22;
    const hx = 50, hy = 44 + b;
    part(() => chain([[40, 36 + b], [46, 45 + b], [hx, hy]], 4, 2.8, tex(white, linen)));
    rot("fan", wave, 54, 39, 0, b, fan);
    part(() => {
      ell(hx, hy, 3.2, 3.2, red);
      for (const k of [-1.2, 0.4, 1.8]) line(hx - 2, hy + k, hx + 1.4, hy + k - 0.4, "#7a1014");
    });
    for (let k = 0; k < 2; k++) {
      const t = (f / 24 + k * 0.5) % 1;
      const cx = 57 + t * 2 - k * 2, cy = 56 - k * 3 + t * 2, size = 5 + t * 4.5;
      post(() => {
        const pts = [];
        for (let q = 0; q <= 1.0001; q += 0.025) {
          const a = q * 8.5 - f * 0.52 + k * 3, r = size * (0.2 + q * 0.8);
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7]);
        }
        chain(pts, 0.5, 1.2, (x, y, nx, ny, u) => u > 0.62 ? "#ffffff" : u > 0.3 ? "#a8ecff" : "#6cc4f4");
      }, "#2a6aa0");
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
return tengu_yokai_hi;
},
function(){
const yukionna_hi = (() => {
  // 雪女　12fps・48コマ
  const S = 72, OX = 1, OY = -2;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const hair = R("120f26 1c1a3a 2a2858 3a3b72 5b64a8 8f9ad8"), silk = R("6f84b0 8fa3cc b9cbea d5e2f4 eef6ff ffffff");
  const skin = R("8c9cc4 b4c2e2 d5e2f4 eaf3ff fafdff"), obi = R("35286c 5a4aa0 7462be 8a78d0 b4a4ec"), gem = R("1c4c96 2a6ec8 4aa4ee 9ae0ff ffffff");
  const strand = (x, y, sx, sy) => Math.sin(sx * 1.9 + VN[(sy >> 2) * D + sx] * 7) * 0.09;
  const damask = (x, y, sx, sy) => ((sx % 12 === 3 && sy % 10 < 3) || (sy % 10 === 1 && sx % 12 > 1 && sx % 12 < 5) ? -0.1 : 0) + VN[sy * D + sx] * 0.06;
  function crystal(x, y, c) {
    for (const [dx, dy] of [[1, 0], [0, 1], [0.7, 0.7], [0.7, -0.7]]) {
      const k = dx && dy ? 0.7 : 1;
      line(x - dx * 2.2 * k, y - dy * 2.2 * k, x + dx * 2.2 * k, y + dy * 2.2 * k, c);
    }
  }
  function scene(f, t) {
    const sw = Math.sin(t), sw2 = Math.sin(t * 2 - 1);
    part(() => {
      poly([[24, 16], [48, 14], [52 + sw * 2, 34], [58 + sw * 3, 48], [63 + sw2 * 2, 56], [54 + sw * 3, 53], [55 + sw2 * 3, 62], [46 + sw, 52], [40, 38], [23, 36]], hair, { v: (x, y) => 0.42 - (y - 14) * 0.004, tx: strand, bv: 2.4 });
      curve(bez([44, 18], [50, 36], [58 + sw * 3, 52], 10), 2.6, 0.8, hair, { b: 0.05, tx: strand });
      curve(bez([24, 18], [19, 34], [17 + sw * 2, 46], 10), 3, 0.8, hair, { tx: strand });
      for (let k = 0; k < 4; k++) path(bez([42 + k, 18 + k * 2], [46 + k * 2, 36], [50 + k * 3 + sw * 2.4, 50 + k * 2], 8), hair[k % 2 ? 16 : 3]);
    });
    part(() => {
      poly([[24, 36], [44, 36], [47, 50], [52 + sw, 66], [17 + sw, 66], [21, 50]], silk, { v: (x, y) => 0.82 - Math.max(0, x - 34) * 0.016 + Math.sin((x - sw * (y - 40) / 26) * 0.75) * 0.09 - Math.max(0, y - 61) * 0.02, tx: damask, bv: 2 });
      path(bez([33, 49], [32, 57], [30 + sw, 66], 8), silk[5]);
      path(bez([39, 49], [40, 57], [43 + sw, 66], 8), silk[8]);
      path([[18 + sw, 63.6], [51 + sw, 63.6]], silk[7]);
      for (const [x, y] of [[24, 60], [43, 58], [35, 62.5]]) { crystal(x + sw, y, gem[13]); dot(x + sw, y, 0.6, gem[5]); }
    });
    keep("obi", () => {
      poly([[23, 43], [45, 43], [46, 49], [22, 49]], obi, { v: (x, y) => 0.75 - (y - 43) * 0.08 - Math.max(0, x - 38) * 0.03, tx: weave(0.06), bv: 1.2 });
      line(23, 46, 45, 46, hex("e9a6c8"), { w: 2 });
      for (let x = 25; x < 44; x += 3) line(x, 47.6, x + 1, 46.8, obi[20]);
    });
    part(() => {
      poly([[26, 36], [18, 40], [13 + sw2 * 2, 54], [21 + sw2, 57], [27, 46]], silk, { v: (x, y) => 0.86 - Math.max(0, y - 46) * 0.02 + Math.sin((x + y) * 0.8) * 0.08, tx: damask, bv: 2 });
      path([[14.4 + sw2 * 2, 52], [21 + sw2, 55]], gem[14], { w: 2 });
      path(bez([24, 39], [20, 45], [17 + sw2, 52], 8), silk[6]);
    });
    keep("face", () => ell(34, 24, 11, 11, skin, { b: 0.14 }));
    keep("bangs", () => {
      poly([[21, 23], [21, 15], [27, 9], [37, 8], [45, 12], [48, 21], [47, 30], [43, 22], [41, 18], [38, 21], [36, 16], [31, 20], [28, 17], [25, 22], [24, 31], [21, 30]], hair, { v: (x, y) => 0.45, tx: strand, bv: 2.6 });
      ell(32, 13.5, 9, 3.6, hair, { over: true, v: (x, y, nx, ny) => 0.72 - ny * 0.12 - Math.abs(nx) * 0.3, tx: strand });
      for (const [x1, y1, cx] of [[24, 24, 22], [28, 18, 26], [36, 17, 34], [42, 20, 42], [46, 27, 46]]) path(bez([34, 9], [cx, 13], [x1, y1], 8), hair[cx % 4 ? 3 : 17]);
    });
    part(() => { ell(44, 13, 3, 3, gem); dot(43.3, 12.3, 0.8, WHITE); seg(44, 15.5, 45 + sw * 0.8, 20, 0.5, 0.5, gem); dot(45 + sw * 0.8, 20.6, 1, gem[16]); });
    const blink = f % 24 === 20 || f % 24 === 21;
    for (const ex of [28, 38]) {
      if (blink) path(bez([ex - 1.4, 24.6], [ex + 0.5, 26.4], [ex + 2.6, 24.6], 6), hair[3], { w: 2 });
      else {
        ell(ex + 0.6, 25, 1.7, 2.1, gem, { v: (x, y, nx, ny) => 0.3 + ny * 0.45 });
        ell(ex + 0.6, 24.8, 0.8, 1.1, hair[1]);
        dot(ex, 24, 0.55, WHITE);
        path(bez([ex - 1.6, 23.6], [ex + 0.4, 21.8], [ex + 2.8, 23.2], 6), hair[2], { w: 2 });
      }
      path(bez([ex - 1.5, 20.4], [ex + 0.5, 19.4], [ex + 2.4, 20], 4), hair[8]);
      for (let k = 0; k < 3; k++) line(ex - 0.8 + k * 1.2, 28, ex - 1.4 + k * 1.2, 29, hex("e9a6c8"));
    }
    part(() => {
      poly([[23, 27.5], [31, 26.5], [42, 30], [51 + sw, 43], [54 + sw2 * 2, 55], [45 + sw2, 53], [38, 40], [24, 34]], silk, { v: (x, y) => 0.93 - Math.max(0, y - 30) * 0.008 - (y > 32 && x < 40 ? 0.14 : 0) + Math.sin((x * 0.7 - y * 0.55) * 1.3) * 0.07, tx: damask, bv: 2.4 });
      path(bez([24, 30], [32, 29], [40, 32], 8), silk[19]);
      path(bez([30, 33], [39, 36], [44, 44], 8), silk[5]);
      path(bez([43, 39], [47, 45], [49 + sw, 52], 8), silk[6]);
      line(24.2, 27.8, 24.2, 33.6, obi[14], { w: 3 });
      path([[46 + sw2, 51], [53 + sw2 * 2, 53]], gem[14], { w: 2 });
      crystal(46, 45, gem[12]);
    });
    part(() => { ell(22.5, 31, 2.8, 2.8, skin, { b: 0.1 }); path([[21, 30.5], [24, 29.5]], skin[4]); path([[21, 32], [24, 31.2]], skin[4]); });
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 48) / 48;
      const x = 19 - u * 13 + Math.sin(u * 9 + k) * 2, y = 33 - u * 24 + (k % 2) * u * 14;
      const r = u < 0.12 || u > 0.88 ? 0.7 : k % 2 ? 1.3 : 2.2;
      spark(x, y, r, gem[13], gem[6]);
      if (r > 1) for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) glint(x + dx * r * 0.5, y + dy * r * 0.5, gem[15]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return yukionna_hi;
},
function(){
const salamander_spirit_hi = (() => {
  // サラマンダー　12fps・48コマ
  const S = 68, OX = -1, OY = -2;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const sk = R("4a0c14 7d1a1e b92a1d e2481f fa6f24 ff9a3c ffbe5c"), back = R("3c0a12 641419 8e1f1f a8301e c2441f");
  const belly = R("d8321c f8651c ffb02a ffd23c fff08a fffbd0"), spot = R("e2701c ffb02a ffd23c fff08a fffbe0");
  const f1 = R("7d1a1e b92a1d d8321c e2481f"), f2 = R("e2481f f8651c ff8a2c ffb02a"), f3 = R("ffb02a ffd23c fff08a fffbe0"), claw = R("a86a40 d89c68 ffd9a0 fff4d8");
  const scale = (x, y, sx, sy) => {
    const u = (sx + ((sy >> 2) & 1) * 3) % 6, w = sy % 4;
    return (w === 3 && u > 0 && u < 5) || (w === 2 && (u === 0 || u === 5)) ? -0.09 : w === 0 && u === 2 ? 0.07 : HN[sy * D + sx] * 0.05;
  };
  function scene(f, t) {
    const br = Math.round(Math.sin(t * 2) * 0.6), sw = Math.sin(t * 2);
    const flame = (x, y, h, lean, w) => {
      const fl = Math.sin(t * 4 + x * 0.7), hh = h + fl * 2;
      poly([[x - w, y], [x - w * 0.85, y - hh * 0.45], [x - w * 0.95, y - hh * 0.66], [x - w * 0.35, y - hh * 0.6], [x + lean + fl, y - hh], [x + w * 0.35, y - hh * 0.55], [x + w * 1.15, y - hh * 0.66], [x + w * 0.85, y - hh * 0.36], [x + w, y]], f1, { v: (qx, qy) => 0.9 - (y - qy) / hh * 0.7, bv: 1 });
      poly([[x - w * 0.65, y], [x - w * 0.35, y - hh * 0.42], [x + lean * 0.6 + fl, y - hh * 0.76], [x + w * 0.35, y - hh * 0.35], [x + w * 0.75, y - hh * 0.42], [x + w * 0.7, y]], f2, { v: (qx, qy) => 1 - (y - qy) / hh * 0.9 });
      poly([[x - w * 0.38, y], [x - w * 0.1, y - hh * 0.22], [x + lean * 0.35 + fl * 0.7, y - hh * 0.5], [x + w * 0.45, y]], f3, { v: (qx, qy) => 1 - (y - qy) / hh * 1.1 });
    };
    const tip = [57 + sw * 3, 21 + Math.abs(sw)];
    part(() => flame(tip[0] - 1, tip[1] + 3, 12, 2, 4));
    part(() => {
      curve(bez([44, 46], [64, 50], tip, 14), 6, 1.6, sk, { tx: scale });
      ell(55, 43, 1.7, 1.4, spot, { over: true }); dot(59 + sw * 1.2, 33, 0.9, spot, { over: true }); dot(51, 48.5, 1.1, spot, { over: true });
    });
    part(() => {
      flame(31, 34 + br, 19, 3, 4.5);
      flame(39, 38 + br, 20, 4, 4.5);
      flame(46, 43 + br, 15, 5, 4);
    });
    keep("farlegs", () => {
      seg(27, 50, 24, 58, 3.4, 2.6, back, { tx: scale }); seg(46, 49, 50, 58, 3.6, 2.6, back, { tx: scale });
      for (const x of [23, 50]) for (const d of [-2, 0, 2]) dot(x + d, 60.4, 0.8, claw, { b: -0.25 });
    });
    keep("body", () => {
      ell(35, 44, 15, 10, sk, { tx: scale });
      ell(33, 49, 11, 5.2, belly, { over: true, v: (x, y, nx, ny) => 0.78 - nx * 0.16 - ny * 0.22, tx: (x, y, sx, sy) => (sy % 5 === 0 ? -0.16 : sy % 5 === 1 ? 0.08 : 0) });
      for (const [x, y, r] of [[37, 41, 2.4], [44, 45, 2], [30, 39, 1.6], [42, 38, 1.3], [46.5, 40.5, 0.9], [34, 37, 0.8]]) {
        ell(x, y, r + 0.4, r * 0.85 + 0.4, sk[6], { over: true });
        ell(x, y, r, r * 0.85, spot, { over: true, b: 0.15 });
      }
    }, { y: br });
    for (const [i, [x0, y0, x1]] of [[27, 47, 19], [43, 48, 41]].entries()) {
      keep("leg" + i, () => {
        seg(x0, y0, x1 + 1, 58, 4.4, 3, sk, { tx: scale });
        seg(x1 + 2, 59, x1 - 3, 60, 2.6, 2, sk, { tx: scale });
        for (const d of [-5, -2, 1]) { seg(x1 + d + 0.6, 60.8, x1 + d - 0.4, 62.2, 1, 0.35, claw); }
        dot(x0 - 1, y0 + 3, 1, spot, { over: true });
      });
    }
    keep("head", () => {
      ell(20, 33, 13, 11, sk, { tx: scale });
      ell(13, 37, 8, 6, sk, { b: 0.04, tx: scale });
      ell(18, 41.2, 9, 3.6, belly, { over: true, v: (x, y, nx, ny) => 0.75 - nx * 0.15 - ny * 0.2 });
      ell(26, 28, 2.2, 1.8, spot); dot(21, 24.5, 1.3, spot); dot(29, 32, 0.9, spot); dot(23.5, 25.8, 0.6, spot);
      ell(23, 37.5, 2.2, 1.3, f2, { over: true, v: () => 0.45 });
      ell(7.6, 35.8, 0.7, 0.9, back[0]); ell(10.4, 34.8, 0.7, 0.8, back[1]);
      path(bez([7, 39], [10, 42.5], [18, 39], 10), back[1], { w: 2 });
      path(bez([8, 40.2], [11, 43.4], [16, 41], 8), sk[18]);
      path([[17.6, 38], [18.8, 39.6]], back[1]);
    }, { y: br });
    const blink = f > 43 && f < 46;
    part(() => {
      if (blink) path(bez([14.5, 31 + br], [18, 34 + br], [22, 31 + br], 8), back[0], { w: 3 });
      else {
        ell(18.5, 31 + br, 4.3, 4.7, spot, { v: (x, y, nx, ny) => 0.55 + ny * 0.3 });
        ell(17.8, 31.5 + br, 2.3, 3.5, back[0]);
        ell(18, 33.4 + br, 1.4, 1.2, hex("8e1f1f"), { over: true });
        dot(17.2, 29.6 + br, 1.3, WHITE); dot(19.2, 33 + br, 0.55, WHITE);
      }
    });
    path(bez([13, 27 + br], [18, 23.6 + br], [23.5, 27 + br], 8), back[2], { w: 2 });
    for (let k = 0; k < 9; k++) {
      const u = ((f * 2 + k * 11) % 48) / 48;
      const x = 26 + (k * 17) % 36 + Math.sin(u * 7 + k) * 2, y = 24 - u * 17 + (k % 3) * 3;
      const c = u < 0.35 ? spot[18] : u < 0.7 ? f2[8] : f1[14];
      glint(x, y, c, u < 0.5 ? 3 : 2);
      if (u < 0.45) { glint(x + 0.8, y, f2[6], 2); glint(x, y + 0.9, f1[18], 2); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return salamander_spirit_hi;
},
function(){
const hippogriff_hi = (() => {
  // ヒッポグリフ　12fps・48コマ
  const S = 77.2, OX = 0.6, OY = 4.6;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const brown = R("2c140e 4a2418 73391f a0582a c97c3a e6a55c f6c684"), dbrown = R("241010 38190f 52271a 73391f 98542a");
  const white = R("8c7c94 a89aa8 c8bcc4 e4dade f6f0ea ffffff"), beak = R("7a4408 b06a10 d88a14 f2a81e ffda55 fff0a0"), hoof = R("5c5064 857888 a89aa8 d6ccd2");
  const fur = (x, y, sx, sy) => HN[((sy >> 2) * D + sx) % (D * D)] * 0.1 + VN[sy * D + sx] * 0.08;
  const barb = (x, y, sx, sy) => ((sx + sy * 2) % 6 === 0 ? -0.08 : 0) + HN[sy * D + sx] * 0.04;
  function feather(x0, y0, x1, y1, r, ramp) {
    const mx = x0 + (x1 - x0) * 0.6, my = y0 + (y1 - y0) * 0.6;
    part(() => {
      curve([[x0, y0], [mx, my], [x1, y1]], r, 0.55, ramp, { tx: barb });
      line(x0 + (x1 - x0) * 0.1, y0 + (y1 - y0) * 0.1, x0 + (x1 - x0) * 0.86, y0 + (y1 - y0) * 0.86, ramp[ramp.length - 4]);
    }, { sh: 1 });
  }
  function scene(f, t) {
    const fl = Math.sin(t * 2), lift = Math.round(Math.sin(t * 2 - 1));
    const claw = Math.round(Math.sin(t * 2 + 0.6) * 2);
    const wing = (ang, dx, ramp, inner) => {
      const sx = 35 + dx, sy = 31 + lift;
      const W = p => rot(p.map(q => [sx + (q[0] - sx) * 1.02, sy + (q[1] - sy) * 0.8]), sx, sy, ang);
      part(() => poly(W([[sx, sy], [sx + 4, sy - 16], [sx + 14, sy - 24], [sx + 21, sy - 24], [sx + 20, sy - 12], [sx + 14, sy - 4], [sx + 10, sy + 5]]), inner, { v: () => 0.42, tx: barb, bv: 1.6 }));
      for (const [ex, ey, bx, by] of [[28, -26, 12, -18], [27, -19, 11, -13], [26, -12, 10, -9], [23, -5, 8, -5], [17, 0, 6, -1]]) {
        const q = W([[sx + bx, sy + by], [sx + ex, sy + ey]]);
        feather(q[0][0], q[0][1], q[1][0], q[1][1], 2.6, ramp);
      }
      for (const [ex, ey, bx, by] of [[20, -20, 7, -13], [18, -13, 6, -8], [14, -7, 5, -4]]) {
        const q = W([[sx + bx, sy + by], [sx + ex, sy + ey]]);
        feather(q[0][0], q[0][1], q[1][0], q[1][1], 2.2, inner);
      }
      part(() => curve(W(bez([sx, sy], [sx + 3, sy - 19], [sx + 19, sy - 23], 10)), 4, 1.2, ramp, { tx: barb, b: 0.04 }));
    };
    wing(-0.3 + fl * 0.18, -7, dbrown, brown.slice(0, 14));
    part(() => {
      curve(bez([53, 41], [65 + fl, 41], [61 + fl * 2, 60], 12), 3, 3.6, brown, { tx: woodV(0.07) });
      for (let k = -2; k <= 2; k++) path(bez([54, 41 + k * 0.6], [63 + fl + k * 1.3, 43], [61 + fl * 2 + k * 1.2, 61 - Math.abs(k)], 10), brown[k < 0 ? 17 : 4]);
    });
    keep("farleg", () => {
      curve([[41, 45], [33, 52], [38, 57], [35, 64]], 4, 2.2, dbrown, { tx: fur });
      poly([[32, 62], [38, 62], [39, 66], [31, 66]], hoof, { v: x => 0.55 - (x - 34) * 0.06, bv: 1 });
    });
    part(() => {
      ell(44, 42, 13, 10.5, brown, { tx: fur });
      seg(42, 40, 32, 34 + lift, 10, 9, brown, { tx: fur });
      path(bez([44, 36], [54, 38], [53, 48], 8), brown[6]);
    });
    keep("nearleg", () => {
      curve([[50, 43], [54, 52], [49, 57]], 6, 3, brown, { tx: fur, b: 0.04 });
      curve([[52, 54], [49, 57], [52, 63]], 2.8, 2.2, brown, { tx: fur });
      poly([[48, 62], [55, 62], [56, 66], [47, 66]], hoof, { v: x => 0.75 - (x - 50) * 0.07, bv: 1 });
      line(47.6, 64.6, 55.6, 64.6, brown[2], { w: 2 });
      path(bez([47, 44], [52, 45], [53.5, 52], 8), brown[18]);
    });
    part(() => {
      curve([[31, 40], [21, 45 - claw], [16, 42 - claw]], 3.4, 2, beak, { b: -0.25 });
      for (const [dx, dy] of [[-4, -1], [-4, 3], [0, 4]]) seg(16, 42 - claw, 16 + dx, 42 + dy - claw, 1.3, 0.6, beak, { b: -0.2 });
    });
    part(() => {
      seg(32, 36 + lift, 26, 21 + lift, 8.5, 7, white, { tx: speck(0.05) });
      for (const [x, y] of [[29, 22], [24, 26], [32, 27], [27, 31], [23, 33], [34, 32], [30, 36], [26, 37], [33, 40], [37, 37], [29, 41], [36, 43]]) {
        part(() => {
          poly([[x - 2.6, y - 2 + lift], [x + 2.6, y - 2 + lift], [x + 1.2, y + 2 + lift], [x, y + 4.2 + lift], [x - 1.2, y + 2 + lift]], white, { v: (qx, qy) => 0.82 - (qx - x) * 0.05 - (y - 24) * 0.008, bv: 0.9 });
          line(x, y - 1 + lift, x, y + 2 + lift, white[10]);
        }, { sh: 1, nl: true });
      }
    });
    wing(0.08 + fl * 0.22, 3, brown, R("a0582a c97c3a e6a55c f6c684 fff0d0"));
    keep("head", () => {
      ell(24, 18, 10, 9, white, { b: 0.12, tx: speck(0.05) });
      poly([[29, 11], [39, 9.4], [34, 14.2], [39.6, 17], [34, 17.4], [31, 20.5]], white, { v: () => 0.86, bv: 1.4 });
      for (let k = 0; k < 3; k++) path(bez([25, 11 + k * 3], [31, 11 + k * 3], [37, 10 + k * 4], 8), white[8]);
    }, { y: lift });
    keep("beak", () => {
      poly([[17, 13.6], [12, 14.4], [8, 16.4], [5.6, 19.6], [5, 26.4], [7.4, 24.2], [9.4, 22.6], [17, 23.4]], beak, { v: (x, y) => 0.95 - (y - 14) * 0.055, bv: 1.6 });
      path(bez([9, 21.2], [13, 20.4], [17.4, 21.4], 8), dbrown[4], { w: 2 });
      ell(14, 16.8, 1.1, 0.8, dbrown[5]);
      path(bez([15, 14.6], [9, 15.4], [6.4, 20], 8), WHITE);
    }, { y: lift });
    keep("eye", () => {
      ell(21, 16, 3.1, 3.1, beak, { b: 0.1 });
      ell(20.6, 16, 1.4, 1.8, dbrown[0]);
      dot(20, 15, 0.65, WHITE);
      path(bez([16.4, 12], [21, 10.4], [25.6, 13.6], 8), brown[2], { w: 2 });
    }, { y: lift });
    part(() => {
      curve([[31, 44 + lift], [20, 34 + claw], [11, 35 + claw]], 4, 2.4, beak, { b: 0.04, tx: (x, y, sx, sy) => ((sx - sy) % 5 === 0 ? -0.14 : 0) });
    });
    for (const [dx, dy] of [[-5, -2], [-5, 3], [-1, 6]]) {
      part(() => seg(11, 35 + claw, 11 + dx * 0.85, 35 + claw + dy * 0.85, 1.9, 1.3, beak, { b: 0.08 }));
      part(() => seg(11 + dx * 0.85, 35 + claw + dy * 0.85, 11 + dx * 1.1, 36.6 + claw + dy, 1, 0.25, dbrown));
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hippogriff_hi;
},
function(){
const golden_pagoda_hi = (() => {
  // 黄金の仏塔　12fps・48コマ
  const S = 75, OX = 1, OY = 2;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const gold = R("4c2a06 7a4a10 b07414 dc9c1c f8c22c ffe25a fff6b0 fffdf0", 28);
  const stone = R("6c6888 9a96b0 c9c6da dddbe8 ecebf4 ffffff"), red = R("7a1c18 c8362a f06a48 ffa080");
  // 回転体の金。横位置から円筒の陰影と反射帯を作る
  function drum(cx, y, h, w0, w1) {
    poly([[cx - w0 - 0.4, y - 0.5], [cx + w0 + 0.4, y - 0.5], [cx + w1 + 0.4, y + h - 0.5], [cx - w1 - 0.4, y + h - 0.5]], gold, {
      gl: 1, tx: speck(0.035),
      v: (x, qy) => {
        const k = (qy - y + 0.5) / h, w = w0 + (w1 - w0) * k, u = (x - cx) / (w + 0.5);
        const band = Math.exp(-Math.pow((u + 0.34) * 6, 2)) * 0.3 + Math.exp(-Math.pow((u - 0.62) * 9, 2)) * 0.16;
        return 0.62 - u * 0.24 - Math.pow(Math.abs(u), 4) * 0.22 + band + (k < 0.18 ? 0.14 : k > 0.8 ? -0.2 : 0);
      }
    });
  }
  function scene(f, t) {
    const step = (key, y, w, h) => keep(key, () => {
      rect(36 - w, y, w * 2 + 1, h, stone, { v: (x, qy) => 0.78 - Math.max(0, x - 36 - w * 0.45) * 0.03 - (qy - y) * 0.025, tx: mottle(0.14), bv: 1.1 });
      line(36 - w, y - 0.2, 36 + w, y - 0.2, WHITE, { w: 2 });
      for (let x = 36 - w + 5 + (h % 3); x < 36 + w - 2; x += 8) line(x, y + 1, x, y + h - 2, stone[6]);
    });
    step("s1", 60, 27, 7);
    step("s2", 54, 23, 6);
    step("s3", 50, 19, 4);
    keep("rail", () => {
      for (let x = 14; x <= 58; x += 6) { rect(x, 62, 2, 4, stone, { v: () => 0.3 }); line(x - 0.4, 61.8, x + 1.4, 61.8, stone[20]); }
      line(14, 56.4, 58, 56.4, gold[16], { w: 2 }); line(14, 57.4, 58, 57.4, gold[6]);
      for (let x = 17; x <= 55; x += 4) dot(x, 52, 0.7, gold, { b: 0.1 });
    });
    for (const [i, x] of [14, 58].entries()) {
      keep("side" + i, () => {
        part(() => { drum(x, 51, 3, 4, 4); drum(x, 45, 6, 2, 4); });
        part(() => drum(x, 38, 7, 0.1, 2));
        line(x - 2.5, 47, x + 2.5, 47, gold[5], { w: 2 });
        dot(x, 37, 1, red);
      });
    }
    keep("tower", () => {
      part(() => drum(36, 47, 3, 16, 16));
      part(() => drum(36, 44, 3, 14, 14));
      part(() => { drum(36, 29, 4, 6, 9); drum(36, 33, 7, 9, 10.5); drum(36, 40, 4, 11, 13); });
      line(27, 36.4, 45, 36.4, gold[7], { w: 2 }); line(27, 35.4, 45, 35.4, gold[25]);
      for (let x = 29; x <= 43; x += 3.5) { dot(x, 38.3, 0.9, red); dot(x, 33.5, 0.55, gold[5]); }
      for (let x = 24; x <= 48; x += 3) { path(bez([x - 1.4, 46.6], [x, 43.8], [x + 1.4, 46.6], 6), gold[24]); }
      for (let x = 23; x <= 49; x += 2.6) line(x, 48, x, 49, gold[8]);
      part(() => drum(36, 27, 3, 7, 7));
      part(() => drum(36, 24, 3, 5, 5));
      part(() => drum(36, 14, 10, 2, 4));
      for (let y = 16; y < 24; y += 2.4) { const w = 2 + (y - 14) * 0.2; line(36 - w, y, 36 + w, y, gold[9]); line(36 - w, y + 0.5, 36 + w - 1, y + 0.5, gold[24]); }
      part(() => drum(36, 11, 3, 6, 7));
      part(() => drum(36, 6, 5, 0.6, 2));
      part(() => ell(36, 5, 1.9, 1.9, gold, { b: 0.1, gl: 1 }));
      dot(36, 2.8, 0.8, red);
    });
    [[29, 14], [43, 14], [23, 45], [49, 45]].forEach(([x, y], i) => {
      const s = Math.sin(t * 3 + i * 1.7) * 1.4;
      line(x, y, x + s, y + 3, gold[5]);
      part(() => {
        poly([[x + s - 1, y + 3], [x + s + 1, y + 3], [x + s + 1.6, y + 6], [x + s + 2.6, y + 7.4], [x + s - 2.6, y + 7.4], [x + s - 1.6, y + 6]], gold, { v: qx => 0.68 - (qx - x - s) * 0.16, bv: 0.8 });
        dot(x + s - 0.6, y + 4.4, 0.45, WHITE);
      });
      dot(x + s * 1.3, y + 8.4, 0.75, red);
    });
    sweep((f / 48) * 240 - 30, 4);
    sweep((f / 48) * 240 - 44, 1);
    [[28, 33], [46, 47], [36, 8], [58, 40], [14, 42]].forEach(([x, y], i) => {
      const p = (f + i * 10) % 24;
      if (p < 6) spark(x, y, p < 2 ? 1.2 : p < 4 ? 3 : 2, WHITE, gold[22]);
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return golden_pagoda_hi;
},
function(){
const yaoya_greengrocer_hi = (() => {
  // 町の八百屋　12fps・48コマ
  const S = 75, OX = 1, OY = 2;
  const D = 164, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: 0, y0: 0, x1: D - 1, y1: D - 1 };
  let L = main, stamp = 0, gloss = 0;
  const post = [], free = [], memo = new Map();
  const best = new Float32Array(D * D), mark = new Int32Array(D * D);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.9);
  const IX = new Float32Array(D), IY = new Float32Array(D);
  for (let i = 0; i < D; i++) { IX[i] = (i + 0.5) / Z - OX - 0.5; IY[i] = (i + 0.5) / Z - OY - 0.5; }
  // 質感用の雑音表
  const HN = new Float32Array(D * D), VN = new Float32Array(D * D);
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < D; y++) {
    for (let x = 0; x < D; x++) {
      const i = y * D + x, gx = x >> 3, gy = y >> 3, fx = (x & 7) / 8, fy = (y & 7) / 8;
      const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
      HN[i] = hash(x + 91, y + 17) - 0.5;
      VN[i] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy - 0.5;
    }
  }
  const speck = a => (x, y, sx, sy) => HN[sy * D + sx] * a;
  const mottle = a => (x, y, sx, sy) => VN[sy * D + sx] * a + HN[sy * D + sx] * a * 0.35;
  const weave = a => (x, y, sx, sy) => (((sx >> 1) + (sy >> 1)) & 1 ? a : -a) + (sy % 4 === 0 ? -a : 0);
  const woodH = a => (x, y, sx, sy) => Math.sin(sy * 1.7 + VN[((sy >> 1) * D + (sx >> 2))] * 9) * a + HN[sy * D + (sx >> 3)] * a;
  const woodV = a => (x, y, sx, sy) => Math.sin(sx * 1.7 + VN[((sx >> 1) * D + (sy >> 2))] * 9) * a + HN[(sy >> 3) * D + sx] * a;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | ((u + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  // 暗→明の色を指定して多段階の階調を作る
  function R(s, n = 22) {
    const src = s.split(" ").map(hex), a = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      a[i] = src.length > 1 ? mix(src[k], src[k + 1], f - k) : src[0];
    }
    return a;
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.22;
  function plot(sx, sy, ramp, v, x, y, o) {
    const i = sy * D + sx;
    if (o.over && !L.d[i]) return;
    let c = ramp;
    if (typeof ramp !== "number") {
      if (o.tx) v += o.tx(x, y, sx, sy);
      const n = ramp.length - 1, k = (v * n + B4[((sy & 3) << 2) | (sx & 3)] + 0.5) | 0;
      c = ramp[k < 0 ? 0 : k > n ? n : k];
    }
    L.d[i] = c;
    L.g[i] = o.gl || gloss;
  }
  function span(a, b, off) {
    return [Math.max(2, Math.floor((a + off + 0.5) * Z)), Math.min(D - 3, Math.ceil((b + off + 0.5) * Z))];
  }
  function touch(xa, ya, xb, yb) {
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const [xa, xb] = span(x0, x1, OX), [ya, yb] = span(y0, y1, OY);
    touch(xa, ya, xb, yb);
    for (let sy = ya; sy <= yb; sy++) for (let sx = xa; sx <= xb; sx++) fn(IX[sx], IY[sy], sx, sy);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, sx, sy) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return;
      const v = o.v ? o.v(x, y, nx, ny) : lit(nx, ny, Math.sqrt(1 - d)) + (o.b || 0);
      plot(sx, sy, ramp, v, x, y, o);
    });
  }
  // 太さが変わる丸棒（折れ線）
  function curve(p, r0, r1, ramp, o = {}) {
    stamp++;
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const x0 = p[k][0], y0 = p[k][1], dx = p[k + 1][0] - x0, dy = p[k + 1][1] - y0, len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, m2 = Math.max(ra, rb);
      area(Math.min(x0, x0 + dx) - m2, Math.min(y0, y0 + dy) - m2, Math.max(x0, x0 + dx) + m2, Math.max(y0, y0 + dy) + m2, (x, y, sx, sy) => {
        let t = ((x - x0) * dx + (y - y0) * dy) / len;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = ra + (rb - ra) * t, q = (ox * ox + oy * oy) / (r * r);
        if (q >= 1) return;
        const i = sy * D + sx;
        if (mark[i] === stamp && best[i] <= q) return;
        mark[i] = stamp;
        best[i] = q;
        plot(sx, sy, ramp, lit(ox / r, oy / r, Math.sqrt(1 - q)) + (o.b || 0), x, y, o);
      });
    }
  }
  const seg = (x0, y0, x1, y1, r0, r1, ramp, o) => curve([[x0, y0], [x1, y1]], r0, r1, ramp, o);
  // 多角形。o.v で面の明るさ、o.bv で縁の面取り幅
  function poly(p, ramp, o = {}) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const [ya, yb] = span(a, b, OY), n = p.length, bv = o.bv || 0, E = [];
    if (bv) {
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const x0 = p[j][0], y0 = p[j][1], dx = p[i][0] - x0, dy = p[i][1] - y0;
        E.push([x0, y0, dx, dy, 1 / (dx * dx + dy * dy || 1), Math.min(x0, x0 + dx) - bv, Math.max(x0, x0 + dx) + bv, Math.min(y0, y0 + dy) - bv, Math.max(y0, y0 + dy) + bv]);
      }
    }
    for (let sy = ya; sy <= yb; sy++) {
      const y = IY[sy], cut = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) cut.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      cut.sort((u, v) => u - v);
      const near = bv ? E.filter(e => y >= e[7] && y <= e[8]) : E;
      for (let c = 0; c + 1 < cut.length; c += 2) {
        const xa = Math.max(2, Math.ceil((cut[c] + OX + 0.5) * Z - 0.5)), xb = Math.min(D - 3, Math.floor((cut[c + 1] + OX + 0.5) * Z - 0.5));
        if (xb < xa) continue;
        touch(xa, sy, xb, sy);
        for (let sx = xa; sx <= xb; sx++) {
          const x = IX[sx];
          let v = o.v ? o.v(x, y) : 0.6;
          if (bv) {
            let md = bv * bv, ex = 0, ey = 0;
            for (let k = 0; k < near.length; k++) {
              const e = near[k];
              if (x < e[5] || x > e[6]) continue;
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) * e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const px = e[0] + t * e[2] - x, py = e[1] + t * e[3] - y, d = px * px + py * py;
              if (d < md) { md = d; ex = px; ey = py; }
            }
            if (md < bv * bv) {
              const d = Math.sqrt(md) || 1;
              v -= (0.6 * ex + 0.8 * ey) / d * 0.3 * (1 - d / bv * 0.5);
            }
          }
          plot(sx, sy, ramp, v, x, y, o);
        }
      }
    }
  }
  function rect(x, y, w, h, ramp, o) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], ramp, o);
  }
  // 細い線（実画素で w 幅）
  function line(x0, y0, x1, y1, c, o = {}) {
    let ax = Math.round((x0 + OX + 0.5) * Z - 0.5), ay = Math.round((y0 + OY + 0.5) * Z - 0.5);
    const bx = Math.round((x1 + OX + 0.5) * Z - 0.5), by = Math.round((y1 + OY + 0.5) * Z - 0.5), w = o.w || 1;
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
      for (let j = 0; j < w * w; j++) {
        const sx = px + j % w, sy = py + (j / w | 0);
        if (sx < 2 || sy < 2 || sx > D - 3 || sy > D - 3) continue;
        touch(sx, sy, sx, sy);
        plot(sx, sy, c, 0, 0, 0, o);
      }
    }
  }
  const dot = (x, y, r, c, o) => ell(x, y, r, r, c, o);
  function path(p, c, o) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, o); }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  function blank() { return { d: new Uint32Array(D * D), g: new Uint8Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  function wipe(l) {
    for (let y = l.y0; y <= l.y1; y++) {
      l.d.fill(0, y * D + l.x0, y * D + l.x1 + 1);
      l.g.fill(0, y * D + l.x0, y * D + l.x1 + 1);
    }
    l.x0 = l.y0 = D; l.x1 = l.y1 = -1;
    free.push(l);
  }
  // 層を重ねる。下の絵との境目には色味を残した細い輪郭と影を入れる
  function comp(t, dx, dy, o) {
    if (t.x1 < t.x0) return;
    const sh = o.sh === undefined ? 2 : o.sh, td = t.d, bd = L.d;
    const xa = Math.max(2, t.x0 + dx - 1), xb = Math.min(D - 3, t.x1 + dx + 1 + sh);
    const ya = Math.max(2, t.y0 + dy - 1), yb = Math.min(D - 3, t.y1 + dy + 1 + sh);
    touch(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, j = i - dy * D - dx;
        const c = j >= 0 && j < D * D ? td[j] : 0;
        if (c) { bd[i] = c; L.g[i] = t.g[j]; continue; }
        const u = bd[i];
        if (!u || o.nl) continue;
        if (td[j - 1] || td[j + 1] || td[j - D] || td[j + D]) bd[i] = (0xff000000 | (((u >>> 2) & 0x3f3f3f) + 0x180a12)) >>> 0;
        else if (sh && td[j - sh * D - sh]) bd[i] = (0xff000000 | (((u >>> 1) & 0x7f7f7f) + ((u >>> 2) & 0x3f3f3f))) >>> 0;
      }
    }
  }
  function part(fn, o = {}) {
    const base = L, t = free.pop() || blank();
    L = t; fn(); L = base;
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 一度だけ描いて使い回す層。移動 x,y・回転 a（中心 cx,cy）・行ごとの横ずれ row を指定できる
  function keep(key, fn, o = {}) {
    let s = memo.get(key);
    if (!s) {
      s = blank();
      const base = L;
      L = s; fn(); L = base;
      memo.set(key, s);
    }
    const dx = Math.round((o.x || 0) * Z), dy = Math.round((o.y || 0) * Z);
    if (!o.a && !o.row) { comp(s, dx, dy, o); return; }
    const t = free.pop() || blank();
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), cx = ((o.cx || 0) + OX + 0.5) * Z, cy = ((o.cy || 0) + OY + 0.5) * Z;
    let x0 = D, y0 = D, x1 = 0, y1 = 0;
    for (const [px, py] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const qx = cx + (px - cx) * ca - (py - cy) * sa + dx, qy = cy + (px - cx) * sa + (py - cy) * ca + dy;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    const pad = o.row ? o.pad || 14 : 1;
    t.x0 = Math.max(2, Math.floor(x0) - pad); t.x1 = Math.min(D - 3, Math.ceil(x1) + pad);
    t.y0 = Math.max(2, Math.floor(y0) - 1); t.y1 = Math.min(D - 3, Math.ceil(y1) + 1);
    for (let y = t.y0; y <= t.y1; y++) {
      const shift = o.row ? Math.round(o.row(IY[y]) * Z) : 0;
      for (let x = t.x0; x <= t.x1; x++) {
        const ux = x - dx - shift - cx, uy = y - dy - cy;
        const sx = Math.round(cx + ux * ca + uy * sa), sy = Math.round(cy - ux * sa + uy * ca);
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx;
        t.d[y * D + x] = s.d[j]; t.g[y * D + x] = s.g[j];
      }
    }
    comp(t, 0, 0, o);
    wipe(t);
  }
  // 光沢のある画素にだけ光の帯を走らせる
  function sweep(pos, w) {
    for (let y = 2; y < D - 2; y++) {
      const c = Math.round(pos - y * 0.6);
      for (let x = Math.max(2, c - w); x <= Math.min(D - 3, c + w); x++) {
        const i = y * D + x;
        if (main.g[i]) main.d[i] = (0xff000000 | (((main.d[i] >>> 1) & 0x7f7f7f) + 0x7f7f7f)) >>> 0;
      }
    }
  }
  // 輪郭の上に重ねる小さな粒と十字の光（座標は設計値、大きさは実画素）
  function glint(x, y, c, s = 2) { post.push([Math.round((x + OX + 0.5) * Z - s / 2), Math.round((y + OY + 0.5) * Z - s / 2), c, s, 0]); }
  function spark(x, y, r, c, c2) { post.push([Math.round((x + OX + 0.5) * Z), Math.round((y + OY + 0.5) * Z), c, Math.round(r * Z), c2 === undefined ? c : c2]); }
  function dab(x, y, c) { if (x > 1 && y > 1 && x < D - 2 && y < D - 2) out[y * D + x] = c; }
  function flush() {
    const d = main.d;
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = d[i];
        if (c) { out[i] = c; continue; }
        const n = d[i - 1] || d[i + 1] || d[i - D] || d[i + D];
        out[i] = n ? (0xff000000 | (((n >>> 3) & 0x1f1f1f) + 0x22101a)) >>> 0 : 0;
      }
    }
    for (const [x, y, c, s, c2] of post) {
      if (!c2) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dab(x + i, y + j, c);
        continue;
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) dab(x + i, y + j, i && j ? c : 0xffffffff);
      for (let k = 2; k <= s; k++) {
        const u = k > s * 0.6 ? c2 : c;
        dab(x - k, y, u); dab(x + k, y, u); dab(x, y - k, u); dab(x, y + k, u);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const WHITE = 0xffffffff;
  const ease = u => u * u * (3 - 2 * u);

  const wood = R("3a1c10 5a2e1a 86491f b56c2c d9964a f2c178 ffdca0"), inside = R("1c1218 2b1c2c 40282e 56363a");
  const green = R("10422a 1f6a3a 2f9648 5cc456 a8e66a e4fab0"), cream = R("b8aca8 d8ccc0 fff7e4 ffffff");
  const tomato = R("6c1020 c4252c f04a36 ff9a70 ffd8c0"), orange = R("8a3208 c85a10 f47c18 ffa828 ffcc28 fff08a"), egg = R("2a1440 4a2670 7a44a8 a878d4 e0c4f4");
  const nap = (x, y, sx, sy) => ((sx >> 1) % 3 === 0 ? -0.05 : 0) + (sy % 4 === 0 ? -0.04 : 0) + HN[sy * D + sx] * 0.04;
  function fruit(x, y, rx, ry, ramp, stem) {
    part(() => {
      ell(x, y, rx, ry, ramp, { tx: speck(0.07) });
      dot(x - rx * 0.4, y - ry * 0.45, 0.55, WHITE);
      if (stem) { line(x, y - ry, x + 0.8, y - ry - 1.4, green[5], { w: 2 }); path([[x - 1.6, y - ry + 0.8], [x, y - ry], [x + 1.6, y - ry + 0.8]], green[9]); }
    });
  }
  function scene(f, t) {
    keep("back", () => {
      rect(9, 20, 55, 46, inside, { v: (x, y) => 0.75 - Math.max(0, 34 - y) * 0.06, tx: woodV(0.1) });
      for (const y of [36, 44]) line(10, y, 63, y, inside[2], { w: 2 });
      for (const x of [7, 61]) part(() => {
        rect(x, 18, 5, 49, wood, { v: qx => 0.72 - (qx - x) * 0.1, tx: woodV(0.11), bv: 0.9 });
        for (const y of [32, 50, 62]) { dot(x + 1.8, y, 0.55, wood[2]); dot(x + 1.6, y - 0.4, 0.3, wood[18]); }
      });
      part(() => {
        poly([[18, 4], [54, 4], [57, 14], [15, 14]], wood, { v: (x, y) => 0.66 - (y - 4) * 0.014 - (x - 36) * 0.004, tx: woodH(0.1), bv: 1.3 });
        for (const x of [20, 52]) dot(x, 7, 0.6, wood[3]);
      });
      part(() => {
        ell(36, 9, 7.2, 3.4, cream, { b: 0.1 });
        path(bez([30, 9.5], [35, 11.8], [40, 10.5], 8), cream[7]);
        poly([[42, 9], [45, 6], [48.6, 4.8], [46.6, 9], [50, 12], [45, 11]], green, { v: () => 0.6, bv: 1 });
        path([[42, 9], [47, 6]], green[17]); path([[42, 10], [48, 11.4]], green[6]);
        for (const x of [33, 36, 39]) path(bez([x - 0.6, 7], [x + 1, 9], [x - 0.2, 11.4], 6), cream[9]);
      });
      for (let x = 17; x <= 29; x += 6) part(() => { ell(x, 34, 3.5, 3.1, green, { tx: speck(0.1) }); path(bez([x - 2, 33], [x, 30.5], [x + 2.2, 34], 6), green[18]); line(x, 32, x, 36, green[16]); });
      for (let x = 45; x <= 57; x += 6) fruit(x, 34, 3.1, 3, tomato, true);
      part(() => rect(12, 37, 49, 2, wood, { v: (x, y) => 0.8 - (y - 37) * 0.2, tx: woodH(0.1) }));
    });
    const s = Math.round(Math.sin(t) * 2);
    line(36, 24, 31 + s, 32, wood[18]); line(36, 24, 41 + s, 32, wood[18]);
    dot(36, 24, 1, wood, { b: -0.2 });
    keep("basket", () => {
      part(() => { for (const [x, y] of [[33, 32], [38, 32], [36, 29.6]]) fruit(x, y, 3.1, 2.8, orange, true); });
      part(() => {
        poly([[29, 32], [44, 32], [41.4, 38.4], [31.6, 38.4]], wood, { v: (x, y) => 0.62 - (x - 36) * 0.025, tx: (x, y, sx, sy) => ((((sx / 5) | 0) + ((sy / 4) | 0)) & 1 ? 0.13 : -0.13) + (sy % 4 === 0 ? -0.12 : 0), bv: 1 });
        line(29, 32.2, 44, 32.2, wood[19], { w: 2 });
      });
    }, { x: s });
    const crate = (x, y, w, h) => part(() => {
      rect(x, y, w, h, wood, { v: (qx, qy) => 0.72 - (qy - y) * 0.025 - (qx - x - w / 2) * 0.006, tx: woodH(0.12), bv: 1 });
      line(x, y - 0.2, x + w - 1, y - 0.2, wood[20]);
      line(x, y + h / 2 - 0.4, x + w - 1, y + h / 2 - 0.4, wood[3], { w: 2 });
      for (const dx of [0, w - 2]) rect(x + dx, y, 2, h, wood, { v: qx => 0.58 - (qx - x - dx) * 0.1, tx: woodV(0.1), bv: 0.6 });
      for (const dx of [0.5, w - 1.5]) for (const dy of [1.5, h - 2]) { dot(x + dx, y + dy, 0.5, wood[2]); dot(x + dx - 0.2, y + dy - 0.3, 0.25, wood[19]); }
    });
    keep("goods", () => {
      for (const [x, y] of [[14, 45], [20, 44], [26, 45], [17, 49], [23, 49]]) fruit(x, y, 3.5, 3.2, tomato, true);
      crate(10, 51, 20, 8);
      for (const [x, y] of [[33, 47], [41, 47], [37, 44]]) part(() => {
        ell(x, y, 4.7, 4.3, green, { tx: mottle(0.12) });
        path(bez([x - 3.6, y - 1], [x - 2.4, y + 3.4], [x + 1, y + 3.6], 8), green[18]);
        path(bez([x + 3.6, y - 1.6], [x + 3, y + 2.6], [x + 0.6, y + 3.8], 8), green[6]);
        line(x, y - 3, x, y + 1, green[19]); line(x, y, x - 2, y - 2, green[19]); line(x, y - 1, x + 1.8, y - 2.6, green[17]);
      });
      crate(29, 51, 17, 8);
      for (const x of [48, 53, 58]) part(() => {
        seg(x + 1, 44, x - 1, 50, 2, 2.9, egg);
        rect(x, 41, 3, 2, green, { v: () => 0.45, bv: 0.6 });
        path([[x - 0.5, 43.2], [x + 0.5, 44.6], [x + 1.4, 43.2], [x + 2.2, 44.4], [x + 2.8, 43]], green[8]);
        line(x - 1.4, 47.4, x - 1.6, 50, egg[18]);
      });
      crate(46, 51, 18, 8);
      for (let x = 15; x <= 27; x += 6) part(() => {
        for (const dx of [-2, 0, 1.6]) curve(bez([x, 59.6], [x + dx * 0.4 - 0.8, 58], [x + dx - 1.4, 56.4], 5), 0.8, 0.4, green);
        seg(x, 59.4, x + 0.6, 64, 3, 0.5, orange);
        for (const y of [60.4, 62]) line(x - 1.6, y, x - 0.2, y + 0.3, orange[5]);
      });
      part(() => {
        for (let k = 0; k < 3; k++) {
          curve(bez([33 + k, 60 + k * 2], [40, 66], [48, 59 + k * 2], 8), 1.7, 1.3, orange, { b: 0.18 });
          dot(48.4, 58.7 + k * 2, 0.6, wood[5]);
          path(bez([34 + k, 60.4 + k * 2], [40, 64.4], [46.5, 59.6 + k * 2], 8), orange[20]);
        }
      });
      for (const [x, y] of [[54, 62], [59, 63]]) fruit(x, y, 3.7, 3.3, orange, true);
    });
    part(() => {
      stamp++;
      area(3.5, 8, 68, 30, (x, y, sx, sy) => {
        if (x < 3.5 || x > 67.5) return;
        const top = x < 9 ? 14 + (9 - x) : x > 62 ? 14 + (x - 62) : 14;
        const band = Math.floor((x - 3.5) / 8), lx = (x - 3.5) % 8 - 4;
        const wave = Math.sin(t * 2 - band * 0.9) * 1.2;
        const edge = 23 + wave + Math.sqrt(Math.max(0, 16 - lx * lx)) * 0.85;
        if (y < top - 0.5 || y > edge) return;
        const fold = Math.sin((lx + 4) / 8 * Math.PI) * 0.16 - (lx > 2.8 ? 0.14 : 0);
        let v = 0.6 + fold - (y - 18) * 0.012;
        if (y > 22.4 + wave) v -= 0.2; else if (y > 21.6 + wave) v += 0.14;
        if (y < 15.4) v += 0.2;
        if (y > edge - 0.6) v -= 0.14;
        plot(sx, sy, band % 2 === 0 ? green : cream, band % 2 === 0 ? v : v + 0.2, x, y, { tx: nap });
      });
    });
    line(9, 13.8, 62, 13.8, wood[17], { w: 2 });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    main.d.fill(0);
    main.g.fill(0);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return yaoya_greengrocer_hi;
}
]);
