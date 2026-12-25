window.pixelBatch("4281-mono",[
function(){
const solar_bobble_doll_mono = (() => {
  // ソーラー首振り人形 1bit 12fps 48コマ
  const S16 = 68, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ang = [0, 0.09, 0.15, 0.18, 0.15, 0.09, 0, -0.09, -0.15, -0.18, -0.15, -0.09][f % 12];
    // 台
    grp(() => {
      poly([[16, 46], [52, 46], [57, 52], [11, 52]], (x, y) => (y < 48 ? 1 : 0.82));
      rect(11, 52, 47, 12, (x, y) => (y < 53 ? 0.8 : y > 61 ? 0.2 : 0.5));
    });
    // 電池面（光の帯が流れる）
    grp(() => {
      rect(15, 54, 39, 8, (x, y) => {
        const cx = (x - 14.5) % 8, cy = (y - 53.5) % 4;
        if (cx > 7 || cy > 3) return 1;
        const s = ((x + y * 2 - f * 2) % 48 + 48) % 48;
        if (s < 4) return 1;
        if (s < 8) return 0.7;
        return cx + cy < 4 ? 0.3 : 0.05;
      });
    });
    // 脚
    for (const s of [-1, 1]) {
      grp(() => { rod(34 + s * 4, 45, 34 + s * 9, 48, 3, 3, 0.05, 0.6); });
      grp(() => { ell(34 + s * 11, 48, 3.8, 3, 0.0, 0.55); });
    }
    // 胴
    grp(() => {
      ell(34, 41, 9, 8, 0.5, 1.05);
      rect(31, 42, 7, 6, 0.3); rect(31, 42, 7, 1, 0.6);
      line(30, 36, 31, 42, 0, 2); line(38, 36, 37, 42, 0, 2);
      ell(31.5, 43, 0.8, 0.8, 1); ell(36.5, 43, 0.8, 0.8, 1);
    });
    for (const s of [-1, 1]) {
      grp(() => { rod(34 + s * 7, 38, 34 + s * 13, 43, 2.4, 2.2, 0.4, 0.95); });
      grp(() => { ell(34 + s * 13.5, 43.5, 2.6, 2.6, 0.8, 1.1); });
    }
    // 首のばね
    rect(32, 35, 5, 1, 1); rect(32, 36, 5, 1, 0);
    // 頭
    xf(ang, 34, 36);
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.26;
      grp(() => {
        rod(34 + Math.cos(a) * 9, 21 + Math.sin(a) * 9, 34 + Math.cos(a) * 15.5, 21 + Math.sin(a) * 15.5, 3.8, 1.3, k > 5 ? 0.75 : 0.55, 1.1);
      });
    }
    grp(() => { ell(34, 21.5, 11, 11, 0.05, 0.45); });
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24;
      ell(34 + Math.cos(a) * 10.3, 21.8 + Math.sin(a) * 10.3, 0.6, 0.6, 1);
    }
    grp(() => { ell(34, 23, 9.5, 9, 0.88, 1.15); });
    grp(() => {
      shape(26, 11, 42, 19.5, (x, y) => {
        const nx = (x - 34) / 9, ny = (y - 18) / 6.5;
        if (nx * nx + ny * ny > 1 || (y > 16.5 && x > 30.5 && x < 37)) return null;
        return (x + y) % 3 < 0.8 ? 0.4 : 0.08;
      });
    });
    if (f % 24 === 20 || f % 24 === 21) {
      line(28, 23, 30, 23, 0); line(38, 23, 40, 23, 0);
    } else {
      for (const ex of [29, 38]) { rect(ex, 21, 2, 4, 0); rect(ex, 21, 0.9, 0.9, 1); }
    }
    ell(27.5, 27, 2, 1.4, 0.55); ell(40.5, 27, 2, 1.4, 0.55);
    line(32, 27, 33, 28, 0); line(33, 28, 35, 28, 0); line(35, 28, 36, 27, 0);
    xf();
    if (f % 24 < 8) sp(55, 45, 4 + (f % 8 > 3 ? 2 : 0));
    if (f % 24 >= 12 && f % 24 < 20) sp(12, 43, 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return solar_bobble_doll_mono;
},
function(){
const snowy_japanese_garden_mono = (() => {
  // 雪見の日本庭園 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    still("land", () => {
      // 夜空と雪原
      rect(5, 5, 62, 62, (x, y) => (y < 14 ? 0.06 : y < 24 ? 0.13 : 0.25));
      ell(16, 34, 20, 9, 0.75); ell(52, 32, 24, 9, 0.75);
      rect(5, 35, 62, 32, (x, y) => (y > 60 ? 0.8 : 0.96));
      grp(() => { ell(54, 14, 4.5, 4.5, 0.85, 1.2); });
      // 松
      grp(() => {
        rod(19, 50, 17, 34, 3, 2, 0.0, 0.55);
        rod(17, 36, 20, 20, 2, 1.2, 0.0, 0.55);
        rod(17, 34, 27, 30, 1.2, 1, 0.1);
      });
      [[19, 17, 10, 4.5], [12, 27, 9, 4.5], [27, 29, 10, 4.5], [15, 39, 9, 4]].forEach((p) => {
        grp(() => {
          ell(p[0], p[1], p[2], p[3], 0.0, 0.45);
          for (let k = -p[2] + 2; k < p[2] - 1; k += 3) line(p[0] + k, p[1] + 2, p[0] + k + 1, p[1] + 4, 0, 1);
          ell(p[0] - 1, p[1] - 2, p[2] - 2, p[3] - 1.8, 1);
        });
      });
      // 池
      grp(() => { ell(39, 55, 24, 9.5, 0.55, 0.85); });
      ell(39, 55.5, 21.5, 7.5, 0);
      ell(39, 57, 17, 5, 0.06);
    });
    for (let i = 0; i < 6; i++) {
      const x = 23 + i * 6 + Math.sin(f * TAU / 24 + i * 2) * 2;
      line(x, 55 + (i * 3) % 7, x + 3, 55 + (i * 3) % 7, i % 2 ? 0.5 : 1, 1);
    }
    for (let x = 33; x < 43; x++) if ((x + Math.floor(f / 4)) % 3) rect(x, 60, 1, 1, 0.6);
    // 赤い橋
    const deck = (x) => 41 + Math.pow((x - 37) / 21, 2) * 13;
    grp(() => {
      shape(15.5, 40, 58.5, 62, (x, y) => {
        const d = y - deck(x);
        if (d < -0.5 || d > 3.5) return null;
        return d < 0.6 ? 0.9 : d < 2.6 ? 0.45 : 0.1;
      });
    });
    grp(() => {
      for (let x = 19; x <= 55; x += 9) {
        const y = deck(x);
        rect(x, y - 6, 2, 6, 0.35);
        rect(x, y - 7.3, 2, 1.3, 1);
      }
      for (let x = 19; x < 56; x++) rod(x, deck(x) - 4.5, x + 1, deck(x + 1) - 4.5, 1, 1, 0.45);
    });
    // 石灯籠
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 3) % 8];
    ell(54, 31, 10 + (fl > 1 ? 1 : 0), 9, (x, y) => {
      const d = Math.hypot((x - 54) / 10.5, (y - 31) / 9);
      return y < 40 ? 0.85 - d * 0.55 : null;
    });
    grp(() => {
      rect(52, 36, 5, 6, (x) => (x < 54 ? 0.8 : 0.45));
      rect(48, 40, 13, 4, (x, y) => (y < 41 ? 1 : 0.6));
      rect(49, 26, 11, 11, (x) => (x < 52 ? 0.75 : 0.4));
    });
    grp(() => {
      rect(51, 28, 7, 7, fl === 0 ? 0.75 : 0.9);
      rect(52, 29 + (fl === 2 ? 0 : 1), 5, 5, 1);
      rect(54, 28, 1, 7, 0);
    });
    grp(() => { poly([[44, 27], [54, 19], [65, 27]], 0.3); });
    grp(() => {
      poly([[46, 25], [54, 18], [63, 25], [59, 23], [56, 25], [52, 23], [49, 25]], 1);
      ell(54.5, 18, 2.5, 2, 0.8, 1.1);
    });
    grp(() => { ell(55, 44, 9, 2.5, 0.85, 1.05); });
    // 手前の雪
    grp(() => { ell(12, 58, 10, 5, 0.6, 1.15); });
    grp(() => { ell(24, 63, 14, 4, 0.7, 1.15); });
    // 降る雪
    for (let i = 0; i < 26; i++) {
      const x = 7 + (i * 23) % 58 + Math.round(Math.sin(f * TAU / 24 + i));
      const y = 6 + ((i * 29 + Math.floor(f * 60 / 48)) % 60);
      if (x < 8 || x > 63 || y < 8 || y > 63) continue;
      bead(x, y, i % 4 === 0 ? 1.6 : 1);
    }
    mask((x, y) => {
      const dx = Math.max(13 - x, 0, x - 58), dy = Math.max(13 - y, 0, y - 58);
      return x >= 4.8 && x <= 66.2 && y >= 4.8 && y <= 66.2 && dx * dx + dy * dy <= 72;
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return snowy_japanese_garden_mono;
},
function(){
const skyscraper_dusk_mono = (() => {
  // 摩天楼の夕暮れ 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    // 夕焼け空
    rect(5, 5, 62, 42, (x, y) => 0.12 + Math.pow((y - 5) / 42, 1.3) * 0.82);
    ell(47, 40, 10, 10, 1);
    for (let i = 0; i < 7; i++) {
      if ((f + i * 7) % 16 < 11) {
        const x = 9 + (i * 17) % 56, y = 8 + (i * 5) % 9;
        rect(x, y, 1, 1, 1);
      }
    }
    for (const c of [[12, 17, 10], [40, 12, 14]]) {
      const x = c[0] + 2 * Math.sin(f * TAU / 48 + c[1]);
      ell(x + c[2] / 2, c[1] + 0.3, c[2] / 2, 1.1, 0.9);
      ell(x + c[2] / 2 + 3, c[1] + 1.8, c[2] / 2, 0.9, 0.75);
    }
    const towers = [[7, 27, 9], [15, 15, 10], [26, 25, 8], [33, 10, 11], [45, 24, 8], [52, 18, 10], [62, 30, 5]];
    // 遠景
    grp(() => {
      [[5, 33, 8], [17, 29, 7], [36, 31, 6], [56, 28, 11]].forEach((b) => rect(b[0], b[1], b[2], 47 - b[1], 0.3));
    });
    towers.forEach((t, n) => {
      const x = t[0], y = t[1], w = t[2];
      grp(() => { rect(x, y, w, 47 - y, (lx) => (lx < x + 0.5 ? 0.45 : lx > x + w - 3 ? 0 : 0.07)); });
      line(x, y - 0.5, x + w - 1, y - 0.5, 1, 1);
      for (let wy = y + 3, r = 0; wy < 44; wy += 3, r++) {
        for (let wx = x + 2, c = 0; wx < x + w - 1; wx += 2, c++) {
          const h = (n * 31 + r * 17 + c * 11 + r * c * 5) % 48;
          if ((f + h) % 48 < 27) rect(wx, wy, 1, 1.6, 1);
        }
      }
    });
    for (const a of [[20, 10, 5], [38, 6, 4], [57, 13, 5]]) line(a[0], a[1], a[0], a[1] + a[2], 0, 2);
    if (f % 12 < 6) { sp(38, 6, 3); sp(20, 10, 3); }
    // 川面
    rect(5, 47, 62, 1, 0);
    rect(5, 48, 62, 19, (x, y) => (y < 52 ? 0.45 : y < 58 ? 0.25 : 0.12));
    towers.forEach((t, n) => {
      for (let y = 48; y < 63; y++) {
        const off = Math.round(Math.sin(f * TAU / 12 + y * 1.3) * (y - 46) / 9);
        if (y % 3) rect(t[0] + off, y, t[2] - 1, 1, 0);
        const h = (n * 13 + y * 7) % 48;
        if (y % 2 && (f + h) % 48 < 27) rect(t[0] + off + 2 + h % Math.max(1, t[2] - 4), y, 2, 0.8, 1);
      }
    });
    for (let y = 49; y < 66; y += 2) {
      const w = 8 - Math.floor((y - 49) / 3) + Math.round(2 * Math.sin(f * TAU / 16 + y));
      rect(47 - Math.floor(w / 2), y, Math.max(2, w), 1, 1);
    }
    for (let i = 0; i < 7; i++) {
      const x = 8 + (i * 19 + Math.floor(f / 2)) % 55;
      rect(x, 50 + (i * 7) % 14, 3, 0.8, 0.8);
    }
    mask((x, y) => {
      const dx = Math.max(13 - x, 0, x - 58), dy = Math.max(13 - y, 0, y - 58);
      return x >= 4.8 && x <= 66.2 && y >= 4.8 && y <= 66.2 && dx * dx + dy * dy <= 72;
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return skyscraper_dusk_mono;
},
function(){
const underground_lake_mono = (() => {
  // 地底湖の鍾乳洞 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    still("cave", () => {
      rect(3, 4, 66, 64, 0.04);
      ell(36, 34, 28, 24, 0.14); ell(36, 38, 21, 17, 0.26); ell(36, 42, 14, 11, 0.42);
      // 湖面
      rect(3, 45, 66, 23, (x, y) => (y < 46.5 ? 1 : y < 50 ? 0.75 : y < 55 ? 0.55 : y < 61 ? 0.36 : 0.22));
    });
    // 反射
    const cols = [[14, 13], [25, 8], [47, 11], [58, 15]];
    cols.forEach((c, n) => {
      for (let y = 49; y < 49 + c[1]; y++) {
        const off = Math.round(Math.sin(f * TAU / 16 + y * 1.1 + n) * 1.2);
        const w = Math.max(1, Math.round(4 * (1 - (y - 49) / c[1])));
        if (y % 3) rect(c[0] - Math.floor(w / 2) + off, y, w, 1, 1);
      }
    });
    for (let i = 0; i < 9; i++) {
      const x = 9 + (i * 23) % 52 + Math.round(2 * Math.sin(f * TAU / 24 + i));
      rect(x, 48 + (i * 7) % 16, 4, 0.8, i % 3 ? 0 : 0.9);
    }
    // 石柱
    const spike = (x, y, w, len) => {
      grp(() => {
        poly([[x - w, y], [x + w, y], [x + 1, y + len], [x - 1, y + len]], (lx) => {
          const u = (lx - x + w) / (w * 2);
          return u < 0.25 ? 0.85 : u < 0.45 ? 1 : u < 0.7 ? 0.65 : 0.35;
        });
      });
      for (let k = 1; k < 3; k++) {
        const q = k / 3, hw = w + (1 - w) * q;
        line(x - hw + 1, y + len * q, x + hw * 0.3, y + len * q + 1, 0, 1);
      }
    };
    spike(14, 7, 7, 27); spike(25, 6, 4, 17); spike(34, 6, 3, 10);
    spike(47, 6, 5, 22); spike(58, 7, 7, 31); spike(40, 6, 2, 6);
    spike(8, 50, 6, -18); spike(62, 49, 6, -14); spike(53, 48, 3, -9);
    // 天井と壁の岩
    still("rock", () => {
      for (let x = 4; x <= 67; x += 6) grp(() => { ell(x, 6, 5, 3.5 + (x * 7) % 3, 0.0, 0.45); });
      for (let y = 8; y < 64; y += 7) {
        grp(() => { ell(4, y, 4.5, 4.5, 0.0, 0.5); });
        grp(() => { ell(67, y, 4.5, 4.5, 0.0, 0.5); });
      }
    });
    // 水滴と波紋
    const t = f % 48;
    if (t < 16) {
      const y = 28 + t * t * 24 / 225;
      bead(36, y, 2); bead(36, y - 1.6, 1);
    } else {
      for (let k = 0; k < 3; k++) {
        const r = (t - 16 - k * 7) * 0.75 + 2;
        if (r < 2 || r > 21) continue;
        const n = 48;
        for (let a = 0; a < n; a++) {
          const p = a * TAU / n, q = (a + 1) * TAU / n;
          line(36 + Math.cos(p) * r, 54 + Math.sin(p) * r * 0.36 + 0.7, 36 + Math.cos(q) * r, 54 + Math.sin(q) * r * 0.36 + 0.7, 0, 1);
          line(36 + Math.cos(p) * r, 54 + Math.sin(p) * r * 0.36, 36 + Math.cos(q) * r, 54 + Math.sin(q) * r * 0.36, 1, r < 12 ? 2 : 1);
        }
      }
      if (t < 20) { bead(34, 51, 1); bead(38, 50, 1); bead(36, 49, 1); }
    }
    spike(36, 6, 3, 19);
    for (let i = 0; i < 6; i++) {
      if ((f + i * 8) % 48 < 10) sp(16 + (i * 29) % 42, 34 + (i * 11) % 13, 3);
    }
    mask((x, y) => {
      const dx = (x - 35.5) / 31.5, dy = (y - 35.5) / 31;
      return dx * dx * dx * dx + dy * dy * dy * dy <= 1;
    });
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return underground_lake_mono;
},
function(){
const rotating_gear_floor_mono = (() => {
  // 回る歯車の足場 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const K2 = 0.5;
    function gear(cx, cy, R, teeth, rot, depth, holes) {
      const inside = (x, y) => {
        const u = x - cx, v = (y - cy) / K2, r = Math.hypot(u, v);
        if (r > R) return false;
        if (r <= R - 3.5) return true;
        let p = ((Math.atan2(v, u) - rot) * teeth / TAU) % 1;
        if (p < 0) p += 1;
        return r <= (p < 0.5 ? R : R - 3.5);
      };
      const y0 = cy - R * K2 - 0.5, y1 = cy + R * K2 + 0.5;
      grp(() => {
        shape(cx - R - 0.5, y0, cx + R + 0.5, y1 + depth, (x, y) => {
          for (let d = 1; d <= depth; d++) {
            if (inside(x, y - d)) {
              if (d >= depth - 0.5) return 0;
              const s = (x - cx) / R;
              return s < -0.5 ? 0.45 : s < 0 ? 0.32 : s < 0.5 ? 0.18 : 0.08;
            }
          }
          return null;
        });
      });
      grp(() => {
        shape(cx - R - 0.5, y0, cx + R + 0.5, y1, (x, y) => {
          if (!inside(x, y)) return null;
          if (!inside(x, y - 0.9) || !inside(x - 0.9, y)) return 1;
          const u = x - cx, v = (y - cy) / K2, r = Math.hypot(u, v);
          let a = ((Math.atan2(v, u) - rot) * holes / TAU) % 1;
          if (a < 0) a += 1;
          if (r > R * 0.34 && r < R * 0.66 && a > 0.22 && a < 0.78) return r > R * 0.56 && v < 0 ? 0 : 0.14;
          if (Math.abs(r - R * 0.74) < 0.9) return 0.35;
          const l = (u + v * 0.6) / R;
          return l < -0.45 ? 1 : l < 0.15 ? 0.85 : l < 0.6 ? 0.7 : 0.55;
        });
      });
    }
    // 軸の台
    grp(() => { ell(27, 58, 17, 5.5, 0.05, 0.6); });
    grp(() => { rect(21, 32, 13, 26, (x) => (x < 24 ? 0.6 : x < 27 ? 0.95 : x < 31 ? 0.4 : 0.15)); rect(21, 49, 13, 2, 0); });
    grp(() => { ell(27, 52, 9, 3, 0.4, 0.95); rect(19, 52, 17, 4, (x) => (x < 25 ? 0.8 : x < 31 ? 0.5 : 0.2)); });
    const a = f / 48 * TAU;
    gear(27, 29, 23, 12, a / 6, 6, 6);
    // 中央の軸受け
    grp(() => {
      ell(27, 30, 6, 3.5, 0.1, 0.55);
      rect(24, 24, 7, 6, (x) => (x < 26 ? 0.75 : x < 28 ? 1 : 0.35));
      ell(27, 24, 3.5, 2, 0.8, 1.1);
    });
    ell(27 + Math.cos(a) * 2, 24 + Math.sin(a), 1, 0.8, 0);
    // 小歯車の軸
    grp(() => { rect(48, 46, 7, 14, (x) => (x < 50 ? 0.7 : x < 52 ? 0.9 : 0.25)); ell(51, 59, 8, 3, 0.1, 0.6); });
    gear(51, 44, 13, 8, -a / 4 + 0.35, 5, 4);
    grp(() => { rect(49, 40, 5, 4, (x) => (x < 52 ? 0.85 : 0.35)); ell(51, 40, 2.8, 1.6, 1); });
    if (f % 24 < 6) sp(10, 23, 4 + (f % 24 > 2 ? 2 : 0));
    if (f % 24 >= 12 && f % 24 < 18) sp(58, 40, 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return rotating_gear_floor_mono;
},
function(){
const terraced_earth_strata_mono = (() => {
  // 地層の断面 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const wav = (x, b) => b + Math.sin(x * 0.23 + b) * 1.6 + Math.sin(x * 0.11 + b * 2) * 1.2;
    const layer = (x, y) => (y < wav(x, 28) ? 0 : y < wav(x, 38) ? 1 : y < wav(x, 47) ? 2 : 3);
    const edge = (x, y) => [28, 38, 47].some((b) => Math.abs(y - wav(x, b)) < 0.7);
    still("block", () => {
      // 正面（茶・黄土・灰・赤を濃さと模様で分ける）
      poly([[6, 19], [49, 19], [49, 62], [42, 60], [34, 63], [24, 60], [15, 62], [6, 59]], (x, y) => {
        if (edge(x, y)) return 0;
        const k = layer(x, y);
        const h = (Math.floor(x / 1.5) * 13 + Math.floor(y / 1.5) * 29) % 23;
        if (k === 0) return h < 3 ? 0.65 : 0.22;
        if (k === 1) return h < 2 ? 0.3 : 0.88;
        if (k === 2) return (x + y * 2) % 7 < 1.4 ? 0.2 : 0.56;
        return h < 4 ? 0.9 : 0.36;
      });
      // 側面
      poly([[49, 19], [59, 12], [59, 53], [49, 62]], (x, y) => {
        const yy = y + (x - 49) * 0.7;
        if (edge(x, yy)) return 0;
        const k = layer(x, yy);
        return [0.08, 0.5, 0.25, 0.14][k];
      });
      line(49, 19, 49, 61, 0, 2);
    });
    // 上面の草
    grp(() => {
      poly([[5, 19], [17, 10], [61, 10], [50, 19]], (x, y) => (y < 12 ? 0.95 : (x * 3 + y * 7) % 11 < 2 ? 0.25 : 0.72));
    });
    grp(() => {
      for (let x = 6; x <= 49; x++) rect(x, 19, 1, 2 + ((x * 7) % 5 < 2 ? 2 : (x % 3 === 0 ? 1 : 0)), 0.45);
      for (let i = 0; i <= 11; i++) rect(49 + i, 19 - i * 0.75, 1, 3 + (i % 3 === 0 ? 1 : 0), 0.2);
    });
    [[13, 16], [25, 14], [42, 15], [52, 12], [33, 17], [20, 12]].forEach((p, i) => {
      const s = Math.sin(f * TAU / 24 + i);
      grp(() => {
        rod(p[0], p[1], p[0] - 2 + s, p[1] - 4, 0.9, 0.4, 0.8);
        rod(p[0], p[1], p[0] + s, p[1] - 5, 0.9, 0.4, 1);
        rod(p[0] + 1, p[1], p[0] + 2 + s, p[1] - 3, 0.9, 0.4, 0.5);
      });
    });
    grp(() => { ell(37, 10, 2, 2, 1); });
    ell(37, 10, 0.7, 0.7, 0);
    // 埋まった石
    grp(() => { ell(13, 33, 3, 2.2, 0.4, 1); });
    grp(() => { ell(43, 43, 3.5, 2.5, 0.3, 0.95); });
    grp(() => { ell(31, 56, 3, 2, 0.6, 1.1); });
    // 貝の化石
    grp(() => {
      ell(22, 43, 7, 6.5, 0.8, 1.15);
      poly([[18, 47], [26, 47], [24, 51], [20, 51]], 0.9);
    });
    for (let k = -2; k <= 2; k++) line(22, 49, 22 + k * 2.8, 38.5 + Math.abs(k), 0, 1);
    const t = f % 24;
    if (t < 9) sp(18, 39, t < 3 ? 4 : t < 6 ? 7 : 4);
    // こぼれる小石
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 59 + u * (3 - i);
      const y = 24 + i * 5 + u * u * (38 - i * 5);
      grp(() => { rect(x, y, i === 1 ? 3 : 2, 2, [0.9, 0.55, 0.75][i]); });
    }
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      grp(() => { rect(4 - i + u, 30 + u * u * 28 + i * 3, 2, 2, 0.75); });
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return terraced_earth_strata_mono;
},
function(){
const lotus_leaf_platform_mono = (() => {
  // 蓮の葉の足場 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f * TAU / 48;
    const dy = Math.round(2 * Math.sin(ph));
    // 水面
    ell(34, 46, 30, 13, (x, y) => {
      const d = Math.hypot((x - 34) / 30, (y - 46) / 13);
      return (y + Math.sin(x * 0.4) * 1.2) % 4 < 1.1 ? 0.6 : 0.2 - d * 0.1;
    });
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const rx = 26 + u * 4, ry = 10 + u * 3;
      for (let a = 0; a < 64; a++) {
        const p = a * TAU / 64, q = (a + 1) * TAU / 64;
        if (46 + Math.sin(p) * ry > 44) line(34 + Math.cos(p) * rx, 46 + Math.sin(p) * ry, 34 + Math.cos(q) * rx, 46 + Math.sin(q) * ry, 1, u < 0.5 ? 2 : 1);
      }
    }
    // 葉の厚みと本体
    const cy = 35 + dy;
    const cut = (x, y) => {
      const a = Math.atan2((y - cy) * 2, x - 34);
      return Math.abs(a + 0.75) < 0.16;
    };
    const leaf = (ox, oy, rx, ry, fn) => rect(ox - rx, oy - ry, rx * 2 + 1, ry * 2 + 1, (x, y) => {
      const nx = (x - ox) / rx, ny = (y - oy) / ry, d = nx * nx + ny * ny;
      if (d > 1 || (cut(x, y) && d > 0.12)) return null;
      return fn(nx, ny, d);
    });
    grp(() => {
      leaf(34, cy + 4, 27, 13, () => 0.06);
      leaf(34, cy + 2, 27, 13, (nx) => (nx < -0.3 ? 0.5 : 0.28));
    });
    grp(() => {
      leaf(34, cy, 27, 13, (nx, ny, d) => {
        if (d > 0.82) return ny < -0.2 ? 1 : nx < 0 ? 0.95 : 0.8;
        if (d > 0.68) return ny < 0 ? 0.35 : 0.5;
        return nx + ny < -0.6 ? 0.92 : nx + ny < 0.5 ? 0.75 : 0.55;
      });
    });
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 + 0.2;
      line(34, cy, 34 + Math.cos(a) * 21, cy + Math.sin(a) * 10, 0, 1);
      line(34 + Math.cos(a) * 12, cy + Math.sin(a) * 6, 34 + Math.cos(a + 0.2) * 19, cy + Math.sin(a + 0.2) * 9, 0, 1);
    }
    ell(34, cy, 2.5, 1.5, 1);
    // 転がる水玉
    const x = 33 + 9 * Math.sin(ph + 1);
    const by = cy - 3 - Math.abs(Math.cos(ph + 1)) + 1;
    ell(x + 1, by + 4, 5, 2, 0.15);
    grp(() => { ell(x, by, 5.5, 5, 0.45, 1.1); });
    ell(x - 2, by - 2, 1.6, 1.6, 1); ell(x + 2.4, by + 2.4, 0.8, 0.8, 1);
    grp(() => { ell(19, cy + 3, 1.8, 1.4, 1); });
    grp(() => { ell(47, cy + 5, 1.4, 1.2, 1); });
    // 蓮のつぼみ
    grp(() => { rod(56, 45, 57, 27, 1.1, 1.1, 0.4, 0.9); });
    grp(() => { ell(57, 22, 4.5, 7, 0.55, 1.1); });
    grp(() => { poly([[52.5, 23], [57, 28.5], [55, 18]], 0.95); });
    grp(() => { poly([[61.5, 23], [57, 28.5], [59, 18]], 0.45); });
    if (f % 24 < 6) sp(12, 52, 4);
    if (f % 24 >= 12 && f % 24 < 18) sp(52, 53, 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return lotus_leaf_platform_mono;
},
function(){
const red_ink_pad_mono = (() => {
  // 朱肉 1bit 12fps 48コマ
  const S16 = 72, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    let a;
    if (f < 28) a = 1;
    else if (f < 34) a = 1 - (f - 27) / 6;
    else if (f < 40) a = 0;
    else a = (f - 39) / 8;
    const ang = a * 1.75;
    const d = 22 * (0.46 * Math.cos(ang) - 0.62 * Math.sin(ang));
    const hy = 34;
    // 黒漆の蓋（金の縁）
    const lid = () => {
      const cy = hy + d, ry = Math.max(2, Math.abs(d));
      const open = d < 0;
      const yy = cy + (open ? 0 : -4);
      grp(() => {
        ell(34, cy + (open ? -1 : -4), 22.5, ry + 0.5, 0.15);
        if (!open) rect(12, cy - 4, 45, 4, (x) => (Math.abs(x - 34) < 22 ? (x < 24 ? 0.4 : 0.1) : null));
        ell(34, yy, 22.5, ry, 0.45, 1.15);
      });
      grp(() => { ell(34, yy, 20.3, Math.max(1, ry - 1.7), 0.02, 0.42); });
      if (ry > 6) {
        if (open) {
          ell(34, yy, 16, ry - 4, 0.0, 0.3);
          for (let k = 0; k < 8; k++) ell(22 + k, yy - ry * 0.3 - k * 0.6, 0.8, 0.8, 1);
        } else {
          grp(() => {
            for (let k = 0; k < 5; k++) {
              const t = k * TAU / 5 - 1.57;
              ell(34 + Math.cos(t) * 6, yy + Math.sin(t) * 2.8, 3.6, 2, 0.8);
            }
          });
          grp(() => { ell(34, yy, 3, 1.5, 0.5); });
          line(18, yy - 2, 24, yy - 6, 1, 2);
        }
      }
    };
    if (d < 0) lid();
    // 容器
    grp(() => {
      ell(34, 54, 22.5, 10, 0.1);
      rect(12, 44, 45, 11, (x) => {
        const u = (x - 34) / 22.5;
        return Math.abs(u) > 0.99 ? null : u < -0.75 ? 0.2 : u < -0.6 ? 0.75 : u < -0.45 ? 0.35 : u < 0.4 ? 0.08 : 0;
      });
      for (let x = 13; x <= 55; x += 0.5) {
        const u = (x - 34) / 22.5, y = 54 + Math.sqrt(Math.max(0, 1 - u * u)) * 8;
        rect(x, y, 0.8, 1.8, x < 26 ? 1 : x < 44 ? 0.8 : 0.6);
      }
    });
    grp(() => { ell(34, 44, 22.5, 10.5, 0.5, 1.15); });
    grp(() => { ell(34, 44, 19.5, 8.5, 0); });
    // 朱の練り肉（中間の網点）
    grp(() => { ell(34, 44, 18, 7.5, 0.25, 0.6); });
    ell(34, 42.5, 15, 5.5, 0.42, 0.66);
    for (let i = 0; i < 22; i++) rect(22 + (i * 17) % 25, 40 + (i * 7) % 8, 0.8, 0.8, i % 2 ? 0 : 1);
    const gx = 22 + (Math.sin(f * TAU / 48) + 1) * 6;
    line(gx, 40, gx + 5, 40, 1, 2); line(gx + 1, 39, gx + 4, 39, 1, 2);
    ell(gx + 8, 41, 0.8, 0.8, 1);
    if (d >= 0) lid();
    else {
      grp(() => { rect(25, 33, 5, 3, 0.9); });
      grp(() => { rect(39, 33, 5, 3, 0.6); });
    }
    if (f < 8) sp(47, 41, f < 3 ? 4 : 6);
    if (f >= 34 && f < 38) { line(8, 40, 4, 37, 0); line(60, 40, 64, 37, 0); line(8, 48, 4, 49, 0); line(60, 48, 64, 49, 0); }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return red_ink_pad_mono;
},
function(){
const t_square_ruler_mono = (() => {
  // T定規 1bit 12fps 48コマ
  const S16 = 76, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const t = (f + 16) % 48;
    let y, p1 = 0, p2 = 0, px = -1;
    if (t < 20) { y = 22; p1 = t / 19; px = 1; }
    else if (t < 28) { p1 = 1; y = 22 + Math.round((t - 19) * 18 / 8); }
    else if (t < 44) { p1 = 1; y = 40; p2 = (t - 28) / 15; px = 2; }
    else { p1 = 1; p2 = 1; y = 40 - Math.round((t - 43) * 18 / 4); }
    // 製図用紙
    still("paper", () => {
      grp(() => {
        rect(11, 6, 52, 57, (x, yy) => (x > 60.5 || yy > 60.5 ? 0.5 : 1));
        for (let x = 14; x <= 60; x += 7) line(x, 7, x, 60, 0.3, 1);
        for (let v = 14; v <= 60; v += 7) line(12, v, 60, v, 0.3, 1);
      });
      for (const q of [[15, 10], [58, 10], [58, 58], [15, 58]]) grp(() => { ell(q[0], q[1], 2, 2, 0.1, 0.8); });
    });
    if (p1 > 0) line(16, 20.5, 16 + p1 * 40, 20.5, 0, 3);
    if (p2 > 0) line(16, 38.5, 16 + p2 * 40, 38.5, 0, 3);
    // 透明な目盛り板
    grp(() => {
      rect(11, y, 53, 10, (x, yy) => {
        if (yy < y + 0.5) return 1;
        if (yy > y + 8) return 0.45;
        const s = ((x - yy - f) % 48 + 48) % 48;
        if (s < 3) return 1;
        return 0.8;
      });
      for (let x = 16; x <= 60; x += 2) rect(x, y + 1, 0.8, (x - 16) % 10 === 0 ? 4 : 2, 0);
    });
    // 木の頭
    grp(() => {
      rect(4, y - 8, 10, 27, (x, yy) => {
        if (yy < y - 7) return 0.9;
        if (yy > y + 17) return 0.1;
        if (x < 5.5) return 0.75;
        if (x > 11.5) return 0.2;
        return 0.45;
      });
      for (let k = 0; k < 3; k++) line(7 + k * 2, y - 5 + k * 3, 7 + k * 2, y + 12 - k * 2, 0, 1);
    });
    for (const s of [y + 1, y + 7]) { grp(() => { ell(10, s, 1.8, 1.8, 1); }); }
    // 鉛筆
    if (px > 0) {
      const p = px === 1 ? p1 : p2;
      const x = 16 + p * 40, yy = px === 1 ? 20 : 38;
      grp(() => {
        rod(x + 3, yy - 5, x + 8, yy - 14, 2.6, 2.6, 0.35, 1.05);
        poly([[x, yy], [x + 1, yy - 6], [x + 6, yy - 4]], 0.95);
        poly([[x, yy], [x, yy - 3], [x + 3, yy - 2]], 0);
        rod(x + 7, yy - 13, x + 8, yy - 15, 2.6, 2.6, 0.15, 0.7);
      });
    } else {
      const k = t < 28 ? 1 : -1;
      const o = k < 0 ? 9 : 0;
      line(34, y - 3 * k + o, 34, y - 6 * k + o, 0);
      line(44, y - 3 * k + o, 44, y - 5 * k + o, 0);
      grp(() => {
        rod(49, 57, 58, 49, 2.6, 2.6, 0.35, 1.05);
        poly([[44, 61], [47, 55], [51, 59]], 0.95);
        rod(57, 50, 59, 48, 2.6, 2.6, 0.15, 0.7);
      });
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return t_square_ruler_mono;
},
function(){
const alphorn_mono = (() => {
  // アルプホルン 1bit 12fps 48コマ
  const S16 = 76, P = 0, N = 48;
  const S = 156, K = S / S16, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 画素は 0=透明 1=黒 2=白。色の指定は 0(黒)〜1(白) の濃さ
  const mk = () => ({ b: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], post = [], cache = {};
  let cur = base, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const toX = (x) => (x + P + 0.5) * K - 0.5;
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [toX(OX + TX + dx * CA - dy * SA), toX(OY + TY + dx * SA + dy * CA)];
  }
  function put(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.b[y * S + x] = v > THR[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fnc = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / K - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - P - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fnc ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(x, y, v);
      }
    }
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, c);
  }
  // hi を渡すと球の陰影（lo が影、hi が光）
  function ell(cx, cy, rx, ry, lo, hi) {
    const fnc = typeof lo === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (fnc) return lo(lx, ly, x, y);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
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
      return inside ? (typeof c === "function" ? c(lx, ly, x, y) : c) : null;
    });
  }
  // 棒。hi を渡すと左上から光る丸棒
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let nx = -dy / L, ny = dx / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = clamp(t);
      const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      if (typeof lo === "function") return lo(lx, ly, x, y, t);
      if (hi === undefined) return lo;
      return lo + (hi - lo) * clamp((px * nx + py * ny) / r * 0.75 + 0.5);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, v, w) {
    w = w || 2;
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n - (w - 1) / 2);
      const y = Math.round(a[1] + (b[1] - a[1]) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(x + k, y + j, v);
    }
  }
  const DISC = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5 && (i || j)) DISC.push(j * S + i);
  function rim(top, dst, onEmpty) {
    const t = top.b, g = dst.b;
    for (let y = Math.max(1, top.y0); y <= top.y1; y++) {
      for (let x = Math.max(1, top.x0); x <= top.x1; x++) {
        const i = y * S + x;
        if (!t[i] || (t[i - 1] && t[i + 1] && t[i - S] && t[i + S])) continue;
        for (const d of DISC) {
          const j = i + d;
          if (j < 0 || j >= S * S || t[j]) continue;
          if (onEmpty ? !g[j] : g[j]) g[j] = 1;
        }
      }
    }
  }
  function merge(top) {
    rim(top, cur, false);
    const t = top.b, g = cur.b;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (t[i]) g[i] = t[i];
      }
    }
    cur.x0 = Math.min(cur.x0, top.x0); cur.x1 = Math.max(cur.x1, top.x1);
    cur.y0 = Math.min(cur.y0, top.y0); cur.y1 = Math.max(cur.y1, top.y1);
  }
  function wipe(L) { L.b.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; }
  // 部品ごとに黒い境界線を付けて重ねる
  function grp(fn) {
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    wipe(L); cur = L; depth++;
    fn();
    cur = prev; depth--;
    merge(L);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    let L = cache[key];
    if (!L) {
      const prev = cur;
      L = cache[key] = mk(); cur = L;
      fn();
      cur = prev;
    }
    merge(L);
  }
  // 輪郭線のあとに重ねる点
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  // きらめき（r は画素単位の腕の長さ）
  function sp(cx, cy, r) {
    post.push(() => {
      const q = dev0(cx, cy), X = q[0], Y = q[1];
      for (let i = -r - 1; i <= r + 1; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
      for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
    });
  }
  const dev0 = (x, y) => [Math.round(toX(x)), Math.round(toX(y))];
  // 黒縁つきの白い粒（r は画素半径）
  function bead(x, y, r) {
    post.push(() => {
      const q = dev0(x, y), n = Math.ceil(r) + 2;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const d = i * i + j * j;
        if (d <= r * r + 0.5) mark(q[0] + i, q[1] + j, WHITE);
        else if (d <= (r + 1.5) * (r + 1.5)) mark(q[0] + i, q[1] + j, BLACK);
      }
    });
  }
  // 枠つきの絵を角丸に切り抜く
  function mask(fn) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!fn((x + 0.5) / K - P - 0.5, (y + 0.5) / K - P - 0.5)) cur.b[y * S + x] = 0;
      }
    }
  }
  function render(frame) {
    wipe(base); cur = base; depth = 0; post.length = 0; xf();
    scene(((Math.floor(frame) % N) + N) % N);
    const g = base.b;
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
        for (const d of DISC) {
          const j = i + d, xx = j % S, yy = (j / S) | 0;
          if (j >= 0 && j < S * S && !g[j] && xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1) out[j] = BLACK;
        }
      }
    }
    xf();
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const pts = [];
    const bz = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    for (let i = 0; i <= 16; i++) pts.push([6 + i * 1.7, 24 + i * 1.95]);
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      pts.push([bz(33.2, 46, 43, t), bz(55.2, 70, 36, t)]);
    }
    // 音の輪
    for (let k = 0; k < 4; k++) {
      const u = (f + k * 12) % 48;
      const r = 8 + u * 0.33;
      for (let a = -112; a < -8; a += 8) {
        const p = a * Math.PI / 180, q = (a + 8) * Math.PI / 180;
        line(43 + Math.cos(p) * r, 33 + Math.sin(p) * r, 43 + Math.cos(q) * r, 33 + Math.sin(q) * r, 0, u < 32 ? 2 : 1);
      }
    }
    // 台の支え
    grp(() => { rod(22, 46, 18, 62, 1.2, 1.2, 0.2, 0.8); rod(22, 46, 28, 62, 1.2, 1.2, 0.1, 0.6); });
    // 木の管
    still("horn", () => {
      grp(() => {
        const n = pts.length;
        for (let i = 0; i < n - 1; i++) {
          const r = 1.7 + Math.pow(i / (n - 2), 2.3) * 6.3;
          rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r + 0.15, 0.18, 1.0);
        }
        for (const i of [5, 11, 18, 24, 30]) {
          const r = 2 + Math.pow(i / (n - 2), 2.3) * 6.3;
          const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], l = Math.hypot(dx, dy);
          const x0 = pts[i][0] - dy / l * r, y0 = pts[i][1] + dx / l * r, x1 = pts[i][0] + dy / l * r, y1 = pts[i][1] - dx / l * r;
          rod(x0, y0, x1, y1, 1.1, 1.1, 0);
          if (i % 2 === 0) line(x0, y0, x1, y1, 1, 1);
        }
      });
      // 開いた口
      grp(() => { ell(43.3, 34, 9.5, 4.5, 0.55, 1.15); });
      grp(() => { ell(43.3, 34, 7, 3, 0.25); ell(43.3, 35, 4.5, 1.8, 0); });
      // 花飾り
      for (const p of [[44, 47], [47, 50], [44, 52]]) { grp(() => { ell(p[0], p[1], 2, 2, 1); ell(p[0], p[1], 0.7, 0.7, 0); }); }
      // 吹き口
      grp(() => { rod(5, 23, 8, 26, 2, 2, 0.4, 1); ell(5, 22, 2.6, 2.6, 0.1, 0.8); });
    });
    if (f % 24 < 8) sp(36, 44, 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return alphorn_mono;
}
]);
