window.pixelBatch("2131-8bit",[
function(){
const waterdispenser_8bit = (() => {
  // ウォーターサーバー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", S: "#778fbf", A: "#abc7ea", C: "#daefff",
    W: "#ffffff", E: "#bd1734", R: "#f33743", b: "#1552af",
    c: "#148cef", d: "#4dcfff"
  };

  const unit = [
    "..cccccc..",
    ".cdWdddcc.",
    ".cdWddccb.",
    ".cdddddcb.",
    ".bcddddbb.",
    "..BBBBBB..",
    "WWAAAAASSB",
    "SSSSSSSSSB",
    "SAABBBBSSB",
    "SABSSSSASB",
    "SABSSSSASB",
    "SACCCCCCSB",
    "SABWCCWCSB",
    "SABWCCWCSB",
    "SABCCCCCSB",
    "SAASSSSASB",
    "BBBBBBBBBB",
    ".B.BBBB.B."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tap = pulse(t, 5, 10, 23, 28) > 0.4 ? 1 : 0;
    for (let j = 0; j < unit.length; j++) {
      const row = unit[j];
      for (let i = 0; i < row.length; i++) dot(6 + i, 2 + j, row[i]);
    }
    // 赤と青の給水レバー
    dot(9, 11, "R"); dot(9, 12, "E");
    dot(12, 11 + tap, "c"); dot(12, 12 + tap, "b");
    if (tap) dot(12, 14, "d");
    // ボトル内を上がる泡
    for (let i = 0; i < 3; i++) {
      const rise = t - 9 - i * 6;
      if (rise < 0 || rise > 14) continue;
      const bx = 11 + Math.round(Math.sin(rise * 0.6 + i));
      const by = 6 - Math.round(rise * 0.28);
      if (by >= 3 && by <= 6) {
        dot(bx, by, "W");
        if (bx + 1 <= 13) dot(bx + 1, by, "d");
      }
    }
    return canvas;
  };
})();
return waterdispenser_8bit;
},
function(){
const condenserunit_8bit = (() => {
  // エアコンの室外機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", O: "#e67926", X: "#1adac3"
  };

  const body = [
    ".WWWWWWWWWWWWWWW..",
    "CWWDDDDDWWWCWWWWS.",
    "CWDDKKKDDWWBXBCCS.",
    "CCDKKKKKDWWCBBCAS.",
    "CCDKKKKKDWWCCCCAS.",
    "CCDKKKKKDWWSSSSASO",
    "CCDKKKKKDWWCCCCASO",
    "CCDKKKKKDWWSSSSAS.",
    "CWDDKKKDDWWCCCCAS.",
    "CWWDDDDDWWWSBBBS..",
    "SSSSSSSSSSSSSSS...",
    ".BBBBBBBBBBBBBB...",
    ".DDD........DDD...",
    "..DD........DD...."
  ];

  const pal = { ...palette, K: "#1b1933" };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }
    // 三枚羽根（回り始め、ゆっくり速度を落とす）
    const cx = 7, cy = 9;
    const angle = Math.PI * (1 - Math.cos(Math.PI * t / 48));
    for (let b = 0; b < 3; b++) {
      const a = angle + b * Math.PI * 2 / 3;
      for (let r = 1; r <= 3; r++) {
        const px = cx + Math.round(Math.cos(a) * r);
        const py = cy + Math.round(Math.sin(a) * r);
        dot(px, py, r === 3 ? "S" : "B");
        const px2 = cx + Math.round(Math.cos(a + 0.35) * (r * 0.85));
        const py2 = cy + Math.round(Math.sin(a + 0.35) * (r * 0.85));
        dot(px2, py2, "B");
      }
    }
    dot(cx, cy, "A");
    // 丸い金網の格子
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) % 2 === 0) {
        dot(cx + i, cy, "C");
        dot(cx, cy + i, "C");
      }
    }
    dot(cx, cy, "W");
    return canvas;
  };
})();
return condenserunit_8bit;
},
function(){
const soupspoon_8bit = (() => {
  // れんげ　12fps・38コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    b: "#1a54b2", B: "#485184"
  };

  const rest = [
    "................WW",
    "...............WWC",
    "..............WWCS",
    ".............WWCAS",
    "............WWCAS.",
    "...........WWCAS..",
    "..........WWCAS...",
    ".........WWCAS....",
    "....bbbbWWCAS.....",
    "..bbWWWbWWAS......",
    ".bWWSSSWWAS.......",
    "bWWSAAAWWbS.......",
    "bWAWWCWWbS........",
    "bWAWWWCbAS........",
    "SSbbbbAAS.........",
    ".SSSSSSS.........."
  ];

  const scoop = [
    "...............WW.",
    "..............WWC.",
    ".............WWCS.",
    "............WWCAS.",
    "...........WWCAS..",
    "..........WWCAS...",
    ".........WWCAS....",
    "....bbbbWWCAS.....",
    "..bbWWWbWWAS......",
    ".bWWSSSWWAS.......",
    "bWWSAAAWWbS.......",
    "bWAWWCWWbS........",
    "bWAWWWCbAS........",
    "SSbbbbAAS.........",
    ".SSSSSSS.........."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 38;
    const s = pulse(t, 3, 14, 16, 32);
    const rows = s > 0.45 ? scoop : rest;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 3 + j, row[i]);
    }
    if (s > 0.1) {
      const shift = Math.round(s * 2);
      dot(5 + shift, 14 - shift, "W");
      dot(6 + shift, 14 - shift, "W");
    }
    return canvas;
  };
})();
return soupspoon_8bit;
},
function(){
const floursieve_8bit = (() => {
  // 粉ふるい　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const cup = [
    "...WWWWWWW...",
    ".WWDDDDDDDWW.",
    "WWDDBBBBBDDWC",
    "SCWWDDDDDWWCS",
    ".BCCWWWWWCCB.",
    ".BSCCAAASSSBB",
    ".BSWCCAAASSB.",
    ".BSWCCAAASSB.",
    ".BSWCCAAASSB.",
    ".BSWCCAAASSB.",
    ".BSWCCAAASSB.",
    ".BSSSSSSSSSB.",
    ".BWWWWWWWWWB.",
    ".BSSSSSSSSSB.",
    ".SDADADADADS.",
    ".BSBSBSBSBSB.",
    "..BBBBBBBBB..",
    "...DDDDDDD..."
  ];

  const handle = [
    "BBBB",
    "CCCA",
    "..CA",
    "..CA",
    "..CA",
    "..CA",
    "..SA",
    "SSSA",
    "BBB."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const press = pulse(t, 4, 10, 12, 17) + pulse(t, 18, 23, 24, 30);
    const dx = press > 0.45 ? 1 : 0;
    for (let j = 0; j < cup.length; j++) {
      const row = cup[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 2 + j, row[i]);
    }
    for (let j = 0; j < handle.length; j++) {
      const row = handle[j];
      for (let i = 0; i < row.length; i++) dot(14 + i, 7 + j, row[i]);
    }
    // 可動レバー（二度引かれる）
    for (let y = 9; y <= 13; y++) {
      dot(15 + dx, y, y === 9 ? "W" : "S");
    }
    // 口の奥の羽根（回る）
    const angle = Math.PI * (Math.min(1, Math.max(0, (t - 4) / 9)) + Math.min(1, Math.max(0, (t - 18) / 7)));
    const wx = Math.round(3 * Math.cos(angle));
    const wy = Math.round(Math.sin(angle));
    dot(8 - wx, 4 - wy, "A");
    dot(8 + wx, 4 + wy, "A");
    dot(8, 4, "W");
    return canvas;
  };
})();
return floursieve_8bit;
},
function(){
const earthenpot_8bit = (() => {
  // 土鍋　12fps・44コマ（完全不透明の湯気）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#4c2935", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588", F: "#fff1c0", A: "#c4d6eb",
    W: "#ffffff"
  };

  const pot = [
    "TT..............OO",
    "JJHHHHHHHHHHHHHHJJ",
    ".HHJJJJJJJJJJJJHH.",
    ".DDHTTOOOOOOJJHHDD",
    "..DDHJOOOOJJJHHDD.",
    "...DDHHHHHHHHDDD..",
    "....DDDDDDDDDDD..."
  ];

  const lid = [
    "......TIT.....",
    "......HHH.....",
    "...IIFFHFFII..",
    ".IFFFWWFFFFTI.",
    "ITIIFFFFFHHITT",
    ".HHIIITTIIHHH."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const heat = pulse(t, 4, 11, 13, 17) + 0.7 * pulse(t, 17, 20, 21, 24);
    const lift = heat > 0.45 ? 1 : 0;
    for (let j = 0; j < pot.length; j++) {
      const row = pot[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 12 + j, row[i]);
    }
    // ふた（少し浮く）
    for (let j = 0; j < lid.length; j++) {
      const row = lid[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 7 + j - lift, row[i]);
    }
    // 小穴から上がる湯気（完全不透明）
    for (let i = 0; i < 2; i++) {
      const age = t - i * 9 - 2;
      if (age < 1 || age > 18) continue;
      for (let step = 0; step < 3; step++) {
        const j = age - step * 2;
        if (j < 1 || j > 7) continue;
        const sx = 14 + Math.round(Math.sin((j + i * 2) * 0.9));
        const sy = 9 - j;
        if (sy >= 2) {
          dot(sx, sy, j < 4 ? "W" : "A");
          if (j >= 4 && sx + 1 <= 19) dot(sx + 1, sy, "W");
        }
      }
    }
    return canvas;
  };
})();
return earthenpot_8bit;
},
function(){
const tableknife_8bit = (() => {
  // テーブルナイフ　12fps・38コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb"
  };

  const knife = [
    "..............CCC.",
    "............CWWCCA",
    "...........CWWCCAS",
    "..........CWWCCASB",
    ".........CWWCCASB.",
    "........CWWCCASB..",
    ".......CWWCCASB...",
    ".......CWCCASB....",
    ".......DWCASB.....",
    "......DAWSB.......",
    ".....DACCASB......",
    "....DACCASBD......",
    "...DACCASBD.......",
    "..DAWCASBD........",
    ".DAACASBD.........",
    "DAASSSBD..........",
    "DDBBBDD..........."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 38;
    const draw = pulse(t, 4, 16, 18, 31) > 0.4 ? 1 : 0;
    const x0 = 2 - draw;
    const y0 = 2 + draw;
    for (let j = 0; j < knife.length; j++) {
      const row = knife[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
    if (t > 9 && t < 23) {
      const k = t - 9;
      const sx = x0 + 9 + Math.round(k * 0.55);
      const sy = y0 + 8 - Math.round(k * 0.55);
      dot(sx, sy, "W");
      dot(sx + 1, sy - 1, "W");
    }
    return canvas;
  };
})();
return tableknife_8bit;
},
function(){
const embroideryhoop_8bit = (() => {
  // 刺繍枠　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7e3823", O: "#cd702f", T: "#ec9345", G: "#ffbf55",
    I: "#ffd588", F: "#fff1c0", W: "#fffefa", B: "#575677",
    S: "#818db3", A: "#acbfdf"
  };

  const foldsWide = [
    "....II...IIII.....",
    "..IIII...IIIIII...",
    ".FFII......IIIII..",
    ".FFI........IIII..",
    "FFF..........IIIT.",
    "FF............IIT.",
    "FI............IITH",
    ".I............TTTH",
    "..II..........TTH.",
    "....III..IIIIHH...",
    "......HHHHHH......"
  ];

  const foldsTaut = [
    ".....II..IIII.....",
    "...III....IIIII...",
    "..FFI......IIII...",
    "..FF........III...",
    "..F..........IIT..",
    "..F..........IIT..",
    "..I...........TT..",
    "...I.........TTH..",
    "....II..IIIITHH...",
    "......HHHHHH......"
  ];

  const hoop = [
    ".....OOOOO......",
    "...OOGGGGOOH....",
    "..OGFFWWFFGHO...",
    ".OGFWWWWWFFGHO..",
    ".OGWWWWWWWFFGO..",
    "OOFWWWWWWWWFGOH.",
    "OGFWWWWWWWWFGOH.",
    "OIFWWWWWWWWFGOHO",
    "OHFWWWWWWWFFGOHO",
    ".OHFFFFFFFFGGHO.",
    ".OHHIFWWFFIGGHO.",
    "..HHHOOGGGOOHH..",
    "...HHHHOOHHHH...",
    ".....HHHHHH....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const tension = pulse(t, 4, 19, 24, 38);
    const taut = tension > 0.55;
    const folds = taut ? foldsTaut : foldsWide;
    for (let j = 0; j < folds.length; j++) {
      const row = folds[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 7 + j, row[i]);
    }
    for (let j = 0; j < hoop.length; j++) {
      const row = hoop[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 5 + j, row[i]);
    }
    // ゆるいときの布のしわ（引かれて消える）
    if (!taut) {
      dot(7, 11, "I"); dot(8, 10, "I");
      dot(13, 10, "I"); dot(14, 11, "I");
      dot(9, 14, "I"); dot(12, 14, "I");
    }
    // 上部の横ねじ（回って締まる）
    const adj = Math.round(tension);
    dot(7, 2, "B"); dot(8, 2, "S"); dot(7, 3, "B"); dot(8, 3, "B");
    dot(9, 2, "G"); dot(10, 2, "G"); dot(11, 2, "G");
    dot(9, 3, "H"); dot(10, 3, "H"); dot(11, 3, "H");
    dot(12 - adj, 2, "A"); dot(13 - adj, 2, "B");
    dot(12 - adj, 3, "S"); dot(13 - adj, 3, "B");
    dot(9, 4, "O"); dot(11, 4, "O");
    return canvas;
  };
})();
return embroideryhoop_8bit;
},
function(){
const threadsnips_8bit = (() => {
  // 糸切りばさみ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743"
  };

  const base = [
    ".DD..........",
    "DSD..........",
    "DSD..........",
    "DSD..DDD.....",
    ".DSDDSSD.....",
    "..DDDDDD....."
  ];

  const bladesOpen = [
    "............C.",
    "...........WC.",
    "..........WCA.",
    ".........WCA..",
    "........WCS...",
    ".......SCB...C",
    "......RCBM..AC",
    ".....RRMM..WBD",
    "....REMM..ABD.",
    "...RMM...ABD..",
    "..RMM..RABD...",
    ".BEM..RRMM....",
    "DDD..REMM.....",
    "DDDDDDDD......"
  ];

  const bladesMid = [
    ".............C",
    "............WC",
    "...........WCD",
    "..........WCA.",
    ".........WCS..",
    "........SCBD.C",
    ".......RCBM.AD",
    "......RRMM.WBD",
    ".....REMM.AB..",
    "....RMM..RAB..",
    "...RMM..RRMM..",
    "..BEM..REMM...",
    ".DDD..DDDD...."
  ];

  const bladesClosed = [
    "..............",
    "............CC",
    "...........WCD",
    "..........WCAD",
    ".........WCAB.",
    "........WCSB..",
    ".......SCBBD..",
    "......RCMMAD..",
    ".....RRMMBB...",
    "....REMRAB....",
    "...RMMRRMM....",
    "..BEMREMM.....",
    "DDDDDDDD......"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const close = pulse(t, 6, 11, 12, 16) + pulse(t, 17, 21, 22, 28);
    const blades = close > 0.65 ? bladesClosed : close > 0.25 ? bladesMid : bladesOpen;
    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 14 + j, row[i]);
    }
    for (let j = 0; j < blades.length; j++) {
      const row = blades[j];
      for (let i = 0; i < row.length; i++) dot(5 + i, 2 + j + (close > 0.65 ? 1 : 0), row[i]);
    }
    return canvas;
  };
})();
return threadsnips_8bit;
},
function(){
const gluegun_8bit = (() => {
  // グルーガン　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    Q: "#104a64", Z: "#008c9a", X: "#1adac3", z: "#9effe4",
    H: "#773520", O: "#e67926", G: "#ffbf24", S: "#778fbf",
    C: "#daefff", W: "#ffffff"
  };

  const body = [
    "...zXXXXXXXQQ...",
    "...XWWzzzXXXZQ..",
    "CCCXXXXXXXXXQG..",
    "WWCZXQQXXXXXOGH.",
    "SSSZZZZZQQQZZHH.",
    "...QQQQQQQQQQ...",
    "...QZZZQQ.......",
    "...QZZXQ........",
    "...QZZXQ........",
    "...QZXZQ........",
    "...QZXZQ........",
    "...QQQQQ........",
    "...zXXXQ........",
    "...QQQQQ........"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const pull = pulse(t, 2, 10, 18, 26) > 0.4 ? 1 : 0;
    // オレンジの引き金（引かれる）
    const tx = 10 - pull;
    dot(tx, 10, "O"); dot(tx + 1, 10, "G");
    dot(tx, 11, "H"); dot(tx + 1, 11, "O");
    dot(tx + 1, 12, "H");
    // 青緑の本体と真鍮の口金
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }
    // 口金の先の半透明のしずく（膨らむ）
    const size = pulse(t, 8, 21, 23, 35);
    if (size > 0.2) {
      dot(18, 7, "C");
      dot(19, 7, "W");
      if (size > 0.55) {
        dot(18, 8, "S");
        dot(19, 8, "C");
        dot(19, 9, "S");
      }
      if (size > 0.85) {
        dot(18, 9, "S");
        dot(19, 10, "S");
      }
    }
    return canvas;
  };
})();
return gluegun_8bit;
},
function(){
const weldingmask_8bit = (() => {
  // 溶接面　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    W: "#ffffff", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58", d: "#4dcfff"
  };

  const mask = [
    "....BBBBBBBD....",
    "..SSBBBBBBBBDD..",
    ".SSBBBBBBBBBBBD.",
    "SSBBWWdWWWWWdBBB",
    "SSBBDdWWWWWddBBB",
    "SABBDddddddddBBB",
    "SSBBDDDDDDDDDBBB",
    "SSBBDDDDDDDDDBBD",
    ".BBBDDDDDDDDDBS.",
    ".BDDDDDDDDDDBBS.",
    "..DDDDDDDDDBBS..",
    "..DDDDDDDDBBBS..",
    "...DDDDDDDBBD...",
    "....DDDDDBBD....",
    ".....DDDDDD.....",
    ".......DD......."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const open = pulse(t, 5, 18, 26, 40);
    for (let j = 0; j < mask.length; j++) {
      const row = mask[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 4 + j, row[i]);
    }
    // 側面の丸いつまみ
    dot(4, 9, "A"); dot(5, 9, "S");
    dot(4, 10, "S"); dot(5, 10, "B");
    // 緑の遮光窓の枠（上に開く）
    const angle = Math.PI * 0.65 * open;
    const sc = Math.cos(angle);
    const hingeY = 6;
    const vh = Math.max(1, Math.round(5 * Math.abs(sc)));
    const yStart = sc >= 0 ? hingeY : hingeY - vh;
    for (let j = 0; j < vh; j++) {
      const y = yStart + j;
      if (y < 2 || y > 20) continue;
      for (let i = 0; i < 12; i++) {
        let c = "D";
        if (j === 0 || j === vh - 1 || i === 0 || i === 11) c = j === 0 && i < 6 ? "S" : "D";
        else if (i >= 2 && i <= 9) c = (i < 5 && j === 1) ? "L" : (i < 7 ? "U" : "N");
        else c = "V";
        dot(7 + i, y, c);
      }
    }
    return canvas;
  };
})();
return weldingmask_8bit;
}
]);
