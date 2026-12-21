window.pixelBatch("1501-8bit",[
function(){
const piggybank_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff8293", u: "#ffbbbe", r: "#c93962", K: "#2a1429",
    W: "#fffefa", M: "#8b2442"
  };
  const pig = [
    ".........pp..p...",
    ".....uppppprpp...",
    "....upKKKpprppp..",
    ".ppupWppppppppp..",
    "p.prppppppppKppp.",
    ".ppppppppppppuuu.",
    "...ppppppppprpMpM",
    "...ppppppppprpppp",
    "...rppppppppprrr.",
    "....rppppppppr...",
    "....pprrrrrpp....",
    "....pp.rr.rpp...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const sway = pulse(t, 3, 14, 17, 24) - .65 * pulse(t, 22, 29, 30, 38);
    turn(pig, 8, 11, .105 * sway, 8, 14 - Math.round(.85 * Math.abs(sway)));
    if (t >= 40 && t <= 48) {
      const x = 4 + Math.round((t - 40) * .6), y = x < 7 ? 7 : 6;
      dot(x, y, "W");
      if (t > 41 && t < 47) dot(x + 1, y, "W");
    }
    return canvas;
  };
})();
return piggybank_8bit;
},
function(){
const latexballoon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f92942", P: "#ff696d", W: "#fffefa", E: "#bf1134"
  };
  const rubber = [
    "...RRRR...",
    "..RPPPRR..",
    ".RWWPRRRR.",
    "RPWPRRRRRE",
    "RPRRRRRRRE",
    "RRRRRRRRRE",
    "RRRRRRRRRE",
    ".RRRRRRRE.",
    ".RRRRRREE.",
    "..RRRREE..",
    "....EE....",
    "....RR...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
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
    const wave = t * Math.PI / 24;
    const x = 8 + Math.round(Math.sin(wave));
    const y = 1 - Math.round(.72 * Math.sin(wave + .4));
    let u = x;
    for (let i = 1; i <= 3; i++) {
      const k = i * 3.5;
      const v = x + Math.round(i * (.28 * Math.cos(wave - k / 5) - .3 * Math.sin(k / 2)));
      line(u, y + 10 + i, v, y + 11 + i, "W");
      u = v;
    }
    bend(rubber, x - 5, y, j => j < 3 ? Math.round(.66 * Math.sin(wave - .8)) : 0);
    return canvas;
  };
})();
return latexballoon_8bit;
},
function(){
const coilspring_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", S: "#788eb7", A: "#abc4e5", W: "#fffefb"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const press = pulse(t, 2, 13, 16, 21);
    const rebound = pulse(t, 19, 22, 23, 28) - .5 * pulse(t, 27, 29, 31, 36);
    const top = 1 + Math.round(5 * press - 1.1 * rebound);
    const left = 2 - Math.round(press), width = 16 - left * 2;
    const turns = [top + 2, Math.round((top + 15) / 2), 13];
    dot(left + 2, top, "B", width - 4);
    dot(left, top + 1, "S", 3);
    dot(left + width - 3, top + 1, "A", 3);
    dot(left + width - 2, top + 1, "W", 2);
    for (let n = 0; n < 2; n++) {
      const y = turns[n], end = turns[n + 1];
      for (let i = 0; i < width; i++) {
        const v = end - Math.round((end - y - 2) * i / (width - 1));
        dot(left + i, v - 1, "B", 1, 2);
      }
    }
    for (const y of turns) {
      for (let i = 0; i < width; i++) {
        const v = y + Math.round(2 * i / (width - 1));
        dot(left + i, v, i === 2 || i === 3 ? "W" : i === width - 1 ? "S" : "A", 1, 2);
      }
    }
    return canvas;
  };
})();
return coilspring_8bit;
},
function(){
const pulley_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f33743", E: "#bd1734", G: "#ffc523", J: "#ad531d",
    D: "#35314e", Y: "#ffed76", H: "#883b20", W: "#fffefb",
    A: "#abc4e5", B: "#505478", T: "#f79f2a"
  };
  const hook = [
    "....RRR...",
    "...RR.ER..",
    "...R...E..",
    "...RRREE..",
    "..RRGGGEE.",
    ".RGGJJJGGG",
    ".GJJDDDJJG",
    ".GJDDDDDJG",
    ".GJDDDDDJG",
    ".GJDDDDDJG",
    "..GJJDJJG.",
    "...GGGGG.."
  ];
  const wheel = [
    "..YYY..",
    ".YHHHG.",
    "YHHHHHG",
    "YHHHHHG",
    "GHHHHHG",
    ".GHHHG.",
    "..GGG.."
  ];
  const fork = [
    "RR.......EE",
    ".RR.....EE.",
    ".RRR.WAEEE.",
    "..RRRBBEE..",
    "...REEEE..."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(hook, 3, 0);
    const shift = Math.round(1.25 * Math.sin(t * Math.PI / 28));
    for (const side of [-1, 1]) {
      const x = side < 0 ? 2 : 13;
      const end = 15 + side * shift;
      for (let y = 7; y <= end; y++) {
        const twist = (y - side * shift) % 3;
        dot(x, y, twist === 0 ? "J" : "T");
        dot(x + 1, y, twist === 1 ? "J" : "T");
      }
    }
    paint(wheel, 5, 6);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + shift * .36;
      line(8, 9, 8 + Math.round(Math.cos(a) * 2), 9 + Math.round(Math.sin(a) * 2), "G");
    }
    paint(fork, 3, 7);
    return canvas;
  };
})();
return pulley_8bit;
},
function(){
const calibrationweight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe057", G: "#ffb923", O: "#df7611", J: "#aa5012",
    W: "#fffefb"
  };
  const weight = [
    "....YYYYY....",
    "...YGGGGGO...",
    "...OGGGGGO...",
    "....JJJJJ....",
    ".....OGO.....",
    "..YYYYYYYYY..",
    ".YGGGGGGGGGO.",
    ".GGYGGGGGGGO.",
    ".GGYGGGGGGGO.",
    ".GGYGGGGGGGO.",
    "GGGYGGGGGGGGO",
    "GGGYGGGGGGGGO",
    "GGGGGGGGGGGGO",
    "OGGGGGGGGGGGO",
    "..OOOOOOOOO.."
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
    const rise = pulse(t, 4, 12, 15, 18);
    const bounce = pulse(t, 18, 20, 21, 23);
    const y = 2 - Math.round(1.5 * rise + .7 * bounce);
    paint(weight, 2, y);
    if (t >= 23 && t <= 38) {
      const x = 3 + Math.round((t - 23) * .67);
      for (let i = 0; i < 6; i++) {
        const u = x - Math.round(i / 4);
        if (u >= 3 && u < 14) dot(u, 7 + i + y, i < 2 ? "W" : "Y");
      }
    }
    return canvas;
  };
})();
return calibrationweight_8bit;
},
function(){
const sawblade_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", S: "#788eb7",
    B: "#505478"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const angle = Math.PI * t / 36;
    // 直角ごとに3枚、6段階で次の刃の位置へ送る。
    const teeth = [
      [[8,0],[7,4],[4,7]], [[8,1],[7,5],[3,7]],
      [[8,2],[6,5],[3,8]], [[8,2],[6,6],[2,8]],
      [[8,3],[5,6],[2,8]], [[7,3],[5,7],[1,8]]
    ];
    for (let [x, y] of teeth[t % 6]) {
      for (let k = 0; k < 4; k++) {
        const i = Math.sign(x), j = Math.sign(y);
        const u = x + j - i, v = y - i - j;
        line(8 + x, 8 + y, 8 + u, 8 + v, "C");
        line(8 + u, 8 + v, 8 + Math.round(.72 * x), 8 + Math.round(.72 * y), "C", 1);
        if (i && j) dot(8 + x - i, 8 + y - 2 * j, "C");
        dot(8 + x - i, 8 + y - j, "A");
        [x, y] = [-y, x];
      }
    }
    for (let y = -6; y <= 6; y++) {
      for (let x = -6; x <= 6; x++) {
        const d = x * x + y * y;
        if (d < 3 || d > 45) continue;
        const light = Math.cos(2 * (Math.atan2(y, x) + angle - .98));
        const shine = light > .92 ? "W" : light > .57 ? "C" : light < -.5 ? "S" : "A";
        dot(8 + x, 8 + y, d < 8 ? "B" : d > 29 ? "A" : shine);
      }
    }
    return canvas;
  };
})();
return sawblade_8bit;
},
function(){
const switchlever_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", D: "#35314e", W: "#fffefb", S: "#788eb7",
    B: "#505478", R: "#f33743", P: "#ff7f7d", E: "#bd1734",
    Y: "#ffed76", G: "#ffc523", L: "#b1ed58"
  };
  const base = [
    "...AAAAAAAAAAA...",
    ".AADDDDDDDDDDDAA.",
    "AWWAAAAAAAAAAAAAS",
    "BBBBBBBBBBBBBBBBB",
    "DDADDDDDDDDDDDADD",
    "DDDDDDDDDDDDDDDDD"
  ];
  const stick = [
    ".RRR.",
    "RWRRR",
    "RPRRR",
    "RRRRE",
    ".RRE.",
    ".DDD.",
    ".WS..",
    ".WS..",
    ".WS..",
    ".WS..",
    ".WS.."
  ];
  const pin = [
    ".AAA.",
    "ASSSA",
    "BSYGS",
    ".BBB."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const latch = pulse(t, 9, 16, 35, 42);
    const kick = pulse(t, 16, 17, 18, 21) - pulse(t, 42, 43, 44, 47);
    paint(base, 0, 11);
    turn(stick, 2, 11, .52 - 1.04 * latch - .06 * kick, 8, 12);
    paint(pin, 6, 10);
    dot(latch > .5 ? 5 : 10, 15, latch > .5 ? "R" : "L", 2);
    return canvas;
  };
})();
return switchlever_8bit;
},
function(){
const jawtrap_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#505478", D: "#35314e", I: "#ffe1ab", G: "#ffc523",
    O: "#d97a12", H: "#883b20", W: "#fffefb", A: "#abc4e5",
    C: "#daeefe", S: "#788eb7"
  };
  const rail = [
    ".....BBBBBBB.....",
    "...BBBDDDDDBBB...",
    ".BBDDD.....DDDBB.",
    "BBD...........DBB",
    "BBBDDDDDDDDDDDBBB",
    ".DDBBBBBBBBBBBDD.",
    "....DDDDDDDDD...."
  ];
  const plate = [
    "..III..",
    ".IGGGG.",
    "OGGGGGO",
    ".HOOOH."
  ];
  const jaw = [
    ".......W.",
    ".....W.AA",
    "...W.AAAA",
    ".W.AAADDD",
    ".WAAD....",
    "AAAD.....",
    "AA.W.....",
    ".AAA.W...",
    ".AAAAAC.W",
    "...AAAAAA",
    ".....DDDD"
  ];
  const closed = [
    "...W.W...",
    ".W.CAC.W.",
    ".AAADAAA.",
    "CAA.D.AAC",
    ".AA.D.AA.",
    ".AD.W.DA.",
    ".AAD.DAA.",
    "..AACAA..",
    "..ADWDA..",
    ".WAA.AAW.",
    "..AADAA..",
    "..DAAAD..",
    "...DDD..."
  ];
  const pin = [
    ".A.",
    "AWS",
    ".B."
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
    const t = frame % 52;
    const shut = pulse(t, 12, 16, 25, 41);
    paint(rail, 0, 7);
    paint(plate, 5, 8 + Math.round(pulse(t, 7, 12, 25, 36)));
    const height = 11 + Math.round(shut * 3), width = 9 - Math.round(shut * 5);
    if (shut > .72) {
      paint(closed, 4, 1);
    } else {
      for (let j = 0; j < height; j++) {
        const row = jaw[Math.floor(j * 11 / height)];
        for (let i = 0; i < width; i++) {
          const x = 9 - width + i;
          const ink = row[Math.round(i * 8 / (width - 1))];
          dot(x, 15 - height + j, ink);
          dot(16 - x, 15 - height + j, ink);
        }
      }
    }
    paint(pin, 7, 12);
    return canvas;
  };
})();
return jawtrap_8bit;
},
function(){
const lograft_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ec9345", I: "#ffd588", O: "#cd702f", H: "#7e3823",
    J: "#ab4e27", F: "#fff1c0"
  };
  const log = [
    ".TTTTTTTTTTTII",
    "TOOOOOOOOOOIHI",
    "HOOOOOOOOOOIII",
    ".HHHHHHHHHHHH."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const tide = Math.sin(t * Math.PI / 32);
    const y = 2 - Math.round(.9 * Math.sin(t * Math.PI / 32 - .7));
    for (let i = 0; i < 4; i++) {
      const x = 3 - i, v = y + i * 3;
      for (let j = 0; j < 4; j++) {
        for (let k = 0; k < log[j].length; k++) {
          const lift = Math.round((k + x - 8) * .08 * tide);
          const rope = k === 4 || k === 9;
          dot(x + k, v + j - lift, rope ? (j === 3 ? "J" : "F") : log[j][k]);
        }
      }
    }
    return canvas;
  };
})();
return lograft_8bit;
},
function(){
const catapult_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    j: "#541f25",
    O: "#cd702f", J: "#ab4e27", H: "#7e3823", T: "#ec9345",
    I: "#ffd588", D: "#4c2935", A: "#acbfdf", S: "#818db3",
    B: "#575677", G: "#ffbf55"
  };
  const frameBody = [
    ".......OO......",
    "......OOOJ.....",
    ".....OOOHJJ....",
    "....OO.OH.JJ...",
    "...OO..OH..JJ..",
    "TTTTTTTTTTTTTTT",
    "HHHHHHHHHHHHHHH"
  ];
  const arm = [
    ".IIII.",
    "IDDDDI",
    "JIIIIJ",
    ".HJJH.",
    "..AS..",
    "..TH..",
    "..TH..",
    "..TH..",
    "..TH..",
    "..TH..",
    ".BBB.."
  ];
  const wheel = [
    ".TTT.",
    "TjHjO",
    "THAHO",
    "OjHjO",
    ".OOO."
  ];
  const pin = [
    ".A.",
    "AGB",
    ".B."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const fire = pulse(t, 10, 16, 23, 48);
    const rebound = pulse(t, 16, 18, 19, 23);
    const recoil = Math.round(.9 * pulse(t, 12, 17, 19, 30));
    const x = 9 - recoil;
    paint(frameBody, x - 7, 8);
    turn(arm, 3, 9, -.78 + 1.23 * fire - .17 * rebound, x, 10);
    paint(pin, x - 1, 9);
    for (const u of [x - 5, x + 5]) {
      paint(wheel, u - 2, 12);
      if (recoil) dot(u - 1, 13, "T");
    }
    return canvas;
  };
})();
return catapult_8bit;
}
]);
