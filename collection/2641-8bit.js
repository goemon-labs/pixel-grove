window.pixelBatch("2641-8bit",[
function(){
const spaceport_base_8bit = (() => {
  // 宇宙基地　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#edf4ff", A: "#c2cfe3", M: "#91a1bd", S: "#667491", D: "#3a4159",
    b: "#1d4d75", c: "#dcffff", C: "#6ef5ff",
    R: "#f25750", K: "#14192b"
  };

  const base = [
    "..............D.....",
    ".............MSD....",
    ".............MSD....",
    "............MMMMD...",
    ".............MSD....",
    ".............MSD....",
    "....M.......MMMMD...",
    "....D........MSD....",
    "...WWLL.....MMMMD...",
    "..WWLLLM.....MSD....",
    ".WWLLAAAM....MSD....",
    ".WLAMMMMMM..MMMMD...",
    ".WLMCCCMMS...MSD....",
    ".WLMbbbMMS...MSD....",
    ".AMMMMMMMS...MSD....",
    "MMMMMMMMMMMMMMMMMD..",
    "SSSSSSSSSSSSSSSSSD.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const dish = Math.floor(t / 8) % 6;
    const redOn = (t % 16) < 8;

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // パラボラアンテナがゆっくり左右へ向きを変える
    if (dish === 0 || dish === 3) {
      dot(5, 9, "Z"); dot(6, 9, "W"); dot(7, 9, "S");
      dot(6, 10, "M");
    } else if (dish === 1 || dish === 2) {
      dot(6, 8, "Z"); dot(7, 9, "W"); dot(7, 10, "S");
      dot(6, 10, "M");
    } else {
      dot(5, 8, "Z"); dot(5, 9, "W"); dot(6, 10, "S");
      dot(6, 9, "M");
    }

    // 白ドーム右・下縁を少し引き締めて背景に埋もれないようにする
    dot(8, 12, "S"); dot(9, 13, "S"); dot(10, 14, "S"); dot(11, 15, "D");

    // 発射塔の誘導灯（赤と青が交互に点滅）
    dot(16, 3, redOn ? "R" : "C");
    dot(16, 7, redOn ? "C" : "R");
    dot(16, 11, redOn ? "R" : "c");
    dot(16, 15, redOn ? "c" : "R");
    // 基地入口の青パネル
    dot(6, 16, "C"); dot(7, 16, "c"); dot(8, 16, "C");
    // 白ドーム左上のハイライト
    dot(4, 13, "Z"); dot(5, 12, "Z");
    return canvas;
  };
})();
return spaceport_base_8bit;
},
function(){
const cyber_skyscraper_8bit = (() => {
  // サイバー高層ビル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    K: "#14192b", D: "#181d36", N: "#253159", B: "#5470a8", b: "#2a7bb0",
    M: "#667491", L: "#91a1bd",
    c: "#dcffff", C: "#6ef5ff", t: "#1fc2db", d: "#127a9c",
    p: "#ffd9ef", P: "#ff7cc2", m: "#e63c94", e: "#9e1f6e",
    R: "#f25750", r: "#c92a38", Z: "#ffffff"
  };

  const base = [
    ".....M......",
    ".....M......",
    "...LLBLLL...",
    "...MNNNNM...",
    "..tNNBBNNm..",
    "..tNBBBBBm..",
    "..tNNNBBNm..",
    "..tCNNNNPm..",
    ".LLMMMMMMLL.",
    ".tNNNNNNNNm.",
    ".tNBBNNBBNm.",
    ".tNNNNNNNNm.",
    ".tNBBNBBBNm.",
    ".tNNNNNNNNm.",
    ".tCNNNNNNPm.",
    ".tNNNNNNNNm.",
    "LtNNNNNNNNmL",
    "BtNNmmmmNNmB",
    "DtNNdCCdNNmD"
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const flow = Math.floor(t / 4) % 12;
    const beacon = (t % 24) < 12;

    // ビル本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(6 + i, 3 + j, r[i]);
    }

    // 屋上の赤い航空灯が点滅
    dot(11, 2, beacon ? "R" : "r");
    dot(11, 3, beacon ? "Z" : "R");

    // 縦のネオン発光帯が下から上へ流れる
    for (let y = 7; y <= 21; y++) {
      const lx = y < 11 ? 8 : 7;
      const rx = y < 11 ? 15 : 16;
      const phase = (21 - y - flow + 24) % 6;
      dot(lx, y, phase === 0 ? "c" : phase === 1 ? "C" : phase === 2 ? "t" : "d");
      dot(rx, y, phase === 0 ? "p" : phase === 1 ? "P" : phase === 2 ? "m" : "e");
    }

    // 横の発光アクセント
    const bandY = 20 - (flow % 10);
    if (bandY >= 12 && bandY <= 20) {
      for (let x = 9; x <= 14; x++) {
        dot(x, bandY, x < 12 ? "C" : "P");
      }
    }
    return canvas;
  };
})();
return cyber_skyscraper_8bit;
},
function(){
const orbital_elevator_base_8bit = (() => {
  // 軌道エレベーター基地　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#edf4ff", A: "#c2cfe3", M: "#91a1bd", S: "#667491", s: "#586480", D: "#3a4159",
    c: "#dcffff", C: "#6ef5ff", t: "#1fc2db", d: "#127a9c"
  };

  const base = [
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    "......AWMD......",
    ".....MAWMDS.....",
    "....MWAWMDSM....",
    "...MWWWWWWWSM...",
    "..AWWMMMMMMWSD..",
    ".AWWSSSSSSSSWSD.",
    "AWWWCCCCCCCCWWWD",
    ".SSSMMMMMMMMSSS.",
    "...DDDDDDDDDD..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const tri = t < 24 ? t : 48 - t;
    const capY = 14 - Math.round((tri / 24) * 10);
    const pulse = Math.floor(t / 6) % 4;

    // 基地本体と支柱
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(4 + i, 3 + j, r[i]);
    }

    // 上端のキャップ
    dot(10, 2, "W"); dot(11, 2, "Z"); dot(12, 2, "A"); dot(13, 2, "S");

    // 支柱に沿って昇降する青い光のカプセル
    dot(10, capY, "C"); dot(11, capY, "Z"); dot(12, capY, "c"); dot(13, capY, "t");
    dot(10, capY + 1, "t"); dot(11, capY + 1, "C"); dot(12, capY + 1, "C"); dot(13, capY + 1, "d");

    // 基部の水色リングがゆっくり脈打つ
    const c1 = pulse === 0 ? "Z" : pulse === 1 ? "c" : pulse === 2 ? "C" : "t";
    const c2 = pulse === 0 ? "c" : pulse === 1 ? "C" : "t";
    for (let x = 7; x <= 16; x++) {
      dot(x, 18, x % 2 === 0 ? c1 : c2);
    }
    dot(6, 18, c2); dot(17, 18, c2);
    return canvas;
  };
})();
return orbital_elevator_base_8bit;
},
function(){
const fusion_reactor_8bit = (() => {
  // 核融合炉施設　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d", D: "#444056", K: "#14192b",
    c: "#dcffff", C: "#78ccff", B: "#2852b8", U: "#294077"
  };

  const base = [
    ".....WWWWLLAA.....",
    "...WWWLLLLLAAAM...",
    "..WWLLLLAAAMAAAM..",
    ".WWLLAAUUUUUAAAMS.",
    ".WLLAUUKKKKKUUAMS.",
    "WLLAUUKKKKKKKUAMMS",
    "WLLAUUKKKKKKKUAMMS",
    "WLLAUUKKKKKKKUAMMS",
    ".WLAAUUKKKKKUAAMS.",
    ".WLAAAUUUUUUAAAMS.",
    "..MAAAAAMMMMAAAM..",
    "...MMAAAMMMAMMM...",
    ".AAMMMSSSSSSMMMS..",
    ".SSSSSSSSSSSSSSSD."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const exp = Math.sin((t / 48) * Math.PI * 4);
    const lamp = Math.floor(t / 6) % 8;

    // トーラス外殻
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 5 + j, r[i]);
    }

    // 中央の青いプラズマ光球（規則的に膨張・収縮）
    const cx = 11, cy = 11;
    if (exp > 0.35) {
      dot(cx, cy - 1, "c"); dot(cx + 1, cy - 1, "c");
      dot(cx - 1, cy, "C"); dot(cx, cy, "Z"); dot(cx + 1, cy, "Z"); dot(cx + 2, cy, "C");
      dot(cx - 1, cy + 1, "C"); dot(cx, cy + 1, "Z"); dot(cx + 1, cy + 1, "c"); dot(cx + 2, cy + 1, "C");
      dot(cx, cy + 2, "C"); dot(cx + 1, cy + 2, "C");
    } else if (exp > -0.35) {
      dot(cx, cy - 1, "C"); dot(cx + 1, cy - 1, "C");
      dot(cx - 1, cy, "B"); dot(cx, cy, "c"); dot(cx + 1, cy, "c"); dot(cx + 2, cy, "B");
      dot(cx, cy + 1, "C"); dot(cx + 1, cy + 1, "C");
    } else {
      dot(cx, cy, "c"); dot(cx + 1, cy, "C");
      dot(cx, cy + 1, "B"); dot(cx + 1, cy + 1, "B");
    }

    // 外周の小さな冷却灯が順に点滅
    const ring = [
      [8, 6], [14, 6], [18, 9], [18, 13],
      [14, 15], [8, 15], [5, 13], [5, 9]
    ];
    for (let i = 0; i < ring.length; i++) {
      const [lx, ly] = ring[i];
      const on = i === lamp || i === (lamp + 4) % 8;
      dot(lx, ly, on ? "c" : "S");
    }
    return canvas;
  };
})();
return fusion_reactor_8bit;
},
function(){
const bio_dome_8bit = (() => {
  // バイオドーム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d",
    q: "#ccfaff", Q: "#65d1d4", t: "#2e95a1",
    l: "#a6e084", g: "#66ba63", G: "#3a874d", d: "#16332a", T: "#5c2f2a"
  };

  const base = [
    "......WQQZZWW.......",
    "....WQqQWQqQQWW.....",
    "...WQqQWWqQqqQWM....",
    "..WQQQWqqQllQQQWM...",
    ".WQqWWQQllgGQQWWQM..",
    ".WQQQllgllgGgllQWM..",
    ".tQWllGgGGgGgGgQtM..",
    "WWWWWggGgGdGggWWWWW.",
    "WQQgGGGdGTdTGdgGQQM.",
    "WQtgGGGTdTTTdGGGtQM.",
    "AALLLLLLLMMMMLLLLLS.",
    "MMMMMMMMMMMMMMMMMMS.",
    "SSSSSSSSSSSSSSSSSSS."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const mist = Math.floor(t / 8) % 6;
    const sheen = Math.floor(t / 4) % 14;

    // バイオドーム本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // ドーム内で白い細霧がふわりと吹き上がる
    const my = 12 - (mist % 4);
    dot(8 + (mist % 2), my, "Z");
    dot(15 - (mist % 2), Math.max(8, my - 1), "W");
    dot(11, Math.max(7, my - 2), "q");

    // ガラス表面を滑る白い反射帯
    for (let y = 6; y <= 14; y++) {
      for (let x = 4; x <= 18; x++) {
        const dx = x - 11;
        const dy = y - 14;
        if (dx * dx + dy * dy * 1.4 <= 60) {
          if ((x - 4) + (y - 6) === sheen) {
            if (y <= 10 || x <= 7 || x >= 15) dot(x, y, "Z");
          }
        }
      }
    }
    // 台座の入口ドア
    dot(10, 16, "d"); dot(11, 16, "S"); dot(12, 16, "d");
    dot(10, 17, "d"); dot(11, 17, "S"); dot(12, 17, "d");
    return canvas;
  };
})();
return bio_dome_8bit;
},
function(){
const desert_oasis_house_8bit = (() => {
  // 日干しれんがの家　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#f5d7a8", S: "#e0b37e", M: "#bf8a5c", B: "#976444", T: "#6c4333",
    R: "#f25750", r: "#c92a38", H: "#ff9c8a",
    b: "#55a0eb", d: "#306bc4", K: "#261b24", k: "#2e1d1c"
  };

  const base = [
    "...T........T......",
    "...T........T......",
    "..LLLLLLLLLLLMB....",
    "..LSSSSSSSSSSMB....",
    "..LSSMMSMMSMSMBBBBB",
    "..LSSBBSMSdMSMSSSSB",
    "..LSMSMSSMdMSMMMMB.",
    "..LSSSSSSSMSSMSSB..",
    "..LSSkKSSMMMSMMB...",
    "..LSKkKKSMMMMSSB...",
    "..LSKKKKSMMSSSBB...",
    "..LSKKKKSMSSBB.....",
    "..LSKKKKSMMBB......",
    "..BBBBBBBBBB......."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.9);
    const flap = Math.floor(t / 12) % 2;

    // 建物本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 6 + j, r[i]);
    }

    // 屋上の赤い布日よけ（かすかに揺れる）
    for (let x = 6; x <= 14; x++) {
      dot(x, 6, x % 3 === 0 ? "H" : "R");
      dot(x, 7, flap && x % 2 === 0 ? "R" : "r");
    }
    dot(15, 6, "r"); dot(15, 7, "r");
    if (flap) {
      dot(13, 8, "r"); dot(14, 8, "R");
    }

    // アーチ窓の青い布カーテン（風になびく）
    dot(12, 11, "b"); dot(13, 11, "d");
    dot(12, 12, "b"); dot(13 + sw, 12, "b");
    dot(13 + sw, 13, "d");

    // 屋上の支柱上端
    dot(6, 5, "T"); dot(15, 5, "T");
    // 階段段差の陰影強調
    dot(17, 13, "L"); dot(16, 15, "L"); dot(15, 17, "L");
    return canvas;
  };
})();
return desert_oasis_house_8bit;
},
function(){
const nomad_yurt_8bit = (() => {
  // 遊牧民のゲル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d",
    R: "#f25750", r: "#c92a38", E: "#8d1930", H: "#ff9c8a",
    G: "#ffc844", Y: "#fff099", T: "#a35432", K: "#2b1e1b"
  };

  const base = [
    ".......RRRRR........",
    ".....WWLLLLAAA......",
    "...WWLLLLLLAAAMM....",
    "..WLLLLLLLLAAAAMM...",
    ".WLLLLLLLLLLAAAAMM..",
    ".RRRRRRRRRRRRRRRRE..",
    ".RGRGRGRGRGRGRGRGE..",
    ".WLLLLLRRRRRAAAAAM..",
    ".WLLLLLRRGRRAAAAAM..",
    ".WLLLLLRRGRRAAAAAM..",
    ".WLLLLLRRGRRAAAAAM..",
    ".AALLLLRRGRRMMMMMS..",
    "..SSSSSSSSSSSSSSS..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const st = Math.floor(t / 8) % 6;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 4) * 0.8);

    // 丸い天窓から昇る細い白い煙
    const s1 = 6 - (st % 5);
    if (s1 >= 2) {
      dot(11 + (st % 2), s1, "Z");
      if (s1 > 2) dot(12, s1 - 1, "A");
    }
    const s2 = 6 - ((st + 2) % 5);
    if (s2 >= 2) dot(10 + ((st + 1) % 2), s2, "L");

    // ゲル本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j, r[i]);
    }

    // 中央の天窓の枠（暗くしてはっきり見せる）
    dot(10, 7, "T"); dot(11, 7, "K"); dot(12, 7, "K"); dot(13, 7, "T");
    dot(11, 6, "G"); dot(12, 6, "G");

    // 入口の赤い飾り紐（風に揺れる）
    dot(9, 15, "Y"); dot(14, 15, "Y");
    dot(9 + sw, 16, "R"); dot(14 + sw, 16, "R");
    dot(9 + sw, 17, "E"); dot(14 + sw, 17, "E");

    // 扉の真ん中の取っ手と金帯ハイライト
    dot(11, 17, "G"); dot(12, 17, "Y");
    return canvas;
  };
})();
return nomad_yurt_8bit;
},
function(){
const stilt_house_8bit = (() => {
  // 高床式住居　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    h: "#f5da8c", H: "#deb45e", s: "#b88644", M: "#8a5d32", D: "#5e3c25",
    W: "#e6b46e", o: "#cc7a44", b: "#a35432", T: "#753828", K: "#4d2424",
    Y: "#fff7ba", G: "#ffca4d",
    q: "#c4f0ff", Q: "#63c0eb", c: "#2d8ac4", d: "#1e5b8f", U: "#16385e"
  };

  const base = [
    "........hH........",
    "......hHHHMs......",
    ".....hHHHHMMs.....",
    "...hHHHHsHHMMs....",
    "..hHHHsHHHHHMsD...",
    ".hHHHHHMsHHMMsDD..",
    "DDMMMMMMMMMMMMMMD.",
    "...oWWoKKKoWWo....",
    "...oWwoKGKoWwo....",
    "...oWWoKKKoWWo....",
    "..TTTTTHHHTTTTT...",
    "...M..M.T.M..M....",
    "...M..M.H.M..M....",
    "...M..M.T.M..M....",
    "..cQQQM.H.MQQQc...",
    ".cQQQQQQQQQQQQQc..",
    "..ddccQQQQQccdd...",
    "....UUdddddUU....."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const wave = Math.floor(t / 8) % 6;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.8);

    // 高床式住居本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 3 + j, r[i]);
    }

    // 軒下に吊った布（風に小さくはためく）
    dot(6, 10, "W"); dot(6 + sw, 11, "h"); dot(6 + sw, 12, "H");
    dot(17, 10, "W"); dot(17 + sw, 11, "h");

    // 入口の暖かな灯り
    dot(11, 11, wave % 2 === 0 ? "Y" : "G");
    dot(12, 11, "G");

    // 木のはしご
    dot(10, 14, "D"); dot(12, 14, "D");
    dot(10, 15, "D"); dot(11, 15, "h"); dot(12, 15, "D");
    dot(10, 16, "D"); dot(11, 16, "H"); dot(12, 16, "D");
    dot(10, 17, "D"); dot(12, 17, "D");

    // 杭の足元の狭い水面に揺れる波紋
    const r = wave % 3;
    if (r === 0) {
      dot(5, 18, "q"); dot(8, 18, "q"); dot(14, 18, "q"); dot(17, 18, "q");
    } else if (r === 1) {
      dot(6, 18, "q"); dot(9, 19, "q"); dot(13, 19, "q"); dot(16, 18, "q");
    } else {
      dot(7, 19, "q"); dot(11, 19, "q"); dot(15, 19, "q");
    }
    return canvas;
  };
})();
return stilt_house_8bit;
},
function(){
const alpine_chalet_8bit = (() => {
  // アルプスの山小屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#eba869", o: "#cf895a", W: "#a86240", w: "#824632", T: "#5c2f2a", K: "#3b1f23",
    M: "#b9a8a4", C: "#ddd0c6", S: "#928284", D: "#4a3f4a",
    R: "#f25750", g: "#3a874d",
    Y: "#fff7ba", G: "#ffca4d", O: "#cc7a44",
    s: "#f2f6fc", a: "#d4dce8", A: "#adb7cc", u: "#828da6"
  };

  const base = [
    "...CMM...L........",
    "...MSM..LWo.......",
    "...SMS.LWwwW......",
    "...MSMLWwoWww.....",
    "...SLWWwoWWwwW....",
    "..LWwWwoWWwwWww...",
    ".LWwWWwwWWwwWWww..",
    "KTTTTTTTTTTTTTTTTK",
    "..oWoWYGYWoWYGYW..",
    "..oWoWOGOWoWOGOW..",
    "..RgRTRgRTRgRTRg..",
    "..oWWWWWWWWWWWWw..",
    "..oWWwWoTTTWoWWw..",
    "..oWWoWTKKKTWYWw..",
    "..CMCMSTKKKTSMCM..",
    "..DSDSDTTTTTDSDS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const warm = Math.sin((t / 48) * Math.PI * 2) > 0;
    const st = Math.floor(t / 8) % 6;

    // 石煙突からぽわっと昇る白い煙
    const drawSmoke = (px, py, big) => {
      if (py < 1 || py > 5) return;
      dot(px, py, "s");
      dot(px + 1, py, big ? "a" : "A");
      if (big && py > 1) {
        dot(px, py - 1, "s");
        dot(px + 1, py - 1, "A");
      }
    };
    const sy1 = 5 - (st % 5);
    drawSmoke(6 + (st % 2), sy1, st < 4);
    const sy2 = 5 - ((st + 2) % 5);
    drawSmoke(7 - (sy2 % 2), sy2, ((st + 2) % 6) < 3);

    // 山小屋本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 5 + j, r[i]);
    }

    // 格子窓の暖かな橙の灯りが揺らぐ
    dot(9, 13, warm ? "Y" : "G"); dot(10, 13, "G"); dot(11, 13, warm ? "G" : "O");
    dot(15, 13, warm ? "G" : "O"); dot(16, 13, warm ? "Y" : "G"); dot(17, 13, "G");
    dot(16, 18, warm ? "Y" : "G");

    // バルコニーの赤い花箱（くっきり見せる）
    dot(5, 15, "R"); dot(7, 15, "R"); dot(11, 15, "R"); dot(13, 15, "R"); dot(17, 15, "R");
    dot(6, 15, "g"); dot(12, 15, "g");
    // 扉取っ手
    dot(12, 18, "G");
    return canvas;
  };
})();
return alpine_chalet_8bit;
},
function(){
const lighthouse_outpost_8bit = (() => {
  // 浮遊灯台基地　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#edf4ff", A: "#bcc6dc", M: "#91a1bd", S: "#586480", D: "#3a4159", K: "#14192b",
    R: "#c92a38", H: "#ff9c8a",
    y: "#fff7ba", Y: "#ffd147",
    G: "#797791", g: "#5c5870", d: "#444056",
    c: "#dcffff", C: "#78ccff", b: "#2a7bb0"
  };

  const tower = [
    "...HR...",
    "..HRRR..",
    "..DYYD..",
    "..DyyD..",
    ".MWWWWS.",
    ".KDDDDK.",
    ".MWWWWS.",
    ".KDDDDK.",
    "LMWWMMDS",
    ".gGGddd.",
    "..ggdd..",
    "...dd..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.9);
    const side = Math.sin((t / 48) * Math.PI * 2);
    const dir = side > 0.2 ? 1 : side < -0.2 ? -1 : 0;
    const pulse = Math.floor(t / 6) % 2 === 0;

    const oy = 5 + bob;

    // 浮遊する灯台と岩塊・銀リング
    for (let j = 0; j < tower.length; j++) {
      const r = tower[j];
      for (let i = 0; i < r.length; i++) dot(8 + i, oy + j, r[i]);
    }
    // 銀色の浮遊リングを左右へ張り出して存在感を出す
    dot(6, oy + 8, "L"); dot(7, oy + 8, "M"); dot(8, oy + 8, "A");
    dot(15, oy + 8, "M"); dot(16, oy + 8, "S"); dot(17, oy + 8, "D");

    // 頂上の黄色い光条（左右へ回転）
    if (dir === 1) {
      dot(13, oy + 2, "y"); dot(14, oy + 2, "Y"); dot(15, oy + 2, "y"); dot(16, oy + 1, "Y");
      dot(14, oy + 3, "y"); dot(15, oy + 3, "Y"); dot(16, oy + 3, "Y");
    } else if (dir === -1) {
      dot(10, oy + 2, "y"); dot(9, oy + 2, "Y"); dot(8, oy + 2, "y"); dot(7, oy + 1, "Y");
      dot(9, oy + 3, "y"); dot(8, oy + 3, "Y"); dot(7, oy + 3, "Y");
    } else {
      dot(10, oy + 2, "y"); dot(11, oy + 2, "Z"); dot(12, oy + 2, "Z"); dot(13, oy + 2, "y");
      dot(11, oy + 3, "y"); dot(12, oy + 3, "Y");
    }

    // 底の青い推進光（脈打つ）
    dot(11, oy + 12, pulse ? "Z" : "c");
    dot(12, oy + 12, pulse ? "c" : "C");
    dot(10, oy + 13, pulse ? "C" : "b");
    dot(11, oy + 13, pulse ? "c" : "C");
    dot(12, oy + 13, pulse ? "C" : "b");
    if (pulse) {
      dot(11, oy + 14, "C");
    }
    return canvas;
  };
})();
return lighthouse_outpost_8bit;
}
]);
