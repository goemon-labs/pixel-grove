window.pixelBatch("2511-8bit",[
function(){
const mace_8bit = (() => {
  // メイス　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    O: "#d97a12", S: "#788eb7", W: "#ffffff", Y: "#ffed76", n: "#5c3322",
    t: "#b06e3c", u: "#844b2b"
  };

  const base = [
    "................W.",
    "..........W....CW.",
    "...........AC.WAB.",
    "...........SACASB.",
    "........W..CASSSBD",
    ".........SCWAAASBD",
    ".........DBASSBBSD",
    "..........DBSDD.SB",
    ".........CA.BD..DB",
    "........CASB......",
    ".......CASB.......",
    "......YASB........",
    ".....tGOO.........",
    "....tunO..........",
    "...tun............",
    "..tun.............",
    ".DC...............",
    "DBB..............."
  ];

  const lift = [
    "...............W..",
    ".........W....CW..",
    "..........AC.WAB..",
    "..........SACASB..",
    ".......W..CASSSBD.",
    "........SCWAAASBD.",
    "........DBASSBBSD.",
    ".........DBSDD.SB.",
    "........CA.BD..DB.",
    ".......CASB.......",
    "......CASB........",
    ".....YASB.........",
    "....tGOO..........",
    "....tunO..........",
    "...tun............",
    "..tun.............",
    ".DC...............",
    "DBB..............."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const up = pulse(t, 4, 16, 20, 32) > 0.45;
    paint(up ? lift : base, 2, 2);
    const dx = up ? -1 : 0;
    if (t >= 10 && t <= 16) shine(12 + dx, 3, 1, "W");
    if (t >= 16 && t <= 22) shine(18 + dx, 2, 1, "W");
    if (t >= 22 && t <= 28) shine(18 + dx, 8, 1, "W");
    return canvas;
  };
})();
return mace_8bit;
},
function(){
const warhammer_8bit = (() => {
  // ウォーハンマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", S: "#788eb7",
    W: "#ffffff", f: "#d6995b", n: "#5c3322", t: "#b06e3c", u: "#844b2b"
  };

  const base = [
    ".......CCC..C..W..",
    "......CWCC.CCAWW..",
    "......AWCAACAABW..",
    ".......AASCSSBBCC.",
    "........CSSDBBDCC.",
    "........fSSDDDAAC.",
    ".......ftu.DBSSAWW",
    "......ftu...DBAAWW",
    ".....ASB.....DBAAD",
    "....ftu.......DAD.",
    "...ftu.........D..",
    "..ASB.............",
    ".ftu..............",
    ".Atn..............",
    "ABn...............",
    "BB................"
  ];

  const slam = [
    "........CCC..C.W..",
    ".......CWCC.CCAWW.",
    ".......AWCAACAABW.",
    "........AASCSSBBCC",
    ".........CSSDBBDCC",
    "........ftSSDDDAAC",
    ".......ftu.DBSSAWW",
    "......ftu...DBAAWW",
    ".....ASB.....DBAAD",
    "....ftu.......DAD.",
    "...ftu.........D..",
    "..ASB.............",
    ".ftu..............",
    ".Atn..............",
    "ABn...............",
    "BB................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const hit = pulse(t, 6, 18, 22, 34) > 0.45;
    paint(hit ? slam : base, 2, 3);
    if (t >= 16 && t <= 26) {
      shine(hit ? 19 : 18, 10, pulse(t, 16, 20, 22, 26) > 0.5 ? 1 : 0, "W");
    }
    if (t >= 26 && t <= 34) {
      shine(hit ? 10 : 9, 4, 1, "W");
    }
    return canvas;
  };
})();
return warhammer_8bit;
},
function(){
const ironscythe_8bit = (() => {
  // 死神の大鎌　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", E: "#bd1734", M: "#7a1536",
    P: "#ff7f7d", R: "#f33743", S: "#788eb7", W: "#ffffff", d: "#2c2938",
    g: "#413e52", m: "#5f5d74", s: "#86869e"
  };

  const base = [
    ".........SSAAAA....",
    "......SSCCCCCCAA...",
    "....SACAAAASSPCA...",
    "...SCAASSSggPRMA...",
    "..SCASSSggddPPRMA..",
    "..SASggdd...PRRE...",
    ".SCASd......smER...",
    ".SASg......sm.EER..",
    ".SBd......sm...RRR.",
    "SAS......sm.....RE.",
    "SB......sm.........",
    "S......sm..........",
    "......sm...........",
    ".....sm............",
    "....sm.............",
    "...sm..............",
    "..Asd..............",
    ".Asg...............",
    ".gg................"
  ];

  const reap = [
    "........SSAAAA.....",
    ".....SSCCCCCCAA....",
    "...SACAAAASSPCA....",
    "..SCAASSSggPRMA....",
    ".SCASSSggddPPRMA...",
    ".SASggdd...PRRE....",
    "SCASd......smER....",
    "SASg......sm.EER...",
    "SBd......sm...RRR..",
    "AS......sm.....RE..",
    "B......sm..........",
    "......sm...........",
    ".....sm............",
    "....sm.............",
    "...sm..............",
    "..sm...............",
    ".Asd...............",
    ".Asg...............",
    ".gg................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 22 || y >= 22) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const cut = pulse(t, 4, 18, 22, 38) > 0.45;
    paint(cut ? reap : base, 2, 2);
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const sx = Math.round((cut ? 16 : 17) - k * 14);
      const sy = Math.round(4 - Math.sin(k * Math.PI) * 1.4 + k * 8);
      dot(sx, sy, "W");
      dot(sx - 1, sy + 1, "C");
      if (k > 0.8) shine(sx, sy, 1, "W");
    }
    return canvas;
  };
})();
return ironscythe_8bit;
},
function(){
const lance_8bit = (() => {
  // 騎士槍　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    J: "#ad531d", O: "#d97a12", S: "#788eb7", W: "#ffffff", Y: "#ffed76",
    a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff",
    n: "#5c3322", t: "#b06e3c", u: "#844b2b"
  };

  const lance = [
    ".................W",
    "................CW",
    "...............Web",
    "..............WCA.",
    ".............WecA.",
    "............WCcb..",
    "...........WWcA...",
    "..........WecA....",
    ".........WWcb.....",
    "........WecA......",
    ".......WWCA.......",
    "...YYWWeca........",
    "..SSSWCcb.........",
    "..SSSGAB..........",
    "...tuDBB..........",
    "..tunDB...........",
    ".GYn..............",
    "OJ................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 22 || y >= 22) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const d = pulse(t, 6, 15, 19, 30) > 0.45 ? 1 : 0;
    paint(lance, 2 + d, 3 - d);
    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      sheen(lance, 2 + d, 3 - d, -9 + k * 23, -1.0, 2.0, (c, dist) => {
        if (c === "a" || c === "b" || c === "n" || c === "u" || c === "t") return null;
        return dist < 1.0 ? "W" : "i";
      });
    }
    return canvas;
  };
})();
return lance_8bit;
},
function(){
const ironclaws_8bit = (() => {
  // 鉄の鉤爪　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", G: "#ffc523", S: "#788eb7",
    W: "#ffffff", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e"
  };

  const gauntlet = [
    "...ggggBs..",
    "..mggggBAs.",
    "..mgGggBAB.",
    "..mggggBAB.",
    ".mmddddBs..",
    ".ggddddBAs.",
    ".ggdGddBAB.",
    ".ggddddBAB.",
    ".ggddddBB..",
    "..gddddBAs.",
    "..gdGddBAB.",
    "..gddddBB..",
    "...ddddB..."
  ];

  const clawTop = [
    "..SSAAAA...",
    ".SAWWWWCAS.",
    "SCASBBBBBWA",
    ".BB......AB"
  ];

  const clawMid = [
    ".SSAAAAAA..",
    "SWWWCCCCWW.",
    ".BBBBBBBBAW",
    ".........AB"
  ];

  const clawBot = [
    "BBSSSSSS...",
    "AAAACCCCAS.",
    ".BBBBBBBBWS",
    "........SAB"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const sp = pulse(t, 6, 16, 22, 34) > 0.45 ? 1 : 0;
    paint(clawTop, 9, 3 - sp);
    paint(clawMid, 9 + sp, 9);
    paint(clawBot, 9, 14 + sp);
    paint(gauntlet, 2, 4);
    if (t >= 12 && t <= 20) shine(19, 4 - sp, 1, "W");
    if (t >= 18 && t <= 26) shine(19 + sp, 10, 1, "W");
    if (t >= 24 && t <= 32) shine(19, 16 + sp, 1, "W");
    return canvas;
  };
})();
return ironclaws_8bit;
},
function(){
const steelknuckles_8bit = (() => {
  // 鋼の拳甲　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", G: "#ffc523",
    J: "#ad531d", S: "#788eb7", W: "#ffffff", d: "#2c2938", g: "#413e52",
    m: "#5f5d74"
  };

  const knuckle = [
    "......SSCCCCCC..",
    "......SBWWWWWWSS",
    "......SBWWWWWWAD",
    "..mmm.SBCCCCCAAD",
    ".dggmmSBCCCCCDCS",
    ".dgmm.SBCCCCCDAD",
    "dGGd..SBCCCCCCAB",
    "dGGd..SBCCCCCDCS",
    "dJJd..BBAAAAADAD",
    "dJJd..BBAAAAAABB",
    ".dgmm.BBAAAAADCS",
    ".dggmmBBAAAAADAD",
    "..mmm.BBSSSSSSBB",
    "......BBSSSSSDCS",
    "......BBSSSSSDAD",
    "......BBSSBBBB.."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 20 || y >= 20) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const dx = pulse(t, 6, 12, 16, 28) > 0.45 ? 1 : 0;
    paint(knuckle, 2 + dx, 2);
    const studs = [[16,3],[16,7],[16,11],[16,15]];
    for (let i = 0; i < studs.length; i++) {
      const s = 10 + i * 6;
      if (t >= s && t <= s + 6) shine(studs[i][0] + dx, studs[i][1], t === s + 3 ? 1 : 0, "W");
    }
    return canvas;
  };
})();
return steelknuckles_8bit;
},
function(){
const silverdagger_8bit = (() => {
  // 銀の短剣　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", G: "#ffc523", H: "#883b20",
    L: "#7fe677", O: "#d97a12", S: "#788eb7", U: "#28a653", W: "#ffffff",
    Y: "#ffed76", d: "#2c2938", g: "#413e52", m: "#5f5d74", q: "#d3ffd1"
  };

  const base = [
    "..............W",
    ".............WW",
    "............CWS",
    "...........CWSB",
    "..........CWSB.",
    ".........CWASB.",
    "........CWASB..",
    "..G....CWASB...",
    "...OG.CWAAB....",
    "....OGqLGB.....",
    ".....mLUO......",
    "....dg.GOO.....",
    "...dg...OG.....",
    "..dg.....O.....",
    ".HY............",
    "HO............."
  ];

  const alt = [
    ".............W.",
    "............WW.",
    "...........CWS.",
    "..........CWSB.",
    ".........CWSB..",
    "........CWASB..",
    ".......CWASB...",
    ".G....CWASB....",
    "..OG.CWAAB.....",
    "...OGqLGB......",
    "....mLUO.......",
    "...dg.GOO......",
    "..dg...OG......",
    "..dg....O......",
    ".HY............",
    "HO............."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 19 || y >= 19) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const w = Math.sin(t * Math.PI / 10) * pulse(t, 0, 8, 22, 30);
    const altOn = Math.abs(w) > 0.48;
    paint(altOn ? alt : base, 2, 2);
    if (t >= 12 && t <= 22) {
      shine(altOn ? 15 : 16, 2, t >= 16 && t <= 18 ? 1 : 0, "W");
    }
    if (t >= 20 && t <= 32) {
      dot(altOn ? 7 : 8, 11, "W");
      dot(altOn ? 8 : 9, 12, "q");
    }
    return canvas;
  };
})();
return silverdagger_8bit;
},
function(){
const sabre_8bit = (() => {
  // サーベル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0", G: "#ffc523",
    O: "#d97a12", S: "#788eb7", T: "#f79f2a", W: "#ffffff", Y: "#ffed76",
    d: "#2c2938", g: "#413e52"
  };

  const base = [
    ".................W",
    "................CW",
    "...............CWB",
    "..............CWSB",
    ".............CWAB.",
    "............CWSB..",
    "...........CWAB...",
    "..........CWSB....",
    ".........CWAB.....",
    "........CWSB......",
    "....G..CWAB.......",
    "....GGCWAB........",
    ".....GGGB.........",
    "....dg.GG.........",
    "...dg...GO........",
    "..dg....GO........",
    ".FYGGGGGO.........",
    "GYTOOOOO.........."
  ];

  const lift = [
    "................W.",
    "...............CW.",
    "..............CWB.",
    ".............CWSB.",
    "............CWAB..",
    "...........CWSB...",
    "..........CWAB....",
    ".........CWSB.....",
    "........CWAB......",
    ".......CWSB.......",
    "...G..CWAB........",
    "...GGCWAB.........",
    "....GGGB..........",
    "...dg.GG..........",
    "...dg..GO.........",
    "..dg...GO.........",
    ".FYGGGGGO.........",
    "GYTOOOOO.........."
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const up = pulse(t, 6, 18, 24, 38) > 0.45;
    paint(up ? lift : base, 2, 2);
    if (t >= 12 && t <= 32) {
      const k = (t - 12) / 20;
      dot(Math.round((up ? 8 : 9) + k * 10), Math.round(13 - k * 11), "W");
      if (k > 0.8) shine(up ? 18 : 19, 2, 1, "W");
    }
    if (t >= 26 && t <= 34) shine(8, 18, 1, "F");
    return canvas;
  };
})();
return sabre_8bit;
},
function(){
const flamberge_8bit = (() => {
  // フランベルジュ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", E: "#bd1734",
    G: "#ffc523", J: "#ad531d", M: "#7a1536", O: "#d97a12", P: "#ff7f7d",
    R: "#f33743", S: "#788eb7", W: "#ffffff", Y: "#ffed76"
  };

  const base = [
    "................SA",
    "...............CWB",
    ".............CWASD",
    "............CWSB..",
    "............WCAD..",
    "..........CWASB...",
    "..........CWSD....",
    ".........CWASD....",
    ".......CCWAB......",
    "...Y...CWASD......",
    "...GO.CWASB.......",
    "....OGCWSB........",
    ".....OGYBD........",
    "....REOGY.........",
    "...RE..OGY........",
    "..PM....JO........",
    ".GY...............",
    "OJ................"
  ];

  const alt = [
    "...............SA.",
    "..............CWB.",
    "............CWASD.",
    "...........CWSB...",
    "...........WCAD...",
    ".........CWASB....",
    ".........CWSD.....",
    "........CWASD.....",
    "......CCWAB.......",
    "..Y...CWASD.......",
    "..GO.CWASB........",
    "...OGCWSB.........",
    "....OGYBD.........",
    "...REOGY..........",
    "..RE..OGY.........",
    "..PM...JO.........",
    ".GY...............",
    "OJ................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function shine(x, y, r, ink = "W") {
    dot(x, y, ink);
    for (let i = 1; i <= r; i++) {
      dot(x - i, y, ink); dot(x + i, y, ink);
      dot(x, y - i, ink); dot(x, y + i, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const altOn = Math.sin(t * Math.PI / 24) > 0.48;
    paint(altOn ? alt : base, 2, 2);
    if (t >= 6 && t <= 36) {
      const k = (t - 6) / 30;
      const sx = Math.round((altOn ? 8 : 9) + k * 10 - Math.sin(k * Math.PI * 6) * 0.9);
      const sy = Math.round(13 - k * 11 - Math.sin(k * Math.PI * 6) * 0.7);
      shine(sx, sy, t % 6 < 2 ? 1 : 0, "W");
    }
    return canvas;
  };
})();
return flamberge_8bit;
},
function(){
const runeblade_8bit = (() => {
  // ルーンブレード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e", S: "#788eb7",
    W: "#ffffff", a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff",
    i: "#ccf3ff", z: "#182147"
  };

  const sword = [
    "................WW",
    "...............CWW",
    "..............CWAS",
    ".............CWeSD",
    "............CWASBD",
    "...........CWcSBD.",
    "..........CWASBD..",
    ".........CWeSBD...",
    "........CWASBD....",
    "...A...CWcSBD.....",
    "...SA.CWASBD......",
    "....ASCWeBD.......",
    ".....ASCD.........",
    "....ba.SA.........",
    "...cb...AS........",
    "..za.....SD.......",
    ".CS...............",
    "DB................"
  ];

  function dot(x, y, ink) {
    if (ink === "." || x < 1 || y < 1 || x >= 21 || y >= 21) return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    }
  }

  function sheen(rows, x, y, pos, slope, width, mapFn) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const d = (x + i) + (y + j) * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(c, d, x + i, y + j);
          if (nc) dot(x + i, y + j, nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(sword, 2, 2);
    const runes = [[10,13],[12,11],[14,9],[16,5]];
    for (let i = 0; i < runes.length; i++) {
      const [rx, ry] = runes[i];
      const wave = Math.sin((t * 2 * Math.PI / 48) - i * 1.0);
      dot(rx, ry, wave > 0.5 ? "W" : wave > 0.1 ? "i" : wave > -0.4 ? "e" : "c");
    }
    if (t >= 20 && t <= 36) {
      const k = (t - 20) / 16;
      sheen(sword, 2, 2, -9 + k * 23, -1.0, 1.8, (c, d) => {
        if (c === "z" || c === "a" || c === "b" || c === "c" || c === "e" || c === "i") return null;
        return d < 0.9 ? "W" : "C";
      });
    }
    return canvas;
  };
})();
return runeblade_8bit;
}
]);
