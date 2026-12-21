window.pixelBatch("2801-8bit",[
function(){
const varsityjacket_8bit = (() => {
  // スタジャン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#182248", n: "#24366e", b: "#385298", l: "#5878c0",
    s: "#889cc2", a: "#bacce8", w: "#e8f0fa", W: "#ffffff",
    d: "#98182e", r: "#d82c3e", R: "#fa6066",
    g: "#f8c43a", m: "#c6d0e2", G: "#fffce0"
  };

  const collar = [
    "...rkkkr...",
    "..Rwrwrwd..",
    "..rRrrRrd.."
  ];
  const torso = [
    "nbllllbbnnk",
    "nblllmbbnkk",
    "bblllnbWrgk",
    "bblllmbgwgk",
    "bblllnbbRdk",
    "bblllmbbnnk",
    "bblllnbbnnk",
    "nbwwlnbwwkk",
    "nblllmbbnnk",
    "nbbbbbbnnkk",
    ".rRrrrrrrd.",
    ".wawawwawa.",
    ".rdrrrrddd."
  ];
  const sleeveL = [
    ".Wwaa",
    "WWwaa",
    "Wwwas",
    "Wwwas",
    "wwass",
    "wwass",
    "waass",
    "waass",
    "aasss",
    "Rrrdd",
    "wawas",
    "rddds"
  ];
  const sleeveR = [
    "aaww.",
    "aawWs",
    "aawws",
    "aawws",
    "aawss",
    "aawss",
    "aaass",
    "aaass",
    "assss",
    "rrddd",
    "awsaw",
    "ddddd"
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph);

    // 白革の両袖（内側に1px重ねて身頃との隙間を防止）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * u * 1.1);
      for (let i = 0; i < 5; i++) {
        dot(3 + i + dx, 6 + j, sleeveL[j][i]);
        dot(16 + i + dx, 6 + j, sleeveR[j][i]);
      }
    }
    // 襟
    for (let j = 0; j < collar.length; j++) {
      for (let i = 0; i < collar[j].length; i++) dot(7 + i, 3 + j, collar[j][i]);
    }
    // 紺の身頃
    for (let j = 0; j < torso.length; j++) {
      for (let i = 0; i < torso[j].length; i++) dot(6 + i, 6 + j, torso[j][i]);
    }
    // 前開きのスナップボタンが順に光る
    const btns = [7, 9, 11, 13, 15];
    const shine = ((t / N) * 8) % 8;
    for (let i = 0; i < btns.length; i++) {
      const lit = Math.abs(shine - i) < 0.9;
      dot(11, btns[i], lit ? "W" : "m");
      if (lit && t % 4 < 2) dot(11, btns[i] - 1, "G");
    }
    return canvas;
  };
})();
return varsityjacket_8bit;
},
function(){
const trenchcoat_8bit = (() => {
  // トレンチコート　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#523220", d: "#7a5838", m: "#a88056", b: "#d0aa78",
    l: "#eacc9c", h: "#fae8c2", g: "#e0ba86", G: "#fff6d0"
  };

  const sleeveL = ["lbb", "lbb", "lbm", "bbm", "bbm", "bmm", "bmm", "lmd", "ddd"];
  const sleeveR = ["bmd", "bmd", "mmd", "mmd", "mmd", "mdd", "mdd", "ddd", "ddd"];
  const upper = [
    "..dklkkd..",
    ".lhlkbmmd.",
    ".lblklbmd.",
    ".bblbbmmd.",
    ".bbkbbkmd.",
    ".bbbmbmmd.",
    ".bbkbbkmd.",
    ".bbbbbmmd."
  ];
  const skirt = [
    "..lbbkmm..",
    "..lbbkmm..",
    ".lbbbkmmm.",
    ".lbmbbkmm.",
    ".lbmbbkmm.",
    "lbbmbdkmmd",
    "lbbmbdkmmd",
    "lbmbbdkmmd",
    ".ddmddddk."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.5 + 0.5;
    const bSway = Math.sin(ph - 0.55) * 0.5 + 0.5;

    // 両袖（内側に重ねて隙間ゼロ）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * 0.7);
      for (let i = 0; i < 3; i++) {
        dot(4 + i + dx, 4 + j, sleeveL[j][i]);
        dot(15 + i + dx, 4 + j, sleeveR[j][i]);
      }
    }
    // 上半身・襟・肩当て
    for (let j = 0; j < upper.length; j++) {
      for (let i = 0; i < upper[j].length; i++) dot(6 + i, 2 + j, upper[j][i]);
    }
    // 肩当て（エポレット）
    dot(5, 3, "h"); dot(6, 3, "l"); dot(7, 3, "k");
    dot(14, 3, "k"); dot(15, 3, "l"); dot(16, 3, "m");

    // 広がる裾（右へふんわり揺れる）
    for (let j = 0; j < skirt.length; j++) {
      const u = j / (skirt.length - 1);
      const dx = Math.round(sway * Math.pow(u, 1.3) * 1.6);
      const r = skirt[j];
      for (let i = 0; i < r.length; i++) dot(6 + i + dx, 11 + j, r[i]);
    }
    // 腰ベルトと金バックル
    for (let x = 7; x <= 14; x++) {
      dot(x, 10, x > 11 ? "d" : "m");
    }
    dot(9, 10, "G"); dot(10, 10, "g"); dot(11, 10, "d");
    // 結んだベルトの先（右へ揺れる）
    const tx1 = 10 + Math.round(bSway * 1.0);
    const tx2 = 11 + Math.round(bSway * 1.6);
    dot(10, 11, "l"); dot(11, 11, "b");
    dot(tx1, 12, "l"); dot(tx1 + 1, 12, "d");
    dot(tx1 + (bSway > 0.4 ? 1 : 0), 13, "l"); dot(tx1 + 1 + (bSway > 0.4 ? 1 : 0), 13, "d");
    dot(tx2, 14, "b"); dot(tx2 + 1, 14, "d");
    dot(tx2 + 1, 15, "m");
    return canvas;
  };
})();
return trenchcoat_8bit;
},
function(){
const downjacket_8bit = (() => {
  // ダウンジャケット　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#343444", s: "#8a2a10", d: "#c24816", o: "#ea6c1e",
    l: "#fc9838", h: "#ffce72", g: "#fff0be", m: "#9ca4b8", w: "#dce4f4"
  };

  const base = [
    "......sddddss.....",
    ".....lhossossd....",
    "....lhloooloood...",
    "..lhlolhlklooodo..",
    ".lho.lhhoklooodod.",
    ".ooo.ddddkddddood.",
    ".ddd.lghokloooddd.",
    ".lho.loooolooodho.",
    ".ooo.ddddkddddood.",
    ".ddd.lhhoklooosdd.",
    ".lho.soooolooodho.",
    ".ooo.ddddkddddood.",
    ".ddd.lhhokloooddd.",
    ".ddd.looooloooddd.",
    ".....ddddkdddds...",
    ".....ssssssssss..."
  ];

  const puffRows = [
    "......sddddss.....",
    ".....lhhssossd....",
    "....lhgoolloood...",
    "..lhlolhlklooodo..",
    "lhlo.lhhoklooododh",
    "looo.ddddkddddoood",
    "sddd.lghokloooddds",
    "lhoo.lhooolooodhoo",
    "looo.ddddkddddoood",
    "sddd.lghoklooosdds",
    "lhoo.lhooolooodhoo",
    "looo.ddddkddddoood",
    "sddd.lhhokloooddds",
    "sddd.looooloooddds",
    ".....ddddkdddds...",
    ".....ssssssssss..."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.5 + 0.5;
    const art = breath > 0.5 ? puffRows : base;
    for (let j = 0; j < art.length; j++) {
      const r = art[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 3 + j, r[i]);
    }
    // ファスナーの引き手（息づいてわずかに上下）
    const py = breath > 0.65 ? 5 : 6;
    dot(11, py, "w"); dot(11, py + 1, "m");
    return canvas;
  };
})();
return downjacket_8bit;
},
function(){
const yukata_8bit = (() => {
  // 浴衣　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#14204c", b: "#243a7e", l: "#3856a6", s: "#9cb6e0",
    w: "#dceaf8", W: "#fffefc", y: "#ffe26e", g: "#44a276",
    d: "#90182e", r: "#d62c40", R: "#fc626c"
  };

  const sleeveL = [
    "lbbbb",
    "lbWbb",
    "lWygb",
    "lbwbb",
    "bbbbb",
    "bbWbb",
    "bggbk",
    "kkkkk"
  ];
  const sleeveR = [
    "bbbkk",
    "bbWbk",
    "bgyWk",
    "bbwkk",
    "bbbkk",
    "bWkkk",
    "bbgkk",
    "kkkkk"
  ];
  const torso = [
    "..llkklb..",
    "..bllkbb..",
    "..lbbkbb..",
    "..lbblkk..",
    ".dRRrrddd.",
    ".yyyyyyyy.",
    ".drRrrddd.",
    ".bbbbbbkk.",
    ".bWblbbkk.",
    ".Wygbbbkk.",
    ".bwbbbbkk.",
    ".bbblwWbk.",
    ".blgWygbk.",
    ".bbbkbwwk.",
    ".lbWbbkkk.",
    ".kkgbkwwk.",
    ".kkkkkwyk.",
    ".kkkkkkkk."
  ];
  const obiTail = [
    "Rr..rd",
    "Rr..rd",
    "rd..dk"
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph);

    // 左右の長い袂（内側に1px重ねて肩の隙間を防止）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const dx = Math.round(sway * u * 1.1);
      for (let i = 0; i < 5; i++) {
        dot(3 + i + dx, 5 + j, sleeveL[j][i]);
        dot(16 + i + dx, 5 + j, sleeveR[j][i]);
      }
    }
    // 藍地の身頃（白の朝顔柄）
    for (let j = 0; j < torso.length; j++) {
      const u = Math.max(0, (j - 7) / 10);
      const dx = Math.round(sway * u * 0.9);
      const r = torso[j];
      for (let i = 0; i < r.length; i++) dot(7 + i + dx, 3 + j, r[i]);
    }
    // 赤い帯の結び目と垂れ先
    dot(11, 8, "R"); dot(12, 8, "y"); dot(13, 8, "r");
    for (let j = 0; j < obiTail.length; j++) {
      const u = (j + 1) / obiTail.length;
      const dx = Math.round(Math.sin(ph - 0.6) * u * 1.15);
      for (let i = 0; i < obiTail[j].length; i++) {
        dot(9 + i + dx, 10 + j, obiTail[j][i]);
      }
    }
    return canvas;
  };
})();
return yukata_8bit;
},
function(){
const furisode_8bit = (() => {
  // 振袖　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#761026", d: "#b01a34", r: "#e23044", R: "#fc666c",
    o: "#9c6814", g: "#d69e24", y: "#face44", Y: "#fff4a2",
    p: "#ffa8c6", P: "#ffd6e8", s: "#bac8e0", w: "#fcfaf6", e: "#58a868"
  };

  const sleeveL = [
    "RRrrrr",
    "RrPprr",
    "rPypdr",
    "rrpprd",
    "rryrdr",
    "ryyydr",
    "ryredk",
    "rPrddk",
    "pPydkr",
    "yyyykr",
    "rprdkd",
    "rredkd",
    ".ddkk."
  ];
  const sleeveR = [
    "rrrrdd",
    "rPprdd",
    "rppdkd",
    "rrdrkd",
    "ryyokd",
    "ryrokd",
    "rPpokd",
    "rppekd",
    "yyyykd",
    "rrddkd",
    "rdpdkd",
    "rredkd",
    ".kkkk."
  ];
  const torso = [
    "..wwkww...",
    "..ywgws...",
    "..rywwk...",
    "..rrwkk...",
    ".ryyYygo..",
    ".drrrrdd..",
    ".gyyYygo..",
    ".rRrrrrd..",
    ".ryyrprd..",
    ".eyrrPpd..",
    ".rrpPprd..",
    ".rPPyrdk..",
    ".rrerrek..",
    ".rryprdk..",
    ".rrPPyok..",
    ".drdredk..",
    ".yyyyggo..",
    ".kkkkkkk.."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    // 長く垂れ下がる両袖（内側に1px重ねて身頃との隙間を防止）
    for (let j = 0; j < sleeveL.length; j++) {
      const u = j / (sleeveL.length - 1);
      const wL = Math.round(Math.sin(ph - u * 1.9 + 0.35) * u * 1.1);
      const wR = Math.round(Math.sin(ph - u * 1.9) * u * 1.1);
      for (let i = 0; i < 6; i++) {
        dot(3 + i + wL, 4 + j, sleeveL[j][i]);
        dot(15 + i + wR, 4 + j, sleeveR[j][i]);
      }
    }
    // 身頃と金帯
    for (let j = 0; j < torso.length; j++) {
      const u = Math.max(0, (j - 7) / 10);
      const dx = Math.round(Math.sin(ph - u * 0.9) * u * 0.6);
      const r = torso[j];
      for (let i = 0; i < r.length; i++) dot(7 + i + dx, 3 + j, r[i]);
    }
    // 金帯のリボンと赤い帯締め・帯留め
    dot(10, 7, "Y"); dot(11, 7, "r"); dot(12, 7, "R"); dot(13, 7, "y");
    dot(11, 8, "Y"); dot(12, 8, "g");
    const sp = t % 24;
    if (sp >= 4 && sp <= 10) {
      dot(9, 7, "w");
      if (sp >= 6 && sp <= 8) {
        dot(9, 6, "Y"); dot(9, 8, "Y");
      }
    }
    return canvas;
  };
})();
return furisode_8bit;
},
function(){
const pleatedskirt_8bit = (() => {
  // プリーツスカート　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161e3e", n: "#223060", b: "#344a88", l: "#bacce8",
    d: "#1a543e", g: "#2e8a60", G: "#52b884",
    s: "#a8bad9", w: "#f4f8ff", m: "#788098"
  };

  function dot(x, y, c) {
    if (!c || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 11.5;

    // ウエストベルト
    for (let y = 4; y <= 6; y++) {
      for (let x = 6; x <= 17; x++) {
        let c = x > 14 ? "k" : "n";
        if (y === 5) c = x > 14 ? "d" : "g";
        if (x === 15 && y === 5) c = "m";
        if (y === 6) c = "k";
        dot(x, y, c);
      }
    }
    // ひだと格子柄（左から右へ波打って開く）
    const pleats = 6;
    for (let y = 7; y <= 18; y++) {
      const u = (y - 7) / 11;
      const spreadL = Math.max(0, Math.sin(ph)) * u * 1.1;
      const spreadR = Math.max(0, Math.sin(ph - 1.6)) * u * 1.1;
      const x0 = Math.round(cx - 5.8 - u * 2.5 - spreadL);
      const x1 = Math.round(cx + 5.8 + u * 2.5 + spreadR);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - x0) / Math.max(1, x1 - x0);
        const wave = Math.sin(ph - nx * 4.2) * u * u * 0.9;
        const py = y - (wave > 0.45 ? 1 : 0);
        if (py < 7 || py > 19) continue;

        const pPos = nx * pleats;
        const pf = pPos - Math.floor(pPos);
        const crease = pf < 0.16;
        const shadow = pf < 0.38;
        const hG = y === 9 || y === 14 || y === 17;
        const hW = y === 12 || y === 16;
        const vG = pf > 0.52 && pf < 0.72;
        const vW = pf >= 0.78 && pf < 0.92;

        let c = "n";
        if (crease) c = "k";
        else if (shadow) c = (hW || vW) ? "s" : (hG || vG) ? "d" : "k";
        else if (hW || vW) c = "w";
        else if (hG || vG) c = nx < 0.65 ? "G" : "g";
        else if (nx < 0.5 && pf > 0.7) c = "b";

        if (py === 18 && !crease) c = shadow ? "k" : "l";
        dot(x, py, c);
      }
    }
    for (let p = 1; p < pleats; p++) {
      const hx = Math.round(4 + (p / pleats) * 15);
      dot(hx, 18, "k");
    }
    return canvas;
  };
})();
return pleatedskirt_8bit;
},
function(){
const hightops_8bit = (() => {
  // ハイカットスニーカー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#7a1222", d: "#b62030", r: "#e43442", R: "#ff7276",
    s: "#889cc2", a: "#b8cbe6", w: "#eaf2fc", W: "#ffffff",
    l: "#4c5672", m: "#9ca6ba"
  };

  const shoe = [
    "......W...........",
    ".aalllW...........",
    ".arRRRw...........",
    ".krrraWm..........",
    ".krrWWrWm.........",
    ".krrWRWrm.........",
    ".krrWWrWwm........",
    ".krrrrrWwwm.......",
    ".drrrrrrWwwa......",
    ".krrrrrrrraaawww..",
    ".krrrrrrddaaWWwwa.",
    ".kdddddddaawWWWWs.",
    ".ssssssssssssssss.",
    ".wWWWWWWWWWWWWWWs.",
    ".drrrrrrrrrrrrrrs.",
    ".awwwwwwwwwwwwwas."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 0.5 + 0.5;
    const heelLift = bounce > 0.45 ? 1 : 0;

    // 右向きの赤いハイカットスニーカー（かかと側が浮いて弾む）
    for (let j = 0; j < shoe.length; j++) {
      const r = shoe[j];
      for (let i = 0; i < r.length; i++) {
        if (r[i] === ".") continue;
        const leftLift = i < 11 ? heelLift : 0;
        dot(2 + i, 4 + j - leftLift, r[i]);
      }
    }

    // 揺れる白い靴ひもの先
    const sw = Math.round(Math.sin(ph - 0.8) * 1.0);
    dot(9 + sw, 6 - heelLift, "W");
    dot(10 + sw, 7 - heelLift, "w");
    return canvas;
  };
})();
return hightops_8bit;
},
function(){
const leathershoe_8bit = (() => {
  // 革靴　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#261612", d: "#361c14", b: "#58301e", l: "#80482a",
    h: "#ac6c42", s: "#e8c298", W: "#fffaf0", w: "#42281c"
  };

  const rows = [
    "..d...ld..........",
    "..bkklkbl.........",
    "..bbbblbbk........",
    "..bbbbbllbll......",
    "..bbbbbbbllhhlb...",
    ".dbbbbbbbblhhhlbd.",
    ".dbbbbbbbbdbhhbddd",
    ".ddbbbbbdddbbbbddd",
    ".wwwwwwwwwdwwwwww.",
    ".kkkkk....kkkkkkk.",
    ".kkkkk............"
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.7);
    const shineX = 4 + (t / N) * 20;

    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        const x = 2 + i;
        const y = 6 + j + bob;
        // つま先から甲へ滑る白い光沢の帯
        if (j >= 2 && j <= 6 && i >= 6 && ch !== "k") {
          const dist = Math.abs((x + (j - 3) * 0.8) - shineX);
          if (shineX < 21 && dist < 0.8) ch = "W";
          else if (shineX < 21 && dist < 1.8) ch = "s";
        }
        dot(x, y, ch);
      }
    }
    return canvas;
  };
})();
return leathershoe_8bit;
},
function(){
const knitbeanie_8bit = (() => {
  // ニット帽　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#123428", g: "#1e523e", m: "#307a58", l: "#54a676",
    s: "#98d6a8", W: "#e8f8e8"
  };

  const pom = [
    ".lm.",
    "sWmg",
    "lmgd",
    ".dd."
  ];
  const body = [
    ".....gmggd......",
    "...mlglmgmgd....",
    "..mlgmlgmgmgd...",
    ".mlgmglmgmgmgd..",
    ".mgmlglgmgmgmd..",
    "dglmlgmgmgmgmgd.",
    "dgggggggggggggd.",
    "mlglmlglglgmgmgd",
    "lmgmlglglgmgmgmd",
    "gmgmgmggmgmgmgdd",
    "gmgmgmggmgmgmgdd",
    "dddddddddddddddd"
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pomDx = Math.round(Math.sin(ph) * 1.15);
    const pomDy = Math.abs(Math.sin(ph)) > 0.7 ? 1 : 0;
    const shineX = 3 + (t / N) * 16;

    // 本体と折り返しリブ
    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        const x = 3 + i;
        if ((ch === "l" || ch === "m") && j < 10 && Math.abs(x - shineX) < 1.3) {
          ch = Math.abs(x - shineX) < 0.6 ? "W" : "s";
        }
        dot(x, 6 + j, ch);
      }
    }
    // 左右にこくんと揺れるぽんぽん
    for (let j = 0; j < pom.length; j++) {
      for (let i = 0; i < 4; i++) {
        dot(9 + i + pomDx, 2 + j + pomDy, pom[j][i]);
      }
    }
    return canvas;
  };
})();
return knitbeanie_8bit;
},
function(){
const beret_8bit = (() => {
  // ベレー帽　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#340e1a", d: "#4c1426", m: "#7a1e38", b: "#a8304c",
    l: "#d4526c", h: "#f498a6"
  };

  const base = [
    ".....llllbbb......",
    "...lhhllbbbbbm....",
    "..lhllbbbbbbmmm...",
    ".lllbbbbbbbbmmmd..",
    ".lbbbbbbbbmmmmdd..",
    "mbbbbbbbmmmmmmdd..",
    ".mmmmmbbmmmddddd..",
    "..dddddmmdddddk...",
    "...kkkkkkkkkkd...."
  ];
  const tilted = [
    "....llllbbb.......",
    "..lhhllbbbbbm.....",
    ".lhllbbbbbbbbm....",
    ".lllbbbbbbbbbmm...",
    ".lbbbbbbbbbmmmdd..",
    "..mbbbbbbmmmmmdd..",
    "...mmmmmmmmmdddd..",
    "....dddddmmdddk...",
    ".....kkkkkkkkd...."
  ];

  function dot(x, y, c) {
    if (!c || c === "." || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph);
    const art = tilt > 0.35 ? tilted : base;
    const oy = tilt > 0.35 ? 1 : 0;

    for (let j = 0; j < art.length; j++) {
      const r = art[j];
      for (let i = 0; i < r.length; i++) {
        dot(2 + i, 7 + j, r[i]);
      }
    }
    // 遅れて揺れるちょぼ
    const stemLag = Math.round(Math.sin(ph - 0.85) * 1.15);
    dot(10 + stemLag, 5 + oy, "l");
    dot(10 + stemLag, 6 + oy, "m");
    dot(11 + stemLag, 6 + oy, "d");
    return canvas;
  };
})();
return beret_8bit;
}
]);
