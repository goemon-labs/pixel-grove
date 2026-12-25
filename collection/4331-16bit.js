window.pixelBatch("4331-16bit",[
function(){
const leaning_tower_16bit = (() => {
  // 傾いた石の斜塔
  const S = 71, OX = 2, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const lean = y => R((58 - y) * 0.2);
  const cx = 26;
  function band(y0, y1, hw, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = -hw; x <= hw; x++) px(cx + lean(y) + x, y, fn(x / hw, x, y));
    }
  }
  const marble = v => v < -0.6 ? "H" : v < -0.15 ? "W" : v < 0.35 ? "H" : v < 0.7 ? "G" : "F";
  // 草地
  layer(() => ell(30, 59, 24, 4, "opqrs"));
  layer(() => band(49, 58, 13, (v, x, y) => y > 56 ? "F" : y > 50 && Math.abs(x) % 6 < 3 && !(y === 51 && Math.abs(x) % 6 !== 1) ? "D" : marble(v)));
  for (let f = 0; f < 3; f++) {
    const top = 41 - f * 8;
    layer(() => {
      band(top, top + 7, 12, (v, x, y) => {
        const k = (x + 24) % 5;
        if (y - top >= 2 && y - top <= 6 && k >= 1 && k <= 3 && !(y - top === 2 && k !== 2)) return v > 0.4 ? "E" : k === 1 ? "D" : "E";
        if (y === top + 7) return "F";
        return marble(v);
      });
    });
    layer(() => band(top, top + 1, 14, (v) => marble(v)));
  }
  layer(() => {
    band(12, 24, 9, (v, x, y) => y > 15 && y < 23 && Math.abs(x) < 6 ? "D" : marble(v));
    band(11, 12, 11, (v) => marble(v));
    band(7, 10, 7, (v) => v < 0 ? "e" : "c");
    band(5, 6, 4, (v) => v < 0 ? "e" : "b");
  });
  // 揺れる鐘
  const sw = R(3 * sin(ph * 2));
  const bx = cx + lean(19);
  line(bx, 15, bx + sw / 2, 17, "f");
  poly([[bx - 1 + sw / 2, 17], [bx + 2 + sw / 2, 17], [bx + 4 + sw, 22], [bx - 3 + sw, 22]], (x) => x < bx + sw ? "i" : x > bx + 1 + sw ? "g" : "h");
  px(bx + sw * 1.5, 23, "f");
  // 周りを飛ぶ鳥
  for (let k = 0; k < 3; k++) {
    const a = ph + k * PI * 2 / 3;
    const x = R(32 + cos(a) * 26), y = R(22 + sin(a) * 9 + k * 4);
    const up = (t + k * 3) % 8 < 4 ? -2 : 1;
    for (const [dx, dy, c] of [[0, 0, "J"], [1, 0, "J"], [-1, up / 2, "L"], [2, up / 2, "L"], [-2, up, "J"], [3, up, "J"], [0, 1, "F"]]) glint(x + dx, y + R(dy), c);
  }
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return leaning_tower_16bit;
},
function(){
const ox_cart_gissha_16bit = (() => {
  // 牛車
  const S = 71, OX = 1, OY = -1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const rot = ph / 4;
  const jolt = t % 12 < 6 ? 0 : 1;
  function wheel(cx, cy, r, far) {
    layer(() => {
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          const d = Math.sqrt(x * x + y * y);
          if (d <= r && d > r - 2.6) px(cx + x, cy + y, far ? "y" : d > r - 1.2 ? "J" : x + y < 0 ? "B" : "A");
        }
      }
      for (let k = 0; k < 8; k++) {
        const a = rot + k * PI / 4;
        seg(cx, cy, cx + cos(a) * (r - 2), cy + sin(a) * (r - 2), 0.8, 0.8, far ? "y" : "B");
      }
      ell(cx, cy, 3.2, 3.2, far ? "yz" : "fghi");
    });
  }
  wheel(52, 47, 11, true);
  // 屋形
  layer(() => {
    rect(30, 22 + jolt, 27, 23, (x, y) => y > 39 + jolt ? (x % 4 < 2 ? "b" : "c") : x % 9 === 3 ? "z" : "A");
    rect(33, 26 + jolt, 14, 13, (x, y) => y % 2 ? "s" : "r");
    rect(33, 26 + jolt, 14, 2, "c");
    line(39, 28 + jolt, 39, 38 + jolt, "q");
    rect(48, 26 + jolt, 7, 13, "z"); rect(49, 29 + jolt, 4, 4, "h"); px(50, 30 + jolt, "c"); px(51, 31 + jolt, "c");
    rect(30, 44 + jolt, 28, 2, "h");
  });
  // 唐破風の屋根
  layer(() => {
    for (let x = 26; x <= 61; x++) {
      const v = (x - 43.5) / 17.5;
      const top = 22 - 11 * Math.max(0, cos(v * PI * 0.62)) - (Math.abs(v) > 0.86 ? 2 : 0) + jolt;
      for (let y = R(top); y <= R(top + 7); y++) {
        px(x, y, y - R(top) === 0 ? "M" : y > top + 5 ? "h" : x % 4 === 0 ? "I" : "L");
      }
    }
    ell(43.5, 11 + jolt, 3.5, 2.5, "fghi");
  });
  // 轅
  layer(() => seg(18, 40, 33, 46 + jolt, 1.4, 1.4, "yzAB"));
  wheel(43, 49, 13, false);
  // 牛の尾
  const sw = sin(ph * 2) * 3;
  layer(() => {
    chain([[29, 38], [33, 42], [32 + sw, 50]], 1.3, 1, "IJL");
    ell(32 + sw, 52, 2, 3, "IJL");
  });
  // 牛
  layer(() => {
    for (const [x, d] of [[14, 0], [26, 1]]) seg(x, 46, x + (d ? 1 : -1), 58, 2.4, 2, "IIJ");
  });
  layer(() => ell(20, 42, 12, 9, "IJJLM"));
  layer(() => {
    for (const [x, up] of [[11, t % 24 < 12], [23, t % 24 >= 12]]) {
      seg(x, 46, x, up ? 57 : 59, 2.8, 2.3, "IJLM");
      rect(x - 2, up ? 58 : 60, 5, 3, "D");
    }
  });
  layer(() => { rect(17, 33, 4, 17, (x, y) => y % 4 < 2 ? "d" : "c"); });
  const nod = t % 24 < 12 ? 0 : 1;
  layer(() => {
    chain([[11, 31 + nod], [6, 28 + nod], [7, 24 + nod]], 1.6, 0.8, "VXY");
    chain([[16, 31 + nod], [20, 28 + nod], [19, 24 + nod]], 1.6, 0.8, "VXY");
    ell(18, 34 + nod, 3.5, 2, "IJL");
  });
  layer(() => {
    ell(13, 37 + nod, 7, 7.5, "IJLLM");
    ell(10, 43 + nod, 5.5, 3.8, "LME");
  });
  px(8, 43 + nod, "I"); px(12, 43 + nod, "I");
  rect(9, 35 + nod, 2, 3, "W"); px(10, 37 + nod, "I");
  rect(16, 35 + nod, 2, 3, "W"); px(16, 37 + nod, "I");
  line(11, 46 + nod, 16, 47, "h"); ell(13, 49 + nod, 2, 2, "ghi");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return ox_cart_gissha_16bit;
},
function(){
const autogyro_16bit = (() => {
  // ジャイロコプター
  const S = 73, OX = 3, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const bob = R(2 * sin(ph));
  const y = v => v + bob;
  // 尾翼と尾部
  layer(() => seg(36, y(40), 56, y(37), 2.2, 1.5, "EFG"));
  layer(() => {
    poly([[50, y(42)], [57, y(27)], [64, y(26)], [61, y(38)], [58, y(43)]], (x, yy) => yy - y(0) < 31 ? "H" : x < 58 ? "d" : "b");
  });
  // 支柱
  layer(() => {
    seg(34, y(36), 31, y(16), 1.4, 1.4, "DEFG");
    seg(43, y(38), 32, y(22), 0.9, 0.9, "EF");
  });
  // 降着装置
  layer(() => {
    line(19, y(47), 14, y(55), "E"); line(30, y(47), 35, y(55), "E");
    line(20, y(47), 15, y(55), "F"); line(31, y(47), 36, y(55), "F");
    seg(12, y(52), 14, y(55), 1, 1, "E");
  });
  layer(() => { ell(14, y(56), 4.2, 4.2, "IJL"); ell(14, y(56), 1.4, 1.4, "G"); });
  layer(() => { ell(36, y(56), 4.2, 4.2, "IJL"); ell(36, y(56), 1.4, 1.4, "G"); });
  // 操縦者
  layer(() => {
    seg(27, y(36), 26, y(30), 4.5, 3.5, "tuvw");
    ell(24, y(25), 5.5, 5.5, "fghhi");
    rect(19, y(24), 4, 4, "m"); px(19, y(24), "I"); rect(19, y(23), 6, 1, "D");
  });
  layer(() => seg(28, y(31), 36, y(31), 2, 1.5, "H"));
  // 機体
  layer(() => {
    poly([[6, y(42)], [10, y(36)], [18, y(34)], [30, y(36)], [42, y(35)], [44, y(43)], [36, y(49)], [18, y(50)], [9, y(47)]], (x, yy) => {
      const v = yy - y(0);
      return v < 38 ? "e" : v < 43 ? "d" : v === 44 || v === 45 ? "H" : v < 48 ? "c" : "b";
    });
    poly([[13, y(36)], [18, y(30)], [20, y(35)]], "x");
    line(10, y(39), 15, y(37), "W");
  });
  // 推進プロペラ
  const s = Math.abs(sin(t * PI / 3));
  layer(() => {
    ell(47, y(38), 2.4, 9 + 6 * s, "DEFGH");
    rect(45, y(R(29 - 6 * s)), 5, 3, "h"); rect(45, y(R(45 + 6 * s)), 5, 3, "h");
    ell(46, y(38), 3, 3, "DEFG");
  });
  for (let k = 0; k < 3; k++) glint(51, y(31 + k * 6 + (t % 3)), "F");
  // 回転翼
  const a = t * PI / 8;
  const len = 27 * (0.45 + 0.55 * Math.abs(cos(a)));
  const tilt = sin(a) * 2.5;
  layer(() => {
    seg(31, y(13), 31 - len, y(13 - tilt), 1.8, 1.4, "DEFGH");
    seg(31, y(13), 31 + len, y(13 + tilt), 1.8, 1.4, "DEFGH");
    rect(R(31 - len), y(R(13 - tilt)) - 1, 4, 3, "h");
    rect(R(31 + len) - 3, y(R(13 + tilt)) - 1, 4, 3, "h");
  });
  layer(() => ell(31, y(13), 3, 2.6, "bcde"));
  for (let x = 12; x < 52; x += 6) glint(x + (t % 6), y(9), "G");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return autogyro_16bit;
},
function(){
const fish_creel_16bit = (() => {
  // 魚籠
  const S = 74, OX = 5, OY = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const flip = sin(t * PI / 4);
  // 腰紐の奥側
  layer(() => chain([[15, 43], [7, 40], [8, 31], [15, 29], [22, 30]], 1.6, 1.6, "tuv"));
  // 跳ねる小魚
  const jy = R(2 * sin(ph * 2));
  layer(() => {
    const tx = 50 + flip * 2, ty = 14 + flip * 5;
    poly([[39, 15 + jy], [tx, ty - 9 + jy], [tx - 3, ty + jy], [tx + 5, ty + 5 + jy], [39, 20 + jy]], (x, y) => y < ty + jy ? "G" : "F");
    chain([[21, 17 + jy], [27, 14 + jy], [33, 15 + jy], [41, 18 + jy]], 6, 2.6, "EFGHW");
    line(26, 11 + jy, 39, 16 + jy, "v");
    poly([[28, 10 + jy], [35, 4 + jy], [37, 12 + jy]], "F");
    poly([[29, 19 + jy], [35, 26 + jy], [36, 19 + jy]], "F");
  });
  rect(20, 13 + jy, 4, 4, "W"); rect(21, 14 + jy, 2, 2, "I");
  line(27, 12 + jy, 28, 19 + jy, "E"); line(16, 19 + jy, 19, 19 + jy, "D");
  // 籠の胴
  layer(() => {
    const half = y => y < 33 ? 12 - (y - 28) * 0.5 : y < 36 ? 9.5 : y < 50 ? 9.5 + 10.5 * sin((y - 36) / 14 * PI / 2) : 20 - (y - 50) * (y - 50) * 0.09;
    for (let y = 29; y <= 61; y++) {
      const h = half(y);
      for (let x = R(33 - h); x <= R(33 + h); x++) {
        const v = (x - 33) / h;
        const u = Math.floor((Math.asin(Math.max(-1, Math.min(1, v))) + 2) * 7);
        const weave = (u + Math.floor(y / 3)) % 2;
        let ramp = v < -0.55 ? "BC" : v < -0.1 ? "BC" : v < 0.45 ? "AB" : "zA";
        if (v > -0.55 && v < -0.2) ramp = "C4";
        let c = ramp[weave];
        if (y % 3 === 0 && weave === 0) c = "z";
        px(x, y, c);
      }
    }
  });
  // 口と底の縁
  layer(() => {
    seg(21, 29, 45, 29, 2, 2, "zABC");
    for (let x = 22; x < 45; x += 4) line(x, 28, x + 1, 30, "z");
  });
  layer(() => seg(19, 60, 47, 60, 2, 2, "yzAB"));
  layer(() => seg(23, 36, 43, 36, 1.4, 1.4, "yzA"));
  // 腰紐の手前
  layer(() => {
    chain([[15, 43], [25, 46], [40, 46], [52, 42]], 2, 2, "tuvw");
  });
  layer(() => {
    ell(46, 45, 3, 3, "tuvw");
    chain([[46, 47], [50 + R(sin(ph)), 53], [53 + R(sin(ph)), 57]], 1.5, 1.2, "tuv");
    seg(46, 47, 45, 55, 1.4, 1.2, "tuv");
  });
  // 水しぶき
  for (const [x0, y0, vx, off] of [[17, 24, -9, 0], [45, 27, 12, 8], [20, 27, -10, 16], [46, 26, 8, 4]]) {
    const u = ((t + off) % 24) / 24;
    const x = x0 + vx * u, y = y0 - 14 * u + 20 * u * u;
    glint(x, y, "w"); glint(x, y - 1, "x");
    if (u < 0.5) { glint(x + 1, y, "v"); glint(x, y + 1, "v"); }
  }
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return fish_creel_16bit;
},
function(){
const paste_brush_pail_16bit = (() => {
  // 刷毛とのり桶
  const S = 75, OX = 6, OY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const lift = R(5 - 5 * cos(ph));
  // 桶
  layer(() => ell(28, 37, 22, 7, "yzAB"));
  layer(() => {
    ell(28, 37, 19, 5, "GHHW");
    ell(26 + R(sin(ph) * 2), 38, 8, 2, "H");
    line(20, 36, 30, 35, "W");
  });
  layer(() => {
    for (let x = 6; x <= 50; x++) {
      const v = (x - 28) / 22.4;
      const rim = 37 + 7 * Math.sqrt(Math.max(0, 1 - v * v));
      const bot = 55 + 7 * Math.sqrt(Math.max(0, 1 - v * v * 1.25));
      for (let y = R(rim); y <= R(bot) - (Math.abs(v) > 0.85 ? 2 : 0); y++) {
        let c = v < -0.7 ? "B" : v < -0.3 ? "C" : v < 0.3 ? "B" : v < 0.7 ? "A" : "z";
        if ((x - 6) % 7 === 0) c = "z";
        const h = y - rim;
        if ((h >= 3 && h < 6) || (h >= 13 && h < 16)) c = v < -0.3 ? "G" : v < 0.4 ? "F" : "E";
        px(x, y, c);
      }
    }
  });
  // 刷毛
  const by = 34 - lift;
  layer(() => {
    seg(44, by - 14, 53, by - 21, 2.8, 3.2, "zABC4");
    px(51, by - 20, "y"); px(52, by - 19, "y");
  });
  layer(() => poly([[25, by - 11], [42, by - 19], [48, by - 8], [31, by]], (x, y) => x * 1 - (y - by) * 2 > 66 ? "A" : "B"));
  layer(() => poly([[29, by - 6], [47, by - 14], [49, by - 9], [31, by - 1]], (x) => x % 6 < 3 ? "A" : "z"));
  layer(() => {
    poly([[30, by - 1], [49, by - 10], [53, by - 1], [51, by], [50, by + 3], [47, by + 2], [46, by + 6], [43, by + 5], [42, by + 9], [39, by + 8], [37, by + 11], [32, by + 8]], (x, y) => {
      const s = (R(x * 2 - (y - by)) % 5 + 5) % 5;
      return s === 0 ? "F" : s === 1 ? "G" : s === 3 ? "W" : "H";
    });
  });
  // 毛先の糊
  if (by + 10 > 36) {
    layer(() => ell(34, 38, 11, 3.6, "GHW"));
  } else {
    layer(() => {
      ell(33, by + 7, 3.5, 2.5, "HW");
      ell(39, by + 6, 2.8, 2, "HW");
      const end = Math.min(37, by + 14 + R(sin(ph * 2) * 2));
      seg(34, by + 8, 34, end, 1.6, 1, "GHW");
      ell(34, end, 2, 2.4, "GHWW");
    });
  }
  const u = (t % 16) / 16;
  if (lift > 5) { glint(43, by + 6 + u * u * 16, "W"); glint(43, by + 7 + u * u * 16, "G"); }
  spark(16, 33, t % 24 < 12 ? 1 : 2, "W", "x");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return paste_brush_pail_16bit;
},
function(){
const flint_steel_16bit = (() => {
  // 火打ち石
  const S = 71, OX = 5, OY = -6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const c = t % 24;
  const gap = [9, 10, 11, 11, 10, 9, 6, 3, 0, 0, 1, 3, 4, 5, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9][c];
  const lit = c >= 9 && c < 22;
  // 麻くず
  layer(() => ell(32, 55, 19, 6, "fghi"));
  layer(() => {
    for (let k = 0; k < 26; k++) {
      const a = k * 2.4, x = 32 + cos(a) * (6 + (k % 5) * 2), y = 54 + sin(a) * (2 + k % 3);
      line(x, y, x + cos(a * 1.7) * 9, y + sin(a * 1.7) * 4, ["g", "h", "i", "B", "4"][k % 5]);
    }
  }, "f");
  // 火種と炎
  const size = lit ? [2, 3, 5, 7, 9, 10, 11, 11, 10, 8, 6, 4, 2][c - 9] : 0;
  if (size) {
    const w = R(sin(t * PI / 2) * 1.5);
    layer(() => {
      poly([[32 - size * 0.7, 53], [32 - size * 0.4, 52 - size * 0.6], [32 + w, 52 - size * 1.4], [32 + size * 0.35, 52 - size * 0.7], [32 + size * 0.7, 53], [32, 57]], "2");
      ell(32, 53, size * 0.45, size * 0.55, "34i");
    }, "1");
  } else {
    glint(32, 53, c < 9 && c > 6 ? "3" : "1"); glint(33, 53, "1");
  }
  // 火打ち石
  const gl = R(gap / 2);
  layer(() => {
    const p = [[6, 30], [11, 18], [21, 15], [30, 23], [28, 34], [18, 40], [9, 38]].map(q => [q[0] - gl + 1, q[1]]);
    poly(p, "D");
    poly([p[0], p[1], p[2], [19 - gl, 25]], "E");
    poly([p[1], p[2], [20 - gl, 20]], "F");
    poly([p[2], p[3], [19 - gl, 25]], "M");
    poly([[19 - gl, 25], p[3], p[4], p[5]], "L");
    poly([p[4], p[5], p[6], [19 - gl, 25]], "J");
    line(13 - gl, 19, 19 - gl, 17, "H"); line(20 - gl, 26, 23 - gl, 33, "M");
  });
  // 打ち金
  const ox = R(gap / 2) - 1;
  layer(() => {
    for (let y = 12; y <= 42; y++) {
      const v = (y - 27) / 15.4;
      const w = R(21 * Math.sqrt(Math.max(0, 1 - v * v)));
      for (let x = 0; x <= w; x++) {
        const q = x / 21;
        px(33 + ox + x, y, x < 2 ? "H" : x < 4 ? "F" : x > w - 2 ? "D" : q + v * 0.4 < 0.3 ? "F" : "E");
      }
    }
  });
  layer(() => ell(46 + ox, 27, 3.4, 5, "IJD"));
  line(39 + ox, 17, 46 + ox, 19, "G"); px(40 + ox, 16, "W");
  // 火花
  if (c >= 8 && c < 17) {
    const u = c - 8;
    for (let k = 0; k < 11; k++) {
      const a = k * 0.62 - 1.9 + (k % 2) * 0.3, sp = 2 + (k % 3);
      const x = 31 + cos(a) * sp * u * 0.9, y = 28 + sin(a) * sp * u * 0.7 + u * u * 0.3;
      glint(x, y, u < 3 ? "i" : "3"); glint(x - cos(a), y - sin(a), "2");
    }
    if (u < 3) spark(31, 28, 6 - u, "h", "2");
    if (u > 1 && u < 7) spark(31, 34 + u * 3, 1, "3", "2");
  }
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return flint_steel_16bit;
},
function(){
const sensitive_plant_16bit = (() => {
  // オジギソウ
  const S = 76, OX = 4, OY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const front = t < 24 ? t / 2 : (48 - t) / 2;
  // 土の盛り上がり
  layer(() => ell(34, 59, 20, 4, "yzAB"));
  // 茎
  layer(() => {
    chain([[34, 59], [33, 47], [34, 34], [32, 18]], 1.8, 1.2, "opq");
  });
  function frond(x0, y0, x1, y1, delay) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    line(x0, y0, x1, y1, "p");
    for (let k = 0; k < 6; k++) {
      const q = 1 - k * 0.16;
      const bx = x0 + dx * q, by = y0 + dy * q;
      const fold = Math.max(0, Math.min(1, (front - k - delay) / 3));
      const spread = 1.5 - fold * 1.2;
      const len = 7 - (k === 0 ? 2 : 0) - (k > 4 ? 1 : 0);
      for (const side of [-1, 1]) {
        const ex = bx + (ux * cos(spread) - side * uy * sin(spread)) * len;
        const ey = by + (uy * cos(spread) + side * ux * sin(spread)) * len;
        layer(() => seg(bx + (ex - bx) * 0.2, by + (ey - by) * 0.2, ex, ey, 1.7, 1.2, side < 0 ? "qrs" : "pqr"), "o");
      }
    }
    line(x0, y0, x0 + dx * 0.9, y0 + dy * 0.9, "q");
  }
  frond(33, 50, 8, 46, 0);
  frond(34, 49, 59, 47, 1);
  frond(33, 37, 10, 23, 1);
  frond(34, 36, 58, 25, 2);
  frond(32, 24, 26, 6, 2);
  // 桃色の丸い花
  function flower(x, y, r) {
    for (let k = 0; k < 18; k++) {
      const a = k * PI / 9 + 0.04 * sin(ph * 2 + k);
      const rr = r + (k % 2 ? 2.4 : 0.8);
      line(x, y, x + cos(a) * rr, y + sin(a) * rr, k % 2 ? "P" : "O");
      if (k % 2) glint(x + cos(a) * rr, y + sin(a) * rr, "Q");
    }
    layer(() => ell(x, y, r - 0.5, r - 0.5, "NOPPQ"), "N");
    px(x - 1, y - 2, "Q"); px(x + 1, y, "i"); px(x - 2, y + 1, "i");
  }
  const s = R(sin(ph));
  chain([[34, 34], [43, 17]], 0.8, 0.8, "p");
  flower(45 + s, 13, 5);
  chain([[33, 50], [23, 37]], 0.8, 0.8, "p");
  flower(22 - s, 36, 4);
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return sensitive_plant_16bit;
},
function(){
const balloon_vine_16bit = (() => {
  // フウセンカズラ
  const S = 74, OX = 3, OY = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  // 蔓
  const vine = [[4, 12], [13, 8], [23, 12], [34, 8], [45, 12], [55, 8], [63, 12]];
  layer(() => chain(vine, 1.5, 1.5, "pqr"));
  layer(() => {
    for (const [x, y, d] of [[13, 8, -1], [45, 12, 1]]) {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const a = k * 0.75, r = 4.5 - k * 0.38;
        pts.push([x + d * (4 + cos(a) * r), y + 6 + sin(a) * r]);
      }
      line(x, y, pts[0][0], pts[0][1], "q");
      for (let k = 0; k < 10; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], "q");
    }
  });
  function leaf(x, y, d) {
    layer(() => {
      poly([[x, y], [x + d * 3, y - 4], [x + d * 5, y - 1], [x + d * 11, y - 1], [x + d * 7, y + 2], [x + d * 8, y + 6], [x + d * 3, y + 4]], (xx, yy) => yy < y + 1 ? "r" : "q");
      line(x, y, x + d * 8, y, "p"); line(x, y, x + d * 6, y + 4, "p");
    });
  }
  leaf(22, 11, 1); leaf(55, 9, -1); leaf(8, 10, 1);
  function swing(x0, y0, len, off) {
    const a = 0.16 * sin(ph * 2 + off);
    const x = R(x0 + sin(a) * len), y = R(y0 + cos(a) * len);
    line(x0, y0, x, y, "q");
    return [x, y];
  }
  function balloon(x, y, r) {
    layer(() => {
      ell(x, y + r, r, r * 1.08, "qrssi");
      line(x, y + 1, x, y + r * 2 - 1, "q");
      for (const d of [-1, 1]) {
        line(x, y + 1, x + d * r * 0.62, y + r, "r");
        line(x + d * r * 0.62, y + r, x, y + r * 2 - 1, "q");
      }
      px(x - R(r * 0.55), y + R(r * 0.55), "W"); px(x - R(r * 0.55) + 1, y + R(r * 0.55) - 1, "i");
      px(x, y, "q"); px(x, y + R(r * 2.1), "p");
    });
  }
  let p = swing(14, 9, 14, 0); balloon(p[0], p[1], 8);
  p = swing(54, 9, 10, 2); balloon(p[0], p[1], 8);
  p = swing(27, 11, 29, 4); balloon(p[0], p[1], 7.5);
  p = swing(43, 11, 24, 1);
  const open = Math.max(0, Math.min(1, t < 24 ? (t - 8) / 6 : (40 - t) / 6));
  if (open < 0.1) balloon(p[0], p[1], 9);
  else {
    const x = p[0], y = p[1], s = R(open * 5);
    layer(() => {
      poly([[x - 1, y], [x - 7 - s, y + 5], [x - 8 - s, y + 12], [x - 2 - s, y + 17], [x - 4, y + 9]], (xx, yy) => yy < y + 8 ? "s" : "r");
      poly([[x + 1, y], [x + 7 + s, y + 5], [x + 8 + s, y + 12], [x + 2 + s, y + 17], [x + 4, y + 9]], (xx, yy) => yy < y + 8 ? "r" : "q");
    });
    const sy = y + 11 + R(open * 2);
    line(x, y, x, sy - 5, "s");
    layer(() => ell(x, sy, 5.5, 5.5, "IJLM"));
    for (const [dx, dy] of [[-3, -2], [-2, -2], [2, -2], [3, -2], [-3, -1], [-2, -1], [-1, -1], [1, -1], [2, -1], [3, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [0, 3]]) px(x + dx, sy + dy, "Y");
    if (open >= 1) spark(x + 10, sy + 9, t % 6 < 3 ? 1 : 2, "i", "h");
  }
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return balloon_vine_16bit;
},
function(){
const infusion_pump_16bit = (() => {
  // 輸液ポンプ
  const S = 72, OX = 1, OY = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  // 支柱と脚
  layer(() => {
    rect(45, 5, 3, 55, (x) => x === 45 ? "H" : x === 46 ? "F" : "E");
    seg(35, 7, 56, 7, 1.2, 1.2, "EFG");
    line(36, 8, 36, 10, "F"); line(55, 8, 55, 10, "F");
    seg(46, 56, 31, 61, 2, 1.6, "DEFG"); seg(46, 56, 60, 61, 2, 1.6, "DEFG");
  });
  layer(() => { ell(31, 62, 3, 2.6, "IJL"); ell(60, 62, 3, 2.6, "IJL"); ell(46, 61, 2.5, 2.5, "IJL"); });
  // 点滴バッグ
  layer(() => {
    poly([[51, 11], [60, 11], [62, 14], [61, 28], [58, 31], [53, 31], [50, 28], [49, 14]], (x, y) => y > 18 ? (x < 53 ? "x" : "w") : x < 53 ? "W" : "H");
    rect(52, 14, 6, 1, "F"); rect(52, 22, 4, 1, "v"); rect(52, 25, 4, 1, "v");
    rect(53, 32, 5, 4, "H"); px(55, 33 + Math.floor((t % 8) / 3), "v");
  });
  // 管
  layer(() => chain([[55, 36], [56, 46], [52, 55], [42, 55], [33, 51], [30, 46]], 1.4, 1.4, "xx"), "E");
  layer(() => chain([[12, 46], [9, 53], [13, 58], [22, 59], [26, 56]], 1.4, 1.4, "xx"), "E");
  for (let k = 0; k < 3; k++) {
    const u = ((t + k * 8) % 24) / 24;
    glint(55 + (u < 0.3 ? 1 : 1 - (u - 0.3) * 20), u < 0.3 ? 37 + u * 40 : u < 0.5 ? 49 + (u - 0.3) * 30 : 55 - (u - 0.5) * 14, "v");
  }
  // 本体
  layer(() => {
    rect(6, 17, 40, 31, (x, y) => y < 20 ? "W" : x > 42 || y > 44 ? "F" : x > 39 || y > 42 ? "G" : "H");
  });
  layer(() => { rect(10, 21, 31, 10, "o"); });
  for (let x = 0; x < 29; x++) {
    const u = (x + t / 2) % 12;
    const y = u < 2 ? 27 - u * 2 : u < 4 ? 23 + (u - 2) * 3 : u < 5 ? 29 - (u - 4) * 2 : 27;
    px(11 + x, y, "s");
    if (u >= 2 && u < 4) px(11 + x, y + 1, "r");
  }
  for (let k = 0; k < 3; k++) px(12 + k * 3, 22, k === Math.floor(t / 4) % 3 ? "s" : "q");
  // 回転部
  layer(() => ell(18, 39, 7, 7, "DEFG"));
  layer(() => ell(18, 39, 4.5, 4.5, "tuv"));
  for (let k = 0; k < 3; k++) {
    const a = ph * 2 + k * PI * 2 / 3;
    ell(18 + cos(a) * 3.8, 39 + sin(a) * 3.8, 1.6, 1.6, "FHW");
  }
  px(18, 39, "W");
  // 操作ボタン
  layer(() => rect(29, 34, 6, 4, "r"));
  layer(() => rect(37, 34, 5, 4, "d"));
  layer(() => rect(29, 41, 13, 3, "v"));
  px(30, 35, "s"); px(38, 35, "e"); line(31, 42, 39, 42, "x");
  glint(43, 19, t % 16 < 8 ? "r" : "q"); glint(42, 19, t % 16 < 8 ? "s" : "q");
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return infusion_pump_16bit;
},
function(){
const arm_sling_16bit = (() => {
  // 三角巾の腕つり
  const S = 74, OX = 3, OY = 5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const PAL = {
    K: "#251728",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62",
    f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a",
    j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0", n: "#ffeada",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a",
    t: "#1c2c5e", u: "#2a52a0", v: "#3b87d4", w: "#6cc4ee", x: "#c6f0ff",
    y: "#4a2418", z: "#733828", A: "#a0542c", B: "#cc7c3e", C: "#eeb066",
    D: "#3a3550", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff",
    I: "#17121f", J: "#2b2438", L: "#453a5a", M: "#6a5c82",
    N: "#a8346a", O: "#e0599a", P: "#ff94c0", Q: "#ffd0e2",
    R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0",
    V: "#d8c09a", X: "#f4e4c0", Y: "#fff8e4",
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070"
  };
  const RGB = {};
  for (const key in PAL) {
    const n = parseInt(PAL[key].slice(1), 16);
    RGB[key] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  let grid = new Array(S * S).fill("");
  const post = [];
  const R = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  function px(x, y, c) {
    x = R(x) + OX; y = R(y) + OY;
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) grid[y * S + x] = c;
  }
  function tone(ramp, v) {
    const k = Math.floor(v * ramp.length);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  // 球状の陰影つき楕円（ramp は暗い順。1文字ならベタ塗り）
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  // 太さが変わる丸い棒
  function seg(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.ceil(Math.max(y0, y1) + m); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.ceil(Math.max(x0, x1) + m); x++) {
        let q = ((x - x0) * dx + (y - y0) * dy) / len;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const rad = r0 + (r1 - r0) * q;
        const nx = (x - x0 - dx * q) / rad, ny = (y - y0 - dy * q) / rad, d = nx * nx + ny * ny;
        if (d > 1) continue;
        px(x, y, ramp.length === 1 ? ramp : tone(ramp, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function chain(pts, r0, r1, ramp) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, ramp);
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const tx = x + 0.01, ty = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目にも輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = grid;
    const top = grid = new Array(S * S).fill("");
    fn();
    grid = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) { post.push([R(x) + OX, R(y) + OY, c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c2 || c : c;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function put(i, c) {
      const p = RGB[c], o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (grid[i]) put(i, grid[i]);
        else if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) put(i, "K");
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) put(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(t, ph) {
  const s = R(sin(ph));
  // 胴と首
  layer(() => {
    poly([[9, 63], [10, 36], [15, 25], [26, 21], [38, 21], [48, 26], [53, 36], [55, 63]], (x, y) => x < 15 ? "v" : x > 46 ? "u" : y > 58 ? "u" : "v");
    line(15, 36, 14, 62, "u"); line(17, 26, 25, 23, "w");
  });
  layer(() => {
    rect(26, 14, 12, 9, (x) => x > 34 ? "k" : "l");
    poly([[26, 22], [38, 22], [32, 28]], "l");
  });
  layer(() => {
    ell(32, 10, 9, 7.5, "klmm");
  });
  layer(() => {
    ell(32, 5, 11, 4.5, "yzAB");
    ell(23, 9, 2.6, 4, "yzA"); ell(41, 9, 2.6, 4, "yz");
  });
  rect(27, 10, 3, 3, "I"); rect(35, 10, 3, 3, "I"); px(27, 10, "W"); px(35, 10, "W");
  px(26, 14, "P"); px(27, 14, "P"); px(37, 14, "P"); px(38, 14, "P"); line(30, 15, 34, 15, "j");
  // 肩紐
  layer(() => {
    seg(25, 22, 12 + s, 43, 2, 3, "FGHW");
    seg(39, 22, 49 + s, 38, 2, 3, "FGHW");
  });
  // 三角巾の袋
  layer(() => {
    poly([[8 + s, 40], [55 + s, 34], [50 + s, 49], [34 + s, 59], [28 + s, 58]], (x, y) => y > 52 ? "G" : x > 44 ? "G" : "H");
    line(12 + s, 43, 30 + s, 56, "F"); line(33 + s, 55, 50 + s, 41, "G");
    line(16 + s, 42, 30 + s, 52, "W");
  });
  // 包帯の腕
  layer(() => {
    chain([[52 + s, 37], [38 + s, 42], [22 + s, 40]], 6, 4.6, "VXYW");
    for (let x = 25; x < 50; x += 5) line(x + s, 37 - (x > 40 ? 1 : 0), x + 3 + s, 46, "V");
  });
  // 手
  layer(() => {
    ell(16 + s, 39, 5, 4.2, "klmn");
    for (let k = 0; k < 3; k++) seg(13 + s, 37 + k * 2.4, 8 + s, 37 + k * 2.4, 1.2, 1.2, "klm");
  });
  line(11 + s, 38, 15 + s, 38, "j"); line(11 + s, 41, 15 + s, 41, "j");
  // 手前のふち
  layer(() => {
    poly([[14 + s, 44], [33 + s, 48], [54 + s, 37], [50 + s, 49], [34 + s, 59], [28 + s, 58]], (x, y) => y > 53 ? "G" : x > 42 ? "G" : "H");
    line(16 + s, 45, 33 + s, 49, "W"); line(33 + s, 49, 52 + s, 39, "W"); line(32 + s, 57, 33 + s, 50, "F");
  });
  layer(() => ell(38, 23, 3.4, 2.8, "FGHW"));
  // 緑の十字
  const cy = R(15 + 2 * sin(ph * 2)), big = t % 16 < 8;
  layer(() => {
    rect(52, cy - 7, 5, 15, "r"); rect(47, cy - 2, 15, 5, "r");
    rect(53, cy - 6, 2, 13, "s"); rect(48, cy - 1, 13, 2, "s");
    rect(53, cy - 1, 2, 2, "W");
  }, "p");
  const rr = big ? 10 : 9;
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    glint(54 + dx * (rr - 4), cy + dy * (rr - 4), "s");
    if (big) glint(54 + dx * (rr - 3), cy + dy * (rr - 3), "r");
  }
}
  return function(frame = 0) {
    grid.fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * PI / 24);
    flush();
    return canvas;
  };
})();
return arm_sling_16bit;
}
]);
