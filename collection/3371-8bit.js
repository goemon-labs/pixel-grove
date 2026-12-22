window.pixelBatch("3371-8bit",[
function(){
const clockworkcrossbow_8bit = (() => {
  // 連射の歯車弩　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#442416", w: "#744224", a: "#a46636",
    d: "#40465c", s: "#7e88a8", l: "#c6d2ec", f: "#f4f8ff",
    b: "#764c12", g: "#c28a24", y: "#f4c648", e: "#fff09e"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const draw = t < 30 ? Math.round((t / 30) * 2) : t < 34 ? 1 : 0;
    const rot = Math.floor((t / 48) * 4);

    // 鋼の弓リム（くっきり濃銀）
    dot(20, 5, "d"); dot(19, 5, "s");
    dot(19, 6, "d"); dot(18, 6, "s");
    dot(18, 7, "d"); dot(17, 7, "l");
    dot(17, 8, "d"); dot(17, 9, "s");
    dot(17, 13, "s"); dot(17, 14, "d");
    dot(18, 15, "d"); dot(17, 15, "l");
    dot(19, 16, "d"); dot(18, 16, "s");
    dot(20, 17, "d"); dot(19, 17, "s");

    // 弦（濃銀〜淡白で背景に溶けず視認性アップ）
    const sx = 18 - draw;
    for (let y = 6; y <= 16; y++) {
      if (y === 11) continue;
      const x = Math.abs(y - 11) > 3 ? 18 : sx;
      dot(x, y, draw > 1 ? "s" : "d");
    }

    // 木製銃床とレール
    for (let x = 2; x <= 18; x++) {
      dot(x, 11, x > 10 ? "a" : "w");
      dot(x, 12, x > 10 ? "w" : "k");
    }
    dot(2, 12, "w"); dot(2, 13, "w"); dot(2, 14, "k");
    dot(3, 13, "w"); dot(3, 14, "k"); dot(4, 13, "k");
    dot(7, 13, "w"); dot(8, 13, "w"); dot(7, 14, "k"); dot(8, 14, "k");
    dot(16, 10, "d"); dot(17, 10, "s"); dot(18, 11, "s"); dot(19, 11, "d");

    // 回転式の連射矢倉
    dot(10, 7, "b"); dot(11, 7, "g"); dot(12, 7, "g"); dot(13, 7, "b");
    dot(10, 8, "g"); dot(11, 8, "y"); dot(12, 8, "g"); dot(13, 8, "y"); dot(14, 8, "b");
    dot(10, 9, "g"); dot(11, 9, "g"); dot(12, 9, "b"); dot(13, 9, "g"); dot(14, 9, "b");
    dot(11, 10, "b"); dot(12, 10, "g"); dot(13, 10, "b");
    dot(11 + (rot % 3), 8, "k");

    // 側面の回る真鍮歯車
    const gx = 12, gy = 14;
    dot(gx, gy, "e");
    dot(gx - 1, gy, rot % 2 ? "y" : "g");
    dot(gx + 1, gy, rot % 2 ? "y" : "g");
    dot(gx, gy - 1, rot % 2 ? "g" : "y");
    dot(gx, gy + 1, rot % 2 ? "g" : "y");
    const dOff = rot % 2 === 0;
    dot(gx - 1, gy - 1, dOff ? "y" : "b");
    dot(gx + 1, gy - 1, dOff ? "b" : "y");
    dot(gx - 1, gy + 1, dOff ? "b" : "y");
    dot(gx + 1, gy + 1, dOff ? "y" : "b");
    dot(gx - 2, gy + (dOff ? 0 : -1), "b");
    dot(gx + 2, gy + (dOff ? 0 : 1), "g");
    return canvas;
  };
})();
return clockworkcrossbow_8bit;
},
function(){
const mirroraegis_8bit = (() => {
  // 魔法反射の鏡盾　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#784a12", o: "#c28822", g: "#f4c644", y: "#fff4a4",
    d: "#7684a4", s: "#a8b6d6", l: "#d8e4f8", w: "#f6faff",
    p: "#f8b4d9", c: "#8ee8ff", m: "#b8f2c2"
  };

  // 高さ19pxで竜鱗の大盾と並んでも迫力ある鏡盾
  const shield = [
    ".....yyyyggo....",
    "...yyggllgggoo..",
    "..ygllllllllggo.",
    ".ygwllllllllggo.",
    ".gwlwllllsslsgo.",
    ".gwlwwllsssssgo.",
    ".gllwwwlsssssgo.",
    ".gllwwlssssssgo.",
    ".gllslssssddsgo.",
    ".gllslssssddsgo.",
    ".oglssssssddggo.",
    "..gssssssdddgo..",
    "..ogssssdddgo...",
    "...ogssdddgo....",
    "....ogdddgo.....",
    "....ogdgdgo.....",
    ".....ogggo......",
    "......ogo.......",
    "......obo......."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const sweep = -6 + Math.floor((t / 48) * 34);
    const flash = t >= 20 && t <= 26;

    for (let j = 0; j < shield.length; j++) {
      for (let i = 0; i < shield[j].length; i++) {
        let ch = shield[j][i];
        if (ch === ".") continue;
        const isMirror = ch === "l" || ch === "s" || ch === "d" || ch === "w";
        if (isMirror) {
          const diag = i + j - sweep;
          if (diag === 0) ch = "c";
          else if (diag === 1) ch = "m";
          else if (diag === 2) ch = "p";
          else if (diag === -1) ch = "w";
        }
        dot(4 + i, 3 + j, ch);
      }
    }

    if (flash) {
      const cx = 11, cy = 11;
      dot(cx, cy, "w"); dot(cx + 1, cy, "w");
      dot(cx, cy - 1, "w"); dot(cx, cy + 1, "w");
      dot(cx - 1, cy, "w"); dot(cx + 2, cy, "w");
      dot(cx, cy - 2, "y"); dot(cx, cy + 2, "y");
      dot(cx - 2, cy, "y"); dot(cx + 3, cy, "y");
      if (t >= 22 && t <= 24) {
        dot(cx - 1, cy - 1, "w"); dot(cx + 1, cy + 1, "w");
        dot(cx + 1, cy - 1, "w"); dot(cx - 1, cy + 1, "w");
      }
    }
    return canvas;
  };
})();
return mirroraegis_8bit;
},
function(){
const dragonshield_8bit = (() => {
  // 竜鱗の大盾　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#7e4c12", o: "#cc9022", g: "#f8ce44", y: "#fff6a4",
    k: "#5c1018", d: "#981a22", r: "#ce302c", h: "#f05848"
  };

  const shield = [
    "g.yyyyggggggo.g",
    "gggrrrdddkkkogg",
    "ogrdrdrdrdrdoko",
    "ogrdrdgggdodoko",
    "ogrrdggrggrdkko",
    "ogdrdgryygrdkko",
    "ogdrdgggygrdkko",
    "ogdrdrdggoddkko",
    "ogrdrdrdrdrrkko",
    "ogdrdrdrdrkdkko",
    ".grdrdrdrkdkko.",
    ".ogdrdrkdkdkko.",
    "..grdkdkdkkko..",
    "...ogkdkkkko...",
    "....ogkkkko....",
    ".....oggbo.....",
    "......obo......"
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const dx = Math.round(Math.sin(ph * 2) * 0.7);
    const dy = Math.round(Math.cos(ph * 2) * 0.6);
    const sheenY = Math.floor((t / 48) * 20) - 1;

    for (let j = 0; j < shield.length; j++) {
      for (let i = 0; i < shield[j].length; i++) {
        let ch = shield[j][i];
        if (ch === ".") continue;
        // 赤い鱗面を熱い光沢が順に渡る
        if ((ch === "r" || ch === "d") && Math.abs(j - sheenY) <= 1) {
          ch = j === sheenY ? "h" : "r";
        }
        if ((ch === "g" || ch === "o") && j === sheenY) ch = "y";
        dot(4 + dx + i, 4 + dy + j, ch);
      }
    }
    return canvas;
  };
})();
return dragonshield_8bit;
},
function(){
const phoenixbow_8bit = (() => {
  // 不死鳥の黄金弓　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#76121c", r: "#c22624", o: "#f46226",
    b: "#925612", g: "#e0a222", y: "#fcd648", l: "#fff498", w: "#fffff4"
  };

  // 高さ18px（占有率75%）の華麗な不死鳥の黄金弓
  const bow = [
    "...ll.......",
    "..gyol......",
    "...gyoy.....",
    "...rgyoy....",
    "....rgyo....",
    ".....gyok...",
    ".....rgyor..",
    "....rgygro..",
    "..yggygooko.",
    "..loyyyorok.",
    "....rgygro..",
    ".....rgyor..",
    ".....gyok...",
    "....rgyo....",
    "...rgyoy....",
    "...gyok.....",
    "..gyok......",
    "...gg......."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const pull = t < 26 ? Math.round(Math.sin((t / 26) * Math.PI) * 3) : 0;

    // 輝く橙の光の弦
    for (let y = 3; y <= 20; y++) {
      const k = Math.abs(y - 11.5) / 8.5;
      const sx = Math.round(8 - (1 - k) * pull);
      dot(sx, y, pull > 1 && k < 0.4 ? "w" : k < 0.5 ? "o" : "g");
    }

    // 弓幹と翼羽
    for (let j = 0; j < bow.length; j++) {
      for (let i = 0; i < bow[j].length; i++) dot(6 + i, 3 + j, bow[j][i]);
    }
    // 繋がった赤い尾羽飾り
    dot(15, 7, "r"); dot(16, 7, "o");
    dot(16, 11, "r"); dot(17, 11, "o"); dot(18, 11, "y");
    dot(15, 16, "r"); dot(16, 16, "o");

    // 小さな火の粉二つ
    const sp1 = t % 24;
    const sp2 = (t + 12) % 24;
    if (sp1 < 12) dot(17 + (sp1 > 5 ? 1 : 0), 6 - Math.floor(sp1 / 4), sp1 < 4 ? "y" : "o");
    if (sp2 < 12) dot(17 + (sp2 > 5 ? 1 : 0), 17 - Math.floor(sp2 / 4), sp2 < 4 ? "y" : "r");
    return canvas;
  };
})();
return phoenixbow_8bit;
},
function(){
const crystalstaff_8bit = (() => {
  // 星晶の大杖　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#424a66", m: "#7a86aa", s: "#c2ceec", e: "#f4f8ff", w: "#ffffff",
    n: "#1c4e98", b: "#3692e0", c: "#76cefc", l: "#c2f2ff",
    g: "#f2c644", o: "#8e5c16"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 60) + 60) % 60;
    const ph = (t / 60) * Math.PI * 2;
    const hover = Math.round(Math.sin(ph * 2) * 0.9);
    const spin = Math.cos(ph * 2);

    // 巡る星粒（奥）
    const s1x = 12 + Math.round(Math.cos(ph) * 6.5);
    const s1y = 6 + Math.round(Math.sin(ph) * 2.2);
    const s2x = 12 + Math.round(Math.cos(ph + Math.PI) * 6.5);
    const s2y = 7 + Math.round(Math.sin(ph + Math.PI) * 2.2);
    if (Math.sin(ph) < 0) dot(s1x, s1y, "b");
    if (Math.sin(ph + Math.PI) < 0) dot(s2x, s2y, "b");

    // 軸（白銀＋濃鋼でくっきり）
    for (let y = 11; y <= 21; y++) {
      dot(11, y, y % 4 === 0 ? "s" : "m");
      dot(12, y, "d");
    }
    dot(11, 12, "g"); dot(12, 12, "o");
    dot(11, 20, "g"); dot(12, 20, "o");

    // 先端の螺旋クレードル枝
    dot(8, 7, "m"); dot(8, 8, "d"); dot(9, 9, "m"); dot(9, 10, "s"); dot(10, 11, "d");
    dot(15, 7, "m"); dot(15, 8, "d"); dot(14, 9, "m"); dot(14, 10, "s"); dot(13, 11, "d");
    dot(7, 6, "s"); dot(16, 6, "d");

    // 浮く大きな水色多面体水晶
    const cy = 6 + hover;
    const L = spin > 0 ? "l" : "c";
    const R = spin > 0 ? "b" : "l";
    dot(11, cy - 3, "c"); dot(12, cy - 3, "b");
    dot(10, cy - 2, "l"); dot(11, cy - 2, L); dot(12, cy - 2, R); dot(13, cy - 2, "b");
    dot(9, cy - 1, "c");  dot(10, cy - 1, L); dot(11, cy - 1, "w"); dot(12, cy - 1, R); dot(13, cy - 1, "b"); dot(14, cy - 1, "n");
    dot(10, cy, "c");     dot(11, cy, L);     dot(12, cy, R);     dot(13, cy, "n");
    dot(11, cy + 1, "b"); dot(12, cy + 1, "n");
    dot(11, cy + 2, "n");

    // 巡る星粒（手前）
    if (Math.sin(ph) >= 0) {
      dot(s1x, s1y, "c");
      if (t % 12 < 6) dot(s1x, s1y + 1, "b");
    }
    if (Math.sin(ph + Math.PI) >= 0) {
      dot(s2x, s2y, "c");
      if (t % 12 >= 6) dot(s2x, s2y - 1, "b");
    }
    return canvas;
  };
})();
return crystalstaff_8bit;
},
function(){
const skullstaff_8bit = (() => {
  // 死霊の骸骨杖　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#160e1c", w: "#34221c", b: "#583a2e", h: "#825c4a",
    f: "#f8f6f2", s: "#d6d0d6", a: "#9a92a0",
    d: "#421662", p: "#7a2ab8", v: "#b856f2", l: "#f0b6ff"
  };

  const head = [
    "..vvv..",
    ".vlvpd.",
    "b.ppp.b",
    "b.fsf.b",
    ".sfpfs.",
    "..faf..",
    "...h..."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bright = Math.sin(ph * 4) > 0.2;

    // 宝玉の周囲から立ち昇る暗い紫煙
    for (let s = 0; s < 3; s++) {
      const u1 = ((t / 48) + s * 0.33) % 1;
      const sx1 = 9 + Math.round(Math.sin(ph * 2 + s * 2.1 + u1 * 3.5) * 1.1);
      const sy1 = 6 - Math.round(u1 * 4);
      if (sy1 >= 2) dot(sx1, sy1, u1 < 0.5 ? "p" : "d");
      const u2 = ((t / 48) + s * 0.33 + 0.16) % 1;
      const sx2 = 14 + Math.round(Math.cos(ph * 2 + s * 2.1 + u2 * 3.5) * 1.1);
      const sy2 = 6 - Math.round(u2 * 4);
      if (sy2 >= 2) dot(sx2, sy2, u2 < 0.5 ? "v" : "d");
    }

    // 黒くねじれた古木の杖軸
    const shaft = [
      [11, 11], [12, 12], [11, 13], [11, 14], [12, 15],
      [12, 16], [11, 17], [11, 18], [12, 19], [12, 20], [11, 21]
    ];
    for (const [x, y] of shaft) {
      dot(x, y, y % 2 === 0 ? "b" : "h");
      dot(x + 1, y, "w");
    }

    // 頭蓋骨と紫の宝玉
    for (let j = 0; j < head.length; j++) {
      for (let i = 0; i < head[j].length; i++) dot(8 + i, 5 + j, head[j][i]);
    }
    // 抱える木の爪
    dot(8, 6, "w"); dot(14, 6, "w");

    // 眼窩にふわりと灯る紫の鬼火
    dot(10, 8, bright ? "l" : "v");
    dot(12, 8, bright ? "l" : "v");
    if (bright) {
      dot(11, 6, "l");
      dot(10, 7, "v");
    }
    return canvas;
  };
})();
return skullstaff_8bit;
},
function(){
const dragonhelm_8bit = (() => {
  // 竜角の兜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#120c16", d: "#221e2e", m: "#3a344c", h: "#5e5878",
    c: "#68121e", r: "#b8222e", l: "#f44e48",
    b: "#7e4e12", o: "#ce9422", g: "#fad04a", y: "#fff8b2", w: "#ffffff"
  };

  // 高さ18px・幅20pxで迫力満点の竜角フルヘルム
  const helm = [
    ".yg...............gy",
    "ygg...............gg",
    "goo...lrr........ogg",
    "oob..hlmrl......ogb.",
    ".ogb.hmdrrm....ogb..",
    "..og.mmddrmm..ogb...",
    "..bmmmdddrrmmmgb....",
    "...mmdddddddmmkb....",
    "...mdddkkkdddmkk....",
    "...mdckkkkckdkk.....",
    "...mdkrrrrrkdkk.....",
    "...mdkkkkkkkdkk.....",
    "...mdddkkdddkk......",
    "...rdddkkdddkk......",
    "....rrdkkddkk.......",
    "....rrdkkddkk.......",
    ".....kkddkk.........",
    "......kkkk.........."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const glow = Math.sin(ph * 4) > 0.1;
    const sheen = t < 30 ? Math.floor((t / 30) * 6) : -1;

    for (let j = 0; j < helm.length; j++) {
      for (let i = 0; i < helm[j].length; i++) dot(2 + i, 3 + j, helm[j][i]);
    }

    // 兜のスリット奥の赤い光
    dot(8, 13, glow ? "l" : "r");
    dot(9, 13, glow ? "y" : "l");
    dot(10, 13, glow ? "l" : "r");
    dot(11, 13, glow ? "l" : "r");
    dot(12, 13, glow ? "r" : "c");

    // 金の竜角を滑る白い照り
    if (sheen >= 0 && sheen < 5) {
      dot(3 + sheen, 4 + sheen, "w");
      dot(20 - sheen, 4 + sheen, "w");
    }
    return canvas;
  };
})();
return dragonhelm_8bit;
},
function(){
const valkyriearmor_8bit = (() => {
  // 白銀の聖乙女鎧　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#e0e8f8", s: "#b0bcda", d: "#7a86a8",
    y: "#ffe878", g: "#e0ae30", o: "#8e6018",
    c: "#7eceff", b: "#3080e4", n: "#183e94"
  };

  const armor = [
    "..yy.sd.yy..",
    ".ygwwewsggy.",
    ".gwwwwwwwsg.",
    ".gwwbcbwwsg.",
    "..ewbnbwse..",
    "..ewwgwwsd..",
    "...ewgwsd...",
    "...ywgwyo...",
    "...esggsd...",
    "..yesgwsyo..",
    "..gwewwsog..",
    "...oddddo..."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const wingLift = Math.round(Math.sin(ph * 2) * 0.9);
    const gemPulse = Math.sin(ph * 4) > 0.35;
    const wingGlint = t % 24 < 6;

    // 淡青灰の下縁を付けて白い羽の輪郭を明瞭に
    const wy = 5 - wingLift;
    const wL = [
      "sw...",
      "dws..",
      ".dwe.",
      "..dsd",
      "...dd"
    ];
    const wR = [
      "...ws",
      "..swd",
      ".ewd.",
      "dsd..",
      "dd..."
    ];
    for (let j = 0; j < wL.length; j++) {
      for (let i = 0; i < wL[j].length; i++) {
        dot(2 + i, wy + j, wL[j][i]);
        dot(17 + i, wy + j, wR[j][i]);
      }
    }

    for (let j = 0; j < armor.length; j++) {
      for (let i = 0; i < armor[j].length; i++) dot(6 + i, 6 + j, armor[j][i]);
    }

    dot(11, 9, gemPulse ? "w" : "c");
    dot(12, 9, gemPulse ? "c" : "b");
    dot(11, 10, gemPulse ? "c" : "b");
    dot(12, 10, gemPulse ? "b" : "n");

    if (wingGlint) {
      dot(3, wy, "y");
      dot(20, wy, "y");
    }
    return canvas;
  };
})();
return valkyriearmor_8bit;
},
function(){
const phoenixcloak_8bit = (() => {
  // 不死鳥の羽マント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#6a101a", r: "#ac1c22", c: "#e03e22", o: "#f87c20",
    g: "#fcc030", y: "#fff092", w: "#fffff4", b: "#8a5412", a: "#e8ae2a"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    // 大きく優雅に翻る羽マント（真紅→橙→黄金）
    for (let j = 0; j < 14; j++) {
      const k = j / 13;
      const y = 6 + j;
      const wave = Math.sin(ph * 2 - k * 4.2) * (0.4 + k * 1.6);
      const xL = Math.max(2, Math.round(8 - k * 4 + wave * 0.85));
      const xR = Math.min(21, Math.round(15 + k * 4 + wave * 0.55));
      for (let x = xL; x <= xR; x++) {
        // 羽毛の段々カット
        if (j === 13 && (x % 3 === 1)) continue;
        const u = (x - xL) / Math.max(1, xR - xL);
        let col = k < 0.25 ? "r" : k < 0.5 ? "c" : k < 0.78 ? "o" : "g";
        if (k > 0.85 && (x % 2 === 0)) col = "y";
        if (u > 0.85 && k < 0.8) col = "k";
        else if (u < 0.14 && k < 0.75) col = "o";
        else if (Math.sin(u * Math.PI * 5) > 0.72 && k > 0.3) col = k > 0.7 ? "y" : "g";
        dot(x, y, col);
      }
    }

    // 襟と黄金の翼留め具
    dot(8, 5, "r"); dot(9, 5, "g"); dot(10, 5, "y"); dot(11, 5, "g"); dot(12, 5, "y"); dot(13, 5, "g"); dot(14, 5, "r");
    dot(7, 4, "y"); dot(8, 4, "g"); dot(14, 4, "g"); dot(15, 4, "y");
    dot(11, 6, "y"); dot(12, 6, "a"); dot(11, 7, "b"); dot(12, 7, "b");

    // 羽先の小さな金の火の粉
    const sp = t % 24;
    const sw = Math.round(Math.sin(ph * 2 - 4.2) * 1.3);
    if (sp < 12) {
      dot(6 + sw, 20 - Math.floor(sp / 6), sp < 5 ? "w" : "y");
      dot(16 + sw, 19 + Math.floor(sp / 8), sp < 5 ? "y" : "o");
    }
    return canvas;
  };
})();
return phoenixcloak_8bit;
},
function(){
const grapplegauntlet_8bit = (() => {
  // 鎖鉤付きの籠手　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#e2eafa", s: "#a4b0d0", m: "#667090", d: "#363c52",
    y: "#f8cc48", g: "#c68e22", b: "#7e4e12", k: "#442418"
  };

  // 右向きの重厚な籠手＋甲の真鍮ランチャー
  const gauntlet = [
    "....gyyygb..",
    "....ggggbb..",
    ".ssseessmmd.",
    "eessssssmmmd",
    "esssssmmmddd",
    "smmmmmmdddd.",
    "ddmmmmmmddd.",
    ".gggbbbbg..."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    let ext = 0;
    if (t >= 6 && t < 12) ext = Math.round(((t - 6) / 6) * 4);
    else if (t >= 12 && t < 20) ext = 4;
    else if (t >= 20 && t < 34) ext = Math.round((1 - (t - 20) / 14) * 4);
    const brassFlash = t >= 10 && t <= 16;

    // 籠手本体（左下〜中央）
    for (let j = 0; j < gauntlet.length; j++) {
      for (let i = 0; i < gauntlet[j].length; i++) {
        let ch = gauntlet[j][i];
        if (brassFlash && (ch === "g" || ch === "y")) ch = "w";
        dot(2 + i, 10 + j, ch);
      }
    }
    // 握った装甲拳の指節
    dot(14, 13, "s"); dot(14, 14, "m"); dot(14, 15, "d");
    dot(15, 13, "d"); dot(15, 14, "d");

    // 鎖（ランチャーから右上へ伸びる）
    const sx = 12, sy = 9;
    for (let i = 0; i <= ext; i++) {
      const cx = sx + i;
      const cy = sy - Math.floor(i * 0.5);
      dot(cx, cy, i % 2 ? "d" : "s");
    }

    // はっきりした3爪の銀の鎖鉤フック
    const hx = sx + ext + 2;
    const hy = sy - Math.floor(ext * 0.5);
    dot(hx, hy, "d"); dot(hx + 1, hy, "s"); dot(hx + 2, hy, "d");
    dot(hx, hy - 1, "s"); dot(hx + 1, hy - 2, "d"); dot(hx + 2, hy - 2, "s");
    dot(hx, hy + 1, "s"); dot(hx + 1, hy + 2, "d"); dot(hx + 2, hy + 2, "m");
    dot(11, 10, brassFlash ? "w" : "y");
    return canvas;
  };
})();
return grapplegauntlet_8bit;
}
]);
