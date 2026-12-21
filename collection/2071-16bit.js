window.pixelBatch("2071-16bit",[
function(){
const mahjongtile_16bit = (() => {
  // 麻雀牌　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271729", C: "#dfefff", W: "#fffdf2", M: "#982232",
    R: "#df252c", P: "#ff8278", T: "#ca9669", I: "#ebc594",
    F: "#fff3cf", V: "#0b4937", N: "#0d8559", U: "#37c27e",
    Q: "#153a55", X: "#148c8a"
  };

  const tile = { x: -2, y: -1, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "........KKKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVKKK...",
    "......KKKKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVVKKK..",
    ".....KKKKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVKKK.",
    "....KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCTTTNNNNNVVKKK",
    "...KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCTTNNNNNVVKK",
    "..KKKCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCTNNNNNVKK",
    ".KKKUCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFICCCCCCCTITNNNNVKK",
    ".KKUCFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFICCCCTTITTNNNNVKK",
    "KKKCFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFICCTTITTTNNNNVKK",
    "KKTFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTITTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIITTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNNVKK",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNVVKK",
    "KKFFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNVVKK",
    "KKFFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNVVKK",
    "KKFFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNNVKKK",
    "KKFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTTTTNNVKKK.",
    "KKFFFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTTITTNVKKK..",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITTITTTVKKK...",
    "KKIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITITTTKKKK....",
    "KKIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIITTTKKKK.....",
    "KKIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIITTTKKK.......",
    "KKKIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIITTTKKK........",
    ".KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTKKK.........",
    "..KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTKKK..........",
    "...KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTKKK...........",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const circle = { x: 3, y: 14, rows: [
    ".............QQQQQ.............",
    "..........QQQXXXXXQQQ..........",
    "........QQXXXQQQQQXXXQQ........",
    "......QQXXQQQFFFFFQQQXXQQ......",
    ".....QXXQQFFFMMFMMFFFQQXXQ.....",
    "....QXXQFFMMMRFQFRMMMFFQXXQ....",
    "...QXXQFFMMRRFQQQFRRMMFFQXXQ...",
    "...QXQFFMFRRRRFQFRRRRFMFFQXQ...",
    "..QXQFFMFQFRRRFFFRRRFQFMFFQXQ..",
    ".QQXQFMFQQQFFFQQQFFFQQQFMFQXQQ.",
    ".QXQFMMRFQFFQQNNNQQFFQFRMMFQXQ.",
    ".QXQFMRRRFFQNNFFFNNQFFRRRMFQXQ.",
    ".QXQFMRRRFQNNFMRMFNNQFRRRMFQXQ.",
    "QXQFMRFRRFQNFMPPRMFNQFRRFRMFQXQ",
    "QXQFMFQFFQNFMRRRRRMFNQFFQFMFQXQ",
    "QXQFFQQQFQNFMMRRRMMFNQFQQQFFQXQ",
    "QXQFMFQFFQNFMMMRMMMFNQFFQFMFQXQ",
    "QXQFMRFRRFQNFMMMMMFNQFRRFRMFQXQ",
    ".QXQFMRRRFQNNFMMMFNNQFRRRMFQXQ.",
    ".QXQFMRRRFFQNNFFFNNQFFRRRMFQXQ.",
    ".QXQFMMRFQFFQQNNNQQFFQFRMMFQXQ.",
    ".QQXQFMFQQQFFFQQQFFFQQQFMFQXQQ.",
    "..QXQFFMFQFRRRFFFRRRFQFMFFQXQ..",
    "...QXQFFMFRRRRFQFRRRRFMFFQXQ...",
    "...QXXQFFMMRRFQQQFRRMMFFQXXQ...",
    "....QXXQFFMMMRFQFRMMMFFQXXQ....",
    ".....QXXQQFFFMMFMMFFFQQXXQ.....",
    "......QQXXQQQFFFFFQQQXXQQ......",
    "........QQXXXQQQQQXXXQQ........",
    "..........QQQXXXXXQQQ..........",
    ".............QQQQQ............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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
    const t = frame % 60;
    const angle = pulse(t, 7, 23, 29, 46);
    const sy = 1 - .13 * angle;
    stretch(tile, 18, 55, 1, sy);
    stretch(circle, 18, 55, 1, sy);
    const sweep = t - 11;
    if (sweep > 0 && sweep < 36) {
      const theta = sweep * Math.PI / 18;
      const x = 18 - Math.round(14 * Math.sin(theta));
      const y = 55 - Math.round((26 - 14 * Math.cos(theta)) * sy);
      shine(x, y, sweep % 9 === 0 ? 2 : 1);
    }
    return canvas;
  };
})();
return mahjongtile_16bit;
},
function(){
const chessboard_16bit = (() => {
  // チェス盤　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#401c23", B: "#3b2028", W: "#fff2c8",
    H: "#562833", J: "#70352c", O: "#dba166", T: "#bd7251",
    I: "#ffcf86", F: "#ffeda8", s: "#9e533c"
  };

  const board = { x: -2, y: -1, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..........KKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK..........",
    ".........KKKITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKKK.........",
    ".........KKTIDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTKK.........",
    ".........KKTIDIIIIIJJJJJJIIIIIJJJJJJIIIIIJJJJJIIIIIIJJJJJDDTKK.........",
    ".........KKIDDIIIIIJJJJJJIIIIIJJJJJJIIIIIJJJJJIIIIIIJJJJJDDTKK.........",
    "........KKKIDDIIIIIJJJJJJIIIIIJJJJJJIIIIIJJJJJIIIIIIJJJJJDDDKKK........",
    "........KKTIDDOOOOOHHHHHHOOOOOHHHHHHOOOOOHHHHHOOOOOOHHHHHDDDTKK........",
    "........KKTIDJJJJJJIIIIIJJJJJJIIIIIIJJJJJIIIIIIJJJJJIIIIIIDDTKK........",
    "........KKIDDJJJJJJIIIIIJJJJJJIIIIIIJJJJJIIIIIIJJJJJIIIIIIDDTKK........",
    ".......KKKIDDJJJJJJIIIIIJJJJJJIIIIIIJJJJJIIIIIIJJJJJIIIIIIDDTKKK.......",
    ".......KKTIDDHHHHHHOOOOOHHHHHHOOOOOOHHHHHOOOOOOHHHHHOOOOOODDDTKK.......",
    ".......KKTIDIIIIIIJJJJJJIIIIIIJJJJJJIIIIIJJJJJJIIIIIIJJJJJJDDTKK.......",
    "......KKKIDDIIIIIIJJJJJJIIIIIIJJJJJJIIIIIJJJJJJIIIIIIJJJJJJDDTKKK......",
    "......KKJIDDIIIIIIJJJJJJIIIIIIJJJJJJIIIIIJJJJJJIIIIIIJJJJJJDDTJKK......",
    "......KKTIDDOOOOOOHHHHHHOOOOOOHHHHHHOOOOOHHHHHHOOOOOOHHHHHHDDTTKK......",
    "......KKTIDJJJJJJIIIIIIJJJJJJIIIIIIIJJJJJJIIIIIIJJJJJJIIIIIIDDTKK......",
    ".....KKKIDDJJJJJJIIIIIIJJJJJJIIIIIIIJJJJJJIIIIIIJJJJJJIIIIIIDDTKKK.....",
    ".....KKJIDDJJJJJJIIIIIIJJJJJJIIIIIIIJJJJJJIIIIIIJJJJJJIIIIIIDDTJKK.....",
    ".....KKTIDDHHHHHHOOOOOOHHHHHHOOOOOOOHHHHHHOOOOOOHHHHHHOOOOOODDTTKK.....",
    ".....KKTIDIIIIIIJJJJJJJIIIIIIJJJJJJJIIIIIIJJJJJJIIIIIIIJJJJJJDDTKK.....",
    "....KKKIDDIIIIIIJJJJJJJIIIIIIJJJJJJJIIIIIIJJJJJJIIIIIIIJJJJJJDDTKKK....",
    "....KKTIDDIIIIIIJJJJJJJIIIIIIJJJJJJJIIIIIIJJJJJJIIIIIIIJJJJJJDDTTKK....",
    "....KKTIDDOOOOOOHHHHHHHOOOOOOHHHHHHHOOOOOOHHHHHHOOOOOOOHHHHHHDDTTKK....",
    "....KKTIDJJJJJJJIIIIIIJJJJJJJIIIIIIIJJJJJJIIIIIIIJJJJJJIIIIIIIDTTKK....",
    "...KKKIDDJJJJJJJIIIIIIJJJJJJJIIIIIIIJJJJJJIIIIIIIJJJJJJIIIIIIIDDTKKK...",
    "...KKTIDDJJJJJJJIIIIIIJJJJJJJIIIIIIIJJJJJJIIIIIIIJJJJJJIIIIIIIDDTTKK...",
    "...KKTIDDHHHHHHHOOOOOOHHHHHHHOOOOOOOHHHHHHOOOOOOOHHHHHHOOOOOOODDTTKK...",
    "..KKKTIDIIIIIIIJJJJJJJIIIIIIIJJJJJJJIIIIIIJJJJJJJIIIIIIIJJJJJJJDTTKKK..",
    "..KKJITDIIIIIIIJJJJJJJIIIIIIIJJJJJJJIIIIIIJJJJJJJIIIIIIIJJJJJJJDTTJKK..",
    "..KKTIDDIIIIIIIJJJJJJJIIIIIIIJJJJJJJIIIIIIJJJJJJJIIIIIIIJJJJJJJDDTTKK..",
    "..KKTIDDOOOOOOOHHHHHHHOOOOOOOHHHHHHHOOOOOOHHHHHHHOOOOOOOHHHHHHHDDTTKK..",
    ".KKKTIDJJJJJJJIIIIIIIJJJJJJJIIIIIIIIJJJJJJJIIIIIIIJJJJJJJIIIIIIIDTTKKK.",
    ".KKJITDJJJJJJJIIIIIIIJJJJJJJIIIIIIIIJJJJJJJIIIIIIIJJJJJJJIIIIIIIDTTJKK.",
    ".KKTITDJJJJJJJIIIIIIIJJJJJJJIIIIIIIIJJJJJJJIIIIIIIJJJJJJJIIIIIIIDTTTKK.",
    ".KKTIDDHHHHHHHOOOOOOOHHHHHHHOOOOOOOOHHHHHHHOOOOOOOHHHHHHHOOOOOOODDTTKK.",
    "KKKTIDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTTKKK",
    "KKJITDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTTJKK",
    "KKTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK",
    "KKTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK",
    "KKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKK",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHBBBBBBBBHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHBBBBBBBBHHHHHKK",
    "KKKKKKKKBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".......KKKKKKKKKK......................................KKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 21, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(board);
    const shineX = Math.round(t * 1.5) - 14;
    for (let y = 4; y < 36; y++) {
      const left = 12 - Math.floor((y - 4) / 4);
      for (let x = left; x <= 66 - left; x++) {
        const d = shineX - x - Math.round(y * .62);
        if (d < 0 || d > 9 || d === 6 || d === 7) continue;
        const c = board.rows[y - board.y][x - board.x];
        if (c === "I") dot(x, y, d === 3 ? "W" : "F");
        if (c === "J") dot(x, y, d === 3 ? "T" : "s");
      }
    }
    return canvas;
  };
})();
return chessboard_16bit;
},
function(){
const puzzlecube_16bit = (() => {
  // 立体パズル　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181329", D: "#403047", S: "#8ca3c4", C: "#dfeafb",
    W: "#ffffff", E: "#aa162f", R: "#f13239", P: "#ff7a6e",
    J: "#a8360b", O: "#bf630d", T: "#ffac58", G: "#ffce1b",
    Y: "#fff677", V: "#066447", U: "#0db55c", L: "#67f79b",
    b: "#143795", c: "#2865dc", d: "#48c5fe", o: "#ff6514"
  };



  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 20, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const motion = pulse(t, 6, 32, 40, 66);
    const turn = (1 - Math.cos(motion * Math.PI)) * Math.PI / 4;
    const colors = [
      ["E", "R", "P"], ["b", "c", "d"], ["O", "G", "Y"],
      ["V", "U", "L"], ["S", "C", "W"], ["J", "o", "T"]
    ];
    const face = [
      [1, 2, 0, 3, 0, 4, 2, 0, 1],
      [5, 4, 3, 4, 1, 3, 1, 3, 2],
      [3, 5, 2, 2, 2, 0, 4, 1, 4],
      [3, 5, 1, 0, 5, 0, 4, 2, 3]
    ];
    const surface = new Map();
    function slab(angle, top, bottom) {
      const c = Math.cos(angle), s = Math.sin(angle);
      const scale = .48;
      for (let u = -26; u <= 26; u++) {
        const bounds = (slope, off) => Math.abs(slope) < .0001
          ? (Math.abs(off) <= 18 ? [-40, 40] : [1, 0])
          : [(-18 - off) / slope, (18 - off) / slope].sort((a, b) => a - b);
        const xb = bounds(-s, u * c), zb = bounds(c, u * s);
        const near = Math.min(xb[1], zb[1]), far = Math.max(xb[0], zb[0]);
        if (far > near) continue;
        for (let y = Math.ceil(top + far * scale); y <= bottom + near * scale; y++) {
          const h = y - near * scale;
          const w = h < top ? (y - top) / scale : near;
          const x = u * c - w * s, z = u * s + w * c;
          const side = h < top ? 2 : xb[1] < zb[1] ? (x > 0 ? 1 : 3) : 0;
          const i = Math.min(35, Math.max(0, Math.floor(18 + (side === 1 ? -z : side === 3 ? z : x))));
          const j = Math.min(35, Math.max(0, Math.floor(side === 2 ? 18 + z : h)));
          const tile = face[side][Math.floor(j / 12) * 3 + Math.floor(i / 12)];
          const a = i % 12, b = j % 12;
          const edge = Math.min(a, b, 11 - a, 11 - b);
          const ink = edge < 1 || (a === 1 || a === 10) && (b === 1 || b === 10);
          const tone = b === 1 || (a === 1 && side === 2) ? 2 : b === 10 || a === 10 || (side !== 0 && side !== 2 && a > 7) ? 0 : 1;
          surface.set((y + 14) * 64 + u + 30, ink ? "K" : side === 2 && top > 0 ? "D" : colors[tile][tone]);
        }
      }
    }
    slab(-.64, 12, 36);
    slab(-.64 + turn, 0, 12);
    for (const [k, color] of surface) {
      const x = k % 64 - 30, y = Math.floor(k / 64) - 14;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
        if (!surface.has(k + dy * 64 + dx)) dot(x + dx, y + dy, "K");
      }
      dot(x, y, color);
    }
    return canvas;
  };
})();
return puzzlecube_16bit;
},
function(){
const bamboocopter_16bit = (() => {
  // 竹とんぼ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#34222b", W: "#fffcf5", H: "#703d21", J: "#a25725",
    O: "#c7762b", T: "#eda446", G: "#fabb4c", Y: "#ffed9e",
    I: "#ffdc7c"
  };

  const handle = { x: -3, y: -1, rows: [
    "..KKK..",
    ".KHHHK.",
    "KHIOOHK",
    "KHIOOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHTTOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHJJJHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHIGOHK",
    "KHOGOHK",
    ".KHHHK.",
    "..KKK.."
  ] };

  const blade = { x: -31, y: -8, rows: [
    "........................................................KKKK...",
    ".KKKKKKKKKKKKKKKKKKKK...........................KKKKKKKKHHHHK..",
    "KHHHHHHHOOOOOOOHHHHHHKKK................KKKKKKKKHHHHHHHHHOGGGK.",
    "KOIIIIIIIIIOOOOOOOHHHHHHKKK...KKKKKKKKKKHHHHHHHHHHHOOGGGGGGGGHK",
    "KOIWWWWWWWWWIIIIIIIIOOHHHHHKKKTTTHHHHHHHHHHHHOOOGGGGYYYYYYYYYHK",
    "KOIIIIIIIIIIIIIIIIIIITOOOHHHHTTHTTHOOOOOOOOGGGGYYYYYYYYYYYYYYHK",
    "KOIIIIIIIIIIIIIIIIIIIITTOOOOTTHHHTTOOOOGGGYYYYYYYYYYYYYYYYYYYHK",
    "KOIIIIIIIIIIIIIIIITTTTTTTTOJTTTHTTTJGYYYYYYYYYYYYYYYYYYYYYYYYHK",
    "KOIIIIIIIIIITTTTTTTTTTTTTTTJTTTTTTTJYYYYYYYYYYYYYYYYYGGGGGGGGHK",
    "KOIIIITTTTTTTTTTTTTTTTTJJJOJJTTTTTJJGGGGGGGGGGGGGGTTTTTTTTTTGHK",
    "KOTTTTTTTTTTTTTTTJJJJJJOOOOOJJTTTJJGGGGGTTTTTTTTTTGGGGGGGGGGGHK",
    "KOTTTTTTTTTJJJJJJTOOOOOOOOOOOJJJJJOOGGGGGGGGGGGGGOOOOOOOOOOOOHK",
    "KOTTTTTJJJJOOOOOOOOOOOOOOOOOOHJJJHHHHOOOOOOOOOOOOOOOOOOOOOOOOHK",
    "KOOOOOOOOOOOOOOOOOOHHHHKKKKKKKKKHHHHHHHHHHHOOOOOOOOOOOHHHHHHHHK",
    ".KHHHHHHHHHHHHHHKKKKKKK.........KKKKKKKKKKKHHHHHHHHHHHHKKKKKKK.",
    "..KKHHHHKKKKKKKK...........................KKKKKKKKKKKK........",
    "....KKKK......................................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 28, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const a = t * Math.PI / 27;
    const height = -Math.round(5 - 5 * Math.cos(a));
    const angle = a * 3 + .35 * Math.sin(a);
    const c = Math.cos(angle), s = Math.sin(angle);
    paint(handle, 0, height);
    for (let edge = 1; edge >= 0; edge--) {
      for (let y = -13; y <= 13; y++) {
        for (let x = -32; x <= 32; x++) {
          const u = Math.round(c * x + s * y * 2.65) - blade.x;
          const v = Math.round(c * y * 2.65 - s * x) - blade.y;
          const row = blade.rows[v];
          if (row && row[u] && row[u] !== ".") {
            if (edge) {
              disk(x, y + height, 1, "K");
              dot(x, y + height + 2, "K");
              dot(x, y + height + 1, "H");
            } else dot(x, y + height, row[u]);
          }
        }
      }
    }
    disk(0, height, 2, "O");
    span(-1, height - 1, 3, "I");
    return canvas;
  };
})();
return bamboocopter_16bit;
},
function(){
const papercrane_16bit = (() => {
  // 折り鶴　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#31162d", M: "#8e1736", E: "#c82743", R: "#f4404a",
    P: "#ff8580", I: "#ffd7cb"
  };

  const farwing = { x: 20, y: -1, rows: [
    "...................K.",
    "..................KPK",
    ".................KPRK",
    ".................KPRK",
    "................KPRRK",
    "...............KPPRRK",
    "...............KPRRRK",
    "..............KPPRREK",
    ".............KPPRRREK",
    "............KEPPRRREK",
    "............KPPRRRREK",
    "...........KPPPRRRREK",
    "..........KEPPRRRRREK",
    "..........KPPRRRRRREK",
    ".........KPPPRRRRRREK",
    "........KPPPRRRRRRREK",
    "........KPPPRRRRRRREK",
    ".......KPPPRRRRRRRREK",
    "......KPPPPRRRRRRRREK",
    "......KPPPRRRRRRRREEK",
    ".....KPPPPRRRRRRRREEK",
    "....KPPPPRRRRRRRRREEK",
    "...KEPPPPRRRRRRRRREEK",
    "...KPPPPRRRRRRRRRREEK",
    "..KPPPPRRRRRRRRRRREEK",
    ".KEPPRRRRRRRRREEEEEEK",
    ".KPRRRREEEEEEEEEEEEEK",
    "KEEEEEEEEEEKKKKKKKKK.",
    ".KKKKKKKKKK.........."
  ] };

  const crane = { x: -1, y: 4, rows: [
    ".......................................................KKK......",
    ".KKK.................................................KKKKKK.....",
    "KKKKKK..............................................KKKKEKK.....",
    "KKPKKKKK..........................................KKKKPPEKKK....",
    "KKKPPKKKKK.......................................KKKKPEPPEKK....",
    ".KKKPPPKKKK.....................................KKKEPEEPPEKKK...",
    "..KKKMPPMKKKK..................................KKKEPEEEEPPEKK...",
    "...KKMMPPPKKKKK..............................KKKKEPPEEEEPPEKKK..",
    "...KKKMMPPPPKKKKK...........................KKKKEPPREEEEPPPEKK..",
    "....KKKMMPPPPMKKKKK..........KKK...........KKKEEPPPEEEEEPPPEKK..",
    ".....KKKMMMPPPPMKKKK........KKKKK........KKKKEEPPPREEEEEEPPPKKK.",
    "......KKKMMMPPPPPMKKKK.....KKKPKKK......KKKKEEPPPREEEEEEKKPPEKK.",
    ".......KKKMMMPPPPPRKKKKK..KKKPPPKK.....KKKEEEPPPRREEEEEKKKKPPKKK",
    "........KKMMMMPPPPPPMKKKKKKKRPPPKKK...KKKEEEEPPPREEEEEKKKKKKPEKK",
    "........KKKMMMMMPPPPPPMKKKKRPPPPPKKKKKKKEEEEPPPRREEEEEKK..KKKPKK",
    ".........KKKMMMMMPPPPPPRMKKRPPPPPPKKKKKEEEEPPPRREEEEEKKK...KKKKK",
    "..........KKKMMMMMPPPPPRRMRPPPPPPPPKKEEEEEPPPRREEEEEKKK.....KKK.",
    "...........KKKMMMMMPPPPRRRPPPPPPPPPKEEEEEPPPRRREEEEKKK..........",
    "............KKKMMMMMMPPRRRPPPPPPPPPPEEEEPPRRRREEEEEKK...........",
    ".............KKKMMMMMMPRRPPPPPPPPPMMEEEPPRRRRREEEEKKK...........",
    "..............KKMMMMMMRRRPPPPPMMMMMMMEPPRRRRREEEEKKK............",
    "..............KKKMMMMRRRPPRRRRMMMMMMMPERRRRRREEEKKK.............",
    "...............KKKMMMRRRRRRRRRMMMMMMMMRRRRRREEEEKK..............",
    "................KKKMRRRRRRRRRRMMMMMMMMMRRRREEEEKKK..............",
    "................KKKRRRRRRRRRRRMMMMMMMMMRREEEEEKKK...............",
    "................KKRRRRRRRRRRRRMMMMMMMMMMEEEEEKKK................",
    "................KKKREEEEEEEEEEEEEEEEEEMMMEEEEKK.................",
    ".................KKKMEEEEEEEEEEEEEEEEMMMMEEEKKK.................",
    "..................KKKMEEEEEEEEEEEEEEEPMMMMEKKK..................",
    "...................KKKKEEEEEEEEEEEEEPMMMMEKKK...................",
    "....................KKKKEEEEEEEEEEEPMMMEEEKK....................",
    "......................KKEEEEEEEEEPPMMMEEEKKK....................",
    "......................KKKEEEEEEEPEMMEEEKKKK.....................",
    ".......................KKKEEEEEPEMEEKKKKKK......................",
    "........................KKKEEEPEEEKKKKKK........................",
    ".........................KKKEEEEKKKKK...........................",
    "..........................KKKKKKKKK.............................",
    "...........................KKKKKK..............................."
  ] };

  const wing = { x: 3, y: 26, rows: [
    "..................KKKK..............",
    ".................KPRREKKKKKKKK......",
    "................KPPPPRRRREEEEMKKKKK.",
    "...............KPPPPPPRRRRRIIIIIIMMK",
    "...............KPPPPPRRRRIIIIIIEMMK.",
    "..............KPPPPPRRRRIIIIIEMMKK..",
    ".............KPPPPPRRRIIIIIEEMKK....",
    "............KPPPPPRRIIIIIEEMMK......",
    "............KPPPPRRIIIEEEEMKK.......",
    "...........KPPPPRIIIEEEEMKK.........",
    "..........KPPPPRIIREEEMMK...........",
    ".........KPPPPRRRREEEMKK............",
    ".........KPPPRRREEEMKK..............",
    "........KPPPRRREEEMK................",
    ".......KPPPRRREEMKK.................",
    "......KPPPRRREEMK...................",
    ".....KPPPRREEMKK....................",
    ".....KPPRREEKK......................",
    "....KPPRREMK........................",
    "...KPPREMKK.........................",
    "..KPPREKK...........................",
    "..KPRMK.............................",
    ".KPEKK..............................",
    "KPKK................................",
    ".K.................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const flap = Math.sin(a);
    const dy = Math.round(1.4 * Math.sin(a - .6));
    stretch(farwing, 27, 25, 1, .8 + .19 * flap, 0, dy);
    paint(crane, 0, dy);
    stretch(wing, 30, 28, 1 + .08 * flap, .77 + flap * .25, 0, dy);
    return canvas;
  };
})();
return papercrane_16bit;
},
function(){
const nestingdoll_16bit = (() => {
  // マトリョーシカ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 99;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1328", W: "#fffcf5", M: "#84142c", E: "#b71930",
    R: "#f13639", P: "#ff857c", H: "#69212b", J: "#993b22",
    O: "#cf722e", T: "#ef9945", G: "#ffbd32", Y: "#fff38b",
    I: "#ffcd97", F: "#ffefc5", V: "#144832", U: "#45b547"
  };

  const top = { x: 2, y: -2, rows: [
    "................KKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKRRRRREMKKKKKKK............",
    ".........KKKKRRRRRRRRRRRRREMKKKK...........",
    "........KKKKRRRRRRRRRRRRRRREEMKKKK.........",
    ".......KKKRRRRRRRRRRRRRRRRRRREMKKKK........",
    "......KKKRRRRPPPPPPPPRRRRRRRRREMMKKK.......",
    ".....KKKRRRRPPPPPPPPPRRRRRRRRRREMMKKK......",
    "....KKKRRRRPPPRRRRHHHHTTRRRRRRRREMMKK......",
    "....KKRRRRPPPRRRHHHHHHHHHHHRRRRRREMKKK.....",
    "...KKKRRRPPPRRHHHHHHJJJJHHHHHHRRREEMKKK....",
    "...KKRRRPPPRHHHHJJJJJJJHHHHHHHHRRREMMKK....",
    "..KKKRRPPPRHHHHJJJJJJJHHHHHHHHHHRREEMKKK...",
    "..KKRRPPPRHHHHJJJJJJJHHHHHHHHHHHHRREMMKK...",
    "..KKRRPPRFHHHJJJJJJJHHHHIHHHHHHHHFREEMKKK..",
    "..KKRRRRRHHHJJJJJJHHHHHIIIHHHHHHHHREEMMKK..",
    ".KKKRRRRHHHJJJJHHHHHHIIIIIIHHHHHHHHEEMMKK..",
    ".KKRRRRRHHJJHHHHHHHHIIIIIIIIHHHHHHHREMMKK..",
    ".KKRRRRRHHHHHHHHHIIIIIIIIIIIIHHHHHHREEMKKK.",
    ".KKRRRRFHHHHHIKKKIIIIIIIIIKKKIIHHHHFEEMMKK.",
    ".KKRRRRFHHHIIKKWWKIIIIIIIKKWWKIIIHHFEEMMKK.",
    ".KKRRRRFHIIIIKKWWKIIIIIIIKKWWKIIIIIFEEMMKK.",
    ".KKERRRFIIIIIKKKKKIIIIIIIKKKKKIIIIIFEEMMKK.",
    ".KKERRRFIIIIIKHHHKIIIIIIIKHHHKIIIIIFEEMMKK.",
    ".KKERRRRIIPPPPPKKIIIIIIIIIKKPPPPPIIEEEMMKK.",
    ".KKMRRRRFIPPPPPIIIIIIIIIIIIIPPPPPIFEEMMMKK.",
    ".KKKERRRFIPPPPPIIIIIIIIIIIIIPPPPPIFEEMMKKK.",
    "..KKERRRRFIIIIIIIIIMMMMMIIIIIIIIIFEEEMMKK..",
    "..KKEERRRFIIIIIIIIIIRRRIIIIIIIIIIFEEEMMKK..",
    "..KKMERRRRFIIIIIIIIIIIIIIIIIIIIIFEEEMMMKK..",
    "..KKKEERRRRFIIIIIIIIIIIIIIIIIIIFEEEEMMKKK..",
    "...KKMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...",
    "...KKKRRRRRRRRMMMMMMMMMMMMMMMMMMRRRRMKKK...",
    "...KKKRRRRRRRGGRMMMMIIIMMMGGRRRRRRRRMKKK...",
    "...KKMRRRRRRGGGGGGGYYYIIGGGGGRRRRRRRRMKKK..",
    "..KKKRRRRRRRGGGGGGHYYYIIHGGGGGGRRRRRRMMKK..",
    ".KKKMRRRRRRGGGGGGGHYYYIIHGGGGGGGRRRRRMMKKK.",
    ".KKMMRRRRRRRGGGGGGHHIIIHHGGGGGGRRRRRRRMMKK.",
    "KKKMMRRRRRRRRRGGGGGHHHHHGGGGGRRRRRRRRRMMKKK",
    "KKMMRRRRRRRRRRRGGGGRHHHRGGGGRRRRRRRRRRMMMKK",
    "KKMMRRRRRRRRRRRRRGRRRRRRRGRRRRRRRRRRRRRMMKK",
    "KKMIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIMKK",
    "KKMIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIMKK",
    "KKMMJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJMMKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const bottom = { x: 1, y: 39, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK.",
    "KKRJJTTTTTTTTTTTTTTTTGGGTTTTTTTTTTTTTTTTJJKKK",
    "KKRJJJJJJJJJJJJJJJJJGGGGGJJJJJJJJJJJJJJJJJMKK",
    "KKRRRRRRRRRRRRRRRRRGGYGGGGRRRRRRRRRRREEEEMMKK",
    "KKRRRRPPRRRRRRRRRGGGYYYGGGGGRRRRRRRRREEEEMMKK",
    "KKRRRRPPRRRRRRRRGGYYYYYYGGGGGRRRRRRRREEEEMMKK",
    "KKERRRPPPRVVVRRGGYYYYOOOGGGGGGRRUUUREEEEEMMKK",
    "KKKRRRRPPRUUUVGGYYYYOOHOOGGGGGGUUUUREEEEMMKKK",
    ".KKERRRPPRUUUUGGGYYOOIIHOOGGGGGUUUREEEEEMMKK.",
    ".KKERRRPPPRUUUGGGGYOHHHHHOGGGGGUUUREEEEEMKKK.",
    ".KKKERRRPPRUUUUGGGGOOHHHOOGGGGUUUREEEEEMMKK..",
    "..KKKERRPPRVVUUUGGGGOOHOOGGGGUUUUEEEEEMMKKK..",
    "...KKKEERRRRRRVVUGGGGOOOGGGGGUUUEEEEEMMKKK...",
    "....KKKEEERRRRRRRGGGGGGGGGGGGEEEEEEEMMKKK....",
    ".....KKKEEEERRRRRRGGGGGGGGGGEEEEEEEMMKKK.....",
    "......KKKEEEEEEERRRGGGREGGGEEEEEEEMMKKK......",
    ".......KKMMEEEEEEEEEEEEEEEEEEEEEMMMMKK.......",
    ".......KKMMMMMEEEEEEEEEEEEEEEMMMMMMMKK.......",
    ".......KKKMMMIIIIIIIIIIIIIIIIIIIIMMKKK.......",
    "........KKKMMMMMMMMMMMMMMMMMMMMMMMKKK........",
    ".........KKKMMMMMMMMMMMMMMMMMMMMMKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const small = { x: 8, y: 27, rows: [
    "............KKKKKK.............",
    ".........KKKUUUUUVKKK..........",
    ".......KKUUUUUUUUUUUVKK........",
    "......KUUUUUUUUUUUUUUUVKK......",
    ".....KUUUUUUUFFFFFUUUUUVVK.....",
    "....KUUUUUJJJJJJJJFFUUUUVVK....",
    "...KUUUUUJJJJJJJJJJJFFUUUVVK...",
    "..KUUUUUJJJJJJJJJJJJJIFUUUVK...",
    "..KUUUUFJJJJJJJJJIJJJJJFUUVVK..",
    ".KUUUUUJJJJJJJJIIIIIJJJJUUUVK..",
    ".KUUUUJJJJKKIIIIIIIKKIIIFUUVVK.",
    ".KUUUUFIIKKWKIIIIIKKWKIIFUUVVK.",
    "KUUUUFIIIKKWKIIIIIKKWKIIIFUUVK.",
    "KUUUUFIIIKKKKIIIIIKKKKIIIFUUVVK",
    "KUUUUFIIIIKKIIIIIIIKKIIIIFUUVVK",
    "KUUUUFIIIIIIIIIIIIIIIIIIIFUUVVK",
    "KUUUUFIIIIIIIIIIIIIIIIIIIFUUVVK",
    "KVUUUUFIIIIIIIIIIIIIIIIIFUUVVVK",
    ".KUUUUFIIIIIIIIIIIIIIIIIFUUVVK.",
    ".KUUUUUFIIIIIIIIIIIIIIIFUUUVVK.",
    ".KVUUUUFIIIIIIIIIIIIIIIFUUVVVK.",
    "..KUUUUUFIIIIIIIIIIIIIFUUUVVK..",
    "..KVUUUUUFFIIIIIIIIIFFUUUVVVK..",
    "...KVUUUUUUFFIIIIIFFUUUUVVVK...",
    "...KVVUUUUUUUFFFFFUUUUUVVVVK...",
    "....KVVUUUUUUUUUUUUUUUVVVVK....",
    ".....KVVVUUUUUUUUUUUVVVVVK.....",
    "......KKVVVVUUUUUVVVVVVKK......",
    "........KKVVVVVVVVVVVKK........",
    "..........KKKVVVVVKKK..........",
    ".............KKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 27, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const open = pulse(t, 12, 30, 39, 58);
    paint(small, 0, -3);
    paint(top, 0, -Math.round(16 * open));
    paint(bottom);
    return canvas;
  };
})();
return nestingdoll_16bit;
},
function(){
const ringtoss_16bit = (() => {
  // 輪投げ　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", M: "#881636", R: "#f52d46",
    P: "#ff9992", H: "#6f2e28", J: "#ac5529", O: "#cc722c",
    T: "#f5a047", I: "#ffd587"
  };

  const stand = { x: -1, y: 31, rows: [
    "....................KKKKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKIIIIIIIIIIIKKKKKKKKKKKK.........",
    ".......KKKKKKKIIIIIIIITTTTTTTTTIIIIIIIIKKKKKKK.......",
    ".....KKKKKIIIIIITTTTTTTTTTTTTTTTTTTTTIIIIIIKKKKK.....",
    "....KKKKIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTIIIIIKKKK....",
    "...KKKIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIIIIKKK...",
    "..KKKIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIIIKKK..",
    ".KKKIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIIIKKK.",
    "KKKTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIIITKKK",
    "KKTTIIIOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOIIITTKK",
    "KKTTTIIIOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOIIITTTKK",
    "KKTTTTIIOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOIITTTTKK",
    "KKHTTTTTIIOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOIITTTTTHKK",
    "KKHHTTTIITIIOOOOTTTTTTTTTTTTTTTTTTTTTOOOOIITTTTTTHHKK",
    "KKHHHTTTTIIITTIOOOOOOOTTTTTTTTTOOOOOOOITTTTTTTTTHHHKK",
    "KKKHHHTTTTTTIIITTTTTTOOOOOOOOOOOTTTTTTTTTTTTTTTHHHKKK",
    ".KKKHHHHTTTTTTTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHKKK.",
    "..KKKHHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHHHKKK..",
    "...KKKHHHHHHHHTTTTTJJJJJJJJJJJJJJJJJJJJJHHHHHHHKKK...",
    "....KKKKHTTTTTTTTTTHHTTTTTTTTTTTHHHHHHHHHHHHHKKKK....",
    ".....KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK.....",
    ".......KKKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK.......",
    "..........KKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "....................KKKKKKKKKKKKK...................."
  ] };

  const pole = { x: 17, y: -1, rows: [
    ".......KKK.......",
    "....KKKJJJKK.....",
    "...KOOOOOOOJK....",
    "...KOTIITTOJJK...",
    "..KOOTIITTOOJK...",
    "..KOOTTTTTOOJHK..",
    "..KOOOOOOOOOJHK..",
    "..KHOOOOOOOJJHK..",
    "...KOOOOOOOJHK...",
    "...KHHHJJJHHHK...",
    "...KOHHHHHHHHK...",
    "...KOIIHHHOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOIITTOOOHK...",
    "...KOTTTTOOOHK...",
    "...KOTTTTOOOHK...",
    "...KOTTTTOOOHK...",
    "...KOTTTTOOOHK...",
    "...KHTTTTOOHHK...",
    "..KJHTTTTOHHHJK..",
    ".KJJJHHOOHHHJJJK.",
    "KJJJJJHHHHHJJJJJK",
    ".KJJJJJHHHJJJJJK.",
    "..KJJJJJJJJJJJK..",
    "...KKKJJJJJKKK...",
    "......KKKKK......"
  ] };

  const ringback = { x: 2, y: -12, rows: [
    "................KKKKKKKKKKKKKKK................",
    "...........KKKKKMRRRRRRRRRRRRRMKKKKK...........",
    "........KKKMRRRRRPPPPPPPPRRRRRRRRRRMKKK........",
    "......KKMRRRPPPPPRRRRRRRRRRRRRRRRRRRRRMKK......",
    ".....KMRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRMK.....",
    "....KMRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK....",
    "...KMRPPRRRRRRRRRMMMMMMMMMMMMMRRRRRRRRRRRRMK...",
    "..KMRPPRRRRRRMMMMMMMMMMMMMMMMMMMMMRRRRRRRRRMK..",
    ".KMRPPRRRRMMMMMMMMKKKKKKKKKKKMMMMMMMMRRRRRRRMK.",
    "KMRRPRRRMMMMMMKKKK...........KKKKMMMMMMRRRRRRMK",
    "KMRRRRRMMMMKKK...................KKKMMMMRRRRRMK",
    "KMRRRRRMMKK.........................KKMMRRRRRMK",
    "KMMRRRMMK.............................KMMRRRMMK",
    "KMMMRMMMK.............................KMMMRMMMK",
    ".KMMMMMK...............................KMMMMMK.",
    "..KMMMK.................................KMMMK..",
    "...KKK...................................KKK..."
  ] };

  const ringfront = { x: 2, y: -3, rows: [
    "...MRM...................................MRM...",
    "..MRRRM.................................MRRRM..",
    "KMRRPRRMK.............................KMRRRRRMK",
    "KMRRPPRMK.............................KMRRRRRMK",
    "KMRRRPPRMKK.........................KKMRRRRRRMK",
    "KMMRRRPPRRMKKK...................KKKMRRRRRRRMMK",
    "KMMMRRRPWWRRRMKKKK...........KKKKMRRRRRRRRRMMMK",
    ".KMMMRRRRWWWWRRRRMKKKKKKKKKKKMRRRRRRRRRRRRMMMK.",
    "..KMMMRRRRRRWPPPPRRRRRRRRRRRRRRRRRRRRRRRRMMMK..",
    "...KMMMRRRRRRRRRPPPPPRRRRRRRRRRRRRRRRRRRMMMK...",
    "....KMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMK....",
    ".....KMMMMMMRRRRRRRRRRRRRRRRRRRRRRRMMMMMMK.....",
    "......KKMMMMMMMMMRRRRRRRRRRRRRMMMMMMMMMKK......",
    "........KKKMMMMMMMMMMMMMMMMMMMMMMMMMKKK........",
    "...........KKKKKMMMMMMMMMMMMMMMKKKKK...........",
    "................KKKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const drop = pulse(t, 5, 29, 44, 61);
    const bounce = 3 * pulse(t, 29, 32, 33, 37);
    const y = 7 + Math.round(33 * drop * drop - bounce);
    const spin = t * Math.PI / 11;
    const s = 1 - .89 * drop;
    const x = Math.round(4 * Math.cos(spin) * s);
    const angle = .27 * Math.sin(spin) * s;
    paint(stand);
    tilt(ringback, 25, 0, angle, x, y);
    paint(pole);
    tilt(ringfront, 25, 0, angle, x, y);
    return canvas;
  };
})();
return ringtoss_16bit;
},
function(){
const tuba_16bit = (() => {
  // チューバ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#3a1b26", W: "#fffcf5", H: "#823410", J: "#aa4b0f",
    O: "#d17308", G: "#ffbc15", Y: "#fff37a", I: "#ffdb64"
  };

  const horn = { x: 0, y: 1, rows: [
    "......................................KKKKKKKKKK............",
    "..................................KKKKYYGGGGGGGGKKKKK.......",
    "................................KKGGYYGGGGGGGGGGGGGGGKK.....",
    "..............................KKGYYYGGGGOOOOOOOGGGGGGGGKK...",
    "...........KKKKKKK...........KGYYGGOOOOOOOOOOOOOOOOOGGGGGK..",
    "..........KHJJJJJHK.........KGGGGOOOOOOOJJJJJJJOOOOOOOGGGGK.",
    ".........KHIIIGGGGHK.......KGGGGOOOJJJJJJJJJJJJJJJJJOOOGGGGK",
    ".........KHJOOOOJJHK.......KGGGOOOJJJJJJHHHHHHHJJJJJJOOOGGGK",
    ".........KHHJJJJJHHK.......KGGGGOJJJJHHHHHHHHHHHHHJJJJOGGGGK",
    "..........KHHHHHHHK........KHGGGGOJJHHHHHHHHHHHHHHHJJIIGGGHK",
    "..........KKYGOOHKKKKKKKKKKKKHGGGGGJJHHHHHHHHHHHHHJIIGGGGHK.",
    "..........KKHYYOOOKKKKKKKKKKKKHHGGWWWWWGHHHHHHHGGIIGGGGHHK..",
    "..........KKHOGYYYYYYYYYYYYYOOOKHHGGGGGGGYYYYYYYYYGGGHHKK...",
    ".........KKKKHOOGGGGGGGGGGGGYOOOGGHHHHHGGGGGGGGGHHHHHHK.....",
    ".......KKKGGKKHHOOOOOOOOOOOOOYOOGGYYYYYHHHHHHHHHOOOHHK......",
    ".....KKKGGGGGKKHHHHHHHHHHHHHHOYOHGYYYYYYGGGGGIOOOOHHK.......",
    "....KKGGGGYYYYKKKHHHHHHHHHHHHHYGHGYYYYYGGGGGIOOOOHHK........",
    "...KKGGGYYGGGGGGKKKKKKKKKKKKKKYGHGYYYYYGGGGGIOOOOHK.........",
    "...KGGYYGGGGGGGGGGGGGGGGGGGGGKYGHGYYYYGGGGGIOOOOHK..........",
    "..KKGGYGGGGGGKKKKKKKKKKKKKKKKKYGHGYYYYGGGGOIOOOHK...........",
    "..KGGYGGGGGGKYYYYYYYYYYYYYGGOKYGOOYYYGGGGGIOOOOHK...........",
    ".KKGGYGGGGGGKGGGGGGGGGGGGGYGGKYGOHYYYGGGGGOOOOHK............",
    ".KGGYGGGGGOOKGGGGGGGGGGGGGGYYKYGOHYYYGGGGOOOOOHK............",
    "KKGGYGGGGKKKKHHHHHHHHHHHHHGGGKYGOHYYYGGGGOOOOOK.............",
    "KKGGYGGGKYGGOKHHHHHHHHHHHHHHHHYGOHYYYGGGGOOOOHK.............",
    "KKGGYGGGKYGGOHYYOOHHYYOOHHYYOOHGOHYYYGGGGOOOOKK.............",
    "KKGGYGGGKYGGOHYYOOHHYYOOHHYYOOHGOHYYYGGGGOOOOKK.............",
    "KKGGYGGGKYGGOHYYOOHHYYOOHHYYOOHGOHYYYGGGOOOOHKK.............",
    "KKGGYGGGKYGHGHYYOOHHYYOOHHYYOOHGHGYYYGGGOOOOHKK.............",
    "KKGGYGGGKYGHGHYYOOHHYYOOHHYYOOHGHGYYYGGGOOOOHKK.............",
    "KKGGYGGGKYGHYHYYOOHHYYOOHHYYOOHYHGYYYGGGOOOHHKK.............",
    "KKGGYGGGKYGHHHYYOOHHYYOOHHYYOOHHHGYYYGGOOOOHKK..............",
    "KKGGYGGGKYGHHHYYOOHHYYOOHHYYOOHHHGGGGGGOOOOHKK..............",
    "KKGGYGGGKYGHHHHHHHHHHHHHHHHHHHHHHGGGGGGOOOHHKK..............",
    "KKGGYGGGKYGGOHHHHHHHHHHHHHHHHHHHHOOOOOOOOOHHKK..............",
    "KKGGYGGGKYGGOHYYOOHHYYOOHHYYOOHHHOOOOOHHHHHHKK..............",
    "KKGGYGGGKYGGOHGGGGHHGGGGHHGGGGHHHHHHHHHHHHHHKK..............",
    "KKGGYGGGKYGGOHOOOOHHOOOOHHOOOOHGOOKGGYGGGGOHKK..............",
    "KKGGYGGGKYGGOOHHHHGOHHHHOOHHHHGGOOKGYGGGGGOHKK..............",
    "KKGGYGGGKYGGOOKKKHYYYYOGOOHKKYGGOOKGYGGGGGOHKK..............",
    "KKGGYGGGKGYGGOKKKHOGGGGOOOHKKYGGOOKGYGGGGOOHKK..............",
    "KKGGYGGGKGYGGOOKKKHOOOOOOHKKYGGGOOKGYGGGGOHKK...............",
    "KKGGYGGGKHGYGGOKKKKHHHHHHKKYGGGGOHKGYGGGGOHKK...............",
    "KKGGYGGGKKGYGGOOKKKKHHHHKKYGGGGOHHKGYGGGGOHKK...............",
    "KKGGYGGGGKHGYYGGOKKKKKKKKYGGGGOHHKKGYGGGGOHKK...............",
    "KKGGGYGGGKKGGGYYYGGOKKYYYGGGGOHHKKGYGGGGGOHKK...............",
    "KKGGGYGGGGKHGGGGGYYYYYGGGGGGOHHKKGGYGGGGGOHKK...............",
    "KKHGGYGGGGKKHHGGGGGGGGGGGGGOHHKKGGYGGGGGOOHKK...............",
    ".KKGGGYGGGGKKHHHHGGGGGGGOHHHHKKGGYGGGGGGOHKK................",
    ".KKGGGGYYGGGKKKHHHHHHHHHHHHHKKGGYGGGGGGOOHKK................",
    ".KKHGGGGGYGGGGKKKKHHHHHHHKKKKGYYGGGGGGOOHKK.................",
    "..KKHGGGGGYYYGGGGKKKKKKKKKGGYYGGGGGGGOOHKKK.................",
    "..KKKHGGGGGGGYYYYYYYYYYYYYYYGGGGGGGGOOHKKK..................",
    "...KKKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKKK...................",
    "....KKKHHGGGGGGGGGGGGGGGGGGGGGGGGGOOHKKK....................",
    ".....KKKHHGGGGGGGGGGGGGGGGGGGGGGOOHHKKK.....................",
    "......KKKKHHHGGGGGGGGGGGGGGGGGOOHHHKKK......................",
    "........KKKHHHHHHHHHHHHHHHHHHHHHHKKKK.......................",
    ".........KKKKKHHHHHHHHHHHHHHHHHKKKK.........................",
    "...........KKKKKKKKKKKKKKKKKKKKKK...........................",
    "..............KKKKKKKKKKKKKKKKK............................."
  ] };

  const valve = { x: -1, y: -2, rows: [
    "..KKKK..",
    ".KHJJHK.",
    "KHYYYYHK",
    "KHHJJHHK",
    ".KHHHHK.",
    ".KHGGHK.",
    ".KHGGHK.",
    ".KHGGHK.",
    ".KHGGHK.",
    ".KHGGHK.",
    ".KHGGHK.",
    "..KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 7, 1, 1);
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
    const t = frame % 54;
    paint(horn);
    for (let i = 0; i < 3; i++) {
      const k = (t + 54 - i * 13) % 54;
      const press = Math.round(3 * pulse(k, 5, 9, 14, 18));
      paint(valve, 13 + i * 6, 19 + press);
    }
    if (t > 24 && t < 45) {
      const a = (t - 24) * Math.PI / 20;
      const x = 21 - Math.round(17 * Math.cos(a));
      const y = 46 + Math.round(8 * Math.sin(a));
      shine(x, y, t % 5 === 0 ? 2 : 1);
    }
    return canvas;
  };
})();
return tuba_16bit;
},
function(){
const cello_16bit = (() => {
  // チェロ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#392335", B: "#565576", S: "#876576",
    A: "#afc3e2", H: "#672027", J: "#91311e", O: "#c24c1d",
    T: "#ec7927", I: "#ffc469", w: "#ccaa83"
  };

  const cello = { x: -1, y: -2, rows: [
    "....................KKKKK....................",
    "...................KKKKKKK...................",
    ".................KKKKOOOKKK..................",
    "................KKKKOOOOOKKK.................",
    "................KKHOOTTTOOKKK................",
    "................KKOOOTTTOOOKK................",
    "..............KKKKOOJJJJJOOKK................",
    ".............KKKKKOOOJJJOOOKKKK..............",
    "............KKKBKKKODDDDDOHKKKKK.............",
    "...........KKKBBBKHHDDDDDHHKKBKKK............",
    "...........KKBBBBBDDBBDDDDDDBBBKKK...........",
    "...........KKKBBBDDDBBDDDDDBBBBBKK...........",
    "............KKKBKKHHBBDDDHKKBBBKKK...........",
    "............KKKBKHHHBBDDDHKKKBKKK............",
    "...........KKKBBBHHHBBDDDHKKKBKKK............",
    "...........KKBBBBBDDBBDDDDDDBBBKKK...........",
    "...........KKKBBBDDDBBDDDDDBBBBBKK...........",
    "............KKKBKKHDBBDDDDKKBBBKKK...........",
    ".............KKKKKHDBBDDDDKKKBKKK............",
    "..............KKKKHDBBDDDDKKKKKK.............",
    "................KKHDBBDDDDKKKKK..............",
    "................KKKDBBDDDDKK.................",
    ".................KKDBBDDDDKK.................",
    "..............KKKKKDBBDDDDKKKKK..............",
    "..........KKKKKKKKHDBBDDDDHKKKKKKKK..........",
    ".........KKKKKKHHHHDBBDDDDHHHHKKKKKK.........",
    "........KKKHJJJJJJJDBBDDDDJJJJJJHHKKK........",
    ".......KKKHJOOIIOOODBBDDDDOOOOOJJHHKKK.......",
    "......KKKHJOIIIITTTDBBDDDDOOOOOOJJHHKKK......",
    ".....KKKHJIIIIITTTTDBBDDDDOOOOOOOJJHHKKK.....",
    ".....KKHJIIIIOOOOOODBBDDDDOOOOOOOOJJHHKK.....",
    "....KKKHJIITTOOOOOODBBDDDDOOOOOOOOJJHHKKK....",
    "....KKHJOTTTOOOOOOODBBDDDDOOOOOOOOOJJHHKK....",
    "....KKHJOTTTOOOOOOODBBDDDDOOOOOOOOTJJHHKK....",
    "....KKHJOTTTOOOOOODDBBDDDDDOOOOOOOTJJHHKK....",
    "....KKKHJOTTTOOOOODDBBDDDDDOOOOOOTJJHHKKK....",
    ".....KKHJOTTTOOOOODDBBDDDDDOOOOOOTJJHHKK.....",
    ".....KKKKHJOTTTOOODDDDDDDDDOOOOTJJHHKKKK.....",
    "......KKKKHJOTTTOODDDDDDDDDOOOTJJHHKKKK......",
    "........KKKHJOTTKODDDDDDDDDOKTJJHHKKK........",
    ".........KKHJOTKKKDDDDDDDDDKKKJJHHKK.........",
    "........KKKHJOTKKODDDDDDDDDOKKJJHHKKK........",
    "......KKKKHJOTTKOODDDDDDDDDOOKTJJHHKKKK......",
    ".....KKKKHJOTTTKOOOOOOOOOOOOOKOTJJHHKKKK.....",
    "....KKKHJOTTTOKKKOOOOOOOOOOOKKKOOTJJHHKKK....",
    "...KKKHJOTTTOOKOOOOOOOOOOOOOOOKOOOTJJHHKKK...",
    "..KKKHJOTTTTOOKOOOOOOOOOOOOOOOKOOOOTJJHHKKK..",
    ".KKKHJOTTTTOOKKOOIIIIIIIIIIIOOKKOOOOTJJHHKKK.",
    "KKKHJOTTTTOOKKKOIIIIIIIIIIIIIOKKKOOOOTJJHHKKK",
    "KKHJOTTTTOOOOKOOITTTTTTTTTTTIOOKOOOOOOTJJHHKK",
    "KKHJOTTTOOOOOOOOOTTTTTTTTTTTOOOOOOOOOOTJJHHKK",
    "KKHJOTTIOOOOOOOOOOKKKKKKKKKOOOOOOOOOOOTJJHHKK",
    "KKHJOTTIOOOOOOOOOOKKKKKKKKKOOOOOOOOOOOTJJHHKK",
    "KKKHJOTITOOOOOOOOOOBKKKKKKOOOOOOOOOOOTJJHHKKK",
    ".KKHJOTTTOOOOOOOOOOBKKKKKKOOOOOOOOOOOTJJHHKK.",
    ".KKKHJOTTTOOOOOOOOOKBKKKKKOOOOOOOOOOTJJHHKKK.",
    "..KKKHJOTTTOOOOOOOOKBKKKKKOOOOOOOOOTJJHHKKK..",
    "...KKKHJOTTTOOOOOOOOKBKKKOOOOOOOOOOJJHHKKK...",
    "....KKKHJOOTTOOOOOOOKBKKKOOOOOOOOOJJHHKKK....",
    ".....KKKKHJJJTTJJJJJKKBKKJJJJJJJJJHHKKKK.....",
    "......KKKKKHJJJTTJJJKKBKKJJJJJJJHHKKKKK......",
    "........KKKKKKHHHHHHHKKKHHHHHHHKKKKKK........",
    "..........KKKKKKKHHHHKKKHHHHKKKKKKK..........",
    ".............KKKKKKKKABBKKKKKKKK.............",
    "................KKKKKABBKKKKK................",
    "...................KKABBKK...................",
    "...................KKABBKK...................",
    "...................KKABBKK...................",
    "...................KKABBKK...................",
    "..................KKKABBKKK..................",
    "..................KKDDDDDKK..................",
    "..................KKDDDDDKK..................",
    "..................KKDDDDDKK..................",
    "..................KKKKKKKKK..................",
    "...................KKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(cello);
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 2;
      const k = (t + 60 - 15 * i) % 60;
      const vibration = k < 11 ? (1 - k / 11) * Math.sin(k * 2.56) : 0;
      for (let j = 0; j <= 41; j++) {
        const shift = Math.round(1.25 * vibration * Math.sin(j * Math.PI / 41));
        const y = 9 + j;
        dot(x + shift, y, i === 0 || i === 3 ? "S" : i === 1 ? "I" : "w");
      }
      if (k >= 1 && k < 8) {
        const u = i % 2 ? 31 : 9;
        span(u, 29 + k, 2, "T");
      }
    }
    return canvas;
  };
})();
return cello_16bit;
},
function(){
const melodica_16bit = (() => {
  // 鍵盤ハーモニカ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181629", D: "#29253d", B: "#535277", S: "#8086a2",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", Q: "#15528c",
    Z: "#1286c2", X: "#4ad7f4"
  };

  const casebody = { x: -2, y: -1, rows: [
    "....................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..................KKKXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZKKK....",
    ".................KKKXCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCXXXZKKK...",
    "................KKKCCXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZKKK..",
    "...............KKKCXXZZZZZZZZZZZZZZZZZZZZZZZXXXXXXQQQXXQQQQQQQQXXXXZKKK.",
    "..............KKKXXXXZZZZZZZZZZZZZZZZZZZZZZZXXXXXXQQQXXQQQQQQQQXXXXXZKKK",
    "..............KKZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZKK",
    "..............KKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "..............KKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "..............KKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "..............KKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "..............KKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "...KKKKKKKKKKKKKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    ".KKKKKKKKKKKKKKKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKKKSSSSSSSSSSDDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKSSSSSWWAAAAADDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKCCCCCCAAAAAADDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKCCCCCCAAAAAADDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKSSSSSAAAAAAADDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKSSSSSAAAAAAADDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKSSSSSSSSSSSSDDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "KKKKBBBBBBBBBBDDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    ".KKKKKKKKKKKKKDDZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "...KKKKKKKKKKKKKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    ".............KKKZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZKK",
    "..............KKZZXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXZZZKK",
    "..............KKZZZQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZZKK",
    "..............KKQZZQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZQKK",
    "..............KKQQZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZQQKK",
    "..............KKKQQCCCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKKK",
    "...............KKKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKKK.",
    "................KKKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKKK..",
    ".................KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK...",
    "..................KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK....",
    "...................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const white = { x: 0, y: 8, rows: [
    "BBBBB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "WWWCB",
    "AAAAB",
    "AAAAB",
    "BBBBB"
  ] };

  const black = { x: 0, y: 7, rows: [
    ".KK.",
    "DDDK",
    "SSDK",
    "SSDK",
    "BBDK",
    "BBDK",
    "BBDK",
    "BBDK",
    "BBDK",
    "BBDK",
    "DDDK",
    "KKKK",
    ".KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 28, 1, 1);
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
    const t = frame % 54;
    paint(casebody);
    const step = [0, 2, 5, 4, 6, 8][Math.floor(t / 9)];
    const hit = pulse(t % 9, 0, 2, 5, 8);
    for (let i = 0; i < 9; i++) {
      const travel = i === step && step !== 5 ? Math.round(hit * 2) : 0;
      paint(white, 18 + i * 5, travel);
      if (travel > 0) span(18 + i * 5, 12, 4, "A");
    }
    for (const i of [0, 1, 3, 4, 5, 7]) {
      const travel = step === 5 && i === 4 ? Math.round(hit * 2) : 0;
      paint(black, 21 + i * 5, travel);
    }
    return canvas;
  };
})();
return melodica_16bit;
}
]);
