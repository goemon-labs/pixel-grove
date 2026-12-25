window.pixelBatch("4121-mono",[
function(){
const kabuki_actor_mono = (() => {
  // 歌舞伎役者 1bit 12fps 48コマ
  const D = 71, OX = 2, OY = 3, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const HR = [0.08, 0.72], PU = [0.0, 0.34], FACE = [0.88, 1.35];
    const sw = Math.sin(t), cw = Math.cos(t);
    const tx = Math.round(2 * sw), tyy = Math.round(cw);
    const hx = 34 + tx, hy = 21 + tyy;
    const end = [34 + 24 * Math.sin(t + 1.9), 30 - 21 * Math.cos(t + 1.9)];
    const hair = bez([hx, hy - 4], [34 + 30 * Math.sin(t + 1), 26 - 24 * Math.cos(t + 1)], end, 14);
    part(() => {
      PA(hair, 8, 3.2, HR);
      clip(() => {
        PL(hair.slice(2, 13).map(p => [p[0] - 2, p[1] - 1]), WHT, 1);
        PL(hair.slice(3, 14).map(p => [p[0] + 1, p[1] + 1]), BLK, 1);
        PL(hair.slice(4).map(p => [p[0] + 3, p[1] + 3]), BLK, 2);
        PL(hair.slice(1, 10).map(p => [p[0] - 4, p[1] - 2]), BLK, 1);
      });
    }, 2);
    for (const d of [-1, 1]) {
      part(() => {
        P([[34 + d * 6, 33], [34 + d * 17, 32], [34 + d * 29, 39], [34 + d * 28, 53], [34 + d * 18, 51], [34 + d * 10, 45]], d < 0 ? 0.24 : 0.12);
        clip(() => {
          E(34 + d * 22, 42, 4.6, 4.6, WHT); E(34 + d * 22, 42, 3, 3, BLK); E(34 + d * 22, 42, 1.4, 1.4, WHT);
          LN(34 + d * 28, 49.6, 34 + d * 18, 47.6, WHT, 2); LN(34 + d * 28, 51.4, 34 + d * 18, 49.4, 0.55, 1);
          LN(34 + d * 8, 35, 34 + d * 17, 34, WHT, 1);
        });
      }, 2);
    }
    part(() => {
      P([[25, 31], [43, 31], [47, 45], [52, 62], [16, 62], [21, 45]], x => x < 26 ? 0.6 : x < 44 ? 0.45 : 0.28);
      clip(() => {
        for (const p of [[23, 52], [44, 53], [31, 58], [39, 60], [19, 60], [49, 60]]) { E(p[0], p[1], 2.7, 2.7, WHT); E(p[0], p[1], 1.2, 1.2, BLK); }
        P([[29, 45], [39, 45], [42, 63], [26, 63]], 0.08);
        LN(29, 45, 26, 62, WHT, 2); LN(39, 45, 42, 62, WHT, 2);
        for (let y = 50; y < 62; y += 4) PL([[31, y], [34, y + 2], [37, y]], WHT, 1);
      });
    });
    part(() => {
      P([[23, 42], [45, 42], [45, 47], [23, 47]], 0.88);
      clip(() => { LN(23, 45, 45, 45, BLK, 1); for (let x = 25; x < 45; x += 4) dot(x, 43.6, BLK, 2); });
    });
    part(() => { P([[27, 31], [34, 41], [31, 42], [24, 33]], WHT); P([[41, 31], [34, 41], [37, 42], [44, 33]], 0.8); });
    part(() => {
      SG(20, 40, 13, 38, 3, 2.8, FACE); E(11, 35, 3.6, 4, FACE);
      for (let k = 0; k < 3; k++) SG(8.8 + k * 2.2, 33, 8.4 + k * 2.4, 28.5 + (k % 2), 1, 0.8, FACE);
    }, 2);
    for (const d of [-1, 1]) part(() => { const p = bez([hx + d * 7, hy - 6], [hx + d * 16, hy + 4], [hx + d * 13 + sw * 2, hy + 17], 8); PA(p, 4.5, 2, HR); clip(() => PL(p, WHT, 1)); }, 2);
    part(() => E(hx, hy, 9.5, 11, FACE), 2);
    part(() => { E(hx, hy - 8.5, 11, 5, HR); E(hx - 6, hy - 6, 4, 4, HR); E(hx + 6, hy - 6, 4, 4, HR); });
    part(() => { P([[hx - 7, hy - 9], [hx + 8, hy - 9], [hx + 8, hy - 7], [hx - 7, hy - 7]], WHT); E(hx, hy - 10, 2.6, 2.6, [0.5, 1.1]); });
    const look = f % 24 > 16 ? 3 : 4;
    for (const d of [-1, 1]) {
      LN(hx + d * 2, hy - 2.2, hx + d * 6.4, hy - 5, BLK, 3);
      P([[hx + d * 4 - 2, hy - 0.4], [hx + d * 4 + 2, hy - 0.8], [hx + d * 4 + 1.6, hy + 1.6], [hx + d * 4 - 1.6, hy + 1.6]], WHT);
      LN(hx + d * 2.2, hy - 0.8, hx + d * 6.2, hy - 1.2, BLK, 1);
      dot(hx + d * look, hy + 0.6, BLK, 3, 4);
      PL([[hx + d * 2, hy + 2.4], [hx + d * 6.6, hy - 0.8], [hx + d * 8, hy - 5]], BLK, 2);
      PL([[hx + d * 3, hy + 3.4], [hx + d * 8.4, hy + 2]], BLK, 2);
      PL([[hx + d * 2.2, hy + 4.4], [hx + d * 4.4, hy + 8]], 0.3, 2);
    }
    LN(hx, hy + 2, hx - 0.6, hy + 4, BLK, 1);
    LN(hx - 2, hy + 7, hx + 2, hy + 7, BLK, 2); dot(hx - 2.8, hy + 8, BLK, 2); dot(hx + 2.8, hy + 8, BLK, 2);
    if (f % 24 > 16) { glint(55, 58, 7); glint(10, 18, 7); }
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return kabuki_actor_mono;
},
function(){
const flamenco_dancer_mono = (() => {
  // フラメンコダンサー 1bit 12fps 48コマ
  const D = 71, OX = 3, OY = 4, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const DR = [0.08, 0.7], HK = [0.0, 0.3], SK = [0.78, 1.3];
    const turn = Math.sin(t), lean = Math.round(2 * turn);
    const hemY = 56;
    function layer_(top, bottom, w, ph, m) {
      part(() => {
        const pts = [[34 + lean * 0.5 - 5, top], [34 + lean * 0.5 + 5, top]];
        for (let i = 0; i <= 16; i++) {
          const u = 1 - i / 8;
          const x = 34 + u * (w + 2 * Math.sin(t + ph)) - lean;
          const y = bottom + 3.2 * Math.sin(i * 1.25 - t * 3 + ph) - Math.max(0, u * turn) * 6 - Math.max(0, -u * turn) * 6;
          pts.push([x, y]);
        }
        P(pts, m);
        clip(() => {
          const hem = pts.slice(2);
          for (let i = 1; i < hem.length; i += 2) LN(34 + lean * 0.5, top + 2, hem[i][0], hem[i][1] - 4, BLK, 2);
          for (let i = 2; i < hem.length; i += 4) LN(34 + lean * 0.5, top + 3, hem[i][0], hem[i][1] - 4, 0.8, 1);
          PL(hem.map(p => [p[0], p[1] - 1.6]), WHT, 3);
          PL(hem.map(p => [p[0], p[1] - 3.4]), BLK, 1);
          for (let i = 0; i < hem.length; i++) dot(hem[i][0], hem[i][1] - 1.6, BLK, 2);
        });
      }, 2);
    }
    const hx = 34 + lean;
    part(() => { const p = bez([hx - 4, 16], [hx - 14, 20], [hx - 12 - turn * 3, 32], 8); PA(p, 4, 2.5, HK); clip(() => PL(p, WHT, 1)); });
    layer_(36, hemY, 27, 0, DR);
    layer_(36, hemY - 8, 21, 2.1, [0.15, 0.8]);
    layer_(36, hemY - 16, 14, 4.2, DR);
    const sx = 34 + lean * 0.5;
    part(() => { PA(bez([sx - 5, 28], [sx - 17, 32], [sx - 9 + turn * 2, 38], 8), 2.6, 1.8, SK); E(sx - 8 + turn * 2, 38.5, 2.3, 2, SK); }, 2);
    part(() => {
      P([[sx - 7, 26], [sx + 7, 26], [sx + 4, 38], [sx - 4, 38]], DR);
      clip(() => { PL([[sx - 7, 26.6], [sx, 31], [sx + 7, 26.6]], WHT, 3); LN(sx - 4, 36.5, sx + 4, 36.5, WHT, 1); });
    }, 2);
    part(() => P([[hx - 2, 22], [hx + 2, 22], [hx + 2, 27], [hx - 2, 27]], 0.8));
    part(() => E(hx, 17, 8, 8.5, SK), 2);
    part(() => {
      E(hx, 11, 9, 4.6, HK);
      E(hx - 7, 15, 2.8, 6, HK);
      E(hx + 7.5, 13, 2, 4, HK);
      E(hx - 8, 9, 4.5, 4.5, HK);
      clip(() => { PL(bez([hx - 6, 10], [hx - 2, 7], [hx + 4, 8.6], 8), WHT, 1); PL(bez([hx - 11, 9], [hx - 9, 6], [hx - 6, 6.6], 6), WHT, 1); });
    });
    part(() => { for (let i = 0; i < 5; i++) { const q = i * TAU / 5; part(() => E(hx + 6 + Math.cos(q) * 3, 10 + Math.sin(q) * 3, 2.6, 2.6, [0.5, 1.15])); } });
    part(() => E(hx + 6, 10, 1.7, 1.7, 0.1));
    if (f % 24 > 18) { LN(hx - 4.4, 18, hx - 2, 19, BLK, 2); LN(hx + 2, 19, hx + 4.4, 18, BLK, 2); }
    else {
      for (const d of [-3, 3]) {
        part(() => { E(hx + d - 0.2, 18.9, 1.2, 1.6, BLK); clip(() => dot(hx + d - 0.7, 18.2, WHT, 2)); }, 0);
        LN(hx + d - 1.8, 16.8, hx + d + 1.2, 16.8, BLK, 1);
      }
    }
    for (const d of [-5.4, 5.4]) { LN(hx + d - 0.8, 21.6, hx + d, 20.6, BLK, 1); LN(hx + d + 0.4, 21.6, hx + d + 1.2, 20.6, BLK, 1); }
    LN(hx - 1.2, 22.4, hx + 1.2, 22.4, BLK, 2);
    part(() => E(hx + 8.4, 21, 1.2, 1.6, WHT));
    const ax = sx + 17 + turn * 2;
    part(() => {
      PA(bez([sx + 5, 28], [sx + 19, 25], [ax, 9 - turn], 10), 2.8, 1.8, SK);
      E(ax - 0.5, 7 - turn, 2.5, 2.8, SK);
      SG(ax - 2, 6 - turn, ax - 3.4, 3.5 - turn, 1, 0.8, SK);
    }, 2);
    glint(11, 14, Math.round(6 * Math.sin(t * 2) - 0.6));
    glint(59, 31, Math.round(6 * Math.sin(t * 2 + 2.4) - 0.6));
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return flamenco_dancer_mono;
},
function(){
const cheerleader_mono = (() => {
  // チアリーダー 1bit 12fps 48コマ
  const D = 76, OX = 4, OY = 6, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const HA = [0.08, 0.7], SK = [0.78, 1.3], UNI = 0.14;
    const jump = Math.abs(Math.sin(t * 2)), y0 = Math.round(-4 * jump);
    const up = (1 + Math.sin(t * 2)) / 2;
    const hx = 34;
    const sh = Math.sin(t * 4) * 2;
    part(() => {
      const p = bez([hx + 3, 14 + y0], [hx + 18, 8 + y0], [hx + 15 + sh * 0.5, 30 + y0 - sh], 12);
      PA(p, 4.5, 2, HA);
      clip(() => { PL(p, WHT, 1); PL(p.map(q => [q[0] + 1.6, q[1] + 1]), BLK, 1); });
    }, 2);
    for (const d of [-1, 1]) {
      const kick = jump * 3;
      part(() => PA([[34 + d * 4, 45 + y0], [34 + d * (6 + kick * 0.5), 52 + y0], [34 + d * (7 + kick), 58 + y0]], 2.9, 2.2, SK), 2);
      part(() => {
        E(34 + d * (8 + kick), 60.5 + y0, 4.2, 2.8, [0.75, 1.2]);
        P([[34 + d * (7 + kick) - 2.6, 55 + y0], [34 + d * (7 + kick) + 2.6, 55 + y0], [34 + d * (7 + kick) + 3, 60 + y0], [34 + d * (7 + kick) - 3, 60 + y0]], WHT);
        clip(() => { LN(34 + d * (7 + kick) - 2.6, 56 + y0, 34 + d * (7 + kick) + 2.6, 56 + y0, BLK, 2); LN(34 + d * (8 + kick) - 4, 62 + y0, 34 + d * (8 + kick) + 4, 62 + y0, BLK, 1); });
      });
    }
    part(() => {
      P([[27, 38 + y0], [41, 38 + y0], [49, 49 + y0], [19, 49 + y0]], UNI);
      clip(() => {
        for (const d of [-1, 0, 1]) P([[34 + d * 4, 39 + y0], [34 + d * 10 - 2, 50 + y0], [34 + d * 10 + 2, 50 + y0]], WHT);
        LN(19, 47.6 + y0, 49, 47.6 + y0, WHT, 2);
      });
    }, 2);
    part(() => {
      P([[26, 27 + y0], [42, 27 + y0], [40, 39 + y0], [28, 39 + y0]], x => x < 36 ? 0.22 : 0.08);
      clip(() => {
        PL([[28, 30.4 + y0], [34, 35.4 + y0], [40, 30.4 + y0]], WHT, 4);
        P([[27, 37.4 + y0], [42, 37.4 + y0], [42, 39.6 + y0], [27, 39.6 + y0]], WHT);
      });
    }, 2);
    function pom(x, y, ph) {
      part(() => {
        const rays = [];
        for (let i = 0; i < 13; i++) {
          const q = i * TAU / 13 + 0.2 * Math.sin(t * 4 + ph);
          rays.push([x + Math.cos(q) * (9 + (i % 2)), y + Math.sin(q) * (9 + (i % 2))]);
          SG(x, y, rays[i][0], rays[i][1], 2.4, 0.8, [0.5, 1.15]);
        }
        E(x, y, 6.5, 6.5, [0.55, 1.2]);
        clip(() => {
          for (let i = 0; i < 13; i++) LN(x + (rays[i][0] - x) * (i % 2 ? 0.3 : 0.5), y + (rays[i][1] - y) * (i % 2 ? 0.3 : 0.5), x + (rays[i][0] - x) * 0.82, y + (rays[i][1] - y) * 0.82, BLK, 1);
          for (let i = 0; i < 7; i++) { const q = i * 0.9 + ph; LN(x + Math.cos(q) * 2, y + Math.sin(q) * 2, x + Math.cos(q + 0.3) * 4.4, y + Math.sin(q + 0.3) * 4.4, i % 2 ? WHT : 0.2, 1); }
        });
      }, 1);
    }
    function arm(d, u) {
      const px_ = 34 + d * (22 - 2 * u), py_ = 43 - 29 * u + y0;
      part(() => PA([[34 + d * 8, 29 + y0], [34 + d * (16 + 2 * (1 - u)), 34 - 10 * u + y0], [px_, py_]], 2.7, 2, SK), 2);
      pom(px_, py_, d);
      part(() => E(34 + d * 8, 30 + y0, 3, 2.6, WHT));
    }
    arm(-1, up);
    arm(1, 1 - up);
    part(() => E(hx, 20 + y0, 10.5, 10.5, SK), 2);
    part(() => {
      E(hx, 14 + y0, 11.5, 6.5, HA);
      E(hx - 9, 19 + y0, 3, 7, HA);
      E(hx + 9, 19 + y0, 3, 6, HA);
      P([[hx - 9, 14 + y0], [hx - 1, 15 + y0], [hx - 8, 20 + y0]], HA);
      clip(() => { PL(bez([hx - 8, 13 + y0], [hx - 3, 9 + y0], [hx + 2, 10 + y0], 8), WHT, 2); LN(hx - 1, 11 + y0, hx - 6, 17 + y0, BLK, 1); LN(hx + 3, 11 + y0, hx + 1, 16 + y0, BLK, 1); });
    });
    part(() => { E(hx + 4, 9 + y0, 3.5, 2.5, UNI); E(hx + 10, 9 + y0, 3, 2.5, UNI); clip(() => { dot(hx + 2.6, 8 + y0, WHT, 2); dot(hx + 9.6, 8 + y0, WHT, 2); }); });
    part(() => E(hx + 7, 9.5 + y0, 1.5, 1.8, WHT));
    for (const d of [-4, 4]) part(() => { E(hx + d - 0.3, 22.6 + y0, 1.3, 1.9, BLK); clip(() => dot(hx + d - 0.8, 21.6 + y0, WHT, 2)); }, 0);
    for (const d of [-7, 7]) { LN(hx + d - 0.8, 25.6 + y0, hx + d, 24.6 + y0, BLK, 1); LN(hx + d + 0.6, 25.6 + y0, hx + d + 1.4, 24.6 + y0, BLK, 1); }
    PL([[hx - 2.4, 25.6 + y0], [hx - 0.8, 27.4 + y0], [hx + 0.8, 27.4 + y0], [hx + 2.4, 25.6 + y0]], BLK, 2);
    glint(8, 57, Math.round(6 * Math.sin(t * 4) - 0.6));
    glint(60, 58, Math.round(6 * Math.sin(t * 4 + 3) - 0.6));
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cheerleader_mono;
},
function(){
const hikyaku_runner_mono = (() => {
  // 飛脚 1bit 12fps 48コマ
  const D = 72, OX = 4, OY = 2, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const NV = [0.0, 0.34], SK = [0.62, 1.2], HK = [0.0, 0.28];
    const PH = t * 3 + 1.25;
    const bob = Math.round(-Math.abs(Math.cos(PH)) * 2);
    function leg(ph, m) {
      const s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
      const fx2 = 34 + s * 15, fy = 59 - lift * 9;
      const kx = 34 + s * 8 + 3 + lift * 2, ky = 49 - lift * 3 + bob * 0.5;
      part(() => {
        PA([[33, 42 + bob], [kx, ky], [fx2, fy]], 3.8, 2.4, m);
        SG(fx2, fy, fx2 + 4, fy + 1, 2.2, 1.8, m);
      }, 2);
      part(() => SG(fx2 - 2, fy + 2.8, fx2 + 6, fy + 2.8, 1, 1, 0.75));
      LN(fx2, fy - 2, fx2 + 2, fy + 2, BLK, 2);
    }
    for (let i = 0; i < 3; i++) {
      const x = 12 - (f * 2 + i * 7) % 9, y = 33 + i * 6;
      halo([[x, y], [x + 4, y]], 1, 1.2);
    }
    leg(PH + Math.PI, [0.3, 0.7]);
    const by = 22 + bob;
    part(() => PA([[34, by + 10], [26 - Math.sin(PH) * 4, by + 16], [20 - Math.sin(PH) * 6, by + 13]], 3, 2.2, NV), 2);
    leg(PH, SK);
    part(() => {
      P([[30, by + 5], [43, by + 4], [42, by + 17], [40, by + 24], [27, by + 25], [22, by + 27], [27, by + 14]], x => x < 34 ? 0.3 : 0.12);
      clip(() => {
        P([[29, by + 17], [43, by + 16], [43, by + 19], [28, by + 20]], WHT);
        LN(29, by + 18.6, 42, by + 17.6, BLK, 1);
        LN(40, by + 5, 36, by + 16, WHT, 3);
        for (let x = 23; x < 40; x += 4) P([[x, by + 22], [x + 2.2, by + 22], [x + 2.2, by + 24.2], [x, by + 24.2]], WHT);
      });
    }, 2);
    const boxY = by + Math.round(Math.sin(PH * 2) * 1.2);
    part(() => { SG(7, boxY - 2, 60, by + 13, 1.5, 1.5, 0.7); clip(() => LN(20, boxY + 1.2, 58, by + 13.6, BLK, 1)); });
    part(() => {
      P([[4, boxY - 13], [21, boxY - 11], [20, boxY + 1], [3, boxY - 1]], x => x < 12 ? 0.25 : 0.1);
      clip(() => {
        LN(3, boxY - 10, 21, boxY - 8, WHT, 2); LN(3, boxY - 4, 20, boxY - 2, WHT, 2);
        LN(12, boxY - 13, 11, boxY, WHT, 2); LN(13.4, boxY - 13, 12.4, boxY, 0.5, 1);
      });
    }, 2);
    part(() => { E(12, boxY - 7, 2.7, 2.7, WHT); clip(() => E(12, boxY - 7, 1.2, 1.2, BLK)); });
    part(() => PA([[38, by + 8], [46, by + 14], [50, by + 11]], 3, 2.4, NV), 2);
    part(() => E(51, by + 11, 3, 2.8, SK));
    const hx = 41, hy = by - 3;
    part(() => E(hx, hy, 8.5, 8.5, SK), 2);
    part(() => { E(hx - 2, hy - 5, 8.5, 5, HK); E(hx - 6, hy - 1, 3.5, 6, HK); });
    part(() => { E(hx - 1, hy - 10, 3, 2.8, HK); clip(() => dot(hx - 2, hy - 11, WHT, 2)); });
    part(() => P([[hx - 9, hy - 5], [hx + 9, hy - 6], [hx + 9, hy - 2], [hx - 9, hy - 1]], WHT));
    part(() => { const w = Math.sin(PH * 2) * 2; PA([[hx - 9, hy - 3], [hx - 15, hy - 3 + w], [hx - 18, hy - 1 - w]], 1.6, 1.2, WHT); PA([[hx - 9, hy - 2], [hx - 14, hy + 2 - w]], 1.4, 1, 0.8); });
    part(() => { E(hx + 3.8, hy + 1.4, 1.3, 1.9, BLK); clip(() => dot(hx + 3.4, hy + 0.6, WHT, 2)); }, 0);
    LN(hx + 2, hy - 1, hx + 6, hy, BLK, 2);
    LN(hx + 8.6, hy + 2, hx + 9.4, hy + 2.6, BLK, 2); LN(hx + 4, hy + 5.4, hx + 6.4, hy + 5, BLK, 2);
    for (let i = 0; i < 2; i++) LN(hx + i * 1.4, hy + 4, hx + 0.8 + i * 1.4, hy + 3, BLK, 1);
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 5) % 16) / 16;
      const x = 24 - q * 16, y = 59 - q * 6 - i;
      const r = 2 + q * 2.5;
      if (q < 0.8) part(() => { E(x, y, r, r * 0.8, [0.65, 1.2]); E(x + r * 0.7, y + 0.5, r * 0.6, r * 0.55, [0.55, 1.1]); });
      halo([[x - 3, y - 5], [x - 3.4, y - 5.4]], 1, 1.2);
    }
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hikyaku_runner_mono;
},
function(){
const nekomata_mono = (() => {
  // 猫又 1bit 12fps 48コマ
  const D = 75, OX = 3, OY = 6, Z = 1, DX = 0, DY = 0;
  function scene(f, t) {
    const NK = [-0.02, 0.45];
    const bob = Math.round(Math.sin(t * 2));
    function tail(d, ph) {
      const a = Math.sin(t * 2 + ph) * 5, b = Math.cos(t * 2 + ph) * 4;
      const p = bez([34 + d * 5, 52], [34 + d * 28, 56 + b * 0.5], [34 + d * 21 + a * 0.6, 39], 10)
        .concat(bez([34 + d * 21 + a * 0.6, 39], [34 + d * 16 + a, 28 + b], [34 + d * 24 + a * 0.6, 23 + b], 8));
      part(() => { PA(p, 4.2, 2.6, NK); clip(() => PL(p.slice(2, -1).map(q => [q[0] - 1.6, q[1] - 1]), WHT, 1)); }, 2);
      const e = p[p.length - 1];
      part(() => E(e[0], e[1], 2.6, 2.8, [0.7, 1.2]));
    }
    tail(-1, 0);
    tail(1, 2.4);
    for (const d of [-1, 1]) part(() => {
      SG(34 + d * 6, 48, 34 + d * 8, 58, 5.5, 3.8, NK); E(34 + d * 9, 60, 5.5, 3, [0.2, 0.65]);
      clip(() => { LN(34 + d * 9 - 1.4, 60.6, 34 + d * 9 - 1.4, 63, BLK, 2); LN(34 + d * 9 + 1.8, 60.6, 34 + d * 9 + 1.8, 63, BLK, 2); });
    }, 2);
    part(() => E(34, 44 + bob * 0.5, 11, 13, NK), 2);
    part(() => {
      E(34, 46 + bob * 0.5, 6, 8.5, [0.45, 0.95]);
      clip(() => { for (let i = 0; i < 4; i++) PL([[31, 41 + i * 3.4 + bob * 0.5], [34, 42.6 + i * 3.4 + bob * 0.5], [37, 41 + i * 3.4 + bob * 0.5]], BLK, 1); });
    });
    const paw = Math.round(Math.sin(t * 2) * 2);
    for (const d of [-1, 1]) {
      part(() => PA([[34 + d * 9, 39 + bob], [34 + d * 14, 43], [34 + d * 10, 46 + d * paw]], 3.2, 2.8, NK), 2);
      part(() => { E(34 + d * 10, 46.5 + d * paw, 3.4, 3, [0.7, 1.2]); clip(() => { LN(34 + d * 10 - 1, 47.5 + d * paw, 34 + d * 10 - 1, 50 + d * paw, BLK, 1); LN(34 + d * 10 + 1.2, 47.5 + d * paw, 34 + d * 10 + 1.2, 50 + d * paw, BLK, 1); }); });
    }
    const hy = 26 + bob;
    for (const d of [-1, 1]) {
      part(() => P([[34 + d * 5, hy - 9], [34 + d * 16, hy - 17], [34 + d * 15, hy - 1]], 0.14), 2);
      part(() => P([[34 + d * 8, hy - 9], [34 + d * 14, hy - 14], [34 + d * 13, hy - 5]], [0.45, 0.95]));
    }
    part(() => { E(34, hy, 14.5, 12, NK); E(23, hy + 5, 5, 4, NK); E(45, hy + 5, 5, 4, NK); }, 2);
    part(() => {
      P([[20, hy - 2], [22, hy - 9], [28, hy - 13], [34, hy - 14], [40, hy - 13], [46, hy - 9], [48, hy - 2], [42, hy - 6], [34, hy - 7], [26, hy - 6]], [0.8, 1.3]);
      clip(() => { for (let x = 21; x < 48; x += 5) for (let k = 0; k < 2; k++) E(x + k * 2, hy - 11 + k * 4, 1.4, 1.4, 0.08); });
    }, 2);
    for (const d of [-1, 1]) part(() => { PA(bez([34 + d * 12, hy - 6], [34 + d * 15, hy + 9], [34 + d * 2, hy + 11], 10), 2.4, 1.8, [0.8, 1.3]); clip(() => { E(34 + d * 12.4, hy + 1, 0.9, 0.9, BLK); E(34 + d * 10, hy + 7, 0.9, 0.9, BLK); }); });
    part(() => { E(34, hy + 11, 3, 2.5, WHT); PA([[34, hy + 12], [30, hy + 16]], 1.8, 1.4, WHT); PA([[34, hy + 12], [38, hy + 16]], 1.8, 1.4, 0.8); });
    const blink = f % 24 > 20;
    for (const d of [-1, 1]) {
      if (blink) LN(34 + d * 3, hy + 1, 34 + d * 9, hy + 1, WHT, 2);
      else part(() => { E(34 + d * 6, hy, 4, 3.8, WHT, -d * 0.25); clip(() => { E(34 + d * 6, hy, 1.2, 3.2, BLK); dot(34 + d * 6 - 1.2, hy - 1.4, WHT, 2); }); }, 1);
    }
    P([[32.4, hy + 3.6], [35.6, hy + 3.6], [34, hy + 5.6]], WHT);
    PL([[31, hy + 7.4], [32.6, hy + 6], [34, hy + 6.8], [35.4, hy + 6], [37, hy + 7.4]], WHT, 1);
    dot(31.6, hy + 8.4, WHT, 2);
    for (const d of [-1, 1]) { LN(34 + d * 9, hy + 5, 34 + d * 18, hy + 3, WHT, 1); LN(34 + d * 9, hy + 6.8, 34 + d * 17, hy + 8, WHT, 1); }
    function flame(x, y, ph) {
      const fy = y + Math.sin(t * 2 + ph) * 2.5, w = Math.round(Math.sin(t * 6 + ph));
      part(() => {
        E(x, fy, 3.8, 4, [0.3, 0.75]);
        P([[x - 3.5, fy - 1], [x + w, fy - 9], [x + 3.5, fy - 1]], 0.55);
      }, 1);
      part(() => E(x, fy + 1, 2, 2.3, WHT), 0);
    }
    flame(9, 17, 0);
    flame(58, 12, 2.1);
    flame(8, 45, 4.2);
  }

  // 1bit toolkit: ordered dither, outlined layers, halo effects
  const S = 156, N = 48, TAU = Math.PI * 2, BLK = 0, WHT = 1;
  const K = S * Z / D;
  const AX = S / 2 + DX + (OX + 0.5 - D / 2) * K - 0.5;
  const AY = S / 2 + DY + (OY + 0.5 - D / 2) * K - 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S), fin = new Uint8Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const post = [], edge = [];
  let g = base, clipOn = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  // m: lightness number | [shadow, light] | function(x, y, v)
  function px(x, y, m, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    let t = m;
    if (typeof m !== "number") {
      if (typeof m === "function") t = m((x - AX) / K, (y - AY) / K, v, x, y);
      else {
        const u = (v + 0.6) / 1.6;
        t = m[0] + (m[1] - m[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
      }
      if (t === null) return;
    }
    g[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (g === layer) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function E(cx, cy, rx, ry, m, a = 0) {
    const X = cx * K + AX, Y = cy * K + AY, RX = rx * K, RY = ry * K;
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(RX, RY);
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        const dx = x - X, dy = y - Y;
        const nx = (dx * ca + dy * sa) / RX, ny = (dy * ca - dx * sa) / RY, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        px(x, y, m, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function P(pts, m) {
    const q = pts.map(p => [p[0] * K + AX, p[1] * K + AY]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of q) {
      if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1];
    }
    const mx = (a + c) / 2, my = (b + d) / 2, hw = (c - a) / 2 || 1, hh = (d - b) / 2 || 1;
    const xs = [];
    for (let y = Math.ceil(b); y <= d; y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, w) => u - w);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) {
          px(x, y, m, (0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh) * 1.6 - 0.6);
        }
      }
    }
  }
  function SG(x0, y0, x1, y1, r0, r1, m) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY, R0 = r0 * K, R1 = r1 * K;
    const R = Math.max(R0, R1) + 1, ux = X1 - X0, uy = Y1 - Y0, L2 = ux * ux + uy * uy || 1;
    const ya = Math.floor(Math.min(Y0, Y1) - R), yb = Math.max(Y0, Y1) + R;
    const xa = Math.floor(Math.min(X0, X1) - R), xb = Math.max(X0, X1) + R;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - X0) * ux + (y - Y0) * uy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + (R1 - R0) * t, nx = (x - X0 - ux * t) / r, ny = (y - Y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, m, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
      }
    }
  }
  function PA(p, r0, r1, m) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) SG(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function bez(a, b, c, n = 10) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  // block of w x h device pixels centred on a design point
  function dot(x, y, m, w = 2, h = w) {
    const X = Math.round(x * K + AX - (w - 1) / 2), Y = Math.round(y * K + AY - (h - 1) / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(X + i, Y + j, m, 0);
  }
  // line with a width given in device pixels
  function LN(x0, y0, x1, y1, m, w = 1) {
    const X0 = x0 * K + AX, Y0 = y0 * K + AY, X1 = x1 * K + AX, Y1 = y1 * K + AY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = Math.round(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(X + k, Y + j, m, 0);
    }
  }
  function PL(p, m, w = 1) {
    for (let i = 0; i + 1 < p.length; i++) LN(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], m, w);
  }
  // draw on a separate layer and ink the border where it meets what is below
  function part(fn, rim = 1, ow = 1) {
    for (let y = by0; y <= by1; y++) layer.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = layer; fn(); g = base;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        base[i] = layer[i];
        if (!layer[i - 1] || !layer[i + 1] || !layer[i - S] || !layer[i + S]) edge.push(i);
      }
    }
    for (const i of edge) {
      if (rim > 0) base[i] = 1;
      for (const j of [i - 1, i + 1, i - S, i + S]) {
        if (layer[j]) { if (rim > 1) base[j] = 1; }
        else if (ow > 0 && base[j]) base[j] = 1;
      }
    }
  }
  // paint only where something is already there
  function clip(fn) { clipOn = true; fn(); clipOn = false; }

  // ---- effects drawn after the main outline (white with a black halo) ----
  function blot(X, Y, r, c) {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) {
      for (let i = -R; i <= R; i++) {
        if (i * i + j * j > r * r) continue;
        const x = X + i, y = Y + j;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) fin[y * S + x] = c;
      }
    }
  }
  function stroke(p, r, c) {
    for (let k = 0; k + 1 < p.length; k++) {
      const X0 = p[k][0] * K + AX, Y0 = p[k][1] * K + AY, X1 = p[k + 1][0] * K + AX, Y1 = p[k + 1][1] * K + AY;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))));
      for (let i = 0; i <= n; i++) blot(Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), r, c);
    }
  }
  function halo(p, r = 1, h = 1.5) {
    post.push(() => { stroke(p, r + h, 1); stroke(p, r, 2); });
  }
  function glint(x, y, r) {
    if (r < 2) return;
    post.push(() => {
      const X = Math.round(x * K + AX), Y = Math.round(y * K + AY);
      for (let i = -r; i <= r; i++) { blot(X + i, Y, 1.5, 1); blot(X, Y + i, 1.5, 1); }
      blot(X, Y, 2.3, 1);
      for (let i = 1 - r; i <= r - 1; i++) { blot(X + i, Y, 0, 2); blot(X, Y + i, 0, 2); }
      blot(X, Y, 1, 2);
    });
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      const pts = [];
      for (let k = 0; k <= len; k += 0.5) {
        const yy = top - k;
        if (yy * K + AY < 5) continue;
        pts.push([x + 2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24), yy]);
      }
      if (pts.length > 1) halo(pts, 1, 1.2);
    }
  }

  function flush() {
    fin.set(base);
    for (let pass = 0; pass < 2; pass++) {
      edge.length = 0;
      for (let y = 1; y < S - 1; y++) {
        for (let i = y * S + 1, e = y * S + S - 1; i < e; i++) {
          if (!fin[i] && (fin[i - 1] || fin[i + 1] || fin[i - S] || fin[i + S])) edge.push(i);
        }
      }
      for (const i of edge) fin[i] = 1;
    }
    for (const fx of post) fx();
    for (let i = 0; i < S * S; i++) out[i] = fin[i] === 2 ? 0xfffbffff : fin[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return nekomata_mono;
},
function(){
const kirin_beast_mono = (() => {
  // 麒麟　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const bob = Math.sin(ph * 2);
    const wv = (k) => Math.sin(ph * 2 - k * 0.9);
    const tones = [0.3, 0.85, 0.55, 0.12, 0.7];
    const lock = (pts, r, v) => part(() => {
      tube(pts, r, 0.7, v * 0.5, v, Math.min(1, v + 0.3));
      line(pts.slice(1, -2), 0.25, v > 0.4 ? 0 : 1);
    });
    // 五色の尾
    for (let i = 0; i < 5; i++) {
      const sw = wv(i) * 2;
      lock(bez([48, 36 + bob], [58, 36], [50 + i, 22 + i * 3], [60 + sw * 0.5, 14 + i * 6 + sw], 8), 3.2, tones[i]);
    }
    part(() => { tube([[36, 42 + bob], [39, 49], [37, 55]], 3, 2, 0.15, 0.35, 0.55); box(35, 54, 5, 3, 0.1); });
    part(() => { tube([[49, 41 + bob], [55, 47], [53, 55]], 3.4, 2, 0.15, 0.35, 0.55); box(51, 54, 5, 3, 0.1); });
    part(() => {
      ell(39, 38 + bob, 15, 10, 0.35, 1);
      tube([[31, 37 + bob], [25, 30 + bob], [22, 22 + bob]], 7, 4.5, 0.55, 0.85, 1);
    });
    // 鱗
    for (let row = 0; row < 4; row++) {
      for (let x = 30 + (row % 2) * 2; x < 50; x += 4) {
        const y = 32 + row * 3 + bob;
        line([[x, y], [x + 0.6, y + 1.4], [x + 2, y + 2], [x + 3.4, y + 1.4], [x + 4, y]], 0.32, 0);
      }
    }
    part(() => ell(31, 44 + bob, 6, 3, 0.8, 1), 1);
    for (let x = 28; x < 36; x += 2.5) line([[x, 42 + bob], [x + 1, 46 + bob]], 0.25, 0);
    const lift = 2 * Math.sin(ph * 2 + 1);
    part(() => { tube([[46, 42 + bob], [49, 50], [45, 56]], 4, 2.2, 0.5, 0.82, 1); box(42, 55, 6, 3, 0.12); box(43, 55, 3, 1, 0.8); });
    part(() => { tube([[31, 41 + bob], [20, 44 + lift], [21, 51 + lift]], 4, 2.2, 0.5, 0.82, 1); box(18, 51 + lift, 6, 3, 0.12); box(19, 51 + lift, 3, 1, 0.8); });
    // たてがみ
    for (let i = 4; i >= 0; i--) {
      const x = 23 + i * 2.6, y = 16 + i * 4.6 + bob, sw = wv(i) * 2;
      lock(bez([x, y + 2], [x + 6, y - 2], [x + 8, y + 4], [x + 13 + sw, y - 3 + sw], 7), 3.4, tones[i]);
    }
    part(() => {
      ell(20, 20 + bob, 8, 7, 0.45, 1);
      ell(13, 23 + bob, 7, 4.5, 0.6, 1);
      ell(16, 27 + bob, 6, 2.5, 0.55, 0.85);
    });
    line([[8, 25 + bob], [13, 25.6 + bob], [19, 24.5 + bob]], 0.45, 0);
    box(8, 21 + bob, 2, 1.4, 0);
    poly([[11, 25 + bob], [13, 25 + bob], [12, 27.4 + bob]], 1);
    part(() => ell(19.5, 18.5 + bob, 3.2, 3, 1), 2);
    ell(19, 19 + bob, 1.6, 2, 0);
    box(18.4, 17.6 + bob, 1, 1, 1);
    line([[15, 15.5 + bob], [19, 13.8 + bob], [24, 15.5 + bob]], 1, 0);
    part(() => { const h = bez([22, 14 + bob], [23, 8], [28, 6], [34, 5], 8); tube(h, 2.6, 0.7, 0.5, 0.9, 1); line([h[2], [h[2][0] + 1.6, h[2][1] + 2]], 0.3, 0); line([h[4], [h[4][0] + 1.2, h[4][1] + 1.8]], 0.3, 0); });
    part(() => tube([[26, 17 + bob], [31, 14 + bob]], 2.4, 0.8, 0.3, 0.6, 0.9));
    stroke(bez([9, 22 + bob], [5, 20], [5, 28 + wv(1)], [9 + wv(2), 32], 8), 2, true);
    // 炎の雲
    const cloud = (cx, cy, k) => part(() => {
      const s = Math.sin(ph * 2 + k);
      tube(bez([cx + 4, cy], [cx + 10, cy - 1], [cx + 8, cy - 5], [cx + 11 + s, cy - 7 - s], 6), 2.2, 0.6, 0.3, 0.55, 0.9);
      ell(cx, cy, 8, 4, 0.45, 1);
      ell(cx - 5, cy + 1, 4, 3, 0.45, 1);
      ell(cx + 5, cy + 1, 4.5, 3, 0.45, 1);
      line(bez([cx - 6, cy + 1], [cx - 3, cy - 2], [cx + 1, cy + 2], [cx - 2, cy + 1], 8), 0.35, 0);
      line(bez([cx + 1, cy + 1], [cx + 3, cy - 2], [cx + 8, cy], [cx + 4, cy + 1], 8), 0.35, 0);
    });
    cloud(19, 58 + Math.sin(ph * 2), 0);
    cloud(47, 59, 2);
    spark(8, 45 + 2 * Math.sin(ph), 1 + (Math.floor(f / 6) % 2));
    spark(59, 48, 1 + (Math.floor(f / 6 + 1) % 2));
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kirin_beast_mono;
},
function(){
const karakasa_kozo_mono = (() => {
  // 唐傘小僧　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const t = f % 24;
    const air = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
    const hop = -air * 5;
    const squash = t >= 16 ? Math.sin((t - 16) / 8 * Math.PI) * 2 : 0;
    const open = 1 - air * 0.55 + squash * 0.08;
    const Y = hop + squash;
    const hw = 14 + 11 * open;
    part(() => tube([[34, 41 + Y], [34 + air * 2, 48 + hop], [34, 55 + hop]], 3.6, 3, 0.6, 0.88, 1));
    part(() => {
      box(25, 55 + hop, 19, 4, (x, y) => (y < 55.6 + hop ? 1 : Math.floor(y * 2 + Math.sin(x * 0.7)) % 3 === 0 ? 0.3 : 0.65));
      box(28, 59 + hop, 4, 3, 0.25);
      box(37, 59 + hop, 4, 3, 0.25);
    });
    line([[34, 52 + hop], [30, 55 + hop]], 1.1, 0);
    line([[34, 52 + hop], [39, 55 + hop]], 1.1, 0);
    const top = 13 + Y, rim = 41 + Y;
    part(() => {
      poly([[34, top], [34 + hw * 0.45, top + 6], [34 + hw * 0.8, top + 17], [34 + hw, rim], [34 + hw * 0.6, rim - 3], [34 + hw * 0.3, rim + 2],
        [34, rim - 1], [34 - hw * 0.3, rim + 2], [34 - hw * 0.6, rim - 3], [34 - hw, rim], [34 - hw * 0.8, top + 17], [34 - hw * 0.45, top + 6]], (x, y) => {
        const k = Math.max(0.12, (y - top) / (rim - top));
        const u = (x - 34) / (hw * Math.sqrt(k));
        const r = ((u * 2.6 + 9) % 1) - 0.5;
        if (Math.abs(r) > 0.43) return 0;
        if (Math.abs(r) > 0.35) return 0.9;
        return u < -0.6 ? 0.45 : u < -0.25 ? 0.62 : u < 0.35 ? 0.38 : 0.2;
      });
    });
    // 破れと継ぎ
    part(() => poly([[34 - hw * 0.62, 34 + Y], [34 - hw * 0.45, 37 + Y], [34 - hw * 0.6, 39 + Y], [34 - hw * 0.72, 36 + Y]], 0), 1);
    part(() => poly([[34 + hw * 0.3, 20 + Y], [34 + hw * 0.48, 23 + Y], [34 + hw * 0.25, 25 + Y]], 0), 1);
    const px = 34 + hw * 0.5;
    part(() => box(px, 31 + Y, 4.5, 4.5, 1), 1);
    line([[px + 0.5, 32 + Y], [px + 3, 34 + Y]], 0.3, 0);
    line([[px + 3, 32 + Y], [px + 0.5, 34 + Y]], 0.3, 0);
    part(() => { box(32, top - 4, 5, 4, 0.65); box(32, top - 1.5, 5, 1.5, 0.15); box(33, top - 4, 1, 3, 1); });
    const look = 2 * Math.sin(ph);
    part(() => ell(34, 24 + Y, 9, 8.5, 0.82, 1.25));
    if (f >= 40 && f < 43) {
      part(() => ell(34, 24 + Y, 9, 8.5, 0.3, 0.6));
      line([[27, 25 + Y], [34, 27 + Y], [41, 25 + Y]], 0.9, 0);
    } else {
      part(() => ell(34 + look, 25 + Y, 4.6, 4.9, 0.25, 0.6), 2);
      ell(34 + look, 25 + Y, 2.4, 2.8, 0);
      ell(32.8 + look, 23.4 + Y, 1.2, 1.2, 1);
    }
    part(() => poly([[25, 34 + Y], [43, 34 + Y], [39, 38 + Y], [29, 38 + Y]], 0));
    poly([[27.5, 34 + Y], [31, 34 + Y], [29.2, 36.6 + Y]], 1);
    poly([[37, 34 + Y], [40.5, 34 + Y], [38.8, 36.6 + Y]], 1);
    const sw = Math.sin(ph * 2 - 0.8) * 3;
    part(() => tube(bez([35, 36 + Y], [38, 44 + Y], [47, 42 + Y], [48 + sw, 52 + Y - air * 3], 10), 3.8, 3, 0.35, 0.58, 0.85));
    line(bez([35, 37 + Y], [38, 44 + Y], [46, 43 + Y], [47 + sw, 50 + Y - air * 3], 8), 0.4, 0);
    if (t >= 16 && t < 21) { spark(17, 61, 1); spark(51, 61, 1); }
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return karakasa_kozo_mono;
},
function(){
const jackalope_mono = (() => {
  // ジャッカロープ　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const tilt = Math.sin(ph) * 0.09;
    const br = Math.sin(ph * 2) * 0.6;
    const tw = f % 12 < 6 && f % 3 === 0 ? 1 : 0;
    const fur = (lo, hi, cx, cy, rx, ry) => ell(cx, cy, rx, ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = lo + (hi - lo) * clamp(0.55 - 0.5 * nx - 0.6 * ny);
      return ((px * 3 + py * 5) % 17 === 0 || (px * 3 + py * 5 + 3) % 17 === 0) && (py >> 2) % 2 ? v - 0.45 : v;
    });
    part(() => ell(55, 47, 6, 6.5, 0.75, 1.2));
    part(() => tube([[33, 46], [32, 59]], 4, 3, 0.1, 0.25, 0.4));
    part(() => fur(0.2, 0.72, 40, 45 - br, 17, 14 + br));
    part(() => fur(0.25, 0.75, 45, 49, 12, 11));
    part(() => fur(0.4, 0.8, 43, 58, 11, 3.6));
    part(() => ell(27, 46, 8, 10, 0.75, 1.15));
    part(() => { tube([[25, 46], [23, 59]], 4.2, 3.2, 0.4, 0.65, 0.88); ell(22, 59, 4.5, 2.8, 0.7, 1); });
    line([[20, 59], [20, 61]], 0.3, 0);
    line([[23, 59.5], [23, 61]], 0.3, 0);
    xf(tilt * 1.4, 30, 24);
    part(() => tube([[30, 24], [38, 17], [47, 10]], 4.6, 2.6, 0.2, 0.42, 0.62));
    tube([[33, 21], [45, 11]], 1.8, 0.8, 0.65, 0.82, 1);
    xf(tilt, 27, 22);
    part(() => tube([[28, 24], [33, 15], [38, 8]], 5, 2.8, 0.4, 0.65, 0.9));
    tube([[29, 21], [36, 9]], 2, 0.8, 0.75, 0.92, 1);
    line([[29, 21], [36, 9]], 0.3, 0.35);
    xf();
    part(() => { fur(0.35, 0.9, 26, 32, 12, 11); fur(0.5, 0.92, 19, 36, 8, 7); });
    part(() => ell(17, 39, 6, 4, 0.85, 1.15), 1);
    xf(tilt, 22, 22);
    part(() => {
      tube([[22, 23], [17, 17], [16, 12], [18, 8]], 2.2, 1, 0.55, 1, 1);
      tube([[17, 17], [11, 15], [8, 10]], 1.6, 0.8, 0.55, 1, 1);
      tube([[16, 11], [11, 8]], 1.3, 0.7, 0.55, 1, 1);
    });
    xf();
    if (f >= 30 && f < 33) {
      line([[19, 30], [22.5, 31.4], [26, 30]], 0.8, 0);
    } else {
      part(() => ell(22.5, 30, 3.6, 4, 0), 1);
      ell(21.5, 28.4, 1.4, 1.5, 1);
      box(23.6, 32, 1, 1, 1);
    }
    part(() => ell(12.5, 34 - tw, 2.6, 2.2, 0.1, 0.4), 1);
    box(11.6, 33 - tw, 1, 0.8, 1);
    line([[13, 37 - tw], [14, 40], [17, 40 - tw]], 0.4, 0);
    for (let k = 0; k < 3; k++) stroke([[14, 37 + k], [7, 34 + k * 4 - tw]], 1, false);
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return jackalope_mono;
},
function(){
const triumphal_arch_mono = (() => {
  // 凱旋門　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const stone = (x, y) => {
      const row = Math.floor((y - 25.5) / 6);
      if ((y - 25.5) % 6 < 0.55 || (x + (row & 1) * 5) % 10 < 0.55) return 0.25;
      return x < 13 ? 1.1 : x > 55 ? 0.6 : 0.85;
    };
    part(() => poly([[9, 25], [59, 25], [59, 58], [9, 58]], (x, y) => {
      const dx = x - 34;
      if (Math.abs(dx) <= 11 && (y >= 39 || dx * dx + (y - 39) * (y - 39) <= 121)) return null;
      return stone(x, y);
    }));
    for (let a = 0; a < 11; a++) {
      const p = (r, q) => [34 + r * Math.cos(q), 39 + r * Math.sin(q)];
      const q0 = Math.PI + a * Math.PI / 11, q1 = q0 + Math.PI / 11;
      part(() => poly([p(11, q0), p(14.5, q0), p(14.5, q1), p(11, q1)], a % 2 ? 0.75 : 1), 1);
    }
    part(() => box(20.5, 39, 3.5, 19, 1), 1);
    part(() => box(44.5, 39, 3.5, 19, 0.5), 1);
    part(() => { box(32, 24, 5, 6.5, 0.6); box(33, 25, 1.5, 3, 1); }, 1);
    for (const x of [11, 52]) {
      part(() => {
        cyl(x, 30, 6, 25, 0.3, 1.1);
        box(x - 1, 28, 8, 3, 1);
        box(x - 1, 54, 8, 4, 0.8);
      }, 1);
      line([[x + 2, 33], [x + 2, 52]], 0.3, 0);
      line([[x + 4, 33], [x + 4, 52]], 0.3, 0.2);
    }
    part(() => { box(6, 21, 56, 4, 0.85); box(6, 21, 56, 1.2, 1); });
    part(() => box(10, 11, 48, 10, 0.72));
    part(() => { box(8, 8, 52, 3, 1); box(8, 10, 52, 1, 0.5); });
    const light = 10 + (f % 48);
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 8, hit = Math.abs(x - light) < 6;
      part(() => {
        ell(x, 14, 2, 2, hit ? 1 : 0.35, hit ? 1.2 : 0.8);
        poly([[x - 3, 20.5], [x - 1, 15.5], [x + 2, 15.5], [x + 4, 20.5]], hit ? 1 : 0.5);
        line([[x + 2, 17], [x + 4, 13]], 0.6, hit ? 1 : 0.25);
      }, 1);
    }
    for (let x = 12; x < 58; x += 4) box(x, 22, 2, 2, Math.abs(x - light) < 4 ? 1 : 0.15);
    part(() => { box(7, 58, 17, 4, 0.55); box(7, 58, 17, 1.2, 1); box(45, 58, 17, 4, 0.55); box(45, 58, 17, 1.2, 1); });
    // 三色の布(黒・白・網点)
    part(() => box(27, 30, 15, 2, 0.25), 1);
    part(() => {
      for (let i = 0; i < 24; i++) {
        const w = Math.sin(ph * 3 - i * 0.3);
        const x = 28 + i * 0.5;
        const v = i < 8 ? (w > 0.4 ? 0.2 : 0) : i < 16 ? (w < -0.4 ? 0.82 : 1) : w > 0.4 ? 0.65 : 0.45;
        box(x, 32, 0.5, 17 + 2 * w, v);
      }
    });
    for (const x of [13, 47]) {
      stroke([[x, 8.5], [x, 3.5]], 1, false);
      part(() => {
        for (let i = 0; i < 18; i++) {
          const y = 3.5 + Math.sin(ph * 3 - i * 0.4) * Math.min(1, i / 4);
          box(x + 0.5 + i * 0.5, y, 0.5, 4, i < 6 ? 0 : i < 12 ? 1 : 0.5);
        }
      }, 1);
    }
    spark(light > 58 ? 14 : light, 9, 1);
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return triumphal_arch_mono;
},
function(){
const sake_brewery_mono = (() => {
  // 造り酒屋　1bit 12fps 48コマ
  const S = 156, K = S / 68, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pool = [];
  let depth = 0;
  const layer = () => ({ t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layer();
  let cur = base;
  const fx = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を実ドット単位で塗る。座標は68マス基準、値は明るさ 0(黒)〜1(白)
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(3, Math.floor((a + 0.5) * K) - 1), xb = Math.min(S - 4, Math.ceil((c + 0.5) * K) + 1);
    const ya = Math.max(3, Math.floor((b + 0.5) * K) - 1), yb = Math.min(S - 4, Math.ceil((d + 0.5) * K) + 1);
    const L = cur, t = L.t, isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - OX - TX, dy = (y + 0.5) / K - 0.5 - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v === null) continue;
        t[y * S + x] = v < 0 ? 0 : v;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x; if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
  }
  // 楕円。lo と hi を渡すと球の陰影
  function ell(cx, cy, rx, ry, lo, hi) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return typeof lo === "function" ? lo(x, y, px, py) : lo;
      return lo + (hi - lo) * clamp((-0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d) + 0.25) / 1.1);
    });
  }
  function box(x, y, w, h, v) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, v);
  }
  // 縦の円柱
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (lx) => {
      const u = (lx - x + 0.5) / w * 2 - 1;
      return lo + (hi - lo) * clamp(1 - (u + 0.35) * (u + 0.35));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - t * ax, qy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof v === "function" ? v(t, (qx + qy) / (r || 1), x, y, px, py) : v;
    });
  }
  // 陰影つきの管
  function tube(pts, r0, r1, lo, mid, hi) {
    const n = pts.length - 1, f = (t, s) => (s < -0.35 ? hi : s > 0.4 ? lo : mid);
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
    }
  }
  function line(pts, r, v) {
    for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, v);
  }
  function bez(p0, p1, p2, p3, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const q = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      a.push([q(0), q(1)]);
    }
    return a;
  }
  function poly(p, v) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof v === "function" ? v(x, y, px, py) : v) : null;
    });
  }
  // 黒い縁(実ドット lw)をつけて手前に重ねる
  function part(fn, lw) {
    lw = lw === undefined ? 2 : lw;
    const under = cur;
    const L = pool[depth] || (pool[depth] = layer());
    depth++;
    cur = L;
    fn();
    cur = under;
    depth--;
    if (L.x1 < 0) return;
    const s = L.t, d = under.t;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        if (lw && (s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0)) {
          for (let j = -lw; j <= lw; j++) {
            for (let k = -lw; k <= lw; k++) {
              if (j * j + k * k > lw * lw + 1) continue;
              const q = i + j * S + k;
              if (s[q] < 0 && d[q] >= 0) d[q] = 0;
            }
          }
        }
        d[i] = s[i];
      }
    }
    under.x0 = Math.min(under.x0, L.x0); under.y0 = Math.min(under.y0, L.y0);
    under.x1 = Math.max(under.x1, L.x1); under.y1 = Math.max(under.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) s.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  // ---- 輪郭の後から描く効果(湯気・きらめき・しずく) ----
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dev = (v) => Math.round((v + 0.5) * K);
  function disc(X, Y, r, fn) {
    const n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) mark(X + i, Y + j, fn(i, j, d));
      }
    }
  }
  function puff(x, y, r) {
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * K + 0.6;
      disc(X, Y, R, (i, j, d) => (d > R - 1.6 ? BLACK : i + j > R * 0.45 && ((i + j) & 1) && (j & 1) ? BLACK : WHITE));
    });
  }
  function spark(x, y, r) {
    if (r < 1) return;
    fx.push(() => {
      const X = dev(x), Y = dev(y), R = r * 2 + 1;
      for (let i = -R - 1; i <= R + 1; i++) {
        for (let k = -1; k <= 1; k++) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
      }
      disc(X, Y, 2.5, () => BLACK);
      for (let i = -R; i <= R; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      disc(X, Y, 1, () => WHITE);
    });
  }
  // 効果の線。core が真なら白芯の黒線
  function stroke(pts, w, core) {
    fx.push(() => {
      const draw = (r, c) => {
        for (let i = 0; i + 1 < pts.length; i++) {
          const x0 = dev(pts[i][0]), y0 = dev(pts[i][1]), x1 = dev(pts[i + 1][0]), y1 = dev(pts[i + 1][1]);
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
          for (let k = 0; k <= n; k++) disc(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), r, () => c);
        }
      };
      draw(w, BLACK);
      if (core) draw(w - 1.3, WHITE);
    });
  }
  function flush() {
    const t = base.t;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (t[i] < 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let j = -2; j <= 2; j++) {
          for (let k = -2; k <= 2; k++) {
            if (j * j + k * k < 8 && t[i + j * S + k] < 0) out[i + j * S + k] = BLACK;
          }
        }
      }
    }
    for (const g of fx) g();
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    part(() => {
      cyl(46, 9, 7, 9, 0.25, 0.75);
      box(45, 8, 9, 3, 0.15);
    });
    part(() => { box(9, 28, 50, 32, 1); box(56, 28, 3, 32, 0.6); box(9, 28, 50, 3.5, 0.55); });
    // なまこ壁
    part(() => box(9, 50, 50, 10, (x, y) => {
      const a = ((x + y) % 5 + 5) % 5, b = ((x - y) % 5 + 5) % 5;
      return a < 0.8 || b < 0.8 ? 0.95 : 0.1;
    }), 1);
    part(() => box(9, 30, 3, 30, 0.3), 1);
    part(() => box(56, 30, 3, 30, 0.15), 1);
    part(() => box(13, 43, 11, 14, 0.12));
    for (let x = 14.5; x < 23; x += 2.6) box(x, 44, 0.9, 12, 0.85);
    box(13.5, 49, 10, 1, 1);
    part(() => box(26, 35, 21, 25, 0.1));
    part(() => box(28, 37, 17, 23, (x, y) => (x % 2.2 < 0.45 ? 0.05 : 0.38)), 1);
    line([[36.5, 37], [36.5, 60]], 0.5, 0);
    part(() => { box(30, 48, 4, 8, 0.95); box(39, 48, 4, 8, 0.8); }, 1);
    // 瓦屋根
    part(() => {
      poly([[15, 13], [53, 13], [63, 27], [5, 27]], (x, y) => {
        const u = (x - 34) / (19 + (y - 13) * 0.72);
        const k = (u * 9 + 20) % 1;
        const scallop = (y - 13 + Math.abs(k - 0.5) * 2) % 3.5 < 0.6;
        return k < 0.2 || scallop ? 0 : k < 0.45 ? 0.75 : k < 0.7 ? 0.38 : 0.2;
      });
      box(14, 11, 41, 3, (x, y) => (y < 11.6 ? 0.95 : 0.2));
    });
    for (let x = 7; x < 62; x += 4) part(() => ell(x, 27, 1.9, 1.9, 0.2, 0.85), 1);
    part(() => box(6, 29, 56, 2, 0.8), 1);
    // 紺の暖簾
    box(24, 33, 25, 2, 0.6);
    for (let i = 0; i < 4; i++) {
      const sw = 1.6 * Math.sin(ph * 2 - i * 0.9);
      const x = 25 + i * 6;
      part(() => poly([[x, 35], [x + 5.4, 35], [x + 5.4 + sw, 46], [x + sw, 46]], (px) => (px - x < 1.4 ? 0.3 : 0)));
    }
    ell(37, 40, 3.2, 3.2, 1);
    ell(37, 40, 1.8, 1.8, 0);
    ell(37, 40, 0.8, 0.8, 1);
    line([[18, 29], [18, 32]], 0.6, 0);
    // 杉玉
    part(() => ell(18, 37.5, 6.8, 6.8, (x, y, px, py) => {
      const v = 0.45 - 0.035 * (x - 18) - 0.05 * (y - 37.5);
      const n = (px * 7 + py * 13 + ((px * py) % 5)) % 11;
      return n < 2 ? v - 0.45 : n > 8 ? v + 0.45 : v;
    }));
    // 木樽
    part(() => {
      ell(53, 53, 9, 9, 0.3, 0.85);
      cyl(46, 46, 15, 15, 0.35, 1.1);
      for (let x = 49; x < 60; x += 3.5) line([[x, 46], [x, 60]], 0.25, 0.1);
      box(46, 45, 15, 2, 0.95);
      box(46, 48, 15, 2, 0.1);
      box(46, 57, 15, 2, 0.1);
    });
    part(() => ell(53, 53, 3.4, 3.4, 1), 2);
    ell(53, 53, 1.6, 1.6, 0);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      puff(49.5 + p * 7 + Math.sin(p * 6) * 1.5, 7 - p * 2, 1.4 + Math.sin(p * Math.PI) * 1.8);
    }
  }

  return function(frame = 0) {
    for (let y = 0; y < S; y++) base.t.fill(-1, y * S, y * S + S);
    fx.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sake_brewery_mono;
}
]);
