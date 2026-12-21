window.pixelBatch("2031-8bit",[
function(){
const walkietalkie_8bit = (() => {
  // トランシーバー　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b2639", B: "#494463", S: "#8484a3",
    O: "#ab5014", T: "#de740d", G: "#ffb91c",
    Y: "#ffed6b", R: "#f53a49", V: "#19433b", L: "#dcff7d"
  };

  const body = [
    ".SD........",
    ".BD........",
    ".BD........",
    ".BD........",
    ".BD...BBB..",
    ".BD..BBDDB.",
    ".BSBBDDDDD.",
    "DYYYYYDDYTD",
    "DGGGGGDDGTD",
    "DGYDVVVVVTD",
    "DGYDVVVVVTD",
    "DGYDVVVVVTD",
    "DGYBBBBBBTD",
    "DGYGGGGGGTD",
    "DGYDDDDDDTD",
    "DGYSSSSSSTD",
    "DGYDDDDDDTD",
    "DGOOOOOOODD"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const send = pulse(t, 7, 11, 35, 40);
    const pttDx = send > 0.5 ? 1 : 0;

    // 左の通話ボタン（押し込まれる）
    dot(4 + pttDx, 11, "S");
    dot(5 + pttDx, 11, "B");
    dot(4 + pttDx, 12, "S");
    dot(5 + pttDx, 12, "B");
    dot(4 + pttDx, 13, "B");
    dot(5 + pttDx, 13, "D");

    // 黄色と黒の無線機本体・アンテナ・音量つまみ
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(6 + i, 2 + j, body[j][i]);
    }

    // 送信時の赤い灯と緑の小窓の目盛り
    if (send > 0.65) {
      dot(12, 9, "R");
      dot(13, 9, "R");
      const levels = [2, 3, 4, 3, 2, 4];
      const n = levels[Math.floor(t / 2) % 6];
      for (let i = 0; i < n; i++) {
        for (let h = 0; h <= i && h < 3; h++) {
          dot(10 + i, 13 - h, "L");
        }
      }
    }
    return canvas;
  };
})();
return walkietalkie_8bit;
},
function(){
const flipphone_8bit = (() => {
  // 折りたたみ携帯電話　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#403047", B: "#565576", A: "#afc3e2", C: "#9ce1ff",
    W: "#fffcf5", M: "#781734", E: "#ba1435", R: "#f3374e",
    P: "#ff9090", L: "#aced55"
  };

  const upper = [
    ".PPPPPPPR.",
    "PRRDBBDDRM",
    "PRDBBBBBDM",
    "PRDBBBABDM",
    "PRDBBABBDM",
    "PRDBABBBBM",
    "PRDDDDDDDM",
    ".MMBBBBMM."
  ];

  const lower = [
    ".EBBBBBBE.",
    "PRRMAAMMRM",
    "PRMAABBMEM",
    "PRRMMMMRRM",
    "PRAAARAAEM",
    "PRMMMRMMEM",
    "PRAAARAAEM",
    "PRMMMRMMEM",
    "PRAAARAAEM",
    ".MMMMMMMM."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const fold = pulse(t, 6, 24, 29, 45);
    const lit = t >= 45 && t < 69;

    // 下半分（丸い操作ボタンとキー）
    for (let j = 0; j < lower.length; j++) {
      for (let i = 0; i < lower[j].length; i++) dot(6 + i, 10 + j, lower[j][i]);
    }
    // ヒンジの銀金具
    dot(7, 10, "A"); dot(14, 10, "A");

    // 上半分（手前に傾いて閉じる動き）
    const h = Math.max(3, Math.round(8 * (1 - 0.62 * fold)));
    for (let j = 0; j < h; j++) {
      const sj = Math.min(7, Math.round(j * 7 / Math.max(1, h - 1)));
      const y = 10 - h + j;
      for (let i = 0; i < upper[sj].length; i++) dot(6 + i, y, upper[sj][i]);
    }

    // 開き直したときの液晶とキー点灯
    if (lit) {
      for (let j = 2; j <= 5; j++) {
        for (let i = 2; i <= 7; i++) {
          dot(6 + i, 2 + j, (i + j === 6 || i + j === 7) ? "W" : "C");
        }
      }
      dot(13, 3, "L");
      for (let row = 0; row < 3; row++) {
        const ky = 14 + row * 2;
        if (t > 47 + row && t < 63 + row) {
          dot(8, ky, "W"); dot(9, ky, "W");
          dot(12, ky, "W"); dot(13, ky, "W");
        }
      }
    }
    return canvas;
  };
})();
return flipphone_8bit;
},
function(){
const simcard_8bit = (() => {
  // SIMカード　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#403047", S: "#8393b4", A: "#afc3e2", C: "#dfefff", W: "#fffcf5",
    H: "#7a372a", O: "#a75a1a", T: "#e28b1a", G: "#ffc83c", Y: "#ffef82"
  };

  const card = [
    ".AWWWWWWWWA...",
    "CWWWWWWWWWWAA.",
    "CWWWWWWWWWWWAA",
    "CWWWWWWWWWWWWS",
    "CWWWWWWWWWWWWS",
    "CWWWWWWWWWWWWS",
    "CWWWWWWWWWWWWS",
    "CWWWWWWWWWWWWS",
    "CWWWWWWWWWWWWS",
    "CWWCCCCCCCCCCS",
    "CWWCCCCCCCCCCS",
    "CWWCCCCCCCCCCS",
    "CWWCCCCCCCCCCS",
    "CWWCCCCCCCCCCS",
    "CWWCCCCCCCCCCS",
    "CWWCCCCCCCCCCS",
    "ACCCCCCCCCCCAS",
    ".SSSSSSSSSSSS."
  ];

  const gold = [
    ".OYYYYGOOO.",
    "OYYTHGHTGGO",
    "OGGTHGHTGGO",
    "OHHHGGGHHHO",
    "OGGHGGGHTGO",
    "OTTHGGGHTGO",
    "OHHHGGGHHHO",
    "OGGTHGHTGTO",
    ".OOHHOOOOH."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;

    // 白い通信カード（右上斜めカット）
    for (let j = 0; j < card.length; j++) {
      for (let i = 0; i < card[j].length; i++) dot(4 + i, 2 + j, card[j][i]);
    }

    // 金色の接点とすっきりした溝（光が順に渡る）
    const band = Math.round(t * 0.42) - 4;
    for (let j = 0; j < gold.length; j++) {
      for (let i = 0; i < gold[j].length; i++) {
        const c = gold[j][i];
        if (c === ".") continue;
        const d = i + Math.round(j * 0.5) - band;
        const col = (c !== "H" && d >= 0 && d <= 1) ? (d === 0 ? "W" : "C") : c;
        dot(5 + i, 7 + j, col);
      }
    }

    if (t >= 26 && t <= 34) {
      dot(10, 10, "W");
      if (t >= 29 && t <= 31) {
        dot(9, 10, "W"); dot(11, 10, "W");
        dot(10, 9, "W"); dot(10, 11, "W");
      }
    }
    return canvas;
  };
})();
return simcard_8bit;
},
function(){
const rammodule_8bit = (() => {
  // メモリーモジュール　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#272236", B: "#44475d", S: "#686d85",
    V: "#0e3c34", N: "#166348", U: "#1d9c65", L: "#86ff96",
    O: "#cf722e", G: "#ffbd32", W: "#fffcf5"
  };

  const board = [
    ".UUUUUUUUUUUUUUUU.",
    "NUNNNNNLLLLNNNNNUN",
    "NU.BS.BS.BS.BS.BUN",
    "NN.DD.DD.DD.DD.DNN",
    "NN.DD.DD.DD.DD.DNN",
    "NUUNUUNUUNUUNUUNUN",
    "VVVVVVVVVVVVVVVVVV",
    "VVGOGOGO.GOGOGOGOV",
    ".VGOGOGO.GOGOGOGV."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;

    // 緑の基板と黒いチップ・金端子（中央左寄りに切れ目）
    for (let j = 0; j < board.length; j++) {
      for (let i = 0; i < board[j].length; i++) {
        const c = board[j][i];
        if (c === "." && j >= 2 && j <= 4 && i >= 1 && i <= 16) dot(2 + i, 7 + j, "N");
        else if (c === "." && j === 7 && i === 8) continue;
        else dot(2 + i, 7 + j, c);
      }
    }

    // 左から金端子が光る
    const gx = 3 + Math.round(t * 0.34) - 2;
    for (let x = 4; x <= 18; x++) {
      if (x === 10 || Math.abs(x - gx) > 1) continue;
      dot(x, 14, "W");
      dot(x, 15, "G");
    }

    // 基板の配線をたどる小さな緑の光
    for (let c = 0; c < 5; c++) {
      const k = t - 8 - c * 8;
      if (k < 0 || k > 5) continue;
      const lx = 5 + c * 3;
      const ly = 13 - k;
      if (ly >= 8) dot(lx, ly, k < 4 ? "L" : "W");
    }
    return canvas;
  };
})();
return rammodule_8bit;
},
function(){
const motherboard_8bit = (() => {
  // マザーボード　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171926", S: "#8393b4", A: "#afc3e2", C: "#dfefff",
    N: "#12473f", U: "#2d9272", L: "#93ffc7",
    R: "#f53a49", G: "#ffbd32", d: "#5bd4ff"
  };

  const pcb = [
    "..KKKKKKKKKKKKKK..",
    ".KNNNNNNNNNNNNNNK.",
    ".KNUNNNNSNNNNNUNK.",
    "AASNNNNSSSSSSNGUGK",
    "CSSNNNSAWWWACNGUGK",
    "AASNNNSACAAASNGUGK",
    "KNNNNNSAAAAASNGUGK",
    "AASNNNSACAAASNKUK.",
    "CSSNNNSASSSASNGUGK",
    "AASNNNSSSSSSSNKUK.",
    "KNNNUNNNNNUNNNGUGK",
    "AASNRRNNNNNNNNNNK.",
    "CSSNddddCddddNNNK.",
    "AASNNNNNNNNNNSSNK.",
    "KNNNAAAACAAASCCSK.",
    "AASNNNNNNNNNSACSK.",
    ".KNKGGKAAAAANSSNK.",
    "..KKKKKKKKKKKKKK.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;

    for (let j = 0; j < pcb.length; j++) {
      for (let i = 0; i < pcb[j].length; i++) dot(2 + i, 2 + j, pcb[j][i]);
    }

    // 小さな通電灯が点く
    if (t > 3 && t < 47) {
      dot(6, 13, "R");
      dot(7, 13, "R");
    }

    // 基板の線をたどって光が走る
    for (let i = 0; i < 3; i++) {
      const k = t - 6 - i * 8;
      if (k < 0 || k > 10) continue;
      const x = 10 + Math.max(0, k - 2);
      const y = 11 + Math.min(2, k);
      if (x <= 15) dot(x, y, k % 2 === 0 ? "L" : "C");
    }
    // 丸い電池のきらめき
    if (t > 25 && t < 38) dot(16, 16, "G");
    return canvas;
  };
})();
return motherboard_8bit;
},
function(){
const networkswitch_8bit = (() => {
  // スイッチングハブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#202043", B: "#204890", S: "#2c6ac0", A: "#549ae5",
    C: "#88c1fa", W: "#dcf8ff", T: "#ef9945", G: "#ffbd32",
    Y: "#fff38b", L: "#aced55"
  };

  const hub = [
    "...CCCCCCCCCCCCCA.",
    "..ACCCCCCCCCCCCAAS",
    ".ACCCCCCCCCCCCCASS",
    "AAAAAAAAAAAAAAAASS",
    "ASSSSSSSSSSSSSSADS",
    "ABBBBBBBBBBBBBBDBS",
    "ABDDDBDDDBDDDBDBDS",
    "ABDGDBDGDBDGDBDBDS",
    "ABDDDBDDDBDDDBDBDS",
    "ABAAAAAAAAAAAAABDD",
    "DDDDDDDDDDDDDDDD.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;

    for (let j = 0; j < hub.length; j++) {
      for (let i = 0; i < hub[j].length; i++) dot(2 + i, 5 + j, hub[j][i]);
    }

    // 各LAN端子上の緑と橙の通信灯がはっきり点滅
    for (let i = 0; i < 4; i++) {
      const k = (t * (i + 1) + i * 9) % 48;
      const lx = 4 + i * 4;
      dot(lx, 10, k < 30 ? "L" : "S");
      dot(lx + 1, 10, (k >= 16 && k < 38) ? (k % 2 ? "Y" : "T") : "S");
    }
    return canvas;
  };
})();
return networkswitch_8bit;
},
function(){
const poweradapter_8bit = (() => {
  // ACアダプター　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#17131e", D: "#302c42", B: "#484564", S: "#666784",
    A: "#9eabc9", C: "#dfefff", W: "#fffcf5",
    N: "#1a7c42", L: "#aced55"
  };

  const adapter = [
    "..WA...WA..",
    "..WC...WC..",
    "..AA...AA..",
    ".BBBBBBBBB.",
    "BASSSDDDDDB",
    "BBBBBDDDDDB",
    "BBBNDDDDDDB",
    "BBBDDDDDDDB",
    "BBDDDDDDDDB",
    "BDDDDDDDDDB",
    "KDDDDDDDDDK",
    ".KDDDDDDDK.",
    "..KKSSSKK.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const dx = Math.round(Math.sin(a) * 0.7);
    const dy = Math.round(Math.cos(a) * 0.7);

    // ゆるくしなる短いコード（下から右へ）
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const px = 7 + Math.round((10 + dx) * u);
      const py = 15 + Math.round(3.6 * Math.sin(u * Math.PI) - u * (4 - dy));
      dot(px, py, "K");
    }

    // 丸い端子（右端・金属先端つき）
    const tx = 17 + dx;
    const ty = 10 + dy;
    dot(tx, ty - 3, "W"); dot(tx + 1, ty - 3, "A");
    dot(tx, ty - 2, "C"); dot(tx + 1, ty - 2, "S");
    dot(tx, ty - 1, "B"); dot(tx + 1, ty - 1, "D");
    dot(tx, ty, "S"); dot(tx + 1, ty, "D");
    dot(tx, ty + 1, "B"); dot(tx + 1, ty + 1, "D");

    // 角の丸い黒い電源変換器と銀の差し刃
    for (let j = 0; j < adapter.length; j++) {
      for (let i = 0; i < adapter[j].length; i++) dot(2 + i, 2 + j, adapter[j][i]);
    }

    // 緑の作動灯
    if (t > 8 && t < 49) {
      dot(5, 8, "L");
      dot(6, 8, "W");
    }
    return canvas;
  };
})();
return poweradapter_8bit;
},
function(){
const wirelesscharger_8bit = (() => {
  // ワイヤレス充電器　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191d36", D: "#202949", B: "#3b4663", S: "#879ab9",
    A: "#b4c6e2", W: "#fffcfa", Z: "#146aad", X: "#12caeb", n: "#bcffff"
  };

  const dock = [
    "......AWWWWA......",
    "...AWWWWWWWWWWA...",
    ".AWWWWWWWWWWWWWWA.",
    "SWWWWWWWWWWWWWWWWS",
    "AWWWWWWBBWWWWWWWWA",
    "AWWWWWBBWWWWWWWWWA",
    "ZWWWWBBBBBBWWWWWWA",
    "BZWWWWWWWBBWWWWWSB",
    "DBZWWWWWBBWWWWWSBD",
    ".DBZSSSSBBASSSZBD.",
    "..DDBZZZZZZZZBDD..",
    "...DDDDDDDDDDDD...",
    "......KDDDDK......"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const run = t * Math.PI / 24;
    const lit = t >= 18 && t < 40;

    for (let j = 0; j < dock.length; j++) {
      for (let i = 0; i < dock[j].length; i++) dot(2 + i, 5 + j, dock[j][i]);
    }

    // 縁を周回する水色の発光帯
    for (let i = 0; i < 6; i++) {
      const a = run - i * 0.14;
      const x = 10.5 + Math.cos(a) * 8.2;
      const y = 11.1 + Math.sin(a) * 3.4;
      dot(Math.round(x), Math.round(y), i < 2 ? "n" : i < 4 ? "X" : "Z");
    }

    // 中央の稲妻の印（水色に輝く）
    const bolt = [[11, 8], [10, 9], [9, 10], [10, 10], [11, 10], [12, 10], [11, 11], [10, 12], [9, 13]];
    for (let i = 0; i < bolt.length; i++) {
      const [bx, by] = bolt[i];
      dot(bx, by, lit ? (i === 3 || i === 4 ? "n" : "X") : "B");
    }
    if (lit) {
      dot(9, 15, "X"); dot(10, 15, "n"); dot(11, 15, "X"); dot(12, 15, "X");
    }
    return canvas;
  };
})();
return wirelesscharger_8bit;
},
function(){
const flatbedscanner_8bit = (() => {
  // スキャナー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#403047", B: "#4c526c", S: "#7d8da3", A: "#afbdcd",
    C: "#dbe5ec", W: "#fffdf6", Z: "#295880", X: "#559aca",
    n: "#b1ffff", L: "#aced55"
  };

  const scanner = [
    "....ASSSSSSSSSSS..",
    "...AWWWWWWWWWWWCS.",
    "...SWCCWWWWWCCCWS.",
    "...SWCCWWWWCCCCWS.",
    "...SWCCWWWCCCCCWS.",
    "...SWCCWWCCCCCCWS.",
    "...SWCCCCCCCCCCWS.",
    "...SWDDCCCCCCDDWS.",
    "..KWWWWWWWWWWWWWK.",
    "..WWZZZZZZZZZZZWS.",
    ".WWZXXXXCCCZZXWWSS",
    ".WZZXXXCCCZZXWWSB.",
    ".WZZZZZZZZZZWWSSB.",
    "WWWWWWWWWWWWWWSB..",
    "ACDDDDWCCCCWWASB..",
    "ACDBBWLCCCCCAASB..",
    "AAAAAAAAAAAAAAB...",
    ".DDDDDDDDDDDDD...."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;

    for (let j = 0; j < scanner.length; j++) {
      for (let i = 0; i < scanner[j].length; i++) {
        const c = scanner[j][i];
        dot(2 + i, 2 + j, c === "K" ? "B" : c);
      }
    }

    // ガラス台の下を手前へ移動して戻る細い水色の光
    const run = pulse(t, 6, 39, 43, 63);
    if (t >= 5 && t < 65) {
      const ly = 11 + Math.round(run * 2.4);
      const sx = 5 - Math.round(run * 0.8);
      for (let x = sx; x <= sx + 10; x++) {
        dot(x, ly, x % 3 === 0 ? "W" : "n");
      }
      if (t % 10 < 6) dot(8, 17, "L");
      else dot(8, 17, "B");
    } else {
      dot(8, 17, "S");
    }
    return canvas;
  };
})();
return flatbedscanner_8bit;
},
function(){
const filamentprinter_8bit = (() => {
  // 3Dプリンター　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#161726", D: "#28263b", B: "#494a61", S: "#79809b",
    A: "#afc3e2", R: "#f53a49", O: "#ec5012", T: "#ff8b22",
    G: "#ffbd39", X: "#24ccb8"
  };

  const frameBox = [
    "GGSSSSSSSSSSSSGG",
    "OKB..........BKO",
    "OTDDDDDDDDDDDDTO",
    "OOBBBBBBBBBBBBOO",
    "KKD..........DKK",
    "DSD..........DSD",
    "DSD..........DSD",
    "DSD..........DSD",
    "DSD..........DSD",
    "DSD..........DSD",
    "DSBBBBBBBBBBBBSD",
    "DSSXXDGOSSSSSSSD",
    "DDXXXDOOSSSSSSSD",
    ".DDKKKKKKKKKKDD."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const nx = 9 - Math.round(Math.cos(2 * a) * 3.1);
    const bedDy = Math.round(pulse(t, 5, 39, 44, 61) * 1.4);

    // 造形台（わずかに下がる）
    for (let x = 6; x <= 15; x++) {
      dot(x, 14 + bedDy, "A");
      dot(x, 15 + bedDy, "T");
    }

    // 門形の枠（黒と橙）
    for (let j = 0; j < frameBox.length; j++) {
      for (let i = 0; i < frameBox[j].length; i++) dot(3 + i, 6 + j, frameBox[j][i]);
    }

    // 上の材料リール（回転）
    const rot = Math.floor(t / 8) % 2;
    dot(9, 2, "S"); dot(10, 2, "G"); dot(11, 2, "S");
    dot(8, 3, "G"); dot(9, 3, rot ? "O" : "T"); dot(10, 3, "B"); dot(11, 3, rot ? "T" : "O"); dot(12, 3, "O");
    dot(8, 4, "O"); dot(9, 4, "B"); dot(10, 4, "K"); dot(11, 4, "B"); dot(12, 4, "O");
    dot(9, 5, "O"); dot(10, 5, "O"); dot(11, 5, "D");

    // リールからノズルへのオレンジの糸
    const midX = Math.round((10 + nx + 1) / 2);
    dot(midX, 6, "T"); dot(nx + 1, 7, "T");

    // 横棒について左右に動くノズル
    dot(nx, 8, "O"); dot(nx + 1, 8, "R"); dot(nx + 2, 8, "O");
    dot(nx, 9, "O"); dot(nx + 1, 9, "S"); dot(nx + 2, 9, "O");
    dot(nx, 10, "D"); dot(nx + 1, 10, "T"); dot(nx + 2, 10, "D");
    dot(nx + 1, 11, "G");
    dot(nx + 1, 12, "D");

    return canvas;
  };
})();
return filamentprinter_8bit;
}
]);
