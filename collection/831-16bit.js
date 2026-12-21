window.pixelBatch("831-16bit",[
function(){
const slime_16bit = (() => {
  // スライム　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", X: "#48dadf",
    z: "#8affff", a: "#1e3574", b: "#1863bd", c: "#15b2ea",
    d: "#4ee3ff", n: "#92f7ff", p: "#ff99ad"
  };

  const gel = { x: -2, y: -2, rows: [
    "............................KKK.....................",
    "..........................KKKKKK....................",
    ".........................KKKKaKKK...................",
    ".........................KKaaaaKK...................",
    "........................KKKabaaKKK..................",
    "........................KKaabbaaKK..................",
    "........................KKabcbaaKKK.................",
    ".......................KKKabccbaaKK.................",
    ".......................KKaabccbaaKKK................",
    "......................KKKabcdccbaaKK................",
    ".....................KKKaabdddccaaKKK...............",
    "....................KKKaabcdnddcbaaKKK..............",
    "..................KKKKaabcdnnnddcbaaKKK.............",
    "................KKKKKaabbdnnnnddcbbaaKK.............",
    "...............KKKKaaabbcdnnnnnddcbbaKKK............",
    "..............KKKaaaabbcdnnnnnndddcbaaKKK...........",
    "............KKKKaaabbcddnnnnnndddddcbaaKKKK.........",
    "...........KKKKaaabbcdnnnnnnndddddddcbaaKKKK........",
    "..........KKKaaabbcdnnnnnnnddddddddddccaaaKKK.......",
    "........KKKKaabbbdnnnnnnnnddddddddddddccaaaKKK......",
    ".......KKKKaabbcdnnnnnnnddddddddddddddddcaaaKKK.....",
    "......KKKaabbbcnnnnnnddddddddddddddddddddcbaaKKK....",
    ".....KKKaabbcdnnndddddddddddddddddddddddddcbaaKK....",
    "....KKKaabbcnnnnddddddddddddddddddddddddKKKbbaKKK...",
    "....KKaabbcnnnnddddddddKKKdddddddddddddKKWWKbbaKKK..",
    "...KKKabcdnnnnndddddddKKWWKddddddddddddKKWWKcbaaKK..",
    "..KKKabcddnnnnddddddddKKWWKddddddddddddKKKKKdcbaKKK.",
    "..KKabbcdnnnnnddddddddKKKKKddddddddddddKKKKKdcbaaKK.",
    ".KKKabcdnnnnndddddddddKKKKKddddddddddddKKKKKddcbaKK.",
    ".KKabbcdddddddddddddddKKKKKddddddddddddKBBBKddcbaKKK",
    ".KKabcddddddddddddddddKBBBKdddddddddddddKKKdddcbbaKK",
    "KKKabcdddddddddddddddddKKKddddddddddddddddddpppbbaKK",
    "KKabcddddddddddddddpppdddddddKKdddddKKdddddpppppbaKK",
    "KKabccdddddddddddpppppppdddddKKKdddKKKddddddpppbbaKK",
    "KKabccdddddddddddddpppddddddddKKKKKKKdddddddcccbbaKK",
    "KKabbccdddcddddddddddddddddddddKKKKKdddddnnnccbbaaKK",
    "KKaabcccccccddddddddddddddddddddddddddddnnnnncbbaaKK",
    "KKaabcccccccddddddddddddddddddddddddddddcnnncbbbaaKK",
    "KKaabbccccccccddddddddddddddddddddddddddccccbbbbaaKK",
    "KKKabbbccccccccccdddddddddddddddddddccdddXccbbbaaKKK",
    ".KKaabbbbcccXXXXXcccccccccccccccccccXXXdXccbbbaaaKK.",
    ".KKKaabbbbcccXXXXXXXXXXXXXXXXXXXXXXXXXXXcbbbbaaaKKK.",
    "..KKKaaabbbbbccXXzzzzzXXXXXXXXXXXXXXXXbbbbbbaaaKKK..",
    "...KKKaaabbbbbbbbzzzzzzzzzzXXXXXXXXbbbbbbbaaaaKKK...",
    "....KKKKaaaabbbbbbbbbzzzzzzXXXXbbbbbbbbaaaaaKKKK....",
    ".....KKKKKaaaaaabbbbbbbbbbbbaaaaaaaaaaaaaaKKKKK.....",
    ".......KKKKKKKaaaaaaaaaaaaaaaaaaaaaaaaKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const gloss = { x: 5, y: 14, rows: [
    "................WWW.",
    "...............WWWWW",
    "................WWW.",
    "....................",
    "....................",
    ".........WWWW.......",
    ".......WWWWWW.......",
    ".....WWWWWWWW.......",
    "....WWWWWWWW........",
    "....WWWWWWW.........",
    "...WWWWWW...........",
    "....WWWW............",
    "....................",
    "....................",
    ".WW.................",
    "WWWW................",
    ".WW................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const t = frame % 36;
    const squeeze = pulse(t, 2, 6, 7, 11);
    const stretchUp = pulse(t, 7, 11, 12, 17);
    const wobble = pulse(t, 13, 17, 18, 22) - .5 * pulse(t, 18, 22, 23, 27);
    const scale = 1 - .14 * squeeze + .10 * stretchUp - .05 * wobble;
    stretch(gel, 24, 45, 1 + (1 - scale) * .59, scale);
    const slip = Math.round(2 * pulse(t, 6, 10, 11, 14) - 2 * pulse(t, 11, 14, 15, 20));
    paint(gloss, Math.round((scale - 1) * 9), Math.round((1 - scale) * 22) + slip);
    return canvas;
  };
})();
return slime_16bit;
},
function(){
const goblin_16bit = (() => {
  // ゴブリン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", V: "#1b482c", N: "#3a802e",
    U: "#74b636", L: "#b8e14f"
  };

  const farEar = { x: 32, y: 2, rows: [
    "..................KK.",
    "................KKVVK",
    ".............KKKVVVVK",
    "...........KKVVVVUUVK",
    "........KKKVVVVUUUUK.",
    ".....KKKVVVVVUUUUUVK.",
    "...KKVVVVVVUUUUUUUVK.",
    ".KKVVVVVVUUUUUUNUVVK.",
    "KVVVVVVUUUUUUNNUUVK..",
    "KVVVVUUUUUUUNNNUVVK..",
    "KVVUUUUUUUNNNNUVVK...",
    "KVVUUUUUNNNNNUVVK....",
    "KVVVUUUNNNNNUVVK.....",
    "KVVVUUUUNNNNVVK......",
    ".KVVVUUUUUNVVK.......",
    ".KVVVUUUUVVVK........",
    ".KVVVVUUVVVK.........",
    ".KVVVVUVVVK..........",
    ".KVVVVVVKK...........",
    ".KVVKKKK.............",
    "..KK................."
  ] };

  const feet = { x: 6, y: 32, rows: [
    "......KKKK...........................",
    ".....KKKKKKKK......KKKKKKK...........",
    "....KKKVVKKKKKKK..KKKKKKKKKKKKK......",
    "....KKVVVVVVKKKKKKKKVVVVVKKKKKKK.....",
    "...KKKVNNVVVVVVKKKKKVVVVVVVVVVKKK....",
    "..KKKVVNNNNNVVVVVKKKVVVNNNVVVVVKK....",
    "..KKVVVNNNNNNNVVKKKVVVVVNNNNNNVKKK...",
    ".KKKVVVNNNNNNVVKKKKVVVVVVVNNNNVVKK...",
    ".KKVVVVNNNNNNVVKKKKKKKVVVNNNNNVVKK...",
    ".KKKVVVNNNNNVVKKK.KKKKKVVNNNNVVKKK...",
    "..KKKVVNNNNVVKKK...KKKVVNNNNVVKKKK...",
    "..KKKKVNNNNVVKKK...KKVVNNNNVVKKKKKK..",
    ".KKKNNNNNNNNNNKKK..KKVNNNNNNNNNNNKKK.",
    "KKKNUUUUUUUUUNNKKKKKKNUUUUUUUUUUNNKKK",
    "KKVNUUUUUUUUUNNVKKKKVNUUUUUUUUUUNNVKK",
    "KKKVNNNNIINNIIVKKKKKKVNNNNNNIINNIIKKK",
    ".KKKVVVVIIVVIIKKK..KKKVVVVVVIIVVIIKK.",
    "..KKKKKKKKKKKKKK....KKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKK......KKKKKKKKKKKKKK.."
  ] };

  const torso = { x: 0, y: 18, rows: [
    "............KKKKKKKKKKK..........................",
    "...........KKKKKKKKKKKKKKKKKKKKK.................",
    "..........KKKVVVVVVVVVKKKKKKKKKKK................",
    "..........KKVVVVVVVVVVVVVVVVVVVKK................",
    ".........KKKVVNNNNNNNNNNNNNNNVVKKKKKKKK..........",
    ".........KKVVVUUUUUVNNNNNNNNNNVVKKKKKKKK.........",
    "........KKKVVUUUUUUVNNNUUUNNNNNVVVVVVVKKK........",
    ".......KKKVVUUUUUUUVUUUUUUUUUUNNVNNNNVVKKK.......",
    "......KKKVLLUUUUUUUVUUUUUUUUUUUUVNNNNNVVKKK......",
    ".....KKKVLLLUUUUUUUVUUULLLLLLLLUVNNNNNNVVKKK.....",
    "....KKKVLLLUUUUUUUVVUUULLLLLLLLUVNNNNNNNVVKKK....",
    "...KKKVLLLUUUUUUUVVVUUUULLLLLLUUVVNNNNNNNVVKKK...",
    "..KKKVNNNUUUUUUUVVVUUUUULLLLLLUUNVVNNNNNNNNVKKK..",
    ".KKKUUUUUNNUUUUVVVUUUUHOOOHLLUUUNNVVNUUUUUUUNKKK.",
    "KKKUUUUUUUNVUVVVVTTTTHOGGOOHKKKKKVKVVULLLLLUNNKK.",
    "KKUUUUUUUUUNVVVVKKKKKHOHHHOHKKKKKjKKUULLLLLUUNKKK",
    "KKUUUUUUUUUNVVHHHHHJJHHOOOHHJJJHHHKKUULLLLLUUNVKK",
    "KKUUUUUUUUUNVHHHHHHJJJHHHHHJJJHHHHjKUUUUUUUUUNVKK",
    "KKUUUUUUUUUNVHHHHHHJJJJJJJJJJHHHHHHKVUUUUUUUNNVKK",
    "KKUUUUUUUUUNVHHHHHJJJJHHJJJJjjjHHHHjKUUUUUUUNVKKK",
    "KKKUUVUUUVNVHHHHHHJJHjjHHHJHjVVKjjjjKVVVNNNVVVKK.",
    ".KKVUVUUUVNVjjjHHHHHjVjjjHHjjVVKKKKKKKVVVVVVVKKK.",
    ".KKVVVNNNVVVKKKjjHjjKKKKjjjjKKKKKKKKKKKKVVVKKKK..",
    ".KKKVVVVVVVKKKKKKjjKKKKKKKjKKKKK.....KKKKKKKKK...",
    "..KKKKVVVKKKK.KKKKKKK..KKKKKK..........KKKKK.....",
    "...KKKKKKKKK....KKKK.....KKK.....................",
    ".....KKKKK......................................."
  ] };

  const face = { x: 9, y: -2, rows: [
    ".............KKK.....................",
    ".......KKK..KKKKK....................",
    "......KKKKK.KKNKKK..KKKKK............",
    "......KKNKKKKKNNKKKKKKKKKK...........",
    ".....KKKNNKKKNUNNKKKKNNNKK...........",
    ".....KKNUNKKKUUNNNNNUNNKKKKK.........",
    "....KKKNUUNKNUUUNNUUUNNVKKKKK........",
    "....KKNNUUUVUUUUUUUUNNUUNVVKKK.......",
    "...KKKNNUUUNUUUUUUUULLLLUNNVKKK......",
    "...KKNNNUUUUUUUUUULLLLLLLLNNVKKK.....",
    "..KKKNNNUUUUUUNNLLLLLLLLLLLLVVKKKK...",
    "..KKVNNNUUNNNNLLLLLLLLLLLLLLLVKKKKK..",
    ".KKKVNNNNNNNLLLLLLLLUUUUUUUUUUVVVKK..",
    ".KKVNNNNNNVVVLLLLLUUUUUUUUUUUVVVVKK..",
    ".KKVNNNNUUVVVVVLUUUUUUUUUUUVVVVVKKK..",
    ".KKVNNNUUUUUVVVVVUUUUUUUUUVVVVKNVKK..",
    "KKKVNNNUUUUUKKVVVVVUUUNUUUVVWWKNVKKK.",
    "KKVNNNUUUUUUKKKWVVVUUNLNUUKKKKKUVVKK.",
    "KKVNNNUUUUUUKKKKKKUUNNLLLNKKKKKUNVKKK",
    "KKKNNNUUUUUUKKKKKKUNNLLLLLNOOOKUNVVKK",
    ".KKVNNNUUUUUKOOOOKUNNNNNNNNNKKUNNVVKK",
    ".KKKNNNUNNNUUKKKKUUUNNNNNNNUUUUNNVVKK",
    "..KKNNNUUUUUUUUUUUUUNNNNNNUUUUKKKVKKK",
    "..KKKNNNUUUNNUUKFFKUUUUUUUUUKFFKKVKK.",
    "...KKNNNNNUUUUUKKFFFFKKUUUKFFFFNVKKK.",
    "...KKKNNNNNNUUUUUUFFFKKKKKKKFFNVVKK..",
    "....KKVVNNNNNNNNNNFFUUKKKKKNNFVVKKK..",
    "....KKKVVVNNNNNNNNNFNNNNNNNNVVKKKK...",
    ".....KKKKVVVNNNNNNNNNNNNNNVVVKKKK....",
    "......KKKKKVVVVVVVVVVVVVVVVKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKK........."
  ] };

  const ear = { x: -5, y: 1, rows: [
    ".KKK.....................",
    "KKKKKK...................",
    "KKVKKKKK.................",
    "KKVVVKKKKK...............",
    "KKVUVVVKKKKK.............",
    "KKKUUUVVVKKKKK...........",
    ".KKVULUUVVVKKKKK.........",
    ".KKVUULLUUVVVKKKKK.......",
    ".KKVUUNULLUUVVVKKKKKKK...",
    ".KKKUUUNNULLUUVVVKKKKKKK.",
    "..KKVUUNNONULUUUVVVVVKKKK",
    "..KKVUUUNNOONUUUUUUUV....",
    "..KKKVUUNNNOOONUUUUUU....",
    "...KKKVUUNNOOOOONUUUU....",
    "....KKKVUNNNOOOOONNUU....",
    ".....KKVVUNNNOOOONUUU....",
    ".....KKKVVUUNNNONUUUU....",
    "......KKKVVUUUNNUUUUU....",
    ".......KKKKVVUUUUUUUU....",
    "........KKKKKVVUUUUVV....",
    "..........KKKKKVVVVKK....",
    "............KKKKKKKKK....",
    "..............KKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = Math.round(Math.sin(t * Math.PI / 12));
    const twitch = pulse(t, 9, 12, 13, 17) + .55 * pulse(t, 17, 19, 20, 23);
    paint(feet);
    paint(torso, 0, lift);
    tilt(farEar, 36, 16, .22 * pulse(t, 29, 32, 34, 39), lift, lift);
    paint(face, lift, lift);
    tilt(ear, 15, 17, .25 * twitch, lift, lift);
    return canvas;
  };
})();
return goblin_16bit;
},
function(){
const orc_16bit = (() => {
  // オーク　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#af6058",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#223938", N: "#466355", U: "#799865",
    L: "#acca7b", s: "#de9977", t: "#ffdab3"
  };

  const waist = { x: 6, y: 30, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "..KKKHHHHHHHHHHJJJJJJHHHHHHHHHHHHDKKK....",
    "..KKDHHHHHHHHHHJJJJJJJJJJJJJHHHHHDDKK....",
    "..KKDHHHHHHHHHHJJJJJJJJJJJJJHHHHHHDKK....",
    "..KKDHHHHHHHHHHHJJJJJJJJJJJHHHHHHHDKK....",
    "..KKHHHHHHHHHHHHJOOJJJJJJJJHHHHHHHDKK....",
    ".KKKHHHHHHHHHHHHJOOOJJJJJJHHHHHHHHDKKK...",
    ".KKDHHHHHHHHHHHHJJOOJJJJJJHHHHHHHHHDKK...",
    ".KKDDDDDHHHHHHHDDJOOOJJJJHHHHHHHHHHDKK...",
    ".KKDDDDDDDDDDDDDDJJOOJJJJDHHHHHDDDDDKK...",
    ".KKKVUUUUDDDDDDDKJJOOJJJVDDDDDDUUNVKKK...",
    "..KKVNNNNNNNNNVKKKKKJJJJVUNNNNNNNNNNKKK..",
    ".KKKNUUUUUUUUNNKKKKKKKKKVNUUUUUUUUUNNKKK.",
    "KKKNUUUUUUUUUUNNKKKKKKKKNUUUUUUUUUUUNNKKK",
    "KKVNUUUUUUUUUUNNVKK..KKVNUUUUUUUUUUUNNVKK",
    "KKKVNUUUIIIUUIIVKKK..KKKVNUUUUIIIUUIIVKKK",
    ".KKKVNNNIIINNIIKKK....KKKVNNNNIIINNIIKKK.",
    "..KKKVVVIIIVVIIKK......KKKVVVVIIIVVIIKK..",
    "...KKKKKKKKKKKKKK.......KKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKK.........KKKKKKKKKKKKK..."
  ] };

  const muscle = { x: -3, y: 13, rows: [
    "...........KKKKKKK...KKKKKK...............................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK.........................",
    ".......KKKKKNNNNNKKKKKVVVVKKKKKKKKKKKKKK.KKKKKKKK.........",
    "......KKKUUUUUUUUUNNVVVVVVVVVVVVKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKUUUUUUUUUUUNNVVNNNNNVVVVVVVVVVVKKKUUUUUNKKKK......",
    "....KKKUVLLLLLLUUUUUNNNNNNNNNNNNNNNNNVVVUULLLUUUUNKKK.....",
    "...KKKVLLVLLLLLLUUUUUNNNNNNNNNNNNNNNNNNULLLLLLLUUUNKKK....",
    "...KKUUVLLVVLLLLUUUUUUNNNNNNNNNNNNNNNNUULLLLLLLUUUUNKKK...",
    "...KKULLVLLLVLLLLUUUUUNNUUUUUUUUUUNNNNULLLLLLLLLUUUNNKK...",
    "..KKKUULLVVLLVLLUUUUUUNNUUUUUUUUUUUUUUUULLLLLLLUUUUNNKK...",
    "..KKVUULLLLVLLLLUUUUUUNNVUUUUUUUUUUUUUUULLLLLLLUUUVVNKKK..",
    "..KKVUUULLLLVLLUUUUUUUNNVUUUUUUUUUUUUVUUUULLLUUVVVVVNVKK..",
    "..KKVUUUUUUUUUUUUUUUUUNNVUUUUUUUUUUUUVUUUUUVVVVVVNNVVVKK..",
    "..KKVVVVVVVVUUUUUUUUUUNNVLLLUUUUUUUUUVUUUVVVVVVNNNNVVVKK..",
    "..KKVNUUUUUUUUUVVVVUUNNNVLLLLLLUUUUUUUNUUVVVNNNNNNNNVKKK..",
    "..KKVNUUUUUUUUNNNNVUNNNVLLLLLLLLLUUUUUVNUVNNNNNNNNNNVKKK..",
    ".KKKNNUUUUUUUUNNNNVNNNNVLLLLLLLLUUUUUUVVNVNNNNUUUUNNVVKK..",
    ".KKVNNUUULLLUNNNNNVNNNVVUUULLLLUUUUUUUUVVNVNNNUUUUNNNVKK..",
    "KKKNNNULLLLLUUNNNNVNNVVUVVVVUUUUUVVVUUUUVVVNNNUUUUUNNVKK..",
    "KKVNNNULLLUUUUNLLNNNVVNNUUUUVVVVVUUUVVVVUVVNNNUNNNNNNVKKK.",
    "KKVNNUUUUUUUUUNLLLLLNNNNNUUUUUUUUUUUUUUUUUVVNUUUUUUUNNVKK.",
    "KKVNNUUUUUUUUUNNLLLLNNNNNNNNNNNNNUUUUUUUUNVVUUUUUUUUUNVKK.",
    "KKVNNUUUUUUUUNNNLLLLNNNNNNNNNNNNNNNNNNNNNNVVUUUUUUUUUNNKK.",
    "KKVNNUUUUUUUUNNNNNNNNVVVVVVVVVVVVVVVVVVVVVVUUUUUUUUUUUNKKK",
    "KKVNNUUUUUUUUNNNNNNNNKKKKKKKKKKKKKKKKKKKKKVUUUUUUUUUUUNVKK",
    "KKVNNNNVNNNUVUNNNNNNNKKKKKKKKKKKKKKKKKKKKKKUUUUUUUUUUUNVKK",
    "KKVVNNNVNNNNVNNNNNNNKKK..................KKVUUUVUUUVUNNVKK",
    "KKKVVNNVNNNNVNNNNNVKKK...................KKVUUUVUUUVUNVKKK",
    ".KKKVVNVNNNNVNNNVVKKK....................KKVVUUVUUUVNVVKK.",
    "..KKKKVVNNNNVNNNVKKK.....................KKKKVVVNNNVVVKKK.",
    "...KKKKVVVVNNNNVVKK.......................KKKKVVVVVVVKKK..",
    ".....KKKKKKVVVVVKKK.........................KKKKVVVKKKK...",
    "......KKKKKKKKKKKK...........................KKKKKKKKK....",
    "..........KKKKKKK..............................KKKKK......"
  ] };

  const belt = { x: 13, y: 32, rows: [
    ".............KKKKKKK........",
    "..KKKKKKKKKKKHOOOOOHKKKKKK..",
    ".KjHHHHHHHHHHYYYYYYYHHHHHjK.",
    "KjOOOjjOOIOOHGHHHHHOHTOjjOjK",
    "KjJJJjjJIIIJHGHHHGGGHTTjjHjK",
    "KjHJJjjJJIJJHGHHHGGGHTJjjHjK",
    "KjjHHjjHHHHHHOHHHHHOHHHjjjjK",
    ".KjjjjjjjjjjHHOOOOOHHjjjjjK.",
    "..KKKKKKKKKKKHHHHHHHKKKKKK..",
    ".............KKKKKKK........"
  ] };

  const head = { x: 4, y: -2, rows: [
    "........................KKKK..................",
    "..................KKK.KKKKKKKKK...............",
    "................KKKKKKKKKDDKKKKK..............",
    "..............KKKKKDKKKDDDDDDDKKKK............",
    "............KKKKKDDDDDDDDDDDDDDKKKK...........",
    "..........KKKKKDDDBDDDDDDDDDDDDDDKKK.....KKKK.",
    ".........KKKKDDDBBDDDDUUUUUUDDDDDDKKKKKKKKKKKK",
    ".KKKK....KKDDDDBDDDDULLLLLLLLLUUUVVKKKKKKKVVKK",
    "KKKKKKKKKKKDDDDDDDUULLLLLLLLLLLLUNVVKKVVVVVVKK",
    "KKVVKKKKKKDDDDDDDUULLLLLLLLLLLLLLUNVVVVVVNNVKK",
    "KKKVVVVVKKDDDDVVVLLLLLLLUUUUUUUUUUUVVVVNNNNVKK",
    ".KKVNNVVVDDDDDVVVVVLLLLLUUUUUUUUUVVVVVNNNNVKKK",
    ".KKKVNNVVVDDDDDLVVVVVVLUUUUUUUUUVVVVKNNNNNVKK.",
    "..KKVNNNVVVVVDDUKKVVVVVVUUUUUUUUVVWWKNNNNVVKK.",
    "..KKKVNNVVVVVDUUKKKWWVVVUUUUUUUUKKKKKNNNNVVKK.",
    "...KKVVNNVVVVVUUKKKKKKUUUUUUUUUUKGGGKNNNVVKKK.",
    "...KKKVVNVVVVVUUKGGGGKUUUUUUUUUUUKKKUNVVKKKK..",
    "....KKKKVVVVVVUUUKKKKUUUUUUUUUUUUUUUUNVKKKK...",
    ".....KKKKVVNNUUUHWUUUUUUUUUUUUUUUUUUUNVFKK....",
    ".......KKKVNNNUUHIWUNUUUUUUUUUUUUUUUUNFFKK....",
    "........KKVVNNNUUHWWNNNUUUUUUUUUUNNNNHFFKK....",
    "........KKKVNNNUUHIWHUUUUUUUUUUUUUUUUFFHKK....",
    ".........KKVVNNNUNHWWIHUUUUUUUUUUUUUFFFHKK....",
    ".........KKKVNNNUUHIWWIIHUUUUUUUUUKHFFFHKK....",
    "..........KKVVNNNNHHWIIIHKKKKUUUKKHFFFHHKK....",
    "..........KKKVNNNNNHIIIHHKKKKKKKKKHHFHHVKK....",
    "...........KKVVNNNNHHIIHUUUUKKKKKUHHHUVKKK....",
    "...........KKKVNNNNNUHHHUUUUUUUUUUUUNVKKK.....",
    "............KKVVVNNNNNNULLLLLLLUUUNNVVKK......",
    "............KKKKVVVNNNNNNNNNNNNNNNNVVKKK......",
    ".............KKKKKVVVNNNNNNNNNNVVVVVKKK.......",
    "...............KKKKKVVVVVVVVVKKKKKKKKK........",
    ".................KKKKKKKKKKKKKKKKKKKK.........",
    "...................KKKKKKKKKKK................"
  ] };

  const snout = { x: 27, y: 13, rows: [
    "...KKKKKKKKK...",
    "..KHOtttttOHK..",
    ".KHOsssssssOHK.",
    "KHOsKsssssKsOHK",
    "KHOKKKsssKKKOHK",
    "KHHOKsssssKOHHK",
    ".KHHOOOOOOOHHK.",
    "..KHHHHHHHHHK..",
    "...KKKKKKKKK..."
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
    const sniff = pulse(t, 10, 13, 16, 21) + pulse(t, 20, 23, 25, 30);
    const up = Math.round(2 * sniff);
    paint(waist);
    paint(muscle, 0, -up);
    paint(belt);
    paint(head, 0, -Math.round(sniff));
    paint(snout, Math.round(sniff), -Math.round(sniff));
    return canvas;
  };
})();
return orc_16bit;
},
function(){
const skeleton_16bit = (() => {
  // スケルトン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#705864", W: "#fffefd",
    I: "#ffdf9e", F: "#fff4d6", y: "#998473", w: "#dfc6a3"
  };

  const bones = { x: 5, y: 19, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKK.........",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "KKKByyyyyyyyyyyyyyyyyyyyyyyBKKK......",
    "KKBFFFFFFFFFFFFFFFFFFFFFFFFFBKK......",
    "KKBywwwwwwwwwwwwwwwwwwwwwwyyBKK......",
    "KKBByyyyyyyyyyyyyyyyyyyyyyyBBKK......",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".KKKKFWWWFKKKBBFIIBBKKKKFFFFFKK......",
    "..KKKFFFFWWWWFFFIIBBFFFFFFFFFKK......",
    "...KKKKKKFFFFFFFIIBBFFFFFKKKKKK......",
    "...KKKKKKKKKKBBFIIBBKKKKKKKKKK.......",
    "...KKKFFFFKKKBBFIIBBKKKFFFFKK........",
    "..KKKKFFFFFFFFBFIIBBFFFFFFFKK........",
    ".KKKKKKKKFFFFFBFIIBBFFFFKKKKKK.......",
    ".KKBFFFFBBBBKBBFFFBBBBBBFFFBKK.......",
    ".KKKBFFFFFFFFBBFFBBBFFFFFFBKKK.......",
    "..KKBBFFFFFFFFFBBBFFFFFFFBBKK........",
    "..KKKBBFFFFFFFFFFFFFFFFFBBKKK........",
    "...KKBBBBFFFFFFFFFFFBBBBBFBKK........",
    "..KKKFBBBBBBBBBKKKBBBBBFFFFKKK.......",
    "..KKBFFFBBBBKKKKKKKKKBFFFFFBKK.......",
    "..KKBFFFFFBKKKKK.KKKKBFFFFFBKK.......",
    "..KKBBFFFBBKK......KKBBFFFBBKK.......",
    "..KKKBBBBBKKK......KKKBBBBBBKK.......",
    "..KKFFBBBBKKKKK.....KKFBBBBBKKKKKK...",
    "..KKFFFFBBKKKKKK....KKBFFFBBKKKKKKK..",
    ".KKKyyyyyyyyyyKKK...KKByyyyyyyyyyKKK.",
    "KKKyFFFFFFFFFFyKKK.KKKyFFFFFFFFFFyKKK",
    "KKBywwwwwywwyyyBKK.KKBywwwwwywwyyyBKK",
    "KKKByyyyyyyyyyBKKK.KKKByyyyyyyyyyBKKK",
    ".KKKBBBBByBByBKKK...KKKBBBBByBByBKKK.",
    "..KKKKKKKKKKKKKK.....KKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKK.......KKKKKKKKKKKK..."
  ] };

  const skull = { x: 2, y: -2, rows: [
    "............KKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKBBBBBBBBBBBBBKKKKK.......",
    "......KKKKKBBBwwFFFFFFFFFFBBKKKKK.....",
    ".....KKKKBBBFFFFWWWWWWWWWFFFBBKKKK....",
    "....KKKBBBFFFWWWWWWWWWWWFFFFFwBBKKK...",
    "...KKKBBwFFWWWWWWWWWWWWFFFFFFFFwBKK...",
    "...KKBBwFFWWWWWWWWWWWWFFFFFFFFFFwKKK..",
    "..KKKBwFFyWWWWWWWWFFFFFFFFFFFFFFFBKKK.",
    ".KKKBwFFFWyyWFFFFFFFFFFFFFFFFFFFFwBKK.",
    ".KKBwFFFWWWWyFBBBFFFFFFFFFFFFFFFFFBKKK",
    ".KKBwFFWWWWWyBBKKKBFFFFFFFFFFBKKKFwBKK",
    ".KKBwFWWWWWyKKKKKKKKKFFFFFFFBKKKKKFBKK",
    "KKKBwFFFFFByKKKKKKKKKKFFFFFBKKKKKKKBKK",
    "KKBwFFFFFFBKKKKKKKKKKKFFFFFBKKKKKKKBKK",
    "KKBwFFFFFBKKKKKKKKKKKKKFFFBKKKKKKKKKKK",
    "KKBwFFFFFBKKKKKDDDKKKKKFFFBKKKKDKKKKKK",
    "KKBwwFFFFBKKKKDDDDDKKKKFFFBKKKDDDKKKKK",
    "KKKBwwFFFFBKKDDDDDDDKKFFKFFBKDDDDDKBKK",
    ".KKKBwwwFFBKKKDDDDDKKKFFKKFBKKDDDKKBKK",
    "..KKBBwwwFFBKKKDDDKKKFFKKKFFBKKDKKBKKK",
    "..KKKBBBwwwwBBBKKKBFFFFKKKKFFBKKKBBKK.",
    "...KKKBBBwwwwwBBBFFFFFKKFKKFFwwBBBKKK.",
    "....KKKKBBBBBBBwwwFKFFFFKFFFKwBBKKKK..",
    ".....KKKKKKKKKKBBwwKwwwwKwwwKBBKKKK...",
    ".......KKKKKKKKKBBBKBBBBKBBBKBKKK.....",
    "..............KKKKKKKKKKKKKKKKKK......",
    "...............KKKKKKKKKKKKKKKK......."
  ] };

  const jaw = { x: 13, y: 18, rows: [
    ".KK....................",
    "KKKKKKK................",
    "KKBKKKKKKKKKKKKKKKKK...",
    "KKBFKKKKKKKKKKKKKKKKK..",
    ".KKBFFKKKKKKKKKKKKKKKK.",
    ".KKBBFFFKFFFFKFFFKFFFK.",
    ".KKBBFFFKFFFFKFFFKFFBKK",
    "..KKBBFFFFFFFFFFFFFBBKK",
    "...KKBBFFFFFFBBBBBBBKK.",
    "....KKBBBBBBBKKKKKKKK..",
    "......KKKKKKKKKKKKK...."
  ] };

  const arm = { x: -1, y: 20, rows: [
    "......KKKKK.....",
    ".....KKKKKKK....",
    "....KKKFFFKKK...",
    "...KKKFFFFFKKK..",
    "...KKBFFFFFBKK..",
    "...KKBFFFFFBKK..",
    "...KKBBFFBBBKK..",
    "...KKKBFFBBKKK..",
    "...KKBFFFBKKK...",
    "..KKKBFFBBKK....",
    ".KKKFFFFBBKK....",
    "KKKFFFFFBKKK....",
    "KKBFFFFFBKK.....",
    "KKBFFFFFBKK.....",
    "KKBBFFFBBKK.....",
    "KKKBBFFBKKK.....",
    ".KKKBFFFBKKKK...",
    "..KKBBFFFBKKKK..",
    "..KKBBBwwwwwKKK.",
    "..KKKBwFFFwwwKKK",
    "...KKBFFFFFwwBKK",
    "...KKBwFFFwwwBKK",
    "...KKBBwywwyBBKK",
    "...KKKBByBByBKKK",
    "....KKKKyBByKKK.",
    ".....KKKKKKKKK..",
    ".......KKKKKK..."
  ] };

  const far = { x: 30, y: 22, rows: [
    ".KKKKKK.......",
    "KKKKKKKK......",
    "KKBFFBKKK.....",
    "KKBFFFBKK.....",
    "KKBBFFBKKK....",
    "KKBBFFFBKKK...",
    "KKKBBFFFBKKK..",
    ".KKBBBFFFBKK..",
    ".KKKBBBFFFKKK.",
    "..KKKBFFFFFKKK",
    "...KKBFFFFFBKK",
    "...KKBFFFFFBKK",
    "...KKBBBFFBBKK",
    "...KKKBFFFBKKK",
    "...KKKBFFBBKK.",
    "..KKKBFFFBBKK.",
    ".KKKwwwwwBKKK.",
    "KKKwFFFwwwKKK.",
    "KKBFFFFFwwBKK.",
    "KKBwFFFwwwBKK.",
    "KKBBwwywwyBKK.",
    "KKKBBByBByKKK.",
    ".KKKKByBKyKK..",
    "..KKKKKKKKKK..",
    "....KKKKKKK..."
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
    const swing = Math.sin(t * Math.PI / 18);
    const open = [0, 1, 2, 2, 1, 0][t % 6];
    tilt(far, 34, 25, swing * .13);
    paint(bones);
    tilt(arm, 7, 25, -.18 * swing);
    paint(skull);
    paint(jaw, 0, t < 18 ? open : 0);
    return canvas;
  };
})();
return skeleton_16bit;
},
function(){
const zombie_16bit = (() => {
  // ゾンビ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#733828", J: "#aa5128", F: "#fff2ce",
    V: "#193b41", Q: "#24575b", Z: "#469687", X: "#77c9a8",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa"
  };

  const legs = { x: 2, y: 29, rows: [
    "......KKKKKKKKKKKKKKKKKKKKK............",
    ".....KKKKKKKKKKKKKKKKKKKKKKK...........",
    ".....KKDDDDDDDDDDDDDDDDDDDKK...........",
    "....KKKDDDDDDDDDDDDDDDDDDDKK...........",
    "....KKDDDDDDDDDDDDDDDDDDDDKK...........",
    "....KKDDBBBBBBBBBBBBBBBDDDKK...........",
    "....KKDDBBBBBBBBBBBBBBBDDDKK...........",
    "...KKKDDBBBBBBBBBBBBBBBBDDKKK..........",
    "...KKDDDBBBBBBBBBBBBBBBBDDDKK..........",
    "...KKDDDBBBBBBBBBDDBBBBBBDDKK..........",
    "..KKKDDDBBBBBDDDDDDDBBBBBDDKK..........",
    "..KKDDVZZZVBDDDDDDDDBBBBBBDKK..........",
    "..KKDDVZZZVDKDDDDKDDDVZZZVDKK..........",
    "..KKKKVZZZVDKKKDKKDDDVZZZVDKK..........",
    "...KKKVZZZVKKKKKKKKDDVZZZZVKK..........",
    "...KKVZZZZVKKKKKKKKDDVZZZZVKKKKKKKKK...",
    "..KKKVZZZZVKKKKK.KKKKVVZZZVKKKKKKKKKK..",
    ".KKKDDDDDDDDDDKKK.KKKVVZDDDDDDDDDDDKKK.",
    "KKKDJJJJBBBBBJDKKK.KKKVDHHHHHHHHHHDDKKK",
    "KKKHHHHHHHHHHHDKKK..KKKHHHHHHHHHHHHDKKK",
    "KKKDHHHHHHHHHDDKKK..KKKDHHHHHHHHHHDDKKK",
    "KKKKDDDDDDDDDDKKKK..KKVKDDDDDDDDDDDKKKK",
    ".KKKKKKKKKKKKKKKK...KKKVKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKK.....KKVVVVVKKKKKKKKK..",
    "...KKKKKKKKKKKK......KKKKKKKKKKKKKKK...",
    "......................KKKKKKK.........."
  ] };

  const shirt = { x: 3, y: 18, rows: [
    "................KKKKKKKKKKK....",
    ".......KKKKKKKKKKKKKKKKKKKKK...",
    "......KKKKKKKKKKKfffffffffKKK..",
    "......KKffffDDDDDDDDDDDDDffKKK.",
    ".....KKKfgggDDDDDDDDDDDDffffKK.",
    ".....KKffggggDDDDDDDDDDDggffKKK",
    "....KKKfgghhhDDDDDDDDDDgggggfKK",
    "....KKffgghhhDDDDDDDDDDgggggfKK",
    "...KKKfgghhhhDDDDDDDDDgggggfKKK",
    "...KKffgghhhhhDDDDDDDDgggggfKK.",
    "..KKKffgghhhhhDDDhDDDgggggffKK.",
    "..KKffggghhhhhDhhhDDDgggggffKK.",
    "..KKffgghhhhhhhhhhhDggggggfKKK.",
    ".KKKffgghhhhhhhhhhhhhggggffKK..",
    ".KKffggggghhhhhhhhhhhhgggffKK..",
    ".KKffggggggghhhhhhggggggfffKK..",
    ".KKfggggggggggggggggggZZffKKK..",
    "KKKfgffgggggfgggggggfgZZgfKK...",
    "KKffffggggffffggggggfffggfKKK..",
    "KKffKKgggffKffffgggfKffffgfKK..",
    "KKKKKfgffKKKKKfffgffKKKffffKK..",
    ".KKKKfffKKKKKKKffffKKKKKKffKK..",
    "...KKfKKKK...KKKKfKKK.KKKKKKK..",
    "...KKKKKK.....KKKKKK....KKKK...",
    "....KKK.........KKK............"
  ] };

  const back = { x: 26, y: 21, rows: [
    "......KKKKK.........KKK....",
    ".KKKKKgggggKKKKKKKKKZZZK...",
    "KgggggggggZZZZZZZVVZZZZZK..",
    "KgggggggggZZZZZZZZZZZZZZZK.",
    "KgggggggggZZZZZZZVZZZZZZZVK",
    "KgggggggggVVVVVZZVZZZZZZZVK",
    ".KggggggggVVVVVVVVVZZZVVVVK",
    ".KggggggggKKKKKVVVVZZZVVVK.",
    ".KgggggKKK.....KKKKZZVVVVK.",
    ".KggKKK...........KZZVVVVK.",
    "..KK..............KZZKKVVK.",
    "...................KK.KVVK.",
    ".......................KK.."
  ] };

  const head = { x: 3, y: -2, rows: [
    "................KKKK......KKKK..........",
    "...............KKKKKKKK.KKKKKKK.........",
    ".............KKKKDDKKKKKKKKDDKKK........",
    ".....KKKKKKKKKKKDDDDDDKKKDDDDDKKK.......",
    "....KKKKKKKKKKVDDDBBDDDDDDDDBDDKKK......",
    "....KKDDDDKKVVDDDDBBBBDDDDDBBBDKKKKK....",
    "....KKDDDBBBDDDDDDDBBBBBDDBBBBBDDKKKKK..",
    "....KKKDDDBBBBBBBDDBBBBBBBBBBBBBDDDKKKK.",
    ".KKKKKKDDDDBBBSSSSSBBBBBBBBBBBBBBDDDDKK.",
    "KKKKKKKKDDDDBBBBBBBBDBBBBDDDDDDDDDDDDKK.",
    "KKDDDDDDBBBBBBBBBBDDDDBBDDDDDDDDDDDDDKK.",
    "KKKDDDBBBBBDDBBBDDVVVDBDDDDDDDDDDDDDDKK.",
    ".KKKDDDDDDDDBBDDVVFFFVVDDDDDXXDDDDDDDKK.",
    "..KKDDDDDDDDDDDVVFWFFFVVXXXXXXXDDDXZDKK.",
    "..KKKDDDDDDDDDQVFWWWFFFVQXXXXXXVVVXXVKK.",
    "...KKKDDDDDZDDVFWWWWWFFFVXXXXXVFFFVXVKKK",
    "...KKKZZDDZZDQVFFWWWFFFFVQXXXVFFFFFVVVKK",
    "...KKZZZQQQZZQVFFFWFFFFFVQXXVFFFFFFFVVKK",
    "...KKZZQQQQQZQQVFFFFFFFVQQXXVFFFFFFFVVKK",
    "...KKZZZQQQZZZQVVFFFFFVVQXXXVFFFFFFFVVKK",
    "...KKKZZZQZZZQQQVVFFFVVQQXXXXVFFFFFVVKKK",
    "....KKKZZZZZZZQQQQVVVQQQXXXXXXVFFFVZVKK.",
    ".....KKKZZZZZZQQQQQQQXXXXXXXXXXVVVZVKKK.",
    "......KKKKKVVZZZZQZZZXXKFFKXXXXXZZVVKK..",
    ".......KKKKKVVVZQZZZZZZKFFKKKKXZZZVKKK..",
    "..........KKKKVVVZZZZZZKKKKKKKKKZVVKK...",
    "...........KKKKKVVVZZZZZZKKKWWKKVVKKK...",
    ".............KKKKKKVVVVZZZZZWWKKVKKK....",
    "...............KKKKKKKKVVVVZZZVVKKK.....",
    "..................KKKKKKKKKVVVKKKK......",
    "......................KKKKKKKKKKK.......",
    "..........................KKKKK........."
  ] };

  const arm = { x: 6, y: 19, rows: [
    ".....KKK..................................",
    "....KKKKKK................................",
    "....KKfKKKKK..............................",
    "...KKKfgfKKKKK............................",
    "...KKfggggfKKKKKKK........................",
    "..KKKfhhggggfKKKKKKKK.....................",
    "..KKfghhhhggggfffKKKKKKKKKK...............",
    ".KKKggghhhhhggggVVVVKKKKKKKKKKKK..........",
    ".KKfggggghhhggggVXXXXVVVVVKKKKKKKKKK......",
    "KKKffggggggggggfVXXXXXXXXXXVVVVKKKKKKK....",
    "KKfffggggggggggfVZZZXXXXXXXXXXZVVVVKKKK...",
    "KKKffgggggggggfVZZZZZZZZZZXXXXZZZZZVVKKK..",
    ".KKKfffggggggffVZZZZZZZZZZZZZZZZZZZZZVKKK.",
    "..KKKffffggfKKfVVVVVVVVVVVVVVZZZZZZZZZVKK.",
    "...KKKKfffffKKKKKKKKKKKKKKKKVVZZZZZZZZVKKK",
    "....KKKKKffKKKKKKKKKKKKKKKKKVVZVZZVZZZZVKK",
    "......KKKKKKK.............KKVVVKZZKVZZZKKK",
    "........KKKK..............KKKVVKZZVKVZVKK.",
    "...........................KKVVKZZVKKVKKK.",
    "...........................KKKKKKVVKKKKK..",
    "............................KKKKKVVKKKK...",
    "...............................KKKKKK.....",
    "................................KKKK......"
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
    const t = frame % 64;
    const s = t * Math.PI / 32;
    paint(legs);
    tilt(back, 27, 26, .11 * Math.sin(s - 1.2), 0, 3);
    paint(shirt);
    tilt(head, 21, 22, .11 * Math.sin(s), Math.round(Math.sin(s)), Math.round(Math.cos(s)));
    tilt(arm, 13, 26, .13 * Math.sin(s + 1.5));
    return canvas;
  };
})();
return zombie_16bit;
},
function(){
const dragon_16bit = (() => {
  // ドラゴン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#248340", U: "#43bb49",
    L: "#96ed59"
  };

  const tail = { x: -3, y: 32, rows: [
    ".....KKKKKKK....................",
    "...KKKKKKKKKK...................",
    "..KKKKVVLLVKK.......KKK.........",
    ".KKKVVLLLLKKK......KKKKKK.......",
    ".KKVULLLLKKK......KKKVKKKK......",
    ".KKVULLVVKK.....KKKKVVVVKKKK....",
    "KKKVUUUNVKKK...KKKKVVNVVVKKKK...",
    "KKVVUUUNVVKKKKKKKVVVNNNVVVVKKK..",
    "KKVNUUUUNVVKKKKKVVVNNNNNNVVVKK..",
    "KKVNNUUUNVVVVKKVVNNNNNNNNNVVKKK.",
    "KKKNNUUUNNNVVVVVNNNNNNNNNNNVVKK.",
    ".KKVNNUUUUNNNVVNNNNNNNNNNNNVVKK.",
    ".KKKVNUUUUUUNNNNNUUUUNNNNNVVVKK.",
    "..KKVNNUUUUUUUUUUUUUNNNNNNVVVKKK",
    "..KKKVNNNUUUUUUUUUUUNNNNNVVVVVKK",
    "...KKVVVNNNUUUUUUUUNNNNNNVVVVVKK",
    "...KKKKVVVNNNNNNNNNNNNNNVVVVVVKK",
    "....KKKKKVVVNNNNNNNNNNNNVVVVKKKK",
    "......KKKKKVVVVVVVVVVVVVVKKKKKK.",
    "........KKKKKKKKKKKKKKKKKKKKK...",
    "..........KKKKKKKKKKKKKKKK......"
  ] };

  const rearWing = { x: 20, y: 2, rows: [
    ".............K............",
    "...........KKVK...........",
    ".........KKVVVK...........",
    ".......KKVVVNVK...........",
    "......KVVVNNNVK...........",
    ".....KVVVNNNNVK...........",
    "....KVVNNNNTNVK...........",
    "....KVNNNNTTNVVK..........",
    "...KVVNNNTTTNNVK..........",
    "..KVVNNNTTTTNNVK..........",
    "..KVVNNTTTTTNNVK..........",
    ".KVVNNNTTTTTTNVK..........",
    ".KVVNNNTTTTTTNVK..........",
    ".KVNNNNTTTTTTNVK..........",
    ".KVNNNTTTTTTTNNVK.........",
    ".KVNNNTTTTTTTNNNVK........",
    ".KVNNNTTTTTTTTNNNVK.......",
    "KVVNNNVTTTTTTTTNNNVK......",
    "KVVNNVVVTTTTTTTTNNNVK.....",
    "KVVNVVKVVNTTTTTTTNNNK.....",
    "KVVVKK.KVVNTTTNNVVNNNK....",
    "KVKK....KVVNNVVVVKVVNNK...",
    ".K.......KVVVVVKK.KVVVNK..",
    "..........KVVKK....KVVVVK.",
    "...........KK.......KVVVVK",
    ".....................KKKK."
  ] };

  const wing = { x: -4, y: 7, rows: [
    ".................KKKKKKK.......",
    "...............KKVVVVVVVK......",
    ".............KKVVVVUUUVK.......",
    "...........KKVVUUUUUUKK........",
    "..........KVVUUUUUUUVK.........",
    ".........KVVULLUUJUVVK.........",
    "........KVUULLLJYJUVVK.........",
    ".......KVUULLLJYYJUVVK.........",
    "......KVULLLLJYYYJUVK..........",
    ".....KVVLLLLYYYYJUVVK..........",
    "....KVVLLLJYYYYNNUVVK..........",
    "....KVULLJYYYYYNNNUVK..........",
    "...KVUUUUYYYYYYYNNUVVK.........",
    "...KVUUUYYYYYYYYNNNUVK.........",
    "..KVUUUJYYYYYIIYYNNNUVK........",
    "..KVUUJYYYYYYIIIYYNNUUVK.......",
    ".KVUUUYYYYJJJYIIIYNNNUVVK......",
    ".KVUUJJJJUUUJYYIIIYNNNUVK......",
    ".KVUUUVVVVVVJJYYIIIYNNJUVK.....",
    ".KUUUVVVVVVVUJYYYIIYNNNUUVK....",
    ".KUVVVKKKKKVUJYYYJUUJNNJUUUK...",
    "KVVVVK....KVUJYJUUVUUUUJJUUUK..",
    "KVVKK.....KVUJUUVVVVVUUUUUUUUK.",
    "KVK.......KVUUUVVVKKVVVUUUUUVVK",
    ".K........KVUVVVKK..KKVVVUUVVK.",
    "..........KVVVKK......KKVVVVVK.",
    "..........KVKK..........KKVVK..",
    "...........K..............KK..."
  ] };

  const body = { x: 9, y: 14, rows: [
    ".......................KKKKKKK................",
    "..................KKKKKKKKKKKKK...............",
    ".................KKKKKKKVVVVVKK...............",
    ".................KKVVVVVVVVVVKK...............",
    ".................KKVNNNNVVVVVKK...............",
    "................KKKVNNNNNNNNVKK...............",
    "................KKVVNNNNNUNNVKK...............",
    "................KKVVNNNNUUNNVKK...............",
    "................KKVNNNUUUUNNVKK...............",
    "................KKVNNUUUUUHHHKKK..............",
    "...............KKKVNUUHHHHGGHHKK..............",
    "...............KKVNUUUHGGGGGGHKKK.............",
    "..............KKKNNUUUHGGGGGGHHKKK............",
    "............KKKKKNUUUHHGGGGGGGHHKK............",
    "..........KKKKKVNNUUUHGYYYYYYYGHKKK...........",
    "........KKKKKVVNVVUUUHGYYYYYYYGHHKKK..........",
    ".......KKKKVVNNNNNVVVHGYYYYYYYYGHHKK..........",
    ".....KKKKVVVNNNVUUNNVHTTTTTTTTTGGHKKK.........",
    "....KKKKVVNNNNUVUUUUVGYYYYYYYYYYGHHKK.........",
    "...KKKVVUUUUUNUVUUUVVGYYYYYYYYYYGGHKK.........",
    "..KKKVUUUUUUUUUNNUVVNVYYYYYYYYYYYGHKK.........",
    "..KKUUUUUULLLLUUUNNNNVYYYYYYYYYYYGHKK.........",
    ".KKKUUULLLLLLLLUUNNUNNGTTTTTTTTTTTHKK.........",
    ".KKUUUULLLLUULLLUUNUNNVYYYYYYYYYYGHKK.........",
    ".KKUUUUUUUUUUULLLUNUUNVYYYYYYYYYYGHKKKK.......",
    "KKKUUUUUUUUUUUULLVNUUNVYYYYYYYYYGGHVKKKKK.....",
    "KKVUUUUUUUUUUUUUUVNUUNNVYYYYYYYYGNNNNNKKKK....",
    "KKVUUUUUUUUUUUUUUVNUUNNVTTTTTTTUUUUUUUNNKKK...",
    "KKVNUUUUUUVVVUUUUVNUUUNVGYYYYYUUUUUUUUUNNKK...",
    "KKKVUUUUUUUUUUVVUVVUUUNVGGYYYUUUUUUUUUUUNKKK..",
    ".KKVVNUUUUUUUUUVVVVNNNNVGGYYYUUUUUUUUUUUNVKK..",
    ".KKVVNNUUUUUUUUNNVVVNNNVHGGYGUUUUUUUUUUUNVKK..",
    ".KKKVNNUUUUUUUUIINVVNNNVHGGGGVUUUUUUIIUNNVKK..",
    "..KKKVNUUUUUUUIIIIIVVVVVHHGGGGVUUUIIIIIIIKKK..",
    "...KKVNUUUUUNIIIIIIIVVNNNHGGHHVVVIIIHIIIHIKKK.",
    "...KKVNNNNNNNIIIHIIHINNNNHHHVVKVVIIIHIIIHIIKKK",
    "...KKVVVVVVVVIIIHIIHIIVVVVVKKKKKIIIIHIIIHIIIKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "....KKKKKKKKKKKKKKKKKKKKKKKK...KKKKKKKKKKKKKK."
  ] };

  const head = { x: 17, y: -2, rows: [
    ".KKKKKK...............................",
    "KKKKKKKKK.KKKKK.......................",
    "KKHHHHKKKKKKKKKKKK....................",
    "KKHIFIHHKKKHHHKKKKK...................",
    "KKKIFFIIHKKHIIHHHKKK..................",
    ".KKHIFFFIIHHIIIIIHKKKK................",
    ".KKHIFFFFIIHHIIIIIHKKKK...............",
    ".KKKHFFFFFIIHIIIIIIHHKKK..............",
    "..KKHIFFFFFIHIIIIIIIHHKKK.............",
    "..KKKHIFFFFIIHVVVVVVIHHKK.............",
    "...KKKHFFFFFIHNNNNNNVVHKKKK...........",
    "....KKKIFFFFIIHUUUUNNNVVKKKK..........",
    "...KKKVHIFFFFIHLLLLLLLUNVVKKK.........",
    "...KKVVNHIIIHHHLLLLLLLLUNNVKK.........",
    "..KKKVNNUHHHHHLLLLLLLLLLUNNKKK........",
    ".KKKVVNNUULLLLLLLLLUUKKKKUNVKK........",
    ".KKVVNNUUUULLLLLUUUWKKKWWKUNKKKK......",
    "KKKVNNUUUUUUULLUUUWWKKKWWKWUVKKKKK....",
    "KKVVVNNUUUUUUUUUUWWWKKKKKKWWNVVKKKK...",
    "KKKKVVNNNUUUUUUUUWWWKKKKKKWWUNVVVKKK..",
    ".KKKKVVVNNUUUUUUUWWWKKKKKKWWLLLNVVKKK.",
    "..KKVVVVNUUUUUUUUUWWKHHHHKWLLLLLLNVKK.",
    "..KKVVVNNUUUUUUUUUUWWKKKKWLLLVVLLLVKKK",
    ".KKKVVNNUUUUUUUUUUUUUWWWLLLLLVVUUUNVKK",
    ".KKVVNNNVVNNUUUUUUUUUUUUUUUUUUUUUUNVKK",
    ".KKVVVKVVNNNUUUUUUUUUVVVUUUUUIVVVVVKKK",
    ".KKKKKKVVNNNNUUUNNNIIIIIVVVVVVIINVVKK.",
    "..KKKKVVNNNNNNNVVVNNIIIIIIIIIIIIVVKKK.",
    "....KKKVNNNVVVVVKKKVNNIIIIIIIIIVVKKK..",
    ".....KKKKVVVKKKKKKKKKVVVVVVVKKKKKKK...",
    "......KKKKKKKKKKK.KKKKKKKKKKKKKKKK....",
    "........KKKKK.......KKKKKKKKK........."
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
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
    const breath = Math.sin(t * Math.PI / 24);
    const y = Math.round(breath);
    const flap = Math.sin(t * Math.PI / 12);
    bend(tail, (j, row) => Math.max(0, 43 - row) * Math.sin(t * Math.PI / 24 - .7) * .10);
    tilt(rearWing, 34, 28, -.06 * flap, -21, -4);
    tilt(wing, 22, 29, .115 * flap, -1, -1);
    paint(body);
    paint(head, 0, y);
    return canvas;
  };
})();
return dragon_16bit;
},
function(){
const treasurechest_16bit = (() => {
  // 宝箱　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281425", D: "#453049", W: "#fffefd", M: "#78132c",
    E: "#bc1830", R: "#fc3847", P: "#ff8182", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ffae26", G: "#ffcc34",
    Y: "#fff58b", F: "#fff2ce"
  };

  const chest = { x: -1, y: 12, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".......KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".....KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "..KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHKK",
    ".KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTHKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTTHKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTTHKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHTTHKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEEKHTTHKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEEERRKHTTHKK",
    "KKKTGGGGGJKRRRRRRRRDDDDDDDDDDDDDDDDDJKMEERREEKHTTHKK",
    "KKKTGGGGGJKRRRRRRRRRRRRRRRRRRKTYYGGGJKMRREEEEKHTTHKK",
    "KKKTYYGGGJKRRRRRRRRRRRRRRRRRRKTYYGGGJKMEEEEEEKHTTHKK",
    "KKKTYYGGGJKRRRRRRRRRRRRRRRRRRKTYYGGGJKMEEEEEEKHTTHKK",
    "KKKTYYGGGJKRRRRRRRRRRRRRRRRRRKTYYGGGJKMEEEEEEKHTTHKK",
    "KKKTYYGGGJKRRRRRRRRRRRRRRRRRRKTYYGGGJKMEEEEEMKHTTHKK",
    "KKKTYYGGGJKRRRRRRRRRRRRRRRRRRKTYYGGGJKMEEMMMMKHTTHKK",
    "KKKTYYTGGJKEEEEEEEEEEEEEEEEEEKTYYTGGJKMMMMMMMKHTTHKK",
    "KKKTYWTTGJKMMMMMMMMMMMMMMMMMMKTYWTTGJKMMMMEEEKHTTHKK",
    "KKKTHHTHHJKMMMMMMMMMMMMMMMMMMKTHHTHHJKMEEEEEEKHTHHKK",
    "KKKTYHHHGJKRRRRRRRRRRRRRRRRRRKTYHHHGJKMEEEEEEKHHHHKK",
    "KKKTGGHGGJKRRRRRRRRRRRRRRRRRRKTGGHGGJKMEEEEMMKHHKKKK",
    "KKKTGGGGGJKEEEEEEEEEEEEEEEEEEKTGGGGGJKMEEMMMKKKKKKK.",
    "KKKTGGGGGJKEEEEEEEEEEEEEEEEEEKTGGGGGJKMMMMKKKKKKKK..",
    "KKKJTTTTJJKEEEEEEEEEEEEEEEEEEKJTTTTJJKMMKKKKKKKK....",
    "KKKKJJJJJKKMMMMMMMMMMMMMMMMMMKKJJJJJKKKKKKKKKK......",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const lit = { x: -1, y: 11, rows: [
    "..........................................KKKKKKKKK",
    "..........................KKKKKKKKKKKKKKKOOOOOOOOOK",
    ".........KKKKKKKKKKKKKKOOOOOOOOGGGGGGGGGGGGGGGGGOOK",
    "KKKKKKKKKKKKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOK",
    "KKKKKKKKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGOOK",
    "KKKKKGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYYYYYYYGGGOKK",
    "KKKGGGFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYYYGGGGGOKK",
    "KKKGYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGGOOOKK",
    "KKKGYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYGGGGGOOOKKKK",
    "KKKGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOOKKKKK..",
    "KKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOKKKK.....",
    "KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK.........",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const lid = { x: -2, y: -2, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKKKKOGGGGGKKMMMMMMMMMMMMMMMMMMKGGGGGGKKKKK.....",
    "......KKKKKGGGGGGKKRRRRRRRRRRRRRRRRRRKGGYYYGGGKKKKK....",
    ".....KKKKOGGYYYYKKRRRRRRRPPPPPPPRRRRKYYYYYGGGGGOKKKK...",
    "....KKKKGGYYYYYOKKPPPPPPPPPPPPPRRRKGYYYYYGGGGGGGOKKKK..",
    "...KKKKGYYWWYYOKKPPPPPPPPPPPPPRRRKGYWWYYGGOOOOOOOOKKK..",
    "...KKKGGYWWWYOKKPPPPWWWWPRRRRRRRKGYWWWYGGOKKKOOOOOKKKK.",
    "..KKKKGYWWWYGOKPWWWWWWWWRMMMMMMRKYWWWYYGGOKMKKOOOOOKKK.",
    "..KKKGGWWWYYOKKPWWWWWRRRRRRRRRRKGWWWYYGGOKMEMMKOOOOKKK.",
    ".KKKGGYWWYYGOKPPPRRRRRRRRRRRRRRKYWWYYYGOKMMEEMMKOOOKKKK",
    ".KKKGGYYYYYOKKWWRRRRRRRRRRRRRRKGYYYYYGGOKMEEEEMKOOOOKKK",
    "KKKGGYYYYYGOKRWWRRRRRRRRRRRRRRKYYYYYYGOKMMEEEEMMOOOOKKK",
    "KKKGGGGGGGOKKRRRRRRRRRRRRRRRRKGYYYYYGGOKMEEEEEEMKOOOKKK",
    "KKKGGGGTGGOKRRRRRRRRRRRRRRRRRKGGGGTGGOOKMEEEEEEMKOOOKKK",
    "KKKGGGWTTGOKRRRRRRRREEEEEEEEEKGGGWTTGOKMEEEEEEEMKOOOKKK",
    "KKKGGHHTHHOKEEEEEEEEEEEEEEEEEKGGHHTHHOKMEEEEEMMMKOOOKKK",
    "KKKGGGHHHGOKEEEKKKKKKKKKKKEEEKGGGHHHGOKMEEMMMMGGKKOOKKK",
    "KKKGGGGHGGGGGGKKOOOOOOOOOKKGGGGGGGHGGGKMMMMGGGGGKKKKKKK",
    "KKKGYYYYYYYYYKKYYYYYYYYYYOKKYYYYYYYYYGKKGGGGGGGHHHHHKKK",
    "KKKGGGGGGGGGKKOGGGGKKKGGGOOKKGGGGGGGGGKGGGGGHHHHHHKKKKK",
    "KKKGGGGGGGGGKHGGGGKKKKKGGGOHKGGGGGGGGGKGGHHHHHHHKKKKKKK",
    "KKKOOOOOOOOOKHGGGKKKKKKKGGOHKOOOOOOOOOKHHHHHHKKKKKKKKK.",
    "KKKOOOOOOOOOKHGGGKKKKKKKGGOHKOOOOOOOOOKHHHKKKKKKKKKK...",
    ".KKKKKKKKKKKKHGGGKKKKKKKGGOHKMMMMMMMMMHHKKKKKKKKKK.....",
    ".KKKKKKKKKKKKHGGGGKKKKKGGGOHKKKKKKKKKKKKKKKKKKK........",
    ".KKKKKKKKKKKKHGGGGGKKKGGGGOHKKKKKKKKKKKKKKKK...........",
    "..KKKKKKKKKKKHOGGGGKKKGGGOOHKKKKKKKKKKKKKK.............",
    "..........KKKKHOGGGKKKGGOOHKKKK........................",
    "..........KKKKKHOOOOOOOOOHKKKKK........................",
    "...........KKKKKHHHHHHHHHKKKKK.........................",
    "............KKKKKKKKKKKKKKKKK..........................",
    ".............KKKKKKKKKKKKKKK...........................",
    "..............KKKKKKKKKKKKK............................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const t = frame % 60;
    const open = pulse(t, 13, 20, 29, 39);
    const lift = Math.round(8 * open);
    paint(chest);
    if (lift > 2) paint(lit);
    if (lift >= 5) {
      span(3 + t % 8, 20, 5, "W");
      span(27 + t % 4, 19, 4, "W");
    }
    paint(lid, 0, -lift);
    return canvas;
  };
})();
return treasurechest_16bit;
},
function(){
const healthpotion_16bit = (() => {
  // 回復薬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#45578c", S: "#7095cd", A: "#97c1f5",
    C: "#c2dfff", W: "#fffefd", M: "#871439", E: "#bd1036",
    R: "#d9103c", P: "#ff6583", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce"
  };

  const glass = { x: -1, y: -2, rows: [
    "..................KKKKKKK..................",
    "..............KKKKKKKKKKKKKKK..............",
    ".............KKKKKKIIIIIKKKKKK.............",
    "............KKKJIIIIIITTIIITKKK............",
    "...........KKKJIIIITTTTTTTTITKKK...........",
    "...........KKHITTTTTTTTTTTTTITKK...........",
    "...........KKHTITTTTTTTTTTTITTKK...........",
    "...........KKHTTIIITTTTTIIITTHKK...........",
    "...........KKHTTTJJIIIIITTTOJHKK...........",
    "..........KKKHOOTTTTTTTTJJOOJHKKK..........",
    ".........KKKSHJOOTTTTTTTJJOJJHSKKK.........",
    "........KKKSWWHJJTTTTTTJJJJJHCCSKKK........",
    "........KKBAWWWWHHHHHHHHHHHHAAASBKK........",
    "........KKBAWWWWCCCCCCCAAAAAAAASBKK........",
    "........KKBSAAAACCCCCCCAAAAAAASSBKK........",
    "........KKKBSSSSSSSSSSSSSSSSSSSBKKK........",
    ".........KKKBBBBBBBBBBBBBBBBBBBKKK.........",
    "........KKKKBAWWWWWCCCCCCSAABABKKKK........",
    ".......KKKKACWWWWWWCCCCCCSAAAAAAKKKK.......",
    "......KKKBACWWWWWWWCCCCCCSAAAAAAABKKK......",
    ".....KKKBACWWWWWWWWCCCCCCSAAAAAAAABKKK.....",
    "....KKKBACWWWWWWWCCCCCCCCCAAAAAAAAABKKK....",
    "...KKKBACWWWWWWCCCCCCCCCCCAAAAAAAAAABKKK...",
    "...KKBBCWWWWWCCCCCCCCCCCCCCAAAAAAAAAABKK...",
    "..KKKBCWWWWWCCCCCCCCCCCCCCCCCAAAAAAAABKKK..",
    "..KKBSCWWWWCCCCCCCCCCCCCCCCCCCCAAAAAAABKK..",
    ".KKKBCWWWWCCCCCCCCCCCCCCCCCCCCCCCAAAAAAKKK.",
    ".KKBSCWWWCCCCCCCCCCCCCCCCCCCCCCCCAAAAAABKK.",
    ".KKBSWWWWCCCCCCCCCCCCCCCCCCCCCCCCCAAAAABKK.",
    ".KKBSWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAKK.",
    "KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAKKK",
    "KKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABKK",
    "KKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABKK",
    "KKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKK",
    "KKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKK",
    "KKBSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSBKK",
    "KKKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKKK",
    ".KKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKK.",
    ".KKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKK.",
    ".KKBSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSBKK.",
    ".KKKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBKKK.",
    "..KKBSSCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSBKK..",
    "..KKKBSACCCCCCCCCCCCCCCCCCCCCCCCCAAASBKKK..",
    "...KKBBSACCCCCCCCCCCCCCCCCCCCCCCAAASBBKK...",
    "...KKKBSSACCCCCCCCCCCCCCCCCCCCCAAASSBKKK...",
    "....KKKBSSACCCCCCCCCCCCCCCCCCCAAASSBKKK....",
    ".....KKKBBSACCCCCCCCCCCCCCCCCAAASBBKKK.....",
    "......KKKBBSSACCCCCCCCCCCCCAAASSBBKKK......",
    ".......KKKKBBSSAAACCCCCAAAAASSBBKKKK.......",
    "........KKKKBBBSSSSAAAAASSSSBBBKKKK........",
    "..........KKKKKBBBBSSSSSBBBBKKKKK..........",
    "...........KKKKKKKKBBBBBKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKK..............",
    "..................KKKKKKK.................."
  ] };

  const liquid = { x: 5, y: 30, rows: [
    "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRE",
    "ERRPPPPPPPPPPPPPPPPPPPPPPPPRRRE",
    "MRRRPPPPPPPPPPPPPPPPPPPPPPPRRRE",
    "MERRRPPPPPPPPPPPPPPPPPPPPPRRREM",
    "MERRRRRRRRRRRRRRRRRRRRRRRRRRRE.",
    "MEERRRRRRRRRRRRRRRRRRRRRRRRREE.",
    "MMEERRRRRRRRRRRRRRRRRRRRRRREEM.",
    ".MEEEERRRRRRRRRRRRRRRRRRRREEE..",
    ".MMEEEEERRRRRRRRRRRRRRRREEEE...",
    "..MMEEEEEEEEEERRRRRRREEEEEEE...",
    "..MMMEEEEEEEEEEEEEEEEEEEEEE....",
    "...MMMEEEEEEEEEEEEEEEEEEEE.....",
    "....MMMEEEEEEEEEEEEEEEEEM......",
    ".....MMMMEEEEEEEEEEEEEEM.......",
    ".......MMMMEEEEEEEEEEM.........",
    "........MMMMMMMMMMMM...........",
    "............MMMMM.............."
  ] };

  const reflection = { x: 7, y: 22, rows: [
    "......WW..................",
    "....WWWWW.................",
    "WW.WWWWWW.................",
    "WW.WWWWW..................",
    "..WWWWW...................",
    ".WWWWW....................",
    ".WWWW.....................",
    ".WWWW.....................",
    ".WWW......................",
    "..........................",
    "..WW......................",
    ".WWWW.....................",
    ".WWWW.....................",
    "..WW......................",
    "........................PP",
    "........................PP",
    "..........................",
    "......................PP..",
    "....................PPPP..",
    "...................PPPP...",
    "...................PP.....",
    "..........................",
    "..........................",
    "..........................",
    ".....CCC..................",
    "........CCCC.............."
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    paint(glass);
    paint(liquid);
    for (let x = 5; x <= 35; x++) {
      const y = 28 + Math.round(Math.sin(phase * 2 + x * .17) + .006 * (x - 20) ** 2);
      for (let j = y; j <= 33; j++) dot(x, j, j === y ? "P" : j < y + 4 ? "R" : "E");
    }
    const bubble = t % 24;
    if (bubble < 21) {
      const x = (t < 24 ? 23 : 16) + Math.round(Math.sin(bubble * .36));
      const y = 42 - Math.floor(.56 * bubble);
      disk(x, y, bubble < 6 || bubble > 17 ? 1 : 2, "P");
      dot(x - 1, y - 1, "F");
    }
    paint(reflection);
    return canvas;
  };
})();
return healthpotion_16bit;
},
function(){
const manapotion_16bit = (() => {
  // 魔力回復薬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#95bfff", C: "#caf5ff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", a: "#202265", b: "#1c43ba",
    c: "#127fee", d: "#48cdff", n: "#9affff"
  };

  const flask = { x: -2, y: -2, rows: [
    "................KKKKKKKKKKKKKKKK................",
    "..............KKKKKKKKKKKKKKKKKKK...............",
    ".............KKKKHHHHHHHHHHHHHHKKK..............",
    ".............KKHJJTIIIIIITTTTTTHKKK.............",
    ".............KKHHJTTTTTTTTTTTTTHHKK.............",
    ".............KKKHJTTTTTTTTTTTTTHHKK.............",
    "..............KKHHOOOOOOOOJJJJJHKKK.............",
    ".............KKKHHOOOOOOOOJJJJHHKKK.............",
    "............KKKOOOOOOOOOOOOOOOOOOKKK............",
    "...........KKKOYWWWWYYYYYYYYYYYYYOKKK...........",
    "...........KKHGGWWWWGGGGGGGGGGGGGOHKK...........",
    "...........KKHGGGGGGGGGGGGGGGTTTGOHKK...........",
    "...........KKHOGGGGGGGGGGGGGGTTTOOHKK...........",
    "...........KKKHOOOOOOOOOOOOOOTTTOHKKK...........",
    "............KKKHHHHHHHHHHHHHHHHHHKKK............",
    ".............KKKKaSWWWCCCCCAASaKKKK.............",
    "..............KKKaSWWWCCCCCAASaKKK..............",
    "..............KKKaSWWWCCCCCAASaKKK..............",
    "............KKKKaaSWWWCCCCCABSaaKKKK............",
    "...........KKKKaaSWWWWCCCCCCBBSaaKKKK...........",
    "..........KKKaaSWWWWWCCCCCCCCBBSSaaKKK..........",
    ".........KKKaaSWWWWWCCCCCCCCCBBBSSaaKKK.........",
    "........KKKaaSWWWWWCCCCCCCCCCCBBBSSaaKKK........",
    ".......KKKaaSWWWWWWCCCCCCCCCCCBBBBSSaaKKK.......",
    "......KKKaSSWWWWWWCCCCCCCCCCCCBBBBBSSSaKKK......",
    "....KKKKaSWWWWWWWCCCCCCCCCCCCCCBBBBBASSaKKKK....",
    "...KKKKaSWWWWWWWCCCCCCCCCCCCCCCBBBBBBASSaKKKK...",
    "..KKKaaSWWWWWWWCCCCCCCCCCCCCCCCBBBBBBBBSSaaKKK..",
    ".KKKaSSSWWWWWWACCCCCCCCCCCCCCCCCBBBBBBBBSSSaKKK.",
    "KKKaSSSAWWWWAACCCCCCCCCCCCCCCCCCBBBBBBBBBSSSaKKK",
    "KKaSSSAAWWAAAACCCCCCCCCCCCCCCCCCCBBBBBBBBBSSSaKK",
    "KKaSSAAAAAAAAACCCCCCCCCCCCCCCCCCCBBBBBBBBBASSaKK",
    "KKaSSWWAAAAAAACCCCCCCCCCCCCCCCCCCCBBBBBBBBBSSaKK",
    "KKaSSWWWWWAAACCCCCCCCCCCCCCCCCCCCCBBBBBBBBBSSaKK",
    "KKaSSWWWWWWAACCCCCCCCCCCCCCCCCCCCCAAAABBBBBSSaKK",
    "KKaSWWWWWWWAACCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSaKK",
    "KKaSWWWWWWWWAACCCCCCCCCCCCCCCCCCCCAAAAAAAACCSaKK",
    "KKKaSWWWWWWWAACCCCCCCCCCCCCCCCCCCAAAAAAAACCCaKKK",
    ".KKKaSWWWWWWWAACCCCCCCCCCCCCCCCCCAAAAAAACCCaKKK.",
    "..KKKaSWWWWWWWACCCCCCCCCCCCCCCCCCAAAAAACCCaKKK..",
    "...KKKaSWWWWWWACCCCCCCCCCCCCCCCCCAAAAACCCaaKK...",
    "....KKaaSWWWWWWACCCCCCCCCCCCCCCCCAAAACCCaaKKK...",
    "....KKKaaSWWWWWACCCCCCCCCCCCCCCCAAAAACCaaKKK....",
    ".....KKKaaSWWWWWACCCCCCCCCCCCCCCAAAACCCaKKK.....",
    "......KKKaSSWWWWACCCCCCCCCCCCCCCAAACCCaKKK......",
    ".......KKKaSSWWWWCCCCCCCCCCCCCCAAACCCaKKK.......",
    "........KKKaSSWWAACCCCCCCCCCCCAAACCCaKKK........",
    ".........KKKaSSSAACCCCCCCCCCCCAACCCaKKK.........",
    "..........KKKaSSSAACCCCCCCCCCAASCCaaKK..........",
    "...........KKaaSSSACCCCCCCCCAASSSaaKKK..........",
    "...........KKKaaSSSSWWWWWWWWSSSSaaKKK...........",
    "............KKKaaSSSSSSSSSSSSSSaaKKK............",
    ".............KKKaaaaaaaaaaaaaaaaKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKKK..............."
  ] };

  const mana = { x: 5, y: 23, rows: [
    ".......dddddddddddddddddddd.......",
    "......ddnnnnnnnnnnnnnnnndddd......",
    ".....dnnnnnnnnnnnnnnnnndddddd.....",
    "...ddnnnnnnnnnnnnnnnnnddddddddd...",
    "..dddddddnnnnnnnnddddddddddddddd..",
    ".dddddddddddddddddddddddddddddddd.",
    "abccddddddddddddddddddddddddddbbba",
    "accccccdccccccccccccccccccbbbbbbba",
    "acccccccdcccccccccccccccccbbbbbbba",
    "abccccccdccccccccccccccccbbbbbbbba",
    "abcccccccdcccccccccccccccbbbbbbbba",
    "abcccccccdcccccccccccccccbbbbbbbba",
    ".abccccccdcccccccccccccccbbbbbbba.",
    "..abccccccdccccccccccccccbbbbbba..",
    "...abcccccdbbbbbbbbbbbbccbbbbba...",
    "....abccccdbbbbbbbbbbbbccbbbba....",
    ".....abbcccdbbbbbbbbbbccbbbba.....",
    "......abbccbdbbbbbbbbbccbbba......",
    ".......abbccdbbbbbbbbbcbbba.......",
    "........abbcbdbbbbbbbbbbba........",
    ".........abbcbbbbbbbbcbba.........",
    "..........abbbbbbbbbbbba..........",
    "...........abbbbbbbbbba...........",
    "............aaaaaaaaaa............"
  ] };

  const facets = { x: 6, y: 19, rows: [
    ".......WWWW......................",
    "......WWWW.......................",
    ".....WWWW........................",
    "....WWWWW........................",
    "...WWWWW.........................",
    "..WWWWW..................CC......",
    ".WWWWW...................CCC.....",
    ".WWWWW....................CCC....",
    ".WWWW......................CCC...",
    "WWWWW.......................CC...",
    "WWWW........................CCC..",
    "WWWW.........................CCC.",
    "..............................CCC",
    "WWW............................CC",
    "WWW..............................",
    "WWW..............................",
    "...............................W.",
    "..............................W..",
    ".............................W...",
    ".............................W...",
    "............................W....",
    "...........................W.....",
    "..........................W......",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    "...........CCCCCCC...............",
    "...........CCCCCCC..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rise = t % 24;
    const x = 21 + Math.round(2 * Math.sin(t * Math.PI / 12));
    const y = 42 - Math.round(rise * .67);
    paint(flask);
    paint(mana);
    if (rise > 1 && rise < 22) {
      const radius = Math.min(4, rise - 1, 22 - rise);
      disk(x, y, radius, "d");
      shine(x, y, radius, "n");
      disk(x, y, Math.floor(radius * .5), "W");
    }
    paint(facets);
    if (t < 26) reflect(mana, 15 + t * 2);
    return canvas;
  };
})();
return manapotion_16bit;
},
function(){
const herb_16bit = (() => {
  // 薬草　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#ebff96", I: "#ffdf9e", V: "#103e30",
    N: "#13703a", U: "#39ae38", L: "#96e044"
  };

  const stalk = { x: 16, y: 30, rows: [
    "..........KKKK.",
    "........KKKKKKK",
    "......KKKKKVVKK",
    "....KKKKKVVVVKK",
    "..KKKKKVVVVVVKK",
    ".KKKKVVVVNNVVKK",
    ".KKVVVVNNNNVVKK",
    ".KKKVNNNNNNVVKK",
    "..KKVNNNNNNVKKK",
    "..KKKVNNNLLVKK.",
    "...KKVNNNLLVKK.",
    "...KKKVNLLLVKK.",
    "...KKKVNLLNVKK.",
    "...KKVNLLLNVKK.",
    "..KKKVNLLNNVKK.",
    "..KKVNLLLNVKKK.",
    ".KKKVNLLNNVKK..",
    ".KKVNLLLNVVKK..",
    "KKKVNLLNNVKKK..",
    "KKVIIIIIVVKK...",
    "KKKKVNNNVKKK...",
    ".KKKKKKVVKK....",
    "...KKKKKKKK....",
    "......KKKK....."
  ] };

  const middle = { x: 10, y: -2, rows: [
    "..................KKK......",
    ".................KKKKK.....",
    "...............KKKKVKK.....",
    "..............KKKKVVKK.....",
    ".............KKKVVNVKKK....",
    "...........KKKKVVNUVVKK....",
    "..........KKKKVVNULNVKK....",
    ".........KKKVVNNULLNVKK....",
    "........KKKVVNNULLUNVKKK...",
    ".......KKKVVNULLLLUUVVKK...",
    "......KKKVVNULLYLLUUNVKK...",
    ".....KKKVVNULLYLLUUUNVKKK..",
    "....KKKVVNULYYYLLUUUNVVKK..",
    "...KKKVVNULYYYLLVUUUUNVKKK.",
    "...KKVVNNUYYYYLLVUULUNVVKK.",
    "..KKKVNNULYYYLLVVUULUUNVKKK",
    "..KKVVNULNNYLLUVUULLUUNVVKK",
    "..KKVNNULNNLLLVVUULLLUUNVKK",
    ".KKKVNULLNNNLUVVULLLLUUNVKK",
    ".KKVVNULYYNNUVVVULLLLUUNVKK",
    ".KKVNNULYLNNNVVULLLLLUUNVKK",
    "KKKVNNULLLUNNVVULLLLUUUNVKK",
    "KKVNNNLLLUUNNNVULLLLNNNVKKK",
    "KKVNNULLUUUVNNVULLLNNNNVKK.",
    "KKVNNULUUUUVLNUULNNNNUNVKK.",
    "KKVVNUUUUUVVLVUUNNNNUNNVKK.",
    "KKKVNUUUUUVVLVUNNNUUUNNVKK.",
    ".KKVNNUUUUVVLNNNNUUUNNVVKK.",
    ".KKVVNUUUUVVLNNNUUUNNNVKKK.",
    ".KKVVNNUUUVLNNNUUUNNNVVKK..",
    ".KKKVNNNUUVLVVNUUUNNNVKKK..",
    "..KKVVNNNUVLVVNUUNNNVVKK...",
    "..KKVVNNNUULVVNUNNNNVKKK...",
    "..KKKVVNNNULVVNNNNNVVKK....",
    "...KKKVVNNNVVVNNNNVVKKK....",
    "....KKVVNNNNVVNNNNVVKK.....",
    "....KKKVVNNNVVNNNVVKKK.....",
    ".....KKKVVNNVVNNNVVKK......",
    "......KKKVVNVVNNVVKKK......",
    ".......KKKVNNVNVVKKK.......",
    "........KKKVNVNVKKK........",
    ".........KKVVNVVKK.........",
    ".........KKKVVVKKK.........",
    "..........KKKVKKK..........",
    "...........KKKKK...........",
    "............KKK............"
  ] };

  const left = { x: -2, y: 20, rows: [
    ".KKKKKKKKKKKKKK..............",
    "KKKKKKKKKKKKKKKKK............",
    "KKVVVVVVVVVVVVKKKKKK.........",
    "KKVNUUUUUNNNNNNVKKKKKK.......",
    "KKKNUUUUUUUUUUUNNVVKKKK......",
    ".KKVNUULLYYYYLLLUNNVVKKK.....",
    ".KKVNUUULYYYYYYYLLNNNVKK.....",
    ".KKVNNUUUULLYYYYLLLLNNKKK....",
    ".KKKVNUUUVUULLLLLVLLUNVKKK...",
    "..KKVNUUUUVVUULLLVLLLNNVKK...",
    "..KKVNNUUUUVVVUULVVLLNNVKKK..",
    "..KKVNNUUUUUUVVVUVVLLLNNVKK..",
    "..KKKVNNUUUUUUVVVVVVLLNNVKK..",
    "...KKVNNUUUUUUUVVVVVLLNNVKKK.",
    "...KKVVNNUUUUUUUVVVVVLLNNVKK.",
    "...KKKVNNNUUUUUUUVVVVVLNNVKK.",
    "....KKKVNNNUNNNNNNNNVVUNNVKK.",
    ".....KKVNNNNUUUUUUUUVVVNNVKK.",
    ".....KKKVNNNNNNNNNNNNVVVNVKK.",
    "......KKKVVNNNNNNNNNNNVVVNKKK",
    ".......KKKKVVNNNNNNNNNNNVNVKK",
    "........KKKKKVVNNNNNNNNNNVVKK",
    "..........KKKKKVVVVVVVVVVVVKK",
    "............KKKKKKKKKKKKKKKKK",
    "..............KKKKKKKKKKKKKK."
  ] };

  const right = { x: 21, y: 15, rows: [
    ".........................KKKKK.",
    "....................KKKKKKKKKKK",
    ".................KKKKKKKKKVVVKK",
    "...............KKKKKKVVVVVNNVKK",
    ".............KKKKKVVVVNNNUUNVKK",
    "...........KKKKKVVVNNNUULLUNKKK",
    "..........KKKKVVVNNUUULLLUNVKK.",
    ".........KKKVVVNUUULLLLLUUNVKK.",
    "........KKKVVNUUULYYLLLUUUNVKK.",
    ".......KKKVNNUUULYYYLUVUUNNVKK.",
    ".......KKVNNUULYYYYLUVUUUNNVKK.",
    "......KKKVNUULYYYYLVVUUUNNVKKK.",
    ".....KKKVNNUNNYYLLVVUUUUNNVKK..",
    "....KKKVNNULNNYLLVVVUUUNNNVKK..",
    "....KKVNNUULNNLVVVVUUUUNNVKKK..",
    "...KKKVNUULLNNVVVVUUUUNNNVKK...",
    "..KKKVNUUULLNNVVVUVVVNNNVKKK...",
    "..KKVNNUULLVNNVVVVVVNNNNVKK....",
    "..KKVNUUULVVNNVVVVLLNNNVKKK....",
    ".KKKVNUULVVVVVLLLLUNNNNVKK.....",
    ".KKVNNUUVVVLLLUUUUNNNNVKKK.....",
    ".KKVNNUUVVVVUUUUNNNNNVKKK......",
    ".KKVNUUVVVVUUUNNNNNVVKKK.......",
    ".KKVNUVVVVUUNNNNNNVKKKK........",
    "KKKNNVVVNNNNNNNNVVKKKK.........",
    "KKVNNVVNNNNNNVVVVKKK...........",
    "KKVNVVNVVVVVVVVKKKK............",
    "KKVVVVVVVKKKKKKKKK.............",
    "KKKKKKKKKKKKKKKK...............",
    ".KKKKKKKKK....................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wind = t * Math.PI / 32;
    paint(stalk);
    tilt(middle, 23, 41, -.125 * pulse(t, 9, 25, 28, 44));
    tilt(left, 23, 41, .13 * Math.sin(wind));
    tilt(right, 24, 41, .115 * Math.sin(wind - 1.4));
    return canvas;
  };
})();
return herb_16bit;
}
]);
