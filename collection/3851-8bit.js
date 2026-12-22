window.pixelBatch("3851-8bit",[
function(){
const pothos_vine_8bit = (() => {
  // ポトス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#8a96ae", m: "#bac6da", w: "#e8eef6", W: "#ffffff",
    o: "#52342a",
    d: "#165230", g: "#26843e", l: "#44b24c", b: "#7ad658",
    y: "#d6e458", Y: "#f8f68e"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) px(ox + i, oy + j, r[i]);
    }
  }

  const pot = [
    ".oo.oo.",
    "WWwwmms",
    "WWwmmss",
    "wwmmmss",
    ".wmmss.",
    ".mmsss."
  ];
  const leafL = [
    ".lb.",
    "lYbg",
    "bgyd",
    ".dd."
  ];
  const leafR = [
    ".bl.",
    "gbYl",
    "dygb",
    ".dd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 0.9;
    const swR = Math.sin(ph - 0.7) * 0.9;
    const hi = Math.floor((t / N) * 8);

    // 鉢の上の茂みと白い鉢
    paint([".lbg.", "gYblg", ".dgd."], 6, 1);
    paint([".gbl.", "glYbg", ".dgd."], 11, 1);
    paint(pot, 7, 4);
    px(10, 3, "l"); px(11, 3, "g");

    // 左のつるとぷっくりしたハート葉
    const lLeaves = [
      [3, 5, leafL, 0],
      [2, 9, leafL, 1],
      [3, 13, leafL, 2],
      [6, 16, leafL, 3]
    ];
    for (let y = 6; y <= 17; y++) {
      const f = (y - 6) / 11;
      const x = (y < 11 ? 6 - (y - 6) * 0.4 : 4 + (y - 11) * 0.6) + swL * f;
      px(x, y, "d"); px(x + 1, y, "g");
    }
    for (const [lx, ly, sp, idx] of lLeaves) {
      const dx = Math.round(swL * ((ly - 4) / 14));
      paint(sp, lx + dx, ly);
      if (hi === idx) px(lx + dx + 1, ly + 1, "W");
    }

    // 右のつるとぷっくりしたハート葉
    const rLeaves = [
      [15, 5, leafR, 4],
      [16, 9, leafR, 5],
      [15, 13, leafR, 6],
      [12, 16, leafR, 7]
    ];
    for (let y = 6; y <= 17; y++) {
      const f = (y - 6) / 11;
      const x = (y < 11 ? 14 + (y - 6) * 0.4 : 16 - (y - 11) * 0.6) + swR * f;
      px(x, y, "g"); px(x + 1, y, "d");
    }
    for (const [rx, ry, sp, idx] of rLeaves) {
      const dx = Math.round(swR * ((ry - 4) / 14));
      paint(sp, rx + dx, ry);
      if (hi === idx) px(rx + dx + 1, ry + 1, "W");
    }

    // 中央の短い垂れ葉
    px(10, 9, "d"); px(11, 10, "d");
    paint([".lb.", "lYbg", ".dg."], 9, 10);
    if (hi === 0 || hi === 4) px(10, 11, "W");
    return canvas;
  };
})();
return pothos_vine_8bit;
},
function(){
const fiddle_leaf_fig_8bit = (() => {
  // ウンベラータ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    t: "#68442e", T: "#986a46", h: "#c29468",
    d: "#205c34", g: "#3c9448", l: "#6cc45e", b: "#a4e476",
    s: "#defab2", W: "#f8ffe4"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paintLeaf(rows, ox, oy, wave) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        const p = (ox + i + oy + j) / 36;
        if ((ch === "l" || ch === "b") && Math.abs(p - wave) < 0.06) ch = "s";
        if (ch === "g" && Math.abs(p - wave) < 0.035) ch = "W";
        px(ox + i, oy + j, ch);
      }
    }
  }

  const bigL = [
    ".bblb.",
    "bblllg",
    "bllglg",
    ".lgggd",
    "..gd.."
  ];
  const bigR = [
    ".blbb.",
    "glllbb",
    "glgllb",
    "dgggl.",
    "..dg.."
  ];
  const topLeaf = [
    ".bb.bb.",
    "bllblgb",
    "llgllgd",
    ".lgggd.",
    "..ddd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dy1 = Math.round(Math.sin(ph) * 0.65);
    const dy2 = Math.round(Math.sin(ph - 1.1) * 0.65);
    const dy3 = Math.round(Math.sin(ph + 1.1) * 0.65);
    const wave = (t / N) * 1.4 - 0.15;

    // 奥の葉
    paintLeaf(bigL, 3, 4 + dy2, wave - 0.1);
    paintLeaf(bigR, 12, 4 + dy3, wave + 0.05);

    // すらりと曲がった明るい茶色の幹（鉢なし）
    const trunk = [
      [10, 19], [10, 18], [11, 17], [11, 16], [11, 15],
      [10, 14], [10, 13], [10, 12], [11, 11], [11, 10]
    ];
    for (const [x, y] of trunk) {
      px(x, y, "h"); px(x + 1, y, "T");
      if (y >= 15) px(x + 2, y, "t");
    }
    // 分かれた小枝
    px(9, 12, "T"); px(8, 11, "t"); px(7, 10, "t");
    px(12, 11, "T"); px(13, 10, "t"); px(14, 9, "t");
    // 根元
    px(9, 19, "T"); px(12, 19, "t"); px(13, 19, "t");

    // 大きな薄緑のハート形葉
    paintLeaf(topLeaf, 7, 2 + dy1, wave);
    paintLeaf(bigL, 2, 7 + dy2, wave - 0.05);
    paintLeaf(bigR, 13, 7 + dy3, wave + 0.08);
    // 手前の中央小葉
    paintLeaf([
      ".bll.",
      "bllgd",
      ".gd.."
    ], 8, 9 + dy1, wave + 0.02);
    return canvas;
  };
})();
return fiddle_leaf_fig_8bit;
},
function(){
const pachira_tree_8bit = (() => {
  // パキラ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#623a26", b: "#92603c", c: "#c28a58", d: "#e2b682",
    D: "#16522a", G: "#2a863a", L: "#4cb64c", B: "#86da62", W: "#cef894"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy, lit) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        let ch = rows[j][i];
        if (ch === ".") continue;
        if (lit && ch === "B" && j < 2) ch = "W";
        px(ox + i, oy + j, ch);
      }
    }
  }

  const fanL = [
    ".B..B..",
    "BLBBLG.",
    "LLLLGGD",
    ".GGGGG.",
    "..DDG.."
  ];
  const fanR = [
    "..B..B.",
    ".GLBBLB",
    "DGGLLLL",
    ".GGGGG.",
    "..GDD.."
  ];
  const fanT = [
    "..B.B.B..",
    ".BLBLBLG.",
    "BLLGGLLGD",
    ".DGGGGG..",
    "...DDD..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.round(Math.sin(ph) * 0.75);
    const swR = Math.round(Math.sin(ph - 0.8) * 0.75);
    const swT = Math.round(Math.sin(ph + 0.6) * 0.75);
    const shine = Math.floor((t / N) * 3);

    // 三つ編みに絡み合った幹（鉢なし）
    for (let y = 9; y <= 19; y++) {
      const w = y >= 17 ? 2 : 1;
      for (let dx = -w; dx <= w; dx++) {
        let col = "b";
        if (dx === -w) col = "c";
        if (dx === w) col = "a";
        if ((dx + y) % 3 === 0) col = "a";
        if ((dx - y + 6) % 4 === 0 && dx <= 0) col = "d";
        px(10 + dx, y, col);
      }
    }
    // 枝の連結
    px(8, 9, "G"); px(9, 9, "L"); px(10, 9, "G"); px(11, 9, "G"); px(12, 9, "D");
    px(7, 8, "G"); px(13, 8, "D");

    // まとまりのある三つの五枚葉房
    paint(fanL, 3 + swL, 5, shine === 0);
    paint(fanR, 12 + swR, 5, shine === 2);
    paint(fanT, 6 + swT, 2, shine === 1);
    return canvas;
  };
})();
return pachira_tree_8bit;
},
function(){
const staghorn_fern_8bit = (() => {
  // ビカクシダ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#442618", b: "#6c4026", c: "#925e3a", d: "#b07c50",
    o: "#525c30", O: "#82884e", y: "#acb26c",
    s: "#36664e", m: "#5c967a", l: "#92c6a8", h: "#ceeeda", W: "#f4fff8"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) px(ox + i, oy + j, rows[j][i]);
    }
  }

  const plank = [
    ".ddddccccb.",
    "dcccbbbbbaa",
    "ccbbbbbbbaa",
    "ccbbbbbbbaa",
    "cbbbbbbaaaa",
    "cbbaaaaaaaa",
    "cbbaaaaaaaa",
    ".aaaaaaaaa."
  ];
  const shield = [
    ".yyOOoo.",
    "yOOOOooo",
    "yOOOoooo",
    ".OOoooo.",
    "..oooo.."
  ];

  // つながった鹿の角状の帯状葉
  function seg(x0, y0, x1, y1, sw0, sw1, sheenY) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 0; i <= steps; i++) {
      const f = i / Math.max(1, steps);
      const x = x0 + (x1 - x0) * f + sw0 + (sw1 - sw0) * f;
      const y = y0 + (y1 - y0) * f;
      let col = f < 0.4 ? "m" : "l";
      if (Math.abs(y - sheenY) < 1.2) col = "W";
      else if (f > 0.75) col = "h";
      px(x, y, col);
      px(x + 1, y, "s");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swL = Math.sin(ph) * 0.9;
    const swR = Math.sin(ph - 0.9) * 0.9;
    const swC = Math.sin(ph + 0.5) * 0.7;
    const sheenY = 8 + (t / N) * 12;

    // 濃い茶色の木板と丸い貯水葉
    paint(plank, 5, 3);
    paint(shield, 7, 6);

    // 二股に分かれて垂れ広がる銀緑の胞子葉（切れ目のない帯状）
    seg(8, 9, 4, 13, 0, swL * 0.6, sheenY);
    seg(4, 13, 3, 17, swL * 0.6, swL, sheenY);
    seg(4, 13, 6, 17, swL * 0.6, swL, sheenY);

    seg(10, 10, 10, 14, 0, swC * 0.5, sheenY);
    seg(10, 14, 8, 18, swC * 0.5, swC, sheenY);
    seg(10, 14, 12, 18, swC * 0.5, swC, sheenY);

    seg(13, 9, 16, 13, 0, swR * 0.6, sheenY);
    seg(16, 13, 18, 17, swR * 0.6, swR, sheenY);
    seg(16, 13, 15, 17, swR * 0.6, swR, sheenY);
    return canvas;
  };
})();
return staghorn_fern_8bit;
},
function(){
const lithops_plant_8bit = (() => {
  // リトープス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#3e4c42", b: "#4c5e50", c: "#768e76", d: "#a4bc9a", e: "#cedebe",
    A: "#4a2220", B: "#62302a", C: "#9a4e3e", D: "#c8765a", E: "#e8a27e",
    o: "#cc8414", y: "#f4c426", Y: "#ffee6c", W: "#fffec8"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) px(ox + i, oy + j, rows[j][i]);
    }
  }

  const sage = [
    "..eddda..",
    ".eddddca.",
    "edddaddcb",
    "edcdaadcb",
    "dccccaacb",
    "dccccccbb",
    ".ccccccb.",
    ".bccccbb.",
    "..bbbbb.."
  ];
  const terra = [
    "..EDDAA..",
    ".EDDDCCA.",
    "EDDDACCDB",
    "EDCAADCCB",
    "DCCCAACCB",
    "DCCCCCCBB",
    ".CCCCCCB.",
    ".BCCCCBB.",
    "..BBBBB.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const open = 0.5 - 0.5 * Math.cos(ph);

    // 奥・右の赤茶のリトープス
    paint(terra, 11, 8);
    // 手前・左の灰緑のリトープス
    paint(sage, 3, 10);

    // 中央の割れ目から咲いて少し閉じる黄色の小さな菊状の花
    px(7, 9, "o"); px(7, 8, "o"); px(7, 7, "o");
    const cx = 7, cy = 5;
    if (open > 0.68) {
      paint([
        "..Y.Y..",
        ".YWWWY.",
        "YWYoYWY",
        ".YWWWY.",
        "..Y.Y.."
      ], cx - 3, cy - 2);
      px(cx, cy, "o");
    } else if (open > 0.32) {
      paint([
        ".Y.Y.",
        "YWWWY",
        ".YoY.",
        ".yyy."
      ], cx - 2, cy - 1);
    } else {
      paint([
        ".Y.",
        "YWY",
        "yyy"
      ], cx - 1, cy);
    }
    return canvas;
  };
})();
return lithops_plant_8bit;
},
function(){
const string_of_pearls_8bit = (() => {
  // グリーンネックレス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#144c2a", d: "#24803a", g: "#44b84e", l: "#82e066", h: "#e0fcbc", W: "#fffff4"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  // 丸いツヤのある3×3の珠
  function pearl(cx, cy, gloss) {
    cx = Math.round(cx); cy = Math.round(cy);
    px(cx - 1, cy - 1, gloss ? "W" : "l");
    px(cx, cy - 1, gloss ? "h" : "l");
    px(cx + 1, cy - 1, "g");
    px(cx - 1, cy, "g");
    px(cx, cy, "g");
    px(cx + 1, cy, "d");
    px(cx - 1, cy + 1, "d");
    px(cx, cy + 1, "d");
    px(cx + 1, cy + 1, "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const gIdx = Math.floor((t / N) * 8);

    // 垂れ下がる細い茎（鎖のつなぎ）
    const strands = [
      { bx: 5, off: -0.5, ys: [6, 10, 14], gOff: 0, curve: -1 },
      { bx: 16, off: 0.5, ys: [6, 10, 14], gOff: 2, curve: 1 },
      { bx: 10.5, off: 0, ys: [6, 10, 14, 18], gOff: 1, curve: 0.3 }
    ];
    for (const st of strands) {
      let prev = null;
      for (let i = 0; i < st.ys.length; i++) {
        const y = st.ys[i];
        const f = i / Math.max(1, st.ys.length - 1);
        const cx = st.bx + st.curve * Math.sin(f * Math.PI) + Math.sin(ph + st.off) * f * 1.1;
        if (prev) px((prev[0] + cx) / 2, (prev[1] + y) / 2, "s");
        prev = [cx, y];
      }
      for (let i = 0; i < st.ys.length; i++) {
        const y = st.ys[i];
        const f = i / Math.max(1, st.ys.length - 1);
        const cx = st.bx + st.curve * Math.sin(f * Math.PI) + Math.sin(ph + st.off) * f * 1.1;
        pearl(cx, y, ((i + st.gOff) % 6) === (gIdx % 6));
      }
    }

    // 上端の丸い珠のかたまり（鉢なし）
    px(7, 3, "s"); px(14, 3, "s");
    pearl(8, 3, gIdx === 0);
    pearl(13, 3, gIdx === 4);
    pearl(10.5, 3, gIdx === 2);
    return canvas;
  };
})();
return string_of_pearls_8bit;
},
function(){
const air_plant_8bit = (() => {
  // エアプランツ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#765844", B: "#a07c60",
    d: "#36604c", g: "#528c68", m: "#82b290", s: "#bad6ca", w: "#e8f6f4", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function leaf(bx, by, tx, ty, cx, cy, sheen) {
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const u = 1 - f;
      const x = u * u * bx + 2 * u * f * cx + f * f * tx;
      const y = u * u * by + 2 * u * f * cy + f * f * ty;
      let col = f < 0.28 ? "d" : f < 0.55 ? "g" : f < 0.78 ? "m" : f < 0.92 ? "s" : "w";
      if (Math.abs(f - sheen) < 0.14) col = f > 0.65 ? "W" : "s";
      px(x, y, col);
      if (f < 0.5) px(x, y + 1, "d");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const br = Math.sin(ph) * 1.1;
    const sh = (t / N) * 1.3 - 0.15;

    // 放射状にカールして広がる銀緑の葉
    leaf(10, 15, 2, 11 - br * 0.6, 5, 13, sh - 0.1);
    leaf(11, 15, 19, 11 - br * 0.6, 16, 13, sh - 0.1);
    leaf(10, 14, 3, 6 - br, 6, 10, sh);
    leaf(11, 14, 18, 6 - br, 15, 10, sh);
    leaf(10, 13, 6, 3, 8, 8, sh + 0.08);
    leaf(11, 13, 15, 3, 13, 8, sh + 0.08);
    leaf(10, 14, 11 + br * 0.6, 2, 9, 8, sh + 0.12);
    // 手前へカールする外葉
    leaf(9, 16, 3, 16 + br * 0.5, 6, 15, sh - 0.12);
    leaf(12, 16, 18, 16 + br * 0.5, 15, 15, sh - 0.12);

    // 土のない小さな根元の塊
    px(9, 16, "B"); px(10, 16, "B"); px(11, 16, "b"); px(12, 16, "b");
    px(9, 17, "b"); px(10, 17, "B"); px(11, 17, "b");
    return canvas;
  };
})();
return air_plant_8bit;
},
function(){
const baobab_tree_8bit = (() => {
  // バオバブの木　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#5e2e24", b: "#904a32", c: "#ba7048", d: "#d8986a",
    D: "#1c582a", G: "#368e3a", L: "#66c04c", B: "#a4e468",
    w: "#e8eeec", W: "#fffef2", y: "#ffd454"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) px(ox + i, oy + j, rows[j][i]);
    }
  }

  const trunk = [
    "b..b..b..a",
    ".bcbbbbaa.",
    "..dcbbba..",
    "..dcbbba..",
    "..dcbbba..",
    "..dcbbba..",
    "..dcbbba..",
    "..dcbbba..",
    ".ddcbbbba.",
    ".ddcbbbbaa",
    "ddcbbbbbba"
  ];
  const crown = [
    "...BBLL..BBLGG...",
    ".BBLLLLBLLLGGGG..",
    "BBLGGGLLLGGGGDDD.",
    ".DDGGGGDDGGGDDD.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw1 = Math.round(Math.sin(ph) * 0.75);
    const sw2 = Math.round(Math.sin(ph + 1.2) * 0.75);

    // 明るい緑の葉冠（枝と自然につながる）
    paint(crown, 2 + sw1, 2);
    px(4 + sw1, 6, "G"); px(5 + sw1, 6, "D");
    px(15 + sw1, 6, "G"); px(16 + sw1, 6, "D");

    // どっしりと太い赤茶の幹と逆さ根のような枝
    paint(trunk, 6, 8);
    px(5, 8, "c"); px(4, 7, "b"); px(4, 6, "b");
    px(8, 7, "b"); px(10, 6, "c"); px(13, 7, "b");
    px(15, 8, "a"); px(16, 7, "a"); px(16, 6, "a");

    // 枝先の小さな白い花
    const fy = 6 + (Math.sin(ph * 2) > 0.35 ? 1 : 0);
    px(17 + sw2, fy, "W");
    px(16 + sw2, fy, "w");
    px(17 + sw2, fy + 1, "y");
    return canvas;
  };
})();
return baobab_tree_8bit;
},
function(){
const agave_plant_8bit = (() => {
  // アガベ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#18484e", m: "#267678", l: "#44a69e", b: "#7ad2c4",
    g: "#e2f6f2", W: "#fffffa", t: "#4c2a26"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy, sheenX) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        if ((ch === "l" || ch === "b") && Math.abs((ox + i) - sheenX) < 1.2) ch = "g";
        px(ox + i, oy + j, ch);
      }
    }
  }

  const base = [
    "t..............t",
    ".bW..b.b..b..Wb.",
    ".blb.blb.blb.lb.",
    "W.blmblmblmblm.W",
    ".bllmblmlmlmllb.",
    "..bllmmmmmmllb..",
    "W..bmmmssmmmb..W",
    "..bmmssssssmmb..",
    "...mssssssssm...",
    "....ssssssss...."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rise = Math.round((0.5 - 0.5 * Math.cos(ph)) * 1.1);
    const sheenX = 2 + (t / N) * 18;

    // 中心の若い剣状の葉（わずかに立ち上がる）
    px(10, 4 - rise, "t");
    px(10, 5 - rise, "b"); px(11, 5 - rise, "l");
    px(9, 6 - rise, "b"); px(10, 6 - rise, "l"); px(11, 6 - rise, "m");
    px(10, 7, "l"); px(11, 7, "m");
    // 脇の立ち上がり葉
    px(6, 6 - Math.round(rise * 0.5), "t");
    px(7, 7, "b"); px(7, 8, "l"); px(8, 8, "m");
    px(14, 6 - Math.round(rise * 0.5), "t");
    px(14, 7, "b"); px(13, 8, "l"); px(14, 8, "m");

    // 放射状に広がる肉厚な青緑色の剣状葉と縁の白いトゲ
    paint(base, 3, 9, sheenX);
    // 左下の外葉先
    px(2, 14, "t"); px(3, 14, "b"); px(4, 15, "m");
    // 右下の外葉先
    px(19, 14, "t"); px(18, 14, "b"); px(17, 15, "m");
    // 下側の濃い葉底
    for (let x = 6; x <= 15; x++) px(x, 18, x < 11 ? "m" : "s");
    return canvas;
  };
})();
return agave_plant_8bit;
},
function(){
const rafflesia_flower_8bit = (() => {
  // ラフレシア　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#340a12", c: "#58141e", d: "#8a222a", m: "#ba3a34", l: "#dc5a44", r: "#ee9074",
    w: "#e8d8c0", W: "#fff8e4", p: "#ffe8a6"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) px(ox + i, oy + j, rows[j][i]);
    }
  }

  const base = [
    "......lWlmm.......",
    "....llmmWmmdd.....",
    "..lWlllmrrmlldW...",
    ".llmmmlrkkrlmmmdd.",
    ".mWmmllrkkrlmmWdd.",
    ".dmmllmrkkrmlmmdd.",
    ".ddmmdlrkkrmmdddd.",
    "..ddmddrrrrmddcc..",
    "..mWmmddccddmmWdd.",
    ".lmllmmddddmmllmd.",
    ".dmWllmdccdmllWdd.",
    "..dddddc..cddddc..",
    "...cccc....cccc..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) > 0.35 ? 1 : 0;

    // 5枚の分厚い花弁と白い斑点、中央の深い赤い穴
    paint(base, 2, 5);
    // 呼吸するようにわずかに開閉する外周
    if (breath) {
      px(8, 4, "l"); px(9, 4, "W"); px(10, 4, "m");
      px(2, 9, "l"); px(19, 9, "m");
      px(5, 17, "d"); px(15, 17, "d");
    } else {
      px(8, 6, "r"); px(11, 6, "r");
      px(9, 8, "k"); px(10, 8, "k");
    }

    // 淡い胞子粒がふわりと昇る
    const sy1 = 10 - Math.floor(((t % 24) / 24) * 7);
    const sy2 = 9 - Math.floor((((t + 12) % 24) / 24) * 7);
    px(10 + Math.round(Math.sin(ph) * 1.1), sy1, "p");
    px(12 + Math.round(Math.cos(ph) * 1.1), sy2, "W");
    return canvas;
  };
})();
return rafflesia_flower_8bit;
}
]);
