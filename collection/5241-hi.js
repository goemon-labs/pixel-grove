window.pixelBatch("5241-hi",[
function(){
const castle_town_view_hi = (() => {
  // 城下町の夕景遠望　12fps・48コマ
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

  const bandsR = R("GHLesop", 36), sunR = R("opwW", 10), hillR = R("ffgh", 14), stoneR = R("12344", 14), wallR = R("45wWW", 12);
  const tileR = R("K112233", 14), roofA = R("abccd", 14), roofB = R("abcdde", 14), plaster = R("xyzzw", 12);
  const inPanel = (x, y) => {
    if (x < 4.5 || x > 62.5 || y < 5.5 || y > 61.5) return false;
    const dx = Math.max(0, 9 - x, x - 58), dy = Math.max(0, 10 - y, y - 57);
    return dx * dx + dy * dy <= 20;
  };
  const sky = bake(() => {
    area(4, 5, 63, 62, (lx, ly, x, y) => (inPanel(lx, ly) ? pick(bandsR, (ly - 6) / 37 + (fbm(x * 0.04, y * 0.16) - 0.5) * 0.07, x, y) : 0));
    ell(51, 33, 6.8, 6.8, (lx, ly, x, y) => ((x + y) % 3 === 0 ? C("o") : 0));
    ell(51, 33, 5.2, 5.2, (lx, ly, x, y, nx, ny, nz) => pick(sunR, lt(nx, ny, nz) * 0.9 + 0.2, x, y));
  });
  const clouds = [[14, 14, 8], [48, 18, 9], [56, 11, 5]].map(([cx, cy, w]) => bake(() => {
    const puff = (lx, ly, x, y) => (inPanel(lx, ly) ? (ly > cy + 0.5 ? C(ly > cy + 1.2 ? "H" : "L") : ((x + y) % 2 && ly > cy - 0.5 ? C("L") : C("M"))) : 0);
    ell(cx, cy + 0.6, w, 1.3, puff);
    ell(cx - w * 0.3, cy - 0.2, w * 0.45, 1.9, puff);
    ell(cx + w * 0.25, cy, w * 0.35, 1.5, puff);
  }, false));
  const town = bake(() => {
    stamp(bake(() => area(4, 27, 63, 62, (lx, ly, x, y) => {
      if (!inPanel(lx, ly)) return 0;
      const top = 30 + Math.pow(Math.abs(lx - 31) / 31, 1.6) * 20;
      if (ly < top) return 0;
      const n = fbm(x * 0.2, y * 0.24);
      return pick(hillR, 0.34 + (n - 0.5) * 1.1 + (ly < top + 2 ? 0.34 : 0) - (ly - 45) / 80, x, y);
    })));
    stamp(bake(() => poly([[19, 33], [43, 33], [46.4, 39.4], [15.6, 39.4]], (lx, ly, x, y) => {
      const row = Math.floor((ly - 33) / 1.6), col = Math.floor((lx + (row % 2) * 1.5) / 3);
      const seam = (ly - 33) % 1.6 < 0.4 || (lx + (row % 2) * 1.5) % 3 < 0.45;
      return pick(stoneR, seam ? 0.2 : 0.6 + (h2(col, row) - 0.5) * 0.4 - (lx - 31) / 60, x, y);
    })));
    for (const [cx, y, w, h] of [[31, 28, 9, 6], [31, 21, 6, 5], [31, 15, 4, 4]]) {
      stamp(bake(() => {
        rect(cx - w - 0.4, y - 0.4, cx + w + 1.4, y + h - 0.4, (lx, ly, px, py) => pick(wallR, 0.85 - (lx > cx + w - 2.4 ? 0.4 : 0) - (ly < y + 1.8 ? 0.3 : 0), px, py));
        line(cx - w, y + h - 1.6, cx + w + 1, y + h - 1.6, C("4"));
      }));
      stamp(bake(() => {
        poly([[cx - w - 4.6, y + 1.2], [cx - w - 2, y - 0.4], [cx - w + 1, y - 3.2], [cx + w - 1, y - 3.2], [cx + w + 2, y - 0.4], [cx + w + 4.6, y + 1.2]], (lx, ly, px, py) => {
          const rib = ((lx - cx) / (1 + (ly - y + 3) * 0.14) + 40) % 1.6;
          return pick(tileR, (rib < 0.55 ? 0.82 : 0.42) - (ly - y + 1) * 0.06 - (lx - cx) / 60, px, py);
        });
        line(cx - w - 2.4, y + 0.6, cx + w + 2.4, y + 0.6, C("3"), 2);
        line(cx - w + 1, y - 3, cx + w - 1, y - 3, C("5"));
        dot(cx - w - 4.4, y - 0.2, C("1"), 3); dot(cx + w + 4.4, y - 0.2, C("1"), 3);
      }));
    }
    stamp(bake(() => poly([[26.6, 12], [31, 7.6], [35.4, 12]], (lx, ly, x, y) => pick(tileR, 0.7 - (lx - 31) / 12, x, y))));
    for (const s of [-1, 1]) { cap(31 + s * 3.4, 9.6, 31 + s * 4.4, 8.6, 0.8, 0.4, C("o")); dot(31 + s * 4.4, 8.4, C("p"), 2); }
    line(46, 19.4, 46, 34, C("t"), 2); ball(46, 19, 0.9, 0.9, sunR);
    for (const [x, y] of [[26, 30], [31, 30], [36, 30], [28, 23], [34, 23], [31, 17]]) rect(x - 0.4, y - 0.4, x + 1.6, y + 2.6, C("1"));
    const house = (x, y, w, roof) => {
      stamp(bake(() => area(x - 1, y - 1, x + w, y + 8, (lx, ly, px, py) => {
        if (lx < x - 0.5 || lx > x + w - 0.5 || ly < y - 0.5 || ly > y + 7.5 || !inPanel(lx, ly)) return 0;
        if (lx - x < 0.4 || x + w - 1.2 - lx < 0 && lx - x - w > -1.2 || ly > y + 6.4) return C("u");
        return pick(plaster, 0.8 - (lx > x + w - 3 ? 0.35 : 0) - (ly < y + 1.4 ? 0.3 : 0) + (h2(px, py) - 0.5) * 0.1, px, py);
      })));
      stamp(bake(() => area(x - 3, y - 6, x + w + 2, y + 1, (lx, ly, px, py) => {
        const inset = cl(y - 2 - ly, 0, 4);
        if (ly < y - 5.5 || ly > y + 0.5 || !inPanel(lx, ly) || lx < x - 2.5 + inset || lx > x + w + 1.5 - inset) return 0;
        if (ly > y - 0.4) return C("a");
        if (ly < y - 4.6) return C("e");
        const rib = (((lx - x) % 1.6) + 1.6) % 1.6;
        return pick(roof, (rib < 0.6 ? 0.9 : 0.5) - (ly - y + 4) * 0.06 - (lx - x - w / 2) / 40, px, py);
      })));
      const lxw = x + Math.floor(w / 2) - 1;
      rect(lxw - 0.4, y + 1.6, lxw + 2.6, y + 4.6, C("u"));
    };
    house(13, 43, 8, roofA); house(27, 42, 9, roofB); house(43, 43, 8, roofA);
    house(6, 52, 10, roofB); house(21, 52, 8, roofA); house(34, 51, 10, roofB); house(50, 52, 9, roofA);
  });
  const lights = [[26, 30, 2, 2], [31, 30, 2, 2], [36, 30, 2, 2], [28, 23, 2, 2], [34, 23, 2, 2], [31, 17, 2, 2]];
  for (const [x, y, w] of [[13, 43, 8], [27, 42, 9], [43, 43, 8], [6, 52, 10], [21, 52, 8], [34, 51, 10], [50, 52, 9]]) lights.push([x + Math.floor(w / 2) - 1, y + 2, 3, 3]);
  function scene(f) {
    const ph = f / N * TAU;
    stamp(sky);
    [14, 18, 11].forEach((cy, i) => stamp(clouds[i], U(2 * Math.sin(ph + cy))));
    stamp(town);
    part(() => {
      area(46.4, 18, 57, 30, (lx, ly, x, y) => {
        const i = lx - 46.5;
        if (i < 0 || i > 9.2) return 0;
        const wave = Math.sin(i * 0.8 - ph * 3);
        const top = 20.8 + wave * (i / 5);
        if (ly < top || ly > top + 5) return 0;
        if (Math.hypot(i - 4.4, ly - top - 2.5) < 1.2) return C("w");
        return pick(roofB, 0.72 - Math.cos(i * 0.8 - ph * 3) * 0.3 * (i / 6), x, y);
      });
    });
    const order = [6, 9, 0, 12, 7, 3, 10, 1, 8, 4, 11, 2, 5];
    order.forEach((idx, n) => {
      if (f < 2 + n * 3 && !(n < 3)) return;
      const [x, y, w, h] = lights[idx];
      rect(x - 0.1, y - 0.1, x + w - 0.6, y + h - 0.6, (lx, ly, px, py) => (inPanel(lx, ly) ? (ly < y + h * 0.3 ? C("p") : (px + py) % 5 === 0 ? C("s") : C("o")) : 0));
      if (w > 2) { line(x + 0.8, y, x + 0.8, y + h - 0.8, C("m")); line(x, y + 0.8, x + w - 0.8, y + 0.8, C("m")); }
    });
    for (let k = 0; k < 3; k++) {
      const x = 10 + k * 5 + 3 * Math.sin(ph), y = 22 + k * 2 + (k % 2);
      const up = Math.floor(f / 4 + k) % 2 ? -1 : 0.3;
      for (const s of [-1, 1]) { line(x, y, x + s * 0.9, y + up * 0.7, C("1"), 2); line(x + s * 0.9, y + up * 0.7, x + s * 1.9, y + up, C("1")); }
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
return castle_town_view_hi;
},
function(){
const cone_hills_hi = (() => {
  // 円錐丘の群れる大地　12fps・48コマ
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

  const soilR = R("ttuuvx", 16), grassR = R("fgghhij", 20), dullR = R("tuuvvxxyz", 24), litR = R("mnnsoopp", 24), bushR = R("fghi", 10), puffR = R("45WW", 10);
  const ground = bake(() => {
    stamp(bake(() => {
      ell(34, 47, 27.4, 13.4, (lx, ly, x, y) => pick(soilR, 0.66 - (lx - 34) / 70 - (ly - 47) / 40 + (fbm(x * 0.16, y * 0.3) - 0.5) * 0.5, x, y));
      ell(34, 51, 23.4, 11.4, (lx, ly, x, y) => pick(soilR, 0.42 - (lx - 34) / 70 + (fbm(x * 0.16, y * 0.3) - 0.5) * 0.6, x, y));
      for (const [x, y] of [[12, 52], [22, 58], [39, 60], [50, 56], [30, 55], [44, 58], [17, 56]]) ball(x + 1, y, 1.8, 0.9, soilR, null, 0.3);
    }));
    stamp(bake(() => ell(34, 42, 27.4, 14.4, (lx, ly, x, y) => {
      const h = h2(x, y >> 1);
      return pick(grassR, 0.54 - (lx - 34) / 110 - (ly - 42) / 60 + (fbm(x * 0.11, y * 0.16) - 0.5) * 0.55 + (h > 0.9 ? 0.2 : h < 0.1 ? -0.2 : 0), x, y);
    })));
  });
  const hillDefs = [[23, 35, 9, 17], [44, 34, 10, 19], [33, 40, 11, 26], [15, 45, 8, 15], [53, 45, 8, 16], [24, 51, 10, 18], [45, 51, 11, 20]];
  const hills = hillDefs.map(([cx, base, w, h]) => [dullR, litR].map(r => bake(() => {
    area(cx - w - 2, base - h - 1, cx + w + 2, base + 4, (lx, ly, x, y) => {
      const t = (ly - (base - h)) / h;
      const half = t <= 1 ? w * Math.pow(Math.max(0, t), 0.68) + 0.6 : 0;
      const u = lx - cx;
      if (t <= 1 && (t < 0 || Math.abs(u) > half)) return 0;
      if (t > 1) {
        const nx = u / (w + 0.8), ny = (ly - base) / 3;
        if (nx * nx + ny * ny > 1) return 0;
      }
      const v = u / (half || w);
      const gully = fbm((u / (t * t + 0.25)) * 0.55 + cx, ly * 0.12) - 0.5;
      const strata = Math.sin(ly * 1.7 + fbm(x * 0.1, y * 0.1) * 4) * 0.05;
      return pick(r, lt(v * 0.9, -0.35, Math.sqrt(Math.max(0, 1 - v * v))) * 0.82 + 0.06 + gully * 0.55 + strata + (h2(x, y) - 0.5) * 0.08, x, y);
    });
    for (let x = cx - w; x <= cx + w; x += 0.8) {
      const y = base + 2.4 * Math.sqrt(Math.max(0, 1 - (x - cx) * (x - cx) / ((w + 1) * (w + 1))));
      const h = h2(Math.round(x * 5), w);
      ball(x, y + 0.2, 1.1, 0.9 + h * 0.8, grassR, null, -0.02 + h * 0.2);
    }
  })));
  const bushes = bake(() => {
    for (const [x, y] of [[11, 39], [35, 52], [56, 37], [16, 53], [38, 54]]) {
      stamp(bake(() => {
        for (const [ox, oy, r] of [[-1, 0.4, 1.4], [1, 0.4, 1.4], [0, -0.6, 1.7]]) ball(x + ox, y + oy, r, r * 0.9, bushR, (lx, ly, px, py) => (h2(px, py) - 0.5) * 0.4, 0.04);
      }));
    }
  });
  const smallClouds = [[15, 13], [52, 10]].map(([x, cy]) => bake(() => {
    const soft = (lx, ly, px, py) => (vn(px * 0.2, py * 0.2) - 0.5) * 0.14;
    ball(x, cy, 6.2, 2.8, puffR, soft, 0.14); ball(x - 1, cy - 2, 3.6, 3.1, puffR, soft, 0.24); ball(x + 3, cy - 1, 2.8, 2.4, puffR, soft, 0.2);
  }));
  const shade = C("K");
  function scene(f) {
    stamp(ground);
    const lit = Math.floor(f * 7 / N), rank = [1, 4, 3, 0, 6, 2, 5];
    hills.forEach((pair, i) => stamp(pair[rank[i] === lit ? 1 : 0]));
    stamp(bushes);
    for (const off of [0, 40]) {
      const cx = ((f * 80 / N + off) % 80) - 6;
      area(cx - 14, 16, cx + 14, 62, (lx, ly, x, y) => {
        const nx = (lx - cx + (ly - 40) * 0.25) / 8, ny = (ly - 42) / 24;
        const d = nx * nx + ny * ny;
        if (d > 1) return 0;
        const c = get(x, y);
        return c ? mix(c, shade, d > 0.7 ? 0.16 : 0.34) : 0;
      });
    }
    stamp(smallClouds[0], U(3 * Math.sin(f / N * TAU)));
    stamp(smallClouds[1], U(-3 * Math.sin(f / N * TAU)));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cone_hills_hi;
},
function(){
const wave_sandstone_hi = (() => {
  // 波打つ縞の砂岩谷　12fps・48コマ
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

  const rock = { w: R("zwW", 8), s: R("rsso", 8), r: R("qrrs", 8), y: R("xyyz", 8), q: R("uqqr", 8), z: R("yzzw", 8), u: R("tuuv", 8), a: R("abqc", 8), t: R("Kttu", 8), W: R("wWW", 8), o: R("soop", 8), p: R("oppW", 8), v: R("uvvx", 8) };
  const skyR = R("CDEE", 10), sand = R("vxyyzw", 16);
  const gapL = (y) => 27 + 5 * Math.sin(y * 0.13 - 0.6) - Math.max(0, 20 - y) * 0.06 + Math.max(0, y - 44) * 0.55;
  const gapR = (y) => 41 + 5 * Math.sin(y * 0.11 - 0.2) + Math.max(0, 20 - y) * 0.06 - Math.max(0, y - 46) * 0.4;
  const cols = ["w", "s", "r", "y", "q", "s", "z", "r", "u", "s"];
  const lighter = { w: "W", s: "o", r: "s", y: "p", q: "r", z: "W", u: "v" };
  const glint = [];
  const far = bake(() => {
    area(13, 13, 55, 57, (lx, ly, x, y) => {
      if (lx < 13.5 || lx > 54.5 || ly < 13.5 || ly > 56.5) return 0;
      const v = ly + 3 * Math.sin(lx * 0.28) - lx * 0.1 + (fbm(x * 0.1, y * 0.1) - 0.5) * 2;
      const k = Math.floor(v / 4 + 20) % 4;
      return pick(rock[["u", "q", "a", "t"][k]], 0.5 - (ly - 20) / 90 + ((v / 4) % 1 < 0.2 ? 0.35 : 0), x, y);
    });
    area(23, 8, 47, 25, (lx, ly, x, y) => {
      const lim = 19 + 3 * Math.sin(lx * 0.7) + (vn(x * 0.2, 3) - 0.5) * 2;
      return lx >= 23.5 && lx <= 46.5 && ly >= 9 && ly < lim ? pick(skyR, 0.95 - (ly - 9) / 18, x, y) : 0;
    });
  });
  const walls = [1, -1].map(side => bake(() => {
    area(3, 5, 65, 59, (lx, ly, x, y) => {
      const lo = side > 0 ? 6 + Math.max(0, 14 - ly) * 0.7 + Math.max(0, ly - 52) * 0.3 : gapR(ly);
      const hi = side > 0 ? gapL(ly) : 62 - Math.max(0, 16 - ly) * 0.6 - Math.max(0, ly - 52) * 0.3;
      const top = side > 0 ? 9 + 2 * Math.sin(lx * 0.3) : 7 + 2.4 * Math.sin(lx * 0.25 + 2);
      if (lx < lo - 0.4 || lx > hi + 0.4 || ly < top - 0.4 || ly > 58.5) return 0;
      const warp = (fbm(x * 0.05, y * 0.09) - 0.5) * 2.6;
      const v = ly + 4.5 * Math.sin((lx + side * 9) * 0.19) + (lx - 34) * side * 0.28 + 2 * Math.sin(lx * 0.07 + ly * 0.09) + warp;
      const band = v / 3.2;
      let c = cols[((Math.floor(band) % cols.length) + cols.length) % cols.length];
      const e = side > 0 ? hi - lx : lx - lo;
      const frac = band - Math.floor(band), fine = Math.sin(v * 5.2);
      let t = 0.52 + (frac < 0.14 ? -0.4 : frac > 0.82 ? 0.3 : 0) + (fine > 0.7 ? 0.18 : fine < -0.85 ? -0.15 : 0) + (h2(x, y) - 0.5) * 0.22;
      if (e < 2.2) { c = side > 0 ? "y" : "q"; t += (e < 0.7 ? 0.3 : 0); }
      else if (side < 0 && lx > 57) c = c === "w" || c === "z" ? "y" : c === "s" ? "r" : c === "r" ? "q" : c;
      if (ly <= top + 1) { c = "y"; t = 0.7 + (h2(x, y) - 0.5) * 0.3; }
      glint.push(y * S + x, lx + (ly - 30) * 0.3, pick(rock[lighter[c] || c], t + 0.2, x, y));
      return pick(rock[c], t, x, y);
    });
  }));
  const floorL = bake(() => {
    poly([[9, 57], [22, 53], [34, 55], [46, 52], [59.4, 56], [56, 61.4], [12, 61.4]], (lx, ly, x, y) => {
      const ripple = Math.sin(ly * 3.2 + Math.sin(lx * 0.5) * 2);
      return pick(sand, 0.62 - (ly - 55) * 0.05 + ripple * 0.13 + (h2(x, y) - 0.5) * 0.3, x, y);
    });
    ball(34, 55, 9.2, 3.7, sand, (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.3, 0.08);
  });
  function scene(f) {
    const beam = f / N * 72 - 2;
    stamp(far); stamp(walls[0]); stamp(walls[1]);
    for (let i = 0; i < glint.length; i += 3) {
      const d = Math.abs(glint[i + 1] - beam);
      if (d < 5 && (d < 3.2 || ((glint[i] + ((glint[i] / S) | 0)) & 1))) fb[glint[i]] = glint[i + 2];
    }
    stamp(floorL);
    for (let y = 24; y < 54; y += 0.42) {
      const x = 34 + Math.sin(y * 0.18);
      const v = (y - f * 2 + 96) % 8;
      dust(x, y, C(v < 2 ? "w" : v < 5 ? "y" : "o"), 2);
      if (v > 3) dust(x + 0.8, y, C("x"), 1, 2);
      if (h2(Math.floor((y - f * 2 + 96) * 2), 5) > 0.8) dust(x - 1 + h2(Math.floor(y * 2), 9) * 2.4, y, C("z"), 1);
    }
    for (let i = 0; i < 14; i++) {
      const k = (f + i * 5) % 12, dir = i % 2 ? 1 : -1;
      dust(34 + dir * (1 + k * (0.45 + (i % 4) * 0.18)), 53.4 - k * (12 - k) / (8 + (i % 3) * 4), C(k % 3 ? "z" : "n"), k < 7 ? 2 : 1);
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
return wave_sandstone_hi;
},
function(){
const sinking_platform_hi = (() => {
  // 乗ると沈む石の足場　12fps・48コマ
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

  const pond = R("ABBCCD", 20), stoneR = R("1223445", 22), moss = R("fghij", 14);
  const water0 = bake(() => {
    stamp(bake(() => {
      ell(34, 46, 29.4, 15.4, (lx, ly, x, y) => pick(pond, 0.4 - (lx - 34) / 90 + (h2(x >> 1, y >> 1) - 0.5) * 0.1, x, y));
      ell(34, 45, 27.2, 13.2, (lx, ly, x, y, nx, ny) => pick(pond, 0.66 - Math.hypot(nx, ny) * 0.1 - ny * 0.1 + (fbm(x * 0.08, y * 0.2) - 0.5) * 0.2, x, y));
      ell(34, 47, 22, 9.4, (lx, ly, x, y, nx, ny) => pick(pond, 0.34 + (nx * nx + ny * ny) * 0.22, x, y));
    }));
  });
  const slab = bake(() => {
    const top = 27;
    stamp(bake(() => {
      area(13, top, 55.4, 62, (lx, ly, x, y) => {
        const u = (lx - 34) / 20.6;
        if (Math.abs(u) > 1) return 0;
        const lower = top + 15 + 9 * Math.sqrt(1 - u * u);
        if (ly < top + 9 || ly > lower) return 0;
        const row = Math.floor((ly - top - 9) / 6), seamX = (lx + row * 5 + Math.sin(ly) * 0.6) % 12;
        let v = 0.68 - Math.abs((u + 1) / 2 - 0.3) * 0.75 + (fbm(x * 0.18, y * 0.18) - 0.5) * 0.45 + (h2(x, y) - 0.5) * 0.12;
        if (Math.abs(seamX) < 0.55 || (ly - top - 9) % 6 > 5.5) v -= 0.3;
        else if (Math.abs(seamX - 1) < 0.45) v += 0.12;
        return pick(stoneR, v, x, y);
      });
      ell(34, top + 9, 20.6, 9.6, (lx, ly, x, y, nx, ny) => {
        const q = nx * nx + ny * ny, grain = (fbm(x * 0.13, y * 0.16) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.12;
        if (q > 0.8) return pick(stoneR, (ny > 0 ? 0.74 : 0.94) - nx * 0.1 + grain * 0.5, x, y);
        if (q > 0.74) return pick(stoneR, 0.46 + grain, x, y);
        return pick(stoneR, 0.76 - (nx + ny * 1.4) * 0.14 + grain, x, y);
      });
    }));
    [[22, 7, 6, 3], [30, 3, 7, 3], [44, 5, 5, 2.6], [47, 11, 6, 3], [27, 14, 6, 2.6], [38, 16, 5, 2], [17, 11, 3, 2]].forEach(([x, y, rx, ry], i) => {
      area(x - rx - 2, top + y - ry - 2, x + rx + 2, top + y + ry + 2, (lx, ly, px, py) => {
        const nx = (lx - x) / rx, ny = (ly - top - y) / ry;
        if (nx * nx + ny * ny > 0.7 + fbm(px * 0.3 + i, py * 0.3) * 0.7 || !get(px, py)) return 0;
        const tuft = h2(px >> 1, py >> 1);
        return pick(moss, 0.55 - ny * 0.3 - nx * 0.14 + (tuft - 0.5) * 0.45, px, py);
      });
    });
    line(33, top + 8, 37, top + 11, C("2"), 2); line(37, top + 11, 41, top + 10, C("2")); line(37, top + 11, 36.4, top + 13, C("2"));
    for (const [x, off] of [[15, 4], [24, 8], [46, 6], [52, 2]]) {
      const u = (x - 34) / 20.6, y = top + 9 + 9.5 * Math.sqrt(1 - u * u);
      cap(x, y - 2.4, x + 0.5, y - 2.4 + off * 0.55, 1.2, 0.45, (lx, ly, px, py, v) => pick(moss, v * 0.7, px, py));
    }
  });
  const water = (x) => 42 + 8.5 * Math.sqrt(Math.max(0, 1 - (x - 34) * (x - 34) / 441));
  function scene(f) {
    let d = 0;
    if (f >= 8 && f < 16) d = (1 - Math.pow(1 - (f - 7) / 8, 2)) * 8;
    else if (f >= 16 && f < 24) d = 8 + (f === 17 || f === 18 ? -0.6 : 0);
    else if (f >= 24 && f < 44) d = 8 * (1 + Math.cos((f - 23) / 21 * Math.PI)) / 2;
    const bob = f < 8 ? 0.7 * Math.sin(f / 8 * Math.PI) : 0;
    const dy = d + bob;
    stamp(water0);
    for (let k = 0; k < 16; k++) {
      const x = 8 + h2(k, 1) * 50 + Math.sin(f / N * TAU + k) * 2, y = 34 + h2(k, 2) * 23;
      if (Math.hypot((x - 34) / 26, (y - 45) / 12.4) < 1) line(x, y, x + 2.4, y, C(k % 3 ? "D" : "E"));
    }
    const ring = (rx, ry, c, gap, w) => {
      for (let i = 0; i < 420; i++) {
        const a = i / 420 * TAU;
        if (gap && i % 28 > 19) continue;
        const x = Math.round(P(34 + rx * Math.cos(a))), y = Math.round(P(44 + ry * Math.sin(a)));
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 && get(x, y)) { set(x, y, c); if (w > 1) set(x, y + 1, c); }
      }
    };
    for (let k = 0; k < 3; k++) {
      const t = f - 10 - k * 7;
      if (t >= 0 && t < 24) {
        const r = 21 + t * 0.4;
        ring(r, r * 0.46, C(t < 9 ? "E" : "D"), t > 14, t < 9 ? 2 : 1);
        ring(r - 0.8, (r - 0.8) * 0.46, C("B"), t > 14, 1);
      }
    }
    ring(22, 10.5, C(f % 16 < 8 ? "D" : "E"), true, 1);
    const off = U(dy);
    stamp(slab, 0, off, (c, x, y) => (y / Z - 0.5 > water(x / Z - 0.5) ? 0 : c));
    for (let x = 13.6; x <= 54.4; x += 0.4) {
      const w = water(x), u = (x - 34) / 20.6, top = 27 + dy;
      if (Math.abs(u) <= 1 && top + 15 + 9 * Math.sqrt(1 - u * u) >= w && top + 9 - 9.4 * Math.sqrt(1 - u * u) <= w) {
        const q = Math.floor(x + f) % 6;
        dot(x, w + (q < 3 ? 0 : 0.6), C((Math.floor(x) + Math.floor(f / 2)) % 5 < 2 ? "W" : "E"), 2);
        dot(x, w + 1.3, C("D"), 2, 1);
      }
    }
    if (f >= 11 && f < 22) {
      const t = f - 11;
      for (const [x0, dir] of [[14, -1], [54, 1], [20, -1], [48, 1]]) {
        for (let k = 0; k < 4; k++) {
          const q = t - k * 0.8;
          if (q < 0) continue;
          const x = x0 + dir * q * (0.6 - k * 0.09), y = 49 - q * (11 - q) * (x0 < 18 || x0 > 50 ? 0.45 : 0.3) * (1 - k * 0.14);
          dust(x, y, C(k < 2 ? "W" : "E"), k < 2 ? 3 : 2);
          dust(x, y + 0.9, C("D"), 2);
        }
      }
    }
    if (f >= 22 && f < 42) {
      for (const [x, o] of [[12, 0], [56, 7], [20, 12], [47, 4]]) {
        const k = (f + o) % 10;
        if (k < 6) { dust(x, 52 - k / 2, C("E"), 3); dust(x - 0.4, 51.6 - k / 2, C("W"), 1); if (k > 2) dust(x + 1.4, 52.6 - k / 2, C("W"), 2); }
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
return sinking_platform_hi;
},
function(){
const thunder_cloud_floor_hi = (() => {
  // 帯電した雷雲の床　12fps・48コマ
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

  const storm = R("1223", 16), hotR = R("23344", 16), topR = R("2334", 14), topHot = R("45555", 10), little = R("2334", 10);
  const lumps = [[22, 31, 9, 8], [35, 28, 11, 9], [48, 31, 9, 8], [14, 37, 7, 7], [54, 37, 7, 7], [19, 42, 9, 8], [49, 42, 9, 8], [30, 43, 10, 9], [41, 44, 8, 8]];
  const cache = {};
  function cloud(level, hot) {
    const key = level + (hot ? "h" : "c");
    if (cache[key]) return cache[key];
    const puff = level / 2;
    const tex = (lx, ly, x, y) => (fbm(x * 0.075, y * 0.095) - 0.5) * 0.55 + (h2(x, y) - 0.5) * 0.06;
    return (cache[key] = bake(() => {
      lumps.forEach(([x, y, rx, ry], i) => {
        const g = puff * (i % 2 ? 1 : -0.6);
        ell(x, y, rx + g + 0.5, ry + g * 0.8 + 0.5, C("1"));
        ball(x, y, rx + g, ry + g * 0.8, hot ? hotR : storm, tex, 0.04);
      });
      ell(34, 30, 24.4 + puff, 7.2, C("1"));
      ell(34, 29, 24 + puff, 6.2, (lx, ly, x, y, nx, ny) => pick(hot ? topHot : topR, 0.62 - ny * 0.34 - nx * 0.16 + tex(lx, ly, x, y), x, y));
      ell(34, 28, 19 + puff, 3.6, (lx, ly, x, y, nx, ny) => pick(hot ? topHot : topR, 0.82 - ny * 0.2 - nx * 0.14 + tex(lx, ly, x, y), x, y));
      for (const [x, y] of [[20, 29], [31, 26], [40, 29], [47, 27]]) { line(x, y, x + 5, y, C(hot ? "W" : "4"), 2); line(x + 1.4, y + 1, x + 4, y + 1, C(hot ? "5" : "3")); }
    }));
  }
  const floaters = [[14, 55], [52, 57]].map(([x, y]) => bake(() => {
    const tex = (lx, ly, px, py) => (vn(px * 0.18, py * 0.18) - 0.5) * 0.3;
    ball(x, y, 7.2, 2, little, tex); ball(x - 2, y - 1, 3.2, 2.6, little, tex, 0.12); ball(x + 2, y - 1, 2.8, 2.2, little, tex, 0.04);
  }));
  function scene(f) {
    const ph = f / N * TAU, puff = Math.sin(ph * 2), burst = f % 16, hot = burst >= 9 && burst < 14;
    stamp(cloud(Math.round(puff * 2), hot));
    const zig = (x0, y0, x1, y1, seed, c, glow, w) => {
      let ax = x0, ay = y0;
      const tall = Math.abs(y1 - y0) > Math.abs(x1 - x0);
      for (let i = 1; i <= 10; i++) {
        const t = i / 10, j = i === 10 ? 0 : (((seed * 7 + i * 5) % 7) - 3) * 0.8;
        const nx = x0 + (x1 - x0) * t + (tall ? j : 0), ny = y0 + (y1 - y0) * t + (tall ? 0 : j);
        if (glow) line(ax, ay, nx, ny, glow, w + 2);
        line(ax, ay, nx, ny, c, w);
        if (i % 4 === 2) line(nx, ny, nx + 2.2, ny + (i % 8 === 2 ? 2.4 : -2.4), c);
        ax = nx; ay = ny;
      }
    };
    const s = Math.floor(f / 4);
    zig(11, 39, 33, 41, s, C("o"), hot ? C("n") : 0, 2);
    zig(33, 41, 57, 37, s + 3, C("o"), hot ? C("n") : 0, 2);
    if (s % 2 === 0) zig(22, 34, 30, 49, s + 1, C("n"), 0, 1);
    else zig(46, 34, 39, 49, s + 2, C("n"), 0, 1);
    const head = (f * 3) % 48;
    area(11 + head, 33, 16 + head, 47, (lx, ly, x, y) => (get(x, y) === C("o") ? C("p") : 0));
    if (hot) {
      const n = Math.floor(f / 16);
      const bases = [[[18, 27], [44, 25]], [[30, 25], [52, 29]], [[14, 31], [37, 24]]][n];
      bases.forEach(([x, y], i) => {
        const len = burst < 11 ? 10 : 13;
        let ax = x, ay = y + 3;
        for (let k = 1; k <= 6; k++) {
          const nx = x + ((k + i + burst) % 2 ? 2.6 : -2.6) * (k < 6 ? 1 : 0.4), ny = y + 3 - len * k / 6;
          line(ax, ay, nx, ny, C("o"), 4);
          line(ax, ay, nx, ny, C("W"), 2);
          if (k === 3) line(nx, ny, nx + (i ? 4 : -4), ny - 1.6, C("p"));
          ax = nx; ay = ny;
        }
        spark(x, y + 3, 6, C("p"));
        dust(ax - 4, ay + 2, C("o"), 2); dust(ax + 4, ay + 1, C("p"), 2); dust(ax + 2, ay - 1.6, C("o"), 2);
      });
      const bx = [26, 42, 33][n];
      const pts = [[bx, 50], [bx - 4, 55], [bx + 1, 55], [bx - 2, 62]];
      for (let i = 0; i < 3; i++) {
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], C("o"), 4);
        line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], C("p"), 2);
      }
    } else {
      for (let i = 0; i < 8; i++) {
        const x = 12 + (i * 13 + f * 2) % 46, y = 20 + (i * 7) % 9;
        if ((f + i) % 4 < 2) { line(x, y, x + 0.7, y - 0.7, C("o")); line(x + 0.7, y - 0.7, x + 1.3, y - 0.3, C("p"), 2); }
      }
    }
    stamp(floaters[0], U(2 * Math.sin(ph)));
    stamp(floaters[1], U(-2 * Math.sin(ph)));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return thunder_cloud_floor_hi;
},
function(){
const cipher_machine_hi = (() => {
  // 歯車式の暗号機　12fps・48コマ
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

  const wood = R("tuuvvxx", 20), dark = R("K11", 8), brass = R("tmnoopW", 20), keyR = R("23455W", 14), keyOn = R("mnoppW", 12);
  const grain = (lx, ly, x, y) => {
    const g = Math.sin(ly * 4.2 + Math.sin(lx * 0.17) * 3 + fbm(x * 0.03, y * 0.18) * 6);
    return (g > 0.7 ? -0.18 : g < -0.85 ? 0.1 : 0) + (h2(x, y >> 1) - 0.5) * 0.09;
  };
  const lampXY = (i) => [20 + (i % 4) * 9 + (i % 4 > 1 ? 1 : 0), i < 4 ? 11 : 17];
  const lampArt = (x, y, on) => {
    ball(x, y, 3.3, 3.3, brass, null, 0.04);
    ell(x, y, 2.2, 2.2, (lx, ly, px, py, nx, ny) => (on ? pick(brass, 1.05 - Math.hypot(nx, ny) * 0.42, px, py) : pick(dark, 0.4 + ny * 0.5 + nx * 0.2, px, py)));
    if (on) dot(x - 0.4, y - 0.4, C("W"), 3);
    else dot(x - 0.8, y - 0.8, C("3"), 2);
  };
  const lit = [0, 1, 2, 3, 4, 5, 6, 7].map(i => bake(() => lampArt(...lampXY(i), true)));
  const body = bake(() => {
    stamp(bake(() => {
      poly([[13, 5.6], [55, 5.6], [57.4, 25], [10.6, 25]], (lx, ly, x, y) => pick(wood, 0.45 - (lx - 34) / 110 + (ly < 8 ? 0.25 : 0) + grain(lx, ly, x, y), x, y));
      rect(15.6, 8.4, 53.4, 19.6, (lx, ly, x, y) => pick(wood, 0.14 + (ly > 18.6 || lx > 52.4 ? 0.34 : 0), x, y));
      rect(16.6, 9.4, 52.4, 18.6, (lx, ly, x, y) => pick(dark, 0.5 + (h2(x, y) - 0.5) * 0.3 + (ly < 10.4 ? -0.3 : 0), x, y));
    }));
    for (let i = 0; i < 8; i++) stamp(bake(() => lampArt(...lampXY(i), false)));
    stamp(bake(() => {
      poly([[11, 25], [57.4, 25], [62.4, 52], [5.6, 52]], (lx, ly, x, y) => pick(wood, 0.64 - (lx - 34) / 100 + grain(lx, ly, x, y) + (ly < 26.2 ? 0.25 : 0), x, y));
      rect(5.6, 52, 62.4, 61, (lx, ly, x, y) => pick(wood, (ly < 53.2 ? 0.86 : 0.4 - (ly - 55) * 0.02) - (lx - 34) / 130 + grain(lx, ly, x, y), x, y));
      line(7, 55, 61, 55, C("t")); line(7, 55.6, 61, 55.6, C("v"));
    }));
    stamp(bake(() => {
      rect(13.4, 26.4, 55, 39.6, (lx, ly, x, y) => pick(brass, 0.4 - (ly - 26) * 0.012, x, y));
      rect(14.4, 27.4, 54, 38.8, (lx, ly, x, y) => pick(dark, 0.45 + (h2(x, y) - 0.5) * 0.25, x, y));
    }));
    for (const [x, y] of [[9, 54], [59, 54], [9, 59], [59, 59]]) {
      rect(x - 1.8, y - 1.4, x + 1.8, y + 1.4, (lx, ly, px, py) => pick(brass, 0.62 - (lx - x) * 0.1 - (ly - y) * 0.16, px, py));
      dot(x, y, C("p"), 2);
    }
  });
  const keyArt = (on) => bake(() => {
    ball(30, 45, 3, 2.7, on ? keyOn : keyR, null, 0.04);
    ell(30, 44.8, 1.9, 1.5, (lx, ly, x, y, nx, ny) => (on ? pick(keyOn, 0.82 - ny * 0.1, x, y) : pick(dark, 0.6 + ny * 0.4, x, y)));
    dot(30, 44.8, C(on ? "W" : "5"), 3, 2); dot(29.4, 44.2, C("W"), 1);
  });
  const keyUp = keyArt(false), keyDown = keyArt(true);
  const gearXY = [20, 34, 48];
  function scene(f) {
    const step = Math.floor(f / 8), k = f % 8, down = k >= 1 && k < 5;
    stamp(body);
    const glow = down ? [2, 6, 0, 4, 7, 1][step % 6] : -1;
    if (glow >= 0) stamp(lit[glow]);
    const turn = f / N * TAU / 8;
    gearXY.forEach((x, i) => {
      const y = 33, rot = turn * [6, -3, 2][i];
      part(() => area(x - 7.4, y - 7.4, x + 7.4, y + 7.4, (lx, ly, px, py) => {
        const dx = lx - x, dy = ly - y, d = Math.hypot(dx, dy);
        if (d > 7) return 0;
        const a = Math.atan2(dy, dx) - rot;
        if (d > (Math.cos(a * 8) > 0.1 ? 6.9 : 5.3)) return 0;
        if (d < 0.9) return C("t");
        if (d < 2.4) return pick(brass, 0.86 - (dx + dy) * 0.12, px, py);
        if (d > 2.8 && d < 4.6 && Math.cos(a * 4) < -0.35) return C("t");
        return pick(brass, 0.55 - (dx + dy) * 0.045 + (Math.sin(d * 5.5) > 0.6 ? 0.1 : 0), px, py);
      }));
    });
    const pressed = [3, 11, 7, 1, 14, 9][step % 6];
    let id = 0;
    for (const [y, n, x0] of [[43, 6, 15], [49, 7, 12], [55, 6, 15]]) {
      for (let i = 0; i < n; i++, id++) {
        const x = x0 + i * 7.4, on = down && id === pressed;
        if (!on) ell(x + 0.2, y + 1.8, 2.8, 2.1, C("t"));
        stamp(on ? keyDown : keyUp, U(x - 30), U(y - 45 + (on ? 1 : 0)));
      }
    }
    if (glow >= 0 && k < 4) {
      const [gx, gy] = lampXY(glow);
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [-0.8, -0.7], [0.8, -0.7]]) line(gx + ox * 4.2, gy + oy * 4.2, gx + ox * 5.6, gy + oy * 5.6, C("p"), 2);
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
return cipher_machine_hi;
},
function(){
const pen_plotter_hi = (() => {
  // ペンプロッター　12fps・48コマ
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

  const casing = R("234455", 18), paper = R("wwWW", 10), rail = R("12345WW", 18), blue = R("ABCDE", 14), redR = R("bcde", 10), darkR = R("K112", 8);
  const curve = (t) => { const a = t * TAU, r = 6 + 9.5 * Math.abs(Math.cos(a * 3)); return [34 + r * Math.cos(a), 32 + r * Math.sin(a)]; };
  const inner = (t) => { const a = t * TAU, r = 3.5 + 2 * Math.cos(a * 6); return [34 + r * Math.cos(a), 32 + r * Math.sin(a)]; };
  const path = (t) => (t < 0.75 ? curve(t / 0.75) : inner((t - 0.75) / 0.25));
  const STEPS = 480;
  const draw = (to, c1, c2, w) => {
    let [ax, ay] = path(0);
    for (let i = 1; i <= to * STEPS; i++) {
      const t = i / STEPS, [bx, by] = path(t);
      if (i !== STEPS * 0.75 && Math.hypot(bx - ax, by - ay) < 4) line(ax, ay, bx, by, t < 0.75 ? c1 : c2, w);
      ax = bx; ay = by;
    }
  };
  const base = bake(() => {
    stamp(bake(() => {
      poly([[9, 9.6], [59, 9.6], [62.4, 54], [5.6, 54]], (lx, ly, x, y) => pick(casing, 0.72 - (lx - 34) / 140 - (ly - 30) / 200 + (h2(x, y) - 0.5) * 0.1, x, y));
      rect(5.6, 54, 62.6, 60.4, (lx, ly, x, y) => pick(casing, (ly < 55.2 ? 0.98 : ly > 58 ? 0.12 : 0.42) - (lx - 34) / 140 + (vn(x * 0.08, y * 0.9) - 0.5) * 0.14, x, y));
      for (let x = 34; x < 46; x += 1.6) line(x, 56, x, 58.4, C("2"));
    }));
    stamp(bake(() => {
      poly([[15, 12.6], [53, 12.6], [55.4, 51.4], [12.6, 51.4]], (lx, ly, x, y) => {
        const gridline = (lx % 4 < 0.42 || ly % 4 < 0.42);
        return pick(paper, (lx < 16 || ly < 14 ? 0.95 : 0.55 - (lx - 34) / 120) - (gridline ? 0.3 : 0) + (h2(x, y) - 0.5) * 0.14, x, y);
      });
    }));
    draw(1, C("R"), C("E"), 1);
    for (const [x, y] of [[18, 17], [50, 17], [18, 47], [50, 47]]) {
      for (let k = 0; k < 4; k++) ball(x + Math.cos(k * TAU / 4) * 1.1, y + Math.sin(k * TAU / 4) * 1.1, 0.8, 0.8, R("OPQ", 8), null, 0.15);
      dot(x, y, C("P"), 2);
    }
    for (const x of [10, 57]) {
      stamp(bake(() => {
        rect(x - 1.4, 9, x + 2.6, 53, (lx, ly, px, py) => pick(rail, 0.95 - Math.abs((lx - x + 1.4) / 4 - 0.3) * 1.25 + (vn(px * 0.9, py * 0.05) - 0.5) * 0.1, px, py));
        for (const y of [9.4, 52.4]) {
          rect(x - 2.6, y - 1.8, x + 3.8, y + 1.6, (lx, ly, px, py) => pick(casing, 0.32 - (ly - y) * 0.14 - (lx - x) * 0.05, px, py));
          dot(x + 0.6, y - 0.2, C("5"), 2);
        }
      }));
    }
  });
  const bridge = bake(() => {
    rect(7.6, 23, 61.4, 26.4, (lx, ly, x, y) => pick(rail, 0.98 - Math.abs((ly - 23) / 3.4 - 0.25) * 1.1 + (vn(x * 0.05, y * 0.9) - 0.5) * 0.1, x, y));
    for (const x of [7.6, 55.6]) {
      stamp(bake(() => {
        rect(x, 20.6, x + 5.4, 28, (lx, ly, px, py) => pick(darkR, 0.95 - (lx - x) * 0.13 - (ly - 21) * 0.04, px, py));
        dot(x + 2.6, 24.4, C("4"), 3);
      }));
    }
  });
  const head = bake(() => {
    stamp(bake(() => {
      rect(29.6, 19.6, 38.6, 28.2, (lx, ly, x, y) => pick(blue, 0.9 - Math.abs((lx - 29.6) / 9 - 0.3) * 1.05 - (ly > 27 ? 0.2 : 0), x, y));
      line(30.4, 20.4, 37.6, 20.4, C("E"));
    }));
    stamp(bake(() => rect(31.6, 17.4, 36.6, 19.8, (lx, ly, x, y) => pick(casing, 0.6 - (lx - 33) * 0.1, x, y))));
    stamp(bake(() => {
      rect(32.6, 26, 35.6, 30, (lx, ly, x, y) => pick(redR, 0.95 - (lx - 32.6) * 0.28, x, y));
      cap(34, 30, 34, 31.4, 0.9, 0.4, C("3"));
    }));
    cap(34, 31.4, 34, 32.2, 0.4, 0.3, C("1"));
  });
  const button = bake(() => ball(52, 57.2, 2.8, 2.2, redR, null, 0.1));
  function scene(f) {
    const prog = ((f + 20) % 48) / 48;
    stamp(base);
    draw(prog, C("J"), C("C"), 2);
    for (let i = 0; i < 4; i++) {
      const on = i === Math.floor(f / 6) % 4;
      rect(11.6 + i * 5, 55.8, 14.8 + i * 5, 58, (lx, ly) => C(on ? (ly < 56.6 ? "j" : "i") : ly < 56.6 ? "2" : "1"));
    }
    stamp(button);
    const [hx, hy] = path(prog);
    stamp(bridge, 0, U(hy - 32.4));
    stamp(head, U(hx - 34), U(hy - 32.4));
    dot(hx - 1.6, hy - 9.6, C(f % 8 < 4 ? "j" : "h"), 4, 3);
    dot(hx, hy, C("K"), 2);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pen_plotter_hi;
},
function(){
const ham_radio_hi = (() => {
  // アマチュア無線機　12fps・48コマ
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

  const metal = R("2334455W", 24), dk = R("K1122", 10), knobR = R("12234", 16), capR = R("23455W", 18), face = R("yzzww", 10), redR = R("abde", 8), micR = R("K11223", 14), R_scope = R("Kffg", 10);
  const brushed = (x, y) => (vn(x * 0.06, y * 0.9) - 0.5) * 0.18 + (h2(x, y) - 0.5) * 0.05;
  const rig = bake(() => {
    stamp(bake(() => {
      cap(52, 22, 56, 7, 1.2, 0.8, (lx, ly, x, y, v) => pick(metal, v * 0.8 + 0.1, x, y));
      ball(56, 7, 2, 2, redR, null, 0.05);
      dot(55.4, 6.4, C("e"), 2);
    }));
    stamp(bake(() => {
      rect(8, 20.6, 60, 24.4, (lx, ly, x, y) => pick(metal, 0.3 - (lx - 34) / 160 + (((x + y) % 7 === 0) ? 0.12 : 0), x, y));
      rect(5.6, 23.6, 61, 53, (lx, ly, x, y) => pick(metal, (ly < 24.8 ? 1 : lx > 57.4 ? 0.32 : 0.72 - (ly - 24) / 100 - (lx - 34) / 200) + brushed(x, y), x, y));
      rect(5.6, 53, 61, 56.2, (lx, ly, x, y) => pick(metal, 0.12 + brushed(x, y), x, y));
      for (let x = 12; x < 50; x += 2.4) dot(x, 22.4, C("1"), 3, 2);
    }));
    for (const x of [9, 53]) stamp(bake(() => rect(x - 0.4, 56.6, x + 5.6, 59, (lx, ly, px, py) => pick(dk, 0.8 - (ly - 56.6) * 0.3, px, py))));
    for (const [x, y] of [[8, 26], [58, 26], [8, 50], [58, 50]]) { ball(x, y, 1.1, 1.1, capR); line(x - 0.6, y + 0.4, x + 0.6, y - 0.4, C("2")); }
    stamp(bake(() => {
      rect(9.6, 26.6, 30.8, 39.6, (lx, ly, x, y) => pick(dk, 0.7 - (ly - 27) * 0.02, x, y));
      rect(10.8, 27.8, 29.6, 38.4, (lx, ly, x, y) => pick(face, 0.82 - (ly - 28) * 0.03 - (ly < 28.8 || lx < 11.8 ? 0.4 : 0) + (h2(x, y) - 0.5) * 0.08, x, y));
      for (let i = -8; i <= 8; i++) {
        const a = i * 0.12, r0 = i % 2 ? 9.4 : 8.6;
        line(20 + r0 * Math.sin(a), 39.6 - r0 * Math.cos(a), 20 + 10.2 * Math.sin(a), 39.6 - 10.2 * Math.cos(a), C(i > 2 ? "c" : "t"), i % 2 ? 1 : 2);
      }
      line(16.6, 34, 23, 34, C("x"));
    }));
    stamp(bake(() => {
      rect(9.6, 41.6, 30.8, 49.8, (lx, ly, x, y) => pick(dk, 0.7 - (ly - 42) * 0.03, x, y));
      rect(10.8, 42.8, 29.6, 48.8, (lx, ly, x, y) => pick(R_scope, 0.2 + ((lx % 3 < 0.42 || (ly - 46) % 2 === 0 || Math.abs(ly - 45.9) < 0.22) ? 0.5 : 0) + (x + y & 1) * 0.04, x, y));
    }));
    stamp(bake(() => {
      ball(45, 37, 11.2, 11.2, knobR, null, -0.02);
      for (let i = 0; i < 40; i++) { const a = i * TAU / 40; dot(45 + 10.4 * Math.cos(a), 37 + 10.4 * Math.sin(a), C(i % 2 ? "3" : "1"), 1, 2); }
    }));
    stamp(bake(() => ell(45, 37, 8.2, 8.2, (lx, ly, x, y, nx, ny) => {
      const d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
      if (d > 0.9) return pick(capR, 0.55 - (nx + ny) * 0.4, x, y);
      return pick(capR, 0.55 - (nx + ny) * 0.16 + Math.abs(Math.cos(a + 0.8)) * 0.24 - 0.12 + (Math.sin(d * 34) > 0.5 ? 0.07 : 0), x, y);
    })));
    for (const x of [36, 55]) stamp(bake(() => { ball(x, 50.2, 2.5, 2.5, knobR, null, 0.05); ball(x, 50, 1.4, 1.4, capR); }));
    rect(40.6, 49.6, 44.2, 52.2, C("2")); rect(45.6, 49.6, 49.2, 52.2, C("2"));
    rect(46, 50, 48.8, 51.8, (lx, ly) => C(ly < 50.6 ? "b" : "a"));
  });
  const mic = bake(() => {
    let ax = 29, ay = 55;
    for (let i = 1; i <= 120; i++) {
      const t = i / 120;
      const x = 29 - t * 10 + Math.sin(i * 0.44) * 1.6 * (1 - t * 0.2) - t * t, y = 55 + Math.sin(t * Math.PI) * 5 + t * 2 + Math.cos(i * 0.44) * 0.5;
      line(ax, ay, x, y, C("1"), 3);
      line(ax, ay - 0.3, x, y - 0.3, C(Math.cos(i * 0.44) > 0.3 ? "3" : "2"), 1);
      ax = x; ay = y;
    }
    stamp(bake(() => {
      poly([[9, 49.6], [19, 49.6], [22.4, 54], [20.2, 62], [8.8, 62], [5.8, 54]], (lx, ly, x, y) => pick(micR, 0.62 - (lx - 12) / 24 - (ly - 55) / 50 + (h2(x, y) - 0.5) * 0.12, x, y));
      ell(14, 55, 5.2, 3.8, (lx, ly, x, y, nx, ny) => pick(dk, 0.35 + ny * 0.3, x, y));
      for (let y = 52.8; y <= 57.4; y += 1.5) for (let x = 10.4; x <= 17.8; x += 1.5) if (((x - 14) / 4.6) ** 2 + ((y - 55) / 3.2) ** 2 < 1) { dot(x, y, C("4"), 2); dot(x + 0.3, y + 0.3, C("2"), 1); }
      rect(10.6, 59.4, 18.4, 61.2, (lx, ly, x, y) => pick(redR, 0.95 - (ly - 59.4) * 0.35, x, y));
    }));
  });
  const dimple = bake(() => {
    ball(45, 37, 2.1, 2.1, R("K1123", 10));
    dot(44.4, 36.4, C("4"), 2);
  });
  function scene(f) {
    const ph = f / N * TAU;
    for (let k = 0; k < 3; k++) {
      const r = 3 + ((f / 4 + k * 3) % 9);
      for (let a = -0.7; a <= 0.71; a += 0.4 / r) {
        for (const s of [-1, 1]) {
          const x = 56 + s * r * Math.cos(a), y = 8 + r * Math.sin(a);
          if (y > 2.4 && y < 19 && x < 64.6) dust(x, y, C(r > 8 ? "i" : "h"), 2);
        }
      }
    }
    stamp(rig);
    const na = 0.62 * Math.sin(ph * 2) + 0.24 * Math.sin(ph * 6 + 1);
    line(20.3, 38.4, 20.3 + 9.4 * Math.sin(na), 38.4 - 9.4 * Math.cos(na), C("y"));
    line(20, 38, 20 + 9.4 * Math.sin(na), 38 - 9.4 * Math.cos(na), C("c"), 2);
    rect(17.6, 36.8, 22.8, 38.6, (lx, ly) => C(ly < 37.4 ? "2" : "1"));
    const wave = (i) => 45.8 + 2.4 * Math.sin((i - 11) * 0.8 - ph * 4) * (0.45 + 0.55 * Math.sin((i - 11) / 18.6 * Math.PI));
    for (let x = 11.2; x < 29; x += 0.4) {
      line(x, wave(x) - 0.1, x + 0.4, wave(x + 0.4) - 0.1, C("i"), 3);
      line(x, wave(x), x + 0.4, wave(x + 0.4), C("j"), 1);
    }
    const ka = ph + Math.sin(ph) * 0.6;
    for (let i = 0; i < 12; i++) {
      const a = ka + i * TAU / 12;
      line(45 + 8.9 * Math.cos(a), 37 + 8.9 * Math.sin(a), 45 + 10 * Math.cos(a), 37 + 10 * Math.sin(a), C(i ? "4" : "W"), 2);
    }
    stamp(dimple, U(4.6 * Math.cos(ka - 1.8)), U(4.6 * Math.sin(ka - 1.8)));
    for (const [x, c] of [[36, "d"], [55, "o"]]) line(x, 50, x + Math.sin(ph) * 1.2, 48.2, C(c), 2);
    const on = f % 12 < 7;
    rect(41, 50, 43.8, 51.8, (lx, ly) => C(on ? (ly < 50.6 ? "j" : "i") : ly < 50.6 ? "g" : "f"));
    stamp(mic);
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ham_radio_hi;
},
function(){
const diya_lamp_hi = (() => {
  // 素焼きの灯明皿　12fps・48コマ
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

  const clay = R("tuuqqrrs", 24), oil = R("mnoop", 12), petalO = R("qrsop", 14), petalP = R("JJLMR", 14), wick = R("yzwW", 8), teal = R("OPQ", 8);
  const petalArt = (x, y, a, r) => bake(() => {
    const dx = Math.cos(a), dy = Math.sin(a) * 0.6;
    cap(x, y, x + dx * 5.4, y + dy * 5.4, 3.1, 0.8, (lx, ly, px, py, v, t, s) => pick(r, 0.4 + v * 0.34 + t * 0.26 - (Math.abs(s) > 0.78 ? -0.18 : 0) + (h2(px, py) - 0.5) * 0.09, px, py));
    line(x, y, x + dx * 4, y + dy * 4, r[r.length - 2], 1);
    line(x + dx * 1.4 - dy, y + dy * 1.4 + dx * 0.6, x + dx * 3.4 - dy * 0.6, y + dy * 3.4 + dx * 0.4, r[3]);
  });
  const backPetals = [petalArt(14, 50, Math.PI + 0.4, petalO), petalArt(54, 50, -0.4, petalO), petalArt(16, 55, Math.PI - 0.5, petalP), petalArt(52, 55, 0.5, petalP)];
  const frontPetals = [petalArt(12, 60, -0.2, petalO), petalArt(56, 60, Math.PI + 0.2, petalO)];
  const dish = bake(() => {
    const grit = (x, y) => (fbm(x * 0.2, y * 0.2) - 0.5) * 0.15 + (h2(x, y) - 0.5) * 0.09;
    stamp(bake(() => {
      area(10, 45, 58.6, 61.4, (lx, ly, x, y) => {
        const u = (lx - 34) / 23.2;
        if (Math.abs(u) > 1 || ly < 45 || ly > 45 + 15.2 * Math.sqrt(1 - u * u)) return 0;
        return pick(clay, 0.86 - Math.abs((u + 1) / 2 - 0.3) * 0.95 - (ly - 50) / 60 + grit(x, y), x, y);
      });
      poly([[52, 42], [62.4, 39.8], [55, 50]], (lx, ly, x, y) => pick(clay, 0.82 - (ly - 42) * 0.05 + grit(x, y), x, y));
    }));
    for (let x = 14; x <= 54; x += 0.4) {
      const u = (x - 34) / 23.2, c = Math.sqrt(1 - u * u);
      dot(x, 45 + 7.5 * c + 1, C("w"), 2); dot(x, 45 + 12.2 * c, C("P"), 2); dot(x, 45 + 13 * c, C("O"), 2, 1);
      if (Math.floor(x * 1.25) % 2 === 0) dot(x, 45 + 8.6 * c + 1.2, C("z"), 2, 1);
    }
    for (let x = 16; x <= 52; x += 6) {
      const u = (x - 34) / 23.2, y = 45 + 10.2 * Math.sqrt(1 - u * u);
      for (let k = 0; k < 6; k++) ball(x + Math.cos(k * TAU / 6) * 1.3, y + Math.sin(k * TAU / 6) * 1.1, 0.75, 0.7, oil, null, 0.16);
      dot(x, y, C("c"), 3);
      dot(x + 3, y + 0.5, C("Q"), 2);
    }
    stamp(bake(() => {
      ell(34, 45, 23.2, 7.2, (lx, ly, x, y, nx, ny) => pick(clay, 0.82 - ny * 0.1 - nx * 0.18 + grit(x, y), x, y));
      ell(34, 45, 18.7, 4.8, (lx, ly, x, y, nx, ny) => pick(clay, 0.2 + ny * 0.2 + grit(x, y), x, y));
      ell(34, 46, 17.2, 3.5, (lx, ly, x, y, nx, ny) => {
        const d = Math.hypot(nx, ny);
        return pick(oil, 0.5 - nx * 0.22 - ny * 0.2 + (d < 0.45 ? 0.3 : 0) + Math.sin(d * 14) * 0.06, x, y);
      });
      line(21, 46, 25, 47, C("p"), 2); line(42, 48, 46, 47.4, C("p"));
    }));
    for (let x = 14; x <= 54; x += 2.6) {
      const u = (x - 34) / 21, y = 45 + 5.9 * Math.sqrt(Math.max(0, 1 - u * u));
      dot(x, y, C("w"), 3, 2);
    }
    stamp(bake(() => {
      cap(34, 46, 34, 39, 1.9, 1.2, (lx, ly, x, y, v) => pick(wick, v * 0.8 + 0.1 + (Math.sin(ly * 4 + lx * 3) > 0.6 ? -0.25 : 0), x, y));
      cap(34, 46, 40.4, 46, 1.7, 1.4, (lx, ly, x, y, v) => pick(wick, v * 0.6 + 0.1 + (Math.sin(lx * 4 + ly * 3) > 0.6 ? -0.25 : 0), x, y));
    }));
    cap(34, 39.4, 34, 38, 0.7, 0.5, C("t"));
  });
  const flameR = [C("q"), C("r"), C("s"), C("o"), C("p")];
  function scene(f) {
    const ph = f / N * TAU;
    const RR = 18 + 1.6 * Math.sin(ph * 2);
    for (let i = 0; i < 150; i++) {
      const a = i / 150 * TAU;
      if (i % 5 < 3) dust(34 + RR * Math.cos(a), 28 + RR * Math.sin(a), C(i % 10 < 5 ? "o" : "s"), 2);
      if ((i + Math.floor(f / 2)) % 7 === 0) dust(34 + (RR - 3.6) * Math.cos(a), 28 + (RR - 3.6) * Math.sin(a), C("p"), 2);
      if (i % 11 === 0) dust(34 + (RR + 2.4) * Math.cos(a + ph / 11), 28 + (RR + 2.4) * Math.sin(a + ph / 11), C("o"), i % 2 ? 2 : 3);
    }
    for (const p of backPetals) stamp(p);
    stamp(dish);
    const sway = Math.sin(ph * 3) * 1.6 + Math.sin(ph * 5 + 1) * 0.7;
    const h = 24 + 2 * Math.sin(ph * 4);
    const layers = [[1, 0], [0.86, 0.5], [0.66, 1], [0.48, 1], [0.3, 1.5]];
    const flame = (i, y, x) => {
      const [scale, rise] = layers[i];
      const t = (39 - rise - y) / (h * scale);
      if (t < 0 || t > 1) return false;
      const w = 7.6 * scale * (t < 0.3 ? Math.sqrt(1 - Math.pow((0.3 - t) / 0.3, 2) * 0.8) : Math.pow((1 - t) / 0.7, 0.9));
      return Math.abs(x - 34 - sway * t * t * 2) <= w;
    };
    part(() => area(22, 10, 46, 40, (lx, ly, x, y) => {
      const wob = lx + Math.sin(ly * 0.9 + ph * 6) * 0.3 * cl((34 - ly) / 16, 0, 1);
      if (!flame(0, ly, wob)) return 0;
      const q = ly + (B4[(y & 3) * 4 + (x & 3)] - 0.5) * 1.4;
      for (let i = 4; i > 0; i--) if (flame(i, q, wob)) return flameR[i];
      return flameR[0];
    }));
    ell(34, 36, 1.6, 2.2, C("W"));
    ell(34, 39.6, 1.9, 1.1, (lx, ly) => C(lx < 33.6 ? "B" : ly < 39.4 ? "C" : "B"));
    for (const p of frontPetals) stamp(p);
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 12) % 24;
      if (k < 18) dust(34 + (i % 2 ? 1 : -1) * (5 + (i >> 1) * 2.6) + Math.sin(k * 0.5), 24 - k * 0.8, C(k < 8 ? "o" : "s"), k < 8 ? 3 : 2);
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
return diya_lamp_hi;
},
function(){
const chinese_knot_hi = (() => {
  // 赤い吉祥結び　12fps・48コマ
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

  const cord = R("abccdde", 20), jade = R("fOPPQQW", 18), gold = R("tmnoopW", 18), tas = R("abcde", 14);
  const rope = (x0, y0, x1, y1, r) => cap(x0, y0, x1, y1, r, r, (lx, ly, x, y, v) => pick(cord, v * 0.9 + 0.04 + (Math.sin((lx + ly) * 5) > 0.5 ? 0.12 : -0.06), x, y));
  const ringArt = (cx, cy, r, th) => {
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU, b = (i + 1) / 28 * TAU;
      rope(cx + r * Math.cos(a), cy + r * Math.sin(a), cx + r * Math.cos(b), cy + r * Math.sin(b), th);
    }
  };
  const knot = bake(() => {
    stamp(bake(() => { ringArt(34, 8, 3.8, 1.05); rope(34, 10.6, 34, 15, 1.4); }));
    stamp(bake(() => {
      ball(34, 12, 3.2, 2.4, cord, null, 0.08);
      line(31.6, 11.2, 36.4, 11.2, C("o")); line(31.6, 12.8, 36.4, 12.8, C("o"));
    }));
    for (const [u, v, r] of [[-15, 27, 4], [15, 27, 4], [-9.5, 19, 3.2], [-9.5, 35, 3.2], [9.5, 19, 3.2], [9.5, 35, 3.2]]) stamp(bake(() => ringArt(34 + u, v, r, 1.2)));
    stamp(bake(() => area(17, 10, 51, 44, (lx, ly, x, y) => {
      const u = lx - 34, v = ly - 27, m = Math.abs(u) + Math.abs(v);
      if (m > 15.6) return 0;
      const p = Math.floor((u + v + 40) / 4), q = Math.floor((u - v + 40) / 4);
      const a = ((u + v + 40) % 4 + 4) % 4, b = ((u - v + 40) % 4 + 4) % 4;
      const over = (p + q) % 2 === 0;
      const t = over ? a : b, along = over ? b : a;
      if (t < 0.55) return C("a");
      const round = Math.sin((t - 0.55) / 3.45 * Math.PI);
      let s = 0.14 + round * 0.62 - (t - 2.2) * 0.07 - (u + v) / 90;
      if (along < 0.9 || along > 3.1) s -= 0.2;
      if (Math.sin((t * 1.4 + along) * 3.4) > 0.55) s += 0.1;
      if (m > 14) s -= 0.16;
      return pick(cord, s + (h2(x, y) - 0.5) * 0.08, x, y);
    })));
    stamp(bake(() => {
      ball(34, 27, 3.7, 3.3, gold, (lx, ly) => (Math.abs(Math.hypot(lx - 34, ly - 27) - 2) < 0.35 ? -0.22 : 0), 0.06);
      dot(33.2, 26, C("W"), 3, 2);
    }));
    stamp(bake(() => rope(34, 41.6, 34, 45, 1.4)));
    stamp(bake(() => {
      ball(34, 46, 4.8, 4.4, jade, (lx, ly, x, y) => (fbm(x * 0.16, y * 0.16) - 0.5) * 0.3, 0.02);
      ell(32.4, 44.2, 1.3, 0.9, C("W"));
      dot(36, 48, C("Q"), 3, 2);
    }));
  });
  function scene(f) {
    const ph = f / N * TAU;
    const sx = 0.52 + 0.48 * Math.abs(Math.cos(ph / 2)), sway = Math.sin(ph);
    const X = (u, y) => 34 + u * sx + sway * (y - 4) / 30;
    stampRows(knot, (sy) => sway * (sy / Z - 4.5) / 30 * Z, 0, sx);
    const tail = Math.sin(ph - 1.1) * 3.2;
    part(() => {
      area(18, 51, 52, 62.4, (lx, ly, x, y) => {
        const t = (ly - 51) / 11;
        const cx = X(0, ly) + tail * t * t;
        const w = (3.5 + 4.2 * t) * (0.7 + 0.3 * sx);
        const o = lx - cx;
        if (t < 0 || Math.abs(o) > w) return 0;
        const strand = Math.floor((o / w) * 7 + 20);
        if (ly > 59.6 + h2(strand, 2) * 2.6) return 0;
        const k = h2(strand, 7), edge = ((o / w) * 7 + 20) % 1;
        return pick(tas, 0.62 - o / w * 0.3 + (k - 0.5) * 0.5 - (edge < 0.2 ? 0.28 : 0) - (ly < 53.6 ? 0.2 : 0), x, y);
      });
      const c = X(0, 51);
      rect(c - 4.4, 49.6, c + 4.4, 53, (lx, ly, x, y) => pick(gold, 0.86 - Math.abs((lx - c + 4.4) / 8.8 - 0.3) * 0.7 - (ly > 51.8 ? 0.2 : 0) + (ly > 50.6 && ly < 51.4 && x % 4 < 2 ? -0.25 : 0), x, y));
    });
    const gl = [[-6, 21], [0, 27], [7, 30], [-2, 45], [-9, 28], [3, 17]];
    const i = Math.floor(f / 8);
    spark(X(gl[i][0], gl[i][1]), gl[i][1], [0, 3, 5, 7, 5, 3, 0, 0][f % 8], C("p"));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chinese_knot_hi;
}
]);
