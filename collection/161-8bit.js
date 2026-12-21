window.pixelBatch("161-8bit",[
function(){
const fisher_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", t: "#ffdab3",
    G: "#ffbf2f", T: "#ea9647", H: "#733828", J: "#aa5128",
    D: "#453049", X: "#3bd7bf", W: "#fffefd",
    R: "#f43c49", B: "#59587b"
  };
  const angler = [
    "...cccc....",
    "..cccccc...",
    ".aaaaaaaa..",
    ".bbbbbbbbbb",
    "HHHHHHtttt.",
    "HHHHttKttK.",
    ".HHHttKttt.",
    "..HHttttt..",
    ".XXXttXXX..",
    ".GGGGGJGGG.",
    "GGGGGGJGGG.",
    "GGJGGGJGD..",
    "ttGGGGJGD..",
    ".JJJJJJJJ..",
    "..DD..DD...",
    ".DDD..DDD.."
  ];
  const bobber = [
    ".R.",
    "RRR",
    "WWW",
    ".W.",
    ".R."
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
    const pull = (1 - Math.cos(t * Math.PI / 28)) / 2;
    paint(angler, 0, 0);
    const tip = 5 - Math.round(4 * pull);
    for (let i = 0; i <= 25; i++) {
      const u = i / 25;
      const x = 9 + Math.round(5 * u);
      const y = Math.round(10 * (1 - u) + tip * u - 10 * u * (1 - u));
      dot(x, y, "T");
    }
    const top = 9 - Math.round(6 * pull);
    dot(14, tip, "B", 1, top - tip);
    paint(bobber, 13, top);
    dot(8, 9, "t", 3, 2);
    dot(8, 11, "H");
    return canvas;
  };
})();
return fisher_8bit;
},
function(){
const ghost_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", A: "#acbfe0", K: "#251728",
    p: "#ff90b5", r: "#de4180", E: "#bf1c39"
  };
  const sheet = [
    "......WWWW......",
    "....WWWWWWWW....",
    "...WWWWWWWWWW...",
    "...WWWWWWWWWW...",
    "WW.WWWKKWWWWKK..",
    "AWWWWWKKWWWWKK..",
    ".AWWWWWWWWWWWWCC",
    "..AWWppWKKKKpWC.",
    "..CCWWWWKKKWWW..",
    "..CCWWWWWWWWWW..",
    "..CWWWWWWWWWWW..",
    ".CCCCWWCCWWCCCC.",
    ".ACCC..CCCC.CCA.",
    "..AA...AA...AA.."
  ];
  const tongue = [
    "rrE",
    "rrE",
    "ppr",
    ".r."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = frame % 48 * Math.PI / 24;
    const bob = 1 + Math.round(Math.sin(phase));
    sheet.forEach((row, j) => {
      const dx = Math.round(Math.max(0, j - 7) * Math.sin(phase * 2 + j * 0.7) / 7);
      for (let i = 0; i < row.length; i++) dot(i + dx, j + bob, row[i]);
    });
    const length = Math.round(4 * Math.max(0, Math.sin(phase)));
    for (let j = 0; j < length; j++) {
      const row = tongue[4 - length + j];
      for (let i = 0; i < 3; i++) dot(8 + i, 8 + j + bob, row[i]);
    }
    return canvas;
  };
})();
return ghost_8bit;
},
function(){
const raccoon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", S: "#8893b6", A: "#acbfe0", B: "#59587b",
    C: "#daeaff", W: "#fffefd", F: "#fff2ce", K: "#251728",
    d: "#64ceff"
  };
  const raccoon = [
    ".....DDD....DDD.",
    "....DSBDSSSSDBSD",
    "....DSSAAAAAASSD",
    "....SSSAAAAAAAAS",
    "....SCCCAAACCCCC",
    "....SDDKWCCDKWD.",
    "....DDDKKFFDKKD.",
    ".....SCFFKKFFF..",
    "......SSCCFFC...",
    ".KK...SSSAAAAA..",
    "KKSSKKSSSAAAAA..",
    "KKSSKKSSSAAAA...",
    ".KKSSKSSSSAAA...",
    "...KKKSBBBBBB...",
    "......BBD.DDB...",
    ".....DDDD.DDDD.."
  ];
  const paw = [
    "BBBBS",
    ".BBDD"
  ];
  const far = [
    "BBBB",
    ".DDD"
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
    const t = frame % 32;
    const rub = Math.round(Math.sin(t * Math.PI / 4));
    paint(raccoon, 0, 0);
    paint(far, 10 - rub, 11);
    paint(paw, 7 + rub, 9);
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 3) % 8;
      const x = 11 + i + Math.floor(age / 3);
      const y = 12 + Math.round((age * age / 5 - age * 2) / 2.4) - i;
      dot(x, y, "d");
      if (age >= 2 && age <= 5) dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return raccoon_8bit;
},
function(){
const fan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", G: "#ffbf2f", Y: "#fff28a",
    R: "#f43c49", O: "#ca7026", M: "#7e1933"
  };
  const pin = [
    ".B.",
    "BGK",
    ".K."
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
    const age = (t + 28) % 56;
    const spread = 0.12 + 0.88 * Math.min(1, age / 15, (56 - age) / 15);
    const start = -1.05, end = start + 2.1 * spread;
    for (let y = -9; y <= 0; y++) {
      for (let x = -8; x <= 8; x++) {
        const radius = Math.hypot(x, y);
        const angle = Math.atan2(x, -y);
        if (radius > 9.5 || angle < start - 0.06 || angle > end + 0.06) continue;
        const unit = (angle - start) / (end - start);
        const sector = unit * 8;
        let ink = Math.floor(sector) % 2 ? "G" : "Y";
        if (radius < 3.8) {
          if (Math.abs(sector - 2 * Math.round(sector / 2)) * radius * spread > 1.3) continue;
          ink = "K";
        } else if (radius >= 8.85) ink = "M";
        else if (Math.abs(radius - 4.7 - 0.5 * Math.cos(2 * sector)) < 0.5) ink = "O";
        if (((unit - 0.5) * 14) ** 2 + (radius - 6.5) ** 2 < 3.3) ink = "R";
        dot(8 + x, 12 + y, ink);
      }
    }
    paint(pin, 7, 11);
    return canvas;
  };
})();
return fan_8bit;
},
function(){
const taco_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", N: "#237942", U: "#4db349", L: "#adec55",
    J: "#aa5128", H: "#733828", Y: "#fff28a", R: "#f43c49",
    P: "#ff8980", E: "#bf1c39", O: "#ca7026", T: "#ea9647"
  };
  const shell = [
    "......GGGG......",
    "....GGGGGGGG....",
    "...GGNNUUNNGG...",
    "..GUULUUULLUNG..",
    "NUULUUJJJUUURRUU",
    "UURRHHHHHHJRRRHN",
    ".HRRHJHHRRHJJHH.",
    ".JHHHHHHRRHHHJ..",
    "..JJJJJJJJJJJ..."
  ];
  const front = [
    "........GGG....",
    "....GGGGGGGGG..",
    "..GYYGGGGGGGGG.",
    ".GGGGGGOGGGGOGG",
    "..TGOGGGGOGGGG.",
    "...TTGGGGGGTT..",
    ".....TTTTTT...."
  ];
  const tomato = [
    "RPR",
    "RRE",
    "EEE"
  ];
  const tilted = [
    "..R.",
    ".RPR",
    "RRE.",
    ".E.."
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
    const t = frame % 40;
    const fall = Math.min(14, Math.floor(t * t / 11));
    const bounce = [1,3,4,3,2,0][t - 13] || 0;
    paint(shell, 0, 3);
    const y = 1 + Math.round((fall - bounce) * 5 / 14);
    paint(fall < 7 ? tilted : tomato, 5, y);
    paint(front, 0, 9);
    return canvas;
  };
})();
return taco_8bit;
},
function(){
const tent_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", T: "#ea9647", K: "#251728", J: "#aa5128",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", V: "#154336",
    U: "#4db349", N: "#237942", L: "#adec55", H: "#733828"
  };
  const tent = [
    "..........H.....",
    ".......GGTG.....",
    "....TGGGTJGG....",
    "....GGGGTJKG....",
    "...GGGGTJKKKG...",
    "...GGGGTJKKKG...",
    "..GGGGTJKKKKKG..",
    "..GGGGTJKKKKKG..",
    ".GGGGTJKKKREERG.",
    ".GGGGTJKERPPREG.",
    "HGGGTJKERRRRRKKH",
    "HJJJJHHHHHHHHHHH"
  ];
  const door = [
    "...N...",
    "...U...",
    "..UUN..",
    "..LUN..",
    ".UULNN.",
    ".ULUNN.",
    "UUUUNNN",
    "UUUNNNN",
    "VVVVNNN"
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
    const pull = (1 - Math.cos(t * Math.PI / 24)) / 2;
    paint(tent, 0, 2);
    door.forEach((row, j) => {
      const width = Math.round(row.length * (1 - 0.59 * pull));
      const x = 7 + Math.round((row.length - width) * (0.5 - j / 16));
      const y = 4 + j - Math.round(j * pull / 5);
      for (let i = 0; i < width; i++) {
        const ink = row[Math.round((i + 0.5) * row.length / width - 0.5)];
        dot(x + i, y, ink);
      }
    });
    return canvas;
  };
})();
return tent_8bit;
},
function(){
const rainbow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", o: "#ff6b22", Y: "#fff28a", U: "#4db349",
    d: "#64ceff", b: "#2a56ae", g: "#7241b1", W: "#fffefd",
    C: "#daeaff"
  };
  const cloud = [
    "..WW..",
    ".WWWW.",
    "WWWWWW",
    ".CCCC."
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
    const elapsed = (t + 36) % 64;
    const end = Math.PI * Math.min(elapsed / 30, 1);
    for (let y = -8; y <= 0; y++) {
      for (let x = -8; x <= 8; x++) {
        const r = Math.round(Math.hypot(x, y));
        if (r < 2 || r > 8 || Math.atan2(-y, -x) > end) continue;
        dot(8 + x, 11 + y, "gbdUYoR"[r - 2]);
      }
    }
    paint(cloud, 0, 10);
    paint(cloud, 11, 10);
    if (elapsed >= 28 && elapsed <= 38) {
      const radius = Math.round((5 - Math.abs(elapsed - 33)) * 0.45);
      dot(14, 8 - radius, "W", 1, 1 + 2 * radius);
      dot(14 - radius, 8, "W", 1 + 2 * radius);
    }
    return canvas;
  };
})();
return rainbow_8bit;
},
function(){
const magnet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", E: "#bf1c39", P: "#ff8980", B: "#59587b",
    A: "#acbfe0", S: "#8893b6", D: "#453049", W: "#fffefd",
    Y: "#fff28a"
  };
  const magnet = [
    ".......A........",
    "......AWA.......",
    ".....PAAAS......",
    "....RRPAS.......",
    "...RRRRS........",
    "..RRRR.......A..",
    ".RRRR.......AWA.",
    "RRRR.......PAAAS",
    "RRRE......RRPAS.",
    "RRRE.....RRRRS..",
    "ERRR....RRRR....",
    "ERRRR..RRRR.....",
    ".ERRRRRRRR......",
    "..EERRRRR.......",
    "....EEEE........"
  ];
  const pin = [
    "..D..",
    "..AD.",
    ".B..D",
    "B...."
  ];
  const drawn = [
    "..DD.",
    "..AA.",
    ".B..D",
    "B...."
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
    const pull = Math.max(0, Math.min(1, (t - 3) / 12, (41 - t) / 10));
    const snap = Math.round(2 * pull * pull);
    paint(magnet, 0, 2);
    paint(pull > 0.5 ? drawn : pin, 12 - snap - Math.round(pull), snap);
    if (t > 14 && t < 20) {
      const r = Math.round((3 - Math.abs(17 - t)) / 2);
      dot(9 - r, 5, "Y", 1 + 2 * r);
      dot(9, 5 - r, "Y", 1, 1 + 2 * r);
    }
    return canvas;
  };
})();
return magnet_8bit;
},
function(){
const target_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", b: "#2a56ae", d: "#64ceff",
    H: "#733828", G: "#ffbf2f", C: "#daeaff", B: "#59587b"
  };
  const arrow = [
    "......BB",
    ".....GCB",
    "....HG..",
    "...HG...",
    "..dH....",
    ".dCdb...",
    "bCdb....",
    "bd......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const age = (frame % 48 + 16) % 48;
    for (let y = -7; y <= 7; y++) {
      for (let x = -7; x <= 7; x++) {
        const r = Math.hypot(x, y);
        if (r > 7.4) continue;
        const red = r < 1.6 || (r >= 3 && r < 4.3) || r > 5.6;
        dot(9 + x, 7 + y, red ? "R" : "W");
      }
    }
    if (age >= 6) {
      const shift = Math.round(Math.max(0, 10 - age) * 0.5);
      const wobble = [0.1,-0.14,0.1,-0.07,0.05,-0.04,0.02][age - 10] || 0;
      arrow.forEach((row, j) => {
        const kick = Math.round(j * wobble);
        for (let i = 0; i < row.length; i++) dot(2 + i - shift - kick, 7 + j + shift - kick, row[i]);
      });
    }
    return canvas;
  };
})();
return target_8bit;
},
function(){
const scissors_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#64ceff", c: "#258ee8", B: "#59587b", W: "#fffefd",
    A: "#acbfe0", C: "#daeaff", D: "#453049", p: "#ff90b5",
    r: "#de4180", u: "#ffcedc"
  };
  const ring = [
    ".ddd.",
    "dc.cd",
    "d...d",
    "dc.cd",
    ".ccc."
  ];
  const band = [
    "upp",
    "upp",
    "upp",
    "upp",
    "upp",
    "upp",
    "upp"
  ];
  const rivet = [
    ".D.",
    "DWD",
    ".D."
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
    const angle = t < 40 ? 0.34 * Math.max(0, Math.sin(t * Math.PI / 10)) : 0;
    const cut = Math.round(2 * Math.max(0, Math.min(10, t - 25)) / 10);
    paint(band, 11, 0);
    paint(band, 11, 7 + cut);
    if (cut) dot(11, 7 + cut, "r", 3);
    for (const side of [1, -1]) {
      const dy = Math.round(3 * Math.sin(angle));
      paint(ring, 0, 5 - side * (4 - dy));
      dot(4, 7 - side * 2, "c", 2);
      for (let x = 4; x <= 15; x++) {
        const y = 7 + side * Math.round((x - 7) * (0.4 - angle));
        dot(x, y, side > 0 ? "B" : "C");
        if (x < 14) dot(x, y + side, side > 0 ? "A" : "W");
      }
    }
    paint(rivet, 6, 6);
    return canvas;
  };
})();
return scissors_8bit;
}
]);
