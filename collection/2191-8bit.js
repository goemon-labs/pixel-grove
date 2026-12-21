window.pixelBatch("2191-8bit",[
function(){
const frameskip_8bit = (() => {
  // コマ送り　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#1e2642", s: "#384672", l: "#6e82b4", p: "#d6e4f4",
    d: "#164ea8", b: "#2e8ef4", c: "#8ce0ff"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pitch = 4;
    let holeShift = 0;
    let nudge = 0;
    let flash = false;
    if (t >= 10 && t < 24) {
      const u = smooth((t - 10) / 14);
      holeShift = Math.round(u * pitch);
      nudge = u > 0.25 && u < 0.75 ? 1 : 0;
      flash = u > 0.3 && u < 0.8;
    } else if (t >= 24 && t < 29) {
      flash = true;
    }

    // 細いフィルム枠（上下の小穴が一コマ分だけ右へ動く）
    for (let y = 4; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        const rail = y <= 7 || y >= 14 || x === 2 || x === 19;
        if (rail) {
          const isHoleY = (y === 5 || y === 6 || y === 15 || y === 16);
          const isHoleX = x >= 4 && x <= 17 && (((x - 4 - holeShift) % pitch) + pitch) % pitch < 2;
          if (isHoleY && isHoleX) continue;
          dot(x, y, y === 4 ? "l" : y >= 16 ? "n" : "s");
        } else {
          dot(x, y, "p");
        }
      }
    }

    // 右向きの青い再生三角形
    const tx = 8 + nudge;
    for (let dy = -5; dy <= 5; dy++) {
      const len = 8 - Math.round(Math.abs(dy) * 1.45);
      for (let dx = 0; dx < len; dx++) {
        let ink = "b";
        if (dy < -1 || dx === 0) ink = flash ? "c" : "c";
        else if (dy > 2) ink = "d";
        dot(tx + dx, 11 + dy, ink);
      }
    }
    return canvas;
  };
})();
return frameskip_8bit;
},
function(){
const slowmotion_8bit = (() => {
  // スロー再生　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#1a2852", b: "#2a488c", s: "#527ec4",
    d: "#1a66b2", c: "#36b2f2", l: "#8ae2ff", w: "#e4f9ff"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const cx = 10.5, cy = 10.5;
    const numDashes = 5;
    const step = (t / 48) * (numDashes + 1.5);

    // 右半分が実線・左半分が破線の紺青の円弧
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < 6.4 || r > 8.6) continue;
        let ang = Math.atan2(dy, dx);
        if (ang < -Math.PI / 2) ang += Math.PI * 2;
        if (ang <= Math.PI / 2) {
          dot(x, y, dy < -2 ? "s" : dy > 4 ? "n" : "b");
        } else {
          const u = (ang - Math.PI / 2) / Math.PI;
          const slotF = u * numDashes;
          const slotIdx = Math.floor(slotF);
          const frac = slotF - slotIdx;
          if (frac < 0.16 || frac > 0.84) continue;
          const dist = Math.abs(slotIdx - (step - 0.3));
          let ink = "b";
          if (dist < 0.7) ink = "w";
          else if (dist < 1.3 || slotIdx < Math.floor(step)) ink = "l";
          else ink = dy > 3 ? "n" : "b";
          dot(x, y, ink);
        }
      }
    }

    // 中央の右向きの水色の再生三角形
    for (let dy = -4; dy <= 4; dy++) {
      const len = 7 - Math.round(Math.abs(dy) * 1.45);
      for (let dx = 0; dx < len; dx++) {
        const ink = dy <= -1 || dx === 0 ? "l" : dy >= 2 ? "d" : "c";
        dot(8 + dx, 11 + dy, ink);
      }
    }
    return canvas;
  };
})();
return slowmotion_8bit;
},
function(){
const audiowave_8bit = (() => {
  // 音声波形　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#244884", d: "#1a64b8", b: "#3ca8ee", c: "#8ce2ff", w: "#e8fcff"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = (t / 48) * Math.PI * 2;

    // 中央の水平線
    for (let x = 2; x <= 19; x++) {
      dot(x, 10, "b");
      dot(x, 11, "n");
    }

    // 上下に伸びる水色の丸い縦棒（高低が左から右へ伝わる）
    const bars = 6;
    for (let i = 0; i < bars; i++) {
      const bx = 3 + i * 3;
      const w = 0.5 + 0.5 * Math.sin(i * 0.9 - phase);
      const h = 2 + Math.round(w * 6);
      const y0 = 10 - h;
      const y1 = 11 + h;
      for (let y = y0; y <= y1; y++) {
        dot(bx, y, y === y0 && w > 0.65 ? "w" : y <= 10 ? "c" : "b");
        dot(bx + 1, y, y >= y1 - 1 ? "d" : "b");
      }
    }
    return canvas;
  };
})();
return audiowave_8bit;
},
function(){
const switchcamera_8bit = (() => {
  // カメラ切り替え　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#141a34", n: "#263462", s: "#4c66a4", q: "#a4b8dc",
    w: "#ffffff", d: "#3a4c68", g: "#32c86e", l: "#c6ffcf"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let rot = 0;
    let lamp = false;
    if (t >= 8 && t < 26) {
      rot = smooth((t - 8) / 18) * Math.PI;
    } else if (t >= 26 && t < 42) {
      rot = Math.PI;
      lamp = true;
    }

    // 紺のカメラ枠（上のファインダー山と左シャッター）
    for (let x = 7; x <= 14; x++) dot(x, 4, "s");
    for (let x = 6; x <= 15; x++) dot(x, 5, "n");
    dot(4, 5, "s"); dot(5, 5, "s");
    for (let y = 6; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 6 || y === 17) && (x === 2 || x === 19)) continue;
        dot(x, y, y === 6 ? "s" : y === 17 ? "k" : "n");
      }
    }

    // 中央のレンズ内の暗い円
    const cx = 10.5, cy = 11.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) <= 4.7) dot(Math.round(cx + dx), Math.round(cy + dy), "k");
      }
    }

    // 白い二本の曲がった矢印がくっきり半周して入れ替わる
    for (let k = 0; k < 2; k++) {
      const base = rot + k * Math.PI;
      for (let i = 0; i <= 12; i++) {
        const a = base - 2.35 + (i / 12) * 1.85;
        dot(Math.round(cx + Math.cos(a) * 3.0), Math.round(cy + Math.sin(a) * 3.0), "w");
      }
      const tipA = base - 0.3;
      dot(Math.round(cx + Math.cos(tipA) * 3.0), Math.round(cy + Math.sin(tipA) * 3.0), "w");
      dot(Math.round(cx + Math.cos(tipA - 0.45) * 4.2), Math.round(cy + Math.sin(tipA - 0.45) * 4.2), "w");
      dot(Math.round(cx + Math.cos(tipA - 0.45) * 1.9), Math.round(cy + Math.sin(tipA - 0.45) * 1.9), "q");
    }

    // 右上の小さな灯がともる
    dot(17, 8, lamp ? "l" : "d");
    dot(16, 8, lamp ? "g" : "d");
    dot(17, 9, lamp ? "g" : "n");
    return canvas;
  };
})();
return switchcamera_8bit;
},
function(){
const mirrorhorizontal_8bit = (() => {
  // 左右反転　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#2a3862", d: "#1a52be", b: "#349cf8", c: "#86d8ff",
    q: "#b6cce6", w: "#e4f0ff"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let leftFill = 1, rightFill = 0;
    let axisLit = false;
    if (t >= 6 && t < 20) {
      const u = smooth((t - 6) / 14);
      leftFill = 1 - u; rightFill = u; axisLit = true;
    } else if (t >= 20 && t < 28) {
      leftFill = 0; rightFill = 1;
    } else if (t >= 28 && t < 42) {
      const u = smooth((t - 28) / 14);
      leftFill = u; rightFill = 1 - u; axisLit = true;
    }

    // 縦の破線
    for (let y = 3; y <= 18; y++) {
      if ((y - 3) % 4 < 2) {
        dot(10, y, axisLit ? "c" : "n");
        dot(11, y, "n");
      }
    }

    // 向かい合う二つの直角三角形（左の青い面が軸に向かって薄くなり右へ移る）
    for (let j = 0; j < 13; j++) {
      const y = 5 + j;
      const w = Math.round(1 + (j / 12) * 6);
      for (let k = 0; k < w; k++) {
        const uAxis = k / 6;
        const lBlue = leftFill > uAxis;
        const rBlue = rightFill > uAxis;
        dot(8 - k, y, lBlue ? (j === 12 ? "d" : k === 0 ? "c" : "b") : (j === 12 ? "q" : "w"));
        dot(13 + k, y, rBlue ? (j === 12 ? "d" : k === 0 ? "c" : "b") : (j === 12 ? "q" : "w"));
      }
    }
    return canvas;
  };
})();
return mirrorhorizontal_8bit;
},
function(){
const distribute_8bit = (() => {
  // 均等に配置　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#1e2a54", s: "#4c66a4", d: "#1a4ea8", b: "#3498f6",
    c: "#84d8ff", w: "#e0f8ff"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  function drawBar(x0, y0, h, glow) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + 3; x++) {
        let ink = "b";
        if (y === y0) ink = glow ? "w" : "c";
        else if (y === y0 + h - 1 || x === x0 + 2) ink = "d";
        else if (glow && x === x0) ink = "w";
        else if (glow) ink = "c";
        dot(x, y, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let align = 0;
    let glow = false;
    if (t >= 6 && t < 20) {
      align = smooth((t - 6) / 14);
    } else if (t >= 20 && t < 34) {
      align = 1;
      glow = true;
    } else if (t >= 34 && t < 46) {
      align = 1 - smooth((t - 34) / 12);
    }

    // 左右の濃紺の縦の基準線
    for (let y = 3; y <= 18; y++) {
      dot(2, y, y === 3 ? "s" : "n");
      dot(19, y, y === 3 ? "s" : "n");
    }

    // 高さの異なる青い縦長長方形三つ（間隔が均等にそろう）
    const lx = Math.round(4 + align * 1);
    const mx = Math.round(8 + align * 2);
    const rx = Math.round(15 - align * 1);
    drawBar(lx, 6, 10, false);
    drawBar(mx, 4, 14, glow);
    drawBar(rx, 8, 6, false);
    return canvas;
  };
})();
return distribute_8bit;
},
function(){
const bringfront_8bit = (() => {
  // 最前面に移動　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    s: "#869ec4", q: "#c0d0e8", w: "#ffffff",
    d: "#184aa8", b: "#3498f6", c: "#92e0ff"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  function drawSquare(x0, y0, isBlue, sheen) {
    const size = 11;
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        // 角丸1px欠け
        if ((i === 0 || i === size - 1) && (j === 0 || j === size - 1)) continue;
        let ink;
        if (isBlue) {
          ink = "b";
          if (j === size - 1 || i === size - 1) ink = "d";
          else if (j === 0 || i === 0) ink = "c";
          if (sheen && Math.abs(i + j - 8) <= 1 && j < size - 1) ink = "c";
        } else {
          ink = "w";
          if (j === size - 1) ink = "s";
          else if (i === size - 1 || j === size - 2) ink = "q";
        }
        dot(x0 + i, y0 + j, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let bx = 7, by = 4;
    let front = false;
    let sheen = false;
    if (t >= 7 && t < 18) {
      const u = smooth((t - 7) / 11);
      bx = Math.round(7 + u * 2);
      by = Math.round(4 - u * 2);
    } else if (t >= 18 && t < 30) {
      const u = smooth((t - 18) / 12);
      bx = Math.round(9 - u * 2);
      by = Math.round(2 + u * 2);
      front = true;
      sheen = true;
    } else if (t >= 30 && t < 39) {
      bx = 7; by = 4; front = true;
    } else if (t >= 39) {
      const u = smooth((t - 39) / 9);
      bx = Math.round(7 + Math.sin(u * Math.PI) * 2);
      by = Math.round(4 - Math.sin(u * Math.PI) * 2);
      front = u < 0.45;
    }

    if (front) {
      drawSquare(3, 8, false, false);
      drawSquare(bx, by, true, sheen);
    } else {
      drawSquare(bx, by, true, false);
      drawSquare(3, 8, false, false);
    }
    return canvas;
  };
})();
return bringfront_8bit;
},
function(){
const handpan_8bit = (() => {
  // 手のひらツール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#2c3a62", s: "#849bc2", q: "#c0d2ec", w: "#ffffff", b: "#4e78c0"
  };

  // 開いた白い手袋型のカーソル（指と手のひらをくっきり連結）
  const openHand = [
    "...ww.ww.ww...",
    "...wq.wq.wq.w.",
    "...wq.wq.wq.wq",
    "...wq.wq.wq.wq",
    ".w.wq.wq.wq.wq",
    "ww.wwwwwwwwwwq",
    "qw.wwnwwnwwnwq",
    ".qwwwwwwwwwwwq",
    "..qwwwwwwwwwss",
    "...qqwwwwwwss.",
    "....ssqwwwss..",
    "....bbbbbbss..",
    "....qqwwwqqs..",
    ".....ssssss..."
  ];

  // 指を丸めてつかむ形
  const grabHand = [
    "..............",
    "..............",
    "..............",
    "...ww.ww.ww...",
    "..wqwwqwwqwwq.",
    ".wqqnqqnqqnqq.",
    ".wwwwwwwwwwwwq",
    "..wwwnwwnwwnwq",
    "..qwwwwwwwwwss",
    "...qqwwwwwwss.",
    "....ssqwwwss..",
    "....bbbbbbss..",
    "....qqwwwqqs..",
    ".....ssssss..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let grab = false;
    let ox = 2;
    if (t >= 9 && t < 17) {
      grab = t >= 12;
      ox = 2;
    } else if (t >= 17 && t < 30) {
      grab = true;
      ox = Math.round(2 + smooth((t - 17) / 13) * 4);
    } else if (t >= 30 && t < 38) {
      grab = t < 34;
      ox = 6;
    } else if (t >= 38) {
      ox = Math.round(6 - smooth((t - 38) / 10) * 4);
    }

    const rows = grab ? grabHand : openHand;
    const y0 = grab ? 4 : 3;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) dot(ox + i, y0 + j, row[i]);
    }
    return canvas;
  };
})();
return handpan_8bit;
},
function(){
const cornerradius_8bit = (() => {
  // 角の丸み　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#184ea8", b: "#3498f6", c: "#8cd8ff",
    t: "#68acee", s: "#88a0c4", w: "#ffffff"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function smooth(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    let amt = 0;
    if (t >= 7 && t < 21) amt = smooth((t - 7) / 14);
    else if (t >= 21 && t < 30) amt = 1;
    else if (t >= 30 && t < 44) amt = 1 - smooth((t - 30) / 14);

    const x0 = 2, y0 = 2, x1 = 19, y1 = 19, thick = 4;
    const rOut = 0.5 + amt * 11.5;
    const rIn = Math.max(0.5, rOut - thick);

    // 青い左上隅（角が丸くなって戻る）
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cxOut = x0 + rOut, cyOut = y0 + rOut;
        if (x < cxOut && y < cyOut && Math.hypot(x - cxOut, y - cyOut) > rOut) continue;
        const ix0 = x0 + thick, iy0 = y0 + thick;
        if (x >= ix0 && y >= iy0) {
          const cxIn = ix0 + rIn, cyIn = iy0 + rIn;
          if (x >= cxIn || y >= cyIn) continue;
          if (Math.hypot(x - cxIn, y - cyIn) < rIn) continue;
        }
        const ink = (x === x0 || y === y0) ? "c" : (x >= ix0 - 1 && y >= iy0 - 1) ? "d" : "b";
        dot(x, y, ink);
      }
    }

    // 内側の小さな白い丸のつまみ（くっきり丸いハンドル）
    const kx = Math.round(10 + amt * 5);
    const ky = Math.round(10 + amt * 5);
    const ax = Math.round(x0 + rOut * 0.35 + 2);
    const ay = Math.round(y0 + rOut * 0.35 + 2);
    if (amt > 0.2) {
      dot(Math.round((ax + kx) / 2), Math.round((ay + ky) / 2), "t");
    }
    const knob = [
      ".wws.",
      "wwbws",
      "wbbws",
      "wwsss",
      ".sss."
    ];
    for (let j = 0; j < knob.length; j++) {
      const row = knob[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") dot(kx - 2 + i, ky - 2 + j, ch);
      }
    }
    return canvas;
  };
})();
return cornerradius_8bit;
},
function(){
const passwordkeypad_8bit = (() => {
  // 暗証番号入力　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#0e1428", n: "#222c56", s: "#48609e", q: "#a4b8dc",
    w: "#eef4ff", c: "#5cc6fc", g: "#3ce48a", d: "#2a3e68"
  };

  function dot(x, y, ink) {
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const seq = [4, 0, 8, 5];
    const wins = [[0, 5, 0], [8, 13, 1], [16, 21, 2], [24, 29, 3]];
    let pressed = -1;
    let litCount = 0;
    for (const [a, b, idx] of wins) {
      if (t >= a && t <= b) pressed = seq[idx];
      if (t >= a + 1 && t < 39) litCount = Math.max(litCount, idx + 1);
    }
    if (t >= 39) litCount = 0;

    // 濃紺の角丸のテンキー本体
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        if ((y === 2 || y === 19) && (x === 4 || x === 17)) continue;
        dot(x, y, y === 2 || x === 4 ? "s" : y === 19 || x === 17 ? "k" : "n");
      }
    }

    // 上の横長の表示窓と丸い点
    for (let y = 4; y <= 6; y++) {
      for (let x = 6; x <= 15; x++) dot(x, y, "k");
    }
    const dotXs = [7, 9, 12, 14];
    for (let i = 0; i < 4; i++) {
      dot(dotXs[i], 5, i < litCount ? "g" : "d");
    }

    // 3×4の明るい小さな四角いボタン（数字なし）
    const cols = [6, 10, 14];
    const rows = [8, 11, 14, 17];
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        const idx = r * 3 + col;
        const hit = idx === pressed;
        const bx = cols[col];
        const by = rows[r];
        dot(bx, by, hit ? "k" : "w");
        dot(bx + 1, by, hit ? "k" : "q");
        dot(bx, by + 1, hit ? "c" : "q");
        dot(bx + 1, by + 1, hit ? "c" : "q");
      }
    }
    return canvas;
  };
})();
return passwordkeypad_8bit;
}
]);
