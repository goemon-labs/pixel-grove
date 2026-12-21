window.pixelBatch("1191-16bit",[
function(){
const banknote_16bit = (() => {
  // 紙幣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#14212a", Y: "#dbffc5", V: "#0e4538", N: "#17794c",
    U: "#4fbb66", L: "#9aea8a"
  };

  const paper = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKK",
    "KKNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNKK",
    "KKNULYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLUNKK",
    "KKNUYLLLLLLLLLLLLLLLLLLLLLNNNNNLLLLLLLLLLLLLLLLLLLLLLLUNKK",
    "KKNUYLLNNVVVNNNNNNNNNNNNNNULLLUNNNNNNNNNNNNNNNVVVNNLLLUNKK",
    "KKNUYLNNVUUUVUUUUUUUUNNULLLVVVLLLUNNUUUUUUUUUVUUUVNNLLUNKK",
    "KKNUYLNVUUYUUVLYYYYLNNULLVUUUNVVLLUNNLLLLLLLVUUYUUVNLLUNKK",
    "KKNUYLVUUYYYUUVYYYLNNULVUUUULUUNVVLUNNLLLLLVUUYYYUUVLLUNKK",
    "KKNUYLVUYYYYYUVYYLNNULVUUULLLLLUNVVLUNNLLLLVUYYYYYUVLLUNKK",
    "KKNUYLVUUYYYUUVYLLNUULVULLLLLLUUNNVLUUNLLLLVUUYYYUUVLLUNKK",
    "KKNUYLNVUUYUUVYLLNUULVUULLLLLUUUUNNVLUUNLLLLVUUYUUVNLLUNKK",
    "KKNUYLNUVUUUVYLLLNUULVULLLLLLUUUUNNVLUUNLLLLLVUUUVUNLLUNKK",
    "KKNUYLNUYVVVYLLYYNUULUULLLLLUUUUUUNVLUUNLLLLLLVVVUUNLLUNKK",
    "KKNUYLNUYYYYUUYYNUULVULLLLLUUUUUUUNNVLUUNUUUUUUULUUNLLUNKK",
    "KKNUYLNUYYYLLYYYNUULVULLLLUUUUUUUUNNVLUUNLLLLLLLLUUNLLUNKK",
    "KKNUYLNUYYLLYYYYNUULVULLLLUUUUUUUUNNVLUUNLLLLLLLLUUNLLUNKK",
    "KKNUYLNUYLLYYYYYNUULVUULLUUUUUUUUUNNVLUUNLLLLLLLLUUNLLUNKK",
    "KKNUYLNUUUYYYYYYNUULVNULUUUUUUUUUNNNVLUUNUUUUUUUUUUNLLUNKK",
    "KKNUYLNUUVVVYYYLLNUULVUUUUUUUUUUUNNVLUUNLLLLLLVVVUUNLLUNKK",
    "KKNUYLNUVUUUVYLLLNUULVNUUUUUUUUUNNNVLUUNLLLLLVUUUVUNLLUNKK",
    "KKNULLNVUULUUVLLLNUULVNUUUUUUUUUNNNVLUUNLLLLVUULUUVNLLUNKK",
    "KKNULLVUULLLUUVLLLNUULVNUUUUUUUNNNVLUUNLLLLVUULLLUUVLLUNKK",
    "KKNULLVULLLLLUVLLLNNULVVNNUUUNNNNVVLUNNLLLLVULLLLLUVLLUNKK",
    "KKNULLVUULLLUUVLLLLNNULVVNNNNNNNVVLUNNLLLLLVUULLLUUVLLUNKK",
    "KKNULLNVUULUUVLLLLLLNNULLVVNNNVVLLUNNLLLLLLLVUULUUVNLLUNKK",
    "KKNULLNNVUUUVUUUUUUUUNNULLLVVVLLLUNNUUUUUUUUUVUUUVNNLLUNKK",
    "KKNULLLNNVVVNNNNNNNNNNNNNNULLLUNNNNNNNNNNNNNNNVVVNNLLLUNKK",
    "KKNULLLLLLLLLLLLLLLLLLLLLLNNNNNLLLLLLLLLLLLLLLLLLLLLLLUNKK",
    "KKNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNKK",
    "KKNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK",
    ".KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paper.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = paper.x + i;
        const phase = (t * 2.5 - x) / 49;
        const dy = phase > 0 && phase < 1 ? Math.round(2.4 * Math.sin(phase * Math.PI * 2)) : 0;
        dot(x, paper.y + j + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return banknote_16bit;
},
function(){
const coinpurse_16bit = (() => {
  // がま口財布　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#7b1133",
    E: "#b71332", R: "#f33246", P: "#ff7881"
  };

  const purse = { x: -2, y: 10, rows: [
    ".................KKKKKKKKKK...........................",
    "...............KKKKKKKKKKKKKKKKKKKKK..................",
    ".............KKKKKMMMMMMMMKKKKKKKKKKKK................",
    "...........KKKKKMMMMMMMMMMMMMMMMMMMKKKKK..............",
    "..........KKKKMMMMMMEEEEEEEEEEMMMMMMMKKKKK............",
    ".........KKKMMMEEEEEEEEEEEEEEEEEEEEEEEMKKKKK..........",
    ".........KKMEEEEEERRRRRRRRRREEEEEEEEEEEMMKKKK.........",
    "........KKKEEERRRRRRRRRRRRRRRRRRRRRRRREEMMMKKK........",
    "........KKMERRRRRRRRRRRRPPPPPPPPRRRRRRREEMMMKK........",
    ".......KKKERRRRRRPPPPPPPEEEEPPPPPPPPRRRREEMMKKK.......",
    ".......KKMERRRRPPPWWWEEEEEEEPPPPPPPPPPRRREEMMKKK......",
    "......KKKERRRRPPWWWWWEEEEEEEPPPPPPPPPPPERREEMMKKK.....",
    "......KKMERRPPWWWWWPPEEEEEEPPPPPPPPPPPPEEMREEMMKK.....",
    ".....KKKERPPEPWWWPPPPPEEEEEPPPPPPPPPPPEEEEMREEMKKK....",
    "....KKKEEPPPEEPPPPPPPPPEEEERRRPPPPPPPPEEEEMMREEMKKK...",
    "....KKMERPPPEEPPPPPPPPPREEERRRRRRRRRREEEEEEMMMEMMKK...",
    "...KKKEERPPPEEEPPPPPRRRREERRRRRRRRRRREEEEEEMMMMEMKKK..",
    "..KKKMERPPPPEEEEPPRRRRRRRERRRRRRRRRREEEEEEEEMMMMMMKK..",
    "..KKMEERPPPPEEEEPRRRRRRRRRRRRRRRRRRREEEEEREEMMMEMMKK..",
    ".KKKMERRPPPPEEEEERRRRRRRRRRRRRRRRRREEEERRREEMMMEEMKKK.",
    ".KKMEERRPPPEEEEEEERRRRRRRRRRRRRRRRREEERRRRREMMREEMMKK.",
    ".KKMERRRPPPEEPPREERRRRRRRRRRRRRRRREEERRRRRREMMRREEMKK.",
    ".KKMERRPPPPEEPRRRRERRRRRRRRRRRRRRRERRRRRRRRRMERREEMKK.",
    ".KKMERRPWWWEPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREERREEMKK.",
    ".KKMERRPWWWERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRERREEEKK.",
    "KKKMERRRWWWRRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRERRREEKKK",
    "KKMMEERRWWWRRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMMEERRRERRRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMMEERRRERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMKK",
    "KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMKK",
    "KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKKK",
    "KKKMMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK.",
    ".KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKK.",
    ".KKKMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMKKK.",
    "..KKMMMEEERRRRRRRMRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMKK..",
    "..KKKMMEEEEERRRMMMRRRRREEEEEEEERRRRRRMREEEEEEEMMMKKK..",
    "...KKMMMEEEEEEMMMEEEEEEEEEEEEEEEEEEEMMMEEEEEEMMMMKK...",
    "...KKKMMMMMEMMMMMEEEEEEEEEEEEEEEEEEEMMMMMEEEMMMMKKK...",
    "....KKKKMMMMMMMMEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMKKKK....",
    ".....KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK.....",
    ".......KKKKKKMMMMMMMMMMMMMMKKKKKKKKMMMMMMMKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKK......KKKKKKKKK..........."
  ] };

  const inside = { x: 8, y: 7, rows: [
    ".............DDDDDDD.............",
    ".......DDDDDDDDDDDDDDDDDDD.......",
    ".....DDDDDDDDKKKKKKKDDDDDDDD.....",
    "...DDDDDKKKKKKKKKKKKKKKKKDDDDD...",
    "..DDDDKKKKKKKKKKKKKKKKKKKKKDDDD..",
    ".DDDKKKKKKKKKKKKKKKKKKKKKKKKKDDD.",
    "DDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDD",
    "DDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDD",
    "DDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDD",
    ".DDDKKKKKKKKKKKKKKKKKKKKKKKKKDDD.",
    "..DDDDKKKKKKKKKKKKKKKKKKKKKDDDD..",
    "...DDDDDKKKKKKKKKKKKKKKKKDDDDD...",
    ".....DDDDDDDDKKKKKKKDDDDDDDD.....",
    ".......DDDDDDDDDDDDDDDDDDD.......",
    ".............DDDDDDD............."
  ] };

  const back = { x: 4, y: 7, rows: [
    "...........KKKKKKKKKKKKKKKKKKKK...........",
    ".........KKBBBBBBBBBBBBBBBBBBBBKK.........",
    "........KBBBWWAACCCCCCCCCCCCAAABBK........",
    "......KKBBAWWWAACCCCCCCCCCCCAAAAABKK......",
    ".....KBBAWWWWAAAAAAAAAAAAAAAAAAAAABBK.....",
    "....KBAAWWWWBBBBBBBBBBBBBBBBBAAAAAAABK....",
    "....KAAAWWBKKKKKKKKKKKKKKKKKKBAAAAAAAK....",
    "...KBAAAABK..................KBBAAAAABK...",
    "...KAAAABK....................KKBAAAAAK...",
    "..KBAAABK.......................KBAAAABK..",
    "..KAAAABK.......................KBAAAABK..",
    ".KBAAABK.........................KBAAABBK.",
    ".KAABBBK.........................KBAAAABK.",
    "KBBBBBK...........................KBAAABBK",
    ".KKBBBK...........................KBBBBBBK",
    "...KKK.............................KBBBBK.",
    "...................................KBBKK..",
    "....................................KK...."
  ] };

  const lock = { x: -6, y: -6, rows: [
    "....KKKK.....",
    "...KCCCSKK...",
    "..KCWCCCSSK..",
    ".KCWWWCCCSSK.",
    "KCWWWWWCCCSSK",
    "KCCWWWCCCCSSK",
    "KCCCWCCCCCSSK",
    "KBCCCCCCCSSBK",
    ".KBCCCCCSSBK.",
    ".KBBCCCSBBBK.",
    "..KBBBBBBBK..",
    "...KKBBBKK...",
    ".....KKK....."
  ] };

  const rim = { x: 3, y: 9, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKK............",
    ".........KKBBBBBBBBBBBBBBBBBBBBBKK..........",
    "........KBBWWWWWWWWWWWWWWWWWAAAABBKK........",
    "......KKBBAWWWWWWWWWWWWWWWWWAAAAAABBKK......",
    ".....KBBBACCAAAAAAAAAAAAAAAAAAAAAAABBBK.....",
    "....KBBAACCCAAAAAAAAAAAAAAAAAAAAAAAAABBK....",
    "....KBAACCCABBBBBBBBBBBBBBBBBBBAAAAAAABK....",
    "...KBBAACCBBBKKKKKKKKKKKKKKKKKBBBAAAAABBK...",
    "...KBAACCCBKK.................KBBBAAAAABK...",
    "...KBACCCKK....................KKBAAAAABBK..",
    "..KCCCCCBK.......................KBAAACCCK..",
    ".KWWWCCBK........................KBBAWWWCCK.",
    "KBWWWCCBK.........................KBBWWWCCBK",
    "KBWWWCCBK.........................KBBWWWCCBK",
    "KBBCCCBBK..........................KBBCCCBBK",
    ".KBBBBBK...........................KBBBBBBK.",
    "..KBBBBK............................KBBBBK..",
    "...KKKK..............................KKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const opening = pulse(t, 6, 19, 24, 29);
    const gap = Math.round(5 * opening);
    const move = Math.round(4 * opening);
    paint(purse);
    stretch(back, 24, 22, 1, 1 + opening * .31);
    if (opening > .1) stretch(inside, 24, 14, 1, opening);
    paint(lock, 29 + move, 6 - gap);
    stretch(rim, 25, 23, 1, 1 - .35 * opening);
    paint(lock, 19 - move, 6 + gap);
    return canvas;
  };
})();
return coinpurse_16bit;
},
function(){
const creditcard_16bit = (() => {
  // クレジットカード　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", C: "#dbf1ff", W: "#fffeff", H: "#78311a",
    J: "#b44b15", O: "#db7510", G: "#ffbd19", Y: "#ffeb67",
    F: "#fff8cd", a: "#183783", b: "#1957b7", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };

  const card = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK...",
    "..KKKbnWWCCCCCCCCCCCCCCCnnnnnnnnnnnndddddddddddddddbbKKK..",
    ".KKKbdWCCCCCCCCnnnnnnnnnnnnnnnnnnnnnndddddccbbbbbbbbbbKKK.",
    "KKKbcWWWdddddddddddddddddddddccccccddddddccbbbbbbbbbbcbKKK",
    "KKbcdWWdddddddddddddddddddddccccccddddddccbbbbbbbbbbccbbKK",
    "KKbcdddddddddddddddddddddddccccccddddddccbbbbbbbbbbcccbbKK",
    "KKbnndddddddddddddddddddddccccccddddddccbbbbbbbbbbccccbbKK",
    "KKbnnddddddddddddddddddddccccccddddddccbbbbbbbbbbcccccbbKK",
    "KKbnndddddddddddddddddddccccccddddddccbbbbbbbbbbccccccbbKK",
    "KKbnnddddddddddddddddddccccccddddddcccbbbbbbbbbcccccccbbKK",
    "KKbnndddddddddddddddddccccccddddddcccbbbbbbbbbccccccccbbKK",
    "KKbnnddddddddddddddddccccccddddddcccbbbbbbbbbccccccccbbbKK",
    "KKbnndddddddddddddddccccccddddddcccbbbbbbbbbccccccccbbbbKK",
    "KKbnnddddddddddddddccccccddddddcccbbbbbbbbbccccccccbbbbbKK",
    "KKbnndddddddddddddccccccddddddcccbbbbbbbbbccccccccbbbbbbKK",
    "KKbnndddddddddddddcccccddddddcccbbbbbbbbbccccccccbbbbbbbKK",
    "KKbnnddddddddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbKK",
    "KKbnndddddddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbbKK",
    "KKbcdddddddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbabKK",
    "KKbcddddddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbaabKK",
    "KKbcdddddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbaaabKK",
    "KKbcddddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbaaaabKK",
    "KKbcdddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbaaaaabKK",
    "KKbcddddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbaaaaaabKK",
    "KKbcdddddcccccddddddcccbbbbbbbbbcccccccccbbbbbbbaaaaaaabKK",
    "KKbcddddcccccddddddccccbbbbbbbbcccccccccbbbbbbbaaaaaaaabKK",
    "KKbcdddcccccddddddccccbbbbbbbbcccccccccbbbbbbbaaaaaaaaabKK",
    "KKbcddcccccddddddccccbbbbbbbbccccccccccbbbbbbaaaaaaaaaabKK",
    "KKbcdcccccddddddccccbbbbbbbbccccccccccbbbbbbaaaaaaaaaaabKK",
    "KKbccccccddddddccccbbbbbbbbccccccccccbbbbbbaaaaaaaaaaaabKK",
    "KKabdcccddddddccccbbbbbbbbccccccccccbbbbbbaaaaaaaaaaaabaKK",
    "KKaabccddddddccccbbbbbbbbccccccccccbbbbbbaaaaaaaaaaaabaaKK",
    "KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK",
    ".KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const chip = { x: 6, y: 11, rows: [
    "...KKKKKKKKKKKKK...",
    "..KGGGJGGGGGJGGGK..",
    ".KGYFFJFFYYYJYYYGK.",
    "KOGYFFJFFYYYJYYYGOK",
    "KOGYYYJJJJJJJYYYGOK",
    "KJJJJJJYYYYYJJJJJJK",
    "KOGYYJGYYYYYGJYYGOK",
    "KOGGGJGYYYYYGJGGGOK",
    "KOGGGJGGGGGGGJGGGOK",
    "KJJJJJGGGGGGGJJJJJK",
    "KOGGGGJGGGGGJGGGGOK",
    "KOGGGGJJJJJJJGGGGOK",
    "KHOGGGJGGGGGJGGGOHK",
    ".KHOOOJOOOOOJOOOHK.",
    "..KHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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
    const t = frame % 60;
    paint(card);
    if (t >= 16 && t < 54) {
      const line = (t - 16) * 2;
      card.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = card.x + i, y = card.y + j;
          const d = x + Math.round(y * .7) - line;
          if (!"bcdn".includes(row[i]) || d < 0 || d > 6) continue;
          dot(x, y, d === 2 || d === 3 ? "C" : "d");
        }
      });
    }
    paint(chip);
    const flash = pulse(t, 4, 9, 10, 16);
    if (flash) shine(11, 15, Math.round(4 * flash));
    return canvas;
  };
})();
return creditcard_16bit;
},
function(){
const lightbulb_16bit = (() => {
  // 電球　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", O: "#ca7026",
    T: "#ff9d16", G: "#ffbf19", Y: "#ffdf35", F: "#fff38b"
  };

  const lamp = { x: -2, y: -2, rows: [
    "................KKKKKKKKKKKKK..............",
    "..............KKKKKKKKKKKKKKKKK............",
    "............KKKKKSSSSSSSSSSSKKKKK..........",
    "..........KKKKKSSSAACCCCCSSSSSKKKKK........",
    ".........KKKKSAACCCCCCCCCCCCCCSSKKKK.......",
    "........KKKSSCCCCCWWWCCCCCCCCCCASSKKK......",
    ".......KKKSACCCCWWWWWWWWWWWCCCCCASSKKK.....",
    "......KKKSACCCCWWWWWWWWWWWWWWWWCCCSSKK.....",
    ".....KKKSCCCCWWWWWWWWWWWWWWWWWWWCCCAKKK....",
    "....KKKACCCWWWWWWWWWWWWWWWWWWWWWWCCCAKKK...",
    "...KKKACCCWWWWWWWWWWWWWWWWWWWWWWWCCCASKKK..",
    "..KKKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCASKK..",
    "..KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCASKKK.",
    ".KKKSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKK.",
    ".KKSSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKK.",
    ".KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASKK.",
    ".KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAKKK",
    "KKKAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKK",
    "KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKK",
    "KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKK",
    "KKSSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKK",
    "KKKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSKK",
    ".KKSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASKKK",
    ".KKSAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCASKK.",
    ".KKSSACCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCAASKK.",
    ".KKKSAACCCCWWWWWWWWWWWWWWWWWWWWWWCCCAASKKK.",
    "..KKSSAACCCCWWWWWWWWWWWWWWWWWWWWWCCAASSKK..",
    "..KKKSSAACCCCWWWWWWWWWWWWWWWWWWWCCAAASKKK..",
    "...KKKSSAACCCWWWWWWWWWWWWWWWWWWCCCAASKKK...",
    "....KKKSSACCCCWWWWWWWWWWWWWWWWCCCAASKKK....",
    ".....KKKSAACCCCWWWWWWWWWWWWWWCCCAASSKK.....",
    "......KKSSAACCCWWWWWWWWWWWWWCCCAASSKKK.....",
    "......KKKSSAACCCWWWWWWCCCCCCCCAAASKKK......",
    ".......KKKSSACCCCCCCCCCCCCCCCCAASKKK.......",
    "........KKKSAACCCCCCCCCCCCCCCAASKKK........",
    ".........KKSSACCCCCCCCCCCCCCCAASKK.........",
    ".........KKKSAACCCCCCCCCCCCCAASKKK.........",
    "..........KKSSACCCCCCCCCCCCCAASKK..........",
    "..........KKBSAAAAAAAAAAAAAAASBKK..........",
    "..........KKBSSSSSSSSSSSSSSSSSBKK..........",
    "..........KKBBBBBBBBBCCCCCCCCCBKK..........",
    "..........KKBCCCWWWWWCCCCCCCCCBKK..........",
    "..........KKBCCCWWWWWCBBBBBBBBBKK..........",
    "..........KKKBBBBBBBBBBBBBBBBBBKK..........",
    "..........KKKBBBBBBBBCCCCCCCCCKKK..........",
    "..........KKBCCCWWWWWCCCCCCCCCBKK..........",
    "..........KKBCCCWWWWWCBBBBBBBBBKK..........",
    "..........KKKBBBBBBBBBBBBBBBBBKKK..........",
    "...........KKBBBBBBBBCCCCCCCCBKK...........",
    "...........KKBCCWWWWWCCCCCCCCBKK...........",
    "...........KKBCCWWWWWCBBBBBBBBKK...........",
    "...........KKKBBBBBBBBBBBBBBBKKK...........",
    "............KKKBDDBBBBBBBDDBKKK............",
    ".............KKKBDDBBBBBDDBKKK.............",
    "..............KKKBDDDDDDDBKKK..............",
    "...............KKKKDDDDDKKKK...............",
    "................KKKKKKKKKKK................",
    "..................KKKKKKK.................."
  ] };

  const glow = { x: 2, y: 2, rows: [
    "..............TYYYYY...............",
    "...........YYYYYYYYYYYYYTT.........",
    ".........YYYYYYYYYYYYYYYYYT........",
    "........YYYYYYFFFFFYYYYYYYYT.......",
    ".......YYYYFFFFFFFFFFFYYYYYYG......",
    ".....GYYYFFFFFFFFFFFFFFFYYYYYG.....",
    "....GYYYFFFFFFFFFFFFFFFFFYYYYYG....",
    "...TYYYFFFFFFFFFFFFFFFFFFFYYYYYT...",
    "...GYYFFFFFFFFFFFFFFFFFFFFFYYYYGT..",
    "..TYYYFFFFFFFFFFFFFFFFFFFFFYYYYYT..",
    "..TYYFFFFFFFFFFFFFFFFFFFFFFFYYYYGT.",
    ".TGYYFFFFFFFFFFFFFFFFFFFFFFFYYYYGT.",
    ".TYYFFFFFFFFFFFFYYYYYFFFFFFFFYYYYG.",
    "TGYYFFFFFFFFFYYYYYYYYYYYFFFFFYYYYGT",
    "TGYYFFFFFFFYYYYYYYYYYYYYYYFFFYYYYGT",
    "TTYYFFFFFFYYYYYYYYYYYYYYYYYFFYYYYGT",
    ".TYYFFFFFFYYYYYYYYYYYYYYYYYFFYYYYT.",
    ".TTYYFFFFYYYYYYYYYYYYYYYYYYYYYYYGT.",
    ".TTYYFFFFYYYYYYYYYYYYYYYYYYYYYYYGT.",
    ".TTYYYFFFYYYYYYYYYYYYYYYYYYYYYYYGT.",
    "..TTYYFFFFYYYYYYYYYYYYYYYYYYYYYGT..",
    "..TTYYYFFFYYYYYYYYYYYYYYYYYYYYYGT..",
    "...TTYYYFFFYYYYYYYYYYYYYYYYYYYGT...",
    "....TTYYYFFFFYYYYYYYYYYYYYYYYGT....",
    ".....TTYYYYFFFFFYYYYYFYYYYYYGT.....",
    "......TTYYYYYYFFFFFYYYYYYYYGT......",
    ".......TTYYYYYYYYYYYYYYYYYTT.......",
    "........TTTYYYYYYYYYYYYYGTT........",
    ".........TTGGGGYYYYYGGGGTT.........",
    ".........TTGGGGGGGGGGGGGT..........",
    "..........TTGGGGGGGGGGGGT..........",
    "..........TTGGGGGGGGGGGTT..........",
    "...........TGGGGGGGGGGGT...........",
    "...........TTTTTTTTTTTTT..........."
  ] };

  const wire = { x: 11, y: 17, rows: [
    "DD......OO.....DD",
    "DOO....OOOO....OO",
    "DOOO...OOOOO..OOO",
    ".DOOOOOOO.OOOOOO.",
    ".DDOOOOO..OOOOOD.",
    ".DDD.OO....OODDD.",
    "..DD.........DD..",
    "..DD.........DD..",
    "..DDD.......DDD..",
    "...DD.......DD...",
    "...DD.......DD...",
    "...DDDAAAAADDD...",
    "....DDAAAAADD....",
    "....DDAAAAADD....",
    "....DDDAAADDD....",
    "....SDDAAADDS....",
    "....SDDAAADDSS...",
    "...SSSAAAAASSS...",
    "...SSSAAAAASSSS..",
    "BBBBBBBBBBBBBBBBB",
    "BBBBBBBBBBBBBBBBB"
  ] };

  const gloss = { x: 5, y: 4, rows: [
    ".........WW..................",
    ".......WWWWWWW...............",
    "......WWWWWWW................",
    ".....WWWWWW..................",
    "...WWWWWWW...................",
    "..WWWWWW.....................",
    "..WWWWW......................",
    ".WWWWWW......................",
    ".WWWWW.......................",
    "WWWWWW.......................",
    "WWWWW........................",
    ".............................",
    "WWW..........................",
    "WWW..........................",
    "WWW..........................",
    "WWW..........................",
    ".............................",
    "...........................WW",
    "..........................WWW",
    ".........................WWW.",
    ".........................WW..",
    "........................WWW..",
    ".......................WWW...",
    ".......................WW...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 10, 1, 1);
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
    const t = frame % 60;
    const on = pulse(t, 4, 14, 36, 52);
    paint(lamp);
    if (on > .15) {
      glow.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = glow.x + i, y = glow.y + j;
          if (Math.hypot(x - 19, y - 20) < 21 * on) dot(x, y, row[i]);
        }
      });
    }
    paint(wire);
    if (on > .2) {
      const filament = on > .78 ? "W" : "G";
      for (const [x, y, u, v] of [[13, 19, 17, 22], [17, 22, 20, 18], [20, 18, 23, 22], [23, 22, 27, 19]]) {
        stroke(x, y, u, v, 2, filament);
      }
    }
    paint(gloss);
    return canvas;
  };
})();
return lightbulb_16bit;
},
function(){
const skull_16bit = (() => {
  // ドクロ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#22182a", D: "#403040", B: "#7a6270", S: "#a7908b",
    A: "#c7b29f", C: "#eedbb6", W: "#fff8df"
  };

  const mouth = { x: 9, y: 28, rows: [
    "......DDDDDDDDDDDDDDDD......",
    ".....DDDDDDDDDDDDDDDDDD.....",
    "....DDDDDDDDDDDDDDDDDDDD...B",
    "BB.DDDDDDDDDDDDDDDDDDDDDD.BB",
    "BBBBDDDDDDDDDDDDDDDDDDDDDBBB",
    "BBKKKKKKKKKKKKKKKKKKKKKKKKBB",
    "BBKKKKKKKKKKKKKKKKKKKKKKKKBB",
    "BBBKKKKKKKKKKKKKKKKKKKKKKBBB",
    "BBBKKKKKKKKKKKKKKKKKKKKKKBB.",
    ".BBKKKKKKKKKKKKKKKKKKKKKKBB.",
    ".BBKKKKKKKKKKKKKKKKKKKKKKBB.",
    ".BBBKKKKKKKKKKKKKKKKKKKKBBB.",
    ".BBBKKKKKKKKKKKKKKKKKKKKBBB.",
    ".BBBKKKKKKKKKKKKKKKKKKKKBBB.",
    ".BBBKKKKKKKKKKKKKKKKKKKKBB..",
    ".BBBBKKKKKKKKKKKKKKKKKKBBB..",
    "..BBBKKKKKKKKKKKKKKKKKKBB...",
    "...BBBBBBBBBBBBBBBBBBBBB....",
    "....BBBBBBBBBBBBBBBBBBBB....",
    ".....BBBBBBBBBBBBBBBBBB....."
  ] };

  const jaw = { x: 8, y: 33, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KBSSKKKKKKKKKKKKKKKKKKKASSBK.",
    "KBSSAKCWCKKKCCKKKCCKKKCCAASSBK",
    "KBSAACWWWCWCWWCWCWWCWCWWCAASBK",
    "KBSAACCWCCWCCCCWCCCCWCCCCAASBK",
    "KBSAACCCCWWWCCWWWCCWWWCCCAASBK",
    "KBSSAACCCWWWWWWWWWWWWCCCAASSBK",
    "KBBSSAACCCCCCWWWWWWCCCCAASSBBK",
    ".KBBSSAACCCCCCCCCCCCCCAASSBBK.",
    "..KBBSSAAAAAAAAAAAAAAAASSBBK..",
    "...KBBSSSSSSSSSSSSSSSSSSBBK...",
    "....KBBBBBBBBBBBBBBBBBBBBK....",
    ".....KKKKKKKKKKKKKKKKKKKK....."
  ] };

  const skull = { x: -2, y: -2, rows: [
    "..................KKKKKKKKKKKKKKK..................",
    "................KKKKKKKKKKKKKKKKKKKK...............",
    ".............KKKKKKBBBBBBBBBBBBBKKKKKKK............",
    "...........KKKKKKBBBBSSWWWCCCCCCSBBKKKKKK..........",
    "..........KKKKBBBCCCWWWWWWWWWWCCCCSBBBKKKK.........",
    ".........KKKBBSCWWWWWWWWWWWWWWWWWWCCSBBBKKK........",
    ".......KKKKBSCWWWWWWWWWWWWWWWCCWWWWWWSSBBKKK.......",
    "......KKKKBCWWWWWWWWWWWWWWWWWCCCCCWWWWCSSBKKK......",
    ".....KKKBBCWWWWWWWWWWWWWWWWWWCCCCWWWWWWCCSBKK......",
    "....KKKBSCWWWWWWWWWWWWWWWWWWWCCCCWWWWWWWCCSKKK.....",
    "...KKKBSWWWWWWWWWWWWWWWWWWWWWCCCWWWWWWWWCCSBKKK....",
    "...KKBSWWWWWWWWWWWWWWWWWWWWWWCCCCWWWWWWWWCCSBKKK...",
    "..KKKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCWWWWWWWCSSBKK...",
    "..KKBSWWWWWWWWWWWWWWWWWWWWWWCCWWWCCCWWWWWWCCSSKKK..",
    "..KKBCWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWCCSSBKK..",
    ".KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSSKKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSBKK.",
    "KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK.",
    "KKBCWWWWWWWWWDDDDDWWWWWWWWWWWWWWWDDDDDWWWWWCCCSBKKK",
    "KKBCWWWWWWWDDDDDDDDDWWWWWWWWWWWDDDDDDDDDWWWCCCSSBKK",
    "KKBCCWWWWADDDDKKKDDDDAWWWWWWWADDDDKKKDDDDAWCCCSSBKK",
    "KKBSCWWWADDKKKKKKKKKDDAWWWWWADDKKKKKKKKKDDACCCSSBKK",
    "KKBBCCWADDKKKKKKKKKKKDDAWWWADDKKKKKKKKKKKDDACCSSBKK",
    "KKBBCCWADKKKKKKKKKKKKKDAWWWADKKKKKKKKKKKKKDACCSSBKK",
    "KKKBCCCDDKKKKKKKKKKKKKDDWCCDDKKKKKKKKKKKKKDDCCSSBKK",
    ".KKBSCADKKKKKKKKKKKKKKKDACADKKKKKKKKKKKKKKKDACSBKKK",
    ".KKBSCADKKKKKKKKKKKKKKKDACADKKKKKKKKKKKKKKKDASSBKK.",
    ".KKBSCAAKKKKKKDDDDDKKKKAACAAKKKKDDDDDKKKKKKAASBBKK.",
    ".KKBBSCADKKKDDDDDDDDDKDAWWCADKDDDDDDDDDKKKDASSBBKK.",
    ".KKKBBSAAKKDDDDDDDDDDDAAWWWAADDDDDDDDDDDKKAASBBKKK.",
    "..KKKBBAAAKKDDDDDDDDDAAAKKKAAADDDDDDDDDKKAAABBKKK..",
    "...KKKBBAAAKKKDDDDDKAAAWKKKWAAAKDDDDDKKKAAABKKKK...",
    "....KKKBBAAAADKKKDAAAAWKKKKKWAAAADKKKDAAAABKKKK....",
    ".....KKKBWWAAAAAAAAAWWWKKKKKWWWAAAAAAAAACBBKK......",
    "......KKBSWWWAAAAAWWWWKKKKKKKWWWWAAAAAWWCSBKK......",
    "......KKBCCWWWCCCWWWWWKKKWKKKWWCCCCCCCCCCSBKK......",
    "......KKBCCCCSSSWWCSSSSSSSSSSSSSWCSSSSSSSSBKK......",
    "......KKBSSSSSSWWWWCSSWCSSSWCSSWWWCSSSSSSBBKK......",
    "......KKBBBBBBSWWWWCSWWWCSWWWCSWWWCSSSSBBBKKK......",
    "......KKKBBBBBSWWWWCDWWWCDWWWCDWWWCSBBBBKKKK.......",
    ".......KKKKBBBSCWWCCDWWWCDWWWCDCWCCSBBKKKKK........",
    "........KKKKKKKCCCCCDCWCCDCWCCDCCCCKKKKKK..........",
    "..........KKKKKKCCCSDSCCSDSCCSDSCCKKKKK............",
    "..............KKKKKKKKKKKKKKKKKKKKKK...............",
    "...............KKKKKKKKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const t = frame % 48;
    const clack = pulse(t, 5, 10, 11, 14) + pulse(t, 14, 18, 20, 23);
    paint(mouth);
    paint(jaw, 0, Math.round(5 * clack));
    paint(skull);
    return canvas;
  };
})();
return skull_16bit;
},
function(){
const puzzlepiece_16bit = (() => {
  // パズルピース　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", W: "#fffef9", b: "#164aaa", c: "#177ae4",
    d: "#23b7fe", n: "#8decff"
  };

  const piece = { x: -2, y: -2, rows: [
    "..................KKKKKKK...............................",
    "...............KKKKKKKKKKKK.............................",
    "..............KKKKKdddccKKKK............................",
    ".............KKKddddnddddcKKK...........................",
    "............KKKdddnWWnndddcKKK..........................",
    "............KKddnnWWWnnnnddcKKK.........................",
    "...........KKKddnWWWnnnndddccKK.........................",
    "...........KKdddWWWnnnddddddcKKK........................",
    "...........KKddnWWnnddddddddccKK........................",
    "...........KKddnnnndddddddddccKK........................",
    "...........KKcdnnddddddddddcccKK........................",
    "...........KKKdddddddddddddccKKK........................",
    "....KKKKKKKKKKcdddddddddddcccKKKKKKKKKK.................",
    "...KKKKKKKKKKKKcdddddddddcccKKKKKKKKKKKK................",
    "..KKKbcccccccccccdddddddcccccccccccccbKKK...............",
    ".KKKbcdnnnnnnnnnnnnddddddnnnnnnnnnnnccbKKK..............",
    "KKKbcdWWWWWWWnnnnnnndddddnnnnnnnnnnnnccbKKK.............",
    "KKbcddWWWWWWWnnnnnnnnndddnnnnnnnnnnnndccbKK.............",
    "KKbcdnnnnnnnnnnnnnnnnnnddnnnnnnnnnnnnnccbKK.............",
    "KKbcnnnnnnnnnnnnnnnnddddddccccddddddccccbKK.............",
    "KKbcdnnnnndddddddddddddddccccddddddcccccbKK.............",
    "KKbcdnnnndddddddddddddddccccddddddccccccbKK.............",
    "KKbcddnndddddddddddddddccccddddddcccccccbKK.............",
    "KKbcddnbbbbbddddddddddccccddddddccccccccbKKKKKKKKK......",
    "KKbcdbbbbbbbbbdddddddccccddddddcccccccccbKKKKKKKKKKK....",
    "KKbbbbbbKKKbbbbbddddccccdddddddcccccccccbKKKddnnnKKKK...",
    "KKbbbKKKKKKKKKbbbddccccdddddddccccccccccbKdnnWWnnncKKK..",
    "KKKKKKKK...KKKKbbdccccdddddddcccccccdcccbddnWWWnnnccKKK.",
    ".KKKKK.......KKKbbcccdddddddcccccccddcccdddWWWnnnnnccKK.",
    "..............KKbbccdddddddcccccccddddddddnWWndddddccKK.",
    "..............KKbbbdddddddcccccccdddddddddnnndddddddcKKK",
    "...............KKbbddddddcccccccddddddddddndddddddddccKK",
    "...............KKbbdddddcccccccdddddddddddddddddddddccKK",
    "...............KKbbddddcccccccdddddddddddddddddddddcccKK",
    "..............KKbbbdddcccccccddddddddddddddddddddddccbKK",
    "..............KKbbdbbbbbccccddddddddddddddddddddddcccbKK",
    ".KKKKK.......KKKbbbbbbbbbbcddddddddddcccccdddddddccccKKK",
    "KKKKKKKK...KKKKbbbbnnnnnbbbbdddddddddcccbcccdddcccccbKK.",
    "KKbbbKKKKKKKKKbbbnnnnnnnnnbbbddddddddcccbbcccccccccbKKK.",
    "KKbbbbbbKKKbbbbnnnnnKKKnnnnnbddddddddcccbKbbbcccbbbKKK..",
    "KKbccbbbbbbbbbnnnKKKKKKKKKnnnbdddddddcccbKKbbbbbbbKKK...",
    "KKbccccbbbbbdbnnKKKK...KKKKnnbdddddddcccbKKKKbbbKKKK....",
    "KKbccccdddddbnnKKK.......KKKnnbddddddcccbKKKKKKKKKK.....",
    "KKbcccddddddbnnKK.........KKnnbddddddcccbKK.KKKKK.......",
    "KKbcdccdddddnnnKK.........KKnnnddddddcccbKK.............",
    "KKbcdcccddddnnKK...........KKnnddddddcccbKK.............",
    "KKbcccccccdcnnKK...........KKnndddddccccbKK.............",
    "KKbbccccccccnnKK...........KKnnddddccccbbKK.............",
    "KKbbbcccccccnnnKK.........KKnnncccccccbbbKK.............",
    "KKbbbbcccccccnnKK.........KKnncccccccbbbbKK.............",
    "KKKbbbbbbbbbbnnKKK.......KKKnnbbbbbbbbbbKKK.............",
    ".KKKbbbbbbbbbbnnKK.......KKnnbbbbbbbbbbKKK..............",
    "..KKKbbbbbbbbbnnKK.......KKnnbbbbbbbbbKKK...............",
    "...KKKKKKKKKKKKnKK.......KKnKKKKKKKKKKKK................",
    "....KKKKKKKKKKKKKK.......KKKKKKKKKKKKKK.................",
    "..............KKK.........KKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const lift = Math.max(0, 1 - ((t - 16) / 13) ** 2);
    const twist = Math.sin((t - 4) * Math.PI / 14) * lift;
    const y = -Math.round(lift * 4);
    const angle = twist * .15;
    tilt(piece, 24, 25, angle, 0, y);
    return canvas;
  };
})();
return puzzlepiece_16bit;
},
function(){
const foldedmap_16bit = (() => {
  // 地図　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", W: "#fffef9", H: "#633727", O: "#aa683e",
    T: "#eea85d", I: "#ffda86", F: "#fff2ba", N: "#218457",
    U: "#45bc61", L: "#9fe677", b: "#1957b7", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };

  const middle = { x: 16, y: -1, rows: [
    ".KK...................",
    "KHHKK.................",
    "KOOHHKKK..............",
    "KTTOOHHHKK............",
    "KTTTTOOOHHKKK.........",
    "KNNTTTTTOOHHHKKK......",
    "KNUUNTTTTTOOOHHHKK....",
    "KNLLUUNNTTTTTOOOHHKK..",
    "KNLLLLUUUNTTTTTTOOHHK.",
    "KNLLLLLLUUUUNTTTTTOOK.",
    "KNLLLLLLLLUUUUNNTTTTK.",
    "KNLLLLLLLLUUUUUUUNTTK.",
    "KNLLLLLLLLLUUUUUUUUNK.",
    "KNLLLLLLLLLUUUUUUUUNK.",
    "KbLLLLLLLLLUUUUUUUUNK.",
    "KdcbLLLLLLLUUUUUUUUNK.",
    "KdddccLLLLLLUUUUUUUNK.",
    "KdddddccbLLLUUUUUUUNK.",
    "KccddddddccbbUUUUUFFIK",
    "KccccdddddddcbbUUFFFIK",
    "KcccccccdddddcbbUFFIIK",
    "KbbcccccccddddcbFFFIK.",
    "KNbbbbccccccdddFFFIIK.",
    "KNUUbbbbbbcccddFFIINK.",
    "KNUUUUUUbbbbccFFFIbNK.",
    "KNUUUUUUUUUUbFFFIIbNK.",
    "KNUUUUUUUUUUUFFIIdcbK.",
    "KNUUUUUUUUUUFFFIdddcK.",
    "KNUUUUUUUULFFFIIcdddK.",
    "KNUUUUUUUULFFIIbccddK.",
    "KNUUUUFFFFFFFILLbccdK.",
    "KFFFFFFFFFFFIILLLbccK.",
    "KFFFFFFIIIIIILLLLLbcK.",
    "KIIIIIIIUUULLLLLLLLbK.",
    "KNUUUUUUUUULLLLLLLLNK.",
    "KNUUUUUUUUULLLLLLLLNK.",
    "KNUUUUUUUUULLLLLLLLNK.",
    "KNUUUUUUUUUULLLLLLLNK.",
    "KNNNUUUUUUUULLLLLLLNK.",
    "KTTNNNUUUUUULLLLLLLNK.",
    "KTTTTTNNNUUUUULLLLLNK.",
    "KOOTTTTTTNNNUUUUULLNK.",
    "KHHOOOTTTTTTNNUUUUUNK.",
    ".KKHHOOOOTTTTTTNNUUNK.",
    "...KKHHHOOOOTTTTTTNNK.",
    ".....KKKHHOOOOOTTTTTK.",
    "........KKHHHOOOOOTTK.",
    "..........KKKHHHOOOOK.",
    ".............KKKHHOOK.",
    "................KKHHK.",
    "..................KK.."
  ] };

  const left = { x: -1, y: -1, rows: [
    ".................KK..",
    "...............KKHHK.",
    "............KKKHHFFK.",
    "..........KKHHFFFFFK.",
    "........KKHFFFFFFFFK.",
    ".....KKKHFFFFFFFLNFK.",
    "...KKHFFFFFFFFLLLNFK.",
    ".KKFFFFFFFFFLLLLLNFK.",
    "KFFFFFFFFFLLLLLLLNFK.",
    "KFFFFFFFLLLLLLLLLNFK.",
    "KFFFFFLLLLLLLLLLLNFK.",
    "KFFFLLLLLLLLLLLLLNFK.",
    "KFFLLLLLLLLLLLLLLNFK.",
    "KFFLLLLLLLLLLLLLLNFK.",
    "KFFWWWWWWLLLLLLLccFK.",
    "KFFWWWWWWWWWWLcccdFK.",
    "KFFWWWWWWWWWWccdddFK.",
    "KFFLLLLWWWWWWddnndFK.",
    "KFFLLLLUUUWWWdnnndFK.",
    "KFFUUUUUUUWWWnnnddFK.",
    "KFFUUUUUUUWWWnndddFK.",
    "KFFUUUUUUcWWWWnddcFK.",
    "KFFUUUUUUcWWWWdccNFK.",
    "KFFUUUUUcdnWWWcLLNFK.",
    "KFFUUUUcdnnWWWLLLNFK.",
    "KFFUUUcdnnnWWWLLLNFK.",
    "KFFUUcdnnndWWWLLLNFK.",
    "KFFUcdnnnddWWWLLLNFK.",
    "KFFcdnnndddWWWWWLNFK.",
    "KFFdnnndddWWWWWWWNFK.",
    "KFFnnndddcWWWWWWWWWK.",
    "KFFnndddcUWWUUWWWWWWK",
    "KFFddddcUWWWUUUWWWWWK",
    "KFFddcUUUWWUUUULLWWWK",
    "KFFdcUUUUWWUUULLLNFK.",
    "KFFcUUUUWWWUULLLLNFK.",
    "KFFLUUUUWWUUULLLLNFK.",
    "KFFLUUUUWWUULLLLLNFK.",
    "KFFLUUUWWWULLLLLLNFK.",
    "KFFLUUUWWUULLLLNNNFK.",
    "KFFLUUUWWULLLNNNFFFK.",
    "KFFLUUWWWLLNNNFFFFFK.",
    "KFFLUUWWLNNNFFFFFHHK.",
    "KFFLULWWNFFFFFFHHKK..",
    "KFFLLNNFFFFFHHHKK....",
    "KFFNNFFFFFHHKKK......",
    "KFFFFFFFHHKK.........",
    "KFFFFHHHKK...........",
    "KFFHHKKK.............",
    "KHHKK................",
    ".KK.................."
  ] };

  const right = { x: 34, y: -1, rows: [
    ".................KK.",
    "...............KKHHK",
    "............KKKHHFFK",
    "..........KKHHHFFFFK",
    "........KKHHFFFFFFFK",
    ".....KKKHHFFFFFFFFFK",
    "...KKHHHFFFFFFLLNFFK",
    ".KKHHFFFFFFFLLLLNFFK",
    "KHHFFFFFFFLLLLLLNFFK",
    "KFFFFFFFLLLLLLLLNFFK",
    "KFFFFFLWWWLLLLLLNFFK",
    "KFFFLLWWWWLLLLLLNFFK",
    "KFLLLLWWWWLLLLLLNFFK",
    "KFLLLWWWWWUULLLLNFFK",
    "KFLLLWWWWWUUUUUUNFFK",
    "KFLLWWWWWWUUUUUUNFFK",
    "KFLWWWWWWWWUUUUUNFFK",
    "KFUWWWWWWWWUUUUUNFFK",
    "KFWWWWUUWWWUUUUUNFFK",
    "KFWWWWUUWWWUUUUUNFFK",
    "KFWWWUUUWWWUUUUUNFFK",
    "KFLUUUUUWWWUUUULNFFK",
    "KFLLUUUUWWWUUULcNFFK",
    "KFLLUUUUWWWULccdNFFK",
    "KFLLLLLLWWWccdddNFFK",
    "KFLLLLLLWWWdnnndNFFK",
    "KFccccccWWWnnnndNFFK",
    "KFdddnnnWWWnndddNFFK",
    "KFdnnnnnWWWWddddNFFK",
    "KFdnnnddWWWWddccNFFK",
    "KFdddddddWWWccLLNFFK",
    "KFdddddccWWWLLLWWWFK",
    "KFddccccLWWWLWWWWWFK",
    "KFccLLLLLWWWWWWWWWFK",
    "KFLLLLLLLWWWWWWWWFFK",
    "KFLLLLLLLWWWWWWUNFFK",
    "KFLLLLLUUWWWWUUUNFFK",
    "KFLLLLUUUUUUUUUUNFFK",
    "KFLLLLUUUUUUUUUUNFFK",
    "KFLLLUUUUUUUUUNNNFFK",
    "KFLLLUUUUUUUNNNFFFFK",
    "KFLLUUUUUUNNNFFFFFFK",
    "KFLLUUULNNNFFFFFFHHK",
    "KFLUULNNFFFFFFFHHKK.",
    "KFLLNNFFFFFFHHHKK...",
    "KFNNFFFFFFHHKKK.....",
    "KFFFFFFFHHKK........",
    "KFFFFHHHKK..........",
    "KFFHHKKK............",
    "KHHKK...............",
    ".KK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 56;
    const unfold = (1 - Math.cos(t * Math.PI / 28)) / 2;
    const scale = .95 + .13 * unfold;
    paint(middle);
    stretch(left, 17, 23, scale, 1);
    stretch(right, 35, 23, scale, 1);
    return canvas;
  };
})();
return foldedmap_16bit;
},
function(){
const flag_16bit = (() => {
  // 旗　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#810d34",
    E: "#c60e33", R: "#f6293e", P: "#ff4c51", p: "#ff8d77"
  };

  const staff = { x: -2, y: -2, rows: [
    ".....KKKKK.....",
    "..KKKKKKKKKK...",
    ".KKKKKBBBKKKK..",
    ".KKSSSSSSSBKKK.",
    "KKKSAWWWASBBKK.",
    "KKSSAWWWASSBKKK",
    "KKSSAWWWASSBDKK",
    "KKSSSSSSSSSBDKK",
    "KKDSSSSSSSBBDKK",
    "KKKSSSSSSSBDKKK",
    ".KKDDSSSSSDDKK.",
    ".KKKDSSSSSDKKK.",
    "..KKDDDDDDDKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBCCAASBKK..",
    "..KKBBBBBBBKK..",
    ".KKKAWWAAABKKK.",
    ".KKBAWWAAABBKK.",
    ".KKBAAAAAABBKK.",
    ".KKKBBBBBBBKKK.",
    "..KKKBBBBBKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK...."
  ] };

  const silk = { x: 6, y: 8, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    "KKMEEEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMKK",
    "KKMEEEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKK",
    "KKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKK",
    "KKMEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(staff);
    const phase = t * Math.PI / 18;
    silk.rows.forEach((row, j) => {
      const y = silk.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = silk.x + i;
        const u = Math.max(0, x - 8);
        const angle = u * .146 - phase;
        const dy = Math.round((1 - Math.exp(-u / 12)) * 3.4 * Math.sin(angle));
        const light = Math.cos(angle + y * .025);
        let color = row[i];
        if (color === "R") {
          if (light > .73) color = "P";
          if (light < -.52) color = "E";
        } else if (color === "P" && light > .6) color = "p";
        dot(x, y + dy, color);
      }
    });
    return canvas;
  };
})();
return flag_16bit;
},
function(){
const pawprint_16bit = (() => {
  // 肉球　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301429", W: "#fffefd", m: "#a3164d", r: "#de2768",
    p: "#ff6593", u: "#ffacc4"
  };

  const palm = { x: 4, y: 19, rows: [
    "...................KKKKKKKK...................",
    ".................KKKKKKKKKKKK.................",
    "...............KKKKKmmmmmmKKKK................",
    "..............KKKKmmmrrrmmmmKKKK..............",
    ".............KKKmmrrrpppprrmmKKKK.............",
    "............KKKmrrppppuuuppprmmKKK............",
    "............KKmrppuuuuuuuuupprmmKKK...........",
    "...........KKKmppuuuuuuuuuuuurmmmKK...........",
    "...........KKmrppuuWWuuuuuuppprmmKKK..........",
    "..........KKKmppuuWWWuuuppppppprmmKK..........",
    ".........KKKmppuuWWWuuppppppppprmmKKK.........",
    ".........KKmppuuWWWupppppppppppprmmKK.........",
    "........KKKmppuWWWuppppppppppppppmmKKK........",
    ".......KKKmppuuWWuppppppppppppppprmmKKK.......",
    ".....KKKKrppuuuuuupppppppppppppppprmmKKKK.....",
    "....KKKKrppuuuuuupppppppppppppppppprmmKKKK....",
    "...KKKmpppuuuuuupppppppppppppppppppprrmmKKK...",
    "..KKKrppuuuuuuuppppppppppppppppppppppprmmKKK..",
    ".KKKrppuuuuuuuppppppppppppppppppppppppprmmKK..",
    ".KKmppuuWWWWuppppppppppppppppppppppppppprmKKK.",
    "KKKmpppuWWWWpppppppppppppppppppppppppppprmmKK.",
    "KKmmpppuWWWWpppppppppppppppppppppppppppprrmKK.",
    "KKmpppppupppppppppppppppppppppppppppppppprmKKK",
    "KKmpppppppppppppppppppppppppppppppppppppprrmKK",
    "KKmrppppppppppppppppppppppppppppppppppppprrmKK",
    "KKmmrpppppppppppppppprrrpppppppppppppppprrmKKK",
    "KKmmmrpppppppppppprrrrrrrrrrppppppppppprrrmKK.",
    "KKKmmrrrrppppprrrrrrrrrrrrrrrrrrrppppprrrmKKK.",
    ".KKKmmrrrrrrrrrrrrrmmmmmmmrrrrrrrrrrrrrrmmKK..",
    "..KKKmmmrrrrrrrrrmmmKKKKmmmmmrrrrrrrrrmmmKKK..",
    "...KKKmmmmmrrrmmmKKKKKKKKKKKKmmmrrrmmmmKKKK...",
    "....KKKKKmmmmmKKKKKKK..KKKKKKKKKKmmmmKKKKK....",
    ".....KKKKKKKKKKKKK..........KKKKKKKKKKKK......",
    "........KKKKKKK.................KKKKKK........"
  ] };

  const outer = { x: -2, y: 12, rows: [
    "....KKKKKKK........",
    "...KKKKKKKKK.......",
    "..KKKmmmmmKKKK.....",
    ".KKKmrppppmKKKK....",
    "KKKmrpuuuppmmKKK...",
    "KKmrpuuuuuppmmKKK..",
    "KKrppWWWuupprmmKK..",
    "KKrpuWWWuuupprmKKK.",
    "KKrpuWWWuuupppmmKK.",
    "KKmruuuuuuuppprmKK.",
    "KKmrpuuuuupppprmKK.",
    "KKmrpuuuuupppppmKKK",
    "KKmrppuuupppppprmKK",
    "KKmmrpppppppppprmKK",
    "KKKmrrpppppppprrmKK",
    ".KKmrrrpppppprrmKKK",
    ".KKKmrrrpppprrrmKK.",
    "..KKmmmrrrrrrrmKKK.",
    "..KKKmmmmrrrmmmKK..",
    "...KKKKmmmmmmKKKK..",
    "....KKKKKmmKKKKK...",
    "......KKKKKKKK.....",
    "........KKKK......."
  ] };

  const second = { x: 10, y: -2, rows: [
    ".....KKKKKK......",
    "...KKKKKKKKKK....",
    "..KKKKppprKKKK...",
    ".KKKpuuuppprKKK..",
    ".KKpuuuuuppprKK..",
    "KKKuuuuuuupprKKK.",
    "KKpuuWWWuuppprKK.",
    "KKpuuWWWuuppprKKK",
    "KKpuuWWWuuppprmKK",
    "KKppuuuuupppprmKK",
    "KKpppuuuppppprmKK",
    "KKmppppppppprrmKK",
    "KKmppppppppprrmKK",
    "KKKmppppppprrmKKK",
    ".KKmrrppprrrrmKK.",
    ".KKKmrrrrrrrmKKK.",
    "..KKmmmrrrmmmKK..",
    "..KKKmmmmmmmKKK..",
    "...KKKKmmmKKKK...",
    "....KKKKKKKKK....",
    "......KKKKK......"
  ] };

  const third = { x: 27, y: -2, rows: [
    ".....KKKKKK......",
    "...KKKKKKKKKK....",
    "..KKKKppprKKKK...",
    ".KKKpuuuppprKKK..",
    ".KKpuuuuuppprKK..",
    "KKKuuuuuuupprKKK.",
    "KKpuuWWWuuppprKK.",
    "KKpuuWWWuuppprKKK",
    "KKpuuWWWuuppprmKK",
    "KKppuuuuupppprmKK",
    "KKpppuuuppppprmKK",
    "KKmppppppppprrmKK",
    "KKmppppppppprrmKK",
    "KKKmppppppprrmKKK",
    ".KKmrrppprrrrmKK.",
    ".KKKmrrrrrrrmKKK.",
    "..KKmmmrrrmmmKK..",
    "..KKKmmmmmmmKKK..",
    "...KKKKmmmKKKK...",
    "....KKKKKKKKK....",
    "......KKKKK......"
  ] };

  const fourth = { x: 37, y: 12, rows: [
    "........KKKKKKKK...",
    ".......KKKKKKKKKK..",
    ".....KKKKmrrmmmKKK.",
    "....KKKKmrpprrrmKK.",
    "...KKKmuuupppprmKKK",
    "..KKKmuuuuuppprrmKK",
    "..KKmpuWWWuppprrmKK",
    ".KKKmuuWWWuuppprmKK",
    ".KKmpuuWWWuuppprmKK",
    ".KKmpuuuuuuuppprmKK",
    "KKKpppuuuuupppprmKK",
    "KKmpppuuuuuppprmmKK",
    "KKmrpppuuupppprmmKK",
    "KKmmppppppppprrmKKK",
    "KKKmrppppppprrmmKK.",
    ".KKmmppppppprmmKKK.",
    ".KKmmrppppprrmmKK..",
    ".KKKmmrrrrrrmmKKK..",
    "..KKmmrrrrrmmKKK...",
    "..KKKKmmmmmmKKK....",
    "...KKKKKmmKKKK.....",
    ".....KKKKKKKK......",
    ".......KKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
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
    const press = pulse(t, 2, 9, 11, 18);
    stretch(palm, 26, 38, 1 - press * .14, 1 - press * .16);
    [outer, second, third, fourth].forEach((toe, i) => {
      const hop = pulse(t, 7 + i * 5, 11 + i * 5, 12 + i * 5, 18 + i * 5);
      paint(toe, i === 0 ? -2 : i === 3 ? 2 : 0, -Math.round(3.5 * hop));
    });
    return canvas;
  };
})();
return pawprint_16bit;
},
function(){
const wallclock_16bit = (() => {
  // 掛け時計　12fps・720コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    C: "#dbf1ff", W: "#fffef9", E: "#ee2034", R: "#f43c49",
    P: "#ff8980", a: "#18254c", b: "#1e3775", c: "#2659a0",
    d: "#6095d5"
  };

  const clock = { x: -2, y: -2, rows: [
    ".......................KKKKKKKKKK........................",
    "...................KKKKKKKKKKKKKKKKKKK...................",
    "................KKKKKKKKcccccccbKKKKKKKK.................",
    "..............KKKKKKcccddddddddddddbbKKKKK...............",
    "............KKKKKcccdddddddddddddddddcbKKKKK.............",
    "...........KKKKccddddddddddddddddddddddcbKKKK............",
    "..........KKKccddddddddddaaaaaaaddddccccccbKKKK..........",
    ".........KKKccdCWddddaaaaSSSSSSSaaaacccccccbKKKK.........",
    "........KKKccdCWCddaaSSSSSSSSSSSSSSSaaccccccbbKKK........",
    ".......KKKccdWWCdaaSSSSSSCCCCCCCSSSSSSaacccccbbKKK.......",
    "......KKKcdCWCCaaSSSSCCCCCCCCCCCCCCCSSSSaaccccbbKKK......",
    ".....KKKcdCCCCaaSSSCCCCCCCCCCCCCCCCCCCSSSaaccccbbKKK.....",
    "....KKKcdCCCdaaSSCCCCCCCWWWWWWWCCCCCCCCCSSaaccccbbKK.....",
    "....KKcddCCdaSSSCCCCWWWWWWWWWWWWWWWCCCCCCSSSaccccbKKK....",
    "...KKKcddddaaSCCCCWWWWWWWWWWWWWWWWWWWCCCCCCSaacccbbKKK...",
    "...KKcddddaaSCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCSaacccbbKK...",
    "..KKKcddddaSCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSacccbbKKK..",
    "..KKcddddaSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSacccbbKK..",
    ".KKKcddddaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSacccbbKK..",
    ".KKccdddaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSacccbKKK.",
    ".KKcddddaCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCacccbbKK.",
    ".KKcdddaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSaccbbKK.",
    "KKKddddaSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSaccbbKK.",
    "KKcddddaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCacccbKKK",
    "KKccdddaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCacccbbKK",
    "KKcccdaSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSaccbbKK",
    "KKccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCaacbbKK",
    "KKccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCaacbbKK",
    "KKccccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaabbKK",
    "KKccccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaabbKK",
    "KKbcccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaabbKK",
    "KKacccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaabaKK",
    "KKKccccWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaKKK",
    ".KKccccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaKK.",
    ".KKbcccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaKK.",
    ".KKacccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaKK.",
    ".KKKbcccWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaKKK.",
    "..KKbcccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaabKK..",
    "..KKabcccWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaKK..",
    "..KKKbcccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaabKKK..",
    "...KKabcccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaaKK...",
    "...KKKabccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaKKK...",
    "....KKabbccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaaKK....",
    "....KKKabbccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaaKKK....",
    ".....KKKabbccaCWWWWWWWWWWWWWWWWWWWWWWWWWCCCaaaaaaKKK.....",
    "......KKKabbccaaWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaaaKKK......",
    ".......KKaabbccaaCWWWWWWWWWWWWWWWWWWWCCCaaaaabaaKK.......",
    ".......KKKaaabbccaaCWWWWWWWWWWWWWWWCCCaaaaaaaaaKKK.......",
    "........KKKKaabbbccaaCCCWWWWWWWCCCCCaaaaaaaaaKKKK........",
    ".........KKKKaaabbbbcaaaaCCCCCCCaaaaaaaaaaaaKKKK.........",
    "...........KKKaaaabbbbbbcaaaaaaaaaaaaaaaaaaKKK...........",
    "............KKKKaaaabbbbbbbbaaaaaaaaaaaaaKKKK............",
    ".............KKKKKaaaaaaabbbbaaaaaaaaaaKKKKK.............",
    "...............KKKKKKaaaaaaaaaaaaaaaKKKKKK...............",
    ".................KKKKKKKKaaaaaaaKKKKKKKK.................",
    "....................KKKKKKKKKKKKKKKKK....................",
    "........................KKKKKKKKK........................"
  ] };

  const hours = { x: 7, y: 7, rows: [
    "..................DD..................",
    "..................DD..................",
    ".........BB.......DD.......BB.........",
    ".........BBB......DD.......BB.........",
    "..........BB......DD......BBB.........",
    "..........BB..............BB..........",
    "......................................",
    "......................................",
    "......................................",
    "..BB..............................BB..",
    "..BBBB..........................BBBB..",
    "...BBB..........................BBB...",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "DDDDD............................DDDDD",
    "DDDDD............................DDDDD",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "......................................",
    "....BB..........................BB....",
    "..BBBB..........................BBBB..",
    "..BBB............................BBB..",
    "......................................",
    "......................................",
    "......................................",
    "..........BB..............BB..........",
    "..........BB......DD......BBB.........",
    ".........BBB......DD.......BB.........",
    ".........BB.......DD.......BB.........",
    "..................DD..................",
    "..................DD.................."
  ] };

  const hands = { x: 16, y: 14, rows: [
    ".....................BKK",
    "....................BKKK",
    "...................BKKKK",
    "..................BKKKK.",
    ".................BKKKK..",
    "KKK.............BKKKK...",
    "KKKKK.........KBKKKK....",
    "KKKKKK.......KBKKKK.....",
    ".KKKKKKK....KBKKKK......",
    "...KKKKKK..KBKKK........",
    "....KKKKKKKBKKK.........",
    "......KKKKKKKK..........",
    ".......KKKKKK...........",
    ".........KKK............"
  ] };

  const pin = { x: 23, y: 23, rows: [
    "..EEE..",
    ".RPPEE.",
    "KRWWEEK",
    "KRWWEEK",
    "KKEEEKK",
    ".KKKKK.",
    "..KKK.."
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
    const t = frame % 720;
    paint(clock);
    paint(hours);
    paint(hands);
    const a = (Math.floor(t / 12) + 19) * Math.PI / 30;
    const x = Math.sin(a), y = -Math.cos(a);
    stroke(26 - Math.round(5 * x), 26 - Math.round(5 * y), 26 + Math.round(18 * x), 26 + Math.round(18 * y), 1, "E");
    paint(pin);
    return canvas;
  };
})();
return wallclock_16bit;
}
]);
