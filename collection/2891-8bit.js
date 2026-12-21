window.pixelBatch("2891-8bit",[
function(){
const capsuletoy_8bit = (() => {
  // カプセルトイ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    B: "#105698", b: "#249ce4", l: "#66d4ff",
    a: "#4c78a8", c: "#88c0f0", i: "#d0eeff", w: "#ffffff",
    d: "#b0620e", g: "#f4ba1e", y: "#ffe858", k: "#fffab2"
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
    const rock = Math.round(Math.sin(ph) * 0.85);
    const lift = Math.round(Math.max(0, Math.sin(ph + 0.65)) * 2.1);
    const cx = 10.5, cy = 11.5, R = 7.2;

    // 1. 下半分の水色不透明カプセル
    for (let ly = 0; ly <= 8; ly++) {
      for (let lx = -8; lx <= 8; lx++) {
        const d = Math.hypot(lx, ly);
        if (d > R) continue;
        const nx = lx / R, ny = ly / R;
        let k = "b";
        if (ly === 0) k = nx < 0.2 ? "l" : "B";
        else if (ny > 0.65 || nx > 0.45) k = "B";
        else if (nx < -0.25 && ny < 0.55) k = "l";
        if (Math.hypot((nx + 0.48) * 1.1, (ny - 0.35) * 1.4) < 0.2) k = "w";
        dot(Math.round(cx + lx + (ly > 3 ? 0 : rock * 0.3)), Math.round(cy + ly), k);
      }
    }
    // 中の濃い水色のフチ
    if (lift > 0) {
      for (let x = 5; x <= 16; x++) dot(x, 11, "B");
    }

    // 2. 中の小さな黄色い星
    const star = [
      "..k..",
      ".kyk.",
      "kyyyg",
      ".yyg.",
      "g...d"
    ];
    const sy = 6 - (lift > 1 ? 1 : 0);
    for (let j = 0; j < star.length; j++) {
      for (let i = 0; i < star[j].length; i++) dot(8 + rock + i, sy + j, star[j][i]);
    }
    dot(10 + rock, 9, "y");

    // 3. 上半分の透明なふた（少し浮いて閉じる）
    for (let ly = -8; ly <= 0; ly++) {
      for (let lx = -8; lx <= 8; lx++) {
        const d = Math.hypot(lx, ly);
        if (d > R) continue;
        const nx = lx / R, ny = ly / R;
        const rim = d > R - 1.25 || (ly === 0 && d > R - 2.3);
        const spec = Math.hypot((nx + 0.48) * 1.2, (ny + 0.46) * 1.8) < 0.24;
        const px = Math.round(cx + lx + rock);
        const py = Math.round(cy + ly - lift);
        if (py < 2) continue;
        if (spec) dot(px, py, "w");
        else if (rim) {
          let k = "c";
          if (ny < -0.55 || nx < -0.6) k = "i";
          else if (nx > 0.5 || ly === 0) k = "a";
          dot(px, py, k);
        }
      }
    }

    return canvas;
  };
})();
return capsuletoy_8bit;
},
function(){
const woodenblocks_8bit = (() => {
  // 積み木　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    B: "#144494", b: "#2a86e4", c: "#76c8ff",
    Y: "#ac6a0e", y: "#f4c022", k: "#ffec7a",
    R: "#881424", r: "#de2c36", p: "#ff7670",
    w: "#fff8ec"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function box(x0, y0, w, h, dk, md, lt) {
    // 右側面
    for (let j = 0; j < h; j++) {
      dot(x0 + w, y0 + j - 1, dk);
      dot(x0 + w + 1, y0 + j - 1, dk);
    }
    // 上面
    for (let i = 0; i < w; i++) {
      dot(x0 + i + 1, y0 - 1, lt);
      dot(x0 + i + 2, y0 - 1, lt);
    }
    // 前面
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let k = md;
        if (i === 0 && j === 0) k = "w";
        else if (i === 0 || j === 0) k = lt;
        else if (i === w - 1 || j === h - 1) k = dk;
        dot(x0 + i, y0 + j, k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hopRaw = Math.sin(ph - 0.15);
    const hop = hopRaw > 0.2 ? Math.round(((hopRaw - 0.2) / 0.8) * 2.4) : 0;

    // 1. 下段：青い立方体
    box(6, 14, 8, 6, "B", "b", "c");

    // 2. 中段：黄色い直方体
    box(3, 10, 14, 4, "Y", "y", "k");

    // 3. 上段：赤い三角柱（ぴょこんと跳ねる）
    const baseY = 9 - hop;
    const tri = [
      "....w....",
      "...prR...",
      "..prrrR..",
      ".prrrrRR.",
      "prrrrrRRR"
    ];
    for (let j = 0; j < tri.length; j++) {
      const y = baseY - (tri.length - 1 - j);
      const r = tri[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, y, r[i]);
      // 右斜面の厚み
      const end = 6 + r.lastIndexOf("R");
      if (r[r.length - 1] !== ".") {
        dot(end + 1, y - 1, "R");
        dot(end + 2, y - 1, "R");
      }
    }
    // 頂点の右奥
    dot(11, baseY - 5, "R");
    dot(12, baseY - 4, "R");
    dot(13, baseY - 3, "R");
    dot(14, baseY - 2, "R");
    dot(15, baseY - 1, "R");

    return canvas;
  };
})();
return woodenblocks_8bit;
},
function(){
const rccar_8bit = (() => {
  // ラジコンカー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    R: "#7e1022", r: "#d62230", p: "#fc5652", w: "#fffaf0",
    n: "#1c3056", b: "#3876ba", c: "#8ed0ff",
    k: "#222430", g: "#3c4052", s: "#a8b8d0", y: "#ffd642"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, phase) {
    const k0 = phase ? "s" : "g";
    const k1 = phase ? "g" : "s";
    dot(cx - 1, cy - 2, "g"); dot(cx, cy - 2, "g"); dot(cx + 1, cy - 2, "k");
    dot(cx - 2, cy - 1, "g"); dot(cx - 1, cy - 1, k0); dot(cx, cy - 1, "s"); dot(cx + 1, cy - 1, k1); dot(cx + 2, cy - 1, "k");
    dot(cx - 2, cy, "k"); dot(cx - 1, cy, "s"); dot(cx, cy, "k"); dot(cx + 1, cy, "s"); dot(cx + 2, cy, "k");
    dot(cx - 2, cy + 1, "k"); dot(cx - 1, cy + 1, k1); dot(cx, cy + 1, "s"); dot(cx + 1, cy + 1, k0); dot(cx + 2, cy + 1, "k");
    dot(cx - 1, cy + 2, "k"); dot(cx, cy + 2, "k"); dot(cx + 1, cy + 2, "k");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.abs(Math.sin(ph * 4)) > 0.55 ? -1 : 0;
    const bend = Math.round(Math.sin(ph * 4 - 0.6) * 0.85);
    const spin = Math.floor(t / 3) % 2 === 0;

    // 1. 後ろへしなる長いアンテナ
    const ant = [
      [8, 9, 0], [8, 8, 0], [7, 7, 0], [6, 6, 0],
      [5, 5, 1], [4, 4, 1], [3, 3, 1]
    ];
    for (const [ax, ay, flex] of ant) {
      const px = Math.max(2, Math.min(18, ax + (flex ? bend : 0)));
      dot(px, ay + bounce, "s");
    }
    const tx = Math.max(2, Math.min(18, 3 + bend));
    dot(tx, 2 + bounce, "y");
    dot(tx + 1, 2 + bounce, "r");

    // 2. 黒いリアスポイラー
    dot(2, 10 + bounce, "p"); dot(3, 10 + bounce, "r"); dot(4, 10 + bounce, "R");
    dot(3, 11 + bounce, "k");

    // 3. 赤いスポーティーな車体（右向き）
    const body = [
      "....ppppbbbc....",
      "...rrnbrcbbcc...",
      "..pprrrccbbbpp..",
      "pprrrrrrrrrrrppy",
      "wwwwwwwwwwwwwwyy",
      "rrrrrrrrrrrrrrRk",
      ".RRRRRRRRRRRRRk."
    ];
    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 9 + j + bounce, r[i]);
    }
    // バンパー先
    dot(18, 13 + bounce, "y");
    dot(18, 14 + bounce, "k");

    // 4. 太い黒いタイヤ（回転）
    wheel(6, 16, spin);
    wheel(15, 16, spin);

    return canvas;
  };
})();
return rccar_8bit;
},
function(){
const slimejar_8bit = (() => {
  // スライム壺　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#9cb2ca", c: "#d6e4f4", i: "#f4faff", w: "#ffffff",
    a: "#6a92bc", b: "#a8d4f4", p: "#def4ff",
    G: "#2a7e16", g: "#60ce28", l: "#a8f44e", q: "#e4ffa8"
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
    const open = Math.round(Math.max(0, Math.sin(ph + 1.15)) * 2.4);
    const puff = open > 0 ? 1 + (open > 1 ? 1 : 0) : 0;

    // 1. 透明容器の奥の口縁
    for (let x = 5; x <= 16; x++) dot(x, 8, x < 10 ? "b" : "a");

    // 2. ぷるぷるの黄緑スライム（ふたが浮くとぽよんと膨らむ）
    const topY = 8 - puff;
    for (let y = topY; y <= 17; y++) {
      for (let x = 5; x <= 16; x++) {
        if (y === topY && (x === 5 || x === 16)) continue;
        if (y < 8 && (x === 5 || x === 16) && puff < 2) continue;
        let k = "g";
        if (y === topY && x < 13) k = "l";
        else if (x < 9 && y < 14) k = "l";
        else if (x > 13 || y >= 16) k = "G";
        // つや＆泡
        if (y === topY + 1 && (x === 7 || x === 8)) k = "q";
        if (y === topY + 1 && x === 7) k = "w";
        dot(x, y, k);
      }
    }
    // 中の泡
    const by = Math.sin(ph) > 0 ? 0 : 1;
    dot(8, 12 + by, "w"); dot(8, 13 + by, "q");
    dot(13, 14 - by, "w");
    dot(11, 10 - (puff > 0 ? 1 : 0), "q");

    // 3. 透明な丸い容器のガラス縁（青灰陰と白ハイライト）
    for (let y = 9; y <= 18; y++) {
      dot(4, y, "p");
      dot(5, y, y > 10 && y < 17 ? "w" : "b");
      dot(16, y, "b");
      dot(17, y, "a");
    }
    // 下底
    for (let x = 5; x <= 16; x++) {
      dot(x, 18, x < 11 ? "b" : "a");
      if (x >= 6 && x <= 15) dot(x, 19, "a");
    }
    // 手前口縁
    for (let x = 4; x <= 17; x++) dot(x, 9, x < 9 ? "w" : (x > 13 ? "a" : "p"));

    // 4. 白いスクリューふた（少し浮いて閉じる）
    const ly = 5 - open;
    for (let x = 5; x <= 16; x++) {
      dot(x, ly, x === 5 || x === 16 ? "s" : (x < 11 ? "i" : "s"));
      dot(x, ly + 1, x % 2 === 0 ? "s" : (x < 12 ? "w" : "c"));
      dot(x, ly + 2, x > 12 ? "a" : "s");
    }

    return canvas;
  };
})();
return slimejar_8bit;
},
function(){
const bubblewand_8bit = (() => {
  // シャボン玉ステッキ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    Y: "#a8660e", y: "#f4c022", k: "#ffec7a",
    P: "#981a56", p: "#ea4e94", h: "#ffa2cc",
    a: "#4e8ec4", c: "#98d4fc", m: "#72ebc4", q: "#ec8ec8", u: "#ffe884", w: "#ffffff"
  };

  const star = [
    "...h...",
    "..hfp..",
    "hpfefpP",
    ".pegeP.",
    ".p.P.P.",
    "P.....P"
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
    const sway = Math.sin(ph) > 0.45 ? 1 : 0;

    // 1. 黄色い持ち手（左下から右上へ）
    const stick = [
      [2, 19], [3, 18], [4, 17], [5, 16], [6, 15], [6, 14], [7, 13], [7, 12], [8, 11]
    ];
    for (let i = 0; i < stick.length; i++) {
      const [sx, sy] = stick[i];
      dot(sx, sy, i % 3 === 0 ? "k" : "y");
      dot(sx + 1, sy, "Y");
    }
    dot(2, 18, "k");

    // 2. 桃色の星形の輪＋虹色の液膜
    const filmCols = ["q", "u", "m", "c"];
    const fi = Math.floor(t / 6) % 4;
    for (let j = 0; j < star.length; j++) {
      for (let i = 0; i < star[j].length; i++) {
        let ch = star[j][i];
        if (ch === "f") ch = filmCols[fi];
        else if (ch === "e") ch = filmCols[(fi + 1) % 4];
        else if (ch === "g") ch = "w";
        dot(5 + i, 5 + j - sway, ch);
      }
    }
    dot(8, 4 - sway, "w");
    dot(5, 7 - sway, "w");

    // 3. 右へふわりと離れる小さな透明シャボン玉（青灰縁＋虹ハイライト）
    const u = ((t + 18) % N) / N;
    const bx = Math.round(13 + u * 4.5);
    const by = Math.round(6 - Math.sin(u * Math.PI) * 2.5);
    const big = u > 0.2;
    if (big) {
      const b = [
        ".cqc.",
        "cwcua",
        "qc.ca",
        "mc.wa",
        ".ama."
      ];
      for (let j = 0; j < b.length; j++) {
        for (let i = 0; i < b[j].length; i++) dot(bx - 1 + i, by - 1 + j, b[j][i]);
      }
    } else {
      dot(bx, by, "w"); dot(bx + 1, by, "q");
      dot(bx, by + 1, "m"); dot(bx + 1, by + 1, "a");
    }

    return canvas;
  };
})();
return bubblewand_8bit;
},
function(){
const toyrobot_8bit = (() => {
  // ブリキロボット　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    B: "#125698", b: "#2a9ce4", l: "#6cd4ff", i: "#dcf8ff",
    R: "#881424", r: "#e42e38", p: "#ff867e",
    G: "#92560e", g: "#e2a81e", y: "#ffe25e", e: "#fff492",
    m: "#52627e", s: "#98aac6"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const stepL = Math.sin(ph * 2) > 0.35 ? 1 : 0;
    const stepR = Math.sin(ph * 2 + Math.PI) > 0.35 ? 1 : 0;
    const arm = Math.round(Math.sin(ph * 2) * 0.9);
    const keyFlat = Math.abs(Math.cos(ph * 2)) < 0.45;
    const bob = (stepL || stepR) ? 0 : 0;

    // 1. 背中の金色ぜんまい鍵（回転）
    dot(6, 12, "g"); dot(5, 12, "y");
    if (keyFlat) {
      dot(3, 12, "y"); dot(4, 12, "g");
      dot(3, 11, "G"); dot(4, 13, "G");
    } else {
      dot(3, 10, "y"); dot(4, 10, "g");
      dot(3, 11, "g"); dot(4, 11, "G");
      dot(3, 13, "y"); dot(4, 13, "g");
      dot(3, 14, "g"); dot(4, 14, "G");
    }

    // 2. 奥の腕（右）
    dot(16, 10, "m");
    dot(16, 11, "s");
    dot(16, 12 - arm, "m");
    dot(16, 13 - arm, "s");
    dot(16, 14 - arm, "R");

    // 3. 脚と赤い足（その場で足踏み）
    rect(8, 15 - stepL, 2, 3, "m"); dot(8, 16 - stepL, "s");
    rect(7, 18 - stepL, 3, 2, "r"); dot(7, 18 - stepL, "p"); dot(9, 19 - stepL, "R");

    rect(12, 15 - stepR, 2, 3, "m"); dot(12, 16 - stepR, "s");
    rect(12, 18 - stepR, 3, 2, "r"); dot(12, 18 - stepR, "p"); dot(14, 19 - stepR, "R");

    // 4. 水色の四角い体＋胸の赤い計器
    rect(7, 9 + bob, 8, 6, "b");
    for (let x = 7; x <= 14; x++) { dot(x, 9, "l"); dot(x, 14, "B"); }
    for (let y = 9; y <= 14; y++) { dot(7, y, "l"); dot(14, y, "B"); }
    // 胸の赤い計器
    rect(9, 10, 4, 3, "r");
    dot(10, 11, "i"); dot(11, 11, "i"); dot(12, 11, "i");
    dot(10 + (t % 16 < 8 ? 0 : 1), 11, "R");
    dot(9, 13, "e"); dot(12, 13, "p");

    // 首
    dot(10, 8, "m"); dot(11, 8, "s");

    // 5. 頭とアンテナ＋黄色い丸目
    dot(10, 2, "p"); dot(11, 2, "r");
    dot(10, 3, "s");
    rect(8, 4, 6, 4, "b");
    for (let x = 8; x <= 13; x++) dot(x, 4, "l");
    dot(13, 5, "B"); dot(13, 6, "B"); dot(13, 7, "B");
    dot(8, 4, "i");
    // 赤い耳
    dot(7, 5, "r"); dot(14, 5, "R");
    // 目
    dot(9, 5, "e"); dot(12, 5, "e");
    // 口
    dot(9, 7, "B"); dot(10, 7, "i"); dot(11, 7, "B"); dot(12, 7, "i");

    // 6. 手前の腕（左）
    dot(6, 10, "s");
    dot(5, 11 + arm, "m");
    dot(5, 12 + arm, "s");
    dot(5, 13 + arm, "m");
    dot(5, 14 + arm, "r");

    return canvas;
  };
})();
return toyrobot_8bit;
},
function(){
const jackinthebox_8bit = (() => {
  // びっくり箱　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    R: "#881424", r: "#e02c36", p: "#ff7670",
    Y: "#ac6a0e", y: "#f4c022", k: "#ffec7a",
    d: "#52627e", s: "#a8bad6", w: "#f4faff", f: "#d6c6b8",
    b: "#2a86e4", c: "#76c8ff", q: "#ff98ae"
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
    const popRaw = Math.sin(ph + 1.15);
    const pop = popRaw > 0.15 ? 2 : (popRaw > -0.25 ? 1 : 0);
    const bob = pop === 2 ? Math.round(Math.sin(ph * 4) * 0.9) : 0;
    const crank = Math.round(Math.sin(ph * 2) * 1.5);

    // 1. 開いたふた（左へ跳ね起きる）
    if (pop === 0) {
      for (let x = 5; x <= 16; x++) dot(x, 13, x < 10 ? "k" : "r");
    } else {
      for (let j = 0; j < 7; j++) {
        const lx = pop === 2 ? 3 : 4;
        const ly = 14 - j;
        dot(lx, ly, j === 0 ? "k" : "r");
        dot(lx - 1, ly, "R");
      }
    }

    // 2. 中の暗い開口部
    if (pop > 0) {
      for (let x = 6; x <= 15; x++) dot(x, 13, "R");
    }

    // 3. ばねと星飾りの道化頭（びよんと出る）
    if (pop > 0) {
      const topY = pop === 2 ? 5 : 8;
      // ばね
      for (let y = topY + 4; y <= 13; y++) {
        const sx = 10 + (y % 2 === 0 ? -1 : 1) + (y < 12 ? bob : 0);
        dot(sx, y, "s");
        dot(sx + 1, y, "d");
      }
      const hx = 10 + bob;
      const hy = topY;
      // 道化の帽子（赤×青）＋黄色の星飾り
      dot(hx - 2, hy - 2, "p"); dot(hx - 1, hy - 2, "r"); dot(hx - 3, hy - 2, "r");
      dot(hx - 3, hy - 1, "r");
      dot(hx + 2, hy - 2, "c"); dot(hx + 1, hy - 2, "b"); dot(hx + 3, hy - 2, "b");
      dot(hx + 3, hy - 1, "b");
      // 星飾り
      dot(hx - 4, hy - 1, "k"); dot(hx - 4, hy - 2, "y");
      dot(hx + 4, hy - 1, "k"); dot(hx + 4, hy - 2, "y");
      // 丸い白い顔
      const face = [
        ".www.",
        "wdwdw",
        "qwrwq",
        ".fff."
      ];
      for (let j = 0; j < face.length; j++) {
        for (let i = 0; i < face[j].length; i++) dot(hx - 2 + i, hy - 1 + j, face[j][i]);
      }
      // フリル襟
      dot(hx - 2, hy + 3, "r"); dot(hx - 1, hy + 3, "y");
      dot(hx, hy + 3, "r"); dot(hx + 1, hy + 3, "y"); dot(hx + 2, hy + 3, "r");
    }

    // 4. 赤と黄のしま模様の四角い箱（3/4側面付き）
    for (let y = 14; y <= 21; y++) {
      for (let x = 5; x <= 14; x++) {
        const stripe = Math.floor((x - 5) / 2) % 2 === 0;
        let k = stripe ? "r" : "y";
        if (y === 14 || y === 21) k = "k";
        else if (x === 5) k = "k";
        else if (x === 14) k = "R";
        dot(x, y, k);
      }
      // 右側面
      dot(15, y - 1, y % 2 === 0 ? "R" : "Y");
      dot(16, y - 1, y % 2 === 0 ? "R" : "Y");
    }

    // 5. 右の回しハンドル
    dot(17, 17, "s"); dot(18, 17, "d");
    const hy = 17 - crank;
    dot(18, hy, "s");
    if (crank !== 0) dot(18, 17 + (crank > 0 ? -1 : 1), "d");
    dot(19, hy, "r"); dot(20, hy, "p");
    dot(19, hy + 1, "R"); dot(20, hy + 1, "R");

    return canvas;
  };
})();
return jackinthebox_8bit;
},
function(){
const plushbunny_8bit = (() => {
  // ウサギのぬいぐるみ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#8e7056", m: "#bea284", c: "#e6d5bc", w: "#fff8ec",
    k: "#2e1f22", p: "#f4a4b4", q: "#cf788c",
    B: "#1656a8", b: "#3098ea", l: "#7ad2ff"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function ear(side, up) {
    // side: -1 左 / +1 右, up: true ぴょこんと上がる / false 垂れる
    if (side < 0) {
      if (up) {
        dot(5, 2, "w"); dot(6, 2, "c");
        dot(5, 3, "w"); dot(6, 3, "p"); dot(7, 3, "m");
        dot(5, 4, "c"); dot(6, 4, "p"); dot(7, 4, "m");
        dot(6, 5, "c"); dot(7, 5, "p"); dot(8, 5, "m");
      } else {
        dot(5, 6, "w"); dot(6, 6, "c");
        dot(4, 7, "w"); dot(5, 7, "p"); dot(6, 7, "m");
        dot(4, 8, "c"); dot(5, 8, "p"); dot(6, 8, "m");
        dot(4, 9, "c"); dot(5, 9, "q");
        dot(4, 10, "m"); dot(5, 10, "d");
      }
    } else {
      if (up) {
        dot(14, 2, "c"); dot(15, 2, "m");
        dot(13, 3, "c"); dot(14, 3, "p"); dot(15, 3, "m");
        dot(13, 4, "c"); dot(14, 4, "p"); dot(15, 4, "d");
        dot(12, 5, "c"); dot(13, 5, "p"); dot(14, 5, "d");
      } else {
        dot(14, 6, "c"); dot(15, 6, "m");
        dot(14, 7, "m"); dot(15, 7, "p"); dot(16, 7, "d");
        dot(14, 8, "m"); dot(15, 8, "p"); dot(16, 8, "d");
        dot(15, 9, "q"); dot(16, 9, "d");
        dot(15, 10, "d"); dot(16, 10, "d");
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const upL = Math.sin(ph + 0.4) > 0.25;
    const upR = Math.sin(ph + 0.4 + Math.PI) > 0.25;

    // 1. 丸いしっぽ（右後ろ）
    dot(15, 15, "w"); dot(16, 15, "c");
    dot(15, 16, "c"); dot(16, 16, "d");
    dot(15, 17, "d");

    // 2. ふんわり座ったクリーム色の体
    const body = [
      "..wwccmm..",
      ".wwccccmd.",
      "wwcccccmdd",
      "wccccccmdd",
      ".ccmmcmdd.",
      ".pmmddmpm."
    ];
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(6 + i, 13 + j, body[j][i]);
    }
    // 足を丸く強調
    dot(7, 19, "c"); dot(8, 19, "m"); dot(9, 19, "d");
    dot(12, 19, "c"); dot(13, 19, "m"); dot(14, 19, "d");

    // 3. 垂れた両耳（交互にぴょこんと上がる）
    ear(-1, upL);
    ear(1, upR);

    // 4. 大きな丸いウサギの頭
    const head = [
      "..wwwwcc..",
      ".wwccccmm.",
      "wwckcckcmd",
      "wcpcpcpcmd",
      ".cccmmcmd.",
      "..mmmmdd.."
    ];
    for (let j = 0; j < head.length; j++) {
      for (let i = 0; i < head[j].length; i++) dot(6 + i, 6 + j, head[j][i]);
    }
    // 目と鼻の調整
    dot(9, 8, "k"); dot(12, 8, "k");
    dot(8, 9, "p"); dot(13, 9, "p");
    dot(10, 9, "p"); dot(11, 9, "q");

    // 5. 首元の青いリボン
    dot(8, 12, "l"); dot(9, 12, "b"); dot(10, 12, "B");
    dot(11, 12, "b"); dot(12, 12, "B");
    dot(9, 13, "b"); dot(11, 13, "B");

    return canvas;
  };
})();
return plushbunny_8bit;
},
function(){
const toytrain_8bit = (() => {
  // 木の汽車おもちゃ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#723e1a", m: "#b06c2e", b: "#e2a256", l: "#f8d08c",
    R: "#881422", r: "#e02c34", p: "#ff7670",
    B: "#144494", u: "#2a86e4", c: "#7acaff",
    Y: "#ac6a0e", y: "#f4c022", k: "#ffec7a",
    s: "#444c62"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, ph) {
    dot(cx, cy, ph ? "l" : "s");
    dot(cx + 1, cy, "s");
    dot(cx, cy + 1, "s");
    dot(cx + 1, cy + 1, ph ? "s" : "b");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const b1 = Math.sin(ph * 4) > 0.35 ? -1 : 0;
    const b2 = Math.sin(ph * 4 - 1.1) > 0.35 ? -1 : 0;
    const b3 = Math.sin(ph * 4 - 2.2) > 0.35 ? -1 : 0;
    const wph = Math.floor(t / 3) % 2 === 0;

    // 連結金具
    dot(7, 14, "s");
    dot(13, 14, "s");

    // 1. 左の黄色い貨車
    for (let x = 2; x <= 6; x++) {
      dot(x, 12 + b1, "k");
      dot(x, 13 + b1, x === 2 ? "k" : (x === 6 ? "Y" : "y"));
      dot(x, 14 + b1, x === 6 ? "Y" : "y");
      dot(x, 15 + b1, "Y");
    }
    wheel(2, 16, wph);
    wheel(5, 16, wph);

    // 2. 中央の青い貨車
    for (let x = 8; x <= 12; x++) {
      dot(x, 12 + b2, "c");
      dot(x, 13 + b2, x === 8 ? "c" : (x === 12 ? "B" : "u"));
      dot(x, 14 + b2, x === 12 ? "B" : "u");
      dot(x, 15 + b2, "B");
    }
    wheel(8, 16, wph);
    wheel(11, 16, wph);

    // 3. 右の木の機関車（赤い煙突）
    const ey = b3;
    // 赤い屋根
    for (let x = 14; x <= 17; x++) dot(x, 8 + ey, x < 16 ? "p" : "r");
    // 運転室
    for (let y = 9; y <= 14; y++) {
      for (let x = 14; x <= 17; x++) {
        dot(x, y + ey, (y === 9 || y === 10) && (x === 15 || x === 16) ? "c" : (x === 14 ? "b" : (x === 17 ? "d" : "m")));
      }
    }
    // 木のボイラー
    for (let y = 11; y <= 14; y++) {
      for (let x = 18; x <= 20; x++) {
        dot(x, y + ey, y === 11 ? "l" : (y === 14 ? "d" : "b"));
      }
    }
    // 赤い前面・煙突
    dot(20, 12 + ey, "r"); dot(20, 13 + ey, "R");
    dot(19, 10 + ey, "r"); dot(20, 10 + ey, "R");
    dot(19, 9 + ey, "p"); dot(20, 9 + ey, "r");
    dot(18, 8 + ey, "p"); dot(19, 8 + ey, "r"); dot(20, 8 + ey, "R");
    dot(21, 8 + ey, "R");
    // 赤い土台バンパー
    for (let x = 14; x <= 21; x++) dot(x, 15 + ey, x === 21 ? "R" : "r");
    // 車輪
    wheel(15, 16, wph);
    wheel(19, 16, wph);

    return canvas;
  };
})();
return toytrain_8bit;
},
function(){
const watergun_8bit = (() => {
  // 水鉄砲　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    G: "#226c16", g: "#52c222", l: "#9cf044", h: "#e2ffa2",
    O: "#a43e0c", o: "#f48618", p: "#ffc258", q: "#fff4c8",
    y: "#f4c424",
    B: "#187cd6", c: "#4cc4ff", w: "#e8faff"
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
    const cyc = (t + 10) % 24;
    const sq = cyc < 10 ? 1 : 0;
    const rx = sq ? 0 : 1; // 反動1px
    const slosh = Math.sin(ph * 2) > 0;

    // 1. 黄緑のグリップ（左下）
    dot(4 + rx, 13, "l"); dot(5 + rx, 13, "g"); dot(6 + rx, 13, "G");
    dot(4 + rx, 14, "g"); dot(5 + rx, 14, "G");
    dot(3 + rx, 15, "l"); dot(4 + rx, 15, "g"); dot(5 + rx, 15, "G");
    dot(3 + rx, 16, "g"); dot(4 + rx, 16, "G");
    dot(3 + rx, 17, "G"); dot(4 + rx, 17, "G");

    // 2. トリガーガードと引き金
    dot(6 + rx, 16, "g"); dot(7 + rx, 16, "g"); dot(8 + rx, 16, "g"); dot(9 + rx, 16, "G");
    dot(9 + rx, 14, "G"); dot(9 + rx, 15, "G");
    dot(7 + rx - sq, 14, "y");
    dot(7 + rx - sq, 15, "o");

    // 3. 上の橙色透明水タンク（水位が少し揺れる）
    const tank = [
      ".qqqpppO.",
      "pwwwwppoO",
      "ooooooooO",
      ".OOOOOOO."
    ];
    for (let j = 0; j < tank.length; j++) {
      for (let i = 0; i < tank[j].length; i++) {
        let k = tank[j][i];
        if (j === 1 && ((slosh && i >= 5) || (!slosh && i <= 3))) k = "o";
        dot(3 + rx + i, 4 + j, k);
      }
    }
    // 連結キャップ
    dot(6 + rx, 8, "l"); dot(7 + rx, 8, "g"); dot(8 + rx, 8, "G");

    // 4. 黄緑の銃身（右向き）
    const barrel = [
      ".hhhlllgGGoo.",
      "lgggggggggyyo",
      "lgglllggggooo",
      "gGGGGGGGGGoOO"
    ];
    for (let j = 0; j < barrel.length; j++) {
      for (let i = 0; i < barrel[j].length; i++) dot(2 + rx + i, 9 + j, barrel[j][i]);
    }
    // 銃口ノズル
    dot(15 + rx, 10, "y"); dot(15 + rx, 11, "o"); dot(16 + rx, 11, "O");

    // 5. 飛び出す水滴（右へ）
    if (cyc >= 2 && cyc < 18) {
      const u = (cyc - 2) / 16;
      const dx = Math.round(17 + u * 2.5);
      const dy = Math.round(10 + u * u * 2.5);
      if (dx <= 19) {
        dot(dx, dy, "w");
        dot(Math.min(19, dx + 1), dy, "c");
        dot(dx, dy + 1, "B");
      }
      if (u > 0.25 && dx - 1 >= 17) {
        dot(dx - 1, Math.min(18, dy + 2), "c");
      }
    }

    return canvas;
  };
})();
return watergun_8bit;
}
]);
