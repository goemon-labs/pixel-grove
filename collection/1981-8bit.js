window.pixelBatch("1981-8bit",[
function(){
const daffodil_8bit = (() => {
  // スイセン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#66536d", A: "#c0c3df", C: "#eaf4fb", W: "#fffef6",
    J: "#a64e29", O: "#e26a15", T: "#fa8421", G: "#ffb719",
    Y: "#ffe845", F: "#fff2cf", V: "#124135", U: "#43b746",
    L: "#b1ed58"
  };

  // 右向きの黄色い筒状副花冠＋白い六枚の花びら（明るい背景でも読める青灰の陰入り）
  const flower = [
    "....AC.......",
    "...AWWC..GYY.",
    ".BAWCCAWYYJJY",
    "BCWWCCJGGYOWY",
    ".AWWWOGGGYFGY",
    "..ACCWJGGOTTY",
    "..AWWWCAAJTC.",
    "..AWWCCAB.B..",
    "..ACWCA......",
    "...ABA......."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 54;
    const nod = pulse(t, 2, 15, 19, 41);
    const sway = Math.sin(t * Math.PI / 27);

    // 曲がった緑の茎
    const stemPts = [
      [10, 7], [9, 8], [8, 9], [8, 10], [8, 11], [8, 12],
      [8, 13], [8, 14], [9, 15], [9, 16], [9, 17], [9, 18], [9, 19]
    ];
    for (const [sx, sy] of stemPts) {
      dot(sx, sy, "U");
      dot(sx + 1, sy, "V");
    }

    // 細い葉（葉先が揺れる）
    for (let j = 0; j < 10; j++) {
      const tip = Math.round((9 - j) * sway * 0.22);
      dot(5 + Math.floor(j * 0.35) + tip, 10 + j, j < 4 ? "L" : "U");
      dot(6 + Math.floor(j * 0.35) + tip, 10 + j, "V");
    }
    for (let j = 0; j < 6; j++) {
      const tip = Math.round((5 - j) * sway * 0.22);
      dot(15 - Math.floor(j * 0.7) + tip, 14 + j, j < 3 ? "L" : "U");
    }

    // うなずくように下がる花
    const angle = 0.22 * nod;
    const drop = Math.round(nod);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const px = 9, py = 7;
    const w = flower[0].length, h = flower.length;
    for (let y = 1; y <= 18; y++) {
      for (let x = 4; x <= 20; x++) {
        const dx = x - px, dy = y - py - drop;
        const i = Math.round(cos * dx + sin * dy + px - 6);
        const j = Math.round(-sin * dx + cos * dy + py - 2);
        if (i >= 0 && i < w && j >= 0 && j < h && flower[j][i] !== ".") {
          dot(x, y, flower[j][i]);
        }
      }
    }
    return canvas;
  };
})();
return daffodil_8bit;
},
function(){
const dandelionflower_8bit = (() => {
  // タンポポの花　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#e47905", T: "#fba816", G: "#ffce0a", Y: "#fff14c",
    F: "#fffad4", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58"
  };

  // 黄色い細い花びらが密に広がる丸い花
  const bloom = [
    "...TY.Y.TY...",
    ".TYTGYFYTGYT.",
    "TTTYTGYTYTYTT",
    ".TFYYGGGYYFT.",
    "TTTYGOOOGYTTT",
    ".OOYGGOGGYOO.",
    "..OGOOYOTGO..",
    "...OOO.OOO..."
  ];

  // 根元のぎざぎざの葉
  const leaf = [
    ".VV.........V.",
    "VUUUV.....VUV.",
    ".VVLUUV.VVLLV.",
    "...VULVVLLUV..",
    "....VVVUVVV..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const spread = pulse(t, 1, 14, 21, 44);
    const swayTop = Math.round(wave * 1.4);

    // 根元の葉
    paint(leaf, 4, 15);

    // まっすぐな緑の茎（左右にしなる）
    for (let j = 0; j < 10; j++) {
      const sx = 10 + Math.round(((9 - j) / 9) * wave * 1.4);
      dot(sx, 9 + j, "L");
      dot(sx + 1, 9 + j, "U");
    }
    // ガク
    dot(9 + swayTop, 9, "U"); dot(10 + swayTop, 9, "V");
    dot(11 + swayTop, 9, "V"); dot(12 + swayTop, 9, "U");

    // 花（縁が少し開く）
    const cx = 10 + swayTop, cy = 5;
    const scaleX = 1 + 0.14 * spread;
    const w = bloom[0].length, h = bloom.length;
    for (let y = 1; y <= 11; y++) {
      for (let x = 2; x <= 19; x++) {
        const i = Math.round((x - cx) / scaleX + 6);
        const j = Math.round((y - cy) + 3);
        if (i >= 0 && i < w && j >= 0 && j < h && bloom[j][i] !== ".") {
          dot(x, y, bloom[j][i]);
        }
      }
    }
    return canvas;
  };
})();
return dandelionflower_8bit;
},
function(){
const pansy_8bit = (() => {
  // パンジー　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#d8baff", W: "#fffefa", G: "#ffbf24", Y: "#fff18b",
    V: "#124135", U: "#4ead38", L: "#b1ed58", f: "#36145e",
    g: "#67249d", h: "#9750e6", i: "#b783ff", u: "#ffced5"
  };

  // 上の2枚の紫花びら
  const upperL = [
    ".hhhgg.",
    "hiuuhhg",
    "hiiiihg",
    "fhhgggg",
    ".ffggg."
  ];
  const upperR = [
    ".gghhh.",
    "ghhuuih",
    "ghiiiih",
    "gggghhf",
    ".gggff."
  ];

  // 下・左右の重なる花びら＋濃い紫の中心模様と黄色の目
  const lower = [
    ".hhgg.....gghh.",
    "hiCCfhhihhfCihg",
    "fhifffGYGfffihg",
    "fghhfffGfffhhgf",
    ".fgghhfffhhggf.",
    "...fggCCCggf...",
    "....ffgggff....",
    "......fff......"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 52;
    const open = pulse(t, 3, 18, 24, 46);
    const sep = Math.round(open * 1.4);

    // 短い茎と波打つ緑の葉
    for (let y = 14; y <= 19; y++) {
      dot(10, y, "L"); dot(11, y, "V");
    }
    const leaves = [
      ".VVU........VV.",
      "VUUUUL...VUUUUV",
      ".VULUV...VVULV.",
      "..VVV.....VVV.."
    ];
    paint(leaves, 3, 15);

    // 上の二枚が少し離れて戻る
    paint(upperL, 4 - sep, 2);
    paint(upperR, 11 + sep, 2);

    // 下の三枚と黄色の目（軽く揺れる）
    paint(lower, 3, 7 + Math.round(open * 0.9));
    // 中心の目を明るく際立たせる
    dot(10, 9 + Math.round(open * 0.9), "Y");
    dot(11, 9 + Math.round(open * 0.9), "W");
    dot(10, 10 + Math.round(open * 0.9), "G");
    dot(11, 10 + Math.round(open * 0.9), "G");
    return canvas;
  };
})();
return pansy_8bit;
},
function(){
const rosemary_8bit = (() => {
  // ローズマリー　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#773520", O: "#e67926", V: "#143832", N: "#176242",
    U: "#368849", L: "#95cf67", X: "#5eaf73", z: "#c4df91"
  };

  // 右上へ伸びる木質の茎と細く尖った深緑・白緑の対の葉
  const sprig = [
    "............V.V..",
    "...........LVVLUL",
    "..........VLUVLUV",
    ".........VLULVUUN",
    "........VLVVVzXN.",
    ".......LVULVXXXX.",
    "......VLUVOH.NN..",
    ".....VLVVOHVVzN..",
    "....LVUVOHVVXXX..",
    "...VLVUOHVXXXXN..",
    "...LUVOHVVzXNN...",
    "...LUVOHVVXXX....",
    "...VUOHXXXXN.....",
    "..HOOH.NNN.......",
    ".HOH.............",
    "HOH.............."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 50;
    const sway = Math.sin(t * Math.PI / 25);

    // 茎がゆっくり弧を描き先の葉が細かく揺れる
    sprig.forEach((row, j) => {
      const tip = (15 - j) / 15;
      const dx = Math.round(tip * (1.1 * sway + 0.45 * Math.sin(t * Math.PI / 5 + j * 0.5)));
      for (let i = 0; i < row.length; i++) {
        dot(2 + i + dx, 3 + j, row[i]);
      }
    });
    return canvas;
  };
})();
return rosemary_8bit;
},
function(){
const snakeplant_8bit = (() => {
  // サンセベリア　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#d8c630", Y: "#ffed74", V: "#0a382c", N: "#127147",
    U: "#32a956", L: "#78cd6e"
  };

  // 中央の高い剣形葉（黄のふちどり＋濃緑横縞）
  const center = [
    "..G..",
    ".GUG.",
    "GYUG.",
    "GLVG.",
    "GVVG.",
    "GLUG.",
    "GVVG.",
    "GLUG.",
    "GVVG.",
    "GLUG.",
    "GVVG.",
    "GLUG.",
    "GVVG.",
    "NLVN.",
    "NVVN.",
    "NUNN.",
    ".NN.."
  ];

  const sideLeaf = [
    ".G..",
    "GUG.",
    "GLVG",
    "GVVG",
    "GLUG",
    "GVVG",
    "GLUG",
    "GVVG",
    "GLUG",
    "NLVN",
    "NVVN",
    "NUN."
  ];

  const front = [
    ".G.",
    "GLG",
    "GVG",
    "GUG",
    "GVG",
    "NUN",
    "NVN"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 54;
    const breeze = Math.sin(t * Math.PI / 27);

    // 左右の剣形葉（先端がゆっくりしなる）
    sideLeaf.forEach((row, j) => {
      const tip = (11 - j) / 11;
      const lx = 4 + Math.round(-tip * 1.4 - tip * breeze * 0.9);
      const rx = 14 + Math.round(tip * 1.4 + tip * breeze * 0.9);
      for (let i = 0; i < row.length; i++) {
        dot(lx + i, 7 + j, row[i]);
        dot(rx + i, 6 + j, row[i]);
      }
    });

    // 中央の背の高い葉
    center.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(8 + i, 2 + j, row[i]);
    });
    // 中央を移る照り
    const sheenY = 4 + Math.round(10 * pulse(t, 2, 21, 24, 42));
    dot(10, sheenY, "Y");
    dot(10, sheenY + 1, "L");

    // 手前の低い葉
    front.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(9 + i, 12 + j, row[i]);
    });
    return canvas;
  };
})();
return snakeplant_8bit;
},
function(){
const hail_8bit = (() => {
  // ひょう　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", S: "#778fbf", A: "#abc7ea", C: "#daefff",
    W: "#ffffff", Q: "#336795", a: "#15295e", c: "#4aa7f3",
    d: "#84e1ff", n: "#a6f2ff"
  };

  // 大・中・小の不ぞろいな氷の粒
  const chunk = [
    ".CC.",
    "CWWc",
    "SCdS",
    ".BS."
  ];
  const pellet = [
    ".d.",
    "cWd",
    ".a."
  ];
  const crumb = [
    "WC",
    "SA"
  ];

  // 粒リスト（x中心, 位相ずらし, サイズ）
  const drops = [
    [4, 0, chunk],
    [7, 16, pellet],
    [10, 8, pellet],
    [12, 24, crumb],
    [15, 4, chunk],
    [17, 20, pellet],
    [19, 12, crumb],
    [6, 26, crumb]
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 32;
    const floor = 18;

    for (const [cx, delay, ice] of drops) {
      const tick = (t + delay) % 32;
      if (tick >= 28) continue;
      const h = ice.length;
      const x = Math.max(1, Math.min(17, cx + Math.round((tick - 14) * 0.18)));
      let y;
      if (tick < 16) {
        y = 2 + Math.round((floor - h - 2) * Math.pow(tick / 16, 1.3));
        // 落下中の細い筋
        if (tick >= 4) {
          dot(x - 1, Math.max(1, y - 1), "n");
          dot(x - 1, Math.max(1, y - 2), "Q");
        }
      } else {
        // 見えない同じ高さで小さく跳ね返り消える
        const u = (tick - 16) / 11;
        y = floor - h - Math.round(14 * Math.max(0, u * (1 - u)));
      }
      y = Math.max(1, Math.min(20 - h + 1, y));
      paint(tick >= 25 ? crumb : ice, x, y);
    }
    return canvas;
  };
})();
return hail_8bit;
},
function(){
const meteorite_8bit = (() => {
  // 隕石　12fps・28コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#392338", B: "#60404a", S: "#8e5a51", W: "#fffefa",
    M: "#7a1536", E: "#bd1734", R: "#ff3e13", H: "#80251d",
    J: "#b02a16", O: "#fa6e11", G: "#ffb210", Y: "#ffed48"
  };

  // 左上に伸びる白熱した橙〜黄の尾
  const tail = [
    ".M.............",
    "MMEM...........",
    ".MEEEMM........",
    "..MEOOEEM......",
    "...EEOGGEEM....",
    "...MEOGYYOOM...",
    "....EOOGWYYOM..",
    ".....OOGWWYYGM.",
    "......OYYWWYGOM",
    ".......OYWWYGO.",
    "........OGGYO.."
  ];

  // 赤い割れ目を持つ黒褐色のごつごつした隕石
  const rock = [
    "..HBBBH...",
    ".HBBRSSBH.",
    "HBSGRRJBBH",
    "HBRRJJBBDD",
    "HBJJSBBRDD",
    "HBBDDDRRHD",
    ".HDDDDJHH.",
    "..HHHHHH.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 28;
    const phase = t * Math.PI / 14;
    const drop = Math.round(Math.sin(phase) * 0.9);

    // 揺れる炎の尾
    tail.forEach((row, j) => {
      const dx = Math.round((10 - j) * 0.14 * Math.sin(phase * 2 + j * 0.4));
      for (let i = 0; i < row.length; i++) {
        dot(2 + i + dx, 2 + j + drop, row[i]);
      }
    });

    // ちぎれて飛ぶ小さな火花
    for (const [sx, sy, off] of [[5, 8, 0], [10, 4, 7], [6, 4, 13]]) {
      const age = (t + off) % 14;
      if (age < 8) {
        const fx = sx - Math.floor(age * 0.5);
        const fy = sy - Math.floor(age * 0.5) + drop;
        if (fx >= 1 && fy >= 1) dot(fx, fy, age < 4 ? "Y" : "O");
      }
    }

    // 回転する隕石本体
    const cos = Math.cos(phase), sin = Math.sin(phase);
    const cx = 14 + drop, cy = 14 + drop;
    const w = rock[0].length, h = rock.length;
    for (let y = 9; y <= 20; y++) {
      for (let x = 9; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const i = Math.round(cos * dx + sin * dy + 4.5);
        const j = Math.round(-sin * dx + cos * dy + 3.5);
        if (i >= 0 && i < w && j >= 0 && j < h && rock[j][i] !== ".") {
          dot(x, y, rock[j][i]);
        }
      }
    }
    return canvas;
  };
})();
return meteorite_8bit;
},
function(){
const comet_8bit = (() => {
  // 彗星　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff", g: "#5039b5", h: "#9660ec",
    i: "#cda3ff"
  };

  // 左下へ二手に分かれる水色と薄紫の尾
  const tail = [
    ".........bbb..",
    ".......ccddnb.",
    "......cddnnWdb",
    ".....ccdnWWndg",
    "....bccdnnnbbg",
    "...bccdndbbihg",
    "..bcddbbghihg.",
    "..bcdbbghihg..",
    ".bcbbgghihg...",
    ".bbb.gihhg....",
    ".aa...ggg.....",
    "......a......."
  ];

  // 右上へ向かう青白い楕円の核
  const core = [
    "..bcc..",
    ".cdnnd.",
    "bdnWWnb",
    "cdnWWnc",
    "bdnnndb",
    ".bccbb.",
    "..aaa.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 40;
    const phase = t * Math.PI / 20;
    const pulse = Math.sin(phase * 2);

    // 流れる二手の尾
    tail.forEach((row, j) => {
      const dx = Math.round((j / 11) * Math.sin(j * 0.5 + phase) * 1.1);
      for (let i = 0; i < row.length; i++) {
        dot(2 + i + dx, 7 + j, row[i]);
      }
    });

    // 先の粒がほどけて流れる
    for (const [px, py, d] of [[9, 13, 0], [6, 15, 7], [11, 16, 13]]) {
      const age = (t + d) % 20;
      if (age < 10) {
        const x = px - Math.floor(age * 0.6);
        const y = py + Math.floor(age * 0.5);
        if (x >= 1 && y <= 20) dot(x, y, age < 4 ? "n" : "i");
      }
    }

    // 青白い楕円の核
    paint(core, 12, 3);
    // 明滅する光
    const r = pulse > 0.3 ? 3 : 2;
    for (let i = -r; i <= r; i++) {
      const cx = 15 + i, cy = 6 + i;
      if (cx >= 12 && cx <= 19) dot(cx, 6, Math.abs(i) <= 1 ? "W" : "n");
      if (cy >= 2 && cy <= 10) dot(15, cy, Math.abs(i) <= 1 ? "W" : "n");
    }
    return canvas;
  };
})();
return comet_8bit;
},
function(){
const blackhole_8bit = (() => {
  // ブラックホール　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#10091f", D: "#190e2b", W: "#fffefa", M: "#9c103d",
    E: "#cd2449", R: "#f44032", j: "#64112c", O: "#ff641b",
    T: "#ff9522", G: "#ffae18", Y: "#ffdf53", F: "#fff5c9"
  };

  // 奥で大きく上へ回り込む光＋真っ黒な円＋斜めに横切る手前の円盤
  const hole = [
    "......OYYFYYOE....",
    "....OYFFWDWWFFYO..",
    "...OYWDKKKKKKDYYM.",
    "...OWFKKKKKKKKDFOM",
    "..EYWKKKKKKKKKKGOM",
    "..EYWKKKKKKKKKKROM",
    "..EMKKKKKKKKKKKKEM",
    "..EMKKKKKKKKKKKKEM",
    "...MMKKKKKKKKKKMM.",
    "....MMOODDDDRRMM..",
    ".....EEOTTTTREE...",
    "......EERRRRRE...."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 40;
    const phase = t * Math.PI / 20;

    // 中心の黒い事象の地平面＋奥へ回り込む弧
    paint(hole, 2, 4);

    // 手前を斜めに横切る降着円盤
    const disk = [
      "............jGOj",
      ".........jjGFGMj",
      "......jjGFFYOMj.",
      "...jjGFWGGYOMj..",
      ".jGFFWWGOOOMj...",
      "jMOGGGGOOMjj....",
      ".jMOOOMMj......."
    ];
    paint(disk, 3, 9);

    // 光の帯に沿って周回する明るい粒
    for (let i = 0; i < 2; i++) {
      const a = phase + i * Math.PI;
      const x = 8 * Math.cos(a);
      const y = 2 * Math.sin(a);
      if (y >= 0) {
        const u = Math.round(11 + 0.96 * x + 0.27 * y);
        const v = Math.round(12 - 0.27 * x + 0.96 * y);
        dot(u, v, "W");
        dot(u - 1, v, "Y");
        dot(u + 1, v, "Y");
        dot(u, v - 1, "F");
      } else {
        const u = Math.round(11 + 5.5 * Math.cos(a - 0.2));
        const v = Math.round(10 + 5.5 * Math.sin(a - 0.2));
        dot(u, v, "W");
        dot(u, v - 1, "Y");
      }
    }
    return canvas;
  };
})();
return blackhole_8bit;
},
function(){
const fissure_8bit = (() => {
  // 地割れ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#170e20", D: "#3b1a2c", H: "#763532", J: "#ae4d2d",
    O: "#e68846", T: "#ea9956", I: "#ffd588"
  };

  // 左右に枝分かれするぎざぎざの地割れの中央ライン
  const midY = [
    15, 14, 14, 13, 12, 12, 11, 10, 10, 11,
    10, 9, 9, 8, 8, 7, 7, 6, 5
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 46;
    const crack = pulse(t, 1, 15, 19, 42);

    // 細く枝分かれする土色の裂け目＋広がる中央の黒い溝
    for (let i = 0; i < midY.length; i++) {
      const x = 2 + i;
      const my = midY[i];
      const weight = Math.max(0, 1 - Math.abs(i - 9) / 8);
      const half = Math.round(crack * 2.1 * weight);

      // 上側の土色の縁（ずれて開く）
      dot(x, my - half - 2, i % 3 ? "O" : "T");
      dot(x, my - half - 1, i % 2 ? "H" : "J");
      // 真っ黒く深い裂け目
      for (let y = my - half; y <= my + half; y++) {
        dot(x, y, y === my - half || y === my + half ? "D" : "K");
      }
      dot(x, my, "K");
      // 下側の土色の縁
      dot(x, my + half + 1, i % 2 ? "J" : "H");
      dot(x, my + half + 2, i % 3 ? "H" : "D");
    }

    // 左右に細く伸びる枝割れ
    const branch = Math.round(crack);
    dot(6, 8 - branch, "H"); dot(7, 9 - branch, "K"); dot(8, 10 - branch, "K");
    dot(12, 11 + branch, "K"); dot(13, 12 + branch, "K"); dot(14, 13 + branch, "H");
    dot(9, 14 + branch, "H"); dot(10, 15 + branch, "D");

    // 開いた中央に端から落ち込む小石
    for (const [sx, sy, at] of [[7, 8, 4], [13, 5, 9], [10, 7, 16]]) {
      const step = (t - at) / 11;
      if (step >= 0 && step < 0.85) {
        const px = sx + Math.round(step);
        const py = sy + Math.round(step * 4);
        dot(px, py, step < 0.45 ? "I" : "O");
      }
    }
    return canvas;
  };
})();
return fissure_8bit;
}
]);
