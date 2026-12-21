window.pixelBatch("1161-8bit",[
function(){
const scissors_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3038", P: "#ff8981", E: "#cc1530", A: "#abc2df",
    C: "#daefff", D: "#35314b", B: "#515778"
  };
  const ring = [
    ".RRRR.",
    "RP..RR",
    "R....E",
    "RR..RE",
    ".REEE."
  ];
  const screw = [
    "AC",
    "DB"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const cut = pulse(t, 4, 10, 12, 18) + pulse(t, 19, 24, 26, 34);
    const close = Math.round(5 * cut);
    const gap = Math.round(3 * close / 5);
    const near = Math.round(1.35 * cut);
    for (const side of [1, -1]) {
      const y = 8 + side * (4 - near);
      paint(ring, 0, y - 2);
      line(4, y - side, 7, 8, side > 0 ? "E" : "R", 2);
      for (let x = 7; x <= 16; x++) {
        const h = Math.round((x - 7) * (3 - gap) / 9);
        const v = 8 - side * h;
        if (x < 15) dot(x, v + side, "A");
        dot(x, v, "C");
      }
    }
    paint(screw, 7, 8);
    return canvas;
  };
})();
return scissors_plain_8bit;
},
function(){
const handsaw_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", W: "#fffef9", S: "#778bb2",
    T: "#e99147", O: "#c36b32", J: "#9c4926"
  };
  const blade = [
    "..........C..",
    "........CCCA.",
    "......CCCAAA.",
    "....CCWCAASAS",
    "..CCWWCAAS.S.",
    ".CCWCAASAS...",
    "CCCAAS.S.....",
    "AAASAS.......",
    "AS.S........."
  ];
  const grip = [
    "...TT..",
    ".TTOOJ.",
    "TT..OOJ",
    "O....OJ",
    "JO..OJ.",
    ".JOOJ..",
    "..JJ..."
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
    const cut = pulse(t, 4, 10, 11, 18) + pulse(t, 19, 25, 26, 34);
    const x = Math.round(1.6 * cut), y = Math.round(1.15 * cut);
    paint(blade, 2 + x, 2 - y);
    paint(grip, x, 9 - y);
    return canvas;
  };
})();
return handsaw_8bit;
},
function(){
const pliers_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", S: "#778bb2", A: "#abc2df", B: "#515778",
    D: "#35314b", R: "#fa3440", E: "#cb1930", P: "#ff8c7b"
  };
  const jaw = [
    "....C....",
    "..CCS....",
    ".CCS.....",
    ".CS.....A",
    ".CS....CA",
    ".AS..CCA.",
    "AASSSAA..",
    ".AAAS...."
  ];
  const pinch = [
    ".....C..",
    "...CCS..",
    "..CCS..A",
    ".CCS..CA",
    ".ASSSCA.",
    "AAACCA..",
    ".AAA...."
  ];
  const closed = [
    ".....C.",
    "...CCSC",
    "..CCSSC",
    ".CCSCA.",
    ".ASCA..",
    "AAAS..."
  ];
  const joint = [
    ".CCS.",
    "CAABS",
    "AADSS",
    ".SSS."
  ];
  const top = [
    "...RRRE",
    ".RRPRRE",
    "RREE...",
    "E......"
  ];
  const topHalf = [
    "....RRE",
    "..RRPPE",
    ".RRRE..",
    "RRE....",
    ".E....."
  ];
  const topShut = [
    "....RRE",
    "...RRPE",
    "..RRE..",
    ".RRE...",
    "RRE....",
    ".E....."
  ];
  const bottom = [
    "...RR.",
    "...PR.",
    "..RPRE",
    "..RRE.",
    ".RRE..",
    "RRE...",
    ".E...."
  ];
  const bottomHalf = [
    "...RR",
    "...PR",
    "..RPE",
    ".RRE.",
    "RRE..",
    ".E..."
  ];
  const bottomShut = [
    "...RR",
    "..RPE",
    ".RPE.",
    "RRE..",
    ".E..."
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
    const press = pulse(t, 5, 16, 22, 34);
    const grip = Math.round(4 * press);
    const reach = Math.round(grip / 2);
    paint(grip < 2 ? bottom : grip < 4 ? bottomHalf : bottomShut, 3, 10);
    paint(grip < 2 ? jaw : grip < 4 ? pinch : closed, 8, reach);
    dot(6, 9, "A", 2, 2);
    paint(grip < 2 ? top : grip < 4 ? topHalf : topShut, 0, 8);
    paint(joint, 5, 6);
    return canvas;
  };
})();
return pliers_8bit;
},
function(){
const bolt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", S: "#778bb2", B: "#515778",
    W: "#fffef9"
  };
  const shaft = [
    ".........CA..",
    "........CCAS.",
    ".......CCAASB",
    "......CCAAASS",
    ".....CCAAASS.",
    "....CCAAASS..",
    "...CCAAASS...",
    "..CCAAASS....",
    ".CCAAASS.....",
    "CCAASS.......",
    ".AASS........"
  ];
  const flat = [
    "...CCCC...",
    ".CCCCSSSS.",
    "WCCCCAASSS",
    "CCCAAAASBB",
    "CAAAAAASBB",
    "CAAAAAASBB",
    ".AAAAAASB.",
    "..AAAASB..",
    "...SSSS..."
  ];
  const tilted = [
    "....CC....",
    "..CCCCSS..",
    ".CCCCAASS.",
    "WCCAAASSSB",
    "CAAAAAASBB",
    ".AAAAAAABB",
    ".AAAAAASB.",
    "..AAASSB..",
    "....SS...."
  ];
  const corner = [
    "....CC....",
    "...CCCSS..",
    "..CCCASSB.",
    ".CCCAAASBB",
    "WCCAAAASBB",
    ".AAAAAASBB",
    "..AAAAASB.",
    "...AAASB..",
    "....SS...."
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
    const t = frame % 72;
    const spin = Math.floor(t / 2);
    const offset = Math.floor(spin / 9);
    shaft.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const ridge = (i - j + 12 + offset) % 4;
        const ink = ridge === 0 ? "B" : ridge === 1 && i + j < 12 ? "W" : row[i];
        dot(i + 4, j, ink);
      }
    });
    const step = spin % 6;
    paint([flat, tilted, corner, corner, tilted, flat][step], 0, 8);
    dot(2 + step, 10, "W", 2);
    dot(8 - Math.floor(step / 2), 12, "S", 1, 2);
    return canvas;
  };
})();
return bolt_8bit;
},
function(){
const paintroller_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#6888b9", A: "#83add9", C: "#c5edff", W: "#fffef9",
    n: "#9afaff", b: "#1957b7", c: "#128fea", d: "#48d4fc",
    B: "#4a537e"
  };
  const rod = [
    ".......SSAA",
    "..........A",
    "..........A",
    "..........A",
    ".SAAAAAAAAS",
    "SA.........",
    "SA.........",
    "SA........."
  ];
  const roller = [
    ".CCCCCCCCCCAC.",
    "CWWWWWWWWWWSCW",
    "CWWWWWWWWWWSSA",
    "CnnnnnnnnnnSAA",
    ".AAAAAAAAAAS.."
  ];
  const handle = [
    ".bbb.",
    "bcddc",
    "bcdcb",
    "bcccb",
    "bcBcb",
    ".bbb."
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
    const phase = t * Math.PI / 24;
    const dy = Math.round(.86 * Math.sin(phase));
    paint(rod, 6, 3 + dy);
    paint(roller, 0, 1 + dy);
    for (let i = 0; i < 2; i++) {
      const y = (i * 2 + 5 + Math.round(1.5 * Math.sin(phase))) % 4;
      dot(1 + i, 1 + y + dy, y <= 1 ? "C" : "A", 9);
    }
    dot(12 + Math.round(.8 * Math.cos(phase)), 3 + dy + Math.round(1.2 * Math.sin(phase)), "W");
    paint(handle, 4, 10 + dy);
    return canvas;
  };
})();
return paintroller_8bit;
},
function(){
const soccerball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefb", C: "#dde5f5", a: "#261f36"
  };
  const leather = [
    ".....WWWWW.....",
    "...WWWWWWWWW...",
    "..WWWWWWWWWWW..",
    ".WWWWWWWWWWWWC.",
    ".WWWWWWWWWWWWC.",
    "WWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWCC",
    "WWWWWWWWWWWWWCC",
    ".WWWWWWWWWWWCC.",
    ".WWWWWWWWWWCCC.",
    "..WWWWWWWCCCC..",
    "...WWCCCCCCC...",
    ".....CCCCC....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  // 白地の球を回る12枚の黒いパネルの中心。
  const panels = [[0, 0, 1], [0, 0, -1]];
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    panels.push([-.8944 * Math.sin(a), .8944 * Math.cos(a), i % 2 ? -.4472 : .4472]);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 96;
    const angle = t * Math.PI / 48;
    const lift = Math.round(Math.max(0, 1 - ((t % 48 - 14) / 9) ** 2));
    const c = Math.cos(angle), s = Math.sin(angle);
    const centers = panels.map(([u, v, w]) => [u * c + w * s, v, w * c - u * s]);
    leather.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ".") continue;
        const u = (x - 7) / 7.5, v = (y - 7) / 7.5;
        const w = Math.sqrt(Math.max(0, 1 - u*u - v*v));
        let ink = row[x];
        for (const [a, b, depth] of centers) {
          const facing = a * u + b * v + depth * w;
            if (facing < .916) continue;
            const phi = Math.atan2(v - b, u - a);
            const edge = .942 + .01 * Math.sin(5 * phi);
            if (facing > edge) {
            ink = "a";
            break;
          }
        }
        dot(x, y + 1 - lift, ink);
      }
    });
    return canvas;
  };
})();
return soccerball_8bit;
},
function(){
const baseball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffcf0", C: "#f1e8dc", A: "#cdc5c6", E: "#d12434",
    R: "#fc444b", M: "#94273a"
  };
  const cover = [
    ".....WWWWWWW.....",
    "....WWWWWWWWW....",
    "..WWWWWWWWWWWWW..",
    "..WWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWWC.",
    "WWWWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWWWWC",
    "WWWWWWWWWWWWWWWCC",
    "WWWWWWWWWWWWWWWCC",
    "WWWWWWWWWWWWWWCCA",
    ".WWWWWWWWWWWWCCA.",
    "..WWWWWWWWWCCCA..",
    "..CWWWWWWCCCAAA..",
    "....CCCCCCAAA....",
    ".....CAAAAAA....."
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
    const t = frame % 60;
    const phase = Math.max(0, Math.min(1, (t - 4) / 42));
    const angle = Math.PI * (1 - Math.cos(phase * Math.PI));
    const c = Math.cos(angle), s = Math.sin(angle);
    paint(cover, 0, 0);
    for (const side of [-1, 1]) {
      let lastX, lastY;
      for (let v = -5; v <= 5; v++) {
        const u = side * (3.1 + .078 * v * v);
        const x = 8 + Math.round(c * u - s * v);
        const y = 8 + Math.round(s * u + c * v);
        if (v > -5) line(lastX, lastY, x, y, "E");
        if (v % 2 === 0) {
          dot(x + Math.round(c * side), y + Math.round(s * side), "R");
          dot(x - Math.round(c * side - .6 * s), y - Math.round(s * side + .6 * c), "M");
        }
        lastX = x;
        lastY = y;
      }
    }
    return canvas;
  };
})();
return baseball_8bit;
},
function(){
const baseballbat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd790", F: "#ffe6a9", T: "#efa85a", O: "#c36b32",
    J: "#9c4926"
  };
  const bat = [
    ".............III.",
    "...........IIFITT",
    "..........IFFITTO",
    ".........IFIITOOO",
    "........IIITTOOJ.",
    ".......IITTOOJ...",
    "......IITTOOJ....",
    "......ITOOJ......",
    ".....ITOOJ.......",
    "....OJOJ.........",
    "...OOJJ..........",
    "..OOJJ...........",
    ".IOJJ............",
    "IOOJ.............",
    "OTTO.............",
    ".OOJ.............",
    "..J.............."
  ];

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
    const t = frame % 48;
    const swing = pulse(t, 7, 19, 21, 35);
    bat.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const drop = Math.round(Math.max(0, x - 2) * .135 * swing);
        dot(x, y + drop, row[x]);
      }
    });
    return canvas;
  };
})();
return baseballbat_8bit;
},
function(){
const fieldglove_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca6328", J: "#914020", T: "#f59641", I: "#ffe19c",
    H: "#642627"
  };
  const palm = [
    "....OOOOOO...",
    "..OOOOOOOOO..",
    ".OOOOOOOOOOO.",
    "OOOJJJJJJJJOO",
    "OOOJJJJJJJJOO",
    "JOOJJJJJJJJOO",
    ".JOOJJJJJJOO.",
    ".JJOOTTTTOOJ.",
    "..JJHOOOHJJ..",
    "....JJJJJ...."
  ];
  const fingers = [
    "........TT.",
    ".....TO.TTO",
    "..TO.TTOITO",
    "..TTOITOHOO",
    ".TITOHOJHOO",
    "TOHOOHOOHOJ",
    "ITOJOHOOHJ.",
    "OOHJOHJH...",
    "JOJHOJ.....",
    ".JOOJ......",
    "..JJ......."
  ];
  const web = [
    ".OTO.",
    "TOJTO",
    "OHTHO",
    "JTOJO",
    "OHTHT",
    "OTOT.",
    ".JJ.."
  ];
  const thumb = [
    "......T.",
    ".....TIO",
    "....TTOO",
    "....OHOJ",
    "...TOOJ.",
    "..TTOOJ.",
    ".TTOOJJ.",
    "OOOJJ...",
    ".JJ....."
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
    const t = frame % 48;
    const squeeze = pulse(t, 6, 16, 21, 34);
    bend(palm, 1, 7, j => -Math.max(0, 5 - j) * .24 * squeeze);
    bend(web, 10, 2, j => squeeze * (j - 7) * .17);
    bend(fingers, 0, 0, j => squeeze * (12 - j) * .14);
    bend(thumb, 9, 4, j => squeeze * (j - 10) * .32);
    return canvas;
  };
})();
return fieldglove_8bit;
},
function(){
const tennisracket_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#128fea", d: "#48d4fc", C: "#dbf1ff", A: "#99bce6",
    B: "#4a537e", b: "#1957b7", W: "#fffef9"
  };
  const handle = [
    "......c....",
    ".....cd....",
    ".....c....c",
    ".....c...cb",
    "....cd.ccb.",
    "....dccc...",
    "...CA......",
    "..AB.......",
    ".AB........",
    "AB........."
  ];
  const rim = [
    "....dccb..",
    "..cdd..cb.",
    ".dC.....cb",
    ".c......cb",
    "dc......cb",
    "cb......cb",
    "cb.....cb.",
    ".bc...cb..",
    ".bccccb...",
    "..bbb....."
  ];
  const strings = [
    "....W.W.",
    "..WWWWWW",
    "..W.W.W.",
    ".WWWWWWW",
    "..W.W.W.",
    ".WWWWWW.",
    "..W.W.W.",
    "..WWWW.."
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
    const t = frame % 48;
    const turn = Math.sin(t * Math.PI / 24);
    const vibration = Math.round(.98 * Math.sin(t * Math.PI / 3) * pulse(t, 4, 8, 12, 22));
    const skew = j => (10 - j) * turn * .086;
    paint(handle, 0, 7);
    bend(strings, 6, 1, j => skew(j + 1) + vibration * Math.max(0, 1 - ((j - 3) / 3) ** 2));
    bend(rim, 6, 0, skew);
    return canvas;
  };
})();
return tennisracket_8bit;
}
]);
