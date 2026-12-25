window.pixelBatch("4701-mono",[
function(){
const tarantula_mono = (() => {
  // タランチュラ 1bit 12fps 48コマ
  const S = 156, K = 2.237, OX = 2.8, OY = 1.08, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function leg(h, k, t) {
    layer(() => {
      seg(h[0], h[1], k[0], k[1], 3.3, 2.8, [0, 0.45]);
      seg(k[0], k[1], t[0], t[1], 2.7, 1.5, [0, 0.45]);
      // 膝の帯
      seg(lerp(k[0], h[0], 0.24), lerp(k[1], h[1], 0.24), lerp(k[0], t[0], 0.2), lerp(k[1], t[1], 0.2), 2.8, 2.8, [0.65, 1.3]);
      // 毛
      for (let i = 1; i < 6; i++) {
        const a = i / 6, side = t[0] > 34 ? 1 : -1;
        const x = lerp(k[0], t[0], a), y = lerp(k[1], t[1], a);
        line(x, y, x + side * 3.2, y - 1.6 + Math.sin(f0 * 0.8 + i) * 0.5, 0, 2);
        const u = lerp(h[0], k[0], a), v = lerp(h[1], k[1], a);
        line(u, v, u - side * 0.6, v - 4.2 + Math.sin(f0 * 0.8 + i * 2) * 0.5, 0, 2);
      }
    });
  }
  let f0 = 0;
  function scene(f, ph) {
    f0 = f;
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      const w = i => Math.sin(ph * 2 + i * 2.4 + (s > 0 ? Math.PI : 0));
      leg([X(5), 30], [X(15), 13 + w(0)], [X(24), 22 + w(0) * 2]);
      leg([X(7), 34], [X(19), 25 + w(1)], [X(27), 38 + w(1) * 2]);
      leg([X(7), 39], [X(19), 40 + w(2)], [X(24), 55 + w(2) * 1.6]);
    }
    const br = Math.sin(ph * 2) * 0.6, cy = 23 + br;
    layer(() => {
      ell(34, cy, 13, 13, [0, 0.5]);
      for (let i = 0; i < 44; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 44) * 11.5;
        const x = 34 + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        line(x, y, x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6 - 0.4, i % 4 ? 0 : 1, 1);
      }
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24, q = 14.8 + Math.sin(ph * 5 + i) * 0.5;
        line(34 + Math.cos(a) * 12, cy + Math.sin(a) * 12, 34 + Math.cos(a) * q, cy + Math.sin(a) * q, 0, 2);
      }
      seg(34, 14 + br, 34, 29 + br, 1.3, 2.4, [0.6, 1.2]);
    }, true);
    layer(() => ell(34, 40, 10.5, 9.5, [0.05, 0.75]), true);
    for (const s of [-1, 1]) {
      const lift = Math.max(0, Math.sin(ph) * s);
      leg([34 + s * 7, 44], [34 + s * lerp(13, 17, lift), lerp(50, 42, lift)], [34 + s * lerp(11, 22, lift), lerp(61, 47, lift)]);
      layer(() => {
        seg(34 + s * 4, 47, 34 + s * 4, 52, 3, 2.4, [0.1, 0.8]);
        seg(34 + s * 4, 53, 34 + s * 2, 56, 1.4, 0.7, 0);
      }, true);
    }
    for (const s of [-1, 1]) {
      layer(() => {
        ell(34 + s * 3.2, 42, 2.6, 2.6, 0);
        dot(34 + s * 3.2 - 0.8, 41.2, 1, 2);
      });
      dot(34 + s * 7, 39.5, 1, 2);
      dot(34 + s * 1.6, 37, 1, 2);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return tarantula_mono;
},
function(){
const thunderbird_mono = (() => {
  // 雷鳥の巨霊サンダーバード 1bit 12fps 48コマ
  const S = 156, K = 2.101, OX = 6.57, OY = 10.61, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function bolt(pts) {
    layer(() => path(pts, 1, 4));
  }
  function scene(f, ph) {
    const flap = Math.sin(ph * 2), bob = -flap * 1.5, dy = flap * 7;
    for (const [x, y, r] of [[13, 55, 6], [21, 58, 5], [55, 55, 6], [47, 58, 5]]) {
      const q = r + Math.sin(ph * 2 + x) * 0.8;
      layer(() => ell(x, y, q + 1.5, q * 0.75, [0.1, 0.75]));
    }
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      layer(() => {
        poly([[X(5), 28 + bob], [X(16), 17 + bob + dy * 0.4], [X(31), 8 + dy], [X(29), 18 + dy], [X(32), 22 + dy],
          [X(26), 25 + dy * 0.8], [X(28), 31 + dy * 0.8], [X(21), 31 + dy * 0.6], [X(22), 39 + dy * 0.6], [X(15), 37 + dy * 0.3],
          [X(13), 45 + dy * 0.2], [X(5), 40 + bob]], (lx, ly) => {
          const u = Math.abs(lx - 34), wy = ly - dy * clamp((u - 5) / 24) - bob * clamp(1 - u / 20);
          const edge = 24 - u * 0.5, z = Math.abs((u % 6) - 3);
          if (wy > edge + 3 + z && wy < edge + 7 + z) return 1;
          if (wy > edge + 9 + z && wy < edge + 11 + z) return 0.75;
          if (wy < edge - 3) return u % 5 < 1 ? 0 : 0.55;
          return u % 5 < 1 ? 0 : 0.18;
        });
      });
    }
    layer(() => {
      for (const k of [-1, 0, 1]) {
        const ey = 58 + bob - Math.abs(k) * 2;
        seg(34 + k * 2, 45 + bob, 34 + k * 9, ey, 3, 3.6, [0, 0.55]);
        ell(34 + k * 9, ey - 1, 2.2, 2.2, 1);
      }
    }, true);
    layer(() => {
      ell(34, 36 + bob, 9.5, 12, [0, 0.5]);
      poly([[26, 30 + bob], [42, 30 + bob], [34, 45 + bob]], [0.7, 1.3]);
      poly([[29, 32 + bob], [39, 32 + bob], [34, 40 + bob]], 0);
      poly([[31.5, 33.5 + bob], [36.5, 33.5 + bob], [34, 37.5 + bob]], 1);
    }, true);
    for (const s of [-1, 1]) {
      layer(() => seg(34 + s * 4, 46 + bob, 34 + s * 5, 52 + bob, 2, 1.6, 0.85));
      line(34 + s * 5, 52 + bob, 34 + s * 7, 54.5 + bob, 0, 2);
      line(34 + s * 5, 52 + bob, 34 + s * 3.5, 54.5 + bob, 0, 2);
    }
    layer(() => {
      poly([[29, 14 + bob], [34, 4 + bob], [39, 14 + bob]], [0.6, 1.2]);
      poly([[26, 19 + bob], [24, 9 + bob], [33, 14 + bob]], 0.3);
      poly([[42, 19 + bob], [44, 9 + bob], [35, 14 + bob]], 0.3);
      ell(34, 20 + bob, 9, 8.5, [0.05, 0.65]);
    }, true);
    for (const s of [-1, 1]) {
      layer(() => ell(34 + s * 4, 19 + bob, 2.6, 2, 1));
      dot(34 + s * 3.6, 19.3 + bob, 0, 3);
      line(34 + s * 1.5, 15.5 + bob, 34 + s * 7.5, 17 + bob, 0, 2);
    }
    layer(() => poly([[30, 22 + bob], [38, 22 + bob], [36, 27 + bob], [34, 30.5 + bob], [32, 27 + bob]], [0.7, 1.3]));
    line(34, 24 + bob, 34, 28 + bob, 0, 2);
    const k = f % 12;
    if (k < 6) {
      const side = Math.floor(f / 12) % 2 ? 1 : -1, s = k < 3 ? side : -side;
      const X = v => 34 + s * v;
      bolt([[X(21), 39], [X(27), 44], [X(21), 46], [X(29), 53]]);
      spark(34 - side * 22, 7, 4);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return thunderbird_mono;
},
function(){
const thai_dancer_mono = (() => {
  // タイ古典舞踊家 1bit 12fps 48コマ
  const S = 156, K = 2.127, OX = 5.68, OY = 9.77, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function hand(x, y, s, flip) {
    layer(() => {
      ell(x, y, 2.6, 2.6, [0.6, 1.2]);
      for (let i = 0; i < 3; i++) {
        const mx = x + s * (2.4 + i * 0.6), my = y - 4.5 + i * 2.5 + flip * 1.5;
        seg(x, y - 1 + i, mx, my, 1.1, 1, 1);
        seg(mx, my, mx + s * (2.8 - flip), my - 3 - flip * 1.5, 1, 0.8, 1);
      }
      seg(x, y, x - s, y - 4, 1, 0.8, 1);
    });
  }
  function scene(f, ph) {
    const sw = Math.sin(ph) * 1.5, w = Math.sin(ph * 2);
    layer(() => {
      poly([[27, 42], [41, 42], [47, 58], [50, 61], [18, 61], [21, 58]], (lx, ly) => {
        if (ly > 56.5) return (Math.floor((lx) / 2) % 2) ? 1 : 0;
        if (ly > 55) return 0;
        if (Math.abs(lx - 34) < 3) return Math.abs(lx - 34) > 2 ? 0 : (ly % 4 < 1.3 ? 0 : 1);
        const a = ((lx + ly) % 6 + 6) % 6, b = ((lx - ly) % 6 + 6) % 6;
        if (a < 1 || b < 1) return 0.85;
        return 0.3 - (lx - 34) / 90;
      });
    });
    for (const s of [-1, 1]) layer(() => ell(34 + s * 5, 61.5, 4, 2, [0.6, 1.2]));
    layer(() => {
      poly([[27 + sw, 29], [41 + sw, 29], [39, 43], [29, 43]], [0.1, 0.55]);
      seg(28 + sw, 30, 39, 42, 2, 2, [0.7, 1.2]);
      box(28, 41, 12, 4, (lx) => (Math.floor(lx / 1.5) % 2 ? 1 : 0.4));
      ell(34, 43, 2.2, 2.2, 0);
      dot(33.4, 42.4, 1);
    });
    layer(() => {
      ell(34 + sw, 31, 8.8, 3.8, [0.6, 1.2]);
      for (let i = -3; i <= 3; i++) dot(34 + sw + i * 2.2, 33 - Math.abs(i) * 0.5, 0, 2);
    });
    for (const s of [-1, 1]) {
      const m = w * s;
      const sx = 34 + sw + s * 7, ex = 34 + s * 17, ey = 39 + m * 2;
      const hx = 34 + s * 21, hy = 29 + m * 6;
      layer(() => {
        seg(sx, 31, ex, ey, 2.6, 2.1, [0.55, 1.2]);
        seg(ex, ey, hx, hy + 2, 2.1, 1.6, [0.55, 1.2]);
        seg(lerp(sx, ex, 0.55), lerp(31, ey, 0.55), lerp(sx, ex, 0.72), lerp(31, ey, 0.72), 2.8, 2.8, 0.25);
        seg(lerp(ex, hx, 0.72), lerp(ey, hy + 2, 0.72), lerp(ex, hx, 0.86), lerp(ey, hy + 2, 0.86), 2.4, 2.4, 0.25);
      });
      layer(() => poly([[sx - s, 27], [sx + s * 7, 25.5], [sx + s * 2, 33.5]], [0.5, 1.2]));
      hand(hx, hy, s, m * 0.8);
    }
    const hx = 34 + sw;
    layer(() => seg(hx, 26, hx, 29, 2.4, 2.4, 0.9));
    layer(() => {
      ell(hx, 21, 7.2, 7.4, [0.75, 1.35]);
      for (const s of [-1, 1]) {
        line(hx + s * 1.6, 20.8, hx + s * 4.4, 20.2, 0, 2);
        line(hx + s * 1.4, 18.6, hx + s * 4.6, 17.8, 0, 1);
        dot(hx + s * 2.8, 21.2, 0, 2);
      }
      dot(hx, 23.4, 0.5, 2);
      line(hx - 1.2, 25.4, hx + 1.2, 25.4, 0, 2);
    });
    const gold = (lx) => (Math.floor(lx / 1.4) % 3 === 0 ? 0.45 : 1);
    layer(() => {
      for (const s of [-1, 1]) {
        poly([[hx + s * 6, 17], [hx + s * 10.5, 12], [hx + s * 8.5, 23]], [0.5, 1.2]);
        ell(hx + s * 8, 24.5 + Math.sin(ph * 3) * 0.6, 1.5, 2.2, 0.9);
      }
      ell(hx, 15, 8.5, 3, gold);
    });
    layer(() => ell(hx, 12.3, 6, 2.8, [0.4, 1.3]));
    layer(() => ell(hx, 9.6, 4.2, 2.4, [0.5, 1.3]));
    layer(() => seg(hx, 9, hx, 2.5, 2.3, 0.7, [0.6, 1.3]));
    dot(hx, 15, 0, 3); dot(hx - 4.5, 15, 0, 2); dot(hx + 4.5, 15, 0, 2);
    const sp = [[hx + 2, 4], [12, 18], [56, 18], [54, 52], [hx + 10, 9]][Math.floor(f / 8) % 5];
    spark(sp[0], sp[1], [0, 2, 3, 4, 3, 2, 0, 0][f % 8]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return thai_dancer_mono;
},
function(){
const turban_jewel_mono = (() => {
  // 宝石飾りのターバン 1bit 12fps 48コマ
  const S = 156, K = 2.36, OX = -2.24, OY = 0.48, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sway = Math.sin(ph) * 4;
    layer(() => {
      const at = u => [33 + sway * u * u + u * u * 11, 30 - 25 * u - Math.sin(u * Math.PI)];
      for (let i = 2; i <= 13; i++) {
        const u = i / 13, [x, y] = at(u), wd = Math.sin(u * Math.PI * 0.86) * 8 + 1.5;
        if (i !== 6) seg(x, y + 1, x - wd, y - wd * 0.15 + 2, 1.5, 0.6, i % 2 ? 1 : 0.85);
        if (i !== 9) seg(x, y + 1, x + wd * 0.65, y + wd * 0.55 + 1, 1.5, 0.6, i % 2 ? 0.8 : 0.65);
      }
      path([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => at(i / 11)), 0, 2);
    });
    const cloth = (cx, cy, rx, ry, a, off) => layer(() => ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const s = (((ly - cy) + a * (lx - cx) + off) % 6 + 6) % 6;
      if (s < 1) return 0;
      return clamp(v * 0.55 + 0.12) + (s < 2.3 ? 0.35 : 0);
    }), true);
    cloth(34, 40, 26, 19, 0.45, 0);
    cloth(23, 43, 16, 11, -0.6, 2);
    cloth(45, 43, 16, 11, 0.6, 4);
    layer(() => {
      poly([[9, 47], [20, 50], [34, 52], [48, 50], [59, 47], [57, 56], [46, 60], [34, 61], [22, 60], [11, 56]], (lx, ly) => {
        const s = ((ly + Math.abs(lx - 34) * 0.2) % 5 + 5) % 5;
        if (s < 1) return 0;
        return 0.55 - (lx - 34) / 80 - (ly - 53) / 30 + (s < 2.2 ? 0.35 : 0);
      });
    }, true);
    layer(() => {
      ell(34, 37, 9.5, 11.5, [0.5, 1.3]);
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        dot(34 + Math.cos(a) * 7.6, 37 + Math.sin(a) * 9.6, i % 2 ? 1 : 0, 3);
      }
    });
    layer(() => {
      ell(34, 37, 5.8, 7.8, [0, 0.55]);
      poly([[34, 31], [37.5, 35], [34, 37.5], [30.5, 35]], 0.6);
      ell(32, 33, 1.6, 2, 1);
    }, true);
    for (const s of [-1, 1]) {
      layer(() => ell(34 + s * 12, 45, 2.6, 2.6, [0.5, 1.4]));
      for (let i = 0; i < 4; i++) layer(() => ell(34 + s * (16 + i * 3), 46 - i * 0.7, 1, 1, 1));
    }
    const gl = [0, 2, 3, 4, 5, 4, 3, 2, 0, 0, 0, 0][f % 12];
    const sp = [[31, 32], [46, 44], [38, 42], [21, 44]][Math.floor(f / 12)];
    spark(sp[0], sp[1], gl);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return turban_jewel_mono;
},
function(){
const volvox_mono = (() => {
  // ボルボックス 1bit 12fps 48コマ
  const S = 156, K = 2.392, OX = -3.33, OY = -3.33, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function rot(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c, t = 0.45;
    return [x * Math.cos(t) - p[1] * Math.sin(t), x * Math.sin(t) + p[1] * Math.cos(t), z];
  }
  function scene(f, ph) {
    const cy = 34 + Math.sin(ph) * 2, R = 26;
    layer(() => ell(34, cy, R, R, (lx, ly) => {
      const d = Math.hypot(lx - 34, ly - cy) / R;
      const v = -(lx - 34) / R * 0.4 - (ly - cy) / R * 0.5;
      if (d > 0.91) return v > 0.2 ? 1 : 0.55;
      return 0.93 + v * 0.45;
    }));
    const cells = [];
    for (let i = 0; i < 80; i++) {
      const y = 1 - 2 * (i + 0.5) / 80, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      cells.push(rot([Math.cos(a) * r, y, Math.sin(a) * r], ph));
    }
    for (const p of cells) if (p[2] < 0) dot(34 + p[0] * 23, cy + p[1] * 23, 0, 1);
    const kids = [[0.5, -0.2, 0.3, 8], [-0.5, 0.1, -0.3, 7], [0.05, 0.55, -0.15, 6.5], [-0.15, -0.55, 0.25, 6], [0.1, 0.05, -0.55, 5.5], [-0.25, 0.2, 0.55, 5]]
      .map(k => { const p = rot(k, ph); p.push(k[3]); return p; }).sort((a, b) => a[2] - b[2]);
    for (const k of kids) {
      const x = 34 + k[0] * 23, y = cy + k[1] * 23, r = k[3] * (1 + k[2] * 0.18);
      layer(() => {
        ell(x, y, r, r, [0, k[2] > 0 ? 0.55 : 0.7]);
        for (let i = 0; i < 6; i++) {
          const a = i * 2.4 + ph, q = Math.sqrt((i + 0.5) / 6) * r * 0.68;
          dot(x + Math.cos(a) * q, y + Math.sin(a) * q, i % 2 ? 1 : 0, 2);
        }
      }, true);
    }
    for (const p of cells) {
      if (p[2] < 0.1) continue;
      const x = 34 + p[0] * 23.5, y = cy + p[1] * 23.5;
      layer(() => ell(x, y, 1.1, 1.1, 0));
    }
    for (let i = -5; i <= 5; i++) {
      const a = -2.25 + i * 0.07;
      dot(34 + Math.cos(a) * 22, cy + Math.sin(a) * 22, 1, 3);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return volvox_mono;
},
function(){
const breath_trainer_mono = (() => {
  // 呼吸訓練ボール器 1bit 12fps 48コマ
  const S = 156, K = 2.297, OX = -0.98, OY = 4.32, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const cols = [8, 21, 34];
    cols.forEach((x, i) => {
      layer(() => {
        box(x, 9, 11, 40, (lx) => {
          const u = lx - x;
          return u < 1.4 ? 0.5 : u < 3.2 ? 1 : u > 9.2 ? 0.45 : 0.96;
        });
      });
      layer(() => box(x - 1, 5.5, 13, 5, [0.45, 1.3]));
      for (let y = 16; y <= 40; y += 8) line(x + 8, y, x + 10, y, 0, 2);
      const u = (f - i * 6 + 36) % 48;
      const h = u < 12 ? Math.sin(u / 12 * Math.PI / 2) : u < 26 ? 1 : u < 38 ? 1 - Math.pow((u - 26) / 12, 2) : 0;
      const by = 41.5 - h * 25 + (h === 1 ? Math.sin(f * 1.3 + i) * 0.5 : 0);
      layer(() => {
        ell(x + 5.5, by, 5.2, 5.2, i === 0 ? [0, 0.35] : i === 1 ? [0.45, 1.2] : (lx, ly) => (Math.floor((ly - by + 10) / 1.8) % 2 ? 0.05 : 0.85));
        dot(x + 3.8, by - 2, 1, 3);
      });
    });
    layer(() => {
      box(5, 47, 43, 14, [0.55, 1.4], 2);
      box(9, 51, 35, 6, [0, 0.45]);
      for (let i = 0; i < 6; i++) line(13 + i * 6, 52, 13 + i * 6, 54, 1, 2);
    });
    layer(() => {
      let px = 46, py = 55;
      for (let i = 1; i <= 20; i++) {
        const u = i / 20, v = 1 - u;
        const x = v * v * v * 46 + 3 * v * v * u * 66 + 3 * v * u * u * 48 + u * u * u * 55;
        const y = v * v * v * 55 + 3 * v * v * u * 57 + 3 * v * u * u * 28 + u * u * u * 18;
        seg(px, py, x, y, 2.3, 2.3, i % 2 ? [0.2, 0.9] : [0, 0.45]);
        px = x; py = y;
      }
    }, true);
    layer(() => {
      seg(55, 18, 55, 14, 3.5, 3.5, [0.5, 1.3]);
      seg(55, 12, 61, 9, 3, 2.4, [0.1, 0.8]);
    }, true);
    const b = f % 16;
    if (b < 10) {
      layer(() => ell(62 - b * 0.5, 4 + (b % 3), 1.3, 1.3, 1));
      layer(() => ell(55 - b, 5, 1, 1, 1));
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return breath_trainer_mono;
},
function(){
const blowing_kiss_mono = (() => {
  // 投げキッス 1bit 12fps 48コマ
  const S = 156, K = 2.075, OX = 9.05, OY = 5.06, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function heart(x, y, r) {
    layer(() => {
      const c = (lx, ly) => 0.45 - (lx - x) / r * 0.3 - (ly - y) / r * 0.35;
      ell(x - r * 0.48, y - r * 0.25, r * 0.62, r * 0.6, c);
      ell(x + r * 0.48, y - r * 0.25, r * 0.62, r * 0.6, c);
      poly([[x - r * 1.08, y - r * 0.1], [x + r * 1.08, y - r * 0.1], [x, y + r]], c);
    });
    layer(() => ell(x - r * 0.52, y - r * 0.35, r * 0.2, r * 0.18, 1));
  }
  function scene(f, ph) {
    const m = f % 16, p = m < 8 ? Math.sin(m / 8 * Math.PI) : 0;
    const hw = 20 - p * 4, th = 1 + p * 0.22, cx = 28, cy = 42;
    layer(() => {
      poly([[cx - hw, cy], [cx - hw * 0.6, cy - 8 * th], [cx - hw * 0.25, cy - 11 * th], [cx, cy - 8 * th],
        [cx + hw * 0.25, cy - 11 * th], [cx + hw * 0.6, cy - 8 * th], [cx + hw, cy], [cx, cy + 1]], (lx, ly) => {
        const v = (cy - ly) / (11 * th);
        return v > 0.75 ? 0.85 : v > 0.3 ? 0.62 : 0.4;
      });
      ell(cx, cy + 3, hw * 0.88, 11 * th, (lx, ly) => {
        if (ly < cy) return null;
        return 1.05 - (ly - cy) / (14 * th) - Math.abs(lx - cx + 3) / 55;
      });
    });
    path([[cx - hw + 2, cy], [cx - hw * 0.4, cy + 1], [cx, cy + 1.5 + p], [cx + hw * 0.4, cy + 1], [cx + hw - 2, cy]], 0, 3);
    if (p > 0.5) layer(() => ell(cx, cy + 1.5, 3, 2.2, 0));
    layer(() => seg(cx - 8, cy + 6, cx - 1, cy + 7.2, 1.1, 1.1, 1));
    dot(cx + 3, cy + 7, 1, 2);
    line(cx - hw * 0.45, cy - 6.5 * th, cx - hw * 0.25, cy - 8 * th, 1, 2);
    const tap = p * 2;
    layer(() => {
      ell(13, 62, 10, 5.5, [0.6, 1.3]);
      seg(8, 61, 16 + tap, 53 - tap, 3.8, 3, [0.6, 1.3]);
    });
    layer(() => seg(17, 63, 27 + tap, 54 - tap, 4, 3, [0.6, 1.3]));
    for (const [x, y] of [[16 + tap, 52 - tap], [27 + tap, 53 - tap]]) {
      layer(() => {
        seg(x - 1, y + 2, x + 1, y - 1, 2.2, 1.9, 0.12);
        dot(x, y - 0.8, 1, 2);
      });
    }
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16 + 8) % 48) / 48;
      heart(36 + u * 18 + Math.sin(u * TAU * 1.5) * 4, 36 - u * 27, 3 + Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.6) * 5);
    }
    if (p > 0.6) { spark(9, 27, 3.5); spark(57, 45, 3.5); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return blowing_kiss_mono;
},
function(){
const scratch_lottery_mono = (() => {
  // スクラッチくじ 1bit 12fps 48コマ
  const S = 156, K = 2.237, OX = 11.41, OY = -6.66, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function star(x, y, r, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r;
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
    }
    layer(() => poly(p, c));
  }
  function scene(f, ph) {
    const u = (f + 30) % 48;
    const prog = u < 28 ? u / 28 : u < 44 ? 1 : 0;
    layer(() => box(6, 9, 48, 50, [0.1, 0.55], 3));
    layer(() => box(10, 12.5, 40, 7, 0.95));
    for (let i = 0; i < 5; i++) layer(() => ell(15 + i * 7.5, 16, 1.6, 1.6, 0.2));
    layer(() => box(10, 22, 40, 32, [0.85, 1.4]));
    star(29, 38, 13.5, [0.1, 0.75]);
    star(29, 38, 6, 1);
    const edge = 22 + prog * 36;
    const cut = x => edge + Math.abs(((x * 2) % 10) - 5) * 1.2 - 5;
    layer(() => shape(11, 23, 49, 53, (lx, ly) => {
      if (u < 44 && ly < cut(lx)) return null;
      if (((lx - ly) % 12 + 12) % 12 < 2) return 1;
      return 0.62 - (lx + ly - 68) / 130;
    }));
    if (u < 28) for (let i = 0; i < 6; i++) layer(() => dot(14 + i * 7 + (f % 3), Math.min(56, edge + 3 + ((f * 2 + i * 5) % 7)), i % 2 ? 0 : 0.5, 3));
    const cx = u < 28 ? 30 + Math.sin(u * 1.15) * 14 : 51;
    const cy = u < 28 ? Math.min(50, edge + 1) : u < 44 ? 51 : lerp(51, 22, (u - 44) / 4);
    layer(() => ell(cx, cy, 9, 9, [0.35, 1.3]), true);
    layer(() => ell(cx, cy, 6.3, 6.3, [0.3, 0.8]));
    star(cx, cy, 4.5, 1);
    if (prog === 1) {
      const k = u - 28;
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4, r = 8 + k * 0.85 + (i % 4) * 1.6;
        const x = 29 + Math.cos(a) * r * 1.2, y = 36 + Math.sin(a) * r + k * k * 0.02;
        layer(() => {
          if (i % 3 === 0) ell(x, y, 1.3, 1.3, 1);
          else seg(x - Math.cos(a + k * 0.4) * 1.4, y - Math.sin(a + k * 0.4) * 1.4, x + Math.cos(a + k * 0.4) * 1.4, y + Math.sin(a + k * 0.4) * 1.4, 0.8, 0.8, i % 3 === 1 ? 1 : 0.5);
        });
      }
      spark(17 + (k % 8 < 4 ? 0 : 24), k % 8 < 4 ? 28 : 46, 2 + (k % 4));
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return scratch_lottery_mono;
},
function(){
const vacuum_sealer_mono = (() => {
  // 真空パック機 1bit 12fps 48コマ
  const S = 156, K = 2.208, OX = 2.93, OY = 2.93, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const u = (f + 30) % 48;
    const v = u < 6 ? 0 : u < 26 ? (u - 6) / 20 : u < 42 ? 1 : 1 - (u - 42) / 6;
    const jit = u >= 6 && u < 26 ? (f % 2) * 0.7 : 0;
    const hw = lerp(25, 21, v), bot = lerp(61, 59, v);
    layer(() => poly([[11, 24], [57, 24], [34 + hw, 40], [34 + hw - 1 + jit, bot], [34 - hw + 1 - jit, bot], [34 - hw, 40]], (lx) => {
      const d = lx - 34;
      return d < -hw + 4 ? 1 : d > hw - 4 ? 0.65 : 0.92;
    }));
    const pull = v * 1.5;
    layer(() => {
      seg(22 + pull, 47, 22 + pull, 54, 3, 2.6, [0.5, 1.1]);
      for (const [x, y, r] of [[17, 43, 5], [23, 39, 6], [28, 44, 5]]) layer(() => ell(x + pull, y, r, r, [0, 0.65]), true);
    });
    layer(() => {
      seg(35, 36, 34 - pull, 55, 4.6, 1.2, [0.25, 0.95]);
      for (let i = 0; i < 3; i++) line(32.5 - i * 0.3, 40 + i * 5, 35, 40.6 + i * 5, 0, 2);
      seg(35, 34, 31, 30, 1.5, 1, 0.15);
      seg(35, 34, 38, 30, 1.5, 1, 0.15);
    });
    for (const [x, y] of [[47, 39], [46, 51]]) {
      layer(() => ell(x - pull, y, 7, 6.5, [0.05, 0.75]), true);
      line(x - pull, y - 5.5, x + 2.5 - pull, y - 3.5, 0, 3);
      layer(() => ell(x - 3 - pull, y - 2, 1.2, 1.2, 1));
    }
    line(34 - hw + 2.5, 42, 34 - hw + 3.5, bot - 4, 1, 3);
    if (v > 0.5) {
      for (const [a, b, c, d] of [[14, 33, 19, 37], [54, 33, 49, 36], [13, 55, 18, 52], [55, 57, 50, 54], [30, 57, 32, 52], [40, 45, 42, 41]]) {
        line(a, b, c, d, 0, 2); line(a + 1.2, b, c + 1.2, d, 1, 2);
      }
    }
    if (jit) for (let i = 0; i < 3; i++) layer(() => ell(26 + i * 8, 33 - (f % 4), 1, 1.4, 1));
    layer(() => box(5, 7, 58, 14, [0.55, 1.45], 2));
    layer(() => box(4, 20, 60, 9, [0.45, 1.2], 2));
    layer(() => box(10, 10, 26, 7, 0.08));
    line(9, 26.5, 59, 26.5, 0, 3);
    const on = u >= 6 && u < 42 && (u >= 26 || f % 6 < 3);
    layer(() => {
      ell(44, 13.5, 3, 3, on ? 1 : 0.25);
      if (on) dot(44, 13.5, 0, 2);
    });
    if (on) for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(44 + Math.cos(a) * 4.2, 13.5 + Math.sin(a) * 4.2, 44 + Math.cos(a) * 5.6, 13.5 + Math.sin(a) * 5.6, 0, 2);
    }
    layer(() => ell(55, 13.5, 4, 3.2, [0, 0.7]), true);
    for (let i = 0; i < 5; i++) layer(() => box(12 + i * 4.6, 11.8, 3, 3.4, i / 5 < v ? 1 : 0.35, 0));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return vacuum_sealer_mono;
},
function(){
const office_chair_mono = (() => {
  // キャスター付き事務椅子 1bit 12fps 48コマ
  const S = 156, K = 2.153, OX = 5.63, OY = 1.49, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const a = ph + 0.45, lift = Math.sin(ph) * 3;
    const feet = [];
    for (let i = 0; i < 5; i++) {
      const t = a + i * TAU / 5;
      feet.push([34 + Math.sin(t) * 20, 54 + Math.cos(t) * 5.5]);
    }
    feet.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of feet) {
      layer(() => seg(34, 52, x, y, 2.6, 1.9, [0.35, 1.2]));
      layer(() => ell(x, y + 4, 3.5, 3.5, [0, 0.4]), true);
      dot(x, y + 4, 1, 2);
    }
    layer(() => seg(34, 40 + lift, 34, 52, 2.5, 2.5, [0.3, 1.3]));
    layer(() => seg(34, 48, 34, 53, 3.8, 3.8, [0, 0.45]), true);
    const c = Math.cos(a), s = Math.sin(a);
    const back = () => {
      const x = 34 + s * 13, hw = 6 + Math.abs(c) * 10, y = 7 + lift + (1 - c) * 0.75;
      layer(() => seg(34 + s * 8, 39 + lift, x, y + 20, 2.4, 2.4, 0.15), true);
      layer(() => box(x - hw, y, hw * 2, 24, 0.05, 4), true);
      layer(() => {
        box(x - hw + 2.6, y + 2.6, hw * 2 - 5.2, 18.8, (lx, ly, px, py) => ((px + py) % 5 === 0 || (px - py + 500) % 5 === 0 ? 1 : 0), 2);
        seg(x - hw + 3, y + 15, x + hw - 3, y + 15, 1.3, 1.3, 0.75);
      });
    };
    const arm = side => {
      const t = a + side * Math.PI / 2;
      const x = 34 + Math.sin(t) * 19, z = Math.cos(t) * 4;
      layer(() => seg(34 + Math.sin(t) * 14, 41 + lift + z, x, 33 + lift + z, 1.6, 1.6, [0.3, 1.1]));
      layer(() => seg(x - c * side - 3, 32 + lift + z, x + 3, 32 + lift + z, 2.4, 2.4, [0, 0.4]), true);
    };
    const arms = [-1, 1].sort((p, q) => Math.cos(a + p * Math.PI / 2) - Math.cos(a + q * Math.PI / 2));
    if (c > -0.2) back();
    arm(arms[0]);
    layer(() => ell(34, 40 + lift, 18, 6.5, [0, 0.35]), true);
    layer(() => ell(34, 37.5 + lift, 18, 6, [0.25, 0.9]), true);
    arm(arms[1]);
    if (c <= -0.2) back();
    if (f % 12 < 6) for (const [x, y] of [[9, 30 + lift], [59, 24 - lift]]) {
      layer(() => line(x + 1, y - 2, x - 1, y + 3, 1, 2));
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return office_chair_mono;
}
]);
