window.pixelBatch("2701-8bit",[
function(){
const espresso_shot_8bit = (() => {
  // エスプレッソ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#6f80a1", b: "#9eb0cd", c: "#cfd9ec", d: "#eef2f9", w: "#ffffff",
    e: "#38180e", r: "#6e3618", m: "#a86428", g: "#dca048", y: "#fae098",
    t: "#94a7c4", s: "#dce7f6"
  };

  // 白磁デミタスカップ（右取っ手つき・青灰の陰で明るい背景でもくっきり）
  const cup = [
    "...wwwccccbbb...",
    "..wwdeerrrbbcb..",
    ".wwderrgmgredb..",
    ".wdcergmmgredb..",
    ".wwdeerrrrredb..",
    "..ddwccccbbbba..",
    "..wwddcccbbbaab.",
    "..wwddcccbbbaa.b",
    "..dwddcccbbbaa.b",
    "..dwddcccbbbaab.",
    "...wddcccbbbab..",
    "...dwcccbbbba...",
    "....ccbbbbba....",
    ".....aaaaaa....."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;

    // くるりと昇る細い白い湯気（細く柔らかく表現）
    const curve = [0, 1, 1, 0, -1, -1];
    const sh = Math.floor((t / N) * 6);
    for (let i = 0; i < 5; i++) {
      const py = 7 - i;
      if (py < 2) continue;
      const dx = curve[(i + sh) % curve.length];
      const px = 9 + dx;
      dot(px, py, i < 3 ? "w" : "s");
      if (i % 2 === 0) dot(px - 1, py, "t");
      else dot(px + 1, py, "t");
    }

    paint(cup, 3, 7);

    // 黄金色のクレマのつやがわずかに揺れる
    const gx = 7 + Math.round(Math.sin(p) * 1.2);
    const gy = 9 + (Math.cos(p * 2) > 0.4 ? 1 : 0);
    dot(gx, gy, "y");
    dot(gx + 1, gy, "g");
    dot(10, 10, Math.sin(p) > 0 ? "g" : "m");
    dot(8, 10, "m");
    dot(12, 9, Math.cos(p) > 0.3 ? "m" : "r");

    return canvas;
  };
})();
return espresso_shot_8bit;
},
function(){
const latte_art_cup_8bit = (() => {
  // ラテアート　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#4d7062", b: "#7ca290", c: "#a8ceb8", d: "#d4ecde", e: "#eef8f2",
    r: "#683c20", l: "#966036", m: "#b67e4e",
    f: "#dfd6c4", w: "#fffdf6",
    t: "#8da1bf", s: "#d8e4f5"
  };

  // 広口の淡い緑の陶器カップ
  const cup = [
    "...eeecccbbbbb...",
    "..edrrllllllrdc..",
    ".edrllllllllmrdb.",
    ".edrllllllllmrdb.",
    ".edrllllllllmrdb.",
    "..edrrllllllrdc..",
    "..ddccbbbbbbbaa..",
    ".eeccbbbbbbbbaab.",
    ".edccbbbbbbbbaa.b",
    "..dccbbbbbbbbaab.",
    "..dccbbbbbbbbaa..",
    "...ccbbbbbbbaa...",
    "....bbbbbbbaa....",
    ".....aaaaaaa....."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;

    // ゆっくりほどける温かな白い湯気（S字の柔らかな二筋）
    const curve = [0, 1, 0, -1, 0];
    const sh = Math.floor((t / N) * 5);
    for (let k = 0; k < 2; k++) {
      const bx = k === 0 ? 7 : 12;
      for (let i = 0; i < 4; i++) {
        const py = 6 - i;
        if (py < 2) continue;
        const px = bx + curve[(i + sh + k * 2) % curve.length];
        dot(px, py, i < 2 ? "w" : "s");
        dot(px + (k === 0 ? -1 : 1), py, "t");
      }
    }

    paint(cup, 2, 7);

    // 白い木の葉（ロゼッタ）模様の泡アート（かすかに揺れる）
    const sw = Math.sin(p) > 0.55 ? 1 : (Math.sin(p) < -0.55 ? -1 : 0);
    // 先端のハート芽
    dot(9 + sw, 8, "w");
    // 上段の葉対
    dot(7 + sw, 9, "w"); dot(8 + sw, 9, "w"); dot(9, 9, "r"); dot(10 + sw, 9, "w"); dot(11 + sw, 9, "w");
    // 中段の葉対
    dot(6, 10, "f"); dot(7, 10, "w"); dot(8, 10, "w"); dot(9, 10, "r"); dot(10, 10, "w"); dot(11, 10, "w"); dot(12, 10, "f");
    // 茎と下葉
    dot(8, 11, "w"); dot(9, 11, "f"); dot(10, 11, "w");
    dot(9, 12, "w");

    return canvas;
  };
})();
return latte_art_cup_8bit;
},
function(){
const matcha_latte_8bit = (() => {
  // 抹茶ラテ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9cc0de", c: "#d4ecfb", w: "#ffffff",
    d: "#205426", m: "#367e36", g: "#5aa644", l: "#8ece60",
    p: "#76a86e", q: "#a6cf9a",
    k: "#b8c7dc", n: "#dde6f2", v: "#f4f7fb",
    i: "#7eb6d8", j: "#cceaf8"
  };

  // 丸グラスの枠（上：抹茶、下：ミルク）
  const glass = [
    "..scccwwwwcccs..",
    ".scwaaaaaaaaaws.",
    ".scglgggggggmcs.",
    "scwllgggggggmdcs",
    "scwggggggggmmdas",
    "scwggggggmmmddas",
    "scwgggmggggmdcas",
    "scwggggmmmmmdcas",
    "scwpqqppqqpqqcas",
    "scwqvvvnnvnkkcas",
    "scwvvvnnnnkkkaas",
    ".swvvvnnnnkkaas.",
    ".sawvvnnnkkkaas.",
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
      for (let i = 0; i < r.length; i++) dot(3 + i, 3 + j, r[i]);
    }

    // 境界の緑がふわりと揺れてミルクになじむ
    for (let x = 6; x <= 15; x++) {
      const u = (x - 10.5) / 5;
      const sy = 11 + Math.round(Math.sin(u * 3.0 + p) * 0.9);
      dot(x, sy - 1, x < 11 ? "m" : "d");
      dot(x, sy, (x + Math.floor(t / 12)) % 2 === 0 ? "p" : "q");
      if (sy + 1 <= 13) dot(x, sy + 1, x < 10 ? "v" : (x < 13 ? "n" : "k"));
    }

    // 浮かぶ角氷ふたつ（下・右に濃い青灰影を添えてくっきり）
    const b1 = Math.round(Math.sin(p) * 0.6);
    const b2 = Math.round(Math.cos(p + 0.8) * 0.6);
    dot(6, 6 + b1, "w"); dot(7, 6 + b1, "j"); dot(8, 6 + b1, "s");
    dot(6, 7 + b1, "j"); dot(7, 7 + b1, "i"); dot(8, 7 + b1, "d");
    dot(6, 8 + b1, "s"); dot(7, 8 + b1, "s");

    dot(12, 6 + b2, "w"); dot(13, 6 + b2, "j"); dot(14, 6 + b2, "s");
    dot(12, 7 + b2, "j"); dot(13, 7 + b2, "i"); dot(14, 7 + b2, "d");
    dot(12, 8 + b2, "s"); dot(13, 8 + b2, "s");

    // ガラス側面の縦ハイライト
    for (let y = 8; y <= 14; y++) dot(5, y, "w");
    return canvas;
  };
})();
return matcha_latte_8bit;
},
function(){
const iced_coffee_8bit = (() => {
  // アイスコーヒー　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#5e80a4", a: "#9ac0df", c: "#d4ecfc", w: "#ffffff",
    d: "#24120c", b: "#422012", m: "#68361a", r: "#965426",
    i: "#8cb0ca", j: "#c4e0f2", o: "#a6764c",
    k: "#282634", g: "#5a5a70"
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

    // 背後の細い黒ストロー（真っすぐ斜め上へ）
    dot(15, 2, "k");
    dot(14, 3, "k"); dot(15, 3, "g");
    dot(14, 4, "k");
    dot(13, 5, "k"); dot(14, 5, "g");

    // 背の高い透明グラスと濃い黒茶のアイスコーヒー
    for (let y = 6; y <= 21; y++) {
      const hw = y > 18 ? 4 : 5;
      const x0 = 11 - hw;
      const x1 = 11 + hw;
      for (let x = x0; x <= x1; x++) {
        if (y === 6) {
          dot(x, y, x < 12 ? "w" : "c");
        } else if (y === 21) {
          if (x > x0 && x < x1) dot(x, y, "s");
        } else if (y === 20) {
          dot(x, y, x === x0 || x === x1 ? "s" : (x < 10 ? "w" : "a"));
        } else if (x === x0) {
          dot(x, y, y < 18 ? "c" : "a");
        } else if (x === x1) {
          dot(x, y, "s");
        } else if (y === 7) {
          dot(x, y, x < 10 ? "w" : (x < 14 ? "c" : "a"));
        } else {
          let col = "b";
          if (x >= x1 - 2 || y >= 18) col = "d";
          else if (x <= x0 + 2) col = y > 11 && y < 16 ? "r" : "m";
          dot(x, y, col);
        }
      }
    }

    // グラス内のストロー
    for (let y = 8; y <= 17; y++) {
      const sx = 12 - Math.floor((y - 8) / 4);
      dot(sx, y, "d");
    }

    // 前面ガラス縁と連続するストロー
    for (let x = 7; x <= 15; x++) dot(x, 6, x < 12 ? "w" : "c");
    dot(13, 6, "k");
    dot(13, 7, "k");

    // 角氷三つ（小さく揺れてぶつかる）
    const b1 = Math.round(Math.sin(p) * 0.7);
    const b2 = Math.round(Math.cos(p + 1.0) * 0.7);
    const b3 = Math.round(Math.sin(p + 2.2) * 0.7);
    dot(7, 9 + b1, "w"); dot(8, 9 + b1, "j");
    dot(7, 10 + b1, "j"); dot(8, 10 + b1, "i");
    dot(12, 8 + b2, "w"); dot(13, 8 + b2, "j");
    dot(12, 9 + b2, "j"); dot(13, 9 + b2, "i");
    dot(9, 13 + b3, "j"); dot(10, 13 + b3, "o");
    dot(9, 14 + b3, "o"); dot(10, 14 + b3, "m");

    // 縦の白ハイライト
    for (let y = 8; y <= 19; y++) dot(7, y, "w");
    for (let y = 10; y <= 15; y += 2) dot(8, y, "c");

    // グラス外側を滑る水滴一粒（くっきり見える位置）
    const dy = 9 + Math.floor(((t + 16) % N) / N * 10);
    dot(15, dy, "w");
    dot(15, dy + 1, "c");
    dot(16, dy + 1, "s");
    if (dy > 10) dot(15, dy - 2, "a");

    return canvas;
  };
})();
return iced_coffee_8bit;
},
function(){
const cold_brew_bottle_8bit = (() => {
  // コールドブリュー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6282a6", a: "#a0c4e2", c: "#d8eefc", w: "#ffffff",
    k: "#262632", g: "#4c4e62", h: "#80849c",
    d: "#2a120a", b: "#4c2210", m: "#7e3d18", r: "#b66626", y: "#e29642"
  };

  // 丸みのある透明ガラス瓶と黒い栓
  const base = [
    "....hgk.....",
    "....hggk....",
    "....hggk....",
    "...wcaaaS...",
    "....wcab....",
    "....wcas....",
    "...wcawcs...",
    "..wcwyyrrs..",
    ".wcyyrmmmbs.",
    ".wcmbbbbdds.",
    ".wcbbbbbdds.",
    ".wcbbbbbdds.",
    ".wcbbbdddds.",
    ".wcbddddddS.",
    "..wccaaass..",
    "...ssssss..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    if (k === "S") k = "s";
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(5 + i, 3 + j, r[i]);
    }

    // 瓶内の琥珀から濃茶へ透ける液面が波打つ
    for (let x = 7; x <= 14; x++) {
      const u = (x - 10.5) / 4;
      const wv = Math.round(Math.sin(u * 3.5 + p) * 0.6);
      const ly = 10 + wv;
      if (x >= 8 && x <= 13) {
        dot(x, ly, x < 12 ? "y" : "r");
        dot(x, ly + 1, x < 11 ? "r" : "m");
      }
    }

    // 肩を滑らかに移る白い光沢
    const sx = 8 + Math.round(Math.sin(p) * 1.1);
    dot(sx, 10, "w");
    dot(sx - 1, 11, "w");
    dot(7, 13, "w");
    dot(7, 14, "w");
    dot(7, 15, "c");

    // 琥珀色の反射光
    dot(8, 17, "w"); dot(9, 17, "w"); dot(10, 17, "c");
    return canvas;
  };
})();
return cold_brew_bottle_8bit;
},
function(){
const cafe_mocha_8bit = (() => {
  // カフェモカ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#9fc2df", c: "#d4ecfc", w: "#ffffff",
    d: "#361810", b: "#5c2d1a", m: "#8e522e", l: "#c2946c", k: "#ebd6ba",
    p: "#8898b8", q: "#c4d0e4", f: "#f4f2ee", r: "#764226",
    t: "#8da1bf"
  };

  // 白ホイップ＋ココア粉＋層の見える耐熱グラス（右取っ手つき）
  const mug = [
    "......wp........",
    ".....wffp.......",
    "....wffrqpp.....",
    "...wfrfqffqp....",
    "..pffqffrffqp...",
    ".pffrfqfffrqqp..",
    "scccwwwwwwcccs..",
    "scwkkkllllkwas..",
    "scwllmmmmmbbas..",
    "scwmmmmbbbbdcs..",
    "scwbbbbbbbddas..",
    "scwbbbbbbdddas..",
    "scwbbbddddddas..",
    ".swbdddddddds...",
    ".saawwccccass...",
    "..ssaaaaaaas...."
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

    // 縁の横から立ち上る柔らかなS字湯気
    const curve = [0, 1, 0, -1, 0];
    const sh = Math.floor((t / N) * 5);
    for (let i = 0; i < 5; i++) {
      const py = 9 - i;
      if (py < 3) continue;
      const px = 4 + curve[(i + sh) % curve.length];
      dot(px, py, i < 3 ? "w" : "c");
      dot(px - 1, py, "t");
    }

    // グラス＋ホイップ本体
    for (let j = 0; j < mug.length; j++) {
      const r = mug[j];
      for (let i = 0; i < r.length; i++) dot(4 + i, 5 + j, r[i]);
    }
    // 丸くくっきりした透明グラスの右取っ手
    dot(18, 12, "c"); dot(19, 12, "a");
    dot(19, 13, "c"); dot(20, 13, "s");
    dot(19, 14, "a"); dot(20, 14, "s");
    dot(19, 15, "a"); dot(20, 15, "s");
    dot(18, 16, "a"); dot(19, 16, "s");

    // 縦の白ハイライト
    for (let y = 12; y <= 17; y++) dot(6, y, "w");

    // ホイップの頂点のつやがわずかに移る
    const gx = 9 + Math.round(Math.sin(p) * 1.1);
    dot(gx, 7, "w");
    dot(gx + 1, 8, "w");
    return canvas;
  };
})();
return cafe_mocha_8bit;
},
function(){
const iced_chai_latte_8bit = (() => {
  // アイスチャイ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#6080a4", a: "#a0c4e0", c: "#d6ecfc", w: "#ffffff",
    d: "#8e5a34", m: "#bc8450", l: "#dfa872", f: "#f6d6a6",
    i: "#9ac2de", j: "#d0ebf9",
    b: "#5e2a16", r: "#924822", o: "#c46e38",
    p: "#5c2e18"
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
    const shift = Math.sin(p) > 0.5 ? 1 : 0;

    // 飛び出たシナモン棒（奥側）
    dot(15, 2, "o"); dot(16, 2, "b");
    dot(14, 3, "o"); dot(15, 3, "r");
    dot(13, 4, "o"); dot(14, 4, "r"); dot(15, 4, "b");
    dot(12 + shift, 5, "o"); dot(13 + shift, 5, "r");
    dot(12, 6, "o"); dot(13, 6, "r");

    // 透明グラスとシナモン色のスパイスミルクティー
    for (let y = 6; y <= 19; y++) {
      const hw = y > 16 ? 4 : 5;
      const x0 = 10 - hw;
      const x1 = 10 + hw;
      for (let x = x0; x <= x1; x++) {
        if (y === 6) {
          dot(x, y, x < 11 ? "w" : "c");
        } else if (y === 19) {
          if (x > x0 && x < x1) dot(x, y, "s");
        } else if (y === 18) {
          dot(x, y, x === x0 || x === x1 ? "s" : (x < 9 ? "w" : "a"));
        } else if (x === x0) {
          dot(x, y, "c");
        } else if (x === x1) {
          dot(x, y, "s");
        } else if (y === 7) {
          dot(x, y, x < 11 ? "f" : "l");
        } else {
          let col = "m";
          if (x >= x1 - 2 || y >= 16) col = "d";
          else if (x <= x0 + 2) col = y < 10 ? "f" : "l";
          dot(x, y, col);
        }
      }
    }

    // 液面前のシナモン棒
    dot(12, 6, "o"); dot(13, 6, "b");
    dot(11, 7, "o"); dot(12, 7, "r");

    // 小さく沈んで浮く角氷
    const b1 = Math.round(Math.sin(p) * 0.7);
    const b2 = Math.round(Math.cos(p + 0.9) * 0.7);
    dot(7, 9 + b1, "w"); dot(8, 9 + b1, "j"); dot(7, 10 + b1, "j"); dot(8, 10 + b1, "i");
    dot(11, 12 + b2, "f"); dot(12, 12 + b2, "l"); dot(11, 13 + b2, "l"); dot(12, 13 + b2, "m");

    // 表面に散るスパイス粉がかすかに揺れる
    const dx = Math.sin(p) > 0.3 ? 1 : (Math.sin(p) < -0.3 ? -1 : 0);
    dot(7 + dx, 7, "p");
    dot(10, 7 + (Math.cos(p) > 0.5 ? 1 : 0), "p");
    dot(13 - dx, 7, "p");
    dot(8, 8, "p");

    // 縦の白ハイライト
    for (let y = 8; y <= 17; y++) dot(6, y, "w");
    return canvas;
  };
})();
return iced_chai_latte_8bit;
},
function(){
const hot_cocoa_mug_8bit = (() => {
  // ホットココア　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#5a201c", b: "#8c382c", c: "#b4523a", d: "#da7a58", e: "#f4b08e",
    k: "#30160e", m: "#5a2e1a", r: "#884a2a", g: "#b47048",
    t: "#8fa2c0", s: "#d8e5f6", w: "#ffffff"
  };

  // 赤茶の丸いマグカップ（右取っ手つき）
  const mug = [
    "...eeedddcccb...",
    "..edkmmmmmmkcb..",
    ".edkmrrrrrrmkcb.",
    ".edkmmrrrrrmkcb.",
    "..edkmmmmmmkcb..",
    "..eddddcccbbba..",
    ".eeddddcccbbbaab",
    ".eeddddcccbbba.b",
    ".edddddcccbbba.b",
    ".edddddcccbbba.b",
    ".eddddcccbbbbaab",
    "..ddccbbbbbbba..",
    "...cccbbbbbaa...",
    "....aaaaaaaa...."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sh = Math.floor((t / N) * 5);
    const curve = [0, 1, 0, -1, 0];

    // 二筋の甘い白い湯気がS字にゆらゆら昇る
    for (let k = 0; k < 2; k++) {
      const bx = k === 0 ? 7 : 12;
      for (let i = 0; i < 4; i++) {
        const py = 6 - i;
        if (py < 2) continue;
        const px = bx + curve[(i + sh + k * 2) % curve.length];
        dot(px, py, i < 2 ? "w" : "s");
        dot(px + (k === 0 ? -1 : 1), py, "t");
      }
    }

    for (let j = 0; j < mug.length; j++) {
      const r = mug[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 7 + j, r[i]);
    }

    // 中央液面のわずかな波紋のつや
    const phase = Math.floor((t / N) * 4) % 4;
    if (phase === 0) {
      dot(9, 9, "g"); dot(10, 9, "g");
    } else if (phase === 1) {
      dot(8, 9, "g"); dot(11, 9, "g");
      dot(9, 8, "r"); dot(10, 10, "r");
    } else if (phase === 2) {
      dot(7, 9, "r"); dot(12, 9, "r");
      dot(9, 9, "g");
    } else {
      dot(9, 9, "r"); dot(10, 9, "g");
    }
    return canvas;
  };
})();
return hot_cocoa_mug_8bit;
},
function(){
const marshmallow_cocoa_8bit = (() => {
  // マシュマロココア　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#867c72", b: "#b6aa94", c: "#dcd0b4", d: "#f2e7ce", e: "#fffaf0",
    k: "#30160e", m: "#5a2e1a", r: "#824828",
    p: "#8c9eb8", q: "#d0daeb", w: "#ffffff",
    t: "#8da1bf", s: "#dce7f6"
  };

  // クリーム色のマグカップ（濃い陰色をつけて明るい背景から浮かせる）
  const mug = [
    "...eeedddcccb...",
    "..edkmmmmmmkcb..",
    ".edkmrrrrrrmkcb.",
    ".edkmmrrrrrmkcb.",
    "..edkmmmmmmkcb..",
    "..eddddcccbbba..",
    ".eeddddcccbbbaab",
    ".eeddddcccbbba.b",
    ".edddddcccbbba.b",
    ".edbbbbbbbbbba.b",
    ".edddddcccbbbaab",
    "..ddccbbbbbbba..",
    "...cccbbbbbaa...",
    "....aaaaaaaa...."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function mallow(mx, my) {
    dot(mx, my, "w"); dot(mx + 1, my, "q");
    dot(mx, my + 1, "q"); dot(mx + 1, my + 1, "p");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sh = Math.floor((t / N) * 5);
    const curve = [0, 1, 0, -1, 0];

    // 間から立ち上る柔らかな細い湯気
    for (let i = 0; i < 4; i++) {
      const py = 6 - i;
      if (py < 2) continue;
      const px = 9 + curve[(i + sh) % curve.length];
      dot(px, py, i < 2 ? "w" : "s");
      dot(px - 1, py, "t");
    }

    for (let j = 0; j < mug.length; j++) {
      const r = mug[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 7 + j, r[i]);
    }

    // 三つの白マシュマロがココアの隙間を保って順にぷかぷか上下に揺れる
    const b1 = Math.sin(p) > 0.45 ? -1 : 0;
    const b2 = Math.sin(p + 2.1) > 0.45 ? -1 : 0;
    const b3 = Math.sin(p + 4.2) > 0.45 ? -1 : 0;
    mallow(6, 8 + b1);
    mallow(12, 8 + b2);
    mallow(9, 10 + b3);

    return canvas;
  };
})();
return marshmallow_cocoa_8bit;
},
function(){
const genmaicha_cup_8bit = (() => {
  // 玄米茶　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#6e4e38", b: "#9a7252", c: "#c29670", d: "#e0b892", e: "#f2d6b4",
    g: "#767a28", m: "#a6a838", l: "#d0d056", y: "#ecea8c",
    r: "#84481e", o: "#be7a32", p: "#fcf2d2",
    t: "#8fa2c0", s: "#dce7f6", w: "#ffffff"
  };

  // 素朴な薄茶の陶器湯呑み
  const cup = [
    "..eeedddcccbb..",
    ".edggmmmmmggca.",
    "edgmmllllmmmgca",
    "edgmllllllmmgca",
    ".edggmmmmmggca.",
    ".eddddcccbbbba.",
    ".edccbbbbbbbaa.",
    "..eddddcccbbba.",
    "..edccbbbbbbba.",
    "..dccccbbbbbaa.",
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

    // 細く立ち上って消えるS字の白い湯気
    for (let i = 0; i < 4; i++) {
      if (i === 3 && t % 12 < 5) continue;
      const py = 6 - i;
      if (py < 2) continue;
      const px = 10 + curve[(i + sh) % curve.length];
      dot(px, py, i < 2 ? "w" : "s");
      dot(px + 1, py, "t");
    }

    for (let j = 0; j < cup.length; j++) {
      const r = cup[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 7 + j, r[i]);
    }

    // 液面の光沢
    dot(7, 9, "y");

    // ゆっくり回る炒り玄米（茶・爆ぜた白粒）
    const grains = [
      { a0: 0.2, pop: false },
      { a0: 1.6, pop: true },
      { a0: 3.1, pop: false },
      { a0: 4.5, pop: true }
    ];
    for (const g of grains) {
      const ang = g.a0 + p;
      const gx = 10 + Math.round(Math.cos(ang) * 3.2);
      const gy = 9 + Math.round(Math.sin(ang) * 1.1);
      dot(gx, gy, g.pop ? "p" : "o");
      if (!g.pop && gx + 1 <= 13) dot(gx + 1, gy, "r");
    }

    return canvas;
  };
})();
return genmaicha_cup_8bit;
}
]);
