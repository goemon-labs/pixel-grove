window.pixelBatch("4301-8bit",[
function(){
const mentaiko_rice_8bit = (() => {
  // 明太子ご飯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    3: "#85809a", 4: "#b4b0c4", K: "#251728", W: "#ffffff", u: "#f3e6d2", v: "#fff6e6", b: "#a3162a",
    c: "#d02432", d: "#ec3d3c", e: "#ff6a58", j: "#ffc25a", q: "#fff8c0", M: "#27408c", N: "#3468c8",
    O: "#52a0ea", P: "#a4daff"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function steam(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 18) return;
    const k = Math.floor(t / 5), dx = [0, 1, 0, -1][k % 4];
    dot(x + dx, y - k, "3");
    dot(x + [0, 1, 0, -1][(k + 1) % 4], y - k - 1, "4");
  }

  function scene(f) {
    // 白いご飯と藍の茶碗
    map(3, 8, [
      ".....vWWWWWWv.....",
      "...vWWWWWWWWWWv...",
      ".vWWuWWWWWWuWWWv..",
      "vWuWWWWuWWWWWWuWWv",
      "PPPPPPPPPPPPPOOOOO",
      "OPOOOOOOOOOOOOONNN",
      "OOvOOOvOOOvOOONvNM",
      ".vOvOvOvOvOvOvNvM.",
      ".OOOOOOOOOOOONNNM.",
      "..NOOOOOOOOONNNM..",
      "...NNNNNNNNNNMM...",
      ".....MMMMMMMM....."
    ]);
    // ひと腹の明太子
    part(() => map(6, 5, [
      ".....ccc...",
      "..ccdeedcc.",
      ".cdeddddddc",
      "bcdccccccb.",
      ".bbbbbbb..."
    ]));
    // 粒が順に光る
    [[9, 8], [12, 6], [13, 8], [15, 7], [10, 7], [11, 8]].forEach(([x, y], k) => {
      put(x, y, (Math.floor(f / 4) + k) % 6 === 0 ? "q" : k % 2 ? "j" : "e");
    });
    steam(5, 6, f, 0); steam(10, 4, f, 9); steam(19, 7, f, 16);
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return mentaiko_rice_8bit;
},
function(){
const kiritanpo_hotpot_8bit = (() => {
  // きりたんぽ鍋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", K: "#251728", t: "#d9c9bf", u: "#f3e6d2",
    v: "#fff6e6", j: "#ffc25a", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0", B: "#5e2f22",
    C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function steam(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 18) return;
    const k = Math.floor(t / 5), dx = [0, 1, 0, -1][k % 4];
    dot(x + dx, y - k, "3");
    dot(x + [0, 1, 0, -1][(k + 1) % 4], y - k - 1, "4");
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const bob = k => Math.round(wob(f, 4, k));
    part(() => map(3, 9 + bob(0), [
      "..CC..",
      ".CDtCC",
      "CtCBDC",
      "BCBCBB",
      "BBCBCB"
    ]));
    const tube = (x, y) => part(() => map(x, y, [
      "...vvv",
      "...vCv",
      "..uDvv",
      "..uvv.",
      ".uDv..",
      ".uvv..",
      "uDv...",
      "uvv...",
      "uvv..."
    ]));
    tube(8, 5 + bob(1));
    tube(13, 7 + bob(2.5));
    part(() => map(14, 12 + bob(4), [
      "I.J.I.",
      "HIHIHH",
      ".GHGG."
    ]));
    part(() => map(7, 12 + bob(3), [
      ".jvv.",
      "DEjjv",
      ".DEE."
    ]));
    // 黒い土鍋
    part(() => map(3, 14, [
      "4oonoooonoooonooo4",
      "244444444444443331",
      ".2322222222222111.",
      ".22DD22DD22DD2111.",
      "..22222222222111..",
      "...11111111111...."
    ]));
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 5) % 16, x = [5, 12, 18, 14][k];
      if (t < 8) dot(x, 14, "q");
      if (t >= 4 && t < 8) dot(x, 13, "p");
    }
    steam(5, 7, f, 3); steam(9, 4, f, 12); steam(19, 6, f, 19);
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return kiritanpo_hotpot_8bit;
},
function(){
const hoto_noodles_8bit = (() => {
  // ほうとう　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6", K: "#251728", t: "#d9c9bf",
    u: "#f3e6d2", v: "#fff6e6", h: "#ea7424", i: "#ff9c32", j: "#ffc25a", n: "#cf8d1e", B: "#5e2f22",
    C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", G: "#236b38", H: "#3a9a3e", I: "#6cc24a"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function steam(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 18) return;
    const k = Math.floor(t / 5), dx = [0, 1, 0, -1][k % 4];
    dot(x + dx, y - k, "3");
    dot(x + [0, 1, 0, -1][(k + 1) % 4], y - k - 1, "4");
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    // 脇に立てた木の蓋
    part(() => map(15, 4, [
      "..CC..",
      ".CEED.",
      "CEEDDC",
      "CEDDDC",
      "CEDBDC",
      "CEDBDC",
      "CEDBDC",
      "CEDBDC",
      "CEDDDC",
      "CEDDDC",
      "CDDDCB",
      "CDDCCB",
      ".CCCB.",
      "..BB.."
    ]));
    const lift = Math.round(wob(f, 4, 1.5));
    // 味噌汁と具
    part(() => map(3, 12, [
      ".vvvnnnnnnvvvn.",
      "vuuuvvnnvvuuuvv",
      "nnnnuuvvuunnnuu"
    ]));
    part(() => map(3, 10, [".BCB.", "BCtCB", ".utu."]));
    part(() => map(12, 9, [
      ".GGG.",
      "GjjiH",
      "Gjiih",
      ".iih."
    ]));
    put(10, 14, "I"); put(11, 14, "H"); put(16, 14, "I");
    // 箸ですくった平打ち麺
    for (let y = 8; y <= 13; y++) {
      const x = 8 + ((y + lift) % 4 < 2 ? 0 : 1);
      put(x, y + lift, "v"); put(x + 1, y + lift, "u");
    }
    line(3, 5 + lift, 11, 8 + lift, "D");
    line(3, 7 + lift, 11, 10 + lift, "C");
    part(() => map(2, 15, [
      "5444444444443333",
      ".22222222222211.",
      ".23222222222211.",
      "..222222222211..",
      "...1111111111...",
      "...11......11..."
    ]));
    steam(6, 4, f, 0); steam(11, 6, f, 8); steam(14, 4, f, 16);
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return hoto_noodles_8bit;
},
function(){
const imo_kenpi_8bit = (() => {
  // 芋けんぴ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", v: "#fff6e6", j: "#ffc25a", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870",
    C: "#8a4a2a", D: "#b86e38", E: "#e09c5a", H: "#3a9a3e", V: "#a8346a", X: "#e0608c"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }

  function scene(f) {
    const stick = (x0, y0, x1, y1) => part(() => {
      line(x0, y0, x1, y1, "o"); line(x0 + 1, y0, x1 + 1, y1, "n");
      put(x1, y1, "p");
    });
    stick(8, 13, 4, 6); stick(14, 13, 17, 7); stick(10, 13, 8, 4);
    stick(12, 13, 13, 4); stick(7, 13, 3, 10); stick(10, 13, 11, 7);
    // 紙袋と芋の印
    part(() => map(4, 11, [
      "j..jj..jj..jj.",
      "jEEjEEjEEjEEDD",
      "jEEEEEEEEEEEDC",
      "CCCCCCCCCCCCCC",
      ".jEEEvvvvEEDC.",
      ".jEEvvvXXvEDC.",
      ".jEEvvXXVvEDC.",
      ".jEEvXVvvvEDC.",
      "..EEEvvvvEDC..",
      "..DDDDDDDDCC.."
    ]));
    put(12, 16, "H");
    // ぴょんと跳ねる一本
    const t = f % 24, up = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
    const cx = 18 + Math.round(up), cy = 9 - Math.round(up * 5);
    const ang = -1.1 + (t < 16 ? t / 16 * Math.PI : 0);
    const ax = Math.cos(ang) * 2.5, ay = Math.sin(ang) * 2.5;
    stick(cx - ax, cy - ay, cx + ax, cy + ay);
    // 飴のつや
    const s = (f % 24) + 3;
    for (let y = 3; y < 11; y++) {
      const x = s - (y - 3);
      if (x >= 0 && x < S && "nop".indexOf(g[y * S + x] || "-") >= 0) put(x, y, "W");
    }
    if (f % 24 >= 16) star(19, 18, "p", "W");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return imo_kenpi_8bit;
},
function(){
const yatsuhashi_8bit = (() => {
  // 生八ツ橋　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 2: "#5a5468", K: "#251728", j: "#ffc25a", q: "#fff8c0", A: "#3a1c1e", C: "#8a4a2a",
    D: "#b86e38", E: "#e09c5a", G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    // 木皿
    ell(11.5, 16, 9.4, 4.6, "CDE");
    const sweet = (x, y, skin, k) => {
      const t = (f - k * 6 + 48) % 24;
      const d = t < 3 ? 1 : t < 6 ? -1 : 0;
      part(() => {
        const rows = skin === 0 ? [
          "....j....",
          "...jEE...",
          "..jEEED..",
          ".jEEDEDD.",
          "jEDEEEEDC"
        ] : [
          "....J....",
          "...JII...",
          "..JIIIH..",
          ".JIIHIHH.",
          "JIHIIIIHG"
        ];
        if (d > 0) map(x, y + 1, rows.slice(0, 2).concat(rows.slice(3)));
        else map(x, y + d, rows);
        map(x + 1, y + 5 + Math.min(0, d), ["AA1AA2A"]);
      });
      if (d < 0) dot(x + 2, y, "q");
    };
    sweet(3, 5, 0, 0);
    sweet(12, 5, 1, 1);
    sweet(3, 12, 1, 3);
    sweet(12, 12, 0, 2);
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return yatsuhashi_8bit;
},
function(){
const panettone_8bit = (() => {
  // パネトーネ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    g: "#bd4c1c", j: "#ffc25a", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0", B: "#5e2f22", C: "#8a4a2a",
    D: "#b86e38", E: "#e09c5a", H: "#3a9a3e"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }

  function scene(f) {
    const t = f % 48;
    const ease = v => v * v * (3 - 2 * v);
    const dx = Math.round(2 * (t < 8 ? 0 : t < 18 ? ease((t - 8) / 10) : t < 34 ? 1 : t < 44 ? 1 - ease((t - 34) / 10) : 0));
    // 高いドームと赤いリボン
    map(2, 3, [
      "...gDEEDg...",
      ".gDEjjjEEDg.",
      "gDEjEEaEEEDg",
      "gEjaEEEEHEDg",
      "gEjEEHEEEEDg",
      "gEEEEEEEaEDg",
      "gDaEEoEEEEDg",
      "gDEEEEEHEDDg",
      "DCDCDCDCDCDB",
      "DCDCDCDCDCDB",
      "ddddceecdddc",
      "cccbcddcbccc",
      "DCDcbccbcDCB",
      "DCDcDCDCcDCB",
      "DCDCDCDCDCDB",
      ".CBCBCBCBCB."
    ]);
    // 切り分けた一切れ
    part(() => map(14 + dx, 5, [
      "gg...",
      "qpgg.",
      "qpapg",
      "qpppg",
      "qHppg",
      "qppog",
      "qpppg",
      "qpapg",
      "qpppg",
      "qppHg",
      "qopag",
      "DCDCB",
      "DCDCB",
      "CBCBB"
    ]));
    if (dx === 2 && t % 8 < 5) star(20, 3, "p", "W");
    if (t < 8) star(4, 2, "p", "W");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return panettone_8bit;
},
function(){
const pierogi_dumplings_8bit = (() => {
  // ピエロギ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6", K: "#251728", W: "#ffffff", s: "#b9a5a8", t: "#d9c9bf",
    u: "#f3e6d2", v: "#fff6e6", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0", H: "#3a9a3e",
    I: "#6cc24a", N: "#3468c8"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function steam(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 18) return;
    const k = Math.floor(t / 5), dx = [0, 1, 0, -1][k % 4];
    dot(x + dx, y - k, "3");
    dot(x + [0, 1, 0, -1][(k + 1) % 4], y - k - 1, "4");
  }

  function scene(f) {
    // 青縁の白い皿
    ell(11.5, 13.3, 9.4, 7.2, "455");
    ell(11.5, 13.3, 8.8, 6.5, "N");
    ell(11.5, 13, 8, 5.6, "5");
    const piero = (x, y) => part(() => map(x, y, [
      "..vsvsv..",
      ".svWWvvs.",
      "vWWvvvvuv",
      "svvvvuuus",
      ".ttttttt."
    ]));
    piero(3, 7);
    piero(12, 7);
    piero(3, 13);
    // クリームと玉ねぎと香草
    part(() => map(12, 13, [
      "..Wv...",
      ".vWWvv.",
      "vWWWvv4",
      "4vvvv44",
      ".4444.."
    ]));
    [[10, 12], [13, 13], [9, 18]].forEach(([x, y]) => { put(x, y, "o"); put(x + 1, y, "n"); });
    [[7, 10], [16, 9], [11, 18], [15, 15], [6, 16]].forEach(([x, y]) => { put(x, y, "H"); put(x + 1, y - 1, "I"); });
    // とろけるバター
    const drip = Math.floor((f % 24) / 8);
    part(() => {
      map(9, 8, ["ppq.p", "ppppp", "onnno"]);
      rect(10, 11, 1, 1 + drip, "o");
      put(10, 12 + drip, "p");
    });
    const s = f % 24;
    if (s < 12) dot(5 + s, 14, "W");
    if (f % 16 < 8) star(12, 7, "p", "W");
    steam(6, 6, f, 4); steam(18, 6, f, 16);
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return pierogi_dumplings_8bit;
},
function(){
const satay_skewers_8bit = (() => {
  // サテ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6", K: "#251728", W: "#ffffff", j: "#ffc25a", m: "#8a5412",
    n: "#cf8d1e", o: "#ffcb3d", A: "#3a1c1e", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    G: "#236b38", H: "#3a9a3e", I: "#6cc24a", J: "#b4e46a", N: "#3468c8"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function steam(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 18) return;
    const k = Math.floor(t / 5), dx = [0, 1, 0, -1][k % 4];
    dot(x + dx, y - k, "3");
    dot(x + [0, 1, 0, -1][(k + 1) % 4], y - k - 1, "4");
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    // 緑の葉の皿
    map(2, 11, [
      "........HHHHHHH.....",
      ".....HHIIIIIIIIHH..",
      "...HIIIIIIIIIIIIIHH",
      ".HIIIIIIIIIIIIIIIIH",
      "JJJJJJJJJJJJJJJJJJJ",
      ".HHHHHHHHHHHHHHHHHG",
      "..GHHHHHHHHHHHHHGG.",
      "....GGHHHHHHHGGG...",
      "......GGGGGGGG....."
    ]);
    const meat = (x, y) => part(() => map(x, y, ["DEC", "ECB", "CBA"]));
    const skewer = (x, y) => {
      part(() => line(x, y + 8, x + 10, y - 2, "j"));
      meat(x + 2, y + 4);
      meat(x + 6, y);
    };
    skewer(2, 10);
    skewer(8, 11);
    // ピーナッツだれ
    part(() => map(13, 16, [
      ".5WWWW5.",
      "5mnoDnm5",
      "4WmmmmW4",
      ".4WWW44.",
      "..NNNN.."
    ]));
    // 持ち上げた一本からたれが垂れる
    const lift = Math.round(wob(f, 2));
    part(() => line(20, 2 + lift, 13, 9 + lift, "j"));
    part(() => map(15, 4 + lift, [".DE.", "DmnC", "mnAB", ".m.."]));
    const t = f % 16;
    if (t < 8) {
      rect(16, 8 + lift, 1, 1 + Math.floor(t / 3), "n");
    } else if (t < 13) {
      const y = 10 + lift + (t - 8);
      part(() => map(16, y, ["n", "m"]));
    }
    steam(5, 9, f, 0); steam(10, 5, f, 11); steam(3, 12, f, 17);
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return satay_skewers_8bit;
},
function(){
const arancini_balls_8bit = (() => {
  // アランチーニ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6", K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", j: "#ffc25a", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0",
    H: "#3a9a3e"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function steam(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 18) return;
    const k = Math.floor(t / 5), dx = [0, 1, 0, -1][k % 4];
    dot(x + dx, y - k, "3");
    dot(x + [0, 1, 0, -1][(k + 1) % 4], y - k - 1, "4");
  }

  function scene(f) {
    ell(11.5, 18.6, 9.4, 2.2, "455");
    // 円錐の揚げ団子
    part(() => map(2, 3, [
      "....o....",
      "...opn...",
      "...ppo...",
      "..opooo..",
      "..pooon..",
      ".opooonn.",
      ".pooonon.",
      "opoonoonn",
      "ooooooonm",
      "nonoonnnm",
      ".mnnnnmm."
    ]));
    part(() => { ell(17, 15.3, 3.7, 3.7, "mnop"); put(16, 15, "j"); put(19, 17, "m"); put(17, 18, "j"); });
    const t = f % 48;
    const lift = Math.round(1.5 - 1.5 * Math.cos(t / 48 * Math.PI * 2));
    const ux = 13 + Math.round(lift * 0.35), uy = 7 - lift;
    // 割れた下半分と赤い具
    part(() => map(6, 14, [
      ".qqqqqqq.",
      "qqcddHcqq",
      "oqqccbqqn",
      "noqqqqqnm",
      ".nooonnm.",
      "..mmmmm.."
    ]));
    // 持ち上がった上半分
    part(() => map(ux, uy, [
      "..ppo..",
      ".pqpoo.",
      "opoooon",
      "ooooonn",
      "qdcccqq",
      ".qqqq.."
    ]));
    // 伸びるチーズ
    for (const [x0, x1, sag] of [[9, ux + 1, 1], [12, ux + 4, 2]]) {
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        put(x0 + (x1 - x0) * u, 15 + (uy + 5 - 15) * u + Math.sin(u * Math.PI) * sag, "p");
      }
    }
    const s = (f % 12) / 12;
    dot(9 + (ux + 1 - 9) * s, 15 + (uy + 5 - 15) * s + Math.sin(s * Math.PI), "W");
    steam(3, 6, f, 2); steam(19, 10, f, 14);
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return arancini_balls_8bit;
},
function(){
const pao_de_queijo_8bit = (() => {
  // ポンデケージョ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    3: "#85809a", 4: "#b4b0c4", K: "#251728", v: "#fff6e6", j: "#ffc25a", n: "#cf8d1e", o: "#ffcb3d",
    p: "#ffe870", q: "#fff8c0", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function steam(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 18) return;
    const k = Math.floor(t / 5), dx = [0, 1, 0, -1][k % 4];
    dot(x + dx, y - k, "3");
    dot(x + [0, 1, 0, -1][(k + 1) % 4], y - k - 1, "4");
  }

  function scene(f) {
    const bun = (x, y) => part(() => map(x, y, [
      "..ppp..",
      ".pqqpo.",
      "pqpppoo",
      "ppppEoo",
      "opEoooo",
      ".noonn."
    ]));
    bun(3, 9); bun(14, 9); bun(9, 8); bun(5, 11); bun(12, 11);
    // 籠
    part(() => map(3, 15, [
      "EjEEDCEjEEDCEjEEDC",
      "CCDDCCCCDDCCCCDDCC",
      ".jDBjDBjDBjDBjDB..",
      ".BjDBjDBjDBjDBjD..",
      "..jDBjDBjDBjDB....",
      "...BBBBBBBBBBB...."
    ]));
    // 二つに割れる一個
    const t = f % 48;
    const sep = Math.round(t < 6 ? 0 : t < 20 ? (t - 6) / 14 * 3 : t < 32 ? 3 : t < 42 ? (42 - t) / 10 * 3 : 0);
    if (sep) {
      part(() => {
        for (const y of [5, 7, 8]) for (let x = 11 - sep; x <= 12 + sep; x++) put(x, y + (y > 6 && Math.abs(x - 11.5) < 1.5 ? 1 : 0), y === 5 ? "q" : "p");
      });
    }
    part(() => {
      map(8 - sep, 3, ["..pp", ".pqq", "pqpp", "pppp", "oppp", "noop", ".non"]);
      if (sep) rect(11 - sep, 4, 1, 5, "v");
    });
    part(() => {
      map(12 + sep, 3, ["pp..", "ppo.", "pooo", "pooo", "pooo", "oonn", "onn."]);
      if (sep) rect(12 + sep, 4, 1, 5, "v");
    });
    if (sep > 1) { steam(11, 4, f, 0); steam(12, 4, f, 12); }
    else { steam(5, 8, f, 4); steam(18, 8, f, 16); }
    if (f % 16 < 8) star(3, 4, "o", "q");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return pao_de_queijo_8bit;
}
]);
