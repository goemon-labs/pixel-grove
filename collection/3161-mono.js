window.pixelBatch("3161-mono",[
function(){
const school_rooftop_mono = (() => {
  // 学校の屋上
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
  const sc = 2.18, X = (x) => Math.round((x - 5) * sc + 16), Y = (y) => Math.round((y - 5) * sc + 16);
  const mask = new Uint8Array(S * S);
  function base() {
    const x0 = X(5), x1 = X(62), y0 = Y(5), y1 = Y(62), r = 15;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
      const qy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
      if ((x - qx) * (x - qx) + (y - qy) * (y - qy) <= r * r + 1) mask[y * S + x] = 1;
    }
    const sky = part();
    rect(x0, y0, x1, y1, sky, (x, y, u, v) => 0.82 - 0.8 * Math.pow(v, 0.7));
    const bl = part();
    for (const [x, y, w, h] of [[6, 40, 8, 14], [13, 36, 7, 18], [21, 42, 9, 12], [31, 38, 7, 16], [39, 43, 8, 11], [48, 37, 8, 17], [57, 41, 6, 13]]) {
      rect(X(x), Y(y), X(x + w), Y(y + h), bl, (px, py, u, v) => 0.7 + 0.15 * u);
      for (let yy = y + 2; yy < y + h - 1; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 3) {
        if (hash(xx, yy) > 0.4) rect(X(xx), Y(yy), X(xx) + 2, Y(yy) + 3, bl, 0.02);
      }
    }
    const fl = part();
    rect(x0, Y(53), x1, y1, fl, (x, y, u, v) => 0.3 + 0.25 * v + (((x >> 3) + (y >> 3)) & 1 ? 0.06 : 0));
    rect(x0, Y(53), x1, Y(53) + 1, fl, 1);
    rect(x0, Y(58), x1, Y(58), fl, 0.95);
  }
  function anim(t) {
    const cl = part();
    const cloud = (cx, cy, k) => {
      for (const [dx, dy, rx, ry] of [[0, 0, 13, 9], [-11, 5, 9, 7], [12, 5, 10, 7], [-3, -8, 9, 7], [6, -5, 8, 6], [0, 7, 17, 5]]) {
        ell(X(cx + dx * k), Y(cy + dy * k), Math.round(rx * k * sc), Math.round(ry * k * sc), cl, (x, y, nx, ny) => 0.02 + 0.4 * Math.max(0, ny * 0.8 + nx * 0.3));
      }
    };
    for (const [bx, by, kk] of [[0, 28, 1.3], [34, 13, 0.6]]) {
      for (const sh of [-68, 0, 68]) cloud(bx + 68 * t + sh, by, kk);
    }
    const mesh = part(true);
    const sweep = (-20 + 120 * t) * sc;
    for (let k = -12; k < 40; k++) {
      for (const dir of [1, -1]) {
        for (let s = 0; s < 130; s++) {
          const x = X(8) + s, y = dir > 0 ? Y(9) + (k * 13) + s - 60 : Y(9) + (k * 13) - s + 130;
          if (y < Y(9) || y > Y(58) || x > X(59)) continue;
          const dl = x + y * 0.8 - (sweep + X(8));
          const shine = Math.abs(dl) < 9;
          put(x, y, mesh, shine ? 0 : 1); put(x + 1, y, mesh, shine ? 1 : 0);
        }
      }
    }
    const fr = part();
    rect(X(6), Y(6), X(61), Y(9), fr, (x, y, u, v) => v < 0.3 ? 0.05 : 0.6);
    rect(X(6), Y(58), X(61), Y(61), fr, (x, y, u, v) => v < 0.3 ? 0.05 : 0.6);
    for (const x of [7, 33, 59]) rect(X(x) - 3, Y(6), X(x) + 4, Y(61), fr, (px, py, u, v) => u < 0.3 ? 0.06 : 0.62);
    for (let i = 0; i < S * S; i++) if (!mask[i]) idb[i] = 0;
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
return school_rooftop_mono;
},
function(){
const classroom_window_mono = (() => {
  // 教室の窓辺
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
  const sc = 2.28, X = (x) => Math.round((x - 6) * sc + 16), Y = (y) => Math.round((y - 6) * sc + 16);
  function base() {
    const fr = part();
    rrect(X(8), Y(6), X(59), Y(61), 6, fr, (x, y, u, v) => 0.3 + 0.1 * Math.sin(x * 0.4 + 2 * Math.sin(y * 0.07)) + (Math.sin(x * 1.7) > 0.94 ? 0.3 : 0));
    const sky = part();
    rect(X(13), Y(11), X(54), Y(53), sky, (x, y, u, v) => 0.7 * v + 0.15);
    const cl = part();
    for (const [cx, cy, r] of [[24, 24, 5], [30, 22, 6], [37, 25, 5], [31, 27, 5], [46, 38, 4], [50, 37, 3]]) {
      ell(X(cx), Y(cy), Math.round(r * sc), Math.round(r * 0.7 * sc), cl, (x, y, nx, ny) => 0.02 + 0.28 * Math.max(0, ny));
    }
    for (let k = 0; k < 3; k++) line(X(42 + k * 4), Y(13), X(34 + k * 4), Y(21), 2, sky, 0.0);
    const mu = part();
    rect(X(31), Y(11), X(34), Y(53), mu, (x, y, u, v) => u < 0.3 ? 0.1 : 0.55);
    rect(X(13), Y(31), X(54), Y(33), mu, (x, y, u, v) => v < 0.4 ? 0.1 : 0.55);
    const rl = part();
    rect(X(10), Y(8), X(57), Y(10), rl, (x, y, u, v) => v < 0.3 ? 0.05 : 0.7);
    for (let x = 15; x < 54; x += 7) rect(X(x), Y(7), X(x) + 3, Y(11), rl, 0.85);
    const sill = part();
    rect(X(6), Y(55), X(61), Y(61), sill, (x, y, u, v) => v < 0.2 ? 0.02 : 0.28 + 0.4 * v);
  }
  function anim(t) {
    const ph = t * Math.PI * 2;
    const curtain = (side, amp, ph2) => {
      const id = part();
      const x0 = side < 0 ? X(12) : X(55);
      for (let y = Y(10); y <= Y(56); y++) {
        const u = (y - Y(10)) / (Y(56) - Y(10));
        const bulge = amp * sc * Math.sin(Math.PI * Math.pow(u, 0.9)) * (0.35 + 0.65 * u);
        const wid = (4 + 4 * u * (1 - u * 0.3)) * sc + bulge;
        const xa = side < 0 ? x0 : Math.round(x0 - wid), xb = side < 0 ? Math.round(x0 + wid) : x0;
        for (let x = xa; x <= xb; x++) {
          const d = side < 0 ? x - x0 : x0 - x;
          const v = 0.5 + 0.5 * Math.sin(d * 0.5 + 1.8 * Math.sin(ph2 + y * 0.055));
          const edge = (wid - d) / wid;
          let tn = 0.04 + 0.34 * (1 - v);
          if (edge < 0.1) tn = 0.5;
          put(x, y, id, tn);
        }
      }
    };
    curtain(-1, 8 + 3.5 * Math.sin(ph), ph);
    curtain(1, 4.5 + 2 * Math.sin(ph + 2), ph + 2);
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
return classroom_window_mono;
},
function(){
const student_bag_mono = (() => {
  // 学生鞄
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
  const sc = 2.3, X = (x) => Math.round((x - 5) * sc + 14), Y = (y) => Math.round((y - 6) * sc + 14);
  function base() {
    const body = part();
    rrect(X(6), Y(29), X(50), Y(58), 11, body, (x, y, u, v) => {
      let d = 0.8 + 0.1 * v - 0.28 * Math.max(0, 0.4 - u) * 2 * Math.max(0, 0.6 - v) * 1.4;
      if (y < Y(33)) d -= 0.1;
      return d;
    });
    rect(X(10), Y(32), X(46), Y(32) + 1, body, 0.05);
    const pk = part();
    rrect(X(11), Y(40), X(45), Y(54), 6, pk, (x, y, u, v) => 0.62 + 0.15 * v - (u < 0.3 && v < 0.4 ? 0.15 : 0));
    rect(X(13), Y(41), X(40), Y(41) + 1, pk, 0.04);
    rect(X(14), Y(46), X(42), Y(46), pk, 0.02);
    rect(X(27) - 1, Y(45), X(30) + 1, Y(48), pk, 0.02);
    for (let x = X(12); x < X(44); x += 4) rect(x, Y(53), x + 1, Y(53), pk, 0.03);
  }
  function anim(t) {
    const ph = t * Math.PI * 2;
    const handle = (cx, a) => {
      const id = part();
      const px = X(cx), py = Y(30);
      const ccx = Math.round(px - (Y(30) - Y(19)) * Math.sin(a)), ccy = Math.round(py - (Y(30) - Y(19)) * Math.cos(a));
      ell(ccx, ccy, 16, 30, id, (x, y, nx, ny) => 0.4 + 0.2 * Math.abs(nx));
      ell(ccx, ccy + 3, 10, 24, 0, 0);
      return id;
    };
    handle(19, 0.06 * Math.sin(ph));
    handle(38, 0.06 * Math.sin(ph + 0.8));
    const bid = part();
    // 持ち手の根元を本体の上に重ねる
    rrect(X(6), Y(29), X(50), Y(36), 6, bid, (x, y, u, v) => 0.78 - 0.1 * v);
    rect(X(10), Y(32), X(46), Y(32) + 1, bid, 0.05);
    const sw = 0.28 * Math.sin(ph);
    const ox = X(49), oy = Y(38);
    const star = [[49, 44], [51, 48], [55, 48], [52, 51], [53, 55], [49, 52], [45, 55], [46, 51], [43, 48], [47, 48]].map((p) => {
      const dx = (p[0] - 49) * sc, dy = (p[1] - 38) * sc;
      return [Math.round(ox + dx * Math.cos(sw) - dy * Math.sin(sw)), Math.round(oy + dx * Math.sin(sw) + dy * Math.cos(sw))];
    });
    const ch = part();
    line(ox, oy, Math.round(ox - 6 * sc * Math.sin(sw)), Math.round(oy + 6 * sc * Math.cos(sw)), 3, ch, 0.95);
    poly(star, ch, (x, y) => 0.03);
    rect(star[0][0] - 1, star[0][1] + 1, star[0][0] + 1, star[0][1] + 4, ch, 0.5);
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
return student_bag_mono;
},
function(){
const indoor_shoes_mono = (() => {
  // 上履き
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
  const sc = 2.55, TX = (x) => (x - 7) * sc + 14, TY = (y) => (y - 12) * sc + 14;
  function shoe(ox, oy, ang, id) {
    const px = ox + 3, py = oy + 24, ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (x, y) => {
      const dx = x - px, dy = y - py;
      return [Math.round(TX(px + dx * ca - dy * sa)), Math.round(TY(py + dx * sa + dy * ca))];
    };
    const P = (arr) => arr.map((p) => T(ox + p[0], oy + p[1]));
    const E = (cx, cy, rx, ry) => {
      const o = [];
      for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; o.push([ox + cx + rx * Math.cos(a), oy + cy + ry * Math.sin(a)]); }
      return o.map((p) => T(p[0], p[1]));
    };
    const top = TY(oy + 3), bot = TY(oy + 27);
    poly(P([[1, 12], [3, 4], [11, 3], [15, 9], [22, 12], [31, 14], [38, 19], [41, 23], [41, 27], [1, 27]]), id, (x, y) => {
      const v = (y - top) / (bot - top);
      return 0.04 + 0.22 * v * v + (x < TX(ox + 12) ? 0 : 0.03);
    });
    poly(P([[1, 24], [41, 24], [41, 28], [1, 28]]), id, (x, y) => (y - TY(oy + 24)) < 2.5 ? 0.1 : 0.85);
    poly(E(35, 21, 8, 6.5), id, (x, y) => 0.03 + 0.25 * clamp01((y - TY(oy + 17)) / 14));
    poly(P([[16, 8], [23, 11], [23, 25], [17, 25]]), id, (x, y) => 0.68);
    const a = T(ox + 3, oy + 4), b = T(ox + 11, oy + 3), c = T(ox + 15, oy + 9);
    line(a[0], a[1], b[0], b[1], 3, id, 1); line(b[0], b[1], c[0], c[1], 3, id, 1);
    poly(P([[1, 18], [5, 18], [5, 24], [1, 24]]), id, 0.68);
    for (let x = 24; x < 31; x += 2) { const q = T(ox + x, oy + 15 + (x - 24) / 3); put(q[0], q[1], id, 0.95); put(q[0] + 1, q[1], id, 0.95); }
  }
  function base() {
    shoe(17, 12, 0, part());
  }
  function anim(t) {
    const lift = -0.2 * bump(t, 0.15, 0.55);
    shoe(7, 34, lift, part());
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
return indoor_shoes_mono;
},
function(){
const gakuran_uniform_mono = (() => {
  // 学ラン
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
  const sc = 2.35, X = (x) => Math.round((x - 9) * sc + 18), Y = (y) => Math.round((y - 6) * sc + 14);
  function base() {}
  function anim(t) {
    const ph = t * Math.PI * 2;
    const sw = 1.3 * Math.sin(ph), arm = 0.05 * Math.sin(ph + 0.6);
    for (const sd of [-1, 1]) {
      const id = part();
      const px = sd < 0 ? 18 : 50, py = 15;
      const pts = (sd < 0 ? [[18, 15], [13, 19], [10, 31], [9, 55], [16, 57], [18, 44], [21, 29]] : [[50, 15], [55, 19], [58, 31], [59, 55], [52, 57], [50, 44], [47, 29]]).map((p) => {
        const dx = (p[0] - px) * sc, dy = (p[1] - py) * sc, a = sd * arm;
        return [Math.round(X(px) + dx * Math.cos(a) - dy * Math.sin(a)), Math.round(Y(py) + dx * Math.sin(a) + dy * Math.cos(a))];
      });
      poly(pts, id, (x, y) => {
        const d = (sd < 0 ? x - X(9) : X(59) - x) / sc;
        return d < 3 ? 0.68 : d < 6 ? 0.88 : 1;
      });
      const e0 = pts[3], e1 = pts[4];
      line(e0[0] + 1, e0[1] - 6, e1[0] - 1, e1[1] - 8, 2, id, 0.02);
    }
    const body = part();
    poly([[X(18), Y(14)], [X(50), Y(14)], [X(52), Y(36)], [X(54 + sw), Y(60)], [X(14 + sw), Y(60)], [X(16), Y(36)]], body, (x, y) => {
      const d = (x - X(18)) / (X(50) - X(18));
      return d < 0.1 ? 0.62 : d < 0.25 ? 0.86 : 1;
    });
    rect(X(33), Y(16), X(33) + 1, Y(58), body, 0.05);
    for (const sd of [-1, 1]) {
      const px = 33.5 + sd * 11;
      rect(X(px - 4), Y(50), X(px + 4), Y(50), body, 0.03);
    }
    const col = part();
    poly([[X(24), Y(6)], [X(44), Y(6)], [X(47), Y(14)], [X(21), Y(14)]], col, (x, y) => y < Y(8) ? 0.02 : y < Y(10) ? 0.1 : 0.2);
    rect(X(34), Y(9), X(34) + 1, Y(14), col, 1);
    rect(X(22), Y(13), X(46), Y(13) + 1, col, 1);
    for (let k = 0; k < 5; k++) {
      const by = 20 + k * 8;
      const act = bump(t, 0.05 + k * 0.15, 0.3 + k * 0.15) > 0.5;
      const b = part();
      ell(X(33.5), Y(by), 7, 7, b, (x, y, nx, ny) => act ? 0.02 : sph(nx, ny, 0.2, 0.7));
      if (!act) rect(X(33.5) - 3, Y(by) - 3, X(33.5) - 2, Y(by) - 2, b, 0);
    }
  }
  function post(t) {
    for (let k = 0; k < 5; k++) {
      if (bump(t, 0.05 + k * 0.15, 0.3 + k * 0.15) > 0.7) spark(X(33.5) + 14, Y(20 + k * 8) - 7, 4);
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
return gakuran_uniform_mono;
},
function(){
const gym_uniform_mono = (() => {
  // 体操服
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
  const sc = 2.3, X = (x) => Math.round((x - 7) * sc + 16), Y = (y) => Math.round((y - 9) * sc + 22);
  function base() {}
  function anim(t) {
    const ph = t * Math.PI * 2;
    const sw = 1.2 * Math.sin(ph), sw2 = 1.2 * Math.sin(ph + 1.3);
    const shine = (-10 + 90 * t) * sc;
    const white = (x, y) => {
      const dl = x - X(7) + (y - Y(9)) * 0.7 - shine;
      if (Math.abs(dl) < 6) return 0;
      let d = 0.17 + 0.08 * Math.sin(x * 0.3 + 0.8) + 0.06 * Math.sin(y * 0.4 + x * 0.15);
      if (Math.abs(dl) < 14) d -= 0.1;
      return d;
    };
    const sh = part();
    poly([[X(18), Y(40)], [X(50), Y(40)], [X(52 + sw2), Y(58)], [X(37 + sw2), Y(58)], [X(34), Y(49)], [X(31 + sw2), Y(58)], [X(16 + sw2), Y(58)]], sh, (x, y) => {
      const d = Math.abs(x - X(34)) / (17 * sc);
      return d < 0.25 ? 0.82 : d < 0.5 ? 0.7 : d < 0.85 ? 0.84 : 0.95;
    });
    rect(X(18), Y(38), X(50), Y(42), sh, (x, y, u, v) => v < 0.3 ? 0.04 : 0.55);
    rect(X(31), Y(38), X(37), Y(41), sh, 0.02);
    rect(X(33), Y(41), X(34), Y(44), sh, 0.02);
    const shirt = part();
    poly([[X(21), Y(9)], [X(47), Y(9)], [X(52), Y(13)], [X(53), Y(38)], [X(51 + sw), Y(40)], [X(17 + sw), Y(40)], [X(15), Y(38)], [X(16), Y(13)]], shirt, white);
    line(X(26), Y(20), X(25 + sw / 2), Y(36), 2, shirt, 0.55); line(X(42), Y(20), X(43 + sw / 2), Y(36), 2, shirt, 0.55);
    for (const sd of [-1, 1]) {
      const s = part();
      poly(sd < 0 ? [[X(17), Y(11)], [X(10), Y(15)], [X(7), Y(27)], [X(15), Y(28)], [X(18), Y(20)]] : [[X(51), Y(11)], [X(58), Y(15)], [X(61), Y(27)], [X(53), Y(28)], [X(50), Y(20)]], s, white);
      poly(sd < 0 ? [[X(7), Y(24)], [X(15), Y(25)], [X(15), Y(28)], [X(7), Y(27)]] : [[X(61), Y(24)], [X(53), Y(25)], [X(53), Y(28)], [X(61), Y(27)]], s, 1);
      line(sd < 0 ? X(8) : X(60), Y(22), sd < 0 ? X(15) : X(53), Y(23), 2, s, 0.04);
    }
    const nk = part();
    ell(X(34), Y(10), 11 * sc, 5 * sc, nk, 1);
    ell(X(34), Y(11), 8 * sc, 3.4 * sc, nk, (x, y, nx, ny) => 0.3 + 0.3 * ny);
    ell(X(34), Y(10), 8 * sc, 1.8 * sc, nk, 0.02);
    rect(X(18 + sw), Y(38), X(50 + sw), Y(38) + 1, shirt, 0.5);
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
return gym_uniform_mono;
},
function(){
const red_white_cap_mono = (() => {
  // 紅白帽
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
  const sc = 2.5, cx = 78, cy0 = 90;
  function base() {}
  function anim(t) {
    const u = t < 0.1 ? 0 : t > 0.82 ? 1 : (t - 0.1) / 0.72;
    const s = u * u * (3 - 2 * u);
    const sy = Math.cos(s * Math.PI * 2);
    const lift = Math.round(10 * Math.sin(Math.PI * s) * sc * 0.8);
    const cy = cy0 - lift;
    const sgn = sy >= 0 ? 1 : -1, ay = Math.max(0.12, Math.abs(sy)), front = sy >= 0;
    const rx = 22 * sc, ry = 19 * sc, ryA = ry * ay;
    const st = part();
    for (const sd of [-1, 1]) {
      line(Math.round(cx + sd * rx * 0.97), Math.round(cy + sgn * 4), Math.round(cx + sd * rx * 0.8), Math.round(cy + sgn * (8 + 14 * (1 - Math.abs(sy) * 0.3))), 3, st, 0.95);
    }
    const dome = part();
    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 4); y++) {
      for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        const nx = (x - cx) / rx, ny = ((y - cy) * sgn) / ryA;
        if (ny > 0.12 || ny < -1) continue;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        const v = clamp01(-0.5 * nx - 0.45 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - d)));
        put(x, y, dome, front ? mix(0.92, 0.4, v) : mix(0.3, 0.02, v));
      }
    }
    for (const bx of [-0.5, 0.5]) {
      for (let th = 0; th <= 1.571; th += 0.03) {
        const x = Math.round(cx + bx * rx * Math.sin(th)), y = Math.round(cy - sgn * ryA * Math.cos(th));
        put(x, y, dome, front ? 1 : 0.02); put(x + 1, y, dome, front ? 1 : 0.02);
      }
    }
    if (front) ell(cx, Math.round(cy - ryA + 1), 5, Math.max(2, Math.round(3 * ay)), dome, 0.15);
    else ell(cx, cy, Math.round(rx * 0.92), Math.max(3, Math.round(5 * ay)), dome, 0.1);
    const vs = part();
    const vcx = cx + 10, vcy = cy + sgn * 5 * ay * sc, vrx = 21 * sc, vry = (7 * ay + 2) * sc;
    ell(vcx, Math.round(vcy), Math.round(vrx), Math.round(vry), vs, (x, y, nx, ny) => front ? 0.55 + 0.25 * ny - 0.1 * nx : 0.1 + 0.2 * ny);
  }
  function post(t) {
    const u = t < 0.1 ? 0 : t > 0.82 ? 1 : (t - 0.1) / 0.72;
    const s = u * u * (3 - 2 * u);
    const sy = Math.cos(s * Math.PI * 2);
    if (Math.abs(sy) > 0.6) {
      const lift = Math.round(10 * Math.sin(Math.PI * s) * sc * 0.8);
      spark(cx - 30, cy0 - lift - Math.round((sy > 0 ? 32 : -32) * Math.abs(sy)), 4);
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
return red_white_cap_mono;
},
function(){
const school_teacher_mono = (() => {
  // 学校の先生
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
  const sc = 2.15, X = (x) => Math.round((x - 37.5) * sc + 78), Y = (y) => Math.round((y - 5) * sc + 14);
  function base() {}
  function anim(t) {
    const br = Math.round(0.8 * Math.sin(t * Math.PI * 2));
    const tap = bump(t, 0.1, 0.28) + bump(t, 0.34, 0.52), ang = 0.16 * tap;
    const blink = t > 0.72 && t < 0.76;
    const R = (px, py) => {
      const dx = X(px) - X(51), dy = Y(py) - Y(40);
      return [Math.round(X(51) + dx * Math.cos(ang) - dy * Math.sin(ang)), Math.round(Y(40) + dx * Math.sin(ang) + dy * Math.cos(ang))];
    };
    const lg = part();
    rect(X(25), Y(53), X(43), Y(62), lg, (x, y, u, v) => u < 0.45 ? 0.75 : 0.9);
    rect(X(34), Y(55), X(34) + 1, Y(62), lg, 0.03);
    ell(X(29), Y(62), 11, 5, lg, 1); ell(X(39), Y(62), 11, 5, lg, 1);
    const la = part();
    poly([[X(22), Y(33)], [X(17), Y(36)], [X(14), Y(51)], [X(20), Y(53)], [X(24), Y(42)]], la, (x, y) => x < X(17) ? 0.65 : 0.88);
    ell(X(17), Y(54), 7, 7, la, (x, y, nx, ny) => sph(nx, ny, 0.02, 0.3));
    const bd = part();
    rrect(X(21), Y(31), X(47), Y(54 + br), 6, bd, (x, y, u, v) => u < 0.18 ? 0.68 : u < 0.35 ? 0.85 : 0.95);
    const sh = part();
    poly([[X(29), Y(31)], [X(39), Y(31)], [X(34), Y(43)]], sh, 0.03);
    rect(X(33), Y(33), X(35) + 1, Y(41), sh, 0.62);
    line(X(29), Y(32), X(34), Y(43), 2, bd, 0.02); line(X(39), Y(32), X(34), Y(43), 2, bd, 0.02);
    rect(X(34), Y(43), X(34) + 1, Y(53), bd, 0.03);
    ell(X(33), Y(46), 3, 3, bd, 0.02);
    // 指示棒と右腕
    const ra = part();
    poly([[X(46), Y(33)], [X(52), Y(36)], [X(55), Y(46)], [X(50), Y(49)], [X(44), Y(41)]], ra, (x, y) => x < X(49) ? 0.7 : 0.9);
    ell(X(52), Y(45), 7, 7, ra, (x, y, nx, ny) => sph(nx, ny, 0.02, 0.3));
    const st = part();
    const p0 = R(48, 40), p1 = R(61, 23);
    line(p0[0], p0[1], p1[0], p1[1], 4, st, (x, y, tt) => tt < 0.55 ? 0.35 : 0.9);
    const hd = R(52, 40);
    ell(hd[0], hd[1], 6, 6, st, (x, y, nx, ny) => sph(nx, ny, 0.02, 0.3));
    const nk = part();
    rect(X(30), Y(27), X(38), Y(33), nk, (x, y, u, v) => 0.25 + 0.3 * v);
    const hdp = part();
    ell(X(21), Y(22), 5, 7, hdp, 0.12); ell(X(47), Y(22), 5, 7, hdp, 0.2);
    ell(X(34), Y(19), 14 * sc, 13 * sc, hdp, (x, y, nx, ny) => 0.04 + 0.14 * Math.max(0, nx) + 0.05 * Math.max(0, ny));
    const hr = part();
    poly([[X(20), Y(21)], [X(19), Y(14)], [X(24), Y(7)], [X(34), Y(5)], [X(45), Y(7)], [X(49), Y(14)], [X(48), Y(21)], [X(45), Y(15)], [X(38), Y(12)], [X(30), Y(11)], [X(24), Y(14)]], hr, (x, y) => y < Y(9) ? 0.7 : y < Y(13) ? 0.88 : 0.97);
    line(X(26), Y(8), X(36), Y(6), 2, hr, 0.35);
    const fc = part(true);
    ell(X(24), Y(27), 6, 3, fc, 0.3); ell(X(44), Y(27), 6, 3, fc, 0.3);
    for (const ex of [28, 40]) {
      ell(X(ex), Y(22), 11, 10, fc, 1);
      ell(X(ex), Y(22), 8, 7, fc, 0.03);
      if (blink) line(X(ex) - 5, Y(22) + 1, X(ex) + 5, Y(22) + 1, 2, fc, 1);
      else { ell(X(ex), Y(22) + 1, 4, 5, fc, 1); put(X(ex) - 1, Y(22) - 2, fc, 0); put(X(ex), Y(22) - 2, fc, 0); }
    }
    line(X(33) + 3, Y(22), X(35) - 3, Y(22), 2, fc, 1);
    line(X(30), Y(29), X(32), Y(31), 2, fc, 1); line(X(32), Y(31), X(36), Y(31), 2, fc, 1); line(X(36), Y(31), X(38), Y(29), 2, fc, 1);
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
return school_teacher_mono;
},
function(){
const kyushoku_tray_mono = (() => {
  // 給食のトレイ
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
  const sc = 2.25, X = (x) => Math.round((x - 7) * sc + 16), Y = (y) => Math.round((y - 37) * sc + 80);
  function base() {
    const tr = part();
    poly([[X(12), Y(34)], [X(56), Y(34)], [X(61), Y(54)], [X(7), Y(54)]], tr, 0.3);
    rect(X(7), Y(54), X(61), Y(59), tr, (x, y, u, v) => v < 0.25 ? 0.05 : 0.55 + 0.3 * v);
    for (let x = X(9); x < X(60); x += 9) rect(x, Y(55), x, Y(58), tr, 0.9);
    const inn = part();
    poly([[X(16), Y(37)], [X(52), Y(37)], [X(56), Y(51)], [X(12), Y(51)]], inn, (x, y) => 0.18 + 0.2 * (x > X(50) ? 1 : 0) + 0.08 * Math.sin(x * 0.4));
    line(X(16), Y(37), X(52), Y(37), 2, inn, 0.95); line(X(16), Y(37), X(12), Y(51), 2, inn, 0.95);
    rect(X(7), Y(54), X(61), Y(54) + 1, tr, 0.02);
  }
  function anim(t) {
    const milk = part();
    rect(X(47), Y(28), X(58), Y(46), milk, (x, y, u, v) => u < 0.3 ? 0.04 : 0.25);
    poly([[X(47), Y(28)], [X(58), Y(28)], [X(56), Y(22)], [X(49), Y(22)]], milk, 0.12);
    rect(X(50), Y(19), X(55), Y(22), milk, 0.5);
    rect(X(47), Y(34), X(58), Y(41), milk, (x, y, u, v) => 0.65);
    ell(X(52), Y(37), 4, 4, milk, 0.03);
    rect(X(47), Y(28), X(58), Y(28) + 1, milk, 0.95);
    const bread = part();
    ell(X(21), Y(42), 27, 17, bread, (x, y, nx, ny) => sph(nx, ny, 0.35, 0.85));
    line(X(13), Y(41), X(29), Y(38), 3, bread, 0.97);
    for (let k = 0; k < 14; k++) put(X(14) + k * 3, Y(42) - Math.round(k * 0.2) + 2 + (k & 1), bread, 0.03);
    const bw = part();
    for (let y = Y(41); y <= Y(54); y++) for (let x = X(31); x <= X(52); x++) {
      const nx = (x - X(41.5)) / (11 * sc), ny = (y - Y(41)) / (12 * sc);
      if (nx * nx + ny * ny > 1) continue;
      put(x, y, bw, 0.05 + 0.25 * Math.max(0, nx) + 0.04 * ny);
    }
    ell(X(41.5), Y(41), 11 * sc, 4 * sc, bw, 0.3);
    ell(X(41.5), Y(41.5), 9 * sc, 3 * sc, bw, 0.03);
    for (const [x, y] of [[38, 41], [44, 42], [41, 40], [46, 41], [37, 43]]) ell(X(x), Y(y), 3, 2, bw, 0.75);
    const mx = part();
    for (const k of [0, 1, 2]) {
      const u = (t + k / 3) % 1;
      if (u > 0.92) continue;
    }
  }
  function post(t) {
    for (const k of [0, 1, 2]) {
      const u = (t + k / 3) % 1;
      const x = X(38 + k * 4 + 2 * Math.sin(u * 6.28 + k * 2)), y = Y(36 - u * 21);
      const r = u < 0.2 ? 3 : u < 0.85 ? 5 : 3;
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
return kyushoku_tray_mono;
},
function(){
const agepan_bread_mono = (() => {
  // きなこ揚げパン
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
  const sc = 2.25, cx = 78, cy = 82;
  function base() {
    const cr = part();
    for (const [x, y] of [[10, 56], [14, 58], [52, 57], [57, 55], [30, 59]]) {
      ell(cx + (x - 34) * sc, 70 + (y - 34) * sc, 2, 2, cr, 0.95);
    }
  }
  function anim(t) {
    const sq = Math.sin(t * Math.PI * 2);
    const by = Math.round(-3 * (0.5 + 0.5 * sq));
    const rx = (28 + 0.8 * sq) * sc * 0.96, ry = (12.5 - 0.7 * sq) * sc * 1.05;
    const ca = Math.cos(0.32), sa = Math.sin(0.32);
    const bd = part();
    for (let y = 8; y < 140; y++) for (let x = 12; x < 144; x++) {
      const dx = x - cx, dy = y - cy - by;
      const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
      const nx = lx / rx, ny = ly / ry;
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      let v = 0.62 + 0.28 * ny + 0.25 * Math.max(0, nx) * 0.5 - 0.3 * Math.max(0, -0.1 - ny) * 0.5;
      v = 0.5 + 0.35 * ny + 0.12 * nx;
      const h = hash(Math.round(lx * 0.7), Math.round(ly * 0.7));
      if (h < 0.14) v = 0.03; else if (h < 0.2) v = Math.min(1, v + 0.3); else if (h > 0.93) v = Math.min(1, v + 0.4);
      if (Math.abs(ly + 3 * Math.sin(lx * 0.05 + 1) - 0.1 * ry) < 1.6) v = 1;
      else if (Math.abs(ly + 3 * Math.sin(lx * 0.05 + 1) - 0.1 * ry + 3) < 1.2) v = Math.min(v, 0.08);
      if (ny > 0.8) v = Math.min(1, v + 0.2);
      put(x, y, bd, v);
    }
  }
  function post(t) {
    const gs = Math.floor(t * 3) % 3, gp = bump((t * 3) % 1, 0, 1);
    const sp = [[55, 70], [90, 56], [108, 86]][gs];
    const r = Math.round(5 * gp);
    if (r >= 2) spark(sp[0], sp[1] + Math.round(-3 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2))), r);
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
return agepan_bread_mono;
}
]);
