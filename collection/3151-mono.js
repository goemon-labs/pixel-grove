window.pixelBatch("3151-mono",[
function(){
const diploma_tube_mono = (() => {
  // 卒業証書筒
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const speck = (x, y, v) => hash(x * 3 + 1, y + 7) < 0.09 ? 0 : v;
  function base() {
    const body = part();
    rrect(54, 62, 98, 138, 6, body, (x, y, u, v) => {
      let d = cyl(u, 0.8, 1.02);
      if (u > 0.14 && u < 0.3) d = Math.min(d, 0.6 + Math.abs(u - 0.22) * 3);
      if (y > 120 && y < 126) return 0.08;
      if (y >= 126 && y < 129) return 1;
      return speck(x, y, d);
    });
    const rim = part();
    rect(58, 57, 94, 66, rim, (x, y, u, v) => y < 59 ? 0.1 : 0.42 + v * 0.3);
  }
  function anim(t) {
    const L = Math.round(11 * bump(t, 0.08, 0.62));
    const lid = part();
    rrect(46, 22 - L, 106, 62 - L, 7, lid, (x, y, u, v) => {
      const yy = y - (22 - L);
      let d = cyl(u, 0.8, 1.02);
      if (u > 0.12 && u < 0.28) d = Math.min(d, 0.6 + Math.abs(u - 0.2) * 3);
      if (yy >= 31 && yy <= 32) return 0.05;
      if (yy === 33) return 1;
      if (yy > 33) d = mix(d, 0.7, 0.35);
      return speck(x, y - 0, d);
    });
  }
  function post(t) {
    const pts = [[64, 82], [88, 98], [66, 118], [90, 74]];
    const k = Math.floor(t * 4) % 4, p = bump((t * 4) % 1, 0, 1);
    const r = Math.round(5 * p);
    if (r >= 2) spark(pts[k][0], pts[k][1], r);
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diploma_tube_mono;
},
function(){
const school_desk_mono = (() => {
  // 学習机
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.2, X = (x) => Math.round((x - 7) * sc + 16), Y = (y) => Math.round((y - 22) * sc + 33);
  const pipe = (x0, y0, x1, y1, id, lo, hi) => line(X(x0), Y(y0), X(x1), Y(y1), 6, id, (x, y, t, s) => cyl((s + 1) / 2, lo, hi));
  function base() {
    const back = part();
    pipe(19, 27, 19, 54, back, 0.5, 0.9); pipe(58, 27, 58, 54, back, 0.5, 0.9);
    const shelf = part();
    poly([[X(12), Y(42)], [X(51), Y(42)], [X(57), Y(37)], [X(19), Y(37)]], shelf, (x, y) => 0.22 + 0.1 * Math.sin(x * 0.3));
    rect(X(12), Y(42), X(51), Y(51), shelf, (x, y, u, v) => v < 0.15 ? 0.1 : 0.55 + v * 0.3);
    rect(X(12), Y(51) - 3, X(51), Y(51), shelf, 1);
    poly([[X(51), Y(42)], [X(57), Y(37)], [X(57), Y(46)], [X(51), Y(51)]], shelf, 0.92);
    const fr = part();
    pipe(12, 34, 12, 62, fr, 0.25, 0.7); pipe(51, 34, 51, 62, fr, 0.25, 0.7);
    rect(X(12) - 6, Y(62) - 1, X(12) + 6, Y(62) + 3, fr, 0.9);
    rect(X(51) - 6, Y(62) - 1, X(51) + 6, Y(62) + 3, fr, 0.9);
    rect(X(12), Y(57), X(51), Y(57) + 4, fr, (x, y, u, v) => v < 0.3 ? 0.1 : 0.7);
  }
  function anim(t) {
    const top = part();
    const pos = -30 + 240 * t;
    poly([[X(7), Y(31)], [X(55), Y(31)], [X(63), Y(22)], [X(15), Y(22)]], top, (x, y) => {
      const dl = x + y * 1.1 - pos;
      if (Math.abs(dl) < 5) return 0;
      let d = 0.2 + 0.07 * Math.sin(x * 0.2 + 2 * Math.sin(y * 0.3));
      if (Math.sin(y * 1.1 + 3 * Math.sin(x * 0.06 + y * 0.1)) > 0.93) d = 0.78;
      if (Math.abs(dl) < 12) d -= 0.12;
      return d;
    });
    const fe = part();
    rect(X(7), Y(31), X(55), Y(34), fe, (x, y, u, v) => v < 0.2 ? 0.15 : 0.62);
    poly([[X(55), Y(31)], [X(63), Y(22)], [X(63), Y(25)], [X(55), Y(34)]], fe, 0.95);
    const a = 0.3 * Math.sin(t * Math.PI * 2), ox = X(57), oy = Y(40);
    const rot = (px, py) => {
      const dx = X(px) - ox, dy = Y(py) - oy;
      return [Math.round(ox + dx * Math.cos(a) - dy * Math.sin(a)), Math.round(oy + dx * Math.sin(a) + dy * Math.cos(a))];
    };
    const hk = part();
    const p0 = rot(57, 40), p1 = rot(57, 46), p2 = rot(60, 49);
    line(p0[0], p0[1], p1[0], p1[1], 4, hk, 0.95);
    line(p1[0], p1[1], p2[0], p2[1], 4, hk, 0.95);
    ell(p2[0], p2[1], 4, 4, hk, (x, y, nx, ny) => sph(nx, ny, 0.3, 1));
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_desk_mono;
},
function(){
const school_chair_mono = (() => {
  // 学習椅子
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.25, X = (x) => Math.round((x - 8) * sc + 16), Y = (y) => Math.round((y - 9) * sc + 20);
  const pipe = (x0, y0, x1, y1, id, lo, hi) => line(X(x0), Y(y0), X(x1), Y(y1), 6, id, (x, y, t, s) => cyl((s + 1) / 2, lo, hi));
  function base() {}
  function anim(t) {
    const th = -0.085 * bump(t, 0.15, 0.7);
    const ox = 14, oy = 62;
    const R = (px, py) => {
      const dx = X(px) - X(ox), dy = Y(py) - Y(oy);
      return [Math.round(X(ox) + dx * Math.cos(th) - dy * Math.sin(th)), Math.round(Y(oy) + dx * Math.sin(th) + dy * Math.cos(th))];
    };
    const Rp = (pts) => pts.map((p) => R(p[0], p[1]));
    const pp = (x0, y0, x1, y1, id, lo, hi) => {
      const a = R(x0, y0), b = R(x1, y1);
      line(a[0], a[1], b[0], b[1], 6, id, (x, y, tt, s) => cyl((s + 1) / 2, lo, hi));
    };
    const back = part();
    pp(27, 31, 27, 59, back, 0.5, 0.9); pp(53, 30, 53, 57, back, 0.5, 0.9);
    pp(27, 52, 53, 50, back, 0.5, 0.9);
    const bk = part();
    poly(Rp([[26, 12], [54, 12], [54, 27], [26, 27]]), bk, (x, y) => {
      const u = (x - X(26)) / (X(54) - X(26)), v = (y - Y(12)) / (Y(27) - Y(12));
      return 0.2 + 0.4 * v + 0.25 * Math.abs(u - 0.3) + (v > 0.82 ? 0.15 : 0);
    });
    pp(31, 27, 31, 31, bk, 0.6, 0.95); pp(49, 27, 49, 30, bk, 0.6, 0.95);
    const fr = part();
    pp(14, 39, 14, 62, fr, 0.25, 0.7); pp(41, 39, 41, 62, fr, 0.25, 0.7);
    pp(14, 51, 41, 51, fr, 0.3, 0.7);
    const f1 = R(10, 62), f2 = R(37, 62);
    rect(f1[0] - 4, f1[1] - 1, f1[0] + 8, f1[1] + 3, fr, 0.95);
    rect(f2[0] - 4, f2[1] - 1, f2[0] + 8, f2[1] + 3, fr, 0.95);
    const seat = part();
    poly(Rp([[8, 37], [43, 37], [56, 28], [22, 28]]), seat, (x, y) => {
      const v = (y - Y(28)) / (Y(37) - Y(28));
      return 0.2 + 0.08 * Math.sin(x * 0.25 + y * 0.5) + (v > 0.7 ? 0.07 : 0);
    });
    const edge = part();
    poly(Rp([[8, 37], [43, 37], [43, 41], [8, 41]]), edge, (x, y) => y < R(8, 38)[1] ? 0.1 : 0.62);
    poly(Rp([[43, 37], [56, 28], [56, 32], [43, 41]]), edge, 0.95);
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_chair_mono;
},
function(){
const teacher_lectern_mono = (() => {
  // 教卓
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.3, X = (x) => Math.round((x - 8) * sc + 16), Y = (y) => Math.round((y - 11) * sc + 20);
  function base() {
    const side = part();
    rect(X(9), Y(26), X(59), Y(63), side, (x, y, u, v) => 0.5 + 0.3 * u + 0.1 * Math.sin(y * 0.6 + x * 0.05));
    rect(X(9), Y(60), X(59), Y(63), side, 0.95);
    const fr = part();
    rect(X(13), Y(30), X(55), Y(59), fr, (x, y, u, v) => 0.3 + 0.2 * v + 0.08 * Math.sin(y * 0.7 + 3 * Math.sin(x * 0.05)));
    const pn = part(true);
    rect(X(17), Y(33), X(51), Y(42), pn, (x, y, u, v) => 0.38 + 0.15 * v);
    rect(X(17), Y(33), X(51), Y(33) + 1, pn, 0.05);
    rect(X(17), Y(42) - 1, X(51), Y(42), pn, 1);
    rect(X(17), Y(33), X(17) + 1, Y(42), pn, 1);
    const sf = part();
    rect(X(17), Y(46), X(51), Y(57), sf, (x, y, u, v) => 0.92 - v * 0.1);
    rect(X(17), Y(51), X(51), Y(52), sf, 0.15);
    rect(X(17), Y(46), X(51), Y(46) + 1, sf, 0.15);
    rect(X(17), Y(57) - 1, X(51), Y(57), sf, 0.2);
  }
  function anim(t) {
    const top = part();
    const pos = -50 + 330 * t;
    poly([[X(18), Y(11)], [X(50), Y(11)], [X(60), Y(26)], [X(8), Y(26)]], top, (x, y) => {
      const dl = x * 0.9 + y * 1.4 - pos;
      let d = 0.22 + 0.1 * Math.sin(x * 0.12 + y * 0.18) + (y - Y(11)) * 0.002;
      if (Math.sin(y * 0.8 + 3 * Math.sin(x * 0.05)) > 0.9) d = 0.75;
      const a = Math.abs(dl);
      if (a < 7) return 0;
      if (a < 16) return Math.min(d, 0.15);
      return d;
    });
    const lip = part();
    rect(X(8), Y(26), X(60), Y(29), lip, (x, y, u, v) => v < 0.35 ? 0.05 : 0.7);
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return teacher_lectern_mono;
},
function(){
const school_shoe_locker_mono = (() => {
  // 下駄箱
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.3, X = (x) => Math.round((x - 6) * sc + 15), Y = (y) => Math.round((y - 6) * sc + 15);
  const xs = [10, 27, 44], ys = [9, 22, 35, 48];
  function base() {
    const fr = part();
    rect(X(6), Y(6), X(61), Y(61), fr, (x, y, u, v) => 0.3 + 0.12 * Math.sin(x * 0.5 + 2 * Math.sin(y * 0.09)) + (Math.sin(x * 1.3 + y * 0.05) > 0.95 ? 0.35 : 0));
    const cell = part();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      rect(X(xs[c]), Y(ys[r]), X(xs[c] + 13), Y(ys[r] + 9), cell, (x, y, u, v) => 0.98 - 0.4 * v - 0.25 * u);
    }
    const bd = part();
    for (let r = 0; r < 4; r++) {
      rect(X(6), Y(ys[r] + 10), X(61), Y(ys[r] + 12), bd, (x, y, u, v) => v < 0.35 ? 0.04 : 0.5 + 0.15 * Math.sin(x * 0.4));
    }
    for (const x of [24, 41]) rect(X(x), Y(9), X(x + 2), Y(57), bd, (x2, y, u, v) => u < 0.4 ? 0.12 : 0.55);
    rect(X(6), Y(6), X(61), Y(7), bd, 0.08);
  }
  function anim(t) {
    const oy = Math.round(6 * bump(t, 0.2, 0.7)), ox = Math.round(-2 * bump(t, 0.2, 0.7));
    const cx = X(27) + 16 + ox, cy = Y(35) + 36 + oy;
    const s = part();
    ell(cx, cy, 15, 8, s, (x, y, nx, ny) => 0.04 + 0.2 * Math.max(0, ny + 0.2) + 0.1 * Math.max(0, nx));
    rect(cx - 13, cy + 5, cx + 14, cy + 7, s, 1);
    rect(cx - 3, cy - 6, cx + 3, cy + 3, s, (x, y, u, v) => 0.62);
    rect(cx + 5, cy - 3, cx + 12, cy + 1, s, 0.02);
  }
  function post(t) {
    const pts = [[X(10), Y(7)], [X(25), Y(7)], [X(42), Y(7)]];
    const k = Math.floor(t * 3) % 3, p = bump((t * 3) % 1, 0, 1);
    const r = Math.round(5 * p);
    if (r >= 2) spark(pts[k][0], pts[k][1] + 1, r);
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_shoe_locker_mono;
},
function(){
const eraser_cleaner_mono = (() => {
  // 黒板消しクリーナー
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.25, X = (x) => Math.round((x - 8) * sc + 16), Y = (y) => Math.round((y - 6) * sc + 14);
  function base() {
    const reel = part();
    rrect(X(52), Y(36), X(63), Y(61), 8, reel, (x, y, u, v) => cyl(u, 0.35, 0.8));
    for (let y = 40; y < 60; y += 4) rect(X(52) + 2, Y(y), X(63) - 2, Y(y), reel, 1);
    rect(X(55), Y(37), X(56) + 2, Y(58), reel, 0.08);
    const body = part();
    rrect(X(8), Y(26), X(50), Y(58), 5, body, (x, y, u, v) => 0.08 + 0.2 * u + 0.1 * v);
    const side = part(true);
    poly([[X(50), Y(26)], [X(58), Y(18)], [X(58), Y(50)], [X(50), Y(58)]], side, (x, y) => 0.55 + 0.08 * Math.sin(y * 0.8));
    const top = part();
    poly([[X(8), Y(26)], [X(50), Y(26)], [X(58), Y(18)], [X(16), Y(18)]], top, (x, y) => 0.55 + 0.35 * (y - Y(18)) / (Y(26) - Y(18)));
    rect(X(10), Y(26) + 1, X(49), Y(26) + 2, top, 0.05);
    // dial and vents
    const fr = part(true);
    ell(X(18), Y(40), 11, 11, fr, (x, y, nx, ny) => sph(nx, ny, 0.25, 0.9));
    ell(X(18), Y(40), 5, 5, fr, (x, y, nx, ny) => 0.05);
    rect(X(18) - 1, Y(40) - 9, X(18) + 1, Y(40), fr, 1);
    for (const y of [36, 39, 42]) rect(X(28), Y(y), X(44), Y(y) + 1, fr, 0.95);
    rect(X(28), Y(50), X(44), Y(52), fr, 0.7);
    rect(X(14), Y(52), X(18), Y(55), fr, 1);
    rect(X(21), Y(52), X(25), Y(55), fr, 0.5);
  }
  function anim(t) {
    const jx = (Math.floor(t * 12) % 2);
    const mouth = part();
    poly([[X(19), Y(24)], [X(43), Y(24)], [X(49), Y(20)], [X(25), Y(20)]], mouth, 1);
    for (let x = X(21) + jx; x < X(45); x += 4) rect(x, Y(21) + 1, x + 1, Y(23), mouth, 0.05);
  }
  function post(t) {
    for (let k = 0; k < 4; k++) {
      const u = (t * 2 + k * 0.25) % 1;
      const x = X(28 + k * 5 - u * (k * 2 - 3)) + Math.round(3 * Math.sin(u * 6 + k));
      const y = Math.round(18 + u * 26);
      const r = u < 0.2 ? 2 : u < 0.7 ? 4 : 2;
      if (u < 0.92) puff(x, y, r);
    }
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eraser_cleaner_mono;
},
function(){
const school_speaker_mono = (() => {
  // 校内放送スピーカー
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.1, X = (x) => Math.round((x - 5) * sc + 15), Y = (y) => Math.round((y - 6) * sc + 18);
  function base() {
    const br = part();
    rrect(X(26), Y(6), X(42), Y(14), 3, br, (x, y, u, v) => 0.7 - 0.3 * v);
    ell(X(34), Y(8), 3, 3, br, 0.05);
  }
  function anim(t) {
    const pulse = bump(t, 0, 0.45) + bump(t, 0.5, 0.95);
    const jx = pulse > 0.3 ? ((Math.floor(t * 48) >> 1) & 1) : 0;
    const body = part();
    rrect(X(12) + jx, Y(11), X(56) + jx, Y(57), 7, body, (x, y, u, v) => 0.1 + 0.28 * u + 0.1 * v);
    const gr = part();
    rrect(X(17) + jx, Y(16), X(51) + jx, Y(52), 4, gr, (x, y, u, v) => {
      let d = ((x + y) & 1) ? 0.78 : 0.5;
      if (u < 0.2 && v < 0.5) d -= 0.18;
      if (u > 0.8 || v > 0.85) d += 0.12;
      return d;
    });
    for (const [px, py] of [[14, 14], [52, 14], [14, 54], [52, 54]]) {
      ell(X(px) + jx + 2, Y(py) + 2, 3, 3, body, 0.98);
    }
  }
  function post(t) {
    for (const off of [0, 0.5]) {
      const u = (t + off) % 1, r = (24 + u * 5) * sc;
      for (let a = -42; a <= 42; a += 6) {
        if (u > 0.55 && (Math.round(a / 6) & 1)) continue;
        const ar = a * Math.PI / 180;
        for (const sx of [1, -1]) {
          puff(Math.round(X(34) + sx * r * Math.cos(ar)), Math.round(Y(34) + r * Math.sin(ar)), 1);
        }
      }
    }
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_speaker_mono;
},
function(){
const school_gate_mono = (() => {
  // 校門
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.2, X = (x) => Math.round((x - 6) * sc + 16), Y = (y) => Math.round((y - 5) * sc + 16);
  function base() {
    const bg = part();
    rect(X(22), Y(14), X(46), Y(58), bg, (x, y, u, v) => 0.03 + 0.05 * v);
    rect(X(22), Y(50), X(46), Y(58), bg, (x, y, u, v) => 0.3 + 0.1 * Math.sin(x * 0.4));
    const tr = part();
    line(X(26), Y(38), X(26), Y(54), 4, tr, 0.95); line(X(41), Y(36), X(41), Y(54), 4, tr, 0.95);
    const lf = part();
    for (const [cx, cy, r] of [[26, 28, 9], [40, 24, 10], [33, 36, 9], [44, 38, 7], [23, 40, 7]]) {
      ell(X(cx), Y(cy), Math.round(r * sc), Math.round(r * sc), lf, (x, y, nx, ny) => {
        const d = sph(nx, ny, 0.2, 0.75);
        return hash(x >> 1, y >> 1) < 0.1 ? Math.min(1, d + 0.35) : d;
      });
    }
    for (const sx of [0, 1]) {
      const x0 = sx ? 38 : 21, x1 = sx ? 46 : 29;
      const g = part();
      rect(X(x0), Y(26), X(x1), Y(28), g, 1); rect(X(x0), Y(54), X(x1), Y(56), g, 1);
      rect(X(x0), Y(40), X(x1), Y(40) + 2, g, 1);
      for (let x = x0 + 1; x <= x1; x += 3) {
        rect(X(x), Y(25), X(x) + 2, Y(56), g, 1);
        poly([[X(x) - 1, Y(25)], [X(x) + 1, Y(22)], [X(x) + 3, Y(25)]], g, 1);
      }
    }
    for (const sx of [0, 1]) {
      const x0 = sx ? 47 : 8;
      const p = part();
      rect(X(x0), Y(16), X(x0 + 12), Y(60), p, (x, y, u, v) => {
        const row = Math.floor((y - Y(16)) / 9), off = (row & 1) * 8;
        let d = u > 0.78 ? 0.78 : 0.42 + 0.1 * hash(x >> 2, row);
        if ((y - Y(16)) % 9 === 0) return 0.02;
        if (((x - X(x0) + off) % 16) === 0) return 0.02;
        return d;
      });
      const cap = part();
      rect(X(x0 - 2), Y(11), X(x0 + 14), Y(16), cap, (x, y, u, v) => v < 0.3 ? 0.05 : 0.6);
      poly([[X(x0 + 1), Y(11)], [X(x0 + 6), Y(5)], [X(x0 + 11), Y(11)]], cap, (x, y) => 0.4 + 0.3 * (x - X(x0 + 1)) / (X(x0 + 11) - X(x0 + 1)));
      rect(X(x0 - 1), Y(58), X(x0 + 13), Y(61), cap, (x, y, u, v) => 0.7);
    }
  }
  function post(t) {
    for (const [off, yy] of [[0, 0], [0.45, 10]]) {
      const u = (t + off) % 1;
      const x = X(14 + u * 40), y = Y(18 + yy + u * 14 + 3 * Math.sin(u * 9));
      if (u > 0.05 && u < 0.95) puff(x, y, 3);
    }
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_gate_mono;
},
function(){
const school_gym_mono = (() => {
  // 体育館
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.25, X = (x) => Math.round((x - 6) * sc + 16), Y = (y) => Math.round((y - 10) * sc + 22);
  function base() {
    const roof = part();
    const cx = X(33.5), cy = Y(31), rx = 27.5 * sc, ry = 21 * sc;
    for (let y = Y(9); y <= cy; y++) for (let x = X(6); x <= X(61); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      let d = 0.62 - 0.35 * (1 - (y - Y(9)) / (cy - Y(9))) + (nx > 0.4 ? 0.25 : 0) - (nx < -0.3 ? 0.1 : 0);
      if (((x - X(6)) % 11) === 0) d = 0.97;
      put(x, y, roof, d);
    }
    const gut = part();
    rect(X(9), Y(27), X(59), Y(30), gut, (x, y, u, v) => v < 0.4 ? 0.06 : 0.6);
    const wall = part();
    rect(X(8), Y(31), X(59), Y(59), wall, (x, y, u, v) => 0.12 + 0.1 * v + 0.04 * Math.sin(y * 1.4));
    rect(X(8), Y(31), X(59), Y(32), wall, 0.9);
    const door = part();
    rect(X(23), Y(44), X(44), Y(47), door, (x, y, u, v) => v < 0.3 ? 0.04 : 0.7);
    rect(X(26), Y(47), X(41), Y(59), door, (x, y, u, v) => 0.5 + 0.1 * v);
    rect(X(33), Y(47), X(34), Y(59), door, 1);
    rect(X(28), Y(49), X(32), Y(55), door, 0.04); rect(X(36), Y(49), X(40), Y(55), door, 0.04);
    const pl = part();
    rect(X(6), Y(59), X(61), Y(62), pl, (x, y, u, v) => v < 0.3 ? 0.05 : 0.72);
  }
  function anim(t) {
    const w = part();
    const pos = -30 + 330 * t;
    for (let i = 0; i < 5; i++) {
      const x0 = 11 + i * 9;
      rect(X(x0), Y(34), X(x0 + 8), Y(41), w, (x, y, u, v) => {
        const dl = x + y - pos;
        const a = Math.abs(dl);
        if (a < 6) return 0;
        if (a < 12) return 0.35;
        return 0.72 - 0.15 * v;
      });
      rect(X(x0) + 8, Y(34), X(x0) + 9, Y(41), w, 1);
      rect(X(x0), Y(37), X(x0 + 8), Y(37) + 1, w, 1);
    }
    rect(X(8), Y(43), X(59), Y(43) + 2, w, 0.9);
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_gym_mono;
},
function(){
const school_pool_mono = (() => {
  // 学校のプール
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const tone = new Float32Array(S * S);
  const idb = new Uint8Array(S * S);
  const nol = new Uint8Array(256);
  const baseTone = new Float32Array(S * S);
  const baseId = new Uint8Array(S * S);
  const thr = new Float32Array(64);
  (function () {
    let sz = 1, cur = [[0]];
    while (sz < 8) {
      const nn = sz * 2, nx = [];
      for (let y = 0; y < nn; y++) { nx.push(new Array(nn)); }
      for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
        const v = cur[y][x] * 4;
        nx[y][x] = v; nx[y][x + sz] = v + 2; nx[y + sz][x] = v + 3; nx[y + sz][x + sz] = v + 1;
      }
      cur = nx; sz = nn;
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) thr[y * 8 + x] = (cur[y][x] + 0.5) / 64;
  })();
  let NID = 0, baseN = 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  function part(soft) { NID++; nol[NID] = soft ? 1 : 0; return NID; }
  function put(x, y, id, v) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    const i = y * S + x;
    idb[i] = id; tone[i] = v;
  }
  function rect(x0, y0, x1, y1, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function rrect(x0, y0, x1, y1, r, id, f) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) > r * r + 0.5) continue;
      put(x, y, id, typeof f === "function" ? f(x, y, (x - x0) / w, (y - y0) / h) : f);
    }
  }
  function ell(cx, cy, rx, ry, id, f) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4);
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, id, typeof f === "function" ? f(x, y, nx, ny) : f);
      }
    }
  }
  function poly(p, id, f) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yy = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          put(x, y, id, typeof f === "function" ? f(x, y) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, w, id, f) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), r = w / 2;
    const ir = Math.ceil(r);
    for (let s = 0; s <= n; s++) {
      const t = s / n, cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let j = -ir; j <= ir; j++) for (let i = -ir; i <= ir; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        put(cx + i, cy + j, id, typeof f === "function" ? f(cx + i, cy + j, t, i / (r || 1)) : f);
      }
    }
  }
  // 円柱の濃淡: u=0..1 の横位置。光は左上
  function cyl(u, lo, hi) {
    const d = Math.abs(u - 0.3) / 0.7;
    return mix(lo, hi, clamp01(d * d * 0.6 + d * 0.5));
  }
  // 球・丸みの濃淡: 法線(nx,ny)。光は左上
  function sph(nx, ny, lo, hi) {
    const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const b = clamp01(-0.5 * nx - 0.55 * ny + 0.7 * z);
    return mix(hi, lo, b);
  }
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x >= S - 2 || y >= S - 2) return;
    px[y * S + x] = c;
  }
  // 白抜きの四方向きらめき（黒縁付き）
  function spark(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE); }
  }
  // 黒縁付きの白い丸（湯気・粒・泡）
  function puff(cx, cy, r) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = x * x + y * y;
      if (d <= (r + 2) * (r + 2)) plot(cx + x, cy + y, d <= r * r ? WHITE : BLACK);
    }
  }
  // 黒縁付きの白い輪
  function ring(cx, cy, r, w) {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d > r + 1.5 || d < r - w - 0.5) continue;
      plot(cx + x, cy + y, d <= r && d >= r - w + 1 ? WHITE : BLACK);
    }
  }
  function finalize() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, id = idb[i];
        if (!id) { px[i] = 0; continue; }
        let ink = tone[i] > thr[(y & 7) * 8 + (x & 7)];
        if (!ink) {
          if (!idb[i - 1] || !idb[i + 1] || !idb[i - S] || !idb[i + S] ||
              !idb[i - 2] || !idb[i + 2] || !idb[i - 2 * S] || !idb[i + 2 * S] ||
              !idb[i - S - 1] || !idb[i - S + 1] || !idb[i + S - 1] || !idb[i + S + 1]) ink = true;
          else if (!nol[id]) {
            const a = idb[i - 1], b = idb[i + 1], c = idb[i - S], d = idb[i + S];
            if ((a < id && !nol[a]) || (b < id && !nol[b]) || (c < id && !nol[c]) || (d < id && !nol[d])) ink = true;
          }
        }
        px[i] = ink ? BLACK : WHITE;
      }
    }
  }
  function anim(t) {}
  function post(t) {}
  const sc = 2.25, X = (x) => Math.round((x - 6) * sc + 16), Y = (y) => Math.round((y - 10) * sc + 20);
  function base() {
    const dk = part();
    poly([[X(12), Y(10)], [X(56), Y(10)], [X(62), Y(55)], [X(6), Y(55)]], dk, (x, y) => {
      let d = 0.22 + 0.06 * Math.sin(x * 0.5);
      if ((y - Y(10)) % 14 === 0 || ((x + (y >> 4) * 7) % 22) === 0) d = 0.7;
      return d;
    });
    const fr = part();
    rect(X(6), Y(55), X(62), Y(61), fr, (x, y, u, v) => v < 0.3 ? 0.05 : 0.65);
    for (let k = 0; k < 7; k++) rect(X(8 + k * 9), Y(56) + 3, X(8 + k * 9), Y(61), fr, 1);
  }
  function anim(t) {
    const ph = t * Math.PI * 2;
    const wa = part();
    poly([[X(16), Y(15)], [X(52), Y(15)], [X(57), Y(51)], [X(11), Y(51)]], wa, (x, y) => {
      const v = (y - Y(15)) / (Y(51) - Y(15));
      const c = Math.sin(x * 0.4 + ph) + Math.sin(y * 0.62 - ph + x * 0.16);
      if (c > 1.35) return 0;
      return 0.3 + v * 0.3 + 0.1 * Math.sin(x * 0.27 + y * 0.3 - ph) + 0.08 * Math.sin(x * 0.15 - y * 0.5 + ph);
    });
    for (let k = 1; k <= 3; k++) {
      const rp = part();
      for (let y = Y(17); y <= Y(50); y += 1) {
        const l = X(16) - (y - Y(15)) * 0.14, r = X(52) + (y - Y(15)) * 0.14;
        const x = Math.round(l + (r - l) * k / 4 + 2 * Math.sin(ph + y * 0.1 + k));
        const dy = Math.round(2 * Math.sin(ph + k * 1.7 + y * 0.05));
        const blk = (Math.floor((y + dy) / 6) & 1) === 0;
        rect(x - 3, y, x + 3, y, rp, blk ? 1 : 0.0);
      }
    }
  }
  base();
  baseTone.set(tone); baseId.set(idb); baseN = NID;
  return function (frame = 0) {
    const t = (((frame % N) + N) % N) / N;
    tone.set(baseTone); idb.set(baseId); NID = baseN;
    anim(t);
    finalize();
    post(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return school_pool_mono;
}
]);
