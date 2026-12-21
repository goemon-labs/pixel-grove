window.pixelBatch("2731-8bit",[
function(){
const champagne_flute_8bit = (() => {
  // シャンパン　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#b8a24a", m: "#e0cc6c", l: "#f8ec9e", g: "#fffcd8"
  };

  // 細長いフルートグラスと淡い金色のスパークリングワイン
  const glass = [
    ".scwwwwcs.",
    ".scwaaaws.",
    ".scwgglds.",
    ".scwlmmms.",
    ".scwlmmms.",
    ".scwlmmms.",
    ".scwlmmms.",
    ".scwlmmms.",
    ".scwlmmms.",
    ".scwmmdds.",
    "..swmmds..",
    "...swas...",
    "...swas...",
    "...swas...",
    "...swas...",
    "...swas...",
    ".wwccaass.",
    "ssssssssss"
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(7 + i, 3 + j, r[i]);
    }

    // 底の一点から途切れなくまっすぐ立ち昇る泡の筋
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % N) / N;
      const by = 12 - Math.floor(u * 7);
      dot(11 + (u > 0.5 ? 1 : 0), by, "w");
    }

    // 縁できらりと光る輝き
    if (t % 24 < 10) {
      dot(16, 3, "w");
      if (t % 24 < 5) {
        dot(15, 3, "w"); dot(17, 3, "w");
        dot(16, 2, "w"); dot(16, 4, "w");
      }
    }

    // 細身の白ハイライト
    for (let y = 5; y <= 11; y++) dot(9, y, "w");
    return canvas;
  };
})();
return champagne_flute_8bit;
},
function(){
const ochoko_sake_8bit = (() => {
  // おちょこの日本酒　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#6f80a2", b: "#a2b2ce", c: "#d0daec", d: "#eef2f9", w: "#ffffff",
    k: "#2048a4", m: "#467ae0",
    s: "#cfe4fa"
  };

  // 白磁のおちょこと底に透ける青い二重丸（蛇の目模様）
  const cup = [
    "...wwwdddddcccb...",
    "..wdcbddddddcbda..",
    ".wdcbddmmmmddcbda.",
    "wdcbdmddkkddmdcbda",
    "wdcsmdkdwwdkdmcbda",
    "wdcsmdkdwwdkdmcbda",
    ".wdcbmddkkddmcbaa.",
    "..wddccmmmmccbaa..",
    "..wwddcccbbbbbaa..",
    "...wddcccbbbbba...",
    "...ddcccbbbbba....",
    "....cccbbbbba.....",
    ".....bbbbbaa......",
    "......aaaaa......."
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
    const sw = Math.sin(p) > 0.5 ? 1 : (Math.sin(p) < -0.5 ? -1 : 0);

    for (let j = 0; j < cup.length; j++) {
      const r = cup[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // 透明な液面の細かな波打ちで青い二重丸がゆらりと揺れて戻る
    if (sw !== 0) {
      dot(10 + sw, 8, "k");
      dot(11 + sw, 8, "w");
      dot(10, 7, "m");
    }

    // 液面のきらめき
    const gx = 7 + (Math.cos(p) > 0.2 ? 1 : 0);
    dot(gx, 8, "w");
    if (Math.sin(p) > 0) dot(13, 7, "w");
    else dot(8, 9, "s");

    return canvas;
  };
})();
return ochoko_sake_8bit;
},
function(){
const masu_sake_8bit = (() => {
  // 升酒　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#82582f", b: "#ad7e48", c: "#d6ac6e", d: "#eece94", e: "#fae4b8",
    s: "#6080a4", q: "#9ec0dc", l: "#d6eaf8", w: "#ffffff"
  };

  // 白木の四角い升（きっちり直線と角の陰で箱の形を明確化）
  const base = [
    ".....wwllqqs.....",
    "....wllqqqqqs....",
    "....scwlqqqas....",
    "....scwlqqqas....",
    "...dacwlqqqasb...",
    "..deecwlqqqasbb..",
    ".edddccwllqbbbbe.",
    ".eddddddcebbbbba.",
    ".dccccccdebbbbba.",
    ".dccccccdebbbbba.",
    ".dcccddddebbbaba.",
    ".dccccccdebbbbba.",
    ".dccccccdebbbbba.",
    "...ccddddebbba...",
    ".....cccdeba.....",
    ".......aaa......."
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
    const lift = Math.sin(p) > 0.35 ? -1 : 0;

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }
    // 木箱の下縁をすっきり閉じる
    dot(4, 17, "c"); dot(5, 17, "b"); dot(6, 17, "a"); dot(7, 17, "a"); dot(8, 17, "a");
    dot(9, 18, "a"); dot(10, 18, "a"); dot(11, 18, "a"); dot(12, 18, "a");
    dot(13, 17, "a"); dot(14, 17, "a"); dot(15, 17, "a"); dot(16, 17, "a");
    // 角の組み継ぎ（縦線）
    for (let y = 11; y <= 17; y++) dot(10, y, y % 2 === 0 ? "a" : "c");

    // 縁まで満ちて盛り上がった液面がわずかに揺れる
    for (let x = 8; x <= 13; x++) {
      dot(x, 3 + (x >= 9 && x <= 12 ? lift : 0), x < 12 ? "w" : "l");
    }
    for (let y = 5; y <= 9; y++) dot(7, y, "w");

    // 透明な一滴が升へ光って落ちる
    const dy = 5 + Math.floor(((t + 10) % N) / N * 5);
    dot(13, dy, "w");
    dot(13, dy + 1, "q");

    return canvas;
  };
})();
return masu_sake_8bit;
},
function(){
const highball_glass_8bit = (() => {
  // ハイボール　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#a66c16", m: "#d69826", g: "#f4c648", y: "#ffec92",
    i: "#a2cde4", j: "#d8f0fa",
    r: "#ce9412", l: "#f8d630", p: "#fff494"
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

    // 右の厚手ガラス取っ手
    for (let y = 6; y <= 17; y++) {
      if (y === 6 || y === 17) {
        dot(16, y, "c"); dot(17, y, "c"); dot(18, y, "a");
      } else if (y === 7 || y === 16) {
        dot(17, y, "w"); dot(18, y, "a"); dot(19, y, "s");
      } else {
        dot(18, y, "c"); dot(19, y, "s");
      }
    }

    // 厚手ジョッキと淡い琥珀の炭酸酒
    for (let y = 3; y <= 21; y++) {
      const x0 = 4;
      const x1 = 15;
      for (let x = x0; x <= x1; x++) {
        if (y === 3) {
          dot(x, y, x < 10 ? "w" : "c");
        } else if (y === 21) {
          if (x > x0 && x < x1) dot(x, y, "s");
        } else if (y === 20) {
          dot(x, y, x === x0 || x === x1 ? "s" : (x < 9 ? "w" : "a"));
        } else if (y === 19) {
          dot(x, y, x === x0 ? "c" : (x === x1 ? "s" : (x % 2 === 0 ? "w" : "a")));
        } else if (x === x0) {
          dot(x, y, "c");
        } else if (x === x1) {
          dot(x, y, "s");
        } else if (y === 4) {
          dot(x, y, x < 10 ? "w" : "c");
        } else if (y === 5) {
          dot(x, y, "y");
        } else {
          let col = "m";
          if (x >= x1 - 2 || y >= 17) col = "d";
          else if (x <= x0 + 2) col = y > 9 && y < 15 ? "y" : "g";
          dot(x, y, col);
        }
      }
    }

    // 上下に揺れるくし切りレモンと角氷
    const b1 = Math.round(Math.sin(p) * 0.7);
    const b2 = Math.round(Math.cos(p) * 0.7);
    // レモン
    dot(11, 6 + b2, "r"); dot(12, 6 + b2, "l"); dot(13, 6 + b2, "r");
    dot(11, 7 + b2, "p"); dot(12, 7 + b2, "p"); dot(13, 7 + b2, "l");
    dot(11, 8 + b2, "l"); dot(12, 8 + b2, "r");
    // 角氷
    dot(6, 7 + b1, "w"); dot(7, 7 + b1, "j"); dot(6, 8 + b1, "j"); dot(7, 8 + b1, "i");
    dot(8, 11 + b2, "w"); dot(9, 11 + b2, "j"); dot(8, 12 + b2, "j"); dot(9, 12 + b2, "i");

    // 勢いよく立ち昇る細かい泡
    const bubbles = [[6, 0], [10, 8], [12, 16], [8, 24], [13, 32], [7, 40]];
    for (const [bx, off] of bubbles) {
      const u = ((t * 2 + off) % N) / N;
      const by = 18 - Math.floor(u * 12);
      dot(bx, by, "w");
    }

    // 縦の白ハイライト
    for (let y = 5; y <= 18; y++) dot(5, y, "w");
    return canvas;
  };
})();
return highball_glass_8bit;
},
function(){
const mojito_cocktail_8bit = (() => {
  // モヒート　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#587a9e", a: "#8fb6d6", c: "#c8e4f6", w: "#ffffff",
    i: "#92c4d6", j: "#d2eefc",
    d: "#1a5e2a", m: "#30923e", g: "#5ec656", l: "#9ee884",
    r: "#226824", k: "#52b234", f: "#a8e468", e: "#e4f8be"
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
    const sway = Math.sin(p) > 0.45 ? 1 : 0;

    // 背の高い透明グラスと砕いた氷・透明ソーダ
    for (let y = 6; y <= 21; y++) {
      const hw = y > 17 ? 4 : 5;
      const x0 = 11 - hw;
      const x1 = 11 + hw;
      for (let x = x0; x <= x1; x++) {
        if (y === 6) {
          dot(x, y, x < 12 ? "w" : "a");
        } else if (y === 21) {
          if (x > x0 && x < x1) dot(x, y, "s");
        } else if (y === 20) {
          dot(x, y, x === x0 || x === x1 ? "s" : (x < 10 ? "w" : "a"));
        } else if (x === x0) {
          dot(x, y, "a");
        } else if (x === x1) {
          dot(x, y, "s");
        } else {
          const cell = (x * 7 + y * 13) % 5;
          dot(x, y, cell === 0 ? "w" : (cell < 3 ? "j" : (cell === 3 ? "c" : "i")));
        }
      }
    }

    // グラス内のライムとミント葉
    dot(12, 14, "r"); dot(13, 14, "k"); dot(12, 15, "f"); dot(13, 15, "e"); dot(13, 16, "r");
    dot(8, 12, "g"); dot(9, 11, "m"); dot(9, 12, "d");
    dot(11, 10, "l"); dot(12, 10, "m"); dot(11, 11, "g");

    // 炭酸の泡がミントの間をすり抜けて昇る
    const bubbles = [[9, 0], [11, 12], [13, 24], [8, 34], [12, 42]];
    for (const [bx, off] of bubbles) {
      const u = ((t * 2 + off) % N) / N;
      const by = 19 - Math.floor(u * 12);
      dot(bx, by, "w");
    }

    // 上のライム輪切り（濃い緑皮をくっきり）とミント葉
    dot(14, 5, "r"); dot(15, 5, "r"); dot(16, 5, "r");
    dot(13, 6, "r"); dot(14, 6, "e"); dot(15, 6, "f"); dot(16, 6, "r");
    dot(14, 7, "f"); dot(15, 7, "e"); dot(16, 7, "r");
    dot(14, 8, "r"); dot(15, 8, "r");

    dot(7 + sway, 3, "l"); dot(8 + sway, 3, "g"); dot(9 + sway, 4, "m");
    dot(6, 4, "g"); dot(7, 4, "m"); dot(8, 5, "d");
    dot(10, 3 + sway, "l"); dot(11, 3 + sway, "g"); dot(10, 4, "m"); dot(9, 5, "g");

    // 左縦のガラスハイライト
    for (let y = 8; y <= 19; y++) dot(7, y, "w");
    return canvas;
  };
})();
return mojito_cocktail_8bit;
},
function(){
const tropical_cocktail_8bit = (() => {
  // トロピカルカクテル　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    r: "#a41a28", b: "#e03436", o: "#ee7a1c", n: "#fcae30", y: "#fcd83e", l: "#fff494",
    p: "#c28618", g: "#f8ce3e", f: "#ffee8c",
    m: "#ce2c72", k: "#fc74ac", t: "#34bac6", u: "#a67542"
  };

  // 脚付きの丸い透明グラス（下から赤・橙・黄の三層）
  const glass = [
    ".scwllyyyynns.",
    ".scwlyyyyynnns",
    ".scwnnnnnnooos",
    "..swnnnnnooos.",
    "..sawbbbbbrrs.",
    "...swbbbbrrs..",
    "....sawwcas...",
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
    const spin = Math.floor((t / N) * 6) % 3;
    const cols = ["k", "t", "m"];

    // 傘の柄（グラス奥側）
    dot(8, 8, "u"); dot(8, 9, "u"); dot(9, 10, "u"); dot(9, 11, "u");

    // 脚付きグラスと三層ドリンク
    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(4 + i, 10 + j, r[i]);
    }
    const wx = 8 + Math.round(Math.sin((t / N) * Math.PI * 2) * 1.4);
    dot(wx, 10, "w"); dot(wx + 1, 10, "l");

    // パイナップル片（右縁）
    dot(17, 7, "f"); dot(18, 7, "g");
    dot(16, 8, "f"); dot(17, 8, "g"); dot(18, 8, "p");
    dot(16, 9, "g"); dot(17, 9, "g"); dot(18, 9, "p");
    dot(17, 10, "p");

    // 小さな紙傘（くるりと色が回る・柄がグラスにしっかり接続）
    dot(7, 3, "u");
    dot(6, 4, cols[spin]); dot(7, 4, cols[(spin + 1) % 3]); dot(8, 4, cols[(spin + 2) % 3]);
    dot(5, 5, cols[spin]); dot(6, 5, cols[spin]); dot(7, 5, cols[(spin + 1) % 3]); dot(8, 5, cols[(spin + 2) % 3]); dot(9, 5, cols[(spin + 2) % 3]);
    dot(4, 6, cols[spin]); dot(5, 6, cols[(spin + 1) % 3]); dot(6, 6, cols[(spin + 1) % 3]); dot(7, 6, cols[(spin + 2) % 3]); dot(8, 6, cols[(spin + 2) % 3]); dot(9, 6, cols[spin]);
    dot(7, 7, "u"); dot(8, 8, "u"); dot(8, 9, "u"); dot(9, 10, "u");

    // ガラス側面の縦ハイライト
    for (let y = 11; y <= 14; y++) dot(6, y, "w");
    return canvas;
  };
})();
return tropical_cocktail_8bit;
},
function(){
const martini_cocktail_8bit = (() => {
  // マティーニ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    u: "#ac8456", k: "#e2c086",
    d: "#345c22", g: "#629234", l: "#98c456",
    r: "#d63034", h: "#fc7e78"
  };

  // 逆三角形の脚付きカクテルグラス
  const glass = [
    "scccccwwwwwwwwcccs",
    ".scwllwwwwwwwwcas.",
    "..scwllwwcccwcas..",
    "...scwlwcccccas...",
    "....scwcccccas....",
    ".....scwcccas.....",
    "......scwcas......",
    ".......swas.......",
    ".......swas.......",
    ".......swas.......",
    ".......swas.......",
    ".......swas.......",
    ".......swas.......",
    ".....wwccaass.....",
    "....ssssssssss...."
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
    const tilt = Math.sin(p) > 0.4 ? 1 : (Math.sin(p) < -0.4 ? -1 : 0);

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 6 + j, r[i]);
    }

    // 静かに左右へ傾いて戻る液面
    for (let x = 6; x <= 17; x++) {
      const side = x < 12 ? -tilt : tilt;
      if (side > 0) dot(x, 7, "w");
      else if (side < 0) dot(x, 7, "a");
    }

    // 串に刺した緑のオリーブ一粒と赤ピーマン
    dot(15, 3, "k"); dot(16, 3, "u");
    dot(14, 4, "u"); dot(13, 5, "u");
    dot(11, 6, "l"); dot(12, 6, "g"); dot(13, 6, "d");
    dot(10, 7, "r"); dot(11, 7, "h"); dot(12, 7, "g"); dot(13, 7, "d");
    dot(11, 8, "g"); dot(12, 8, "d");
    dot(12, 5, "u");

    // グラス縁のきらり
    if (t % 24 < 9) {
      dot(3, 6, "w");
      dot(2, 6, "w"); dot(4, 6, "w"); dot(3, 5, "w"); dot(3, 7, "w");
    }

    return canvas;
  };
})();
return martini_cocktail_8bit;
},
function(){
const whiskey_rocks_8bit = (() => {
  // ウイスキーロック　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#60260c", m: "#964412", o: "#ce721e", g: "#f4b248",
    i: "#8cb4d0", j: "#cde8f8", k: "#e6d8c0"
  };

  // 底の厚い透明ロックグラスと深い琥珀色のウイスキー
  const glass = [
    ".scccwwwwwwwwcccs.",
    "scwaccccccccccaaws",
    "scwaccccccccccaaws",
    "scwgooooooooommdds",
    "scwogggggmmmmmmdds",
    "scwogmmmggggmmmdds",
    "scwogmmmmmmmmmddds",
    "scwommmmmmmmmmddds",
    "scwommmmdddddmmdds",
    "scwawwogggoowwaaws",
    ".sawwccaaaaacccas.",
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
    const by = Math.sin(p) > 0.45 ? 1 : 0;

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 大きく丸く削った氷一個（上半分は透明な青白、下は琥珀色が透ける丸球）
    const rot = Math.sin(p) > 0.3 ? 1 : (Math.sin(p) < -0.3 ? -1 : 0);
    const ice = [
      "..wwjj..",
      ".wwjjji.",
      "wwjjjjii",
      "jjkkkkii",
      ".kgggii.",
      "..ggoo.."
    ];
    for (let j = 0; j < ice.length; j++) {
      const r = ice[j];
      for (let i = 0; i < r.length; i++) dot(7 + i, 6 + j + by, r[i]);
    }
    // 氷内部の光沢がゆっくり回る
    dot(9 + rot, 7 + by, "w");
    dot(10 + rot, 8 + by, "w");

    // 琥珀色の反射光が揺らめく厚底
    const gx = 8 + Math.round(Math.sin(p) * 2.2);
    dot(gx, 14, "g"); dot(gx + 1, 14, "g");

    // 左縦のガラスハイライト
    for (let y = 7; y <= 14; y++) dot(4, y, "w");
    return canvas;
  };
})();
return whiskey_rocks_8bit;
},
function(){
const plum_wine_glass_8bit = (() => {
  // 梅酒ロック　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9cc0de", c: "#d4ecfc", w: "#ffffff",
    d: "#a46412", m: "#d69422", g: "#f4c642", y: "#ffee8e",
    i: "#9ac8e0", j: "#d6eefc",
    u: "#20461e", v: "#447e2c", l: "#86be4e"
  };

  // 丸底の透明グラスと黄金色の梅酒
  const glass = [
    "..scccwwwwcccs..",
    ".scwaaaaaaaaaws.",
    ".scwgyyyyyyggcs.",
    "scwgggggggggmmcs",
    "scwggggggggmmmds",
    "scwygggggggmmdds",
    "scwgggggggmmmdds",
    "scwggggggmmmddds",
    "scwgggggmmmdddds",
    ".swggggmmmdddds.",
    ".sawggmmmddddas.",
    "..swwccccccass..",
    "...ssaaaaaass...",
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

    for (let j = 0; j < glass.length; j++) {
      const r = glass[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 4 + j, r[i]);
    }

    // 液面に静かに広がる明るい光の輪
    const ph = Math.floor((t / N) * 3) % 3;
    if (ph === 0) {
      dot(10, 6, "w"); dot(11, 6, "y");
    } else if (ph === 1) {
      dot(9, 6, "w"); dot(12, 6, "w");
    } else {
      dot(8, 6, "y"); dot(13, 6, "y");
    }

    // 底に沈むふっくら丸い濃い緑の青梅一粒（かすかに揺れる）
    const ux = 10 + (Math.sin(p) > 0.45 ? 1 : 0);
    dot(ux, 11, "l"); dot(ux + 1, 11, "v");
    dot(ux - 1, 12, "v"); dot(ux, 12, "l"); dot(ux + 1, 12, "v"); dot(ux + 2, 12, "u");
    dot(ux - 1, 13, "v"); dot(ux, 13, "v"); dot(ux + 1, 13, "u"); dot(ux + 2, 13, "u");
    dot(ux, 14, "u"); dot(ux + 1, 14, "u");

    // 浮かぶ角氷
    const by = Math.sin(p) > 0.4 ? 1 : 0;
    dot(6, 7 + by, "w"); dot(7, 7 + by, "j"); dot(8, 7 + by, "i");
    dot(6, 8 + by, "j"); dot(7, 8 + by, "i"); dot(8, 8 + by, "s");

    // 左縦の白ハイライト
    for (let y = 7; y <= 13; y++) dot(5, y, "w");
    return canvas;
  };
})();
return plum_wine_glass_8bit;
},
function(){
const energy_drink_can_8bit = (() => {
  // エナジードリンク　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#1c1e2a", b: "#303444", c: "#4e546a", d: "#7a829c",
    s: "#768094", m: "#b0bcd0", l: "#e0e8f6", w: "#ffffff",
    g: "#449c1a", n: "#84e026", y: "#d2ff56",
    p: "#2c94ee", q: "#74d4ff", f: "#e8fcff"
  };

  // 黒い細身のアルミ缶と黄緑の稲妻風帯模様（文字なし）
  const can = [
    "..wwllmmss..",
    ".wlwllmmsss.",
    ".sllllmmsss.",
    ".dcbcccbbba.",
    ".dcynnnngba.",
    ".dcbcccbbba.",
    ".dcbccynbaa.",
    ".dcbcyynbaa.",
    ".dcbcyynnba.",
    ".dcbccynbaa.",
    ".dcbcyynbaa.",
    ".dcbcynbaaa.",
    ".dcbcccbbba.",
    ".dcynnnngba.",
    ".wlwllmmsss.",
    "..ssmmmsss.."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const jx = (t % 8 === 1 || t % 12 === 5) ? 1 : (t % 8 === 3 ? -1 : 0);
    const jy = (t % 10 === 2) ? -1 : 0;

    for (let j = 0; j < can.length; j++) {
      const r = can[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + jx, 6 + j + jy, r[i]);
    }
    // プルタブと開いた飲み口
    dot(9 + jx, 6 + jy, "a"); dot(10 + jx, 6 + jy, "a");
    dot(12 + jx, 5 + jy, "w"); dot(13 + jx, 5 + jy, "m");

    // 飲み口から弾ける青い炭酸の泡
    const bubbles = [[9, 0], [11, 16], [10, 32], [13, 24]];
    for (const [bx, off] of bubbles) {
      const u = ((t + off) % N) / N;
      const by = 5 - Math.floor(u * 3);
      if (by < 2) continue;
      dot(bx + jx, by, u < 0.5 ? "f" : "q");
      if (u > 0.6 && bx + 1 + jx < 22) dot(bx + 1 + jx, by, "p");
    }

    return canvas;
  };
})();
return energy_drink_can_8bit;
}
]);
