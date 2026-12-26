window.pixelBatch("5971-8bit",[
function(){
const crab_pot_8bit = (() => {
  // 沈めて捕るカニかご　12fps・24コマ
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
    const sway = Math.sin(ph);
    // 綱と浮き玉
    const fx = 16 + Math.round(sway * 0.8), fy = 4 + Math.round(Math.sin(ph * 2) * 0.6);
    line(10, 9, 10 + sway, 6, "j"); line(10 + sway, 6, fx - 2, fy, "h");
    // かごの内側
    poly([[2, 19], [4, 10], [17, 10], [20, 19]], "D");
    rect(4, 9, 13, 2, "C");
    for (let y = 11; y < 19; y++) for (let x = 3; x < 19; x++) if (get(x, y) === "D" && (x + y) % 4 === 0) put(x, y, "C");
    // カニ
    const cy = 15 + (((f >> 2) & 1) ? 1 : 0);
    part(() => {
      for (const d of [-1, 1]) {
        const x = d < 0 ? 8 : 13;
        put(x + d, cy + 2, "b"); put(x + d * 2, cy + 3, "b"); put(x + d * 2, cy + 1, "b"); put(x + d * 3, cy + 2, "b");
        const open = Math.abs(Math.sin(ph * 2 + (d > 0 ? 1.4 : 0))) > 0.5;
        const hx = x + d * 2, hy = cy - 3 - Math.round(Math.sin(ph + d) * 0.6);
        line(x, cy, hx, hy + 1, "c");
        rect(hx - 1, hy, 3, 2, "d");
        put(hx - 1, hy - 1, "c"); put(hx + 1, hy - 1, "c");
        if (!open) put(hx, hy - 1, "d");
      }
      rect(8, cy, 6, 3, "c"); rect(9, cy - 1, 4, 1, "d");
      put(9, cy - 2, "W"); put(12, cy - 2, "W"); put(9, cy - 1, "K"); put(12, cy - 1, "K");
      put(10, cy + 1, "a"); put(11, cy + 1, "a");
    });
    // 鉄の枠と手前の網
    line(4, 9, 16, 9, "4"); line(3, 10, 4, 11, "4"); line(17, 10, 16, 11, "3"); line(5, 11, 15, 11, "2");
    line(3, 11, 2, 18, "3"); line(18, 11, 19, 18, "2");
    rect(2, 18, 18, 1, "3"); rect(3, 19, 16, 1, "2");
    for (const x of [6, 15]) for (let y = 12; y < 18; y += 2) put(x + ((y >> 1) & 1), y, "v");
    // 入口の漏斗
    part(() => { ell(3.5, 15, 1.5, 2.2, "w"); rect(3, 14, 2, 3, "K"); });
    // 浮き玉
    part(() => {
      ell(fx, fy, 2.6, 2.4, "c");
      rect(fx - 2, fy + 1, 5, 1, "4"); rect(fx - 1, fy + 2, 3, 1, "3");
      put(fx - 1, fy - 1, "W"); put(fx - 2, fy, "d");
    });
    // 泡
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      const x = 3 + k + Math.round(Math.sin(u * 7)), y = Math.round(8 - u * 6);
      part(() => { put(x, y, "E"); if (k === 1) { put(x + 1, y, "D"); put(x, y - 1, "W"); put(x + 1, y - 1, "E"); } }, "B");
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
return crab_pot_8bit;
},
function(){
const timing_ring_8bit = (() => {
  // 縮む輪のタイミング合わせ　12fps・36コマ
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
    const cx = 10.5, cy = 10.5;
    const hit = f >= 22;
    const h = f - 22;
    const gold = hit && h < 8;
    // 目標の輪
    for (let k = 0; k < 16; k++) {
      if (k % 2) continue;
      const a = (k + f / 9) * Math.PI / 8;
      gl(cx + Math.cos(a) * 6.3, cy + Math.sin(a) * 6.3, gold ? "o" : "2");
    }
    // 中央ボタン
    const press = hit && h < 3 ? 1 : 0;
    part(() => {
      ell(cx, cy + 0.5, 4.4, 4.4, gold ? "m" : "A");
      ell(cx, cy - 0.3 + press * 0.6, 4, 4, gold ? "o" : "C");
      put(8, 8 + press, gold ? "p" : "D"); put(9, 7 + press, gold ? "p" : "D");
    });
    art(["..WW..", "WWWWWW", ".WWWW.", ".W44W.", "W....W"], 8, 8 + press);
    // 縮んでくる輪
    if (f <= 23) {
      const u = Math.min(1, f / 22);
      const r = 8.6 - 3.6 * u;
      for (let y = 1; y < 21; y++) {
        for (let x = 1; x < 21; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d > r + 0.55 || d < r - 0.55) continue;
          gl(x, y, f >= 22 ? "o" : (x + y < 19 ? "Y" : "X"));
        }
      }
    }
    if (hit) {
      // 金の閃光と星
      if (h < 7) {
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4;
          const r0 = 6 + h * 0.5, r1 = Math.min(9.4, r0 + (k % 2 ? 1.5 : 3));
          part(() => line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, k % 2 ? "o" : "p"), "n");
        }
      }
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 - Math.PI / 4 + h * 0.04;
        const r = 6 + Math.min(4.5, h * 0.7);
        const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r);
        if (h < 9) part(() => { put(x, y, "W"); put(x - 1, y, "o"); put(x + 1, y, "o"); put(x, y - 1, "o"); put(x, y + 1, "o"); }, "m");
        else { gl(x, y, "p"); }
      }
    } else if (f % 8 < 4) {
      gl(2, 3, "p"); gl(19, 18, "p");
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
return timing_ring_8bit;
},
function(){
const manriki_chain_8bit = (() => {
  // 両端に分銅の万力鎖　12fps・48コマ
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
    const smooth = v => v * v * (3 - 2 * v);
    function key(list, t) {
      for (let i = 1; i < list.length; i++) {
        if (t <= list[i][0]) {
          const a = list[i - 1], b = list[i];
          return a[1] + (b[1] - a[1]) * smooth((t - a[0]) / (b[0] - a[0]));
        }
      }
      return list[list.length - 1][1];
    }
    // 角度は外向きが正
    const L = key([[0, 0.34], [8, 0.52], [16, 0.12], [24, 0.28], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.34]], f);
    const R = key([[0, 0.2], [8, 0.12], [16, 0.34], [24, 0.52], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.2]], f);
    const ax = 8, bx = 13, ay = 5, len = 9.5;
    function chain(x0, y0, x1, y1) {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        part(() => {
          if (k % 2) rect(x, y, 2, 2, "2");
          else { rect(x, y, 2, 2, "3"); put(x, y, "W"); }
        }, "1");
      }
    }
    const lx = ax - Math.sin(L) * len, ly = ay + Math.cos(L) * len;
    const rx = bx + Math.sin(R) * len, ry = ay + Math.cos(R) * len;
    chain(8, 3, 10, 2); chain(12, 3, 10, 2);
    chain(ax - 0.5, ay, lx - 0.5, ly);
    chain(bx - 0.5, ay, rx - 0.5, ry);
    function weight(x, y) {
      x = Math.round(x - 2.5); y = Math.round(y);
      part(() => {
        art([
          ".432.",
          "44321",
          "ppnnm",
          "oonnm",
          "43221",
          ".221."
        ], x, y);
        put(x + 2, y + 3, "c");
      });
    }
    weight(lx, ly);
    weight(rx, ry);
    if (f >= 37 && f < 45) {
      const u = f - 37, r = 1 + (u >> 1);
      gl(10, 18, "W"); gl(11, 18, "W");
      for (const [dx, dy] of [[0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]]) gl(10.5 + dx * r, 11 + dy * r, u < 4 ? "o" : "n");
    }
    if ((f + 10) % 24 < 6) { gl(17, 4, "W"); gl(16, 4, "D"); gl(18, 4, "D"); gl(17, 3, "D"); gl(17, 5, "D"); }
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
return manriki_chain_8bit;
},
function(){
const shaving_brush_8bit = (() => {
  // 泡立つひげ剃りブラシ　12fps・24コマ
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
    const sx = Math.cos(ph) * 2, sy = Math.sin(ph) * 0.6;
    const grow = 1 + 0.12 * Math.sin(ph - 1);
    const gy = Math.round((grow - 1) * 8);
    // 陶器の泡鉢
    rect(7, 19, 8, 1, "v");
    part(() => {
      poly([[2, 15], [20, 15], [18, 18], [15, 20], [7, 20], [4, 18]], "x");
      rect(15, 16, 3, 2, "w"); rect(6, 19, 10, 1, "w"); rect(3, 16, 2, 2, "W");
      for (let x = 4; x < 18; x++) put(x, 17, x % 4 < 2 ? "C" : "B");
    });
    part(() => ell(10.5, 14.5, 8.6, 1.6, "w"));
    const foam = (x, y, r) => part(() => { ell(x, y, r, r * 0.85, "W"); put(x + 1, y + 1, "4"); }, "3");
    for (const [x, y] of [[4, 13], [17, 13], [7, 12], [14, 12]]) foam(x, y - gy, 1.8 * grow);
    // ブラシ
    const bx = Math.round(10 + sx), by = Math.round(sy);
    const tilt = Math.round(sx * 0.4);
    part(() => {
      art([
        ".hjwjh.",
        ".jwjwj.",
        "hjwjwjh",
        "xwxwxwx"
      ], bx - 3, 9 + by);
    });
    part(() => { rect(bx - 2, 7 + by, 6, 2, "n"); rect(bx - 2, 7 + by, 2, 2, "o"); put(bx - 1, 7 + by, "p"); });
    part(() => {
      art([".cc.", "eccb", "cccb", ".bb."], bx - 1 + tilt, 2 + by);
      rect(bx, 6 + by, 2, 1, "b");
    });
    put(bx + tilt, 3 + by, "W");
    // 手前の泡
    [[4, 15], [7, 14], [11, 15], [14, 14], [17, 15]].forEach(([x, y], i) => {
      const w = Math.round(Math.sin(ph * 2 + i * 1.7) * 0.6);
      foam(x, y - w - gy, 1.5 * grow);
    });
    put(8, 14, "E"); put(15, 13, "E");
    // 舞う泡
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24;
      const x = Math.round(k % 2 ? 16 + u * 2 : 4 - u * 2), y = Math.round(10 - u * 7 + k * 0.5);
      if (k < 2) part(() => { rect(x, y, 2, 2, "E"); put(x, y, "W"); }, "C");
      else gl(x, y, "D");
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
return shaving_brush_8bit;
},
function(){
const stink_cloud_8bit = (() => {
  // もわもわ悪臭の雲　12fps・48コマ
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
    // 立ちのぼる波線
    [[5, 0, 4], [10, 2.1, 2], [15, 4.2, 4]].forEach(([x0, off, top], i) => {
      for (let y = top; y <= 8; y++) {
        if ((y + Math.floor(f / 2)) % 6 < 1) continue;
        const x = x0 + Math.round(Math.sin(y * 1.2 + ph * 3 + off) * 0.9);
        gl(x, y, i === 1 ? "y" : "s");
      }
    });
    const puff = (x, y, r, k, c) => {
      const s = 1 + 0.09 * Math.sin(ph * 2 + k);
      part(() => {
        ell(x + Math.sin(ph + k) * 0.4, y, r * s, r * s, c);
        put(x - 2, y - 2, "z"); put(x - 1, y - 2, "z");
      }, "V");
    };
    // 雲
    puff(5, 15, 3.2, 0, "y");
    puff(16, 15, 3.2, 2, "y");
    puff(8, 12, 3.4, 1, "y");
    puff(13, 11.5, 3.6, 3, "y");
    part(() => { ell(10.5, 15, 6, 4.2, "y"); rect(6, 12, 3, 1, "z"); rect(7, 18, 8, 1, "V"); }, "y");
    // 渋い顔
    const sq = f % 24 < 12 ? 0 : 1;
    for (const [x, d] of [[7, 1], [14, -1]]) {
      put(x - d, 13 + sq, "K"); put(x, 14, "K"); put(x - d, 15 - sq, "K");
      put(x - d, 17, "s");
    }
    for (const [x, y] of [[9, 17], [10, 16], [11, 17], [12, 16]]) put(x, y, "K");
    // 虫：周回してふらりと落ちる
    function fly(x, y, dead) {
      x = Math.round(x); y = Math.round(y);
      const up = dead ? -1 : (f & 1);
      part(() => {
        put(x - 1, y - up, "W"); put(x + 2, y - up, "W");
        rect(x, y, 2, 2, "1");
      });
      put(x, y, dead ? "W" : "d");
    }
    const orbit = a => [10.5 + Math.cos(a) * 7.5, 6.5 + Math.sin(a) * 3.5];
    if (f < 30) {
      const a = -2.9 + f / 30 * Math.PI * 2.1;
      const p = orbit(a);
      const q = orbit(a - 0.5); if (!get(q[0], q[1])) gl(q[0], q[1], "2");
      fly(p[0], p[1], false);
    } else if (f < 42) {
      const u = (f - 30) / 12;
      const p = orbit(-2.9 + Math.PI * 2.1);
      fly(p[0] + Math.sin(u * 10) + u, p[1] + u * u * 9, u > 0.25);
    } else {
      const u = (f - 42) / 6;
      const p = orbit(-2.9);
      fly(p[0], p[1] + (1 - u) * 2, false);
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
return stink_cloud_8bit;
},
function(){
const rainbow_eucalyptus_8bit = (() => {
  // 虹色の樹皮のユーカリ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", c: "#d92a35", d: "#f2524a", g: "#f0862a", h: "#ffb24a", p: "#ffd84a", q: "#fff3a0",
    H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c", V: "#5cd0bc", C: "#3b7ad6", D: "#67b0f2", R: "#8860bc",
    X: "#bc96e4", t: "#a86a36", u: "#d09a58", v: "#d8b072"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const sway = Math.round(Math.sin(ph));
    const stripes = "JVghCDRXdc";
    for (let y = 7; y <= 20; y++) {
      const half = y > 17 ? y - 14 : 3;
      for (let x = 11 - half - (y < 9 ? 1 : 0); x <= 11 + half; x++) {
        const k = Math.max(0, Math.min(9, x - 7 + Math.round(Math.sin(y * 0.55) * 0.8)));
        put(x, y, y === 20 && (x < 8 || x > 14) ? "t" : stripes[k]);
      }
    }
    rect(12, 11, 2, 5, "p");
    line(12, 11, 12, 15, "h");
    part(() => {
      ell(6 - sway, 6, 4, 2.6, "I");
      ell(16 + sway, 6, 4, 2.6, "I");
      ell(11, 4, 5, 2.4, "J");
    });
    for (const q of [[9, 3], [10, 3], [4, 5], [15, 5], [12, 4]]) put(q[0] + (q[0] < 8 ? -sway : q[0] > 13 ? sway : 0), q[1], "L");
    for (const q of [[6, 7], [8, 6], [14, 7], [17, 7], [11, 6]]) put(q[0], q[1], "H");
    const fall = f / 48;
    const px = 16 + fall * 2 + Math.sin(ph * 2), py = 9 + fall * 9;
    part(() => {
      const c = Math.round(Math.cos(ph * 2));
      line(px - c, py - 1, px + c, py + 1, "u");
      put(px + 1, py, "v");
    });
    if (f % 24 < 8) spark(12, 12, 1, "q");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return rainbow_eucalyptus_8bit;
},
function(){
const rhodochrosite_8bit = (() => {
  // 縞の菱マンガン鉱　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "6": "#9c2e5c", "7": "#d85484", "8": "#f48aac", "9": "#ffc2d4", K: "#251728", W: "#ffffff", x: "#fff6dc"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const rad = a => 8.6 + 0.5 * Math.sin(3 * a + 1) + 0.3 * Math.sin(5 * a);
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - 11, dy = (y - 12) / 0.9;
        if (Math.hypot(dx, dy) <= rad(Math.atan2(dy, dx))) put(x, y, x < 8 ? "7" : "6");
      }
    }
    const sweep = -14 + f * 0.9;
    part(() => {
      for (let y = 2; y <= 18; y++) {
        for (let x = 2; x <= 20; x++) {
          const dx = x - 11, dy = (y - 10) / 0.9;
          const R = rad(Math.atan2(dy, dx)), d = Math.hypot(dx, dy);
          if (d > R) continue;
          const wx = x - 10, wy = y - 10.5, wa = Math.atan2(wy, wx);
          const w = Math.hypot(wx, wy) + 0.7 * Math.sin(wa * 6 + 0.6);
          let col = "x7988xx7799"[Math.max(0, Math.round(w)) % 11];
          if (w < 1.2) col = "7";
          if (d > R - 1.2) col = "6";
          if (Math.abs(x + y * 0.7 - 17 - sweep) < 1.6) col = { "6": "7", "7": "8", "8": "9", "9": "x", x: "W" }[col] || col;
          put(x, y, col);
        }
      }
    });
    line(5, 6, 7, 4, "W");
    const spots = [[5, 5], [16, 6], [14, 15], [7, 14]];
    spots.forEach((s, i) => {
      const t = (f + i * 12) % 48;
      if (t < 10) spark(s[0], s[1], t < 3 || t > 7 ? 1 : 2, "9");
    });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return rhodochrosite_8bit;
},
function(){
const broadcast_van_8bit = (() => {
  // 放送の中継車　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "2": "#5e6480", "3": "#8c94ac", "4": "#bcc4d6", "5": "#e8eef8", K: "#251728", W: "#ffffff", d: "#f2524a",
    p: "#ffd84a", J: "#6cc450", A: "#1c2660", B: "#2b4a9c", C: "#3b7ad6", D: "#67b0f2", E: "#b4e2ff"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const rise = Math.round(1 + Math.sin(ph));
    const top = 7 - rise;
    line(7, top, 7, 11, "3");
    line(8, top, 8, 11, "4");
    rect(6, 10, 4, 1, "2");
    const face = Math.cos(ph * 2);
    part(() => {
      const w = 1.2 + Math.abs(face) * 2.3;
      ell(7.5, top, w, 2.6, face > 0 ? "5" : "3");
      if (face > 0 && w > 2) rect(7, top - 1, 2, 3, "4");
      put(7.5, top, "d");
    });
    for (let k = 0; k < 2; k++) {
      const r = 4 + ((f + k * 12) % 24) * 0.25;
      for (let a = -0.8; a <= 0.5; a += 0.16) dot(9 + Math.cos(a) * r, 6 + Math.sin(a) * r, r < 7 ? "C" : "D");
    }
    part(() => {
      poly([[2, 11], [16, 11], [16, 13], [19, 13], [21, 16], [21, 18.5], [2, 18.5]], (x, y) => y === 11 ? "W" : y > 17 ? "3" : "5");
    });
    rect(2, 15, 19, 1, "C");
    rect(2, 16, 19, 1, "B");
    rect(16, 13, 3, 2, "B");
    put(17, 13, "E");
    rect(3, 12, 4, 2, "A");
    put(4, 12, "2"); put(6, 12, "2");
    const lamps = ["d", "p", "J"];
    lamps.forEach((c, i) => {
      put(9 + i * 2, 13, Math.floor(f / 4) % 3 === i ? c : "2");
    });
    put(20, 17, "p");
    for (const wx of [6, 16]) {
      part(() => {
        ell(wx, 19, 2.1, 1.8, "1");
        put(wx, 19, "4");
      });
      put(wx + Math.round(Math.cos(ph * 4)), 19 + Math.round(Math.sin(ph * 4)), "3");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return broadcast_van_8bit;
},
function(){
const geothermal_plant_8bit = (() => {
  // 地熱の蒸気発電所　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "3": "#8c94ac", "4": "#bcc4d6", "5": "#e8eef8", K: "#251728", W: "#ffffff", b: "#b01228", d: "#f2524a",
    g: "#f0862a", n: "#b87a18", p: "#ffd84a", H: "#1f6b3c", I: "#329a48", J: "#6cc450", s: "#7a4224", t: "#a86a36",
    x: "#fff6dc"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.08) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    poly([[2, 17], [6, 7], [9, 11], [11, 10], [15, 17]], (x, y) => y < 10 && x < 8 ? "J" : x < 6 ? "I" : "H");
    poly([[10, 17], [18, 7], [21, 13], [21, 17]], "H");
    part(() => {
      for (let y = 9; y <= 17; y++) {
        const half = y < 10 ? 3 : y < 14 ? 2 : y < 16 ? 3 : 4;
        for (let i = -half; i <= half; i++) put(14 + i, y, i < -half + 1 ? "W" : i < 1 ? "5" : i < half ? "4" : "3");
      }
      rect(12, 11, 5, 1, "d");
      rect(11, 9, 7, 1, "3");
    });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const x = 14 - t * 5 + Math.sin(t * 7 + k), y = 7 - t * 3;
      const r = 1 + Math.sin(t * Math.PI) * 1.6;
      part(() => ell(x, y, r, r * 0.8, t < 0.6 ? "W" : "5"));
    }
    rect(2, 18, 19, 3, "t");
    rect(2, 20, 19, 1, "s");
    part(() => {
      rect(2, 14, 6, 4, "x");
      poly([[1, 14.5], [5, 11], [9, 14.5]], (x) => x < 5 ? "d" : "b");
    });
    put(3, 15, f % 24 < 12 ? "p" : "g");
    put(6, 15, f % 24 < 12 ? "g" : "p");
    part(() => {
      rect(2, 19, 19, 1, "4");
      rect(9, 16, 1, 3, "4");
      rect(9, 16, 4, 1, "4");
    });
    put(2 + f % 12, 19, "W");
    put(14 + f % 6, 19, "W");
    line(19, 13, 19, 18, "1");
    const on = f % 16 < 9;
    rect(18, 11, 2, 2, on ? "p" : "n");
    if (on) spark(19, 11, 2, "p");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return geothermal_plant_8bit;
},
function(){
const banknote_counter_8bit = (() => {
  // 紙幣を数える機械　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#3a3a52", "2": "#5e6480", "3": "#8c94ac", "4": "#bcc4d6", "5": "#e8eef8", K: "#251728", W: "#ffffff", d: "#f2524a",
    G: "#153f2e", H: "#1f6b3c", I: "#329a48", J: "#6cc450", L: "#b4ea6c"
  };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function art(f, ph) {
    const cyc = f % 24;
    const remain = 4 - Math.floor(cyc / 6);
    part(() => rect(5, 6, 12, 5, "2"));
    part(() => {
      for (let k = remain; k >= 0; k--) {
        const x = 6 + k, y = 6 - k;
        poly([[x, y], [x + 9, y - 0.5], [x + 10, y + 5], [x + 1, y + 5.5]], k % 2 ? "J" : "L");
      }
      rect(10, 7, 2, 2, "H");
    });
    part(() => {
      rect(3, 10, 17, 11, "3");
      rect(3, 10, 17, 1, "5");
      rect(3, 11, 17, 1, "4");
      rect(18, 11, 2, 10, "2");
    });
    rect(6, 11, 11, 1, "1");
    const t = (f % 6) / 6;
    part(() => rect(7, 10 + t * 3, 9, 2, "L"));
    rect(5, 15, 10, 5, "1");
    const n = 1 + Math.floor(cyc / 6);
    for (let k = 0; k < n; k++) {
      rect(6, 19 - k, 8, 1, k % 2 ? "J" : "I");
      put(9, 19 - k, "L"); put(10, 19 - k, "L");
    }
    rect(16, 13, 3, 2, "G");
    put(16 + Math.floor(f / 4) % 3, 13, "L");
    put(17, 14, "J");
    const on = f % 12 < 8;
    put(17, 17, on ? "L" : "I");
    if (on) spark(17, 17, 1, "J");
    put(17, 19, "d");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const f = ((Math.floor(frame) % N) + N) % N;
    art(f, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return banknote_counter_8bit;
}
]);
