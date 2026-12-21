window.pixelBatch("1961-8bit",[
function(){
const lynx_8bit = (() => {
  // オオヤマネコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", P: "#ff7f7d",
    H: "#783b28", J: "#aa4b29", O: "#cf723a", T: "#ef9f51",
    I: "#ffcd86", F: "#fff0cd"
  };

  // 右向きで四足立ちするオオヤマネコ（白頬毛・赤茶斑点・短い黒尾）
  const body = [
    "...........TT.T..",
    "..........TTITTI.",
    "..........TTTTTT.",
    ".........IIITIIF.",
    "........WWITIFPK.",
    ".........WWIIFF..",
    "..DD.OOTOTTTFFF..",
    ".DKD.TTHTHIIFFFF.",
    ".K.O.TOTTHIIFFFF.",
    ".....THTTTIIFFF..",
    ".....TTOOTIIJTTJ.",
    ".....TTJ.TT.ITTJ.",
    ".....JJ..JJ.FFI..",
    ".....JJ..JJ.FF..."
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
    const twitch = pulse(t, 3, 8, 9, 13) - 0.65 * pulse(t, 12, 15, 16, 22);
    const shift = Math.round(twitch);

    paint(body, 2, 6);

    // 尻尾の付け根を体としっかり接続
    dot(5, 12, "O"); dot(6, 13, "T");

    // 先に黒い房のある大きな耳（ぴくりと振る・端から1px以上内側）
    dot(13, 5, "T"); dot(14, 5, "P");
    dot(13 + shift, 4, "K"); dot(13 + shift, 3, "K");
    dot(16, 5, "T");
    dot(17 + shift, 4, "K"); dot(17 + shift, 3, "K");

    // 瞬きする目
    if (t >= 15 && t <= 18) {
      dot(15, 9, "K"); dot(16, 9, "K");
    } else {
      dot(15, 8, "K"); dot(15, 9, "K");
      dot(16, 8, "W");
    }
    return canvas;
  };
})();
return lynx_8bit;
},
function(){
const waterbuffalo_8bit = (() => {
  // スイギュウ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#322e42", B: "#535164", S: "#777993", A: "#abaabf",
    C: "#dfeefa", W: "#fffef6", J: "#ae6c69"
  };

  // 灰黒色の丈夫な胴
  const body = [
    "..BBSSSSBBB..",
    ".BSSSSBBBBBB.",
    "BBBBBBBBBBDD.",
    "BBBSSBBBBDDDD",
    "BBBDBBBBBDDDD",
    "BBDDBBBBDDDD.",
    ".BBDDBBBDDDD.",
    ".BD..DDD..DD.",
    ".SD..SS...BB.",
    ".SS..SS...BB."
  ];

  // 横に張って上に反る太い灰白の角と幅広い鼻のある頭
  const head = [
    "CS....SC",
    ".CA..AC.",
    ".CSBBSC.",
    ".SBSSBS.",
    ".BDSBDS.",
    ".DBSSAA.",
    "..ASAAA.",
    "..SBBS.."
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
    const t = frame % 54;
    const nod = Math.round(2 * pulse(t, 4, 19, 25, 44));
    const wag = Math.sin(t * Math.PI / 27);

    // 房のある細い尾（左右にしなる）
    for (let j = 0; j < 7; j++) {
      const tx = 3 + Math.round((j / 6) * 1.6 * wag);
      dot(tx, 9 + j, j >= 5 ? "D" : "B");
    }

    // 胴体と四脚
    paint(body, 4, 8);

    // ゆっくり下がる頭と太い灰白の角
    paint(head, 12, 4 + nod);
    // 左の耳と目
    dot(12, 7 + nod, "J");
    dot(15, 7 + nod, "W"); dot(16, 7 + nod, "D");
    dot(18, 7 + nod, "D");
    return canvas;
  };
})();
return waterbuffalo_8bit;
},
function(){
const proboscismonkey_8bit = (() => {
  // テングザル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", P: "#db6247", H: "#783b28",
    J: "#96391e", O: "#cb5123", T: "#ef8c43", I: "#ffda94",
    F: "#fff2cf", s: "#fa9667", t: "#ffc399", w: "#e1b588"
  };

  // 腰を下ろした足と長い尾
  const legs = [
    ".JJJ...HHOOO...",
    "JwwwJ.HHTTTTO..",
    "JwwwJ.HHTTTTH..",
    ".JJw..OOTTTTJO.",
    "..J...JJIIITTTJ",
    "...JJJ.JJJJJJJ."
  ];

  // 呼吸でふくらむ胴（薄い腹）
  const body = [
    ".JJOOOI.",
    "JOTTTFFI",
    "HOTTTFFF",
    "HOTTTFFF",
    ".HOOIIF.",
    "..JJOO.."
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
    const breath = pulse(t, 0, 18, 23, 43);
    const up = Math.round(breath);
    const noseSwing = Math.round(Math.sin(t * Math.PI / 12) * 0.7);

    // 長いクリーム色の尾（くるっと巻く）
    dot(2, 13, "w"); dot(2, 12, "w"); dot(3, 11, "w");
    dot(4, 11, "J"); dot(5, 12, "J");
    paint(legs, 2, 14);

    // 胸をふくらませる胴体
    paint(body, 7, 9 - up);
    if (breath > 0.45) {
      for (let y = 10 - up; y <= 13 - up; y++) dot(15, y, "F");
    }

    // 赤茶の丸い頭
    const head = [
      "..TTTJJ..",
      ".TTTTTOJ.",
      ".TTOsssH.",
      "PJJsssss.",
      ".JJtssst.",
      "..Itttt.."
    ];
    paint(head, 8, 3 - up);

    // 瞬きする目
    if (t >= 18 && t <= 20) {
      dot(13, 6 - up, "K"); dot(14, 6 - up, "K");
    } else {
      dot(13, 5 - up, "K"); dot(13, 6 - up, "K");
      dot(14, 5 - up, "W");
    }

    // 垂れ下がる大きな肌色の鼻（少し揺れる）
    dot(15, 6 - up, "s"); dot(16, 6 - up, "s");
    dot(16, 7 - up, "t"); dot(17, 7 - up, "s");
    dot(16 + noseSwing, 8 - up, "t"); dot(17 + noseSwing, 8 - up, "s");
    dot(16 + noseSwing, 9 - up, "P"); dot(17 + noseSwing, 9 - up, "P");
    dot(16 + noseSwing, 10 - up, "P");
    return canvas;
  };
})();
return proboscismonkey_8bit;
},
function(){
const mandarinduck_8bit = (() => {
  // オシドリ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", M: "#7a1536",
    R: "#f33743", H: "#783b28", J: "#952f1b", O: "#dc5220",
    T: "#ff9c3d", G: "#ffb533", Y: "#ffe673", I: "#ffda94",
    Q: "#173649", Z: "#127763", X: "#52cd86"
  };

  // 体と短い脚
  const body = [
    ".QZ...........",
    "QZZDDDDDD.DDD.",
    ".QDZZZZZWWWDW.",
    ".QQIIOOOWWWWD.",
    "..QOTTTTOWWDW.",
    "...QOOIIWWWD..",
    "....QWWWWWDD..",
    ".....J...J....",
    "....OOO.OOO..."
  ];

  // 白い眉の線・赤いくちばし・緑の後頭部
  const head = [
    "..QZZX..",
    ".QZZXXJ.",
    "QZZWWWW.",
    "QZWKWGR.",
    "QZWWRRRF",
    ".TOOGJM.",
    ".OOGJ..."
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
    const t = frame % 44;
    const nod = Math.round(pulse(t, 4, 14, 17, 33));
    const fan = pulse(t, 9, 19, 23, 40);

    paint(body, 2, 10);

    // 帆のように立つ橙の飾り羽（軽く開く）
    const sx = Math.round(fan * 1.4);
    const sail = [
      "H...",
      "HO..",
      "HGY.",
      "HGO.",
      ".OJH"
    ];
    sail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dx = j < 2 ? -sx : 0;
        dot(4 + i + dx, 6 + j, row[i]);
      }
    });

    // 頭（一度引いて戻る）
    paint(head, 11 - nod, 4 + nod);
    return canvas;
  };
})();
return mandarinduck_8bit;
},
function(){
const mackerel_8bit = (() => {
  // サバ　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", B: "#5c5b7a", S: "#8496b8", A: "#b7c7e0",
    C: "#dfeefa", W: "#fffef6", Y: "#ffe673", Q: "#153459",
    Z: "#087e86", X: "#39d7b8"
  };

  // 右向き紡錘形のサバ本体
  const body = [
    ".......Q.......",
    "....QZZQQQQQ...",
    "..QZXQZXQXZQKY.",
    ".QZXQZXQZXQZKKY",
    "QZZXXXXXXXXZKKQ",
    "QCCCCSWWWWWWCCC",
    ".QCCCWWWWWWCCQ.",
    "...SSQCCCCAQ...",
    "....SQQQ......."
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
    const t = frame % 24;
    const kick = Math.round(Math.sin(t * Math.PI / 6) * 1.4);
    const dx = Math.round(Math.sin(t * Math.PI / 12));
    const dy = -dx;

    // 尾びれ（すばやく振る）
    dot(2 + dx, 7 + dy + kick, "Q");
    dot(3 + dx, 8 + dy + Math.round(kick * 0.6), "Z");
    dot(3 + dx, 9 + dy, "X");
    dot(4 + dx, 10 + dy, "Z");
    dot(3 + dx, 11 + dy, "X");
    dot(3 + dx, 12 + dy - Math.round(kick * 0.6), "Z");
    dot(2 + dx, 13 + dy - kick, "Q");

    // 胴体
    paint(body, 4 + dx, 6 + dy);

    // 開閉するえら
    const gillShift = Math.round(pulse(t, 1, 7, 10, 19));
    dot(14 + dx - gillShift, 10 + dy, "Q");
    dot(14 + dx - gillShift, 11 + dy, "S");
    dot(14 + dx - gillShift, 12 + dy, "B");
    return canvas;
  };
})();
return mackerel_8bit;
},
function(){
const angelfish_8bit = (() => {
  // エンゼルフィッシュ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#2a243f", B: "#52516b", S: "#8496b8",
    A: "#b7c7e0", C: "#dfeefa", W: "#fffef6", O: "#cb7130",
    G: "#ffb735", Q: "#333459"
  };

  // 銀白のひし形胴にくっきりした黒い縦じま（3本）
  const body = [
    "...BDWWDDG...",
    "..BWDWWDDWO..",
    ".BWDWWWDDKKG.",
    "BWDWWWWDDKWOG",
    ".BWDWWWDDWCC.",
    "..BWDWWDDCA..",
    "...BDWWDBA..."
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
    const wave = Math.sin(t * Math.PI / 20);
    const bob = Math.round(wave);
    const tailSwing = Math.round(Math.sin(t * Math.PI / 10) * 1.0);

    // 尾びれ
    dot(3 + Math.abs(tailSwing), 8 + bob + tailSwing, "S");
    dot(4, 9 + bob, "A"); dot(5, 9 + bob, "C");
    dot(4, 10 + bob, "A"); dot(5, 10 + bob, "C");
    dot(4, 11 + bob, "A"); dot(5, 11 + bob, "C");
    dot(3 + Math.abs(tailSwing), 12 + bob - tailSwing, "S");

    // 上下に長くとがった背びれ・臀びれ（波打つ）
    for (let j = 0; j < 5; j++) {
      const fdx = Math.round(wave * (4 - j) * 0.35);
      dot(9 + fdx, 2 + j + bob, j < 2 ? "G" : "D");
      dot(10 + fdx, 2 + j + bob, j < 2 ? "S" : "B");
      if (j > 0) dot(11 + fdx, 2 + j + bob, "A");
    }
    for (let j = 0; j < 5; j++) {
      const fdx = Math.round(wave * j * 0.35);
      dot(9 + fdx, 14 + j + bob, j > 2 ? "D" : "B");
      dot(10 + fdx, 14 + j + bob, "A");
      if (j < 3) dot(11 + fdx, 14 + j + bob, "C");
    }

    // 糸のような二本の腹びれ
    for (let j = 0; j < 5; j++) {
      const fx = Math.round(Math.sin(t * Math.PI / 20 + j * 0.5) * 0.7);
      dot(13 + fx - Math.floor(j * 0.5), 14 + j + bob, "C");
      dot(15 + fx - Math.floor(j * 0.5), 14 + j + bob, "Q");
    }

    // 銀色のひし形胴と縦じま
    paint(body, 6, 7 + bob);
    return canvas;
  };
})();
return angelfish_8bit;
},
function(){
const gurnard_8bit = (() => {
  // ホウボウ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", M: "#741e2c", R: "#ed4524",
    P: "#ff9265", H: "#783b28", J: "#a64e29", O: "#cf3617",
    T: "#e5964e", Y: "#ffe673", I: "#ffda94", N: "#167341",
    U: "#43b746", L: "#b1ed58", Z: "#098d9d", X: "#2dd1c5",
    c: "#198be8"
  };

  // 右向きの細長い赤い体＋ごつごつした大きな頭
  const body = [
    ".M........J..J..M..",
    "MRM......JOJ.JMMRY.",
    "MPPR..MRPPPTTRKWKY.",
    "MRRRRRRRPPPRRMKKYRM",
    ".MMMRRRRRRRRPPYYPPM",
    "...MMMRRRRRPPPIIPM.",
    "......MMMMMMIIIIM.."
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
    const flare = pulse(t, 1, 17, 23, 44);
    const y = Math.round(Math.sin(t * Math.PI / 24) * 1.1);

    // 下に伸びる細い指のようなひれ
    for (let i = 0; i < 3; i++) {
      const rx = 12 + i * 2;
      const sway = Math.round(flare);
      dot(rx, 13 + y, "P");
      dot(rx - 1 + sway, 14 + y, "T");
      dot(rx - 1 + sway, 15 + y, "H");
      if (i < 2) dot(rx - 2 + sway, 16 + y, "P");
    }

    // 本体
    paint(body, 1, 7 + y);

    // 扇形に広がって閉じる緑の大きな胸びれ（青い縁と斑点）
    const fanH = Math.round(4 + 4 * flare);
    for (let j = 0; j < fanH; j++) {
      const left = 5 + Math.floor((j / Math.max(1, fanH - 1)) * 3);
      const right = 13;
      for (let x = left; x <= right; x++) {
        const edge = x === left || j === fanH - 1 || j === 0;
        const spot = !edge && ((x + j * 2) % 3 === 0);
        dot(x, 10 + y + j - Math.round(flare * 1.2), edge ? "c" : spot ? "L" : j % 2 ? "N" : "Z");
      }
    }
    return canvas;
  };
})();
return gurnard_8bit;
},
function(){
const moray_8bit = (() => {
  // ウツボ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", M: "#7a1536", j: "#462332",
    H: "#77401c", O: "#cd702f", T: "#dd8622", G: "#f5b138",
    Y: "#fff393", I: "#ffe991"
  };

  // 緩いS字のウツボの胴（黄土色地に黒褐色のまだら＋低い背びれ）
  const body = [
    ".........HH......",
    "........OGGH.....",
    ".......OGjGOH....",
    ".......OGGGIH....",
    "......OGYjGGIH...",
    "......OOGGGjIH...",
    "..H...OGGGjGIIH..",
    ".OGH..HGGGGGIIH..",
    "OGjGHHOGGGjGIHH..",
    "OGGGIOOGGGGGGHH..",
    "HHIGjGGGGjGIIH...",
    "..HGGGGGjGIIHH...",
    "...HIIIIIIIIH....",
    "....HHHIIHHH....."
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
    const t = frame % 44;
    const gape = pulse(t, 4, 15, 18, 33);
    const wave = Math.sin(t * Math.PI / 22);

    // うねる尾と胴体
    body.forEach((row, j) => {
      const dx = Math.round(Math.sin(j * 0.42) * wave * 1.1);
      for (let i = 0; i < row.length; i++) {
        dot(2 + i + dx, 6 + j, row[i]);
      }
    });

    // 口の奥（赤い喉）
    const open = Math.round(2 * gape);
    if (open > 0) {
      for (let y = 7; y <= 7 + open; y++) {
        for (let x = 14; x <= 17; x++) dot(x, y, "M");
      }
    }

    // 上あごと目
    for (let x = 12; x <= 18; x++) {
      dot(x, 5, x < 16 ? "T" : "G");
      dot(x, 6, x === 14 ? "W" : x === 15 ? "K" : "G");
      dot(x, 7, "H");
    }
    // 白い歯（上）
    dot(16, 7, "W"); dot(18, 7, "W");

    // 下あご（開閉する）
    for (let x = 12; x <= 18; x++) {
      dot(x, 8 + open, x === 16 || x === 18 ? "W" : "H");
      dot(x, 9 + open, x < 17 ? "I" : "H");
    }
    return canvas;
  };
})();
return moray_8bit;
},
function(){
const newt_8bit = (() => {
  // イモリ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#292138", B: "#46445b", S: "#747587",
    W: "#fffef6", M: "#7a1536", R: "#ff5122", P: "#ff7f7d",
    G: "#ffb735"
  };

  // 黒褐色の背＋赤橙の腹＋四足（丸い指）
  const body = [
    "...BBBSSSSB...",
    ".DDDBBBBBDDD..",
    "DDDBBBDDDDRRR.",
    ".DDDDRRRRRRRR.",
    "..BB.MMMMM.BB.",
    ".BSB.......BSB",
    "BS.S......BS.S"
  ];

  // 首を持ち上げる頭
  const head = [
    ".SSGG..",
    "BSGKWG.",
    "BBGGKKB",
    ".MPPPB.",
    ".MRRR.."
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
    const t = frame % 44;
    const lift = Math.round(pulse(t, 3, 13, 20, 34));
    const wag = Math.sin(t * Math.PI / 22);

    // 左右に薄く長い尾（先が横へくねる）
    const tail = [
      "...DD",
      "..DBB",
      ".DD..",
      "DB...",
      "DS...",
      ".BS..",
      ".BRD.",
      "..RBD"
    ];
    tail.forEach((row, j) => {
      const dx = Math.round(Math.max(0, 5 - j) * 0.25 * wag);
      for (let i = 0; i < row.length; i++) {
        dot(2 + i + dx, 5 + j, row[i]);
      }
    });

    // 奥の足
    dot(7, 15, "S"); dot(8, 15, "B");
    dot(16, 15, "S"); dot(17, 15, "B");

    // 胴体と手前の足
    paint(body, 5, 11);

    // 首を少し持ち上げる頭
    paint(head, 13, 8 - lift);
    return canvas;
  };
})();
return newt_8bit;
},
function(){
const divingbeetle_8bit = (() => {
  // ゲンゴロウ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", B: "#5c5b7a", S: "#8496b8", W: "#fffef6",
    H: "#783b28", T: "#e5964e", G: "#ffb735", Y: "#ffe673",
    V: "#0f3c36", Q: "#10313a", Z: "#186650", X: "#58ad80"
  };

  // 黄の縁を持つつやのある深緑の楕円甲羅＋小さな触角
  const shell = [
    "...GGGGGGGG...",
    ".GGYYVVVVYYGG.",
    "GYXXWWZZVVVGV.",
    "GYXZZVVVVZZQT.",
    "GYQVVVVVVQKKT.",
    "GYQQQQQQQZQQK.",
    "GGQZZZVVZZQTT.",
    ".GGQQQZZQGGV..",
    "..GGGGGGGGG..."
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
    const t = frame % 36;
    const swim = pulse(t, 3, 12, 15, 31);
    const drift = Math.round(1.5 * swim);

    // 細い前・中脚
    dot(11 + drift, 5, "B"); dot(12 + drift, 4, "B");
    dot(11 + drift, 16, "B"); dot(12 + drift, 17, "B");
    dot(14 + drift, 6, "B"); dot(15 + drift, 5, "H");
    dot(14 + drift, 15, "B"); dot(15 + drift, 16, "H");

    // 毛の生えた幅広の後ろ脚（左右同時に開いてかく）
    const kick = Math.round(3.5 * (1 - 2 * swim));
    for (let j = 0; j < 4; j++) {
      const fx = 5 + drift - Math.round((kick * j) / 4);
      dot(fx, 6 - j, "Q");
      dot(fx + 1, 6 - j, "Z");
      dot(fx - 1, 6 - j, "S");
      dot(fx, 15 + j, "Q");
      dot(fx + 1, 15 + j, "Z");
      dot(fx - 1, 15 + j, "S");
    }

    // 本体
    paint(shell, 3 + drift, 6);

    // 小さな触角
    dot(17 + drift, 8, "H"); dot(18 + drift, 7, "T");
    dot(17 + drift, 12, "H"); dot(18 + drift, 13, "T");
    return canvas;
  };
})();
return divingbeetle_8bit;
}
]);
