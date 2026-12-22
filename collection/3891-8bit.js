window.pixelBatch("3891-8bit",[
function(){
const sulfur_crystal_8bit = (() => {
  // 硫黄の結晶　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#a47a12", b: "#dcb41c", c: "#f8e036", d: "#fff67e", s: "#ffffd4", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function spire(bx, by, tx, ty, w, lit, boost) {
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = bx + (tx - bx) * f;
      const cy = by + (ty - by) * f;
      const hw = w * (f > 0.72 ? (1 - f) / 0.28 : 1);
      for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
        if (Math.abs(d) > hw) continue;
        let col = d < 0 ? (boost ? "d" : "c") : d > 0.4 ? "a" : "b";
        if (f > 0.72 && lit) col = "s";
        px(cx + d, cy, col);
      }
    }
    px(tx, ty, lit ? "W" : "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const gIdx = Math.floor((t / N) * 5);
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.3;

    // 突き出た鋭いレモンイエローの角柱状結晶群
    spire(7, 14, 4, 6, 1.8, gIdx === 0, boost);
    spire(14, 14, 17, 7, 1.8, gIdx === 4, boost);
    spire(10, 14, 10, 3, 2.5, gIdx === 2, boost);
    spire(8, 15, 6, 10, 1.7, gIdx === 1, boost);
    spire(13, 15, 15, 10, 1.8, gIdx === 3, boost);

    // 結晶を支える鉱物の土台塊
    for (let y = 13; y <= 18; y++) {
      for (let x = 4; x <= 17; x++) {
        const d = Math.hypot((x - 10.5) / 6.8, (y - 15.6) / 3.0);
        if (d > 1) continue;
        px(x, y, y < 15 && x < 12 ? (boost ? "d" : "c") : y > 16 || x > 14 ? "a" : "b");
      }
    }
    return canvas;
  };
})();
return sulfur_crystal_8bit;
},
function(){
const mandrake_root_8bit = (() => {
  // マンドレイクの根　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#623e26", b: "#92623a", c: "#c08a58", d: "#dcae7a",
    D: "#1c582a", G: "#3a983e", L: "#76ce56", B: "#baf28c"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wrA = Math.round(Math.sin(ph) * 0.9);
    const wrL = Math.round(Math.sin(ph + 1.4) * 0.9);
    const sh = Math.round(Math.sin(ph * 4) * 0.65);

    // 頭の鮮やかな緑の葉（ぷるんと震える）
    const leaves = [
      "...LL...BB...",
      "..LGGLL.LGG..",
      ".BLGGLGLGGGD.",
      "..DGGGGGGDD.."
    ];
    for (let j = 0; j < leaves.length; j++) {
      for (let i = 0; i < leaves[j].length; i++) {
        px(4 + i + sh, 2 + j, leaves[j][i]);
      }
    }
    px(10 + sh, 6, "G"); px(11 + sh, 6, "D");

    // 丸い茶色い根の胴（顔なし・土なし）
    const body = [
      "..dcccbb..",
      ".dccbbbba.",
      ".dccbbbba.",
      "ddccbbbbaa",
      "dccbbbbbaa",
      ".ccbbbbaa.",
      "..cbbbaa..",
      "..bbaaaa.."
    ];
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) {
        px(6 + i, 7 + j, body[j][i]);
      }
    }

    // 小さな腕（もぞもぞ揺れる）
    px(5, 10, "c"); px(4, 11 + wrA, "b"); px(3, 11 + wrA, "d");
    px(16, 10, "b"); px(17, 11 - wrA, "a"); px(18, 11 - wrA, "b");

    // 二股の脚（もぞもぞ揺れる）
    px(8, 15, "c"); px(7, 16, "c"); px(7 + wrL, 17, "b"); px(6 + wrL, 18, "b"); px(6 + wrL, 19, "a");
    px(13, 15, "b"); px(14, 16, "b"); px(14 - wrL, 17, "a"); px(15 - wrL, 18, "a"); px(15 - wrL, 19, "a");
    return canvas;
  };
})();
return mandrake_root_8bit;
},
function(){
const stardust_vial_8bit = (() => {
  // 星屑の小瓶　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#885834", K: "#bc844e", h: "#e2b278",
    g: "#7a94bc", l: "#bcd6f0", W: "#ffffff",
    n: "#101844", b: "#20347e", m: "#4c60c0",
    o: "#e8ba3e", y: "#ffe87e", s: "#cee0ff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 10.5, cy = 13;

    // コルク栓
    for (let y = 2; y <= 5; y++) {
      for (let x = 9; x <= 12; x++) {
        px(x, y, x === 9 ? "h" : x === 12 || y === 5 ? "k" : "K");
      }
    }
    // 瓶の首と口縁
    for (let x = 8; x <= 13; x++) px(x, 6, x < 11 ? "W" : "l");
    px(9, 7, "l"); px(10, 7, "g"); px(11, 7, "g"); px(12, 7, "g");

    // 丸い透明なガラス小瓶と深い藍色の霧
    for (let y = 7; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        const d = Math.hypot((x - cx) / 6.2, (y - cy) / 6.0);
        if (d > 1) continue;
        let col;
        if (d > 0.80) col = x < 11 ? "l" : "g";
        else if (y < 9) col = "l";
        else {
          const sw = Math.sin((x - cx) * 0.6 + (y - cy) * 0.5 + ph);
          col = sw > 0.45 ? "m" : sw > -0.25 ? "b" : "n";
        }
        px(x, y, col);
      }
    }

    // ガラスのつやハイライト
    px(6, 11, "W"); px(6, 12, "W"); px(7, 10, "W"); px(7, 13, "l");

    // くるくる舞い上がる金銀の星屑
    for (let i = 0; i < 6; i++) {
      const a = ph + i * (Math.PI / 3);
      const r = 1.6 + (i % 3) * 1.1;
      const sx = cx + Math.cos(a) * r;
      const sy = 13.5 + Math.sin(a * 1.5) * 2.5;
      const bright = (i + Math.floor((t / N) * 6)) % 3 === 0;
      px(sx, sy, bright ? "y" : i % 2 === 0 ? "o" : "s");
    }
    return canvas;
  };
})();
return stardust_vial_8bit;
},
function(){
const dragon_resin_8bit = (() => {
  // 竜血の樹脂　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#580c1a", b: "#921422", c: "#ce2a2e", d: "#f85e4a",
    p: "#ffded8", W: "#ffffff",
    o: "#e8a226", y: "#ffe060", Y: "#fffccc"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheen = (t / N) * 34 - 4;
    const cx = 10.5, cy = 10.5;

    // 丸みを帯びた深い真紅の半透明樹脂の塊（占有率77%）
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx);
        const rx = 8.2 + 0.5 * Math.sin(ang * 3 + 0.6);
        const ry = 8.4 + 0.5 * Math.cos(ang * 2 - 0.5);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1) continue;
        let col = "b";
        if (d > 0.80 && (dx > 0 || dy > 1)) col = "a";
        else if (d < 0.60) col = "c";
        if (dx < -1.5 && dy < -1.0 && d < 0.78) col = "d";
        // 赤い艶の表面を滑る白い反射光
        if (Math.abs((x + y) - sheen) < 1.0 && d < 0.88) col = "W";
        else if (Math.abs((x + y) - sheen) < 1.8 && d < 0.85) col = "p";
        px(x, y, col);
      }
    }

    // 内部に封じられた三つの小さな黄金の気泡（淡く明滅）
    const bubbles = [[8, 9, 0], [13, 12, 2], [9, 14, 4]];
    for (const [bx, by, off] of bubbles) {
      const glow = Math.sin(ph + off) > 0.2;
      px(bx, by, glow ? "Y" : "y");
      px(bx + 1, by, glow ? "y" : "o");
      px(bx, by + 1, "o");
    }
    return canvas;
  };
})();
return dragon_resin_8bit;
},
function(){
const ebony_timber_8bit = (() => {
  // 黒檀の角材　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#201a1e", b: "#342826", g: "#52382a", r: "#281c1a", R: "#765238",
    s: "#68606c", W: "#a29eae"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) > 0.55 ? 1 : 0;
    const sheen = (t / N) * 34 - 3;

    // 重厚な斜め等角の漆黒の角材（隙間なく切り口と接続）
    for (let s = 0; s <= 11; s++) {
      const bx = 5 + s;
      const by = 12 - Math.round(s * 0.68) + (s > 5 ? bob : 0);
      for (let d = -2; d <= 1; d++) {
        let col = (s + d) % 3 === 0 ? "g" : "b";
        const x = bx, y = by + d;
        if (Math.abs((x + y) - sheen) < 1.1) col = "W";
        else if (Math.abs((x + y) - sheen) < 2.0) col = "s";
        px(x, y, col);
      }
      for (let d = 2; d <= 5; d++) {
        let col = (s + d) % 4 === 0 ? "g" : "a";
        if (d === 2 && Math.abs((bx + by + d) - sheen) < 1.5) col = "s";
        px(bx + 1, by + d - 1, col);
      }
      px(bx + 2, by + 1, "a");
      px(bx + 2, by + 2, "a");
      px(bx + 2, by + 3, (s % 3 === 0) ? "g" : "a");
    }

    // 左下の切り口（焦げ茶と年輪）
    const end = [
      "bbbb.",
      "bRRgb",
      "bRrRb",
      "bgRRa",
      "aaaaa"
    ];
    for (let j = 0; j < end.length; j++) {
      for (let i = 0; i < end[j].length; i++) {
        px(2 + i, 12 + j, end[j][i]);
      }
    }
    return canvas;
  };
})();
return ebony_timber_8bit;
},
function(){
const bamboo_bundle_8bit = (() => {
  // 青竹の束　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#164e26", g: "#2c8838", l: "#5ebe4a", b: "#b0e476", W: "#faffe2",
    r: "#624224", R: "#9a6c3a", h: "#ce9e5c", c: "#c6b076"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function culm(cx, litY) {
    // 切り口の上端
    px(cx - 1, 3, "c"); px(cx, 3, "c"); px(cx + 1, 3, "R");
    for (let y = 4; y <= 18; y++) {
      const node = y === 7 || y === 15;
      for (let dx = -1; dx <= 1; dx++) {
        let col = dx === -1 ? "l" : dx === 0 ? "g" : "d";
        if (node) col = dx <= 0 ? "b" : "g";
        if (dx === -1 && litY >= 0 && Math.abs(y - litY) < 1.8) col = "W";
        px(cx + dx, y, col);
      }
    }
    px(cx - 2, 4, "g"); px(cx - 2, 5, "l");
    px(cx + 2, 4, "d");
    for (let y = 4; y <= 18; y++) {
      if (y === 7 || y === 15) px(cx - 2, y, "b");
      else px(cx - 2, y, "l");
      px(cx + 2, y, "d");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tighten = Math.sin(ph) > 0.25 ? 1 : 0;
    const stage = (t / N) * 3;
    const act = Math.floor(stage);
    const ly = 4 + (stage - act) * 14;

    // 節のある三本の鮮やかな青竹
    culm(5, act === 0 ? ly : -10);
    culm(16, act === 2 ? ly : -10);
    culm(11, act === 1 ? ly : -10);

    // 中央で縛る太い茶色の荒縄（結び目がわずかに締まる）
    for (let y = 10; y <= 12; y++) {
      for (let x = 3; x <= 18; x++) {
        if (tighten && (x === 3 || x === 18) && y === 11) continue;
        px(x, y, y === 10 ? ((x + y) % 2 ? "h" : "R") : y === 11 ? "R" : "r");
      }
    }
    // 縄の結び目
    px(10, 10, "h"); px(11, 10, "h");
    px(10, 11, tighten ? "r" : "R"); px(11, 11, "r");
    px(9, 13, "R"); px(12, 13, "r");
    return canvas;
  };
})();
return bamboo_bundle_8bit;
},
function(){
const gold_brocade_8bit = (() => {
  // 金襴の織物　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#58101c", b: "#921826", c: "#c22a36",
    g: "#ba8016", G: "#eebc34", y: "#ffe876", W: "#ffffdc",
    w: "#c09e6c", d: "#886640"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flutter = Math.sin(ph) * 0.85;
    const flashX = 3 + (t / N) * 16;

    // 手前・右下へほどけた金襴の布端（ふわりと揺れる）
    for (let v = 0; v <= 6; v++) {
      const f = v / 6;
      const wy = Math.round(flutter * f);
      const y = 12 + v + wy;
      const xL = 7 + Math.round(v * 0.55);
      const xR = 16 + Math.round(v * 0.35);
      for (let x = xL; x <= xR; x++) {
        const dia = (x + v) % 3 === 0 || (x - v + 20) % 4 === 0;
        let col = v > 4 ? "a" : "b";
        if (dia) col = Math.abs(x - flashX) < 1.5 ? "W" : "G";
        px(x, y, col);
      }
    }

    // どっしり斜めに置かれた深い真紅の反物巻き（円筒）
    for (let s = 0; s <= 11; s++) {
      const cx = 5 + s;
      const cy = 11 - Math.round(s * 0.55);
      for (let dy = -3; dy <= 3; dy++) {
        const x = cx;
        const y = cy + dy;
        const dia = ((x + y) % 3 === 0);
        let col = dy < -1 ? "c" : dy > 1 ? "a" : "b";
        if (dia) col = Math.abs(x - flashX) < 1.4 ? "W" : dy < -1 ? "y" : dy > 1 ? "g" : "G";
        px(x, y, col);
      }
    }

    // 左下の丸い巻き断面（木製の芯）
    const end = [
      ".cb.",
      "cwdb",
      "bdwa",
      ".aa."
    ];
    for (let j = 0; j < end.length; j++) {
      for (let i = 0; i < end[j].length; i++) px(3 + i, 9 + j, end[j][i]);
    }
    return canvas;
  };
})();
return gold_brocade_8bit;
},
function(){
const denim_bolt_8bit = (() => {
  // デニム生地　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#162652", b: "#24407e", c: "#3e62a8", s: "#7696d0",
    g: "#c2c8da", w: "#eaeef6", W: "#ffffff", o: "#9a723a"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.9;
    const sheen = (t / N) * 32 - 3;

    // 垂れた厚手綾織りデニムの布端（白い裏地とステッチ）
    for (let v = 0; v <= 9; v++) {
      const f = v / 9;
      const sx = Math.round(sway * f * f);
      const y = 9 + v;
      const xL = 6 + Math.round(v * 0.25) + sx;
      const xR = 14 + Math.round(v * 0.3) + sx;
      for (let x = xL; x <= xR; x++) {
        let col = (x + y) % 2 === 0 ? "b" : "c";
        if (x === xR) col = "w";
        else if (x === xR - 1) col = "g";
        else if (x === xL && v % 2 === 0) col = "o";
        else if (y > 16) col = "a";
        if (col !== "w" && col !== "g" && col !== "o" && Math.abs((x + y) - sheen) < 1.2) col = "s";
        px(x, y, col);
      }
    }

    // 上部の円筒状のインディゴ巻き布
    for (let x = 5; x <= 17; x++) {
      for (let y = 3; y <= 9; y++) {
        if ((x === 5 || x === 17) && (y === 3 || y === 9)) continue;
        let col = y < 5 ? "c" : y > 7 ? "a" : "b";
        if ((x + y) % 2 === 0 && col === "b") col = "c";
        if (Math.abs((x + y) - sheen) < 1.1) col = "s";
        px(x, y, col);
      }
    }

    // 左側の渦巻き断面（白い裏地が見える）
    const roll = [
      ".ww.",
      "wbbw",
      "wbaW",
      ".gg."
    ];
    for (let j = 0; j < roll.length; j++) {
      for (let i = 0; i < roll[j].length; i++) px(3 + i, 4 + j, roll[j][i]);
    }
    return canvas;
  };
})();
return denim_bolt_8bit;
},
function(){
const linen_skein_8bit = (() => {
  // 麻糸の綛　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#887052", b: "#b69e78", c: "#dcc8a4", d: "#f4e8cc", W: "#fffcee",
    t: "#684e34", T: "#9a7852"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph) * 0.7);
    const sheenY = 2 + (t / N) * 17;

    // 八の字にねじれた生成りの麻糸の綛（占有率77%）
    const shape = [
      "..ddccbb..",
      ".dddccbba.",
      ".dcbaacba.",
      ".dcbaacba.",
      ".dcbaabba.",
      "..ccbbba..",
      "..TTtttt..",
      "..TTtttt..",
      "..ddcbba..",
      ".dccbbbba.",
      ".dcbaabba.",
      ".dcbaacba.",
      ".dcbaacba.",
      ".dcbccbba.",
      "..ccbbba..",
      "...aaaa..."
    ];
    for (let j = 0; j < shape.length; j++) {
      const y = 3 + j + (j < 6 ? bounce : 0);
      const lit = Math.abs(y - sheenY) < 1.3;
      for (let i = 0; i < shape[j].length; i++) {
        let ch = shape[j][i];
        if (ch === ".") continue;
        if (lit && (ch === "c" || ch === "d")) ch = "W";
        px(6 + i, y, ch);
      }
    }
    return canvas;
  };
})();
return linen_skein_8bit;
},
function(){
const patchwork_felt_8bit = (() => {
  // フェルト布の重ね　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    t: "#165e60", T: "#24908c", a: "#4cbcb2",
    m: "#a47216", M: "#dea426", y: "#f8d05c",
    k: "#68101c", r: "#901826", R: "#ce2e38", p: "#f2605e"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function sheet(cx, cy, hw, hh, ang, dark, mid, hi) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > hw || Math.abs(v) > hh) continue;
        let col = (x + y) % 5 === 0 ? hi : mid;
        if (v > hh - 1.2 || u > hw - 1.2) col = dark;
        px(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(ph);

    // 三枚の柔らかい厚手フェルト生地（下：青緑 → 中：からし黄 → 上：赤）
    sheet(13, 13, 5.2, 4.4, 0.22, "t", "T", "a");
    sheet(10.5, 11, 5.2, 4.4, -0.06, "m", "M", "y");
    sheet(8.5, 8.5, 5.2, 4.4, -0.26, "r", "R", "p");

    // 一番上の赤いフェルトの右下の角がふわりと段階的にめくれて戻る
    if (curl > 0.15) {
      px(13, 11, "k");
      px(13, 10, "p");
    }
    if (curl > 0.42) {
      px(12, 11, "k");
      px(12, 10, "p");
      px(13, 9, "p");
    }
    if (curl > 0.72) {
      px(14, 10, "r");
      px(14, 9, "p");
      px(13, 8, "p");
    }
    return canvas;
  };
})();
return patchwork_felt_8bit;
}
]);
