window.pixelBatch("2711-8bit",[
function(){
const kyusu_green_tea_8bit = (() => {
  // 急須の緑茶　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#5c2218", b: "#883622", c: "#b24e30", d: "#d66e48", e: "#f49e74",
    g: "#367c22", l: "#86d642", y: "#e2f8a4",
    t: "#8fa2c0", s: "#dce7f6", w: "#ffffff", h: "#221212"
  };

  // 横手の持ち手がある朱泥の丸い急須（左に注ぎ口、右に横手）
  const body = [
    ".......cc...........",
    "......edca..........",
    "....edddccba..eee...",
    "...eddcchcba.edccba.",
    "...ecbbbbbbbadcbbba.",
    "...eedddcccbbaabb...",
    ".dc.eddcccbbbba.....",
    "dceeeddcccbbbba.....",
    ".ccedddcccbbbba.....",
    "..cdddccccbbbba.....",
    "...dcccccbbbba......",
    "....bbbbbbbaa.......",
    ".....aaaaaaa........"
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

    // ふたの空気穴からぽわっと順に昇る白い湯気
    for (let k = 0; k < 2; k++) {
      const pr = (t / N + k * 0.5) % 1;
      const py = 9 - Math.round(pr * 6);
      if (py < 2) continue;
      const px = 11 + Math.round(Math.sin(pr * Math.PI * 2 + k) * 1.1);
      dot(px, py, "w");
      dot(px + 1, py, "s");
      dot(px, py + 1, "s");
      dot(px - 1, py, "t");
      if (pr > 0.25 && pr < 0.75) {
        dot(px + 1, py - 1, "s");
      }
    }

    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(1 + i, 7 + j, r[i]);
    }
    dot(6, 13, "e"); dot(6, 14, "e"); dot(7, 13, "e");

    // 注ぎ口の先できらりと揺れる澄んだ緑茶のしずく（明るく見やすく）
    const sw = 0.5 + 0.5 * Math.sin(p);
    dot(1, 15, "l");
    dot(1, 16, sw > 0.35 ? "y" : "l");
    dot(2, 16, "g");
    if (sw > 0.45) {
      dot(1, 17, "g");
    }

    return canvas;
  };
})();
return kyusu_green_tea_8bit;
},
function(){
const roasted_hojicha_8bit = (() => {
  // ほうじ茶　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#362a24", b: "#544236", c: "#765e4c", d: "#967a60", e: "#bc9e82",
    r: "#622e12", m: "#9a4e1a", o: "#ce7c2c", y: "#f4bc60",
    t: "#8fa2c0", s: "#dce7f6", w: "#ffffff"
  };

  // 濃い土色の素朴な湯呑み
  const cup = [
    "..eeedddcccbb..",
    ".edrrmmmmrrbca.",
    "edrmmooommrmbca",
    "edrmoooommrmbca",
    ".edrrmmmmrrbca.",
    ".eddddcccbbbba.",
    ".edccbbbbbbbaa.",
    "..edddcccbbbba.",
    "..dccbbbbbbaaa.",
    "..dcccbbbbbaaa.",
    "...cccbbbbbaa..",
    "...bbbaaaaaaa..",
    "....aaaaaaaaa.."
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

    // 香り立つように昇る二筋のS字湯気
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
      for (let i = 0; i < r.length; i++) dot(3 + i, 7 + j, r[i]);
    }

    // 琥珀色の液面で静かに揺れる小さな光の輪
    const ph = Math.floor((0.5 + 0.5 * Math.sin(p)) * 2.99);
    if (ph === 0) {
      dot(10, 9, "y");
      dot(9, 10, "o");
    } else if (ph === 1) {
      dot(9, 9, "y"); dot(11, 9, "y");
      dot(10, 10, "y");
    } else {
      dot(8, 9, "y"); dot(12, 9, "o");
      dot(9, 10, "o"); dot(11, 10, "y");
    }

    return canvas;
  };
})();
return roasted_hojicha_8bit;
},
function(){
const barley_tea_8bit = (() => {
  // 麦茶　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#5c2e12", b: "#8e4e1e", m: "#be7630", y: "#e8b062",
    i: "#92c2de", j: "#d0ecf9"
  };

  // やや丸みのある透明グラスと澄んだ茶色の麦茶
  const glass = [
    "..scccwwwwcccs..",
    ".scwaaaaaaaaaws.",
    ".scwmyyyyyymmcs.",
    "scwmmbbbbbbbbdas",
    "scwmmbbbbbbbddas",
    "scwymbbbbbbbddas",
    "scwmmbbbbbbbddas",
    "scwmmbbbbbbbddas",
    "scwmmbbbbbbbddas",
    "scwmmbbbbbbbddas",
    ".swmmbbbbbbbdds.",
    ".sawmbbbbbbbdds.",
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

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 4 + j, r[i]);
    }

    // 小さく傾いて浮かぶ二つの角氷
    const b1 = Math.round(Math.sin(p) * 0.7);
    const b2 = Math.round(Math.cos(p) * 0.7);
    dot(6, 6 + b1, "w"); dot(7, 6 + b1, "j"); dot(8, 6 + b1, "i");
    dot(6, 7 + b1, "j"); dot(7, 7 + b1, "i"); dot(8, 7 + b1, "s");

    dot(12, 7 + b2, "w"); dot(13, 7 + b2, "j"); dot(14, 7 + b2, "i");
    dot(12, 8 + b2, "j"); dot(13, 8 + b2, "i"); dot(14, 8 + b2, "s");

    // 縦の白ハイライト
    for (let y = 7; y <= 14; y++) dot(5, y, "w");

    // 側面をつたって落ちる透明な水滴一粒
    const dp = ((t + 12) % N) / N;
    if (dp < 0.88) {
      const dy = 7 + Math.floor((dp / 0.88) * 8);
      dot(15, dy, "w");
      dot(15, dy + 1, "c");
      if (dy > 8) dot(15, dy - 2, "a");
    }

    return canvas;
  };
})();
return barley_tea_8bit;
},
function(){
const matcha_bowl_8bit = (() => {
  // 立てた抹茶　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#28222a", b: "#423844", c: "#645a66", d: "#887c8a", e: "#aca2ae",
    g: "#225826", m: "#3a8434", l: "#60ae48", p: "#96d470", y: "#d0efa8",
    t: "#8fa2c0", s: "#dce7f6", w: "#ffffff"
  };

  // 無骨な黒い楽茶碗と鮮やかな濃緑の泡立つ抹茶
  const bowl = [
    "...eeddddcccbbb...",
    "..ecggmmlllmmgcb..",
    ".edgmmllppplmmgcb.",
    ".ecgmllppppllmgcb.",
    ".ecggmmlllllmmgcb.",
    "..eddddcccbbbbaa..",
    ".eedddcccbbbbbaa..",
    ".eddddcccbbbbbaa..",
    ".edddccccbbbbbaa..",
    "..ddccccbbbbbba...",
    "..dccccbbbbbbba...",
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
    const puff = 0.5 + 0.5 * Math.sin(p);
    const sh = Math.floor((t / N) * 5);
    const curve = [0, 1, 0, -1, 0];

    // かすかに立ち上る淡いS字の白い湯気
    for (let i = 0; i < 4; i++) {
      if (i === 3 && puff < 0.35) continue;
      const py = 6 - i;
      if (py < 2) continue;
      const px = 10 + curve[(i + sh) % curve.length];
      dot(px, py, i < 2 ? "w" : "s");
      dot(px - 1, py, "t");
    }

    for (let j = 0; j < bowl.length; j++) {
      const r = bowl[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j, r[i]);
    }

    // 中央のきめ細かい泡がわずかにふくらんで戻る
    if (puff > 0.5) {
      dot(9, 8, "p"); dot(10, 8, "y"); dot(11, 8, "p");
      dot(9, 9, "y"); dot(10, 9, "p"); dot(12, 9, "y");
    } else {
      dot(10, 9, "y"); dot(8, 10, "p"); dot(12, 10, "l");
    }
    dot(7, 9, "y");
    dot(13, 10, "m");

    return canvas;
  };
})();
return matcha_bowl_8bit;
},
function(){
const herbal_tea_cup_8bit = (() => {
  // ハーブティー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#a0c4e0", c: "#d6ecfc", w: "#ffffff",
    d: "#761024", r: "#b01a34", b: "#e0364e", p: "#fa7686",
    k: "#92122c", f: "#ffadc0",
    t: "#8fa2c0", q: "#dce7f6"
  };

  // 広口で上品な透明ガラスのティーカップと赤いハーブティー
  const cup = [
    "...wwwcccccaaa...",
    "..wcdbbbbbbbrda..",
    ".wcwbbbbpbbbbrda.",
    ".wcwbbbbbbbbbdcs.",
    "..wcdrrbbbbbrda..",
    "..scwrrbbbdddcs..",
    "..scwbbbrrrdddss.",
    "..scwbbbrrrdda.s.",
    "...cwbbbrrrdda.s.",
    "...swrrrrrddds...",
    "....swwcccaas....",
    ".....ssaaaas....."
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

    // ゆらゆら昇るS字の細い白い湯気
    for (let i = 0; i < 4; i++) {
      const py = 6 - i;
      if (py < 2) continue;
      const px = 9 + curve[(i + sh) % curve.length];
      dot(px, py, i < 2 ? "w" : "q");
      dot(px - 1, py, "t");
    }

    for (let j = 0; j < cup.length; j++) {
      const r = cup[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j, r[i]);
    }
    // 右取っ手の丸みを補強
    dot(17, 13, "a"); dot(18, 13, "s");
    dot(18, 14, "s"); dot(18, 15, "s");
    dot(16, 16, "s"); dot(17, 16, "a");

    // 液面をゆっくり回る小さな赤い花びら
    for (let i = 0; i < 3; i++) {
      const ang = i * 2.1 + p;
      const fx = 9 + Math.round(Math.cos(ang) * 3.0);
      const fy = 9 + Math.round(Math.sin(ang) * 1.0);
      dot(fx, fy, "f");
      if (fx + 1 <= 13) dot(fx + 1, fy, "k");
    }

    return canvas;
  };
})();
return herbal_tea_cup_8bit;
},
function(){
const oolong_tea_glass_8bit = (() => {
  // 烏龍茶　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#44160e", b: "#742614", m: "#a8441c", o: "#e08238",
    i: "#92bdd8", j: "#cee8f8", k: "#c27642"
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
    const glintY = 12 + Math.round(Math.sin(p) * 3.2);

    // 細長い透明グラスと深い赤褐色の烏龍茶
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
          dot(x, y, x < 10 ? "w" : (x < 14 ? "c" : "a"));
        } else if (y === 5) {
          dot(x, y, Math.abs(x - (11 + Math.round(Math.sin(p) * 2))) <= 1 ? "o" : "d");
        } else {
          let col = "b";
          if (x >= x1 - 2 || y >= 18) col = "d";
          else if (x <= x0 + 2) col = y > 9 && y < 16 ? "o" : "m";
          // 右縁を移る琥珀色の光沢
          if (x === x1 - 1 && Math.abs(y - glintY) <= 1) col = "o";
          dot(x, y, col);
        }
      }
    }

    // 透ける角氷三つ（小さく上下してぶつかる）
    const b1 = Math.round(Math.sin(p) * 0.7);
    const b2 = Math.round(Math.cos(p) * 0.7);
    const b3 = Math.round(Math.sin(p + 1.8) * 0.7);
    dot(7, 7 + b1, "w"); dot(8, 7 + b1, "j"); dot(7, 8 + b1, "j"); dot(8, 8 + b1, "i");
    dot(12, 8 + b2, "w"); dot(13, 8 + b2, "j"); dot(12, 9 + b2, "j"); dot(13, 9 + b2, "i");
    dot(9, 13 + b3, "j"); dot(10, 13 + b3, "k"); dot(9, 14 + b3, "k"); dot(10, 14 + b3, "m");

    // 左縦のガラスハイライト
    for (let y = 5; y <= 19; y++) dot(7, y, "w");
    return canvas;
  };
})();
return oolong_tea_glass_8bit;
},
function(){
const plain_melon_soda_8bit = (() => {
  // メロンソーダ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9ec2e0", c: "#d4ecfc", w: "#ffffff",
    d: "#0e7642", m: "#1aae60", g: "#42e086", l: "#a4fac2",
    i: "#94d4cc", j: "#d4f6f0"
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

    // 透明な細グラスと鮮やかなエメラルド緑の炭酸ソーダ
    for (let y = 3; y <= 19; y++) {
      const hw = y > 16 ? 4 : 5;
      const x0 = 10 - hw;
      const x1 = 10 + hw;
      for (let x = x0; x <= x1; x++) {
        if (y === 3) {
          dot(x, y, x < 11 ? "w" : "c");
        } else if (y === 19) {
          if (x > x0 && x < x1) dot(x, y, "s");
        } else if (y === 18) {
          dot(x, y, x === x0 || x === x1 ? "s" : (x < 9 ? "w" : "a"));
        } else if (x === x0) {
          dot(x, y, "c");
        } else if (x === x1) {
          dot(x, y, "s");
        } else if (y === 4) {
          dot(x, y, x < 9 ? "w" : (x < 13 ? "c" : "a"));
        } else if (y === 5) {
          dot(x, y, "l");
        } else {
          let col = "m";
          if (x >= x1 - 2 || y >= 16) col = "d";
          else if (x <= x0 + 2) col = y > 8 && y < 14 ? "l" : "g";
          dot(x, y, col);
        }
      }
    }

    // 二つの角氷
    const b1 = Math.round(Math.sin(p) * 0.6);
    const b2 = Math.round(Math.cos(p) * 0.6);
    dot(7, 7 + b1, "w"); dot(8, 7 + b1, "j"); dot(7, 8 + b1, "j"); dot(8, 8 + b1, "i");
    dot(11, 9 + b2, "w"); dot(12, 9 + b2, "j"); dot(11, 10 + b2, "j"); dot(12, 10 + b2, "i");

    // 絶えず立ち昇って水面でぷちっと弾ける白い気泡
    const bubbles = [
      [8, 0], [12, 10], [10, 20], [13, 30], [9, 38], [11, 15]
    ];
    for (const [bx, off] of bubbles) {
      const u = ((t * 2 + off) % N) / N;
      if (u < 0.88) {
        const by = 16 - Math.floor(u * 11);
        dot(bx, by, "w");
      } else {
        dot(bx, 4, "w");
        if (bx - 1 >= 6) dot(bx - 1, 5, "w");
      }
    }

    // 縦のガラスハイライト
    for (let y = 5; y <= 17; y++) dot(6, y, "w");
    return canvas;
  };
})();
return plain_melon_soda_8bit;
},
function(){
const blue_cream_soda_8bit = (() => {
  // ブルークリームソーダ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#1472ba", m: "#30a6ea", b: "#72d4fc", l: "#c2f2ff",
    u: "#b4a288", v: "#dfd0b4", f: "#f7ecd6", k: "#fffdf4",
    r: "#e02638", p: "#921422", h: "#ffa8b2", g: "#428030"
  };

  // 脚付き透明グラス（空色ソーダ）
  const glass = [
    ".scwbbbbbmmmds.",
    ".scwbbbmmmmmds.",
    ".scwlbmmmmmdas.",
    "..swlbmmmmdas..",
    "..sawmmmmddas..",
    "...swbmmmdas...",
    "....sawwcas....",
    ".....swcas.....",
    ".....swcas.....",
    "...wwcccaass...",
    "..sssssssssss.."
  ];

  // バニラアイス
  const scoop = [
    "..kkkff..",
    ".kkkkffv.",
    "kkkkffvv.",
    "kkkffvvu.",
    ".kuvvuuu."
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
    const bob = Math.sin(p) > 0.4 ? 1 : 0;

    // 脚付きグラスと空色ソーダ
    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(4 + i, 10 + j, r[i]);
    }

    // 泡が次々昇る
    const bubbles = [[8, 0], [11, 14], [13, 28], [10, 39]];
    for (const [bx, off] of bubbles) {
      const u = ((t * 2 + off) % N) / N;
      const by = 15 - Math.floor(u * 5);
      dot(bx, by, "w");
    }

    // 小さく沈んで揺れる白バニラアイス
    for (let j = 0; j < scoop.length; j++) {
      const r = scoop[j];
      for (let i = 0; i < r.length; i++) dot(7 + i, 5 + j + bob, r[i]);
    }

    // 上の赤いさくらんぼ一粒と緑の軸
    dot(12, 3 + bob, "h"); dot(13, 3 + bob, "r");
    dot(12, 4 + bob, "r"); dot(13, 4 + bob, "p");
    dot(13, 2 + bob, "g"); dot(14, 1 + bob, "g"); dot(15, 2 + bob, "g");

    return canvas;
  };
})();
return blue_cream_soda_8bit;
},
function(){
const berry_smoothie_8bit = (() => {
  // ベリースムージー　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#521438", m: "#862252", b: "#b83a72", l: "#e06c9e", f: "#f8b2ce",
    p: "#1c1e48", u: "#363e80", h: "#6c80cc",
    q: "#7e90b0", k: "#ccd6ea"
  };

  // 透明カップに濃い赤紫の滑らかなスムージー
  const cup = [
    ".scccwwwwcccs.",
    "scwllbbbbbmmcs",
    "scwbbbbbmmmdds",
    "scwblbbbmmmdds",
    "scwbbbbmmmddds",
    "scwbbmmmddddds",
    ".swblmmmdddds.",
    ".swbmmmddddds.",
    ".sawmmmddddds.",
    ".sawmmdddddds.",
    "..swwccccass..",
    "..ssaaaaaaas..",
    "...ssssssss..."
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

    // 太い白いストロー（背景から浮かぶ青灰の陰つき）
    for (let y = 2; y <= 8; y++) {
      const sx = 15 - Math.floor((y - 2) / 3);
      dot(sx, y, "q");
      dot(sx + 1, y, "w");
      dot(sx + 2, y, "k");
      dot(sx + 3, y, "q");
    }

    for (let j = 0; j < cup.length; j++) {
      const r = cup[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 8 + j, r[i]);
    }

    // とろみのある液面のつやがゆっくり移る
    const gx = 8 + Math.round(Math.sin(p) * 1.4);
    dot(gx, 9, "f");
    dot(gx + 1, 9, "f");

    // わずかに揺れるブルーベリー二粒
    const b1 = Math.sin(p) > 0.5 ? -1 : 0;
    const b2 = Math.cos(p + 0.6) > 0.5 ? -1 : 0;
    dot(7, 7 + b1, "h"); dot(8, 7 + b1, "u");
    dot(7, 8 + b1, "u"); dot(8, 8 + b1, "p");

    dot(10, 7 + b2, "h"); dot(11, 7 + b2, "u");
    dot(10, 8 + b2, "u"); dot(11, 8 + b2, "p");

    // ガラス側面の白ハイライト
    for (let y = 10; y <= 17; y++) dot(7, y, "w");
    return canvas;
  };
})();
return berry_smoothie_8bit;
},
function(){
const green_smoothie_8bit = (() => {
  // グリーンスムージー　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#367222", m: "#5ea634", g: "#8ed04c", l: "#c6ee84",
    k: "#6a4626", f: "#7abc38", e: "#e8f4c6", z: "#222222",
    r: "#a47a48", y: "#e0ba7a"
  };

  // 縦長の透明ガラスジャー
  const jar = [
    "...wwwccccaaa...",
    "...ssaaaaaaas...",
    "..scwllgggmmcs..",
    ".scwlgggggmmmds.",
    ".scwggggggmmdds.",
    ".scwgggggmmmdds.",
    ".scwggggmmmmdds.",
    ".scwgggmmmmmdds.",
    ".scwggmmmmdddds.",
    ".scwggmmmddddds.",
    ".scwggmmmddddds.",
    ".scwgmdddddddds.",
    "..swwccccccass..",
    "...ssaaaaaaas...",
    "....ssssssss...."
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

    // ストロー（竹色）
    for (let y = 2; y <= 7; y++) {
      const sx = 15 - Math.floor((y - 2) / 3);
      dot(sx, y, "y");
      dot(sx + 1, y, "r");
    }

    for (let j = 0; j < jar.length; j++) {
      const r = jar[j];
      for (let i = 0; i < r.length; i++) dot(4 + i, 6 + j, r[i]);
    }

    // とろりとした液面がわずかに波打つ
    for (let x = 8; x <= 15; x++) {
      const wv = Math.sin(x * 0.9 + p) > 0.35 ? 0 : 1;
      dot(x, 8 + wv, x < 12 ? "l" : "g");
    }

    // 縁のキウイ半月切り
    dot(4, 5, "k"); dot(5, 4, "k"); dot(6, 4, "k"); dot(7, 4, "k");
    dot(4, 6, "k"); dot(5, 5, "f"); dot(6, 5, "f"); dot(7, 5, "z"); dot(8, 5, "k");
    dot(5, 6, "f"); dot(6, 6, "e"); dot(7, 6, "e"); dot(8, 6, "f");
    dot(6, 7, "z"); dot(7, 7, "f"); dot(8, 7, "k");

    // ガラスを走る白い光沢
    const sy = 10 + Math.floor((0.5 + 0.5 * Math.sin(p)) * 5);
    for (let y = 9; y <= 17; y++) {
      const bright = Math.abs(y - sy) <= 1;
      dot(6, y, bright ? "w" : "c");
      if (bright) dot(7, y, "w");
    }

    return canvas;
  };
})();
return green_smoothie_8bit;
}
]);
