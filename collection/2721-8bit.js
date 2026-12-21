window.pixelBatch("2721-8bit",[
function(){
const apple_juice_8bit = (() => {
  // りんごジュース　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#ac6c12", m: "#da9a22", g: "#f6c642", y: "#ffee94",
    i: "#9ac8e0", j: "#d6eefc"
  };

  // 背の低い透明グラスとりんごジュース
  const glass = [
    ".scccwwwwwwwwcccs.",
    "scwaccccccccccaaws",
    "scwgyyyyyyyyyyggas",
    "scwggggggggggmmmas",
    "scwgggggggggmmmmds",
    "scwygggggggmmmmdds",
    "scwgggggggmmmmddds",
    "scwgggggmmmmmdddds",
    "scwggggmmmmmmdddds",
    ".swmmmddddddddddas",
    ".saawwccccccccass.",
    "..ssaaaaaaaaaass..",
    "...ssssssssssss..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 液面の明るい光の輪が静かに揺らめく
    const ph = Math.floor((0.5 + 0.5 * Math.sin(p)) * 2.99);
    if (ph === 0) {
      dot(10, 7, "w"); dot(11, 7, "y");
    } else if (ph === 1) {
      dot(9, 7, "w"); dot(12, 7, "w");
    } else {
      dot(8, 7, "y"); dot(13, 7, "y");
    }

    // 小さく上下に浮く角氷二つ
    const b1 = Math.round(Math.sin(p) * 0.7);
    const b2 = Math.round(Math.cos(p) * 0.7);
    dot(6, 8 + b1, "w"); dot(7, 8 + b1, "j"); dot(8, 8 + b1, "i");
    dot(6, 9 + b1, "j"); dot(7, 9 + b1, "i"); dot(8, 9 + b1, "s");

    dot(12, 9 + b2, "w"); dot(13, 9 + b2, "j"); dot(14, 9 + b2, "i");
    dot(12, 10 + b2, "j"); dot(13, 10 + b2, "i"); dot(14, 10 + b2, "s");

    // 縦の白ハイライト
    for (let y = 7; y <= 14; y++) dot(4, y, "w");
    return canvas;
  };
})();
return apple_juice_8bit;
},
function(){
const grape_juice_8bit = (() => {
  // ぶどうジュース　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#36124c", m: "#5e227e", b: "#8e3cb2", l: "#c272e0", f: "#eec6fa"
  };

  // 丸みのある透明グラス
  const glass = [
    "..scccwwwwcccs..",
    ".scwaaaaaaaaaws.",
    ".scwllbbbbbmmcs.",
    "scwbbbbbbbbbmdcs",
    "scwbbbbbbbbmmdds",
    "scwlbbbbbbmmmdds",
    "scwbbbbbbmmmddds",
    "scwbbbbbmmmmddds",
    "scwbbbbmmmddddds",
    "scwbbbmmmdddddds",
    ".swbmmmdddddddds",
    ".sawmmdddddddds.",
    ".saawwcccccaass.",
    "..ssaaaaaaaass..",
    "...ssssssssss..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 0.85;

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 4 + j, r[i]);
    }

    // 液面がわずかに傾いて元へ戻る
    for (let x = 6; x <= 14; x++) {
      const u = (x - 10) / 4;
      const ly = 6 + Math.round(u * tilt);
      dot(x, ly, x < 10 ? "l" : "b");
      if (ly === 5) dot(x, 6, "b");
    }

    // 深い紫の縁を走るきらめく光沢
    const gx = 10 + Math.round(Math.sin(p) * 3.5);
    dot(gx, 6, "f");
    if (gx + 1 <= 14) dot(gx + 1, 6, "l");

    // ガラス側面の縦ハイライト
    for (let y = 7; y <= 14; y++) dot(5, y, "w");
    return canvas;
  };
})();
return grape_juice_8bit;
},
function(){
const tomato_juice_8bit = (() => {
  // トマトジュース　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#8a1612", m: "#c2261c", r: "#e8402a", l: "#fc7c5c",
    g: "#246222", e: "#449830", b: "#80ce52", y: "#b0ea7a"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) > 0.5 ? 1 : 0;

    // 添えた小さな緑のセロリの茎と葉
    dot(13 + sway, 2, "y"); dot(14 + sway, 2, "b"); dot(15 + sway, 2, "e");
    dot(12 + sway, 3, "b"); dot(13 + sway, 3, "e"); dot(14 + sway, 3, "b"); dot(15 + sway, 3, "g");
    dot(12, 4, "b"); dot(13, 4, "e"); dot(14, 4, "g");
    dot(12, 5, "b"); dot(13, 5, "e");
    dot(11, 6, "b"); dot(12, 6, "g");

    // まっすぐな透明グラスと濃い真っ赤なトマトジュース
    for (let y = 5; y <= 19; y++) {
      const x0 = 5;
      const x1 = 14;
      for (let x = x0; x <= x1; x++) {
        if (y === 5) {
          dot(x, y, x < 10 ? "w" : "c");
        } else if (y === 19) {
          if (x > x0 && x < x1) dot(x, y, "s");
        } else if (y === 18) {
          dot(x, y, x === x0 || x === x1 ? "s" : (x < 9 ? "w" : "a"));
        } else if (x === x0) {
          dot(x, y, "c");
        } else if (x === x1) {
          dot(x, y, "s");
        } else if (y === 6) {
          dot(x, y, x < 10 ? "w" : "a");
        } else {
          let col = "m";
          if (x >= x1 - 2 || y >= 16) col = "d";
          else if (x <= x0 + 2) col = "r";
          if ((x * 7 + y * 11) % 19 === 0 && x > x0 + 1 && x < x1 - 1) col = "d";
          dot(x, y, col);
        }
      }
    }

    // 前面の茎
    dot(11, 5, "b"); dot(12, 5, "e"); dot(12, 4, "b");

    // ゆっくり波打つとろみのある赤い液面
    for (let x = 6; x <= 13; x++) {
      const wv = Math.sin(x * 0.9 + p) > 0.45;
      dot(x, 7, wv && x < 10 ? "l" : (x < 11 ? "r" : "m"));
    }

    // 縦のガラスハイライト
    for (let y = 7; y <= 17; y++) dot(6, y, "w");
    return canvas;
  };
})();
return tomato_juice_8bit;
},
function(){
const milk_bottle_8bit = (() => {
  // ガラス瓶の牛乳　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#adb9cf", m: "#dae2f0", l: "#f2f5fa",
    p: "#901822", r: "#ce2832", b: "#f4585c", h: "#ffa4a4"
  };

  // 懐かしい牛乳瓶と赤い紙ぶた
  const bottle = [
    "...hhbbb...",
    "...rrbrrp..",
    "...wcaas...",
    "...wcass...",
    "...wcwws...",
    "..wcwllms..",
    ".wcwlllmds.",
    ".wcwllmmms.",
    ".wcwllmmds.",
    ".wcwllmmds.",
    ".wcwllmmds.",
    ".wcwllmmds.",
    ".wcwmmddds.",
    ".wcwddddds.",
    "..wcaaass..",
    "...sssss..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bob = Math.sin(p) > 0.45 ? 1 : 0;

    for (let j = 0; j < bottle.length; j++) {
      const r = bottle[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 3 + j, r[i]);
    }

    // 液面がわずかに上下に揺れる
    if (bob === 0) {
      for (let x = 9; x <= 12; x++) dot(x, 7, x < 11 ? "w" : "l");
    } else {
      for (let x = 9; x <= 12; x++) dot(x, 7, x < 11 ? "c" : "a");
    }

    // ガラスの肩をゆっくり移る白い縦の光沢
    const sy = 9 + Math.floor((0.5 + 0.5 * Math.sin(p)) * 4);
    for (let y = 9; y <= 15; y++) {
      dot(8, y, Math.abs(y - sy) <= 1 ? "w" : "c");
      if (Math.abs(y - sy) <= 1) dot(9, y, "w");
    }
    return canvas;
  };
})();
return milk_bottle_8bit;
},
function(){
const strawberry_milk_8bit = (() => {
  // いちごミルク　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#d8869a", m: "#f0aebe", l: "#fccfda", f: "#ffecf0",
    p: "#98182c", r: "#d62e44", b: "#f66676",
    k: "#ce2a38", q: "#8c9ec0"
  };

  // 丸い透明グラスといちごミルク
  const glass = [
    "..scccwwwwcccs..",
    ".scwaaaaaaaaaws.",
    ".scwfllllllmmcs.",
    "scwllmmmmmmmmdds",
    "scwlmmmmmmmmmdds",
    "scwlmmmmmmmmmdds",
    "scwlmmmmmmmmddds",
    "scwlmmmmmmmmddds",
    "scwrrbmmmmmbrdds",
    ".swrprrrbrrprps.",
    ".sawpprrprrppps.",
    ".saawwcccccaass.",
    "..ssaaaaaaaass..",
    "...ssssssssss..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;

    // 白赤縞のストロー（白部分が背景に溶けないよう青灰縁を添える）
    for (let y = 2; y <= 6; y++) {
      const sx = 14 - Math.floor((y - 2) / 2);
      const red = y % 2 === 0;
      dot(sx, y, red ? "k" : "w");
      dot(sx + 1, y, red ? "p" : "q");
    }

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 5 + j, r[i]);
    }
    dot(12, 5, "w"); dot(13, 5, "q");

    // 桃色の液面が柔らかく波打つ
    for (let x = 7; x <= 14; x++) {
      const wv = Math.sin(x * 0.9 + p) > 0.35;
      dot(x, 7, wv ? "f" : "l");
    }

    // 底の赤い果肉粒がわずかに揺れる
    const dx = Math.sin(p) > 0.4 ? 1 : 0;
    dot(7 + dx, 13, "b");
    dot(10 - dx, 14, "p");
    dot(12 + dx, 13, "b");

    // ガラス側面の縦ハイライト
    for (let y = 8; y <= 14; y++) dot(5, y, "w");
    return canvas;
  };
})();
return strawberry_milk_8bit;
},
function(){
const banana_milk_8bit = (() => {
  // バナナミルク　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#c2a44e", m: "#e2c86c", l: "#f6e292", f: "#fff6c6", p: "#fffef0"
  };

  // 少し太めの透明グラスと優しい淡黄色のバナナミルク
  const glass = [
    ".scccwwwwwwwwcccs.",
    "scwaccccccccccaaws",
    "scwpfffffffffflmcs",
    "scwllmmmmmmmmmmdds",
    "scwlmmmmmmmmmmmdds",
    "scwlmmmmmmmmmmddds",
    "scwlmmmmmmmmmmddds",
    "scwlmmmmmmmmmmddds",
    "scwlmmmmmmmmmmddds",
    "scwmmmmmmmmmddddds",
    ".swmmmmmmmddddddds",
    ".saawwccccccccass.",
    "..ssaaaaaaaaaass..",
    "...ssssssssssss..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // 表面のきめ細かい泡が小さく揺れて動く
    const dx = Math.sin(p) > 0.35 ? 1 : (Math.sin(p) < -0.35 ? -1 : 0);
    dot(6 + dx, 6, "w");
    dot(9 - dx, 6, "p");
    dot(12 + dx, 6, "w");
    dot(14, 6, "m");
    dot(7 - dx, 7, "f");
    dot(11 + dx, 7, "p");

    // 側面の白い光沢が移る
    const sy = 7 + Math.floor((0.5 + 0.5 * Math.sin(p)) * 6);
    for (let y = 7; y <= 14; y++) {
      dot(4, y, Math.abs(y - sy) <= 1 ? "w" : "c");
      if (Math.abs(y - sy) <= 1) dot(5, y, "w");
    }
    return canvas;
  };
})();
return banana_milk_8bit;
},
function(){
const drinkable_yogurt_8bit = (() => {
  // 飲むヨーグルト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#7688aa", b: "#aebcd6", c: "#d9e1f2", w: "#fdfeff",
    p: "#2878ba", m: "#4ca8e4", l: "#8ad4fa", g: "#d6f4ff",
    y: "#f4f2ec", z: "#9ea9c2"
  };

  // 白地に水色の帯が入った小型ボトル（文字なし）
  const bottle = [
    "..wwyyzz..",
    "..acccba..",
    ".accccbba.",
    "acccccbbaa",
    "acccccbbaa",
    ".accccbba.",
    "gllmmmmmpp",
    "glggmmmmpp",
    "gllmmggmpp",
    "gllmmmmmpp",
    "acccccbbaa",
    "lmmmmmmmp.",
    "acccccbbaa",
    ".ccbbbaa..",
    "..aaaaa..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sw = 0.5 - 0.5 * Math.cos(p);

    for (let j = 0; j < bottle.length; j++) {
      const r = bottle[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 4 + j, r[i]);
    }
    // 飲み口の縁をくっきり見せる
    dot(7, 3, "a"); dot(8, 3, "w"); dot(9, 3, "y"); dot(10, 3, "y"); dot(11, 3, "z"); dot(12, 3, "a");

    // 飲み口から縁でふくらんで戻る白いヨーグルトの一滴
    const len = 1 + Math.round(sw * 3);
    for (let k = 0; k < len; k++) {
      dot(10, 4 + k, k === len - 1 ? "w" : "y");
      dot(11, 4 + k, "z");
    }
    return canvas;
  };
})();
return drinkable_yogurt_8bit;
},
function(){
const craft_beer_glass_8bit = (() => {
  // クラフトビール　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#7a300c", m: "#b05212", b: "#e0801e", y: "#fcbc42",
    p: "#a89d90", q: "#d5cebf", f: "#f4efe4", k: "#fffdf6"
  };

  // くびれのあるチューリップ型グラスと琥珀色のビール
  const glass = [
    ".scwqqqpppcc.",
    ".scwbymmmmbs.",
    ".scwbymmmmds.",
    "scwbybmmmmdcs",
    "scwbybmmmmdcs",
    "scwbmmmmmmdds",
    ".swbmmmmmdds.",
    "..swmmmmmdds.",
    "...swbmmdds..",
    "....sawwas...",
    ".....swas....",
    ".....swas....",
    "...wwccaass..",
    "..sssssssss.."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) > 0.45 ? -1 : 0;

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 8 + j, r[i]);
    }

    // こんもり盛り上がる白い泡（右・上縁に暖灰の陰を入れてくっきり）
    const foam = [
      "...kkffp...",
      "..kkkfffp..",
      ".kkkfffqpp.",
      "pkkkfffqqpp",
      "ffffqqqqppp"
    ];
    for (let j = 0; j < foam.length; j++) {
      const r = foam[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 4 + j + (j < 3 ? bounce : 0), r[i]);
    }

    // 底から絶えず昇る細かな白い気泡
    const bubbles = [[9, 0], [12, 12], [11, 24], [14, 36], [10, 18]];
    for (const [bx, off] of bubbles) {
      const u = ((t * 2 + off) % N) / N;
      const by = 15 - Math.floor(u * 6);
      dot(bx, by, "w");
    }

    // ガラス側面の縦ハイライト
    for (let y = 10; y <= 14; y++) dot(7, y, "w");
    return canvas;
  };
})();
return craft_beer_glass_8bit;
},
function(){
const dark_stout_beer_8bit = (() => {
  // 黒ビール　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#160e10", m: "#281816", r: "#46261a",
    p: "#98785c", q: "#c2a27e", f: "#e2c8a4", l: "#f8e8ca"
  };

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const foamSplit = 7 + (0.5 - 0.5 * Math.cos(p) > 0.5 ? 1 : 0);

    // ずっしりしたパイントグラスに漆黒のビールと厚い薄茶色の泡
    for (let y = 3; y <= 21; y++) {
      const hw = y < 10 ? 6 : (y < 17 ? 5 : 4);
      const x0 = 11 - hw;
      const x1 = 11 + hw;
      for (let x = x0; x <= x1; x++) {
        if (y === 3) {
          dot(x, y, x < 12 ? "w" : "c");
        } else if (y === 21) {
          if (x > x0 && x < x1) dot(x, y, "s");
        } else if (y === 20) {
          dot(x, y, x === x0 || x === x1 ? "s" : (x < 10 ? "w" : "a"));
        } else if (x === x0) {
          dot(x, y, "c");
        } else if (x === x1) {
          dot(x, y, "s");
        } else if (y <= foamSplit) {
          let col = "f";
          if (x >= x1 - 2) col = "p";
          else if (x >= 12) col = "q";
          else if (x <= x0 + 2) col = "l";
          if (y === foamSplit) col = (x + (t >> 3)) % 2 === 0 ? "p" : "q";
          dot(x, y, col);
        } else {
          let col = "d";
          if (x <= x0 + 2) col = "r";
          else if (x <= 11) col = "m";
          dot(x, y, col);
        }
      }
    }

    // 暗い側面を白い光が走る
    const gy = 9 + Math.floor((t / N) * 10);
    for (let y = 5; y <= 19; y++) {
      const x0 = y < 10 ? 5 : (y < 17 ? 6 : 7);
      const hot = Math.abs(y - gy) <= 1;
      dot(x0 + 1, y, hot ? "w" : "c");
      if (hot) dot(x0 + 2, y, "w");
    }
    return canvas;
  };
})();
return dark_stout_beer_8bit;
},
function(){
const white_wine_glass_8bit = (() => {
  // 白ワイン　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#b09836", m: "#dac656", l: "#f4e886", g: "#fffacc"
  };

  // 細身の脚付き透明ワイングラス
  const glass = [
    ".scccwwwwcccs.",
    "scwaaaaaaaaaws",
    "scwaaaaaaaaaws",
    "scwaaaaaaaaaws",
    "scwaaaaaaaaaws",
    "scwgggglllmdcs",
    "scwllmmmmmmdds",
    ".swlmmmmmmdds.",
    ".sawmmmmmddas.",
    "..swmmmmddas..",
    "...swwcccas...",
    ".....swas.....",
    ".....swas.....",
    ".....swas.....",
    ".....swas.....",
    ".....swas.....",
    "...wwccaass...",
    "..ssssssssss.."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 0.85;

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 3 + j, r[i]);
    }

    // 液面が小さく回って傾く
    for (let x = 8; x <= 15; x++) {
      const u = (x - 11.5) / 3.5;
      const dy = Math.round(u * tilt);
      dot(x, 8 + dy, x < 12 ? "g" : "l");
      if (dy < 0) dot(x, 8, "m");
    }

    // 縁をきらめく光の筋がゆっくり走る
    const gx = 7 + Math.floor((0.5 + 0.5 * Math.sin(p)) * 8);
    dot(gx, 3, "w");
    if (gx + 1 <= 16) dot(gx + 1, 3, "w");

    // ガラス側面の縦ハイライト
    for (let y = 5; y <= 10; y++) dot(7, y, "w");
    return canvas;
  };
})();
return white_wine_glass_8bit;
}
]);
