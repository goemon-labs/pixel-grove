window.pixelBatch("2821-8bit",[
function(){
const sweatpants_8bit = (() => {
  // スウェットパンツ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#687286", d: "#929cae", b: "#bac4d2", l: "#d8e0ea",
    s: "#b4c2da", W: "#fcfdff"
  };

  const pants = [
    ".lbblblbdk..",
    ".ddddddddk..",
    "lbbbbbbbddk.",
    "lbbbbkbbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    "lbbdk.bbddk.",
    ".lbbk..bddk.",
    ".lbdk..bddk.",
    ".dkdk..dkdk."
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
    const cordSway = Math.sin(ph);
    const kneeShift = Math.round(Math.sin(ph - 0.9) * 0.8);

    for (let j = 0; j < pants.length; j++) {
      const r = pants[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 3 + j, r[i]);
    }
    // 軽く動く膝のしわ
    const ky = 11 + kneeShift;
    dot(7, ky, "l"); dot(8, ky + 1, "k");
    dot(13, ky, "l"); dot(14, ky + 1, "k");

    // 腰の白い結びひも（左右へゆらりと揺れる）
    dot(10, 4, "W"); dot(11, 4, "s");
    for (let j = 0; j < 4; j++) {
      const u = (j + 1) / 4;
      const dx = Math.round(cordSway * u * 1.2);
      dot(9 + dx, 5 + j, "W");
      if (j < 3) dot(12 + dx, 5 + j, "W");
    }
    return canvas;
  };
})();
return sweatpants_8bit;
},
function(){
const chino_8bit = (() => {
  // チノパン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#5e402a", d: "#866644", m: "#b08c62", b: "#d6b280",
    l: "#eed2a4", h: "#fcecc8"
  };

  const upper = [
    ".lbblkbmbd.",
    ".ddddmdddd.",
    "lbbmbdbbmmd",
    "lbbmbdbbmmd",
    "lbbmbdbbmmd",
    "lbbmb.bbmmd"
  ];
  const legL = ["lbhbd", "lbhbd", "lbhbd", "lbhbd", "lbhbd", "lbhbd", "lbhbd", "lbhbd", "lbhbd", "mmmdd"];
  const legR = ["blbmd", "blbmd", "blbmd", "blbmd", "blbmd", "blbmd", "blbmd", "blbmd", "blbmd", "mmddd"];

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

    // ベルト通し付きウエストと腰回り
    for (let j = 0; j < upper.length; j++) {
      const r = upper[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 3 + j, r[i]);
    }
    // 折り目の付いたストレート脚（右脚がわずかに前へ揺れる）
    for (let j = 0; j < legL.length; j++) {
      const u = j / (legL.length - 1);
      const dxR = Math.round(sway * u * 1.15);
      for (let i = 0; i < 5; i++) {
        dot(6 + i, 9 + j, legL[j][i]);
        let ch = legR[j][i];
        // 陰影が移る
        if (i === 1 && sway > 0.35 && j < 9) ch = "h";
        else if (i === 2 && sway < -0.35 && j < 9) ch = "m";
        dot(12 + i + dxR, 9 + j, ch);
      }
    }
    return canvas;
  };
})();
return chino_8bit;
},
function(){
const kneesocks_8bit = (() => {
  // ハイソックス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#62749a", s: "#7e94be", a: "#b0c4e2", w: "#e4eef8",
    W: "#fffefc", d: "#92182e", r: "#d82a3e", R: "#fc6872"
  };

  const leg = [
    ".Wwaas.",
    ".Wwaas.",
    ".Rrrrd.",
    ".wawas.",
    ".Rrrrd.",
    ".wawas.",
    ".Wwwas.",
    ".Wwwas.",
    ".Wwwas.",
    ".Wwwas.",
    ".Wwwas.",
    ".Wwwas."
  ];
  const foot = [
    ".awwas.......",
    ".wWWwwwwwas..",
    "awwWWWWWWwws.",
    "awwwWWWWwaas.",
    "ssaaaaaaaaas.",
    ".ssssssssss.."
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
    const stretch = Math.sin(ph * 2) > 0.45 ? 1 : 0;
    const sway = Math.round(Math.sin(ph) * 1.0);

    // 履き口の奥
    for (let x = 6 - stretch; x <= 10 + stretch; x++) dot(x, 2, "k");

    // 履き口（二本の赤いライン付き・小さく伸縮）
    for (let j = 0; j < leg.length; j++) {
      const r = leg[j];
      const u = Math.max(0, (j - 7) / 5);
      const dx = Math.round(sway * u * 0.5);
      const isCuff = j < 4;
      for (let i = 0; i < r.length; i++) {
        dot(5 + i + dx, 3 + j, r[i]);
      }
      if (isCuff && stretch) {
        dot(5, 3 + j, j === 2 ? "R" : "W");
        dot(11, 3 + j, j === 2 ? "d" : "s");
      }
    }
    // つま先が右向きに軽く揺れる
    for (let j = 0; j < foot.length; j++) {
      const r = foot[j];
      for (let i = 0; i < r.length; i++) dot(5 + i + sway, 14 + j, r[i]);
    }
    return canvas;
  };
})();
return kneesocks_8bit;
},
function(){
const loafers_8bit = (() => {
  // ローファー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#241410", d: "#341a12", b: "#582e1c", l: "#82482a",
    h: "#b06c42", s: "#eac69e", W: "#fffaf0", w: "#44281c"
  };

  const rows = [
    ".d.....bl.........",
    ".bkk..lblb........",
    ".bbbbbllblbll.....",
    ".bbbbblklhhhlb....",
    "dbbbbblbllhhhlbd..",
    "dbbbbbldblbhhbddd.",
    "ddbbbbbdbdbbbbddd.",
    "wwwwwwwwwdwwwwwww.",
    "kkkkk....kkkkkkkk.",
    "kkkkk............."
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
    const toeLift = Math.max(0, Math.sin(ph));
    const shineX = 4 + (t / N) * 20;

    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        const x = 2 + i;
        // つま先がわずかに持ち上がって着く
        const lift = toeLift > 0.55 && i >= 12 ? 1 : 0;
        const y = 7 + j - lift;
        // 甲のつやに白い光が流れる
        if (j >= 1 && j <= 5 && i >= 6 && ch !== "k") {
          const dist = Math.abs((x + (j - 2) * 0.8) - shineX);
          if (shineX < 21 && dist < 0.8) ch = "W";
          else if (shineX < 21 && dist < 1.8) ch = "s";
        }
        dot(x, y, ch);
      }
    }
    return canvas;
  };
})();
return loafers_8bit;
},
function(){
const heelshoe_8bit = (() => {
  // ハイヒール　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#6a0e22", d: "#a81630", r: "#e02c44", R: "#ff7080",
    s: "#ffe8ee", W: "#fffefc", c: "#b08c6c", e: "#e4caaa", t: "#26161a"
  };

  const rows = [
    ".R...............",
    ".rR..............",
    ".rrce............",
    ".rrdce...........",
    ".rrrdce..........",
    ".rrk.rce.........",
    ".rrk..rce........",
    ".rk...rRce.......",
    ".rk...drRce......",
    ".rk....drRce.....",
    ".rk.....dRRrrrd..",
    ".rk......drRrrrRd",
    ".rk.......drrrrkd",
    ".tk........kttt.."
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
    const shineX = 3 + (t / N) * 20;

    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        // かかとを軸にわずかに傾く
        const dy = i >= 10 ? (tilt > 0.45 ? 1 : tilt < -0.45 ? -1 : 0) : 0;
        const x = 3 + i;
        const y = 4 + j + dy;
        // 側面からつま先へ滑る白い光沢
        if ((ch === "r" || ch === "R" || ch === "d") && i >= 6) {
          const dist = Math.abs((x + (j - 8) * 0.6) - shineX);
          if (shineX < 21 && dist < 0.85) ch = "W";
          else if (shineX < 21 && dist < 1.9) ch = "s";
        }
        dot(x, y, ch);
      }
    }
    return canvas;
  };
})();
return heelshoe_8bit;
},
function(){
const geta_8bit = (() => {
  // 下駄　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#764e2e", m: "#a47648", b: "#cea26c", l: "#eac694",
    h: "#fae4ba", d: "#8a162a", r: "#d42a3e", R: "#fc6c76"
  };

  const deck = [
    ".hlllllllllllllbb",
    "llllllllllllllllm",
    "bbbbbbbbbbbbbmmkk",
    "mmbmmbmmbmmmkkkkk",
    "...mmk.....mmk...",
    "...mmk.....mmk...",
    "...kkk.....kkk...",
    "...kkk.....kkk..."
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
    const lift = Math.sin(ph) * 0.5 + 0.5;
    const toeUp = lift > 0.45 ? 1 : 0;
    const strapUp = Math.sin(ph) > 0.35 ? 1 : 0;

    // 桐の下駄台と二本の木歯（後ろ歯を支点につま先が上下）
    for (let j = 0; j < deck.length; j++) {
      const r = deck[j];
      for (let i = 0; i < r.length; i++) {
        if (r[i] === ".") continue;
        const dy = i >= 10 && j < 4 ? -toeUp : (i >= 10 && j >= 4 ? -toeUp : 0);
        dot(2 + i, 9 + j + dy, r[i]);
      }
    }

    // 赤い鼻緒（弾んで戻る）
    const strap = [
      [6, 9, "d"], [7, 8, "r"], [8, 7, "R"], [9, 6, "R"],
      [10, 6, "R"], [11, 7, "r"], [12, 7, "r"], [13, 8, "r"],
      [14, 9, "d"], [15, 9, "R"], [15, 10, "r"]
    ];
    for (const [x, y, c] of strap) {
      const sy = y - (x >= 8 && x <= 13 ? strapUp : 0) - (x >= 12 ? toeUp : 0);
      dot(x, sy, c);
      if (x >= 7 && x <= 14) dot(x, sy + 1, x >= 11 ? "d" : "r");
    }
    dot(15, 9 - toeUp, "R");
    return canvas;
  };
})();
return geta_8bit;
},
function(){
const buckethat_8bit = (() => {
  // バケットハット　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#363422", d: "#4c482e", m: "#76704a", b: "#a49c6c",
    l: "#c8c08c", h: "#e2dcac"
  };

  const crown = [
    "...hhlllllbb....",
    "..lbbbbbbbbmd...",
    "..lbbbbbbbbmd...",
    "..ldbbbbbbmbd...",
    "..lbbbbbbbbmd...",
    "..lbbbbbbbbmd...",
    "..mmmmmmmmddd..."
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

    // 台形のクラウン
    for (let j = 0; j < crown.length; j++) {
      const r = crown[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 5 + j, r[i]);
    }
    // 換気用の小穴
    dot(7, 8, "d"); dot(13, 8, "d");

    // 隙間のないつば（左から右へやわらかく波打つ）
    for (let x = 2; x <= 19; x++) {
      const nx = (x - 10.5) / 8.5;
      const wave = Math.round(Math.sin(ph - nx * 4.0) * 0.85);
      const yTop = 11 + (Math.abs(nx) < 0.72 ? 1 : 1);
      const yBot = 15 + Math.round((1 - nx * nx) * 1.4) + wave;
      for (let y = yTop; y <= yBot; y++) {
        let c = nx > 0.45 ? "d" : nx > 0.12 ? "m" : nx < -0.35 ? "l" : "b";
        if ((y === 13 || y === 14) && (x & 1) === 0) c = nx > 0.25 ? "d" : "m";
        if (y === yBot) c = nx > 0.2 ? "d" : "h";
        dot(x, y, c);
      }
      if (Math.abs(nx) < 0.62) dot(x, yBot + 1, "k");
    }
    return canvas;
  };
})();
return buckethat_8bit;
},
function(){
const sunvisor_8bit = (() => {
  // サンバイザー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#889ec6", a: "#b8cbe6", w: "#e6f0fc", W: "#fffefc",
    d: "#163a80", b: "#2866c4", l: "#4c98ee", g: "#b0deff"
  };

  const visor = [
    "...aaaaaassss.....",
    "..a.........as....",
    ".Wwa.......aass...",
    ".WWwwaaaaassssd...",
    ".lbbllbbllbbbdd...",
    "..ssWwwwwwwaaal...",
    "...lWWwwwwwwaal...",
    "....lWWwwwwwwwbl..",
    ".....lWWWWwwwwbll.",
    "......bbllbbbllld.",
    ".......dddddddd..."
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
    const bob = Math.sin(ph) > 0.45 ? -1 : (Math.sin(ph) < -0.55 ? 1 : 0);
    const shineX = 2 + (t / N) * 20;

    for (let j = 0; j < visor.length; j++) {
      const r = visor[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        const x = 2 + i;
        const y = 6 + j + bob;
        if ((ch === "l" || ch === "b") && Math.abs(x - shineX) < 1.3) {
          ch = "g";
        }
        dot(x, y, ch);
      }
    }
    return canvas;
  };
})();
return sunvisor_8bit;
},
function(){
const earmuffs_8bit = (() => {
  // イヤーマフ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#a4486c", p: "#e0769c", l: "#fcb0ca", h: "#ffe4ee",
    s: "#8a9ec6", a: "#c0d0e8", w: "#eaf2fc", W: "#fffefc"
  };

  const arch = [
    "......hlpppd......",
    "....hlp....ppd....",
    "...lp........pd...",
    "..lp..........pd..",
    "..p............d..",
    ".lp............pd.",
    ".p..............d."
  ];
  const boaL = [
    ".wWWa.",
    "wWWWWa",
    "WWwwWa",
    "wWwwas",
    "wawwas",
    ".aaas.",
    "..ss.."
  ];
  const boaR = [
    ".aWWw.",
    "aWWWWw",
    "sWwwWW",
    "sawwWs",
    "sawaas",
    ".ssaa.",
    "..ss.."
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
    const squeeze = Math.sin(ph) * 0.5 + 0.5 > 0.5 ? 1 : 0;

    // 細い桃色のアーチ
    for (let j = 0; j < arch.length; j++) {
      const r = arch[j];
      for (let i = 0; i < r.length; i++) {
        if (r[i] === ".") continue;
        const dx = i < 8 ? squeeze : (i > 9 ? -squeeze : 0);
        dot(2 + i + dx, 4 + j, r[i]);
      }
    }
    // ふわふわの白いボア（内側へ少し閉じて開く）
    const bounce = Math.sin(ph) > 0.45 ? 1 : 0;
    for (let j = 0; j < boaL.length; j++) {
      for (let i = 0; i < 6; i++) {
        dot(2 + i + squeeze, 10 + j + (j >= 5 ? bounce : 0), boaL[j][i]);
        dot(14 + i - squeeze, 10 + j + (j >= 5 ? bounce : 0), boaR[j][i]);
      }
    }
    return canvas;
  };
})();
return earmuffs_8bit;
},
function(){
const bowtie_8bit = (() => {
  // 蝶ネクタイ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#6a0e22", d: "#a41830", r: "#de2a42", R: "#ff7280",
    s: "#ffe0e8", W: "#fffefc"
  };

  const base = [
    ".RRrr......rrrd...",
    "RsRRrrr..rrrRRrd..",
    "RRRRrrdRrdrrRRrd..",
    "rrrrrdRRRRdrrrrd..",
    "rrkkkrRrrrkrkkkd..",
    "drrrrdrrrdrrrrdk..",
    "ddrrrrdrrdrrrrdk..",
    ".dddddkkkdddddk..."
  ];
  const flare = [
    "RRrrr......rrrd...",
    "RsRRrrr..rrrRRrd..",
    "RRRRrrdRrdrrRRrd..",
    "rrrrrdRRRRdrrrrd..",
    "rrkkkrRrrrkrkkkd..",
    "drrrrdrrrdrrrrdk..",
    "ddrrrrdrrdrrrrdk..",
    "ddddd.kkkk.ddddk..",
    ".ddd........ddk..."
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
    const open = Math.sin(ph) > 0.35;
    const art = open ? flare : base;

    for (let j = 0; j < art.length; j++) {
      const r = art[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 7 + j, r[i]);
    }
    // 結び目の白い光がきらめく
    const sp = t % 24;
    if (sp >= 5 && sp <= 13) {
      dot(10, 9, "W");
      if (sp >= 7 && sp <= 11) {
        dot(9, 9, "s"); dot(11, 9, "s"); dot(10, 8, "s");
      }
    }
    return canvas;
  };
})();
return bowtie_8bit;
}
]);
