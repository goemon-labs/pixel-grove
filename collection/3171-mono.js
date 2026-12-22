window.pixelBatch("3171-mono",[
function(){
const spork_utensil_mono = (() => {
  // 先割れスプーン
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
  const sc = 2.1, OX = 30, OY = 126;
  function base() {}
  function anim(t) {
    const a = -0.75 - 0.14 * bump(t, 0.12, 0.62);
    const ca = Math.cos(a), sa = Math.sin(a);
    const id = part();
    const tines = [24.4, 28.8, 33.2, 37.6];
    for (let y = 6; y < 140; y++) for (let x = 14; x < 144; x++) {
      const dx = (x - OX) / sc, dy = (y - OY) / sc;
      const lx = 6 + dx * ca + dy * sa, ly = 33 - dx * sa + dy * ca;
      let v = -1;
      if (lx >= 5 && lx <= 36 && Math.abs(ly - 33) <= 2.3 + (lx - 6) / 30 * 1.3) {
        const d = (ly - 33) / 3.8;
        v = d < -0.45 ? 0.05 : d < -0.1 ? 0.2 : d < 0.3 ? 0.4 : d < 0.65 ? 0.6 : 0.8;
      }
      const bx = (lx - 44) / 10.7, by = (ly - 33) / 8.7;
      if (bx * bx + by * by <= 1) {
        v = 0.12 + 0.18 * by;
        const cxn = (lx - 43) / 7.2, cyn = (ly - 33.5) / 5.6, dd = cxn * cxn + cyn * cyn;
        if (dd < 1) v = (cxn + cyn) > 0.15 ? 0.03 : 0.5 + 0.2 * dd;
        else if (dd < 1.25) v = 0.85;
      }
      if (lx >= 49 && lx <= 68) {
        for (let k = 0; k < 4; k++) {
          if (ly >= tines[k] && ly <= tines[k] + 3.2) {
            const w = (lx - 49) / 19;
            if (ly > tines[k] + 3.2 - w * 1.0 || ly < tines[k] + w * 0.3) continue;
            v = (ly - tines[k]) < 1.2 ? 0.06 : 0.35;
          }
        }
      }
      if (v >= 0) put(x, y, id, v);
    }
  }
  function post(t) {
    if (bump(t, 0.3, 0.75) > 0.5) spark(OX + Math.round(60 * sc * Math.cos(-0.82)) - 8, OY + Math.round(60 * sc * Math.sin(-0.82)) - 22, 5);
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
return spork_utensil_mono;
},
function(){
const kyushoku_can_mono = (() => {
  // 給食の食缶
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
  const sc = 2.2, X = (x) => Math.round((x - 6) * sc + 16), Y = (y) => Math.round((y - 5) * sc + 14);
  function base() {
    for (const sx of [-1, 1]) {
      const cx = sx < 0 ? 11 : 57, h = part();
      ell(X(cx), Y(40), 12, 14, h, (x, y, nx, ny) => 0.45 + 0.15 * nx);
      ell(X(cx) - sx, Y(40), 5, 8, 0, 0);
    }
  }
  function anim(t) {
    const sweep = X(10 + 60 * t);
    const bd = part();
    rect(X(14), Y(26), X(54), Y(59), bd, (x, y, u, v) => {
      let d = cyl(u, 0.02, 0.5);
      if (Math.abs(x - sweep) < 4) d = Math.max(0, d - 0.3);
      if (y === Y(40) || y === Y(40) + 1 || y === Y(52) || y === Y(52) + 1) return 1;
      if (y === Y(40) + 2 || y === Y(52) + 2) return 0.03;
      if (v > 0.9) d += 0.3;
      return d;
    });
    rect(X(16), Y(57), X(52), Y(59), bd, 0.8);
    for (const x of [22, 41]) {
      const lt = part();
      rect(X(x), Y(25), X(x + 4), Y(36), lt, (px, py, u, v) => u < 0.4 ? 0.3 : 0.75);
      rect(X(x) + 2, Y(33), X(x + 4) - 2, Y(35), lt, 0.04);
    }
    const lid = part();
    for (let y = Y(12); y <= Y(28); y++) for (let x = X(13); x <= X(55); x++) {
      const nx = (x - X(34)) / (21 * sc), ny = (y - Y(28)) / (14 * sc);
      if (nx * nx + ny * ny > 1) continue;
      let v = 0.2 + 0.28 * (0.45 * nx + 0.5 * (y - Y(14)) / (14 * sc));
      if (Math.abs(x - sweep) < 4) v = Math.max(0, v - 0.2);
      put(x, y, lid, v);
    }
    const lr = part();
    rect(X(13), Y(27), X(55), Y(31), lr, (x, y, u, v) => v < 0.3 ? 0.03 : 0.5 + 0.2 * u);
    rrect(X(30), Y(11), X(38), Y(15), 4, lr, (x, y, u, v) => 0.3 + 0.4 * u);
  }
  function post(t) {
    for (const [a0, b0, x0] of [[0.02, 0.42, 30], [0.5, 0.9, 40]]) {
      const u = (t - a0) / (b0 - a0);
      if (u < 0 || u > 1) continue;
      const y = Y(27 - u * 16), r = 3 + Math.round(u * 4);
      const x = X(x0 + 2 * Math.sin(u * 5));
      puff(x, y, r); puff(x - 8, y + 8, Math.max(2, r - 2));
      if (u > 0.3) puff(x + 9, y + 10, 2);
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
return kyushoku_can_mono;
},
function(){
const soft_men_mono = (() => {
  // ソフト麺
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
  const sc = 2.2, X = (x) => Math.round((x - 7) * sc + 16), Y = (y) => Math.round((y - 38) * sc + 78);
  function lower(cx, cy, rx, ry, id, f) {
    for (let y = Y(cy); y <= Y(cy + ry); y++) for (let x = X(cx - rx); x <= X(cx + rx); x++) {
      const nx = (x - X(cx)) / (rx * sc), ny = (y - Y(cy)) / (ry * sc);
      if (nx * nx + ny * ny > 1) continue;
      put(x, y, id, f(x, y, nx, ny));
    }
  }
  function base() {
    const b1 = part();
    lower(24, 42, 17, 17, b1, (x, y, nx, ny) => {
      if (ny > 0.12 && ny < 0.3) return (Math.floor(x / 4) & 1) ? 0.9 : 0.35;
      return 0.04 + 0.25 * Math.max(0, nx) + 0.2 * ny * ny;
    });
    rect(X(16), Y(59), X(32), Y(62), b1, (x, y, u, v) => v < 0.3 ? 0.03 : 0.7);
    const nd = part();
    for (let y = Y(26); y <= Y(43); y++) for (let x = X(8); x <= X(40); x++) {
      const nx = (x - X(24)) / (14.5 * sc), ny = (y - Y(43)) / (15 * sc);
      if (nx * nx + ny * ny > 1) continue;
      put(x, y, nd, 0.06 + 0.12 * nx - 0.1 * ny);
    }
    for (let k = -4; k <= 4; k++) for (let x = X(10); x <= X(38); x++) {
      const y = Math.round(Y(34 + k * 2.4 + 1.6 * Math.sin((x / sc + k * 4) * 0.55 * 1.0)) + 0.012 * (Math.abs(x - X(24)) / sc) * (Math.abs(x - X(24)) / sc) * sc);
      const i = y * S + x;
      if (idb[i] === nd) { tone[i] = 0.85; if ((x + k) % 3 === 0) tone[i + S] = 0.8; }
    }
    const b2 = part();
    lower(51, 46, 12, 15, b2, (x, y, nx, ny) => {
      if (ny > 0.15 && ny < 0.3) return 0.85;
      return 0.04 + 0.25 * Math.max(0, nx) + 0.2 * ny * ny;
    });
    ell(X(51), Y(46), 12 * sc, Math.round(4.4 * sc), b2, 0.35);
    rect(X(45), Y(60), X(57), Y(62), b2, (x, y, u, v) => v < 0.3 ? 0.03 : 0.7);
    const sa = part();
    ell(X(51), Y(46.3), 10 * sc, Math.round(3.1 * sc), sa, (x, y, nx, ny) => 0.7 + 0.1 * ny);
    for (const [x, y] of [[47, 45], [51, 47], [54, 45], [49, 47], [56, 47], [45, 47], [52, 44], [48, 44]]) {
      ell(X(x), Y(y), 3, 2, sa, hash(x, y) > 0.5 ? 1 : 0.03);
    }
  }
  function anim(t) {
    const sh = bump(t, 0.2, 0.7);
    if (sh > 0.3) for (let k = 0; k < 5; k++) { const x = X(18 + k * 2), y = Y(31 - (k & 1)); rect(x, y, x + 2, y + 1, 1, 0.0); }
  }
  function post(t) {
    for (const [bx, off, by] of [[18, 0, 30], [28, 0.5, 28], [49, 0.25, 42], [55, 0.75, 42]]) {
      const u = (t + off) % 1;
      if (u > 0.92) continue;
      const x = X(bx + 2 * Math.sin(u * 6.28 + off * 5)), y = Y(by - u * 18);
      puff(x, y, u < 0.2 ? 3 : u < 0.8 ? 5 : 3);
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
return soft_men_mono;
},
function(){
const frozen_mikan_mono = (() => {
  // 冷凍みかん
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
  const sc = 2.3, X = (x) => Math.round((x - 34) * sc + 78), Y = (y) => Math.round((y - 33) * sc + 78);
  function base() {
    const b = part();
    ell(X(34), Y(38), Math.round(25 * sc), Math.round(22 * sc), b, (x, y, nx, ny) => {
      const lit = -0.5 * nx - 0.5 * ny;
      const d = nx * nx + ny * ny;
      const dens = 0.1 + 0.38 * Math.max(0, lit + 0.3) + 0.3 * d * d;
      const h = hash(x, y);
      if (h < dens) return 0.02;
      return sph(nx, ny, 0.42, 0.95);
    });
    for (const [x, y] of [[20, 26], [27, 20], [44, 30], [24, 44], [47, 46], [36, 52], [38, 24]]) {
      rect(X(x), Y(y), X(x) + 4, Y(y) + 3, b, 0.0);
      rect(X(x) - 2, Y(y) + 1, X(x) - 1, Y(y) + 1, b, 0.0);
    }
    const st = part();
    ell(X(34), Y(16), 9, 6, st, 0.9);
    poly([[X(36), Y(15)], [X(42), Y(12)], [X(40), Y(17)]], st, 0.55);
  }
  function post(t) {
    for (const [off, bx] of [[0, 14], [0.5, 54]]) {
      const u = (t + off) % 1;
      const y = Y(22 - u * 14), x = X(bx + 2.5 * Math.sin(u * 6.28));
      if (u < 0.92) puff(x, y, u < 0.2 ? 2 : u < 0.8 ? 4 : 2);
    }
    const gs = Math.floor(t * 3) % 3, gp = bump((t * 3) % 1, 0, 1);
    const sp = [[22, 30], [44, 34], [32, 48]][gs];
    const r = Math.round(5 * gp);
    if (r >= 2) spark(X(sp[0]), Y(sp[1]), r);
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
return frozen_mikan_mono;
},
function(){
const chopstick_case_mono = (() => {
  // お箸ケース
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
  const sc = 2.3, X = (x) => Math.round((x - 5) * sc + 15), Y = (y) => Math.round((y - 39) * sc + 78);
  function base() {
    const bk = part();
    rrect(X(12), Y(31), X(54), Y(41), 5, bk, (x, y, u, v) => 0.55 - 0.1 * v);
    rect(X(13), Y(31), X(53), Y(31) + 1, bk, 0.04);
  }
  function anim(t) {
    const open = bump(t, 0.12, 0.7);
    const L = 12 - 7 * open;
    for (const [y0, y1, c0, c1] of [[35, 34, 0.9, 0.35], [39, 38, 0.65, 0.3]]) {
      const ch = part();
      poly([[X(17), Y(y0) - 6], [X(60), Y(y1) - 3], [X(60), Y(y1) + 3], [X(17), Y(y0) + 6]].map((p) => [p[0], p[1]]), ch, (x, y) => (x - X(17)) / (X(60) - X(17)) < 0.28 ? c0 : c1);
    }
    const fr = part();
    rrect(X(12), Y(42), X(54), Y(52), 5, fr, (x, y, u, v) => v < 0.2 ? 0.05 : 0.42 + 0.15 * v);
    rect(X(14), Y(43), X(52), Y(43) + 1, fr, 0.02);
    rect(X(12), Y(49), X(54), Y(49) + 1, fr, 0.9);
    const lid = part();
    rrect(X(L), Y(26), X(L + 36), Y(42), 6, lid, (x, y, u, v) => {
      if (v > 0.55) return 0.62 - 0.1 * v;
      return 0.2 + 0.1 * v;
    });
    rect(X(L + 2), Y(27), X(L + 34), Y(27) + 1, lid, 0.0);
    rect(X(L), Y(35), X(L + 36), Y(35) + 1, lid, 0.95);
    for (let k = 0; k < 4; k++) rect(X(L + 3 + k * 2), Y(30), X(L + 3 + k * 2) + 1, Y(34), lid, 0.9);
  }
  function post(t) {
    if (bump(t, 0.4, 0.9) > 0.5) spark(X(58), Y(25), 5);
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
return chopstick_case_mono;
},
function(){
const skeleton_model_mono = (() => {
  // 人体骨格模型
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

// 静的部分: 支柱・台座・背骨・肋骨・骨盤・脚
put(rect(76, 38, 5, 98), D(4), 1);
tube(78, 134, 40, 140, 3); tube(78, 134, 116, 140, 3); tube(78, 134, 78, 141, 3);
for (const [cx, cy] of [[38, 140], [118, 140], [78, 142]]) { put(ell(cx, cy, 4, 4), 1, 2); fr(cx - 1, cy - 1, 2, 2, 2); }
put(ell(78, 134, 9, 5), D(5), 2);
// 脚
for (const s of [0, 1]) {
  const X = v => s ? 156 - v : v;
  tube(X(68), 100, X(66), 112, 4); tube(X(66), 114, X(66), 125, 3);
  put(ell(X(66), 113, 4, 4), 1, 2);
  put(ell(X(62), 127, 6, 3), 1, 2);
}
// 背骨
for (let y = 36; y <= 82; y += 5) put(rr(73, y, 10, 4, 1), 1, 1);
// 胸郭
put(ell(78, 60, 21, 20), D(11), 2);
for (let i = 0; i < 7; i++) {
  const y0 = 44 + i * 5.5, w = [17, 20, 21, 21, 19, 16, 12][i];
  for (const s of [-1, 1]) {
    const pts = [];
    for (let k = 0; k <= 5; k++) { const u = k / 5; pts.push([78 + s * (3 + (w - 3) * sin(u * PI / 2)), y0 + 7 * u]); }
    pl(pts, 4, 2); pl(pts, 2, 1);
  }
}
tube(78, 41, 58, 44, 2); tube(78, 41, 98, 44, 2);
put(poly([[75, 41], [81, 41], [80, 62], [78, 70], [76, 62]]), 1, 1);
put(rr(72, 39, 12, 5, 1), 1, 1);
// 骨盤
put(ell(64, 90, 12, 8), 1, 2); put(ell(92, 90, 12, 8), 1, 2);
put(poly([[71, 84], [85, 84], [83, 100], [78, 105], [73, 100]]), 1, 2);
put(ell(78, 97, 3, 4), 2, 0);
put(ell(64, 93, 3, 3), 2, 0); put(ell(92, 93, 3, 3), 2, 0);
for (let y = 84; y < 100; y += 3) px(78, y, 2);

return run(f => {
  const ph = 2 * PI * f / 15;
  // 腕
  for (const s of [0, 1]) {
    const a = 0.07 * sin(ph + s * 2.2) * (s ? -1 : 1);
    const X = v => s ? 156 - v : v;
    const sh = [X(55), 46];
    const [E, W] = rotp([[X(51), 70], [X(49), 92]], sh[0], sh[1], a);
    tube(sh[0], sh[1], E[0], E[1], 4);
    tube(E[0], E[1], W[0], W[1], 3);
    put(ell(R(sh[0]), 46, 5, 5), 1, 2);
    put(ell(R(E[0]), R(E[1]), 3.5, 3.5), 1, 2);
    put(ell(R(W[0]), R(W[1]) + 4, 4, 5), 1, 2);
    for (let k = -1; k <= 1; k++) px(W[0] + k * 2, W[1] + 5, 2), px(W[0] + k * 2, W[1] + 6, 2);
  }
  // 頭蓋骨（カタカタ）
  const dx = R(1.4 * sin(ph + 1)), dy = R(sin(ph * 2) * .7);
  put(rr(75 + dx, 36 + dy, 6, 6, 1), 1, 1);
  put(ell(78 + dx, 21 + dy, 12, 12), GR((x, y) => x > 83 + dx ? (x - 83 - dx) * 1.1 : 0), 2);
  put(rr(70 + dx, 30 + dy, 16, 8, 2), 1, 2);
  put(ell(73 + dx, 22 + dy, 3.5, 4), 2, 0); put(ell(83 + dx, 22 + dy, 3.5, 4), 2, 0);
  put(poly([[78 + dx, 26 + dy], [76 + dx, 30 + dy], [80 + dx, 30 + dy]]), 2, 0);
  for (let x = 71; x <= 85; x += 2) { px(x + dx, 34 + dy, 2); px(x + dx, 35 + dy, 2); }
  fr(71 + dx, 33 + dy, 15, 1, 2);
  // 肋骨のつや
  if (f < 42) spark(62 + f * .85, 50 + f * .3, 2);
});

})();
return skeleton_model_mono;
},
function(){
const torso_model_mono = (() => {
  // 人体模型
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

// 静的部分: 台座・体・頭
put(rr(28, 128, 100, 16, 7), D(6), 2);
put(rr(42, 120, 72, 10, 4), 1, 2);
put(rr(70, 34, 16, 14, 3), 1, 2);
put(poly([[46, 46], [62, 40], [94, 40], [110, 46], [128, 58], [128, 74], [116, 80], [112, 124], [44, 124], [40, 80], [28, 74], [28, 58]]), cyl(26, 128, 0, 5), 2);
put(ell(78, 21, 16, 18), cyl(62, 94, 0, 5), 2);
put(rr(46, 50, 64, 66, 11), 1, 2);
put(rr(50, 54, 56, 58, 9), D(14), 0);
return run(f => {
  const u = (f % 30) / 30, b = Math.pow(sin(PI * u), 2), s = 1 + 0.14 * b, dy = -R(2.5 * b);
  put(ell(64, 70 + dy, 9 * s, 15 * s), (x, y) => ((x + y) & 3) < 2 ? 1 : (bay(x, y) < 5 ? 2 : 1), 2);
  put(ell(92, 70 + dy, 9 * s, 15 * s), (x, y) => ((x - y) & 3) < 2 ? 1 : (bay(x, y) < 5 ? 2 : 1), 2);
  put(heartm(78, 74 + dy, s), D(9), 2);
  px(74, 69 + dy, 1); px(75, 68 + dy, 1); px(74, 70 + dy, 1);
  put(ell(90, 94 + dy, 10 * s, 6 * s), D(7), 2);
  put(ell(66, 94 + dy, 8 * s, 6 * s), D(4), 2);
  put(ell(78, 104 + dy, 17 * s, 5 * s), D(10), 2);
  for (let x = 66; x <= 90; x += 6) { px(x, 103 + dy, 1); px(x + 1, 104 + dy, 1); px(x + 2, 105 + dy, 1); }
});

})();
return torso_model_mono;
},
function(){
const lab_tripod_mono = (() => {
  // 実験用三脚と金網
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

put(ringm(78, 90, 40, 12, 4), 2, 0);
ln(48, 96, 24, 144, 8, 2); ln(108, 96, 132, 144, 8, 2); ln(78, 104, 78, 146, 8, 2);
ln(46, 98, 28, 138, 1, 1); ln(106, 98, 128, 138, 1, 1); ln(76, 106, 76, 140, 1, 1);
put(ringm(78, 90, 40, 12, 3), 1, 0);
put(ringm(78, 90, 40, 12, 1), 2, 0);
// 金網
const gz = [[78, 30], [138, 56], [78, 82], [18, 56]];
put(poly([[18, 56], [78, 82], [138, 56], [138, 63], [78, 90], [18, 63]]), D(8), 2);
put(poly(gz), (x, y) => (((x + y) % 5 === 0) || ((x - y + 200) % 5 === 0)) ? 2 : 1, 3);
return run(f => {
  const heat = (1 - cos(2 * PI * f / 60)) / 2;
  put(ell(78, 56, 24, 10), D(heat * 9), 2);
  if (heat > .6) { spark(66, 54, 3); spark(92, 58, 2); }
});

})();
return lab_tripod_mono;
},
function(){
const litmus_paper_mono = (() => {
  // リトマス試験紙
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

// 縦長の試験紙（右へわずかに傾斜）
const sh = y => R((112 - y) * 0.1);
const strip = poly([[64 + 10, 8], [94 + 10, 10], [94, 116], [64, 114]]);
return run(f => {
  const ph = (1 - cos(2 * PI * f / 60)) / 2;
  const top = 116 - ph * 52;
  put(strip, (x, y) => {
    const wob = sin(x * .5) * 1.5;
    const pink = y > top + wob;
    if (pink) return ((x + y) & 1) === 0 && bay(x, y) < 12 ? 2 : (bay(x, y) < 5 ? 2 : 1);
    return bay(x, y) < 2 ? 2 : ((y % 7) === 0 && (x & 1) ? 2 : 1);
  }, 3);
  // 染み上がり境界

  // しずく
  put(poly([[86, 118], [96, 128], [98, 135], [92, 141], [84, 141], [78, 135], [80, 128]]), (x, y) => bay(x, y) < (x < 86 ? 1 : 4) ? 2 : 1, 2);
  px(84, 131, 1); px(84, 133, 1); px(85, 135, 1);
  // 波紋
  const r = 6 + (f % 30) * .3;
  if (f % 30 < 20) put(ringm(88, 139, R(r * 2), R(r * .6), 1), 2, 0);
});

})();
return litmus_paper_mono;
},
function(){
const bulb_circuit_mono = (() => {
  // 豆電球の回路
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

// 配線（赤＝白点線、青＝白実線）
function wire(pts, dash) {
  for (let i = 0; i < pts.length - 1; i++) { ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 7, 2); }
  for (let i = 0; i < pts.length - 1; i++) {
    put(cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.5), dash ? (x, y) => ((x + y) % 4 < 2 ? 1 : 2) : 1, 0);
  }
}
wire([[34, 96], [34, 132], [72, 132], [72, 124]], true);
wire([[54, 98], [54, 106], [64, 106]], false);
// 電池ホルダー
put(rr(60, 88, 84, 42, 7), D(6), 2);
put(rr(66, 94, 68, 30, 7), 1, 2);
put(rr(66, 94, 20, 30, 7), D(12), 2);
put(rr(134, 102, 8, 14, 2), 1, 2);
fr(92, 103, 36, 2, 2); fr(92, 109, 36, 2, 2); fr(92, 115, 36, 2, 2);
// ソケット
put(rr(22, 78, 44, 20, 4), D(10), 2);
put(rr(28, 66, 32, 14, 3), 1, 2);
for (let y = 68; y < 80; y += 3) fr(28, y, 32, 1, 2);
put(rr(32, 94, 8, 6, 1), 1, 1); put(rr(48, 94, 8, 6, 1), 1, 1);
return run(f => {
  const e = smooth(6, 16, f) * (1 - smooth(38, 48, f));
  // 光の筋
  if (e > .15) {
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * 2 * PI + .2, r0 = 30, r1 = 30 + 3 + 5 * (k % 2) * e + 2 * e;
      if (sin(a) > .75) continue;
      ln(44 + r0 * cos(a), 42 + r0 * sin(a), 44 + r1 * cos(a), 42 + r1 * sin(a), 3, 2);
    }
  }
  put(ell(44, 42, 22, 26), e > .5 ? 1 : (x, y) => bay(x, y) < (x > 48 ? 3 : 1) ? 2 : 1, 2);
  // フィラメント
  const T = [[36, 62], [38, 48], [44, 54], [50, 48], [52, 62]];
  pl(T, e > .5 ? 3 : 1, 2);
  if (e > .5) { pl(T, 1, 1); put(ell(44, 46, 4, 4), 1, 1); }
  if (e <= .5) { px(32, 30, 1); px(33, 29, 1); px(33, 31, 1); fr(33, 32, 1, 5, 1); }
});

})();
return bulb_circuit_mono;
}
]);
