window.pixelBatch("5951-8bit",[
function(){
const canal_city_8bit = (() => {
  // 水の都の運河　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    rect(2, 3, 18, 10, "E");
    rect(2, 3, 18, 2, "D");
    rect(8, 4, 4, 1, "W");
    // 色壁の家並み
    rect(7, 8, 4, 5, "o"); rect(7, 7, 4, 1, "c");
    rect(11, 9, 4, 4, "R"); rect(11, 8, 4, 1, "c");
    rect(2, 7, 5, 6, "i"); rect(2, 6, 5, 1, "c"); rect(3, 5, 3, 1, "d");
    rect(15, 6, 5, 7, "Y"); rect(15, 5, 5, 1, "c"); rect(16, 4, 3, 1, "d");
    for (const [x, y] of [[3, 8], [5, 8], [3, 10], [5, 10], [8, 9], [13, 10], [16, 7], [18, 7], [16, 9], [18, 9]]) put(x, y, "A");
    // 石の小橋
    line(3, 12, 7, 10, "x"); line(7, 10, 14, 10, "x"); line(14, 10, 18, 12, "x");
    rect(7, 11, 8, 2, "3"); rect(3, 12, 4, 1, "3"); rect(15, 12, 4, 1, "3");
    rect(9, 11, 4, 1, "1"); rect(8, 12, 6, 1, "D");
    // 水面と映り込み
    rect(2, 13, 18, 7, "B");
    const wob = k => Math.round(Math.sin(k * 1.7 - ph * 2) * 0.8);
    rect(3 + wob(0), 14, 3, 1, "h"); rect(16 + wob(0), 14, 3, 1, "X");
    rect(8 + wob(1), 14, 2, 1, "n"); rect(12 + wob(1), 14, 2, 1, "R");
    rect(3 + wob(2), 16, 3, 1, "g"); rect(16 + wob(2), 16, 3, 1, "X");
    rect(7 + wob(3), 15, 8, 1, "2");
    for (let k = 0; k < 5; k++) {
      const x = 3 + ((k * 7 + Math.floor(f / 4)) % 15);
      rect(x, 15 + (k % 3) * 2, 2, 1, k & 1 ? "D" : "C");
    }
    // 舟の舳先が横切る
    const bx = Math.round(20 - f * 36 / N);
    clip(2, 3, 19, 19);
    part(() => {
      rect(bx + 1, 17, 11, 2, "1");
      rect(bx + 1, 17, 11, 1, "o");
      line(bx, 17, bx - 1, 14, "4"); put(bx - 2, 14, "4");
      rect(bx + 5, 15, 4, 2, "c"); rect(bx + 5, 15, 4, 1, "d");
    });
    // 鳩
    for (let k = 0; k < 2; k++) {
      const x = 3 + Math.floor((f * 17 / N + k * 9) % 17), y = 4 + k * 2;
      const up = ((f >> 1) + k) & 1;
      put(x, y, "W"); put(x - 1, y, "W"); put(x + 1, y, "n");
      put(x - 1, y + (up ? -1 : 1), "3");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return canal_city_8bit;
},
function(){
const gravity_panel_8bit = (() => {
  // 重力反転の床板　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.007, ly = y + 0.013;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, flip) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  function get(x, y) {
    x = Math.round(x); y = Math.round(y);
    return x < 0 || y < 0 || x >= S || y >= S ? "" : g[y * S + x];
  }
  // 輪郭を付けない光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const t = (f + 22) % N;
    poly([[4, 13], [18, 13], [20, 17], [2, 17]], "H");
    rect(4, 13, 14, 1, "J");
    rect(2, 17, 18, 1, "I"); rect(2, 18, 18, 2, "G");
    const run = (t % 24) / 24;
    [[6, -1], [11, 1], [16, -1]].forEach(([x, dir], i) => {
      const c = (run * 3 | 0) === i ? "p" : "J";
      const tip = dir < 0 ? 14 : 16, mid = 15, base = dir < 0 ? 16 : 14;
      put(x, tip, c); put(x - 1, mid, c); put(x + 1, mid, c); put(x - 2, base, c); put(x + 2, base, c);
    });
    // 走る光
    const sx = Math.round(2 + run * 22);
    for (let y = 14; y < 17; y++) { const x = sx - (y - 13); if (get(x, y) === "H") put(x, y, "I"); }
    for (let k = 0; k < 4; k++) put(3 + k * 5, 18, ((k + (t / 6 | 0)) % 2) ? "E" : "B");
    // 浮かぶ小石
    const stones = [[4, 10, 4, 0, 0], [8, 11, 2, 6, 1], [13, 10, 3, 14, 0], [17, 11, 3, 20, 1]];
    stones.forEach(([x, base, top, lag, small]) => {
      const u = ((t - lag + N) % N) / N;
      let h;
      if (u < 0.45) { const v = u / 0.45; h = v * v * (3 - 2 * v); }
      else if (u < 0.65) h = 1;
      else if (u < 0.85) { const v = (u - 0.65) / 0.2; h = 1 - v * v; }
      else h = Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.12;
      const y = Math.round(base - (base - top) * h);
      art(small ? ["43", "32"] : [".43.", "4332", "3322", ".21."], x - (small ? 1 : 2), y - (small ? 0 : 1));
      if (u < 0.45 && h > 0.1) { gl(x, y + 4, "I"); }
    });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gravity_panel_8bit;
},
function(){
const ice_swan_8bit = (() => {
  // 氷彫刻の白鳥　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.007, ly = y + 0.013;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  function get(x, y) {
    x = Math.round(x); y = Math.round(y);
    return x < 0 || y < 0 || x >= S || y >= S ? "" : g[y * S + x];
  }
  // 輪郭を付けない光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 台座の氷
    poly([[4, 17], [18, 17], [20, 20], [2, 20]], "C");
    rect(5, 17, 13, 1, "E"); rect(3, 19, 6, 1, "D");
    // 翼
    part(() => {
      poly([[8, 14], [10, 8], [14, 4], [20, 2], [18, 5], [20, 6], [17, 9], [19, 10], [16, 12], [16, 15]], "D");
      line(10, 11, 17, 3, "E"); line(11, 13, 18, 7, "E"); line(10, 9, 13, 5, "W");
    }, "B");
    // 胴と尾
    part(() => {
      ell(11, 14.5, 5.5, 2.4, "E");
      poly([[15, 12], [20, 11], [18, 14], [20, 15], [15, 16]], "D");
      rect(8, 16, 8, 1, "C"); rect(9, 13, 5, 1, "W");
    }, "B");
    // 首と頭
    part(() => {
      line(7, 14, 4, 11, "E"); line(8, 14, 5, 11, "D");
      line(4, 11, 4, 8, "E"); line(5, 11, 5, 9, "D");
      line(4, 8, 6, 6, "E"); line(5, 8, 7, 6, "D");
      line(6, 6, 6, 5, "E"); line(7, 6, 7, 5, "D");
      rect(4, 3, 4, 3, "E"); rect(5, 3, 2, 1, "W");
      put(3, 5, "C"); put(2, 6, "C"); put(3, 6, "C");
    }, "B");
    put(5, 4, "A");
    // 表面を滑る光
    const s = -4 + f;
    for (let y = 2; y < 20; y++) {
      for (let x = 2; x < 20; x++) {
        const d = x + y * 0.6 - s, c = get(x, y);
        if (d >= 0 && d < 2.2 && (c === "D" || c === "E" || c === "C")) put(x, y, c === "C" ? "D" : "W");
      }
    }
    // しずく
    const u = f % 24;
    if (u < 8) { put(18, 11, "D"); if (u > 3) put(18, 12, "E"); }
    else if (u < 19) { const y = 12 + Math.round((u - 8) * (u - 8) * 0.06); gl(18, y, "D"); gl(18, y - 1, "E"); }
    else { gl(17, 16, "E"); gl(20, 16, "E"); }
    if (f % 16 < 6) { gl(17, 2, "W"); gl(16, 2, "D"); gl(17, 1, "D"); gl(17, 3, "D"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ice_swan_8bit;
},
function(){
const teponaztli_8bit = (() => {
  // アステカの木鼓テポナストリ　12fps・24コマ
  const S = 22;
  const N = 24;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, flip) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  // 輪郭を付けない光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 支え台
    for (const x of [4, 15]) { rect(x, 17, 3, 2, "h"); rect(x - 1, 19, 5, 1, "g"); }
    // 丸太の胴
    rect(2, 11, 18, 1, "j"); rect(2, 12, 18, 1, "i"); rect(2, 13, 18, 2, "h"); rect(2, 15, 18, 1, "g"); rect(3, 16, 16, 1, "f");
    // 端の帯
    for (const x of [3, 17]) { rect(x, 11, 2, 5, "c"); put(x, 11, "d"); put(x + 1, 13, "o"); put(x, 15, "a"); }
    // 切れ込みの舌
    const hit = f % 12 < 3, left = f < 12;
    rect(7, 12, 8, 1, "f"); put(10, 11, "f"); put(11, 11, "f");
    if (hit) rect(left ? 7 : 12, 11, 3, 1, "p");
    // 正面の顔の彫刻
    rect(8, 13, 6, 3, "i"); put(9, 14, "K"); put(12, 14, "K"); rect(9, 15, 4, 1, "f"); put(10, 15, "x");
    put(6, 13, "f"); put(6, 15, "f"); put(15, 13, "f"); put(15, 15, "f");
    // ゴム巻きの撥
    for (const [side, phase] of [[-1, f], [1, (f + 12) % 24]]) {
      const u = phase % 24;
      const lift = u < 3 ? 0 : u < 14 ? (u - 3) / 11 : u < 21 ? 1 : 1 - (u - 20) / 4;
      const c = side < 0 ? 0 : 1;
      const tx = Math.round(7 + c * 6 - (side < 0 ? lift : -lift)), ty = Math.round(8 - lift * 3);
      part(() => line(10.5 + side * 8.5, 6 - lift * 4, tx + c, ty, "j"));
      part(() => art([".11.", "1321", "1111"].slice(0), tx - 1, ty - 1));
      if (u < 3) { gl(10.5 + side * 1, 8 - u, "o"); gl(10.5 + side * 1, 7 - u, "p"); }
    }
    // 音符
    const n = f % 24;
    if (n < 16) {
      const y = Math.round(8 - n * 0.35);
      gl(10, y, "d"); gl(11, y, "d"); gl(11, y - 1, "d"); gl(11, y - 2, "d"); gl(12, y - 2, "d");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return teponaztli_8bit;
},
function(){
const pool_cleaner_robot_8bit = (() => {
  // プール掃除ロボット　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, flip) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  // 輪郭を付けない光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 水底のタイル
    rect(2, 17, 18, 3, "D"); rect(2, 17, 18, 1, "E");
    for (let x = 2; x < 20; x++) if ((x + (f >> 1)) % 6 === 0) rect(x, 18, 1, 2, "C");
    const bob = Math.round(Math.sin(ph * 4) * 0.6);
    // 取っ手
    line(8, 7 + bob, 9, 4 + bob, "3"); line(9, 4 + bob, 13, 4 + bob, "4"); line(13, 4 + bob, 14, 7 + bob, "3");
    // 本体
    part(() => {
      ell(11, 11 + bob, 6, 4, "C");
      rect(5, 12 + bob, 13, 3, "B");
      rect(6, 12 + bob, 11, 1, "4"); rect(6, 12 + bob, 4, 1, "W");
      rect(12, 8 + bob, 3, 1, "D"); put(15, 9 + bob, "D");
    });
    rect(7, 9 + bob, 7, 3, "A");
    if (f % 24 > 21) { put(8, 10 + bob, "S"); put(12, 10 + bob, "S"); }
    else { rect(8, 9 + bob, 1, 2, "S"); rect(12, 9 + bob, 1, 2, "S"); }
    put(16, 11 + bob, (f >> 2) & 1 ? "p" : "n");
    rect(9, 15, 5, 2, "1"); rect(10, 16, 3, 1, "K");
    // 回転ブラシ2本
    for (const cx of [5, 16]) {
      part(() => {
        art([".oo.", "oooo", "oooo", ".oo."], cx - 1, 15);
        const k = ((f >> 1) + (cx > 10 ? 1 : 0)) % 4;
        const d = [[0, 0, 1, 1], [1, 0, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0]][k];
        put(cx - 1 + d[0] * 3, 16 + d[1], "p"); put(cx - 1 + d[2] * 3, 16 + d[3], "n");
        rect(cx, 16, 2, 2, "n"); put(cx, 16, "W");
      });
    }
    // 吸い込まれる落ち葉
    const lu = (f % 24) / 24;
    if (lu < 0.9) {
      const x = Math.round(2 + lu * 6), y = lu > 0.5 ? 14 : 15;
      gl(x, y, "s"); gl(x + 1, y, "t"); if (lu < 0.6) gl(x + 1, y - 1, "s");
    }
    // 泡の列
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const x = Math.round(17.5 + Math.sin(u * 12 + k)), y = Math.round(10 - u * 8);
      if (u > 0.5) part(() => { rect(x, y, 2, 2, "E"); put(x, y, "W"); }, "B");
      else { gl(x, y, "D"); }
    }
    for (const [x, y, k] of [[2, 4, 0], [3, 8, 3]]) {
      const o = Math.round(Math.sin(ph * 2 + k));
      gl(x + o, y, "D"); gl(x + o + 1, y - 1, "E"); gl(x + o + 2, y, "D");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pool_cleaner_robot_8bit;
},
function(){
const screentone_sheet_8bit = (() => {
  // 網点のスクリーントーン　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.007, ly = y + 0.013;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  function get(x, y) {
    x = Math.round(x); y = Math.round(y);
    return x < 0 || y < 0 || x >= S || y >= S ? "" : g[y * S + x];
  }
  // 輪郭を付けない光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    function tone(x, y, v) {
      if (v < 0.4) return x % 3 === 0 && y % 3 === 0;
      if (v < 0.7) return (x + y) % 2 === 0 && x % 2 === 0;
      return (x + y) % 2 === 0;
    }
    // 透明な貼り紙
    poly([[3, 3], [17, 2], [19, 18], [5, 20]], "U");
    for (let y = 2; y < 20; y++) {
      for (let x = 2; x < 20; x++) {
        if (get(x, y) !== "U") continue;
        const d = x + y - ((f * 1) % 48);
        if (tone(x, y, (x - 3) / 18 + (y - 3) / 30)) put(x, y, "1");
        else if (d > 0 && d < 3) put(x, y, "W");
      }
    }
    // 切り抜いた跡
    rect(7, 6, 7, 7, "w"); rect(7, 6, 7, 1, "v"); rect(7, 6, 1, 7, "v");
    // 持ち上げた切り抜き
    const lift = Math.round(1 + Math.sin(ph));
    const ox = 10 + lift, oy = 4 - lift;
    part(() => {
      rect(ox, oy, 7, 7, "E");
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const v = 0.55 + 0.45 * Math.sin((x + y) * 0.6 - ph * 2);
          if (tone(x + (f >> 3), y, v)) put(ox + x, oy + y, "B");
        }
      }
      rect(ox, oy, 7, 1, "W"); rect(ox, oy, 1, 7, "W");
      put(ox + 6, oy + 6, "W"); put(ox + 5, oy + 6, "W"); put(ox + 6, oy + 5, "W");
    }, "B");
    // 小さな削り刃
    part(() => {
      line(12, 16, 18, 13, "2"); line(12, 17, 18, 14, "3");
      put(19, 12, "c"); put(19, 13, "c");
      put(11, 17, "4"); put(10, 18, "4"); put(9, 18, "W"); put(11, 18, "4");
    });
    if (f % 24 < 6) { gl(8, 18, "p"); gl(7, 18, "o"); gl(8, 17, "o"); gl(8, 19, "o"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return screentone_sheet_8bit;
},
function(){
const baggage_carousel_8bit = (() => {
  // 手荷物の回転受取台　12fps・96コマ
  const S = 22;
  const N = 96;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = f * Math.PI * 2 / N;
    // 台座と回る帯
    ell(10.5, 15, 8.6, 4.6, "3");
    part(() => ell(10.5, 13, 8.6, 4.8, "1"), "2");
    for (let k = 0; k < 14; k++) {
      const a = k * Math.PI / 7 + th * 3;
      put(10.5 + Math.cos(a) * 7.4, 13 + Math.sin(a) * 3.8, "K");
    }
    part(() => { ell(10.5, 12.5, 4, 1.8, "4"); rect(9, 12, 3, 1, "W"); });
    const list = [["c", "d"], ["C", "D"], ["n", "o"], ["r", "s"], ["H", "I"]].map((c, o) => {
      const a = th + o * Math.PI * 2 / 5;
      return { c, o, x: 10.5 + Math.cos(a) * 6.5, y: 13 + Math.sin(a) * 4 };
    }).sort((p, q) => p.y - q.y);
    function bag(p) {
      const w = p.o % 2 ? 3 : 4, h = p.o % 2 ? 4 : 3;
      const l = Math.round(p.x - w / 2), t = Math.round(p.y) - h + 2;
      part(() => {
        rect(l, t, w, h, p.c[0]); rect(l, t, w, 1, p.c[1]);
        put(l + 1, t - 1, "3");
        put(l, t + 1, "W");
      });
    }
    for (const p of list) if (p.y < 13) bag(p);
    // 垂れ幕の出口
    part(() => { rect(6, 2, 10, 3, "3"); rect(6, 2, 10, 1, "4"); rect(6, 5, 1, 6, "2"); rect(15, 5, 1, 6, "1"); });
    rect(8, 3, 6, 1, "A"); put(8 + ((f >> 2) % 6), 3, "p");
    const near = list.find(p => p.y < 11 && Math.abs(p.x - 10.5) < 5);
    for (let k = 0; k < 4; k++) {
      const x = 7 + k * 2;
      const push = near && Math.abs(near.x - x - 0.5) < 2.5 ? 1 : 0;
      const sw = Math.round(Math.sin(th * 8 + k) * 0.4);
      rect(x, 5, 2, 2, k % 2 ? "1" : "2");
      rect(x + sw, 7, 2, 2 - push, k % 2 ? "1" : "2");
    }
    for (const p of list) if (p.y >= 13) bag(p);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baggage_carousel_8bit;
},
function(){
const tarasque_8bit = (() => {
  // 甲羅の怪竜タラスク　12fps・24コマ
  const S = 22;
  const N = 24;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, flip) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    function leg(x, p, far) {
      const st = Math.round(Math.sin(p)), up = Math.max(0, Math.round(Math.cos(p)));
      part(() => {
        rect(x, 15, 2, 3, far ? "q" : "r");
        rect(x + st - 1, 18 - up, 3, 2, far ? "q" : "r");
        put(x + st - 1, 19 - up, "x");
      });
    }
    leg(10, ph + Math.PI, true); leg(14, ph + Math.PI / 3, true); leg(17, ph + Math.PI * 5 / 3, true);
    // 尾
    const tw = Math.round(Math.sin(ph));
    part(() => { rect(17, 13, 2, 2, "r"); rect(18, 11 + tw, 2, 3, "r"); put(19, 10 + tw, "w"); });
    // 棘
    for (const [x, y] of [[8, 6], [12, 4], [16, 5], [19, 8]]) {
      part(() => { put(x, y - 1 + bob, "x"); rect(x - 1, y + bob, 2, 2, "w"); });
    }
    // 甲羅
    part(() => {
      ell(12.5, 11 + bob, 6.5, 5.5, "s");
      clip(1, 1, 20, 20);
      for (const [x, y] of [[10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [15, 8], [16, 8], [9, 11], [10, 11], [11, 11], [12, 11], [13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [11, 6], [11, 7], [15, 6], [15, 7], [13, 9], [13, 10], [17, 9], [17, 10]]) put(x, y + bob, "q");
      put(13, 6 + bob, "t"); put(12, 7 + bob, "t"); put(14, 9 + bob, "t"); put(10, 9 + bob, "t");
      rect(6, 14 + bob, 13, 2, "w"); rect(7, 14 + bob, 11, 1, "x");
    });
    for (const [x, y] of [[13, 7], [16, 10]]) { put(x, y + bob, "x"); put(x, y + 1 + bob, "w"); }
    // 手前の脚
    leg(8, ph, false); leg(12, ph + Math.PI * 4 / 3, false); leg(16, ph + Math.PI * 2 / 3, false);
    // 獅子の顔
    const hy = Math.round(Math.sin(ph * 2 + 1) * 0.6);
    part(() => {
      art([
        "..h.i.h..",
        ".hiiiiih.",
        "hiooooioh",
        ".iooooooi",
        "hiooooooh",
        ".iooooooi",
        "hioxxxxoh",
        ".hixaaxih",
        "..h.hh.h."
      ], 2, 8 + hy);
    });
    put(4, 11 + hy, "K"); put(8, 11 + hy, "K"); put(4, 10 + hy, "g"); put(8, 10 + hy, "g");
    put(6, 13 + hy, "g"); put(5, 15 + hy, "W"); put(7, 15 + hy, "W");
    // 鼻の煙
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      const x = Math.round(3 - u), y = Math.round(7 + hy - u * 5);
      part(() => { rect(x, y, 2, 2, "4"); put(x + 1, y + 1, "3"); if (u > 0.4) put(x + 2, y, "W"); }, "2");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tarasque_8bit;
},
function(){
const film_director_8bit = (() => {
  // メガホンの映画監督　12fps・36コマ
  const S = 22;
  const N = 36;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.007, ly = y + 0.013;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 重なる部品のまわりに濃い線を引いて重ねる
  function part(fn, ol) {
    const main = g, sub = new Array(S * S).fill("");
    g = sub;
    fn();
    g = main;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (sub[i]) g[i] = sub[i];
        else if ((x > 0 && sub[i - 1]) || (x < S - 1 && sub[i + 1]) || sub[i - S] || sub[i + S]) g[i] = ol || "K";
      }
    }
  }
  // 輪郭を付けない光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const t = f % 36;
    const shout = t < 20;
    const lean = shout ? (t >= 2 ? 1 : 0) : (t < 23 ? 1 : 0);
    const hx = 13 - lean;
    // 脚
    part(() => { line(11, 15, 9, 18, "1"); line(12, 15, 10, 18, "1"); line(13, 15, 14, 18, "A"); line(14, 15, 15, 18, "A"); rect(8, 19, 3, 1, "g"); rect(14, 19, 3, 1, "g"); });
    // 胴
    part(() => { poly([[hx - 2, 11], [hx + 3, 11], [17, 16], [10, 16]], "s"); rect(11, 15, 6, 1, "g"); put(14, 15, "o"); put(hx + 1, 13, "o"); });
    // 頭
    part(() => {
      rect(hx - 3, 6 + lean, 6, 5, "N"); rect(hx - 2, 5 + lean, 5, 1, "N");
      rect(hx + 2, 6 + lean, 2, 3, "g"); put(hx + 2, 8 + lean, "M");
    });
    rect(hx - 2, 7 + lean, 1, shout ? 2 : 1, "K"); rect(hx, 7 + lean, 1, shout ? 2 : 1, "K");
    put(hx + 1, 9 + lean, "Y");
    // ベレー帽
    part(() => { rect(hx - 3, 4 + lean, 9, 2, "c"); rect(hx - 1, 3 + lean, 6, 1, "d"); put(hx + 1, 2 + lean, "b"); });
    // 首巻き
    rect(hx - 2, 11, 5, 1, "o"); put(hx + 3, 12 + Math.round(Math.sin(ph * 3) * 0.6), "n");
    // メガホン
    part(() => {
      poly([[hx - 3, 9 + lean], [3, 5], [3, 15], [hx - 3, 11 + lean]], "d");
      rect(hx - 4, 9 + lean, 2, 2, "d");
      rect(5, 8, 2, 5, "W");
      rect(2, 6, 2, 9, "4"); rect(2, 8, 1, 5, "a");
    });
    part(() => { rect(hx - 5, 12, 2, 2, "N"); line(hx - 3, 12, hx - 1, 12, "s"); });
    if (shout && t % 6 < 4) { gl(3, 3, "n"); gl(4, 4, "n"); gl(7, 3, "n"); gl(3, 17, "n"); gl(4, 16, "n"); }
    // 拍子板
    const open = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 30 ? 1 : t < 33 ? 1 - (t - 29) / 3 : 0;
    part(() => {
      rect(12, 16, 8, 4, "1");
      for (let x = 12; x < 20; x++) put(x, 16, (x % 4) < 2 ? "W" : "K");
      rect(14, 18, 5, 1, "3");
    });
    part(() => {
      const up = Math.round(open * 4);
      for (let i = 0; i < 8; i++) put(12 + i, 15 - Math.round(up * i / 7), ((i + 1) % 4) < 2 ? "W" : "1");
    });
    if (t >= 33 || t < 2) { gl(19, 11, "o"); gl(18, 12, "W"); gl(17, 11, "o"); gl(20, 13, "o"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return film_director_8bit;
},
function(){
const side_eye_8bit = (() => {
  // じとっと横目　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = { "1": "#4a4a68", "2": "#77789a", "3": "#a9adc4", "4": "#d4d9e6", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676", q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589", A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff", F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff", L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff", V: "#6f7a1c", X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0", v: "#c9a98f", w: "#ecd2b8", x: "#fff0de", y: "#aebf2c", z: "#e2ec62" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];
  let CL = [1, 1, S - 2, S - 2];

  function clip(x0, y0, x1, y1) { CL = x0 === undefined ? [1, 1, S - 2, S - 2] : [x0, y0, x1, y1]; }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= CL[0] && y >= CL[1] && x <= CL[2] && y <= CL[3]) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y, flip) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }
  // 輪郭を付けない光や粒
  function gl(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 外周1ドットは必ず空けて、外側の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    let k;
    if (f < 8) k = -1;
    else if (f < 24) { const v = (f - 8) / 16; k = -1 + 2 * v * v * (3 - 2 * v); }
    else if (f < 36) k = 1;
    else { const v = (f - 36) / 12; k = 1 - 2 * v * v * (3 - 2 * v); }
    const blink = f >= 29 && f < 32;
    // 下りる縦線の影
    [4, 5, 3, 6, 4, 5].forEach((len, i) => {
      const u = ((f + i * 5) % 24) / 24;
      const h = Math.max(1, Math.round(len * Math.min(1, u * 1.8)));
      const y0 = 2 + Math.round(Math.max(0, u - 0.7) * 5);
      for (let j = 0; j < h; j++) gl(4 + i * 3 - (i > 2 ? 1 : 0), y0 + j, j < h / 2 ? "F" : "H");
    });
    for (const [x0, flip] of [[2, false], [12, true]]) {
      // 眉とまぶた
      art(flip ? ["ff......", "..ffffff"] : ["......ff", "ffffff.."], x0, 8);
      art([
        ".NNNNNN.",
        "NNNNNNNN",
        "KKKKKKKK",
        "33333333",
        "WWWWWWWW",
        ".WWWWWW.",
        "..MMMM.."
      ], x0, 11);
      const ix = x0 + 2 + Math.round(k * 2);
      if (blink) {
        rect(x0, 13, 8, 3, "N"); rect(x0 + 1, 16, 6, 1, "M"); rect(x0, 15, 8, 1, "K");
      } else {
        rect(ix, 14, 4, 3, "C"); rect(ix + 1, 16, 2, 1, "D"); rect(ix + 1, 14, 2, 2, "K"); put(ix + 1, 14, "W");
      }
      put(flip ? x0 + 7 : x0, 10 + (blink ? 1 : 0), "K");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    clip();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return side_eye_8bit;
}
]);
