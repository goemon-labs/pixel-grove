window.pixelBatch("51-16bit",[
function(){
const smith_16bit = (() => {
  // 鍛冶職人　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", s: "#f39964", t: "#ffdab3",
    o: "#ff6b22"
  };

  const apron = { x: -1, y: 22, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKKKKBBBBBBBBBBBBBBBBBBBKKK......",
    ".....KKKKKBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "....KKKKBBBCCBBBBBBBBBBBBBjjjBBBBKK.....",
    "...KKKBCCCCCCCBBBBBBBBjjjjjjjBBBBKKK....",
    "...KKCCCCCCCCCBBBjjjjjjjjjjjjjBBBBKKK...",
    "..KKKCCCCCCCCCjjHHHHHHHHHHHjjjBBBBBKKK..",
    "..KKCCCCCCCCCCjjHHHHHHHHHHHjjjBBBBBBKK..",
    ".KKKCCCCCCCCCCjjHJHHHHHHHHHHjjBBBBBBKKK.",
    ".KKCCCCCCCCCCjjHHJJHHHHHHHHHjjjBBBBBBKKK",
    "KKKCCCCCCCCCCjjHJJJHHHHHHHHHjjjBBBBBBBKK",
    "KKCCCsssssssCjjHJJJJHHHHHHHHjjjBBBBBBKKK",
    "KKCCtttttttssjjHJJJJHHHHHHHHHjjBBBBBKKK.",
    "KKKstttttttsjjjjjjjjjYYYYOOjjjjjBBKKKK..",
    "KKBstttttttsjjjjjjjjjYjjjjOjjjjjBKKKK...",
    "KKBsjjjjjjjjjjjjjjjjjOjjjjOjjjjjKKK.....",
    "KKKjJJTTTTTJjjjjjjjjjOOOOOOjjjjjKKK.....",
    ".KKjJJJJJJJjjjJJJJJHHHHHHHHHHHjjjKK.....",
    ".KKjJJJJJJJjjjJJGGJHHHHHHHHGGHjjjKK.....",
    ".KKjJJJJJJJjjjJJGGJHHHHHHHHGGHjjjKK.....",
    ".KKKjjjjjjjjjJJJJJJHHHHHHHHHHHHjjKKK....",
    "..KKKDDDDDjjjJJJJJJHHHHHHHHHHHHjjjKK....",
    "...KKDDDDDjjjHHHHHHHHHHHHHHHHHHjjjKK....",
    "...KKDDDDDjjjjjjjjjjjjjjjjjjjjjjjKKK....",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.....",
    "..KKjHHHOOOOOjjjjjjjjjjjjjjjjjjKKK......",
    "..KKjHHHHHHHHjjjKKKjHHHHHHHHjjjKK.......",
    "..KKjHHHHHHHHjjjKKKjHHHHHHHHjjjKK.......",
    "..KKjjjjjjjjjjjjKKKjjjjjjjjjjjjKK.......",
    "..KKKjjjjjjjjjjKKKKKjjjjjjjjjjKKK.......",
    "...KKKKKKKKKKKKKK.KKKKKKKKKKKKKK........",
    "....KKKKKKKKKKKK...KKKKKKKKKKKK........."
  ] };

  const beard = { x: -2, y: -2, rows: [
    "....................KKK..............",
    "..........KKKKKKKKKKKKKKK............",
    ".........KKKKKKKKKKKKDKKKKKKKKKK.....",
    "........KKKDKDDDDDDDDDDDKKKKKKKKK....",
    ".......KKKKDDDDDDDDDDBBDDDKKDDDKK....",
    "..KKKKKKKDDDDDDDDBBBBBDDDDDDDDDKK....",
    ".KKKKKKKDDDDBBBBBBBBBDDDDDDDDDDKK....",
    ".KKDDKKDDDDBBBBBBBBBBDDDDDDDDDDKK....",
    ".KKDDDDDDDBBBBBRRRRRRRRRRDDDDDDKKK...",
    ".KKDDDDRRRRRRRPPPPPRRRRRRRRRRRRRKKK..",
    ".KKRRRRRRPPPPPPPPPPRRRRRRRRRRRRRRKK..",
    ".KKRRRRRRPPPPPPRRRRRRRRRRRRRRRRRRKKK.",
    ".KKRRRRRRRRRRRRRRRRMMMMMMMMRRRRRRRKK.",
    ".KKKRRRRRRRRRRRMMMMMMMMMMMMMMMMMMMKKK",
    ".KKKRRRERRRMMMMMMMMMttttttttMMMMMMMKK",
    ".KKKRREEEEMMMMMMKKKKKKttttttttKKKKKKK",
    ".KKKDEEEEEMMssstttKKKKKKttttKKKKKtKKK",
    ".KKKDEEEEEDssstttttttKKKttttKKKttttKK",
    ".KKKRRREEEDsssttttKWWKtttttttKWWtttKK",
    "KKKERRREEKKsssttttKWWKtttttttKWWtttKK",
    "KKEERRREEKKKKKttttKKKKtttttttKKKtttKK",
    "KKEERRREEKKKKKKtttKKKKtsttttsKKKtttKK",
    "KKEERRREEKKKKKPPPPKKKKtsttttsKttttKKK",
    "KKEEEEEEDKKKKKPPPPttttKsttttsKKKKtKK.",
    "KKKEEEEKDKKKKKKKKttKKKKssssssKKKKKKKK",
    ".KKEEEKKKDKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKEEKKKKKKKKDDKKKKKKKKKKKKKKKDDKKKKK",
    ".KKEKKKKKKKKKKDDDKKKKDDDKKKDDDDDKKKKK",
    ".KKKKKKKKKKKKKKDDDDDDDDDKDDDDDDKKKKK.",
    "..KKK.KKKKKKKKKDDDDDDDDDKDDDDDDKKKKK.",
    ".......KKKKKKKKKDDDDDDDKKDDDDDKKKKKK.",
    "........KKKKKKKKKDDKDDDKKKDDDDKKKKKK.",
    "..........KKKKKKKKKKKKDKKKDDDKKKKKK..",
    "............KKKKKKKKKKKKKKDKKKKKKKK..",
    ".............KKKKKKKKKKKKKKKKKKKKK...",
    "..............KKKKKKKKKKKKKKKKKKK....",
    "................KKKKKKKKKKKKKKK......",
    "..................KKKKKKK.KKK........",
    "....................KKK.............."
  ] };

  const anvil = { x: 28, y: 34, rows: [
    ".........KKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKK......",
    ".......KKKEEooooYYYYYYoKKK.....",
    ".KKKKKKKKEEEoooooooooooEKKKKKK.",
    "KKKKKKKKKKEEEEEEEEEEEEEKKKKKKKK",
    "KKAAWWWWWWWWWWWAAAAAAAAAAAAADKK",
    "KKAAAAAAAAAAAAAAAAAAAAAAAAAAKKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    "KKDDBBBBBBBBBBBBBBBBBBBBBDDKKK.",
    "KKDDDBBBBBBBBBBBBBBBBBBDDDKKK..",
    "KKKKDDDDDDDDDDDDDDDDDDDDKKKK...",
    ".KKKKKDDSSSSSDDDDDDDDDKKKKK....",
    "...KKKKDSSSSSDDDDDDDDKKKK......",
    "....KKKSSSSSSDDDDDDDKKK........",
    "..KKKKKSSSSSSDDDDDDDKKK........",
    ".KKKKDDSSSSSSSDDDDDDKKKKK......",
    "KKKDDDSSSSSSSSSSSDDDDDKKKK.....",
    "KKDDBBBBBBBBBBBBBBBBBDDDKK.....",
    "KKDDBBBBBBBBBBBBBBBBBDDDKK.....",
    "KKDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".KKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const hammer = { x: 26, y: 21, rows: [
    "................KKKKKKKKKKK...",
    "...............KKKKKKKKKKKKK..",
    "..............KKKDDDDDDDDDKKK.",
    ".............KKKCCCCCCCCCBDKKK",
    ".............KKBCCCCCCCCCBBDKK",
    ".............KKBSSSSDDDSSBBDKK",
    ".KKKKKKKKKKKKKKBSSSSOODSSBBDKK",
    "KKKKKKKKKKKKKKKBSSSSOODSSBBDKK",
    "KKHHTTTTTTTTTTTBSSSSOODSSBBDKK",
    "KKHHTTTTTTTTTTTBBBBBOODBBBBDKK",
    "KKHHHHHHHHHHHHHBBBBBDDDBBBBDKK",
    "KKHHHHHHHHHHHHHDAWWWWWAAAAADKK",
    "KKKKKKKKKKKKKKKKAAAAAAAAAAAKKK",
    ".KKKKKKKKKKKKKKKKDDDDDDDDDKKK.",
    "...............KKKKKKKKKKKKK..",
    "................KKKKKKKKKKK..."
  ] };

  const fist = { x: 27, y: 28, rows: [
    "...KKKKK...",
    "..KTTTTTK..",
    ".KJTTTTTJK.",
    "KjJJJJJJJjK",
    "KjJJHHHHHjK",
    "KjJJJJJJJjK",
    "KjjJJJJJjjK",
    ".KjjjjjjjK.",
    "..KjjjjjK..",
    "...KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const swing = [0,0,0.08,0.24,0.46,0.72,0.94,1.08,1.12,1.14,1.05,0.8,0.43,0,0.12,0.17,0.09][t] || 0;
    paint(apron);
    paint(beard, 0, t === 13 || t === 14 ? 1 : 0);
    paint(anvil);
    tilt(hammer, 32, 31, -swing);
    paint(fist, 0, -Math.round(swing));
    const age = t - 13;
    if (age >= 0 && age < 7) {
      for (const [vx, vy] of [[2, -2], [1, -3], [-2, -2], [-1, -4]]) {
        const x = 47 + vx * age;
        const y = 35 + vy * age + Math.floor(age * age / 4);
        disk(x, y, age < 4 ? 1 : 0, "o");
        dot(x, y, "Y");
      }
    }
    return canvas;
  };
})();
return smith_16bit;
},
function(){
const chestling_16bit = (() => {
  // かみつき宝箱　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const jaws = { x: -1, y: 13, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKK...",
    "..KKKjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKK..",
    ".KKjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKK..",
    ".KKjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKK..",
    ".KKjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKK..",
    ".KKjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKK..",
    ".KKjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjKK..",
    ".KKjjjjjjjjjjjKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKjKK..",
    ".KKjjjjjjjjjjjKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKjKK..",
    ".KKjjjjjjjjjjjKKKKMCMMMMMMCMMMMMMCMMMMMMCMMMMMMCKjKKK.",
    "KKKjjjjjjjjjjjKKKKMWCMMMMMWCMMMMMWCMMMMMWCMMMMMWCjKKKK",
    "KKHHHHHHHjjjHHHHHHHWCEEEECWCEEEECWCEEEECWCEEEHHHHHHHKK",
    "KKHOOOOOHHHHHOOGGYYYYYYYYYYjjjjjjjjjjGGGGGGGGGGGGOOHKK",
    "KKHOGGGOHjjjHOOGGGGGGGGGGGjjYYYYYYYYjjGGGGGGGGGGGOOHKK",
    "KKHOGGGOHHHHHOOOOOOOOOOOOjjGYYYYYYYYOjjOOOOOOOOOOOOHKK",
    "KKHOYYHOHHHHHOOOOOOOOOOOOjGGGGKKKGGGGOjOOOOOOOOOOOOHKK",
    "KKHOYYHOHHHHHOYYHOHJJJJJJjGGGKKKKKGGGOjJJJJJJHOYYHOHKK",
    "KKHOHHHOHHHHHOHHHOHJJJJJJjGGGKKKKKGGGOjJJJJJJHOHHHOHKK",
    "KKHOGGGOHHHHHOGGGOHHHHHHHjGGGKKKKKGGGOjHHHHHHHOGGGOHKK",
    "KKHOGGGOHHHHHOGGGOHOOOOOOjOGGGKKKGGGOOjOOOOOOHOGGGOHKK",
    "KKHOGGGOHHHHHOGGGOHJJJJJJjOOGGKKKGGOOOjJJJJJJHOGGGOHKK",
    "KKHOGGGOHHHHHOGGGOHJJJJJJjjOOOKKKOOOOjjJJJJJJHOGGGOHKK",
    "KKHOGGGOHHHHHOGGGOHJJJJJJJjjOOOOOOOOjjJJJJJJJHOGGGOHKK",
    "KKHOGGGOHHHHHOGGGOHJJJJJJJJjjjjjjjjjjJJJJJJJJHOGGGOHKK",
    "KKHOGGGOHHHHHOGGGOHHHHHHHHHHHHHHHHHHHHHHHHHHHHOGGGOHKK",
    "KKHOYYHOHHHHHOYYHOHOOOOOOOOOOOOOOOOOOOOOOOOOOHOYYHOHKK",
    "KKHOYYHOHHHHHOYYHOHJJJJJJJJJJJJJJJJJJJJJJJJJJHOYYHOHKK",
    "KKHOHHHOHHHHHOHHHOHJJJJJJJJJJJJJJJJJJJJJJJJJJHOHHHOHKK",
    "KKHOGGGOHjjjHOGOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK",
    "KKHOOOOOHjjjHOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK",
    "KKHHHHHHHjjjHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    "KKKKKKKKKKKKjjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const lid = { x: -1, y: 6, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKOOjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjOOKKK.......",
    "....KKKGGGGOOHHHHHHHHHHHHHHHHHHHHHHHHHHGGGGOOKKKK.....",
    "...KKKjjGGYYOOJJJJJJJJJJJJJJJJJJJJJJJJJJGGYYOOKKKK....",
    "...KKjjHOGYYYOOJJJJJJJJJJJJJJJJJJJJJJJJJOGYYYOOjKKK...",
    "..KKKjHHHOGYYYOOJJJJJJJJJJJJJJJJJJJJJJJJJOGYYYOOjKKK..",
    ".KKKjHHHHHGGYYGOOJJJJJJJJJJJJJJJJJJJJJJJJJGGYYGOOjKKK.",
    ".KKjjHHHHHHGYYYGOOJJJJJJJJJJJJJJJJJJJJJJJJJGYYYGOOjKK.",
    "KKKjHHHHHHHOGYYGOOOOOOOOOOOOOOOOOOOOOOOOOOOOGYYGOOjKK.",
    "KKjHHHHHHHHHGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGGOOjKK.",
    "KKjHHHHHHHHHGGGGOOJJJJJJJJJJJJJJJJJJJJJJJJJJGGGGOOjKK.",
    "KKjHHHHHHHHHGGGGOOHHHHHHHHHHHHHHHHHHHHHHHHHHGGGGOOjKK.",
    "KKjHHHHHHHHHGGGGOOHHHHHHHHHHHHHHHHHHHHHHHHHHGGGGOOjKK.",
    "KKjHHHHHHHHHOGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGGOOKKK",
    "KKjHHHHHHHHHHGGGGOOJJJJJJJJHHHHHHHHHHJJJJJJJJGGGGOOjKK",
    "KKjHHHHHHHHHHGGGGOOJJJJJJJHGYYYYYYYYGHJJJJJJJGGGGOOjKK",
    "KKOGGGGGGGGGGGGYYYYYYYYYYYHGYYYYYYYYGHYYGGGGGGGGGGGjKK",
    "KKOGGGYYHGGGGGGYYYYHYYYYYYHGGGGGGGGGGHYYGGGGGGYYHGGjKK",
    "KKOJJJYYHJJJJJGGGYYHGGGGGGHGGGGGGGGGGHGGGGGGGGYYHGGjKK",
    "KKOJJJHHHJJJJJGGGHHHGGGGGGHGGGGGGGGGGHGGGGGGGGHHHGGjKK",
    "KKOJJJJJJJJJJJOOOOOOOOOOOOOGGGGGGGGGGOOOOOOOOOOOOOOjKK",
    "KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK",
    "KKKKKKKKKKKjjjjjjjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..........KKKKKKKKKKKKKKK............................."
  ] };

  const fangs = { x: 14, y: 28, rows: [
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KCWWWWCKCWWWWCKCWWWWCKCWWWWCKCWWWWCK",
    ".CWWWWK.CWWWWK.CWWWWK.CWWWWK.CWWWWK.",
    ".KCWWCK.KCWWCK.KCWWCK.KCWWCK.KCWWCK.",
    "..CWWKK..CWWKK..CWWKK..CWWKK..CWWKK.",
    "..KWCK...KWCK...KWCK...KWCK...KWCK..",
    "..KCKK...KCKK...KCKK...KCKK...KCKK..",
    "...KK.....KK.....KK.....KK.....KK...",
    "...KK.....KK.....KK.....KK.....KK..."
  ] };

  const tongue = { x: 27, y: 24, rows: [
    ".......KKKK..................",
    ".....KKmmmmKKKKK.............",
    "...KKmmmrrrrmmmmK............",
    ".KKmrrrrppprrrrmmK...........",
    "KmrrrrrrpppppprrmmK..........",
    ".KmmrmmmrrpppprrrmmK.........",
    "..KKmmrrmmmmrrrrrrmmK........",
    "....KKmmmrrrrrrpprrmmK.......",
    "......KKmmmrrrrppprmmmK......",
    "........KKmmrrrrppprmmmK.....",
    "..........KKmrrrrpprrmmmKKKK.",
    "...........KmmrrrppprrmmmmmmK",
    "............KmmrrrpppuuuurrmK",
    "............KmmmrrrppuuuurmmK",
    ".............KmmmmrrrrrrrrmK.",
    ".............KmmmmmrrrrrrmmK.",
    "..............KmmmmmmmmmmmmK.",
    "...............KKmmmmmmmmKK..",
    ".................KKmmmKKK....",
    "...................KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const lift = [0,0,0,0,2,5,9,12,13,13,12,11,12,13,13,12,11,12,13,12,9,4,0,2][t] || 0;
    paint(jaws);
    if (lift > 5) {
      bend(tongue, (_, y) => (y - 27) * 0.12 * Math.sin(t * Math.PI / 4), Math.max(0, 11 - lift));
      paint(fangs, 0, -lift);
    }
    paint(lid, 0, -lift);
    return canvas;
  };
})();
return chestling_16bit;
},
function(){
const otter_16bit = (() => {
  // 貝を抱くラッコ　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", I: "#ffdf9e", F: "#fff2ce", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", s: "#f39964",
    w: "#dec0a1"
  };

  const back = { x: -1, y: 12, rows: [
    "...........KKK..................................",
    "..........KKKKK.......KKKKKKKKKKKKK.............",
    ".........KKKjKKK..KKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKjHjKKKKKKKKKJJJJJJJJJJJKKKKKKK.......",
    ".......KKKjTTHjKKKKJJJJwwwwwwwJJJJJJJJKKKKK.....",
    ".......KKjHTTHHjKjJwwwIIIIIIIIIIIwJJJJJJKKKK....",
    ".......KKjHHHHHjjHjwIIIIIIIIIIIIIIIwJJJJJJKKK...",
    ".......KKjHHHHHjTTHjIIIIIIIIIIIIIIIIIJJJJJJKKK..",
    ".......KKjjHHHjHTTHHjIIIIIIIIIIIIIIIIwJJJJJJKKK.",
    ".KKKK..KKjjjHjjHHHHHjIIIIIIIIIIIIIIIIIwJJJJJJKK.",
    "KKKKKKKKKKjjjjjHHHHHjIIIIIIIIIIIIIIIIwwJJJJJJKK.",
    "KKJjKKKKKKHjjjjjHHHjjIIIIIIIIIIIIIIIIwwJJJJJJKKK",
    "KKjJJjKKKKHJjJjjjHjjjIIIIIIIIIIIIIIwwwJJJJJJJJKK",
    "KKjjJJJjKKHHJJJjjjjjwwIIIIIIIIIIIwwwwJJJJJJJJKKK",
    "KKKjjJJJJHHHJJJJjjjwwwwwwwwwwwwwwwwwJJJJJJJJJHKK",
    ".KKjjJJJJJHHJJJJJjJwwwwwwwwwwwwwwwJJJJJJJJJJJKKK",
    ".KKjjjJJJJHHHJJJJJJJJJJwwwwwwwJJJJJJJJJJJJJJHKK.",
    ".KKjjjjJJJHHHHJJJJHHHJJJJJJJJJJJJJJJJJJJJJJHHKK.",
    ".KKKjjjjjjjHHHHJJJHHHHHJJJJJJJJJJJJJJJJJJJHHKKK.",
    "..KKKKjjjjjjHHHHHJJJOOOOOOJJJJJJJJJJJJJJHHHKKK..",
    "...KKKKKjjjjjHHHHHHJJJHHHHHJJJJJJJJJJJHHHHKKK...",
    ".....KKKKKjjjjHHHHHHHHHJHHHJJJJJJJHHHHHHHKKK....",
    ".......KKKKKKKKKHHHHHHHHHHHHHHHHHHHHHHHKKKK.....",
    ".........KKKKKKKKKKHHHHHHHHHHHHHHHHHKKKKKK......",
    "...............KKKKKKKKHHHHHHHHHKKKKKKKK........",
    "..................KKKKKKKKKKKKKKKKKKK...........",
    "......................KKKKKKKKKKK..............."
  ] };

  const head = { x: 28, y: 1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKHHHHHKKJJJJJJJJJKHHHHHKKK..",
    "KKKHHHHHHJOOOOOOOOOJJJHHHHHKKK.",
    "KKHHsssJOOOOOOOOOOOOOJJJssHHKK.",
    "KKHHssJOOOOOOTTTTTOOOOJJJsHHKK.",
    "KKHssJOOOOOTTTTTTTTTOOOJJJsHKK.",
    "KKHHJJOOOOOTTTTTTTTTTTTJJJJHKK.",
    "KKHHJJOOOOTITTTTTTTTTTIIJJJHKK.",
    "KKKJJOOOOOIFFTTTTTTTTWWKIJJJKK.",
    ".KKJJJOOOIWWKTTTTTTTKWWKKIJJKK.",
    ".KKJJJOOIKWWKKTTTTTTKKKKKFIJKK.",
    "KKKJJJOIFKKKKKTTTTTTKKKKKFFIKKK",
    "KKHJJJJIFKKKKKFTTTTFFKKKFFFIHKK",
    "KKHJJJJFFFKKKFFFKKKKKWWWFFFFHKK",
    "KKHJJJIFFFFFFWWKKSSSKKWWPPPFIKK",
    "KKHJJJIFFFFFWWWKKKKKKKWWPPPFIKK",
    "KKHJJJIFFPPPPWWKKKKKKKWWWWFFIKK",
    "KKKHJJJFFPPPPWWWKKKKKWWWWWFFKKK",
    ".KKHJJJIFFFWWWjjWWjWWjjWWFFIKK.",
    ".KKHHJJIFFFFWWWWjjWWWWWWFFFIKK.",
    ".KKKHHJJIFFFFWWWWWFFFFFFFFIKKK.",
    "..KKKHHJJIFFFFFFFFFFFFFFFIKKK..",
    "...KKHHHHJIFFFFFFFFFFFFFIHKK...",
    "...KKKHHHHHIIIFFFFFFFIIIHKKK...",
    "....KKKKHHHHHIIIIIIIIIHKKKK....",
    ".....KKKKHHHHHHHHHHHHHKKKK.....",
    ".......KKKKKHHHHHHHKKKKK.......",
    "........KKKKKKKKKKKKKKK........",
    "...........KKKKKKKKK..........."
  ] };

  const clam = { x: 16, y: 7, rows: [
    ".....KKKKKKK.....",
    "..KKKnnndddcKKK..",
    ".KWnnddnnddnnddK.",
    "KWnnnddnnnddnnddK",
    "KndcndcnddcndcddK",
    "KndcdcnddcndccdcK",
    ".KdcdcnddcddcdcK.",
    ".KcdcccdccccdcbK.",
    "..KbddcdccddcbK..",
    "...KbcdddcdcbK...",
    "....KbbccbbbK....",
    ".....KKKKKKK....."
  ] };

  const paw = { x: 24, y: 18, rows: [
    "....KKKKKK.....",
    "..KKJJJHHHKK...",
    ".KJJJJJJJHHjK..",
    "KJJTTTTJJJHHjK.",
    "KJJTTTTJJJHHHjK",
    "KJJJJJJJJJHHHjK",
    ".KjjjJJJJHHHHjK",
    "..KHJJJHHHHHjjK",
    "..KjjjHHHHHjjjK",
    "...KjHHHHHjjjK.",
    "....KjjjjjjjK..",
    ".....KKKKKKK..."
  ] };

  const farPaw = { x: 15, y: 14, rows: [
    "....KKK....",
    "..KKHHHKK..",
    ".KHOOOOOHK.",
    ".KOOOOOOOK.",
    "KHOOOOOOOHK",
    "KHOOOOOOOHK",
    "KHOOOOOOOHK",
    "KHOOOOOOOHK",
    "KHHOOOOOHHK",
    ".KHHHHHHHK.",
    ".KHHHHHHHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const bob = Math.round(1.5 * Math.sin(t * Math.PI / 16));
    const tap = [0, 0, 1, 3, 4, 2, 0, 0, 2, 4, 2, 0][t] || 0;
    paint(back, 0, bob);
    paint(head, 0, bob);
    paint(farPaw, Math.floor(tap / 2), bob - tap);
    paint(clam, 0, bob + (t === 5 || t === 10 ? 1 : 0));
    paint(paw, -Math.round(tap * 0.75), bob - tap);
    return canvas;
  };
})();
return otter_16bit;
},
function(){
const wingboots_16bit = (() => {
  // 風切りの靴　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7"
  };

  const boot = { x: 7, y: 1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKK.....................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK....................",
    ".KKKQQQQQQQQQQQQQQQQQQQQQQQKKK...................",
    "KKKQQXzzzzzzzzzzXXXXXXXXXZQQKKK..................",
    "KKQQZXzzzzzzzzzzXXXXYYYYYYGQQKK..................",
    "KKQZZXXXXXXXXXXXXXXHYYYYYYGHQKK..................",
    "KKQZZZZZZZZZZZZZZZZHGGHHHGGHQKK..................",
    "KKQZZZZZZZZZZZZZZZZHGGHHHGGHQKK..................",
    "KKQQZZZZZZZZZZZZZZZHGGHHHGGHQKK..................",
    "KKQQGGGGGGGGGGGGGGGHGGGGGGGHQKK..................",
    "KKKQGGGGGGGGGGGGGGGHGGGGGGGHKKK..................",
    ".KKKQQQQQQQQQQQQQQQQHHHHHHHKKK...................",
    "..KKKKKQQZZXXXXQQQQQQQQQQQQKK....................",
    "...KKKKQQZZXXXXQQQQQQQGOOQQKK....................",
    ".....KKQQZZXXXXXQQGGGGGOOQQKK....................",
    ".....KKQQZZXXXXXYYYGGGGQQQQKK....................",
    ".....KKQQZZXXXXXYYYQQQQQQQQKK....................",
    ".....KKQQZZXXXXXQQQQQQQQQQQKK....................",
    ".....KKQZZZXXXXXXQQQQQQGOOQKKK...................",
    "....KKKQZZZXXXXXXQQGGGGGOOQQKK...................",
    "....KKQQZZZZXXXXXYYYGGGGQQQQKK...................",
    "....KKQQZZZZXXXXXYYYQQQQQQQQKK...................",
    "....KKQQZZZZXXXXXXQQQQQQQQQQKK...................",
    "....KKQQZZZZXXXXXXQQQQQQQGOOKKK..................",
    "....KKQQZZZZXXXXXXQQQGGGGGOOQKKK.................",
    "....KKQQZZZZXXXXXXQYYYGGGGQQQQKKK................",
    "....KKQQZZZZXXXXXXXYYYQQQQQQQQQKK................",
    "....KKQQZZZZXXXXXXXQQQQQQQQQQQQKKKKKKKKKKK.......",
    "....KKQQZZZZXXXXXXXXQQQQQQQQQQQQKKKKKKKKKKK......",
    "....KKQQZZZZXXXXXXXXXQQQQQQQQQQQQQQQQQQQQKKKK....",
    "....KKQQZZZZZXXXXXXXXXQQQQQQQQQQQQQZZZZZQQKKKK...",
    "....KKQQZZZZZZZXXXXXXXXQQQQQQZZZXXWWWzzzXQQQKKK..",
    "....KKQZZZZZZZZZZXXXXXXXQQQZZZXXXXzzzzzzXXXQQKK..",
    "...KKKQZZZZZZZZZZZZXXXXXXQXZZXXXXXXXXXXXXXXXQKKK.",
    "...KKQQZZZZZOOOOOOOZZZZZZZZZZXXXXXXXXXXXXXXXQQKK.",
    "...KKOOOOOOOGGGGGGGOOZZZZZZZZXXXXXXXXXXXXXXXQQKK.",
    "...KKGGGGGGGGGGGGGGGGOZZZZZZZZXXXXXXXXXXXXXZQQKK.",
    "...KKGGGGGGGGGGGGGGGGGGOZZZZZZZZXXXXXXXXXZZZQQKKK",
    "...KKGGGGGGGGGGGGGGGGGGGGOZZZZZZZZZZOOOOOOOOOQQKK",
    "...KKGGGGGGGOOOOOOOGGGGGGGGOOOOOOOOGGGGGGGGOOQQKK",
    "...KKOOOOOOOOOOOOOOOOOGGGGYYYYYYYYYYGGGGGGGOOOjKK",
    "...KKOOOOOOOJJjjJJJOOOOOOOGGGGGGGGGOOOOOOOOOOOjKK",
    "...KKjJJJJJJJJjjjjJJJJOOOOOOOOOOOOOOOOOOOJJJJjjKK",
    "...KKjOOOOOOOOjjjjjjJJJJJJOOOOOOJJJJJJJJJJJJJjKKK",
    "...KKjOOOOOOOOjjjjjjjjjJJJJJJJJJJJJJJJJJJJJjjKKK.",
    "...KKjjjjjjjjjjjKKjjjjjjjjjJJJJJJJJJJJJJjjjjKKK..",
    "...KKjjjjjjjjjjjKKKKKKjjjjjjjjjjjjjjjjjjjjjKKK...",
    "...KKjjjjjjjjjjKKKKKKKKKKKjjjjjjjjjKKKKKKKKKK....",
    "...KKKKKKKKKKKKKK....KKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKK.........KKKKKKKKKKK............."
  ] };

  const wing = { x: -2, y: 8, rows: [
    ".KKKK.......................",
    "KKKKKKK.....................",
    "KKBBKKKKKKKK................",
    "KKBWWBKKKKKKKKKK............",
    "KKBCWWWBBBBKKKKKK...........",
    "KKKBWWWWWWBBBBBKKK..........",
    ".KKBCWWWWWWWWWBBKKK.........",
    ".KKBBCWWWWWWWWWWBKKK........",
    ".KKKBCWWWWWWWWWWWBKKK.......",
    "..KKKBCWWWWWWWWWWWBKKK......",
    ".KKKKKBCWWWWWWWWWWWBKKK.....",
    "KKKKKKBBCCWWWWWWWWWWBKK.....",
    "KKBBBKKBBCCCWWWWWWWWBKKK....",
    "KKBCCCBBBBBCCCWWWWWCCBKK....",
    "KKKBCWWWWCCBCCCCCWWCCBKKK...",
    ".KKBCWWWWWWWWCCCCCCHHHBKKK..",
    ".KKBBCCCWWWWWWWWCHGGGGGHKKK.",
    ".KKKBBBCCCCCWWWWHGYWWGGGHKK.",
    "..KKKKBBBCCCCCCCOGYWWGGGOKKK",
    "...KKKKKBBBBCWWHOGYYYGGGOHKK",
    "...KKKKBCWWWWWWHOGGGGGGGOHKK",
    "...KKBCCCWWWWWCHOGGGGGGGOHKK",
    "...KKKBBCCCCCCCCOOGGGGGOOKKK",
    "....KKKBBBBBBBBBHOOOOOOOHKK.",
    ".....KKKKBBBBBBBBHOOOOOHKKK.",
    "......KKKKKKKKKKKKKHHHKKKK..",
    "........KKKKKKKKKKKKKKKKK...",
    "..................KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 14, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const phase = t * Math.PI / 12;
    const lift = Math.round(2 * Math.sin(phase));
    paint(boot, 0, lift);
    tilt(wing, 18, 28, 0.3 * Math.sin(2 * phase - 0.4), 0, lift);
    return canvas;
  };
})();
return wingboots_16bit;
},
function(){
const compass_16bit = (() => {
  // 航海用コンパス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", W: "#fffefd",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };

  const compass = { x: -1, y: -2, rows: [
    ".....................KKKKKKK.....................",
    "...................KKKKKKKKKKK...................",
    "..................KKKKHYYYHKKKK..................",
    ".................KKKHYYYYYYYHKKK.................",
    "................KKKHYYYYYYYYYHKKK................",
    "................KKHYYYYHHHYYYYHKK................",
    "...............KKKHYYYHKKKHYYYHKKK...............",
    "...............KKHYYYHKKKKKHYYYHKK...............",
    "...............KKHYYYKKK.KKKYYYHKK...............",
    "...............KKHYYYHKKKKKHYYYHKK...............",
    "...............KKKHYYYHKKKHYYYHKKK...............",
    "................KKHYYYYHHHYYYYHKK................",
    ".............KKKKKKHOYYYYYYYOHKKKKKK.............",
    "............KKKKKYYYYYYYYYYYYYYYKKKKK............",
    "..........KKKKOYYYYYYYYYYYYYYYYYYYOKKKK..........",
    ".........KKKKYWWWWYHHHHHHHHHHHYYYGGGKKKK.........",
    "........KKKYYYWWWWHKKKKKKKKKKKHHHGGGGGKKK........",
    ".......KKKYYWWHHHKKaaaaaYaaaaaKKHHHGGGGKKK.......",
    "......KKKYYWWWHKKaSaaaaaYaaaaaSaKKHHGGGGKKK......",
    ".....KKKYYWWWHKaaaSaaaaaYaaaaaSaaaKHHGGGGKKK.....",
    "....KKKYYWWWKKaaaaaaaaaacaaaaaaaaaaKKHGGGGKKK....",
    "....KKYYWWWKKaaaaaaaaaaacaaaaaaaaaaaKKHGGGGKK....",
    "...KKKYWWWHKaYaaaaaaaaaccbaaaaaaaaaYaKHHGGGKKK...",
    "..KKKYWWWHKaaaYaaaaaaaaccbaaaaaaaaYaaaKHHGGGKKK..",
    "..KKOYWWHKaaaaaaaaaaaaaccbaaaaaaaaaaaaaKHGGGOKK..",
    "..KKYYYHHKaaaaaaaaaaaacccbbaaaaaaaaaaaaKHHGGGKK..",
    ".KKKYYYHKaaaaaaaacbaaacccbbaaaccaaaaaaaaKHGGGKKK.",
    ".KKYYYYHKSSaaaaaaccbbbcccbbccccbaaaaaaSSKHGGGGKK.",
    ".KKYYYHKaaaaaaaaaaccbbbbccccccbaaaaaaaaaaKHGGGKK.",
    "KKKYYYHKaaaaaaaaaacccbbbcccccbbaaaaaaaaaaKHGGGKKK",
    "KKOYYYHKaaaaaaaaaaccccbbccccccbaaaaaaaaaaKHGGGOKK",
    "KKOYYYHKaaaaaaaabbbccccbbccccccccaaaaaaaaKHGGGOKK",
    "KKYYYYHKaaaaabbbbbbcccccbcccccccccccaaaaaKHGGGGKK",
    "KKYYYYHKYYYcccccccccccccccccccccccccccYYYKHGGGGKK",
    "KKYYYYHKaaaaacccccccccccccccccbbbbbbaaaaaKHGGGGKK",
    "KKOYYYHKaaaaaaaaccccccccccccccbbbaaaaaaaaKHGGGOKK",
    "KKOYYYHKaaaaaaaaaabccccccccccccaaaaaaaaaaKHGGGOKK",
    "KKOYYYHKaaaaaaaaaabbcccccccccccaaaaaaaaaaKHGGGOKK",
    "KKOYYYHKaaaaaaaaaabcccccccccbccaaaaaaaaaaKHGGGOKK",
    "KKHYYYYHKSSaaaaaabccccbbcccbbbccaaaaaaSSKHGGGGHKK",
    "KKHOYYYHKaaaaaaaaccaaabbcccaaabcaaaaaaaaKHGGGOHKK",
    "KKKOYYYHHKaaaaaaaaaaaabbcccaaaaaaaaaaaaKHHGGGOKKK",
    ".KKHOYGGHKaaaaaaaaaaaaabccaaaaaaaaaaaaaKHGGGOHKK.",
    ".KKHOGGGHHKaaaYaaaaaaaabccaaaaaaaaYaaaKHHYYGOHKK.",
    ".KKKOOGGGHHKaYaaaaaaaaabccaaaaaaaaaYaKHHYYYOOKKK.",
    "..KKHOGGGGHKKaaaaaaaaaaacaaaaaaaaaaaKKHYYYGOHKK..",
    "..KKKHOGGGGHKKaaaaaaaaaacaaaaaaaaaaKKHYYYGOHKKK..",
    "...KKHOOGGGGHHKaaaSaaaaaYaaaaaSaaaKHHYYYGOOHKK...",
    "...KKKHOOGGGGHHKKaSaaaaaYaaaaaSaKKHHGYYGOOHKKK...",
    "....KKKHOOGGGGHHHKKaaaaaYaaaaaKKHHHGGGGOOHKKK....",
    ".....KKKHOOGGGGGHHHKKKKKKKKKKKHHHGGGGGOOHKKK.....",
    "......KKKHOOOGGGGGGHHHHHHHHHHHGGGGGGOOOHKKK......",
    ".......KKKHOOOOGGGGGGGGGGGGGGGGGGGOOOOHKKK.......",
    "........KKKHHOOOOGGGGGGGGGGGGGGGOOOOHHKKK........",
    ".........KKKKHOOOOOOOGGGGGGGOOOOOOOHKKKK.........",
    "..........KKKKKHHOOOOOOOOOOOOOOOHHKKKKK..........",
    "............KKKKKHHHOOOOOOOOOHHHKKKKK............",
    "..............KKKKKKKHHHHHHHKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const needle = { x: 8, y: 16, rows: [
    ".............................K.",
    "...........................KKRK",
    ".........................KKRRK.",
    ".......................KKRRREK.",
    ".....................KKRRRREK..",
    "....................KRRRPREEK..",
    "..................KKRRPPREEK...",
    "................KKRRPPRREEEK...",
    "..............KKRRPPRRREEEK....",
    "............KKRRPPRRRREEEEK....",
    "...........KRRRPRRRRREEEEK.....",
    "..........KRRRRRRRRREEEEK......",
    ".........KWWRRRRRRREEEEEK......",
    ".........KWWWRRRRREEEEEK.......",
    "........KWWWWWRRREEEEEEK.......",
    "........KWWWWWWREEEEEEK........",
    ".......KWWWWWWWAEEEEEEK........",
    ".......KWWWWWWAAAEEEEK.........",
    "......KWWWWWWAAAAAEEEK.........",
    "......KWWWWWAAAAAAAEK..........",
    ".....KWWWWWAAAAAAAAK...........",
    "....KWWWWWAAAAAAAKK............",
    "....KWWWWAAAAAAKK..............",
    "...KWWWWAAAAAKK................",
    "...KWWWAAAAKK..................",
    "..KWWWAAAAK....................",
    "..KWWAAAKK.....................",
    ".KWWAAKK.......................",
    ".KWAKK.........................",
    "KWKK...........................",
    ".K............................."
  ] };

  const pivot = { x: 18, y: 26, rows: [
    "...KKKKK...",
    "..KHHHHHK..",
    ".KHGGGGGHK.",
    "KHGYWWGGGHK",
    "KHGYWWGGGHK",
    "KHGYYYGGGHK",
    "KHGGGGGGGHK",
    "KHGGGGGGGHK",
    ".KHGGGGGHK.",
    "..KHHHHHK..",
    "...KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(compass);
    const drift = Math.sin(t * Math.PI / 7) * Math.max(0, 1 - t / 35) ** 1.4;
    tilt(needle, 23, 31, 0.93 * drift);
    paint(pivot);
    return canvas;
  };
})();
return compass_16bit;
},
function(){
const shortcake_16bit = (() => {
  // いちごのショートケーキ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    N: "#237942", L: "#adec55", w: "#dec0a1"
  };

  const slice = { x: -2, y: 8, rows: [
    ".................KKKKK....................................",
    "...............KKKKKKKKK..................................",
    "............KKKKKKFFFKKKKKK...............................",
    "..........KKKKKKFFWWWFFKKKKKK.............................",
    "........KKKKKFFFWWWWWWWFFFKKKKK...........................",
    ".......KKKKFFFWWWWWWWWWWWFFFKKKKKK........................",
    "......KKKFFFWWWWWWWWWWWWWWWWFFKKKKKK......................",
    "....KKKKFFWWWWWWWWWWWWWWWWWWWWFFFKKKKKK...................",
    "...KKKKFFWWWWWWWWWWWWWWWWWWWWWWWWFFKKKKKK.................",
    "..KKKFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFKKKKKK..............",
    ".KKKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFKKKKKK............",
    "KKKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFKKKKK..........",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFKKKKKK.......",
    "KKFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFKKKKKK.....",
    "KKFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFKKKKK...",
    "KKFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFKKKK..",
    "KKFWWWWWWWFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFKKK.",
    "KKwWWWWWWWFFFWWWWWWWFFFFFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFKKK",
    "KKwFFWWWFFwwwWWWWWWWFFFFFFFFWWWWWWWFFFFFFWWWWWWWWWWFFFFFKK",
    "KKKOFFFFFwwwwFFWWWFFwwwwwwwwWWWWWWWFFFFFFFFFWWWWWWWFFFwwKK",
    ".KKOIFFFIIIIwwFFFFFwwwwwwwwwFFWWWFFwwwwwwwwFWWWWWWWFwwwwKK",
    ".KKTTTTTTTTIIIIFFFIOOIIIwwwwwFFFFFwwwwwwwwwwFFWWWFFwwwwKKK",
    ".KKTTTTTTTTTTTTTTTTTTTTIIIIIIIFFFIIIwwwwwwwwwFFFFFwwwwwKK.",
    ".KKOFFFFFFTTTTTTTTTTTTTTTTTTTTTTTTTTIIIIIIIIIIFFFwwwwwwKK.",
    ".KKOFFFFFFEEEREFFFFFFFTTTTTTTTTTTTTTTTTTTTTTTTTOOIIIIGOKK.",
    ".KKOFFFFFEERRRREEFFFFFFFFEEEREFFFFFTTTTTTTTTTTTTTTTTTTTKK.",
    ".KKOFFFFFEFFRPRREFFFFFFFEERRRREEFFFFFFFFEEEREFFTTTTTTTTKK.",
    ".KKOFFFFFERRPPPREEFFFFFFEFFRPRREFFFFFFFEERRRREEFFFFFFFOKK.",
    ".KKOFFFFERRRPPPRREFFFFFFERRPPPREEFFFFFFEFFRPRREFFFFFFFOKK.",
    ".KKOFFFFEEEPPPPPRREFFFFERRRPPPRREFFFFFFERRPPPREEFFFFFFOKK.",
    ".KKOFFFFFFFFFEEEEEEFFFFEEEPPPPPRREFFFFERRRPPPRREFFFFFFOKK.",
    ".KKTTTTTTIIFFFFFFFFFFFFFFFFFEEEEEEFFFFEEEPPPPPRREFFFFFOKK.",
    ".KKOIIIIITTTTTTTTTTTTIIFFFFFFFFFFFFFFFFFFFFEEEEEEFFFFFOKK.",
    ".KKOGGGGGGGGIIIIIIIIITTTTTTTTTTTTIIFFFFFFFFFFFFFFFFFFFOKK.",
    ".KKOGGGGGGGGGGOOGGGGGGGGGGGGIIIIITTTTTTTTTTTTIIFFFFFFFOKK.",
    ".KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGITTTTTTTIGOKK.",
    ".KKOOOOOOOOOGGGGGGGGGGGGGGGGGGGGGGOOGGGGGGGGGGGGGGGGGGOKK.",
    ".KKKKKKKKOOOOOOOOOOOOOOOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK.",
    "..KKKKKKKKKKKKKKKKKKKOOOOOOOOOOOOOOOOOOOOOGGGGGGGGGGOOOKK.",
    "........KKKKKKKKKKKKKKKKKKKKKKKKOOOOOOOOOOOOOOOOOOOOOKKKK.",
    "....................KKKKKKKKKKKKKKKKKKKKKKKKOOOOOOOKKKKK..",
    "...............................KKKKKKKKKKKKKKKKKKKKKKK....",
    "...........................................KKKKKKKKK......"
  ] };

  const cream = { x: 1, y: 10, rows: [
    "..........K................................",
    ".........KFK.............K.................",
    ".......KKFWK...........KKFK................",
    "......KFFWWFK.........KFFWK................",
    "...KKKFWWWFFKK.......KFWWWFK.........K.....",
    "..KFFFWWWWFFFFK...KKKFWWWFFKK.......KFK....",
    ".KFFFWWWWFFFFFFKKKFFWWWWWFFFFKK....KFWK....",
    "KFFWWWWWWWWFIFFFFFFWWWWWFFFFFFFK..KFWWFK...",
    "KFWWWWWWWWWIFFFFFWWWWWWWWWFIFFFFKKFWWFFK...",
    "KFFWWWWWWIIFFFFFWWWWWWWWWWIFFFFFFWWWWFFFK..",
    "KwFFFWWWIFFFFFFFFFWWWWWWIIFFFFFFWWWWFFFFFK.",
    ".KwFFFFFFFFFFFwwFFFFWWWIFFFFFFFWWWWWWWFIFFK",
    "..KwwwFFFFFwwwKKwwFFFFFFFFFFFFWWWWWWWWIFFFK",
    "...KKKwwwwwKKK..KKwwwFFFFFwwwFFWWWWWIIFFFFK",
    "......KKKKK.......KKKwwwwwKKKwFFFWWIFFFFFwK",
    ".....................KKKKK...KwFFFFFFFFFwK.",
    "..............................KwwwFFFwwwK..",
    "...............................KKKwwwKKK...",
    "..................................KKK......"
  ] };

  const berry = { x: 9, y: 0, rows: [
    "..........KKK..........",
    ".......KKKMMMK.........",
    "......KMMMMRRMK........",
    ".....KMMRRRRRRMK.......",
    "....KMMPPPRRRRRMK......",
    "....KMPPPPPYERRMMK.....",
    "...KMPPWWWPEERRRMMK....",
    "..KMRPPWWWPPRRRRRMK....",
    ".KMERPPPPPPPRYERREMK...",
    ".KERRPPPPPPPREERRREK...",
    ".KERRPPPPYEPRRRRRREMK..",
    "KEERYEPPPEERRRRRRREEK..",
    "KERREERPPPRRRRRYERREK..",
    "KERRRRRRRRRRRRREERREMK.",
    "KMERRRYERRRYERRNREEMMK.",
    "KMEERREERRREENNNEEEMKK.",
    ".KMEERRRRRENNNNNEEMMNNK",
    "..KNNNNNNNNNNLNENNNNNK.",
    "...KKNNNNNNLLNNNNNNNNK.",
    ".....KKKNLLNNNNNNNNNK..",
    "........KNNNKKKKNNNK...",
    ".......KNNKK....KKK....",
    "........KK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const wave = Math.sin(t * Math.PI / 18);
    paint(slice);
    paint(cream, 0, -Math.round(wave));
    tilt(berry, 20, 18, 0.09 * Math.sin(t * Math.PI / 18 - 0.6), 0, -Math.round(wave));
    return canvas;
  };
})();
return shortcake_16bit;
},
function(){
const lighthouse_16bit = (() => {
  // 岬の灯台　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const tower = { x: 1, y: -2, rows: [
    "..................KKKKK..................",
    ".................KKKKKKK.................",
    "................KKKGGGKKK................",
    "...............KKKKGGGaKKK...............",
    ".............KKKKaaGGGaaKKK..............",
    "...........KKKKKaabBBBaaaKKKK............",
    ".........KKKKKaabbbBBBbbaaKKKKK..........",
    ".......KKKKKaabbbcccbbbbbaaaKKKKK........",
    ".....KKKKKaabbbccccbbbbbbbaaaaKKKKK......",
    "....KKKKaabbbccccccbbbbbbbbbaaaaKKKKK....",
    "...KKKaabbbcccccccbbbbbbbbbbbaaaaaKKKK...",
    "...KKaabbbbbbbbbbbbbbbbbbbbbbbaaaaaaKK...",
    "...KKaaSSSSSSSSSSSSSSSSSSSSSSSSSSSaaKK...",
    "...KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK...",
    "...KKKKKKaaOGGYYYYYYYYYYYGGGGOaaKKKKKK...",
    "....KKKKKaaOGGYYYYYYYYYYYGGGGOaaKKKKK....",
    ".......KKaaOGGYYYYYYYYYYYGGGGOaaKK.......",
    ".......KKaaOGGYYYYYYYYYYYGGGGOaaKK.......",
    ".......KKaaOGGYYYYYYYYYYYGGGGOaaKK.......",
    "..KKKKKKKaaOGGYYYYYYYYYYYGGGGOaaKKKKKKK..",
    ".KKKKKKKKaaOGGYYYYYYYYYYYGGGGOaaKKKKKKKK.",
    ".KKBBBCCCCCCCCCCCCCCCCCCBBBBBBBBBBBBBBKK.",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKSAAAAAAAAAAAAAAAABBBASKKKKKKK..",
    "...KKKKKKKSAAAAAAAAAAAAAAAABBBASKKKKKK...",
    "........KKSCCCWWWWWWWWWCCCCCCSSSKK.......",
    ".......KKKSCCWWWWWWWWWWCCCCCCSSSKKK......",
    ".......KKEERRPPPPKKKPPPRRRRRREEEEKK......",
    ".......KKEERRPPPKddbKPPRRRRRREEEEKK......",
    ".......KKEERRPPPKddbKPPPRRRRREEEEKK......",
    ".......KKERRRPPPKbbbKPPPRRRRREEEEKK......",
    "......KKKERRRPPPKbbbKPPPRRRRRREEEKKK.....",
    "......KKEERRRPPPPKKKPPPPRRRRRREEEEKK.....",
    "......KKEERRPPPPPPPPPPPPRRRRRREEEEKK.....",
    "......KKERRRPPPPPPPPPPPPRRRRRREEEEKK.....",
    "......KKSCCCWWWWWWWWWWWWCCCCCCSSSSKK.....",
    "......KKSCCCWWWWWWWWWWKKKCCCCCCSSSKK.....",
    ".....KKKSCCCWWWWWWWWWKddbKCCCCCSSSKKK....",
    ".....KKSSCCCWWWWWWWWWKddbKCCCCCSSSSKK....",
    ".....KKSCCCCWWWWWWWWWKbbbKCCCCCSSSSKK....",
    ".....KKSCCCWWWWWWWWWWKbbbKCCCCCSSSSKK....",
    ".....KKSCCCWWWWWWWWWWWKKKCCCCCCSSSSKK....",
    "....KKKERRRPPPPPKKKKKKPPRRRRRRRREEEKKK...",
    "....KKEERRRPPPPKHHHHHHKPPRRRRRRREEEEKK...",
    "....KKERRRRPPPKHHHHHHHHKPRRRRRRREEEEKK...",
    "....KKERRRRPPPKHJJJJHHHKPRRRRRRREEEEKK...",
    "....KKERRRRPPPKHJJJJHHHKPRRRRRRREEEEKK...",
    "....KKERRRPPPPKHJJJJGGHKPRRRRRRREEEEKK...",
    "...KKKRRRRPPPPKHJJJJGGHKPRRRRRRRREEEKKK..",
    "...KKERRRRPPPPKHJJJJHHHKPRRRRRRRREEEEKK..",
    "...KKERRRRPPPPPHJJJJHHHPPRRRRRRRREEEEKK..",
    "...KKEEEEEEEEEEEJJJJHHEEEEEEEEEEEEEEEKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const rail = { x: 4, y: 11, rows: [
    "......aa.....aa......aa....aa......",
    "......Ba.....Ba......Ba....Ba......",
    "......Ba.....Ba......Ba....Ba......",
    "......Ba.....Ba......Ba....Ba......",
    "KAAAAAaaAAAAAaaAAAAAAaaAAKKaaKKKKKK",
    "KKKKKKaaKKKKKaaKKKKKKaaKKKKaaKKKKKK",
    ".K....aa....Kaa......aa....aa....K.",
    ".K....aa....Kaa......aa....aa....K.",
    ".K....K.....K.........K.....K....K.",
    ".K....K.....K.........K.....K....K."
  ] };

  const beam = { x: 32, y: 9, rows: [
    "...............GGG...",
    "...........GGGGGGYYYY",
    ".......GGGGYYYYYYYYYY",
    "...GYYYYYYYYYYYFFFFFY",
    "YYYYYYFFFFFFFFFFFFFFY",
    "YFFFFFFFFFFFFFFFFFFFY",
    "YYYYYYYYYYYYYYYYYYYYY",
    "...GGGGGGGYYYYYYYYYYY",
    ".........GGGGGGGGG...",
    "...............GGG..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    paint(tower);
    const x = 12 + Math.min(18, Math.floor(t * 0.8));
    if (t < 28) {
      for (let y = 12; y <= 18; y++) {
        for (let i = Math.max(12, x - 3); i <= Math.min(30, x + 3); i++) {
          dot(i, y, Math.abs(x - i) < 2 ? "W" : "Y");
        }
      }
    }
    if (t > 16 && t < 36) {
      const length = Math.min(20, (t - 16) * 3, (36 - t) * 3);
      beam.rows.forEach((row, j) => {
        for (let i = 0; i < length; i++) dot(beam.x + i, beam.y + j, row[i]);
      });
    }
    paint(rail);
    return canvas;
  };
})();
return lighthouse_16bit;
},
function(){
const pinepeaks_16bit = (() => {
  // 朝もやの山並み　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", j: "#482333", V: "#154336", N: "#237942",
    U: "#4db349", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const peaks = { x: -2, y: 0, rows: [
    "........................KKK................................",
    ".......................KKKKK...............................",
    "......................KKKWKKK..............................",
    ".....................KKKWWWKK..............................",
    "....................KKKWWWWKKK.............................",
    "...................KKKWWWWWWKKK............................",
    "...................KKWWWWWWWaKK............................",
    "..................KKKWWWWWWWWKKK...........................",
    "..................KKWWWWWWWWWAKK...........................",
    ".................KKKWWWWWWWWWWKKK..........................",
    "................KKKWWWWWWWWWWWAKKK......KKK................",
    "................KKWWWWWWWWAAWWWaKK.....KKKKK...............",
    "...............KKKWWWWAWWAAAAAWAKKK...KKKWKKK..............",
    "..............KKKWWWWWAWWAAAAAAAAKKK.KKKWWCKK..............",
    "..............KKWWWWWAAAWAAAAAAAAaKKKKKWWCCKKK.............",
    ".............KKKWWWWAAAbAAAAAAAAAAKKKKWWWCCCKKK............",
    ".............KKWWWWWAAAbbAAAAAbbAAaKKCWWCCCCaKK............",
    "............KKKWWAWAAAbbbbAAAbbbaaAKaWWWCCCCCKKK...........",
    "...........KKKWAAAAAAcbbbbbAAbbSbaaaWWWCCCCCCCKKK..........",
    "..........KKKaAAAAAAccbbbbbbAbSSbaaWWCCCCCCCCCaKK..........",
    "........KKKKKcAAdcAAcbbbbbbbbSSbbbWCCbbCCCCCCCCKKK.........",
    ".......KKKKaaAdddcAccbbbbbbbSSSbbCCbbbbCSbCCCCCCKKK........",
    "......KKKaaacdddcccccbbbbbbSSSSbbbbbbbSSSbbbCCCCaKK........",
    "......KKaaacddddcccccbbbbbSSSSSbbbbbbSSSbbbbbCCCCKKK.......",
    ".....KKKaacddddcccccbbbbbSSSSSbbbbbSSSSSbbbbbbbCCaKK.......",
    ".....KKaaadddddcccccbbbbSSSSSSbbbbSSSSSSbbbbbbbbbCKKK......",
    "....KKKaadddddcccccbbbbSSSSSSSbbSSSSSSSbbbbbbbbbbaaKKK.....",
    "....KKaacddddccccbbbbbSSSSSSSSbSSSSSSSSbbbbbbbbbbbaaKK.....",
    "...KKKacdddccccbbbbbbSSSSSSSSSSSSSSSSaabbbbbbbbbbbaaKKK....",
    "...KKaadddcccbbbbbbbSSSSSSSSSSSSSSSaaaaaaabbbbbbbbbaaKKK...",
    "..KKKaddccccbbbbbbbSSSSSSSSSSSSSSaaaaaaaaaaabbbbbbbaaaKK...",
    "..KKaddccccbbbbbbbSSSSSSSSSSSSSSaaaaaaaaaaaaaaabbbbbaaKKK..",
    ".KKKdccccccbbbbbbSSSSSSSSSSSSSaaaaaaaaaaaaaaaaaaaabbaaaKKK.",
    ".KKacccccccbbbbbSSSSSSSSSSSSSaaaaaaaaaaaaaaaaaaaaaaabaaaKK.",
    "KKKccccccccbbaaaaSSSSSSSSSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK",
    "KKbbbcccccbaaaaaaaaaaaSSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKbbbbbbcaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const mist = { x: 3, y: 25, rows: [
    ".........CCCCCC...........WWWWWWWW..",
    ".....CCCWWWWWWWWWWCCCCWWWWWWWWWWWWCC",
    "CCCWWWWWWWWWWWWWWWWWWWWWWCCC........",
    "..CCCCCCCCCCCCCC....CCCCCC..........",
    "....................................",
    "....................................",
    "....................................",
    "......WWWWWWWWWWWWWWWWCCCCCCCC......",
    "............CCCCCCCCCCCCCCCCCC......"
  ] };

  const pines = { x: -2, y: 10, rows: [
    "...........................................KKK.............",
    "..........................................KKKKK............",
    ".........................................KKKNKKK...........",
    "........................................KKKNNVKK...........",
    "........................................KKNNNVKKK..........",
    ".......................................KKKNUNVVKKK.........",
    "......................................KKKNUNNNVVKKK........",
    "....................................KKKKNUNNNNVVVKK........",
    "...................................KKKKNNUNNNNVVVKKK.......",
    "..................................KKKNNNUNNNNNVVVVKKK......",
    "..................................KKNNNUNNNNVVVVVVVKKK.....",
    ".................................KKKNNUNNVVVVVVVVVVVKK.....",
    "................................KKKNNNVVVVVUNVVVVVVVKKK....",
    "...............................KKKNUVVVVVNUNNNVVKNNVVKK....",
    "...............................KKNNUNNVVNUNNNNVVVUNNVKK....",
    "..............................KKKNUNVVVNUNNNNNVVVVNVVKKK...",
    ".........KKK..................KKNNVVVNNNUNNNNNVVVVVVVVKK...",
    "........KKKKK.................KKVVNNUNNUNNNNNNVVVVVNVVKKK..",
    ".......KKKNKKK................KKKKNUNNUNNNNNVVVVVVVVVKVKK..",
    ".......KKNNNKK..........KKK..KKKNNUNNUNNNVVVVVVVVVVVVVKKK..",
    "......KKKNNNKKK........KKKKK.KKNNVNNNVVVVVVNNVVVVVVVVVKKK..",
    "......KKNUNVVKK.......KKKNKKKKKNNNVVVVNVNUNNNNVVVVVVVVVKK..",
    ".....KKKNUVVVKKK......KKNNNKKKNUNNVNUNNNUNNNNNVVVVNNVVVKKK.",
    ".....KKNVVVNVVKK.....KKKNNNKKNNUNVVUNNNNUNNNNNVVVVNNVVVVKK.",
    ".....KKVVUNNVVKK.....KKNUNVVKNUVVVVVNNNUNNNNNNVVVVVNVVKKKK.",
    ".....KKNNUNVVKKK....KKKNUVVVNVVVNNVVVNUNNNNNNNVVVVVVVVVKKKK",
    "....KKKNUVVVVVKKKKKKKKNVVVNVVVNUNNVVVUNNNNNNVVVVVVVVVVVVVKK",
    "....KKNVVVNNVVVKKKKKKKVVUNNVVNUNNNVVUNNNVVVVVVVVVVVVVVVVVKK",
    "...KKKVVUNNVVVVVVVVKKKNNUNVVNNUNNVVVVVVVVVVjjjVVVVVVVVVVVKK",
    ".KKKKKNUNVVVVVVVVVVVVNNUVVVVNUNVVVVVVjjVVVVjjjVVVjjjVVVVVKK",
    "KKKKVNNVVVjjVVVVVVVVNNVVVjNNNVVVjjVVVVjVVVVjjjVVVjjjVVVVVKK",
    "KKVVVVVVVjjjVVVVVVVVVVVVjjVVVVVjjjVVVVVVVVVjjjVVVjjjVVVVVKK",
    "KKVVVVVVVjjjVVVVVVVVVVVVjjjVVVVjjjVVjjjVVVVjjjVVVjjjVVVVVKK",
    "KKVVVVVVVjjjVVVVVVVVVVVVjjjVVVVjjjVVjjjVVVVjjjVVVjjjVVVVVKK",
    "KKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const breeze = t * Math.PI / 36;
    paint(peaks);
    bend(mist, (j) => 5 + 5 * Math.sin(breeze - j / 7));
    paint(pines);
    return canvas;
  };
})();
return pinepeaks_16bit;
},
function(){
const managem_16bit = (() => {
  // 魔力のしずく計　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const bottle = { x: 0, y: -2, rows: [
    "....................KKK....................",
    "...................KKKKK...................",
    "..................KKKAKKK..................",
    ".................KKKAWAKKK.................",
    ".................KKAWCAAKK.................",
    "................KKKWWCCAKKK................",
    "...............KKKAWWCCCAKKK...............",
    "..............KKKAWWWaCCAAKKK..............",
    "..............KKAWWWaaaCCAAKK..............",
    ".............KKKWWWWaaaaCCAKKK.............",
    "............KKKAWWWaabaaCCCAKKK............",
    "...........KKKAWWWaabbbaaCCAAKKK...........",
    "...........KKAWWWaabbbbbaaCCAAKK...........",
    "..........KKKWWWWaabbabbaaaCCAKKK..........",
    ".........KKKWWWWaabbaaabbaaCCCAKKK.........",
    "........KKKAWWWaabbbaaabbbaaCCCAKKK........",
    "........KKAWWWaabbbaaaaabbbaaCCAAKK........",
    ".......KKKWWWWaabbaaaaaaabbaaaCCAKKK.......",
    "......KKKWWWWaabbbaaaaaaaabbaaCCCAKKK......",
    ".....KKKWWWWaabbbaaaaaaaaabbbaaCCCAKKK.....",
    ".....KKAWWWaabbbbaaaaaaaaaabbbaaCCAAKK.....",
    "....KKKWWWWaabbbaaaaaaaaaaaabbaaaCCAKKK....",
    "...KKKWWWWaabbbaaaaaaaaaaaaabbbaaCCCAKKK...",
    "..KKKWWWWaabbbbaaaaaaaaaaaaaabbbaaCCCAKKK..",
    "..KKAWWWaabbbbaaaaaaaaaaaaaaaabbbaaCCAAKK..",
    ".KKKWWWWaabbbaaaaaaaaaaaaaaaaaabbaaaCCAKKK.",
    "KKKWWWWaabbbbaaaaaaaaaaaaaaaaaabbbaaCCCAKKK",
    "KKSSSSaabbbbaaaaaaaaaaaaaaaaaaaabbbaaAABBKK",
    "KKKSSSSaabbbbaaaaaaaaaaaaaaaaaabbbaaAABBKKK",
    ".KKKSSSSaabbbaaaaaaaaaaaaaaaaaabbaaaAABKKK.",
    "..KKSSSSaabbbbaaaaaaaaaaaaaaaabbbaaAABBKK..",
    "..KKKSSSSaabbbaaaaaaaaaaaaaaabbbaaAABBKKK..",
    "...KKKSSSSaabbbaaaaaaaaaaaaaabbaaAABBKKK...",
    "....KKKSSSSaabbbaaaaaaaaaaaabbaaaABBKKK....",
    ".....KKBSSSaabbbaaaaaaaaaaabbbaaABBBKK.....",
    ".....KKKSSSSaabbbaaaaaaaaaabbaaAABBKKK.....",
    "......KKKSSSSaabbaaaaaaaaabbaaAABBKKK......",
    ".......KKKSSSSaabbaaaaaaabbaaaABBKKK.......",
    "........KKBSSSaabbbaaaaaabbaaABBBKK........",
    "........KKKBSSSaabbaaaaabbaaABBBKKK........",
    ".........KKKSSSSaabbaaabbaaAABBKKK.........",
    "..........KKKSSSSaabaaabaaaABBKKK..........",
    "...........KKBSSSaabbabbaaABBBKK...........",
    "...........KKKBSSSaabbbaaABBBKKK...........",
    "............KKKSSSSaabaaABBBKKK............",
    ".............KKKSSSSaaaaBBBKKK.............",
    "..............KKBSSSaaaABBBKK..............",
    "..............KKKBSSSaSBBBKKK..............",
    "...............KKKBSSSSBBKKK...............",
    "................KKKSSSBBKKK................",
    ".................KKBSSBBKK.................",
    ".................KKKBSBKKK.................",
    "..................KKKBKKK..................",
    "...................KKKKK...................",
    "....................KKK...................."
  ] };

  const glints = { x: 9, y: 15, rows: [
    "........nn..............",
    ".......nnn..............",
    "......WWn...............",
    ".....WWWn...............",
    ".....WWn................",
    "....WWW.................",
    "....WW..................",
    "...nnn..................",
    "..nnn...................",
    "..nn....................",
    "WW......................",
    "WW......................",
    "WW......................",
    "......................dd",
    ".....................ddd",
    ".....................dd.",
    "....................ddd.",
    "...................ddd..",
    "..................ddd...",
    "..................dd....",
    ".................ddd....",
    ".................dd....."
  ] };

  const stand = { x: 4, y: 33, rows: [
    "....KKKK....................KKKK....",
    "...KKKKKKK................KKKKKKK...",
    "...KKBBKKKKK............KKKKKBBKK...",
    "...KKKBBBKKKKK........KKKKKBBBKKK...",
    "....KKBBBBBKKKK......KKKKBBBBBKK....",
    "....KKKBSBBBBKKK....KKKBBBSWWKKK....",
    ".....KKBBSBBBBKKK..KKKBBSSWWWKK.....",
    ".....KKKBCCBBBBKKKKKKBBSSWWWKKK.....",
    "......KKBCCCBBBBKKKKBBSSWWWKKK......",
    "......KKKBCCCSaaaaaaaSSWWWBKK.......",
    ".......KKBBCCaadddccaaSWWBKKK.......",
    "....KKKKKKBSCadWWddccaSSBBKKKK......",
    "...KKKKKBBBBaadWWddccaaSBBKKKKKK....",
    "..KKKBBBBBSSaadddddccaaBBBBBBKKKK...",
    "..KKBBBBSSSSaacdddcccaaSSBBBBBBKKK..",
    ".KKKBBSSSSSSSacccccccaSSSSSBBBBBKK..",
    ".KKBBSSSSSSSSaacccccaaSSSSSSSBBBKKK.",
    "KKKBAAAWWWWWWWaaaaaaaAAAAAAAAAAABKK.",
    "KKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAABKKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(bottle);
    const level = 39 - Math.min(31, Math.floor(((t + 22) % 64) * 0.73));
    for (let y = level; y <= 42; y++) {
      const width = Math.floor((17 - Math.abs(y - 25)) * 0.78);
      for (let i = -width; i <= width; i++) {
        const surface = level + Math.round(Math.sin((i + t) * Math.PI / 8));
        if (y < surface) continue;
        const shade = i > 4 || y > 34 ? "c" : "d";
        dot(21 + i, y, y <= surface + 1 ? "n" : shade);
      }
    }
    for (let i = 0; i < 4; i++) {
      const y = 37 - (t + 7 * i) % 32;
      const x = 21 + Math.round(4 * Math.sin((i * 23 + t) * Math.PI / 16));
      if (y > level + 2 && y > 15 && y < 36) disk(x, y, i % 2, "W");
    }
    paint(glints);
    paint(stand);
    return canvas;
  };
})();
return managem_16bit;
},
function(){
const padlock_16bit = (() => {
  // 解錠する南京錠　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const shackle = { x: 6, y: 2, rows: [
    "..............KKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKK...........",
    ".........KKKKKKBBBBBBBKKKKKK.........",
    "........KKKKBBBAAAAAAABBBKKKK........",
    "......KKKKBBAAWWWWWWCCCAABBKKKK......",
    ".....KKKKBAWWWWWWWWWCCCCCCABKKKK.....",
    "....KKKBBAWWWWWWWWWWCCCCCCCABBKKK....",
    "....KKBBAWWWWWWWWWWWCCCCCCCCABBKK....",
    "...KKKBAWWWWWWAAAAAAAAACCCCCCABKKK...",
    "..KKKBAWWWWWAAAABBBBBAAAACCCCCABKKK..",
    "..KKBAWWWWWAAABBKKKKKBBAAACCCCCABKK..",
    ".KKKBWWWWWAABBKKKKKKKKKBBAACCCCCBKKK.",
    ".KKBAWWWWAABBKKKK...KKKKBBAACCCCABKK.",
    ".KKBAWWWWAABKKK.......KKKBAACCCCABKK.",
    "KKKBWWWWAABKKK.........KKKBAACCCCBKKK",
    "KKBAWWWWAABKK...........KKBAACCCCABKK",
    "KKBAWWWWABKKK...........KKKBACCCCABKK",
    "KKBAWWWWABKK.............KKBAWCCCABKK",
    "KKBAWWAAABKK.............KKBAWCCAABKK",
    "KKBAWWAAABKK.............KKBAWCCAABKK",
    "KKBAWWAAABKK.............KKBAWCCAABKK",
    "KKBAWWAAAAKK.............KKAAWCCAABKK",
    "KKBAWWAAAAKK.............KKAAWCCAABKK",
    "KKBAWWAAAAKK.............KKAAWCCAABKK",
    "KKBAWWAAAAKK.............KKAAWDDDDDKK",
    "KKBAWWAAAAKK.............KKAAWDDDDDKK",
    "KKBAWWAAAAKK.............KKAAWDDDDDKK",
    "KKBAWWAAAAKK.............KKAACCCAABKK",
    "KKBAWWAAAAKK.............KKAACCCAABKK",
    "KKBAWWAAAAKK.............KKAAAAAAABKK",
    "KKBAWWAAAAKK.............KKABSSSSSBKK",
    "KKBAWWAAABKK.............KKBBBBBBBBKK",
    "KKBAWWAAABKK.............KKKKKKKKKKKK",
    "KKBAWWAAABKK..............KKKKKKKKKK.",
    "KKBAAAAAABKK.........................",
    "KKBAAAAAABKK.........................",
    "KKBBBBBBBBKK.........................",
    "KKKKKKKKKKKK.........................",
    ".KKKKKKKKKK.........................."
  ] };

  const caseGold = { x: 1, y: 26, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKK...",
    "..KKKGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGKKK..",
    ".KKKGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGKKK.",
    "KKKGGYWWWWWWWWYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGKKK",
    "KKOGYYWWWWWWWWYYYFFYYYYYYYYYGGGGGGGGGGGYYYYGOKK",
    "KKOGYYYYYYYYYYYYFFFYYHHHHHYGGGGGGGGGGGGGYYYGOKK",
    "KKOGYYYYYYYYYYYFFFYHHKKKKKHHGGGGGGGGGGGGGYYGOKK",
    "KKOGYYYYYYYYYYFFFYHKKKKKKKKKHGGGGGGGGGGGGGYGOKK",
    "KKOGYYYYYYYYYFFFYYKKKDDDDKKKKGGGGGGGGGGGGGYGOKK",
    "KKOGYYYYYYYYFFFYYHKKKDDDDKKKKHGGGGGGGGGGGGYGOKK",
    "KKOGYYYYYYYFFFYYYHKKKKKKKKKKKHGGGGGGGGGGGGYGOKK",
    "KKOGYYYFFOFFFYYYYHKKKKKKKKKKKHGGGGGGGGFFOGYGOKK",
    "KKOGYYYOOOFFYYYYYHKKKKKKKKKKKHYGGGGGGGOOOGYGOKK",
    "KKOGYYYOOOFYYYYYYHKKKKKKKKKKKHGGGGGGGGOOOGYGOKK",
    "KKOGYYYFFFYYYYYYYYKKKKKKKKKKKYGGGGGGGGGGGGYGOKK",
    "KKOGYYFFFYYYYYYYGYHKKKKKKKKKHYGGGGGGGGGGGGYGOKK",
    "KKOGYYFFYYYYYYYGGGYHKKKKKKKHYGGGGGGGGGGGGGYGOKK",
    "KKOGYYYYYYYYYYGGGGGYKKKKKKKYGGGGGGGGGGGGGGYGOKK",
    "KKOGGYYYYYYYYGGGGGGGKKKKKKKKGGGGGGGGGGGGGGGGOKK",
    "KKOGGGYYYYYYGGGGGGGKKKKKKKKKGGGGGGGGGGGGGGGGOKK",
    "KKOOGGGYGYYGGGGGGGGKKKKKKKKKYYYYYYYYYYGGGGGOOKK",
    "KKHOOGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYYYGGGGOOHKK",
    "KKHHOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHKK",
    "KKKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK",
    ".KKKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 18, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const open = Math.min(1, Math.max(0, (t - 6) / 5), Math.max(0, (39 - t) / 4));
    const swing = Math.max(0, Math.min(1, (t - 11) / 6, (35 - t) / 6));
    tilt(shackle, 12, 32, -0.33 * swing, 0, -Math.round(8 * open));
    paint(caseGold);
    return canvas;
  };
})();
return padlock_16bit;
}
]);
