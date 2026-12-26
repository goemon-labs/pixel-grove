window.pixelBatch("5551-mono",[
function(){
const hichiriki_mono = (() => {
  // 雅楽の篳篥 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    shape(x, y, x + w, y + h, tone, o);
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  // 折れ線全体を1本の太い帯にする。tone 関数には (道のり, 左右ずれ-1..1, x, y)
  function stroke(pts, r, tone, o) {
    const segs = [];
    let len = 0, a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      a = Math.min(a, x - r); c = Math.max(c, x + r); b = Math.min(b, y - r); d = Math.max(d, y + r);
      if (i) {
        const [px, py] = pts[i - 1], ax = x - px, ay = y - py, l = Math.hypot(ax, ay) || 0.001;
        segs.push([px, py, ax, ay, l, len, Math.min(px, x) - r, Math.max(px, x) + r, Math.min(py, y) - r, Math.max(py, y) + r]);
        len += l;
      }
    }
    shape(a, b, c, d, (lx, ly) => {
      let best = r * r, s = 0, side = 0, hit = false;
      for (let i = 0; i < segs.length; i++) {
        const q = segs[i];
        if (lx < q[6] || lx > q[7] || ly < q[8] || ly > q[9]) continue;
        const qx = lx - q[0], qy = ly - q[1];
        let t = (qx * q[2] + qy * q[3]) / (q[4] * q[4]);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = qx - t * q[2], py = qy - t * q[3], e = px * px + py * py;
        if (e <= best) { best = e; hit = true; s = q[5] + t * q[4]; side = (q[2] * py - q[3] * px) / (q[4] * r); }
      }
      if (!hit) return null;
      return typeof tone === "function" ? tone(s, side, lx, ly) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 輪郭なしの細線（設計座標、太さは px）
  function line(x0, y0, x1, y1, ink, th = 1) {
    const ax = O + K * x0, ay = O + K * y0, bx = O + K * x1, by = O + K * y1;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - (th - 1) / 2), y = Math.round(ay + (by - ay) * k / n - (th - 1) / 2);
      for (let j = 0; j < th; j++) for (let i = 0; i < th; i++) pix(x + i, y + j, ink);
    }
  }
  // 黒縁つきの白い十字の輝き（腕の長さ r px）
  function spark(x, y, r) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y);
    for (let i = -r - 1; i <= r + 1; i++) for (let s = -1; s <= 1; s++) {
      if (Math.abs(i) <= r || !s) { pix(cx + i, cy + s, B); pix(cx + s, cy + i, B); }
    }
    for (let i = -r; i <= r; i++) { pix(cx + i, cy, W); pix(cx, cy + i, W); }
    if (r > 3) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pix(cx + i, cy + j, W);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    // 太い音の波（白い芯に黒縁、遠いほど細い）
    for (let k = 2; k >= 0; k--) {
      const r = 11 + ((f / 2 + k * 6) % 18);
      const w = r < 17 ? 1.25 : r < 23 ? 0.95 : 0.6;
      for (const mid of [-0.25, Math.PI + 0.55]) {
        const pts = [];
        for (let a = -0.62; a <= 0.63; a += 0.062) {
          const rr = r + 1.3 * Math.sin(a * 9 + ph * 4 + k);
          pts.push([Math.max(3.5, Math.min(63, 41 + Math.cos(mid + a) * rr)), Math.max(3.5, 19 + Math.sin(mid + a) * rr * 0.9)]);
        }
        stroke(pts, w, r < 23 ? W : 0.5, { line: 2 });
      }
    }
    xf(0.5, 34, 36);
    const v = [0, 1, 0, -1][Math.floor(f / 2) % 4];
    // 幅広の葦の舌（縦の繊維）
    poly([[30, 29], [38, 29], [38.5, 23], [42 + v, 9], [39, 6], [29, 6], [26 - v, 9], [29.5, 23]], (x, y) => {
      if (y < 9) return W;
      const u = x - 34;
      if (Math.abs(u) < 0.45 && y < 18) return B;
      const fiber = Math.abs((((u + (y - 6) * u * 0.02) % 2.6) + 2.6) % 2.6 - 1.3) < 0.3;
      return u < -3 ? 0.95 : u < 1 ? (fiber ? 0.5 : 0.85) : fiber ? 0.25 : 0.55;
    });
    rect(29, 19, 10.5, 3.2, x => x < 32 ? 0.6 : x < 36 ? 0.3 : 0.1, { line: 1.5 });
    rect(30, 6.6, 8, 0.9, B, { line: 0 });
    // 竹の管
    const round = (x, x0, w) => 1 - Math.abs((x - x0) / w - 0.3) * 1.5;
    rect(28, 28, 12.6, 35, (x, y) => {
      const t = round(x, 28, 12.6);
      return Math.max(0.4, Math.min(1, t * 0.75 + 0.35 + (Math.abs(y - 40.5) < 0.4 ? -0.4 : 0)));
    });
    for (const y of [28, 36, 47, 58]) {
      rect(27, y, 14.6, 4.6, (x, py) => {
        const wrap = (((x * 0.5 + (py - y)) % 1.7) + 1.7) % 1.7 < 0.55;
        const t = round(x, 27, 14.6);
        return wrap ? B : Math.max(0.1, t * 0.55);
      });
      line(34, y, 34, y, B);
    }
    for (const y of [33.6, 43.6, 53.2]) {
      ell(34, y, 1.7, 1.5, B, { line: 1 });
      ell(34, y + 1.9, 1.3, 0.5, W, { line: 0 });
    }
    rect(29.8, 31.8, 0.9, 3.6, W, { line: 0 });
    rect(29.8, 41.6, 0.9, 4.6, W, { line: 0 });
    rect(29.8, 52.4, 0.9, 4.6, W, { line: 0 });
    xf();
    if (f % 24 < 8) spark(15, 52, f % 24 < 4 ? 4 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return hichiriki_mono;
},
function(){
const sheet_glass_mono = (() => {
  // 立てかけた板ガラス 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function rect(x, y, w, h, tone, o) {
    shape(x, y, x + w, y + h, tone, o);
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  // 両端が丸い棒。tone 関数には (x, y, 画面x, 画面y, 進み0..1, 中心からの左右ずれ-1..1)
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof tone === "function" ? tone(lx, ly, x, y, t, (ax * py - ay * px) / (Math.sqrt(L) * r)) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }
  // 輪郭なしの細線（設計座標、太さは px）
  function line(x0, y0, x1, y1, ink, th = 1) {
    const ax = O + K * x0, ay = O + K * y0, bx = O + K * x1, by = O + K * y1;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - (th - 1) / 2), y = Math.round(ay + (by - ay) * k / n - (th - 1) / 2);
      for (let j = 0; j < th; j++) for (let i = 0; i < th; i++) pix(x + i, y + j, ink);
    }
  }
  // 黒縁つきの白い十字の輝き（腕の長さ r px）
  function spark(x, y, r) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y);
    for (let i = -r - 1; i <= r + 1; i++) for (let s = -1; s <= 1; s++) {
      if (Math.abs(i) <= r || !s) { pix(cx + i, cy + s, B); pix(cx + s, cy + i, B); }
    }
    for (let i = -r; i <= r; i++) { pix(cx + i, cy, W); pix(cx, cy + i, W); }
    if (r > 3) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pix(cx + i, cy + j, W);
  }

  function scene(f) {
    const wood = (lo, hi) => (x, y) => {
      const g = Math.sin(y * 2.1 + Math.sin(x * 0.28) * 2.2);
      return g > 0.82 ? lo * 0.4 : g < -0.9 ? Math.min(1, hi + 0.2) : hi;
    };
    // 後ろの支柱
    rect(56, 26, 5.5, 30, x => x < 58.5 ? 0.45 : 0.2);
    rect(55, 23.5, 7.5, 4, 0.7);
    const panes = [[13, 0.42], [6.5, 0.6], [0, 0.82]];
    panes.forEach(([o, base], i) => {
      const lift = o * 0.5;
      const bx = 8.5 + o, by = 55 - lift, tx = 15.5 + o, ty = 13 - lift;
      const t = (f + 40 - i * 8) % 48;
      poly([[bx, by], [bx + 30, by], [tx + 30, ty], [tx, ty]], (x, y) => {
        const w = x + y * 0.8 - (bx + ty * 0.8);
        const s = t * 2.6 - 8;
        if (Math.abs(w - s) < 3) return W;
        if (Math.abs(Math.abs(w - s) - 3.6) < 0.55) return 0.12;
        if (Math.abs(w - s - 8) < 1.1) return W;
        return y < ty + 16 ? Math.min(0.94, base + 0.14) : base;
      });
      // 小口の厚み
      seg(tx + 30, ty, bx + 30, by, 1.25, 1.25, 0.15, { line: 1.5 });
      line(tx + 30.4, ty + 1, bx + 30.4, by - 1, W);
      seg(tx, ty, tx + 30, ty, 1.0, 1.0, W, { line: 1.5 });
      seg(tx, ty, bx, by, 1.1, 1.1, 0.3, { line: 1.5 });
      line(tx + 2.4, ty + 3, bx + 2.8, by - 8, W, 2);
      line(tx + 4.8, ty + 3, tx + 3.6, ty + 10, W);
    });
    // 木枠の台
    rect(5, 54, 50.5, 8, (x, y, px, py) => y < 56 ? 0.92 : y < 56.6 ? B : wood(0.5, y < 59.6 ? 0.55 : 0.3)(x, y));
    poly([[55.5, 54], [62.5, 48], [62.5, 55], [55.5, 62]], wood(0.3, 0.2));
    for (const x of [13, 25, 37, 47]) {
      rect(x, 57.6, 4, 1.2, B, { line: 0 });
    }
    dot(9, 59, 2, B); dot(9, 59, 0.5, W);
    dot(52, 59, 2, B); dot(52, 59, 0.5, W);
    for (const x of [5, 49.5]) {
      rect(x, 46, 5, 10, wood(0.4, x < 20 ? 0.75 : 0.6));
      rect(x - 1, 43, 7, 3.6, 0.9);
    }
    if (f % 16 < 6) spark(51, 13, f % 16 < 3 ? 5 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return sheet_glass_mono;
},
function(){
const jeepney_mono = (() => {
  // 色鮮やかなジープニー 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    shape(x, y, x + w, y + h, tone, o);
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  // 両端が丸い棒。tone 関数には (x, y, 画面x, 画面y, 進み0..1, 中心からの左右ずれ-1..1)
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof tone === "function" ? tone(lx, ly, x, y, t, (ax * py - ay * px) / (Math.sqrt(L) * r)) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }
  // 輪郭なしの細線（設計座標、太さは px）
  function line(x0, y0, x1, y1, ink, th = 1) {
    const ax = O + K * x0, ay = O + K * y0, bx = O + K * x1, by = O + K * y1;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - (th - 1) / 2), y = Math.round(ay + (by - ay) * k / n - (th - 1) / 2);
      for (let j = 0; j < th; j++) for (let i = 0; i < th; i++) pix(x + i, y + j, ink);
    }
  }
  // 湯気や煙のかたまり
  function puff(x, y, r, tone = [0.7, 1.2]) {
    ell(x, y, r, r, tone, { line: 1.5 });
  }

  function scene(f) {
    const b = f % 8 < 4 ? 0 : 0.5;
    // 排気
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      puff(8.5 - p * 3, 49 - p * 15, 1.6 + p * 1.9, [0.45, 1]);
    }
    // 旗
    const fw = f % 12 < 6 ? 0 : 1;
    seg(52, 33 + b, 52, 11 + b, 0.5, 0.5, W, { line: 1.5 });
    poly([[52.5, 11 + b], [61, 13 + b + fw], [52.5, 18 + b]], (x, y) => y < 14 + b ? B : 0.55);
    // 屋根の上の丸飾り
    for (let i = 0; i < 4; i++) ell(14 + i * 9, 13 + b, 2.6, 2.6, [[0.05, 0.6], [0.6, 1.2], [0.25, 0.9], [0.5, 1.1]][i]);
    // 客室（銀の車体）
    rect(8, 20 + b, 38, 27, (x, y) => y < 34 + b ? 0.82 : y < 35.5 + b ? W : y < 45 + b ? 0.7 : 0.4);
    for (let i = 0; i < 4; i++) {
      const x = 10.6 + i * 8.6;
      rect(x, 23.5 + b, 6.8, 10, (px, py) => {
        const d = px - x + (py - b - 23.5);
        return (d > 6 && d < 8.2) || (d > 9.4 && d < 10.4) ? W : py < 25 + b ? B : 0.12;
      });
    }
    // 虹色の帯（模様で表現）
    rect(8, 35.8 + b, 38, 2.2, B, { line: 0 });
    rect(8, 38 + b, 38, 2.2, (x, y) => Math.floor(x + y) % 3 === 0 ? B : W, { line: 0 });
    rect(8, 40.2 + b, 38, 2.2, 0.5, { line: 0 });
    rect(8, 42.4 + b, 38, 2.2, x => Math.floor(x / 1.4) % 2 ? B : W, { line: 0 });
    rect(8, 44.6 + b, 38, 0.7, B, { line: 0 });
    // 屋根
    poly([[6, 21 + b], [9, 15 + b], [44, 15 + b], [49, 21 + b]], (x, y) => y < 17 + b ? W : y < 19 + b ? 0.85 : 0.65);
    rect(6, 20.6 + b, 44, 2.6, x => [B, W, 0.5, 0.2, 0.85, 0.35][Math.floor(x / 3) % 6]);
    // 前の鼻先
    poly([[45, 30 + b], [58, 32 + b], [61, 36 + b], [62, 47 + b], [45, 47 + b]], (x, y) => y < 34 + b ? W : y < 40 + b ? 0.82 : 0.5);
    rect(45.5, 37.5 + b, 11, 1.8, B, { line: 0 });
    rect(45.5, 41 + b, 11, 1.8, 0.3, { line: 0 });
    for (let y = 36; y < 45; y += 2) rect(58, y + b, 3.8, 0.9, B, { line: 0 });
    ell(58.2, 34.6 + b, 2.3, 2.3, W);
    dot(58.2, 34.6 + b, 1.2, B);
    rect(57.5, 45 + b, 5.5, 4, 0.75);
    rect(44.5, 23 + b, 2.6, 10, 0.3, { line: 1.5 });
    // 鼻先の銀の馬
    seg(52, 29.6 + b, 55.6, 29.6 + b, 1.4, 1.4, W);
    seg(55, 29.6 + b, 57, 26 + b, 1, 1, W);
    seg(57, 26 + b, 58.6, 26.6 + b, 0.7, 0.6, W);
    // 房飾り
    for (let i = 0; i < 9; i++) {
      const x = 9 + i * 4.5, s = Math.sin(f * Math.PI / 8 + i) * 1.1;
      seg(x, 23 + b, x + s, 26.8 + b, 0.45, 0.8, i % 2 ? W : 0.35, { line: 1.5 });
    }
    // 車輪
    for (const cx of [18, 51]) {
      ell(cx, 50, 8.2, 8.2, B, { line: 1.5 });
      ell(cx, 50, 6.6, 6.6, (x, y) => x + y < cx + 46 ? 0.4 : 0.15, { line: 0 });
      ell(cx, 50, 4.6, 4.6, [0.6, 1.2], { line: 1.5 });
      for (let k = 0; k < 4; k++) {
        const a = f * Math.PI / 8 + k * Math.PI / 2;
        line(cx, 50, cx + Math.cos(a) * 3.8, 50 + Math.sin(a) * 3.8, B, 2);
      }
      ell(cx, 50, 1.4, 1.4, W, { line: 1.5 });
    }
    // 路面
    rect(8, 60.2, 53, 1.6, x => (((x + f) % 12) + 12) % 12 < 6 ? W : 0.3, { line: 1.5 });
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return jeepney_mono;
},
function(){
const longhouse_mono = (() => {
  // 北の大きな長屋住居 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    shape(x, y, x + w, y + h, tone, o);
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  // 両端が丸い棒。tone 関数には (x, y, 画面x, 画面y, 進み0..1, 中心からの左右ずれ-1..1)
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof tone === "function" ? tone(lx, ly, x, y, t, (ax * py - ay * px) / (Math.sqrt(L) * r)) : tone;
    }, o);
  }
  // 湯気や煙のかたまり
  function puff(x, y, r, tone = [0.7, 1.2]) {
    ell(x, y, r, r, tone, { line: 1.5 });
  }

  function scene(f) {
    // 地面
    ell(34, 57, 30, 5.4, (x, y, px, py) => (px * 3 + py * 7) % 17 < 2 ? W : y < 56 ? 0.55 : 0.3);
    // 板壁
    rect(9, 36, 50, 21, (x, y) => {
      const u = (x - 9) % 5;
      if (y > 53.6) return y < 54.3 ? B : (x % 7) < 0.6 ? B : 0.75;
      if (u < 0.7) return B;
      if (u < 1.7) return 0.8;
      return y < 41 ? 0.18 : (Math.abs(((y + x * 0.2) % 9) - 4) < 0.35 ? 0.15 : 0.45);
    });
    rect(9, 40.4, 50, 1.6, B, { line: 0 });
    const lit = f % 12 < 6;
    for (const x of [13.6, 49.6]) {
      rect(x, 44.5, 5.6, 6, lit ? W : 0.75);
      rect(x + 2.4, 44.5, 0.9, 6, B, { line: 0 });
      rect(x, 47, 5.6, 0.9, B, { line: 0 });
    }
    // 戸口と炉明かり
    ell(34, 45, 8.4, 7.4, 0.7);
    rect(25.8, 45, 16.4, 12, 0.7);
    ell(34, 46, 5.8, 5.2, B, { line: 0 });
    rect(28.2, 46, 11.6, 11, B, { line: 0 });
    const fl = [0, 1, 2, 1, 0, 2][Math.floor(f / 3) % 6];
    ell(34, 53.6, 5, 4.4 + fl * 0.7, (x, y) => Math.hypot(x - 34, y - 55) < 4 ? 0.75 : 0.35, { line: 0, clip: true });
    poly([[31, 55.5], [32.4, 51 - fl], [33.6, 53], [35, 49 - fl * 0.6], [36, 53], [37.4, 51.6], [37.6, 55.5]], W, { line: 1 });
    rect(30, 55.8, 9, 1.4, B, { line: 0 });
    // 舟を伏せた形の茅屋根
    const top = x => 14 + 12 * Math.pow((x - 34) / 29, 2);
    const bot = x => 36 + 6 * Math.pow((x - 34) / 29, 2);
    shape(5, 14, 63, 42, (x, y) => {
      const t = top(x), b = bot(x);
      if (y < t || y > b) return null;
      if (y < t + 1.8) return W;
      const d = y - t, v = d / (b - t);
      const straw = ((x * 1.3 + d * 0.22 + Math.floor(d / 4.6) * 1.7) % 2.6 + 2.6) % 2.6;
      if (y > b - 2.4) return straw < 1.1 ? B : 0.55;
      if (d % 4.6 > 3.8) return B;
      if (d % 4.6 < 0.9) return 0.92;
      const base = x < 38 ? 0.72 - v * 0.25 : 0.48 - v * 0.25;
      return straw < 0.6 ? base - 0.35 : base;
    });
    for (let x = 10; x < 60; x += 6) seg(x - 1, top(x) - 1, x + 2, top(x) + 2.2, 0.6, 0.6, 0.3, { line: 1.5 });
    // 両端の組み木
    for (const [x0, y0, x1, y1, t] of [[5, 25, 14, 34, 0.7], [14, 23, 6, 32, 0.9], [63, 25, 54, 34, 0.4], [54, 23, 62, 32, 0.7]]) {
      seg(x0, y0, x1, y1, 1.15, 1.15, t);
    }
    // 煙出しと煙
    rect(39, 12.6, 9, 4.4, 0.35);
    rect(41, 13.8, 5, 2.2, B, { line: 0 });
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      puff(43 + p * 10 + Math.sin(p * 7) * 2, 11.4 - p * 6, 1.7 + Math.sin(p * Math.PI) * 2.3, p < 0.5 ? [0.75, 1.2] : [0.45, 1]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return longhouse_mono;
},
function(){
const split_bill_mono = (() => {
  // 割り勘の計算 1bit 12fps 60コマ
  const N = 60;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    shape(x, y, x + w, y + h, tone, o);
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  // 両端が丸い棒。tone 関数には (x, y, 画面x, 画面y, 進み0..1, 中心からの左右ずれ-1..1)
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof tone === "function" ? tone(lx, ly, x, y, t, (ax * py - ay * px) / (Math.sqrt(L) * r)) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }
  // 輪郭なしの細線（設計座標、太さは px）
  function line(x0, y0, x1, y1, ink, th = 1) {
    const ax = O + K * x0, ay = O + K * y0, bx = O + K * x1, by = O + K * y1;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - (th - 1) / 2), y = Math.round(ay + (by - ay) * k / n - (th - 1) / 2);
      for (let j = 0; j < th; j++) for (let i = 0; i < th; i++) pix(x + i, y + j, ink);
    }
  }

  function scene(fr) {
    const t = (fr + 27) % 60;
    const split = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 56 ? 1 : (60 - t) / 4;
    const gap = split * 4;
    // 明細（3枚に分かれる）
    for (let i = 0; i < 3; i++) {
      const x0 = 22 + i * 8 + (i - 1) * gap;
      const o = { line: gap > 0.5 ? 2 : 0 };
      if (!o.line) rect(x0 - 0.2, 5, 8.4, 21, W);
      else rect(x0, 5, 8, 21, x => x > x0 + 6.2 ? 0.7 : W, o);
      poly([[x0, 25.6], [x0 + 2, 29], [x0 + 4, 25.8], [x0 + 6, 29], [x0 + 8, 25.6]], W, o);
      rect(x0 + 1, 8, 6, 2, B, { line: 0 });
      rect(x0 + 1, 13, i === 2 ? 4 : 6, 1, B, { line: 0 });
      rect(x0 + 1, 16.2, i === 0 ? 4 : 5, 1, B, { line: 0 });
      rect(x0 + 1, 19.4, 6, 1, B, { line: 0 });
      rect(x0 + 2, 22, 4.4, 2.4, [0.75, 0.45, 0.2][i], { line: 1 });
    }
    if (gap <= 0.5) {
      line(22, 4.4, 46, 4.4, B, 2); line(21.4, 5, 21.4, 25.6, B, 2); line(46.6, 5, 46.6, 25.6, B, 2);
      for (let y = 6; y < 26; y += 2.4) { line(30, y, 30, y + 0.8, 0.4); line(38, y, 38, y + 0.8, 0.4); }
    }
    const paid = i => t >= 38 + i * 5 && t < 58;
    // 三つの丸い人型（模様違いの服）
    const cloth = [
      (x, y) => Math.floor(y / 1.7) % 2 ? 0.25 : 0.9,
      () => 0.45,
      (x, y) => (Math.floor(x / 1.8) + Math.floor(y / 1.8)) % 2 ? B : 0.7
    ];
    for (let i = 0; i < 3; i++) {
      const cx = 13 + i * 21;
      const hop = paid(i) && t < 42 + i * 5 ? -2 : 0;
      ell(cx, 62 + hop, 8.6, 9, (x, y) => y > 64.6 ? null : cloth[i](x, y));
      ell(cx, 49 + hop, 7.2, 6.8, [0.75, 1.25]);
      ell(cx, 44 + hop, 6, 2.8, i === 0 ? B : i === 1 ? 0.35 : 0.7);
      for (const s of [-1, 1]) {
        const ex = cx + s * 3;
        if (paid(i)) {
          line(ex - 1.3, 49.8 + hop, ex, 48.6 + hop, B, 2);
          line(ex, 48.6 + hop, ex + 1.3, 49.8 + hop, B, 2);
        } else dot(ex, 49.4 + hop, 1.8, B);
        dot(cx + s * 5.2, 52 + hop, 1.6, 0.35);
      }
      line(cx - 1, 53 + hop, cx, 53.8 + hop, B, 2);
      line(cx, 53.8 + hop, cx + 1, 53 + hop, B, 2);
    }
    // 硬貨が均等に飛ぶ
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 2; k++) {
        const u = (t - 18 - k * 7) / 13;
        if (u < 0 || u > 1) continue;
        const sx = 26 + i * 8 + (i - 1) * gap, ex = 13 + i * 21;
        const x = sx + (ex - sx) * u, y = 28 + 15 * u - 6 * Math.sin(u * Math.PI);
        const w = [4.2, 3.4, 2.2, 3.4][(t + k) % 4];
        ell(x, y, w, 4.1, [0.45, 1.15]);
        if (w > 2.5) {
          ell(x, y, w * 0.6, 2.6, 0.85, { line: 1 });
          rect(x - 0.45, y - 1.5, 0.9, 3, B, { line: 0 });
        }
      }
    }
    // 緑の印（黒丸に白チェック）
    for (let i = 0; i < 3; i++) {
      if (!paid(i)) continue;
      const cx = 19.4 + i * 21, cy = 37;
      ell(cx, cy, 5.6, 5.6, B, { line: 2, ink: W });
      seg(cx - 3, cy, cx - 1, cy + 2.2, 0.85, 0.85, W, { line: 0 });
      seg(cx - 1, cy + 2.2, cx + 3, cy - 2.2, 0.85, 0.85, W, { line: 0 });
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return split_bill_mono;
},
function(){
const soap_foam_net_mono = (() => {
  // 石けんの泡立てネット 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  // 両端が丸い棒。tone 関数には (x, y, 画面x, 画面y, 進み0..1, 中心からの左右ずれ-1..1)
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof tone === "function" ? tone(lx, ly, x, y, t, (ax * py - ay * px) / (Math.sqrt(L) * r)) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }

  let layers = null;
  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const rub = 5 * Math.sin(ph * 3);
    const net = front => {
      const cx = 34, cy = 45, rx = 28, ry = 15;
      shape(cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry + 4, (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        const rim = 1.02 + 0.09 * Math.abs(Math.sin(a * 7));
        if (d > rim || d < 0.56) return null;
        if (front ? y < cy : y >= cy) return null;
        const thread = ((x + y) % 3.8 + 3.8) % 3.8 < 0.95 || ((x - y) % 3.8 + 3.8) % 3.8 < 0.95;
        const lit = nx * -0.5 + ny * -0.6 + (d > 0.8 ? 0.2 : -0.2);
        if (d > rim - 0.07) return 0.85;
        if (thread) return lit > 0.1 ? W : 0.75;
        return lit > 0.3 ? 0.3 : B;
      });
    };
    // 網は動かないので最初の1回だけ描いて使い回す
    if (!layers) {
      const snap = draw => {
        buf.fill(E);
        draw();
        const a = [];
        for (let i = 0; i < S * S; i++) if (buf[i] !== E) a.push(i, buf[i]);
        return a;
      };
      layers = [snap(() => {
        net(false);
        ell(34, 45, 17, 8, (x, y) => ((x + y) % 3.8 + 3.8) % 3.8 < 0.7 ? 0.5 : B, { line: 0 });
      }), snap(() => net(true))];
      buf.fill(E);
    }
    const blit = a => { for (let k = 0; k < a.length; k += 2) buf[a[k]] = a[k + 1]; };
    blit(layers[0]);
    // こすれる石けん
    xf(-0.12 + rub * 0.012, 34, 40, rub, 0);
    ell(34, 41, 12, 7, [0.35, 1.1]);
    ell(34, 39, 8, 3.6, 0.8, { line: 1.5 });
    seg(29, 38.8, 34, 37.6, 0.6, 0.6, W, { line: 0 });
    xf();
    blit(layers[1]);
    // 育つ泡
    const grow = 0.72 + 0.3 * (0.5 - 0.5 * Math.cos(ph));
    const foam = [[34, 22, 9], [20, 31, 7.5], [48, 30, 8], [27, 18, 6], [42, 17, 6.5], [15, 40, 5],
      [53, 40, 5.5], [23, 51, 4.5], [45, 52, 5], [34, 12, 4.5]];
    foam.forEach(([x, y, r], i) => {
      const rr = r * (grow + 0.05 * Math.sin(ph * 2 + i * 2));
      const yy = y + (1 - grow) * (36 - y) * 0.6;
      ell(x, yy, rr, rr * 0.9, [0.55, 1.45], { line: 1.5 });
      ell(x - rr * 0.4, yy - rr * 0.4, rr * 0.2, rr * 0.16, W, { line: 0 });
      if (rr > 4) ell(x + rr * 0.28, yy + rr * 0.22, rr * 0.24, rr * 0.2, 0.95, { line: 1, ink: 0.3 });
    });
    // ふわりと飛ぶ泡
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = [10, 57, 52][k] + Math.sin(p * 6) * 2, y = 28 - p * 20, r = k === 1 ? 3.1 : 2.4;
      ell(x, y, r, r, (px, py) => Math.hypot(px - x, py - y) > r - 0.8 ? W : 0.6, { line: 1.5 });
      dot(x - r * 0.35, y - r * 0.35, 1.2, W);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return soap_foam_net_mono;
},
function(){
const transform_ribbon_mono = (() => {
  // 変身の光リボン 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  // 折れ線全体を1本の太い帯にする。tone 関数には (道のり, 左右ずれ-1..1, x, y)
  function stroke(pts, r, tone, o) {
    const segs = [];
    let len = 0, a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      a = Math.min(a, x - r); c = Math.max(c, x + r); b = Math.min(b, y - r); d = Math.max(d, y + r);
      if (i) {
        const [px, py] = pts[i - 1], ax = x - px, ay = y - py, l = Math.hypot(ax, ay) || 0.001;
        segs.push([px, py, ax, ay, l, len, Math.min(px, x) - r, Math.max(px, x) + r, Math.min(py, y) - r, Math.max(py, y) + r]);
        len += l;
      }
    }
    shape(a, b, c, d, (lx, ly) => {
      let best = r * r, s = 0, side = 0, hit = false;
      for (let i = 0; i < segs.length; i++) {
        const q = segs[i];
        if (lx < q[6] || lx > q[7] || ly < q[8] || ly > q[9]) continue;
        const qx = lx - q[0], qy = ly - q[1];
        let t = (qx * q[2] + qy * q[3]) / (q[4] * q[4]);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = qx - t * q[2], py = qy - t * q[3], e = px * px + py * py;
        if (e <= best) { best = e; hit = true; s = q[5] + t * q[4]; side = (q[2] * py - q[3] * px) / (q[4] * r); }
      }
      if (!hit) return null;
      return typeof tone === "function" ? tone(s, side, lx, ly) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }
  // 黒縁つきの白い十字の輝き（腕の長さ r px）
  function spark(x, y, r) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y);
    for (let i = -r - 1; i <= r + 1; i++) for (let s = -1; s <= 1; s++) {
      if (Math.abs(i) <= r || !s) { pix(cx + i, cy + s, B); pix(cx + s, cy + i, B); }
    }
    for (let i = -r; i <= r; i++) { pix(cx + i, cy, W); pix(cx, cy + i, W); }
    if (r > 3) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pix(cx + i, cy + j, W);
  }

  function scene(f) {
    const t = (f + 33) % 48;
    const head = Math.min(1, (t + 10) / 30);
    const tail = t < 38 ? 0 : (t - 38) / 10;
    const next = t < 38 ? 0 : (t - 38) / 30;
    const spin = t * Math.PI / 10;
    const at = (u, k) => {
      const a = u * Math.PI * 3.6 + k * Math.PI - spin;
      const R = 23 - 13 * u;
      return [34 + R * Math.sin(a), 58 - 36 * u + 4 * Math.cos(a), Math.cos(a)];
    };
    // 二本の帯：白い帯と網点の帯
    const draw = front => {
      for (let k = 0; k < 2; k++) {
        for (const [lo, hi] of [[0, Math.min(next, head)], [tail, head]]) {
          if (hi - lo < 0.02) continue;
          let run = [];
          const flushRun = () => {
            if (run.length > 1) {
              const q = run.slice();
              const mid = q[q.length >> 1];
              const w = 1.2 + 1.7 * Math.sin(Math.PI * Math.min(1, Math.max(0, (mid[2] - lo) / (hi - lo) * 0.8 + 0.1)));
              stroke(q.map(p => [p[0], p[1]]), w + (front ? 0.5 : 0), (s, side) => {
                if (!front) return k ? 0.15 : 0.45;
                if (k) return side < -0.35 ? W : side > 0.4 ? 0.2 : 0.5;
                return side < 0.3 ? W : 0.8;
              }, { line: 2 });
            }
            run = [];
          };
          for (let u = lo; u < hi; u += 0.012) {
            const [x, y, z] = at(u, k);
            if ((z >= 0) !== front) { flushRun(); continue; }
            run.push([x, y, u]);
            if (run.length > 40) { flushRun(); run.push([x, y, u]); }
          }
          flushRun();
        }
      }
    };
    draw(false);
    draw(true);
    // 足元の光輪
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20 + spin * 0.3;
      if (i % 5 < 3) dot(34 + 22 * Math.cos(a), 60.5 + 3.6 * Math.sin(a), 1.8, B);
      if (i % 5 < 3) dot(34 + 22 * Math.cos(a), 60.5 + 3.6 * Math.sin(a), 0.6, W);
    }
    // 頂点の星
    const b = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 40 ? 1 : Math.max(0, (47 - t) / 7);
    const R = 4 + 8 * b + (t >= 30 && t < 40 && t % 4 < 2 ? 1 : 0);
    if (b > 0.05 || t >= 20) {
      const star = (r, tone, o) => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
          pts.push([34 + Math.cos(a) * rr, 16 + Math.sin(a) * rr]);
        }
        poly(pts, tone, o);
      };
      star(R, (x, y) => x + y < 50 ? W : 0.65, { line: 2 });
      star(R * 0.55, W, { line: 1, ink: 0.3 });
    }
    if (t >= 28 && t < 46) {
      const r = 8 + (t - 28) * 1.3;
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 + 0.3;
        const x = 34 + Math.cos(a) * r, y = 16 + Math.sin(a) * r * 0.75;
        if (x > 4 && x < 63 && y > 4 && y < 61) spark(x, y, i % 2 ? 2 : 4);
      }
    }
    for (let k = 0; k < 5; k++) {
      const p = ((f + k * 10) % 24) / 24;
      if (p < 0.6) spark([10, 57, 14, 54, 49][k], [44, 36, 22, 52, 14][k] - p * 8, p < 0.3 ? 4 : 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return transform_ribbon_mono;
},
function(){
const puffball_mono = (() => {
  // 煙を吐くホコリタケ 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }
  // 湯気や煙のかたまり
  function puff(x, y, r, tone = [0.7, 1.2]) {
    ell(x, y, r, r, tone, { line: 1.5 });
  }

  function scene(f) {
    const hit = f >= 14 && f < 20 ? [2, 2, 1, 1, -1, 0][f - 14] : 0;
    // 苔の土台
    const moss = (x, y, rx, ry) => {
      ell(x, y, rx, ry, (px, py, sx, sy) => {
        const h = (sx * 7 + sy * 13 + ((sx * sy) % 5)) % 11;
        const top = (py - y) / ry;
        if (h < 2) return top < 0.2 ? W : 0.5;
        return top < -0.4 ? 0.6 : top < 0.2 ? 0.35 : 0.15;
      }, { line: 1.5 });
    };
    ell(34, 57, 29, 7, 0.3);
    for (const [x, y, r] of [[10, 56, 5], [20, 54, 6], [33, 57, 7], [47, 55, 6], [57, 57, 5], [27, 60, 4.6], [41, 60, 4.6]]) moss(x, y, r, r * 0.65);
    const shroom = (x, y, r, sq, hole) => {
      ell(x, y + r * 0.75, r * 0.55, r * 0.5, [0.3, 0.8]);
      ell(x, y + sq, r + sq * 0.5, r * 0.94 - sq * 0.6, [0.4, 1.4]);
      const top = y - r * 0.94 + sq * 1.6;
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) {
          const px = x + i * r * 0.36 + (j & 1) * r * 0.18, py = y + j * r * 0.3 + sq;
          if (Math.hypot(px - x, (py - y) * 1.1) < r * 0.82 && py > top + 4) {
            dot(px, py, 1.1, B);
            dot(px - 0.5, py - 0.6, 0.6, W);
          }
        }
      }
      ell(x, top + 2, hole + 1.3, hole * 0.55 + 1, 0.4, { line: 1.5 });
      ell(x, top + 2, hole, hole * 0.55, B, { line: 0 });
    };
    shroom(15, 46, 9, 0, 2);
    shroom(53, 47, 8.5, 0, 1.8);
    shroom(34, 40, 14, hit, 3.4);
    for (const [x, y, r] of [[17, 58.4, 4], [30, 60, 4.5], [45, 59.4, 4.5]]) moss(x, y, r, r * 0.6);
    // 落ちる雫
    if (f < 14) {
      const y = 8 + f * f * 0.09;
      poly([[34, y - 4.6], [36.4, y + 1], [31.6, y + 1]], 0.7);
      ell(34, y + 2, 2.7, 2.8, [0.35, 1.1]);
      ell(34, y + 1, 1.6, 1.8, 0.75, { line: 0 });
      dot(33, y + 1, 1.2, W);
    } else if (f < 19) {
      const s = f - 13;
      for (const d of [-1, 1]) puff(34 + d * (3 + s * 2), 27 - s * 2 + s * s * 0.3, 1.1, [0.6, 1.2]);
    }
    // 胞子の煙
    if (f >= 16) {
      for (let k = 0; k < 7; k++) {
        const p = (f - 16 - k * 3) / 18;
        if (p < 0 || p > 1) continue;
        puff(34 + Math.sin(k * 2.4) * p * 13, 26 - p * 18, 2 + Math.sin(p * Math.PI) * 3, p < 0.5 ? [0.65, 1.2] : [0.4, 0.95]);
      }
    }
    for (let k = 0; k < 10; k++) {
      const p = ((f + k * 11) % 48) / 48;
      const x = 34 + Math.sin(k * 1.7) * (6 + p * 18), y = 24 - p * 17 + (k % 3) * 3;
      dot(x, y, 1.6, B);
      dot(x, y, 0.5, W);
    }
    for (const x of [15, 53]) {
      const p = ((f + x) % 24) / 24;
      if (p < 0.7) puff(x + p * 3, (x < 30 ? 36 : 37) - p * 9, 1 + p * 1.5, [0.6, 1.1]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return puffball_mono;
},
function(){
const reload_ring_mono = (() => {
  // 装填中の円形ゲージ 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  function rect(x, y, w, h, tone, o) {
    shape(x, y, x + w, y + h, tone, o);
  }
  function poly(p, tone, o) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    shape(a, b, c, d, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof tone === "function" ? tone(lx, ly, x, y) : tone) : null;
    }, o);
  }
  // 両端が丸い棒。tone 関数には (x, y, 画面x, 画面y, 進み0..1, 中心からの左右ずれ-1..1)
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof tone === "function" ? tone(lx, ly, x, y, t, (ax * py - ay * px) / (Math.sqrt(L) * r)) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }
  // 輪郭なしの細線（設計座標、太さは px）
  function line(x0, y0, x1, y1, ink, th = 1) {
    const ax = O + K * x0, ay = O + K * y0, bx = O + K * x1, by = O + K * y1;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - (th - 1) / 2), y = Math.round(ay + (by - ay) * k / n - (th - 1) / 2);
      for (let j = 0; j < th; j++) for (let i = 0; i < th; i++) pix(x + i, y + j, ink);
    }
  }
  // 黒縁つきの白い十字の輝き（腕の長さ r px）
  function spark(x, y, r) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y);
    for (let i = -r - 1; i <= r + 1; i++) for (let s = -1; s <= 1; s++) {
      if (Math.abs(i) <= r || !s) { pix(cx + i, cy + s, B); pix(cx + s, cy + i, B); }
    }
    for (let i = -r; i <= r; i++) { pix(cx + i, cy, W); pix(cx, cy + i, W); }
    if (r > 3) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pix(cx + i, cy + j, W);
  }

  function scene(f) {
    const t = (f + 20) % 48;
    const fill = Math.min(1, t / 30);
    const done = t >= 30 && t < 46;
    const flash = t === 30 || t === 31;
    // 輪
    shape(5, 5, 63, 63, (x, y) => {
      const dx = x - 34, dy = y - 34, r = Math.hypot(dx, dy);
      if (r > 28.6 || r < 20.5) return null;
      const a = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1;
      if (done) {
        if (flash) return W;
        if (r > 26.6 || r < 22.3) return W;
        return ((a * 24 - f * 0.25) % 1 + 1) % 1 < 0.5 ? W : 0.3;
      }
      if (a <= fill) return r > 26.6 ? W : r < 22.3 ? 0.65 : 0.9;
      return r > 26.6 ? 0.3 : 0.14;
    });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      line(34 + Math.sin(a) * 25.4, 34 - Math.cos(a) * 25.4, 34 + Math.sin(a) * 27.8, 34 - Math.cos(a) * 27.8, B, 2);
    }
    ell(34, 34, 18, 18, (x, y) => Math.hypot(x - 34, y - 34) > 16.4 ? 0.55 : x + y < 60 ? 0.22 : 0.08);
    // 弾倉の受け
    rect(25, 43, 19, 7, (x, y) => y < 45 ? 0.75 : 0.4);
    rect(28, 43, 13, 1.8, B, { line: 0 });
    // 弾
    let lift = -5;
    if (t >= 30 && t < 33) lift = -5 + (t - 29) * 3;
    else if (t >= 33 && t < 46) lift = t === 34 ? 3 : 4;
    const y = lift;
    const metal = (x0, w) => x => {
      const u = (x - x0) / w;
      return u < 0.12 ? 0.55 : u < 0.4 ? W : u < 0.65 ? 0.75 : u < 0.85 ? 0.45 : 0.6;
    };
    poly([[29, 27 + y], [30, 22 + y], [32, 19 + y], [34, 18 + y], [36, 19 + y], [38, 22 + y], [39.6, 27 + y]], x => x < 31.6 ? 0.55 : x < 33.6 ? 0.9 : x < 37 ? 0.45 : 0.2);
    rect(29, 27 + y, 10.6, 15, metal(29, 10.6));
    rect(29, 28.6 + y, 10.6, 1, B, { line: 0 });
    rect(29, 39 + y, 10.6, 1.8, 0.2, { line: 1 });
    rect(28, 41.4 + y, 12.6, 3, metal(28, 12.6), { line: 1.5 });
    dot(33, 21.6 + y, 1.2, W);
    rect(24, 47, 21, 4, (x, py) => py < 48.4 ? 0.9 : 0.6);
    if (t >= 32 && t < 37) {
      const s = t - 31;
      for (const d of [-1, 1]) {
        seg(34 + d * (11 + s), 45, 34 + d * (13 + s), 45 - s, 0.5, 0.5, W, { line: 1.5 });
        dot(34 + d * (10 + s), 49, 1, W);
      }
    }
    if (done && !flash) {
      if (t % 8 < 5) spark(11, 11, 5);
      if (t % 8 > 2) spark(57, 57, 4);
    }
    if (!done && t > 1 && t < 30) {
      const a = fill * Math.PI * 2;
      spark(34 + Math.sin(a) * 24.5, 34 - Math.cos(a) * 24.5, 4);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return reload_ring_mono;
},
function(){
const lasso_loop_mono = (() => {
  // 牧童の投げ縄 1bit 12fps 48コマ
  const N = 48;
  // 68単位の設計座標を156pxへ描く。濃度 0=黒 … 1=白（組織的ディザ）、B=ベタ黒、W=ベタ白
  const S = 156, K = 2.15, O = 4.9, B = -2, W = -3, E = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Float32Array(S * S), msk = new Uint8Array(S * S), list = new Int32Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const discs = {};
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;
  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); PX = ox; PY = oy; TX = tx; TY = ty;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const a = [], n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.8) a.push(y * S + x);
    return (discs[r] = a);
  }
  // fn(設計x, 設計y, 画面x, 画面y) が濃度か null を返す。o.line=外周の線幅px, o.ink=線色, o.clip=既存の絵の上だけ
  function shape(x0, y0, x1, y1, fn, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? x1 : x0) - PX, qy = (k & 2 ? y1 : y0) - PY;
      const X = O + K * (PX + TX + qx * CA - qy * SA), Y = O + K * (PY + TY + qx * SA + qy * CA);
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(c));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(d));
    const solid = typeof fn !== "function";
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - O) / K - PX - TX, dy = (y - O) / K - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const i = y * S + x;
        if (o.clip && buf[i] === E) continue;
        const v = solid ? fn : fn(lx, ly, x, y);
        if (v === null) continue;
        buf[i] = v; msk[i] = 1; list[n++] = i;
      }
    }
    const line = o.line === undefined ? (o.clip ? 0 : 2) : o.line;
    if (line) {
      const ds = disc(line), ink = o.ink === undefined ? B : o.ink;
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let m = 0; m < ds.length; m++) {
          const j = i + ds[m], x = j % S;
          if (!msk[j] && j >= S && j < S * S - S && x > 0 && x < S - 1) buf[j] = ink;
        }
      }
    }
    for (let k = 0; k < n; k++) msk[list[k]] = 0;
  }
  function begin() { buf.fill(E); xf(); }
  function present() {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = buf[i];
        out[i] = v === E ? 0 : v === W || (v !== B && v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 0xfffbffff : 0xff1a1010;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  // tone: 濃度 / [影, 光]（球の陰影） / 関数(x, y, 画面x, 画面y)
  function ell(cx, cy, rx, ry, tone, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof tone === "number") return tone;
      if (typeof tone === "function") return tone(lx, ly, x, y);
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      const u = Math.max(0, Math.min(1, (k + 0.45) / 1.3));
      return tone[0] + (tone[1] - tone[0]) * u;
    }, o);
  }
  // 両端が丸い棒。tone 関数には (x, y, 画面x, 画面y, 進み0..1, 中心からの左右ずれ-1..1)
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof tone === "function" ? tone(lx, ly, x, y, t, (ax * py - ay * px) / (Math.sqrt(L) * r)) : tone;
    }, o);
  }
  // 折れ線全体を1本の太い帯にする。tone 関数には (道のり, 左右ずれ-1..1, x, y)
  function stroke(pts, r, tone, o) {
    const segs = [];
    let len = 0, a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      a = Math.min(a, x - r); c = Math.max(c, x + r); b = Math.min(b, y - r); d = Math.max(d, y + r);
      if (i) {
        const [px, py] = pts[i - 1], ax = x - px, ay = y - py, l = Math.hypot(ax, ay) || 0.001;
        segs.push([px, py, ax, ay, l, len, Math.min(px, x) - r, Math.max(px, x) + r, Math.min(py, y) - r, Math.max(py, y) + r]);
        len += l;
      }
    }
    shape(a, b, c, d, (lx, ly) => {
      let best = r * r, s = 0, side = 0, hit = false;
      for (let i = 0; i < segs.length; i++) {
        const q = segs[i];
        if (lx < q[6] || lx > q[7] || ly < q[8] || ly > q[9]) continue;
        const qx = lx - q[0], qy = ly - q[1];
        let t = (qx * q[2] + qy * q[3]) / (q[4] * q[4]);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = qx - t * q[2], py = qy - t * q[3], e = px * px + py * py;
        if (e <= best) { best = e; hit = true; s = q[5] + t * q[4]; side = (q[2] * py - q[3] * px) / (q[4] * r); }
      }
      if (!hit) return null;
      return typeof tone === "function" ? tone(s, side, lx, ly) : tone;
    }, o);
  }
  function pix(x, y, ink) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = ink;
  }
  // 設計座標の点を中心にした半径 r px の丸い点
  function dot(x, y, r, ink) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) pix(cx + i, cy + j, ink);
  }
  // 黒縁つきの白い十字の輝き（腕の長さ r px）
  function spark(x, y, r) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y);
    for (let i = -r - 1; i <= r + 1; i++) for (let s = -1; s <= 1; s++) {
      if (Math.abs(i) <= r || !s) { pix(cx + i, cy + s, B); pix(cx + s, cy + i, B); }
    }
    for (let i = -r; i <= r; i++) { pix(cx + i, cy, W); pix(cx, cy + i, W); }
    if (r > 3) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pix(cx + i, cy + j, W);
  }

  function scene(f) {
    const ph = f * Math.PI / 8;
    let cx = 34, cy = 20, rx = 26, ry = 12;
    if (f < 32) {
      cx += 2 * Math.cos(ph);
      cy += 2 * Math.sin(ph);
    } else {
      const u = f - 32;
      const fly = [[36, 23, 24, 12], [39, 27, 21, 13], [42, 31, 18, 13], [45, 34, 15, 12], [47, 36, 11, 9],
        [49, 37, 7, 6], [49, 37, 6, 5], [48, 37, 6, 5], [46, 34, 9, 7], [43, 30, 14, 9], [40, 26, 19, 10], [37, 23, 24, 11]];
      const k = u < 8 ? u : 8 + Math.floor((u - 8) / 2);
      [cx, cy, rx, ry] = fly[Math.min(11, k)];
    }
    // 撚りが流れる麻縄
    const rope = (pts, r, shift) => stroke(pts, r, (s, side) => {
      const v = (((s - shift + side * 1.6) % 4.2) + 4.2) % 4.2;
      return v < 1.1 ? 0.12 : v < 2.6 ? W : 0.72;
    }, { line: 2 });
    const spin = f < 32 ? ph : ph * 0.5;
    const knot = f < 32 ? spin : Math.PI * 0.8;
    const kx = cx + rx * Math.cos(knot), ky = cy + ry * Math.sin(knot);
    const hx = 17, hy = 46;
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = i * Math.PI / 10;
        pts.push([15 + k + (9 - k * 1.5) * Math.cos(a), 54 + k * 1.6 + (7 - k) * Math.sin(a)]);
      }
      rope(pts, 1.1, f * 0.5);
    }
    rope([[hx, hy], [(hx + kx) / 2, (hy + ky) / 2 + 5], [kx, ky]], 1.4, f * 2);
    const loop = [];
    for (let i = 0; i <= 48; i++) {
      const a = i * Math.PI / 24;
      loop.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    rope(loop, 1.75, f * 2.5);
    ell(kx, ky, 3.4, 3, [0.3, 1]);
    dot(kx - 0.8, ky - 0.8, 1.2, W);
    // 革手袋の手と袖
    seg(34, 61, 23, 51, 5.5, 4.5, (x, y) => (((x + y) % 4) + 4) % 4 < 1 ? B : y - x * 0.5 > 41 ? 0.25 : 0.5);
    seg(24, 52, 20, 49, 4.6, 4.6, 0.85);
    ell(17.5, 47, 6.6, 5.6, [0.2, 0.75]);
    for (let k = 0; k < 3; k++) seg(12.6 + k * 0.5, 44 + k * 3, 17.6, 45 + k * 3, 1.25, 1.25, 0.5, { line: 1.5 });
    seg(18, 42.8, 23, 46, 1.6, 1.4, 0.7);
    if (f >= 37 && f < 41) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5, r = 10 + (f - 37);
        spark(49 + Math.cos(a) * r, 37 + Math.sin(a) * r, 2);
      }
    }
    if (f < 32) {
      for (let k = 0; k < 14; k++) {
        const a = spin - 0.5 - k * 0.06;
        if (k % 5 < 3) dot(Math.max(3, Math.min(65, cx + (rx + 3) * Math.cos(a))), cy + (ry + 4) * Math.sin(a), 1.4, B);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return lasso_loop_mono;
}
]);
