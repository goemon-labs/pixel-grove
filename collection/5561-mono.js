window.pixelBatch("5561-mono",[
function(){
const gharial_mono = (() => {
  // 細い口のインドガビアル 1bit 12fps 48コマ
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

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = 1.2 * Math.sin(ph);
    const open = f < 12 ? 0 : f < 20 ? (f - 12) / 8 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    // うろこ肌
    const hide = base => (x, y) => {
      const u = ((x + Math.floor(y / 2.4) * 1.3) % 2.6 + 2.6) % 2.6, v = (y % 2.4 + 2.4) % 2.4;
      return u < 0.55 || v < 0.45 ? base * 0.45 : base;
    };
    // 尾と背中
    const ty = 30 + bob + Math.sin(ph * 2) * 2;
    seg(52, 37 + bob, 60.5, ty, 5, 1.9, hide(0.55));
    seg(60.5, ty, 61, 22 + bob + Math.sin(ph * 2) * 3, 1.9, 0.9, 0.5);
    for (let i = 0; i < 4; i++) {
      const x = 34 + i * 6;
      poly([[x, 34 + bob], [x + 3, 26.6 + bob + i], [x + 6, 34 + bob]], px => px < x + 3 ? 0.7 : 0.2);
    }
    ell(44, 40 + bob, 16, 9, (x, y) => hide(y < 36 + bob ? 0.8 : y < 41 + bob ? 0.55 : 0.3)(x, y));
    for (let i = 0; i < 9; i++) {
      const x = 35 + (i % 5) * 4.5 + (i > 4 ? 2 : 0), y = (i > 4 ? 39.5 : 35) + bob;
      rect(x, y, 2.2, 1.6, 0.12, { line: 0 });
      line(x, y - 0.5, x + 1.8, y - 0.5, W);
    }
    const drop = open * 9;
    // 下あごと口の中
    if (open > 0) {
      poly([[38, 36 + bob], [8, 35 + bob], [8, 36 + bob + drop], [38, 42 + bob]], B);
      seg(34, 39 + bob, 17, 37 + bob + drop * 0.6, 1.4, 0.8, 0.6, { line: 0 });
    }
    seg(39, 41 + bob, 29, 38 + bob + drop * 0.4, 3.5, 1.3, 0.8);
    seg(29, 38 + bob + drop * 0.4, 8, 37 + bob + drop, 1.15, 1, 0.8);
    for (let x = 10; x < 32; x += 3) {
      const y = 36 + bob + drop * (x < 27 ? (27 - x) / 20 * 0.55 + 0.45 : 0.4) - 1;
      dot(x, y, 1.2, W);
    }
    // 頭と上あご
    seg(41, 35 + bob, 31, 34 + bob, 7, 1.9, (x, y) => hide(y < 32 + bob ? 0.92 : 0.62)(x, y));
    seg(31, 33 + bob, 8, 33 + bob, 1.6, 1.4, (x, y) => y < 33 + bob ? 0.95 : 0.55);
    for (let x = 13; x < 30; x += 4) line(x, 31.9 + bob, x, 33.6 + bob, B);
    for (let x = 11.5; x < 33; x += 3) dot(x, 35.2 + bob + (x > 28 ? 1 : 0), 1.2, W);
    ell(40, 29 + bob, 4.8, 4.2, [0.35, 1]);
    // 先端のこぶ
    ell(9, 29.4 + bob, 5, 4.6, [0.15, 1.05]);
    dot(7.2, 27.6 + bob, 1.4, W);
    dot(10.4, 28.2 + bob, 1.5, B);
    // 目
    ell(40, 28.4 + bob, 2.7, 2.7, W, { line: 1.5 });
    if (f % 24 === 9 || f % 24 === 10) line(38, 28.4 + bob, 42, 28.4 + bob, B, 2);
    else {
      rect(39.4, 26.6 + bob, 1.4, 3.8, B, { line: 0 });
      dot(39.2, 27.4 + bob, 0.6, W);
    }
    // 水面
    shape(3, 44, 64.5, 60, (x, y) => {
      const top = 44 + Math.sin(x * 0.35 + ph * 2);
      const nx = (x - 33.5) / 31, ny = (y - 46) / 14;
      if (y < top || nx * nx + ny * ny > 1) return null;
      if (y < top + 1.2) return W;
      // 横向きの波紋
      const row = Math.floor((y - 44) / 3.4), v = (y - 44) - row * 3.4;
      const u = (((x + row * 7 + (row % 2 ? 1 : -1) * f * 0.25) % 12) + 12) % 12;
      if (row > 0 && v < 1 && u < 5.5) return W;
      return y < top + 5 ? 0.55 : y < top + 10 ? 0.35 : 0.18;
    });
    // こぶの泡
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const x = 9 + Math.sin(p * 9 + k) * 3 + p * 6, y = 22 + bob - p * 16, r = 1.2 + (k % 2) + p;
      ell(x, y, r, r, (px, py) => Math.hypot(px - x, py - y) > r - 0.9 ? 0.45 : W, { line: 1.5 });
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return gharial_mono;
},
function(){
const tourniquet_band_mono = (() => {
  // 採血の駆血帯 1bit 12fps 48コマ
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
    const t = (f + 22) % 48;
    const tight = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 36 ? 1 : 0;
    const swell = t < 12 ? 0 : t < 24 ? (t - 12) / 12 : t < 36 ? 1 : t < 46 ? (46 - t) / 10 : 0;
    const pulse = tight === 1 && f % 8 < 4 ? 0.4 : 0;
    // そで
    seg(10, 36, 14, 36, 8, 13.6, (x, y) => (x * 1.2 + y * 0.3) % 4 < 0.7 ? 0.1 : y < 28 ? 0.6 : y < 42 ? 0.4 : 0.2);
    // 丸太のような腕
    const top = x => 24 + Math.max(0, x - 34) * 0.2 + tight * 3 * Math.max(0, 1 - Math.abs(x - 23) / 6) - swell * Math.max(0, 1 - Math.abs(x - 39) / 8);
    const bot = x => 49 - Math.max(0, x - 30) * 0.2 - tight * 3 * Math.max(0, 1 - Math.abs(x - 23) / 6);
    shape(13, 22, 52, 50, (x, y) => {
      const a = top(x), b = bot(x);
      if (y < a || y > b) return null;
      const v = (y - a) / (b - a);
      return v < 0.14 ? 0.9 : v < 0.32 ? W : v < 0.55 ? 0.9 : v < 0.76 ? 0.72 : v < 0.9 ? 0.52 : 0.35;
    });
    // 手
    ell(55, 37, 8, 8, [0.45, 1.2]);
    for (let k = 0; k < 4; k++) seg(56, 32.5 + k * 3.6, 62 - (k === 3 ? 2 : 0), 33 + k * 3.6, 1.7, 1.6, k < 2 ? 0.92 : 0.72);
    seg(49, 32, 57, 28, 2.6, 1.8, 0.92);
    // 血管
    const w = 0.45 + swell * 0.75 + pulse * 0.45;
    const paths = [[[27, 40], [32, 36], [38, 35], [43, 38], [49, 37]], [[38, 35], [42, 31], [47, 31]]];
    for (const p of paths) {
      stroke(p, w, swell > 0.4 ? 0.3 : 0.45, { line: swell > 0.4 ? 1 : 0, clip: true });
      if (swell > 0.4) for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1] - 0.6, p[i][0], p[i][1] - 0.6, W);
    }
    // 駆血帯
    const g2 = (1 - tight) * 3;
    const flyoff = t >= 36 && t < 46;
    const lift = t >= 36 ? (t < 40 ? t - 35 : t < 46 ? 4 : 48 - t) : 0;
    const bandY = 23 + tight * 3 - g2 - lift * 0.3, bandH = 28 - tight * 5 + g2 * 2;
    rect(19 - g2 * 0.3, bandY, 9, bandH, (x, y) => {
      const u = x - (19 - g2 * 0.3);
      if ((y - bandY) % 5 < 0.9) return B;
      return u < 1.4 ? 0.3 : u < 3.4 ? 0.65 : u < 6.5 ? 0.45 : 0.2;
    });
    // 留め具と端
    const bx = 23, by = 23 + tight * 3 - g2 - lift * 1.5;
    const sw = Math.sin(f * Math.PI / 6) * 2;
    seg(bx + 2, by - 1, bx + 9 + sw + lift, by - 9 + lift * 0.4, 2.4, 1.8, 0.4);
    line(bx + 2, by - 2.4, bx + 9 + sw + lift, by - 10 + lift * 0.4, W);
    seg(bx - 2, by - 1, bx - 7 - sw, by - 8 + lift * 0.6, 2.4, 1.8, 0.25);
    if (flyoff) {
      rect(bx - 7 - lift, by - 3, 6, 6, 0.9);
      rect(bx + 3 + lift, by - 3, 6, 6, 0.65);
    } else {
      rect(bx - 5, by - 3, 11, 6, (x, y) => y < by - 1 ? W : y < by + 1 ? 0.75 : 0.5);
      rect(bx - 1, by - 2, 3, 3.4, B, { line: 0 });
    }
    if (t >= 36 && t < 41) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.3, r = 8 + (t - 36) * 1.6;
        spark(bx + Math.cos(a) * r * 1.2, by + Math.sin(a) * r * 0.8, 2);
      }
    }
    if (swell > 0.8) {
      if (f % 12 < 8) spark(40, 16, 4);
      if (f % 12 > 3) spark(50, 21, 3);
    }
    // 腕の下の支え
    ell(35, 56, 20, 5.6, (x, y) => y < 55 ? W : y < 57.5 ? 0.7 : y < 58.6 ? 0.2 : 0.5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return tourniquet_band_mono;
},
function(){
const branding_iron_mono = (() => {
  // 焼き印の鉄こて 1bit 12fps 60コマ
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
  // 湯気や煙のかたまり
  function puff(x, y, r, tone = [0.7, 1.2]) {
    ell(x, y, r, r, tone, { line: 1.5 });
  }

  function scene(fr) {
    const t = (fr + 26) % 60;
    const coal = [15, 48], board = [47, 50];
    let hx, hy, heat;
    const ease = u => u * u * (3 - 2 * u);
    if (t < 16) { [hx, hy] = coal; heat = Math.min(1, t / 12); }
    else if (t < 26) {
      const u = ease((t - 16) / 10);
      hx = coal[0] + (board[0] - coal[0]) * u;
      hy = coal[1] + (44 - coal[1]) * u - 14 * Math.sin(u * Math.PI);
      heat = 1;
    } else if (t < 38) { hx = board[0]; hy = t < 28 ? 47 : board[1]; heat = 1 - (t - 26) / 30; }
    else if (t < 46) { hx = board[0]; hy = board[1] - (t - 37) * 2; heat = 0.55; }
    else {
      const u = ease((t - 46) / 14);
      hx = board[0] + (coal[0] - board[0]) * u;
      hy = 34 + (coal[1] - 34) * u - 6 * Math.sin(u * Math.PI);
      heat = 0.5 - 0.5 * u;
    }
    const mark = t >= 29 || t < 14;
    const star = (x, y, r, sy, tone, o) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]);
      }
      poly(pts, tone, o);
    };
    // 板（木目）
    rect(31, 44, 33, 13, (x, y) => {
      const v = Math.sin(x * 0.35 + Math.sin(y * 0.9) * 1.6);
      return y < 45 ? W : v > 0.8 ? 0.35 : 0.85;
    });
    rect(31, 57, 33, 5, (x, y) => y < 59 ? 0.45 : 0.22);
    if (mark) {
      star(47, 51, 8.2, 0.7, B, { line: 0 });
      star(47, 51, 4.4, 0.7, 0.3, { line: 0 });
    }
    // 炭火の器
    poly([[3.5, 49], [28, 49], [25, 61], [6.5, 61]], (x, y) => y > 56 && y < 57.4 ? B : x < 9 ? 0.6 : x < 19 ? 0.4 : 0.2);
    ell(15.7, 49, 12.3, 4, 0.5);
    for (const [x, y] of [[8.4, 49], [13, 47], [19, 47], [23, 49], [11, 51], [18, 51]]) {
      const k = (Math.floor(x) + Math.floor(fr / 4)) % 3;
      ell(x, y, 3.4, 2.6, B, { line: 1 });
      ell(x, y, 1.9, 1.3, k === 0 ? 0.45 : k === 1 ? 0.7 : W, { line: 0 });
    }
    if (t < 16 || t >= 56) {
      for (let k = 0; k < 5; k++) {
        const p = ((fr + k * 6) % 15) / 15;
        const x = 8 + k * 4.2 + Math.sin(p * 5 + k) * 1.6;
        ell(x, 45 - p * 7, 2 * (1 - p) + 0.7, 4 * (1 - p) + 0.9, p < 0.4 ? W : 0.75, { line: 1.5 });
      }
    }
    // 焼きごて
    const tones = heat > 0.75 ? [0.8, W, W] : heat > 0.4 ? [0.5, 0.8, W] : heat > 0.15 ? [0.25, 0.5, 0.8] : [0.12, 0.25, 0.4];
    const ex = hx + 13, ey = hy - 38;
    seg(hx, hy - 3, ex - 3, ey + 9, 1.5, 1.5, 0.4);
    line(hx - 0.6, hy - 4, ex - 3.6, ey + 9, W);
    seg(ex - 3.5, ey + 10, ex, ey + 1, 3.2, 3.2, (x, y, px, py, u, s) => u > 0.9 || u < 0.08 ? 0.8 : s < -0.3 ? 0.55 : s > 0.3 ? 0.2 : ((u * 14) % 2) < 0.6 ? 0.15 : 0.38);
    star(hx, hy, 9.2, 0.85, tones[0]);
    star(hx, hy, 6.4, 0.85, tones[1], { line: 0 });
    star(hx, hy, 3.2, 0.85, tones[2], { line: heat > 0.75 ? 1 : 0, ink: 0.3 });
    if (heat > 0.75 && (t < 16 || t >= 18 && t < 26)) {
      for (let k = 0; k < 5; k++) {
        const a = Math.PI * (0.9 + k * 0.3) + (fr % 4 < 2 ? 0.08 : -0.08);
        line(hx + Math.cos(a) * 10.6, hy + Math.sin(a) * 9, hx + Math.cos(a) * 12.4, hy + Math.sin(a) * 10.6, B, 2);
      }
    }
    // 煙
    if (t >= 28 && t < 56) {
      for (let k = 0; k < 8; k++) {
        const p = (t - 28 - k * 2.2) / 15;
        if (p < 0 || p > 1) continue;
        const side = k % 2 ? 1 : -1;
        puff(47 + side * (8 + p * 5) + Math.sin(p * 6 + k) * 2, 50 - p * 30, 1.5 + Math.sin(p * Math.PI) * 3, p < 0.5 ? [0.75, 1.2] : [0.45, 0.95]);
      }
    }
    if (t >= 27 && t < 31) {
      for (const d of [-1, 1]) spark(47 + d * (11 + t - 27), 53 - (t - 27), 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return branding_iron_mono;
},
function(){
const lever_balance_mono = (() => {
  // てこのつり合い実験器 1bit 12fps 60コマ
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
  // 黒縁つきの白い十字の輝き（腕の長さ r px）
  function spark(x, y, r) {
    const cx = Math.round(O + K * x), cy = Math.round(O + K * y);
    for (let i = -r - 1; i <= r + 1; i++) for (let s = -1; s <= 1; s++) {
      if (Math.abs(i) <= r || !s) { pix(cx + i, cy + s, B); pix(cx + s, cy + i, B); }
    }
    for (let i = -r; i <= r; i++) { pix(cx + i, cy, W); pix(cx, cy + i, W); }
    if (r > 3) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pix(cx + i, cy + j, W);
  }

  function scene(fr) {
    const t = (fr + 6) % 60;
    const ease = u => u * u * (3 - 2 * u);
    const d = t < 14 ? 12 : t < 30 ? 12 + 12 * ease((t - 14) / 16) : t < 48 ? 24 : 24 - 12 * ease((t - 48) / 12);
    let ang = -(24 - d) / 12 * 0.2;
    if (t >= 30 && t < 40) ang += 0.05 * Math.sin((t - 30) * 1.4) * (40 - t) / 10;
    const level = t >= 36 && t < 48;
    const px = 34, py = 21;
    const at = u => [px + u * Math.cos(ang), py + u * Math.sin(ang)];
    // 台と支柱
    rect(17, 56, 35, 6, (x, y) => y < 57.6 ? W : y < 60 ? 0.5 : 0.22);
    poly([[29, 56], [33, 24], [36, 24], [40, 56]], x => x < 33 ? 0.8 : x < 36 ? 0.45 : 0.2);
    // 丸いおもり
    const weight = (u, count, dark) => {
      const [x, y] = at(u);
      const sw = t >= 30 && t < 42 && u > 0 ? Math.sin(t - 30) * 1.2 : 0;
      line(x, y + 2, x + sw, y + 14, B, 2);
      for (let i = 0; i < count; i++) {
        const top = y + 13 + i * 8;
        rect(x - 6 + sw, top + 1, 12.4, 7, qx => {
          const v = (qx - (x - 6 + sw)) / 12.4;
          const s = v < 0.15 ? 0.5 : v < 0.38 ? 0.95 : v < 0.65 ? 0.55 : 0.25;
          return dark ? s * 0.45 : s;
        });
        ell(x + sw, top + 1, 6.2, 1.9, dark ? 0.5 : 0.92, { line: 1.5 });
        dot(x + sw, top + 1, 1.6, B);
      }
    };
    weight(-12, 2, true);
    weight(d, 1, false);
    // 目盛りのある横棒
    const [x0, y0] = at(-29), [x1, y1] = at(29);
    seg(x0, y0, x1, y1, 3, 3, (x, y) => {
      const v = (y - py) - (x - px) * Math.tan(ang);
      return v < -1 ? W : v < 1.2 ? 0.82 : 0.45;
    });
    for (let u = -24; u <= 24; u += 6) {
      const [x, y] = at(u);
      line(x, y - 2, x, y + (u % 12 ? 0.4 : 2), B, 2);
    }
    ell(px, py, 4.6, 4.6, [0.3, 1.1]);
    dot(px, py, 2.4, B);
    dot(px - 0.4, py - 0.4, 0.6, W);
    // 指針
    seg(px + Math.sin(ang) * 5, py - Math.cos(ang) * 5, px + Math.sin(ang * 1.8) * 14, py - Math.cos(ang * 1.8) * 14, 1.5, 0.6, level ? W : B, { ink: level ? B : W, line: 1.5 });
    poly([[30.6, 2.6], [37.4, 2.6], [34, 6.4]], level ? W : 0.3);
    if (level) {
      if (t % 6 < 4) spark(22, 9, 4);
      if (t % 6 > 1) spark(47, 8, 4);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return lever_balance_mono;
},
function(){
const gakti_coat_mono = (() => {
  // サーミの青い民族衣装 1bit 12fps 48コマ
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
    const ph = f * Math.PI * 2 / 48;
    const sw = 1.4 * Math.sin(ph * 2);
    const zig = (x, y) => (((x + Math.abs((y % 2.4) - 1.2)) % 2.4) + 2.4) % 2.4 < 1.2 ? B : W;
    // 衣桁
    rect(32, 54, 4, 6, 0.6);
    rect(22, 59.6, 24, 3.2, (x, y) => y < 61 ? 0.8 : 0.35);
    // そで
    for (const s of [-1, 1]) {
      seg(34 + s * 10, 27, 34 + s * 22, 45, 5.5, 4, (x, y) => x < 34 ? (y < 34 ? 0.45 : 0.3) : (y < 34 ? 0.3 : 0.18));
      line(34 + s * 11, 23.6, 34 + s * 24.6, 43, s < 0 ? W : 0.6);
      seg(34 + s * 19.2, 41, 34 + s * 20.2, 42.6, 4.8, 4.8, zig, { line: 1.5 });
      seg(34 + s * 21, 44, 34 + s * 21.5, 45, 4.4, 4.4, 0.85, { line: 1.5 });
      ell(34 + s * 23.5, 48.6, 2.8, 2.8, [0.6, 1.2]);
    }
    // 上衣
    const hem = x => Math.sin(x * 0.4 + ph) * 0.9;
    poly([[24, 22], [44, 22], [46, 38], [54, 56], [14, 56], [22, 38]], (x, y) => {
      const k = (x - 34) / (12 + Math.max(0, y - 38) * 0.45);
      const fold = y > 40 ? Math.sin(k * 9 + Math.sin(ph) * 0.6) : 0;
      if (k < -0.6) return fold > 0.4 ? 0.65 : 0.45;
      if (k > 0.6) return fold > 0.4 ? 0.2 : 0.08;
      return fold > 0.5 ? 0.45 : fold < -0.6 ? 0.14 : 0.28;
    });
    // 裾の帯飾り
    shape(14, 45, 54, 56, (x, y) => {
      const k = 12 + Math.max(0, y - 38) * 0.45;
      if (Math.abs(x - 34) > k + 0.5) return null;
      const v = y - 47 - hem(x);
      if (v < 0) return null;
      if (v < 0.7) return B;
      if (v < 2.2) return W;
      if (v < 3) return B;
      if (v < 4.4) return 0.7;
      if (v < 5) return B;
      if (v < 8) return zig(x, v);
      return 0.9;
    }, { line: 0 });
    // 帯
    rect(22, 39, 25, 5, (x, y) => y < 40 || y > 43 ? W : (((x + y) % 3) + 3) % 3 < 1.3 ? B : 0.8);
    // 襟と胸当て
    poly([[26, 21], [34, 34], [42, 21], [39, 20], [34, 27], [29, 20]], W);
    poly([[29, 21], [34, 28], [39, 21]], 0.6, { line: 1.5 });
    poly([[31, 21], [34, 25], [37, 21]], 0.95, { line: 1 });
    line(34, 34, 34, 38, W, 2);
    // 首元
    rect(31, 17, 7, 5, x => x < 33 ? 0.7 : 0.9);
    // 銀の丸飾り
    const lit = Math.floor(f / 6) % 8;
    [[24, 27], [28, 33], [34, 36.4], [40, 33], [44, 27]].forEach(([x, y], i) => {
      const s = i % 2 ? sw : -sw;
      ell(x + s, y + 3.6, 1.1, 1.4, 0.8, { line: 1.5 });
      ell(x, y, 2.3, 2.3, [0.55, 1.4]);
      dot(x, y, 1.2, B);
      if (lit === i) spark(x - 1, y - 1, 5);
    });
    // 帽子
    poly([[26, 13], [28, 8], [40, 8], [42, 13]], x => x < 32 ? 0.45 : x < 38 ? 0.28 : 0.14);
    for (const s of [-1, 1]) {
      poly([[34 + s * 6, 9], [34 + s * 14, 4 + sw * s], [34 + s * 10, 11]], s < 0 ? 0.4 : 0.2);
      ell(34 + s * 14, 4.6 + sw * s, 2.1, 2.1, [0.5, 1.1]);
    }
    poly([[30, 8], [34, 4], [38, 8]], 0.3);
    rect(25, 13, 19, 5, (x, y) => y < 14.2 ? W : y < 16 ? zig(x, y) : y < 17 ? W : 0.3);
    // 房
    ell(34, 4.8, 2.5, 2.3, (x, y) => (x * 1.7 + y) % 1.6 < 0.6 ? 0.3 : W);
    for (let k = -1; k <= 1; k++) seg(43 + k, 15, 46 + k * 2 + sw, 23, 0.7, 0.8, k ? 0.85 : 0.4, { line: 1.5 });
    ell(43, 15, 1.9, 1.9, W, { line: 1.5 });
    if (lit > 4) spark(lit === 5 ? 12 : lit === 6 ? 56 : 52, lit === 5 ? 20 : lit === 6 ? 16 : 59, 4);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return gakti_coat_mono;
},
function(){
const taste_buds_mono = (() => {
  // 舌の味蕾 1bit 12fps 48コマ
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
    const ph = f * Math.PI * 2 / 48;
    const u = (f % 24) / 24;
    const sour = f >= 24;
    const touch = u >= 0.5 && u < 0.85;
    // 舌の表面（つぶつぶ）
    shape(3, 30, 65, 63, (x, y) => {
      const top = 40 + 3 * Math.abs(Math.sin((x - 3) * 0.22)) - 2;
      const nx = (x - 34) / 31, ny = (y - 40) / 23;
      if (y < top || Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3) > 1) return null;
      if (y < top + 1.6) return W;
      const row = Math.floor(y / 3.2), gx = ((x + (row & 1) * 2) % 4 + 4) % 4 - 2, gy = (y % 3.2) - 1.6;
      const bump = gx * gx + gy * gy;
      const v = y - 40 + Math.abs(x - 34) * 0.2;
      const base = v < 8 ? 0.72 : v < 15 ? 0.55 : v < 21 ? 0.38 : 0.2;
      return bump < 0.8 ? Math.min(1, base + 0.28) : bump < 1.9 && gy > 0 ? base - 0.2 : base;
    });
    for (const x of [9, 59]) ell(x, 40, 5, 5, [0.4, 1.15]);
    // 味蕾の拡大図
    ell(34, 43, 17, 15, W);
    ell(34, 43, 15, 13, 0.2, { line: 1.5 });
    poly([[30, 29.4], [38, 29.4], [45, 34], [23, 34]], 0.2, { line: 0 });
    const cells = [[-10, 7, 0.55], [-6, 10, 0.75], [-2, 12, 0.92], [2, 12, 0.75], [6, 10, 0.92], [10, 7, 0.55]];
    cells.forEach(([dx, w, c], i) => {
      const hot = touch && (i + Math.floor(f / 2)) % 2 === 0;
      stroke([[34 + dx * 0.25, 32], [34 + dx * 0.62, 37], [34 + dx, 43], [34 + dx * 0.68, 49], [34 + dx * 0.35, 54]], 1.75, (s, side) => hot ? W : side < -0.2 ? c : c - 0.25, { line: 1.5 });
      ell(34 + dx * 0.9, 45, 1.2, 2.1, hot ? B : 0.3, { line: 0 });
      dot(34 + dx * 0.9 - 0.3, 44.2, 0.6, W);
    });
    // 毛先
    for (let i = 0; i < 5; i++) {
      const x = 28 + i * 3;
      const s = Math.sin(ph * (touch ? 8 : 2) + i * 1.3) * (touch ? 2.4 : 1.3);
      const ex = x + (i - 2) * 0.7 + s, ey = 23 - (i === 2 ? 2 : i % 2);
      seg(x, 31, ex, ey, 0.9, 0.7, W, { line: 1.5 });
      ell(ex, ey - 0.8, 1.2, 1.2, touch ? W : 0.6, { line: 1.5 });
    }
    // 甘い星と酸っぱい雫
    const k = Math.min(1, u / 0.5);
    if (u < 0.82) {
      const shrink = u < 0.5 ? 1 : 1 - (u - 0.5) * 1.6;
      if (!sour) {
        const x = 11 + 17 * k, y = 11 + 8 * k - 4 * Math.sin(k * Math.PI);
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5 + k * 1.2 - 1.2, r = (i % 2 ? 4 : 8.2) * shrink;
          pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
        }
        poly(pts, (px, py) => px + py < x + y ? 0.95 : 0.55);
        ell(x - 1, y - 1, 2.4 * shrink, 2.4 * shrink, W, { line: 0 });
      } else {
        const x = 57 - 17 * k, y = 12 + 8 * k - 4 * Math.sin(k * Math.PI);
        poly([[x, y - 9 * shrink], [x + 5.2 * shrink, y], [x - 5.2 * shrink, y]], 0.35);
        ell(x, y + 1, 5.6 * shrink, 5.6 * shrink, [0.15, 0.85], { line: 0 });
        ell(x - 2, y, 1.2 * shrink, 1.8 * shrink, W, { line: 0 });
      }
    }
    // 待っている方の味
    if (!sour) spark(56, 13 + Math.sin(ph * 4), 6);
    else spark(12, 13 + Math.sin(ph * 4), 6);
    if (touch) {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + i * Math.PI / 6, r = 11 + (u - 0.5) * 22;
        spark(34 + Math.cos(a) * r * 1.3, 25 + Math.sin(a) * r, 2);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return taste_buds_mono;
},
function(){
const ur_game_mono = (() => {
  // 古代ウルの盤上遊戯 1bit 12fps 48コマ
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
    const cells = [];
    for (let c = 0; c < 8; c++) {
      for (let r = 0; r < 3; r++) {
        if (r !== 1 && (c === 4 || c === 5)) continue;
        cells.push([c, r]);
      }
    }
    const cx = c => 6 + c * 7, cy = r => 11 + r * 8;
    // 盤の厚み
    for (const [c, r] of cells) rect(cx(c) - 1, cy(r) - 1, 9, 14, (x, y) => y < cy(r) + 9 ? W : y < cy(r) + 11.6 ? 0.45 : 0.18);
    for (const [c, r] of cells) {
      const x = cx(c), y = cy(r);
      const rose = (r !== 1 && (c === 0 || c === 6)) || (r === 1 && c === 3);
      const flower = !rose && (c + r) % 2;
      rect(x, y, 7, 7.6, rose ? 0.18 : flower ? 0.92 : 0.55, { line: 1 });
      const mx = x + 3.5, my = y + 3.8;
      if (rose) {
        for (const [i, j] of [[0, -2.2], [0, 2.2], [-2.2, 0], [2.2, 0]]) ell(mx + i, my + j, 1.25, 1.25, W, { line: 1 });
        for (const i of [-2.2, 2.2]) for (const j of [-2.2, 2.2]) dot(mx + i, my + j, 1, 0.75);
        dot(mx, my, 1.6, B); dot(mx, my, 0.6, W);
      } else if (flower) {
        for (const i of [-1.8, 1.8]) for (const j of [-1.8, 1.8]) rect(mx + i - 0.9, my + j - 0.9, 1.8, 1.8, B, { line: 0 });
        dot(mx, my, 1.4, 0.3);
      } else {
        ell(mx, my, 2.7, 2.7, W, { line: 1 });
        ell(mx, my, 1.4, 1.4, B, { line: 0 });
        dot(mx, my, 0.6, W);
      }
    }
    // 丸い駒
    const t = f % 48;
    const step = Math.min(4, Math.floor(t / 9));
    const u = step < 4 ? Math.min(1, (t % 9) / 6) : 0;
    const e = u * u * (3 - 2 * u);
    const col = Math.min(7, 1 + step + e);
    const piece = (x, y, dark) => {
      ell(x, y + 1.6, 4, 3.1, dark ? 0.12 : 0.4, { line: 2.5 });
      ell(x, y, 4, 3.1, dark ? [0.05, 0.55] : [0.65, 1.3], { line: 1.5 });
      dot(x, y, 2, dark ? W : B);
    };
    piece(cx(1) + 3.5, cy(0) + 3.4, true);
    piece(cx(6) + 3.5, cy(1) + 3.4, false);
    const back = t >= 42 ? (t - 42) / 6 : 0;
    const px = back ? cx(5) + 3.5 + (cx(1) - cx(5)) * back : cx(0) + 3.5 + col * 7;
    piece(px, cy(back ? 2 : 1) + 3.4 - Math.sin(u * Math.PI) * 3 - (back ? Math.sin(back * Math.PI) * 5 + (1 - back) * 8 : 0), true);
    // 四面体のさいころ
    for (let i = 0; i < 3; i++) {
      const roll = f % 24 < 14;
      const k = (f + i * 5) % 24;
      const x = 14 + i * 19 + (roll ? Math.sin((f % 24) / 14 * Math.PI) * (i - 1) * 2 : 0);
      const hop = roll ? Math.abs(Math.sin((f % 24) / 14 * Math.PI * 2)) * (5 - i) : 0;
      const y = 55 - hop;
      const a = roll ? (f % 24) / 14 * Math.PI * 4 / 3 * (i % 2 ? -1 : 1) : 0;
      const pts = [0, 1, 2].map(j => {
        const th = a - Math.PI / 2 + j * Math.PI * 2 / 3;
        return [x + Math.cos(th) * 8.5, y + Math.sin(th) * 8.5];
      });
      const mid = [x, y];
      poly([pts[0], pts[1], mid], 0.65);
      poly([pts[1], pts[2], mid], 0.25);
      poly([pts[2], pts[0], mid], 0.95);
      for (const p of pts) line(x, y, p[0] * 0.92 + x * 0.08, p[1] * 0.92 + y * 0.08, W);
      const tip = pts[(i + (roll ? k % 3 : 0)) % 3];
      ell(x + (tip[0] - x) * 0.64, y + (tip[1] - y) * 0.64, 1.7, 1.7, W, { line: 1.5 });
    }
    if (t % 9 >= 6 && step < 4) spark(cx(step + 2) + 3.5, cy(1) - 1, 4);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return ur_game_mono;
},
function(){
const theater_seats_mono = (() => {
  // 劇場の跳ね上げ座席 1bit 12fps 48コマ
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
    const down = i => {
      const t = (f - i * 10 + 48 + 8) % 48;
      if (t < 6) return t / 6;
      if (t < 8) return t === 6 ? 0.85 : 1;
      if (t < 20) return 1;
      if (t < 25) return 1 - (t - 20) / 5;
      return 0;
    };
    // 床の土台
    rect(4, 57, 61, 5, (x, y) => y < 58.4 ? 0.85 : (x % 6) < 0.6 ? B : 0.3);
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 19, mid = x + 7.5;
      const d = down(i);
      // ビロードの背もたれ
      const velvet = (px, py) => {
        const s = (px - x) / 15;
        return s < 0.16 ? 0.62 : s < 0.26 ? 0.8 : s > 0.75 ? 0.1 : 0.34;
      };
      ell(mid, 17.5, 7.5, 8, velvet);
      rect(x, 17.5, 15, 29, velvet);
      ell(mid, 17.5, 5.6, 6, velvet, { line: 0 });
      for (const bx of [x + 4.4, x + 10.6]) {
        for (const by of [18, 27]) {
          dot(bx, by, 1.6, B);
          dot(bx - 0.6, by - 0.6, 0.6, W);
        }
      }
      for (let a = 3.3; a < 4.6; a += 0.05) dot(mid + Math.cos(a) * 5.6, 17.5 + Math.sin(a) * 6, 0.6, W);
      rect(mid - 2.5, 46, 5, 12, px => px < mid ? 0.45 : 0.2);
      rect(mid - 4.5, 56, 9, 3, 0.65);
      // 跳ね上げ座面
      const top = 29 + d * 9, bottom = 46 + d * 4, flare = d * 3;
      if (d > 0.5) rect(x + 1, top - 3, 13, 3, B);
      poly([[x + 1, top], [x + 14, top], [x + 15 + flare, bottom], [x - flare, bottom]], (px, py) => {
        if (py < top + 1.6) return W;
        if (d > 0.5) return px < mid - 4 ? 0.85 : px > mid + 4 ? 0.45 : 0.68;
        return px < mid - 3.5 ? 0.68 : px > mid + 3.5 ? 0.2 : 0.46;
      });
      rect(x - flare, bottom, 15 + flare * 2, 5, (px, py) => py < bottom + 1.2 ? 0.7 : py < bottom + 3 ? 0.25 : 0.1);
    }
    // 真鍮の肘掛け
    const brass = x0 => x => {
      const v = x - x0;
      return v < 1 ? 0.5 : v < 2.2 ? W : v < 3.6 ? 0.65 : 0.3;
    };
    for (let k = 0; k < 4; k++) {
      const x = 6 + k * 19;
      rect(x - 1.3, 37, 4.4, 22, brass(x - 1.3));
      rect(x - 2.6, 58, 7, 3, 0.75);
      rect(x - 2.2, 34, 6.2, 5, brass(x - 1.6), { line: 1.5 });
      ell(x + 0.9, 34, 3.2, 2.2, [0.6, 1.4], { line: 1.5 });
      if (Math.floor(f / 6) % 8 === k) spark(x, 33, 6);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return theater_seats_mono;
},
function(){
const yuanyang_tea_mono = (() => {
  // 珈琲と紅茶の鴛鴦茶 1bit 12fps 48コマ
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
    const ph = f * Math.PI * 2 / 48;
    // 受け皿
    ell(32, 57, 28, 7.5, (x, y) => Math.hypot((x - 32) / 28, (y - 57) / 7.5) > 0.82 ? (y < 57 ? W : 0.6) : 0.82);
    ell(32, 56, 20, 4.5, 0.4, { line: 0 });
    // 持ち手
    shape(46, 36, 62, 54, (x, y) => {
      const r = Math.hypot((x - 50) / 11, (y - 45) / 9);
      return r <= 1 && r > 0.55 ? (y < 44 ? (r > 0.82 ? W : 0.8) : 0.5) : null;
    });
    // 厚手のカップ
    shape(13, 36, 51, 59, (x, y) => {
      const v = Math.max(0, y - 36) / 22;
      const half = 19 - 6 * v * v;
      const k = (x - 32) / half;
      if (Math.abs(k) > 1 || y > 55 + 3 * Math.sqrt(1 - k * k)) return null;
      const c = 3 * Math.sqrt(1 - k * k);
      if (y > 46 + c && y < 50 + c) {
        if (y < 46.7 + c || y > 49.3 + c) return B;
        return k < -0.4 ? 0.55 : k < 0.5 ? 0.35 : 0.14;
      }
      return k < -0.7 ? 0.85 : k < -0.45 ? W : k < 0.25 ? 0.93 : k < 0.7 ? 0.7 : 0.45;
    });
    // 緑の縁と渦巻く液面
    ell(32, 36, 20.5, 8, (x, y) => x < 26 ? 0.55 : x < 42 ? 0.35 : 0.2);
    ell(32, 36, 17, 5.8, B, { line: 1.5, ink: W });
    shape(15, 30, 49, 42, (x, y) => {
      const nx = (x - 32) / 15.6, ny = (y - 36.4) / 4.8;
      const r = Math.hypot(nx, ny);
      if (r > 1) return null;
      const w = Math.sin(Math.atan2(ny, nx) * 2 + r * 8 - ph * 3);
      return w > 0.65 ? W : w > 0.2 ? 0.72 : w > -0.4 ? 0.38 : 0.14;
    }, { line: 0 });
    // 二つの注ぎ口
    for (const s of [-1, 1]) {
      seg(32 + s * 25, 7, 32 + s * 16, 11, 5.2, 3, (x, y) => y < 7.6 ? (s < 0 ? 0.85 : 0.55) : y < 11 ? (s < 0 ? 0.55 : 0.32) : 0.18);
      seg(32 + s * 16, 11, 32 + s * 12.5, 14, 2, 1.5, 0.5);
      line(32 + s * 25, 3.6, 32 + s * 18, 8, W);
    }
    // 注がれる流れ（濃茶・紅茶・乳）
    const stream = (x0, y0, x1, y1, a, b, w, k) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        pts.push([x0 + (x1 - x0) * u + Math.sin(u * 9 - ph * 6 + k) * 0.6, y0 + (y1 - y0) * u * u]);
      }
      stroke(pts, w, s => (((s - f) % 8) + 8) % 8 < 5 ? a : b, { line: 1.5 });
    };
    stream(19, 14, 27, 35, 0.12, 0.45, 1.6, 0);
    stream(45, 14, 37, 35, 0.6, 0.85, 1.6, 2);
    stream(32, 6, 32, 33, W, 0.82, 1.1, 4);
    ell(32, 5, 4.2, 2.6, [0.5, 1.2]);
    // はねと湯気
    for (const [x, k] of [[27, 0], [37, 8]]) {
      const p = ((f + k) % 12) / 12;
      for (const s of [-1, 1]) dot(x + s * (3 + p * 3), 34 - Math.sin(p * Math.PI) * 4, 1.3, W);
    }
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      puff(32 + side * (16 + Math.sin(p * 7) * 2 + p * 3), 30 - p * 13, 1 + Math.sin(p * Math.PI) * 2.2, [0.65, 1.15]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return yuanyang_tea_mono;
},
function(){
const geoboard_mono = (() => {
  // 輪ゴムの図形ボード 1bit 12fps 48コマ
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
    // 木の板
    rect(5, 5, 58, 52, (x, y) => x < 6.6 || y < 6.6 ? W : Math.sin(y * 0.8 + Math.sin(x * 0.15) * 2) > 0.88 ? 0.55 : 0.88);
    rect(5, 57, 58, 6, (x, y) => y < 59.6 ? 0.4 : 0.18);
    const at = i => 10 + i * 12;
    const py = j => 9 + j * 11;
    const band = (pts, tone, r) => stroke(pts.concat([pts[0]]), r, tone, { line: 1.5 });
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        ell(at(i) + 0.6, py(j) + 1.2, 2, 1.8, B, { line: 0 });
        ell(at(i), py(j), 1.8, 1.8, [0.5, 1.4], { line: 1.5 });
      }
    }
    // 四隅の小さな輪ゴム（斜め縞と点々）
    band([[at(0), py(0)], [at(1), py(0)], [at(0), py(1)]], (s) => (s % 2.4) < 1.2 ? B : 0.7, 1.05);
    band([[at(3), py(4)], [at(4), py(3)], [at(4), py(4)]], 0.35, 1.05);
    // 三角から星へ
    const t = (f + 24) % 48;
    let m;
    if (t < 8) m = 0;
    else if (t < 20) {
      const u = (t - 8) / 12;
      m = 1 - Math.pow(1 - u, 2) * Math.cos(u * Math.PI * 2.5);
    } else if (t < 40) m = 1 + 0.13 * Math.sin((t - 20) * 1.4) * Math.exp(-(t - 20) / 6);
    else m = 1 - (t - 40) / 8;
    m = Math.min(m, 1.12);
    const cx = 34, cy = 32;
    const tri = [[34, 10], [57, 50], [11, 50]];
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26;
      const dx = Math.cos(a), dy = Math.sin(a);
      let best = 99;
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = tri[k], [x1, y1] = tri[(k + 1) % 3];
        const den = dx * (y1 - y0) - dy * (x1 - x0);
        if (!den) continue;
        const s = ((x0 - cx) * (y1 - y0) - (y0 - cy) * (x1 - x0)) / den;
        const q = ((x0 - cx) * dy - (y0 - cy) * dx) / den;
        if (s > 0 && q >= -0.001 && q <= 1.001 && s < best) best = s;
      }
      const fx = cx + dx * best, fy = cy + dy * best;
      pts.push([fx + (cx + dx * r - fx) * m, fy + (cy + dy * r - fy) * m]);
    }
    band(pts, (s, side) => side < -0.35 ? W : side > 0.45 ? B : 0.2, 1.8);
    for (let i = 0; i < 10; i += 2) {
      ell(pts[i][0], pts[i][1], 2.4, 2.4, [0.4, 1.4]);
      dot(pts[i][0], pts[i][1], 1, B);
    }
    if (t >= 18 && t < 30) {
      spark(9, 33, t % 4 < 2 ? 6 : 4);
      spark(59, 22, t % 4 < 2 ? 4 : 6);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return geoboard_mono;
}
]);
