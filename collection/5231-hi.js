window.pixelBatch("5231-hi",[
function(){
const sherwani_hi = (() => {
  // 金刺繍のシェルワニ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const ivory = R("vxyzzwwW", 22), skin = R("uvxyz", 12), shoe = R("tmnoop", 14), red = R("abbccde", 18);
  const silk = (lx, ly, x, y) => Math.sin(lx * 0.9 + Math.sin(ly * 0.22) * 2.2) * 0.05 + (((x * 2 + y) % 6 === 0) ? 0.05 : 0) + (h2(x, y) - 0.5) * 0.04;
  const legs = bake(() => {
    for (const s of [-1, 1]) {
      const x0 = 34 + s * 5 - 3.4;
      stamp(bake(() => rect(x0, 48, x0 + 7, 59, (lx, ly, x, y) => pick(ivory, 0.78 - Math.abs((lx - x0) / 7 - 0.34) * 0.8 + Math.sin(ly * 2 + lx) * 0.05 - (ly < 54 ? 0.25 : 0), x, y))));
      stamp(bake(() => {
        ball(34 + s * 7, 60, 5.6, 2.7, shoe, null, 0.08);
        cap(34 + s * 11, 59.4, 34 + s * 12.6, 57.2, 1.4, 0.5, shoe);
        for (let k = -2; k <= 2; k++) dot(34 + s * 7 + k * 1.5, 59 + Math.abs(k) * 0.2, C("p"), 2);
      }));
    }
  });
  const arms = bake(() => {
    for (const s of [-1, 1]) {
      stamp(bake(() => {
        cap(34 + s * 10, 16, 34 + s * 17, 37, 4.8, 3.6, (lx, ly, x, y, v) => pick(ivory, v * 0.55 + (s < 0 ? 0.4 : 0.26) + silk(lx, ly, x, y), x, y));
        line(34 + s * 13, 20, 34 + s * 18, 35, C(s < 0 ? "z" : "y"));
      }));
      stamp(bake(() => {
        ball(34 + s * 18, 40, 2.7, 2.9, skin, null, 0.12);
        for (let k = -1; k <= 1; k++) line(34 + s * 18 + k, 41, 34 + s * 18 + k * 1.1, 42.6, C("v"));
      }));
    }
  });
  const coat = bake(() => {
    poly([[24, 11.6], [44, 11.6], [46.2, 28], [44.2, 34], [49.2, 53.4], [18.8, 53.4], [23.8, 34], [21.8, 28]], (lx, ly, x, y) => {
      const t = (lx - 22) / 24;
      let v = 0.86 - Math.max(0, t - 0.55) * 0.75 - (t < 0.1 ? 0.06 : 0) + silk(lx, ly, x, y);
      if (ly > 36 && (Math.abs(lx - 27) < 0.6 || Math.abs(lx - 41) < 0.6)) v -= 0.2;
      if (ly > 36 && (Math.abs(lx - 28.2) < 0.6 || Math.abs(lx - 39.8) < 0.6)) v += 0.1;
      return pick(ivory, v, x, y);
    });
    line(34.3, 14, 34.3, 52.6, C("y"), 2);
    line(33.4, 14, 33.4, 52.6, C("w"));
  });
  const gold = bake(() => {
    const M = C("n"), H = C("o"), D = C("m");
    const g = (x, y, w = 2, c = M) => dot(x, y, c, w);
    for (const s of [-1, 1]) {
      for (let i = -3.4; i <= 3.4; i += 0.45) { g(34 + s * 16.2 + i, 34.6 - s * i * 0.3, 2, H); g(34 + s * 16.4 + i, 35.8 - s * i * 0.3, 1, D); }
      for (let i = -3; i <= 3; i += 1.5) g(34 + s * 15 + i, 31.6 - s * i * 0.3 + Math.cos(i * 2) * 0.5, 2);
      // 唐草
      for (let y = 36; y <= 50; y += 0.4) g(34 + s * (7.2 + 2.6 * Math.sin((y - 36) * 0.9)), y, 2, H);
      for (let y = 37; y <= 49; y += 3.5) {
        for (let a = 0; a < 5.2; a += 0.35) {
          const r = 1.9 - a * 0.26, side = Math.sin((y - 36) * 0.9) > 0 ? -1 : 1;
          g(34 + s * (7.2 + side * 3.3 + Math.cos(a) * r), y + Math.sin(a) * r, 1, H);
        }
        g(34 + s * 3, y, 3); g(34 + s * 4.3, y + 1, 2, D); g(34 + s * 11.6, y + 1.6, 2, D);
      }
    }
    for (let x = 19.4; x <= 48.6; x += 0.4) { g(x, 51.6, 2, H); g(x, 52.8, 1, D); }
    for (let x = 20; x <= 48; x += 2) { g(x, 49.6, 2); g(x + 1, 48.8, 1, H); }
    for (let y = 16; y <= 30; y += 3) {
      for (const s of [-1, 1]) { g(34 + s * 2, y, 3); g(34 + s * 3.2, y + 0.8, 2, H); g(34 + s * 4.4, y + 1.4, 2); g(34 + s * 4.2, y + 0.1, 1, D); }
    }
  }, false);
  const buttons = bake(() => {
    for (let y = 17; y <= 39; y += 4.3) { ball(34.3, y, 1.1, 1.1, shoe, null, 0.18); dot(34, y - 0.3, C("W"), 1); }
  });
  const collar = bake(() => {
    ball(34, 8, 3.8, 3.7, skin, null, 0.12);
    stamp(bake(() => {
      poly([[27.8, 8.8], [33, 11], [35, 11], [40.2, 8.8], [41.2, 14.2], [26.8, 14.2]], (lx, ly, x, y) => pick(ivory, 0.8 - (lx - 34) * 0.035 + silk(lx, ly, x, y), x, y));
      for (let x = 27.6; x <= 40.6; x += 0.5) { dot(x, 13, C("o"), 2, 1); dot(x, 13.8, C("m"), 2, 1); }
      for (let x = 28.8; x <= 39.4; x += 2.6) dot(x, 11.6 + (x > 32 && x < 36 ? 0.6 : 0), C("n"), 2);
      line(34, 11, 34, 14, C("y"));
    }));
  });
  const shawl = bake(() => {
    poly([[39.6, 10.6], [48.4, 13], [50.4, 25], [52.2, 47.6], [44, 48.6], [42.8, 26], [39, 17]], (lx, ly, x, y) => {
      const fold = Math.sin((lx - (ly - 11) * 0.13) * 1.35);
      return pick(red, 0.56 + fold * 0.24 - (lx > 49 ? 0.14 : 0) + (((x + y * 2) % 7 === 0) ? 0.14 : 0), x, y);
    });
    line(42, 14, 45, 45, C("d"), 2);
    for (let x = 44.4; x <= 51.8; x += 0.4) { dot(x, 45.2, C("o"), 2); dot(x, 46.4, C("m"), 2, 1); }
    for (let x = 44.8; x <= 52; x += 1.25) { line(x, 48.6, x + 0.2, 50.8, C("o")); dot(x + 0.2, 50.8, C("n"), 2); }
    for (let y = 17; y <= 41; y += 6) {
      const x = 46.6 + (y - 17) * 0.06;
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4; dot(x + Math.cos(a) * 1.3, y + 1 + Math.sin(a) * 1.3, C("o"), 2); }
      dot(x, y + 1, C("p"), 2);
    }
  });
  function scene(f) {
    const beam = 60 - (f / N) * 66;
    const shine = (c, x, y) => {
      const d = Math.abs(y / Z - 0.5 - beam);
      return d < 2 ? mix(c, C("W"), 0.75) : d < 4 ? mix(c, C("p"), 0.8) : d < 6 ? mix(c, C("p"), 0.4) : c;
    };
    stamp(legs); stamp(arms); stamp(coat); stamp(gold, 0, 0, shine); stamp(buttons, 0, 0, shine); stamp(collar);
    const w = Math.sin(f / N * TAU);
    stampRows(shawl, (y) => Math.round(w * Z * cl((y / Z - 14) / 32, 0, 1) * 1.2));
    for (const [ox, k] of [[24, 0], [39, 1], [30, 2]]) {
      const y = beam + k * 2 - 2;
      if (y > 16 && y < 52 && f % 3 !== k) spark(ox, y, 5, C("p"));
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sherwani_hi;
},
function(){
const kariginu_hi = (() => {
  // 公家の狩衣　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const moegi = R("fgghiij", 22), purple = R("KFGGHI", 18), skin = R("vxyzzw", 16), black = R("KK1123", 14), inner = R("345ww", 10), red = R("abcde", 10);
  const crest = (lx, ly) => {
    const u = ((lx % 7) + 7) % 7 - 3.5, v = (((ly + (Math.floor(lx / 7) % 2) * 3.5) % 7) + 7) % 7 - 3.5;
    const d = Math.hypot(u, v), a = Math.atan2(v, u);
    return d < 2.1 && d > 0.7 && Math.cos(a * 4) > -0.3 ? 1 : 0;
  };
  const cloth = (v, lx, ly, x, y) => pick(moegi, v + (crest(lx, ly) ? 0.2 : 0) + (((x + y * 3) % 5 === 0) ? 0.05 : 0) + (h2(x, y) - 0.5) * 0.04, x, y);
  const hakama = bake(() => {
    poly([[25, 45], [43, 45], [47.4, 58.4], [35.8, 58.4], [34, 50], [32.2, 58.4], [20.6, 58.4]], (lx, ly, x, y) => {
      const fold = Math.sin((lx - 34) * (1.9 - (ly - 45) * 0.03));
      return pick(purple, 0.56 + fold * 0.26 - (lx - 34) / 90 + (((x + y) % 4 === 0) ? 0.08 : 0), x, y);
    });
    for (const s of [-1, 1]) stamp(bake(() => {
      ball(34 + s * 8, 60, 5.7, 2.6, black, null, 0.15);
      line(34 + s * 6, 58.6, 34 + s * 10, 58.8, C("4"));
    }));
  });
  const sleeve = (s, d) => bake(() => {
    const X = (v) => 34 + s * v;
    poly([[X(10), 23.6], [X(18), 27], [X(27.4), 33 - d], [X(28.4), 49.4 - d], [X(20), 52.4 - d / 2], [X(12), 46]], (lx, ly, x, y) => {
      const u = Math.abs(lx - 34), k = cl((u - 10) / 18, 0, 1);
      const fold = Math.sin((u * 0.55 - (ly + d * k) * 0.28) * 2.1) * 0.13 + (Math.abs((u - 14) - (ly - 36) * 0.35) < 0.8 ? -0.25 : 0);
      if (u > 25.4 || ly > 48.6 - d * k) return pick(moegi, 0.34 + fold, x, y);
      return cloth(0.6 + fold - (s > 0 ? 0.08 : 0), lx, ly + d * k, x, y);
    });
    for (let y = 34 - d; y <= 48 - d; y += 1) { dot(X(25), y, C("d"), 2, 3); dot(X(25), y + 0.55, C("R"), 2, 1); }
    for (const [ex, ey, c] of [[23, 56, "c"], [27, 55, "d"]]) {
      line(X(25), 48 - d, X(ex), ey - d, C(c), 2);
      ball(X(ex), ey + 0.6 - d, 0.9, 1, red, null, 0.2);
      for (let k = -1; k <= 1; k++) line(X(ex), ey + 1 - d, X(ex) + k * 0.8, ey + 3 - d, C("o"));
    }
  });
  const sleeveSet = [-1, 1].map(s => [-3, -2, -1, 0, 1, 2, 3].map(d => sleeve(s, d)));
  const torso = bake(() => {
    poly([[25, 25.6], [43, 25.6], [46.4, 48.2], [21.6, 48.2]], (lx, ly, x, y) => cloth(0.62 - (lx - 30) / 55 + Math.sin(lx * 1.2 + Math.sin(ly * 0.3)) * 0.08, lx, ly, x, y));
    for (const s of [-1, 1]) {
      poly([[34 + s * 6, 25.6], [34 + s * 12.4, 24.6], [34 + s * 14.4, 30], [34 + s * 9, 34.4]], (lx, ly, x, y) => pick(inner, 0.85 - (ly - 25) * 0.05, x, y));
      line(34 + s * 9, 27, 34 + s * 11, 32, C("c"), 2);
      line(34 + s * 10.4, 26.6, 34 + s * 12.4, 30.8, C("d"), 2);
      line(34 + s * 6, 26, 34 + s * 9, 34.4, C("g"), 2);
    }
    rect(23.4, 40.6, 44.6, 44, (lx, ly, x, y) => pick(moegi, 0.28 + (ly < 41.6 ? 0.2 : 0) + ((x % 5 === 0) ? 0.1 : 0), x, y));
    rect(30.6, 40.6, 33.8, 49, (lx, ly, x, y) => pick(moegi, 0.62 - (lx - 30.6) * 0.1, x, y));
    rect(34.6, 40.6, 36.8, 48, (lx, ly, x, y) => pick(moegi, 0.34, x, y));
    line(32, 42.4, 32, 48.4, C("j"));
  });
  const face = [false, true].map(blink => bake(() => {
    ball(34, 19, 8.2, 7.7, skin, null, 0.26);
    for (const x of [30.5, 37.5]) {
      if (blink) line(x - 1, 20.4, x + 1, 20.4, C("K"), 2);
      else {
        ell(x, 19.8, 1.1, 1.3, C("K"));
        dot(x - 0.3, 19.3, C("W"), 2);
        line(x - 1.3, 18.3, x + 1.2, 18.2, C("t"));
      }
      ell(x + 0.2, 16, 1.6, 0.8, C("t"));
    }
    line(34.2, 20.4, 33.8, 21.8, C("x"));
    ell(34, 23.3, 1.6, 0.7, C("c"));
    dot(34, 23, C("e"), 3, 1);
    for (const x of [29, 39]) ell(x, 22.2, 1.6, 0.9, (lx, ly, px, py) => ((px + py) % 2 ? C("M") : 0));
  }));
  const collar = bake(() => {
    poly([[26.8, 25], [34, 28], [41.2, 25], [40, 29], [34, 31.4], [28, 29]], (lx, ly, x, y) => pick(moegi, 0.45 - (ly - 27) * 0.05, x, y));
    line(28, 26.6, 34, 29, C("j"), 2); line(34, 29, 40, 26.6, C("h"), 2);
    ball(39.4, 27.4, 0.8, 0.8, inner);
  });
  const hat = bake(() => {
    poly([[25.8, 15], [27, 8], [31, 4], [38, 2.8], [42.2, 7], [42.2, 15], [38, 12], [30, 12]], (lx, ly, x, y) => {
      const sh = lt((lx - 34) / 12, (ly - 10) / 12, 0.75);
      return pick(black, sh * 0.9 + ((h2(x, y) - 0.5) * 0.12) + ((x - y) % 4 === 0 ? 0.07 : 0), x, y);
    });
    line(30, 6.2, 34, 4.2, C("3"), 2);
    line(33, 8, 39, 8, C("K"), 2); line(32, 10, 40.4, 10, C("K"), 2);
    rect(25.6, 12.6, 42.6, 15.2, (lx, ly, x, y) => pick(black, 0.62 - Math.abs(lx - 31) / 26 - (ly > 14.2 ? 0.2 : 0), x, y));
  });
  function scene(f) {
    const ph = f / N * TAU;
    const fl = Math.round(3 * Math.sin(ph)), fr = Math.round(3 * Math.sin(ph - 1.2));
    stamp(hakama);
    stamp(sleeveSet[0][fl + 3]); stamp(sleeveSet[1][fr + 3]);
    stamp(torso);
    stamp(face[f % 48 > 44 ? 1 : 0]);
    stamp(collar); stamp(hat);
    line(27, 15, 29, 23.4, C("K")); line(41, 15, 39, 23.4, C("K"));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kariginu_hi;
},
function(){
const sheepskin_boots_hi = (() => {
  // もこもこムートンブーツ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const front = R("tuvvxxy", 22), rear = R("ttuvvx", 18), wool = R("xyzzwwWW", 22), sole = R("vxyz", 10), floorR = R("12345", 8);
  const nap = (x, y) => (vn(x * 0.42, y * 0.42) - 0.5) * 0.17 + (h2(x, y) - 0.5) * 0.11;
  const shadow = bake(() => ball(34, 60.2, 27.4, 2.6, floorR, null, 0.1));
  const boot = (cx, by, back) => bake(() => {
    const r = back ? rear : front;
    const body = [[cx - 8, by - 34], [cx + 9, by - 34], [cx + 11.2, by - 16], [cx + 11.2, by - 3], [cx - 7, by - 3], [cx - 8, by - 16]];
    const toe = (lx, ly) => (((lx - cx + 8) / 10.2) ** 2 + ((ly - by + 8) / 8.2) ** 2 <= 1);
    area(cx - 19, by - 34, cx + 12, by - 2, (lx, ly, x, y) => {
      const onBody = inside(body, lx, ly), onToe = toe(lx, ly) || (lx >= cx - 8 && lx < cx + 6 && ly >= by - 9 && ly < by - 2);
      if (!onBody && !onToe) return 0;
      const t = (lx - cx + 9) / 21;
      let v = 0.86 - Math.abs(t - 0.34) * 0.75 + nap(x, y);
      if (lx < cx - 4 && ly > by - 17) v = lt((lx - cx + 8) / 12, (ly - by + 8) / 10, 0.7) * 0.85 + 0.1 + nap(x, y);
      const crease = Math.abs(ly - (by - 13 + Math.sin((lx - cx) * 0.5) * 1.2));
      if (crease < 0.6 && lx < cx + 3) v -= 0.2;
      return pick(r, v, x, y);
    });
    poly([[cx - 17.4, by - 5], [cx + 11.4, by - 5], [cx + 11.4, by - 1], [cx + 8, by + 0.4], [cx - 14, by + 0.4], [cx - 17.4, by - 2]], (lx, ly, x, y) => {
      if (ly >= by - 1.2) return pick(front, (x % 6 < 3 ? 0.02 : 0.18), x, y);
      return pick(sole, (ly < by - 4 ? 0.95 : 0.6 - (ly - by + 4) * 0.08) - (back ? 0.2 : 0) + (h2(x, y) - 0.5) * 0.12, x, y);
    });
    for (let y = by - 28; y < by - 6; y += 1.6) { line(cx + 3, y, cx + 3, y + 0.7, C(back ? "y" : "z")); dot(cx + 3.9, y + 0.4, C(back ? "t" : "u"), 1, 2); }
    for (let x = cx - 14; x < cx; x += 1.7) dot(x, by - 12 + (x - cx + 7) * (x - cx + 7) / 18, C(back ? "y" : "z"), 3, 2);
  });
  const fleece = (cx, by, back, jig) => bake(() => {
    const top = by - 34;
    const curl = (lx, ly, x, y) => {
      const a = vn(x * 0.33, y * 0.33);
      return (Math.abs(a - 0.5) < 0.06 ? -0.15 : (a - 0.5) * 0.22) + (h2(x, y) - 0.5) * 0.06;
    };
    const tone = back ? -0.1 : 0.06;
    ball(cx + 0.5, top + 1, 10.2, 4.2, wool, curl, tone);
    for (let i = 0; i < 6; i++) ball(cx - 8 + i * 3.6, top + 2 + (i % 2 ? jig : -jig) * 0.6, 3.5, 3.7, wool, curl, tone + 0.08);
    for (let i = 0; i < 5; i++) ball(cx - 6 + i * 3.4, top - 1 - (i % 2 ? -jig : jig) * 0.7, 3.1, 3.1, wool, curl, tone + 0.18);
  });
  const rearBoot = boot(46, 55, true), frontBoot = boot(25, 60, false);
  const rearWool = [-1, 0, 1].map(j => fleece(46, 55, true, j)), frontWool = [-1, 0, 1].map(j => fleece(25, 60, false, j));
  function scene(f) {
    const ph = f / N * TAU * 2;
    const lift = [Math.max(0, 5 * Math.sin(ph)), Math.max(0, -5 * Math.sin(ph))];
    stamp(shadow);
    const jr = Math.round(1.2 * Math.sin(f / N * TAU * 4 + 2)), jf = Math.round(1.2 * Math.sin(f / N * TAU * 4));
    const ur = -U(lift[0]), uf = -U(lift[1]);
    stamp(rearBoot, 0, ur); stamp(rearWool[jr + 1], 0, ur);
    stamp(frontBoot, 0, uf); stamp(frontWool[jf + 1], 0, uf);
    for (let i = 0; i < 2; i++) {
      const s = Math.sin(ph + i * Math.PI);
      if (lift[i] < 0.5 && s > -0.5 && s <= 0.1) {
        const x = i ? 25 : 46, y = i ? 59 : 54;
        for (const d of [-19, -18, -20, 13, 15, 16]) { const q = Math.abs(d) % 3; dust(x + d, y - q, C(q ? "4" : "5"), 2 + q); }
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sheepskin_boots_hi;
},
function(){
const tepache_hi = (() => {
  // パイナップルのテパチェ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const clay = R("tuqqrrsy", 22), juice = R("mnnoopp", 20), skin = R("tmmnnoop", 20), leafR = R("fgghhiij", 14), glass = R("CDEW", 10);
  const grit = (x, y) => (fbm(x * 0.2, y * 0.2) - 0.5) * 0.16 + (h2(x, y) - 0.5) * 0.09;
  const jar = bake(() => {
    stamp(bake(() => {
      cap(52, 10, 60, 17, 2.3, 2.3, (lx, ly, x, y, v) => pick(clay, v * 0.8 + grit(x, y), x, y));
      cap(58, 17, 54, 22, 2.1, 2.1, (lx, ly, x, y, v) => pick(clay, v * 0.6 + grit(x, y), x, y));
    }));
    stamp(bake(() => {
      ell(46, 18, 13.2, 11.7, (lx, ly, x, y, nx, ny, nz) => pick(clay, lt(nx, ny, nz) * 0.86 + 0.02 + grit(x, y) + (Math.abs(Math.sin((lx + ly) * 0.9)) > 0.98 ? -0.08 : 0), x, y));
      line(40, 25, 52, 9, C("u"), 2); line(43, 27, 56, 13, C("u"), 2);
      line(40.8, 25.4, 52.8, 9.4, C("s")); line(43.8, 27.4, 56.8, 13.4, C("s"));
      for (let i = 0; i < 8; i++) {
        const x = 43 + i * 1.6, y = 23.6 - i * 1.7;
        dot(x, y, C("y"), 3); dot(x + 2, y + 1.6, C("y"), 3); dot(x + 1.1, y + 0.6, C("t"), 2);
      }
      ball(41, 12.5, 2.2, 1.4, clay, null, 0.35);
    }));
    stamp(bake(() => {
      cap(38, 17, 30, 20, 5.2, 3.6, (lx, ly, x, y, v) => pick(clay, v * 0.85 + grit(x, y), x, y));
      cap(31, 17, 27, 25, 2.5, 2.5, (lx, ly, x, y, v) => pick(clay, v * 0.7 + 0.3, x, y));
      cap(29.6, 19.6, 27.8, 23.2, 1.2, 1.2, C("t"));
    }));
  });
  const pine = bake(() => {
    for (const [dx, dy, k] of [[-7, -5, 0.25], [7, -5, 0.2], [-4, -10, 0.5], [4, -10, 0.42], [0, -12, 0.68]]) {
      stamp(bake(() => {
        poly([[46.4, 36.4], [50 + dx, 36 + dy], [53.6, 36.4]], (lx, ly, x, y) => pick(leafR, k + (lx - 50 - dx * (36 - ly) / -dy < 0 ? 0.22 : -0.08) + (h2(x, y) - 0.5) * 0.1, x, y));
        line(50, 36, 50 + dx * 0.8, 36 + dy * 0.8, C("g"));
      }));
    }
    stamp(bake(() => {
      ell(50, 48, 10.8, 13.2, (lx, ly, x, y, nx, ny, nz) => {
        const u = Math.asin(cl(nx / Math.sqrt(1 - ny * ny * 0.6 + 0.001), -1, 1)) * 7.5, w = ly;
        const a = (((u + w) % 5) + 5) % 5, b = (((u - w) % 5) + 5) % 5;
        let v = lt(nx, ny, nz) * 0.82 + 0.06 + (h2(x, y) - 0.5) * 0.08;
        if (a < 0.75 || b < 0.75) v -= 0.34;
        else {
          const c = Math.hypot(a - 2.9, b - 2.9);
          if (c < 0.6) return pick(clay, v * 0.4, x, y);
          if (c < 1.5) v += 0.14;
        }
        return pick(skin, v, x, y);
      });
    }));
  });
  const glassL = bake(() => {
    poly([[10, 33.6], [35.4, 33.6], [32.4, 60.4], [13, 60.4]], (lx, ly, x, y) => {
      const l = 10 + (ly - 34) * 0.115, t = (lx - l) / (45.4 - 2 * l);
      if (ly < 38.6) return pick(glass, 0.72 - Math.abs(t - 0.25) * 0.45 + (t > 0.88 ? -0.25 : 0), x, y);
      if (ly > 56.6) return pick(glass, 0.55 - (ly - 56.6) * 0.1 + Math.sin(t * 16) * 0.16, x, y);
      let v = 0.86 - Math.abs(t - 0.3) * 0.7 - (ly - 39) / 80 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.14;
      if (t < 0.07 || t > 0.93) v += 0.2;
      return pick(juice, v, x, y);
    });
    rect(10.8, 38.4, 34.6, 40.6, (lx, ly, x, y) => pick(juice, 0.98 - (ly - 38.4) * 0.12 - (h2(x >> 1, y) > 0.8 ? 0.12 : 0), x, y));
    line(10.4, 33.8, 35, 33.8, C("W"), 2);
  });
  const cube = [0, 1].map(() => bake(() => {
    poly([[18, 43], [25, 42], [26, 49], [19, 50]], (lx, ly, x, y) => pick(juice, 0.96 - (ly - 42) * 0.04 - (lx - 18) * 0.015 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.2, x, y));
    line(19, 43, 24.4, 42.4, C("W"), 2); line(18.6, 43.4, 19.4, 49, C("W"), 2);
    line(25.4, 43, 25.8, 49, C("n")); line(19.6, 49.6, 25.8, 49, C("n"));
  }, false));
  function scene(f) {
    const ph = f / N * TAU;
    stamp(jar); stamp(pine); stamp(glassL);
    for (let x = 11; x <= 34.4; x += 1) {
      if ((Math.round(x) + Math.floor(f / 4)) % 4 < 2) dot(x, 38.2, C("w"), 3, 2);
    }
    for (let i = 0; i < 2; i++) {
      const a = ph + i * Math.PI;
      stamp(cube[i], U(6 * Math.cos(a)), U(2.5 * Math.sin(a) + i * 2 + 0.2));
    }
    for (let i = 0; i < 16; i++) {
      const y = 55 - ((f * (i % 2 ? 1 : 0.5) + i * 7) % 16), x = 14 + (i * 7) % 18 + Math.sin(ph * 3 + i) * 0.4;
      dot(x, y, C(i % 3 ? "w" : "p"), i % 3 === 0 ? 3 : 2);
      if (i % 3 === 0) dot(x - 0.3, y - 0.3, C("W"), 1);
    }
    line(13, 36, 15, 55, C("W"), 2); line(31.6, 42, 30.6, 52, C("p"));
    for (let y = 24.5; y < 39.6; y += 0.4) {
      const x = 26.2 - (y - 25) * (y - 25) / 50;
      const g = (y * 2 - f * 2 + 96) % 10;
      dust(x - 0.9, y, C("n"), 2); dust(x, y, C(g < 3 ? "w" : g < 6 ? "p" : "o"), 3); dust(x + 1, y, C("o"), 2); dust(x + 1.7, y, C("m"), 1);
    }
    for (let i = 0; i < 9; i++) {
      const a = (f + i * 5) % 12, side = (i - 4) * 0.55;
      dust(21 + side * 3 + side * a / 3, 37.6 - a * (12 - a) / 9, C(i % 2 ? "p" : "o"), a < 8 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tepache_hi;
},
function(){
const mint_julep_hi = (() => {
  // ミントジュレップ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const silver = R("12344555WW", 28), iceR = R("CDEEWW", 16), mintA = R("fgh", 8), mintB = R("ghhi", 10), mintC = R("hiij", 10);
  const leaf = (x, y, a, len, r) => {
    const dx = Math.cos(a), dy = Math.sin(a), mx = x + dx * len * 0.5, my = y + dy * len * 0.5;
    stamp(bake(() => {
      const p = [[x, y]];
      for (let i = 1; i < 9; i++) {
        const t = i / 9, w = len * 0.36 * Math.sin(Math.pow(t, 0.8) * Math.PI) * (i % 2 ? 1.06 : 0.9);
        p.push([x + dx * len * t - dy * w, y + dy * len * t + dx * w]);
      }
      p.push([x + dx * len, y + dy * len]);
      for (let i = 8; i > 0; i--) {
        const t = i / 9, w = len * 0.36 * Math.sin(Math.pow(t, 0.8) * Math.PI) * (i % 2 ? 1.06 : 0.9);
        p.push([x + dx * len * t + dy * w, y + dy * len * t - dx * w]);
      }
      poly(p, (lx, ly, px, py) => {
        const side = (lx - x) * -dy + (ly - y) * dx, along = (lx - x) * dx + (ly - y) * dy;
        const vein = (((along - Math.abs(side) * 0.9) % 2.8) + 2.8) % 2.8;
        let v = 0.5 + (side < 0 ? 0.2 : -0.14) - Math.hypot(lx - mx, ly - my) / len * 0.2 + (h2(px, py) - 0.5) * 0.12;
        if (vein < 0.45) v += 0.24;
        return pick(r, v, px, py);
      });
      line(x, y, x + dx * len * 0.84, y + dy * len * 0.84, r[r.length - 1], 2);
    }));
  };
  const backLeaves = [-2, -1, 0, 1, 2].map(sway => bake(() => {
    cap(40, 30, 43, 17, 1.1, 0.8, (lx, ly, x, y, v) => pick(mintA, v, x, y));
    leaf(43, 20, -0.2 + sway * 0.08, 15, mintB);
    leaf(42, 20, -2.6 + sway * 0.08, 11, mintA);
    leaf(43, 17, -1.15 + sway * 0.1, 15, mintC);
    leaf(42, 18, -2.0 + sway * 0.1, 13, mintB);
    leaf(39, 27, 0.15 - sway * 0.06, 15, mintA);
  }));
  const frontLeaves = [-2, -1, 0, 1, 2].map(sway => bake(() => {
    leaf(36, 33, -2.9 - sway * 0.05, 9, mintB);
    leaf(38, 33, -0.7 + sway * 0.08, 11, mintC);
  }));
  const ice = bake(() => {
    stamp(bake(() => ball(33, 33, 17.2, 11.2, iceR, (lx, ly, x, y) => (vn(x * 0.3, y * 0.3) - 0.5) * 0.5 + (h2(x, y) - 0.5) * 0.1, 0.22)));
    const chips = [[20, 32], [27, 27], [35, 25], [42, 30], [31, 32], [24, 35], [38, 34], [46, 34], [33, 29], [17, 35], [29, 35], [42, 35]];
    chips.forEach(([x, y], i) => {
      stamp(bake(() => {
        const s = i > 8 ? 0.7 : 1;
        poly([[x - 3 * s, y], [x - s, y - 3 * s], [x + 3 * s, y - 2 * s], [x + 4 * s, y + 2 * s], [x, y + 4 * s]], (lx, ly, px, py) => {
          const facet = lx - x + (ly - y) * 1.4 < -1.4 ? 0.95 : ly - y > (lx - x) * 0.3 + 0.6 ? 0.42 : 0.72;
          return pick(iceR, facet + (i % 2 ? -0.08 : 0.04) + (h2(px, py) - 0.5) * 0.08, px, py);
        });
        line(x, y + 3 * s, x + 3 * s, y + s, C("D"));
        line(x - 2 * s, y - 0.4, x - 0.6 * s, y - 2.4 * s, C("W"));
      }));
    });
  });
  const cup = bake(() => {
    const wallTone = (t, x, y) => {
      let v = 0.92 - Math.abs(t - 0.34) * 1.05;
      if (t > 0.15 && t < 0.23) v = 1;
      if (t > 0.9) v += 0.22;
      return pick(silver, v + (vn(x * 0.8, y * 0.08) - 0.5) * 0.08, x, y);
    };
    stamp(bake(() => poly([[15, 36], [52.4, 36], [47.4, 58], [20, 58]], (lx, ly, x, y) => {
      const l = 15 + (ly - 36) * 0.23;
      return wallTone((lx - l) / (67.4 - l - l), x, y);
    })));
    stamp(bake(() => {
      rect(13.6, 34.6, 53.8, 37.8, (lx, ly, x, y) => wallTone((lx - 14) / 39, x, y));
      line(13.8, 35, 53.4, 35, C("W"), 2); line(14, 37.4, 53.4, 37.4, C("2"));
      ell(33.5, 59, 16.2, 2.8, (lx, ly, x, y, nx) => wallTone((nx + 1) / 2, x, y));
      rect(19, 55, 49, 58, (lx, ly, x, y) => wallTone((lx - 19) / 29, x, y));
      for (let x = 20; x <= 48; x += 1.5) dot(x, 56.4, C("2"), 2);
    }));
    line(18, 40.4, 49.4, 40.4, C("3"), 2); line(18.4, 41.2, 49, 41.2, C("W"));
    // 霜
    area(16, 41.6, 51.6, 54.6, (lx, ly, x, y) => {
      const c = get(x, y);
      if (!c) return 0;
      const n = fbm(x * 0.16, y * 0.16), h = h2(x, y);
      if (h > 0.975) return C("W");
      if (n > 0.55 && h > 0.4) return mix(c, C(h > 0.75 ? "W" : "E"), 0.55);
      return h < 0.04 ? C("E") : 0;
    });
    for (const [x, y] of [[24, 50], [39, 46], [44, 51], [30, 52]]) {
      cap(x, y, x, y + 1.6, 0.5, 0.9, C("E")); dot(x - 0.3, y + 1, C("W"), 2);
    }
  });
  function scene(f) {
    const ph = f / N * TAU;
    const sway = Math.round(1.6 * Math.sin(ph * 2));
    const sx = 16 + 5 * Math.cos(ph), sy = 8 + 2 * Math.sin(ph);
    part(() => cap(sx, sy, 30, 34, 1.8, 1.8, (lx, ly, x, y, v) => {
      const stripe = (((lx - sx) + (ly - sy) * 2) % 8 + 8) % 8 < 4;
      return stripe ? pick(R_red, v, x, y) : pick(silver, v * 0.4 + 0.66, x, y);
    }));
    stamp(backLeaves[sway + 2]); stamp(ice); stamp(frontLeaves[sway + 2]); stamp(cup);
    const gl = [[22, 45], [41, 50], [34, 27], [27, 52], [45, 42], [20, 32]];
    const i = Math.floor(f / 8);
    spark(gl[i][0], gl[i][1], [3, 4, 6, 9, 9, 6, 4, 3][f % 8], C("E"));
    spark(gl[(i + 2) % 6][0] + 2, gl[(i + 2) % 6][1] - 1, [0, 0, 2, 3, 3, 2, 0, 0][f % 8], C("E"));
  }
  const R_red = R("abcde", 12);

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mint_julep_hi;
},
function(){
const falooda_hi = (() => {
  // バラ色のファルーダ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const glassR = R("CDEEWW", 16), milk = R("JLLMMRR", 22), cream = R("yzzwwWW", 20), rose = R("abJLMR", 14), cherry = R("abcde", 14), wafer = R("mnoyz", 14);
  const stem = bake(() => {
    rect(31, 47, 38, 58.4, (lx, ly, x, y) => pick(glassR, 0.78 - Math.abs(lx - 32.6) / 7 + (lx > 36.6 ? 0.3 : 0), x, y));
    stamp(bake(() => ball(34, 51.2, 5.2, 2.6, glassR, null, 0.1)));
    stamp(bake(() => {
      ball(34, 59, 15.2, 3.2, glassR, (lx, ly) => Math.sin(Math.hypot((lx - 34) / 4, ly - 59) * 2.4) * 0.08, 0.06);
      line(24, 57.6, 31, 57, C("W"), 2);
    }));
  });
  const half = (y) => (y < 36 ? 17 - (y - 22) * 0.1 : 15.6 - (y - 36) * (y - 36) / 14);
  const liquid = bake(() => {
    area(17, 23, 51.6, 49.6, (lx, ly, x, y) => {
      if (ly < 22.8 || ly > 49.4) return 0;
      const w = half(ly), u = (lx - 34) / w;
      if (w <= 0 || Math.abs(u) > 1) return 0;
      if (ly < 26) return pick(glassR, 0.66 - u * 0.2, x, y);
      const swirl = fbm(x * 0.09, y * 0.14) - 0.5;
      let v = 0.66 - Math.abs(u + 0.3) * 0.34 + swirl * 0.24;
      if (ly >= 39) v -= 0.14 + (ly - 39) * 0.02;
      if (ly >= 43 + Math.sin(lx * 0.5) * 0.8) v -= 0.22;
      if (Math.abs(u) > 0.9) return pick(glassR, 0.5 - u * 0.25, x, y);
      return pick(milk, v, x, y);
    });
  });
  const rim = bake(() => {
    rect(16, 22.8, 53, 26, (lx, ly, x, y) => pick(glassR, 0.82 - Math.abs(lx - 28) / 44 - (ly > 24.8 ? 0.2 : 0) + (lx > 49 ? 0.25 : 0), x, y));
    line(17, 23.2, 51.6, 23.2, C("W"), 2);
  });
  const stick = bake(() => {
    poly([[41, 22], [50, 5], [55.2, 8], [47, 23.4]], (lx, ly, x, y) => {
      const a = ((lx + ly) % 3 + 3) % 3, b = ((lx - ly) % 3 + 3) % 3;
      const side = (lx - 41) * 17 + (ly - 22) * 9;
      let v = 0.78 - side / 220;
      if (a < 0.6 || b < 0.6) v -= 0.34;
      return pick(wafer, v + (h2(x, y) - 0.5) * 0.08, x, y);
    });
    line(50, 5.4, 54.6, 8.2, C("z"), 2);
  });
  const scoop = bake(() => {
    const speck = (lx, ly, x, y) => (vn(x * 0.24, y * 0.24) - 0.5) * 0.2 + (h2(x, y) - 0.5) * 0.07;
    ball(30, 17, 11.2, 9.2, cream, speck, 0.12);
    ball(30, 22, 13.2, 3.8, cream, speck, 0.14);
    for (let k = 0; k < 7; k++) ball(19.5 + k * 3.5, 22.6 + Math.sin(k * 2) * 0.6, 2.2, 1.9, cream, speck, 0.18);
    for (const [x, y] of [[25, 14], [33, 19], [29, 11], [36, 15], [23, 19], [28, 18], [38, 20], [22, 15]]) { dot(x, y, C("M"), 3); dot(x - 0.3, y - 0.3, C("R"), 1); }
    line(24, 12, 28, 10, C("W"), 2);
  });
  const syrup = bake(() => {
    ball(31, 10, 6.2, 3.2, rose, null, 0.15);
    cap(26, 10, 25, 14.4, 1.5, 1.1, (lx, ly, x, y, v) => pick(rose, v * 0.8 + 0.2, x, y));
    cap(36, 11, 37, 16.4, 1.5, 1.1, (lx, ly, x, y, v) => pick(rose, v * 0.8 + 0.1, x, y));
    line(28, 8.6, 31, 8, C("R"), 2);
  });
  const berry = bake(() => {
    stamp(bake(() => ball(31, 6, 2.8, 2.6, cherry, null, 0.08)));
    dot(30.2, 5.2, C("W"), 2);
    line(31.6, 4, 33, 2.8, C("g"), 2); line(33, 2.8, 35.4, 3.6, C("h"), 2);
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(stem); stamp(liquid);
    const inMilk = (x, y) => y > 26.6 && y < 49 && Math.abs(x - 34) < half(y) * 0.88;
    for (let i = 0; i < 6; i++) {
      for (let x = 19; x <= 49; x += 0.4) {
        const y = 35.6 + i * 1.75 + 1.5 * Math.sin(x * 0.55 + i * 1.7 + ph);
        if (!inMilk(x, y)) continue;
        dot(x, y, C(i % 2 ? "w" : "z"), 2);
        if (inMilk(x, y + 0.6)) dot(x, y + 0.6, C(i < 3 ? "L" : "J"), 2, 1);
      }
    }
    for (let i = 0; i < 26; i++) {
      const y = 28 + (i * 5 + Math.floor(f * (i % 2 ? 1 : 0.5))) % 24;
      const x = 22 + (i * 11) % 25 + Math.sin(ph * 2 + i);
      if (inMilk(x, y)) { dot(x, y, C(i % 3 ? "1" : "K"), 3); dot(x - 0.3, y - 0.3, C("3"), 1); }
    }
    line(20, 26, 21, 36, C("W"), 2); line(21.4, 38, 24, 43, C("W"), 2); line(47.4, 27, 47, 33, C("E"));
    stamp(rim); stamp(stick);
    const melt = 3 + 3 * Math.sin(ph - 1);
    stamp(scoop);
    part(() => {
      cap(21, 23, 21, 26 + melt, 2.1, 1.7, (lx, ly, x, y, v) => pick(cream, v * 0.5 + 0.55, x, y));
      cap(39, 23, 39, 30 - melt, 1.9, 1.5, (lx, ly, x, y, v) => pick(cream, v * 0.5 + 0.4, x, y));
    });
    stamp(syrup); stamp(berry);
    const dy = f % 24;
    if (dy < 9) { dot(21, 29 + melt + dy, C("w"), 3, 4); dot(21, 28.4 + melt + dy, C("W"), 1, 2); }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return falooda_hi;
},
function(){
const pulque_jar_hi = (() => {
  // 竜舌蘭の白酒プルケ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const clay = R("tuuqqrsy", 24), teal = R("OPQ", 10), milk = R("455WWW", 16), band = R("zwW", 6);
  const grit = (x, y) => (fbm(x * 0.2, y * 0.2) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.08;
  const jarL = bake(() => {
    stamp(bake(() => {
      for (const [x0, y0, x1, y1] of [[46, 7, 59, 13], [59, 13, 58, 27], [58, 27, 52, 33]]) cap(x0, y0, x1, y1, 2.3, 2.3, (lx, ly, x, y, v) => pick(clay, v * 0.78 + grit(x, y), x, y));
    }));
    stamp(bake(() => {
      ell(45, 24, 13.7, 14.2, (lx, ly, x, y, nx, ny, nz) => {
        const light = lt(nx, ny, nz);
        const v = (ly - 24) + (lx - 45) * 0.45, u = (lx - 45) - (ly - 24) * 0.45;
        if (v >= -4.4 && v <= 3.6) {
          if (v < -3.4 || v > 2.6) return pick(band, light, x, y);
          const m = Math.abs((((u + 60) % 8) + 8) % 8 - 4), d = m + Math.abs(v + 0.4);
          if (d < 1.1) return C("o");
          if (d < 2) return C("c");
          if (d < 3.1) return pick(band, light + 0.2, x, y);
          return pick(teal, light * 0.9 + (u > 8 ? -0.3 : 0) + grit(x, y), x, y);
        }
        if (v > 6 && v < 8 && (((u + 60) % 4) + 4) % 4 < 2) return C("o");
        if (v < -6 && v > -7) return C("y");
        return pick(clay, light * 0.86 + 0.02 + grit(x, y), x, y);
      });
      ball(39.4, 15, 1.8, 2.4, clay, null, 0.42);
    }));
    cap(37, 16, 30, 13, 5.5, 4.1, (lx, ly, x, y, v) => pick(clay, v * 0.85 + 0.04 + grit(x, y), x, y));
    stamp(bake(() => {
      cap(31, 8, 26, 18, 2.5, 2.5, (lx, ly, x, y, v) => pick(clay, v * 0.7 + 0.3, x, y));
      cap(29, 11, 27, 16, 1.3, 1.3, C("w"));
      line(28.4, 11.6, 27.4, 14, C("W"), 2);
    }));
  });
  const cupL = bake(() => {
    stamp(bake(() => {
      area(8.6, 43, 39.4, 61, (lx, ly, x, y) => {
        const nx = (lx - 24) / 17;
        if (Math.abs(nx) > 1 || ly < 43) return 0;
        const depth = 14 * Math.sqrt(1 - nx * nx);
        if (ly > 46.4 + depth) return 0;
        const t = (lx - 9) / 30, light = 0.82 - Math.abs(t - 0.3) * 0.8 - (ly - 46) / 60;
        if ((ly > 47.6 && ly < 48.8) || (ly > 52 && ly < 53)) return pick(teal, light + 0.1, x, y);
        const m = (((lx - 9) % 6) + 6) % 6 - 3;
        if (ly > 48.8 && ly < 52) {
          const d = Math.abs(m) * 0.9 + Math.abs(ly - 50.4);
          if (d < 0.8) return C("o");
          if (d < 1.7) return pick(band, light, x, y);
        }
        return pick(clay, light + grit(x, y), x, y);
      });
      ball(24, 61, 7.2, 1.7, clay, null, -0.12);
    }));
    stamp(bake(() => {
      ball(24, 43, 16.2, 4.7, clay, null, 0.25);
      ell(24, 43, 13.7, 3.3, (lx, ly, x, y, nx, ny) => pick(milk, 0.82 + ny * 0.14 - nx * 0.1 + (fbm(x * 0.1, y * 0.2) - 0.5) * 0.25, x, y));
      ell(17, 43, 3, 1.1, C("5"));
    }));
  });
  const bubbles = [1.5, 2.7].map(r => bake(() => {
    ball(24, 44 - r, r, r, milk, null, 0.14);
    dot(24 - r * 0.4, 44 - r * 1.4, C("W"), 2);
    dot(24 + r * 0.4, 44 - r * 0.6, C("4"), 2, 1);
  }));
  function scene(f) {
    stamp(jarL); stamp(cupL);
    for (const [bx, off] of [[16, 0], [31, 16], [22, 32]]) {
      const k = (f + off) % 48;
      if (k < 10) dot(bx, 43, C("4"), 4, 2);
      else if (k < 30) stamp(bubbles[k < 18 ? 0 : 1], U(bx - 24));
      else if (k < 34) {
        for (const [ox, oy] of [[-3, -3], [3, -3], [0, -5], [-4, -1], [4, -1]]) dust(bx + ox * (k - 29) / 2.4, 43 + oy * (k - 29) / 2.4, C("W"), 2);
      }
    }
    for (let y = 16.6; y <= 43; y += 0.42) {
      const x = 26 - 3 * Math.sqrt(Math.max(0, y - 17) / 26);
      const w = (y - f * 2 + 96) % 12;
      const half = w < 2 ? 4 : w < 5 ? 3 : w < 10 ? 2 : 1;
      const px = Math.round(P(x)), py = Math.round(P(y));
      for (let i = -half - 1; i <= half + 1; i++) set(px + i, py, C(Math.abs(i) === half + 1 ? "3" : i > half - 2 ? "4" : i > 0 ? "5" : "W"));
    }
    for (let i = -6; i <= 6; i += 0.6) {
      const up = ((f + Math.round(Math.abs(i)) * 2) % 6) < 3 && Math.abs(i) < 3 ? 0.9 : 0;
      dust(23 + i, 43 + (Math.abs(i) > 3.6 ? 0.8 : 0) - up, C(Math.abs(i) > 3.6 ? "5" : "W"), 3, 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pulque_jar_hi;
},
function(){
const birch_forest_hi = (() => {
  // 白樺林の朝もや　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const sky = R("EEwwj", 14), ground = R("fgghhi", 16), bark = R("2345WW", 18), leafR = R("fghiij", 18), pathR = R("vxxyz", 10);
  const inPanel = (x, y) => {
    if (x < 4.5 || x > 62.5 || y < 6.5 || y > 60.5) return false;
    const dx = Math.max(0, 9 - x, x - 58), dy = Math.max(0, 11 - y, y - 56);
    return dx * dx + dy * dy <= 20;
  };
  const back = bake(() => {
    area(4, 6, 63, 61, (lx, ly, x, y) => {
      if (!inPanel(lx, ly)) return 0;
      if (ly < 46 + Math.sin(lx * 0.4) * 1.2) {
        const far = fbm(x * 0.07, y * 0.1);
        let v = 0.02 + cl((ly - 14) / 28, 0, 1) * 0.66 + (far - 0.5) * 0.3;
        if (ly > 24 && ly < 46 && far > 0.6) return pick(leafR, 0.86 + (far - 0.6) * 1.4, x, y);
        if (Math.hypot(lx - 33, ly - 26) < 9) v += 0.1;
        return pick(sky, v, x, y);
      }
      return pick(ground, 0.72 - (ly - 46) / 30 + (fbm(x * 0.16, y * 0.3) - 0.5) * 0.55 + (h2(x, y) - 0.5) * 0.24, x, y);
    });
    for (const [x, w] of [[14, 1.8], [26, 1.6], [38, 1.8], [53, 2], [31, 0.9], [49, 1]]) {
      area(x, 13, x + w, 49, (lx, ly, px, py) => (lx >= x && lx < x + w && ly >= 13 && ly < 48 && inPanel(lx, ly) ? (h2(px >> 1, py >> 1) > 0.86 ? C("3") : C(lx < x + w * 0.5 ? "5" : "4")) : 0));
    }
    area(19, 48, 49, 61, (lx, ly, x, y) => {
      const off = Math.abs(lx - 34 - Math.sin(ly * 0.3) * 3), wid = (ly - 47) * 0.8;
      if (!inPanel(lx, ly) || off >= wid) return 0;
      return pick(pathR, 0.74 - (off > wid - 1 ? 0.3 : 0) + (h2(x >> 1, y >> 1) - 0.5) * 0.45, x, y);
    });
  });
  const front = bake(() => {
    const trunks = [[9, 5, 57], [20, 4, 52], [44, 4, 53], [53, 6, 58]];
    trunks.forEach(([x, w, bottom], i) => {
      stamp(bake(() => {
        area(x - 1, 6, x + w, bottom + 1, (lx, ly, px, py) => {
          const flare = ly > bottom - 3 ? (ly - bottom + 3) * 0.25 : 0;
          if (lx < x - 0.5 - flare || lx > x + w - 0.5 + flare || ly > bottom + 0.5 || !inPanel(lx, ly)) return 0;
          const t = (lx - x + 0.5) / w;
          let v = 0.95 - Math.max(0, t - 0.35) * 0.95 - (t < 0.1 ? 0.12 : 0) + (h2(px >> 2, py) - 0.5) * 0.14;
          const n = vn(px * 0.16, py * 0.6);
          if (n > 0.74) v -= 0.3;
          return pick(bark, v, px, py);
        });
        for (let y = 17 + (i * 5) % 7; y < bottom - 1; y += 6) {
          const left = ((y + i) % 4) < 2, len = 2 + (y * 3 + i) % Math.max(2, w - 2);
          const x0 = left ? x - 0.5 : x + w - 0.5, dir = left ? 1 : -1;
          poly([[x0, y - 0.9], [x0 + dir * len, y], [x0, y + 1.2]], C("1"));
          poly([[x0, y - 0.5], [x0 + dir * len * 0.55, y], [x0, y + 0.6]], C("K"));
          line(x + 1, y + 3, x + 2.4, y + 3.2, C("3"), 2);
        }
      }));
    });
    cap(23, 30, 28.4, 25, 0.7, 0.3, C("4")); cap(44, 34, 40, 30, 0.7, 0.3, C("4"));
    for (let x = 6; x <= 61; x += 1.7) {
      const y = 55 + (Math.round(x) * 7) % 5 + h2(Math.round(x * 3), 1) * 1.6;
      if (!inPanel(x, y)) continue;
      line(x, y, x - 0.7, y - 1.6, C("g"), 2); line(x, y, x + 0.8, y - 2.2, C("i")); line(x + 0.4, y, x + 1.6, y - 1.2, C("h"));
    }
    for (const [x, y] of [[15, 57], [28, 56], [48, 57], [40, 58], [58, 54], [8, 54]]) {
      for (let k = 0; k < 4; k++) dot(x + Math.cos(k * TAU / 4) * 0.7, y + Math.sin(k * TAU / 4) * 0.7, C("p"), 2);
      dot(x, y, C("o"), 2);
    }
  });
  const clumps = [[10, 14, 8, 6], [21, 11, 9, 5], [33, 12, 6, 4], [47, 12, 9, 6], [57, 17, 6, 6], [8, 24, 4, 4], [27, 18, 5, 3], [52, 25, 5, 3], [40, 9, 6, 3]];
  const leaves = clumps.map(([cx, cy, rx, ry], i) => bake(() => {
    const n = Math.round(rx * ry * 1.25);
    for (let k = 0; k < n; k++) {
      const a = k * 2.39996, r = Math.sqrt((k + 0.5) / n);
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const tone = 0.56 - (x - cx) / rx * 0.2 - (y - cy) / ry * 0.34 + (h2(k, i) - 0.5) * 0.24;
      const tilt = (h2(k, i + 20) - 0.5) * 2;
      ell(x, y, 1.45, 1.05, (lx, ly, px, py, nx, ny) => {
        if (!inPanel(lx, ly)) return 0;
        return pick(leafR, tone + (nx * tilt + ny < -0.1 ? 0.18 : -0.08), px, py);
      });
    }
  }));
  function scene(f) {
    const ph = f / N * TAU;
    stamp(back);
    area(4, 36, 63, 49, (lx, ly, x, y) => {
      if (!inPanel(lx, ly)) return 0;
      const d = Math.abs(ly - (Math.sin((lx + f * 57 / N) * TAU / 19) * 2 + 42));
      if (d >= 3.2) return 0;
      return d < 1.1 ? ((x + y) & 1 ? C("W") : mix(get(x, y), C("W"), 0.6)) : d < 2.2 ? mix(get(x, y), C("W"), 0.45) : ((x + y) & 1 ? mix(get(x, y), C("W"), 0.3) : 0);
    });
    stamp(front);
    clumps.forEach((c, i) => stamp(leaves[i], Math.round(Math.sin(ph + i * 1.3) * 2)));
    const sh = Math.sin(ph) * 8;
    area(5, 16, 62, 58, (lx, ly, x, y) => {
      const v = lx + ly * 0.6 - sh;
      if (!((v > 35 && v < 40) || (v > 52 && v < 55)) || (x + y * 2) % 4 > 1 || !inPanel(lx, ly)) return 0;
      const c = get(x, y);
      return c ? mix(c, C("p"), 0.55) : 0;
    });
    const bx = 8 + f * 52 / N, by = 29 + 3 * Math.sin(ph);
    const wing = [-3, -1.2, 1.4, -1.2][Math.floor(f / 3) % 4];
    const inside2 = (p, c) => poly(p, (lx, ly) => (inPanel(lx, ly) ? c : 0));
    inside2([[bx - 1, by - 0.6], [bx + 1, by - 0.4], [bx - 1.8, by + wing], [bx - 3.6, by + wing * 1.1]], C("2"));
    ell(bx, by + 0.3, 2.3, 1.2, (lx, ly) => (inPanel(lx, ly) ? C("1") : 0));
    ell(bx + 2.2, by - 0.4, 1.1, 1, (lx, ly) => (inPanel(lx, ly) ? C("1") : 0));
    inside2([[bx - 1.8, by], [bx - 4.6, by - 0.8], [bx - 4.4, by + 1.4]], C("1"));
    inside2([[bx - 0.4, by], [bx + 1.4, by + 0.2], [bx - 0.8, by + wing], [bx - 2.6, by + wing]], C("1"));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return birch_forest_hi;
},
function(){
const ukiyo_great_wave_hi = (() => {
  // 逆巻く版画風の大波　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const paper = R("yzzwwW", 16), indigo = R("AABBCD", 18), foamR = R("EEWW", 8), woodR = R("tuvvxy", 14), farR = R("ABC", 8);
  const inPanel = (x, y) => {
    if (x < 4.5 || x > 62.5 || y < 6.5 || y > 60.5) return false;
    const dx = Math.max(0, 8 - x, x - 59), dy = Math.max(0, 10 - y, y - 57);
    return dx * dx + dy * dy <= 12;
  };
  const clip = (fn) => (lx, ly, x, y) => (inPanel(lx, ly) ? (typeof fn === "function" ? fn(lx, ly, x, y) : fn) : 0);
  const Pp = (pts, c) => poly(pts, clip(c));
  const back = bake(() => {
    area(4, 6, 63, 61, clip((lx, ly, x, y) => {
      const fiber = (vn(x * 0.12, y * 0.8) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.08;
      let v = ly < 16 ? 0.3 + Math.max(0, ly - 11) * 0.06 : ly < 36 ? 0.76 : 0.76 - (ly - 36) * 0.055;
      return pick(paper, v + fiber, x, y);
    }));
    rect(53, 11, 58.4, 20.4, C("c")); rect(54, 12, 57.4, 19.4, (lx, ly, x, y) => (h2(x, y) > 0.9 ? C("e") : C("d")));
    for (const y of [13.6, 15.8, 17.8]) { dot(55.6, y, C("w"), 3, 2); dot(55.8, y + 0.9, C("w"), 1, 2); }
    Pp([[34, 46], [43, 35], [46, 35], [56, 46]], (lx, ly, x, y) => pick(farR, 0.62 - (lx - 44) / 24 + (h2(x, y) - 0.5) * 0.1, x, y));
    Pp([[40, 39], [43, 35], [46, 35], [49.4, 39.2], [47.6, 38], [46, 39.6], [44.6, 38], [43, 40], [42, 38.2]], C("W"));
  });
  const crest = (h, w) => [[4.4, 25 - h], [9, 17 - h], [17, 11 - h], [27, 10 - h], [35, 13 - h], [41 + w, 18 - h], [43 + w, 24 - h], [37 + w, 21 - h], [30 + w, 20 - h], [25, 24 - h], [23, 31], [26, 39], [33, 45], [44, 50], [62.6, 48 + h], [62.6, 60.6], [4.4, 60.6]];
  const cache = {};
  function wave(h, w) {
    const key = h + "," + w;
    if (cache[key]) return cache[key];
    const shape = crest(h, w), idx = [], rad = [];
    area(4, 6, 63, 61, (lx, ly, x, y) => {
      if (!inPanel(lx, ly) || !inside(shape, lx, ly)) return 0;
      idx.push(y * S + x);
      rad.push(Math.hypot(lx - 36, ly - 33 + h) + Math.sin(Math.atan2(ly - 33 + h, lx - 36) * 9) * 0.5);
      return 0;
    });
    const rim = bake(() => {
      const foam = shape.slice(0, 7);
      for (let i = 0; i < foam.length - 1; i++) {
        const [ax, ay] = foam[i], [bx, by] = foam[i + 1];
        cap(ax, ay + 2, bx, by + 2, 2.5, 2.5, clip((lx, ly, x, y) => pick(foamR, 0.92 - (ly - ay) * 0.12 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.6, x, y)));
        for (let k = 0; k < 4; k++) {
          const t = (k + 0.5) / 4;
          ell(ax + (bx - ax) * t + 0.4, ay + (by - ay) * t + 4.4, 1.1, 1.1, clip(C("W")));
          dot(ax + (bx - ax) * t + 0.6, ay + (by - ay) * t + 5.8, C("E"), 2);
        }
      }
    });
    const edge = bake(() => Pp(shape, C("K")));
    return (cache[key] = { idx, rad, rim, edge: edge.o });
  }
  const claw = bake(() => {
    ell(30, 20.2, 2.4, 1.9, (lx, ly, x, y, nx, ny) => pick(foamR, 0.95 - ny * 0.35, x, y));
    // 鉤のように巻き込む指
    for (const p of [[29, 20.5, 27.2, 22.6, 27.6, 24.8], [30.6, 20.6, 31, 23.4, 29.8, 25.8], [31.4, 19.8, 33.8, 21.4, 33.8, 24]]) {
      cap(p[0], p[1], p[2], p[3], 1.15, 0.7, C("W"));
      cap(p[2], p[3], p[4], p[5], 0.7, 0.15, C("W"));
      line(p[0] + 0.3, p[1] + 0.5, p[2] + 0.3, p[3], C("E"));
    }
  });
  for (let i = 0; i < claw.o.length; i++) if (claw.o[i]) claw.o[i] = C("B");
  const boat = bake(() => {
    stamp(bake(() => {
      Pp([[28, 45], [32, 49], [52, 48], [59.4, 42.6], [53, 54], [35, 55.4]], (lx, ly, x, y) => {
        if (ly < 49.8) return pick(woodR, 0.92 - (ly - 45) * 0.03, x, y);
        const plank = (lx % 5) < 0.6;
        return pick(woodR, (plank ? 0.14 : 0.46) - (ly - 50) * 0.045 + Math.sin(ly * 5 + Math.sin(lx) * 2) * 0.06, x, y);
      });
      line(31, 49.2, 55, 48, C("y"), 2); line(33, 52, 54, 51.2, C("t"));
    }));
    for (let i = 0; i < 4; i++) {
      const x = 36 + i * 4, y = 47;
      stamp(bake(() => {
        ball(x, y - 0.8, 1.9, 2.4, R(i % 2 ? "AB" : "BC", 6), null, 0.1);
        ball(x + 1, y - 3, 1.6, 1.6, woodR, null, 0.42);
        dot(x + 1, y - 4.2, C("1"), 4, 2);
      }));
    }
  });
  function scene(f) {
    const ph = f / N * TAU;
    const h = Math.round(2 * Math.sin(ph)), w = Math.round(1.5 * Math.cos(ph));
    stamp(back);
    const wv = wave(h, w);
    for (let y = 8; y < S - 8; y++) for (let x = 8; x < S - 8; x++) { const i = y * S + x; if (wv.edge[i] && fb[i]) fb[i] = wv.edge[i]; }
    const idx = wv.idx, rad = wv.rad;
    for (let i = 0; i < idx.length; i++) {
      const at = idx[i], x = at % S, y = (at / S) | 0;
      const v = (rad[i] - f / 4 + 120) % 6;
      let q;
      if (v < 0.5) q = 0.98;
      else if (v < 1.8) q = 0.78;
      else if (v > 3.4 && v < 3.9) q = 0.56;
      else q = 0.4 - (v - 1.8) * 0.085;
      set(x, y, pick(indigo, q - (y > 110 ? (y - 110) / 160 : 0), x, y));
    }
    stamp(wv.rim);
    const claws = [[12, 19], [19, 16], [27, 16], [34, 18], [40, 22], [43, 27]];
    claws.forEach(([cx, cy], i) => {
      const x = cx + (i > 2 ? w : 0), y = cy - h + Math.sin(ph * 2 + i);
      stamp(claw, U(x - 30), U(y - 20));
    });
    stamp(boat, 0, U(2 * Math.sin(ph - 1.4)));
    part(() => {
      area(4, 49, 63, 61, clip((lx, ly, x, y) => {
        const top = 55 + 2.4 * Math.sin((lx + f * 24 / N) * TAU / 24);
        const d = ly - top + 0.4;
        if (d < 0) return 0;
        if (d < 1.8) return (Math.floor(lx) + Math.floor(f / 3)) % 7 === 0 && d > 0.8 ? C("E") : C("W");
        const s = Math.sin((ly - top) * 2.6 + Math.sin(lx * 0.5) * 0.6);
        return pick(indigo, (d < 3.8 ? 0.82 : 0.52) + s * 0.18, x, y);
      }));
      for (let k = -2; k < 4; k++) {
        const x = 6 - f * 24 / N + k * 24;
        for (const [ox, oy, r] of [[0, 52.6, 1.2], [2.2, 52.2, 0.9], [-2, 53.4, 0.8]]) ell(x + ox + 24, oy, r, r, clip(C("W")));
      }
    });
    const drops = [[46, 17], [50, 24], [47, 31], [52, 35], [39, 27], [44, 12], [32, 29], [56, 29]];
    drops.forEach(([dx, dy], i) => {
      const k = (f + i * 11) % 24;
      const x = dx + k / 6 - 2, y = dy + (k - 8) * (k - 8) / 20 - 3;
      if (!inPanel(x, y) || k > 19) return;
      dust(x, y, C("W"), i % 2 ? 3 : 4);
      dust(x + 0.6, y + 0.6, C(i % 2 ? "C" : "E"), 2);
      if (i % 2 === 0) dust(x - 1.6, y - 0.6, C("W"), 2);
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ukiyo_great_wave_hi;
},
function(){
const wisteria_tunnel_hi = (() => {
  // 藤の花のトンネル　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const green = R("ffghij", 20), exit = R("hjpwW", 18), floorR = R("vyzzw", 14), woodR = R("tuuvx", 12);
  const purpleR = R("FGHI", 14), paleR = R("GHIIW", 14);
  const inPanel = (x, y) => {
    if (x < 5.5 || x > 61.5 || y > 61.5) return false;
    if (y >= 32) return y <= 59.5 || (x > 7 && x < 60);
    const nx = (x - 33.5) / 28.4, ny = (y - 32) / 27.4;
    return nx * nx + ny * ny <= 1;
  };
  const back = bake(() => {
    area(5, 4, 62, 62, (lx, ly, x, y) => {
      if (!inPanel(lx, ly)) return 0;
      const d = Math.hypot(lx - 33.5, (ly - 36) * 0.9);
      const n = fbm(x * 0.12, y * 0.12), g = h2(x >> 1, y >> 1);
      if (ly < 42) {
        if (d < 14) return pick(exit, 1.06 - d / 15 + (d > 7 ? (n - 0.5) * 0.45 : 0), x, y);
        return pick(green, 0.2 + (22 - d) * 0.045 + (n - 0.5) * 0.9 + (g - 0.5) * 0.25, x, y);
      }
      const half = (ly - 40) * 1.15 + 4, u = Math.abs(lx - 33.5);
      if (u < half) {
        const depth = Math.log(ly - 37) * 7, across = (lx - 33.5) / (ly - 36) * 9;
        const row = Math.floor(depth), seam = depth - row < 0.14 || Math.abs((((across + (row % 2) * 1.6) % 3.2) + 3.2) % 3.2) < 0.22;
        let v = 0.62 - (ly - 48) / 80 + (h2(row, Math.floor((across + (row % 2) * 1.6) / 3.2)) - 0.5) * 0.22 + (ly < 46 ? (46 - ly) * 0.09 : 0);
        if (seam) v -= 0.26;
        if (u > half - 1.6) v -= 0.4;
        if (h2(x, y) > 0.975) return C(y % 2 ? "H" : "I");
        return pick(floorR, v, x, y);
      }
      return pick(green, 0.34 + (n - 0.5) * 0.9 + (g - 0.5) * 0.35 - (ly - 45) / 90, x, y);
    });
  });
  const pillars = bake(() => {
    for (const s of [-1, 1]) {
      for (const [off, top, bot, wid] of [[11, 27, 45, 1.2], [20, 24, 55.4, 2.4]]) {
        const x = 33.5 + s * off;
        stamp(bake(() => rect(x - wid / 2, top, x + wid / 2 + 0.4, bot, (lx, ly, px, py) => {
          const t = (lx - x + wid / 2) / wid;
          return pick(woodR, 0.85 - Math.abs(t - 0.3) * 0.9 + (vn(px * 0.9, py * 0.12) - 0.5) * 0.45, px, py);
        })));
      }
    }
  });
  const clusters = [];
  const cluster = (x, y, len, wid, i, pale, light) => {
    const L = bake(() => {
      line(x, y - 1, x, y + len * 0.7, C("g"), 2);
      const count = Math.round(len * (wid < 2 ? 1.5 : 1.8));
      for (let k = 0; k <= count; k++) {
        const t = k / count, r = wid * (1 - t * 0.74);
        const cx = x + Math.sin(k * 2.4 + i) * r * 0.62, cy = y + t * len;
        const br = Math.max(0.55, Math.min(1.25, r * 0.55));
        const tone = light + (cx < x ? 0.14 : -0.1) - t * 0.18 + (h2(k, i) - 0.5) * 0.3;
        ell(cx, cy, br, br * 1.05, (lx, ly, px, py, nx, ny) => (inPanel(lx, ly) ? pick(pale ? paleR : purpleR, tone - ny * 0.28 - nx * 0.14 + 0.08, px, py) : 0));
        if (inPanel(cx, cy) && k % 3 === 0 && br > 0.8) dot(cx - 0.3, cy - 0.3, C(pale ? "W" : "I"), 2, 1);
      }
    });
    clusters.push({ L, y, len, i });
  };
  [[24, 22, 8], [29, 20, 7], [38, 21, 8], [43, 23, 9], [34, 19, 6]].forEach(([x, y, l], i) => cluster(x, y, l, 1.6, i + 3, i % 2 === 1, 0.34));
  [[15, 19, 14], [21, 14, 12], [46, 14, 13], [52, 20, 14], [28, 12, 9], [40, 11, 10], [34, 9, 8]].forEach(([x, y, l], i) => cluster(x, y, l, 2.7, i, i % 3 === 0, 0.5));
  [[9.4, 23, 19], [57.6, 23, 20], [15, 12, 13], [52, 11, 12]].forEach(([x, y, l], i) => cluster(x, y, l, 3.5, i + 6, i === 2, 0.56));
  const canopy = bake(() => {
    for (let k = 0; k < 420; k++) {
      const x = 6 + h2(k, 1) * 55, y = 5 + h2(k, 2) * 20;
      const lim = 9 + Math.abs(x - 33.5) * 0.12 + 2.2 * Math.sin(x * 0.9);
      if (!inPanel(x, y) || (inPanel(x, y - 4) && y >= lim)) continue;
      const tone = 0.6 - (y - 5) / 40 + (h2(k, 3) - 0.5) * 0.4;
      const bloom = h2(k, 4) > 0.9;
      ell(x, y, 1.6, 1.1, (lx, ly, px, py, nx, ny) => (inPanel(lx, ly) ? pick(bloom ? purpleR : green, tone + (nx + ny < -0.2 ? 0.22 : -0.04) + (bloom ? 0.2 : 0), px, py) : 0));
    }
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(back); stamp(pillars);
    for (const c of clusters) {
      const sway = Math.sin(ph + c.i * 0.35) * (c.len / 9);
      stampRows(c.L, (sy) => { const t = cl((sy / Z - c.y) / c.len, 0, 1); return Math.round(sway * t * t * Z); });
    }
    stamp(canopy);
    const tw = [[30, 33], [37, 37], [33, 29], [36, 31], [29, 39], [34, 36]];
    const i = Math.floor(f / 8);
    spark(tw[i][0], tw[i][1], [3, 4, 6, 9, 9, 6, 4, 3][f % 8], C("p"));
    spark(tw[(i + 3) % 6][0], tw[(i + 3) % 6][1], [0, 2, 3, 4, 3, 2, 0, 0][f % 8], C("p"));
    for (let k = 0; k < 9; k++) {
      const t = (f + k * 16) % 48;
      const x = 14 + (k * 17) % 40 + Math.sin(t * 0.3 + k) * 2, y = 24 + t * 0.7;
      if (inPanel(x, y)) { dust(x, y, C("I"), 3, 2); dust(x + 0.6, y + 0.6, C("H"), 2); }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wisteria_tunnel_hi;
}
]);
