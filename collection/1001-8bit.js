window.pixelBatch("1001-8bit",[
function(){
const baby_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#6bcfff", t: "#ffd19b", c: "#369be4", W: "#fffefd",
    H: "#913f2c", F: "#ffebc1", P: "#ff8473", K: "#291927"
  };
  const backArm = [
    "dddtt.",
    "ddtttt",
    ".cctt."
  ];
  const seat = [
    "..dddddd........",
    ".dddWWWWd.......",
    "cdddWWWWddd.....",
    "cddddWWdddd..tt.",
    "cdddddddddcttttt",
    ".cccccddttcc.ttt",
    "..ccccctttt.....",
    ".......ttt......"
  ];
  const head = [
    ".......HHH....",
    ".....tHHHHt...",
    "...tttHFFFFtt.",
    "..tttFFFFFFFtt",
    ".ttFFFFFFFFFFF",
    ".ttFFFFFFFFFFF",
    "tttFFFFFFFFFFF",
    "ttttFPPFFFFFPP",
    ".ttttFFFFPPFFF",
    "...tttFFFFFFt.",
    ".....tttttt..."
  ];
  const hand = [
    "ddd...",
    "dddd..",
    ".ccttt",
    "..tttt",
    "...tt."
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
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 12);
    paint(backArm, 11, 10 - Math.round(.92 * wave));
    paint(seat, 1, 9);
    paint(head, 1, 0);
    const blink = t === 10 || t === 11 || t === 35 || t === 36;
    if (blink) paint(["KK..KK"], 7, 6);
    else paint(["K...K", "K...K"], 8, 5);
    paint(hand, 2, 10 + Math.round(.95 * wave));
    return canvas;
  };
})();
return baby_8bit;
},
function(){
const man_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#3886dc", H: "#733828", W: "#fffefb", C: "#d9e8fa",
    t: "#ffd19b", D: "#302539", F: "#ffebc1", P: "#ff8473"
  };
  const jeans = [
    ".ccccccc.",
    ".ccccccc.",
    ".ccc.ccc.",
    ".ccc.ccc.",
    ".HHH.HHH.",
    ".HHHH.HHH"
  ];
  const tee = [
    "..WWttWW..",
    ".WWWWWWWW.",
    "WWWWWWWWWW",
    "WWCWWWWWCC",
    "..WWWWWWtt",
    "..WWWWWWtt"
  ];
  const arm = [
    ".WW",
    "WWW",
    "CCC",
    ".tt",
    ".tt"
  ];
  const head = [
    ".....DD.D..",
    "..DDDDDDDD.",
    ".DDDDDDDDDD",
    "DDDDDtFFFF.",
    ".DDDtFFFFFt",
    ".DtttFFFFFt",
    "..DtPPFFFPF",
    "...ttFFFFF."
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
    const t = frame % 60;
    const phase = t * Math.PI / 15;
    const breath = Math.round(.57 * Math.sin(phase));
    paint(jeans, 3, 11);
    paint(tee, 3, 7 + breath);
    paint(arm, 3, 8 + Math.round(.57 * Math.sin(phase - .6)));
    paint(head, 3, 1 + breath);
    const blink = t === 16 || t === 17 || t === 49 || t === 50;
    if (blink) paint(["DD.DD"], 9, 6 + breath);
    else paint(["D..D", "D..D"], 9, 5 + breath);
    return canvas;
  };
})();
return man_8bit;
},
function(){
const woman_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#712f21", J: "#9e4324", t: "#ffd19b", X: "#21c7aa",
    W: "#fffefd", Z: "#06877a", F: "#ffebc1", p: "#ff9983",
    K: "#291927"
  };
  const hairBack = [
    "..HHHHHH...",
    ".JHHHHHHH..",
    "JJHHHHHHHH.",
    "JHHHHHHHHH.",
    "JHHHHHHHHH.",
    "JHHHHHHHHH.",
    "JHHHHHHHHH.",
    "HHH.HHHHHHH",
    "HH...HHHH.H",
    "HH.......H."
  ];
  const legs = [
    "tt..tt..",
    "tt..tt..",
    "tt..tt..",
    "HHH.HHH.",
    "HHHH.HHH"
  ];
  const dress = [
    "...XXWWX...",
    "..XXXWWXX..",
    "..XXXXXXX..",
    "..ZXXXXXX..",
    ".ZXXXXXXXX.",
    "ZXXXXZXXXXX",
    "ZZZZZZZZZZZ"
  ];
  const arms = [
    "XX.......XX",
    "XX.......XX",
    "Xt.......tt",
    "tt.......tt",
    "tt........."
  ];
  const head = [
    "....JJJJ...",
    "..JJJJJJJJ.",
    ".JJJJJJJJJJ",
    ".JJJJJJFFFJ",
    "JJJJJFFFFFt",
    "JJJtFFFFFFF",
    ".JJtFpFFFpp",
    "..JJtFFFFF.",
    ".....tttt.."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const wind = .82 * Math.sin(phase) + .24 * Math.sin(phase * 2);
    bend(hairBack, 2, 2, j => Math.max(0, j - 2) * .18 * wind);
    paint(legs, 5, 12);
    bend(dress, 3, 7, j => Math.max(0, j - 3) * .34 * Math.sin(phase - .85));
    paint(arms, 3, 8);
    paint(head, 3, 0);
    if (t === 19 || t === 20 || t === 53 || t === 54) paint(["HH.HH"], 9, 5);
    else paint(["K..K", "K..K"], 9, 4);
    return canvas;
  };
})();
return woman_8bit;
},
function(){
const grandpa_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#f7b934", C: "#d4e2f0", t: "#ffd19b", S: "#7a7c90",
    H: "#733828", F: "#ffebc1", W: "#fffefd", P: "#ff8473",
    I: "#e5895a", K: "#291927"
  };
  const body = [
    "..GGGGCCGG...",
    ".CCCGGGCGGG..",
    ".CCCGGGGGGGCC",
    "CCCGGGGGGGGCC",
    ".CCGGGGGGGGtt",
    ".ttGGGGGGGGtt",
    ".ttSSSSSSSS..",
    "...SSS..SSS..",
    "..SSS...SSS..",
    "..HHHH..HHHH.",
    "..HHHH..HHHH."
  ];
  const head = [
    ".....ttttt...",
    "..CCCtFFFFtt.",
    ".CWWCtFFFFFFt",
    "CWWCCFFFFFFFt",
    "CWCCtFWWFFWWt",
    "CCCttFFFFFFFF",
    ".CtPPFFtttttF",
    ".CCtttttIItFt",
    "...CtttHHHHt.",
    ".....tttttt.."
  ];
  const moustache = [
    ".WWttWW",
    "WWWWWWW"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const nod = pulse(t, 5, 13, 16, 25) + .6 * pulse(t, 24, 30, 31, 39);
    const x = Math.round(.78 * nod), y = Math.round(1.28 * nod);
    paint(body, 1, 6);
    paint(head, 2 + x, y);
    paint(["KK..KK"], 8 + x, 5 + y);
    paint(moustache, 8 + x, 7 + y + Math.round(.58 * Math.sin(t * Math.PI / 10)));
    return canvas;
  };
})();
return grandpa_8bit;
},
function(){
const grandma_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#534e70", a: "#272945", H: "#733828", h: "#b568c5",
    i: "#e7ace7", W: "#fffefd", t: "#ffd19b", C: "#e3e6fa",
    F: "#ffebc1", P: "#ff8473", K: "#291927"
  };
  const skirt = [
    "...BBBBBB...",
    "..BBBBBBBB..",
    "..BBaBBBaB..",
    ".BBBaBBBaBB.",
    ".BBBaBBBaBB.",
    ".aaaaaaaaaa.",
    "..HHH...HHH.",
    "..HHHH..HHHH"
  ];
  const coat = [
    "..hhiWWih..",
    ".hhhhWihhh.",
    "hihhhhihhhh",
    "hhhhhiihhhh",
    "hhhhhhiihhh",
    "hhhhhhihhhh",
    "hhhhhhihhhh"
  ];
  const far = [
    "..ihh",
    ".ttih",
    "ttt.."
  ];
  const near = [
    "hhi..",
    "hhiit",
    ".httF"
  ];
  const head = [
    ".CCC...CCCC...",
    "CWWCCCCCWWCC..",
    "CWCCCCWWWWWCC.",
    ".CCCCWWWWCCCCC",
    "...CCCCCCFFFCC",
    "...CCCtFFFFFFF",
    "...CttFFFFFFFt",
    "....ttPPFFFFP.",
    ".....ttFFKFF..",
    ".......tttt..."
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
    const t = frame % 54;
    const greet = pulse(t, 3, 12, 28, 39);
    const bow = pulse(t, 9, 17, 22, 33);
    const join = Math.round(1.12 * greet);
    const x = Math.round(1.2 * bow), y = Math.round(.94 * bow);
    paint(skirt, 2, 9);
    bend(coat, 3, 7, j => bow * (6 - j) / 5);
    paint(far, 9 + x - join, 10 + y - join);
    paint(near, 3 + x + join, 10 + y - join);
    paint(head, 1 + x, y);
    if (greet > .68) paint(["KK.KK"], 9 + x, 6 + y);
    else paint(["K..K", "K..K"], 9 + x, 5 + y);
    return canvas;
  };
})();
return grandma_8bit;
},
function(){
const student_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    t: "#ffd19b", W: "#fffefd", H: "#733828", b: "#355299",
    R: "#f43c49", D: "#292139", F: "#ffebc1", p: "#ff9189"
  };
  const legs = [
    "tt..tt",
    "tt..tt",
    "WW..WW"
  ];
  const feet = [
    "HHH.HHH.",
    "HHHH.HHH"
  ];
  const uniform = [
    "..WWWWWWW..",
    ".WWWWWWWWW.",
    ".WWWWWWWWWW",
    ".bWWWWWWWbb",
    ".ttWWWWWWtt",
    ".tDbDDbDDDt",
    ".DDbDDbDDDD"
  ];
  const collar = [
    "bWWWWb",
    ".bbWbb",
    "..RR..",
    "..R..."
  ];
  const bob = [
    "....DDDDD...",
    "..DDDDDDDDD.",
    ".DDDDDDDDDDD",
    ".DDDDDDFDDDD",
    "DDDDFtFFFFFD",
    "DDDtFFDFFDFD",
    "DDDtppDFFDFD",
    "DDDDtFFFRFtD",
    "DDD..ttttt.D"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tiptoe = pulse(t, 3, 10, 16, 24) + .45 * pulse(t, 24, 28, 29, 34);
    const y = -Math.round(1.2 * tiptoe);
    paint(legs, 5, 12 + y);
    dot(5, 14, "W", 2);
    dot(9, 14, "W", 2);
    paint(feet, 5, 15);
    paint(uniform, 2, 7 + y);
    paint(collar, 6, 9 + y - Math.round(.75 * pulse(t, 19, 23, 24, 28)));
    paint(bob, 2, 1 + y);
    return canvas;
  };
})();
return student_8bit;
},
function(){
const officeworker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#3c4364", a: "#212743", D: "#2c263c", W: "#fffefd",
    t: "#ffd19b", c: "#268bef", F: "#ffebc1", P: "#ff8473"
  };
  const pants = [
    ".BBBBBBB.",
    ".aaaBaaa.",
    ".BBa.BBa.",
    ".BBa.BBa.",
    ".DDD.DDD.",
    ".DDDD.DDD"
  ];
  const jacket = [
    "..BBWWWBB.",
    ".BBBWWWBBB",
    "BBaBBWBBBa",
    "BBaBBBBBBa",
    "WWaBBBBBWW",
    "ttBBBBBBtt"
  ];
  const tie = [
    "cc",
    ".c",
    ".c",
    ".c"
  ];
  const head = [
    "...DDDDDDD.",
    ".DDDDBBDDDD",
    ".DDBDDDDDD.",
    "DDDDDFFFFFt",
    ".DDDtFFFFFt",
    ".DtttFFFFFt",
    "..DtPPFFFPt",
    "....tFFFFF.",
    "......ttt.."
  ];
  const bowed = [
    "..DDDDD.....",
    ".DDDBBBDDD..",
    "DDDDDDDDDDD.",
    "DDDDtFFFDDD.",
    "DDDtFFtFFFF.",
    ".DttFFDDFFFt",
    "..DtPPFFFtDD",
    "...ttFFFFFFt",
    ".....tttttt."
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
    const t = frame % 60;
    const bow = pulse(t, 5, 17, 27, 42);
    const x = Math.round(2 * bow), y = Math.round(bow);
    paint(pants, 2, 11);
    bend(jacket, 2, 7, j => (6 - j) * .31 * bow);
    const swing = pulse(t, 9, 20, 30, 45);
    bend(tie, 7, 8 + y, j => 1.32 * bow + j * .4 * swing);
    if (bow > .5) paint(bowed, 2 + x, y);
    else {
      paint(head, 2 + x, y);
      paint(["D..D", "D..D"], 8 + x, 5 + y);
    }
    return canvas;
  };
})();
return officeworker_8bit;
},
function(){
const doctor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#088394", C: "#deecff", W: "#fffefd", t: "#ffd19b",
    D: "#453049", X: "#1cc7bf", H: "#562732", F: "#ffebc1",
    P: "#ff8473"
  };
  const legs = [
    "ZZZZZZZ.",
    "ZZZ.ZZZ.",
    "ZZZ.ZZZ.",
    "CCC.CCC.",
    "WWW.WWWW"
  ];
  const arm = [
    "WW..",
    "WWC.",
    ".WC.",
    "..tt",
    "..tt"
  ];
  const elbow = [
    "WW....",
    "WWC.tt",
    ".WCCtt",
    "..WCC."
  ];
  const wave = [
    "....tt",
    "..WWtt",
    "WWWWC.",
    ".CCC.."
  ];
  const coat = [
    "...WWWWWW.",
    ".WWDWXXWDW",
    "WWWDWXXXDW",
    "WWCDWXXXDW",
    "WWCWDDZZWW",
    "ttWWWDZZWW",
    "ttWWWZZZWW",
    "..WWW...WW"
  ];
  const head = [
    "...HHHHH...",
    ".HHHHHHHHH.",
    "HHHHHHHHHHH",
    "HHHHHtFFHHH",
    ".HHtFFFFFFt",
    ".HttFFFFFFF",
    "..HtPPFFFFP",
    "...ttFFFHF.",
    ".....tttt.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lift = pulse(t, 6, 16, 30, 42);
    paint(legs, 5, 12);
    if (lift > .7) paint(wave, 11, 7);
    else if (lift > .32) paint(elbow, 11, 8);
    else paint(arm, 11, 8);
    paint(coat, 2, 7);
    paint(head, 2, 0);
    const blink = t === 15 || t === 16 || t === 45 || t === 46;
    if (blink) paint(["HH.HH"], 8, 5);
    else paint(["H..H", "H..H"], 8, 4);
    return canvas;
  };
})();
return doctor_8bit;
},
function(){
const police_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#3273d1", b: "#1e4196", a: "#182550", G: "#ffbd25",
    t: "#ffd19b", D: "#262131", F: "#ffebc1", P: "#ff8473"
  };
  const body = [
    "..ccccccc..",
    ".bcccaaccc.",
    ".ccccacGcc.",
    ".ccccaccctt",
    ".DDDDGDDDtt",
    ".aaaaaaaa..",
    ".aaa..aaa..",
    ".DDD..DDD..",
    ".DDDD.DDDD."
  ];
  const face = [
    ".DDDDDDDD.",
    "DDDttFFFFF",
    "DDtFFFFFFF",
    "DttFFDFFDF",
    ".DtFFDFFDF",
    "..ttPFFFFP",
    "....ttttt."
  ];
  const cap = [
    "...bbbbbbb...",
    ".bbbcccGGbb..",
    "bbccccGGGGbb.",
    ".bbbbbbGGbbb.",
    "..DDDDDDDDDDD"
  ];
  const rest = [
    ".cc",
    "ccb",
    "ccb",
    "bGb",
    "tt.",
    "tt."
  ];
  const half = [
    "tt....",
    "tt.cc.",
    ".bbccc",
    "..bbcb"
  ];
  const up = [
    ".tt",
    ".tt",
    ".bG",
    "ccc",
    "ccb",
    ".bb"
  ];
  const salute = [
    "....tt",
    "..tttt",
    ".ttt..",
    ".Gb...",
    "ccb...",
    "ccbb..",
    ".bbb.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const step = Math.round(5 * pulse(t, 4, 12, 25, 35));
    paint(body, 3, 8);
    paint(face, 4, 3);
    paint(cap, 2, 0);
    if (step <= 1) paint(rest, 3 - step, 8);
    else if (step === 2) paint(half, 0, 8);
    else if (step === 3) paint(up, 1, 5);
    else paint(salute, 1 + step - 5, 4 + 5 - step);
    return canvas;
  };
})();
return police_8bit;
},
function(){
const builder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#31293b", O: "#ee5f16", T: "#ff9422", Y: "#ffe961",
    t: "#ffd19b", F: "#ffebc1", P: "#ff8473", G: "#ffbd20"
  };
  const feet = [
    "DDDD..DDDD.",
    "DDDDD.DDDDD"
  ];
  const pants = [
    ".OOOOOOOO",
    ".OOOOOOOO",
    ".OOO..TOO",
    ".OOO..TOO"
  ];
  const jacket = [
    "..OODDOOO..",
    ".TTOODOOOO.",
    "TOOTODOTOOT",
    "TOOTODOOOOT",
    "OOOYYYYYOOO",
    "tt.OOOOO.tt"
  ];
  const face = [
    "DDDDDDDDD.",
    "DDttFFFFFt",
    "DttFFDFFDF",
    "DttFFDFFDF",
    ".DtPPFFFFP",
    "...tttttt."
  ];
  const helmet = [
    "....GGGGG....",
    "..GGYGGYGGG..",
    ".GGYYGGGGGG..",
    ".GYYGGGGGGGG.",
    "GGGGGGGGGGGGG"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const squat = pulse(t, 3, 12, 16, 25);
    const x = Math.round(.7 * squat), y = Math.round(1.3 * squat);
    paint(pants, 3, 11 + y);
    paint(feet, 3, 15);
    paint(jacket, 3, 8 + y);
    paint(face, 4 + x, 4 + y);
    const lag = Math.round(1.1 * pulse(t, 6, 15, 17, 28) - .4 * pulse(t, 28, 31, 32, 36));
    paint(helmet, 2 + x, lag);
    return canvas;
  };
})();
return builder_8bit;
}
]);
