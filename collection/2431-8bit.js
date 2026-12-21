window.pixelBatch("2431-8bit",[
function(){
const goldslime_8bit = (() => {
  // 黄金スライム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#382012", d: "#7d4214", m: "#c77a1c", g: "#f5b82e", l: "#ffe466",
    p: "#fff8b8", W: "#ffffff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const base = [
    ".....mW.....",
    "....glpg....",
    "...gllplm...",
    "..mWplllgm..",
    ".mgllgggkgk.",
    ".mggggggkgk.",
    "dmggmmmggmd.",
    "dmmmddmmmdd.",
    ".dddddddd..."
  ];
  const squat = [
    "......mW......",
    "....mgllpg....",
    "...gllplllgm..",
    "..mWplllgggm..",
    ".mglgggkgkggd.",
    "dmggmmmkgkmmd.",
    "dmmmmddmmmdmd.",
    ".ddddddddddd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sq = Math.sin(a * 2);
    const hop = sq > 0.35 ? 1 : 0;

    if (sq < -0.35) {
      paint(squat, 3, 9);
    } else {
      paint(base, 4, 8 - hop);
    }
    // 表面を巡る白いきらめき
    for (let k = 0; k < 3; k++) {
      const ang = a + k * Math.PI * 2 / 3;
      const sx = Math.round(10 + Math.cos(ang) * 7.0);
      const sy = Math.round(11 + Math.sin(ang) * 4.5);
      if (sx >= 1 && sx <= 18 && sy >= 1 && sy <= 18) {
        dot(sx, sy, "W");
        if (((t + k * 8) % 16) < 6) {
          if (sx > 1) dot(sx - 1, sy, "p");
          if (sx < 18) dot(sx + 1, sy, "p");
          if (sy > 1) dot(sx, sy - 1, "p");
          if (sy < 18) dot(sx, sy + 1, "p");
        }
      }
    }
    // 目（最前面）
    const ey = sq < -0.35 ? 13 : 12 - hop;
    dot(12, ey, "k"); dot(12, ey + 1, "k"); dot(12, ey, "W");
    dot(14, ey, "k"); dot(14, ey + 1, "k"); dot(14, ey, "W");
    return canvas;
  };
})();
return goldslime_8bit;
},
function(){
const mimicbox_8bit = (() => {
  // ミミック　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#21131d", d: "#4d2419", m: "#824024", o: "#b86335", l: "#e39154",
    i: "#3e4459", I: "#6c7591", s: "#a6b0cc", c: "#dbe2f2",
    v: "#1a0d1c", r: "#9e1932", R: "#e8384c", q: "#ff8085",
    w: "#dad6e3", W: "#fffef7", e: "#ffd833", y: "#fffef0"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const boxBase = [
    "sWwoWwoWwoWwoWs",
    "IoommmIsImmmool",
    "sooloooIoooolos",
    "ImmmooIkommooom",
    "sooooooooooolos",
    "iIIIIIIIIIIIIIi"
  ];
  const lid = [
    ".iIsloooolsoIs.",
    "isIlooooolooIsi",
    "iIloooooolooIii",
    "kvvvvvvvvvvvvvk"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const snap = Math.abs(Math.sin(a * 2));
    const open = snap > 0.6 ? 2 : (snap > 0.25 ? 1 : 0);
    const tw = Math.sin(a * 2) > 0.35 ? 1 : (Math.sin(a * 2) < -0.35 ? -1 : 0);

    // 開閉する蓋と上の牙
    const ly = 6 - open;
    paint(lid, 3, ly);
    dot(5, ly + 4, "W"); dot(8, ly + 4, "W"); dot(11, ly + 4, "W"); dot(14, ly + 4, "W");
    dot(5, ly + 3, "w"); dot(14, ly + 3, "w");

    // 暗い口の中と光る黄色い目
    for (let y = ly + 4; y <= 12; y++) {
      for (let x = 3; x <= 17; x++) dot(x, y, "v");
    }
    // 口の奥の上の牙を最前面に
    dot(5, ly + 4, "W"); dot(8, ly + 4, "W"); dot(11, ly + 4, "W"); dot(14, ly + 4, "W");
    if (open > 0) {
      dot(7, 10, "e"); dot(8, 10, "y");
      dot(12, 10, "e"); dot(13, 10, "y");
    }

    // 牙・木と鉄枠の宝箱下部
    paint(boxBase, 3, 12);

    // 右へ垂れてうねる長い赤い舌（隙間なし）
    dot(12, 12, "R"); dot(13, 12, "q"); dot(14, 12, "R"); dot(15, 12, "r");
    dot(14, 13, "R"); dot(15, 13, "q"); dot(16, 13, "R");
    const ty = tw > 0 ? 1 : 0;
    dot(15, 14 + ty, "r"); dot(16, 14 + ty, "R"); dot(17, 14 + ty, "q");
    dot(16, 15 + ty, "r"); dot(17, 15 + ty, "R"); dot(18, 15 + ty, "R");
    dot(17, 16 + ty, "r"); dot(18, 16 + ty, "q"); dot(19, 16 + ty, "r");
    return canvas;
  };
})();
return mimicbox_8bit;
},
function(){
const gazer_8bit = (() => {
  // 浮遊魔眼　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1026", d: "#381a59", m: "#612d94", p: "#8f4ec7", l: "#c48cf2",
    s: "#d4cfe6", W: "#fffef7",
    r: "#8c112b", R: "#e62942", q: "#ff7a80"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function stalk(pts) {
    // 隙間が出ないよう4近傍で繋ぎ、先端に赤い小眼を描く
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i];
      const [nx, ny] = pts[i + 1];
      const col = i === 0 ? "d" : "m";
      dot(x, y, col);
      while (x !== nx || y !== ny) {
        if (Math.abs(nx - x) >= Math.abs(ny - y)) {
          x += nx > x ? 1 : -1;
        } else {
          y += ny > y ? 1 : -1;
        }
        dot(x, y, i === 0 ? "m" : "p");
      }
    }
    const [ex, ey] = pts[pts.length - 1];
    dot(ex, ey, "R");
    dot(ex, ey - 1 >= 1 ? ey - 1 : ey, "r");
    dot(ex, ey, "q");
  }

  const orb = [
    "...dmmpppm...",
    "..mllppplpm..",
    ".dplppkkkkpm.",
    ".mpppksWWskm.",
    "dpppksWRrkWkd",
    "dmmmksWRrkWkd",
    ".dmppksRRsmp.",
    ".dmppkkWWkmd.",
    "..dmmppppmd..",
    "...dddmmdd..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a) * 1.0);
    const blink = t >= 30 && t <= 34;

    // 周囲に伸びる6本の触手（バランスよく収まり途切れずうねる）
    const w1 = Math.sin(a * 2) > 0.35 ? -1 : (Math.sin(a * 2) < -0.35 ? 1 : 0);
    const w2 = Math.cos(a * 2) > 0.35 ? 1 : (Math.cos(a * 2) < -0.35 ? -1 : 0);
    stalk([[6, 8 + bob], [4, 6 + bob], [3, 5 + bob + w1]]);
    stalk([[10, 6 + bob], [10 + w2, 4 + bob], [10 + w2, 3 + bob]]);
    stalk([[15, 8 + bob], [17, 6 + bob], [18, 5 + bob - w1]]);
    stalk([[6, 13 + bob], [4, 15 + bob], [3, 16 + bob - w2]]);
    stalk([[10, 15 + bob], [10 - w1, 16 + bob], [10 - w1, 18 + bob]]);
    stalk([[15, 13 + bob], [17, 15 + bob], [18, 16 + bob + w2]]);

    // 巨大な紫の球体と中央の赤い瞳
    paint(orb, 4, 6 + bob);
    if (blink) {
      for (let y = 9 + bob; y <= 12 + bob; y++) {
        for (let x = 9; x <= 14; x++) dot(x, y, y === 10 + bob ? "k" : "m");
      }
      dot(10, 9 + bob, "p"); dot(11, 9 + bob, "p"); dot(12, 9 + bob, "p");
    } else {
      dot(11, 9 + bob, "W");
      dot(12, 10 + bob, "R"); dot(13, 10 + bob, "k"); dot(12, 11 + bob, "R"); dot(13, 11 + bob, "k");
    }
    return canvas;
  };
})();
return gazer_8bit;
},
function(){
const wraith_8bit = (() => {
  // レイス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#0e0e18", d: "#1f2230", m: "#363b52", l: "#565d7a", h: "#828aad",
    v: "#10101a", b: "#185cd4", B: "#40b4ff", n: "#a8f2ff", W: "#ffffff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const hood = [
    "..dmmllh.",
    ".dmmllhhm",
    "dmmllvvvv",
    ".dmmvBvnv",
    "..dmvvvvv",
    "...dmmmd."
  ];
  const body = [
    "..hlmmmd..",
    ".hlmllmm..",
    ".hlmlmmmlh",
    "dlmlmmmm..",
    "dmmllmmd..",
    "dm.dm.dm.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a) * 1.1);
    const sw = Math.sin(a - 0.7) > 0.35 ? 1 : (Math.sin(a - 0.7) < -0.35 ? -1 : 0);
    const gl = Math.sin(a * 2) > 0 ? "W" : "n";

    // フードローブの胴体と伸ばした手
    paint(body, 6, 9 + bob);
    dot(15, 11 + bob, "m"); dot(16, 11 + bob, "l"); dot(17, 12 + bob, "h");
    dot(16, 12 + bob, "d");
    // 裂けて透けたように揺れる煙の裾（alpha=255のドット配置）
    dot(5 + sw, 15 + bob, "d"); dot(6 + sw, 16 + bob, "m");
    dot(8 + sw, 15 + bob, "l"); dot(9 + sw, 16 + bob, "d");
    dot(11 + sw, 15 + bob, "m"); dot(12 + sw, 16 + bob, "d");
    dot(7 + sw, 17 + bob, "k"); dot(10 + sw, 17 + bob, "d");
    // 尖ったフードと暗い奥に光る青い両目
    paint(hood, 6, 3 + bob);
    dot(11, 6 + bob, "b"); dot(12, 6 + bob, gl);
    dot(14, 6 + bob, "B"); dot(15, 6 + bob, gl);
    return canvas;
  };
})();
return wraith_8bit;
},
function(){
const banshee_8bit = (() => {
  // バンシー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181a2e", s: "#5a6d9c", m: "#8ea6d9", l: "#c2d8f7", p: "#ebf5ff",
    h: "#7c8cb5", H: "#b8c8e8", c: "#e3ecfc", W: "#ffffff", v: "#191c33"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".hHcWW.",
    "hHcpWWH",
    "hmWWvcW",
    ".mlWvvW",
    "..smms."
  ];
  const dress = [
    ".mllp.",
    ".mllp.",
    "smllps",
    "smllpm",
    "sm.p.m"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a) * 1.1);
    const sw = Math.sin(a - 0.6) > 0.35 ? -1 : (Math.sin(a - 0.6) < -0.35 ? 1 : 0);
    const wail = Math.sin(a * 2) > 0.25 ? 1 : 0;

    // 逆立ち波打つ長い白銀の髪（青灰の陰色つき）
    dot(7, 4 + bob, "h"); dot(6, 3 + bob, "H"); dot(5, 4 + bob + sw, "c");
    dot(7, 6 + bob, "H"); dot(6, 6 + bob, "c"); dot(5 + sw, 7 + bob, "W"); dot(4 + sw, 8 + bob, "H");
    dot(7, 8 + bob, "h"); dot(6 + sw, 9 + bob, "c"); dot(5 + sw, 10 + bob, "h");
    dot(4 + sw, 11 + bob, "H");
    // 透ける白い衣（裂けた裾）
    paint(dress, 9, 10 + bob);
    dot(8 + sw, 15 + bob, "s"); dot(9 + sw, 16 + bob, "m");
    dot(11 + sw, 15 + bob, "l"); dot(12 + sw, 16 + bob, "s");
    dot(14 + sw, 15 + bob, "m");
    // 差し出す腕
    dot(14, 10 + bob, "l"); dot(15, 10 + bob, "p"); dot(16, 9 + bob, "W");
    dot(9, 11 + bob, "m"); dot(8, 12 + bob, "l"); dot(9, 12 + bob, "p");
    // 青白い顔・虚ろな瞳・開閉する口
    paint(head, 8, 4 + bob);
    dot(12, 6 + bob, "v"); dot(14, 6 + bob, "v");
    if (wail) {
      dot(13, 8 + bob, "v"); dot(13, 9 + bob, "v");
    } else {
      dot(13, 8 + bob, "v");
    }
    return canvas;
  };
})();
return banshee_8bit;
},
function(){
const ghoul_8bit = (() => {
  // グール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181c1a", d: "#323d35", m: "#526352", g: "#7c9172", l: "#b5c7a7",
    b: "#3d2d29", B: "#664a3e", t: "#946e59",
    r: "#9e182b", R: "#f03242", q: "#ff8080", W: "#e8e5d8"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".b.B.b.",
    "dmggld.",
    "mglkR..",
    "mgdWWd.",
    ".dkkdd."
  ];
  const body = [
    ".dmgggd.",
    "dmgddgd.",
    "dmgddgd.",
    "dmgmggd.",
    ".dgmmgd.",
    ".bBttBb."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.4 ? -1 : 0;
    const hy = Math.sin(a + 0.6) > 0.35 ? 1 : 0;
    const arm = Math.sin(a - 0.5) > 0.35 ? 1 : (Math.sin(a - 0.5) < -0.35 ? -1 : 0);

    // 脚と破れた布（y=15..19）
    dot(11, 15, "m"); dot(12, 15, "d"); dot(12, 16, "m"); dot(12, 17, "d"); dot(12, 18, "m");
    dot(12, 19, "d"); dot(13, 19, "d"); dot(14, 19, "k");
    dot(7, 15, "g"); dot(8, 15, "m"); dot(7, 16, "m"); dot(7, 17, "g"); dot(7, 18, "m");
    dot(7, 19, "d"); dot(8, 19, "d"); dot(9, 19, "k");
    dot(7, 14, "B"); dot(8, 15, "b"); dot(10, 14, "t"); dot(11, 15, "b");

    // 痩せた灰緑の前かがみ胴体
    paint(body, 5, 9 + sy);
    // 奥の長い鉤爪腕（肩からしっかり接続）
    dot(12, 10 + sy, "m"); dot(13, 10 + sy, "g"); dot(14, 11 + sy, "g");
    dot(14 + arm, 12 + sy, "m"); dot(15 + arm, 12 + sy, "g"); dot(15 + arm, 13 + sy, "m");
    dot(16 + arm, 13 + sy, "W"); dot(17 + arm, 13 + sy, "W"); dot(16 + arm, 14 + sy, "W");
    if (arm === 1) dot(14, 11 + sy, "m");
    if (arm === -1) dot(13, 11 + sy, "m");

    // 前へ傾げた頭と赤い目（y=3..8）
    paint(head, 9, 3 + hy);
    dot(13, 5 + hy, "R"); dot(13, 4 + hy, "q");

    // 手前の長い鉤爪腕
    dot(6, 10 + sy, "l"); dot(6, 11 + sy, "g"); dot(7, 11 + sy, "g");
    dot(8, 12 + sy, "g"); dot(8 - arm, 13 + sy, "m"); dot(9 - arm, 13 + sy, "g");
    dot(10 - arm, 13 + sy, "W"); dot(11 - arm, 13 + sy, "W"); dot(10 - arm, 14 + sy, "W");
    if (arm === -1) dot(9, 12 + sy, "m");
    return canvas;
  };
})();
return ghoul_8bit;
},
function(){
const skeletonarcher_8bit = (() => {
  // 骸骨弓兵　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1824", S: "#575b78", s: "#7c809e", a: "#b5b8cc", c: "#e0e3f0", W: "#fffef7",
    g: "#1f472e", G: "#357845", l: "#62b068",
    b: "#522c1b", B: "#874c2b", t: "#c27948", m: "#8f9cb0", M: "#e8eef5", r: "#ff4444"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".gGGll..",
    "gGGsWWc.",
    "gGaWWrW.",
    "gGaWcWa.",
    ".Sskkks."
  ];
  const bones = [
    ".SaWS.",
    "gWWWag",
    ".sWms.",
    "gWWWag",
    ".sWaS."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const pull = Math.sin(a) > 0.3 ? 1 : 0;
    const nod = Math.sin(a - 0.4) > 0.45 ? 1 : 0;

    // 緑のマント（後ろ・しっかりまとめる）
    dot(6, 9, "G"); dot(5, 10, "G"); dot(5, 11, "g"); dot(4, 12, "g"); dot(4, 13, "g");
    dot(5, 12, "G"); dot(5, 13, "l"); dot(6, 11, "G"); dot(6, 12, "G"); dot(6, 13, "g");
    dot(4, 14, "g"); dot(5, 14, "g");

    // 骨の脚（隙間なし・y=14..19）
    dot(10, 14, "S"); dot(10, 15, "a"); dot(11, 15, "W"); dot(11, 16, "a");
    dot(11, 17, "W"); dot(11, 18, "a"); dot(11, 19, "S"); dot(12, 19, "a"); dot(13, 19, "S");
    dot(7, 14, "S"); dot(7, 15, "W"); dot(8, 15, "a"); dot(7, 16, "a");
    dot(7, 17, "W"); dot(7, 18, "a"); dot(7, 19, "S"); dot(8, 19, "a"); dot(9, 19, "S");

    // 肋骨と背骨（y=9..14）
    paint(bones, 6, 9);
    dot(7, 14, "s"); dot(8, 14, "a"); dot(9, 14, "W"); dot(10, 14, "a"); dot(11, 14, "S");

    // 緑フードと白骨の頭蓋（y=3..8）
    paint(head, 5, 3 + nod);
    if (nod === 0) { dot(8, 8, "S"); dot(9, 8, "a"); dot(10, 8, "S"); }

    // 左手の木の弓（連続した弧）と矢
    dot(14, 5, "b"); dot(14, 6, "B"); dot(15, 6, "t"); dot(15, 7, "t");
    dot(16, 7, "B"); dot(16, 8, "B"); dot(16, 9, "B"); dot(16, 10, "t");
    dot(16, 11, "B"); dot(15, 11, "B"); dot(15, 12, "t"); dot(14, 12, "B"); dot(14, 13, "b");
    // 弓弦（引き戻す）
    for (let y = 6; y <= 12; y++) {
      dot(13 - (y === 8 || y === 9 || y === 10 ? pull : 0), y, "m");
    }
    // 矢（水平・連続）
    dot(10 - pull, 9, "M"); dot(11 - pull, 9, "m");
    for (let x = 12 - pull; x <= 17; x++) dot(x, 9, "B");
    dot(18, 9, "m"); dot(19, 9, "S"); dot(18, 8, "M");

    // 奥の腕（弓を持つ・途切れなし）
    dot(11, 10, "W"); dot(12, 10, "a"); dot(13, 10, "W"); dot(14, 10, "a"); dot(15, 10, "W");
    // 手前の腕（弓を引く・途切れなし）
    dot(6, 10, "W"); dot(6, 11, "a"); dot(7 - pull, 11, "a"); dot(8 - pull, 11, "W");
    dot(9 - pull, 10, "W"); dot(10 - pull, 10, "a"); dot(10 - pull, 9, "W");
    return canvas;
  };
})();
return skeletonarcher_8bit;
},
function(){
const skeletonknight_8bit = (() => {
  // 骸骨騎士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1622", S: "#575975", s: "#7e809e", a: "#b8bad1", c: "#e2e4f0", W: "#fffef7",
    i: "#43475c", I: "#737894", m: "#b2b9d1", M: "#e6ebf7",
    b: "#6e3a28", B: "#9e593b",
    r: "#5c1824", R: "#9e2636", q: "#d64552", e: "#ff2e42", y: "#ffdf5c"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".iIMmMi.",
    ".mBIIIm.",
    ".sWWcM..",
    ".sWkrW..",
    ".Skkks.."
  ];
  const armor = [
    "iIMmMmIi",
    ".imMBmi.",
    ".immmmi.",
    ".iBBBBi.",
    ".iIIIIi."
  ];
  const shield = [
    ".iMMi.",
    "iMRRMi",
    "iRMMRi",
    "iMRRMi",
    ".iMMi.",
    "..ii.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const raise = Math.sin(a) > 0.35 ? -1 : 0;
    const cw = Math.sin(a - 0.8) > 0.35 ? 1 : (Math.sin(a - 0.8) < -0.35 ? -1 : 0);
    const gl = Math.sin(a * 2) > 0 ? "y" : "e";

    // ボロマント（後ろ・厚めになびく）
    for (let j = 0; j < 9; j++) {
      const sh = j > 4 ? -cw : 0;
      dot(4 + sh - (j > 6 ? 1 : 0), 9 + j, "r");
      dot(5 + sh, 9 + j, "R");
      dot(6 + sh, 9 + j, j % 2 ? "q" : "R");
      dot(7 + sh, 9 + j, "r");
    }

    // 骨脚と鉄ブーツ（y=14..19）
    dot(11, 14, "W"); dot(11, 15, "a"); dot(12, 15, "S");
    dot(11, 16, "i"); dot(12, 16, "I"); dot(11, 17, "i"); dot(12, 17, "I"); dot(13, 17, "i");
    dot(11, 18, "i"); dot(12, 18, "i"); dot(13, 18, "i"); dot(14, 18, "k");
    dot(7, 14, "W"); dot(7, 15, "a"); dot(8, 15, "S");
    dot(7, 16, "i"); dot(8, 16, "I"); dot(7, 17, "i"); dot(8, 17, "I"); dot(9, 17, "i");
    dot(7, 18, "i"); dot(8, 18, "i"); dot(9, 18, "i"); dot(10, 18, "k");

    // 鎧の胴体
    paint(armor, 6, 9);
    // 錆びた銀兜と骸骨の顔
    paint(head, 6, 4);
    dot(10, 7, gl);

    // 鉄剣（右手・わずかに上げ下げ・連続）
    dot(6, 10, "m"); dot(6, 11, "I"); dot(6, 12, "W"); dot(7, 11, "B");
    dot(7, 10 + raise, "b"); dot(8, 10 + raise, "B"); dot(9, 10 + raise, "B");
    dot(10, 9 + raise, "m"); dot(11, 8 + raise, "M"); dot(12, 7 + raise, "M");
    dot(13, 6 + raise, "M"); dot(14, 5 + raise, "W"); dot(15, 4 + raise, "M"); dot(16, 3 + raise, "W");
    dot(10, 8 + raise, "i"); dot(11, 7 + raise, "i"); dot(12, 6 + raise, "i");
    dot(13, 5 + raise, "i"); dot(14, 4 + raise, "i"); dot(15, 3 + raise, "i");

    // 丸盾（左手・前面）
    paint(shield, 12, 10);
    return canvas;
  };
})();
return skeletonknight_8bit;
},
function(){
const goblinsentry_8bit = (() => {
  // ゴブリン斥候　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1d1a", d: "#234d28", m: "#3c8538", g: "#68bd4d", l: "#a8e36d",
    b: "#42261b", B: "#75462b", t: "#ab6d42", w: "#b57b46",
    s: "#5e657d", S: "#b2bad1", W: "#ebf0f7", e: "#ffdd33"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function line(x0, y0, x1, y1, c1, c2) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / steps);
      const y = Math.round(y0 + (y1 - y0) * i / steps);
      dot(x, y, i % 2 === 0 ? c1 : c2);
    }
  }

  const head = [
    "..bBBtt...",
    ".bBBmggm..",
    "gmgggekg..",
    "..mgggkll.",
    "...dkmmd.."
  ];
  const body = [
    ".bBttBb.",
    ".bBttB..",
    ".bBttB..",
    ".dBBmBd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 36) + 36) % 36;
    const a = t * Math.PI * 2 / 36;
    const bounce = Math.sin(a * 2) > 0.35 ? 1 : 0;
    const ear = Math.sin(a * 2 + 0.7) > 0.35 ? -1 : 0;
    const sp = Math.sin(a * 2) > 0.35 ? -1 : 0;
    const blink = t >= 26 && t <= 28;

    // 脚（y=13..16）
    dot(10, 13 + bounce, "m"); dot(11, 14, "m"); dot(11, 15, "d"); dot(11, 16, "d"); dot(12, 16, "m");
    dot(7, 13 + bounce, "g"); dot(7, 14, "g"); dot(7, 15, "m"); dot(7, 16, "g"); dot(8, 16, "d");
    // 胴体と革ベルト
    paint(body, 6, 9 + bounce);
    // 途切れのない木槍と銀の穂先
    line(2, 14 + bounce - sp, 14, 7 + bounce + sp, "w", "B");
    dot(15, 7 + bounce + sp, "s"); dot(15, 6 + bounce + sp, "S");
    dot(16, 6 + bounce + sp, "W"); dot(16, 7 + bounce + sp, "s");
    dot(17, 6 + bounce + sp, "S");
    // 頭と茶の革フード・尖った耳（y=3..8）
    paint(head, 5, 3 + bounce);
    dot(4, 5 + bounce + ear, "g"); dot(3, 5 + bounce + ear, "l");
    dot(12, 5 + bounce - ear, "m"); dot(13, 5 + bounce - ear, "g");
    if (blink) {
      dot(10, 5 + bounce, "k"); dot(11, 5 + bounce, "k");
    } else {
      dot(10, 5 + bounce, "e"); dot(11, 5 + bounce, "k");
    }
    // 手前の手（槍を握る）
    dot(6, 10 + bounce, "g"); dot(7, 11 + bounce, "l"); dot(8, 11 + bounce, "g");
    return canvas;
  };
})();
return goblinsentry_8bit;
},
function(){
const goblinshaman_8bit = (() => {
  // ゴブリン呪術師　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1d1624", d: "#234d28", m: "#3c8538", g: "#68bd4d", l: "#a8e36d",
    v: "#3e1c5c", p: "#6c2e9c", P: "#a352e0",
    s: "#666b85", w: "#ccc9d6", W: "#fffdf5",
    b: "#522d1a", B: "#8f522e",
    a: "#1e70e8", c: "#62c8ff", n: "#d4f8ff", r: "#e63c4c", y: "#ffdd33"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".rp.rs.",
    ".vpPpw.",
    "vpPmglW",
    "gmggemg",
    "..mggl.",
    "...dd.."
  ];
  const body = [
    ".mgWgm.",
    ".mgggm.",
    "vpPpPv.",
    "vpPPpv.",
    "vpP.pv."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const lift = Math.sin(a) > 0.35 ? -1 : 0;
    const fw = Math.sin(a * 2) > 0.35 ? -1 : 0;
    const glow = Math.sin(a * 2) > 0;

    // 脚（y=15..18）
    dot(10, 15, "m"); dot(10, 16, "d"); dot(10, 17, "m"); dot(10, 18, "d"); dot(11, 18, "m");
    dot(6, 15, "g"); dot(6, 16, "m"); dot(6, 17, "d"); dot(6, 18, "g"); dot(7, 18, "d");
    // 胴体と紫の腰布・骨首飾り
    paint(body, 5, 11);
    dot(7, 11, "W"); dot(9, 11, "W");
    // 羽飾り（揺れる・頭巾に接続）
    dot(5, 5, "r"); dot(4 + (fw < 0 ? 0 : 0), 4, "r"); dot(5 + fw, 3, "y");
    dot(6, 4, "r");
    // 先に頭蓋骨と青い光が灯る木杖
    const sy = 7 + lift;
    for (let y = sy + 2; y <= 18; y++) dot(16, y, y % 2 ? "B" : "b");
    // 青いオーラ
    dot(15, sy - 1, glow ? "n" : "c"); dot(16, sy - 2, "c"); dot(17, sy - 1, glow ? "n" : "c");
    dot(14, sy, "a"); dot(18, sy, "a");
    dot(15, sy + 1, "c"); dot(17, sy + 1, "c");
    // 頭蓋骨（濃い縁でくっきり）
    dot(15, sy, "w"); dot(16, sy - 1, "W"); dot(16, sy, "c"); dot(17, sy, "w");
    dot(16, sy + 1, "s");
    // 腕（杖を持つ）
    dot(11, 12, "g"); dot(12, 12, "m"); dot(13, 12, "g"); dot(14, 12, "m"); dot(15, 12 + lift, "g");
    // 頭と骨飾りの頭巾
    paint(head, 4, 5);
    dot(3, 8, "g"); dot(2, 8, "l"); // 左の長い耳
    dot(11, 8, "m"); // 右耳
    dot(5, 12, "g"); dot(4, 13, "l"); // 手前の手
    return canvas;
  };
})();
return goblinshaman_8bit;
}
]);
