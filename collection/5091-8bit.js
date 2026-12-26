window.pixelBatch("5091-8bit",[
function(){
const cheesemaker_8bit = (() => {
  // 山のチーズ職人　12fps・64コマ
  const S = 24, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", r: "#2f64b4", W: "#ffffff", H: "#f6b88a", G: "#d58a62", D: "#f07a9c", V: "#7c4c34", B: "#d9dce8", A: "#a7a8c0", h: "#d89452", f: "#7a4028", j: "#e0961f", k: "#ffcb3d", l: "#fff09a", i: "#a5600f", s: "#4fa4e4" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, PI = Math.PI, rd = Math.round;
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
    const flip = f >= 40;
    const s = flip ? (f - 40) / 24 : 0;
    const lift = flip ? rd(sin(s * PI) * 3) : 0;
    const rub = flip ? 0 : rd(2 * sin(f * PI / 5));
    part(() => {
      rect(7, 11, 9, 6, "r");
      rect(9, 12, 5, 5, "W");
    });
    part(() => {
      map(8, 7, [
        "HHHHHHH",
        "HKHGHKH",
        "DVVGVVD",
        ".HHHHH."
      ]);
    });
    part(() => {
      map(7, 2, [
        "..WWWW...",
        ".WWWWWBB.",
        "WWWWWWWBB",
        ".WWWWWBB.",
        "..AAAAA.."
      ]);
    });
    part(() => {
      rect(3, 18, 18, 1, "h");
      rect(4, 19, 2, 2, "f"); rect(18, 19, 2, 2, "f");
    });
    part(() => {
      if (!flip) {
        ell(9.5, 16, 5.5, 1.5, "j");
        ell(9.5, 14.5, 5.5, 1.2, "k");
        rect(6, 14, 4, 1, "l");
        rect(5, 17, 10, 1, "i");
      } else {
        const r = Math.abs(sin(s * PI));
        ell(9.5, 15.5 - lift, 5.5, 1.8 + r * 2.4, "j");
        ell(9.5, 15.5 - lift, 4, 0.8 + r * 2, "k");
      }
    });
    part(() => {
      map(15, 13, [
        "...ll.",
        ".llllk",
        "kkkikk",
        "kikkkj",
        "kkkikj"
      ]);
    });
    const lx = flip ? 4 : 5 + rd(rub / 2), ly = flip ? 15 - lift : 13;
    const rx = flip ? 15 : 12 + rub, ry = flip ? 15 - lift : 13;
    part(() => {
      line(7, 12, 4, 12, "s"); line(4, 12, lx, ly, "s");
      line(15, 12, rx + 1, ry - 1, "r");
    });
    part(() => {
      if (!flip) rect(rx - 1, ry + 1, 4, 1, "B");
      rect(lx - 1, ly, 2, 2, "H");
      rect(rx, ry, 2, 2, "H");
    });
    const gl = f % 20;
    if (gl < 10) spark(18, 14, gl < 2 || gl > 7 ? 0 : gl < 4 || gl > 5 ? 1 : 2, "l");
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
return cheesemaker_8bit;
},
function(){
const airplane_mode_8bit = (() => {
  // 機内モード　12fps・60コマ
  const S = 24, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", q: "#23386e", r: "#2f64b4", t: "#a6dcff", s: "#4fa4e4", W: "#ffffff", A: "#a7a8c0" };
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
    part(() => { ell(9.5, 13.5, 6.8, 6.8, "q"); });
    ell(9.5, 13, 6.5, 6.2, "r");
    px(5, 10, "t"); px(6, 9, "t"); px(4, 12, "s"); px(4, 13, "s");
    let d = 0, on = true;
    if (f >= 10 && f < 28) d = Math.pow((f - 10) / 18, 2) * 14;
    else if (f >= 28 && f < 36) on = false;
    else if (f >= 36 && f < 48) d = -Math.pow(1 - (f - 36) / 12, 2) * 2;
    else if (f < 10) d = f > 3 && f % 10 >= 5 ? 1 : 0;
    d = rd(d);
    if (d > 6) on = false;
    if (on) {
      map(5 + d, 9 - d, [
        ".......WW",
        ".WW...WWW",
        ".WWWWWWW.",
        "...WWWW..",
        "...WWWW..",
        "..WWWWW..",
        "WWWW.WW..",
        "..WW.WW..",
        "..W......"
      ]);
      if (f >= 12 && f < 28) {
        line(5 + d, 16 - d, 3 + d, 18 - d, "t");
        line(8 + d, 19 - d, 7 + d, 20 - d, "W");
      }
    }
    let arcs = 3;
    if (f >= 13 && f < 17) arcs = 2;
    else if (f >= 17 && f < 21) arcs = 1;
    else if (f >= 21 && f < 46) arcs = 0;
    else if (f >= 46 && f < 50) arcs = 1;
    else if (f >= 50 && f < 54) arcs = 2;
    part(() => { rect(14, 8, 2, 2, arcs > 0 ? "t" : "A"); }, "q");
    if (arcs > 1) part(() => { map(14, 5, ["ss..", "..s.", "...s", "...s"]); });
    if (arcs > 2) part(() => { map(14, 2, ["ttt....", "...t...", "....t..", ".....t.", "......t", "......t", "......t"]); });
    if (f >= 26 && f < 36) spark(16, 12, f < 29 || f > 32 ? 1 : 2, "t");
    if (f < 10 || f >= 54) spark(4, 5, f % 6 < 3 ? 1 : 0, "t");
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
return airplane_mode_8bit;
},
function(){
const star_nosed_mole_8bit = (() => {
  // ホシバナモグラ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", U: "#553228", V: "#7c4c34", g: "#ab6434", Q: "#2c2234", W: "#ffffff", D: "#f07a9c", E: "#ffc0cc", a: "#6e1423", f: "#7a4028", C: "#b8446c", M: "#fff2cc" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, PI = Math.PI, rd = Math.round;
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
    const bob = sin(t * 4) > 0.5 ? 1 : 0;
    part(() => {
      ell(11.5, 11 + bob, 7, 8, "U");
      ell(11, 10 + bob, 5.5, 6.5, "V");
    });
    for (const [x, y] of [[9, 2], [11, 2], [13, 2], [8, 6], [14, 5]]) px(x, y + bob + (y === 2 ? 1 : 0), "g");
    const blink = f > 30 && f < 34;
    for (const x of [7, 15]) {
      if (blink) rect(x, 8 + bob, 2, 1, "K");
      else { rect(x, 7 + bob, 2, 2, "Q"); px(x, 7 + bob, "W"); }
    }
    part(() => {
      map(8, 8 + bob, f % 8 < 4 ? [
        "...DD...",
        ".D.DD.D.",
        "..DEED..",
        "DDEaaEDD",
        "DDEaaEDD",
        "..DEED..",
        ".D.DD.D.",
        "...DD..."
      ] : [
        ".D....D.",
        "..DDDD..",
        "DDDEEDDD",
        "..EaaE..",
        "..EaaE..",
        "DDDEEDDD",
        "..DDDD..",
        ".D....D."
      ]);
    }, "a");
    part(() => {
      ell(11.5, 20, 8.5, 1.4, "f");
      rect(6, 19, 3, 1, "g"); rect(14, 19, 4, 1, "g");
    });
    const dig = sin(t * 4);
    for (const [x, lift] of [[3, dig > 0.4 ? 2 : 0], [15, dig < -0.4 ? 2 : 0]]) {
      part(() => {
        map(x, 14 - lift, x < 12 ? [
          "..DDD.",
          ".DEDDD",
          "DEDDDD",
          "DDCDCD",
          "M.M.M."
        ] : [
          ".DDD..",
          "DEDDD.",
          "DEDDDD",
          "DCDCDD",
          ".M.M.M"
        ]);
      }, "a");
    }
    for (let i = 0; i < 2; i++) {
      const d = i % 2 ? 1 : -1;
      const s = (f / 12 + i * 0.5) % 1;
      front(() => px(11.5 + d * (9 + s), 19 - sin(s * PI) * 4, "g"));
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
return star_nosed_mole_8bit;
},
function(){
const tree_kangaroo_8bit = (() => {
  // キノボリカンガルー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", V: "#7c4c34", U: "#553228", g: "#ab6434", f: "#7a4028", L: "#ecd09a", o: "#62ac45", p: "#aedb5c", n: "#34793f", m: "#1f4f3a", C: "#b8446c", D: "#f07a9c", a: "#6e1423", W: "#ffffff", M: "#fff2cc" };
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
    const sw = sin(t);
    const breathe = sin(t * 2) > 0.4 ? 1 : 0;
    part(() => {
      rect(3, 15, 18, 2, "V");
      rect(3, 16, 18, 1, "U");
      line(18, 14, 20, 11, "V");
    });
    part(() => {
      const tx = 5 + rd(sw * 1.6);
      line(7, 13, 4, 15, "g"); line(8, 13, 5, 15, "g");
      line(4, 15, tx, 19, "g"); line(5, 15, tx + 1, 19, "f");
      rect(tx, 19, 2, 2, "L");
    });
    for (const [x, y] of [[18, 9], [19, 17], [2, 13]]) {
      part(() => map(x - (x < 3 ? 0 : 1), y, [".op", "onn"]), "m");
    }
    part(() => {
      ell(9, 12, 4, 3.6 + breathe * 0.4, "g");
      ell(11, 13, 2, 2.5, "L");
    });
    const tw = f % 24;
    const twitch = tw === 3 || tw === 4 || tw === 9 ? 1 : 0;
    const blink = f > 36 && f < 40;
    const y = 4 + breathe;
    part(() => {
      map(10, 2 + breathe, [".g.", "gCg", "gCg"]);
      map(16 + twitch, 2 + breathe + twitch, [".g.", "gCg", "gCg"]);
      map(10, y, [
        ".ggggggg.",
        "ggggggggg",
        "gKKgggKKg",
        "gKKLLLKKg",
        "gDLLaLLDg",
        ".LLLfLLL.",
        "..LLLLL.."
      ]);
    });
    if (blink) {
      rect(11, y + 2, 2, 1, "g"); rect(16, y + 2, 2, 1, "g");
    } else {
      px(11, y + 2, "W"); px(16, y + 2, "W");
    }
    line(9, 12, 11, 14, "f"); line(11, 14, 14, 14, "f");
    line(16, 12, 17, 14, "f");
    rect(13, 14, 2, 2, "U"); rect(17, 14, 2, 2, "U");
    rect(6, 14, 4, 2, "f");
    px(13, 16, "M"); px(18, 16, "M"); px(8, 16, "M");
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
return tree_kangaroo_8bit;
},
function(){
const victoria_pigeon_8bit = (() => {
  // オウギバト　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", C: "#b8446c", D: "#f07a9c", q: "#23386e", B: "#d9dce8", r: "#2f64b4", a: "#6e1423", s: "#4fa4e4", t: "#a6dcff", W: "#ffffff", Q: "#2c2234", z: "#6c6a86", c: "#dc3a36", A: "#a7a8c0", y: "#3d3a52" };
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

  function scene(f, t) {
    const s = sin(t * 2);
    const hx = rd(s), hy = rd(Math.max(0, s) * 1.6);
    part(() => {
      for (const x of [11, 15]) {
        rect(x, 18, 1, 3, "C");
        rect(x - 2, 20, 3, 1, "D");
      }
    });
    part(() => { poly([[16, 12], [21, 16], [21, 19], [16, 18]], "q"); rect(20, 16, 1, 3, "B"); });
    part(() => {
      ell(13, 14.5, 5.5, 3.8, "r");
      ell(10, 15, 2.6, 2.8, "a");
      px(9, 14, "C"); px(10, 15, "C");
    }, "q");
    part(() => {
      map(12, 12, [
        "ssss...",
        ".tttWW.",
        "..aaaar",
        "....qqq"
      ]);
    }, "q");
    part(() => { line(9 + hx, 11 + hy, 10, 14, "r"); line(10 + hx, 11 + hy, 11, 14, "r"); line(11 + hx, 11 + hy, 12, 13, "r"); }, "q");
    const cx = 8 + hx, cy = 10 + hy;
    const wave = f % 24 < 12 ? 0 : 1;
    [[-4, -4], [-2, -5], [0, -6], [2, -5], [4, -4]].forEach(([dx, dy], i) => {
      const w = i % 2 === wave ? 1 : 0;
      line(cx + (dx >> 1), cy - 2, cx + dx, cy + dy + w, "s");
      px(cx + dx, cy + dy + w, "W");
      px(cx + dx, cy + dy + w - 1, "t");
    });
    part(() => { ell(cx, cy + 0.5, 2.8, 2.4, "s"); }, "q");
    rect(cx - 3, cy, 5, 1, "Q");
    if (f > 40 && f < 43) px(cx - 1, cy, "z");
    else px(cx - 1, cy, "c");
    part(() => { rect(cx - 5, cy + 2, 3, 1, "A"); rect(cx - 4, cy + 1, 2, 1, "y"); });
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
return victoria_pigeon_8bit;
},
function(){
const christmas_tree_worm_8bit = (() => {
  // イバラカンザシ　12fps・60コマ
  const S = 24, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", R: "#4a3a50", z: "#6c6a86", A: "#a7a8c0", D: "#f07a9c", o: "#62ac45", j: "#e0961f", J: "#c9a46e", a: "#6e1423", c: "#dc3a36", d: "#ff7058", q: "#23386e", r: "#2f64b4", t: "#a6dcff", s: "#4fa4e4" };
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
    const ext = k => {
      if (k < 30) return 1;
      if (k < 34) return 1 - (k - 29) / 4;
      if (k < 44) return 0;
      const s = Math.min(1, (k - 43) / 14);
      return 1 - (1 - s) * (1 - s);
    };
    part(() => {
      ell(11.5, 18.5, 8.5, 2.3, "R");
      ell(6, 18, 3, 2, "R");
      ell(17, 17.5, 3, 2.5, "R");
      rect(5, 17, 3, 1, "z"); rect(11, 17, 3, 1, "z"); rect(16, 16, 3, 1, "A");
    });
    rect(4, 20, 2, 1, "D"); rect(10, 20, 3, 1, "o"); rect(19, 19, 2, 1, "j");
    const spin = Math.floor(f / 5);
    function crown(cx, baseY, widths, ramp, e, phase) {
      part(() => { rect(cx - 2, baseY, 4, 1, "J"); });
      const n = rd(widths.length * e);
      if (!n) return;
      part(() => {
        for (let i = 0; i < n; i++) {
          const y = baseY - n + i;
          const w = widths[i];
          const dx = rd(sin(t * 2 + phase) * (n - i) / widths.length);
          for (let k = -w; k < w; k++) {
            const m = (k + i + spin + 30) % 3;
            px(cx + k + dx, y, m === 0 ? ramp[2] : m === 1 ? ramp[1] : ramp[0]);
          }
        }
        px(cx + rd(sin(t * 2 + phase)), baseY - n - 1, ramp[2]);
      }, ramp[0]);
    }
    crown(8, 16, [1, 2, 1, 2, 3, 2, 3, 4, 3, 4, 5, 3], ["a", "c", "d"], ext(f), 0);
    crown(16, 15, [1, 2, 1, 3, 2, 3, 4, 3, 4, 2], ["q", "r", "t"], ext((f + 58) % 60), 2.4);
    if (f >= 33 && f < 45) {
      const s = f - 33;
      for (const [x, y] of [[8, 14], [16, 13]]) {
        front(() => { px(x - 2 + rd(sin(s)), y - s * 0.7, "t"); px(x + 1 - rd(sin(s)), y - s - 1, "s"); });
      }
    }
    for (let i = 0; i < 4; i++) {
      const s = (f / 60 + i / 4) % 1;
      front(() => px([4, 12, 19, 13][i] + rd(sin(s * 8 + i) * 0.6), 14 - s * 12, "t"));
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
return christmas_tree_worm_8bit;
},
function(){
const lahmacun_8bit = (() => {
  // 薄焼きのラフマジュン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", g: "#ab6434", h: "#d89452", L: "#ecd09a", b: "#a8202c", c: "#dc3a36", o: "#62ac45", p: "#aedb5c", M: "#fff2cc", l: "#fff09a", Y: "#ffe94a", j: "#e0961f", i: "#a5600f", A: "#a7a8c0" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, cos = Math.cos, rd = Math.round;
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
  function steam(x0, yb, h, f, t, off) {
    front(() => {
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(f / 4) + off) % 4) + 4) % 4 > 1) continue;
        px(x0 + rd(0.8 * sin(k * 1.3 - 2 * t + off)), yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const curl = 0.5 - 0.5 * cos(t);
    part(() => {
      ell(11.5, 15, 8.5, 5.5, "g");
      ell(11.5, 14, 8.5, 5, "h");
      ell(11.5, 13.5, 8, 4.5, "L");
    });
    part(() => { ell(11.5, 14, 6.5, 3.5, "b"); }, "g");
    for (const [x, y] of [[8, 12], [11, 11], [14, 12], [7, 15], [12, 16], [9, 14]]) px(x, y, "c");
    for (const [x, y] of [[10, 13], [13, 11], [8, 16], [11, 15], [16, 13], [9, 11]]) px(x, y, x % 2 ? "o" : "p");
    for (const [x, y] of [[13, 13], [7, 13], [10, 17]]) px(x, y, "M");
    part(() => {
      map(12, 13, [
        "..lll..",
        ".lYMYl.",
        "lYYMYYl",
        "jjjjjjj"
      ]);
    }, "i");
    const w = 2 + rd(curl * 2), x = 3 + rd(curl * 2);
    part(() => {
      rect(x, 11, w, 8, "L");
      rect(x, 11, 1, 8, "M");
      rect(x + w - 1, 12, 1, 7, "h");
      rect(x, 10, w, 2, "M");
      rect(x + 1, 19, w - 1, 1, "g");
    });
    px(x + 1, 11, "c"); px(x + 1, 14, "g");
    steam(7, 7, 5, f, t, 0);
    steam(12, 6, 5, f, t, 2);
    steam(17, 7, 5, f, t, 1);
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
return lahmacun_8bit;
},
function(){
const banh_xeo_8bit = (() => {
  // ベトナムの米粉クレープ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", n: "#34793f", o: "#62ac45", f: "#7a4028", X: "#f2a81d", W: "#ffffff", B: "#d9dce8", M: "#fff2cc", Z: "#ff8a2a", H: "#f6b88a", c: "#dc3a36", a: "#6e1423", k: "#ffcb3d", j: "#e0961f", l: "#fff09a", p: "#aedb5c", m: "#1f4f3a", A: "#a7a8c0" };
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
  function steam(x0, yb, h, f, t, off) {
    front(() => {
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(f / 4) + off) % 4) + 4) % 4 > 1) continue;
        px(x0 + rd(0.8 * sin(k * 1.3 - 2 * t + off)), yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    part(() => {
      poly([[3, 18], [6, 15], [18, 14], [21, 17], [19, 21], [5, 21]], "n");
      line(4, 18, 20, 18, "o");
    });
    part(() => {
      rect(4, 15, 16, 3, "f");
      rect(6, 18, 12, 1, "X");
    });
    for (let x = 4; x < 20; x += 2) {
      px(x, 16, "W"); px(x + 1, 17, "B"); px(x + (x % 4 ? 1 : 0), 15, "M");
    }
    for (const x of [6, 11, 15]) {
      part(() => map(x, 16, [".ZZ.", "ZMHc", "c..."]), "a");
    }
    const lift = sin(t) > 0.5 ? 1 : 0;
    part(() => {
      poly([[3, 15], [3.5, 12], [6, 9], [9, 7.5], [14, 7.5], [17.5, 9], [20, 12], [21, 16], [17, 14], [14, 15], [11, 14], [8, 15], [5, 14]].map(([x, y]) => [x, y - lift]), "k");
    });
    for (const [x, y] of [[4, 12], [6, 10], [9, 8], [12, 8], [15, 9], [18, 11], [19, 13]]) px(x, y - lift, "j");
    for (const [x, y] of [[7, 10], [8, 10], [6, 11], [9, 9], [10, 9]]) px(x, y - lift, "l");
    for (const [x, y] of [[13, 11], [14, 11], [10, 12], [16, 13]]) px(x, y - lift, "X");
    part(() => {
      map(3, 18, [".op.", "onpp", ".on."]);
      map(17, 17, [".po.", "ppno", ".no."]);
    }, "m");
    steam(8, 5, 4, f, t, 0);
    steam(12, 5, 4, f, t, 2);
    steam(16, 5, 4, f, t, 1);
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
return banh_xeo_8bit;
},
function(){
const kunafa_8bit = (() => {
  // とろけるクナーファ　12fps・64コマ
  const S = 24, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", A: "#a7a8c0", B: "#d9dce8", i: "#a5600f", j: "#e0961f", X: "#f2a81d", k: "#ffcb3d", Z: "#ff8a2a", o: "#62ac45", p: "#aedb5c", n: "#34793f", e: "#4a2420", M: "#fff2cc", W: "#ffffff", J: "#c9a46e", l: "#fff09a" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, cos = Math.cos, rd = Math.round;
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
  function steam(x0, yb, h, f, t, off) {
    front(() => {
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(f / 4) + off) % 4) + 4) % 4 > 1) continue;
        px(x0 + rd(0.8 * sin(k * 1.3 - 2 * t + off)), yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    const dy = rd((0.5 - 0.5 * cos(t)) * 4);
    part(() => {
      ell(11.5, 18, 8.8, 2.4, "A");
      ell(11.5, 17.5, 8, 1.8, "B");
    });
    part(() => {
      ell(10.5, 16, 7.5, 2.8, "i");
      rect(3, 13, 16, 3, "j");
      ell(10.5, 13, 7.5, 2.8, "X");
    });
    for (const [x, y] of [[5, 13], [8, 11], [13, 13], [10, 15], [15, 12], [4, 15], [12, 17], [7, 17]]) px(x, y, "k");
    for (const [x, y] of [[7, 13], [11, 14], [4, 12], [14, 14], [9, 16]]) px(x, y, "Z");
    for (const [x, y] of [[7, 12], [8, 13], [10, 12], [6, 14], [9, 14]]) px(x, y, "o");
    px(9, 12, "p"); px(7, 14, "p"); px(8, 12, "n");
    poly([[12, 13], [19, 12], [19, 14], [16, 15]], "e");
    line(13, 14, 16, 16, "M");
    const wx = 16, wy = 8 - dy;
    part(() => {
      line(wx - 3, wy + 3, 13, 14, "M");
      line(wx, wy + 4, 15, 14, "W");
      line(wx + 3, wy + 3, 17, 13, "M");
      rect(13, 13, 5, 2, "M");
    }, "J");
    part(() => {
      map(wx - 4, wy - 2, [
        "...kXk...",
        ".kopXokX.",
        "XXXokXXXj",
        "jXZXXXjji",
        ".MMjjMMi."
      ]);
    }, "i");
    steam(5, 8, 6, f, t, 0);
    steam(9, 7, 5, f, t, 2);
    const s = f % 32;
    if (s < 12) spark(5, 12, s < 3 || s > 8 ? 0 : 1, "l");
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
return kunafa_8bit;
},
function(){
const gohei_mochi_8bit = (() => {
  // 五平餅　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", L: "#ecd09a", J: "#c9a46e", g: "#ab6434", M: "#fff2cc", X: "#f2a81d", f: "#7a4028", e: "#4a2420", h: "#d89452", l: "#fff09a", W: "#ffffff", A: "#a7a8c0" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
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
  function steam(x0, yb, h, f, t, off) {
    front(() => {
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(f / 4) + off) % 4) + 4) % 4 > 1) continue;
        px(x0 + rd(0.8 * sin(k * 1.3 - 2 * t + off)), yb - k, "A");
      }
    });
  }

  function scene(f, t) {
    function oval(cx, cy, rx, ry, c) {
      for (let y = 2; y < 22; y++) {
        for (let x = 2; x < 22; x++) {
          const u = (x - cx - (y - cy)) * 0.7071, v = (x - cx + y - cy) * 0.7071;
          if ((u / rx) * (u / rx) + (v / ry) * (v / ry) <= 1.05) px(x, y, c);
        }
      }
    }
    part(() => {
      line(3, 19, 9, 13, "L");
      line(3, 20, 10, 13, "J");
      line(4, 20, 10, 14, "g");
    });
    part(() => { oval(13, 10, 8.2, 5.6, "M"); });
    part(() => {
      oval(13.2, 9.8, 6.8, 4.3, "g");
      oval(13.8, 9.2, 5, 2.6, "X");
    }, "f");
    for (const [x, y] of [[15, 6], [12, 10], [15, 11], [10, 13], [17, 8]]) {
      px(x, y, "f"); px(x + 1, y, "f"); px(x, y + 1, "e");
    }
    px(12, 7, "h"); px(11, 8, "h"); px(13, 6, "h");
    const p = f / 48;
    if (p < 0.85) spark(9 + p * 10, 14 - p * 9, p < 0.1 || p > 0.75 ? 0 : 1, "l");
    if (f % 16 < 8) spark(16, 12, f % 16 < 2 || f % 16 > 5 ? 0 : 1, "l");
    steam(4, 11, 7, f, t, 0);
    steam(8, 7, 5, f, t, 2);
    steam(19, 20, 5, f, t, 1);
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
return gohei_mochi_8bit;
}
]);
