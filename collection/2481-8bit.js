window.pixelBatch("2481-8bit",[
function(){
const berserker_8bit = (() => {
  // 狂戦士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#8f1e24", E: "#d63333", C: "#ff7059",
    S: "#a6b0bf", s: "#707987", d: "#484e59",
    J: "#59331c", j: "#8f5530", L: "#c27b48", F: "#f2b88f", f: "#c78358"
  };

  const body = [
    ".C.EC.CC..",
    "CEEEEEER..",
    ".EFFFFFER.",
    ".EFFKFFKF.",
    ".EFFKFFKF.",
    "..FFFFFFf.",
    "SSSsSSsSSS",
    "sSFFFFFFSs",
    "dFjjLLjjFd",
    ".FJjjjjJF.",
    ".JJdSSdJJ.",
    "..JJ..JJ..",
    "..dd..dd.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const up = Math.sin(ph) > 0.35 ? 1 : 0;
    const blink = t >= 26 && t <= 28;

    paint(body, 5, 3 - up);
    // Fur ruff tuft swaying at shoulders
    dot(4, 9 - up, "S"); dot(4, 10 - up, "s");
    dot(15, 9 - up, "S");
    if (blink) {
      dot(9, 6 - up, "F"); dot(9, 7 - up, "f");
      dot(12, 6 - up, "F"); dot(12, 7 - up, "f");
    }
    // Keep heavy boots grounded at y=16
    dot(7, 16, "J"); dot(8, 16, "J");
    dot(11, 16, "J"); dot(12, 16, "J");
    return canvas;
  };
})();
return berserker_8bit;
},
function(){
const druid_8bit = (() => {
  // ドルイド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f241c", G: "#1f4f32", M: "#2f7a44", B: "#58b354", L: "#a2e673",
    H: "#59331e", h: "#8f5530", l: "#ba7b4c", J: "#6e4226", j: "#a86b3e",
    Y: "#ffd354", F: "#ffdab3", f: "#e6a57e"
  };

  const body = [
    "..L.B.L.B..",
    "..lBBBBBl..",
    ".hH.FFFFh..",
    "hhH.FKFFKF.",
    "hhH.FKFFKF.",
    "H...FFFFFf.",
    "..BMMMMMMB.",
    "..BMGGMMMB.",
    "..BMMJjYMB.",
    "..MMMMMMMM.",
    "..MMBMMBMM.",
    "..GMMMMMMG.",
    "..LLBBLLBB.",
    "...JJ..JJ.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const sway = Math.sin(ph) > 0.25 ? 1 : 0;
    const blink = t >= 20 && t <= 22;

    paint(body, 4, 2);
    // Flowing back hair & leaf tip sway
    dot(3 + (sway ? 0 : 1), 8, "h"); dot(4, 9, "H");
    dot(5 + sway, 14, "B");
    if (blink) {
      dot(9, 5, "F"); dot(9, 6, "f");
      dot(12, 5, "F"); dot(12, 6, "f");
    }
    return canvas;
  };
})();
return druid_8bit;
},
function(){
const blackmage_8bit = (() => {
  // 黒魔導士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#120d1f", N: "#181c3d", n: "#2a3369", d: "#3f5099",
    U: "#1e42a6", u: "#3b73e0", L: "#75aaff",
    G: "#d9981e", Y: "#ffd354", y: "#fff7a8"
  };

  const hatTipA = [
    "dd..",
    ".nn."
  ];
  const hatTipB = [
    ".dd.",
    ".nn."
  ];
  const body = [
    "...dddNN...",
    "..dNNNNNN..",
    ".GGYYYYYGG.",
    "dNNNNNNNNNd",
    "..KKKKKKK..",
    "..KYYKYYK..",
    "..KKKKKKK..",
    "..GUYYYUG..",
    ".LuUUUUUuL.",
    ".LuUUUuUuL.",
    ".UUUUUUUUN.",
    ".GUUUNNNUG.",
    ".YYYYYYYYY.",
    "..NN...NN.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const sway = Math.sin(ph) > 0;
    const blink = (t >= 18 && t <= 20) || (t >= 42 && t <= 43);

    paint(sway ? hatTipA : hatTipB, 7, 3);
    paint(body, 6, 5);
    // Hem fluttering edge
    dot(5 + (sway ? 0 : 1), 17, "u");
    // Glowing yellow eyes inside pitch-dark face shadow
    if (blink) {
      dot(9, 10, "K"); dot(10, 10, "K");
      dot(12, 10, "K"); dot(13, 10, "K");
    } else {
      dot(9, 10, "Y"); dot(10, 10, "y");
      dot(12, 10, "Y"); dot(13, 10, "y");
    }
    return canvas;
  };
})();
return blackmage_8bit;
},
function(){
const adventurer_8bit = (() => {
  // 冒険者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#1f5938", M: "#2e8a4e", B: "#58c264",
    J: "#5e341c", j: "#945630", L: "#c9814c", A: "#e8eff9", S: "#b8c8df",
    Y: "#ffd354", H: "#4f2e1c", h: "#824d2e", F: "#ffdab3", f: "#e6a57e"
  };

  const cloakA = [
    ".BMMMM",
    "BMMMMM",
    "MMMMGG",
    "MMMGGG",
    "GG...."
  ];
  const cloakB = [
    "..BMMM",
    ".BMMMM",
    "MMMMGG",
    "MMMGGG",
    ".GG..."
  ];
  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".BMMMMMMB.",
    "AjJJYLLjJA",
    "FSjJJJJjSF",
    ".JJJLLJJJ.",
    "..JJ..JJ..",
    "..Hh..Hh..",
    "..JJ..JJ.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const br = Math.sin(ph) > 0.45 ? 1 : 0;
    const wave = Math.sin(ph) > 0;
    const blink = t >= 22 && t <= 24;

    paint(wave ? cloakA : cloakB, 2, 9);
    paint(body, 7, 3 + br);
    // Satchel hanging directly on back hip
    dot(6, 11 + br, "L"); dot(7, 11 + br, "j");
    dot(6, 12 + br, "j"); dot(7, 12 + br, "J");
    if (blink) {
      dot(11, 6 + br, "F"); dot(11, 7 + br, "f");
      dot(14, 6 + br, "F"); dot(14, 7 + br, "f");
    }
    // Keep sturdy boots grounded cleanly at y=16
    dot(9, 16, "J"); dot(10, 16, "J");
    dot(13, 16, "J"); dot(14, 16, "J");
    return canvas;
  };
})();
return adventurer_8bit;
},
function(){
const guildclerk_8bit = (() => {
  // ギルド受付嬢　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", G: "#1f5938", M: "#2e8a4e",
    L: "#5cc46a", H: "#5c3620", h: "#915836", J: "#7a4b2a", S: "#ebd9b5",
    Y: "#ffd354", F: "#ffe0c4", f: "#e6ae87"
  };

  const body = [
    "...MMMMM..",
    "..llhhhh..",
    ".hHFFFFh..",
    "hHHFKFFKF.",
    "hHHFKFFKF.",
    "...FFFFFf.",
    "..AAMMAAA.",
    "..BMMYMBB.",
    ".JSSAAAAB.",
    ".JSSMMMLB.",
    ".LMMMMMMG.",
    ".GGMMMMGG.",
    "..JJ..JJ.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const nod = Math.sin(ph * 2) > 0.5 ? 1 : 0;
    const gest = Math.sin(ph) > 0 ? 1 : 0;
    const blink = t >= 24 && t <= 26;

    // Hair bun connected directly to back of head
    dot(4, 5 + nod, "h"); dot(5, 5 + nod, "H");
    dot(4, 6 + nod, "H"); dot(5, 6 + nod, "h");
    paint(body, 6, 3 + nod);
    // Tiny gold pin on green cap
    dot(11, 3 + nod, "Y");
    // Outstretched welcoming right hand
    dot(15, 9 + nod, "A"); dot(16, 9 + nod - gest, "F");
    dot(17, 9 + nod - gest, "F");
    if (blink) {
      dot(10, 6 + nod, "F"); dot(10, 7 + nod, "f");
      dot(13, 6 + nod, "F"); dot(13, 7 + nod, "f");
    }
    // Keep shoes grounded cleanly at y=16
    dot(8, 16, "J"); dot(9, 16, "J");
    dot(12, 16, "J"); dot(13, 16, "J");
    return canvas;
  };
})();
return guildclerk_8bit;
},
function(){
const bartender_8bit = (() => {
  // 酒場のマスター　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    R: "#7d1628", E: "#c4273c", C2: "#f05666",
    M: "#262936", m: "#4c536b", H: "#211c26", h: "#453b52",
    F: "#f5caa2", f: "#cf956b"
  };

  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    ".FFHHHHff.",
    ".AAAMMMAA.",
    "BACEEEEAB.",
    "FBEEEEERBF",
    ".BREERRRB.",
    ".BMMMMMMB.",
    "..mM..mM..",
    "..KK..KK.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const bow = Math.sin(ph) > 0.45 ? 1 : 0;
    const blink = t >= 20 && t <= 22;

    paint(body, 5, 3 + bow);
    // White bar towel draped neatly over left shoulder
    dot(6, 9 + bow, "A"); dot(6, 10 + bow, "B"); dot(6, 11 + bow, "C");
    // Vest highlight
    dot(9, 10 + bow, "C2");
    if (blink) {
      dot(9, 6 + bow, "F"); dot(9, 7 + bow, "f");
      dot(12, 6 + bow, "F"); dot(12, 7 + bow, "f");
    }
    // Keep shoes grounded cleanly at y=16
    dot(7, 16, "K"); dot(8, 16, "K");
    dot(11, 16, "K"); dot(12, 16, "K");
    return canvas;
  };
})();
return bartender_8bit;
},
function(){
const robotassistant_8bit = (() => {
  // ロボット助手　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#eef5fc", B: "#b8d0eb", C: "#7a9ec9",
    U: "#2ca8f0", u: "#78d9ff", d: "#1d6aa6",
    M: "#222836", m: "#444e66", G: "#ffdf5c"
  };

  const body = [
    "..AAAA...",
    ".AWWWWA..",
    "AWMMMMWA.",
    "AMMMMMMA.",
    "AMuMMuMA.",
    "BMMMMMMB.",
    ".BCWWCB..",
    ".AWuUWA..",
    ".BWWWWB..",
    ".BBWWBB..",
    "..BB.BB..",
    "..UU.UU.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const bounce = Math.abs(Math.sin(ph * 2)) > 0.55 ? 1 : 0;
    const happy = (t % 24) < 12;
    const glow = Math.sin(ph * 4) > 0;
    const by = 5 - bounce;

    paint(body, 6, by);
    // Cute little top antenna with glowing yellow tip
    dot(10, by - 1, "C");
    dot(10, by - 2, glow ? "W" : "G");
    // Side ear buds
    dot(5, by + 3, "U"); dot(14, by + 3, "U");
    // Arms
    dot(5, by + 7, "A"); dot(5, by + 8, "U");
    dot(14, by + 7, "A"); dot(14, by + 8, "U");
    // Smiling screen eyes toggling happy crescent
    if (happy) {
      dot(8, by + 4, "u"); dot(9, by + 3, "W"); dot(10, by + 4, "u");
      dot(12, by + 4, "u"); dot(13, by + 3, "W"); dot(14, by + 4, "u");
    } else {
      dot(8, by + 4, "u"); dot(9, by + 4, "u");
      dot(12, by + 4, "u"); dot(13, by + 4, "u");
    }
    return canvas;
  };
})();
return robotassistant_8bit;
},
function(){
const cyberhacker_8bit = (() => {
  // サイバーハッカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#1a203d", n: "#2c3666", d: "#46569e",
    B: "#222230", b: "#3d3d54", C: "#00a2ff", c: "#54f0ff",
    L: "#d9fcff", F: "#f2ccb0", f: "#c79779"
  };

  const body = [
    "..ddNNNN..",
    ".dNNNNNNN.",
    ".dNBBBBBN.",
    ".NBCCCCCC.",
    ".NBCCCCCC.",
    ".NBFFFFFf.",
    "..nnNNNN..",
    ".dNNccNNd.",
    ".nNCNNCNn.",
    ".nNNNNNNn.",
    ".nnBBBBnn.",
    "..bB..bB..",
    "..BB..BB.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const nod = Math.sin(ph) > 0.35 ? 1 : 0;
    const scanIdx = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 4);

    paint(body, 5, 3 + nod);
    // Neon cyan visor scanning glint across both rows
    dot(8 + scanIdx, 6 + nod, "c");
    dot(9 + scanIdx, 6 + nod, "L");
    dot(8 + scanIdx, 7 + nod, "c");
    // Glowing sneaker accents grounded cleanly at y=16
    dot(7, 16, "B"); dot(8, 16, "C");
    dot(11, 16, "B"); dot(12, 16, "c");
    return canvas;
  };
})();
return cyberhacker_8bit;
},
function(){
const programmer_8bit = (() => {
  // プログラマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#e8eff9", B: "#b8c8df", C: "#7c8fae",
    S: "#959fad", s: "#646d7a", L: "#c8d0db", N: "#233863", n: "#385796",
    H: "#211c26", h: "#453b52", F: "#ffdab3", f: "#e6a57e"
  };

  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    ".HHHHHHHH.",
    ".HFFFFFFh.",
    ".HFKKKFKK.",
    ".HFKKKFKK.",
    "..FFFFFFf.",
    ".LLSSSSL..",
    ".LSSSSSSL.",
    ".SSSSSSSL.",
    ".sSSSSSSs.",
    ".ssSSSSss.",
    ".nNNNNNNn.",
    "..NN..NN..",
    "..ss..ss.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const sip = Math.sin(ph) > 0.45 ? 1 : 0;
    const blink = (t >= 10 && t <= 13) || (t >= 34 && t <= 36);

    paint(body, 5, 2);
    // Round dark glasses reflection / blink
    if (!blink) {
      dot(9, 6, "A"); dot(12, 6, "A");
    } else {
      dot(9, 6, "K"); dot(12, 6, "K");
    }
    // Coffee mug shaded clearly with blue-grey edge, connected to arm
    const my = 9 - sip;
    dot(13, 10, "S"); dot(14, my + 2, "F");
    dot(14, my, "A"); dot(15, my, "C"); dot(16, my, "C");
    dot(14, my + 1, "B"); dot(15, my + 1, "A"); dot(16, my + 1, "C");
    if (t % 12 < 6) dot(15, my - 2, "B");
    return canvas;
  };
})();
return programmer_8bit;
},
function(){
const streamer_8bit = (() => {
  // 配信者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", P: "#d92b7d", p: "#ff70b8", L: "#ffd4eb",
    U: "#2887d9", u: "#6bc4ff", A: "#d9f2ff", M: "#2e3345", m: "#535c7a",
    H: "#4a3269", h: "#7b52ab", F: "#ffe0c4", f: "#e6ae87"
  };

  const body = [
    ".P......P.",
    ".phHHHHhL.",
    ".hHHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".AuUMMUuA.",
    ".uuUMMUuu.",
    ".uUUMMUUu.",
    ".UUUMMUUU.",
    ".mmMMMMmm.",
    ".mmMMMMmm.",
    "..FF..FF..",
    "..Ap..Ap.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const glow = Math.sin(ph * 2) > 0;
    const wave = Math.sin(ph * 2) > 0 ? 1 : 0;
    const blink = t >= 22 && t <= 24;

    paint(body, 5, 2);
    dot(6, 2, glow ? "L" : "p");
    dot(13, 2, glow ? "L" : "p");
    dot(5, 5, "P"); dot(5, 6, "p");
    dot(13, 5, "p");
    // Connected peace-sign arm waving on right
    dot(14, 10, "u"); dot(15, 9 - wave, "F");
    dot(15, 8 - wave, "F"); dot(16, 7 - wave, "F");
    if (blink) {
      dot(9, 5, "F"); dot(9, 6, "f");
      dot(12, 5, "F"); dot(12, 6, "f");
    }
    return canvas;
  };
})();
return streamer_8bit;
}
]);
