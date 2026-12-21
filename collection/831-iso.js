window.pixelBatch("831-iso",[
function(){
const slime_iso = (() => {
  // スライム　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", b: "#1863bd",
    a: "#1e3574", c: "#15b2ea", p: "#ff99ad", X: "#48dadf",
    d: "#4ee3ff", z: "#8affff", n: "#92f7ff"
  };
  const gel = { x: -1, y: -1, rows: [
    "................................K...........................",
    "..............................KKaK..........................",
    ".............................KaaaaK.........................",
    ".............................KaaaaK.........................",
    ".............................KaabaaK........................",
    "............................KaaabaaK........................",
    "............................KaabbbaaK.......................",
    "...........................KaaabbbaaK.......................",
    "...........................KaabbcbaaK.......................",
    "..........................KaaabcdbbaK.......................",
    ".........................KaaabbcdcbaaK......................",
    "........................KaaabbcdddbaaK......................",
    "........................KaabbbcdddbaaK......................",
    ".......................KaabbbcdnddcbaK......................",
    "......................KaaabbccnnndcbaaK.....................",
    "....................KKaaabbbcnnnnndccbaKK...................",
    "...................KaaaabbbccnnnnnncccbaaK..................",
    "..................KaaaabbccdnnnnnnnndccbaaK.................",
    "................KKaaabbccddnnnnnnnnndddccbaK................",
    "...............KaaabbccddnnnnnnnnnnnndddccbaKK..............",
    ".............KKaabbcccdnnnnnnnnnddddddddddcbbaKK............",
    "............KaabbbccdnnnnnndddddddddddddddddcbaaKK..........",
    "..........KKabbbcccnnnnnnddddddddddddddddddddcbaaaKK........",
    ".........KaabbbccnnnnnnnddddddddddddddddddddddcbbaaaK.......",
    "........KaabbbcnnnnnnnndddddddddddddddddddddddddbbaaaK......",
    ".......KaabbbcnnnnnnndddddddddddddddddddddddddddddbaaK......",
    "......KaabbccnnnnnnnddddddddddddddddddddddddddKKKddbaaK.....",
    ".....KaaabcccnnnnnnndddddddddddddddddddddddddKKWWKddaaaK....",
    ".....KaabcccnnnnnnnddddddddddddddddddddddddddKKWWKdddaaaK...",
    "....KaabbcccnnnnnnddddddddddddKKKddddddddddddKKKKKdddcaaK...",
    "...KaabbcccnnnnnnddddddddddddKKWWKdddddddddddKKKKKddddbaaK..",
    "..KaabbcccnnnnnnnddddddddddddKKWWKdddddddddddKKKKKddddcaaK..",
    "..KaabccccnnnnnndddddddddddddKKKKKdddddddddddKBBBKdddddbaaK.",
    "..KaabcccnnnnddddddddddddddddKKKKKdddddddddddKBBBKdddddbaaK.",
    ".KaabbcccndddddddddddddddddddKKKKKddddddddddddKKKddddddbaaK.",
    ".KaabccccndddddddddddddddddddKBBBKdddddddddddddddddddddcbaaK",
    ".KabbcccnddddddddddddddddddddKBBBKdddddddddddddddpppppdcbaaK",
    ".KabbcccndddddddddddddddddddddKKKddddddddddddKddpppppppcbaaK",
    "KaabbccccccddddddddddddddddddddddddddKddddddKKKddpppppccbaaK",
    "KabbbcccccccdddddddddddpppppppddddddKKKddddKKKdddddddzcccaaK",
    "KabbbcccccccddddddddddpppppppppddddddKKKKKKKKdddddddzccccbaK",
    "KabbbccccccccddddddddddpppppppddddddddKKKKKKdddnnnnnnccccbaK",
    ".KabbcccccccccdddddddddddddddddddddddddKKKKddnnnnnnnccccbbaK",
    ".KabbcccXcccccccddddddddddddddddddddddddddddnnnnnnncXcccaaaK",
    ".KabbbccXXcccccccccddddddddddddddddddddddddnnnnnnncXXccbaaaK",
    ".KaabbbcXXXXcccccccdddddddddddddddddddddddnnnnnncXXXXcbaaaK.",
    "..KaabbbcXXXXXcccccccdddddddddddddddddddddddcccXXXXXcbaaaaK.",
    "...KaabbbcXXXXzzcccccccccdddddddddddddddcccccXXXXXXcbaaaaK..",
    "...KaaabbbbXnnzzzzzzccccccccccccccccccccczzzzXXXXXbbaaaaaK..",
    "....KaaabbbbXXnnzzzzzzzzzccccccccccczzzzzzzzzXXXXbbaaaaaK...",
    ".....KaaabbbbbXznnnzzzzzzzzzzzzzzzzzzzzzzzzzXXXbbbaaaaaK....",
    "......KaaaabbbbbbzznnnnnnnzzzzzzzzzzzzzzzzXXbbbbaaaaaKK.....",
    ".......KKaaaabbbbbbbzzzzzzzzzzzzzzzzznnnnbbbbbaaaaaKK.......",
    ".........KKaaaaabbbbbbbbbzzzzzzzzzbbbbbbbbbaaaaaaKK.........",
    "...........KKaaaaaaabbbbbbbbbbbbbbbbbbbaaaaaaaaKK...........",
    ".............KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.............",
    "................KKKKKKaaaaaaaaaaaaaaaaaaKKKK................",
    "......................KKKKKKKKKKKKKKKKKK...................."
  ] };
  const gloss = { x: 10, y: 18, rows: [
    "..............WWW",
    "..............WWW",
    ".................",
    ".........WW......",
    ".......WWWW......",
    ".....WWWWWW......",
    "....WWWWWW.......",
    "...WWWWWWW.......",
    "...WWWWWW........",
    "..WWWWWW.........",
    "..WWWW...........",
    "..WW.............",
    "..W..............",
    "WW...............",
    "WW...............",
    "WW..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const squeeze=pulse(t,2,6,7,11),stretchUp=pulse(t,7,11,12,17);
    const wobble=pulse(t,13,17,18,22)-.5*pulse(t,18,22,23,27);
    const scale=1-.14*squeeze+.10*stretchUp-.05*wobble;
    stretch(gel,28,53,1+(1-scale)*.59,scale);
    const slip=Math.round(2*pulse(t,6,10,11,14)-2*pulse(t,11,14,15,20));
    paint(gloss,Math.round((scale-1)*9),Math.round((1-scale)*22)+slip);
    return canvas;
  };
})();
return slime_iso;
},
function(){
const goblin_iso = (() => {
  // ゴブリン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", V: "#1b482c", N: "#3a802e", U: "#74b636",
    L: "#b8e14f", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const feet = { x: 10, y: 36, rows: [
    "......KKKKK.....................KKKKK.........",
    ".....KNUNNNK...................KNUNNNK........",
    "....KUUUUUNNK.................KUUUUUNNK.......",
    "...KVUUUUUNNVK...............KVUUUUUNNVK......",
    "...KUUUUUUUNVK...............KUUUUUUUNVK......",
    "..KVUUUUUUUNVK..............KVUUUUUUUNVK......",
    "..KUUUUUUUNNVK..............KUUUUUUUNNVK......",
    "..KUUUUUUUNNVK.............KVUUUUUUUNNVK......",
    "..KUUUUUUUNVVK.............KUUUUUUUNNVVK......",
    ".KVUUUUUUUNVK.............KVUUUUUUUNNVK.......",
    ".KUUUUUUUNNVK.............KUUUUUUUNNVVK.......",
    ".KUUUUUUUNNVK.............KUUUUUUUNNVK........",
    ".KUUUUUUUNVVK.............KVUUUUUUUNNK........",
    "KVUUUUUUUNVK..............KVUUUUUUUNNVKKK.....",
    "KUUUUUUUNNVK..............KVVUUUUUUUUUUUUKK...",
    "KUUUUUUUNNVK...............KVUUUUUUUUUUUUUUK..",
    "KVUUUUUUUNNK...............KVVUUUUUUUUUUUUUNK.",
    "KVUUUUUUUNNVKKK.............KVUUUUUUUUUUUUUNVK",
    "KVVUUUUUUUUUUUUKK...........KVUUUUUUUUUUUUNNVK",
    ".KVUUUUUUUUUUUUUUK...........KUUUUUIUUIUNINVVK",
    ".KVVUUUUUUUUUUUUUNK..........KVUUUUIUUINNIVVK.",
    "..KVUUUUUUUUUUUUUNVK..........KVNNVNNVNNVVVK..",
    "..KVUUUUUUUUUUUUNNVK...........KVVVVVVVVVKK...",
    "...KUUUUUIUUIUNINVVK............KKKKKKKKK.....",
    "...KVUUUUIUUINNIVVK...........................",
    "....KVNNVNNVNNVVVK............................",
    ".....KVVVVVVVVVKK.............................",
    "......KKKKKKKKK..............................."
  ] };
  const torso = { x: 2, y: 22, rows: [
    "......................................KKKKK............",
    ".........................KKKKKKK....KKKKKKKKK..........",
    "............KKKKK....KKKKUUUUUUNKKKKKKLLLLUKKK.........",
    "..........KKKKKKKKKKKUUUUUUUUUUUUUNKLLLLLLLUUKK........",
    ".........KKKLLLLUKKUUUUUUUUUUUUUUUKLLLLLLLLLUUKK.......",
    "........KKLLLLLLLUUKUUUUUUUUUUUUUKLLLLLLLLLUUUNKK......",
    ".......KKLLLLLLLLLUUKUUUUUUUUUUUUKLLLLLLLLLUUUNKK......",
    "......KKLLLLLLLLLUUUNKUUUUUUUUUUUKLLLLLLLLUUUUNKK......",
    "......KKLLLLLLLLLUUUNKUUUUUUUUUUUKULLLLLUUUUUNNNKK.....",
    "......KKLLLLLLLLUUUUNKUUUUUUUUUUUKUUUUUUUUUUNNNNNKK....",
    ".....KKUULLLLLUUUUUNNKUUUUUUUUUUUUKUUUUUUUNNNNUNNVKK...",
    "....KKUUUUUUUUUUUUNNNKUUUUUUUUUUUUNKNNNNNNNNNUUUNNKK...",
    "...KKVUUUUUUUUUUNNNNKUUUUUUUUUUUUNNNKVNNNNNUUUUUNNVKK..",
    "...KKUUUUUNNNNNNNNNKUUUUUUUUUUUUNNNNNKVVUUUUUUUUNNVKK..",
    "..KKVUUUUUUUNNNNNVKUUUUUUUUUUUNNNNNNNNKVUUUUUUUUNNVKK..",
    "..KKVUUUUUUUUNNVVKUUUUUUUUUUNjjjjjjjjjKVVUUUUUUUUNNKK..",
    "..KKVUUUUUUUUNNVKHHHHHjjjjjjJJJJJJJJHHHKVUUUUUUUUNNVKK.",
    "..KKUUUUUUUUNNVVKHHHHHHHHHHJJGGOHHHHHHHKVUUUUUUUUNNVKK.",
    ".KKVUUUUUUUUNNVKHHHHHHHHHHHHGGGGOHHHHHHKVUULLLLLUUNVKK.",
    ".KKVUUUUUUUUNNVKHHHHHHHHHHHGGGGGOHHHHHHKVLLLLLLLLUUNKK.",
    ".KKVULLLLLUUNNVKJHHHHHHHHHHGGGGOOHHHHHHHKLLLLLLLLUUNKK.",
    ".KKLLLLLLLLUUNVKJJJJHJHHHHHOOOOOOHHHJJJKLLLLLLLLUUUNNKK",
    ".KKLLLLLLLLUUNKJJJJJHJHJJJJHOOOHHHJJJJJKLLLLLLLUUUUNNKK",
    "KKLLLLLLLLUUUNNKJJJHJJJHJJJJJHHHJJHJJJJKULLLLLVUUNNNVKK",
    "KKLLLLLLLUUUUNNKJJJHJJJHJJJJJJHJJJJHJJJKUUUUUUVUUNNNVKK",
    "KKULLLLLVUUNNNVKJJHJJJJHJJJJJHJJjJJJHJJKUUUUUUVUNNNVVKK",
    "KKUUUUUUVUUNNNVKJJHJJJJjHJJJJHJjjjjJJJjjKNUUUUVNNNVVKK.",
    "KKUUUUUUVUNNNVVKJJJJJJJjHJJJJJJjjjjjjJjjKVNNNNVNVVVVKK.",
    ".KKNUUUUVNNNVVKjjJJJJJjjjjjJJJjjKjjjjjjKKKKVVVVVVVKKK..",
    ".KKVNNNNVNVVVVKjjjjJJjjjjjjjJjjK.KKKjjK..KKKKKVKKKKK...",
    "..KKKVVVVVVVKKKKKjjjjjjKjjjjjjjK....KK.....KKKKKKK.....",
    "...KKKKKVKKKKK...KKKjjK.KKjjjjK...............K........",
    ".....KKKKKKK........KK....KKjjK........................",
    "........K...................KK........................."
  ] };
  const farEar = { x: 42, y: 3, rows: [
    ".....................K.",
    "....................KVK",
    "...................KVVK",
    "..................KVVVK",
    "..................KVVVK",
    ".................KVVUVK",
    "...............KKVVUUK.",
    "............KKKVVVUUVK.",
    ".........KKKVVVVVUUUVK.",
    "......KKKVVVVVVUUUUVVK.",
    "...KKKVVVVVVVUUUUNUVVK.",
    ".KKVVVVVVVVUUUUNNUUVK..",
    "KVVVVVVVUUUUUNNNUUVVK..",
    "KVVVVVUUUUUNNNNUUUVK...",
    ".KVVUUUUUNNNNNNUUVK....",
    ".KVVVUUNNNNNNNUUUVK....",
    ".KVVVNNNNNNNNUUUVK.....",
    "..KNNNNNNNNNUUVVK......",
    "..KVNNNNNNNUUVVVK......",
    "..KVVNNNNNUVVVVK.......",
    "...KVVNNNVVVVVK........",
    "...KVVVNVVVVKK.........",
    "...KVVVVVVKK...........",
    "....KVVVKK.............",
    "....KVKK...............",
    ".....K................."
  ] };
  const face = { x: 16, y: 0, rows: [
    "......................K.................",
    "............K........KNK................",
    "...........KNK......KNNK................",
    "..........KNNNK...KKNNNNK....KK.........",
    "...K......KNUNNKKKNNNUNNK.KKKNNK........",
    "..KNKK...KNNUUNNUNNNUUNNNKNNNNNNK.......",
    "..KNNNKKKNNUUUNNNNNUUUUNNNNUUNNNK.......",
    "..KNNUNNKNNUUUUNNNUUUUUNUUUUUUNNNK......",
    ".KNNNUUNNNNUUUUNNUUUUUUULLUUUUNNNK......",
    ".KNNNNUUUNNUUUULLLUUUULLLLLLLUUNNNK.....",
    ".KNUNNUUUUUUULLLLLLLLLLLLLLLLLLNNNK.....",
    ".KNNUUUUUUULLLLLLLLLLLLLLLLLLUUUNNNKKK..",
    ".KNNNUUUULLLLLLLLLLLLLUUUUUUUUNNNNNVVVK.",
    ".KNNNNNLLLVVVLLUUUUUUUUUUUNNNNUUUVVVVVK.",
    "KNNNNNLLLNVVVVVUUUUUUUUUUUUUUUUUVVVVVVK.",
    "KNNNNNNNNNVVVVVVVUUUUUUUUUUUUUVVVVVVVK..",
    "KNNNNNLLLLUVVVVVVVVUUUUUUUUUUVVVVVVNNVK.",
    "KUUULLLLLUUUUVVVVVVVVUUUUUUUUVVVVVNNNVK.",
    "KUUUULLUUUUUUUUVVVVVVUUUNNNUUVVVUUUUNVK.",
    "KUUUUUUUUUUUUKKKKVVVVUUUNNLNUUKKKKKUUVK.",
    "KUUUUUUUUUUUUKWWKKKKUUUNNNLLUKKWWKKUUUK.",
    "KUUUUUUUUUUUUKKKKKKKUUUNNLLLNKKKKKKUUUK.",
    "KUUUUUUUUUUUUKOOOOKUUUNNNLLLLUKOOOKUUUUK",
    "KUUUUUUUUUUUUKOOOOKUUUNNLLLLLNKOOOKUUUUK",
    "KUUUUUUUUUUUUUKKKKUUUNNNNNLLLNUKKKUUUUUK",
    ".KUUUUUUUUUUUUUUUUUUUNNNNNNNNNUUUUKUUUUK",
    ".KUUNNUUUUUUUUUUUUUUUUNNNNNNNUUUKKKKUUUK",
    "..KUUNNNUUUUUUKKUUUUUUNNNNNNNNKKKFFNUUK.",
    "..KNUNNNNNNUUKKFFFKKUUNNNNKKKKKFFFFNUUK.",
    "...KNNNNNNNNNUKKFFFFFKKKKKKKKFFFFFNNUK..",
    "....KNNNNNNNNNNNFFFFFKKKKKKKKKFFFFNNK...",
    ".....KNNNNNNNNNNNFFFKKKKKKNNNNNFFNNNK...",
    "......KVNNNNNNNNNFFFNNNNNNNNNNNNFNNK....",
    ".......KNNNNNNNNNNFNNNNNNUUUNNNNNKK.....",
    "........KNNNNNNNNNFNNUUUUNNNNNNNK.......",
    ".........KKNNNNNNNNNNNNNNNNNNNNK........",
    "...........KKKNNNNNNNNNNNNNNNKK.........",
    "..............KKKNNNNNNNKKKKK...........",
    ".................KKKKKKK................"
  ] };
  const ear = { x: 0, y: 5, rows: [
    ".K........................",
    "KVKK......................",
    "KVVVK.....................",
    "KVVVVK....................",
    "KVVUVVKK..................",
    "KVVUUUVVK.................",
    ".KVVULUVVKK...............",
    ".KVVUULLUVVKK.............",
    ".KVVUUNULLVVVKKK..........",
    ".KVVVUUNNULLVVVVKKK.......",
    ".KVVVUUNNNNULLVVVVVKKK....",
    "..KVVUUUNNNNNULLLLVVVVKK..",
    "..KVVVUUUNNNNNNNUULLUUVVK.",
    "...KVVUUUNNNOONNNNUUUUUUK.",
    "....KVVUUUNNNOOONNNNNUUUK.",
    "....KVVVUUUNNNOOOOONNNNUK.",
    ".....KVVVUUUNNNOOOOOONNUK.",
    ".....KVVVVUUUNNNOOOOONNUVK",
    "......KVVVVUUUUNNOOOONUUVK",
    ".......KVVVVUUUUNNNOONUUVK",
    "........KVVVVUUUUNNNUUUUVK",
    ".........KVVVVUUUUUUUUUVVK",
    "..........KKVVVVUUUUUUVVVK",
    "............KVVVVVVUUVVVK.",
    ".............KVVVVVVVVVK..",
    "..............KKKVVVVKK...",
    ".................KKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift=Math.round(Math.sin(t*Math.PI/12));
    const twitch=pulse(t,9,12,13,17)+.55*pulse(t,17,19,20,23);
    paint(feet);
    paint(torso,0,lift);
    turn(farEar,46,18,.22*pulse(t,29,32,34,39)*180/Math.PI,lift-2,lift,true);
    paint(face,lift,lift);
    turn(ear,20,23,.25*twitch*180/Math.PI,lift+2,lift,true);
    return canvas;
  };
})();
return goblin_iso;
},
function(){
const orc_iso = (() => {
  // オーク　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#af6058", H: "#733828",
    s: "#de9977", t: "#ffdab3", V: "#223938", N: "#466355",
    U: "#799865", L: "#acca7b", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const waist = { x: 9, y: 33, rows: [
    "........KKKKK...................KKKKK........",
    ".......KNNNNNK.................KNNNNNK.......",
    "......KUUUUUNNK...............KUUKKKKKK......",
    ".....KUUUUUUUNNK.....KKKKKKKKKKKKDDDDDDK.....",
    "....KUUUUKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDKK....",
    "...KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "..KDDDDDDDDDDDDDDDDDDDHHHHHHHHHHHHHHHHDDKK...",
    "..KDDHHHHHHHHHHHHHHHHHHHHHJJJJJJJHHHHHDDKK...",
    "..KDDHHHHHHHHHHHHHJJJJJJJJJJJJJJJHHHHHDDDK...",
    "..KDDHHHHHHHHHHHHHJJJJJJJJJJJJJJHHHHHHHDDK...",
    "..KDHHHHHHHHHHHHHHJJJJJJJJJJJJJJHHHHHHHDDK...",
    "..KDHHHHHHHHHHHHHJJJJJJJJOOJJJJJHHHHHHHDDDK..",
    "..KDHHHHHHHHHHHHHJJJJJOOOOOJJJJJHHHHHHHDDDK..",
    "..KDHHHHHHHHHHHHHJJJJJOOOOOJJJJHHHHHHHHDDDK..",
    "..KDHHHHHHHHHHHHHJJJJJJOOOOJJJJHHHHHHHHHDDDK.",
    "..KHHHHHHHHHHHHHJJJJJJJOOOOJJJJHHHHHHHHHDDDK.",
    "..KHHHHHHHHHHHHHJJJJJJJOOOOJJJHHHHHHHHHHDDDK.",
    "..KHHHHHHHHHHHHHJJJJJJJOOOOJJJHHHHHHHDDDDDDDK",
    "..KDDDDDDHHHHHHHHJJJJJJJOOJJJJHHDDDDDDDDDDDDK",
    ".KKDDDDDDDDDDDDDDDJJJJJJOJJJJJDDDDDDDDDDDKKK.",
    ".KKDDDDDDDDDDDDKKKKJJJJJJJJJJDDDDDDDDKKKKNVVK",
    ".KKDDDDKKKKKKKKNNNKJJJJJJJJJJDDDDKKKKNNNNNVVK",
    ".KUKKKKUUUUUUUUNNNVKJJJJJJJJKKKKKUINNINNIVVVK",
    "KNUUUUUUUUUUUUNNNNVVKJJJJJKKNNNNNNINNINVIVVK.",
    "KNUUUUUUUUUUNNNNNNVVKKJJKKKVNNNNNVNNVVVVVVK..",
    "KNNUUUUUUUINNINNIVVVK.KK...KKVVVVVVVVVVVKK...",
    ".KNNNNNNNNINNINVIVVK.........KKVVVKKKKKK.....",
    "..KVNNNNNVNNVVVVVVK............KKK...........",
    "...KKVVVVVVVVVVVKK...........................",
    ".....KKVVVKKKKKK.............................",
    ".......KKK..................................."
  ] };
  const muscle = { x: -1, y: 15, rows: [
    ".............................KKKKKKK............KKKKK............",
    "........................KKKKKUUUUUUNKKKKK....KKKKKKKKKKK.........",
    ".....................KKKUUUUUUUUUUUUUUNNNKKKKKKKULUUUKKKK........",
    "...................KKUUUUUUUUUUUUUUUUUUUNNNNKLLLLLLLLUUUKK.......",
    "..........KKKKK...KUUUUUUUUUUUUUUUUUUUUUUNNKLLLLLLLLLUUUUKK......",
    ".......KKKKKKKKKKKUUUUUUUUUUUUUUUUUUUUUUUUKLLLLLLLLLLLUUUNKK.....",
    "......KKKKULUUUKKKUUUUUUUUUUUUUUUUUUUUUUUKLLLLLLLLLLLLUUUUNKK....",
    ".....KKLLLLLLLLUUUKUUUUUUUUUUUUUUUUUUUUUKLLLLLLLLLLLLUUUUUNNKK...",
    "....KKLLLLLLLLLUUUUKUUUUUUUUUUUUUUUUUUUUKLLLLLLLLLLLLUUUUUNNKK...",
    "...KKLLLLLLLLLLLUUUNKUUUUUUUUUUUUUUUUUUKULLLLLLLLLLLUUUUUNNNVKK..",
    "..KKLLLLLLLLLLLLUUUUNKUUUUUUUUUUUUUUUUUKULLLLLLLLLLUUUUUUNNNVKK..",
    ".KKLLLLLLLLLLLLUUUUUNNKUUUUUUUUUUUUUUUUKUULLLLLLLLUUUUUUNNNVVKK..",
    ".KKLLLLLLLLLLLLUUUUUNNKUUUUUUUUUUUUUUUUKUUUULLLUUUUUUUUNNNNVVKK..",
    "KKULLLLLLLLLLLUUUUUNNNVKUUUUUUUUUUUUUUUKNUUUUUUUUUUUUUNNNNVVVKK..",
    "KKULLLLLLLLLLUUUUUUNNNVKUUUUUUNUUUUUUUUUKUUUUUUUUUUUUUUNNNVVKK...",
    "KKUULLLLLLLLUUUUUUNNNVVKUUUUUUNNUUUUUUUUKNUUUUUUUUUUUUUUNNVVVKK..",
    "KKUUUULLLUUUUUUUUNNNNVVKUUUUUUNNUUUUUUUUUKNNUUUNUUUUUUUUUNNNVKK..",
    "KKNUUUUUUUUUUUUUNNNNVVVKUUUUUNNNUUUUUUUUUUKNNNUUUUUUUUUUUNNVNKK..",
    ".KKUUUUUUUUUUUUNNNNNVVKUUUUUUNNNUUUUUUUUUUUKNNNUUUUUUUUUUNNNNKK..",
    "KKVNUUUUUUUUNNNNNNNVVVKUUUUUNNNNUUUUUUUUUUUUKVUUUUUUUUUUUNNNVKK..",
    "KKUUUUUUUUUUUNNNNVVVVKUUUUNNNNNNNUUUUUUUUUUNKVUUUUUUUUUUNNNNVKK..",
    "KKUUUUUUUUUUUNNVUVVVKUUUNNNNNNNNNNUUUUUUNNNNNKUUUUUNNUUUNNNNVKK..",
    "KKUUUUUUUUUUUNNNVVVKNNNNNNNNNNNNNNNNNNNNNNNNNKUUUNUUUUUUUUUVVKK..",
    "KKUUUUUUUUUUUNNNVVKNNNNNNNNNNNNNNNNNNNNNNNNNNKNUUUUUUUUUUUUUNKK..",
    "KKUUUUUUUUUUNNNNVVKNNNNNNNNNNNNNNNNNNNNNNNNNVKNUUUUUUUUUUUUUNNKK.",
    "KKUUUUUNNUUUNNNNVKNNNNNNNNNNNNNNNNNNNVVVVVVVVKNUUUUUUUUUUUUUNNKK.",
    "KKUUUNUUUUUUUUUVVKNNNNNNNNNNNNNNNNVVVVVVVVVVVKUUUUUUUUUUUUUUNNVKK",
    "KKNUUUUUUUUUUUUUNKVVVVNNNNNNNVVVVVVVVVVVVVVVVKUUUUUUUUUUUUUUNNVKK",
    "KKNUUUUUUUUUUUUUNNKVVVVVVVVVVVVVVVVVVVVVVVVVVKUUUUUUUUUUUUUNNNVKK",
    "KKNUUUUUUUUUUUUUNNKKKVVVVVVVVVVVVVVVVVVVVVVVKKUUUUNUUUUUUUNNNVVKK",
    "KKUUUUUUUUUUUUUUNNVKKKKKVVVVVVVVVVVVVVVVVKKKKKNUUUNUUUVUUNNNNVVKK",
    "KKUUUUUUUUUUUUUUNNVKK...KKKKKVVVVVVVKKKKK....KKNUUNUUUVNNNNNVVKK.",
    "KKUUUUUUUUUUUUUNNNVKK........KKKKKKK.........KKNNNNNNNVNNNNVVVKK.",
    "KKUUUUNUUUUUUUNNNVVKK.........................KKVNNNNNVNVVVVVKK..",
    "KKNUUUNUUUVUUNNNNVVKK..........................KKKVVVVVVVVVKKK...",
    ".KKNUUNUUUVNNNNNVVKK............................KKKKKVVVKKKKK....",
    ".KKNNNNNNNVNNNNVVVKK..............................KKKKKKKKK......",
    "..KKVNNNNNVNVVVVVKK..................................KKK.........",
    "...KKKVVVVVVVVVKKK...............................................",
    "....KKKKKVVVKKKKK................................................",
    "......KKKKKKKKK..................................................",
    ".........KKK....................................................."
  ] };
  const belt = { x: 14, y: 36, rows: [
    "...............................KK..",
    "..KKK...............KKKKK..KKKKjjK.",
    ".KjjjKKKKK.....KKKKKHHHHHKKjjjHHjK.",
    ".KjHHHjjjjKKKKKHHHHHYYYYYHjHHHHHjK.",
    ".KjHHHHHHHHjjjHYYYYYOOOOOHHHIIHHjK.",
    ".KjHJJIIHHHHHHHGOOOOOOOOGHHJIIHHjjK",
    ".KHHHHIIJJHHHHHGOHHHHHHOGHJHHHHHjjK",
    "KjHHHHHHHHJJJJHGOHHHHGGGGOHHHHHHjjK",
    "KjHHHHHHHHHHHHHGOHHHHGGGGOHHHHjjjjK",
    "KjjjjHHHHHHHHHHGOHHHHHHOGOHjjjjjKK.",
    "KjjjjjjjjjjHHHHGOOOOGGGGGOHjjKKK...",
    ".KKKjjjjjjjjjjHGGGGGOOOOOOHKK......",
    "....KKKKKKjjjjHOOOOOOOOHHHK........",
    "..........KKKKHOOOHHHHHKKK.........",
    "..............KHHHKKKKK............",
    "...............KKK................."
  ] };
  const head = { x: 8, y: 1, rows: [
    ".............................KKKK.....................",
    ".......................KKKKKKDDDDKK...................",
    "....................KKKUUDDDDDDDDDDKK.................",
    "..................KKUDDDDDDDDDBBDDDDDKK...............",
    "................KKDDDDDDDDDDBBBBBBBBDDDKK.............",
    "..............KKDDDDDDDBBBBBBBBBBBBBBBDDDK............",
    ".............KDDDDBBBBBBBBBBBBBBBDDDDDDDDK.........KK.",
    "............KDDDDBBBBBBBBBBBDDDDDDDDDDDDDDK.....KKKVVK",
    "...........KDDDDBBBBBBBBBBBDULUUUUUDDDDDDDKK..KKVVVVVK",
    ".K.........KDDDBBVVVVDBBBLLLLLLLLLUUUUDDDVVVKKVVVVVVK.",
    "KVKK......KDDDBBBVVVVVVLLLLLLLLLLLLUUUUVVVVVVVVVVNVVK.",
    ".KVVKK....KDDBBDDVVVVVVVVVLLLLLLLLLLUVVVVVVVVVVNNNVK..",
    ".KVVVVKK.KDDDDDDDDDVVVVVVVVVLLLLLLLVVVVVVVVNVVNNNVVK..",
    "..KVNNVVKKDDDDDDDDDDLVVVVVVVLLLLLLLVVVVVVUUNNNNNNVVK..",
    "..KVVNNNNDDDDDDDDDDLLKKWVVVVLLLLLLLVVVVKKUUUNVNNVVK...",
    "...KVNNNNUDDDDDDDDULLKKKKKKLLLLLLLLLKKKKKUUUNVNNVVK...",
    "...KVVNNNUUUDDDDDDLLLKGGGGKLLLLLLLLUKGGGKUUUUVNVVK....",
    "....KVVNNUUUUUDDDULLLLKKKKLLLLLLLLUUUKKKUUUUUNVVVK....",
    "....KVVVNUUUUUUUDUULLLLLLLLLLLLLLUUUUUUUUUUUUNHKK.....",
    ".....KVVNUUUUUUUUUULLLLLLLLLLLLLUUUUUUUUUUUUNHIHK.....",
    ".....KVVVUUUUUUUUHUULLLLLLLLLLUUUUUUUUUUUUUUHIIHK.....",
    "......KVVUUUUUUUHWHUUULLLLLLUUUUUUUUUUUUUNNHIIIHK.....",
    ".......KKNUUUUUUHWWHNNNNNNNNNNUUUUUUUNNNNNHIIFIHK.....",
    ".........KUUUNNNNHWWHNNNNNNUUUUUUUUUNNNNNNHIFFHK......",
    ".........KNUUNNNNHWWIHHNUUUUUUUUUUUUUUUNNHIIFFHK......",
    "..........KNNUNNNHIWWIIHUUUUUUUUUUUUUUUUHIIFFIHK......",
    "..........KNNNNNNHIWWWIIHHUUUUUUUUUUUUUHIIFFFIHK......",
    "...........KNNNNNNHIWWWWIIHUUUUUUUUUUUHIIIFFIHK.......",
    "............KNNNNNHIWWWWWIIHUUUUUUKKKKHIIFIIIHK.......",
    ".............KNNNNNHIWWWWIIHKKKKKKKKKKHIIIIIHK........",
    "..............KNNNNUHIIWIIIHKKKKKKKKKKHIIIIHNK........",
    "...............KNNNNUHIIIIHUKKKKKKUUUUUHHHHNK.........",
    "...............KNNNNNUHHIIHUUUUUUUUUUUUUUUKK..........",
    "................KKNNNNUUHHLLLLUUUUUULLUUUK............",
    "..................KKNNNNUUUUUULLLLLLUUUNK.............",
    "....................KKNNNNNUUUUUUUUUNNKK..............",
    "......................KKNNNNNNNNKKKKKK................",
    "........................KKKKKKKK......................"
  ] };
  const snout = { x: 31, y: 17, rows: [
    ".......HHHHH.......",
    "....HHHsssssHHH....",
    "..HHsssstttttssHH..",
    ".HssstttssssssssOH.",
    ".HssssssssssKKKsOH.",
    "HsssKKKsssssKKKssHH",
    "HsssKKKsssssKKKsOHH",
    "HsssKKKsssssssssHHH",
    ".HssssssssssssOHHH.",
    ".HOOOOOOOOOOOHHHHH.",
    "..HHHOOOOOHHHHHHH..",
    "....HHHHHHHHHHH....",
    ".......HHHHH......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const sniff=pulse(t,10,13,16,21)+pulse(t,20,23,25,30),up=Math.round(2*sniff);
    paint(waist);
    paint(muscle,0,-up);
    paint(belt);
    paint(head,0,-Math.round(sniff));
    paint(snout,Math.round(sniff),1-Math.round(sniff));
    return canvas;
  };
})();
return orc_iso;
},
function(){
const skeleton_iso = (() => {
  // スケルトン　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#705864", W: "#fffefd",
    w: "#dfc6a3", y: "#998473", F: "#fff4d6", I: "#ffdf9e"
  };
  const bones = { x: 7, y: 21, rows: [
    "..................K.................",
    ".................KyK................",
    "................KFyyK...............",
    "............KKKKFFFyyKK.............",
    "..........KKKKKKFFFyyKKKK....KKK....",
    "..KKKK..KKKKKKKKFFFyyKKKKKKKKyyyK...",
    ".KyyyyKKKKKKKKKKFFFyyKKKKKKyyyWyyK..",
    "KyyWWyyyyKKKKKKKFFFyyKKKKyyyWWyyyK..",
    "KyyyyWWWyyyyyKKKFFFyyKKyyyWWyBFByK..",
    "KyyyyyyyWWWWyyyyyyyyyyyyWWyBFFwBK...",
    ".KyyBFFByyyyWWWWWWWWWWWWyBFFwwBB....",
    "..KKBwwFFByyyyyyyIFyyyyyBFwwBBBK....",
    "...KBBBwwFFByyyyyIFyyyBFFwBBBFBK....",
    "...KKKBBBwwFFByyyIFyBFFwwBBFFwBK....",
    "...KKBFBBBBwwFFFFIFFFwwBBBFwwBBK....",
    "...KKBwFFBBBBwwwwIFwwBBBFFwBBBKK....",
    "...KKBBwwFFBBBBBBIFBBBBFwwBBFBKK....",
    "...KKKBBBwwFFBKKFIFyBFFwBBBFwBKK....",
    "....KKBFBBBwwFFFFIFFFwwBBFFwBBK.....",
    "....KKBwFFBBBwwwwIFwwBBBFwwBBKKK....",
    "..KKKKBBwwFFBBBBBIFBBBBFwBBBKKBK....",
    ".KBwwKKBBBwwFFBKFIFyBFFwBBKKKwBK....",
    "..KBFwwKKBBBwwFFFIFFFwwBBKKKFwBK....",
    "..KBwFwwKKKBBBwwwIFwwBBBKKKFwBBK....",
    "...KBwFFwwKKKBBBBIBBBBKKKKFwwBBK....",
    "...KBwwwKKKKKKKKBFyyBKKKKKwwwBK.....",
    "...KKBwwKKKKKwwKBByBBKKKKKwBKK......",
    "...KKBwwKKKKKFFFKBBBKwwwwBBK........",
    "..KFFKBBwwwwwwwwwKKKwwwBBBKK........",
    ".KFFFKBBBBBwwwwwwBBBBBBBKKyK........",
    ".KFFFFKKBBBBBBBBBBBBBKKKByyK........",
    ".KyyyyyyKKKKBBBBBKKKKKwwwwwKKKK.....",
    "..KyyyBByK..KKKKK....KwwwwwwwwwKK...",
    "...KBBByyK...........KwwFFFwwwwwwK..",
    "...KwwwwwKKKK........KBwwwwFFFwwwwK.",
    "...KwwwwwwwwwKK......KBBwwwwwBFFBwwK",
    "...KwwFFFwwwwwwK......KBBBwwwBwwBwwK",
    "...KBwwwwFFFwwwwK......KKBBBBBwBwBBK",
    "...KBBwwwwwBFFBwwK.......KKBBBBBBBK.",
    "....KBBBwwwBwwBwwK.........KKKKKKK..",
    ".....KKBBBBBwBwBBK..................",
    ".......KKBBBBBBBK...................",
    ".........KKKKKKK...................."
  ] };
  const skull = { x: 2, y: -1, rows: [
    "................KKKKKKKKK.................",
    "............KKKKFFFFFFFFFKKKK.............",
    "..........KKFFFFWFFFFFFFFFFFFKK...........",
    "........KKFWWWWWWWWWWWWWWWFFFFFKK.........",
    "......KKFWWWWWWWWWWWWWWWWWWFFFFFwKK.......",
    ".....KFFWWWWWWWWWWWWWWWWWWWFFFFFFwwK......",
    "....KFFWWWWWWWWWWWWWWWWWWWFFFFFFFFwwK.....",
    "...KFFWWWWWWWWWWWWWWWWWWFFFFFFFFFFwwyK....",
    "..KFFWWWyWWWWWWWWWWWWWWFFFFFFFFFFFFFwyK...",
    "..KFFWWWWyyWWWWWWWWWWFFFFFFFFFFFFFFFFyK...",
    ".KFFFWWWWWWyyWWWWWFFFFFFFFFFFFFFFFFFFFyK..",
    ".KFFFWWWWWWWWyFFFFFFFFFFFFFFFFFFKKKKKFFK..",
    "KFFFFFWWWWWWyFFFFFFFFFFFFFFFFFFKKKKKKKFFK.",
    "KFFFFFFWWWWyWFFFBKKKKKBFFFFFFFBKKKKKKKBFK.",
    "KFFFFFFFFFFFyFFBKKKKKKKBFFFFFBKKKKKKKKKBFK",
    "KFFFFFFFFFFFFyBKKKKKKKKKBFFFFBKKKKKKKKKBFK",
    "KFFFFFFFFFFFFBKKKKKKKKKKKBFFFBKKKDDDKKKBFK",
    "KFFFFFFFFFFFFBKKKKKKKKKKKBFFFBKKDDDDDKKBFK",
    "KwFFFFFFFFFFFKKKKDDDDDKKKKFFFBKDDDDDDDKBFK",
    ".KFFFFFFFFFwwKKKDDDDDDDKKKFFFBKDDDDDDDKBFK",
    ".KwFFFFFFFFwwKKDDDDDDDDDKKFFFBKDDDDDDDKBFK",
    "..KwwFFFFFFwwBKDDDDDDDDDKBFKFFBKDDDDDKBFK.",
    "..KwwwwFFFFwwBKDDDDDDDDDKBKKKFFKKDDDKKFFK.",
    "...KywwwwwwwwFBKDDDDDDDKBFKKKFFFKKKKKFFK..",
    "....KywwwwwwFFFBKDDDDDKBFKKKKKFFFFFwwFK...",
    ".....KyyywwwFFFFBKKKKKBFFKKFKKFFFFFwwK....",
    "......KKyyywwwwFFFFFFFFFFFFFFFFFFFFwwK....",
    "........KKByyywwwwFFFBFFFFBFFFFBFFwwwK....",
    "..........KKBBBBBwwFFBFFFFBFFFFBFwwwK.....",
    "............KKKKBBwFFBFFFFBFFFFBwwwK......",
    "................KKKwFBFFFFBwwwwBwKK.......",
    "...................KwBwwwwwKKKKKK.........",
    "....................KKKKKKK..............."
  ] };
  const arm = { x: 0, y: 25, rows: [
    "........KKK......",
    ".......KFFyK.....",
    "......KFFFFyK....",
    ".....KFFFFFyyK...",
    ".....KFFFFFyyK...",
    ".....KFFFFyyyK...",
    ".....KyFFyyyBK...",
    ".....KyyyyyBBK...",
    "....KwwByBBBK....",
    "....KwwwBBBK.....",
    "...KwwwyyBK......",
    "...KwwwyBBK......",
    "..KFFFyyBK.......",
    ".KFFFFyBBK.......",
    "KFFFFFyyK........",
    "KFFFFyyBK........",
    "KyyyyyyByK.......",
    ".KyyyBBwyyK......",
    "..KBBBwwwyBK.....",
    "...KKBwwwyyK.....",
    ".....KBwwwyyK....",
    ".....KBBwwwyyK...",
    "......KBBFFFFwK..",
    ".......KFFFFFwwK.",
    "......KFFFFFwwwyK",
    "......KwFFFwFwFyK",
    "......KwwwwwwywBK",
    ".......KywyyyyyK.",
    "........KByBBBK..",
    ".........KKKKK..."
  ] };
  const far = { x: 33, y: 22, rows: [
    "...KKK........",
    "..KFFyK.......",
    ".KFFFFyK......",
    "KFFFFFyyK.....",
    "KFFFFFyyK.....",
    "KFFFFyyyK.....",
    "KyFFyyyBK.....",
    "KyyyyyBBBK....",
    ".KByBBByyK....",
    "..KBBBwwyBK...",
    "...KBwwwyyK...",
    "....KBwwwyBK..",
    "....KBwwFFFK..",
    ".....KBFFFFyK.",
    ".....KFFFFFyyK",
    ".....KFFFFyyBK",
    ".....KyyyyyyBK",
    ".....KwyyyBBK.",
    ".....KwwBBBK..",
    "....KwwwyyBK..",
    "....KwwwyBBK..",
    "...KwwwyyBK...",
    "...KFFFFwBK...",
    "..KFFFFFwwK...",
    ".KFFFFFwwwyK..",
    ".KwFFFwFwFyK..",
    ".KwwwwwwywBK..",
    "..KywyyyyyK...",
    "...KByBBBK....",
    "....KKKKK....."
  ] };
  const jaw = { x: 12, y: 23, rows: [
    ".K..........................",
    "KBKK........................",
    "KBBBKK......................",
    ".KBBBBK...................K.",
    ".KBBBBBK................KKBK",
    ".KBBFKBBKK.......KKKKKKKBBBK",
    ".KBBFFKKKBKKKKKKKBKKKKKKKBBK",
    "..KBBFFFKKKBKKKKBFFFFBFFFBK.",
    "..KBBFFFFFFBFFFFBFFFFBFFFBK.",
    "...KBFFFFFFBFFFFBFFFyByFBBK.",
    "....KBFFFFyyyyyyyyyyFFBBBK..",
    ".....KKBFFFFFFFFFFFBBBBKK...",
    ".......KBBBBBBBBBBBBBKK.....",
    "........KKKKKKKKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 9, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const swing=Math.sin(t*Math.PI/18);
    const open=[0,1,2,2,1,0][t%6];
    turn(far,37,27,swing*.13*180/Math.PI,0,0,true);
    paint(bones);
    turn(arm,9,30,-.18*swing*180/Math.PI,0,0,true);
    paint(skull);
    paint(jaw,0,(t<18?open:0)-1);
    return canvas;
  };
})();
return skeleton_iso;
},
function(){
const zombie_iso = (() => {
  // ゾンビ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    H: "#733828", q: "#20192a", h: "#9c6cfa", g: "#7241b1",
    V: "#193b41", Z: "#469687", X: "#77c9a8", F: "#fff2ce",
    J: "#aa5128", f: "#49266a", Q: "#24575b"
  };
  const legs = { x: 3, y: 31, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    "......KDDBBBBBBBBBBBBBBBBBBBBBBBDDDK.......",
    "......KDDBBBBBBBBBBBBBBBBBBBBBBBDDDK.......",
    "......KDDBBBBBBBBBBBBBBBBBBBKKKKKDDK.......",
    "......KDBBBBBBBBBBBBBBBBBBBKZZZZZKDDK......",
    "......KDBBBBBBBBBBBBBBBBBBKZZZZZZZKDK......",
    "......KDBBBBBBBBBBBBBBBBBBKZZZZZZZKDK......",
    ".....KKKKKKBBBBBBBBBBDBBBKVZZZZZZZVKK......",
    "....KKZZZZZKBBBBBBBBDDDBBKVZZZZZZZVKK......",
    "...KKZZZZZZZKBBBBBBDDDDDBKVZZZZZZZVKK......",
    "...KKZZZZZZZKBBBBBDDDDDDDKVZZZZZZZVKK......",
    "..KKVZZZZZZZVKBBBDDDDDDDDKVZZZZZZZVKK......",
    "..KKVZZZZZZZVKBBDDDDDDKDDKVZZZZZZZVKK......",
    "..KKVZZZZZZZVKBDDDDDKKKDDKVZZZZZZZVKDK.....",
    "..KKVZZZZZZZVKDDDDDK...KDKVZZZZZZZVKDK.....",
    "..KKVZZZZZZZVKDDDDK....KKDDDJJJJJJJJKKK....",
    "..KKVZZZZZZZVKDDKK.....KKDDDDDDDJJJJJJKK...",
    "..KKVZZZZZZZVKKK......KKHDDDDDBBDJJJJJJKK..",
    "..KKVZZZZZZZVKKK......KKHDDDDDDDBBJJJJJJKK.",
    ".KKDDDJJJJJJJJKKK.....KKHHDDDDDDDDBBBBBDDKK",
    ".KKDDDDDDDJJJJJJKK.....KKHDDDDDDDDDDDDDDDKK",
    "KKHDDDDDBBDJJJJJJKK.....KKDDDDDDDDDDDDDDDKK",
    "KKHDDDDDDDBBJJJJJJKK....KKDDDDDDDDDDDDDDDKK",
    "KKHHDDDDDDDDBBBBBDDKK....KKKKVHHHHHHHKKKKK.",
    ".KKHDDDDDDDDDDDDDDDKK.....KKKKKKKKKKKKKKK..",
    "..KKDDDDDDDDDDDDDDDKK........KKKKKKKK......",
    "..KKDDDDDDDDDDDDDDDKK......................",
    "...KKKKVHHHHHHHKKKKK.......................",
    "....KKKKKKKKKKKKKKK........................",
    ".......KKKKKKKK............................"
  ] };
  const shirt = { x: 3, y: 18, rows: [
    "...........KKKKK........................",
    "..........KDDDDDKKKKKKKKKK..............",
    "..........KDDDDDDDDDDDDDDDKKKKKK........",
    ".........KDDfffffffffffffffffDDDK.......",
    ".........KDDfffffffffffffffffDDDK.......",
    "........KDDfffffffffffffffffffDDDK......",
    "........KDDfgggfffffffffffffffDDDK......",
    "........KDffgggggggggffffffffffDDK......",
    ".......KDDfggggggggggggggggffffDDDK.....",
    ".......KDffggggggggDZZZDDggggggfDDK.....",
    "......KDDffggghhgggDDZZZZZZDDDDDDDDK....",
    "......KDffgggghhhhhhDZZZZZZZZZDDfDDK....",
    ".....KDDffggghhhhhhhDDZZZZZZZDDgfDDK....",
    ".....KDDfgggghhhhhhhhDDZZZZZDDDgfDDDK...",
    ".....KDffggghhhhhhhhhDDDZZZZDDggffDDK...",
    "....KDDffggghhhhhhhhhhDDZZZDDDggffDDK...",
    "....KDffgggghhhhhhhhhhDDDZDDDgggfffDDK..",
    "...KDDffggghhhhhhhhhhhhDDDDDDgggfffDDK..",
    "...KDfffggghhhhfhhhhhhhDDDDDgggggfffDDK.",
    "...KDffggghhhhfhhhhhhhhhDDDDgggggfffDDK.",
    "..KDfffggghhhhfhhhhhhhhhhDDggggggfffDDK.",
    "..KDffggggghhfhhhhhhhgghhgDggggDDffDDDDK",
    ".KDfffggffggfhhhhhhgffgggggggfDDDffDDDDK",
    ".KDfffDffffffgghhgffffffgggffDDDDfDDDDK.",
    "KDDDDDDDffffffggffffffffffffDDDKKDDDDK..",
    "KDDDDKKDffffffffffffffDffffDDDK.KDDKK...",
    ".KKKK..KfffffffDffffffDDDfDDDDK.KDK.....",
    ".......KDffffDDDDffffDKKDDDDDK...K......",
    ".......KDffDDDDKDDDfDDK.KDDDK...........",
    "........KDDDDKK.KDDDDK...KDK............",
    "........KDDKK....KDDDK....K.............",
    ".........KK.......KDK...................",
    "...................K...................."
  ] };
  const back = { x: 28, y: 21, rows: [
    ".KKKKKKKKKKKKK.....................",
    "KfffffffffffffK....................",
    "KfgggggggggggfKKKKKKKK.............",
    "KfgggggggggggffQQQQQQQKKKK.........",
    "KffgggggggggggfZZZZZZQQQQQKKKK.....",
    "KffgggggggggggffZZZZZZZZZZZZZQKK...",
    ".KfgggggggggggffZZZZZZZZZZZZZZQQK..",
    ".KfggggggggggggfZZZZZZZZZZZZZZQQK..",
    ".KffggggggggfggffZZZZZZZZZZZZZQQQK.",
    ".KffggggggggffQffQQZZZZVVVZZZZQQQK.",
    ".KffggggggggffVVVVVVQQQVVVZZZZQQQQK",
    "..KfffffggggffVVVVVVVVVVVVQZZZQQQQK",
    "...KffffffffffKKKKKKVVVVVVVZZZZQQQK",
    "....KKffffffffK.....KKKVVVVZZZZQQQK",
    "......KKKKKKKK.........KVVVKZZZKKK.",
    ".......................KVVVKZZZK...",
    ".......................KVVVKZZZK...",
    ".......................KVVVKKKK....",
    "........................KKK........"
  ] };
  const head = { x: 2, y: 0, rows: [
    "........................KK........KK..........",
    "......................KKqqKK...KKKqqK.........",
    "........KKK..........KqqqqqqKKKqqqqqK.........",
    ".......KqqqKKKKK...KKqqqDDqqqqqqqqqqqK........",
    "........KqqqqqqqKKKqqqDDDDDDDDqqqqqqqK........",
    "........KqqDDDDqqqqqDDDDDDDDDDDDDDqqqqKK......",
    ".........KqqDDDDDDDDDDDDBDDBBBBDDDDDqqqqKK....",
    "..KKKKKKKKqqqDDDDDDDDDDBBBBDDDDDDDDDDDDqqqKK..",
    ".KqqqqqqqqqqqDDDDDDDDDBBDDDDDDDDqDDDDDDDDqqqK.",
    "..KqqqqqqqqDDDDDDDDDDBBDDDDDDDqqqqDDDDDDDDqqK.",
    "...KKqqqqqDDDDDBBBBBBDDDDDDDDqqqqqqDDDDDDDqqK.",
    "...KqqqqqDDDDBBDDDDDDDDDDDDqqqqqqZqqqDDDDDDqK.",
    "...KqqqqqDDBBDDDDDDDDDDqqqqqqqqqZZZqqqVqqDDqqK",
    "..KqqqqqDDDDDDDDDDDqqqVVVVVqqqqXXXXZFFFFFqqqqK",
    ".KqqqqqDDDDDDDDDDDqqqVVFFFFFXXXXXXXVFWWWFVqqqK",
    ".KqqqqDDDDDDDDDDDqqqVVFWWWWFFXXXXXXFFWWWFFVqqK",
    "KqqqqqqqqqqqDDDDqqQVVFFWWWWFFFXXXXVFFFFFFFVKK.",
    ".KKKKqqqqqqqDDDqqqZVQFFWWWWFFFXXXXVFFFFFFFVK..",
    "....KqqqqqqqqDqqqZVQQFFFFFFFFFVXXXVVFFFFFVVK..",
    ".....KqqqqqqqqqqqQVQQFFFFFFFFFVXXXXVFFFFFVQK..",
    ".....KqqqqqqqqqqQQVQQFFFFFFFFFVXXXXVVVVVVVQK..",
    ".....KQqqqqqqqqVQQZQQQFFFFFFFQXXXXQXVVVVVZQK..",
    "......KZZqqqqqqVQQZQQQQFFFFFQQXXXQXXXZVZZQQK..",
    "......KQZZZQqqQVQQQZQQQQQQQQQXXXQXXXXZZZZQQK..",
    "......KQQQQQQQVVQQQZXQQQQQQQXXXXXXXXZZZZZQK...",
    ".......KQQQQQVVQQQQZZZQQQQQXXXqqXXXZZZZZZQK...",
    ".......KVQQVVVVQQQQZZZZZZZZqFFqqqqZZZZqqqQK...",
    "........KVVVVVQQQQQQZZZZZZZqFFqqqqqqqqqqqQK...",
    ".........KKVQQQQQQQQZZZZZZZqFFqqqqqqqqqqqQK...",
    "...........KVVQQQQQQQQZZZZZqqqqqqqqqWWqqQK....",
    "............KKVVVVQQQQQQZZZZZZqqqqqqWWqqK.....",
    "..............KKVVVQQQQQQQZZZZZZZZZZZZQK......",
    "................KKKVVQQQQQQQQQQQQQQQQQK.......",
    "...................KKKKQQQQQQQQQQQQQQK........",
    ".......................KKQQQQQQKKKKKK.........",
    ".........................KKKKKK..............."
  ] };
  const arm = { x: 5, y: 24, rows: [
    "........KKK.......................................",
    "......KKfffKK.....................................",
    "....KKffggggfKKK..................................",
    "...KfgggghhgggffKK................................",
    "...KggghhhhhhgggffKK..............................",
    "..KfghhhhhhhhhggggffKK............................",
    "..KgghhhhhhhhhhgggggfQKKK.........................",
    ".KfgghhhhhhhhhhhhggggfQQQKKK......................",
    ".KgghhhhhhhhhhghhhgggffXXQQQKKKKKKK...............",
    "KffghhhgghhhhgggggggggffXXXXQQQQQQQKKKKKK.........",
    "KfffhgggggghhgggggfgggfffXXXXXXXXXXQQQQQQKK.......",
    ".KffgggggggggggggggffffXXXXXXXXXXXXXXXXXXQQK......",
    "..KffggggggggggggggfffXXXXXXXXXXXXXXXXXXXZZQK.....",
    "...KffgggggggggfggggffZXXXXXXXXXXXXXXXXXXXZZQK....",
    "....KfffgggggggfffggfffZZZXXXXXXXXXXXXXXXXZZZQK...",
    ".....KKfffggggfffVVffffZZZZZZZZZZXXXXXXXXXZZZQK...",
    ".......KKfffggfffKKKVVVVVQZZZZZZZZZXXXXXXZZZZZZK..",
    ".........KKKffffK...KKKVVVVVQQQQQZZQQQXXZXZZZZZK..",
    "............KKffK......KKKVVVVVVVVZQQQZZZXZQZZZZK.",
    "..............KK..........KKKKKKKVVQQQZZZXZQZZZZK.",
    ".................................KKQQQQQZXZVVZZZZK",
    "..................................KQQQQQZXZZVZZZZK",
    "..................................KQQQVVZZZZKKZZZK",
    "..................................KQQQKKKZZZKKZZZK",
    "..................................KQQQK.KZZZK.KKK.",
    "..................................KQQQK.KZZZK.....",
    "..................................KQQQK.KZZZK.....",
    "...................................KKK...KKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const s=t*Math.PI/32;
    paint(legs);
    turn(back,32,29,.11*Math.sin(s-1.2)*180/Math.PI,0,0,true);
    paint(shirt);
    turn(head,23,24,.11*Math.sin(s)*180/Math.PI,Math.round(Math.sin(s)),Math.round(Math.cos(s)),true);
    turn(arm,15,31,.13*Math.sin(s+1.5)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return zombie_iso;
},
function(){
const dragon_iso = (() => {
  // ドラゴン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", V: "#154336", N: "#248340", U: "#43bb49",
    L: "#96ed59", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const tail = { x: 0, y: 34, rows: [
    "............................K.......",
    "...........................KVK......",
    "........KK................KVVK......",
    "......KKVVK..............KVVVVK.....",
    "....KKVVLK..............KVVVVVK.....",
    "...KVNLLVK.............KVVVVVVVK....",
    "..KVLLLLK.............KVVVVNVVVK....",
    ".KVVLLLVK............KVVVVNNVVVK....",
    "KVVNLLLK............KVVVVNNNNVVVK...",
    "KVVNLLNVK..........KVVVVNNNNNVVVK...",
    "KVNULLNVKK.......KKVVVVNNNNNNVVVK...",
    "KVNULNNVVVKKK..KKVVVVVNNNNNNNVVVVK..",
    "KVVUUUNNNVVVVKKVVVVVVNNNNNNNNNVVVK..",
    ".KVNUUNNNNNVVVVVVVVNNNUUNNNNNNVVVVK.",
    ".KVNUUUNNNNNNVVNNNNNUUUUNNNNNNVVVVK.",
    ".KVNUUUUUNNNNNNNNNUUUUUNNNNNNNVVVVK.",
    ".KVVNUUUUUUUUNNNUUUUUUUNNNNNNNNVVVVK",
    ".KVVNNUUUUUUUUUUUUUUUUNNNNNNNNNVVVVK",
    "..KVVNNUUUUUUUUUUUUUUUNNNNNNNNVVVVK.",
    "...KVVVNUUUUUUUUUUUUNNNNNNNNVVVVVK..",
    "....KVVVNNNNUUUUUNNNNNNNNNNVVVVVK...",
    ".....KKVVVNNNNNNNNNNNNNNNNVVVVVK....",
    ".......KVVVVNNNNNNNNNNNNVVVVVVK.....",
    "........KKKVVVVVVVVVVVVVVVVKKK......",
    "...........KKKKKVVVVVKKKKKK.........",
    "................KKKKK..............."
  ] };
  const rearWing = { x: 26, y: 4, rows: [
    "..............KKKKKKKKKK.....",
    ".............KVVVVVVVVVVK....",
    "...........KKVVNNNNNNNNK.....",
    "..........KVVVNNNNNNNNK......",
    ".........KVVVNNNNNNNNVK......",
    ".......KKVVNNNNNTTNVVK.......",
    "......KVVVNNNNTTTTVVK........",
    ".....KVVVNNNTTTTTTVVK........",
    "....KVVVNNNTTTTTTNVVK........",
    "....KVVVNNNTTTTTTNVVK........",
    "...KVVVNNNTTTTTTTNVVK........",
    "...KVVVNNTTTTTTTTNVVK........",
    "...KVVNNNTTTTTTTTNNVK........",
    "...KVVNNTTTTTTTTNNNVK........",
    "..KVVNNTTTTTTTTTNNNVK........",
    "..KVVNNTTNNTTTTTNNNVVK.......",
    "..KVNNTNNVNTTTTNNNNVVK.......",
    ".KVVNNNVVVNTTTTNNNNVVVK......",
    ".KVNNVVVVVVNTTNNNNNNVVVK.....",
    ".KVVVVVVVVVNTNNNNNNNNVVK.....",
    ".KVVVVVVVVVNNNNVVVNNNVVVK....",
    "KVVVVVVVKKVNNNNVVVVVNNVVVK...",
    "KVVVKKKK..KVNNVVVKVVVVNVVK...",
    ".KKK......KVNNVVK.KKVVVVVVK..",
    "..........KVNVVVK...KKVVVVVK.",
    "..........KVVVVK......KKVVVK.",
    "...........KVVK.........KKVVK",
    "...........KVK............KK.",
    "............K................"
  ] };
  const wing = { x: 1, y: 10, rows: [
    ".................KKKKKKK.........",
    "...............KKVVVVVVVK........",
    ".............KKVVVVVUUVK.........",
    "...........KKVVVVLLUUVVK.........",
    ".........KKVVUULLUUUUVK..........",
    "........KVVULLLUUUUUVK...........",
    ".......KVVLLUUUUUUJVVK...........",
    ".......KVLUUUUUUJYJVK............",
    "......KVULUUUUJYYYJVK............",
    ".....KVVLUUUJYYINJJVK............",
    "....KVVLUUUJYYIINJJVK............",
    "....KVULUUJYYIYNYJVVK............",
    "...KVULUUJYYIYYNYJUVVK...........",
    "..KVVLUUUYYIYYYNJJUVVK...........",
    "..KVULUUYYYYYYNYJJUVVK...........",
    "..KVLUUYYYYYYYNYYJJVVK...........",
    ".KVVUUYYYJJJJNYYYJJUVK...........",
    ".KVUUJJJUUUUJNYYYYJJUVK..........",
    ".KVUUUUUUUUUUNJYYYYJJUVK.........",
    ".KVUUUVVVVUUUNJYYYYYJUUVK........",
    ".KUUUVVVVVVVVUJYYYYYJJUVVK.......",
    ".KUVVVVKKKVVVUJJYYYYYJUUVVK......",
    "KVVVVKK...KKVUJJYYYUJJJUUVVK.....",
    "KVVVK......KVVJJJUUUVVUUUUVVK....",
    "KVKK.......KVVJUUUVVVVVVVUUVVK...",
    ".K.........KVVUUUVVVKKVVVVVVVVK..",
    "...........KVVUVVVKK..KKKKVVVVVK.",
    "...........KVVVVVK........KKKKVVK",
    "...........KVVVKK.............KK.",
    "...........KVKK..................",
    "............K...................."
  ] };
  const body = { x: 10, y: 19, rows: [
    "...........................KKKKKK.....................",
    "....................KKKKKKKVVVVVVK....................",
    "...................KVVVVVVVVVVVVVK....................",
    "...................KVVVVVVVVVVVVVVK...................",
    "..................KVVVVVHHVVVVVVVVK...................",
    "..................KVVVVVHHHHVVVVVVVK..................",
    ".................KVVVVVHHHHHHHVVVVVK..................",
    ".................KVVVVVHHHHHHHHHVVVVK.................",
    "................KVVVVVVHHGGGGGHHHHVVK.................",
    "................KVVUUUUHHGGGGGGGGGGHVK................",
    "...............KVVVVVUHHGGGGGGGGGGGHVK................",
    "..............KVNNNNNVHHGGGGGGGGGGGGHVK...............",
    ".............KVUUUUUNNVHGGYYYYGGGGGGHVK...............",
    "............KUVUUUUUNNVGGGYYYYYYYYYGHVK...............",
    "...........KUVVUUUUUNNVVGYYYYYYYYYYGGHVK..............",
    "...........KUVVUUUUUNNVVGYYYYYYYYYYGGHVK..............",
    "..........KUUVVUUUUUNNVVGYYYYYYYYYYYGHVVK.............",
    "..........KUUVVULUUUNNVVYYYYYYYYYYYYGGHVK.............",
    ".........KUUUVVULUUUNNVVYYYYYYYYYYYYGGHVVK............",
    ".........KUUUVVULUUUNNVVYYYYYYYYYYYYTTHVVK............",
    ".......KKKUUUVVULUUUNNVVTTTTYYYYTTTTGGGHVVKKK.........",
    ".....KKKKKKKKKVUULUUNNNVVYYYTTTTYYYYYGKKKKKKKKK.......",
    "....KKKULLUUUUKKULUUUUNNNVYYYYYYYYYYKKULLUUUUKKK......",
    "...KKULLLLLLUUUUKULUUUUUNNVYYYYYYYYKULLLLLLUUUUKK.....",
    "..KKULLLLLLLUUUUUKLUUUUUUNNVYYYYYYKULLLLLLLUUUUUKK....",
    "..KKLLLLLLLLUUUUUKUUUUUUUNNVYYYYYYKLLLLLLLLUUUUUKK....",
    ".KKLLLLLLLLLUUUUUNKUUUUUUNNVVYYYYKLLLLLLLLLUUUUUNKK...",
    ".KKLLLLLLLLUUUUUUNKUUUUUUNNVVYYYYKLLLLLLLLUUUUUUNKK...",
    "KKULLLLLLLLUUUUUUNVKUUUUUNNVVTTTKULLLLLLLLUUUUUUNVKK..",
    "KKUULLLLLUUUUUUUUNVKVNNNNNVVYYYYKUULLLLLUUUUUUUUNVKK..",
    "KKUUUUUUUUUUUUUUNNVKVVVVVVVVYYYYKUUUUUUUUUUUUUUNNVKK..",
    "KKUUUUUUUUUUUUUUNNVKVVVVVVVYYYYYKUUUUUUUUUUUUUUNNVKK..",
    "KKUUUUUUUUUUUUUNNVVKNHVVVTYYYYYYKUUUUUUUUUUUUUNNVVKK..",
    ".KKUUUUUUUUUUUUUNNKNNNHGGGTTYYYTTKUUUUUUUUUUUUUNNKK...",
    ".KKUUUUUUUUUUUUUUNNKNNHHGGGYTTTYYKUUUUUUUUUUUUUUNNKK..",
    "..KKUUUUUUUUUUUUUNNVKNHHHGGGGYYYYGKUUUUUUUUUUUUUNNVKK.",
    "..KKNNNUUUIIUUIINNIIKVVHHHGGGGGYYGKNNNUUUIIUUIINNIIKK.",
    "...KKVNUUIFIIIIFIIIIFKVVVHHHGGGGGHHKVNUUIFIIIIFIIIIFKK",
    "....KKKNUIHIIHIHIHIHIKVVVVHHHGGHHHKKKKNUIHIIHIHIHIHIKK",
    ".....KKNNNNNNNNNNVVVKVVVVVVVHHHHKK..KKNNNNNNNNNNVVVKK.",
    "......KKNNNNNNNVVVVKKKKKKVVVKKHK.....KKNNNNNNNVVVVKK..",
    ".......KKVVVVVVVVVKK.....KKK..K.......KKVVVVVVVVVKK...",
    "........KKKVVVVVKKK....................KKKVVVVVKKK....",
    ".........KKKKKKKKK......................KKKKKKKKK.....",
    "...........KKKKK..........................KKKKK......."
  ] };
  const head = { x: 20, y: 0, rows: [
    "..K........................................",
    ".KHKK........KKKKKK........................",
    "KHIHHKK.....KHHHHHHK.......................",
    "KHIIIHHKK....KHHIHHHK......................",
    ".KHIFIIHHK...KHHHIIHHK.....................",
    ".KHIIFIIIHK...KHHIIIHHKK...................",
    ".KHIIFFFIIHK...KHHIIIIHHK..................",
    "..KHIIFFFIIHK...KHHIIIIHHK.................",
    "..KHIIFFFFIIHK..KHHHIIIIIHK................",
    "..KHIIIFFFFIIHKKKKHHIIIIIIHK...............",
    "...KHIIFFHHFIIHLLLUUUUUUUIIHK..............",
    "...KHIHHHFFFIIIHLLLLLUUUUUUUHK.............",
    "...KHIIIFFFFFIIIHLLLLLUUUUUUUK.............",
    "....KHIIIFFFFFIIHLLLLLUUUUUUUUK............",
    "....KHIIIFFFFFFIIHLLLLLVVVVVUUUK...........",
    "...KKKHIIIFFFFFIIHLLLVVUUUUUUUUNK..........",
    "..KNNKUHIIIFFFIIIHLVVWKKKKKUUUUUNK.........",
    "..KNNNNNHIIIIFIIIIHLWWKKWWWUUUUUNNK........",
    "...KNNNNNHHIIIIIIIHWWKKKWWWKUUUUNNK........",
    "...KNUNNNNNHIIIHHHLWWKKKWWWKWUUUNNK........",
    "...KUNUNNNNLHHHLLLWWWKKKKKKKWUUUNNVK.......",
    "...KUNNUNNNLLLLLLLWWWKKKKKKKWUUUUUVK.......",
    "...KUUNNUUNNLLLLUUWWWKKKKKKKWUUUUUUKK......",
    "...KUUNNNNUUUUUUUUWWWKKKKKKKWUUUUUUUUK.....",
    "..KKNNNNNNNNUUUUUUWWWKHHHHHKWULLLLLUUUK....",
    ".KNNNNNNNNNNUUUUUUWWWWHHHHHWUULLLLLLLUUK...",
    "KNNNNNNNNNNNUUUUUUUWWWKKKKKWULLLLLLLLLLUK..",
    ".KKNNNNNNNNNUUUUUUUUWWWWWWWUULLLLLVVVLLUK..",
    "...KKNNNNNNNNUUUUUUUUWWWWWUUUUUULLVVVLLLUK.",
    "....KNNNNNNNUUUUUUUUUUUUUUUUUUUUUUVVVLLLVUK",
    "....KNNNNNNNUUUUUUUUUIUUUUUUUUUUUUUUUUUUUUK",
    "...KNNNNNNNNNUUUUUUUIIVVUUUUUUUUUUUUUUUUUUK",
    "..KNNNNNNNNUUUUUUUUIIIIIVVVUUUUUUUUUUUUVVK.",
    "...KKKKKKNNNNNUUUUUIIIIIIIUVVVVVVVVVVVVUK..",
    ".........KVNNNUUUUUUIIIIIIIIIUUUUUUUUUIIK..",
    "..........KVVVVVVUUUUIIIIIIIIIIIIIIIIIIK...",
    "...........KKKVVVVVVVUUIIIIIIIIIIIIIIIK....",
    "..............KKKKKKKKKKKKUIIIIIIIIKKK.....",
    "..........................KKKKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const breath=Math.sin(t*Math.PI/24),y=Math.round(breath),flap=Math.sin(t*Math.PI/12);
    bend(tail,(j,row)=>Math.max(0,48-row)*Math.sin(t*Math.PI/24-.7)*.10);
    turn(rearWing,42,29,-.06*flap*180/Math.PI,-24,-3,true);
    turn(wing,22,31,.115*flap*180/Math.PI,-1,-1,true);
    paint(body);
    paint(head,0,y);
    return canvas;
  };
})();
return dragon_iso;
},
function(){
const treasurechest_iso = (() => {
  // 宝箱　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281425", D: "#453049", W: "#fffefd", R: "#fc3847",
    E: "#bc1830", M: "#78132c", P: "#ff8182", G: "#ffcc34",
    Y: "#fff58b", O: "#ca7026", H: "#733828", T: "#ffae26",
    F: "#fff2ce", J: "#aa5128"
  };
  const chest = { x: -2, y: 9, rows: [
    "......................KKK.....................................",
    "....................KKDDDKK...................................",
    "..................KKDDDDDDDKK.................................",
    "................KKDDDDDDDDDDDKK...............................",
    "..............KKDDDDDDDDDDDDDDDKK.............................",
    "............KKDDDDDDDDDDDDDDDDDDDKK...........................",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDKK.........................",
    "........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......................",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....................",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...................",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.................",
    "KKHHKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...............",
    "KKHGTHKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.............",
    "KKHGGGTHKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...........",
    "KKHGGGGGTHKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.........",
    "KKHGYGGGTHKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    "KKHGYGGGTHKEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "KKHGYGGGTHKEEEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "KKHGYGGGTHKEEEEEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKHGYGGGTHKRREEEEEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMHK",
    "KKHGYGGGTHKPPRREEEEEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMHOHK",
    "KKHGYTGGTHKEEPPRREEEEEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMHOOOHK",
    "KKHGTOOGTHKEEEEPPRREEEEEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMHOGOOOHK",
    "KKHGYHGGTHKEEEEEEPPRREEEEEDDDDDDDDDDDDDDDDDDDDDDDDDMMMHOGOOOHK",
    "KKHGYGGGTHKMEEEEEEEPPRREEEEEDDDDDDDDDDDDDDDDDDDDDMMMMMHOGOOOHK",
    "KKHGYGGGTHKRMMEEEEEEEPPRREEEEEDDKKDDDDDDDDDDDDDMMMMMMEHOGOOOHK",
    "KKHGGGGGTHKERRMMEEEEEEEPPRREEEEKHHKKDDDDDDDDDMMMMMMEEEHOGOOOHK",
    "KKHTGGGGTHKEEERRMMEEEEEEEPPRREEKHGTHKKDDDDDMMMMMMEEEEEHOGOOOHK",
    "KKHHTTGGTHKEEEEERRMMEEEEEEEPPRRKHGGGTHKKDMMMMMMEEEEEEEHOGOOOHK",
    ".KKKHHTTTHKEEEEEEERRMMEEEEEEEPPKHGGGGGTHKMMMMEEEEEEEEEHOGOOOHK",
    "..KKKKHHTHKMMEEEEEEERRMMEEEEEEEKHGYGGGTHKMMEEEEEEEEEEEHOGOOOHK",
    "....KKKKHHKMEMMEEEEEEERRMMEEEEEKHGYGGGTHKEEEEEEEEEEEEEHOGOOOHK",
    "......KKKKMMMMEMMEEEEEEERRMMEEEKHGYGGGTHGEEEEEEEEEEEMMHOGOOOHK",
    "........KKKKMMMMEMMEEEEEEERRMMEKHGYGGGTHGEEEEEEEEEMMHHHOGOOOHK",
    "............KKMMMMEMMEEEEEEERRMKHGYGGGTHGEEEEEEEMMHHEEHOGOOOHK",
    "..............KKMMMMEMMEEEEEEERKHGYGGGTHGEEEEEMMHHEEEEHOGOOOHK",
    "................KKMMMMEMMEEEEEEKHGYTGGTHGEEEMMHHEEEEEEHOGOOHHK",
    "..................KKMMMMEMMEEEEKHGTOOGTHGEMMHHEEEEEEEEHOOHHHK.",
    "....................KKMMMMEMMEEKHGYHGGTHGEEEEEEEEEEEMMHHHHKK..",
    "......................KKMMMMEMMKHGYGGGTHGEEEEEEEEEMMMMHHKK....",
    "........................KKMMMMEKHGYGGGTHGEEEEEEEMMMMMKKK......",
    "..........................KKMMMKHGGGGGTHGEEEEEMMMMMKK.........",
    "............................KKMKHTGGGGTHGEEEMMMMMKK...........",
    "..............................KKHHTTGGTHGEMMMMMKK.............",
    "...............................KKKHHTTTHGMMMMKK...............",
    "................................KKKKHHTHKMMKK.................",
    "..................................KKKKHHKKK...................",
    "....................................KKKKK.....................",
    "......................................KK......................"
  ] };
  const lit = { x: -1, y: 2, rows: [
    ".....................KKK.....................................",
    "...................KKOOOKK...................................",
    ".................KKOOOOOOOKK.................................",
    "..............KKKOOOOGGGOOOOKK...............................",
    "............KKOOOOOGGGGGGGOOOOKK.............................",
    "..........KKOOOOGGGGGGYYYGGGOOOOKK...........................",
    ".......KKKOOOOGGGGGYYYYYYYYGGGOOOOKKK........................",
    ".....KKOOOOGGGGGYYYYYYFFFYYYYGGGGOOOOKK......................",
    "...KKOOOOGGGGGYYYYYFFFFFFFFYYYYGGGGOOOOKK....................",
    ".KKOOOGGGGGYYYYYYFFFFFFFFFFFFYYYYGGGGOOOOKK..................",
    "KOOOGGGGYYYYYYFFFFFFFFFFFFFFFFFYYYYYGGGOOOOKK................",
    "KOGGGYYYYYYFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOKKK.............",
    "KOGYYYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOOKK...........",
    "KOGYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOOKK.........",
    "KOGYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOOKK.......",
    "KOGYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOKK.....",
    "KOGYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOKK...",
    "KOGYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOKK.",
    "KOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOOOK",
    ".KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGGOK",
    "...KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGOK",
    ".....KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYGGOK",
    ".......KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYGGOK",
    ".........KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYGGGOK",
    "...........KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYGGOK",
    ".............KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGGGOK",
    "...............KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYYGGGOOK",
    ".................KKOOGYYYYFFFFFFFFFFFFFFFFFFFFFYYYYYYGGGOOKK.",
    "...................KKOOGYYYYFFFFFFFFFFFFFFFFFFYYYYYGGGOOKK...",
    ".....................KKOOGYYYYFFFFFFFFFFFFFFYYYYYGGGOOKK.....",
    ".......................KKOOGYYYYFFFFFFFFFFYYYYYGGGOOKK.......",
    ".........................KKOOGYYYYFFFFFFYYYYYGGGOOKK.........",
    "...........................KKOOGYYYYFFYYYYYGGGOOKK...........",
    ".............................KKOOGYYYYYYYGGGOOKK.............",
    "...............................KKOOGYYYGGGOOKK...............",
    ".................................KKOOGGGOOKK.................",
    "...................................KKOOOKK...................",
    ".....................................KKK....................."
  ] };
  const lid = { x: -1, y: 1, rows: [
    "...........KKKKKKKKK..........................................",
    ".........KKYWWYYYYYGKK........................................",
    ".......KKYWWWWWWYYYYYGKK......................................",
    "......KYWWWWWWYYYYYYYYGGKK....................................",
    ".....KYWWWWWYYYYYYYYYYGGGRKK..................................",
    "....KYWWWWYYYYYYYOOOOTTGGGGRKK................................",
    "....KYWWWYYYYYYOOOOPPRTGGGTTTRKK..............................",
    "...KYWWWWYYYYOOOOPPPPPGGGGTTJJRRKK............................",
    "..KGYWWWYYYYOOORRRRPPPGGGGTTTJRRRRKK..........................",
    "..KGYYYYYYYYOOWWPRRRRPGGGGGTTJJRRRRRKK........................",
    ".KGYYYYGYYYOOOPPPPPRRRRGGGGGGJJPRRRRRRKK......................",
    ".KGYYYGGGGOOORRRPPPPPRRRRGGGGJJRRPRRRRRRKK....................",
    ".KGYYYGGGGHHMRRRRRPPPPPRRRRGGJJPPPPPRRRRRRKK..................",
    "KGYYWYGGGHHHRMMRRRRRPPPPPRRRRJJPPPPPPPRRRRRRKK................",
    "KGTYYTGGGHHRRRRMMRRRRRPPPPPRRRRPPPPPPPPPRRRRRRKK..............",
    "KYYOHOGGGHHRRRRRRMMRRRRRPPRPPRRRRPPPPPPPPPRRRRRRKK............",
    "KGGYYGGGHHHRRRRRRRRMMRRRRRPPRPPRRRRPPPPPPYWWYYYYYGKK..........",
    "KGGGGYYGHHRRRRRRKRRRRMMRRRRRRRRPPRRRRPPYWWWWWWYYYYYGKKK.......",
    "KGGGGGGYYHERRRKKHKKRRRRMMRRRRRRRRRRRRYWWWWWWYYYYYOOOOOOKK.....",
    "KHHGGGGGGYYEEKHHTTHKKRRRRMMRRRRRRRRRYWWWWWYYYYYOTTTTTTOOOK....",
    ".KGHHGGGGGGYKHTTWWTTHKKRRRRMMRRRRRRYWWWWYYYYYOTTOOOOOOOOOOK...",
    "..KKGHHGGGGGKHYYGTWWTTHKKRRRRMMRRRRYWWWYYYYYTTOOOOOHHHOOOOOK..",
    "....KKGHHGGGKHTGGGGTYYTTHKKRRRRMMRYWWWWYYYYTOOOOHHHMMHHOOOOJK.",
    "......KKHHHGKHTGGGGGGGYYTTHKRRRRRGYWWWYYYYTOOOOHHMMMMMHHOOHHK.",
    "........KKKHKHTGGGGKKKGGYYTHKRRRRGYYYYYYYTOOOHHMMMEEMMMHHGGHJK",
    "...........KKHTGGGKKKKKGGGTHKRRRGYYYYGYYYOOOHHMMEEEEEEHGGGGHJK",
    "...........KKHTGGKKKKKKKGGTHKRRRGYYYGGGGOOOOHHEEEEEEHGGGGTGHJK",
    "...........KKHHGGKKKKKKKGGTHKRRRGYYYGGGGOOOHHEEEEEHGGGGTTHHHJK",
    "...........KKHHGGKKKKKKKGGTHKEEGYYWYGGGHOOOHMEEEHGGGGTTHHHOJJK",
    "...........KKHHGGGKKKKKGGGTHKYYGTYYTGGGHOOHHMEGGGGGTTHHHOKKKK.",
    "...........KKHHGGGGKKKGGGGTHKGGYYOHOGGGOOOHHGGGGGTTHHHOKK.....",
    "...........KKHHGGGKKKKKGGGTHKGGGGYYGGGHOOOGGGGGTTHHHOKK.......",
    "...........KKHHGGGKKKKKGGGTHKHHGGGGYYGHOGGGGGTTHHHOKK.........",
    "............KKHTTGGGKKKKGGTHKHHHHGGGGYYGGGGTTHHHOKK...........",
    "............KKHHTTTGGGKKGGTHKKKHHHHGGGGGGTTHHHOKK.............",
    ".............KKKHHTTTGGGGGTHKK.KGHHHHGGTTHHHOKK...............",
    "..............KKKKHHTTTTTTHHKK..KKGHHHHHHHOKK.................",
    "................KKKKHHTTHHHKK.....KKGHHHOKK...................",
    "..................KKKKHHHKKK........KKHHK.....................",
    "....................KKKKKKK...........KK......................",
    "......................KKK....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const open=pulse(t,13,20,29,39),lift=Math.round(8*open);
    paint(chest);
    if(lift>2)paint(lit);
    if(lift>=5){
      const x=3+t%8,u=27+t%4;
      line("W",x,17+Math.floor(x/2),x+4,19+Math.floor(x/2));
      line("W",u,16+Math.floor(u/2),u+3,18+Math.floor(u/2));
    }
    paint(lid,0,-lift);
    return canvas;
  };
})();
return treasurechest_iso;
},
function(){
const healthpotion_iso = (() => {
  // 回復薬　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#45578c", S: "#7095cd", A: "#97c1f5",
    C: "#c2dfff", W: "#fffefd", R: "#d9103c", E: "#bd1036",
    M: "#871439", P: "#ff6583", O: "#ca7026", H: "#733828",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const glass = { x: 1, y: 0, rows: [
    "..................KKKKKKKKKKKKK..................",
    "................KKHHHHHHHHHHHHHKK................",
    "...............KHHIIIIIIIIIIIIIHHK...............",
    "..............KHIIIFFFFFFFTTTTIIIHK..............",
    ".............KHIIFFIIITTTTTTTTTTTIHK.............",
    "............KHIFFIIITTTTTTTTTOTTTIIHK............",
    "............KHIIIIIIOOOTTTTTTTTTTIIHK............",
    "............KHTIIIIITTTTTTTTTTTTTITHK............",
    "...........KKHOIIIIITTTTTTTTTTTIIIHHKK...........",
    "..........KBBHOTTIIIIIITTTTTIIIITJHHBBK..........",
    ".........KBWWHOTTJTTJIIIITIIJTTJJJHHWWBK.........",
    "........KBWWCHOTTTTTOTJTTOTTHOOJJJHHCWWBK........",
    "........KBWWCHOTTTTTTTJTOTTTHOOJJJHHCWWBK........",
    ".......KBCCCBHJTTTTTTTTTTTTTOOOJJJHHBCCCBK.......",
    ".......KBACWCHJJTTTTTTTTTTTTOOOJJHHHCCCBBK.......",
    ".......KBACCWCHJOOTTTTTTTTTTOOOHHHHCCCCBBK.......",
    ".......KBAACCWWHOOOOOOOOOOOOJJJHHHCCCCBBBK.......",
    ".......KBSAACCCWHHOOOOOOOOOOJJJHHCCCSSBBBK.......",
    ".......KBSAACCCWWWHHHHHHHHHHHHHCCCSSSSBBBK.......",
    "........KBSACCCWWWCCCCCCCCCCCCAAAASSSSBBK........",
    "........KBSSACCCCCCCCCCCCCCCCAAAAASSBBBBK........",
    ".........KBSAAACCCCCCCCCCCCCCAAAAABBBBBK.........",
    "........KCCBBAAAAAACCCCCCCCCCASSSSBBBBASK........",
    ".......KCCCCWBBAAAAAAAAAAAAAASSSSSBBCCCASK.......",
    "......KCCCWAAWWBBBBAAAAAAAAAASBBBBCCCCCCSSK......",
    ".....KCCCWAWWWWWWSCBBBBBBBBBBBCSCCCCCCCCCSSK.....",
    "....KCCCWAWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCSSK....",
    "...KCCCAAWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCSCCCSSK...",
    "...KCCAWCWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCSCCSSK...",
    "..KCCAWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCCSSK..",
    "..KCCCWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCCSSK..",
    ".KCCCWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCCSSK.",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCSSK.",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCSSK.",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCSBK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCSBK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCSBK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCSBK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSBK",
    "KAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBBK",
    "KAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBBK",
    "KAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBBK",
    "KAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBBBK",
    "KSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBBBK",
    ".KAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASBBK.",
    ".KSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABBK.",
    ".KSSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABBK.",
    "..KSSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAABBK..",
    "..KSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAABBK..",
    "...KSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAABBK...",
    "...KSSSAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAABBBK...",
    "....KSSAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAABBK....",
    ".....KSSAAAAAACCCCCCCCCCCCCCCCCCCAAAAAAAABBK.....",
    "......KSSAAAAAAAACCCCCCCCCCCCCAAAAAAAAAABBK......",
    ".......KSSSAAAAAAAAAAAAAAAAAAAAAAAAAAABBBK.......",
    "........KSSSAAAAAAAAAAAAAAAAAAAAAAAAABBBK........",
    ".........KSSSSAAAAAWWWWWWAAAAAAAAAABBBBK.........",
    "..........KBSSSSWWWWWWWWWWWWWWWABBBBBBK..........",
    "...........KKBBBSSSSSSWWWWWWWWBBBBBBKK...........",
    ".............KKBBBBBBBBBBBBBBBBBBBKK.............",
    "...............KKKBBBBBBBBBBBBBKKK...............",
    "..................KKKKKKKKKKKKK.................."
  ] };
  const liquid = { x: 6, y: 38, rows: [
    "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEE",
    "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEE",
    "RRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEM",
    "RRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMM",
    "RRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMMM",
    "EERRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMMMM",
    ".EERRRRRRRRRRRRRRRRRRREEEEEEEEEEEEMMMM.",
    ".EEEREERRRRRRRRRRRREEEEEEEEEEEEEEMMMMM.",
    "..EEERREEEEEEEEEEEEEEEEEEEEEEEEEMMMMM..",
    "..EEEEERREEEEEEEEEEEEEEEEEEEEEEMMMMMM..",
    "...EEEEEERRREEEEEEEEEEEEEEEEEMMMMMMM...",
    "....EEEEEEEERREEEEEEEEEEEEEEMMMMMMM....",
    "....EEEEEEEEEEEEEEEEEEEEEEMMMMMMMMM....",
    ".....EEEEEEEEEEEEEEEEEEEEEEMMMMMMM.....",
    ".......EEEEEEEEEEEEEEEEEEEEEEEMM.......",
    "........EEEEEPPPEEEEEEEPPPEEEEM........",
    "..........MMMMMMPPPPPPPEEEMMM..........",
    "............MMMMMMMMMMMMMMM............",
    "................MMMMMMM................"
  ] };
  const reflection = { x: 7, y: 25, rows: [
    ".........WWW..........................",
    ".........WWW..........................",
    ".....WW..WWW..........................",
    "...WWWWW..............................",
    "...WWWWWW.............................",
    "..WWWWWW.......................W......",
    "..WWWWWW........................WW....",
    ".WWWWWW.........................WW....",
    ".WWWWW................................",
    ".WWWWW................................",
    ".WWWW.................................",
    "WWWWW.................................",
    "WWWW..................................",
    "WWWW..................................",
    "WWW...................................",
    ".WW...................................",
    "..WW..................................",
    "..WWW................................C",
    "..WWW................................C",
    "..WWW................................C",
    "...WW............................P..C.",
    "................................P...C.",
    "...............................P...C..",
    "..............................P....C..",
    "..................................C...",
    ".................................C...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 8, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase=t*Math.PI/24;
    paint(glass);
    paint(liquid);
    for(let x=6;x<=44;x++){
      const width=Math.sqrt(1-((x-25)/19.4)**2);
      const y=38+Math.round(Math.sin(phase*2+x*.17)+.002*(x-25)**2);
      const top=y-Math.round(6*width),edge=y+Math.round(5*width);
      for(let j=top;j<=Math.max(edge,41);j++){
        const c=j===top||j===edge?"P":j<edge-2?"R":j<edge?"E":Math.abs(x-25)>16?"M":"E";
        dot(x,j,c);
      }
    }
    const bubble=t%24;
    if(bubble<21){
      const x=(t<24?29:20)+Math.round(Math.sin(bubble*.36));
      const y=51-Math.floor(.65*bubble);
      disc("P",x,y,bubble<6||bubble>17?1:2);
      dot(x-1,y-1,"F");
    }
    paint(reflection);
    return canvas;
  };
})();
return healthpotion_iso;
},
function(){
const manapotion_iso = (() => {
  // 魔力回復薬　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#95bfff",
    C: "#caf5ff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#1c43ba", a: "#202265",
    c: "#127fee", T: "#ea9647", d: "#48cdff", I: "#ffdf9e",
    J: "#aa5128", n: "#9affff"
  };
  const flask = { x: -1, y: 0, rows: [
    ".......................KKKKKKKKKKK.......................",
    ".....................KKHHHHHHHHHHHKK.....................",
    "....................KHHIIIIIIIIIIIHHK....................",
    "...................KHIIIIIITTTTTIIIIHK...................",
    "...................KHIIIITTTTTTJTTIIHK...................",
    "..................KHTIIOOOTTTTTTTTTITHK..................",
    "..................KHOIIIITTTTTTTTTIIHHK..................",
    "..................KHOTIIIIITTTTTIIITHHK..................",
    ".................KHHOTTOIIIIIIIJITJJHHHK.................",
    "................KHGHOTTOTTTTTTTJOOJJHHGHK................",
    "...............KHGGHJTTTOTTTTTTJOOJJHHGGHK...............",
    "...............KHGGHJTTTOTTTTTTJOOJJHHGGHK...............",
    "...............KHGYGHJOTTTTTTTTOOOHHHGGGHK...............",
    "...............KHOGYHJOOOOOOOOOJJJHHHYGHHK...............",
    "...............KHOGGGHHOOOOOOOOJJJHHGGJHHK...............",
    "...............KHOGGGGWHHHHHHHHHHHGGJJJHHK...............",
    "...............KHJGGGGWWWGGGGGGGGGOOJJJHHK...............",
    "...............KHJJGGGGGGGGGGGGGOOOOJJHHHK...............",
    "................KHJOOOOGGGGGGGGGOOJJHHHHK................",
    ".................KHOOOOOOOOOOOOOJJJJHHHK.................",
    "..................KHHHHOOOOOOOOOJJHHHHK..................",
    "..................KaCCWHHHHHHHHHHHSSaK...................",
    ".................KKaCCWCCCCCCCCCSCSSaKK..................",
    "................KaaaCCWCCCCCCCCCSCAAaaaK.................",
    "..............KKaaSACWCCCCCCCCCCCCBAAAaaKK...............",
    "............KKaaaSAWWWWWCCCCCCCCCCCBBAAaaaKK.............",
    "...........KaaaSAWWWWWWWWWCCCCCCCCCCBBBASaaaK............",
    ".........KKaaSSWWWWWWWWWWWWCCCCCCCCCCBBBAASaaKK..........",
    "........KaaaSWWWWWWWWWWWWWCCCCCCCCCCCCBBBBASaaaK.........",
    "......KKaaSWWWWWWWWWWWWWCCCCCCCCCCCCCCCBBBBBASaaKK.......",
    "....KKaaaWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCBBBBBASaaaKK.....",
    "...KaaaSSWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCBBBBBBSSaaaK....",
    "..KaaSSSWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCBBBBBBBSSaaK...",
    "..KaSSAAWWWWWWAWWWWCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBSSaK...",
    "..KaSAAAWWWWWWWAWWCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBSSaaK..",
    ".KaaSAAWWWWWWWWWACCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBSSaK..",
    ".KaSSAAWWWWWWWWCCACCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBSSaK..",
    ".KaSAAWWWWWWWWWCCACCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBSSaK.",
    ".KaSAAWWWWWWWWCCCCACCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBSSaK.",
    ".KaSAAAWWWWWWCCCCCCACCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBSSaK.",
    ".KSSAAAAAWWWWCCCCCCACCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBBSSK.",
    "KaSASSSAAACWCCCCCCCACCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBBSSaK",
    "KaSAACCSSSSSSCCCCCCACCCCCCCCCCCCCCCCCCCCCCCCBBBBBBBBSSaaK",
    "KaCCCCCCSSSSSSSSCCCCACCCCCCCCCCCCCCCCCCCCCCCBBBBBBBSSaaK.",
    ".KaCCCCCSSSSSSSSCCCCACCCCCCCCCCCCCCCCCCCCCCCBBBBBASSaaK..",
    "..KaCCCCCSSSSSSSSCCCACCCCCCCCCCCCCCCCCCCCCCCBBBBASSaaK...",
    "...KaCCCCSSSSSSSSCCCACCCCCCCCCCCCCCCCCCCCCCCBBBAASSaK....",
    "....KaCCCCSSSSSSSSCCACCCCCCCCCCCCCCCCCCCCCCABAAASSaaK....",
    "....KaCCCCCSSSSSSSCCACCCCCCCCCCCCCCCCCCCCCCAAAASSaaK.....",
    ".....KaCCCCSSSSSSSCCACCCCCCCCCCCCCCCCCCCCCAAAASSaaK......",
    "......KaCCCCSSSSSSSCCACCCCCCCCCCCCCCCCCCCAAAASSaaK.......",
    ".......KaCCCCSSSSSSCCACCCCCCCCCCCCCCCCCCAAAASSaaK........",
    "........KaCCCSSSSSSSCACCCCCCCCCCCCCCCCCCAAASSaaK.........",
    ".........KaCCCSSSSSSCACCCCCCCCCCCCCCCCCAAASSaaK..........",
    "..........KaaCSSSSSSCCCCCCCCCCCCCCCCCCAAAASaaK...........",
    "...........KaSCSSSSSSCCCCCCCCCCCCCCCCAAAASaaK............",
    "...........KaaSSSSSSSCCCCCCCCCCCCCCCCAAASSaK.............",
    "............KaaSSSSSWWCCCCCCCCCCCCCCAAASSaaK.............",
    ".............KaaSSSASSWWCCCCCCCCCWWAAASSaaK..............",
    "..............KaaaSSSAACWWCAAWWWWAAASSSaaK...............",
    "...............KKaaaaSSSAAWWWAAAASSSSSaaK................",
    ".................KKKKaaSSSAAASSSSSSaaaaK.................",
    ".....................KKKKaSSSSaaaKKKKKK..................",
    ".........................KKKKKKKK........................"
  ] };
  const mana = { x: 5, y: 29, rows: [
    ".............ddddddddddddddddddd..............",
    "..........adddnnnnnnnnnnnnnnnnnddd............",
    "........adddnnnnnnnnnnnnnnnnnnnnnnnd..........",
    ".....aaddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd.......",
    "...aaddnnnnnnnnnnnnnnnddddddddddddddddddd.....",
    "...ddnnnnnnnnnnnndddddddddddddddddddddddddd...",
    "..aanddnnnnnnndddddddddddddddddddddddddddda...",
    "..aanbndddnnddddddddddddddddddddddddddadbbba..",
    "..abnbbnddddddddddddddddddddddddddddddabbbba..",
    ".aabnbbbnddddddddddddddddddddddddddddbabbbbaa.",
    ".abnbbbbbndddddddddddddddddddddddddcbbabbbbaa.",
    "aabnbbbbbcncddddddddddddccccccccccccbbabbbbbaa",
    "abbnbbbbbbcncccccccccccccccccccccccbbbabbbbbaa",
    ".abbnbbbbbcndcccccccccccccccccccccbbbabbbbdaa.",
    "..abbnbbbbbcndcccccccccccccccccccbbcbabbbdaa..",
    "...abbnbbbbcndcccccccccccccccccccbbcabbbdaa...",
    "...abbnbbbbbcndcccccccccccccccccbbcabbbdaa....",
    "....abbnbbbbbnddcccccccccccccccbbbbabbdaa.....",
    ".....abbnbbbbnddccccccccccccccbbbcabbdaa......",
    "......abbbbbbbnddccccccccccccbbbbabbbda.......",
    ".......abbbbbbnddcccccccccccbbbbabbbda........",
    "........abbbbbbdddccccccccccbbbbabbda.........",
    ".........abbbbbcdddccccccccbbbbabbda..........",
    "..........bbbbbbddddccccccbbbbabbda...........",
    "..........abbbbbcdddcccccbbbbbabda............",
    "...........abbbbbddddccccbbbbabda.............",
    "............abbbbccdddcbbbbbbbba..............",
    ".............aabbbbbbbbbbbbbbba...............",
    "...............aabbbbbbbbbbbaa................",
    ".................aaabbbbaaaa..................",
    "....................aaaa......................"
  ] };
  const facets = { x: 3, y: 24, rows: [
    "...............................AA...............",
    "..................AA.........AA.................",
    "............WWWWW...AAAA...AA....C..............",
    "..........WWWWWW........AAA.......CC............",
    ".........WWWWWW.....................C...........",
    ".......WWWWWWW.......................CC.........",
    "......WWWWWWW..........................CC.......",
    "....WWWWWWW..............................C......",
    "...WWWWWWW................................CC....",
    ".WWWWWWWW.............................W.....C...",
    "WWWWWWWW...............................WW....C..",
    ".WWWWWW..................................W...C..",
    ".WWWWW...................................W....C.",
    "..WWWW....................................W...C.",
    "..WWW.....................................W....C",
    "...W......................................W....C",
    "................................................",
    "................................................",
    "................................................",
    ".W..............................................",
    "..W.............................................",
    "...WW...........................................",
    ".....WWW........................................",
    "................................................",
    "................................................",
    "................................................",
    "................................................",
    "................................................",
    "..................................C.............",
    ".................................C..............",
    "...............................CC...............",
    "..............................C.................",
    ".............................C.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 8, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rise=t%24;
    const x=26+Math.round(2*Math.sin(t*Math.PI/12)),y=51-Math.round(rise*.8);
    paint(flask);
    paint(mana);
    if(rise>1&&rise<22){
      const radius=Math.min(4,rise-1,22-rise);
      disc("d",x,y,radius);
      star(x,y,radius,"n");
      disc("W",x,y,Math.floor(radius*.5));
    }
    paint(facets);
    if(t<26)each(mana,(x,y)=>{
      const d=x+Math.round(y/2)-(20+t*2);
      if(d>=0&&d<=2)dot(x,y,d===2?"C":"W");
    });
    return canvas;
  };
})();
return manapotion_iso;
},
function(){
const herb_iso = (() => {
  // 薬草　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#ebff96", V: "#103e30", N: "#13703a",
    U: "#39ae38", L: "#96e044", I: "#ffdf9e"
  };
  const stalk = { x: 20, y: 27, rows: [
    "..............K..",
    ".............KVK.",
    "............KVVK.",
    "............KVVK.",
    "...........KVVVK.",
    "..........KVVNVK.",
    "..........KVNNVK.",
    ".........KVVNNVK.",
    "........KVVNNNVVK",
    ".......KVVNNNNVVK",
    ".......KVVNNNNVVK",
    "......KVVNNNNNVVK",
    "......KVVNNNNNVVK",
    ".....KVVNNNNNNVVK",
    ".....KVVNNNNNNVVK",
    ".....KVVNNUNNNVVK",
    ".....KVNNNUNNNVVK",
    "....KVVNNLUNNVVK.",
    "....KVVNNLUNNVVK.",
    "....KVNNLNUNNVVK.",
    "....KVNNLUNNVVK..",
    "...KVVNNLUNNVVK..",
    "...KVNNNLUNVVVK..",
    "...KVNNLNUNVVK...",
    "...KVNNLNUNVVK...",
    "..KVNNNLUNVVVK...",
    "..KVNNLNUNVVK....",
    "..KVNNLUNVVVK....",
    ".KVNNLNUNVVK.....",
    ".KVNNLUNVVVK.....",
    ".KVNLNNNVVK......",
    ".KNLNNNVVK.......",
    "KVINNNIVK........",
    "KVVIIIVVK........",
    ".KKKVVVK.........",
    "....KKK.........."
  ] };
  const middle = { x: 14, y: -1, rows: [
    "......................K.......",
    "....................KKVK......",
    "..................KKVVNK......",
    ".................KVVNNUVK.....",
    "...............KKVVNUUUVK.....",
    "..............KVVVUULUNNK.....",
    "............KKVVUUULLLNNVK....",
    "..........KKVVVUULLLULNNVK....",
    ".........KVVVVUULLLLLNNNVK....",
    "........KVVVNUULLLLULNNNVK....",
    ".......KVVVNULLYLLLLNNNUVVK...",
    ".......KVVNULLYLLLLLUNUUNVK...",
    "......KVVNULLYYLLLUYNNUUUVK...",
    ".....KVVVULYYYLLLLLYNUUUUVVK..",
    ".....KVVULYYYLLLLLYUNUUUUVVK..",
    "....KVVUUYYYYLLLLLYUUUUUUVVK..",
    "...KVVUULYYYLLLLLYUNUUUUUUVK..",
    "..KVVUULYYYLLLLLLYUUUUUUUUVVK.",
    "..KVVULLYYLLLLLLYNUUUUUUUUVVK.",
    ".KVVNLLYYLLLLLLUYUUUUUULLUVVK.",
    ".KVVULLULLLLLLUUYUUUULLUUUUVK.",
    ".KVNULLLUULLLLUUYUUULUUUUUUVVK",
    ".KVNULLLLLUULUULYNULUUUUUUUVVK",
    ".KVNULLLLLLLUUUUNNLUUUUUUUNVVK",
    ".KVULLLLLLLUUUUYNLUUUUUUUUNVVK",
    "KVNULLLLLLLUUUUYNUUUUUUUVVNVK.",
    "KVNULLLLLNUUUUUYNUUUUUVVUNNVK.",
    "KVNULLLLLLNUUUULNUUUVVUUNNVVK.",
    "KVNUULLLLLUNUULNNUUVUUNNNNVVK.",
    "KVVNUULLLUUNUULNNUVUNNNNNNVK..",
    "KVVNUUUULUUUNULUNVUUNNNNNNVK..",
    ".KVNUUUUUUUUUNLUVUUNNNNNNVVK..",
    ".KVNUUUUUUUUULNVUUUNNNNNNVK...",
    "..KVUUUNUUUUULUUUUNNNNNNVVK...",
    "..KVNUUUNUUUULUUUUNNNNNVVK....",
    "..KVNNUUUNUUULUUUUNNNNVVVK....",
    "...KVNNUUUNULNUUUUNNNNVVK.....",
    "...KVVNNUUUNLUUUUNNNNVVVK.....",
    "....KVVNNUUULUUNNNNNVVVK......",
    "....KVVVNNUULUNNNNVVVVK.......",
    ".....KVVVNNLNNNNVVVVKK........",
    "......KVVVNLNNVVVVVK..........",
    ".......KVVVNVVVVVVK...........",
    "........KKVVVVVVKK............",
    "..........KVVVVK..............",
    "...........KVKK...............",
    "............K................."
  ] };
  const left = { x: -1, y: 18, rows: [
    ".........KKKK....................",
    "....KKKKKVVVVKKK.................",
    ".KKKVVVVVUUUUVVVKKK..............",
    "KVVVVUUUUUUULLLUVVVKK............",
    "KVUUUUUULLLLLLLLLLUVVK...........",
    "KVNUULLLLLYYYYYYYLLLUVK..........",
    ".KNUULLLLLLLYYYYYYLLLUVKK........",
    ".KVNUUULLLLLLLYYYYYYLUUVVK.......",
    ".KVNNUVVULLLLLLLLLYYYLUUVVK......",
    ".KVNNUUUVVUULNNNNNNNLLLUUVVK.....",
    ".KVNNNUUUUVVUULLLLLLNNLUUNVVK....",
    ".KVNNNNUUUUVUVUULLLLLLNNUUNVK....",
    "..KVNNNNUUUVUUUVUULLLLLLLUUVVK...",
    "..KVNNNNNNUVUUUUUVULLLLLLUUUVK...",
    "..KVNNNNNNNUVUUUUUVULLUULLUUVK...",
    "..KVVNNNNNNNVUUUUUUVUULUUUUUVVK..",
    "...KVNNNNNNNVNUUUUUUUVULUUUUNVK..",
    "...KVVNNNNNNNVNNNUUUUUVULUUUNVVK.",
    "....KVNNNNNNNNVNNNNUUUUVULUNNVVK.",
    ".....KVNNNNNNNNVNNNUNNUUULUNNNVK.",
    "......KVNNNNNNNNNNNNUUNNVULNNNVVK",
    "......KVVVNNNNNNNNNNNNUUNVULNNVVK",
    ".......KVVVVNNNNNNNNNNNNNNVULVVVK",
    "........KVVVVVNNNNNNNNNNNNNUNVVK.",
    ".........KKVVVVVVVNNNNNNNNNVUVVK.",
    "...........KKVVVVVVVVVVVNNNNVUVK.",
    ".............KKVVVVVVVVVVVVVVVK..",
    "...............KKKKKKKKVVVVVVVK..",
    ".......................KKKKKKK..."
  ] };
  const right = { x: 26, y: 16, rows: [
    ".............................KKK.",
    ".........................KKKKVVVK",
    ".....................KKKKVVVVNNVK",
    "..................KKKVVVVVNNULNVK",
    "................KKVVVVNNNULLLNNVK",
    "...............KVVVVNNLLLLLLUNVK.",
    ".............KKVVVNLLLLLLLLUNNVK.",
    "...........KKVVVNLLLYYLLLLUUNNVK.",
    "..........KVVVNULYYYLLLULUVNNNVK.",
    ".........KVVNNLLULLLLLULVVNNNNVK.",
    "........KVVNNLYYULLLULLVUUNNNVVK.",
    "........KVVLLYLULLLULUVUUNNNNVK..",
    ".......KVVLLYLLULLLLVVNNNNNNNVK..",
    "......KVVULLLLULULUNNNUUNNLNNVK..",
    "......KVULLLLLULLVVUUUUUNLNNVVK..",
    ".....KVVULLLLLLUVUUUUUUNLNNNVK...",
    "....KVVUULLLLLUVUUUUUUULNNNNVK...",
    "....KVNUULLLLUVUUUUUULLNNNNVK....",
    "...KVVNULLULUVUUULLLLUNNNNVVK....",
    "...KVNUULULUVULLLUUUVVNNNVVK.....",
    "..KVVNUUULUVVVUUUUVVUNNNVVVK.....",
    "..KVVUUULVVUUUVVVVUNNNNVVVK......",
    "..KVVUULVUUUUUUUUNNNNNVVVK.......",
    "..KVNULVUUUUUUUNNNNNVVVKK........",
    ".KVVULVUUUUUUNNNNNNVVVK..........",
    ".KVVUVUUNNNNNNNNNVVVKK...........",
    ".KVNVNNNNNNNNVVVVVKK.............",
    ".KVVNNNVVVVVVVVVKK...............",
    "KVVVVVVVVVVVVKKK.................",
    "KVVVVVVVVVKKK....................",
    ".KKKKKKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wind=t*Math.PI/32;
    paint(stalk);
    turn(middle,27,43,-.125*pulse(t,9,25,28,44)*180/Math.PI,0,0,true);
    turn(left,27,43,.13*Math.sin(wind)*180/Math.PI,0,0,true);
    turn(right,28,43,.115*Math.sin(wind-1.4)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return herb_iso;
}
]);
