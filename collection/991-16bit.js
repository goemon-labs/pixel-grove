window.pixelBatch("991-16bit",[
function(){
const play_16bit = (() => {
  // 再生　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192e", W: "#fffefd", Y: "#beff8c", V: "#0d482e",
    N: "#0c753b", U: "#17a442", L: "#74e85b", X: "#39c94c"
  };

  const playMark = { x: -2, y: -2, rows: [
    "......KKKKK........................................",
    "...KKKKKKKKKKK.....................................",
    "..KKKKKVVVKKKKKK...................................",
    "..KKVVVUUUVVVKKKKK.................................",
    ".KKKVNUULLUUUVVKKKKK...............................",
    ".KKVNUULYYLLLUUVVKKKK..............................",
    "KKKVUUXYYYYYYLLUUVVKKKK............................",
    "KKVUUXYYYWWWWYYLLUNVKKKKK..........................",
    "KKVUULYYWWWWWWWYYLLUVVKKKKK........................",
    "KKVUULYWWWWWWWWWWYYLUUVVKKKK.......................",
    "KKVUULYWWWWWWWWWWWYYYLUNVVKKKK.....................",
    "KKVUULYWWWWWWWWWWWYYYYYLUNVKKKKK...................",
    "KKVUULYWWWWWWYYWWWYYYYYYYUUVVKKKK..................",
    "KKVUULYWWWWWLYYYYYYYYYYYYYLUNVVKKKK................",
    "KKVUULYWWWWWLLLLLYYYYYYYYLLLLUNVKKKKK..............",
    "KKVUULYWWWWLLLLLLLLLLYYLLLLLLLLUVVKKKKK............",
    "KKVUULYYYYLLLLLLLLLLLLLLLLLLLLYLUUVVKKKK...........",
    "KKVUULYYYLLLLLLLLLLLLLLLLLLLLLLYYLUNVVKKKK.........",
    "KKVUULYYWWLLLLLLLLLLLLLLLLLLLLLLLYLLUNVKKKKK.......",
    "KKVUULYWWWWLLLLLLLLLLLLLLLLLLLLLLLYYLLUVVKKKKK.....",
    "KKVUULYWWWWXXXXXXXXXXXXLLLLLLLLLLLLLYLLUNVVKKKK....",
    "KKVUULLYWWLXXXXXXXXXXXXXXXXLLLLLLLLLLLXXUUNVVKKK...",
    "KKVUULLYLLXXXXXXXXXXXXXXXXXXXXXLLLLLLLXXXXUUNVKKK..",
    "KKVUULLLLLXXXXXXXXXXXXXXXXXXXXXXXXXLLXXXXXXUUNVKKK.",
    "KKVUULLLLLXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXUUUNVKKK",
    "KKVUULLLLLXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXUUNVVKK",
    "KKVNULLLLLXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXUUXUUUNVKK",
    "KKVNULLLLLXXXXXXXXXXXXXXXXXXXXXXXXXXXXXUUUXUUUUNVKK",
    "KKVNULLLLXXXXXXXXXXXXXXXXXXXXXXXXXXXUUUUUXUUUUNNVKK",
    "KKVNULLLLXXXXXXXXXXXXXXXXXXXXXXXXXUUUUUUXUUUUNNNVKK",
    "KKVNULLLLXXXXXXXXXXXXXXXXXXXXXXXUUUUUUUXUUUNNNNVVKK",
    "KKVNULLLLXXXXXXXXXXXXXXXXXXXXXUUUUUUUUUUUNNNNNVVKKK",
    "KKVNULLLLXXXXXXXXXXXXXXXXXXXUUUUUUUUUUUUNNNNVVVKKK.",
    "KKVNULLLLXXXXXXXXXXXXXXXXXUUUUUUUUUUUUNNNNNVVVKKK..",
    "KKVNULLLXXXXXXXXXXXXXXXXUUUUUUUULLUUNNNNNVVVVKKK...",
    "KKVNULLLXXXXXXXXXXXXXXUUUUUUUULLLLNNNNNVVVVKKKK....",
    "KKVNUXLLXXXXXXXXXXXXUUUUUUUULLLLLNNNNNVVVKKKKK.....",
    "KKVNUXXXXXXXXXXXXXUUUUUUUULLLLLNNNNNVVVVKKKK.......",
    "KKVNUXXXXXXXXXXXUUUUUUUUULLLLNNNNNVVVVKKKK.........",
    "KKVNUXXXXXXXXXUUUUUUUUULLLLUNNNNNVVVKKKKK..........",
    "KKVNUXXXXXXXXUUUUUUUULLLLLNNNNNVVVKKKKK............",
    "KKVNUXXXXXXXUUUUUUULLLLLNNNNNVVVVKKKK..............",
    "KKVNUXXXXXXXUUUUUULLLLUNNNNNVVVKKKK................",
    "KKVNUUXXXXXUUUUUUULLUNNNNNVVVKKKKK.................",
    "KKVNUUUXXXXXXXUUUUUNNNNNVVVVKKKK...................",
    "KKVNUUUUXXXXUUUUUNNNNNVVVVKKKK.....................",
    "KKVNNUUUUUUUUUUUNNNNNVVVKKKKK......................",
    "KKVNNNUUUUUUUUNNNNNVVVVKKKK........................",
    "KKVVNNNUUUUUNNNNNVVVVKKKK..........................",
    "KKKVNNNNNNNNNNNNVVVKKKKK...........................",
    ".KKVVNNNNNNNNNVVVKKKKK.............................",
    ".KKKVVVNNNNNVVVVKKKK...............................",
    "..KKKVVVVVVVVVKKKK.................................",
    "...KKKKVVVVVKKKKK..................................",
    "....KKKKKKKKKKK....................................",
    "......KKKKKKK......................................"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const step = 3.5 * pulse(t, 3, 9, 11, 17) - 1.3 * pulse(t, 14, 18, 19, 25);
    paint(playMark, Math.round(step));
    return canvas;
  };
})();
return play_16bit;
},
function(){
const pause_16bit = (() => {
  // 一時停止　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const left = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKK....",
    "...KKKacccccccccaKKK...",
    "..KKKacnnnnnnnnncaKKK..",
    ".KKKacnnnnnnnnnnncaKKK.",
    "KKKacnnnnnnnnnnnnncaKKK",
    "KKacnnWWWWWWnnnnnnccaKK",
    "KKacnWWWWWWWWnnnnnccaKK",
    "KKacnWWWWWWWWnnnnnccaKK",
    "KKacnWWWWWWWWdddccccaKK",
    "KKacnWWWWWWWdddcccccaKK",
    "KKacnWWWWdddddccccccaKK",
    "KKacnWWWWddddcccccccaKK",
    "KKacnWWWWdddccccccccaKK",
    "KKacnWWWWddcccccccccaKK",
    "KKacnWWWWdccccccccccaKK",
    "KKacnnnndcccccccccccaKK",
    "KKacnnnnccccccccccccaKK",
    "KKacnnWnccccccccccccaKK",
    "KKacnWWWccccccccccccaKK",
    "KKacnnWnccccccccccccaKK",
    "KKacnnnnccccccccccccaKK",
    "KKacnnncccccccccccccaKK",
    "KKacnnncccccccccccccaKK",
    "KKacnnncccccccccccccaKK",
    "KKacnnncccccccccccccaKK",
    "KKacnndcccccccccccccaKK",
    "KKacnndcccccccccccccaKK",
    "KKacnddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKaccdccccccccccccccaKK",
    "KKacccccccccccccccccaKK",
    "KKabcccccccccccccccbaKK",
    "KKabbcddddddddddccbbaKK",
    "KKaabbcccccccccccbbaaKK",
    "KKaaabbcccccccccbbaaaKK",
    "KKKaaabbbbbbbbbbbaaaKKK",
    ".KKKaaabbbbbbbbbaaaKKK.",
    "..KKKaaaaaaaaaaaaaKKK..",
    "...KKKaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKK....."
  ] };

  const right = { x: 27, y: -2, rows: [
    ".....KKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKK....",
    "...KKKacccccccccaKKK...",
    "..KKKacnnnnnnnnncaKKK..",
    ".KKKacnnnnnnnnnnncaKKK.",
    "KKKacnnnnnnnnnnnnncaKKK",
    "KKacnnWWWWWnnnnnnnccaKK",
    "KKacnWWWWWWWnnnnnnccaKK",
    "KKacnWWWWWWWnnddddccaKK",
    "KKacnWWWWWWWddddddccaKK",
    "KKacnWWWWWWdddddddccaKK",
    "KKacnWWWWdddddddddccaKK",
    "KKacnWWWWddddddddcccaKK",
    "KKacnWWWWdddddddccccaKK",
    "KKacnWWWWddddddcccccaKK",
    "KKacnnnnndddddccccccaKK",
    "KKacnnnnnddddcccccccaKK",
    "KKacnnWndddcccccccccaKK",
    "KKacnWWWddccccccccccaKK",
    "KKacnnWndcccccccccccaKK",
    "KKacnnndccccccccccccaKK",
    "KKacnndcccccccccccccaKK",
    "KKacnddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacdddcccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKacddccccccccccccccaKK",
    "KKaccdccccccccccccccaKK",
    "KKacccccccccccccccccaKK",
    "KKabcccccccccccccccbaKK",
    "KKabbcddddddddddccbbaKK",
    "KKaabbcccccccccccbbaaKK",
    "KKaaabbcccccccccbbaaaKK",
    "KKKaaabbbbbbbbbbbaaaKKK",
    ".KKKaaabbbbbbbbbaaaKKK.",
    "..KKKaaaaaaaaaaaaaKKK..",
    "...KKKaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 40;
    const distance = Math.round(2 * pulse(t, 4, 10, 15, 23));
    paint(left, -distance);
    paint(right, distance);
    return canvas;
  };
})();
return pause_16bit;
},
function(){
const stop_16bit = (() => {
  // 停止　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", j: "#690f30", I: "#ffada0"
  };

  const back = { x: -2, y: 0, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.....",
    "....KKKjjMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMjjKKK....",
    "...KKKjjMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMjjKKK...",
    "..KKKjjMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMjjKKK..",
    ".KKKjjMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMjjKKK.",
    "KKKjjMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMjjKKK",
    "KKjjMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMjjKK",
    "KKjMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMjKK",
    "KKjMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMjKK",
    "KKjMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMjKK",
    "KKjjMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMjjKK",
    "KKKjjMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMjjKKK",
    ".KKKjjMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMjjKKK.",
    "..KKKjjMMMMEERRRRRRRRRRRRRRRRRRRRRRRREEMMMMjjKKK..",
    "...KKKjjMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMjjKKK...",
    "....KKKjjMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMjjKKK....",
    ".....KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const front = { x: -2, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKKK.....",
    "....KKKMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRMKKK....",
    "...KKKMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRMKKK...",
    "..KKKMRRPPPIIIIIIIIIIIIIIIIIIIIIIIIIPPPPPPRRMKKK..",
    ".KKKMRRPPPIWWWWWWWWWWWIIIIIIIIIIIIIIPPPPPPPRRMKKK.",
    "KKKMRRPPPIWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPRRMKKK",
    "KKMRRPPPIWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPRRMKK",
    "KKMRRPPIWWWWWWWWWWWWWWPPPPPPPPPPPRRRRRRRRPPPPRRMKK",
    "KKMRRPIWWWWWWWWWWWWWWWPPPPPPRRRRRRRRRRRRRRPPPRRMKK",
    "KKMRRPIWWWWWWWPPPPPPPPRRRRRRRRRRRRRRRRRRRRRPPRRMKK",
    "KKMRRPPWWWWWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRPRRMKK",
    "KKMRRPPWWWWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPWWWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPWWWWWPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPWWWWWPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPWWWWWPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPWWWWWPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPPWWPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPWWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPPWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRRMKK",
    "KKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRREMKK",
    "KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPRRRRREEMKK",
    "KKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRRRREEEMKK",
    "KKMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKK",
    "KKKMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKKK",
    ".KKKMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKKK.",
    "..KKKMMEEEEEERRRRRRRRRRRRRRRRREEEEEEEEEEEEEMMKKK..",
    "...KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK...",
    "....KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK....",
    ".....KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 44;
    const press = pulse(t, 4, 9, 16, 22) - .23 * pulse(t, 20, 24, 25, 31);
    paint(back);
    paint(front, 0, Math.round(4 * press));
    return canvas;
  };
})();
return stop_16bit;
},
function(){
const next_16bit = (() => {
  // 次へ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const nextMark = { x: -2, y: -2, rows: [
    ".............KKKKK..........................",
    "..........KKKKKKKKKK........................",
    ".........KKKKKaaaKKKK.......................",
    "........KKKacddccaaKKK......................",
    ".......KKKacdnnddcaaKKK.....................",
    "......KKKacdnnnnnncaaKKK....................",
    ".....KKKacdnnWWWnnncaaKKK...................",
    "....KKKacdnnWWWWWWWncaaKKK..................",
    "...KKKacnnnWWWWWWWWnncaaKKK.................",
    "..KKKacnnnWWWWWnWWWnnncaaKKK................",
    ".KKKacnnnWWWWWnncnnnnnncaaKKK...............",
    ".KKacnnnWWWWWnncccnnnnnncaaKKK..............",
    ".KKcnnnWWWWWnncccccnnnnnncaaKKK.............",
    "KKKbcnnWWWWncccccccccnnnnncaaKKK............",
    "KKabccnWWWndccccccccccnnnnncbaKKK...........",
    "KKabbccnnndddccccccccccnnnnncbaKKK..........",
    "KKKabbccndddddccccccccccnnnnncbaKKK.........",
    ".KKKabbbcddddddccccccccccnnnnncbaKKK........",
    "..KKKabbbccdddddccccccccccnnnnncbaKKK.......",
    "...KKKaabbccdddddcccccccccccnnnncbaKKK......",
    "....KKKaabbccddddccccccccccccnnnncbaKKK.....",
    ".....KKKaabbccddddccccccccccccnnnncbaKKK....",
    "......KKKaabbbcddddccccccccccccccddcbaKKK...",
    ".......KKKKabbbcddddccccccccccccccddcbaKKK..",
    "........KKKKabbbcddddccccccccccccccddcbaKKK.",
    "..........KKKabbbccdddccccccccccccccddcbaKK.",
    "...........KKKaabbbcdddccccccccccccccdccaKKK",
    "............KKKaabbbndddccccccccccccdcccbaKK",
    ".............KKKaabnnndccccccccccccddcccbaKK",
    "............KKKaabnnnnncccccccccccddcccbbaKK",
    "...........KKKaabnnnnncccccccccccddcccbbaaKK",
    "..........KKKaabnnnnncccccccccccddcccbbbaKKK",
    ".........KKKaabnnnnncccccccccccddcccbbbaaKK.",
    "........KKKaabnnnnncccccccccccddcccbbbaaKKK.",
    ".......KKKaabnnnnncccccccccccddcccbbbaaKKK..",
    "......KKKabbnnWWncccccccccccddcccbbbaaKKK...",
    ".....KKKabbnnWWWcccccccccccddcccbbbaaKKK....",
    "....KKKabbnnWWWnccccccccccddddcbbbaaKKK.....",
    "...KKKabbnnWWWnccccccccccdddddbbbaaKKK......",
    "..KKKabbnnWWWnccccccccccdddddbbbaaKKK.......",
    ".KKKabbnnWWWnccccccccccdddddbbbaaKKK........",
    "KKKabbnnWWWnccccccccccdddddbbbaaKKK.........",
    "KKabbnnnWWndcccccccccdddddbbbaaKKK..........",
    "KKabccnnnndddcccccccdddddbbbaaKKK...........",
    "KKabbcccndddddcccccdddddbbbaaKKK............",
    "KKaabbccccdddddcccdddddbbbaaKKK.............",
    "KKKaabbccccdddddcdddddbbbaaKKK..............",
    ".KKKaabbccccdddddddddbbbaaKKK...............",
    "..KKKaabbbccccddcdddbbbaaKKK................",
    "...KKKaabbbccccccddbbbaaKKK.................",
    "....KKKaaabbccccccbbbaaKKK..................",
    ".....KKKaaabbcccbbbbaaKKK...................",
    "......KKKaaabbbbbbbaaKKK....................",
    ".......KKKaaabbbbbaaKKK.....................",
    "........KKKaaaaaaaaKKK......................",
    ".........KKKKaaaKKKKK.......................",
    "..........KKKKKKKKKK........................",
    "............KKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const t = frame % 40;
    const shift = 4 * pulse(t, 3, 9, 12, 26);
    paint(nextMark, Math.round(shift));
    return canvas;
  };
})();
return next_16bit;
},
function(){
const mute_16bit = (() => {
  // ミュート　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", M: "#841331", E: "#cb152e",
    R: "#ff3946", P: "#ff8282", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const speaker = { x: -2, y: -2, rows: [
    "............................KKKK...",
    ".........................KKKKKKKK..",
    "........................KKKKKaaKKK.",
    "......................KKKKaaabbaKKK",
    ".....................KKKKabbbccbaKK",
    "....................KKKaabccdccbaKK",
    "...................KKKaabccddccbaKK",
    ".................KKKKabccddddccbaKK",
    "................KKKKabccdddnnncbaKK",
    "...............KKKaabccdddnnnncbaKK",
    ".............KKKKaabccddnnnnnncbaKK",
    "............KKKKaaccdddnWWnnnccbaKK",
    "....KKKKKKKKKKaabccdddnWWWnndccbaKK",
    "...KKKKKKKKKKaabccdddnWWWnccdccbaKK",
    "..KKKaaaaaaaaaccddddWWWWncccdccbaKK",
    ".KKKabbbbbbbbbbbddnWWWWnccccdccbaKK",
    "KKKabbbbbccbbbbbdnWWWnncccccdccbaKK",
    "KKabcWWWWWWbbddbnnWWnnccccccdccbaKK",
    "KKabdWWWWWWbbddbnnnnccccccccdccbaKK",
    "KKabdWWWWWWbbddbnWWcccccccccdccbaKK",
    "KKabdnnddddbbddbcWWcccccccccdccbaKK",
    "KKabdnnddddbbddbcWWcccccccccdccbaKK",
    "KKabdnnddddbbddbccccccccccccdccbaKK",
    "KKabdnnddddbbddbccccccccccccdccbaKK",
    "KKabdnndddddbddbccccccccccccdccbaKK",
    "KKabdnndddddbddbccccccccccccdccbaKK",
    "KKabddddddddbddbccccccccccccdccbaKK",
    "KKabddddddddbddbccccccccccccdccbaKK",
    "KKabccccccccbddbdcccccccccccdccbaKK",
    "KKabccccccccbddbccdcccccccccdccbaKK",
    "KKabccccccccbddbcccdccccccccdccbaKK",
    "KKaabbbbbbbbbbbbcccccdccccccdccbaKK",
    "KKKabbbbbbbbbbbbccccccddccccdccbaKK",
    ".KKKaaaaaaaaabbbbccccccddcccdccbaKK",
    "..KKKKKKKKKKKaabbbcccccncddcdccbaKK",
    "...KKKKKKKKKKKKabbbbccccncdddccbaKK",
    "............KKKKabbbbccccnncdccbaKK",
    "..............KKKaabbbbccccncccbaKK",
    "...............KKKKabbbbcccccccbaKK",
    "................KKKKaabbbccccccbaKK",
    "..................KKKaabbbbccbbbaKK",
    "...................KKKKabbbbbbbbaKK",
    "....................KKKKaabbbbbaaKK",
    "......................KKKaaabbaaKKK",
    ".......................KKKKaaaaKKK.",
    "........................KKKKKKKKK..",
    "..........................KKKKKK..."
  ] };

  const cross = { x: 31, y: 6, rows: [
    "......KKKK.....................",
    ".....KKKKKKK........KKKKK......",
    "....KKKMMKKKK......KKKKKKK.....",
    "...KKKMMRMMKKK....KKKMMMKKK....",
    "..KKKMMRWWMMKKK..KKKMMRMMKKK...",
    ".KKKMRPWWWPMMKKKKKKMMPPRMMKKK..",
    "KKKMRPWWWPPPMMKKKKMMPPPRRRMKKK.",
    "KKMRRWWWRRPPPMKKKMMPPPRRRRRMKKK",
    "KKMERWWRWWWPPPMKMMPPPRRRRREEMKK",
    "KKMEERRRWWWRPPPMMPPPRRRRREEMKKK",
    "KKKMEEERRRRRRPPPPPPRRRRREEMKKK.",
    ".KKKMEEERRRRRRPPPPRRRRREEMKKK..",
    "..KKKMMEERRRRRRPPRRRRREEMMKK...",
    "...KKKKMEEERRRRRRRRRREEMMKKK...",
    "....KKKKMEEPPRRRRRRREEMMKKK....",
    "......KKKMPPPRRRRRRRRMMKKK.....",
    "....KKKKMPPPRRRRRRRRRRMMKKK....",
    "...KKKKMPPPRRRRRRRRRRRRMMKKK...",
    "..KKKMMPPPRRRRRERRRRRRRRMMKKK..",
    ".KKKMMPPPRRRRREEERRRRRRRRMMKKK.",
    "KKKMMPPPRRRRREEMEERRRRRRRRMMKKK",
    "KKMMPPPRRRRREEMMMEERRRRRRRRMMKK",
    "KKMMPPRRRRREEMMKMMEEERRRRRRRMKK",
    "KKMEEERRRREEEMKKKMMEEERRRRRMMKK",
    "KKMMEEEEREEEMKKKKKMMMEERREMMMKK",
    "KKKMMEEEEEEMMKK.KKKMMMEEEMMMKKK",
    ".KKKMMMEEEMMKKK..KKKKMMEMMMKKK.",
    "..KKKMMMEMMKKK....KKKKMMMKKKK..",
    "...KKKMMMMKKK.......KKKMKKKK...",
    "....KKKKKKKK.........KKKKK.....",
    ".....KKKKKK...........KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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
    paint(speaker);
    const squeeze = pulse(t, 3, 9, 10, 14) - .42 * pulse(t, 11, 16, 17, 22);
    stretch(cross, 46, 21, 1 - .23 * squeeze, 1 - .23 * squeeze, 4);
    return canvas;
  };
})();
return mute_16bit;
},
function(){
const refresh_16bit = (() => {
  // 更新　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };



  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const p = Math.min(1, t / 32);
    const angle = Math.PI * (1 - Math.cos(p * Math.PI));
    const c = Math.cos(angle), s = Math.sin(angle);

    // 円弧と矢じりの内側で、縁から何ドット離れているかを求めます。
    function depth(x, y) {
      const u = c * x + s * y, v = c * y - s * x;
      const a = Math.atan2(v, u);
      let arc = 6.6 - Math.abs(Math.hypot(u, v) - 19);
      if (a > -.88 && a < .48) {
        arc = 6.6 - Math.min(Math.hypot(u - 17, v - 9), Math.hypot(u - 12, v + 15));
      }
      // 右上に丸みを付けた三角の先端
      function side(x1, y1, x2, y2) {
        const dx = x2 - x1, dy = y2 - y1;
        const along = Math.max(0, Math.min(1, ((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy)));
        const dist = Math.hypot(u - x1 - along * dx, v - y1 - along * dy);
        return dx * (v - y1) - dy * (u - x1) < 0 ? -dist : dist;
      }
      const ab = side(4, -9, 17, -22);
      const bc = side(17, -22, 23, -6);
      const ca = side(23, -6, 4, -9);
      const inside = ab >= 0 && bc >= 0 && ca >= 0;
      const tip = Math.min(Math.abs(ab), Math.abs(bc), Math.abs(ca)) * (inside ? 1 : -1);
      return Math.max(arc, tip + 1.4);
    }
    for (let y = -34; y <= 34; y++) {
      for (let x = -34; x <= 34; x++) {
        const d = depth(x, y);
        if (d < -2.1) continue;
        let color = "K";
        if (d >= 0) {
          const light = depth(x + 2, y + 3) - depth(x - 2, y - 3);
          color = d < .85 ? "a" : light < -3 && d < 4 ? "b" : "c";
          if (light > 2 && d >= 1) color = "d";
          if (light > 4.7 && d > 1.4 && d < 4.8) color = "n";
          if (light > 5 && d > 2 && d < 4.6 && x + y < -23 && Math.abs(x + 15) < 6) color = "W";
        }
        dot(x + 28, y + 28, color);
      }
    }
    return canvas;
  };
})();
return refresh_16bit;
},
function(){
const star_16bit = (() => {
  // 星　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", O: "#db7510",
    G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd"
  };

  const star0 = { x: -3, y: -2, rows: [
    ".............................KKK...........................",
    "...........................KKKKKKK.........................",
    "..........................KKKKHKKKK........................",
    ".........................KKKHHOHHKKK.......................",
    "........................KKKHGGGGOHKK.......................",
    "........................KKHOYYYYOHKKK......................",
    ".......................KKKHGYYYYGOHKK......................",
    ".......................KKHOYYFFYYOHKKK.....................",
    "......................KKKHGYFFFYYGOHKK.....................",
    "......................KKHOYYFFYGYGOHKKK....................",
    ".....................KKKHGYFFFYGYYOHHKK....................",
    "....................KKKHOYYFFYGGGYGOHKK....................",
    "....................KKHHGYFFFYGGGYGOHKKK...................",
    "...................KKKHOGYFFYYGGGYYGOHKK...................",
    "...................KKHHGYFFFYGGGGGYGOHKKK..................",
    "..................KKKHOGFWWIYGGGGGYGOHHKK..................",
    "...........KKKKKKKKKHHGYFWWIYGGGGGYYGOHKKKK................",
    "...KKKKKKKKKKKKKKKKKHOGFFWWYGGGGGGGYGOHHKKKKKKKK...........",
    "..KKKKKKKKKKHHHHHHHHHGYFFWWYGGGGGGGYGGOHHHKKKKKKKKKKK......",
    ".KKKHHHHHHHHHOGGGGGGYYFFFIYYGGGGGGGYYGGGOHHHHHHKKKKKKKKK...",
    ".KKHHOGGGGGGGGYIIIIIIIFFIIYGGGGGGGGGYYYGGGGGGOHHHHHHKKKKK..",
    "KKKHOGGIIIIIIFFFFFFIIIIIIYYGGGGGGGGGGGYYYYYYYGGGGGGHHHHKKK.",
    "KKHOGYYYFFFFFFFFFFFIIIIIIYYGGGGGGGGGGGGGGGGYYYYYYYYGGGHHKK.",
    "KKHHOGYYFFFFFFIIIIIIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGYYYYYGHKKK",
    "KKKHOOGYYYYIIIIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGOHKK",
    ".KKHHOOGYYYYIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGOOHKK",
    ".KKKHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGGOOHKKK",
    "..KKKHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGYOOOHKK.",
    "...KKKHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHKKK.",
    "....KKKHHOOOGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHKKK..",
    ".....KKKHHOOOGYYYYYGGGGGGGGGGGGGGGGGGGGGGGYYYGGGYOOOHKKK...",
    "......KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGYYYYGGYYOOHHKKK....",
    ".......KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGGYYYYYGGYOOOHHKKK.....",
    "........KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGYYYGGGYOOOHHKKK......",
    ".........KKKHHHOOGYYYYGGGGGGGGGGGGGGGGYYGGGYOOOHHKKK.......",
    "..........KKKHHHOGYYYGGGGGGGGGGGGGGGGGYYGGGOOOHHKKK........",
    "...........KKKHHOYYYYGGGGGGGGGGGGGGGGGGYGGOOHHHKKK.........",
    "...........KKKHOGYYYGGGGGGGGGGGGGGGGGGGYGGOHHHKKK..........",
    "...........KKHHOGYYYGGGGGGGGGGGGGGGGGGGYYGOHHKKK...........",
    "...........KKHHOGYYGGGGGGGGGGGGGGGGGGGGYYGOHHKK............",
    "..........KKKHOOGYYGGGGGGGGYYGGGGGGGGGGYYGGOHKK............",
    "..........KKHHOGYYGGGGGGGYYYYYYGGGGGGGGYYGGOHKKK...........",
    "..........KKHHOGYYGGGGGYYYYGGYYYYGGGGGGGYGGOHHKK...........",
    "..........KKHHOGYGGGGYYYYGGGGGGYYYYGGGGGYGGOHHKK...........",
    ".........KKKHOOGYGGYYYYGGYYGGGGGGYYYYGGGYGGOHHKK...........",
    ".........KKHHOGYYYYYYGGYYGGOOGGGGGGYYYYGYYGOOHKK...........",
    ".........KKHHOGYYYYGGYYGGOOOOOOGGGGGGYYYYYGOOHKK...........",
    "........KKKHOOGYYGYYYGOOOOOHHOOOOGGGGGGYYYGOOHKK...........",
    "........KKHHOOGGYYGGOOOOOHHHHHHOOOOGGGGGGYGGOHKK...........",
    "........KKHHOGYYGOOOOOOHHHHKKHHHOOOOGGGGGGGGOHKKK..........",
    "........KKHOOGGOOOOOOHHHHKKKKKKHHHOOOOGGGGGGOOHKK..........",
    "........KKKOOOOOOOOHHHHKKKKKKKKKKHHOOOOOGGGGOOHKK..........",
    ".........KKHOOOOOHHHKKKKKK....KKKKHHHOOOOOGOOOHKK..........",
    ".........KKHHOOHHHKKKKKK........KKKKHHOOOOOOOHHKK..........",
    ".........KKKKHHHKKKKK............KKKKHHHOOOOOHKKK..........",
    "..........KKKKKKKKK................KKKKHHHOOHHKK...........",
    "............KKKKK...................KKKKKHHHHKKK...........",
    "......................................KKKKKKKKK............",
    "........................................KKKKKK............."
  ] };

  const star1 = { x: -3, y: -2, rows: [
    ".............................KKK...........................",
    "...........................KKKKKKK.........................",
    "..........................KKKKHKKKK........................",
    ".........................KKKHHOHHKKK.......................",
    "........................KKKHGGGGOHKK.......................",
    "........................KKHOYYYYOHKKK......................",
    ".......................KKKHGYYYYGOHKK......................",
    ".......................KKHOYFFYYYOHKKK.....................",
    "......................KKKHGYFFYYYGOHKK.....................",
    "......................KKHOYFFFGYYGOHKKK....................",
    ".....................KKKHGYFFYGYYYOHHKK....................",
    "....................KKKHOYFFFGGGYYGOHKK....................",
    "....................KKHHGYFFYGGGYYGOHKKK...................",
    "...................KKKHOGFFFYGGGGYYGOHKK...................",
    "...................KKHHGYFFYYGGGGYYGOHKKK..................",
    "..................KKKHOGWWFYGGGGGGYGOHHKK..................",
    "...........KKKKKKKKKHHGYWWIYGGGGGGYYGOHKKKK................",
    "...KKKKKKKKKKKKKKKKKHOGFWWYYGGGGGGYYGOHHKKKKKKKK...........",
    "..KKKKKKKKKKHHHHHHHHHGYFWWYYGGGGGGGYGGOHHHKKKKKKKKKKK......",
    ".KKKHHHHHHHHHOGGGGGGYYFFFIYGGGGGGGGYYGGGOHHHHHHKKKKKKKKK...",
    ".KKHHOGGGGGGGGYIIIIIIIFFIYYGGGGGGGGGYYYGGGGGGOHHHHHHKKKKK..",
    "KKKHOGGIIIIIIIIIIIIIIIIIIYYGGGGGGGGGGGYYYYYYYGGGGGGHHHHKKK.",
    "KKHOGYYYIIIIIFFFFFFIIIIIIYYGGGGGGGGGGGGGGGGYYYYYYYYGGGHHKK.",
    "KKHHOGYYFFFFFFFFFFFIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGYYYYYGHKKK",
    "KKKHOOGYFFFFFFIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGOHKK",
    ".KKHHOOGYYYIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGOOHKK",
    ".KKKHHOOGYYYIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGGOOHKKK",
    "..KKKHHOOGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGYOOOHKK.",
    "...KKKHHOOGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHKKK.",
    "....KKKHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYYOOOHKKK..",
    ".....KKKHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHHKKK...",
    "......KKKHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGYYYYGGYOOOHHKKK....",
    ".......KKHHHOOGGYYYYYGGGGGGGGGGGGGGGGGYYYYYGYYOOOHHKKK.....",
    ".......KKKHHHOOGGYYYYYGGGGGGGGGGGGGGGGYYYGGYOOOHHKKKK......",
    "........KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGYYGGGOOOHHKKKK.......",
    ".........KKKHHHOOGYYYGGGGGGGGGGGGGGGGGGYGGOOOHHKKK.........",
    "..........KKKHHHOGYYYGGGGGGGGGGGGGGGGGGYGGOHHHKKK..........",
    "...........KKKHHOGYYYGGGGGGGGGGGGGGGGGGYYGOHHKKK...........",
    "...........KKKHOGYYYGGGGGGGGGGGGGGGGGGGYYGOHHKK............",
    "...........KKHHOGYYYGGGGGGGGGGGGGGGGGGGGYGGOHKK............",
    "...........KKHHOGYYYGGGGGGGGGYGGGGGGGGGGYGGOHKKK...........",
    "..........KKKHOOGYYGGGGGGGGYYYYYGGGGGGGGYYGOHHKK...........",
    "..........KKHHOGGYYGGGGGGYYYYGGYYYGGGGGGYYGOHHKK...........",
    "..........KKHHOGGYYGGGGYYYYGGGGGGYYYGGGGGYGOHHKK...........",
    "..........KKHHOGGYGGGYYYYGYYGGGGGGGYYYGGGYGOOHKK...........",
    ".........KKKHOOGYYGYYYYGYYGGOOGGGGGGGYYYGYYOOHKK...........",
    ".........KKHHOGGYYYYYGYYGGOOOOOOGGGGGGGYYYYOOHKK...........",
    ".........KKHHOGGYYYGYYGGOOOOOHOOOOGGGGGGGYYGOHKK...........",
    "........KKKHOOGGYGYYGGOOOOOHHHHHOOOOGGGGGGGGOHKKK..........",
    "........KKHHOOGGYYGOOOOOOHHHKKHHHOOOOOGGGGGGOOHKK..........",
    "........KKHHOGYYGOOOOOOHHHKKKKKKHHHOOOOOGGGGOOHKK..........",
    "........KKHOOGGOOOOOOHHHKKKKKKKKKKHHHOOOOOGOOOHKK..........",
    "........KKKOOOOOOOOHHHKKKKK....KKKKHHHOOOOOOOHHKK..........",
    ".........KKHOOOOOHHHKKKKK........KKKKHHHOOOOOHKKK..........",
    ".........KKHHOOHHHKKKKK...........KKKKKHHHOOHHKK...........",
    ".........KKKKHHHKKKKK...............KKKKKHHHHKKK...........",
    "..........KKKKKKKKK...................KKKKKKKKK............",
    "............KKKKK.......................KKKKKK............."
  ] };

  const star2 = { x: -3, y: -2, rows: [
    "............................KKK............................",
    "..........................KKKKKKK..........................",
    ".........................KKKKHKKKK.........................",
    "........................KKKHHOHHKKK........................",
    "........................KKHGGGGOHKKK.......................",
    ".......................KKKHYYYYOHHKK.......................",
    ".......................KKHGYYYYGOHKKK......................",
    "......................KKKHYYFFYYOHHKK......................",
    "......................KKHGYYFFYYGOHKKK.....................",
    ".....................KKKHGYFFFGYYOHHKK.....................",
    ".....................KKHOYYFFYGYYGOHKKK....................",
    "....................KKKHGYFFFGGGYGOHHKK....................",
    "....................KKHOGYFFYGGGYYGOHKKK...................",
    "...................KKKHGYFFFYGGGGYGOHHKK...................",
    "...................KKHOGYFFYYGGGGYYGOHKKK..................",
    "..................KKKHOYWWFYGGGGGGYGOHHKK..................",
    "...............KKKKKHOGYWWIYGGGGGGYGGOHKKKKK...............",
    ".......KKKKKKKKKKKKKHOGFWWYYGGGGGGYYGOHHKKKKKKKKKKKK.......",
    "...KKKKKKKKKKKKKHHHHOGYFWWYYGGGGGGGYGGOHHHHKKKKKKKKKKKKK...",
    "..KKKKKKHHHHHHHHHOGGYYFFFIYGGGGGGGGYYGGGGOHHHHHHHHHKKKKKK..",
    ".KKKHHHHHOGGGGGGYYIIIIFFIYYGGGGGGGGGYYYYYGGGGGGGGOHHHHHKKK.",
    ".KKHHOGGGGGIIIIIIIIIIIIIIYYGGGGGGGGGGGGYYYYYYYYYYGGGGGHHKK.",
    "KKKHOGGIIIIIIFFFFFFIIIIIIYYGGGGGGGGGGGGGGGGGGGGYYYYYYYGHKKK",
    "KKHOGYYYFFFFFFFFFFFIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGGYGGOHKK",
    "KKHHOGYYFFFFFFIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGOOHKK",
    "KKKHOOGYYYYIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGOOHKKK",
    ".KKHHOOGYYYYIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGGYOOOHKK.",
    ".KKKHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGYOOOHKKK.",
    "..KKKHHOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGGYOOOHKKK..",
    "...KKKHHOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHKKK...",
    "....KKKHHOOOGYYYYYGGGGGGGGGGGGGGGGGGGGGGGYYYYGYYOOHHKKK....",
    ".....KKKHHOOOGYYYYYGGGGGGGGGGGGGGGGGGGGGYYYYGYOOOHHKKK.....",
    "......KKKHHHOOGGYYYYYGGGGGGGGGGGGGGGGGYYYYGGYOOOHHKKK......",
    ".......KKKHHHOOGGYYYYYGGGGGGGGGGGGGGGGYYYGGYOOOHHKKK.......",
    "........KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGYYGGGOOOHHKKK........",
    ".........KKKHHHOOGYYYGGGGGGGGGGGGGGGGGGYGGOOHHHKKK.........",
    "..........KKKHHHOGYYYGGGGGGGGGGGGGGGGGGYGGOHHHKKK..........",
    "...........KKKHHOGYYYGGGGGGGGGGGGGGGGGGYYGOHHKKK...........",
    "............KKHHGYYYGGGGGGGGGGGGGGGGGGGYYGGOHKK............",
    "...........KKKHOGYYYGGGGGGGGGGGGGGGGGGGGYGGOHKKK...........",
    "...........KKHHOGYYYGGGGGGGGGYGGGGGGGGGGYGGOHHKK...........",
    "...........KKHHOGYYGGGGGGGGYYYYYGGGGGGGGYYGOHHKK...........",
    "...........KKHHOGYYGGGGGGYYYYGGYYYGGGGGGYYGOOHKK...........",
    "..........KKKHOOGYYGGGGYYYYGGGGGGYYYGGGGGYGGOHKK...........",
    "..........KKHHOGGYGGGYYYYGGYGGGGGGGYYYGGGYGGOHKKK..........",
    "..........KKHHOGYYGYYYYGGYYGOOGGGGGGGYYYGYYGOHHKK..........",
    "..........KKHHOGYYYYYGGYYGOOOOOOGGGGGGGYYYYGOOHKK..........",
    ".........KKKHOOGYYYGGYYGOOOOOHOOOOGGGGGGGYYGOOHKK..........",
    ".........KKHHOOGYGGYYGOOOOOHHHHHOOOOGGGGGGGGGOHKK..........",
    ".........KKHHOGGGYYGOOOOOHHHHKHHHHOOOOGGGGGGGOHKKK.........",
    ".........KKHHOGYYGOOOOOHHHHKKKKKHHHOOOOOGGGGGOOHKK.........",
    ".........KKHOOGGOOOOOHHHHKKKKKKKKKHHHOOOOOGGOOOHKK.........",
    ".........KKKOOOOOOOHHHHKKKKK...KKKKKHHHOOOOOOOHHKK.........",
    "..........KKHOOOOHHHHKKKKK.......KKKKKHHHOOOOOHKKK.........",
    "..........KKHHOHHHHKKKKK...........KKKKKHHHOOHHKK..........",
    "..........KKKKHHHKKKKK...............KKKKKHHHHKKK..........",
    "...........KKKKKKKKK...................KKKKKKKKK...........",
    ".............KKKKK.......................KKKKKK............"
  ] };

  const star3 = { x: -3, y: -2, rows: [
    "...........................KKK.............................",
    ".........................KKKKKKK...........................",
    "........................KKKKHKKKK..........................",
    ".......................KKKHHOHHKKK.........................",
    ".......................KKHGGGGOHKKK........................",
    "......................KKKHYYYYGOHKK........................",
    "......................KKHGYYYYGOHKKK.......................",
    ".....................KKKHYYYFFYGOHKK.......................",
    ".....................KKHOYYYFFYGOHKKK......................",
    "....................KKKHGYYFFFGYGOHKK......................",
    "....................KKHHGYYFFYGYGOHKKK.....................",
    "....................KKHOYYFFFGGGYGOHKKK....................",
    "...................KKKHGYYFFYGGGYGOHHKK....................",
    "...................KKHOGYFFFYGGGGYGOHKKK...................",
    "..................KKKHOYYFFYYGGGGYGOHHKK...................",
    "..................KKHHGYWWFYGGGGGGYGOHKKK..................",
    "................KKKKHOGYWWIYGGGGGGYGOHHKKKKKKKKK...........",
    "...........KKKKKKKKHHOGFWWYYGGGGGGYYGOHKKKKKKKKKKKKKKKKK...",
    "......KKKKKKKKKKKHHHOGYFWWYYGGGGGGGYGOHHHHHHHHHKKKKKKKKKK..",
    "...KKKKKKKKKHHHHHHOGGYFFFIYGGGGGGGGYYGGGGGGGGOHHHHHHHHHKKK.",
    "..KKKKKHHHHHHOGGGYYIIIFFIYYGGGGGGGGGYYYYYYYYYGGGGGGGGGHHKK.",
    ".KKKHHHHOGGGGGYIIIIIIIIIIYYGGGGGGGGGGGGGGGGYYYYYYYYYYYGHKKK",
    ".KKHHOGGGGIIIFFFFFFIIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGYGGOHKK",
    "KKKHOGGIFFFFFFFFFFFIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGYGGOOHKK",
    "KKHOGYYYFFFFFFIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGYYGGOOHKKK",
    "KKHHOGYYYYIIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGYOOOHKK.",
    "KKKHOOGYYYYYIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGYOOOHKKK.",
    ".KKHHOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHKKK..",
    ".KKKHHOOOGYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHKKK...",
    "..KKKHHOOOGYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHKKK....",
    "...KKKHHHOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHKKK.....",
    "....KKKHHHOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHHKK......",
    ".....KKKHHHOOGGYYYYYYGGGGGGGGGGGGGGGGGYYYYGGYOOHHHKKK......",
    "......KKKKHHOOOGGYYYYYGGGGGGGGGGGGGGGGYYYGGYOOHHHKKK.......",
    ".......KKKKHHOOOGGYYYYGGGGGGGGGGGGGGGGYYGGGOOHHHKKK........",
    ".........KKKHHHOOGYYYGGGGGGGGGGGGGGGGGGYGGOOHHHKKK.........",
    "..........KKKHHHOGYYYGGGGGGGGGGGGGGGGGGYGGOHHHKKK..........",
    "...........KKKHHOGYYYGGGGGGGGGGGGGGGGGGYYGGHHKKK...........",
    "............KKHHOYYYGGGGGGGGGGGGGGGGGGGYYGGOHKKK...........",
    "............KKHOOYYYGGGGGGGGGGGGGGGGGGGGYGGOHHKK...........",
    "...........KKKHOGYYYGGGGGGGGGYGGGGGGGGGGYGGOHHKK...........",
    "...........KKHHOGYYGGGGGGGGYYYYYGGGGGGGGYYGGOHKK...........",
    "...........KKHHOGYYGGGGGGYYYYGGYYYGGGGGGYYGGOHKKK..........",
    "...........KKHHOGYYGGGGYYYYGGGGGGYYYGGGGGYGGOHHKK..........",
    "...........KKHHOGYGGGYYYYGGYGGGGGGGYYYGGGYGGOOHKK..........",
    "...........KKHOOYYGYYYYGGYYGGOOGGGGGGYYYGYYGGOHKK..........",
    "..........KKKHOOYYYYYGGYYGGOOOOOOGGGGGGYYYYGGOHKKK.........",
    "..........KKHHOOYYYGGYYGGOOOOHOOOOOGGGGGGYYGGOOHKK.........",
    "..........KKHHOGYGGYYGGOOOOHHHHHOOOOOGGGGGGGGOOHKK.........",
    "..........KKHHOGGYYGGOOOOHHHHKHHHHOOOOOGGGGGGGOHKK.........",
    "..........KKHOOGYGGOOOOHHHHKKKKKHHHHOOOOOGGGGGOOKKK........",
    "..........KKHOOGGOOOOOHHHKKKKKKKKKHHHHOOOOOGGOOOHKK........",
    "..........KKKOOOOOOOHHHKKKKK...KKKKKHHHHOOOOOOOHHKK........",
    "...........KKHOOOOHHHKKKKK.......KKKKKHHHHOOOOOHKKK........",
    "...........KKHHOHHHKKKKK...........KKKKKHHHHOOHHKK.........",
    "...........KKKKHHKKKKK...............KKKKKHHHHHKKK.........",
    "............KKKKKKKK...................KKKKKKKKKK..........",
    "..............KKKK.......................KKKKKKK..........."
  ] };

  const star4 = { x: -3, y: -2, rows: [
    "...........................KKK.............................",
    ".........................KKKKKKK...........................",
    "........................KKKKHKKKK..........................",
    ".......................KKKHHOHHKKK.........................",
    ".......................KKHGGGGOHKKK........................",
    "......................KKKHYYYYGOHKK........................",
    "......................KKHGYYYYGOHKKK.......................",
    ".....................KKKHYYFFYYGOHKK.......................",
    ".....................KKHOYYFFYYGOHKKK......................",
    "....................KKKHGYFFFGYYGOHKK......................",
    "....................KKHHGYFFYGGYGOHKKK.....................",
    "....................KKHOYFFFYGGYYGOHKKK....................",
    "...................KKKHGYFFYGGGGYGOHHKK....................",
    "...................KKHOGYFFYGGGGYYGOHKKK...................",
    "..................KKKHOYFFFYGGGGGYGOHHKK...................",
    "..................KKHHGWWFYYGGGGGYYGOHKKK..................",
    "................KKKKHOGWWFYYGGGGGGYGOHHKKKKKKKKK...........",
    "...........KKKKKKKKHHOGWWIYGGGGGGGYYGOHKKKKKKKKKKKKKKKKK...",
    "......KKKKKKKKKKKHHHOGFWWYYGGGGGGGGYGOHHHHHHHHHKKKKKKKKKK..",
    "...KKKKKKKKKHHHHHHOGGYFFIYYGGGGGGGGYYGGGGGGGGOHHHHHHHHHKKK.",
    "..KKKKKHHHHHHOGGGYYIIIFFIYYGGGGGGGGGYYYYYYYYYGGGGGGGGGHHKK.",
    ".KKKHHHHOGGGGGYIIIIIIIIIIYYGGGGGGGGGGGGGGGGYYYYYYYYYYYGHKKK",
    ".KKHHOGGGGIIIIIIIIIIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGGYGGOHKK",
    "KKKHOGGIIIIIIFFFFFFIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGYGGOOHKK",
    "KKHOGYYYFFFFFFFFFFFIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGYYGGOOHKKK",
    "KKHHOGYYFFFFFFIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGYYGYOOOHKK.",
    "KKKHOOGYYYYIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGYOOOHKKK.",
    ".KKHHOOGGYYYIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHKKK..",
    ".KKKHHOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHKKK...",
    "..KKKHHOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYYOOHHKKK....",
    "...KKKHHOOGGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHHKKK.....",
    "....KKKHHOOOGGYYYYYGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHHKKK......",
    ".....KKKHHOOOGGYYYYYGGGGGGGGGGGGGGGGGGYYYYGYOOOHHKKK.......",
    "......KKKHHHOOGGGYYYYYGGGGGGGGGGGGGGGGYYYGGOOOHHKKK........",
    ".......KKKHHHOOGGGYYYYGGGGGGGGGGGGGGGGGYGGOOHHHKKK.........",
    "........KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGGYGGOHHHKKK..........",
    ".........KKKHHHOOGYYYGGGGGGGGGGGGGGGGGGYYGGHHKKK...........",
    "..........KKKHHHOGYYYGGGGGGGGGGGGGGGGGGGYGGOHKKK...........",
    "...........KKKHHOGYYYGGGGGGGGGGGGGGGGGGGYGGOHHKK...........",
    "............KKHHOGYYYGGGGGGGGGGGGGGGGGGGYYGOHHKK...........",
    "............KKHOOGYYGGGGGGGGGGYYGGGGGGGGGYGGOHKK...........",
    "...........KKKHOGGYYGGGGGGGGYYYYYYGGGGGGGYGGOHKKK..........",
    "...........KKHHOGYYYGGGGGGYYYYGGYYYYGGGGGYYGOHHKK..........",
    "...........KKHHOGYYYGGGGYYYYGGGGGGYYYYGGGGYGOOHKK..........",
    "...........KKHHOGYYGGGYYYYGGYGGGGGGGGYYYGGYGGOHKK..........",
    "...........KKHHOGYYGYYYYYGYYGGOOGGGGGGGGYYYYGOHKKK.........",
    "...........KKHOOGYYYYYYGYYGGOOOOOOGGGGGGGGYYGOOHKK.........",
    "..........KKKHOOGYYYYYGYGGOOOOHOOOOOGGGGGGGGGOOHKK.........",
    "..........KKHHOOGYYYGYYGOOOOHHHHHOOOOOOGGGGGGGOHKK.........",
    "..........KKHHOGGYGYYGOOOOHHHHKKHHHOOOOOOGGGGGOOKKK........",
    "..........KKHHOGGYYGOOOOOHHHKKKKKKHHHOOOOOOGGOOOHKK........",
    "..........KKHOOGYGOOOOOHHHKKKKKKKKKKHHHOOOOOOOOHHKK........",
    "..........KKHOOGOOOOOHHHKKKKK....KKKKKHHHOOOOOOHKKK........",
    "..........KKKOOOOOOOHHHKKKK........KKKKKHHHHOOHHKK.........",
    "...........KKHOOOOHHHKKKK............KKKKKHHHHHKKK.........",
    "...........KKHHOHHHKKKKK...............KKKKKKKKKK..........",
    "...........KKKKHHKKKKK...................KKKKKKK...........",
    "............KKKKKKKK.......................................",
    "..............KKKK........................................."
  ] };

  const star5 = { x: -3, y: -2, rows: [
    "..........................KKK..............................",
    "........................KKKKKKK............................",
    ".......................KKKKHKKKK...........................",
    "......................KKKHHOHHKKK..........................",
    "......................KKHGGGGOHKKK.........................",
    ".....................KKKHYYYYGOHKK.........................",
    ".....................KKHGYYYYGOHKKK........................",
    "....................KKKHYYYFFYGOHKK........................",
    "....................KKHHYYYFFYGOHKKK.......................",
    "....................KKHGYYFFFGYGOHKKK......................",
    "...................KKKHGYYFFYGGGOHHKK......................",
    "...................KKHOYYFFFYGGYGOHKKK.....................",
    "..................KKKHOYYFFYGGGGGGOHKKK....................",
    "..................KKHHGYFFFYGGGGYGOHHKK....................",
    "..................KKHOGYFFYYGGGGGGGOHKKK...................",
    ".................KKKHOYWWFYYGGGGGYGOHHKKKKKKKKK............",
    ".................KKHHGYWWIYYGGGGGGGGOHKKKKKKKKKKKKKKKKK....",
    "...............KKKKHOGFWWIYGGGGGGGYGOHHHHHHHHHKKKKKKKKKK...",
    "...........KKKKKKKHHOGFWWYYGGGGGGGGGGGGGGGGGOHHHHHHHHHKKK..",
    "......KKKKKKKKKKHHHOGFFFIYYGGGGGGGGYGGGGGGGGGGGGGGGGGHHKKK.",
    "...KKKKKKKKKHHHHHOGGYFFIIYYGGGGGGGGGYYYYYYYYYYYYYYYYYYOHKKK",
    "..KKKKKHHHHHHOGGGYIIIFFIIYYGGGGGGGGGGGGGGGGGGGGGGGGGYGGOHKK",
    ".KKKHHHHOGGGGGIIIIIIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGGGYGGOOHKK",
    ".KKHHOGGGGIIIFFFFFFIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGYYGGOOHKKK",
    "KKKHOGGIFFFFFFFFFFFIIIIIGGGGGGGGGGGGGGGGGGGGGGGGYYGYOOOHKK.",
    "KKHOGYYYFFFFFFIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGYYGYOOOHKKK.",
    "KKHHOGYYYYIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHKKK..",
    "KKKHOOGYYYYYIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGYOOOHHKK...",
    ".KKHHOOOGYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHHKKK...",
    ".KKKHHOOOGYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHHKKK....",
    "..KKKHHHOOGYYYYYYGGGGGGGGGGGGGGGGGGGGGGGYYYGGYOOOHHKKK.....",
    "...KKKHHHOOGGYYYYYYGGGGGGGGGGGGGGGGGGGYYYYGGYOOOHHKKK......",
    "....KKKKHHOOOGYYYYYYGGGGGGGGGGGGGGGGGGYYYGGYOOOHHKKK.......",
    ".....KKKKHHHOOGYYYYYYYGGGGGGGGGGGGGGGGGYGGGOOOHHHKK........",
    ".......KKKHHHOOGGYYYYYGGGGGGGGGGGGGGGGGYGGOOOHHHKKK........",
    "........KKKHHHOOOGYYYYGGGGGGGGGGGGGGGGGYYGOOHHHKKK.........",
    ".........KKKHHHHOOYYYGGGGGGGGGGGGGGGGGGGYGGOHHKKK..........",
    "..........KKKKHHHOYYYGGGGGGGGGGGGGGGGGGGYGGOOHKKK..........",
    "...........KKKKHHOYYYGGGGGGGGGGGGGGGGGGGYYGOOHHKK..........",
    ".............KKHHOYYYGGGGGGGGGGGGGGGGGGGYYGOOHHKK..........",
    ".............KKHOOYYGGGGGGGGGGYYGGGGGGGGGYGGOOHKK..........",
    "............KKKHOGYYGGGGGGGGYYYYYYGGGGGGGYGGOOHKKK.........",
    "............KKHHOGYYGGGGGGGYYYGGYYYYGGGGGYYGOOHHKK.........",
    "............KKHHOYYYGGGGGYYYGGGGGGYYYYGGGGYGOOOHKK.........",
    "............KKHHOYYGGGGYYYGGYGGGGGGGGYYYGGYGGOOHKK.........",
    "............KKHHOYYGGGYYYGYYGGOOGGGGGGGGYYYYGOOHKKK........",
    "............KKHOOYYGYYYGGYGGOOOOOOGGGGGGGGYYGOOOHKK........",
    "...........KKKHOOYYYYYGYYGOOOOHHOOOOOGGGGGGGGOOOHKK........",
    "...........KKHHOOYYYGYYGOOOOHHHHHHOOOOOGGGGGGGOOHKK........",
    "...........KKHHOGYGGYGGOOOOHHHKKHHHHOOOOOOGGGGOOOKKK.......",
    "...........KKHHOGGYYGOOOOHHHKKKKKKHHHHOOOOOOGGOOOHKK.......",
    "...........KKHOOGYGOOOOOHHKKKKKKKKKKHHHHOOOOOOOOHHKK.......",
    "...........KKHOOGOOOOOHHHKKKK....KKKKKKHHHOOOOOOHKKK.......",
    "...........KKKOOOOOOHHHKKKK........KKKKKKHHHHOOHHKK........",
    "............KKHOOOOHHHKKKK............KKKKKHHHHHKKK........",
    "............KKHHOHHHKKKK................KKKKKKKKKK.........",
    "............KKKKHHKKKKK...................KKKKKKK..........",
    ".............KKKKKKKK......................................",
    "...............KKKK........................................"
  ] };

  const star6 = { x: -3, y: -2, rows: [
    "..........................KKK.............................",
    "........................KKKKKKK...........................",
    ".......................KKKKHKKKK..........................",
    "......................KKKHHOHHKKK.........................",
    "......................KKHGGGGOHKKK........................",
    ".....................KKKHYYYYGOHKK........................",
    ".....................KKHGYYYYYOHKKK.......................",
    "....................KKKHYYFFYYGOHKK.......................",
    "....................KKHHYYFFYYYOHKKK......................",
    "....................KKHGYFFFGYYGOHKKK.....................",
    "...................KKKHGYFFYGGYYOHHKK.....................",
    "...................KKHOYFFFYGGYYGOHKKK....................",
    "..................KKKHOYFFYYGGGYYGOHKKK...................",
    "..................KKHHGYFFYGGGGYYGOHHKK...................",
    "..................KKHOGFFFYGGGGGYYGOHKKK..................",
    ".................KKKHOYFFIYGGGGGYYGOHHKKKKKKKKK...........",
    ".................KKHHGYWWIYGGGGGGYYGOHKKKKKKKKKKKKKKKKK...",
    "...............KKKKHOGFWWIYGGGGGGYYGOHHHHHHHHHKKKKKKKKKK..",
    "..........KKKKKKKKHHOGFWWYYGGGGGGGYYGGGGGGGGOHHHHHHHHHKKK.",
    ".....KKKKKKKKKKKHHHOGFFWWYYGGGGGGGYYYYYYYYYYGGGGGGGGGHHKK.",
    "..KKKKKKKKKHHHHHHOGGYFFIIYYGGGGGGGGGGGGGGGYYYYYYYYYYYGHKKK",
    ".KKKKKHHHHHHOGGGGYIIIFFIIYGGGGGGGGGGGGGGGGGGGGGGGGGYGGOHKK",
    ".KKHHHHOGGGGGGIIIIIIIIIIIYGGGGGGGGGGGGGGGGGGGGGGGGYGGOOHKK",
    ".KKHOGGGGGIIIIIFFFIIIIIIYYGGGGGGGGGGGGGGGGGGGGGGGYGGOOOHKK",
    "KKKHOGGIIIIFFFFFFFIIIIIIGGGGGGGGGGGGGGGGGGGGGGGYYGGYOOOHKK",
    "KKHOGYYYFFFFFFFFIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGYYGGYOOOHKKK",
    "KKHHOGYYFFFFIIIIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGYYGGYOOOHKKK.",
    "KKKHOOGGYYYIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGYOOOHHKK..",
    ".KKHHOOOGYYYIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGYOOOHHKKK..",
    ".KKKHHOOOGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYGYOOOHHKKK...",
    "..KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGGGYYYYYGYOOOHHKKK....",
    "...KKKHHHOOGGYYYYGGGGGGGGGGGGGGGGGGGGGYYYYYGYGOOHHKKK.....",
    "....KKKKHHOOOGGYYYYGGGGGGGGGGGGGGGGGGGYYYYGYGOOHHKKK......",
    ".....KKKKHHHOOGGYYYYGGGGGGGGGGGGGGGGGGGYYGGGOOHHHKK.......",
    ".......KKKHHHOOGGYYYYYGGGGGGGGGGGGGGGGGYYGGOOHHHKKK.......",
    "........KKKHHHOOOGGYYYGGGGGGGGGGGGGGGGGGYYGOHHHKKK........",
    ".........KKKHHHHOOGYYYGGGGGGGGGGGGGGGGGGYYGGHHKKK.........",
    "..........KKKKHHHOGYYYGGGGGGGGGGGGGGGGGGYYGGOHKKK.........",
    "...........KKKKHHOGYYGGGGGGGGGGGGGGGGGGGGYYGOHHKK.........",
    ".............KKHHOGYYGGGGGGGGGGGGGGGGGGGGYYGOHHKK.........",
    ".............KKHOOGYYGGGGGGGGGYYGGGGGGGGGYYGGOHKK.........",
    "............KKKHOGGYYGGGGGGGYYYYYYGGGGGGGGYGGOHKKK........",
    "............KKHHOGGYYGGGGGGYYYGGYYYYGGGGGGYYGOOHKK........",
    "............KKHHOGYYYGGGGGYYGGGGGGGYYYYGGGGYGOOHKK........",
    "............KKHHOGYYGGGGYYYGYGGGGGGGGYYYYGGYGGOHKKK.......",
    "............KKHHOGYYGGGYYGYYGGOOGGGGGGGGYYYYYGOOHKK.......",
    "............KKHOOGYYGYYYGYGGOOOOOOGGGGGGGGGYYGOOHKK.......",
    "............KKHOOGYYYYGYYGOOOOOHOOOOOGGGGGGGGGOOHKK.......",
    "...........KKKHOOGYYYYYGOOOOOHHHHHOOOOOGGGGGGGGOOKKK......",
    "...........KKHHOGGYGYGGOOOOHHHHKKHHHOOOOOOGGGGGOOHKK......",
    "...........KKHHOGGYYGOOOOOHHHKKKKKKHHHOOOOOOGGOOOHKK......",
    "...........KKHOOGYGOOOOOHHHKKKKKKKKKKHHHOOOOOOOOHKKK......",
    "...........KKHOOGOOOOOHHHHKKKK....KKKKKHHHOOOOOOHKK.......",
    "...........KKHOOOOOOOHHHKKKK........KKKKKHHHHOOHKKK.......",
    "...........KKKHOOOOHHHHKKKK...........KKKKKHHHKKKK........",
    "............KKHHOHHHHKKKK...............KKKKKKKKK.........",
    "............KKKKHHHKKKKK..................KKKKK...........",
    ".............KKKKKKKKK....................................",
    "...............KKKKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 52;
    const swing = pulse(t, 3, 11, 13, 20) - .62 * pulse(t, 16, 23, 25, 34);
    const tiltBy = -.093 * swing;
    paint([star0, star1, star2, star3, star4, star5, star6][2 + Math.round(swing * 4)]);
    const r = Math.round(3.3 * pulse(t, 7, 12, 14, 21));
    if (r) shine(10 + Math.round(5 * tiltBy), 21 - Math.round(16 * tiltBy), r);
    return canvas;
  };
})();
return star_16bit;
},
function(){
const file_16bit = (() => {
  // ファイル　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251d32", B: "#475e8b", S: "#7b95c7", A: "#a6c7ea",
    C: "#d6e9ff", W: "#fffffb"
  };

  const sheet = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKK.................",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBKKK...............",
    ".KKKBBWWWWWWWWWWWWWWWWWWWWWCBKKK..............",
    "KKKBCWWWWWWWWWWWWWWWWWWWAWWWCBKKK.............",
    "KKBCWWWWWWWWWWWWWWWWWWWWAAWWWCBKKK............",
    "KKBCWWCCCCCCCCCCCCCCCCCWAAAAWCCBKKK...........",
    "KKBCWWWWWWWWWWWWWWWWWWWWAAAAAWCABKKK..........",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAWCABKKK.........",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAWCABKKK........",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAAWCABKKK.......",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAAAACSBKKK......",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAAAAACSBKKK.....",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAAAAAACSBKKK....",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAACSBKKK...",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAASBKKK..",
    "KKBCWCWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAASBKKK.",
    "KKBCWCWWWWWWWWWWWWWWWWWWCCCAAAAAAAAAAAAAASBKKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWACCCCCCAAAAAAAAAAASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWACCCCCCCCCCCAAAAAASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWACCCCCCCCCCCCCAAASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASBKK",
    "KKBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASBKK",
    "KKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKK",
    "KKBBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSBKK",
    "KKKBBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK",
    ".KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const fold = { x: 22, y: -1, rows: [
    ".KKK.................",
    "KBBBK................",
    "KBABBK...............",
    "KBACBBK..............",
    "KBACWWBK.............",
    "KBACWWWBK............",
    "KBACCWWWBK...........",
    "KBACCCWWWBK..........",
    "KBACWCCWWWBK.........",
    "KBACWCCCWWWBK........",
    "KBACWCCCCWWWBK.......",
    "KBACWCCCCCWWWBK......",
    "KBACWCCCCCCWWWBK.....",
    "KBACCCCCCCCCWWWBK....",
    "KBAACCCCCCCCCWWWBK...",
    "KBAAAAAAAAAAAAWWABK..",
    "KBSAAAAAAAAAAAAAAABK.",
    "KBBSSSSSSSSSSSSSSSSBK",
    ".KBBSSSSSSSSSSSSSSBBK",
    "..KBBBBBBBBBBBBBBBBBK",
    "...KKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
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
    const t = frame % 60;
    paint(sheet);
    const lift = pulse(t, 6, 15, 23, 33) + .36 * pulse(t, 34, 39, 40, 46);
    fold.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = fold.x + i, y = fold.y + j;
        const raise = Math.max(0, 17 - x + y + 8);
        dot(x, y - Math.round(raise * .23 * lift), row[i]);
      }
    });
    return canvas;
  };
})();
return file_16bit;
},
function(){
const grid_16bit = (() => {
  // グリッド　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201836", W: "#ffffff", a: "#123774", b: "#1963ba",
    c: "#1b99e2", d: "#42c6fc", n: "#91ecff"
  };

  const tile0 = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKK....",
    "...KKKcccccccccccccKKK...",
    "..KKKcdnnnnnnnnnndccKKK..",
    ".KKKcdnnnnnnnnnnnndccKKK.",
    "KKKcdnnnnWWWnnnnnnndccKKK",
    "KKadnnnnWWWWddddddnndcaKK",
    "KKadnnnWWWWWdddddddndcaKK",
    "KKadnnWWWWWddddddddddcaKK",
    "KKadnWWWWWdddddddddddcaKK",
    "KKadnWWWWddddddddddddcaKK",
    "KKadnWWWdddddddddddddcaKK",
    "KKadnddddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKacdddddddddddddddddcaKK",
    "KKaccdddddddddddddddccaKK",
    "KKabccdddddddddddddccbaKK",
    "KKaabccccdddddddddccbaaKK",
    "KKKaabcccccccccccccbaaKKK",
    ".KKKaabbbbbbbbbbbbbaaKKK.",
    "..KKKaabbbbbbbbbbbaaKKK..",
    "...KKKaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKK....."
  ] };

  const tile1 = { x: 28, y: -2, rows: [
    ".....KKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKK....",
    "...KKKcccccccccccccKKK...",
    "..KKKcdnnnnnnnnnndccKKK..",
    ".KKKcdnnnnnnnnnnnndccKKK.",
    "KKKcdnnnnWWWnnnnnnndccKKK",
    "KKadnnnnWWWWddddddnndcaKK",
    "KKadnnnWWWWWdddddddndcaKK",
    "KKadnnWWWWWddddddddddcaKK",
    "KKadnWWWWWdddddddddddcaKK",
    "KKadnWWWWddddddddddddcaKK",
    "KKadnWWWdddddddddddddcaKK",
    "KKadnddddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKacdddddddddddddddddcaKK",
    "KKaccdddddddddddddddccaKK",
    "KKabccdddddddddddddccbaKK",
    "KKaabccccdddddddddccbaaKK",
    "KKKaabcccccccccccccbaaKKK",
    ".KKKaabbbbbbbbbbbbbaaKKK.",
    "..KKKaabbbbbbbbbbbaaKKK..",
    "...KKKaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKK....."
  ] };

  const tile2 = { x: 28, y: 28, rows: [
    ".....KKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKK....",
    "...KKKcccccccccccccKKK...",
    "..KKKcdnnnnnnnnnndccKKK..",
    ".KKKcdnnnnnnnnnnnndccKKK.",
    "KKKcdnnnnWWWnnnnnnndccKKK",
    "KKadnnnnWWWWddddddnndcaKK",
    "KKadnnnWWWWWdddddddndcaKK",
    "KKadnnWWWWWddddddddddcaKK",
    "KKadnWWWWWdddddddddddcaKK",
    "KKadnWWWWddddddddddddcaKK",
    "KKadnWWWdddddddddddddcaKK",
    "KKadnddddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKacdddddddddddddddddcaKK",
    "KKaccdddddddddddddddccaKK",
    "KKabccdddddddddddddccbaKK",
    "KKaabccccdddddddddccbaaKK",
    "KKKaabcccccccccccccbaaKKK",
    ".KKKaabbbbbbbbbbbbbaaKKK.",
    "..KKKaabbbbbbbbbbbaaKKK..",
    "...KKKaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKK....."
  ] };

  const tile3 = { x: -2, y: 28, rows: [
    ".....KKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKK....",
    "...KKKcccccccccccccKKK...",
    "..KKKcdnnnnnnnnnndccKKK..",
    ".KKKcdnnnnnnnnnnnndccKKK.",
    "KKKcdnnnnWWWnnnnnnndccKKK",
    "KKadnnnnWWWWddddddnndcaKK",
    "KKadnnnWWWWWdddddddndcaKK",
    "KKadnnWWWWWddddddddddcaKK",
    "KKadnWWWWWdddddddddddcaKK",
    "KKadnWWWWddddddddddddcaKK",
    "KKadnWWWdddddddddddddcaKK",
    "KKadnddddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKadnWWddddddddddddddcaKK",
    "KKacdddddddddddddddddcaKK",
    "KKaccdddddddddddddddccaKK",
    "KKabccdddddddddddddccbaKK",
    "KKaabccccdddddddddccbaaKK",
    "KKKaabcccccccccccccbaaKKK",
    ".KKKaabbbbbbbbbbbbbaaKKK.",
    "..KKKaabbbbbbbbbbbaaKKK..",
    "...KKKaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKK....."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    [tile0, tile1, tile2, tile3].forEach((part, i) => {
      const step = t - i * 9;
      const jump = 3.4 * pulse(step, 0, 4, 5, 10) - pulse(step, 9, 11, 12, 16);
      paint(part, 0, -Math.round(jump));
    });
    return canvas;
  };
})();
return grid_16bit;
},
function(){
const info_16bit = (() => {
  // 情報　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const round = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKK.......................",
    "..................KKKKKKKKKKKKKKKKKK...................",
    "...............KKKKKKKKdddddddcKKKKKKKK................",
    ".............KKKKKKdddddddddddddddcKKKKKK..............",
    "............KKKKdddddddddddddddddddddcKKKK.............",
    "..........KKKKdddddddddddddnnndddddddddcKKKK...........",
    ".........KKKKddddddddddnnnnnnnnnnnddddddcKKKK..........",
    "........KKKdddddddddnnnnnnnnnnnnnnnnddddddcKKK.........",
    ".......KKKddddddddcnnnnnnnnnnnnnndcccddddddcKKK........",
    "......KKKdddddddcnnnnnnnnnnndddddddccccdddddcKKK.......",
    ".....KKKdddddddcnnnnnnnnnddddddddddcccccdddddcKKK......",
    ".....KKddddddccnnnnnnnndddddddddddddccccccddddcKKK.....",
    "....KKKdddddcnnnnnnnnnddddddddddddddcccccccdddccKK.....",
    "...KKKdddddcnnnnnnnnnddddddddddddcccccccccccdddcKKK....",
    "...KKdddddcnWWnnnnndddddddddcccccccccccccccccdddcKK....",
    "...KKdddddcWWWnnnndddddddccccccccccccccccccccdddcKKK...",
    "..KKKddddcnWWnnnnndddddcccccccccccccccccccccccddccKK...",
    "..KKddddcdWWWnnnndddddcccccccccccccccccccccccccddcKKK..",
    "..KKddddcnWWnnnnndddcccccccccccccccccccccccccccddccKK..",
    ".KKKdddddWWWnnnndddccccccccccccccccccccccccccccddccKKK.",
    ".KKddddcnWWnnnnndddcccccccccccccccccccccccccccccddcbKK.",
    ".KKddddcnnnnnnndddccccccccccccccccccccccccccccccddcbKK.",
    ".KKddddcWWWddddddcccccccccccccccccccccccccccccccddccKK.",
    "KKKdddccWWWdddddcccccccccccccccccccccccccccccccccdccKKK",
    "KKbdddccWWWdddddcccccccccccccccccccccccccccccccccdccbKK",
    "KKbdddcddddddddccccccccccccccccccccccccccccccccccdccbKK",
    "KKbdddcdddddddcccccccccccccccccccccccccccccccccccdccbKK",
    "KKbcddcdddddccccccccccccccccccccccccccccccccccccccccbKK",
    "KKbcddcdddccccccccccccccccccccccccccccccccccccccbcccbKK",
    "KKbbddcdcccccccccccccccccccccccccccccccccccccccbbccbbKK",
    "KKbbcddcccccccccccccccccccccccccccccccccccccccbbbccbbKK",
    "KKabcddccccccccccccccccccccccccccccccccccccccbbbbccbaKK",
    "KKKbcddccccccccccccccccccccccccccccccccccccccbbbbccbKKK",
    ".KKbbcddccccccccccccccccccccccccccccccccccccbbbbccbbKK.",
    ".KKbbccdccbccccccccccccccccccccccccccccccccbbbbbccbbKK.",
    ".KKabbcdcccbccccccccccccccccccccccccccccccbbbbbbcbbaKK.",
    ".KKKbbccdccbbbcccccccccccccccccccccccccccbbbbbbbcbbKKK.",
    "..KKabbccdccbbbccccccccccccccccccccccccbbbbbbbbcbbaKK..",
    "..KKabbcccccbbbbbccccccccccccccccccccbbbbbbbbbccbbaKK..",
    "..KKKabbcccccbbbbbbccccccccccccccccbbbbbbbddbbcbbaKKK..",
    "...KKabbbccccbbbbbbbbccccccccccccbbbbbbbbdddbcbbbaKK...",
    "...KKKabbbccccbbbbbbbbbbbbbbbbbbbbbbbbbbdddbcbbbaKKK...",
    "....KKKabbbcccbbbbbbbbbbbbbbbbbbbbbbbbddddbcbbbaKKK....",
    ".....KKaabbbcccbbbbbbbbbbbbbbbbbbbbbbddddbcbbbaaKK.....",
    ".....KKKaabbbbccbbbbbbbbbbbbbbbbbbbbdddbcbbbbaaKKK.....",
    "......KKKaabbbbcccbbbbbbbbbbbbbbbbbbddbcbbbbaaKKK......",
    ".......KKKaabbbbbcccbbbbbbbbbbbbbbbbbcbbbbbaaKKK.......",
    "........KKKaabbbbbbbccbbbbbbbbbbbbbbbbbbbbaaKKK........",
    ".........KKKaaabbbbbbbbbcccccccbbbbbbbbbaaaKKK.........",
    "..........KKKKaaabbbbbbbbbbbbbbbbbbbbbaaaKKKK..........",
    "...........KKKKaaaaabbbbbbbbbbbbbbbaaaaaKKKK...........",
    ".............KKKKaaaaaaabbbbbbbaaaaaaaKKKK.............",
    "..............KKKKKKaaaaaaaaaaaaaaaKKKKKK..............",
    "................KKKKKKKKaaaaaaaKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  const letter = { x: 16, y: 21, rows: [
    "..WWWWWWWWWWWa.....",
    ".aWWWWWWWWWWWca....",
    ".aWWWWWWWWWWWCa....",
    ".aWWWWWWWWWWWCa....",
    ".aWWWWWWWWWWWCa....",
    ".aacccWWWWWWWCa....",
    ".aaaaaWWWWWWWCa....",
    "ccccccWWWWWWWCa....",
    "ccccccWWWWWWWCa....",
    "ccccccWWWWWWWCa....",
    "ccccccWWWWWWWCa....",
    "ccccccWWWWWWWCa....",
    "ccccccWWWWWWWCa....",
    "ccccccWWWWWWWCa....",
    "ccWWWWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWWWWWa",
    ".WWWWWWWWWWWWWWWWWa",
    ".aWCCCCCCCCCCCCCCaa",
    ".aaaaaaaaaaaaaaaaaa",
    ".aaaaaaaaaaaaaaaaaa"
  ] };

  const point = { x: 20, y: 7, rows: [
    "....WWW....",
    "..CWWWWWC..",
    ".CWWWWWWWC.",
    ".WWWWWWWWW.",
    "CWWWWWWWWWC",
    "CWWWWWWWWWC",
    "CCWWWWWWWCC",
    "bCCWWWWWCCb",
    "aCCCWWWCCCa",
    ".bCCCCCCCb.",
    ".abbCCCbba.",
    "..aabbbaa..",
    "....aaa...."
  ] };

  const glint = { x: 8, y: 9, rows: [
    "....WWW",
    "....WWW",
    "...WWWW",
    "..WWWWW",
    ".WWWWW.",
    "WWWWW..",
    "WWWW...",
    "WWW...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 56;
    paint(round);
    const jump = pulse(t, 5, 11, 12, 17) + .48 * pulse(t, 17, 20, 21, 25);
    paint(letter);
    paint(point, 0, -Math.round(jump * 3));
    const wave = t * Math.PI / 28;
    paint(glint, Math.round(1.25 * Math.sin(wave)), -Math.round(1.2 * Math.sin(wave)));
    return canvas;
  };
})();
return info_16bit;
}
]);
