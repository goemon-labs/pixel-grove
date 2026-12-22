window.pixelBatch("3591-8bit",[
function(){
const viking_longship_8bit = (() => {
  // 竜頭のバイキング船 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#44281a", b: "#6e4226", c: "#986238",
    r: "#b02024", s: "#e83a34", e: "#e2e0d6", w: "#fcf8ec",
    g: "#ba8824", y: "#f8ce4a", o: "#8a643e", u: "#2e5692"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.65);
    const puff = Math.sin(ph * 2) > 0.15 ? 1 : 0;
    const oarDx = Math.round(Math.sin(ph * 2) * 1.1);

    // 高いマストと赤白縦縞の膨らむ四角帆
    for (let y = 3; y <= 13; y++) dot(10, y + bob, "c");
    dot(10, 2 + bob, "s");
    dot(9, 2 + bob, "r");
    for (let x = 5; x <= 15; x++) dot(x, 4 + bob, "b");
    for (let y = 5; y <= 11; y++) {
      const curve = (y >= 6 && y <= 10) ? puff : 0;
      for (let x = 5; x <= 15 + curve; x++) {
        const stripe = ((x - 5) % 4 < 2) ? (y === 11 ? "r" : "s") : (y === 11 ? "e" : "w");
        dot(x, y + bob, stripe);
      }
    }

    // 濃い茶色の木造船体と右向きの竜頭
    for (let x = 3; x <= 17; x++) {
      dot(x, 12 + bob, "c");
      dot(x, 13 + bob, "b");
    }
    for (let x = 4; x <= 16; x++) dot(x, 14 + bob, "b");
    for (let x = 5; x <= 15; x++) dot(x, 15 + bob, "a");
    // 後ろ尾と竜頭
    dot(2, 11 + bob, "c"); dot(2, 10 + bob, "b"); dot(3, 11 + bob, "b");
    dot(18, 11 + bob, "c"); dot(18, 10 + bob, "y"); dot(19, 9 + bob, "y");
    dot(19, 10 + bob, "g"); dot(20, 9 + bob, "g");

    // 側面に並ぶ丸盾（金・青交互）
    const shields = [6, 8, 10, 12, 14];
    for (let i = 0; i < shields.length; i++) {
      dot(shields[i], 13 + bob, i % 2 === 0 ? "y" : "u");
    }

    // 揃って漕ぐオール
    for (let i = 0; i < 4; i++) {
      const ox = 6 + i * 3;
      dot(ox + oarDx, 16 + bob, "o");
      dot(ox + oarDx, 17 + bob, "a");
    }

    return canvas;
  };
})();
return viking_longship_8bit;
},
function(){
const tropical_longtail_boat_8bit = (() => {
  // 南国のロングテール船 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#52301c", b: "#82522c", c: "#b07642", d: "#e0ae70",
    r: "#ea3a48", y: "#f8c634", q: "#22a8e0",
    m: "#8692a6", n: "#d8e2f0",
    g: "#348a76", w: "#f4e8ce"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.0);
    const wave = Math.sin(ph * 3) > 0 ? 0 : 1;

    // 後端の長い銀の推進軸
    for (let i = 0; i < 6; i++) {
      dot(7 - i, 12 + Math.floor(i * 0.7) + bob, i % 2 === 0 ? "n" : "m");
    }
    dot(7, 11 + bob, "m");
    dot(6, 11 + bob, "m");

    // 細長い木舟と反り上がった船首
    for (let x = 6; x <= 16; x++) {
      dot(x, 12 + bob, "d");
      dot(x, 13 + bob, "c");
      dot(x, 14 + bob, "b");
    }
    for (let x = 7; x <= 15; x++) dot(x, 15 + bob, "a");
    dot(17, 11 + bob, "c"); dot(17, 12 + bob, "b");
    dot(18, 9 + bob, "d"); dot(18, 10 + bob, "c"); dot(18, 11 + bob, "b");
    dot(19, 7 + bob, "d"); dot(19, 8 + bob, "c"); dot(19, 9 + bob, "b");

    // 日よけキャノピー
    for (let x = 9; x <= 14; x++) {
      dot(x, 9 + bob, "g");
      dot(x, 10 + bob, "w");
    }
    dot(9, 11 + bob, "b");
    dot(14, 11 + bob, "b");

    // 船首の鮮やかな布リボンが風になびく
    dot(18, 7 + bob, "r");
    dot(17, 6 + wave + bob, "r");
    dot(16, 6 + wave + bob, "y");
    dot(17, 8 + wave + bob, "q");
    dot(16, 7 + (1 - wave) + bob, "y");

    return canvas;
  };
})();
return tropical_longtail_boat_8bit;
},
function(){
const scenic_glass_train_8bit = (() => {
  // 展望パノラマ列車 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#881a22", b: "#ce2e30", c: "#f4685c",
    s: "#cad6e4", w: "#f8faff",
    d: "#245694", m: "#4ca0e0", l: "#98e0fc", h: "#ffffff",
    k: "#2a2e3a", r: "#768094", y: "#fff08e"
  };

  const train = [
    "...llllllmmmlmmm...",
    "..llmdllmdllmdlmld.",
    "..mmdmmdmmdmmdmmdd.",
    "..wwwwwwwwwwwwwwws.",
    "..cccccccccccccccb.",
    "..bbbbbbbbbbbbbbby.",
    "..aaaaaaaaaaaaaaaa.",
    "...rkr........rkr.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    // 斜めの白い光沢が後ろへ流れて進む
    const sheenX = 19 - Math.floor((t / N) * 20);
    const spin = Math.floor(t / 4) % 2;

    for (let j = 0; j < train.length; j++) {
      const row = train[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const gx = 1 + i;
        const onGlass = j <= 2 && (ch === "l" || ch === "m" || ch === "d");
        const hit = onGlass && Math.abs((gx + j * 0.8) - sheenX) < 0.95;
        dot(gx, 7 + j, hit ? "h" : ch);
      }
    }

    // 滑らかに回る台車車輪
    const wheels = [5, 16];
    for (let i = 0; i < wheels.length; i++) {
      const cx = wheels[i];
      dot(cx - 1, 15, "k");
      dot(cx, 15, spin ? "r" : "k");
      dot(cx + 1, 15, "k");
      dot(cx, 14, spin ? "k" : "r");
    }

    return canvas;
  };
})();
return scenic_glass_train_8bit;
},
function(){
const polar_expedition_sled_8bit = (() => {
  // 極地探検そり 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#623e22", b: "#9a6636", c: "#ce985c",
    r: "#921a22", s: "#d63030", q: "#fc7662",
    k: "#2a2e3e", m: "#a4b6ce", w: "#e8f0fa", y: "#f8c634"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.08;
    const wave = Math.sin(ph * 3) > 0 ? 0 : 1;

    function pset(x, y, ink) {
      const rx = Math.round(x);
      const ry = Math.round(y + (x - 10) * tilt);
      dot(rx, ry, ink);
    }

    // 後ろハンドルと小旗
    for (let y = 5; y <= 14; y++) pset(4, y, y < 8 ? "c" : "b");
    pset(3, 8, "b");
    pset(2, 8, "a");
    // はためく赤黄の小旗
    pset(5, 5, "s");
    pset(6, 5 + wave, "s");
    pset(7, 5 + wave, "y");
    pset(8, 6 - wave, "r");

    // 縛り付けられた赤い防水荷物袋
    for (let x = 6; x <= 14; x++) {
      pset(x, 9, x === 8 || x === 12 ? "k" : "q");
      pset(x, 10, x === 8 || x === 12 ? "k" : "s");
      pset(x, 11, x === 8 || x === 12 ? "k" : "s");
      pset(x, 12, x === 8 || x === 12 ? "k" : "r");
    }
    pset(15, 10, "s"); pset(15, 11, "r");

    // 木組みフレームと鋼の滑走ランナー
    for (let x = 5; x <= 16; x++) pset(x, 13, "c");
    pset(6, 14, "a"); pset(10, 14, "a"); pset(14, 14, "a");
    for (let x = 4; x <= 17; x++) pset(x, 15, x % 3 === 0 ? "w" : "m");
    pset(18, 14, "w");
    pset(19, 13, "m");
    pset(18, 12, "m");

    return canvas;
  };
})();
return polar_expedition_sled_8bit;
},
function(){
const tandem_bicycle_8bit = (() => {
  // 二人乗りタンデム自転車 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#20222a", t: "#525866", s: "#bac8da", w: "#f4faff",
    a: "#308622", b: "#62ca34", c: "#b0f266",
    d: "#583420", e: "#8e5834"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, ph) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 >= 7 && d2 <= 10) dot(cx + dx, cy + dy, "k");
      }
    }
    // 回転スポーク
    const c = Math.round(Math.cos(ph) * 2);
    const s = Math.round(Math.sin(ph) * 2);
    dot(cx + c, cy + s, "s");
    dot(cx - c, cy - s, "s");
    dot(cx - s, cy + c, "t");
    dot(cx + s, cy - c, "t");
    dot(cx, cy, "w");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // 前後の車輪
    wheel(5, 13, ph);
    wheel(16, 13, ph);

    // 明るい黄緑色の長いダブルフレーム
    for (let x = 5; x <= 12; x++) dot(x, 13, "s");
    for (let x = 7; x <= 14; x++) dot(x, 9, "c");
    for (let x = 8; x <= 13; x++) dot(x, 12, "b");
    // 後ろ三角・シートチューブ・前フォーク
    dot(6, 11, "b"); dot(7, 10, "b");
    dot(8, 13, "a"); dot(8, 12, "b"); dot(8, 11, "b"); dot(8, 10, "b"); dot(8, 9, "a");
    dot(9, 10, "a"); dot(10, 11, "b"); dot(11, 12, "b");
    dot(13, 13, "a"); dot(13, 12, "b"); dot(13, 11, "b"); dot(13, 10, "b"); dot(13, 9, "a");
    dot(14, 11, "b"); dot(15, 10, "b"); dot(15, 11, "b"); dot(15, 12, "c"); dot(16, 13, "b");
    // 前ハンドル・後ろハンドル
    dot(14, 8, "s"); dot(15, 7, "t"); dot(16, 7, "k");
    dot(10, 8, "s"); dot(9, 7, "t"); dot(10, 7, "k");

    // 前後の茶革サドル
    dot(6, 8, "d"); dot(7, 8, "e"); dot(8, 8, "d");
    dot(11, 8, "d"); dot(12, 8, "e"); dot(13, 8, "d");

    // 連動して回る二つのペダル
    const px = Math.round(Math.cos(ph * 2));
    const py = Math.round(Math.sin(ph * 2));
    dot(8 + px, 13 + py, "t");
    dot(13 + px, 13 + py, "t");

    return canvas;
  };
})();
return tandem_bicycle_8bit;
},
function(){
const touring_moto_bags_8bit = (() => {
  // 旅人のツアラーバイク 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#142e6c", b: "#2456b2", c: "#62a0ee",
    m: "#8a94a8", n: "#c2ccdc", p: "#eef4fc",
    k: "#1c1e26", t: "#444a58",
    v: "#a4e0fc", w: "#ffffff", y: "#ffe472", r: "#e23634"
  };

  const bike = [
    "............vvw...",
    "...........vvw....",
    "..rppnn...ccbb....",
    "..pmmmntttbbbbcy..",
    "..pnnnntttbbbbb...",
    "...aammtabbbcca...",
    "...mm.n...aa.n...."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, spin) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        dot(cx + dx, cy + dy, Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? "t" : "k");
      }
    }
    dot(cx, cy, "p");
    dot(cx + (spin % 2 === 0 ? 1 : 0), cy + (spin % 2 === 0 ? 0 : -1), "n");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const vib = Math.sin(ph * 6) > 0.35 ? -1 : 0;
    const spin = Math.floor(t / 3) % 4;
    const beam = Math.sin(ph * 4) > 0;

    // 回転する前後タイヤ
    wheel(6, 15, spin);
    wheel(16, 15, spin);

    // 深い青の車体・銀色パニア・高い透明風防
    for (let j = 0; j < bike.length; j++) {
      const row = bike[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j + vib, row[i]);
    }

    // 前照灯の点滅
    dot(18, 11 + vib, beam ? "w" : "y");
    if (beam) dot(19, 11 + vib, "y");

    return canvas;
  };
})();
return touring_moto_bags_8bit;
},
function(){
const desert_dune_buggy_8bit = (() => {
  // 砂漠のデューンバギー 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#881a20", b: "#d6302e", c: "#fc7462",
    k: "#1a1c24", t: "#424856", m: "#b0bace", w: "#eef2fa",
    s: "#343642", y: "#ffe066"
  };

  const buggy = [
    "....ccccccc......",
    "...cb.....bc.....",
    "...cb.s...bcc....",
    "...b..ss..bbbcy..",
    "..bbbssssbbbbbb..",
    "..aaaaaaaaaaaaa.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, r, spin) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) === r && Math.abs(dy) === r) continue;
        const inner = Math.abs(dx) < r && Math.abs(dy) < r;
        dot(cx + dx, cy + dy, inner ? (dx === 0 && dy === 0 ? "w" : "t") : "k");
      }
    }
    dot(cx + (spin % 2 === 0 ? 1 : 0), cy + (spin % 2 === 0 ? 0 : 1), "m");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) > 0.3 ? -1 : 0;
    const flex = Math.round(Math.sin(ph * 2) * 1.4);
    const spin = Math.floor(t / 2) % 4;

    // 後ろの長い旗棒と赤いペナント（しなって揺れる）
    for (let j = 0; j < 7; j++) {
      const k = j / 6;
      const fx = Math.round(5 - k * k * (2 - flex * 0.7));
      dot(fx, 11 + bounce - j, "m");
    }
    const tx = Math.round(5 - (2 - flex * 0.7));
    dot(tx, 4 + bounce, "b");
    dot(tx - 1, 4 + bounce, "c");
    dot(tx - 1, 5 + bounce, "a");

    for (let j = 0; j < buggy.length; j++) {
      const row = buggy[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 9 + j + bounce, row[i]);
    }

    // 大きな後輪ブロックタイヤと前輪
    wheel(7, 15, 3, spin);
    wheel(16, 16, 2, spin);

    return canvas;
  };
})();
return desert_dune_buggy_8bit;
},
function(){
const wooden_galleon_ship_8bit = (() => {
  // 大航海ガレオン船 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#44281a", b: "#724426", c: "#a06638",
    g: "#ba8620", y: "#f8ce44", z: "#fff6a6",
    d: "#d4c6a6", e: "#f4eace", w: "#fffcee",
    r: "#ba282a", k: "#201c26"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.65);
    const puff = Math.sin(ph * 2) > 0.1 ? 1 : 0;

    // 三本マストと膨らむ生成りの四角帆
    const masts = [
      [6, 5, 11, 2],
      [11, 3, 12, 2],
      [16, 6, 12, 1]
    ];
    for (let i = 0; i < masts.length; i++) {
      const [mx, top, bot, hw] = masts[i];
      for (let y = top; y <= bot; y++) dot(mx, y + bob, "b");
      dot(mx - 1, top + bob, "r");
      dot(mx - 2, top + bob, "r");
      for (let y = top + 2; y <= bot - 1; y++) {
        const extra = (y === top + 3 || y === top + 4) ? puff : 0;
        for (let x = mx - hw; x <= mx + hw + extra; x++) {
          dot(x, y + bob, x === mx + hw + extra ? "w" : y === bot - 1 ? "d" : "e");
        }
      }
    }

    // 高い船尾楼と金飾りの大型木造船体
    for (let x = 3; x <= 7; x++) {
      dot(x, 11 + bob, "y");
      dot(x, 12 + bob, "c");
    }
    dot(3, 10 + bob, "z");
    for (let x = 3; x <= 17; x++) {
      dot(x, 13 + bob, x % 3 === 0 ? "y" : "c");
      dot(x, 14 + bob, x % 3 === 1 && x >= 6 && x <= 15 ? "k" : "b");
    }
    for (let x = 4; x <= 16; x++) dot(x, 15 + bob, "b");
    for (let x = 5; x <= 15; x++) dot(x, 16 + bob, "a");
    // 船首バウスプリット
    dot(18, 12 + bob, "c");
    dot(19, 11 + bob, "y");

    return canvas;
  };
})();
return wooden_galleon_ship_8bit;
},
function(){
const canal_narrowboat_8bit = (() => {
  // 運河のナローボート 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#14442e", b: "#246c44", c: "#48985c",
    r: "#921a22", s: "#d63430", q: "#fc7662",
    y: "#f4c640", u: "#3676ae", v: "#a4e0fa",
    p: "#7e442a", f: "#ee5c86", k: "#303440", w: "#f4f8ff"
  };

  const boat = [
    "...k......f.f...",
    "...k......p.p...",
    "..qqssssssssssq.",
    "..cbbyvbyvbyvbb.",
    "..cbbyubyuubybb.",
    "..ssssssssssssrr",
    ".kkkkkkkbbkkkkka",
    "..kkkkkkkkkkkkk."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const u = t / N;
    const ph = u * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.7);

    // 細い煙突からぽわっと昇る白い丸煙
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1;
      const sx = Math.round(6 + Math.sin(p * Math.PI * 2 + i) * 1.1);
      const sy = Math.round(8 - p * 6 + bob);
      dot(sx, sy, "w");
      if (p > 0.2 && p < 0.8) {
        dot(sx + 1, sy, "w");
        dot(sx, sy + 1, "w");
      }
    }

    for (let j = 0; j < boat.length; j++) {
      const row = boat[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 9 + j + bob, row[i]);
    }

    return canvas;
  };
})();
return canal_narrowboat_8bit;
},
function(){
const bush_tundra_plane_8bit = (() => {
  // 極地ブッシュプレーン 12fps・48コマ（右向き）
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#c28814", b: "#f4c62a", c: "#ffec7e",
    r: "#b02424", s: "#e84236",
    k: "#1c1e26", t: "#4c5262", m: "#b2bed0", w: "#eaf2fa",
    u: "#3476ae", v: "#8ed6f6"
  };

  const plane = [
    ".ss...cccccccc..",
    ".bb..ccbbbbbbb..",
    ".bb...bbbuvbbb..",
    ".bbccbbbbuvubbc.",
    ".ssssssssssssss.",
    "..aaabbbbbbbaba.",
    "......m..m.m....",
    ".....kk.tmtkk...",
    "....ktmk...kmtk."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.round(Math.sin(ph * 2) * 1.1);
    const spin = t % 2;

    for (let j = 0; j < plane.length; j++) {
      const row = plane[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j + hover, row[i]);
    }
    // 尾翼水平板と胴体腹の荷物ポッド
    dot(1, 9 + hover, "c");
    dot(8, 12 + hover, "m");
    dot(9, 12 + hover, "t");
    dot(10, 12 + hover, "m");

    // 前で高速回転するプロペラ
    dot(17, 9 + hover, "m");
    dot(18, 9 + hover, "s");
    if (spin === 0) {
      dot(18, 6 + hover, "w");
      dot(18, 7 + hover, "m");
      dot(18, 8 + hover, "w");
      dot(18, 10 + hover, "w");
      dot(18, 11 + hover, "m");
      dot(18, 12 + hover, "w");
    } else {
      dot(18, 7 + hover, "w");
      dot(18, 8 + hover, "m");
      dot(18, 10 + hover, "m");
      dot(18, 11 + hover, "w");
    }

    return canvas;
  };
})();
return bush_tundra_plane_8bit;
}
]);
