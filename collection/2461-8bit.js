window.pixelBatch("2461-8bit",[
function(){
const demonlord_8bit = (() => {
  // 魔王　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1a0f22", B: "#262033", D: "#3d3452", M: "#5f547a", A: "#8d80ad",
    R: "#7d142b", E: "#bf1c39", C: "#f03e52", G: "#d99a1e", Y: "#ffdc5e",
    U: "#8f30e6", L: "#d699ff", F: "#d9c8e8", f: "#a894ba"
  };

  const capeA = [
    "...EEEEEEEE.",
    "..CEEEEEEEE.",
    ".CCEEEEEEER.",
    "CEEEEEEEEER.",
    "CCEEEEEEEERR",
    "CEEEEEEEERRR",
    "YEEEEEEEEEYR",
    ".YRR...RRRR."
  ];
  const capeB = [
    "....EEEEEEE.",
    "..CEEEEEEEE.",
    ".CCEEEEEEER.",
    "CEEEEEEEEER.",
    "CCEEEEEEEERR",
    "CEEEEEEEERRR",
    "YEEEEEEEERRR",
    ".YYRR..RYYR."
  ];
  const lord = [
    "KK......KK..",
    "DKB....BKD..",
    ".BMKMMKMB...",
    "..BMFFMBB...",
    "..FFUFUUF...",
    "..FFFfFFF...",
    "..GGYYYYG...",
    ".MBBDDDDMB..",
    ".ADDDYDDDA..",
    "..BBGGGGB...",
    "..BBD.DBB...",
    "..MDD.DDM...",
    "..BBB.BBB..."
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
    const breath = Math.sin(ph) > 0.35 ? 1 : 0;
    const capeWave = Math.sin(ph) > 0;

    paint(capeWave ? capeA : capeB, 3, 11);
    paint(lord, 7, 4 + breath);
    dot(11, 8 + breath, "U"); dot(12, 8 + breath, "L");
    dot(14, 8 + breath, "U"); dot(15, 8 + breath, "L");
    const e1y = 9 - (t % 24 < 12 ? 1 : 0);
    const e2y = 11 - ((t + 12) % 24 < 12 ? 1 : 0);
    dot(4, e1y, t % 12 < 6 ? "L" : "U");
    dot(20, e2y, (t + 6) % 12 < 6 ? "L" : "U");
    if (t % 16 < 8) dot(6, 7, "L");
    if ((t + 8) % 16 < 8) dot(19, 8, "U");
    return canvas;
  };
})();
return demonlord_8bit;
},
function(){
const archdemon_8bit = (() => {
  // 大悪魔　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#701222", E: "#ab1f33", C: "#e03a43", P: "#ff7d6b",
    B: "#211c2b", D: "#38304a", M: "#574c70",
    Y: "#ffd926", y: "#fff7a8", H: "#c9b8a3", h: "#7d6e5e"
  };

  const wingLUp = [
    "MDDDDD..",
    "DDDBDDD.",
    "DBBBBDD.",
    ".DBBBDD.",
    "..BBBB.."
  ];
  const wingLDn = [
    "........",
    "MDDDDD..",
    "DDBBDDD.",
    "DBBBBDD.",
    ".BB.BB.."
  ];
  const wingRUp = [
    "..DDDDDM",
    ".DDDBDDD",
    ".DDBBBBD",
    ".DDBBBD.",
    "..BBBB.."
  ];
  const wingRDn = [
    "........",
    "..DDDDDM",
    ".DDDBBDD",
    ".DDBBBBD",
    "..BB.BB."
  ];
  const body = [
    "H......H",
    "hH.EE.Hh",
    "..CCEE..",
    "..CEyE..",
    "..CRRE..",
    ".PCCCCP.",
    "ECPEEPCE",
    "ECEREERE",
    "RE.CC.ER",
    "...EE...",
    "..EC.CE.",
    "..RE.ER.",
    "..BB.BB."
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
    const up = Math.sin(ph) > 0;
    const br = Math.sin(ph - 0.3) > 0.35 ? 1 : 0;

    paint(up ? wingLUp : wingLDn, 3, 7 + (up ? 0 : 1));
    paint(up ? wingRUp : wingRDn, 13, 7 + (up ? 0 : 1));
    // Connected curling demon tail on left
    dot(9, 15 + br, "R"); dot(8, 16, "E"); dot(7, 17, "R");
    dot(6, 17, "E"); dot(5, 16, "C"); dot(4, 15 + (up ? 0 : 1), "C");
    paint(body, 8, 5 + br);
    dot(11, 8 + br, "y"); dot(13, 8 + br, "Y");
    dot(8, 4 + br, "H"); dot(15, 4 + br, "H");
    return canvas;
  };
})();
return archdemon_8bit;
},
function(){
const elderdragon_8bit = (() => {
  // 古竜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#5e1426", E: "#8f2234", C: "#c43a45",
    G: "#c98820", Y: "#ffd354", y: "#fff4a8",
    S: "#dce6f2", s: "#9fb0c9"
  };

  const wingUp = [
    "GGEEE...",
    "GECCEE..",
    ".ECCEEE.",
    "..ERREEE",
    "...RRRE."
  ];
  const wingDn = [
    "........",
    "GGEEE...",
    "ECCEEEE.",
    ".ECREEE.",
    "..RRRE.."
  ];
  const dragon = [
    ".......yG..yG",
    "........GE.G.",
    "........CCCCE",
    "........CCYCE",
    "........CCCCS",
    "........ESss.",
    ".......ECCEE.",
    "......ECYGYE.",
    ".....EEEYGGE.",
    "....CCCCYGEE.",
    "....REECYGEE.",
    ".....REEEERR.",
    "......RR..RR.",
    "......GG..GG."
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
    const up = Math.sin(ph) > 0;
    const br = Math.sin(ph - 0.5) > 0.35 ? 1 : 0;
    const wag = Math.sin(ph) > 0.25 ? 0 : 1;

    // Connected curling tail with gold spade
    dot(11, 15, "R"); dot(10, 15, "E"); dot(9, 16, "E"); dot(8, 16, "R");
    dot(7, 16, "E"); dot(6, 17, "E"); dot(5, 17, "C");
    dot(4, 16 + wag, "E"); dot(3, 15 + wag, "C"); dot(3, 14 + wag, "Y");
    dot(2, 14 + wag, "G"); dot(2, 15 + wag, "Y");

    paint(up ? wingUp : wingDn, 7, 8 + (up ? 0 : 1));
    paint(dragon, 7, 4 + br);
    dot(18, 9 + br, "S"); dot(19, 10 + br, "s");
    dot(16, 10 + br, "S");
    dot(17, 7 + br, "y");
    return canvas;
  };
})();
return elderdragon_8bit;
},
function(){
const fallenangel_8bit = (() => {
  // 堕天使　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#140e1f", B: "#1d192b", D: "#332c47", M: "#544a73", A: "#8478a8",
    S: "#bcc6de", s: "#7e8ba8", F: "#f0e2ee", f: "#c2aec2",
    H: "#e6f5ff", h: "#9ec5e6", V: "#8868db"
  };

  const wingLUp = [
    "MDDDB...",
    "DDDBBB..",
    ".DBBBBB.",
    ".MBBBB..",
    "..BBB..."
  ];
  const wingLDn = [
    "........",
    "MDDDB...",
    ".DDDBB..",
    ".DBBBBB.",
    "..MBBB.."
  ];
  const wingRUp = [
    "...BDDDM",
    "..BBBDDD",
    ".BBBBBD.",
    "..BBBBM.",
    "...BBB.."
  ];
  const wingRDn = [
    "........",
    "...BDDDM",
    "..BBDDD.",
    ".BBBBBD.",
    "..BBBBM."
  ];
  const body = [
    "..DDDDD..",
    ".DDMMDDD.",
    ".DDFFFFD.",
    ".DFVFVFf.",
    "..FFFFf..",
    "..DBBBD..",
    ".DBVMBBD.",
    ".DBBBBBD.",
    ".DDBBBDD.",
    ".MDDDDDM.",
    ".BB...BB."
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
    const bob = Math.round(Math.sin(ph));
    const up = Math.sin(ph) > 0;
    const tilt = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const glow = Math.sin(ph * 2) > 0;
    const by = 7 + bob;

    paint(up ? wingLUp : wingLDn, 3, by + 3);
    paint(up ? wingRUp : wingRDn, 13, by + 3);
    paint(body, 7, by);
    dot(8, by - 3 + tilt, glow ? "H" : "h");
    dot(9, by - 4 + tilt, "h"); dot(10, by - 4 + tilt, glow ? "H" : "h");
    dot(12, by - 4 - tilt, glow ? "H" : "h"); dot(13, by - 4 - tilt, "h");
    dot(14, by - 3 - tilt, glow ? "H" : "h");
    dot(9, by - 2 + tilt, "h"); dot(13, by - 2 - tilt, "h");
    return canvas;
  };
})();
return fallenangel_8bit;
},
function(){
const voidboss_8bit = (() => {
  // 虚空の覇者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#1c1230", D: "#321e52", M: "#59348f", U: "#915ce6",
    A: "#e8eef9", a: "#9fb0d4", C: "#4be8ff", P: "#ff80e5",
    G: "#d9981e", Y: "#ffdc5e", y: "#fff5b0"
  };

  const boss = [
    "..M..U..M..",
    "..DAAAAAD..",
    ".AAaPaaAAA.",
    ".AAaCaaAAA.",
    "..aAAAAAa..",
    "..GYYYYYG..",
    ".MDBBMBBDM.",
    ".UMBBBBBMU.",
    "..MBBBBBM..",
    "..DDBBBDD..",
    "...DBBBD...",
    "....DBD...."
  ];
  const ring = [
    ".YY.",
    "Y..G",
    "G..Y",
    ".GG."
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
    const bob = Math.round(Math.sin(ph));
    const by = 5 + bob;

    // 4 orbiting golden rings behind shoulders
    const anchors = [[2, 4], [17, 4], [2, 13], [17, 13]];
    for (let k = 0; k < 4; k++) {
      const a = ph + k * Math.PI / 2;
      const rx = anchors[k][0] + Math.round(Math.cos(a));
      const ry = Math.max(1, Math.min(18, anchors[k][1] + Math.round(Math.sin(a)) + bob));
      paint(ring, rx, ry);
    }
    paint(boss, 6, by);
    // Swirling nebula eye glint
    dot(11, by + 2, t % 24 < 12 ? "P" : "C");
    dot(11, by + 3, t % 24 < 12 ? "C" : "y");
    dot(12, by + 3, "A");
    // Tiny void sparks
    if (t % 16 < 8) dot(6, by + 8, "C");
    if ((t + 8) % 16 < 8) dot(16, by + 8, "P");
    return canvas;
  };
})();
return voidboss_8bit;
},
function(){
const paladin_8bit = (() => {
  // 聖騎士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", A: "#e8eff9", B: "#b8c8df", C: "#7e93b5",
    G: "#d9981e", Y: "#ffd354", U: "#2868d4", u: "#5ea0ff",
    H: "#e6b85c", h: "#b8822e", L: "#ffea9e", F: "#ffdab3", f: "#e6a57e"
  };

  const capeA = [
    "..WWAA",
    ".WWYAA",
    "WWYYYA",
    "WWWYAA",
    "BBBYBB",
    "CCGGGG"
  ];
  const capeB = [
    "...WAA",
    "..WYAA",
    ".WWYYY",
    "WWWYAA",
    "BBBYBB",
    "CCGGGG"
  ];
  const body = [
    "..LLHHHH..",
    ".LLHHHHHh.",
    ".HFFFFFFh.",
    ".HFFKFFKF.",
    ".HFFKFFKF.",
    "..FFFFFFf.",
    ".YYYAAYYY.",
    ".BBWWYWWB.",
    ".BWWWWWBB.",
    ".BAWYWABB.",
    ".CCUUUUCC.",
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
    const blink = t >= 20 && t <= 22;

    // Connected blue hair ribbon fluttering left
    dot(7, 4 + br, "u"); dot(6, 5 + br, "u"); dot(5, 5 + br + (wave ? 0 : 1), "U");
    dot(4, 6 + br, "u");
    paint(wave ? capeA : capeB, 2, 9);
    paint(body, 7, 2 + br);
    if (blink) {
      dot(11, 5 + br, "F"); dot(11, 6 + br, "f");
      dot(14, 5 + br, "F"); dot(14, 6 + br, "f");
    }
    // Keep feet grounded firmly at y=16
    dot(9, 16, "C"); dot(10, 16, "C"); dot(11, 16, "C");
    dot(13, 16, "C"); dot(14, 16, "C"); dot(15, 16, "C");
    return canvas;
  };
})();
return paladin_8bit;
},
function(){
const assassin_8bit = (() => {
  // 暗殺者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#1f1b2b", D: "#332d45", M: "#534b6e", A: "#7f76a1",
    R: "#991a2e", E: "#d92b3f", C: "#ff6978", F: "#f2ccb0", K: "#120d1a"
  };

  const scarfA = [
    ".CCCCEE",
    "CEEEERR",
    "RRR...."
  ];
  const scarfB = [
    "..CCEEE",
    "CCEERRR",
    ".RR...."
  ];
  const body = [
    "..MMMDDD..",
    ".MDDDDDDD.",
    ".DDBBBBBD.",
    ".DBKFFKFD.",
    ".DBBBBBBD.",
    "..CEEEEE..",
    ".MMBBBBMM.",
    ".MBDDDDDM.",
    ".BBEERRBB.",
    ".BBDDDBBB.",
    ".BB...BBB.",
    ".DD...DDD.",
    "BBB...BBB."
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
    const dip = (0.5 - 0.5 * Math.cos(ph * 2)) > 0.55 ? 1 : 0;
    const sway = Math.sin(ph) > 0;
    const blink = t >= 30 && t <= 32;

    paint(sway ? scarfA : scarfB, 2, 8 + dip);
    paint(body, 7, 3 + dip);
    if (blink) {
      dot(10, 6 + dip, "D"); dot(13, 6 + dip, "D");
    }
    // Grounded low ninja stance at y=16
    dot(7, 16, "B"); dot(8, 16, "B"); dot(9, 16, "D");
    dot(13, 16, "B"); dot(14, 16, "B"); dot(15, 16, "D");
    return canvas;
  };
})();
return assassin_8bit;
},
function(){
const summoner_8bit = (() => {
  // 召喚士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", A: "#e8f0fc", B: "#b8cceb", C: "#7a98c9",
    U: "#285eb8", u: "#5a9bff", G: "#d9981e", Y: "#ffd354",
    H: "#4a304d", h: "#754e7a", F: "#ffdab3", f: "#e6a57e", L: "#d9fbff"
  };

  const body = [
    "..hHHHHHh..",
    ".hYYYYYYHh.",
    "HH.FFFFFhH.",
    "HH.FKFFKF..",
    "HH.FKFFKF..",
    "H..FFFFFFf.",
    ".BWWUUUWWB.",
    ".BWWuUuWWB.",
    ".BWWUUUWWB.",
    ".CBBWWWBBC.",
    ".CBBuUuBBC.",
    ".CBBWWWBBC.",
    ".YYYYYYYYY.",
    "..CCC.CCC.."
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
    const bob = Math.sin(ph) > 0.35 ? -1 : Math.sin(ph) < -0.35 ? 1 : 0;
    const sway = Math.sin(ph) > 0.25 ? 1 : 0;
    const blink = t >= 22 && t <= 24;

    paint(body, 3, 2);
    // Swaying hem corner connected
    dot(3, 14, "B"); dot(2 + (sway ? 0 : 1), 15, "C");
    // Outstretched casting arm
    dot(12, 9, "A"); dot(13, 9, "B"); dot(14, 9, "F");
    if (blink) {
      dot(7, 5, "F"); dot(7, 6, "f");
      dot(10, 5, "F"); dot(10, 6, "f");
    }
    // Floating luminous orb in front of outstretched hand
    const ox = 16, oy = 7 + bob;
    dot(ox, oy, "W");
    dot(ox - 1, oy, "u"); dot(ox + 1, oy, "u");
    dot(ox, oy - 1, "L"); dot(ox, oy + 1, "u");
    if (t % 12 < 6) {
      dot(ox + 1, oy - 1, "L");
      dot(ox - 1, oy + 1, "L");
    }
    return canvas;
  };
})();
return summoner_8bit;
},
function(){
const necromancer_8bit = (() => {
  // ネクロマンサー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#221833", D: "#3a2857", M: "#62428f", U: "#9d68e0",
    A: "#e8e4da", a: "#b0aa9c", F: "#c9d4eb", f: "#8d9ec2",
    C: "#42f59e", c: "#b8ffda"
  };

  const body = [
    "...MMMMM...",
    "..MDDDDDM..",
    ".MDBBBBBDM.",
    ".MBFCFFCFM.",
    ".MBFCFFCFM.",
    ".MBFFFFFFf.",
    "..AAaAaAA..",
    ".MDDAAAADM.",
    ".MDDBBBDDM.",
    ".MDBBBBBDD.",
    ".MBBBBBBBM.",
    "MDBBBBBBBDM",
    "MDDMBBMMDDM",
    "MB.B..B..BM"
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
    const raise = Math.sin(ph) > 0 ? 1 : 0;
    const glow = Math.sin(ph * 2) > 0;
    const sway = Math.sin(ph) > 0.3 ? 1 : 0;

    paint(body, 4, 2);
    // Swaying cloak hem corner
    dot(3 + sway, 14, "D");
    dot(15 - sway, 14, "B");
    // Glowing mint-green eyes inside hood
    dot(7, 5, glow ? "c" : "C"); dot(7, 6, "C");
    dot(10, 5, glow ? "c" : "C"); dot(10, 6, "C");
    // Raised casting hand & floating spirit spark
    const hy = 9 - raise;
    dot(14, 10, "D"); dot(15, hy, "D"); dot(16, hy, "f");
    dot(16, hy - 2, glow ? "c" : "C");
    if (t % 16 < 8) dot(17, hy - 3, "C");
    return canvas;
  };
})();
return necromancer_8bit;
},
function(){
const dancer_8bit = (() => {
  // 踊り子　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#99152d", E: "#e62c42", C: "#ff7078",
    G: "#d9981e", Y: "#ffd354", T: "#20b2aa", q: "#75f0e6",
    H: "#2b1b36", h: "#523469", F: "#f7c59f", f: "#cf8e63"
  };

  const scarfA = [
    ".qqTTT",
    "qqTTTT",
    "TTTT..",
    "qqT...",
    ".T...."
  ];
  const scarfB = [
    "..qqTT",
    ".qqTTT",
    "qqTTT.",
    "TTT...",
    "qq...."
  ];
  const body = [
    "..hHHHHHh..",
    ".hYYYYYYYh.",
    "HH.FFFFFhH.",
    "HH.FKFFKF..",
    "HH.FKFFKF..",
    "H..FFFFFFf.",
    "...CEEGEC..",
    "...FFFFFF..",
    "..GYYYYYYG.",
    "..CEEEEEEC.",
    "..CEEYYEEC.",
    "..REEEEERR.",
    "...FF..FF..",
    "...GG..GG.."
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
    const sway = Math.sin(ph) > 0.35 ? 1 : 0;
    const lift = Math.sin(ph) > 0 ? 1 : 0;
    const blink = t >= 18 && t <= 20;

    paint(sway ? scarfA : scarfB, 2, 10);
    paint(body, 5 + sway, 2);
    // Graceful raised arm on right
    dot(14 + sway, 9, "F"); dot(15 + sway, 8 - lift, "F");
    dot(16 + sway, 7 - lift, "F"); dot(16 + sway, 6 - lift, "Y");
    // Left arm poised on hip
    dot(7 + sway, 9, "F"); dot(6 + sway, 10, "F");
    if (blink) {
      dot(9 + sway, 5, "F"); dot(9 + sway, 6, "f");
      dot(12 + sway, 5, "F"); dot(12 + sway, 6, "f");
    }
    return canvas;
  };
})();
return dancer_8bit;
}
]);
