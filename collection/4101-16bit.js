window.pixelBatch("4101-16bit",[
function(){
const chicken_nuggets_16bit = (() => {
  const S = 69, OX = 0, OY = -6, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const NG = ["#8a3f10", "#b9631a", "#e08c28", "#f9b443", "#ffd978"];
    const nugget = (x, y, rx, ry, a) => part(() => {
      ell(x, y, rx, ry, NG, a);
      ell(x - rx * 0.5, y + ry * 0.2, rx * 0.6, ry * 0.7, NG, a);
      ell(x + rx * 0.45, y - ry * 0.15, rx * 0.6, ry * 0.75, NG, a);
      clip(() => {
        put(x - 3, y - 2, "#fff0a8"); put(x - 2, y - 3, "#fff0a8"); put(x + 2, y + 1, "#b9631a");
        put(x - 1, y + 3, "#b9631a"); put(x + 4, y - 1, "#ffd978"); put(x - 5, y + 1, "#8a3f10");
      });
    });
    // 箱の内側
    part(() => poly([[6, 30], [38, 30], [36, 42], [8, 42]], ["#5a0c18", "#7c1220", "#9a1828"]));
    nugget(15, 29, 7, 7, -0.4);
    nugget(30, 30, 7, 7, 0.5);
    nugget(22, 23, 8, 7, 0.2);
    nugget(14, 37, 7, 6, 0.3);
    nugget(29, 38, 8, 6, -0.3);
    part(() => {
      poly([[5, 36], [13, 41], [22, 43], [31, 41], [39, 36], [35, 59], [9, 59]], RD);
      clip(() => {
        line(8, 40, 12, 58, "#ff8d69"); line(9, 41, 13, 58, "#ff6a58");
        poly([[6, 48], [22, 53], [38, 48], [38, 52], [22, 57], [6, 52]], YE);
        rect(8, 57, 30, 1, "#ffc531");
      });
    });
    const dish = (x, y, rx, sauce) => part(() => {
      ell(x, y + 2, rx, 6, WH);
      ell(x, y, rx, 5.5, "#ffffff");
      ell(x, y, rx - 2, 3.8, sauce);
      put(x - 5, y - 1, "#ffffff"); put(x - 4, y - 2, "#ffffff");
    });
    dish(34, 57, 10, ["#d8971c", "#ffc531", "#ffe466"]);
    dish(51, 54, 12, ["#8a1020", "#c02030", "#e83a38"]);
    const L = (1 - Math.cos(t + 2.2)) / 2, ny = Math.round(50 - 24 * L);
    nugget(51, ny, 8, 7, -0.5);
    part(() => {
      ell(51, ny + 4, 6, 3.5, ["#8a1020", "#c02030", "#e83a38", "#ff6a58"]);
      put(49, ny + 3, "#ffffff");
    });
    if (L > 0.3) {
      const d = (f % 12) / 12, dy = ny + 8 + d * d * 12;
      if (dy < 52) part(() => { ell(51, dy, 1.6, 2.2, "#d02432"); });
    } else {
      fx(39, 52, "#e83a38"); fx(63, 51, "#e83a38"); fx(62, 49, "#ff6a58"); fx(40, 50, "#ff6a58");
    }
    sparkle(56, 17, Math.round(2 * Math.sin(t * 2)));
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
return chicken_nuggets_16bit;
},
function(){
const subuta_plate_16bit = (() => {
  const S = 72, OX = 2, OY = 1, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    part(() => {
      ell(34, 48, 30, 15, WH);
      ell(34, 46, 29, 13.5, ["#c8d0e2", "#e8edf7", "#ffffff", "#ffffff"]);
      ell(34, 46.5, 23, 10, ["#dfe5f2", "#cfd7ea", "#e8edf7"]);
    });
    part(() => ell(34, 47, 21, 8.5, ["#8a3a14", "#b85a16", "#dc8420"]), "#8a3a14");
    const meat = (x, y, r) => part(() => {
      ell(x, y, r, r * 0.9, ["#3a150e", "#64240f", "#8f3a14", "#b9581c", "#e0852e"]);
      clip(() => { put(x - 2, y - 3, "#ffd48a"); put(x - 3, y - 2, "#ffd48a"); put(x + 2, y + 2, "#64240f"); put(x + 1, y - 1, "#e0852e"); });
    });
    const carrot = (p) => part(() => {
      poly(p, ["#b03a10", "#e05a18", "#ff7e22", "#ffa23c"]);
      put(p[0][0] + 2, p[0][1] + 2, "#ffd08a");
    });
    const pepper = (x, y, d) => part(() => {
      poly([[x - 6, y + 2 * d], [x - 1, y - 5], [x + 6, y - 2 * d], [x + 2, y - 1], [x - 2, y + 4]], GR);
      put(x - 1, y - 3, "#d8ff9a"); put(x, y - 3, "#d8ff9a");
    });
    const pine = (x, y, d) => part(() => {
      poly([[x - 6 * d, y + 3], [x, y - 7], [x + 6 * d, y + 3], [x, y + 5]], YE);
      clip(() => { line(x, y - 6, x - 3, y + 3, "#d8971c"); line(x, y - 6, x + 3, y + 3, "#d8971c"); });
    });
    carrot([[22, 29], [31, 31], [29, 39], [19, 37]]);
    pepper(41, 34, 1);
    pine(51, 39, 1);
    meat(33, 36, 7.5);
    pepper(14, 43, -1);
    meat(22, 44, 7.5);
    carrot([[42, 39], [50, 44], [44, 50], [37, 45]]);
    pine(33, 47, -1);
    meat(46, 50, 6.5);
    pepper(26, 53, 1);
    meat(15, 49, 5);
    const gl = [[31, 32], [20, 41], [45, 48], [45, 42], [24, 33], [50, 37]];
    for (let i = 0; i < gl.length; i++) sparkle(gl[i][0], gl[i][1], Math.round(3 * Math.sin(t * 2 + i * 1.7) - 1), "#ffd48a", "#ffffff");
    steam(20, 26, 15, f, 0);
    steam(34, 23, 15, f, 7);
    steam(49, 28, 15, f, 15);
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
return subuta_plate_16bit;
},
function(){
const ebi_chili_16bit = (() => {
  const S = 72, OX = 2, OY = 2, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    part(() => {
      poly([[5, 38], [63, 38], [58, 51], [48, 59], [20, 59], [10, 51]], WH);
      clip(() => {
        line(7, 45, 16, 49, "#3d72c8"); line(16, 49, 52, 49, "#3d72c8"); line(52, 49, 61, 45, "#3d72c8");
        for (let x = 16; x < 56; x += 8) { put(x, 53, "#3d72c8"); put(x - 1, 54, "#5ea4ea"); put(x + 1, 54, "#5ea4ea"); put(x, 55, "#3d72c8"); }
      });
    });
    part(() => rect(24, 59, 20, 3, "#c8d0e2"));
    part(() => ell(34, 38, 29.5, 11, WH));
    part(() => ell(34, 38, 26, 8.5, ["#7a0e14", "#a81a18", "#d0301c", "#ea4a22"]));
    const SH = ["#a81c10", "#dc3a18", "#ff6226", "#ff8a42", "#ffc08a"];
    const shrimp = (x, y, d, a) => part(() => {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const q = a + d * i * 0.43;
        pts.push([x + Math.cos(q) * 7.2, y + Math.sin(q) * 6]);
      }
      path(pts, 3.9, 1.6, SH);
      const e = pts[10], q = a + d * 4.7;
      poly([[e[0], e[1]], [e[0] + Math.cos(q - 0.9) * 6, e[1] + Math.sin(q - 0.9) * 5], [e[0] + Math.cos(q) * 3, e[1] + Math.sin(q) * 2], [e[0] + Math.cos(q + 0.9) * 6, e[1] + Math.sin(q + 0.9) * 5]], ["#c02010", "#ff5a20", "#ff9a50"]);
      clip(() => {
        for (let i = 1; i < 9; i += 2) { const p = pts[i]; line(x + (p[0] - x) * 0.7, y + (p[1] - y) * 0.7, x + (p[0] - x) * 1.6, y + (p[1] - y) * 1.6, "#ffd8b0"); }
      });
    }, "#5a0808");
    shrimp(46, 31, -1, 1.0);
    shrimp(20, 34, 1, 2.0);
    shrimp(35, 39, 1, 3.4);
    shrimp(52, 39, 1, 2.6);
    const egg = [[13, 39], [31, 28], [44, 44], [23, 44]];
    for (const p of egg) part(() => ell(p[0], p[1], 3, 2, YE), "#a86a12");
    const onion = [[18, 41], [33, 30], [39, 33], [27, 37], [47, 43], [55, 40], [12, 34], [36, 45], [52, 32]];
    for (const p of onion) { rect(p[0], p[1], 2, 2, "#67c24e"); put(p[0], p[1], "#d8ff9a"); put(p[0] + 2, p[1] + 1, "#23713a"); }
    const bub = [[30, 44, 0], [56, 37, 9], [14, 39, 17], [42, 36, 5], [39, 43, 14]];
    for (const b of bub) {
      const q = (f + b[2]) % 24;
      if (q < 14) {
        const r = 1 + q / 6;
        part(() => { ell(b[0], b[1] - q / 7, r, r, ["#c02818", "#ea4a22", "#ff7a3c"]); put(b[0] - 1, b[1] - q / 7 - 1, "#ffe0c0"); }, "#8a1010");
      } else if (q < 17) {
        fx(b[0] - 3, b[1] - 3, "#ff7a3c"); fx(b[0] + 3, b[1] - 3, "#ff7a3c"); fx(b[0], b[1] - 5, "#ffb080");
      }
    }
    steam(19, 24, 14, f, 3);
    steam(34, 20, 14, f, 11);
    steam(49, 23, 14, f, 19);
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
return ebi_chili_16bit;
},
function(){
const nikujaga_bowl_16bit = (() => {
  const S = 69, OX = 0, OY = 1, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const BW = ["#3f4a52", "#5b6a6e", "#7b8c8a", "#9dafa6", "#c4d2c4"];
    part(() => rect(23, 58, 22, 4, "#8a6a52"));
    part(() => {
      poly([[6, 38], [62, 38], [57, 51], [47, 60], [21, 60], [11, 51]], BW);
      clip(() => {
        for (let i = 0; i < 34; i++) put(10 + (i * 17) % 49, 45 + (i * 7) % 14, i % 3 ? "#5b6a6e" : "#e0e8da");
        line(11, 45, 14, 52, "#e0e8da"); line(12, 45, 15, 52, "#c4d2c4");
      });
    });
    part(() => ell(34, 38, 29, 10.5, BW));
    part(() => ell(34, 38, 25.5, 8, ["#4a2410", "#6e3812", "#96541c"]));
    const IM = ["#b0761c", "#dca02c", "#f7c848", "#ffe27a", "#fff3b8"];
    const potato = (x, y, rx, ry, a) => part(() => {
      ell(x, y, rx, ry, IM, a);
      clip(() => { put(x - 2, y - 3, "#fffbe0"); put(x - 3, y - 2, "#fffbe0"); put(x + 3, y + 1, "#dca02c"); put(x + 1, y + 3, "#b0761c"); });
    });
    const carrot = (x, y) => part(() => {
      poly([[x - 5, y - 3], [x + 3, y - 5], [x + 6, y + 2], [x - 2, y + 5]], ["#b03a10", "#e05a18", "#ff7e22", "#ffa23c"]);
      put(x - 2, y - 2, "#ffd08a"); put(x - 1, y - 2, "#ffd08a");
    });
    const meat = (x, y, d) => part(() => {
      path(bez([x - 8, y + 2], [x - 1, y - 5 * d], [x + 3, y + 1]).concat(bez([x + 3, y + 1], [x + 6, y + 3], [x + 8, y - 2], 4)), 2.6, 2.2, ["#5a2418", "#86402a", "#ad6040", "#d0906a"]);
      clip(() => line(x - 6, y, x + 1, y - 1, "#f0c8a0"));
    });
    const pea = (x, y, a) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      path(bez([x - 4.5 * c, y - 4.5 * s], [x + 2 * s, y - 2 * c], [x + 4.5 * c, y + 4.5 * s], 8), 1.7, 1.1, GR);
      put(x, y - 2, "#d8ff9a");
    });
    potato(23, 30, 8, 7, -0.3);
    potato(43, 29, 8, 7, 0.4);
    carrot(33, 27);
    meat(33, 34, 1);
    potato(15, 39, 7, 6, 0.5);
    carrot(52, 37);
    potato(36, 41, 8, 6.5, 0.1);
    meat(22, 41, -1);
    meat(47, 41, 1);
    carrot(26, 45);
    pea(32, 32, -0.4);
    pea(48, 33, 0.6);
    pea(18, 34, 0.3);
    pea(44, 45, -0.3);
    const gl = [[20, 27], [40, 26], [33, 39], [13, 37], [50, 35]];
    for (let i = 0; i < gl.length; i++) sparkle(gl[i][0], gl[i][1], Math.round(3 * Math.sin(t * 2 + i * 1.9) - 1), "#ffd48a", "#ffffff");
    steam(21, 21, 13, f, 0);
    steam(35, 19, 13, f, 9);
    steam(48, 22, 13, f, 17);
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
return nikujaga_bowl_16bit;
},
function(){
const tsukemen_set_16bit = (() => {
  const S = 76, OX = 4, OY = 7, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const BM = ["#3e2a14", "#5e421c", "#806028", "#a48038"];
    const NO = ["#b07a10", "#e0a81e", "#ffd23c", "#ffe878", "#fff8c0"];
    part(() => {
      ell(21, 52, 18, 10.5, BM);
      ell(21, 50, 16, 8, ["#4a3418", "#6a4c22", "#8a682c"]);
      clip(() => { for (let x = 6; x < 38; x += 4) line(x, 43, x, 59, "#3e2a14"); });
    });
    const coil = (x, y, rx, ry, a) => part(() => {
      const p = [];
      for (let i = 0; i <= 12; i++) { const q = a + i * 0.42; p.push([x + Math.cos(q) * rx, y + Math.sin(q) * ry]); }
      path(p, 2, 2, NO);
    }, "#96640c");
    coil(17, 50, 10, 5, 2.6);
    coil(26, 49, 9, 5, 0.5);
    coil(20, 46, 9, 5, 4.0);
    coil(22, 49, 6, 3, 1.5);
    part(() => {
      poly([[34, 40], [63, 40], [60, 53], [55, 60], [42, 60], [37, 53]], ["#24161a", "#3e2626", "#5e3a30", "#84523c"]);
      clip(() => { line(37, 45, 60, 45, "#c49440"); line(39, 48, 39, 54, "#b88a6a"); });
    });
    part(() => ell(48.5, 40, 15, 5.5, ["#2a1a18", "#4a2c24", "#6e4434"]));
    part(() => ell(48.5, 40.5, 12.5, 3.8, ["#3a160a", "#5c2a0c", "#7e4012"]));
    rect(41, 40, 3, 2, "#67c24e"); put(55, 39, "#67c24e"); put(52, 42, "#ff8ab0"); put(40, 39, "#c98a3a");
    const p = (1 - Math.cos(t)) / 2;
    const hx = Math.round(23 + 24 * p), hy = Math.round(14 + 7 * p - 5 * Math.sin(Math.PI * p));
    for (let i = -2; i <= 2; i++) {
      const end = Math.min(hy + 22 + (i & 1) * 3, p > 0.6 ? 40 : 46);
      const sw = Math.sin(t * 3 + i) * 1.1;
      part(() => path(bez([hx + i, hy], [hx + i * 3.6 + sw, hy + 9], [hx + i * 3 - sw, end], 10), 1.1, 1.1, ["#e0a81e", "#ffd23c", "#ffe878"]), "#96640c");
    }
    part(() => ell(hx, hy + 1, 4, 2.8, NO), "#96640c");
    part(() => {
      seg(hx - 4, hy + 2, hx + 14, hy - 9, 0.9, 1.5, BR);
    });
    part(() => {
      seg(hx - 4, hy - 1, hx + 10, hy - 11, 0.9, 1.5, BR);
    });
    if (p > 0.6) {
      fx(hx - 6, 39, "#e4bc62"); fx(hx + 6, 39, "#e4bc62"); fx(hx - 7, 37, "#c49440"); fx(hx + 7, 37, "#c49440");
    } else {
      const d = (f % 12) / 12, dy = hy + 25 + d * d * 14;
      if (dy < 44) part(() => ell(hx + 1, dy, 1.5, 2.4, ["#7e4012", "#b86a1c", "#e4a040"]), "#4a220a");
    }
    sparkle(55, 39, Math.round(3 * Math.sin(t * 3) - 1), "#c49440", "#ffffff");
    steam(58, 33, 10, f, 4);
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
return tsukemen_set_16bit;
},
function(){
const pirozhki_bun_16bit = (() => {
  const S = 68, OX = -1, OY = -3, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const CR = ["#8a3c0c", "#b9601a", "#de8a26", "#f6b23c", "#ffd66e"];
    part(() => {
      ell(27, 28, 21, 13, CR, -0.28);
      clip(() => {
        path(bez([13, 27], [23, 17], [40, 19]), 1, 1, "#ffd66e");
        line(17, 25, 21, 22, "#fff0b0"); line(22, 22, 26, 21, "#fff0b0");
        for (let i = 0; i < 6; i++) put(12 + i * 6, 37 - i * 2, "#b9601a");
      });
    });
    part(() => {
      ell(39, 46, 24, 15, CR, 0.05);
      clip(() => { path(bez([46, 35], [59, 37], [61, 47]), 1.2, 1, "#ffd66e"); line(50, 35, 54, 37, "#fff0b0"); });
    });
    part(() => {
      ell(33, 46.5, 16, 12.5, ["#e8b866", "#f8d894", "#ffeab8", "#fff4d4"]);
    }, "#8a3c0c");
    part(() => {
      ell(33, 47, 12.5, 9.5, ["#3c170c", "#5e2812", "#86401a", "#a85a24"]);
      clip(() => {
        for (let i = 0; i < 44; i++) {
          const x = 21 + (i * 13) % 25, y = 39 + (i * 7) % 17;
          rect(x, y, 2, 1, ["#b86a2c", "#4a1e0e", "#d08a40"][i % 3]);
        }
      });
    }, "#c98a3a");
    const egg = (x, y, r) => part(() => {
      ell(x, y, r, r * 0.85, ["#d8dcec", "#f4f6fc", "#ffffff"]);
      ell(x + 0.5, y + 0.5, r * 0.55, r * 0.5, ["#e88a10", "#ffb520", "#ffdc50"]);
    });
    egg(29, 45, 5.5);
    egg(39, 50, 3.8);
    rect(40, 43, 2, 2, "#67c24e"); rect(25, 52, 2, 1, "#67c24e");
    steam(29, 37, 24, f, 0);
    steam(40, 36, 21, f, 8);
    sparkle(55, 22, Math.round(2.5 * Math.sin(t * 2) - 0.3));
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
return pirozhki_bun_16bit;
},
function(){
const stollen_cake_16bit = (() => {
  const S = 72, OX = 2, OY = 1, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const SU = ["#aab4d0", "#c9d2e8", "#e6ecf8", "#ffffff", "#ffffff"];
    part(() => ell(34, 56, 30, 7, ["#5e2e1e", "#8a4a24", "#b46e34"]));
    part(() => {
      poly([[5, 46], [7, 34], [14, 25], [24, 20], [43, 23], [33, 35], [30, 56], [13, 53], [7, 51]], SU);
      clip(() => {
        path(bez([9, 39], [20, 24], [40, 25]), 1, 1, "#c9d2e8");
        for (let i = 0; i < 26; i++) put(8 + (i * 11) % 27, 27 + (i * 17) % 25, i % 4 ? "#c9d2e8" : "#d99a52");
        line(7, 50, 29, 55, "#d99a52"); line(7, 49, 29, 54, "#e8c890");
      });
    });
    const face = [[29, 56], [30, 41], [34, 31], [41, 24], [48, 23], [55, 28], [60, 37], [62, 56]];
    part(() => poly(face, SU));
    part(() => {
      poly([[32, 53], [33, 42], [37, 33], [42, 28], [48, 27], [53, 31], [57, 39], [59, 53]], ["#c4822c", "#e0a444", "#f2c264", "#ffd98a"]);
      clip(() => {
        for (let i = 0; i < 30; i++) put(33 + (i * 13) % 26, 29 + (i * 7) % 24, i % 2 ? "#c4822c" : "#ffe8a8");
      });
    }, "#8a4a24");
    part(() => ell(46, 42, 5.5, 5, YE), "#a86a12");
    for (const c of [[37, 45], [43, 32], [54, 45], [40, 51], [52, 36]]) part(() => { ell(c[0], c[1], 2.6, 2.3, RD); put(c[0] - 1, c[1] - 1, "#ffc0b0"); }, "#8a4a24");
    for (const c of [[36, 37], [50, 31], [48, 51], [56, 51]]) part(() => { ell(c[0], c[1], 2.4, 2, GR); put(c[0] - 1, c[1] - 1, "#d8ff9a"); }, "#8a4a24");
    for (let i = 0; i < 16; i++) {
      const y = 6 + ((i * 13 + f) % 48), x = 7 + (i * 23) % 55 + Math.round(1.5 * Math.sin(t * 2 + i));
      const lim = x > 32 ? 22 : 18;
      if (y < lim) { fx(x, y, "#ffffff"); fx(x + 1, y, "#aab4d0"); fx(x, y + 1, "#aab4d0"); }
    }
    const gl = [[17, 27], [31, 23], [48, 25], [12, 41], [58, 34]];
    for (let i = 0; i < gl.length; i++) sparkle(gl[i][0], gl[i][1], Math.round(3.5 * Math.sin(t * 2 + i * 2.1) - 1.2), "#8fb8ff", "#ffffff");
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
return stollen_cake_16bit;
},
function(){
const buche_de_noel_16bit = (() => {
  const S = 73, OX = 3, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const CH = ["#2e130e", "#4e2416", "#6e361c", "#925028", "#b87038"];
    part(() => ell(34, 55, 30, 8, WH));
    part(() => {
      seg(16, 43, 44, 44, 12.5, 12.5, CH);
      clip(() => {
        for (let k = 0; k < 6; k++) {
          const y = 33 + k * 4;
          path([[6 + (k % 2) * 4, y], [18, y + 1], [30 + k, y - 1], [48, y + 1]], 0.5, 0.5, k < 3 ? "#4e2416" : "#2e130e");
          line(12 + (k * 7) % 20, y - 1, 20 + (k * 7) % 20, y - 1, "#b87038");
        }
      });
    });
    part(() => { seg(20, 36, 13, 27, 5, 5, CH); });
    part(() => { ell(12.5, 26, 5.5, 3.8, ["#c98a50", "#f0c88a"], -0.85); ell(12.5, 26, 2.5, 1.6, "#8a4a24", -0.85); });
    part(() => ell(47, 44, 10.5, 13, CH));
    part(() => {
      ell(47.5, 44, 8.5, 11, ["#e8b060", "#ffd890", "#ffe8b4"]);
      const p = [];
      for (let i = 0; i <= 34; i++) { const q = i * 0.42, r = 0.6 + i * 0.22; p.push([47.5 + Math.cos(q) * r, 44 + Math.sin(q) * r * 1.28]); }
      clip(() => path(p, 0.8, 0.8, "#6e361c"));
    });
    part(() => {
      path([[14, 33], [22, 31], [34, 32], [44, 31]], 2.2, 2.2, SU());
      ell(20, 35, 2, 3, "#ffffff"); ell(36, 35, 1.8, 2.5, "#ffffff");
    }, "#9fa9c4");
    function SU() { return WH; }
    const leaf = (x, y, a) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x, y], [x + 5 * c - 4 * s, y + 5 * s + 4 * c], [x + 7 * c - 1 * s, y + 7 * s + 1 * c], [x + 11 * c, y + 11 * s], [x + 7 * c + 1 * s, y + 7 * s - 1 * c], [x + 5 * c + 4 * s, y + 5 * s - 4 * c]], GR);
      clip(() => line(x, y, x + 9 * c, y + 9 * s, "#b0e56c"));
    });
    leaf(38, 29, -2.7);
    leaf(39, 29, -0.35);
    for (const b of [[36, 29], [42, 28], [39, 32]]) part(() => { ell(b[0], b[1], 3, 3, RD); put(b[0] - 1, b[1] - 1, "#ffd0c0"); });
    part(() => {
      rect(25, 19, 5, 13, "#e8edf7"); rect(28, 19, 2, 13, "#c8d0e2");
      line(25, 22, 29, 25, "#d02432"); line(25, 27, 29, 30, "#d02432");
    });
    put(27, 18, K); put(27, 17, K);
    const w = [0, 1, 0, -1][Math.floor(f / 3) % 4], hh = [0, 1, 0, 0, 1, 1][Math.floor(f / 2) % 6];
    part(() => {
      poly([[23.5, 13], [27 + w, 5 - hh], [31, 13], [29, 16], [25, 16]], ["#ff6a18", "#ff9c32", "#ffc531"]);
      ell(27, 13.5, 2, 2.8, "#fff6b0");
    }, "#c04010");
    for (const d of [[10, 54], [18, 58], [30, 57], [56, 55], [45, 59]]) { put(d[0], d[1], "#ff6a58"); put(d[0] + 1, d[1], "#d02432"); }
    sparkle(52, 19, Math.round(3 * Math.sin(t * 2) - 0.5));
    sparkle(8, 43, Math.round(3 * Math.sin(t * 2 + 2.5) - 0.8));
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
return buche_de_noel_16bit;
},
function(){
const mooncake_geppei_16bit = (() => {
  const S = 71, OX = 2, OY = 2, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const MC = ["#6a2c0a", "#94460f", "#bc6416", "#dd8a24", "#f8b848"];
    const scallop = (cx, cy, rx, ry, c) => {
      ell(cx, cy, rx, ry, c);
      for (let i = 0; i < 14; i++) {
        const q = i * TAU / 14;
        ell(cx + Math.cos(q) * (rx - 1), cy + Math.sin(q) * (ry - 0.8), 4.4, 3.4, c);
      }
    };
    part(() => { for (let k = 8; k >= 0; k--) scallop(28, 24 + k, 20, 13.5, k ? ["#4e1e08", "#6a2c0a", "#94460f", "#bc6416"] : MC); });
    part(() => scallop(28, 23, 20, 13.5, ["#a8540f", "#cc7a1c", "#e8982c", "#fbba4a"]), "#7a360c");
    part(() => ell(28, 23, 15.5, 10, ["#94460f", "#bc6416", "#dd8a24"]), "#ffcb68");
    for (let i = 0; i < 6; i++) {
      const q = i * TAU / 6 + 0.25;
      part(() => ell(28 + Math.cos(q) * 8.5, 23 + Math.sin(q) * 5.6, 4.2, 3, ["#bc6416", "#e0901f", "#ffc050"], Math.atan2(Math.sin(q) * 0.65, Math.cos(q))), "#7a360c");
    }
    part(() => ell(28, 23, 3.5, 2.6, ["#dd8a24", "#ffc050", "#ffe090"]), "#7a360c");
    // 手前の切った半分
    const half = [[26, 45], [30, 39], [38, 36], [50, 36], [58, 39], [63, 45], [62, 56], [56, 60], [34, 60], [27, 56]];
    part(() => poly(half, MC));
    part(() => poly([[29, 46], [33, 42], [56, 42], [60, 46], [59, 55], [55, 57], [34, 57], [30, 55]], ["#8a4a1c", "#b06a28", "#cc8a3c"]), "#5a2408");
    part(() => {
      ell(44.5, 49.5, 8.5, 7, ["#e07c08", "#f79e14", "#ffc02c", "#ffda58"]);
      ell(42.5, 47, 2, 1.6, "#fff09a");
    }, "#8a4a1c");
    for (let i = 0; i < 2; i++) {
      const q = t + i * Math.PI;
      const x = Math.round(28 + Math.cos(q) * 18), y = Math.round(23 + Math.sin(q) * 11.5);
      for (let k = 1; k < 7; k++) fx(28 + Math.cos(q - k * 0.07) * 18, 23 + Math.sin(q - k * 0.07) * 11.5, k < 4 ? "#fff6c2" : "#ffd878");
      sparkle(x, y, 3, "#fff09a", "#ffffff");
    }
    sparkle(57, 17, Math.round(3 * Math.sin(t * 2) - 0.5));
    sparkle(10, 52, Math.round(3 * Math.sin(t * 2 + 3) - 0.5));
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
return mooncake_geppei_16bit;
},
function(){
const annin_tofu_16bit = (() => {
  const S = 74, OX = 3, OY = -1, N = 48, K = "#251728", TAU = Math.PI * 2;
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
    const PB = ["#8a9abf", "#b8c6e0", "#dce6f6", "#ffffff", "#ffffff"];
    part(() => rect(23, 57, 22, 5, "#b8c6e0"));
    part(() => {
      poly([[4, 30], [64, 30], [61, 43], [53, 53], [44, 59], [24, 59], [15, 53], [7, 43]], PB);
      clip(() => {
        line(8, 45, 60, 45, "#2c4a94"); line(10, 47, 58, 47, "#5ea4ea");
        for (let x = 14; x <= 54; x += 10) {
          ell(x, 52, 2.6, 2.4, "#3d72c8"); put(x, 52, "#ffffff");
          put(x + 4, 50, "#3d72c8"); put(x + 5, 51, "#3d72c8"); put(x + 4, 52, "#3d72c8");
        }
      });
    });
    part(() => ell(34, 31, 30.5, 13, PB));
    part(() => ell(34, 31, 27, 10.5, ["#6cc4d4", "#8edbe4", "#b4eef0", "#d8fbf8"]), "#2c4a94");
    const tofu = (x, y, ph) => {
      const j = Math.sin(t * 3 + ph), w = 9 + j * 0.9, h = 5 - j * 0.6, sk = Math.round(j * 1.2);
      part(() => poly([[x - w, y], [x, y + h], [x + w, y], [x + w, y + 4], [x, y + h + 4], [x - w, y + 4]], ["#b8c6e0", "#d0dcf0", "#e4ecfa"]), "#5c8aa8");
      part(() => {
        poly([[x - w, y], [x + sk, y - h], [x + w, y], [x, y + h]], ["#e8f0fc", "#ffffff", "#ffffff"]);
        put(x + sk - 3, y - 1, "#c8e8f4");
      }, "#7aa8c4");
    };
    tofu(34, 20, 0);
    tofu(19, 27, 1.6);
    tofu(49, 27, 3.1);
    tofu(34, 32, 4.5);
    for (const b of [[34, 26], [15, 34], [50, 36], [56, 29], [23, 19], [25, 37]]) {
      const by = b[1] + Math.round(Math.sin(t * 2 + b[0]));
      part(() => { ell(b[0], by, 3, 2.2, RD, -0.4); put(b[0] - 1, by - 1, "#ffc0b0"); });
    }
    const gl = [[11, 29], [47, 18], [44, 37], [15, 39], [58, 33]];
    for (let i = 0; i < gl.length; i++) sparkle(gl[i][0], gl[i][1], Math.round(3 * Math.sin(t * 2 + i * 1.8) - 0.8), "#3ab0d0", "#ffffff");
    const rip = (f % 24) / 24;
    fx(12 + rip * 5, 35 + rip * 3, "#ffffff"); fx(13 + rip * 5, 35 + rip * 3, "#ffffff");
    fx(52 - rip * 4, 22 + rip * 2, "#ffffff"); fx(53 - rip * 4, 22 + rip * 2, "#ffffff");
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
return annin_tofu_16bit;
}
]);
