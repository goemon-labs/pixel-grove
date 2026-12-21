window.pixelBatch("2771-8bit",[
function(){
const peking_duck_8bit = (() => {
  // 北京ダック　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    v: "#4c1218", p: "#881e22", e: "#c2342e", y: "#e0b24a",
    s: "#b8b8c8", w: "#f4f2ec",
    k: "#3e120c", d: "#702010", r: "#a43614", o: "#d6601e", g: "#ffde94",
    c: "#e4e0d6", a: "#b0b0be", h: "#4ca644",
    u: "#a4bcde", z: "#fafcff"
  };

  // 縁が赤い皿に飴色の鴨肉片と薄い白皮・白髪ねぎ
  const art = [
    "....oorrroorr.....",
    "..ooroooorooorrd..",
    ".eeooooorrrorrood.",
    "eeyororrdororrrdye",
    "epyaaccrrrrkkwwhpp",
    "epyawwccwwwgwwwhpp",
    ".epyawwwswwwwwypp.",
    "..vpyyssssssyyvv..",
    "...vvppppppppvv...",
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
    const shineX = 4 + Math.round((t / N) * 11);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 飴色の皮の表面を熱い脂のつやが流れる
        if ((ch === "o" || ch === "r") && j <= 3 && Math.abs(i - shineX) <= 1) {
          ch = "g";
        }
        dot(2 + i, 8 + j, ch);
      }
    }
    // 細い湯気がふわりと立つ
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
return peking_duck_8bit;
},
function(){
const fresh_spring_roll_8bit = (() => {
  // 生春巻き　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#98a6ba", a: "#c6d2e0", c: "#eaf0f4", w: "#ffffff",
    d: "#9e261a", r: "#da4826", o: "#f87e4e",
    f: "#226024", g: "#449836", l: "#7ece56",
    n: "#d8d6cc", m: "#faf8ee"
  };

  // 半透明の皮に赤い海老・緑の香草・春雨が透ける斜め切りの二切れ
  const roll = [
    ".........wwrroa",
    ".......woorrogs",
    ".....worrogglgs",
    "...wocrlgggmmcs",
    "..cnorggggmmcs.",
    ".mrorlggmmcs...",
    ".mmglggmcs.....",
    "..mflmcss......"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paintRoll(x0, y0, shinePos) {
    for (let j = 0; j < roll.length; j++) {
      const row = roll[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 濡れたライスペーパーのつやがすべる
        if (Math.abs(i - shinePos) <= 1 && j <= 4 && ch !== "s" && ch !== "f") {
          ch = "w";
        }
        dot(x0 + i, y0 + j, ch);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const j1 = Math.sin(phase * 2) > 0.55 ? 1 : 0;
    const j2 = Math.cos(phase * 2) > 0.55 ? 1 : 0;
    const s1 = 4 + Math.round((t / N) * 10);
    const s2 = 4 + Math.round((((t + 20) % N) / N) * 10);

    paintRoll(5, 4 + j1, s1);
    paintRoll(2, 10 + j2, s2);
    return canvas;
  };
})();
return fresh_spring_roll_8bit;
},
function(){
const gapao_rice_8bit = (() => {
  // ガパオライス　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#8498ae", a: "#b0c2d4", c: "#d8e2ec", p: "#f4f8fc",
    r: "#babfd0", w: "#fffdf6",
    k: "#421e12", d: "#70361a", o: "#9e5224", l: "#ce803c", t: "#da3024",
    f: "#226024", g: "#449834", h: "#7aca4c",
    e: "#92561e", y: "#d67e0e", b: "#f8b216", q: "#ffd838", j: "#fff8b8",
    u: "#a4bcde", z: "#fafcff"
  };

  // 白いご飯＋目玉焼き（左）と緑バジル入り濃い茶色の挽肉炒め（右）
  const plate = [
    "...ewwwwwwec......",
    "..ppwjqbwwccc.....",
    ".ppwwybbwwclooaa..",
    "ppwwwrwweododghaa.",
    "pcwwwwwrrkdhhdkas.",
    "pcwrwwwrdkootodcs.",
    "acccrrcckkddhgdas.",
    ".aaacccskkkodkss..",
    "..ssssssassssss...",
    "....sssssssss....."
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
    const jig = Math.sin(phase * 2) > 0.5 ? 1 : 0;

    for (let j = 0; j < plate.length; j++) {
      const row = plate[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 8 + j, row[i]);
    }
    // 丸い黄身がぷるんと小さく揺れる
    dot(7, 9 + jig, "j");
    dot(8, 9 + jig, "q");
    dot(9, 9 + jig, "b");
    dot(7, 10 + jig, "b");
    dot(8, 10 + jig, "b");
    dot(9, 10 + jig, "y");
    // 温かい湯気が細く立ち上る
    const cols = [7, 14];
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
return gapao_rice_8bit;
},
function(){
const stone_bibimbap_8bit = (() => {
  // 石焼ビビンバ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#202028", d: "#363642", m: "#525262", h: "#767688",
    w: "#f6f4e8", s: "#c2c6d2",
    o: "#ee7222", g: "#56ae38", f: "#266222", r: "#d62a1e", n: "#7a1614", b: "#986236",
    y: "#d67e0e", e: "#f8b216", q: "#ffde44", p: "#fffacc",
    u: "#a4bcde", z: "#fafcff"
  };

  // 黒い石鍋に彩りナムル・赤いタレ・中央の丸い卵黄
  const bowl = [
    "...hhhhhmmmhhhh...",
    ".hhsoooggggbbhhh..",
    "hhssoooeggbbrbbhd.",
    "hhwswwnqeernbbrmd.",
    "hmwwwrnrryrrbnrmk.",
    ".hmwwrrrnrnrrrmk..",
    ".hhmmmkkkkkkmmmk..",
    "hhmdddddddddddkkk.",
    "hmhdddddddddddkkk.",
    ".mdddddddddddkkk..",
    "..ddddddddddkkk...",
    "...kkkkkkkkkkk....",
    ".....kkkkkkk......"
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

    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }
    // 中央の黄身がつやつや揺れる
    dot(9, 8 + jig, "p");
    dot(10, 8 + jig, "q");
    dot(11, 8 + jig, "e");
    dot(9, 9 + jig, "e");
    dot(10, 9 + jig, "e");
    dot(11, 9 + jig, "y");
    // 鍋の縁から白い湯気がもくもく
    const cols = [6, 10, 15];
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
return stone_bibimbap_8bit;
},
function(){
const tteokbokki_dish_8bit = (() => {
  // トッポッキ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#62120c", d: "#a42210", r: "#e03e16", o: "#fa722a", g: "#ffd486",
    w: "#fff0e0", c: "#f8ceb8", a: "#d8866c",
    t: "#925e30", y: "#c68c4c", h: "#e8b26c",
    e: "#48a838", l: "#8ee060",
    u: "#a4bcde", z: "#fafcff"
  };

  // 赤橙色のとろみタレに絡む白い餅・三角の練り物・青ねぎ
  const dish = [
    ".....wwrrhhhd.....",
    "...rwwcaohhtydd...",
    "..rwhyycrwcerrrd..",
    ".doyhtrwaacawcrdk.",
    "drwccwrrcwcawwcrdk",
    "drwwarrrlerrwwadkk",
    ".dkwccrwccawccdkk.",
    "..dkkkddrrdddkkk..",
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
    for (let j = 0; j < dish.length; j++) {
      const row = dish[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 9 + j, row[i]);
    }
    // 赤いタレに小さな泡がぷくっと浮く
    const bubbles = [[5, 13, 0], [16, 14, 1.9], [10, 16, 3.4], [12, 10, 4.9]];
    for (const [bx, by, off] of bubbles) {
      if (Math.sin(phase * 2 + off) > 0.3) {
        dot(bx, by, "g");
      }
    }
    // 熱い湯気が立ち上る
    const cols = [7, 11, 15];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 12) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.2) > 0 ? 1 : 0);
      const sy = 7 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return tteokbokki_dish_8bit;
},
function(){
const pad_thai_8bit = (() => {
  // パッタイ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#622e14", r: "#924c20", o: "#c27230", l: "#e4a24c", h: "#fcd686",
    v: "#922016", e: "#ce3e20", s: "#f4703e", p: "#ffd2b2",
    w: "#f8f8f0", n: "#d6b270",
    f: "#226024", g: "#4ca834", c: "#b6e85c",
    u: "#a4bcde", z: "#fafcff"
  };

  // 平たい米麺に赤海老・もやし・砕きナッツ・くし切りライム
  const dish = [
    "....eessoeees.....",
    "...esllwwosssr....",
    "..ollroornollor...",
    ".rloolollrooloor..",
    "orwllorllwroloogf.",
    "oroolrllnoroloccgf",
    ".drlollorllrocgcf.",
    "..ddoorllorrggff..",
    "....dddddddddd...."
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

    for (let j = 0; j < dish.length; j++) {
      const row = dish[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 麺の照りが横へ移る
        if (ch === "l" && Math.abs(i - shineX) <= 1) ch = "h";
        dot(2 + i, 9 + j, ch);
      }
    }
    // 赤海老が交互につやめく
    if (Math.sin(phase * 2) > 0) dot(8, 9, "p");
    else dot(13, 9, "p");
    // 細い湯気
    const cols = [7, 12];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.4) > 0 ? 1 : 0);
      const sy = 7 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return pad_thai_8bit;
},
function(){
const tom_yum_soup_8bit = (() => {
  // トムヤムクン　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#7a86a6", a: "#a8b2ce", c: "#d4daec", w: "#f6f8fe", q: "#ffffff",
    k: "#62140e", d: "#a82612", r: "#e0481a", o: "#f87e2e", g: "#ffd684",
    v: "#921c16", p: "#fa7652", m: "#eee0c6", e: "#52b03e",
    u: "#a4bcde", z: "#fafcff"
  };

  // 白い器に赤橙色の香辛料スープ・丸まった赤海老・きのこ・緑の香草
  const bowl = [
    "...qqqqqwwqqqqc...",
    ".qqkmmorrrerrkcc..",
    "qqkdrrpppppdrkcca.",
    "qwkorpprrprrodca..",
    "qwkdrerrppomrrca..",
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
    for (let j = 0; j < bowl.length; j++) {
      const row = bowl[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }
    // スープ表面が小さく波打ち光る
    const wx = 6 + Math.round((0.5 + 0.5 * Math.sin(phase * 2)) * 8);
    dot(wx, 10, "g");
    if (Math.sin(phase) > 0.2) dot(10, 8, "g");
    // 香り立つ白い湯気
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
return tom_yum_soup_8bit;
},
function(){
const butter_chicken_curry_8bit = (() => {
  // バターチキンカレー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#58627a", a: "#8894ae", c: "#bac6de", l: "#e4ecfa", q: "#ffffff",
    k: "#7e280e", d: "#bc4614", r: "#e86c1c", o: "#f89834", m: "#d87e3e",
    w: "#fcf8f0",
    u: "#a4bcde", z: "#fafcff"
  };

  // 銀の丸鍋に濃い橙色のカレー・鶏肉・白い生クリームの渦模様
  const pot = [
    "....clllllcccca...",
    "..clkdmoorrwrrkca.",
    ".clkoorwwwwwrrkca.",
    ".lkkorwrrrrwromka.",
    "salckdrwrwwrwrrkcs",
    "aclckwrrrrrrwkcass",
    "s.llccaaaaaaasss.s",
    "..clcaaaaaaaasss..",
    "...lcaaaaaassss...",
    "...lcaaaaassss....",
    "....caaaassss.....",
    ".....sssssss......"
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
    const wob = Math.sin(phase) > 0.45 ? 1 : (Math.sin(phase) < -0.45 ? -1 : 0);

    for (let j = 0; j < pot.length; j++) {
      const row = pot[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 7 + j, row[i]);
    }
    // 銀の鍋肌のきらめき
    dot(6, 14, "q"); dot(6, 15, "q");
    // 生クリームの渦がわずかに揺れる
    dot(11 + wob, 10, "w");
    dot(10 + wob, 11, "w");
    // 温かな白い湯気
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.5) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "z");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return butter_chicken_curry_8bit;
},
function(){
const kimchi_dish_8bit = (() => {
  // 白菜キムチ　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#580c0e", d: "#901612", r: "#c62616", o: "#ea4422", g: "#ffc686", w: "#fff6e0",
    c: "#f8decc", a: "#e0a88e",
    f: "#205a20", e: "#449e30", l: "#7ed452"
  };

  // 真っ赤な唐辛子ダレが絡む白菜（白い芯入り）と緑のニラ
  const art = [
    ".....oroolle.....",
    "....ororcrord....",
    "...drlerrrordd...",
    "..oracccrrroord..",
    ".orrcrrrorracrd..",
    "ororrcroorrcrord.",
    "dkrrrerrlerroord.",
    "dkkcracrrdcrrodd.",
    ".dkkrrrorerrkdd..",
    "..dkkddrrdddkk...",
    "....kkkkkkkkk...."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const shineX = 3 + Math.round((t / N) * 11);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 赤いタレの表面を光の筋がゆっくり移る
        if ((ch === "r" || ch === "o") && Math.abs(i - shineX) <= 1 && j <= 6) {
          ch = i === shineX && j <= 3 ? "w" : "g";
        }
        dot(2 + i, 6 + j, ch);
      }
    }
    return canvas;
  };
})();
return kimchi_dish_8bit;
},
function(){
const kebab_sandwich_8bit = (() => {
  // ケバブサンド　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#76421a", d: "#a86c34", o: "#d69e5c", l: "#f0c686", h: "#fce4b2",
    m: "#4c2012", b: "#7e381c", n: "#b0582a",
    g: "#70a834", c: "#b2e262",
    r: "#e8342a", v: "#a61818",
    s: "#b0b6c6", w: "#ffffff",
    u: "#a4bcde", z: "#fafcff"
  };

  // 半円ポケット形の平パンに肉・キャベツ・トマト・白ソース
  const art = [
    "...cgrrbwbnrrc...",
    "..cgrrwnwnwbnrc..",
    ".cgbwnbmwnmbwgrc.",
    "hhllllllllllllood",
    "lloooookooooooodd",
    "loooooooooooodkdd",
    "looooooodoooooddd",
    ".ooooookoooooddd.",
    "..ooodooodooodd..",
    "...dddoodddddd...",
    ".....ddddddd....."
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
    const sheenX = 5 + Math.round((t / N) * 10);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 白ソースがきらりとつやめく
        if (ch === "w" && Math.abs(i - sheenX) <= 2) ch = "w";
        else if (ch === "w") ch = "s";
        dot(3 + i, 7 + j, ch);
      }
    }
    // 肉から細い湯気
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
return kebab_sandwich_8bit;
}
]);
