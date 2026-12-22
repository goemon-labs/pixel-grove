window.pixelBatch("3961-8bit",[
function(){
const empanada_pie_8bit = (() => {
  // エンパナーダ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#883e16", s: "#ba6222", m: "#e08e38", l: "#f4ba5c",
    h: "#ffe098", g: "#fff8dc", e: "#e4ecf6", w: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, r[i]);
    }
  }

  // 奥左の半月エンパナーダ（縄編み縁つき）
  const backPie = [
    "...d.l.d...",
    "..lsmhmdl..",
    ".dshhllmsd.",
    "dlhllmmmmsl",
    "dmllmmmmmmd",
    "dmmmmmmsssd",
    ".dssssdd...",
    "..dddd....."
  ];
  // 手前右の半月エンパナーダ
  const frontPie = [
    "....d.l.d...",
    "..dlsmhmdl..",
    ".dshhllmsdl.",
    "dlhllmmmmsd.",
    "dmlhllmmmsld",
    "dmmmmmmssmsd",
    "dsmmmmssddd.",
    ".dssssddd...",
    "..ddddd....."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    paint(backPie, 2, 7);
    paint(frontPie, 8, 10);

    // 卵塗りのつやめき
    if (Math.sin(ph) > 0.35) {
      px(11, 13, "g"); px(12, 13, "g");
      px(5, 9, "g");
    } else {
      px(11, 13, "h"); px(5, 9, "h");
    }

    // 細く立ち上る白い湯気
    const cfgs = [[6, 6, 0], [13, 8, 0.45]];
    for (const [bx, by, off] of cfgs) {
      for (let i = 0; i < 4; i++) {
        const p = ((t / N) + off + i * 0.22) % 1;
        const y = by - i;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, i >= 3 ? "e" : "w");
      }
    }
    return canvas;
  };
})();
return empanada_pie_8bit;
},
function(){
const eggs_benedict_8bit = (() => {
  // エッグベネディクト 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    M: "#8a481c", m: "#c27a38", c: "#e8b672",
    H: "#b84856", h: "#e87c86", p: "#fcb6b6",
    e: "#d6deec", w: "#ffffff",
    O: "#c67c12", o: "#f4b224", y: "#ffde58", g: "#fff6ae",
    D: "#227430", G: "#52b844"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, r[i]);
    }
  }

  // イングリッシュマフィン + 桃色ハム
  const base = [
    "...ppppppphhhhHH...",
    "..ppphhhhhhhhhHH...",
    "..HHhhhhhhhHhhHH...",
    "...cmmmmmmmmmmMM...",
    "...cmMmMMmmMMmmM...",
    "...cmMmMMmmMMmMM...",
    "....MMMMmMMMMMM...."
  ];

  // ぷるぷるのポーチドエッグ + 黄金色のソース + 緑ハーブ
  const eggTop = [
    ".....yyyyyoooO.....",
    "...yygyyyGoooOO....",
    "..yyyyyyooGoooOO...",
    "..wwyDyooyyooOOw...",
    ".wwwoywooyoooOwwwe.",
    ".wwwwwwwoOowwwwwwe.",
    "..wwwwwwwwwwwwwwe..",
    "...eeeeeeeeeeeee..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const jx = Math.round(Math.sin(ph) * 0.7);
    const jy = Math.round(Math.sin(ph * 2) * 0.6);

    paint(base, 1, 11);
    paint(eggTop, 1 + jx, 4 + jy);

    // ソースの上を滑る光沢
    const sx = 6 + Math.round((t / N) * 8) + jx;
    px(sx, 5 + jy, "w");
    px(sx + 1, 5 + jy, "g");
    return canvas;
  };
})();
return eggs_benedict_8bit;
},
function(){
const acai_bowl_8bit = (() => {
  // アサイーボウル 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e4f0", g: "#b0bad0",
    P: "#441a62", p: "#702e92", l: "#9c52ba",
    b: "#fae8b2", n: "#d6b26c",
    R: "#c61c34", r: "#f44454", k: "#ffc6ca",
    U: "#243480", u: "#4c70ce",
    O: "#ac7022", o: "#e8b044",
    m: "#daeeff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, r[i]);
    }
  }

  const bowl = [
    "...wwwwwwwwwwww...",
    ".wwPPpprkrppuUPww.",
    "wwOoPuuPrrPpbbbwsw",
    "wOobPPrrkrPnbbnnsw",
    "wOOoPuurRppbbbnssw",
    ".wwOOpRRrppnnbnsw.",
    "..wwwwwsssssssgw..",
    "...wwwwsssssggg...",
    "....wwssssgggg....",
    ".....ssgggggg.....",
    "......gggggg......"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    paint(bowl, 2, 7);

    // 果物のつやのきらめき
    const sp = Math.floor(t / 16) % 3;
    const pts = [[10, 9], [14, 10], [6, 9]];
    const [sx, sy] = pts[sp];
    if (t % 16 < 8) {
      px(sx, sy, "w");
      if (t % 16 >= 2 && t % 16 <= 5) {
        px(sx - 1, sy, "m"); px(sx + 1, sy, "m");
        px(sx, sy - 1, "m"); px(sx, sy + 1, "m");
      }
    }

    // 淡い冷気がふわりと揺れる
    for (let i = 0; i < 2; i++) {
      const u = ((t / N) + i * 0.5) % 1;
      const my = Math.round(6 - u * 4);
      const mx = Math.round(7 + i * 7 + Math.sin(ph + i * 2.5) * 1.1);
      if (my >= 2) {
        px(mx, my, "m");
        px(mx + 1, my, "w");
      }
    }
    return canvas;
  };
})();
return acai_bowl_8bit;
},
function(){
const poke_bowl_8bit = (() => {
  // ハワイアンポキボウル 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e6f0", g: "#acb8cc",
    o: "#f4803e", O: "#ffb27e", D: "#c24822",
    R: "#a41a2e", r: "#e23444", k: "#ff7c80",
    a: "#5ea63a", l: "#a2de56", e: "#3e802a",
    z: "#f8eaba"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, r[i]);
    }
  }

  const bowl = [
    ".....ooOrrkll.....",
    "...oooODrrRllaa...",
    "..oOowwRrRkwlaae..",
    ".woowwDrrRkalllsw.",
    "woOODrrkRllalelesw",
    "wDDwlerrRelaeeegsw",
    ".wwsssswsssssssgg.",
    "..wwwsssssssgggg..",
    "...wwsssssggggg...",
    "....sssggggggg....",
    ".....gggggggg....."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    paint(bowl, 2, 6);

    // 白ごま点在
    const seeds = [[5, 8], [8, 7], [11, 7], [13, 8], [6, 10], [10, 9], [14, 10]];
    for (const [sx, sy] of seeds) px(sx, sy, "z");

    // 漬け魚の上をゆっくり渡る淡い光沢
    const sheenX = 4 + Math.round((t / N) * 14);
    if (sheenX >= 4 && sheenX <= 16) {
      px(sheenX, 7, "w");
      if (sheenX <= 15) px(sheenX + 1, 8, "w");
    }
    return canvas;
  };
})();
return poke_bowl_8bit;
},
function(){
const banh_mi_8bit = (() => {
  // バインミー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#884418", b: "#c2722c", l: "#eaae58", h: "#ffe094", g: "#fffce8",
    p: "#762a16", P: "#b04c2a",
    o: "#f47a2a", w: "#f8f4e8",
    G: "#2a7626", c: "#52b038", e: "#92de5c"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  // 斜め向きのバインミー（左下〜右上）
  const body = [
    "..............hhl..",
    "............hhldbl.",
    "..........hhllbbbd.",
    "........hhllbdblbpd",
    "......hhlldblbpoPbd",
    ".....hllblbbpwcpbbd",
    "....hlldblboGepbbd.",
    "...hllbbboPcpbbbd..",
    "..hlbllwcpbbbbbdd..",
    ".hlblwoPebbbbddd...",
    ".hblpPbbbbbddd.....",
    "..dbbbbbbddd.......",
    "...ddddddd........."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.7);

    for (let j = 0; j < body.length; j++) {
      const r = body[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(1 + i, 5 + j, r[i]);
    }

    // はみ出た緑のパクチーがわずかに揺れる
    const sprigs = [[6, 12], [9, 10], [12, 8], [15, 7]];
    for (const [sx, sy] of sprigs) {
      px(sx + sway, sy, "c");
      px(sx + sway - 1, sy - 1, "e");
      px(sx + sway, sy + 1, "G");
    }

    // パン皮を滑る光沢
    const k = Math.floor((t / N) * 11);
    px(4 + k, 13 - Math.floor(k * 0.7), "g");
    px(5 + k, 13 - Math.floor(k * 0.7), "h");
    return canvas;
  };
})();
return banh_mi_8bit;
},
function(){
const falafel_pita_8bit = (() => {
  // ファラフェルピタ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    c: "#f8ecce", m: "#e0c698", t: "#b08452",
    F: "#76421c", f: "#a8662a", h: "#d6984a",
    R: "#ba1c26", r: "#f24244",
    G: "#2e8026", g: "#68c43e", l: "#aeec72",
    w: "#ffffff", s: "#e2e8f2"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const pita = [
    ".....ll...ll....",
    "...gGggrhfhhGg..",
    "..gGrRfhFhfFRGg.",
    ".ggrhfFswswfhRgg",
    ".tmmhfFswwsfFmtt",
    "tccccccccccccccm",
    "ccctcccmccctcccm",
    "ccttcccccccmccmt",
    "cccmccctccccccmt",
    ".ccccccccccmcmt.",
    "..ccmtccccccmt..",
    "...mmmmmmtttt..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    for (let j = 0; j < pita.length; j++) {
      const r = pita[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(3 + i, 7 + j, r[i]);
    }

    // 白いソースのつやめき
    if (Math.sin((t / N) * Math.PI * 2) > 0.25) {
      px(10, 10, "w"); px(11, 11, "w");
      px(9, 11, "w");
    }

    // コロッケから立ち昇る細い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 8 : 13;
      for (let j = 0; j < 4; j++) {
        const p = ((t / N) + i * 0.45 + j * 0.2) % 1;
        const y = 6 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, j >= 3 ? "s" : "w");
      }
    }
    return canvas;
  };
})();
return falafel_pita_8bit;
},
function(){
const shakshuka_pan_8bit = (() => {
  // シャクシュカ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#30303e", m: "#4e5262", l: "#7a8092",
    R: "#a4181c", r: "#d82e26", b: "#f85c38",
    e: "#dae0ee", w: "#ffffff",
    O: "#de8010", y: "#ffc62c", g: "#fff290",
    G: "#22762a", h: "#52bc42",
    s: "#e2eaf4"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const pan = [
    ".....llllll.......",
    "...llmkkkkmml.....",
    "..lkRRrrrrRRkm....",
    ".lkRrwwrrwwrRkmll.",
    "llkRwwyrrwwyrkmm.m",
    "mkkRwOyrwwOyrkmmm.",
    ".kkRrwwerwweRkk...",
    "..kRRrbrhrrRRk....",
    "..mkkRRRRRRkkk....",
    "...kkkkkkkkkk....."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    for (let j = 0; j < pan.length; j++) {
      const r = pan[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(2 + i, 9 + j, r[i]);
    }

    // 小さくふつふつ泡立つソースの縁
    const bubs = [[6, 11, 0], [10, 11, 12], [13, 15, 24], [7, 16, 36]];
    for (const [bx, by, off] of bubs) {
      const bt = (t + off) % 24;
      if (bt < 12) {
        px(bx, by, "b");
        if (bt >= 3 && bt <= 8) px(bx, by - 1, "w");
      }
    }

    // 立ち上る白い湯気
    for (let i = 0; i < 3; i++) {
      const bx = 6 + i * 4;
      for (let j = 0; j < 5; j++) {
        const p = ((t / N) + i * 0.33 + j * 0.2) % 1;
        const y = 7 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, j >= 4 ? "s" : "w");
      }
    }
    return canvas;
  };
})();
return shakshuka_pan_8bit;
},
function(){
const hummus_plate_8bit = (() => {
  // フムスとピタ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#dce2ee", g: "#acb8ce",
    H: "#f8eac6", h: "#e4cc9c", d: "#c2a270",
    O: "#d69e1a", o: "#fcd038",
    r: "#c62e20", G: "#3e9830",
    p: "#e0b26c", l: "#f8e0ae", b: "#ae763a"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const scene = [
    "..............l...",
    ".............lpl..",
    "............lpplb.",
    "....wwwww..lppplb.",
    "..wwHHddHwwppbbb..",
    ".wHHhhHrhHHw...ll.",
    "wHhHhoGohdHw..lppl",
    "wHdHroOOhHHw.lpppb",
    ".wHddhHhhHww.lpbbb",
    "..wwssHssww..lbbb.",
    "...sssgggs....bb..",
    "....ggggg........."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    for (let j = 0; j < scene.length; j++) {
      const r = scene[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(2 + i, 5 + j, r[i]);
    }

    // 中央の黄金オリーブ油の表面が揺れてつやめく
    const sx = 8 + Math.round(Math.sin(ph) * 1.1);
    px(sx, 11, "w");
    if (Math.sin(ph) > 0.35) px(sx + 1, 12, "o");
    return canvas;
  };
})();
return hummus_plate_8bit;
},
function(){
const quesadilla_wedge_8bit = (() => {
  // ケサディーヤ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#863e16", s: "#c2742a", m: "#eaae4e", l: "#fcd680",
    C: "#e09814", c: "#ffd02a", g: "#fff280",
    R: "#c42422", r: "#f44e38", G: "#3e9c2e",
    e: "#e2ecf6", w: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, r[i]);
    }
  }

  const backQ = [
    "...llllll...",
    ".llmsmbmsl..",
    ".lmbmmmbsms.",
    "lmsmsmbmbmms",
    "mlllslllsllm",
    ".crRcGccRrc.",
    "..cC..c..C.."
  ];

  const frontQ = [
    "...llllll...",
    ".llmsmbmsl..",
    ".lmbmmmbsms.",
    "lmsmsmbmbmms",
    "mlllslllsllm",
    ".crRcGccRrc.",
    "..cC.cc..C.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const drip = Math.round((Math.sin(ph) * 0.5 + 0.5) * 2);

    paint(backQ, 2, 7);
    paint(frontQ, 7, 10);

    // とろけたチーズがわずかに垂れてつやめく
    for (let k = 0; k <= drip; k++) {
      px(12, 16 + k, k === drip ? "C" : "c");
      if (k < drip) px(13, 16 + k, "g");
    }
    if (Math.sin(ph) > 0.25) px(12, 16, "w");

    // 立ち上る白い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 7 : 13;
      for (let j = 0; j < 4; j++) {
        const p = ((t / N) + i * 0.5 + j * 0.22) % 1;
        const y = (i === 0 ? 6 : 8) - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.7);
        px(x, y, j >= 3 ? "e" : "w");
      }
    }
    return canvas;
  };
})();
return quesadilla_wedge_8bit;
},
function(){
const gnocchi_plate_8bit = (() => {
  // トマトソースニョッキ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#92141a", r: "#d02a26", b: "#f4583e",
    d: "#d6b276", g: "#f6e0ac", h: "#fff6d4",
    w: "#ffffff", s: "#d8e0ec",
    G: "#20742a", l: "#4ab23e", v: "#88e066"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const dish = [
    ".....lvv..vvl...",
    ".....Glll.llG...",
    "....hgdgwwwdgh..",
    "..hgdhgbbbbbhdg.",
    ".gddgrrrwwrrrddg",
    ".rRdgbbbrrRbRrRR",
    "rrRdgRrrrRrrgdRr",
    "rRRRRddgRRddgRRR",
    ".RRRRRRrrrrRRRR.",
    "..RRRRRRRRRRRR.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    for (let j = 0; j < dish.length; j++) {
      const r = dish[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(3 + i, 8 + j, r[i]);
    }

    // 赤いソースのつやめき
    const sx = 8 + Math.round(Math.sin(ph) * 2);
    px(sx, 11, "w"); px(sx + 1, 11, "b");

    // 細い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 8 : 13;
      for (let j = 0; j < 4; j++) {
        const p = ((t / N) + i * 0.48 + j * 0.22) % 1;
        const y = 7 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, j >= 3 ? "s" : "w");
      }
    }
    return canvas;
  };
})();
return gnocchi_plate_8bit;
}
]);
