window.pixelBatch("4341-16bit",[
function(){
const prosthetic_blade_leg_16bit = (() => {
  // 義足
  const S = 76, OX = 3, OY = 6;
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
  const b = Math.max(0, sin(ph * 2));
  const up = R(Math.max(0, -sin(ph * 2)) * 4);
  const sq = R(b * 5);
  const top = v => v + sq - up;
  // 接合ソケットと太もも
  layer(() => {
    seg(34, top(12), 33, top(15), 8.5, 9.5, "klmn");
  });
  layer(() => rect(22, top(8), 25, 5, (x) => x < 29 ? "w" : x < 40 ? "v" : "u"));
  layer(() => {
    poly([[23, top(13)], [44, top(13)], [40, top(28)], [28, top(28)]], (x) => x < 29 ? "M" : x < 33 ? "E" : x < 37 ? "L" : "J");
    line(29, top(15), 31, top(25), "F");
    rect(26, top(16), 15, 2, "c");
  });
  // 銀の接合部
  layer(() => rect(30, top(28), 9, 4, (x) => x < 33 ? "W" : x < 36 ? "G" : "E"));
  layer(() => ell(34, top(34), 5.5, 4, "DEFGW"));
  // 板ばね
  const pts = [[34, top(36)], [42 + sq * 0.6, top(41)], [45 + sq, 46 - up + R(sq * 0.5)], [39 + sq * 0.6, 53 - up], [28, 59 - up], [16, 60 - up]];
  layer(() => {
    chain(pts, 4.2, 2.4, "IJJLM");
    for (let k = 0; k < 4; k++) line(pts[k][0] - 1, pts[k][1] - 1, pts[k + 1][0] - 1, pts[k + 1][1] - 1, "E");
  });
  layer(() => {
    seg(14, 62 - up, 27, 61 - up, 1.4, 1.4, "23");
    for (let x = 15; x < 28; x += 3) px(x, 63 - up, "1");
  });
  layer(() => { ell(35, top(39), 2.4, 2.4, "EGW"); });
  // 速さの線
  for (const [y, len, off, c] of [[46, 12, 0, "w"], [52, 15, 5, "x"], [58, 9, 10, "w"], [39, 8, 3, "v"]]) {
    const x = 47 + ((t + off) % 12) / 2;
    for (let k = 0; k < len - 2; k++) {
      glint(x + k, y, c);
      if (k > 2 && k < len - 5) glint(x + k, y + 1, "v");
    }
  }
  for (const [y, len, off] of [[50, 8, 2], [56, 6, 8]]) {
    const x = 4 + ((t + off) % 12) / 2;
    for (let k = 0; k < len; k++) glint(x + k, y, "w");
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
return prosthetic_blade_leg_16bit;
},
function(){
const medicated_patch_16bit = (() => {
  // 湿布
  const S = 71, OX = 2, OY = 4;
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
  const lift = R(sin(ph) * 2);
  // 台紙
  layer(() => {
    poly([[5, 36], [42, 22], [62, 45], [25, 61]], (x, y) => y > 52 ? "V" : "X");
    line(8, 37, 42, 24, "Y");
    for (let k = 0; k < 4; k++) line(33 + k * 6, 51 - k * 2, 37 + k * 6, 54 - k * 2, "V");
  });
  // 貼り薬
  layer(() => poly([[7, 36], [31, 27], [50, 46], [25, 57]], "F"));
  layer(() => poly([[7, 34], [31, 25], [50, 44], [25, 55]], (x, y) => (x % 4 === 0 && y % 4 === 0) ? "G" : x + y < 62 ? "W" : "H"));
  // めくれた部分（裏の水色の薬面）
  layer(() => {
    poly([[24, 28], [28, 14 + lift], [38, 6 + lift], [57, 22 + lift], [52, 33 + lift], [43, 40]], (x, y) => {
      const d = x - y;
      return d < 8 ? "v" : d < 16 ? "w" : d < 22 ? "x" : "w";
    });
    line(29, 17 + lift, 38, 9 + lift, "x");
  });
  layer(() => chain([[38, 6 + lift], [48, 14 + lift], [57, 22 + lift]], 2, 2, "FGHW"));
  // 薬面の光
  const u = (t % 24) * 1.2;
  for (let k = 0; k < 9; k++) {
    const x = 28 + u + k * 0.7, y = 17 + lift + k * 1.6;
    if (x < 52 && y < 36) { glint(x, y, "W"); glint(x + 1, y, "x"); }
  }
  spark(45, 25 + lift, t % 16 < 8 ? 2 : 3, "x", "w");
  // 冷気の線
  for (const [bx, by, off] of [[9, 24, 0], [16, 20, 8], [55, 12, 16]]) {
    const rise = ((t + off) % 24) / 4;
    for (let k = 0; k < 13; k++) {
      const y = by - rise - k + 4, x = bx + R(sin(k * 0.6 + ph * 3 + off) * 2);
      if (y > 2) { glint(x, y, k < 9 ? "w" : "x"); glint(x + 1, y, "v"); }
    }
  }
  // 雪の結晶
  const sx = 56, sy = R(52 + sin(ph * 2) * 2);
  for (let k = -4; k <= 4; k++) {
    glint(sx + k, sy, "w"); glint(sx, sy + k, "w");
    if (Math.abs(k) < 4) { glint(sx + k, sy + k, "v"); glint(sx + k, sy - k, "v"); }
  }
  glint(sx, sy, "W");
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
return medicated_patch_16bit;
},
function(){
const pompadour_hair_16bit = (() => {
  // リーゼント頭
  const S = 74, OX = 2, OY = 4;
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
  const b = R(sin(ph * 2) * 2);
  // 首と襟
  layer(() => seg(43, 44, 45, 55, 7.5, 8, "jklm"));
  layer(() => {
    poly([[24, 63], [30, 55], [39, 52], [45, 56], [53, 51], [60, 55], [63, 63]], (x, y) => x < 33 ? "L" : x > 52 ? "I" : "J");
    line(37, 54, 45, 58, "H"); line(45, 58, 53, 53, "H");
  });
  // 頬と顔の輪郭
  layer(() => {
    ell(33, 37, 12, 13, "jklmm");
    seg(23, 38, 20, 40, 2, 1.4, "klm");
  });
  line(24, 34, 28, 33, "I"); px(25, 36, "I"); px(25, 37, "I"); line(24, 45, 27, 45, "a");
  // 後頭部
  layer(() => {
    ell(43, 31, 17, 17, "IIJJL");
    poly([[33, 22], [42, 34], [40, 44], [50, 48], [57, 42], [58, 30]], "J");
    poly([[33, 28], [38, 30], [37, 40], [34, 39]], "J");
  });
  for (const [x0, y0] of [[44, 22], [48, 28], [50, 35]]) chain([[x0 - 8, y0 - 3], [x0 + 3, y0], [x0 + 7, y0 + 9]], 0.7, 0.7, "L");
  // 耳
  layer(() => ell(41, 39, 4, 5.5, "jklm"));
  px(40, 38, "j"); px(40, 39, "j"); px(41, 41, "j");
  // 前へ突き出したリーゼント
  layer(() => {
    chain([[45, 21], [33, 16 + b * 0.4], [20, 14 + b]], 10, 10, "IJLM");
    ell(17, 18 + b, 11, 10, "IJJLM");
  });
  layer(() => {
    chain([[50, 17], [36, 9 + b * 0.5], [21, 8 + b], [11, 13 + b], [10, 21 + b], [16, 25 + b], [21, 22 + b]], 2.6, 1.6, "JLME");
  });
  chain([[45, 25], [30, 23 + b * 0.6], [22, 26 + b]], 0.8, 0.8, "M");
  chain([[44, 19], [30, 15 + b * 0.6], [18, 15 + b], [15, 19 + b]], 0.8, 0.8, "M");
  line(22, 9 + b, 33, 9 + b, "F"); line(16, 11 + b, 20, 10 + b, "H");
  // 光沢の星
  const stars = [[24, 8], [40, 14], [13, 17], [52, 26]];
  const n = Math.floor(t / 12), k = t % 12;
  spark(stars[n][0], stars[n][1] + (n < 3 ? b : 0), k < 3 ? k + 1 : k > 8 ? 12 - k : 4, "H", "w");
  glint(stars[(n + 2) % 4][0], stars[(n + 2) % 4][1], "W");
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
return pompadour_hair_16bit;
},
function(){
const pointed_elf_ear_16bit = (() => {
  // とがった長い耳
  const S = 75, OX = 5, OY = 5;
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
  const tw = c === 6 || c === 9 ? 2 : c === 7 || c === 8 ? 4 : c === 10 ? 1 : 0;
  const sw = R(sin(ph * 2) * 3);
  // 金髪の奥の房
  layer(() => chain([[18, 8], [10, 18], [9, 34], [13, 48], [8 + sw, 61]], 6, 1.5, "fgh"));
  // 耳
  layer(() => {
    poly([[20, 28], [29, 23], [38, 19], [50, 12 - tw], [61, 5 - tw], [55, 19 - tw], [49, 29], [43, 37], [38, 46], [34, 52], [27, 53], [22, 48], [18, 38]], (x, y) => x + y < 55 ? "n" : y > 46 ? "k" : x + y > 76 ? "l" : "m");
  });
  chain([[23, 33], [30, 27], [41, 23], [52, 15 - tw]], 1.6, 1, "kl");
  poly([[27, 34], [33, 29], [45, 24], [49, 19 - tw], [47, 27], [40, 35], [36, 43], [31, 41]], (x, y) => x + y < 68 ? "k" : "l");
  chain([[28, 34], [34, 32], [36, 37], [33, 44]], 1.7, 1.2, "jkl");
  chain([[24, 38], [26, 44], [30, 47]], 1.5, 1.5, "lmn");
  line(33, 30, 43, 25, "j");
  // 手前の金髪の房
  layer(() => chain([[9, 6], [18, 10], [19, 22], [15, 34], [19, 45], [17 - sw / 2, 56]], 5.5, 1, "fghhi"));
  layer(() => chain([[9, 8], [6, 22], [6 + sw / 2, 34]], 3.5, 1, "fghi"));
  chain([[11, 8], [17, 14], [16, 26]], 0.7, 0.7, "i");
  // 耳飾り
  const ex = 30 + sw, ey = 61;
  layer(() => {
    for (let k = 0; k <= 10; k++) {
      const a = k * PI * 2 / 10;
      px(29 + cos(a) * 2, 52 + sin(a) * 2.5, "h");
    }
    line(29, 54, ex, ey - 6, "g");
  }, "f");
  layer(() => {
    poly([[ex, ey - 7], [ex + 6, ey - 2], [ex, ey + 3], [ex - 6, ey - 2]], (x, y) => y < ey - 2 ? (x < ex ? "x" : "w") : (x < ex ? "v" : "u"));
  });
  px(ex - 2, ey - 3, "W"); px(ex - 1, ey - 4, "W");
  if (t % 16 < 8) spark(ex + 7, ey - 6, t % 16 < 4 ? 1 : 2, "x", "w");
  spark(52, 38, c < 12 ? 1 : 2, "i", "h");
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
return pointed_elf_ear_16bit;
},
function(){
const fox_shadow_hand_16bit = (() => {
  // 手影絵のキツネ
  const S = 74, OX = 5, OY = 6;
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
  const open = R((1 - cos(ph * 3)) * 3);
  // 影
  const sx = -3, sy = -2;
  layer(() => {
    const S1 = (x0, y0, x1, y1, r0, r1) => seg(x0 + sx, y0 + sy, x1 + sx, y1 + sy, r0, r1, "M");
    S1(24, 24, 36, 38, 9, 10);
    S1(24, 22, 8, 27, 6, 2.5);
    S1(24, 30, 10, 34 + open * 1.4, 4, 2);
    S1(22, 20, 15, 4, 4.5, 1);
    S1(33, 21, 39, 3, 5, 1);
    S1(34, 36, 40, 46, 8, 8);
    px(22 + sx, 21 + sy, "i"); px(23 + sx, 21 + sy, "i");
  }, "L");
  // 腕と袖
  layer(() => seg(48, 47, 53, 54, 7, 7, "klmn"));
  layer(() => poly([[43, 56], [56, 43], [60, 49], [59, 59], [48, 59]], (x, y) => x + y < 103 ? "w" : x + y < 109 ? "v" : "u"));
  // 小指
  layer(() => chain([[46, 37], [50, 24], [52, 13]], 3.2, 2.4, "jklm"));
  // 下あごの指（親指）
  layer(() => chain([[45, 48], [32, 48 + open * 0.5], [19, 42 + open]], 4.5, 2.8, "jklmn"));
  // 薬指
  layer(() => chain([[42, 39], [30, 40], [17, 39 + open * 0.6]], 4, 2.6, "jklm"));
  // 手の甲
  layer(() => ell(43, 40, 10, 11, "jklmmn"));
  // 中指
  layer(() => chain([[43, 33], [30, 31], [16, 36]], 4.6, 2.8, "jklmn"));
  // 人差し指
  layer(() => chain([[39, 34], [34, 23], [32, 11]], 4, 2.5, "jklmn"));
  line(31, 13, 32, 11, "Q"); line(52, 14, 52, 13, "Q");
  line(33, 23, 36, 22, "j"); line(48, 24, 51, 25, "j"); line(29, 29, 29, 33, "j");
  px(17, 34, "n"); px(16, 34, "n");
  // 指先が触れる印
  if (open < 2) spark(12, 39, 1, "i", "h");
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
return fox_shadow_hand_16bit;
},
function(){
const wave_machine_16bit = (() => {
  // 波動実験機
  const S = 75, OX = 3, OY = 1;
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
  // 台と支柱
  layer(() => {
    rect(5, 32, 3, 27, (x) => x === 5 ? "G" : "E");
    rect(60, 32, 3, 27, (x) => x === 60 ? "F" : "D");
  });
  layer(() => {
    rect(4, 58, 60, 5, (x, y) => y === 58 ? "C" : y === 62 ? "z" : x % 13 < 2 ? "A" : "B");
  });
  const info = [];
  for (let i = 0; i < 9; i++) {
    const a = ph * 2 - i * 0.72;
    info.push({ x: 9 + i * 6, y: R(31 + sin(a) * 18), c: ["abcde", "123 4".replace(" ", ""), "fghi", "opqrs", "tuvwx", "NOPQ"][i % 6] });
  }
  layer(() => seg(5, 33, 63, 33, 2, 2, "DEFGH"));
  for (const p of info) {
    layer(() => seg(p.x + 2, 33, p.x, p.y, 1, 1, "FG"));
    layer(() => ell(p.x, p.y, 3.6, 3.6, p.c));
    px(p.x - 1, p.y - 2, "W");
    px(p.x + 2, 33, "J");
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
return wave_machine_16bit;
},
function(){
const insect_specimen_box_16bit = (() => {
  // 昆虫標本箱
  const S = 69, OX = 0, OY = 0;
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
  // 木箱
  layer(() => rect(5, 9, 58, 51, (x, y) => y < 11 || x < 7 ? "C" : y > 57 || x > 60 ? "z" : (x + y * 3) % 11 < 2 ? "A" : "B"));
  layer(() => rect(10, 14, 48, 41, (x, y) => y < 16 || x < 12 ? "V" : (x * 7 + y * 3) % 17 === 0 ? "X" : "Y"));
  // 青い蝶
  const f = R(sin(ph * 2) * 1);
  for (const d of [-1, 1]) {
    layer(() => {
      poly([[24, 27], [24 + d * 6, 18 - f], [24 + d * 13, 17 - f], [24 + d * 11, 25], [24 + d * 6, 29]], "v");
      poly([[24, 28], [24 + d * 9, 30], [24 + d * 9, 35 + f], [24 + d * 4, 37], [24, 32]], "u");
      ell(24 + d * 8, 22, 3.5, 3, "vwx");
      ell(24 + d * 5, 32, 2, 2, "vw");
      px(24 + d * 11, 19 - f, "H"); px(24 + d * 7, 34, "h");
    });
  }
  layer(() => seg(24, 23, 24, 34, 1.5, 1, "IJL"));
  line(23, 22, 20, 17, "J"); line(25, 22, 28, 17, "J");
  // 緑の甲虫
  for (const d of [-1, 1]) {
    line(47, 22, 47 + d * 8, 18, "J"); line(47, 27, 47 + d * 9, 27, "J"); line(47, 30, 47 + d * 8, 35, "J");
  }
  layer(() => ell(47, 29, 6, 7.5, "opqrs"));
  layer(() => ell(47, 21, 4, 3, "opqr"));
  line(47, 24, 47, 35, "o"); px(44, 26, "W"); px(44, 27, "U"); px(50, 27, "U");
  line(45, 18, 43, 16, "J"); line(49, 18, 51, 16, "J");
  // 蜻蛉
  for (const d of [-1, 1]) {
    layer(() => {
      seg(34 + d * 2, 43, 34 + d * 18, 39 - f, 1.5, 2.8, "wxHW");
      seg(34 + d * 2, 46, 34 + d * 16, 49 + f, 1.5, 2.6, "vwxH");
    }, "v");
    line(34 + d * 4, 43, 34 + d * 17, 39 - f, "w"); line(34 + d * 4, 46, 34 + d * 15, 49 + f, "w");
  }
  layer(() => {
    seg(34, 43, 34, 53, 1.6, 1, "abcd");
    ell(34, 42, 2.6, 2.6, "bcde");
    ell(32, 40, 1.6, 1.6, "qrs"); ell(36, 40, 1.6, 1.6, "qrs");
  });
  for (let y = 46; y < 53; y += 2) px(34, y, "a");
  // 留め針とラベル
  for (const [x, y] of [[24, 26], [47, 26], [34, 44]]) { px(x, y, "W"); px(x + 1, y - 1, "F"); px(x, y - 1, "H"); }
  rect(20, 39, 9, 2, "V"); line(21, 39, 26, 39, "E"); rect(43, 39, 9, 2, "V"); line(44, 39, 49, 39, "E");
  // 金具
  layer(() => rect(30, 56, 9, 4, (x, y) => y === 56 ? "i" : x > 35 ? "g" : "h"));
  // ガラスの反射
  const u = t * 2 - 10;
  for (let y = 15; y < 54; y++) {
    for (const [off, w] of [[0, 3], [6, 1]]) {
      for (let k = 0; k < w; k++) {
        const x = 12 + u + off + k - R((y - 15) * 0.6) + 8;
        if (x > 11 && x < 57 && (x + y) % 2 === 0) glint(x, y, "W");
      }
    }
  }
  if (t % 24 < 10) spark(t < 24 ? 15 : 52, t < 24 ? 19 : 46, t % 24 < 5 ? 2 : 1, "x", "w");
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
return insect_specimen_box_16bit;
},
function(){
const ant_farm_16bit = (() => {
  // アリの巣観察ケース
  const S = 74, OX = 3, OY = 3;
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
  // 透明ケース
  layer(() => rect(5, 9, 58, 50, (x, y) => y < 12 ? "x" : "w"));
  layer(() => rect(8, 12, 52, 44, (x, y) => {
    if (y < 19 + R(sin(x * 0.35) * 1.2)) return (x + y) % 19 < 3 ? "W" : "x";
    const n = (x * 13 + y * 7 + (x * y) % 5) % 23;
    return n < 2 ? "4" : n < 5 ? "B" : y > 45 ? "B" : "C";
  }));
  // 通路と部屋
  const main = [[20, 18], [22, 27], [33, 31], [34, 40], [24, 46], [19, 49]];
  const side = [[33, 31], [44, 27], [50, 34], [48, 46], [40, 50]];
  layer(() => {
    chain(main, 3, 3, "z");
    chain(side, 3, 3, "z");
    ell(19, 49, 8, 4.5, "z");
    ell(40, 50, 8, 4, "z");
    ell(50, 34, 6, 4.5, "z");
    ell(15, 31, 5, 3.5, "z"); chain([[22, 29], [15, 31]], 2.2, 2.2, "z");
  }, "A");
  chain(main, 1.3, 1.3, "y"); chain(side, 1.3, 1.3, "y");
  for (const [x, y] of [[15, 32], [17, 50], [21, 51], [42, 51], [39, 51], [52, 36]]) { rect(x, y, 2, 2, "X"); px(x, y, "Y"); }
  // 蟻
  function ant(path, u, carry) {
    const n = path.length - 1;
    const go = u < 0.5 ? u * 2 : 2 - u * 2;
    const k = Math.min(n - 1, Math.floor(go * n)), q = go * n - k;
    const a = path[k], b = path[k + 1];
    const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) * (u < 0.5 ? 1 : -1);
    dx /= L; dy /= L;
    const step = t % 4 < 2 ? 1 : -1;
    for (const m of [-2, 0, 2]) {
      for (const s of [-1, 1]) glint(x + dx * (m + step * s * 0.5) - dy * s * 2.6, y + dy * (m + step * s * 0.5) + dx * s * 2.6, "I");
    }
    for (const [d, r] of [[-4, 2], [0, 1], [3.5, 1.5]]) {
      const cx = R(x + dx * d), cy = R(y + dy * d);
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= r * r) glint(cx + i, cy + j, "I");
    }
    glint(x + dx * -3 - 1, y + dy * -3 - 1, "M");
    if (carry) { const gx = x + dx * 6, gy = y + dy * 6; glint(gx, gy, "Y"); glint(gx + 1, gy, "i"); glint(gx, gy + 1, "h"); glint(gx + 1, gy + 1, "g"); }
  }
  ant(main, t / 48, t < 24);
  ant(side, ((t + 16) % 48) / 48, ((t + 16) % 48) >= 24);
  ant([[12, 16], [28, 16], [44, 17], [55, 15]], ((t + 30) % 48) / 48, true);
  // ふたと台
  layer(() => rect(4, 6, 60, 5, (x, y) => y === 6 ? "w" : x > 58 ? "u" : "v"));
  layer(() => rect(3, 57, 62, 5, (x, y) => y === 57 ? "w" : y === 61 ? "t" : "u"));
  for (let x = 24; x < 46; x += 4) px(x, 8, "t");
  for (let k = 0; k < 9; k++) { glint(10, 22 + k, "x"); if (k < 4) glint(12, 22 + k, "x"); }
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
return ant_farm_16bit;
},
function(){
const hand_generator_16bit = (() => {
  // 手回し発電機
  const S = 76, OX = 3, OY = 1;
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
  const a = ph * 2;
  const on = 0.5 + 0.5 * sin(ph * 4);
  // 導線
  layer(() => chain([[24, 50], [26, 59], [38, 62], [48, 58], [49, 40]], 1.3, 1.3, "bcd"), "K");
  layer(() => chain([[34, 50], [38, 56], [46, 54], [55, 40]], 1.3, 1.3, "IJL"), "K");
  // 透明な箱
  layer(() => rect(17, 23, 27, 29, (x, y) => y < 26 ? "U" : x > 40 || y > 48 ? "S" : "T"));
  rect(20, 27, 21, 21, "R");
  // 歯車
  function gear(cx, cy, r, n, rot, ramp) {
    layer(() => {
      for (let k = 0; k < n; k++) {
        const g = rot + k * PI * 2 / n;
        seg(cx + cos(g) * (r - 1), cy + sin(g) * (r - 1), cx + cos(g) * (r + 1.6), cy + sin(g) * (r + 1.6), 1.2, 1, ramp);
      }
      ell(cx, cy, r, r, ramp);
    });
    ell(cx, cy, r * 0.35, r * 0.35, "J");
    px(cx + cos(rot) * r * 0.65, cy + sin(rot) * r * 0.65, "J");
    px(cx - cos(rot) * r * 0.65, cy - sin(rot) * r * 0.65, "J");
  }
  gear(28, 34, 6, 8, a, "fghi");
  gear(36, 42, 4, 6, -a * 1.5, "EFGW");
  line(21, 28, 25, 28, "U"); px(21, 29, "U");
  // ハンドル
  const hx = 11 + cos(a) * 5, hy = 37 + sin(a) * 11;
  layer(() => seg(17, 37, 11, 37, 2, 2, "DEFG"));
  layer(() => seg(11, 37, hx, hy, 2.6, 2.4, "EFGHW"));
  layer(() => ell(11, 37, 2.6, 2.6, "DEGW"));
  layer(() => ell(hx, hy, 3.8, 3.8, "12344"));
  layer(() => { rect(19, 52, 6, 3, "J"); rect(36, 52, 6, 3, "J"); });
  // 豆電球
  const lit = on > 0.3;
  layer(() => {
    rect(46, 35, 12, 5, (x, y) => y === 37 ? "F" : x < 50 ? "H" : x < 54 ? "G" : "E");
    rect(48, 32, 8, 3, "g");
  });
  layer(() => {
    ell(52, 23, 9, 10, lit ? "ghiiW" : "FGHHW");
    rect(49, 30, 7, 3, lit ? "h" : "G");
  });
  line(50, 31, 50, 25, "f"); line(54, 31, 54, 25, "f");
  line(50, 25, 51, 22, lit ? "2" : "E"); line(51, 22, 52, 25, lit ? "2" : "E");
  line(52, 25, 53, 22, lit ? "2" : "E"); line(53, 22, 54, 25, lit ? "2" : "E");
  px(48, 18, "W"); px(47, 19, "W"); px(47, 20, "W");
  if (lit) {
    const len = on > 0.75 ? 5 : 3;
    for (const g of [-PI, -PI * 0.75, -PI * 0.5, -PI * 0.25, 0]) {
      for (let k = 0; k < len; k++) {
        const x = 52 + cos(g) * (12 + k * 0.8), y = 23 + sin(g) * (12 + k * 0.8);
        glint(x, y, k < 2 ? "h" : "3");
      }
    }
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
return hand_generator_16bit;
},
function(){
const scottish_kilt_16bit = (() => {
  // キルト
  const S = 74, OX = 5, OY = 3;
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
  const s = sin(ph * 2);
  // ひだのある布
  layer(() => {
    for (let y = 14; y <= 58; y++) {
      const q = (y - 14) / 44;
      const hw = 17 + q * 11;
      const sway = s * q * q * 3;
      for (let x = R(32 - hw + sway); x <= R(32 + hw + sway); x++) {
        const v = (x - 32 - sway) / hw;
        const u = (v + 1) * 4 + q * q * s * 0.35;
        const fold = u - Math.floor(u);
        const hem = 55 + R(fold * 3);
        if (y > hem) continue;
        const tu = Math.floor(v * hw / (hw / 17) + 34), tv = y;
        const gx = (tu + 2) % 11, gy = tv % 11;
        const dark = fold < 0.22, light = fold > 0.68;
        let c = dark ? "a" : light ? "d" : "c";
        const vg = gx < 4, hg = gy < 4;
        if (vg && hg) c = dark ? "o" : "p";
        else if (vg || hg) c = dark ? "o" : light ? "r" : "q";
        if (gx === 7 || gy === 7) c = dark ? "g" : (vg || hg) && light ? "i" : "h";
        if (gx === 2 || gy === 2) c = dark ? "I" : "o";
        if (fold < 0.09) c = "a";
        px(x, y, c);
      }
    }
  });
  // ベルト
  layer(() => rect(14, 9, 37, 7, (x, y) => y === 9 ? "A" : y === 15 ? "y" : "z"));
  layer(() => {
    rect(27, 8, 11, 9, (x, y) => y < 10 || x < 29 ? "i" : "h");
    rect(30, 11, 5, 3, "z"); px(32, 12, "G");
  });
  for (const x of [18, 22, 42, 46]) px(x, 12, "h");
  // 小革袋の鎖
  line(16, 16, 25, 29, "F"); line(48, 16, 39, 29, "F");
  for (let k = 0; k < 5; k++) { px(17 + k * 2, 17 + k * 3 - 1, "H"); px(47 - k * 2, 17 + k * 3 - 1, "H"); }
  const sway = R(s), bounce = t % 12 < 6 ? 0 : 1;
  // 小革袋
  layer(() => {
    ell(32 + sway, 37, 10, 10, "yzAAB");
    rect(23 + sway, 29, 19, 8, "z");
  });
  layer(() => {
    poly([[22 + sway, 27], [43 + sway, 27], [42 + sway, 33], [32 + sway, 37], [23 + sway, 33]], (x, y) => y < 29 ? "G" : x < 30 + sway ? "B" : "A");
    ell(32 + sway, 33, 2, 2, "ghi");
  });
  // 房飾り
  for (const d of [-6, 0, 6]) {
    const tx = 32 + sway + d + R(sin(ph * 4 + d) * 1), ty = 43 + bounce + (d === 0 ? 1 : 0);
    line(32 + sway + d, 37, tx, ty, "F");
    layer(() => {
      rect(tx - 1, ty - 1, 3, 2, "G");
      poly([[tx - 1, ty + 1], [tx + 2, ty + 1], [tx + 3, ty + 8], [tx - 2, ty + 8]], (x) => x < tx ? "Y" : x > tx ? "V" : "X");
      line(tx, ty + 4, tx, ty + 7, "V");
    });
  }
  // 大きな留め針
  const p = R(s * 1.5);
  layer(() => {
    seg(47 + p, 34, 50 + p, 52, 1.3, 1, "EGHW");
    ell(47 + p, 32, 3, 3, "DFGHW");
  });
  px(47 + p, 32, "v"); px(46 + p, 31, "x");
  if (t % 24 < 10) spark(49 + p, 40, t % 24 < 5 ? 1 : 2, "H", "i");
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
return scottish_kilt_16bit;
}
]);
