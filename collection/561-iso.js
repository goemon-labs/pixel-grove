window.pixelBatch("561-iso",[
function(){
const surfer_iso = (() => {
  // 波乗りの少年　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", t: "#ffdab3",
    h: "#512531", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    F: "#fff2ce", J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const wave = { x: 0, y: 31, rows: [
    "...............aaaaaaa................................",
    "..............aWWWWWnnaaaaaa..........................",
    ".............aWWWWWWnWWWWWnna.........................",
    "............anWWWWWWWWWWWWnnda........................",
    "........aaaaanWWWWWnWWWWWWnndca.......................",
    ".......aWWWWWnWWWWnnWWWWWnnnddaa......................",
    "......aWWWWWWnnnnWWWWWnnnWWWWWnna.....................",
    ".....anWWWWWWdnWWWWWWWnndWWWWWnnda....................",
    "...aaanWWWWWWWWnWWWWWWnndcWWWWnndca...................",
    "..aWWWnWWWWnWWWnWWWWWnnnddWWWnnndda...................",
    ".aWWWWnnWnnWWWWnWWWWnnnndcWWnnnndcaa..................",
    "anWWWWWWWWnWWWWnnnnnnnnddcnnnnnddcaaa.................",
    "anWWWWWWWWnWWWWdnnnnndddccnnndddccaaaa................",
    "anWWWWnWWWnWWWWnddddddcccdddddcccaaaaaa...............",
    "annnnnnWWWnnnnnnncccccccdccccccccbaaaaa...............",
    "adnnnnnWWWdnnnnndddccddddddddcccccbaaaaa..............",
    ".addddnnnnnddddddcccccdddddddccccccbaaaaa.............",
    "..acccdnnnnnccccccccccccdddddcccccccbbaaaa............",
    "..aabbbddddddcccddccccnnncddddcccccccbbbaaaa..........",
    ".aabbbcdcccccccddcnnnnccccccddcccccccccbbaaaaa........",
    ".aabbbcccccdddddcncccccccccbbbbcccccccccbbbaaaaa......",
    "aabbbccccccccccnnccccccccccbbbbbbbbbbccccbbbbaaaaa....",
    "aaabbbbbccccccncccccccccccbbbbbbbbbbbbbbbbbbbbbaaaaa..",
    ".aaaabbbbbbbbcccccccccccccbbbbbbbbbbbbbbbbbbbbbbaaaaa.",
    "..aaaaabbbbbbbbbbbbbcccccbbbbbbbbaaaaaaaaaaaaaaaaaaaaa",
    "....aaaaabbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaa.",
    "......aaaaabbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaa....",
    "........aaaaaaaaaaabbbbbbbbaaaaa......aaaaaaaa........",
    "..........aaaaaaaaaaaaaaaaaaaa........................",
    "...............aaaaaaaaaaaaa..........................",
    ".....................aaaaa............................"
  ] };
  const board = { x: 5, y: 35, rows: [
    "............KKKKKKKKKKKKK...............................",
    "........KKKKMMMMMMMMMMMMMKKKKKKKKKKKKK..................",
    "....KKKKMMMMMPPPPPPPPPPPPRMMMMMMMMMMMMKKKK..............",
    ".KKKMMRPPPPPPRRRRWWWWWWWRPPPPPPPPPRRRGGMMMKKKK..........",
    "KMRPPPPRRRRRRRRRRWWWWWWWRRRRRRRRRRRRGGGGGGRRMMKKKK......",
    "KMMRRRRRRRRRRRRRWWWWWWWRRRRRRRRRRRRRGGGGGRRRRRRRRMKKK...",
    "KEMMMRRRRRRRRRRWWWWWWWWRRRRRRRRRRRRGGGGGGRRRRRRRRRRRMK..",
    "KEMMMMMRRRRRRRWWWWWWWWRRRRRRRRRRRRGGGGGGRRRRRRRRRRRRRMK.",
    ".KMMMMMMMRRRRRWWWWWWWRRRRRRRRRRRRGGGGGGRRRRRRRRRRRRRRMK.",
    ".KEEMMMMMMMMMWWWWWWWWRRRRRRRRRRRRGGGGGRRRRRRRRRRRRRRRRMK",
    ".KEEEEEMMMMMMMMMWWWWRRRRRRRRRRRRGGGGGGRRRRRRRRRRRRMMMMEK",
    "..KKEEEEEEMMMMMMMMMMMMMMMMMMMRRGGGGGGRRRRRRMMMMMMMMMMEEK",
    "....KKKEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEK.",
    ".......KKKEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEEEEK..",
    "..........KKKEEEEEEEEEEEEEEEEEMMMMMMMMMEEEEEEEEEEEEKK...",
    ".............KKKKKKKEEEEEEEEEEEEEEEEEEEEEEEEEEEKKKK.....",
    "....................KKKKKKKKKKEEEEEEEEEKKKKKKKK.........",
    "..............................KKKKKKKKK................."
  ] };
  const legs = { x: 12, y: 24, rows: [
    "...........KKKKKKKKKKKKK...............",
    "..........KaaaaaaaaaaaaaK..............",
    ".........KaccbbbbbbbbbbaaK.............",
    "........KaccccccbbbbbbbbaaK............",
    ".......KacccccccbbbbbbbbbaaK...........",
    ".....KKacccccccbbbbbbbbbbbaaK..........",
    "....KabbcccccccbbbbbbbbbbbbaK..........",
    "...KabbcccccccbbbbbbbbbbbbbbaKK........",
    "..KabbccccccccbbbbbbbbbbbbbbdaJKK......",
    ".KannccccccccbbbbbbbbbbbbbbdaaaJJK.....",
    "KaaabnnccccccbbbbbbbbbbbbbbdaatsJJK....",
    ".KaaaabnnbccbbbbaabbbbbbbbdaastsOJHK...",
    ".KOOaaaabnnbbbaaaaaabbbbbdaastsOOJHK...",
    ".KHOstaaaabbaaaaKKaaaaabbaaOstsOJJHK...",
    ".KHOstssaaaaaaKK..KKaaaaaaHstsOOJHHK...",
    "..KOsstsssaasJJK....KKKaaKOstsOJJHKK...",
    "..KOOsttttttsOJJK......KKKstttssssJJK..",
    "..KHOssssssssOJJK.......KOOsssttttsJJK.",
    "..KHOOOOOOOOOOJJK.......KHOOOOssssOOJHK",
    "...KHOOOOOOOOJJHK.......KHHOOOOOOOOJJHK",
    "...KHHJJJJJJJJHHK........KHHHHOOOOJJHHK",
    "....KHHHHHHHHHHK..........KHHHHHHHHHHK.",
    ".....KKKKKKKKKK............KKKHHHHHHK..",
    "..............................KKKKKK..."
  ] };
  const rider = { x: -2, y: -3, rows: [
    ".......................KKK..................................",
    "......................KJJJKKKK.....KK.......................",
    "...........KKK........KJJJJJJJKKKKKJJK......................",
    "..........KJJJKKKKKK..KJJGGJJJJJJJJJJJK.....................",
    "...........KJJJJJJJJKKJJJGGGGGJJJJJGGGJK....................",
    "...........KJJGGGJJJJJJJJGGGGGGGGGGGGGGK....................",
    "............KJJGGGGGGGGJJGGGGGGYYGGGGGGJK...................",
    ".............KJJGGGGGGGGGFFFFYYGGYYYGGGGJK..................",
    "......KKKKKKKKJJJGGGGYYYYFFFFGGGGGGGGGGGJJK.................",
    ".....KJJJJJJJJJJJJGYYGGGGGGGGGGGGGGGGGGGGJK.................",
    "......KJJGGGGGGGYYYGGGGGGGGGGJGGGGGGJGGGGJJK................",
    ".......KJJGGGGYYGGGGGGGGGGGJJJGGGGGJJJJGGGJJK...............",
    "........KJJJGGGGGGGGJGGGGJJJJJGGGGJJOJJJJGJJK...............",
    ".........KKJJJGGGGGJJGGJJJJJJJGGJJJOOOJJJJJJK...............",
    "......KKKKJGGGGGGJJJJJJJJJJJssGJJJOOOOOJJJJHK...............",
    ".....KJJJGGGGGGGJJJJJsJJJJJsssJJOOOOOOKKJJJHK...............",
    "......KJJJJGGGJJJJJJssJJJssKKOJOOOOOOKKWKJJHK........KKKKK..",
    ".......KKJJJJJJJJJJJJssJssKKWKOOOOOOOKKKKJHHK......KKsssJJK.",
    ".........KJJJJJJJJJOJOOOOOKKKKOOOOOOJKBBKHHHK.....KssstsJJHK",
    "..........KKJJJJJJOOJOOOOOKBBKOOOOOJJJKKJHHHK...KKssttssOJHK",
    "............KOJJOOOJOOOOOOOKKOOOOJJJJJJJHHHHK.KKssstsssOJJHK",
    ".............KOOOJJOOOPPPPPOOOOJJJJJhJJHHHHKKKsssttssOOJJJHK",
    "..............KKJJJOOOPPPPPOOJJhFFFhJJHHHHHssssttsssOOJJJHHK",
    "............KKKKsJJJJJJJJJJJJJJJJhhJHHHHHHtttttsssOOJJJHHHK.",
    "..KKKKKKKKKKsssssXJJJJJJJJJJJJJJJJHHHHHHHsssssssOOOJJJHHHK..",
    ".KssssJJsssssttttXFJJJJJJJJJJJJJHHHHHHHHssOOOOOOOJJJHHHKK...",
    "KHsttssssttttssssXXFHHJJJJJJHHHHHHHHHHHQOOOOOOOJJJHHHHK.....",
    "KOsssttttsssssOOOXXXFFHHHHHHHHHHHHHHHZQQOJJJHHHHHHHHKK......",
    "KHOOssssssOOOOOOOXXXXXFFFHHHHHHHHHXZZZQQHHHHHHHHHHKK........",
    "KHJOOOOOOOOOOJJJHHXXXXXXFFFFFFFFFFZZZQQHHHHHKKKKKK..........",
    "KHHHJOOOOJJJHHHHHHZXXXXXXXFFFFFFFFFFFQQKKKKK................",
    ".KHHHHHHHHHHHHHHKKKZZXXXXXXXXZFFFFFFFFK.....................",
    "..KKHHHHHHHHKKKK...KZZZZZZZZZZZZQQFFFK......................",
    "....KKKKKKKK........KKQZZZZZQQQQQQQKK.......................",
    "......................KKKQQQQQQQKKK.........................",
    ".........................KKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
    const a=t*Math.PI/24;
    const dy=Math.round(2*Math.cos(a)),tiltBoard=.12*Math.sin(a)*180/Math.PI;
    each(wave,(x,y,c,i,j)=>dot(x+Math.round(2*Math.cos(a+.25*j)),y+dy-2,c));
    turn(board,28,42,tiltBoard,0,dy,true);
    turn(legs,28,42,tiltBoard,0,dy,true);
    const bendKnee=Math.round(2+2*Math.cos(a*2));
    turn(rider,26,26,-.13*Math.sin(a*2)*180/Math.PI,Math.round(2*Math.sin(a)),dy+bendKnee);
    for(let i=0;i<2;i++){
      const j=(t+i*6)%12;
      if(j<10)disc("W",14-j,37+dy-Math.round(7*Math.sin(j*Math.PI/10)),2);
    }
    return canvas;
  };
})();
return surfer_iso;
},
function(){
const aloeimp_iso = (() => {
  // とげ葉の小僧　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", p: "#ff90b5",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    X: "#3bd7bf", z: "#9cffe7", Q: "#0b5263"
  };
  const sprout = { x: -2, y: 0, rows: [
    "........................................K...............",
    "............K..........................KVK..............",
    "...........KVK........................KVVVK.............",
    "..........KVUVK......................KVVUVK.............",
    "..........KVVUVKK...................KVVUUVK.............",
    "..........KVVUUVVK.................KVVNUUVK.............",
    "...........KVVUUUVK...............KVVNUUUVK.............",
    "...........KVVUUUUVK.............KVVNNUUUVK.............",
    "...........KVVNUUUUVK......K...KKVVNNUUUUVK.............",
    "...........KVVNNUUUUVK....KVK.KVVVNNNLUUVK.........KKK..",
    "..KKK.......KVVNLUUUUVK..KVVVKVVVNNNLUUUVK.....KKKKVVVK.",
    ".KVVVKKKK...KVVNNLUUUUVKKVVUUVVNNNNNLUUUVK.KKKKVVVVVVUVK",
    "KVVUUVVVVKKKKVVNNLUUUUUVVVVUUVNNNNNLUUUUVKKVVVVVVVVUUVK.",
    ".KVVUUUUUVVVVVVNNNLUUUUUUVVUUUVNNNNLUUUVVVVVVVVNNUUUVK..",
    "..KVVUUUUUUUUVVVVVNLUUUUVVNUUUVNNNLVVVVVVVVNNNNUUUUVK...",
    "...KVVNUUUUUUUUUUUVVVUUUVVNLUUUVNNVVVVVNNNNNNNUUUUVK....",
    "....KVVNNULUUUUUUUUUUVUVVNNLUUUUVLVNNNNNNNNNLLUUUVK.....",
    ".....KVVNNNLLUUUUUUUUUVVVNNLUUUUVVNNNNNNNNLLUUUUVK......",
    "......KVVNNNNLUUUUUUUUUVVNNNLUUUUVNNNNNNLVVVVVVVK.......",
    ".......KVVNNNNLLUUUUUUVVNNNNLUUUUVVVVVVVVVVVVVVVK.......",
    "........KVVNNNNNLLUUUVVVNNNNLUUUUVVVVVVVVNUUUUVK........",
    ".........KVVNNVVVVVVVUUVVNNNLUUUVNNNNNNLLUUUVVK.........",
    ".........KVVVVUUUUUUUUUUNVVVLUUVNNNNNLLUUUUVKK..........",
    "........KVUVUUUUUUUUUUUUUUNNVUVNNNLLLUUUUVVLLK..........",
    ".........KVVVVNULLLLLLLUUUUNVVNLLLUUUUUUVVLLLLK.........",
    "........KUULVVVVVNNNNNNLLLLLVLLUUUUUUUVVVLLLLLLK........",
    "........KUULLLVVVVVNNNNNNNVVVNNNNNUUUVLLKKLLLLLK........",
    ".......KUUULLLLLLVVVVVNNVVLLLVVVVVVVVLLKKWKLLLLLK.......",
    ".......KUUUULLLLLLLVVVVVLLKKKLLLLLLLLLLKKKKLLLLLK.......",
    ".......KUUUUULLLLLLLLLLLLKKWWKLLLLLLLLLKVVKLLLLLK.......",
    ".......KUUUUUUULLLLLLLLLLKKWWKLLLLLLLLLLKKLLLLLLK.......",
    ".......KUUUUUUULLLLLLLLLLKKKKKLLLLLLLLLLLLLLLLLLK.......",
    ".......KUUUUUUULLLLLLLLLLKVVVKLLLLLLLLLLLPPPPPLLK.......",
    ".......KUUUUUUULLLLLLLLLLLKKKLLLLLLLLLLLLPPPPPLLK.......",
    "........KUUUUUUULLLLPPPPPPLLLLLLVVVVVLLLLLLLLLLK........",
    "......KKKUUUUUUULLLLPPPPPPLLLLLLVpppVLLLLLLLLLLK........",
    "....KKLLLLUUUUUUULLLLLLLLLLLLLLLLVpVLLLLLLLLLLK.........",
    "...KLLLLLLNUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLK..........",
    "..KLLLLLLLLNUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLK...........",
    "..KLLLLLLLLLNNNUUUUUULLLLLLLLLLLLLLLLLLLLLVK............",
    ".KULLLLLLLLUUNNNNNNNNNNLLLLLLLLLLLLLLLLLVVVK............",
    ".KULLLLLLLUUUUVNNNNNNNNNNNLLLLLLLLLLLVVVVUVK............",
    ".KULLLLLLUUUUUNNVVNNNNNNNNNNVVVVVVVVVVVUUUVVK...........",
    ".KUUUUUUUUUUUNNNVUVVVVVVVVVVVVVVVVVVVUUUUUVVK...........",
    ".KUUUUUUUUUUNNNVVUUULVVVVVVVVVVVVVLUUUUUUUVVNK..........",
    "..KNUUUUUUNNNNVVUUUUUULLLLLLLLLLLLUUUUUUUVVNNNK.........",
    "..KNNNNNNNNNVVVVUUUUUUUULLLLLLLUUUUUUUUUUVVNNNVK........",
    "...KVNNNNNVVVVVLNUUUUUUUUUUUUUUUUUUUUUUUVVVNNNVVK.......",
    "....KKVVVVVVVLLLLNNUUUUUUUUUUUUUUUUUUUUVVVNNNNVVK.......",
    "......KKKKKKKLLLLLNNNNNNNUUUUUUUUUUUUUVVVNNNNVVVK.......",
    "...........KUULLLLLNNNNNNNNUUUUUUUUUVVVVNNNNVVVK........",
    "............KUUUUUUUVNNNNNNNNNVVVVVVVVVNNNVVVVK.........",
    "............KNUUUUUUUUVVVVVVVVVVVVVVVNVVVVVVVK..........",
    ".............KNNNNNNNNNNNVVVVVVVVVKKVVVVVVVKK...........",
    "..............KVNNNNNNNVVVVVKKKKKK..KKKKKKK.............",
    "...............KKKVVVVVVVKKK............................",
    "..................KKKKKKK..............................."
  ] };
  const arm = { x: 33, y: 34, rows: [
    "....KKK..................",
    "..KKNNNKK................",
    ".KVUUUNNNKK..............",
    ".KUUUUUUNNNKK............",
    "KVUUUUUUUUNNNKKKKKKK.....",
    "KVUUUUUUUUUUNLLLLLUUKK...",
    "KVVUUUUUUUULLLLLLLLUUNK..",
    ".KVVUUUUUULLLLLLLLLUUUNK.",
    ".KVVVNUUUULLLLLLLLUUUUNK.",
    "..KVVVVNUULLLLLLLUUUUNNVK",
    "...KKVVVVUULLLLLUUUUUNNVK",
    ".....KKVVUUUUUUUUUUNNNVVK",
    ".......KKVUUUUUUUUNNNVVK.",
    ".........KNNUUUNNNNNVVVK.",
    "..........KVNNNNNNVVVVK..",
    "...........KKVVVVVVVKK...",
    ".............KKKKKKK....."
  ] };
  const gel = { x: 18, y: 1, rows: [
    ".........Q........",
    "........QQQ.......",
    ".......QQQQQ......",
    ".......QQzQQ......",
    "......QQzzzQQ.....",
    ".....QQQzzzQQQ....",
    ".....QQzzzzzQQQ...",
    "....QQzzzWWzzQQ...",
    "...QQzzzzWWzzzQQ..",
    "...QWzWWWzzzzzzQQ.",
    "..QWzzWWWzzzzzzXQ.",
    ".QzzzzWWWzzzzzzXXQ",
    ".QzWWWWWWzzzzzzXXQ",
    "QQzzzzzzzzzzzzWXQQ",
    ".QzzzzzzzzzzzWXXQQ",
    ".QzzzzzzzzzzWXXQQQ",
    "..QzzzzzzzzWXXQQQ.",
    "...QXzzzzXXXXQQQ..",
    "....QXXXXXXQQQQ...",
    ".....QQQQQQQQQ....",
    "......QQQQQQQ....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 54;
    const k=(t+24)%54;
    const send=Math.max(0,Math.min(1,(k-4)/10,(39-k)/11));
    const lift=k>6&&k<16?Math.round(3*Math.sin((k-6)*Math.PI/10)):0;
    paint(sprout,0,lift);
    turn(arm,38,39,-1.35*send*180/Math.PI,2,lift,true);
    if(k>8&&k<51){
      const u=Math.min(1,(k-8)/26);
      const x=Math.round(23*u);
      const y=u===1?34-Math.round(14*Math.abs(Math.sin((k-34)*Math.PI/16))):Math.round(34*u-23*Math.sin(u*Math.PI));
      paint(gel,x,y+5-Math.round(5*u));
    }
    return canvas;
  };
})();
return aloeimp_iso;
},
function(){
const pangolin_iso = (() => {
  // うろこのセンザンコウ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", O: "#ca7026",
    H: "#733828", w: "#dec0a1", m: "#981859", p: "#ff90b5",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333", k: "#63515a"
  };
  const belly = { x: 10, y: 9, rows: [
    "..............KKKKKKKKKKK..................",
    "...........KKKOOOOOOJJJJJKKK...............",
    ".........KKOOOOOOOOOOOOJJJJJKK.............",
    "........KOOOOOOOOOOOOOOOJJJJJHK............",
    "......KKOOOOOOOOOOOOOOOOOJJJJJHKK..........",
    ".....KJOOOOOOOOOOOOOOOOOOJJJJJJHHK.........",
    "....KJOOOOOOOOOOOOOOOOOOOJJJJJJJHHK........",
    "...KJOOOOOOOOOOOOOOOOOOOOJJJJJJJHHHK.......",
    "...KOOOOOOOOOOOOOOOOOOOOOJJJJJJJHHHK.......",
    "..KJOOOOOOOOOOOOOOOOOOOOOJJJJJJJHHHHK......",
    "..KOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHK......",
    ".KJOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHjK.....",
    ".KJOOOOOOOOOOOOOOOOOOOOJJJJJJJJJHHHHjK.....",
    ".KJOOOOOOOOOOOOOOOOOOOJJJJJJJJKKKKKHjK.....",
    "KJJOOOOOOKKKKKOOOOOOOJJJJJJJJKHOHHHKjjK....",
    "KJJJOOOOKHOHHHKOOOOOJJJJJJJJKJOOOJHHKjK....",
    "KJJJJOOKJOOOJHHKOOJJJJJJJJJJKOOOOOHHKjK....",
    "KJJJJJOKOOOOOHHKTTTTTTTTTTJKjOOOOOHHjKK....",
    "KJJJJJKjOOOOOHHjKTTTTTTTTTTKjOOOOOJHHKK....",
    ".KJJJJKjOOOOOJHHKTTTTTTTTTTKjJOOOOOHHKKK...",
    ".KJJKKKKKOOOOOHHKKTTTTTTTTTKjJOOOOOOHHHKK..",
    ".KHKHOHHHKOOOOOHHHKTTTKKKKKKjJOOOOOOOJHHKK.",
    ".KKJOOOJHHKOOOOOJHHKTKHOHHHKKjOOOOOOOOHHKK.",
    ".KKOOOOOHHKOOOOOOHHKKJOOOJHHKjJOOOOOOJHFjKK",
    "KKjOOOOOHHjKOOOOJHFjKOOOOOHHKjJJOIIIIFFFjKK",
    "KKjOOOOOJHHKIIIIFFFKjOOOOOHHjKJJJJIIIJFFFKK",
    "KKjJOOOOOHHKKIIIJFFKjOOOOOJHHKjHHHHIIIHFFKK",
    "KKjJOOOOOOHHHKIIIHFKjJOOOOOHHKKjjjjjjIjjFKK",
    "KKjJOOOOOOOJHHKjIjjKjJOOOOOOHHHKjjjjjjKKKK.",
    ".KKjOOOOOOOOHHKjjKKKjJOOOOOOOJHHKKKKKKKKK..",
    ".KKjJOOOOOOJHFjKKjjjKjOOOOOOOOHHKKKKKK.....",
    ".KKjJJOIIIIFFFjKjjjjKjJOOOOOOJHFjKK........",
    ".KKjJJJJIIIJFFFKKKKKKjJJOIIIIFFFjKK........",
    "..KKjHHHHIIIHFFKK..KKjJJJJIIIJFFFKK........",
    "..KKjjjjjjjIjjFKK...KKjHHHHIIIHFFKK........",
    "...KKKjjjjjjKKKK....KKjjjjjjjIjjFKK........",
    "....KKKKKKKKKKK......KKKjjjjjjKKKK.........",
    "......KKKKKK..........KKKKKKKKKKK..........",
    "........................KKKKKK............."
  ] };
  const scales = { x: 0, y: 3, rows: [
    ".......................KKKKKKKKKKK.................",
    "....................KKKJOOOOjjJJJjKKK..............",
    ".................KKKOjOOOOOOOOjjOOJjJKKK...........",
    "................KJOOOOJjOjJTTTOjTTTOOjJHK..........",
    "..............KKOOOjTTTOjJOOOOjJOOOTJjJJHKK........",
    ".............KOOOOjJOOOTjJOOOOjOOOOJJjjjJHHK.......",
    "............KOOjOOjOOOOJjOOOOJjOOOJJJjOOOjHHK......",
    "...........KOOOOJjjOOOJjJOOJJjJOOJJJjjTOJjJHHK.....",
    "..........KOOjTTTjJOOJJjJJJJJjJJJJJjjOOJJjJHHHK....",
    ".........KJOjJOOOjJJJJJjjjJJJjjjJJjjOJJJJjJHHHjK...",
    ".........KOOjOOOOjjjJJjjjJjjjjJjjjjJJJJJjjjjHHHK...",
    "........KJOOjOOOJjJOjjjJjJJJJJJjJJJJJJJjjOJJJjHjK..",
    "........KJOjJOOJJjJJJJJJjjjJJJjjjjJJJjjjJJOJHjHjK..",
    ".......KJJOjJJJJJjjjJJJjjjTjjjjOOOjjjjJJJJJHHjHjjK.",
    ".......KJJjjjjJJjjOOjjjjOOOTOjJOOOOOjJJJJHHHHjHjjK.",
    ".......KJjJOOOjjjOOOOjJOOOOOJjOOOOJjHJJHHHHHjjjjjK.",
    ".......KJjOOOOjOOOOJJjOOOOJJjJOOJJJjHHHHHHHjjOJJJjK",
    ".......KJjOOOjJOOJJJjJOOJJJJjJJJJJJjjjHHHjjjJJOJHjK",
    ".......KjJOOJjJJJJJJjJJJJJJJjjjJJJjjjJjjjjJJJJJHHjK",
    ".......KjJJJJjjjJJJjjjjJJJjjjHOjjjjHJJJJjJJJJHHHHjK",
    ".......KjjjJJjjJjjjjHJJjjjjjHJJJJOjJJJJjHJJHHHHHjjK",
    ".......KjOOjjjJJJJJjHJJJJJHjHJJJJjHJJHHjHHHHHHHjjK.",
    "......KjHJJJjJJJJHHjJJJJHHHjJJJJHjHHHHHjjjHHHjjjK..",
    "......KjJJJjHJJHHHjHJJHHHHjHJJHHHjjjHHHjjjjjjjHjK..",
    "......KjJJJjHHHHHHjHHHHHHHjHHHHHHHjjjjjjJJJJJHHjK..",
    ".....KjHJJHjjjHHHjjjjHHHjjjjjHHHjjjOOOjJJJJHHHHjK..",
    ".....KjHHHHHjjjjjjjHJjjjjjHJJjjjjHJJJjHJJHHHHHjjK..",
    ".....KjjjHHjjHJJJJjHJJJJJjHJJJJJjHJJJjHHHHHHHjjK...",
    "....KHHjjjjjjHJJJJjJJJJHHjJJJJHHjJJJJjjjHHHjjjK....",
    "....KHJJjJJJjJJJJjHJJHHHjHJJHHHjHJJHHHHHjjjjKK.....",
    "...KHjOOjJJjHJJHHjHHHHHHjHHHHHHjHHHHHHHjjKKK.......",
    "...KjHJjHJJjHHHHHjjjHHHjjjjHHHjjjjHHHjjjK..........",
    "..KJjJJjHHHjjjHHHjjjjjjjHHHjjjjHHjjjjjKK...........",
    "..KOjJJjjjHHjjjjjjHHHHHHHHjjjjjjjjKKKK.............",
    ".KjjHJJHHHjjjHHHHHHHHKKKKKKKKKKKKK.................",
    ".KjjHHHHHjjHHHHHHHHKK..............................",
    ".KjjjjHHjjHHHHHHHKK................................",
    "KjHJHHjjjHHHHHKKK..................................",
    "KjHHHHjHHHHHKK.....................................",
    "KjjHHjjKKKKK.......................................",
    ".KKjjjK............................................",
    "...KKK............................................."
  ] };
  const snout = { x: 32, y: 13, rows: [
    ".........KKKKK................",
    "......KKKOOOOOKKK.............",
    ".....KOTTTTTOOOOJK............",
    "...KKTTTTTTTTOOOOJKK..........",
    "..KOTTTTTTTTTTOOOJJHK.........",
    "..KTTTJTTTTTTTOHOOJJK.........",
    ".KOTTTTJTTTTTTHHHOJJHK........",
    "KOTTTTTJHTTTOOTTOHHJHHK.......",
    "KOTTTTJJHTTOOOOOTTOHHHK.......",
    "KOJTTJJJHTTOOOKKKOTOHHK.......",
    "KOJJJJJHjTOOOKKWWKOTHHHK......",
    "KOHJJJHHjOOOOKKWWKOOTHHHK.....",
    "KOOHHHHjOOOOOKKKKKOOOTHHHK....",
    "KJOOjjjOOOOOOKDDDKOOOOOHHK....",
    "KJJOOOOOOOOOOOKKKOOOOOOHHHK...",
    "KHJJJJOOJHOOOIIIOOOOOOOOHHK...",
    ".KJJJJJJJOIIIIIIIIOOOOOOOHHK..",
    "..KHJJJJIIIIIIIIIIIIIOOOOHHK..",
    "..KjHHHHHIIIIIIIIIIIIIIwwwwkK.",
    "...KKHHHHHIIIIIIIIIIIIwwwwwkDK",
    ".....KjjjHHIIIHHHHIIIIwwwwkKDK",
    "......KKKjjHHHHKKKKHHIkkkkkDDK",
    ".........KKKKKK....KKHHDDDDDK.",
    ".....................KKHHKKK..",
    ".......................KK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const lean=.5-.5*Math.cos(t*Math.PI/30);
    const reach=Math.sin(Math.min(1,Math.max(0,(t-17)/24))*Math.PI);
    paint(belly);
    turn(scales,26,29,.12*lean*180/Math.PI,0,0,true);
    const angle=.38*lean;
    const x=Math.round(38+19*Math.cos(angle)-10*Math.sin(angle));
    const y=Math.round(23+19*Math.sin(angle)+10*Math.cos(angle));
    for(let j=0;j<Math.round(reach*11);j++){
      const u=x+j,v=y+2+Math.round(5*Math.sin(j*.26));
      line("m",u,v,u+1,v);
      line("p",u,v+1,u+1,v+1);
    }
    turn(snout,38,23,angle*180/Math.PI);
    return canvas;
  };
})();
return pangolin_iso;
},
function(){
const oarstaff_iso = (() => {
  // 潮騒の櫂　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", h: "#512531", T: "#ea9647", d: "#64ceff",
    I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff", r: "#de4180",
    Q: "#0b5263"
  };
  const oar = { x: -2, y: -2, rows: [
    ".............................................KK..................",
    "............................................KKKKKK...............",
    "...........................................KKaaKKKKKK............",
    "..........................................KKabbaaaKKKKK..........",
    "........................................KKKabccbbaaaaKKK.........",
    ".......................................KKKabcdddcccbaaaKK........",
    "......................................KKaabcddddddddcbaaKK.......",
    ".....................................KKabbcdnnnnnndcccbaaKK......",
    "....................................KKabccdnddddddbccccbaaKK.....",
    "...................................KKabccdnddddddbccccccbaaKK....",
    "..................................KKabccdnddddddbcccdcccbbaaKK...",
    ".................................KKabccdnddddddbcccdcccccbbaaKK..",
    "................................KKabcddnddddddbcccdcccccccbbaaKK.",
    "..............................KKKabcddnddddddbcccdcccccccbbbbaaKK",
    ".............................KKKabcdnnddddddbdccdcccccccbbabbbaKK",
    "............................KKabGGGGdddddddbdccdcccccccbbabbbbaKK",
    "...........................KKYYYYYYGGGGdddbdccdcccccccbbababbbaKK",
    "..........................KGYGGCWWWCCCCAGbdccdcccccccbbababbbbaKK",
    ".........................KGYGGWWWWWWWCCCAGdcdcccccccbbababbbbbaKK",
    "........................KKGYCWWWWnnWWCCCCAAdccccccccbababbbbbaaKK",
    "........................KGYCWWWWWWWnnnCCCAAScccccccbababbbbbaaaKK",
    ".......................KHYGWWnnWWWWnnnCCCAAAGcccccbababbbbbaaaaKK",
    ".......................KYGCWWnnWWWWnnnnCCAAASccccbababbbbbaaaaKK.",
    "......................KHGGCWnWWnnnnnnnnCCAAASGccbababbbbbaaaaKK..",
    "......................KHGCCWnWWnnnnnnnnCCAASSBHaaaabbbbbaaaaKK...",
    "......................KHGCCCnnnnnnnnnnnCAAASSBGbabbbbbbaaaaKK....",
    "......................KHGCCCnnnnnnnnnnCAAAASSBGabbbbbbaaaaaKK....",
    "......................KHGACCCnnnnnnnnnAAAASSBBGHbbbbbbaaaaKK.....",
    "......................KHOACCCnnnnnnnCAAAASSrBBGHbbbbbaaaaKK......",
    ".....................KKHOGAACCCCnnCAAAAASSrBBGGHbbbbaaaaKK.......",
    ".....................KKaHOAAAAAAAAAAAAASSSrBBGGHbbbaaaaKK........",
    "..................KKKKKaHOGAAAAAAAAAASSSSrBBGGOHbbaaaaKK.........",
    ".................KOOOKKbHHOSSAAAAAASSSSrrBBBGGOHbaaaaKK..........",
    "................KHGOOOabcHOOSSSSSSSSSrrBBBBGGOHHaaaaKK...........",
    "................KHOGOOOabcHOOGSSSSSSBBBBBGGGGOHaaaaKK............",
    "................KHHOGOOOabHHOOGBBBBBBBBBGGGGOHHaaaKK.............",
    ".................KHHOGOOOabHHOOOGGGGGGGGGGOOHHaaaaKK.............",
    "..................KHHOGOOOabbHHOOOOGGGGOOOOHHaaaaKK..............",
    "...................KHHOGOOOObbHHHOOOOOOOOHHHaaaaKK...............",
    "....................KHHOGGOOOabbHHHHHHHHHHHaaaaKK................",
    "...................KJIHHOOGOOOabbbbHHHHHaaaaaaKK.................",
    "..................KJIIIHHHOGOOOabbbbaaaaaaaaaKK..................",
    "................KKJIIIOOHHHOGOOOabaaaaaaaaaaKK...................",
    "...............KTTTHHOOJJJHHOGOOOaaaaaaaaaKKK....................",
    "..............KHOTTTHHJJJHHHHOGOOHaaaaaaKKKK.....................",
    ".............KTTHOTTHHhJHHKKHHOOOHaaaaKKKK.......................",
    "............KTTTTHOOJHhHHK..KHHHHHaaKKKK.........................",
    "...........KHOTTTTHHOHhHK....KHHHaKKKK...........................",
    "..........KTTHOTTTJJHOhK......KKKKKK.............................",
    ".........KTTTTHOOJJHHHhK........KK...............................",
    "........KHOTTTTHHOHHhhK..........................................",
    ".......KTTHOTTTJJHOhhK...........................................",
    "..KKK.KTTTTHOOJJHHHhK............................................",
    ".KOOOKHOTTTTHHOHHhhK.............................................",
    "KHGOOOTHOTTTJJHOhhK..............................................",
    "KHOGOOOTHOOJJHHHhK...............................................",
    "KHHOGOOOOHHOHHhhK................................................",
    ".KHHOGGOOOJHOhhK.................................................",
    "..KHHOOGOOOHHhK..................................................",
    "..KhHHHOGOOOhK...................................................",
    "..KhhHHHOGOOHK...................................................",
    "...KhhhHHOOOHK...................................................",
    "....KhhhHHHHHK...................................................",
    ".....KKKKHHHK....................................................",
    ".........KKK....................................................."
  ] };
  const drop = { x: 44, y: 4, rows: [
    ".....b.....",
    "....bQb....",
    "...bQQQb...",
    "...bQQQb...",
    "..bQnnnQb..",
    "..bnnWnnQb.",
    ".bnnnWndcb.",
    ".bnnWnndcQb",
    "bQdnnddcbQb",
    ".bQdddcbQb.",
    "..bQbbbQQb.",
    "...bQQQbb..",
    "....bbb...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 60;
    const k=(t+32)%60;
    const a=k*Math.PI/30;
    function water(front){
      for(let i=0;i<60;i++){
        const theta=a-i*.054;
        if((Math.sin(theta)>0)!==front||k<7||k>50)continue;
        const u=23*Math.cos(theta),v=9*Math.sin(theta);
        const x=Math.round(33+u*.89-v*.45);
        const y=Math.round(26+v*.89+u*.45);
        const width=i<18?3:i<42?2:1;
        disc("c",x,y,width);
        disc("n",x,y-1,width-1);
      }
    }
    water(false);
    paint(oar);
    water(true);
    if(k<16)star(32,22,3,"W");
    if(k>37&&k<52){
      const age=k-38;
      paint(drop,Math.round(8*Math.sin(age/7)),Math.round(1.5*age));
    }
    return canvas;
  };
})();
return oarstaff_iso;
},
function(){
const caramelapple_iso = (() => {
  // お祭りのりんご飴　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", m: "#571e33", p: "#ff635d", h: "#512531",
    o: "#ff6b22", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const apple = { x: 0, y: 1, rows: [
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "...............KKKEEEEEEEEEEEEppppppMKKK...............",
    ".............KKEERRRRRRRRRRREEpppppppppMKK.............",
    "...........KKERRRRRRRRRRRRRRRRpppppppppppMKK...........",
    "..........KERRRRRPPPRRRRRRRRRRRRRRRRpppppppMK..........",
    ".........KERRRRPPPPPRRRRRRRRRRRRRRRRPFFFFppppK.........",
    "........KERRRPPPPPRRRRRRREMhhhMMMEPPERREPPPpppK........",
    ".......KRRRRPPPPRRRRRREEMMhhhhhMPPEEEEEREEpppppK.......",
    "......KRRRRPPPRRRRRREEEMMMMhhhMMMMEEEEEEREEpppppK......",
    ".....KERRRPPPRRRRRREEEEpppMMMMMMpppEEEEERREEpppppK.....",
    "....KERRRPPPRRRRRRREEEEEMMppppppEEEEEEERRRREEpppppK....",
    "...KERRRPPPRRRRRRRRREEEEEEEEEEEEEEEEERRRRRREEEppppmK...",
    "...KRRRPPPRRRRRRRRRRRREEEEEEEEEEEERRRRRRRRRREEEEEMMK...",
    "..KERRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMK..",
    "..KRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMK..",
    ".KERRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMmK.",
    ".KERRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMK.",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMmK",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMmK",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMmK",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMmK",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEFMMMmK",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEFppMmK",
    "KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEFpMMmK",
    ".KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEFpMMK.",
    ".KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEFppMmK.",
    ".KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEFppMmK.",
    ".KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEFMpMMmK.",
    "..KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEPPMmK..",
    "..KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMPMMmK..",
    "...KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMPPMmK...",
    "...KEEERRGRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEPPMmmK...",
    "....KEGGGGGGoooooRRRRRRRRRRRRRRRRRRRREEEEEEEEPPMMmK....",
    ".....KooooGGGoooooRRRRRRRRRRRRRRRRRREEEEEEEEPPMMmK.....",
    "......KEooooGGGGoooRGGRRRRRRRRRRRREEEEEEEEEPPMMmK......",
    ".......KEEoooGIIGGGGRRRRRRRRRRREEEEEEEEEEMMPMMmK.......",
    "........KEEooGGGIIIoooRRRRREEEEEEEEEEEEEMMMMMmK........",
    ".........KMEooGGGooooooooEEEEEEEEEEEEEMMMMMMmK.........",
    "..........KMEooGGGoooooooEEEEEEEEEEEEMMMMMmmK..........",
    "...........KKMooGGGGGoooGEEEEEEEEEMMMMMMMmKK...........",
    ".............KKMooGGGGGGGMMMMMMMMMMMMMmmKK.............",
    "...............KKKMMoooooMMMMMMMMMMmmKKK...............",
    "..................KKKKKOTIITTOJHKKKKK..................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITTOJHK......................",
    "......................KOTIITOOJHK......................",
    "......................KOTIITOOJHK......................",
    "......................KOTIITOOJHK......................",
    "......................KOTTTTOOJHK......................",
    "......................KJTTTTOOJHK......................",
    "......................KJOTTTTOHHK......................",
    ".......................KOOOOOJHK.......................",
    "........................KOOOOJK........................",
    ".........................KKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 7, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const a=t*Math.PI/27;
    paint(apple);
    const x=Math.round(14+5*Math.sin(a));
    const y=Math.round(14+2*Math.cos(a)-(x-14)*.4);
    disc("P",x,y,3);
    disc("W",x,y-1,2);
    line("W",x+1,y-3,x+4,y-3);
    line("W",x+1,y-2,x+3,y-2);
    line("F",x-3,y+4,x-2,y+4,2);
    if(t>=11&&t<46){
      const age=t-11,end=Math.min(56,42+Math.floor(age/2));
      for(let j=42+Math.max(0,age-19);j<=end;j++)line("E",27,j,28,j);
      disc("M",28,end,2);
      disc("R",28,end-1,2);
      dot(27,end-2,"F");
    }
    return canvas;
  };
})();
return caramelapple_iso;
},
function(){
const hovercraft_iso = (() => {
  // 小さなホバークラフト　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", a: "#202e63", T: "#ea9647",
    d: "#64ceff", J: "#aa5128"
  };
  const skirt = { x: 0, y: 19, rows: [
    "...............KKKKKKKKKKKKKK...............................",
    "...........KKKKSSSSSSSSSSSSSSKKKKK..........................",
    ".........KKSSSSSSSSSSSSSSSSSSSSSSSKKK.......................",
    ".......KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK....................",
    "......KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK..................",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK................",
    "....KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK..............",
    "...KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK............",
    "..KBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK...........",
    "..KBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK..........",
    "..KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.........",
    ".KBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK........",
    ".KBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.......",
    ".KDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK......",
    "KqDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    "KqDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK....",
    "KqDDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK...",
    "KqqDBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK..",
    ".KqDDBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK..",
    ".KqqDDBqBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK.",
    "..KqDDDqBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "..KqqDDDBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK.",
    "...KqqqDDBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBK",
    "....KqqDDDBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBK",
    "....KqqqDDDBBBqBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDK",
    ".....KqqqDDDDBqBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSqBSSSK",
    ".....KqKqqqDDDDBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBqBBBDK",
    "......KqKqqqDqDDDBBBBqBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDBBBDDK",
    ".......K.KqqqqDDDDDBBqBBBBBSSSSSSSSSSSSSSSSSSSSSSSBqBqDSDDqK",
    "..........KKqqqDDDDDDBBBBBBBqBSSSSSSSSSSSSSSSSBBBBBqqBDDDDqK",
    "............KqqqqDDDqDDDBBBBqBBBBBBBqBSSSBBBqBSSSBDBqBDDDqqK",
    "............KqKqqqqqDDDDDDDDBBBBBBBBqBBBBBBBqBBBBBqDDqDDqqK.",
    ".............KqKKqqqqqDDDDDqDDDDBBBDBBBBBBBDBBBBDqDDDqDqqqK.",
    "..............K..KKqqqqqqDqDDDDDDDDqDDDDDDDqDDDDDqDDDqqqqK..",
    "...................KqKqqqqqqqDDDDDqDDDDDDDqDDDDDDDqqqqqKK...",
    "....................KqKKKqqqqqqqqqqqDDDDDDqDDqqqqqqqqqK.....",
    ".....................K...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };
  const boat = { x: -1, y: -2, rows: [
    ".............KKKKK.........................................",
    "..........KKKKKKKKKKK......................................",
    ".........KKKKSSSSSKKKKK....................................",
    ".......KKKSSSSSSSSSSSKKKK..................................",
    "......KKKSSSSCCCSSSSSSDKKK.................................",
    ".....KKSSSCCCBBBBBBSSSSSDKK................................",
    "....KKSSSCBBBBBBBBBBBSSSSDKK...............................",
    "....KKSSCBBBBBBBBBBBBBBSSDDKK..............................",
    "...KKSSCBBBBKKKKKKKBBBBBSSDDKKK............................",
    "..KKSSCBBBKKKKKKKKKKKBBBBSSDDKKKKKKK.......................",
    "..KKSCBBBKKK.......KKKBBBSSDDKTKKPPPKK.....................",
    ".KKSSBBBKK...........KKBBBSSDDKPPPPPPPK....................",
    ".KKSSBBBKK...........KKBBBSSDDKPPPPPPPK....................",
    ".KKSBBBKK..........KKKKKBBBSDDDKPPPPPPKKK..................",
    "KKSSBBBKK.........KKKTTKBBBSSDDKPPPPRMTKKKK................",
    "KKSSBBKK.........KKYTTTTKBBSSDDKPPPPRMTTTKKKK..............",
    "KKSBBBKK........KKKJYYTTKBBBSDDDKPPPMMTTTTTKKKK............",
    "KKSBBBKK....KKKKCCKJJJYYKBBBSDDDKPPRMMTTTTTTTKKK...........",
    "KKSBBBKK..KKCCCCCCKHJJJJKBBBSDDDKPPRTTTTTTTTTYYKK..........",
    "KKSBBBKK.KCCCCCCCCKHHHJJKBBBSDDDKTTTTTTTTTTYYOOKK..........",
    "KKSBBBKKKCCCCCCCCCCKHHHHKBBBSDDDKTTTTTTTTYYOOOOKK..........",
    "KKSBBBKKCCCCCCCCCCCCKKHHKBBBSDDDKTTTTTTYYOOOOHHKK..........",
    "KKSBBBKCCCCCCCCCCCCCCCKKKBBBSDDDKYTTTYYOOOOHHHHKK..........",
    ".KKSBBKCCCCCCCCCCCCCCCWWKBBSDDDKJJYYYOOOOHHHHKKBK..........",
    ".KKSBBBKCCCCCCCCCCCCCBWKBBBSDDDKJJJTOOOHHHHKKdaBK..........",
    ".KKSBBBKCCCCCCCCCCCCCWWKBBBSDDDKHHJTOHHHHKKdCddaBKK........",
    "..KKSBBBKCCCCCCCCCCCCWKBBBSDDDKKHHHHHHHKKdddCddaBBCK.......",
    "..KKSBBBKCCCCCCCCCCCWWKBBBSDDDKdKKHHHKKddddddCddaBCCK......",
    "...KKSBBBKCCCCCCCCCCWKBBBSDDDKdddaKKKWaddddddCddaBBCCK.....",
    "....KKBBBBKKCCCCCCCKKBBBBDDDDKdddaaWWWaddddddCdddaBCCCK....",
    "....KKSBBBBBKKKKKKKBBBBBSDDDKddddaaaWWaaddddddCddaBBCCCK...",
    "....KWKSBBBBBBBBBBBBBBBSDDDKdddddaaaWWaaddddddCdddaBCCCK...",
    "....KBWKKSBBBBBBBBBBBSDDDDKdddddddaaWWaadddddddCddaBBCCCK..",
    ".....KWOOKSSBBBBBBBSSDDDDKaaddddddaaWWaadddddddCaaaaBCCCTK.",
    ".....KBWOOKKDSSSSSDDDDDKKWaaaaaaddaaWWBadddddaaaaaBBBBCCTK.",
    "......KBWOOTKKKDDDDDKKKWWWWWWaaaaaaaWWWaddaaaaaBBBBBCCCCCK.",
    ".......KBWOOOTTKKKKKCCBBBBBWWWWWaaaaWWWaaaaaBBBBBBCCCCCCCTK",
    "........KBWOOOTTTCCCCCCCCBBBBBWWWWaaWWWaaBBBBBBBCCCCCCCCTOK",
    ".........KBWWOOOTTTCCCCCCCCBBBBBBWWWWWWBBBBBBBCCCCCCCCCCTOK",
    "..........KBWWOOOOTTTCCCCCCCCCBBBBBBBWWBBBBCCCCCCCCCCCCTTOK",
    "...........KBBWWOOOOTTTCCCCCCCCWWBBBBBBBBCCCCCCCCCCCCCTTOOK",
    "............KKBBWWOOOOTTTTCCCCCWWWWWBBBCCCCCCCCCCCCCCTTOOWK",
    "..............KKBBWWOOOOOTTTTTWWWWWWWWCCCCCCCCCCCCCTTTOOOWK",
    "................KKBBWWOOOOOOTTTTWWWWWCCCCCCCCCCTTTTTOOOOWBK",
    "..................KKBBWWWOOOOOOOOTWWTTTTTTTTTTTTTOOOOOOWWK.",
    "....................KKBBBWWWWOOOOOOOOOOOOOOOOOOOOOOOOWWBBK.",
    "......................KKKBBBWWWWWOOOOOOOOOOOOOOOOOWWWWBKK..",
    ".........................KKKBBBBWWWWWWWWWWWWWWWWWWWBBBK....",
    "............................KKKKBBBBBBBBBBWBBBBBBBBKKK.....",
    "................................KKKKKKKKKKBKKKKKKKK........",
    "..........................................K................"
  ] };
  const rotor = { x: 7, y: 5, rows: [
    ".......KK...",
    "....KKKBBK..",
    "..KKBBCWBBK.",
    ".KBBCWWCCBBK",
    ".KCWWCCCCCBK",
    "KBBCCCCCCCBK",
    ".KBCCCCCCBBK",
    ".KBBCCCCCBBK",
    "..KBCCCCCBK.",
    "...KBCYYGBK.",
    "....KYYYYGK.",
    "...KYYYYGGOK",
    "...KGYYGGOOK",
    "...KGGGGOOHK",
    "....KOOOOHK.",
    ".....KHHHK..",
    "......KKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const pressure=.5+.5*Math.sin(t*Math.PI/24);
    const y=-Math.round(pressure*4);
    each(skirt,(x,v,c,i,j)=>{
      dot(x,v-3+Math.round((1-pressure)*(1-j/skirt.rows.length)*5),c);
    });
    paint(boat,0,y);
    for(let i=0;i<3;i++)turn(rotor,14,17,t*22.5+i*120,0,y,true);
    for(let i=0;i<4;i++){
      const age=(t+i*4)%16;
      const x=16-age;
      const v=45-Math.round(Math.sin(age*Math.PI/16)*(3+6*pressure));
      disc("d",x,v,3);
      disc("W",x-1,v-1,2);
    }
    return canvas;
  };
})();
return hovercraft_iso;
},
function(){
const bamboogrove_iso = (() => {
  // 竹林の木漏れ日　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const forest = { x: 0, y: 0, rows: [
    "............................KKKKK............................",
    ".........................KKKLLLLLKKK.................VVVV....",
    ".......................KKLLLLLLLLLLLKK.........VVVVVVNNNLV...",
    ".............VV.......KLLLVVVVVVVVVLLLK.......VNNNNNNNLLV....",
    "............VLNVV.....KLLVVVNNNNNVVVLLK......VNNNNNNLLNV.....",
    "..........KKKVLUNVV...KLLNNNNNNNNNNNLLK.....VNNNNNLLUNV......",
    "........KKLLLVNLUNNVV.KUULLLNNNNNLLLNVK.....VNNNLLUUNV.......",
    ".......KLLLLLLVNLUUNNVVUULLULLLLLUUNNVK....VNNNLUUUVVVV......",
    "......KLLLVVVVVVNLLUUNNVULLUUUUUUUUNNVK....VNNLUVVVNNV.......",
    "..VV..KLLVVNNNVVNNNLUUNNVLLUUUUUUUUNNVK.K.VNNVVVNNNNNNV......",
    ".VLUVVKLLNNNNNNNVNNNLUUUNVLUUUUUUUUNNVKKLKVVVNNNNNNNNNNV.....",
    ".VNLUUVVVLLNNNLLVNNNNLUUNVLUUUUUUUUNNVKKVVVUUUUUUUUUNNNNV....",
    "..VNLUUUNVVLLLLUVVNNNNLUUNVUUUUUUUUNNVKKLVLVVNNNNNNNUUNNNV...",
    "...VNLLUUUNVUVVVNVVNNNLUUNVUUUUUUUUNNVKKVLNVVVVNNNNNNNUNNV...",
    "...VNNNLUUUVVNNNNNNVVNNLUUVUUUUUUUUNNVKVVVVNNNNVVVNNNNNUUNV..",
    "....VNNNLVVNNNNNNNNNNVVNLUNVUUUUUUUNNVKVVVLLNNNLLLVVVNNNNUUV.",
    "....VNNVVNNNUUUUUUUNNNNVNLUVUUUUUUUNNVVVVUULLLLLNVVK.VVVVNNUV",
    ".....VVUUUUUNNNNNNNUUUUNVVUNVUUUUUUNNVVVUULLUUUUUNVK.....VVV.",
    "......VVVVNNNNNNNNNNNNNUUUVUVUUUUUUNVVVKUULLUUUUUNVK....VVVV.",
    "......KVNNVVVVNNNNNNNVVVVVNLNVUUUUUVVVKKUULLUUUUUNVVVVVVNNNUV",
    "......VNVNNLUVVVVVVVVNKUUVVNLVLLUUVVVVKKUULLUUUUUVNNNNNNNUUV.",
    ".....VNVVVNLUVVNLUUNVVKUUUUVLNVVVVVVVVKKUULLUUUUVNNNNNNUUNV..",
    "....VNNNNVVNLVNLUNNV..KNUUUUVLVUUVVVVVKKUULLUUUVNNNNNUUNNV...",
    "....VNNNNNNVVVLUNVV...KNUUUUUVUUVVVVVVKKUULLUUUVNNNUUNNNV....",
    "...VNNNUUUUUVLNVVVK...KUUUUUUUUVVVNVNVKKUULLUUVNNNUNNNNV.....",
    "..VNNUUNNNNNVVVUNVK...KUULLUUUUUVUUNNVKKUULLUUVNNUNNNNV......",
    ".VNNUNNNNNVVUUUUNVK...KUULLUUUUUUUUNNVKKUULLUVNNUNVNNV.......",
    ".VUUNNNNNVLUUUUUNVK...KUULLUUUUUUUUNNVKKUULLUVNNVVNVV........",
    "VUNNVVVVVLLUVVVVNVK...KUULLUUUUUUUUNNVKKLULLVNNVNNNNNV.......",
    ".VVV.VVVVVVVNNNNVVK...KUULLUUUUUUUUNNVKKVLLLVNVNNNNNNNVV.....",
    "....VLLLUUUUUUUUNVK...KUULLUUUUUUUUNNVKKUVVVVVNNNLLLNNNNVV...",
    ".....VNNLLLLUUUUUNV...KUULLUUUUUUUUNNVKKVVVVVVVVVVVULLLLNNV..",
    "......VVVVVVVVVVVVNV..KUULLUUUUUUUUNNVKVNNNNNNNNNLLVUUUULLLV.",
    "......KVNNNNNNUUVUVNV.KUULLUUUUUUUUNNVVNNNNNNNLLLUVNNNNVVVV..",
    "......VNUUUUUULVNUNVNVKUULLUUUUUUUUNNVNNNNNLLLUUVVVVVVV......",
    ".....VNUUUULLLVNNUNNVUVUULLUUUUUUUUNVNNNNLLUUUNVUNVK.........",
    ".....VUUULLNNVNNNUNNNVLVLLLUUUUUUUUVNNNLLUUVUNVUUNVK.........",
    "....VNUULNNNNVNNNUNNVNNLVLLUUUUUUUUVNNLUVVVNVVUUUNVK.........",
    "....VUULNNNNVUVNNUNNVVVVVVVLLLLLUUVNLVVVNNNNNNVVUNVK.........",
    "...VUULNNNNVUUVNNUNV..KUVVVVVVVVVVNVVNNNNNNNNNNNVNVK.........",
    "..VNULNNNNVUUUVNUNNV..KNUVVVVUUUVVVNNNNUUUUUUNNNNVVK.........",
    "..VULNNNVVLUUUVNUNV...KNUUUVVVUVVUUUUUUNNNNNNUUUNNNV.........",
    ".VULNNVVULLUUUUVUVK...KUUUUUVUUUVVVVNNNNNNNNNNNNUUUUVV.......",
    "VULNVVKUULLUUUUVUVK...KUULLUUUUUUUUNVVVVVNNNNNNNNNNNUUV......",
    "VLNV..KUULLUUUUUVVK...KUULLUUUUUUUUNNVKKUVVVVVVVVVVVVV.......",
    ".VV...KUULLUUUUUNVK...KUULLUUUUUUUUNNVKKUULLUUUUUNVK.........",
    "......KUULLUUUUUNVK...KUULLUUUUUUUUNNVKKLULLUUUUUNVK.........",
    "......KUULLUUUUUNVK...KUULLUUUUUUUUNNVKKVLLLUUUUUNVK.........",
    "......KLULLUUUUUNVK...KUULLUUUUUUUUNNVKKUVVLLLLUVVVK.........",
    "......KVLLLUUUUUNVK...KUULLUUUUUUUUNNVKKUUUVVVVVUNVK.........",
    "......KUVVLLLLUVVVK...KUULLUUUUUUUUNNVKKNUUUUUUUUNVK.........",
    "......KUUUVVVVVUNVK...KUULLUUUUUUUUNNVKKNUUUUUUNNVVK.........",
    "......KNUUUUUUUUNVK...KUULLUUUUUUUUNNVK.KUUUUUUNNVK..........",
    "......KNUUUUUUNNVVK...KUULLUUUUUUUUNNVK..KKKUUUKKK...........",
    ".......KUUUUUUNNVK....KLLLLUUUUUUUUNNVK.....KKK..............",
    "........KKKUUUKKK.....KVVLLUUUUUUUUNVVK......................",
    "...........KKK........KUUVVLLLLLUUVVNVK......................",
    "......................KUUUUVVVVVVVUNNVK......................",
    "......................KNUUUUUUUUUUUNVVK......................",
    "......................KNUUUUUUUUUNNVVVK......................",
    ".......................KKUUUUUUUUNNVKK.......................",
    ".........................KKKUUUUUKKK.........................",
    "............................KKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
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
    const t = frame % 72;
    const a=t*Math.PI/36;
    const drift=y=>(57-y)*.05*Math.sin(a+y*.045);
    each(forest,(x,y,c)=>dot(x+Math.round(drift(y)),y,c));
    for(let i=0;i<4;i++){
      const age=(t+i*18)%72;
      if(age>=40)continue;
      const y=age+7;
      const x=Math.round((i%2?49:31)-age*.49+drift(y));
      const size=1+Math.round(2*Math.sin(age*Math.PI/40));
      star(x,y,size,"Y","W");
    }
    return canvas;
  };
})();
return bamboogrove_iso;
},
function(){
const trumpet_iso = (() => {
  // 金のトランペット　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const tubes = { x: 1, y: 9, rows: [
    "..KKK......................................",
    ".KSSSK.....................................",
    "KSWSSKKK...................................",
    "KSWSSSOOKKK................................",
    "KSWSSSSSOOOKKK.............................",
    "KSWSSSSSSSOOOOKKK..........................",
    "KSWSSSAASSBYGOOOOKKK.......................",
    "KSSSSSSSSSBGYYYGOOOOKKKK...................",
    ".KSSSSBBBBBGGGGYYYGOOOOOKKK................",
    ".KSSSHBBBBOGGGGGGGYYYYGOOOOKKK.............",
    "..KKKKKHOOGYYYGGGGGGGGYYYGOOOOKKK..........",
    "......KGYYYGGGGOOGGGGGGGGYYYGOOOOKK........",
    ".....KGYGGGGGGGOOHOOOGGGGGGGYYYGOOOK.......",
    ".....KGYGGGGOOOOHHHHHHOOGGGGGGGYYGOOK......",
    "....KGYGGOOOOHHHHKKHHHHHHOOGGGGGGYGOOK.....",
    "....KGYGGOOHHHHKK..KKKKHHHHHOOGGGGYGOOK....",
    "...KHGYGOOHHKKK........KKKHHHHHOGGGYGOOK...",
    "...KHGGYGOOK..............KKKHHHHGGGYGOOK..",
    "...KHGGYGOOK.................KKKHHGGGYGOOK.",
    "....KHGYGYOHK...................KHHGGYGOOK.",
    "....KHGGYGYOOKKK.................KHHGYGOOHK",
    "....KHGGGYYYOOOOKKKK..............KHGYGOOHK",
    ".....KHGGGGYYYGOOOOOKKKK..........KHGYGOOHK",
    ".....KHHGGGGGGYYYYGOOOOOKKKKK.....KHGYGOOHK",
    "......KHHOGGGGGGGGYYYYGOOOOOOKKKK.KHGYGOOHK",
    ".......KHHHOOGGGGGGGGGYYYYYGOOOOOKOGYGGOOHK",
    "........KKHHHHOOOGGGGGGGGGYYYYYGOGYYGGGOOHK",
    "..........KKHHHHHHOOOGGGGGGGGGGYYYGGGGOOHK.",
    "............KKKHHHHHHHOOOOGGGGGGGGGGGOOHHK.",
    "...............KKKKHHHHHHHHOOOGGGGGOOOHHK..",
    "...................KKKKHHHHHHHHOOOOOHHHK...",
    ".......................KKKKKHHHHHHHHHKK....",
    "............................KKKKHHHKK......",
    "................................KKK........"
  ] };
  const valve = { x: 12, y: 2, rows: [
    "..KKKKK..",
    ".KWCCCWK.",
    "KWCCCCCWK",
    "KCCCCCCCK",
    "KCCCCCCCK",
    "KACCCCCBK",
    "KAAAAASBK",
    ".KAAAASK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBASSBK.",
    ".KBBSBBK.",
    "..KBBBK..",
    "...KBK...",
    "....K...."
  ] };
  const mouth = { x: 8, y: 10, rows: [
    ".....................................KK...........",
    "......KKKKK........................KKKKKK.........",
    ".....KHHHHHK......................KKKHHKKKK.......",
    "....KHYGGGYHKKKKKK...............KKGYYYYYKKK......",
    "....KHGGGGGHKHHHHHK.............KKGYYYFYYYYKK.....",
    "....KHGGGGGHHYGGGYHKKKKKK......KKGGYYFJJJJYYKK....",
    "....KHGIGGOHHGGGGGHKHHHHHK.....KKGYYFJJJHHJYKK....",
    "....KHGIGGOHHGGGGGHHYGGGYHK...KKGGYFJJJHHHHJYKK...",
    "....KHGIGGOHHGIGGOHHGGGGGHK...KKGYYFJJHHHHHHJYKK..",
    "...KKHGIGGOHHGIGGOHHGGGGGHK...KKGYYFJJHhhhHHHYKK..",
    ".KKOOHOOOOOHHGIGGOHHGIGGOHK..KKKGYFJJJhhhhhHHJKK..",
    "KGYYYYOOOOOHHGIGGOHHGIGGOHKKKKKGGYFJJHhhhhhHHHYKK.",
    "KGGGYHYYYYOHHOOOOOHHGIGGOHKKKOGGGYFJJHhhhhhhHHYKK.",
    "KGGGGHGIGGYYYYOOOOHHGIGGOKKOGGGGGYYJJHhhhhhhHHJKK.",
    "KHHGGHGIGGOHHGYYYYHHOOOKKOGGGFFGGYYJJHhhhhhhHHHYKK",
    "KHHHHHGIGGOHHGIGGOYYYYKOGFFFFGGGGYYJJHhhhhhhhHHYKK",
    ".KKHHHGIGGOHHGIGGOHHGIKFFGGGGGGGGYYJJHhhhhhhhHHJKK",
    "...KKHGGGGOHHGIGGOHHGIKOGGGGGGGGGYYJJHhhhhhhhHHJKK",
    "....KHGGGGOHHGIGGOHHGIKGGGGGGGGGGYYJJHhhhhhhhHHHKK",
    "....KHGGGOHHHGGGGOHHGKHGGGGGGGGGGYYJJJhhhhhhhHHHKK",
    "....KHGGGOHHHGGGGOHHGKHOOGGGGGGGGYYJJJHhhhhhhHHHKK",
    ".....KHHHHHKHGGGOHHHGKHHOOOGGGGGGGYYJJHhhhhhhHHHKK",
    "......KKKKKKHGGGOHHHGGKKHHOOOGGGGGYYJJHhhhhhhHHHKK",
    "............KHHHHHKHGGGOKKHHOOOGGGYYJJJHhhhhhHHHKK",
    ".............KKKKKKHGGGOHHKKHHOOOGGYYJJHhhhhhHHHKK",
    "...................KHHHHHKKKKKHOOGGYYJJHHhhhHOHHKK",
    "....................KKKKK...KKKKOGGYYJJJHHHHOHHJKK",
    "..............................KKKHGGYYJJHHHHOHHKK.",
    "................................KKGGGYJJJHHOHHHKK.",
    ".................................KKGGYYJJJOHHHJKK.",
    ".................................KKHGGYYJJJHHJKK..",
    "..................................KKHGGGYJJJJGKK..",
    "...................................KKHGGGGGGGHKK..",
    "....................................KKHGGGGGKKK...",
    ".....................................KKKKKKKKK....",
    "......................................KKKKKK......"
  ] };
  const sound = { x: -1, y: -8, rows: [
    ".O.....",
    "OYO....",
    ".OYO...",
    "..YOO..",
    "..OYO..",
    "...YOO.",
    "...YOO.",
    "...YOO.",
    "....YOO",
    "....YOO",
    "....YOO",
    "....YOO",
    "...YOO.",
    "...YOO.",
    "...YOO.",
    "..YOO..",
    "..YOO..",
    "...O..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 17, 1, 1);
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
    paint(tubes);
    for(let i=0;i<3;i++){
      const u=(t+36-i*10)%36;
      const depth=Math.min(1,u/3,Math.max(0,(12-u)/4));
      paint(valve,7*i,2*i+Math.round(5*depth));
    }
    paint(mouth);
    for(let i=0;i<2;i++){
      const age=(t+6*i)%12;
      if(age<10)paint(sound,54+Math.round(age*.7),28);
    }
    return canvas;
  };
})();
return trumpet_iso;
},
function(){
const miningnode_iso = (() => {
  // 採掘の手ごたえ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", l: "#cef58a", X: "#3bd7bf", z: "#9cffe7"
  };
  const meter = { x: -1, y: 0, rows: [
    "..........................KKKKKKKKK..........................",
    ".....................KKKKKHHHHHHHHHKKKKK.....................",
    "..................KKKHHHHHHHHHHHHLHHHHHHKKK..................",
    "................KKHHHHLLLLLLLLLLLLLLLLHHHHHKK................",
    "..............KKHHHGGGGLLLLLLLLLLLLLLLGGGGHHHKK..............",
    "............KKHHHGGGGGGLLLLLLLLLLLLLLLGGGGGGHHHKK............",
    "...........KHHHGGGGGGGGLLLLLLLLLLLLLLGGGGGGGGGHHHK...........",
    "..........KHHGGGGGGGGGGLLLLLLLLLLLLLLGGGGGGGGGGGHHK..........",
    "........KKHHGGGGGGGGGGGGLLLLLLLLLLLLLGGGGGGGGGGGGGHKK........",
    ".......KHHGGGGGGGGGGGGGGLLLLLLLLLLLLLGGGGGGGGGGGGGGHHK.......",
    "......KHHRGGGGGGGGGGGGGGHHHHHHHHHHHHHHGGGGGGGGGGGGGRHHK......",
    ".....KHHRRRGGGGGGGGGGHHHHHOOOOOOOOOHHHHHGGGGGGGGGGRRRHHK.....",
    "....KHHRRRRRGGGGGGHHHHOOOOOOOOOOOOOOOOOHHHHGGGGGGRRRRRHHK....",
    "...KHHRRRRRRGGGGGHHHOOOOOOKKKKKKKKKOOOOOOHHHHGGGRRRRRRRHHK...",
    "..KHHRRRRRRRRGGHHHOOOOKKKK.........KKKKOOOOHHGGRRRRRRRRRHHK..",
    "..KHRRRRRRRRRRHHOOOOKK.................KKOOOOHHRRRRRRRRRRHK..",
    ".KHRRRRRRRRRRHHOOOKK.....................KKOOOHHRRRRRRRRRHHK.",
    "KHHRRRRRRRRRHHOOKK.........................KKOOHHRRRRRRRRRHHK",
    "KHRRRRRRRRRHHOOK.............................KOOHHRRRRRRRRRHK",
    "KRRRRRRRRRHHOOK...............................KOOHHRRRRRRRRRK",
    "KOORRRRRRRHOOK.................................KOOHHRRRRRROOK",
    "KOOOORRRRHOOK...................................KOOHRRRROOOOK",
    ".KKOOORRHHOK.....................................KOHHRROOOKK.",
    "...KKOOOHOK.......................................KOHOOOKK...",
    ".....KOOOOK.......................................KOOOOK.....",
    "......KKOK.........................................KOKK......",
    "........K...........................................K........"
  ] };
  const rock = { x: -1, y: 27, rows: [
    ".....................KKKKKK..................................",
    "...................KKSSSSDDKKKKKKKKKKK.......................",
    ".................KKSSSSSSSSSSSSSDDDDDDKKKKKK.................",
    "...............KKDSSSSASSSSSSSSSSSSSSSSSDDDDK................",
    ".............KKDSSSSAAAASSSSSSSSSSSSSSSSSSSSDKK..............",
    "...........KKDDSSSAAAAAAASSSSSSSSSSSSSSSSSSSSBDK.............",
    ".........KKDDSSSAAAAAAAAAASSSSSSSSSSSSSSSSSSSSBDK............",
    ".......KKDDSSSAAAAAAAAAAAASSSSSSSSSSSSSBBBBBSSSSDKK..........",
    "......KDDDSSAAAAAAAAAAAAAAASSBBBBBBBBBBBBBBBBSSSSBDK.........",
    ".....KDDSSAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBSSSSSBDK........",
    ".....KDSAAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBSSSBBBBKK......",
    "....KDDBSAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBSBBBBBBDK.....",
    "....KDBBSSAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK....",
    "...KDDBSSSSAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK....",
    "...KDDBSSSSSAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBABBBDDK...",
    "...KDBSSSSSSSAAAASSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAABBBBDDK...",
    "..KDDBSSSSSSSSASSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBABBBBBBDDK...",
    "..KDBSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBAABBBBBBBBDDK..",
    ".KDDBSSSSSSSSBSSSSSSSSBBBBBBBBBBBBBBBBBBBBBAAABBBBBBBBBBDDK..",
    ".KDDSSSSSSSSSBBBSSSSSSBBBBBBBBBBBBBBBSBAAAABBBBBBBBBBBBBDDK..",
    "KDDBSSSSSSSSSBDBBSSSSSSBBBBBBBSSSSSSBBBBBBBBBBBBBBBBBBBDDDDK.",
    "KDDSSSSSSSSSBBDDDBSSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBDDDDDDK.",
    ".KDDSSSSSSSSBBBDDSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDK.",
    "..KDDDSSSSSSBBBDDDDSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDBDDDDDDK",
    "..KDDDDBSSSBBBBBDDDDDBSBBBBBBBBBBBBBBBBBBBBBBBBBBDDBBDDDDDDDK",
    "...KDDDDBBSBBBBBDDDDDDBSBBBBBBBBBBBBBBBBBBBBBBBBDBBDDDDDDDDK.",
    "....KDDDDDBBBBBBDDDDDDDSBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDKK..",
    ".....KDDDDDDBBBBBDDDDDDDSBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDK....",
    ".....KDDDDDDDDDDBDDDDDDDDBBBBBBBBBBBBBDDDDDDDDDDDDDDDDKK.....",
    "......KDDDDDDDDDDDDDDDDDDDBBBBBBBBDDDDDDDDDDDDDDDDDDKK.......",
    ".......KKDDDDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDDDDDDDDKK.........",
    ".........KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...........",
    "............KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...............",
    "................KKKKKKDDDDDDDDDDDDDDDDDDKKK..................",
    "......................KKKKKKKKDDDDDDKKKK.....................",
    "..............................KKKKKK........................."
  ] };
  const gem = { x: 14, y: 14, rows: [
    "...................K.............",
    ".................KKVK............",
    "................KVULVKK..........",
    "..............KKULLLLLVK.........",
    ".............KVULLLLLLLVK........",
    "............KVLLLLLLLLLLVKK......",
    "..........KKULLLLLLLLLLLLLVK.....",
    ".........KVLLLLLWLLLLLLLLLLVK....",
    ".......KKVLLLLWWLLLLLLLLLLLLVKK..",
    "......KVLLLLLWLLLLLLLLLLLLLLLLVK.",
    ".....KVLLLLLWLLLLLLLLLLLLLLLLlNVK",
    ".....KVUzzWWLLLLLLLLLLLLLLLllNNVK",
    "....KVUUzWzzzLLLLLLLLLLLLllNNNVK.",
    "....KVUzzWzzzLLLLLLLLLLllNNNNNVK.",
    "...KVUUzWzzzUULLLLLLLllNNNNNNNVK.",
    "...KVUzzWzzzUUUULLLllNNNNNNNNVK..",
    "...KVUzWzzzUUUUUUllNNNNNNNNNNVK..",
    "..KVUzzWzzzUUUUUlVNNNNNNNNNNNVK..",
    "..KVUzWzzzUUUUUUlNNNNNNNNNNNVK...",
    ".KVUzzWzzzUUUUUlVNNNNNNNNNNNVK...",
    ".KVUzzzzzUUUUUUlNNNNNNNNNNNVVK...",
    "KVUzzzzzzUUUUUlUNNNNNNNNNNNVK....",
    "KVXzzzzzUUUUUlUVNNNNNNNNNNNVK....",
    "KVXXVVVzUUUUUlUNNNNNNNNNNNVVK....",
    ".KVXXXXVVVVXlUUNNNNVVVVVVXVK.....",
    ".KVXXXXXXXXVVVVVVVVXXXXXXVVK.....",
    "..KVXXXXXXXXXXXXXXXXXXXVVVK......",
    "..KVXXXXXXXXXXXXXXXXXVVVKK.......",
    "..KVVXXXXXXXXXXXXXXXVVKK.........",
    "...KVXXXXXXXXXXXXXVVKK...........",
    "...KVVVXXXXXXXXXXVVK.............",
    "....KKVVVXXXXXXVVKK..............",
    "......KKVVVXXVVKK................",
    "........KKKVVKK..................",
    "...........KK...................."
  ] };
  const needle = { x: 22, y: 0, rows: [
    ".KKKKKKKKKKKKK.",
    "KMMMMMMMMMMMMMK",
    "KMRRRRRRRRRRRMK",
    ".KMRPRRRRRRRRK.",
    ".KMRPRRRRRRRMK.",
    "..KMRPRRRRRRK..",
    "..KMRPRRRRRMK..",
    "...KMRPRRRRK...",
    "...KMRPRRRMK...",
    "...KMMRRRRMK...",
    "....KMRRRMK....",
    "....KMMRRMK....",
    ".....KMRMK.....",
    ".....KMMMK.....",
    "......KMK......",
    "......KMK......",
    ".......K......."
  ] };
  const chip = { x: -6, y: -7, rows: [
    "....KK.......",
    "...KVVKKK....",
    "...KLUVVVKK..",
    "..KVLLUUVVVK.",
    "..KLWLUUUUVK.",
    ".KVLWLLUUUVK.",
    ".KVWLLLUUVVVK",
    "KVLWLLUUUVVVK",
    "KVLLUUUUVVVVK",
    "KVVUUUUUVVVK.",
    ".KVVUUUVVVK..",
    ".KVVVVUVVVK..",
    "..KKVVVVVK...",
    "....KKVVK....",
    "......KK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const t = frame % 60;
    const k=(t+28)%60;
    const a=k<18?-.84+k*.086:k<29?.71-(k-18)*.071:k<46?0:-.84*(k-46)/14;
    const crack=Math.max(0,Math.min(1,(k-28)/5,(55-k)/10));
    paint(meter);
    turn(needle,29,35,a*180/Math.PI,0,0,true);
    paint(rock);
    paint(gem,0,Math.round(2*crack));
    if(crack>0){
      for(let i=0;i<Math.round(14*crack);i++){
        const x=i<5?27+i:i<10?37-i:18+i;
        line("D",x,46+i,x+1,46+i);
      }
      const u=Math.max(0,Math.min(1,(k-28)/19));
      if(u<1)turn(chip,0,0,u*5*180/Math.PI,30+Math.round(18*u),39-Math.round(18*Math.sin(u*Math.PI)),true);
      if(k<37)star(28,42,3,"Y");
    }
    return canvas;
  };
})();
return miningnode_iso;
},
function(){
const shoppingreceipt_iso = (() => {
  // 購入明細　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", V: "#154336", N: "#206248",
    U: "#4db349", L: "#adec55", l: "#cef58a", X: "#3bd7bf",
    n: "#bcf4ff"
  };
  const machine = { x: -1, y: -1, rows: [
    "..............................................KKK............",
    "........................................KKKKKKDDDK...........",
    "..................................KKKKKKDDDDDbbbbDK..........",
    ".............................KKKKKDDDDDbbbbbccccbbDK.........",
    ".......................KKKKKKDDDbbbbbbcccccnnncccbbDK........",
    ".................KKKKKKDDDbbbbbbcccccnnnnnncccccccbbDKK......",
    "...........KKKKKKDDbbbbbbbcccccnnnnnnccccccccccccccbbDDK.....",
    "........KKKDDbbbbbbbccccccnnnnncccccccccccLLLLXcccccbbDDK....",
    ".......KDbbbbbccccccnnnnnncccccccccccccccLLLLXXUcccccbbDDK...",
    "......KDbbccccnnnnnncccccccKKKKccccccccccXLLXXXUccccccbbDDK..",
    ".....KDbbccnnncccccccKKKKKKKKKKKcccccccccXXXXUUVcccccccbbDDK.",
    ".....KbbccnccccKKKKKKKKKKKKKXXXKKKccccccccUUUVVcccccccbbaDDK.",
    "....KDbccncKKKKKKKKKKKKXXXXXKKKKKKKcccccccccccccccccbbaaaDDK.",
    "...KDbcnncccKKKKKKXXXXXKKKKKKKKKccccccccccccccccccbbbaaaaDDK.",
    "..KDbcnccccccKKXXXKKKKKKKKKccccccccccccccccccbbbbbbbaaaaaDDK.",
    "..KbcncccccccKKKKKKKKKcccccccccccccccccbbbbbbbbbbbaaaaaaaaDK.",
    ".KbcccccccccccKKKccccccccccccccccbbbbbbbbbbbbbbaaaaaaaaaaaDK.",
    "KDDbbccccccccccccccccccccccbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaDK.",
    "KDaaabbccccccccccccccbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaDDK",
    "KDaaaabbbbcccccbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaBBBBBBBaaaDDK",
    "KDabbaaabbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaBBBBBBBKKKKKBBaaDDK",
    ".KabbbbaabbbbbbbbbbbaaaaaaaaaaaaaaaaBBBBBBBKKKKKKKKKKKKBaaDDK",
    ".KabbbbbbaabbbaaaaaaaaaaaaaaaaBBBBBBBKKKKKKKKKKKKKKKKKKBaaDDK",
    ".KabbbbbbbbaaaaaaaaaaaaaBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKBaaaDK",
    ".KDbbbbbbbbaaaaaaaBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBaaaDK",
    ".KDbbbbbbbbaaaBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBaaaaDK",
    ".KDbbbbbbbbaaBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBaaaaaaaDK",
    ".KDbbbbbbbbaaBKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBaaaaaaaaaaaaDK.",
    ".KDbbbbbbbbaaBKKKKKKKKKKKKKKKKKKKBBBBBBBaaaaaaaaaaaaaaaaDDK..",
    "..KbbbbbbbbaaBKKKKKKKKKKKKKBBBBBBBaaaaaaaaaaaaaaaaaaaaDDKK...",
    "..KaabbbbbbaaBBKKKKKKBBBBBBBaaaaaaaaaaaaaaaaaaaaaaDDDDDK.....",
    "..KDaaabbbbaaaBBBBBBBBaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDKKK......",
    "..KDDDaaabbaaaaaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDKKKKKK.........",
    "...KDDDDaaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDKKKKKK...............",
    "....KKDDDDaaaaaaaaaaaaaDDDDDDDDDDDKKKKKK.....................",
    "......KKDDDDaaaaDDDDDDDDDDDDKKKKKK...........................",
    "........KKDDDDDDDDDDDDKKKKKK.................................",
    "..........KKDDDDKKKKKK.......................................",
    "............KKKK............................................."
  ] };
  const paper = { x: 13, y: 24, rows: [
    ".BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB.",
    "BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB",
    "BACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWSSSSSSSSSSSSSSSSSSSSSSSWWWWWWWCAB",
    "BACCWWWSSSSSSSSSSSSSSSSSSSSSSSWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWSSSSSSSSSSSSSSSSWWWWWWWWWWWWWWCAB",
    "BACCWWWSSSSSSSSSSSSSSSSWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWSSSSSSSSSSSSSSSSSSSSSSWWWWWWWWCAB",
    "BACCWWWSSSSSSSSSSSSSSSSSSSSSSWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAB",
    "BAWWWWWCWWWWWCWWWWWCWWWWWCWWWWWCWWWWWCAB",
    ".BBWWWWBBWWWWBBWWWWBBWWWWBBWWWWBBWWWWBB.",
    "..BWWWB.BWWWB.BWWWB.BWWWB.BWWWB.BWWWB...",
    "...BWB...BWB...BWB...BWB...BWB...BWB....",
    "....B.....B.....B.....B.....B.....B....."
  ] };
  const approval = { x: 29, y: 34, rows: [
    "..........................KKKKK..",
    ".........................KlllNNK.",
    "........................KllllUNVK",
    ".......................KlllLlUNVK",
    "......................KlllLlUUNVK",
    ".....................KlllLlUUNNVK",
    "....................KUllLlUUNNVVK",
    "....................KllLlUUNNVVVK",
    "...................KlllLlUNNVVVVK",
    "..................KlllLlUUNVVVVK.",
    ".................KlllLlUUNNVVVK..",
    "..KKKKK.........KlllLlUUNNVVVK...",
    ".KlllNNK.......KlllLlUUNNVVVK....",
    "KUlLllNNK.....KlllLlUUNNVVVVK....",
    "KUllLllNNK...KlllLlUUNNVVVVK.....",
    "KUUllLLlNNKKKUllLlUUNNVVVVK......",
    "KVUUlllLllNNKlllLUUNNVVVVK.......",
    "KVVUUlllLllNlllLlUNNVVVVK........",
    "KVVVUUlllLLlllLlUUNVVVVK.........",
    "KVVVVUUUlllLlLlUUNNVVVK..........",
    ".KVVVVUUUlllLlUUNNVVVK...........",
    "..KVVVVVUUlllUUNNVVVK............",
    "...KVVVVVUUUUUNNVVVVK............",
    "....KVVVVVUUUNNVVVVK.............",
    ".....KVVVVVVVVVVVVK..............",
    "......KKVVVVVVVVVK...............",
    "........KVVVVVVVK................",
    ".........KVVVVVK.................",
    "..........KKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k=(t+36)%60;
    const feed=Math.max(0,Math.min(1,(k-4)/20,(57-k)/10));
    paint(machine);
    each(paper,(x,y,c)=>{
      const v=y-Math.round((1-feed)*paper.rows.length);
      if(v>=25)dot(x,v-Math.round((x-30)/6),c);
    });
    if(k>24&&k<49){
      const n=Math.round(approval.rows[0].length*Math.min(1,(k-24)/9));
      each(approval,(x,y,c,i)=>{if(i<n)dot(x,y,c);});
    }
    if(k<24&&k%6<3)disc("L",43,8,2);
    return canvas;
  };
})();
return shoppingreceipt_iso;
}
]);
