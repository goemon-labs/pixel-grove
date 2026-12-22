window.pixelBatch("3431-8bit",[
function(){
const delivery_rover_bot_8bit = (() => {
  // 自律配送ロボット 12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#98a6c0", W: "#d8e0ee", h: "#f8faff",
    c: "#1c86ce", C: "#58daff", e: "#d6faff",
    k: "#161a28", K: "#363e52", m: "#7a88a2",
    o: "#f27238", a: "#ffc262"
  };

  // 15x8 白と水色の丸みある箱型ボディ（右向き）
  const body = [
    "..hWWWWWWWWWs..",
    ".hWcccccccccWs.",
    "sWWWWWWWWWWkkWs",
    "sWWWWWWWWWkkkWs",
    "sWCCCCCCWWkkkWs",
    "sWWWWWWWWWkkkWs",
    ".sWWWWWWWWWkWs.",
    "..KKKKKKKKKKK.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = (t % 6 === 0) ? 0 : 1;

    // 左後ろの小さな旗ポールと橙の安全旗
    dot(4, 3 + oy, "o"); dot(5, 3 + oy, "a"); dot(6, 3 + oy + (t % 6 < 3 ? 0 : 1), "o");
    dot(4, 4 + oy, "o"); dot(5, 4 + oy, "o");
    dot(4, 5 + oy, "m"); dot(4, 6 + oy, "m"); dot(4, 7 + oy, "m");

    paint(body, 3, 7 + oy);

    // 前面の黒いバイザー画面に青い波線が優しく揺れる
    for (let i = 0; i < 3; i++) {
      const wy = 10 + oy + Math.round(Math.sin(phase * 2 - i * 1.3) * 0.8);
      dot(13 + i, wy, i === 1 ? "e" : "C");
    }

    // 6輪（側面から見える3組のタイヤ＋回転リム）
    const rot = Math.floor(t / 3) % 2;
    for (let w = 0; w < 3; w++) {
      const wx = 4 + w * 5;
      const wy = 15 + oy;
      dot(wx, wy, "k"); dot(wx + 1, wy, "K"); dot(wx + 2, wy, "k");
      dot(wx, wy + 1, "K"); dot(wx + 1, wy + 1, "m"); dot(wx + 2, wy + 1, "K");
      dot(wx, wy + 2, "k"); dot(wx + 1, wy + 2, "k"); dot(wx + 2, wy + 2, "k");
      dot(wx + (rot ? 0 : 2), wy + 1, "W");
    }
    return canvas;
  };
})();
return delivery_rover_bot_8bit;
},
function(){
const medical_nanopod_8bit = (() => {
  // 医療再生カプセル 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#98a6bc", W: "#d6e0ec", h: "#f8faff",
    m: "#529e7e", M: "#8ee0b2", l: "#cef8da",
    d: "#223e44",
    g: "#26c676", G: "#6cfca4", e: "#deffe4"
  };

  // 18x13 アーチ型スキャナーとベッド状照射台
  const arch = [
    "....smMMMMMMms....",
    "..smMWWWWWWWWWMms.",
    ".sMWhhhhhhhhhhWMs.",
    ".sMWs........sWMs.",
    ".sMWs........sWMs.",
    ".smMs........sMms.",
    ".sWWs........sWWs.",
    "sWWWWWWWWWWWWWWWWs",
    "sMMMMMMMMMMMMMMMMs",
    "smmdWWWWWWWWWWdmms",
    ".ssMMMMMMMMMMMMss.",
    "..ss..........ss.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sx = 11 + Math.round(Math.sin(phase) * 4.2); // 端から端へ往復 (7..15)

    paint(arch, 3, 6);

    // 緑色のリング状スキャン光が往復
    dot(sx, 8, "G");
    dot(sx, 9, "e"); dot(sx - 1, 9, "g"); dot(sx + 1, 9, "g");
    dot(sx, 10, "e"); dot(sx - 1, 10, "G"); dot(sx + 1, 10, "G");
    dot(sx, 11, "e"); dot(sx - 1, 11, "G"); dot(sx + 1, 11, "G");
    dot(sx, 12, "G");

    // 周囲に舞う微細な光粒
    const my1 = 9 + (t % 4);
    const my2 = 12 - ((t + 2) % 4);
    dot(Math.max(6, sx - 2), my1, "l");
    dot(Math.min(17, sx + 2), my2, "e");
    // 照射台の中央パネル
    dot(11, 15, (t % 12 < 6) ? "G" : "m");
    dot(12, 15, (t % 12 < 6) ? "e" : "m");
    return canvas;
  };
})();
return medical_nanopod_8bit;
},
function(){
const teleport_pad_device_8bit = (() => {
  // 転送ポータル装置 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#4c5872", M: "#8898b2", L: "#c4d2e8", h: "#f4f8ff",
    d: "#1a2844",
    b: "#1686d8", B: "#5ce0ff", e: "#e0fcff"
  };

  // 16x6 丸いステップ台座
  const pad = [
    "..sLLddddddLLs..",
    ".sLMdBBBBBBdMLs.",
    "sLMMMMMMMMMMMMLs",
    "sMsLLLLLLLLLLsMs",
    ".ssssssssssssss."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const beamH = 9 + Math.round((Math.sin(phase) * 0.5 + 0.5) * 4); // 立ち上がって収束

    // 奥の中央ピラー
    for (let y = 8; y <= 16; y++) dot(11, y, y < 11 ? "L" : "M");
    dot(12, 8, "M");

    // 中央から立ち上がって渦巻く水色の光の柱
    for (let j = 0; j < beamH; j++) {
      const y = 16 - j;
      const frac = j / 12;
      const hw = frac > 0.7 ? 1 : 2;
      const swirl = Math.round(Math.sin(phase * 2 + j * 0.9) * 1.1);
      for (let dx = -hw; dx <= hw; dx++) {
        const ink = dx === 0 ? "e" : (Math.abs(dx) === 1 ? "B" : "b");
        if (Math.abs(dx) === hw && (j + t) % 2 === 1) continue;
        dot(11 + dx + (dx === swirl ? 0 : 0), y, ink);
      }
      if (j % 3 === t % 3) dot(11 + swirl, y, "e");
    }

    // 3本の湾曲した発光ピラー（手前左右）
    const leftPts = [[5, 16], [5, 14], [5, 15], [6, 13], [6, 12], [7, 10], [7, 11], [8, 9]];
    leftPts.forEach(([x, y], i) => {
      dot(x, y, i > 4 ? "L" : "M");
      dot(x + 1, y, i % 3 === t % 3 ? "B" : "s");
    });
    const rightPts = [[18, 16], [18, 14], [18, 15], [17, 13], [17, 12], [16, 10], [16, 11], [15, 9]];
    rightPts.forEach(([x, y], i) => {
      dot(x, y, i > 4 ? "M" : "s");
      dot(x - 1, y, i % 3 === (t + 1) % 3 ? "B" : "L");
    });
    // ピラー先端の発光
    dot(8, 8, (t % 6 < 3) ? "e" : "B");
    dot(15, 8, (t % 6 < 3) ? "B" : "e");
    dot(11, 7, (t % 6 < 3) ? "B" : "e");

    paint(pad, 4, 16);
    // 台座のコアリング脈動
    for (let x = 9; x <= 14; x++) dot(x, 17, (t % 4 < 2) ? "e" : "B");
    return canvas;
  };
})();
return teleport_pad_device_8bit;
},
function(){
const gravity_stabilizer_8bit = (() => {
  // 人工重力発生機 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#202234", K: "#444862",
    g: "#8a5610", G: "#d09820", Y: "#face3e", y: "#fff49e",
    b: "#1656c6", B: "#36b2ff", C: "#92e8ff", e: "#e8fcff"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function drawRing(cx, cy, rx, ry, tilt, spin) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const px = Math.round(cx + lx * ct - ly * st);
      const py = Math.round(cy + lx * st + ly * ct);
      const band = Math.sin(a * 2 + spin);
      const ink = band > 0.5 ? "y" : band > 0.05 ? "Y" : band > -0.35 ? "G" : "k";
      dot(px, py, ink);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 3) * 0.5 + 0.5;
    const cx = 11.5, cy = 11.5;

    // 3層のジャイロリング（別々の軸で滑らかに回転）
    drawRing(cx, cy, 8.8, 8.8, 0, phase);
    drawRing(cx, cy, 6.8, 3.6, phase, -phase * 2);
    drawRing(cx, cy, 5.2, 2.8, -phase * 1.0 + 1.2, phase * 2);

    // 中央の青い発光球（強く脈打つ）
    const R = 2.6 + pulse * 0.7;
    for (let y = 8; y <= 15; y++) {
      for (let x = 8; x <= 15; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > R) continue;
        if (d < 1.1) dot(x, y, "e");
        else if (d < 2.0) dot(x, y, pulse > 0.4 ? "C" : "B");
        else dot(x, y, "b");
      }
    }
    return canvas;
  };
})();
return gravity_stabilizer_8bit;
},
function(){
const neural_link_chair_8bit = (() => {
  // 電脳接続チェア 12fps・24コマ
  const S = 20;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#222634", K: "#40485c", s: "#68728a",
    m: "#7a88a2", L: "#bac6de", h: "#f0f6ff",
    b: "#1676c6", C: "#58e0ff", e: "#e0fcff",
    d: "#1a202e"
  };

  // 16x15 リクライニングチェア＋神経接続バイザーアーム（右向き）
  const chair = [
    "....mLLLLLLm....",
    "...mLmmmmmmLm...",
    "..bKm....mmCCs..",
    "..bKms...mCeeC..",
    "..bKsK...mCCCC..",
    ".bK.sKms........",
    ".bK.sKKms.......",
    ".bK..sKKs.......",
    "..b..sKKKssss...",
    "..K..sKKKKKKKK..",
    "..d...sKKKKKKKs.",
    "..d...kKkkkkKks.",
    "..d...kkkk..sks.",
    "..dddssssss..ss.",
    "..ddddddddd....."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) > 0;

    paint(chair, 2, 3);

    // 背後の光ケーブルを上へ流れる水色の信号
    const cable = [
      [4, 12], [3, 10], [3, 9], [3, 8], [4, 7], [4, 6], [4, 5]
    ];
    const sig = t % cable.length;
    cable.forEach(([x, y], i) => {
      const d = ((i - sig) + cable.length) % cable.length;
      dot(x, y, d === 0 ? "e" : (d === 1 ? "C" : "b"));
    });

    // バイザーの青い発光脈動
    dot(12, 6, pulse ? "e" : "C");
    dot(13, 6, pulse ? "e" : "C");
    dot(11, 7, pulse ? "C" : "b");
    dot(14, 7, pulse ? "C" : "b");
    // 椅子金属アームのハイライト
    dot(7, 3, "h"); dot(8, 3, "h");
    return canvas;
  };
})();
return neural_link_chair_8bit;
},
function(){
const orbital_relay_beacon_8bit = (() => {
  // 宇宙通信ビーコン 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#98a6be", W: "#d6e0ee", h: "#f8faff",
    o: "#9c3e10", O: "#e26618", B: "#ffa434",
    n: "#1a2c58", N: "#30569e", b: "#629ae2",
    r: "#a41626", R: "#f2363e", p: "#ffb8b2",
    c: "#30b2f2", C: "#92eaff"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function drawWing(x, y, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const border = i === 0 || i === w - 1 || j === 0 || j === h - 1;
        dot(x + i, y + j, border ? "n" : ((i + j) % 2 === 0 ? "b" : "N"));
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ox = Math.round(Math.sin(phase) * 0.7);
    const oy = Math.sin(phase * 2) > 0.35 ? 0 : 1;

    // 先端の赤灯から同心円電波がふわりと広がる
    const bx = 11 + ox, by = 6 + oy;
    for (let k = 0; k < 2; k++) {
      const p = ((t / N) * 2 + k) % 1;
      const rad = 2.2 + p * 3.2;
      const ink = p < 0.5 ? "C" : "c";
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const wx = Math.round(bx + Math.cos(ang) * rad);
        const wy = Math.round(by + Math.sin(ang) * rad * 0.75);
        if (wy >= 2 && wy <= 9) dot(wx, wy, ink);
      }
    }

    // 4枚の小型太陽翼（十字状）
    drawWing(3 + ox, 10 + oy, 5, 3);
    drawWing(15 + ox, 10 + oy, 5, 3);
    drawWing(3 + ox, 14 + oy, 5, 3);
    drawWing(15 + ox, 14 + oy, 5, 3);

    // 白と橙の十字アンテナ本体
    for (let y = 7; y <= 19; y++) {
      dot(11 + ox, y + oy, y < 10 ? "W" : (y > 16 ? "s" : "O"));
    }
    for (let x = 8; x <= 14; x++) {
      dot(x + ox, 11 + oy, "W");
      dot(x + ox, 15 + oy, "s");
    }
    // 中央の橙白胴体
    for (let y = 10; y <= 16; y++) {
      for (let x = 9; x <= 13; x++) {
        const c = (y === 10 || x === 9) ? "h" : (y === 16 ? "s" : (y >= 12 && y <= 14 ? (x === 10 ? "B" : (x === 13 ? "o" : "O")) : "W"));
        dot(x + ox, y + oy, c);
      }
    }
    // 下部アンテナ先端
    dot(11 + ox, 20 + oy, "s");

    // 先端の赤い点滅球
    const on = (t % 12) < 6;
    dot(bx, by, on ? "p" : "R");
    dot(bx - 1, by, on ? "R" : "r");
    dot(bx + 1, by, on ? "R" : "r");
    dot(bx, by - 1, on ? "R" : "r");
    return canvas;
  };
})();
return orbital_relay_beacon_8bit;
},
function(){
const lunar_habitat_dome_8bit = (() => {
  // 月面居住ドーム 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#626c80", M: "#929eb6",
    w: "#c2cce0", W: "#e8eef8", h: "#ffffff",
    n: "#182648", N: "#2e5298", b: "#6298e0",
    o: "#d67626", a: "#ffc24e", y: "#fff2a8",
    g: "#2a9c58", G: "#62fc92"
  };

  // 20x11 月面居住ドーム（左エアロック＋右太陽電池）
  const dome = [
    ".........MM.........",
    ".......sWMMWs.......",
    ".....sWWhMMWWWs.....",
    "....sWWMhMMWWMWs....",
    "...sWWMhWMMWoaMWs...",
    "...sWWMoaWMMoyMWs.n.",
    "..ssWMooaWMMooMWsnNn",
    ".sMWwMssWWWWssMMnbNn",
    ".sMsMWMssWWssMMWnNnn",
    ".sMWMMsWWWWWWMMWsn..",
    ".ssssssMMMMMMsssss.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const lampOn = (t % 16) < 8;
    const warmPulse = (t % 12) < 6;

    // 頂上アンテナ
    dot(11, 5, "s");
    dot(11, 6, "M");
    dot(11, 4, lampOn ? "G" : "s");

    paint(dome, 2, 7);

    // 左エアロック入口上の緑ランプ（点滅）
    dot(4, 13, lampOn ? "G" : "g");
    dot(5, 13, lampOn ? "y" : "g");
    dot(4, 15, "s"); dot(5, 15, "s");

    // 右の小型太陽電池パネル（斜め・明瞭に）
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 3; i++) {
        dot(18 + i, 12 + j, (i === 0 && j === 1) ? "b" : ((i === 2 || j === 3) ? "n" : "N"));
      }
    }
    dot(18, 16, "s");

    // 丸窓から漏れる暖かな橙の灯り
    dot(8, 12, warmPulse ? "y" : "a");
    dot(14, 12, warmPulse ? "a" : "y");
    dot(11, 13, "a"); dot(12, 13, warmPulse ? "y" : "o");
    return canvas;
  };
})();
return lunar_habitat_dome_8bit;
},
function(){
const mars_greenhouse_hub_8bit = (() => {
  // 火星植物ドーム拠点 12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    o: "#8a482e", O: "#ba6c48", B: "#e09872",
    s: "#8e9aae", W: "#c6d0e0", h: "#f4f8ff",
    g: "#225834", G: "#44b052", b: "#8ef276",
    p: "#d6489e", P: "#ffa8e2",
    d: "#1c263a", a: "#ffe062"
  };

  // 20x13 二つの半円筒温室と中央連絡塔
  const hub = [
    ".........sWs........",
    ".........sWs........",
    ".........sWs........",
    "........shWWs.......",
    "........sWdWs.......",
    ".shWWWs.sWWWs.shWWWs",
    "sWPpPPsWsWWWsWPpPPsW",
    "sWbGbGssWdddssbGbGWs",
    "sWGGGGssWWsWWsGGGGWs",
    "BBBBBBBBBBBBBBBBBBBB",
    "OOOOOOOOOdddOOOOOOOO",
    "oooooooooooooooooooo"
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const on = (t % 16) < 8;
    const pinkOn = (t % 12) < 6;

    // 連絡塔トップのアンテナと点滅灯
    dot(11, 5, "s");
    dot(11, 4, on ? "a" : "o");
    if (on) {
      dot(10, 4, "a"); dot(12, 4, "a");
    }

    paint(hub, 2, 6);

    // 温室内の桃色育成ライトが穏やかに脈打つ
    for (const x of [4, 5, 6, 7, 16, 17, 18, 19]) {
      dot(x, 12, pinkOn ? "P" : "p");
    }
    // 緑の植物ハイライト
    dot(5, 13, pinkOn ? "b" : "G");
    dot(17, 13, pinkOn ? "b" : "G");
    // 中央ドアの灯り
    dot(11, 13, on ? "P" : "d");
    dot(12, 13, on ? "a" : "d");
    return canvas;
  };
})();
return mars_greenhouse_hub_8bit;
},
function(){
const orbital_dock_ring_8bit = (() => {
  // 軌道ドックステーション 12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#525e76", M: "#8a98b2", L: "#c4d2e8", h: "#f8faff",
    d: "#202e4a",
    b: "#228ae4", B: "#6ce0ff", e: "#e4fcff",
    a: "#ffce6c"
  };

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    // 外周の銀色の大きな円環リング（回転するパネルと誘導灯）
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist >= 6.8 && dist <= 9.6) {
          const ang = Math.atan2(dy, dx) + rot;
          const seg = (((ang + Math.PI) / (Math.PI * 2)) * 12) % 1;
          let ink = dist > 8.6 ? "s" : (dy < 0 && dx < 2 ? "L" : "M");
          if (seg < 0.14) ink = "d";
          else if (dist > 7.4 && dist < 8.4 && seg > 0.45 && seg < 0.62) {
            ink = ((Math.floor(ang * 2) + Math.floor(t / 3)) % 3 === 0) ? "a" : "d";
          }
          dot(x, y, ink);
        }
      }
    }

    // 4本のドッキングアーム（十字）
    const seq = Math.floor(t / 3) % 4;
    const arms = [
      [[11, 5], [11, 6], [11, 7], [11, 8]], // 上
      [[18, 11], [17, 11], [16, 11], [15, 11]], // 右
      [[11, 18], [11, 17], [11, 16], [11, 15]], // 下
      [[5, 11], [6, 11], [7, 11], [8, 11]] // 左
    ];
    arms.forEach((pts, idx) => {
      pts.forEach(([ax, ay], k) => {
        dot(ax, ay, k === 0 ? (idx === seq ? "e" : "B") : "L");
        if (idx % 2 === 0) dot(ax + 1, ay, k === 0 ? (idx === seq ? "B" : "b") : "s");
        else dot(ax, ay + 1, k === 0 ? (idx === seq ? "B" : "b") : "s");
      });
    });

    // 中央司令塔
    for (let y = 9; y <= 14; y++) {
      for (let x = 9; x <= 14; x++) {
        if ((x === 9 || x === 14) && (y === 9 || y === 14)) continue;
        let ink = (x < 12 && y < 12) ? "h" : (x === 14 || y === 14 ? "s" : "L");
        if ((x === 11 || x === 12) && (y === 11 || y === 12)) ink = (t % 12 < 6) ? "B" : "d";
        dot(x, y, ink);
      }
    }
    dot(11, 11, "e");
    return canvas;
  };
})();
return orbital_dock_ring_8bit;
},
function(){
const neon_cyber_kiosk_8bit = (() => {
  // ネオン電脳売店 12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c203a", K: "#30385e", s: "#525e8e", L: "#8a98c6",
    p: "#ce2686", P: "#ff66c6", f: "#ffe0f6",
    c: "#168ad4", C: "#58e2ff", e: "#e0fcff",
    d: "#16182a"
  };

  // 16x16 狭い金属ブース＋発光ひさし＋モニター窓
  const shop = [
    "...ssLLLLLLss...",
    "..sKKKKKKKKKKs..",
    "..kPppppppppPk..",
    ".sPPPPPPPPPPPPs.",
    "sPffffffffffffPs",
    ".sCCCCCCCCCCCCs.",
    "..kKddKddKddKk..",
    "..kKdcdKdcdKck..",
    "..kKdCdKdCdKCk..",
    "..kKddKddKddKk..",
    "..sLLLLLLLLLLs..",
    "..kKddddddddKk..",
    "..kKddPKddCKKk..",
    "..kKddddddddKk..",
    "..kKKKKKKKKKKk..",
    "..kkkkkkkkkkkk.."
  ];

  function dot(x, y, ink) {
    if (!ink || ink === ".") return;
    ctx.fillStyle = P[ink] || ink;
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const flicker = (t === 7 || t === 19) ? 0 : 1;

    paint(shop, 3, 3);

    // ひさしのネオン管の明滅
    if (!flicker) {
      for (let x = 5; x <= 16; x++) {
        dot(x, 7, "p");
        dot(x, 8, "c");
      }
    } else {
      const lx = 5 + (t % 12);
      dot(lx, 7, "f");
      dot(16 - (t % 12), 8, "e");
    }

    // 窓の青い画面に光帯が流れる
    const band = Math.floor(t / 2) % 3;
    for (let k = 0; k < 3; k++) {
      const wx = 7 + k * 3;
      if (k === band) {
        dot(wx, 10, "e"); dot(wx, 11, "C");
      } else {
        dot(wx, 10, "c"); dot(wx, 11, "d");
      }
    }
    return canvas;
  };
})();
return neon_cyber_kiosk_8bit;
}
]);
