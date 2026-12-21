window.pixelBatch("2881-8bit",[
function(){
const aromadiffuser_8bit = (() => {
  // アロマディフューザー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#94a2c2", c: "#d4dce9", i: "#f2f5fc", w: "#ffffff",
    p: "#da92b4", h: "#fab6d2", k: "#ffdbe9",
    d: "#724224", m: "#b0723c", l: "#e0a262",
    g: "#b0c4de"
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
    const glow = 0.55 + 0.45 * Math.sin(ph);

    // 1. 細い木製の丸台座（y=17..19）
    for (let x = 6; x <= 15; x++) {
      dot(x, 17, x < 10 ? "l" : (x > 13 ? "d" : "m"));
      dot(x, 18, x < 9 ? "m" : "d");
      if (x >= 7 && x <= 14) dot(x, 19, "d");
    }

    // 2. 白いすりガラスのしずく型本体（ほのかに淡い桃色に光る）
    const rows = [
      { y: 7, hw: 1 },
      { y: 8, hw: 2 },
      { y: 9, hw: 2.6 },
      { y: 10, hw: 3.6 },
      { y: 11, hw: 4.4 },
      { y: 12, hw: 5.0 },
      { y: 13, hw: 5.4 },
      { y: 14, hw: 5.5 },
      { y: 15, hw: 5.2 },
      { y: 16, hw: 4.8 }
    ];
    const cx = 10.5;
    for (const row of rows) {
      const u = (row.y - 7) / 9;
      for (let x = Math.round(cx - row.hw); x <= Math.round(cx + row.hw); x++) {
        const nx = (x - cx) / row.hw;
        const dGlow = Math.hypot(nx * 0.95, (u - 0.65) * 1.3);
        const lv = (1 - dGlow) * glow;
        let k = "c";
        if (nx > 0.62) k = lv > 0.35 ? "p" : "s";
        else if (lv > 0.52) k = "k";
        else if (lv > 0.28) k = "h";
        else if (lv > 0.14) k = "p";
        else if (nx < -0.25) k = "i";
        if (u > 0.25 && u < 0.72 && Math.abs(nx + 0.52) < 0.22) k = "w";
        dot(x, row.y, k);
      }
    }
    // てっぺんの吹き出し口と小さなランプ点
    dot(10, 7, "s"); dot(11, 7, "s");
    dot(10, 15, glow > 0.6 ? "w" : "h");

    // 3. ふわっと立ちのぼって消える白い霧
    for (let p = 0; p < 3; p++) {
      const u = ((t / N) + p / 3) % 1.0;
      const my = Math.round(6 - u * 4.5);
      const mx = Math.round(10.5 + Math.sin(u * 4.5 + ph) * (0.7 + u * 1.5));
      if (my < 2) continue;
      dot(mx, my, "w");
      if (u < 0.65) dot(mx + 1, my, "g");
      if (u > 0.25 && u < 0.7) dot(mx - 1, my, "i");
    }

    return canvas;
  };
})();
return aromadiffuser_8bit;
},
function(){
const espressomachine_8bit = (() => {
  // エスプレッソマシン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#222632", b: "#3a4052", h: "#5a6278",
    d: "#525e76", m: "#8898b2", l: "#c2d2e8", w: "#f4faff",
    G: "#16863a", g: "#44e46c", q: "#c6ffd2",
    e: "#381a10", c: "#6c381e", a: "#d6a662"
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
    const lamp = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. 奥の黒いボディタワーと右銀側面
    rect(7, 3, 11, 14, "b");
    for (let y = 3; y <= 16; y++) {
      dot(18, y - 1, "m");
      dot(19, y - 1, "d");
    }
    for (let x = 7; x <= 18; x++) dot(x, 2, x < 14 ? "w" : "l");

    // 2. 上部の銀操作パネル
    rect(6, 3, 12, 6, "l");
    for (let x = 6; x <= 17; x++) { dot(x, 3, "w"); dot(x, 8, "d"); }
    for (let y = 3; y <= 8; y++) { dot(6, y, "w"); dot(17, y, "d"); }
    // 緑ランプ（点灯）
    dot(8, 5, lamp > 0.35 ? "g" : "G");
    dot(9, 5, lamp > 0.55 ? "q" : "g");
    dot(8, 6, "g");
    // 中央丸い圧力メーター
    dot(11, 5, "a"); dot(12, 5, "a");
    dot(11, 6, "a"); dot(12, 6, Math.sin(ph) > 0 ? "k" : "a");
    // 右ダイヤル
    dot(15, 5, "h"); dot(15, 6, "b");

    // 3. 抽出スペース（奥は暗い金属反射）
    rect(8, 9, 8, 7, "b");
    rect(10, 9, 5, 7, "d");
    dot(11, 10, "m"); dot(11, 11, "m"); dot(11, 12, "m");

    // 4. 抽出ヘッドと斜め左前の黒いハンドル
    rect(10, 9, 5, 2, "m");
    for (let x = 10; x <= 14; x++) dot(x, 9, "w");
    // 抽出口2つ
    dot(11, 11, "d"); dot(13, 11, "d");
    // 黒い抽出ハンドル（左へ伸びる）
    for (let i = 0; i <= 6; i++) {
      const hx = 9 - i;
      const hy = 9 + Math.round(i * 0.35);
      dot(hx, hy, i === 6 ? "l" : "h");
      dot(hx, hy + 1, "k");
    }

    // 5. 銀の受け皿ベース（下）
    rect(5, 16, 13, 3, "m");
    for (let x = 6; x <= 17; x++) {
      dot(x, 16, x % 2 === 0 ? "w" : "k");
      dot(x, 18, "d");
    }
    dot(18, 16, "m"); dot(19, 16, "d");
    dot(18, 17, "d"); dot(19, 17, "d");
    dot(6, 19, "k"); dot(7, 19, "k");
    dot(15, 19, "k"); dot(16, 19, "k");

    // 6. 濃い茶色の雫が2滴落ちる
    const drops = [{ sx: 11, st: 0 }, { sx: 13, st: 22 }];
    for (const dr of drops) {
      const loc = (t - dr.st + N) % N;
      if (loc < 18) {
        const u = loc / 18;
        if (u < 0.8) {
          const dy = 12 + Math.round((u / 0.8) * 3.5);
          dot(dr.sx, dy, "e");
          dot(dr.sx, Math.min(15, dy + 1), "c");
        } else {
          dot(dr.sx - 1, 15, "e");
          dot(dr.sx + 1, 15, "e");
        }
      }
    }

    return canvas;
  };
})();
return espressomachine_8bit;
},
function(){
const hotplate_8bit = (() => {
  // ホットプレート　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    R: "#7a1220", r: "#ce2430", p: "#f85652", q: "#ffa298",
    k: "#222430", d: "#3a3e4e", h: "#5e6478",
    a: "#6892b8", c: "#9cceee", i: "#d6f2ff",
    g: "#b8cce2", w: "#ffffff", s: "#a4b4ce"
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
    const lift = Math.round(Math.max(0, Math.sin(ph - 0.35)) * 3.0);

    // 1. 両脇の黒い持ち手とゴム脚
    dot(2, 13, "h"); dot(2, 14, "k"); dot(3, 13, "d");
    dot(19, 13, "h"); dot(19, 14, "k"); dot(18, 13, "d");
    dot(5, 17, "k"); dot(6, 17, "k");
    dot(15, 17, "k"); dot(16, 17, "k");

    // 2. 下部の赤い本体
    rect(3, 12, 16, 5, "r");
    for (let x = 4; x <= 17; x++) { dot(x, 12, "p"); dot(x, 16, "R"); }
    dot(3, 12, "R"); dot(18, 12, "R");
    dot(3, 16, "R"); dot(18, 16, "R");
    // 温度つまみスライダー
    dot(13, 14, "k"); dot(14, 14, "s"); dot(15, 14, "k");
    dot(11, 14, "q");

    // 3. 黒い平らな鉄板
    for (let x = 4; x <= 17; x++) {
      dot(x, 10, "h");
      dot(x, 11, x > 4 && x < 17 ? "k" : "d");
    }

    // 4. ふたの間から立ちのぼる白い湯気
    if (lift > 0) {
      for (let i = 0; i < 4 + lift; i++) {
        const wy = 10 - lift - i;
        if (wy < 2) break;
        const wx = Math.round(10 + Math.sin(i * 1.4 - ph * 3) * 1.2);
        dot(wx, wy, "w");
        if (i % 2 === 1) dot(wx + 1, wy, "g");
      }
    }

    // 5. 透明窓付きの赤いふた（持ち上がって閉じる）
    const ly = 7 - lift;
    rect(4, ly, 14, 4, "r");
    for (let x = 4; x <= 17; x++) { dot(x, ly, "p"); dot(x, ly + 3, "R"); }
    dot(4, ly, "q"); dot(17, ly, "R");
    // 透明窓
    for (let x = 6; x <= 15; x++) {
      dot(x, ly + 1, x === 6 || x === 15 ? "s" : (x === 9 || x === 10 ? "w" : "c"));
      dot(x, ly + 2, x === 6 || x === 15 ? "s" : (x === 10 || x === 11 ? "i" : "a"));
    }
    // ふた上部の黒いアーチ取っ手
    for (let x = 8; x <= 13; x++) dot(x, ly - 1, x === 8 || x === 13 ? "k" : "h");
    dot(8, ly, "k"); dot(13, ly, "k");

    return canvas;
  };
})();
return hotplate_8bit;
},
function(){
const electrictoothbrush_8bit = (() => {
  // 電動歯ブラシ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#8fa4c6", c: "#d4e2f4", i: "#f4f9ff", w: "#ffffff",
    d: "#1460a8", b: "#30a6ea", l: "#7ed8ff", q: "#b8f6ff",
    m: "#72829c", a: "#b6c6dc"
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
    const buzzing = t < 28;
    const bx = buzzing ? (t % 2 === 0 ? 1 : -1) : 0;
    const ledOn = t < 34 && Math.sin(ph * 2) > -0.5;

    // 1. 下部の丸い充電台（y=17..19）
    for (let x = 7; x <= 14; x++) {
      dot(x, 17, x < 10 ? "l" : (x > 12 ? "d" : "b"));
      dot(x, 18, x < 9 ? "w" : (x > 12 ? "s" : "c"));
      if (x >= 8 && x <= 13) dot(x, 19, "s");
    }

    // 2. 白と水色の丸い持ち手（y=8..16）
    for (let y = 8; y <= 16; y++) {
      for (let x = 9; x <= 12; x++) {
        let k = x === 9 ? "w" : (x === 12 ? "s" : "c");
        if (y === 9) k = x < 11 ? "l" : "d";
        else if (y >= 11 && y <= 15 && (x === 10 || x === 11)) {
          k = y % 2 === 0 ? "b" : "l";
        }
        dot(x, y, k);
      }
    }
    // 電源ボタンと光る青いランプ
    dot(10, 12, "w"); dot(11, 12, "i");
    dot(10, 15, ledOn ? "q" : "d");
    dot(11, 15, ledOn ? "w" : "d");

    // 3. 細い銀ネック
    dot(10, 6, "a"); dot(11, 6, "m");
    dot(10, 7, "i"); dot(11, 7, "s");

    // 4. 小さな丸ブラシ（細かく振動して止まる）
    const hx = 9 + bx;
    const head = [
      ".wbs.",
      "wblbw",
      "swbws",
      ".sss."
    ];
    for (let j = 0; j < head.length; j++) {
      for (let i = 0; i < head[j].length; i++) dot(hx + i, 2 + j, head[j][i]);
    }
    if (buzzing) {
      const side = bx >= 0 ? 1 : -1;
      dot(10 + side * 4, 3, "l");
      dot(10 + side * 4, 4, "q");
      dot(11 - side * 4, 3, "l");
    }

    return canvas;
  };
})();
return electrictoothbrush_8bit;
},
function(){
const electrickettle_8bit = (() => {
  // 電気ケトル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#8ea2c0", c: "#cedcef", i: "#f2f7ff", w: "#ffffff",
    k: "#222430", b: "#3c4052", h: "#60667e",
    R: "#a41824", r: "#f83e3e", q: "#ffc4ba",
    g: "#b4c8e0"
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
    const lamp = 0.55 + 0.45 * Math.sin(ph * 2);

    // 1. 黒い電源台＋赤いスイッチ
    for (let x = 5; x <= 16; x++) {
      dot(x, 17, x < 8 ? "h" : (x > 13 ? "k" : "b"));
      dot(x, 18, x > 12 ? "k" : "b");
      if (x >= 6 && x <= 15) dot(x, 19, "k");
    }
    dot(13, 18, lamp > 0.5 ? "q" : "r");
    dot(14, 18, lamp > 0.5 ? "r" : "R");

    // 2. 左側の細い注ぎ口（白）
    const spout = [
      [2, 8, "w"], [3, 8, "s"],
      [3, 9, "w"], [4, 9, "s"],
      [4, 10, "i"], [5, 10, "s"],
      [4, 11, "i"], [5, 11, "s"],
      [5, 12, "w"], [6, 12, "s"],
      [5, 13, "i"], [6, 13, "c"],
      [6, 14, "i"], [6, 15, "c"]
    ];
    for (const [x, y, k] of spout) dot(x, y, k);

    // 3. 右側の黒い持ち手
    const handle = [
      [15, 9, "h"], [16, 9, "b"], [17, 9, "b"],
      [18, 10, "b"], [19, 11, "k"], [19, 12, "k"], [19, 13, "k"],
      [18, 14, "b"], [17, 15, "k"], [16, 15, "b"], [15, 15, "b"]
    ];
    for (const [x, y, k] of handle) dot(x, y, k);
    dot(18, 11, "h"); dot(18, 12, "b"); dot(18, 13, "b");

    // 4. 白い丸みのある本体（青灰の陰つき）
    for (let y = 7; y <= 16; y++) {
      const u = (y - 7) / 9;
      const hw = u < 0.15 ? 3.5 : (u < 0.85 ? 3.5 + u * 1.4 : 4.2);
      for (let x = Math.round(10.5 - hw); x <= Math.round(10.5 + hw); x++) {
        const nx = (x - 10.5) / hw;
        let k = "c";
        if (nx > 0.45 || y === 16) k = "s";
        else if (nx < -0.25) k = "i";
        if (nx > -0.68 && nx < -0.35 && y > 8 && y < 15) k = "w";
        if (y === 8) k = "s";
        dot(x, y, k);
      }
    }
    // ふたの丸みと黒いつまみ
    for (let x = 8; x <= 13; x++) dot(x, 6, x < 10 ? "w" : (x > 12 ? "s" : "c"));
    dot(10, 5, "h"); dot(11, 5, "k");

    // 5. 注ぎ口から二回上がる白い湯気
    for (const st of [0, 24]) {
      const loc = (t - st + N) % N;
      if (loc < 20) {
        const u = loc / 20;
        const sx = Math.round(2.5 + Math.sin(u * 4.5) * 0.9);
        const sy = Math.round(6.5 - u * 4.5);
        dot(sx, sy, "w");
        if (u < 0.7) dot(sx + 1, sy, "g");
      }
    }

    return canvas;
  };
})();
return electrickettle_8bit;
},
function(){
const starprojector_8bit = (() => {
  // プラネタリウムライト　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1e2234", d: "#2d334c", m: "#404868", l: "#647096", s: "#98a6c8",
    c: "#3eb8f6", i: "#a4eaff", y: "#f4c642", p: "#fff2a4", w: "#ffffff"
  };

  const stars = [
    [0.0, 0.3, "i"], [1.1, 0.52, "p"], [2.2, 0.36, "w"], [3.3, 0.56, "i"],
    [4.4, 0.32, "p"], [5.3, 0.6, "i"], [0.6, 0.76, "p"], [2.7, 0.78, "i"], [4.8, 0.74, "w"]
  ];

  const motes = [
    { x0: 6, y0: 9, dx: -3, dy: -6, col: "i", off: 0 },
    { x0: 9, y0: 8, dx: -2, dy: -5, col: "p", off: 12 },
    { x0: 12, y0: 8, dx: 2, dy: -5, col: "i", off: 24 },
    { x0: 15, y0: 9, dx: 3, dy: -6, col: "p", off: 36 },
    { x0: 11, y0: 7, dx: 0, dy: -5, col: "w", off: 6 }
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
    const cx = 10.5;

    // 1. 下部の丸い台座（y=15..19）
    for (let y = 15; y <= 19; y++) {
      const hw = y === 19 ? 5.2 : 6.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let k = "d";
        if (y === 15) k = nx < 0 ? "s" : "l";
        else if (nx > 0.45 || y === 19) k = "k";
        else if (nx < -0.35) k = "m";
        dot(x, y, k);
      }
    }
    // 操作ボタン2つ
    dot(8, 17, "i"); dot(13, 17, "p");

    // 2. 黒い丸いドーム（回転する星の穴）
    const R = 6.2, by = 15;
    for (let y = 9; y <= 14; y++) {
      for (let x = 4; x <= 17; x++) {
        const dx = x - cx, dy = y - by;
        if (Math.hypot(dx, dy) > R) continue;
        const nx = dx / R, ny = dy / R;
        let k = "d";
        if (nx > 0.45 || ny > -0.15) k = "k";
        else if (nx < -0.25 && ny < -0.35) k = "l";
        else if (ny < -0.2) k = "m";
        dot(x, y, k);
      }
    }
    // 回転する星穴
    for (const [lon0, lat, col] of stars) {
      const lon = lon0 + ph;
      if (Math.cos(lon) <= 0.1) continue;
      const radXY = Math.sin(lat * Math.PI * 0.52) * (R - 0.8);
      const px = Math.round(cx + Math.sin(lon) * radXY);
      const py = Math.round(by - Math.cos(lat * Math.PI * 0.52) * (R - 0.8));
      if (py >= 9 && py <= 14) dot(px, py, col);
    }

    // 3. 上へ広がる淡い水色と黄色の小さな光粒
    for (const m of motes) {
      const loc = (t + m.off) % N;
      const u = loc / N;
      const px = Math.round(m.x0 + m.dx * u);
      const py = Math.round(m.y0 + m.dy * u);
      if (py < 2 || px < 2 || px > 19) continue;
      dot(px, py, u < 0.5 ? m.col : (m.col === "p" ? "y" : "c"));
      if (u > 0.2 && u < 0.6) dot(px, py - 1, "w");
    }

    return canvas;
  };
})();
return starprojector_8bit;
},
function(){
const wafflemaker_8bit = (() => {
  // ワッフルメーカー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    R: "#7a1220", r: "#ce2430", p: "#f85854", q: "#ffa89e",
    k: "#20222c", d: "#3a3e4e", h: "#5e647a",
    g: "#b8cce2", w: "#ffffff", l: "#74e886"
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
    const raw = Math.sin(ph + 0.55);
    const open = raw > 0.2 ? 2 : (raw > -0.25 ? 1 : 0);
    const cx = 10.5;

    // 1. 脚と下の赤い丸本体（y=13..18）
    dot(6, 19, "k"); dot(7, 19, "k");
    dot(14, 19, "k"); dot(15, 19, "k");
    for (let y = 14; y <= 18; y++) {
      const hw = y === 18 ? 5.8 : 6.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        dot(x, y, y === 18 || nx > 0.45 ? "R" : (nx < -0.35 ? "p" : "r"));
      }
    }
    // 手前取っ手
    for (let x = 8; x <= 13; x++) dot(x, 17, x < 12 ? "h" : "k");

    // 2. 下側の格子鉄板
    for (let y = 12; y <= 15; y++) {
      for (let x = 4; x <= 17; x++) {
        const nx = (x - cx) / 6.6;
        const ny = (y - 13.5) / 2.2;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        if (d2 > 0.72) dot(x, y, ny < 0 ? "p" : "R");
        else dot(x, y, ((x % 2 === 0) || (y % 2 === 0)) ? "d" : "k");
      }
    }

    // 3. 開いたとき：白い湯気＋上の格子ふた
    if (open > 0) {
      // 湯気
      const u = ((t % 24) / 24);
      const sy = Math.round(10 - open - u * 4.5);
      if (sy >= 2) {
        dot(8 + Math.round(Math.sin(u * 6) * 0.8), sy, "w");
        dot(13 - Math.round(Math.sin(u * 5) * 0.8), Math.max(2, sy - 1), "w");
        dot(9, sy + 1, "g");
      }
      // 上の丸ふた（立て起きる）
      const lidH = open === 2 ? 4.2 : 2.6;
      const lcy = 11.5 - lidH;
      for (let y = Math.floor(lcy - lidH); y <= 11; y++) {
        for (let x = 4; x <= 17; x++) {
          const nx = (x - cx) / 6.6;
          const ny = (y - lcy) / lidH;
          const d2 = nx * nx + ny * ny;
          if (d2 > 1.0) continue;
          if (d2 > 0.68) dot(x, y, nx < -0.2 ? "p" : (nx > 0.45 ? "R" : "r"));
          else dot(x, y, ((x % 2 === 0) || (y % 2 === 0)) ? "h" : "k");
        }
      }
      // 上ふたの黒いつまみ
      const topY = Math.max(2, Math.floor(lcy - lidH) - 1);
      for (let x = 9; x <= 12; x++) dot(x, topY, x < 11 ? "h" : "k");
    } else {
      // 閉じた状態：つやのある赤いドーム＋緑ランプ
      for (let y = 10; y <= 14; y++) {
        for (let x = 4; x <= 17; x++) {
          const nx = (x - cx) / 6.6;
          const ny = (y - 12) / 2.6;
          const d2 = nx * nx + ny * ny;
          if (d2 > 1.0) continue;
          let k = "r";
          if (d2 < 0.3 && nx < 0 && ny < 0) k = "q";
          else if (nx < -0.25 && ny < 0.25) k = "p";
          else if (nx > 0.45 || ny > 0.45) k = "R";
          dot(x, y, k);
        }
      }
      dot(10, 12, "l"); dot(11, 12, "l");
      for (let x = 8; x <= 13; x++) dot(x, 15, x < 12 ? "h" : "k");
    }

    return canvas;
  };
})();
return wafflemaker_8bit;
},
function(){
const garmentsteamer_8bit = (() => {
  // 衣類スチーマー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#92a6c6", c: "#d2e0f4", i: "#f4f9ff", w: "#ffffff",
    B: "#1c66b0", b: "#3aa6ec", l: "#7ed6ff", q: "#c2eeff",
    d: "#586882", m: "#a4b8d2", g: "#b8cbe2", r: "#f85656"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ts = (t + 14) % N;
    const press = ts < 24;
    const puff = ts >= 2 && ts < 40 ? (ts - 2) / 38 : -1;

    // 1. 白い後ろのカーブ持ち手
    const handle = [
      [14, 9, "i"], [15, 9, "c"], [16, 9, "s"],
      [15, 10, "i"], [16, 10, "c"], [17, 10, "s"],
      [15, 11, "i"], [16, 11, "c"], [17, 11, "s"],
      [16, 12, "i"], [17, 12, "c"], [18, 12, "s"],
      [16, 13, "i"], [17, 13, "c"], [18, 13, "s"],
      [16, 14, "i"], [17, 14, "c"], [18, 14, "s"],
      [16, 15, "i"], [17, 15, "c"], [18, 15, "s"],
      [16, 16, "i"], [17, 16, "c"], [18, 16, "s"]
    ];
    for (const [x, y, k] of handle) dot(x, y, k);
    // 台座
    for (let x = 11; x <= 18; x++) {
      dot(x, 17, x < 14 ? "i" : "c");
      dot(x, 18, "s");
    }

    // 2. 手元のボタン（押されると赤に）
    const bx = press ? 15 : 14;
    dot(bx, 11, press ? "r" : "b");
    dot(bx, 12, press ? "r" : "B");

    // 3. 透明な青い水タンク
    for (let y = 13; y <= 17; y++) {
      for (let x = 11; x <= 16; x++) {
        let k = y === 13 ? "q" : (y === 14 ? "l" : (y === 17 || x === 16 ? "B" : "b"));
        if (x === 12 && y < 17) k = "w";
        dot(x, y, k);
      }
    }

    // 4. 白い上部ヘッドと銀の吹き出し口
    for (let y = 5; y <= 9; y++) {
      for (let x = 10; x <= 16; x++) {
        if (y === 9 && x > 14) continue;
        let k = y === 5 ? "w" : (y === 6 ? "i" : (y === 9 || x === 16 ? "s" : "c"));
        dot(x, y, k);
      }
    }
    dot(15, 6, puff >= 0 ? "r" : "d"); // 表示ランプ
    // 左向きの銀ノズル
    for (let y = 4; y <= 10; y++) {
      dot(9, y, y % 2 === 0 ? "d" : "w");
      dot(10, y, "m");
    }

    // 5. 吹き出す白い蒸気
    if (puff >= 0) {
      for (let i = 0; i < 3; i++) {
        const u = Math.min(1, Math.max(0, puff * 1.3 - i * 0.18));
        if (u <= 0 || u >= 1) continue;
        const px = Math.round(7 - u * 4.5);
        const py = Math.round(7 + Math.sin(u * 5 + i * 2) * 1.6);
        dot(px, py, "w");
        if (u < 0.72) {
          dot(px, py + 1, "g");
          dot(px + 1, py, "i");
        }
      }
    }

    return canvas;
  };
})();
return garmentsteamer_8bit;
},
function(){
const curlingiron_8bit = (() => {
  // ヘアアイロン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#922a56", m: "#d6568a", l: "#fa92be", p: "#ffd2e8",
    k: "#262430", h: "#4c485c", s: "#aebed6",
    R: "#a41622", r: "#fc3a3e", w: "#ffcec0"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function arm(px, py, ang, isUpper) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= 15.5; i += 0.5) {
      const u = i / 15.5;
      for (let s = -1.1; s <= 1.1; s += 0.5) {
        const x = Math.round(px + ca * i + nx * s);
        const y = Math.round(py + sa * i + ny * s);
        const inner = isUpper ? s > 0.35 : s < -0.35;
        let k = "m";
        if (inner && u > 0.34 && u < 0.92) k = (u > 0.55 && u < 0.68) ? "h" : "k";
        else if (s < -0.4) k = (u > 0.15 && u < 0.78) ? "p" : "l";
        else if (s > 0.4) k = "d";
        dot(Math.max(2, Math.min(19, x)), Math.max(2, Math.min(19, y)), k);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const clamp = Math.pow(Math.max(0, Math.sin(ph)), 2.2);
    const spread = (1 - clamp) * 0.28 + 0.08;
    const base = -2.35;
    const px = 17, py = 17;

    arm(px, py, base - spread, false);
    arm(px, py, base + spread, true);

    // 蝶番と銀リベット
    dot(px - 1, py, "l"); dot(px, py, "s"); dot(px + 1, py, "d");
    dot(px, py - 1, "l"); dot(px, py + 1, "d");
    dot(px + 1, py + 1, "d");

    // 赤い電源ランプ
    const ua = base + spread;
    const lx = Math.round(px + Math.cos(ua) * 4.5);
    const ly = Math.round(py + Math.sin(ua) * 4.5);
    dot(lx, ly, clamp > 0.35 ? "w" : "R");
    if (clamp > 0.35) dot(lx + 1, ly, "r");

    // パチンと閉じた瞬間のきらめき
    if (clamp > 0.78) {
      dot(5, 4, "w");
      dot(4, 5, "r");
      dot(6, 3, "r");
    }

    return canvas;
  };
})();
return curlingiron_8bit;
},
function(){
const smartspeaker_8bit = (() => {
  // スマートスピーカー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#4c546a", m: "#747e96", l: "#a2acc2", p: "#ced6e6",
    k: "#222634", t: "#363c50", h: "#525a72",
    B: "#145cb0", b: "#2aa8fa", c: "#88e0ff", w: "#eafcff"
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
    const pulse = t < 32 ? Math.sin((t / 32) * Math.PI) : 0;
    const cx = 10.5, rx = 7.4, ry = 3.2;

    // 1. 灰色の布張り筒型ボディ（y=5..19）
    for (let y = 5; y <= 19; y++) {
      for (let x = 3; x <= 18; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;
        const curve = Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
        if (y > 16.4 + curve) continue;
        let k = "m";
        if (nx > 0.42 || y > 15.2 + curve) k = "d";
        else if (nx < -0.2) k = "l";
        if (nx < -0.5 && nx > -0.78) k = "p";
        // 布のメッシュ点
        if ((x + y) % 2 === 0 && x % 2 === 0) k = k === "l" ? "m" : (k === "m" ? "d" : k);
        // 上縁への青い光の照り返し
        if (y <= 7 + Math.round(curve * 0.4) && pulse > 0.35) k = nx < 0.2 ? "b" : "B";
        // 下部の黒いゴム縁
        if (y >= 15.6 + curve) k = "k";
        dot(x, y, k);
      }
    }

    // 2. 上面の黒い円盤と青いリングライト
    const topY = 5.5;
    for (let y = 2; y <= 9; y++) {
      for (let x = 3; x <= 18; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topY) / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        if (d >= 0.68) {
          const ang = Math.atan2(ny, nx);
          const diff = Math.cos(ang - ph);
          let k = "B";
          if (pulse > 0.65 && diff > -0.2) k = "w";
          else if (diff > 0.52) k = "w";
          else if (diff > 0.1) k = "c";
          else if (diff > -0.35 || pulse > 0.45) k = "b";
          dot(x, y, k);
        } else {
          let k = (nx < -0.2 && ny < -0.2) ? "t" : "k";
          if (d < 0.22) k = "h";
          dot(x, y, k);
        }
      }
    }

    return canvas;
  };
})();
return smartspeaker_8bit;
}
]);
