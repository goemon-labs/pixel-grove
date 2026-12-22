window.pixelBatch("3351-8bit",[
function(){
const hauntedsword_8bit = (() => {
  // 呪いの浮遊魔剣　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#18101e", i: "#2a2638", m: "#524f6b", s: "#6c6c8c", h: "#a4aacc",
    w: "#fff4ff", g: "#f2c444", o: "#c28622", b: "#764812",
    r: "#ff3a40", k: "#ba182c", q: "#602634",
    p: "#9e58dc", v: "#522276"
  };

  // やや右向き（右上）に浮かぶ黒鉄と金の魔剣
  const blade = [
    "............hh",
    "..........hhs.",
    ".........hssi.",
    "........hsmmi.",
    ".......hsmid..",
    "......hsmid...",
    ".....hsmid....",
    "....hsmid.....",
    "...hsmid......",
    "...smid.......",
    "..gogo........",
    ".ggrggo.......",
    ".oogboo.......",
    ".b.o.b........",
    "..iob.........",
    ".id...........",
    "gg............",
    "oo............"
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 60) + 60) % 60;
    const ph = (t / 60) * Math.PI * 2;
    const ox = 5 + Math.round(Math.sin(ph) * 0.6);
    const oy = 3 + Math.round(Math.sin(ph * 2) * 1.1);

    // 周囲を巡る呪いの紫鬼火（奥）
    const w1x = 12 + Math.round(Math.cos(ph) * 7.5);
    const w1y = 11 + Math.round(Math.sin(ph) * 3.5);
    const w2x = 12 + Math.round(Math.cos(ph + Math.PI) * 7.5);
    const w2y = 12 + Math.round(Math.sin(ph + Math.PI) * 4.5);
    if (Math.sin(ph) < 0) dot(w1x, w1y, t % 6 < 3 ? "p" : "v");
    if (Math.sin(ph + Math.PI) < 0) dot(w2x, w2y, t % 6 < 3 ? "v" : "p");

    // 魔剣本体
    for (let j = 0; j < blade.length; j++) {
      const row = blade[j];
      for (let i = 0; i < row.length; i++) dot(ox + i, oy + j, row[i]);
    }

    // 刀身に沿って走る小さな妖光
    const gl = Math.floor((t / 60) * 10);
    if (gl < 8) dot(ox + 5 + gl, oy + 7 - gl, "w");

    // 柄の赤い魔眼の瞬き・発光
    const ex = ox + 3;
    const ey = oy + 11;
    const blink = (t >= 27 && t <= 31) || (t >= 56 && t <= 58);
    const flare = (t >= 32 && t <= 36) || (t >= 2 && t <= 6);
    if (blink) {
      dot(ex - 1, ey, "q");
      dot(ex, ey, "d");
      dot(ex + 1, ey, "q");
    } else if (flare) {
      dot(ex - 1, ey, "r");
      dot(ex, ey, "w");
      dot(ex + 1, ey, "r");
      dot(ex, ey - 1, "r");
      dot(ex, ey + 1, "k");
    } else {
      dot(ex, ey, "r");
      dot(ex + 1, ey, "k");
    }

    // 周囲を巡る呪いの紫鬼火（手前）
    if (Math.sin(ph) >= 0) dot(w1x, w1y, "p");
    if (Math.sin(ph + Math.PI) >= 0) dot(w2x, w2y, "p");
    return canvas;
  };
})();
return hauntedsword_8bit;
},
function(){
const magmagolem_8bit = (() => {
  // 溶岩ゴーレム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#160e18", b: "#26202e", m: "#3a3246", h: "#584e66", s: "#80768e",
    k: "#7c120e", r: "#c62a12", o: "#f66814", y: "#ffb82a", w: "#fff4a6"
  };

  // 上半身（肩が大きく上下する）
  const upper = [
    ".....shhhbb.....",
    "....hmbrooorb...",
    "..shhmbbbbbmbd..",
    ".shhmmbbbbhmbd..",
    "shhmmrboorbhmmb.",
    "hhmmbbryyrbbmmb.",
    "mmbbrmbyybmrbbbd",
    "mbdbmmbrobmmbmbd",
    "mbd.mbryyrbm.mbd",
    "rbd.mmbmbmmb.obd",
    "mbd..bbrrbb..mbd"
  ];

  // 下半身（岩脚）
  const legs = [
    ".....bbddbb.....",
    "....hmb..bmd....",
    "...hmr...rmbd...",
    "...mmb...bbmd...",
    "..bmbd...bmbdd..",
    "..mmbd...mmbbd..",
    ".bmmdd...bmmbdd."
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
    const heave = Math.round(Math.sin(ph * 2) * 0.9);
    const pulseW = Math.sin(ph * 4);
    const lavaMap = pulseW > 0.35 ? { k: "r", r: "o", o: "y", y: "w" } :
                    pulseW < -0.35 ? { k: "d", r: "k", o: "r", y: "o" } : null;

    // 脚
    for (let j = 0; j < legs.length; j++) {
      const row = legs[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (lavaMap && lavaMap[ch]) ch = lavaMap[ch];
        dot(4 + i, 14 + j, ch);
      }
    }

    // 重い肩と頭部
    const uy = 3 + heave;
    for (let j = 0; j < upper.length; j++) {
      const row = upper[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (lavaMap && lavaMap[ch]) ch = lavaMap[ch];
        dot(4 + i, uy + j, ch);
      }
    }

    // 右向きの鋭い炎の瞳
    dot(11, uy + 1, pulseW > 0 ? "w" : "y");
    dot(13, uy + 1, pulseW > 0 ? "w" : "y");

    // 拳の脈動
    if (pulseW > 0.35) {
      dot(5, uy + 9, "y");
      dot(17, uy + 9, "y");
    }
    return canvas;
  };
})();
return magmagolem_8bit;
},
function(){
const iceelemental_8bit = (() => {
  // 氷の精霊　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#e8faff", l: "#ace8ff", m: "#68bcf2",
    d: "#3880ca", n: "#204a8a", k: "#121c36"
  };

  // 角張った氷晶王冠と鋭い上半身・渦尾
  const torso = [
    "...e..w...",
    "..ewe.l...",
    "..lllemd..",
    ".elklkmd..",
    ".elmmmd...",
    ".wwlmmmd..",
    ".elmmmnd..",
    "..llmmnd..",
    "..lmmnd...",
    "..mmnd....",
    ".lmnd.....",
    ".mnd......",
    "..nd......",
    "..n......."
  ];

  // 鋭く尖った氷の浮遊腕
  const armL = [
    "..ew",
    ".elm",
    "lmd.",
    "dn.."
  ];
  const armR = [
    "we..",
    "mld.",
    ".mdn",
    "..n."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 60) + 60) % 60;
    const ph = (t / 60) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const ady = Math.round(Math.sin(ph * 2 - 0.8) * 1.2);

    // 周囲を巡る白い氷晶粒（奥）
    const ox1 = 12 + Math.round(Math.cos(ph) * 8.0);
    const oy1 = 10 + Math.round(Math.sin(ph) * 3.0);
    const ox2 = 12 + Math.round(Math.cos(ph + Math.PI) * 8.0);
    const oy2 = 11 + Math.round(Math.sin(ph + Math.PI) * 3.0);
    if (Math.sin(ph) < 0) {
      dot(ox1, oy1, "w");
      dot(ox1, oy1 + 1, "m");
    }
    if (Math.sin(ph + Math.PI) < 0) {
      dot(ox2, oy2, "w");
      dot(ox2, oy2 + 1, "m");
    }

    // 氷の腕
    paint(armL, 3, 9 + ady);
    paint(armR, 16, 8 - ady);

    // 結晶本体
    paint(torso, 7, 5 + bob);
    if (t % 20 < 4) dot(11, 6 + bob, "w");

    // 周囲を巡る白い氷晶粒（手前）
    if (Math.sin(ph) >= 0) {
      dot(ox1, oy1, "w");
      dot(ox1 + 1, oy1, "l");
    }
    if (Math.sin(ph + Math.PI) >= 0) {
      dot(ox2, oy2, "w");
      dot(ox2 - 1, oy2, "l");
    }
    return canvas;
  };
})();
return iceelemental_8bit;
},
function(){
const fireelemental_8bit = (() => {
  // 炎の精霊　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#761212", r: "#c42812", o: "#f66814",
    y: "#ffb422", l: "#ffee7c", w: "#fffff4"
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

    // 荒々しく揺れる炎の柱本体
    for (let y = 5; y <= 20; y++) {
      const k = (y - 5) / 15;
      const lick = Math.sin(ph * 4 - k * 5.2) * (1.2 - k * 0.7);
      const sway = Math.cos(ph * 2 - k * 3.0) * 0.7;
      const cx = 11.5 + lick + sway;
      let hw;
      if (k < 0.25) hw = 1.6 + k * 11;
      else if (k < 0.65) hw = 4.3 + Math.sin(((k - 0.25) / 0.4) * Math.PI) * 1.1;
      else hw = 4.3 * (1 - (k - 0.65) * 1.45);
      const xL = Math.max(3, Math.round(cx - hw));
      const xR = Math.min(20, Math.round(cx + hw));
      for (let x = xL; x <= xR; x++) {
        const d = Math.abs(x - cx) / Math.max(1, hw);
        let col = "o";
        if (k > 0.78 || d > 0.8) col = k > 0.86 ? "k" : "r";
        else if (d < 0.38 && k > 0.28 && k < 0.78) col = "l";
        else if (d < 0.62 && k > 0.16 && k < 0.84) col = "y";
        dot(x, y, col);
      }
    }

    // 頭頂の炎の舌
    const topShift = Math.round(Math.sin(ph * 4) * 1.1);
    dot(11 + topShift, 4, "y");
    dot(12 + topShift, 4, "o");
    if (t % 8 < 4) dot(11 + topShift, 3, "o");
    dot(9 - topShift, 6, "r");
    dot(15 + topShift, 6, "y");

    // 炎の二本腕
    const ldy = Math.round(Math.sin(ph * 4) * 1.0);
    const rdy = Math.round(Math.sin(ph * 4 + 1.8) * 1.0);
    dot(6, 11 + ldy, "o"); dot(5, 10 + ldy, "y"); dot(4, 9 + ldy, "r");
    dot(6, 12 + ldy, "r"); dot(5, 11 + ldy, "o");
    dot(17, 10 + rdy, "o"); dot(18, 9 + rdy, "y"); dot(19, 8 + rdy, "r");
    dot(17, 11 + rdy, "r"); dot(18, 10 + rdy, "o");

    // 舞い上がる火の粉
    const s1 = (t * 1.1) % 12;
    const s2 = ((t + 6) * 1.1) % 12;
    const s1y = 6 - Math.round(s1 * 0.35);
    const s2y = 7 - Math.round(s2 * 0.35);
    if (s1y >= 2) dot(9 + Math.round(Math.sin(s1 * 0.9)), s1y, s1 < 6 ? "l" : "y");
    if (s2y >= 2) dot(15 + Math.round(Math.cos(s2 * 0.9)), s2y, s2 < 6 ? "w" : "o");

    // 内部で鋭く輝く白い両目（右向き）
    const hx = Math.round(Math.sin(ph * 4 - 1.3) * 0.8);
    dot(11 + hx, 10, "w"); dot(12 + hx, 10, "l");
    dot(14 + hx, 10, "w"); dot(15 + hx, 10, "l");
    return canvas;
  };
})();
return fireelemental_8bit;
},
function(){
const stormelemental_8bit = (() => {
  // 雷の精霊　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#0e1024", d: "#1c244c", b: "#304078", m: "#526aae", h: "#8aa8e4",
    o: "#ba7e0e", g: "#fac824", y: "#fff480", w: "#fffffa"
  };

  const cloud = [
    "...hhmmhh...",
    ".hhmmmmmmbh.",
    "hhmmmmbbbbbd",
    "mbbbyybyybbd",
    "mbbbbbbbbbbd",
    "dbbbbbbbbbkd",
    ".dbbbddbbkd.",
    "..dddkddkd.."
  ];

  const boltL = [
    ".yo..",
    "gyy..",
    ".oyg.",
    "..yo.",
    ".og.."
  ];

  const boltR = [
    "..oy.",
    "..yyg",
    ".gyo.",
    ".oy..",
    "..go."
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
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const flashL = (t % 12) < 4;
    const flashR = ((t + 6) % 12) < 4;

    // 竜巻渦テール
    for (let y = 13; y <= 20; y++) {
      const k = (y - 13) / 7;
      const sx = Math.round(Math.sin(ph * 4 + k * 4.5) * 1.0);
      const hw = Math.max(0, Math.round((1 - k * 0.85) * 2.5));
      for (let x = 11 + sx - hw; x <= 11 + sx + hw; x++) {
        dot(x, y + bob * (k < 0.5 ? 1 : 0), x < 11 + sx ? "b" : k > 0.6 ? "k" : "d");
      }
    }

    // 黄金の稲妻両腕
    for (let j = 0; j < boltL.length; j++) {
      for (let i = 0; i < boltL[j].length; i++) {
        let ch = boltL[j][i];
        if (ch === ".") continue;
        if (flashL) ch = ch === "y" ? "w" : ch === "g" ? "y" : "g";
        dot(2 + i, 7 + bob + j, ch);
      }
    }
    for (let j = 0; j < boltR.length; j++) {
      for (let i = 0; i < boltR[j].length; i++) {
        let ch = boltR[j][i];
        if (ch === ".") continue;
        if (flashR) ch = ch === "y" ? "w" : ch === "g" ? "y" : "g";
        dot(17 + i, 7 + bob + j, ch);
      }
    }

    // 渦巻く雷雲の胴体
    for (let j = 0; j < cloud.length; j++) {
      const row = cloud[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (ch === "y" && (flashL || flashR)) ch = "w";
        dot(6 + i, 5 + bob + j, ch);
      }
    }
    if (Math.sin(ph * 4) > 0) {
      dot(10, 4 + bob, "h"); dot(11, 4 + bob, "h");
      dot(13, 4 + bob, "m");
    }
    if (flashL) dot(2, 12 + bob, "g");
    if (flashR) dot(21, 6 + bob, "g");
    return canvas;
  };
})();
return stormelemental_8bit;
},
function(){
const undine_8bit = (() => {
  // 水の精霊ウンディーネ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#dcf8ff", l: "#92deff", m: "#4caeee",
    d: "#2a76ca", n: "#1a448a", k: "#101a38"
  };

  // 丸みのある愛らしい横顔と胴体
  const body = [
    "..eell..",
    ".elllmd.",
    ".lweked.",
    ".ellemd.",
    "..elm...",
    ".ellmmd.",
    ".emmmd..",
    "ellmmmd."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 60) + 60) % 60;
    const ph = (t / 60) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);

    // 左へ長く波打つ水髪
    for (let s = 0; s <= 7; s++) {
      const u = s / 7;
      const hx = Math.round(11 - u * 7);
      const hy = Math.round(6 + bob + u * 6 + Math.sin(ph * 2 - u * 4.2) * (0.8 + u * 0.9));
      dot(hx, hy, u < 0.35 ? "e" : u < 0.7 ? "l" : "m");
      dot(hx, hy + 1, u < 0.5 ? "m" : "d");
    }

    // 裾が広がる軽やかな水ドレス
    for (let row = 0; row < 7; row++) {
      const u = row / 6;
      const y = 13 + bob + row;
      if (y > 22) continue;
      const wave = Math.sin(ph * 2 - u * 3.8) * (0.6 + u * 1.1);
      const xL = Math.max(4, Math.round(10 - u * 4.2 + wave));
      const xR = Math.min(18, Math.round(15 + u * 2.1 + wave * 0.6));
      for (let x = xL; x <= xR; x++) {
        const edge = (x === xL || x === xR);
        const col = row === 6 ? (x % 2 === 0 ? "e" : "m") :
                    edge ? (x === xL ? "e" : "n") :
                    (x - xL < 2 ? "l" : xR - x < 2 ? "d" : "m");
        dot(x, y, col);
      }
    }

    // 右上へ軽く掲げる腕と水滴
    const aw = Math.round(Math.sin(ph * 2 - 0.9) * 0.8);
    dot(15, 10 + bob, "m");
    dot(16, 9 + bob + aw, "l");
    dot(17, 8 + bob + aw, "e");
    dot(18, 7 + bob + aw, t % 12 < 6 ? "w" : "l");

    // 頭部と胴体
    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(9 + i, 5 + bob + j, r[i]);
    }
    return canvas;
  };
})();
return undine_8bit;
},
function(){
const giantscarab_8bit = (() => {
  // 黄金の巨大スカラベ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#fff8c6", l: "#fcda5c", g: "#e0aa28", o: "#a47018", k: "#623c10",
    s: "#90c8ff", m: "#4686e8", b: "#204ab0", n: "#122462"
  };

  // 右向きに這う黄金と瑠璃色の甲羅
  const body = [
    ".....llllgg.....",
    "...llgggggggo...",
    "..lmmbggmggbgo..",
    ".lmbbggmmggbbgk.",
    ".bggbggbbggbbgkn",
    "ogggbggbbggbmbkn",
    "ogogoggbbggbbbkk",
    ".oooooombggookk."
  ];

  const horn = [
    "...w",
    "..gl",
    "oog.",
    "bgo."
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
    const bob = Math.sin(ph * 8) > 0 ? 0 : 1;

    // 交互にせわしなく動く6本脚
    const legXs = [5, 8, 12, 6, 10, 14];
    for (let i = 0; i < 6; i++) {
      const up = Math.sin(ph * 8 + (i % 2 === 0 ? 0 : Math.PI)) > 0;
      const sx = legXs[i];
      const back = i < 3;
      const ly = back ? 14 : 15;
      const col = back ? "n" : "b";
      const footCol = back ? "k" : "o";
      dot(sx, ly, col);
      dot(sx + (i % 2 === 0 ? -1 : 1), ly + (up ? 1 : 2), col);
      dot(sx + (i % 2 === 0 ? -1 : 1), ly + (up ? 2 : 3), footCol);
    }

    // 甲羅本体
    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 8 + bob + j, r[i]);
    }

    // 立派な黄金の角
    for (let j = 0; j < horn.length; j++) {
      for (let i = 0; i < horn[j].length; i++) dot(17 + i, 9 + bob + j, horn[j][i]);
    }

    // 黄金甲羅を滑る白い照り
    const sx = 4 + Math.floor(((t % 24) / 24) * 14);
    if (sx >= 5 && sx <= 16) {
      dot(sx, 9 + bob, "w");
      dot(sx + 1, 10 + bob, "w");
      dot(sx + 2, 11 + bob, "l");
    }
    return canvas;
  };
})();
return giantscarab_8bit;
},
function(){
const anubisguard_8bit = (() => {
  // 遺跡のジャッカル番人　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#100c16", k: "#201e2c", b: "#343046", h: "#524e6c",
    w: "#fffff8", l: "#fff29e", g: "#f4c842", o: "#c28a20", s: "#7e5212",
    c: "#5698ee", m: "#265cbc", n: "#162e72"
  };

  // 上半身（ジャッカル頭・黄金の胸飾り）
  const upper = [
    ".b..b...",
    ".hk.kb..",
    ".bbbbb..",
    ".bbybbb.",
    ".bbbbhhh",
    "..bkkbbd",
    ".hbbbbk.",
    "oggccggo",
    "gmmggmmg",
    "oboggooo",
    "bbkbbkbb"
  ];

  // 下半身（青い腰布と脚）
  const lower = [
    "..cmgmc..",
    "..mngnm..",
    "..mngnm..",
    "..bk.kb..",
    "..bk.kb..",
    "..go.og..",
    "..kk.kk.."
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
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    const flash = (t >= 34 && t <= 42);

    // 下半身
    for (let j = 0; j < lower.length; j++) {
      for (let i = 0; i < lower[j].length; i++) dot(6 + i, 14 + j, lower[j][i]);
    }

    // 上半身（静かな呼吸）
    for (let j = 0; j < upper.length; j++) {
      for (let i = 0; i < upper[j].length; i++) {
        let ch = upper[j][i];
        if (ch === "y") ch = "g";
        dot(7 + i, 4 + br + j, ch);
      }
    }
    // 鋭い金の瞳
    dot(10, 7 + br, flash ? "w" : "l");

    // 腕と長い金の杖矛（右側）
    dot(15, 11 + br, "g");
    dot(16, 11 + br, "o");
    for (let y = 7; y <= 20; y++) {
      dot(17, y, y === 11 + br ? "g" : y % 3 === 0 ? "s" : "o");
    }
    // 杖矛の穂先
    dot(17, 2, flash ? "w" : "l");
    dot(16, 3, flash ? "w" : "g"); dot(17, 3, flash ? "w" : "l"); dot(18, 3, flash ? "w" : "g");
    dot(16, 4, flash ? "l" : "g"); dot(17, 4, "w");              dot(18, 4, flash ? "l" : "o");
    dot(17, 5, "g"); dot(17, 6, "c");
    if (flash) {
      dot(15, 3, "l"); dot(19, 3, "l");
      dot(17, 1, "w");
    }
    return canvas;
  };
})();
return anubisguard_8bit;
},
function(){
const shadowpanther_8bit = (() => {
  // 双尾の漆黒魔豹　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#0e0c16", d: "#1c182c", b: "#302a4a", m: "#524878", h: "#827aae",
    p: "#5e3494", v: "#9e66e2", e: "#acffc0", g: "#2ac676"
  };

  // しなやかな右向き豹シルエット（頭をすっきり丸く）
  const torso = [
    "...........h..h",
    "..mmmhhmm..hbbb",
    ".mmbbbbbbmmbgeb",
    "mbbbbbbbbbbbbb.",
    "dbbbddbbbbbbd..",
    "dbbd..bb..bbd.."
  ];

  const legs = [
    ".bd..bd...bd..bd",
    ".bk..bk...bk..bk",
    "dbk..bk..dbk..bk"
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 60) + 60) % 60;
    const ph = (t / 60) * Math.PI * 2;
    const crouch = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 1.1);

    // 二本の長い尾（高アーチ＆低うねり）
    for (let s = 0; s <= 7; s++) {
      const u = s / 7;
      const x1 = Math.round(7 - u * 5);
      const y1 = Math.round(12 + crouch - u * 8 + Math.sin(ph * 2 + u * 3.8) * 1.0);
      dot(x1, y1, u > 0.7 ? "v" : u > 0.35 ? "m" : "b");
      if (s < 6) dot(x1, y1 + 1, "d");
      const x2 = Math.round(7 - u * 5.2);
      const y2 = Math.round(14 + crouch + Math.sin(ph * 2 + 1.9 + u * 3.8) * 1.5);
      dot(x2, y2, u > 0.75 ? "v" : u > 0.4 ? "p" : "b");
    }

    // 脚
    for (let j = 0; j < legs.length; j++) {
      for (let i = 0; i < legs[j].length; i++) dot(6 + i, 16 + j, legs[j][i]);
    }

    // 胴と頭
    for (let j = 0; j < torso.length; j++) {
      for (let i = 0; i < torso[j].length; i++) dot(6 + i, 10 + crouch + j, torso[j][i]);
    }

    // 翠の瞳
    dot(19, 12 + crouch, (t % 30 < 6) ? "e" : "g");
    return canvas;
  };
})();
return shadowpanther_8bit;
},
function(){
const carbuncle_8bit = (() => {
  // 紅玉の幻獣カーバンクル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", o: "#f4f4fc", l: "#d6d6ec", s: "#b0aecc",
    p: "#e8a6ba", k: "#221428",
    d: "#7a1028", r: "#ce1c3e", h: "#fc4a66", g: "#ffc2d2"
  };

  // 20pxキャンバスで愛らしく75〜85%に収まるカーバンクル
  const body = [
    "..swwwwo..",
    ".woowowo..",
    ".oowwoowk.",
    ".lsooolol.",
    ".owwwwo...",
    "oowwwws...",
    "loowwws...",
    "lsswwss...",
    ".ssssoss.."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.4 ? -1 : 0;
    const earDx = Math.round(Math.sin(ph * 2 - 0.5) * 0.7);
    const tailDx = Math.round(Math.sin(ph * 2 + 0.7) * 0.8);
    const rubyGlow = Math.sin(ph * 4) > 0.45;

    // ふさふさの白い尾（左・淡青灰の陰で輪郭くっきり）
    const tx = 3 + tailDx;
    const ty = 10 + bob;
    dot(tx + 1, ty, "s"); dot(tx + 2, ty, "l");
    dot(tx, ty + 1, "s"); dot(tx + 1, ty + 1, "w"); dot(tx + 2, ty + 1, "o");
    dot(tx, ty + 2, "l"); dot(tx + 1, ty + 2, "w"); dot(tx + 2, ty + 2, "o"); dot(tx + 3, ty + 2, "s");
    dot(tx + 1, ty + 3, "s"); dot(tx + 2, ty + 3, "l"); dot(tx + 3, ty + 3, "s"); dot(tx + 4, ty + 3, "s");
    dot(tx + 2, ty + 4, "s"); dot(tx + 3, ty + 4, "s");

    // 長い耳二本
    const ex = 8 + earDx;
    const ey = 3 + bob;
    // 奥耳
    dot(ex + 3, ey + 1, "s"); dot(ex + 4, ey + 1, "s");
    dot(ex + 3, ey + 2, "l"); dot(ex + 4, ey + 2, "p"); dot(ex + 5, ey + 2, "s");
    dot(ex + 3, ey + 3, "o"); dot(ex + 4, ey + 3, "p");
    dot(ex + 3, ey + 4, "o"); dot(ex + 4, ey + 4, "l");
    // 手前耳
    dot(ex, ey, "s"); dot(ex + 1, ey, "l");
    dot(ex, ey + 1, "s"); dot(ex + 1, ey + 1, "p"); dot(ex + 2, ey + 1, "l");
    dot(ex, ey + 2, "l"); dot(ex + 1, ey + 2, "p"); dot(ex + 2, ey + 2, "o");
    dot(ex, ey + 3, "o"); dot(ex + 1, ey + 3, "p"); dot(ex + 2, ey + 3, "o");
    dot(ex, ey + 4, "o"); dot(ex + 1, ey + 4, "w"); dot(ex + 2, ey + 4, "o");

    // 本体
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(7 + i, 8 + bob + j, body[j][i]);
    }

    // 瞳
    dot(14, 10 + bob, "k");

    // 額の真紅のルビー
    dot(13, 9 + bob, rubyGlow ? "h" : "r");
    dot(14, 9 + bob, rubyGlow ? "g" : "d");
    if (rubyGlow) {
      dot(13, 8 + bob, "g");
      dot(15, 8 + bob, "w");
    }
    return canvas;
  };
})();
return carbuncle_8bit;
}
]);
