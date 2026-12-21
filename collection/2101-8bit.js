window.pixelBatch("2101-8bit",[
function(){
const chainmail_8bit = (() => {
  // 鎖かたびら　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#3d4261", B: "#576086", S: "#7c92ba", A: "#b0c9e8",
    C: "#e2f2ff", W: "#ffffff", H: "#8c4122", O: "#df8020"
  };

  const shirt = [
    "......OHHHHO......",
    "....AAOHDDHOAA....",
    "..AAASCOOOOCSBAA..",
    ".AACASBASSABDSBAA.",
    "ASACASASBSASDSBSBD",
    "SASABDSBABSDSBSBBD",
    "DSB.BASASDSBSB.BBD",
    "....DSBSBABSBD....",
    "....BASSASDSBD....",
    "....DSBSBABSBD....",
    "....BASASDSBSB....",
    "....DSBSBABSBD....",
    "....BASASDSBSB....",
    "....DSBSBABSBD....",
    "....BSASDSBSBD....",
    "....DSBS..BSBD....",
    "....BDBD..BDBD...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 20);
    const sweep = -6 + t * 0.85;
    for (let j = 0; j < shirt.length; j++) {
      const row = shirt[j];
      const dx = Math.round(Math.max(0, j - 7) * 0.14 * wave);
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        const dist = Math.abs(j + i * 0.55 - sweep);
        if (dist < 1.3 && (c === "A" || c === "C")) c = "W";
        else if (dist < 1.1 && c === "S") c = "C";
        dot(2 + i + dx, 2 + j, c);
      }
    }
    return canvas;
  };
})();
return chainmail_8bit;
},
function(){
const morningstar_8bit = (() => {
  // モーニングスター　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#ffffff", H: "#883b20", J: "#c46224",
    G: "#ffc523"
  };

  const base = [
    "............C.....",
    "......C.....S...C.",
    "......SC..WCAS.C..",
    ".......SBASSSASB..",
    "........BSWAAAS...",
    "....CC..ASAAASB...",
    ".....SSASSSASSSSD.",
    "......DBSSSSSBAA..",
    ".......DSSBSBBD...",
    ".......JDDBBD.....",
    "......JHD.SD......",
    ".....JHD...D......",
    "....JHD...........",
    "...JHD............",
    "..JHD.............",
    ".GJH..............",
    "GGH...............",
    ".H................"
  ];

  const lifted = [
    "...........C......",
    ".....C.....S..C...",
    ".....SC..WCAS.S...",
    "......SBASSSASB...",
    ".......BSWAAAS....",
    "...CC..ASAAASB....",
    "....SSASSSASSSSD..",
    ".....DBSSSSSBAA...",
    "......DSSBSBBD....",
    "......JDDBBD......",
    "......JHD.SD......",
    ".....JHD...D......",
    "....JHD...........",
    "...JHD............",
    "..JHD.............",
    ".GJH..............",
    "GGH...............",
    ".H................"
  ];

  const high = [
    "..........C.......",
    "....C.....S..C....",
    "....SC..WCAS.S....",
    ".....SBASSSASB....",
    "......BSWAAAS.....",
    "..CC..ASAAASB.....",
    "...SSASSSASSSSD...",
    "....DBSSSSSBAA....",
    ".....DSSBSBBD.....",
    ".....JDDBBD.......",
    ".....JHD.SD.......",
    "....JHD...D.......",
    "....JHD...........",
    "...JHD............",
    "..JHD.............",
    ".GJH..............",
    "GGH...............",
    ".H................"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r) {
    for (let i = -r; i <= r; i++) {
      dot(x + i, y, "W");
      dot(x, y + i, "W");
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const lift = pulse(t, 3, 15, 19, 31);
    const rows = lift > 0.68 ? high : lift > 0.28 ? lifted : base;
    paint(rows, 2, 2);
    if (t >= 12 && t < 22) {
      const r = t >= 15 && t <= 18 ? 2 : 1;
      const sx = lift > 0.68 ? 12 : lift > 0.28 ? 13 : 14;
      shine(sx, 3, r);
    }
    return canvas;
  };
})();
return morningstar_8bit;
},
function(){
const knuckleduster_8bit = (() => {
  // メリケンサック　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#6f2e18", J: "#ad501a", O: "#de7e12", G: "#ffc523",
    Y: "#ffed76", W: "#ffffff"
  };

  const flat = [
    ".....GGGG..GGGG...",
    "...GGYOOOGGOOOOG..",
    ".GGYOJ..GG..JOGOG.",
    "GYOJ.JH.JH.JH.JOJH",
    "GOJ..GG.GG.GG..JOH",
    "GOJ..OJ.OJ.OJ..JHH",
    ".GOJJOOJOOJOOJJHH.",
    "..HJOHH....HHOJH..",
    "...HHOJGGGGJOOH...",
    "....HHJOOOOJHH....",
    ".....HHHHHHHH....."
  ];

  const tilted = [
    ".....GGGG..GGGG...",
    ".GGYOOOGGOOOOGGG..",
    "GYOJ.JH.JH.JH.JOJH",
    "GOJ..GG.GG.GG..JOH",
    "GOJ..OJ.OJ.OJ..JHH",
    ".GOJJOOJOOJOOJJHH.",
    "..HJOHH....HHOJH..",
    "...HHOJGGGGJOOH...",
    "....HHJOOOOJHH....",
    ".....HHHHHHHH....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r) {
    for (let i = -r; i <= r; i++) {
      dot(x + i, y, "W");
      dot(x, y + i, "W");
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const tip = pulse(t, 6, 17, 23, 34);
    const bent = tip > 0.45;
    const dy = bent ? 6 : 5;
    paint(bent ? tilted : flat, 2, dy);
    if (t >= 8 && t < 24) {
      const idx = Math.min(3, Math.floor((t - 8) / 4));
      const sx = [4, 8, 12, 16][idx];
      const sy = dy + (idx === 0 || idx === 3 ? 2 : 0) + (bent ? 0 : 1);
      shine(sx, sy, t % 2 === 0 ? 1 : 0);
    }
    return canvas;
  };
})();
return knuckleduster_8bit;
},
function(){
const huntingrifle_8bit = (() => {
  // 猟銃　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2f2c47", B: "#50577c", S: "#7c92ba", C: "#daeefe",
    W: "#ffffff", H: "#7a341c", J: "#b35522", T: "#ee942e"
  };

  const rest = [
    "................SB",
    "...............SBD",
    "..............SBD.",
    ".............SBD..",
    "............SBD...",
    "...........SBD....",
    "..........SBTH....",
    ".........SBTJH....",
    "........BSBJH.....",
    ".......CBASD......",
    "......DBBDJD......",
    ".....HTBD..D......",
    "....HTJH.DD.......",
    "...HTJH...........",
    "..TTJH............",
    ".STJH.............",
    "SSHH..............",
    ".HH..............."
  ];

  const lifted = [
    "...............SB.",
    "..............SBD.",
    ".............SBD..",
    "............SBD...",
    "...........SBD....",
    "..........SBTH....",
    ".........SBTJH....",
    "........SBJJH.....",
    ".......CBASD......",
    "......DBBDJD......",
    ".....HTBD..D......",
    "....HTJH.DD.......",
    "...HTJH...........",
    "..TTJH............",
    ".STJH.............",
    "SSHH..............",
    ".HH..............."
  ];

  const peak = [
    "..............SB..",
    ".............SBD..",
    "............SBD...",
    "...........SBD....",
    "..........SBTH....",
    ".........SBTJH....",
    "........SBTJH.....",
    ".......CBASD......",
    "......DBBDJD......",
    ".....HTBD..D......",
    "....HTJH.DD.......",
    "...HTJH...........",
    "..TTJH............",
    ".STJH.............",
    "SSHH..............",
    ".HH..............."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function pulse(t, start, peakT, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peakT - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const lift = pulse(t, 4, 15, 20, 36);
    const rows = lift > 0.65 ? peak : lift > 0.25 ? lifted : rest;
    const y0 = lift > 0.65 ? 4 : lift > 0.25 ? 3 : 2;
    paint(rows, 2, y0);
    if (t >= 9 && t <= 20) {
      const k = t - 9;
      const sx = 9 + Math.round(k * 0.65);
      const sy = y0 + 8 - Math.round(k * 0.65);
      dot(sx, sy, "W");
      dot(sx + 1, sy - 1, "C");
    }
    return canvas;
  };
})();
return huntingrifle_8bit;
},
function(){
const cartridge_8bit = (() => {
  // 銃弾　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    j: "#521d24", H: "#86361c", J: "#b8551d", O: "#df7e16",
    T: "#f29628", G: "#ffc523", Y: "#ffed76", I: "#ffe0a8",
    W: "#ffffff"
  };

  const shape = [
    "...H...",
    "..IOT..",
    "..IOJ..",
    ".WIOJH.",
    ".WOOJH.",
    ".TOOJH.",
    ".jjjjj.",
    ".YGGJH.",
    ".YGGJH.",
    ".YGGJH.",
    ".YGGJH.",
    "GYGGJHH",
    "GYGGJHH",
    "GYGGJHH",
    "GYGGJHH",
    "GYGGJHH",
    "GGGGJHH",
    "HOOOOHH",
    "WYYYYJH",
    "HHHHHHH"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const shift = Math.round(2.4 * (1 - Math.cos(t * Math.PI / 18)));
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - 10.5;
        const dy = y - 10.5;
        const u = Math.round(0.75 * dx + 0.66 * dy + 3.0);
        const v = Math.round(-0.66 * dx + 0.75 * dy + 9.5);
        if (v < 0 || v >= shape.length || u < 0 || u >= shape[0].length) continue;
        let c = shape[v][u];
        if (c === ".") continue;
        const band = u + 1 - Math.round(shift * (v < 7 ? 0.7 : 0.9));
        if (band >= 0 && band <= 1 && "GOITYW".includes(c)) {
          c = v < 6 ? "W" : v === 18 ? "W" : "Y";
        }
        dot(x, y, c);
      }
    }
    return canvas;
  };
})();
return cartridge_8bit;
},
function(){
const chalice_8bit = (() => {
  // 聖杯　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#883b20", O: "#d97a12", G: "#ffc523", Y: "#ffed76",
    W: "#ffffff", M: "#7a1536", E: "#c91d3a", R: "#f33743",
    P: "#ff8784"
  };

  const cup = [
    "...YYYYYYYYYY...",
    ".YYJJOOOOOOJJYY.",
    "YYHHHHHHHHHHHHYY",
    "OHYWWOHHHHJJYYHO",
    ".GYYYYOOOOYYYYO.",
    ".GGYYOMRRMOOGGO.",
    ".GGYOMPRRREOGGO.",
    ".GGYOMEREREOOGO.",
    ".OGGYOMEEEMOGOO.",
    "..OGYYMMMMOGOO..",
    "...OHOGGGOOHO...",
    "....OHHOOHHO....",
    "......YGGH......",
    "......GGOH......",
    ".....YYGGOH.....",
    "...GGYYGGGGJH...",
    ".GGYYYYOOOOOOOH.",
    "..HHHHHHHHHHHH.."
  ];

  const pal = { ...palette, J: "#ad531d" };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function shine(x, y, r) {
    for (let i = -r; i <= r; i++) {
      dot(x + i, y, "W");
      dot(x, y + i, "W");
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    for (let j = 0; j < cup.length; j++) {
      const row = cup[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j, row[i]);
    }
    if (t < 14) {
      const rx = 5 + Math.round(t * 0.78);
      dot(rx, 2, "W");
      dot(rx + 1, 2, "W");
    }
    if (t > 12 && t < 25) {
      const r = pulse(t, 12, 17, 19, 25) > 0.55 ? 2 : 1;
      shine(10, 8, r);
    }
    if (t > 22 && t < 37) {
      const sy = 12 + Math.round((t - 23) * 0.45);
      const sx = sy >= 17 ? 9 - (sy - 16) : 10;
      dot(sx, sy, "W");
      dot(sx + 1, sy, "Y");
    }
    return canvas;
  };
})();
return chalice_8bit;
},
function(){
const emerald_8bit = (() => {
  // エメラルド　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    Q: "#08303b", V: "#045646", N: "#048e58", U: "#23c875",
    X: "#57f3a2", L: "#b4ffc4", W: "#ffffff"
  };

  const gem = [
    "...XXXXXXXX...",
    "..WWXXXXXXLL..",
    ".WWWUNNNNNLLQ.",
    "WWUUUNNNNNNLQQ",
    "WLXLLLLUUNNXQQ",
    "WLXLLLUUNNXXQQ",
    "WLXUULUUNXXXQQ",
    "WLXUUUUNXXXXQQ",
    "WLXUUUNXXXXUQQ",
    "WLXUUUNXXXXUQQ",
    "WLXUUNXXXXUUQQ",
    "WLXUNXXXXUUUQQ",
    "WLXNNXXXXUUUQQ",
    "WLXVLLLLLUUUQQ",
    "QXVVLLLLLUUUQQ",
    ".QXXVVVVVUUQQ.",
    "..QXXVVVVUQQ..",
    "...QQQQQQQQ..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function shine(x, y, r) {
    for (let i = -r; i <= r; i++) {
      dot(x + i, y, "W");
      dot(x, y + i, "W");
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    for (let j = 0; j < gem.length; j++) {
      const row = gem[j];
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (t >= 3 && t < 21 && i >= 3 && i <= 10 && j >= 4 && j <= 13) {
          const d = i - 3 + Math.floor((j - 4) / 2) - (t - 4) * 0.7;
          if (d >= 0 && d <= 2.2) c = d < 1.1 ? "W" : "L";
        }
        dot(4 + i, 2 + j, c);
      }
    }
    if (t >= 14 && t < 30) {
      const r = pulse(t, 14, 19, 21, 30) > 0.5 ? 2 : 1;
      shine(7, 5, r);
    }
    return canvas;
  };
})();
return emerald_8bit;
},
function(){
const keyhole_8bit = (() => {
  // 鍵穴　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1527", j: "#512131", H: "#883b20", J: "#b5581d",
    O: "#df8016", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };

  const plate = [
    "......OO......",
    "....OYYYYO....",
    "..OYFYYJYYYO..",
    ".OYFJGGGGJYYO.",
    "OYWGGHHHHGGOOO",
    "OYWGHKKKKHGOOO",
    "OYWGKKKKKKGOOO",
    "OYGGKKKKKKGOOO",
    "OYGGKKKKKKGOOO",
    "OYGGKKKKKKGOOO",
    "OYGGHKKKKGOOOO",
    "OYGGJKKKKJOOOO",
    "OYOGGKKKKGOOOH",
    ".OGGKKKKKKOOH.",
    ".HGOYYYYYYOHH.",
    "..HHOGGYGOHH..",
    "....HHOHOHH...",
    "......HHH....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  const pal = { ...palette, W: "#fffbd0" };

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const sweep = 10 - t * 0.48;
    for (let j = 0; j < plate.length; j++) {
      const row = plate[j];
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === "K" && t < 24) {
          const d = Math.abs(i - sweep + (j - 8) * 0.2);
          if (d < 0.7) c = "F";
          else if (d < 1.3) c = "G";
          else if (d < 2.0) c = "J";
          else if (d < 2.6) c = "j";
        }
        if (c !== ".") {
          ctx.fillStyle = pal[c];
          ctx.fillRect(4 + i, 2 + j, 1, 1);
        }
      }
    }
    return canvas;
  };
})();
return keyhole_8bit;
},
function(){
const woodenstake_8bit = (() => {
  // 木の杭　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#4c2935", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588", F: "#fff1c0"
  };

  const stake = [
    "............II...",
    "...........IIFI..",
    "..........ITIOFI.",
    ".........ITOITOFI",
    "........ITOJOITII",
    ".......ITOJOJHII.",
    "......ITOOJJHHD..",
    ".....ITOOJJHHD...",
    "....ITOOJJHHD....",
    "...ITOOJJHHD.....",
    "..TIIOOJJHHD.....",
    "..TFIIJJHHD......",
    ".TFIIOJJHHD......",
    ".TIIOJJHHD.......",
    "TIOJJHHD.........",
    "IOJHHD...........",
    "JJHD............."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const strike = pulse(t, 3, 6, 7, 10) + 1.25 * pulse(t, 10, 12, 14, 22);
    const step = Math.min(2, Math.round(strike * 1.4));
    const x0 = 3 - step;
    const y0 = 2 + step;
    for (let j = 0; j < stake.length; j++) {
      const row = stake[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
    return canvas;
  };
})();
return woodenstake_8bit;
},
function(){
const twentysideddie_8bit = (() => {
  // 二十面ダイス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#32305b", f: "#502260", g: "#7439a2", h: "#9556e7",
    i: "#c8a2ff", b: "#1c5ac0", c: "#3294f2", G: "#ffbf24",
    Y: "#fff18b", W: "#ffffff"
  };

  const die0 = [
    ".......hh.......",
    ".....hhiDgh.....",
    "...hhiWCDgghh...",
    ".DhiiWCCDhggghD.",
    "DchiiCCCDhggghfD",
    "DcchhCCDhggghffD",
    "DccchhDDDDghfffD",
    "DcccDggggggDfffD",
    "DcccDhiiiiDbDffD",
    "DccDhhhihhhbbDfD",
    "DcDhhGhhhihbbbDD",
    "DccDhhhhhDhbbDfD",
    "DDggDhhhDhbbffDD",
    "..DDggghDffffD..",
    "....DDggDffD....",
    "......DDDD......"
  ];

  const die1 = [
    ".......ii.......",
    ".....iiWDhh.....",
    "...iiWWCDhggD...",
    ".DiWWCCCDhgggDD.",
    "DchiCCCDDhggfffD",
    "DcchhhDDhhggfffD",
    "DccchiiiiiiDfffD",
    "DccDihhhhihDbffD",
    "DccDhhGhhhhbbDfD",
    "DcDhhhhhhhbbbbDD",
    "DccDhhhhhDbbbfDD",
    "DggDhhhhhDbbffDD",
    "..DDggghDffffD..",
    "....DDggDffD....",
    "......DDDD......",
    "................"
  ];

  const die2 = [
    ".......cc.......",
    ".....ccDDii.....",
    "...cciWCDiihh...",
    ".DciiWWCDiiihhD.",
    "DchiiiCCDhggghfD",
    "DccihhhDhggghffD",
    "DcccDhhDDDDhfffD",
    "DcccDiiiiihDfffD",
    "DccDhhhGhhhDbDfD",
    "DcDhhhhhhhDbbbDD",
    "DccDhhhihhhbbDfD",
    "DDggDhhhhDbbffDD",
    "..DDggghDffffD..",
    "....DDggDffD....",
    "......DDDD......",
    "................"
  ];

  const pipSets = [
    [[4, 4, "Y"], [11, 5, "G"], [3, 9, "Y"], [12, 10, "G"], [6, 13, "Y"]],
    [[5, 3, "Y"], [10, 4, "G"], [3, 8, "Y"], [12, 9, "G"], [7, 12, "Y"]],
    [[6, 3, "Y"], [11, 5, "G"], [4, 10, "Y"], [11, 10, "G"], [6, 13, "Y"]]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const turn = pulse(t, 4, 20, 24, 42);
    const idx = turn > 0.66 ? 2 : turn > 0.25 ? 1 : 0;
    const up = Math.round(2 * Math.sin(turn * Math.PI));
    const rows = [die0, die1, die2][idx];
    const x0 = 3;
    const y0 = 3 - up + (idx > 0 ? 1 : 0);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
    for (const [px, py, col] of pipSets[idx]) dot(x0 + px, y0 + py, col);
    if (t >= 10 && t < 19) {
      const sx = x0 + 5;
      const sy = y0 + 2;
      dot(sx, sy, "W");
      if (t >= 13 && t <= 16) {
        dot(sx - 1, sy, "W");
        dot(sx + 1, sy, "W");
        dot(sx, sy - 1, "W");
        dot(sx, sy + 1, "W");
      }
    }
    return canvas;
  };
})();
return twentysideddie_8bit;
}
]);
