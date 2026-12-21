window.pixelBatch("2451-8bit",[
function(){
const succubus_8bit = (() => {
  // サキュバス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", P: "#f3bad8", p: "#cf82aa", H: "#241430", h: "#63358a",
    M: "#743e96", U: "#a564d4", L: "#d7a4ff", D: "#2e1b3a", d: "#4a2961",
    R: "#c82d62", r: "#ff6699", G: "#ffbf2f", W: "#fffefd"
  };

  const wingUp = [
    "LU...",
    "MMU..",
    "MMMU.",
    ".DMMM",
    "..DDD"
  ];
  const wingMid = [
    ".UU..",
    "LMMM.",
    "DMMMM",
    ".DDDD"
  ];
  const wingDn = [
    ".....",
    "LMM..",
    "DMMUU",
    "DDMDD",
    ".DD.."
  ];
  const farWing = [
    "LM",
    "MM",
    "DM"
  ];
  const tailA = [
    "r.r...",
    "rrr...",
    ".r....",
    ".RR...",
    "..RRRR"
  ];
  const tailB = [
    ".r.r..",
    ".rrr..",
    "..r...",
    "..RR..",
    "..RRRR"
  ];
  const body = [
    "..h....h...",
    ".Lh.HHH.L..",
    ".hHHHHHHh..",
    "..hHPPPPh..",
    "..hHPPpPP..",
    "..hHPrPPr..",
    "...hPPPPP..",
    "...dDDDDd..",
    "..dDUMMGD..",
    "..dDDDDDD..",
    "..dDDUUDD..",
    "...PP..PP..",
    "...KK..KK.."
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
    const flap = Math.sin(ph * 2);
    const wag = Math.sin(ph) > 0.25 ? 1 : 0;
    const blink = (t >= 20 && t <= 22) || (t >= 44 && t <= 45);
    const by = 4 + bob;

    paint(farWing, 15, by + 6 + (flap > 0.35 ? -1 : flap < -0.35 ? 1 : 0));
    paint(flap > 0.35 ? wingUp : flap < -0.35 ? wingDn : wingMid, 4, by + 5);
    paint(wag ? tailB : tailA, 3, by + 9);
    paint(body, 6, by);

    if (blink) {
      dot(11, by + 4, "K"); dot(12, by + 4, "K");
      dot(14, by + 4, "K");
    } else {
      dot(11, by + 3, "K"); dot(11, by + 4, "L");
      dot(14, by + 3, "K"); dot(14, by + 4, "L");
    }
    if (t % 24 < 16) {
      const sy = by + 2 - ((t % 24) > 8 ? 1 : 0);
      dot(18, sy, "r");
      if (t % 12 < 6) dot(19, sy - 1, "W");
    }
    return canvas;
  };
})();
return succubus_8bit;
},
function(){
const mechdrone_8bit = (() => {
  // メカドローン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#dce6f4", B: "#b2c2d9", C: "#7c8fae", D: "#4d5c78",
    M: "#394256", R: "#e62e3d", r: "#ff6e75", d: "#8f1928",
    U: "#1f88f0", u: "#69d2ff", L: "#d6f8ff", G: "#ffbf2f"
  };

  const sphere = [
    "...AAAA...",
    "..AWWWAA..",
    ".AWWAABBA.",
    "AWWAABBMCC",
    "AAAABMdRRr",
    "BBBCCMdRRR",
    "BBCCCMMdRR",
    ".CBCCCCMMC",
    ".CCCCCCDDD",
    "..CCDDDDD.",
    "...MMMMM.."
  ];
  const fin = [
    "uU..",
    "BAA.",
    ".BBA",
    "..CC"
  ];
  const jetShort = [
    "uLLu",
    ".uu."
  ];
  const jetLong = [
    "uLLu",
    ".LL.",
    ".uu.",
    "..U."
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
    const bob = Math.sin(ph) > 0.35 ? 1 : Math.sin(ph) < -0.35 ? -1 : 0;
    const pulse = Math.sin(ph * 2);
    const thr = Math.sin(ph * 4) > 0 ? jetLong : jetShort;
    const by = 4 + bob;

    paint(thr, 9, by + 11);
    paint(sphere, 6, by);
    paint(fin, 4, by + 1);
    dot(10, by - 1, pulse > 0.3 ? "G" : "C");
    dot(14, by + 4, pulse > 0 ? "W" : "r");
    dot(13, by + 5, pulse > 0.4 ? "r" : "R");
    return canvas;
  };
})();
return mechdrone_8bit;
},
function(){
const autoturret_8bit = (() => {
  // 砲台タレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#c6d1e0", B: "#94a3b8", C: "#64748b", D: "#404b5e",
    M: "#2d3340", m: "#4c5568", R: "#d92638", r: "#ff6670",
    d: "#801320", G: "#f2b830", W: "#fffefd"
  };

  const baseLegs = [
    "...CBBC...",
    "...CDDC...",
    "..CC.C.C..",
    ".CC..D..C.",
    ".CD..D..CD",
    "DC...D...C",
    "DD..DD..DD"
  ];
  const head = [
    "..AAAA...",
    ".AABBBBA.",
    "AABBCCBB.",
    "ABBCCCCD.",
    "BCCCDDCD.",
    ".DCCCCD.."
  ];
  const barrels = [
    "mmmmmmm",
    "MMMMMMM",
    ".......",
    "mmmmmmm",
    "MMMMMMM"
  ];
  const barrelsTiltUp = [
    "...mmmm",
    "mmmMMMM",
    "MMM....",
    "...mmmm",
    "mmmMMMM"
  ];
  const barrelsTiltDn = [
    "mmm....",
    "MMMmmmm",
    "...MMMM",
    "mmm....",
    "MMMmmmm"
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
    const tilt = Math.sin(ph);
    const blinkOn = (t % 24) < 10;
    const bRows = tilt > 0.45 ? barrelsTiltUp : tilt < -0.45 ? barrelsTiltDn : barrels;
    const by = tilt > 0.45 ? 7 : tilt < -0.45 ? 9 : 8;

    paint(baseLegs, 4, 12);
    paint(bRows, 13, by);
    paint(head, 5, 6);
    // Joint bolt
    dot(8, 12, "G");
    dot(9, 12, "G");
    // Top red targeting sensor
    dot(8, 4, blinkOn ? "r" : "d");
    dot(9, 4, blinkOn ? "W" : "R");
    dot(8, 5, blinkOn ? "R" : "d");
    dot(9, 5, blinkOn ? "R" : "d");
    // Neck collar
    dot(7, 11, "D"); dot(8, 11, "C"); dot(9, 11, "B"); dot(10, 11, "D");
    return canvas;
  };
})();
return autoturret_8bit;
},
function(){
const cyberhound_8bit = (() => {
  // サイバー番犬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#262b38", D: "#3c4459", M: "#59637d", S: "#95a5bd",
    A: "#ccd8eb", C: "#00a8e8", c: "#48e5ff", L: "#d4fcff", R: "#ff4259"
  };

  const head = [
    ".S..S..",
    "DD..SS.",
    "DDDDDA.",
    "MDcCCCC",
    "MDDMBBB",
    ".MMMM.."
  ];
  const body = [
    ".BBSSSBBBB..",
    "BBDDMMSDDDA.",
    "BBDMMMMMMDB.",
    ".BBDDDDDDMB."
  ];
  const tailA = [
    "A..",
    ".S.",
    "..S"
  ];
  const tailB = [
    ".A.",
    ".S.",
    "..S"
  ];
  const legs = [
    ".SS......SS.",
    "BDD......DD.",
    "BBD......DB.",
    "BD.......BD.",
    "SS.......AS."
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
    const bob = Math.sin(ph) > 0.35 ? 1 : 0;
    const scanIdx = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 3);

    paint(legs, 5, 13);
    paint(bob ? tailB : tailA, 2, 7 + bob);
    paint(body, 4, 10 + bob);
    paint(head, 13, 5 + bob);
    // Collar accent
    dot(13, 10 + bob, "R");
    // Scanning cyan visor glint
    dot(15, 8 + bob, "C");
    dot(16, 8 + bob, "C");
    dot(17, 8 + bob, "C");
    dot(18, 8 + bob, "C");
    dot(19, 8 + bob, "C");
    dot(15 + scanIdx, 8 + bob, "c");
    dot(16 + scanIdx, 8 + bob, "L");
    return canvas;
  };
})();
return cyberhound_8bit;
},
function(){
const combatmech_8bit = (() => {
  // 戦闘メカ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#a8bdd6", B: "#7289a6", C: "#4c5f7a", D: "#303d52",
    M: "#262936", m: "#53596e", R: "#e0283c", r: "#ff6e78", Y: "#ffbf2f"
  };

  const head = [
    "..AAAA..",
    ".ABBBBA.",
    "BBRRRRDC",
    ".CDDDDC."
  ];
  const torso = [
    "..AAAAAA..",
    ".ABBBBBBA.",
    ".ABCCYCCA.",
    ".ABCDRCCB.",
    ".ACDDDDCA.",
    "..CDDDDC.."
  ];
  const nearArm = [
    "ABB.....",
    "BCmmmmmm",
    "CDMMMMMM",
    ".Dmmmmmm",
    "..MMMMMM"
  ];
  const farArm = [
    "mmm",
    "MMM",
    "mmm",
    "MMM"
  ];
  const legs = [
    ".BB..BB..",
    ".CC..CC..",
    ".DD..DD..",
    "BCC..BCC.",
    "CCC..CCC.",
    "DDD..DDD."
  ];
  const legsDip = [
    ".BB..BB..",
    ".CC..CC..",
    "BCC..BCC.",
    "CCC..CCC.",
    "DDD..DDD."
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
    const glow = Math.sin(ph * 2) > 0.25;

    paint(farArm, 14, 9 + dip);
    paint(dip ? legsDip : legs, 5, dip ? 14 : 13);
    paint(torso, 5, 7 + dip);
    paint(head, 7, 3 + dip);
    paint(nearArm, 3, 8 + dip);
    if (glow) {
      dot(10, 5 + dip, "r"); dot(11, 5 + dip, "r");
      dot(10, 9 + dip, "r"); dot(10, 11 + dip, "r");
      dot(16, 9 + dip, "r"); dot(16, 11 + dip, "r");
    } else {
      dot(10, 5 + dip, "R"); dot(11, 5 + dip, "R");
    }
    return canvas;
  };
})();
return combatmech_8bit;
},
function(){
const securitybot_8bit = (() => {
  // 警備ロボット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#e8eff9", B: "#b8c8df", C: "#8296b5",
    M: "#283040", m: "#465169", U: "#40d0ff", R: "#e62438",
    r: "#ff707a", d: "#941422"
  };

  const torso = [
    "...AAA...",
    "..AWWWA..",
    ".AWMMMMW.",
    ".AMMMMMM.",
    ".AMUMMUM.",
    ".BWMMMMB.",
    ".BWWWWWB.",
    ".AWWWBWA.",
    "..BBWBB..",
    "...CCC..."
  ];
  const armNear = [
    "ABB",
    "BC.",
    "C.."
  ];
  const armFar = [
    "BBC",
    ".CC"
  ];
  const wheelA = [
    ".MMM.",
    "MmCmM",
    "MCMCM",
    "MmCmM",
    ".MMM."
  ];
  const wheelB = [
    ".MMM.",
    "MCMCM",
    "MmMmM",
    "MCMCM",
    ".MMM."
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
    const beaconOn = Math.sin(ph * 4) > 0;
    const by = 5 - bounce;

    paint(t % 8 < 4 ? wheelA : wheelB, 8, 15);
    paint(armFar, 13, by + 6);
    paint(torso, 6, by);
    paint(armNear, 5, by + 6);
    dot(10, by - 2, beaconOn ? "r" : "d");
    dot(11, by - 2, beaconOn ? "W" : "R");
    dot(10, by - 1, beaconOn ? "R" : "d");
    dot(11, by - 1, beaconOn ? "R" : "d");
    dot(9, by - 1, "C"); dot(12, by - 1, "C");
    dot(10, by + 4, beaconOn ? "W" : "U");
    dot(13, by + 4, beaconOn ? "W" : "U");
    return canvas;
  };
})();
return securitybot_8bit;
},
function(){
const spacejelly_8bit = (() => {
  // 宇宙クラゲ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#2e1d6b", N: "#4f35a6", U: "#7b5ce6", L: "#b89eff",
    C: "#2ab8e6", c: "#74e8ff", P: "#ff96e6", W: "#fffefd"
  };

  const bellOpen = [
    "...LLLLLL...",
    "..LUUUUUUL..",
    ".LUcUUPUULL.",
    ".NUUWUUUUUN.",
    "NNUUUUUUUCNN",
    "VVNNNNNNNNVV",
    ".CCCCCCCCCC."
  ];
  const bellMid = [
    "...LLLLL...",
    "..LUUUUUL..",
    ".LUcUUPUUL.",
    ".NUUWUUUUN.",
    "NNUUUUUUCNN",
    "VVNNNNNNNVV",
    ".CCCCCCCCC."
  ];
  const bellTight = [
    "..LLLLL..",
    ".LUUUUUL.",
    "LUcUUPUUL",
    "NUUWUUUUN",
    "NUUUUUCNN",
    "VVNNNNNVV",
    ".CCCCCCC."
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
    const pulse = Math.sin(ph);
    const bob = Math.round(Math.sin(ph - 0.5));
    const by = 3 + bob;
    const bell = pulse > 0.35 ? bellOpen : pulse < -0.35 ? bellTight : bellMid;
    const bx = pulse > 0.35 ? 5 : pulse < -0.35 ? 6 : 5;

    // 5 undulating glowing tentacles with flowing beads
    const xs = [6, 8, 10, 12, 14];
    const lens = [7, 9, 10, 8, 6];
    for (let k = 0; k < 5; k++) {
      const len = lens[k];
      for (let j = 0; j < len; j++) {
        const sway = Math.round(Math.sin(ph + k * 0.9 - j * 0.6) * 0.7);
        const tx = Math.max(1, Math.min(20, xs[k] + sway));
        const ty = Math.min(20, by + 7 + j);
        const bead = (j + Math.floor(t / 4) + k) % 4 === 0;
        dot(tx, ty, bead ? (k % 2 === 0 ? "c" : "P") : (j > len - 3 ? "C" : k % 2 === 0 ? "U" : "L"));
      }
    }
    paint(bell, bx, by);
    // Twinkling stars on bell
    if (t % 16 < 8) dot(bx + 3, by + 2, "W");
    if ((t + 8) % 16 < 8) dot(bx + 6, by + 3, "c");
    return canvas;
  };
})();
return spacejelly_8bit;
},
function(){
const voidparasite_8bit = (() => {
  // 宇宙寄生体　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#2e1640", D: "#542775", M: "#843eb5", U: "#b86ee8",
    L: "#e5b8ff", R: "#e0244a", r: "#ff6e8a", C: "#80e5ff"
  };

  const flat = [
    "...LL..LL..LL...",
    "..UUUUUMMUMMUM..",
    ".UMMMDMMDMMDMMD.",
    "PPDDPPDDPPDDDRrD",
    ".PP..PP..PP..RR."
  ];
  const arch = [
    "....LL..LL......",
    "...UUUUUMMUM....",
    "..UMMMDMMDMMUM..",
    ".UMMMPPPDDMDMMD.",
    "PPDDPP..PPDDDRrD",
    ".PP........PP.R."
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
    const sq = Math.sin(ph) > 0.25;
    const wag = Math.round(Math.sin(ph * 2));
    const bx = sq ? 2 : 2;
    const by = sq ? 8 : 9;

    // 4 tiny dark legs (no ground)
    const lx = [4, 7, 10, 13];
    for (let k = 0; k < 4; k++) {
      const step = (k + (sq ? 1 : 0)) % 2;
      dot(lx[k], by + (sq ? 5 : 4) + step, "P");
      dot(lx[k] + 1, by + (sq ? 6 : 5), "D");
    }
    paint(sq ? arch : flat, bx, by);
    // Bright red compound eye glint
    dot(bx + 14, by + (sq ? 4 : 3), "r");
    // 4 thin waving feelers reaching right
    const fx = bx + 16;
    const fy = by + (sq ? 4 : 3);
    dot(fx, fy - 2, "r"); dot(fx + 1, fy - 3 + wag, "L");
    dot(fx, fy - 1, "R"); dot(fx + 1, fy - 1 + wag, "r");
    dot(fx, fy + 1, "R"); dot(fx + 1, fy + 1 - wag, "r");
    dot(fx, fy + 2, "r"); dot(fx + 1, fy + 3 - wag, "C");
    return canvas;
  };
})();
return voidparasite_8bit;
},
function(){
const plasmawisp_8bit = (() => {
  // プラズマ球体　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", L: "#d9f9ff", C: "#6ce2ff", B: "#1fa2ff",
    D: "#1859c9", V: "#8088ff"
  };

  const coreA = [
    "..CCCC..",
    ".CLLLLL.",
    "CLWWWWLC",
    "CLWWWWLC",
    "CLWWWWLC",
    "CLWWWWLC",
    ".CLLLLL.",
    "..BBBB.."
  ];
  const coreB = [
    "..BBBB..",
    ".CLLLLL.",
    "CLLWWLLC",
    "CLWWWWLC",
    "CLWWWWLC",
    "CLLWWLLC",
    ".BCCCCB.",
    "..DDDD.."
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

  function drawRing(tilt, rot, frontOnly, cMain, cHi, stepWob) {
    const cx = 10.5, cy = 10.5;
    const a = 8.0, b = 3.2;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    for (let i = 0; i < 36; i++) {
      const ang = i * Math.PI * 2 / 36 + rot;
      const z = Math.sin(ang);
      if (frontOnly ? z < 0 : z >= 0) continue;
      const lx = Math.cos(ang) * a;
      const ly = z * b + ((i + stepWob) % 5 === 0 ? 0.6 : -0.3);
      const px = Math.round(cx + lx * cosT - ly * sinT);
      const py = Math.round(cy + lx * sinT + ly * cosT);
      if (px >= 1 && px <= 20 && py >= 1 && py <= 20) {
        dot(px, py, (i + stepWob) % 4 === 0 ? cHi : cMain);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 48) + 48) % 48;
    const ph = t * Math.PI * 2 / 48;
    const stepWob = Math.floor(t / 4);
    const pulse = Math.sin(ph * 2) > 0;

    drawRing(0.65, ph, false, "D", "B", stepWob);
    drawRing(-0.65, -ph, false, "V", "C", stepWob);
    paint(pulse ? coreA : coreB, 7, 7);
    drawRing(0.65, ph, true, "B", "L", stepWob);
    drawRing(-0.65, -ph, true, "C", "W", stepWob);
    return canvas;
  };
})();
return plasmawisp_8bit;
},
function(){
const mutantblob_8bit = (() => {
  // 変異アメーバ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#1d7a2f", M: "#39ba39", B: "#80f542", L: "#d7ff82",
    Y: "#ffd926", y: "#fff699", O: "#d98a18", K: "#1a2e1a"
  };

  // Clean blob strings
  const bodyA = [
    ".....LLLL.........",
    "....LBBBBL...LL...",
    "..LLBBBBBBBLBBBL..",
    ".BBBBBBBBBBBBBBBL.",
    ".BBBBBMMMMMBBBBBB.",
    "BBBBBMMMMMMMBBBBBB",
    "BMMMMMMMMMMMMMMMMB",
    "BMMMMMMDDDMMMMMMMD",
    ".MMMMDDDDDDDDMMMDD",
    "..DDDDDDDDDDDDDDD.",
    "...DDDDDDDDDDDD..."
  ];
  const bodyB = [
    "....LLL.....LL....",
    "..LLBBBL..LLBBBL..",
    ".BBBBBBBBBBBBBBBL.",
    "BBBBBBMMMMBBBBBBBB",
    "BBBBMMMMMMMMMBBBBB",
    "BMMMMMMMMMMMMMMMBB",
    "MMMMMMMMDDDDMMMMMD",
    ".MMMMDDDDDDDDMMMDD",
    ".MDDDDDDDDDDDDDD..",
    "..DDDDDDDDDDDDD..."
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
    const wave = Math.sin(ph) > 0;
    const by = wave ? 8 : 9;
    paint(wave ? bodyA : bodyB, 2, by);

    // Bubble popping at top
    const bt = Math.round(Math.sin(ph * 2));
    dot(7, by - 1 + (bt > 0 ? 0 : 1), "L");
    dot(15, by + (bt < 0 ? 0 : 1), "B");

    // 3 independent blinking yellow eyeballs
    const b1 = t >= 6 && t <= 9;
    const b2 = t >= 22 && t <= 25;
    const b3 = t >= 36 && t <= 39;
    // Eye 1 (large front-center)
    if (b1) {
      dot(11, by + 6, "D"); dot(12, by + 6, "D"); dot(13, by + 6, "D");
    } else {
      dot(11, by + 5, "y"); dot(12, by + 5, "Y"); dot(13, by + 5, "O");
      dot(11, by + 6, "Y"); dot(12, by + 6, "K"); dot(13, by + 6, "Y");
      dot(11, by + 7, "O"); dot(12, by + 7, "Y"); dot(13, by + 7, "O");
    }
    // Eye 2 (upper-left)
    if (b2) {
      dot(6, by + 4, "D"); dot(7, by + 4, "D");
    } else {
      dot(6, by + 3, "y"); dot(7, by + 3, "Y");
      dot(6, by + 4, "K"); dot(7, by + 4, "O");
    }
    // Eye 3 (upper-right)
    if (b3) {
      dot(15, by + 4, "D"); dot(16, by + 4, "D");
    } else {
      dot(15, by + 3, "y"); dot(16, by + 3, "Y");
      dot(15, by + 4, "O"); dot(16, by + 4, "K");
    }
    return canvas;
  };
})();
return mutantblob_8bit;
}
]);
