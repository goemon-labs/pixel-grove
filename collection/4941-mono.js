window.pixelBatch("4941-mono",[
function(){
const food_waste_dryer_mono = (() => {
  // 生ごみ処理機 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const open = f < 14, dry = f >= 32;
    // 開いた蓋
    if (open) {
      part(() => {
        xf(0.5, 54, 25);
        box(20, 19, 34, 7, 0.45, 3);
        box(31, 16, 12, 4, 0.2, 1);
        line(24, 21, 40, 21, W, 2);
        still();
      });
    }
    // 本体（白と緑の二色を白と中間網点で）
    part(() => {
      box(16, 24, 40, 38, 0.85, 7);
      box(16, 24, 40, 9, 0.4, 4);
      line(17, 34, 55, 34, B, 2);
    });
    for (const x of [20, 44]) part(() => { box(x, 61, 8, 4.5, 0.15); });
    if (open) {
      part(() => { ell(36, 26, 15, 3.8, B); ell(36, 27, 12, 2, 0.25); });
    } else {
      part(() => {
        box(18, 18, 36, 8, 0.45, 4);
        box(30, 15, 12, 4, 0.2, 1);
        line(23, 20.5, 33, 20.5, W, 2);
      });
    }
    // 中が見える丸窓
    part(() => { ell(36, 46, 14.5, 14.5, 0.25, 0.85); });
    part(() => { ell(36, 46, 11.5, 11.5, B); });
    if (f >= 8 && !dry) {
      const a0 = f * Math.PI / 6;
      [[0.55, 4, 2.4], [0.8, 4, 3], [W, 3.4, 2], [0.4, 3.6, 2.6], [0.95, 2.4, 2.4]].forEach((q, i) => {
        const a = a0 + i * 1.26, x = 36 + Math.cos(a) * 6.5, y = 46 + Math.sin(a) * 6.5;
        part(() => { xf(a, x, y); ell(x, y, q[1], q[2], q[0]); line(x - q[1] * 0.5, y, x + q[1] * 0.5, y, B, 1); still(); }, 1);
      });
      arc(36, 46, 9.6, a0, a0 + 1.1, 1);
      arc(36, 46, 9.6, a0 + 3.14, a0 + 4.2, 1);
    } else {
      part(() => {
        ell(36, 54, 9, 5, 0.3, 0.75);
        for (let i = 0; i < 26; i++) dot(29 + (i * 11) % 15, 51 + (i * 7) % 6, i % 3 ? B : W, 1);
      }, 1);
      if (dry) for (let i = 0; i < 6; i++) dot(30 + (i * 5) % 13, 39 + ((f * 2 + i * 7) % 11), W, 2);
    }
    line(27.5, 41, 31.5, 36.8, W, 2); line(26.5, 44, 28, 42.4, W, 2);
    // 表示灯
    part(() => {
      ell(48.5, 29, 3, 3, B);
      ell(48.5, 29, 2, 2, dry ? W : open ? 0.4 : f % 6 < 3 ? 0.95 : 0.6);
    }, 1);
    line(21, 29, 31, 29, W, 2);
    line(20, 38, 20, 55, W, 2);
    // 落ちる野菜くず
    if (f < 12) {
      const y = 8 + f * 1.5;
      xf(0, 0, 0, 13 - f * 0.9, 0);
      part(() => { tube(28, y, 33, y + 4, 3.1, 0.9, 0.55); line(27, y - 2, 24, y - 4, B, 3); });
      part(() => { xf(0.6 + f * 0.2, 39, y - 1, 13 - f * 0.9, 0); ell(39, y - 1, 5, 2.9, 0.85); line(35, y - 1, 43, y - 1, B, 1); });
      still();
      xf(0, 0, 0, 13 - f * 0.9, 0);
      part(() => { path([[43, y + 6], [46, y + 3], [49, y + 6], [48, y + 9]], 1.4, 1.4, W); });
      still();
    }
    if (dry && f % 8 < 4) { spark(10, 30, 2); spark(61, 45, 1); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return food_waste_dryer_mono;
},
function(){
const makgeolli_mono = (() => {
  // マッコリ 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const bob = Math.sin(ph * 2);
    // 浅い椀
    part(() => {
      ell(43, 60, 15, 6, 0.3);
      shape(19, 54, 67, 65, (x, y) => {
        const nx = (x - 43) / 23, ny = (y - 54) / 11;
        if (nx * nx + ny * ny > 1) return null;
        return clamp(0.55 - nx * 0.45 - ny * 0.25, 0, 1);
      });
      ell(43, 54, 23, 6.5, 0.5, 0.95);
      ell(43, 54.5, 20, 4.8, W);
      line(24, 57, 30, 61, W, 2);
    });
    const rr = (f % 12) / 12;
    shape(24, 50, 62, 59, (x, y) => {
      const d = Math.hypot((x - 50) / (3 + rr * 9), (y - 55) / (1 + rr * 2.5));
      return d > 0.78 && d < 1.06 ? B : null;
    }, true);
    xf(0.3, 24, 28, 0, bob);
    // 持ち手
    part(() => {
      path([[12, 24], [11, 13], [18, 8], [28, 8], [35, 13], [36, 22]], 2.2, 2.2, 0.65);
      path([[16, 9.5], [23, 7.5], [30, 9.5]], 2.9, 2.9, 0.15);
      line(17, 8.5, 28, 8.5, W, 1);
    });
    // 注ぎ口
    part(() => { path([[34, 32], [42, 28], [47, 23]], 4.3, 2.5, 0.65); });
    // でこぼこの金属やかん
    part(() => {
      ell(23, 30, 17, 14, 0.2, 1);
      box(9, 36, 29, 8, 0.5, 4);
      ell(14, 33, 4, 3.4, 0.35, null, true);
      ell(13, 32, 2.4, 2, 0.85, null, true);
      ell(31, 38, 3, 2, 0.25, null, true);
      ell(19, 22.5, 4, 2.4, W, null, true);
      line(10, 37, 37, 37, B, 1);
    });
    part(() => { ell(23, 18.5, 10, 3.8, 0.4, 0.95); });
    part(() => { ell(23, 14.5, 3, 2.8, 0.1, 0.5); });
    const tip = fwd(48, 22);
    still();
    // 注ぐ流れ
    part(() => { path([[tip[0], tip[1]], [tip[0] + 3, tip[1] + 3], [tip[0] + 4, tip[1] + 11], [51, 54]], 1.9, 2.5, W); });
    for (let k = 0; k < 3; k++) {
      const t = ((f * 2 + k * 8) % 24) / 24;
      dot(tip[0] + 3 + t * 1.5, tip[1] + 3 + t * (50 - tip[1]), B, 2);
    }
    ell(51, 54.5, 4 + (f % 4 < 2 ? 1 : 0), 1.8, W);
    // はじける泡
    [[30, 54, 0], [37, 56, 5], [58, 54, 9], [44, 57, 13], [34, 52, 18], [60, 56, 21]].forEach(q => {
      const t = (f + q[2]) % 24;
      if (t < 14) {
        const r = 1.4 + Math.floor(t / 6) * 0.8;
        ell(q[0], q[1], r + 0.5, r + 0.5, B);
        ell(q[0], q[1], r - 0.4, r - 0.4, W);
      } else if (t < 18) {
        dot(q[0] - 3, q[1] - 2, B); dot(q[0] + 3, q[1] - 2, B); dot(q[0], q[1] - 3.5, B);
      }
    });
    if (f % 16 < 6) spark(57, 44, f % 16 < 3 ? 1 : 2);
    if ((f + 8) % 16 < 6) spark(63, 36, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return makgeolli_mono;
},
function(){
const obidome_netsuke_mono = (() => {
  // 根付の飾り 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const sw = Math.sin(ph) * 3.5;
    const tw = (f >= 20 && f < 32) ? [0, -0.18, -0.3, -0.1, 0.05, -0.22, -0.3, -0.15, 0, 0.05, 0, 0][f - 20] : 0;
    const breath = Math.sin(ph * 2) * 0.6;
    // 赤い組紐（斜めの編み目）
    const braid = (p, r) => {
      part(() => {
        path(p, r + 0.3, r + 0.3, 0.3);
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i], b = p[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.8);
          for (let k = 0; k < n; k++) {
            const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
            line(x - 0.7, y - 0.7, x + 0.7, y + 0.7, W, 1);
          }
        }
      }, 1);
    };
    const bx = 46 + sw * 0.6;
    braid([[bx, 22], [bx - 8 + sw, 13], [bx - 4 + sw, 6], [bx + 6 + sw, 6], [bx + 9 + sw, 12], [bx, 22]], 1.4);
    braid([[bx, 24], [49 + sw * 0.3, 31], [46, 39]], 1.5);
    braid([[bx + 1, 24], [57 + sw, 28], [61 + sw, 37]], 1.2);
    part(() => {
      poly([[59 + sw, 37], [63 + sw, 37], [66 + sw * 0.8, 47], [57 + sw * 0.8, 47]], 0.3);
      for (let k = 0; k < 4; k++) line(60 + sw + k, 40, 58.5 + sw * 0.8 + k * 2.2, 46, W, 1);
      box(58 + sw, 35, 7, 4, 0.75, 1);
    });
    // 緒締め玉
    part(() => {
      ell(bx, 22, 5.6, 5.6, 0.1, 0.8);
      line(bx - 4.5, 23.5, bx + 4.5, 21.5, W, 1);
      dot(bx - 2, 19.5, W, 3);
    });
    // 象牙の兎（体）
    part(() => {
      ell(39, 50 - breath * 0.5, 24, 16 + breath, 0.5, 1);
      ell(54, 54, 9, 9, 0.55, 0.95);
      for (let k = 0; k <= 8; k++) dot(52 + Math.cos(2.6 + k * 0.25) * 10, 55 + Math.sin(2.6 + k * 0.25) * 10, B, 2);
      line(38, 62, 50, 62, B, 1);
    });
    part(() => { ell(62, 50, 5, 5, 0.65, 1); });
    part(() => { xf(-0.32 + tw * 0.5, 30, 40); ell(42, 36, 13, 4.3, 0.45, 0.8); still(); });
    // 頭
    part(() => { ell(24, 50, 15, 13, 0.65, 1); ell(15, 55, 7, 6, 0.8, 1); });
    part(() => {
      xf(-0.02 + tw, 28, 41);
      ell(42, 41, 15, 5.3, 0.7, 1);
      ell(43, 41.5, 11, 2.3, 0.5);
      still();
    });
    // 眠る顔
    line(15, 49, 17, 51, B, 2); line(17, 51, 21, 51, B, 2); line(21, 51, 23, 49, B, 2);
    line(17, 51, 16, 53, B, 1); line(20, 51, 20, 53, B, 1);
    box(10, 53.5, 3, 2.2, B); line(11, 56, 11, 58, B, 1); line(11, 58, 14, 59, B, 1);
    for (let k = 0; k < 3; k++) line(19 + k * 1.8, 57, 18 + k * 1.8, 55, B, 1);
    // 前足と彫り線
    for (const x of [20, 32]) part(() => { ell(x, 63, 6.2, 3.2, 0.65, 1); line(x - 1, 62.5, x - 1, 65, B, 1); line(x + 2, 62.5, x + 2, 65, B, 1); });
    for (let k = 0; k <= 5; k++) dot(47 + Math.cos(3.4 + k * 0.24) * 9, 52 + Math.sin(3.4 + k * 0.24) * 9, B, 2);
    // 寝息の Z（記号として）
    const z = f % 24;
    if (z < 16) {
      const x = 9 + z * 0.3, y = 34 - z * 0.7;
      fxLine(x, y, x + 3.4, y, 2); fxLine(x + 3.4, y, x, y + 3.4, 2); fxLine(x, y + 3.4, x + 3.4, y + 3.4, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return obidome_netsuke_mono;
},
function(){
const baseball_base_mono = (() => {
  // 滑り込みのベース 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const off = f < 12 ? -4 + 4 * Math.sin(f / 12 * Math.PI / 2) : f < 36 ? 0 : -4 * (f - 36) / 12;
    const bump = f >= 11 && f < 23 ? [-2, -3, -2, 0, 1, 0, -1, -1, 0, 0, 0, 0][f - 11] : 0;
    // 土
    part(() => {
      ell(36, 55, 31, 12, 0.2, 0.65);
      for (let i = 0; i < 46; i++) {
        const x = 9 + (i * 23) % 55, y = 47 + (i * 7) % 17;
        line(x, y, x + 0.8, y, i % 3 ? B : W, i % 3 ? 1 : 2);
      }
      line(8, 58, 30, 62, B, 1); line(10, 55, 28, 58, B, 1);
    });
    // 塁
    xf(0, 0, 0, 0, bump);
    part(() => {
      part(() => { poly([[30, 49], [47, 58], [47, 63], [30, 54]], 0.6); }, 1);
      part(() => { poly([[47, 58], [66, 49], [66, 54], [47, 63]], 0.3); }, 1);
      part(() => {
        poly([[30, 49], [49, 40], [66, 49], [47, 58]], 0.95);
        poly([[35, 49], [49, 43], [61, 49], [47, 55]], W);
      }, 1);
    });
    still();
    // 滑り込む足
    xf(0, 0, 0, off, 0);
    part(() => {
      tube(18, 19, 25, 31, 7.5, 6.5, 0.9);
      line(13, 18, 21, 34, B, 3); line(15.5, 17, 23.5, 33, 0.5, 2);
    });
    part(() => {
      tube(24, 31, 34, 39, 5.7, 4.7, 0.25);
      line(22, 35, 27, 28, W, 2); line(23.5, 36.5, 28.5, 29.5, W, 2);
    });
    part(() => {
      xf(0.5, 41, 43, off, 0);
      part(() => { for (let k = 0; k < 5; k++) poly([[34 + k * 5, 50], [38 + k * 5, 50], [36 + k * 5, 55]], 0.85); }, 1);
      part(() => {
        box(32, 37, 17, 11, 0.12, 4);
        ell(48, 43.5, 8, 5.5, 0, 0.4);
        for (let k = 0; k < 3; k++) line(41 + k * 3, 38, 40 + k * 3, 41.5, W, 2);
        line(34, 40, 38, 39, W, 1); line(48, 40.5, 53, 41.5, W, 2);
      }, 1);
      box(32, 47, 25, 4, 0.6, 1);
    });
    still();
    // 土煙
    const t = f < 12 ? f / 12 * 0.4 : (f - 12) / 36;
    [[17, 50, 5.5, -5, -8], [24, 54, 4.5, -2, -4], [12, 56, 3.5, -2, -3], [56, 40, 3, 3, -10], [31, 57, 3, 0, 3]].forEach((q, i) => {
      if (i === 3 && (f < 11 || f > 34)) return;
      const s = Math.sin(Math.min(1, t * 1.1 + 0.25) * Math.PI);
      const r = q[2] * (0.45 + 0.65 * s), x = q[0] + q[3] * t, y = q[1] + q[4] * t;
      part(() => {
        ell(x, y, r, r * 0.75, 0.65, 1);
        ell(x + r * 0.9, y + 1, r * 0.6, r * 0.5, 0.65, 1);
        ell(x - r * 0.6, y - r * 0.6, r * 0.45, r * 0.45, 0.65, 1);
      }, 1);
      dot(x - r - 2, y - 2, B); dot(x + r, y - r - 1, B);
    });
    if (f >= 11 && f < 30) {
      for (let k = 0; k < 6; k++) {
        const u = (f - 11) / 18, a = -2.6 + k * 0.42;
        const x = 48 + Math.cos(a) * 19 * u, y = 42 + Math.sin(a) * 26 * u + 18 * u * u;
        fxPts([[x, y]], 3);
      }
      if (f < 18) { spark(62, 36, 3); spark(55, 30, 1); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return baseball_base_mono;
},
function(){
const finless_porpoise_mono = (() => {
  // スナメリ 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const bob = Math.sin(ph * 2) * 2;
    let sx = 1;
    if (f >= 30) {
      const c = Math.cos((f - 30) / 18 * Math.PI * 2);
      sx = Math.abs(c) < 0.45 ? (c < 0 ? -0.45 : 0.45) : c;
    }
    const flip = Math.sin(ph * 4) * 3;
    const tilt = Math.sin(ph * 2 + 1) * 0.08;
    xf(tilt, 32, 39, 0, bob, sx);
    // 尾びれ
    part(() => {
      poly([[14, 39], [6, 27 + flip], [10, 28 + flip], [15, 34], [17, 39]], 0.6);
      poly([[14, 40], [7, 49 + flip], [12, 49 + flip], [17, 43], [17, 39]], 0.4);
      line(14, 38, 8, 30 + flip, W, 1);
    });
    part(() => { tube(43, 45, 49, 56, 3.1, 1.2, 0.3); });
    // 薄灰色の体
    part(() => {
      part(() => {
        tube(13, 39, 36, 37, 3, 12, 0.7);
        ell(39, 37, 18, 15, 0.3, 0.95);
      }, 0);
      shape(20, 37, 56, 52, (x, y) => {
        const nx = (x - 41) / 16, ny = (y - 48) / 7;
        return nx * nx + ny * ny < 1 ? (y > 49.5 ? 0.85 : W) : null;
      }, true);
    }, 3);
    // 穏やかな笑み顔
    if (sx > 0) {
      if (f % 24 === 14 || f % 24 === 15) line(46, 35, 50, 35, B, 2);
      else { ell(48, 35, 2.9, 3.3, B); dot(47.2, 33.8, W, 3); dot(48.8, 36.4, W, 1); }
      line(45, 29.5, 49, 28.8, B, 1);
      line(46.5, 43.5, 49.5, 45, B, 2); line(49.5, 45, 55, 42, B, 2); dot(46, 42.4, B);
      for (let k = -1; k <= 1; k++) line(43.5 + k * 2, 41.5, 44.5 + k * 2, 39.8, B, 1);
      ell(36, 27, 6, 2.6, W, null, true);
      dot(52.5, 30, W, 3);
    }
    part(() => { tube(34, 45, 29 - flip * 0.4, 56, 4.1, 1.4, 0.65); });
    still();
    // 水の輪
    if (f < 30) {
      for (let k = 0; k < 2; k++) {
        const t = (f - k * 10) / 20;
        if (t < 0 || t > 1) continue;
        const x = 56 + t * 5, y = 40 - t * 20 + bob, rx = 2 + t * 2.4, ry = 3 + t * 3.8;
        part(() => {
          shape(x - rx - 2, y - ry - 2, x + rx + 2, y + ry + 2, (px0, py0) => {
            const d = Math.hypot((px0 - x) / (rx + 0.8), (py0 - y) / (ry + 0.8));
            const e = Math.hypot((px0 - x) / Math.max(1, rx - 1.2), (py0 - y) / Math.max(1, ry - 1.2));
            return d <= 1 && e > 1 ? W : null;
          });
        }, 0);
      }
    }
    [[10, 16, 0], [20, 61, 17], [58, 57, 31], [27, 11, 40]].forEach(q => {
      const t = ((f + q[2]) % 48) / 48;
      arc(q[0], q[1] - t * 6, 1.7, 0, 6.3, 2);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return finless_porpoise_mono;
},
function(){
const water_bed_mono = (() => {
  // ウォーターベッド 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const surf = x => 39 + Math.sin(ph * 3 - x * 0.2) * 3.2 * Math.sin(Math.max(0, Math.min(1, (x - 11) / 49)) * Math.PI) - 1;
    // ヘッドボードと足板（木目）
    part(() => { box(5, 22, 9, 40, 0.3, 3); box(7, 26, 4.5, 20, 0.65, 2); line(9, 29, 9, 43, B, 1); });
    part(() => { box(60, 36, 7, 26, 0.3, 3); line(62.5, 40, 62.5, 52, W, 1); });
    part(() => { box(5, 61, 7, 6, 0.15, 1); });
    part(() => { box(60, 61, 7, 6, 0.15, 1); });
    // 水のマット
    part(() => {
      shape(12, 30, 62, 55, (x, y) => {
        const t = surf(x), edge = x < 15 ? 15 - x : x > 59 ? x - 59 : 0;
        if (y < t + edge || y > 55 - edge * 0.5) return null;
        const d = y - t;
        if (d < 2) return W;
        if (d < 3.2) return B;
        if (d < 6) return 0.75;
        if (y > 51) return 0.12;
        if (Math.sin(x * 0.35 + y * 0.5 - ph * 4) > 0.86) return 0.9;
        return y > 47 ? 0.3 : 0.48;
      });
      line(16, 47, 16, 52, W, 2); line(58, 46, 58, 51, W, 1);
    });
    // 泡
    [[22, 0, 1.8], [31, 13, 2.4], [42, 29, 1.8], [52, 7, 2.2], [37, 38, 1.5], [47, 20, 1.5]].forEach(q => {
      const t = ((f + q[1]) % 48) / 48;
      const x = q[0] + Math.sin(t * 12) * 1.5, y = 52 - t * (50 - surf(q[0]));
      ell(x, y, q[2] + 0.5, q[2] + 0.5, W, null, true);
      ell(x + 0.4, y + 0.4, q[2] - 0.5, q[2] - 0.5, 0.15, null, true);
    });
    // 枠
    part(() => {
      box(10, 54, 53, 8, 0.45, 1);
      line(14, 58, 60, 58, B, 1);
      for (let x = 20; x < 60; x += 12) { ell(x, 57.8, 1.7, 1.7, B); dot(x - 0.4, 57.4, W); }
    });
    // 白い枕
    const py = surf(23) - 4;
    part(() => {
      xf((surf(30) - surf(16)) * 0.03, 23, py);
      ell(23, py, 11, 6.4, 0.7, 1);
      box(15, py - 3, 17, 8, 0.92, 4);
      line(19, py - 1, 27, py - 2, W, 2); line(17, py + 2.5, 29, py + 2.5, B, 1);
      still();
    });
    // 跳ねるしずく
    [[36, 0], [48, 16], [54, 32]].forEach(q => {
      const t = ((f + q[1]) % 24) / 24;
      if (t < 0.7) {
        const u = t / 0.7;
        const x = q[0] + u * 4, y = surf(q[0]) - 3 - Math.sin(u * Math.PI) * 12;
        part(() => { ell(x, y, 2, 2.4, 0.35, 1); dot(x - 0.6, y - 0.8, W); });
      }
    });
    if (f % 16 < 8) spark(30, 24, f % 16 < 4 ? 1 : 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return water_bed_mono;
},
function(){
const sos_emergency_post_mono = (() => {
  // 非常通報ポール 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const glow = f % 12 < 6;
    // 土台
    part(() => { box(20, 62, 33, 5, 0.6, 2); });
    part(() => { box(25, 58, 23, 5, 0.2, 1); });
    // 柱（危険表示の斜め縞）
    part(() => {
      box(26, 24, 21, 35, 0.82, 3);
      shape(26, 51, 47, 56.5, (x, y) => (Math.floor((x + y) / 3) % 2 ? B : W));
      line(26, 51, 47, 51, B, 1);
      line(29, 27, 29, 49, W, 2);
    });
    // 押しボタン
    part(() => { ell(36.5, 33, 8.2, 8.2, 0.6, 1); });
    part(() => {
      ell(36.5, 33, 5.8, 5.8, glow ? 0.45 : 0.05, glow ? 1 : 0.55);
      dot(34.4, 30.8, W, 4);
    });
    // 受話口
    part(() => {
      box(30, 43, 14, 7.5, 0.35, 2);
      for (let y = 45; y <= 49; y += 2) line(32, y, 42, y, B, 1);
    });
    part(() => { box(27, 20, 19, 5, 0.55, 1); });
    // 回る灯
    part(() => {
      shape(29, 6, 44, 20, (x, y) => {
        const nx = (x - 36.5) / 7.5, ny = (y - 15) / 9;
        if (ny < 0 && nx * nx + ny * ny > 1) return null;
        const sweep = Math.asin(clamp(nx, -1, 1)) / Math.PI + 0.5;
        const d = ((sweep - (f % 12) / 12) % 1 + 1) % 1;
        if (d < 0.16) return W;
        if (d < 0.3) return 0.75;
        return nx > 0.45 ? B : nx < -0.4 ? 0.4 : 0.2;
      });
      line(32.4, 11, 34, 8.6, W, 2);
    });
    // 広がる波
    for (let k = 0; k < 2; k++) {
      const r = 12 + ((f + k * 6) % 12);
      arc(36.5, 14, r, -0.45, 0.45, 2);
      arc(36.5, 14, r, Math.PI - 0.45, Math.PI + 0.45, 2);
    }
    if (glow) {
      for (const s of [-1, 1]) {
        fxLine(36.5 + s * 13.5, 33, 36.5 + s * 17, 33, 2);
        fxLine(36.5 + s * 13, 28, 36.5 + s * 16, 25.5, 2);
        fxLine(36.5 + s * 13, 38, 36.5 + s * 16, 40.5, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return sos_emergency_post_mono;
},
function(){
const mine_tunnel_rails_mono = (() => {
  // 灯りの灯る坑道 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    // 岩肌
    part(() => {
      box(6, 7, 60, 59, 0.35, 9);
      for (let i = 0; i < 46; i++) {
        const x = 8 + (i * 31) % 57, y = 9 + (i * 19) % 55, r = 2.5 + (i % 4);
        ell(x, y, r, r * 0.75, 0.1, 0.65, true);
      }
    });
    // 奥へ続く坑道
    const hole = (x0, x1, y0, y1, c) => {
      box(x0, y0 + 6, x1 - x0, y1 - y0 - 6, c);
      ell((x0 + x1) / 2, y0 + 7, (x1 - x0) / 2, 7, c);
    };
    hole(14, 59, 12, 64, 0.2);
    hole(21, 52, 18, 54, 0.1);
    hole(28, 45, 24, 46, 0.04);
    hole(33, 40, 29, 42, B);
    // 地面と線路
    poly([[10, 65], [31, 41], [42, 41], [63, 65]], 0.22);
    poly([[16, 65], [33, 42], [40, 42], [57, 65]], 0.35);
    for (let k = 0; k < 6; k++) {
      const u = [0.02, 0.2, 0.42, 0.68, 0.84, 0.95][k];
      const y = 64 - u * 21, hw = 18 - u * 15;
      part(() => { box(36.5 - hw, y, hw * 2, k < 3 ? 2.6 : 1.6, 0.6, 0); }, k < 3 ? 1 : 0);
    }
    for (const s of [-1, 1]) {
      part(() => { tube(36.5 + s * 13, 65, 36.5 + s * 2, 42, 1.5, 0.6, W); }, 1);
    }
    // 支柱（奥から手前）
    const beam = (x0, x1, top, bot, w, tone) => {
      part(() => {
        for (const x of [x0, x1 - w]) {
          box(x, top, w, bot - top, tone);
          for (let y = top + 3; y < bot - 3; y += 6) line(x + w * 0.45, y, x + w * 0.55, y + 3, B, 1);
        }
        box(x0 - 1, top - w + 1, x1 - x0 + 2, w, tone, 1);
        tube(x0 + w - 1, top + w + 1, x0 + w + 2, top, 1.1, 1.1, tone);
        tube(x1 - w, top + w + 1, x1 - w - 3, top, 1.1, 1.1, tone);
        for (const x of [x0 + w / 2, x1 - w / 2]) dot(x, top - w / 2 + 1, B, 2);
      }, 1);
    };
    beam(28, 46, 29, 46, 2.2, 0.45);
    beam(21, 53, 23, 54, 3.2, 0.62);
    beam(11, 63, 17, 66, 5, 0.75);
    // 鉱石
    [[9, 30, 0], [63, 40, 12], [17, 47, 24], [56, 25, 36], [9, 52, 30], [50, 52, 6]].forEach(o => {
      const x = o[0], y = o[1];
      part(() => {
        poly([[x - 3, y + 3], [x - 2, y - 3], [x, y - 1], [x + 1, y + 3]], 0.7);
        poly([[x - 1, y + 3], [x + 2, y - 5], [x + 4, y], [x + 3, y + 3]], W);
        line(x + 2, y - 3, x + 1, y + 2, B, 1);
      });
      const t = (f + o[2]) % 24;
      if (t < 8) spark(x + 2, y - 4, t > 2 && t < 6 ? 3 : 1);
    });
    // 揺れる吊り灯
    const a = Math.sin(ph * 2) * 0.28;
    xf(a, 36, 17);
    part(() => {
      line(36, 17, 36, 25, W, 2);
      box(32, 24, 9, 3.2, 0.35, 1);
      box(32, 27, 9, 9, f % 8 < 4 ? W : 0.85, 2);
      box(35, 29, 3, 5, W);
      line(33.8, 28, 33.8, 35, B, 1); line(39.2, 28, 39.2, 35, B, 1);
      box(31, 35, 11, 3.2, 0.35, 1);
    });
    const c = fwd(36.5, 31);
    still();
    for (let k = 0; k < 8; k++) {
      const q = k * Math.PI / 4 + 0.39, r = 9 + (f % 8 < 4 ? 0 : 1);
      fxLine(c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r, c[0] + Math.cos(q) * (r + 1.2), c[1] + Math.sin(q) * (r + 1.2), 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return mine_tunnel_rails_mono;
},
function(){
const raised_bog_mono = (() => {
  // 苔の高層湿原 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    // 泥炭の土台
    part(() => {
      ell(36, 54, 31, 13, 0.05, 0.4);
      ell(36, 49, 31, 12, 0.25, 0.6);
    });
    // 水苔の盛り上がり（赤は暗め、緑は明るめの粒）
    const mound = (x, y, rx, ry, red) => {
      part(() => {
        ell(x, y, rx, ry, red ? 0.08 : 0.3, red ? 0.6 : 0.95);
        for (let i = 0; i < rx * ry / 4; i++) {
          const dx = ((i * 7.3) % (rx * 1.7)) - rx * 0.85, dy = ((i * 4.7) % (ry * 1.4)) - ry * 0.7;
          if (red) { line(x + dx - 0.8, y + dy, x + dx + 0.8, y + dy, W, 1); line(x + dx, y + dy - 0.8, x + dx, y + dy + 0.8, W, 1); }
          else dot(x + dx, y + dy, i % 2 ? B : W, 2);
        }
      });
    };
    mound(16, 43, 11, 8, true);
    mound(31, 39, 12, 8, false);
    mound(50, 40, 13, 9, true);
    mound(60, 50, 6, 6, false);
    mound(11, 53, 6, 5, false);
    // 小池
    part(() => {
      ell(27, 52, 15, 7.5, 0.35);
      ell(27, 53, 12, 5, 0.12);
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      shape(12, 45, 42, 60, (x, y) => {
        const d = Math.hypot((x - 27) / (3 + t * 10), (y - 52) / (1.2 + t * 4.4));
        return d > 0.82 && d < 1.06 ? W : null;
      }, true);
    }
    line(19, 50, 24, 49, W, 2);
    // 木道
    [[58, 63], [54, 59], [49, 55], [44, 50], [40, 45]].forEach((q, i) => {
      part(() => {
        const w = 7 - i * 0.7, x = q[0], y = q[1];
        poly([[x - w, y - 1], [x + w * 0.5, y - 5 + i * 0.4], [x + w, y - 1], [x - w * 0.5, y + 3 - i * 0.3]], 0.88);
        line(x - w * 0.5, y, x + w * 0.5, y - 2.6 + i * 0.2, B, 1);
      });
    });
    // 白い綿毛の草
    [[11, 46, 18, 0], [17, 40, 26, 1], [25, 37, 17, 2], [44, 37, 13, 3], [54, 38, 20, 4], [59, 46, 17, 5]].forEach(q => {
      const s = Math.sin(ph * 2 + q[3] * 0.9) * 2.5;
      const x = q[0] + s, y = q[1] - q[2];
      part(() => { path([[q[0], q[1]], [q[0] + s * 0.3, q[1] - q[2] * 0.55], [x, y]], 0.8, 0.8, W); }, 1);
      part(() => {
        ell(x, y, 4.1, 3.5, 0.75, 1);
        ell(x - 2.4, y + 1.6, 2.1, 2.1, 0.75, 1);
        ell(x + 2.4, y - 1.2, 2.3, 2.1, 0.75, 1);
        line(x, y + 2, x - 1.5, y - 1, B, 1); line(x, y + 2, x + 2, y - 0.5, B, 1);
      }, 1);
    });
    const t = (f % 48) / 48;
    fxPts([[12 + t * 46, 14 + Math.sin(t * 19) * 3]], 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return raised_bog_mono;
},
function(){
const quena_mono = (() => {
  // ケーナ 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    xf(0.34, 32, 36);
    // 飴色の竹の管
    part(() => {
      shape(26, 7, 39, 66, x => {
        const u = (x - 26) / 13;
        return u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.68 ? 0.7 : u < 0.86 ? 0.45 : 0.25;
      });
      // 切り欠き
      shape(29, 7, 36, 13, (x, y) => (Math.hypot((x - 32.5) / 3.6, (y - 7) / 5.5) < 1 ? B : null));
      line(29, 10, 32.5, 13.5, W, 1); line(36, 10, 33, 13.5, B, 1);
      for (const x of [28.5, 36]) line(x, 40, x, 52, B, 1);
    });
    for (const y of [25, 57]) part(() => { box(25, y, 15, 3.4, 0.5, 1); line(27, y + 1, 38, y + 1, W, 1); }, 1);
    line(29, 29, 29, 34, W, 2); line(29, 61, 29, 64, W, 2);
    // 織り紐
    part(() => {
      box(25, 15.5, 15, 8.5, 0.15, 1);
      for (let x = 26; x < 39; x += 1) {
        dot(x, 17.6 + (x % 4 < 2 ? 0 : 1), W, 2);
        dot(x, 21.2 + (x % 4 < 2 ? 1 : 0), W, 2);
      }
      for (let x = 27; x < 39; x += 4) dot(x, 20, 0.6, 3);
    });
    // 指穴（順にふさがれる）
    const step = Math.floor(f / 4) % 12;
    const closed = step <= 6 ? step : 12 - step;
    [30, 35, 40, 45, 49.5, 54].forEach((y, i) => {
      ell(33, y, 2.5, 2.2, W);
      ell(33, y - 0.1, 1.8, 1.6, B);
      if (i < closed) {
        part(() => {
          tube(33, y, 39, y + 0.6, 2.2, 2.3, 0.85);
          ell(32.5, y, 1.3, 1.3, W);
        });
      }
    });
    const knot = fwd(26, 22);
    still();
    // 房
    const s = Math.sin(ph * 2) * 2.5;
    part(() => {
      path([[knot[0], knot[1]], [knot[0] - 8, knot[1] + 4], [knot[0] - 10 + s, knot[1] + 16]], 1.3, 1.3, 0.25);
      path([[knot[0], knot[1]], [knot[0] - 4, knot[1] + 8], [knot[0] - 4 + s, knot[1] + 14]], 1.3, 1.3, 0.85);
    }, 1);
    for (const q of [[-10, 16, 0.3], [-4, 14, 0.88]]) {
      part(() => {
        const x = knot[0] + q[0] + s, y = knot[1] + q[1];
        poly([[x - 2, y], [x + 2, y], [x + 3.5, y + 9], [x - 3.5, y + 9]], q[2]);
        for (let k = -1; k <= 1; k++) line(x + k, y + 3, x + k * 2.2, y + 8.5, q[2] > 0.5 ? B : W, 1);
        box(x - 2, y - 1, 5, 3, 0.6, 1);
      }, 1);
    }
    // 風の音符
    [[0, 0.3], [16, W], [32, 0.65]].forEach(q => {
      const t = ((f + q[0]) % 48) / 48;
      const x = 50 + t * 10 + Math.sin(t * 9) * 3, y = 13 + t * 40;
      part(() => {
        ell(x, y + 7, 3.3, 2.7, q[1]);
        box(x + 1.6, y, 1.8, 7, B);
        tube(x + 3, y, x + 6, y + 4, 1.2, 0.8, q[1]);
      });
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 2;
        pts.push([48 + t * 8 + u, 8 + t * 34 + Math.sin(u * 0.7 + ph * 4) * 1.5]);
      }
      fxPts(pts, 1);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return quena_mono;
}
]);
