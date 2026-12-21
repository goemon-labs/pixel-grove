window.pixelBatch("2161-8bit",[
function(){
const beefbowl_8bit = (() => {
  // 牛丼　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#1a285a", b: "#364f8c", c: "#d4d9e8", w: "#fffdf5", s: "#b8c6e0",
    h: "#542217", j: "#96482a", o: "#c46d3d", y: "#eab848", g: "#ffeaad"
  };

  // 白飯と薄切り牛肉・黄金色の玉ねぎが乗った藍の縦じま丼
  const bowl = [
    ".....hhjyoohj.....",
    "...cjjoojyyjjoh...",
    "..cwhoyjooojoyjwc.",
    ".cwjooojyoyjooojwc",
    ".ccwwjjohhhjoowwcc",
    ".nbbcnnbbcnnbbcnnb",
    ".nbcbnbcbnbcbnbcbn",
    ".nbcbnbcbnbcbnbcbn",
    "..bcbnbcbnbcbnbcn.",
    "..nbbcnnbbcnnbbcn.",
    "...nbbbbbbbbbbbn..",
    "....nnnnnnnnnnn...",
    "......nbcbcbn.....",
    "......nnnnnnn....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }
    // 肉のたれが光る
    const shine = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const gx = 5 + Math.round(shine * 10);
    dot(gx, 8, "g");
    if (gx + 1 < 17) dot(gx + 1, 7, "y");
    // 細い湯気が上がる
    const cols = [6, 11, 15];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.1) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "w");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "s");
    }
    return canvas;
  };
})();
return beefbowl_8bit;
},
function(){
const ochazuke_8bit = (() => {
  // お茶漬け　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#386058", m: "#669e92", l: "#a8d6c8", k: "#a89678",
    t: "#a0c868", r: "#e2f5bc", w: "#fcfcf4", n: "#1e3024", a: "#e8a83e"
  };

  // 青磁の浅い茶わん・薄緑のお茶・山形の白飯と刻みのり
  const bowl = [
    "......wwwwww......",
    "....wwwnntwwww....",
    "...wwwnwwnnwnww...",
    "..llwtwwnnwwtwll..",
    ".lttttwwwwwwttttl.",
    ".lmttttttttttttml.",
    ".dmmttttttttttmmd.",
    ".dmmllttttttllmmm.",
    "..dmmmllllllmmmd..",
    "...ddmmmmmmmmdd...",
    "....dddddddddd....",
    "......kkkkkk......",
    "......kdkkdk......"
  ];

  const arare = [
    [5, 10, 0.0], [7, 11, 1.8], [14, 11, 3.2], [16, 10, 4.7]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j, row[i]);
    }
    // お茶の波紋
    const rip = (t % 24) / 24;
    const rx = Math.round(2 + rip * 4);
    dot(10 - rx, 11, "r");
    dot(11 + rx, 11, "r");
    if (rip > 0.35 && rip < 0.85) {
      dot(9, 12, "r");
      dot(12, 12, "r");
    }
    // 小さなあられが浮き沈みする
    for (let i = 0; i < arare.length; i++) {
      const [ax, ay, p] = arare[i];
      const bob = Math.sin(phase * 2 + p) > 0.35 ? -1 : 0;
      dot(ax, ay + bob, "a");
    }
    return canvas;
  };
})();
return ochazuke_8bit;
},
function(){
const yakisoba_8bit = (() => {
  // 焼きそば　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#8692ae", q: "#ccd4e8", w: "#f8f9fc", s: "#b8c8e2",
    h: "#4d2014", j: "#964e24", o: "#d4823c", i: "#ffe8aa",
    g: "#82c430", c: "#ec6c1e"
  };

  // 白いだ円皿のソース焼きそば（麺・キャベツ・にんじん）
  const dish = [
    "......ojgooh......",
    "....oohojocohh....",
    "...ojjoojhojjoh...",
    "..ohojgojoojggoh..",
    ".oocojhohojcojjoh.",
    "wwhohjooojoojohhww",
    "wwqhhjjjggooojjqww",
    ".qqqqhhjjjjhhqqqq.",
    "..qqqqqwwwwqqqqq..",
    "...pppppppppppp...",
    ".....pppppppp....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let j = 0; j < dish.length; j++) {
      const row = dish[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }
    // ソースの照りが移る
    const shine = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const gx = 5 + Math.round(shine * 11);
    dot(gx, 11, "i");
    if (gx + 1 < 18) dot(gx + 1, 10, "o");
    // 湯気が立ち上がる
    const cols = [6, 11, 15];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 12) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.2) > 0 ? 1 : 0);
      const sy = 7 - shift;
      dot(sx, sy, "w");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "s");
      if (sy - 2 >= 2 && shift > 0) dot(sx, sy - 2, "s");
    }
    return canvas;
  };
})();
return yakisoba_8bit;
},
function(){
const sashimi_8bit = (() => {
  // 刺身　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#5a1020", r: "#9c1c30", m: "#d8343e", l: "#f05a5a",
    p: "#ffa8a4", u: "#ffd8d2", w: "#fffcfa"
  };

  // 右上がりの厚い赤身の刺身（淡い筋と濃い側面）
  const cols = [
    { y: 10, top: "lmpmd",   side: "rrd" },
    { y: 9,  top: "llmmpm",  side: "rrd" },
    { y: 8,  top: "lmmpmm",  side: "rrd" },
    { y: 8,  top: "lmmmmm",  side: "rrd" },
    { y: 7,  top: "lmpmlm",  side: "rrd" },
    { y: 7,  top: "lmmpmm",  side: "rrd" },
    { y: 6,  top: "llmmpm",  side: "rrd" },
    { y: 6,  top: "lmmmmm",  side: "rrd" },
    { y: 5,  top: "lmpmlm",  side: "rrd" },
    { y: 5,  top: "lmmpmm",  side: "rrd" },
    { y: 4,  top: "llmmpm",  side: "rrd" },
    { y: 4,  top: "lmmmmm",  side: "rrd" },
    { y: 3,  top: "lmpmlm",  side: "rrd" },
    { y: 3,  top: "lmmpmm",  side: "rrd" },
    { y: 3,  top: "mmpmr",   side: "rd" },
    { y: 4,  top: "mmmr",    side: "dd" }
  ];

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const flex = Math.sin(phase);
    const sheenPos = Math.round(((t / 48) * 20) - 2);

    for (let i = 0; i < cols.length; i++) {
      const u = (i / (cols.length - 1)) * 2 - 1;
      const bend = Math.round(flex * (u * u - 0.35) * 1.3);
      const x = 3 + i;
      const col = cols[i];
      const y0 = col.y + bend + 2;
      for (let j = 0; j < col.top.length; j++) {
        let ink = col.top[j];
        if (Math.abs(i - (sheenPos - j)) <= 0 && j < 4) ink = j < 2 ? "w" : "u";
        else if (Math.abs(i - (sheenPos - j)) === 1 && j < 3 && ink !== "p") ink = "l";
        dot(x, y0 + j, ink);
      }
      for (let k = 0; k < col.side.length; k++) {
        dot(x, y0 + col.top.length + k, col.side[k]);
      }
    }
    return canvas;
  };
})();
return sashimi_8bit;
},
function(){
const cornsoup_8bit = (() => {
  // コーンポタージュ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#7c88a6", q: "#bcc6dc", w: "#f9faff", d: "#b87814",
    y: "#f2c232", l: "#ffe86c", c: "#fff4c8", o: "#d68410", k: "#fff28a"
  };

  // 耳付きの白いスープカップと黄色いコーンポタージュ
  const cup = [
    ".....wwwwwwww.....",
    "...wwddddddddww...",
    "..wwddyyyyyyddww..",
    "..wdyyyllllyyydw..",
    "wwqdyyyylyyyyydqww",
    "wsqqyyyyyyyyyyqqsw",
    ".ssqddddddddddqss.",
    "..qwwwwwwwwqqqqq..",
    "..qwwwwwwwwqqqqs..",
    "...qqwwwwwqqqqs...",
    "...sqqwwwwqqqss...",
    "....ssqqqqqqss....",
    ".....ssssssss.....",
    "......ssssss......"
  ];

  // 渦の中心まわりを回る白いクリームの点
  const swirl = [
    [10, 7], [11, 7], [12, 8], [13, 8], [12, 9], [10, 9], [9, 8], [8, 8]
  ];
  const kernels = [
    [7, 8], [14, 9], [9, 10], [13, 7]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    for (let j = 0; j < cup.length; j++) {
      const row = cup[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j, row[i]);
    }
    // とうもろこしの粒
    for (let i = 0; i < kernels.length; i++) {
      const [kx, ky] = kernels[i];
      dot(kx, ky, "k");
      dot(kx, ky + 1, "o");
    }
    // 白いクリームの渦がゆっくり回る
    const head = Math.floor(t / 6) % swirl.length;
    dot(11, 8, "w");
    for (let k = 0; k < 4; k++) {
      const [sx, sy] = swirl[(head + k) % swirl.length];
      dot(sx, sy, k < 2 ? "w" : "c");
    }
    // 小さな泡が出て消える
    const bt = t % 24;
    if (bt >= 4 && bt < 12) dot(8, 9, "w");
    if (bt >= 14 && bt < 20) dot(14, 8, "c");
    return canvas;
  };
})();
return cornsoup_8bit;
},
function(){
const currypan_8bit = (() => {
  // カレーパン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    h: "#683412", j: "#a85c1c", o: "#e08c28", t: "#f8c454",
    f: "#e0c69a", w: "#fff7e2", c: "#4a1d10", m: "#8e421a",
    k: "#eb962e", s: "#c4d2e8"
  };

  // きつね色の粗いパン粉の半身（厚い白いパン生地の断面に濃いカレー）
  const bun = [
    ".....ttoootojj....",
    "...ttoooojoooojh..",
    "..toojjooojojjohh.",
    ".toowwwwwwwwwwojh.",
    ".oowwwccccccwwwjh.",
    "toowwcmkmmmmcwwjhh",
    "ooowwccmmmmccwwjhh",
    "jjoowwwccccwwwjjhh",
    ".jjoowwfoffwwjjhh.",
    "..jjjjjfoofjjjhh..",
    "...jjjjjjjjjjhh..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (let j = 0; j < bun.length; j++) {
      const row = bun[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }
    // カレーの中身がとろりと動く
    const ooze = 0.5 - 0.5 * Math.cos(phase);
    const gx = 9 + Math.round(Math.sin(phase) * 1.5);
    dot(gx, 13, "k");
    dot(10, 16, ooze > 0.4 ? "m" : "f");
    if (ooze > 0.65) dot(10, 17, "k");
    // ひと筋の湯気が上がる
    const shift = Math.floor(t / 12) % 3;
    const sx = 10 + (Math.sin(phase) > 0 ? 1 : 0);
    dot(sx, 7 - shift, "w");
    if (6 - shift >= 2) dot(10, 6 - shift, "s");
    if (5 - shift >= 2) dot(sx, 5 - shift, "s");
    return canvas;
  };
})();
return currypan_8bit;
},
function(){
const scone_8bit = (() => {
  // スコーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4e2614", h: "#9e5a22", o: "#cf8634", t: "#f2be5e",
    b: "#d9ab68", f: "#f5dca6", w: "#fff2ce"
  };

  // 上面はきつね色で平ら、側面に層がある丸いスコーン
  const top = [
    "...ooootooot...",
    ".ootttooooohho.",
    "otttttoooooohho",
    "hooooohhhhhhhho",
    "wffffffffbbbbb.",
    "wffffffbbbbbbh.",
    "hbbbbbbbbbbhhh."
  ];

  const bottom = [
    "dddddttttddddd.",
    "wffffbbbbbbbbh.",
    "wffffffbbbbbhh.",
    ".wffbbbbbbhhh..",
    "..hhbbbbbhhh...",
    "....hhhhhh....."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const open = 0.5 - 0.5 * Math.cos(phase);
    const lift = open > 0.55 ? 2 : open > 0.2 ? 1 : 0;

    // 中央の横割れがほんの少し開く
    if (lift > 0) {
      for (let x = 4; x < 16; x++) dot(x, 11, open > 0.65 && x > 6 && x < 13 ? "f" : "d");
      if (lift > 1) {
        for (let x = 4; x < 16; x++) dot(x, 10, "d");
      }
    }
    paint(bottom, 3, 12);
    paint(top, 3, 5 - lift);
    return canvas;
  };
})();
return scone_8bit;
},
function(){
const brownie_8bit = (() => {
  // ブラウニー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#2c1412", h: "#4d241b", j: "#733a27", o: "#985438",
    t: "#bc724c", i: "#df9e74", f: "#f0caa8"
  };

  // 斜めから見た正方形のチョコブラウニー（しっとり断面と薄い割れ目）
  const base = [
    ".......ooo.......",
    ".....oojddoo.....",
    "...oojjjdojjoo...",
    ".ooojjdjjjjjodhh.",
    "oojjjddjjjjddhhhd",
    "oohjjjddjddjhhdhd",
    "johhdjjjjdjhhhdhd",
    "jhoohhdjjhhhdhhdd",
    "jhjjjohhdhhdhjhdd",
    "jhhjhjjohddhjhddd",
    ".hhjjhjjohhjhhdd.",
    "..hjhjjjohjhddd..",
    "...hhjhjohhddd...",
    "....hhjjohddd....",
    ".....hhjjddd.....",
    "......hhddd......"
  ];

  // 上面の区画（順に光沢が移る）
  const facets = [
    [[8, 4], [9, 4], [7, 5]],
    [[11, 4], [12, 5], [10, 5]],
    [[13, 6], [14, 7], [12, 6]],
    [[10, 7], [11, 7], [9, 8]],
    [[7, 8], [8, 9], [6, 8]],
    [[5, 6], [6, 6], [6, 7]]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 3 + j, row[i]);
    }
    const active = Math.floor(t / 8) % facets.length;
    const prev = (active + facets.length - 1) % facets.length;
    for (const [fx, fy] of facets[prev]) dot(fx, fy, "t");
    const pts = facets[active];
    dot(pts[0][0], pts[0][1], "f");
    dot(pts[1][0], pts[1][1], "i");
    dot(pts[2][0], pts[2][1], "t");
    return canvas;
  };
})();
return brownie_8bit;
},
function(){
const icecreamcup_8bit = (() => {
  // カップアイス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#447298", c: "#6ca2ca", l: "#9ed0ec", p: "#d6f0ff",
    s: "#b09470", f: "#e0cba4", w: "#fff8e4", h: "#755238"
  };

  // 丸くすくった一山のバニラアイス
  const scoop = [
    "....wwwwwff...",
    "..wwwwwwhfff..",
    ".wwwwswwfffff.",
    ".wwfwwswwfffh.",
    "wwwwhwwsfffffs",
    "wwwwswwwwfffss",
    "wwfwwswwfffsss",
    "wfswwsfffssss.",
    ".sssssssssss.."
  ];

  // 淡い水色のひだ付き紙カップ
  const cup = [
    "pplllllccccbb.",
    "pbbblbclbcbbcb",
    ".plbclbclbcbb.",
    ".plbclbclbcbb.",
    ".plbclbclbcbb.",
    "..plblbclbcb..",
    "..plblbclbcb..",
    "..bbbbbbbbbb.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(x0 + i, y0 + j, row[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const melt = 0.5 - 0.5 * Math.cos(t * Math.PI / 24);
    const sink = melt > 0.55 ? 1 : 0;

    paint(cup, 4, 12);
    paint(scoop, 4, 4 + sink);

    // 手前の縁にとろける一筋のバニラ
    const dripLen = 1 + Math.round(melt * 4);
    for (let k = 0; k < dripLen; k++) {
      dot(9, 12 + k, k === dripLen - 1 ? "w" : "f");
      dot(10, 12 + k, "s");
    }
    return canvas;
  };
})();
return icecreamcup_8bit;
},
function(){
const ohagi_8bit = (() => {
  // おはぎ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#421626", h: "#6b263c", m: "#963c54", l: "#c8647c",
    p: "#e898ac", w: "#fcdce6"
  };

  // 丸い俵形の粒あんのおはぎ（煮た小豆の粒とつや）
  const base = [
    "....mmllmhhlm...",
    "..lmmhlmmllmhh..",
    ".lmmpmllmdmllmh.",
    ".mllmmhlmhlmmhd.",
    "mlmmhllmmllmhmd.",
    "mmhlmdmlmhllmmhd",
    "mhlmhlmmlmdmhhhd",
    "dmmhlmmhlmhmmhdd",
    ".dmmhhdmmhhmmdd.",
    "..ddmhhddhhmdd..",
    "...dddddddddd..."
  ];

  const squash = [
    "...mmllmhhlmlm..",
    ".lmmhlmmllmhhmh.",
    "lmmpmllmdmllmhhd",
    "mllmmhlmhlmmhmhd",
    "mlmmhllmmllmhmhd",
    "mmhlmdmlmhllmmhd",
    "dmmhlmmhlmhmmhdd",
    ".dmmhhdmmhhmmdd.",
    "..ddmhhddhhmdd..",
    "...dddddddddd..."
  ];

  // 光沢が順に移る豆の粒
  const beans = [
    [4, 8], [7, 7], [10, 8], [13, 9], [6, 11], [9, 10], [12, 11]
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sq = 0.5 - 0.5 * Math.cos(t * Math.PI / 24);
    const rows = sq > 0.5 ? squash : base;
    const y0 = sq > 0.5 ? 6 : 5;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, y0 + j, row[i]);
    }
    const idx = Math.floor((0.5 + 0.5 * Math.sin(t * Math.PI / 24)) * (beans.length - 1));
    const [bx, by] = beans[idx];
    dot(bx, by + (sq > 0.5 ? 1 : 0), "w");
    dot(bx + 1, by + (sq > 0.5 ? 1 : 0), "p");
    return canvas;
  };
})();
return ohagi_8bit;
}
]);
