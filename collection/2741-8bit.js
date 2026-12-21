window.pixelBatch("2741-8bit",[
function(){
const sports_drink_bottle_8bit = (() => {
  // スポーツドリンク　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#4486ba", a: "#76b8e2", c: "#b0def6", w: "#f0faff",
    d: "#3492d6", m: "#62c0f2", l: "#aae4ff",
    p: "#8898b6", q: "#bac6de", f: "#e2eaf6", k: "#fffefc",
    h: "#ffffff"
  };

  // 白い飲み口付きの水色半透明ボトル（文字なし）
  const bottle = [
    "....kkp.....",
    "....kfp.....",
    "...kkffqp...",
    "...kffqpp...",
    "..wcffqaa...",
    ".wcllllaas..",
    ".wcllllmas..",
    ".wcmmmmmdds.",
    "..wcmmdmds..",
    "..wcmmdmds..",
    ".wcmmmmmdds.",
    ".wcmmmmmdds.",
    ".wcmmmmmdds.",
    ".wcmmmmddds.",
    ".wcddddadds.",
    "..wccaass...",
    "...sssss...."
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

    for (let j = 0; j < bottle.length; j++) {
      const r = bottle[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 3 + j, r[i]);
    }
    // 飲み口とキャップの立体感
    dot(10, 2, "k"); dot(11, 2, "p");

    // ボトルの中の淡い青の清涼飲料の液面が左右に小さく揺れる
    for (let x = 8; x <= 14; x++) {
      const u = (x - 11) / 3;
      const ly = 10 + Math.round(u * tilt);
      dot(x, ly, x < 12 ? "l" : "m");
      if (ly === 9) dot(x, 10, "m");
      if (ly === 11) dot(x, 10, "c");
    }

    // 縦の白ハイライト
    for (let y = 9; y <= 17; y++) dot(8, y, "h");

    // 外側の水滴が一つきらりと滑る
    const dy = 9 + Math.floor(((t + 14) % N) / N * 7);
    dot(14, dy, "h");
    dot(14, dy + 1, "c");
    return canvas;
  };
})();
return sports_drink_bottle_8bit;
},
function(){
const protein_shaker_8bit = (() => {
  // プロテインシェイカー　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6c7a92", a: "#9eaec6", c: "#cedaec", w: "#f8fcff",
    k: "#22222c", g: "#424454", h: "#6e7286",
    d: "#4c2c1c", m: "#74462c", b: "#a46c46", f: "#d6ae8a",
    r: "#8e9eb8", l: "#eef4ff"
  };

  // 目盛り線のある半透明ボトルと黒い蓋（文字なし）
  const shaker = [
    "...hhgk..hhg...",
    "...hgkg..k.k...",
    "..hhggkkggkkg..",
    "..ggggkkkkkkk..",
    "..wccaaaaasss..",
    "..wcaaaaaasss..",
    "..wcffffffbss..",
    "..wcbbbbmmmds..",
    "..wcbbbmmmdds..",
    "..wcmbbmmmdds..",
    "..wcmbbmmmdds..",
    "...wcbmmmdds...",
    "...wcmmmmdds...",
    "...wcmmmddds...",
    "...wcmmdddds...",
    "...wccaaasss...",
    "....sssssss...."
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
    const bob = Math.sin(p * 2) > 0.4 ? 1 : (Math.sin(p * 2) < -0.4 ? -1 : 0);

    for (let j = 0; j < shaker.length; j++) {
      const r = shaker[j];
      for (let i = 0; i < r.length; i++) dot(4 + i, 4 + j, r[i]);
    }

    // 液面が上下に揺れ、表面に細かな泡が立つ
    const ly = 10 + bob;
    for (let x = 8; x <= 14; x++) {
      if (bob === -1) dot(x, 9, (x + (t >> 3)) % 2 === 0 ? "f" : "b");
      else if (bob === 1) dot(x, 10, x < 12 ? "c" : "a");
      dot(x, ly, (x + (t >> 2)) % 2 === 0 ? "f" : "b");
    }

    // 右側の目盛り線（文字なし）
    for (const my of [9, 12, 15, 17]) {
      dot(14, my, "s");
      if (my % 2 === 1) dot(13, my, "s");
    }

    // 中の丸い銀の攪拌玉（ワイヤ球らしい輪っか表現）
    const bx = 10 + (Math.sin(p) > 0.35 ? 1 : 0);
    const by = 14 + (Math.cos(p * 2) > 0.35 ? 1 : 0);
    dot(bx + 1, by, "l"); dot(bx + 2, by, "l");
    dot(bx, by + 1, "l"); dot(bx + 1, by + 1, "m"); dot(bx + 2, by + 1, "r"); dot(bx + 3, by + 1, "r");
    dot(bx, by + 2, "r"); dot(bx + 1, by + 2, "l"); dot(bx + 2, by + 2, "m"); dot(bx + 3, by + 2, "r");
    dot(bx + 1, by + 3, "r"); dot(bx + 2, by + 3, "r");

    // 縦の白ハイライト
    for (let y = 9; y <= 18; y++) dot(7, y, "w");
    return canvas;
  };
})();
return protein_shaker_8bit;
},
function(){
const tomato_soup_cup_8bit = (() => {
  // トマトスープカップ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#7684a0", b: "#a6b2ce", c: "#d2daec", d: "#f0f4fa", w: "#fffef8",
    r: "#881612", m: "#c2261c", e: "#ea442c", l: "#fc805e",
    f: "#f4e0d2",
    t: "#8fa2c0", s: "#dce7f6", h: "#ffffff"
  };

  // 右に取っ手がある白い丸スープカップ（青灰の陰で背景から浮かせる）
  const cup = [
    "...wwwddddcccb...",
    "..wdreeeeeemrcb..",
    ".wdreeeellmercb..",
    ".wdreeeeeeemrcb..",
    "..wdrmmmmmmrccb..",
    "..wdddcccbbbbaa..",
    ".wwdddcccbbbbaab.",
    ".wwdddcccbbbbaa.b",
    ".wddddcccbbbbaa.b",
    "..ddddcccbbbbaab.",
    "..dcccbbbbbbbaa..",
    "...cccbbbbbbba...",
    "....bbbbbbbaa....",
    ".....aaaaaaa....."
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
    const sh = Math.floor((t / N) * 5);
    const curve = [0, 1, 0, -1, 0];

    // 細く立ち上る温かな白い湯気
    for (let i = 0; i < 4; i++) {
      const py = 6 - i;
      if (py < 2) continue;
      const px = 9 + curve[(i + sh) % curve.length];
      dot(px, py, i < 2 ? "h" : "s");
      dot(px - 1, py, "t");
    }

    for (let j = 0; j < cup.length; j++) {
      const r = cup[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j, r[i]);
    }

    // 中央の白いクリーム渦（くるりと滑らかな渦巻き）
    const sw = Math.sin(p) > 0.5 ? 1 : (Math.sin(p) < -0.5 ? -1 : 0);
    dot(8 + sw, 8, "w"); dot(9 + sw, 8, "w"); dot(10 + sw, 8, "f");
    dot(7, 9, "w"); dot(9, 9, "w"); dot(11, 9, "w");
    dot(8, 10, "f"); dot(9, 10, "w"); dot(10, 10, "w"); dot(11, 10, "f");

    return canvas;
  };
})();
return tomato_soup_cup_8bit;
},
function(){
const pumpkin_soup_cup_8bit = (() => {
  // かぼちゃスープ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#7a5438", b: "#a47652", c: "#cc9e76", d: "#e8c298", e: "#f8e0be",
    r: "#ba6212", o: "#e2881a", y: "#f8b22e", l: "#ffdc6c",
    g: "#246024", p: "#52a238",
    t: "#8fa2c0", s: "#dce7f6", w: "#ffffff"
  };

  // 淡い茶色の丸いスープカップとかぼちゃスープ
  const cup = [
    "...eeedddcccbbb...",
    "..edrryyyyyyrrcb..",
    ".edryyyllllyyyrab.",
    ".edryyyyyllllyrab.",
    "..edrrooooooorab..",
    "..eddddcccbbbbaa..",
    ".eeddddcccbbbbbaa.",
    ".edddddcccbbbbbaa.",
    ".edccccbbbbbbbbaa.",
    "..ddcccbbbbbbbaa..",
    "..dcccbbbbbbbaa...",
    "...cccbbbbbbba....",
    "....bbbbbbbaa.....",
    ".....aaaaaaa......"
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
    const sh = Math.floor((t / N) * 5);
    const curve = [0, 1, 0, -1, 0];

    // ゆるやかに立ち上るS字の白い湯気二筋
    for (let k = 0; k < 2; k++) {
      const bx = k === 0 ? 8 : 13;
      for (let i = 0; i < 4; i++) {
        const py = 6 - i;
        if (py < 2) continue;
        const px = bx + curve[(i + sh + k * 2) % curve.length];
        dot(px, py, i < 2 ? "w" : "s");
        dot(px + (k === 0 ? -1 : 1), py, "t");
      }
    }

    for (let j = 0; j < cup.length; j++) {
      const r = cup[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j, r[i]);
    }

    // とろみのある液面の小さな波打ち
    const ph = Math.floor((t / N) * 3) % 3;
    if (ph === 0) dot(10, 9, "l");
    else if (ph === 1) { dot(9, 9, "l"); dot(12, 9, "l"); }
    else { dot(8, 10, "l"); dot(13, 10, "l"); }

    // 緑のパセリ少々
    const dx = Math.sin(p) > 0.5 ? 1 : 0;
    dot(8 + dx, 9, "g");
    dot(11, 8, "p");
    dot(12 - dx, 10, "g");
    dot(10, 10, "p");

    return canvas;
  };
})();
return pumpkin_soup_cup_8bit;
},
function(){
const ginger_ale_glass_8bit = (() => {
  // ジンジャーエール　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#a46c16", m: "#d49828", g: "#f4c64a", y: "#ffec94",
    i: "#a2cde4", j: "#d8f0fa",
    r: "#28762a", k: "#5ebc3c", l: "#b4ea72"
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

    // 透明な細長グラスと輝く淡い琥珀色のジンジャーエール
    for (let y = 3; y <= 21; y++) {
      const hw = y > 17 ? 4 : 5;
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
        } else if (y === 4) {
          dot(x, y, x < 12 ? "w" : "c");
        } else if (y === 5) {
          dot(x, y, "y");
        } else {
          let col = "m";
          if (x >= x1 - 2 || y >= 18) col = "d";
          else if (x <= x0 + 2) col = y > 9 && y < 15 ? "y" : "g";
          dot(x, y, col);
        }
      }
    }

    // わずかに上下に揺れる角氷二つと薄いライム一片
    const b1 = Math.round(Math.sin(p) * 0.7);
    const b2 = Math.round(Math.cos(p) * 0.7);
    dot(12, 7 + b2, "k"); dot(13, 7 + b2, "r");
    dot(12, 8 + b2, "l"); dot(13, 8 + b2, "k");
    dot(13, 9 + b2, "r");

    dot(7, 7 + b1, "w"); dot(8, 7 + b1, "j"); dot(7, 8 + b1, "j"); dot(8, 8 + b1, "i");
    dot(9, 11 + b2, "w"); dot(10, 11 + b2, "j"); dot(9, 12 + b2, "j"); dot(10, 12 + b2, "i");

    // 下から勢いよく立ち昇る細かい泡
    const bubbles = [[8, 0], [11, 8], [13, 16], [9, 24], [12, 32], [10, 40]];
    for (const [bx, off] of bubbles) {
      const u = ((t * 2 + off) % N) / N;
      const by = 18 - Math.floor(u * 12);
      dot(bx, by, "w");
    }

    // 縦のガラスハイライト
    for (let y = 5; y <= 19; y++) dot(7, y, "w");
    return canvas;
  };
})();
return ginger_ale_glass_8bit;
},
function(){
const strawberry_parfait_8bit = (() => {
  // いちごパフェ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#921626", r: "#da2a3e", p: "#f46c86", l: "#fca8bc",
    u: "#a8b2ca", v: "#d4daea", f: "#f4f2ee",
    y: "#fcda7a", h: "#ffc6cc",
    g: "#24682a", e: "#52ae44", n: "#96dc72"
  };

  // 脚付き透明グラス（赤いいちご層＋白クリーム層）
  const glass = [
    "scccwwwwwwcccs",
    "scwrrryrrrdcas",
    ".swrllppllrds.",
    ".swffffvvvuas.",
    "..swffvvuuas..",
    "..sawrrrrdds..",
    "...swrrddas...",
    "....sawwas....",
    ".....swas.....",
    "...wwccaass...",
    "..ssssssssss.."
  ];

  // 白ホイップ
  const whip = [
    "..wwffvv..",
    ".wwwfffvu.",
    "wwwwfffvuu"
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
    const sway = Math.sin(p) > 0.55 ? 1 : (Math.sin(p) < -0.55 ? -1 : 0);

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 11 + j, r[i]);
    }
    for (let j = 0; j < whip.length; j++) {
      const r = whip[j];
      for (let i = 0; i < r.length; i++) dot(7 + i, 8 + j, r[i]);
    }

    // ホイップのつやが移る
    const gx = 9 + Math.round(Math.sin(p) * 1.6);
    dot(gx, 9, "w"); dot(gx + 1, 9, "w");

    // 頂上の真っ赤ないちご一粒とミント葉（かすかに揺れる）
    const sx = 10 + sway;
    dot(sx, 3, "n"); dot(sx + 1, 3, "e"); dot(sx + 2, 3, "g");
    dot(sx - 1, 4, "h"); dot(sx, 4, "r"); dot(sx + 1, 4, "y"); dot(sx + 2, 4, "r");
    dot(sx - 1, 5, "r"); dot(sx, 5, "y"); dot(sx + 1, 5, "r"); dot(sx + 2, 5, "d");
    dot(sx, 6, "r"); dot(sx + 1, 6, "r"); dot(sx + 2, 6, "d");
    dot(sx + 1, 7, "d");
    // ミント葉
    dot(sx + 3, 5, "n"); dot(sx + 4, 4, "e"); dot(sx + 4, 5, "g");

    return canvas;
  };
})();
return strawberry_parfait_8bit;
},
function(){
const chocolate_parfait_8bit = (() => {
  // チョコパフェ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#2e1610", m: "#522a1a", b: "#7e462a", g: "#c28660",
    u: "#a8b2ca", v: "#d4daea", f: "#f4f2ee",
    y: "#c29a3e", l: "#f4da76", k: "#fff6bc"
  };

  // 背の高い透明グラス（チョコ層＋クリーム層）
  const glass = [
    "scccwwwwwwcccs",
    "scwfffvvvuucas",
    ".swbbbmmmmdas.",
    ".swffffvvvuas.",
    "..swffvvuuas..",
    "..sawmmmmdds..",
    "...swmmddas...",
    "....sawwas....",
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

    // 右の板チョコ片
    dot(13, 3, "b"); dot(14, 3, "m"); dot(15, 3, "d");
    dot(13, 4, "m"); dot(14, 4, "d"); dot(15, 4, "m");
    dot(12, 5, "b"); dot(13, 5, "d"); dot(14, 5, "m"); dot(15, 5, "d");
    dot(12, 6, "m"); dot(13, 6, "m"); dot(14, 6, "d");

    // 左のバナナ輪切り
    dot(7, 5, "k"); dot(8, 5, "l"); dot(9, 5, "y");
    dot(7, 6, "l"); dot(8, 6, "y"); dot(9, 6, "l");
    dot(6, 7, "k"); dot(7, 7, "l"); dot(8, 7, "y");

    // グラス
    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 11 + j, r[i]);
    }

    // 生クリームの山
    const whip = [
      "..wwffvv..",
      ".wwwfffvu.",
      "wwwwfffvuu"
    ];
    for (let j = 0; j < whip.length; j++) {
      const r = whip[j];
      for (let i = 0; i < r.length; i++) dot(7 + i, 8 + j, r[i]);
    }

    // とろりとかかるチョコソースのつやがゆっくり下へ流れる
    const sy = 7 + Math.floor((t / N) * 5);
    const drips = [
      [10, 7], [11, 7], [12, 7],
      [9, 8], [10, 8], [11, 8], [12, 8], [13, 8],
      [9, 9], [11, 9], [13, 9],
      [11, 10], [13, 10],
      [11, 11]
    ];
    for (const [dx, dy] of drips) {
      dot(dx, dy, dy === sy ? "g" : (dx >= 12 ? "d" : "m"));
    }

    // 板チョコの角がきゅっときらめく
    if (t % 24 < 10) {
      dot(13, 3, "w");
      if (t % 24 < 5) dot(14, 3, "g");
    }

    return canvas;
  };
})();
return chocolate_parfait_8bit;
},
function(){
const basque_cheesecake_8bit = (() => {
  // バスクチーズケーキ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#34160e", b: "#582a14", c: "#8a481c", d: "#c07830",
    e: "#bc8e48", f: "#e0ba6c", g: "#f4d892", y: "#fff0ba",
    k: "#6a3618", r: "#985626", w: "#fffae2"
  };

  // 上面が濃いこげ茶、断面がとろり淡黄色の切り分けバスクチーズケーキ
  const cake = [
    ".........ddcc.....",
    ".......dcbbcbcd...",
    ".....dcbbabbbccd..",
    "...dcbbbaaabbbccd.",
    ".dcbbbbaaaabbbccd.",
    "dcddbbbbbbbbbbccdk",
    "dcccddbbbbbbccddrk",
    ".gcccddddcccddekrk",
    ".fggggggccccffekrk",
    "..fggyyyyggffferk.",
    "..fggyyyyyggffekk.",
    "..fggyyyyyggffekk.",
    "..fgggggggggffekk.",
    "...eeeeeeeeeeekk.."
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
    const dip = 0.5 - 0.5 * Math.cos(p) > 0.55 ? 1 : 0;

    for (let j = 0; j < cake.length; j++) {
      const r = cake[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // 中央の柔らかい生地がわずかに沈んで戻る
    if (dip) {
      for (let x = 7; x <= 12; x++) {
        dot(x, 10, "c");
        dot(x, 11, "b");
        dot(x, 12, "d");
      }
    }

    // 表面のつやが移る
    const gx = 6 + Math.round((0.5 + 0.5 * Math.sin(p)) * 7);
    dot(gx, 8, "d");
    dot(gx, 14, "w");
    return canvas;
  };
})();
return basque_cheesecake_8bit;
},
function(){
const souffle_pancake_8bit = (() => {
  // スフレパンケーキ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#c2984c", b: "#e2be6c", c: "#f8de92", d: "#fff0ba",
    r: "#7a4016", m: "#a86222", g: "#d48e38",
    u: "#d8cea6", v: "#f6eec6", w: "#fffdea",
    p: "#74300c", o: "#ac5212", y: "#e08622", h: "#ffde78"
  };

  // ふわふわスフレパンケーキ一段分
  const layer = [
    "...rrrggggggmmrr...",
    ".rrggmmmmmmmmmmgrr.",
    "rrmmggggggggggmmorr",
    "ddccccccccccbbbbaaa",
    "dcccccccccccbbbbaaa",
    "dccccccccccbbbbaaaa",
    ".rrmmbbbbbbbaaarrr."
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
    const b1 = Math.sin(p * 2) > 0.45 ? 1 : (Math.sin(p * 2) < -0.45 ? -1 : 0);
    const b2 = Math.sin(p * 2) > 0.65 ? 1 : 0;

    // 下段パンケーキ
    for (let j = 0; j < layer.length; j++) {
      const r = layer[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 13 + j + (j < 5 ? b2 : 0), r[i]);
    }
    // 上段パンケーキ（ぷるぷる大きく弾む）
    for (let j = 0; j < layer.length; j++) {
      const r = layer[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 7 + j + b1, r[i]);
    }

    // 琥珀シロップのたまり＆垂れ
    for (let x = 7; x <= 15; x++) dot(x, 8 + b1, x < 11 ? "y" : (x > 13 ? "p" : "o"));
    for (let x = 8; x <= 14; x++) dot(x, 9 + b1, x < 11 ? "h" : "o");
    for (let k = 0; k < 5; k++) dot(8, 10 + b1 + k, k === 4 ? "h" : "o");
    for (let k = 0; k < 8; k++) dot(11, 10 + b1 + k, k === 7 ? "h" : (k % 2 === 0 ? "y" : "o"));
    for (let k = 0; k < 6; k++) dot(14, 10 + b1 + k, k === 5 ? "y" : "p");

    // 白い四角バター
    dot(10, 5 + b1, "w"); dot(11, 5 + b1, "w"); dot(12, 5 + b1, "v");
    dot(9, 6 + b1, "v"); dot(10, 6 + b1, "w"); dot(11, 6 + b1, "v"); dot(12, 6 + b1, "u"); dot(13, 6 + b1, "u");
    dot(10, 7 + b1, "v"); dot(11, 7 + b1, "v"); dot(12, 7 + b1, "u");

    return canvas;
  };
})();
return souffle_pancake_8bit;
},
function(){
const fruit_sandwich_8bit = (() => {
  // フルーツサンド　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#9f907a", b: "#cfc2a8", c: "#efe4ca", d: "#fffae8",
    u: "#8a9ab8", v: "#c2cee4", f: "#eef0f6", w: "#fffefc",
    p: "#921626", r: "#dc2638", h: "#fcacb2",
    g: "#2a7222", e: "#62b634", l: "#e0f4b6", z: "#201e22",
    o: "#c2540e", m: "#f48e18", y: "#ffd466"
  };

  // 三角の白い食パン＋純白クリーム＋いちご・キウイ・みかんの断面（輪郭を明快に）
  const sando = [
    "........d...ba...",
    ".......dw...cba..",
    "......dwwf..cbba.",
    "......dwwff.cbba.",
    ".....dwwrhwfcbba.",
    "....dwwrrhrwfba..",
    "....dwwrrrhrfbaa.",
    "...dwwffrrpffbaa.",
    "...dwwwwwfvvfbaa.",
    "..dwwgeewwmyfvaa.",
    "..dwgezlwmyymvaa.",
    ".dwgellzgmyymvua.",
    ".dwwgeegwmmoovua.",
    ".dwwwwwwfffvvuaa.",
    "..aaaaaaabbbba..."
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
    const bounce = Math.sin(p * 2) > 0.55 ? -1 : 0;
    const gleam = 0.5 + 0.5 * Math.sin(p);

    for (let j = 0; j < sando.length; j++) {
      const r = sando[j];
      const by = j < 13 ? bounce : 0;
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j + by, r[i]);
    }

    // 果実の断面がつややかに光る
    if (gleam > 0.55) {
      dot(10, 9 + bounce, "w");
      dot(7, 14 + bounce, "l");
      dot(12, 13 + bounce, "w");
    } else {
      dot(11, 10 + bounce, "h");
      dot(13, 14 + bounce, "y");
    }

    return canvas;
  };
})();
return fruit_sandwich_8bit;
}
]);
