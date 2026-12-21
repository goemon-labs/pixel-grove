window.pixelBatch("2961-8bit",[
function(){
const testkit_8bit = (() => {
  // 検査キット　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7688b0", S: "#aabbd8", A: "#dae4f4", W: "#ffffff",
    K: "#3b4c72", P: "#c8d4e6",
    b: "#1d62c8", c: "#3ba4f8", d: "#92ddff", e: "#94c4f4",
    R: "#e63c48", p: "#f49aa2"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const cx = 10.5, cy = 11.2;
    const ang = -0.36;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    let lineLvl = 0;
    if (t === 0 || (t >= 18 && t < 38)) lineLvl = 2;
    else if ((t >= 12 && t < 18) || (t >= 38 && t < 44)) lineLvl = 1;

    let soakLvl = 0;
    if (t >= 10 && t < 34) soakLvl = 2;
    else if (t >= 7 && t < 40) soakLvl = 1;

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const rx = Math.max(0, Math.abs(lx) - 6.6);
        const ry = Math.max(0, Math.abs(ly) - 1.4);
        const rd = Math.hypot(rx, ry);
        if (rd > 2.2) continue;

        let col = "A";
        if (rd > 1.5) col = (ly > 0.3 || lx > 4.5) ? "D" : "W";
        else if (ly > 1.5) col = "D";
        else if (ly > 0.7) col = "S";
        else if (ly < -1.5) col = "W";

        // 左の丸い滴下穴
        const dw = Math.hypot(lx + 4.8, ly);
        if (dw < 1.9) {
          if (dw > 1.15) col = "K";
          else col = soakLvl === 2 ? "c" : soakLvl === 1 ? "e" : "P";
        }

        // 右の四角い結果窓
        if (lx >= -1.2 && lx <= 4.0 && Math.abs(ly) <= 1.6) {
          if (lx < -0.5 || lx > 3.4 || Math.abs(ly) > 1.1) {
            col = ly < 0 ? "K" : "S";
          } else {
            col = "W";
            const soakX = -1.0 + ((t >= 8 && t <= 22) ? (t - 8) * 0.35 : (t > 22 && t < 38 ? 5.0 : 0));
            if (soakLvl > 0 && lx < soakX) col = "e";
            if (lx >= 1.2 && lx <= 2.3) {
              if (lineLvl === 2) col = "R";
              else if (lineLvl === 1) col = "p";
            }
          }
        }
        dot(sx, sy, col);
      }
    }

    // 青い滴（frame=0は見せ場として滴下穴の直上に浮遊）
    const wellX = Math.round(cx + (-4.8) * cosA);
    const wellY = Math.round(cy + (-4.8) * sinA);
    if (t >= 1 && t <= 11) {
      const u = (t - 1) / 10;
      const dy = Math.round(wellY - 7 + u * u * 6.5);
      dot(wellX, dy - 1, "b");
      dot(wellX - 1, dy, "d"); dot(wellX, dy, "W"); dot(wellX + 1, dy, "b");
      dot(wellX, dy + 1, "c");
    } else if (t === 0) {
      const dy = wellY - 5;
      dot(wellX, dy - 1, "b");
      dot(wellX - 1, dy, "d"); dot(wellX, dy, "W"); dot(wellX + 1, dy, "b");
      dot(wellX, dy + 1, "c");
    }
    return canvas;
  };
})();
return testkit_8bit;
},
function(){
const pulseoximeter_8bit = (() => {
  // パルスオキシメーター　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7b8eb6", S: "#adbedb", A: "#dbe4f3", W: "#ffffff",
    b: "#1d579e", c: "#3a98e0", d: "#78cefa", n: "#bceeff",
    N: "#111626", K: "#2b3554", H: "#4f5a78",
    r: "#981a30", R: "#f43848", P: "#ff9a9c"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  // 明快な脈波形（小窓の縦 y=-4..-1）
  const wave = [0, 0, -1, -2, 0, 1, 0, 0, -1, 0];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const open = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    const dyUp = open > 0.45 ? -1 : 0;
    const dyLo = open > 0.65 ? 1 : 0;

    // 下顎クリップ（白＋青ライン＋中ゴム）
    for (let y = 12; y <= 16; y++) {
      for (let x = 3; x <= 18; x++) {
        if (y === 16 && (x === 3 || x === 18)) continue;
        let col = "A";
        if (y === 12 && x >= 7 && x <= 17) col = "K";
        else if (y === 16) col = "D";
        else if (y === 15) col = "S";
        else if (y === 14 && x >= 6 && x <= 17) col = "c";
        else if (x === 18) col = "b";
        dot(x, y + dyLo, col);
      }
    }

    // 上顎クリップ（水色＋白＋暗い小窓）
    for (let y = 5; y <= 11; y++) {
      for (let x = 3; x <= 18; x++) {
        if (y === 5 && (x <= 4 || x >= 17)) continue;
        if (y === 6 && x === 18) continue;
        let col = "A";
        if (y === 5) col = "n";
        else if (y === 6) col = "d";
        else if (y === 7) col = "c";
        else if (y === 11 && x >= 7 && x <= 17) col = "K";
        else if (y === 10) col = "S";
        if (x === 18) col = "b";
        dot(x, y + dyUp, col);
      }
    }
    // 電源ボタン丸
    dot(17, 8 + dyUp, "W");

    // 暗い小窓（x=6..15, y=6..9）
    for (let y = 6; y <= 9; y++) {
      for (let x = 6; x <= 15; x++) {
        dot(x, y + dyUp, "N");
      }
    }
    // 赤い波形が左から右へ脈打つ
    const span = 10;
    const head = (Math.floor((t / N) * span) + 4) % span;
    for (let i = 0; i < span; i++) {
      const dist = (head - i + span) % span;
      if (dist > 7) continue;
      const py = 8 + dyUp + wave[i];
      if (py < 6 + dyUp || py > 9 + dyUp) continue;
      dot(6 + i, py, dist === 0 ? "P" : dist <= 4 ? "R" : "r");
    }

    // 左ヒンジ金属
    dot(3, 11, "W"); dot(4, 11, "H"); dot(5, 11, "S");
    dot(3, 12, "S"); dot(4, 12, "K"); dot(5, 12, "D");
    return canvas;
  };
})();
return pulseoximeter_8bit;
},
function(){
const defibrillator_8bit = (() => {
  // AED装置　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    o: "#983e10", O: "#de6d1a", F: "#f89428", L: "#ffcb60",
    g: "#126e3e", G: "#28c464", E: "#8cffab", Y: "#fff6a4",
    W: "#ffffff", A: "#dce5f4", D: "#7d8db5",
    K: "#363b50", H: "#626b88"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glow = Math.cos(phase) > 0;
    const sway = Math.round(Math.sin(phase) * 0.8);
    const sway2 = Math.round(Math.sin(phase + 0.8) * 0.8);

    // 軽く揺れるコード2本
    dot(13, 10, "K"); dot(14, 9 + sway, "H"); dot(15, 8 + sway, "K"); dot(16, 7 + sway, "K");
    dot(13, 14, "K"); dot(14, 15 + sway2, "H"); dot(15, 16 + sway2, "K"); dot(16, 15 + sway2, "K");

    // 右の2枚の白い電極パッド
    const drawPad = (px, py) => {
      for (let y = py; y <= py + 4; y++) {
        for (let x = px; x <= px + 4; x++) {
          let col = "W";
          if (y === py + 4 || x === px + 4) col = "D";
          else if (y === py + 3 || x === px + 3) col = "A";
          dot(x, y, col);
        }
      }
      dot(px + 2, py + 2, "H");
      dot(px + 1, py + 1, "A");
    };
    drawPad(15, 3 + sway);
    drawPad(15, 12 + sway2);

    // 橙色の持ち手アーチ
    for (let x = 5; x <= 10; x++) {
      dot(x, 3, x < 9 ? "L" : "F");
    }
    dot(4, 4, "L"); dot(5, 4, "F"); dot(10, 4, "O"); dot(11, 4, "o");
    dot(4, 5, "F"); dot(11, 5, "o");

    // 橙色の本体（x=2..13, y=6..18）
    for (let y = 6; y <= 18; y++) {
      for (let x = 2; x <= 13; x++) {
        if ((y === 6 || y === 18) && (x === 2 || x === 13)) continue;
        let col = "F";
        if (y === 6 || x === 2) col = "L";
        else if (y === 18 || x === 13) col = "o";
        else if (y === 17 || x === 12) col = "O";
        if (y === 8 && x >= 3 && x <= 12) col = "O";
        dot(x, y, col);
      }
    }

    // 緑の状態ランプ
    dot(10, 7, glow ? "E" : "g");
    dot(11, 7, glow ? "W" : "G");

    // 正面の白いパネル
    for (let y = 9; y <= 15; y++) {
      for (let x = 4; x <= 11; x++) {
        dot(x, y, (y === 9 || x === 4) ? "D" : (y === 15 || x === 11) ? "A" : "W");
      }
    }

    // 緑のハート稲妻印（明るく点滅）
    const gCol = glow ? "G" : "g";
    const hiCol = glow ? "E" : "G";
    const bCol = glow ? "Y" : "W";
    dot(6, 10, hiCol); dot(9, 10, gCol);
    dot(5, 11, hiCol); dot(6, 11, hiCol); dot(7, 11, gCol); dot(8, 11, bCol); dot(9, 11, gCol); dot(10, 11, gCol);
    dot(5, 12, gCol); dot(6, 12, hiCol); dot(7, 12, bCol); dot(8, 12, gCol); dot(9, 12, gCol); dot(10, 12, gCol);
    dot(6, 13, gCol); dot(7, 13, gCol); dot(8, 13, bCol); dot(9, 13, gCol);
    dot(7, 14, gCol); dot(8, 14, gCol);

    // 下部のショックボタンバー（文字なし）
    for (let x = 5; x <= 10; x++) dot(x, 16, glow ? "L" : "O");
    return canvas;
  };
})();
return defibrillator_8bit;
},
function(){
const medicalchart_8bit = (() => {
  // カルテバインダー　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#1d589a", c: "#3a94dc", d: "#72caf8", n: "#b6e8ff",
    P: "#aebfd8", A: "#dce5f4", W: "#ffffff", L: "#8ea4c8",
    r: "#9e182e", R: "#e62c3e", p: "#ff8688",
    m: "#5c6c8c", M: "#98a8c8", C: "#d8e4f6"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const curl = Math.round(2 + Math.cos(phase)); // 1..3
    const shine = 5 + ((t * 0.5) % 14);

    // 水色のクリップボード台
    for (let y = 4; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        if ((y === 4 || y === 19) && (x === 4 || x === 17)) continue;
        let col = "c";
        if (y === 19 || x === 17) col = "b";
        else if (y === 4 || x === 4) col = "d";
        if (y === 5 && x < 10) col = "n";
        dot(x, y, col);
      }
    }

    // 白い診察記録用紙（右下角がめくれて戻る）
    for (let y = 6; y <= 17; y++) {
      for (let x = 6; x <= 15; x++) {
        const fromC = (15 - x) + (17 - y);
        if (fromC < curl) {
          dot(x, y, "b");
          continue;
        }
        let col = "W";
        if (x === 15 || y === 17) col = "P";
        else if (fromC === curl) col = "P";
        else if (x === 14 || y === 16) col = "A";
        // 罫線（文字なし）
        if ((y === 12 || y === 14) && x >= 7 && x <= 13 && fromC > curl) col = "L";
        dot(x, y, col);
      }
    }
    // めくれた裏の三角
    for (let dy = 0; dy <= curl; dy++) {
      for (let dx = 0; dx <= curl; dx++) {
        if (dx + dy > curl) continue;
        dot(15 - curl + dx, 17 - curl + dy, dx + dy === curl ? "P" : "A");
      }
    }

    // 赤い十字印
    dot(9, 7, "p"); dot(9, 8, "R"); dot(9, 9, "R"); dot(9, 10, "r");
    dot(8, 8, "p"); dot(8, 9, "R"); dot(10, 8, "R"); dot(10, 9, "r");
    // 横の装飾棒
    dot(12, 8, "L"); dot(13, 8, "L"); dot(14, 8, "L");
    dot(12, 10, "A"); dot(13, 10, "A");

    // 上の銀クリップ（光が横切る）
    for (let x = 9; x <= 12; x++) dot(x, 2, x < 12 ? "C" : "m");
    dot(9, 3, "C"); dot(12, 3, "m");
    for (let y = 3; y <= 5; y++) {
      for (let x = 7; x <= 14; x++) {
        let col = "M";
        if (y === 3) col = "C";
        else if (y === 5) col = "m";
        const sd = (x + y * 0.4) - shine;
        if (sd >= -0.8 && sd <= 0.8) col = "W";
        dot(x, y, col);
      }
    }
    dot(8, 4, "m"); dot(13, 4, "m");
    return canvas;
  };
})();
return medicalchart_8bit;
},
function(){
const otoscope_8bit = (() => {
  // 耳鏡　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#4a5474", S: "#8090b2", A: "#b9c8e2", C: "#e2ecfc", W: "#ffffff",
    k: "#212536", K: "#3d445c", H: "#66718c",
    y: "#e8c044", Y: "#ffea82", L: "#fff8c4",
    g: "#1ca65c", G: "#4fd184", E: "#62b2e6"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const beamAmt = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    const beamLen = Math.round(beamAmt * 5.5);

    // 先端から右へ灯る淡い黄色の小さな検査光
    if (beamLen >= 1) {
      for (let dx = 1; dx <= beamLen; dx++) {
        const x = 14 + dx;
        const half = Math.min(3, Math.floor((dx + 1) * 0.6));
        for (let dy = -half; dy <= half; dy++) {
          const y = 6 + dy;
          if (dx === beamLen && ((x + y) & 1)) continue;
          const col = Math.abs(dy) === 0 ? "L" : Math.abs(dy) === half ? "y" : "Y";
          dot(x, y, col);
        }
      }
    }

    // 銀の丸い持ち手
    for (let y = 8; y <= 19; y++) {
      const lean = y < 14 ? 1 : 0;
      const cx = 6 + lean;
      dot(cx, y, "W");
      dot(cx + 1, y, y % 3 === 0 && y > 11 ? "S" : "A");
      dot(cx + 2, y, "D");
    }
    dot(6, 19, "S"); dot(7, 19, "D"); dot(8, 19, "D");

    // 緑の電源スイッチ
    dot(9, 10, beamAmt > 0.35 ? "G" : "K");
    dot(9, 11, beamAmt > 0.35 ? "g" : "k");

    // 頭部の銀マウントと左の覗きレンズ
    for (let y = 5; y <= 8; y++) {
      for (let x = 6; x <= 9; x++) {
        dot(x, y, y === 5 || x === 6 ? "C" : x === 9 || y === 8 ? "D" : "A");
      }
    }
    dot(5, 5, "W"); dot(5, 6, "E"); dot(5, 7, "E"); dot(4, 6, "W");

    // 右向きの黒い漏斗状先端
    for (let x = 10; x <= 14; x++) {
      const half = x <= 10 ? 2 : x <= 12 ? 1 : 1;
      for (let dy = -half; dy <= half; dy++) {
        const y = 6 + dy;
        let col = "K";
        if (dy === -half) col = "H";
        else if (dy === half) col = "k";
        if (x === 10) col = dy < 0 ? "C" : dy > 1 ? "D" : "A";
        dot(x, y, col);
      }
    }
    dot(14, 5, "H"); dot(14, 6, beamAmt > 0.3 ? "W" : "K"); dot(14, 7, "k");
    return canvas;
  };
})();
return otoscope_8bit;
},
function(){
const reflexhammer_8bit = (() => {
  // 打腱器　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#4b5573", S: "#808fae", A: "#bbc9e2", W: "#eef5ff", H: "#ffffff",
    r: "#841628", R: "#c42234", F: "#f03c48", P: "#ff8c8a"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function swingAngle(t) {
    const u = t / N;
    if (u < 0.22) return -0.07 * Math.sin((u / 0.22) * Math.PI);
    if (u < 0.40) return 0.28 * Math.pow((u - 0.22) / 0.18, 1.4);
    if (u < 0.65) {
      const k = (u - 0.40) / 0.25;
      return 0.28 * Math.cos(k * Math.PI) * (1 - k * 0.45);
    }
    const k = (u - 0.65) / 0.35;
    return -0.10 * Math.sin(k * Math.PI) * (1 - k);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const pivX = 6.2, pivY = 18.0;
    const ang = 0.28 + swingAngle(t);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = dx * sinA - dy * cosA;
        let col = ".";

        // 細い銀の柄
        if (ly >= -0.8 && ly <= 13.0 && Math.abs(lx) <= 0.95) {
          col = lx < -0.2 ? "W" : lx > 0.35 ? "D" : "A";
        }
        if (Math.hypot(lx, ly) <= 1.25) col = lx < 0 ? "H" : "D";

        // 留め具フォーク
        if (ly >= 10.6 && ly <= 13.2 && Math.abs(lx) <= 1.7) {
          col = lx < 0 ? "W" : "S";
        }

        // 右向きの赤い三角形のゴム頭
        if (lx >= -2.5 && lx <= 7.2) {
          const u = (lx + 2.5) / 9.7;
          const halfH = 3.2 * (1 - u * 0.85);
          if (Math.abs(ly - 13.0) <= halfH) {
            col = "F";
            if (ly < 12.2 || lx > 5.4) col = "r";
            else if (ly < 12.8 || u < 0.14) col = "R";
            else if (ly > 14.3) col = "P";
          }
        }
        // 中央のねじ鋲
        if (Math.hypot(lx, ly - 13.0) <= 0.8) col = "H";

        dot(sx, sy, col);
      }
    }

    // 振り下ろしピークのスピード線
    if (t >= 15 && t <= 23) {
      dot(18, 6, "H"); dot(19, 8, "W"); dot(18, 10, "A");
    }
    return canvas;
  };
})();
return reflexhammer_8bit;
},
function(){
const surgicalgloves_8bit = (() => {
  // 医療用ゴム手袋　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#2c68a4", S: "#54a2de", A: "#8ecefa", C: "#c4ecff", W: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawGlove(cx, by, dir, curl, shine) {
    const px = (lx) => cx + lx * dir;
    const hit = (x, y, base) => {
      const d = (x + y * 0.7) - shine;
      return (d >= -1.0 && d <= 0.6 && base !== "D") ? "W" : base;
    };

    // ロール付き手首カフ（幅5px）
    for (let y = by - 2; y <= by; y++) {
      for (let lx = -2; lx <= 2; lx++) {
        const x = px(lx);
        let col = "A";
        if (y === by) col = lx === 2 ? "D" : "S";
        else if (y === by - 1) col = lx === 2 ? "D" : "C";
        else if (lx === 2) col = "S";
        dot(x, y, hit(x, y, col));
      }
    }
    // ふっくら手のひら（幅6px, 高さ5px）
    for (let y = by - 7; y <= by - 3; y++) {
      for (let lx = -3; lx <= 2; lx++) {
        const x = px(lx);
        let col = "A";
        if (lx === 2) col = "S";
        else if (lx === -3) col = "C";
        else if (y === by - 3 && lx > 0) col = "S";
        dot(x, y, hit(x, y, col));
      }
    }

    // 握り込み具合（指の高さが滑らかに変化）
    const c1 = Math.round(curl * 2);
    const c2 = Math.round(curl * 1.2);
    // 親指（中央側）
    dot(px(3), by - 5, "S");
    dot(px(3), by - 6, "A");
    dot(px(3), by - 7 + (c2 > 0 ? 1 : 0), "C");
    if (c2 === 0) dot(px(4), by - 7, "C");

    // 4本指（間に1pxの影か隙間を置いてくっきり分離！）
    const fingers = [
      { lx: -3, h: 4 - c2, col: "C" },
      { lx: -1, h: 6 - c1, col: "A" },
      { lx: 1,  h: 6 - c1, col: "A" },
      { lx: 2,  h: 4 - c2, col: "S" }
    ];
    for (const f of fingers) {
      const x = px(f.lx);
      for (let k = 1; k <= f.h; k++) {
        const y = by - 7 - k;
        dot(x, y, hit(x, y, k === f.h ? "C" : f.col));
      }
    }
    // 指付け根の分離陰
    dot(px(-2), by - 7, "D");
    dot(px(0), by - 7, "D");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(phase);
    const shine = 2 + ((t * 0.72) % 24);

    // 左手袋（幅広で親指右向き）＆右手袋（親指左向き）
    drawGlove(5, 18, 1, curl, shine);
    drawGlove(16, 18, -1, curl * 0.92, shine - 5);
    return canvas;
  };
})();
return surgicalgloves_8bit;
},
function(){
const antiseptic_8bit = (() => {
  // 消毒液ボトル　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7b8db5", S: "#adbdd8", A: "#dbe4f3", W: "#ffffff",
    b: "#1d62ae", c: "#3ca6ec", d: "#8cd8fc",
    r: "#9a182c", R: "#e82c3c", P: "#ff8888", G: "#5688ba", C: "#a4e0ff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const press = Math.round(pulse(t, 4, 12, 20, 30) * 2);
    const hy = 2 + press;

    // ポンプの軸
    for (let y = hy + 2; y <= 7; y++) {
      dot(8, y, "W"); dot(9, y, "D");
    }
    // ポンプ頭と右向きノズル
    for (let x = 7; x <= 14; x++) {
      dot(x, hy, x <= 11 ? "W" : "A");
      dot(x, hy + 1, x === 14 ? "D" : "A");
    }
    dot(13, hy + 2, "A"); dot(14, hy + 2, "D");

    // ボトルの首
    for (let x = 7; x <= 10; x++) {
      dot(x, 6, x === 7 ? "W" : x === 10 ? "D" : "S");
      dot(x, 7, x === 7 ? "W" : x === 10 ? "D" : "A");
    }

    // 白いポンプボトル本体（x=4..13, y=8..19）
    for (let y = 8; y <= 19; y++) {
      const trim = (y === 8 || y === 19);
      for (let x = 4; x <= 13; x++) {
        if (trim && (x === 4 || x === 13)) continue;
        let col = "A";
        if (y === 19 || x === 13) col = "D";
        else if (y === 18 || x === 12) col = "S";
        else if (x <= 5 || y === 8) col = "W";
        dot(x, y, col);
      }
    }

    // 水色のラベル帯
    for (let y = 11; y <= 16; y++) {
      for (let x = 4; x <= 13; x++) {
        let col = "c";
        if (y === 11 || y === 16 || x === 13) col = "b";
        else if (x <= 5) col = "d";
        dot(x, y, col);
      }
    }
    // 白いバッジ＋小さな赤い十字印
    for (let y = 12; y <= 15; y++) {
      for (let x = 7; x <= 10; x++) dot(x, y, y === 15 || x === 10 ? "A" : "W");
    }
    dot(8, 12, "P"); dot(8, 13, "R"); dot(8, 14, "r");
    dot(7, 13, "R"); dot(9, 13, "r");

    // ノズルから落ちる透明な水滴
    if (t >= 7 && t <= 36) {
      let dy = hy + 4;
      if (t < 15) dy = hy + 4;
      else if (t < 30) {
        const u = (t - 15) / 15;
        dy = Math.min(18, hy + 4 + Math.round(u * u * 12));
      } else {
        dy = 18;
      }
      if (t < 30) {
        dot(14, dy, "W"); dot(15, dy, "G"); dot(14, dy + 1, "C");
      } else if (t < 34) {
        dot(13, 18, "C"); dot(15, 18, "G");
      }
    } else if (t === 0) {
      dot(14, 6, "W"); dot(15, 6, "G"); dot(14, 7, "C");
    }
    return canvas;
  };
})();
return antiseptic_8bit;
},
function(){
const icepack_8bit = (() => {
  // 氷のう　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    b: "#18468e", c: "#287ad0", d: "#56aef4", p: "#b2e2ff",
    W: "#ffffff", A: "#d8e4f6", D: "#8094b8",
    M: "#92b0d8", F: "#78d6ff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  // 離れて可愛い丸い水玉座標（相対位置）
  const polka = [
    [-4, 0], [0, -1], [4, 0],
    [-2, 2], [2, 2],
    [-4, 4], [0, 4], [4, 4],
    [-2, -3], [2, -3]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sq = 0.5 - 0.5 * Math.cos(phase);
    const rx = 6.6 + sq * 0.9;
    const ry = 5.6 - sq * 0.8;
    const cx = 10.5, cy = 13.6 + sq * 0.4;
    const capY = Math.round(6 + sq * 0.8);

    // 青い布袋本体
    for (let y = 7; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = nx * nx + (ny > 0.2 ? Math.pow(Math.abs(ny), 2.3) : ny * ny);
        if (d > 1.0) continue;
        let col = "c";
        if (ny > 0.65 || nx > 0.62) col = "b";
        else if (nx < -0.25 && ny < 0.25) col = "d";
        dot(x, y, col);
      }
    }
    // 1pxの綺麗な水玉模様（重ならないよう単点配置）
    for (const [px, py] of polka) {
      const dx = Math.round(cx + px * (rx / 6.6));
      const dy = Math.round(cy + py * (ry / 5.6));
      const nx = (dx - cx) / rx, ny = (dy - cy) / ry;
      if (nx * nx + (ny > 0.2 ? Math.pow(Math.abs(ny), 2.3) : ny * ny) <= 0.82) {
        dot(dx, dy, ny > 0.5 || nx > 0.55 ? "p" : "W");
      }
    }

    // 首の銀リング
    for (let x = 8; x <= 13; x++) {
      dot(x, capY + 1, x < 10 ? "W" : x > 12 ? "b" : "M");
    }

    // 上の白いねじ蓋
    for (let y = capY - 2; y <= capY; y++) {
      for (let x = 8; x <= 13; x++) {
        if (y === capY - 2 && (x === 8 || x === 13)) continue;
        let col = "W";
        if (y === capY || x === 13) col = "D";
        else if (x === 12 || (y === capY - 1 && x % 2 === 0)) col = "A";
        dot(x, y, col);
      }
    }

    // 淡い冷気の粒2つ
    const drawPuff = (px, py, s) => {
      if (s === 0) return;
      dot(px, py, "W");
      if (s >= 2) {
        dot(px - 1, py, "F"); dot(px + 1, py, "F");
        dot(px, py - 1, "F"); dot(px, py + 1, "F");
      }
    };
    const p1 = t / N;
    const p2 = ((t / N) + 0.5) % 1;
    drawPuff(3, Math.round(9 - p1 * 5), p1 < 0.2 ? 1 : p1 < 0.65 ? 2 : 0);
    drawPuff(18, Math.round(9 - p2 * 5), p2 < 0.2 ? 1 : p2 < 0.65 ? 2 : 0);
    return canvas;
  };
})();
return icepack_8bit;
},
function(){
const medicinecup_8bit = (() => {
  // 投薬カップ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#445680", S: "#7892bc", A: "#adc8e8", C: "#d4e8fc", W: "#ffffff",
    o: "#b85014", O: "#ea8024", F: "#ffb448", Y: "#ffe48e"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.08 * Math.cos(phase);
    const waveOff = Math.sin(phase * 2) * 0.5;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 10.5, cy = 11.2;

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (ly < -8.0 || ly > 7.8) continue;
        const u = (ly + 7.5) / 14.8;
        const hw = 6.9 - u * 2.2;
        let col = ".";

        if (ly <= -5.8) {
          const td = Math.hypot(lx / 7.0, (ly + 6.7) / 1.5);
          if (td <= 1.05) {
            col = td > 0.72 ? (ly < -6.8 ? "S" : "D") : "C";
          }
        } else if (Math.abs(lx) <= hw && ly <= 7.2) {
          const nx = lx / hw;
          col = "C";
          if (nx > 0.80) col = "D";
          else if (nx < -0.80) col = "S";
          else if (nx > 0.35) col = "A";

          // 淡い橙色の液面（揺れる）
          const surfY = -0.3 + waveOff + (sx - cx) * Math.sin(phase) * 0.14;
          const wy = sy - cy;
          if (wy >= surfY && Math.abs(lx) < hw - 0.8 && ly < 6.3) {
            if (wy < surfY + 1.0) col = "Y";
            else if (nx > 0.45 || ly > 5.2) col = "o";
            else if (nx < -0.35) col = "F";
            else col = "O";
          }
          // 左の反射つや
          if (Math.abs(lx + hw - 1.6) < 0.5 && ly > -4.6 && ly < 5.6) col = "W";
          // はっきり見える目盛り線（青灰背景に白い細線）
          if (ly >= -4.5 && ly <= 4.5 && lx >= 1.2 && lx <= 3.6) {
            const yi = Math.round(ly + 4.5);
            if (yi % 2 === 0) col = (lx > 2.6 || yi % 4 === 0) ? "W" : "D";
          }
          if (ly > 6.2) col = "D";
        }
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return medicinecup_8bit;
}
]);
