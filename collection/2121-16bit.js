window.pixelBatch("2121-16bit",[
function(){
const schoolbag_16bit = (() => {
  // ランドセル　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e", j: "#492134", H: "#773520",
    J: "#af5126", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    I: "#ffe1a0", F: "#fff4d0"
  };

  const bag = { x: -21, y: -26, rows: [
    "..................KKKKKKKK......................",
    "................KKKKKKKKKKKK....................",
    "...............KKKKRRRRRMKKKK...................",
    "..............KKKRRRRRRRRRMKKK..................",
    "......KKKKKKKKKKRRRRMMMRRRRMKKKKKK..............",
    ".....KKKKKKKKKKKRRMMMKKKMRRMMKKKKKK.............",
    "....KKKMMMMMMMMMMMMMMMMMMMMMMMMMMKKK............",
    "...KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK...........",
    "..KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEMMKKKK.........",
    ".KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKKKK.......",
    ".KKMMMEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMKKKK......",
    ".KKMMEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMRRRKKK.....",
    ".KKMMEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMRRRRKKK....",
    ".KKMMEEEEEEEEEEEEEEEEEEEEEMMRRRRRRMMMMMRRRKK....",
    ".KKMMEEEEEEEEEEEEEEEEEEEEEMMPRRRRRMMMMMMRRKKK...",
    ".KKMMEEEEEEEEEEEEEEEEEEEEEMMPRRRRRMMMKMMMRRKKK..",
    ".KKMMMMMMMMMMMMMMMMMMMMMEEMMPREEERMMMKKMMRRRKK..",
    ".KKMMMMMMMMMMMMMMMMMMMMMMEMMPREEERMMMKKMMMRRKK..",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKMMRRKKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKMMMRRKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKMMMPPKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPRJJJRMMMKKKMMMPPKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMYFFGMMMMKKKKMMPPKKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMHGGGHMMMKKKKMMPPRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMGGGMMMMKKKKMMPPRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREHERMMMKKKKMMPPRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMHHGGGHHMMKKKKMMPPRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMHHGGGHHMMKKKKMMPPRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKKMMMRRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKKMMMRRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKKMMRRKKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKMMMRRKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKMMMRRKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKMMMRRKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMPREEERMMMKKKMMRRKKK.",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMRREEERMMMKKMMMRRKK..",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMRREEERMMMKKMMRRRKK..",
    "KKMMMMRRRRRRRRRRRRRRRRRMMMMMRREEERMMMKMMMRRKKK..",
    "KKMMMRRRRRRRjHHjRRRRRRRRMMMMRREEERMMMMMMRRKKK...",
    "KKMMRRRRRRRjIIYYjRRRRRRRRMMMRREEERMMMMMRRRKK....",
    "KKMMRPPPRRRjOOOHjRRRRRRRRMMMRRRRRRMMMRRRRKKK....",
    "KKMMRPPPRRRjOOOHjRRRRRRRRMMMRRRRRRMMMRRRKKK.....",
    "KKMMRPPPRRRjOOOHjRRRRRRRRMMMMMMMMMMMMMKKKK......",
    "KKMMRRRRRRRjHOHHjRRRRRRRRMMMMMMMMMMMMKKKK.......",
    "KKMMMRRRRRRjjHHjjRRRRRRRMMMEEEEEEEEMMKK.........",
    "KKKMMMRRRRRRjjjjRRRRRRRMMMEEEEEEEEMMKKK.........",
    ".KKKMMMMMMMMMMMMMMMMMMMMMEEEEEEEEMMKKK..........",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK...........",
    "...KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMKKK............",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const cover = { x: -21, y: -20, rows: [
    ".....KKKKKKKKKKKKKKKKKKKK......",
    "....KERRRRRRRRRRRRRRRRREEK.....",
    "...KEPPPPPPPPPPPPPPPPPPREEK....",
    "..KEPPWWWWWWPPPPPPPPPPPPREEK...",
    ".KEPPPWWWWWWPPPPPPPPPPPPPREEK..",
    "KERRPPRRRRRRRRRRRRRRRRRRRRREEK.",
    "KERRRPRRRRRRRRRRRRRRRRRRRRREEMK",
    "KERPPRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KERPPRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KERPPRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERPPRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERPPRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERPPRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERPPRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERPPRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KERRRRRRRRRRRRRRRRRRRRREEEREEMK",
    "KEERRRRRRRRRRRRRRRRRRRRRRREEEMK",
    "KEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEMMK",
    ".KMEEPPPPPPPPPPPPPPPPPREEEEMMK.",
    "..KMEEEEEEEEEEEEEEEEEEEEEEMMK..",
    "...KMEEEEEEEEEEEEEEEEEEEEMMK...",
    "....KMMMMMMMMMMMMMMMMMMMMMK....",
    ".....KMMMMMMMMMMMMMMMMMMMK.....",
    "......KKKKKKKKKKKKKKKKKKK......"
  ] };

  const clasp = { x: -12, y: 8, rows: [
    "...KKKKK...",
    "..KMEEEMK..",
    ".KMRRRRRMK.",
    ".KMPPPPEMK.",
    ".KMPPPPEMK.",
    ".KMJJJJJMK.",
    ".KJWWWYYJK.",
    "KjGGHHHGJjK",
    "KjJGHHHJJjK",
    ".KjJJJJJjK.",
    "..KjjjjjK..",
    "...KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const open = pulse(t, 4, 14, 16, 30);
    paint(bag);
    stretch(cover, 5, -18, 1 + open * .08, 1 - open * .16);
    tilt(clasp, -7, 9, .26 * Math.sin((t - 7) * Math.PI / 9) * pulse(t, 6, 12, 28, 40), -Math.round(open), -Math.round(5 * open));
    return canvas;
  };
})();
return schoolbag_16bit;
},
function(){
const boarderaser_16bit = (() => {
  // 黒板消し　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", H: "#883b20", J: "#ad531d",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76",
    I: "#ffe1ab", a: "#1b2b61", b: "#1a54b2"
  };

  const felt = { x: -24, y: -15, rows: [
    "............................KKKK..................",
    "..........................KKKKKKKK................",
    "........................KKKKKBBKKKKK..............",
    ".....................KKKKKKBBSSBBKKKKK............",
    "...................KKKKKKBBSSSSSSBBKKKKK..........",
    ".................KKKKKBBBSSSSSSSSSSBBKKKKK........",
    "..............KKKKKKBBBSSSSSSSSSSSSSSBBKKKKK......",
    "............KKKKKKBBBSSSSSSSSSSSSSSSSSBBBKKKKK....",
    "..........KKKKKBBBBSSSSSSSSSSSSSSSSSSSSSBBBKKKKK..",
    ".......KKKKKKBBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKKK.",
    ".....KKKKKKBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKK",
    "...KKKKKBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    ".KKKKKBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKKKBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBSBKK",
    "KKBAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBSBKK",
    "KKBAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBSSSBKK",
    "KKBSCCAAAAASSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBSSSSSBKK",
    "KKBSCCCCAAAAAASSSSSSSSSSSSSSSSSSSSBBBBAASSSSSBBBKK",
    "KKBSACCCCCAAAAAASSSSSSSSSSSSSSSSBBBBAASSSSSBBBBBKK",
    "KKBSAAACCCCCAAAAAASSSSSSSSSSSSBBBBAASSSSSBBBBBKKKK",
    "KKBBSAAAACCCCCAAAAAASSSSSSSBBBBBAASSSSSBBBBBKKKKK.",
    "KKBBBBSAAAACCCCCAAAASSSSSBBBBBAASSSSBBBBBBKKKKK...",
    "KKKBBBBBSAAAACCCCCAASSSBBBBBAASSSSBBBBBKKKKKK.....",
    ".KKKKBBBBBSAAAACCCAASBBBBBSSSSSSBBBBBKKKKKK.......",
    "..KKKKKBBBBSSAAAAAAASBBBSSSSSSBBBBBKKKKK..........",
    "....KKKKKBBBBSSAAAAASSSSBSSBBBBBKKKKKK............",
    "......KKKKKBBBBSSAAASSBBSBBBBBKKKKKK..............",
    "........KKKKKBBBBSSABBSBBBBBKKKKK.................",
    "..........KKKKKBBBBSSBBBBKKKKKK...................",
    "............KKKKKBBBBBBKKKKKK.....................",
    "..............KKKKKBBKKKKK........................",
    "................KKKKKKKK..........................",
    "..................KKKK............................"
  ] };

  const board = { x: -24, y: -18, rows: [
    "............................KK....................",
    "..........................KKOOKK..................",
    "........................KKOOTTOOKK................",
    "......................KKOOTYYGTTOOKK..............",
    "....................KKOOTYYGGGGGTTOOKK............",
    "..................KKOOTYYGGGGGGGGTTTOOKK..........",
    "................KKOTTYYGGGGGGGGGGGGTTOOOKK........",
    ".............KKKOTTYYGGGGGGGGGGGGGGGTTTOOOKK......",
    "...........KKOOTTYYGGGGGGGGGGGGGGGTTTTTTTOOOKK....",
    ".........KKOOTYYYGGGGGGGGGGGGGGGTTTTTTTTTTTOOOKK..",
    ".......KKOTTYYGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTOOOK.",
    ".....KKOTGYYGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTOOOK",
    "...KKOTGYYGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTOOOHHK",
    ".KKOTGYYGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTOOOHJJHK",
    "KOTGYYGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOOHJJJJHK",
    "KHOIGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOOHJJJTTTHK",
    "KHHHIIGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOHJJJJTTTTTHK",
    "KHJJHHIIGGGGGGGTTTTTTTTTTTTTTTTTTTOOHJJJJTTTTTJJHK",
    "KHJJJJHHIIGGGTTTTTTTTTTTTTTTTTTOOOHJJJJTTTTTJJHHHK",
    "KHJJJJJJHHIITTTTTTTTTTTTTTTTTOOOJJJJTTTTTTJJHHHKK.",
    "KHJJJJJJJJHOIITTTTTTTTTTTTTOOOJJJJTTTTTTJJHHHKK...",
    "KHHJJJJJJJJJHOIITTTTTTTTTOOHJJJJTTTTTJJHHHHKK.....",
    ".KHHHJJJJJJJJJHOIITTTTTOOJJJJTTTTTTJJHHHHKK.......",
    "..KKHHHJJJJJJJJJHOOTTOOJJJJTTTTTTJJHHHKKK.........",
    "....KKHHHJJJJJJJJJHOOJJJJTTTTTJJHHHHKK............",
    "......KKHHHJJJJJJJJJJJJTTTTTJJHHHHKK..............",
    "........KKHHHJJJJJJJJTTTTTJJHHHHKK................",
    "..........KHHHHJJJJJJTTTJHHHHHKK..................",
    "...........KKHHHHJJJJJJHHHHKKK....................",
    ".............KKHHHHJJHHHHKK.......................",
    "...............KKHHHHHHKK.........................",
    ".................KKHHKK...........................",
    "...................KK............................."
  ] };

  const strap = { x: -13, y: -19, rows: [
    "..........KKK...............",
    ".......KKKBBBKKK............",
    "......KBBbbaBBBDKK..........",
    ".....KBBSSSSbbaBBDK.........",
    "....KDaaSSSSSSSbaBBKK.......",
    "....KaaaaabSSSSbbbBBBK......",
    "...KBBaaaaabbbbbbbbaBBKK....",
    "..KBBBBBaaaabbbbbbbbbBBDK...",
    ".KDBBBBBBDaaaabbbbbbbbaBDK..",
    ".KBBBBBDDDDaaaabbbbbbaaaBK..",
    "KBBBDKKKKDDDDaaabbbbaaaBBK..",
    ".KKKK....KKDDDaaaabaaaDBBK..",
    "...........KDDDDaaaaBBBBBDK.",
    "............KKDDDDaDBBBBBDK.",
    "..............KDDDDBBBBBBDK.",
    "...............KKDDBAABBBBK.",
    "................KDDBAABBBBK.",
    "................KDDBAABBBBK.",
    ".................KDBAABBBBDK",
    ".................KDDAABBBBDK",
    ".................KDDAABBBBDK",
    ".................KDDBBBBBDDK",
    ".................KDDBBBDDDK.",
    "..................KDBDDDKK..",
    "..................KDDDKK....",
    "..................KDKK......",
    "...................K........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const press = Math.round(4 * pulse(t, 5, 16, 20, 30));
    paint(felt);
    paint(board, 0, press);
    stretch(strap, 0, 3, 1, 1 - .04 * press, 0, press);
    return canvas;
  };
})();
return boarderaser_16bit;
},
function(){
const inkstone_16bit = (() => {
  // 硯　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#151322", D: "#242235", B: "#35374f", S: "#555b7b",
    A: "#99a0b1"
  };

  const stone = { x: -19, y: -26, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKBAAAAAAAAASSSSSSSSSSSSSSBBKKK....",
    "..KKKBSAAAAAAAAABBBBBBBBBBBBBBBBBKKK...",
    ".KKKBSSBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "KKKBSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKBSSBBBBBDKKKKKKKKKKKKKKKKKDBBBBBBBKK.",
    "KKBAABBBBDKKKKKKKKKKKKKKKKKKKDBBBBBBKKK",
    "KKBAABBBDKKKKKKKDDDDDDDKKKKKKKDBBBBBKKK",
    "KKBAABBDKKKKDDDDKKKKKKKDDDDKKKKDBBBBDKK",
    "KKBAABBKKKDSSSSSKKKKKKKKKKKDDKKKBBBBDKK",
    "KKBAABBKKKKKAAAKKKKKKKKKKKKKKKKKBBBBDKK",
    "KKBAABBKKDKKKKKKKKKKKKKKKKKKKDKKBBBBDKK",
    "KKBAABBKKKKKKKKKKKKKKKKKKKKKKKKKBBBBDKK",
    "KKBAABBKKKKKKKKKKKKKKKKKKKKKKKKKBBBBDKK",
    "KKBAABBKKKKKKKKKKKKKKKKKKKKKKKKKBBBBDKK",
    "KKBSSBBDKKKKKKKKKKKKKKKKKKKKKKKDBBBBDKK",
    "KKBSSBBDDKKKKKKKKKKKKKKKKKKKKKDDBBBBDKK",
    "KKBSSBBDBBKKKKKKKKKKKKKKKKKKKBDDBBBBDKK",
    "KKBSSBBDBBBDKKKKKKKKKKKKKKKBBBDDBBBBDKK",
    "KKBSSBBDBBDDDDDDKKKKKKKDDDDDBBDDBBBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDDDDDDDBDDBBBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDBBBBDDBDDBBBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDBBBBDDBDDBBBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDDDDDDDBDDBBBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDDDDDDDBDDBBBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDDDDDDDBDDBBBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDDDDDDDBDDBBBBDKK",
    "KKBSSBBDBDDBBDDDDDDDDDDDDDDDDBDDBBBBDKK",
    "KKBSSBBDBDDBBDDDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBDDBBBBDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBDDBBBBDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBDDBBBBDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBDDBBBBDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBDDBBBBDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBDDBBDDDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBDDDDDDDDDDDDDDDDDDDDBDDDDBBDKK",
    "KKBSSBBDBBDDDDDDDDDDDDDDDDDDBBDDDDBBDKK",
    "KKBSSBBDDBBDDDDDDDDDDDDDDDDBBDDDDDBBDKK",
    "KKBSSBBBDDBBBBBBBBBBBBBBBBBBDDDBDDBBDKK",
    "KKBSSBBBBDDBBBBBBBBBBBBBBBBDDDBBDDBBDKK",
    "KKBBSBBBBBDDDDDDDDDDDDDDDDDDDBBBDDBBDKK",
    "KKBBBSBBBBBBBBBBBBBBBBBBBBBBBBBBDDBBDKK",
    "KKDBBBSBBSSSSSSSSSSSSSSSBBBBBBBBBBBDDKK",
    "KKKDBBBSBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    "KKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKK",
    "KKKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKKK",
    ".KKKKKDDBBBBBBDDDDDDDDDDDDDDDDDDDKKKKK.",
    "..KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(stone);
    const swell = pulse(t, 1, 18, 20, 39);
    for (let x = -9; x <= 9; x++) {
      const y = Math.round(-10 - x * x / 19 + swell * Math.sin(x / 3 + t * Math.PI / 11));
      dot(x, y, x < 3 ? "B" : "D");
      if (Math.abs(x - (t - 16) / 2) < 3) dot(x, y - 1, "A");
    }
    if (swell > .55) span(-1, -14, 4, "S");
    return canvas;
  };
})();
return inkstone_16bit;
},
function(){
const calligraphybrush_16bit = (() => {
  // 毛筆　12fps・38コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#ffbf55", Y: "#fff393",
    I: "#ffd588", F: "#fff1c0"
  };

  const handle = { x: -11, y: -28, rows: [
    ".............................KKKKKK....",
    "............................KKKKKKKKK..",
    "...........................KKKGGGJKKKK.",
    "...........................KKJJJJJJJKK.",
    "..........................KKKJJKKKJJKKK",
    ".........................KKKJJKKKKKJJKK",
    "........................KKKKJJKKKKKJJKK",
    "......................KKKKTTTOOHHKKJJKK",
    ".....................KKKKTTTTOOHHKJJKKK",
    ".....................KKBAADTTOOHHJJJKK.",
    "....................KKKBAAADOOOHHJKKKK.",
    "...................KKKTBBAAADOOHHKKKK..",
    "..................KKKTTDBBAABDHHHKK....",
    ".................KKKTTIIDBBBBBDHHKK....",
    "................KKKTTIIIODBBBBDDKKK....",
    "...............KKKTTIIIOOODBBBDDDKKK...",
    "..............KKKTTIIIOOOOHDDDDDDDKK...",
    ".............KKKTTIIIOOOOHHHDDDDDDKK...",
    "............KKKTTIIIOOOOHHHHKDDDDDKK...",
    "...........KKKTTIIIJOOOHHHHKKKDDDDKK...",
    "..........KKKTTIIIJOOOHHHHKKKKKKKKKK...",
    ".........KKKTTIIIJOOOHHHHKKK.KKKKKK....",
    "........KKKTTIIIJOOOHHHHKKK............",
    ".......KKKTTIIIOOOOHHHHKKK.............",
    "......KKKTTIIIOOOOHHHHKKK..............",
    ".....KKKTTIIJOOOOHHHHKKK...............",
    "....KKKTTIIJOOOOHHHHKKK................",
    ".KKKKKTTIIJOOOOHHHHKKK.................",
    "KKKKKGGIIJOOOOHHHHKKK..................",
    "KKBSSGYYYOOOOHHHHKKK...................",
    "KKBSSSYYYOOOHHHHKKK....................",
    "KKBBSSSGGGOHHHHKKK.....................",
    "KKBBBSSSGGGHHHKKK......................",
    "KKDBBBSSBGGGHKKK.......................",
    "KKKDBBBBBBGGGKKK.......................",
    ".KKHDBBBBBDGGGKKK......................",
    ".KKHHDBBBBDDGGGKK......................",
    ".KKKKKDDDDDDDGGKK......................",
    "..KKKKKDDDDDDDKKK......................",
    ".....KKKDDDDDDKK.......................",
    "......KKKDDDDDKK.......................",
    ".......KKKKKKKKK.......................",
    "........KKKKKKK........................"
  ] };

  const tuft = { x: -26, y: 2, rows: [
    "................KKK..........",
    "...............KKKKK.........",
    ".............KKKKFKKK........",
    "............KKKKWFFKKK.......",
    "...........KKKBWWWFFKKKK.....",
    "..........KKKBWWWWWFFKKKK....",
    ".........KKKBBWWWWWWFFBKKK...",
    ".........KKBBWWWWWWWWFFBKKK..",
    "........KKKBWWWWWWWWWWFFBKKK.",
    ".......KKKDFWWWWWWWWWFFIFBKKK",
    ".......KKBDFWWWWWWWWFFIIIFBKK",
    ".......KKDDDWWWWWWWWIIIIIIBKK",
    "......KKKDDDWWWDWWWIIIIIIBKKK",
    "......KKBDDDDDDDWWIIIIIIBBKK.",
    "......KKDDBBDDDDFIIIDDIBBKKK.",
    ".....KKKDBBBDDDIDDDDDIBBBKK..",
    ".....KKDDBBDDDDDDDDDIBBBKKK..",
    "....KKKDBBBKDDDDDDDIBBBKKK...",
    "...KKKKBBBKKKKKKKDIBBKKKK....",
    "..KKKKKBBKKKKKKDBBBKKKKK.....",
    ".KKKDKKKKKKKKDBBBKKKKK.......",
    "KKKDKKKKKKBBBKKKKKKK.........",
    "KKDKKKKKKKKKKKKKKK...........",
    "KKKKKKKKKKKKKK...............",
    ".KKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 38;
    const dab = pulse(t, 3, 14, 19, 31);
    const press = Math.round(3 * dab);
    paint(handle, 0, press);
    bend(tuft, (_, y) => -Math.max(0, y - 12) * .32 * dab, press);
    return canvas;
  };
})();
return calligraphybrush_16bit;
},
function(){
const easel_16bit = (() => {
  // イーゼル　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", S: "#818db3", A: "#acbfdf",
    W: "#fffefa", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", Y: "#fff393", I: "#ffd588",
    F: "#fff1c0"
  };

  const easel = { x: -22, y: -26, rows: [
    "...................KKKKKKK...................",
    "..................KKKKKKKKK..................",
    ".................KKKHJJJHKKK.................",
    ".................KKHIIITTHKK.................",
    ".................KKHOOOOJHKK.................",
    "...........KKKKKKKKHOOOOJHKKKKKKKK...........",
    ".........KKKKKKKKKKHOOOOJHKKKKKKKKKK.........",
    "........KKKKHJJJJJJJJJJJJJJJJJJJHKKKK........",
    "........KKOHIIIIIIIITTTTTTTTTTTTTHHKK........",
    "........KKOHOOOOOOOOOOOOOOOOOOOOJHHKK........",
    ".......KKKTHJOOOOOOOOOOOOOOOOOOJJHHKKK.......",
    ".......KKOTHHJJJJJJJJJJJJJJJJJJJHHOHKK.......",
    ".......KKOTTHHHHHHHHHHHHHHHHHHHHHOOHKK.......",
    ".......KKTTTOHKKKKKHOOOOJHKKKKKHTOOHKK.......",
    ".......KKTTOOHKKKKKHOHHOJHKKKKKHTOOHKK.......",
    "......KKKTTOOHKK.KKHOHHOJHKK.KKHTOOHKKK......",
    "......KKHTTOOHKK.KKHOOOOJHKK.KKHTOOOHKK......",
    "......KKOTTOHKKK.KKHOOOOJHKK.KKKTOOOHKK......",
    "......KKOTTOHKK..KKHOHHOJHKK..KKHTOOHKK......",
    "......KKTTTOHKK..KKHOHHOJHKK..KKHTOOHKK......",
    ".....KKKTTOOHKK..KKHOOOOJHKK..KKHTOOHKKK.....",
    ".....KKHTTOOHKK..KKHOOOOJHKK..KKHTOOOHKK.....",
    ".....KKHTTOOHKK..KKHOHHOJHKK..KKHTOOOHKK.....",
    ".....KKOTTOHKKK..KKHOHHOJHKKK.KKKHTOOHKK.....",
    ".....KKOTTOHKK...KKHOOOOJHHKK..KKHTOOHKK.....",
    "....KKKTTTOHKK...KKHOOOOJHHKK..KKHTOOHKKK....",
    "....KKHTTOOHKK...KKHOHHOJHHKK..KKHTOOOHKK....",
    "....KKHTTOOHKK...KKHOHHOJHHKK..KKHTOOOHKK....",
    "....KKHTTOOHKK...KKHOOOOJHHKK..KKHHTOOHKK....",
    "....KKOTTOHKKK...KKHOOOOJHHKK..KKKHTOOHKK....",
    "...KKKOTTOHKKKKKKKKHOHHOJHHKKKKKKKHTOOHKKK...",
    "..KKKKTTTOHKKKKKKKKHOHHOJHOKKKKKKKHTOOOKKKK..",
    ".KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK.",
    ".KKjTTTIIIIIIIIIIITTTTTTTTTTTTTTTTYYYYTTOjKK.",
    ".KKjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHjKK.",
    ".KKjJJJJJDDJJJJJJJJJJJJJJJJJJJJJJJDDJJJJHjKK.",
    ".KKjHHHHHDDHHHHHHHHHHHHHHHHHHHHHHHDDHHHHHjKK.",
    ".KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKK.",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "..KKHTTOOHKKKKKKKKKKKKHOOOOHKKKKKKKHOTOOHKK..",
    "..KKOTTOHHKKKKKKKKKKKKHOOOOHKKKKKKKHHTOOHKK..",
    ".KKKOTTOHKKK........KKHOOOOHKK...KKKHTOOOKKK.",
    ".KKHOTTOHKK.........KKHOOOOHKK....KKHTOOOHKK.",
    ".KKHTTTOHKK.........KKHOOOOHKK....KKHTOOOHKK.",
    ".KKHTTOOHKK.........KKHOOOOHKK....KKHOTOOHKK.",
    ".KKHTTOOHKK.........KKHHHHHHKK....KKHOTOOHKK.",
    "KKKOTTOHHKK.........KKHHHHHHKK....KKHHTOOOKKK",
    "KKHOOOOHKKK.........KKKKKKKKKK....KKKHOOOOHKK",
    "KKHOOOOHKK...........KKKKKKKK......KKHOOOOHKK",
    "KKHHHHHHKK.........................KKHHHHHHKK",
    "KKKKKKKKKK.........................KKKKKKKKKK",
    ".KKKKKKKK...........................KKKKKKKK."
  ] };

  const stopper = { x: -8, y: -20, rows: [
    ".......KKK.......",
    "..KKKKKSSSKKKKK..",
    ".KHJJJAWWSSJJJHK.",
    "KHFFFDAWWSSDIIIHK",
    "KHTTTDAAASSDTTJHK",
    "KHJTTDDSSSDDTJJHK",
    "KHHJJJDDDDDJJJHHK",
    ".KHHHHHDDDHHHHHK.",
    "..KKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const slide = pulse(t, 4, 18, 26, 39);
    paint(easel);
    const y = Math.round(10 * slide);
    paint(stopper, 0, y);
    if (t >= 15 && t <= 22) shine(-1, y - 17, t === 18 ? 2 : 1);
    return canvas;
  };
})();
return easel_16bit;
},
function(){
const paletteknife_16bit = (() => {
  // ペインティングナイフ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab"
  };

  const handle = { x: -26, y: -7, rows: [
    "...........................KKKKKK.",
    "........................KKKKKKKKKK",
    ".......................KKKKKAABBKK",
    "......................KKKAAABBBBKK",
    "......................KKSBBBBBBBKK",
    "......................KKSBBBBBKKKK",
    ".....................KKKSDDKKKKKK.",
    "....................KKKCDDDKKKK...",
    "...................KKKCBDDDKK.....",
    "..................KKKCBBDDDKK.....",
    ".................KKKCBBBBKKKK.....",
    "..............KKKKKCBBBBKKKK......",
    ".............KKKKKCBBBBKKK........",
    "............KKKYYCBBBBKKK.........",
    "...........KKKHYYYBBBKKK..........",
    ".........KKKKKHHYYYHKKK...........",
    "........KKKKHHHHHYYGKKK...........",
    ".......KKKHHJJJHHHGGGKKK..........",
    "......KKKHHJOOOOHHHGGGKKK.........",
    ".....KKKHJJOOOOJJHHHGGGKK.........",
    "....KKKHJJOOOOOJJJHHHGGKK.........",
    "...KKKHJJOTTOOJJJJJHHHHKK.........",
    "..KKKHJOOTTTOJJJJJHHHHHKK.........",
    ".KKKJJOTITTOJJJJJHHKKKKKK.........",
    "KKKJJOIITTOJJJJJHHKKKKKK..........",
    "KKJJOTTTOOJJJJJHHKKK..............",
    "KKJOOTTOJJJJJHHHKKK...............",
    "KKJOOOOJJJJJHHHKKK................",
    "KKJJOODDJJJHHKKKK.................",
    "KKHJOJDDJJHHKKKK..................",
    "KKKHJJJHHHHKKK....................",
    ".KKKHHHHHHKKK.....................",
    "..KKKKKKKKKK......................",
    "...KKKKKKKK......................."
  ] };

  const blade = { x: -2, y: -26, rows: [
    "........................KKK.",
    "......................KKKKKK",
    "....................KKKKKCKK",
    "...................KKKKCCBKK",
    ".................KKKKCCCAKKK",
    "...............KKKKKCCCABKK.",
    "..............KKKKCCCSABKKK.",
    "............KKKKCCCCSAABKK..",
    "...........KKKKCCCCSAABKKK..",
    ".........KKKKCCCCCSAABBKK...",
    ".......KKKKKWCCCCSAAABKKK...",
    "......KKKKWWCCCCSAAABBKK....",
    "....KKKKWWWCCCCSAAABBDKK....",
    "..KKKKKWWWCCCCSAAABBBKKK....",
    ".KKKKWWWWCCCCSAAAABBDKK.....",
    "KKKWWWWCCCCCSAAAABBBKKK.....",
    "KKWWWWCCCCCSAAAABBBDKK......",
    "KKCWWWCCCCSAAAAABBBKKK......",
    "KKACCCCCCSAAAAABBBDKK.......",
    "KKKCCCCCSAAAAABBBBKKK.......",
    ".KKCCCCSAAAABBBBBDKK........",
    ".KKAAASAAAABBBBBBKKK........",
    ".KKDDDAAABBBBBBDDKK.........",
    ".KKKKDDDBBBDDDDKKKK.........",
    "..KKKKKKDDDKKKKKKK..........",
    "....KKKKKKKKKKKK............",
    ".......KKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const flex = pulse(t, 2, 13, 16, 28);
    paint(handle);
    tilt(blade, 2, -5, .15 * flex);
    if (t > 3 && t < 16) {
      const x = 4 + Math.round((t - 4) * 1.35);
      const y = Math.round(-5 - (x - 3) * (.9 - .2 * flex));
      stroke(x, y - 2, x + 1, y + 1, 2, "W");
    }
    return canvas;
  };
})();
return paletteknife_16bit;
},
function(){
const sketchbook_16bit = (() => {
  // スケッチブック　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f"
  };

  const pad = { x: -26, y: -21, rows: [
    ".........K......K......K......K......K......K........",
    "........KSK....KSK....KSK....KSK....KSK....KSK.......",
    ".......KWWSK..KWWSK..KWWSK..KWWSK..KWWSK..KWWSK......",
    "...KKKKKWWSKKKKWWSKKKKWWSKKKKWWSKKKKWWSKKKKWWSKKKK...",
    "..KKKKKKWWSKKKKWWSKKKKWWSKKKKWWSKKKKWWSKKKKWWSKKKKK..",
    ".KKKJAWKSBBKWWKSBBKWWKSBBKWWKSBBKWWKSBBKWWKSBBKAJKKK.",
    "KKKJAWWKSBBKWWKSBBKWWKSBBKWWKSBBKWWKSBBKWWKSBBKAAJKKK",
    "KKHOAWWBKBBBWWBKBBBWWBKBBBWWBKBBBWWBKBBBWWBKBBBAAJHKK",
    "KKHOAAAABKBAAAABKBAAAABKBAAAABKBAAAABKBAAAABKBAAAJHKK",
    "KKHOAAAAABAAAAAABAAAAAABAAAAAABAAAAAABAAAAAABAAAAJHKK",
    "KKHOAWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAJHKK",
    "KKHOACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAJHKK",
    "KKHOAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAJHKK",
    "KKHOSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASJHKK",
    "KKHOSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSJHKK",
    "KKHOOSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSJJHKK",
    "KKHOOOSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSJJJHKK",
    "KKHOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const fold = { x: -17, y: -17, rows: [
    "SSSSSSSSSSSSSSSSSS",
    "SCWWWWWWWWWWWCCCCS",
    "SCWWWWWWWWWWCCCCSA",
    "SCWWWWWWWWCCCCCSAA",
    "SCWWWWWWWCCCWWSAAA",
    "SCWWWWWWCCCWWWAAAA",
    "SCWWWWCCCCWWWAAAAA",
    "SCWWWCCCCWWWAAAAAA",
    "SCWCCCCCWWWAAAAAAA",
    "SCCCCCCWWWAAAAAAAA",
    "SCCCCCWWWAAAAAAAAA",
    "SCCCCWWWAAAAAAAAAA",
    "SCCCWWWAAAAAAAAAAA",
    "SCCWWWAAAAAAAAAAAA",
    "SCCWWAAAAAAAAAAAAA",
    "SCCSAAAAAAAAAAAAAA",
    "SCSAAAAAAAAAAAAAAA",
    "SSAAAAAAAAAAAAAAAA"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const turn = pulse(t, 5, 21, 25, 43);
    paint(pad);
    if (turn > 0) stretch(fold, 0, 0, turn, turn, 20, 11);
    return canvas;
  };
})();
return sketchbook_16bit;
},
function(){
const stampinkpad_16bit = (() => {
  // スタンプ台　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", b: "#1552af",
    c: "#148cef", d: "#4dcfff"
  };

  const caseBase = { x: -26, y: -3, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKKK.",
    "KKKBDDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDDBKKK",
    "KKDDDBSSSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMSSSBDDDKK",
    "KKDDBSSSMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMSSSBDDKK",
    "KKDDBSSMERRPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRREMSSBDDKK",
    "KKDDBSSMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMSSBDDKK",
    "KKDDBSSMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMSSBDDKK",
    "KKDDBSSMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMSSBDDKK",
    "KKDDBSSMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMSSBDDKK",
    "KKDDBSSMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMSSBDDKK",
    "KKDDBSSMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMSSBDDKK",
    "KKDDBSSMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMSSBDDKK",
    "KKDDBSSMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMSSBDDKK",
    "KKDDBSSSMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMSSSBDDKK",
    "KKDDBBSSSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMSSSBBDDKK",
    "KKDDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDDKK",
    "KKDSDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDBDKK",
    "KKDBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK",
    "KKKDBSSSSSSSSSSSSSSSBCCCCCCCCCBBBSSSSSSSSSSSSSSBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const inside = { x: -26, y: -23, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAAAAABKKK.",
    "KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK",
    "KKDSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSBDKK",
    "KKDSSSSDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDSSSBDKK",
    "KKDSSSDDSSAAAAASSSSBBBBSSSSSSSSBBBBBBBBBBBBBBDDSSBDKK",
    "KKDSSSDBSSSSSSSSSSBBBBSSSSSSSSBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSSSSSSSSBBBBSSSSSSSSBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSSSSSSSBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSSSSSSBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSSSSSBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSSSSBBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSSSBBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSSBBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSSBBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDBSBBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBDSSBDKK",
    "KKDSSSDDBBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBDDSSBDKK",
    "KKDSSSSDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDSSSBDKK",
    "KKDBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSBBDKK",
    "KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const lid = { x: -26, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBWWDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAABKKK",
    "KKDSSDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDDSBDKK",
    "KKDSDDccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbbbDDBDKK",
    "KKDSDbccCCCCCddddddccccbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDbccccccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDbcccccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDbccccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDbccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDbcccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDbccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDbcccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDBDKK",
    "KKDSDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDDBDKK",
    "KKDSDDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDDDBDKK",
    "KKDSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBDKK",
    "KKDSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBSSSSSSSSSSSBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const hinge = { x: -19, y: -2, rows: [
    ".DBBBBBBD.....................DBBBBBBD.",
    "DWWWWAAAAD...................DWWWWAAAAD",
    "DDBBBBBBDD...................DDBBBBBBDD",
    ".DDDDDDDD.....................DDDDDDDD."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = Math.PI * pulse(t, 4, 20, 24, 41);
    const scale = Math.cos(angle);
    const dy = -Math.round(9 * Math.min(1, 1 - scale));
    paint(caseBase, 0, dy);
    if (scale >= 0) stretch(inside, 0, 0, 1, Math.max(.11, scale), 0, dy);
    else stretch(lid, 0, 0, 1, Math.max(.11, -scale), 0, dy);
    paint(hinge, 0, dy);
    return canvas;
  };
})();
return stampinkpad_16bit;
},
function(){
const filingbinder_16bit = (() => {
  // リングファイル　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", V: "#124135",
    N: "#167341", U: "#43b746", L: "#b1ed58", Q: "#104a64",
    X: "#1adac3"
  };

  const cover = { x: -26, y: -20, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKK.",
    "KKKNLLLLLLLLLLLLLLLLLXXQQQQQQXXXXXXXXXXXXXXXXXXXXNKKK",
    "KKVUUUUUUUUUUUUUUUUUUVVQQQQQQVVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUUUUUUUUUUUUUUUUUUVVQQQQQQVVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNNNNNNNNNNNNNNNNUVVQDBBBDVVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDWWWAADVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSBBBBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSBBBBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSSDSBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDSBBBBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNLUUUUUUUUUUUUUNUVVDBBBBBDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNUUUUUUUUUUUUUUNUVVDDBBBDDVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNNNNNNNNNNNNNNNNUVVQDDDDDVVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVUNNNNNNNNNNNNNNNNUVVQQQQQQVVUUUUUUUUUUUUUUUUUUNVKK",
    "KKVNUUUUUUUUUUUUUUUUUVVQQQQQQVVUUUUUUUUUUUUUUUUUNNVKK",
    "KKKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKKK",
    ".KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const paper = { x: 4, y: -15, rows: [
    ".WWWWWWWWWWWWWWWA.",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCBWWWWWWWWWWWWWA",
    "WCBBBWWWWWWWWWWWWA",
    "WBBBBBWWWWWWWWWWWA",
    "WCBBBWWWWWWWWWWWWA",
    "WCCBWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "WCCBWWWWWWWWWWWWWA",
    "WCBBBWWWWWWWWWWWWA",
    "WBBBBBWWWWWWWWWWWA",
    "WCBBBWWWWWWWWWWWWA",
    "WCCBWWWWWWWWWWWWWA",
    "WCCWWWWWWWWWWWWWWA",
    "BWWWWWWWWWWWWWWWAA",
    "BSSSSSSSSSSSSSSSAA",
    "BBAAAAAAAAAAAAAAAB",
    ".BBBBBBBBBBBBBBBB."
  ] };

  const post = { x: -9, y: -10, rows: [
    "BBBB",
    "BBBB",
    "BBBB",
    "BBBB",
    "BBBB",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "BBBB",
    "BBBB",
    "BBBB",
    "BBBB",
    "BBBB"
  ] };

  const left = { x: -10, y: -6, rows: [
    ".....KKKKKKK.",
    "...KKDACCAADK",
    "..KDCCCDDDDDK",
    ".KDAADDDDDDDK",
    "KDAADDDDKKKK.",
    "KDADDDKK.....",
    "KDDDDK.......",
    "KDDDK........",
    ".KKK........."
  ] };

  const right = { x: -2, y: -6, rows: [
    ".KKKKKKK.....",
    "KDSWWWWDKK...",
    "KDDDDDSSSDK..",
    "KDDDDDDDSSDK.",
    ".KKKKDDDDSSDK",
    ".....KKDDDSDK",
    ".......KDDDDK",
    "........KDDDK",
    ".........KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const release = pulse(t, 5, 12, 23, 32);
    const gap = Math.round(3 * release);
    const up = pulse(t, 11, 18, 21, 28);
    paint(cover);
    paint(post);
    stretch(paper, 21, 0, 1 - .16 * up, 1, 0, -Math.round(2 * up));
    for (const y of [-8, 8]) {
      tilt(left, -8, 0, -.52 * release, -Math.round(gap / 2), y);
      tilt(right, 8, 0, .52 * release, Math.round(gap / 2), y);
    }
    return canvas;
  };
})();
return filingbinder_16bit;
},
function(){
const postcard_16bit = (() => {
  // はがき　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", E: "#bd1734", P: "#ff7f7d",
    H: "#7e3823", J: "#ab4e27", T: "#ec9345", I: "#ffd588",
    F: "#fff1c0", u: "#ffced5"
  };

  const card = { x: -26, y: -18, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "KKKJFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFIIJKKK",
    "KKHTFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFIJHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFEEFEEFEEFEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFuuuuuuuuuuFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFEuPPPPPPPPuEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFEuPPFFFPPPuEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFuPPFFFPPEuFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFEuPPFFFPEEuEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFEuPPPEPPEEEEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFuPEEEEEEEEFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFEEEEEEEEEEEEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFEuuuuuuuuuuEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFEFEEFEEFEEFEFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFJJJJJJJJJJJJJJFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFJJJJJJJJJJJJJJFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFITFFFFJJJJJJJJJJJFFFFFFIIHKK",
    "KKHIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIHKK",
    "KKHIIFTTTTTTTTTTTTTTTFFFFFFFFFFFFFFFFFFFFFFFFFFIIIHKK",
    "KKHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJHKK",
    "KKHJTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = Math.PI * t / 24;
    card.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = card.x + i;
        const curl = Math.round(Math.sin(phase - x / 11) * x * x / 210);
        dot(x, j + card.y + curl, row[i]);
      }
    });
    return canvas;
  };
})();
return postcard_16bit;
}
]);
