window.pixelBatch("1361-8bit",[
function(){
const badger_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#ada7a8", S: "#827883", D: "#30263a", B: "#514956",
    C: "#efe5d7", W: "#fffefa", I: "#ffde9b", K: "#211725"
  };
  const body = [
    "....AAA........",
    "...ASSSSSA.....",
    "..ASSSSSSSS....",
    ".SSSSSSSSSSD...",
    "ASSBSSBSSSDDD..",
    "BBBSSSSSSDDDDD.",
    ".BBDBBBBDDDDDD.",
    "..DDDDBBDDDDDD.",
    "..DD.BB..DD.BB.",
    "..DDCC...DDDCCC"
  ];
  const face = [
    ".CC...D....",
    ".DDCCCWD...",
    "BBDDDWWWD..",
    "BBDDDDWWW..",
    ".BBDDIDDWW.",
    "..WCDDDDDWK",
    "...WWWWWCC.",
    ".....CCC..."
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
    paint(body, 0, 4);
    const sniff = pulse(t, 3, 12, 15, 21) + .72 * pulse(t, 23, 27, 29, 35) + .36 * pulse(t, 45, 49, 50, 56);
    const blink = pulse(t, 12, 14, 15, 18) + pulse(t, 39, 40, 41, 43);
    face.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(sniff * (i - 2) * .24);
        const eye = row[i] === "I";
        const ink = eye && blink > .5 ? "D" : row[i];
        dot(6 + i, 3 + j + dy, ink);
        if (eye && blink <= .5) dot(7 + i, 3 + j + dy, "K");
      }
    });
    return canvas;
  };
})();
return badger_8bit;
},
function(){
const hyena_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#633021", D: "#433244", B: "#605365", T: "#eea44e",
    O: "#c47534", J: "#9b4924", j: "#512629", I: "#ffdf97",
    R: "#f43c49", K: "#291826", P: "#ff956e"
  };
  const tail = [
    "...HH",
    "..DD.",
    ".DDD.",
    "DD...",
    "D...."
  ];
  const body = [
    "......DDD..",
    "....DDDBDD.",
    "..DDDDTOOO.",
    ".OTTOTTTJT.",
    "TTjTTjOOTT.",
    "OOOTTTOjOT.",
    "OjTOjTTTOj.",
    "OOOIIOOOHH.",
    "OJH...JTHH.",
    "OJH...JTHH.",
    "OJDD..JOHH.",
    "DD....DDDDD"
  ];
  const farEar = [
    ".OO.",
    "ODDO",
    "ODDO",
    ".OO."
  ];
  const jaw = [
    ".RRD",
    ".DDD"
  ];
  const head = [
    "..TTTTT...",
    ".TTTITTT..",
    "OTTTTTTT..",
    "OOOOTITDDK",
    ".HIIPIDDD.",
    "..HHH....."
  ];
  const ear = [
    ".TT.",
    "TDDT",
    "TBDT",
    ".TT."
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
    const wag = Math.sin(t * Math.PI / 18);
    const open = pulse(t, 6, 11, 18, 23) + pulse(t, 25, 29, 32, 37);
    const perk = pulse(t, 15, 19, 20, 25) + pulse(t, 48, 51, 54, 60);
    bend(tail, 1, 7 + Math.round(.7 * wag), j => (j - 1) * wag * .28);
    paint(body, 3, 4);
    paint(farEar, 11 + Math.round(perk), 1);
    paint(jaw, 12 - Math.round(.6 * open), 7 + Math.round(1.8 * open));
    paint(head, 7, 4);
    bend(ear, 7, 1 + Math.round(perk), j => (j - 3) * .35 * perk);
    const blink = pulse(t, 40, 42, 43, 45);
    if (blink > .75) dot(12, 7, "K", 2);
    else dot(12, 6, "K", 1, 2 - Math.round(blink));
    return canvas;
  };
})();
return hyena_8bit;
},
function(){
const flyingsquirrel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ef9854", O: "#bc6234", I: "#ffd29a", J: "#913d22",
    F: "#fff1d1", P: "#ff956e", K: "#291929", p: "#ffac92",
    W: "#fffef8"
  };
  const tail = [
    ".TTTT....",
    "TTTTTOO..",
    "OTTTTTTO.",
    ".OOITTTTO",
    "..OOOOOTO",
    ".....OOO."
  ];
  const back = [
    ".II........II",
    ".TTO.....OTTT",
    ".TTTTOOOOTTO.",
    "..TTTTTTTTT..",
    "..OTTFFFFFF..",
    "..OFFFFFFF...",
    "..IFFFFFF....",
    "..FFFFFFF....",
    "...FFFFF....."
  ];
  const wing = [
    "...TOOFFFFFTTO.",
    ".IITOFFFFFIOTII",
    "ITTJJOOFFOOJJTI",
    ".JJ..JJOOOJ..J.",
    ".......JJ......"
  ];
  const head = [
    "......OO...",
    ".OTTITTTT..",
    "OPOITTTTTO.",
    "OTOITTTTTT.",
    ".OOFFFFFFFK",
    "..FpFFFFF..",
    "...FFFFF..."
  ];
  const eye = [
    "KWK",
    "KKK",
    ".KK"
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const drift = Math.round(.67 * Math.cos(phase));
    const wink = pulse(t, 17, 19, 21, 23) + pulse(t, 52, 54, 55, 57);
    for (const part of [tail, back, wing]) {
      const x0 = part === tail ? 0 : part === back ? 3 : 2;
      const y0 = part === tail ? 4 : part === back ? 2 : 9;
      part.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = x0 + i;
          const flap = part === tail ? Math.max(0, 7 - x) * .24 * Math.sin(phase - .16 * x)
            : part === wing ? .78 * Math.sin(phase * 2 - x * .41) : .55 * Math.sin(phase + x * .35);
          dot(x, y0 + j + Math.round(flap) + drift, row[i]);
        }
      });
    }
    paint(head, 6, 3 + drift);
    if (wink === 1) dot(11, 7 + drift, "K", 3);
    else stretch(eye, 1, 2, 1, 1 - wink, 12, 7 + drift);
    return canvas;
  };
})();
return flyingsquirrel_8bit;
},
function(){
const raccoon_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#342a39", A: "#bfb4a8", S: "#96898a", B: "#564653",
    C: "#ffeccf", K: "#291a2b", W: "#fffefa", I: "#ffde9b"
  };
  const tail = [
    ".DDADAAD.",
    "DDDAADDAA",
    "DDAADDAAA",
    ".DDAADDA.",
    "...DDA..."
  ];
  const body = [
    "..AAAAAA...",
    ".AASSASSS..",
    "ASSSSSSSSS.",
    "SSSSSSSSSS.",
    "SSBSSSBBSS.",
    "BSSSSBBBDD.",
    "BBSSBBBBDD.",
    "DD.DD.DD.D.",
    "DD.BB.DD.BB",
    "DDD...DDD.."
  ];
  const face = [
    ".DD...DD..",
    "DCCDAADCD.",
    "DDBAAAAAD.",
    ".SSAAAAAS.",
    ".BCCCDCCC.",
    "CDDDDDDDC.",
    ".BDDDDCCCK",
    "..CCCWWWW.",
    "....CCC..."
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
    const rise = pulse(t, 5, 27, 34, 60);
    const blink = pulse(t, 11, 13, 14, 16) + pulse(t, 49, 51, 53, 55);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i + Math.round(.8 * rise), 7 + j - Math.round(rise * (7 - i) * .54), row[i]);
      }
    });
    paint(body, 5, 5);
    paint(face, 7, 2);
    if (blink > .75) dot(12, 8, "K", 2);
    else {
      dot(12, 7, "I");
      dot(13, 7, "K", 1, 2 - Math.round(blink));
    }
    return canvas;
  };
})();
return raccoon_plain_8bit;
},
function(){
const skunk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", C: "#ebeefa", D: "#322538", B: "#4f435b",
    p: "#ffbfa5", K: "#211729", I: "#ffde9b"
  };
  const brush = [
    "....WWWW.",
    "..WWWCCCD",
    ".DWCDDDDD",
    "DWCDDD...",
    "DCDDCC...",
    "DDDDDC...",
    ".DDDDDC..",
    "..DDDDCC.",
    "...DDDDDC",
    "....DDDDD"
  ];
  const body = [
    ".....CCC...",
    "..CCCCDDC..",
    ".CCBBBBBDD.",
    "DDDBBBDDDD.",
    "DDDBBDDDDD.",
    ".DDDDDDDDD.",
    ".DD.DD.DD.D",
    "DD.BB.DD.DB",
    "DDD...DDD.."
  ];
  const head = [
    ".DD..DD..",
    "DpDCWCD..",
    "DDDDCCC..",
    ".BDDDDCC.",
    ".DDDDDCCK",
    "..DDCCC..",
    "...CCC..."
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
    const t = frame % 64;
    const spread = pulse(t, 3, 23, 29, 52);
    const eyeClose = pulse(t, 23, 25, 26, 28) + pulse(t, 48, 50, 51, 53);
    const sway = Math.sin(t * Math.PI / 32);
    stretch(brush, 6, 9, 1 + .1 * spread, 1 + .11 * spread, 7 + Math.round(.66 * sway), 10);
    paint(body, 4, 8);
    paint(head, 8, 5);
    if (eyeClose === 1) dot(12, 9, "K", 2);
    else {
      dot(13, 8, "I");
      dot(13, 9, "K");
    }
    return canvas;
  };
})();
return skunk_8bit;
},
function(){
const hermitcrab_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#91162a",
    R: "#ff4234", E: "#ca1e31", I: "#ffc779", T: "#e99147",
    J: "#9c4926", D: "#453049", K: "#281725", P: "#ff8862"
  };
  const far = [
    ".....E",
    "....EE",
    "...EMM",
    "..EMM.",
    "MM...."
  ];
  const legs = [
    "..EEEEEEE.",
    ".EERRRRRR.",
    "ER..RR..RR",
    "E..RR....R",
    "...R.....R"
  ];
  const shell = [
    ".....IIII..",
    "...IITTTTJ.",
    "..ITJJJJITJ",
    ".ITJTTTTJII",
    ".TTJTTJTJDD",
    "TTTJTTTJIDD",
    ".JTTJJJIDDD",
    "...JTTTIDD.",
    ".....JJJD.."
  ];
  const head = [
    "..RK..RK",
    "..RR..RR",
    "...R..R.",
    "..RRPPR.",
    ".RPPPII.",
    "RRIIRRR.",
    ".EEEEE.."
  ];
  const palm = [
    "RR......",
    "ERR....R",
    ".ERREIRR",
    "....ERR."
  ];
  const claw = [
    "..PPP",
    ".PPR.",
    "RR..."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const stride = Math.sin(t * Math.PI / 8);
    const pinch = pulse(t, 9, 15, 20, 28);
    const bob = Math.round(.65 * Math.cos(t * Math.PI / 4));
    paint(far, 11, 4 + bob);
    bend(legs, 3, 10, j => (j - 1) * stride * .37);
    paint(shell, 0, 2 + bob);
    paint(head, 8, 4 + bob);
    paint(palm, 9, 10 + bob);
    const lift = Math.round(1.8 * pinch);
    paint(claw, 12, 10 + bob - lift);
    line(11, 11 + bob, 13, 11 + bob - lift, "R");
    return canvas;
  };
})();
return hermitcrab_8bit;
},
function(){
const seaurchin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#513479", S: "#8557ac", D: "#2f1c48", K: "#190f2c",
    h: "#ab78e1"
  };
  const core = [
    "...BBBB...",
    ".BBBBBBBB.",
    ".BBDBBDBB.",
    "DBBDBBDBDD",
    "DDBDDDDDDD",
    "DDDDDDDDDD",
    ".DDDDKDDD.",
    ".DKDDDDDK.",
    "...DDDDD.."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase = t * Math.PI / 36;
    disc(8, 8, 6, "K");
    for (let band = 0; band < 3; band++) {
      if (band === 1) paint(core, 3, 4);
      const count = [20, 12, 7][band];
      for (let i = 0; i < count; i++) {
        const angle = 2 * Math.PI * i / count + band * .28;
        const a = angle + Math.sin(phase - angle * 3 + band) * .115;
        const length = [8, 5.6, 3.4][band] - (i % 2) * .65;
        const x = 8 + Math.round(length * Math.cos(a));
        const y = 8 + Math.round(length * Math.sin(a));
        const u = 8 + Math.round(length * .55 * Math.cos(angle));
        const v = 8 + Math.round(length * .55 * Math.sin(angle));
        line(u, v, x, y, ["K", "D", "B"][band]);
        const flick = Math.cos(phase - 2 * Math.PI * i / count) > .82;
        if (flick || y < 6) dot(x, y, flick ? "h" : "S");
      }
    }
    return canvas;
  };
})();
return seaurchin_8bit;
},
function(){
const lobster_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9c2721", R: "#dd4127", P: "#fe8754", K: "#291929",
    H: "#671d27", O: "#d34925", I: "#fdd590", T: "#ffab63",
    W: "#fffef8"
  };
  const distant = [
    "....JJ",
    "...JJJ",
    "..JJ..",
    ".JJ...",
    "JJ...."
  ];
  const upper = [
    "..RRRR",
    ".RRP..",
    "RR...."
  ];
  const highPalm = [
    "RRRRRR",
    ".RRJJ."
  ];
  const tail = [
    ".JJ..",
    "JJJJ.",
    ".RRRR",
    "RRRRR",
    ".JJJ.",
    "JJJ.."
  ];
  const body = [
    ".......RRK..",
    ".....RPRRKR.",
    ".RJROJRRRRRR",
    "RRJROJRRRRII",
    ".JJJJHJJJJ.."
  ];
  const feet = [
    ".R.R.R.",
    "R..R..R",
    "H..H..H",
    "..H...."
  ];
  const arm = [
    "RR....",
    ".RPRR.",
    "..RRRR"
  ];
  const claw = [
    "..PRRR",
    ".RRP..",
    "RR...."
  ];
  const palm = [
    "RRRRRR",
    "JRRRR.",
    ".JJJ.."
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const high = pulse(t, 3, 10, 13, 22);
    const low = pulse(t, 27, 34, 38, 48);
    paint(distant, 5, 3);
    const lift = Math.round(2 * high);
    paint(upper, 8, 3 - lift);
    paint(highPalm, 8, 4);
    line(8, 4, 9, 3 - lift, "R");
    paint(tail, 0, 7);
    const flex = Math.round(.8 * Math.sin(phase * 2));
    line(12, 7, 15 + flex, 4, "T");
    line(12, 8, 16, 6 + flex, "H");
    paint(body, 2, 6);
    dot(11, 6, "W");
    paint(feet, 4, 10);
    paint(arm, 8, 10);
    paint(claw, 11, 12 - Math.round(2 * low));
    paint(palm, 11, 13);
    return canvas;
  };
})();
return lobster_plain_8bit;
},
function(){
const flounder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#db934e", O: "#ac6934", J: "#8c4c26", I: "#ffd88e",
    K: "#281725"
  };
  const tail = [
    "T....",
    "TT...",
    "TOT..",
    "TOOOO",
    "TOT..",
    "TT...",
    "T...."
  ];
  const fin = [
    "......TT......",
    "....TOTOTT....",
    "..TTOOOOTOTT..",
    ".TOOOTOOOOOOT.",
    "TOOOOOOOOOOOOT",
    "TOOOOOOOOOOOOT",
    "TOOOOOOOOOOOOT",
    ".TOOOOOOOOOOT.",
    "..TTOOOOTOTT..",
    "....TOTOTT....",
    "......TT......"
  ];
  const body = [
    "......OO.......",
    "....OTOOOJ.....",
    "..OOTTJOIIJO...",
    ".JTTTOOIKKITO..",
    "JOOOOTJOIIJTOOJ",
    ".JOOOJJIKKITOK.",
    "..JJOOTOIIJO...",
    "....JJOOOJ.....",
    "......JJ......."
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
    for (const layer of [tail, fin]) {
      layer.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = layer === tail ? i : i + 2;
          const dy = layer === tail ? Math.sin(phase) * (4 - i) * .28
            : Math.sin(phase * 2 + x * .85) * (j < 5 ? -.65 : .65);
          dot(x, j + (layer === tail ? 5 : 3) + Math.round(dy), row[i]);
        }
      });
    }
    paint(body, 2, 4);
    return canvas;
  };
})();
return flounder_8bit;
},
function(){
const eel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#736465", B: "#4a4045", K: "#291a2b", D: "#322531",
    A: "#caac83", F: "#fff0ca", W: "#fffefa"
  };
  const eel = [
    "..........SSSSS..",
    ".........SBBBBBB.",
    "..SS....SBBBWKBDD",
    ".SBBS..SBBDDKKAAA",
    "DDDBBSSBBDSFFFFF.",
    "...FDBBBDDSFFF...",
    "....FDDBFFF......",
    ".....FFF........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    eel.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const wave = Math.max(0, 11 - i);
        const dy = Math.round(Math.sin(phase - wave * .43) * (.51 + wave * .122));
        dot(i, j + 4 + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return eel_8bit;
}
]);
