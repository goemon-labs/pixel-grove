window.pixelBatch("891-8bit",[
function(){
const home_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", c: "#1f91f4", d: "#5dcaff", b: "#1959be"
  };
  const house = [
    "......W......",
    ".....WWW.....",
    "....WWWWW....",
    "...WWWWWWW...",
    "..WWWWWWWWW..",
    ".WWWWWWWWWWW.",
    "WWWWWWWWWWWWW",
    "WWWWWWWWWWWWW",
    "WWWWWcccWWWWW",
    "WWWWcccccWWWW",
    "WWWWcccccWWWW",
    "WWWWcccccWWWW",
    "WWWWcccccWWWW",
    "WWWWcccccWWWW"
  ];
  const roof = [
    ".......ccc.......",
    "......dcccc......",
    ".....dcccccc.....",
    "....dccc.cccc....",
    "...dccc...cccc...",
    "..dccc.....cccc..",
    ".dccc.......cccc.",
    "cccc.........cccc",
    ".bb...........bb."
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
    const up = pulse(t, 6, 12, 13, 19) - .32 * pulse(t, 17, 20, 21, 25)
      + .33 * pulse(t, 21, 25, 26, 31);
    paint(house, 2, 3);
    paint(roof, 0, 2 - Math.round(up * 1.65));
    return canvas;
  };
})();
return home_8bit;
},
function(){
const user_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", C: "#deefff"
  };
  const shoulders = [
    ".....ddddddd.....",
    "...ddcccccccdd...",
    "..dcccccccccccd..",
    ".dcccccccccccccd.",
    "dcccccccccccccccc",
    "ccccccccccccccccc",
    ".ccccccccccccccc."
  ];
  const head = [
    "...ddd...",
    ".ddddddc.",
    ".dddcccc.",
    "dddcccccc",
    "ddccccccc",
    "dcccccccc",
    ".ccccccc.",
    ".ccccccc.",
    "...ccc..."
  ];
  const glow = [
    ".CC",
    "C.."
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
    const breathe = t * Math.PI / 28;
    paint(shoulders, 0, 10);
    paint(glow, 3 + Math.round(.8 * Math.sin(breathe - 1.4)), 11);
    paint(head, 4, 1 + Math.round(.72 * Math.sin(breathe)));
    return canvas;
  };
})();
return user_8bit;
},
function(){
const menu_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#143478", d: "#5dcaff"
  };
  const bar = [
    ".aaaaaaaaaaaaa.",
    "addddddddddddda",
    "addddddddddddda",
    ".aaaaaaaaaaaaa."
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
    const t = frame % 44;
    const slide = pulse(t, 5, 11, 14, 22);
    const follow = pulse(t, 9, 16, 18, 26);
    const settle = pulse(t, 21, 26, 27, 33);
    const outer = 1 + Math.round(-follow + .72 * settle);
    const middle = 1 + Math.round(slide - .72 * settle);
    paint(bar, outer, 1);
    paint(bar, middle, 6);
    paint(bar, outer, 11);
    return canvas;
  };
})();
return menu_8bit;
},
function(){
const close_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff8074", R: "#fa3836"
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
    const t = frame % 48;
    const spin = pulse(t, 5, 14, 15, 22) - .39 * pulse(t, 18, 22, 23, 28)
      + .17 * pulse(t, 24, 28, 29, 35);
    const angle = Math.PI / 4 + spin * .15;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const u = Math.abs(c * x + s * y);
        const v = Math.abs(c * y - s * x);
        const end = Math.max(0, Math.max(u, v) - 7.6);
        const side = Math.min(u, v);
        if (end * end + side * side <= 4.8) {
          dot(8 + x, 8 + y, y < -4 && side < .95 ? "P" : "R");
        }
      }
    }
    return canvas;
  };
})();
return close_8bit;
},
function(){
const checkmark_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#6ded6c", U: "#1cc654", N: "#099247", W: "#fffefd"
  };
  const check = [
    "..............LL.",
    ".............LUUU",
    "............LUUUN",
    "...........LUUUN.",
    "..........LUUUN..",
    ".LL......LUUUN...",
    "LUUU....LUUUN....",
    "UUUUU..LUUUN.....",
    ".NUUUULUUUN......",
    "..NUUUUUUN.......",
    "...NUUUUN........",
    "....NUUN.........",
    ".....NN.........."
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
    paint(check, 0, 2);
    if (t >= 6 && t <= 30) {
      const sweep = Math.round((t * 2 - 4) * .31);
      check.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const d = i + Math.round((2 + j) / 2) - sweep;
          if (row[i] !== "." && d === 0) dot(i, j + 2, "W");
        }
      });
    }
    return canvas;
  };
})();
return checkmark_8bit;
},
function(){
const plus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be"
  };
  const arm = [
    ".ddddddddddddddd.",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    ".bbbbbbbbbbbbbbb."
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
    const reach = pulse(t, 5, 12, 14, 23) - .52 * pulse(t, 19, 23, 24, 30);
    const h = Math.round(1.34 * reach);
    paint(arm, 0, 6);
    dot(7, 1 - h, "d", 3);
    dot(6, 2 - h, "c", 5, 13 + 2 * h);
    dot(7, 15 + h, "b", 3);
    return canvas;
  };
})();
return plus_8bit;
},
function(){
const minus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffdb51", G: "#ffac1a", T: "#f98b11", O: "#de5b0f"
  };
  const bar = [
    ".YYYYYYYYYYYYY.",
    "GTTTTTTTTTTTTTG",
    "TTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTT",
    ".OOOOOOOOOOOOO."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 40;
    const contract = pulse(t, 4, 10, 11, 18) - .33 * pulse(t, 14, 19, 20, 25);
    const inset = Math.round(contract * 1.1);
    const width = 17 - 2 * inset;
    const height = contract > .78 ? 6 : contract < -.22 ? 4 : 5;
    stretch(bar, 0, 0, width / 15, height / 5, inset, 6);
    return canvas;
  };
})();
return minus_8bit;
},
function(){
const warning_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffce22", Y: "#ffec56", T: "#efa312", K: "#251728",
    F: "#ffffb9"
  };
  const sign = [
    ".......GGG.......",
    "......GYYYG......",
    "......GYYYG......",
    ".....GYYYYYG.....",
    ".....GYYYYYG.....",
    "....GYYYYYYYG....",
    "....GYYYYYYYG....",
    "...GYYYYYYYYYG...",
    "...GYYYYYYYYYG...",
    "..GYYYYYYYYYYYG..",
    "..GYYYYYYYYYYYG..",
    ".GYYYYYYYYYYYYYG.",
    ".GYYYYYYYYYYYYYG.",
    "GGGGGGGGGGGGGGGGG",
    ".TTTTTTTTTTTTTTT."
  ];
  const mark = [
    "KKK",
    "KKK",
    "KKK",
    "KKK",
    ".K.",
    "...",
    "KKK",
    "KKK"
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
    const t = frame % 42;
    const jump = pulse(t, 6, 11, 12, 17) + .5 * pulse(t, 16, 20, 21, 26);
    paint(sign, 0, 1);
    if (jump > .24) {
      dot(2, 14, jump > .7 ? "F" : "Y", 13);
      for (let y = 4; y <= 13; y++) {
        const x = 10 + Math.floor((y - 2) / 2);
        dot(x, y, jump > .7 ? "Y" : "G");
      }
    }
    paint(mark, 7, 5 - Math.round(jump * 1.65));
    return canvas;
  };
})();
return warning_8bit;
},
function(){
const help_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5dcaff", c: "#1f91f4", b: "#1959be", W: "#fffefd"
  };
  const badge = [
    "......ddddd......",
    "....dddddcccc....",
    "..ddddccccccccc..",
    "..ddccccccccccc..",
    ".ddccccccccccccc.",
    ".dcccccccccccccc.",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    "ccccccccccccccccc",
    ".ccccccccccccccc.",
    ".ccccccccccccccc.",
    "..ccccccccccccc..",
    "..ccccccccccbbb..",
    "....bbbbbbbbb....",
    "......bbbbb......"
  ];
  const curve = [
    "..WWWWW..",
    ".WWWWWWW.",
    "WWW...WWW",
    "WW....WWW",
    ".....WWW.",
    "....WWW..",
    "...WWW...",
    "...WW...."
  ];
  const point = [
    ".W.",
    "WWW",
    ".W."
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
    const lean = pulse(t, 8, 17, 21, 35);
    const bounce = pulse(t, 25, 30, 31, 37) - .42 * pulse(t, 34, 38, 39, 43);
    paint(badge, 0, 0);
    bend(curve, 4, 2, j => (7 - j) * .13 * lean);
    paint(point, 7, 12 - Math.round(1.35 * bounce));
    return canvas;
  };
})();
return help_8bit;
},
function(){
const loading_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#edfdff", l: "#a4edff", b: "#172d5f", k: "#77d8ff",
    c: "#193b73", j: "#4cb6ff", d: "#184383", i: "#2b9aff",
    e: "#184f9d", h: "#2987e4", f: "#1d60b7", g: "#2171cf"
  };
  const rays = [
    ".......aa.......",
    "...ll..aa..bb...",
    "...ll..aa..bb...",
    ".kk.ll.aa.bb.cc.",
    ".kkk........ccc.",
    "...k........c...",
    "................",
    "jjjj........dddd",
    "jjjj........dddd",
    "................",
    "...i........e...",
    ".iii........eee.",
    ".ii.hh.gg.ff.ee.",
    "...hh..gg..ff...",
    "...hh..gg..ff...",
    ".......gg......."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const step = Math.floor(t / 2);
    const tones = "abcdefghijkl";
    rays.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const shade = tones.indexOf(row[i]);
        if (shade >= 0) dot(i, j, tones[(shade - step + 12) % 12]);
      }
    });
    return canvas;
  };
})();
return loading_8bit;
}
]);
