window.pixelBatch("2471-8bit",[
function(){
const samuraigeneral_8bit = (() => {
  // 侍大将　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f1220", R: "#6e1120", E: "#ab1d2e", C: "#e03e4b",
    N: "#1e2c52", U: "#2f4680", u: "#4d6db5",
    G: "#c9881c", Y: "#ffd354", y: "#fff4a8", F: "#f7c59f", f: "#cf8e63"
  };

  const capeA = [
    "..uUUU",
    ".uUUUU",
    "uUUYUU",
    "UUUUNN",
    "YYYYNN"
  ];
  const capeB = [
    "...UUU",
    "..uUUU",
    ".UUYUU",
    "UUUNNN",
    "YYYYYN"
  ];
  const body = [
    "yG....Gy..",
    "GG.GG.GG..",
    ".GGCEGG...",
    ".CEEEEEC..",
    "CERFFFFRC.",
    ".ERFKFFKF.",
    ".ERFKFFKF.",
    "..FFFFFFf.",
    ".GCCYYCCG.",
    "EEEYYYYEEE",
    "REEEEEEEER",
    ".RYYYYYYR.",
    ".ERR..RRE.",
    ".NNN..NNN.",
    ".KKK..KKK."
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
    const blink = t >= 24 && t <= 26;

    paint(wave ? capeA : capeB, 2, 11);
    paint(body, 6, 2 + br);
    if (blink) {
      dot(10, 7 + br, "F"); dot(10, 8 + br, "f");
      dot(13, 7 + br, "F"); dot(13, 8 + br, "f");
    }
    // Grounded sandals at y=17
    dot(7, 17, "K"); dot(8, 17, "K"); dot(9, 17, "K");
    dot(12, 17, "K"); dot(13, 17, "K"); dot(14, 17, "K");
    return canvas;
  };
})();
return samuraigeneral_8bit;
},
function(){
const martialartist_8bit = (() => {
  // 格闘家　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", A: "#e8eff9", B: "#b8c8df", C: "#7c8fae",
    M: "#262936", m: "#4a5066", R: "#d92638", r: "#ff6975", d: "#8f1724",
    H: "#2e1d26", h: "#573647", F: "#f7c59f", f: "#cf8e63"
  };

  const bandA = [
    "rRRRR",
    ".dRRR"
  ];
  const bandB = [
    ".rRRR",
    "rRRR."
  ];
  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    "rRRRRRRRR.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".BWWWWWWA.",
    ".BWWAAWWB.",
    ".MMMMMMMM.",
    ".CBBWWBBC.",
    ".CBB..BBC.",
    ".FFF..FFF."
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
    const bob = Math.abs(Math.sin(ph * 2)) > 0.55 ? 1 : 0;
    const punch = Math.sin(ph * 2) > 0.25 ? 1 : 0;
    const blink = t >= 34 && t <= 36;

    paint(bob ? bandB : bandA, 2, 5 + bob);
    paint(body, 6, 3 + bob);
    // Forward fists punching smoothly
    dot(15, 10 + bob, "W"); dot(15 + punch, 10 + bob, "F");
    dot(16 + punch, 10 + bob, "F"); dot(15 + punch, 11 + bob, "f");
    dot(14, 12 + bob, "F");
    if (blink) {
      dot(10, 7 + bob, "F"); dot(10, 8 + bob, "f");
      dot(13, 7 + bob, "F"); dot(13, 8 + bob, "f");
    }
    // Keep bare feet firmly grounded at y=16
    dot(7, 16, "F"); dot(8, 16, "F"); dot(9, 16, "f");
    dot(12, 16, "F"); dot(13, 16, "F"); dot(14, 16, "f");
    return canvas;
  };
})();
return martialartist_8bit;
},
function(){
const musketeer_8bit = (() => {
  // 銃士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", A: "#e8eff9", B: "#b8c8df", C: "#7c8fae",
    N: "#1f2b4d", n: "#35497d", U: "#2864c4", u: "#5a9eff", d: "#1b3e7a",
    G: "#d9981e", Y: "#ffd354", J: "#593322", j: "#8a5235",
    H: "#7a4526", h: "#b36b3e", F: "#ffdab3", f: "#e6a57e"
  };

  const plumeA = [
    "AWW.",
    "BWA.",
    ".CBA",
    "..CB"
  ];
  const plumeB = [
    ".AWW",
    "BWA.",
    ".CBA",
    "..CB"
  ];
  const body = [
    "..nnnNNNN..",
    ".nNNNNNNNN.",
    "NNNNNNNNNNN",
    "..HFFFFFFh.",
    "..HFKFFKFF.",
    "..HFKFFKFF.",
    "...FFFFFFf.",
    "..AAWWWWAA.",
    ".dUUUYYUUUd",
    ".dUYYYYYYUd",
    ".dUUUYYUUUd",
    ".UUU...UUU.",
    ".jjJ...jjJ.",
    ".JJJ...JJJ."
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
    const sway = Math.sin(ph) > 0;
    const blink = t >= 22 && t <= 24;

    paint(sway ? plumeA : plumeB, 4, 2 + br);
    paint(body, 6, 4 + br);
    if (blink) {
      dot(10, 8 + br, "F"); dot(10, 9 + br, "f");
      dot(13, 8 + br, "F"); dot(13, 9 + br, "f");
    }
    // Keep tall leather boots grounded at y=18
    dot(7, 18, "J"); dot(8, 18, "J"); dot(9, 18, "J");
    dot(13, 18, "J"); dot(14, 18, "J"); dot(15, 18, "J");
    return canvas;
  };
})();
return musketeer_8bit;
},
function(){
const pirateapprentice_8bit = (() => {
  // 海賊見習い　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#e8eff9", B: "#b8c8df", N: "#1e3059", n: "#345294",
    R: "#c92034", r: "#ff5c6c", J: "#6b3c22", j: "#9e5d38",
    G: "#ffbf2f", H: "#4a2b1d", F: "#ffdab3", f: "#e6a57e"
  };

  const tailA = [
    "rRRR",
    "RRR."
  ];
  const tailB = [
    "RRR.",
    ".rRR"
  ];
  const body = [
    "..rRRRRRR.",
    ".RRRRRRRR.",
    ".HFFFFFFH.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    "AjJAAAAJjA",
    "BjJNNNNJjB",
    "FJJAAAAJJF",
    ".JJNNGNJJ.",
    ".NNN..NNN.",
    ".jjJ..jjJ.",
    ".HHH..HHH."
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
    const hop = Math.abs(Math.sin(ph * 2)) > 0.55 ? 1 : 0;
    const blink = t >= 20 && t <= 22;

    paint(hop ? tailB : tailA, 3, 4 + hop);
    paint(body, 6, 3 + hop);
    if (blink) {
      dot(10, 6 + hop, "F"); dot(10, 7 + hop, "f");
      dot(13, 6 + hop, "F"); dot(13, 7 + hop, "f");
    }
    // Keep chunky boots grounded at y=16
    dot(7, 16, "H"); dot(8, 16, "H"); dot(9, 16, "H");
    dot(12, 16, "H"); dot(13, 16, "H"); dot(14, 16, "H");
    return canvas;
  };
})();
return pirateapprentice_8bit;
},
function(){
const travelsage_8bit = (() => {
  // 旅の賢者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#e8eff9", B: "#b8c8df", C: "#7c8fae",
    N: "#1e2c52", U: "#2f4680", u: "#4d6db5", G: "#d9981e", Y: "#ffd354",
    J: "#7a4a24", j: "#b0723b", S: "#ebd4a4", F: "#f7cca6", f: "#cf956b"
  };

  const body = [
    "..uUUUUU..",
    ".UUUUUUUN.",
    ".UBFFFFFN.",
    ".UBFKFFKF.",
    ".UBFKFFKF.",
    ".BAAABBAA.",
    ".CBBAAABC.",
    ".uUUGYGUU.",
    ".uUUUUUUN.",
    ".UUUUUUNN.",
    ".UUUUUUNN.",
    ".uUUNNNNN.",
    ".YYYYYYYY.",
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
    const sway = Math.sin(ph) > 0.25 ? 1 : 0;
    const blink = t >= 26 && t <= 29;

    paint(body, 5, 2);
    // Swaying hem left corner connected
    dot(4 + (sway ? 0 : 1), 13, "U");
    dot(4, 14, "Y");
    // Ancient brown scroll tucked under right arm
    dot(13, 10, "j"); dot(14, 10, "J"); dot(15, 10, "S");
    dot(13, 11, "J"); dot(14, 11, "j"); dot(15, 11, "S");
    // Long white beard swaying subtly
    dot(8 + sway, 9, "A"); dot(9 + sway, 9, "B"); dot(10 + sway, 9, "C");
    if (blink) {
      dot(8, 5, "F"); dot(8, 6, "f");
      dot(11, 5, "F"); dot(11, 6, "f");
    }
    return canvas;
  };
})();
return travelsage_8bit;
},
function(){
const innkeeper_8bit = (() => {
  // 宿屋の主人　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    J: "#5c331e", j: "#8f5230", H: "#4f301f", h: "#7d4d32",
    F: "#ffdab3", f: "#e6a57e", P: "#ff8a80"
  };

  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFPPFFf.",
    ".BjjAAjjB.",
    "ABjjAAjjBA",
    "FBjAAAAjBF",
    ".CBAAAAABC",
    ".CBAAAAABC",
    ".CCBBBBCCC",
    "..JJ..JJ..",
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
    const wave = Math.sin(ph * 2) > 0 ? 1 : 0;
    const sway = Math.sin(ph) > 0.25 ? 1 : 0;
    const blink = t >= 18 && t <= 20;

    paint(body, 5, 2);
    // Waving cheerful right welcome arm connected to shoulder
    dot(14, 9, "C"); dot(15, 8 - wave, "B"); dot(16, 7 - wave, "F");
    dot(16, 6 - wave, "F");
    // Swaying white apron edge connected
    dot(5 + sway, 13, "C");
    dot(14, 13, "C");
    if (blink) {
      dot(9, 5, "F"); dot(9, 6, "f");
      dot(12, 5, "F"); dot(12, 6, "f");
    }
    return canvas;
  };
})();
return innkeeper_8bit;
},
function(){
const weaponshopkeeper_8bit = (() => {
  // 武器屋の店主　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    J: "#593018", j: "#8c4e2a", L: "#c27546",
    M: "#3b4252", H: "#382218", h: "#5e3c2c", F: "#f2b88f", f: "#c78358"
  };

  const tailA = [
    "AAB",
    "BCC"
  ];
  const tailB = [
    ".AA",
    "ABC"
  ];
  const body = [
    "..hHHHHh..",
    ".BAABBAAB.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".FFLLLLFF.",
    "FFfjjjjfFF",
    "FfLLLLLLfF",
    ".JJJJJJJJ.",
    ".jJMMMMJj.",
    "..MM..MM..",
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
    const nod = Math.sin(ph * 2) > 0.5 ? 1 : 0;
    const blink = t >= 30 && t <= 32;

    paint(nod ? tailB : tailA, 3, 4 + nod);
    paint(body, 6, 3 + nod);
    if (blink) {
      dot(10, 6 + nod, "F"); dot(10, 7 + nod, "f");
      dot(13, 6 + nod, "F"); dot(13, 7 + nod, "f");
    }
    // Keep heavy boots grounded at y=16
    dot(8, 16, "H"); dot(9, 16, "H");
    dot(12, 16, "H"); dot(13, 16, "H");
    return canvas;
  };
})();
return weaponshopkeeper_8bit;
},
function(){
const princess_8bit = (() => {
  // お姫様　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", P: "#b8326a", E: "#f06299", C: "#ff9ec2", L: "#ffd9e8",
    G: "#d9981e", Y: "#ffd354", H: "#c98820", h: "#f5be49", l: "#fff2a6",
    F: "#ffe0c4", f: "#e6ae87", U: "#3d85e0"
  };

  const body = [
    "...GYYYG...",
    "..llhhhll..",
    ".hH.FFFFh..",
    "hhH.FKFFKF.",
    "hhH.FKFFKF.",
    "hH..FFFFFf.",
    "...CCCCCC..",
    "..FEEEEEF..",
    ".LLCCLLCCL.",
    ".CCEEEEECC.",
    "LCEEEEEEECL",
    "LCEEEEEECCL",
    "PPEEEEEEEPP",
    "...PP.PP..."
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
    const dip = Math.sin(ph) > 0.45 ? 1 : 0;
    const sway = Math.sin(ph) > 0 ? 1 : 0;
    const blink = t >= 12 && t <= 14;

    paint(body, 4, 2 + dip);
    // Flowing golden hair back tip swaying
    dot(3 + (sway ? 0 : 1), 8 + dip, "h");
    dot(4, 9 + dip, "H");
    // Tiny tiara jewel
    dot(9, 2 + dip, "U");
    // Gentle curtsy holding skirt edges
    if (dip) {
      dot(4, 12 + dip, "F");
      dot(14, 12 + dip, "F");
    }
    if (blink) {
      dot(9, 5 + dip, "F"); dot(9, 6 + dip, "f");
      dot(12, 5 + dip, "F"); dot(12, 6 + dip, "f");
    }
    // Keep slippers grounded cleanly at y=16
    dot(7, 16, "P"); dot(8, 16, "P");
    dot(10, 16, "P"); dot(11, 16, "P");
    return canvas;
  };
})();
return princess_8bit;
},
function(){
const prince_8bit = (() => {
  // 王子　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#e8eff9", B: "#b8c8df", C: "#7c8fae",
    N: "#1e2c52", U: "#2f498a", u: "#5578c7",
    R: "#991a2e", E: "#e62c42", r: "#ff7078",
    G: "#d9981e", Y: "#ffd354", H: "#422c1f", h: "#785038", F: "#ffdab3", f: "#e6a57e"
  };

  const capeA = [
    ".rEEEE",
    "rEEEEE",
    "EEEEER",
    "EEERRR",
    "YYYYRR"
  ];
  const capeB = [
    "..rEEE",
    ".rEEEE",
    "EEEERR",
    "EEERRR",
    "YYYYYR"
  ];
  const body = [
    "..GYYYYG..",
    ".hHHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".YYYUUYYY.",
    ".uUUUYUUu.",
    ".uYYYYYYu.",
    ".NNUUUUUN.",
    "..AAA.AAA.",
    "..BBB.BBB.",
    "..CCC.CCC."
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
    const blink = t >= 26 && t <= 28;

    paint(wave ? capeA : capeB, 2, 9);
    paint(body, 7, 3 + br);
    if (blink) {
      dot(11, 6 + br, "F"); dot(11, 7 + br, "f");
      dot(14, 6 + br, "F"); dot(14, 7 + br, "f");
    }
    // Keep tall white boots grounded cleanly at y=16
    dot(9, 16, "C"); dot(10, 16, "C"); dot(11, 16, "C");
    dot(13, 16, "C"); dot(14, 16, "C"); dot(15, 16, "C");
    return canvas;
  };
})();
return prince_8bit;
},
function(){
const cleric_8bit = (() => {
  // 僧侶　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#eef3fa", B: "#b8c8df", C: "#7c8fae",
    G: "#d9981e", Y: "#ffd354", H: "#7a5230", h: "#b37e4c",
    F: "#ffdab3", f: "#e6a57e"
  };

  const body = [
    "..hHHHHh..",
    ".hHHHHHHh.",
    "BAFFFFFFh.",
    "BAFFKFFKF.",
    "BAFFKFFKF.",
    "B..FFFFFf.",
    ".GGYYYYGG.",
    ".BAAAAABB.",
    ".CBFFFBBC.",
    ".CBAYABBC.",
    ".CBAYABBC.",
    ".CBAAAABC.",
    ".YYYYYYYY.",
    "..CCC.CCC."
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
    const pray = Math.sin(ph) > 0.35 ? 1 : 0;
    const eyesClosed = t >= 10 && t <= 26;

    paint(body, 5, 2 + pray);
    // Clasped praying hands softly rising
    dot(9, 10, "F"); dot(10, 10, "F"); dot(11, 10, "F");
    if (eyesClosed) {
      dot(9, 5 + pray, "F"); dot(9, 6 + pray, "f");
      dot(12, 5 + pray, "F"); dot(12, 6 + pray, "f");
    }
    // Keep hem/feet grounded cleanly at y=16
    dot(6, 16, "Y"); dot(7, 16, "C"); dot(8, 16, "C");
    dot(11, 16, "C"); dot(12, 16, "C"); dot(13, 16, "Y");
    return canvas;
  };
})();
return cleric_8bit;
}
]);
