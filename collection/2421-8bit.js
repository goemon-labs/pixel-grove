window.pixelBatch("2421-8bit",[
function(){
const manticore_8bit = (() => {
  // マンティコア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c121e", d: "#59221c", m: "#943a2b", o: "#cc5c3d", l: "#f09062",
    b: "#38171c", B: "#692a28", t: "#9e473a",
    w: "#231e33", W: "#3c3457", v: "#63568a",
    p: "#7a1847", P: "#c72c6b", q: "#ff6ea3", e: "#ffdf33", c: "#fffef0"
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

  const body = [
    "..dmooloomm.",
    ".dmoololood.",
    "dmoolllomod.",
    "dmm.d...m.m."
  ];
  const head = [
    ".bBBm..",
    "bBtooo.",
    "bBtoekl",
    "bBmoooc",
    ".bBddd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const q = Math.sin(a * 3) > 0.35 ? -1 : 0;
    const sw = Math.round(Math.sin(a) * 1.1);

    // 奥のコウモリ翼（肩からしっかり接続）
    dot(10, 12, "w"); dot(10, 11 + q, "W"); dot(9, 11 + q, "W");
    dot(9, 10 + q, "v"); dot(8, 10 + q, "W"); dot(8, 9 + q, "v");
    dot(7, 9 + q, "W"); dot(7, 8 + q, "w"); dot(6, 9 + q, "w");

    // 大きく反るサソリの毒尾（節を途切れず接続）
    dot(5, 14, "d"); dot(4, 14, "m"); dot(4, 13, "d"); dot(3, 13, "o");
    dot(3, 12, "m"); dot(2, 12, "d"); dot(2, 11, "l"); dot(2, 10, "m");
    dot(2, 9, "o"); dot(3, 9, "d"); dot(3, 8, "m"); dot(3, 7, "l");
    dot(4, 7, "d"); dot(4, 6, "m"); dot(5, 6, "o"); dot(5, 5, "l");
    dot(6, 5, "m"); dot(6 + sw, 4, "o"); dot(7 + sw, 4, "l");
    dot(8 + sw, 4, "m"); dot(9 + sw, 4, "o"); dot(10 + sw, 4, "p");
    if (sw > 0) dot(6, 4, "m");
    if (sw < 0) dot(6, 5, "m");
    // 毒針
    dot(10 + sw, 3, "P"); dot(11 + sw, 3, "p");
    dot(11 + sw, 4, "q"); dot(12 + sw, 4, "c");
    dot(10 + sw, 5, "p"); dot(11 + sw, 5, "p");

    // 伏せ気味の赤褐色ボディと4本脚
    paint(body, 5, 13);
    dot(8, 17, "d"); dot(9, 17, "d"); dot(9, 18, "d"); dot(10, 18, "k");
    dot(5, 17, "m"); dot(5, 18, "o"); dot(6, 18, "d"); dot(7, 18, "d");
    dot(14, 17, "d"); dot(15, 17, "d"); dot(15, 18, "m"); dot(16, 18, "d");
    dot(12, 17, "o"); dot(13, 17, "d"); dot(13, 18, "o"); dot(14, 18, "d");

    // たてがみと猛獣頭
    paint(head, 12, 10);
    dot(13, 9, "o"); dot(18, 13, "c");

    // 手前のコウモリ翼（胴から切れ目なく接続・浅く羽ばたく）
    const wy = q === -1 ? 1 : 0;
    dot(9, 13, "W"); dot(8, 13, "w"); dot(8, 12, "W");
    dot(7, 12, "w"); dot(7, 11 + wy, "v"); dot(6, 11 + wy, "W");
    dot(6, 10 + wy, "v"); dot(5, 10 + wy, "W"); dot(5, 9 + wy, "v");
    dot(4, 10 + wy, "w"); dot(4, 11 + wy, "w"); dot(5, 11 + wy, "w");
    return canvas;
  };
})();
return manticore_8bit;
},
function(){
const sphinx_8bit = (() => {
  // スフィンクス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#231824", d: "#7a4b1f", m: "#b57830", o: "#e8ac48", l: "#ffd980",
    b: "#1b3d85", B: "#2c68c4", c: "#589ef0",
    g: "#9e6816", G: "#dfa226", y: "#ffe05e",
    s: "#5e3824", S: "#8f5d3e", f: "#c7936e", W: "#fffef0"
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
    "....Gy...",
    "..bBGGc..",
    ".GycBGc..",
    ".bBGffsf.",
    ".GyBfkWf.",
    ".bBGSff..",
    "..dGGGd.."
  ];
  const body = [
    "........GgGG.",
    ".......oGByo.",
    "..dmooloollo.",
    ".dmoolllommo.",
    "dmoollloolood",
    "dmmmmmoolllll"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sw = Math.sin(a) > 0.35 ? -1 : (Math.sin(a) < -0.35 ? 1 : 0);
    const wy = Math.sin(a) > 0.4 ? -1 : 0;
    const blink = t >= 26 && t <= 31;

    // 静かに揺れる長い尾
    dot(5, 16, "m"); dot(4, 15, "o"); dot(3, 14, "l");
    dot(3 + sw, 12, "o"); dot(3 + sw, 11, "G"); dot(3 + sw, 10, "y");
    // 伏せた獅子胴と胸飾り・伸ばした前脚
    paint(body, 4, 12);
    // 前脚の延長
    dot(17, 17, "o"); dot(18, 17, "l"); dot(19, 17, "d");
    dot(16, 18, "l"); dot(17, 18, "o"); dot(18, 18, "d");
    dot(16, 16, "m"); dot(17, 16, "d"); dot(18, 16, "m");
    // 畳んだ鷹の翼（羽先が静かに揺れる）
    dot(5, 13 + wy, "d"); dot(6, 13 + wy, "m"); dot(7, 13 + wy, "o"); dot(8, 13, "l");
    dot(6, 14 + wy, "b"); dot(7, 14, "G"); dot(8, 14, "y"); dot(9, 14, "o");
    dot(7, 15, "d"); dot(8, 15, "m"); dot(9, 15, "o"); dot(10, 15, "l");
    // 青と金の縞頭巾・顔・蛇飾り
    paint(head, 9, 5);
    // 目（ゆっくり瞬き）
    if (blink) {
      dot(14, 9, "k"); dot(15, 9, "k");
    } else {
      dot(14, 9, "k"); dot(15, 9, "W");
    }
    // あごひげ
    dot(14, 11, "B"); dot(14, 12, "G");
    return canvas;
  };
})();
return sphinx_8bit;
},
function(){
const cockatrice_8bit = (() => {
  // コカトリス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1f24", d: "#41544d", m: "#627d70", g: "#8ca894", l: "#bed6c2",
    r: "#8c182a", R: "#d92b3d", q: "#ff7070",
    b: "#9e6c1c", G: "#dfab2b", y: "#ffe066",
    t: "#7e4f28", T: "#b57b42", c: "#e0b072", e: "#ffdf33", W: "#fffef0"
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
    ".Rq.R..",
    ".rRRR..",
    ".mgllg.",
    "mglgeGy",
    ".mggGy.",
    "..mRR.."
  ];
  const body = [
    "..dglgg.",
    ".dgllTc.",
    "dgllTcc.",
    ".dmggTd.",
    "..d..d.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const peck = Math.sin(a * 2) > 0.35 ? 1 : 0;
    const flap = Math.sin(a * 3) > 0.35 ? -1 : (Math.sin(a * 3) < -0.35 ? 1 : 0);
    const tw = Math.sin(a) > 0.35 ? -1 : (Math.sin(a) < -0.35 ? 1 : 0);
    const blink = t >= 34 && t <= 36;

    // 鱗の長い蛇尾（隙間なくしなる）
    dot(8, 14, "d"); dot(7, 14, "m"); dot(7, 15, "d");
    dot(6, 15, "g"); dot(5, 15, "d"); dot(5, 14, "l"); dot(4, 14, "m");
    dot(4, 13, "g"); dot(3, 13, "d"); dot(3, 12, "m"); dot(3, 11, "g");
    dot(3, 10, "m"); dot(4, 10, "d");
    dot(3, 9 + tw, "g"); dot(4, 9 + tw, "d");
    dot(3, 8 + tw, "m"); dot(4, 8 + tw, "l");
    dot(4, 7 + tw, "l"); dot(3, 7 + tw, "g");
    dot(3, 6 + tw, "R"); dot(2, 7 + tw, "r"); dot(4, 6 + tw, "q");
    if (tw === 1) dot(3, 9, "m");
    if (tw === -1) dot(3, 10, "g");

    // 鶏脚
    dot(11, 16, "G"); dot(11, 17, "b"); dot(11, 18, "G"); dot(12, 18, "y"); dot(13, 18, "b");
    dot(9, 16, "y"); dot(9, 17, "G"); dot(9, 18, "G"); dot(10, 18, "y"); dot(8, 18, "b");

    // 奥の竜翼
    dot(13, 11, "d"); dot(14, 11 + flap, "m"); dot(15, 10 + flap, "g"); dot(16, 11 + flap, "d");
    dot(14, 12, "d");

    // 胴体
    paint(body, 7, 11);

    // 首・鶏頭・トサカ（小刻みに前後）
    dot(11, 10, "g"); dot(12, 10, "l");
    if (peck) { dot(12, 10, "g"); dot(13, 10, "l"); }
    paint(head, 11 + peck, 4);
    if (blink) {
      dot(15 + peck, 7, "k");
    } else {
      dot(15 + peck, 7, "e"); dot(15 + peck, 6, "W");
    }

    // 手前の竜翼（肩に接続）
    const wy = flap === 1 ? -1 : (flap === -1 ? 1 : 0);
    dot(9, 12, "l"); dot(8, 12, "g"); dot(8, 11 + wy, "g");
    dot(7, 11 + wy, "m"); dot(7, 10 + wy, "l");
    dot(6, 11 + wy, "m"); dot(6, 12 + wy, "d"); dot(7, 12 + wy, "m");
    return canvas;
  };
})();
return cockatrice_8bit;
},
function(){
const behemoth_8bit = (() => {
  // ベヒーモス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1424", d: "#382e47", m: "#584b6e", p: "#80709c", l: "#b0a0cc",
    a: "#292036", A: "#463959", v: "#6e5c87",
    h: "#8c8696", w: "#c9c4d1", W: "#fffdf5", r: "#ff4444", y: "#ffd84d"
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

  const body = [
    "..hW..hW..hW...",
    ".dmpvmpvmpvlmd.",
    "dmpllvpllvpmpd.",
    "dmppplppllpppd.",
    "dmmmppppmppmd..",
    ".dmmpmmpmmmd..."
  ];
  const head = [
    ".AAvv..",
    "dmpppm.",
    "dplprp.",
    ".dppk..",
    "..dwwW.",
    "...hwW."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a - 0.3) > 0.4 ? -1 : 0;
    const hy = Math.sin(a) > 0.3 ? 1 : (Math.sin(a) < -0.3 ? -1 : 0);
    const tw = Math.sin(a * 2) > 0.3 ? 1 : 0;

    // 短い尻尾
    dot(4, 13, "d"); dot(3, 14 + tw, "m"); dot(2, 15 + tw, "d");
    // 4本の柱脚（奥・手前）
    dot(7, 15, "d"); dot(7, 16, "m"); dot(7, 17, "a"); dot(8, 17, "A");
    dot(13, 15, "d"); dot(13, 16, "m"); dot(13, 17, "a"); dot(14, 17, "A");
    // 背の棘と分厚い鎧肌ボディ
    paint(body, 3, 8 + sy);
    // 手前の柱脚
    dot(5, 15, "p"); dot(6, 15, "l"); dot(5, 16, "m"); dot(6, 16, "p");
    dot(5, 17, "m"); dot(6, 17, "p"); dot(5, 18, "w"); dot(6, 18, "W");
    dot(11, 15, "p"); dot(12, 15, "l"); dot(11, 16, "m"); dot(12, 16, "p");
    dot(11, 17, "m"); dot(12, 17, "p"); dot(11, 18, "w"); dot(12, 18, "W");
    // 下げ気味の頭と太い湾曲牙
    paint(head, 13, 9 + hy);
    dot(19, 12 + hy, "W"); dot(19, 11 + hy, "W"); dot(19, 10 + hy, "w");
    dot(17, 11 + hy, "r"); dot(17, 10 + hy, "y");
    return canvas;
  };
})();
return behemoth_8bit;
},
function(){
const leviathan_8bit = (() => {
  // リヴァイアサン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#12192e", d: "#13346e", m: "#1e5cb0", b: "#3896e0", l: "#7ad0ff",
    f: "#276b78", c: "#42b8c7", C: "#a8f8ff",
    s: "#5e759e", a: "#b0c8ed", W: "#e8f4ff", e: "#ffdd38"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function disk(cx, cy, r, col) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.5) dot(cx + dx, cy + dy, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;

    // 滑らかなS字にうねる太い鱗胴（途切れ・細りゼロ）
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = Math.round(16 - u * 12);
      const y = Math.round(7 + u * 9 + Math.sin(u * Math.PI * 2.0) * 3.8 + Math.sin(a * 2 - u * 4.5) * 0.9);
      pts.push([x, y]);
    }
    // 背びれ（胴体からしっかり生える）
    for (let i = 3; i <= 17; i += 4) {
      const [fx, fy] = pts[i];
      dot(fx, fy - 2, "c");
      dot(fx - 1, fy - 2, "f");
      dot(fx - 1, fy - 3, i < 11 ? "C" : "c");
    }
    // 尾びれ
    const [tx, ty] = pts[20];
    dot(tx - 1, ty, "c"); dot(tx - 2, ty, "C");
    dot(tx - 1, ty - 1, "c"); dot(tx - 2, ty - 2, "f");
    dot(tx - 1, ty + 1, "f"); dot(tx - 2, ty + 1, "c");

    // 鱗胴（濃い青の外縁→明るい水色→淡青の腹）
    for (let i = pts.length - 1; i >= 1; i--) {
      const [x, y] = pts[i];
      const thick = i < 14;
      disk(x, y, thick ? 1 : 0, "d");
      if (!thick) { dot(x, y + 1, "d"); dot(x - 1, y, "d"); }
    }
    for (let i = pts.length - 1; i >= 1; i--) {
      const [x, y] = pts[i];
      const thick = i < 13;
      dot(x, y, i < 8 ? "l" : "b");
      dot(x, y - 1, "b");
      dot(x - 1, y, "b");
      if (thick) dot(x, y + 1, "a");
      else dot(x, y + 1, "m");
    }

    // 頭と反り返る角・長いひげ
    const [hx, hy] = pts[0];
    // 角
    dot(hx - 1, hy - 2, "a"); dot(hx - 2, hy - 2, "s"); dot(hx - 2, hy - 3, "W");
    dot(hx, hy - 2, "s"); dot(hx + 1, hy - 2, "a");
    // 頬びれ
    dot(hx - 2, hy - 1, "c"); dot(hx - 2, hy, "C"); dot(hx - 1, hy + 1, "f");
    // 顔と顎
    dot(hx - 1, hy - 1, "b"); dot(hx, hy - 1, "l"); dot(hx + 1, hy - 1, "b"); dot(hx + 2, hy - 1, "d");
    dot(hx - 1, hy, "m"); dot(hx, hy, "b"); dot(hx + 1, hy, "e"); dot(hx + 2, hy, "b"); dot(hx + 3, hy, "d");
    dot(hx, hy + 1, "a"); dot(hx + 1, hy + 1, "W"); dot(hx + 2, hy + 1, "a"); dot(hx + 3, hy + 1, "s");
    // 波打つひげ
    const ww = Math.sin(a * 2 + 1) > 0.35 ? 1 : (Math.sin(a * 2 + 1) < -0.35 ? -1 : 0);
    dot(hx + 3, hy + 2, "C");
    dot(hx + 3 + (ww > 0 ? 1 : 0), hy + 3, "W");
    dot(hx + 2 + ww, hy + 3, "C");
    return canvas;
  };
})();
return leviathan_8bit;
},
function(){
const fenrir_8bit = (() => {
  // フェンリル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1a29", d: "#3f4861", m: "#667394", l: "#9aa8c7", W: "#dce5f5",
    r: "#2f364d", R: "#525c78", s: "#7c88a8",
    i: "#373d52", I: "#646d87", c: "#9ea8c4",
    b: "#1ea8ff", B: "#8ae8ff", n: "#ffffff"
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

  const body = [
    "..md.m..dW...",
    ".dmllmmRllW..",
    "dmllWWlRWWmd.",
    "dmllmmllWmd..",
    ".dmm.d..lm..."
  ];
  const head = [
    "dl..d...",
    "mlm.mW..",
    "dmllWW..",
    "dmlWbnWk",
    ".dmmWlW.",
    "..ddmdd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const cy = Math.sin(a) > 0.4 ? -1 : 0;
    const tw = Math.sin(a) > 0.35 ? -1 : (Math.sin(a) < -0.35 ? 1 : 0);
    const ch = Math.sin(a - 0.6) > 0.35 ? 1 : (Math.sin(a - 0.6) < -0.35 ? -1 : 0);
    const blink = t >= 34 && t <= 36;

    // 逆立つ銀灰の太い尾（濃い青灰の陰色つき・隙間ゼロ）
    dot(6, 12, "d"); dot(5, 12, "m"); dot(4, 12, "d");
    dot(5, 11, "l"); dot(4, 11, "m"); dot(3, 11, "d");
    dot(4, 10, "W"); dot(3, 10, "m");
    dot(3 + (tw < 0 ? 0 : 0), 9, "l"); dot(2, 9 + (tw < 0 ? 0 : 1), "d");
    dot(3, 8 + tw, "W"); dot(2, 8 + tw, "m");
    dot(2, 7 + tw, "l"); dot(3, 7 + tw, "d");

    // 胴体と逆立つ体毛（明るい背景に負けないまとまりある陰影）
    paint(body, 5, 11 + cy);
    // 首の太いつなぎ
    dot(12, 10 + cy, "d"); dot(13, 10 + cy, "m"); dot(14, 10 + cy, "l"); dot(15, 10 + cy, "d");
    // 4本脚
    dot(8, 16, "d"); dot(8, 17, "d"); dot(8, 18, "r"); dot(9, 18, "d");
    dot(6, 16, "m"); dot(6, 17, "l"); dot(6, 18, "r"); dot(7, 18, "d");
    dot(15, 16, "d"); dot(16, 17, "d"); dot(16, 18, "r"); dot(17, 18, "d");
    dot(13, 16, "l"); dot(13, 17, "m"); dot(13, 18, "r"); dot(14, 18, "d");

    // 首元の千切れた鉄鎖（揺れる）
    dot(13, 11 + cy, "i"); dot(14, 11 + cy, "c"); dot(15, 11 + cy, "I");
    dot(15, 12 + cy, "c"); dot(15, 13 + cy, "i");
    dot(15 + ch, 14 + cy, "c"); dot(15 + ch, 15 + cy, "I");

    // 狼の頭と氷色の瞳（濃い外縁でくっきり）
    paint(head, 12, 5 + cy);
    if (blink) {
      dot(16, 8 + cy, "k"); dot(17, 8 + cy, "k");
    } else {
      dot(16, 8 + cy, "b"); dot(17, 8 + cy, "n");
    }
    return canvas;
  };
})();
return fenrir_8bit;
},
function(){
const fireslime_8bit = (() => {
  // 炎スライム　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#38111c", d: "#7a1820", m: "#c42d26", o: "#f25c2a", l: "#ff9e38",
    y: "#ffdd4d", Y: "#fff8ad", W: "#ffffff"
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
    "......oo.l....",
    "....oollloo...",
    "...oolyYllom..",
    "..mWyllyooom..",
    ".mWolllyoooom.",
    ".moollYooookom",
    "dmooooYooookom",
    "dmoooooooookom",
    "dmoooooooooemd",
    ".dmooooooommd.",
    "..dddmmmmddd.."
  ];
  const hopS = [
    ".....o.yl....",
    "....oolllo...",
    "...oolyYllom.",
    "..mWyllyooom.",
    ".mWolllyoooom",
    ".moollYoookom",
    "dmooooYoookom",
    "dmooooooooked",
    "dmooooooooomd",
    ".dmoooooommd.",
    "..dddmmmddd.."
  ];
  const squashS = [
    "......o.lo......",
    "....oolllloo....",
    "...moolyYllom...",
    "..mWyllyoooom...",
    ".mWoollYooookom.",
    "dmoooooYooookom.",
    "dmooooooooooeomd",
    ".dmmmoooooommmd.",
    "..ddddmmmmdddd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 36) + 36) % 36;
    const a = t * Math.PI * 2 / 36;
    const b = Math.sin(a);
    const fl = Math.sin(a * 2) > 0.25 ? 1 : (Math.sin(a * 2) < -0.25 ? -1 : 0);

    // ぷるんと跳ねる体（炎の先も本体へしっかり接続）
    if (b > 0.35) {
      paint(hopS, 3, 5);
      dot(9 + fl, 5, "l"); dot(9 + fl, 4, "y"); dot(10 + fl, 3, "o");
      if (fl === -1) dot(9, 5, "o");
      dot(11, 10, "k"); dot(11, 11, "y"); dot(13, 10, "k"); dot(13, 11, "y");
      dot(7, 13 - (t % 2), "y"); dot(8, 12 - (t % 2), "Y");
    } else if (b < -0.35) {
      paint(squashS, 2, 8);
      dot(9 + fl, 8, "l"); dot(9 + fl, 7, "y"); dot(10 + fl, 6, "o");
      dot(11, 12, "k"); dot(11, 13, "y"); dot(13, 12, "k"); dot(13, 13, "y");
      dot(6, 14 - (t % 2), "y"); dot(8, 13 - (t % 2), "Y");
    } else {
      paint(base, 3, 6);
      dot(9 + fl, 6, "l"); dot(9 + fl, 5, "y"); dot(10 + fl, 4, "o");
      dot(9 + fl, 4, "o");
      dot(11, 11, "k"); dot(11, 12, "y"); dot(13, 11, "k"); dot(13, 12, "y");
      dot(7, 13 - (t % 2), "y"); dot(8, 12 - (t % 2), "Y");
    }
    // 頭頂の炎と繋がったまま揺らぐ先のひとひら
    return canvas;
  };
})();
return fireslime_8bit;
},
function(){
const iceslime_8bit = (() => {
  // 氷スライム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#142442", d: "#15498c", m: "#2378c4", c: "#5cbef2", l: "#aee6ff",
    p: "#e0f8ff", W: "#ffffff", e: "#0c1f54", E: "#1c3d8c"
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
    "......mcl.....",
    "....mclWcm....",
    "...mcllWclm...",
    "..mWclWpclmm..",
    ".mcWlpWccclmm.",
    ".mclllccceEcem",
    "dmccWWlcceEced",
    "dmccccccccclmd",
    "dmcccmmcccmmd.",
    ".dmmmmmmmmmd..",
    "..dddddddd...."
  ];
  const squat = [
    ".......mcl......",
    ".....mcllWcm....",
    "....mcllWclmm...",
    "...mWclWpcllmm..",
    "..mcWlpWccceEcm.",
    ".dmccWWlcceEced.",
    ".dmccccccccclmd.",
    ".dmmmccmmccmmmd.",
    "..dddddddddddd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sq = Math.sin(a * 2);
    const c1 = Math.sin(a) > 0.35 ? -1 : 0;

    if (sq < -0.35) {
      paint(squat, 2, 8);
      dot(12, 12, "W"); dot(14, 12, "W");
      dot(6, 12 + c1, "W"); dot(8, 11 - c1, "p");
    } else {
      const dy = sq > 0.4 ? -1 : 0;
      paint(base, 3, 6 + dy);
      dot(12, 11 + dy, "W"); dot(14, 11 + dy, "W");
      // 内側の氷結晶（浮かんで煌めく）
      dot(7, 10 + dy + c1, "W"); dot(8, 9 + dy - c1, "p");
      dot(8, 12 + dy - c1, "W");
    }
    // きらめき十字
    if (t % 16 < 5) {
      dot(6, 9, "W"); dot(5, 9, "p"); dot(7, 9, "p"); dot(6, 8, "p"); dot(6, 10, "p");
    }
    return canvas;
  };
})();
return iceslime_8bit;
},
function(){
const poisonslime_8bit = (() => {
  // 毒スライム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1f1229", d: "#3e1c5c", m: "#6c2e9c", p: "#9d4ee0", l: "#cf8cff",
    G: "#236b2c", g: "#45ad36", n: "#89e848", N: "#d8ff78",
    e: "#ffdf33", W: "#fffef5"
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

  const body = [
    "....mmpppmm...",
    "..mmNgnnpppm..",
    ".mpggppplpppm.",
    ".mppgnnpppppm.",
    "dmppggppppppmd",
    "dmppppppppppmd",
    "dmmppgggpppmmd",
    ".dmmmggppmmmd.",
    "..ddddmmmddd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const wob = Math.sin(a * 2) > 0.35 ? 1 : (Math.sin(a * 2) < -0.35 ? -1 : 0);
    const b1 = (t % 24) / 24;
    const b2 = ((t + 12) % 24) / 24;

    // 左右にたゆむ紫と毒緑の粘液ボディ（幅14〜16px）
    paint(body, 3 + wob, 8);
    // 右向きに横に並んだ黄色い目（くっきり）
    dot(11 + wob, 11, "k"); dot(11 + wob, 12, "k");
    dot(10 + wob, 12, "e"); dot(11 + wob, 12, "e"); dot(10 + wob, 11, "W");
    dot(14 + wob, 11, "k"); dot(14 + wob, 12, "k");
    dot(13 + wob, 12, "e"); dot(14 + wob, 12, "e"); dot(13 + wob, 11, "W");

    // 背の毒泡が膨らんで弾ける
    const drawBubble = (bx, by, p) => {
      if (p < 0.4) {
        dot(bx, by, "n"); dot(bx + 1, by, "g");
      } else if (p < 0.8) {
        dot(bx, by - 1, "n"); dot(bx + 1, by - 1, "g");
        dot(bx, by, "W"); dot(bx + 1, by, "G");
      } else {
        dot(bx - 1, by - 2, "N"); dot(bx + 2, by - 2, "N");
        dot(bx, by - 3, "n"); dot(bx + 1, by, "n");
      }
    };
    drawBubble(6 + wob, 7, b1);
    drawBubble(11 + wob, 7, b2);
    return canvas;
  };
})();
return poisonslime_8bit;
},
function(){
const silverslime_8bit = (() => {
  // 銀スライム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1d1f2e", d: "#414863", m: "#707999", s: "#adb8d4", l: "#e2e9f7",
    W: "#ffffff", c: "#d4f0ff"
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
    "......mWm.....",
    "....mslWsm....",
    "...sllWllsm...",
    "..mWclllsssm..",
    ".msllssssssmd.",
    ".msssssssssmd.",
    "dmssmmmssmmmd.",
    "dmmmmddmmmmmd.",
    ".ddddddddddd.."
  ];
  const squat = [
    ".......mWm......",
    ".....msllWsm....",
    "....sllWllssm...",
    "..mWclllsssssm..",
    ".mslssssssssmmd.",
    "dmssmmmmssmmmmd.",
    "dmmmmddmmmmmmd..",
    ".dddddddddddd..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);
    const t = ((frame % 48) + 48) % 48;
    const p = (t % 24) / 24;
    const hop = p < 0.45 ? Math.round(Math.sin(p / 0.45 * Math.PI) * 2.0) : 0;
    const sq = p >= 0.45 && p < 0.65;

    if (sq) {
      paint(squat, 2, 9);
    } else {
      paint(base, 3, 8 - hop);
    }
    // 白い強い金属反射が背中を渡る
    const sw = Math.floor((t / 48) * 12);
    const rx = 4 + sw;
    const ry = sq ? 10 : 9 - hop;
    for (let i = 0; i < 4; i++) {
      const px = rx - i;
      const py = ry + i;
      if (px >= 4 && px <= 13 && py >= ry && py <= ry + 4) {
        dot(px, py, i < 2 ? "W" : "c");
      }
    }
    // つぶらな黒目を最前面に配置（右向き）
    const ey = sq ? 12 : 12 - hop;
    dot(11, ey, "k"); dot(11, ey + 1, "k");
    dot(14, ey, "k"); dot(14, ey + 1, "k");
    return canvas;
  };
})();
return silverslime_8bit;
}
]);
