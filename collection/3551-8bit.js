window.pixelBatch("3551-8bit",[
function(){
const mangrove_tidal_flat_8bit = (() => {
  // マングローブの干潟 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#523828", m: "#7a563c", n: "#9c7252",
    w: "#345c66", u: "#4c868c", v: "#74b2b2", f: "#c2e8e4",
    r: "#44261c", b: "#6e422c", k: "#98603e",
    g: "#18422a", e: "#266c38", l: "#489e4a", h: "#88ce64"
  };

  const base = [
    "........bbbb..........",
    ".......rbbkkr.........",
    "......rbk..bkr........",
    ".....rb.b..k.kr.......",
    "....rb..b..b..kr......",
    "...rbk.b.b..b.bkr.....",
    "...rwwwwwuuuuwwvr.....",
    "..rwwvvvvvvvvuuwkr....",
    ".wwuuuuuuvvvvvuuwww...",
    ".wwuuvvvvvvvvvuuuww...",
    "..dmwwwwuuuuuwwmmd....",
    "...dmmmnnmmmddmmd.....",
    "....ddddmmmmmddd......"
  ];

  const canopy = [
    ".....lhhllhhll........",
    "...llhhhlhhlhhll......",
    "..eeelllllllllleee....",
    ".eeelleelleelleelle...",
    ".geeeelllleelleeeeg...",
    "..ggggeeeelllleegg....",
    "....ggggeeeegggg......"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x0 + i, y0 + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph));
    const sway2 = Math.round(Math.sin(ph + 1.2));

    // 足元の泥土と浅い干潟、タコ足根
    paint(base, 1, 8);

    // そよ風に揺れる緑の葉群
    paint(canopy, 1 + (sway > 0 ? 1 : 0), 2);
    if (sway2 < 0) {
      dot(3, 4, "e");
      dot(16, 4, "l");
    } else if (sway2 > 0) {
      dot(4, 3, "h");
      dot(17, 5, "e");
    }

    // 浅い水面に広がる小さな波紋
    const rp = (t % 24) / 24;
    if (rp < 0.35) {
      dot(7, 16, "f");
      dot(8, 16, "f");
    } else if (rp < 0.7) {
      dot(6, 16, "f");
      dot(9, 16, "f");
      dot(7, 17, "v");
      dot(8, 17, "v");
    } else {
      dot(5, 16, "f");
      dot(10, 16, "f");
      dot(13, 15, "f");
      dot(14, 15, "f");
    }
    const rp2 = ((t + 12) % 24) / 24;
    if (rp2 < 0.45) {
      dot(13, 16, "f");
      dot(14, 16, "f");
    } else {
      dot(12, 16, "v");
      dot(15, 16, "f");
    }

    return canvas;
  };
})();
return mangrove_tidal_flat_8bit;
},
function(){
const hydrothermal_vent_8bit = (() => {
  // 深海熱水噴出孔 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#282a3a", b: "#3e4256", c: "#5a6076", d: "#7a829a",
    s: "#22222e", m: "#383848", l: "#585666", p: "#807886",
    o: "#e26226", g: "#ffb242",
    x: "#1c1a26", y: "#302e3e", z: "#4c4a5c", w: "#e0f4ff"
  };

  const vent = [
    ".......pgoop......",
    "......sllllps.....",
    "......smmmmms.....",
    "......smmooms.....",
    ".....ssmlmlmss....",
    ".....smmsmmms.....",
    "...plssmmlmlms.pl.",
    "..somsbsmlmlmssoms",
    "..smmsbcsmmmmmsmms",
    "..cbbccbbmmmbccbbc",
    ".ccbbccbbbaabbbbcc",
    ".aabbbaabbbaabbaaa",
    "..aaaaaaaaaaaaaaaa"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function puff(cx, cy, r, core, rim) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r + (r >= 2 ? 1 : 0)) {
          dot(cx + dx, cy + dy, dy < 0 && dx < 0 ? rim : core);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const u = t / N;

    // 煙突の先から途切れなく立ち昇る暗色の熱水煙（y>=2に収め占有率86%前後へ）
    for (let i = 0; i < 5; i++) {
      const p = (u + i / 5) % 1;
      const sx = Math.round(11 + Math.sin(p * Math.PI * 2 + i * 1.1) * (0.8 + p * 1.6) + p * 1.2);
      const sy = Math.round(8 - p * 4);
      const r = p > 0.4 ? 2 : 1;
      puff(sx, sy, r, p > 0.65 ? "y" : "x", "z");
    }

    // 海底岩と煙突状チムニー
    for (let j = 0; j < vent.length; j++) {
      const row = vent[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }

    // 噴出孔の橙アンバーの明滅
    const glow = Math.sin(u * Math.PI * 6) > 0;
    dot(10, 8, glow ? "g" : "o");
    dot(11, 8, glow ? "o" : "g");
    dot(11, 11, glow ? "g" : "o");
    dot(5, 15, glow ? "o" : "g");
    dot(17, 15, glow ? "g" : "o");

    // 昇る小さな白い泡
    for (let k = 0; k < 3; k++) {
      const bp = (u * 1.5 + k / 3) % 1;
      const bx = k === 0 ? 7 : k === 1 ? 15 : 13;
      const by = Math.round(13 - bp * 11);
      dot(bx, by, "w");
    }

    return canvas;
  };
})();
return hydrothermal_vent_8bit;
},
function(){
const frozen_waterfall_wall_8bit = (() => {
  // 氷瀑の絶壁 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#363a4c", b: "#52586e", c: "#767e94",
    d: "#265c98", m: "#4c98d6", l: "#88d2f8", f: "#cef2ff", w: "#ffffff",
    p: "#a4d6f0", q: "#e2f8ff"
  };

  const wall = [
    "...fffllllllfffff...",
    "..bffffllllffffffb..",
    "..bmmfllfflmffllmb..",
    ".bbmmlfmmfmllfmmlbb.",
    ".abmmlfmmlmllfmmlba.",
    ".abmflfmmlmllfmflba.",
    ".abmflfmmlmflfmflba.",
    ".abmflfmdlmdlfmmlba.",
    ".abmdlfmdlmdlfmdlba.",
    ".abmdmfmdlmdmfmdmba.",
    ".abbdmfm.m.mmfmddba.",
    ".aabdmmf.m.dmfmddaa.",
    ".aabd.mf.d.d.f.ddaa.",
    "..abqppqqqqqqppqba..",
    "..aapqqqqwwqqqqpaa..",
    "...aaappqqqqppaaa..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const sweep = -4 + Math.floor((t / N) * 28);
    const ph = (t / N) * Math.PI * 2;

    for (let j = 0; j < wall.length; j++) {
      const row = wall[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 氷柱表面を斜めに滑る白い光沢
        const onIce = (ch === "f" || ch === "l" || ch === "m");
        const band = onIce && Math.abs((i + j * 0.65) - sweep) < 1.1;
        dot(1 + i, 3 + j, band ? "w" : ch);
      }
    }

    // 滝下から漂う冷気の粒
    const mShift = Math.round(Math.sin(ph) * 1.4);
    dot(5 + mShift, 15, "q");
    dot(10 - mShift, 15, "p");
    dot(14 + mShift, 16, "q");
    if (Math.sin(ph * 2) > 0.2) {
      dot(7, 17, "w");
      dot(13, 18, "w");
    }

    return canvas;
  };
})();
return frozen_waterfall_wall_8bit;
},
function(){
const tide_pool_rocks_8bit = (() => {
  // 潮だまりの磯岩 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#2a2226", b: "#44383c", c: "#665658", s: "#9a9296",
    d: "#186080", m: "#2e9aba", l: "#68d4e8", r: "#d8f8ff",
    p: "#9c242c", e: "#e8443e", h: "#ffa686",
    g: "#307c48", k: "#62b260", w: "#ffffff"
  };

  const rocks = [
    ".....ccccbbbbc......",
    "...ccbbbbbssbbbb....",
    "..cbbsbbddddddbbbc..",
    ".ccbbdddmmllmmdbbbc.",
    ".abbbddmllmmllmdbbba",
    ".abbgddmlmhemmlmdbba",
    ".abkgddmllpemmmdbbba",
    ".abbbdddmmepmmdbbba.",
    "..abbddddmmmmmbbba..",
    "...aaabbbbbbbbaaa...",
    ".....aaaaaaaaaa....."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = 0;

    // 磯岩の土台と澄んだ潮だまり、小さな赤いヒトデ
    for (let j = 0; j < rocks.length; j++) {
      const row = rocks[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 6 + j + bob, row[i]);
    }

    // くぼみの水面の丸い光の波紋
    const step = Math.floor((t / N) * 4);
    if (step === 0) {
      dot(8, 10, "r"); dot(10, 10, "r");
    } else if (step === 1) {
      dot(7, 10, "r"); dot(11, 10, "r"); dot(9, 9, "r");
    } else if (step === 2) {
      dot(6, 11, "r"); dot(12, 11, "r"); dot(8, 13, "l");
    } else {
      dot(7, 12, "r"); dot(13, 12, "r"); dot(11, 9, "r");
    }

    // 濡れた岩肌のきらめき
    if (Math.sin(ph * 2) > 0.25) dot(6, 7, "w");
    if (Math.sin(ph * 2 + 2.1) > 0.35) dot(14, 8, "w");
    if (Math.sin(ph * 2 + 4.0) > 0.35) dot(16, 12, "s");
    // 苔のひとゆれ
    if (Math.sin(ph) > 0) dot(4, 11, "k");

    return canvas;
  };
})();
return tide_pool_rocks_8bit;
},
function(){
const crystal_cliff_ridge_8bit = (() => {
  // 水晶の断崖 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#301e44", b: "#4c3066", c: "#6e4a8c",
    d: "#345cb2", m: "#4caeec", l: "#92e4ff",
    v: "#622a98", p: "#a452e2", q: "#e09cff",
    w: "#ffffff", g: "#d6f8ff"
  };

  const scene = [
    ".......l............",
    "......lm...q........",
    "......lmd..qp.......",
    "..q...lmd..qpv......",
    "..qp..lmd..qpv..l...",
    "..qpv.lmd..qpv.lm...",
    "...qpvlmdd.qpv.lmd..",
    "...qpblmddqqpvlmdd..",
    "...cbbbbmdqpvblmbb..",
    "..ccbbbcmmdvbblmbbc.",
    ".ccbbbbbbmmdbbbbbbca",
    ".abbbbbbbbbbbbbbbbaa",
    "..aabbbbbbbbbbbbaaa.",
    "...aaaaabbbbaaaaa..."
  ];

  // 各水晶柱の稜線ドット（順に白くきらめかせる）
  const crests = [
    [[4, 8], [4, 9], [5, 10]],
    [[7, 5], [7, 6], [7, 7], [7, 8]],
    [[12, 6], [12, 7], [12, 8], [12, 9]],
    [[16, 9], [16, 10], [16, 11]]
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const active = Math.floor((t / N) * crests.length) % crests.length;

    for (let j = 0; j < scene.length; j++) {
      const row = scene[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 5 + j, row[i]);
    }

    // 水晶柱の稜線が順に白くきらめく
    const seg = crests[active];
    for (let i = 0; i < seg.length; i++) {
      dot(seg[i][0], seg[i][1], "w");
    }

    // 浮かぶ光粒二つ（1..20の内側で上下）
    const y1 = 3 + Math.round(Math.sin(ph) * 1.2);
    const y2 = 4 + Math.round(Math.cos(ph + 1.4) * 1.2);
    dot(3, y1, "g");
    dot(18, y2, Math.sin(ph) > 0 ? "w" : "g");

    return canvas;
  };
})();
return crystal_cliff_ridge_8bit;
},
function(){
const cenote_sinkhole_8bit = (() => {
  // 泉の陥没穴セノーテ 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#686056", b: "#988c7c", c: "#c6baa6", s: "#4c443e",
    g: "#18442a", e: "#2a763a", l: "#52aa4c", h: "#8ed666",
    d: "#104c7e", m: "#2090c6", q: "#52d6f0", r: "#b0f6ff", w: "#ffffff"
  };

  const hole = [
    ".....hllleeehhh.....",
    "...hhleessssseeelh..",
    "..heelsddmmmdssleeh.",
    ".heelgdmqqqqqmgleeh.",
    ".celgdmqrrqrqmglbec.",
    ".cbegdmqqqqqmmgbbac.",
    ".cbbbsddmmmmmdsbbaa.",
    "..cbbaassssssabbba..",
    "...ccbbaaaabbbbaa...",
    "....ccbbbbbbbaaa....",
    "......aaaabaaa......"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph));

    // 石灰岩の縦穴と青池、草の縁
    for (let j = 0; j < hole.length; j++) {
      const row = hole[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 6 + j, row[i]);
    }

    // 縁から垂れ下がる蔦（わずかに揺れる）
    dot(6 + (sway > 0 ? 1 : 0), 8, "l");
    dot(6 + (sway > 0 ? 1 : 0), 9, "e");
    dot(15 - (sway < 0 ? 1 : 0), 8, "l");
    dot(15 - (sway < 0 ? 1 : 0), 9, "g");

    // 縦穴の奥へ斜めに差し込む白い陽光
    const shift = Math.sin(ph * 2) > 0.2 ? 1 : 0;
    dot(6 + shift, 3, "w");
    dot(7 + shift, 4, "w");
    dot(8 + shift, 5, "w");
    dot(8 + shift, 6, "w");
    dot(9 + shift, 7, "w");
    dot(10 + shift, 8, "r");
    dot(10 + shift, 9, "w");
    dot(11 + shift, 10, "r");

    // 青い水面にゆらめく光の輪
    const step = Math.floor((t / N) * 4);
    if (step % 2 === 0) {
      dot(9, 10, "r"); dot(12, 10, "r"); dot(10, 11, "r");
    } else {
      dot(8, 10, "q"); dot(13, 10, "r"); dot(11, 9, "r");
    }

    return canvas;
  };
})();
return cenote_sinkhole_8bit;
},
function(){
const sunken_wreck_seabed_8bit = (() => {
  // 沈没船のある海底 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#927a52", b: "#c4aa78", c: "#ead4a2",
    d: "#4c301e", m: "#764c2e", l: "#9e6c42", g: "#2a2222",
    r: "#424e5c", s: "#687686",
    x: "#185c3e", y: "#30985c", z: "#70d480",
    p: "#d8f6ff", w: "#ffffff"
  };

  const wreck = [
    ".........lm........",
    "......lm.lm........",
    ".......llllm.......",
    "........lm.........",
    "...l....lm.........",
    "...lm...lm.........",
    "...lmd..lm...md....",
    "...lmgdlmmggmmd..ss",
    "...dmmgmmmdmmdd.srr",
    "...cdmmmdmmmmdccrrc",
    "..cccbbbdddbbbbbbcc",
    ".ccbbbbbbabbbbbbbba",
    ".aaabbbbbbbbbbbbaaa",
    "...aaaaaaaaaaaaaa.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.round(Math.sin(ph));

    // 明るい砂の海底と傾いた木造船体、岩
    for (let j = 0; j < wreck.length; j++) {
      const row = wreck[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 5 + j, row[i]);
    }

    // ゆらゆら揺れる海藻（左右）
    dot(2, 13, "x");
    dot(2 + (sw > 0 ? 1 : 0), 12, "y");
    dot(2 + (sw > 0 ? 1 : 0), 11, "z");
    dot(18, 13, "x");
    dot(18 + (sw < 0 ? -1 : 0), 12, "y");
    dot(18 - (sw > 0 ? 1 : 0), 11, "z");
    dot(16, 13, "y");
    dot(16 + (sw > 0 ? 1 : 0), 12, "z");

    // 船体の隙間からふわりと昇る細かな気泡
    const u = t / N;
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1;
      const bx = (i === 0 ? 8 : i === 1 ? 11 : 13) + Math.round(Math.sin(p * Math.PI * 2 + i));
      const by = Math.round(13 - p * 11);
      dot(bx, by, p < 0.5 ? "w" : "p");
    }

    return canvas;
  };
})();
return sunken_wreck_seabed_8bit;
},
function(){
const canyon_stone_bridge_8bit = (() => {
  // 渓谷の天然岩橋 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#48201c", a: "#682a22", b: "#9a442e", c: "#c6663e", d: "#ea985c", h: "#fac88a",
    m: "#cee0f0", w: "#f4faff"
  };

  const bridge = [
    "...dddd.dddddd.dd...",
    "..cdcccccccccccdcc..",
    ".ccbcbcccccccbccbbc.",
    ".cbbbcbaaaaaabbbbbc.",
    ".abbbs........sbbba.",
    ".abbb..........bbba.",
    "..cbbs........sbbc..",
    "..abbs........sbba..",
    ".cbbba........abbbc.",
    ".abbb..........bbba.",
    ".aabbs........sbbaa.",
    ".aaabss......ssbaaa.",
    ".aaabbbssssssbbaaaa.",
    "..aaaaasssssaaaaaa.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const u = t / N;

    // 岩橋の下の谷間をゆったり流れる薄い白霧（奥層）
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1;
      const mx = Math.round(5 + p * 11);
      const my = 13 + (i % 2 === 0 ? 0 : 1);
      dot(mx, my, "m");
      dot(mx + 1, my, "w");
      if (mx + 2 <= 15) dot(mx + 2, my, "m");
      dot(mx + 1, my + 1, "m");
    }

    // 切り立った赤茶色の岩壁と天然岩橋
    const sunX = 4 + Math.floor(u * 13);
    for (let j = 0; j < bridge.length; j++) {
      const row = bridge[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 岩肌を移ろう柔らかな陽光
        const lit = j <= 2 && Math.abs(i - sunX) <= 1 && (ch === "d" || ch === "c");
        dot(1 + i, 4 + j, lit ? "h" : ch);
      }
    }

    // 谷底の薄い霧を前面にもひと筋
    const fx = Math.round(6 + ((u + 0.5) % 1) * 9);
    dot(fx, 15, "w");
    dot(fx + 1, 15, "m");

    return canvas;
  };
})();
return canyon_stone_bridge_8bit;
},
function(){
const meteor_impact_basin_8bit = (() => {
  // 隕石クレーター盆地 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#421e1c", a: "#5e2a22", b: "#8a4230", c: "#b66244", d: "#d88a60",
    m: "#343e56", n: "#5a7294", g: "#5cc6f0", l: "#b0f0ff", w: "#ffffff"
  };

  const crater = [
    "......dcccccdd......",
    "....ddcbssssbcdd....",
    "..ddcbssassassbcdd..",
    ".dcbbssasnnasabbccd.",
    ".cbbssasnggnsasabbc.",
    ".abbssasnmgnassbbaa.",
    ".aabbsasssssssbbaaa.",
    "..aaabbssssssbbaaa..",
    "...aaabbbbbbbbaaa...",
    ".....aaabbbbaaa.....",
    ".......aaaaaa......."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2);

    // 外周が盛り上がった赤褐色のクレーター盆地
    for (let j = 0; j < crater.length; j++) {
      const row = crater[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 6 + j, row[i]);
    }

    // 中央の青白く脈打つ隕石塊
    const core = pulse > 0.45 ? "w" : pulse > -0.15 ? "l" : "g";
    const aura = pulse > 0.2 ? "l" : "g";
    dot(10, 10, core);
    dot(11, 10, aura);
    dot(10, 11, aura);
    dot(11, 11, core);
    if (pulse > 0.45) {
      dot(10, 9, "l");
      dot(12, 10, "g");
    }

    // 縁を漂う細かな砂塵
    const d1 = Math.round(Math.sin(ph) * 2);
    const d2 = Math.round(Math.cos(ph) * 2);
    dot(5 + d1, 4, "d");
    dot(15 - d2, 4, "d");
    dot(17, 6 + (d1 > 0 ? 1 : 0), "c");

    return canvas;
  };
})();
return meteor_impact_basin_8bit;
},
function(){
const vine_terrace_ruin_8bit = (() => {
  // 苔むす段丘遺跡 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#747672", b: "#a4a69e", c: "#d4d6cc", d: "#f4f4ec",
    g: "#164428", e: "#287638", l: "#52a84a", h: "#8ad062",
    t: "#4c382a", y: "#ffe058", w: "#fffcba"
  };

  const ruin = [
    ".....cd...dc........",
    ".....cb...cb........",
    ".....cb...cb........",
    "....hlh...hle.......",
    "...ddddlbbdddd......",
    "...cbbclggcbbc......",
    "...cbbcbeecbbc......",
    "..hdddcleeldddh.....",
    "..cbbcbeeeecbbc.....",
    "..cbacbeeeecabc.....",
    ".hddddlellleddddh...",
    ".cbbbcbbeebbcbbbc...",
    ".cbbbacbeebcabbac...",
    ".ttaaaattttaaaatt..."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph));

    for (let j = 0; j < ruin.length; j++) {
      const row = ruin[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j, row[i]);
    }

    // そよ風に揺れる垂れた蔓
    dot(4 + (sway > 0 ? 1 : 0), 12, "l");
    dot(4 + (sway > 0 ? 1 : 0), 13, "e");
    dot(15 - (sway < 0 ? 1 : 0), 12, "h");
    dot(15 - (sway < 0 ? 1 : 0), 13, "e");
    dot(16 - (sway < 0 ? 1 : 0), 15, "g");

    // 石段の隅から舞う小さな黄色い光粉
    const u = t / N;
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const px = (k === 0 ? 6 : 14) + Math.round(Math.sin(p * Math.PI * 2 + k));
      const py = Math.round(16 - p * 11);
      dot(px, py, p < 0.5 ? "w" : "y");
    }

    return canvas;
  };
})();
return vine_terrace_ruin_8bit;
}
]);
