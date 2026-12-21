window.pixelBatch("2781-8bit",[
function(){
const burrito_wrap_8bit = (() => {
  // ブリトー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#88623e", d: "#ba9872", o: "#e0c8a6", c: "#f8ecd4", w: "#fffaee",
    m: "#522614", b: "#864422", n: "#b66634", e: "#3a181e",
    r: "#ea362a", p: "#ffa294", g: "#62ba38", l: "#a4e460", y: "#f6c63e",
    u: "#a4bcde", z: "#fafcff"
  };

  // 焼き色のある白いトルティーヤを斜めに切った断面から肉・豆・赤トマト・緑野菜
  const wrap = [
    "............ccwdd",
    "..........ccwkocd",
    "........ccwkoccdo",
    "......ccwooccood.",
    "....cggoockoodd..",
    "..ccllgccodddd...",
    ".cwrrgbyoodd.....",
    ".cwrmbmmddd......",
    ".cwememndd.......",
    "..cddddo........."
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
    for (let j = 0; j < wrap.length; j++) {
      const row = wrap[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }
    // 断面の具材がつやめく
    if (Math.sin(phase * 2) > 0.1) dot(5, 14, "p");
    else dot(7, 13, "l");
    // 断面から温かな湯気が細く昇る
    const cols = [5, 8];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 6 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return burrito_wrap_8bit;
},
function(){
const seafood_paella_8bit = (() => {
  // パエリア　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#22222c", d: "#3a3a48", m: "#5a5c6c", h: "#868a9e",
    b: "#b07212", o: "#da9e1c", y: "#f8ca30", g: "#ffe872",
    r: "#d63e22", s: "#fc7e4e", p: "#ffe0ca",
    n: "#1c1e2c", a: "#f2882c",
    e: "#3a942c", l: "#ffe844",
    u: "#a4bcde", z: "#fafcff"
  };

  // 両手付きの黒い浅鍋に黄色いサフラン米・赤海老・ムール貝・レモン
  const pan = [
    "...hhhhhnnnhhhh...",
    "..hhyooonaaooyyh..",
    ".hnaoyyyygyyonaah.",
    "hhnnyerrrrerrynnhm",
    "m.hbyyssyllsyybb.k",
    ".hmyoyybyyyboymkk.",
    "..mmdoobbybbddkk..",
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
    const shineX = 5 + Math.round((t / N) * 11);

    for (let j = 0; j < pan.length; j++) {
      const row = pan[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 米と海老がつややかに光る
        if (ch === "y" && Math.abs(i - shineX) <= 1 && j >= 1 && j <= 4) ch = "g";
        dot(2 + i, 9 + j, ch);
      }
    }
    if (Math.sin(phase * 2) > 0) dot(8, 13, "p");
    else dot(13, 13, "p");
    // 鍋の縁から白い湯気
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
return seafood_paella_8bit;
},
function(){
const shrimp_ajillo_8bit = (() => {
  // えびのアヒージョ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4c2414", d: "#7a3e22", o: "#a85c32", h: "#ce804c",
    e: "#a87212", y: "#daa21c", g: "#f8ce38", w: "#fff6ba",
    v: "#921c16", r: "#d63a22", p: "#fa764a",
    c: "#f8e8b6", f: "#348a2c",
    u: "#a4bcde", z: "#fafcff"
  };

  // 茶色の小さな耐熱土鍋に黄金色のオリーブ油・赤海老・にんにく
  const pot = [
    "...hhhhhoohhhh....",
    ".hhgyccgfrrrggoh..",
    "hhgrrppggypprrgoh.",
    "hhgrrgyfcgyyrpgoh.",
    ".hggeyyrrrrryeoh..",
    ".hhooohhoohhhood..",
    "hoooooodddddddokk.",
    "hooooodddddddokkk.",
    ".oooooddddddokkk..",
    "..ddoodddddokkk...",
    "....kkkkkkkkk....."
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
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }
    // 熱い油の表面で細かな泡がぐつぐつ弾ける
    const bubbles = [[6, 10, 0], [11, 11, 1.4], [15, 10, 2.7], [8, 12, 4.1], [14, 12, 5.2]];
    for (const [bx, by, off] of bubbles) {
      if (Math.sin(phase * 3 + off) > 0.25) dot(bx, by, "w");
    }
    // 白い湯気が細く昇る
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.5) > 0 ? 1 : 0);
      const sy = 6 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return shrimp_ajillo_8bit;
},
function(){
const roast_chicken_8bit = (() => {
  // ローストチキン　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#522010", d: "#883a16", r: "#ba5c1e", o: "#e08630", l: "#f8ba56", g: "#ffe8a8",
    s: "#cfc5b6", w: "#fcf8ee",
    f: "#205c22", e: "#449832", h: "#7acc4e",
    u: "#a4bcde", z: "#fafcff"
  };

  // きつね色の丸鶏一羽と白い骨先・緑のハーブ
  const bird = [
    ".....lllloooo.....",
    "...llloolooorrww..",
    "..looloororrrdws..",
    ".oooloorloorrrdd..",
    ".orrkllooolorrrr..",
    ".orllloooroloorwws",
    ".dkkkooororloorsws",
    "..ddkddorrrdrrde..",
    "...kkkkdddrrkhf...",
    ".....kkkkkdkf....."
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
    const shineX = 4 + Math.round((t / N) * 11);

    for (let j = 0; j < bird.length; j++) {
      const row = bird[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // つややかな皮の表面を光沢がゆっくり流れる
        if ((ch === "l" || ch === "o") && j <= 4 && Math.abs(i - shineX) <= 1) ch = "g";
        dot(2 + i, 8 + j, ch);
      }
    }
    // 熱い白い湯気が二筋立ち上る
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.5) > 0 ? 1 : 0);
      const sy = 6 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return roast_chicken_8bit;
},
function(){
const tbone_steak_8bit = (() => {
  // Tボーンステーキ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#341410", d: "#5e241a", r: "#8a3624", o: "#b24c30", h: "#d67248",
    s: "#aea498", c: "#e4ded0", w: "#fffcf4",
    u: "#cea22a", y: "#f4d656", b: "#fff4a4", p: "#ffffe4",
    q: "#a4bcde", z: "#fafcff"
  };

  // 白いT字の骨が通る分厚いステーキ肉・網状の焼き目・バター一片
  const steak = [
    "...dwwwwwwwwwwd...",
    "..rkowcchcckooro..",
    ".rkrroorwororkoro.",
    "rkorohkowcorrokrdd",
    "rkorrookwororkordd",
    ".dkrrorrwororkdkk.",
    ".dkkkorrsrorkddkk.",
    "ddddrkkrsrkddkkkk.",
    ".dddddddddkkkkkk..",
    "..dddkkkkkkkkkk...",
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
    const melt = Math.sin(phase - Math.PI / 2) > 0.35 ? 1 : 0;

    for (let j = 0; j < steak.length; j++) {
      const row = steak[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }
    // 上のバターがわずかに溶けて揺れる
    const by = 10 + melt;
    dot(6, by, "p"); dot(7, by, "b");
    dot(6, by + 1, "y"); dot(7, by + 1, "u");
    if (melt) {
      dot(5, by + 1, "y"); dot(8, by + 1, "u");
    }
    // 熱い肉汁の湯気
    const cols = [7, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.5) > 0 ? 1 : 0);
      const sy = 6 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "q");
    }
    return canvas;
  };
})();
return tbone_steak_8bit;
},
function(){
const cheese_fondue_8bit = (() => {
  // チーズフォンデュ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#581016", d: "#90181c", r: "#c62826", o: "#ea5246", p: "#ffc6be",
    e: "#c08612", y: "#e8b21e", g: "#fcd63a", w: "#fff292",
    s: "#66728a", a: "#bac6da", q: "#f4f8ff",
    b: "#8a4e1e", c: "#d69e4e", l: "#f6d082"
  };

  // 赤い小鍋ととろける黄金チーズ
  const pot = [
    "....pprrroorrr...",
    "..ppreeeywggyer..",
    ".ppeeyggggggyer..",
    "ooorrrooooooddd..",
    "drrpooorrrrdddd..",
    "..pprrrrddddvvv..",
    "..prrrrddddvvvv..",
    "...rrrddddvvvv...",
    "....ddvvvvvvv...."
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
    const lift = Math.round((0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 2);

    // 鍋本体
    for (let j = 0; j < pot.length; j++) {
      const row = pot[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 11 + j, row[i]);
    }
    // 溶けチーズ液面のゆるやかなつや
    const gx = 9 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 5);
    dot(gx, 13, "w");
    // 細く糸を引いて戻るチーズ
    const by = 7 - lift;
    for (let y = by + 3; y <= 13; y++) {
      dot(11, y, y === 10 ? "w" : "g");
      if (y >= 11 || lift === 0) dot(12, y, "y");
    }
    // チーズの絡んだパン片
    const bread = [
      "lccc",
      "lcbb",
      "wgye"
    ];
    for (let j = 0; j < bread.length; j++) {
      for (let i = 0; i < bread[j].length; i++) dot(9 + i, by + j, bread[j][i]);
    }
    // 隙間なくつながる斜めの長いフォークと赤い持ち手
    const shaft = [[12, by], [13, by], [14, by - 1], [15, by - 2], [16, by - 2], [17, by - 3], [18, by - 4]];
    for (let k = 0; k < shaft.length; k++) {
      const [fx, fy] = shaft[k];
      if (fy < 2 || fx > 19) continue;
      if (k >= 5) {
        dot(fx, fy, "r");
        dot(fx, fy + 1, "v");
        if (k === 6 && fx + 1 <= 19) dot(fx + 1, fy, "o");
      } else {
        dot(fx, fy, "q");
        dot(fx, fy + 1, k < 3 ? "s" : "a");
      }
    }
    return canvas;
  };
})();
return cheese_fondue_8bit;
},
function(){
const salmon_carpaccio_8bit = (() => {
  // サーモンカルパッチョ　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#983424", r: "#ce5638", o: "#f0764e", l: "#fe9e72", w: "#ffe0ce",
    f: "#226224", g: "#4ca838", h: "#8ee062",
    y: "#e8ba2e", p: "#fff8c6"
  };

  // サーモン薄切りを丸く花びら状に並べたカルパッチョ（脂の筋・ハーブ・油滴）
  const art = [
    ".....oolwloo.....",
    "...oolrodrowlo...",
    "..orwldolworlrd..",
    ".olwdolhglodlwod.",
    "olwdoohgfgwrolwod",
    "orolwdowhgowrolrd",
    ".dwolrlowldorwld.",
    ".drwlorrldowrlod.",
    "..ddorwrddorodd..",
    "....ddodddodd...."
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
    // 表面のオリーブ油のしずくが順にきらりと光る
    const drops = [[5, 7], [10, 6], [15, 7], [16, 10], [12, 13], [6, 12]];
    const idx = Math.floor((t / N) * drops.length) % drops.length;
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      dot(dx, dy, i === idx ? "p" : "y");
      if (i === idx) {
        dot(dx - 1, dy, "p");
        dot(dx + 1, dy, "p");
        dot(dx, dy - 1, "p");
      }
    }
    return canvas;
  };
})();
return salmon_carpaccio_8bit;
},
function(){
const fish_and_chips_8bit = (() => {
  // フィッシュアンドチップス　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#683410", d: "#9c5618", o: "#ce8626", l: "#f0b644", g: "#ffe280",
    e: "#a46c18", y: "#e2a82e", b: "#fcd656",
    m: "#fade36", w: "#fff8a8",
    u: "#a4bcde", z: "#fafcff"
  };

  // きつね色の大判白身魚フライ・太めの揚げポテト・くし切りレモン
  const art = [
    "...........lloo...",
    "........lllooor...",
    ".....lllooooolrd..",
    "...lllooololoodk..",
    ".lloooolooooddk...",
    ".dooolooooddkk....",
    "..ddooooddkooyeb..",
    "..bbeekkkooyebmwm.",
    ".beeybbeeyebmmmmw.",
    ".eybbeeyebeeemmm..",
    "...eeeyebe........"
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
    const shineX = 3 + Math.round((t / N) * 12);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 揚げ色がかりっと光る
        if ((ch === "l" || ch === "o") && j <= 5 && Math.abs(i - shineX) <= 1) ch = "g";
        dot(2 + i, 8 + j, ch);
      }
    }
    // 細かな湯気
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 6 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return fish_and_chips_8bit;
},
function(){
const carbonara_pasta_8bit = (() => {
  // カルボナーラ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#222a44", d: "#364266", m: "#586a98", h: "#8a9cc8",
    s: "#b0985e", c: "#dcc680", w: "#f8e8a8", q: "#fffade",
    b: "#742a22", r: "#ba4c3e", p: "#261e20",
    y: "#d67c0e", e: "#f8b216", g: "#ffde44", j: "#ffface",
    u: "#a4bcde", z: "#fafcff"
  };

  // 濃い紺皿がクリーム麺を引き立て、角切りベーコン・黒こしょう・丸い卵黄
  const dish = [
    "...hhhhhmmmhhhh...",
    ".hhdswcqrwcpqwsdh.",
    "hhdswqcwsqwscqwsm.",
    "hhdcwcrswbgecspsmh",
    "hmdcsqwpqbyyqwqrmh",
    ".mdswcrwsssqwcrdm.",
    ".mmdsswwwwwwssdmm.",
    "..mmddssssssddmm..",
    "...vvddddddddvv...",
    ".....vvvvvvvv....."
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
    const jig = Math.sin(phase * 2) > 0.55 ? 1 : 0;

    for (let j = 0; j < dish.length; j++) {
      const row = dish[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }
    // 中央の卵黄がぷるんと小さく揺れる
    dot(10, 10 + jig, "j");
    dot(11, 10 + jig, "g");
    dot(12, 10 + jig, "e");
    dot(10, 11 + jig, "e");
    dot(11, 11 + jig, "e");
    dot(12, 11 + jig, "y");
    // 温かな湯気
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 6 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return carbonara_pasta_8bit;
},
function(){
const margherita_pizza_8bit = (() => {
  // マルゲリータピザ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#582a12", d: "#924c1c", o: "#c67a30", l: "#eaaa52", h: "#fcd686",
    v: "#8a1612", r: "#ce281c", p: "#ec482e",
    s: "#c4c6d0", w: "#f4f0e4", q: "#fffff8",
    f: "#1c5c22", g: "#429e34", e: "#7ad452",
    u: "#a4bcde", z: "#fafcff"
  };

  // 香ばしい丸い焼き目のピザに赤トマトソース・白チーズ・緑バジル
  const pizza = [
    "....llhhhhlloo....",
    "..llooovggvooolo..",
    ".loorrwwrrwwrrrod.",
    "loowqrpgrrgepwrood",
    "loorwrrgwwfrwrrood",
    "ooorrrwwrrwwrrrood",
    ".odrrroprrrrorrdk.",
    ".kddooooooooooddk.",
    "..kkdddddddddkkk..",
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
    const shineX = 4 + Math.round((t / N) * 12);

    for (let j = 0; j < pizza.length; j++) {
      const row = pizza[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // とろけたチーズの表面がつやめく
        if (ch === "w" && Math.abs(i - shineX) <= 1) ch = "q";
        dot(2 + i, 8 + j, ch);
      }
    }
    // 中央から白い湯気がふわりと昇る
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 6 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return margherita_pizza_8bit;
}
]);
