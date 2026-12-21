window.pixelBatch("21-8bit",[
function(){
const barista_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733323", I: "#ffdaae", K: "#2b1b2a", W: "#fffefd",
    R: "#be4529", G: "#ffbd28", U: "#168f68"
  };
  const barista = [
    "....HHHH...",
    "...HHHHHH..",
    ".HRHHHHHHH.",
    "HHRHHHHIHH.",
    "HHRHHIKIIK.",
    ".HHIHIKIIK.",
    "..GIIIIIII.",
    "....IIIII..",
    "...WRWWRW..",
    "..WWGWWGWW.",
    "..WWRRRRWW.",
    "..IIRRRRR..",
    "...RRHHRR..",
    "...RRRRRR..",
    "...KK..KK..",
    "...HHH.HHH."
  ];
  const cup = [
    "UHHUUU",
    "UUUU.U",
    "UUUUUU",
    ".UUU.."
  ];
  const hand = [
    "WWIII",
    "WWIII"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (frame + 6) % 36;
    const reach = [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1][t] || 0;
    const x = reach ? 12 : 11, y = reach === 2 ? 9 : 10;
    paint(barista, 2, 2);
    paint(hand, x - 2, y + 3);
    const heat = t % 18;
    const length = Math.min(3, 1 + Math.floor(heat / 3), Math.ceil((18 - heat) / 3));
    const rise = Math.min(3, 1 + Math.floor(heat / 3)) + Math.floor(heat / 8);
    for (let i = 0; i < length; i++) {
      const bend = Math.sin((heat - i * 4) * Math.PI / 9) > 0 ? 0 : 1;
      dot(x + 2 + bend, y - rise + i, "W");
    }
    paint(cup, x, y);
    return canvas;
  };
})();
return barista_8bit;
},
function(){
const jelly_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#19aff3e0", W: "#fffefd", C: "#9cf8ff", K: "#251728",
    P: "#ff93ac"
  };
  const drop = [
    "...TT........",
    "....TTT......",
    ".....TTT.....",
    ".....TTTT....",
    "....TTTTTT...",
    "...TWTTTWCT..",
    "..WWTTTTCCTT.",
    ".TWTTTTTTTTT.",
    "TTTTTKTTTKTTT",
    "TTTTTTTTTTTTT",
    "TTCTPTKTKTPTT",
    ".TTTTTTKTTTT.",
    "..TTTTTTTTT..",
    "....TTTTT...."
  ];
  const flat = [
    "....TT.........",
    ".....TTT.......",
    "......TTTT.....",
    ".....TTTTTT....",
    "....TWTTTWCT...",
    "..TWWTTTTCCTT..",
    ".TTTTTKTTTKTTT.",
    "TTTTTTTTTTTTTTT",
    "TTTCTPTKTKTPTTT",
    ".TTTTTTTKTTTTT.",
    "..TTTTTTTTTTT..",
    "....TTTTTTT...."
  ];
  const tall = [
    "..TT.......",
    "...TTT.....",
    "....TTT....",
    "....TTTT...",
    "....TTTT...",
    "...TWTTTT..",
    "..WWTTTWC..",
    ".TWTTTTCCT.",
    ".TTTTTTTTT.",
    "TTTTKTTTKTT",
    "TTTTTTTTTTT",
    "TTCPTKTKTPT",
    ".TTTTTKTTT.",
    "..TTTTTTT..",
    "...TTTTT..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const squash = [0,1,3,4,3,1,-1,-2,-2,-1,0,0,-1,-2,1,4,3,1][t] || 0;
    const lift = [0,0,0,0,0,0,1,3,4,5,5,4,3,1][t] || 0;
    const pose = squash >= 3 ? flat : squash < 0 ? tall : drop;
    const x = (canvas.width - pose[0].length) / 2;
    const y = 19 - pose.length - Math.round(lift / 3);
    const bend = Math.round(Math.sin(t * Math.PI / 12));
    pose.forEach((row, j) => {
      const dx = j < 2 ? bend : 0;
      for (let i = 0; i < row.length; i++) dot(x + i + dx, y + j, row[i]);
    });
    return canvas;
  };
})();
return jelly_8bit;
},
function(){
const puffin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#242336", W: "#fffefd", T: "#ff771e", G: "#ffbf2f",
    S: "#606783", R: "#d8441b"
  };
  const feet = [
    "TTT..TTT.",
    "TTTT.TTTT"
  ];
  const body = [
    "...KKKKKKK..",
    "..KKKKKKKKK.",
    "..SSSKKKKKKK",
    ".SSSSSWWWWWW",
    ".SSSSSWWWWWW",
    "KSSSSWWWWWWW",
    "KSSSWWWWWWW.",
    "KKKKKWWWWW..",
    "....KKKK...."
  ];
  const head = [
    "...KKKKK......",
    ".KKKKKKKK.....",
    "KKKKWWWWWK....",
    "KKKWWWWWSGT...",
    "KKWWWWKWSGTTT.",
    "KKWWWRKWSGTTTT",
    ".KKWWWWGSRRRR.",
    "..KKWWWW......"
  ];
  const rebound = [
    ...head.slice(0, 3),
    "KKKWWWWWSGTT..",
    "KKWWWWKWSGTTTT",
    "KKWWWRKWSGTTR.",
    ".KKWWWWGSRRR..",
    head[7]
  ];
  const tilt = [
    "....KKKK......",
    "..KKKKKKKK....",
    ".KKKKWWWWWK...",
    ".KKKWWWWWWK...",
    ".KKWWWWKWSGT..",
    ".KKWWWRKWSGTT.",
    "..KKWWWWWSGTTT",
    "...KKWWWGSRRR."
  ];
  const nod = [
    ".....KKKK.....",
    "...KKKKKKK....",
    "..KKKKWWWWK...",
    ".KKKKWWWWWK...",
    ".KKWWWWKWSG...",
    ".KKWWWRKWSGT..",
    "..KKWWWWWSGTT.",
    "...KKWWWGSGTTT",
    "..........RRRT"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const angle = [0,0,0,0,0,0,0,0,0,2,5,8,11,12,12,12,12,11,8,5,2,0,-2,-2][t] || 0;
    paint(feet, 5, 16);
    paint(body, 2, 8);
    const pose = angle < 0 ? rebound : angle > 8 ? nod : angle > 2 ? tilt : head;
    paint(pose, 4, 3);
    return canvas;
  };
})();
return puffin_8bit;
},
function(){
const bow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#1c8657", N: "#135341", O: "#df8123", G: "#ffc138",
    K: "#493546", W: "#fffefd", S: "#8294b8", H: "#954821"
  };
  const limb = [
    "UU......",
    ".UGG....",
    "..OOOG..",
    "....GOO.",
    ".....GOO",
    ".....OG.",
    ".....UU."
  ];
  const arrow = [
    "WW.........S...",
    ".WWW.......SSS.",
    "OOOUGGGGGGGHSSS",
    ".WWW.......SSS.",
    "WW.........S..."
  ];
  const knot = [
    ".UUU.",
    "UUNU.",
    "U.N..",
    "..N.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const pull = [0,0,1,1,2,3,3,4,4,4,4,4,4,4,4,3,2,1][t] || 0;
    const draw = Math.round(pull / 2);
    const tip = pull >= 2 ? 5 : 6;
    const nock = 4 - draw;
    for (let h = -6; h <= 6; h++) {
      const x = nock + Math.ceil((tip - nock) * Math.abs(h) / 6);
      dot(x, 10 + h, "K");
    }
    limb.forEach((row, j) => {
      const offset = j < 2 ? tip : 6;
      for (let i = 0; i < row.length; i++) {
        dot(offset + i, 3 + j, row[i]);
        dot(offset + i, 17 - j, row[i]);
      }
    });
    paint(arrow, nock, 8);
    paint(knot, 8, pull === 4 ? 10 : 11);
    return canvas;
  };
})();
return bow_8bit;
},
function(){
const sushi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f53649", P: "#ff9a96", E: "#cc1637", W: "#fffefd",
    A: "#c5baca", T: "#ffd0b5"
  };
  const rice = [
    ".......WWWWWW..",
    "....WWWWWWWWWW.",
    "..WWWWWWWWWWWWW",
    ".WWWWWWWWWWAWWW",
    "WWWWAWWWWWWWWWA",
    "WWWWWWWWAWWWWW.",
    ".WAWWWWWWWWWA..",
    "..WWWWAWWWW....",
    "....WWWW......."
  ];
  const tuna = [
    ".........RRPRR..",
    "......RPRRRRPRR.",
    "...RPRRRPRRRRPRR",
    ".RRRRPRRPRRRRPRR",
    "RRPRRPRRRPRRREEE",
    "RRRPRRPRRPEEEE..",
    "ERRPRRREEEE.....",
    ".EEEEEE........."
  ];

  const pressed = [
    ...tuna.slice(0, 5),
    "RRRPRRPRRPEEE...",
    "ERRPRRREEE......",
    tuna[7]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(rice, 3, 7);
    const t = frame % 36;
    const settle = [0,0,1,2,2,2,1,1,0,-1,-1][t] || 0;
    const shine = Math.round((t - 4) * 8 / 7);
    const y = settle === 2 ? 6 : settle < 0 ? 4 : 5;
    const fish = settle === 2 ? pressed : tuna;
    fish.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        const d = Math.abs(i + Math.floor(j / 2) - shine);
        if ((ink === "R" || ink === "P") && d <= 1) ink = d === 0 ? "W" : "T";
        dot(2 + i, y + j, ink);
      }
    });
    return canvas;
  };
})();
return sushi_8bit;
},
function(){
const clock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#743329", K: "#301f30", W: "#fffefd", G: "#ffbd34"
  };
  const clock = [
    "...HHHHH...",
    "..HHWGWHH..",
    ".HHWWWWWHH.",
    ".HWWWWWKWH.",
    "HWWKKWKWWWH",
    "HGWWWGWWWGH",
    "HWWWWWWWWWH",
    ".HWWWWWWWH.",
    ".HHWWWWWHH.",
    ".HHHWGWHHH.",
    "HHHKKKKKHHH",
    ".HKKKKKKKH.",
    ".HKKKKKKKH.",
    ".HKKKKKKKH.",
    ".HKKKKKKKH.",
    ".HHHHHHHHH.",
    "HHHHHHHHHHH"
  ];
  const pendulum = [
    ".G.",
    "GGG",
    ".G."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(clock, 5, 2);
    const swing = Math.cos(frame % 24 * Math.PI / 12);
    const dx = Math.round(1.7 * swing);
    const rise = Math.abs(dx) === 2 ? 1 : 0;
    for (let i = 0; i < 2; i++) {
      dot(10 + (i ? Math.sign(dx) : 0), 12 + i, "G");
    }
    paint(pendulum, 9 + dx, 14 - rise);
    return canvas;
  };
})();
return clock_8bit;
},
function(){
const balloon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ee4033", G: "#ffca2d", U: "#17adae", H: "#783e2b",
    J: "#b65a29", F: "#ff801d"
  };
  const envelope = [
    "....GRRRG....",
    "..UGGRRRGGU..",
    ".UUGGRRRGGUU.",
    "UUGGRRRRRGGUU",
    "UUGGRRRRRGGUU",
    "UUGGRRRRRGGUU",
    ".UGGRRRRRGGU.",
    "..UGGRRRGGU..",
    "...UGRRRGU...",
    "....HHHHH...."
  ];
  const rigging = [
    "H.....H",
    ".H...H.",
    ".H...H."
  ];
  const basket = [
    "GGGGG",
    "HJJJH",
    ".JJJ."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (frame + 8) % 48;
    const phase = t * Math.PI / 24;
    const x = 4 + Math.round(Math.sin(phase));
    const y = 3 + Math.round(Math.cos(phase));
    paint(rigging, x + 3, y + 9);
    paint(envelope, x, y);
    paint(basket, x + 4, y + 12);
    if (t >= 2 && t <= 19) {
      const height = [2,3,4,5,6,5,4,5,6,5,6,5,4,5,4,3,2,1][t - 2];
      dot(x + 6, y + 11, height >= 4 ? "G" : "F");
      if (height >= 4) dot(x + 6, y + 10, "R");
      if (height >= 5) dot(x + 6 + Math.round(Math.sin(t * 1.5)), y + 11, "F");
    }
    return canvas;
  };
})();
return balloon_8bit;
},
function(){
const campfire_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3f20", G: "#ffc329", Y: "#fff08a", J: "#aa4720",
    H: "#703327", T: "#ffad51"
  };
  const logs = [
    ".JJJ........HHH.",
    "JJJJJ......HHHHH",
    ".JJJJJJHHHHHHHH.",
    "...JJJJJJJHHH...",
    ".TTTHHHJJJJJTTT.",
    "TTHTTHH..JJTTHTT",
    ".TTT........TTT."
  ];
  const fire = [
    ".....R......",
    ".....RR.....",
    "....RRR.....",
    "....RGRR..R.",
    ".R.RRGGR..R.",
    ".RRRGGGR.RRR",
    "RRRGGGGRRGRR",
    "RRGGGYGRGGRR",
    "RRGGYYGGGGRR",
    ".RGGYYYGGRR.",
    "...RGYYGR...",
    "....RRRR...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const angle = frame % 24 * Math.PI / 12;
    const height = 11 + Math.round(Math.sin(angle * 3));
    const lean = Math.round(Math.sin(angle * 2 - 3));
    for (let j = 0; j < height; j++) {
      const row = fire[j + fire.length - height];
      const shift = j + fire.length - height < 3 ? lean : 0;
      for (let i = 0; i < row.length; i++) {
        const dy = i < 3 ? Math.round(Math.sin(angle * 3)) : i > 8 ? Math.round(Math.cos(angle * 3)) : 0;
        dot(4 + i + shift, 14 - height + j + dy, row[i]);
      }
    }
    paint(logs, 2, 11);
    for (const [x, start] of [[3, 6], [16, 2], [6, 14]]) {
      const t = (frame + start) % 24;
      if (t >= 13) continue;
      const y = (x === 6 ? 5 : 8) - Math.round(t * (x === 6 ? 0.25 : 0.5));
      dot(x + Math.round(Math.sin(t / 2)), y, t < 10 ? "G" : "R");
    }
    return canvas;
  };
})();
return campfire_8bit;
},
function(){
const calendar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", B: "#625c7b", S: "#9093ac",
    A: "#acb9d4", U: "#78a8e7", P: "#ff9b91"
  };
  const heading = [
    "..SSS......SSS..",
    ".RSRSRRRRRRSRSR.",
    "RRBRBRRRRRRBRBRR",
    "RRRRRRRRRRRRRRRR",
    "RRRRRRRRRRRRRRRR"
  ];
  const page = [
    "WWWWWWWWWWWWWWWW",
    "WPPWAAWAAWAAWUUW",
    "WPPWAAWAAWAAWUUW",
    "WWWWWWWWWWWWWWWW",
    "WPPWAAWRRWAAWUUW",
    "WPPWAAWRRWAAWUUW",
    "WWWWWWWWWWWWWWWW",
    "WPPWAAWAAWAAWUUW",
    "WPPWAAWAAWAAWUUW",
    "WWWWWWWWWWWWWWWW",
    ".SSSSSSSSSSSSSS."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const curl = [0,0,1,1,2,3,4,4,4,4,3,2,1,1][t] || 0;
    paint(heading, 2, 2);
    page.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        const dx = 15 - i, dy = 9 - j;
        if (curl && dx < curl && dy >= 0 && dy < curl) {
          ink = dx + dy < curl - 1 ? "B" : dx + dy === curl - 1 ? "S" : "A";
        }
        dot(2 + i, 7 + j, ink);
      }
    });
    return canvas;
  };
})();
return calendar_8bit;
},
function(){
const pin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f63347", W: "#fffefd", U: "#48b9f7", C: "#94e4ff"
  };
  const marker = [
    "...RRRRR...",
    "..RRRRRRR..",
    ".RRWWRRRRR.",
    "RRWR...RRRR",
    "RRR.....RRR",
    "RRR.....RRR",
    "RRR.....RRR",
    ".RRR...RRR.",
    ".RRRRRRRRR.",
    "..RRRRRRR..",
    "...RRRRR...",
    "....RRR....",
    ".....R....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const lift = [0,0,-1,0,0,1,2,2,2,1,0,-1,0,1][t] || 0;
    const wave = (t + 22) % 32;
    const spread = [0,0,1,1,1,2,2,2,2,2,1,1,1][wave] || 0;
    const radius = 4 + spread;
    for (let x = -radius; x <= radius; x++) {
      if (Math.abs(x) < radius - 1) {
        dot(10 + x, 16, "C");
        dot(10 + x, 18, wave > 6 && wave < 11 ? "C" : "U");
      } else {
        dot(10 + x, 17, "U");
      }
    }
    paint(marker, 5, 4 - lift);
    return canvas;
  };
})();
return pin_8bit;
}
]);
