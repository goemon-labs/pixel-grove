window.pixelBatch("2491-8bit",[
function(){
const deliveryrider_8bit = (() => {
  // 配達ライダー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    G: "#1b6e3c", M: "#2ebd59", L: "#75e880",
    N: "#2b3242", n: "#4d5770", Y: "#ffd954", F: "#ffdab3", f: "#e6a57e"
  };

  const bag = [
    "LLLLLL",
    "LMMMML",
    "CBAAAB",
    "MMMMMG",
    "MMYMMG",
    "GGGGGG",
    "GGGGGG"
  ];
  const body = [
    "..CAAAAAC.",
    ".ABBBBBBn.",
    ".AFFFFFFn.",
    ".AFFKFFKF.",
    ".AFFKFFKF.",
    "..FFFFFFf.",
    ".LMMMMMML.",
    ".MMAAAAMM.",
    ".MMMMMMMG.",
    ".GGGGGGGG.",
    "..nN..nN..",
    "..NN..NN.."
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
    const step = Math.sin(ph * 2) > 0 ? 1 : 0;
    const bob = Math.abs(Math.sin(ph * 2)) > 0.55 ? 1 : 0;
    const blink = t >= 22 && t <= 24;

    paint(bag, 3, 7 - bob);
    paint(body, 8, 4 - bob);
    // Keep stepping feet grounded cleanly at y=16..17
    dot(10, 16, step ? "n" : "N"); dot(11, 16, step ? "n" : "N");
    dot(14, 16, step ? "N" : "n"); dot(15, 16, step ? "N" : "n");
    dot(10, 17, "N"); dot(11, 17, "N");
    dot(14, 17, "N"); dot(15, 17, "N");
    if (blink) {
      dot(12, 7 - bob, "F"); dot(12, 8 - bob, "f");
      dot(15, 7 - bob, "F"); dot(15, 8 - bob, "f");
    }
    return canvas;
  };
})();
return deliveryrider_8bit;
},
function(){
const nurse_8bit = (() => {
  // 看護師　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    P: "#d96c92", p: "#ffadca", L: "#ffdbe8", R: "#e0283d",
    H: "#5c3620", h: "#915836", J: "#7a4b2a", S: "#ebd9b5",
    F: "#ffe0c4", f: "#e6ae87"
  };

  const body = [
    "...CBARAB.",
    "..llhhhh..",
    ".hHFFFFh..",
    "hHHFKFFKF.",
    "hHHFKFFKF.",
    "...FFFFFf.",
    "..AApPAAA.",
    "..Lpppppp.",
    ".LppJSSpp.",
    ".ppJSSSpp.",
    ".pPPPPPPp.",
    ".PPppppPP.",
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
    const nod = Math.sin(ph * 2) > 0.5 ? 1 : 0;
    const blink = t >= 18 && t <= 20;

    // Hair bun connected directly to back of head
    dot(4, 6 + nod, "h"); dot(5, 6 + nod, "H");
    dot(4, 7 + nod, "H"); dot(5, 7 + nod, "h");
    paint(body, 6, 3 + nod);
    if (blink) {
      dot(10, 6 + nod, "F"); dot(10, 7 + nod, "f");
      dot(13, 6 + nod, "F"); dot(13, 7 + nod, "f");
    }
    // Keep neat shaded white nurse shoes grounded at y=16
    dot(8, 16, "C"); dot(9, 16, "B");
    dot(12, 16, "C"); dot(13, 16, "B");
    return canvas;
  };
})();
return nurse_8bit;
},
function(){
const securityguard_8bit = (() => {
  // 警備員　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", N: "#1a274a", n: "#2b417a", u: "#496ab8", A: "#dce6f4",
    R: "#c9182b", r: "#ff5c6c", L: "#ffd4d9", G: "#ffd354",
    M: "#262936", H: "#2b2024", F: "#f5caa2", f: "#cf956b"
  };

  const body = [
    "..uuGnnn..",
    "..nnnnnn..",
    ".nnnnnnnn.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".unAAAAnu.",
    ".unMGNNGu.",
    ".nNNNNNNn.",
    ".nNGGGGNn.",
    ".nNNNNNNn.",
    "..nN..nN..",
    "..nN..nN..",
    "..MM..MM.."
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
    const sway = Math.sin(ph) > 0.25 ? 1 : 0;
    const blink = t >= 28 && t <= 30;

    paint(body, 5, 2);
    // Glowing red traffic baton angled downward-right connected to arm
    dot(14, 11, "F");
    dot(15, 12, glow ? "r" : "R");
    dot(15 + sway, 13, glow ? "L" : "r");
    dot(16 + sway, 14, glow ? "r" : "R");
    if (blink) {
      dot(9, 6, "F"); dot(9, 7, "f");
      dot(12, 6, "F"); dot(12, 7, "f");
    }
    return canvas;
  };
})();
return securityguard_8bit;
},
function(){
const spacecaptain_8bit = (() => {
  // 宇宙船長　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f1829", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    N: "#1e2c52", n: "#344c8a", G: "#d9981e", Y: "#ffd354",
    M: "#222533", m: "#464d69", H: "#782834", h: "#b8404d",
    F: "#ffdab3", f: "#e6a57e"
  };

  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".YYNNNNYY.",
    ".BAANNABB.",
    ".BAAAAABB.",
    ".BCYYYYBB.",
    ".NNNNNNNN.",
    "..mM..mM..",
    "..MM..MM.."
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
    const blink = t >= 20 && t <= 22;

    paint(body, 5, 3 + br);
    // Confident hand on left hip connected to shoulder
    dot(4, 10 + br, "A"); dot(5, 11 + br, "B"); dot(6, 12 + br, "F");
    dot(14, 10 + br, "A"); dot(14, 11 + br, "F");
    if (blink) {
      dot(9, 6 + br, "F"); dot(9, 7 + br, "f");
      dot(12, 6 + br, "F"); dot(12, 7 + br, "f");
    }
    // Keep tall black boots grounded cleanly at y=16
    dot(7, 16, "M"); dot(8, 16, "M");
    dot(11, 16, "M"); dot(12, 16, "M");
    return canvas;
  };
})();
return spacecaptain_8bit;
},
function(){
const android_8bit = (() => {
  // アンドロイド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c2438", A: "#ebf2fa", B: "#b8c9e0", C: "#7a8fb0", D: "#495670",
    S: "#dce6f5", s: "#9fb2cf", U: "#2eb5f5", u: "#7de6ff", L: "#d9fbff",
    F: "#f7ece6", f: "#cfc0ba"
  };

  const body = [
    "..SSSSSS..",
    ".SSAssssS.",
    ".SssssssS.",
    ".sFFFFFFs.",
    ".sFFKFFKF.",
    ".sFFKFFKF.",
    "..FuFFFFf.",
    ".DCAAAACD.",
    ".BAAUUABB.",
    ".BAACCABB.",
    ".BBCAACBB.",
    ".CDCCCCCD.",
    "..BB..BB..",
    "..BB..BB..",
    "..CC..CC.."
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
    const blink = t >= 24 && t <= 27;

    paint(body, 5, 2);
    dot(7, 8, glow ? "L" : "u");
    dot(9, 10, glow ? "L" : "U"); dot(10, 10, glow ? "u" : "U");
    dot(10, 11, glow ? "L" : "u");
    dot(5, 6, glow ? "u" : "U"); dot(5, 7, "C");
    dot(4, 10, "B"); dot(4, 11, "C");
    dot(14, 10, "B"); dot(14, 11, "C");
    if (blink) {
      dot(9, 6, "F"); dot(9, 7, "C");
      dot(12, 6, "F"); dot(12, 7, "C");
    }
    return canvas;
  };
})();
return android_8bit;
},
function(){
const highschooler_8bit = (() => {
  // 高校生　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", N: "#1e2c52", n: "#334c8c", u: "#5072c4",
    S: "#959fad", s: "#646d7a", R: "#c92034", r: "#ff5c6c",
    A: "#eef3fa", J: "#5c331e", H: "#211c26", h: "#453b52",
    F: "#ffdab3", f: "#e6a57e"
  };

  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".nnARRAuu.",
    ".nNARRAun.",
    ".nNNRRNNn.",
    ".NNNNNNNN.",
    ".ssSSSSss.",
    "..SS..SS..",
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
    const up = Math.sin(ph) > 0.45 ? 1 : 0;
    const sway = Math.sin(ph) > 0 ? 1 : 0;
    const blink = t >= 20 && t <= 22;

    // Navy school bag connected to back hip
    dot(4, 11 - up, "N"); dot(5, 11 - up, "n");
    dot(4, 12 - up, "N"); dot(5, 12 - up, "N");
    dot(6, 10 - up, "u");
    paint(body, 5, 3 - up);
    // Subtle tie tip sway
    dot(9 + (sway ? 0 : 1), 11 - up, "r");
    if (blink) {
      dot(9, 6 - up, "F"); dot(9, 7 - up, "f");
      dot(12, 6 - up, "F"); dot(12, 7 - up, "f");
    }
    // Keep brown loafers grounded cleanly at y=16
    dot(7, 16, "J"); dot(8, 16, "J");
    dot(11, 16, "J"); dot(12, 16, "J");
    return canvas;
  };
})();
return highschooler_8bit;
},
function(){
const professor_8bit = (() => {
  // 大学教授　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    J: "#5e3c24", j: "#8c5e3a", L: "#b88356",
    G: "#1f5e3b", g: "#359457", S: "#ebd9b5", Y: "#ffd354",
    F: "#f7cca6", f: "#cf956b"
  };

  const body = [
    "..CAAAAC..",
    ".ABBBBBBA.",
    ".BBBBBBBB.",
    ".BFFFFFFB.",
    ".BFKKKFKK.",
    ".BFKKKFKK.",
    "..FFFFFFf.",
    ".jJAAAAJj.",
    ".jJJKKJJj.",
    ".JJLJJLJJ.",
    ".JJJJJJJJ.",
    ".jJYYYYJj.",
    "..JJ..JJ..",
    "..JJ..JJ..",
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
    const adj = Math.sin(ph) > 0.45 ? 1 : 0;
    const blink = t >= 28 && t <= 31;

    dot(4, 10, "G"); dot(5, 10, "g");
    dot(4, 11, "G"); dot(5, 11, "S");
    dot(4, 12, "G"); dot(5, 12, "g");
    paint(body, 5, 2);
    if (blink) {
      dot(9, 6, "K"); dot(12, 6, "K");
    } else {
      dot(9, 6, "A"); dot(12, 6, "A");
    }
    if (adj) {
      dot(14, 9, "j"); dot(14, 8, "F"); dot(14, 7, "F"); dot(13, 7, "F");
    } else {
      dot(14, 10, "j"); dot(14, 11, "F");
    }
    return canvas;
  };
})();
return professor_8bit;
},
function(){
const pilot_8bit = (() => {
  // パイロット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f1829", N: "#1a274a", n: "#2b417a", u: "#4b6bb8",
    A: "#eef3fa", G: "#d9981e", Y: "#ffd354",
    M: "#1c1f2b", m: "#444b66", H: "#422c1f", F: "#ffdab3", f: "#e6a57e"
  };

  const body = [
    "..uYYnnn..",
    "..nnnnnn..",
    ".nnnnnnnn.",
    ".HFFFFFFH.",
    ".HFMMMFMM.",
    ".HFMMMFMM.",
    "..FFFFFFf.",
    ".YnAAAAnY.",
    ".unNAAAnu.",
    ".nNNNNNNn.",
    ".NNYYYNNN.",
    ".nNNNNNNn.",
    "..nN..nN..",
    "..nN..nN..",
    "..MM..MM.."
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
    const wave = Math.sin(ph) > 0 ? 1 : 0;
    const sheenX = (t % 24) < 12 ? 8 + Math.floor((t % 12) / 2.4) : -1;

    paint(body, 5, 2);
    if (sheenX >= 8 && sheenX <= 13) {
      dot(sheenX, 6, "A");
    }
    dot(14, 9, "n");
    dot(15, 8 - wave, "Y");
    dot(16, 7 - wave, "F");
    dot(16, 6 - wave, "F");
    return canvas;
  };
})();
return pilot_8bit;
},
function(){
const designer_8bit = (() => {
  // デザイナー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#991b2e", E: "#e63946", r: "#ff8088",
    A: "#eef3fa", B: "#b8c8df", N: "#1e2c52", n: "#334c8c",
    Y: "#ffd93d", G: "#46c96c", U: "#40a2ff",
    H: "#4a3022", h: "#7d5239", F: "#ffe0c4", f: "#e6ae87"
  };

  const body = [
    ".rEEEEE...",
    "EEEEERRR..",
    ".hHHHHHh..",
    ".HFKKKFKK.",
    ".HFKKKFKK.",
    "..FFFFFFf.",
    ".AnBAnBAA.",
    ".nNNNNNNn.",
    ".nNAAAANn.",
    ".nNNNNNNn.",
    ".NNNNNNNN.",
    "..nN..nN..",
    "..HH..HH.."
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
    const tilt = Math.sin(ph) > 0.45 ? 1 : 0;
    const open = Math.sin(ph * 2) > 0 ? 1 : 0;
    const blink = t >= 22 && t <= 24;

    paint(body, 5, 3 + tilt);
    // Keep shoes grounded cleanly at y=16
    dot(7, 16, "H"); dot(8, 16, "H");
    dot(11, 16, "H"); dot(12, 16, "H");
    // Glasses blink
    if (blink) {
      dot(9, 6 + tilt, "K"); dot(12, 6 + tilt, "K");
    } else {
      dot(9, 6 + tilt, "A"); dot(12, 6 + tilt, "A");
    }
    // Rainbow color swatch fan opening/closing on right
    dot(14, 11 + tilt, "F");
    dot(15, 10 + tilt, "E");
    dot(16, 10 + tilt - open, "Y");
    dot(16, 11 + tilt, "G");
    dot(15 + open, 12 + tilt, "U");
    return canvas;
  };
})();
return designer_8bit;
},
function(){
const pharmacist_8bit = (() => {
  // 薬剤師　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    U: "#40a8eb", u: "#8ad4ff", R: "#e63946", N: "#2b3854",
    H: "#211c26", h: "#453b52", F: "#ffdab3", f: "#e6a57e"
  };

  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    ".HHHHHHHH.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".BAuUUUAB.",
    ".BAUUUUAB.",
    ".CBAAUABC.",
    ".CBBAAABC.",
    ".CBBAAABC.",
    ".BCCACCCB.",
    "..NN..NN..",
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
    const tilt = Math.sin(ph) > 0.35 ? 1 : 0;
    const blink = t >= 20 && t <= 22;

    paint(body, 5, 2);
    dot(14, 11, "F");
    dot(15, 10, "A"); dot(15, 11, "C");
    dot(16, 10 - tilt, "B"); dot(16, 11, "u");
    dot(15 + tilt, 9, "R");
    if (blink) {
      dot(9, 6, "F"); dot(9, 7, "f");
      dot(12, 6, "F"); dot(12, 7, "f");
    }
    return canvas;
  };
})();
return pharmacist_8bit;
}
]);
