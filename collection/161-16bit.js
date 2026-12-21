window.pixelBatch("161-16bit",[
function(){
const fisher_16bit = (() => {
  // 釣り人　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", s: "#f39964",
    t: "#ffdab3"
  };

  const angler = { x: -3, y: -2, rows: [
    "..............KKKKKKKKK...................",
    "..........KKKKKKKKKKKKKKKKK...............",
    "........KKKKKKKbbbbbbbKKKKKKK.............",
    ".......KKKKbcccccccccccbbbKKKK............",
    "......KKKcccccccccccccccccbbKKK...........",
    ".....KKKccdddddddddccccccccbbKKK..........",
    "....KKKcdddnnnnnnddddcccccccbbKKK.........",
    "...KKKccdddnnnnnnddddccccccccbbKKK........",
    "...KKacddddnnnnnndddddcccccccbbaKK........",
    "...KKcccdddddddddddddcccccccccbbKK........",
    "..KKKcccdddddddddddddcccccccccbbKKK.......",
    "..KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK.......",
    "..KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK.....",
    "..KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKKK....",
    ".KKKHbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK...",
    ".KKHbdddddddddddddddddddddddddddddddbKKK..",
    ".KKabccccccccccccccccccccccccccccccbbaKK..",
    "KKKHabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK..",
    "KKHHJaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "KKHHHJJJaaabbbbbbbbbbbbbbbaaaJJJJKKKKK....",
    "KKHHHHJJJJaaaaabbbbbbbaaaaattKKJJJKKK.....",
    "KKHHHHJJJJJJaaaaaaaaaaaaatttKWWKtJJKK.....",
    "KKHHHHHJJJJJJJJJaaaaaKttttttKWWKttKKK.....",
    "KKKHHHHHJJJJJJJttKKWWKttttttKKKKttKK......",
    ".KKHHHHHHJJJJJtttKKKKKttttttKQQKttKK......",
    ".KKHHHHHHHJJJJtttKQQQKtttttttKKttKKK......",
    ".KKKHHHHHHJJJtttttKKKttttttttttttKK.......",
    "..KKKHHHHHHJstPPPPPttttttHHtttttKKK.......",
    "...KKHHHHHHHstPPPPPttttHHtttttttKK........",
    "...KKKHHHHHHHstttttttttttttttttKKK........",
    "....KKKKHHHHHHsstttttttttttttOOJKKK.......",
    ".....KKKZHHHHHHHstttttttttttzZOOJKKKKKK...",
    ".....KKZXXXHHHHHHHHstttttXXXXZZOJJKKKKKKK.",
    "....KKKQZXXXXXXHHHHHXXXXXXXXZZQOOJKKKTKKKK",
    "...KKKOOOOOOZZZZZZZZZZZZZZZZZQOOOOJKTDDDKK",
    "..KKKOYYYYYYOQQQQQQQQQQQQQQQQOOOOOOTDDDDKK",
    "..KKHGGGGGGGOHYGGGGGJJJGGGGOOOOOOOTDDDDDKK",
    "..KKHGGGGGGGOHYGGGGGJJJGGGGOOOOOOTDDDDDKKK",
    "..KKHGGGGGGGOHYGGGGGJJJGGGGOOOOOOTDDDDKKK.",
    "..KKHGGGGGGGOHYGGGGGJJJGGGGGOODDDDDDDKKK..",
    "..KKHGGGGGGGOHYGGGGGJJJGGGGGJDDDDDDDKKK...",
    "..KKHGGGGGGGOHOOOOOGJJJGGGGGDDDDDDDDKK....",
    "..KKHOGGssssOHOOOOOGJJJGGGGBDDDDDDDBKK....",
    "..KKKHOstttssYYGGGGGJJJGGGGBDDDDDDDBKK....",
    "..KKJOHtttttsHYGGGGGJJJGGGGBBDDDDDBBKK....",
    "..KKJGHstttssHYGGGGGJJJGGGGGBBDDDBBKKK....",
    ".KKKOGGHssssHGGGGGGGJJJGGGGGDBBBBBKKK.....",
    ".KKJOOOOHHHHOOOOGGGGJJJGGGGGOOBBBKKK......",
    ".KKJJJJJOOOOOOOOOOOOJJJOOOOOOOOOJJKK......",
    ".KKKKKKDBBBBBBBBOOOOOOOOOOJJJJJJJJKK......",
    "..KKKKKDBBBBBBBBKDKJJJJJJJJJJJJKDKKK......",
    ".....KKDBBBBBBBBKDKKKJJJJBBBBBBKDKK.......",
    ".....KKDBBBBBBBBKDKKKDBBBBBBBBBKDKK.......",
    ".....KKDKBBBBBBKKDKKKDKBBBBBBBKKDKK.......",
    ".....KKKDKKKKKKKDKKKKKDKKKKKKKKDKKK.......",
    "......KKKDDDDDDDKKK.KKKDDDDDDDDKKK........",
    ".......KKKKKKKKKKK...KKKKKKKKKKKK.........",
    "........KKKKKKKKK.....KKKKKKKKKK.........."
  ] };

  const hand = { x: 24, y: 30, rows: [
    "....KKKKK....",
    "..KKtttssK...",
    ".KtttttttsK..",
    "KtttttttttsK.",
    "KtttttttttsHK",
    "KtttttttttsHK",
    "KHtttttttsHHK",
    ".KHHtttssHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const float = { x: 47, y: 31, rows: [
    "....KKK....",
    "...KEEEK...",
    "...KEEEK...",
    "...KEEEK...",
    "...KEEEK...",
    "..KPEEERK..",
    ".KPPPPPREK.",
    ".KPPPPPRRK.",
    "KMPPPPPRRMK",
    "KMRPPPRRRMK",
    "KWWWWWWWWWK",
    "KWWWWWWWWWK",
    "KWWWWWWWWWK",
    ".KMRRRRRMK.",
    ".KMMEEEMMK.",
    "..KMMMMMK..",
    "...KKKKK...",
    "...KKKKK...",
    "...KKKKK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 56;
    const pull = (1 - Math.cos(t * Math.PI / 28)) / 2;
    paint(angler);
    const tip = 17 - Math.round(13 * pull);
    let x = 30, y = 34;
    for (let i = 0; i <= 56; i++) {
      const u = i / 56;
      x = 30 + Math.round(22 * u);
      y = Math.round((1 - u) * 34 + tip * u - 50 * u * (1 - u));
      disk(x, y, 1, "K");
      dot(x, y, "T");
    }
    const lift = Math.round(20 * pull);
    for (let j = tip; j < 36 - lift; j++) dot(52, j, "B");
    paint(float, 0, -lift);
    paint(hand);
    return canvas;
  };
})();
return fisher_16bit;
},
function(){
const ghost_16bit = (() => {
  // シーツのおばけ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", r: "#de4180",
    p: "#ff90b5"
  };

  const sheet = { x: -2, y: -1, rows: [
    "........................KKKKKK........................",
    ".....................KKKKKKKKKKK......................",
    "..................KKKKKKKBBCCKKKKK....................",
    "...............KKKKKKKBBWWWWWCCKKKKK..................",
    ".............KKKKKKBWWWWWWWWWWWWWKKKK.................",
    "............KKKKBBWWWWWWWWWWWWWWWWWKKKK...............",
    "...........KKKBBBWWWWWWWWWWWWWWWWWWWKKKK..............",
    "...........KKBBCWWWWWWWWWWWWWWWWWWWWWBKKK.............",
    "..........KKKBBWWWWWWWWWWWWWWWWWWWWWWWCKKK............",
    ".........KKKBBWWWWWWWWWWWWWWWWWWWWWWWWWCKK............",
    ".........KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK...........",
    ".....KKKKKKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK...........",
    "...KKKKKKKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK..........",
    ".KKKKKAKKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK..........",
    "KKKKWAAAKBBWWWWWWWWWWWWWWWWWWWWWWWWWKKKKWWKK..........",
    "KKAAWWWAABBWWWWWWWWWWKKKKKWWWWWWWWWKKKWWKWKKK..KKK....",
    "KKAAWWWWWAAWWWWWWWWWKKKKWWKWWWWWWWWKKKWWKWBKK.KKKKKK..",
    "KKAWWWWWWWAWWWWWWWWWKKKKWWKWWWWWWWWKKKKKKWWKKKKKCKKKK.",
    "KKKWWWWWWWWWAWWWWWWWKKKKKKKWWWWWWWWKKKKKKWWBKKKCCCCKKK",
    ".KKWWWWWWWWWWWWWWWWWKKKKKKKWWWWWWWWKKKKKKWWBKKCCCCCCKK",
    ".KKAWWWWWWWWWWWWWWWWKKKKKKKWWWWWWWWKKKKKKWWBKCCCCCCCKK",
    ".KKAAAWWWWWWWWWWWWWWKKKKKKKWWWWWWWWKBBBBKWWCCCCCCCCCKK",
    ".KKKAAAAWWWWWWWWWWWWKBBBBBKWWWWWWWWWKKKKWWCCCCCCCCCKKK",
    "..KKKAAAAAWWWWWWWWWWWKKKKKWWWWWWWWWWWWWWWCCCCCCCCCCKK.",
    "...KKKKAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWpppppCCCCCCCCKK.",
    "....KKKBAAAAAAWWpppppppWWWWWWWKKKKKWWWpppppCCCCCCCKKK.",
    ".....KKBBAAAAAWWpppppppWWWWWWKKKKKKKWWWWWCCCCCCCCKKK..",
    ".....KKBAAAAAAWWWWWWWWWWWWWWKKKKKKKKKWWWWCCCCCCCKKK...",
    ".....KKBAAACAWWWWWWWWWWWWWWKKKKKKKKKKKWWCCCCCCCKKK....",
    ".....KKBAAACCCWWWWWWWWWWWWWKMMMMMMMMMKWWWCCCCKKKK.....",
    ".....KKBAAACCCWWWWWWWWWWWWWWMMMMMMMMMWWWWCCCBKKK......",
    ".....KKBAACCCCWWWWWWWWWWWWWWMMMMMMMMMWWWWCCABKK.......",
    ".....KKBAACCCCWWWWWWWWWWWWWWWWKKKKKWWWWWWWCABKKK......",
    ".....KKBACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABBKK......",
    "....KKKBACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABBKKK.....",
    "....KKBBCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABBBKK.....",
    "...KKKBACCCCCWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWAABBKKK....",
    "...KKBBACCCCCWWWWCCCWWWWWCWWWWWWWWWCCWWWWWWCAABBKK....",
    "..KKKBACCCCCWWWWCCCWWWWCCCCWWWWWWWCCCCCWWWWWAABBKKK...",
    "..KKBBACCCCCWWWCCCCWWWCCCCCCWWWWWCCCCCCCCCWWCAABBKK...",
    ".KKKBACCCCCCWCCCCCCWCCCCCCCCCWWWCCCCCCCCCCCCCAAABKKK..",
    ".KKBBACCCCCCCCCCCCCCCCCCACCCCCWCCCCCCCAACCCCCCAAABKK..",
    "KKKBACCCCAACCCCCCCCCCCAAAAACCCCCCCCCAAAAAACCCCAAABKKK.",
    "KKBBACCAAAAACCCCCCCCAAAAAAAAACCCCCAAAABAAAAAACCAAABKK.",
    "KKBAAAAAAAAAACCCCCAAAAAAAAAAAAACAAAAABBBAAAAAAAAABBKK.",
    "KKKKBBAAAAAAAACCAAAAAAABAAAAAAAAAAAABBBBBAAAAAAABBKKK.",
    ".KKKKKBBBBAAAAAAAAAAABBBBBAAAAAAAABBBBBKBBBAAABBBKKK..",
    "...KKKKKBBBAAAAAAAABBBBBBBBBAAAAABBBBBKKKKBBABBBKKK...",
    ".....KKKKKBBAAAAABBBBBBBKBBBBBAABBBBBKKKKKKBBBBKKK....",
    ".......KKKKBBAABBBBBBBKKKKKBBBBBBBBBKKK..KKKKBKKK.....",
    ".........KKKBBBBBBBBKKKKKKKKBBBBBBBKKK....KKKKKK......",
    "..........KKKBBBBBKKKKK...KKKKBBBBKKK.......KKK.......",
    "...........KKKBBKKKKK......KKKKKBKKK..................",
    "............KKKKKKK..........KKKKKK...................",
    ".............KKKK..............KKK...................."
  ] };

  const tongue = { x: 26, y: 27, rows: [
    "....KKK....",
    "...KEEMK...",
    "..KrEErMK..",
    ".KrrEErrMK.",
    "KrrrEErrrMK",
    "KrrrEErrrMK",
    "KrrrrrrrrMK",
    "KrrpppprrMK",
    "KMrpppprMMK",
    ".KMppppMMK.",
    "..KMrrMMK..",
    "...KMMMK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const bob = Math.round(2 * Math.sin(phase));
    bend(sheet, (_, y) => Math.max(0, y - 28) * Math.sin(phase * 2 + y / 5) / 8, bob);
    const length = Math.round(12 * Math.max(0, Math.sin(phase)));
    tongue.rows.forEach((row, j) => {
      const y = tongue.y + j + length - 12;
      if (y < 28) return;
      for (let i = 0; i < row.length; i++) dot(tongue.x + i, y + bob, row[i]);
    });
    return canvas;
  };
})();
return ghost_16bit;
},
function(){
const raccoon_16bit = (() => {
  // 洗うアライグマ　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    F: "#fff2ce", d: "#64ceff"
  };

  const raccoon = { x: -2, y: -1, rows: [
    "...................KKKKK...................KKKKK........",
    ".................KKKKKKKKK...............KKKKKKKKK......",
    "................KKKKDDDKKKK.............KKKKDDDKKKK.....",
    "...............KKKDDDDDDDKKK.KKKKKKKKKKKKKDDDDDDDKKK....",
    "..............KKKDDDSSSDDDKKKKKKKKKKKKKKKDDDCCCDDDKKK...",
    ".............KKKDDSSSSSSSDDKKKBBBBBBBBBKDDDCCCCCDDDKK...",
    ".............KKDDSSSSKKKSSSSSSSSSSSSSSSSBBBCKKKCCDDKK...",
    "............KKKDDSSSKKKSSSSSSSSSSSSSSSSSSSBBBKKKCDDKKK..",
    "............KKDDDSSKKSSSSAAAAAAAAASSSSSSSSSSBBBKKCDDKK..",
    "............KKDDSSKKSSSAAAAAAAAAAAAASSSSSSSSSBBBKCDDKK..",
    "............KKDDSSKSSAAAAAAAAAAAAAAAAASSSSSSSSBBBCDDKK..",
    "............KKDDSSSSSAAAAAAAAAAAAAAAAASSSSSSSSSBBBDKKK..",
    "............KKDDDSSSAAAAAAAAAAAAAAAAAAASSSSSSSCSBBBKKK..",
    "............KKKDDSSSAAAAAAAAACCCAAAAAAASSSSSSCCCCBBBKKK.",
    ".............KKDSSSSAAAAACCCCCCCCCAAAAASSSSCCCCCCCBBDKK.",
    ".............KKKSSSSSACCCCCCCCCCCCCAAASSSSCCCCCCCCCBBKK.",
    ".............KKKSSSSSCCCCKKKKCCCCCCCAASSSCCCCKKKKKKKCKKK",
    ".............KKDSSSCCCCKKKKKKDDDKCCCCCSCCCCCKKDDDKKKKCKK",
    ".............KKDSSCCKKKKKKKKDDWWWKKKCCCCCCCKKDDWWDKKKCKK",
    ".............KKDBCKKKKKKKKKDDDWWWDKKKCCCCCKKDDDWWDDKKKKK",
    ".............KKDBSCKKKKKKKDDDDWWWDDKKKCCCKKKDDDDDDDKKKKK",
    ".............KKDBBCKKKKKKKDDDDDDDDDKKKFFFKKKDDDDDDDKKDKK",
    ".............KKKDBBCKKKKKKDDDDDDDDDFFFFKKSSSKKDDDDKKDKKK",
    "..............KKDBBBKKKKKKKDDDDDDDFFFFKKKSSSKKKDDKKCDKK.",
    "..............KKDDBBCCKKKKKKDDDDDFFFFFKKKKKKKKKFKCCDDKK.",
    "..............KKKDDBBCPPPPPKKDDDFFFFFFKKKKKKKKKFFCCDKKK.",
    "...............KKKDDBBPPPPPKKKKCFFFFFFFKKKKKKKFFFCDKKK..",
    "................KKKDDBCCCCCCCCCCFFFFFFFFFKKKFFFFFCKKK...",
    "......KKKK......KKKSDDBCCCCCCCCCCFFFFFFFFFFFFFFFCKKK....",
    ".....KKKKKKKK...KKSSSDDDBCCCCCCCCCFFFFFFFFFFFFFCCKK.....",
    "...KKKKBBKKKKKKKKKSSSSDDDDBBCCCCCCCFFFFFFFFFFFCKKKK.....",
    "..KKKKKBBBBBKKKKKSSSSSSSDDDDDDBBCCCCCCFFFFFDDAKKKK......",
    ".KKKKKKKBBBBBBBBKSSSSSSSSSSDDDDDDDDCCCCDDDAAAAKKK.......",
    "KKKKKKKKBSSSDDDDBSSSSSSSSSSSAAADDDDDDDAAAAAAAAAKK.......",
    "KKKKKKKKKSSSDDDDDSSSSSSSSSSSAAAAAAAAAAAAAAAAAAAKKK......",
    "KKKKKKKKKSSSDDDDDSSSSSSSSSSAAAAAAAAAAAAAAAAAAAAAKK......",
    "KKKKKKKKKSSSDDDDDSSSSSSSSSSAAAAAAAAAAAAAAAAAAAAAKK......",
    "KKKKKKKKKKSSSDDDDSSSSSSSSSSAAAAAAAAAAAAAAAAAAAAAKK......",
    ".KKKKKKKKKSSSDDDDBSSSSSSSSSAAAAAAAAAAAAAAAAAAAAAKK......",
    ".KKKKKKKKKBSSSDDDDSSSSSSSSSAAAAAAAAAAAAAAAAAAAAAKK......",
    ".KKKKKKKKKKSSSDDDDBSSSSSSSSSAAAAAAAAAAAAAAAAAAAKKK......",
    ".KKKKKKKKKKBSSSDDDDBSSSSSSSSAAAAAAAAAAAAAAAAAAAKK.......",
    "..KKKKKKKKKKSSSDDDDBBSSSSSSSSAAAAAAAAAAAAAAAAAKKK.......",
    "...KKKKKKKKKBBBBDDDDBDDDDDDDDAAAAAAADDDDDDDAAAKK........",
    "....KKKKKKKKKKKKDDDDDBBBBBBBDDAAAAADBBBBBBDDAKKK........",
    "......KKKKKKKKKKKKKKBBBBBBBBBDKAAAKBBBBBBBBDKKK.........",
    ".......KKKKKKKKKKKKKBBBBBBBBBDKBBAKBBBBBBBBDKKK.........",
    "................KKKKBBBBBBBBBDKBBBKBBBBBBBBDKKK.........",
    ".................KKKBBBBBBBBBDKDDDKDBBBBBBDDKKK.........",
    ".................KKKDBBBBBBBDDKDDDKKDDDDDDDKKKK.........",
    ".................KKKKDDDDDDDDKKKKKKKKKKKKKKKKK..........",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...................KKKKKKKKKKKK....KKKKKKKKK............",
    "....................KKKKKKKKKK.........................."
  ] };

  const paw = { x: 26, y: 30, rows: [
    ".....KKKKKKK.....",
    "...KKBBBBBDDKK...",
    "..KBBBBBBBBBDDK..",
    ".KBBBBBBBBBBBDDK.",
    "KBBBBBBBBBSSSBDKK",
    "KKBBBBBBBBSSSDDKK",
    "KKKBBBBBBBBBDDKKK",
    ".KKKKBBBBBDDKKKK.",
    "..KKKKKKKKKKKKK..",
    "...KKKKKKKKKKK...",
    "......KKKKK......"
  ] };

  const rightPaw = { x: 35, y: 35, rows: [
    ".....KKKKKKK.....",
    "...KKBBBBBDDKK...",
    "..KBBBBSSSSSDDK..",
    ".KBBBBBSSSSSBDDK.",
    "KBBBBBBBBBBBBBDKK",
    "KKBBBBBBBBBBBDDKK",
    "KKKBBBBBBBBBDDKKK",
    ".KKKKBBBBBDDKKKK.",
    "..KKKKKKKKKKKKK..",
    "...KKKKKKKKKKK...",
    "......KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const t = frame % 32;
    const rub = Math.round(3 * Math.sin(t * Math.PI / 4));
    paint(raccoon);
    paint(rightPaw, -rub, -1);
    paint(paw, rub);
    for (let i = 0; i < 3; i++) {
      const age = (t + 3 * i) % 8;
      const x = 43 + age + i;
      const y = 38 - age * 2 + Math.round(age * age / 5) - i * 2;
      disk(x, y, 1, "d");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return raccoon_16bit;
},
function(){
const fan_16bit = (() => {
  // 舞いの扇　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a"
  };

  const pin = { x: 21, y: 40, rows: [
    ".....KKK.....",
    "..KKKDDDKK...",
    ".KBBBBBBBDK..",
    ".KBBBGGGBDDK.",
    "KBBBYYYGGBDK.",
    "KBBHYYYGGHDKK",
    "KBBHYYYGGHDKK",
    "KKBHHGGGHHDKK",
    ".KBBHHHHHDKK.",
    ".KKKKHHHKKKK.",
    "..KKKKKKKKK..",
    "...KKKKKKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 4, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const age = (t + 28) % 56;
    const spread = 0.12 + 0.88 * Math.min(1, age / 15, (56 - age) / 15);
    const start = -1.05, end = start + 2.1 * spread;
    for (let y = -34; y <= 0; y++) {
      for (let x = -31; x <= 31; x++) {
        const radius = Math.hypot(x, y);
        const angle = Math.atan2(x, -y);
        const unit = (angle - start) / (end - start);
        const sector = unit * 12;
        const ridge = Math.abs(sector - Math.round(sector)) * radius * spread;
        if (angle < start - 0.05 || angle > end + 0.05 || radius > 33) continue;
        const rib = Math.abs(sector - 2 * Math.round(sector / 2)) * radius * spread;
        let color = rib < 4.8 ? "K" : ".";
        if (radius >= 13) {
          color = Math.floor(sector) % 2 ? "G" : "Y";
          if (Math.abs(radius - 17 - 1.3 * Math.sin(sector * 2)) < 1) color = "O";
          if ((unit - 0.5) ** 2 * 2000 + (radius - 25) ** 2 < 34) color = "R";
          if (radius > 30) color = "M";
          else if (ridge < 1.3) color = color === "R" ? "E" : "T";
          if (unit < 0 || unit > 1 || radius > 31.5 || radius < 14) color = "K";
        }
        dot(27 + x, 46 + y, color);
      }
    }
    paint(pin);
    return canvas;
  };
})();
return fan_16bit;
},
function(){
const taco_16bit = (() => {
  // 彩りタコス　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const shell = { x: -2, y: 6, rows: [
    ".......................KKKKKKKK............................",
    ".....................KKKKKKKKKKKKKKKKK.....................",
    "...................KKKKKJJJJJJKKKKKKKKKK...................",
    ".................KKKKKJJJJJJJJJJJJJJJKKKKK.................",
    "...............KKKKKJJJJJGGGGGGJJJJJJJJKKKK................",
    ".............KKKKKJJGGGGGGGGGGGGGGGJJJJJJKKKK..............",
    "............KKKKJJGGGGGGGGGGGGGGGGGGGGGJJJKKKKK............",
    "...........KKKJJJGGGGGNGGGGGGGGGGGGGGGGGGNNJKKKKK..........",
    "..........KKKJJGGGGGGNNNNGGGGGGGGGGGGGNNNNNJJJKKKK.........",
    ".........KKKJGNGGGGGGNNNNUUUGGGGGGGNNNNNNNNNGJJJKKK........",
    "........KKKJGNNNNGGGNNNNUUUUUUUUUNNNNNNNNNNNGGJJJKKK.......",
    ".......KKKGGGNUNNNNGNNNUUUUUUUUUUUUUUUNNNNNNGGGJJJKKKKK....",
    ".......KKGGGNNUUUNNNNUUUUUUUUUUUUUUUUUUUUNNNNGGGGJKKKKKK...",
    "......KKKGGNNUUULLUNUUUUUUUUUUUUUUUUUUUUUUNNNGGGGGJKNNKK...",
    "....KKKKGGGNNUUULLLUUUUUUUJJJJJJJJJUUUUUUUNNNGGGGGNNNNKKK..",
    ".KKKKKKJGNNNUUUUULLLLUUUUJJJJJJJJJJJUUUUUUUMEEEMNNNUUNNKK..",
    "KKKKKNNNNMEEEEEMUULLLLUUJJJJJJJJJJJJJUUUUUMPPPPPMUUUUNNKK..",
    "KKNNNUUUMPPPPPPPMUUULLUJJJJJJJJJJJJJJJUUUUMRRRREMUUUUNNKK..",
    "KKNNNUUUMRRRRRREMUUUYYYJJJJJJJJJJJJJJJJUUUMRRRREMHUUUNNKKK.",
    "KKNNUUUUMRRRRRREMUUUUYYJJJJJJJMEEEEMGGJJUHMRRRREMHHUUNNNKK.",
    "KKKNUUUUMRRRRRREMHHHJYYYJJJJJMPPPPPPGGGJHHMERREEMHHHNNNNKK.",
    ".KKUUUUHMRRRRRREMHHHJJYYJJJJJMRRRRREMGGGHHMMEEEMMHHHHNNNKK.",
    ".KKUUUHHMERRRREEMHHHJJYYJJJJJMRRRRREMJGGGGHMMMMMHHHHHHNNKKK",
    ".KKNNHHHMMEEEEEMMHHHHJYYYJJJJMRRRRREMJHGGGGHHHHHHHHHHHNNNKK",
    ".KKNNHHHHMMMMMMMHHHHHHJYYJJJJMERRREEMJHHHGGGHHHHHHHHHHNNNKK",
    ".KKNNHHHHHHHHHHHHHHHHHHYYJJJJMMEEEEMMJHHHHGGGHHHHHHHHHNNKKK",
    ".KKKNHHHHHHHHHHHHHHHHHHHJJJJJJMMMMMMJUHHHHHGGHHHHHHHHHNJKK.",
    ".KKJNHHHHHHHHHHHHHHHHHHHHJJJJJJJJJJJNNNHHHHHHHHHHHHHHNJJKK.",
    ".KKJNHHHHHHHHHHHHHHHHHHHHJJJJJJJJJJNNNNNHHHHHHHHHHHHNJJJKK.",
    ".KKKJHHHHHHHHHHHHHHHHHHHHJJJJJJJJJJJNNNNNHHHHHHHHHHJJJJJKK.",
    "..KKJJHHHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJJNHHHHHHHHJJJJJJKKK",
    "..KKKJJHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJNNNJJJJJJJJKK",
    "...KKKJJHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "....KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "....KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK",
    ".....KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKKK.",
    "......KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKKKK..",
    "......KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKKK....",
    ".......KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKKK......",
    "........KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKKKK.......",
    "........KKKJJJJJJJJJJJJJJJJJJKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKKK............................."
  ] };

  const front = { x: 2, y: 27, rows: [
    "...................................KKK................",
    "................................KKKJJJKKK.............",
    "...................KKKK.....KKKKJJJJJJTTJKK...........",
    "................KKKJJJJKKKKKJJJJJJTTGGGTTTJKKK........",
    "............KKKKJJJJJJJJJJJJJJTTGGGGGGGGGTTTJJKK......",
    ".........KKKJJJJJTTTTTTTTTTGGGGGGGGGGGGGGGGTTTJJK.....",
    ".......KKJJJJTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGTTJJK....",
    "......KJJJJTGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTGGGGTJJK...",
    ".....KJJJTGGGGGGYYGGGGGGGGGGGGGGGGGGGGGTTTTGGGGTTJJK..",
    "...KKJJJGGGGGGYYYYGGGGGGGGGGGGGYYYYGGGGGGGGGGGGGTTJK..",
    "..KJJJGGGGGGYYYYYGGGGGGGGGGGGGGYYYYGGGGGGGGGGGGGTTJJK.",
    ".KJJGGGGGGYYYYYGGGGGGGGGGGGGGGGYYYYGGGGGGGGGGGGGTTTJJK",
    "KJJGGGGGYYYYYGGGGGGGGGGOOOGGGGGGGGGGGGGGGGGGGGGGGTTTJK",
    ".KTTGGGGYYYGGGGGGGGGGGGOOOGGGGGGGGGGGGGGGGGGGGGGGTTJK.",
    ".KJTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTJK.",
    "..KJTTGGGGGGGGGGGOOOGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTJJK.",
    "...KJTTGGGGGGGGGGOOOGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTJJK.",
    "...KJTTTTTTTTTTTTGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTJJK..",
    "....KJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJJJJJJJJK..",
    "....KJJTTTTTTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK...",
    ".....KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const tomato = { x: 20, y: 17, rows: [
    "...KKKKKK...",
    "..KEEEEEEK..",
    ".KEPPPPPPEK.",
    "KMRIIIRRREMK",
    "KMRIIIRRREMK",
    "KMRRRRRRREMK",
    "KMRRRRRRREMK",
    "KMERRRRREEMK",
    ".KMEEEEEEMK.",
    "..KMMMMMMK..",
    "...KKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 40;
    const fall = Math.min(14, Math.floor(t * t / 11));
    const bounce = [1, 3, 4, 3, 2, 0][t - 13] || 0;
    paint(shell);
    tilt(tomato, 25, 22, 0.65 * (1 - fall / 14), 0, fall - 14 - bounce);
    paint(front);
    return canvas;
  };
})();
return taco_16bit;
},
function(){
const tent_16bit = (() => {
  // 森のテント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const tent = { x: -2, y: 0, rows: [
    "....................................KKKK....................",
    "...................................KKKKKK...................",
    ".................................KKKKDDKKK..................",
    "..............................KKKKKKKDDDKK..................",
    "...........................KKKKKKKHHTTDDKKK.................",
    ".......................KKKKKKKKHHTTTTTDDDKK.................",
    "....................KKKKKKKKHHTTTTTTTOJDDKK.................",
    ".................KKKKKKKHHOOTTTTTGGTTJGDDKK.................",
    "...............KKKKKKHHOOTTTTGGGGGGTTJGJJKKK................",
    "..............KKKKHOOOTTTGGGGGGGGGTTOGGGJHKK................",
    "..............KKHOOTTGGGGGGGGGGGGGTTJGGGJJKKK...............",
    ".............KKKHTTGGGGGGGGGGGGGGTTTJGGGGJHKK...............",
    ".............KKHOTTGGGGIIGGGGGGGGTTJGGjGGJJKKK..............",
    "............KKKHTTGGGGIIIGGGGGGGTTTJGGjGGGJHKK..............",
    "............KKHOTTGGGGIIGGGGGGGGTTTJGjjjGGJJKKK.............",
    "...........KKKHTTGGGGIIIGGGGGGGTTTJGGjjjGGGJHKK.............",
    "...........KKHOTTGGGGIIGGGGGGGGTTTJGGjjjjGGJJKKK............",
    "..........KKKHTTGGGGIIIGGGGGGGTTTTJGGjjjjGGGJHKK............",
    "..........KKHOTTGGGGIIGGGGGGGGTTTJJGjjjKjjGGJJKKK...........",
    ".........KKKHTTGGGGIIIGGGGGGGGTTTJGGjjjKKjGGGJHKK...........",
    ".........KKHOTTGGGGIIGGGGGGGGTTTTJGGjjKKKjjGGJJKKK..........",
    ".........KKHTTGGGGIIIGGGGGGGGTTTJJGjjjKKKKjGGGJHKK..........",
    "........KKKHTTGGGOIIGGGGGGGGTTTTJGGjjjKKKKjjGGJJKKK.........",
    "........KKHTTGGGGOIIGGGGGGGGTTTTJGGjjKKKKKKjGGGJHKK.........",
    ".......KKKHTTGGGOIIGGGGGGGGTTTTJJGjjjKKKKKKjjGGJJKKK........",
    ".......KKHOTTGGGOIIGGGGGGGGTTTTJGGjjjKKKKKKKjGGGJHKK........",
    "......KKKHTTGGGOIIGGGGGGGGTTTTJJGGjjjKKKKKKKjjGGJJKKK.......",
    "......KKHOTTGGGOGGGGGGGGGGTTTTJJGGjjKKKKKKKKKjGGGJHKK.......",
    ".....KKKHTTGGGOGGGGGGGGGGTTTTTJGGjjjKKKKKKKKKKjGGJJKKK......",
    ".....KKHOTTGGGOGGGGGGGGGGTTTTJJGGjjjKKKKKKKKKKjGGGJHKK......",
    ".....KKHTTGGGOGGGGGGGGGGGTTTTJJGGjjKKKKKKKKKKKKjGGJJKKK.....",
    "....KKKHTTGGGOGGGGGGGGGGTTTTTJGGjjjKKKKKKKKKKKKjGGGJHKK.....",
    "....KKHTTGGGOGGGGGGGGGGGTTTTJJGGjjjKKKKKKKKEEEEEjGGJJKKK....",
    "...KKKHTTGGGOGGGGGGGGGGTTTTTJJGGjjKKKKEEEEEEEEEEjGGGJHKK....",
    "...KKHTTGGGOGGGGGGGGGGGTTTTTJJGjjjKKKEEEEEEPPRRRRjGGJJKKK...",
    "..KKKHTTGGGOGGGGGGGGGGTTTTTJJGGjjjKKEEEEEPPRRRRRRjGGGJHKK...",
    "..KKHTTGGGOGGGGGGGGGGGTTTTTJJGGjjjKEEEEPPRRRRRRRRKjGGJJKKK..",
    ".KKKHTTGGGOGGGGGGGGGGTTTTTTJJGGjjKEEEERRRRRRRRREEEjGGDDHKK..",
    ".KKHTTGGGOGGGGGGGGGGGTTTTTJJGGjjjEEERRRRRRRRREEEEEKjGDDDKKK.",
    "KKKHDDGGGGGGGGGGGGGGTTTTTTJJGGjjEERRRRRRRRREEKKKjjjjJJDDDKK.",
    "KKHODDOTTTTTTGGGGGGGTTTTTJJJGGjEEERRRRRRKKjjjjjjJJJJHHHDDKKK",
    "KKHDDDOOOOOOTTTTTTTTTTTTTJJGGjjjKKRRRRjjjJJJJJHHHHHHHHKDDDKK",
    "KKKDDHHOOOOOOOOOOTTTTTTTTJJGGjjjjJJJJJJJHHHHHHHHKKKKKKKKDDKK",
    "KKDDDKKKKHHHHHOOOOOOOOTTJJJJJJJJJJHHHHHHHHHKKKKKKKKKKKKKKKKK",
    "KKDDKKKKKKKKKHHHHHHHHOOOJJJJHHHHHHHHHKKKKKKKKKKKK......KKKK.",
    "KKDDKK..KKKKKKKKKHHHHHHHHHHHHHHHKKKKKKKKKKKK................",
    "KKKKKK......KKKKKKKKKHHHHHKKKKKKKKKKKK......................",
    ".KKKK...........KKKKKKKKKKKKKKKKK...........................",
    "....................KKKKKKK................................."
  ] };

  const door = { x: 25, y: 10, rows: [
    "...........K..............",
    "..........KVK.............",
    "..........KVK.............",
    ".........KVNVK............",
    ".........KVNVK............",
    ".........KNUNVK...........",
    "........KVNUNVK...........",
    "........KVUUNNVK..........",
    "........KVUUNNVK..........",
    "........KNUUNNNVK.........",
    ".......KVNUUNNNVK.........",
    ".......KVUULNNNNVK........",
    ".......KNUULNNNNVK........",
    "......KVNULUNNNNVVK.......",
    "......KVUULUNNNNNVK.......",
    "......KVUULUNNNNNVVK......",
    ".....KVNUULUNNNNNNVK......",
    ".....KVNULUUUNNNNNVK......",
    ".....KVUULUUUNNNNNNVK.....",
    "....KVNUULUUUNNNNNNVK.....",
    "....KVNUULUUUNNNNNNVVK....",
    "....KVNULUUUUNNNNNNNVK....",
    "...KVVUULUUUUNNNNNNNVVK...",
    "...KVNUULUUUUNNNNNNNNVK...",
    "...KVNUULUUUUNNNNNNNNVVK..",
    "...KVUULUUUUUNNNNNNNNNVK..",
    "..KVNUULUUUUUNNNNNNNNNVVK.",
    "..KVNUUUUUUUUNNNNNNNNNNVK.",
    "..KVNUUUUUUUUNNNNNNNNNNVVK",
    ".KVVUUUUUUUUUNNNNNNVVVVVVK",
    ".KVNUUUUUNNNNVVVVVVVVVKKK.",
    ".KVNNNNVVVVVVVVVKKKKKK....",
    "KVVVVVVVVVKKKKKK..........",
    "KVVVKKKKKK................",
    ".KKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(tent);
    const pull = (1 - Math.cos(t * Math.PI / 24)) / 2;
    door.rows.forEach((row, j) => {
      const width = Math.round(row.length * (1 - 0.59 * pull));
      const x = door.x + Math.round((row.length - width) * (0.5 - j / 70));
      for (let i = 0; i < width; i++) {
        dot(x + i, door.y + j - Math.round(j * pull * 0.2), row[Math.floor(i * row.length / width)]);
      }
    });
    return canvas;
  };
})();
return tent_16bit;
},
function(){
const rainbow_16bit = (() => {
  // 雨上がりの虹　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", Y: "#fff28a", U: "#4db349",
    b: "#2a56ae", d: "#64ceff", g: "#7241b1", o: "#ff6b22"
  };

  const clouds = { x: -4, y: 23, rows: [
    "...........KKKKKKK..............................KKKKKKK.........",
    ".........KKKKKKKKKK...........................KKKKKKKKKK........",
    "........KKKKCCCCCKKK.........................KKKKCCCCCKKK.......",
    ".......KKKWWWWWWWCKKK....................KKKKKKWWWWWWWCKKK......",
    ".....KKKKWWWWWWWWWCKKK.................KKKKKKKWWWWWWWWWCKKK.....",
    "..KKKKKKKWWWWWWWWWCCKK................KKKKCCCCWWWWWWWWWCCKK.....",
    ".KKKKKCCWWWWWWWWWWWCKKK..............KKKWWWWWWWWWWWWWWWWCKKK....",
    ".KKWWWWWWWWWWWWWWWWCAKKKK............KKWWWWWWWWWWWWWWWWWCAKKK...",
    "KKKWWWWWWWWWWWWWWWWCCCKKKK..........KKKWWWWWWWWWWWWWWWWCCCKKKK..",
    "KKWWWWWWAWWWWWWWWWWWWWWCKKK.........KKWWWWWWWAWWWWWWWWWWWWWCKKK.",
    "KKWWWWWWWWWWWWWWWWWWWWWCCKK.........KKWWWWWWWWWWWWWWWWWWWWWCCKK.",
    "KKWWWWWWWWWWWWWWWWWWWWWWCKKK........KKWWWWWWWWAWWWWWWWWWWWWWCKKK",
    "KKAWWWWWWWWWWWWWWWWWWWWWCAKK........KKAWWWWWWWWWWWWWWWWWWWWWCAKK",
    "KKKWWWWWWWWWWWWWWWWWWWWWCAKK........KKKWWWWWWWWWWWWWWWWWWWWWCAKK",
    ".KKAAACWWWWWWWWWWWWWWWWCCAKK.........KKAWWWWWWWWWWWWWWWWWWWCCAKK",
    ".KKKAAAAAAACCCCCWWWWWWWCAKKK.........KKKAACCCCCAACCCWWWWWWWCAKKK",
    "..KKSSAAACCCCCCCAAACCCAAAKK...........KKKAAAAAAACCCCAAACCCAAAKK.",
    "..KKKSSSSAAAAAAASAAAAAAAKKK............KKKSAAAAAAAAAAAAAAAAAKKK.",
    "...KKKKSSSSSSSSSSSKAAAKKKK..............KKKSSSSSSSSSSSSAAAKKKK..",
    "....KKKKKKSSSSSKKKKKKKKKK................KKKKKKSSSSSKKKKKKKKK...",
    "......KKKKKKKKKKKKKKKKK...................KKKKKKKKKKKKKKKKK.....",
    ".........KKKKKKK..............................KKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const elapsed = (t + 36) % 64;
    const tones = ["g", "b", "d", "U", "Y", "o", "R"];
    const end = Math.PI * Math.min(elapsed / 30, 1);
    for (let y = -28; y <= 0; y++) {
      for (let x = -28; x <= 28; x++) {
        const r = Math.hypot(x, y);
        if (r < 10 || r > 28 || Math.atan2(-y, -x) > end) continue;
        const index = Math.floor((r - 12) / 2.1);
        dot(27 + x, 32 + y, tones[index] || "K");
      }
    }
    paint(clouds);
    if (elapsed >= 28 && elapsed <= 38) shine(47, 25, 5 - Math.abs(elapsed - 33));
    return canvas;
  };
})();
return rainbow_16bit;
},
function(){
const magnet_16bit = (() => {
  // 馬蹄磁石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", Y: "#fff28a"
  };

  const magnet = { x: -2, y: -4, rows: [
    "........................KKKKK.............................",
    ".......................KKKKKKK............................",
    "......................KKKBWSKKK...........................",
    ".....................KKKBAWWSKKK..........................",
    "....................KKKBAAAWWSKKKK........................",
    "...................KKKBAAAAAWWSKKKK.......................",
    "..................KKKBAAAAAAAACSSKKK......................",
    ".................KKKBBAAAAAAAAACSSKKK.....................",
    "................KKKBBAAAAAAAAAAACSBKK.....................",
    "................KKBBSAAAAAAAAAAAACBKK.....................",
    "................KKKBSAAAAAAAAAAASSBKK.....................",
    "...............KKKRBSSAAAAAAAAASSBKKK.....................",
    "..............KKKRPPBSSAAAAAAAASBKKK......................",
    ".............KKKRRPPPBSSAAAAAASBKKK.......................",
    "............KKKRRPPPPRBBSAAAASBKKK........................",
    "............KKRRPPPPRRRBBSASSBBKK.........................",
    "...........KKKRPPPPRRRRRBBSSBBKKK.........................",
    "..........KKKRPPPPRRRRRRRBBBBKKK..........................",
    ".........KKKRPPPPRRRRRRRKKBKKKK..............KKK..........",
    ".......KKKKRPPPPRRRRRRRKKKKKKK..............KKKKKK........",
    "......KKKKRPPPPRRRRRRRKKKKKK...............KKKBKKKK.......",
    ".....KKKMRPPPPRRRRRRRKKK..................KKKBBWSKKKK.....",
    "....KKKMRRPPPPRRRRRRKKK...................KKBBAWWSKKKK....",
    "...KKKMRRPPPPRRRRRRKKK...................KKKBAAAAWSSKKK...",
    "...KKMEEPPPPRRRRRRKKK...................KKKBAAAAAAWSSKKK..",
    "...KKMERRPPRRRRRRRKK...................KKKBAAAAAAAACSSKKK.",
    "..KKKMERRRRRRRRRRKKK..................KKKBAAAAAAAAAACSSKKK",
    "..KKMERRRRRRRRRRKKK..................KKKBAAAAAAAAAAAACCBKK",
    ".KKKMERRRRRRRRREEKKK.................KKBBSAAAAAAAAAAAACBKK",
    ".KKMMERRRRRREREEEMKK.................KKBBSAAAAAAAAAAASBBKK",
    ".KKKERRRRRRREEMMMKKK................KKKRBSSAAAAAAAAASBBKKK",
    ".KKMERRRRRREEEEMKKK................KKKRPPBBSAAAAAAASBBKKK.",
    ".KKMMERRRRREEEMMMKK...............KKKRPPPPBBSAAAAASSBKKK..",
    ".KKMEERRRRRREEMMKKK..............KKKRPPPPRRBBSAAASSBKKK...",
    "KKKMERRRRRREEEMMKK..............KKKRPPPPRRRRBBSSSSBKKK....",
    "KKMMMERRRRREEEMKKK.............KKKRPPPPRRRRRRBBSSBKKK.....",
    "KKKMMERRRRRREEMMKK............KKKRRPPPPRRRRRRKKBBKKK......",
    ".KKMEERRRRRREEEMKKK..........KKKRRPPPPRRRRRRKKKKKKK.......",
    ".KKMMEERRRRRREEEMKK........KKKKRRPPPPRRRRRRRKKKKKK........",
    ".KKMMERRRRRRRREEMKKK.....KKKKKKRPPPPRRRRRRRKKK............",
    ".KKMMEEERRRRRREEEMKKKKKKKKKKMMRPPPPRRRRRRRKKK.............",
    ".KKKMMERRRRRRRREEEMKKKKKKKMMMRPPPPRRRRRRRKKK..............",
    "..KKMMEERRRRRRRREEEMMMMKMMMMRPPPPRRRRRRRKKK...............",
    "..KKKMEEERRRRRRRREEEEMMMMMMEERPPRRRRRRRKKK................",
    "...KKMMMEERRRRRRRREREEEEEEEEEERRRRRRRRKKK.................",
    "...KKKMMMERRRRRRRRRRREEEEEEEERERRRRRRKKK..................",
    "....KKKMEEERRRRRRRRRRRREREERRRRRRRRRRKKK..................",
    ".....KKMMEEERRRRRRRRRRRRRRRRRRRRRRRRREKKK.................",
    ".....KKKMMMEEERRRRRRRRRRRRRRRRRRRRRREMMKK.................",
    "......KKKMMMEEEERRRRRRRRRRRRRRRRRRREMMKKK.................",
    ".......KKKMMMEEEERRRRRRRRRRRRRRRREEMMKKK..................",
    "........KKKMMMMEEEEERRRRRRRRRRREEMMMKKK...................",
    ".........KKKKMMMEEEEEEREEREEEEEEMMKKKK....................",
    "..........KKKKKMMMMMMEEMEEMMEMMKKKKKK.....................",
    "............KKKKKMKMMMMMMMMMMKKKKKK.......................",
    "..............KKKKKKKMKKMMKKKKKK..........................",
    "................KKKKKKKKKKKKKK............................",
    "....................KKKKKKK..............................."
  ] };

  const pin = { x: 43, y: 3, rows: [
    ".......KKK......",
    "......KDDWK.....",
    "......KDDDWK....",
    ".......KDDDWK...",
    "........KDDDWK..",
    ".......KBADDDWK.",
    "......KBAAADDDWK",
    ".....KBAAABKDDDK",
    "....KBAAABK.KDDK",
    "...KBAAABK...KK.",
    "..KBAAABK.......",
    ".KBAAAKK........",
    "KBAAAK..........",
    ".KAAK...........",
    ".KBK............",
    "..K............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
    const pull = Math.max(0, Math.min(1, (t - 3) / 12, (41 - t) / 10));
    const snap = Math.round(7 * pull * pull);
    paint(magnet);
    tilt(pin, 44, 15, 0.22 * (1 - pull), 7 - snap, snap - 7);
    if (t > 14 && t < 20) shine(44, 15, 3 - Math.abs(17 - t), "Y");
    return canvas;
  };
})();
return magnet_16bit;
},
function(){
const target_16bit = (() => {
  // 命中の的　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", G: "#ffbf2f", F: "#fff2ce",
    b: "#2a56ae", d: "#64ceff"
  };

  const target = { x: 7, y: -2, rows: [
    "...................KKKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKK.................",
    ".............KKKKKKKRRRRRRRMBKKKKKKK...............",
    "...........KKKKKRRRRRRRRRRRRRRRMBKKKKK.............",
    "..........KKKKRRRRRRRRRRRRRRRRRRRMBKKKKK...........",
    ".........KKKRRRRRRRRRRRRRRRRRRRRRRRMBKKKK..........",
    ".......KKKKRRRRRRRRRRWWWWWRRRRRRRRRRMMBKKK.........",
    "......KKKKRRPPPPPWWWWWWWWWWWWWRRRRRRRMMBKKK........",
    "......KKRRRRPPPPPWWWWWWWWWWWWWWWRRRRRRRMBKKK.......",
    ".....KKKRRRPPCWWWWWWWWWWWWWWWWWWWCRRRRRMMBKKK......",
    "....KKKRRRPPPWWWWWWWWRRRRRWWWWWWWWCRRRRRMMBKKK.....",
    "...KKKRRRPPPWWWWWWRRRRRRRRRRRWWWWWWCRRRRRMMBKKK....",
    "...KKRRRPPPWWWWWRRRRRRRRRRRRRRRWWWWWCRRRRRMBBKK....",
    "..KKKRRPPPWWWWWRRRRRRRRRRRRRRRRRWWWWWCRRRRMMBKKK...",
    "..KKRRPPPWWWWWRRRRRRRRRRRRRRRRRRRWWWWWRRRRRMBBKK...",
    ".KKKRRPPCWWWWRRRRRRRRRFFFRRRRRRRRRWWWWCRRRRMMBKKK..",
    ".KKRRRRRWWWWERRRRRRFFFFFFFFFRRRRRREWWWWRRRRRMBBKK..",
    ".KKRRRRCWWWWRRRRRRFFFFFFFFFFFRRRRRRWWWWCRRRRMMBKKK.",
    ".KKRRRRCWWWERRRRRFFFFFRRRFFFFFRRRRREWWWCRRRRMMBBKK.",
    "KKKRRRRCWWWERRRRFFFFMRRRRRMFFFFRRRREWWWCRRRRMMBBKK.",
    "KKRRRRRWWWWRRRRRFFFMRRRRRRRMFFFRRRRRWWWWRRRRRMBBKK.",
    "KKRRRRCWWWERRRRRFFFRRRRRRRRRFFFRRRRREWWWCRRRRMMBKKK",
    "KKRRRRCWWWERRRRFFFMRRRRRRRRRMFFFRRRREWWWCRRRRMMBBKK",
    "KKRRRRCWWWERRRRFFFMRRRRRRRRRMFFFRRRREWWWCRRRRMMBBKK",
    "KKRRRRCWWWERRRRFFFMMRRRRRRRMMFFFRRRREWWWCRRRRMMBBKK",
    "KKRRRRCCWWEERRRRFFFMMRRRRRMMFFFRRRREEWWCCRRRRMMBBKK",
    "KKRRRRRCWWWERRRRFFFMMMRRRMMMFFFRRRREWWWCRRRRRMMBBKK",
    "KKMRRRRCWWWERRRRFFFFMMMMMMMFFFFRRRREWWWCRRRRMMMBBKK",
    "KKBRRRRCWWWEERRRRFFFFFMMMFFFFFRRRREEWWWCRRRRMMBBBKK",
    "KKDRRRRCCWWWERRRRRFFFFFFFFFFFRRRRREWWWCCRRRRMMBBDKK",
    "KKKRRRRRCWWWEERRRRRFFFFFFFFFRRRRREEWWWCRRRRRMMBBKKK",
    ".KKMRRRRCCWWWEERRRRRRRFFFRRRRRRREEWWWCCRRRRMMMBBKK.",
    ".KKBRRRRRCCWWWEERRRRRRRRRRRRRRREEWWWCCRRRRRMMBBBKK.",
    ".KKDMRRRRCCCWWWEEERRRRRRRRRRREEEWWWCCCRRRRMMMBBDKK.",
    ".KKKBRRRRRCCCWWWEEEEERRRRREEEEEWWWCCCRRRRRMMBBBKKK.",
    "..KKDMRRRRRCCCWWWWEEEEEEEEEEEWWWWCCCRRRRRMMMBBDKK..",
    "..KKKBMRRRRRCCCWWWWWWEEEEEWWWWWWCCCRRRRRMMMBBBKKK..",
    "...KKDMMRRRRRCCCCWWWWWWWWWWWWWCCCCRRRRRMMMMBBDKK...",
    "...KKKBMRRRRRRRCCCCCCWWWWWCCCCCCRRRRRRRMMMBBBKKK...",
    "....KKDBMMRRRRRRRCCCCCCCCCCCCCRRRRRRRMMMMBBBDKK....",
    "....KKKDBMMRRRRRRRRRRCCCCCRRRRRRRRRRMMMMBBBDKKK....",
    ".....KKKDBMMRRRRRRRRRRRRRRRRRRRRRRRMMMMBBBDKKK.....",
    "......KKKDBMMMRRRRRRRRRRRRRRRRRRRMMMMMBBBDKKK......",
    ".......KKKDBBMMMRRRRRRRRRRRRRRRMMMMMBBBBDKKK.......",
    "........KKKDBBBMMMMMRRRRRRRMMMMMMMBBBBBDKKK........",
    ".........KKKDDBBBMMMMMMMMMMMMMMMBBBBBDDKKK.........",
    "..........KKKKDDBBBBBMMMMMMMBBBBBBBDDKKKK..........",
    "...........KKKKKDDBBBBBBBBBBBBBBBDDKKKKK...........",
    ".............KKKKKDDDDBBBBBBBDDDDKKKKK.............",
    "...............KKKKKKKDDDDDDDKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  const arrow = { x: 0, y: 19, rows: [
    ".............................KKK.",
    "........................KKKKKCCBK",
    ".....................KKKBBBCCCBBK",
    "....................KBBBCCCCCBBK.",
    ".....................KCCCCCCCBBK.",
    "......................KCCGHHBBBK.",
    ".......................KGHHHBBK..",
    "......................KGHHHHBBK..",
    ".....................KGHHHHBBBK..",
    "....................KGHHHHKBBK...",
    "...................KGHHHHK.KBK...",
    "..................KGHHHHK...K....",
    ".................KGHHHHK.........",
    "...........K....KGHHHHK..........",
    "..........KbK..KGHHHHK...........",
    ".........KbbK.KGHHHHK............",
    "........KbdbKKGHHHHK.............",
    "......KKbddbKGHHHHK..............",
    ".....KbbdddbGHHHHK...............",
    "....KbbddddbHHHHK................",
    "...KbbdddddbCCHKKK...............",
    "..KbbddddddCCCbbbbK..............",
    ".KbbddddddCCCdddbK...............",
    ".KbddddddCCCdddbK................",
    ".KbdddddCCCdddbbK................",
    ".KbddddCCCdddbbK.................",
    ".KbdddCCCddbbbK..................",
    ".KdddCCCddbbbK...................",
    "KbddCCCdbbbbbK...................",
    "KbdCCCbbbbbbK....................",
    "KbCCCbbbbbbK.....................",
    "KCCCbbbbKKK......................",
    "KCCbKKKK.........................",
    ".KKK............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 10, 1, 1);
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
    paint(target);
    const age = (t + 16) % 48;
    if (age >= 6) {
      const shift = Math.max(0, 10 - age) * 3;
      const wobble = [0.1,-0.14,0.1,-0.07,0.05,-0.04,0.02][age - 10] || 0;
      tilt(arrow, 30, 21, wobble, -shift, shift);
    }
    return canvas;
  };
})();
return target_16bit;
},
function(){
const scissors_16bit = (() => {
  // 切り取り　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", c: "#258ee8", d: "#64ceff",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const band = { x: 37, y: 1, rows: [
    "..KKKKKKKKK..",
    ".KrmmmmmmmrK.",
    "KruuuuuuuuurK",
    "KrppppppppmrK",
    "KrppppppppmrK",
    "KrppppppppmrK",
    "KrppppppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrpuupppppmrK",
    "KrruummmmmrrK",
    ".KrrrrrrrrrK.",
    "..KKKKKKKKK.."
  ] };

  const top = { x: -1, y: 1, rows: [
    ".........KKKKK...........................................",
    "......KKKBBBBBKKK........................................",
    ".....KBBBcccccBBBK.......................................",
    "....KBBccdddddccBBK......................................",
    "...KBccdddddddddccBK.....................................",
    "..KBcddddcccccddddcBK....................................",
    ".KBccddcccKKKcccddccBK...................................",
    ".KBcddccKK...KKccddcBK...................................",
    "KBccddcK.......KcddccBK..................................",
    "KBcddcK.........KcddcBK..................................",
    "KBcddcK.........KcddcBK..................................",
    "KBcddcK.........KcddcBK..................................",
    "KBccddcK.......KcddccBK..................................",
    ".KBcddccKK...KKccddcBBBK.................................",
    ".KBccddcccKKKcccddBBBBBBK................................",
    "..KBcddddcccccddBBAAAAABBK...............................",
    "...KBccdddddddddcBBAAAAABBK..............................",
    "....KBBccdddddccBBBBAAAAABK..............................",
    ".....KBBBcccccBBBKBBBAAAAABK.............................",
    "......KKKBBBBBKKK.KBBBAAAABBKK...........................",
    ".........KKKKK.....KBBBAAAABBBKKK........................",
    "....................KBBAAAAAABBBBKKK.....................",
    "....................KBBBAAAAWWAABBBBKKK..................",
    ".....................KBBBAAAAAWWWAABBBBKKK...............",
    "......................KBBBAAAAAAAWWWAABBBBKKK............",
    ".......................KKBBAAAAAAAAAWWWAAABBBKKK.........",
    ".........................KKBBAAAAAAAAAAWWWWAABBBKKK......",
    "...........................KKKBBBAAAAAAAAAAWWWAABBBKKK...",
    "..............................KKKKBBBAAAAAAAAAWWWAABBBKK.",
    "..................................KKKKBBBAAAAAAAAWWAABBBK",
    "......................................KKKBBBBAAAAAAAAABBK",
    ".........................................KKKKBBBBAAAAABBK",
    ".............................................KKKKBBBBAAK.",
    ".................................................KKKKBBK.",
    ".....................................................KK.."
  ] };

  const bottom = { x: -1, y: 9, rows: [
    ".....................................................KK..",
    "..................................................KKKBBK.",
    "..............................................KKKKBBBCCK.",
    "...........................................KKKBBBBCCCCBBK",
    "........................................KKKBBBCCWWCCBBBBK",
    "....................................KKKKBBBCCWWWCCBBBBBBK",
    ".................................KKKBBBBCCWWWCCCBBBBBBKK.",
    "..............................KKKBBBBCCWWWCCCCBBBBBBKK...",
    "..........................KKKKBBBBCWWWWCCCCCBBBBBBKK.....",
    "........................KKBBBBCCWWWCCCCCCCBBBBBBKK.......",
    ".......................KBBBCCWWWCCCCCCCCBBBBBKKK.........",
    "......................KBBCCWWCCCCCCCCCBBBBBKK............",
    ".....................KBBCCCCCCCCCCCCBBBBBKK..............",
    "....................KBBCCCCCCCCCCCBBBBKKK................",
    ".........KKKKK.....KBCCCCCCCCCCCBBBBKK...................",
    "......KKKBBBBBKKK.KBCCCCCCCCCCBBBBKK.....................",
    ".....KBBBcccccBBBKBCCCCCCCCCBBBBKK.......................",
    "....KBBccdddddccBBCCCCCCCCBBBBKK.........................",
    "...KBccdddddddddBBBCCCCCCBBBKK...........................",
    "..KBcddddcccccdddBBBBCCBBBBK.............................",
    ".KBccddcccKKKcccddcBBBBBBKK..............................",
    ".KBcddccKK...KKccddcBBBKK................................",
    "KBccddcK.......KcddccBK..................................",
    "KBcddcK.........KcddcBK..................................",
    "KBcddcK.........KcddcBK..................................",
    "KBcddcK.........KcddcBK..................................",
    "KBccddcK.......KcddccBK..................................",
    ".KBcddccKK...KKccddcBK...................................",
    ".KBccddcccKKKcccddccBK...................................",
    "..KBcddddcccccddddcBK....................................",
    "...KBccdddddddddccBK.....................................",
    "....KBBccdddddccBBK......................................",
    ".....KBBBcccccBBBK.......................................",
    "......KKKBBBBBKKK........................................",
    ".........KKKKK..........................................."
  ] };

  const rivet = { x: 21, y: 17, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCCCCCAAK.",
    "KDACCCAAADK",
    "KDAAAAAAADK",
    "KDDAAAAADDK",
    ".KDDAAADDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const angle = t < 40 ? 0.34 * Math.max(0, Math.sin(t * Math.PI / 10)) : 0;
    const cut = Math.max(0, Math.min(10, t - 25));
    band.rows.forEach((row, j) => {
      const dy = j > 21 ? cut : 0;
      for (let i = 0; i < row.length; i++) dot(band.x + i, band.y + j + dy, row[i]);
    });
    tilt(top, 26, 22, -angle);
    tilt(bottom, 26, 22, angle);
    paint(rivet);
    return canvas;
  };
})();
return scissors_16bit;
}
]);
