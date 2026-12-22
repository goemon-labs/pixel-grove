window.pixelBatch("3861-8bit",[
function(){
const strelitzia_flower_8bit = (() => {
  // 極楽鳥花　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c5c32", g: "#36944a", l: "#68c260",
    p: "#76264c", m: "#ba3e66",
    O: "#ce4c16", o: "#f8801c", y: "#ffbe3e", Y: "#ffee94",
    B: "#18308e", b: "#2a62e0", s: "#6cb0ff"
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

  const spathe = [
    "gllmmmp...",
    "lgggmmmppp",
    "dggggggggm",
    "dgggggdddd",
    ".dddddd..."
  ];
  const crest = [
    "...Y...y...",
    "..Yy..yo...",
    "..yo.yoO.y.",
    ".yoO.oO.yo.",
    ".oO.yoO.oO.",
    "oO..oO.oO.."
  ];
  const bluePetal = [
    "..sssbbb",
    "ssbbbbBB",
    ".bbBBB.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flex = Math.round(Math.sin(ph) * 0.8);
    const flap = Math.round(Math.sin(ph - 0.5) * 0.8);

    // 緑のしなやかな茎
    for (let y = 12; y <= 19; y++) {
      const f = (19 - y) / 7;
      const sx = 6 - Math.round(f * 0.6) + Math.round(flex * f);
      px(sx, y, "l");
      px(sx + 1, y, "g");
      px(sx + 2, y, "d");
    }

    // 鮮やかな橙色の三枚の咢（とさか状）
    paint(crest, 6 + flex, 3 + flap);
    // 真っ青な矢じり形の花弁（右向き）
    paint(bluePetal, 10 + flex, 8 + Math.round(flap * 0.5));
    // 緑と赤紫の尖った苞
    paint(spathe, 5 + flex, 10);
    // 苞の先端を少し伸ばす
    px(15 + flex, 10, "p"); px(16 + flex, 10, "m");
    px(15 + flex, 11, "d"); px(16 + flex, 11, "p"); px(17 + flex, 11, "p");
    return canvas;
  };
})();
return strelitzia_flower_8bit;
},
function(){
const sundew_plant_8bit = (() => {
  // モウセンゴケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c562c", g: "#368e3c", l: "#6cc04e",
    r: "#90182c", R: "#da2e3e", p: "#ff6c6c",
    a: "#9cdef8", c: "#e0f8ff", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(ph);
    const spIdx = Math.floor((t / N) * 8);
    const cx = 10.5, cy = 10.5;

    // 中央の豊かな緑の葉ロゼット（隙間なくまとめる）
    for (let y = 5; y <= 16; y++) {
      for (let x = 5; x <= 16; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 5.3) continue;
        let col = d < 1.8 ? "l" : (x + y < 20 ? "l" : d > 4.2 ? "d" : "g");
        if (d > 3.0 && (Math.abs(x - cx) < 0.7 || Math.abs(y - cy) < 0.7)) col = "d";
        px(x, y, col);
      }
    }

    // 放射状の真っ赤な繊毛と透明な粘液の露
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI * 0.5;
      const dx = Math.cos(a), dy = Math.sin(a);
      const reach = 7.9 - curl * 0.9;
      for (let r = 4.6; r <= reach - 0.8; r += 0.8) {
        px(cx + dx * r, cy + dy * r, r > 6.2 ? "R" : "r");
      }
      px(cx + dx * (reach - 0.5), cy + dy * (reach - 0.5), "p");
      px(cx + dx * (reach + 0.3), cy + dy * (reach + 0.3), i === spIdx ? "W" : i % 2 === 0 ? "c" : "a");
      // 短い脇繊毛
      const sa = a + 0.36;
      px(cx + Math.cos(sa) * 5.8, cy + Math.sin(sa) * 5.8, "R");
      px(cx + Math.cos(sa) * 6.8, cy + Math.sin(sa) * 6.8, (i + 3) % 8 === spIdx ? "W" : "a");
    }

    // 中心の新芽
    px(10, 10, "l"); px(11, 10, "l"); px(10, 11, "g"); px(11, 11, "d");
    return canvas;
  };
})();
return sundew_plant_8bit;
},
function(){
const protea_flower_8bit = (() => {
  // キングプロテア　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#205834", g: "#3c8e4a", l: "#74c066",
    r: "#92425c", p: "#ce6e88", P: "#f4a4b6", b: "#ffd4de",
    c: "#c2bcc8", w: "#e8e4ec", W: "#fffefc", h: "#ffe8ee"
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

  const center = [
    "...WWW...",
    ".WWwwwWW.",
    "WWwwcwwWW",
    "wwcccccww"
  ];
  const cup = [
    "b.pP...Pp.b",
    ".bPPp.pPPb.",
    ".pPPpppPPp.",
    "..pPrrrPp..",
    "...rrrrr..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const open = Math.sin(ph) > 0.25 ? 1 : 0;
    const glow = Math.sin(ph) > 0.15;

    // 太い茎と硬い緑の葉
    for (let y = 13; y <= 19; y++) {
      px(10, y, "l"); px(11, y, "g"); px(12, y, "d");
    }
    px(9, 15, "l"); px(8, 14, "g"); px(7, 13, "l"); px(8, 15, "d");
    px(13, 15, "g"); px(14, 14, "g"); px(15, 13, "l"); px(14, 15, "d");

    // 奥の尖った桃色の苞葉（王冠）
    px(7, 4, "b"); px(7, 5, "P"); px(8, 6, "p");
    px(10, 3, "b"); px(11, 3, "b"); px(10, 4, "P"); px(11, 4, "P");
    px(14, 4, "b"); px(14, 5, "P"); px(13, 6, "p");

    // 外側の開く桃色苞葉
    px(4 - open, 7, "b"); px(5 - open, 8, "P"); px(6, 9, "p");
    px(17 + open, 7, "b"); px(16 + open, 8, "P"); px(15, 9, "p");

    // 真っ白な綿毛の中心
    paint(center, 6, 5);
    if (glow) {
      px(9, 5, "W"); px(10, 5, "W"); px(11, 5, "h"); px(10, 6, "W");
    }

    // 手前の王冠状の苞葉カップ
    paint(cup, 5, 8);
    // 左下の小苞
    px(5 - open, 10, "P"); px(16 + open, 10, "P");
    return canvas;
  };
})();
return protea_flower_8bit;
},
function(){
const blue_poppy_8bit = (() => {
  // ヒマラヤの青いケシ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#205c30", g: "#3e9244", l: "#74c660",
    b: "#2274cc", m: "#42aef4", s: "#7ed8ff", p: "#c6f4ff",
    o: "#ce7e12", y: "#fac82a", Y: "#fff48e", W: "#ffffff"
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

  const flower = [
    "..pppp...sss..",
    ".pssssm.smmmb.",
    "pssmmmmsmmmmbb",
    ".smmmbYobmmbb.",
    ".bmmbYoYombbb.",
    ".ssmmmYYmmmb..",
    "..smmmbbmmb...",
    "..bmmb..bbb..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;
    const fl = Math.sin(ph * 2) > 0.35 ? 1 : 0;
    const spark = Math.sin(ph + 0.5) > 0.4;

    // 細い緑の茎と小さな葉
    for (let y = 10; y <= 19; y++) {
      const f = (19 - y) / 9;
      const sx = 10 + Math.round(sway * f * f);
      px(sx, y, "l"); px(sx + 1, y, "d");
    }
    const lx = 10 + Math.round(sway * 0.25);
    px(lx - 1, 15, "g"); px(lx - 2, 14, "l"); px(lx - 3, 14, "l");
    px(lx + 2, 16, "g"); px(lx + 3, 15, "g");

    // 透き通るように鮮やかな空色の四枚花弁と黄金色の雄しべ
    const fx = 4 + Math.round(sway);
    paint(flower, fx, 3);
    if (fl) {
      px(fx + 2, 2, "p"); px(fx + 10, 2, "s");
    } else {
      px(fx + 1, 6, "s"); px(fx + 12, 6, "b");
    }
    if (spark) {
      px(fx + 6, 6, "W"); px(fx + 7, 5, "Y");
    }
    return canvas;
  };
})();
return blue_poppy_8bit;
},
function(){
const edelweiss_flower_8bit = (() => {
  // エーデルワイス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#306044", g: "#528c62", l: "#88b88e",
    s: "#b0bacc", m: "#d8e0ee", w: "#f4f6fc", W: "#ffffff",
    o: "#ba8016", y: "#eeba2c", Y: "#ffe86c"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy, silver) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        let ch = rows[j][i];
        if (ch === ".") continue;
        if ((ch === "w" || ch === "m") && Math.abs((ox + i) - silver) < 1.2) ch = "W";
        px(ox + i, oy + j, ch);
      }
    }
  }

  const star = [
    "......ww......",
    ".....wmmw.....",
    ".ww..wmms..ww.",
    ".wmmwwYYwwmms.",
    "..wmmYoYosms..",
    "...smmYYmms...",
    "..wwsmmmswws..",
    ".wmmw.mm.wmms.",
    "wmms..ms..smms",
    ".ss...ss...ss."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.round(Math.sin(ph) * 0.9);
    const silver = 3 + (t / N) * 16;

    // 淡いセージ色の茎と細い葉（岩なし）
    for (let y = 11; y <= 19; y++) {
      const f = (19 - y) / 8;
      const sx = 10 + Math.round(sw * f);
      px(sx, y, "l"); px(sx + 1, y, "g");
    }
    const lx = 10 + Math.round(sw * 0.3);
    px(lx - 1, 15, "l"); px(lx - 2, 14, "l"); px(lx - 3, 13, "g");
    px(lx + 2, 16, "g"); px(lx + 3, 15, "g"); px(lx + 4, 14, "d");
    px(lx - 2, 18, "g"); px(lx - 3, 18, "d");
    px(lx + 2, 18, "d"); px(lx + 3, 17, "g");

    // 真っ白な綿毛の星形苞葉と中央の黄色の小花
    paint(star, 4 + sw, 2, silver);
    return canvas;
  };
})();
return edelweiss_flower_8bit;
},
function(){
const plumeria_flower_8bit = (() => {
  // プルメリア　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#c0c6da", m: "#e4e8f4", W: "#ffffff",
    c: "#fff6c0", y: "#ffde60", g: "#f8b420", a: "#d67a12", h: "#fff294"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.14;
    const warm = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 10.5, cy = 10.5;

    // 5枚の肉厚で丸みのある花弁が風車のように重なる
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI * 0.5 + i * (Math.PI * 2 / 5) + tilt;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let d = 0; d <= 10.6; d += 0.5) {
        for (let w = -4.2; w <= 4.2; w += 0.5) {
          const u = (d - 5.2) / 4.8;
          const v = (w + Math.sin(u * 1.4) * 0.7) / 3.1;
          if (u * u + v * v > 1) continue;
          const x = cx + ca * (d * 0.88) - sa * w;
          const y = cy + sa * (d * 0.88) + ca * w;
          let col = "W";
          if (d < 2.2) col = "a";
          else if (d < 3.6) col = warm > 0.55 ? "h" : "g";
          else if (d < 4.9) col = "y";
          else if (d < 6.1) col = "c";
          else if (u * u + v * v > 0.65 || w > 1.3) col = "s";
          else if (w > 0.4 || d > 8.1) col = "m";
          px(x, y, col);
        }
      }
    }

    // 温かく光る中心の黄金のうず
    px(10, 10, "a"); px(11, 10, warm > 0.5 ? "h" : "g");
    px(10, 11, warm > 0.5 ? "h" : "y"); px(11, 11, "g");
    return canvas;
  };
})();
return plumeria_flower_8bit;
},
function(){
const cosmos_flower_8bit = (() => {
  // コスモス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1e602e", g: "#3c9a44", l: "#74cc60",
    r: "#c2527e", p: "#ee84ac", P: "#ffbad6", w: "#ffe4f0",
    o: "#c68014", y: "#f8c428", Y: "#fff07e"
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

  const head = [
    ".w.PP.PP.w.",
    "wPPpP.PpPpw",
    ".pPPpPpPPp.",
    "..pPYYYPp..",
    ".PPpYoYpPP.",
    "wPPpPypPPpw",
    ".rpPPpPPpr.",
    "..r.rr.rr.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.0;

    // 細く繊細な緑の茎（風に大きくしなる）
    for (let y = 9; y <= 19; y++) {
      const f = (19 - y) / 10;
      const sx = 10 + Math.round(sway * f * f);
      px(sx, y, "l");
      if (y > 14) px(sx + 1, y, "d");
    }
    // 細い羽状の葉
    const lx = 10 + Math.round(sway * 0.25);
    px(lx - 1, 15, "g"); px(lx - 2, 14, "l"); px(lx - 3, 15, "g");
    px(lx + 1, 16, "g"); px(lx + 2, 15, "l"); px(lx + 3, 16, "d");

    // 8枚の淡い桃色の切れ込み花弁と中央の黄色い花芯
    paint(head, 5 + Math.round(sway), 2);
    return canvas;
  };
})();
return cosmos_flower_8bit;
},
function(){
const anthurium_flower_8bit = (() => {
  // アンスリウム　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c5c2e", g: "#3a9842", l: "#74cc60",
    c: "#7a1220", r: "#ba1c2a", R: "#ea3840", p: "#ff7676", s: "#ffe8e8", W: "#ffffff",
    o: "#c28412", y: "#f8c82a", Y: "#fff48a"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const spathe = [
    "..RRp..RRr..",
    ".RpRRR.RRrr.",
    "RpRRRRRRRrrr",
    "RRRRRRRRrrrc",
    "RRRRRRRRrrrc",
    ".RRRRRRrrrc.",
    "..RRRRrrrc..",
    "...RRrrcc...",
    "....rrcc....",
    ".....cc....."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.round(Math.sin(ph) * 0.7);
    const sheen = 3 + (t / N) * 16;

    // 緑の茎（鉢なし）
    for (let y = 13; y <= 19; y++) {
      px(10, y, "l"); px(11, y, "g"); px(12, y, "d");
    }

    // つややかな真っ赤なハート形の仏炎苞
    for (let j = 0; j < spathe.length; j++) {
      const r = spathe[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === ".") continue;
        const x = 5 + i + tilt;
        const y = 5 + j;
        if ((ch === "R" || ch === "p") && Math.abs((x + y) - (sheen + 6)) < 1.2) {
          ch = i < 4 ? "W" : "s";
        }
        px(x, y, ch);
      }
    }

    // 中央から斜め右上へ突き出た鮮やかな黄色の花穂
    const spike = [
      [10, 8, "o"], [11, 7, "y"], [12, 6, "y"], [13, 5, "Y"], [14, 4, "Y"], [15, 3, "y"]
    ];
    for (const [sx, sy, col] of spike) {
      px(sx + tilt, sy, col);
      px(sx + tilt + 1, sy, "o");
    }
    px(15 + tilt, 2, "Y");
    return canvas;
  };
})();
return anthurium_flower_8bit;
},
function(){
const lupine_flower_8bit = (() => {
  // ルピナス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c5a2e", g: "#3a9444", l: "#72c860",
    v: "#363090", b: "#585ad6", p: "#8e98f8", w: "#d6dafc", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;
    const waveY = 16 - (t / N) * 15;

    // 茎と根元の葉（地面なし）
    for (let y = 13; y <= 19; y++) {
      px(10, y, "l"); px(11, y, "g"); px(12, y, "d");
    }
    px(8, 17, "g"); px(7, 16, "l"); px(6, 15, "l");
    px(13, 17, "g"); px(14, 16, "l"); px(15, 15, "d");
    px(9, 18, "d"); px(13, 18, "d");

    // 円錐形の塔のように積み重なる青紫と白の小花
    const rows = [
      [2, 1], [3, 1], [4, 2], [5, 2], [6, 2], [7, 3],
      [8, 3], [9, 3], [10, 4], [11, 4], [12, 4], [13, 3]
    ];
    for (const [y, hw] of rows) {
      const f = (14 - y) / 12;
      const cx = 10.5 + sway * f * f;
      const glow = Math.abs(y - waveY) < 1.3;
      for (let dx = -hw; dx <= hw; dx++) {
        let col = dx < -1 ? "p" : dx > 1 ? "v" : "b";
        if ((y + dx) % 2 === 0 && dx <= 0) col = "w";
        if (y <= 3) col = dx === 0 ? "W" : "w";
        if (glow && (dx <= 0 || y <= 5)) col = "W";
        px(cx + dx, y, col);
      }
    }
    return canvas;
  };
})();
return lupine_flower_8bit;
},
function(){
const glowing_mushroom_8bit = (() => {
  // ヤコウタケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1a7044", s: "#22945c", g: "#34bc60", l: "#68f27c",
    b: "#b0ff9a", w: "#e8ffdc", W: "#fffffa"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function shroom(cx, capY, w, stemH, glow) {
    const hi = glow === 2 ? "W" : glow === 1 ? "w" : "b";
    const mid = glow === 2 ? "b" : glow === 1 ? "l" : "g";
    const edge = glow === 2 ? "l" : "g";
    const gill = glow === 2 ? "b" : glow === 1 ? "g" : "s";
    // 細い柄
    for (let y = capY + 3; y < capY + 3 + stemH; y++) {
      px(cx, y, glow === 2 ? "l" : "g");
      px(cx + 1, y, "d");
    }
    // ふっくら丸い光る傘
    const hw = Math.floor(w / 2);
    for (let dx = -hw + 2; dx <= hw - 2; dx++) px(cx + dx, capY, dx <= 0 ? hi : mid);
    for (let dx = -hw + 1; dx <= hw - 1; dx++) px(cx + dx, capY + 1, dx <= 0 ? hi : mid);
    for (let dx = -hw; dx <= hw; dx++) {
      px(cx + dx, capY + 2, dx < 0 ? mid : edge);
      px(cx + dx, capY + 3, dx === 0 ? "w" : gill);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph);
    const glow = pulse > 0.35 ? 2 : pulse < -0.35 ? 0 : 1;

    // 寄り添う三本のヤコウタケ（木なし）
    shroom(5, 9, 5, 7, glow);
    shroom(16, 11, 5, 5, glow);
    shroom(10, 5, 7, 11, glow);

    // 昇る小さな蛍光粒
    const p1 = 9 - Math.floor(((t % 24) / 24) * 6);
    const p2 = 8 - Math.floor((((t + 12) % 24) / 24) * 5);
    px(4 + Math.round(Math.sin(ph)), p1, glow >= 1 ? "W" : "b");
    px(15 + Math.round(Math.cos(ph)), p2, "b");
    return canvas;
  };
})();
return glowing_mushroom_8bit;
}
]);
