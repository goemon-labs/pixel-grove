window.pixelBatch("1011-8bit",[
function(){
const school_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43a41", F: "#ffeac3", W: "#fffefc", I: "#f5c78b",
    c: "#229bed", O: "#ce7546", H: "#7d3b22", G: "#ffbf2f",
    K: "#271927"
  };
  const school = [
    "........R........",
    ".......RRR.......",
    "......RRFRR......",
    ".....RRWWWRR.....",
    "RRRRRRWWWWWRRRRRR",
    "IIIIIFWWWWWFIIIII",
    "IIIIIFWWWWWFIIIII",
    "IIIIIIFWWWFIIIIII",
    "FFFFFRRRRRRRFFFFF",
    "IIIIIFccFccFIIIII",
    "IIIIIFOOHOOFIIIII",
    "IIIIIFOGHGOFIIIII",
    "IIIIIFOOHOOFIIIII",
    "HHHHHHHHHHHHHHHHH"
  ];
  const glass = [
    "cc.cc.......cc.cc",
    "cc.cc.......cc.cc",
    ".................",
    "......cc.cc......",
    "cc.cc.......cc.cc",
    "cc.cc.......cc.cc"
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
    const t = frame % 72;
    paint(school, 0, 1);
    paint(glass, 0, 7);
    if (t < 31) {
      const focus = 2 + Math.round(t * .59);
      glass.forEach((row, j) => {
        const x = focus - Math.round((j + 2) / 2);
        if (row[x] === "c") dot(x, 7 + j, "W");
      });
    }
    const theta = Math.floor(t / 3) * Math.PI / 12;
    dot(9, 6, "H");
    line(8, 6, 8 + Math.round(1.65 * Math.sin(theta)), 6 - Math.round(1.65 * Math.cos(theta)), "K");
    return canvas;
  };
})();
return school_8bit;
},
function(){
const hospital_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#24d3b3", W: "#fffef9", Z: "#058884", C: "#daefff",
    d: "#60daff", c: "#309ce6", G: "#ffbf2f", a: "#1a436c",
    A: "#abc2df", z: "#9affdf"
  };
  const building = [
    ".....XXXXXXX.....",
    ".....WWWWWWW.....",
    ".....WWWZWWW.....",
    ".....WWWZWWW.....",
    "ZZZZZWZZZZZWZZZZZ",
    "CCCCCWWWZWWWCCCCC",
    "WddWWWWWZWWWWddWW",
    "WccWWdcWcWcdWccWW",
    "WWWWWCCCCCCCWWWWW",
    "WddWWWWWWWWWWddWW",
    "WccWXXXXGXXXXWccW",
    "WWWWWCaaaaaCWWWWW",
    "WddWWCaaaaaCWddWW",
    "WccWWCaaaaaCWccWW",
    "CCCCCCaaaaaCCCCCC",
    "AAAAAAAAAAAAAAAAA"
  ];
  const left = [
    "dd",
    "dc",
    "dc",
    "dc"
  ];
  const right = [
    "dd",
    "cd",
    "cd",
    "cd"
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
    paint(building, 0, 0);
    const open = Math.round(2 * pulse(t, 5, 15, 29, 42));
    paint(left, 6 - open, 11);
    paint(right, 9 + open, 11);
    dot(4, 11, "W", 1, 4);
    dot(5, 11, "C", 1, 4);
    dot(11, 11, "C", 1, 4);
    dot(12, 11, "W", 1, 4);
    if (open) dot(8, 10, "z");
    return canvas;
  };
})();
return hospital_8bit;
},
function(){
const apartment_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#595775", J: "#ae5530", H: "#7d3b22", I: "#f5c78b",
    d: "#5cdcff", c: "#229bed", F: "#ffeac3", Y: "#fff28a"
  };
  const block = [
    "...........BBBB",
    "BBBBBBBBBBBBJJJ",
    "HHHHHHHHHHHJIIJ",
    "IddJddJddIIJddJ",
    "IccJccJccIIJccJ",
    "FFFFFFFFFFFJIIJ",
    "IddJddJddIIJddJ",
    "IccJccJccIIJccJ",
    "FFFFFFFFFFFJIIJ",
    "IddJddJddIIJddJ",
    "IccJccJccIIJccJ",
    "FFFFFFFFFFFJIIJ",
    "IddJddJddIIJddJ",
    "IccJccJccIIJccJ",
    "FFFFFFFFFFFJccJ",
    "HHHHHHHHHHHJccJ",
    "BBBBBBBBBBBBBBB"
  ];
  const lit = [
    "YY",
    "YY"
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
    const t = frame % 84;
    paint(block, 1, 0);
    const rooms = [[2, 0], [0, 2], [1, 1], [2, 3], [0, 0], [1, 3], [2, 2], [0, 1]];
    rooms.forEach(([col, row], i) => {
      if (t >= 4 + i * 5 && t < 45 + i * 5) paint(lit, 2 + 3 * col, 3 + 3 * row);
    });
    return canvas;
  };
})();
return apartment_8bit;
},
function(){
const officetower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#9dbae5", C: "#deefff", B: "#32365d", D: "#18203d",
    b: "#144399", c: "#1975c7", d: "#41bdf5", W: "#fffefd"
  };
  const tower = [
    "....AAAAAAA.",
    "...ACCCCCCCB",
    "..CCCCCCCCBB",
    "BBBBBBBBBBBB",
    "ADDDDDDDDBbb",
    "ADDDDDDDDBcc",
    "ADDDDDDDDBbb",
    "ADDDDDDDDBcc",
    "ADDDDDDDDBbb",
    "ADDDDDDDDBcc",
    "ADDDDDDDDBbb",
    "ADDDDDDDDBcc",
    "ADDDDDDDDBbb",
    "ADDDDDDDDBcc",
    "ABccBBccBBBB",
    "ABccBBccBB..",
    "BBBBBBBBB..."
  ];
  const glass = [
    "dd.dd.dd",
    "cc.cc.cc",
    "........",
    "dd.dd.dd",
    "cc.cc.cc",
    "........",
    "dd.dd.dd",
    "cc.cc.cc",
    "........",
    "dd.dd.dd"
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
    paint(tower, 2, 0);
    paint(glass, 3, 4);
    if (t < 38) {
      const focus = 3 + Math.round(t * .39);
      glass.forEach((row, j) => {
        const x = focus - 3 - Math.round((4 + j) / 2);
        if (row[x] && row[x] !== ".") dot(3 + x, 4 + j, "W");
      });
    }
    return canvas;
  };
})();
return officetower_8bit;
},
function(){
const bank_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", A: "#abc2df", C: "#daefff", B: "#515778",
    G: "#ffc429", J: "#aa5626", O: "#ca7336", Y: "#ffef75"
  };
  const bank = [
    "........W........",
    "......WWWWW......",
    "....WWAACAAWW....",
    "..WWAABGGGBAAWW..",
    "WWAABBBAGABBBAAWW",
    "WWWWWWWWWWWWWWWWW",
    ".AAAAAAAAAAAAAAA.",
    ".WWAAWWJJJWWAAWW.",
    ".WWAAWWOOOWWAAWW.",
    ".WWAAWWOOOWWAAWW.",
    ".WWAAWWGOGWWAAWW.",
    ".WWAAWWOOOWWAAWW.",
    ".AAAAAAAAAAAAAAA.",
    ".WWWWWWWWWWWWWWW.",
    "AAAAAAAAAAAAAAAAA",
    "WWWWWWWWWWWWWWWWW"
  ];
  const seal = [
    ".G.",
    "GYG",
    ".G."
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
    const t = frame % 52;
    paint(bank, 0, 0);
    paint(seal, 7, 2);
    if (t >= 5 && t <= 17) {
      const x = Math.round((t - 5) / 3) - 1;
      seal.forEach((row, j) => {
        const i = x + 1 - j;
        if (row[i] && row[i] !== ".") dot(7 + i, 2 + j, "W");
      });
    }
    const first = pulse(t, 19, 23, 24, 28);
    const second = pulse(t, 27, 30, 31, 35);
    if (first > .72) spark(7, 10);
    else if (first) dot(7, 10, "Y");
    if (second > .72) spark(9, 10);
    else if (second) dot(9, 10, "Y");
    return canvas;
  };
})();
return bank_8bit;
},
function(){
const factory_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#595775", J: "#9e3928", O: "#cd5336", I: "#f5c78b",
    A: "#9dbbdb", c: "#229bed", S: "#797fa5", C: "#dcf1ff"
  };
  const plant = [
    ".BBB.............",
    ".JOJ.............",
    ".III..BBB........",
    ".JOJ..JOJ........",
    ".JOJ..JOJ........",
    ".JOAA.JOJ.AA...AA",
    ".JABBOJOJABB..ABB",
    ".ABcBJOABccB.ABcB",
    "ABccBABccccBABccB",
    "OOOOOOOOOOOOOOOOO",
    "JccOccOccOJBBBBBJ",
    "JccOccOccOJSSSSSJ",
    "JOOOOOOOOOJBBBBBJ",
    "JJJJJJJJJJJSSSSSJ"
  ];
  const smoke = [
    ".C.",
    "ACC",
    ".A."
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
    for (const [x, y, lag] of [[2, 3, 0], [7, 5, 17]]) {
      for (const age of [0, 18]) {
        const u = (t + lag + age) % 36;
        const strength = pulse(u, -2, 10, 18, 34);
        const px = x + Math.round(u / 17), py = y - Math.round(u / 11);
        if (strength > .78) paint(smoke, px - 1, py - 1);
        else if (strength > .17) dot(px, py, "A", u > 20 ? 2 : 1);
      }
    }
    paint(plant, 0, 3);
    return canvas;
  };
})();
return factory_8bit;
},
function(){
const church_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", c: "#347dd6", b: "#284f99", W: "#fffefc",
    H: "#7d3b22", O: "#ce7546", d: "#73d9ff", R: "#f43a41",
    X: "#3bd7bf", h: "#9c6cfa", Y: "#fff28a"
  };
  const chapel = [
    ".......G.......",
    "......GGG......",
    ".......G.......",
    ".......c.......",
    "......ccb......",
    ".....ccbbb.....",
    "....ccbbbbb....",
    ".....WWbWW.....",
    "....ccbbbbb....",
    "...ccWWGWWbb...",
    "..ccWbGGGbWbb..",
    ".ccWWbGGGbWWbb.",
    "bbWWWWWGWWWWWbb",
    ".WWcWWHOHWWcWW.",
    ".WdbWHOHOHWdbW.",
    ".WWWWOOHOOWWWW.",
    ".WWWWOOHOOWWWW."
  ];
  const panes = [
    "RYd",
    "XYh"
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
    paint(chapel, 1, 0);
    paint(panes, 7, 10);
    [[7, 10], [9, 10], [9, 11], [7, 11]].forEach(([x, y], i) => {
      const step = (t - i * 12 + 56) % 56;
      if (step < 14) dot(x, y, step < 6 ? "W" : "Y");
      if (step >= 2 && step <= 5) dot(x + (x === 7 ? -1 : 1), y, "W");
    });
    return canvas;
  };
})();
return church_8bit;
},
function(){
const library_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefc", I: "#f5c78b", F: "#ffeac3", H: "#7d3b22",
    O: "#c4603d", c: "#229bed", R: "#f43a41", X: "#3bd7bf",
    G: "#ffbf2f"
  };
  const hall = [
    ".....WWW.WWW.....",
    "....WWWWIWWWW....",
    "....WWWWIWWWW....",
    "IIIIFFFFIFFFFIIII",
    "HHHHHHRRRRRHHHHHH",
    "OOOOOOOOOOOOOOOOO",
    "OIHHIOIIIIIOIHHIO",
    "HccccHOOOOOHccccH",
    "HcHccHHHHHHHccHcH",
    "HRIXGHIcHcIHRIXGH",
    "HHHHHHIOHOIHHHHHH",
    "HXIHRHIOHOIHGRXIH",
    "OHHHHOOOHOOOHHHHO",
    "HHHHHHWWWWWHHHHHH"
  ];
  const under = [
    "IIII",
    "IIII",
    "IIII",
    "IIII"
  ];
  const page = [
    "WWW.",
    "WWWW",
    "WWWW",
    "WWWW"
  ];
  const turned = [
    ".WWW",
    "WWWW",
    "WWWW",
    "FFFF"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(hall, 0, 2);
    const amount = pulse(t, 4, 21, 30, 49);
    if (amount > 0) {
      paint(under, 9, 2);
      const angle = Math.PI * amount;
      const width = Math.max(.2, Math.abs(Math.cos(angle)));
      if (amount < .5) stretch(page, 0, 3, width, 1 + .37 * Math.sin(angle), 9, 5);
      else stretch(turned, 3, 3, width, 1 + .37 * Math.sin(angle), 7, 5);
    }
    return canvas;
  };
})();
return library_8bit;
},
function(){
const keep_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", a: "#17244b", b: "#234373", W: "#fffef9",
    D: "#35314b", B: "#515778", S: "#718bb2", A: "#9ab6cd"
  };
  const castle = [
    ".....G.....G.....",
    ".....GGaaaGG.....",
    "....bbbbbbbbb....",
    "...baaaaaaaaab...",
    ".....WWDWDWW.....",
    ".....WWWWWWW.....",
    "..b.bbbWWWbbb.b..",
    "..aaaaaaaaaaaaa..",
    "....WWDWWWDWW....",
    "....WWWWWWWWW....",
    "b..bbbbbWbbbbb..b",
    "aaaaaaaaaaaaaaaaa",
    "..WDWWDWWWDWWDW..",
    "..WWWWWWWWWWWWW..",
    "..BSSASSSASSSAB..",
    ".BSSSASSSASSSASB.",
    "BSSASSSASSSASSSAB"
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
    paint(castle, 0, 0);
    for (const [x, lag] of [[5, 5], [11, 25]]) {
      const glint = pulse(t, lag, lag + 5, lag + 7, lag + 14);
      if (glint > .66) spark(x, 1);
      else if (glint > .15) dot(x, 0, "W");
    }
    return canvas;
  };
})();
return keep_8bit;
},
function(){
const shrine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", N: "#116050", H: "#7d3b22", F: "#ffeac3",
    R: "#ff522d", V: "#10323a", J: "#ae5530", O: "#ce7546",
    W: "#fffefc"
  };
  const hall = [
    "......G...G......",
    ".....NNNNNNN.....",
    "....NNNNHNNNN....",
    "..NNNNHFFFHNNNN..",
    "NNNNNHFFRFFHNNNNN",
    ".VVVHFFRRRFFHVVV.",
    ".RRRRRRRRRRRRRRR.",
    "..RHHHHHHHHHHHR..",
    "..RGGGRJJJRGGGR..",
    "..RHHHGGGGGHHHR..",
    "..RFRROOHOORRFR..",
    "..RFRROOHOORRFR..",
    "..RFRROOHOORRFR..",
    "..JJJJJJJJJJJJJ..",
    "...HHHOOOOOHHH...",
    "....JJJJJJJJJ....",
    "...OOOOOOOOOOO..."
  ];
  const fold = [
    "W",
    "W",
    "W"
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
    const t = frame % 48;
    paint(hall, 0, 0);
    const phase = t * Math.PI / 24;
    [[4, 8], [7, 9], [10, 9], [13, 8]].forEach(([x, y], i) => {
      const sway = .37 * Math.sin(phase - .52 * i) + .09 * Math.sin(phase * 2);
      bend(fold, x, y, j => j * sway);
    });
    return canvas;
  };
})();
return shrine_8bit;
}
]);
