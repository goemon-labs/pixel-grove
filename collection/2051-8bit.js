window.pixelBatch("2051-8bit",[
function(){
const vanity_8bit = (() => {
  // ドレッサー　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#5e2130", j: "#8e3030", o: "#c45939", t: "#ef9054",
    g: "#ffbd32", y: "#fff38b", z: "#447db4", x: "#70c6ec",
    c: "#bef1ff", w: "#fffcf5"
  };

  const posts = [
    ".to............to.",
    ".oh............oh.",
    ".oh............oh.",
    ".oh............oh.",
    ".jh............jh.",
    ".jh............jh.",
    ".ohhhhhhhhhhhhhho.",
    "tooooooooooooooooj",
    "otttttttttttttttto",
    "ohhhhhhhhhhhhhhhho",
    ".j..jjjjjjjjjj..j.",
    ".j..h........h..j.",
    ".j..h........h..j.",
    ".j..h........h..j.",
    ".j..............j.",
    ".o..............o.",
    ".h..............h."
  ];

  const drawerRows = [
    "ooooooo",
    "oootooo",
    "ooogooo",
    "jhhhhhj"
  ];

  const mirrorFull = [
    "..hhoohhh..",
    ".otzxxzcho.",
    ".ozxcccxzo.",
    "ozxcccccxzh",
    "ozxccwccxzh",
    "ozxccccxzzh",
    ".ozxxxxzzh.",
    ".hzzxxzzjh.",
    "..hhjjjhh.."
  ];

  const mirrorTilt = [
    "..hhoohhh..",
    ".otzxxzcho.",
    "ozxcccccxzh",
    "ozxccwccxzh",
    "ozxccccxzzh",
    ".ozxxxxzzh.",
    ".hzzxxzzjh.",
    "..hhjjjhh.."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const tilt = pulse(t, 4, 22, 28, 44) > 0.45;
    const slide = Math.round(2 * pulse(t, 24, 38, 50, 64));

    paint(posts, 2, 3);
    const m = tilt ? mirrorTilt : mirrorFull;
    const my = tilt ? 2 : 1;
    paint(m, 5, my);

    // 鏡を横切る光
    if (t >= 8 && t < 34) {
      const sx = 6 + Math.floor((t - 8) * 0.36);
      const y0 = my + 2;
      const y1 = my + m.length - 3;
      for (let y = y0; y <= y1; y++) {
        const x = sx - Math.floor((y - y0) * 0.5);
        if (x >= 7 && x <= 14) {
          dot(x, y, y === y0 + 1 ? "w" : "c");
        }
      }
    }

    // 右の引き出し（固定）
    paint(drawerRows, 11, 12);
    dot(14, 14, "y");
    // 左の引き出し（手前へスライド）
    paint(drawerRows, 4, 12 + slide);
    dot(7, 14 + slide, "y");
    if (slide > 0) {
      for (let i = 4; i < 11; i++) dot(i, 12, "h");
    }

    return canvas;
  };
})();
return vanity_8bit;
},
function(){
const shoji_8bit = (() => {
  // 障子　12fps・78コマ
  const S = 22;
  const N = 78;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#652e25", j: "#93522d", o: "#b26f3d", t: "#e89c51",
    i: "#ebcfa9", f: "#fff4d9", a: "#d3c6b4", s: "#9fa3b2", d: "#382c3e"
  };

  const railsTop = [
    "tttttttttttttttttt",
    "oooooooooooooooooo",
    "hhhhhhhhhhhhhhhhhh"
  ];
  const railsBot = [
    "oooooooooooooooooo",
    "jjjjjjjjjjjjjjjjjj",
    "hhhhhhhhhhhhhhhhhh"
  ];

  const rearPanel = [
    "jooooooooh",
    "oaaioaaijh",
    "ojjjjjjjjh",
    "oaaioaaijh",
    "ojjjjjjjjh",
    "oaaioaaijh",
    "ojjjjjjjjh",
    "oaaioaaijh",
    "ojjjjjjjjh",
    "otttttttjh",
    "jjjjjjjjjh"
  ];

  const frontPanel = [
    "tooooooooh",
    "offioffijh",
    "oooooooooh",
    "offioffijh",
    "oooooooooh",
    "offioffijh",
    "oooooooooh",
    "offioaaijh",
    "oaaoaaaijh",
    "otttttttjh",
    "oooooooooh"
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const open = pulse(t, 6, 30, 44, 70);
    const slide = Math.round(7 * (0.5 - 0.5 * Math.cos(open * Math.PI)));

    if (slide > 0) {
      for (let y = 5; y < 16; y++) {
        for (let x = 2; x < 2 + slide; x++) {
          dot(x, y, y < 7 ? "d" : "s");
        }
      }
    }

    paint(rearPanel, 10, 5);
    paint(frontPanel, 2 + slide, 5);
    paint(railsTop, 2, 2);
    paint(railsBot, 2, 16);

    return canvas;
  };
})();
return shoji_8bit;
},
function(){
const floorcushion_8bit = (() => {
  // 座布団　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    d: "#21204e", b: "#353575", s: "#4954a7", a: "#6578d3",
    c: "#96b2fa", t: "#ef9945", i: "#ffdc98"
  };

  const cushion = [
    "..............dd..",
    "...........dssadd.",
    "........ssaaassdd.",
    "......ssccaaaaasb.",
    "dd...sccccaaaaasb.",
    ".dssacccaaaasbbbd.",
    "..ssaaasssssbssbd.",
    "..dsaaassibssassb.",
    "..dbssassstssassb.",
    "..dbssassbbssassb.",
    "..dbssassssaaassbb",
    "..dbssbbssaaaaasdd",
    "..dbbssssaaassbbdd",
    ".ddbbbbssssbbbbdd.",
    ".ddbdddbbbbbbdd...",
    "..dd..dddddd......"
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sink = pulse(t, 6, 21, 29, 46) - 0.2 * pulse(t, 44, 49, 51, 56);

    for (let j = 0; j < cushion.length; j++) {
      const r = cushion[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        // 中央は沈み、左右の角はわずかに持ち上がる
        const dist = Math.abs(i - 8.5);
        const shift = Math.round((1.5 - dist * 0.34) * sink);
        let col = ch;
        if (sink > 0.5 && i >= 6 && i <= 11 && j >= 5 && j <= 9 && ch === "s") col = "b";
        dot(2 + i, 3 + j + shift, col);
      }
    }

    return canvas;
  };
})();
return floorcushion_8bit;
},
function(){
const roundfan_8bit = (() => {
  // うちわ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    z: "#176da6", x: "#58bbe9", c: "#aaebfc", w: "#fffcf5",
    h: "#783725", j: "#a84e29", t: "#ef9945", i: "#ffdc98", d: "#80c4e1"
  };

  const fan = [
    "....xxxxx....",
    "..xxcccccxx..",
    ".xcwwcdcdcxz.",
    ".xcwcdcdcdxz.",
    "zcccdcdcdccxz",
    "zcccdcdcdccxz",
    "zcccdcdcdcxdz",
    "zxxccidiccxzz",
    ".zxxcitiixzz.",
    ".zzxttittxzz.",
    "..zztttttzz..",
    "...ztttttz...",
    ".....jjj.....",
    ".....iti.....",
    ".....iti.....",
    ".....iti.....",
    ".....iti.....",
    ".....hhh....."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t * Math.PI) / 12;
    const sway = Math.sin(phase);
    const width = 0.72 + 0.28 * Math.cos(phase * 2);

    for (let j = 0; j < fan.length; j++) {
      const r = fan[j];
      const scale = j < 11 ? width + (1 - width) * (j / 11) * 0.45 : 1;
      const swayX = Math.round(((13 - j) / 13) * 2.1 * sway);
      const half = (r.length - 1) / 2;
      const outHalf = Math.round(half * scale);
      for (let ox = -outHalf; ox <= outHalf; ox++) {
        const src = Math.round(half + (scale < 0.01 ? 0 : ox / scale));
        const ch = r[src];
        if (!ch || ch === ".") continue;
        let col = ch;
        // あおぐ向きでハイライトが左右に寄る
        if (j >= 2 && j <= 6 && ch === "w" && sway > 0.45) col = "c";
        if (j >= 2 && j <= 6 && ch === "d" && sway > 0.55 && ox > 1) col = "w";
        dot(10 + ox + swayX, 2 + j, col);
      }
    }

    return canvas;
  };
})();
return roundfan_8bit;
},
function(){
const shoehorn_8bit = (() => {
  // 靴べら　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#763125", j: "#9e4817", o: "#ca6321", t: "#ef9533",
    g: "#ffb843", i: "#ffcf73", y: "#ffedac"
  };

  const hornBase = [
    "..............tt..",
    ".............t.jh.",
    "............tghjh.",
    "...........tggoh..",
    "..........tggoh...",
    ".........tggoh....",
    "........ttgoh.....",
    ".......tttoh......",
    "......tiitjh......",
    ".....tiiitjh......",
    "...ttiitttjh......",
    "..tiiitttjjh......",
    ".tiyitttjjh.......",
    ".tiiittjjoh.......",
    "tiiitttjjoh.......",
    "ootttjjtoh........",
    ".hhjjtohh.........",
    "..hhhhh..........."
  ];

  const hornTilt = [
    ".............tt...",
    "............t.jh..",
    "...........tggoh..",
    "..........tggoh...",
    ".........tggoh....",
    "........ttgoh.....",
    ".......tttoh......",
    "......tiitjh......",
    ".....tiiitjh......",
    "....tiittjh.......",
    "...tiyttjjh.......",
    "..tiiittjjh.......",
    ".tiiittjjoh.......",
    ".tiittjjoh........",
    "ootttjjtoh........",
    "ohtjjtohh.........",
    ".hhhhhh..........."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const a = (t * Math.PI) / 30;
    const s = Math.sin(a);
    const rows = Math.abs(s) > 0.55 ? hornTilt : hornBase;
    const ox = Math.abs(s) > 0.55 ? 3 : 2;
    const oy = 2;

    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }

    // くぼみに沿って移る照り
    const pos = Math.floor(((t % 30) / 30) * 9);
    const gx = ox + 3 + pos;
    const gy = oy + 12 - Math.floor(pos * 0.9);
    if (gx >= ox + 2 && gy >= oy + 3 && gy <= oy + 13) {
      dot(gx, gy, "y");
      dot(gx + 1, gy - 1, "y");
    }

    return canvas;
  };
})();
return shoehorn_8bit;
},
function(){
const contactcase_8bit = (() => {
  // コンタクトレンズケース　12fps・72コマ
  const S = 22;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#8393b4", a: "#afc3e2", c: "#dfefff", w: "#fffcf5",
    b: "#2453aa", l: "#198fe5", d: "#5bd4ff", n: "#bffbff",
    m: "#922250", r: "#e95980", p: "#ff91ae", u: "#ffced6", z: "#24ccb8"
  };

  const base = [
    "...ccccccc.cccccc.",
    ".ccwwwwwwcszwwwwc.",
    "cwwwwwwwwszcwwwwcc",
    "ccwwwwwwcszcwwwwcs",
    "sccccccccaaaccccss",
    ".saaaaaaassaaaaas.",
    "..ssssss...sssss.."
  ];

  const blueLid = [
    "..ddddd..",
    ".dwnnnnd.",
    "dwndddddb",
    "dlddllllb",
    "bllbbllbb",
    ".bbbbbbb."
  ];

  const roseClosed = [
    "..ppppp..",
    ".pwuuuup.",
    "pwupppppr",
    "prrprrrpm",
    "mrrmmmrrm",
    ".mmmmmmm."
  ];

  const roseFlat = [
    ".pwuuuup.",
    "prrpppppm",
    ".mmmmmmm."
  ];

  const roseOpen = [
    "..mpmpm..",
    ".ppuuupp.",
    "puuwwwuup",
    "purrrruup",
    "muppppuum",
    ".mmmmmmm."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const open = pulse(t, 8, 28, 44, 66);

    paint(base, 2, 10);
    paint(blueLid, 2, 8);

    if (open < 0.35) {
      paint(roseClosed, 11, 8);
    } else if (open < 0.65) {
      paint(roseFlat, 11, 9);
    } else {
      paint(roseOpen, 11, 4);
      // 液面が光る
      if (open > 0.8) {
        const sp = Math.round(Math.sin((t * Math.PI) / 10));
        dot(15 + sp, 6, "w");
        dot(14 + sp, 7, "w");
        dot(16 + sp, 7, "n");
      }
      // 内側の水滴の面
      for (let x = 13; x <= 17; x++) dot(x, 11, x === 15 ? "n" : "u");
      dot(14, 12, "r"); dot(15, 12, "p"); dot(16, 12, "r");
    }

    return canvas;
  };
})();
return contactcase_8bit;
},
function(){
const lashcurler_8bit = (() => {
  // ビューラー　12fps・54コマ
  const S = 22;
  const N = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#271821", d: "#3d334c", b: "#6d6684", s: "#9195b1",
    a: "#c1c8e2", c: "#e8eeff", w: "#fffcf5"
  };

  const head = [
    "..awwwwaaa...",
    ".absbbbbssa..",
    ".ab......ca..",
    ".ab......cb..",
    "..b......sb..",
    "..b..ss..sb..",
    "...bbddbbb..."
  ];

  const pad = [
    ".kkkkkkk.",
    "sscccccbb"
  ];

  const loop = [
    ".aaa.",
    "aw.bs",
    "a...b",
    "b...b",
    ".bbb."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function line(x0, y0, x1, y1, k) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      dot(Math.round(x0 + ((x1 - x0) * i) / Math.max(1, n)), Math.round(y0 + ((y1 - y0) * i) / Math.max(1, n)), k);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const squeeze = pulse(t, 8, 20, 28, 42);
    const padUp = Math.round(squeeze * 2);
    const pinch = Math.round(squeeze * 2);

    // 上の弧を描く銀金具
    paint(head, 4, 2);
    // 押し上がる黒いゴムと受けバー
    paint(pad, 6, 6 - padUp);
    // 中央の支柱
    for (let y = 7 - padUp; y <= 10; y++) {
      dot(10, y, "a");
      dot(11, y, "b");
    }

    // 交差する柄と2つの指の輪
    line(10, 9, 5 + pinch, 15, "s");
    line(11, 9, 15 - pinch, 15, "s");
    paint(loop, 2 + pinch, 14);
    paint(loop, 14 - pinch, 14);
    // 支点のネジ
    dot(10, 9, "c"); dot(11, 9, "s");
    dot(10, 10, "s"); dot(11, 10, "d");

    return canvas;
  };
})();
return lashcurler_8bit;
},
function(){
const mascara_8bit = (() => {
  // マスカラ　12fps・72コマ
  const S = 24;
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    k: "#1b1323", d: "#252438", b: "#474361", s: "#777492",
    o: "#cf722e", g: "#ffbd32", y: "#fff38b",
    f: "#431653", p: "#742894", h: "#a949cd", i: "#e69cff"
  };

  const tube = [
    ".bdb.",
    "gyggo",
    "dbsbd",
    "dbsbd",
    "dbsbd",
    "dbsbd",
    "dbsbd",
    "dbsbd",
    ".dbd."
  ];

  const cap = [
    ".php.",
    "hihpf",
    "hihpf",
    "hihpf",
    "hihpf",
    "gyggo"
  ];

  const brush = [
    ".sb.",
    ".sk.",
    "kkbk",
    ".ks.",
    "bkk.",
    ".ks.",
    "kdk."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const lift = pulse(t, 7, 27, 39, 58);
    const lean = Math.round(pulse(t, 25, 33, 35, 42));
    const tubeY = 12 + Math.round(lift * 1);
    const capY = 5 - Math.round(lift * 4);
    const brushY = capY + 6;

    // ブラシが容器から持ち上がる
    for (let j = 0; j < brush.length; j++) {
      const by = brushY + j;
      if (by > tubeY) continue;
      const r = brush[j];
      for (let i = 0; i < r.length; i++) {
        dot(10 + lean + i, by, r[i]);
      }
    }
    paint(cap, 9 + lean, capY);
    paint(tube, 9, tubeY);

    return canvas;
  };
})();
return mascara_8bit;
},
function(){
const corkscrew_8bit = (() => {
  // コルク抜き　12fps・60コマ
  const S = 22;
  const N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    h: "#702d23", j: "#903a22", o: "#b95021", t: "#ef8838", i: "#fecd78",
    d: "#403047", s: "#8393b4", a: "#afc3e2", w: "#fffcf5"
  };

  const handle = [
    ".ittttttttttttttt.",
    "oioottiiiiiiiittoo",
    "oootooootooooootoo",
    "hhoohhhhhhhhhhoohh",
    "......dsawad......",
    "......ddssdd......"
  ];

  const helixA = [
    "..as..",
    "..sd..",
    ".daws.",
    ".ds...",
    "..as..",
    "...sd.",
    ".daws.",
    ".ds...",
    "..as..",
    "...d..",
    "..s...",
    "..d..."
  ];

  const helixB = [
    "..as..",
    ".ds...",
    "..as..",
    ".swad.",
    "..sd..",
    ".ds...",
    "..as..",
    ".swad.",
    "..sd..",
    "..a...",
    "..s...",
    "..d..."
  ];

  const helixC = [
    "..sa..",
    "...sd.",
    ".swad.",
    ".ds...",
    "..sa..",
    "...sd.",
    ".swad.",
    "..ds..",
    "..as..",
    "...d..",
    "..s...",
    "..d..."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const turn = Math.sin((t * Math.PI) / 30);
    const ph = Math.floor((t / N) * 12) % 3;
    const helix = ph === 0 ? helixA : ph === 1 ? helixB : helixC;

    // らせん部分
    for (let j = 0; j < helix.length; j++) {
      const r = helix[j];
      for (let i = 0; i < r.length; i++) {
        let ch = r[i];
        if (ch === "a" && (j + Math.floor(t / 5)) % 4 === 0) ch = "w";
        dot(8 + i, 8 + j, ch);
      }
    }

    // 横木のハンドルがわずかに傾く
    for (let j = 0; j < handle.length; j++) {
      const r = handle[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        const tilt = j < 4 ? Math.round((i - 8.5) * 0.13 * turn) : 0;
        dot(2 + i, 3 + j + tilt, ch);
      }
    }

    return canvas;
  };
})();
return corkscrew_8bit;
},
function(){
const pipingbag_8bit = (() => {
  // 絞り袋　12fps・54コマ
  const S = 22;
  const N = 54;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    s: "#847595", a: "#aea8c6", c: "#dce3f2", w: "#fffef8",
    r: "#f53a49", p: "#ff837f", d: "#565576",
    t: "#efb97c", i: "#ffe0a3", f: "#fffacc"
  };

  const bag = [
    "...ss..cc...",
    "..scwccwcs..",
    "...wcwwcs...",
    ".ccwwrrwccs.",
    "scwwrpprwwcs",
    "scwcrrrwwcas",
    ".saawwwccaas",
    "..sawwwwccas",
    "...sacwwwcas",
    "...sacwwwcas",
    "....sacccwas",
    ".....saacwas",
    "......saaas.",
    ".......ss..."
  ];

  const tip = [
    "..d..",
    ".csd.",
    "dcwsd",
    ".dsd.",
    "..d.."
  ];

  const creamSmall = [
    "ft",
    "ti"
  ];

  const creamMid = [
    "iff",
    "fti",
    ".ti"
  ];

  const creamBig = [
    ".ff.",
    "ffii",
    "iftt",
    ".tt."
  ];

  function dot(x, y, k) {
    if (k === "." || !pal[k]) return;
    ctx.fillStyle = pal[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const squeeze = pulse(t, 7, 24, 28, 49);
    const cAmt = pulse(t, 10, 28, 32, 50);

    // クリームを口金から出す
    if (cAmt > 0.65) paint(creamBig, 15, 15);
    else if (cAmt > 0.35) paint(creamMid, 15, 15);
    else if (cAmt > 0.12) paint(creamSmall, 15, 15);

    // 袋のしわがゆるやかに動く
    for (let j = 0; j < bag.length; j++) {
      const r = bag[j];
      const dx = j < 10 ? Math.round(squeeze * Math.sin(j * 0.65)) : 0;
      for (let i = 0; i < r.length; i++) dot(2 + i + dx, 2 + j, r[i]);
    }

    paint(tip, 11, 12);

    return canvas;
  };
})();
return pipingbag_8bit;
}
]);
