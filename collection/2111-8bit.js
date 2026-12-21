window.pixelBatch("2111-8bit",[
function(){
const templehall_8bit = (() => {
  // 寺の本堂　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#4c2935", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", j: "#541f25", H: "#7e3823", O: "#cd702f",
    G: "#ffbf55", Y: "#fff393"
  };

  const hall = [
    "....BCCCCCCCCCCB....",
    "...BBBSSSSSSSSBBB...",
    "...BBSADADADADSBB...",
    "BB.BBASADADADSDBB.BB",
    "BAABBSSADADADSDBBAAB",
    "BBSSCCCCAAAAAAAASSBB",
    ".DDBBBBBBBBBBBBBBDD.",
    "..jHHHjOOHHOjHHHjj..",
    "..jOOjOjjjjjHjOOjj..",
    "..jOHjOjjjjjHjOHjj..",
    "..jOOjOjjjjjHjOOjj..",
    "..jOHjOjjjjjHjOHjj..",
    "..jOOjOjjjjjHjOOjj..",
    "..jHHjBBBBBBBBHHjj..",
    "..DBBDSSCCCCSSDBBD..",
    "...DDBBBBBBBBBBDD...",
    ".....BBBBBBBBBB....."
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
    const t = frame % 52;
    const open = Math.round(2 * pulse(t, 6, 19, 29, 45));
    for (let j = 0; j < hall.length; j++) {
      const row = hall[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }
    // 中央の木戸（開閉して暖色の光が広がる）
    for (let y = 11; y <= 16; y++) {
      if (y === 11) {
        for (let x = 9; x <= 14; x++) dot(x, y, "H");
        continue;
      }
      if (open === 0) {
        dot(9, y, "H"); dot(10, y, "O"); dot(11, y, "j");
        dot(12, y, "j"); dot(13, y, "O"); dot(14, y, "H");
      } else if (open === 1) {
        dot(9, y, "H"); dot(10, y, "j");
        dot(11, y, "G"); dot(12, y, "G");
        dot(13, y, "j"); dot(14, y, "H");
      } else {
        dot(9, y, "j");
        dot(10, y, "G"); dot(11, y, "Y"); dot(12, y, "Y"); dot(13, y, "G");
        dot(14, y, "j");
      }
    }
    if (open > 0) {
      const col = open > 1 ? "Y" : "G";
      for (let x = 11 - (open > 1 ? 1 : 0); x <= 12 + (open > 1 ? 1 : 0); x++) {
        dot(x, 17, col);
      }
      if (open > 1) {
        dot(10, 18, "G"); dot(11, 18, "Y"); dot(12, 18, "Y"); dot(13, 18, "G");
      }
    }
    return canvas;
  };
})();
return templehall_8bit;
},
function(){
const restaurant_8bit = (() => {
  // レストラン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", E: "#bd1734", W: "#fffefa", S: "#818db3",
    H: "#7e3823", O: "#cd702f", G: "#ffbf55", Y: "#fff393",
    c: "#198be8", d: "#55cdff"
  };

  const sign = [
    "..GGGG..",
    ".GRRRRG.",
    "GRWRWRRG",
    "GRWWWRRG",
    "GRRWRWRG",
    ".GRRRRG.",
    "..GGGG.."
  ];

  const building = [
    ".OOOOOOOOOOOOOOOOOO.",
    ".OHHHHHHHHHHHHHHHHO.",
    ".OHHHHHHHHHHHHHHHHO.",
    ".OH...........H..HO.",
    ".OH.ccccccccc.HSSHO.",
    ".OH.ddddddccc.HSSHO.",
    ".OH.ddddddccc.HSWOO.",
    ".OH.ccccccccc.HSSHO.",
    ".OHHHHHHHHHHH.HSSHO.",
    ".HOOOOOOOOOOOHHSSHO.",
    ".HHHHHHHHHHHHHCSSCH.",
    "..HHHHHHHHHHH.SSSS.."
  ];

  const awningBase = [
    "RRWWRRWWRRWWRRWWRRWW",
    "EEWWEEWWEEWWEEWWEEWW",
    "E.SS.E.SS.E.SS.E.SS."
  ];

  const awningBreeze = [
    "RRWWRRWWRRWWRRWWRRWW",
    "EEWWEEWWEEWWEEWWEEWW",
    "EEWWEEWWEEWWEEWWEEWW",
    "E.SS.E.SS.E.SS.E.SS."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const isLit = t >= 11 && t < 37;
    const breeze = Math.sin(t * Math.PI / 12) > 0.35;
    paint(sign, 8, 2);
    paint(building, 2, 9);
    // 大きなガラス窓（照明の点灯切り替え）
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 9; i++) {
        let c;
        if (isLit) {
          c = (i + j) < 6 ? "Y" : (i + j) < 9 ? "G" : "O";
        } else {
          c = (i + j) < 5 ? "d" : "c";
        }
        dot(6 + i, 13 + j, c);
      }
    }
    paint(breeze ? awningBreeze : awningBase, 2, 9);
    if (breeze) {
      // ひさしの端がふわっと揺れた影
      dot(2, 13, "E");
      dot(21, 13, "S");
    }
    return canvas;
  };
})();
return restaurant_8bit;
},
function(){
const barberpole_8bit = (() => {
  // 理髪店のサインポール　12fps・16コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#485184", S: "#778fbf", A: "#abc7ea", C: "#daefff",
    W: "#ffffff", E: "#bd1734", R: "#f33743", b: "#1552af",
    c: "#148cef", d: "#4dcfff"
  };

  const capTop = [
    "..SSSS..",
    ".AWWSSB.",
    ".AAAAAB.",
    "WAAAAABB",
    ".BBBBBB."
  ];

  const capBot = [
    "WAAAAABB",
    ".SSSSBB.",
    ".SSBBBB.",
    "..BBBB.."
  ];

  const stripes = [
    ["R", "W", "E", "E"],
    ["W", "W", "C", "A"],
    ["c", "d", "b", "b"],
    ["W", "W", "C", "A"]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 16;
    paint(capTop, 7, 2);
    for (let y = 7; y <= 15; y++) {
      for (let x = 8; x <= 13; x++) {
        const lx = x - 8;
        const k = ((y - 7) + Math.round(lx * 0.85) + t + 32) % 16;
        const tone = lx === 5 ? 3 : lx === 4 ? 2 : lx === 1 ? 1 : 0;
        let col = stripes[Math.floor(k / 4)][tone];
        if (lx === 1 && (y === 8 || y === 9 || y === 12 || y === 13)) col = "W";
        dot(x, y, col);
      }
    }
    paint(capBot, 7, 16);
    return canvas;
  };
})();
return barberpole_8bit;
},
function(){
const clawmachine_8bit = (() => {
  // クレーンゲーム機　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#991647", r: "#da3973", p: "#ff84a9", u: "#ffced5",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff", D: "#302d4f",
    S: "#778fbf", W: "#ffffff", G: "#ffbf24"
  };

  const machine = [
    ".pppuuuGGuuupp.",
    "mrrpppGGGGppprm",
    "mDDDDDDDDDDDDDm",
    "mpcccccccccccpm",
    "mpcddnnnnncccpm",
    "mpcddnnndddccpm",
    "mpccnnnndddccpm",
    "mpccnnnddddccpm",
    "mpccnndddddccpm",
    "mpccnccccccbcpm",
    "mDDDDDDDDDDDDDm",
    "mWppppGGGGGpppm",
    "mrrpDDppppppprm",
    "mrppDDDDDDpprrm",
    "mrppDDDDDDpprrm",
    "mrppDDDDDDpprrm",
    "mrrpDDDDDDpSrmm",
    "mrrrDDDDDDprrmm",
    ".mmrrrrrrrrrmm.",
    "..mmmmmmmmmmm.."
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
    const t = frame % 60;
    const cx = 9 + Math.round(5 * pulse(t, 2, 12, 42, 55));
    const cy = 6 + Math.round(3 * pulse(t, 11, 19, 26, 39));
    const pinch = pulse(t, 20, 26, 36, 45) > 0.45;
    for (let j = 0; j < machine.length; j++) {
      const row = machine[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 2 + j, row[i]);
    }
    // レール台車とケーブル
    dot(cx - 1, 5, "D"); dot(cx, 5, "S"); dot(cx + 1, 5, "D");
    for (let y = 6; y < cy; y++) dot(cx, y, "D");
    // モーターと三つ爪（暗い背景縁取りでくっきり）
    dot(cx, cy, "W"); dot(cx - 1, cy, "D"); dot(cx + 1, cy, "D");
    dot(cx - 1, cy + 1, "S"); dot(cx, cy + 1, "D"); dot(cx + 1, cy + 1, "S");
    if (pinch) {
      dot(cx - 1, cy + 2, "D");
      dot(cx, cy + 2, "S");
      dot(cx + 1, cy + 2, "D");
    } else {
      dot(cx - 2, cy + 2, "D"); dot(cx - 1, cy + 2, "W");
      dot(cx, cy + 2, "D");
      dot(cx + 1, cy + 2, "S"); dot(cx + 2, cy + 2, "D");
    }
    // 操作スティック（桃色の玉と銀の軸）
    dot(7, 13, "r"); dot(7, 12, "p"); dot(8, 13, "S");
    // 取り出し口（暗い開口）
    for (let y = 16; y <= 18; y++) {
      for (let x = 8; x <= 12; x++) dot(x, y, "D");
    }
    return canvas;
  };
})();
return clawmachine_8bit;
},
function(){
const capsulemachine_8bit = (() => {
  // カプセルトイ販売機　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#7a1536", E: "#bd1734", R: "#f33743", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", D: "#302d4f", G: "#ffbf24",
    U: "#43b746", c: "#148cef"
  };

  const body = [
    "...RRRRRRRR...",
    "..RWWWWERRRR..",
    "..MMMMMMMMMM..",
    ".ACWWAAWWCCCA.",
    "ACWWRRGGUUCCCA",
    "ACWWccWWRRUUCA",
    "ACRRUUCCGGWWCA",
    "ACGGGGUUccRRCA",
    ".AMRRGGUUCCMA.",
    "..RWWWWERRRR..",
    "..RRRRRRRERM..",
    "..RRRRRRRREM..",
    "..RRRRRRRREM..",
    "..RRRRRRRREM..",
    "..RRRRRRRRMM..",
    "..RRDDDDDDEM..",
    "..RRDDDDDDEM..",
    "..MMMMMMMMMM.."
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
    const t = frame % 52;
    const spin = pulse(t, 2, 20, 35, 48);
    const angle = Math.PI * spin;
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) dot(4 + i, 2 + j, row[i]);
    }
    // 大きな白い取っ手（回転）
    const cx = 10, cy = 14;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        if (Math.abs(i) + Math.abs(j) <= 1) dot(cx + i, cy + j, "C");
      }
    }
    dot(cx, cy, "W");
    const step = Math.round(Math.sin(angle * 2) * 0.9);
    if (Math.abs(step) === 0) {
      dot(cx - 1, cy, "W"); dot(cx + 1, cy, "W");
      dot(cx, cy - 1, "A"); dot(cx, cy + 1, "A");
    } else {
      dot(cx, cy - 1, "W"); dot(cx, cy + 1, "W");
      dot(cx - 1, cy, "A"); dot(cx + 1, cy, "A");
    }
    // コイン投入口（右上の金ボタンアクセント）
    dot(13, 13, "G"); dot(13, 14, "M");
    // カプセルが取り出し口へ転がり込む
    if (t > 17 && t < 42) {
      const out = pulse(t, 17, 23, 36, 42);
      const bx = 9 + (out < 0.7 ? 1 : 0);
      const by = out < 0.4 ? 17 : 18;
      dot(bx, by, "W");
      dot(bx + 1, by, "c");
      dot(bx, by + 1, "c");
      dot(bx + 1, by + 1, "A");
    }
    return canvas;
  };
})();
return capsulemachine_8bit;
},
function(){
const noren_8bit = (() => {
  // のれん　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7e3823", O: "#cd702f", T: "#ec9345", a: "#171e4d",
    b: "#234191", c: "#355bc0", d: "#779fed"
  };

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
    const gust = pulse(t, 3, 14, 17, 35);
    const sway = Math.sin(t * Math.PI / 24);
    // 水平な木の棒と布の輪
    for (let x = 2; x <= 19; x++) {
      dot(x, 4, "T");
      dot(x, 5, "H");
    }
    const loops = [4, 6, 9, 12, 15, 17];
    for (const lx of loops) {
      dot(lx, 3, "c");
      dot(lx, 4, "d");
      dot(lx, 5, "b");
    }
    // 3枚の藍色の布（順に風を受けてすき間が開く）
    const panels = [
      { x: 3, w: 5, shift: gust * -1.4 + sway * 0.4, lift: 0 },
      { x: 9, w: 4, shift: Math.sin(t * Math.PI / 12) * 0.6, lift: gust > 0.55 ? 1 : 0 },
      { x: 14, w: 5, shift: gust * 1.4 + sway * 0.4, lift: 0 }
    ];
    for (const p of panels) {
      for (let j = 0; j < 12; j++) {
        const y = 6 + j - p.lift;
        if (y < 6 || y > 20) continue;
        const dx = Math.round((j / 11) * p.shift);
        for (let i = 0; i < p.w; i++) {
          const x = Math.max(1, Math.min(20, p.x + i + dx));
          let c = "b";
          if (j === 11) c = "a";
          else if (i === 0) c = j < 5 ? "d" : "c";
          else if (i === 1 && j < 8) c = "c";
          else if (i === p.w - 1) c = "a";
          dot(x, y, c);
        }
      }
    }
    return canvas;
  };
})();
return noren_8bit;
},
function(){
const paperlantern_8bit = (() => {
  // ちょうちん　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", B: "#575677", S: "#818db3", M: "#781935",
    E: "#bb1531", R: "#fa3a48", o: "#ee623a", G: "#ffbf24",
    Y: "#fff18b"
  };

  const bail = [
    "...BBBB...",
    ".BB....BB.",
    "B........B",
    "B........B",
    "B........B"
  ];

  const lantern = [
    "...SSSSSS...",
    "..KKKKKKKK..",
    ".RRPRRRREEM.",
    "RRPEEEEEEREM",
    "RRPPRRRRREEM",
    "REEEEEEEEEEM",
    "RRPPRRRRREEM",
    "REEEEEEEEEEM",
    ".ERRRRRRRMM.",
    "..MMEEEEMM..",
    "...SSSSSS...",
    "...KKKKKK..."
  ];

  const pal = { ...palette, P: "#ff827e" };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sway = Math.sin(t * Math.PI / 24);
    const glow = pulse(t, 2, 12, 17, 33);
    for (let j = 0; j < bail.length; j++) {
      const row = bail[j];
      for (let i = 0; i < row.length; i++) dot(6 + i, 2 + j, row[i]);
    }
    for (let j = 0; j < lantern.length; j++) {
      const row = lantern[j];
      const dx = Math.round((j * 0.14) * sway);
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        const x = i - 5.5;
        const y = j - 5.5;
        const d2 = x * x + y * y * 1.1;
        if (j >= 2 && j <= 8 && "REPM".includes(c) && d2 < glow * 26) {
          c = d2 < glow * 9 ? "Y" : d2 < glow * 17 ? "G" : "o";
        }
        dot(5 + i + dx, 7 + j, c);
      }
    }
    return canvas;
  };
})();
return paperlantern_8bit;
},
function(){
const tatami_8bit = (() => {
  // 畳　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#72822e", U: "#94af3c", L: "#c7d85d", Y: "#eefa9a",
    H: "#8a4b25", a: "#1d2646", b: "#2e4773", c: "#4e729c"
  };

  const mat = [
    "............aab...",
    "..........aabcbN..",
    "........aabcbbUNN.",
    "......aabcbbUULUN.",
    "....aabcbbUULUUNUa",
    "..aabcbbUULUUNLUac",
    "aabcbbUULUUNLUNacb",
    "abbbUULUUNLUNacbbb",
    "aHHNUULUNLUNacbbba",
    ".aHHUNUNLUNacbbba.",
    "...aHHNLUNacbbba..",
    ".....aHHNacbbba...",
    ".......aHHbbba...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const sweep = -3 + t * 0.52;
    for (let j = 0; j < mat.length; j++) {
      const row = mat[j];
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        if ("NUL".includes(c) && t < 32) {
          const d = Math.abs((i - 6) + (j - 6) * 0.45 - sweep);
          if (d < 1.2) c = "Y";
          else if (d < 2.2) c = "L";
        }
        dot(2 + i, 5 + j, c);
      }
    }
    return canvas;
  };
})();
return tatami_8bit;
},
function(){
const hibachi_8bit = (() => {
  // 火鉢　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    A: "#abc7ea", W: "#ffffff", D: "#302d4f", o: "#ec5632",
    G: "#ffbf24", Y: "#fff18b"
  };

  const pot = [
    "...ddddWWdddd...",
    ".ddWWAAAAAAWWdd.",
    "dWAADDDDDDDDAAWd",
    "dWADoDDooDDoDAWd",
    "bWWADDDDDDDDAWWb",
    "bdddWWWWWWWWdddb",
    "bcddccddddcccbba",
    "bcccdWddddccccba",
    "bacccdddddcccbba",
    ".abcccdccccbbba.",
    "..abbbccccbbba..",
    "...aaabbbbaaa..."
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
    const t = frame % 36;
    const heat = pulse(t, 2, 11, 17, 31);
    for (let j = 0; j < pot.length; j++) {
      const row = pot[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 8 + j, row[i]);
    }
    // 炭のすき間が赤く息づく
    const glowCol = heat > 0.7 ? "Y" : heat > 0.4 ? "G" : "o";
    dot(8, 11, heat > 0.25 ? "o" : "D");
    dot(9, 11, glowCol);
    dot(10, 11, heat > 0.5 ? "G" : "o");
    dot(11, 11, glowCol);
    dot(12, 11, heat > 0.25 ? "o" : "D");
    // 小さな火の粉がひとつ上がる
    if (t > 7 && t < 20) {
      const h = t - 7;
      const sx = 11 + Math.round(Math.sin(h * 0.7));
      const sy = Math.max(2, 10 - Math.round(h * 0.68));
      dot(sx, sy, h > 8 ? "Y" : "G");
      if (h < 9) dot(sx, sy + 1, "o");
    }
    return canvas;
  };
})();
return hibachi_8bit;
},
function(){
const stonelantern_8bit = (() => {
  // 石灯籠　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#443047", B: "#5c5b7a", S: "#8496b8", A: "#b7c7e0",
    C: "#dfeefa", J: "#a64e29", O: "#cb7130", G: "#ffb735",
    F: "#fff2cf"
  };

  const lantern = [
    ".......SS.......",
    "......SCCB......",
    ".....DSSSSB.....",
    "...SAAASSSBBB...",
    ".SAAASSSSSSSBBB.",
    "CCSSSSSSSSSSSSBB",
    ".DDBBBBBBBBBBDD.",
    "...ASJOOOOJBS...",
    "...ASJGFFGJBS...",
    "...ASJGGGGJBS...",
    "...ASJOOOOJBS...",
    "..CCSSSSSSSSBB..",
    "..DBBBBBBBBBBD..",
    ".....AASSBB.....",
    ".....AASSBB.....",
    "....AAASSSBB....",
    "..CCSSSSSSSSBB..",
    "..DDBBBBBBBBDD.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const heat = 0.7 - 0.25 * Math.cos(t * Math.PI / 12) - 0.1 * Math.sin(t * Math.PI / 4);
    for (let j = 0; j < lantern.length; j++) {
      const row = lantern[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j, row[i]);
    }
    // 火袋の小窓と上下の石への照り返し
    dot(9, 10, heat > 0.45 ? "G" : "O");
    dot(10, 10, heat > 0.6 ? "F" : "G");
    dot(11, 10, heat > 0.75 ? "F" : "G");
    dot(12, 10, heat > 0.5 ? "G" : "O");
    dot(10, 11, heat > 0.55 ? "F" : "G");
    dot(11, 11, heat > 0.65 ? "G" : "O");
    if (heat > 0.68) {
      for (let x = 8; x <= 13; x++) dot(x, 8, "J");
      for (let x = 7; x <= 14; x++) dot(x, 13, "O");
    } else if (heat > 0.42) {
      for (let x = 9; x <= 12; x++) dot(x, 13, "J");
    }
    // 細い格子（炎を隠さない最小表現）
    dot(10, 9, "D");
    dot(10, 12, "D");
    return canvas;
  };
})();
return stonelantern_8bit;
}
]);
