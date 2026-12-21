window.pixelBatch("1181-16bit",[
function(){
const recorder_16bit = (() => {
  // リコーダー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#261a2c", D: "#382132", B: "#8d6658", S: "#c29472",
    A: "#e9c696", C: "#ffe6b2", W: "#fffbe0", H: "#653d38",
    I: "#ffd793", F: "#fff2ce"
  };

  const pipe = { x: -1, y: -1, rows: [
    ".................................................K......",
    "................................................KHK.....",
    "..............................................KKBHAK....",
    ".............................................KHHHBAAK...",
    "........................................KKKKKHHSCCBASK..",
    ".......................................KHHHHHHSCCCCBAHK.",
    "......................................KHHSAASSCCCCCABSHK",
    ".....................................KHHSCCCCCCCCCAASHK.",
    ".....................................KHSWWWCCCCCCAASSHK.",
    "...................................KKHSWWWWWHCCCAASSHK..",
    ".................................KKHHSWWWWWHHHCAASSHHK..",
    "................................KHIWSWWWWHHDDHHAASSHK...",
    "...............................KHBIIWWWWDDDDDDHHSSHHK...",
    "..............................KHHBBIIWWWWDDDDDHAASHK....",
    ".............................KHHHSBBIIWWWWHDDHCCASHK....",
    "............................KHHHSWWBBIIWWWHHHCCCAAHK....",
    "...........................KHHHSWWWWBBIIWWWHCCCAAAHK....",
    "..........................KHHHSWWWWWWBBIIWCCCCAAASHK....",
    ".........................KHHHSWWWWWWWWBBIIICCAASSHK.....",
    "........................KHHHSWWWWWWWWWWBBIIIASSSHK......",
    ".......................KHHHSWWWWWWWDDWWCBBIIISHHK.......",
    "......................KHHHSWWWWWWWWDDWCCCBBIIHHK........",
    ".....................KHHHSWWWWWWWWWWWCCCCSBBBHK.........",
    "....................KHHHAWWWWWWWDDWWCCCCSHHBBK..........",
    "...................KHHHAWWWWWWWWDDWCCCCSHHKKK...........",
    "..................KHHHAWWWWWWWWWWWCCCCSHHK..............",
    ".................KHHHAWWWWWWWDDWWCCCCSHHK...............",
    "................KHHHAWWWWWWWWDDWCCCCSHHK................",
    "...............KHHHAWWWWWWWWWWWCCCCSHHK.................",
    "..............KHHHAWWWWWWWDDWWCCCCSHHK..................",
    ".............KHHHAWWWWWWWWDDWCCCCSHHK...................",
    "............KHHHAWWWWWWWWWWWCCCCSHHK....................",
    "...........KHHHAWWWWWWWDDWWCCCCSSHK.....................",
    "...........KHHAWWWWWWWWDDWCCCCSSHK......................",
    "...........KHAWWWWDWWWWWWCCCCSSHK.......................",
    "..........KHHWWWWWWWDDWWCCCCSSHK........................",
    "..........KHCWWWWWWWDDWCCCCSSHK.........................",
    ".........KHIIWWDWWWWWWCCCCSSHK..........................",
    "........KHHIIIWWWDDWWCCCCSSHK...........................",
    "........KHSHIIIWWDDWCCCCSSHK............................",
    ".....KKKHHCCHIIIWWWCCCASSHK.............................",
    "...KKBHHCCCCCHIIIWCCAASSHK..............................",
    ".KKAABBCCCCCCCHIIIAAASSHK...............................",
    "KAAWWABBCCCCCCCHIIIASHHK................................",
    "KBAWWWABBCCCCCCAHIIIKKK.................................",
    "KBBAWWWABBCCCCAAAHIIK...................................",
    "KHBBAWWWABBCCAASHKHHK...................................",
    ".KHBBAWWWABBAASSK.KK....................................",
    "..KHBBAWWWABBSSK........................................",
    "...KHBBAWWWABBHK........................................",
    "....KHBBAWWAABBK........................................",
    ".....KKHBAAAAABK........................................",
    ".......KHBAAABK.........................................",
    "........KHBABBK.........................................",
    ".........KHBBK..........................................",
    "..........KKK..........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean = Math.sin(t * Math.PI / 30);
    const shift = (j, y) => (52 - y) * .045 * lean;
    bend(pipe, shift);
    const y = 38 - Math.floor(t / 2);
    if (y > 14) {
      const x = 47 - y + Math.round(shift(0, y));
      span(x, y, 3, "F");
      span(x + 1, y - 1, 3, "C");
    }
    return canvas;
  };
})();
return recorder_16bit;
},
function(){
const snaredrum_16bit = (() => {
  // スネアドラム　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#84162d",
    E: "#cb152e", R: "#fa2c38", P: "#ff7966"
  };

  const drum = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKKK......................",
    "................KKKKKKSSSSSSSSSSSKKKKKK................",
    "............KKKKSSSSSSCCCCCCCCCCCSSSSSSKKKK............",
    ".........KKKSSSCCCCCCCCCCCCCCCCCCCCCCCCCSSSKKK.........",
    ".......KKSSSCCCCCCCCCCDDDDDDDDDDDCCCCCCCCCCSSSKK.......",
    ".....KKSSCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDCCCCCCSSKK.....",
    "....KSSCCCCCDDDDDDDDDDSSSSSSSSSSSDDDDDDDDDDCCCCCSSK....",
    "...KSACCCDDDDDDSSSSSSSCCCCCCCCCCCSSSSSSSDDDDDDCCCASK...",
    "..KSACCDDDDSSSSCCCCCWWWWWWWWWWWCCCCCCCCCSSSSDDDDCCASK..",
    ".KSACCDDDSSCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSDDDCCASK.",
    ".KSCCDDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSSDDCCSK.",
    "KSACDDSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSDDCASK",
    "KSACDSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWCCCCASDCASK",
    "KSAADSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCSDAASK",
    "KBSAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASBK",
    "KBSAAWACWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAASBK",
    ".KBSAWAAACWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAAASBK.",
    ".KBBSAWWAAACCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAAAASBBDK",
    ".KDBBSSAWWAAAAACCCCCWWWWWWWWWWCCCCCCCCCCAAAAAAAASSBBMDK",
    ".KDMBBBSSAWWWWAAAAAAAACCCCCCCCCCCAAAAAAAAAAAAASSBBBMMDK",
    ".KDMMBBBBSSSWWWWAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBBBBMMMDK",
    ".KDMMMBBBBBBSSWWWWWWWWWAAAAAAAAAAAAAAAASSSSBBBBBBMEMMDK",
    ".KDMEEMMBBBBBBBWWWWWWWWWWWWWWWWAASSSSSSBBBBBBBBMEEEMMDK",
    ".KDMEEERRMBBBBBBBBBBBBWWWWWWWWWSSBBBBBBBBBBBBREEEEEMMDK",
    ".KDMEEERRRRMBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBRRREEEEEMMDK",
    ".KDMEEEERRRRPPMMBBBBBBBBBBBBBBBBBBBBBBBRRRRRRREEEEEMMDK",
    ".KDMEEEERRRRPPPPRRRRPPPBBBBBBBBBMMRRRRRRRRRRREEEEEEMMDK",
    ".KDMEEEERRRRPPPPRRRRPPPPRRRRRRRRRRRRRRRRRRRRREEEEEEMMDK",
    ".KDMEEEERRRRRPPPRRRRPPPPRRRRRRRRRRRRRRRRRRRRREEEEEEMMDK",
    ".KDMEEEERRRRRPPPRRRRPPPPRRRRRRRRRRRRRRRRRRRRREEEEEEMMDK",
    ".KDMEEEERRRRRPPPRRRRPPPPRRRRRRRRRRRRRRRRRRRRREEEEEEMMDK",
    ".KSMMEEEERRRRPPPRRRRPPPPRRRRRRRRRRRRRRRRRRRRREEEEEEMMDK",
    ".KSAMMEEERRRRPPPRRRRPPPPRRRRRRRRRRRRRRRRRRRRREEEEEMMSDK",
    ".KSSAMMEERRRRRPPRRRRPPPPRRRRRRRRRRRRRRRRRRRRREEEMMMSSDK",
    ".KBSAAAMMRRRRRPPRRRRPPPPRRRRRRRRRRRRRRRRRRREEEEMMAASBK.",
    "..KSSAAAMMMRRRPPRRRRPPPPRRRRRRRRRRRRRRRRREEEEMMMACCSK..",
    "..KBSCCAAAMMMMERRRRRPPPPRRRRRRRRRRRRRREEEEEMMMACCCSBK..",
    "...KBSCCCCAAAMMMMEERRPPPRRRRREEEEEEEEEEEMMMAACCCCCBK...",
    "....KBBCCCCCCAAAMMMMMMMMMEEEEEEEEEMMMMMMAACCCCCCCBK....",
    ".....KBBBCCCCCCCAAAMMMMMMMMMMMMMMMMMMAAACCCCCCCCBK.....",
    "......KKBBCCCCCCCCCCCCCCCCCAAAAAAAAAAACCCCCCCCBKK......",
    "........KKBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBKK........",
    "..........KKBBBCCCCCCCCCCCCCCCCCCCCCCCBBBBBKK..........",
    "............KKKKBBCCCCCCCCCCBBBBBBBBBBBKKKK............",
    "................KKKKKKKBBBBBBBBBKKKKKKK................",
    ".......................KKKKKKKKK......................."
  ] };

  const lug1 = { x: -1, y: 14, rows: [
    "..KKKK..",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBAABK.",
    "KBWWAABK",
    "KBWWAABK",
    "KBWWAABK",
    "KBAAAABK",
    "KBAAAABK",
    "KBSSSSBK",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBBBBK.",
    "..KKKK.."
  ] };

  const lug10 = { x: 8, y: 19, rows: [
    "..KKKK..",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBAABK.",
    "KBWWAABK",
    "KBWWAABK",
    "KBWWAABK",
    "KBAAAABK",
    "KBAAAABK",
    "KBSSSSBK",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBBBBK.",
    "..KKKK.."
  ] };

  const lug23 = { x: 21, y: 21, rows: [
    "..KKKK..",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBAABK.",
    "KBWWAABK",
    "KBWWAABK",
    "KBWWAABK",
    "KBAAAABK",
    "KBAAAABK",
    "KBSSSSBK",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBBBBK.",
    "..KKKK.."
  ] };

  const lug37 = { x: 35, y: 20, rows: [
    "..KKKK..",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBAABK.",
    "KBWWAABK",
    "KBWWAABK",
    "KBWWAABK",
    "KBAAAABK",
    "KBAAAABK",
    "KBSSSSBK",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBBBBK.",
    "..KKKK.."
  ] };

  const lug47 = { x: 45, y: 15, rows: [
    "..KKKK..",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBAABK.",
    "KBWWAABK",
    "KBWWAABK",
    "KBWWAABK",
    "KBAAAABK",
    "KBAAAABK",
    "KBSSSSBK",
    ".KBBBBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBCCBK.",
    ".KBBBBK.",
    "..KKKK.."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(drum);
    [lug1, lug10, lug23, lug37, lug47].forEach(part => paint(part));
    const strike = t < 10 ? t - 2 : t - 13;
    if (strike >= 0 && strike < 9) {
      const size = 4 + strike * 2;
      const depth = strike < 3 ? 2 : 0;
      for (let i = -size; i <= size; i++) {
        const curve = Math.sqrt(1 - (i / size) ** 2);
        const dy = Math.round(curve * size * .25);
        dot(25 + i, 11 - dy, strike < 5 ? "A" : "C");
        dot(25 + i, 11 + dy, "C");
        if (depth && dy) span(25 + i, 11 + depth, 1, "A");
      }
    }
    return canvas;
  };
})();
return snaredrum_16bit;
},
function(){
const harmonica_16bit = (() => {
  // ハーモニカ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    J: "#9c4926", T: "#e99147", I: "#ffc779"
  };

  const body = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKKK..",
    ".KKKBSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASBKKK.",
    "KKKBSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWWWWWWWWCCCCASBKKK",
    "KKBSACBCCSSSSSSSSSSSSCCWWWWWWWWWWCCCCCCCCCCCCCCCCCCBCASBKK",
    "KKBSABBBSSSSSSSSSSSSCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCBBBASBKK",
    "KKBSASBSSSSSSSSSSSSCWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCBCASBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKDJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJDKK",
    "KKDJTKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHJDKK",
    "KKDJTKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHJDKK",
    "KKDJTKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHIKKKHJDKK",
    "KKDJTKKKHTKKKHTKKKHTKKKHTKKKHTKKKHTKKKHTKKKHTKKKHTKKKHJDKK",
    "KKDJTBBBHTBBBHTBBBHTBBBHTBBBHTBBBHTBBBHTBBBHTBBBHTBBBHJDKK",
    "KKDJTHHHHTHHHHTHHHHTHHHHTHHHHTHHHHTHHHHTHHHHTHHHHTHHHHJDKK",
    "KKDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBKK",
    "KKBSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASSBKK",
    "KKBBSSAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAASSBBKK",
    "KKKBBSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSSSSBBKKK",
    ".KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 25, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const shift = Math.sin(t * Math.PI / 28);
    const line = (t * 2) % 112 - 12;
    body.rows.forEach((row, j) => {
      const y = j + body.y;
      for (let i = 0; i < row.length; i++) {
        const x = i + body.x;
        const offset = Math.round((x - 26) * .075 * shift);
        const distance = x + y - line;
        const bright = "SAC".includes(row[i]) && (y < 7 || y > 16) && distance >= 0 && distance < 5;
        dot(x, y + offset, bright ? "W" : row[i]);
      }
    });
    return canvas;
  };
})();
return harmonica_16bit;
},
function(){
const triangle_16bit = (() => {
  // トライアングル　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const metal = { x: -2, y: -2, rows: [
    ".........................KKKKKKKK........................",
    "........................KKKKKKKKKK.......................",
    "......................KKKKDDDDDDKKKK.....................",
    ".....................KKKKDDAAAAADKKKK....................",
    "....................KKKDDBACCCCCADDKKK...................",
    "...................KKKDBACCCCCCCCABDKKK..................",
    "...................KKDBCCCCCCCCCCCSBDKK..................",
    "..................KKKDCCCCCCCACCCCASBKKK.................",
    "..................KKDBCWWCCCASACCCWWBDKK.................",
    ".................KKKDCWWWCAASBSACCWWWBKKK................",
    ".................KKDBCWWCASBBBBSACCWWBDKK................",
    "................KKKDCWWWCSBDDDBBACCWWWBKKK...............",
    "................KKDBCWWCASBKKKBBSACCWWBDKKK..............",
    "...............KKKDCWWWCSBDKKKDBBACCWWWBDKK..............",
    "..............KKKDSCWWCASBKKKKKBBSACCWWWBKKK.............",
    "..............KKDBCWWWCSBDKK.KKDBBACCCWWBDKK.............",
    ".............KKKDSCWWCASBKKK.KKKDBSACCWWWBKKK............",
    ".............KKDBCCCCCSBDKK...KKDBBSACCWWBDKK............",
    "............KKKDACCCCSBDKKK...KKKDBBACCWWWBKKK...........",
    "............KKDBCCCCASBDKK.....KKDBBSACCWWSDKKK..........",
    "...........KKKDACCCCSBDKKK.....KKKDBBACCWWWBDKK..........",
    "...........KKDSCCCCASBKKK.......KKKBBSACCWWSDKKK.........",
    "..........KKKDACCCCSBDKK.........KKDBBACCCCSBDKK.........",
    ".........KKKDSCCCCSBDKKK.........KKKDBSACCCASBKKK........",
    ".........KKDBCCCCCSBDKK...........KKDBBSCCCCSBDKKK.......",
    "........KKKDSWWCCSBDKKK...........KKKDBBACCCCSBDKK.......",
    "........KKDBWWWCASBDKK.............KKDBBSACCCSSDKKK......",
    ".......KKKDSWWCCSBDKKK.............KKKDBBACCCWSBDKK......",
    ".......KKDSWWWCASBDKK...............KKDDBSACCCWSDKKK.....",
    "......KKKDSWWCCSBDKKK...............KKKDBBACCCWSBDKK.....",
    ".....KKKDSWWWCSBDDKK.................KKDDBSACCCWSBKKK....",
    ".....KKDBAWWCCSBDKKK.................KKKDBBACCCWSSDKKK...",
    "....KKKDSWWWCSBDKKK...................KKKDBSACCAWSBDKK...",
    "....KKDBAWWCCSBDKK.....................KKDBBSAAAWSSDKKK..",
    "...KKKDSWWWCSBDKKK.....................KKKDBBAAAAASBDKK..",
    "...KKDSAWWCSBDDKK.......................KKDDBSAAAASSDKKK.",
    "..KKKDSWWWCSBDKKK.......................KKKDBBAAAAASBDKK.",
    "..KKDSAWWCSBDDKK.........................KKDDBSAABBBSDKKK",
    ".KKKDSWWWCSBDKKKKKKKKKKKKKKKKKKKKKKKK....KKKDBBBBBSAABDKK",
    ".KKDSAWWCSBDDKKKKKKKKKKKKKKKKKKKKKKKKK....KKDDBBBSSAASBKK",
    ".KKDSCCCCSBDDDDDDDDDDDDDDDDDDDDDDBBBKKK...KKKDBBSSSSSSSKK",
    "KKKSAACCCWWWWWWWWWWWWWWCCCCCCCCCBBSBBKKK...KKKBBBSSSSSBKK",
    "KKDSSACCCWWWWWWWWWWWWWWCCCCCCCCCBAASBDKKK...KKKBBBSSSBDKK",
    "KKDSSAAAAAAAAAAAAAAAAAAAAAAAAAABSAASSBDKK....KKKDBBBDKKKK",
    "KKDSSSAAAAAAAAAAAAAAAAAAAAAAAAABSSSSSBDKK.....KKKDDKKKKK.",
    "KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSBSSSSSBDKK......KKKKKKK...",
    ".KKDDBSSSSSSSSSSSSSSSSSSSSSSSSSSBSSSBDKKK.......KKKK.....",
    ".KKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBBDKK.................",
    "..KKKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK.................",
    "...KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..................",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 36;
    const ring = pulse(t, 2, 4, 7, 28);
    const shake = Math.sin(t * Math.PI * .75) * ring;
    bend(metal, (j, y) => y * .044 * shake);
    if (ring > .2) {
      const x = 6 + (t % 11) * 2;
      span(x + Math.round(39 * .044 * shake), 40, 4, "W");
    }
    return canvas;
  };
})();
return triangle_16bit;
},
function(){
const musicnote_16bit = (() => {
  // 音符　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", C: "#dbf1ff", W: "#fffef9", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };

  const eighth = { x: -2, y: -2, rows: [
    "...................KKKKKKKKKKK..................",
    "..................KKKKKKKKKKKKK.................",
    "..................KKaaaaaaaaaKK.................",
    "..................KKaccccccbaKK.................",
    "..................KKaddndccbaKKK................",
    "..................KKadnndcccbaKK................",
    "..................KKadWWdcccbaKK................",
    "..................KKadWWddcccaKKK...............",
    "..................KKadWWddcccbaKKK..............",
    "..................KKadWWddccccaaKKK.............",
    "..................KKadWWddCCccbaaKKK............",
    "..................KKadWWddCCCccbbaKKKK..........",
    "..................KKadnndddCCCcccbaKKKK.........",
    "..................KKadnnddddCCCCccbaaKKK........",
    "..................KKadnndddddCCCCccbaaKKKK......",
    "..................KKadnndddddddCCCcccaaKKKK.....",
    "..................KKadnnddddddddCCCcccbaaKKK....",
    "..................KKadnncddddddddCCddccbaaKKK...",
    "..................KKadnnccccddddddddddccbaaKK...",
    "..................KKadnnccbccccdddddddccbbaKKK..",
    "..................KKadnnccbbbcccccdddddccbaaKK..",
    "..................KKadnnccbbbbbccccccddcccbaKKK.",
    "..................KKadnnccbbabbbbcccccccccbbaKK.",
    "..................KKadnnccbbaaaaabbccccccccbaKKK",
    "..................KKadnnccbbaKKaaaabbccccccbbaKK",
    "..................KKadnnccbbaKKKKaaabbcccccbbaKK",
    "..................KKadnnccbbaKKKKKKaaabccccbbaKK",
    "..................KKadnnccbbaKK.KKKKaaabbccbbaKK",
    "..................KKadnnccbbaKK...KKKKabbbcbaKKK",
    "..................KKadnnccbbaKK....KKKKabbbbaKK.",
    "..................KKadnnccbbaKK......KKabbbbaKK.",
    "............KKK...KKadnnccbbaKK......KKKbbbbaKK.",
    "..........KKKKKKK.KKadnnccbbaKK.......KKabbaKKK.",
    "........KKKKKaKKKKKKadnnccbbaKK.......KKabaaKK..",
    "......KKKKKaaccbKKKKadndccbbaKK.......KKKaaKKK..",
    "....KKKKKaccccddCCCKadndccbbaKK........KKaKKK...",
    "...KKKKacccdCCCCCCCCCdddccbbaKK........KKKKK....",
    "..KKKabccdCCWWCCCCCccdddccbbaKK.........KKK.....",
    "..KKaabcdCCWWWCCCdddddddccbbaKK.................",
    ".KKKabccCWWWWCCdddddddddccbbaKK.................",
    ".KKaaccdWWWWCCddddddddddccbbaKK.................",
    "KKKaccdCWWCCCddddddddddcccbbaKK.................",
    "KKaaccCCCCCCddddddddddcccbbbaKK.................",
    "KKaccddddddddddddddddccccbbbaKK.................",
    "KKabccddddddddddddddccccbbbaKKK.................",
    "KKabccddddddddddddcccccbbbbaKK..................",
    "KKaabccdddddddddccccccbbbbaKKK..................",
    "KKaabcccccddddcccccccbbbbaaKK...................",
    "KKKabbcccccccccccccbbbbaaaKKK...................",
    ".KKKabbbccccccccccbbbbaaKKKK....................",
    "..KKaaabbbccccbbbbbbbaaKKKK.....................",
    "..KKKaaabbbbbbbbbbbaaaKKK.......................",
    "...KKKKaaabbbbbaaaaaKKKK........................",
    "....KKKKKKKaaaaaKKKKKKK.........................",
    "......KKKKKKKKKKKKKKK...........................",
    "..........KKKKKKK..............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = Math.max(0, 1 - ((t % 18 - 8) / 6) ** 2);
    const rise = Math.round(beat * (t < 18 ? 4 : 2));
    const lag = Math.sin((t - 3) * Math.PI / 9);
    eighth.rows.forEach((row, j) => {
      const y = eighth.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = eighth.x + i;
        const wave = Math.round(Math.max(0, x - 26) * lag * .14);
        dot(x, y - rise + wave, row[i]);
      }
    });
    return canvas;
  };
})();
return musicnote_16bit;
},
function(){
const capsule_16bit = (() => {
  // カプセル薬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#8b1031",
    E: "#cc1234", R: "#ff2940", P: "#ff7f7c"
  };

  const pill = { x: -2, y: -3, rows: [
    "................................KKKKKKKKK.............",
    ".............................KKKKKKKKKKKKKKK..........",
    "...........................KKKKKKRRRRREEKKKKKK........",
    "..........................KKKKRRRRRPPPRRREEKKKKK......",
    ".........................KKKRRRPPPPPPPPPPPREEKKKK.....",
    "........................KKKRRPPPPPPPPPPPPPPPPEMKKK....",
    ".......................KKKRRPPPPPPPPPPPPPPPPREEMKKK...",
    ".......................KKRRPPPPPPPPPPPPPPPRRRREEMKK...",
    "......................KKKRPPPPPPPPPPPPPRRRRRRREEEKKK..",
    ".....................KKKRPPPPPPPPPPPPRRRRRRRRRREEMKK..",
    "....................KKKEPPPPPPPPPPPRRRRRRRRRRRREEEKKK.",
    "...................KKKEPPPPPPPPPPRRRRRRRRRRRRRREEEMKK.",
    ".................KKKKEPPPPPPPPPRRRRRRRRRRRRRRRRREEMKK.",
    "................KKKKEPPPPPPPPRRRRRRRRRRRRRRRRRRREEEKKK",
    "...............KKKAEPPPPPPPPRRRRRRRRRRRRRRRRRRRREEEMKK",
    "..............KKKAEPPPPPPPPRRRRRRRRRRRRRRRRRRRRREEEMKK",
    ".............KKKAERRPPPPPPRRRRRRRRRRRRRRRRRRRRRREEEMKK",
    "............KKKAERRPPPPPPRRRRRRRRRRRRRRRRRRRRRREEEEMKK",
    "...........KKKAAERRPPPPPRRRRRRRRRRRRRRRRRRRRRRREEEMMKK",
    "...........KKAAAMERRPPPRRRRRRRRRRRRRRRRRRRRRRRREEEMKKK",
    "..........KKKCAAAERRRPPPRRRRRRRRRRRRRRRRRRRRRREEEEMKK.",
    ".........KKKCWWAAEERRRPPPRRRRRRRRRRRRRRRRRRRRREEEMMKK.",
    "........KKKCWWWWAMEERRRPPPRRRRRRRRRRRRRRRRRRREEEEMKKK.",
    ".......KKKCWWWWWWMMEERRRPPPRRRRRRRRRRRRRRRRRRREEMMKK..",
    "......KKKCWWWWWWWWMMEERRRPPRRRRRRRRRRRRRRRRRREEEEKKK..",
    ".....KKKCWWWWWWWWWWMMEEERRRRRRRRRRRRRRRRRRRREEEEMKK...",
    "....KKKCWWWWWWWWWWWWMMEEERRRRRRRRRRRRRRRRRREEEEMKKK...",
    "...KKKWWWWWWWWWWWWWWWMMEEERRRRRRRRRRRRRRRREEEEMKKK....",
    "...KKWWWWWWWWWWWWWWWWWMMEEERRRRRRRRRRRRRREEEEMKKK.....",
    "..KKKWWWWWWWWWWWWWWWWWWMMEEERRRRRRRRRRRREEEEMKKK......",
    ".KKKWWWWWWWWWWWWWWWWWWWWMMMEERRRRRRRRRREEEEMKKK.......",
    ".KKCWWWWWWWWWWWWWWWWWWWWWMMMEERRRRRRRREEEEMKKK........",
    ".KKWWWWWWWWWWWWWWWCCWWWWCCMMMEEERRRRREEEEMMKK.........",
    "KKKWWWWWWWWWWWWWWCCCWWWCCCCMMMEEERRREEEEMMKKK.........",
    "KKCWWWWWWWWWWWWWCCCWWWCCCCCCMMMEEEREEEEMMDKK..........",
    "KKCWWWWWWWWWWWWCCCWWWWCCCCCCCMMMEEEEEEMMDKKK..........",
    "KKCWWWWWWWWWWWCCCWWWWWCCCCCCCCMMMEEEEMMDKKK...........",
    "KKCCWWWWWWWWWCCCWWWWWCCCCCCCCAAMMMMMMMDKKK............",
    "KKCCWWWWWWWWCCCWWWWWWCCCCCCCAAAAAAMMMDKKK.............",
    "KKACCWWWWWWCCCWWWWWWCCCCCCCAAAAAAAAAKKKK..............",
    "KKBCCWWWWWCCCWWWWWWWCCCCCCAAAAAASBAKKKK...............",
    "KKKCCCWWWCCCWWWWWWWCCCCCCAAAAAASBKKKK.................",
    ".KKACCCCWCCWWWWWWCCCCCCCAAAAASSBKKKK..................",
    ".KKBACCCCCWWWWWCCCCCCCCAAAAASSBKKK....................",
    ".KKKAACCCCCCCCCCCCCCCCAAAAASSBKKK.....................",
    "..KKBAACCCCCCCCCCCCCCAAAAASBBKKK......................",
    "..KKKBAACCCCCCCCCCCAAAAAASBBKKK.......................",
    "...KKKBAAAACCCCCAAAAAASASBBKKK........................",
    "....KKKBSAAAAAAAAAAASSSBKBKKK.........................",
    ".....KKKBBSSAAAAASSSSBBKKKKK..........................",
    "......KKKKBBBSSSSSBBBKKKKKK...........................",
    ".......KKKKKKBBBBBKKKKKK..............................",
    ".........KKKKKKKKKKKKK................................",
    "............KKKKKKK..................................."
  ] };

  const glaze = { x: 3, y: 4, rows: [
    ".............................WWW.WWW",
    ".........................WWWWWWW.WWW",
    "........................WWWWWWW..WWW",
    ".......................WWWWWWWW.....",
    "......................WWWWWWWW......",
    ".....................WWWWWWWW.......",
    "....................WWWWWWWW........",
    "...................WWWWWWWW.........",
    "..................WWWWWWWW..........",
    "..................WWWWWWW...........",
    "...................WWWWW............",
    "...................WWWW.............",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "....................................",
    "........C...........................",
    ".......CCCC.........................",
    "......CCCCCC........................",
    "......CCCCC.........................",
    ".....CCCCC..........................",
    "....CCCCC...........................",
    "...CCCCC............................",
    "..CCCCCC............................",
    "..CCCCC.............................",
    ".CCCCC..............................",
    "CCCCC...............................",
    ".CCC................................",
    "..C................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const roll = Math.sin(t * Math.PI / 24);
    const shift = (j, y) => (24 - y) * .094 * roll;
    bend(pill, shift);
    bend(glaze, (j, y) => shift(j, y) + 2 * roll, Math.round(2 * roll));
    return canvas;
  };
})();
return capsule_16bit;
},
function(){
const bandage_16bit = (() => {
  // 絆創膏　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321a2b", W: "#fffefd", H: "#9c4e3a", J: "#bf6d48",
    O: "#e99463", T: "#ffb67d", I: "#ffd39a", F: "#fff0cb"
  };

  const strip = { x: -2, y: -2, rows: [
    ".....................................KKKKKKKK...........",
    "..................................KKKKKKKKKKKKKK........",
    "...............................KKKKKKKIIFFIOKKKKKK......",
    "..............................KKKKKTFFFFFFFIITOKKKK.....",
    ".............................KKKTIFFFFFFFFFFIIIOOKKK....",
    "............................KKKTIFFFFFFFFFIIIIIIOOKKK...",
    "...........................KKKTIFFFFFFIIIIIIIIIIIOOKKK..",
    "..........................KKKTIFFFFFIIIIIIIIIIIIITOOKK..",
    ".........................KKKTIFFFFFIIIIIIIIIIIIIIITOKKK.",
    "........................KKKTIFFFFFIIIIIJJIIIIIIIIITOOKK.",
    ".......................KKKTIFFFFFIIIIIIJJIIIIIIIIIIOOKKK",
    "......................KKKTFHFFFFIIIIIIIIIIIIIIIIIIITOOKK",
    ".....................KKKTFHFHFFIIIIIIIIIIIIIIIIIIIITOOKK",
    "....................KKKTFHFFFHIIIIIJJIIIIIIIIIIIIIITOOKK",
    "...................KKKTFHFFWWFHIIIIJJIIIIIIJJIIIIIITOOKK",
    "..................KKKTFHFFWWWFFHIIIIIIIIIIIJJIIIIITTOOKK",
    ".................KKKTFHFFWWWWFFFHIIIIIIIIIIIIIIIIITOOJKK",
    "................KKKTFHFFWWWIIWFFFHIIIIIIIIIIIIIIITTOOKKK",
    "...............KKKTFHFFWWWIIIIWFFFHIIIIJJIIIIIIIJJTOJKK.",
    "..............KKKTFHFFWWFIIIIITWFFFHIIIJJIIIIIIIJJOOJKK.",
    ".............KKKTFHFFWWWIFIIITIIWFFFHIIIIIIIIIITIIOJKKK.",
    "............KKKTFHFFWWWIIIFITIIIIWFFFHIIIIIIITTTTOJJKK..",
    "...........KKKTFHFFWWWIIIIIFIIIIIIWFFFHIIIITJJTTOOOKKK..",
    "..........KKKTFHFFWWWIIIIITIFIIIIIIWFFFHIITTJJTOOOJKK...",
    ".........KKKFFHFFWWFIIIIITIIIFIIIIITWFFFHTTTIIOOOJKKK...",
    "........KKKFFHFFWWWIFIIITIIIIIFIIITIIWFFFHTTTOOOJKKK....",
    ".......KKKFFHFFWWWIIIFITIIIIIIIFITIIIIFFFFHTOOOJKKK.....",
    "......KKKFFHTTFWWFIIIIFIIIIIIIIIFIIIIIIFFTTHOOJKKK......",
    ".....KKKFFFFHTTFFFFIITIFIIIIIIITIFIIIIFFTTJJHJKKK.......",
    "....KKKFFFFFFHTTFFFFTIIIFIIIIITIIIFIIFFTTJJHJKKK........",
    "...KKKFFFFFFFIHTTFFTIIIIIFIIITIIIIIFFFTTJJHJKKK.........",
    "...KKFFFFFFFIIIHTTFFFIIIIIFITIIIIIIFFTTJJHJKKK..........",
    "..KKKFFFFFFIIIIIHTTFFFIIIIIFIIIIIIFFTTJJHJKKK...........",
    ".KKKFFFFFFIJJIIIIHTTFFFIIITIFIIIIFFTTJJHJKKK............",
    ".KKTFFFFFIIJJIIIIIHTTFFFITIIIFIIFFTTJJHJKKK.............",
    ".KKTFFFFFIIIIIIIIIIHTTFFTIIIIIFFFTTJJHJKKK..............",
    "KKKFFFFFIIIIIIIIIIIIHTTFFIIIIIFFTTJJHJKKK...............",
    "KKTFFFFJJIIIIIIIJJIIIHTTFFIIIFFTTJJHJKKK................",
    "KKTIFFFJJIIIIIIIJJIIIIHTTFFIFFTTJJHJKKK.................",
    "KKTIFFFIIIIIIIIIIIIIIIIHTTFFFTTJJHJKKK..................",
    "KKTIIFIIIIIIIIIIIIIIIIIIHTTFTTJJHJKKK...................",
    "KKTTIFIIIIIIJJIIIIIIIIIITHTTTJJHJKKK....................",
    "KKOTIIIIIIIIJJIIIIIIJJITTTHTJJHJKKK.....................",
    "KKJTTIIIIIIIIIIIIIIIJJTTTTTHJHJKKK......................",
    "KKKTTIIIIIIIIIIIIIIIIITTTTOOHJKKK.......................",
    ".KKOTTIIIIIIIIIIIIIIITTTTOOOJKKK........................",
    ".KKJOTTIIIIIIIIIJJIITTTTOOOJKKK.........................",
    ".KKKOOTTTIIIIIIIJJTTTTTOOOJKKK..........................",
    "..KKJOOTTTTIIIIIIITTOTOOOJKKK...........................",
    "..KKKJOOTTTTTTTTTTTOOOOOJKKK............................",
    "...KKKJOOOOTTTTTOOOOOOJJKKK.............................",
    "....KKKJJOOOOOOOOOOOJJKKKK..............................",
    ".....KKKKJJJOOOOOJJJKKKKK...............................",
    "......KKKKKKJJJJJKKKKKK.................................",
    "........KKKKKKKKKKKKK...................................",
    "...........KKKKKKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lift = pulse(t, 6, 19, 23, 44);
    strip.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = strip.x + i;
        const rise = Math.round(lift * (Math.max(0, x - 28) / 24) ** 2 * 6);
        dot(x, strip.y + j - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return bandage_16bit;
},
function(){
const syringe_16bit = (() => {
  // 注射器　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };

  const needle = { x: 29, y: -1, rows: [
    ".........................KK.",
    "........................KBBK",
    ".......................KCBBK",
    "......................KCBBK.",
    ".....................KCBBK..",
    "....................KCBBK...",
    "...................KCBBK....",
    "..................KCBBK.....",
    "............K....KCBBK......",
    "...........KBK..KCBBK.......",
    ".......KK.KBABKKCBBK........",
    "...KKKKBBKBAWWBCBBK.........",
    ".KKBBBdddBAWWWABBK..........",
    "KBBdddddddBWWAAABK..........",
    ".KBBdddddddBAAAAABK.........",
    "..KBBdddddddBAAABK..........",
    "...KBBdddddddBABK...........",
    "...KBBBdddddddBK............",
    "....KBBBdddddddBK...........",
    ".....KBBddddddddBK..........",
    "......KBBddddddBK...........",
    ".......KBBdddddBK...........",
    "........KBBdddBK............",
    "........KBBBdBBK............",
    ".........KBBBBK.............",
    "..........KBBBK.............",
    "...........KBK..............",
    "............K..............."
  ] };

  const barrel = { x: 8, y: 9, rows: [
    ".......................K..............",
    "......................KBK.............",
    ".....................KBABK............",
    "....................KBCAABK...........",
    "...................KBWCCAABK..........",
    "..................KBWWWCCAABK.........",
    ".................KBWWWWWCCAABK........",
    "................KBWWWWWWWCCAABK.......",
    "...............KBWWWWWWWWWCCAABK......",
    "..............KBWWWWWWWWWWWCCAABK.....",
    ".............KBWWWWWWWWWWWWWCCAABK....",
    "............KBWWWWWWWWWWWWWWWCCAABK...",
    "...........KBWWWWWWWWWWWWWWWWWCCAABK..",
    "..........KBWWWWWWWWWWWWWWWWWCCCCAABK.",
    ".........KBWWWWWWWWWWWWWWWWWCCCCCCAABK",
    "........KBWWWWWWWWWWWWWWWWWCCCCCCCCBK.",
    ".......KBWWWWWWWWWWWWWWWWCCCCCCCCCBK..",
    "......KBWWWWWWWWWWWWWWWWCCCCCCCCCBK...",
    ".....KBWWWWWWWWWWWWWWWWCCCCCCCCCBK....",
    "....KBWWWWWWWWWWWWWWWWCCCCCCCCCBK.....",
    "...KBWWWWWWWWWWWWWWWWCCCCCCCCCBK......",
    "..KBWWWWWWWWWWWWWWWCCCCCCCCCCBK.......",
    ".KBCCAWWWWWWWWWWWWCCCCCCCCCCBK........",
    "KBAAAAAWWWWWWWWWWCCCCCCCCCCBK.........",
    ".KBAAAAAWWWWWWWWCCCCCCCCCCBK..........",
    "..KAAAAAAWWWWWWCCCCCCCCCCBK...........",
    "...KAAAAAAWWWCCCCCCCCCCABK............",
    "....KAAAAAAWCCCCCCCCCCABK.............",
    ".....KAAAAAACCCCCCCCCABK..............",
    "......KAAAAAACCCCCCCABK...............",
    ".......KAAAAAACCCCCABK................",
    "........KBAAAAACCCABK.................",
    ".........KBAAAAACABK..................",
    "..........KBAAACABK...................",
    "...........KBACABK....................",
    "............KBABK.....................",
    ".............KBK......................",
    "..............K......................."
  ] };

  const piston = { x: -1, y: 27, rows: [
    ".................KKK...........",
    "................KDBDK..........",
    "................KDDBDK.........",
    "................KSDDBDK........",
    ".................KSDDBDK.......",
    "................KSCSDDBDK......",
    "...............KSCCCSDDBDK.....",
    "..............KSCCCCKSDDBDK....",
    ".............KSCCCCCCKSDDBDK...",
    "............KSCCWWCCCCKSDDBDK..",
    "...........KSCCWWWCCCCSKSDDBDK.",
    "..........KSCCWWWCCCCCCSKSDDBDK",
    ".........KSCCWWWCCCCCCSK.KDDDDK",
    "....K...KSCCWWWCCCCCCSK...KDDDK",
    "...KBK.KSCCWWWCCCCCCSK.....KKK.",
    "..KBABKSCCWWWCCCCCCSK..........",
    ".KWAAABCCWWWCCCCCCSK...........",
    "KBAWAAABWWWCCCCCCSK............",
    ".KBAWAAABWCCCCCCSK.............",
    "..KBAWAAABCCCCCSK..............",
    "...KBAWAAABCCCSK...............",
    "....KBAWAAABCSK................",
    ".....KBAWAAABK.................",
    "......KBAWAAABK................",
    ".......KBAWAAABK...............",
    "........KBAAAAABK..............",
    ".........KBAAABK...............",
    "..........KBABK................",
    "...........KBK.................",
    "............K.................."
  ] };

  const rim = { x: 5, y: 25, rows: [
    "....K....................",
    "...KBK...................",
    "..KBWBK..................",
    ".KBCCWBK.................",
    "KBCCCCWBK................",
    ".KBCCCCWBK...............",
    "..KBCCCCWBK..............",
    "...KBCCCCWBK.............",
    "....KBCCCCWBK............",
    ".....KBCCCCWBK...........",
    "......KBCCCCWBK..........",
    ".......KBCCCCWBK.........",
    "........KBCCCCCBK........",
    ".........KBCCCCCBK.......",
    "..........KBCCCCCBK......",
    "...........KBCCCCCBK.....",
    "............KBCCCCCBK....",
    ".............KBCCCCCBK...",
    "..............KBCCCCCBK..",
    "...............KBCCCCCBK.",
    "................KBCCCCCBK",
    ".................KBCCCBK.",
    "..................KBCBK..",
    "...................KBK...",
    "....................K...."
  ] };

  const ticks = { x: 13, y: 15, rows: [
    "...............WW.........",
    "..............WWW.........",
    ".............WWW..........",
    "............WWW...........",
    "...........WWW............",
    "..........WWW.............",
    ".........WWW..............",
    "........WWW.........DD....",
    ".......WWW..........DDD...",
    "......WWW............DDD..",
    ".....WWW..............DDD.",
    "....WWW................DDD",
    "...WWW..................DD",
    "..WWW.............DD......",
    ".WWW..............DDD.....",
    "WWW.........DD.....DDD....",
    "WW..........DDD.....DD....",
    ".............DDD..........",
    "..............DDD.........",
    "...............DDD........",
    "................DD........",
    "..........DD..............",
    "..........DDD.............",
    "...........DDD............",
    "............DD............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 54;
    const press = Math.round(7 * pulse(t, 6, 22, 26, 46));
    paint(needle);
    paint(barrel);
    for (let i = 0; i < 14 - press; i++) {
      stroke(30 - i, 14 + i, 40 - i, 24 + i, 2, "c");
      stroke(30 - i, 14 + i, 38 - i, 22 + i, 2, "d");
      stroke(32 - i, 16 + i, 35 - i, 19 + i, 2, "n");
    }
    paint(piston, press, -press);
    paint(ticks);
    paint(rim);
    return canvas;
  };
})();
return syringe_16bit;
},
function(){
const facemask_16bit = (() => {
  // マスク　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#425779", S: "#6697bf", A: "#99c9e8",
    C: "#daf3ff", W: "#fffef9", n: "#b7ecff"
  };

  const ties = { x: -1, y: 2, rows: [
    ".........KKKKK.............................KKKKK.........",
    ".......KKAAAAAKK.........................KKAAAAAKK.......",
    ".....KKAAWWWWWAAKK.....................KKAAWWWWWAAKK.....",
    "....KAAWWWWWWWWWAAK...................KAAWWWWWWWWWAAK....",
    "...KAAWWWWBBBWWWWAAK.................KAAWWWWBBBWWWWAAK...",
    "..KAAWWWBBKKKBBWWWAAK...............KAAWWWBBKKKBBWWWAAK..",
    "..KAWWBBKK...KKBBWWAK...............KAWWBBKK...KKBBWWAK..",
    ".KAWWWBK.......KBWWWAK.............KAWWWBK.......KBWWWAK.",
    ".KAWWBK.........KBWWAK.............KAWWBK.........KBWWAK.",
    ".KAWWBK.........KBWWAK.............KAWWBK.........KBWWAK.",
    "KAWWBK...........KBWWAK...........KAWWBK...........KBWWAK",
    "KAWWBK...........KBWWAK...........KAWWBK...........KBWWAK",
    "KAWWBK...........KBWWAK...........KAWWBK...........KBWWAK",
    "KAWWBK...........KBWWAK...........KAWWBK...........KBWWAK",
    "KAWWBK...........KBWWAK...........KAWWBK...........KBWWAK",
    ".KAWWBK.........KBWWAK.............KAWWBK.........KBWWAK.",
    ".KAWWBK.........KBWWAK.............KAWWBK.........KBWWAK.",
    ".KAWWWBK.......KBWWWAK.............KAWWWBK.......KBWWWAK.",
    "..KAWWBBKK...KKBBWWAK...............KAWWBBKK...KKBBWWAK..",
    "..KAAWWWBBKKKBBWWWAAK...............KAAWWWBBKKKBBWWWAAK..",
    "...KAAWWWWBBBWWWWAAK.................KAAWWWWBBBWWWWAAK...",
    "....KAAWWWWWWWWWAAK...................KAAWWWWWWWWWAAK....",
    ".....KKAAWWWWWAAKK.....................KKAAWWWWWAAKK.....",
    ".......KKAAAAAKK.........................KKAAAAAKK.......",
    ".........KKKKK.............................KKKKK........."
  ] };

  const cloth = { x: 9, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASK..",
    ".KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK.",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBK",
    "KBWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBWWAACCCCCCCCCCCCCCCCCCCCCCCCCAACCBK",
    "KBWWAASSSSSSSSSSSSSSSSSSSSSSSSSAACCBK",
    "KBWWAAWWWWWWWWWWWWWWWWWWWWWWWWWAACCBK",
    "KBWWAAWWWWWWWWWWWWWWWWWWWWWWWWWAACCBK",
    "KBWWAAnnnnnnnnnnnnnnnnnnnnnnnnnAACCBK",
    "KBWWAACCCCCCCCCCCCCCCCCCCCCCCCCAACCBK",
    "KBWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCBK",
    "KBWWAASSSSSSSSSSSSSSSSSSSSSSSSSAACCBK",
    "KBWWAAWWWWWWWWWWWWWWWWWWWWWWWWWAACCBK",
    "KBWWAAWWWWWWWWWWWWWWWWWWWWWWWWWAACCBK",
    "KBWWAAnnnnnnnnnnnnnnnnnnnnnnnnnAACCBK",
    "KBWWAACCCCCCCCCCCCCCCCCCCCCCCCCAACCBK",
    "KBWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCBK",
    "KBWWAASSSSSSSSSSSSSSSSSSSSSSSSSAACCBK",
    "KBWWAAWWWWWWWWWWWWWWWWWWWWWWWWWAACCBK",
    "KBWWAAWWWWWWWWWWWWWWWWWWWWWWWWWAACCBK",
    "KBWWAAnnnnnnnnnnnnnnnnnnnnnnnnnAACCBK",
    "KBWWAACCCCCCCCCCCCCCCCCCCCCCCCCAACCBK",
    "KBWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCBK",
    "KBWWAASSSSSSSSSSSSSSSSSSSSSSSSSAACCBK",
    "KBCCAAWWWWWWWWWWWWWWWWWWWWWWWWWAACCBK",
    "KBCCnCCCCCCCCCCCCCCCCCCCCCCCCCCCnCCBK",
    "KBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBK",
    "KBSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 21, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const inhale = (1 - Math.cos(t * Math.PI / 30)) / 2;
    paint(ties);
    for (let i = 0; i < cloth.rows[0].length; i++) {
      const x = cloth.x + i;
      const bulge = Math.max(0, 1 - ((x - 27) / 17) ** 2) * inhale;
      const extra = Math.round(2.4 * bulge);
      const h = cloth.rows.length;
      for (let j = 0; j < h + extra * 2; j++) {
        const row = Math.round(j * (h - 1) / (h - 1 + extra * 2));
        dot(x, cloth.y + j - extra, cloth.rows[row][i]);
      }
    }
    return canvas;
  };
})();
return facemask_16bit;
},
function(){
const clinicalthermometer_16bit = (() => {
  // 体温計　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", Y: "#fff28a",
    V: "#197c3c", U: "#3bea61", Q: "#455f67", Z: "#658a89",
    X: "#68dacf", z: "#bcfaea", b: "#1957b7", c: "#128fea",
    d: "#48d4fc"
  };

  const probe = { x: -1, y: -1, rows: [
    "..................................................KKKK...",
    ".................................................KBBBBK..",
    "................................................KBBWAABK.",
    "...............................................KBBWAAAAK.",
    "..............................................KBBWAAAAABK",
    ".............................................KBBWAAAAABK.",
    "............................................KBBWAAAAABBK.",
    "...........................................KBBWAAAAABBK..",
    ".........................................KKBBWAAAAABBK...",
    ".......................................KKSWBAAAAABBBSK...",
    "......................................KSSWWWBAAABBBSK....",
    ".....................................KSCWWWWWCABBBSK.....",
    "...................................KKSCWWWWWCCCBBKK......",
    "..................................KSSWWWWWWCCCCCK........",
    "................................KKSSWWWWWWCCCCCK.........",
    ".............................KKKSSSWWWWWWCCCCCK..........",
    "...........................KKSSSACSWWWWWCCCCCK...........",
    ".........................KKSSSAWCCCSWWWCCCCCCK...........",
    "........................KSSSAWWWWCCCSWCCCCCCK............",
    "......................KKSSAWWWWWWWCCCSCCCCCK.............",
    ".....................KSSSCWWWWSSSWWCCASCCCK..............",
    "...................KKSSCWWWWWSBBBSWWCCASCK...............",
    "..................KSSCWWWWWWSBBCBBSWWCCASK...............",
    ".................KSAWWWWWWWSBBCCCBBSCCCCASK..............",
    "................KSAWWWWWWWWSBCCCCCBSCCCASK...............",
    "...............KSAWWWWBWWWWSBBCCCBBSCCCASK...............",
    "..............KSAWWWWBBBWWWWSBBCBBSCCCASK................",
    ".............KSAWWWWBBDBBWWWWSBBBSCCCASK.................",
    ".............KAWWWWBBDQDBBWWWWSSSCCCASSK.................",
    "............KAWWWWBBDQZQDBBWWWWWCCCCASK..................",
    "...........KAWWWWBBDQZZZQDBBWWWCCCCASK...................",
    "..........KAWWWWBBDQZZZZZQDBBWCCCCASSK...................",
    ".........KAWWWWBBDQZZZZZZZQDBBCCCASSK....................",
    "........KSAWWWBBDQZZZZZZZZZQDBBCCASK.....................",
    ".......KSAWWWBBDQZZZZZZZZZZZQDBBASSK.....................",
    "......KSAWWWBBDQZZZZZZZZZZZQDBBASSK......................",
    ".....KSAWWWBBDQZZZZZZZZZZZQDBBASSK.......................",
    "....KSAWWWBBDQZZZZZZZZZZZQDBBASSK........................",
    "..K.KAWWWWWBBDQZZZZZZZZZQDBBASSK.........................",
    ".KBKAWWWWWWWBBDQZZZZZZZQDBBAASK..........................",
    "KbBBWWWWWWWWWBBDQZZZZZQDBBAASK...........................",
    "KcbBBWWWWWWWWWBBDQZZZQDBBAASK............................",
    "KdcbBBWWWWWWWWWBBDQZQDBBAASK.............................",
    "KddcbBBWWWWWWWWWBBDQDBBCASK..............................",
    "KdddcbBBWWWWWWWWWBBDBBCASK...............................",
    "KddddcbBBWWWWWWWWCBBBCASSK...............................",
    "KdddddcbBBWWWWWWCCCBCASSK................................",
    "KBdddddcbbBWWWWCCCCCASSK.................................",
    ".KBbddcccbbBWWCCCCCASSK..................................",
    "..KBBcccccbbBCCCCCAASK...................................",
    "...KBBbccccbbBCCCAASK....................................",
    "....KBBbccccbbBCAASK.....................................",
    ".....KSBbccccbbBASK......................................",
    "......KSBBbbbbbbBK.......................................",
    ".......KSBBbbbBBBBK......................................",
    "........KKBBBBKKKK.......................................",
    "..........KKKK..........................................."
  ] };

  const display = { x: 13, y: 28, rows: [
    "........z.....",
    ".......zzz....",
    "......zzzzz...",
    ".....zCzzzXX..",
    "....zCzzzXXXX.",
    "...zCzzzzXXXXX",
    "..zCzzzzXXXXX.",
    ".zCzzzzXXXXX..",
    "zzzzzzXXXXX...",
    ".zzzzzXXXX....",
    "..zzzXXXX.....",
    "...zXXXX......",
    "....XXX.......",
    ".....X........"
  ] };

  const power = { x: 27, y: 20, rows: [
    "..VVV..",
    ".VVUVV.",
    "VVYYUVV",
    "VUYYUUV",
    "VVUUUVV",
    ".VVUVV.",
    "..VVV.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(probe);
    if ((t >= 4 && t < 10) || (t >= 15 && t < 35)) paint(power);
    if (t >= 14 && t < 40) paint(display);
    if (t > 18 && t < 30) {
      const x = 14 + Math.floor((t - 18) / 2);
      stroke(x, 50 - x, x + 4, 54 - x, 1, "C");
    }
    return canvas;
  };
})();
return clinicalthermometer_16bit;
}
]);
