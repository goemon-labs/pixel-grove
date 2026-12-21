window.pixelBatch("2171-8bit",[
function(){
const beluga_8bit = (() => {
  // シロイルカ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#6e92b8", s: "#9ebcd9", l: "#cde0f2", w: "#ffffff",
    e: "#22283d", p: "#f4c4ce"
  };

  // 丸い額・短い口元・背びれのない白いシロイルカの体（右向き）
  const body = [
    ".........wwwww..",
    ".......wwwwwwww.",
    ".....lwwwwwwwww.",
    "...llwwwwwwwwwww",
    "..llwwwwwwwwpwww",
    ".ssllwwwwwwwllls",
    ".dsssslwllwwdddd",
    "...ddddssllss...",
    "......ddssdd...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const beat = Math.round(Math.sin(phase) * 2);
    const bob = Math.sin(phase + 0.4) > 0.5 ? -1 : 0;
    const blink = t >= 34 && t <= 37;
    const smile = Math.sin(phase - 0.3) > 0.2;

    // 尾びれが上下に動く
    const ty = 12 + bob + beat;
    dot(2, ty - 2, "w"); dot(3, ty - 1, "l"); dot(4, ty - 1, "l");
    dot(2, ty + 2, "d"); dot(3, ty + 1, "s"); dot(4, ty + 1, "s");
    dot(3, ty, "l");     dot(4, ty, "l");
    dot(5, 12 + bob + Math.round(beat * 0.5), "l");
    dot(5, 13 + bob + Math.round(beat * 0.5), "s");

    // 胴体と丸い額
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 6 + j + bob, row[i]);
    }
    // 短い口元（右へ小さく突き出す）
    dot(20, 10 + bob, "w");
    dot(20, 11 + bob, "s");
    dot(19, 10 + bob, "w");
    dot(19, 11 + bob, "s");
    // 胸びれ（軽く前後）
    const fx = 11 + (beat > 0 ? 0 : 1);
    dot(fx, 14 + bob, "s"); dot(fx + 1, 14 + bob, "l");
    dot(fx - 1, 15 + bob, "d"); dot(fx, 15 + bob, "s");

    // 瞬きと口元の微笑み
    dot(17, 9 + bob, blink ? "s" : "e");
    dot(18, 11 + bob, "e");
    dot(19, 11 + bob, smile ? "e" : "s");
    return canvas;
  };
})();
return beluga_8bit;
},
function(){
const aardvark_8bit = (() => {
  // ツチブタ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#483630", b: "#6c5248", m: "#967464", l: "#c6a48e",
    p: "#ce8a82", q: "#f0b8ae", c: "#ded4c2", e: "#221818"
  };

  // 丸い背中・太い尾・四足のツチブタ（右向き）
  const body = [
    ".....llllm......",
    "...llmmmmmmb....",
    "..lmmmmmmmmmb...",
    ".lmmmmmmmmmmb...",
    "lmmbbmmmbbbbd...",
    "mmb.dmb.dmb.....",
    "d...dmb..dmb....",
    "....bmb..bmb....",
    "....d.c..d.c...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sniff = pulse(t, 6, 16, 26, 38) > 0.45 ? 1 : 0;
    const twitch = pulse(t, 18, 22, 24, 29) > 0.45 ? 1 : 0;
    const tailWag = Math.sin(t * Math.PI / 24) > 0.5 ? 1 : 0;

    // 太い尾
    dot(4, 13, "m"); dot(3, 14, "m"); dot(3, 15, "b");
    dot(2, 15 + tailWag, "b"); dot(2, 16 + tailWag, "d");

    // 胴体と四足
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 9 + j, row[i]);
    }

    // 奥の長い耳
    dot(12, 7, "b"); dot(11, 6, "b"); dot(11, 5, "p"); dot(10, 4, "d");

    // 頭と長い筒状の鼻（地面側へ少し動く）
    const hx = 14, hy = 8 + sniff;
    dot(hx, hy, "l"); dot(hx + 1, hy, "l"); dot(hx + 2, hy, "m");
    dot(hx, hy + 1, "m"); dot(hx + 1, hy + 1, "e"); dot(hx + 2, hy + 1, "m");
    dot(hx, hy + 2, "b"); dot(hx + 1, hy + 2, "b");
    // 筒状の鼻
    dot(hx + 2, hy + 2, "l"); dot(hx + 3, hy + 2, "l");
    dot(hx + 3, hy + 2 + sniff, "m");
    dot(hx + 4, hy + 2 + sniff, "q"); dot(hx + 5, hy + 2 + sniff, "p");
    dot(hx + 4, hy + 3 + sniff, "p"); dot(hx + 5, hy + 3 + sniff, "d");

    // 手前の大きな耳（ぴくりと立つ）
    const ex = 14 + twitch;
    dot(14, hy - 1, "m"); dot(14, hy - 2, "q");
    dot(ex - 1, hy - 3, "m"); dot(ex - 1, hy - 4, "q");
    dot(ex, hy - 3, "p"); dot(ex, hy - 4, "m");
    dot(ex - 1, hy - 5, "l");
    return canvas;
  };
})();
return aardvark_8bit;
},
function(){
const palmcivet_8bit = (() => {
  // ハクビシン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#26202c", c: "#4a4052", d: "#58483e", m: "#92806c",
    l: "#c4b29a", w: "#ffffff", p: "#c27278"
  };

  // 灰茶の細い胴体と黒い足（右向き）
  const body = [
    "...llmmmmll.",
    "..lmmmmmmmml",
    "..mmmmmmmmmd",
    "..dmmdddmmd.",
    "..md.....md.",
    "..kd.....kd.",
    "..kk.....kk."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const sway = Math.round(Math.sin(phase));
    const blink = t >= 30 && t <= 33;
    const bob = Math.sin(phase) > 0.55 ? 1 : 0;

    // 長い黒い尾をしならせる
    dot(7, 11, "k"); dot(6, 10, "c"); dot(5, 9, "k");
    dot(4, 8, "c");  dot(3 + (sway > 0 ? 1 : 0), 7, "k");
    dot(2 + sway, 6, "c"); dot(2 + sway, 5, "k");
    dot(3 + sway, 4, "c");

    // 胴体と足
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(5 + i, 11 + j, row[i]);
    }

    // 黒い顔の中央に白い縦線（ハクビシン）
    const hx = 14, hy = 7 + bob;
    // 丸い耳（白縁）
    dot(hx, hy - 1, "w"); dot(hx + 1, hy - 1, "k");
    dot(hx + 3, hy - 1, "w");
    // 顔マスク
    dot(hx, hy, "k");     dot(hx + 1, hy, "w"); dot(hx + 2, hy, "k"); dot(hx + 3, hy, "c");
    dot(hx, hy + 1, "k"); dot(hx + 1, hy + 1, "c"); dot(hx + 2, hy + 1, "w"); dot(hx + 3, hy + 1, "k");
    dot(hx, hy + 2, "w"); dot(hx + 1, hy + 2, "w"); dot(hx + 2, hy + 2, "k"); dot(hx + 3, hy + 2, "w"); dot(hx + 4, hy + 2, "k");
    dot(hx + 1, hy + 3, "k"); dot(hx + 2, hy + 3, "k"); dot(hx + 3, hy + 3, "k"); dot(hx + 4, hy + 3, "w"); dot(hx + 5, hy + 3, "p");
    // 目の輝き（瞬き）
    if (!blink) dot(hx + 3, hy + 1, "w");
    return canvas;
  };
})();
return palmcivet_8bit;
},
function(){
const magpie_8bit = (() => {
  // カササギ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#1b2236", b: "#384c78", s: "#b0bfd6", w: "#fffef8",
    d: "#1a505e", t: "#289690", c: "#62d6c2"
  };

  // 黒い頭・白い腹・白い肩から青緑の翼（右向き）
  const body = [
    "...wwkkk..",
    "..wwtcckk.",
    ".dttckkwk.",
    ".dkkwwwww.",
    "..kkwwwss.",
    "...sswws..",
    "....k.k...",
    "....k.k...",
    "...kk.kk.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const tailShift = Math.round(Math.sin(phase) * 1.4);
    const headTilt = pulse(t, 12, 20, 28, 36) > 0.45 ? 1 : 0;

    // 長い段のある青緑の尾（上下に揺れる）
    for (let k = 0; k < 7; k++) {
      const tx = 8 - k;
      const ty = 12 + Math.round((k / 6) * (3 + tailShift));
      dot(tx, ty, k === 6 ? "k" : k > 2 ? "c" : "t");
      if (k < 5) dot(tx, ty + 1, "d");
    }

    // 胴体と二本の脚
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(7 + i, 9 + j, row[i]);
    }

    // 黒い頭とくちばし（少し首をかしげる）
    const hx = 13 + headTilt, hy = 5 - headTilt;
    dot(hx, hy, "b");     dot(hx + 1, hy, "k");     dot(hx + 2, hy, "k");
    dot(hx - 1, hy + 1, "b"); dot(hx, hy + 1, "k"); dot(hx + 1, hy + 1, "w"); dot(hx + 2, hy + 1, "k");
    dot(hx - 1, hy + 2, "k"); dot(hx, hy + 2, "k"); dot(hx + 1, hy + 2, "k"); dot(hx + 2, hy + 2, "b");
    dot(hx, hy + 3, "k"); dot(hx + 1, hy + 3, "k");
    // まっすぐなくちばし
    dot(hx + 3, hy + 1, "b"); dot(hx + 4, hy + 1, "k"); dot(hx + 5, hy + 1 - headTilt, "k");
    return canvas;
  };
})();
return magpie_8bit;
},
function(){
const canary_8bit = (() => {
  // カナリア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#a46c16", o: "#d69c1c", y: "#f4c62c", l: "#ffe85c",
    w: "#fff8ac", p: "#d69870", r: "#923636", e: "#281a14"
  };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const chirp1 = pulse(t, 6, 10, 12, 17);
    const chirp2 = pulse(t, 22, 26, 29, 35);
    const chirp = Math.max(chirp1, chirp2);
    const open = chirp > 0.35;
    const puff = chirp > 0.45 ? 1 : 0;

    // 細い尾（左下へ）
    dot(6, 12, "y"); dot(5, 13, "y"); dot(4, 14 + puff, "o");
    dot(3, 15 + puff, "d"); dot(2, 16 + puff, "d");
    dot(5, 12, "o"); dot(4, 13, "o"); dot(3, 14 + puff, "o");

    // 繊細な脚
    dot(10, 15, "p"); dot(10, 16, "p"); dot(9, 17, "p"); dot(11, 17, "p");
    dot(12, 15, "p"); dot(12, 16, "p"); dot(13, 17, "p");

    // ふっくら丸い黄色い体（頭と自然につながる）
    const body = [
      "...llyyy..",
      "..lyyyyww.",
      ".lyoooyyww",
      "dyooooyyww",
      "ddooooyyww",
      ".ddooyyyw.",
      "..ddoddd.."
    ];
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(6 + i, 9 + j, row[i]);
    }
    if (puff) {
      dot(16, 11, "w"); dot(16, 12, "w"); dot(16, 13, "y");
    }

    // 頭
    const hx = 11, hy = 4 - puff;
    dot(hx, hy, "l");     dot(hx + 1, hy, "l");     dot(hx + 2, hy, "y");
    dot(hx - 1, hy + 1, "l"); dot(hx, hy + 1, "y"); dot(hx + 1, hy + 1, "e"); dot(hx + 2, hy + 1, "w");
    dot(hx - 1, hy + 2, "y"); dot(hx, hy + 2, "y"); dot(hx + 1, hy + 2, "y"); dot(hx + 2, hy + 2, "w");
    dot(hx - 1, hy + 3, "o"); dot(hx, hy + 3, "y"); dot(hx + 1, hy + 3, "y"); dot(hx + 2, hy + 3, "w");
    dot(hx - 1, hy + 4, "y"); dot(hx, hy + 4, "y"); dot(hx + 1, hy + 4, "w"); dot(hx + 2, hy + 4, "w");

    // 小さな円すいのくちばし（二度開閉）
    if (open) {
      dot(hx + 3, hy + 1, "p"); dot(hx + 4, hy, "p");
      dot(hx + 3, hy + 2, "r");
      dot(hx + 3, hy + 3, "p"); dot(hx + 4, hy + 3, "p");
    } else {
      dot(hx + 3, hy + 2, "p"); dot(hx + 4, hy + 2, "p");
    }
    return canvas;
  };
})();
return canary_8bit;
},
function(){
const arowana_8bit = (() => {
  // アロワナ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#7a4412", g: "#d99e26", y: "#f8d252", w: "#fff6b8",
    c: "#eedaa8", d: "#8c2418", r: "#d84c28", o: "#fc9852", e: "#241618"
  };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const jaw = pulse(t, 12, 20, 26, 36) > 0.45 ? 1 : 0;
    const sheenX = 6 + Math.floor((t / 48) * 11);

    // 背びれ・臀びれ（胴体とすき間なくつながって波打つ）
    for (let x = 5; x <= 11; x++) {
      const wv = Math.sin(phase * 2 - x * 0.6) > 0.25 ? -1 : 0;
      dot(x, 7 + wv, "o");
      dot(x, 8, x % 2 === 0 ? "r" : "d");
      dot(x, 14, x % 2 === 0 ? "r" : "d");
      dot(x, 15 - wv, "o");
    }

    // 扇状の尾びれ
    const tw = Math.round(Math.sin(phase * 2));
    dot(2, 10 + tw, "o"); dot(2, 11 + tw, "r"); dot(2, 12 + tw, "o");
    dot(3, 9 + tw, "o");  dot(3, 10 + tw, "r"); dot(3, 11 + tw, "d"); dot(3, 12 + tw, "r"); dot(3, 13 + tw, "o");
    dot(4, 10, "r");      dot(4, 11, "g");      dot(4, 12, "r");

    // 大きな金色のうろこが並ぶ細長い胴体
    const body = [
      "..ggyggyggyyy.",
      "gyygyygyygywyg",
      "ggybyybyybgyeo",
      ".gyygyygyygcg.",
      "..ccbccbccgg.."
    ];
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        const px = 4 + i;
        if (px === sheenX && j >= 1 && j <= 2 && ch !== "e" && ch !== "b") ch = "w";
        dot(px, 9 + j, ch);
      }
    }

    // 上向きの下あごと二本のひげ
    dot(17, 10, "y"); dot(18, 10, "g");
    if (jaw) {
      dot(17, 11, "e"); dot(18, 11, "e");
      dot(17, 12, "g"); dot(18, 12, "y"); dot(19, 12, "g");
      dot(20, 11, "o"); dot(20, 13, "o");
    } else {
      dot(17, 11, "g"); dot(18, 11, "y"); dot(19, 11, "g");
      dot(20, 10, "o"); dot(20, 12, "o");
    }
    // 胸びれ
    dot(13, 14, "r"); dot(12, 15, "o"); dot(11, 15, "d");
    return canvas;
  };
})();
return arowana_8bit;
},
function(){
const bettafish_8bit = (() => {
  // ベタ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#122a6c", b: "#1e5cd0", c: "#4ca8ff", v: "#6c34b0",
    m: "#a82a7c", r: "#d42454", p: "#ff6878", w: "#ffffff", e: "#16122a"
  };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const bloom = 0.5 + 0.5 * Math.sin(phase);
    const open = bloom > 0.45 ? 1 : 0;
    const bob = Math.sin(phase + 0.6) > 0.55 ? 1 : 0;

    // 扇のような大きな尾びれ（青→紫→紅）
    const fan = open ? [
      ".pp........",
      "prrm.......",
      "prrmvv.....",
      "prrmmvbb...",
      "prrmmvbbc..",
      "prrmmvbbc..",
      "prrmmvbb...",
      "prrmvv.....",
      "prrm.......",
      ".pp........"
    ] : [
      "..pp.......",
      ".prrmvv....",
      "prrmmvbb...",
      "prrmmvbbc..",
      "prrmmvbbc..",
      "prrmmvbb...",
      ".prrmvv....",
      "..pp......."
    ];
    const fy = open ? 5 + bob : 6 + bob;
    for (let j = 0; j < fan.length; j++) {
      const row = fan[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, fy + j, row[i]);
    }

    // 背びれ（上）と臀びれ（下）
    const sw = Math.sin(phase) > 0 ? 1 : 0;
    dot(10 + sw, 4 + bob, "p"); dot(11, 5 + bob, "r"); dot(12, 5 + bob, "m");
    dot(11, 6 + bob, "v");      dot(12, 6 + bob, "b"); dot(13, 6 + bob, "c");
    dot(10, 14 + bob, "p");     dot(11, 14 + bob, "r"); dot(12, 13 + bob, "m");
    dot(11, 13 + bob, "v");     dot(12, 12 + bob, "b"); dot(13, 12 + bob, "c");

    // 腹の細い飾りびれがたなびく
    dot(14, 13 + bob, "c"); dot(13 - sw, 14 + bob, "m");
    dot(12 - sw, 15 + bob, "r"); dot(11 - sw, 16 + bob, "p");

    // 短い青い体（右向き）
    const body = [
      "..cccbb.",
      ".cbbbbew",
      "nbbbbbbe",
      ".nnbbnn."
    ];
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(11 + i, 8 + j + bob, row[i]);
    }
    dot(16, 10 + bob, "e");
    dot(17, 9 + bob, "w");
    return canvas;
  };
})();
return bettafish_8bit;
},
function(){
const nudibranch_8bit = (() => {
  // ウミウシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#102c76", b: "#2468d4", c: "#5cb6fc", d: "#b87a0e",
    y: "#ffe444", w: "#fffffc", h: "#ba3e12", o: "#ee741e", l: "#ffb83c"
  };

  // 青い体と白い斑点（右向き）
  const body = [
    ".....ccccccc....",
    "...ccbbwbbbwcc..",
    "..cbbbwbbbbbbbc.",
    ".nbbbbbwbwbbwbnn",
    "nbbbbbbbbbbbbnnn"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const sway = Math.round(Math.sin(phase));

    // 背の後部の房状のえら
    dot(5, 9, "o");  dot(4, 8, "l");  dot(6, 8, "o");
    dot(5, 7, "l");  dot(7 - (sway > 0 ? 1 : 0), 7, "l");
    dot(4, 9, "h");  dot(6, 9, "h");

    // 頭の二本の触角（前後に振る）
    dot(15, 9, "h"); dot(16, 8, "o"); dot(16 + sway, 7, "l");
    dot(17, 9, "o"); dot(18, 8, "o"); dot(18 + sway, 7, "l");

    // 本体
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 9 + j, row[i]);
    }

    // 黄色い波打つ裾
    for (let x = 2; x <= 19; x++) {
      const wave = Math.sin((x - 2) * 0.9 - phase) > 0.2 ? 1 : 0;
      dot(x, 14 + wave, "y");
      dot(x, 15 + wave, "d");
    }
    return canvas;
  };
})();
return nudibranch_8bit;
},
function(){
const seacucumber_8bit = (() => {
  // ナマコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#421c18", h: "#743026", m: "#a84836", l: "#dc7658",
    w: "#f8be9e", t: "#c89878", f: "#efd0b6"
  };

  // 赤茶の太い円筒形の体とこぶ（17〜18px幅で余白1px以上確保）
  const extended = [
    "...w...w...w...w..",
    "..lmm.lmm.lmm.lm..",
    ".lmmmmmmmmmmmmmml.",
    "hmmmlmhlmmlmhlmmhd",
    "hmmmlmmmmmmlmmmhdd",
    "dhhhhhhhhhhhhhhhdd",
    ".dddddddddddddddd."
  ];

  const curled = [
    "...w..w..w..w...",
    "..lmmlmmlmmlmm..",
    ".lmmmmmmmmmmmml.",
    "hmmmlmhlmhlmmmhd",
    "hmhmlmmmlmmmlmhd",
    "hmmhhmhhmhhmhhdd",
    ".dddddddddddddd."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const stretch = Math.sin(phase);
    const isCurled = stretch < -0.25;
    const rows = isCurled ? curled : extended;
    const x0 = isCurled ? 3 : 2;
    const y0 = isCurled ? 7 : 8;

    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }

    // 底の小さな管足が順に動く
    const count = 6;
    for (let k = 0; k < count; k++) {
      const fx = x0 + 2 + k * 2 + (isCurled ? 0 : 1);
      const lift = Math.sin(phase * 2 - k * 1.1) > 0.25 ? 0 : 1;
      dot(fx, 14 + lift, lift ? "f" : "t");
    }
    return canvas;
  };
})();
return seacucumber_8bit;
},
function(){
const waterbug_8bit = (() => {
  // タガメ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#362416", h: "#5a3e24", m: "#7e5834", l: "#a87e4e",
    o: "#c89e64", w: "#e0c48e", e: "#1e161a"
  };

  // 上から見た平たい茶の背と重なる羽・小さな頭（右向き）
  const body = [
    "...ooooooo....",
    "..ommmwllmo...",
    ".ommmdmmmlmo..",
    "dommdmmlmdhmeh",
    ".ommmdmmmlmo..",
    "..ommmwllmo...",
    "...ooooooo...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const kick = Math.round(Math.sin(t * Math.PI / 24));
    const snap = pulse(t, 10, 15, 22, 30) > 0.45 ? 1 : 0;

    // 後ろのオール状の水かき脚
    dot(6, 6, "m"); dot(5, 5, "l"); dot(4 - (kick > 0 ? 1 : 0), 4, "o");
    dot(6, 15, "m"); dot(5, 16, "l"); dot(4 - (kick > 0 ? 1 : 0), 17, "o");

    // 中脚
    dot(9, 6, "h"); dot(9, 5, "m"); dot(8, 4, "d");
    dot(9, 15, "h"); dot(9, 16, "m"); dot(8, 17, "d");

    // 胴体と頭
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 7 + j, row[i]);
    }
    // 頭と目
    dot(16, 9, "e"); dot(16, 12, "e");
    dot(17, 10, "m"); dot(17, 11, "h");

    // 前に鎌形に曲がった大きな二本の前脚（閉じる）
    const cy = snap ? 1 : 0;
    dot(14, 6 + cy, "o"); dot(15, 5 + cy, "l"); dot(16, 5 + cy, "m");
    dot(17, 6 + cy, "o"); dot(18, 7 + cy, "o"); dot(19, 8 + cy, "d");
    dot(14, 15 - cy, "o"); dot(15, 16 - cy, "l"); dot(16, 16 - cy, "m");
    dot(17, 15 - cy, "o"); dot(18, 14 - cy, "o"); dot(19, 13 - cy, "d");
    return canvas;
  };
})();
return waterbug_8bit;
}
]);
