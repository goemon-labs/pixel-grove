window.pixelBatch("2861-8bit",[
function(){
const gamingchair_8bit = (() => {
  // ゲーミングチェア　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#16121c", d: "#222634", m: "#363c50", h: "#545c76", l: "#7a84a2",
    R: "#7a1224", r: "#ce2434", p: "#fa5c60",
    s: "#4c5670", w: "#9aa8c6"
  };

  // 背もたれ上部（リクライニング移動）
  const backRows = [
    "...hmddmh...",
    "..rppRRppr..",
    "..prRRRRrp..",
    ".rmdmkkmmdR.",
    ".rRdhkkhmRR.",
    ".rRmhmmmhRR.",
    "..rmdmmmdR..",
    "..rmhmmmhR..",
    "..rppRRppr..",
    "..prrRRrrR.."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const rec = Math.round((0.5 - 0.5 * Math.cos(ph)) * 1.15); // 0 or 1px 後ろへ倒れる
    const swv = Math.round(Math.sin(ph) * 0.7);               // -1..+1 わずかに回る

    // 1. 下部の5本脚キャスター（固定）
    const cx = 12;
    dot(cx, 16, "w"); dot(cx + 1, 16, "s");
    dot(cx, 17, "w"); dot(cx + 1, 17, "s");
    dot(cx, 18, "w"); dot(cx + 1, 18, "s");
    // 放射状の脚とキャスター車輪
    const legs = [
      [7, 19], [8, 19], [9, 18], [10, 18], [11, 18],
      [13, 18], [14, 18], [15, 18], [16, 19], [17, 19]
    ];
    for (const [lx, ly] of legs) dot(lx, ly, lx < 12 ? "h" : "d");
    // 車輪5個
    const wheels = [[6, 20], [9, 21], [12, 21], [15, 21], [18, 20]];
    for (const [wx, wy] of wheels) {
      dot(wx, wy, "d");
      dot(wx, wy - 1, "m");
      dot(wx + (wx < 12 ? 0 : 0), wy, "s");
      if (wx === 12) dot(wx, wy, "w");
      else dot(wx + 1, wy, "k");
    }

    // 2. 奥の右肘掛け
    const rax = 16 + swv;
    dot(rax, 10, "m"); dot(rax + 1, 10, "d"); dot(rax + 2, 10, "d");
    dot(rax + 1, 11, "d"); dot(rax + 1, 12, "d"); dot(rax + 1, 13, "d");

    // 3. 高い背もたれ（黒×赤の合皮・頭＆腰クッション）
    for (let j = 0; j < backRows.length; j++) {
      const sh = (j < 4 ? -rec : (j < 7 ? Math.round(-rec * 0.5) : 0)) + Math.round(swv * (1 - j / 14));
      const r = backRows[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + sh, 2 + j, r[i]);
    }

    // 4. 座面クッション（赤い両サイドサポート）
    const sx = 6 + swv;
    const seat = [
      ".pp.lhhhhh.pp",
      "rrR.mmmmmm.RR",
      "RRR.dddddd.RR"
    ];
    for (let j = 0; j < seat.length; j++) {
      for (let i = 0; i < seat[j].length; i++) dot(sx + i, 12 + j, seat[j][i]);
    }
    // 座面裏の傾き機構ボックス
    dot(10, 15, "h"); dot(11, 15, "m"); dot(12, 15, "d"); dot(13, 15, "d"); dot(14, 15, "d");

    // 5. 手前の左肘掛け（T字）
    const lax = 5 + swv;
    dot(lax, 10, "l"); dot(lax + 1, 10, "h"); dot(lax + 2, 10, "m"); dot(lax + 3, 10, "d");
    dot(lax + 1, 11, "h"); dot(lax + 2, 11, "d");
    dot(lax + 1, 12, "m"); dot(lax + 2, 12, "d");
    dot(lax + 1, 13, "m"); dot(lax + 2, 13, "d");
    dot(lax + 1, 14, "d"); dot(lax + 2, 14, "k");

    return canvas;
  };
})();
return gamingchair_8bit;
},
function(){
const lowtable_8bit = (() => {
  // ローテーブル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#683a1a", m: "#9e602c", b: "#ce8a44", l: "#eeb86e", p: "#fad698", w: "#fffaf0"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = -8 + ((t + 10) % N) / N * 28;

    // 1. 奥の斜め脚2本
    dot(5, 11, "d"); dot(4, 12, "d"); dot(4, 13, "d");
    dot(16, 11, "d"); dot(17, 12, "d"); dot(17, 13, "d");

    // 2. 手前の斜め脚2本（やや長め）
    const legL = [[5, 12], [4, 13], [4, 14], [3, 15], [3, 16]];
    for (const [x, y] of legL) {
      dot(x, y, "b");
      dot(x + 1, y, "d");
    }
    const legR = [[16, 12], [17, 13], [17, 14], [18, 15], [18, 16]];
    for (const [x, y] of legR) {
      dot(x - 1, y, "m");
      dot(x, y, "d");
    }

    // 3. 角の丸い明るい木目の天板（x=2..19, y=5..10）
    const top = [
      "..ppppppplllllbb..",
      ".pllbbblllbbbmbbb.",
      "pblbbblbbbbmbbblbm",
      "bblllbbbbmbblllbbm",
      ".bmmbbbbbbmmbbbbd.",
      "..mddddddddddddm.."
    ];
    for (let j = 0; j < top.length; j++) {
      const r = top[j];
      for (let i = 0; i < r.length; i++) {
        let k = r[i];
        if (k !== "." && j < 5) {
          const diag = i * 0.8 + j * 1.1 - sheen;
          if (Math.abs(diag) < 1.25) k = "w";
          else if (Math.abs(diag - 2.3) < 0.7) k = "p";
        }
        dot(2 + i, 5 + j, k);
      }
    }
    // 天板の下縁厚み
    for (let x = 4; x <= 17; x++) {
      dot(x, 11, x > 13 ? "d" : "m");
    }

    return canvas;
  };
})();
return lowtable_8bit;
},
function(){
const cubestorage_8bit = (() => {
  // カラーボックス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#7a8ca8", s: "#acbcdc", c: "#d8e4f2", w: "#f8fbff", k: "#424e66",
    B: "#165c98", b: "#34a2e4", l: "#78d4fc",
    Y: "#a46810", y: "#eeb826", p: "#ffe46a"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, k) {
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, w, h);
  }

  function drawBin(x, y, w, h, dk, md, lt, pulled) {
    if (pulled > 0) {
      // 横側面（厚み）
      for (let j = 0; j < h; j++) {
        dot(x + w, y + j, j === 0 ? lt : dk);
        if (pulled > 1) dot(x + w + 1, y + j - 1, j === 0 ? md : dk);
      }
      // 上内縁
      for (let i = 0; i < w; i++) dot(x + i + 1, y - 1, i === 0 || i === w - 1 ? lt : dk);
    }
    rect(x, y, w, h, md);
    for (let i = 0; i < w; i++) {
      dot(x + i, y, lt);
      dot(x + i, y + h - 1, dk);
    }
    for (let j = 0; j < h; j++) dot(x + w - 1, y + j, dk);
    // 取っ手穴
    dot(x + 2, y + 1, "k");
    dot(x + 3, y + 1, "k");
    dot(x + 4, y + 1, "k");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pull = Math.round((0.5 - 0.5 * Math.cos(ph - 0.9)) * 2.1);

    // 1. 天板と右側面（3/4視点）
    for (let d = 0; d < 3; d++) {
      for (let x = 6 + d; x <= 14 + d; x++) dot(x, 4 - d, d === 0 ? "w" : "c");
    }
    for (let y = 4; y <= 19; y++) {
      dot(15, y - 1, "s");
      dot(16, y - 2, "d");
    }

    // 2. 前面の白い三段棚フレーム
    rect(6, 4, 9, 16, "c");
    for (let x = 6; x <= 14; x++) { dot(x, 4, "w"); dot(x, 19, "d"); }
    for (let y = 4; y <= 19; y++) { dot(6, y, "w"); dot(14, y, "d"); }

    // 3. 三段の窪み＋布ケース
    rect(7, 5, 7, 4, "k");
    drawBin(7, 5, 7, 4, "B", "b", "l", 0);

    rect(7, 10, 7, 4, "k"); // 中段（奥の暗がり）

    rect(7, 15, 7, 4, "k");
    drawBin(7, 15, 7, 4, "B", "b", "l", 0);

    // 棚板ライン
    for (let x = 6; x <= 14; x++) {
      dot(x, 9, "s");
      dot(x, 14, "s");
    }

    // 4. 中段の黄色い布ケース（前へ引き出されて戻る）
    drawBin(7 - pull, 10 + Math.min(1, pull), 7, 4, "Y", "y", "p", pull);

    return canvas;
  };
})();
return cubestorage_8bit;
},
function(){
const recordshelf_8bit = (() => {
  // レコード棚　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#3a1e14", m: "#623622", h: "#905434", l: "#ba7a4c", k: "#22181c",
    R: "#941626", r: "#e2303a", p: "#ff7670",
    B: "#123a8a", b: "#2a7ae0", c: "#74bcff",
    Y: "#a4660e", y: "#f4c22a", g: "#ffee84",
    w: "#e8e2d4"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, k) {
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, w, h);
  }

  function spine(x, y, h, dk, md, lt) {
    dot(x, y, lt);
    for (let j = 1; j < h - 1; j++) dot(x, y + j, j === 1 ? "w" : md);
    dot(x, y + h - 1, dk);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pull = Math.round((0.5 - 0.5 * Math.cos(ph - 1.15)) * 2.1);

    // 脚
    dot(4, 17, "h"); dot(4, 18, "d");
    dot(17, 17, "m"); dot(17, 18, "d");

    // 天板と右側面
    for (let d = 0; d < 2; d++) {
      for (let x = 3 + d; x <= 17 + d; x++) dot(x, 4 - d, d === 0 ? "l" : "h");
    }
    for (let y = 4; y <= 16; y++) {
      dot(18, y - 1, "m");
      dot(19, y - 1, "d");
    }

    // 濃い茶色の木棚本体
    rect(3, 4, 15, 13, "m");
    for (let x = 3; x <= 17; x++) { dot(x, 4, "l"); dot(x, 16, "d"); }
    for (let y = 4; y <= 16; y++) { dot(3, y, "h"); dot(17, y, "d"); }

    // 上段と下段の窪み
    rect(4, 5, 13, 5, "k");
    rect(4, 11, 13, 5, "k");
    // 中央の棚板＆下段仕切り
    for (let x = 3; x <= 17; x++) dot(x, 10, "h");
    for (let y = 11; y <= 15; y++) dot(10, y, "m");

    // 下段レコード（赤・青・黄）
    const low = [
      [4, "R", "r", "p"], [5, "B", "b", "c"], [6, "Y", "y", "g"], [7, "R", "r", "p"], [8, "B", "b", "c"],
      [11, "B", "b", "c"], [12, "Y", "y", "g"], [13, "R", "r", "p"], [14, "B", "b", "c"], [15, "Y", "y", "g"]
    ];
    for (const [x, dk, md, lt] of low) spine(x, 11, 5, dk, md, lt);

    // 上段レコード
    const up = [
      [4, "B", "b", "c"], [5, "R", "r", "p"], [6, "Y", "y", "g"], [7, "B", "b", "c"], [8, "Y", "y", "g"],
      [11, "Y", "y", "g"], [12, "B", "b", "c"], [13, "R", "r", "p"], [14, "Y", "y", "g"], [15, "B", "b", "c"]
    ];
    for (const [x, dk, md, lt] of up) spine(x, 5, 5, dk, md, lt);

    // 中央の一枚の赤いジャケットが手前へ出て戻る
    const px = 9 - Math.round(pull * 0.5);
    const py = 5 + Math.min(1, pull);
    if (pull > 0) {
      rect(px, py, 2 + (pull > 1 ? 1 : 0), 5, "r");
      dot(px, py, "p");
      dot(px + 1, py + 2, "w"); // アルバム模様
      dot(px + 2, py + 1, "k"); // 黒盤ちら見え
      dot(px + 2, py + 2, "k");
      dot(px + 2, py + 3, "k");
      for (let j = 0; j < 5; j++) dot(px, py + j, j === 4 ? "R" : "p");
    } else {
      spine(9, 5, 5, "R", "r", "p");
      spine(10, 5, 5, "R", "r", "p");
    }

    return canvas;
  };
})();
return recordshelf_8bit;
},
function(){
const neonsign_8bit = (() => {
  // ネオンサイン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#100e1a", b: "#1c1c2c", f: "#343652", l: "#565a7a",
    P: "#661a44", p: "#d4388e", h: "#ff66b8", q: "#ffc8e8",
    C: "#124872", c: "#229ae0", s: "#56dcff", i: "#d2f8ff",
    w: "#ffffff"
  };

  const heart = [
    ".##.##.",
    "#######",
    "#######",
    ".#####.",
    "..###..",
    "...#..."
  ];
  // 輪郭だけ光るネオン管ハート＆星
  const heartTube = [
    ".##.##.",
    "#..#..#",
    "#.....#",
    ".#...#.",
    "..#.#..",
    "...#..."
  ];
  const starTube = [
    "...#...",
    "..#.#..",
    "###.###",
    ".#...#.",
    "..#.#..",
    ".#...#."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hg = 0.5 + 0.5 * Math.sin(ph);
    const sg = 0.5 + 0.5 * Math.sin(ph + Math.PI);

    // 吊り金具
    dot(6, 4, "f"); dot(6, 5, "l");
    dot(15, 4, "f"); dot(15, 5, "l");

    // 黒い細い枠と背面パネル（x=2..19, y=6..17）
    for (let y = 6; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((x === 2 || x === 19) && (y === 6 || y === 17)) continue;
        const rim = x === 2 || x === 19 || y === 6 || y === 17;
        let k = "b";
        if (rim) {
          k = (x === 2 || y === 6) ? "l" : "f";
          if (x <= 10 && hg > 0.55) k = (x === 2 || y === 6) ? "h" : "p";
          else if (x > 10 && sg > 0.55) k = (x === 19 || y === 6) ? "s" : "c";
        }
        dot(x, y, k);
      }
    }

    // 左：桃色のネオンハート
    const hc = hg > 0.72 ? "w" : (hg > 0.4 ? "q" : "h");
    const hRim = hg > 0.55 ? "p" : "P";
    for (let j = 0; j < heartTube.length; j++) {
      for (let i = 0; i < heartTube[j].length; i++) {
        if (heartTube[j][i] === "#") {
          dot(3 + i, 9 + j, (i === 3 && j === 1) ? "q" : hc);
        } else if (heart[j][i] === "#" && hg > 0.45) {
          dot(3 + i, 9 + j, hRim);
        }
      }
    }

    // 右：水色のネオン星
    const sc = sg > 0.72 ? "w" : (sg > 0.4 ? "i" : "s");
    const sRim = sg > 0.55 ? "c" : "C";
    for (let j = 0; j < starTube.length; j++) {
      for (let i = 0; i < starTube[j].length; i++) {
        if (starTube[j][i] === "#") {
          dot(11 + i, 9 + j, sc);
        } else if (sg > 0.45 && j >= 1 && j <= 4 && i >= 2 && i <= 4) {
          dot(11 + i, 9 + j, sRim);
        }
      }
    }

    return canvas;
  };
})();
return neonsign_8bit;
},
function(){
const ambientlamp_8bit = (() => {
  // 間接照明　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#68361a", m: "#a45e2a", h: "#e0984e", l: "#ffce80",
    s: "#9ea4ba", a: "#d49a74", o: "#f49248", g: "#ffc260",
    y: "#ffe89c", c: "#fff8da", w: "#ffffff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.6 + 0.4 * Math.sin(ph);

    // 1. 丸いすりガラスの球体（y=2..14, x=4..17）
    const cx = 10.5, cy = 8.5, R = 6.6;
    for (let y = 2; y <= 14; y++) {
      for (let x = 4; x <= 17; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / R;
        if (d > 1.0) continue;
        const core = Math.hypot(dx, dy - 0.6) / R - glow * 0.25;
        let k = "o";
        if (d > 0.88 && glow < 0.6) k = "s";
        else if (d > 0.86) k = "a";
        else if (core < 0.2) k = glow > 0.72 ? "w" : "c";
        else if (core < 0.42) k = "c";
        else if (core < 0.62) k = "y";
        else if (core < 0.82) k = "g";
        else k = glow > 0.45 ? "o" : "a";

        // 左上すりガラスハイライト
        if (Math.hypot((dx + 2.6) * 1.1, (dy + 2.6) * 1.3) < 1.3) k = "w";
        dot(x, y, k);
      }
    }

    // 明るい時に右上の小さな光粒
    if (glow > 0.78) {
      dot(13, 5, "w");
      dot(12, 5, "y");
      dot(14, 5, "y");
    }

    // 2. 低い木製台座（y=15..19）
    const base = [
      "..llllllll..",
      ".hmmmmmmmmd.",
      "hdddddddddd.",
      ".hmmmmmddmd.",
      "..dddddddd.."
    ];
    for (let j = 0; j < base.length; j++) {
      for (let i = 0; i < base[j].length; i++) {
        let k = base[j][i];
        if (k === "l" && glow <= 0.5) k = "h";
        dot(5 + i, 15 + j, k);
      }
    }
    dot(15, 17, "d");

    return canvas;
  };
})();
return ambientlamp_8bit;
},
function(){
const roundrug_8bit = (() => {
  // 丸ラグマット　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#6e4c32", m: "#9c724e", s: "#9e886e", c: "#d4c2a6", l: "#f0e3cc", w: "#fffaf0"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const cx = 10.5, cy = 10.5;
    const rx = 7.4, ry = 5.0;

    // 1. 周囲の房飾り（左から右へ波打つ）
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const ex = cx + Math.cos(a) * (rx + 0.5);
      const u = (ex - (cx - rx)) / (rx * 2);
      const wave = Math.sin(ph - u * 4.5);
      const len = wave > 0.35 ? 2.2 : 1.5;
      const fx = Math.max(2, Math.min(19, Math.round(cx + Math.cos(a) * (rx + len))));
      const fy = Math.max(3, Math.min(18, Math.round(cy + Math.sin(a) * (ry + len * 0.75))));
      dot(fx, fy, Math.sin(a) > 0.25 ? "s" : "c");
      if (wave > 0.45 && Math.sin(a) < 0) dot(fx, fy, "w");
    }

    // 2. 下厚み
    for (let y = 5; y <= 17; y++) {
      for (let x = 3; x <= 18; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (cy + 0.9)) / ry;
        if (nx * nx + ny * ny <= 1.0) dot(x, y, "s");
      }
    }

    // 3. 斜め見下ろしのクリーム地丸ラグ＋細い茶色の同心円模様
    for (let y = 5; y <= 16; y++) {
      for (let x = 3; x <= 18; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        let k = (ny < -0.25 && nx < 0.2) ? "w" : ((ny > 0.5 || nx > 0.55) ? "c" : "l");
        if (d > 0.88) k = "s";
        else if (Math.abs(d - 0.75) < 0.1) k = (ny > 0.2 || nx > 0.25) ? "d" : "m";
        else if (Math.abs(d - 0.44) < 0.1) k = (ny > 0.1) ? "d" : "m";
        else if (d < 0.16) k = "m";
        dot(x, y, k);
      }
    }

    return canvas;
  };
})();
return roundrug_8bit;
},
function(){
const plantstand_8bit = (() => {
  // フラワースタンド　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#282c3a", f: "#484e62", s: "#768098",
    t: "#7a321c", o: "#ba5630", p: "#e88652",
    q: "#9aa8be", c: "#d8dee8", w: "#fcfaf4",
    D: "#124824", g: "#268638", l: "#52ba4c", h: "#94e472",
    b: "#4a3020"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swT = Math.round(Math.sin(ph) * 0.85);
    const swB = Math.round(Math.sin(ph - 0.85) * 0.85);

    // 1. 奥の鉄脚
    for (let j = 0; j < 10; j++) {
      dot(7, 8 + j, "k");
      dot(14, 8 + j, "k");
    }

    // 2. 下段の観葉鉢（白クリーム鉢＋揺れる緑の葉）
    // 下段葉
    dot(8 + swB, 11, "h"); dot(9 + swB, 11, "l"); dot(10, 10, "h"); dot(11, 10, "g");
    dot(12 + swB, 11, "l"); dot(13 + swB, 11, "g");
    dot(8, 12, "g"); dot(9, 12, "l"); dot(10, 11, "l"); dot(11, 11, "g"); dot(12, 12, "D"); dot(13, 12, "g");
    // 下段土＆白鉢
    for (let x = 8; x <= 13; x++) dot(x, 13, "b");
    const potB = [
      "wcccqq",
      ".wccq.",
      ".wccq.",
      ".qqqq."
    ];
    for (let j = 0; j < potB.length; j++) {
      for (let i = 0; i < potB[j].length; i++) dot(8 + i, 13 + j, potB[j][i]);
    }
    // 下段リング棚
    for (let x = 6; x <= 15; x++) dot(x, 16, x < 10 ? "s" : "f");

    // 3. 上段の観葉鉢（テラコッタ鉢＋揺れる緑の葉）
    dot(7 + swT, 4, "h"); dot(8 + swT, 4, "l"); dot(9 + swT, 3, "h");
    dot(10 + swT, 2, "h"); dot(11, 3, "l"); dot(12 + swT, 4, "l"); dot(13 + swT, 4, "g");
    dot(8 + swT, 5, "g"); dot(9, 4, "l"); dot(10, 4, "g"); dot(11, 4, "l"); dot(12, 5, "D");
    dot(9, 5, "l"); dot(10, 5, "g"); dot(11, 5, "g"); dot(13, 6, "l"); dot(14, 7, "D");
    // 上段テラコッタ鉢
    const potT = [
      "pooot",
      ".pot.",
      ".pot.",
      ".ttt."
    ];
    for (let j = 0; j < potT.length; j++) {
      for (let i = 0; i < potT[j].length; i++) dot(8 + i, 6 + j, potT[j][i]);
    }
    for (let x = 7; x <= 14; x++) dot(x, 9, x < 11 ? "s" : "f");

    // 4. 手前の黒い細い鉄枠
    for (let j = 0; j < 11; j++) {
      const lx = j > 5 ? 5 : 6;
      const rx = j > 5 ? 16 : 15;
      dot(lx, 8 + j, j < 4 ? "s" : "k");
      dot(rx, 8 + j, "k");
    }
    dot(5, 19, "s"); dot(6, 19, "k");
    dot(15, 19, "f"); dot(16, 19, "k");
    dot(7, 18, "k"); dot(14, 18, "k");
    // 横バー
    for (let x = 6; x <= 15; x++) dot(x, 17, "f");

    return canvas;
  };
})();
return plantstand_8bit;
},
function(){
const beanbag_8bit = (() => {
  // ビーズクッション　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#4c546a", s: "#646e88", m: "#747e96", l: "#9ea8be", p: "#c6cee0", w: "#e8eef8"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sink = 0.2 + (0.5 - 0.5 * Math.cos(ph)) * 0.8;
    const cx = 10.5;
    const rx = 7.4 + sink * 1.1;
    const bodyH = 10.5 - sink * 1.8;
    const baseY = 17.5;

    for (let y = 5; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;
        const hip = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(nx), 2.1)));
        const lobe = Math.exp(-Math.pow((Math.abs(nx) - 0.52) * 2.2, 2)) * 1.4;
        const dip = Math.exp(-nx * nx * 3.8) * (sink * 3.4 + 0.8);
        const topY = baseY - bodyH * Math.pow(hip, 0.58) - lobe + dip;
        const botY = baseY + Math.pow(hip, 0.55) * 1.6;
        if (y < topY || y > botY) continue;
        const v = (y - topY) / Math.max(1, botY - topY);

        let k = "l";
        const pocket = Math.exp(-nx * nx * 3.6) * (1 - Math.min(1, v * 2.0));
        if (v > 0.78 || (nx > 0.58 && v > 0.32)) k = "d";
        else if (pocket > 0.28) k = "d";
        else if (pocket > 0.14) k = "m";
        else if (nx > 0.28 || v > 0.62) k = "m";
        else if (v < 0.24 && Math.abs(nx) > 0.22) k = nx < 0 ? "w" : "p";
        else if (nx < -0.22 && v < 0.58) k = "p";

        // 縫い目ステッチ
        if (Math.abs(nx + 0.48 + (v - 0.45) * 0.14) < 0.08 || Math.abs(nx - 0.48 - (v - 0.45) * 0.14) < 0.08) {
          k = "s";
        }
        dot(x, y, k);
      }
    }

    return canvas;
  };
})();
return beanbag_8bit;
},
function(){
const bunkbed_8bit = (() => {
  // 二段ベッド　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#683e1c", m: "#a46c34", h: "#d89e56", l: "#f4ce86",
    B: "#14428a", b: "#2a7eda", c: "#62b8fa",
    s: "#a6bad6", p: "#e0eaf8", w: "#ffffff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function rect(x, y, w, h, k) {
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, w, h);
  }

  function drawBedding(y, puff) {
    // 左の白い枕
    dot(5, y - 1 - puff, "w"); dot(6, y - 1 - puff, "w"); dot(7, y - 1 - puff, "p");
    dot(5, y - puff, "p"); dot(6, y - puff, "s"); dot(7, y - puff, "s");
    // 青い掛け布団
    dot(8, y - puff, "c"); dot(9, y - puff, "c"); dot(10, y - puff, "c");
    dot(11, y - puff, "c"); dot(12, y - puff, "b"); dot(13, y - puff, "b");
    dot(14, y - puff, "b"); dot(15, y - puff, "B");
    if (puff) {
      dot(9, y - 1 - puff, "c"); dot(10, y - 1 - puff, "c");
      dot(11, y - 1 - puff, "c"); dot(12, y - 1 - puff, "b");
      dot(13, y - 1 - puff, "b");
    }
    // シーツ側面
    rect(4, y + 1, 14, 1, "p");
    dot(16, y + 1, "s"); dot(17, y + 1, "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pT = Math.sin(ph) > 0.35 ? 1 : 0;
    const pB = Math.sin(ph - 0.9) > 0.35 ? 1 : 0;

    // 1. 奥の支柱
    for (let y = 3; y <= 19; y++) dot(18, y, "d");

    // 2. 上段の布団＆枕（ふわっと膨らむ）
    drawBedding(8, pT);
    // 上段の木枠レール
    rect(3, 10, 17, 2, "m");
    for (let x = 3; x <= 19; x++) { dot(x, 10, "l"); dot(x, 11, "d"); }
    // 上段の安全柵
    for (let x = 4; x <= 15; x++) dot(x, 6, "h");
    for (let x = 6; x <= 14; x += 3) {
      dot(x, 7, "m"); dot(x, 8, "m"); dot(x, 9, "d");
    }

    // 3. 下段の布団＆枕
    drawBedding(16, pB);
    // 下段の木枠レール
    rect(3, 18, 17, 2, "m");
    for (let x = 3; x <= 19; x++) { dot(x, 18, "l"); dot(x, 19, "d"); }

    // 4. 左右の太い支柱
    for (let y = 4; y <= 21; y++) {
      dot(3, y, "h"); dot(4, y, "d");
      dot(19, y, "m"); dot(20, y, "d");
    }
    dot(3, 3, "l"); dot(4, 3, "h");
    dot(19, 3, "l"); dot(20, 3, "h");

    // 5. 右側のはしご
    for (let y = 6; y <= 21; y++) {
      dot(16, y, "l");
      dot(20, y, "m");
    }
    for (const ry of [8, 11, 14, 17, 20]) {
      for (let x = 16; x <= 20; x++) dot(x, ry, ry === 8 ? "l" : "h");
    }

    return canvas;
  };
})();
return bunkbed_8bit;
}
]);
