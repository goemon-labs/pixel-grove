window.pixelBatch("3361-8bit",[
function(){
const rustmonster_8bit = (() => {
  // 鉄食い虫ラストモンスター　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c0e10", k: "#521e16", b: "#86341e", r: "#ba522a", h: "#e27e44",
    f: "#ce985c", a: "#f8c082", e: "#f6d648"
  };

  // 右向きに立つコンパクトな甲殻胴体（占有率83%前後）
  const body = [
    "..hhrrhhrr..",
    ".hrbhrbhrbh.",
    "hrrbhrbhrbhh",
    "rbbkbbbkbbre",
    ".kkbbbbbbkkr",
    "..kk....kk.."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.sin(ph * 4) > 0.35 ? -1 : 0;
    const sx = Math.round(Math.sin(ph * 2) * 0.5);
    const tw1 = Math.round(Math.sin(ph * 6) * 0.7);
    const tw2 = Math.round(Math.sin(ph * 6 + 1.7) * 0.7);

    // 左へ伸びる長い尾と平たい先端
    const ty = 13 + bob;
    dot(6 + sx, ty, "r"); dot(5 + sx, ty, "h"); dot(4 + sx, ty, "r");
    dot(3 + sx, ty + 1, "b"); dot(2 + sx, ty + 1, "r"); dot(2 + sx, ty, "h");
    dot(2 + sx, ty + 2, "k"); dot(3 + sx, ty + 2, "k");

    // 4本脚
    const lx = [7, 9, 13, 15];
    for (let i = 0; i < 4; i++) {
      const shift = i % 2 === 0 ? sx : 0;
      const back = i === 1 || i === 3;
      const c1 = back ? "k" : "b";
      const c2 = back ? "d" : "k";
      dot(lx[i] + shift, 16, c1);
      dot(lx[i] + shift, 17, c1);
      dot(lx[i] + shift + (i < 2 ? -1 : 1), 18, c2);
    }

    // 甲殻本体
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(6 + sx + i, 10 + bob + j, body[j][i]);
    }

    // 二本の長い羽毛状触角（輪郭の濃い赤茶＋金茶で視認性アップ）
    const a1x = 17 + sx;
    const a1y = 11 + bob;
    dot(a1x, a1y - 1, "b");
    dot(a1x + 1, a1y - 2, "f");
    dot(a1x + 1 + tw1, a1y - 3, "r");
    dot(a1x + 2 + tw1, a1y - 3, "a");
    dot(a1x + 1 + tw1, a1y - 4, "f");

    const a2x = 15 + sx;
    const a2y = 10 + bob;
    dot(a2x, a2y - 1, "b");
    dot(a2x, a2y - 2, "f");
    dot(a2x + tw2, a2y - 3, "r");
    dot(a2x - 1 + tw2, a2y - 3, "a");
    dot(a2x + tw2, a2y - 4, "f");
    return canvas;
  };
})();
return rustmonster_8bit;
},
function(){
const mimicdoor_8bit = (() => {
  // かみつき扉ミミック　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a0e14", m: "#280c16", d: "#402216", w: "#683a22", l: "#92562e", h: "#ba7844",
    i: "#3e4252", s: "#6a7288", a: "#a4aec4",
    t: "#dcd4c2", f: "#fffcf2",
    r: "#d4384e", p: "#ff767e", y: "#ffe048", g: "#fff8b0"
  };

  const doorL = [
    "..sssww",
    ".salllw",
    ".swwwlw",
    "aassssa",
    "swwwlww",
    "swwwlww",
    "swwwlww",
    "swwwlww",
    "aassssa",
    "sdddwdw",
    "sdddwdw",
    "sdddwdw",
    "aassssa",
    "sdddwdw",
    "sdddwdw",
    "ksssssk"
  ];

  const doorR = [
    "wwsss..",
    "wlllas.",
    "wlwwws.",
    "assssaa",
    "wwlwwws",
    "wwlwwws",
    "wwlwwws",
    "wwlwwws",
    "assssaa",
    "wdwddds",
    "wdwddds",
    "wdwddds",
    "assssaa",
    "wdwddds",
    "wdwddds",
    "ksssssk"
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    let gap;
    if (t < 10) gap = 2;
    else if (t < 14) gap = 0;
    else if (t < 20) gap = 1;
    else gap = 2;

    const shift = gap;
    const lx = 5 - shift;
    const rx = 12 + shift;

    // 口の奥
    if (gap > 0) {
      for (let y = 5; y <= 18; y++) {
        for (let x = 12 - shift; x < 12 + shift; x++) dot(x, y, "m");
      }
    }

    // 左右の木製扉
    for (let j = 0; j < doorL.length; j++) {
      for (let i = 0; i < doorL[j].length; i++) dot(lx + i, 4 + j, doorL[j][i]);
      for (let i = 0; i < doorR[j].length; i++) dot(rx + i, 4 + j, doorR[j][i]);
    }

    // 鋭い白い牙
    const toothYs = [6, 9, 12, 15];
    for (const ty of toothYs) {
      dot(lx + 6, ty, "f");
      dot(rx, ty + 1, "f");
      if (gap >= 1) {
        dot(lx + 7, ty, "t");
        dot(rx - 1, ty + 1, "t");
      }
    }

    // くっきり光る黄目
    const eyeC = gap === 0 ? "g" : "y";
    dot(lx + 3, 8, "k"); dot(lx + 4, 8, eyeC); dot(lx + 4, 9, eyeC);
    dot(rx + 2, 8, eyeC); dot(rx + 3, 8, "k"); dot(rx + 2, 9, eyeC);

    // 覗く赤い長い舌
    if (gap >= 1) {
      const tw = Math.round(Math.sin(ph * 4) * 1.0);
      dot(11, 13, "r"); dot(12, 13, "r");
      dot(11 + tw, 14, "p"); dot(12, 14, "r");
      dot(11 + tw, 15, "p"); dot(11 + tw, 16, "r");
      dot(10 + tw, 17, "p"); dot(11 + tw, 17, "r");
    }
    return canvas;
  };
})();
return mimicdoor_8bit;
},
function(){
const kelpie_8bit = (() => {
  // 湖底の魔馬ケルピー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#e2fafc", l: "#8ee0e8", m: "#44aec0",
    d: "#247286", n: "#164456",
    g: "#52ba6c", v: "#26844a", k: "#145230"
  };

  // 右向きに躍動する明快な馬シルエット
  const horse = [
    "..........g.l...",
    ".........gllmm..",
    ".........vllwlem",
    ".........kllmmme",
    "........vkllmd..",
    ".......vkllmmd..",
    "..eeellllllmmd..",
    ".ellmmmmmmmmdd..",
    ".lmmmmmmmmmmdd..",
    ".lmmdd..mm..md.."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 60) + 60) % 60;
    const ph = (t / 60) * Math.PI * 2;
    const rear = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const paw = Math.sin(ph * 4);

    // 左下へ流れる水しぶきの長い尾
    for (let s = 0; s <= 5; s++) {
      const u = s / 5;
      const tx = Math.round(6 - u * 4);
      const ty = Math.round(12 + u * 5 + Math.sin(ph * 2 - u * 3.8) * 1.0);
      dot(tx, ty, u < 0.4 ? "e" : u < 0.75 ? "l" : "m");
      dot(tx + 1, ty, u > 0.7 ? "e" : "d");
    }

    // 後脚
    dot(7, 15, "m"); dot(6, 16, "d"); dot(6, 17, "n"); dot(5, 18, "l");
    dot(9, 15, "d"); dot(9, 16, "d"); dot(10, 17, "n"); dot(10, 18, "n");

    // 前脚（掻くように揺れる）
    const fLift = paw > 0.2 ? -1 : 0;
    dot(15, 15 + rear, "m"); dot(16, 16 + rear, "d"); dot(16, 17 + fLift, "n"); dot(17, 17 + fLift, "l");
    dot(17, 13 + rear, "l"); dot(18, 14 + rear + fLift, "m"); dot(19, 15 + rear + fLift, "n");

    // 馬体
    for (let j = 0; j < horse.length; j++) {
      for (let i = 0; i < horse[j].length; i++) dot(6 + i, 5 + rear + j, horse[j][i]);
    }

    // 輝く白い瞳
    dot(18, 7 + rear, "w");

    // たてがみ先端の波打ち
    const sw = Math.round(Math.sin(ph * 2) * 0.9);
    dot(13 + sw, 5 + rear, "g");
    dot(12 + sw, 6 + rear, "v");
    dot(11 + sw, 8 + rear, "g");
    dot(10 + sw, 9 + rear, "k");
    return canvas;
  };
})();
return kelpie_8bit;
},
function(){
const frostgiant_8bit = (() => {
  // 霜の巨人　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#e0f2ff", l: "#c0f0ff", c: "#62bef4", b: "#2a76ba",
    s: "#acd0f0", m: "#7aa0ce", d: "#4c6c98", k: "#121a2c",
    f: "#a88462", r: "#7a5842", n: "#4a342a"
  };

  const torso = [
    "....dssmm...",
    "...esskskmd.",
    "...ewweeeed.",
    ".sswwwwwwms.",
    "ssmewwweemmd",
    "smdmwwwmdmmd",
    "mmd.www..mmd",
    "mmd.ssmd.mmd",
    "ddd.ssmd.ddd"
  ];

  const legs = [
    "...ffrrffr..",
    "...rrnrrnr..",
    "...ssmd.smd.",
    "...mmdd.mmd.",
    "...ddkk.ddk."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const heave = Math.round(Math.sin(ph * 2) * 0.8);

    // 肩に担いだ氷塊の巨大な戦斧（濃い青で輪郭をくっきり）
    const axy = 4 + heave;
    const axe = [
      "..blc.",
      ".blccb",
      "blccbb",
      "bllcbb",
      ".bcbb.",
      "..r..."
    ];
    for (let j = 0; j < axe.length; j++) {
      for (let i = 0; i < axe[j].length; i++) dot(2 + i, axy + j, axe[j][i]);
    }
    for (let s = 0; s < 5; s++) dot(5 + s, axy + 4 + s, s % 2 ? "r" : "n");

    // 脚と毛皮の腰巻き
    for (let j = 0; j < legs.length; j++) {
      for (let i = 0; i < legs[j].length; i++) dot(5 + i, 15 + j, legs[j][i]);
    }

    // 重厚な上半身と長い白ひげ
    for (let j = 0; j < torso.length; j++) {
      for (let i = 0; i < torso[j].length; i++) dot(6 + i, 6 + heave + j, torso[j][i]);
    }

    // 氷の戦斧からこぼれる冷気粒
    const d1 = (t % 24) / 24;
    const d2 = ((t + 12) % 24) / 24;
    const y1 = 10 + Math.round(d1 * 7);
    const y2 = 9 + Math.round(d2 * 8);
    if (y1 <= 19) dot(3, y1, d1 < 0.5 ? "l" : "b");
    if (y2 <= 19) dot(5, y2, d2 < 0.5 ? "c" : "b");
    return canvas;
  };
})();
return frostgiant_8bit;
},
function(){
const goblinking_8bit = (() => {
  // ゴブリンキング　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#acda66", g: "#7ab43e", m: "#4c802a", d: "#2a4a1c", k: "#16101a",
    r: "#ea423e", c: "#ba1e2a", n: "#72101c",
    l: "#f4c22e", o: "#b8824c", w: "#885630", b: "#52301c"
  };

  const body = [
    "....l.l.l...",
    "....ooooo...",
    "...hgghghh..",
    "...gggkgghh.",
    "...ggggkk...",
    "....ggggm...",
    "...hhggmmm..",
    "..hhgggggmm.",
    "..hggggggmd.",
    "..gggggggmd.",
    "...mmggmmd..",
    "...dmm.mmd.."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.7);
    const capeWave = Math.sin(ph * 2 - 0.7);

    // 棘付きこん棒（少し太く力強く）
    const cy = 3 + bob;
    dot(2, cy, "b"); dot(3, cy, "w"); dot(4, cy, "o");
    dot(2, cy + 1, "b"); dot(3, cy + 1, "o"); dot(4, cy + 1, "w"); dot(5, cy + 1, "b");
    dot(3, cy + 2, "w"); dot(4, cy + 2, "o"); dot(5, cy + 2, "b");
    dot(5, cy + 3, "b"); dot(6, cy + 4, "w"); dot(7, cy + 5, "b");
    dot(1, cy + 1, "o"); dot(5, cy, "l"); dot(6, cy + 2, "o");

    // 揺れる赤いぼろマント
    for (let j = 0; j < 10; j++) {
      const k = j / 9;
      const sw = Math.round(capeWave * k * 1.4);
      const xL = Math.max(2, Math.round(8 - k * 4.5 + sw));
      const xR = Math.round(10 - k * 0.5);
      for (let x = xL; x <= xR; x++) {
        if (j === 9 && (x + t % 2) % 3 === 1) continue;
        dot(x, 10 + bob + j, x === xL ? "r" : x === xR ? "n" : "c");
      }
    }

    // 脚
    dot(10, 19, "m"); dot(11, 19, "d"); dot(10, 20, "d"); dot(11, 20, "d"); dot(12, 20, "k");
    dot(14, 19, "m"); dot(15, 19, "d"); dot(14, 20, "d"); dot(15, 20, "d"); dot(16, 20, "k");

    // 本体
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(6 + i, 6 + bob + j, body[j][i]);
    }
    dot(8, 8 + bob, "h"); dot(7, 8 + bob, "g");
    if (t % 24 < 5) dot(11, 6 + bob, "h");
    return canvas;
  };
})();
return goblinking_8bit;
},
function(){
const frostbrand_8bit = (() => {
  // 氷結の魔剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#f0fcff", l: "#b6ecff", c: "#72c6f8", m: "#3a8ad6", d: "#204a8a",
    s: "#d6e0f2", a: "#929ebc", k: "#4c5672"
  };

  // 右上向きに立つ氷晶の刀身と雪結晶ガード
  const sword = [
    "..............ew",
    ".............elc",
    "............elcm",
    "...........elcm.",
    "..........elcm..",
    ".........elcm...",
    "........elcm....",
    ".......elcm.....",
    "...w..elcm......",
    "...swelcm.......",
    "....ascm.w......",
    "...kasaksw......",
    "....aka.a.......",
    "...ska..........",
    "..sak...........",
    ".sa.............",
    "ea.............."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    // 刀身に沿って舞う冷気粒
    for (let k = 0; k < 3; k++) {
      const life = (t + k * 16) % 48;
      const u = life / 48;
      const mx = Math.round(9 + u * 10 + Math.sin(ph * 2 + k * 2.1) * 1.4);
      const my = Math.round(14 - u * 10 - Math.cos(ph * 2 + k * 1.7) * 1.2);
      if (mx >= 2 && mx <= 21 && my >= 2 && my <= 21) {
        dot(mx, my, life < 18 ? "w" : life < 34 ? "l" : "c");
      }
    }

    // 剣本体
    for (let j = 0; j < sword.length; j++) {
      for (let i = 0; i < sword[j].length; i++) dot(4 + i, 3 + j, sword[j][i]);
    }

    // 柄から切っ先へ滑る白い照り
    const g = Math.floor((t / 48) * 12);
    if (g >= 0 && g <= 9) {
      const gx = 10 + g;
      const gy = 13 - g;
      dot(gx, gy, "w");
      dot(gx + 1, gy, "e");
      if (g >= 8) {
        dot(gx, gy - 1, "w");
        dot(gx + 2, gy - 1, "l");
      }
    }
    return canvas;
  };
})();
return frostbrand_8bit;
},
function(){
const flamebrand_8bit = (() => {
  // 紅蓮の炎剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#fffff2", l: "#fff092", y: "#ffe060", g: "#ffb224",
    o: "#ee5c16", r: "#ac2214", k: "#5e1614", b: "#885212"
  };

  // 右上向きに立つ溶岩紋の刀身と黄金の炎ガード
  const sword = [
    "..............ly",
    ".............lgo",
    "............lygo",
    "...........lgor.",
    "..........lygo..",
    ".........lgor...",
    "........lygo....",
    ".......lgor.....",
    "......lygo......",
    "...g.lgor.......",
    "..ygolyo..g.....",
    "...ogbglygo.....",
    "....bkb.go......",
    "...rkb..........",
    "..krb...........",
    ".gb.............",
    "yg.............."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;

    // 刀身の縁から揺らめく小さな橙の炎
    for (let k = 0; k < 4; k++) {
      const bx = 10 + k * 2;
      const by = 12 - k * 2;
      const side = k % 2 === 0 ? -1 : 1;
      const flick = Math.sin(ph * 4 + k * 1.9);
      const fx = bx + side * 2;
      const fy = by + (side < 0 ? -1 : 1) + (flick > 0.2 ? -1 : 0);
      dot(fx, fy, flick > 0.4 ? "y" : "o");
      if (flick > 0.45) dot(fx, fy - 1, "r");
    }

    // 炎剣本体
    for (let j = 0; j < sword.length; j++) {
      for (let i = 0; i < sword[j].length; i++) dot(4 + i, 4 + j, sword[j][i]);
    }

    // 切っ先から舞い上がる火の粉二粒
    const s1 = (t % 24) / 24;
    const s2 = ((t + 12) % 24) / 24;
    dot(19 + Math.round(Math.sin(s1 * 6) * 1.1), 4 - Math.round(s1 * 2.5), s1 < 0.4 ? "w" : s1 < 0.7 ? "y" : "o");
    dot(20 + Math.round(Math.cos(s2 * 6) * 1.0), 5 - Math.round(s2 * 2.8), s2 < 0.4 ? "l" : s2 < 0.7 ? "g" : "r");
    return canvas;
  };
})();
return flamebrand_8bit;
},
function(){
const thunderblade_8bit = (() => {
  // 雷鳴の魔剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#e8f4ff", s: "#a8c6f0", m: "#607ab8", d: "#303e6c",
    y: "#fff8a4", g: "#ffe052", o: "#e0a824", b: "#8e5c12"
  };

  // 右上向き・稲妻状にうねる蒼銀の刀身と黄金翼ガード
  const sword = [
    "..............ew",
    ".............es.",
    "...........ewsm.",
    "..........esmd..",
    "...........es...",
    ".........ewsm...",
    "........esmd....",
    ".........es.....",
    "...g...ewsm.....",
    "..yg..esmd......",
    "...ogesmd..g....",
    "....bgo..yg.....",
    "...sbo.ogo......",
    "..sbo..o........",
    ".db.............",
    "go..............",
    "yg.............."
  ];

  function dot(x, y, c) {
    if (!c || c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const tipFlash = t >= 20 && t <= 26;

    // 剣本体
    for (let j = 0; j < sword.length; j++) {
      for (let i = 0; i < sword[j].length; i++) dot(4 + i, 4 + j, sword[j][i]);
    }

    // 刀身に沿って走る黄色い細い電撃スパーク
    const u = Math.floor((t / 48) * 12);
    if (u <= 9) {
      const sx = 9 + u;
      const sy = 14 - u;
      dot(sx, sy, "y");
      dot(sx - 1, sy - 1, "g");
      if (u % 2 === 0) dot(sx + 1, sy - 1, "w");
    }

    // 刃先が一瞬白く閃く
    if (tipFlash) {
      dot(19, 4, "w"); dot(20, 4, "w");
      dot(19, 3, "y"); dot(20, 5, "y");
      dot(21, 3, "w"); dot(18, 2, "e");
    }
    return canvas;
  };
})();
return thunderblade_8bit;
},
function(){
const twinblade_8bit = (() => {
  // 双刃のツインブレード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", e: "#eef4ff", s: "#bac4e0", m: "#7a84a6", d: "#424860",
    g: "#eebc3e", o: "#926218",
    r: "#e44e54", c: "#b02434", k: "#621420"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const ang = 0.78 + Math.sin(ph * 2) * 0.08;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sweepR = t < 24 ? 3 + (t / 24) * 8 : -99;
    const sweepL = t >= 24 ? 3 + ((t - 24) / 24) * 8 : -99;

    function plot(u, v, c) {
      const x = Math.round(11.5 + u * sa + v * ca);
      const y = Math.round(11.5 - u * ca + v * sa);
      if (x >= 1 && x <= 22 && y >= 1 && y <= 22) dot(x, y, c);
    }

    // 両端の湾曲した白銀の刃（しっかり厚みを持たせて鋭く）
    for (const sgn of [-1, 1]) {
      for (let k = 2.8; k <= 10.6; k += 0.35) {
        const u = sgn * k;
        const curve = sgn * (k - 2.8) * (k - 2.8) * 0.032;
        const hw = k < 4.8 ? 1.4 : k < 8.4 ? 1.7 - (k - 4.8) * 0.1 : (10.6 - k) * 0.7;
        const shine = sgn > 0 ? Math.abs(k - sweepR) < 1.3 : Math.abs(k - sweepL) < 1.3;
        for (let v = -hw; v <= hw; v += 0.4) {
          let col = v < -0.5 ? "s" : v < 0.2 ? "e" : v < 0.9 ? "m" : "d";
          if (shine) col = "w";
          plot(u, curve + v, col);
        }
      }
      for (let v = -1.8; v <= 1.8; v += 0.4) {
        plot(sgn * 2.5, v, v < 0 ? "g" : "o");
      }
    }

    // 中央の赤い革握り
    for (let u = -2.0; u <= 2.0; u += 0.35) {
      for (let v = -1.1; v <= 1.1; v += 0.4) {
        const wrap = Math.round(u + 4) % 2 === 0;
        plot(u, v, v < 0 ? (wrap ? "r" : "c") : "k");
      }
    }
    return canvas;
  };
})();
return twinblade_8bit;
},
function(){
const whipsword_8bit = (() => {
  // 蛇腹の鞭剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#f8faff", s: "#c2cce8", m: "#7e88aa", d: "#424862",
    l: "#fcde5c", g: "#d69e24", b: "#825212",
    r: "#802c36", k: "#441a24"
  };

  function dot(x, y, c) {
    if (!c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    // 離れてしなやかに波打ち、カチリと一本の真っ直ぐな剣に戻る
    let flex = 0;
    if (t >= 6 && t < 32) flex = Math.sin(((t - 6) / 26) * Math.PI);
    const wavePh = ((t - 6) / 26) * Math.PI * 2;
    const ca = Math.SQRT1_2, sa = Math.SQRT1_2;

    function plot(u, v, c) {
      const x = Math.round(11.5 + u * sa + v * ca);
      const y = Math.round(11.5 - u * ca + v * sa);
      if (x >= 1 && x <= 22 && y >= 1 && y <= 22) dot(x, y, c);
    }

    // ポンメル・柄・黄金ガード
    for (let u = -9.5; u <= -5.5; u += 0.5) {
      plot(u, 0, u < -8.5 ? "l" : "r");
      plot(u, 0.8, u < -8.5 ? "g" : "k");
    }
    for (let v = -2.6; v <= 2.6; v += 0.5) {
      plot(-5, v, Math.abs(v) < 1 ? "l" : v < 0 ? "g" : "b");
    }

    // 銀と金の関節刃（6節）
    const segs = 6;
    for (let s = 0; s < segs; s++) {
      const frac = s / (segs - 1);
      const uCenter = -3.0 + s * (2.0 + flex * 0.55);
      const vOff = s >= 1 ? Math.sin(wavePh - s * 0.9) * flex * (0.6 + frac * 1.9) : 0;
      const hw = s === segs - 1 ? 1.0 : 1.5 - frac * 0.35;
      // 連結の金リング
      if (s > 0 && flex > 0.25) {
        plot(uCenter - 1.15, vOff * 0.85, "g");
      }
      for (let du = -0.7; du <= 0.7; du += 0.5) {
        for (let v = -hw; v <= hw; v += 0.5) {
          let c = v < -0.3 ? "w" : v < 0.4 ? "s" : v < 1.0 ? "m" : "d";
          if (du < -0.4) c = v < 0 ? "l" : "g";
          plot(uCenter + du, vOff + v, c);
        }
      }
    }
    return canvas;
  };
})();
return whipsword_8bit;
}
]);
