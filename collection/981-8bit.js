window.pixelBatch("981-8bit",[
function(){
const helmet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#fffef9", A: "#abc2df", B: "#515778",
    K: "#21172c", S: "#778bb2", D: "#35314b"
  };
  const helm = [
    "......CCCCC.....",
    "....CCCWWWCCC...",
    "...CCWWCCCCCCC..",
    "..ACWCCCCCCCCCA.",
    ".ACCCCCCCCCAAAAB",
    ".ACCCCCCAAAAAABB",
    "AACCCCCCAAKKKKKK",
    "AACCCCCAKKKKKKKK",
    "AACCCCCKKKKKKKKK",
    "AACCACCKKKKKKKKK",
    "SAAAAAAKKKKKKKKK",
    "SAAAAAAADDDDDDDK",
    ".SAAAAAADDDDDDD.",
    "SSSAAAAASDDDDD..",
    "SSSSSSSSSSSS....",
    "..BBBBBSSSB.....",
    "......BBB......."
  ];
  const visor = [
    "........AAAAA",
    "..SSAAAAAAAAS",
    ".SAAKKKKKKKK.",
    ".SSKKKKKKKKK.",
    "..SCCCCCCCCCA",
    "..SAAKAKAKASA",
    "...SAKAKAKAS.",
    "....SAAAAAS..",
    ".....SSSSS..."
  ];
  const half = [
    "..........AAA",
    ".......AAAAAS",
    "...SAAAKKKKK.",
    ".SAAKKKKKKKK.",
    ".SSKKKKCCCCCA",
    "..SCCCCKAKASA",
    "...SAKAKAKAS.",
    "....SKAAAAS..",
    ".....SSSSS..."
  ];
  const open = [
    ".........AAA",
    "......AAAKK.",
    "....AAKKKKKC",
    "..AAKKKKCCCA",
    ".SSKKCCCAKAS",
    "..SCCAKAKAS.",
    "...SAKAKAS..",
    "....SAAAS...",
    ".....SSS...."
  ];
  const pivot = [
    ".A.",
    "CBA",
    ".S."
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
    const t = frame % 64;
    const lift = pulse(t, 6, 16, 29, 43);
    paint(helm, 0, 0);
    if (lift < .3) paint(visor, 4, 5);
    else if (lift < .72) paint(half, 4, 4);
    else paint(open, 4, 3);
    paint(pivot, 4, 6);
    return canvas;
  };
})();
return helmet_8bit;
},
function(){
const breastplate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#515778", A: "#abc2df", C: "#daefff", D: "#35314b",
    S: "#778bb2", W: "#fffef9"
  };
  const plate = [
    "....BB.....BB....",
    "..ACCBA...ABCCA..",
    ".CCCAABBBBBAACCC.",
    "ACCAABCCDASBAACCA",
    "ASSSBCCCWASSBSSSA",
    "BBBBCCCCWASSABBBB",
    "...ACCCCWASSA....",
    "...ACCCCWASSA....",
    "...AAACCWASSB....",
    "....AASSWASB.....",
    "....BBBBBBBB.....",
    "...ACAAACAASA....",
    "...BBBBBBBBBB....",
    "...ACCADDAASA....",
    "...BBB.....BB...."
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
    const t = frame % 64;
    paint(plate, 0, 1);
    if (t >= 6 && t < 44) {
      const line = Math.round((t - 6) * .59 - 1);
      plate.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const d = i + Math.round((1 + j) / 2) - line;
          if ("ACSB".includes(row[i]) && (d === 0 || d === 2)) dot(i, j + 1, "W");
        }
      });
    }
    return canvas;
  };
})();
return breastplate_8bit;
},
function(){
const boot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", O: "#c36b32", J: "#9c4926", K: "#281725"
  };
  const boot = [
    "TTTTTTTTTO......",
    "OOOOOOOOOJ......",
    "JJJJJJJJJJ......",
    ".JOTTOOOJ.......",
    ".JOTTOOOJ.......",
    ".JOTTOOOJ.......",
    ".JOTOOOJJ.......",
    ".JOOOOOOJ.......",
    ".JJJJJJJJJ......",
    ".JOOOOOOJJOOO...",
    ".JJOOOJOOOTTTTO.",
    ".JJJJJJOOOOOOOOO",
    ".JJJJJJJOOOOOOOJ",
    ".KKKKKKKKKKKKKKK",
    ".KKKK..KKKKKKKK."
  ];
  const rock = [
    "..TTTTT.........",
    "..OOOOOTTTTO....",
    "..JJJJJOOOOJ....",
    "...JOTTOJJJJ....",
    "...JOTTOOOJ.....",
    "...JOTOOOJJ.....",
    "..JOOOOOOJJ.....",
    "..JJJJJJJJJ.....",
    "..JOOOOOOJJ.....",
    "..JJOOOJOOJ.....",
    ".JJJJJJOOOOOO...",
    ".JJJJJJJOOOTTTO.",
    ".KKKKJJJJJOOOOOO",
    ".KKKKKKJJJJOOOOJ",
    "......KKKKJJJJJJ",
    ".........KKKKKKK",
    "...........KKKK."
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
    const lift = pulse(t, 3, 11, 14, 22) + .58 * pulse(t, 23, 29, 30, 36);
    if (lift > .74) paint(rock, 0, 0);
    else if (lift > .26) {
      dot(7, 8, "O");
      boot.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          dot(i + (j < 7 ? 1 : 0), j + (i < 7 ? 1 : 2), row[i]);
        }
      });
    }
    else paint(boot, 0, 2);
    return canvas;
  };
})();
return boot_8bit;
},
function(){
const glove_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", T: "#e99147", J: "#9c4926", I: "#ffc779"
  };
  const palm = [
    ".OOOTTTTOOOO.....",
    ".OOOTTTTTOOO..TT.",
    ".OTTTTTTTOOO.TTOO",
    ".OTTTTTTTOOOTTOOO",
    ".OTTTTTTTJJOOOJO.",
    ".OOTTTTJJOOOOOJ..",
    "..OOTOOOOOOOOJ...",
    "...OOOOOOOOJJ....",
    "....JJJJJJJ......"
  ];
  const cuff = [
    "TTTTTTTTTT",
    "OOOOOOOJOO",
    "JJJJJJJJJJ"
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
    const t = frame % 64;
    paint(palm, 0, 6);
    [5, 7, 8, 7].forEach((height, i) => {
      const curl = pulse(t, 3 + i * 3, 10 + i * 3, 24 + i * 3, 33 + i * 3);
      const h = Math.round(height * (1 - .38 * curl));
      const x = 1 + i * 3, y = 8 - h;
      dot(x, y, "T", 2, h);
      dot(x + 1, y + 1, "O", 1, h - 1);
      if (curl > .28) {
        dot(x, y, "I");
        dot(x, y + 2, "J", 2);
      }
    });
    paint(cuff, 2, 14);
    return canvas;
  };
})();
return glove_8bit;
},
function(){
const cloak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd142f", R: "#f53342", M: "#811028", G: "#ffbd22",
    Y: "#ffed79"
  };
  const cloth = [
    ".......EEEEEE....",
    "......RREEEMEE...",
    ".....RRREMEMER...",
    ".....RRRMMRMERR..",
    "....RRRMMRRMERR..",
    "....RRRMMRRMERR..",
    "....RRMMRRRRMER..",
    "...RRRMMRRRRMERR.",
    "...RRMMRRRRRMERR.",
    "...RRMMRRRREMMER.",
    "..RRMMERRRREMMERR",
    ".RRMMERRRREMMERRR",
    ".EEMMERRRREEMMEEE",
    "..EMMEERRRE.MMM..",
    ".....EEEE........"
  ];
  const collar = [
    "...MMMM....",
    ".REEMMMMRE.",
    "RRRRRMMRRER",
    ".MRREEEEEM.",
    "...MMMG...."
  ];
  const clasp = [
    "YG",
    "GG"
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    for (let y = 1; y < 17; y++) {
      const amplitude = Math.max(0, y - 3) / 13;
      const dx = Math.round(amplitude * (.59 * Math.sin(a - y * .29) - .62));
      for (let x = 0; x < 17; x++) {
        const dy = Math.round(amplitude * .8 * Math.sin(x * .42 + a * 2));
        const ink = cloth[y - dy - 1]?.[x];
        if (ink) dot(x + dx, y, ink);
      }
    }
    paint(collar, 5, 0);
    paint(clasp, 10, 3);
    return canvas;
  };
})();
return cloak_8bit;
},
function(){
const belt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", J: "#9c4926", H: "#703422", T: "#e99147",
    K: "#281725", I: "#ffc779", G: "#ffbd26", Y: "#ffef7d",
    W: "#fffefd"
  };
  const belt = [
    ".....OOOOOOO.....",
    "...OOJJJJJJJOO...",
    ".OOJJJJJJJJJJJOO.",
    ".OJJJHHHHHHHJJJO.",
    "OJJHH.......HHJJO",
    "OJH...........HJO",
    "JOOTTT........OOJ",
    "OOOOTTTTTTTTTTOOJ",
    "JOOOOOOOOOOOOOOOJ",
    ".JOOOOOOOOOOOOJJ.",
    "..JJOOOOOOOOJJJ..",
    "....JJJJJJJJJ...."
  ];
  const tail = [
    "TTTTTTT..",
    "OOOOOOOO.",
    "OOOKOKOKO",
    "OOOOOOOO.",
    "JJJJJJJ.."
  ];
  const loop = [
    "IT",
    "TO",
    "TO",
    "TO",
    "TO",
    "JJ"
  ];
  const buckle = [
    "GGGGGG",
    "Y....G",
    "Y....G",
    "YGGG.G",
    "G....G",
    "GGGGGG"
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
    const sway = Math.sin(t * Math.PI / 30);
    paint(belt, 0, 2);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(8 + i, 9 + j + Math.round(Math.max(0, i - 2) * .183 * sway), row[i]);
      }
    });
    paint(loop, 9, 8);
    paint(buckle, 3, 8);
    if (t >= 12 && t < 29) dot(3 + Math.round((t - 12) * .31), 8, "W");
    return canvas;
  };
})();
return belt_8bit;
},
function(){
const arrow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", B: "#515778", T: "#e79842",
    O: "#b16126", W: "#fffef9"
  };
  const arrow = [
    "..............C",
    "...........CCCA",
    ".........CCCAB.",
    "........CCCABB.",
    ".........TABB..",
    "........TO.BB..",
    ".......TO...B..",
    "....W.TO.......",
    "...WWTO........",
    "..WWTO.........",
    ".WWTOCCC.......",
    ".WTOCCC........",
    ".TOCCC.........",
    "TOCCC..........",
    "O.............."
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
    const flight = pulse(t, 4, 10, 14, 27);
    const advance = Math.round(2 * flight);
    paint(arrow, advance, 2 - advance);
    return canvas;
  };
})();
return arrow_8bit;
},
function(){
const ring_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", G: "#ffbd19", O: "#db7510", W: "#fffeff"
  };
  const ring = [
    ".....YYYYYYY.....",
    "...YYGGGGGGGYY...",
    "..YGGOOOOOOOGGY..",
    ".YGOOGGGGGGGOOGY.",
    "YGOOG.......GOOGY",
    "YGO...........OGY",
    "YG.............GY",
    "GGG...........GGG",
    "OGYY.........YYGO",
    ".OGGYYYYYYYYYGGO.",
    "..OGGGGGGGGGGGO..",
    "...OOGGGGGGGOO...",
    ".....OOOOOOO....."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(ring, 0, 2);
    const theta = t * Math.PI / 32 - 2.4;
    for (let i = 7; i >= 0; i--) {
      const a = theta - .052 * i;
      const x = 8 + Math.round(7 * Math.cos(a));
      const y = 7 + Math.round(4.6 * Math.sin(a));
      dot(x, y, i < 5 ? "W" : "Y");
    }
    const r = pulse(t, 30, 36, 38, 44);
    if (r > .46) spark(8 + Math.round(7 * Math.cos(theta)), 7 + Math.round(4.6 * Math.sin(theta)));
    return canvas;
  };
})();
return ring_8bit;
},
function(){
const necklace_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd19", Y: "#ffeb67", c: "#148af0", d: "#3dcfff",
    W: "#fffeff", b: "#184bcc"
  };
  const chain = [
    "G...............G",
    "Y...............Y",
    "G...............G",
    ".G.............G.",
    ".Y.............Y.",
    "..G...........G..",
    "..YG.........GY..",
    "....Y.......Y....",
    ".....GG...GG.....",
    ".......YGY......."
  ];
  const stone = [
    "..G..",
    ".GYG.",
    "..G..",
    ".GcG.",
    ".GdG.",
    "GWdcG",
    "GdcbG",
    ".GGG."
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
    const swing = Math.sin(t * Math.PI / 32);
    const dx = Math.round(1.14 * swing);
    bend(chain, 0, 0, j => j >= 4 ? dx : 0);
    paint(stone, 6 + dx, 9 - Math.round(.6 * swing * swing));
    return canvas;
  };
})();
return necklace_8bit;
},
function(){
const key_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", W: "#fffef9"
  };
  const key = [
    "............CC.",
    "...........CCA.",
    "..........CCCAA",
    ".........CCA.AA",
    "........CCA..AA",
    ".......CCA.....",
    "......CCAA.....",
    ".....CCA.AA....",
    "..CCCCA..AA....",
    ".CCCAAA........",
    "CCA..ACA.......",
    "CA....CA.......",
    "CA....CA.......",
    "CA....CA.......",
    "CC...ACA.......",
    ".ACCCCA........",
    "..AAAA........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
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
    const sway = Math.sin(phase);
    const drift = y => Math.round((8 - y) * .092 * sway);
    bend(key, 1, 0, drift);
    for (const [x, y, start] of [[15, 4, 6], [11, 8, 16]]) {
      const r = pulse(t, start, start + 5, start + 6, start + 12);
      if (r > .5) spark(x + drift(y), y);
      else if (r) dot(x + drift(y), y, "W");
    }
    return canvas;
  };
})();
return key_plain_8bit;
}
]);
