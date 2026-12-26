window.pixelBatch("5081-8bit",[
function(){
const crocus_bloom_8bit = (() => {
  // 雪解けのクロッカス　12fps・64コマ
  const S = 24, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", o: "#62ac45", n: "#34793f", w: "#9a68dc", v: "#6a3ea8", x: "#cfa6ff", u: "#3b2466", Z: "#ff8a2a", Y: "#ffe94a", B: "#d9dce8", W: "#ffffff", A: "#a7a8c0", t: "#a6dcff", s: "#4fa4e4" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const cos = Math.cos, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) px(x, y, c);
      }
    }
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function spark(x, y, r, c) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x, y, "W");
    });
  }

  function scene(f, t) {
    const stage = (p) => { const o = 0.5 - 0.5 * cos(t - p); return o < 0.33 ? 0 : o < 0.7 ? 1 : 2; };
    rect(11, 12, 2, 7, "o");
    rect(5, 15, 2, 4, "n"); rect(17, 15, 2, 4, "n");
    line(8, 18, 8, 15, "o"); line(15, 18, 16, 15, "o");
    const big = [
      [9, 4, ["..ww..", ".wwvv.", "wxwvvu", "wxwvvu", "wxwvvu", "wxwvvu", ".wwvv.", "..vv.."]],
      [8, 4, ["...ww...", "w.wwvv.u", "wwwZZvvu", "wxwZZvvu", "wxwwvvvu", "wxwwvvvu", ".wwwvvu.", "...vv..."]],
      [7, 5, ["x...ww...u", "wx.wvvv.vu", "wwv.YY.vvu", ".wwvZZvvu.", ".wxwZZvvu.", "..wwwvvv..", "....vv...."]]
    ][stage(0)];
    part(() => map(big[0], big[1], big[2]), "u");
    const small = [
      [1, ["..ww..", ".wxvu.", ".wxvu.", ".wxvu.", "..vv.."]],
      [0, [".w..u.", ".wwvu.", ".wZZu.", ".wxvu.", "..vv.."]],
      [0, ["w.ww.u", "wvYYvu", ".xZZv.", ".wxvu.", "..vv.."]]
    ];
    const l = small[stage(0.9)], r = small[stage(1.8)];
    part(() => map(3, 11, l[1]), "u");
    part(() => map(15, 11, r[1]), "u");
    part(() => {
      ell(11.5, 19, 8.5, 1.5, "B");
      ell(6, 18.5, 3, 1.5, "B");
      ell(16.5, 18.5, 3.5, 1.5, "B");
      rect(5, 17, 3, 1, "W"); rect(10, 18, 5, 1, "W"); rect(16, 17, 3, 1, "W");
    });
    px(6, 20, "A"); px(12, 20, "t"); px(18, 19, "A");
    const s = (f % 32) / 32;
    front(() => {
      if (s < 0.4) px(15, 10, "t");
      else if (s < 0.82) {
        const y = 10 + Math.pow((s - 0.4) / 0.42, 2) * 7;
        px(15, y, "s"); px(15, y - 1, "t");
      } else { px(14, 16, "s"); px(16, 16, "s"); }
    });
    spark(4, 7, f % 16 < 8 ? 1 : 0, "t");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return crocus_bloom_8bit;
},
function(){
const jacaranda_tree_8bit = (() => {
  // 紫雲木ジャカランダ　12fps・64コマ
  const S = 24, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", v: "#6a3ea8", x: "#cfa6ff", f: "#7a4028", g: "#ab6434", w: "#9a68dc", u: "#3b2466" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) px(x, y, c);
      }
    }
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }

  function scene(f, t) {
    ell(11.5, 19.5, 7.5, 1, "v");
    for (const x of [6, 9, 15, 17]) px(x, 19 + x % 2, "x");
    part(() => {
      rect(11, 10, 2, 10, "f");
      rect(11, 10, 1, 10, "g");
      line(10, 14, 7, 11, "f");
      line(13, 14, 16, 11, "f");
      px(10, 19, "f"); px(13, 19, "f");
    });
    const blobs = [[11.5, 6.5, 5.5, 3.5], [7, 9, 3.2, 3], [16, 9, 3.2, 3], [11.5, 9.5, 3.5, 2]];
    blobs.forEach(([cx, cy, rx, ry], n) => {
      const dx = rd(sin(t * 2 + n * 1.7) * 0.6);
      part(() => {
        ell(cx + dx, cy, rx, ry, "v");
        ell(cx + dx - 0.8, cy - 0.8, rx - 1.2, ry - 1.2, "w");
      }, "u");
      px(cx + dx - 2, cy - 1, "x"); px(cx + dx + 1, cy - 2, "x"); px(cx + dx, cy, "x");
      px(cx + dx + 2, cy + 1, "u");
    });
    px(5, 12, "w"); px(17, 12, "w");
    for (let i = 0; i < 6; i++) {
      const s = (f / 64 + i * 0.37) % 1;
      const x = [4, 8, 16, 19, 6, 15][i] + rd(sin(s * 9 + i));
      const y = 11 + s * 8;
      front(() => {
        px(x, y, "x");
        px(x + (Math.floor(s * 14) % 2 ? 1 : 0), y + (Math.floor(s * 14) % 2 ? 0 : 1), "w");
      });
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return jacaranda_tree_8bit;
},
function(){
const slime_mold_8bit = (() => {
  // ひろがる変形菌　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#7a4028", V: "#7c4c34", U: "#553228", e: "#4a2420", h: "#d89452", J: "#c9a46e", n: "#34793f", o: "#62ac45", k: "#ffcb3d", Y: "#ffe94a", W: "#ffffff", j: "#e0961f" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) px(x, y, c);
      }
    }
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  function scene(f, t) {
    part(() => {
      rect(4, 13, 14, 7, "f");
      rect(4, 13, 14, 1, "V");
      rect(4, 19, 14, 1, "U");
      rect(6, 16, 3, 1, "e"); rect(12, 18, 4, 1, "e");
    });
    part(() => {
      ell(18, 16, 2, 3.2, "h");
      rect(18, 15, 1, 3, "J");
      px(18, 16, "f");
    });
    rect(13, 20, 4, 1, "n"); px(14, 20, "o");
    const veins = [
      [[3, 16], [6, 14], [10, 17], [13, 15], [17, 13]],
      [[6, 14], [8, 12], [13, 13], [13, 15]],
      [[10, 17], [8, 19], [5, 18], [3, 16]],
      [[13, 15], [15, 18], [18, 19]]
    ];
    veins.forEach(v => {
      for (let i = 0; i < v.length - 1; i++) line(v[i][0], v[i][1], v[i + 1][0], v[i + 1][1], "k");
    });
    rect(3, 15, 2, 3, "Y"); px(10, 17, "Y"); px(13, 15, "Y"); px(6, 14, "Y");
    if (sin(t) > 0) { px(3, 19, "k"); px(19, 20, "k"); }
    veins.forEach((v, n) => {
      for (let i = 0; i < v.length - 1; i++) {
        const s = ((f / 12 - i - n * 0.5) % 4 + 4) % 4;
        if (s < 1) px(v[i][0] + (v[i + 1][0] - v[i][0]) * s, v[i][1] + (v[i + 1][1] - v[i][1]) * s, "W");
      }
    });
    for (const [x, h, off] of [[6, 6, 0], [11, 8, 2.2], [16, 6, 4.2]]) {
      const top = rd(12 - h * (0.75 + 0.25 * sin(t + off)));
      const dx = rd(0.6 * sin(t * 2 + off));
      part(() => {
        line(x, 13, x + dx, top + 2, "j");
        map(x - 1 + dx, top, ["YYk", "Ykj", "kjj"]);
      });
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return slime_mold_8bit;
},
function(){
const kukri_knife_8bit = (() => {
  // 湾曲刀ククリ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", Q: "#2c2234", j: "#e0961f", z: "#6c6a86", A: "#a7a8c0", B: "#d9dce8", W: "#ffffff", t: "#a6dcff", k: "#ffcb3d", R: "#4a3a50", b: "#a8202c", d: "#ff7058", c: "#dc3a36" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function spark(x, y, r, c) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x, y, "W");
    });
  }

  function scene(f, t) {
    part(() => {
      poly([[9, 15], [14, 15], [21, 19], [21, 21], [15, 20], [9, 17]], "Q");
      line(11, 15, 11, 18, "j");
      line(13, 17, 18, 19, "z");
      rect(19, 19, 2, 2, "j");
    });
    const s = -5 + (f % 48) * 0.9;
    part(() => {
      const rows = [
        ".......zzzz.......",
        ".....zzAAAAzz.....",
        "....zAAAAAAAAzz...",
        "...zAABBBBBBAAAz..",
        "..zAABWWWWBBBAAAz.",
        "..AABW....WWBBBAAz",
        "..AAW.......WWBBAz",
        ".............WWBBz",
        "...............WWz"
      ];
      map(3, 3, rows.map((row, j) => row.replace(/[zABW]/g, (c, i) => {
        const v = i - j * 0.4 - s;
        return v >= 0 && v < 2 ? "W" : v >= -1 && v < 3 ? "t" : c;
      })));
    });
    part(() => {
      map(2, 9, [
        "...jj",
        "..kj.",
        ".QQ..",
        ".QR..",
        "QQ...",
        "QR...",
        "kj..."
      ]);
    });
    const sw = rd(sin(t * 2));
    line(6, 14, 8 + sw, 17, "b");
    part(() => {
      px(8 + sw, 17, "k");
      rect(7 + sw, 18, 3, 1, "d");
      rect(7 + sw, 19, 3, 2, "c");
      px(8 + sw, 20, "b");
    });
    if (s > 11 && s < 20) spark(19, 11, s < 13 || s > 18 ? 1 : 2, "t");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kukri_knife_8bit;
},
function(){
const horo_cape_8bit = (() => {
  // 武者の母衣　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", J: "#c9a46e", i: "#a5600f", k: "#ffcb3d", b: "#a8202c", c: "#dc3a36", a: "#6e1423", d: "#ff7058", M: "#fff2cc", W: "#ffffff", Q: "#2c2234", j: "#e0961f", A: "#a7a8c0" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) px(x, y, c);
      }
    }
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }

  function scene(f, t) {
    const s = f / 48;
    const puff = s < 0.12 ? s / 0.12 : s < 0.2 ? 1 : Math.max(0, 1 - (s - 0.2) / 0.8);
    const rx = 7 + puff * 1.6, ry = 6.3 + puff * 0.9, cy = 11;
    part(() => {
      rect(11, 16, 2, 5, "J");
      rect(12, 16, 1, 5, "i");
    });
    for (const d of [-1, 1]) {
      part(() => {
        for (let k = 0; k <= 6; k++) {
          const x = 11.5 + d * (2.5 + k);
          px(x, 18 + sin(k * 0.9 - t * 3 + d) * Math.min(1, k / 3) - puff * k / 6, "k");
        }
      });
    }
    part(() => {
      ell(11.5, cy, rx, ry, "b");
      ell(10.8, cy - 0.7, rx - 1.2, ry - 1.2, "c");
    });
    for (const d of [-1, 1]) {
      for (let y = -5; y <= 5; y++) {
        const w = Math.sqrt(1 - (y / ry) * (y / ry));
        px(11.5 + d * (rx * 0.62) * w, cy + y, "a");
      }
    }
    px(7, 7, "d"); px(8, 6, "d");
    part(() => {
      ell(11.5, cy, 3.5, 3.5, "M");
      rect(10, cy - 2, 4, 1, "W");
    }, "i");
    rect(9, cy - 1, 6, 1, "Q"); rect(9, cy + 1, 6, 1, "Q");
    const top = rd(cy - ry) - 1;
    part(() => { rect(10, top, 4, 1, "j"); rect(11, top - 1, 2, 1, "k"); });
    part(() => {
      rect(8, 17, 8, 1, "k");
      rect(10, 18, 4, 1, "j");
    });
    line(9, 18, 8 + rd(sin(t * 3)), 20, "c");
    line(14, 18, 15 + rd(sin(t * 3 + 1)), 20, "c");
    if (s > 0.08 && s < 0.34) {
      front(() => {
        for (const x of [2, 21]) { px(x, 6, "A"); px(x, 11, "A"); px(x, 16, "A"); }
      });
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return horo_cape_8bit;
},
function(){
const plumb_bob_8bit = (() => {
  // 下げ振りの重り　12fps・64コマ
  const S = 24, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", g: "#ab6434", h: "#d89452", f: "#7a4028", A: "#a7a8c0", z: "#6c6a86", j: "#e0961f", k: "#ffcb3d", l: "#fff09a", i: "#a5600f", W: "#ffffff", B: "#d9dce8", Y: "#ffe94a" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function spark(x, y, r, c) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x, y, "W");
    });
  }

  function scene(f, t) {
    let th;
    if (f < 40) th = 0.36 * cos(f * PI / 8) * Math.pow(1 - f / 40, 1.4);
    else if (f < 48) th = 0;
    else th = 0.36 * (0.5 - 0.5 * cos((f - 48) / 16 * PI));
    const off = y => rd(Math.tan(th) * (y - 4));
    part(() => {
      rect(5, 2, 14, 2, "g");
      rect(5, 2, 14, 1, "h");
      px(8, 3, "f"); px(15, 3, "f");
    });
    part(() => { rect(10, 4, 3, 2, "A"); px(11, 5, "z"); });
    for (let y = 6; y < 10; y++) px(11 + off(y), y, "h");
    part(() => {
      [
        "..jjj..",
        "..kkj..",
        ".hkkkj.",
        "hklkkji",
        "hWlkkji",
        "hklkkji",
        ".hkkji.",
        "..kkj..",
        "..kji..",
        "...B...",
        "...A..."
      ].forEach((row, j) => map(8 + off(10 + j), 10 + j, [row]));
      for (let x = 9; x < 14; x++) px(x + off(14), 14 + (x === 11 ? 1 : 0), "i");
    });
    if (f >= 40 && f < 48) {
      spark(6, 13, [1, 1, 2, 3, 3, 2, 1, 1][f - 40], "Y");
      front(() => { px(7, 20, "k"); px(15, 20, "k"); px(5, 19, "l"); px(17, 19, "l"); });
    }
    if (f < 24) {
      const d = sin(f * PI / 8);
      if (Math.abs(d) > 0.6) {
        const s = d > 0 ? 1 : -1;
        front(() => {
          for (let k = 0; k < 3; k++) {
            const y = 11 + k * 3, x = 11 + off(y) + s * 5;
            px(x, y, "A"); px(x + s, y, "A");
          }
        });
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return plumb_bob_8bit;
},
function(){
const crampons_8bit = (() => {
  // 氷雪用アイゼン　12fps・40コマ
  const S = 24, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", s: "#4fa4e4", t: "#a6dcff", W: "#ffffff", R: "#4a3a50", z: "#6c6a86", f: "#7a4028", c: "#dc3a36", g: "#ab6434", d: "#ff7058", A: "#a7a8c0", L: "#ecd09a", U: "#553228", y: "#3d3a52", B: "#d9dce8" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }

  function scene(f, t) {
    const L = f < 16 ? 0 : f < 18 ? 1 : f < 22 ? 2 : f < 34 ? 3 : f < 35 ? 2 : f < 36 ? 1 : 0;
    const y = 5 - L;
    part(() => {
      rect(3, 19, 18, 2, "s");
      rect(4, 18, 16, 1, "t");
      rect(5, 19, 3, 1, "W"); rect(13, 20, 4, 1, "t");
    });
    part(() => {
      map(3, y, [
        ".RRRRRR.........",
        ".zffffz.........",
        ".cccffg.........",
        ".fddcccg........",
        ".ffffdAdg.......",
        ".fffffAfLffg....",
        ".ccfffffcfLfg...",
        ".fUcccffdcfffg..",
        "ffUffcccdffffgg.",
        "yyyyyyyyyyyyyyy."
      ]);
    });
    part(() => {
      map(3, y + 10, [
        "AWWWWWWWWWWWWWAB",
        "AzzzzzzzzzzzzzA.",
        ".WA..WA..WA..WA.",
        "..A...A...A...A."
      ]);
    });
    if (L === 0) {
      for (const x of [4, 9, 14, 19]) { px(x, 18, "W"); }
    }
    const s = (f - 36 + 40) % 40;
    if (s < 12) {
      for (const [x0, y0, vx, vy] of [[4, 18, -0.2, -0.9], [7, 18, -0.4, -0.6], [19, 18, 0.2, -0.9], [16, 18, 0.4, -0.6]]) {
        const x = x0 + vx * s * 0.6, yy = y0 + vy * s + 0.08 * s * s;
        front(() => { px(x, yy, "W"); px(x + 1, yy, "t"); });
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return crampons_8bit;
},
function(){
const shoe_shiner_8bit = (() => {
  // 街角の靴磨き職人　12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", r: "#2f64b4", q: "#23386e", M: "#fff2cc", V: "#7c4c34", f: "#7a4028", H: "#f6b88a", D: "#f07a9c", G: "#d58a62", z: "#6c6a86", a: "#6e1423", g: "#ab6434", U: "#553228", y: "#3d3a52", A: "#a7a8c0", W: "#ffffff", B: "#d9dce8", h: "#d89452", k: "#ffcb3d", c: "#dc3a36", L: "#ecd09a", l: "#fff09a" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function spark(x, y, r, c) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x, y, "W");
    });
  }

  function scene(f, t) {
    const sw = rd(2 * sin(t * 2));
    const bob = sin(t * 2) > 0.3 ? 1 : 0;
    part(() => {
      rect(5, 13, 3, 7, "r");
      rect(16, 13, 3, 7, "q");
    });
    part(() => {
      rect(8, 10 + bob, 8, 5, "M");
      rect(8, 10 + bob, 2, 5, "V");
      rect(14, 10 + bob, 2, 5, "f");
    });
    part(() => {
      map(8, 6 + bob, [
        "HHHHHHHH",
        "HKHHHHKH",
        "DHHGGHHD",
        ".HzzzzH.",
        "..HaaH.."
      ]);
    });
    part(() => {
      map(7, 3 + bob, [
        ".gggggg...",
        "UUUUUUUUU.",
        "UUUUUVVVVV"
      ]);
    });
    part(() => {
      map(6, 13, [
        ".yyy........",
        ".yAyy.......",
        "yzzzyyyyyW..",
        "zzzzzzAAzzzy",
        "BBBBBBBBBBBB"
      ]);
    });
    part(() => {
      rect(6, 19, 12, 2, "g");
      rect(5, 18, 14, 1, "h");
      rect(10, 19, 4, 2, "k");
    });
    line(7 + sw, 16, 16 + sw, 16, "c");
    part(() => {
      line(7, 11 + bob, 4, 13, "M"); line(4, 13, 5 + sw, 15, "M"); px(5, 12, "M");
      line(16, 11 + bob, 19, 13, "L"); line(19, 13, 18 + sw, 15, "L"); px(18, 12, "L");
    });
    part(() => {
      rect(5 + sw, 15, 2, 2, "H");
      rect(17 + sw, 15, 2, 2, "H");
    });
    const s = f % 16;
    if (s < 10) spark(16, 15, s < 2 || s > 7 ? 1 : 2, "l");
    else spark(9, 13, s < 12 || s > 13 ? 0 : 1, "l");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return shoe_shiner_8bit;
},
function(){
const tightrope_walker_8bit = (() => {
  // 綱渡りの曲芸師　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#d89452", V: "#7c4c34", J: "#c9a46e", c: "#dc3a36", B: "#d9dce8", b: "#a8202c", W: "#ffffff", k: "#ffcb3d", U: "#553228", H: "#f6b88a", D: "#f07a9c", s: "#4fa4e4" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }

  function scene(f, t) {
    const th = 0.15 * sin(t) + 0.05 * sin(3 * t);
    const off = y => rd(th * (19 - y));
    part(() => {
      rect(3, 18, 1, 3, "h"); rect(20, 18, 1, 3, "V");
      for (let x = 4; x < 20; x++) px(x, 19, x % 2 ? "J" : "h");
    });
    const step = sin(t * 2);
    const la = step > 0.5 ? 1 : 0, lb = step < -0.5 ? 1 : 0;
    part(() => {
      for (let y = 14; y < 18; y++) {
        px(10 + off(y) - (la && y === 15 ? 1 : 0), y - (y > 15 ? la : 0), y < 15 ? "c" : "B");
        px(13 + off(y) + (lb && y === 15 ? 1 : 0), y - (y > 15 ? lb : 0), y < 15 ? "c" : "B");
      }
      rect(9 + off(18), 18 - la, 2, 1, "b");
      rect(13 + off(18), 18 - lb, 2, 1, "b");
    });
    part(() => {
      for (let y = 9; y <= 13; y++) {
        for (let x = 9; x <= 14; x++) px(x + off(y), y, y % 2 ? "c" : "W");
      }
    });
    part(() => {
      const d = off(5);
      map(8 + d, 2, [
        "...kc...",
        "..UUUU..",
        ".UVVVVU.",
        "UHHHHHHU",
        ".HKHHKH.",
        ".DHbbHD.",
        "..HHHH.."
      ]);
    });
    const dr = rd(-th * 12);
    line(3, 13 - dr, 20, 13 + dr, "J");
    line(3, 13 - dr, 5, 13 - rd(dr * 0.75), "c");
    line(18, 13 + rd(dr * 0.75), 20, 13 + dr, "c");
    for (const [sx, hx] of [[8, 6], [15, 16]]) {
      const hy = 13 + rd(dr * (hx + 1 - 11.5) / 8.5);
      line(sx + off(10), 10, hx + (sx < 12 ? 1 : 0), hy - 1, "c");
      rect(hx, hy - 1, 2, 2, "H");
    }
    if (Math.abs(th) > 0.1) {
      const d = th > 0 ? 1 : -1;
      front(() => {
        const x = 11.5 + d * 7;
        px(x, 5, "s"); px(x + d, 4, "s"); px(x, 7, "s"); px(x + d, 7, "s");
      });
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tightrope_walker_8bit;
},
function(){
const awa_dancer_8bit = (() => {
  // 阿波踊りの踊り手　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", H: "#f6b88a", W: "#ffffff", g: "#ab6434", f: "#7a4028", D: "#f07a9c", E: "#ffc0cc", C: "#b8446c", Q: "#2c2234", k: "#ffcb3d", c: "#dc3a36", M: "#fff2cc", L: "#ecd09a", J: "#c9a46e", i: "#a5600f", h: "#d89452", u: "#3b2466", v: "#6a3ea8" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }

  function scene(f, t) {
    const up = sin(t * 4) > 0 ? 1 : 0;
    const bob = up ? -1 : 0;
    const sw = rd(sin(t * 2));
    const liftA = sin(t * 2) > 0.5 ? 1 : 0, liftB = sin(t * 2) < -0.5 ? 1 : 0;
    for (const [x, lift] of [[8, liftA], [13, liftB]]) {
      part(() => {
        rect(x + 1, 17, 1, 2 - lift, "H");
        rect(x, 18 - lift, 3, 1, "W");
        rect(x - 1, 19 - lift, 5, 1, "g");
        px(x, 20 - lift, "f"); px(x + 2, 20 - lift, "f");
      });
    }
    part(() => {
      map(7, 12 + bob, [
        "..DDDDDD..",
        "..EDDDDC..",
        "..QQkkQQ..",
        "..EDDDDC..",
        ".EDWDDDCC.",
        ".EDDDDWDC."
      ]);
      rect(8, 18 + bob, 8, 1, "D");
    });
    for (const d of [-1, 1]) {
      const sx = d < 0 ? 9 : 14, ex = d < 0 ? 5 : 18, hx = (d < 0 ? 4 : 19) + sw;
      part(() => {
        line(sx, 13 + bob, ex, 11 + bob, d < 0 ? "E" : "D");
        line(sx, 14 + bob, ex, 12 + bob, d < 0 ? "E" : "D");
        rect(ex - (d < 0 ? 0 : 1), 12 + bob, 2, 3, d < 0 ? "D" : "C");
        line(ex, 10 + bob, hx, 6 + bob, "H");
        rect(hx - (d < 0 ? 0 : 1), 3 + bob + (up && d > 0 ? 0 : 1), 2, 3, "H");
      });
    }
    part(() => {
      rect(9, 9 + bob, 6, 3, "H");
      px(9, 11 + bob, "D"); px(14, 11 + bob, "D");
      rect(11, 11 + bob, 2, 1, "c");
    });
    part(() => {
      map(6, 4 + bob, [
        ".....MM.....",
        "....LLJJ....",
        "...LiLJiJ...",
        "..LLLiiJJJ..",
        ".MLiLLJJiJh.",
        "MLii....iiJh"
      ]);
    });
    px(9, 10 + bob, "c"); px(14, 10 + bob, "c");
    if (up) {
      const x = f % 24 < 12 ? 3 : 20;
      front(() => { px(x, 17, "u"); px(x, 16, "u"); px(x, 15, "u"); px(x + (x < 12 ? 1 : -1), 15, "v"); });
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return awa_dancer_8bit;
}
]);
