window.pixelBatch("2011-8bit",[
function(){
const stalactite_8bit = (() => {
  // 鍾乳石　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#63475a", S: "#9a736b", A: "#ca9f82",
    I: "#ecd0a6", F: "#fff2d4", W: "#fffcf5",
    Z: "#108398", X: "#24ccb8"
  };

  const stone = [
    ".BSIAWIFIIAISBS.",
    "BSAIWWFIIFFISASB",
    "BAIIWWISAIWIAABB",
    ".BAIWIS.AIWIB.B.",
    ".BSIFIB.AIWIB...",
    "..BIIBB.AIFIB...",
    "..BSIB..SIFB....",
    "...SB...SIIB....",
    "...BB...BIFB....",
    "........BSAB....",
    ".........SB.....",
    ".........BB....."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;

    for (let j = 0; j < stone.length; j++) {
      for (let i = 0; i < stone[j].length; i++) dot(2 + i, 2 + j, stone[j][i]);
    }

    // 鍾乳石のきらめき
    if (t >= 21 && t <= 25) {
      dot(12, 4, "W");
      dot(5, 6, "F");
    }

    // 先端にたまって落ちる水滴
    const fill = pulse(t, 2, 29, 42, 43);
    if (fill > 0.15) {
      const fall = Math.max(0, t - 33);
      const dy = Math.min(4, Math.round(fall * fall * 0.08));
      const y = 14 + dy;
      if (t < 42 && y <= 18) {
        if (fill < 0.55) {
          dot(11, y, "X");
        } else {
          dot(11, y - 1 >= 14 ? y - 1 : y, "Z");
          dot(11, y, "X");
          dot(10, y, "W");
          dot(12, y, "Z");
          if (y + 1 <= 18 && fall === 0) dot(11, y + 1, "Z");
        }
      }
    }
    return canvas;
  };
})();
return stalactite_8bit;
},
function(){
const pitfall_8bit = (() => {
  // 落とし穴　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211421", D: "#3f202d", H: "#a8502b",
    J: "#86412e", O: "#ca6a31", T: "#ef9c4d", I: "#ffcb77"
  };

  const hole = [
    ".....HTIIOTTH.....",
    "...HOTTJJJJTTJH...",
    "..OTJHHDDDDHHJTO..",
    ".HTJDDKKKKKKDDJTH.",
    "HTOJDDKKKKKKDDJJOH",
    "JTOJDDKKKKKKDDJTOJ",
    ".OJHDKKKKKKKKDHJO.",
    ".HJJHHDDKKDDHHJJH.",
    "..HHOITTOOOOOHHH..",
    "...HHHOOOOOOHHH...",
    ".....HHHHHHHH....."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;

    for (let j = 0; j < hole.length; j++) {
      for (let i = 0; i < hole[j].length; i++) dot(2 + i, 5 + j, hole[j][i]);
    }

    // 縁の土くれが崩れて穴の中へ消える
    const clods = [[7, 6, 6, 1], [14, 7, 24, -1], [5, 8, 37, 1]];
    for (const [sx, sy, delay, dir] of clods) {
      const a = (t + 54 - delay) % 54;
      if (a > 16) continue;
      const dx = Math.round(dir * a * 0.14);
      const dy = Math.round(a * a * 0.025);
      const cx = sx + dx;
      const cy = sy + dy;
      if (cy >= 14) continue;
      if (a < 11) {
        dot(cx, cy, a < 4 ? "T" : a < 8 ? "O" : "J");
        if (a < 7) dot(cx + 1, cy, "H");
      } else {
        dot(cx, cy, "H");
      }
      if (a >= 7 && a < 14) {
        dot(sx, sy + Math.min(5, Math.floor((a - 4) * 0.6)), "D");
      }
    }
    return canvas;
  };
})();
return pitfall_8bit;
},
function(){
const icefloe_8bit = (() => {
  // 浮氷　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#182744", Q: "#183775", Z: "#2268af",
    X: "#459feb", A: "#7cdcfa", C: "#b5fcff", W: "#fffcf5"
  };

  const ice = [
    ".....XWWWWWWX.....",
    "...XWCCCCCCCCWX...",
    ".XWWCCCCWWCCCCWX..",
    "XWWCCCCCCCCAAACCWX",
    "XWCCAAAAAACAACACWX",
    "QXXCCCAAAACZCCACXQ",
    ".QXXWWWCCCCCZWWXQ.",
    ".QZZXXXXWWWWWZZZQ.",
    "..QZZXXAZAAXXZZQ..",
    "...QQZZZZZZZQQQ...",
    ".....QQQQQQQQ....."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const ph = t * Math.PI / 30;
    const bob = Math.round(Math.sin(ph) * 0.9);
    const tilt = Math.cos(ph);

    // ゆっくり片側から沈んで浮く
    for (let j = 0; j < ice.length; j++) {
      for (let i = 0; i < ice[j].length; i++) {
        const c = ice[j][i];
        if (c === ".") continue;
        const dy = bob + Math.round(((i - 8.5) / 8.5) * tilt * 0.95);
        dot(2 + i, 5 + j + dy, c);
      }
    }

    // 上面を斜めに通る光の反射
    if (t >= 7 && t <= 36) {
      const rx = 4 + Math.round((t - 7) * 0.43);
      const dyR = bob + Math.round(((rx - 10.5) / 8.5) * tilt * 0.95);
      const ry = 8 + dyR;
      if (rx >= 4 && rx <= 17) {
        dot(rx, ry, "W");
        if (rx + 1 <= 17) dot(rx + 1, ry - 1, "W");
      }
    }
    if (t >= 31 && t < 37) {
      const sy = 7 + bob + Math.round(((15 - 10.5) / 8.5) * tilt * 0.95);
      dot(15, sy, "W");
      if (t === 34) {
        dot(14, sy, "W"); dot(16, sy, "W");
        dot(15, sy - 1, "W"); dot(15, sy + 1, "W");
      }
    }
    return canvas;
  };
})();
return icefloe_8bit;
},
function(){
const tumbleweed_8bit = (() => {
  // 回転草　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#3a2130", H: "#874023", J: "#b0622a",
    O: "#d38731", T: "#ffbf4e", I: "#ffeb82"
  };

  // 有機的に絡み合った乾いた細枝（格子に見えない不規則ループ）
  const ball = [
    ".....J...T.....",
    "...JTTTO..O.H..",
    "..TO..I.OJTJ...",
    ".JT..TO...HJO..",
    "T..OJ.TT.H..HJ.",
    "JO..H..O..OJ..H",
    ".OJ.TO..H.J..K.",
    ".H..J.OO...JH..",
    ".HJ.H..KJH..O..",
    "..OO.J...JHH.H.",
    "...H.OKHH..OO..",
    "....JHH.OO.H...",
    "..H..OO.H.J....",
    "......JH..K....",
    "........H......"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const c = Math.cos(a), s = Math.sin(a);
    const hop = Math.round(Math.abs(Math.sin(a * 2.5)) * 1.6);
    const cx = 11, cy = 12 - hop;

    // 右へ転がる回転描画（整数座標サンプリング）
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const si = Math.round(c * x + s * y + 7);
        const sj = Math.round(c * y - s * x + 7);
        if (si < 0 || si >= 15 || sj < 0 || sj >= 15) continue;
        const col = ball[sj][si];
        if (col !== ".") dot(cx + x, cy + y, col);
      }
    }
    return canvas;
  };
})();
return tumbleweed_8bit;
},
function(){
const cattail_plain_8bit = (() => {
  // ガマの穂　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#61272c", J: "#904025", O: "#be6225", T: "#ed9d47",
    V: "#163632", N: "#276032", U: "#5c9b24", L: "#bedc41"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const w = t * Math.PI / 36;

    // 左の剣形の葉（しなり別位相）
    for (let y = 7; y <= 19; y++) {
      const k = (19 - y) / 12;
      const dx = Math.round(Math.sin(w - 0.4) * k * 1.4);
      const x = Math.round(10 - k * 5.2) + dx;
      dot(x, y, k > 0.65 ? "L" : k > 0.3 ? "U" : "N");
      if (y > 9 && y < 18) dot(x + 1, y, "N");
    }

    // 右の長い剣形の葉（しなり別位相）
    for (let y = 10; y <= 19; y++) {
      const k = (19 - y) / 9;
      const dx = Math.round(Math.sin(w - 0.9) * k * 1.3);
      const x = Math.round(12 + k * 4.5) + dx;
      dot(x, y, k > 0.55 ? "U" : "N");
      if (y > 11 && y < 18) dot(x - 1, y, "V");
    }

    // 右側の細長い茎
    for (let y = 6; y <= 19; y++) {
      const k = (19 - y) / 13;
      const dx = Math.round(Math.sin(w + 1.0) * k * 1.2);
      const x = 12 + Math.round(k * 2.5) + dx;
      dot(x, y, y < 11 ? "L" : "U");
    }

    // 主軸の茎とビロード状の円筒の穂（こげ茶）
    for (let y = 2; y <= 19; y++) {
      const k = (19 - y) / 17;
      const dx = Math.round(Math.sin(w) * k * k * 1.6);
      const x = 9 + dx;
      if (y >= 4 && y <= 10) {
        dot(x - 1, y, y === 4 || y === 10 ? "J" : "O");
        dot(x, y, y === 5 || y === 7 ? "T" : y === 10 ? "H" : "J");
        dot(x + 1, y, y === 4 || y === 10 ? "H" : "H");
      } else {
        dot(x, y, y < 4 ? "H" : y < 15 ? "U" : "N");
      }
    }
    // 根本のまとまり
    dot(9, 19, "V"); dot(10, 19, "V"); dot(11, 19, "V"); dot(12, 19, "V");
    dot(10, 18, "N"); dot(11, 18, "N");

    return canvas;
  };
})();
return cattail_plain_8bit;
},
function(){
const stonearch_8bit = (() => {
  // 石のアーチ　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241d30", D: "#443746", B: "#6e6070", S: "#988c92",
    A: "#cbbfb4", C: "#efe3ce", V: "#144832", N: "#1a7c42",
    U: "#45b547"
  };

  const arch = [
    "......ACCSSD......",
    "....CCASASSASD....",
    "...UNNSASSSDASD...",
    "..NNUNSDDDDSAAAD..",
    ".CASSSDD..DDSAAAD.",
    ".CASSSD....DSSUAD.",
    ".CASBD......DNUND.",
    ".DDSBD......DSVSD.",
    "..ASD........ASD..",
    "..SBD........SBD..",
    "..DDD........DDD..",
    "..ASD........ASD..",
    "..SBD........SBD..",
    "..DDD........DDD..",
    ".UNNBD......CASBD.",
    ".NVSSBD....DSSSBD.",
    ".SBBBBBD..DSBBBBD.",
    ".DDDDDDD..DDDDDDD."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;

    for (let j = 0; j < arch.length; j++) {
      for (let i = 0; i < arch[j].length; i++) dot(2 + i, 2 + j, arch[j][i]);
    }

    // 石の継ぎ目からこぼれる砂粒
    const specks = [[8, 6, 12], [11, 6, 22], [13, 7, 46], [9, 6, 56]];
    for (const [x, sy, start] of specks) {
      const k = t - start;
      if (k < 0 || k > 15) continue;
      const y = sy + Math.round(k * k * 0.052);
      if (y <= 18) dot(x, y, k > 10 ? "A" : "S");
    }
    return canvas;
  };
})();
return stonearch_8bit;
},
function(){
const chimney_8bit = (() => {
  // 煙突　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  // 不透明色のみ使用（alpha 0 または 255）
  const palette = {
    K: "#271821", H: "#63273a", J: "#963331", O: "#c85330",
    T: "#e67744", I: "#fdb65c",
    B: "#826883", A: "#afa8c5", C: "#dedff5", W: "#ffffff"
  };

  const base = [
    ".ITTTTTTTTTTH.",
    "OTTTKKKKKTTTHH",
    "OOOOOOOOOOHHHH",
    ".JJJJJJJJJHHH.",
    ".HTOJOOOJOHJH.",
    ".HOOOJOJOOJHH.",
    ".HJJJJJJJJHHH.",
    ".HJOJOOJOOJHH.",
    ".HTOJOOJOOJHH.",
    ".HJJJJJJJJHHH.",
    ".HJOJOJOOJHHH.",
    ".HHHHHHHHHHHH."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;

    // れんがの角形煙突
    for (let j = 0; j < base.length; j++) {
      for (let i = 0; i < base[j].length; i++) dot(4 + i, 8 + j, base[j][i]);
    }

    // 薄灰の煙がふた房ほど丸く漂ってほどける（完全不透明）
    for (let p = 1; p >= 0; p--) {
      const k = (t + p * 32) % 64;
      if (k >= 60) continue;
      const u = k / 60;
      const cx = 10 + Math.round(u * u * 5.0 + Math.sin(k / 7) * 0.6);
      const cy = 6 - Math.round(u * 3.5);
      if (u < 0.72) {
        dot(cx - 1, cy, "C"); dot(cx, cy, "W"); dot(cx + 1, cy, "A");
        dot(cx, cy - 1, "C"); dot(cx + 1, cy - 1, "A");
        dot(cx, cy + 1, "A"); dot(cx + 1, cy + 1, "B");
        if (u > 0.28) { dot(cx - 1, cy - 1, "W"); dot(cx + 2, cy, "B"); }
      } else {
        dot(cx - 1, cy, "C");
        dot(cx + 1, cy - 1, "A");
        dot(cx + 2, cy, "B");
      }
    }
    return canvas;
  };
})();
return chimney_8bit;
},
function(){
const doghouse_8bit = (() => {
  // 犬小屋　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291524", M: "#751e2e", E: "#ab2333", R: "#d93837",
    P: "#ff8462", H: "#783725", J: "#a84e29", O: "#cf722e",
    T: "#ef9945", I: "#ffdc98"
  };

  const house = [
    ".......PRME.......",
    "......PRERME......",
    ".....PRERERME.....",
    "....PRERERERME....",
    "...PRERERERERME...",
    "..PRERERRRTRERME..",
    ".PRERERRTTTTTRRME.",
    "MEERERRTTOOOOTRRME",
    "MMMRRROTTHHHTTORRM",
    "..JJOOTTHKKKKHTTOH",
    "..OJOOTTHKKKKHTTOH",
    "..JJOOOTHKKKKHTOOH",
    "..HJOOTTHKKKKHTTOH",
    "..JJJOOTHKKKKHTOOH",
    "...JJOOTHKKKKHTOOH",
    "....HHJHHHHHHHHHHH"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;

    for (let j = 0; j < house.length; j++) {
      for (let i = 0; i < house[j].length; i++) dot(2 + i, 4 + j, house[j][i]);
    }

    // 入口の上に掛かる無地の木札（揺れる）
    const sw = Math.round(Math.sin(t * Math.PI / 18) * 0.9);
    dot(12, 9, "H");
    dot(11 + sw, 10, "I");
    dot(12 + sw, 10, "I");
    dot(13 + sw, 10, "T");
    dot(11 + sw, 11, "T");
    dot(12 + sw, 11, "O");
    dot(13 + sw, 11, "H");
    return canvas;
  };
})();
return doghouse_8bit;
},
function(){
const pyramid_8bit = (() => {
  // ピラミッド　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#39212c", H: "#753326", J: "#9d4c21", O: "#c46a27",
    T: "#ec9233", G: "#fdb441", I: "#ffd071", Y: "#ffeaa0", F: "#fffbd6"
  };

  const tomb = [
    "........FG........",
    ".......FFG........",
    "......YFFGH.......",
    ".....YYFFGHJ......",
    "....GGGGGGJJH.....",
    "....YIYYGYOJJH....",
    "...GGGGGGGJJOJH...",
    "...IIIIIITOOJJH...",
    "..GGGGGGGGJJOOJH..",
    "..TTTTTTTTJOJOJH..",
    ".GGGGGGGGGJOOJJHH.",
    ".IIIIIIIIIOJJJJHH.",
    "TTTTTTTKKKJOOJJHHH",
    "GGGGGGGKKKOJHHJHH.",
    "..OOOTTKKKOOTTHH..",
    ".....OOOOOHHHHH...",
    ".........HHHH....."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;

    for (let j = 0; j < tomb.length; j++) {
      for (let i = 0; i < tomb[j].length; i++) dot(2 + i, 3 + j, tomb[j][i]);
    }

    // 入口の重い石扉がせり上がって下がる
    const rise = Math.round(2 * pulse(t, 9, 29, 44, 65));
    const door = ["TTT", "OOJ", "HHH"];
    for (let j = rise; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        dot(9 + i, 15 + j - rise, door[j][i]);
      }
    }
    return canvas;
  };
})();
return pyramid_8bit;
},
function(){
const gazebo_8bit = (() => {
  // あずまや　12fps・78コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#5a2930", J: "#883e23", O: "#b7652b", T: "#e39239", I: "#ffdc98",
    Q: "#153548", Z: "#11605f", X: "#1a9780", C: "#8dd29a", K: "#271821"
  };

  const hut = [
    "........IO........",
    ".......HTOH.......",
    "......ZXZQZQ......",
    ".....ZXCQZZZQ.....",
    "....ZXXQZZXZZQ....",
    "...ZXXCQZZZXXZQ...",
    "..ZXCXQZZZXZZXZQ..",
    ".ZXCXXQZZZZZZXXZQ.",
    "ZXXCZZQZZZZZZZXXZQ",
    "QQQQQQQQQQQQQQQQQQ",
    ".JHHJJJHHHHJJJHHJ.",
    "..J.I.KKKKKK.I.J..",
    "..J.I........I.J..",
    "..J.I.HHHHHH.I.J..",
    "..JTIOJO..OJOTIJ..",
    "..JOOOJOOOOJOOOJ..",
    "..HOOTTTTTTTTOOH..",
    "...HHHHHHHHHHHH..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 78;

    for (let j = 0; j < hut.length; j++) {
      for (let i = 0; i < hut[j].length; i++) dot(2 + i, 2 + j, hut[j][i]);
    }

    // 軒先にたまって順に落ちる雨粒
    const drops = [[2, 5], [19, 25], [6, 48]];
    for (const [x, offset] of drops) {
      const k = t - offset;
      if (k < 0 || k > 26) continue;
      const y = 12 + Math.round(Math.max(0, k - 12) ** 2 * 0.045);
      if (y <= 19) {
        dot(x, y, k < 10 ? "C" : "X");
        if (k >= 10 && y - 1 >= 12) dot(x, y - 1, "Q");
      }
    }
    return canvas;
  };
})();
return gazebo_8bit;
}
]);
