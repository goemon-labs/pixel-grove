window.pixelBatch("4121-16bit",[
function(){
const kabuki_actor_16bit = (() => {
  const S = 71, OX = 2, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const HR = ["#6a0818", "#9e1220", "#d02428", "#f04434", "#ff7a50"];
    const PU = ["#24103c", "#3e1c64", "#5e2c90", "#8446b8"];
    const GD = ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"];
    const sw = Math.sin(t), cw = Math.cos(t);
    const tx = Math.round(2 * sw), tyy = Math.round(cw);
    const hx = 34 + tx, hy = 21 + tyy;
    // 弧を描く毛
    const end = [34 + 24 * Math.sin(t + 1.9), 30 - 21 * Math.cos(t + 1.9)];
    const hair = bez([hx, hy - 4], [34 + 30 * Math.sin(t + 1), 26 - 24 * Math.cos(t + 1)], end, 14);
    part(() => {
      path(hair, 8, 3.2, HR);
      clip(() => { path(hair.slice(2, 13).map(p => [p[0] - 2, p[1] - 1]), 0.6, 0.6, "#ff7a50"); path(hair.slice(4).map(p => [p[0] + 2, p[1] + 2]), 0.6, 0.6, "#6a0818"); });
    });
    for (const d of [-1, 1]) {
      part(() => {
        poly([[34 + d * 6, 33], [34 + d * 17, 32], [34 + d * 29, 39], [34 + d * 28, 53], [34 + d * 18, 51], [34 + d * 10, 45]], PU);
        clip(() => {
          ell(34 + d * 22, 42, 4.5, 4.5, GD); ell(34 + d * 22, 42, 2, 2, "#d02428");
          line(34 + d * 28, 50, 34 + d * 18, 48, "#ffcb3d"); line(34 + d * 28, 51, 34 + d * 18, 49, "#cf8d1e");
        });
      });
    }
    part(() => {
      poly([[25, 31], [43, 31], [47, 45], [52, 62], [16, 62], [21, 45]], ["#0c3a34", "#145c4c", "#1e8464", "#38ac7c"]);
      clip(() => {
        for (const p of [[23, 52], [44, 53], [31, 58], [39, 60], [19, 60], [49, 60]]) { ell(p[0], p[1], 2.6, 2.6, GD); put(p[0], p[1], "#d02428"); }
        poly([[29, 45], [39, 45], [42, 63], [26, 63]], ["#a3162a", "#d02432", "#ec3d3c"]);
        line(29, 45, 26, 62, "#ffcb3d"); line(39, 45, 42, 62, "#ffcb3d");
      });
    });
    part(() => { rect(23, 42, 22, 5, "#cf8d1e"); rect(23, 42, 22, 2, "#ffcb3d"); for (let x = 25; x < 45; x += 4) put(x, 45, "#fff09a"); });
    part(() => { poly([[27, 31], [34, 41], [31, 42], [24, 33]], WH); poly([[41, 31], [34, 41], [37, 42], [44, 33]], WH); });
    // 見得の手
    part(() => { seg(20, 40, 13, 38, 3, 2.8, ["#c8b8c8", "#f4ece8", "#ffffff"]); ell(11, 35, 3.6, 4, ["#c8b8c8", "#f4ece8", "#ffffff"]); for (let k = 0; k < 3; k++) rect(8 + k * 2, 28 + k % 2, 1, 4, "#f4ece8"); });
    for (const d of [-1, 1]) part(() => path(bez([hx + d * 7, hy - 6], [hx + d * 16, hy + 4], [hx + d * 13 + sw * 2, hy + 17], 8), 4.5, 2, HR));
    part(() => ell(hx, hy, 9.5, 11, ["#d8ccd8", "#f4eef2", "#ffffff", "#ffffff"]));
    part(() => { ell(hx, hy - 8.5, 11, 5, HR); ell(hx - 6, hy - 6, 4, 4, HR); ell(hx + 6, hy - 6, 4, 4, HR); });
    part(() => { rect(hx - 7, hy - 9, 15, 2, "#ffcb3d"); ell(hx, hy - 10, 2.5, 2.5, GD); });
    for (const d of [-1, 1]) {
      line(hx + d * 2, hy - 2, hx + d * 6, hy - 5, K); line(hx + d * 2, hy - 1, hx + d * 6, hy - 4, K);
      rect(hx + d * 4 - 1, hy, 3, 2, "#ffffff"); put(hx + d * (f % 24 > 16 ? 3 : 4), hy, K); put(hx + d * (f % 24 > 16 ? 3 : 4), hy + 1, K);
      line(hx + d * 2, hy + 2, hx + d * 7, hy - 1, "#d02428");
      line(hx + d * 7, hy - 1, hx + d * 8, hy - 5, "#d02428");
      line(hx + d * 3, hy + 3, hx + d * 8, hy + 2, "#d02428");
      line(hx + d * 2, hy + 4, hx + d * 4, hy + 8, "#d02428");
    }
    put(hx, hy + 3, "#d8ccd8"); line(hx - 2, hy + 7, hx + 2, hy + 7, "#a3162a"); put(hx - 3, hy + 8, "#a3162a"); put(hx + 3, hy + 8, "#a3162a");
    if (f % 24 > 16) { sparkle(55, 58, 3); sparkle(10, 18, 3); }
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return kabuki_actor_16bit;
},
function(){
const flamenco_dancer_16bit = (() => {
  const S = 71, OX = 3, OY = 4, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const DR = ["#5c0a1c", "#8e1024", "#c41c2e", "#ea3238", "#ff6a5a"];
    const HK = ["#140c1c", "#241830", "#3a2a4a", "#564068"];
    const turn = Math.sin(t), lean = Math.round(2 * turn);
    const hemY = 56;
    const layer = (top, bottom, w, ph, c) => part(() => {
      const pts = [[34 + lean * 0.5 - 5, top], [34 + lean * 0.5 + 5, top]];
      for (let i = 0; i <= 16; i++) {
        const u = 1 - i / 8;
        const x = 34 + u * (w + 2 * Math.sin(t + ph)) - lean;
        const y = bottom + 3.2 * Math.sin(i * 1.25 - t * 3 + ph) - Math.max(0, u * turn) * 6 - Math.max(0, -u * turn) * 6;
        pts.push([x, y]);
      }
      poly(pts, c);
      clip(() => {
        for (let i = 2; i < pts.length; i++) {
          put(pts[i][0], pts[i][1] - 1, "#ffa090");
          if (i % 2) line(34 + lean * 0.5, top + 2, pts[i][0], pts[i][1] - 4, "#8e1024");
          if (i < pts.length - 1) line(pts[i][0], pts[i][1] - 1, pts[i + 1][0], pts[i + 1][1] - 1, "#ffa090");
        }
      });
    });
    const hx = 34 + lean;
    part(() => path(bez([hx - 4, 16], [hx - 14, 20], [hx - 12 - turn * 3, 32], 8), 4, 2.5, HK));
    layer(36, hemY, 27, 0, DR);
    layer(36, hemY - 8, 21, 2.1, DR);
    layer(36, hemY - 16, 14, 4.2, DR);
    const sx = 34 + lean * 0.5;
    part(() => { path(bez([sx - 5, 28], [sx - 17, 32], [sx - 9 + turn * 2, 38], 8), 2.6, 1.8, SK); ell(sx - 8 + turn * 2, 38.5, 2.3, 2, SK); });
    part(() => { poly([[sx - 7, 26], [sx + 7, 26], [sx + 4, 38], [sx - 4, 38]], DR); clip(() => line(sx - 6, 27, sx, 31, "#ff6a5a")); line(sx, 31, sx + 5, 27, "#ff6a5a"); });
    part(() => { rect(hx - 2, 22, 4, 5, "#eaa07a"); });
    part(() => ell(hx, 17, 8, 8.5, SK));
    part(() => {
      ell(hx, 11, 9, 4.6, HK);
      ell(hx - 7, 15, 2.8, 6, HK);
      ell(hx + 7.5, 13, 2, 4, HK);
      ell(hx - 8, 9, 4.5, 4.5, HK);
    });
    part(() => { for (let i = 0; i < 5; i++) { const q = i * TAU / 5; ell(hx + 6 + Math.cos(q) * 3, 10 + Math.sin(q) * 3, 2.6, 2.6, RD); } ell(hx + 6, 10, 1.6, 1.6, YE); }, "#6e0f1e");
    if (f % 24 > 18) { line(hx - 4, 18, hx - 2, 19, K); line(hx + 2, 19, hx + 4, 18, K); }
    else { for (const d of [-3, 3]) { rect(hx + d - 1, 17, 2, 3, K); put(hx + d - 1, 17, "#ffffff"); line(hx + d - 2, 16, hx + d + 1, 16, K); } }
    put(hx - 5, 21, "#ff8a80"); put(hx + 5, 21, "#ff8a80");
    line(hx - 1, 22, hx + 1, 22, "#c41c2e");
    put(hx + 8, 20, "#ffcb3d"); put(hx + 8, 21, "#cf8d1e");
    // 高く上げた腕
    const ax = sx + 17 + turn * 2;
    part(() => { path(bez([sx + 5, 28], [sx + 19, 25], [ax, 9 - turn], 10), 2.8, 1.8, SK); ell(ax - 0.5, 7 - turn, 2.5, 2.8, SK); put(ax - 3, 5 - turn, "#fcc59b"); put(ax - 3, 4 - turn, "#fcc59b"); });
    line(sx - 6, 26, sx + 6, 26, "#ff6a5a");
    sparkle(11, 14, Math.round(3 * Math.sin(t * 2) - 0.6));
    sparkle(59, 31, Math.round(3 * Math.sin(t * 2 + 2.4) - 0.6));
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return flamenco_dancer_16bit;
},
function(){
const cheerleader_16bit = (() => {
  const S = 76, OX = 4, OY = 6, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const HA = ["#7a3814", "#a85a1c", "#d08428", "#f0b040", "#ffd870"];
    const PG = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
    const jump = Math.abs(Math.sin(t * 2)), y0 = Math.round(-4 * jump);
    const up = (1 + Math.sin(t * 2)) / 2;
    const hx = 34;
    const sh = Math.sin(t * 4) * 2;
    part(() => path(bez([hx + 3, 14 + y0], [hx + 18, 8 + y0], [hx + 15 + sh * 0.5, 30 + y0 - sh], 12), 4.5, 2, HA));
    for (const d of [-1, 1]) {
      const kick = jump * 3;
      part(() => {
        path([[34 + d * 4, 45 + y0], [34 + d * (6 + kick * 0.5), 52 + y0], [34 + d * (7 + kick), 58 + y0]], 2.9, 2.2, SK);
        ell(34 + d * (8 + kick), 60.5 + y0, 4.2, 2.8, WH);
        clip(() => rect(34 + d * (8 + kick) - 4, 55 + y0, 9, 4, "#ffffff"));
        line(34 + d * (7 + kick) - 2, 55 + y0, 34 + d * (7 + kick) + 2, 55 + y0, "#3d72c8");
      });
    }
    part(() => {
      poly([[27, 38 + y0], [41, 38 + y0], [49, 49 + y0], [19, 49 + y0]], BL);
      clip(() => {
        for (const d of [-1, 0, 1]) poly([[34 + d * 4, 39 + y0], [34 + d * 10 - 2, 50 + y0], [34 + d * 10 + 2, 50 + y0]], ["#c8d0e2", "#ffffff"]);
        line(19, 48 + y0, 49, 48 + y0, "#ffffff");
      });
    });
    part(() => {
      poly([[26, 27 + y0], [42, 27 + y0], [40, 39 + y0], [28, 39 + y0]], BL);
      clip(() => { line(28, 30 + y0, 34, 35 + y0, "#ffffff"); line(34, 35 + y0, 40, 30 + y0, "#ffffff"); line(28, 31 + y0, 34, 36 + y0, "#ffffff"); line(34, 36 + y0, 40, 31 + y0, "#ffffff"); rect(27, 38 + y0, 15, 2, "#ffffff"); });
    });
    const pom = (x, y, ph) => part(() => {
      for (let i = 0; i < 13; i++) {
        const q = i * TAU / 13 + 0.2 * Math.sin(t * 4 + ph);
        seg(x, y, x + Math.cos(q) * (9 + (i % 2)), y + Math.sin(q) * (9 + (i % 2)), 2.4, 0.8, PG);
      }
      ell(x, y, 6.5, 6.5, PG);
      clip(() => {
        for (let i = 0; i < 9; i++) { const q = i * 0.7 + ph, x2 = x + Math.cos(q) * (2 + i % 4), y2 = y + Math.sin(q) * (2 + i % 3); line(x2, y2, x2 + Math.cos(q) * 2, y2 + Math.sin(q) * 2, i % 2 ? "#fff6b0" : "#d8971c"); }
      });
    }, "#8a5412");
    const arm = (d, u) => {
      const px = 34 + d * (22 - 2 * u), py = 43 - 29 * u + y0;
      part(() => path([[34 + d * 8, 29 + y0], [34 + d * (16 + 2 * (1 - u)), 34 - 10 * u + y0], [px, py]], 2.7, 2, SK));
      pom(px, py, d);
      part(() => ell(34 + d * 8, 30 + y0, 3, 2.6, ["#c8d0e2", "#ffffff"]));
    };
    arm(-1, up);
    arm(1, 1 - up);
    part(() => ell(hx, 20 + y0, 10.5, 10.5, SK));
    part(() => {
      ell(hx, 14 + y0, 11.5, 6.5, HA);
      ell(hx - 9, 19 + y0, 3, 7, HA);
      ell(hx + 9, 19 + y0, 3, 6, HA);
      poly([[hx - 9, 14 + y0], [hx - 1, 15 + y0], [hx - 8, 20 + y0]], HA);
    });
    part(() => { ell(hx + 4, 9 + y0, 3.5, 2.5, BL); ell(hx + 10, 9 + y0, 3, 2.5, BL); ell(hx + 7, 9.5 + y0, 1.5, 1.8, "#ffffff"); });
    for (const d of [-4, 4]) { rect(hx + d - 1, 20 + y0, 2, 4, K); put(hx + d - 1, 20 + y0, "#ffffff"); put(hx + d - 1, 24 + y0, "#3d72c8"); }
    rect(hx - 8, 25 + y0, 2, 1, "#ff8a80"); rect(hx + 7, 25 + y0, 2, 1, "#ff8a80");
    line(hx - 2, 26 + y0, hx + 2, 26 + y0, "#a3162a"); line(hx - 1, 27 + y0, hx + 1, 27 + y0, "#ff6a58");
    sparkle(8, 57, Math.round(3 * Math.sin(t * 4) - 0.6));
    sparkle(60, 58, Math.round(3 * Math.sin(t * 4 + 3) - 0.6));
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cheerleader_16bit;
},
function(){
const hikyaku_runner_16bit = (() => {
  const S = 72, OX = 4, OY = 2, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const NV = ["#121a3e", "#1e2c60", "#2e4488", "#4664b0"];
    const PH = t * 3 + 1.25;
    const bob = Math.round(-Math.abs(Math.cos(PH)) * 2);
    const leg = (ph, c) => {
      const s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
      const fx2 = 34 + s * 15, fy = 59 - lift * 9;
      const kx = 34 + s * 8 + 3 + lift * 2, ky = 49 - lift * 3 + bob * 0.5;
      part(() => {
        path([[33, 42 + bob], [kx, ky], [fx2, fy]], 3.8, 2.4, c);
        seg(fx2, fy, fx2 + 4, fy + 1, 2.2, 1.8, c);
        line(fx2 - 2, fy + 3, fx2 + 6, fy + 3, "#d99a52");
        line(fx2, fy - 2, fx2 + 2, fy + 1, "#ffffff");
      });
    };
    leg(PH + Math.PI, ["#8a4a34", "#b06a4a", "#d08a64"]);
    const by = 22 + bob;
    part(() => path([[34, by + 10], [26 - Math.sin(PH) * 4, by + 16], [20 - Math.sin(PH) * 6, by + 13]], 3, 2.2, NV));
    leg(PH, SK);
    part(() => {
      poly([[30, by + 5], [43, by + 4], [42, by + 17], [40, by + 24], [27, by + 25], [22, by + 27], [27, by + 14]], NV);
      clip(() => { line(29, by + 18, 42, by + 17, "#e8edf7"); line(29, by + 19, 42, by + 18, "#e8edf7"); line(40, by + 5, 36, by + 16, "#e8edf7"); for (let x = 23; x < 40; x += 4) rect(x, by + 22, 2, 2, "#e8edf7"); });
    });
    // 担ぎ棒と文箱
    const boxY = by + Math.round(Math.sin(PH * 2) * 1.2);
    part(() => seg(7, boxY - 2, 60, by + 13, 1.5, 1.5, BR));
    part(() => {
      poly([[4, boxY - 13], [21, boxY - 11], [20, boxY + 1], [3, boxY - 1]], ["#1c1014", "#3a1c24", "#5a2c34", "#7a3c40"]);
      clip(() => { line(3, boxY - 10, 21, boxY - 8, "#ffcb3d"); line(3, boxY - 4, 20, boxY - 2, "#ffcb3d"); line(12, boxY - 13, 11, boxY, "#d02432"); line(13, boxY - 13, 12, boxY, "#d02432"); });
    });
    part(() => ell(12, boxY - 7, 2.5, 2.5, RD));
    part(() => { path([[38, by + 8], [46, by + 14], [50, by + 11]], 3, 2.4, NV); ell(51, by + 11, 3, 2.8, SK); });
    const hx = 41, hy = by - 3;
    part(() => ell(hx, hy, 8.5, 8.5, SK));
    part(() => { ell(hx - 2, hy - 5, 8.5, 5, DK); ell(hx - 6, hy - 1, 3.5, 6, DK); });
    part(() => ell(hx - 1, hy - 10, 3, 2.8, DK));
    part(() => {
      poly([[hx - 9, hy - 5], [hx + 9, hy - 6], [hx + 9, hy - 2], [hx - 9, hy - 1]], WH);
    });
    part(() => { const w = Math.sin(PH * 2) * 2; path([[hx - 9, hy - 3], [hx - 15, hy - 3 + w], [hx - 18, hy - 1 - w]], 1.6, 1.2, WH); path([[hx - 9, hy - 2], [hx - 14, hy + 2 - w]], 1.4, 1, WH); });
    rect(hx + 3, hy, 2, 3, K); put(hx + 3, hy, "#ffffff"); line(hx + 2, hy - 1, hx + 6, hy, K);
    put(hx + 9, hy + 2, "#eaa07a"); line(hx + 4, hy + 5, hx + 6, hy + 5, "#a3162a");
    rect(hx, hy + 3, 2, 1, "#ff8a80");
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 5) % 16) / 16;
      const x = 24 - q * 16, y = 59 - q * 6 - i;
      const r = 2 + q * 2.5;
      if (q < 0.8) part(() => { ell(x, y, r, r * 0.8, ["#b89870", "#d8bc94", "#f0dcb8"]); }, "#8a6a48");
      fx(x - 3, y - 5, "#c4ac88");
    }
    for (let i = 0; i < 3; i++) {
      const x = 12 - (f * 2 + i * 7) % 9, y = 33 + i * 6;
      for (let k = 0; k < 5; k++) fx(x + k, y, "#8fa8d4");
    }
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hikyaku_runner_16bit;
},
function(){
const nekomata_16bit = (() => {
  const S = 75, OX = 3, OY = 6, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const NK = ["#160c24", "#2a1842", "#412660", "#5c3a82", "#7e58a8"];
    const FL = ["#1c48c8", "#2a86ff", "#5cc4ff", "#c8f4ff"];
    const bob = Math.round(Math.sin(t * 2));
    const tail = (d, ph) => {
      const a = Math.sin(t * 2 + ph) * 5, b = Math.cos(t * 2 + ph) * 4;
      const p = bez([34 + d * 5, 52], [34 + d * 28, 56 + b * 0.5], [34 + d * 21 + a * 0.6, 39], 10)
        .concat(bez([34 + d * 21 + a * 0.6, 39], [34 + d * 16 + a, 28 + b], [34 + d * 24 + a * 0.6, 23 + b], 8));
      part(() => path(p, 4.2, 2.6, NK));
      const e = p[p.length - 1];
      part(() => ell(e[0], e[1], 2.6, 2.8, ["#2a86ff", "#5cc4ff", "#c8f4ff"]));
    };
    tail(-1, 0);
    tail(1, 2.4);
    for (const d of [-1, 1]) part(() => { seg(34 + d * 6, 48, 34 + d * 8, 58, 5.5, 3.8, NK); ell(34 + d * 9, 60, 5.5, 3, NK); line(34 + d * 9 - 1, 61, 34 + d * 9 - 1, 62, K); line(34 + d * 9 + 2, 61, 34 + d * 9 + 2, 62, K); });
    part(() => ell(34, 44 + bob * 0.5, 11, 13, NK));
    part(() => ell(34, 46 + bob * 0.5, 6, 8.5, ["#8a6cb0", "#b498d4", "#d8c4ee"]), "#412660");
    const paw = Math.round(Math.sin(t * 2) * 2);
    for (const d of [-1, 1]) part(() => { path([[34 + d * 9, 39 + bob], [34 + d * 14, 43], [34 + d * 10, 46 + d * paw]], 3.2, 2.8, NK); ell(34 + d * 10, 46.5 + d * paw, 3.4, 3, ["#8a6cb0", "#c4aadc", "#ece0fa"]); });
    const hy = 26 + bob;
    for (const d of [-1, 1]) {
      part(() => poly([[34 + d * 5, hy - 9], [34 + d * 16, hy - 17], [34 + d * 15, hy - 1]], NK));
      part(() => poly([[34 + d * 8, hy - 9], [34 + d * 14, hy - 14], [34 + d * 13, hy - 5]], ["#a0406c", "#e06c94"]));
    }
    part(() => { ell(34, hy, 14.5, 12, NK); ell(23, hy + 5, 5, 4, NK); ell(45, hy + 5, 5, 4, NK); });
    // 手拭い
    part(() => {
      poly([[20, hy - 2], [22, hy - 9], [28, hy - 13], [34, hy - 14], [40, hy - 13], [46, hy - 9], [48, hy - 2], [42, hy - 6], [34, hy - 7], [26, hy - 6]], WH);
      clip(() => {
        for (let x = 21; x < 48; x += 5) for (let k = 0; k < 2; k++) { ell(x + k * 2, hy - 11 + k * 4, 1.4, 1.4, "#3d72c8"); }
      });
    });
    for (const d of [-1, 1]) part(() => { path(bez([34 + d * 12, hy - 6], [34 + d * 15, hy + 9], [34 + d * 2, hy + 11], 10), 2.4, 1.8, WH); clip(() => { put(34 + d * 12, hy + 1, "#3d72c8"); put(34 + d * 10, hy + 7, "#3d72c8"); }); });
    part(() => { ell(34, hy + 11, 3, 2.5, WH); path([[34, hy + 12], [30, hy + 16]], 1.8, 1.4, WH); path([[34, hy + 12], [38, hy + 16]], 1.8, 1.4, WH); });
    const blink = f % 24 > 20;
    for (const d of [-1, 1]) {
      if (blink) line(34 + d * 3, hy + 1, 34 + d * 9, hy + 1, "#ffe466");
      else part(() => { ell(34 + d * 6, hy, 4, 3.8, YE, -d * 0.25); rect(34 + d * 6, hy - 2, 1, 5, K); put(34 + d * 6 - 2, hy - 1, "#ffffff"); });
    }
    put(33, hy + 4, "#ff8ab0"); put(34, hy + 4, "#ff8ab0"); put(35, hy + 4, "#ff8ab0"); put(34, hy + 5, "#ff8ab0");
    line(31, hy + 7, 33, hy + 6, "#d8c4ee"); line(35, hy + 6, 37, hy + 7, "#d8c4ee"); put(31, hy + 8, "#ffffff");
    for (const d of [-1, 1]) { line(34 + d * 9, hy + 5, 34 + d * 17, hy + 3, "#d8c4ee"); line(34 + d * 9, hy + 7, 34 + d * 16, hy + 8, "#d8c4ee"); }
    const flame = (x, y, ph) => {
      const fy = y + Math.sin(t * 2 + ph) * 2.5, w = Math.round(Math.sin(t * 6 + ph));
      part(() => {
        ell(x, fy, 3.8, 4, FL);
        poly([[x - 3.5, fy - 1], [x + w, fy - 9], [x + 3.5, fy - 1]], ["#2a86ff", "#5cc4ff"]);
        ell(x, fy + 1, 1.8, 2, "#e8fcff");
      }, "#14328a");
    };
    flame(9, 17, 0);
    flame(58, 12, 2.1);
    flame(8, 45, 4.2);
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return nekomata_16bit;
},
function(){
const kirin_beast_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const bob = Math.round(Math.sin(ph * 2));
  const wv = (k) => Math.sin(ph * 2 - k * 0.9);
  // 五色の尾
  const tail = ["cde", "nop", "GHI", "BCD", "rwx"];
  for (let i = 0; i < 5; i++) {
    const sw = wv(i) * 2;
    part(() => tube(bez([48, 36 + bob], [58, 36], [50 + i, 22 + i * 3], [60 + sw * 0.5, 14 + i * 6 + sw], 8), 3.2, 0.8, tail[i]));
  }
  // 奥の脚
  tube([[36, 42 + bob], [39, 49], [37, 55]], 3, 2, "mnn");
  tube([[49, 41 + bob], [55, 47], [53, 55]], 3.4, 2, "mnn");
  box(35, 54, 5, 3, "h");
  box(51, 54, 5, 3, "h");
  // 胴と首
  part(() => {
    ell(39, 38 + bob, 15, 10, "mnoop");
    tube([[31, 37 + bob], [25, 30 + bob], [22, 22 + bob]], 7, 4.5, "nop");
  });
  // 鱗
  for (let y = 33; y < 45; y += 3) {
    for (let x = 30 + (y % 2) * 2; x < 51; x += 4) {
      seg(x, y + bob, x + 1, y + 1 + bob, 0.5, 0.5, "n");
      seg(x + 1, y + 1 + bob, x + 2, y + bob, 0.5, 0.5, "n");
    }
  }
  ell(31, 44 + bob, 6, 3, "tuv");
  // 手前の脚
  part(() => {
    tube([[46, 42 + bob], [49, 50], [45, 56]], 4, 2.2, "nop");
    box(42, 55, 6, 3, "i");
  });
  const lift = Math.round(2 * Math.sin(ph * 2 + 1));
  part(() => {
    tube([[31, 41 + bob], [20, 44 + lift], [21, 51 + lift]], 4, 2.2, "nop");
    box(18, 51 + lift, 6, 3, "i");
  });
  // たてがみ
  const mane = ["cde", "fgo", "GHI", "BCD", "rwx"];
  for (let i = 4; i >= 0; i--) {
    const x = 23 + i * 2.6, y = 16 + i * 4.6 + bob, sw = wv(i) * 2;
    part(() => tube(bez([x, y + 2], [x + 6, y - 2], [x + 8, y + 4], [x + 13 + sw, y - 3 + sw], 7), 3.4, 0.7, mane[i]));
  }
  // 竜の顔
  part(() => {
    ell(20, 20 + bob, 8, 7, "GHHI");
    ell(13, 23 + bob, 7, 4.5, "GHIJ");
    ell(16, 27 + bob, 6, 2.5, "nop");
  });
  seg(8, 25 + bob, 18, 25 + bob, 0.6, 0.6, "K");
  box(8, 21 + bob, 2, 1, "F");
  part(() => ell(19, 18 + bob, 3, 3, "W"));
  box(18, 17 + bob, 2, 3, "K");
  box(18, 17 + bob, 1, 1, "W");
  seg(16, 14 + bob, 23, 15 + bob, 1.2, 0.8, "f");
  // 一本角と耳・ひげ
  part(() => tube(bez([22, 14 + bob], [23, 8], [28, 6], [34, 5], 8), 2.6, 0.7, "nop"));
  part(() => tube([[26, 17 + bob], [31, 14 + bob]], 2.4, 0.8, "GHI"));
  tube(bez([9, 22 + bob], [5, 20], [5, 28 + wv(1)], [9 + wv(2), 32], 8), 0.8, 0.6, "onp");
  // 炎の雲
  const cloud = (cx, cy, k) => part(() => {
    const s = Math.sin(ph * 2 + k);
    ell(cx, cy, 8, 4, "fgop");
    ell(cx - 5, cy + 1, 4, 3, "fgop");
    ell(cx + 5, cy + 1, 4.5, 3, "fgop");
    tube(bez([cx + 4, cy], [cx + 10, cy - 1], [cx + 8, cy - 5], [cx + 11 + s, cy - 7 - s], 6), 2, 0.6, "cfg");
  });
  cloud(19, 58 + Math.round(Math.sin(ph * 2)), 0);
  cloud(47, 59, 2);
  spark(8, 45 + Math.round(2 * Math.sin(ph)), Math.floor(f / 6) % 2, "o", "p");
  spark(59, 48, Math.floor(f / 6 + 1) % 2, "o", "p");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kirin_beast_16bit;
},
function(){
const karakasa_kozo_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const t = f % 24;
  const air = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
  const hop = -Math.round(air * 5);
  const squash = t >= 16 ? Math.round(Math.sin((t - 16) / 8 * Math.PI) * 2) : 0;
  const open = 1 - air * 0.55 + squash * 0.08;
  const Y = hop + squash;
  const hw = 14 + Math.round(11 * open);
  // 一本足と下駄
  tube([[34, 41 + Y], [34 + Math.round(air * 2), 48 + hop], [34, 55 + hop]], 3.6, 3, "tuv");
  part(() => {
    box(25, 55 + hop, 19, 4, "j");
    box(25, 55 + hop, 19, 1, "l");
    box(28, 59 + hop, 4, 3, "i");
    box(37, 59 + hop, 4, 3, "i");
  });
  seg(34, 52 + hop, 30, 55 + hop, 1, 1, "c");
  seg(34, 52 + hop, 39, 55 + hop, 1, 1, "c");
  // 傘
  const top = 13 + Y, rim = 41 + Y;
  part(() => {
    poly([[34, top], [34 + hw * 0.45, top + 6], [34 + hw * 0.8, top + 17], [34 + hw, rim], [34 + hw * 0.6, rim - 3], [34 + hw * 0.3, rim + 2],
      [34, rim - 1], [34 - hw * 0.3, rim + 2], [34 - hw * 0.6, rim - 3], [34 - hw, rim], [34 - hw * 0.8, top + 17], [34 - hw * 0.45, top + 6]], (x, y) => {
      const k = Math.max(0.12, (y - top) / (rim - top));
      const u = (x - 34) / (hw * Math.sqrt(k));
      const rib = Math.abs(((u * 2.6 + 9) % 1) - 0.5) > 0.44;
      if (rib) return "q";
      return u < -0.6 ? "w" : u < -0.25 ? "x" : u < 0.35 ? "w" : "r";
    });
  });
  // 破れと継ぎ
  poly([[34 - hw * 0.62, 34 + Y], [34 - hw * 0.45, 37 + Y], [34 - hw * 0.6, 39 + Y], [34 - hw * 0.72, 36 + Y]], "q");
  poly([[34 + hw * 0.3, 20 + Y], [34 + hw * 0.48, 23 + Y], [34 + hw * 0.25, 25 + Y]], "q");
  box(34 + Math.round(hw * 0.5), 31 + Y, 4, 4, "l");
  box(34 + Math.round(hw * 0.5) + 1, 32 + Y, 1, 2, "i");
  part(() => {
    box(32, top - 4, 5, 4, "k");
    box(32, top - 1, 5, 1, "i");
  });
  // 一つ目
  const look = Math.round(2 * Math.sin(ph));
  part(() => ell(34, 24 + Y, 9, 8.5, "QRWW"));
  if (f >= 40 && f < 43) {
    part(() => ell(34, 24 + Y, 9, 8.5, "rw"));
    seg(27, 25 + Y, 41, 25 + Y, 1, 1, "K");
  } else {
    ell(34 + look, 25 + Y, 4.5, 4.8, "cde");
    ell(34 + look, 25 + Y, 2.4, 2.8, "K");
    box(32 + look, 22 + Y, 2, 2, "W");
  }
  // 口と舌
  part(() => poly([[25, 34 + Y], [43, 34 + Y], [39, 38 + Y], [29, 38 + Y]], "a"));
  box(28, 34 + Y, 2, 2, "W");
  box(38, 34 + Y, 2, 2, "W");
  const sw = Math.sin(ph * 2 - 0.8) * 3;
  part(() => tube(bez([35, 36 + Y], [38, 44 + Y], [47, 42 + Y], [48 + sw, 52 + Y - air * 3], 10), 3.8, 3, "bde"));
  tube(bez([35, 37 + Y], [38, 44 + Y], [46, 43 + Y], [47 + sw, 49 + Y - air * 3], 8), 0.5, 0.5, "bbb");
  if (t >= 16 && t < 21) {
    spark(17, 61, 1, "R", "W");
    spark(51, 61, 1, "R", "W");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return karakasa_kozo_16bit;
},
function(){
const jackalope_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const tilt = Math.sin(ph) * 0.09;
  const breathe = Math.round(Math.sin(ph * 2) * 0.8);
  const tw = f % 12 < 6 && f % 3 === 0 ? 1 : 0;
  // 尾
  part(() => ell(55, 47, 6, 6.5, "kRWW"));
  // 奥の前足
  tube([[33, 46], [32, 59]], 4, 3, "hij");
  part(() => ell(40, 45 - breathe, 17, 14 + breathe, "ijkkl"));
  part(() => ell(45, 49, 12, 11, "ijjkl"));
  part(() => ell(43, 58, 11, 3.6, "jkl"));
  part(() => ell(27, 46, 8, 10, "Rvvv"));
  part(() => {
    tube([[25, 46], [23, 59]], 4.2, 3.2, "jkl");
    ell(22, 59, 4.5, 2.8, "klv");
  });
  seg(20, 59, 20, 61, 0.4, 0.4, "i");
  seg(23, 59, 23, 61, 0.4, 0.4, "i");
  // 耳
  xf(tilt * 1.4, 30, 24);
  part(() => tube([[30, 24], [38, 17], [47, 10]], 4.6, 2.6, "ijk"));
  tube([[33, 21], [45, 11]], 1.8, 0.8, "yzY");
  xf(tilt, 27, 22);
  part(() => tube([[28, 24], [33, 15], [38, 8]], 5, 2.8, "jkl"));
  tube([[29, 21], [36, 9]], 2, 0.8, "zYZ");
  xf();
  // 頭
  part(() => {
    ell(26, 32, 12, 11, "ijkkl");
    ell(19, 36, 8, 7, "jkll");
  });
  ell(17, 39, 6, 4, "Rvv");
  // 鹿の角
  xf(tilt, 22, 22);
  part(() => {
    tube([[22, 23], [17, 17], [16, 12], [18, 8]], 2.2, 1, "klv");
    tube([[17, 17], [11, 15], [8, 10]], 1.6, 0.8, "klv");
    tube([[16, 11], [11, 8]], 1.3, 0.7, "klv");
  });
  xf();
  // 目
  if (f >= 30 && f < 33) {
    seg(19, 30, 26, 30, 0.7, 0.7, "K");
  } else {
    part(() => ell(22.5, 30, 3.6, 4, "h"));
    box(21, 29, 3, 4, "K");
    box(21, 27, 2, 2, "W");
    box(24, 32, 1, 1, "v");
  }
  ell(26, 37, 3, 1.8, "Y");
  // 鼻と口
  part(() => ell(12.5, 34 - tw, 2.6, 2.2, "yzY"));
  seg(13, 37 - tw, 14, 40, 0.5, 0.5, "h");
  seg(14, 40, 17, 40 - tw, 0.5, 0.5, "h");
  for (let k = 0; k < 3; k++) {
    seg(14, 37 + k, 8, 34 + k * 4 - tw, 0.4, 0.4, "R");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return jackalope_16bit;
},
function(){
const triumphal_arch_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  const stone = (x, y) => {
    const row = Math.floor((y - 26) / 6);
    if ((y - 26) % 6 === 0) return "Q";
    if ((x + (row & 1) * 5) % 10 === 0) return "Q";
    return x < 13 ? "W" : x > 55 ? "Q" : "R";
  };
  // 本体（中央はくり抜き）
  poly([[9, 25], [59, 25], [59, 58], [9, 58]], (x, y) => {
    const dx = x - 34;
    if (Math.abs(dx) <= 11 && (y >= 39 || dx * dx + (y - 39) * (y - 39) <= 121)) return null;
    return stone(x, y);
  });
  // アーチの縁石
  for (let a = 0; a <= 24; a++) {
    const th = Math.PI + a * Math.PI / 24;
    const x = Math.round(34 + 13 * Math.cos(th)), y = Math.round(39 + 13 * Math.sin(th));
    box(x - 1, y - 1, 2, 2, a % 3 === 0 ? "Q" : "W");
  }
  box(21, 39, 3, 19, "W");
  box(45, 39, 3, 19, "Q");
  box(32, 24, 5, 6, "o");
  box(33, 25, 2, 3, "p");
  // 浮き彫りの柱
  for (const x of [11, 52]) {
    part(() => {
      cyl(x, 30, 6, 25, "VQRW");
      box(x - 1, 28, 8, 3, "W");
      box(x - 1, 54, 8, 4, "R");
    }, "V");
    box(x + 2, 33, 1, 19, "Q");
  }
  // 上部
  part(() => {
    box(6, 21, 56, 4, "R");
    box(6, 21, 56, 1, "W");
    box(6, 24, 56, 1, "Q");
  });
  part(() => {
    box(10, 11, 48, 10, "R");
    box(10, 20, 48, 1, "Q");
  });
  part(() => {
    box(8, 8, 52, 3, "W");
    box(8, 10, 52, 1, "Q");
  });
  const light = 10 + (f % 48);
  for (let i = 0; i < 6; i++) {
    const x = 14 + i * 8;
    const hit = Math.abs(x - light) < 6;
    ell(x, 14, 2, 2, hit ? "opW" : "VQR");
    poly([[x - 3, 20], [x - 1, 16], [x + 2, 16], [x + 4, 20]], hit ? "p" : "Q");
    seg(x + 2, 17, x + 4, 13, 0.5, 0.5, hit ? "o" : "V");
  }
  for (let x = 12; x < 58; x += 4) box(x, 22, 2, 2, Math.abs(x - light) < 4 ? "p" : "Q");
  // 基壇
  part(() => {
    box(7, 58, 17, 4, "Q");
    box(7, 58, 17, 1, "W");
    box(45, 58, 17, 4, "Q");
    box(45, 58, 17, 1, "W");
  });
  // 三色の布
  const cols = ["B", "B", "B", "B", "W", "W", "W", "W", "c", "c", "c", "c"];
  box(27, 30, 15, 2, "n");
  for (let i = 0; i < 12; i++) {
    const w = Math.sin(ph * 3 - i * 0.6);
    const x = 28 + i;
    const len = 17 + Math.round(2 * w);
    const hi = w > 0.4;
    let col = cols[i];
    if (col === "B" && hi) col = "C";
    if (col === "c" && hi) col = "e";
    if (col === "W" && w < -0.4) col = "R";
    box(x, 32, 1, len, col);
    box(x, 32 + len, 1, 1, "K");
  }
  // 屋上の旗
  for (const x of [13, 47]) {
    seg(x, 8, x, 4, 0.5, 0.5, "n");
    for (let i = 1; i <= 8; i++) {
      const y = 4 + Math.round(Math.sin(ph * 3 - i * 0.8));
      box(x + i, y, 1, 4, i < 4 ? "C" : i < 6 ? "W" : "d");
    }
  }
  spark(light > 58 ? 14 : light, 9, 1, "p", "W");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return triumphal_arch_16bit;
},
function(){
const sake_brewery_16bit = (() => {
  const S = 68, N = 48;
  const PAL = {
    K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", s: "#b9806a", t: "#dea286",
    u: "#f8c8a4", v: "#ffe6cc", V: "#6f6f92", Q: "#a3aac6", R: "#d3d9ec", W: "#ffffff",
    A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", F: "#14402f",
    G: "#1f7a4a", H: "#3cb45a", I: "#8fdc6a", J: "#d6f5a0", L: "#12555f", M: "#1d8a8a",
    N: "#38c0ac", O: "#9cecd4", h: "#4a2a1e", i: "#7a4428", j: "#a8653a", k: "#d08f52",
    l: "#f0bf7e", q: "#3c1f5c", r: "#6a35a0", w: "#9a5cd0", x: "#cc96f0", y: "#b03a68",
    z: "#e8649a", Y: "#ff9cc0", Z: "#ffd0e0", T: "#2e2a3e", U: "#48445e", S: "#6c6886",
    f: "#e0621c", g: "#ff9c32"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rgb = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    rgb[k] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let g = new Array(S * S).fill("");
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 図形を1ドットずつ塗る。fn が色キーを返した所だけ描く
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xb = Math.min(S - 1, Math.ceil(c) + 1), yb = Math.min(S - 1, Math.ceil(d) + 1);
    for (let y = Math.max(0, Math.floor(b) - 1); y <= yb; y++) {
      for (let x = Math.max(0, Math.floor(a) - 1); x <= xb; x++) {
        const dx = x - OX - TX, dy = y - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const col = fn(lx, ly);
        if (col) g[y * S + x] = col;
      }
    }
  }
  const pick = (ramp, v) => {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  };
  // 球状の陰影つき楕円（ramp は暗い順）
  function ell(cx, cy, rx, ry, ramp) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (ramp.length === 1) return ramp;
      return pick(ramp, -0.42 * nx - 0.52 * ny + 0.72 * Math.sqrt(1 - d));
    });
  }
  function box(x0, y0, w, h, col) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, () => col);
  }
  // 縦向き円柱の陰影
  function cyl(x0, y0, w, h, ramp) {
    shape(x0, y0, x0 + w - 1, y0 + h - 1, (x) => {
      const u = (x - x0 + 0.5) / w * 2 - 1;
      return pick(ramp, 0.15 + 0.85 * Math.max(0, 1 - (u + 0.35) * (u + 0.35)));
    });
  }
  // 太さが変わる線。col は色キーか (t, 側面位置) を受ける関数
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * ax + (y - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return typeof col === "function" ? col(t, (px + py) / (r || 1)) : col;
    });
  }
  // 陰影つきの管（3色: 暗・中・明）
  function tube(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a, b,
        (t, s) => s < -0.35 ? ramp[2] : s > 0.45 ? ramp[0] : ramp[1]);
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      out.push([f(0), f(1)]);
    }
    return out;
  }
  function poly(p, col) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(x, y) : col) : null;
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn, line) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = line || "K";
    }
  }
  // 輪郭の外に描く効果（湯気・きらめきなど）
  function dot(x, y, col) { post.push([Math.round(x), Math.round(y), col]); }
  function spark(x, y, r, col, core) {
    dot(x, y, core || "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.6) dot(x, y, fill);
        else if (d <= r + 0.5) dot(x, y, edge);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    const set = (i, col) => {
      const p = rgb[col], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (g[i]) { set(i, g[i]); continue; }
        let near = false;
        for (let j = -1; j <= 1 && !near; j++) {
          for (let k = -1; k <= 1; k++) {
            const X = x + k, Y = y + j;
            if (X >= 0 && Y >= 0 && X < S && Y < S && g[Y * S + X]) { near = true; break; }
          }
        }
        if (near) set(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
  // 煙突
  part(() => {
    cyl(46, 9, 7, 9, "hijk");
    box(45, 8, 9, 3, "U");
  });
  // 壁
  part(() => {
    box(9, 28, 50, 32, "R");
    box(10, 28, 46, 32, "W");
    box(9, 28, 50, 3, "Q");
  });
  box(9, 50, 50, 10, "T");
  for (let x = 11; x < 58; x += 5) {
    seg(x, 51, x + 3, 54, 0.5, 0.5, "S");
    seg(x, 55, x + 3, 58, 0.5, 0.5, "S");
  }
  box(9, 30, 3, 30, "i");
  box(56, 30, 3, 30, "h");
  // 格子
  part(() => box(13, 43, 11, 14, "h"));
  for (let x = 14; x < 24; x += 3) box(x, 44, 1, 12, "k");
  box(14, 49, 9, 1, "j");
  // 戸口
  part(() => box(26, 35, 21, 25, "h"));
  box(28, 37, 17, 23, "i");
  box(36, 37, 1, 23, "h");
  box(30, 48, 4, 8, "o");
  box(39, 48, 4, 8, "n");
  // 屋根
  part(() => {
    poly([[15, 13], [53, 13], [63, 27], [5, 27]], (x, y) => {
      const u = (x - 34) / (19 + (y - 13) * 0.72);
      const k = ((u * 9 + 20) % 1);
      return k < 0.3 ? "S" : k < 0.6 ? "U" : "T";
    });
    box(14, 11, 41, 3, "U");
    box(14, 11, 41, 1, "S");
  });
  for (let x = 7; x < 62; x += 4) {
    ell(x, 27, 1.8, 1.8, "TUS");
  }
  box(6, 29, 56, 2, "j");
  // 紺の暖簾
  box(24, 33, 25, 2, "k");
  for (let i = 0; i < 4; i++) {
    const sw = Math.round(1.6 * Math.sin(ph * 2 - i * 0.9));
    const x = 25 + i * 6;
    part(() => poly([[x, 35], [x + 5, 35], [x + 5 + sw, 46], [x + sw, 46]], (px) => px - x < 2 ? "B" : "A"));
  }
  ell(37, 40, 3, 3, "R");
  ell(37, 40, 1.4, 1.4, "A");
  // 杉玉
  seg(18, 29, 18, 32, 0.6, 0.6, "h");
  part(() => ell(18, 37.5, 6.5, 6.5, "FGHI"));
  for (let y = 33; y < 43; y += 2) {
    for (let x = 14 + (y % 4 ? 1 : 0); x < 23; x += 3) {
      if ((x - 18) * (x - 18) + (y - 37) * (y - 37) < 30) box(x, y, 1, 1, (x + y) % 2 ? "F" : "J");
    }
  }
  // 木樽
  part(() => {
    ell(53, 53, 9, 9, "ijkkl");
    box(46, 46, 15, 15, "k");
    cyl(46, 46, 15, 15, "ijkl");
    box(46, 45, 15, 2, "l");
    box(46, 48, 15, 2, "h");
    box(46, 57, 15, 2, "h");
  });
  ell(53, 53, 3, 3, "cde");
  // 湯気
  for (let k = 0; k < 3; k++) {
    const p = ((f + k * 16) % 48) / 48;
    puff(49.5 + p * 7 + Math.sin(p * 6) * 1.5, 7 - p * 2, 1.4 + Math.sin(p * Math.PI) * 1.8, "W", "Q");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    xf();
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sake_brewery_16bit;
}
]);
