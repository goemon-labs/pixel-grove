window.pixelBatch("2751-8bit",[
function(){
const maritozzo_8bit = (() => {
  // マリトッツォ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#662e14", r: "#944a1c", o: "#c4702a", l: "#e69842", h: "#fac266", g: "#ffe4a0",
    m: "#f4daa8", u: "#cea268",
    s: "#8698b8", a: "#bcc8e0", c: "#dde4f2", w: "#f8faff", p: "#ffffff"
  };

  // 丸いきつね色のブリオッシュ上蓋と下生地
  const topBun = [
    ".....lllllllo....",
    "...lhhgglllooo...",
    "..lhhhllllooooor.",
    ".lhhllllllooooorr",
    ".llooooorrrrroorr",
    "dmmmmmmmmmmmmmumd",
    "dddddddddddddrrdd"
  ];

  const botBun = [
    "ddddmdddddmmmdddd",
    ".orrmmmmmmmmuurr.",
    "..ooorrrrrrrddd..",
    "....ddddddddd...."
  ];

  // たっぷりの白い生クリーム（青灰の陰で背景から浮かせる）
  const cream = [
    ".awwwwwwwwwwccaa.",
    "cwwwwwwwwwwwcccas",
    "cwwwwwwwwwwcccass",
    "cwwwwwwwwwcccass.",
    ".accccccccassss..",
    "..asssssssssss..."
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
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jx = Math.round(Math.sin(phase) * 0.6);
    const jy = Math.cos(phase * 2) > 0.65 ? 1 : 0;
    const shineX = 5 + Math.round((0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 9);

    paint(botBun, 2, 15);
    paint(cream, 2 + jx, 10 + jy);
    // 生クリーム表面をすべるつや
    const gx = Math.max(4, Math.min(14, shineX + jx));
    dot(gx, 11 + jy, "p");
    dot(gx + 1, 11 + jy, "p");
    dot(gx, 12 + jy, "p");
    dot(gx - 1, 12 + jy, "w");
    paint(topBun, 2, 4);
    // 上蓋のつや
    dot(6, 6, "g");
    dot(7, 6, "g");
    return canvas;
  };
})();
return maritozzo_8bit;
},
function(){
const egg_tart_8bit = (() => {
  // エッグタルト　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#663012", r: "#924c1a", o: "#c27226", l: "#e49c42", h: "#f8c66c",
    e: "#bc7410", y: "#e4a016", g: "#fac62c", b: "#ffe25e", w: "#fff8ba",
    k: "#52220e", t: "#883e12"
  };

  // 幾重ものきつね色パイ生地と焼き目のついた黄金カスタード
  const art = [
    "....llhhohhl.....",
    "..llhggyygghho...",
    ".lhgyggkkggyyor..",
    ".ooygbbggktgyor..",
    "lhygbbgggyggygo..",
    "ohgykgtyggggyyor.",
    ".orllggyygglroo..",
    ".oroolhhhhlooor..",
    ".dlolrrrorrlood..",
    "..dloloooorood...",
    "..drorllororrd...",
    "...droororrod....",
    "...dddddddddd....",
    ".....dddddd......"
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
    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }
    // 中央カスタードの波打ちと焼き目の光沢
    const sx = 6 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 4);
    const sy = 6 + Math.round((0.5 + 0.5 * Math.cos(phase)) * 2);
    dot(sx, sy, "w");
    dot(sx + 1, sy, "b");
    if (Math.sin(phase * 2) > 0.3) {
      dot(10, 6, "w");
      dot(11, 7, "b");
    }
    if (Math.cos(phase) > 0.25) {
      dot(7, 9, "b");
      dot(8, 9, "w");
    }
    return canvas;
  };
})();
return egg_tart_8bit;
},
function(){
const lemon_tart_8bit = (() => {
  // レモンタルト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#683416", r: "#985220", o: "#c67a30", l: "#e8a64c", h: "#fcd07c",
    e: "#be840e", y: "#e6b216", g: "#fad626", b: "#ffec5c", p: "#fffab6",
    s: "#9ca8c2", a: "#c8d0e4", w: "#f0f2fa", q: "#ffffff", t: "#e0a85c"
  };

  // 波型タルト台と鮮やかな黄色レモンクリーム、白メレンゲ飾り
  const art = [
    ".........qt.......",
    "........qwta......",
    ".......qwwaas.....",
    "....hlhwwaaashl...",
    "..hlgggyeessyygl..",
    ".hggbbggggggggyr..",
    ".lgbbgggbbggggyor.",
    "rllggggggggggyyorr",
    "hohrrggggggyrrohhd",
    ".ollhohhhhohrllod.",
    ".orllorooorolllrd.",
    "..orlloooororord..",
    "..ddroroororood...",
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
    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }
    // 斜めにゆっくり流れるクリームのつや
    const sweep = -2 + Math.round((t / N) * 14);
    for (let j = 4; j <= 8; j++) {
      for (let i = 2; i <= 14; i++) {
        if (art[j][i] !== "g" && art[j][i] !== "b") continue;
        const d = i + j - (sweep + 5);
        if (d === 0 || d === 1) dot(2 + i, 4 + j, "p");
      }
    }
    // メレンゲ先のきらり
    const spark = Math.sin(phase * 2);
    if (spark > 0.25) {
      dot(12, 3, "q");
      dot(11, 3, "q");
      dot(13, 3, "q");
      dot(12, 2, "q");
      dot(12, 4, "q");
    } else if (spark > -0.25) {
      dot(12, 3, "q");
    }
    return canvas;
  };
})();
return lemon_tart_8bit;
},
function(){
const madeleine_cake_8bit = (() => {
  // マドレーヌ　12fps・48コマ
  const S = 21;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#86481a", r: "#b06c28", o: "#d6943c", l: "#eeba5c", h: "#fad884", g: "#fff0b4", w: "#fffce0"
  };

  // ふっくら丸みのある帆立貝型マドレーヌ（7本の縦筋と香ばしい焼き縁）
  const base = [
    "....hh.hh.hh.....",
    "..lhlolhlolhlo...",
    ".hlolhlolhlohlr..",
    "lhlolhlolhlohlor.",
    "olholhlolhllohord",
    "olhloohlolhloordd",
    ".ollolhollloorrd.",
    ".rollollloooorrd.",
    "..rrooolloorrddd.",
    "...rrrooooorrdd..",
    "....rrooorrddd...",
    ".....drrorddd....",
    "......dddddd....."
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
    const puff = Math.sin(phase - Math.PI / 2) > 0.35 ? 1 : 0;
    const sheenCol = 2 + Math.round((t / N) * 11);

    // 生地がわずかにふっくら膨らんで戻る
    if (puff) {
      dot(6, 3, "h"); dot(7, 3, "h");
      dot(9, 3, "h"); dot(10, 3, "h");
      dot(12, 3, "h"); dot(13, 3, "l");
    }
    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 貝の縦筋に沿って優しい光沢が順に移る
        if ((ch === "h" || ch === "l") && Math.abs(i - sheenCol) <= 1 && j >= 1 && j <= 7) {
          ch = i === sheenCol ? "w" : "g";
        }
        dot(2 + i, 4 + j, ch);
      }
    }
    return canvas;
  };
})();
return madeleine_cake_8bit;
},
function(){
const financier_cake_8bit = (() => {
  // フィナンシェ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#683012", r: "#984e1a", o: "#c67628", l: "#dc9c38", h: "#f2c052", g: "#fede7c", p: "#fff2b2", w: "#fffde4"
  };

  // 金塊型の長方形フィナンシェ（縁が香ばしく焼けた黄金色）
  const art = [
    ".........rrr......",
    ".......rrllorr....",
    ".....rrlhhhllor...",
    "...rrllhhggghhor..",
    "..rllhhggggghhlod.",
    ".rllhhgggghhhllord",
    ".ollhgggggghhlorrd",
    ".orllhhggghhloorrd",
    "..ollhhghhhloorrd.",
    "..ooorlllhllorrd..",
    "..dlooorllorrdd...",
    "...dlooooorrdd....",
    "....dlooorrdd.....",
    ".....ddoodd......."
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
    const sweep = Math.round((t / N) * 18);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 焦がしバターのしっとりしたつやが上面をゆっくり滑る
        if ((ch === "g" || ch === "h") && j >= 2 && j <= 9 && Math.abs((i - j * 0.6) - (sweep - 3)) <= 1.2) {
          ch = "p";
        }
        dot(2 + i, 4 + j, ch);
      }
    }
    // 端の角がきらりと光る
    const sp = Math.sin(phase * 2 - 0.6);
    if (sp > 0.35) {
      dot(8, 13, "w");
      if (sp > 0.7) {
        dot(7, 13, "p"); dot(9, 13, "p");
        dot(8, 12, "p"); dot(8, 14, "p");
      }
    }
    return canvas;
  };
})();
return financier_cake_8bit;
},
function(){
const french_toast_8bit = (() => {
  // フレンチトースト　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#622e12", r: "#924a1a", o: "#c2702a", c: "#d4983e", l: "#ecbc5c", h: "#fada86",
    s: "#74280a", a: "#ac4a10", m: "#e0781c", g: "#ffd874",
    u: "#cea02a", y: "#f4d858", b: "#fff49e", w: "#ffffe2"
  };

  // 厚切り食パンに黄金の焼き目と琥珀のシロップ
  const art = [
    "........rr........",
    "......rrllrr......",
    "....rrlhhhllrr....",
    "..rrlhhmaaahlhrr..",
    ".rlhhmaaaaaamhhrr.",
    "rlhmaaaammmmaahlod",
    "rhhmmaaammmmaamhld",
    "drrlmaamammmamlorr",
    "dcllrrammmmamroord",
    "dclcllammmmarclood",
    "dcclcamgsamcaloord",
    ".dclclmmamamloord.",
    "..dccllsmamloord..",
    "...dccllaaloord...",
    "....dcclloordd....",
    ".....ddorordd.....",
    ".......dddd......."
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
    const melt = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const dropStep = Math.floor((t / N) * 4);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 3 + j, row[i]);
    }
    // 側面へ伝う琥珀のシロップのつや
    dot(9, 10 + (dropStep % 3), "g");
    dot(11, 11 + ((dropStep + 1) % 3), "g");
    if (melt > 0.45) {
      dot(9, 15, "s"); dot(9, 14, "a");
      dot(12, 14, "s");
    }
    // 上でとろける四角いバター
    const by = melt > 0.55 ? 7 : 6;
    const bRows = melt > 0.55
      ? ["..uy..", ".wbbu.", "uybyu.", ".susu."]
      : ["..wb..", ".wbbu.", "ubbbu.", "uyyuu."];
    for (let j = 0; j < bRows.length; j++) {
      for (let i = 0; i < bRows[j].length; i++) dot(8 + i, by + j, bRows[j][i]);
    }
    return canvas;
  };
})();
return french_toast_8bit;
},
function(){
const creme_brulee_8bit = (() => {
  // クレームブリュレ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#7a86a4", a: "#a4b0cc", c: "#ced6e8", w: "#f0f2f8", q: "#ffffff",
    k: "#36120a", d: "#62220c", r: "#963e10", o: "#ca681a", l: "#ee9e34", g: "#ffe088", p: "#fffcde"
  };

  // 白い縦筋ココット皿と濃い飴色のパリパリカラメル
  const art = [
    "....qqqqwwqqqq....",
    "..qqwkkkddkkkwcc..",
    ".qwkkdrrorrodkkcc.",
    "qwkkdrorllordrkkca",
    "qwkkdrrorrodrdkkca",
    ".qwkdrrdorrokdkcc.",
    ".qqwwkkddddkkwcca.",
    "..qqqqqqwwwwwcca..",
    "qqwccawccwcaacassa",
    "qwccawccwccacasssa",
    "qwccawccwccacasssa",
    ".wccawccwccacassa.",
    ".acccawccwcaacssa.",
    "..ssssssasssssss.."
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
    const sweep = -1 + Math.round((t / N) * 14);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // ガラスのような斜めの光沢が焼き目を滑る
        const isCaramel = (ch === "k" || ch === "d" || ch === "r" || ch === "o" || ch === "l");
        if (isCaramel && j >= 1 && j <= 5) {
          const d = (i + j) - (sweep + 3);
          if (d === 0) ch = "p";
          else if (d === 1 || d === -1) ch = "g";
        }
        dot(2 + i, 4 + j, ch);
      }
    }
    // 表面のきらめき
    if (Math.sin(phase * 2) > 0.45) {
      dot(8, 6, "p");
      dot(7, 6, "g"); dot(9, 6, "g");
      dot(8, 5, "g"); dot(8, 7, "g");
    }
    return canvas;
  };
})();
return creme_brulee_8bit;
},
function(){
const affogato_bowl_8bit = (() => {
  // アフォガート　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#6882a8", u: "#98b4d6", c: "#c6dcf4", q: "#f4faff",
    k: "#2e160e", d: "#522814", r: "#7e4220", o: "#b06c36", l: "#e0a86a", g: "#fce8c0",
    s: "#a6b0c6", a: "#ced6e8", w: "#f2f4fa", p: "#fffffc"
  };

  // 透明な丸い小鉢と濃いエスプレッソ液面
  const backRim = [
    "...qccuuuuuuuub..."
  ];

  const bowl = [
    "uudrrkddddddkrrdcu",
    "uukoddddorrrddokcu",
    "qqqccccccuuuuuubbb",
    "qcqddddorrrddkdkbu",
    "qckkdddrrordddkdbu",
    ".qckdddddodddkdbu.",
    ".ukkkkddddddkkkbb.",
    "..uukkkddddkkkbb..",
    "...ucuuubbbbbbb...",
    ".....qccuuubb.....",
    "....qcucuuuubb...."
  ];

  // 丸いバニラアイス玉（上から濃いエスプレッソがとろり）
  const scoop = [
    "...gddddk...",
    "..dgdddddk..",
    ".dgooodordk.",
    "pwwkrdkoodws",
    "pwwwwwkwoass",
    ".awwwwaaass."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x0, y0) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) dot(x0 + i, y0 + j, rows[j][i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sink = Math.sin(phase - Math.PI / 2) > 0.35 ? 1 : 0;

    paint(backRim, 2, 7);
    paint(bowl, 2, 8);
    // エスプレッソ液面の揺れとハイライト
    const rx = 5 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 6);
    dot(rx, 9, "l");
    if (rx + 1 < 16) dot(rx + 1, 9, "g");
    // アイスがほんの少し沈んで戻る
    paint(scoop, 5, 3 + sink);
    // バニラビーンズの粒
    dot(7, 7 + sink, "d");
    dot(12, 7 + sink, "d");
    // 手前のガラス縁を重ねて立体感を出す
    for (let x = 4; x <= 17; x++) {
      dot(x, 10, x < 11 ? "q" : "c");
    }
    return canvas;
  };
})();
return affogato_bowl_8bit;
},
function(){
const gelato_cone_8bit = (() => {
  // 二段ジェラート　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#663414", r: "#98541e", o: "#c67e30", l: "#eaaa4e", h: "#fcd482",
    f: "#3e6c30", g: "#68a24c", m: "#98d070", n: "#c4ec98", k: "#744a26",
    v: "#7a122a", b: "#b81e3a", e: "#ea3a54", p: "#fc7488", w: "#ffced8"
  };

  // 赤ベリー（上段）・淡い緑ピスタチオ（下段）・網模様コーン
  const art = [
    "...weeeeeb...",
    "..wppeeeeeb..",
    ".wppeeeeeebv.",
    ".weeeeeeeebv.",
    "..peeeeebbv..",
    ".nmmmbvmmggf.",
    "nmmmmmgkggmgf",
    "mmmmkmmmmggff",
    ".fmmmmmmggff.",
    ".hlloolloorr.",
    "..rlolrlord..",
    "..olrlolrrd..",
    "...rorlord...",
    "...lolrrd....",
    "....rord.....",
    "....lrd......",
    ".....d......."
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
    const dripLen = 1 + Math.round(Math.sin((t / N) * Math.PI) * 3);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) dot(5 + i, 2 + j, row[i]);
    }
    // 上段のつやの揺れ
    if (Math.sin(phase) > 0) {
      dot(7, 4, "w");
    } else {
      dot(8, 3, "w");
    }
    // 上段ベリーの縁から一筋とろける
    for (let k = 0; k < dripLen; k++) {
      dot(9, 7 + k, k === dripLen - 1 ? "w" : "e");
      dot(10, 7 + k, k === dripLen - 1 ? "e" : "b");
    }
    return canvas;
  };
})();
return gelato_cone_8bit;
},
function(){
const cinnamon_roll_8bit = (() => {
  // シナモンロール　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#7e421a", r: "#ac6428", o: "#d6903e", l: "#f2b862", h: "#feda8a",
    k: "#38160c", n: "#5e2812",
    s: "#929ebc", a: "#bcc6de", c: "#e4e8f4", w: "#ffffff",
    u: "#a4bcde", q: "#fafcff"
  };

  // きつね色とこげ茶の渦巻きに白いアイシングがとろりとかかる丸い焼きパン
  const art = [
    "...oolwwwloooo...",
    "..llwcnllnwlloo..",
    ".olwwkllkkwnllor.",
    "olwclnknwlkkwllor",
    "ollnwlkkwnklwwlor",
    ".ollwwknlwkllwwr.",
    ".orllwwllwcllwor.",
    "oororwcoowcooword",
    "oodoowaoooaoowood",
    ".oodoowoooaoowdd.",
    "..ddoooaaaooood..",
    "....dddddddddd..."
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
    const ooze = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 7 + j, row[i]);
    }
    // 垂れるアイシング筋がわずかに伸び縮み
    const d1 = Math.round(ooze * 1.4);
    const d2 = Math.round((1 - ooze) * 1.4);
    dot(8, 16 + d1, "c"); dot(8, 17 + d1, "a");
    dot(12, 16 + d2, "w"); dot(12, 17 + d2, "a");
    dot(16, 15 + d1, "c");
    // 温かな湯気がかすかに昇る
    const cols = [8, 13];
    for (let k = 0; k < cols.length; k++) {
      const shift = Math.floor((t + k * 14) / 12) % 3;
      const sx = cols[k] + (Math.sin(phase + k * 2.5) > 0 ? 1 : 0);
      const sy = 5 - shift;
      dot(sx, sy, "q");
      if (sy - 1 >= 2) dot(cols[k], sy - 1, "u");
    }
    return canvas;
  };
})();
return cinnamon_roll_8bit;
}
]);
