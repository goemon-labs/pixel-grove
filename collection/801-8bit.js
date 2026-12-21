window.pixelBatch("801-8bit",[
function(){
const capybara_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#bd733a", H: "#743d26", K: "#251728", j: "#452324"
  };
  const coat = [
    "........OOOOO...",
    "......OOOOOOOO..",
    "..OOOOOOOOOOOOO.",
    ".OOOOOOOOOOOHHHK",
    "OOOOOOOOOOOOHHHH",
    "OOOOOOOOOOOHHHHH",
    "OOOOOOOOOOOOHHjj",
    "OOOOOOOOOOOOOOH.",
    ".OOOOOOOOOOOOH..",
    ".OOOHHHHOOO.HH..",
    ".OOO.HH.OOO.HH..",
    ".HHH.HH.HHH.HH.."
  ];
  const ear = [
    ".OO.",
    "OjjO",
    ".OHO"
  ];
  const tilted = [
    "OOO.",
    "OjjO",
    "..OH"
  ];
  const folded = [
    "OOO..",
    ".HjjO",
    "...OO"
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
    const t = frame % 72;
    const flick = pulse(t, 6, 9, 10, 15) + .6 * pulse(t, 17, 19, 20, 24);
    const far = pulse(t, 43, 46, 47, 52);
    if (far > .66) paint([".HHH", "HjH"], 11, 2);
    else paint([".H", "HjH"], 10 + Math.round(far), 2);
    paint(coat, 0, 3);
    if (flick > .77) paint(folded, 4, 3);
    else if (flick > .29) paint(tilted, 5, 2);
    else paint(ear, 6, 2);
    const blink = Math.min(Math.abs(t - 32.5), Math.abs(t - 60.5));
    if (blink < 1) dot(9, 7, "K", 2);
    else dot(10, blink < 2 ? 7 : 6, "K", 1, blink < 2 ? 1 : 2);
    return canvas;
  };
})();
return capybara_plain_8bit;
},
function(){
const dog_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#efa242", F: "#fff2ce", H: "#673326", K: "#251728",
    M: "#7e1933", O: "#bf6e31", I: "#ffdb90", p: "#ff90b5",
    R: "#f43c49"
  };
  const pup = [
    ".........TTTTH..",
    ".......TTTTFFTH.",
    "......HHHTTFFTH.",
    ".....HHHHTTTFTT.",
    ".....HHHHTKTTKT.",
    ".....HHHHTKFFKFF",
    ".....HHHTTFFFFKK",
    "...TTTTTTFFFMMF.",
    "..TTTTTTTFFFF...",
    "..TTTTTTTFFFF...",
    "..TTTTTTTTFFO...",
    "..TTOOOOTTOOO...",
    "..TT.OO.TT.OO...",
    "..TT.OO.TT.OO...",
    "..FF.FF.FF.FF..."
  ];
  const tailLow = [
    ".T....",
    "TT....",
    "TT....",
    ".TTT..",
    "..OTTT"
  ];
  const tailMid = [
    "I...",
    "TT..",
    "TT..",
    ".TT.",
    ".OTT",
    "..OT"
  ];
  const tailHigh = [
    ".I..",
    "TT..",
    "TT..",
    ".TT.",
    ".TT.",
    "..TT",
    "..OT"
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
    const wave = Math.sin(t * Math.PI / 6);
    if (wave > .35) paint(tailHigh, 1, 2);
    else if (wave < -.35) paint(tailLow, 0, 5);
    else paint(tailMid, 0, 3);
    paint(pup, 0, 0);
    const pant = pulse(t, 5, 12, 33, 44);
    const length = Math.round(3 * pant * (.85 + .15 * wave));
    if (length) {
      dot(12, 7, "p", 2, length);
      dot(12, 7, "R", 1, 1);
    }
    return canvas;
  };
})();
return dog_8bit;
},
function(){
const cat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#b8bfcb", p: "#ff90b5", B: "#535165", W: "#fffefd",
    S: "#888c9e", K: "#251728"
  };
  const tabby = [
    ".....A......A",
    ".....AA....AA",
    ".....ApABBBpA",
    ".....AABABAAA",
    "....AAAAAAAAA",
    "....ABAAAAAAA",
    ".....AWWWpWWW",
    "....BAAWWWWWW",
    ".ABAABAAWWW..",
    "AABAAASAAWW..",
    "AASAASSSAW...",
    "SSSSSSSSAA...",
    ".SS.BB.SS.B..",
    ".SS.BB.SS.B..",
    ".WW.WW.WW.WW."
  ];
  const tail = [
    ".BBB.",
    "BB.B.",
    "AA...",
    "SS...",
    "BB...",
    "SS...",
    ".SS..",
    ".BBB.",
    "..SSS",
    "...SS"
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
    const a = t * Math.PI / 32;
    bend(tail, 1, 1, j => (9 - j) * .14 * Math.sin(2 * a - .22 * j));
    paint(tabby, 3, 1);
    if ((t >= 20 && t <= 22) || t === 50 || t === 51) {
      dot(9, 6, "K", 2);
      dot(13, 6, "K", 2);
    } else {
      dot(10, 5, "K", 1, 2);
      dot(14, 5, "K", 1, 2);
    }
    return canvas;
  };
})();
return cat_8bit;
},
function(){
const rabbit_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", p: "#ff90b5", K: "#251728"
  };
  const backEar = [
    ".WW.",
    "WCpW",
    "WCpW",
    "WCpW",
    "WCpW",
    ".WCW",
    ".WW."
  ];
  const bunny = [
    "........WWWWW...",
    "......WWWWWWWW..",
    ".....WWWWWWWWWW.",
    "....WWWWWWKWWWKW",
    "...WWWWWWWKWWWKW",
    "...WWWWWWWWWWWWW",
    "..WWWWWWWWWWWWW.",
    ".WCWWWWWCCCC....",
    "WWWCWWWWWCWW....",
    ".WCWWWWWWCWW....",
    "....WWWWWWCWW..."
  ];
  const ear = [
    ".WW.",
    "WppW",
    "WppW",
    ".WpW",
    ".WpW",
    ".WpW",
    "..WW"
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
    const t = frame % 68;
    const a = pulse(t, 6, 12, 14, 24);
    const b = pulse(t, 24, 29, 32, 44);
    bend(backEar, 10, 0, j => (6 - j) * .33 * b);
    paint(bunny, 0, 6);
    bend(ear, 5, 0, j => (6 - j) * (-.37 * a + .1 * b));
    const sniff = t % 17;
    const noseY = sniff === 2 || sniff === 5 ? 10 : 11;
    dot(12, noseY, "p", 2);
    return canvas;
  };
})();
return rabbit_plain_8bit;
},
function(){
const horse_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    j: "#351b28", J: "#a04b2c", H: "#703329", F: "#fff2ce",
    K: "#251728", I: "#e6a05d"
  };
  const horse = [
    ".....jjjJ...",
    "....jjjJJJ..",
    "....jjJJJJ..",
    "..jjjJJJJJ..",
    ".JJJJJJJJJ..",
    "JJJJJJJJJJ..",
    "JJJJJJJJJJ..",
    "JJJJJJJJJHH.",
    "JJHHHHHJJHH.",
    "JH.H...JJ.H.",
    "J..H...J..H.",
    "J..H...J..H.",
    "F..KK..F..KK",
    "KK.....KK..."
  ];
  const mane = [
    "j...J...",
    "JJ.jJ...",
    "jjJJFJ..",
    "jJJJFJ..",
    "jJKJJFJ.",
    "JJJJJFF.",
    ".JJIIIIH",
    "...IIHIK",
    "....HHH."
  ];
  const tail = [
    "..jjj",
    ".jjj.",
    ".jjj.",
    ".jj..",
    ".jj..",
    "jjj..",
    "jj...",
    "j...."
  ];
  const nodding = [
    "J..J...",
    "JJJJJ..",
    "jJJJFJ.",
    "jJKJFJ.",
    "JJJJFJ.",
    ".JJJJFJ",
    "...JIIH",
    "...IIIK",
    "....HHH"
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
    const t = frame % 72;
    const swish = pulse(t, 7, 16, 24, 36);
    const dip = pulse(t, 32, 45, 49, 65);
    bend(tail, 2, 6, j => (.15 * j * Math.sin(t * Math.PI / 8 + j * .27) - .82) * swish);
    paint(horse, 4, 3);
    if (dip > .54) paint(nodding, 9, 1 + Math.round(1.6 * dip));
    else paint(mane, 9, Math.round(dip * 2));
    return canvas;
  };
})();
return horse_8bit;
},
function(){
const cow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdf9e", W: "#fffefd", D: "#453049", p: "#ff90b5",
    K: "#251728", C: "#daeaff", M: "#7e1933"
  };
  const holstein = [
    ".........I....I..",
    ".........IIWWII..",
    "......DDDDDDWWDDD",
    ".......pDDDWWWWp.",
    "...WWDWWDWKWWWKW.",
    "..WWDDDWWWKWWWKW.",
    "..DDDWWWWWWWWWW..",
    "..DDDWWDDWWWWWW..",
    "..WWWWWDDDDWWW...",
    "..WWpppWWDDWWC...",
    "..WW.pp.CDD.CC...",
    "..WW.CC..WW.CC...",
    "..WW.CC..WW.KK...",
    "..KK.KK..KK......"
  ];
  const nose = [
    ".ppppp.",
    "pMpppMp",
    "ppppppp",
    ".ppppp."
  ];
  const tail = [
    ".CCC",
    "C...",
    "C...",
    "C...",
    "DD..",
    "DD..",
    ".D.."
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
    const t = frame % 68;
    const wave = pulse(t, 32, 42, 49, 64);
    const chew = t < 42 ? Math.sin(t * Math.PI / 7) : 0;
    bend(tail, 1, 5, j => -.2 * wave * j);
    paint(holstein, 0, 1);
    paint(nose, 9 + Math.round(chew), 7 + Math.round(1 - Math.abs(chew)));
    return canvas;
  };
})();
return cow_8bit;
},
function(){
const pig_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ffa4b6", r: "#e8597f", K: "#251728", P: "#ff82a0",
    D: "#453049", m: "#933154"
  };
  const piglet = [
    ".....ppp...pp.",
    ".....prrp.pprp",
    "..pppprrppppp.",
    ".pppppppppppp.",
    "ppppppppKpppK.",
    "pppppppppppppp",
    "ppppppPppppppp",
    "ppppppppppppp.",
    ".ppppppppppp..",
    ".pprrrrrpprr..",
    ".pp.rr.pp.rr..",
    ".DD.DD.DD.DD.."
  ];
  const curl = [
    ".pp..",
    "p.p..",
    "ppp.p",
    "..ppp"
  ];
  const twirl = [
    "..pp.",
    ".p.p.",
    "..pp.",
    ".p..p",
    "..pp."
  ];
  const snout = [
    ".rrrr.",
    "rmrrmr",
    ".rrrr."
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
    const sniff = pulse(t, 4, 7, 10, 14) + pulse(t, 16, 20, 21, 28);
    const curlUp = pulse(t, 18, 27, 37, 52);
    const flick = -.26 * curlUp + .08 * Math.sin(t * Math.PI / 7);
    if (flick < -.17) paint(twirl, 0, 3);
    else paint(curl, 0, 4 + Math.round(flick * 7));
    paint(piglet, 3, 3);
    paint(snout, 11, 9 - Math.round(sniff));
    return canvas;
  };
})();
return pig_8bit;
},
function(){
const sheep_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e5ad76", O: "#ca7026", K: "#251728", W: "#fffdf4",
    C: "#f2e1cb", I: "#ffdf9e", H: "#733828"
  };
  const legs = [
    "TT.OO.TT.OO",
    "TT.OO.TT.OO",
    "TT.OO.TT.OO",
    "KK.KK.KK.KK"
  ];
  const wool = [
    "....WW..WWW...",
    "..WWWWWWWWWW..",
    ".WWWWWWWWWWWW.",
    ".WWWWWWWWWWWW.",
    "WWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWW",
    ".WWWWWWWWWWWWW",
    ".WWWWWWWWWWWW.",
    "..CWWWCCWWWCC.",
    "...CCC..CCC..."
  ];
  const face = [
    "..WW.WW..",
    ".WWWWWWW.",
    "WWWWWWWWW",
    ".TWTTTWT.",
    ".TKIIIKT.",
    ".TKIIIKT.",
    "..IIHII..",
    "..TIIIT..",
    "...TTT..."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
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
    const t = frame % 60;
    const puff = Math.round(1 + Math.sin(t * Math.PI / 15));
    const flick = pulse(t, 10, 14, 16, 23) + pulse(t, 38, 43, 44, 49);
    paint(legs, 2, 12);
    const rise = Math.round(.55 * puff);
    stretch(wool, 7, 10, 1 + .022 * puff, 1 + .04 * puff, 7, 14);
    const drop = Math.round(1.6 * flick);
    line(13, 5 - rise, 15, 5 - rise + drop, "T", 2);
    line(9, 5 - rise, 5, 5 - rise + drop, "T", 2);
    paint(face, 7, 2 - rise);
    return canvas;
  };
})();
return sheep_8bit;
},
function(){
const chicken_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", a: "#202e63", b: "#2a56ae", W: "#fffefd",
    C: "#daeaff", R: "#f43c49", K: "#251728"
  };
  const feet = [
    ".G....G..",
    ".G....G..",
    ".G....G..",
    "GGGG.GGGG"
  ];
  const body = [
    "aa...........",
    ".baa.........",
    "aabaa........",
    "..aaWW...WWW.",
    ".aabWWWWWWWWW",
    "...CWWWWWWWWW",
    "..CWWWWWWWWWW",
    "...CWWWCCWWWW",
    "...WCCCWWWWW.",
    "....WWWWWWW..",
    "......WWW...."
  ];
  const neck = [
    "....R....",
    "..R.RR.R.",
    "..RRRRRR.",
    "..WWWWW..",
    ".WWWKWW..",
    ".WWWKWWG.",
    "WWWWWWGGG",
    "WWWWWRR..",
    "WWWW.RR..",
    "WWW..R..."
  ];
  const lean = [
    ".....R....",
    "...R.RR.R.",
    "...RRRRRR.",
    "..WWWWWW..",
    "..WWWKWW..",
    ".WWWWKWWG.",
    "WWWWWWWGGG",
    "WWWWWWRR..",
    "WWWW..RR..",
    "WW....R..."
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
    paint(feet, 5, 13);
    paint(body, 0, 3);
    const nod = pulse(t, 8, 13, 14, 22) + pulse(t, 23, 28, 30, 40);
    paint(nod > .58 ? lean : neck, 6 + Math.round(nod), Math.round(1.5 * nod));
    return canvas;
  };
})();
return chicken_8bit;
},
function(){
const chick_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", K: "#251728", P: "#ff8980", G: "#ffbf2f",
    o: "#ff6b22", M: "#7e1933"
  };
  const chick = [
    ".....YY...Y..",
    "....YYYYYYY..",
    "..YYYYYYYYYY.",
    ".YYYYYYYYYYYY",
    ".YYYYYYYYYYYY",
    "YYYYYYYKYYYKY",
    "YYYYYYYKYYYKY",
    "YYYYYPPYYYYYY",
    "GYYYYYYYYYYY.",
    "GGGYYYYYYYYY.",
    ".GGYYYYYYYYY.",
    ".GGGYYYYYYY..",
    "..GGGGGGGG...",
    "....GGGG.....",
    "...o...o.....",
    "..ooo.ooo...."
  ];
  const wing = [
    "..YYGG.",
    ".GYYYGG",
    "GYYYYYG",
    "GGYYGG.",
    ".GGG..."
  ];
  const wingUp = [
    "GG....",
    "GYGG..",
    "GYYYGG",
    ".GYYYG",
    "..GGGG"
  ];
  const back = [
    "GGG.",
    ".GGG",
    "..GG"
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
    const flap = pulse(t, 4, 9, 26, 32);
    const angle = flap * (.68 + .6 * Math.cos(t * Math.PI / 3));
    const lift = Math.round(angle * 3);
    paint(back, 12, 10 - lift);
    paint(chick, 1, 0);
    paint(angle > .65 ? wingUp : wing, 0, 8 - lift);
    const peep = pulse(t, 8, 11, 14, 17) + pulse(t, 19, 21, 23, 27);
    const gap = Math.round(peep * 1.5);
    if (gap) dot(10, 8, "M", 3, gap);
    dot(10, 8 + gap, "o", 3);
    dot(10, 7, "o", 4);
    dot(11, 6, "o");
    return canvas;
  };
})();
return chick_8bit;
}
]);
