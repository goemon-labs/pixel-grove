window.pixelBatch("4421-8bit",[
function(){
const ukai_fisher_8bit = (() => {
  // 鵜匠　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", r: "#d92a35", P: "#ffb4bc", o: "#f7901e", y: "#ffd24a", Y: "#fff29c", c: "#62bdea", N: "#3c4f8e", S: "#6a6c84", k: "#42384e", f: "#ffd0a4", F: "#e3915c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const flame = Math.floor(f / 2) % 4;
    const nk = Math.sin(p * 2) > 0 ? 1 : 0;
    const bob = f % 24 < 12 ? 0 : 1;
    // かがり火の柱と籠
    rect(17, 10, 1, 9, "b");
    put(16, 19, "b"); put(18, 19, "b");
    art(15, 8, ["SSSSS", ".kSk."]);
    art(15, 2, [
      [".....", "..r..", ".ror.", ".oyo.", "royor", "oyYyo"],
      ["...r.", "..ro.", "r.oo.", "ooyor", "oyyoo", "oyYyo"],
      [".r...", ".or..", ".oo.r", "royoo", "ooyyo", "oyYyo"],
      ["..r..", "..o..", ".roo.", "royor", "oyyyo", "oyYyo"]
    ][flame]);
    dot(14 + flame % 2, 6 - flame, "y");
    // 脚
    art(9, 17, ["kk..kk", "kk..kk", "SSk.SSk"]);
    // 黒装束と腰みの
    art(7, 10 + bob, [
      "..kkkkkk..",
      ".kkNkkNkk.",
      "kkkkNNkkkk",
      "kk.kkkk.kk",
      "ff.kkkk.ff"
    ]);
    const s = Math.round(Math.sin(p * 2));
    art(8, 15, ["tyyyyyyt", "yyytyyty"], true);
    for (let k = 0; k < 4; k++) put(8 + k * 2 + (s > 0 ? 1 : 0), 17, "y");
    // 頭と頭巾
    art(7, 3 + bob, [
      "..SSSS..",
      ".SSSSSS.",
      "SSkkkkSSS",
      "SffffffSS",
      "SfKffKfS.S",
      ".PffffP.",
      "..fFFf.."
    ], true);
    if (f > 44) { put(9, 7 + bob, "F"); put(12, 7 + bob, "F"); }
    // 手縄
    line(7, 14 + bob, 4, 14, "m");
    line(16, 14 + bob, 17, 15, "m");
    // 首を振る鵜
    art(2 + nk, 11, [
      ".NNN",
      "yWNN",
      "yyNN",
      "..NN"
    ], true);
    art(2, 15, [
      ".NNN..",
      "NNccNN",
      "NNNccNN",
      ".NNNN.."
    ], true);
    put(4, 19, "y"); put(6, 19, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ukai_fisher_8bit;
},
function(){
const gaucho_rider_8bit = (() => {
  // 草原のガウチョ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", B: "#633420", r: "#d92a35", y: "#ffd24a", g: "#6cc444", G: "#2c7a34", C: "#2b6fb8", s: "#a6acbe", S: "#6a6c84", k: "#42384e", f: "#ffd0a4", F: "#e3915c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const spin = p * 2;
    const bob = Math.sin(spin) > 0.5 ? 1 : 0;
    const hand = [16 + Math.round(Math.cos(spin)), 7 + Math.round(Math.sin(spin) * 0.6)];
    const balls = [0, 1, 2].map(i => {
      const a = spin + i * TAU / 3;
      return { x: Math.round(10.5 + Math.cos(a) * 7.5), y: Math.round(4.2 + Math.sin(a) * 1.2), front: Math.sin(a) > 0, a };
    });
    function bola(b) {
      line(hand[0], hand[1], b.x, b.y, "b");
      art(b.x - 1, b.y - 1, ["mt", "tb"], true);
      dot(10.5 + Math.cos(b.a - 0.45) * 8.5, 3.6 + Math.sin(b.a - 0.45) * 2, "s");
    }
    balls.forEach(bola);
    // ブーツとボンバチャ
    art(6, 18, [".bb..bb.", "bbb..bbb"]);
    art(6, 16, ["mmmmmmmm", "mmm..mmm"]);
    // 上着と幅広の革帯
    art(7, 14, ["CCrrCC"]);
    art(7, 15, ["tyyyyt"]);
    // 左腕は腰、右腕は振り上げ
    art(4, 14, [".CC", "Cff"]);
    line(13, 14, 16, 11, "C"); line(16, 11, hand[0], hand[1] + 1, "C");
    art(hand[0] - 1, hand[1], ["ff", "ff"], true);
    // 顔と赤い首巻き
    art(6, 9 + bob, [
      "kffffffk",
      "kfKffKfk",
      ".fBBBBf.",
      "..ffff..",
      "..rrrr.."
    ], true);
    if (f > 44) { put(8, 10 + bob, "F"); put(11, 10 + bob, "F"); }
    // 平たい帽子
    art(4, 6 + bob, [
      "...SSSSSS...",
      "...rryrrr...",
      "SSSSSSSSSSSS"
    ], true);
    // 草
    art(2, 18, ["g.g", "GGG"]);
    art(17, 18, ["g.g", "GGG"]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return gaucho_rider_8bit;
},
function(){
const ice_sculptor_8bit = (() => {
  // 氷の彫刻家　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#f4ead8", t: "#cf9448", b: "#9a5e2c", r: "#d92a35", R: "#8a1226", P: "#ffb4bc", y: "#ffd24a", c: "#62bdea", C: "#2b6fb8", a: "#c8ecff", n: "#22305c", s: "#a6acbe", k: "#42384e", h: "#d4d9e4", f: "#ffd0a4", F: "#e3915c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const t = f % 12;
    const up = t < 3 ? 0 : t < 5 ? 1 : t < 8 ? 2 : 0;
    const hit = t === 8 || t === 9;
    const bob = hit ? 1 : 0;
    // 氷の台
    art(11, 15, [
      "aaaaaaaaa",
      "cWaaaccac",
      "caWaaaccc",
      "cccccccCc",
      ".CCCCCCC."
    ]);
    // 白鳥の氷像
    art(11, 4, [
      "..aaa....",
      ".aaKaa...",
      "ccaWaa...",
      "...aaa...",
      "...caa...",
      "..caa....",
      ".caa...a.",
      ".caaaaaWa",
      ".cWaaWaaa",
      "..ccaacc.",
      "...cccc.."
    ], true);
    // 脚と長靴
    art(3, 16, ["nn..nn", "bb..bb", "bbb.bbb"]);
    // 防寒着
    art(3, 11 + bob, [
      ".rrrrr.",
      "rrrWrrr",
      "rrrWrrr",
      "rrrWrrr",
      "wwwwwww"
    ]);
    // 毛皮つきフード
    art(2, 4 + bob, [
      "..rrrr..",
      ".rrrrrr.",
      "rrwwwwrr",
      "rwffffwr",
      "rwfKfKwr",
      "rwPffPwr",
      ".rwwwwr.",
      "..RRRR.."
    ], true);
    if (f > 44) { put(5, 8 + bob, "F"); put(7, 8 + bob, "F"); }
    // 奥の腕と木槌
    const mx = 2, my = 13 - up * 2;
    line(3, 13 + bob, mx, my + 1, "R");
    art(mx, my - 2, ["tt", "bb", "kk"], true);
    // 手前の腕とのみ
    const push = hit ? 1 : 0;
    line(8 + push, 13, 11 + push, 13, "s");
    put(12 + push, 13, "h");
    art(6 + push, 12, ["rr.", "rkk", ".kk"], true);
    // 氷片
    if (t >= 8) {
      const d = t - 7;
      for (const [vx, vy, c] of [[-0.8, -1.4, "c"], [0.4, -1.8, "a"], [1.2, -1, "c"], [-0.4, 1.2, "a"], [1, 1, "C"]]) dot(12 + vx * d, 13 + vy * d + d * d * 0.15, c);
      if (hit) spark(13, 12, t === 8, "c");
    }
    const s = [[18, 6], [18, 18], [10, 3], [18, 3]][Math.floor(f / 12)];
    if (t < 6) spark(s[0], s[1], t < 3, "c");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ice_sculptor_8bit;
},
function(){
const astronomer_scholar_8bit = (() => {
  // 天文学者　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", t: "#cf9448", B: "#633420", r: "#d92a35", p: "#ff7a68", P: "#ffb4bc", y: "#ffd24a", g: "#6cc444", c: "#62bdea", C: "#2b6fb8", a: "#c8ecff", n: "#22305c", N: "#3c4f8e", h: "#d4d9e4", f: "#ffd0a4", F: "#e3915c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const sway = Math.round(Math.sin(p * 2) * 0.8);
    const bob = f % 24 < 12 ? 0 : 1;
    // 頭上を巡る星と惑星の模型
    const orbit = [0, 1, 2].map(i => {
      const a = p + i * TAU / 3;
      return { x: Math.round(10 + Math.cos(a) * 6.5), y: Math.round(5 + Math.sin(a) * 1.8), front: Math.sin(a) > 0, i };
    });
    function body(o) {
      if (o.i === 0) art(o.x - 1, o.y - 1, [".y.", "yWy", ".y."], true);
      else if (o.i === 1) art(o.x - 1, o.y - 1, ["cg", "cC"], true);
      else art(o.x - 1, o.y - 1, ["pp", "rr"], true);
    }
    orbit.filter(o => !o.front).forEach(body);
    // 星柄の紺の長衣と靴
    art(5 + sway, 14, [
      ".nnnnnn.",
      ".nNynnnn",
      "nnnnnNnn",
      "nynnnnyn",
      "nnnNnnnnn"
    ]);
    art(6, 19, ["BB..BB"]);
    art(6, 13, [".nnnnn.", "nnyynnn"]);
    // 頭と白いひげ
    art(5, 8 + bob, [
      "hfffffff",
      "hfKffKff",
      "hPfffffF",
      "hhWWWWWh",
      ".hWWWWW.",
      "..hWWh.."
    ], true);
    // 丸眼鏡
    for (const x of [6, 9]) { put(x, 9 + bob, "y"); put(x + 2, 9 + bob, "y"); put(x + 1, 8 + bob, "y"); put(x + 1, 10 + bob, "y"); put(x + 1, 9 + bob, f > 44 ? "F" : "K"); }
    // 尖り帽子
    art(3 + sway, 3 + bob, [
      "...nn.......",
      "...NNn......",
      "....NnnN....",
      "...NnnynN...",
      "...yyyyyy...",
      ".nnnnnnnnnn."
    ], true);
    // 真鍮の筒と手
    art(12, 7 + bob, [
      "....yya",
      "...tyya",
      "..tyyt.",
      "ttyt...",
      "tt....."
    ], true);
    art(13, 11 + bob, ["ff", "ff", "nn", "nn", "n."], true);
    orbit.filter(o => o.front).forEach(body);
    if (f % 16 < 8) spark(f < 16 ? 18 : f < 32 ? 3 : 17, f < 16 ? 14 : f < 32 ? 13 : 17, f % 16 < 4, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return astronomer_scholar_8bit;
},
function(){
const tsuchinoko_8bit = (() => {
  // ツチノコ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", r: "#d92a35", P: "#ffb4bc", g: "#6cc444", G: "#2c7a34", s: "#a6acbe" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const t = f % 24;
    const air = t >= 8 && t < 20 ? Math.sin((t - 8) / 12 * Math.PI) : 0;
    const h = Math.round(air * 4);
    const sq = (t >= 5 && t < 8) || (t >= 20 && t < 22) ? 1 : 0;
    const wig = Math.round(Math.sin(p * 4) * 0.8);
    const flick = t < 4 || (t >= 12 && t < 16);
    // 草
    art(2, 18, ["g.g", "GGG"]);
    art(10, 18, [".g.", "GGG"]);
    art(17, 18, ["g.g", "GGG"]);
    const Y = y => y - h;
    // 短い尾
    art(16, Y(9 + wig), [".t", ".t", "tt", "tb", "b."]);
    // ふくれた胴
    art(6, Y(10 + sq), sq ? [
      "..ttbbttt..",
      "tttbbbbtbbt",
      "ttttbbttttt",
      "tbbtttbbttt",
      "mmmmmmmmmmt",
      ".bmbmbmbm.."
    ] : [
      "...tbbt....",
      ".ttbbbbtt..",
      "tttbbbttbbt",
      "tttttttbbbt",
      "tbbtttttttt",
      "mmmmmmmmmm.",
      ".mbmbmbm..."
    ]);
    // 頭
    const hy = Y(8 + sq * 2 - (air > 0.3 ? 1 : 0) + (wig > 0 ? 1 : 0));
    art(2, hy, [
      "..ttttt..",
      ".ttbbbtt.",
      "ttttttttt",
      "tWKtttWKt",
      "tKKtttKKt",
      "tPmmmmmPt",
      ".mmKKKmm.",
      "..mmmmm.."
    ], true);
    put(5, hy + 6, "m"); put(6, hy + 6, "K"); put(7, hy + 6, "m"); put(4, hy + 6, "m");
    if (t >= 8 && t < 18) {
      for (const x of [3, 8]) { put(x, hy + 3, "t"); put(x + 1, hy + 3, "K"); put(x + 2, hy + 3, "t"); put(x, hy + 4, "K"); put(x + 1, hy + 4, "t"); put(x + 2, hy + 4, "K"); }
    }
    if (flick) {
      put(6, hy + 7, "r"); put(6, hy + 8, "r"); put(5, hy + 9, "r"); put(7, hy + 9, "r");
    }
    if (t >= 20 || t < 2) {
      const d = t >= 20 ? t - 20 : t + 4;
      dot(3 - d / 3, 17 - d / 3, "s"); dot(18 + d / 4, 17 - d / 3, "s");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return tsuchinoko_8bit;
},
function(){
const amabie_8bit = (() => {
  // アマビエ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#137a7e", "3": "#22b0a4", "4": "#5fe0c4", K: "#251728", W: "#ffffff", R: "#ec6e9c", Q: "#c4487c", T: "#ffd0dc", D: "#3a7bd5", C: "#2b4aa6", F: "#b8e6ff", Z: "#fff0cc", S: "#ff9dba", p: "#ffd04a", o: "#e8a52a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const glow = Math.sin(ph * 2) > 0.4;
    // 桃色と水色の長い髪
    for (let y = 9; y <= 16; y++) {
      const d = Math.round(Math.sin(ph - (y - 9) * 0.25) * (y - 9) / 7);
      const s = y < 12 ? 0 : 1;
      span(y, 4 - s + d, 6 - s + d + (y > 14 ? -1 : 0), "R");
      span(y, 15 + s + d + (y > 14 ? 1 : 0), 17 + s + d, "D");
      put(5 - s + d, y, "Q"); put(16 + s + d, y, "C");
    }
    // 波
    for (let x = 2; x <= 19; x++) {
      const k = (x + Math.floor(f / 3)) % 8;
      put(x, 18, k < 3 ? "F" : "D");
      put(x, 19, "C");
      if (k < 2) put(x, 17, "W");
    }
    // 鱗の体
    for (let y = 10; y <= 15; y++) {
      const e = y === 10 || y === 15 ? 1 : 0;
      for (let x = 7 + e; x <= 14 - e; x++) {
        const scale = (x + (y >> 1) * 2) % 3 === 0 && y % 2 === 1;
        put(x, y, scale ? "2" : glow && x + y < 22 ? "4" : "3");
      }
    }
    // 三つの尾びれ
    const s0 = Math.round(Math.sin(ph)), s1 = Math.round(Math.sin(ph + 2.1)), s2 = Math.round(Math.sin(ph + 4.2));
    art(["..33", "3443", "4..4"], 4 + s0, 16);
    art([".33.", "3443", "4..4"], 9 + s1, 17);
    art(["33..", "3443", "4..4"], 14 + s2, 16);
    // 顔と前髪
    art([
      "....RRRDDD....",
      "..RRTRRDDFDD..",
      ".RRTRRRDDDFDD.",
      ".RRRZZZZZZDDD.",
      "RRRZZZZZZZZDDD",
      "RRRZZZZZZZZDDD",
      "RRQZSZZZZSZCDD",
      "RRQ.ZZZZZZ.CDD"
    ], 4, 2);
    if (f >= 40 && f <= 42) { span(7, 8, 9, "K"); span(7, 12, 13, "K"); }
    else art(["KW..KW", "KK..KK"], 8, 6);
    art(["pppp", ".oo.", ".o.."], 9, 8);
    const sp = [[2, 4], [19, 7], [18, 2]][Math.floor(f / 16)];
    if (f % 16 < 8) spark(sp[0], sp[1], "4");
    if (glow) dot(9, 12, "W");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return amabie_8bit;
},
function(){
const raiju_beast_8bit = (() => {
  // 雷獣　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "8": "#463c56", "9": "#665a78", K: "#251728", W: "#ffffff", F: "#b8e6ff", E: "#62b4ee", D: "#3a7bd5", v: "#eef6ff", p: "#ffd04a", q: "#fff29a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(Math.sin(ph) * 0.8);
    const sn = Math.round(Math.sin(ph * 2));
    // 二股の尾
    for (const d of [0, 1]) {
      line(6 + d, 13 + bob, 3 + d, 10 + bob, "F");
      line(3 + d, 10 + bob, 3 + d + sn, 5 + bob, "F");
      line(8 + d, 11 + bob, 7 + d, 7 + bob, "E");
      line(7 + d, 7 + bob, 8 + d - sn, 4 + bob, "E");
    }
    put(4 + sn, 4 + bob, "v"); put(5 + sn, 3 + bob, "v");
    put(9 - sn, 3 + bob, "v"); put(10 - sn, 2 + bob, "v");
    // 胴と逆立つ毛
    ell(9.5, 13 + bob, 4.6, 2.8, "F");
    const flip = Math.floor(f / 4) % 2;
    for (let k = 0; k < 3; k++) {
      put(7 + k * 2, 10 + bob, "F");
      if ((k + flip) % 2) put(7 + k * 2, 9 + bob, "v");
    }
    // 脚と爪
    for (const x of [5, 8, 12, 15]) {
      rect(x, 14 + bob, 2, 2, x === 8 || x === 12 ? "E" : "F");
      put(x, 16 + bob, "p");
    }
    // 頭
    art([
      "E......E.",
      "FF....FF.",
      "FFF..FFF.",
      "FFFFFFFF.",
      "FpKFFFpKF",
      "vpKFFFpKv",
      "vvvvKKvv.",
      ".vvvvvv.."
    ], 11, 5 + bob);
    // 黒雲
    const d = Math.round(Math.sin(ph));
    ell(5 + d, 18, 3, 1.6, "8"); ell(10 + d, 17.6, 3.6, 2, "9"); ell(15 + d, 18, 3.4, 1.6, "8");
    span(19, 4 + d, 17 + d, "8");
    // 体を走る稲妻
    const bolt = f % 8 < 4
      ? [[7, 12], [8, 13], [9, 12], [10, 13], [11, 14], [5, 18], [6, 17], [7, 18], [8, 18]]
      : [[10, 11], [9, 12], [10, 13], [8, 14], [7, 14], [12, 18], [13, 17], [14, 19], [15, 18]];
    for (const q of bolt) dot(q[0] + (q[1] > 15 ? d : 0), q[1] + (q[1] > 15 ? 0 : bob), "p");
    if (f % 12 < 6) spark(3, 3, "p"); else spark(12, 3, "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return raiju_beast_8bit;
},
function(){
const ouroboros_8bit = (() => {
  // ウロボロス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a", p: "#ffd04a", o: "#e8a52a", q: "#fff29a", d: "#ec3d3c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const c = 10.5, R = 5.9, a = f * TAU / N, gap = TAU - 0.5;
    // 胴の輪（全体がゆっくり回る）
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - c, dy = y - c, r = Math.sqrt(dx * dx + dy * dy);
        const rel = ((Math.atan2(dy, dx) - a) % TAU + TAU) % TAU;
        if (rel > gap) continue;
        const h = rel > 4 ? 2.2 - (rel - 4) / (gap - 4) * 1.1 : 2.2;
        if (r < R - h || r > R + h) continue;
        const wave = Math.cos(rel * 2 - a * 3) > 0.8;
        put(x, y, r < R - h + 1.1 ? "L" : wave ? "J" : Math.floor(rel * 3.2) % 2 ? "H" : "I");
      }
    }
    // 金の背びれ
    for (let k = 0; k < 7; k++) {
      const rel = 0.8 + k * 0.7;
      const h = rel > 4 ? 2.2 - (rel - 4) / (gap - 4) * 1.1 : 2.2;
      put(c + Math.cos(a + rel) * (R + h + 0.6), c + Math.sin(a + rel) * (R + h + 0.6), k % 2 ? "o" : "p");
    }
    // くわえた尾の先
    for (const d of [0.25, 0.45, 0.65]) put(c + Math.cos(a - d) * R, c + Math.sin(a - d) * R, d < 0.4 ? "q" : "L");
    // 頭（胴より明るく、濃い縁で区切る）
    const hp = (u, v) => [c + (R + v) * Math.cos(a) + u * Math.sin(a), c + (R + v) * Math.sin(a) - u * Math.cos(a)];
    const head = hp(-0.8, 0.3);
    ell(head[0], head[1], 3.8, 3.8, "G");
    ell(head[0], head[1], 2.9, 2.9, "L");
    for (const q of [[1.8, 1.8], [2.8, 1.8], [1.8, 1], [2, -1.6], [2.8, -1.6]]) { const t = hp(q[0], q[1]); put(t[0], t[1], "J"); }
    for (const q of [[-3.6, 2.6], [-4.4, 3.2]]) { const t = hp(q[0], q[1]); put(t[0], t[1], "p"); }
    const eye = hp(-0.6, 1.1);
    for (const d of [[0, 0, "d"], [1, 0, "K"], [0, -1, "W"], [1, -1, "d"]]) dot(Math.floor(eye[0]) + d[0], Math.floor(eye[1]) + d[1], d[2]);
    if (f % 16 < 6) spark([11, 9, 12][Math.floor(f / 16)], [10, 12, 12][Math.floor(f / 16)], "p");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return ouroboros_8bit;
},
function(){
const shoe_shaped_house_8bit = (() => {
  // 長靴の家　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#6e0f1e", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", f: "#4a2418", g: "#6e3a22", h: "#955530", j: "#e0a868", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a", z: "#fbf0d8", t: "#949db8", u: "#c6cee0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sway = Math.round(Math.sin(ph));
    const lit = Math.sin(ph * 2) > -0.3;
    // 煙突
    rect(15, 3, 2, 6, "t"); span(3, 15, 17, "u");
    // 靴の胴と靴底
    for (let y = 9; y <= 13; y++) span(y, 8, 17, "h");
    span(13, 6, 17, "h"); span(14, 4, 18, "h");
    for (let y = 15; y <= 17; y++) span(y, 3, 18, "h");
    span(14, 4, 7, "j"); span(15, 3, 4, "j");
    rect(16, 10, 2, 4, "g");
    span(18, 3, 18, "f"); span(19, 3, 18, "g");
    for (let x = 5; x <= 17; x += 3) put(x, 19, "f");
    // 赤い屋根
    for (let k = 0; k < 7; k++) {
      span(2 + k, 12 - k, 12, "d");
      span(2 + k, 13, 13 + k, "c");
      put(12 - k, 2 + k, "e");
    }
    span(8, 7, 18, "a");
    // 窓
    const pane = lit ? "q" : "o";
    art(["zzzz", "z" + pane + "pz", "zp" + pane + "z", "zzzz"], 11, 4);
    art(["zzzz", "z" + pane + "pz", "zppz", "zzzz"], 12, 9);
    art([pane + "p", "p" + pane], 5, 16);
    // 扉
    art([".gg.", "gnng", "gnng", "gnqg", "gnng"], 13, 13);
    // 編み上げ紐
    for (const y of [10, 12]) art(["p..p", ".zz."], 8, y);
    line(8, 10, 7 + sway, 13, "z");
    put(7 + sway, 14, "z"); put(7, 9, "z"); put(6, 10, "z");
    // 煙
    for (const off of [0, 24]) {
      const s = ((f + off) % 48) / 48;
      const x = Math.round(16 + s * 3), y = Math.round(2 - s);
      dot(x, y, "u"); dot(x + 1, y, "W");
      if (s > 0.4) dot(x, y + 1, "t");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return shoe_shaped_house_8bit;
},
function(){
const open_air_music_shell_8bit = (() => {
  // 野外音楽堂　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa", U: "#35205c", B: "#1e2a66", f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868", d: "#ec3d3c", p: "#ffd04a", J: "#62c45a", E: "#62b4ee", R: "#ec6e9c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 手前に浮かぶ小物を輪郭つきで重ねる
  function pop(rows, x, y) {
    const px = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px.push([x + i, y + j, row[i]]);
    });
    for (const q of px) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(q[0] + d[0], q[1] + d[1], "K");
    for (const q of px) dot(q[0], q[1], q[2]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    // 貝殻形の段々屋根
    for (let y = 2; y <= 14; y++) {
      for (let x = 2; x <= 19; x++) {
        const ex = (x - 10.5) / 8.8, ey = (y - 14) / 11.5;
        const q = Math.sqrt(ex * ex + ey * ey);
        if (q > 1) continue;
        put(x, y, q > 0.84 ? "v" : q > 0.74 ? "s" : q > 0.6 ? "u" : q > 0.5 ? "s" : q > 0.38 ? "U" : "B");
      }
    }
    // 舞台
    span(14, 4, 17, "j");
    span(15, 2, 19, "j"); span(16, 2, 19, "i");
    span(17, 2, 19, "h"); span(18, 3, 18, "g");
    for (let x = 4; x <= 17; x += 4) { put(x, 15, "i"); put(x + 2, 16, "h"); put(x, 19, "f"); put(x + 1, 19, "f"); }
    // マイク
    rect(10, 11, 1, 5, "t"); rect(10, 9, 2, 2, "u"); put(11, 10, "s"); span(16, 9, 11, "s");
    // 順に色づく照明
    const hues = ["d", "p", "J", "E", "R"];
    [[2, 10], [4, 5], [8, 2], [12, 2], [16, 5], [18, 10]].forEach((q, k) => {
      const on = (Math.floor(f / 4) + k) % 6;
      const col = on < 4 ? hues[(k + Math.floor(f / 12)) % 5] : "t";
      rect(q[0], q[1], 2, 2, col);
    });
    // 舞い出る音符
    for (const [c, x0, dir, off] of [["p", 4, -1, 0], ["R", 15, 1, 24]]) {
      const s = ((f + off) % 48) / 48;
      const x = Math.round(x0 + dir * s * 2), y = Math.round(10 - s * 8);
      pop(["." + c + c, "." + c + ".", c + c + "."], x, y);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return open_air_music_shell_8bit;
}
]);
