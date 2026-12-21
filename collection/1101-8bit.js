window.pixelBatch("1101-8bit",[
function(){
const goat_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", A: "#bbbdd7", D: "#453043", H: "#77422d",
    O: "#d58a4e", T: "#f5b671", p: "#ffbfa5", F: "#fff3cc",
    K: "#291a2b"
  };
  const flock = [
    "W........WW..",
    "WWWWWWWWWWW..",
    ".WWWWWWWWWWW.",
    ".WWWWWWWWWWW.",
    ".WWWWWWWWWWA.",
    ".WWAAAAAWWAA.",
    ".WW.AA..W.AA.",
    ".W..AA..W.A..",
    ".DD.DD..DD.DD"
  ];
  const beard = [
    "AWW",
    ".WA",
    ".W."
  ];
  const head = [
    "..HHH..H....",
    ".H..OT.OT...",
    ".....HTTH...",
    "......WWWW..",
    "WWWW.WWWWWW.",
    ".AppWWWWWWWW",
    "..AAWWWWWWFF",
    ".....WWWWFFH",
    "......WWFFF."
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
    const t = frame % 52;
    const nod = pulse(t, 6, 16, 20, 33);
    const y = -Math.round(nod);
    paint(flock, 0, 7);
    bend(beard, 12, 10 + y, j => j * .58 * Math.sin(t * Math.PI / 13));
    paint(head, 5, 1 + y);
    if (nod > .78 || t === 43) dot(12, 7 + y, "D", 2);
    else dot(13, 6 + y, "K", 1, 2);
    return canvas;
  };
})();
return goat_plain_8bit;
},
function(){
const donkey_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302636", S: "#837987", A: "#a99da2", C: "#e0d3c7",
    B: "#554958", p: "#fa9b86", K: "#291a2b", W: "#fff4de"
  };
  const tail = [
    ".D",
    "D.",
    "D.",
    "D.",
    "DD",
    "DD"
  ];
  const body = [
    ".......DDD..",
    "......DDDSS.",
    ".SSSSSSDSSS.",
    "SAAAAASSASS.",
    "SAAAAAAAAAS.",
    "SAAAAAAAAAS.",
    "SAAACCCCAAS.",
    "SAASB..AA.BB",
    ".A.BB..A..B.",
    ".C.B...C..C.",
    ".DD.DD.DD.DD"
  ];
  const farEar = [
    ".A.",
    ".Sp",
    "Sp.",
    "SS.",
    "S.."
  ];
  const nearEar = [
    "AA..",
    "ApA.",
    ".ApA",
    "..pS",
    "..SS"
  ];
  const head = [
    ".DDDSS...",
    "DSSAAAS..",
    "SAAAAAAS.",
    "SAAAKAAA.",
    ".SAAKACWW",
    "..SAAWWWD",
    "....AWWWW",
    ".....CCC."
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
    const t = frame % 56;
    const a = pulse(t, 3, 8, 10, 16), b = pulse(t, 16, 22, 23, 29);
    const swing = Math.sin(t * Math.PI / 28);
    bend(tail, 1, 9, j => Math.max(j - 1, 0) * swing * .26);
    paint(body, 2, 5);
    bend(farEar, 12, Math.round(b), j => b * (4 - j) * .44);
    bend(nearEar, 7, Math.round(a), j => -a * (4 - j) * .56);
    paint(head, 8, 4);
    return canvas;
  };
})();
return donkey_8bit;
},
function(){
const camel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa562f", T: "#efa958", O: "#d78240", D: "#433244",
    H: "#733b29", I: "#ffda92", F: "#ffebba", K: "#291929"
  };
  const far = [
    "JJJ....JJ",
    "..J....J.",
    "..J....J.",
    "..J....J.",
    "..JJ...JJ"
  ];
  const hump = [
    "....TTT....",
    "...TTTTT...",
    "..TTTTTTT..",
    ".OTTTTTTTT.",
    "OTTTTTTTTTT",
    "OTTTOOOOTTT",
    "DOOO....OTO",
    "D.T.....T..",
    "..T.....T..",
    "..T.....T..",
    "..T.....T..",
    "..HH....HH."
  ];
  const neck = [
    "..TT.",
    "..TTI",
    "..TTI",
    ".OTTI",
    "OTTTI",
    "TTTI.",
    "TTI.."
  ];
  const head = [
    "T..TT...",
    ".TTTTT..",
    ".TTTTTT.",
    ".OTTTIIF",
    "..TTIIHF",
    "...IFFF."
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
    const t = frame % 64;
    const reach = pulse(t, 9, 23, 32, 49);
    const dx = Math.round(reach), dy = Math.round(.78 * reach);
    paint(far, 3, 10);
    paint(hump, 0, 4);
    bend(neck, 8, 4, j => reach * (6 - j) / 5);
    paint(head, 8 + dx, 1 + dy);
    if (t === 6 || (t >= 28 && t < 31)) dot(11 + dx, 4 + dy, "K", 2);
    else dot(12 + dx, 3 + dy, "K", 1, 2);
    return canvas;
  };
})();
return camel_8bit;
},
function(){
const gorilla_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#312435", B: "#4c3a48", S: "#806470", A: "#ac8990",
    K: "#1c1423", W: "#fffefd"
  };
  const legs = [
    ".DDDDDDDDDDDBBB..",
    "DDDDDDDDDDDDDBBB.",
    "DDDDBBBDDDDD.DBB.",
    "DDDDBB...DD..DDB.",
    ".DDDBB...DD..DDBB",
    ".DDSBB.......SSSS",
    ".DDDSBB......DDDD"
  ];
  const back = [
    ".....BBBBBBB..",
    "...BBBBBBBBBB.",
    "..AABBBBBBBBBB",
    ".AAABBBBBBBBBB",
    "AAAADDDDBBBBBD",
    "SSSSDDDDDDDDDD",
    "SSSDDDDDDDDDD.",
    ".SDDDDDDDDDD.."
  ];
  const arm = [
    "..BBBB.",
    ".BBBBBB",
    "BBBBBBD",
    "BBBBBDD",
    ".BBBDD.",
    ".BBBDD.",
    ".BBBDD.",
    ".DSSSSD",
    ".DSASAS",
    "..DDDDD"
  ];
  const head = [
    "...DDDDD...",
    "..DBBBBBD..",
    ".DDBBBBBBD.",
    "DDSSSSSSSS.",
    "DBSADDDDDDS",
    "DSSSSSSSSSS",
    ".DSSSSKKSSS",
    "..DDSAAAASS",
    "...DSSSSSS.",
    "....DDDDD.."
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const breath = Math.sin(t * Math.PI / 24);
    const y = Math.round(.82 * breath);
    paint(legs, 0, 9);
    paint(back, 0, 3 + y);
    stretch(arm, 2, 9, 1, 1 - y / 10, 5, 15);
    const nod = Math.round(.62 * breath);
    paint(head, 6, 1 + nod);
    if (t >= 29 && t < 32) {
      dot(10, 6 + nod, "K", 2);
      dot(14, 6 + nod, "K", 2);
    } else {
      dot(11, 5 + nod, "W", 1, 2);
      dot(14, 5 + nod, "W", 1, 2);
      dot(12, 5 + nod, "K", 1, 2);
      dot(15, 5 + nod, "K", 1, 2);
    }
    return canvas;
  };
})();
return gorilla_8bit;
},
function(){
const kangaroo_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c86e37", T: "#f29c4f", H: "#733b29", J: "#9f5127",
    I: "#fdd590", p: "#ffac92", K: "#291929", D: "#433244"
  };
  const tail = [
    ".......OO",
    "......OOO",
    "....TOOOO",
    "..TTOOO..",
    "OOOHH...."
  ];
  const hind = [
    "JJJJ....",
    ".JJ.....",
    ".JJ.....",
    ".JJJJJJJ"
  ];
  const body = [
    "...OTTI....",
    "..OTTTII...",
    ".OTTTTIIIJJ",
    "OTTTTIII..J",
    "OTTTTII....",
    ".OTTIII....",
    "..OOI......"
  ];
  const leg = [
    ".TTTT...",
    "TTTTTT..",
    "OTTTOO..",
    ".OOO....",
    ".O......",
    ".OOOOOOO"
  ];
  const paw = [
    "OO..",
    ".JJJ",
    "...H"
  ];
  const ears = [
    "T....T",
    "Tp..TT",
    ".Tp.T.",
    ".TTT.."
  ];
  const face = [
    ".TTTT...",
    "OTTTTT..",
    "OTTTKTTD",
    ".TTTKIID",
    "..IIIII."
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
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
    const t = frame % 48;
    const load = pulse(t, 3, 8, 9, 12) + pulse(t, 24, 27, 28, 34);
    const jump = Math.max(0, 1 - ((t - 18) / 7) ** 2);
    const y = -Math.round(2 * jump);
    const top = y + Math.round(load);
    const lag = pulse(t, 9, 13, 15, 20) - pulse(t, 24, 27, 29, 36);
    paint(tail, 0, 11 + Math.round(y * .75));
    paint(hind, 8, 12 + y);
    paint(body, 6, 6 + top);
    stretch(leg, 0, 5, 1, 1 - load * .17, 5, 16 + y);
    paint(paw, 10, 9 + top - Math.round(jump));
    bend(ears, 7, 2 + top + Math.round(Math.abs(lag)), j => lag * (j - 3) * .36);
    paint(face, 9, 5 + top);
    return canvas;
  };
})();
return kangaroo_plain_8bit;
},
function(){
const hippo_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#5b4d76", D: "#42304a", A: "#a79bc4", S: "#8278a0",
    W: "#fffefd", P: "#be809c", p: "#e6a2ba", K: "#231a32",
    M: "#701e40"
  };
  const feet = [
    "BB...BBB",
    "BB...BBB",
    "BB....BB",
    "DD....DD"
  ];
  const body = [
    "...AAAAAA..",
    ".AAAAAAAAA.",
    "AAAAAAAAAAA",
    "AAAAAAAAAAS",
    "AAAAAAAAAAS",
    "SAAASSAAAS.",
    ".SAS..SAS..",
    ".AAA..AAA..",
    ".SSS..SSS.."
  ];
  const jaw = [
    ".WPPPPW.",
    "ASAAAAAA",
    ".SSSSSS."
  ];
  const head = [
    ".SS....SS..",
    "SppSAAASpS.",
    ".SAAAAAAA..",
    "SAAKAAAKA..",
    "SAAKAAAKAS.",
    "SSAAppppppS",
    ".SAppBpppBp",
    ".SSpppppppp",
    "..SPPppppPP",
    "...BBBBBBB."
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
    const gape = pulse(t, 6, 22, 28, 45);
    const up = Math.round(1.35 * gape);
    paint(feet, 4, 10);
    paint(body, 0, 6);
    dot(9, 9 - up, "M", 7, 3 + up + Math.round(gape));
    paint(jaw, 9, 10 + Math.round(1.7 * gape));
    paint(head, 6, 2 - up);
    return canvas;
  };
})();
return hippo_plain_8bit;
},
function(){
const koala_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#8384a1", A: "#adafc6", W: "#fffefa", C: "#dedbed",
    p: "#ffa5a0", K: "#291a2b", D: "#453043"
  };
  const seat = [
    "..SSAAAAASS..",
    ".AAAAAWWAAAA.",
    ".AAASWWWSAAA.",
    ".AAASWWWWAAAS",
    ".SAASWWWWAAA.",
    ".SSSWWWWWSSS.",
    "AASSAWWWASAAS",
    "AAASSAAASAAAS",
    ".SSS.....SSS."
  ];
  const ear = [
    "..CCC..",
    ".CWWWC.",
    "CWpppWC",
    "CWpppWC",
    ".CWppC.",
    "..CCC.."
  ];
  const mask = [
    "...AAAAA...",
    ".AAAAAAAAA.",
    "AAAAAAAAAAA",
    "AAAAAAAAAAA",
    "AAAAAAKKAAA",
    "AAAAAWKKWAA",
    ".ApWWKKKWpA",
    "..CWWWWWWC.",
    "....CCCC..."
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
    const sleep = pulse(t, 12, 21, 32, 42);
    const leftLift = Math.round(.78 * Math.sin(t * Math.PI / 15));
    const rightLift = Math.round(.78 * Math.sin((t - 2) * Math.PI / 15));
    const y = Math.round(.87 * sleep);
    paint(seat, 2, 8);
    paint(ear, 0, 1 + leftLift + y);
    paint(ear, 10, 1 + rightLift + y);
    paint(mask, 4, 1 + y);
    if (sleep > .85) {
      dot(6, 6 + y, "D", 2);
      dot(12, 6 + y, "D", 2);
    } else {
      const h = Math.max(1, Math.round(2 * (1 - sleep)));
      dot(7, 7 + y - h, "K", 1, h);
      dot(13, 7 + y - h, "K", 1, h);
    }
    return canvas;
  };
})();
return koala_plain_8bit;
},
function(){
const riverotter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#924224", H: "#662d20", F: "#fff0c6", I: "#ffcc89",
    O: "#bd6434", K: "#291929", D: "#433244"
  };
  const tail = [
    ".....JJ",
    "..JJJJJ",
    "JJJJJHH",
    ".HHH..."
  ];
  const far = [
    "HH...HH.",
    "HH...H..",
    ".HH..HHH"
  ];
  const body = [
    "......JJJ..",
    "..JJJJJJJF.",
    ".JJJJJJJFFF",
    "JJJJJJJFFFF",
    "JJJJJIIIFF.",
    ".JJJ...JJ..",
    ".JJJ...JJJ."
  ];
  const face = [
    ".J.OOO...",
    "JHOOOOO..",
    ".JOOOKOO.",
    ".JOOOKIFD",
    "..JOFDDFF",
    "..JIFHFFD",
    "....IFF.."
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
    const sniff = pulse(t, 4, 9, 10, 15) + pulse(t, 15, 19, 21, 28);
    tail.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const wave = Math.sin((t - x * 2) * Math.PI / 24);
        const y = j + Math.round(wave * (6 - x) * .19);
        dot(x, 8 + y, row[x]);
      }
    });
    paint(far, 7, 10);
    paint(body, 4, 7);
    paint(face, 8, 4 - Math.round(1.5 * sniff));
    return canvas;
  };
})();
return riverotter_8bit;
},
function(){
const seal_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#deeaf8", A: "#afbfda", W: "#fffefa", S: "#8c97b6",
    p: "#ffafa9", D: "#453043", K: "#291a2b"
  };
  const tail = [
    ".CC....",
    ".CCC...",
    "..CCCA.",
    "...CCAA",
    ".CCCA..",
    "CAA...."
  ];
  const fur = [
    "........WWW...",
    "......WWWWWWW.",
    ".....WWWWWWWWW",
    "....CWWWWWWWWW",
    "..CASCWWWWWWWW",
    ".CCSCCCWpWDWpW",
    "CCCCCACWWWWWW.",
    "ACSCCCCWWWWW..",
    ".ACWWWWWWWW...",
    "..AWWWWWWA....",
    "....AAAA......"
  ];
  const farFin = [
    ".AAA..",
    "..AAA.",
    "...ASS"
  ];
  const fin = [
    "AC..",
    "ACC.",
    ".ACA",
    "..AA",
    "...S"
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
    const flick = pulse(t, 5, 11, 12, 18) + .74 * pulse(t, 18, 23, 24, 31);
    tail.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const up = Math.round(flick * (6 - x) * .49);
        dot(x + Math.round(.6 * flick), 7 + j - up, row[x]);
      }
    });
    paint(farFin, 11, 10);
    paint(fur, 3, 3);
    if (t === 7 || (t > 33 && t < 37)) {
      dot(10, 7, "D", 2);
      dot(14, 7, "D", 2);
    } else {
      dot(11, 6, "K", 1, 2);
      dot(15, 6, "K", 1, 2);
    }
    paint(fin, 8, 10);
    return canvas;
  };
})();
return seal_plain_8bit;
},
function(){
const redpanda_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#df4d20", T: "#ff8735", H: "#902e1c", D: "#35202b",
    F: "#fff3cb", I: "#ffc78a", K: "#291929"
  };
  const tail = [
    ".HHH....",
    "HOOOH...",
    "HTTTH...",
    ".HHHHH..",
    ".OTTTTO.",
    "..HTTTHH",
    "...HHHOO",
    ".....HHO"
  ];
  const body = [
    "..OOOOOOO...",
    ".OOOOOOOOO..",
    "TOOOOOOOOOO.",
    "ODDDDDDDDDD.",
    "DDDDDDDDDDD.",
    "DD.DD..DD.DD",
    "DD.DD..DD.DD",
    "DD.....DDD.."
  ];
  const mask = [
    "FF.....FF.",
    "FDFOOOFDF.",
    ".FOOOOOF..",
    ".OOFOOOFF.",
    "OOFFFOOFFO",
    "FOHHHIIHHF",
    "FFFOOFFOOF",
    ".FFFFFDFF.",
    "...HHFFF.."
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    bend(tail, 1, 2 + Math.round(Math.sin(phase + .6)), j => Math.sin(phase) * Math.max(5 - j, 0) * .22);
    paint(body, 4, 7);
    paint(mask, 7, 1);
    if (t === 19 || t === 20 || t === 42) {
      dot(10, 7, "K", 2);
      dot(14, 7, "K", 2);
    } else {
      dot(11, 6, "K", 1, 2);
      dot(15, 6, "K", 1, 2);
    }
    return canvas;
  };
})();
return redpanda_plain_8bit;
}
]);
