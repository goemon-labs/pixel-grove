window.pixelBatch("4291-mono",[
function(){
const tabla_drums_mono = (() => {
  // タブラ 1bit 12fps 48コマ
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
    const hitL = f % 12 < 4, hitR = f % 12 >= 6 && f % 12 < 10;
    const cushion = (cx, rx) => {
      grp(() => {
        rect(cx - rx, 47, rx * 2 + 1, 17, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - 55) / 8;
          if (nx * nx + ny * ny > 1) return null;
          const k = Math.floor((Math.atan2(ny, nx) + 3.2) * 3) % 3;
          const top = ny < 0.35;
          if (k === 0) return top ? 0.4 : 0.15;
          if (k === 1) return top ? 1 : 0.7;
          return (x + y) % 2.6 < 1 ? 0.9 : top ? 0.15 : 0.05;
        });
      });
    };
    const drum = (cx, ty, rx, ry, wall, lo, hi, hit) => {
      const d = hit ? (f % 2 ? 1 : 0) : 0;
      grp(() => {
        rect(cx - 20, ty, 41, 56 - ty, (x, y) => {
          const w = wall((y - ty) / (55 - ty));
          const u = (x - cx) / w;
          if (Math.abs(u) > 1) return null;
          return lo + (hi - lo) * clamp(1 - Math.abs(u + 0.45) * 0.85);
        });
        ell(cx, 54, wall(0.96), 4, lo);
      });
      // 締め紐
      for (let k = -3; k < 3; k++) {
        const a = k / 3, b = (k + 0.5) / 3, c = (k + 1) / 3;
        line(cx + a * rx, ty + ry * 0.8, cx + b * wall(0.7), ty + (55 - ty) * 0.68, 0, 2);
        line(cx + b * wall(0.7), ty + (55 - ty) * 0.68, cx + c * rx, ty + ry * 0.8, 0, 2);
      }
      for (let x = cx - wall(0.7) + 1; x < cx + wall(0.7); x += 2) {
        ell(x, ty + (55 - ty) * 0.72 + (1 - ((x - cx) / rx) ** 2), 1, 1, 1);
      }
      // 皮
      grp(() => { ell(cx, ty + 1 + d, rx + 1.5, ry + 1.2, 0.2, 0.75); });
      grp(() => { ell(cx, ty + d, rx - 0.5, ry - 0.3, hit ? 1 : 0.88, hit ? 1 : 1.05); });
      grp(() => { ell(cx, ty + d, rx * 0.5, ry * 0.52, 0.0, 0.2); });
      ell(cx - rx * 0.22, ty + d - ry * 0.2, 1, 0.8, hit ? 1 : 0.5);
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14;
        ell(cx + Math.cos(a) * rx, ty + 1 + d + Math.sin(a) * ry, 0.7, 0.7, 0);
      }
      if (hit) {
        const u = f % 6;
        for (const s of [-1, 0, 1]) {
          const x = cx + s * (rx * 0.75);
          line(x + s * u, ty - ry - 4 - u - (s ? 0 : 2), x + s * (u + 2), ty - ry - 7 - u - (s ? 0 : 2), 0, 3);
        }
      }
    };
    cushion(19, 15); cushion(48, 14);
    drum(19, 30, 14, 5.5, (t) => 13 + Math.sin(Math.min(1, t * 1.15) * 3.14) * 3 - t * 4, 0.3, 1.1, hitL);
    drum(48, 23, 11.5, 5, (t) => 11.5 + Math.sin(t * 2.7) * 3, 0.08, 0.6, hitR);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return tabla_drums_mono;
},
function(){
const hand_crank_organ_mono = (() => {
  // 手回しオルガン 1bit 12fps 48コマ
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
    still("case", () => {
      // 金の管
      const hs = [11, 14, 17, 19, 17, 14, 11];
      hs.forEach((h, i) => {
        const x = 12 + i * 5;
        grp(() => {
          rect(x, 30 - h, 5, h + 3, (lx) => (lx < x + 0.7 ? 0.7 : lx < x + 2 ? 1 : lx < x + 3.4 ? 0.65 : 0.25));
          ell(x + 2, 30 - h, 2.4, 1.6, 0.9);
          ell(x + 2, 30 - h, 1, 0.7, 0);
          rect(x + 1, 28 - Math.floor(h / 3), 3, 1.4, 0);
        });
      });
      // 箱
      grp(() => { rect(8, 31, 44, 23, (x) => (x < 11 ? 0.6 : x > 49 ? 0.15 : 0.35)); });
      grp(() => { rect(6, 29, 48, 5, (x, y) => (y < 30 ? 1 : y > 32 ? 0.4 : 0.8)); });
      grp(() => { rect(7, 52, 46, 4, (x, y) => (y < 53 ? 0.8 : y > 54.5 ? 0.15 : 0.4)); });
      grp(() => { rect(11, 36, 38, 14, 0.95); });
      grp(() => { rect(12, 37, 36, 12, 0.12); });
      for (const p of [[22, 39], [23, 47], [37, 39], [36, 47]]) { grp(() => { ell(p[0], p[1], 2.4, 1.3, 0.6); }); }
      const flower = (x, y, a, b) => {
        grp(() => {
          for (let k = 0; k < 5; k++) {
            const an = k * TAU / 5 - 1.57;
            ell(x + Math.cos(an) * 3, y + Math.sin(an) * 3, 2.2, 2.2, a);
          }
        });
        grp(() => { ell(x, y, 1.6, 1.6, b); });
      };
      flower(30, 43, 1, 0.4);
      flower(17, 43, 0.82, 0.3);
      flower(43, 43, 1, 0.4);
      // 車輪
      for (const wx of [16, 44]) {
        grp(() => { ell(wx, 57, 7, 7, 0.2, 0.85); });
        grp(() => { ell(wx, 57, 5, 5, 0); });
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6;
          line(wx, 57, wx + Math.cos(a) * 4.5, 57 + Math.sin(a) * 4.5, 1, 2);
        }
        grp(() => { ell(wx, 57, 2, 2, 0.8, 1.1); });
      }
    });
    // ハンドル
    const a = f * TAU / 24;
    const kx = 57 + Math.cos(a) * 5, ky = 42 + Math.sin(a) * 7;
    grp(() => { rod(51, 42, 57, 42, 2, 2, 0.3, 0.9); });
    grp(() => { rod(57, 42, kx, ky, 1.6, 1.6, 0.5, 1.05); ell(57, 42, 3, 3, 0.3, 1); });
    grp(() => { rod(kx, ky, kx + 3, ky, 2.4, 2.4, 0.15, 0.7); });
    // 音符
    const cols = [0.3, 0.75, 0.55, 0.05];
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const left = i % 2 === 0;
      const x = (left ? 10 : 52) + (left ? -3 : 5) * u + Math.sin(u * 9) * 2;
      const y = 26 - u * 19;
      grp(() => {
        ell(x, y, 2.6, 2.1, cols[i]);
        rect(x + 1, y - 7, 2, 7, cols[i]);
        rect(x + 3, y - 7, 1, 2, cols[i]); rect(x + 4, y - 5, 1, 2, cols[i]);
      });
      ell(x - 1, y - 0.6, 0.7, 0.7, 1);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return hand_crank_organ_mono;
},
function(){
const tape_reel_deck_mono = (() => {
  // オープンリールデッキ 1bit 12fps 48コマ
  const S16 = 70, P = 0, N = 48;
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
    still("case", () => {
      rect(9, 62, 7, 3, 0.15); rect(52, 62, 7, 3, 0.15);
      grp(() => {
        rect(6, 5, 56, 57, (x, y) => {
          if (y < 6.5) return 1;
          if (y > 59) return 0.25;
          if (x < 8) return 0.95;
          if (x > 59) return 0.4;
          return 0.74;
        });
      });
      for (const p of [[9, 9], [58, 9], [9, 58], [58, 58]]) { grp(() => { ell(p[0], p[1], 1.5, 1.5, 0.2); }); }
      // テープ経路
      line(9, 23, 17, 40, 0, 3); line(58, 23, 50, 40, 0, 3);
      line(17, 40, 50, 40, 0, 3);
      grp(() => { rect(26, 36, 16, 7, (x, y) => (y < 37 ? 0.9 : 0.4)); rect(30, 39, 2, 3, 0); rect(36, 39, 2, 3, 0); });
      for (const x of [18, 49]) { grp(() => { ell(x, 39, 2.6, 2.6, 0.4, 1.1); }); ell(x, 39, 0.8, 0.8, 0); }
    });
    const rot = f * TAU / 24;
    [[21, 21, 10.5], [47, 21, 8.5]].forEach((r, n) => {
      const cx = r[0], cy = r[1];
      grp(() => { ell(cx, cy, 13, 13, 0.5, 1.1); });
      grp(() => { ell(cx, cy, 11.5, 11.5, 0); });
      ell(cx, cy, r[2], r[2], (x, y) => (Math.hypot(x - cx, y - cy) % 2 < 0.55 ? 0.6 : 0.25));
      // 3本スポーク
      grp(() => {
        rect(cx - 12, cy - 12, 25, 25, (x, y) => {
          const u = x - cx, v = y - cy, d = Math.hypot(u, v);
          if (d > 11.8) return null;
          let p = ((Math.atan2(v, u) - rot - n) * 3 / TAU) % 1;
          if (p < 0) p += 1;
          if (d > 4 && p < 0.34) return p < 0.24 ? 1 : 0.65;
          return d > 10.8 ? 0.9 : null;
        });
      });
      grp(() => { ell(cx, cy, 4.5, 4.5, 0.5, 1.1); });
      for (let k = 0; k < 3; k++) {
        const a = rot + n + k * TAU / 3;
        ell(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, 0.8, 0.8, 0);
      }
      grp(() => { ell(cx, cy, 1.4, 1.4, 0.3); });
    });
    // 針の計器
    [10, 37].forEach((x, n) => {
      grp(() => { rect(x, 45, 21, 10, 1); });
      for (let k = 0; k <= 8; k++) {
        const a = -2.36 + k * 0.196;
        rect(x + 10 + Math.cos(a) * 9, 55 + Math.sin(a) * 8, 0.8, k > 5 ? 1.8 : 0.8, 0);
      }
      const sw = -1.75 + 0.45 * Math.sin(f * TAU / 12 + n * 1.7) + 0.25 * Math.sin(f * TAU / 8 + n);
      line(x + 10, 54, x + 10 + Math.cos(sw) * 8, 54 + Math.sin(sw) * 8, 0, 2);
      rect(x + 9, 53, 3, 2, 0);
    });
    // つまみ
    [13, 22, 46, 55].forEach((x, i) => {
      grp(() => { ell(x, 58.5, 2.8, 2.8, 0.0, 0.6); });
      ell(x + (i % 2 ? 1 : -1), 57.3, 0.8, 0.8, 1);
    });
    for (let i = 0; i < 4; i++) grp(() => { rect(28 + i * 3, 57, 2, 4, i === 1 ? 0.5 : 0.15); });
    const on = Math.floor(f / 6) % 2;
    grp(() => { rect(33, 9, 3, 3, on ? 1 : 0); });
    if (on) sp(34, 10, 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return tape_reel_deck_mono;
},
function(){
const barcode_scanner_gun_mono = (() => {
  // バーコードリーダー 1bit 12fps 48コマ
  const S16 = 70, P = 0, N = 48;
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
    // バーコードの札
    grp(() => {
      rect(55, 12, 11, 36, 1);
      const w = [2, 1, 1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 2];
      let y = 16;
      for (let i = 0; i < w.length && y < 44; i++) {
        if (i % 2 === 0) rect(57, y, 7, w[i], 0);
        y += w[i] + 1;
      }
    });
    // 握り（黒）
    grp(() => {
      poly([[14, 29], [30, 29], [24, 55], [22, 61], [8, 61], [7, 56]], (x, y) => {
        const u = x + (y - 29) * 0.3;
        return u < 17 ? 0.55 : u < 20 ? 0.32 : u < 29 ? 0.12 : 0;
      });
      for (let k = 0; k < 5; k++) line(13 - k, 37 + k * 4, 19 - k, 38 + k * 4, 0, 2);
    });
    grp(() => { rect(6, 57, 20, 7, (x, y) => (y < 58 ? 0.7 : y > 61.5 ? 0 : 0.2)); });
    // 引き金
    const pull = f >= 6 && f < 14 ? 2 : 0;
    grp(() => { rod(34, 33, 36, 44, 1.2, 1.2, 0.5); rod(36, 44, 26, 47, 1.2, 1.2, 0.5); });
    grp(() => { rod(31 - pull, 32, 30 - pull, 40, 2.2, 1.6, 0.1, 0.7); });
    // 灰色の頭部
    grp(() => {
      poly([[8, 16], [14, 10], [36, 10], [45, 15], [45, 30], [36, 33], [13, 32], [8, 27]], (x, y) => {
        if (y < 13) return 1;
        if (y < 18) return 0.88;
        if (y < 25) return 0.68;
        if (y < 29) return 0.45;
        return 0.28;
      });
      line(12, 24, 40, 24, 0, 1); line(12, 25, 40, 25, 1, 1);
      for (let k = 0; k < 4; k++) line(13 + k * 3, 16, 11 + k * 3, 21, 0, 2);
    });
    grp(() => {
      poly([[42, 13], [48, 14], [48, 31], [42, 32]], (x) => (x < 44 ? 0.3 : 0.1));
      rect(46, 17, 2, 11, f >= 6 && f < 16 ? 1 : 0.5);
    });
    // 灯
    const pip = f >= 14 && f < 20;
    grp(() => { rect(30, 11, 7, 4, pip ? 1 : 0.25); });
    // 扇形の光
    const sweep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1][(f + 5) % 24];
    for (const ey of [14, 45]) {
      for (let x = 49; x < 57; x += 2) {
        const t = (x - 48) / 8;
        rect(x, 22 + (ey - 22) * t, 1, 1, 0);
      }
    }
    const ty = 16 + sweep * 2.3;
    line(48.5, 22, 56, ty, 0, 4); line(56, ty, 65, ty, 0, 4);
    line(48.5, 22, 56, ty, 1, 2); line(56, ty, 65, ty, 1, 2);
    bead(49, 22, 1.6);
    if (pip) sp(33, 7, 6);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return barcode_scanner_gun_mono;
},
function(){
const silicon_wafer_mono = (() => {
  // シリコンウエハー 1bit 12fps 48コマ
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
    const cx = 34, cy = 33, rx = 28, ry = 26;
    const inD = (x, y, oy) => {
      const nx = (x - cx) / rx, ny = (y - cy - oy) / ry;
      return nx * nx + ny * ny <= 1 && y - oy < cy + ry - 2;
    };
    const full = (oy, fn) => rect(cx - rx, cy - ry + oy, rx * 2 + 1, ry * 2 + 1, (x, y) => (inD(x, y, oy) ? fn(x, y) : null));
    still("edge", () => {
      grp(() => {
        full(4, () => 0.15);
        full(3, (x) => (x < 30 ? 0.6 : 0.35));
        full(2, (x) => (x < 24 ? 1 : x < 44 ? 0.75 : 0.45));
      });
    });
    // 虹の帯（濃淡の段で表す）
    const bands = [0.2, 0.34, 0.5, 0.66, 0.82, 0.98, 0.82, 0.66, 0.5, 0.34, 0.2, 0.1];
    const th = f * TAU / 48;
    const dir = 0.7 + 0.5 * Math.sin(th);
    const ux = Math.cos(dir), uy = Math.sin(dir);
    grp(() => {
      full(0, (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 0.9) return nx + ny < -0.4 ? 1 : nx + ny < 0.6 ? 0.8 : 0.6;
        const gx = ((x + 1.5) % 6 + 6) % 6, gy = ((y + 4.5) % 6 + 6) % 6;
        const s = (x - cx) * ux + (y - cy) * uy;
        const k = Math.floor(((s / 4.5 + f / 4) % 12 + 12) % 12);
        if (gx < 1 || gy < 1) return 0;
        const c = bands[k];
        if (gx < 1.9 || gy < 1.9) return c + 0.3;
        if (gx >= 3 && gx <= 5 && gy >= 3 && gy <= 5) return c - 0.2;
        return c;
      });
    });
    const t = f % 24;
    if (t < 8) sp(19, 17, t < 3 ? 4 : t < 5 ? 8 : 4);
    if (t >= 12 && t < 20) sp(49, 45, t < 15 ? 4 : t < 17 ? 6 : 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return silicon_wafer_mono;
},
function(){
const beeswax_cakes_mono = (() => {
  // 蜜蝋の塊 1bit 12fps 48コマ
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
    const block = (cx, cy, phase) => {
      const rx = 15, ry = 7, h = 11;
      const hex = [[cx - rx, cy], [cx - rx / 2, cy - ry], [cx + rx / 2, cy - ry], [cx + rx, cy], [cx + rx / 2, cy + ry], [cx - rx / 2, cy + ry]];
      const s = (f + phase) % 48;
      const lx = cx - rx - 4 + s * 1.3;
      // 移る光の帯
      const lit = (v) => (x, y) => {
        const d = x + (y - cy) * 0.6 - lx;
        return d >= 0 && d < 3 ? 1 : v;
      };
      grp(() => {
        poly([hex[0], hex[5], [hex[5][0], hex[5][1] + h], [hex[0][0], hex[0][1] + h]], lit(0.62));
        poly([hex[5], hex[4], [hex[4][0], hex[4][1] + h], [hex[5][0], hex[5][1] + h]], lit(0.42));
        poly([hex[4], hex[3], [hex[3][0], hex[3][1] + h], [hex[4][0], hex[4][1] + h]], lit(0.2));
        line(hex[5][0], hex[5][1], hex[5][0], hex[5][1] + h - 1, 0, 1);
        line(hex[4][0], hex[4][1], hex[4][0], hex[4][1] + h - 1, 0, 1);
        poly(hex, lit(0.86));
        line(hex[0][0] + 1, cy, hex[5][0], hex[5][1], 0, 1);
        line(hex[5][0], hex[5][1], hex[4][0], hex[4][1], 0, 1);
        line(hex[4][0], hex[4][1], hex[3][0] - 1, cy, 0, 1);
        line(hex[0][0] + 2, cy + 1.3, hex[5][0], hex[5][1] + 1.3, 1, 1);
        line(hex[5][0], hex[5][1] + 1.3, hex[4][0], hex[4][1] + 1.3, 1, 1);
        ell(cx, cy, 6, 2.5, 1); ell(cx + 1, cy + 0.5, 4, 1.5, 0.75);
      });
    };
    block(21, 41, 8);
    block(45, 43, 0);
    block(33, 24, 16);
    // 蜜
    const t = f % 24;
    grp(() => {
      rod(25, 29, 33, 32, 1.6, 2, 0.15, 0.7);
      rod(31, 31, 31, 37, 1.4, 1, 0.15, 0.6);
      if (t < 8) ell(31, 37 + t * 0.4, 1.6 + t * 0.1, 1.8 + t * 0.15, 0.15, 0.7);
      else ell(31, 36.5, 1.5, 1.5, 0.15, 0.7);
    });
    if (t >= 8) {
      const y = 40 + (t - 8) * (t - 8) * 0.09;
      if (y < 61) grp(() => { ell(31, y, 2, 2.6, 0.15, 0.8); });
    }
    ell(30.3, 31, 0.8, 0.8, 1); ell(26.5, 29.2, 0.8, 0.8, 1);
    // 蜂の巣片
    const cell = (x, y) => {
      grp(() => {
        poly([[x - 4.5, y], [x - 2, y - 4], [x + 2, y - 4], [x + 4.5, y], [x + 2, y + 4], [x - 2, y + 4]], (lx, ly) => (ly < y ? 1 : 0.7));
        poly([[x - 2.5, y], [x - 1, y - 2], [x + 1, y - 2], [x + 2.5, y], [x + 1, y + 2], [x - 1, y + 2]], (lx, ly) => (ly < y ? 0 : 0.35));
      });
    };
    cell(48, 54); cell(55, 58); cell(41, 58); cell(12, 57);
    if (f % 24 < 8) sp(24, 19, f % 24 < 4 ? 4 : 6);
    if (f % 24 >= 12 && f % 24 < 20) sp(55, 38, 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return beeswax_cakes_mono;
},
function(){
const hunger_gauge_meat_mono = (() => {
  // 満腹度ゲージ 1bit 12fps 48コマ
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
    // 表示枠
    still("frame", () => {
      grp(() => { rect(5, 27, 66, 24, (x, y) => (y < 28.5 ? 1 : y > 48.5 ? 0.15 : x < 6.5 ? 0.8 : x > 68.5 ? 0.3 : 0.55)); });
      grp(() => { rect(7, 29, 62, 20, 0.1); });
      for (const p of [[6, 28], [69, 28], [6, 49], [69, 49]]) { ell(p[0], p[1], 0.8, 0.8, 1); }
    });
    let filled = 0;
    const level = [1, 1, 1, 1, 1], jump = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      // 右から順に減る
      const gone = 4 + (4 - i) * 5;
      const back = 33 + i * 5;
      if (f >= gone && f < back) level[i] = 0;
      if (f >= gone && f < gone + 2) level[i] = 2;
      const u = f - back;
      if (u >= 0 && u < 6) jump[i] = [2, 5, 6, 5, 2, -1][u];
      if (level[i] === 1) filled++;
    }
    for (let i = 0; i < 5; i++) {
      const x = 13 + i * 12.5, y = 37 - jump[i];
      const full = level[i] === 1, flash = level[i] === 2;
      grp(() => {
        const bone = full ? 1 : flash ? 1 : 0.3;
        rod(x, y + 3, x - 3, y + 8, 1.3, 1.3, bone);
        ell(x - 4.6, y + 7.6, 1.9, 1.9, bone);
        ell(x - 2.4, y + 10, 1.9, 1.9, bone);
      });
      grp(() => {
        ell(x + 1, y - 3, 5.2, 6.2, full ? 0.2 : flash ? 0.9 : 0.04, full ? 0.9 : flash ? 1.1 : 0.22);
        rod(x, y, x - 1, y + 4, 4, 1.8, full ? 0.45 : flash ? 1 : 0.12);
      });
      if (full) {
        ell(x - 1.4, y - 6, 1.3, 1.1, 1);
        line(x - 1, y + 1, x + 3, y - 3, 0, 2); line(x + 2, y + 2, x + 4, y, 0, 2);
      }
      if (jump[i] > 3) sp(x + 3, y - 12, 4);
      if (flash) { line(x - 7, y - 10, x - 5, y - 8, 0); line(x + 4, y - 8, x + 6, y - 10, 0); line(x, y - 13, x, y - 11, 0); }
    }
    // 下の残量灯
    for (let i = 0; i < 5; i++) {
      grp(() => { rect(17 + i * 9, 55, 6, 4, i < filled ? (filled < 3 ? 0.5 : 0.85) : 0.1); });
      if (i < filled) rect(17 + i * 9, 55, 6, 1, 1);
    }
    if (filled === 5 && f % 12 < 6) { sp(9, 22, 4); sp(66, 20, 6); }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return hunger_gauge_meat_mono;
},
function(){
const music_note_flurry_mono = (() => {
  // 音符の舞 1bit 12fps 48コマ
  const S16 = 74, P = 0, N = 48;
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
    // 赤・青・黄・緑を濃さで描き分ける
    const ramps = [[0.05, 0.4], [0.35, 0.75], [0.85, 1.1], [0.55, 0.9], [0.0, 0.3], [0.45, 0.85]];
    const pos = (u) => [34 + Math.sin(u * TAU * 1.5) * (9 + u * 11), 56 - u * 40];
    // 湧き出す光と星
    grp(() => { ell(34, 61, 13, 2.8, 0.35); });
    grp(() => { ell(34, 61, 9, 1.6, 0.85); });
    for (let i = 0; i < 12; i++) {
      const u = ((f + i * 4) % 48) / 48;
      const p = pos(Math.max(0, u - 0.09));
      const x = p[0] + ((i * 7) % 5) - 2, y = p[1] + 4;
      if ((i + Math.floor(f / 3)) % 3 === 0) sp(x, y, 4);
      else bead(x, y, 1);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const p = pos(u);
      const x = p[0], y = p[1] - Math.abs(Math.sin(u * TAU * 4)) * 2;
      const lo = ramps[i][0], hi = ramps[i][1];
      const s = u < 0.08 ? 0.7 : 1;
      xf(0.3 * Math.sin(u * TAU * 4), x, y - 4);
      grp(() => {
        if (i % 3 === 1) {
          ell(x - 4, y, 3.6 * s, 3 * s, lo, hi);
          ell(x + 5, y - 2, 3.6 * s, 3 * s, lo, hi);
          rect(x - 2, y - 10 * s, 2, 10 * s, lo);
          rect(x + 7, y - 12 * s, 2, 10 * s, lo);
          poly([[x - 2, y - 11 * s], [x + 9, y - 13 * s], [x + 9, y - 9 * s], [x - 2, y - 7 * s]], (lx, ly) => (ly < y - 10 * s ? hi : lo));
        } else {
          ell(x - 1, y, 4.6 * s, 3.6 * s, lo, hi);
          rect(x + 2, y - 12 * s, 2, 12 * s, lo);
          rod(x + 3, y - 11 * s, x + 7, y - 7 * s, 1.6, 1.4, lo, hi);
          rod(x + 7, y - 7 * s, x + 6, y - 4 * s, 1.3, 0.7, lo, hi);
        }
      });
      ell(x - (i % 3 === 1 ? 5 : 3), y - 1, 0.8, 0.8, 1);
    }
    xf();
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return music_note_flurry_mono;
},
function(){
const kongo_jitte_mono = (() => {
  // 十手 1bit 12fps 48コマ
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
    const sw = Math.sin(f * TAU / 48 * 2);
    // 房紐
    const kx = 17 + sw * 3, ky = 52;
    grp(() => {
      rod(16, 47, 14 + sw, 50, 1.2, 1.2, 0.4);
      rod(14 + sw, 50, kx, ky, 1.2, 1.2, 0.4);
      rod(16, 47, 20 + sw * 1.5, 49, 1.2, 1.2, 0.6);
      rod(20 + sw * 1.5, 49, kx, ky, 1.2, 1.2, 0.6);
    });
    grp(() => {
      poly([[kx - 3, ky + 2], [kx + 3, ky + 2], [kx + 6 + sw * 3, 63], [kx - 6 + sw * 3, 63]], (x, y) => (x < kx + sw * 2 ? 0.7 : 0.35));
      for (let k = -4; k <= 4; k += 2) line(kx + k * 0.3, ky + 5, kx + k + sw * 3, 63, 0, 1);
    });
    grp(() => { ell(kx, ky + 1, 3.5, 3, 0.2, 0.8); });
    grp(() => { rect(kx - 3, ky + 3, 7, 1, 1); });
    // 鉤
    grp(() => {
      rod(36, 29, 28, 22, 2.4, 2.2, 0.15, 0.9);
      rod(28, 22, 30, 19, 2.2, 2.1, 0.2, 1.0);
      rod(30, 19, 40, 9, 2.1, 0.9, 0.25, 1.05);
    });
    // 棒身
    grp(() => {
      rod(30, 35, 57, 8, 3.2, 2.6, 0.1, 1.1);
      ell(57.5, 7.5, 2.8, 2.8, 0.3, 1.1);
      line(33, 31, 55, 9, 1, 2);
    });
    // 柄（菱巻き）
    grp(() => {
      rod(30, 35, 18, 47, 3.6, 3.6, (x, y) => {
        const b = (((x + y) % 6) + 6) % 6;
        if (b < 1.2) return 0;
        if (b < 2.6) return x + y < 65 ? 1 : 0.75;
        const a = (((x - y) % 4) + 4) % 4;
        return a < 2 ? 0.1 : 0.35;
      });
    });
    grp(() => { rod(27.5, 32.5, 33, 38, 2.4, 2.4, 0.4, 1.1); });
    grp(() => { ell(16.5, 48, 3.8, 3.8, 0.45, 1.1); ell(16.5, 48, 1.4, 1.4, 0); });
    // 走る光
    const t = f % 48;
    if (t < 20) {
      const u = t / 19;
      const x = 33 + u * 24, y = 31 - u * 24;
      line(x - 3, y + 3, x, y, 1, 3);
      sp(x, y, t > 14 ? (t < 17 ? 6 : 8) : 4);
    }
    if (t >= 26 && t < 34) sp(40, 10, t < 30 ? 4 : 6);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return kongo_jitte_mono;
},
function(){
const back_scratcher_mono = (() => {
  // 孫の手 1bit 12fps 48コマ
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
    const dy = [0, 1, 3, 3, 1, 0, -1, -3, -3, -1, 0, 0][f % 12];
    const sw = Math.sin(f * TAU / 24 * 2 - 1);
    // 赤い紐
    const hx = 20, hy = 50 + dy;
    const kx = 33 + sw * 3, ky = 53 + dy;
    grp(() => {
      rod(hx, hy, 27, 47 + dy + sw, 1.1, 1.1, 0.4);
      rod(27, 47 + dy + sw, kx, ky - 1, 1.1, 1.1, 0.4);
      rod(hx, hy, 26 + sw, 54 + dy, 1.1, 1.1, 0.55);
      rod(26 + sw, 54 + dy, kx, ky, 1.1, 1.1, 0.55);
    });
    grp(() => {
      poly([[kx - 2, ky + 1], [kx + 3, ky + 1], [kx + 5 + sw * 2, ky + 9], [kx - 3 + sw * 2, ky + 9]], (x) => (x < kx + 1 ? 0.55 : 0.28));
      for (let k = -1; k <= 1; k++) line(kx + k, ky + 3, kx + k * 2.4 + sw * 2, ky + 9, 0, 1);
    });
    grp(() => { ell(kx, ky, 2.8, 2.6, 0.25, 0.9); });
    xf(0, 0, 0, 0, dy);
    // 指（奥から）
    for (let i = 0; i < 4; i++) {
      const bx = 34 + i * 5.2, by = 12 + i * 2.6;
      grp(() => {
        rod(bx, by + 4, bx + 2.5, by - 3, 2.8, 2.6, 0.2, 1.05);
        rod(bx + 2.5, by - 3, bx + 6.5, by - 2, 2.6, 2.3, 0.2, 1.05);
        rod(bx + 6.5, by - 2, bx + 7, by + 2, 2.3, 1.7, 0.15, 0.9);
      });
    }
    // 柄と掌
    grp(() => {
      rod(19, 54, 37, 22, 3.4, 3.4, 0.18, 1.05);
      poly([[33, 21], [34, 14], [39, 16], [53, 23], [52, 27], [41, 29]], (x, y) => (x + y < 54 ? 1 : x + y < 64 ? 0.82 : x + y < 74 ? 0.64 : 0.42));
    });
    for (let i = 0; i < 3; i++) line(39 + i * 5, 18 + i * 2.6, 36 + i * 5, 23 + i * 2, 0, 1);
    // 竹の節
    for (const u of [0.28, 0.72]) {
      const x = 19 + 18 * u, y = 54 - 32 * u;
      line(x - 3, y - 2, x + 3, y + 1, 0, 2);
      line(x - 2, y - 3, x + 3, y, 1, 2);
    }
    ell(20, 51, 1.3, 1.3, 0);
    xf();
    // こする線
    if (Math.abs(dy) >= 1) { line(59, 28, 63, 27, 0); line(58, 33, 62, 34, 0); line(54, 36, 56, 39, 0); }
    if (f % 24 < 6) sp(24, 24, f % 24 > 2 ? 6 : 4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return back_scratcher_mono;
}
]);
