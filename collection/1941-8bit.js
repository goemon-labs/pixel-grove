window.pixelBatch("1941-8bit",[
function(){
const scrubbrush_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfdf", T: "#ec9345", G: "#ffbf55", O: "#cd702f",
    B: "#575677", I: "#ffd588", J: "#ab4e27", j: "#541f25",
    H: "#7e3823"
  };
  const brush = [
    ".............AA",
    ".......TTGOOA.B",
    ".....OGTTTIJJB.",
    "....ITTTGTTJOJ.",
    "...TTGTTjJTGJJ.",
    "..TITTjjHGGJJJ.",
    ".OTGjjHGTOJJJJ.",
    "OGTjHTGTOJJJJH.",
    "OTJJGTTJJJHJH..",
    "JGOJJJJOJJHJ...",
    ".JOJJHJHHJH....",
    "JHJHHJHHH......",
    "..HHHJH........",
    "...H.H........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const rub = Math.sin(t * Math.PI / 9) * pulse(t, 0, 4, 26, 36);
    bend(brush, 1, 1, j => (.94 - Math.max(0, j - 6) * .2) * rub);
    return canvas;
  };
})();
return scrubbrush_8bit;
},
function(){
const rubberglove_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffca26", Y: "#ffec72", O: "#f88a17"
  };
  const palm = [
    "GGGGGGGGGGG",
    "YYGGGGGGGGG",
    "YYGGGGGGGGG",
    "GYGGGGGGGGG",
    ".GGGGGGGGG.",
    "..GGGGGGG..",
    "..GGGGGGG..",
    ".GYYGGGGGG.",
    ".GGGGGGGGG.",
    "OOOOOOOOOOO",
    "GGGGGGGGGGG",
    "OOOOOOOOOOO"
  ];
  const thumb = [
    ".....YG",
    "....YGG",
    "...YGGO",
    "..GGGO.",
    ".GGGO..",
    "GGGO...",
    "GO....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(palm, 1, 5);
    const heights = [4, 6, 7, 6];
    heights.forEach((h, i) => {
      const curl = pulse(t, 2 + i * 3, 10 + i * 3, 20 + i * 3, 30 + i * 3);
      const x = 1 + i * 3;
      const y = 7 - Math.round(h * (1 - .31 * curl));
      dot(x, y, "G", 2, 7 - y);
      dot(x, y, "Y", 1, 6 - y);
      if (i) dot(x - 1, 5, "O");
    });
    const close = pulse(t, 10, 21, 25, 41);
    bend(thumb, 9, 5 - Math.round(close), j => (j - 6) * .29 * close);
    dot(9, 8, "G", 2, 2);
    return canvas;
  };
})();
return rubberglove_8bit;
},
function(){
const featherduster_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#8fcaff", i: "#edbeff", c: "#5d72eb", h: "#9e61f0",
    g: "#5a35ad", b: "#4132a0", A: "#acbfdf", S: "#818db3",
    W: "#fffefa", D: "#403048", J: "#af5126", I: "#ffe1a0"
  };
  const brush = [
    "......dd.....",
    "..ii.ddc.ii..",
    "..hh.ddcihh..",
    ".dhhcccghh.dd",
    "dchgccghhcccd",
    "ccggcbghgccch",
    ".bcbbghhhg.hi",
    "..bbbggghhhh.",
    "...bbcccddc..",
    "....bbccchh..",
    ".....ggghih..",
    ".......hh...."
  ];
  const binding = [
    ".A..",
    "SWA.",
    ".SAW",
    "..SA",
    "...D"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const sweep = Math.sin(t * Math.PI / 20);
    const trail = Math.sin((t - 4) * Math.PI / 20);
    const x = Math.round(.74 * sweep);
    line(0, 15, 7 + x, 8 + x, "J", 2);
    line(0, 15, 7 + x, 8 + x, "I");
    bend(brush, 3 + x, 0, j => (9 - j) * .1 * trail);
    paint(binding, 5 + x, 6 + x);
    return canvas;
  };
})();
return featherduster_8bit;
},
function(){
const laundrynet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#ffffff", A: "#abc7ea", B: "#485184",
    p: "#ff84a9", r: "#da3973", D: "#302d4f"
  };
  const mesh = [
    "..CCCCCCCCCCC..",
    ".CWWWWWWWWWWWC.",
    "CWWCWWWCWWWCWWC",
    "CWCWCWCWCWCWCWC",
    "CCWWWCWWWCWWWCC",
    "CWCWCWCWCWCWCWC",
    "CWWCWWWCWWWCWWC",
    "CWCWCWCWCWCWCWC",
    "CCWWWCWWWCWWWCC",
    "CWCWCWCWCWCWCWC",
    ".CWWWWWWWWWWWC.",
    "..AAAAAAAAAAA.."
  ];
  const tab = [
    "WCA",
    ".BA",
    ".AA"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const open = pulse(t, 4, 18, 22, 42);
    bend(mesh, 1, 3, j => .7 * Math.sin((j - 5) * .7) * open);
    dot(1, 3, "p", 15, 2);
    dot(2, 4, "r", 13);
    const x = 13 - Math.round(9 * open);
    for (let i = x; i < 15; i++) {
      const gap = Math.round(open * Math.sin(Math.PI * (i - x) / (15 - x)));
      dot(i, 4 - gap, "D", 1, 1 + 2 * gap);
      dot(i, 3 - gap, "p");
      dot(i, 5 + gap, "p");
    }
    paint(tab, x - 1, 3);
    return canvas;
  };
})();
return laundrynet_8bit;
},
function(){
const lintroller_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7f7d", R: "#f33743", E: "#bd1734", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", D: "#302d4f", S: "#778fbf",
    B: "#485184"
  };
  const handle = [
    "..PR....",
    ".RRPRR..",
    "..ERRRPR",
    "...AERRR",
    "..CA..EE",
    ".CA.....",
    "CA......",
    "A.......",
    "A.......",
    "A.......",
    "AAA....."
  ];
  const roll = [
    "..CCCCCCCC..",
    ".WWWWWWWACC.",
    "WWWWWWWWCWCC",
    "CCCCCCCCWDDC",
    "CCCCCCCCWDSC",
    "CCCCCCCCCWCA",
    ".AAAAAAAAAC.",
    "..BBBBBBBB.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const rollBy = Math.sin(t * Math.PI / 22);
    const x = 1 + Math.round(rollBy);
    paint(handle, x, 1);
    paint(roll, x + 3, 8);
    for (let i = 0; i < 4; i++) {
      dot(x + 4 + 2 * i, 11 + Math.round(2 * rollBy), "S");
    }
    return canvas;
  };
})();
return lintroller_8bit;
},
function(){
const toiletbrush_8bit = (() => {
  // トイレブラシ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff",
    S: "#778fbf", A: "#abc7ea", C: "#daefff", W: "#ffffff"
  };

  const handleBase = [
    ".cc.......",
    "c.dn......",
    "bcdd......",
    ".bcc......",
    "..bcc.....",
    "...bcc....",
    "....bcc...",
    ".....bca..",
    "......baa.",
    ".......aa."
  ];

  const handleLeft = [
    "..cc......",
    ".c.dn.....",
    ".bcdd.....",
    ".bcc......",
    "..bcc.....",
    "...bcc....",
    "....bcc...",
    ".....bca..",
    "......baa.",
    ".......aa."
  ];

  const handleRight = [
    "cc........",
    "c.d.......",
    "bcd.......",
    ".bcc......",
    "..bcc.....",
    "...bcc....",
    "....bcc...",
    ".....bca..",
    "......baa.",
    ".......aa."
  ];

  // 丸く長い植毛部（明るい背景でも輪郭が読めるよう下・右に青灰の陰を配置）
  const headBase = [
    ".CC..CC...",
    "CWWWWWAC..",
    "CWWCWWWAC.",
    "CWWWWWWAS.",
    "CWWWWWAAAS",
    ".CWWAAWAAS",
    ".ACWAAWASS",
    "..AAAWAAAS",
    "...AAAAAS.",
    "....SSSS.."
  ];

  const headSquash = [
    ".CC...CC...",
    "CWWWWWWAC..",
    "CWWWWWWWAS.",
    "CWWCWWWAAS.",
    "CWWAAAAASS.",
    ".ACAAWAASS.",
    "..AAAWAAAS.",
    "...ASSS.S.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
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
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const press = pulse(t, 4, 14, 19, 34);
    const twist = Math.sin(t * Math.PI / 7) * press;
    const dx = Math.round(press);
    const dy = Math.round(press);
    const hdx = Math.round(twist * 0.9);
    const handle = twist > 0.35 ? handleRight : twist < -0.35 ? handleLeft : handleBase;
    const squashed = press > 0.48;

    // 植毛部を奥に置き、押し下げ時は左右へ広げる
    if (squashed) {
      paint(headSquash, 8 + hdx, 11);
    } else {
      paint(headBase, 8 + hdx, 9);
      if (twist > 0.4) dot(10 + hdx, 11, "W");
      if (twist < -0.4) dot(13 + hdx, 14, "W");
    }

    // フック穴のある細長い水色の柄
    paint(handle, 2 + dx, 2 + dy);
    return canvas;
  };
})();
return toiletbrush_8bit;
},
function(){
const doorchain_8bit = (() => {
  // ドアチェーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  // 左の銀留め板（ネジ穴付き）
  const plate = [
    ".AAA.",
    "AWWCS",
    "ASDSS",
    "ASCCS",
    "ASCCS",
    "ASCCS",
    "ASCCS",
    "ASCCS",
    "ASDSS",
    "ABSAB",
    ".BBB."
  ];

  // 右の切り込み付き長い受け金具
  const track = [
    ".AAAAAAAAAAA.",
    "AWWWCCCCCCCAB",
    "ASDDDDDDDCSAB",
    "ADKKKKKKKDSAB",
    "ADKKKKKKKDSAB",
    "ASDDDDDDDSSAB",
    "ASSSSSSSSSAAB",
    ".BBBBBBBBBBB."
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
    ctx.clearRect(0, 0, 24, 24);
    const t = frame % 48;
    const slide = pulse(t, 3, 18, 26, 43);

    // 左留め板と右受け金具
    paint(plate, 2, 5);
    paint(track, 9, 6);

    // 溝を動く鎖の先端位置とたるみ
    const sx = 4;
    const ex = 11 + Math.round(5 * slide);
    const sag = 8.5 - 3.2 * slide;
    const steps = 11;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = Math.round(sx + (ex - sx) * (0.5 - 0.5 * Math.cos(Math.PI * u)));
      const y = Math.round(10 + sag * Math.sin(Math.PI * u));
      dot(x, y, i % 2 ? "S" : "B");
      if (i > 0 && i < steps) {
        dot(x, y - 1, i % 2 ? "C" : "D");
      }
    }

    // 両端の丸い留めピン
    for (const px of [sx, ex]) {
      dot(px, 10, "W");
      dot(px + 1, 10, "A");
      dot(px, 11, "A");
      dot(px + 1, 11, "S");
    }
    return canvas;
  };
})();
return doorchain_8bit;
},
function(){
const coolerbox_8bit = (() => {
  // クーラーボックス　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  // 白い厚手のふた＋青い保冷箱本体
  const body = [
    ".SSWWWWWWWWWWWWSS.",
    "ASWWWWWWWWWWWWWCSA",
    "BAAAAAAAAAAAAAAAAA",
    "BSSSSSSSDDDSSSSSSB",
    ".bcccccccccccccca.",
    ".bcnddccccccccbba.",
    ".bcnddccccccccbba.",
    ".bcdddcccccccbbba.",
    ".bbccccccccccbbba.",
    ".abbbbbbbbbbbbbaa.",
    "..BBBBBBBBBBBBBB.."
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
    const t = frame % 50;
    const up = pulse(t, 0, 8, 9, 23) - 1.55 * pulse(t, 24, 31, 33, 47);
    const topY = Math.round(5 - up * 3);

    // 可動式の白い取っ手（両脇の留め丸から上に立つ・手前に倒れる）
    const pivotY = 12;
    const lo = Math.min(topY, pivotY);
    const hi = Math.max(topY, pivotY);
    for (let y = lo; y <= hi; y++) {
      dot(2, y, y < pivotY ? "C" : "S");
      dot(3, y, y < pivotY ? "W" : "A");
      dot(18, y, y < pivotY ? "A" : "S");
      dot(19, y, y < pivotY ? "S" : "B");
    }
    // 取っ手の上辺・握り部
    const barY = Math.max(2, Math.min(19, topY));
    for (let x = 3; x <= 18; x++) {
      const ink = (x >= 7 && x <= 14) ? "B" : (x < 10 ? "W" : "A");
      dot(x, barY, ink);
    }
    for (let x = 4; x <= 17; x++) {
      if (barY !== topY || Math.abs(up) > 0.2) {
        dot(x, barY === topY ? barY + (up >= 0 ? 1 : -1) : barY, x >= 7 && x <= 14 ? "S" : "C");
      }
    }

    // 箱本体（取っ手の後ろに置かず見せる）
    paint(body, 2, 8);

    // 倒れた時の取っ手を手前に描く（すっきり1px厚で青い箱にかぶりすぎない）
    if (up < -0.15) {
      const frontY = Math.min(16, Math.round(11 - up * 3.0));
      for (let y = 12; y <= frontY; y++) {
        dot(2, y, "A");
        dot(19, y, "S");
      }
      for (let x = 3; x <= 18; x++) {
        dot(x, frontY, (x >= 7 && x <= 14) ? "S" : "W");
      }
    } else if (up > 0.1) {
      // ふたの上に立ち上がる取っ手を強調
      for (let x = 4; x <= 17; x++) {
        dot(x, barY, (x >= 7 && x <= 14) ? "S" : "W");
      }
      for (let x = 7; x <= 14; x++) dot(x, barY + 1, "B");
    }

    // 両脇の取り付け丸金具
    for (const px of [2, 19]) {
      dot(px, 11, "W");
      dot(px, 12, "S");
    }

    // 正面中央の留め具（跳ねる）
    const hop = Math.round(2 * pulse(t, 19, 23, 24, 29));
    dot(10, 10 - hop, "W");
    dot(11, 10 - hop, "C");
    dot(10, 11 - hop, "A");
    dot(11, 11 - hop, "S");
    dot(10, 12 - hop, "S");
    dot(11, 12 - hop, "B");
    return canvas;
  };
})();
return coolerbox_8bit;
},
function(){
const messkit_8bit = (() => {
  // 飯ごう　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#818db3", A: "#acbfdf", C: "#deeeff", W: "#fffefa",
    Y: "#f0eea5", V: "#293026", N: "#53662c", U: "#8b9c41",
    L: "#bfcd65"
  };

  // くびれのあるオリーブ色の金属飯ごう
  const tin = [
    ".WULLVUNLLNVVW.",
    ".SULLVUNLLNUVS.",
    "..ULLVUNLLNUV..",
    "..ULLVUNLLNUV..",
    "..ULLVUNLLNUV..",
    "..ULLVUNLLNUV..",
    "..UUUVUNUUUUV..",
    "...NNVVNNNNV...",
    "...VVVVVVVVV...",
    "....VVV.VVV...."
  ];

  // ふちが張り出すふた
  const lid = [
    "..NLLN..NUNN..",
    ".NLYYLNNUUUUN.",
    ".NLLLLNNUUUUN.",
    "VULLLNNUUUUUUV",
    ".VVVVVVVVVVVV."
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
    const sway = Math.sin(t * Math.PI / 27);
    const rise = Math.round(2 * pulse(t, 8, 18, 21, 32));
    const bx = Math.round(sway * 1.1);
    const by = Math.round(Math.abs(sway) * 0.6);

    // 細い銀のつる（左右の金具から弧を描く）
    const pts = [
      [3, 10], [3, 8], [4, 6], [5, 4], [7 + bx, 3 + by],
      [9 + bx, 2 + by], [10 + bx, 2 + by], [11 + bx, 2 + by], [12 + bx, 2 + by],
      [14 + bx, 3 + by], [16, 4], [17, 6], [18, 8], [18, 10]
    ];
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      dot(px, py, i >= 5 && i <= 8 ? "C" : i < 5 ? "A" : "S");
    }

    // 飯ごう本体と両脇の金具
    paint(tin, 4, 10);
    dot(3, 10, "W"); dot(3, 11, "S");
    dot(18, 10, "A"); dot(18, 11, "S");

    // 浮き上がるふた
    paint(lid, 4, 6 - rise);
    return canvas;
  };
})();
return messkit_8bit;
},
function(){
const tarpshelter_8bit = (() => {
  // タープ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#575677", S: "#778fbf", A: "#acbfdf", M: "#7a1536",
    E: "#bd1734", R: "#f33743", H: "#7e3823", J: "#9e3921",
    O: "#ee5b16", T: "#ff8624", G: "#ffac32", Y: "#fff393"
  };

  // オレンジの布（下側の影は開いた側面から覗く裏面）
  const cloth = [
    "...HH......HH...",
    "...TGEE..EEGH...",
    "..TTGGYGGGGOOE..",
    ".TTGGGGGGGOOORE.",
    ".TTTGGGGOOOOORE.",
    "TTTOOOOOOOOROOE.",
    "OOJJJJJJJJJJEEO.",
    ".HJJ......JJJH.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 40;
    const breeze = Math.sin(t * Math.PI / 20);

    // 二本のポール（側面が透けて向こうが見える）
    for (let y = 7; y <= 18; y++) {
      dot(6, y, y < 16 ? "A" : "B");
      dot(15, y, y < 16 ? "A" : "B");
    }
    dot(6, 18, "B"); dot(15, 18, "B");

    // 左右に伸びる張り綱とペグ
    for (let i = 0; i < 4; i++) {
      dot(5 - i, 9 + i * 2, i < 3 ? "T" : "B");
      dot(5 - i, 10 + i * 2, i < 2 ? "H" : "B");
      dot(16 + i, 9 + i * 2, i < 3 ? "T" : "B");
      dot(16 + i, 10 + i * 2, i < 2 ? "H" : "B");
    }
    dot(2, 17, "B"); dot(2, 18, "B");
    dot(19, 17, "B"); dot(19, 18, "B");

    // 風で中央がふわりと持ち上がるタープ布
    cloth.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dx = i - 7.5;
        const lift = Math.round((1.5 - Math.abs(dx) * 0.19) * breeze);
        dot(3 + i, 5 + j - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return tarpshelter_8bit;
}
]);
