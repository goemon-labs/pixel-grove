window.pixelBatch("931-8bit",[
function(){
const mountain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#c8e6ff", A: "#98b7d6", B: "#545d84",
    S: "#758eb1"
  };
  const peak = [
    "........W........",
    ".......WWC.......",
    ".......WWC.......",
    "......WWWCC......",
    "......WWCCC......",
    ".....WWCCACB.....",
    "....WWACCABCC....",
    "....CAACBBBBC....",
    "...AASACBBBSBB...",
    "..AASSSBBBBSSBB..",
    "..AASSSSBBBBSBB..",
    ".ASSSSSBBBBBBBSB.",
    "ASSSSSBBBBBBBBBSB",
    "SSSBBBBBBBBBBBBBB"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(peak, 0, 1);
    if (t > 6 && t < 30) {
      const u = t - 6;
      const k = Math.sin(u * Math.PI / 24);
      const x = 6 + Math.round(u * .19);
      const y = 6 - Math.round(1.25 * k);
      if (k > .71) spark(x, y, "A");
      if (k > .2) dot(x, y, "W");
      if (k > .9) dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return mountain_8bit;
},
function(){
const hill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#93dc3e", Y: "#cbf875", U: "#46b737", N: "#167c3a"
  };
  const mound = [
    "......LLLLL......",
    ".....LYYLLLU.....",
    "....LYYLLLLUU....",
    "...LYLLLLLLLUN...",
    "..LLLLLLLLUUUUN..",
    "..LLLLLLLUUUUUN..",
    ".LLLLLUUUUUUUUNN.",
    ".LLLUUUUUUUNNNNN.",
    "LLUUUUUUUNNNNNNNN",
    ".UUUUNNNNNNNNNNN.",
    "...NNN..NNNNNN..."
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
    const wind = t * Math.PI / 28;
    paint(mound, 0, 4);
    for (const [x, y, phase] of [[2, 10, 6], [4, 7, 14], [7, 5, 22], [10, 5, 33], [13, 8, 42], [15, 11, 48]]) {
      const sway = Math.sin(2 * wind - phase * .16) + .6 * Math.sin(wind - phase * .12);
      const dx = Math.round(.63 * sway);
      dot(x, y - 1, "U");
      dot(x + dx, y - 2, x > 10 ? "N" : "L");
      dot(x - 1, y - 1, x > 10 ? "U" : "Y");
    }
    return canvas;
  };
})();
return hill_8bit;
},
function(){
const cave_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#a9a3a0", S: "#7d7482", B: "#54485a", D: "#342839",
    K: "#1a1526", d: "#64ceff", n: "#bcf4ff"
  };
  const cave = [
    "......AAAAA......",
    ".....ASSSSSB.....",
    "...AABSSSSSBAA...",
    "..ASSBBBBBBSSSB..",
    "..SSSBDDDDDSSSB..",
    ".ASSBDDKKDDDBBBB.",
    ".SBBDDKKKKKDBSSB.",
    ".BBBDKKKKKKKDBBB.",
    "ASSBDKKKKKKKDBBSB",
    "SSBDKKKKKKKKKDSSB",
    "BBBDKKKKKKKKKDBBB",
    "ASBDKKKKKKKKKDBSA",
    "SSBDKKKKKKKKKDBSS",
    "BBBDKKKKKKKKKDBBB"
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
    paint(cave, 0, 1);
    if (t < 22) {
      const r = Math.round(2 * pulse(t, 2, 17, 22, 24));
      if (r) dot(8, 6, "d", 1, r);
      if (r === 2) dot(8, 6, "n");
    } else if (t < 32) {
      const y = 6 + Math.round(.071 * (t - 22) ** 2);
      dot(8, y, "n");
      dot(8, y + 1, "d");
    } else if (t < 40) {
      const w = t - 31;
      const x = Math.ceil(w / 3);
      dot(8 - x, 13, "d");
      dot(8 + x, 13, "d");
      if (w < 5) {
        dot(8 - x - 1, 12 - w % 2, "n");
        dot(8 + x + 1, 12 - w % 2, "n");
      }
    }
    return canvas;
  };
})();
return cave_8bit;
},
function(){
const pond_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#b86d35", X: "#49decc", d: "#38d3ed", c: "#1999e9",
    b: "#1061bd", n: "#a4f7ff", W: "#fffefd"
  };
  const shore = [
    "......OOOOO......",
    "....OOXXXXXOO....",
    "...OXXdccccdXO...",
    ".OOXdccccbccdXOO.",
    "OXddcccbbbbccddXO",
    "OXccccbbbbbbbbcdO",
    "OdccbbbbbbbbbccXO",
    "OXddcccccbbccdXO.",
    ".OXXddcccccddXO..",
    "..OOXXXdddddXO...",
    "....OOOXXXXXO....",
    ".......OOOOO....."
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
    paint(shore, 0, 2);
    function ripple(x, step) {
      if (step > 22) return;
      const rx = Math.floor((1 + step) / 6);
      const shade = step > 14 ? "d" : "n";
      for (let i = -rx; i <= rx; i++) {
        const dy = Math.round(.45 * Math.sqrt(rx * rx - i * i));
        if (step < 16 || i < -1) dot(x + i, 7 - dy, shade);
        if (step < 13 || i > 0) dot(x + i, 7 + dy, i === 1 && step < 14 ? "W" : shade);
      }
    }
    ripple(6, t);
    ripple(11, (t + 33) % 60);
    return canvas;
  };
})();
return pond_8bit;
},
function(){
const stream_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#cf883d", X: "#47cada", c: "#1498e6", b: "#1372d7",
    n: "#9becff", W: "#fffefd", d: "#3fccea"
  };
  const river = [
    "........OXcbbXO..",
    ".......OXcbbcXO..",
    ".....OXcbbbcXO...",
    "....OXcbbbcXO....",
    "..OXccbbbbXO.....",
    ".OXcbbbbcXO......",
    "OXccbbbbcXO......",
    "OXcbbbbbcXO......",
    "OXcbbbbbbcXO.....",
    ".OXcbbbbbbcXO....",
    "..OXcbbbbbbccXO..",
    "...OXcbbbbbbccXO.",
    "....OXcbbbbbbcXXO",
    ".....OXccbbbbbcXO",
    ".....OXccbbbbbcXO",
    "....OXccbbbbbbcXO",
    "...OXccbbbbbbccXO"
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
    const t = frame % 52;
    paint(river, 0, 0);
    for (let i = 0; i < 6; i++) {
      const step = (t + i * 9) % 52;
      if (step < 1 || step > 48) continue;
      const y = Math.floor(step / 3);
      const row = river[y];
      const mid = (row.indexOf("X") + row.lastIndexOf("X")) / 2;
      const x = Math.round(mid + (i % 3 - 1) * (.36 + step * .027));
      const w = step > 24 ? 2 : 1;
      const bright = i % 2 ? "n" : "W";
      dot(x - w + 1, y, bright, w);
      if (step > 10 && step < 47) dot(x + 1, y + 1, "d");
    }
    return canvas;
  };
})();
return stream_8bit;
},
function(){
const island_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#24aac5", z: "#69e0e2", W: "#fffefd", L: "#9ddc4a",
    I: "#ffdb78", U: "#57b638", F: "#fff1b5", N: "#237b38"
  };
  const foam = [
    "......XXXXX......",
    "....XXzzzzzXX....",
    "...XzWWWWWWWzX...",
    ".XXWWWWWWWWWWWXX.",
    "XzWWWWWWWWWWWWWzX",
    "zWWWWWWWWWWWWWWWz",
    "zWWWWWWWWWWWWWWWz",
    "XzWWWWWWWWWWWWWzX",
    ".XzzWWWWWWWWWzzX.",
    "...XzzWWWWWzzX...",
    ".....XXXXXXX....."
  ];
  const isle = [
    ".....LLL.....",
    "...ILLLLLU...",
    "..ILLLLUUUI..",
    ".ILLLUUUUUUI.",
    "FIUUNUUUNNNIF",
    "FIFNNNNNIIIFI",
    ".IIFFIIIIIII.",
    "...IIIIIII..."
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
    const t = frame % 56;
    const tide = Math.sin(t * Math.PI / 28);
    stretch(foam, 8, 5, .958 + .042 * tide, 1 + .058 * tide, 8, 8);
    paint(isle, 2, 4);
    const lap = Math.round(.65 * tide);
    dot(4, 11 + lap, "W");
    dot(10, 12 + lap, "W", 2);
    dot(14 + lap, 9, "W");
    return canvas;
  };
})();
return island_8bit;
},
function(){
const cliff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#9ade48", U: "#5fba37", N: "#2a8037", J: "#885442",
    O: "#ac7350", H: "#624138"
  };
  const rock = [
    ".....LLLLLLLLLL.",
    "...LLLLLLLLLLLLU",
    "..LLLLLLLLLLLUUU",
    ".UUUUUUUUUUUUNNN",
    ".UUUNNNUNNNNNNJJ",
    "..NOOOJHNOOJHJJJ",
    "..JOOOJHJOJJHJJO",
    "..JOOJJHJOJJHOJO",
    "..JOOJHJJOOJHOJO",
    ".JOOJJHJJOOHJJJO",
    ".JOOJHHJOOJHJJHJ",
    "JOOJJHJOOJJHHJHJ",
    "JJJJJHJJJJJHJHHJ",
    "JJJJHHJJJJHHHHHH",
    ".HHH..HHHH..HHH."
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
    paint(rock, 0, 2);
    for (const [x, y, phase] of [[3, 4, 10], [6, 3, 18], [10, 3, 31], [13, 2, 41]]) {
      const sway = Math.round(.87 * Math.sin(t * Math.PI / 24 - phase * .2));
      dot(x - 1, y - 1, "U");
      dot(x, y - 1, "L");
      dot(x + sway, y - 2, "L");
    }
    return canvas;
  };
})();
return cliff_8bit;
},
function(){
const dune_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffda67", F: "#fff5be", I: "#ffe78f", T: "#e78a2c",
    G: "#ffb338", O: "#c56621", W: "#fffefd"
  };
  const sand = [
    "..........YY.....",
    "........YFFIT....",
    ".......YFFYITT...",
    "......YFYYITTT...",
    ".....YFYYITTTTT..",
    "....YFYYYITTTTT..",
    "...YFYYYITTTTGTT.",
    "..YYYGYYITTTTTTT.",
    ".YYGGGGGIITTGGTTT",
    "YGGGYYGGGITTTTTTT",
    "GGGGGGGGGGTTOOOO.",
    "..GGG..GGGTT....."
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
    paint(sand, 0, 3);
    for (const offset of [0, 19, 40]) {
      const k = (t + offset) % 60;
      if (k > 19) continue;
      const x = 5 + Math.round(k / 3);
      const y = 5 - Math.round(3.4 * Math.sin(k * Math.PI / 40));
      dot(x, y, k < 8 ? "I" : "F", k < 14 ? 2 : 1);
      if (k > 7 && k < 18) dot(x - 2, y + 1, "W");
    }
    return canvas;
  };
})();
return dune_8bit;
},
function(){
const stonepath_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#cebfaf", B: "#635669", S: "#928797", A: "#ada4a2",
    W: "#fff4d1"
  };
  const path = [
    "....CCSBAABCS....",
    "....BBBBBBBBB....",
    "...ACABCSSBSAA...",
    "...BBBBBBBBBBB...",
    "..CCABSCCBAABCC..",
    "..SSSBSSSBAABSS..",
    "..BBBBBBBBBBBBB..",
    ".CCABACSSBCCABAA.",
    ".SSSBSSSSBSSSBSS.",
    ".BBBBBBBBBBBBBBB.",
    "CSBCCAABCCSSBCCAA",
    "SSBSSSSBSSSSBSSSS",
    "BBBBBBBBBBBBBBBBB",
    "ACCSBCCSSBCCSBCCA",
    "AASSBSSSSBAAABASS",
    "SSSSBSSSSBSSSBSSS",
    ".BB..BBB..BB..BB."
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
    paint(path, 0, 0);
    [0, 2, 4, 7, 10, 13].forEach((y, k) => {
      const elapsed = t - k * 5;
      if (elapsed < 0 || elapsed > 14) return;
      const x = Math.round((elapsed + 1) * 1.05);
      for (let i = x - 2; i <= x + 2; i++) {
        if (path[y][i] === "C") dot(i, y, "W");
      }
    });
    return canvas;
  };
})();
return stonepath_8bit;
},
function(){
const bridge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd886", O: "#b86431", T: "#e99545", J: "#904324",
    H: "#622924"
  };
  const back = [
    ".II...........II",
    ".OOTTTTTTTTTTTOO",
    ".OJ..J.....J..JO",
    ".OJ..J.....J..JO",
    ".OJ..J.....J..JO",
    ".OJ..J.....J..JO"
  ];
  const boards = [
    ".ITTJTTJTJTTJTTI.",
    ".TTTJTTJTJTTJTTT.",
    "TTTJTTJTTTJTTJTTT",
    "TTTJTTJTTTJTTJTTT",
    "TTJTTJTTTTTJTTJTT",
    "OTJTOJTOTOTJOTJTO",
    "OOJOOJOOOOOJOOJOO"
  ];
  const rail = [
    "..IIIIIIIIIIIII",
    ".....H.....H...",
    ".....H.....H..."
  ];
  const post = [
    "III",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "JOJ"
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
    const weight = pulse(t, 5, 15, 19, 29) + .62 * pulse(t, 31, 37, 39, 48);
    paint(back, 0, 2);
    dot(1, 12, "H", 15, 2);
    boards.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const dip = Math.round(1.04 * weight * Math.max(0, 1 - ((x - 8) / 7) ** 2));
        dot(x, 5 + j + dip, row[x]);
      }
    });
    paint(rail, 0, 9);
    paint(post, 0, 8);
    paint(post, 14, 8);
    return canvas;
  };
})();
return bridge_8bit;
}
]);
