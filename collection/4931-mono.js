window.pixelBatch("4931-mono",[
function(){
const jollof_rice_mono = (() => {
  // ジョロフライス 1bit 12fps 48コマ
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
    // 大鍋
    part(() => { ell(10, 46, 6, 4, 0.1, 0.7); ell(62, 46, 6, 4, 0.1, 0.7); });
    part(() => { ell(36, 48, 27, 18, 0, 0.5); line(14, 54, 22, 61, W, 2); dot(13, 51, W, 3); });
    part(() => { ell(36, 42, 29, 10.5, 0.2, 0.8); ell(36, 42, 25.5, 7.8, B); });
    // ご飯
    part(() => {
      ell(36, 39, 24, 10, 0.35, 0.75);
      ell(34, 34, 17, 10, 0.45, 0.85);
      for (let i = 0; i < 90; i++) {
        const x = 13 + (i * 29) % 47, y = 27 + (i * 17) % 21;
        line(x, y, x + 1.2, y + (i % 2 ? 0.6 : -0.4), i % 3 ? W : B, i % 3 ? 2 : 1);
      }
    });
    // 焼き鶏
    part(() => {
      tube(30, 30, 20, 24, 4, 2, 0.95);
      ell(17.5, 22, 3, 3, 0.7, 1); ell(19, 26, 2.8, 2.8, 0.7, 1);
    });
    part(() => {
      tube(36, 35, 29, 30, 9, 4.5, 0.28);
      line(30, 31, 40, 30, B, 3); line(31, 37.5, 41, 36, B, 3);
      line(31, 28, 36, 28.6, W, 3); dot(29, 30, W, 2); dot(38, 33, W, 2);
    });
    // 揚げバナナ
    for (const q of [[50, 33, 0.5], [55, 40, 0.2], [45, 42, -0.3]]) {
      part(() => {
        xf(q[2], q[0], q[1]);
        ell(q[0], q[1], 7.6, 4.8, 0.25);
        ell(q[0], q[1] - 0.4, 6, 3.3, 0.7, 1);
        dot(q[0] - 2, q[1] - 0.5, B); dot(q[0], q[1] + 0.6, B); dot(q[0] + 2, q[1] - 0.5, B);
        still();
      });
    }
    steam(22, 17, f, 11, 0);
    steam(43, 24, f, 18, 8);
    steam(57, 24, f, 14, 16);
    const s = f % 12;
    if (s < 6) {
      const k = Math.floor(f / 12);
      spark([20, 40, 26, 48][k], [38, 39, 43, 45][k], s > 1 && s < 4 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return jollof_rice_mono;
},
function(){
const remora_mono = (() => {
  // コバンザメ 1bit 12fps 48コマ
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
    const wave = x => Math.sin(ph * 4 + x * 0.11) * Math.max(0, 46 - x) * 0.11;
    const half = x => (x > 56 ? 11 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 56) / 11, 2))) : 3 + 8 * Math.pow(Math.max(0, (x - 12) / 44), 0.7));
    const cy = x => 39 + wave(x);
    // 尾びれ
    part(() => {
      const y = cy(14);
      poly([[17, y], [8, y - 13], [4, y - 11], [8, y - 2], [8, y + 2], [4, y + 11], [8, y + 13]], 0.3);
      for (const s of [-1, 1]) { line(14, y, 6, y + s * 10, W, 1); line(12, y + s, 9, y + s * 10, W, 1); }
    });
    // 背びれ・尻びれ
    part(() => {
      shape(18, 18, 38, 62, (x, y) => {
        const h = 6 * Math.sin((x - 18) / 20 * Math.PI) + 2;
        const top = cy(x) - half(x), bot = cy(x) + half(x);
        if (!((y >= top - h && y <= top + 2) || (y >= bot - 1 && y <= bot + h))) return null;
        return Math.floor(x + Math.abs(y - cy(x)) * 0.5) % 3 ? 0.2 : 0.85;
      });
    });
    // 体（黒白の縞）
    part(() => {
      shape(12, 22, 67.5, 56, (x, y) => {
        const h = half(x), v = (y - cy(x)) / h;
        if (h <= 0 || Math.abs(v) > 1) return null;
        if (v < -0.68) return v < -0.86 ? 0.5 : 0.25;
        if (v < -0.28) return v < -0.5 ? 0.9 : W;
        if (v < 0.22) return B;
        if (v < 0.56) return W;
        return v < 0.8 ? 0.7 : 0.45;
      });
    }, 3);
    // 小判形の吸盤
    part(() => {
      box(36, 23.5, 26, 9, 0.6, 4.5);
      ell(49, 28, 11, 3, 0.95);
      for (let x = 40; x <= 58; x += 3) line(x + 1.4, 25.4, x, 30.4, B, 2);
      line(39, 28, 59, 28, B, 1);
    });
    // 胸びれ
    const flap = Math.sin(ph * 4) * 2;
    part(() => {
      poly([[50, 41], [37, 49 + flap], [39, 52 + flap], [50, 46]], 0.35);
      line(49, 43, 39, 50 + flap, W, 1);
    });
    // 目と口
    part(() => { ell(58.5, 36.8, 4.2, 4.2, W); ell(59.2, 37, 2.7, 2.9, B); dot(58.3, 35.8, W, 3); }, 1);
    line(62, 43.5, 66.5, 40, B, 2); line(58, 43.5, 62, 43.5, B, 2);
    line(52, 33.5, 50, 44, B, 2);
    // 泡
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      arc(62 - k * 9, 20 - t * 12 + k * 2, 1.8 + (k % 2), 0, 6.3, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return remora_mono;
},
function(){
const nopperabo_mono = (() => {
  // のっぺらぼう 1bit 12fps 48コマ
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
    const sh = (f < 16 || f >= 40) ? [0, 1, 0, -1][Math.floor(f / 2) % 4] : 0;
    const face = f >= 20 && f < 36;
    let hx = 57, hy = 48;
    if (f >= 16 && f < 24) { hx = 44; hy = 30 - (f - 16) * 2; }
    else if (f >= 24 && f < 32) { hx = 56; hy = 40; }
    else if (f >= 32 && f < 40) { hx = 44; hy = 14 + (f - 32) * 2.4; }
    // 下駄と足
    for (const x of [31, 45]) {
      part(() => { box(x - 4, 60, 9, 4.5, 0.9, 2); box(x - 6, 64, 13, 2.5, 0.25); });
    }
    // 浴衣（絣の十字）
    part(() => {
      poly([[27, 31 + sh], [50, 31 + sh], [53, 45], [52, 62], [23, 62], [25, 45]], 0.18);
      poly([[27, 33 + sh], [34, 31 + sh], [31, 61], [24, 61], [26, 45]], 0.35);
      for (let y = 36; y < 61; y += 7) {
        for (let x = 27 + (y % 2) * 3; x < 51; x += 7.5) {
          line(x - 1.2, y, x + 1.2, y, W, 1); line(x, y - 1.2, x, y + 1.2, W, 1);
        }
      }
      line(38, 49, 36, 61, B, 2);
      poly([[31, 31 + sh], [38, 41 + sh], [45, 31 + sh], [41, 31 + sh], [38, 36 + sh], [35, 31 + sh]], W);
      box(25, 43, 28, 7, 0.75, 1);
      line(26, 46.5, 52, 46.5, B, 2);
    });
    // 頭
    xf(0, 0, 0, sh, 0);
    part(() => {
      tube(38, 28, 38, 33, 4, 4, 0.8);
      ell(25.5, 21, 2.4, 3.2, 0.6, 0.95); ell(50.5, 21, 2.4, 3.2, 0.6, 0.95);
      ell(38, 19, 13, 14.5, 0.55, 1);
      line(31, 9.5, 35, 7.5, W, 3);
      if (face) {
        for (const x of [32, 44]) {
          line(x - 1, 18, x + 1, 18, B, 2); box(x - 1.6, 19, 3.2, 3, B); dot(x - 0.8, 19.8, W, 2);
          line(x - 2, 15, x + 2, 14.4, B, 2);
        }
        line(38, 21, 37, 24, B, 1); line(37, 24, 39, 24, B, 1);
        line(34.5, 27, 41.5, 27, B, 2); line(36, 28.6, 40, 28.6, B, 1);
      } else {
        for (const x of [29.5, 46.5]) for (let k = -1; k <= 1; k++) line(x + k * 2 - 0.5, 26, x + k * 2 + 0.5, 24, B, 1);
      }
    });
    still();
    // 提灯を持つ腕
    part(() => {
      tube(28, 35 + sh, 19, 41, 4.5, 4, 0.3);
      poly([[18, 40], [27, 39], [24, 49], [18, 47]], 0.2);
      ell(17, 40, 3.2, 3.2, 0.7, 1);
    });
    const sw = Math.sin(ph * 2) * 1.6;
    part(() => { line(17, 38, 10, 34, 0.5, 3); line(10, 35, 12 + sw, 42, B, 2); }, 1);
    part(() => {
      const lit = f % 8 < 4;
      ell(12 + sw, 51, 8.2, 10.2, lit ? 0.45 : 0.35, 1);
      for (const y of [46, 50.5, 55]) line(5 + sw, y, 19 + sw, y, B, 1);
      ell(12 + sw, 50.5, 2.8, 4.2, W);
      box(8 + sw, 39.5, 9, 3.4, 0.12); box(8 + sw, 60, 9, 3.4, 0.12);
    });
    // なでる腕
    const mx = (48 + hx) / 2 + 6, my = (38 + hy) / 2 + 3;
    part(() => {
      tube(48, 35 + sh, mx, my, 4.5, 4, 0.3);
      tube(mx, my, hx + 2, hy + 3, 3.6, 2.6, 0.3);
    });
    part(() => {
      ell(hx, hy, 4.5, 4.8, 0.7, 1);
      for (let k = -1; k <= 1; k++) line(hx + k * 2 - 1, hy - 4, hx + k * 2 - 1, hy - 0.5, B, 1);
    });
    if (f < 16 || f >= 40) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const s of [-1, 1]) arc(38 + s * d, 27, 19, s < 0 ? Math.PI - 0.22 : -0.22, s < 0 ? Math.PI + 0.22 : 0.22, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return nopperabo_mono;
},
function(){
const cape_coat_mono = (() => {
  // ケープコート 1bit 12fps 48コマ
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
    const w = Math.sin(ph * 2), lift = (w + 1) / 2;
    const plaid = (x, y) => {
      const a = ((Math.floor(x) % 7) + 7) % 7, b = ((Math.floor(y) % 7) + 7) % 7;
      if (a === 3 || b === 3) return W;
      if (a < 2 && b < 2) return B;
      if (a < 2 || b < 2) return 0.3;
      return 0.75;
    };
    const hem = x => 62 + Math.sin(x * 0.22 - ph * 4) * 2;
    // 裏地（背面）
    part(() => {
      const p = [[26, 14], [46, 14], [60, hem(60) - 2]];
      for (let x = 56; x >= 14; x -= 6) p.push([x, hem(x) + 1]);
      p.push([12, hem(12) - 2]);
      poly(p, plaid);
    });
    // 左前身頃
    part(() => {
      const p = [[27, 13], [35, 16], [33, 36], [31 - lift * 3, hem(31)]];
      for (let x = 25; x >= 11; x -= 7) p.push([x, hem(x)]);
      p.push([8, hem(8) - 4], [16, 30]);
      poly(p, (x, y) => (x < 15 + (50 - y) * 0.2 ? 0.45 : x > 28 ? 0.08 : 0.2));
      line(22, 34, 17, hem(17) - 3, B, 2); line(23.5, 36, 19, hem(19) - 4, 0.6, 2);
    });
    // 右前身頃（裾が翻る）
    const fx = 46 + lift * 16, fy = 56 - lift * 16;
    part(() => {
      const p = [[45, 13], [37, 16], [39, 36], [41, hem(41)], [48, hem(48)], [fx, fy], [56, 30]];
      poly(p, x => (x > 50 ? 0.08 : x < 43 ? 0.4 : 0.2));
      line(48, 32, 49, 52, B, 2);
    });
    part(() => {
      poly([[48, hem(48)], [fx, fy], [64, hem(62) - lift * 10], [56, hem(56) + 1]], plaid);
      tube(48, hem(48), fx, fy, 1.5, 1.5, 0.3);
    });
    // 肩掛け
    part(() => {
      const d = w;
      poly([[28, 11], [35, 17], [34, 36 + d], [24, 34], [12, 37 - d], [13, 26], [19, 15]], 0.25);
      poly([[44, 11], [37, 17], [38, 36 - d], [48, 34], [60, 37 + d], [59, 26], [53, 15]], 0.25);
      poly([[28, 12], [19, 16], [14, 27], [13, 34], [20, 24], [26, 17]], 0.55);
      poly([[53, 17], [58, 26], [59, 35], [53, 33], [52, 24]], 0.08);
      line(14, 36 - d, 24, 33, W, 2); line(24, 33, 33, 35 + d, W, 2);
      line(39, 35 - d, 48, 33, W, 2); line(48, 33, 59, 36 + d, W, 2);
      line(22, 20, 19, 30, B, 2); line(48, 19, 52, 29, B, 2);
      line(36, 17, 36, 37, B, 2);
    }, 3);
    // 襟
    part(() => { ell(36, 11, 8, 4, 0.1, 0.4); ell(36, 11, 5.5, 2.4, B); });
    part(() => { poly([[27, 8], [34, 13], [33, 20], [25, 14]], 0.55); line(28, 9.5, 33, 13.5, W, 2); });
    part(() => { poly([[45, 8], [38, 13], [39, 20], [47, 14]], 0.4); line(44, 9.5, 39, 13.5, W, 2); });
    // 金の留め金
    line(33.5, 23, 36, 24.6, W, 2); line(36, 24.6, 38.5, 23, W, 2);
    for (const q of [[31.5, 22, 3.2], [40.5, 22, 3.2], [32, 30, 2.2]]) {
      part(() => { ell(q[0], q[1], q[2], q[2], 0.55, 1); dot(q[0] - 0.8, q[1] - 0.8, W, 3); dot(q[0] + 0.5, q[1] + 0.5, B, 2); });
    }
    if (f % 24 < 6) spark(30, 20.5, f % 24 < 3 ? 1 : 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return cape_coat_mono;
},
function(){
const arepa_mono = (() => {
  // アレパサンド 1bit 12fps 48コマ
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
    const hop = Math.abs(Math.sin(ph * 3)) * 3;
    const toast = (cx, cy, list) => list.forEach(q => {
      ell(cx + q[0], cy + q[1], q[2], q[2] * 0.6, 0.45, null, true);
      ell(cx + q[0], cy + q[1], q[2] * 0.55, q[2] * 0.35, 0.2, null, true);
    });
    // 下の生地
    part(() => {
      ell(36, 52, 29, 13, 0.35, 0.95);
      ell(36, 47, 27, 6, 0.75, 0.95);
      toast(36, 55, [[-15, 1, 4], [3, 4, 5], [17, -1, 3.5]]);
    });
    // 裂き肉
    part(() => {
      ell(36, 44 - hop * 0.4, 25, 7, 0.05, 0.35);
      for (let i = 0; i < 22; i++) {
        const x = 14 + (i * 13) % 43, y = 40 + (i * 7) % 9 - hop * 0.5;
        line(x, y, x + 6, y + (i % 3) - 1, i % 3 ? 0.7 : W, 2);
      }
    });
    [[10, 43, 21, 39], [11, 39, 20, 45], [13, 46, 23, 44], [12, 41, 22, 42]].forEach((q, i) => {
      part(() => {
        const y = hop * (i % 2 ? 0.7 : 0.4);
        path([[q[0], q[1] - y], [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2 - 2 - y], [q[2], q[3] - y]], 1.8, 1.3, 0.55);
      }, 1);
    });
    // アボカド
    for (let k = 0; k < 3; k++) {
      part(() => {
        const x = 44 + k * 5, y = 43 - k + (k % 2 ? 1 : 0) - hop;
        xf(0.5, x, y);
        ell(x, y, 9, 4.8, 0.15);
        ell(x, y - 0.8, 7.8, 3.4, 0.6, 0.95);
        line(x - 5, y - 1.6, x + 2, y - 2, W, 2);
        still();
      });
    }
    // 黒豆
    for (const q of [[28, 41], [35, 40], [27, 46], [38, 45], [32, 45]]) {
      part(() => {
        const y = q[1] - (q[0] % 4 ? hop : hop * 0.5);
        ell(q[0], y, 3.9, 3.4, 0, 0.4);
        dot(q[0] - 1.4, y - 1.2, W, 3);
      });
    }
    // 上の生地
    part(() => {
      const top = 30 - hop;
      shape(8, top - 16, 64, top + 8, (x, y) => {
        const nx = (x - 36) / 27, ny = (y - top) / (y < top ? 13 : 6);
        const d = nx * nx + ny * ny;
        if (d >= 1) return null;
        return clamp(0.5 + (-0.3 * nx - 0.45 * ny + 0.55 * Math.sqrt(1 - d)) * 0.65, 0, 1);
      });
      toast(36, top - 3, [[-13, -2, 4.5], [2, -6, 3.5], [12, 1, 5], [-3, 3, 3]]);
      line(19, top - 7.5, 27, top - 10.5, W, 3);
    }, 3);
    steam(20, 13, f, 7, 0);
    steam(38, 12, f, 8, 8);
    steam(54, 14, f, 9, 16);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return arepa_mono;
},
function(){
const mime_artist_mono = (() => {
  // パントマイマー 1bit 12fps 48コマ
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
    const stage = Math.floor(f / 12);
    const s = f % 12, ease = Math.min(1, s / 5);
    const posL = [[14, 33], [14, 24]], posR = [[58, 27], [58, 39]];
    const lerp = (a, b) => [a[0] + (b[0] - a[0]) * ease, a[1] + (b[1] - a[1]) * ease - Math.sin(ease * Math.PI) * 4];
    const L = stage === 0 ? lerp(posL[1], posL[0]) : stage === 1 ? posL[0] : stage === 2 ? lerp(posL[0], posL[1]) : posL[1];
    const R = stage === 0 ? posR[1] : stage === 1 ? lerp(posR[1], posR[0]) : stage === 2 ? posR[0] : lerp(posR[0], posR[1]);
    const lean = [-1, 1, -1, 1][stage];
    // 脚と靴
    part(() => {
      tube(32, 46, 27, 61, 4.6, 3.6, 0.15);
      tube(40, 46, 46, 61, 4.6, 3.6, 0.15);
      box(28, 43, 17, 8, 0.15, 2);
    });
    for (const x of [25, 48]) part(() => { ell(x, 62, 7, 3.2, 0, 0.45); line(x - 4, 60.8, x - 1, 60.5, W, 2); });
    xf(0, 0, 0, lean, 0);
    // 横縞シャツと吊りズボン
    part(() => {
      poly([[27, 30], [46, 30], [46, 45], [27, 45]], (x, y) => (Math.floor((y - 30) / 3) % 2 ? B : x < 33 ? W : x > 41 ? 0.7 : 0.95));
      box(27, 43, 19, 4, 0.15);
      for (const x of [30.5, 42]) { line(x, 30, x + (x < 36 ? 1 : -1), 43, B, 5); line(x, 30, x + (x < 36 ? 1 : -1), 43, 0.3, 1); }
      dot(31.5, 42, W, 3); dot(41.5, 42, W, 3);
    });
    // 腕（縞）
    for (const q of [[28, L], [44, R]]) {
      part(() => {
        const hx = q[1][0] - lean, hy = q[1][1];
        const ex = (q[0] + hx) / 2, ey = Math.max(33, hy) + 6;
        const stripe = (x0, y0, x1, y1) => {
          for (let k = 0; k < 4; k++) {
            tube(x0 + (x1 - x0) * k / 4, y0 + (y1 - y0) * k / 4, x0 + (x1 - x0) * (k + 1) / 4, y0 + (y1 - y0) * (k + 1) / 4, 3.1, 3.1, k % 2 ? 0.1 : 0.95);
          }
        };
        stripe(q[0], 33, ex, ey);
        stripe(ex, ey, hx, hy + 6);
      });
    }
    // 白塗りの顔
    part(() => {
      tube(36, 27, 36, 30, 3, 3, 0.8);
      ell(25.5, 20, 2.2, 2.8, 0.8); ell(46.5, 20, 2.2, 2.8, 0.8);
      ell(36, 19, 11.2, 11.2, 0.75, 1);
      for (const x of [31, 41]) {
        line(x, 13.5, x, 16, B, 1);
        if (f % 24 === 20 || f % 24 === 21) line(x - 1.5, 19.5, x + 1.5, 19.5, B, 2);
        else { box(x - 1.5, 18, 3, 3.4, B); dot(x - 0.7, 18.8, W, 2); }
        line(x, 22.5, x, 24, B, 1);
      }
      dot(36, 22, B, 2);
      line(33, 25.4, 39, 25.4, B, 2); line(34.5, 27, 37.5, 27, B, 2);
      for (const x of [27.5, 44.5]) for (let k = -1; k <= 1; k++) dot(x + k * 1.6, 23.5 + (k ? 0 : 1), B, 1);
    });
    // ベレー帽
    part(() => {
      ell(33, 9, 13, 4.8, 0.05, 0.45);
      box(27, 9, 19, 3.2, 0.1, 1);
      ell(32, 4.6, 1.8, 1.8, 0.2);
      line(26, 7.5, 33, 6, W, 2);
    });
    still();
    // 開いた手のひら（白手袋）
    for (const q of [L, R]) {
      const hx = q[0], hy = q[1], side = hx < 36 ? 1 : -1;
      part(() => {
        for (let k = 0; k < 4; k++) {
          part(() => { tube(hx - 4.5 + k * 3, hy, hx - 4.5 + k * 3, hy - 7 + (k === 0 || k === 3 ? 2 : 0), 1.5, 1.5, 0.95); }, 1);
        }
        tube(hx + side * 3, hy + 4, hx + side * 8, hy, 1.7, 1.6, 0.9);
        box(hx - 6, hy - 1, 12, 8, 0.9, 3);
        box(hx - 4.5, hy + 7, 9, 3.4, 0.15, 1);
      });
    }
    if (s >= 5 && s < 10) {
      const q = stage % 2 === 0 ? L : R;
      const d = s - 5;
      for (const u of [-0.9, 0, 0.9]) {
        const sx = Math.sin(u), sy = -Math.cos(u);
        const r = 9 + d * 0.2;
        fxLine(q[0] + sx * r, q[1] + sy * r, q[0] + sx * (r + 3), q[1] + sy * (r + 3), 2);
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
return mime_artist_mono;
},
function(){
const sprout_observation_mono = (() => {
  // 発芽の観察ポット 1bit 12fps 48コマ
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
    const g2 = f < 30 ? 0.3 + 0.7 * f / 30 : f < 38 ? 1 : 1 - 0.7 * (f - 37) / 11;
    // 透明な容器
    part(() => {
      box(14, 30, 45, 36, 0.7, 7);
      box(17, 32, 39, 31, W, 5);
    });
    // 湿った綿
    part(() => {
      for (const q of [[23, 56, 7], [32, 57, 8], [43, 56, 8], [50, 57, 6]]) ell(q[0], q[1], q[2], q[2] * 0.8, 0.6, 1);
      box(18, 56, 37, 7, 0.8, 4);
      for (let i = 0; i < 16; i++) dot(19 + (i * 17) % 35, 55 + (i * 5) % 7, B, i % 3 ? 1 : 2);
    }, 1);
    // 白い根
    part(() => {
      const p = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8 * Math.min(1, g2 * 1.2);
        p.push([33 - u * 7 + Math.sin(u * 7) * 2.5, 49 + u * 12]);
      }
      path(p, 2.6, 1.6, W);
      if (g2 > 0.6) { line(29, 53, 23, 55, B, 2); line(30, 57, 36, 61, B, 2); }
    }, 1);
    // 茎
    const top = 45 - g2 * 24, sway = Math.sin(ph * 2) * 1.5 * g2;
    part(() => { path([[36, 47], [39, 40], [38, (40 + top) / 2], [36 + sway, top]], 2.5, 1.9, 0.6); }, 1);
    // 割れた豆
    part(() => { xf(-0.35, 34, 48); ell(31, 49, 7, 5.4, 0.2, 0.85); line(27, 47, 31, 45.5, W, 2); still(); });
    part(() => { xf(0.45, 40, 48); ell(41, 48.5, 5.6, 4.5, 0.2, 0.85); line(39, 46.5, 42, 45.5, W, 2); still(); });
    // 双葉
    const sz = 0.3 + g2 * 0.75, cx = 36 + sway;
    for (const s of [-1, 1]) {
      part(() => {
        xf(-s * (0.95 - g2 * 0.6), cx, top);
        ell(cx + s * 9 * sz, top, 10 * sz, 6 * sz, 0.3, 0.8);
        line(cx + s, top, cx + s * 15 * sz, top, W, 2);
        for (let k = 1; k <= 2; k++) line(cx + s * k * 5 * sz, top, cx + s * (k * 5 + 2.5) * sz, top - 3 * sz, B, 1);
        still();
      });
    }
    part(() => ell(cx, top, 2.5, 2.5, 0.4, 1), 1);
    // ふたの留め具とガラスの反射
    part(() => { box(13, 28.5, 6, 4.5, 0.55, 2); });
    part(() => { box(54, 28.5, 6, 4.5, 0.55, 2); });
    line(19, 36, 19, 50, B, 1); line(21, 36, 21, 43, B, 1); line(53.5, 39, 53.5, 52, B, 1);
    // しずく
    const t = (f % 24) / 24;
    part(() => { ell(49, 39 + t * 13, 1.6, 2, 0.5, 1); }, 1);
    if (f >= 28 && f < 40) spark(cx + 13, top - 8, f % 4 < 2 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return sprout_observation_mono;
},
function(){
const audiometry_headset_mono = (() => {
  // 聴力検査ヘッドホン 1bit 12fps 48コマ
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
    const left = f < 24, s = f % 24;
    const press = s >= 12 && s < 20;
    const band = (i0, i1) => {
      const p = [];
      for (let i = i0; i <= i1; i++) {
        const a = Math.PI + i * Math.PI / 14;
        p.push([36 + Math.cos(a) * 18, 27 + Math.sin(a) * 20]);
      }
      return p;
    };
    // ヘッドバンド
    part(() => { path(band(0, 14), 3, 3, 0.8); });
    part(() => { path(band(3, 11), 4, 4, 0.2); const p = band(4, 10); for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1] - 1.6, p[i + 1][0], p[i + 1][1] - 1.6, W, 1); });
    // コード
    part(() => {
      path([[18, 40], [15, 50], [20, 59], [28, 60], [32, 56]], 1.3, 1.3, 0.3);
      path([[54, 40], [57, 50], [52, 59], [45, 60], [40, 56]], 1.3, 1.3, 0.3);
    }, 1);
    // 耳当て（左は明るい、右は暗い）
    for (const q of [[21, -1, 0.5, 0.95], [51, 1, 0.08, 0.55]]) {
      const x = q[0], d = q[1];
      part(() => { box(x - 3.5, 20, 7, 9, 0.65, 2); });
      part(() => { ell(x - d * 5, 35, 5.2, 11.2, 0.05, 0.35); });
      part(() => {
        ell(x + d * 1, 35, 8, 13, q[2], q[3]);
        ell(x + d * 2, 35, 4.8, 8.4, B);
        ell(x + d * 2, 35, 3.6, 7, q[3] - 0.25, q[3]);
        ell(x + d * 2, 35, 2, 3, B);
        dot(x + d * 2 - 0.6, 34, W, 2);
        line(x + d - 4.5, 28, x + d - 2, 24.5, W, 2);
      });
      const active = (d < 0) === left;
      if (active && s < 16) {
        for (let k = 0; k < 2; k++) {
          const r = 9 + ((s + k * 3) % 6);
          const a = d < 0 ? Math.PI : 0;
          arc(x + d * 1, 35, r + 1, a - 0.55, a + 0.55, 2);
        }
      }
    }
    // 応答ボタン
    const dy = press ? 2 : 0;
    part(() => { box(30, 36.5 + dy, 13, 9, press ? 0.9 : 0.3, 4); dot(33.5, 39 + dy, W, 3); });
    part(() => {
      box(28, 43, 17, 22, 0.9, 6);
      box(30, 43, 13, 4.5, 0.4, 1);
      ell(36.5, 54, 3.6, 3.6, B);
      ell(36.5, 54, 2.2, 2.2, press ? W : 0.3);
      line(32, 61, 41, 61, B, 1); line(32, 63, 41, 63, B, 1);
    });
    if (press) {
      spark(27, 38, s % 4 < 2 ? 2 : 1);
      spark(46, 38, s % 4 < 2 ? 1 : 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return audiometry_headset_mono;
},
function(){
const lizard_tail_mono = (() => {
  // トカゲのしっぽ 1bit 12fps 48コマ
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
    const hop = Math.abs(Math.sin(ph * 4)) * 3;
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u;
      const x = v * v * v * 17 + 3 * v * v * u * 40 + 3 * v * u * u * 72 + u * u * u * 40;
      const y = v * v * v * 54 + 3 * v * v * u * 71 + 3 * v * u * u * 34 + u * u * u * 11;
      const w = Math.sin(ph * 4 - u * 4.5) * 5 * u;
      const r = 2 + 9 * Math.pow(v, 0.8);
      pts.push([x + w, y + w * 0.4 - hop, r, 1 / (r * r), u]);
    }
    part(() => {
      shape(4, 2, 70, 70, (x, y) => {
        let best = 1.0001, bi = -1;
        for (let i = 0; i <= 40; i++) {
          const p = pts[i], dx = x - p[0], dy = y - p[1], d = (dx * dx + dy * dy) * p[3];
          if (d < best) { best = d; bi = i; }
        }
        if (bi < 0) return null;
        const a = pts[Math.max(0, bi - 1)], b = pts[Math.min(40, bi + 1)], p = pts[bi];
        const tx = b[0] - a[0], ty = b[1] - a[1], len = Math.hypot(tx, ty) || 1;
        const u = ((x - p[0]) * -ty + (y - p[1]) * tx) / len / p[2];
        const along = bi + ((x - p[0]) * tx + (y - p[1]) * ty) / len * 0.9;
        const lit = 0.55 - ((x - p[0]) * 0.55 + (y - p[1]) * 0.8) / p[2] * 0.5;
        if (Math.abs(u) < 0.14) return (((along % 6) + 6) % 6) < 4.6 ? W : B;
        if (Math.abs(u) < 0.26) return B;
        if (Math.abs(Math.abs(u) - 0.6) < 0.1 && bi < 33) return B;
        // 鱗の網目
        const row = (u + 1) * 3.2, col = along * 0.5 + (Math.floor(row) % 2) * 0.5;
        const fu = row - Math.floor(row), fc = col - Math.floor(col);
        if (bi < 32 && (fc < 0.18 || fu < 0.14)) return 0.1;
        return clamp(lit * 0.95 + 0.12, 0.05, 1);
      });
    }, 3);
    // 光る切り口
    const p = pts[0];
    part(() => {
      xf(-0.75, p[0], p[1]);
      ell(p[0] - 3, p[1] + 1, 6.6, 9.6, 0.75);
      ell(p[0] - 3.5, p[1] + 1, 4.6, 7, B);
      ell(p[0] - 3.5, p[1] + 1, 3.4, 5.6, 0.35, 0.7);
      ell(p[0] - 4, p[1] + 1, 1.8, 2.6, W);
      still();
    });
    const s = f % 12;
    spark(p[0] - 5, p[1] - 7, s < 6 ? 3 : 1);
    if (s >= 4) spark(p[0] + 4, p[1] + 10, s < 8 ? 1 : 2);
    const d = Math.sin(ph * 4) > 0 ? 0 : 2;
    arc(46, 22, 17 + d, -0.55, 0.15, 2);
    arc(36, 33, 24 + d, 3.5, 4.1, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return lizard_tail_mono;
},
function(){
const senbon_kuji_mono = (() => {
  // 千本引きのひもくじ 1bit 12fps 48コマ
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
    const p = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : 1 - (f - 35) / 13;
    const jump = f >= 16 && f < 36 ? Math.abs(Math.sin((f - 16) * Math.PI / 10)) * 3 : 0;
    const up = p * 11 + jump;
    const boxes = [[7, 46, 12], [20, 44, 11], [31, 42, 12], [44, 45, 10], [54, 47, 11]];
    // 台
    part(() => {
      box(5, 55, 62, 5.5, 0.75, 1);
      box(8, 60.5, 56, 5.5, 0.25, 1);
      for (let x = 12; x < 62; x += 8) box(x, 61.5, 4, 4, x % 16 === 12 ? 0.55 : W);
    });
    // ひも（白・黒・縞で描き分け）
    const knot = [36, 17];
    boxes.forEach((b, i) => {
      const bx = b[0] + b[2] / 2, by = b[1] - (i === 2 ? up : 0);
      const mid = [(knot[0] + bx) / 2 + (bx - 36) * 0.18, (knot[1] + by) / 2 - 2];
      part(() => {
        path([knot, mid, [bx, by]], 1.1, 1.1, [W, 0.3, W, B, W][i]);
        if (i === 0 || i === 4) for (let k = 1; k < 7; k++) {
          const u = k / 7;
          dot(mid[0] + (bx - mid[0]) * u, mid[1] + (by - mid[1]) * u, B, 2);
        }
      }, 1);
    });
    // 景品の包み
    const pull = p * 4;
    boxes.forEach((b, i) => {
      const win = i === 2;
      const x = b[0], y = b[1] - (win ? up : 0), w = b[2], h = 55 - b[1];
      part(() => {
        box(x, y, w, h, [0.3, 0.9, 0.12, 0.6, 0.4][i], 1);
        if (i === 1) for (let k = 2; k < w - 1; k += 3) dot(x + k, y + 2.5 + (k % 2) * 3, B, 2);
        box(x + w / 2 - 1.5, y, 3, h, W);
        box(x, y + h / 2 - 1, w, 2.4, W);
      });
      part(() => {
        const cx = x + w / 2;
        ell(cx - 3, y - 1, 3, 2.3, win ? W : 0.8);
        ell(cx + 3, y - 1, 3, 2.3, win ? W : 0.8);
        ell(cx, y - 0.5, 1.7, 1.7, win ? B : 0.5);
      }, 1);
    });
    // 束ねた房
    [[-13, 8, 0.3], [-8, 12, 0.95], [8, 12, 0.15], [13, 8, 0.65]].forEach((t, i) => {
      const sx = Math.sin(ph * 2 + i) * 1.2;
      part(() => {
        path([[36, 16], [36 + t[0] * 0.7, 11], [36 + t[0] + sx, 10 + t[1]]], 1, 1, t[2]);
        ell(36 + t[0] + sx, 12 + t[1], 2.4, 3.2, t[2]);
        line(36 + t[0] + sx, 12 + t[1], 36 + t[0] + sx, 15 + t[1], t[2] > 0.5 ? B : W, 1);
      }, 1);
    });
    part(() => { box(31, 15, 11, 6.5, 0.6, 2); line(33, 18, 40, 18, B, 1); });
    // 引く手
    const hy = 13 - pull;
    part(() => { tube(36, 16, 37, hy + 2, 1.4, 1.4, W); }, 1);
    part(() => {
      tube(43, hy + 1, 54, hy + 1, 3.7, 4.5, 0.85);
      ell(40, hy + 1, 4.5, 4.3, 0.6, 1);
      ell(36.5, hy + 2.8, 2.5, 1.9, 0.8);
      ell(37, hy - 0.8, 2.7, 1.9, 0.95);
      line(39, hy + 3.4, 42.5, hy + 3.4, B, 1); line(38, hy + 1, 41, hy + 1, B, 1);
    });
    part(() => { box(54, hy - 4, 10, 11, 0.2, 2); line(56.5, hy - 3, 56.5, hy + 6, W, 2); });
    if (f >= 16 && f < 36) {
      const r = f % 6 < 3 ? 3 : 1;
      spark(24, 25, r); spark(52, 30, 4 - r); spark(19, 36, r - 1); spark(57, 40, 3 - r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return senbon_kuji_mono;
}
]);
