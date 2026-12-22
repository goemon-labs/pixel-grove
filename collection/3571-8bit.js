window.pixelBatch("3571-8bit",[
function(){
const tropical_water_villa_8bit = (() => {
  // 南国の水上バンガロー 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#885c2a", b: "#ba863e", c: "#e2b258", d: "#f8d480",
    e: "#623e26", f: "#946238", g: "#c08a52",
    w: "#e8ecf4", s: "#b6cee2", k: "#223040",
    u: "#1a6c94", v: "#34a8ce", q: "#86e0f2", h: "#ffffff"
  };

  const villa = [
    ".......dddd.......",
    ".....ddccccdd.....",
    "...ddccbbbbccdd...",
    "..dccbbbbbbaabbd..",
    ".aaabbbbbbaaaaa...",
    "...efwkkkksf......",
    "...efwkkkkwf......",
    "...efwkkkksf......",
    ".ggggggggggggggg..",
    ".eefffffffffffee..",
    "...e...e...e..g...",
    "...e...e...e..gg..",
    "..uvvvqvqvvqvuvgg.",
    ".uuvvqvvvvqvvvvuu.",
    "..uuuuuvvvvuuuuu.."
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

    for (let j = 0; j < villa.length; j++) {
      const row = villa[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }

    // 軒先の白い布カーテンが風に揺らぐ
    dot(7 + (sw > 0 ? 1 : 0), 11, "w");
    dot(12 - (sw < 0 ? 1 : 0), 11, "s");
    if (sw > 0) dot(13, 10, "w");

    // デッキ下の青い水面の波紋
    const rp = (t % 24) / 24;
    if (rp < 0.4) {
      dot(7, 17, "h"); dot(8, 17, "q");
      dot(13, 16, "q");
    } else if (rp < 0.75) {
      dot(6, 17, "q"); dot(9, 17, "h");
      dot(12, 17, "h"); dot(14, 17, "q");
    } else {
      dot(5, 16, "q"); dot(10, 16, "h");
      dot(15, 16, "h");
    }

    return canvas;
  };
})();
return tropical_water_villa_8bit;
},
function(){
const stone_abbey_island_8bit = (() => {
  // 岩山の修道院尖塔 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#3e424e", b: "#5e6272", c: "#828898",
    d: "#888680", e: "#b6b2a8", f: "#e0dcd2",
    r: "#364862", s: "#587092",
    y: "#f4c842", w: "#fff8b2", o: "#ffc656",
    g: "#204a2e", l: "#447e44"
  };

  const abbey = [
    "........y.........",
    "........s.........",
    ".......rsr........",
    ".......rsr........",
    "......feeed.......",
    "......feoed.......",
    ".....sfeefes......",
    "...srffeeeedsr....",
    "...feefoeefedd....",
    "..ffeefeeeededd...",
    "..ccbbbeeedbbaa...",
    ".ccbbblgbbbaabaa..",
    ".cbbbcbbbbaabbaa..",
    ".abbbbbbbaabbbaa..",
    ".aaabbbbbaaaaaaa..",
    "..aaaaaaaaaaaaa..."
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
    const w1 = Math.sin(ph * 3) > -0.1;
    const w2 = Math.cos(ph * 3) > 0.1;

    for (let j = 0; j < abbey.length; j++) {
      const row = abbey[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 3 + j, row[i]);
    }

    // 尖塔頂上の金飾りがきらりと光る
    dot(10, 3, glint ? "w" : "y");
    if (glint) {
      dot(9, 3, "w");
      dot(11, 3, "y");
    }

    // 中腹の小さな窓灯りの瞬き
    dot(10, 8, w1 ? "w" : "o");
    dot(9, 11, w2 ? "o" : "d");
    dot(12, 11, w1 ? "o" : "d");

    return canvas;
  };
})();
return stone_abbey_island_8bit;
},
function(){
const moroccan_riad_gate_8bit = (() => {
  // モロッコのアーチ門邸 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#883e2e", b: "#bc5c3e", c: "#e28458", d: "#f4ae76",
    m: "#1c569e", n: "#3698e0", w: "#e8f2fa",
    k: "#22161e", o: "#ffc646", y: "#fff6ae",
    g: "#1c522c", e: "#3e9240", l: "#7ac858"
  };

  const riad = [
    "...........ll.el...",
    ".........leelggl...",
    "............a......",
    ".d.d.d.d.d.d.d.d.d.",
    ".dcccccccccccccbaa.",
    ".nwnwnwnwnwnwnwnwm.",
    ".dmmmmmmmmmmmmmmmd.",
    ".ccbbccccccccbbcca.",
    ".cbbwcckkkkccwbbaa.",
    ".cbbcckkokkccbcbaa.",
    ".cbccckkoookcccbba.",
    ".cbbbcckkkkccbcbaa.",
    ".cbbccckkkkcccbbba.",
    ".aabbbbkkkkbbbbaaa."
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
    const sw = Math.round(Math.sin(ph));

    for (let j = 0; j < riad.length; j++) {
      const row = riad[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j, row[i]);
    }

    // アーチ奥の吊りランタンが柔らかく明滅
    dot(10, 14, glow ? "y" : "o");
    dot(11, 14, glow ? "o" : "k");
    dot(10, 15, glow ? "o" : "k");
    dot(11, 15, glow ? "y" : "o");

    // 屋上のヤシの葉先が風に揺れる
    dot(11 + sw, 5, "l");
    dot(17 + sw, 6, "e");

    return canvas;
  };
})();
return moroccan_riad_gate_8bit;
},
function(){
const inca_stone_watchpost_8bit = (() => {
  // 石積みの空中遺跡小屋 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#585654", b: "#82807c", c: "#aca8a0", d: "#cec8be",
    e: "#845c2a", f: "#b68640", g: "#e0b25e", h: "#f8d486",
    k: "#201c24", m: "#e2ecf6", w: "#fcfeff", v: "#367638"
  };

  const hut = [
    "........hh........",
    "......hhgghh......",
    "....hhggffgghh....",
    "...hgfffeffgfgh...",
    "..eeffffffffffee..",
    "...dccbccbccbcd...",
    "...cbabckkcbabc...",
    "...cbcbckkcbcbc...",
    "...cababkkbabac...",
    "...cbcbakkbcbac...",
    "...ccbcbkkbcbca...",
    "..vddccbccbccddv..",
    "..aaabbbbbbbbaaa.."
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
    const ph = u * Math.PI * 2;
    const sw = Math.round(Math.sin(ph));

    // 石壁の背後をそっと通り抜ける白い雲霧
    const c1 = Math.round(2 + u * 15);
    dot(c1, 6, "w");
    dot(c1 + 1, 6, "m");
    dot(c1 + 1, 7, "m");
    const c2 = Math.round(2 + ((u + 0.55) % 1) * 14);
    dot(c2, 13, "w");
    dot(c2 + 1, 13, "m");

    for (let j = 0; j < hut.length; j++) {
      const row = hut[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j, row[i]);
    }

    // 茅の軒先が風に小さく揺れる
    if (sw > 0) {
      dot(3, 9, "f");
      dot(18, 9, "e");
    } else if (sw < 0) {
      dot(4, 10, "e");
      dot(17, 9, "f");
    }

    return canvas;
  };
})();
return inca_stone_watchpost_8bit;
},
function(){
const dutch_canal_house_8bit = (() => {
  // 運河沿いの階段破風家 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#742420", b: "#a4362c", c: "#ce523e",
    w: "#e8ecf4", s: "#b0bacc",
    k: "#202638", u: "#4c7698", o: "#ffc648", y: "#fff6ae",
    m: "#363c4a", n: "#666e80",
    g: "#285238", l: "#4e8656"
  };

  const house = [
    ".......wwww.......",
    ".....wwcbbcww.....",
    "...wwccbbbbccww...",
    "..wwcbwookwbcww...",
    "..sbcbwookwbcbs...",
    "..cbcbwwwwwwcbc...",
    "..cbwuwbowbwuwc...",
    "..cbwuwbowbwuwc...",
    "..cbwwwbwwbwwwc...",
    "..cbwoobuuwbooc...",
    "..cbwoobuuwbooc...",
    "..cbwwwbwwbwwwc...",
    "..cbglgbuuwglgc...",
    "..cbgggbuuwgggc...",
    "..aabbbbbbbbbba..."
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
    const hdx = Math.round(Math.sin(ph * 2) * 0.7);
    const l1 = Math.sin(ph) > -0.15;
    const l2 = Math.sin(ph + 2.1) > -0.1;
    const l3 = Math.cos(ph) > 0.1;

    for (let j = 0; j < house.length; j++) {
      const row = house[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 4 + j, row[i]);
    }

    // 最上部の滑車フックがわずかに揺れる
    dot(10, 3, "n");
    dot(11, 3, "m");
    dot(10 + hdx, 4, "m");
    dot(10 + hdx, 5, "n");

    // 窓の暖かな室内灯が点滅
    dot(10, 7, l1 ? "y" : "o");
    dot(11, 7, l1 ? "o" : "u");
    dot(7, 13, l2 ? "y" : "u");
    dot(8, 13, l2 ? "o" : "u");
    dot(14, 13, l3 ? "y" : "o");
    dot(15, 13, l3 ? "o" : "u");

    return canvas;
  };
})();
return dutch_canal_house_8bit;
},
function(){
const glamping_geodesic_dome_8bit = (() => {
  // グランピングドーム 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#bac6da", b: "#e2eaf6", c: "#f8faff", w: "#ffffff", s: "#7a8aa2",
    d: "#623e24", e: "#946238", f: "#c28a52",
    k: "#2e2434", o: "#f4a43a", y: "#ffe47c", z: "#fffacc"
  };

  const dome = [
    ".......cwwc.......",
    ".....csbwwbsc.....",
    "....csbbwwbbsc....",
    "...csbksyyskbsc...",
    "..csbkooyyookbsc..",
    "..csbkooyzyookbsc.",
    "..bsbksyyyyyskbab.",
    "..bsbssoyyyossbab.",
    "..bsbkkkoookkkbab.",
    ".ffffffffffffffff.",
    ".deeeeeeeeeeeeedd.",
    "..ddddffeeeefdddd."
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
    const p1 = Math.sin(ph * 2);
    const p2 = Math.cos(ph * 2);

    for (let j = 0; j < dome.length; j++) {
      const row = dome[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 6 + j, row[i]);
    }

    // ドーム内の暖かな電球灯が段階的に揺らぐ
    dot(10, 11, p1 > 0.35 ? "z" : p1 > -0.25 ? "y" : "o");
    dot(11, 10, p2 > 0.25 ? "z" : p2 > -0.35 ? "y" : "o");
    dot(9, 10, p1 > 0.1 ? "y" : "o");
    dot(10, 12, p2 > 0 ? "y" : "o");
    dot(11, 12, p1 > 0.5 ? "z" : "y");

    // デッキ右端のランタン
    dot(17, 13, p1 > 0.3 ? "z" : p1 > -0.3 ? "y" : "o");
    dot(17, 14, "e");

    return canvas;
  };
})();
return glamping_geodesic_dome_8bit;
},
function(){
const mountain_refuge_hut_8bit = (() => {
  // 山岳避難小屋 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#62605e", b: "#8a8882", c: "#b0aea6",
    d: "#7a4a2a", e: "#aa6e3e", f: "#d4985c",
    r: "#881a1e", s: "#ce302c", q: "#f46652",
    u: "#1a3e76", v: "#3472ba",
    o: "#ffa630", y: "#ffe88a", w: "#e0e6f0"
  };

  const hut = [
    "...........qqq...",
    ".........qqsssr..",
    "......qqqssssr...",
    "...qqqssssssrr...",
    "..rssssssrrr.....",
    "...rffeffffedd...",
    "...rfefooyfedd...",
    "...dfefooyfedd.vv",
    "...dffeffefedd.uv",
    "...dedddfeefdd.u.",
    "...cbcbcbcbcbca..",
    "...aaabababaaaa.."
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
    const glow = Math.sin(ph * 2) > -0.1;

    // 屋根の風見具（細い支柱と回るカップ）
    dot(13, 4, "w");
    dot(13, 5, "w");
    dot(13, 6, "w");
    const arm = Math.round(Math.cos(ph * 3) * 2);
    const lo = Math.min(13 - arm, 13 + arm);
    const hi = Math.max(13 - arm, 13 + arm);
    for (let x = lo; x <= hi; x++) dot(x, 3, "w");
    if (arm !== 0) {
      dot(13 + arm, 3, "c");
      dot(13 - arm, 3, "w");
    } else {
      dot(13, 2, "w");
    }

    for (let j = 0; j < hut.length; j++) {
      const row = hut[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 7 + j, row[i]);
    }

    // 小さな丸窓の安心感のある橙の灯り
    dot(10, 13, glow ? "y" : "o");
    dot(11, 13, glow ? "o" : "y");
    dot(10, 14, glow ? "o" : "y");

    return canvas;
  };
})();
return mountain_refuge_hut_8bit;
},
function(){
const forest_fire_lookout_8bit = (() => {
  // 森林の展望やぐら塔 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#523220", b: "#825230", c: "#b07646",
    d: "#364252", e: "#56667a", f: "#7e90a6",
    u: "#4286b8", v: "#7eccf0", w: "#eafaff",
    r: "#ba2426", s: "#f4483e", q: "#fae8e0", t: "#76706c"
  };

  const tower = [
    ".......feef.......",
    ".....ffeeeeff.....",
    "....dddeeeeddd....",
    "....bvvvuvuvvb....",
    "....bvvuvuvvub....",
    "...cbbbbbbbbbbc...",
    "...abaaabbaaaab...",
    "....cb.b..b.ba....",
    "....ababbababa....",
    "...cb..b..b..ba...",
    "...cbabbbbbabaa...",
    "...cb.b....b.ba...",
    "..cb.b......b.ba..",
    "..tt.t......t.tt.."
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
    const sheenX = 6 + Math.floor((t / N) * 8);

    // 屋根上の赤い吹き流しが風にはためく
    dot(10, 3, "t");
    dot(10, 4, "t");
    const wave = Math.sin(ph * 3) > 0 ? 0 : 1;
    dot(11, 3, "s");
    dot(12, 3 + (wave ? 1 : 0), "q");
    dot(13, 3 + wave, "s");
    dot(14, 3 + (wave ? 1 : 0), "r");

    for (let j = 0; j < tower.length; j++) {
      const row = tower[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // ガラス面を滑る光沢
        const gx = 2 + i;
        const hit = (j === 3 || j === 4) && (ch === "v" || ch === "u") && Math.abs(gx - sheenX) <= 0;
        dot(gx, 5 + j, hit ? "w" : ch);
      }
    }

    return canvas;
  };
})();
return forest_fire_lookout_8bit;
},
function(){
const ice_crystal_hotel_8bit = (() => {
  // 氷のアーチホテル 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#2a66a8", b: "#4c9ee0", c: "#8ad2f8", d: "#cef2ff", w: "#ffffff",
    k: "#183a7e", g: "#52bcff", l: "#a4f0ff"
  };

  const hotel = [
    "......dddcccd......",
    "....ddccccbccdd....",
    "...dccbccbccbccb...",
    "..ccbccbccccbccba..",
    ".ccbccbcbbbcbccbba.",
    ".bbccbcbkkgkcbbaaa.",
    ".bbccbbkgglkgbbaaa.",
    ".abccbkkgllgkbbaaa.",
    ".abbbckkgllgkbbaaa.",
    ".aaaabkkgllgkbaaaa.",
    ".aaaaabkgggkbaaaaa."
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
    const glintX = 3 + Math.floor((t / N) * 16);

    for (let j = 0; j < hotel.length; j++) {
      const row = hotel[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        // 氷壁表面を走るきらめき
        const gx = 2 + i;
        const sparkle = (ch === "d" || ch === "c") && Math.abs((gx + j) - (glintX + 4)) <= 0;
        dot(gx, 6 + j, sparkle ? "w" : ch);
      }
    }

    // 入口奥の淡い青白い照明の脈打ち
    const aura = pulse > 0.35 ? "w" : pulse > -0.2 ? "l" : "g";
    dot(11, 13, aura);
    dot(12, 13, aura);
    dot(11, 14, aura);
    dot(12, 14, pulse > 0.2 ? "l" : "g");
    dot(11, 12, pulse > 0 ? "l" : "g");

    // 頂上の小さな結晶きらめき
    if (pulse > 0.4) dot(10, 6, "w");
    if (pulse < -0.4) dot(15, 8, "w");

    return canvas;
  };
})();
return ice_crystal_hotel_8bit;
},
function(){
const desert_caravanserai_8bit = (() => {
  // 砂漠の隊商宿砦 12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#7e5838", b: "#b08254", c: "#d8ae76", d: "#f4d49e",
    k: "#20181e", t: "#5c3a24",
    u: "#1a5eb2", v: "#429ae8",
    r: "#ea5824", o: "#ffc63e", y: "#fff8b2"
  };

  const fort = [
    "..d.d.d....d.d.d..",
    "..cbba.dddd.cbba..",
    ".d.d.d.d..d.d.d.d.",
    ".cbbadccccccacbba.",
    ".cbbacbbbbbbacbba.",
    ".cbbacbttttbcabba.",
    ".cbbacbkkkkbcabba.",
    ".cbbaabkkkkbabbba.",
    ".cbbabbkkkkbbabba.",
    ".cbbaobkkkkbobbaa.",
    ".abbabtkkkkbtabaa.",
    ".aaabbbkkkkbbbaaa."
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
    const fl = Math.sin(ph * 3) > 0;
    const wave = Math.sin(ph * 2) > 0 ? 0 : 1;

    // 屋根上の青い旗が風になびく
    dot(10, 4, "t");
    dot(10, 5, "t");
    dot(10, 6, "t");
    dot(11, 4, "v");
    dot(12, 4 + wave, "v");
    dot(13, 4 + wave, "u");
    dot(14, 5 - wave, "u");

    for (let j = 0; j < fort.length; j++) {
      const row = fort[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 7 + j, row[i]);
    }

    // 門の両脇の松明火が揺らぐ
    dot(7, 15, fl ? "y" : "o");
    dot(7, 16, fl ? "o" : "r");
    dot(14, 15, fl ? "o" : "y");
    dot(14, 16, fl ? "r" : "o");

    return canvas;
  };
})();
return desert_caravanserai_8bit;
}
]);
