window.pixelBatch("2791-8bit",[
function(){
const roast_beef_8bit = (() => {
  // ローストビーフ　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#421c16", d: "#703020",
    v: "#922434", r: "#c23a48", o: "#e45c66", p: "#f8989c",
    s: "#361812", b: "#622e1c", g: "#eac698",
    f: "#205c22", e: "#4aa236", h: "#88da58"
  };

  // 縁がこんがり焼けたルビー色の薄切り牛肉と茶色のソース、緑ハーブ
  const meat = [
    ".....drrvrrrd.....",
    "...dkorrvoorrod...",
    "..dkvroporrroprd..",
    ".dkorrvvssorrrood.",
    "dkorrovsbsooroorod",
    "dkrvvsbbvvbbvvvood",
    "dkvrsvvrorrbsbvokd",
    ".dkkvvooorrroodkk.",
    "..dkkddrrvrrddkk..",
    "....kkkddddkkk...."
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
    const sway = Math.sin(phase) > 0.35 ? 1 : (Math.sin(phase) < -0.35 ? -1 : 0);
    const shineX = 4 + Math.round((t / N) * 10);

    for (let j = 0; j < meat.length; j++) {
      const row = meat[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // ソースにつやが流れる
        if ((ch === "b" || ch === "s") && Math.abs(i - shineX) <= 1) ch = "g";
        dot(1 + i, 6 + j, ch);
      }
    }
    // 緑ハーブがかすかに揺れる
    dot(10 + sway, 4, "h");
    dot(11 + sway, 4, "e");
    dot(9 + sway, 5, "e");
    dot(10 + sway, 5, "f");
    dot(12 + sway, 5, "h");
    return canvas;
  };
})();
return roast_beef_8bit;
},
function(){
const clam_chowder_8bit = (() => {
  // クラムチャウダー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#7a86a6", a: "#a8b2ce", c: "#d4daec", w: "#f6f8fe", q: "#ffffff",
    d: "#bab098", m: "#e4dabe", cream: "#faf4de", p: "#fffdf4",
    k: "#e46c24", t: "#c2a27e", y: "#e2ba6a", e: "#349030",
    u: "#a4bcde", z: "#fafcff"
  };

  // 白い丸ボウルに乳白色の濃厚スープ・あさり・角切り野菜・クラッカー
  const bowl = [
    "...qqqqqwwqqqqc...",
    ".qqdmmmtepppemcc..",
    "qqdmkeeypcppemcca.",
    "qwkmpptpcyyppmca..",
    "qwkmmmepppkpemca..",
    ".qwkdmmmmmmmmcca..",
    ".qqwwwddddddwwcca.",
    "qqqqwwccccaaassss.",
    "qwqwccaaaaassssss.",
    ".wwccaaaaassssss..",
    "..ccaaaaassssss...",
    "...ssassssssss....",
    ".....aasssss......"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = ink === "p" ? palette.p : (ink === "c" ? palette.c : palette[ink]);
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // スープ液面の柔らかい色
        if (ch === "p" && j >= 1 && j <= 5) {
          ctx.fillStyle = palette.cream;
          ctx.fillRect(2 + i, 6 + j, 1, 1);
          continue;
        }
        dot(2 + i, 6 + j, ch);
      }
    }
    // 液面の小さな波打ち
    const wx = 6 + Math.round((0.5 + 0.5 * Math.sin(phase * 2)) * 8);
    ctx.fillStyle = palette.p;
    ctx.fillRect(wx, 9, 2, 1);
    // 白い湯気が昇る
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
return clam_chowder_8bit;
},
function(){
const onion_gratin_soup_8bit = (() => {
  // オニオングラタンスープ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#442216", d: "#6c3822", o: "#985230", h: "#c27648",
    c: "#7a340e", b: "#c26c16", y: "#eeae30", g: "#feda5c", w: "#fff8bc",
    u: "#a4bcde", z: "#fafcff"
  };

  // 茶色い耐熱スープ器にとろけ焼きチーズがとろりと覆う
  const crock = [
    "...ggyyybbbccyy...",
    "..gyygyyyccbbyyc..",
    ".gybwwyyygyybbybc.",
    ".cbyyyccgyyyybccc.",
    "hobybgcycyycybbooh",
    "khoooobcccbbyodkdk",
    ".hooooodddddddokk.",
    ".hooooodddddddokk.",
    "..oooodddddddokk..",
    "..ddooddddddkkkk..",
    "....kkkkkkkkkk...."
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
    const puff = Math.sin(phase) > 0.45 ? 1 : 0;

    for (let j = 0; j < crock.length; j++) {
      const row = crock[j];
      const dy = j < 2 && puff ? -1 : 0;
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j + dy, row[i]);
    }
    // 焼きチーズのつや
    if (Math.sin(phase * 2) > 0) {
      dot(7, 9 - puff, "w");
      dot(8, 9 - puff, "w");
    }
    // 細い湯気が立ち上る
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return onion_gratin_soup_8bit;
},
function(){
const caprese_salad_8bit = (() => {
  // カプレーゼ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#7a1014", b: "#ba1c1c", r: "#ea3026", p: "#ff7260",
    s: "#9aa6c2", a: "#c6d0e4", c: "#f0f2f8", w: "#ffffff",
    f: "#1c5c22", g: "#44a236", l: "#82da58",
    y: "#f6d652", q: "#fffee0"
  };

  // 真っ赤なトマト・真っ白なチーズ・緑バジルを交互に重ねた一皿
  const art = [
    "...lgg............",
    ".rprggfc..........",
    "rprrrcwwcfgg......",
    "brrrwcccawlgf.....",
    ".vbbwcrrrwgfgf....",
    "..vvrrpprwcwwcf...",
    "...vbrrrrwcccawgf.",
    "....vbbbracccrwlgg",
    ".....vvvaarrpprfg.",
    ".......ssvbrrrr...",
    ".........vbbbvv...",
    "..........vvvv...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j, row[i]);
    }
    // オリーブ油のつやが順にきらりと移る
    const glints = [[4, 8], [7, 10], [10, 12], [13, 13], [16, 15]];
    const idx = Math.floor((t / N) * glints.length) % glints.length;
    for (let i = 0; i < glints.length; i++) {
      const [gx, gy] = glints[i];
      dot(gx, gy, i === idx ? "q" : "y");
      if (i === idx) {
        dot(gx - 1, gy, "q"); dot(gx + 1, gy, "q");
        dot(gx, gy - 1, "q"); dot(gx, gy + 1, "q");
      }
    }
    return canvas;
  };
})();
return caprese_salad_8bit;
},
function(){
const quiche_slice_8bit = (() => {
  // キッシュ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#683414", d: "#9a561e", o: "#ce8634", l: "#eeb658", h: "#fcde92",
    e: "#ca9e34", y: "#eeca5c", b: "#fee888", w: "#fff8c6",
    f: "#205822", g: "#449434", p: "#c25260", r: "#ee8892",
    u: "#a4bcde", z: "#fafcff"
  };

  // きつね色のパイ枠に淡黄色の卵生地・緑ほうれん草・桃色ベーコン
  const slice = [
    "............hhod..",
    ".........bbbhodd..",
    ".......bbbgbhodd..",
    ".....bbbrbbpbodd..",
    "...bbbbgbbbggood..",
    ".bbbprbbbbbgbood..",
    "byyybbgbbbbbbodd..",
    "eyyyyyyygbbrbodd..",
    "eyypryyyygfyyodd..",
    ".eyyygfyypryyodd..",
    "..eyyyyyyyyoddk...",
    "...ddoooooddkk....",
    "....kkkkkkdkk....."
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
    const bounce = Math.sin(phase * 2) > 0.6 ? -1 : 0;

    for (let j = 0; j < slice.length; j++) {
      const row = slice[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 7 + j + bounce, row[i]);
    }
    // 卵生地の上面がふわりとつやめく
    if (Math.sin(phase) > 0.1) dot(11, 11 + bounce, "w");
    // 温かい湯気がかすかに立つ
    const cols = [10, 14];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return quiche_slice_8bit;
},
function(){
const nachos_platter_8bit = (() => {
  // ナチョス　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#9c6218", d: "#d0982a", y: "#f4c444", h: "#ffe47c",
    s: "#ac4810", o: "#e27216", g: "#faa42a", w: "#ffe486",
    r: "#ea342a", v: "#a81816",
    f: "#206024", e: "#52b238"
  };

  // 三角トルティーヤチップス山盛りに橙チーズ・赤トマト・緑唐辛子
  const art = [
    ".....h.....h......",
    "....hyk...hyk.....",
    "...hygooggogoh....",
    "..dyyoorrogeoyk...",
    ".hyyyogofeggroyk..",
    "hyyyygorggorggoyh.",
    "dkdyyksoggoosdyyk.",
    ".dkk..kddog..kkdd.",
    "......kddydk......",
    ".......kkkk......."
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
    const drip = Math.round((0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 2);
    const shineX = 5 + Math.round((t / N) * 10);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // チーズの表面がつやめく
        if ((ch === "g" || ch === "o") && j <= 5 && Math.abs(i - shineX) <= 1) ch = "w";
        dot(2 + i, 6 + j, ch);
      }
    }
    // 上のとろけたチーズがゆっくり垂れる
    for (let k = 0; k < drip; k++) {
      dot(10, 12 + k, k === drip - 1 ? "w" : "g");
      dot(11, 12 + k, "s");
    }
    if (drip < 2) {
      dot(7, 12 + drip, "g");
    }
    return canvas;
  };
})();
return nachos_platter_8bit;
},
function(){
const borscht_soup_8bit = (() => {
  // ボルシチ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#7a86a6", a: "#a8b2ce", c: "#d4daec", w: "#f6f8fe", q: "#ffffff",
    k: "#4c0c22", d: "#861234", r: "#ba1c48", o: "#e03a62",
    m: "#babace", p: "#eeeef8",
    e: "#4eb23e", l: "#8ee062",
    u: "#a4bcde", z: "#fafcff"
  };

  // 白いボウルに深い紅色のビーツスープ・白いサワークリーム・緑ハーブ
  const bowl = [
    "...qqqqqwwqqqqc...",
    ".qqkddrrrrrrdkcc..",
    "qqkdrrroorrrrdcca.",
    "qwkdrorrrerorrkca.",
    "qwkdrrorrlrrrrkca.",
    ".qwkdrrrorrrdkca..",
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
    const wide = Math.sin(phase - Math.PI / 2) > 0.25 ? 1 : 0;

    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }
    // 中央のサワークリームの輪がゆっくり広がって戻る
    for (let x = 9 - wide; x <= 12 + wide; x++) {
      dot(x, 9, x === 9 - wide || x === 12 + wide ? "m" : "q");
      dot(x, 10, x === 9 - wide || x === 12 + wide ? "m" : "p");
    }
    // 緑ハーブをサワークリームの上へ
    dot(10, 9, "e"); dot(11, 8, "l"); dot(12, 9, "e");
    // 細い湯気が昇る
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return borscht_soup_8bit;
},
function(){
const prosciutto_plate_8bit = (() => {
  // 生ハム盛り合わせ　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#862636", r: "#b84252", p: "#e06c78", l: "#f69ea6", c: "#fce8e0", w: "#fffcfa"
  };

  // 薄い薔薇色に白い脂の筋が入った波打つ生ハムが幾枚も重なる
  const art = [
    "......ccclllc.....",
    "....ccppcllcpcc...",
    "...clppddlpplcld..",
    "..ccppldcppplpprd.",
    ".clppprdllpppcprd.",
    "cllpcpddcppcprprrd",
    "drppcprdcllppprrrd",
    "drrppprrdcrppprrrd",
    ".ddrrrd..ddrrrd...",
    "...ddd.....ddd...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shineX = 3 + Math.round((t / N) * 12);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 波打つ縁に沿ってしっとりした光沢がゆっくり流れる
        if ((ch === "l" || ch === "c") && Math.abs(i - shineX) <= 1 && j <= 6) ch = "w";
        dot(1 + i, 6 + j, ch);
      }
    }
    return canvas;
  };
})();
return prosciutto_plate_8bit;
},
function(){
const mussels_pot_8bit = (() => {
  // ムール貝のワイン蒸し　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#20202a", d: "#363846", m: "#565a6c", h: "#82889e",
    e: "#ba8e2a", y: "#eec44a", g: "#fff2a8",
    b: "#181c2e", n: "#303856", s: "#627298",
    o: "#ff922e", p: "#ffd078",
    f: "#52b63e",
    u: "#a4bcde", z: "#fafcff"
  };

  // 黒い浅鍋いっぱいの黒貝・橙色の身・緑パセリ・底の黄金スープ
  const pot = [
    "...hhhhhsnshhhh...",
    "..hsnbnsopnsbnsh..",
    ".hsyfopnbbnpofssh.",
    "hhsnopnbsoobnposhm",
    "m.hnbopnbefnopbn.k",
    ".hmyybbnnsbbnyymkk",
    "..mmdookkoooddkk..",
    "...kddmmmmmddkk...",
    ".....kkkkkkkk....."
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
    for (let j = 0; j < pot.length; j++) {
      const row = pot[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 9 + j, row[i]);
    }
    // 底の黄金スープがきらりとつやめく
    if (Math.sin(phase * 2) > 0.1) dot(7, 14, "g");
    else dot(14, 14, "g");
    // 貝の身のつや
    if (Math.cos(phase * 2) > 0.2) dot(10, 10, "p");
    // 貝の間から白い湯気が立ち上る
    const cols = [6, 11, 15];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 12) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.1) > 0 ? 1 : 0);
      const sy = 7 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return mussels_pot_8bit;
},
function(){
const katsudon_bowl_8bit = (() => {
  // かつ丼　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#181e38", d: "#2a3660", m: "#44568e", h: "#748ec6", a: "#c09844",
    w: "#f6f6f2", s: "#c2c6d4",
    b: "#683012", r: "#9e541c", o: "#d4862e",
    y: "#ce9218", e: "#f4c634", g: "#ffea6c", p: "#fffce0",
    f: "#226024", l: "#4eb23c", c: "#90e464",
    u: "#a4bcde", z: "#fafcff"
  };

  // 濃い紺の和丼にサクサク衣のとんかつ・とろとろ半熟卵・緑の三つ葉
  const bowl = [
    "....oororooboo....",
    "..woroorccloorrw..",
    ".woeeegglflgegerw.",
    "wgeegggeeefeeegesw",
    "aageeeyeegeeeyggaa",
    "amammmaaaaaammmddk",
    "hmhmmmmddddddddkkk",
    ".hmmmmddddddddkkk.",
    "..mmmddddddddkkk..",
    "...mddddddddkkk...",
    "....kkkkkkkkkk....",
    "......ddddd......."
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
    const shineX = 4 + Math.round((t / N) * 12);

    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 半熟卵がつやつや光って揺れる
        if ((ch === "e" || ch === "g") && j >= 2 && j <= 4 && Math.abs(i - shineX) <= 1) ch = "p";
        dot(2 + i, 7 + j, ch);
      }
    }
    // 金の丼縁をなめらかにつなげる
    for (let x = 2; x <= 19; x++) {
      dot(x, 12, "a");
    }
    // 温かい白い湯気が立ち上る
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
return katsudon_bowl_8bit;
}
]);
