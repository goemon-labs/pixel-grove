window.pixelBatch("2851-8bit",[
function(){
const canbadge_8bit = (() => {
  // 缶バッジ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    r: "#173c70", b: "#1880ce", c: "#34b8f6", l: "#76e0ff", p: "#c2f6ff", w: "#ffffff",
    a: "#b56910", g: "#f2ac1f", y: "#ffdc42", k: "#fff59e",
    d: "#485b7d", m: "#889ebe", s: "#cedef2"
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
    const dy = Math.sin(ph) > 0.35 ? -1 : 0;
    const ox = 2, oy = 3 + dy;

    // 下右の金属リム（厚み）
    for (let y = 0; y < 17; y++) {
      for (let x = 0; x < 17; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d <= 8.2) {
          dot(ox + x + 1, oy + y + 1, y > 10 || x > 10 ? "d" : "m");
        }
      }
    }

    // 鮮やかな水色ドームと中央の黄色い星
    const gloss = -10 + ((t + 14) % N) / N * 26;
    const starPts = [
      "......k......",
      ".....kyk.....",
      ".....gyg.....",
      "kkyyyyyyyyykk",
      ".gyyyyyyyyyg.",
      "..gyyyyyyyg..",
      "...gyyyyyg...",
      "..gyyygyyyg..",
      "..gyg...gyg..",
      ".aa.......aa."
    ];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const nx = (x - 7.5) / 7.8;
        const ny = (y - 7.5) / 7.8;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        let k = "c";
        if (nx + ny < -0.75) k = "l";
        else if (nx + ny > 0.65 || d > 0.90) k = "b";
        if (d > 0.88 && nx + ny > 0.35) k = "r";
        if (Math.hypot((nx + 0.45) * 1.1, (ny + 0.45) * 1.4) < 0.2) k = "p";

        // 星を重ね描き
        const sx = x - 1, sy = y - 3;
        if (sy >= 0 && sy < starPts.length && sx >= 0 && sx < starPts[0].length) {
          const sk = starPts[sy][sx];
          if (sk !== ".") {
            k = sk === "a" ? "a" : (sk === "g" ? "g" : (sk === "k" ? "k" : "y"));
            if (x > 9 && y > 8 && sk === "y") k = "g";
          }
        }
        // 星の下影
        if (sy >= 1 && sy < starPts.length && sx >= 0 && sx < starPts[0].length && starPts[sy][sx] === "." && starPts[sy - 1][sx] !== ".") {
          if (y > 6 && x > 4 && x < 12) k = "r";
        }

        // 斜めの白い光沢帯
        const diag = x * 0.78 + y * 0.62 - gloss;
        if (Math.abs(diag) < 1.35 && d < 0.94) {
          k = (k === "y" || k === "g" || k === "k" || k === "a") ? "k" : "w";
        } else if (Math.abs(diag - 2.4) < 0.65 && d < 0.88 && k !== "y" && k !== "g") {
          k = "p";
        }

        dot(ox + x, oy + y, k);
      }
    }

    // 金属のわずかな右上反射
    dot(ox + 12, oy + 14, "s");
    dot(ox + 13, oy + 13, "s");

    // ときどき右上に小さなきらめき
    if (Math.sin(ph + 0.5) > 0.55) {
      const tx = 18, ty = 4 + dy;
      dot(tx, ty, "w");
      dot(tx - 1, ty, "p");
      dot(tx + 1, ty, "p");
      dot(tx, ty - 1, "p");
      dot(tx, ty + 1, "p");
    }

    return canvas;
  };
})();
return canbadge_8bit;
},
function(){
const acrylicstand_8bit = (() => {
  // アクリルスタンド　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5878a6", a: "#7ea4cf", c: "#b5d6f2", i: "#e2f3ff", w: "#ffffff",
    d: "#1d3566", y: "#ffdc3c", g: "#ea9f14", k: "#fff6a8",
    n: "#1449a8", b: "#267df0", l: "#7cc8ff"
  };

  // 台座（固定）
  const baseRows = [
    "...iiiiiiiii...",
    ".iicccdddcccaa.",
    "icckkccdccclcca",
    ".aaaaccccaaaaa.",
    "...sssssssss..."
  ];

  // 見やすく整理したプレート座標描画
  const starMask = [
    "..w..",
    "..y..",
    "kkyyg",
    ".yyg.",
    "g...g"
  ];
  const noteMask = [
    "..nbb",
    "..nbl",
    "..n.b",
    "..n..",
    ".lbn.",
    "blln.",
    "nbnn.",
    ".nn.."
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
    const sway = Math.round(Math.sin(ph) * 0.9);
    const sheen = -8 + ((t + 10) % N) / N * 26;

    // 透明丸台座
    for (let j = 0; j < baseRows.length; j++) {
      const r = baseRows[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 15 + j, r[i]);
    }

    // プレート下地のシルエット構築（星＋音符＋差し込みタブの周囲1pxを透明アクリル板に）
    const W = 15, H = 14;
    const motif = Array.from({ length: H }, () => Array(W).fill("."));
    // 差し込みタブ
    for (let x = 5; x <= 9; x++) {
      motif[12][x] = "i";
      motif[13][x] = "c";
    }
    // 左上の黄色い星
    for (let j = 0; j < starMask.length; j++) {
      for (let i = 0; i < starMask[j].length; i++) {
        if (starMask[j][i] !== ".") motif[1 + j][1 + i] = starMask[j][i];
      }
    }
    // 右側の青い音符
    for (let j = 0; j < noteMask.length; j++) {
      for (let i = 0; i < noteMask[j].length; i++) {
        if (noteMask[j][i] !== ".") motif[4 + j][7 + i] = noteMask[j][i];
      }
    }

    // 1px外周をアクリル板の縁として膨張
    const plate = Array.from({ length: H }, () => Array(W).fill(0));
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (motif[y][x] === ".") continue;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const ny = y + oy, nx = x + ox;
            if (ny >= 0 && ny < H && nx >= 0 && nx < W) plate[ny][nx] = 1;
          }
        }
      }
    }

    // プレート描画（上ほどわずかに揺れる）
    for (let y = 0; y < H; y++) {
      const sx = y < 6 ? sway : (y < 11 ? Math.round(sway * 0.5) : 0);
      for (let x = 0; x < W; x++) {
        if (!plate[y][x]) continue;
        let k = motif[y][x];
        if (k === ".") {
          const rightOut = x === W - 1 || !plate[y][x + 1];
          const botOut = y === H - 1 || !plate[y + 1][x];
          const leftOut = x === 0 || !plate[y][x - 1];
          const topOut = y === 0 || !plate[y - 1][x];
          k = (rightOut || botOut) ? "s" : ((leftOut || topOut) ? "c" : "i");
        }
        // 斜めの反射光
        const diag = x * 0.72 + y * 0.68 - sheen;
        if (Math.abs(diag) < 1.15) {
          k = (k === "y" || k === "g" || k === "k" || k === "w") ? "k" : "w";
        }
        dot(3 + x + sx, 2 + y, k);
      }
    }

    // 台座手前の差し込み口リップ
    for (let x = 7; x <= 14; x++) {
      dot(x, 16, "d");
      dot(x, 17, "i");
    }

    return canvas;
  };
})();
return acrylicstand_8bit;
},
function(){
const instantphotoframe_8bit = (() => {
  // ミニ写真立て　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#55749e", c: "#8cb4d8", i: "#c6e2f8", w: "#ffffff",
    p: "#d4deec", q: "#a8b8d0", k: "#33425c",
    s: "#3498ec", z: "#7acefc", u: "#ffd646",
    m: "#1a6256", t: "#309a7c", g: "#62c694"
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
    const sheen = -12 + ((t + 12) % N) / N * 32;
    const glow = Math.sin(ph) > 0.25;
    const ox = 4, oy = 3;

    // 後ろの支え脚（右下）
    dot(ox + 13, oy + 14, "a");
    dot(ox + 14, oy + 14, "c");
    dot(ox + 14, oy + 15, "a");
    dot(ox + 15, oy + 15, "a");

    // 右厚み＋下厚み
    for (let y = 1; y < 15; y++) {
      dot(ox + 13, oy + y, y < 5 ? "i" : "c");
      dot(ox + 14, oy + y, "a");
    }

    // 本体とミニ写真
    for (let y = 0; y < 15; y++) {
      for (let x = 0; x < 13; x++) {
        if ((x === 0 || x === 12) && (y === 0 || y === 14)) continue;
        let k = "i";
        if (x === 0 || y === 0) k = glow ? "w" : "i";
        else if (x === 12 || y === 14) k = "a";
        else if (x === 1 || x === 11 || y === 1 || y === 13) k = glow && (x === 1 || y === 1) ? "w" : "c";
        else {
          // 白縁のミニ写真カード（下余白が広い）
          const cx = x - 2, cy = y - 2; // 0..8 x 0..10
          k = (cy >= 10 || cx === 8) ? "q" : (cy >= 8 ? "p" : "w");
          // 写真窓（cx=1..7, cy=1..6）
          if (cx >= 1 && cx <= 7 && cy >= 1 && cy <= 6) {
            if (cy <= 2) k = "s";
            else k = "z";
            if (cx === 6 && cy === 1) k = "u"; // 太陽
            if ((cx === 2 || cx === 3) && cy === 2) k = "w"; // 雲
            // 山
            if (cy === 3 && cx === 5) k = "i";
            if (cy === 4 && (cx === 2 || cx === 4 || cx === 5 || cx === 6)) {
              k = cx === 2 || cx === 4 ? "w" : "i";
            }
            if (cy === 5 && cx >= 1 && cx <= 7) {
              k = cx === 2 ? "t" : (cx === 3 ? "m" : (cx <= 5 ? "g" : "m"));
            }
            if (cy === 6) k = cx <= 4 ? "t" : "m";
          }
          // カード内の細枠線
          if ((cy === 0 || cy === 7) && cx >= 0 && cx <= 8) k = "p";
        }
        // 左下と右上の角の金具ピン
        if ((x === 1 && y === 1) || (x === 11 && y === 1) || (x === 1 && y === 13) || (x === 11 && y === 13)) {
          k = "k";
        }
        // 斜めの光沢帯
        const diag = x * 0.78 + y * 0.62 - sheen;
        if (Math.abs(diag) < 1.25 && k !== "k") {
          k = "w";
        }
        dot(ox + x, oy + y, k);
      }
    }

    // 枠のきらめき
    if (Math.sin(ph - 0.6) > 0.55) {
      dot(ox, oy + 1, "w");
      dot(ox + 1, oy, "w");
    }
    if (Math.sin(ph + 1.8) > 0.55) {
      dot(ox + 13, oy + 10, "w");
      dot(ox + 14, oy + 10, "i");
    }

    return canvas;
  };
})();
return instantphotoframe_8bit;
},
function(){
const charmkeychain_8bit = (() => {
  // チャームキーホルダー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    o: "#854b0c", g: "#ce8d1c", y: "#fccd3d", k: "#fff39c",
    s: "#4e74a6", c: "#88bce8", i: "#cceaff", w: "#ffffff",
    d: "#14378a", b: "#2464d6", l: "#4ca2f8", p: "#92d4ff"
  };

  // 星プレート（幅違い2種でくるっと回る表現）
  const starWide = [
    "...scs...",
    "..scgcs..",
    "ssiwcwcis",
    "siwwwwwis",
    ".siwiwis.",
    "..scics..",
    ".scc.ccs.",
    ".ss...ss."
  ];
  const starThin = [
    "..scs..",
    "..cgcs.",
    ".siwiws",
    ".siwcis",
    "..sics.",
    ".sc.cs.",
    ".ss.ss."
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
    const thin = Math.abs(Math.cos(ph)) < 0.45;
    const tasSway = Math.round(Math.sin(ph - 0.65) * 0.95);
    const glint = Math.sin(ph + 1.1) > 0.5;

    // 1. 金の丸リング（上部中央）
    const ring = [
      "..kyyg..",
      ".k....g.",
      "k......o",
      "y......o",
      ".y....o.",
      "..ggoo.."
    ];
    for (let j = 0; j < ring.length; j++) {
      for (let i = 0; i < ring[j].length; i++) dot(7 + i, 2 + j, ring[j][i]);
    }
    // 小さな連結カン
    dot(10, 8, "y");
    dot(11, 8, "o");
    dot(8, 8, "y");
    dot(13, 8, "y");
    dot(7, 9, "g");
    dot(14, 9, "o");

    // 2. 左の透明な星プレート（少し回転）
    const st = thin ? starThin : starWide;
    const sx = thin ? 3 : 2;
    const sy = thin ? 11 : 10;
    for (let j = 0; j < st.length; j++) {
      for (let i = 0; i < st[j].length; i++) {
        let k = st[j][i];
        if (k === "w" && glint && j < 3) k = "w";
        dot(sx + i, sy + j, k);
      }
    }
    // 金の穴とつなぎ
    dot(sx + (thin ? 3 : 4), sy + 1, "y");
    if (glint) {
      dot(sx + 1, sy + 2, "w");
      dot(sx, sy + 2, "i");
    }

    // 3. 右の青いタッセル（房が揺れる）
    const cx = 15;
    // 金具キャップ
    dot(cx - 1, 10, "k"); dot(cx, 10, "y"); dot(cx + 1, 10, "g");
    dot(cx - 1, 11, "y"); dot(cx, 11, "g"); dot(cx + 1, 11, "o");
    // 青い房の筋
    const rows = [
      "pblb",
      "plbb",
      "lbbdb",
      "lbldb",
      "lbldbb",
      "blbdbd",
      "dbdd.d"
    ];
    for (let j = 0; j < rows.length; j++) {
      const sh = j >= 3 ? tasSway : 0;
      const r = rows[j];
      const ox = cx - Math.floor(r.length / 2) + sh;
      for (let i = 0; i < r.length; i++) dot(ox + i, 12 + j, r[i]);
    }

    return canvas;
  };
})();
return charmkeychain_8bit;
},
function(){
const garland_8bit = (() => {
  // 三角ガーランド　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    t: "#784e2e", c: "#c29262",
    r: "#e0343e", R: "#9e1c2c", p: "#ff8078",
    y: "#f4be20", Y: "#b47010", k: "#fff080",
    b: "#2aa4ec", B: "#145ea4", l: "#82dcff",
    w: "#fff8e8"
  };

  const ropeY = [5, 6, 6, 7, 7, 8, 8, 8, 8, 9, 9, 9, 9, 8, 8, 8, 8, 7, 7, 6, 6, 5];
  const flags = [
    { x: 3,  c: ["p", "r", "R"] },
    { x: 7,  c: ["k", "y", "Y"] },
    { x: 11, c: ["l", "b", "B"] },
    { x: 15, c: ["p", "r", "R"] },
    { x: 19, c: ["k", "y", "Y"] }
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

    // 1. 左右へたわむ細いひも（x=1..22は端接触するので x=2..21）
    for (let x = 2; x <= 21; x++) {
      const y = ropeY[x - 1];
      dot(x, y, x < 12 ? "c" : "t");
      if (x === 2 || x === 21) dot(x, y - 1, "t");
    }

    // 2. 五枚の三角布旗（左から右へ波打ってふわっとめくれる）
    for (let i = 0; i < flags.length; i++) {
      const f = flags[i];
      const [lt, md, dk] = f.c;
      const wave = Math.sin(ph - i * 0.9);
      const lift = wave > 0.35 ? 1 : 0;
      const sway = wave > 0.45 ? 1 : (wave < -0.55 ? -1 : 0);
      const cx = f.x;
      const topY = ropeY[cx - 1] + 1;

      // 上辺（幅3px）とステッチ
      dot(cx - 1, topY, lt);
      dot(cx, topY, "w");
      dot(cx + 1, topY, dk);

      const h = 8 - lift;
      for (let j = 1; j <= h; j++) {
        const u = j / h;
        const shift = u > 0.45 ? sway : 0;
        const hw = j < 3 ? 1 : (j < 6 ? 1 : 0);
        const y = topY + j;
        if (hw === 1) {
          if (j < 4) {
            dot(cx - 1 + shift, y, lt);
            dot(cx + shift, y, md);
            dot(cx + 1 + shift, y, dk);
          } else {
            dot(cx + shift, y, j === 4 ? lt : md);
            dot(cx + 1 + shift, y, dk);
          }
        } else {
          // 先端
          dot(cx + shift + (lift ? 1 : 0), y, lift ? lt : md);
        }
      }
      // 旗の上部が風で光るハイライト
      if (lift) dot(cx, topY + 2, lt);
    }

    return canvas;
  };
})();
return garland_8bit;
},
function(){
const wreath_8bit = (() => {
  // 花輪リース　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#144827", g: "#237838", l: "#4eb44a", h: "#98dc6e",
    R: "#961428", r: "#dc2436", p: "#ff7270",
    w: "#ffffff", c: "#cbd6e6", y: "#f8ca36"
  };

  // 葉の丸いリース（16×16、中心抜け）
  const ring = [
    ".....lggggd.....",
    "...hllggwgggd...",
    "..hlgglgyggggd..",
    ".hlgd.....dglgd.",
    ".lgd.......dggd.",
    "lgd.........dggd",
    "lgw.........gggd",
    "lgg.........gggd",
    "lgd.........dggd",
    ".lgd.......dggd.",
    ".lggd.....dgwgd.",
    "..gggd...dgwyg..",
    "...gggdddddgd...",
    ".....ddddgg....."
  ];

  const berries = [
    [9, 2], [14, 5], [16, 10], [6, 11], [4, 7], [6, 4]
  ];
  const flowers = [
    [11, 2], [4, 9], [14, 12]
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
    const swayL = Math.round(Math.sin(ph) * 0.9);
    const swayR = Math.round(Math.sin(ph - 0.5) * 0.9);

    // 1. 編んだ緑の葉リング
    for (let j = 0; j < ring.length; j++) {
      const r = ring[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 2 + j, r[i]);
    }
    // 外側のふんわり葉先
    dot(8, 1, "h"); dot(13, 1, "l");
    dot(2, 6, "h"); dot(19, 6, "g");
    dot(2, 11, "l"); dot(19, 11, "d");
    dot(11, 1, "g");

    // 2. 白い小花（黄色い花芯）
    for (const [fx, fy] of flowers) {
      dot(fx, fy - 1, "w");
      dot(fx - 1, fy, "w");
      dot(fx + 1, fy, "c");
      dot(fx, fy + 1, "c");
      dot(fx, fy, "y");
    }

    // 3. 赤い実（つやの光が順に点る）
    for (let i = 0; i < berries.length; i++) {
      const [bx, by] = berries[i];
      const shine = Math.sin(ph - i * 1.05) > 0.3;
      dot(bx, by, shine ? "w" : "p");
      dot(bx + 1, by, "r");
      dot(bx, by + 1, "r");
      dot(bx + 1, by + 1, "R");
    }

    // 4. 下の赤いリボン（垂れ先が揺れる）
    // ループ
    const bow = [
      "ppr.rpR",
      "rRrRrrR",
      ".R.R.R."
    ];
    for (let j = 0; j < bow.length; j++) {
      for (let i = 0; i < bow[j].length; i++) dot(7 + i, 14 + j, bow[j][i]);
    }
    // 中央の結び目
    dot(10, 14, "p"); dot(11, 14, "r");
    dot(10, 15, "r"); dot(11, 15, "R");
    // 左垂れ
    dot(9 + Math.min(0, swayL), 17, "p");
    dot(10 + Math.min(0, swayL), 17, "r");
    dot(8 + swayL, 18, "r"); dot(9 + swayL, 18, "R");
    dot(7 + swayL, 19, "r"); dot(9 + swayL, 19, "R");
    // 右垂れ
    dot(11 + Math.max(0, swayR), 17, "r");
    dot(12 + Math.max(0, swayR), 17, "R");
    dot(12 + swayR, 18, "r"); dot(13 + swayR, 18, "R");
    dot(12 + swayR, 19, "R"); dot(14 + swayR, 19, "R");

    return canvas;
  };
})();
return wreath_8bit;
},
function(){
const dreamcatcher_8bit = (() => {
  // ドリームキャッチャー　12fps・54コマ
  const S = 24, N = 54, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#623016", m: "#a65e2a", h: "#e0984c",
    s: "#a8bcd4", c: "#dde7f5", w: "#ffffff",
    b: "#1a52a8", l: "#2c8ee6", p: "#68c6ff", i: "#b4e8ff",
    o: "#ec9234"
  };

  // 木の丸枠＋白い糸の網
  const hoop = [
    "....hhmm....",
    "..hmwsscmd..",
    ".hsw.ww.wcd.",
    ".m.w.ww.w.d.",
    "hw.wcllw.wmd",
    "ms.wlpbl.wcd",
    "mc.w.ww.w.cd",
    ".msw.ww.wcd.",
    ".dmcsswscmd.",
    "..dmhmmmdd..",
    "....dddd...."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function feather(x, y, h, sway) {
    dot(x, y, "o");
    dot(x, y + 1, "p");
    for (let j = 0; j < h; j++) {
      const fx = x + (j >= 2 ? sway : 0);
      const fy = y + 2 + j;
      if (j === 0) {
        dot(fx, fy, "l");
        dot(fx + 1, fy, "b");
      } else if (j < h - 1) {
        dot(fx - 1, fy, j === h - 2 ? "i" : "p");
        dot(fx, fy, "w");
        dot(fx + 1, fy, j > h - 3 ? "p" : "l");
      } else {
        dot(fx, fy, "i");
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;

    // 吊りひもの輪
    dot(11, 2, "h"); dot(12, 2, "m");
    dot(11, 3, "m"); dot(12, 3, "d");

    // 木の丸枠と白い網
    for (let j = 0; j < hoop.length; j++) {
      const r = hoop[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 4 + j, r[i]);
    }
    // 糸の巻きアクセント
    dot(7, 6, "w"); dot(16, 6, "c");
    dot(7, 12, "c"); dot(16, 12, "s");

    // 3本の青い羽根（少しずつ時差で揺れる）
    const swL = Math.round(Math.sin(ph) * 0.9);
    const swC = Math.round(Math.sin(ph - 0.95) * 0.9);
    const swR = Math.round(Math.sin(ph - 1.9) * 0.9);
    feather(7, 14, 5, swL);
    feather(11, 15, 5, swC);
    feather(16, 14, 5, swR);

    return canvas;
  };
})();
return dreamcatcher_8bit;
},
function(){
const hangingmobile_8bit = (() => {
  // 星と月のモビール　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#663616", m: "#a8622a", h: "#e0984a",
    s: "#8ea0bd", c: "#d4e2f5",
    a: "#b56e0c", g: "#eaaf18", y: "#ffdf44", k: "#fff89e", w: "#ffffff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawStar(cx, cy, narrow, glint) {
    const c = glint ? "w" : "y";
    const h = glint ? "w" : "k";
    const s = glint ? "k" : "a";
    dot(cx, cy - 1, h);
    dot(cx, cy, c);
    dot(cx, cy + 1, s);
    if (!narrow) {
      dot(cx - 1, cy, h);
      dot(cx + 1, cy, gOr(glint));
      dot(cx - 1, cy + 1, "g");
      dot(cx + 1, cy + 1, s);
    } else {
      dot(cx, cy - 2, h);
    }
  }

  function gOr(glint) {
    return glint ? "k" : "g";
  }

  function drawMoon(cx, cy, narrow, glint) {
    const c = glint ? "w" : "y";
    const h = glint ? "w" : "k";
    if (!narrow) {
      dot(cx, cy - 2, h); dot(cx + 1, cy - 2, "g");
      dot(cx - 1, cy - 1, h); dot(cx, cy - 1, c);
      dot(cx - 1, cy, c); dot(cx, cy, "g");
      dot(cx - 1, cy + 1, "g"); dot(cx, cy + 1, "a");
      dot(cx, cy + 2, "g"); dot(cx + 1, cy + 2, "a");
    } else {
      dot(cx, cy - 2, h);
      dot(cx, cy - 1, c);
      dot(cx, cy, c);
      dot(cx, cy + 1, "g");
      dot(cx, cy + 2, "a");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tilt = Math.sin(ph) > 0.4 ? 1 : (Math.sin(ph) < -0.4 ? -1 : 0);

    // 吊りひもと上の輪
    dot(10, 1, "h"); dot(11, 1, "d");
    dot(10, 2, "s");
    dot(10, 3, "s");

    // ゆっくり傾く木の棒（x=2..19）
    for (let x = 2; x <= 19; x++) {
      const side = x < 9 ? -1 : (x > 12 ? 1 : 0);
      const y = 4 + side * tilt;
      dot(x, y, x < 10 ? "h" : (x > 14 ? "d" : "m"));
    }
    dot(10, 4, "y");

    // 糸と月・3つの星
    const items = [
      { x: 4,  len: 6, kind: "moon", p: 0.0 },
      { x: 9,  len: 10, kind: "star", p: 1.4 },
      { x: 13, len: 5, kind: "star", p: 2.7 },
      { x: 18, len: 9, kind: "star", p: 4.1 }
    ];
    for (const it of items) {
      const side = it.x < 9 ? -1 : (it.x > 12 ? 1 : 0);
      const ay = 5 + side * tilt;
      const sway = Math.round(Math.sin(ph - it.p * 0.4) * 0.65);
      const bx = Math.max(3, Math.min(18, it.x + sway));
      for (let j = 0; j < it.len; j++) {
        dot(j < it.len / 2 ? it.x : bx, ay + j, j % 2 === 0 ? "s" : "c");
      }
      const narrow = Math.abs(Math.cos(ph + it.p)) < 0.42;
      const glint = Math.sin(ph * 2 + it.p) > 0.72;
      if (it.kind === "moon") drawMoon(bx, ay + it.len + 1, narrow, glint);
      else drawStar(bx, ay + it.len + 1, narrow, glint);
    }

    return canvas;
  };
})();
return hangingmobile_8bit;
},
function(){
const incenseholder_8bit = (() => {
  // お香立て　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#224e4c", m: "#489286", l: "#88ccbc", p: "#d4f2e8",
    b: "#583420", t: "#945e38",
    r: "#ba2a1c", o: "#ff6c22", y: "#ffd658",
    s: "#9db4ce", c: "#d8e5f3", w: "#ffffff"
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
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. 細長い青磁の舟形皿（x=2..19, y=16..19）
    const dish = [
      "p..............p..",
      "plllmmmmmmmmmmlml.",
      ".mddllllllllllmmm.",
      "..dddddddddddddd.."
    ];
    for (let j = 0; j < dish.length; j++) {
      for (let i = 0; i < dish[j].length; i++) dot(2 + i, 16 + j, dish[j][i]);
    }
    // 左下の灰
    dot(7, 16, "s"); dot(8, 15, "c"); dot(9, 16, "s");
    // 右側の突起台座
    dot(16, 15, "p"); dot(17, 15, "l"); dot(18, 15, "d");
    dot(17, 14, "l"); dot(18, 14, "m");

    // 2. 斜めに刺した短いお香
    const stick = [
      [16, 14, "b"], [15, 14, "t"],
      [14, 13, "t"], [13, 13, "b"],
      [12, 12, "t"], [11, 12, "b"],
      [10, 11, "t"], [9, 11, "b"],
      [8, 10, "s"]
    ];
    for (const [x, y, k] of stick) dot(x, y, k);

    // 3. ほのかに息づく赤い火種
    dot(7, 10, pulse > 0.5 ? "y" : "o");
    dot(7, 9, pulse > 0.45 ? "o" : "r");
    dot(6, 10, "r");
    if (pulse > 0.65) dot(6, 9, "o");

    // 4. くねくね立ち上って消える白い煙（青灰の陰つきで明るい背景に映える）
    const steps = 8;
    for (let i = 0; i < steps; i++) {
      const u = i / (steps - 1);
      if (i === 7 && Math.sin(ph * 2) > 0.25) continue;
      const y = 8 - i;
      const x = Math.round(7.4 + Math.sin(i * 1.15 - ph * 2.0) * (1.2 + u * 1.4) + u * 2.2);
      if (i < 5) {
        dot(x, y, "w");
        if (i % 2 === 1) dot(x + 1, y, "s");
        else dot(x - 1, y, "c");
      } else {
        dot(x, y, i === 6 ? "c" : "w");
        dot(x + 1, y, "s");
      }
    }

    return canvas;
  };
})();
return incenseholder_8bit;
},
function(){
const suncatcher_8bit = (() => {
  // サンキャッチャー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#42587e", m: "#7088ad", s: "#b8cde8",
    a: "#4f80bd", c: "#88c8f5", i: "#cfeeff", w: "#ffffff",
    p: "#ff86c2", g: "#ffe058", t: "#52e4be"
  };

  const drop = [
    "...a...",
    "..iwc..",
    ".iwwca.",
    ".icwga.",
    "iwcwpta",
    "icwwwca",
    "accccaa",
    ".aaaaa."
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
    const sw = Math.round(Math.sin(ph) * 0.95);
    const cx = 10;

    // 1. 銀の丸カンと鎖
    dot(cx, 2, "s"); dot(cx + 1, 2, "d");
    dot(cx, 3, "m");
    dot(cx, 4, "d");
    dot(cx + (sw < 0 ? -1 : 0), 5, "s");

    // 2. 小さな丸玉2つ
    const b1x = cx + (sw < 0 ? -1 : (sw > 0 ? 1 : 0));
    dot(b1x, 6, "w"); dot(b1x + 1, 6, "g");
    dot(b1x, 7, "c"); dot(b1x + 1, 7, "a");

    dot(b1x, 8, "m");

    const b2x = cx + sw;
    dot(b2x, 9, "w"); dot(b2x + 1, 9, "p");
    dot(b2x, 10, "i"); dot(b2x + 1, 10, "a");

    // 留め具キャップ
    dot(b2x, 11, "s"); dot(b2x + 1, 11, "d");

    // 3. 多面体の透明しずく結晶
    const dx = cx - 3 + sw;
    const flip = Math.sin(ph * 2) > 0;
    for (let j = 0; j < drop.length; j++) {
      const r = drop[j];
      for (let i = 0; i < r.length; i++) {
        let k = r[i];
        if (k === "p" && !flip) k = "t";
        if (k === "t" && !flip) k = "p";
        dot(dx + i, 12 + j, k);
      }
    }

    // 4. 虹色の小さな光粒2つが弾けて消える
    const motes = [
      { st: 0, dir: -1, col: "p", sub: "g" },
      { st: 24, dir: 1, col: "t", sub: "w" }
    ];
    for (const m of motes) {
      const loc = (t - m.st + N) % N;
      if (loc < 22) {
        const u = loc / 22;
        const mx = Math.round(cx + sw + m.dir * (4.5 + u * 3.0));
        const my = Math.round(16 - Math.sin(u * Math.PI) * 3.2);
        dot(mx, my, "w");
        if (u > 0.15 && u < 0.78) {
          dot(mx + m.dir, my, m.col);
          dot(mx, my - 1, m.sub);
        }
      }
    }

    return canvas;
  };
})();
return suncatcher_8bit;
}
]);
