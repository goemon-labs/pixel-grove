window.pixelBatch("2761-8bit",[
function(){
const mitarashi_dango_8bit = (() => {
  // みたらし団子　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#886234", u: "#c29a58", z: "#e8c886",
    s: "#a4a8be", w: "#f4f0ea", c: "#ac6c36",
    k: "#4c1c0a", d: "#80320e", r: "#b65414", o: "#e28422", g: "#ffd470", p: "#fff8d8"
  };

  // 斜めの竹串に刺さった4つの焼き目入り白団子と濃い琥珀色のタレ
  const art = [
    ".................z.",
    "...............oor.",
    "..............gord.",
    ".............rrdsw.",
    "............oorrs..",
    "...........gorrcws.",
    "..........rrrdswd..",
    ".........oorrdsw...",
    "........gorrdsds...",
    ".......rrrdswds....",
    "......oorrdsws.....",
    ".....gorrdsws......",
    "....kkrddswd.......",
    ".....wscksw........",
    "...zu..............",
    "..zu...............",
    ".zu................",
    "zb................."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase) > 0.65 ? -1 : 0;
    const shineIdx = Math.floor((t / N) * 4);
    const spots = [[16, 4], [13, 7], [10, 10], [7, 13]];

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      const by = j <= 13 ? bounce : 0;
      for (let i = 0; i < row.length; i++) dot(1 + i, 3 + j + by, row[i]);
    }
    // 団子のくびれをほんのり付けて4粒を見やすくする
    dot(13, 6 + bounce, "k");
    dot(10, 9 + bounce, "k");
    dot(7, 12 + bounce, "k");
    // タレの光沢が上から下へ流れる
    const [sx, sy] = spots[shineIdx];
    dot(sx, sy + bounce, "p");
    dot(sx - 1, sy + 1 + bounce, "g");
    // タレのしずくが小さく揺れる
    const dy = Math.sin(phase * 2) > 0.2 ? 1 : 0;
    dot(10, 13 + bounce + dy, "d");
    dot(7, 16 + bounce + (1 - dy), "k");
    return canvas;
  };
})();
return mitarashi_dango_8bit;
},
function(){
const strawberry_daifuku_8bit = (() => {
  // いちご大福　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#98a4c2", a: "#c2cce2", c: "#e6eaf6", w: "#fafafe", q: "#ffffff",
    k: "#34121e", m: "#581e30", n: "#7e2e44",
    v: "#7a0e22", b: "#b61830", r: "#ec2e46", p: "#fe6676", g: "#fcd07a",
    e: "#2c7028", l: "#5eae42"
  };

  // 真っ白なもちの切れ目から小豆あんと真っ赤ないちごが顔を出す
  const base = [
    ".....qwwllcc.....",
    "...qwwppreecaa...",
    "..qwwpprrgrbcaa..",
    ".qwwkprrrrbbrsaa.",
    ".wwkmprgrrrrbsaa.",
    "qwwkmbrrrrbrbmcas",
    "wwckmnrgrrbrnmcas",
    "wwckmnmbmbbmmncas",
    "wcckmmmmnmmmmmcas",
    ".wccwkkkkkkkkacas",
    ".accwwwwwwccaaas.",
    "..aaaaccccaaass..",
    "...sssssssssss..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.sin(phase) > 0.5 ? 1 : 0;

    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      const dy = j < 2 && sq ? 1 : 0;
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j + dy, row[i]);
    }
    // いちごの粒が順にきらりと光る
    const seeds = [[10, 6], [11, 7], [9, 8], [10, 9], [8, 10], [11, 10]];
    const idx = Math.floor((t / N) * seeds.length) % seeds.length;
    const [sx, sy] = seeds[idx];
    dot(sx, sy + (sq && sy < 7 ? 1 : 0), "q");
    dot(7, 6 + (sq ? 1 : 0), Math.sin(phase * 2) > 0 ? "q" : "p");
    return canvas;
  };
})();
return strawberry_daifuku_8bit;
},
function(){
const monaka_sweet_8bit = (() => {
  // 最中　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#865630", r: "#b07a4a", o: "#d6a26c", l: "#eec68e", h: "#fce2b6",
    k: "#34121c", m: "#5a202e", n: "#843244", g: "#b04e60", p: "#ea98a8"
  };

  // 上下の桜型パリパリ皮に濃い小豆あんがたっぷり
  const topLid = [
    ".....lh..hl......",
    "..ooolohhloooo...",
    ".lhoohoooohllord.",
    "..rrlohhhholorr..",
    ".ooolooooloolord.",
    "...rrddoroddrr..."
  ];

  const filling = [
    "...kmmmmnmmmmk...",
    "..kmmnnmmmnnmmk..",
    ".kmmmnnmmmnnnmmk.",
    ".kkkmmmmmmmmmkkk."
  ];

  const botLid = [
    "..oorroooroorrd..",
    ".odoororororoodd.",
    "..ddororororodd..",
    "....ddddooddd...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x0 + i, y0 + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const lift = Math.sin(phase) > 0.45 ? 1 : 0;
    const glossX = 4 + Math.round((t / N) * 12);

    paint(botLid, 2, 13);
    paint(filling, 2, 10 - (lift ? 1 : 0));
    // すき間からのぞくあんのつやが横へ移る
    dot(glossX, 11 - lift, "p");
    if (glossX + 1 < 17) dot(glossX + 1, 11 - lift, "g");
    paint(topLid, 2, 4 - lift);
    return canvas;
  };
})();
return monaka_sweet_8bit;
},
function(){
const strawberry_shaved_ice_8bit = (() => {
  // いちごかき氷　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#6080a8", u: "#92b2d6", c: "#c6e0f8", q: "#f4fbff",
    i: "#9cb6d8", a: "#c6daf2", w: "#e8f2fc", p: "#ffffff",
    v: "#821028", d: "#be1834", r: "#ee2c48", l: "#ff6c80",
    m: "#cecfd6", k: "#f8f4e8"
  };

  // 透明ガラス器に山盛りの純白氷・赤いちごシロップ・白い練乳
  const art = [
    ".......pkp.......",
    "......pkkkm......",
    ".....aikkkmw.....",
    "....alrkkkrri....",
    "...wllrrrllrrv...",
    "...irrrrrrrddv...",
    "..wlrrrrrrrrddv..",
    "..irrrrrrrrdddv..",
    ".alrrrrrrrddddva.",
    ".qccccuuuuuuuubbb",
    ".qcqdrdrdrdrdbb..",
    "..qcrdrdrdrddb...",
    "...qrddddddbb....",
    "....bbccuubb.....",
    "......qcub.......",
    "....qccuuubb.....",
    "...qqbccccbbb...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const drip = 1 + Math.round((0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 2.5);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j, row[i]);
    }
    // 練乳がひと筋とろりと垂れる
    for (let k = 0; k < drip; k++) {
      dot(10, 6 + k, k === drip - 1 ? "p" : "k");
      dot(11, 6 + k, "m");
    }
    // 氷の結晶がきらめく
    const glints = [[8, 6], [14, 7], [7, 9], [15, 9]];
    const idx = Math.floor((t / N) * glints.length) % glints.length;
    const [gx, gy] = glints[idx];
    dot(gx, gy, "p");
    if (Math.sin(phase * 2) > 0.3) {
      dot(gx - 1, gy, "a");
      dot(gx + 1, gy, "w");
    }
    return canvas;
  };
})();
return strawberry_shaved_ice_8bit;
},
function(){
const kashiwamochi_8bit = (() => {
  // 柏餅　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#1c421e", f: "#2e6228", g: "#468634", l: "#68a848", h: "#92ca66",
    t: "#624224", u: "#966c3e",
    s: "#9eaac4", a: "#c6d0e4", c: "#e8ecf6", w: "#fcfcff", q: "#ffffff"
  };

  // 奥の大きな柏の葉
  const backLeaf = [
    "...gf.gfgf.fg...",
    ".gfggfgfgfgfgfd.",
    "gfgfggggggfgfgdd",
    "fgfgggggggggfddd",
    ".fggggggggggddd."
  ];

  // 葉に包まれた丸い白い餅（こんもりした丸み）
  const mochi = [
    "...qwwwwwccaa...",
    "..qwwwwwwwccas..",
    ".qwwwwwwwwwcass.",
    ".cwwwwwwwccaaas.",
    "..aacccccaaass.."
  ];

  // 手前の葉脈入り柏の葉
  const frontLeaf = [
    ".ddd..gfgf..ddd..",
    "lgggfgfgggfgfgt..",
    "lgglgfgglgfggfgtu",
    "lhhlglhhlggfggfd.",
    "fgglhhlhhlglfgdd.",
    ".fgfggfgglgfddd..",
    "..ddfffggffddd...",
    "....dddddddd....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x0 + i, y0 + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const open = Math.sin(phase - Math.PI / 2) > 0.2 ? 1 : 0;
    const peek = Math.sin(phase * 2) > 0.5 ? 1 : 0;

    paint(backLeaf, 3, 4 - open);
    paint(mochi, 3, 6 - peek);
    // 葉が少し開いて中の白い餅がのぞき、もちっと閉じる
    paint(frontLeaf, 3, 10 + open);
    // 餅表面のやわらかいつや
    const sx = 8 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 3);
    dot(sx, 8 - peek, "q");
    return canvas;
  };
})();
return kashiwamochi_8bit;
},
function(){
const sakuramochi_8bit = (() => {
  // 桜餅　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#ba627a", m: "#e0869c", p: "#f4aebe", l: "#fed2dc", w: "#fff0f4",
    k: "#1a381c", d: "#2c5626", g: "#447832", f: "#669c44", h: "#8ebc60"
  };

  // 淡い桃色の粒々餅を濃い緑の桜の葉で斜めにくるり
  const art = [
    "....pmlpggghf....",
    "..pmlplgghgfdk...",
    ".pmplpmgfhgfdmm..",
    "pmplpmkghgfdmpbm.",
    "plpmplkgfgfdpmpmb",
    "pmpmpkfgfgdmbpmpb",
    "bmpmpkfgfdkpmpmbb",
    ".bmpkfgfgkdmbmbb.",
    ".bbmkfgfdkbbmbb..",
    "..bbkggfdkbbbb...",
    "...bbbbbbbbb....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.sin(phase) > 0.55 ? 1 : 0;
    const sheenX = 3 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 12);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      const dy = j < 2 && sq ? 1 : 0;
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 桃色の餅肌が柔らかくつやめく
        if ((ch === "l" || ch === "p") && Math.abs(i - sheenX) <= 1 && j <= 4) {
          ch = "w";
        }
        dot(2 + i, 5 + j + dy, ch);
      }
    }
    // 葉の縁がかすかに揺れる
    if (Math.sin(phase) > 0.3) {
      dot(12, 4, "h");
    } else if (Math.sin(phase) < -0.3) {
      dot(13, 4, "f");
    }
    return canvas;
  };
})();
return sakuramochi_8bit;
},
function(){
const kintsuba_sweet_8bit = (() => {
  // きんつば　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#a49892", a: "#cec2b8", c: "#eee4d6", w: "#fcf6ec",
    t: "#884c24", o: "#ba783e",
    k: "#34121e", m: "#582230", n: "#803848", g: "#ac6270", p: "#e4aeb4"
  };

  // 四角い薄い白皮から濃い小豆の粒が透ける焼き和菓子（縁だけ控えめに焼き目）
  const art = [
    ".......aa........",
    ".....acwwcaa.....",
    "...acwkmmwwcaa...",
    ".acwmkmnnmwkwcaa.",
    "cwcmnkmnmmknwwcwa",
    "cwmmkmmnnmkwwmmcs",
    "ckmmmwmnkwwkmkmmt",
    "tckmkowwwkaatkmmt",
    "tcknmasmmnmnkmmnt",
    "tcmkmasmnmtkmmnmt",
    "tcknmaskmmtmnkmmt",
    ".tcmkasmnmtkmmnt.",
    "..tcmaskmmtmmnt..",
    "...tcotmnmtmmt...",
    "....totkmmtmt....",
    ".....otmnmtt.....",
    "......ttttt......"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * 3.0;

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 焼き目の見える各面を順に淡い光沢が移動
        const facePos = j <= 6 ? (i + j) / 22 : (i < 8 ? 1.0 + i / 10 : 2.0 + (i - 8) / 10);
        const d = Math.abs(facePos - sweep);
        if ((d < 0.22 || Math.abs(d - 3.0) < 0.22) && ch !== "t" && ch !== "o") {
          ch = (ch === "k" || ch === "m") ? "g" : ((ch === "n") ? "p" : "w");
        }
        dot(2 + i, 2 + j, ch);
      }
    }
    return canvas;
  };
})();
return kintsuba_sweet_8bit;
},
function(){
const mizu_yokan_8bit = (() => {
  // 水ようかん　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#204a26", f: "#367234", g: "#589e4a", l: "#88c66c", c: "#bae098", w: "#def0c2",
    k: "#30101c", m: "#521a2c", n: "#76283e", b: "#9a3e56", p: "#ce7c90", q: "#fce8ee"
  };

  // 青竹の半割り器に収まったつややかな濃い小豆色の水ようかん
  const trough = [
    "............wcc...",
    "..........wcllgc..",
    "........wcllggfgc.",
    "......wcllggffggc.",
    "....wcllggffggflc.",
    "..wcllggffggfllcd.",
    ".wccllffggfllcfdd.",
    ".wcggfffgfllcfddd.",
    ".fcggfggfllcfddd..",
    "..ffggfllcfdddd...",
    "...fffllcfdddd....",
    "....fllcfdddd.....",
    ".....fffdddd......",
    "......dddd........"
  ];

  const jelly = [
    ".........nbb......",
    ".......nbbbnm.....",
    ".....nbbnnnmmk....",
    "...nbbnnnmmmmk....",
    ".nbbnnnmmmmkk.....",
    "..bnnmmmmkkk......",
    "...nmmmkkk........"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x0 + i, y0 + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) > 0.6 ? 1 : 0;
    const streak = -2 + Math.round((t / N) * 16);

    paint(trough, 2, 4);
    // つややかな水ようかんがぷるんと小さく揺れ、白い光の筋が横切る
    for (let j = 0; j < jelly.length; j++) {
      const row = jelly[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        const d = (i + j) - streak;
        if (d === 0 && ch !== "k") ch = "q";
        else if (d === 1 && ch !== "k") ch = "p";
        dot(3 + i, 6 + j + (jiggle && j < 4 ? 1 : 0), ch);
      }
    }
    return canvas;
  };
})();
return mizu_yokan_8bit;
},
function(){
const xiaolongbao_8bit = (() => {
  // 小籠包　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#9298b2", a: "#bcc0d4", c: "#e2e0e4", w: "#f8f4ec", p: "#ffffff",
    t: "#ceb292", u: "#e8d0b0",
    q: "#a4bcde", z: "#fafcff"
  };

  // ひだを頂点に寄せた薄い白皮の丸い小籠包（下に温かい肉汁の透け色）
  const bun = [
    "......scwsa......",
    "......ssass......",
    "....pwsawcwss....",
    "..pwswscwacwsa...",
    ".pwcwswccwwcwas..",
    ".pwwpwccwwcaass..",
    "pwwpwwccwwaaasss.",
    "pwcwuutttuaassss.",
    "pwcuuuuuutttssss.",
    ".saaattutttssss..",
    "..ssssstssssss..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.sin(phase * 2) > 0.55 ? 1 : 0;

    for (let j = 0; j < bun.length; j++) {
      const row = bun[j];
      const dy = j < 3 && sq ? 1 : 0;
      for (let i = 0; i < row.length; i++) dot(2 + i, 7 + j + dy, row[i]);
    }
    // ふわりと立ち上る細かな白い湯気
    const cols = [8, 12];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "q");
    }
    return canvas;
  };
})();
return xiaolongbao_8bit;
},
function(){
const mapo_tofu_8bit = (() => {
  // 麻婆豆腐　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#7a86a6", a: "#a8b2ce", c: "#d4daec", w: "#f6f8fe", q: "#ffffff",
    k: "#520e0e", d: "#8a1812", r: "#c22a16", o: "#ea4e20", g: "#ffc670",
    m: "#6c341c", t: "#e8e8ec", f: "#fffcf6",
    e: "#48a838", l: "#8ee062",
    u: "#a4bcde", z: "#fafcff"
  };

  // 白い丸丼に赤い辣油・白い四角い豆腐・刻み青ねぎ
  const bowl = [
    "...qqqqqwwqqqqc...",
    ".qqkdfforrrffkcc..",
    "qqkrrttorrlrrkdca.",
    "qwkmrroelrkffrkca.",
    "qwkroffrkffrrkmca.",
    ".qwkdrrttorrrkca..",
    ".qqwwwkkkddwwcca..",
    "qqqqwwccccaaassss.",
    "qwqwccaaaaassssss.",
    ".wwccaaaaassssss..",
    "..ccaaaaassssss...",
    "...ssassssssss....",
    ".....aasssss......"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }
    // 赤い辣油の泡がぐつぐつ小さく弾ける
    const bubbles = [[6, 8, 0], [14, 9, 1.8], [9, 11, 3.4], [15, 11, 4.9]];
    for (const [bx, by, off] of bubbles) {
      if (Math.sin(phase * 2 + off) > 0.35) dot(bx, by, "g");
    }
    // 熱い白い湯気
    const cols = [6, 11, 15];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 12) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.1) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return mapo_tofu_8bit;
}
]);
