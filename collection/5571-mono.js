window.pixelBatch("5571-mono",[
function(){
const speed_skate_mono = (() => {
  // スピードスケートの滑走 1bit 12fps 48コマ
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

  function scene(fr) {
    const ph = fr * Math.PI * 2 / 24 + Math.PI / 2;
    const s = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * 1.6;
    const hip = [28, 33 + bob], sho = [45, 27 + bob];
    // 氷
    ell(34, 61, 31, 4, (x, y, px, py) => y < 60 ? W : (px + py * 3) % 9 < 2 ? 0.45 : 0.82);
    for (let k = 0; k < 5; k++) {
      const x = 60 - ((fr * 3 + k * 13) % 54);
      line(x, 60.4 + (k % 3), x + 4, 60.4 + (k % 3), 0.2);
    }
    // 脚：e=0 体の下で支える / 1 後ろへ蹴り切る
    const leg = (e, near) => {
      const foot = [38 - e * 29, 54 - e * 6];
      const knee = [42 - e * 20, 45 + bob - e];
      seg(hip[0], hip[1] + 1, knee[0], knee[1], 6, 3.8, (x, y, a, b, u, side) => near ? (side < -0.3 ? 0.55 : 0.3) : (side < -0.3 ? 0.25 : 0.1));
      seg(knee[0], knee[1], foot[0], foot[1], 3.4, 2.2, near ? 0.2 : 0.08);
      line(knee[0] - 1.2, knee[1] + 1, foot[0] - 1, foot[1] - 0.5, near ? W : 0.6, near ? 2 : 1);
      seg(foot[0] - 1, foot[1], foot[0] + 4, foot[1] + 1, 2.8, 2, near ? 0.75 : 0.35);
      rect(foot[0] - 1, foot[1] + 2, 1.8, 2.4, B, { line: 0 });
      rect(foot[0] + 4, foot[1] + 2, 1.8, 2.4, B, { line: 0 });
      rect(foot[0] - 5, foot[1] + 4.2, 14, 1.6, W, { line: 1.5 });
    };
    const arm = (swing, near) => {
      const elbow = [sho[0] - 8 + swing * 9, sho[1] + 7 - Math.abs(swing) * 5];
      const hand = [elbow[0] - 6 + swing * 12, elbow[1] + 4 - swing * swing * 7 - (swing < 0 ? -5 * swing : 0)];
      seg(sho[0] - 1, sho[1] + 1, elbow[0], elbow[1], 3.8, 2.6, near ? 0.75 : 0.18);
      seg(elbow[0], elbow[1], hand[0], hand[1], 2.6, 1.9, near ? 0.92 : 0.35);
      ell(hand[0], hand[1], 2.6, 2.6, near ? [0.05, 0.55] : 0.08);
    };
    const a = 0.5 + 0.5 * s;
    arm(-s, false);
    leg(1 - a, false);
    // 胴体（白い上身と黒い脇線）
    seg(hip[0], hip[1], sho[0], sho[1], 8, 7.5, (x, y) => {
      const v = (y - hip[1]) + (x - hip[0]) * 0.35;
      return v < -4 ? W : v < 0 ? 0.85 : v < 4 ? 0.6 : 0.35;
    });
    seg(hip[0] + 2, hip[1] + 4, sho[0] - 1, sho[1] + 4, 1.6, 1.6, B, { line: 0 });
    seg(hip[0] + 1, hip[1] - 1, sho[0] - 3, sho[1] - 2, 0.6, 0.6, 0.25, { line: 0 });
    ell(hip[0], hip[1] + 1, 7, 6.5, [0.05, 0.45]);
    leg(a, true);
    // 頭巾と顔
    const hx = 52, hy = 20 + bob;
    ell(hx, hy, 9, 8.5, [0.08, 0.8]);
    seg(hx - 7.6, hy - 1.6, hx + 1, hy - 7.4, 0.8, 0.8, W, { line: 0 });
    ell(hx + 3.5, hy + 2.5, 5.5, 4.8, [0.75, 1.2]);
    rect(hx + 0.6, hy - 1.2, 9.2, 3.2, B);
    line(hx + 2, hy - 0.4, hx + 4, hy - 0.4, W);
    dot(hx + 7, hy - 0.2, 1, W);
    line(hx + 5.6, hy + 5, hx + 7.6, hy + 4.8, B, 2);
    arm(s, true);
    // 蹴り上げる氷の粉
    for (let k = 0; k < 16; k++) {
      const p = ((fr + k * 3) % 12) / 12;
      const x = 24 - p * 19 + (k % 4) * 2, y = 58 - Math.sin(p * Math.PI) * (4 + (k % 5) * 3);
      if (k % 3 === 0) puff(x, y, 1.2, W);
      else { dot(x, y, 1.8, B); dot(x, y, 0.6, W); }
    }
    // 風の線
    for (let k = 0; k < 3; k++) {
      const x = 16 - ((fr * 2 + k * 4) % 12);
      line(Math.max(2.5, x), 16 + k * 7, x + 7, 16 + k * 7, B, 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return speed_skate_mono;
},
function(){
const bobotie_mono = (() => {
  // 南アフリカのボボティ 1bit 12fps 48コマ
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
    // 皿
    ell(34, 47, 31, 16, [0.2, 0.75]);
    ell(34, 43, 30, 14, (x, y) => Math.hypot((x - 34) / 30, (y - 43) / 14) > 0.93 ? W : 0.82);
    ell(34, 43, 25.5, 11.4, 0.3, { line: 0 });
    // ひき肉の層
    ell(34, 43, 23, 11, (x, y, px, py) => {
      const h = (Math.floor(px / 3) * 7 + Math.floor(py / 2) * 13 + Math.floor(px / 3) * Math.floor(py / 2)) % 9;
      return h < 3 ? 0.08 : h < 6 ? 0.28 : 0.55;
    });
    // 黄色い卵の層
    ell(34, 39, 22.5, 10.5, 0.55);
    ell(34, 37.5, 22, 10, [0.55, 1.25], { line: 1.5 });
    for (const [x, y, rx] of [[22, 36, 4], [44, 40, 5], [38, 32, 3], [27, 43, 3], [50, 35, 2.5]]) {
      ell(x, y, rx, rx * 0.55, 0.6, { line: 0 });
      ell(x, y, rx * 0.55, rx * 0.3, 0.3, { line: 0 });
    }
    // ぷくっと膨らむ泡
    [[30, 34, 0], [47, 36, 16], [20, 41, 32], [35, 43, 8]].forEach(([x, y, k]) => {
      const p = ((f + k) % 24) / 24;
      if (p < 0.75) {
        const r = 1.2 + p * 3;
        ell(x, y - p * 1.5, r, r * 0.75, [0.6, 1.35], { line: 1.5 });
        dot(x - r * 0.35, y - p * 1.5 - r * 0.3, 1, W);
      } else {
        for (const d of [-1, 1]) dot(x + d * 4, y - 3, 1.5, B);
      }
    });
    // 月桂葉
    const leaf = (x, y, a, len) => {
      xf(a, x, y);
      poly([[x - len, y], [x - len * 0.4, y - 4], [x + len * 0.3, y - 3.5], [x + len, y], [x + len * 0.3, y + 3.5], [x - len * 0.4, y + 4]], (px, py) => py < y ? 0.45 : 0.18);
      seg(x - len - 2, y, x + len * 0.7, y, 0.45, 0.45, W, { line: 0 });
      for (const d of [-3, 1]) {
        seg(x + d, y, x + d + 3, y - 2.2, 0.35, 0.35, 0.85, { line: 0 });
        seg(x + d, y, x + d + 3, y + 2.2, 0.35, 0.35, 0.7, { line: 0 });
      }
      xf();
    };
    leaf(30, 37, -0.5, 9);
    leaf(41, 37, 0.45, 8);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const x0 = 19 + k * 15, top = k === 1 ? 6 : 11;
      let run = [];
      for (let y = top; y <= 27; y++) {
        if (y < 27 && (y + f + k * 5) % 16 <= 11) run.push([x0 + Math.sin(y * 0.45 + ph * 4 + k * 2) * 2.4, y]);
        else {
          if (run.length > 2) stroke(run, 0.9, W, { line: 2 });
          run = [];
        }
      }
    }
    if (f % 24 < 8) spark(10, 40, 4);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return bobotie_mono;
},
function(){
const egg_cooker_mono = (() => {
  // 蒸気のゆで卵器 1bit 12fps 48コマ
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
    const on = f % 24 < 14;
    // 透明な丸ふた
    shape(9, 11, 59, 44, (x, y) => {
      const nx = (x - 34) / 24.5, ny = (y - 41) / 28;
      if (y > 42 || nx * nx + ny * ny > 1) return null;
      const d = nx * nx + ny * ny;
      return d > 0.86 ? W : d > 0.78 ? 0.55 : 0.82;
    });
    const egg = (x, y) => {
      const j = Math.floor((f + x) / 3) % 8 === 0 ? -0.8 : 0;
      ell(x, y + j, 5.6, 7, [0.45, 1.45]);
      ell(x - 2, y - 3 + j, 1.2, 1.8, W, { line: 0 });
    };
    egg(24, 29);
    egg(34, 26);
    egg(44, 29);
    ell(34, 41, 23, 5, [0.15, 0.6]);
    egg(17, 34);
    egg(28, 36);
    egg(40, 36);
    egg(51, 34);
    // 卵の受け縁
    shape(10, 39, 58, 46, (x, y) => {
      const k = (x - 34) / 24;
      if (Math.abs(k) > 1) return null;
      const top = 39 + 3 * Math.sqrt(1 - k * k);
      return y >= top && y < top + 3 ? (y < top + 1.2 ? W : 0.6) : null;
    }, { line: 1.5 });
    // ふたの反射
    const arc = (a0, a1, rx, ry, th) => {
      for (let a = a0; a < a1; a += 0.06) line(34 + Math.cos(a) * rx, 41 + Math.sin(a) * ry, 34 + Math.cos(a + 0.06) * rx, 41 + Math.sin(a + 0.06) * ry, W, th);
    };
    arc(3.35, 4.35, 21.5, 25, 2);
    arc(3.5, 4.0, 18.5, 22, 1);
    arc(5.5, 6.0, 21.5, 25, 1);
    // 本体
    shape(9, 43, 59, 63, (x, y) => {
      const k = (x - 34) / 25;
      if (Math.abs(k) > 1) return null;
      const curve = Math.sqrt(1 - k * k);
      const top = 42 + 4 * curve, bot = 58 + 4 * curve;
      if (y < top || y > bot) return null;
      if (y < top + 1.6) return W;
      if (y > bot - 2.4) return y > bot - 1.8 ? 0.2 : B;
      return k < -0.75 ? 0.5 : k < -0.45 ? 0.92 : k < 0.2 ? 0.7 : k < 0.65 ? 0.5 : k < 0.88 ? 0.3 : 0.14;
    });
    rect(24, 50.6, 21, 9, W, { line: 1.5 });
    rect(25.2, 51.8, 18.6, 6.6, 0.2, { line: 0 });
    ell(30, 55.2, 3, 3, on ? W : [0.05, 0.45], { line: 1.5 });
    dot(29.2, 54.4, 0.8, W);
    for (let k = 0; k < 3; k++) rect(36, 53 + k * 2, 7, 1, W, { line: 0 });
    if (on) {
      for (const [dx, dy] of [[-4.6, 0], [0, -4.6], [0, 4.4], [4.6, -3.4], [-3.4, -3.4]]) dot(30 + dx, 55.2 + dy, 1, W);
    }
    // 蒸気の穴
    rect(29, 9, 11, 6, x => x < 31 ? 0.55 : x < 33.5 ? 0.95 : x < 37 ? 0.45 : 0.2);
    rect(32, 10.2, 5, 1.8, B, { line: 0 });
    for (let k = 0; k < 6; k++) {
      const p = ((f + k * 8) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      puff(34 + side * p * 18 + Math.sin(p * 8 + k) * 2, 8 - Math.sin(p * Math.PI) * 3 + p * 5, 1.2 + p * 2.6, [0.65, 1.15]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return egg_cooker_mono;
},
function(){
const ink_cartridge_mono = (() => {
  // 万年筆の替えインク筒 1bit 12fps 48コマ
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
  // 湯気や煙のかたまり
  function puff(x, y, r, tone = [0.7, 1.2]) {
    ell(x, y, r, r, tone, { line: 1.5 });
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const metal = x0 => x => {
      const v = (x - x0) / 11;
      return v < 0.18 ? 0.5 : v < 0.4 ? W : v < 0.68 ? 0.6 : 0.25;
    };
    const tube = (x, y, h, level, neckDown, bubbles) => {
      // 透明な胴
      const glass = px => px < x - 4.6 ? W : px > x + 5 ? 0.6 : 0.9;
      ell(x, y + 3, 7, 4, glass);
      ell(x, y + h - 3, 7, 4, glass);
      rect(x - 7, y + 3, 14, h - 6, glass, { line: 0 });
      line(x - 7.4, y + 3, x - 7.4, y + h - 3, B, 2);
      line(x + 7.3, y + 3, x + 7.3, y + h - 3, B, 2);
      // インク
      const top = y + level;
      const wave = px => top + Math.sin(px * 0.6 + ph * 3 + x) * 0.8;
      shape(x - 5, top - 1, x + 5, y + h - 2, (px, py) => {
        if (py < wave(px)) return null;
        if (py > y + h - 4 && Math.abs(px - x) > 3) return null;
        if (py < wave(px) + 1.3) return W;
        return px < x - 3 ? 0.4 : px < x - 1 ? 0.55 : px < x + 3 ? 0.18 : 0.08;
      }, { line: 1.5 });
      if (bubbles) {
        for (let k = 0; k < 4; k++) {
          const p = ((f + k * 12) % 48) / 48;
          const by = y + h - 6 - p * (h - level - 8);
          const bx = x + Math.sin(p * 10 + k * 2) * 2;
          const r = k % 2 ? 1.5 : 2.2;
          ell(bx, by, r, r, W, { line: 1 });
          dot(bx + 0.3, by + 0.3, r > 2 ? 2 : 1, 0.25);
        }
      }
      line(x - 3.6, y + 5, x - 3.6, y + h - 8, W, 2);
      line(x - 3.6, y + h - 5.4, x - 3.6, y + h - 4.2, W, 2);
      if (neckDown) {
        rect(x - 5, y + h - 1, 11, 4, metal(x - 5));
        rect(x - 3, y + h + 3, 7, 4, metal(x - 5));
      } else {
        rect(x - 5, y - 2, 11, 4, metal(x - 5));
        rect(x - 3, y - 6, 7, 4, metal(x - 5));
        ell(x, y - 6, 2.6, 1.6, [0.5, 1.3], { line: 1.5 });
      }
    };
    tube(12, 27, 34, 8, false, false);
    tube(56, 27, 34, 13, false, false);
    tube(34, 5, 34, 12, true, true);
    // 落ちる雫
    const t = f % 24;
    if (t < 8) {
      const r = 1 + t * 0.25;
      ell(34, 46.4 + r, r, r + 0.4, [0.1, 0.6]);
    } else if (t < 16) {
      const y = 49 + (t - 8) * (t - 8) * 0.18;
      poly([[34, y - 5], [36.2, y - 0.6], [31.8, y - 0.6]], 0.3);
      ell(34, y, 2.6, 2.8, [0.1, 0.75]);
      dot(33, y - 0.8, 1, W);
    }
    const splash = t >= 16 && t < 21;
    ell(34, 61, splash ? 9.5 : 8, 3, [0.05, 0.6]);
    line(29, 60, 32, 59.6, W);
    if (splash) {
      const s = t - 15;
      for (const d of [-1, 1]) {
        puff(34 + d * (4 + s), 59 - s + s * s * 0.15, 1, 0.25);
        puff(34 + d * (2 + s), 58 - s * 1.6 + s * s * 0.2, 0.9, 0.5);
      }
    }
    if (f % 16 < 6) spark(21, 13, 5);
    if (f % 16 > 8) spark(49, 9, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return ink_cartridge_mono;
},
function(){
const road_stud_mono = (() => {
  // 夜道の自発光びょう 1bit 12fps 48コマ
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
    const beam = f >= 28 && f < 42;
    const full = f >= 31 && f < 39;
    const on = f % 12 < 7;
    // 夜の路面（砂利の粒）
    shape(3, 30, 65, 63, (x, y, px, py) => {
      const nx = (x - 34) / 31, ny = (y - 45) / 17;
      if (Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.6) > 1) return null;
      const h = (Math.floor(px / 2) * 37 + Math.floor(py / 2) * 91 + Math.floor(px / 2) * Math.floor(py / 2)) % 23;
      return h < 2 ? 0.75 : h === 3 ? W : h < 8 ? 0.06 : full ? 0.4 : 0.2;
    });
    for (const x0 of [4, 58.5]) rect(x0, 43, 5.5, 4, (x, y) => y < 45 ? W : 0.65, { line: 1.5 });
    // 金属の鋲
    ell(34, 47, 24, 12, [0.15, 0.6]);
    ell(34, 44, 23, 11.5, (x, y) => x + y * 1.6 < 92 ? 0.85 : x + y * 1.6 < 116 ? 0.65 : 0.45);
    shape(11, 28, 57, 45, (x, y) => {
      const nx = (x - 34) / 19, ny = (y - 42) / 16;
      const d = nx * nx + ny * ny;
      if (y > 42 || d > 1) return null;
      const k = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return k > 0.86 ? W : k > 0.66 ? 0.85 : k > 0.4 ? 0.62 : k > 0.15 ? 0.4 : 0.22;
    });
    // 橙の灯（反射板）
    poly([[20, 39], [25, 33], [43, 33], [48, 39], [46, 49], [22, 49]], 0.2);
    poly([[23, 39], [26, 36], [42, 36], [45, 39], [43, 46], [25, 46]], (x, y) => {
      const d = Math.hypot((x - 34) / 11, (y - 41) / 6);
      const grid = (x % 3.4) < 0.7;
      if (full) return d < 0.9 ? W : 0.8;
      if (on) return grid ? 0.45 : d < 0.45 ? W : d < 0.8 ? 0.8 : 0.55;
      return grid ? B : y < 39 ? 0.35 : 0.14;
    }, { line: 1.5 });
    line(27, 38, 32, 38, full || on ? W : 0.8, 2);
    for (const [x, y] of [[15, 45], [53, 45], [34, 53], [22, 51], [46, 51]]) {
      ell(x, y, 1.7, 1.5, [0.4, 1.4], { line: 1.5 });
    }
    // 点滅の光
    if (on && !beam) {
      for (const dx of [-1, 0, 1]) {
        const r = f % 12 < 3 ? 0 : 1.2;
        const ux = dx * 0.72, uy = dx ? -0.7 : -1;
        seg(34 + ux * (19 + r), 36 + uy * (13 + r), 34 + ux * (24 + r), 36 + uy * (18 + r), 0.8, 0.8, W, { line: 2 });
      }
      spark(28, 39, 2);
    }
    // 車の光
    if (beam) {
      const u = (f - 28) / 14;
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 15; i++) {
          const x = 4 + i + k * 5, y = 6 + i * 1.1 - k;
          if ((i + f * 2) % 7 < 4) line(x, y, x + 1, y + 1.1, B, 2);
        }
      }
      if (full) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          const len = (i % 2 ? 14 : 22) - (f % 2) * 2;
          const x0 = 34 + Math.cos(a) * 11, y0 = 41 + Math.sin(a) * 9;
          const x1 = Math.max(3, Math.min(65, 34 + Math.cos(a) * len * 1.3)), y1 = Math.max(4, Math.min(63, 41 + Math.sin(a) * len));
          seg(x0, y0, x1, y1, 1.3, 0.4, W, { line: 1.5 });
        }
        spark(34, 33, 10);
      }
      spark(15 + u * 40, 35 - Math.sin(u * Math.PI) * 4, full ? 7 : 4);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % N) + N) % N);
    return present();
  };
})();
return road_stud_mono;
},
function(){
const pixiu_mono = (() => {
  // 財を食べる瑞獣ひきゅう 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function coin(x, y, w) {
    ell(x, y, w, 3.6, ball(0.6, 1.1));
    if (w > 2.4) { rect(x - 0.5, y - 1, 2, 3, "K", 0); }
  }
  // 鱗(半円の列)
  function scales(list) {
    for (const [x, y] of list) curve([[x - 1.8, y], [x - 1, y + 1.3], [x, y + 1.6], [x + 1, y + 1.3], [x + 1.8, y]], "K", 1.3);
  }
  function scene(f) {
    const p = f / N, wag = Math.sin(p * TAU * 2);
    const gulp = f % 16, full = gulp >= 9 ? Math.sin((gulp - 9) / 7 * Math.PI) : 0;
    const tx = 8.5 + wag * 1.5, ty = 27 - Math.abs(wag) * 2;
    path([[18, 52], [9, 50], [7, 41], [tx + 1, 34], [tx + 2, ty]], 3.2, 2, tube(0.15, 0.85));
    part(() => { ell(tx + 3, ty - 2, 4.5, 5, ball(0.55, 1.15)); ell(tx + 5, ty - 6, 2, 3, "W"); });
    curve([[tx + 1, ty + 1], [tx + 3, ty - 2], [tx + 5, ty - 5]], "K", 1.3);
    curve([[tx + 3, ty + 2], [tx + 5, ty - 1], [tx + 6, ty - 3]], "K", 1.3);
    part(() => { seg(34, 46, 36, 59, 3.5, 3, 0.2); ell(38, 60, 4, 2.5, 0.3); });
    ell(29, 45, 15 + full * 1.5, 11.5 + full * 1.5, ball(0.05, 0.85));
    scales([[22, 41], [27, 39], [33, 40], [19, 45], [25, 44], [31, 45]]);
    ell(34, 50, 8 + full * 2.5, 5.5 + full * 2, ball(0.65, 1.2));
    for (let k = 0; k < 3; k++) line(30 + k * 4, 47 - full, 29 + k * 4, 54 + full, "K", 1.4);
    ell(20, 50, 8, 8.5, ball(0.1, 0.95));
    curve([[16, 47], [20, 45], [24, 48]], "K", 1.3);
    ell(24, 59.5, 6, 3, ball(0.5, 1));
    part(() => { seg(43, 45, 45, 59, 4, 3.2, tube(0.3, 1.1)); ell(47, 60, 5, 3, 0.85); });
    for (const x of [46, 49, 23, 26]) line(x, 60.5, x, 62.5, "K", 1.6);
    // 翼
    const lift = Math.sin(p * TAU * 2) * 2;
    poly([[34, 40], [14, 20 - lift], [20, 27 - lift], [13, 29 - lift], [20, 33], [15, 37], [23, 39], [22, 43], [32, 45]], (u, v) => 1.15 - u * 0.55 - v * 0.15);
    line(32, 41, 16, 22 - lift, "K", 2);
    line(30, 42, 16, 30 - lift, "K", 2);
    line(29, 43, 18, 37, "K", 2);
    // たてがみと頭
    part(() => { for (const q of [[38, 25], [35, 31], [37, 37], [41, 41], [46, 43]]) ell(q[0], q[1], 5, 5, ball(0.5, 1.15)); });
    for (const q of [[38, 25], [35, 31], [37, 37], [41, 41]]) curve([[q[0] + 3, q[1] - 2], [q[0] - 1, q[1]], [q[0] - 1, q[1] + 3]], "K", 1.4);
    const nod = gulp < 8 ? 0 : 1;
    ell(46, 30 + nod, 11, 10.5, ball(0.2, 1.05));
    path([[45, 21 + nod], [42, 13 + nod], [36, 9 + nod]], 2.8, 0.8, tube(0.6, 1.2));
    for (const q of [[44, 18], [41.5, 13.5], [39, 11]]) line(q[0] - 1.6, q[1] + 1 + nod, q[0] + 1.6, q[1] - 1 + nod, "K", 1.2);
    poly([[36, 27], [33, 18], [42, 23]], 0.6);
    line(36, 22, 39, 25, "K", 1.4);
    const open = gulp < 8 ? 4 : gulp < 10 ? 1 : 0;
    ell(54, 36 + nod + open * 0.6, 7, 3.2, ball(0.4, 1.1));
    if (open > 1) {
      poly([[47, 34], [62, 31], [59, 38], [50, 39]], "K");
      ell(54, 37, 4, 1.6, 0.55, 0);
      poly([[57, 32], [59, 32], [58, 35]], "W", 0);
      poly([[56, 38.5], [58, 38.5], [57, 36]], "W", 0);
    }
    ell(55, 31 + nod, 7.5, 3.8, ball(0.55, 1.15));
    ell(60, 29 + nod, 1.5, 1.3, "K", 0);
    ell(48, 26 + nod, 2.8, 3, "W", 1.8);
    ell(48.6, 26.3 + nod, 1.3, 1.9, "K", 0);
    ell(48, 25.4 + nod, 0.6, 0.6, "W", 0);
    line(43.5, 22 + nod, 52, 23.5 + nod, "K", 2.6);
    if (gulp < 8) {
      const t = gulp / 8;
      coin(59 - t * 4, 12 + t * t * 23, Math.max(1, 3.6 * Math.abs(Math.cos(t * Math.PI * 1.5))));
    }
    coin(56, 59, 4);
    if (full > 0.5) { spark(60, 44, 3); spark(7, 57, 2); }
    if (f % 24 < 6) spark(56, 15, 3);
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pixiu_mono;
},
function(){
const hikeshi_matoi_mono = (() => {
  // 火消しの纏持ち 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const p = f / N, sw = Math.sin(p * TAU * 2), sw2 = Math.sin(p * TAU * 2 - 1.2);
    // 瓦屋根
    poly([[4, 62], [16, 50], [52, 50], [64, 62]], tb(0.55, 0.2));
    for (let x = 8; x < 64; x += 7) {
      line(34 + (x - 34) * 0.6, 52, x, 62, "K", 2.4);
      line(35.3 + (x - 34) * 0.6, 52, x + 1.6, 61, "W", 1.3);
    }
    part(() => { rect(15, 48, 39, 3, 0.7); ell(15, 49, 3, 3, ball(0.3, 1)); ell(53, 49, 3, 3, ball(0.3, 1)); });
    line(17, 48, 51, 48, "W", 1.4);
    const topx = 23 + sw * 8, topy = 13 + Math.abs(sw) * 2;
    const hx = 29 + sw * 2, hy = 38;
    seg(topx, topy, hx + (hx - topx) * 0.55, hy + (hy - topy) * 0.45, 1.3, 1.3, tube(0.4, 1.1), 2);
    // 馬簾
    const fx0 = topx + (hx - topx) * 0.2, fy0 = topy + (hy - topy) * 0.2;
    for (let k = -4; k <= 4; k++) {
      const ex = fx0 + k * 3.3 - sw2 * (7 - Math.abs(k) * 0.6), ey = fy0 + 13 - Math.abs(k) * 1.5 - Math.abs(sw2) * Math.abs(k) * 0.5;
      path([[fx0 + k * 0.7, fy0], [fx0 + k * 2.8 - sw2 * 2, fy0 + 3], [ex, ey]], 1.2, 1.1, "W", 1.8);
    }
    ell(fx0, fy0 - 1, 5, 2.5, "K");
    line(fx0 - 3, fy0 - 2, fx0 + 2, fy0 - 2, "W", 1.3);
    ell(topx, topy, 6.5, 6, ball(0.6, 1.25));
    rect(topx - 1, topy - 6, 3, 12, "K", 0);
    rect(topx - 6, topy - 1, 12, 3, "K", 0);
    ell(topx, topy - 7.5, 2, 2, ball(0.3, 1.1));
    // 脚
    part(() => { seg(41, 45, 35, 52, 3, 2.3, 0.18); seg(35, 52, 34, 57, 2.2, 2, 0.18); ell(33, 58, 3.5, 1.8, "K"); });
    part(() => { seg(46, 45, 53, 51, 3.2, 2.5, tube(0.1, 0.6)); seg(53, 51, 53, 57, 2.3, 2, tube(0.1, 0.6)); ell(54, 58, 3.8, 1.8, "K"); });
    line(31, 57.5, 34, 57.5, "W", 1.2); line(53, 57.5, 56, 57.5, "W", 1.2);
    // 刺し子半纏
    poly([[37, 31], [49, 30], [53, 47], [46, 49], [36, 47]], lr(0.35, 0.05));
    for (let y = 33.5; y < 46; y += 2.6) for (let x = 39; x < 50; x += 3) line(x, y, x + 1, y, "W", 1.6);
    line(40, 31, 45.5, 40, "W", 3.4); line(41.2, 31, 46.5, 40, "K", 1);
    rect(37, 42, 15, 3, "W", 1.8);
    line(37, 43, 51, 43, "K", 1.2);
    for (let x = 38; x < 52; x += 3) rect(x, 47, 2, 2, "W", 0);
    // 頭
    ell(44, 23, 7, 7, ball(0.75, 1.25));
    poly([[37, 21], [38, 16], [44, 14], [50, 17], [52, 24], [49, 22], [46, 20]], "K");
    curve([[41, 17], [46, 16], [49, 19]], "W", 1.2);
    seg(38, 19, 50, 19, 1.6, 1.6, "W", 2);
    path([[50, 19], [55, 20 + sw], [57, 24 + sw * 2]], 1.4, 0.8, "W", 1.8);
    line(38.5, 22, 41, 22.4, "K", 1.6); line(43.5, 22.4, 46, 22, "K", 1.6);
    ell(40, 23.6, 0.8, 0.9, "K", 0); ell(45, 23.6, 0.8, 0.9, "K", 0);
    line(40, 27, 43, 27, "K", 1.6);
    // 腕
    part(() => { seg(47, 33, 43, 40, 3, 2.3, tube(0.1, 0.55)); });
    part(() => { seg(43, 40, hx + 3, hy + 6, 2.3, 1.8, tube(0.7, 1.2)); ell(hx + 1.5, hy + 4, 2.6, 2.4, "W"); });
    part(() => { seg(39, 33, 34, 37, 3, 2.3, tube(0.1, 0.55)); });
    part(() => { seg(34, 37, hx + 1, hy - 1, 2.2, 1.8, tube(0.7, 1.2)); ell(hx, hy - 1, 2.6, 2.4, "W"); });
    line(hx - 1.5, hy - 1, hx + 2, hy - 0.5, "K", 1.1); line(hx, hy + 4, hx + 3.5, hy + 4.5, "K", 1.1);
    // 火の粉
    for (let k = 0; k < 9; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 52 + (k * 7) % 12 - t * 6 + Math.sin(t * TAU + k) * 2, y = 48 - t * (26 + (k % 3) * 8);
      const r = t < 0.4 ? 1.1 : t < 0.7 ? 0.8 : 0.5;
      ell(x, y, r, r, "W", 1.6);
    }
    if (f % 16 < 8) spark(9, 46, 2.5); else spark(60, 13, 2.5);
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hikeshi_matoi_mono;
},
function(){
const receipt_printer_mono = (() => {
  // レシート発行機 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function strip(bx, by, h, wob, rot) {
    const L = [], R = [], mid = [];
    for (let j = 0; j <= h; j++) {
      const t = j / 34, off = Math.sin(t * 4 + wob) * t * 2.2 + rot * (j - h / 2);
      L.push([bx - 8 + off, by - j]); R.push([bx + 8 + off, by - j]); mid.push(off);
    }
    poly(L.concat(R.reverse()), u => (u < 0.12 ? 0.82 : 1.2), 2.2);
    for (let j = 0; j < h; j++) {
      const k = h - 1 - j;
      if (k % 4 === 2 && k > 2) {
        const len = [11, 7, 9, 12, 6, 10, 8, 11][(k >> 2) % 8], o = mid[j];
        line(bx - 6 + o, by - j, bx - 3 + o, by - j, "K", 2.2);
        line(bx - 1.4 + o, by - j, bx - 6.6 + len + o, by - j, "K", 2.2);
      }
    }
  }
  function scene(f) {
    const t = (f + 24) % N;
    poly([[8, 45], [15, 38], [53, 38], [60, 45]], tb(0.75, 0.45));
    rect(8, 45, 53, 17, lr(0.3, 0.02));
    line(10, 46, 58, 46, "W", 2);
    line(10, 59, 58, 59, "K", 3);
    rect(20, 39, 29, 3, "K", 1.5);
    if (t < 34) {
      const h = Math.min(32, Math.floor(t / 2) * 2 + 2);
      strip(34, 40, h, t < 30 ? f * 0.15 : 4.5, 0);
      if (t < 30 && t % 3 === 0) { spark(14, 34, 2); spark(55, 32, 2); }
    } else {
      const k = t - 34;
      strip(34 + k * 0.7, 37 - k * 0.45, Math.floor(Math.max(8, 30 - k * 1.2)), 4.5 + k * 0.7, Math.sin(k * 0.45) * 0.3);
    }
    // 切り刃
    rect(17, 40, 35, 3, tb(1.1, 0.45));
    for (let x = 18; x < 51; x += 4) poly([[x, 40], [x + 2, 38], [x + 4, 40]], "W", 1.4);
    if (t >= 32 && t < 36) { glint(16, 38.5, 53, 38.5, 2.4); spark(54, 39, 4); }
    rect(13, 49, 16, 8, "K", 0);
    line(12.5, 48.2, 28.5, 48.2, "W", 1.3); line(29, 48.5, 29, 57, "W", 1.3);
    line(15, 51, 23, 51, "W", 2); line(15, 54, 26, 54, "W", 2);
    ell(46, 53, 2.8, 2.8, t < 30 && f % 6 < 3 ? "W" : 0.45, 3);
    for (const x of [46, 54]) for (let a = 0; a < 20; a++) ell(x + Math.cos(a / 20 * TAU) * 4.2, 53 + Math.sin(a / 20 * TAU) * 4.2, 0.35, 0.35, "W", 0);
    ell(54, 53, 2.8, 2.8, ball(0, 0.6), 2);
    ell(53, 52, 0.7, 0.7, "W", 0);
    rect(12, 62, 7, 2, "K"); rect(50, 62, 7, 2, "K");
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return receipt_printer_mono;
},
function(){
const stage_curtain_mono = (() => {
  // 緞帳が上がる劇場舞台 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 24) % N / N;
    const up = ease(0.12, 0.42, t) - ease(0.68, 0.98, t);
    const bottom = 52 - up * 31;
    const spx = 34 + Math.sin(f / N * TAU * 2) * 13;
    // 舞台奥と照明の帯
    rect(10, 11, 48, 37, tb(0, 0.2), 0);
    poly([[spx - 2, 11], [spx + 2, 11], [spx + 10, 47], [spx - 10, 47]], (u, v) => 0.62 - Math.abs(u - 0.5) * 0.5 - v * 0.05, 0);
    // 板張りの床
    poly([[10, 47], [57, 47], [61, 60], [6, 60]], tb(0.6, 0.92));
    for (let k = -4; k <= 4; k++) line(34 + k * 5, 47, 34 + k * 6.2, 60, "K", 1.5);
    line(10, 47, 57, 47, "K", 3); line(9, 54, 58, 54, "K", 1.2);
    ell(spx, 54, 10, 4, "W", 0);
    for (let k = -4; k <= 4; k++) line(34 + k * 5.55, 51.5, 34 + k * 5.75, 56.5, "K", 1.1);
    // 緞帳
    const edge = x => bottom + Math.sin((((x - 8) % 9) + 9) % 9 / 9 * Math.PI) * 3;
    const hem = [];
    for (let x = 10; x <= 57; x += 0.75) hem.push([x, edge(x)]);
    const fold = (u, v, x) => {
      const d = (x - 77.5) / Z + 33.5, a = (((d - 8) % 9) + 9) % 9 / 9;
      return 0.04 + Math.pow(Math.sin(a * Math.PI), 2) * 0.62 - (a > 0.5 ? 0.1 : 0);
    };
    poly([[10, 10], [57, 10]].concat(hem.slice().reverse()), fold);
    for (let x = 17; x < 57; x += 9) line(x, 12, x, bottom - 1, "K", 2);
    curve(hem.map(q => [q[0], q[1] - 1.4]), "K", 6);
    curve(hem.map(q => [q[0], q[1] - 1.4]), "W", 3);
    for (let x = 11; x < 57; x += 2) { line(x, edge(x), x, edge(x) + 2.4, "K", 3.2); line(x, edge(x), x, edge(x) + 2, "W", 1.4); }
    // 上の飾り幕と柱
    part(() => { rect(9, 7, 50, 6, 0.22); for (let x = 9; x < 58; x += 12.5) ell(x + 6, 12, 6.5, 4.5, ball(0.02, 0.6)); });
    for (let x = 9; x < 58; x += 12.5) {
      const arc = [];
      for (let i = 0; i <= 12; i++) arc.push([x + i, 12 + Math.sin(i / 12 * Math.PI) * 4.4]);
      curve(arc, "K", 4); curve(arc, "W", 2);
    }
    rect(7, 4, 54, 4, tb(1.15, 0.55));
    for (const x of [7, 55]) {
      rect(x, 8, 6, 52, x < 30 ? lr(1.2, 0.3) : lr(0.9, 0.15));
      line(x + 3.6, 10, x + 3.6, 57, "K", 1.2);
      rect(x - 1, 59, 8, 3, 0.75);
    }
    for (const x of [15, 52]) {
      const s = Math.round(Math.sin(f / N * TAU * 2 + x));
      line(x, 14, x + s, 22, "K", 4); line(x, 14, x + s, 22, "W", 1.8);
      part(() => { ell(x + s, 23, 2.2, 2.2, ball(0.6, 1.3)); poly([[x + s - 2, 25], [x + s + 2, 25], [x + s + 3 + s, 31], [x + s - 3 + s, 31]], "W"); });
      for (let k = -1; k <= 1; k++) line(x + s + k, 26.5, x + s * 2 + k * 1.8, 31, "K", 1.1);
    }
    ell(34, 7, 4.5, 4, ball(0.5, 1.25));
    ell(34, 7, 2, 2, "K", 0); ell(33.4, 6.4, 0.6, 0.6, "W", 0);
    if (f % 24 < 6) spark(34, 4, 3);
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stage_curtain_mono;
},
function(){
const sea_blowhole_mono = (() => {
  // 潮を噴く岩穴 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 28) % N;
    const power = ease(12, 20, t) - ease(32, 44, t);
    // 海
    const surf = x => 49 + Math.sin(x * 0.35 + f / N * TAU * 3) * 1.6 - (x < 22 ? ease(0, 12, t) * (1 - ease(12, 18, t)) * 6 * (1 - x / 22) : 0);
    const top0 = [];
    for (let x = 6; x <= 61; x += 1) top0.push([x, surf(x)]);
    poly(top0.concat([[61, 59], [57, 63], [10, 63], [6, 59]]), tb(0.9, 0.5));
    curve(top0.map(q => [q[0], q[1] + 0.7]), "W", 3.4);
    curve(top0.map(q => [q[0], q[1] + 2.4]), "K", 1.4);
    for (let y = 55; y <= 61; y += 3) {
      for (let x = 10; x < 56; x += 11) {
        const a = x + ((f / 4 + y * 3) % 6);
        line(a, y, a + 3.5, y, "W", 1.5);
      }
    }
    // 岩
    poly([[9, 56], [12, 47], [20, 43], [29, 42], [40, 42], [50, 44], [57, 48], [61, 57], [52, 60], [42, 58], [30, 61], [18, 58]], tb(0.3, 0.02));
    poly([[13, 47], [21, 44], [40, 43], [52, 45], [56, 48], [42, 50], [24, 50]], lr(0.85, 0.4), 0);
    curve([[13, 47], [24, 50], [42, 50], [56, 48]], "K", 2);
    line(20, 52, 24, 57, "W", 1.3); line(46, 52, 44, 57, "W", 1.3); line(50, 51, 55, 54, "W", 1.3); line(14, 52, 18, 54, "W", 1.3);
    line(31, 54, 36, 57, "W", 1.1);
    curve([[9, 56.6], [18, 59], [30, 62], [42, 59], [52, 61], [61, 57.6]], "W", 2.6);
    ell(34, 46, 8, 3, "K");
    curve([[27, 48], [30, 49], [38, 49], [41, 48]], "W", 2);
    // 潮柱
    if (power > 0.03) {
      const top = 46 - power * 33;
      const L = [], R = [];
      for (let i = 0; i <= 16; i++) {
        const y = 46 - (46 - top) * i / 16, k = i / 16;
        const w = 3 + k * k * 5 + Math.sin(y * 0.7 + f * 1.7) * 1.1;
        L.push([34 - w, y]); R.push([34 + w, y]);
      }
      const col = L.concat(R.reverse());
      part(() => {
        poly(col, u => (u < 0.62 ? 1.2 : 0.7));
        ell(34, top, 8 * power + 1, 5 * power + 1, ball(0.75, 1.3));
        ell(27, top + 3, 4.5 * power, 3.5 * power, ball(0.75, 1.3));
        ell(41, top + 4, 4.5 * power, 3.5 * power, ball(0.7, 1.2));
      });
      for (let k = 0; k < 7; k++) {
        const y = 46 - ((f * 3 + k * 11) % 33) * power, x = 31 + (k * 5) % 8;
        if (y > top + 3 && y < 43) line(x, y, x, y + 3, "K", 1.2);
      }
    } else {
      ell(34, 45, 4, 1.5, "W");
    }
    // 霧としぶき
    if (t > 18) {
      for (let k = 0; k < 26; k++) {
        const u = ((t - 18) / 30 + (k % 5) * 0.06);
        if (u > 1) continue;
        const side = k % 2 ? 1 : -1;
        const x = 34 + side * (5 + (k * 7) % 17) * (0.3 + u), y = 17 + (k * 5) % 9 - Math.sin(u * Math.PI) * 9 + u * u * 26;
        const r = k % 3 === 0 ? 1.2 : 0.55;
        ell(x, y, r, r, "W", 1.8);
      }
    }
    if (t > 8 && t < 22) {
      for (let k = 0; k < 8; k++) ell(9 + k * 1.6 + (k % 3), 47 - Math.sin((t - 8) / 14 * Math.PI) * (3 + (k * 3) % 8), 0.7, 0.7, "W", 1.7);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sea_blowhole_mono;
}
]);
