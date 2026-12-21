window.pixelBatch("2951-8bit",[
function(){
const burette_8bit = (() => {
  // ビュレット　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#38466e", S: "#6c84b4", A: "#a8c6ea", C: "#d8eeff", W: "#ffffff",
    b: "#1a4ea8", c: "#2b86e8", d: "#5ecbff", n: "#b6f4ff",
    k: "#163578", m: "#2864c8", r: "#56a8f8", t: "#263052"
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
    const turn = pulse(t, 4, 12, 24, 34);
    const liqY = 6 + (turn > 0.5 ? 1 : 0);

    // 広がった上部ガラス口
    for (let x = 7; x <= 14; x++) {
      dot(x, 2, x < 10 ? "W" : x > 12 ? "S" : "A");
      dot(x, 3, x === 7 ? "S" : x === 8 ? "W" : x > 12 ? "D" : "S");
    }
    dot(8, 2, "S"); dot(13, 2, "S");

    // 目盛り付き細長いガラス管（x=8..13, y=3..12）
    for (let y = 3; y <= 12; y++) {
      dot(8, y, "S");
      dot(9, y, "W");
      dot(10, y, "C");
      dot(11, y, "A");
      dot(12, y, "S");
      dot(13, y, "D");
      if (y >= liqY) {
        dot(9, y, y === liqY ? "W" : "n");
        dot(10, y, y === liqY ? "n" : "d");
        dot(11, y, y === liqY ? "d" : "c");
        dot(12, y, "b");
      }
      // 目盛り線（数字なし）
      if (y === 4 || y === 6 || y === 8 || y === 10) {
        dot(11, y, "t");
        dot(12, y, "t");
      } else if (y === 5 || y === 7 || y === 9) {
        dot(12, y, "t");
      }
    }

    // 下部の絞りネック
    dot(9, 13, "W"); dot(10, 13, "d"); dot(11, 13, "c"); dot(12, 13, "D");

    // 青いコック本体と回転ハンドル
    for (let x = 8; x <= 13; x++) {
      dot(x, 14, x < 11 ? "r" : "m");
      dot(x, 15, x === 13 ? "k" : "m");
    }
    dot(10, 14, turn > 0.3 ? "W" : "r");
    dot(11, 15, "k");
    // 左側ストッパー小突起
    dot(7, 14, "m"); dot(7, 15, "k");
    // 右へ伸びるレバー（コック開閉で少し下に傾く）
    const dyH = turn > 0.35 ? 1 : 0;
    dot(14, 14, "m"); dot(15, 14 + dyH, "r"); dot(16, 14 + dyH, "m");
    dot(14, 15, "k"); dot(15, 15 + dyH, "k");

    // 細いガラス先端ノズル
    dot(9, 16, "C"); dot(10, 16, "d"); dot(11, 16, "b"); dot(12, 16, "D");
    dot(10, 17, "W"); dot(11, 17, "S");

    // 先端から落ちる透明なひと雫（端接触0）
    if (t < 8) {
      dot(10, 18, "W"); dot(11, 18, "S");
    } else if (t < 15) {
      dot(10, 18, "n"); dot(11, 18, "S");
      dot(10, 19, "W"); dot(11, 19, "S");
    } else if (t < 26) {
      const u = (t - 15) / 11;
      const dy = Math.min(19, 18 + Math.round(u * u * 2));
      dot(10, dy, "W"); dot(11, dy, "d");
      dot(10, dy + 1, "A"); dot(11, dy + 1, "S");
    } else if (t < 31) {
      dot(9, 20, "C"); dot(12, 20, "A"); dot(10, 19, "W");
    }
    return canvas;
  };
})();
return burette_8bit;
},
function(){
const distiller_8bit = (() => {
  // 蒸留フラスコ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#384c7a", S: "#6e8dbe", A: "#a8c6ea", C: "#d8eeff", W: "#ffffff",
    V: "#dceaf8", b: "#183e88", c: "#247ad8", d: "#58c6ff", n: "#b4f2ff",
    k: "#825432", m: "#ba8254", r: "#e0b27e", j: "#506ea4"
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

    // 冷却管（右斜め下へ伸びる外筒と内管）
    for (let i = 0; i <= 10; i++) {
      const gx = 9 + i;
      const gy = 6 + Math.round(i * 0.72);
      if (i >= 2 && i <= 8) {
        dot(gx, gy - 2, "W");
        dot(gx, gy - 1, "C");
        dot(gx, gy + 1, "j");
        dot(gx, gy + 2, "D");
      } else {
        dot(gx, gy - 1, "C");
        dot(gx, gy + 1, "D");
      }
      // 内管の蒸気パルスと凝縮液
      const pulseK = (t / N * 1.4) % 1;
      const k = i / 10;
      if (i >= 8) dot(gx, gy, "d");
      else if (Math.abs(k - pulseK) < 0.16) dot(gx, gy, "W");
      else dot(gx, gy, "A");
    }
    // 冷却管の短いノズル突起
    dot(11, 10, "S"); dot(16, 8, "A");
    // 先端の垂れ口
    dot(19, 13, "C"); dot(19, 14, "d"); dot(20, 14, "D"); dot(19, 15, "S");

    // フラスコの首とコルク栓
    for (let y = 5; y <= 9; y++) {
      dot(6, y, "W"); dot(7, y, "C"); dot(8, y, "A"); dot(9, y, "D");
    }
    dot(6, 2, "r"); dot(7, 2, "r"); dot(8, 2, "m"); dot(9, 2, "k");
    dot(6, 3, "m"); dot(7, 3, "m"); dot(8, 3, "k"); dot(9, 3, "k");
    dot(6, 4, "S"); dot(7, 4, "A"); dot(8, 4, "S"); dot(9, 4, "D");

    // 丸底フラスコ本体（cx=7, cy=14, r=5）
    const cx = 7, cy = 14, r = 4.9;
    for (let y = 9; y <= 19; y++) {
      for (let x = 2; x <= 12; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let col = "C";
        if (d > r - 1.1) col = (dx < 1 && dy < 1) ? "S" : "D";
        else if (dx > 2) col = "A";
        const liqY = 14 + Math.sin(dx * 0.7 + phase * 2) * 0.55;
        if (y >= liqY && d < r - 0.8) {
          if (y < liqY + 1.0) col = dx < 0 ? "n" : "d";
          else if (dx > 1.5 || dy > 2.2) col = "b";
          else col = "c";
        }
        dot(x, y, col);
      }
    }
    // ガラス左上つや弧
    dot(4, 12, "W"); dot(4, 13, "W"); dot(5, 11, "W");
    dot(4, 16, "n");

    // 沸騰する泡
    for (let b = 0; b < 2; b++) {
      const p = (t / N + b * 0.5) % 1;
      const by = Math.round(17 - p * 3);
      if (by >= 15) dot(6 + b * 2, by, "W");
    }

    // 首を昇る白い蒸気
    for (let i = 0; i < 3; i++) {
      const p = (t / N + i * 0.33) % 1;
      const vy = Math.round(12 - p * 6.5);
      const vx = p < 0.7 ? 7 + Math.round(Math.sin(p * 8 + i) * 0.6) : 8;
      if (vy >= 5 && vy <= 12) {
        dot(vx, vy, "W");
        dot(vx + 1, vy, "V");
      }
    }

    // 冷却管の先から落ちる一滴
    if (t >= 4 && t <= 36) {
      let dy = 16;
      if (t < 14) dy = 16;
      else if (t < 30) {
        const u = (t - 14) / 16;
        dy = Math.min(19, 16 + Math.round(u * u * 3.5));
      } else {
        dy = 19;
      }
      if (t < 30) {
        dot(19, dy, "W");
        dot(19, dy + 1, "d");
        dot(20, dy, "S");
      } else if (t < 34) {
        dot(18, 19, "n"); dot(20, 19, "d");
      }
    }
    return canvas;
  };
})();
return distiller_8bit;
},
function(){
const magnifyinglens_8bit = (() => {
  // 凸レンズ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#22253a", F: "#4a5272", R: "#7c89ae",
    b: "#1d64b0", c: "#3a9ce4", d: "#72cefa", n: "#bcf0ff",
    W: "#ffffff", E: "#8ebce8", y: "#ffcf4a", Y: "#fff092", H: "#ffffdd"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function beam(x0, y0, x1, y1, edge, bright) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const x = Math.round(x0 + (x1 - x0) * k);
      const y = Math.round(y0 + (y1 - y0) * k);
      dot(x, y, bright && (s % 4 === 0) ? "H" : "W");
      if (y - 1 >= 2 && s % 2 === 0 && !bright) dot(x, y - 1, edge);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.cos(phase);

    const cx = 9, cy = 11, fx = 18, fy = 11;
    const ys = [6, 11, 16];

    // 左から入る3本の平行光線
    for (const y of ys) {
      for (let x = 2; x <= 7; x++) {
        dot(x, y, "W");
        if (y !== 11) dot(x, y + (y < 11 ? 1 : -1), "E");
      }
      const bx = 2 + ((t + y) % 5);
      dot(bx, y, pulse > 0.6 ? "H" : "W");
    }

    // 右の焦点へ集まる光線
    for (const y of ys) {
      beam(cx + 1, y, fx, fy, pulse > 0.5 ? "Y" : "E", pulse > 0.55);
    }

    // 厚い水色の両凸レンズ
    for (let y = 4; y <= 18; y++) {
      const dy = (y - cy) / 7.5;
      const hw = Math.max(0, Math.round(3.1 * (1 - dy * dy)));
      for (let x = cx - hw; x <= cx + hw; x++) {
        let col = "d";
        if (x === cx + hw) col = "b";
        else if (x === cx - hw) col = "c";
        else if (x === cx - hw + 1 && y < 13) col = "n";
        if (ys.includes(y) && x > cx - hw && x < cx + hw) col = "W";
        dot(x, y, col);
      }
    }
    // レンズ左上のつや
    dot(8, 7, "W"); dot(8, 8, "W"); dot(8, 9, "n");

    // 黒い上下レンズ枠キャップ
    for (let x = cx - 2; x <= cx + 2; x++) {
      dot(x, 3, x < cx ? "R" : "K");
      dot(x, 19, x < cx ? "F" : "K");
    }
    dot(cx - 1, 2, "F"); dot(cx, 2, "K"); dot(cx + 1, 2, "K");
    dot(cx - 1, 20, "K"); dot(cx, 20, "K"); dot(cx + 1, 20, "K");

    // 焦点で集まって光るスターバースト
    dot(fx, fy, "W");
    if (pulse > 0.68) {
      dot(fx - 1, fy, "H"); dot(fx + 1, fy, "H");
      dot(fx, fy - 1, "H"); dot(fx, fy + 1, "H");
      dot(fx - 2, fy, "y"); dot(fx + 2, fy, "y");
      dot(fx, fy - 2, "y"); dot(fx, fy + 2, "y");
      dot(fx - 1, fy - 1, "Y"); dot(fx + 1, fy - 1, "Y");
      dot(fx - 1, fy + 1, "Y"); dot(fx + 1, fy + 1, "Y");
    } else if (pulse > 0.35) {
      dot(fx - 1, fy, "Y"); dot(fx + 1, fy, "Y");
      dot(fx, fy - 1, "Y"); dot(fx, fy + 1, "Y");
      dot(fx + 2, fy, "y");
    } else {
      dot(fx - 1, fy, "y"); dot(fx + 1, fy, "y");
    }
    return canvas;
  };
})();
return magnifyinglens_8bit;
},
function(){
const pendulumwave_8bit = (() => {
  // 単振り子　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#4b5573", S: "#808fae", A: "#bbc9e2", W: "#eef5ff",
    T: "#343b55",
    g: "#8a5210", m: "#c8861e", y: "#f4c83a", Y: "#ffea8c", H: "#ffffff"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const pivX = 11, pivY = 5;
    const len = 11;
    const ang = 0.56 * Math.cos((t / N) * Math.PI * 2);
    const bx = Math.round(pivX + Math.sin(ang) * len);
    const by = Math.round(pivY + Math.cos(ang) * len);

    // 細い糸（支点からおもりまで）
    const steps = Math.max(Math.abs(bx - pivX), Math.abs(by - pivY), 1);
    for (let s = 0; s <= steps; s++) {
      const sx = Math.round(pivX + (bx - pivX) * (s / steps));
      const sy = Math.round(pivY + (by - pivY) * (s / steps));
      dot(sx, sy, "T");
    }

    // 銀の横支柱バー
    for (let x = 4; x <= 17; x++) {
      dot(x, 2, x < 10 ? "W" : "A");
      dot(x, 3, x > 14 ? "D" : "S");
    }
    dot(3, 2, "A"); dot(3, 3, "S");
    dot(18, 2, "S"); dot(18, 3, "D");

    // 中央の吊り支点
    dot(10, 4, "A"); dot(11, 4, "S"); dot(12, 4, "D");
    dot(11, 5, "D");

    // 金の丸いおもり
    const r = 2.9;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let col = "y";
        if (d > r - 0.9 && (dx > 0 || dy > 1)) col = "g";
        else if (dx > 1 || dy > 1) col = "m";
        else if (dx === -1 && dy === -1) col = "H";
        else if (dx <= 0 && dy <= 0) col = "Y";
        dot(bx + dx, by + dy, col);
      }
    }
    return canvas;
  };
})();
return pendulumwave_8bit;
},
function(){
const spacestation_8bit = (() => {
  // 宇宙ステーション　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    n: "#162a64", b: "#24489c", c: "#3c72d2", d: "#7abcf6", W: "#eef7ff",
    G: "#7d8fa8", A: "#b6c8e2", C: "#e2ecf8",
    g: "#b88a34", y: "#eab854", k: "#3a4568", R: "#ec4b40"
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
    const ang = -0.10 + 0.06 * Math.sin(phase);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const bob = Math.sin(phase) * 0.6;
    const shine = -10 + ((t * 0.65) % 24);
    const cx = 11.5, cy = 11.5 + bob;

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        let col = ".";

        // 中央の金トラス横棒
        if (Math.abs(lx) <= 9.2 && Math.abs(ly) <= 0.75) {
          col = ly < 0 ? "y" : "g";
        }

        // 左右に2枚ずつ（上下に伸びる）紺の太陽電池翼 計4枚
        const ax = Math.abs(lx), ay = Math.abs(ly);
        if (ax >= 4.2 && ax <= 9.4 && ay >= 1.6 && ay <= 8.0) {
          const inner = ax <= 6.2;
          const outer = ax >= 7.3;
          if (inner || outer) {
            const sd = (lx * 0.8 + ly * 0.6) - shine;
            if (sd > -0.9 && sd < 0.9) col = "W";
            else if (sd > -2.0 && sd < 2.0) col = "d";
            else if (ay > 7.1 || (Math.abs(ay - 4.8) < 0.35)) col = "n";
            else col = ly < 0 ? "c" : "b";
          }
        }

        // 白い筒状の十字結合モジュール
        if (Math.abs(lx) <= 1.65 && Math.abs(ly) <= 5.0) {
          col = lx < -0.3 ? "W" : lx > 0.7 ? "G" : "C";
          if (Math.abs(Math.abs(ly) - 2.3) < 0.38) col = "k";
        }
        if (Math.abs(ly) <= 1.55 && Math.abs(lx) <= 3.9) {
          col = ly < -0.3 ? "W" : ly > 0.7 ? "G" : "C";
          if (Math.abs(Math.abs(lx) - 1.9) < 0.38) col = "k";
          if (Math.hypot(lx, ly) < 0.8) col = "d";
        }
        // 上端ドッキングと点滅ビーコン
        if (Math.abs(lx) <= 0.85 && ly < -5.0 && ly >= -6.3) {
          col = (t % 24 < 10) ? "R" : "k";
        }
        if (Math.abs(lx) <= 1.0 && ly > 5.0 && ly <= 6.1) {
          col = "A";
        }

        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return spacestation_8bit;
},
function(){
const firstaidbox_8bit = (() => {
  // 救急箱　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7a8db5", S: "#aabbd8", A: "#d8e3f4", W: "#ffffff",
    r: "#a0182a", R: "#e62c3c", P: "#ff8c90",
    m: "#5e6d92", M: "#98a9cc", K: "#343954"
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
    const open = Math.round(pulse(t, 4, 14, 24, 34) * 2);
    const shine = -3 + ((t * 0.7) % 24);

    // 下本体（白い金属箱＋青灰陰）
    for (let y = 9; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === 19 && (x === 2 || x === 19)) continue;
        let col = "A";
        if (y === 19 || x === 19) col = "D";
        else if (y === 18 || x === 18) col = "S";
        else if (x <= 3) col = "W";
        dot(x, y, col);
      }
    }

    // 中央の赤い十字＋斜めの白い光
    for (let y = 11; y <= 16; y++) {
      for (let x = 8; x <= 13; x++) {
        const inV = x >= 10 && x <= 11;
        const inH = y >= 13 && y <= 14;
        if (!inV && !inH) continue;
        let col = "R";
        if (y === 16 || x === 13 || (inH && y === 14)) col = "r";
        const sd = (x + y * 0.7) - (shine + 9);
        if (sd >= -0.8 && sd <= 0.7) col = "W";
        else if (sd > 0.7 && sd <= 1.8) col = "P";
        dot(x, y, col);
      }
    }

    // ふたが少し開いた隙間
    if (open > 0) {
      for (let y = 9 - open; y <= 9; y++) {
        for (let x = 3; x <= 18; x++) {
          dot(x, y, (y === 9 - open + 1 && x >= 6 && x <= 8) ? "R" : "K");
        }
      }
      for (let x = 3; x <= 18; x++) dot(x, 9, "S");
    }

    // ふた本体
    const ly = 6 - open;
    // 上の持ち手
    for (let x = 7; x <= 14; x++) {
      dot(x, ly - 2, x < 13 ? "W" : "A");
      if (x === 7 || x === 14) dot(x, ly - 1, x === 7 ? "W" : "D");
    }
    dot(7, ly - 1, "M"); dot(14, ly - 1, "m");
    for (let y = ly; y <= ly + 3; y++) {
      for (let x = 2; x <= 19; x++) {
        if (y === ly && (x === 2 || x === 19)) continue;
        let col = "A";
        if (y === ly) col = "W";
        else if (y === ly + 3) col = "D";
        else if (x === 19) col = "D";
        else if (x <= 4) col = "W";
        dot(x, y, col);
      }
    }
    // 銀の留め具2つ
    for (const lx of [5, 15]) {
      dot(lx, ly + 2, "M"); dot(lx + 1, ly + 2, "W");
      dot(lx, ly + 3, "K"); dot(lx + 1, ly + 3, "K");
      dot(lx, ly + 4, "m"); dot(lx + 1, ly + 4, "m");
    }
    return canvas;
  };
})();
return firstaidbox_8bit;
},
function(){
const ivstand_8bit = (() => {
  // 点滴スタンド　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#4d597a", S: "#8092b8", A: "#b8c9e4", W: "#ffffff",
    G: "#4c6fa8", C: "#b6dcf7",
    b: "#1c7ad6", c: "#54c6ff", n: "#b4f2ff",
    K: "#2b3048"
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

    // 5本脚とキャスター（床なし）
    for (const [lx, ly] of [[7, 19], [10, 20], [13, 20], [16, 19], [18, 18]]) {
      const steps = Math.max(Math.abs(lx - 13), Math.abs(ly - 17), 1);
      for (let s = 0; s <= steps; s++) {
        dot(Math.round(13 + (lx - 13) * s / steps), Math.round(17 + (ly - 17) * s / steps), s < 2 ? "A" : "S");
      }
      dot(lx, ly, "K");
    }

    // 細い銀の支柱
    for (let y = 2; y <= 17; y++) {
      dot(13, y, "A");
      if (y > 10) dot(14, y, "D");
    }
    dot(12, 11, "D"); dot(14, 11, "D");

    // 上部のフックバー
    for (let x = 7; x <= 15; x++) dot(x, 2, x < 13 ? "A" : "S");
    dot(6, 3, "S"); dot(16, 3, "S");

    // 左にぶら下がる透明な点滴袋
    for (let y = 4; y <= 10; y++) {
      for (let x = 5; x <= 10; x++) {
        if ((y === 4 || y === 10) && (x === 5 || x === 10)) continue;
        const liqY = 6 + Math.sin((x - 5) * 0.9 + phase * 2) * 0.45;
        let col = "C";
        if (x === 5) col = "W";
        else if (x === 10 || y === 10) col = "G";
        else if (y >= liqY) col = y < liqY + 0.9 ? "n" : (x >= 9 ? "b" : "c");
        dot(x, y, col);
      }
    }
    dot(7, 3, "G"); dot(8, 3, "G");

    // 滴下筒と一滴
    dot(7, 11, "W"); dot(8, 11, "C"); dot(9, 11, "G");
    dot(7, 12, "W"); dot(8, 12, "C"); dot(9, 12, "G");
    dot(7, 13, "c"); dot(8, 13, "c"); dot(9, 13, "G");
    const dropY = 11 + (Math.floor((t % 24) / 8) > 1 ? 1 : 0);
    dot(8, dropY, dropY === 11 ? "b" : "W");

    // 下から支柱へ戻る管
    dot(8, 14, "G"); dot(8, 15, "C"); dot(9, 16, "G");
    dot(10, 16, "C"); dot(11, 15, "G"); dot(11, 14, "C");
    dot(11, 13, "G"); dot(12, 12, "G");
    return canvas;
  };
})();
return ivstand_8bit;
},
function(){
const blisterpack_8bit = (() => {
  // 錠剤シート　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#5f6c92", S: "#98a7c8", A: "#c8d4e8", L: "#e6edf8", W: "#ffffff",
    B: "#6a8ec0", C: "#b8daf8", K: "#4a5172", P: "#838eb0"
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
    const shine = -6 + ((t * 0.85) % 34);
    const pop = Math.round(pulse(t, 8, 16, 26, 36) * 2);

    // 銀のアルミ台紙
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        if ((y === 2 || y === 19) && (x === 4 || x === 17)) continue;
        let col = "A";
        if (y === 19 || x === 17) col = "D";
        else if (y === 18 || x === 16) col = "S";
        else if (y === 2 || x === 4) col = "L";
        const sd = (x + y * 0.7) - shine;
        if (sd >= -0.9 && sd <= 0.9) col = "W";
        else if (sd > 0.9 && sd <= 2.2) col = "L";
        dot(x, y, col);
      }
    }

    // 2列×3行の6個の白い丸錠剤
    const cols = [8, 13];
    const rows = [6, 11, 16];
    const drawPill = (px, py) => {
      for (let dy = -2; dy <= 1; dy++) {
        for (let dx = -2; dx <= 1; dx++) {
          if ((dy === -2 || dy === 1) && (dx === -2 || dx === 1)) continue;
          let col = "W";
          if (dx === 1 && dy >= 0) col = "S";
          else if (dx === 1 || dy === 1) col = "B";
          else if (dx === -2 && dy === -1) col = "C";
          dot(px + dx, py + dy, col);
        }
      }
      dot(px - 1, py - 1, "W");
      dot(px, py - 1, "L");
    };

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const px = cols[c], py = rows[r];
        if (r === 0 && c === 1 && pop > 0) {
          // 押し出された右上の凹み
          for (let dy = -2; dy <= 1; dy++) {
            for (let dx = -2; dx <= 1; dx++) {
              if ((dy === -2 || dy === 1) && (dx === -2 || dx === 1)) continue;
              dot(px + dx, py + dy, dy === -2 || dx === -2 ? "K" : "P");
            }
          }
          drawPill(px + (pop > 1 ? 1 : 0), py - pop);
        } else {
          drawPill(px, py);
        }
      }
    }
    return canvas;
  };
})();
return blisterpack_8bit;
},
function(){
const ecgmonitor_8bit = (() => {
  // 心電図モニター　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    D: "#7c8eb6", S: "#adbdd9", A: "#dae3f2", W: "#ffffff",
    N: "#111f42", G: "#1a3568",
    e: "#1b8a50", g: "#34d672", l: "#a8ffbe", H: "#eaffef",
    r: "#aa1c30", R: "#f0364c", P: "#ff9a9c", K: "#4a5478"
  };

  function dot(x, y, ink) {
    if (ink === "." || !pal[ink] || x < 1 || y < 1 || x >= S - 1 || y >= S - 1) return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  // 波形テーブル（幅14px）
  const wave = [0, 0, -1, 0, 1, -4, 2, 0, 0, -1, -1, 0, 0, 0];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 外筐（白い角丸＋青灰陰）
    for (let y = 3; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 3 || y === 17) && (x === 2 || x === 19)) continue;
        let col = "A";
        if (y === 3 || x === 2) col = "W";
        else if (y === 17 || x === 19) col = "D";
        else if (y === 16 || x === 18) col = "S";
        dot(x, y, col);
      }
    }
    // 足2つ
    dot(4, 18, "D"); dot(5, 18, "S"); dot(6, 18, "D");
    dot(15, 18, "D"); dot(16, 18, "S"); dot(17, 18, "D");

    // 濃紺のモニター画面
    for (let y = 5; y <= 13; y++) {
      for (let x = 4; x <= 17; x++) {
        dot(x, y, (y === 9 || x === 10) ? "G" : "N");
      }
    }
    // 画面枠の影
    for (let x = 4; x <= 17; x++) dot(x, 4, "D");
    for (let y = 5; y <= 13; y++) dot(3, y, "D");

    // 左から右へ走る緑の心電図波形
    const span = 14;
    const head = (Math.floor((t / N) * span) + 6) % span;
    const baseY = 10;
    let prevY = baseY;
    for (let i = 0; i < span; i++) {
      const py = Math.max(5, Math.min(13, baseY + wave[i]));
      const dist = (head - i + span) % span;
      if (dist <= 10) {
        const col = dist <= 1 ? "H" : dist <= 3 ? "l" : dist <= 7 ? "g" : "e";
        const y0 = Math.min(py, prevY), y1 = Math.max(py, prevY);
        for (let y = y0; y <= y1; y++) dot(4 + i, y, col);
      }
      prevY = py;
    }

    // 右上の小さな赤いハート（峰通過時に脈打つ）
    const beat = head >= 4 && head <= 8;
    if (beat) {
      dot(14, 6, "P"); dot(16, 6, "R");
      dot(14, 7, "R"); dot(15, 7, "R"); dot(16, 7, "r");
      dot(15, 8, "r");
    } else {
      dot(15, 6, "R");
      dot(14, 7, "R"); dot(16, 7, "r");
      dot(15, 7, "R");
    }

    // 下枠の小さなボタン装飾
    dot(5, 15, "g"); dot(6, 15, "e");
    dot(9, 15, "K"); dot(11, 15, "K"); dot(13, 15, "K");
    dot(16, 15, "K"); dot(17, 15, "D");
    return canvas;
  };
})();
return ecgmonitor_8bit;
},
function(){
const medicinebottle_8bit = (() => {
  // 薬瓶　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    a: "#5e2910", b: "#994916", c: "#d8731e", d: "#f5aa3a", e: "#ffe286",
    W: "#ffffff", L: "#dce5f4", S: "#98aac8", D: "#6c7fa4", s: "#753310"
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
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 10.5, cy = 11.2;
    const spec = Math.sin(phase) * 1.1;
    const inner = -Math.sin(phase) * 1.0;

    for (let sy = 1; sy < S - 1; sy++) {
      for (let sx = 1; sx < S - 1; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        let col = ".";

        // 白い安全キャップ（凹凸）
        if (ly >= -8.8 && ly <= -5.6 && Math.abs(lx) <= 3.6) {
          const ridge = Math.abs(Math.round(lx) % 2) === 1;
          if (ly < -7.8) col = lx > 1.5 ? "L" : "W";
          else if (ly > -6.3) col = lx > 1 ? "D" : "S";
          else col = lx > 2 ? (ridge ? "D" : "S") : (ridge ? "L" : "W");
        }
        // 首
        else if (ly > -5.6 && ly <= -3.7 && Math.abs(lx) <= 2.6) {
          col = lx < -0.8 ? "d" : lx > 1.2 ? "a" : "c";
        }
        // 琥珀色の丸いガラス瓶本体
        else if (ly > -3.7 && ly <= 8.2) {
          let hw = 5.6;
          if (ly < -0.2) {
            const u = (ly + 3.7) / 3.5;
            hw = 2.6 + 3.0 * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
          } else if (ly > 6.2) {
            const u = (ly - 6.2) / 2.0;
            hw = 5.6 - 1.5 * u * u;
          }
          if (Math.abs(lx) <= hw) {
            const nx = lx / hw;
            col = "c";
            if (nx < -0.6) col = "d";
            else if (nx > 0.6 || ly > 7.2) col = "a";
            else if (nx > 0.25 || ly > 6.0) col = "b";

            // 中の揺れる丸い影
            if (Math.hypot(lx - inner, ly - 5.2) < 2.6 && ly > 3.8) col = "s";

            // 白い無地ラベル（文字なし）
            if (ly >= -0.4 && ly <= 4.3 && Math.abs(lx) <= hw - 0.5) {
              if (ly < 0.0 || ly > 3.9) col = "L";
              else if (nx > 0.45) col = "S";
              else if (nx > 0.1) col = "L";
              else col = "W";
            }

            // 滑る白い反射光
            if (ly >= -3.4 && ly <= -0.6 && Math.abs(lx + 2.1 - spec) < 0.85) col = "W";
            if (ly >= 4.5 && ly <= 6.8 && Math.abs(lx + 2.4 - spec * 0.6) < 0.7) col = "e";
          }
        }
        dot(sx, sy, col);
      }
    }
    return canvas;
  };
})();
return medicinebottle_8bit;
}
]);
