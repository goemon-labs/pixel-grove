window.pixelBatch("2541-8bit",[
function(){
const towershield_8bit = (() => {
  // タワーシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    O: "#d97a12", S: "#788eb7", W: "#ffffff", Y: "#ffed76", d: "#2c2938"
  };

  const base = [
    "..CCCCCCCCCCCCCC",
    ".BCCCCCCYGOAAACB",
    ".BCCCCCCYGOAACSB",
    ".BCCWWWWWWWWACSB",
    ".BCCddddddddACSB",
    ".BCCCCCCYGOAASBB",
    ".BCCCCCCYGOAASBB",
    ".DCCCCCCYGOASSBB",
    ".DCCAAAAYGOASSBB",
    ".DCCYYYYYYYYYSBB",
    ".DCCGGGGGGGGGSBB",
    ".DCCOOOOOOOOOSBB",
    ".DCCAAAAYGOSBBBB",
    "..DCAAAAYGOSBBB.",
    "..DCSSAAYGOSBBB.",
    "..DCSSSSYGOBBB..",
    "...DSSSSYGOBB...",
    "....SSSSSSBB...."
  ];

  const alt = [
    "...CCCCCCCCCCCCC",
    "..BCCCCCCYGOAACB",
    "..BCCCCCCYGOACSB",
    "..BCCWWWWWWWWCSB",
    "..BCCddddddddCSB",
    "..BCCCCCCYGOASBB",
    ".BCCCCCCYGOAASBB",
    ".DCCCCCCYGOASSBB",
    ".DCCAAAAYGOASSBB",
    ".DCCYYYYYYYYYSBB",
    ".DCCGGGGGGGGGSBB",
    ".DCCOOOOOOOOOSBB",
    ".DCCAAAAYGOSBBBB",
    ".DCCAAAAYGOSBBB.",
    "..DCSSAAYGOSBBB.",
    "..DCSSSSYGOBBB..",
    "...DSSSSYGOBB...",
    "....SSSSSSBB...."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rows = Math.sin(t * Math.PI / 24) > 0.55 ? alt : base;
    paint(rows, 3, 2);
    if (t >= 8 && t <= 32) {
      const k = (t - 8) / 24;
      sheen(rows, 3, 2, 6 + k * 21, 0.75, 1.8, (c, d) => {
        if (c !== "C" && c !== "A" && c !== "S") return null;
        return d < 0.9 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return towershield_8bit;
},
function(){
const buckler_8bit = (() => {
  // バックラー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", S: "#788eb7",
    W: "#ffffff", Y: "#ffed76", f: "#d6995b", n: "#5c3322", t: "#b06e3c",
    u: "#844b2b"
  };

  const base = [
    ".....ffffff.....",
    "...ffDDCCDDtt...",
    "..ffDCCCCCADtt..",
    ".nfDCCCAAACCDtt.",
    ".nfDCCSWAAAADtt.",
    "nnfDCSAACCAAADuu",
    "nnfDCSAWCCAABDuu",
    "nnfDCAAACCABBDnn",
    "nnfDCAAACCABBDnn",
    "nnfDCAAASBBBBDnn",
    ".nfDDAAASBBBDnn.",
    ".nttDAAASBBDnnn.",
    "..tttDDSBBDDnn..",
    "...ttDDDDDDnn...",
    ".....uuunnn....."
  ];

  const alt = [
    "......ffffff....",
    "....ffDDCCDDtt..",
    "..ffDCCCCCADtt..",
    ".nfDCCCAAACCDtt.",
    ".nfDCCSWAAAADtt.",
    "nnfDCSAACCAAADuu",
    "nnfDCSAWCCAABDuu",
    "nnfDCAAACCABBDnn",
    "nnfDCAAACCABBDnn",
    "nnfDCAAASBBBBDnn",
    ".nfDDAAASBBBDnn.",
    ".nttDAAASBBDnnn.",
    "..tttDDSBBDDnn..",
    "...ttDDDDDDnn...",
    "....uuunnn......"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 19 || y >= 19) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(Math.sin(t * Math.PI / 22) > 0.5 ? alt : base, 2, 2);
    const a = t * 2 * Math.PI / 44;
    shine(Math.round(9.5 + Math.cos(a) * 6.5), Math.round(9 + Math.sin(a) * 6.5), (t % 11 < 4) ? 1 : 0, "W");
    if (t >= 14 && t <= 26) shine(9, 8, 0, "W");
    return canvas;
  };
})();
return buckler_8bit;
},
function(){
const kiteshield_8bit = (() => {
  // カイトシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", F: "#fffbd0", G: "#ffc523", H: "#883b20",
    J: "#ad531d", O: "#d97a12", W: "#ffffff", Y: "#ffed76", a: "#233b7a",
    b: "#2c62bd", c: "#4498eb"
  };

  const shield = [
    ".FFFFFFFFFFFFFF.",
    "JFcccccOWWWCCCFG",
    "JFcccccOWWWCCCFG",
    "JFccccHGGWWCCCFG",
    "JFcccHYYGGWCCCFG",
    "JFccccHGGGGHCCFG",
    "JFccccHGGYHHCCFG",
    "JFOOOHGGYGGGOOOG",
    "JFWWHGHYGGOObbGG",
    "JFWWCHGGGGbbbaGG",
    ".JFWCHGGbbbaaGG.",
    ".JFCAHGHbbbaaGG.",
    "..JOOHGabbbaOG..",
    "...JOAHbbbaaG...",
    "...JOAAbbbbaG...",
    "....JOAAAaaG....",
    ".....JOAAaG.....",
    "......JOOO......"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.sin(t * Math.PI / 24) > 0.45 ? -1 : 0;
    paint(shield, 3, 2 + dy);
    if (t >= 6 && t <= 34) {
      const k = (t - 6) / 28;
      sheen(shield, 3, 2 + dy, 6 + k * 23, 0.85, 2.0, (c, d) => {
        if (c === "H" || c === "J" || c === "a") return null;
        if (c === "G" || c === "O") return d < 1.0 ? "F" : "Y";
        return d < 1.0 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return kiteshield_8bit;
},
function(){
const knighthelm_8bit = (() => {
  // 騎士兜　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", E: "#bd1734", F: "#fffbd0",
    G: "#ffc523", M: "#7a1536", O: "#d97a12", P: "#ff7f7d", R: "#f33743",
    S: "#788eb7", T: "#f79f2a", W: "#ffffff", Y: "#ffed76", d: "#2c2938",
    k: "#201a2e", r: "#ffd0c4"
  };

  const plume0 = [
    ".....MMMMMM..",
    "...MMMEEEEEFY",
    "..MMEERPRRRTO",
    "..MEERRPPRRPr",
    ".MEEPPrPPrrP.",
    ".MEEErrPP....",
    "EEEErP.......",
    ".EEE........."
  ];

  const plume1 = [
    "......MMMM...",
    "....MMEEEEM..",
    "...MMEERRPEF.",
    "..MEERRPPPYTO",
    "..MEERPPrPPPr",
    ".MEEPPrrPP...",
    "EEEErPP......",
    ".EEE........."
  ];

  const helm = [
    "..CCBBBBBB...",
    ".CCBBBBCCBB..",
    ".BWWWWWCCCAB.",
    "BWWWWWWCCCASB",
    "BWWWWWWCCCCAB",
    "BCCCCCCCCCCCB",
    "BCCAAAAWWWWWW",
    "BCCAAAkkkkkkk",
    "BCCCFFGCCCAAA",
    "BCCAGTOCCAAAB",
    ".BCCAACAAdkdk",
    ".BCCAASAAdkdk",
    "..BBAAASSBdk.",
    "..CCCCCCSSSB.",
    ".CCCCCCCAAASB",
    ".BBBBBBBBBBBB"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const pIdx = Math.floor(t / 10) % 2;
    const pdy = Math.sin(t * Math.PI / 20) > 0.5 ? 1 : 0;
    paint(pIdx === 0 ? plume0 : plume1, 2, (pIdx === 0 ? 2 : 1) + pdy);
    paint(helm, 6, 4);
    if (t >= 8 && t <= 28) {
      const k = (t - 8) / 20;
      sheen(helm, 6, 4, 8 + k * 21, 0.75, 1.8, (c, d) => {
        if (c !== "C" && c !== "A" && c !== "S") return null;
        return d < 0.9 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return knighthelm_8bit;
},
function(){
const wizardhat_8bit = (() => {
  // 魔法帽　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", G: "#ffc523", O: "#d97a12", W: "#ffffff", Y: "#ffed76",
    a: "#233b7a", b: "#2c62bd", c: "#4498eb", z: "#182147"
  };

  const hat = [
    ".........cccc....",
    ".......cccbabc...",
    "......ccbbaaaac..",
    ".....ccbbaazzaac.",
    ".....ccbaazz..za.",
    "....cccbazz....z.",
    "....ccbbaYzz.....",
    "....ccbaYFYz.....",
    "...cccbaaYzz.....",
    "...ccbaaazzO.....",
    "...FccbbazzOO....",
    "..FFccYYYYaOOO...",
    ".zzFFFYzzYOOOOz..",
    "zzbbcFFGGGOOOOzzz",
    "zzccbcFFGGOOOcczz",
    ".zzzcccFFGOOcczz.",
    "..zzzccbbbaazz...",
    ".....ccbbbaa....."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    for (let j = 0; j < hat.length; j++) {
      const y = 2 + j;
      const dx = y < 11 ? Math.round((11 - y) * 0.14 * wave) : 0;
      const row = hat[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(2 + i + dx, y, row[i]);
      }
    }
    const sp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (sp > 0.45) {
      const sx = 11 + Math.round((11 - 9) * 0.14 * wave);
      shine(sx, 9, sp > 0.8 ? 1 : 0, sp > 0.72 ? "W" : "F");
    }
    return canvas;
  };
})();
return wizardhat_8bit;
},
function(){
const vikinghelm_8bit = (() => {
  // 角付き兜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    O: "#d97a12", S: "#788eb7", W: "#ffffff", g: "#413e52", m: "#5f5d74",
    s: "#86869e"
  };

  const base = [
    ".AS............SA.",
    "AS..............SA",
    "WCS....CCAS....SCW",
    "WCS...DCCASD...SCW",
    ".WCS.DDCCASDD.SCW.",
    ".WCSDDGCCASODDSCW.",
    "..WCSDGCCASOGGSCW.",
    "...SWDCACASBBWWS..",
    "....DDCCCASBBB....",
    "....DAAAAASBBB....",
    "....ssssssssss....",
    "....mmWmmCAmWm....",
    "....ggggCCABgg....",
    "........CCAB......",
    "........CCAB......",
    "........CCAB......"
  ];

  const alt = [
    "..AS...........SA.",
    ".AS.............SA",
    ".WCS...CCAS....SCW",
    ".WCS..DCCASD...SCW",
    ".WCS.DDCCASDD.SCW.",
    ".WCSDDGCCASODDSCW.",
    "..WCSDGCCASOGGSCW.",
    "...SWDCACASBBWWS..",
    "....DDCCCASBBB....",
    "....DAAAAASBBB....",
    "....ssssssssss....",
    "....mmWmmCAmWm....",
    "....ggggCCABgg....",
    "........CCAB......",
    "........CCAB......",
    "........CCAB......"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rows = Math.sin(t * Math.PI / 24) > 0.55 ? alt : base;
    paint(rows, 2, 3);
    if (t >= 10 && t <= 28) {
      const k = (t - 10) / 18;
      sheen(rows, 2, 3, 5 + k * 21, 0.55, 1.8, (c, d) => {
        if (c !== "C" && c !== "A" && c !== "S" && c !== "s" && c !== "m") return null;
        return d < 0.9 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return vikinghelm_8bit;
},
function(){
const hoodedcloak_8bit = (() => {
  // 旅人のフードマント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fffbd0", H: "#883b20", L: "#7fe677", N: "#1a683f", O: "#d97a12",
    T: "#f79f2a", U: "#28a653", V: "#0e3c30", k: "#201a2e"
  };

  const cloak = [
    ".....LLUUUNNN...",
    "....LLLLUUUNNN..",
    "...LLLLUUkkkkk..",
    "..LLLLUUUkkkkkV.",
    "...UUUUUNkkkkkV.",
    "....UUUUNNkkkkV.",
    "...LLUNNNNVVVVN.",
    "...UUUUUHFTHNNN.",
    "...UUUUUHTTONNN.",
    "..VVVVVVVHHVVVV.",
    "..ULUVVVVVVVNUL.",
    "..NLLUVVNNUNNUL.",
    ".NNLLUVVNULUNUL.",
    ".VNLLUVVNULUNULV",
    "VNLLUVVVNULUNULV",
    ".NLLUVVVNULUNULV",
    ".LLUNNNUUUNNUUUV",
    "..UUNN..UNNN..V."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    for (let j = 0; j < cloak.length; j++) {
      const y = 2 + j;
      const dx = y > 11 ? Math.round((y - 11) * 0.16 * wave) : 0;
      const row = cloak[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(3 + i + dx, y, row[i]);
      }
    }
    if (t >= 10 && t <= 26) shine(12, 10, t >= 17 && t <= 19 ? 1 : 0, "F");
    return canvas;
  };
})();
return hoodedcloak_8bit;
},
function(){
const platearmor_8bit = (() => {
  // プレートアーマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", F: "#fffbd0",
    G: "#ffc523", H: "#883b20", O: "#d97a12", S: "#788eb7", W: "#ffffff",
    Y: "#ffed76"
  };

  const armor = [
    "..DD..CCCCCC..DD..",
    ".DWWDDCCAAOODDCCB.",
    "DWWWDDCWAAOODDCAAD",
    "DWCCDDWCWSBDCSSAAD",
    "DDDDDDDWCCWSDDDDDD",
    ".DSAADYWCGGBDCSSD.",
    "..YYYAWHCGSBBOOO..",
    "...YYWWSSWSSBOO...",
    "....AWWCCWSSBB....",
    "....ACCAAWSSBB....",
    "....SAAYYFYSBB....",
    "....YYYGGFGOOO....",
    "..SSCCCYYOO.SSSB..",
    "..SSCAA.WAA.SSSB..",
    "..DDDDD.DDD.DDDD..",
    "..AAAAS.WAA.BBBB..",
    "..GGGGG.YYY.OOOO.."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const br = Math.sin(t * Math.PI / 24) > 0.45 ? -1 : 0;
    for (let j = 0; j < armor.length; j++) {
      const y = 3 + j;
      const dy = y < 15 ? br : 0;
      const row = armor[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(2 + i, y + dy, row[i]);
      }
    }
    if (t >= 8 && t <= 32) {
      const k = (t - 8) / 24;
      sheen(armor, 2, 3 + br, 5 + k * 21, 0.72, 1.8, (c, d) => {
        if (c !== "C" && c !== "A" && c !== "S") return null;
        return d < 0.9 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return platearmor_8bit;
},
function(){
const magerobe_8bit = (() => {
  // 魔法使いのローブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd1734", F: "#fffbd0", G: "#ffc523", M: "#7a1536", O: "#d97a12",
    P: "#ff7f7d", R: "#f33743", Y: "#ffed76", a: "#233b7a", b: "#2c62bd",
    z: "#182147"
  };

  const robe = [
    ".....aazzzzba.....",
    "....bbYzzzzGzz....",
    "...bbbbYzGbbzzz...",
    "...bbbbzGGbzzzz...",
    "..bbbbbzGGbzzzzz..",
    "..bbbbbzGGbzzzzz..",
    ".bbbbbbzGGbzzzzzb.",
    ".YYYbbbzGGbzzzGGG.",
    "YYYbb.PPPRPP.bGGGG",
    ".YYb..RRRRRR..GGG.",
    "..b...EEGGMM...b..",
    ".....bbzGGbzz.....",
    ".....bbzGGbzz.....",
    ".....bbzGGbzz.....",
    ".....bbzGGbzz.....",
    ".....bbzGGbzz.....",
    ".....YYOYYOOO.....",
    ".....YYOYYOOO....."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    for (let j = 0; j < robe.length; j++) {
      const y = 2 + j;
      const dx = y > 11 ? Math.round((y - 11) * 0.16 * wave) : 0;
      const row = robe[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(2 + i + dx, y, row[i]);
      }
    }
    if (t >= 10 && t <= 22) shine(11, 18, t >= 15 && t <= 17 ? 1 : 0, "F");
    if (t >= 26 && t <= 38) dot(9, 5, "F");
    return canvas;
  };
})();
return magerobe_8bit;
},
function(){
const whiterobe_8bit = (() => {
  // 白魔のローブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", E: "#bd1734", F: "#fffbd0", G: "#ffc523",
    O: "#d97a12", P: "#ff7f7d", R: "#f33743", S: "#788eb7", W: "#ffffff",
    Y: "#ffed76", r: "#ffd0c4"
  };

  const robe = [
    ".....SSSSAAAA.....",
    "....SSWSSACAAA....",
    "...ARRWSYGWASEA...",
    "...AARRWSOWEEAS...",
    "..AWWWWSARCASEAS..",
    "..AWWWWSACCASEAS..",
    ".SAWWWWSCACASWWAS.",
    ".SRRWWWSACASWWAES.",
    "ARRRS.WSCACAS.WEES",
    ".SSRR.WSCACAS.EESS",
    "..SS..WSCACAS..SS.",
    ".....AWSCACASS....",
    ".....AWSCACASS....",
    ".....AWSCACASS....",
    ".....AWPRWWPRS....",
    ".....AWRRWRRRSA...",
    ".....EEEEEEEEEE...",
    "......CCSSSSCC...."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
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
    const wave = Math.sin(t * Math.PI / 24);
    for (let j = 0; j < robe.length; j++) {
      const y = 2 + j;
      const dx = y > 11 ? Math.round((y - 11) * 0.14 * wave) : 0;
      const row = robe[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(2 + i + dx, y, row[i]);
      }
    }
    if (t >= 8 && t <= 32) {
      const lx = 7 + Math.round((t - 8) * 0.35);
      dot(lx, 17, "W");
      dot(lx + 1, 18, "r");
    }
    if (t >= 18 && t <= 30) dot(11, 5, "F");
    return canvas;
  };
})();
return whiterobe_8bit;
}
]);
