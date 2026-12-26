window.pixelBatch("5961-8bit",[
function(){
const leapfrog_8bit = (() => {
  // ぴょんと馬跳び　12fps・48コマ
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
    const ff = (f + 10) % 48, half = ff < 24 ? 0 : 1, t = ff % 24;
    const red = ["c", "d"], blue = ["B", "C"];
    const colA = half ? red : blue, colB = half ? blue : red;
    let scroll = 0;
    if (t > 18) { const v = (t - 18) / 6; scroll = v * v * (3 - 2 * v) * 11; }
    rect(2, 19, 18, 1, "s");
    for (let i = 0; i < 4; i++) put(3 + ((i * 5 - Math.round(scroll + half * 11) + 90) % 17), 19, "t");
    // 前かがみの子
    function bent(x, c) {
      x = Math.round(x);
      part(() => { rect(x - 4, 16, 2, 3, "1"); rect(x - 1, 16, 2, 3, "1"); });
      part(() => { rect(x - 4, 13, 6, 3, c[0]); rect(x - 3, 12, 4, 1, c[1]); });
      part(() => {
        art([".gggg.", "ggggNN", "gNNKNK", "gNNNNN", ".NNaN."], x + 1, 12);
      });
      part(() => rect(x + 1, 16, 2, 3, "N"));
    }
    // 跳ぶ子
    function jumper(x, y, c, pose) {
      x = Math.round(x); y = Math.round(y);
      if (pose) {
        for (const d of [-1, 1]) {
          part(() => { line(x + d * 2, y + 2, x + d * 4, y + 1, c[0]); line(x + d * 2, y + 1, x + d * 4, y, c[1]); rect(x + (d > 0 ? 5 : -5), y - 1, 1, 3, "2"); });
        }
      } else {
        for (const d of [-1, 1]) part(() => { rect(x + (d > 0 ? 1 : -2), y + 3, 2, 2, c[0]); rect(x + (d > 0 ? 1 : -2), y + 5, 2, 1, "2"); });
      }
      part(() => { rect(x - 2, y, 5, 3, c[1]); rect(x - 2, y + 2, 5, 1, c[0]); });
      part(() => art([".ggg.", "ggggg", "gKNKN", ".NNN."], x - 2, y - 4));
      for (const d of [-1, 1]) {
        part(() => line(x + d * 3, y + 1, x + d * (pose ? 2 : 3), y + (pose ? 4 : 2), "N"));
      }
    }
    const bx = 11 - scroll;
    let jx, jy, pose;
    if (t < 4) { jx = 5; jy = 13 + (t > 1 ? 1 : 0); pose = 0; }
    else if (t < 18) {
      const u = (t - 3) / 15;
      jx = 5 + 11 * u;
      jy = 13 - Math.sin(u * Math.PI) * 7;
      pose = u > 0.15 && u < 0.85 ? 1 : 0;
    } else { jx = 16 - scroll; jy = 13 + (t < 21 ? 1 : 0); pose = 0; }
    bent(bx, colA);
    if (t < 21) jumper(jx, jy, colB, pose);
    else bent(jx, colB);
    if (t >= 18 && t < 21) { gl(jx - 4, 18, "3"); gl(jx + 4, 18, "3"); }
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
return leapfrog_8bit;
},
function(){
const speech_lectern_8bit = (() => {
  // 表彰式の演台　12fps・48コマ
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
    // 台座と胴
    rect(4, 18, 14, 1, "i"); rect(3, 19, 16, 1, "g");
    poly([[5, 12], [17, 12], [16, 18], [6, 18]], "h");
    rect(6, 13, 1, 5, "i"); rect(15, 13, 1, 5, "g");
    // 金の飾り
    part(() => { ell(10.5, 15, 2.6, 2.2, "o"); rect(10, 14, 2, 2, "p"); put(10, 14, "W"); }, "n");
    // 天板
    part(() => { rect(3, 11, 16, 1, "j"); rect(2, 12, 18, 1, "o"); });
    // 花瓶と花
    const sway = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => { rect(3, 9, 4, 2, "C"); put(3, 9, "D"); });
    art(["ded", "coc", ".c."], 2 + sway, 5);
    art([".W.", "WoW", ".W."], 5 - sway, 4);
    art(["YZY", "YpY"], 3, 7);
    // 細いマイク
    for (let y = 5; y <= 10; y++) gl(13, y, y > 9 ? "1" : "2");
    gl(12, 4, "2"); gl(12, 10, "1"); gl(14, 10, "1");
    part(() => { rect(9, 3, 3, 3, "3"); put(9, 3, "W"); put(11, 5, "2"); });
    // 照明と光
    part(() => { art(["22.", "212", ".oo"], 17, 2); });
    put(18, 4, Math.sin(ph * 4) > 0 ? "p" : "o");
    for (let k = 0; k < 3; k++) {
      const u = ((k + f / 8) % 3) / 3;
      gl(17 - u * 2, 5 + u * 4, u < 0.5 ? "o" : "n");
    }
    // 天板の照り返しとマイクの輝き
    const s = 3 + f;
    if (s < 17) { put(s + 1, 11, "x"); put(s, 11, "x"); }
    const u = f % 24;
    if (u < 10) {
      gl(9, 3, "W");
      const r = u < 2 || u > 7 ? 1 : 2;
      for (let i = 1; i <= r; i++) { gl(9 - i, 3, "o"); gl(9, 3 - i, "o"); gl(9 - i, 3 - i, "p"); }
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
return speech_lectern_8bit;
},
function(){
const frozen_daiquiri_8bit = (() => {
  // 凍らせダイキリ　12fps・48コマ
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
    const slump = Math.pow(Math.max(0, Math.sin(ph - 0.6)), 2);
    // 脚と台座
    part(() => { rect(7, 18, 7, 2, "D"); rect(8, 18, 4, 1, "E"); });
    part(() => { rect(9, 14, 3, 4, "E"); rect(11, 14, 1, 4, "C"); });
    // グラス
    part(() => {
      poly([[2, 11], [19, 11], [17, 14], [13, 16], [8, 16], [4, 14]], "S");
      rect(3, 12, 2, 2, "E"); rect(15, 13, 2, 2, "C"); rect(8, 15, 6, 1, "D");
    });
    // 氷の山
    const top = Math.round(6 + slump * 2), wide = slump * 0.8;
    part(() => {
      ell(10.5, 10, 7 + wide, 1.6, "T");
      ell(8, 9, 3.5 + wide, 2.4 - slump * 0.6, "T");
      ell(12.5, 9, 3.5 + wide, 2.4 - slump * 0.6, "T");
      ell(10, top + 2, 3.4 + wide, 2.6 - slump * 0.6, "T");
      rect(8, top, 3, 1, "W"); rect(7, top + 1, 3, 1, "W"); put(6, 9, "W"); put(13, 8, "W");
      put(12, 10, "S"); put(9, 10, "S"); put(5, 10, "S"); put(11, top + 2, "S");
    }, "R");
    // ストロー
    part(() => { for (let i = 0; i < 7; i++) rect(4 + Math.round(i * 0.6), 2 + i, 2, 1, i % 3 < 2 ? "c" : "W"); });
    rect(3, 11, 16, 1, "E"); rect(3, 11, 5, 1, "W");
    // とろり
    const drip = Math.round(slump * 4);
    if (drip > 0) part(() => { rect(3, 12, 2, drip, "T"); put(3, 12 + drip, "W"); }, "R");
    // ライム輪
    part(() => {
      ell(16, 9, 3.3, 3.3, "r");
      ell(16, 9, 2.3, 2.3, "t");
      rect(16, 7, 1, 5, "z"); rect(14, 9, 5, 1, "z");
    });
    // 霜のきらめき
    for (const [x, y, lag] of [[5, 8, 0], [13, 4, 16], [15, 17, 32]]) {
      const u = (f + lag) % 48;
      if (u < 10) { gl(x, y, "W"); if (u > 2 && u < 7) { gl(x - 1, y, "D"); gl(x + 1, y, "D"); gl(x, y - 1, "D"); gl(x, y + 1, "D"); } }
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
return frozen_daiquiri_8bit;
},
function(){
const squeeze_acrobat_8bit = (() => {
  // 握ると回る体操人形　12fps・48コマ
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
    let squeeze = 0, ang;
    const smooth = v => v * v * (3 - 2 * v);
    if (f < 6) { squeeze = f / 6; ang = 0; }
    else if (f < 30) { squeeze = 1; ang = smooth((f - 6) / 24) * Math.PI * 2; }
    else {
      squeeze = f < 36 ? 1 - (f - 30) / 6 : 0;
      const u = f - 30;
      ang = 0.55 * Math.sin(u * Math.PI / 6) * (1 - u / 18);
    }
    const d = squeeze > 0.5 ? 1 : 0;
    const topL = 4 - d, topR = 16 + d, botL = 3 + d, botR = 17 - d, py = 9;
    // 横棒
    rect(botL, 16, botR - botL + 1, 2, "j"); rect(botL, 17, botR - botL + 1, 1, "h");
    // 棒
    for (const [a, b] of [[topL, botL], [topR, botR]]) {
      part(() => { line(a, 3, b, 19, "i"); rect(a, 2, 2, 2, "c"); put(a, 2, "e"); });
    }
    // 木の人形
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const P = (u, v) => [10.5 + u * cs - v * sn, py + u * sn + v * cs];
    const limb = (a, b, c) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); line(p[0], p[1], q[0], q[1], c); };
    const flop = f >= 6 && f < 30 ? Math.sin((f - 6) * Math.PI / 12) : -Math.sin(ang);
    part(() => {
      for (const s of [-1, 1]) {
        limb([s * 1, 5], [s * 2 + flop, 7], "B");
        const p = P(s * 2.3 + flop, 7.6); put(p[0], p[1], "a");
      }
      const b = P(0, 4); ell(b[0], b[1], 1.8, 1.8, "d");
      const q = P(0, 5.2); ell(q[0], q[1], 1.2, 1, "C");
      const p = P(0, 1); ell(p[0], p[1], 2.2, 2, "O");
      const h = P(0, -0.4); ell(h[0], h[1], 1.6, 0.7, "h");
      for (const s of [-1, 1]) { const e = P(s * 1.1, 1.4); put(e[0], e[1], "K"); }
      for (const s of [-1, 1]) {
        limb([s * 3, 3], [s * 4, 0], "j");
        const m = P(s * 4, 0); put(m[0], m[1], "O");
      }
    });
    // ねじれ糸
    for (let x = topL + 1; x <= topR; x++) {
      const o = f >= 6 && f < 30 && (x + (f >> 1)) % 2 ? 1 : 0;
      if (!get(x, py - o)) gl(x, py - o, o ? "3" : "2");
    }
    if (f >= 12 && f < 27) {
      for (let k = 3; k < 9; k++) {
        const a = ang + Math.PI / 2 - k * 0.2;
        const x = 10.5 + Math.cos(a) * 8, y = py + Math.sin(a) * 8;
        if (!get(x, y)) gl(x, y, k < 6 ? "n" : "o");
      }
    }
    if (f >= 6 && f < 30 && f % 6 < 4) { gl(1, 14, "n"); gl(20, 14, "n"); gl(1, 17, "n"); gl(20, 17, "n"); }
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
return squeeze_acrobat_8bit;
},
function(){
const dog_agility_8bit = (() => {
  // 犬の障害くぐり競技　12fps・48コマ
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
    const t = (f + 14) % 48;
    // 芝
    rect(2, 19, 18, 1, "s"); for (let x = 3; x < 20; x += 4) put(x, 19, "t");
    function hurdle() {
      for (let y = 14; y < 19; y++) { gl(11, y, "2"); gl(18, y, "1"); }
      for (let x = 12; x < 18; x++) { gl(x, 15, (x % 4) < 2 ? "c" : "3"); }
      gl(11, 13, "n"); gl(18, 13, "n");
    }
    // 筒状トンネル
    function tunnel() {
      part(() => {
        for (let x = 2; x < 7; x++) {
          for (let y = 11; y < 19; y++) {
            if (x === 2 && (y === 11 || y === 18)) continue;
            put(x, y, x % 4 < 2 ? (y < 14 ? "d" : "c") : (y < 14 ? "C" : "B"));
          }
        }
      });
      part(() => { ell(7, 14.5, 1.6, 3.6, "4"); rect(6, 12, 2, 6, "1"); rect(7, 13, 1, 4, "K"); });
    }
    // 牧羊犬
    function dog(x, y, dir, legs, minX) {
      const flap = (f >> 1) & 1;
      const rows = [
        "......2.2.",
        flap ? "W....2222." : "......222.",
        flap ? "3....3W3K." : "W....3W3K.",
        ".3...33WWW",
        ".3333W3WWK",
        "..3333WW..",
        ["W3......3W", "..W.W..W.W", "..3..W3..W"][legs]
      ];
      clip(minX || 1, 1, 20, 20);
      part(() => art(rows, x - 5, y - 4, dir < 0));
      clip();
    }
    let dg;
    if (t < 30) {
      const u = t / 30;
      dg = [7 + 8 * u, 14 - Math.sin(u * Math.PI) * 8, 1, u < 0.8 ? 0 : 1, u < 0.25 ? 8 : 1];
    } else if (t < 36) dg = [15, 16, 1, 1, 1];
    else {
      const u = (t - 36) / 12;
      dg = [14 - 9 * u, 15.6 - Math.abs(Math.sin(u * Math.PI * 2)) * 1.5, -1, ((f >> 1) & 1) ? 2 : 1, u > 0.45 ? 8 : 1];
    }
    hurdle();
    tunnel();
    dog(dg[0], dg[1], dg[2], dg[3], dg[4]);
    if (t >= 30 && t < 34) { gl(8, 18, "3"); gl(20, 17, "3"); }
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
return dog_agility_8bit;
},
function(){
const khinkali_8bit = (() => {
  // つまんで食べるヒンカリ　12fps・48コマ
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
    const t = f % 48;
    let st = 0, pinch = 0;
    if (t >= 6 && t < 14) pinch = (t - 6) / 8;
    else if (t >= 14 && t < 26) { pinch = 1; st = Math.min(1, (t - 14) / 6); }
    else if (t >= 26 && t < 30) pinch = 1 - (t - 26) / 4;
    if (t >= 26) st = Math.cos((t - 26) * 0.7) * Math.exp(-(t - 26) / 7);
    const lift = Math.round(st * 1.4);
    const bw = 8.2 - st * 0.8;
    const top = 8 - lift;
    // 皿
    ell(10.5, 17.5, 8.5, 2, "4"); rect(5, 19, 12, 1, "3");
    // 袋の胴
    part(() => {
      for (let y = top; y <= 18; y++) {
        const v = (y - top) / (18 - top);
        const w = v < 0.7 ? 1.6 + (bw - 1.6) * Math.pow(Math.sin(v / 0.7 * Math.PI / 2), 1.3) : bw * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.7) / 0.5, 2)));
        for (let x = 2; x < 20; x++) {
          const u = (x - 10.5) / w;
          if (Math.abs(u) <= 1) put(x, y, u < -0.45 ? "W" : u < 0.35 ? "x" : u < 0.7 ? "w" : "v");
        }
      }
    }, "i");
    // ひだ
    for (const k of [-2, -1, 1, 2]) line(10.5 + k * 0.7, top + 1, 10.5 + k * 2.6, top + 5 - (Math.abs(k) > 1 ? 0 : -1), "i");
    // ねじった持ち手
    part(() => { rect(9, top - 3, 4, 3, "w"); rect(9, top - 3, 4, 1, "x"); put(9, top - 2, "x"); put(11, top - 1, "v"); put(12, top - 2, "v"); put(10, top - 3, "v"); }, "i");
    // つまむ指
    if (t >= 3 && t < 34) {
      const gap = Math.round((1 - pinch) * 2) + (t >= 28 ? Math.round((t - 28) * 0.5) : 0);
      part(() => {
        rect(12 + gap, top - 3, 2, 2, "N"); rect(14 + gap, top - 4, 2, 2, "N"); rect(16 + gap, top - 5, 3, 3, "N");
        rect(18, top - 5, 2, 5, "M"); rect(15 + gap, top - 1, 4, 1, "M");
        put(17 + gap, top - 5, "O"); put(14 + gap, top - 4, "O");
      }, "L");
    }
    // 湯気
    for (const [x0, lag] of [[3, 0], [5, 24], [17, 12]]) {
      const u = ((f + lag) % 48) / 48;
      const y = Math.round(11 - u * 8);
      for (let k = 0; k < (u < 0.8 ? 3 : 2); k++) {
        const x = x0 + Math.round(Math.sin((y + k) * 1.1) * 0.7);
        if (!get(x, y + k)) gl(x, y + k, "3");
      }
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
return khinkali_8bit;
},
function(){
const earth_cutaway_8bit = (() => {
  // 地球内部の断面模型　12fps・48コマ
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
    const cx = 10, cy = 10, R = 8.2;
    // 台
    rect(9, 18, 3, 1, "n"); rect(6, 19, 9, 1, "o");
    part(() => ell(cx, cy, R, R, "C"));
    const lands = [[4, -0.35, 9, 6], [12, 0.25, 6, 9], [30, 0.5, 10, 6], [40, -0.15, 8, 10], [52, 0.3, 7, 5], [22, -0.65, 7, 4]];
    const sc = f * 60 / N;
    for (let y = 2; y < 19; y++) {
      for (let x = 2; x < 19; x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        if (get(x, y) !== "C") continue;
        if (u + v > 0.55) put(x, y, "B");
        if (u * u + v * v > 0.96) continue;
        const half = Math.sqrt(1 - v * v);
        const lon = (Math.asin(Math.max(-1, Math.min(1, u / half))) / Math.PI * 30 + sc + 600) % 60;
        for (const [lx, ly, rx, ry] of lands) {
          let dx = Math.abs(lon - lx); if (dx > 30) dx = 60 - dx;
          const dy = (v - ly) * 29;
          if ((dx / rx) ** 2 + (dy / ry) ** 2 < 1.1) put(x, y, u + v > 0.3 ? "r" : "s");
        }
      }
    }
    put(5, 5, "E"); put(6, 4, "E"); put(4, 6, "E");
    // 切り欠いた断面
    for (let y = 1; y <= cy; y++) {
      for (let x = cx; x <= 19; x++) {
        const dx = x - cx, dy = cy - y, r = Math.hypot(dx, dy);
        if (r > R + 0.2) continue;
        const a = Math.atan2(dy, dx);
        let c;
        if (r > 6.9) c = "g";
        else if (r > 4.5) c = Math.sin(a * 7 + Math.sin(r * 2 - ph * 2) * 2 - ph) > 0.3 ? "d" : "c";
        else if (r > 2.4) c = Math.sin(a * 5 - r * 2 + ph * 2) > 0.2 ? "o" : "n";
        else c = r < 1.2 + Math.sin(ph * 4) * 0.6 ? "W" : "p";
        put(x, y, c);
      }
    }
    line(cx, 2, cx, cy, "K"); line(cx, cy, 18, cy, "K");
    // 対流の光
    for (let k = 0; k < 2; k++) {
      const a = 0.2 + ((f + k * 24) % 48) / 48 * 1.15;
      put(cx + Math.cos(a) * 5.6, cy - Math.sin(a) * 5.6, "p");
    }
    if (f % 24 < 8) { gl(13, 8, "W"); if (f % 24 > 2) { gl(12, 8, "p"); gl(14, 8, "p"); gl(13, 7, "p"); gl(13, 9, "p"); } }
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
return earth_cutaway_8bit;
},
function(){
const ruff_collar_8bit = (() => {
  // 中世のひだ襟　12fps・48コマ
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
    const PL = 10;
    const rot = f / N * (Math.PI * 2 / PL) * 3;
    const cx = 10.5, cy = 9.5, RX = 8.6, RY = 6.2;
    const wave = a => Math.round(Math.sin(a * 3 - ph * 2) * 0.7);
    // 手前のひだの厚み
    part(() => {
      for (let x = 2; x <= 19; x++) {
        const u = Math.max(-1, Math.min(1, (x - cx) / RX));
        const a = Math.acos(u);
        const y0 = Math.round(cy + Math.sin(a) * RY) - 1;
        const fold = Math.sin((a - rot) * PL);
        const y1 = Math.min(19, y0 + 4 + wave(a));
        for (let y = y0; y <= y1; y++) put(x, y, fold > 0.35 ? "W" : fold > -0.35 ? "4" : "2");
        put(x, y1, fold > 0 ? "x" : "3");
      }
    });
    // 上面の白いレース
    part(() => {
      for (let y = 2; y < 19; y++) {
        for (let x = 2; x < 20; x++) {
          const u = (x - cx) / RX, v = (y - cy) / RY;
          const a = Math.atan2(v, u), r = Math.hypot(u, v);
          if (r > 1.02) continue;
          const fold = Math.sin((a - rot) * PL);
          const s = fold * 0.9 + Math.sin(a * 3 - ph * 2) * 0.35 - v * 0.3 - u * 0.2;
          put(x, y, s > 0.25 ? "W" : s > -0.55 ? "4" : "3");
        }
      }
    }, "2");
    // 首穴
    ell(10.5, 8.5, 4.2, 2.6, "3");
    ell(10.5, 8.5, 3.4, 1.8, "K");
    rect(8, 9, 6, 1, "1");
    // 前で結ぶ赤いひも
    art(["cd..dc", "bccccb", "..bb..", ".c..c."], 8, 11);
    if (f % 24 < 7) { gl(4, 6, "D"); gl(4, 5, "E"); gl(3, 6, "E"); gl(5, 6, "E"); gl(4, 7, "E"); }
    if ((f + 12) % 24 < 7) { gl(17, 11, "D"); gl(16, 11, "E"); gl(18, 11, "E"); }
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
return ruff_collar_8bit;
},
function(){
const eye_wash_cup_8bit = (() => {
  // 目を洗う洗眼カップ　12fps・48コマ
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
    // 底と軸
    part(() => { rect(5, 18, 12, 2, "C"); rect(6, 18, 8, 1, "D"); rect(14, 19, 3, 1, "B"); });
    part(() => { rect(9, 14, 4, 4, "C"); rect(9, 14, 1, 4, "E"); rect(12, 14, 1, 4, "B"); });
    // 椀
    part(() => {
      poly([[2, 11], [20, 11], [18, 14], [15, 16], [7, 16], [4, 14]], "C");
      rect(3, 11, 2, 3, "D"); rect(17, 11, 2, 3, "B"); rect(15, 14, 2, 1, "B"); rect(8, 15, 6, 1, "B");
      put(5, 13, "W"); put(6, 14, "W");
    });
    // 楕円の縁と液面
    part(() => ell(10.5, 10.5, 8.6, 2.8, "E"), "B");
    for (let y = 9; y <= 12; y++) {
      for (let x = 4; x <= 17; x++) {
        if (Math.pow((x - 10.5) / 7, 2) + Math.pow((y - 10.5) / 1.8, 2) > 1) continue;
        const w = Math.sin(Math.hypot(x - 10.5, (y - 10.5) * 2.6) * 1.4 - ph * 3);
        put(x, y, w > 0.75 ? "W" : w > 0 ? "D" : "C");
      }
    }
    put(3, 10, "W"); put(4, 9, "W");
    // はねる雫
    const u = (f % 24) / 24;
    if (u < 0.85) {
      const h = Math.sin(u / 0.85 * Math.PI) * 6;
      const y = Math.round(9 - h);
      part(() => { rect(10, y, 2, 2, "D"); put(10, y, "W"); put(10, y - 1, "D"); }, "B");
      for (const [x, k, dir] of [[7, 0.65, -1], [14, 0.8, 1]]) {
        const px = x + dir * Math.round(u * 2), qy = Math.round(9 - h * k);
        gl(px, qy, "D"); gl(px, qy + 1, "C");
      }
    } else {
      for (const x of [7, 9, 12, 14]) gl(x, 8 - (x === 9 || x === 12 ? 1 : 0), "E");
    }
    for (const [x, y, lag] of [[3, 4, 0], [17, 3, 16], [18, 16, 32]]) {
      const t = (f + lag) % 48;
      if (t < 14) {
        if (t < 4 || t > 9) gl(x, y, "D");
        else part(() => { rect(x, y, 2, 2, "E"); put(x, y, "W"); }, "C");
      }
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
return eye_wash_cup_8bit;
},
function(){
const glasswing_butterfly_8bit = (() => {
  // 透きとおる翅の蝶　12fps・24コマ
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
    const flap = Math.abs(Math.sin(ph));
    const sx = 1 - flap * 0.5;
    // 葉
    part(() => {
      poly([[2, 20], [4, 16], [9, 14], [15, 13], [20, 9], [19, 15], [15, 18], [8, 20]], "r");
      poly([[2, 20], [4, 16], [9, 14], [15, 13], [20, 9]], "s");
      line(2, 19, 9, 17, "u"); line(9, 17, 15, 15, "u"); line(15, 15, 19, 11, "u");
    });
    const lift = Math.round(Math.sin(ph) * 0.8);
    const by = 10 + lift;
    const fore = [[0, -1], [2, -6], [6, -8], [8.4, -7], [7, -2], [2, 0]];
    const hind = [[0, 0], [5, 0], [7, 3], [5, 6], [2, 5], [0, 2]];
    for (const d of [-1, 1]) {
      const bx = d < 0 ? 10 : 11;
      for (const [shape, vu, vv] of [[hind, 4, 3], [fore, 6, -6]]) {
        const p = shape.map(([u, v]) => [bx + d * u * sx, by + v - flap * u * 0.2]);
        const under = g.slice();
        part(() => {
          for (let y = 2; y < 20; y++) {
            for (let x = 2; x < 20; x++) {
              let inside = false;
              for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
                const [xi, yi] = p[i], [xj, yj] = p[j];
                if ((yi > y + 0.01) !== (yj > y + 0.01) && x + 0.01 < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
              }
              if (!inside) continue;
              const leaf = "rsu".indexOf(under[y * S + x] || " ") >= 0;
              const shine = (x + y + f) % 12 < 2;
              put(x, y, shine ? "W" : leaf ? "S" : "E");
            }
          }
          for (let i = 0; i < p.length; i++) {
            const a = p[i], b = p[(i + 1) % p.length];
            line(a[0], a[1], b[0], b[1], "g");
          }
          line(bx + d, by, bx + d * vu * sx * 0.6, by + vv * 0.6 - flap, "h");
        });
      }
    }
    // 体と触角
    part(() => { rect(10, by - 3, 2, 8, "g"); rect(10, by - 2, 2, 2, "h"); rect(10, by + 2, 2, 1, "f"); });
    put(10, by - 3, "d"); put(11, by - 3, "d");
    line(10, by - 4, 8, by - 7, "f"); line(11, by - 4, 13, by - 7, "f");
    if (f % 12 < 5) { gl(3, 3, "W"); gl(2, 3, "D"); gl(4, 3, "D"); gl(3, 2, "D"); gl(3, 4, "D"); }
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
return glasswing_butterfly_8bit;
}
]);
