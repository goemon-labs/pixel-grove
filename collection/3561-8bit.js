window.pixelBatch("3561-8bit",[
function(){
const salt_crust_tile_8bit = (() => {
  // 塩湖の六角塩床 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#5e94c2", b: "#82a2c2", c: "#accce8",
    d: "#92d2f4", m: "#c2eafc",
    r: "#e0ecf6", f: "#f4f8ff", w: "#ffffff"
  };

  // 斜め上から見た六角塩床タイル（菱形スラブ＋亀甲の塩稜線）
  const tile = [
    "........ffff........",
    "......ffmddmff......",
    "....ffdmffffmdff....",
    "..ffmdfrddddrfmdff..",
    ".fffddmffmmffmddfff.",
    "ffdmffrddddddfrffmdff",
    ".bfrddddmffmddddrfca.",
    "..bbfmffdmmdffmfcba..",
    "...bbbmffddffmfcba...",
    "....bbbrffffrccba....",
    ".....bbbmddmfcba.....",
    "......bbbffccba......",
    ".......bbabba........"
  ];

  // 注意: 最大幅21なので x0=1 だと右端21(edge!) -> 行を19〜20文字に整える
  const slab = [
    "........ff........",
    "......ffddff......",
    "....ffdmddmdff....",
    "..ffmdfrddrfmdff..",
    ".ffdmffmddmffmdff.",
    "ffdmrddddddddrmdff",
    ".afrddmffffmddrfc.",
    "..aafmddmmdmdfcba.",
    "...aarfmddmfrcca..",
    "....aamddddmcba...",
    ".....aaffffcca....",
    "......aabaaaa....."
  ];

  void tile;

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((Math.floor(frame) % N) + N) % N;
    const sweep = -2 + (t / N) * 24;

    for (let j = 0; j < slab.length; j++) {
      const row = slab[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 薄い水面の塩稜線に沿って端から端へ滑る白い光のきらめき
        const isRidge = (ch === "f" || ch === "r" || ch === "m");
        const glint = isRidge && j <= 6 && Math.abs((i + j * 0.4) - sweep) < 1.3;
        dot(2 + i, 5 + j, glint ? "w" : ch);
      }
    }

    return canvas;
  };
})();
return salt_crust_tile_8bit;
},
function(){
const glacier_ice_arch_8bit = (() => {
  // 氷洞の入口 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#10244c", b: "#1e4a86",
    d: "#3680c6", m: "#62b6ec", l: "#a6e0fc", f: "#e0f6ff", w: "#ffffff",
    c: "#c2ecff"
  };

  const arch = [
    ".....fffffffff......",
    "...ffwwffffwwff.....",
    "..fllffffffflllff...",
    ".flllmffffffmllmlf..",
    ".fmmmmlfmmlmllmmmd..",
    ".dmmllwbflafwlmmmd..",
    ".dmmmb.l.afa.lmmmd..",
    ".ddmmb...aba..mmmd..",
    ".ddmbbaaaaaaaabbmdd.",
    ".ddmbaaaaaaaaaabmdd.",
    "..dmbbaaaaaaaaabmd..",
    "..dddbbaaaaaabbddd.."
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
    const u = t / N;

    for (let j = 0; j < arch.length; j++) {
      const row = arch[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 5 + j, row[i]);
    }

    // 垂れ下がる氷柱の先端のきらめき（長さ違い）
    const sp = Math.floor(u * 3);
    dot(8, 11, sp === 0 ? "w" : "f");
    dot(11, 12, sp === 1 ? "w" : "f");
    dot(14, 11, sp === 2 ? "w" : "f");

    // 洞窟の入口下からふわりと流れ出る淡い青い冷気の霧
    for (let k = 0; k < 3; k++) {
      const p = (u + k / 3) % 1;
      const mx = Math.round(9 + (k - 1) * 2 + Math.sin(ph + k) * 0.9);
      const my = Math.round(15 + p * 2.4);
      dot(mx, my, p < 0.5 ? "c" : "f");
      dot(mx + 1, my, "c");
    }

    return canvas;
  };
})();
return glacier_ice_arch_8bit;
},
function(){
const mud_geyser_mound_8bit = (() => {
  // 泥火山の丘 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#52463e", b: "#76665a", c: "#9a8878", d: "#baa896",
    r: "#444242", m: "#666462", l: "#8e8c8a", g: "#cececc",
    s: "#d6e0e8", w: "#f8fcff"
  };

  const mound = [
    "......rrmmmrr.......",
    ".....cdrmmmrdc......",
    "....ccdbrmrbdca.....",
    "....ccbbbbbbaaa.....",
    "...dccbbbbbbbaaa....",
    "...ccbbbbbbbaaaa....",
    "..dccbbbbbbaaaaaa...",
    "..ccbbbbbbbaaaaaa...",
    ".dccbbbbbbbaaaaaaa..",
    ".ccbbbbbbbbaaaaaaa..",
    "..aaabbbbbbbbaaaa...",
    "...aaaaaaaaaaaaa...."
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

    // 頂上からひと筋昇る淡い白い湯気
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = Math.round(10 + Math.sin(p * Math.PI * 2 + i) * 1.3);
      const sy = Math.round(7 - p * 5);
      dot(sx, sy, "w");
      if (p > 0.25 && p < 0.75) {
        dot(sx + 1, sy, "s");
        dot(sx, sy + 1, "s");
      }
    }

    // 灰褐色の円錐状の泥の丘
    for (let j = 0; j < mound.length; j++) {
      const row = mound[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 8 + j, row[i]);
    }

    // 頂上の泥だまりがぷくっと膨らんで弾ける
    const bp = (t % 24) / 24;
    if (bp > 0.15 && bp < 0.5) {
      dot(9, 7, "l"); dot(10, 7, "g"); dot(11, 7, "l");
      dot(9, 8, "m"); dot(10, 8, "l"); dot(11, 8, "m");
    } else if (bp >= 0.5 && bp < 0.78) {
      dot(9, 6, "l"); dot(10, 6, "g"); dot(11, 6, "m");
      dot(8, 7, "m"); dot(9, 7, "g"); dot(10, 7, "l"); dot(11, 7, "l"); dot(12, 7, "m");
    } else if (bp >= 0.78) {
      dot(8, 6, "l"); dot(12, 6, "g");
      dot(10, 8, "r"); dot(9, 8, "m"); dot(11, 8, "m");
    }

    return canvas;
  };
})();
return mud_geyser_mound_8bit;
},
function(){
const alpine_scree_ridge_8bit = (() => {
  // 岩稜の尾根道 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#343844", b: "#525866", c: "#767e8c",
    d: "#745238", e: "#a47a52", f: "#cea272",
    q: "#b8cee4", s: "#e8f4ff", w: "#ffffff", m: "#d6e4f2"
  };

  const ridge = [
    "............sq......",
    "...........cssa.....",
    "..........csqbaa....",
    "....sq...ccbbaaba...",
    "...cssa..cbbaabbaa..",
    "..csqbacccbbaasaba..",
    ".ccbbaabbbbaaasbaca.",
    ".cbbbaabbcbefsbacba.",
    ".abbbaabeeffabbbbaa.",
    ".abbbefeebbabbbbaaa.",
    ".afeeedbbbbbbbbbaaa.",
    "..aaaaabbbbbbbaaaaa."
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
    const u = t / N;

    // 岩稜の尾根と残雪、登山道
    for (let j = 0; j < ridge.length; j++) {
      const row = ridge[j];
      for (let i = 0; i < row.length; i++) dot(1 + i, 6 + j, row[i]);
    }

    // 残雪がほのかに光る
    if (Math.sin(ph * 2) > 0.25) {
      dot(13, 6, "w");
      dot(5, 9, "w");
    }

    // 尾根を左から右へ流れる白い細かな霧
    for (let k = 0; k < 3; k++) {
      const p = (u + k / 3) % 1;
      const mx = Math.round(2 + p * 16);
      const my = k === 0 ? 7 : k === 1 ? 10 : 8;
      dot(mx, my, "w");
      if (mx + 1 <= 19) dot(mx + 1, my, "m");
    }

    return canvas;
  };
})();
return alpine_scree_ridge_8bit;
},
function(){
const stone_terrace_vineyard_8bit = (() => {
  // 石垣の段々ぶどう畑 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#927858", b: "#c2a67e", c: "#e8cea2", h: "#fce8bc",
    d: "#68482e", e: "#8e643e",
    g: "#1c4e26", f: "#368636", l: "#6aba48", k: "#a6e068",
    p: "#622a7c", q: "#9c50ba"
  };

  const terrace = [
    "...kll..kll..kll..",
    "...ffp..ffq..ffp..",
    "...eeeeeeeeeeeee..",
    "...ccbccbccbccbc..",
    "...bbaabbaabbaab..",
    "..kll..kll..kll...",
    "..ffq..ffp..ffq...",
    "..edeeedeeedeeed..",
    "..ccbccbccbccbcc..",
    "..baabbaabbaabba..",
    ".kll.kll.kll.kll..",
    ".ffp.ffq.ffp.ffq..",
    ".edeeedeeedeeedee.",
    ".ccbccbccbccbccbc.",
    ".baabbaabbaabbaab."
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
    const sunX = 2 + Math.floor((t / N) * 17);

    for (let j = 0; j < terrace.length; j++) {
      const row = terrace[j];
      const isLeafRow = (j % 5 === 0);
      const isWallRow = (j % 5 === 3 || j % 5 === 4);
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // ぶどうの葉並みが風にそよそよ波打つ
        let dx = 0;
        if (isLeafRow) {
          dx = Math.sin(ph + i * 0.6 + j * 0.3) > 0.45 ? 1 : 0;
        }
        // 石垣を移ろう柔らかな日差し
        if (isWallRow && (ch === "c" || ch === "b") && Math.abs(i - sunX) <= 1) {
          ch = "h";
        }
        dot(1 + i + dx, 4 + j, ch);
      }
    }

    return canvas;
  };
})();
return stone_terrace_vineyard_8bit;
},
function(){
const aegean_white_chapel_8bit = (() => {
  // エーゲ海の青屋根教会 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#b6c6de", b: "#e0eaf6", c: "#f8faff", w: "#ffffff",
    d: "#144a9e", m: "#2480de", l: "#62c0fc", h: "#baeaff",
    g: "#a47018", y: "#f4c83e", z: "#fff498",
    r: "#223056", s: "#7686a2"
  };

  const chapel = [
    "........y.........",
    ".......yzy........",
    "........g.........",
    "......lhmml.......",
    ".....lmmmmmd......",
    "..a..mmdmmdd......",
    ".aba.ddddddd..lm..",
    ".a.aabbbaabba.md..",
    ".a.abbbccccba.dd..",
    ".ababbbccccbbabaa.",
    ".abbacbrrcbbabcaa.",
    ".abbcbrrrrcbacbba.",
    ".abbcbrrrrbcbbaaa.",
    ".sabbbrrrbbbbbaas.",
    ".ssssssssssssssss."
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
    const sunX = 1 + Math.floor((t / N) * 16);
    const bellDx = Math.round(Math.sin(ph * 2) * 0.7);

    for (let j = 0; j < chapel.length; j++) {
      const row = chapel[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 白い漆喰壁を移る眩しい日差し
        const sun = (ch === "b" || ch === "c") && Math.abs((i + j * 0.4) - sunX) < 1.3;
        dot(2 + i, 4 + j, sun ? "w" : ch);
      }
    }

    // 小さな金鐘のアーチ内で金鐘がわずかに揺れる
    dot(4 + bellDx, 11, "y");
    dot(4 + bellDx, 12, "z");

    // 十字架先端のきらめき
    if (Math.sin(ph * 2) > 0.35) dot(10, 4, "w");

    return canvas;
  };
})();
return aegean_white_chapel_8bit;
},
function(){
const maya_step_temple_8bit = (() => {
  // マヤの階段神殿 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#52463a", b: "#766654", c: "#9a866e", d: "#baa68a",
    k: "#20181c", o: "#f4b234", y: "#ffe880",
    g: "#1c4c28", e: "#368038", l: "#6cb84e"
  };

  const temple = [
    "......dddddd......",
    "......cbbbbd......",
    "......cbkkbc......",
    ".....cdbkobdc.....",
    "....dddcbbbddd....",
    "....ccbcbbbcaa....",
    "...dddcbbbbdcda...",
    "...ccbcbccbcbaa...",
    "..dddcbbcbbcddaa..",
    "..ccbcbccccbcbaa..",
    ".dddcbbcbbcbbddaa.",
    ".lcbcbccccccbcbaa.",
    ".egcbbbcbbcbbcaae.",
    ".aaabbbbccbbbbaaa."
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
    const fl = Math.sin(ph * 3) + Math.cos(ph * 5) * 0.4;
    const sway = Math.round(Math.sin(ph));

    for (let j = 0; j < temple.length; j++) {
      const row = temple[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j, row[i]);
    }

    // 頂上の石室奥で揺らぐ淡い金色の灯火
    dot(10, 7, fl > 0.2 ? "y" : "o");
    dot(10, 8, fl > -0.3 ? "o" : "k");
    dot(11, 8, fl > 0.4 ? "y" : "o");

    // 石段の縁に絡む緑の葉がそよぐ
    dot(3 + (sway > 0 ? 1 : 0), 15, "l");
    dot(18 - (sway < 0 ? 1 : 0), 16, "l");

    return canvas;
  };
})();
return maya_step_temple_8bit;
},
function(){
const nordic_red_boathouse_8bit = (() => {
  // 北欧の赤い木造艇庫 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#72181c", b: "#a42626", c: "#ce3e36", w: "#e8ecf4",
    d: "#202430", e: "#363e4e", f: "#586276",
    k: "#12223a", u: "#225886", v: "#4288b8", r: "#88383a",
    o: "#ffc648", y: "#fff4ae", t: "#563e2a"
  };

  const house = [
    ".......feef.......",
    ".....ffeeeeff.....",
    "...ffeeewweddef...",
    "..feeebccccbeedf..",
    ".ddebccwkkwccbedd.",
    "..wcbccwkkwccbcw..",
    "..wcbbbwwwwbbbcw..",
    "..wcbwbcbbcbwbcw..",
    "..wcbwbckkcbwbcw..",
    "..wcbcbckkcccbcw..",
    "..wcbcbckkcccbcw..",
    "..ttbbtckkctbbtt..",
    "..uuuuurrrruuuuu..",
    ".uvuuuuvrruuuvuuu.",
    "..uuuuurrrruuuuu.."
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
    const glow = Math.sin(ph * 2) > 0;
    const rShift = Math.round(Math.sin(ph) * 1.1);

    for (let j = 0; j < house.length; j++) {
      const row = house[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }

    // 軒先の小さなランタン
    dot(11, 10, glow ? "y" : "o");
    dot(10, 10, "o");

    // 水面の赤い壁の影と波紋
    dot(8 + rShift, 17, "r");
    dot(11 - rShift, 17, "r");
    dot(5 + rShift, 16, "v");
    dot(14 - rShift, 16, "v");

    return canvas;
  };
})();
return nordic_red_boathouse_8bit;
},
function(){
const half_timber_house_8bit = (() => {
  // 木組みの三角屋根家 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#ceb692", b: "#eedab6", c: "#fcf0d4",
    d: "#44281c", e: "#6c422a",
    r: "#7e1c22", s: "#ba302c", q: "#ea5844",
    o: "#ffc246", y: "#fff4a8",
    g: "#2c7234", p: "#f45476", t: "#7c7672", w: "#ecf2fa"
  };

  const house = [
    "........qq..sr...",
    "......qqssq.sr...",
    "....qqsssssqsr...",
    "...qqssssssssr...",
    "..qqssrrrrrsssr..",
    ".rrsrrdcbbcrrsr..",
    "..dddbecbbebddd..",
    "..dbcebeceebebd..",
    "..dbdddbbbdddbd..",
    "..dbdoobbbdoodd..",
    "..dbdoobbbdpood..",
    "..dbddddbbdgddd..",
    "..dbeeabdeabebd..",
    "..daaaabdebaaab..",
    "..ttttttttttttt.."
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
    const pulse = Math.sin(u * Math.PI * 4) > 0;

    // 煙突から昇る白煙
    for (let i = 0; i < 3; i++) {
      const p = (u + i / 3) % 1;
      const sx = Math.round(14 + p * 2.5 + Math.sin(p * Math.PI * 2 + i));
      const sy = Math.round(4 - p * 3);
      dot(sx, sy, "w");
      if (p > 0.25 && sx + 1 <= 20) dot(sx + 1, sy, "w");
    }

    for (let j = 0; j < house.length; j++) {
      const row = house[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }

    // 格子窓の暖かな灯りの揺らぎ
    dot(7, 13, pulse ? "y" : "o");
    dot(8, 13, pulse ? "o" : "y");
    dot(13, 13, pulse ? "o" : "y");
    dot(14, 13, pulse ? "y" : "o");

    return canvas;
  };
})();
return half_timber_house_8bit;
},
function(){
const blue_dome_mosque_8bit = (() => {
  // 青タイルのドーム寺院 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#a49882", b: "#d4c6aa", c: "#f4e8ce",
    d: "#165692", m: "#2690d2", l: "#62caf4", h: "#c2f2ff",
    g: "#ac7a1c", y: "#f4ca3e", z: "#fffab8",
    k: "#181e34", o: "#ffcc58"
  };

  const mosque = [
    ".........y........",
    ".........g........",
    "........lhl.......",
    ".......lmmdl......",
    ".y....lmmmdml...y.",
    ".l...lmmllmmmd..l.",
    ".d...dmmmmmmdd..d.",
    ".c...ddddddddd..c.",
    ".b..lmdmdmdmdml.b.",
    ".c..ccbbbbbbbba.c.",
    ".b..cbkbbkbbkba.b.",
    ".b..cbkbkkkbkba.b.",
    ".c..cbbbkkkbbba.c.",
    ".b..cbbokkkoaba.b.",
    ".a..aaabkkkaaaa.a."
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
    const glint = Math.sin(ph * 2) > 0.25;
    const blink = Math.sin(ph * 3) > 0;

    for (let j = 0; j < mosque.length; j++) {
      const row = mosque[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }

    // ドーム頂上の三日月飾りのきらめき
    dot(11, 4, glint ? "z" : "y");
    if (glint) {
      dot(10, 3, "z");
      dot(12, 4, "h");
    }

    // アーチ回廊の灯の瞬き
    dot(9, 17, blink ? "o" : "k");
    dot(13, 17, blink ? "k" : "o");
    dot(11, 14, blink ? "z" : "o");

    return canvas;
  };
})();
return blue_dome_mosque_8bit;
}
]);
