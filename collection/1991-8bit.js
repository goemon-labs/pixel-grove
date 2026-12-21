window.pixelBatch("1991-8bit",[
function(){
const cryingface_8bit = (() => {
  // 泣き顔　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#553359", A: "#accafa", W: "#ffffff",
    P: "#ff8a6e", j: "#492134", H: "#773520", J: "#9d4320",
    O: "#ef8423", G: "#ffca2f", Y: "#ffe972", F: "#fff4d0",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  // 黄色い丸顔
  const face = [
    ".....GGGGGGGOO....",
    "...GGYYYYYGGGGGO..",
    "..GYYYYYYGGGGGGGO.",
    ".GYYWWFGGGGGGGGGO.",
    ".GYYYFGGGGGGGGGGGO",
    "GYYYGGGGGGGGGGGGGO",
    "GYYGGGGGGGGGGGGGGO",
    "GGGGGGGGGGGGGGGGGO",
    "GGGGGGGGGGGGGGGGGO",
    "GOGGGGGGGGGGGGGGOJ",
    "GOOGPPGGGGGGGPPGOJ",
    "GOOPPPPGGGGGPPPPOJ",
    ".JOGPPGGGGGGGPPGOJ",
    ".JOOGGGGGGGGGGGGOJ",
    "..JOOGGGGGGGGGGOJ.",
    "...JOOOGGGGGGOOJ..",
    "....JJOOOOOOOJJ...",
    "......JJJJJJJ....."
  ];

  // 八の字の眉と涙を浮かべた大きな目
  const look = [
    "...jj.....jj...",
    ".jjj.......jjj.",
    "jj...........jj",
    "...............",
    ".HKKK.....KKKH.",
    ".KWWK.....KWWK.",
    ".KBBK.....KBBK.",
    ".bnnbb...bnnbb.",
    "..ddd.....ddd.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const sob = pulse(t, 1, 12, 21, 38);
    const dy = Math.round(sob * 0.9);
    const tremble = Math.round(sob * Math.sin(t * Math.PI / 2));

    paint(face, 2, 2);
    paint(look, 3, 5 + dy);

    // 下がった口角（震える）
    dot(9 + tremble, 15 + dy, "H");
    dot(10 + tremble, 15 + dy, "H");
    dot(11 + tremble, 15 + dy, "H");
    dot(12 + tremble, 15 + dy, "H");
    dot(8 + tremble, 16 + dy, "j");
    dot(13 + tremble, 16 + dy, "j");

    // 右目から頬を伝い落ちる水色の涙
    if (t > 1 && t < 34) {
      const fall = pulse(t, 1, 24, 30, 39);
      const tx = 14 + Math.round(Math.sin(fall * Math.PI) * 0.6);
      const ty = 13 + Math.round(fall * 5);
      if (ty <= 18) {
        dot(tx, ty - 1, "c");
        dot(tx, ty, "n");
        dot(tx + 1, ty, "d");
        dot(tx, ty + 1, "b");
        dot(tx + 1, ty + 1, "c");
      }
    }
    return canvas;
  };
})();
return cryingface_8bit;
},
function(){
const angryface_8bit = (() => {
  // 怒り顔　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", C: "#def3ff", W: "#ffffff",
    M: "#871742", E: "#bb1332", R: "#f93632", P: "#ff8a59",
    Y: "#fff18b", s: "#ffac5f"
  };

  // 赤みを帯びた丸い顔
  const face = [
    "....RRRRRRREE....",
    "..RRRRRRRRRREEE..",
    ".RRPWWPRRRRRREEE.",
    ".RRPPPRRRRRRREEE.",
    "RRRRRRRRRRRRRREEM",
    "RRRRRRRRRRRRRREEM",
    "RRRRRRRRRRRRRREEM",
    "RRRRRRRRRRRRRsEEM",
    "RPRRRRRRRRRRssEEM",
    "RPPPRRRRRRPPssEEM",
    "ERPPPPPPRPPPssMMM",
    "EMssssssssssssMMM",
    ".EMssssssssssMMM.",
    ".KMEssssssssMMM..",
    "..MMEssssssMMM...",
    "...MMMEssMMMM....",
    ".....MMMMMM......"
  ];

  function dot(x, y, c) {
    if (c === "." || c === "K") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 42;
    const flare = pulse(t, 2, 14, 18, 32);
    const swell = flare > 0.45 ? 1 : 0;

    // 頬がふくらむ顔本体
    face.forEach((row, j) => {
      const stretch = j >= 7 && j <= 13 ? swell : 0;
      for (let i = 0; i < row.length; i++) {
        dot(2 + i, 3 + j, row[i]);
      }
      if (stretch) {
        dot(1, 3 + j, "R");
        dot(19, 3 + j, "E");
      }
    });

    // 下からにらむ目
    for (const ex of [6, 12]) {
      dot(ex, 10, "W"); dot(ex + 1, 10, "K"); dot(ex + 2, 10, "K");
      dot(ex, 11, "W"); dot(ex + 1, 11, "K"); dot(ex + 2, 11, "K");
    }

    // 太い吊り眉（中央に寄る）＋眉間のしわ
    const move = Math.round(flare);
    dot(5 + move, 7 + move, "K"); dot(6 + move, 8 + move, "K");
    dot(7 + move, 8 + move, "D"); dot(8 + move, 9 + move, "K");
    dot(15 - move, 7 + move, "K"); dot(14 - move, 8 + move, "K");
    dot(13 - move, 8 + move, "D"); dot(12 - move, 9 + move, "K");
    dot(10, 9 + move, "M"); dot(11, 9 + move, "M");

    // 歯を食いしばる口
    for (let x = 7 - swell; x <= 13 + swell; x++) {
      dot(x, 14, "M");
      dot(x, 15, x % 2 ? "W" : "C");
      dot(x, 16, "M");
    }

    // 額の十字の怒り印（大きくなる）
    const ax = 16, ay = 4;
    if (flare > 0.5) {
      dot(ax - 1, ay - 2, "E"); dot(ax + 1, ay - 2, "E");
      dot(ax - 2, ay - 1, "E"); dot(ax + 2, ay - 1, "E");
      dot(ax - 1, ay - 1, "Y"); dot(ax + 1, ay - 1, "Y");
      dot(ax - 1, ay + 1, "Y"); dot(ax + 1, ay + 1, "Y");
      dot(ax - 2, ay + 1, "E"); dot(ax + 2, ay + 1, "E");
      dot(ax - 1, ay + 2, "E"); dot(ax + 1, ay + 2, "E");
    } else {
      dot(ax - 1, ay - 1, "Y"); dot(ax + 1, ay - 1, "Y");
      dot(ax - 1, ay + 1, "Y"); dot(ax + 1, ay + 1, "Y");
      dot(ax, ay - 1, "E"); dot(ax, ay + 1, "E");
      dot(ax - 1, ay, "E"); dot(ax + 1, ay, "E");
    }
    return canvas;
  };
})();
return angryface_8bit;
},
function(){
const surprisedface_8bit = (() => {
  // 驚き顔　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", A: "#caeaf1", C: "#def3ff",
    W: "#ffffff", M: "#871742", R: "#fa3447", P: "#ff966a",
    O: "#e67926", G: "#ffbf24", Y: "#ffed91", I: "#ffdd85",
    c: "#3a99f2", d: "#8bd3ff", n: "#9af4ff"
  };

  // 上が淡い青の縦長の顔
  const head = [
    "....cccccc....",
    "..cccnnncccc..",
    ".ccnWWcccCccc.",
    ".cdcnndccCCcd.",
    "cdddddccCCdddA",
    "cddddddddddddA",
    "dddddddddddddA",
    "IAddddddddddAG",
    "OIAAAdddddAAGO",
    "OYIAAAAAAAIIYO",
    "OYPPIIAAIIPPGO",
    "OPPPIIIIIIPPPO",
    ".OYIIIIIIIIYO.",
    ".OYYYYYYYYYGO.",
    "..OYYYYYYYGO..",
    "...OGYYYYGO...",
    "....OOOOOO...."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const wow = pulse(t, 3, 11, 16, 31);
    const wide = wow > 0.45 ? 1 : 0;

    paint(head, 4, 2);

    // 上がった眉
    const by = 5 - wide;
    dot(6, by, "D"); dot(7, by, "D"); dot(8, by, "D");
    dot(13, by, "D"); dot(14, by, "D"); dot(15, by, "D");

    // 大きな白い二つの目と小さな黒い瞳
    for (const ex of [6, 12]) {
      const ew = 3 + wide;
      const eh = 3 + wide;
      for (let j = 0; j < eh; j++) {
        for (let i = 0; i < ew; i++) {
          const corner = (i === 0 || i === ew - 1) && (j === 0 || j === eh - 1) && eh >= 4;
          if (!corner) dot(ex + i - (wide && ex === 6 ? 0 : 0), 7 + j, j === eh - 1 ? "A" : "W");
        }
      }
      dot(ex + 1, 8 + (wide ? 1 : 0), "K");
    }

    // 縦に開く丸い口（大きくなって縮む）
    const mh = 3 + wide * 2;
    const my = 13 - (wide ? 0 : 0);
    for (let j = 0; j < mh; j++) {
      const mw = (j === 0 || j === mh - 1) ? 2 : 3;
      const mx = mw === 2 ? 10 : 9;
      for (let i = 0; i < mw; i++) {
        const tongue = j >= mh - 2 && i === 1;
        dot(mx + i, Math.min(18, my + j), tongue ? "R" : j === 0 ? "M" : "K");
      }
    }
    return canvas;
  };
})();
return surprisedface_8bit;
},
function(){
const peacehand_8bit = (() => {
  // ピースサイン　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", H: "#773520", J: "#b5521b", O: "#e48214",
    T: "#ffac32", G: "#ffcd3c", Y: "#ffea74", I: "#ffe1a0"
  };

  // 手のひら（左側に親指、右側に折りたたんだ薬指・小指の影をしっかりまとめて顔に見せない）
  const palm = [
    ".JJTTGGTTJJ.",
    "JTTGGGOOGOJJ",
    "JTWYGHOOHOTJ",
    "JTYGGHOOHOTJ",
    "JTTGGJHHJOJJ",
    ".JTTTYYYYJJ.",
    "..JTTTTTJJ..",
    "...JOOJJJ...",
    "...HJJJJH..."
  ];

  // 根元のそろった人差し指・中指
  const finger = [
    "GYO",
    "GWO",
    "GYO",
    "GYO",
    "GGO",
    "GGO",
    "GTO",
    "OJJ"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function tiltPaint(rows, px, py, cx, cy, angle) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const w = rows[0].length, h = rows.length;
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const i = Math.round(cos * dx + sin * dy + cx - px);
        const j = Math.round(-sin * dx + cos * dy + cy - py);
        if (i >= 0 && i < w && j >= 0 && j < h && rows[j][i] !== ".") {
          dot(x, y, rows[j][i]);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const gather = pulse(t, 3, 13, 16, 23);
    const spring = pulse(t, 23, 26, 27, 35);
    const spread = 0.28 - 0.24 * gather + 0.08 * spring;
    const handTilt = -0.1 * gather + 0.04 * spring;

    // 根元をそろえてV字に開く人差し指と中指
    tiltPaint(finger, 7, 3, 9, 11, -spread + handTilt);
    tiltPaint(finger, 11, 3, 11, 11, spread + handTilt);
    // 手のひら（手首がわずかに傾く）
    tiltPaint(palm, 5, 11, 10, 15, handTilt);
    return canvas;
  };
})();
return peacehand_8bit;
},
function(){
const handshake_8bit = (() => {
  // 握手　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#32305b", A: "#accafa", W: "#ffffff", H: "#682937",
    J: "#9f4b2c", O: "#d97c3c", T: "#f4a668", I: "#ffcb8e",
    F: "#fff0bd", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff"
  };

  // 左の紺の袖口と右の青の袖口
  const sleeveL = [
    ".aD..",
    "abWA.",
    "bcWA.",
    "dbAA.",
    "baD.."
  ];
  const sleeveR = [
    "..ca.",
    ".AWda",
    ".AWca",
    ".AAca",
    "..baa"
  ];

  // 中央で重なり合う明るい肌色と褐色の手
  const clasp = [
    "..TTT.HHHHH..",
    ".TIWIHJJOTJJ.",
    "TIIWIJOTTOOOJ",
    "TIIIJOTJJJJJJ",
    "TIIIFHHIIIHJJ",
    ".TTTIIHIIHJT.",
    "..TTOTHOTOH..",
    "...HHOTTOH...",
    "....HHHJH...."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 32;
    const wave = Math.sin(t * Math.PI / 8) * Math.sin(t * Math.PI / 32);
    const y = -Math.round(1.6 * wave);
    const sy = Math.round(y * 0.5);

    // 両端の袖口（握った手の上下に追従）
    paint(sleeveL, 2, 7 + sy);
    paint(sleeveR, 15, 7 + sy);

    // 握ったまま小さく二度上下する二つの手
    paint(clasp, 4, 7 + y);
    return canvas;
  };
})();
return handshake_8bit;
},
function(){
const autoplay_8bit = (() => {
  // 自動再生　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4b5b91", C: "#def3ff", W: "#ffffff", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 40;
    const turn = pulse(t, 2, 29, 31, 39);
    const rot = t <= 29 ? turn * Math.PI * 2 : 0;
    const beat = 1 + 0.16 * pulse(t, 27, 31, 33, 38);
    const cx = 10.5, cy = 10.5;

    // 太く滑らかな途切れのある青い円弧（時計回りに一周）
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist >= 6.1 && dist <= 8.3) {
          let a = Math.atan2(dy, dx) - rot;
          a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          // 途切れ（矢じりの先側）
          if (a > 0.25 && a < 0.85) continue;
          const head = a >= 5.75 || a <= 0.25;
          const col = head ? "n" : dist > 7.7 ? "b" : dy < -2 ? "d" : "c";
          dot(x, y, col);
        }
      }
    }

    // くっきりした青い矢じり（時計回り方向）
    const ha = rot + 0.1;
    const hx = cx + Math.cos(ha) * 7.2;
    const hy = cy + Math.sin(ha) * 7.2;
    const tx = -Math.sin(ha), ty = Math.cos(ha);
    const nx = Math.cos(ha), ny = Math.sin(ha);
    for (let s = -1; s <= 3; s++) {
      const half = (3 - s) * 0.72;
      for (let w = -half; w <= half; w += 0.65) {
        const px = Math.max(1, Math.min(20, Math.round(hx + tx * s + nx * w)));
        const py = Math.max(1, Math.min(20, Math.round(hy + ty * s + ny * w)));
        dot(px, py, s >= 2 ? "n" : s >= 0 ? "c" : "a");
      }
    }

    // 中央の右向き白い再生三角（明るい背景でもくっきり読める青灰縁付き）
    const half = Math.round(3.6 * beat);
    for (let dy = -half; dy <= half; dy++) {
      const span = Math.max(0, Math.round((half - Math.abs(dy)) * 1.45) + 1);
      for (let dx = -2; dx < -2 + span; dx++) {
        const edge = dx === -2 || dx === -2 + span - 1 || Math.abs(dy) === half;
        dot(Math.round(cx) + dx, Math.round(cy) + dy, edge ? "B" : "W");
      }
    }
    return canvas;
  };
})();
return autoplay_8bit;
},
function(){
const swipe_8bit = (() => {
  // 横スワイプ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4b5b91", S: "#738ec5", A: "#accafa", C: "#def3ff",
    W: "#ffffff", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff"
  };

  // 人差し指を立てた白い手（青灰の陰入り）
  const hand = [
    "...AA.....",
    "..AWWA....",
    "..AWWA....",
    "..AWWA.AA.",
    "..AWWCAWWB",
    "..AWWCAWCB",
    ".AAWWCWWCB",
    "BWWCWWWWCB",
    "BAWWWWWWCB",
    ".BAWWWWAB.",
    "..BAAAAAB.",
    "..BBBBBB.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 48;
    const dir = pulse(t, 2, 16, 21, 39);
    const ext = Math.round(dir * 2);
    const hx = 4 + Math.round(dir * 4);

    // 青い左右の両矢印（右へすべると右の矢じりが伸びる）
    const rightX = 16 + ext;
    for (let x = 4; x <= rightX; x++) {
      dot(x, 4, "d");
      dot(x, 5, x < 10 ? "n" : "c");
      dot(x, 6, "b");
    }
    // 左の矢じり
    dot(4, 3, "a"); dot(4, 7, "a");
    dot(3, 4, "c"); dot(3, 5, "n"); dot(3, 6, "b");
    dot(2, 5, "a");

    // 右の矢じり
    dot(rightX, 3, "a"); dot(rightX, 7, "a");
    dot(rightX + 1, 4, "d"); dot(rightX + 1, 5, "n"); dot(rightX + 1, 6, "b");
    dot(rightX + 2, 5, "a");

    // 人差し指を立てた白い手
    paint(hand, hx, 8);
    return canvas;
  };
})();
return swipe_8bit;
},
function(){
const pinch_8bit = (() => {
  // ピンチ操作　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#4b5b91", S: "#738ec5", A: "#accafa", C: "#def3ff",
    W: "#ffffff", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff"
  };

  // 丸みのある白い手のひら（青灰の陰入り）
  const palm = [
    ".AABBBB.",
    "AWWWWCB.",
    "AWWWWWCB",
    "AWWWWWCB",
    "AWWWWCAB",
    ".BAACAB.",
    "..BBBB.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const pinch = pulse(t, 3, 14, 19, 34);
    const pull = Math.round(pinch * 2);

    // 手のひら
    paint(palm, 9, 10);

    // 上へ斜めに開く白い人差し指（太め）
    for (let i = 0; i < 6; i++) {
      const ix = 10 + Math.round(i * 0.45) - Math.round(pull * i / 8);
      const iy = 10 - i;
      dot(ix, iy, "A");
      dot(ix + 1, iy, "W");
      dot(ix + 2, iy, i === 5 ? "A" : "S");
    }

    // 左下へ斜めに開く白い親指（太め）
    for (let i = 0; i < 5; i++) {
      const tx = 9 - i + Math.round(pull * i / 6);
      const ty = 13 + Math.round(i * 0.55);
      dot(tx, ty - 1, "A");
      dot(tx, ty, "W");
      dot(tx, ty + 1, "B");
    }

    // 右上の青い外向き矢印（指先の外側で離れる・近づく）
    const rx = 18 - pull, ry = 3 + Math.round(pull * 0.6);
    dot(rx, ry, "a"); dot(rx - 1, ry, "c"); dot(rx - 2, ry, "d");
    dot(rx, ry + 1, "c"); dot(rx, ry + 2, "b");
    dot(rx - 1, ry + 1, "n");

    // 左下の青い外向き矢印
    const lx = 3 + pull, ly = 18 - Math.round(pull * 0.6);
    dot(lx, ly, "a"); dot(lx + 1, ly, "c"); dot(lx + 2, ly, "d");
    dot(lx, ly - 1, "c"); dot(lx, ly - 2, "b");
    dot(lx + 1, ly - 1, "n");
    return canvas;
  };
})();
return pinch_8bit;
},
function(){
const guidesnap_8bit = (() => {
  // ガイドに吸着　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#def3ff", W: "#ffffff", M: "#871742", R: "#fa3447",
    J: "#af5126", O: "#e67926", T: "#f6a454", G: "#ffbf24",
    Y: "#fff18b", a: "#12286e", b: "#1252ba", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 42;
    const snap = pulse(t, 1, 14, 24, 39);
    const sx = 2 + Math.round(5 * snap);
    const aligned = sx === 7;

    // 下のオレンジの横長長方形（左辺 x=7）
    for (let y = 12; y <= 18; y++) {
      for (let x = 7; x <= 19; x++) {
        const col = y === 12 ? "Y" : y === 18 ? "J" : x === 19 ? "O" : (x < 10 && y <= 14) ? "W" : y >= 16 ? "T" : "G";
        dot(x, y, col);
      }
    }

    // 上の水色の四角（右へ動いて左辺 x=7 で吸着）
    for (let y = 3; y <= 9; y++) {
      for (let x = sx; x <= sx + 6; x++) {
        const col = y === 3 ? "n" : y === 9 ? "a" : x === sx + 6 ? "b" : (x < sx + 3 && y <= 5) ? "W" : y >= 7 ? "c" : "d";
        dot(x, y, col);
      }
    }

    // 左辺がそろう瞬間に現れる赤の縦の破線
    if (aligned) {
      for (let y = 2; y <= 19; y++) {
        if (y % 3 !== 1) dot(7, y, y % 2 ? "R" : "M");
      }
      // 吸着した瞬間の小さな光
      if (t >= 14 && t < 21) {
        dot(7, 10, "W"); dot(7, 11, "Y");
        dot(6, 10, "Y"); dot(8, 10, "Y");
      }
    }
    return canvas;
  };
})();
return guidesnap_8bit;
},
function(){
const sidebar_8bit = (() => {
  // サイドバー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#32305b", S: "#738ec5", C: "#def3ff", W: "#ffffff",
    a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = frame % 44;
    const fold = pulse(t, 1, 15, 22, 39);
    const sideW = Math.max(1, Math.round(6 * (1 - 0.78 * fold)));

    // 丸い角の濃い紺の窓枠
    for (let y = 3; y <= 18; y++) {
      for (let x = 2; x <= 19; x++) {
        const corner = (x === 2 || x === 19) && (y === 3 || y === 18);
        if (corner) continue;
        if (y === 3 || y === 4) {
          dot(x, y, y === 3 ? "d" : "c");
        } else if (x === 2 || x === 19 || y === 18) {
          dot(x, y, "D");
        } else {
          // 右側の広い白い領域（明るい背景でもわかるよう端に薄青影）
          dot(x, y, y === 17 || x === 18 ? "C" : "W");
        }
      }
    }
    // ヘッダーのウィンドウ点
    dot(4, 3, "W"); dot(6, 3, "C");

    // 左側の青い縦長サイドバー（横に細くたたまれ、再び開く）
    for (let y = 5; y <= 17; y++) {
      for (let i = 0; i < sideW; i++) {
        const c = i === sideW - 1 ? "b" : y === 5 ? "n" : i === 0 ? "d" : "c";
        dot(3 + i, y, c);
      }
    }
    // 折りたたまれる前は三本の短い線が見える
    if (sideW >= 4) {
      for (const ly of [8, 11, 14]) {
        for (let i = 1; i < sideW - 1; i++) {
          dot(3 + i, ly, i === 1 ? "W" : "C");
        }
      }
    }
    return canvas;
  };
})();
return sidebar_8bit;
}
]);
