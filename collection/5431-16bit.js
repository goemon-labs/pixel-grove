window.pixelBatch("5431-16bit",[
function(){
const moccasins_16bit = (() => {
  // ビーズ刺繍のモカシン
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const TAN = ["#7a4422", "#a86430", "#cc8844", "#e6ab62", "#f8cd88"];
    const step = Math.floor(f / 3) % 8;
    const shoe = (ox, oy, ph) => {
      const P = p => p.map(q => [q[0] + ox, q[1] + oy]);
      // 足首の折り返し
      poly(P([[24, 6], [32, 2], [40, 3], [43, 7], [42, 14], [24, 15]]), TAN.slice(0, 4));
      ell(ox + 33, oy + 7, 8, 3.4, "#4a2414");
      // 甲と本体
      poly(P([[1, 17], [2, 13], [6, 10], [13, 8], [24, 8], [28, 11], [36, 11], [42, 7], [44, 13], [43, 20], [39, 23], [10, 23], [4, 21]]), TAN);
      poly(P([[2, 19], [10, 21], [40, 21], [43, 18], [42, 23], [38, 25], [9, 25], [3, 22]]), ["#4a2414", "#6e381c", "#8c4c26"]);
      for (let x = 6; x < 42; x += 3) dot(ox + x, oy + (x < 10 ? 20 : 21), TAN[4]);
      // ビーズの甲飾り
      poly(P([[5, 14], [9, 11], [15, 10], [22, 10], [24, 13], [21, 17], [12, 18], [7, 17]]), "#f4ead8", "#6e381c");
      const bead = [[8, 14, 0], [11, 12, 1], [14, 11, 2], [18, 11, 3], [21, 13, 4], [18, 16, 5], [14, 17, 6], [10, 16, 7]];
      for (const [x, y, i] of bead) dot(ox + x, oy + y, i === step ? "#ffffff" : i % 2 ? "#2b6fd8" : "#d02432");
      for (const [x, c] of [[11, "#2b6fd8"], [15, "#d02432"], [19, "#2b6fd8"]]) {
        dot(ox + x, oy + 13, c); dot(ox + x, oy + 15, c); dot(ox + x - 1, oy + 14, c); dot(ox + x + 1, oy + 14, c);
        dot(ox + x, oy + 14, "#ffcb3d");
      }
      const sp = bead[step];
      star(ox + sp[0], oy + sp[1], f % 3 === 1 ? 2 : 1, "#bfe4ff");
      path(P([[25, 13], [30, 15], [38, 14]]), "#6e381c");
      for (let x = 27; x < 41; x += 3) dot(ox + x, oy + 17, x % 2 ? "#d02432" : "#2b6fd8");
      // 房紐
      path(P([[23, 14], [27, 15], [42, 12]]), "#4a2414");
      for (let i = 0; i < 7; i++) {
        const x = 25 + i * 3, y = 13 - (i > 4 ? (i - 4) * 1.5 : 0);
        const s = Math.sin(t * 2 + i * 0.7 + ph) * 1.6;
        seg(ox + x, oy + y, ox + x + s, oy + y + 6, 0.8, ["#a86430", "#e6ab62", "#f8cd88"]);
      }
      // 結び紐
      ell(ox + 25, oy + 12, 2, 2, ["#a3162a", "#d02432", "#ff6a58"]);
      const s = Math.sin(t + ph) * 2;
      seg(ox + 24, oy + 13, ox + 21 + s, oy + 20, 0.9, "#d02432", "#6e381c");
      ell(ox + 21 + s, oy + 20, 1.6, 1.8, ["#1f4a86", "#2b6fd8", "#8fc4ff"]);
    };
    shoe(16, 10, 2);
    shoe(7, 34, 0);
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return moccasins_16bit;
},
function(){
const boater_hat_16bit = (() => {
  // カンカン帽
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const STRAW = ["#96641c", "#bd8a2c", "#dcac44", "#f2cc68", "#ffe89c"];
    let hop = 0, spin = 0, tilt = 0;
    if (f >= 8 && f < 36) {
      const u = (f - 8) / 28;
      hop = Math.sin(u * Math.PI) * 17;
      spin = u * TAU * 2;
      tilt = Math.sin(u * TAU) * 0.22;
    } else if (f >= 36 && f < 42) {
      hop = [0, 2, 3, 2, 1, 0][f - 36];
      tilt = [0.07, 0.04, 0, -0.04, -0.02, 0][f - 36];
    }
    const sh = 1 - hop / 40;
    ell(34, 58, 22 * sh, 3.5 * sh, "#9aa0bc", "#8288a6");
    const cy = 44 - hop, cx = 34;
    const R = (u, v) => [cx + u * Math.cos(tilt) - v * Math.sin(tilt), cy + u * Math.sin(tilt) + v * Math.cos(tilt)];
    const loc = (x, y) => [(x - cx) * Math.cos(tilt) + (y - cy) * Math.sin(tilt), -(x - cx) * Math.sin(tilt) + (y - cy) * Math.cos(tilt)];
    const oval = (u, v, rx, ry, fn, o) => paint(cx - 30, cy - 30, cx + 30, cy + 18, (x, y) => {
      const p = loc(x, y), nx = (p[0] - u) / rx, ny = (p[1] - v) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : fn(nx, ny, d, p, x, y);
    }, o);
    const weave = (base, a, b) => STRAW[Math.max(0, Math.min(4, base + ((Math.floor(a) + Math.floor(b)) % 2 ? 0 : -1)))];
    // つば
    oval(0, 4.5, 24, 9.5, () => STRAW[0]);
    oval(0, 2, 24, 9.5, (nx, ny, d) => {
      if (d > 0.86) return STRAW[ny < 0 ? 4 : 2];
      const ring = Math.floor(Math.sqrt(d) * 9) % 2;
      return STRAW[(nx < -0.2 ? 3 : nx > 0.5 ? 1 : 2) + ring];
    }, 0);
    // クラウン側面
    paint(cx - 24, cy - 28, cx + 24, cy + 14, (x, y) => {
      const p = loc(x, y), u = p[0], v = p[1];
      if (Math.abs(u) > 16) return null;
      const e = 5.5 * Math.sqrt(1 - (u / 16) * (u / 16));
      if (v < -14 || v > e) return null;
      const lv = u < -11 ? 2 : u < -3 ? 4 : u < 6 ? 3 : u < 12 ? 2 : 1;
      if (v > e - 9) {
        const a = Math.asin(u / 16.01) - spin;
        const mark = ((a % (TAU / 6)) + TAU / 6) % (TAU / 6) < 0.16;
        if (v > e - 6 && v < e - 3) return u > 8 ? "#6e0f1e" : mark ? "#ff6a58" : "#c8222e";
        return u > 8 ? "#141a3c" : u < -5 && u > -10 ? "#4a5cb0" : mark ? "#3a4a96" : "#232f66";
      }
      return weave(lv, v / 2, (u + spin * 6) / 2);
    });
    oval(0, -14, 16, 5.5, (nx, ny, d) => {
      if (d > 0.7) return STRAW[ny < 0 ? 4 : 3];
      return STRAW[Math.floor(Math.sqrt(d) * 5 + 0.2) % 2 ? 2 : 3];
    }, STRAW[0]);
    // リボンの結び目(帯の上を回る)
    const ka = spin - 0.7;
    if (Math.cos(ka) > 0.05) {
      const u = Math.sin(ka) * 14.5, v = 5.5 * Math.cos(ka) - 4.5, w = 0.35 + 0.65 * Math.cos(ka);
      const k = R(u, v);
      seg(k[0], k[1], k[0] - 5 * w, k[1] + 7, 1.8, ["#141a3c", "#232f66", "#4a5cb0"]);
      seg(k[0], k[1], k[0] + 3 * w, k[1] + 8, 1.8, ["#141a3c", "#232f66", "#4a5cb0"]);
      ell(k[0], k[1], 3.6 * w + 0.6, 3.4, ["#6e0f1e", "#c8222e", "#ff6a58"]);
    }
    if (f >= 6 && f < 11) { star(11, 50, 1 + (f % 2), "#ffcb3d"); fx(8, 46, "#ffcb3d"); fx(14, 55, "#ffcb3d"); }
    if (f >= 36 && f < 41) { const d = f - 36; for (const s of [-1, 1]) { fx(34 + s * (25 + d), 56 - d, "#c8c7d0"); fx(34 + s * (23 + d), 59, "#c8c7d0"); } }
    if (hop === 0 && f % 16 < 6) star(22, cy - 12, f % 16 < 3 ? 1 : 2, "#fff09a");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return boater_hat_16bit;
},
function(){
const inverness_cape_16bit = (() => {
  // 二重仕立てのインバネス
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const plaid = (tone) => (x, y) => {
      const C = [["#3a2014", "#5a3420", "#7a4a2c"], ["#5a3420", "#7a4a2c", "#9a643a"], ["#7a4a2c", "#9a643a", "#bc8450"]][tone];
      const a = x % 8 < 2, b = y % 8 < 2;
      if (x % 8 === 5 || y % 8 === 5) return "#d8a45a";
      return a && b ? C[0] : a || b ? C[1] : C[2];
    };
    const shade = (x, y) => plaid(x < 28 ? 1 : 0)(x, y);
    const gust = Math.max(0, Math.sin(t)) + 0.14 * Math.sin(t * 4);
    const lift = Math.max(0, gust);
    const flut = Math.sin(t * 3);
    // 裾の長い外套
    poly([[25, 12], [41, 12], [45, 30], [50 + lift * 3, 57 + flut], [42, 60], [34, 59], [24, 60], [16, 58], [22, 30]], shade);
    path([[33, 36], [32, 59]], "#2a160e");
    path([[34, 36], [33, 59]], "#d8a45a");
    path([[24, 40], [21, 56]], "#3a2014"); path([[43, 40], [46, 56]], "#3a2014");
    for (let y = 40; y < 56; y += 6) ell(36, y, 1.6, 1.6, ["#8a5412", "#ffcb3d", "#fff09a"]);
    const rx = 50 + lift * 8, ry = 36 - lift * 14;
    // 左の外掛け
    poly([[34, 12], [24, 13], [18, 18], [10 - flut * 0.6, 34], [16, 37], [21, 35], [27, 38], [33, 33]], plaid(2));
    path([[20, 20], [15, 34]], "#3a2014"); path([[26, 24], [25, 35]], "#5a3420");
    // めくれた裏地
    if (lift > 0.15) {
      poly([[44, 20], [rx + 1, ry], [rx - 3, ry + 4 + lift * 5], [49, 32], [46, 39], [40, 36]], ["#6e0f1e", "#a3162a", "#d02432", "#ff6a58"]);
      path([[rx - 2, ry + 3 + lift * 3], [48, 30], [45, 37]], "#6e0f1e");
    }
    // 右の外掛け(風でめくれる)
    const edge = [[rx + 2, ry - 1], [rx - 1, ry + 2], [47, 36 - lift * 10], [41, 37 - lift * 5], [35, 33]];
    poly([[34, 12], [44, 13], [50, 18]].concat(edge), plaid(1));
    path([[45, 19], [rx - 3, ry - 2]], "#3a2014");
    path(edge.slice(1), "#f4cc80");
    path([[11, 35], [16, 37], [21, 36], [27, 39], [33, 35]], "#1e0e08");
    path([[11, 33], [16, 35], [21, 33], [27, 36], [33, 31]], "#f4cc80");
    // 襟
    poly([[25, 11], [28, 5], [34, 9], [40, 5], [43, 11], [38, 17], [34, 12], [30, 17]], ["#2a160e", "#4a2a18", "#6e4228", "#8c5a34"]);
    path([[34, 13], [34, 33]], "#2a160e");
    for (let y = 19; y < 32; y += 6) ell(31, y, 1.6, 1.6, ["#8a5412", "#ffcb3d", "#fff09a"]);
    // 風
    if (lift > 0.35) {
      const d = (f * 2) % 10;
      for (let i = 0; i < 6; i++) fx(4 + i + d * 0.6, 48 - (i > 3 ? 1 : 0), "#8fb6ff");
      for (let i = 0; i < 4; i++) fx(6 + i + d * 0.6, 54, "#8fb6ff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return inverness_cape_16bit;
},
function(){
const blue_hawaii_16bit = (() => {
  // 青い常夏カクテル
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const BLUE = ["#12408c", "#1b66c4", "#2694e8", "#4cc4ff", "#9ce8ff"];
    const GLASS = ["#7a96c4", "#a8c4e8", "#d4e6fa", "#ffffff"];
    // 脚と台
    ell(31, 57, 13, 3.8, GLASS);
    box(29, 46, 4, 11, GLASS, undefined, "h");
    // 杯
    const bowl = (x, y) => {
      const nx = (x - 31) / 18, ny = (y - 32) / 16;
      const d = nx * nx + ny * ny;
      if (d > 1 || y < 24) return null;
      const lv = 26.5 + Math.sin(x * 0.45 + t) * 0.8;
      if (y < lv) return d > 0.8 ? "#a8c4e8" : "#d4e6fa";
      if (d > 0.82) return nx < 0 ? "#9ce8ff" : "#12408c";
      if (y < lv + 2) return "#9ce8ff";
      const v = -0.5 * nx - 0.3 * ny + 0.5;
      return BLUE[Math.max(0, Math.min(3, Math.floor(v * 3.6)))];
    };
    paint(13, 24, 49, 48, bowl);
    // 氷
    for (const [x, y, p] of [[23, 30, 0], [36, 32, 2], [29, 36, 4]]) {
      const b = Math.round(Math.sin(t * 2 + p));
      poly([[x - 4, y - 2 + b], [x + 1, y - 4 + b], [x + 5, y - 1 + b], [x + 3, y + 4 + b], [x - 3, y + 3 + b]], ["#4cc4ff", "#8cdcff", "#c4f0ff"], "#1b66c4");
      path([[x - 2, y - 1 + b], [x + 1, y - 2 + b]], "#ffffff");
    }
    // 泡
    for (let i = 0; i < 9; i++) {
      const y = 44 - ((f * (i % 2 + 1) * 17 / N + i * 5) % 17);
      const x = 21 + (i * 7) % 22 + Math.round(Math.sin(t * 2 + i));
      dot(x, y, i % 3 ? "#9ce8ff" : "#ffffff");
      if (i % 3 === 0) dot(x + 1, y, "#9ce8ff");
    }
    path([[17, 31], [18, 37], [22, 42]], "#ffffff");
    path([[16, 29], [16, 30]], "#ffffff");
    // ふち
    for (let i = 0; i < 70; i++) {
      const a = i * TAU / 70;
      dot(31 + Math.cos(a) * 15.6, 24 + Math.sin(a) * 2, Math.sin(a) > 0 ? "#ffffff" : "#a8c4e8");
    }
    // 傘
    const hx = 43, hy = 12;
    seg(hx, hy, 36, 30, 0.9, "#d29a54");
    const cols = [["#d81e62", "#ff4f8c", "#ff9cbc"], ["#e88a10", "#ffcb3d", "#fff09a"]];
    const spin = f / N * 4;
    paint(hx - 15, hy - 9, hx + 15, hy + 6, (x, y) => {
      const u = (x - hx) / 14, v = y - hy;
      if (Math.abs(u) > 1) return null;
      const topY = -8 * (1 - u * u);
      const botY = 1 + 2 * Math.sqrt(1 - u * u) - Math.abs(Math.sin((Math.asin(u) / Math.PI + 0.5) * 6 * Math.PI)) * 1.6;
      if (v < topY || v > botY) return null;
      const ang = Math.asin(Math.max(-1, Math.min(1, u / Math.max(0.15, Math.min(1, (v - topY + 1) / (botY - topY + 1))))));
      const seg6 = Math.floor(ang / Math.PI * 6 + spin + 60);
      return cols[seg6 % 2][u < -0.45 ? 2 : u > 0.45 ? 0 : 1];
    });
    dot(hx, hy - 9, "#d29a54"); dot(hx, hy - 8, "#fff09a");
    // パイン片
    poly([[6, 14], [20, 22], [17, 29], [12, 30], [7, 27], [5, 21]], ["#d88a10", "#ffc21f", "#ffe466", "#fff6b0"]);
    path([[6, 15], [5, 21], [7, 27], [12, 30]], "#8a6a12");
    for (const [x, y] of [[8, 20], [11, 23], [9, 25], [14, 25], [12, 18]]) dot(x, y, "#d88a10");
    poly([[7, 15], [6, 7], [10, 12], [12, 6], [13, 13], [18, 9], [14, 18]], ["#2f6a2c", "#46923a", "#7cc24a"]);
    // 紫の花
    const fx0 = 47, fy0 = 27;
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.4 + Math.sin(t) * 0.12;
      ell(fx0 + Math.cos(a) * 4.5, fy0 + Math.sin(a) * 4.5, 3.6, 3.6, ["#5a2a92", "#8a46c8", "#b476ee", "#dcb0ff"]);
    }
    ell(fx0, fy0, 2.2, 2.2, ["#cf8d1e", "#ffcb3d", "#fff09a"]);
    if (f % 24 < 8) star(20, 33, f % 24 < 4 ? 1 : 2, "#9ce8ff");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return blue_hawaii_16bit;
},
function(){
const cider_bottle_glass_16bit = (() => {
  // りんごの発泡酒シードル
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const GRN = ["#143c2a", "#1f6a3c", "#2f9450", "#5cc46c", "#b0f0a4"];
    const GOLD = ["#b06c0c", "#e09a14", "#ffc52e", "#ffe070", "#fff6b8"];
    const CER = ["#8a5a3c", "#b9835a", "#dcae82", "#f4d4a8", "#fff0d4"];
    // 瓶(傾けて高く注ぐ)
    const A = 0.42;
    const R = p => rot(p, 41, 14, A);
    poly(R([[24, 11.5], [31, 11.5], [36, 8], [56, 8], [58, 10], [58, 19], [56, 21], [36, 21], [31, 17.5], [24, 17.5]]), (x, y) => {
      const v = (y - 14 - (x - 41) * Math.tan(A)) * Math.cos(A);
      return v < -4 ? GRN[3] : v < -2 ? GRN[4] : v < 2 ? GRN[2] : v < 5 ? GRN[1] : GRN[0];
    });
    poly(R([[39, 9], [52, 9], [52, 20], [39, 20]]), ["#c9a878", "#f0dcb0", "#fff4d8"]);
    const lab = R([[45.5, 14.5]])[0];
    ell(lab[0], lab[1], 3, 3, ["#a3162a", "#d02432", "#ff6a58"]);
    dot(lab[0], lab[1] - 4, "#46923a");
    const lip = R([[23, 10.5], [26, 10.5], [26, 18.5], [23, 18.5]]);
    poly(lip, ["#8a5412", "#cf8d1e", "#ffcb3d"]);
    const m = R([[22.5, 14.5]])[0];
    // 椀の奥
    ell(27, 44, 20, 6, CER);
    ell(27, 44, 17, 4.4, ["#c8860e", "#e8a418", "#ffc52e"], "#8a5a3c");
    // 注がれる液
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      pts.push([m[0] - 6 * u + Math.sin(u * 9 - t * 4) * 0.5 * u, m[1] + (44 - m[1]) * u * u * 0.55 + (44 - m[1]) * u * 0.45]);
    }
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1.4, GOLD[2], "#b06c0c");
    path(pts, GOLD[3]);
    for (let i = 0; i < 4; i++) { const p = pts[Math.floor((f / 3 + i * 3) % 11)]; dot(p[0], p[1], "#ffffff"); }
    const end = pts[10];
    // 泡
    for (let i = 0; i < 7; i++) {
      const r = 1.6 + Math.sin(t * 3 + i * 2.1) * 0.7;
      ell(end[0] - 6 + i * 2, 43.5 + (i % 2), r, r * 0.8, ["#ffe070", "#fff6b8", "#ffffff"], 0);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 16) / 16, s = i % 2 ? 1 : -1;
      const x = end[0] + s * u * (6 + i), y = 42 - Math.sin(u * Math.PI) * (5 + i % 3 * 2);
      fx(x, y, i % 3 ? "#ffc52e" : "#fff6b8");
    }
    // 椀の手前
    poly([[7, 44], [9, 46.5], [15, 49], [27, 50.5], [39, 49], [45, 46.5], [47, 44], [45, 52], [39, 57], [33, 58], [32, 61], [22, 61], [21, 58], [15, 57], [9, 52]], CER.slice(0, 4), undefined, "h");
    path([[9, 45], [15, 48], [27, 50], [39, 48], [45, 45]], CER[4]);
    path([[12, 53], [18, 55], [27, 56], [36, 55], [42, 53]], "#2b5fb8");
    for (let x = 15; x < 42; x += 5) dot(x, 53, "#2b5fb8");
    // りんご
    ell(49, 52, 9, 8.5, ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"]);
    ell(55, 53, 6, 7.5, ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62"], 0);
    path([[52, 45], [52, 46], [51, 47]], "#6e0f1e");
    seg(52, 45, 54, 40, 0.8, "#6e3a1c");
    poly([[54, 42], [58, 38], [61, 39], [59, 43]], ["#2f6a2c", "#46923a", "#8cd24a"]);
    ell(46, 49, 2, 2.4, "#ffc4b4", 0);
    if (f % 16 < 6) star(46, 49, f % 16 < 3 ? 1 : 2, "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cider_bottle_glass_16bit;
},
function(){
const buttered_rum_16bit = (() => {
  // ホットバタードラム
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const RUM = ["#6e2c08", "#96440c", "#c06414", "#e48a20", "#ffb43c"];
    const GLASS = ["#7a96c4", "#a8c4e8", "#d4e6fa", "#ffffff"];
    // 取っ手
    paint(38, 29, 59, 55, (x, y) => {
      const nx = (x - 44) / 14, ny = (y - 42) / 12, ix = (x - 44) / 8, iy = (y - 42) / 7;
      if (x < 44 || nx * nx + ny * ny > 1 || ix * ix + iy * iy < 1) return null;
      return y < 36 ? GLASS[3] : y < 45 ? GLASS[2] : GLASS[1];
    });
    // 杯の本体
    paint(10, 27, 47, 61, (x, y) => {
      if (x < 11 || x > 46) return null;
      const b = 57 + 3.5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 28.5) / 17.5, 2)));
      if (y < 29 || y > b) return null;
      const u = (x - 11) / 35;
      if (y > b - 4) return GLASS[u < 0.3 ? 2 : u < 0.7 ? 1 : 0];
      if (x < 13 || x > 44) return GLASS[x < 13 ? 2 : 0];
      return RUM[u < 0.12 ? 3 : u < 0.28 ? 4 : u < 0.55 ? 3 : u < 0.8 ? 2 : 1];
    });
    for (let y = 36; y < 53; y++) { dot(16, y, "#ffe0a0"); if (y % 7 > 1) dot(19, y, "#ffc86a"); }
    for (let i = 0; i < 7; i++) dot(22 + (i * 7) % 20, 53 - ((f * 16 / N + i * 6) % 16), "#ffd27a");
    // 液面
    ell(28.5, 30, 17.5, 5.5, GLASS);
    ell(28.5, 30.5, 15.5, 4.2, ["#96440c", "#c06414", "#e48a20"], "#6e2c08");
    // 肉桂棒
    seg(38, 30, 50, 12, 2.4, ["#4a1e0c", "#7a3416", "#a85424", "#d07c3c"]);
    path([[38, 29], [49, 12]], "#4a1e0c");
    ell(50.5, 11.5, 2.4, 2.4, ["#7a3416", "#a85424", "#d07c3c"]);
    dot(50, 11, "#4a1e0c"); dot(51, 12, "#4a1e0c");
    // 溶けるバター
    const melt = (1 - Math.cos(t)) / 2;
    ell(25, 31, 6 + melt * 6, 2 + melt * 1.4, ["#ffc21f", "#ffd84a", "#ffee8c"], 0);
    const a = t, w = 6.5 - melt * 2, h = 6 - melt * 2.5;
    const cx = 25 + Math.round(Math.sin(t) * 2);
    const corner = i => [cx + Math.cos(a + i * Math.PI / 2) * w, 27.5 + melt * 2 + Math.sin(a + i * Math.PI / 2) * w * 0.4];
    const c = [0, 1, 2, 3].map(corner);
    for (let i = 0; i < 4; i++) {
      const p = c[i], q = c[(i + 1) % 4];
      if (p[1] + q[1] > 2 * (27.5 + melt * 2) - 0.01) {
        poly([p, q, [q[0], q[1] + h], [p[0], p[1] + h]], p[0] + q[0] > 2 * cx + 1 ? "#ffd44a" : "#e8a418", "#b06c0c");
      }
    }
    poly(c.map(p => [p[0], p[1]]), ["#ffe466", "#fff09a", "#fff9c8"], "#cf8d1e");
    // 湯気
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 16; i++) {
        const y = 22 - i;
        if ((i + 32 - Math.floor(f * 32 / N) - k * 5) % 16 > 9 || y < 4) continue;
        const x = 15 + k * 9 + Math.sin(i * 0.42 - t * 2 + k * 2) * 2.4;
        fx(x, y, "#ffffff"); fx(x + 1, y, "#c8cce4");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return buttered_rum_16bit;
},
function(){
const honey_lemonade_jar_16bit = (() => {
  // はちみつレモンの仕込み湯
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const MUG = ["#1f6a78", "#2e8e96", "#46b4b0", "#76d4c4", "#b8f0dc"];
    const WOOD = ["#6e3a1c", "#9c5a2a", "#c98440", "#eab264"];
    const sink = (1 - Math.cos(t)) / 2;
    // 取っ手
    paint(36, 33, 60, 58, (x, y) => {
      const nx = (x - 43) / 14, ny = (y - 45) / 11.5, ix = (x - 43) / 8, iy = (y - 45) / 6;
      if (x < 43 || nx * nx + ny * ny > 1 || ix * ix + iy * iy < 1) return null;
      return y < 40 ? MUG[3] : y < 49 ? MUG[2] : MUG[1];
    });
    // 本体
    poly([[8, 35], [47, 35], [47, 52], [44, 58], [36, 61], [19, 61], [11, 58], [8, 52]], MUG, undefined, "h");
    for (let x = 14; x < 45; x += 9) {
      ell(x, 49, 3, 3, ["#e8a418", "#ffd84a", "#fff09a"]);
      dot(x, 49, "#fff9c8"); dot(x, 47, "#cf8d1e"); dot(x, 51, "#cf8d1e"); dot(x - 2, 49, "#cf8d1e"); dot(x + 2, 49, "#cf8d1e");
    }
    ell(27.5, 35, 19.5, 7, MUG.slice(2));
    ell(27.5, 35.5, 17, 5.4, ["#d8900e", "#f2ae1a", "#ffc83c"], "#1f6a78");
    // 輪切りレモン
    const lemon = (x, y, ph) => {
      const by = y + Math.round(Math.sin(t * 2 + ph) * 0.8);
      ell(x, by, 8, 4, "#ffd21f", "#a8760c");
      ell(x, by, 6.4, 3, "#fff6c8", 0);
      ell(x, by, 5.2, 2.3, "#ffe466", 0);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.3;
        path([[x, by], [x + Math.cos(a) * 5.5, by + Math.sin(a) * 2.6]], "#fff6c8");
      }
      dot(x, by, "#ffffff");
    };
    lemon(19, 35, 0);
    lemon(36, 37, 2);
    // 蜜すくい
    const hx = 34 + sink * -2, hy = 17 + sink * 10;
    seg(hx + 2, hy - 2, hx + 21, hy - 11 + sink, 1.7, WOOD);
    const A = -0.45;
    const u = [Math.cos(A), Math.sin(A)];
    seg(hx - 5 * u[0], hy - 5 * u[1], hx + 3 * u[0], hy + 3 * u[0] * u[1], 5, WOOD);
    for (const k of [-4, -1, 2]) {
      const px = hx + k * u[0], py = hy + k * u[1];
      seg(px + u[1] * 4.5, py - u[0] * 4.5, px - u[1] * 4.5, py + u[0] * 4.5, 0.6, "#6e3a1c", 0);
    }
    // 金の糸
    const sx = hx - 3, sy = hy + 6;
    for (let y = Math.round(sy); y < 35; y++) {
      const x = sx + Math.round(Math.sin(y * 0.6 - t * 3) * 0.6);
      dot(x - 1, y, "#cf8d1e"); dot(x, y, "#ffcb3d"); dot(x + 1, y, "#ffe466");
      if ((y - f) % 6 === 0) dot(x, y, "#ffffff");
    }
    ell(sx, sy, 2.4, 2.6, ["#cf8d1e", "#ffcb3d", "#fff09a"], "#8a5412");
    ell(sx, 35, 3.5 + Math.sin(t * 3), 1.4, "#ffe466", "#cf8d1e");
    // 湯気(くるり)
    for (const [bx, ph] of [[13, 0], [23, 2.4]]) {
      for (let i = 0; i < 18; i++) {
        if ((i + 36 - Math.floor(f * 36 / N) + ph * 3 | 0) % 18 > 11) continue;
        const a = i * 0.45 - t * 2 + ph;
        const x = bx + Math.sin(a) * (1 + i * 0.16), y = 26 - i;
        fx(x, y, "#ffffff"); fx(x + 1, y, "#c8cce4");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return honey_lemonade_jar_16bit;
},
function(){
const lamp_alley_night_16bit = (() => {
  // ガス灯の石畳路地
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const WALL = ["#1a1c40", "#272a56", "#383c6e", "#4c5288"];
    poly([[6, 14], [9, 9], [14, 6], [54, 6], [59, 9], [62, 14], [62, 58], [58, 62], [10, 62], [6, 58]], (x, y) => y < 17 ? "#141c48" : y < 27 ? "#1e2c66" : "#2c4488");
    for (const [x, y, p] of [[27, 10, 0], [35, 14, 2], [41, 9, 4], [31, 20, 1], [44, 19, 3]]) dot(x, y, (f + p * 8) % 24 < 18 ? "#fff6d0" : "#8fa0e0");
    ell(38, 11, 3, 3, ["#e8d890", "#fff0b0", "#fffbe0"], 0); ell(40, 10, 2.4, 2.4, "#1e2c66", 0);
    // 奥の家
    poly([[25, 36], [25, 26], [31, 21], [37, 26], [37, 36]], "#232550", "#101230");
    box(29, 27, 3, 4, "#ffcb6a", "#101230");
    // 左右の建物
    poly([[6, 12], [17, 10], [25, 24], [25, 42], [6, 56]], WALL.slice(1, 3), "#101230");
    poly([[62, 14], [50, 11], [38, 25], [38, 40], [62, 56]], WALL.slice(0, 3), "#101230");
    path([[7, 12], [17, 10], [25, 24]], "#7078b0"); path([[61, 14], [50, 11], [38, 25]], "#5a609a");
    for (const [x, y] of [[9, 24], [8, 34], [20, 34]]) path([[x, y], [x + 4, y - 1]], WALL[0]);
    const win = (x, y, w, h, on) => {
      box(x, y, w, h, on ? "#ffc450" : "#2a3058", "#101230");
      if (on) { box(x, y, w, 1, "#fff09a", 0); }
      path([[x + w / 2, y], [x + w / 2, y + h]], "#8a4a14");
      path([[x, y + h / 2], [x + w, y + h / 2]], "#8a4a14");
      path([[x - 1, y + h + 1], [x + w + 1, y + h + 1]], "#6a70a4");
    };
    win(10, 18, 5, 7, true);
    win(12, 30, 5, 6, f % 48 < 30);
    win(54, 22, 4, 7, true);
    win(46, 24, 4, 5, false);
    win(52, 36, 5, 6, f % 48 > 10);
    // 石段
    poly([[25, 34], [38, 34], [62, 56], [58, 62], [10, 62], [6, 58], [6, 56], [25, 42]], "#3c4272", "#101230");
    const steps = [[36, 24, 38], [40, 21, 42], [45, 17, 47], [51, 12, 53], [57, 8, 58]];
    for (const [y, a, b] of steps) {
      path([[a, y], [b + (y - 36) * 0.3, y]], "#8c94c8");
      path([[a, y + 1], [b + (y - 36) * 0.3, y + 1]], "#1a1c40");
      for (let x = a + 2; x < b + (y - 36) * 0.3 - 1; x += 6) path([[x + (y % 3), y + 2], [x + (y % 3), y + 3]], "#272a56");
    }
    // 灯りの光
    const fl = [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0][f % 12];
    ell(45, 53, 11 - fl, 4, "#7a6a70", 0); ell(45, 53, 6 - fl, 2.2, "#b09468", 0);
    // ガス灯
    seg(48, 26, 48, 52, 1.2, ["#0c0c1c", "#232038", "#4a466a"]);
    box(45, 51, 6, 3, ["#181430", "#2c2a48", "#4a466a"]);
    for (let y = 12; y < 28; y++) for (let x = 40; x < 57; x++) {
      const d = Math.hypot(x - 48, y - 20);
      if (d < 9 - fl && d > 5 && (x + y) % 2 === 0) dot(x, y, d < 7 ? "#c89848" : "#7a6a70");
    }
    poly([[44, 17], [52, 17], [51, 26], [45, 26]], fl ? ["#e89a20", "#ffc040", "#ffe070"] : ["#ffb428", "#ffdc50", "#fff6b0"]);
    path([[48, 18], [48, 25]], "#8a4a14");
    ell(48, 22, 1.6, 2.4, "#ffffff", 0);
    poly([[42, 17], [48, 12], [54, 17]], ["#181430", "#2c2a48", "#5a567c"]);
    dot(48, 11, "#ffcb3d"); box(45, 26, 6, 1, "#181430", 0);
    // 黒猫の影
    const cx = 2 + f * 1.25;
    if (f > 3 && f < 46) {
      const cy = 50, c = "#07060f", gait = Math.floor(f / 3) % 2;
      const put = (x, y) => { x = Math.round(x); if (x > 6 && x < 61) dot(x, y, c); };
      for (let y = -3; y <= 2; y++) for (let x = -6; x <= 5; x++) if ((x * x) / 36 + (y * y) / 9 <= 1) put(cx + x, cy + y);
      for (let y = -3; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) put(cx + 7 + x, cy - 3 + y);
      put(cx + 5, cy - 7); put(cx + 5, cy - 6); put(cx + 9, cy - 7); put(cx + 9, cy - 6);
      for (const [i, x] of [-4, -2, 2, 4].entries()) { const s = (i + gait) % 2; put(cx + x, cy + 3); put(cx + x + (s ? 1 : 0), cy + 4); put(cx + x + (s ? 1 : 0), cy + 5); }
      for (const [x, y] of [[-7, -1], [-8, -2], [-9, -3], [-9, -4], [-9, -5], [-8, -6]]) { put(cx + x, cy + y); put(cx + x + 1, cy + y); }
      if (cx + 9 < 61 && cx + 6 > 6) { dot(cx + 6, cy - 3, "#c8ff5a"); dot(cx + 9, cy - 3, "#c8ff5a"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return lamp_alley_night_16bit;
},
function(){
const lava_forge_cavern_16bit = (() => {
  // 溶岩の大鍛冶洞
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const ROCK = ["#1e1018", "#341c24", "#4e2a2c", "#6e3c34", "#8e5440"];
    const LAVA = ["#a81c08", "#e03c08", "#ff7010", "#ffb020", "#ffe860"];
    const IRON = ["#22222e", "#3c3e52", "#5c6078", "#8a90a8", "#c4cadc"];
    // 洞窟
    poly([[6, 18], [10, 9], [19, 6], [34, 5], [50, 6], [59, 11], [62, 22], [62, 56], [57, 62], [11, 62], [6, 56]], ROCK.slice(1, 4));
    poly([[10, 22], [15, 13], [26, 10], [44, 10], [55, 16], [58, 28], [58, 50], [10, 50]], (x, y) => y > 40 ? "#7a2c18" : y > 30 ? "#551c18" : y > 20 ? "#3a1418" : "#2a0e16", "#1e1018");
    for (const [a, b, c] of [[14, 9, 8], [23, 7, 6], [47, 8, 9], [55, 13, 6]]) poly([[a - 3, b], [a + 3, b], [a, b + c]], ROCK.slice(2, 5), "#1e1018");
    // 鎖
    for (let y = 9; y < 23; y += 4) { box(18, y, 2, 3, "#8a90a8", "#22222e"); dot(19, y + 3, "#5c6078"); }
    ell(19, 26, 3, 3, IRON.slice(1), "#22222e"); ell(19, 26, 1.2, 1.2, "#3a1418", 0);
    // 溶岩の川
    paint(8, 46, 60, 60, (x, y) => {
      const topY = 49 + Math.sin(x * 0.35 + t) * 1.2;
      if (y < topY || y > 59 - (x < 12 || x > 56 ? 2 : 0)) return null;
      if (y < topY + 1) return LAVA[4];
      const v = Math.sin(x * 0.42 - t * 2 + y * 0.6) + Math.sin(x * 0.17 + t - y * 0.9);
      return LAVA[v > 1.1 ? 3 : v > 0.1 ? 2 : v > -1 ? 1 : 0];
    }, "#1e1018");
    poly([[6, 46], [13, 49], [15, 56], [10, 62], [6, 56]], ROCK.slice(1, 4));
    poly([[62, 45], [55, 50], [52, 58], [57, 62], [62, 56]], ROCK.slice(0, 3));
    // 泡
    for (const [bx, p] of [[18, 0], [48, 17], [27, 33]]) {
      const u = (f + p) % 24;
      if (u < 14) ell(bx, 55, 1 + u / 5, 0.8 + u / 8, ["#ff7010", "#ffb020", "#ffe860"], "#a81c08");
      else if (u < 19) for (const s of [-1, 0, 1]) fx(bx + s * (u - 12), 53 - (u - 13) - (s === 0 ? 2 : 0), "#ffe860");
    }
    // 台座の岩と金床
    poly([[21, 53], [25, 46], [45, 46], [49, 53], [45, 58], [25, 58]], ROCK.slice(1, 5));
    poly([[29, 41], [41, 41], [39, 44], [45, 47], [25, 47], [31, 44]], IRON.slice(0, 4), undefined, "h");
    poly([[14, 33], [22, 32], [47, 32], [47, 38], [41, 42], [28, 42], [24, 38], [18, 36]], IRON.slice(1, 4), undefined, "v");
    path([[15, 33], [46, 33]], IRON[4]);
    path([[25, 46], [45, 46]], "#ff7010");
    // 赤熱の鉄
    const u = f % 24;
    box(27, 30, 13, 2, u >= 10 && u < 16 ? "#ffe860" : "#ff7010", "#a81c08");
    path([[29, 30], [37, 30]], "#fff6b0");
    // 槌
    const ang = u < 8 ? 0.75 + u * 0.04 : u < 10 ? [0.6, 0.0][u - 8] : u < 14 ? 0.0 + (u - 10) * 0.03 : 0.1 + (u - 14) * 0.065;
    const px = 52, py = 30;
    const hx = px - Math.cos(ang) * 18, hy = py - 3 - Math.sin(ang) * 18;
    seg(px, py - 1, hx, hy, 1.3, ["#6e3a1c", "#9c5a2a", "#c98440"]);
    poly(rot([[hx - 4, hy - 6], [hx + 4, hy - 6], [hx + 4, hy + 4], [hx - 4, hy + 4]], hx, hy, ang), IRON.slice(1), undefined, "h");
    // 火花
    if (u >= 10 && u < 18) {
      const d = u - 9;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.06 + i * 0.11);
        const r = d * (2 + i % 3 * 0.6);
        const x = 33 + Math.cos(a) * r, y = 29 + Math.sin(a) * r + d * d * 0.18;
        fx(x, y, d < 4 ? "#ffffff" : "#ffe860"); fx(x - Math.cos(a), y - Math.sin(a), "#ffb020");
      }
      if (d < 3) star(33, 28, 4, "#ffe860");
    }
    for (let i = 0; i < 6; i++) {
      const y = 46 - ((f + i * 8) % 24) * 1.1;
      fx(11 + i * 9 + Math.sin(t * 2 + i) * 2, y, i % 2 ? "#ffb020" : "#ff7010");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return lava_forge_cavern_16bit;
},
function(){
const world_tree_hamlet_16bit = (() => {
  // 大樹の根元の村
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const g = new Array(S * S).fill("");
  const top = [];
  const K = "#251728";
  const rgb = {};
  const mask = new Uint8Array(S * S);

  // ramp は暗→明の配列、文字列はベタ塗り、関数は (x, y) で色を返す
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  // o: 0=縁取りなし, 省略=濃い縁取り, 文字列=その色で縁取り
  function paint(x0, y0, x1, y1, fn, o) {
    const px = [], col = [];
    mask.fill(0);
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(S - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(S - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        px.push(y * S + x); col.push(c); mask[y * S + x] = 1;
      }
    }
    if (o !== 0) {
      const line = o || K;
      for (const i of px) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (!mask[j] && g[j]) g[j] = line;
      }
    }
    for (let k = 0; k < px.length; k++) g[px[k]] = col[k];
  }
  function ell(cx, cy, rx, ry, c, o) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return pick(c, (v + 0.35) / 1.3, x, y);
    }, o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい
  function poly(p, c, o, mode) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    paint(a, b, e, f, (x, y) => {
      let inside = false;
      const tx = x + 0.01, ty = y + 0.02;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      const u = (x - a) / (e - a || 1), w = (y - b) / (f - b || 1);
      let v = 0.95 - u * 0.45 - w * 0.45;
      if (mode === "h") v = u < 0.12 ? 0.55 : u < 0.36 ? 0.95 : u < 0.62 ? 0.62 : u < 0.83 ? 0.38 : 0.1;
      if (mode === "v") v = 0.98 - w * 0.9;
      return pick(c, v, x, y);
    }, o);
  }
  function box(x, y, w, h, c, o, mode) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode);
  }
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - x, ey = y0 + dy * t - y, r = r0 + (rb - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return pick(c, 0.6 + (ex + ey) / (r * 2.4 || 1), x, y);
    }, o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function path(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = p[k - 1], b = p[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
    }
  }
  // 縁取りの後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
    fx(x, y, "#ffffff");
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) {
        const n = parseInt(c.slice(1), 16);
        p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) set(i, g[i]);
        else if ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S])) set(i, K);
      }
    }
    for (const q of top) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const BARK = ["#3a2016", "#5c3420", "#7e4c2c", "#a2683a", "#c48c50"];
    const LEAF = ["#143c30", "#1f5c38", "#34823c", "#5cac44", "#9cd456"];
    ell(34, 55, 25, 5.5, ["#2c5432", "#41753a", "#609c42", "#88bc4e"]);
    // 幹と根
    poly([[24, 20], [44, 20], [43, 34], [47, 44], [58, 56], [48, 55], [44, 58], [39, 49], [34, 59], [29, 50], [24, 57], [20, 54], [10, 56], [21, 43], [25, 34]], BARK, undefined, "h");
    path([[29, 24], [30, 36], [26, 48], [22, 54]], BARK[0]);
    path([[39, 24], [37, 36], [42, 48], [47, 53]], BARK[0]);
    path([[34, 30], [33, 42], [34, 54]], BARK[1]);
    path([[31, 24], [32, 34], [29, 46]], BARK[4]);
    // 幹の扉
    ell(34, 44, 4, 4.5, "#ffcb50", BARK[0]);
    box(30, 44, 8, 5, "#ffcb50", 0);
    path([[30, 49], [30, 43], [32, 40], [36, 40], [38, 43], [38, 49]], BARK[0]);
    path([[34, 41], [34, 49]], "#a8660c");
    // 葉
    const br = Math.round(Math.sin(t));
    const clumps = [[15, 22, 9, 7], [53, 22, 9, 7], [21, 16, 11, 8], [47, 16, 11, 8], [34, 14, 13, 8], [27, 22, 9, 6], [42, 22, 9, 6]];
    for (let i = 0; i < clumps.length; i++) {
      const c = clumps[i], dx = i % 2 ? br : -br;
      ell(c[0] + dx * (i < 4 ? 1 : 0), c[1], c[2], c[3], LEAF, "#143c30");
      for (let k = 0; k < 7; k++) {
        const x = c[0] + ((k * 7 + i * 3) % (c[2] * 2 - 5)) - c[2] + 3, y = c[1] + ((k * 5 + i) % (c[3] * 2 - 6)) - c[3] + 3;
        dot(x, y, k % 3 === 0 ? LEAF[4] : LEAF[1]); dot(x + 1, y, k % 3 === 0 ? LEAF[3] : LEAF[1]);
      }
    }
    // 木漏れ日
    for (const [x, y, p] of [[20, 12, 0], [44, 9, 12], [52, 24, 24], [31, 18, 36]]) {
      const u = (f + p) % 48;
      if (u < 18) star(x, y, u < 5 || u > 13 ? 1 : 2, "#fff6a0");
    }
    // 小さな家
    const house = (x, y, w, roof, ph) => {
      box(x, y, w, 9, ["#b08a5c", "#d8b078", "#f2d29c"], undefined, "h");
      poly([[x - 3, y + 1], [x + w / 2, y - 7], [x + w + 3, y + 1]], roof);
      const lit = (f + ph) % 24 < 18;
      ell(x + w / 2, y + 4, 2.8, 2.8, lit ? "#ffe060" : "#f0a830", "#5c3420");
      dot(x + w / 2, y + 4, "#a8660c"); dot(x + w / 2 - 1, y + 4, "#a8660c"); dot(x + w / 2 + 1, y + 4, "#a8660c");
      dot(x + w / 2, y + 3, "#a8660c"); dot(x + w / 2, y + 5, "#a8660c");
    };
    house(10, 45, 11, ["#8e241c", "#c2382a", "#ee6040"], 0);
    house(47, 45, 11, ["#1f4a86", "#2b6fc0", "#54a0e8"], 9);
    house(22, 51, 8, ["#8a5412", "#cf8d1e", "#ffcb3d"], 17);
    path([[34, 50], [36, 53], [35, 56], [39, 59]], "#e8d0a0");
    path([[33, 50], [35, 53], [34, 56], [38, 59]], "#c8a870");
    // 蛍
    for (let i = 0; i < 9; i++) {
      const bx = [11, 18, 27, 41, 52, 57, 45, 14, 55][i], by = [38, 33, 38, 34, 32, 40, 52, 50, 56][i];
      const x = bx + Math.sin(t + i * 2.3) * 3, y = by + Math.cos(t * 2 + i) * 2;
      if ((f + i * 5) % 16 < 11) { fx(x, y, "#f4ff8c"); if ((f + i * 5) % 16 < 6) { fx(x + 1, y, "#b8e040"); fx(x - 1, y, "#b8e040"); fx(x, y - 1, "#b8e040"); fx(x, y + 1, "#b8e040"); } }
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return world_tree_hamlet_16bit;
}
]);
