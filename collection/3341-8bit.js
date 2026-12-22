window.pixelBatch("3341-8bit",[
function(){
const gelatinouscube_8bit = (() => {
  // ゼラチンキューブ　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1c6c94",
    m: "#36a8ce",
    c: "#76daf0",
    l: "#baf2fc",
    w: "#f4feff",
    B: "#e8e0d2",
    b: "#a8a298",
    I: "#d4dee8",
    i: "#9aa4b2",
    r: "#9c5e36",
    h: "#8a6a38"
  };
  const buf = new Array(S * S);

  function setPx(x, y, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = k;
  }

  function insideQuad(px, py, q) {
    let pos = 0, neg = 0;
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = q[i], [x2, y2] = q[(i + 1) & 3];
      const cr = (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1);
      if (cr >= 0) pos++;
      if (cr <= 0) neg++;
    }
    return pos === 4 || neg === 4;
  }

  function seg(x0, y0, x1, y1, k) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      setPx(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, k);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const jx = Math.sin(ph * 2) * 0.85;
    const sy = Math.cos(ph * 2) * 0.65;
    buf.fill(null);

    const cx = 10.5;
    const TB = [cx + jx, 3.0 + sy];
    const TL = [3.0 + jx * 0.7, 6.5 + sy * 0.7];
    const TR = [18.0 + jx * 0.7, 6.5 + sy * 0.7];
    const TF = [cx + jx * 0.9, 10.2 + sy * 0.4];
    const BL = [3.0, 15.0 - sy * 0.3];
    const BR = [18.0, 15.0 - sy * 0.3];
    const BF = [cx, 18.8 - sy * 0.5];

    const topF = [TB, TR, TF, TL];
    const leftF = [TL, TF, BF, BL];
    const rightF = [TF, TR, BR, BF];

    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 19; x++) {
        const chk = ((x + y) & 1) === 0;
        if (insideQuad(x, y, topF)) setPx(x, y, chk ? "l" : "c");
        else if (insideQuad(x, y, leftF)) setPx(x, y, chk ? "c" : "m");
        else if (insideQuad(x, y, rightF)) setPx(x, y, chk ? "m" : "d");
      }
    }

    // 内部の骨（わずかに傾き揺れる）
    const by = Math.sin(ph * 2) * 0.5;
    const bx = jx * 0.4;
    seg(5.5 + bx, 10.8 + by, 9.0 + bx, 13.6 + by, "b");
    seg(5.5 + bx, 10.4 + by, 9.0 + bx, 13.2 + by, "B");
    setPx(5 + bx, 10 + by, "B"); setPx(5 + bx, 11 + by, "b");
    setPx(9 + bx, 13 + by, "B"); setPx(9 + bx, 14 + by, "b");

    // 内部の小さな錆びた剣
    const sx = jx * 0.35, swy = -Math.sin(ph * 2) * 0.5;
    seg(12.8 + sx, 13.5 + swy, 15.8 + sx, 9.8 + swy, "i");
    setPx(14 + sx, 12 + swy, "r");
    setPx(15 + sx, 10 + swy, "I");
    setPx(12 + sx, 14 + swy, "h"); setPx(13 + sx, 14 + swy, "h");
    setPx(12 + sx, 13 + swy, "h");

    // 艶のある縁ハイライト
    seg(TB[0], TB[1], TL[0], TL[1], "w");
    seg(TB[0], TB[1], TR[0], TR[1], "l");
    seg(TL[0], TL[1], TF[0], TF[1], "w");
    seg(TR[0], TR[1], TF[0], TF[1], "l");
    seg(TF[0], TF[1], BF[0], BF[1], "l");
    seg(TL[0], TL[1], BL[0], BL[1], "l");
    seg(BL[0], BL[1], BF[0], BF[1], "d");
    seg(BR[0], BR[1], BF[0], BF[1], "d");
    // ゼリー光沢
    setPx(6 + jx * 0.6, 6.5, "w");
    setPx(7 + jx * 0.6, 6.0, "w");
    setPx(5, 10, "w"); setPx(5, 11, "w");

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = buf[y * S + x];
        if (k) { ctx.fillStyle = P[k]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return canvas;
  };
})();
return gelatinouscube_8bit;
},
function(){
const tentaclemage_8bit = (() => {
  // 深淵の触手魔導士　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#30164a",
    d: "#421e58",
    m: "#582880",
    v: "#8a48ba",
    l: "#ba7ce0",
    s: "#e0b8f6",
    g: "#f4c64c",
    r: "#ce1a30",
    e: "#ff767a"
  };

  const head = [
    "...vvvv...",
    "..vllsvv..",
    ".vvllvvvk.",
    ".vvvllvvk.",
    ".mvvvvvvk.",
    "..mvvvvk..",
    "..mrmrek..",
    "..mggmmk.."
  ];
  const robe = [
    "..mggmmg..",
    ".mvvvvvmm.",
    ".mvvmmvvk.",
    "mvvvmmvvk.",
    "mvvkkkkvk.",
    "mmvkkkkkk.",
    "kmmkkmkkk.",
    ".kk..kk..."
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = rx + i, y = ry + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  function dot(x, y, ch) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 1 && ix < S - 1 && iy >= 1 && iy < S - 1) {
      ctx.fillStyle = P[ch];
      ctx.fillRect(ix, iy, 1, 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph) * 0.9);
    ctx.clearRect(0, 0, S, S);

    // 浮遊する紫ローブ
    paint(robe, 6, 10 + bob);
    // 左袖
    dot(5, 12 + bob, "m");
    dot(15, 11 + bob + (bob > 0 ? 0 : 1), "v");
    // タコ頭
    paint(head, 6, 3 + bob);
    // 間隔を空けてくっきり読める四本のうねる紫触手
    const tx = [7.8, 10.2, 12.6, 15.0];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 5; j++) {
        const sw = Math.sin(ph * 2 + i * 1.6 + j * 0.7) * 0.55;
        const ch = j < 2 ? "l" : j < 4 ? "v" : "d";
        dot(tx[i] + sw, 10 + j + bob, ch);
      }
    }
    // 赤く光る鋭い瞳（最前面）
    dot(11, 8 + bob, "r"); dot(12, 8 + bob, "e");
    dot(14, 8 + bob, "r");

    return canvas;
  };
})();
return tentaclemage_8bit;
},
function(){
const owlbear_8bit = (() => {
  // アウルベア　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#442a1a",
    b: "#74482a",
    l: "#a46c3e",
    r: "#b09876",
    c: "#e0cca8",
    s: "#fcf0d4",
    g: "#fec63e",
    e: "#f49a22",
    d: "#201410",
    w: "#e4e0d4"
  };

  const body = [
    "...kbbbbllbb..",
    "..kbbbllbbbb..",
    "..kbbbbbbbbb..",
    ".kbbbbbbbbbkk.",
    ".kbbbbbbbkk...",
    ".kbbbbbbk.....",
    "..kbb.kbb.....",
    "..kbb.kbb.....",
    "..kkk.kkk....."
  ];
  const head = [
    "sb...sb.",
    ".scsccsc",
    "cccsccc.",
    "rcecdggg",
    "rccsccg.",
    ".rcccc.."
  ];
  const armUp = [
    ".lb.",
    "bblw",
    "bkww"
  ];
  const armLow = [
    ".lb.",
    ".bbw",
    ".bww"
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = rx + i, y = ry + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const br = Math.sin(ph) > 0.25 ? 1 : 0;
    const raise = Math.sin(ph * 2) > 0.1;
    ctx.clearRect(0, 0, S, S);

    // 茶色い大熊の胴体
    paint(body, 2, 10);
    ctx.fillStyle = P.l;
    ctx.fillRect(5, 8 - br, 7, 3);
    ctx.fillStyle = P.b;
    ctx.fillRect(4, 9 - br, 9, 3);
    // フクロウのクリーム羽根顔とくちばし（くっきり強調）
    paint(head, 11, 5 - br);
    ctx.fillStyle = P.e;
    ctx.fillRect(14, 8 - br, 1, 1);
    ctx.fillStyle = P.d;
    ctx.fillRect(15, 8 - br, 1, 1);
    ctx.fillStyle = P.g;
    ctx.fillRect(17, 8 - br, 2, 1);
    // 鉤爪の前腕
    paint(raise ? armUp : armLow, 13, raise ? 11 : 12);
    // 足の爪
    ctx.fillStyle = P.w;
    ctx.fillRect(5, 18, 1, 1);
    ctx.fillRect(9, 18, 1, 1);
    ctx.fillRect(14, 15, 1, 1);

    return canvas;
  };
})();
return owlbear_8bit;
},
function(){
const mandrake_8bit = (() => {
  // 叫ぶマンドレイク　12fps・36コマ
  const S = 22;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#52341e",
    b: "#885c36",
    l: "#b88652",
    s: "#d8ac72",
    g: "#1c4c24",
    m: "#369238",
    c: "#7ace4e",
    y: "#bcf280",
    k: "#221610",
    o: "#621822",
    r: "#d8444c"
  };

  const body = [
    "..blllsb..",
    ".blllllsb.",
    ".blklklbb.",
    "bllooobbbb",
    ".bborobbb.",
    ".bbllllbb.",
    "..bllbbd..",
    "..dbb.bbd.",
    "..dd...dd.",
    "..d.....d."
  ];
  const leafA = [
    "...yy.yy.yy..",
    ".yycccmggccy.",
    "..ccmmgmmmc..",
    "...ggggggg...",
    ".....ggg.....",
    ".....ggg.....",
    "......g......"
  ];
  const leafB = [
    ".yy..cyy..yy.",
    ".yccmgggmmcc.",
    "..cmmggmmm...",
    "...ggggggg...",
    ".....ggg.....",
    ".....ggg.....",
    "......g......"
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = rx + i, y = ry + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const shake = t % 6 < 3 ? -1 : 1;
    const sway = Math.round(Math.sin(ph * 3) * 0.8);
    ctx.clearRect(0, 0, S, S);

    // びりびり震える人型根っこ（y=9..18）
    const bx = 6 + (Math.sin(ph * 6) > 0.3 ? shake : 0);
    // 頭頂の大きく瑞々しい三枚の緑若葉（頭と茎でつなぐ）
    paint(t % 6 < 3 ? leafA : leafB, 4 + sway, 2);
    ctx.fillStyle = P.g;
    ctx.fillRect(10, 7, 1, 3);
    paint(body, bx, 9);
    // 振り上げる小さな両腕
    const armY = t % 12 < 6 ? 11 : 13;
    ctx.fillStyle = P.b;
    ctx.fillRect(3, armY, 3, 1);
    ctx.fillRect(16, 24 - armY, 3, 1);
    ctx.fillStyle = P.l;
    ctx.fillRect(3, armY - 1, 1, 1);
    ctx.fillRect(18, 23 - armY, 1, 1);
    // 叫ぶ口
    if (t % 12 < 8) {
      ctx.fillStyle = P.o;
      ctx.fillRect(bx + 3, 12, 3, 2);
      ctx.fillStyle = P.r;
      ctx.fillRect(bx + 4, 13, 1, 1);
    }

    return canvas;
  };
})();
return mandrake_8bit;
},
function(){
const dryad_8bit = (() => {
  // 森の精霊ドライアド　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#583824",
    b: "#8a5e3a",
    s: "#ba8a5c",
    d: "#184826",
    m: "#308a3a",
    l: "#6cc64c",
    y: "#b6ee7e",
    g: "#f4c24a",
    e: "#1a1612"
  };

  const base = [
    ".yk...ky.",
    "..k.g.k..",
    "..mlllm..",
    ".mmsssll.",
    ".mmsseml.",
    ".dmssbl..",
    ".dmmbbm..",
    ".dmlllmb.",
    ".dmllmm..",
    "..mllmm..",
    ".dmllmml.",
    ".dmmlmmd.",
    "dmmylmmd.",
    "..db.bd..",
    "..kk.kk.."
  ];

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.round(Math.sin(ph));
    const blink = t >= 34 && t <= 37;
    ctx.clearRect(0, 0, S, S);

    paint(base, 6, 3);

    // そよ風に揺れる葉髪と枝角の小葉
    ctx.fillStyle = P.l;
    ctx.fillRect(5 + sway, 7, 1, 3);
    ctx.fillRect(4 + sway, 8, 1, 2);
    ctx.fillStyle = P.y;
    ctx.fillRect(7 + sway, 2, 1, 1);
    ctx.fillRect(13 + sway, 2, 1, 1);
    // 衣の裾の揺れ
    ctx.fillStyle = P.m;
    ctx.fillRect(6 + sway, 15, 2, 1);
    ctx.fillStyle = P.l;
    ctx.fillRect(12 + sway, 15, 1, 1);
    // 穏やかな瞬き
    if (blink) {
      ctx.fillStyle = P.b;
      ctx.fillRect(11, 7, 1, 1);
    }
    // 小さな金の花飾り
    ctx.fillStyle = P.g;
    ctx.fillRect(10, 4, 1, 1);

    return canvas;
  };
})();
return dryad_8bit;
},
function(){
const gnoll_8bit = (() => {
  // ハイエナ戦士ノール　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#624228",
    t: "#9c7044",
    l: "#cea46c",
    a: "#422a1c",
    b: "#76482a",
    i: "#4c5462",
    m: "#929eb2",
    w: "#e0e8f2",
    e: "#ea8626",
    r: "#c23a3e"
  };

  const body = [
    "...d...d......",
    "...td.dt......",
    "..ttltttd.....",
    "..tttettlt....",
    "..dttlltrw....",
    ".dttdlttt.....",
    ".taabbaa......",
    ".tabbaabb.....",
    ".taabbbb......",
    ".taabbbb......",
    "..atd.dt......",
    "..dt...dt.....",
    "..dd...dd....."
  ];
  const cleaverA = [
    ".mmww",
    "immmw",
    "immm.",
    "iim..",
    "iia..",
    ".aa.."
  ];
  const cleaverB = [
    "mmww.",
    "immmw",
    "immm.",
    "iim..",
    ".ia..",
    ".aa.."
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = rx + i, y = ry + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pant = Math.sin(ph * 2) > 0.2 ? 1 : 0;
    const swing = Math.sin(ph) > 0.0;
    ctx.clearRect(0, 0, S, S);

    // まだら毛並みのハイエナ戦士本体
    paint(body, 2, 5 + pant);
    // 尖った耳と琥珀の目・鋭い牙
    ctx.fillStyle = P.d;
    ctx.fillRect(5, 3 + pant, 1, 2);
    ctx.fillRect(8, 3 + pant, 1, 2);
    ctx.fillStyle = P.e;
    ctx.fillRect(8, 8 + pant, 1, 1);
    ctx.fillStyle = P.w;
    ctx.fillRect(11, 9 + pant, 1, 1);
    // 揺れる尾
    ctx.fillStyle = P.d;
    ctx.fillRect(2, 12 + (swing ? 0 : 1), 2, 1);
    // 右手のギザギザの大鉈（威嚇で振る）
    paint(swing ? cleaverA : cleaverB, 14, swing ? 6 : 7);
    // 前腕と拳
    ctx.fillStyle = P.t;
    ctx.fillRect(12, 11 + pant, 3, 2);
    ctx.fillStyle = P.a;
    ctx.fillRect(15, 11 + (swing ? 0 : 1), 1, 2);

    return canvas;
  };
})();
return gnoll_8bit;
},
function(){
const satyr_8bit = (() => {
  // 角笛のサテュロス　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#4c2e1c",
    b: "#845434",
    l: "#b67e52",
    k: "#c2926c",
    s: "#eec69e",
    h: "#a48048",
    g: "#e0c07c",
    v: "#246c34",
    m: "#4eb24c",
    p: "#a8fc8e",
    w: "#fffff0"
  };

  const torso = [
    ".ghh.hhg.",
    "hhbbbbbh.",
    "..blllb..",
    "..ksssk..",
    "..kssdk..",
    "...ksk...",
    "..vmmmv..",
    ".kmmgmm..",
    "..bllbb..",
    "..bllbd.."
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = rx + i, y = ry + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const tap = Math.sin(ph * 2) > 0.25 ? 1 : 0;
    const bob = tap ? 0 : 1;
    ctx.clearRect(0, 0, S, S);

    // 巻いた二本角・上半身・緑の腰布
    paint(torso, 4, 3 + bob);
    // 左脚（軸足）
    ctx.fillStyle = P.b;
    ctx.fillRect(6, 13 + bob, 2, 4);
    ctx.fillStyle = P.d;
    ctx.fillRect(6, 17, 2, 2);
    // 右脚（軽快にリズムを取る）
    ctx.fillStyle = P.l;
    ctx.fillRect(10, 13 + bob, 2, 3 - tap);
    ctx.fillStyle = P.d;
    ctx.fillRect(11, 16 - tap, 2, 2);
    // 口元の木の横笛
    ctx.fillStyle = P.s;
    ctx.fillRect(11, 8 + bob, 2, 2);
    ctx.fillStyle = P.h;
    ctx.fillRect(11, 7 + bob, 6, 1);
    ctx.fillStyle = P.g;
    ctx.fillRect(12, 7 + bob, 5, 1);
    // 浮かび昇る小さな緑の光粒
    const mp = t / N;
    const my = Math.round(6 - mp * 3.5);
    const mx = 18 + (Math.sin(ph * 2) > 0 ? 0 : -1);
    ctx.fillStyle = mp < 0.5 ? P.w : P.p;
    ctx.fillRect(mx, Math.max(2, my), 1, 1);
    ctx.fillStyle = P.m;
    ctx.fillRect(mx, Math.max(3, my + 1), 1, 1);

    return canvas;
  };
})();
return satyr_8bit;
},
function(){
const lamia_8bit = (() => {
  // 蛇女のラミア　12fps・48コマ
  const S = 24;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#145234",
    g: "#269254",
    l: "#5ed476",
    c: "#c2e28e",
    k: "#c6987e",
    s: "#f4ceb2",
    p: "#441c5c",
    v: "#8038a8",
    h: "#ba72e0",
    y: "#f4c644",
    e: "#141a16"
  };

  const upper = [
    "..pvvvp..",
    ".pvhhvvh.",
    ".pvssssv.",
    ".pvsssev.",
    ".pvssskv.",
    "..pkkkp..",
    "..vvvvv..",
    ".yvsscvy.",
    "..vvvvv.."
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = rx + i, y = ry + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 0.8;
    const blink = t >= 30 && t <= 33;
    ctx.clearRect(0, 0, S, S);

    // 翠緑の大蛇の長い下半身（しなやかに波打つ）
    for (let i = 0; i <= 32; i++) {
      const p = i / 32;
      const x = Math.round(14.0 - p * 11.0);
      const y = Math.round(13.2 + Math.sin(p * 3.8 + ph) * 2.5 + p * 3.2);
      const r = p < 0.72 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) {
        const ty = y + dy;
        if (ty < 2 || ty >= S - 1 || x < 2 || x >= S - 1) continue;
        ctx.fillStyle = dy === r ? P.d : dy === r - 1 ? P.c : dy === -r ? P.l : P.g;
        ctx.fillRect(x, ty, 1, 1);
      }
    }
    ctx.fillStyle = P.l;
    ctx.fillRect(3, 18 + (Math.sin(ph) > 0 ? 0 : -1), 2, 1);

    // 優雅な上半身・紫髪と金の腕輪
    const ux = 11 + Math.round(sway * 0.5);
    paint(upper, ux, 3);
    if (blink) {
      ctx.fillStyle = P.k;
      ctx.fillRect(ux + 6, 6, 1, 1);
    }
    ctx.fillStyle = P.s;
    ctx.fillRect(ux + 8, 10, 2, 1);
    ctx.fillStyle = P.y;
    ctx.fillRect(ux + 7, 10, 1, 1);

    return canvas;
  };
})();
return lamia_8bit;
},
function(){
const siren_8bit = (() => {
  // 歌うセイレーン　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#204a98",
    b: "#3e8ae0",
    c: "#80c6f8",
    s: "#e0f2ff",
    w: "#ffffff",
    k: "#cea892",
    p: "#f8d6c0",
    t: "#3480b2",
    l: "#68c4e0",
    e: "#121830"
  };

  const girl = [
    ".bwbb.",
    "bbbppb",
    "bbpppe",
    "bbpkk.",
    ".btlt.",
    ".ttllt",
    ".tlttt",
    "tlttlt",
    "tllttt",
    "..p.p."
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = rx + i, y = ry + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  function wing(x0, y0, dir, flap) {
    const rows = flap ? [
      "wwwwww",
      "sscccc",
      ".cccbb",
      "..ccbb",
      "...bdd"
    ] : [
      "...bdd",
      "..ccbb",
      ".cccbb",
      "sscccc",
      "wwwwww"
    ];
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const x = x0 + i * dir;
        const y = y0 + j;
        if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) {
          ctx.fillStyle = P[ch];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bob = Math.round(Math.sin(ph) * 0.9);
    const flap = Math.sin(ph * 2) > 0;
    ctx.clearRect(0, 0, S, S);

    // 大きく羽ばたく蒼と白の海鳥翼一対
    wing(7, 5 + bob + (flap ? -2 : 1), -1, flap);
    wing(13, 5 + bob + (flap ? -2 : 1), 1, flap);

    // 長い青髪と海魔女ドレスのセイレーン
    paint(girl, 7, 5 + bob);

    // 口元からふわりと昇る淡青の歌声粒
    const mp = t / N;
    const mx = 14 + Math.round(mp * 4);
    const my = Math.round(8 - mp * 5 + bob);
    ctx.fillStyle = mp < 0.5 ? P.w : P.s;
    ctx.fillRect(Math.min(19, mx), Math.max(2, my), 1, 1);
    ctx.fillStyle = P.c;
    ctx.fillRect(Math.min(20, mx + 1), Math.max(3, my + 1), 1, 1);

    return canvas;
  };
})();
return siren_8bit;
},
function(){
const grimreaper_8bit = (() => {
  // 大鎌の死神リーパー　12fps・48コマ
  const S = 24;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1a2c",
    d: "#34304c",
    l: "#58547a",
    b: "#a8a298",
    s: "#e4ded0",
    w: "#fffaee",
    i: "#667286",
    m: "#acbcd4",
    c: "#e8f2ff",
    r: "#6a482e"
  };

  function dot(x, y, ch) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 1 && ix < S - 1 && iy >= 1 && iy < S - 1) {
      ctx.fillStyle = P[ch];
      ctx.fillRect(ix, iy, 1, 1);
    }
  }

  function seg(x0, y0, x1, y1, ch) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      dot(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, ch);
    }
  }

  const hood = [
    "...ll...",
    ".ddddl..",
    "kdddkk..",
    "kdkwswk.",
    "kdksskk.",
    ".kdkbs.."
  ];
  const cloak = [
    "..dddd..",
    ".kddddl.",
    ".kddddl.",
    "kkddddll",
    "kkdddddl",
    "kdddkddl",
    "kddkdddl",
    "kd.kd.dl"
  ];

  function paint(rows, ox, oy) {
    const rx = Math.round(ox), ry = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== ".") dot(rx + i, ry + j, ch);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    const bob = Math.round(Math.sin(ph) * 0.9);
    const glint = u * 1.4 - 0.15;
    ctx.clearRect(0, 0, S, S);

    // 長大な木の柄
    seg(4, 19 + bob * 0.4, 15, 5 + bob, "r");
    // 大きく湾曲した銀の大鎌の刃（右へ弧を描く）
    for (let i = 0; i <= 26; i++) {
      const p = i / 26;
      const bx = 15 + Math.sin(p * Math.PI * 0.72) * 5.8 - p * 1.4;
      const by = 4.6 + bob + p * 8.2 - Math.sin(p * Math.PI * 0.85) * 1.8;
      const hi = Math.abs(p - glint) < 0.16;
      dot(bx, by, "i");
      dot(bx - 0.6, by + 0.3, hi ? "c" : "m");
      if (p < 0.78) dot(bx - 1.1, by + 0.6, hi ? "w" : "c");
    }

    // 浮遊する漆黒のフードマント
    paint(cloak, 5, 10 + bob);
    // ぼろぼろの裾の揺れ
    const sw = Math.sin(ph) > 0 ? 1 : 0;
    dot(6 + sw, 18 + bob, "k");
    dot(9 - sw, 18 + bob, "d");
    dot(12 + sw, 18 + bob, "k");

    // 漆黒フードと覗く骸骨の顔（右向き）
    paint(hood, 5, 4 + bob);
    // 骸骨の暗い眼窩と歯
    dot(10, 7 + bob, "k");
    dot(10, 9 + bob, "b");
    // 骨の手（柄を握る）
    dot(12, 10 + bob, "s"); dot(13, 10 + bob, "w");
    dot(7, 14 + bob, "s");

    return canvas;
  };
})();
return grimreaper_8bit;
}
]);
