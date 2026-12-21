window.pixelBatch("391-iso",[
function(){
const postman_iso = (() => {
  // 手紙の配達員　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", m: "#571e33",
    t: "#ffdab3", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const carrier = { x: -3, y: -4, rows: [
    "...............KKKKKKKKKKKK..................",
    "..........KKKKKbbbbbbbbbbbbKKKK..............",
    ".......KKKbcbbcccccccccccbbbbbbKKK...........",
    ".....KKbcbccccccccccccccccbbbbbbbbK..........",
    "....KbcbccccccccccccccccccbbbbbbbbbK.........",
    "...KbbcccccccccccccccccccbbbbbbbbbbbK........",
    "..KbbccccccccccccccccccbbbbbbbbbbbbbK........",
    ".KbbbccccccccccccccccbbYYYGGbbbbbbbbaK.......",
    "KbbbbbcccccccccccbbbbbYYYYYGObbbbbbaaaK......",
    "KbbbbbbbbbbbbbbbbbbbbbYYYYYYObaaaaaaaaK......",
    "KbbbbbbbbbbbbbbbbbbbbGYYYYGGOHaaaaaaaaK......",
    "KbbaaabbbbbbbbbbbbbbbGYYYGGGOHYYYGGaaaK......",
    "KbbaaaaaaaaabbbbbbaaaOGGGGGOOHGGGKKKaaKK.....",
    ".KbbGYYYaaaaaaaaaaaaaaGGGGOOHKKKBBBBBKKKKK...",
    "..KGGGGGYYYYYaaaaaYYYYOOOOOHHBBBSSSBBBBBBKK..",
    "...KGGGGGGGGGYYYYYGGGKKHHHHHSSSSBBBBBBBKKKKK.",
    "....KaaGGGGGGGGGGKKKBBSSSSSBBBBBBBBKKKKKKKKKK",
    "....KaaaaaaaaGGKKBBSSSBBBBBBBBBKKKKKKKKKKKKK.",
    "...KJKKKKaaaaaaaaKKKBBBBBKKKKKKKKKKKKKKKKK...",
    "...KJJOOHKKKKKKaaaaaaKKKKKKKKKKKKKKKKK.......",
    "...KJJOOHttttsHKKKKKKKKKKKKKKKttsKKssHK......",
    "...KJJJOtttttssHHHHtHHHttttttttsKKWKsHK......",
    "...KJJJJtttttssHHHHttHtKKKttttssKKKKsHK......",
    "...KJJJJttHstssHHHttttKKWWKttsssKBBKsHK......",
    "...KHJJstttHsssHHtttttKKWWKtsssssKKsHHK......",
    "....KJJJttssssHtttttttKKKKKsssssssssHHK......",
    "....KHJJsssssHHtttttttKBBBKssssssssHHHK......",
    ".....KHHHsssHHHttttPPPsKKKssssssHsHHHK.......",
    ".....KHHHHHHHHssssPPPPPssssHssHHsHHHHK.......",
    "......KHHHHHHssssssPPPssssssHHssHHHHK........",
    ".....KcKjHHHHHssssssssssssssssHHHHHK.........",
    ".....KccKKjHHHHsssssssssssssHHHHHHK..........",
    "....KcccccKjjjjjHsssssssssHHHHHHHKbK.........",
    "....KccccccKKKjjjjHHHHHHHHHHHHHKKbbaK........",
    "....KcccccccccKKKKKKKHHHHHHHKKKccbbaaK.......",
    "....KcccccccccbbbbbajKKKKKKKcccccbbbaK.......",
    "....KbcccccccbbbbbajjOIOOOjccccccbbbaaK......",
    "....KbbccccbbbbbbbjjOIOOOjWaacccccbbaaK......",
    "....KbbbbbbbbbbbbjOOIOOOjWcaacccccbbaaK......",
    ".....KbbbbbbbbbbjOIIOOObbccaGGccccbbaaK......",
    ".....KbbbbbbbbajOIOOOObbbbcaGGccccbbaaK......",
    "......KabbbbaajOIOOOjbbbbbcaacccccbbbaK......",
    "......KbaaaaajOIOOOjbbbbbbcaacccccbbbaK......",
    ".......KbaaaajOOOOjbbbbbbbcaacccccbbbK.......",
    ".......KbbbbbjOOOjbbbbbbbbbaGGcccbbbbK.......",
    "........KabbbbjjjbbbbbbbbbbaGGcbbbbbbK.......",
    ".........KabbbbbbbbbbbbbbbbaabbbbbbKKK.......",
    "..........KaaaaabbbbbbbbbbbbbbbbbaKDqK.......",
    "..........KKaaaaaaaabbbbbbbbbbaaaKBDqK.......",
    "..........KBKKaaaaaaaaaabbbbaaaKKSSBBK.......",
    "..........KDBBKKaaaaaaaaaaaaaKKBBBBSSBK......",
    "..........KDBBBBKKKKKKKKKKKKKBBBBBBBBBBK.....",
    "..........KDBBBBBBBBDqK..KqBBBBBBBBBBBBK.....",
    "..........KBBBBSSSSSBBK..KqqBBBBBBBBBBBqK....",
    "..........KBBBBBBBBBSSBK..KqqqBBBBBBBBqK.....",
    ".........KqBBBBBBBBBBBBBK..KqqqqqqBqqqqK.....",
    "..........KqBBBBBBBBBBBBK...KKqqqqqqqqK......",
    "..........KqqBBBBBBBBBBBqK....KKKKKKKK.......",
    "...........KqqqBBBBBBBBqK....................",
    "............KqqqqqqBqqqqK....................",
    ".............KKqqqqqqqqK.....................",
    "...............KKKKKKKK......................"
  ] };
  const satchel = { x: -4, y: 29, rows: [
    "...KKK......................",
    ".KKHjjKKK...................",
    "KHHHjOjjjKKK................",
    "KHHHjOTTTjjjKKK.............",
    "KHHHjOTTTTTTjjjKKKK.........",
    "KHHHjOOOOTTTTTTjjjjKKK......",
    "KHHHjOOOOOOOTTTTTTTjjjKKK...",
    "KHHHjOOOOOOOOOOTTTTTTTjjjKK.",
    "KHHHjHOOOOOOOOOOOOOTTTTTTjjK",
    "KHHHjHHHHOOOOOOOOOOOOOTTTOjK",
    "KHHHjHHHHHHHOOHOOOOOOOOOOOjK",
    "KHHHjJHHHHHHHHYHHHOOOOOOOOjK",
    "KHHHjJJJJHHHHHGYYYHOOOOOOOjK",
    "KHHHjJJJJJJJHHOGGGHHHHOOOOjK",
    "KHHHjJJOOJJJJHOJJOHHHHHHHOjK",
    "KHHHjJJJJOOOJJHGGOHHHHHHHHjK",
    "KHHHjjJJJJJJOOOHHHJJJJHHHHjK",
    "KHHHjjjjjJJJJJJOOOOJJJJJJHjK",
    "KHHHHHjjjjjjJJJJJJJOOJJJJJjK",
    ".KKHHHHHHjjjjjjJJJJJJJJJJJjK",
    "...KKKHHHHHHjjjjjjjJJJJJJJjK",
    "......KKKHHHHHHjjjjjjjJJJJjK",
    ".........KKKHHHHHHHjjjjjjJjK",
    "............KKKKHHHHHHjjjjjK",
    "................KKKHHHHHHjjK",
    "...................KKKHHHKK.",
    "......................KKK..."
  ] };
  const letter = { x: 2, y: 24, rows: [
    "........................K..",
    ".....................KKKAK.",
    ".................KKKKAAAACK",
    "..............KKKAAAAAWWWSK",
    "..........KKKKAAAAWWWWWWCSK",
    "......KKKKAAAAAWWWWWWWWCSSK",
    "...KKKAAAAAWWWWWWWWWWWSSWSK",
    ".KKAAAAWWWWWWWWWWWWWWCWWWSK",
    "KAAAWWWWWWWWWWWWWWWWCSWWWSK",
    "KACWWWWWWWWWWWWWWWWCSWWWWSK",
    "KASCCCWWWWWWWWWWWWCSWWWWWSK",
    "KASSSSCCWWWWWWWRWWSWWWWWWSK",
    "KASWWWSSCCWWWPPPRmAWWWWWWSK",
    "KASWWWWWSSCPPPPRRmWAWWWWWSK",
    "KASWWWWWWWSPPPPRRmWWAWWWWSK",
    "KASWWWWWWWARPPRRmMWWWAAWWSK",
    "KASWWWWWAAWRRRRmMMWWWWWAWSK",
    "KASWWWWAWWWmmmmMWWWWWWWWASK",
    "KASWWWWWWWWWWMMWWWWWWWSSSK.",
    "KASWWWAWWWWWWWWWWWSSSSKKK..",
    "KASWWAWWWWWWWWWSSSKKKK.....",
    "KASWAWWWWWWSSSSKKK.........",
    "KASWWWWSSSSKKKK............",
    "KASASSSKKKK................",
    ".KSSKKK....................",
    "..KK......................."
  ] };
  const hand = { x: 6, y: 38, rows: [
    ".........KKKK..",
    "....KKKKKttttK.",
    "...KtttttttttK.",
    "..KtttstttttK..",
    ".KtttstttttssK.",
    "KttttsttttsssHK",
    "KttttsssstsHHHK",
    "KsttttttsHHssHK",
    ".KssssssssssHK.",
    "..KsssssssHHK..",
    "...KHssHHHHK...",
    "....KKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 72;
    const k=(t+33)%72;
    const out=Math.min(1,Math.max(0,(k-17)/14),Math.max(0,(61-k)/12));
    const lift=Math.min(1,Math.max(0,(k-4)/11),Math.max(0,(69-k)/8));
    const x=Math.round(out*29),y=Math.round(5-19*lift+7*out);
    paint(carrier);
    const ux=13+x,uy=43+y;
    for(const w of [4,3])for(let j=0;j<=20;j++){
      const ax=Math.round(26+(ux-26)*j/20),ay=Math.round(33+(uy-33)*j/20);
      disc(w===4?"a":"b",ax,ay,w);
    }
    if(lift>0)paint(letter,x,y);
    paint(satchel);
    paint(hand,x-2,y+2);
    return canvas;
  };
})();
return postman_iso;
},
function(){
const pumpkinbat_iso = (() => {
  // かぼちゃコウモリ　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", h: "#9c6cfa", g: "#7241b1", V: "#154336",
    N: "#237942", U: "#4db349", T: "#ea9647", F: "#fff2ce",
    J: "#aa5128", f: "#49266a"
  };
  const left = { x: -5, y: 8, rows: [
    "....KK...............",
    "...KffKK.............",
    "...KffffKK...........",
    "..KfhfffffK..........",
    "..KfghfffffK.........",
    ".KffgfffffffKK.......",
    ".KffgfgfhfffffK......",
    "KffggfgfghfffffK.....",
    "KffggfggfghfffffK....",
    "KffggfgggfghffffK....",
    "KffggfggggfhfffffK...",
    "KffggfggggfghffffK...",
    "KffggfgggggfghffffK..",
    "KfgggfgggggfgghfffK..",
    "KfggggfgggggfghgffK..",
    ".KggfffgggggfgghgffK.",
    ".KffffffggggfggggffK.",
    ".KffffKKggggffgggfffK",
    ".KffffK.KgffffgggfffK",
    ".KfffK...KfffffggfffK",
    ".KffK....KffffffgfffK",
    ".KffK.....KfffKfffffK",
    ".KfK......KfKK.KfffK.",
    "..K........K....KffK.",
    ".................KfK.",
    "..................K.."
  ] };
  const right = { x: 35, y: 7, rows: [
    "...............KK......",
    "............KKKffK.....",
    "..........KKffffffK....",
    ".........KffffffffK....",
    "........KffffhfgfffK...",
    ".......KffffhgfgfffK...",
    "......KfffhhgfggfgffK..",
    "......KffhggfgggfggfK..",
    ".....KffhgggfgggfggffK.",
    "....KffghggfgggggfggfK.",
    "...KfffhgggfgggggfggfK.",
    "...KffhggggfgggggfggfK.",
    "..KffhgggggfgggggfggfK.",
    "..KffhggggfggggggfggfK.",
    "..KfhgggggfgggggfffgffK",
    "..KfggggggfgggggfKffffK",
    ".KffggggggffgggffKKfffK",
    ".KfgggggggfffgffK.KfffK",
    ".KfggggggfffffffK..KffK",
    "KfffgggggfKKfffK...KffK",
    "KfffffggffKKfffK....KfK",
    ".KfffffffK..KfK......K.",
    "..KKfffffK...K.........",
    "....KfffK..............",
    ".....KKfK..............",
    ".......K..............."
  ] };
  const pumpkin = { x: 2, y: -3, rows: [
    ".....................KK.......................",
    "..................KKKVVK......................",
    "................KKVVVVVVK.....................",
    "...............KVVVVVVVVVK....................",
    "..............KVVVVUUNNUVK....................",
    "..............KVVVNNNUUVVVK...................",
    ".............KVVVNUUUUVVVK....................",
    ".............KVVUNUUVVVKK.KKKKKKK.............",
    "............KVVUNUUVVHHHKKHHHHHHHKKK..........",
    ".............KVUUUUVVOOOHHGGGGGGGHHHKK........",
    "...........KKKVUUUUVVOOOHGGGGGGGGGHJHHK.......",
    ".........KKHHHGUUUUVVGOHGGGGGGGGGGOHOJHK......",
    "........KHHHOGGVVUUVVGHGGGGGGGGGGGGOHJJHK.....",
    ".......KHTTHGGVVVVVVVVVGGGGGGGGGGGGOOHJJHK....",
    "......KHTTHGGGVVVGGGVVVVGGGGYYYYYGGOOJHJJHK...",
    ".....KHTTHOGGVVTGGGGHGGJGGYYYYYYYYGGOOHJJHK...",
    "....KHTTTHGTTTGGGGGGGGJGGGYYYYYYYGGGOOJHJJHK..",
    "...KHTTTHOTTTGGGGGGGGGJGGYYYYYYYYGGGOOJHJJHK..",
    "..KHOTTTHTTTTGGGGGGHGJGGGGYYYYYGGGGGOOJKJJJHK.",
    "..KHOTTHOTTTTGGGGGHGGJGGGGGGGGGGGGGGOOKKHJJHK.",
    ".KHOTTTHOTTTTTGTGGHGGGJGGGGGGGGGGGGOOKKKHJJHK.",
    ".KHOTTTHOTTKTTGGGGHGGGJGGGGGGGGGGGGOKKKKHJJHHK",
    ".KHOTTTHOGGKKKGGGGHGGGJGGGGGGGGGGGGKKYKKHJJHHK",
    ".KHOTTTHOGGKKKKKGGHGGGGGGGGGGGGGGGKKYYKJHJJHHK",
    "KHOOOTHOOOGGKKKKKGHGGGGGGGGGGGGGGKKYYYKJHJJHHK",
    "KHOOOTHOOOGGKKYYKKKGGGGGGGGGGGGGKKYYYKKJHJJHHK",
    "KHOOOOHOOOOGKKKYYYKKKGOGGGGGGGGKKYYYYKKHHJJHHK",
    "KHOOOOHOOOOOKKKYYYYYKKKGGGGGGGKKYYYYYKJHHJHHHK",
    "KHOOOOHOOOOOOKKKYYYYYYKKGGGKGGGKKYYKKJJHHJHHHK",
    "KHOOOOHOOOOOOOKKYYYYYKKGGGGKKGGKKKKKJJJHHHHHHK",
    "KHOOOOHOOOOOOOKKKKYYKKKGGGKKKKGOKKOJJJKHHHHHK.",
    ".KHOOOOHOOOOOOOKKKKKKKOGGGKKKKOOOOOJJKKHHHHHK.",
    ".KHOOOOHOOOOOOOOOOKKKOOGGKKKKKKOOOJJKKHHHHHHK.",
    ".KHOOOOHOOOOOKOOOOHJOOOOGOOOOOKOOOKKKKHHHHHK..",
    ".KHJOOOHOOOOOOKKOOOHOKOOOOOOOKKKOKKKGKHHHHHK..",
    "..KHOOOHJOOOOOOKKKOKKKKOOOOOOKKKKKKGKKHHHHK...",
    "..KHJOOOHOOOOOOOKGGKKKKKOOOKKKKKKGGKKHHHHHK...",
    "...KHJJOHJOOOOOOKKKGGKKKKKKKKKKGGKKKKHHHHK....",
    "....KHJJJHJOOOOOOKKKKGGGKKKGGGGKKKKKHHHHK.....",
    ".....KHJJHJJJOOOOOKKKKKKGGGKKKKKKKKHHHHK......",
    "......KHJJHJJJJJJJJKKKKKKKKKKJJKKHHHHHK.......",
    ".......KHHHHJJJJJJJJJKKKKKKKHHHHHHHHKK........",
    "........KHHHHJJJJJJJJJHKKKHHHHHHHHHK..........",
    ".........KKHHHHHJJHHHHHHHHHHHHHHHHK...........",
    "...........KKKHHHHHHHHHHHHHHHHHHHK............",
    "..............KHHHHHHHHHHHKKKKKKK.............",
    "...............KKHHHHHHHKK....................",
    ".................KKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 19, 1, 1);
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
    const t = frame % 24;
    const a=t*Math.PI/12,y=Math.round(2*Math.sin(a));
    const flap=.51*Math.cos(a*3)*180/Math.PI;
    turn(left,12,24,flap,1,y,true);
    turn(right,37,24,-flap,-1,y,true);
    paint(pumpkin,0,y);
    const light=Math.sin(a*4)+.5*Math.sin(a*7);
    line(light<-.4?"O":"Y",24,35+y,32,34+y);
    if(light>.1)line("F",27,35+y,30,34+y);
    return canvas;
  };
})();
return pumpkinbat_iso;
},
function(){
const giraffe_iso = (() => {
  // 首を伸ばすキリン　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", h: "#512531", V: "#154336",
    U: "#4db349", L: "#adec55", T: "#ea9647", J: "#aa5128"
  };
  const body = { x: -2, y: 25, rows: [
    "............KKKKKKKKKK...................",
    "..........KKGGGGGGGGGGKKK................",
    "........KKGYYYYYYYGGGGGGGKKK.............",
    ".......KGYYYYYYYYYYYYYGGGGGGKK...........",
    "......KGGYYYJYYYYYYYYYYJJJGGGGKK.........",
    "......KGGYYJJJJYYYYYJJJJJJYGGGGOK........",
    "......KGGJJJJJJJYYYYYJJJJJJYYGGGOK.......",
    ".....KGGJJJJJJJJYYYYYJJJJJJYYYGGGGK......",
    "......KGGJJJJJJJYYYYYYJJJJJJYYGGGGOKK....",
    ".....HKGGJJJJJJGGYYYYYJJJJJJYYGGGGGOKK...",
    ".....HKGGGJJJJJGGGHHHYYJJJYYGGGGGGGGOKK..",
    "....HJKOGGJJJGGGGHHHHHHHGGGGGGGGGGGGOKK..",
    "....HJKOOGGGGGGGGHHHHHHHGGGGGGGGGGGGOOK..",
    "...HJHKHOGGGGGGGHHHHHHHHGGGGGGGGJJGGGOK..",
    "...HJHHKOOJJJGGHHHHHHHHHHGGGGGGJJJJJOOK..",
    "..HJHH.KHJJJJJGHHHHHHHHHHGGGGJJJJJJJJJK..",
    "..HHHH..KJJJJJGGHHHHHHHHHGGGJJJJJJJJJJK..",
    ".HHHH...KJJJJJOGHHHHHHHHGGGGGJJJJJJJJOK..",
    ".HHHH...KKJJJOOOOOHHHHGGGGGGGJJJJJJJJHK..",
    "HHHHH...KJKKHOOOOOOOOGGGGGGGGGJJJJJJOKK..",
    "HHHH....KJJJKHHOOOOOOOOOOOOOOOJJJOOOHKK..",
    "HHHH....KYJJJKKHHOOOOOOOOOOOOOOOOOHHKHHK.",
    ".HH.....KYYJHHHKKHHHOOOOOOOOOOOOHHKKHHHHK",
    "........KYHHHHHHHKKKHHHHHHOHHHHHKKHHHHHhK",
    "........KHHHHHHHHHKHKKKKKKKKKKKKHHHHHHDhK",
    "........KHHHHHHHHhKHHHDKYYJHHHJKHHHHHHhhK",
    "........KDHHHHHHDhKHHHDKYHHHHHHHKHHHHDhK.",
    "........KDHHHHHHhhKKKKKKHHHHHHHHHKHHHDK..",
    ".........KHHHHHDhK.....KHHHHHHHHhKKKKK...",
    "..........KHHHHDK......KDHHHHHHDhK.......",
    "...........KKKKK.......KDHHHHHHhhK.......",
    "........................KHHHHHDhK........",
    ".........................KHHHHDK.........",
    "..........................KKKKK.........."
  ] };
  const neck = { x: 17, y: 13, rows: [
    ".........KKKKKKKK...",
    ".KKKKKKKKHHHHHHHHK..",
    "KHHHHHGGGGGGGGGGHK..",
    "KJJJHHGGGGGGGGYGHK..",
    "KJJJJJJJGGGGGGYGHK..",
    "KHJJJJJJGGGGGGYGHK..",
    "KHJJJJJJGGGGGGYGHK..",
    "KHJJJJJGGGGGGGGYHK..",
    "KHJJJJJGGGGGHHHYGK..",
    "KHHJJJJGGHHHHHHYGK..",
    "KHHJJJJJGHHHHHHYGK..",
    "KHHJJJJJHHHHHHHYGK..",
    "KHJJJJJJHHHHHHHYGK..",
    "KHJJJJJJJHHHHHHYGK..",
    "KJJJJJJJJGHHHHGYGHK.",
    "KHJJJJJJJGHHHGGGYHK.",
    "KHHJJJJJGGGHGGGGYHK.",
    "KHHJJJJJGGJJGGGGYHK.",
    "KHJJJJJJJJJJJGGGYHK.",
    "KHJJJJJJJJJJJJGGYGK.",
    ".KKKHJJJJJJJJJJGYGHK",
    "...OHJJJJJJJJJJGYGHK",
    "..OHJJJJJJJJJJGGYGHK",
    "..OHJJJJJJJJJJGGYGHK",
    "...OHHHJJJGGGGGGJGHK",
    "....OOHHHGGGGGGJJJK.",
    "......OOHHGGGGGJJJK.",
    ".......OHHGGGGGJJJK.",
    "........OHHGGGGGJK..",
    "........OHHGGGHHHK..",
    ".........OHHHHOOO...",
    "..........OOOO......"
  ] };
  const head = { x: 13, y: -3, rows: [
    "............K.............K.............",
    "..........KKOKK.........KKOKK...........",
    ".........KTTTTOK.......KTTTTOK..........",
    "........KOTTTOOHK.....KOTTTOOHK.........",
    "........KOTTOOJHK.....KOTTOOJHK.........",
    "........KJOOOJJHKKKKKKKJOOOJJHK.........",
    ".KKKKKKK.KJJJJHKGGGGGGGHJJJHHK..........",
    "KOOOOOOOKKHGHOOYYJJJGGGGGGHHK..K........",
    "KOOOOOOOOKHOGOOJJJJJJJJGGGGGKKKHK.......",
    "KOOPPOOOOOYHGOOHJJJJJJJGGGGGGHHOOK......",
    ".KOOPPPPOOOHGOOHJJJJJJJGGGGGGGOOHK......",
    ".KOOPPPPPPOHGOOHYJJJJJGGGGGGGGOOHHK.....",
    ".KOOOPPPPPOHOOOHYJJJJJGGGGGGKKGOHK......",
    ".KOOOOPPPPPOHHHYYYJJYGGGGGGKKWKOJK......",
    "..KOOOPPPPPOOHYYYYKKKGGGGGGKKKKOOK......",
    "...KOOOPPPPOOYYYYKKWWKGGGGGKHHKOOK......",
    "....KOOOOHHHYYYYYKKWWKGGGsttttttttKK....",
    ".....KOOHHHHHGGGGKKKKKGtttttttttttttK...",
    ".....KGOHHHHHGGGGKHHHttttttttttttttttK..",
    ".....KGGHHHHHGGGGGKKttttttHHtttttHHtttK.",
    ".....KGGHHHHHGPPPPPttttttttHtttttHHtttsK",
    ".....KGGHHHHHPPPPPPtttttttttttttttttttsK",
    "......KGGHHHGGPPPPsttttttttttttttttHttsK",
    ".......KGGGGGGGGGGstttttttttttttttHttsHK",
    ".......KOOGGGGGGGGsstttttttttttHHHttssHK",
    "........KKOOOOOOOOHsstttttttHHHtttsssHK.",
    "..........KOOOOOOOHHsssttttttttsssssHK..",
    "...........KKJJJJJJHHsssssssssssssHHK...",
    ".............KKKJJJJHHHsssssssssHHHK....",
    "................KKKKKKHHHHHHHHHHHKK.....",
    "......................KKKKKKKKKKK......."
  ] };
  const twig = { x: 47, y: -2, rows: [
    ".....KKKKKKK..",
    "....KUUUUUUUK.",
    "...KUUULLLLUVK",
    "..KUULLUUUUUUK",
    ".KUULUUUUUUUUK",
    ".KUUUUUUVUUUVK",
    ".KVUUUUVUUUVVK",
    ".KVUUVVUUUVVK.",
    ".KVVVVVVVVVK..",
    "..KVVVVVVVK...",
    ".KHJHHKKKK....",
    "KHJHHHK.......",
    "KHHHHK........",
    "KHHHK.........",
    ".KKK.........."
  ] };
  const leaf = { x: 43, y: 4, rows: [
    ".......KKK....",
    "......KVVVKKK.",
    ".....KVVVVVVVK",
    "....KVVUUULUVK",
    "...KVVUUULUUVK",
    "..KVVUUULUUVVK",
    ".KVVUUULUUUVK.",
    "KVVUUUULUUVVK.",
    "KVUUUULUUUVVK.",
    "KVUUULUUUVVVK.",
    "KVVULUUVVVVK..",
    ".KVLUUVVVVK...",
    ".KVUVVVVKK....",
    ".KVVVVKK......",
    ".KVVKK........",
    "..KK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const t = frame % 72;
    const k=(t+25)%72;
    const reach=Math.min(1,Math.max(0,(k-9)/18),Math.max(0,(49-k)/14));
    const dy=Math.round(10-11*reach);
    paint(body);
    const h=neck.rows.length-dy;
    for(let j=0;j<h;j++){
      const row=neck.rows[Math.floor(j*neck.rows.length/h)];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(neck.x+i,neck.y+j+dy,row[i]);
    }
    paint(head,0,dy);
    paint(twig);
    if(k<32||k>=65)paint(leaf);
    else if(k<58)turn(leaf,46,15,.2*Math.sin(k*Math.PI/3)*180/Math.PI,0,dy+3,true);
    return canvas;
  };
})();
return giraffe_iso;
},
function(){
const greaves_iso = (() => {
  // 竜鱗のすね当て　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", Z: "#10959a", X: "#3bd7bf", J: "#aa5128",
    z: "#9cffe7", Q: "#0b5263"
  };
  const boot = { x: 2, y: 21, rows: [
    "....KKKK..............................................",
    "...KDDDDKKKKKKKK......................................",
    "...KDDDDDDDDDDDDKKKKKKKK..............................",
    "...KDDDDDDDDDDDDDDDDDDDDKKKK..........................",
    "...KDDDDDDDDDDZZZZZZZZZZZQQQK.........................",
    "..KZZZZZZZZZZZZZZZZZZZZZZZQQQK........................",
    "..KZZZZZZZZZZZZZZZZZZZZZZZZQQK........................",
    "..KZZZZZZZZZZZZZZZZZZZZZZZZQQQK.......................",
    "..KZZZZZZZZZZZZZZZZZZZZZZZZZQQQK......................",
    "..KZZZZZZZZZZZZZZZZZZZZZZZZZZQQQK.....................",
    "..KZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKK....................",
    "..KZZXXXXZZZZZZZZZZZZZZZZZZZZZQQQQKK..................",
    "..KQZXXXXXXXXXXZZZZZZZZZZZZZZZZZQQQQKKKKKKK...........",
    "..KQZXXXXXXQXXXXXXXZZZZZZZZZZZZZZZQQQDHHHHHK..........",
    ".KQQZXXXXXXXQXXXXXXXXZZZZZZZZZZZZDDHHHGGGGGHKKK.......",
    ".KQQZXXXXXXXQXXXXXXXXXZZZZZZZZZDDXHGYGGGGGGHDDDKK.....",
    ".KQQZXXXXXXXXQXXXXXXXXXXZZZZZZDZXHGYGGGGGGGHXXXDDK....",
    ".KQQZZZQQXXXXQXXXXXXXQQXXZZZZDZZHYYGGGGGHHHzXXXXXDK...",
    ".KQQZZZZZQQQXXQXXXXQQXXQXXXZZDZHYGGGGHHHzWWzzzXXXXDK..",
    ".KQQZZZZZZZZQQQXXQQXXXXQXXXXDZHYGGGGHzzzzzzzzzzXXXXDK.",
    ".KQQQQZZZZZZZZZQQQXXXXXXQXXXDHGYGGGHXXXXzzzzzzXXXXXDK.",
    ".KQQQQQQQZZZZZZZZZQQQZXXXQXXDHYGGGHXXXXXXXXXXXXXXXXZDK",
    "KDGYQQQQQQQQQZZZZZZZZQQQZQXQHGYGGHZZXXXXXXXXXXXXXXXZDK",
    "KDGGGYYQQQQQQQQQZZZZZZZZQQQZHYGGGHZZZZZXXXXXXXXXXXZZDK",
    "KDHHGGGGYQQQQQQQQQQZZZZZZZZHGYGGHZZZZZZZZZZXXXZZZZZQDK",
    "KDHHHHGGGGYYQQQQQQQQQQZZZZZHYGGGHZZZZZZZZZZZZZZZZZZQDK",
    ".KHHHHHHHGGGGYYQQQQQQQQQQZHGYGGHQQZZZZZZZZZZZZZZZZQDHK",
    "..KDHHHHHHHGGGGGYYQQQQQQQQHYGGGHQQQQQZZZZZZZZZZZQQDGHK",
    "...KDDDHHHHHHHGGGGYYYQQQQQHGGGHQDDQQQQQQQQQQQQQQQDGHDK",
    "....KKDDDDHHHHHHGGGGGYYQQQHGGGHQQQDDDQQQQQQQQQDDDHHHDK",
    "......KKKDDDDHHHHHHGGGGGYYQHHHQQQQQQQDDDDDDDDDGHHHHHDK",
    ".........KKKDDDHHHHHHHGGGGYYYQQQQQQQYYYYYYYGGGHHHHHDK.",
    "............KKKDDDHHHHHHGGGGGYYYYYYYGGGGGGGGHHHHHDKK..",
    "...............KKDDDDHHHHHHGGGGGGGGGGGGGGGHHHHHDKK....",
    ".................KKKDDDDHHHHHGGGGGGGHHHHHHHHHDKK......",
    "....................KKKDDDDHHHHHHHHHHHHHHHHDKK........",
    ".......................KKKDDDDDDDDDDDDDDDDKK..........",
    "..........................KKKDDDDDDDKKKKKK............",
    ".............................KKKKKKK.................."
  ] };
  const plate = { x: 3, y: 11, rows: [
    "...........KKKKK................",
    ".....KKKKKKDDDDDKKKKK...........",
    ".KKKKDDDDDDQQQQQQQQQQKKK........",
    "KQXXXZZZZZZZZZZQQQQQQQQQKKKK....",
    "KQXXXXXXXXZZZZZZZQQQQQQQQQQQKKK.",
    "KQXXXzzXXXXXXXZZZZQQQQQQQQQQQQDK",
    "KQQXXXzzzzzXXXXXZZZZQQQQQQQQQQDK",
    "KDQXXYXXzzzzzzzXXXXZZQQQQQQQQQDK",
    "KDQXYYGXXXzzzzzzzXXXXQQQQQQQQQDK",
    "KDQGYGGHXXXXzzzzzzXXXQQQQQQQQQDK",
    "KDQQGGOZXXDXXXXzzzzXXDQQQQQQQQDK",
    "KDDOQHQQZZXDXXDXXXzzXDQQQQQQQQDK",
    "KDDOGGOQQQQDZDXXXXXXXDQQDQQQQODK",
    ".KKDDOGGOOQQDQZZXXXXXDQDQQQOGDDK",
    "...KKDDDGGGOOOQQQZZXXDDQQQGGDDK.",
    ".....KKDDDDGGGOOOQQQZDXQOGDDKK..",
    ".......KKDDDDDGGOOOOQQOGGDDK....",
    ".........KKDDDDDGGGOOGGODKK.....",
    "...........KKKKDDDDGGODDK.......",
    "...............KKKKDDDKK........",
    "...................KKK.........."
  ] };
  const knee = { x: 0, y: -3, rows: [
    "................KKK........................",
    "..............KKDDDKK......................",
    "............KHDDOOODDKKK...................",
    "..........KKHHHHYYGOODDDKK.................",
    ".......KKKDOHHHHHGYYGOOODDKK...............",
    ".....KKDDOOYYHHOHHHGYYYGOOODKKK............",
    "...KKDOOYHHGGHHOGHHHQQGYYGOOODDKK..........",
    ".KKDOOYYHHHHHQHHOGGHHHQQGYHHHHOODKK........",
    "KDOOYYGGHHOHHHHHOGGYYHHHHHHHHHHOOODK.......",
    "KDYYGGGQQHHOOHHHHOGGYYYHHHHHOOHHGODK.......",
    "KDOGGYYGZHHOOOOHHOGGGYYYYYYYYGOHHODK.......",
    "KDOGYYYGGXHHOGGOOHOGGGYYYYYYYYGOHHDK.......",
    "KDOGYYYGGXHHHOGGGGGGGGGGYYYYYYYOHHHH.......",
    "KDDGYYYGGJXHHOOGGGGGGGGHHHHYYYYYOHHHHHH....",
    ".KDGYYGGOJXHHHOOGGGGGGGGHHMPPMHYYOOHHHHHH..",
    ".KDGGGGGOJZXHHHOOOGHGGGGGHMMMMGGGGGOOOHHHH.",
    ".KDOGGOOJZZZZHHHHOOGHHGGGHHHHHYYYYYYYYGOHH.",
    ".KDOOOOJJZZZZZZHHHOGGGHHGGHHHGGGGGGGGHGOHHH",
    ".KDOGJJJQQZZZZZZHHOOGGGHGGOOOOGGGGGGGGGOOHH",
    ".KDDDOGGGQQQQZZZZHHOGGHGGHHHOOOOOOOGGGGOOHH",
    "..KKDDDOGGGGQQQQZHHOGGHGGHHHHHHHOOOOOOHHHH.",
    "....KKDDDOGGGGQQQHHOOHGGOHHHHHHHHHHHHHHHH..",
    "......KKDDDOGGGGGHHOOOOOOHHHDHHHHHHHHHHH...",
    "........KKDDDOOGGGHHOOOOHHHDKK....HHHH.....",
    "..........KKKDDOOGHHHHOOHHHK...............",
    ".............KKDDOOHHHHHHHH................",
    "...............KKDDOOHHHHHH................",
    ".................KKDDKK.HH.................",
    "...................KK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const a=t*Math.PI/24, flex=(1-Math.cos(a))/2;
    paint(boot);
    for(let i=2;i>=0;i--){
      const overlap=Math.round((3-i)*flex);
      turn(plate,18,38,flex*(.22-i*.05)*180/Math.PI,i,7*i+overlap,true);
    }
    turn(knee,18,38,.27*flex*180/Math.PI,0,Math.round(4*flex),true);
    if(t>16&&t<28)star(28,21,2,"Y");
    return canvas;
  };
})();
return greaves_iso;
},
function(){
const ramune_iso = (() => {
  // 夏のラムネ瓶　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", Z: "#10959a", X: "#3bd7bf",
    d: "#64ceff", z: "#9cffe7", n: "#bcf4ff", Q: "#0b5263"
  };
  const soda = { x: 6, y: -7, rows: [
    "............KKKKKKKKKKKKK............",
    ".........KKKaaaaaaaaaaaaaKKK.........",
    ".......KKaaaddddddnddddddaaaKK.......",
    "......KaaddnnnWWWWWWWnnnnnddaaK......",
    ".....KaddnnWWWndddddddddnnnnddaK.....",
    "....KadnnWWnnddddddcddddddnnnndaK....",
    "....KadnnnnndddcccccccccdddnnndaK....",
    "...KaddnnnndddcccccccccccdddnnddaK...",
    "...KacdddnnndddcccccccccdddndddaaK...",
    "...KacdddddnnddddddcdddddddddddaaK...",
    "...KaccdddddddddddddddddddddddaaaK...",
    "...KaccdddddddddddddddddddddbbaaaK...",
    "...KacnddddddddddddddddddccbbbaaaK...",
    "...KabcndddddddbdddddbdccccbbbaaaK...",
    "...KabadnndddddbdddddbdccccbbbaaaK...",
    "....KabaddndnddbdddddbdccccbbbaaK....",
    "....KabbaadddnnbnddddbdccccbaaaaK....",
    ".....KabccaaaadbdddddbdaaaaaaaaK.....",
    "......KaacccccaaaaaaaaabbbbaaaK......",
    "......KQZaaaccccccccccbbbaaaZQK......",
    ".....KQZXWWnaaaaaaaaaaaaazzXCZQK.....",
    "...KKQZXXWWnnnnnnnnnnnnzzzzzXCZQKK...",
    "..KQZZXXWWnnnnnnnnnnnnnnzzzzzXCZZQK..",
    ".KQZZXXWnWnnnnnnnnnnnnnnzzzzzzCXZZQK.",
    "KQZZXXWnWnnnnnnnnnnnnnnnnzzzzzzCXZZQK",
    "KQZZXXWWnnnnnnnnnnnnnnnnnzzzzzzCXZZQK",
    "KQZZXXWWnnnnnnnnnnnnnnnnnzzzzzzXXZZQK",
    ".KQZZWWnnnnnnnnnnnnnnnnnzzzzzzXXZZQK.",
    "..KQZWWXnnnnnnnnnnnnnnnnzzzzzXXZZQK..",
    "...KQWXXnnnnnnnnnnnnnnnnzzzzzXXXQK...",
    "....KXZXXnnnnnnnnnnnnnnzzzzzXXXQK....",
    "...KZKXXXXnnnnnnnnnnnnnzzzzXXZXK.....",
    "....KZKQXXnnnnnnnnnnnnnzzzzXXXKZK....",
    ".....KZZQZXXXXXnnnnnnnXXXXXZQZZK.....",
    "......KKZZZXzzzXXXXXXXzzzXZZZKK......",
    "........KKZZZzzzzzzzzzzzXZZKK........",
    ".........KQZXZZZZZZZZZZZZZQK.........",
    ".........KQZWWzzzzzzzzzzXZQK.........",
    ".........KQZWWXXXXXXXXXzXZQK.........",
    "........KQZXXXXXXXXXXXXXXXZQK........",
    ".......KQXXzzzzzzzzzzzzzXXXXQK.......",
    "......KQZXzzzzzzzzzzzzzzzXXXZQK......",
    ".....KQZXXXzzzzzzzzzzzzzXXXXXZQK.....",
    "....KQZXXZZXXXXXXXXXXXXXXXZZXXZQK....",
    "...KQZXXzdZZnZXXXXXXXXXZZZZdzXXZQK...",
    "..KQZZXXddnndZZZZZZZZZZZddddzXXZZQK..",
    "..KQZZXXdnnddddddXzzzXddXddddXXZZQK..",
    "..KQZZXWWnndddddzzdddzzddXXddXXZZQK..",
    "..KQZZXWWnnddddXzdddddXXddXdddXZZQK..",
    "..KQZZXWWnndddXzdddddddXXdXdddXZZQK..",
    "..KQZZXWWdndddXzddddddddXddXddXZZQK..",
    "..KQZZXWWdddddzdddddddddXddXddXZZQK..",
    "..KQZZdWWdddddXdddddddddzddXdddZZQK..",
    "..KQZZddndddddXXdddddddzXddXdddZZQK..",
    "..KQZXddnddddddXXdddddXzddddXddXZQK..",
    "..KQZZXddnddddddXXdddzzdddddXdXZZQK..",
    "..KQZZXXdndddddddXzzzXddddddXXXZZQK..",
    "..KQZZZXXdddddddddddddddddddXXZZZQK..",
    "..KZXXZZZXXXdddddddddddddXXXZZZXXQK..",
    "..KZZXXZZZZZXXXXXXXXXXXXXZZZZZXQQQK..",
    "...KZXXXXZZCCCZZZZZZZZCCCCZZXQQQQK...",
    "....KKXXXXXXXZCCCCCCCCZZXXZZQQQKK....",
    "......KKXXXXXXXXXXXXXXXZZZZZQKK......",
    "........KKKXXXXXXXXXXXXZZZKKK........",
    "...........KKKKKKKKKKKKKKK..........."
  ] };
  const marble = { x: 17, y: 6, rows: [
    ".....bbbbb.....",
    "...bbzzzzXbb...",
    "..bzCCnnnzXXb..",
    ".bzCWWWWCCCXXb.",
    ".bCWWWWWCCCCXb.",
    "bzCWWWWCCCCCXZb",
    "bzznnCCCCCCCXZb",
    "bzznnCCCCCCzXZb",
    "bXzznCCCCCzCZQb",
    "bXXXnnCCCzCZZQb",
    ".bXXXXnnnXZZQb.",
    ".bZXXXXXXZZQQb.",
    "..bZZZZZZQQQb..",
    "...bbQQQQQbb...",
    ".....bbbbb....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 15, 1, 1);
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
    const t = frame % 72;
    const k=(t+22)%72;
    paint(soda);
    const fall=Math.max(0,Math.min(1,(k-8)/7,(66-k)/14));
    const y=Math.round(10*fall*fall-(k>=15&&k<22?3*Math.sin((k-15)*Math.PI/7):0));
    paint(marble,Math.round(2*Math.sin(k*Math.PI/12)*fall),y);
    if(k>=13&&k<56){
      for(let i=0;i<10;i++){
        const age=k-13-2*i;
        if(age<0||age>23)continue;
        const r=i%3?1:2;
        const x=24+Math.round((6-age*.16)*Math.sin(i*2+age*.22));
        const y=43-Math.round(1.5*age);
        disc("W",x,y,r);
        if(r>1)disc("X",x,y,1);
      }
    }
    return canvas;
  };
})();
return ramune_iso;
},
function(){
const caravan_iso = (() => {
  // 幌馬車　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", h: "#512531",
    V: "#154336", N: "#237942", U: "#4db349", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const canopy = { x: -1, y: -1, rows: [
    ".............KKKKKKKKK..............................",
    "...........KKIIIIIIIIIKKKK..........................",
    ".........KKIIIIIIIIIOOOOOOK.........................",
    ".......KKIIIIIIIIIOOOTOOOOOKK.......................",
    "......KIIIIFIIIIOOOTTOOOOOIIIKK.....................",
    ".....KIIIFIIIFIOOTTOIIIIIIIIIIIKKKK.................",
    "....KIIIFIIFIIOOTOIIIIIIIIIIIOOOOOOK................",
    "....KIIIIIFIOOOTIIFIIIIIIIIOOOTOOOOOKK..............",
    "...KIIIFIIIOOTTIFIIIFIIIIOOOTTOOOOOIIIKK............",
    "..KIIIIIIFOOTOIFIIFIIIFIOOTTOIIIIIIIIIIIKKKK........",
    "..KIIIIIIOOTIIIIIFIIFIIOOTOIIIIIIIIIIIOOOOOOK.......",
    ".KIIIIIIIOOTIIFIIIIFIOOOTIIFIIIIIIIIOOOTOOOOOK......",
    ".KIIIIIIOOTIIIIIFIIIOOTTIFIIIFIIIIOOOTTOOOOOIIKK....",
    "KIIIIIIIOOTIIIIIIIFOOTOIFIIFIIIFIOOTTOIIFFFFIIIIK...",
    "KIIIIIIOOTIIIIIIIIOOTIIIIIFIIFIIOOTOIIFFIIIIFFFIIK..",
    "KIIIIIIOOTIIIIIIIIOOTIIFIIIIFIOOOTIIFFIIITTTTIIIIIK.",
    "KIIIIIOOTIIIIIIIIOOTIIIIIFIIIOOTTIFFITTTTTTTTTOIIIK.",
    "KIIIIIOOTIIIIIIIIOOTIIIIIIIFOOTOIFIITTTTTTTTTTOTIIIK",
    "KIIIIIOOTIIIIIIIOOTIIIIIIIIOOTIIFIITTTTTHHTTTTOTTIIK",
    "KIIIIIOOTIIIIIIIOOTIIIIIIIIOOTIFITTTTTHHHHHHHTOTTIIK",
    "KIIIIIOOTIIIIIIOOTIIIIIIIIOOTIFITTTTHHHHHHHHHTOTTIIK",
    "KIIIIIOOTIIIIIIOOTIIIIIIIIOOTFITTTHHHHHjjjjHHOTTTIIK",
    "KIIIIIOOTIIIIIIOOTIIIIIIIOOTIFTFTHHHHHjjjjjHHOTTTIIK",
    "KIIIIIOOTIIIIIIOOTIIIIIIIOOTFITFTHHHHjjjjjjjHOHTTIIK",
    "KIIIIIOOTIIIIIIOOTIIIIIIOOTIFTTFHHHHHjjjjjjjHOHTTIIK",
    "KIIIIIOOTIIIIIIOOTIIIIIIOOTFITFTHHHHjjjjjjjjHHOTTIIK",
    "KTTIIIOOTIIIIIIOOTIIIIIIOOTFTTFTHHHjjjjjjjjjjHOTTTIK",
    "KIITTIOOTIIIIIIOOTIIIIIIOOTFTTFHHHHjjjjjjjjjjHHOTTIK",
    "KIIIITTOTIIIIIIOOTIIIIIIOOTFTTFHHHHjjjjjjjjjjHHOTTIK",
    "KIIIIIOTTTIIIIIOOTIIIIIIOOTFTTFHHHHjjjjjjjjjjHHTOTIK",
    "KIIIIIOOTITTIIIOOTIIIIIIOOTFTFTHHHjjjjjjjjjjjHHTOTIK",
    "KIIIIIIOIIIITTIOOTIIIIIIOOTFTFTHHHjjjjjjjjjjjHHHTTIK",
    ".KKKIIIIIIIIIITTOTIIIIIIOOTFTFTHHHjjjjjjjjjjjHHHTTIK",
    "....KKIIIIIIIIIOTTTIIIIIOOTFTTFHHHjjjjjjjjjjjHHHTTK.",
    "......KKIIIIIIIOOTITTIIIOOTFTTFHHHjjjjjjjjjjjHHHKK..",
    "........KKKIIIIIOIIIITTIOOTFTTTHHHjjjjjjjjjjjHHHK...",
    "...........KKIIIIIIIIIITTOTFTTHHHHjjjjjjjjjHHHHHK...",
    ".............KKIIIIIIIIIOOTFTTHHHjjjjjjjjHHHHHHHK...",
    "...............KKIIIIIIIOOTITTHHHjjjjjjHHHHHHHKK....",
    ".................KKKIIIIIOIITTHHHjjjjHHHHHHKKK......",
    "....................KKIIIIIITTHHHjjHHHHHKKK.........",
    "......................KKIIIITTHHHHHHHHKK............",
    "........................KKIIKKHHHHHKKK..............",
    "..........................KK.KHHKKK.................",
    "..............................KK...................."
  ] };
  const cargo = { x: -2, y: 16, rows: [
    "......KKKKK.......................................",
    "....KKUUUUNKK.....................................",
    "...KUUUUUUUNNK....................................",
    "..KUUUUUUUUUNNK.........................KKK.......",
    ".KTTUUUUUUUUNNNK......................KKTTTKK.....",
    "KTTTTTTUUUUUNNNVK...................KKTTTTTTTKK...",
    "KUTTTTTTTTUNNNNVK.................KKTTTTTTTTTTTKK.",
    "KNUUTTTTTTTTTNVVK................KIITTTTTTTTTHTIIK",
    "KNUUUUUTTTTTTTTVK................KJJIITTTTTTTHIOOK",
    "KNNNNNNNNNTTTTTTK................KJJHJIITTTIIHOOOK",
    ".KNNNNNNNNNVVTTK.................KJJHJJJIIIOOHOOOK",
    "..KNNNNNNVVVVVK..................KJJHJJGGGOOOHOOOK",
    "...KVVVVVVVVVK...................KJJHJJGGGOOOHOOOK",
    "....KKVVVVVKK....................KJJHJJJJTOOOHOOOK",
    "......KKKKK......................KJJHJJJJTOOOHOOOK",
    ".................................KhhHJJJJTOOOHOhhK",
    ".................................KhhhhJJJTOOOhhhhK",
    "..................................KKhhhhJTOhhhhKK.",
    "....................................KKhhhhhhhKK...",
    "......................................KKhhhKK.....",
    "........................................KKK......."
  ] };
  const wagon = { x: -1, y: 24, rows: [
    ".KK............................................................",
    "KTTKK..........................................................",
    "KHOTTKK........................................................",
    "KHOOOTDKK.........................................KK...........",
    "KHOOODBDTKKK....................................KKTTK..........",
    "KHOOODBDOTTTKK................................KKTTJHK..........",
    "KHHHODBDOOOOTTKK...........................KKKTTJJJHK..........",
    "KHOOHDBDOOOOOOTTKK........................KKTTJJJJJHK..........",
    "KHOOODDDOOOOOOOOTTKK....................KKTTJJJJJJJHK..........",
    "KHOOODDDHHOOOOOOOOTTKKK...............KKTTJJJJJJJJHHK..........",
    "KHJJODDDOOHHOOOOOOOOTTTKK...........KKTTJJJJJJJJHHOHK..........",
    "KHHHJDDDOOOOHHOOOOOOOOOTTKK.....K.KKTTJJJJJJJJHHOOJHKKK........",
    ".KKHHDDDOOOOOOHHOOOOOOOOOTDKK..KKKTTJJJJJJJJHHOOJJJHKJJKK......",
    "...KKHDHJJJOOOOOHHHOOOOOODBDTKKKTTJJJJJJJJHHOOJJJJHHKJJJJKK....",
    ".....KKHHHHJJOOOOOOHHOOOODBDOTTTJJJJJJJJHHOOJJJJHHHKHJJJJJJKK..",
    ".......KKHHHHJJOOOOOOHHOODBDOOOJJJJJJJHHOOJJJJHHHKKKHHHJJJJJJK.",
    ".........KKKHHHJJJOOOOOHHDDDOOOJJJJJHHOOJJJJHHHKK...KKHHHJJJJJK",
    "............KKHHHHJJOOOOODDDOOOJJJHHOOJJJJHHHKK.......KKHHHJJHK",
    "..............KKHHHHJJOOODDDHOOJHHOOJJJJHHHKKKK.........KKHHHHK",
    "................KKHHHHJJJDDDOHHHOOJJJJHHHKKOJJJKK.........KKKK.",
    "..................KKHHHHHDDDOOOOJJJJHHHKKHHJOOJJJKK............",
    "....................KKKHHHDJJOOJJJHHHKKKKHHHHJOOJJJKK..........",
    ".......................KKHHHHJJJHHHKK....KKHHHHJOOJJJK.........",
    ".........................KKHHHHHHKK........KKHHHHJOOJJK........",
    "...........................KKHHKK............KKHHHHJJHHK.......",
    ".............................KK................KKHHHHHK........",
    ".................................................KKHHK.........",
    "...................................................KK.........."
  ] };
  const rim = { x: -10, y: -11, rows: [
    "......KKKKKKKKK.......",
    ".....KTTTTTTTOHKK.....",
    "....KTTTHKKKKTOOHK....",
    "...KTTHKK....KKOOHK...",
    "..KTTHK........KOOHK..",
    ".KTTHK..........KOHK..",
    ".KTTHK..........KOOHK.",
    ".KTHK............KOHK.",
    "KTTHK............KOHK.",
    "KTTHK............KOOHK",
    "KTTHK............KOOHK",
    "KTTHK............KOOHK",
    "KTTHK............KOOHK",
    "KOTHK............KOOHK",
    ".KTHK............KOHK.",
    ".KTHK............KOHK.",
    ".KOTHK..........KOOHK.",
    "..KOHK..........KOHK..",
    "..KOOHK........KOOHK..",
    "...KOOHKK....KKOOHK...",
    "....KOOOHKKKKOOOHK....",
    ".....KKOOOOOOOHKK.....",
    ".......KKKKKKKK......."
  ] };
  const axle = { x: -3, y: -4, rows: [
    "...H...",
    ".HHGHH.",
    "HYYYGOH",
    "HYDDDOH",
    "HGDDDOH",
    "HGDDDJH",
    "HJOJJHH",
    ".HHHHH.",
    "...H..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24,y=Math.round(Math.sin(3*a));
    each(canopy,(x,v,c)=>dot(x+Math.round(Math.sin(3*a)*(28-v)/23),v+y,c));
    paint(cargo,0,y+Math.round(Math.cos(3*a)));
    paint(wagon,0,y);
    for(const [x,v] of [[9,36],[30,45]]){
      for(let i=0;i<6;i++){
        const u=a+i*Math.PI/3;
        const dx=Math.round(7*Math.cos(u)),dy=Math.round(8*Math.sin(u));
        line("H",x-1,v-1,x+dx-1,v+dy-1,2);
        line("T",x,v,x+dx,v+dy);
        if(i===0)disc("Y",x+dx,v+dy,1);
      }
      paint(rim,x,v);
      paint(axle,x,v);
    }
    return canvas;
  };
})();
return caravan_iso;
},
function(){
const tulip_iso = (() => {
  // 朝のチューリップ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    i: "#ffb198", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", F: "#fff2ce"
  };
  const stem = { x: -4, y: -1, rows: [
    "............................K.........................",
    "..........................KKMK........................",
    ".........................KMMMMK.......................",
    "........................KMMMRMMK......................",
    "......................KKMMRRRRMMK.....................",
    ".....................KMMMRRRRRRMMK....................",
    "....................KMMMRRRRRRRRMMK...................",
    "...................KMMRRRRRRRRRRMMMK..................",
    "..................KMMRRRRRREERRRRMMMK.................",
    "..................KMRRRRRREEEEEERRMMMK................",
    ".................KRRRRRRREEEEEEEEEEMMK................",
    "................KRRRRRRREEEEEEEEEEEMMMK...............",
    "...............KMMMEEEEMMMMMMMMMMMEEMMMK..............",
    "...............KMMMEEMMMMMMMMMMMMMMMMMMMK.............",
    "..............KMMMEEMMMMMMMMMMMMMMMMMMMMK.............",
    ".............KMMMEEMMMMMMMMMMMMMMMMMMMMMMK............",
    ".............KMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".............KMMMMMMMMMMMMMMMMMMMMMMMMMMK.............",
    "..............KMMMMMMMMMMMMMMMMMMMMMMMMMK.............",
    "..............KMMMMMMMMMMMMMMMMMMMMMMMMMK.............",
    "..............KMMMMMMMMMMMMMMMMMMMMMMMMMK.............",
    "..............KMMMMMMMMMMMMMMMMMMMMMMMMMK.............",
    "...............KMMMMMMMMMMMMMMMMMMMMMMMK..............",
    "...............KMMMMMMMMMMMMMMMMMMMMMMK.............K.",
    "...............KMMMMMMMMMMMMMMMMMMMMMK............KKVK",
    ".KK.............KMMMMMMMMMMMMMMMMMMMMK..........KKVVVK",
    "KVVKKK...........KKMMMMMMMMMMMMMMMMMK.........KKVVNVVK",
    "KVNVVVKKK..........KKMMMMMMMMMMMMMKK........KKVVNLNVK.",
    ".KNNUUVVVKKK.........KMMMMMMMMMMKK........KKVVVNLNVVK.",
    ".KVNNLUUVVVVKK........KKMMMMMMKK.........KVVVNULUNVVK.",
    "..KNNULLUUUVVVK........KKKMMKKNVK......KKVVVNULUNNVVK.",
    "..KVNNLLLLUUUVVK.......KVVKKUNNVK.....KVVVVNULUNNVVK..",
    "..KVNUULLLLUUUVVK.......KVULUNNVK....KVVVNULLUNNNVVK..",
    "...KVNULLLLLLUUVVKK.....KVULUNNVK...KVVVNULUUUNNNVVK..",
    "...KVNNULLLLLLLUVVVK....KVULUNNVK.KKVVNNULUUUNNNNVVK..",
    "....KVNUULLLLLLLUUVVK...KVULUNNVKKVVVNUULUUUNNNNVVK...",
    "....KVNNUUULLLLLLUUVVK..KVULUNNVKVVNNUULUUUNNNNNVVK...",
    ".....KVNNUUUULLLLLUUVVK.KULUUNNVVVNNUULUUUUNNNNNVVK...",
    ".....KVNNNUUUUULLLUUUVVKVULUUNNVVVNNUULUUUNNNNNVVVK...",
    ".....KVVNNUUUUUULLLUUVVKVULUNNVVVNNUULUUUNNNNNNVVK....",
    "......KVNNNUUUUUULLLUUVVVULUNNVVVNUULUUUUNNNNNVVVK....",
    "......KVVNNNUUUUUULLLUVVVULUNNVVNNULUUUUNNNNNVVVK.....",
    ".......KVNNNNUUUUUULLLUVVULUNNVVNUULUUUNNNNNVVVVK.....",
    ".......KVVNNNNUNUUUUULUVVLUUNNVNNULUUUNNNNNNVVVK......",
    "........KVVNNNNUNNNNUULUVVUUNVVNULUUUNNNNNNVVVVK......",
    "........KVVNNNNNUNNNNUULVVUNNVNULUUNNNNNNNVVVVK.......",
    ".........KVVNNNNNUUNNNUUUVUNVVNULUNNNNNNNVVVVK........",
    "..........KVVNNNNNNUUNNUUVVNVNULUNNNNNNVVVVKK.........",
    "...........KVVNNNNNNNNNNUUVVVULUNNNNNVVVVVK...........",
    "...........KVVVVNNNNNNNNNUVVNUNNNNNVVVVVKK............",
    "............KVVVVNNNNNNNNNNVUNNNNVVVVVKK..............",
    ".............KKVVVNNNNNNNNNVVNNVVVVVVK................",
    "...............KKVVVNNNNNNNNVVVVVVVKK.................",
    ".................KKVVVNNNNNNVVVVKKK...................",
    "...................KKVVVVVNNNVKK......................",
    ".....................KKKVVVVVVVK......................",
    "........................KKKKKKK......................."
  ] };
  const stamen = { x: 15, y: 5, rows: [
    "........YYY.......",
    ".......YFYYG......",
    ".YYY...YFYYG..YYY.",
    "YFYYG..YFYYG.YFYYG",
    "YFYYG..YFYGO.YFYYG",
    "YFYYGYYYYGGO.YFYYG",
    "YFYGYFYYGGO.YYYYGO",
    "GYGGYFYYGGGYFYYGGO",
    ".GGOYFYYGGGYFYYGO.",
    "...GYFYGOGGYFYYG..",
    "...GGYGGOGGYFYGO..",
    "....GGGOGG.GYGGO..",
    "....GGGGGGGGGGO...",
    ".....GGGGGGGG.....",
    ".....GGGGGGG......",
    "......GGGGGG......",
    "......GGGGG.......",
    ".......GGGG.......",
    ".......GGG........",
    "........G........."
  ] };
  const left = { x: 6, y: 1, rows: [
    "....K.................",
    "...KMK................",
    "...KEMKK..............",
    "...KEREMK.............",
    "..KMEPREMK............",
    "..KMEPPREEK...........",
    "..KEEPPPRREK..........",
    "..KERPPPPRREKK........",
    ".KMERPiPPPRREMK.......",
    ".KMERPiPPPPRREMK......",
    ".KMERRPiPPPPRREMK.....",
    ".KMERRPiPPPPRREEMK....",
    "KMMERRPiPPPPPRREEK....",
    "KMERRRPPiPPPPRRREMK...",
    "KMERRRPPPiPPPRRRREMK..",
    "KMERRRPPPPPPPRRRREMMK.",
    ".KERRRRPPPPPPPRRRREMK.",
    ".KMERRRRPPPPPPRRRREMMK",
    ".KMEERRRRPPPPRRRRREEMK",
    ".KMMEERRRRPRRRRRRREEMK",
    "..KMMEEERRRRRRRRREEEEK",
    "...KMEEEERRRRRRRREEEEK",
    "....KMEEEEERRRRRREEEMK",
    "....KMMMEEEEEEERREEMMK",
    ".....KMMMMEEEEEEEEMMMK",
    "......KMMMMMEEEEEMMMK.",
    ".......KKMMMMMEEMMMK..",
    ".........KKMMMMMMKK...",
    "...........KKKMMK.....",
    "..............KK......"
  ] };
  const right = { x: 18, y: -1, rows: [
    "..................K....",
    ".................KMK...",
    "................KMEK...",
    "...............KMEEMK..",
    "..............KMEREMK..",
    ".............KMEPREMK..",
    "...........KKMRPPREEK..",
    "..........KMERPiRREEMK.",
    ".........KMERPiPRREEMK.",
    "........KMRPPiPRRRREMK.",
    ".......KMRPPPiPRRRREMK.",
    "......KMRPPPiPRRRRREMMK",
    ".....KRRPPPiPPRRRRREEMK",
    "....KRRRPPPiPPRRRRREEMK",
    "....KRRRPPPiPPRRRRREEMK",
    "...KRRRRPPPiPPRRRREEEMK",
    "...KRRRRPPPPPRRRRREEMMK",
    "..KMRRRRPPPPPRRRREEEMK.",
    "..KERRRRRRPPPRRRREEMMK.",
    ".KMRRRRRRRRRRRRREEEMMK.",
    ".KMRRRRRRRRRRRRREEMMMK.",
    "KMEERRRRRRRRRRREEMMMK..",
    "KMEEERRRRRRRRREEEMMK...",
    "KEEEEEERRRRREEEEMMK....",
    "KEEEEEEERREEEEEMMK.....",
    ".KEEEEEEEEEEEMMMK......",
    ".KMMEEEEEEEEMMMK.......",
    ".KMMMEEEEEMMMKK........",
    ".KMMMMMEMMMMK..........",
    "..KKKKMMMMKK...........",
    "......KKKK............."
  ] };
  const front = { x: 12, y: 15, rows: [
    ".................MMM....",
    "...............EEEERPPPM",
    "....MMMMM....EEEEPPPEEEM",
    "MRRREMMMMMMEEEEPPRREEEM.",
    "MMRPPPRRREEEEPPRRREEEEM.",
    "MMRRPPPPPRRPPRRRRREEEMM.",
    "MMMRRPPPPPRRRRRRREEEEMM.",
    "MMMERRPPPPPRRRRREEEEMM..",
    ".MMMRRPPPPPPRRREEEEMMM..",
    "..MMERRPPPPRRREEEEMMM...",
    "..MMMEERPRRRREEEEMMM....",
    "...MMEEEEERREEEEMMMM....",
    "....MMEEEEEEEEEMMMM.....",
    "......MMMMEEEEMMMM......",
    "........MMMMMMMM........",
    "..........MMM..........."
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
    const t = frame % 72;
    const k=(t+33)%72;
    const bloom=start=>Math.min(1,Math.max(0,(k-start)/22),Math.max(0,(72-k)/16));
    paint(stem);
    const depth=Math.round(9*(1-bloom(8)));
    each(stamen,(x,y,c)=>{if(y+depth<=22)dot(x,y+depth,c);});
    turn(left,23,24,-.67*bloom(4)*180/Math.PI,0,0,true);
    turn(right,23,24,.63*bloom(12)*180/Math.PI,0,0,true);
    paint(front,0,Math.round(2*bloom(15)));
    return canvas;
  };
})();
return tulip_iso;
},
function(){
const thermometer_iso = (() => {
  // 温度の表示　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", F: "#fff2ce", J: "#aa5128"
  };
  const thermo = { x: -1, y: -3, rows: [
    ".............KKKKK............................",
    "..........KKKBBBBBKKK.........................",
    "........KKBBBBSSSSSSBKK.......................",
    ".......KBBBSSSSSSAAAAASKK.....................",
    "......KBBSSSSSAAACCCCCCCAKK...................",
    ".....KBBSSSSAAACCCCCCCCCCCAK..................",
    ".....KBSSSSAAACWWWWWWWCCCCCAK.................",
    "....KBBSSSAACCWWWWWWWWWCCCCCCK................",
    "....KBSSSSAACWWWWWWWWWWWCCCCCK................",
    "...KBBSSSAACWWWWWWWSSSWWWCCCCCK.............K.",
    "...KBSSSSAAWWWWWWSSCCCSSWWCCCCK..........KKKSK",
    "...KBSSSAACWWWWWWSCCCCCSWWCCCCCK......KKKAAASK",
    "...KBSSSAACWWWWWSCCCCCCCSWCCAACK....KKAAASSSSK",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK...KAASSSSSSBK",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..KSSSSSSBBBK.",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..KSSSBBBBBK..",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK.KBSBBBBKKK...",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK.KBBBKKK......",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK.KBKK.KKK.....",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..K.KKAASK....",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK...KAASSSK....",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..KSSSSSSK....",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..KSSSBBBK....",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK.KBSBBBBK...K.",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK.KBBBKKK.KKKSK",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK.KBKK.KKKAAASK",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..K.KKAAASSSSK",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK...KAASSSSSSBK",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..KSSSSSSBBBK.",
    "...KBSSSACCWWWWWSCWCCCCCSWCCAACK..KSSSBBBBBK..",
    "...KBSSSACCWWWWAACCCCCCCSWCCAACK.KBSBBBBKKK...",
    "...KBSSSACCWWACCCCWWWCCCCCCCAACK.KBBBKKK......",
    "...KBSSSACCAACWWWWWWWWWWWCCCAACK.KBKK.KKK.....",
    "...KBSSSACACWWWWWWWWWWWWWWWCCCCK..K.KKAASK....",
    "..KBBSSSAACWWWWWWRRRRRRRWWWWCCCK...KAASSSK....",
    "..KBSSSSAAWWWWWRPPPPPPRRRRWWWCCK..KSSSSSSK....",
    ".KBBSSSAAWWWWWPPPPPPPPRRRRRWWWCCK.KSSSBBBK....",
    ".KBSSSSACWWWWRPPWWWPPPRRRRREWWCCCKBSBBBBK.....",
    "KBBSSSAAWWWWWPPWWWWPPPRRRRRRWWWCCKBBBKKK......",
    "KBSSSSACWWWWPPWWWWWPPPRRRRRREWWCCKBKK.........",
    "KBSSSAACWWWMPPWWWWPPPRRRRRRREMWCCCK...........",
    "KBSSSAAWWWWRPPWWWPPPPRRRRRRREMWWCCK...........",
    "KBSSSAAWWWWRRPPPPPPRRRRRRRRREMWWCCK...........",
    "KBSSSAAWWWWRRRRRRRRRRRRRRRREEMWWCCK...........",
    "KBSSSAAWWWWRRRRRRRRRRRRRRREEEMWWCCK...........",
    "KBSSSAAWWWWRRRRRRRRRRRRRRRERMMWWCCK...........",
    "KBSSSAACWWWMRRRRRRRRRRRRREREMMWCCCK...........",
    ".KSSSAACWWWMRRRRRRRRRRRREERMMMWCCCK...........",
    ".KBSSAAAWWWMMRRRRRRRRREEERMMMMWCCAK...........",
    "..KSSSAACWWWMEERRRRREEEEMMMMMWCCCK............",
    "..KBSSAAAWWWWMEEEEEEEEEMMMMMWWCCAK............",
    "...KSSSAAAWWWMMMMEEEMMMMMMMMWCCAK.............",
    "....KSSAAACWWWWMMMMMMMMMMMWWCCCAK.............",
    ".....KSSAAACWWWWMMMMMMMMMWWCCCAK..............",
    "......KSSAAAACWWWWWWMWWWWCCCAAK...............",
    ".......KSSAAAACCCCWWWCCCCCCAAK................",
    "........KKSAAAAAACCCCCCCAAAAK.................",
    "..........KKSAAAAAAAAAAAAAKK..................",
    "............KKSAAAAAAAAAKK....................",
    "..............KKKKKKKKKK......................"
  ] };
  const sun = { x: 34, y: -2, rows: [
    "............KKK............",
    "...........KOGOK...........",
    "...........KGGGK...........",
    "....KKK....KGGGK....KKK....",
    "...KOGOK...KGGGK...KOGOK...",
    "...KGGGOKKKGGGGGKKKOGGGK...",
    "...KOGGGGYYYYYYGGGGGGGOK...",
    "....KOGYYYYYYYYGGGGGGOK....",
    ".....KGYYFFFFYYGGGGGOK.....",
    ".....KYYFFFFFYYGGGGGGK.....",
    "....KGYYFFFFYYYGGGGGGOK....",
    ".KKKKGYYYYYYYYGGGGGGGOKKKK.",
    "KOGGGGGYYYYYGGGGGGGGOOGGGOK",
    "KGGGGGGGGGGGGGGGGGGGOOGGGGK",
    "KOGGGGGGGGGGGGGGGGGOOJGGGOK",
    ".KKKKGGGGGGGGGGGGGOOOJKKKK.",
    "....KGGGGGGGGGGGGOOOJJK....",
    ".....KGGGGGGGGGGOOOJJK.....",
    ".....KOGGGGGGGOOOOJJJK.....",
    "....KOGOOOOOOOOOJJJJGOK....",
    "...KOGGGJOOOOJJJJJJGGGOK...",
    "...KGGGOKKKJJJJJKKKOGGGK...",
    "...KOGOK...KGGGK...KOGOK...",
    "....KKK....KGGGK....KKK....",
    "...........KGGGK...........",
    "...........KOGOK...........",
    "............KKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const phase=t*Math.PI/30,heat=(1+Math.cos(phase))/2;
    paint(thermo);
    const level=28-Math.round(18*heat);
    for(let y=level;y<=36;y++){
      if(y<32)line("M",17,y,21,y);
      line("R",17,y,20,y);
      if(y<35)dot(18,y,"P");
    }
    disc("R",19,level,2);
    if(heat>.55){
      turn(sun,47,11,phase*180/Math.PI,0,-Math.round(2*heat),true);
      if(heat>.88)star(44,5,2,"W");
    }
    return canvas;
  };
})();
return thermometer_iso;
},
function(){
const shieldcheck_iso = (() => {
  // 保護の確認　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", X: "#3bd7bf", d: "#64ceff",
    z: "#9cffe7", n: "#bcf4ff", Q: "#0b5263"
  };
  const shield = { x: -6, y: -6, rows: [
    "..........................KKK..............................",
    "........................KKaaaKKK...........................",
    "......................KKaaaabbbaKK.........................",
    ".....................KaaaabbbbbbbbKKKK.....................",
    ".....................KaabbbbbbbaaabbabKKKKKKKKKKKKK........",
    "...................KKaaabbbbbaaaaaaaabbbabaaabaaaaaKKKK....",
    "..................KaaaabbbbaaaabbbaaaaababbbbbbbbbbbbabKK..",
    ".................KaaabbbbbbaabbnddbbbbaaaaababbbabbbbbbbbK.",
    "................KKaabbbbbbabbnnWcddbdbbbbbaaaaaaaaaaaaaabaK",
    "..............KKaaaabbbbaaannWWncccdcddbbbbbbbaabbaabbaaaaK",
    ".............KaaaabbbbbaabbWWnnncccccccdcdbbdbbbdbbbdbbbbaK",
    "............KKaabbbbbbbbbnnnnnnncccccccccccdcdddcdddcdddbaK",
    "..........KKaaaabbbbbaannnWnnnnaaacccccccccccccccccccccdbaK",
    "........KKaaaabbbbbaabbnWWnnnaaabaaaaacccccccccccccccccdbK.",
    "......KKaaaabbbbbbbbbnnWnnnaaaacbbbabaaaaacccccccccccccdbK.",
    "....KKaaaabbbbbbbaannnWnnnnaaddcbbbbbbbabaaaaaccaccccccdaK.",
    "..KKaaaabbbbbbbabbbnWWnnnnadddncbbbbbbbbbbbabaaaaaaccccbaK.",
    ".KaaaabbbbbbbaabnnnWnnnnaaadddncbbbbbbbbbbbbbbbabaacccdbaK.",
    "KaaabbbbbbbabbbnnWWnnnnaadddddncbbbbbbbbbbbbbbbbbaacccdbaK.",
    "KaabbbbbbaabbbnWWnnnnnadddddddncbbbbbbbbbbbbbbbbbaacccdbaK.",
    "KaabbbbaabbnnWWnnnnnaaadddddccncbbbbbbbbbbbbbbbbbaccccdbaK.",
    "KaabbbabbbbWWnnnnnnaaddddddcccncbbbbbbbbbbbbbbbbaaccccdbaK.",
    "KaabbbabbnWnnnnnnnadddddddccccncbbbbbbbbbbbbbbbbaaccccdbaK.",
    ".KabbbabbnnnnnnaaaadddddccccccncbbbbbbbbbbbbbbbbaacccndbaK.",
    ".KaabbabbnnnnnnaaddddddcccccccncbbbbbbbbbbbbbbbbaacccnbbK..",
    ".KaabbabbnnnnaaddddddddcccccccncbbbbbbbbbbbbbbbbaaccncbaK..",
    ".KaaabbabnnnnaaddddddcccccccccncbbbbbbbbbbbbbbbbaaccndbaK..",
    ".KaaaaaabdnnnaacdddcccccccccccncbbbbbbbbbbbbbbbbacccndbaK..",
    ".KaaaaaabdnnnnacdddcccccccccccccbbbbbbbbbbbbbbbaacccndbaK..",
    ".KaaaaaabdnnnnaadcccccccccccccccbbbbbbbbbbbbbbbaaccccdbaK..",
    ".KaaaaaabbnnnnaaccccccccccccccccbbbbbbbbbbbbbbbaaccncbbK...",
    ".KaaaaaabbnnndaaccccccccccccccccbbbbbbbbbbbbbbbaaccndbaK...",
    "..KaaaaabbnnndaaccccccccccccccccbbbbbbbbbbbbbbaacccnbbK....",
    "..KaaaaabbnnndaaccccccccccccccccbbbbbbbbbbbbbbaaccncbaK....",
    "..KaaaaabbnnnddaccccccccccccccccbbbbbbbbbbbbbaaaccndbaK....",
    "..KaaaaabbnnnddaccccccccccccccccbbbbbbbbbbbbaaaccncbaK.....",
    "..KaaaaaabdnnddaccccccccccccccccbbbbbbbbbbbbaaacncdbaK.....",
    "..KaaaaaabdndddaacccccccccccccccbbbbbbbbbbbbaaccndbbK......",
    "..KaaaaaabdndddaacccccccccccccccbbbbbbbbbbbaaacccdbaK......",
    "...KaaaaabdnddddacccccccccccccccbbbbbbbbbbaaaccndbbaK......",
    "...KaaaaabbdddddacccccccccccccccbbbbbbbbbbaaccncbbaK.......",
    "...KaaaaabbbddddabccccccccccccccbbbbbbbbbaaacncdbaaK.......",
    "....KaaaaabbdddddaccccccccccccccbbbbbbbbaaaccndbaaK........",
    "....KaaaaabbdddddaabccccccccccccbbbbbbbbaaccndbbaK.........",
    ".....KaaaaabbdddddaabcccccccccccbbbbbbbaacccddbaK..........",
    ".....KaaaaaabddddddaabbbccccccccbbbbbbaacccndbaaK..........",
    "......KaaaaabbddddddaaccbcccccccbbbbbaaadccdbaaK...........",
    "......KaaaaaabdddddddaaacbbbccccbbbbaaacccddaaK............",
    ".......KaaaaabbbdddddaaaabccbcccbbbaaacdcddbaK.............",
    "........KaaaaabbddddddaaaabacbbcbbaaccdcddbaK..............",
    ".........KaaaaaabdddddddaaaaabcbbaaaddccdbaaK..............",
    "..........KaaaaaabddddddddaaaabcaaaccccdbaaK...............",
    "...........KaaaaabbdddddddddaaabaacdccdbaaK................",
    "............KaaaaabbddddddddddaaccdcdbbaKK.................",
    ".............KaaaaaabddddddddddacdccbaaaK..................",
    "..............KKaaaaabbbddddddddcccdaaaK...................",
    "................KKaaaaaabbdbddddcdbbaKK....................",
    "..................KKaaaaaababdddbbaaK......................",
    "....................KKaaaaaaabbdaaaK.......................",
    "......................KKKaaaaaabaaK........................",
    ".........................KKKKaaaKK.........................",
    ".............................KKaK..........................",
    "...............................K..........................."
  ] };
  const tick = { x: 9, y: 9, rows: [
    "...........................a........",
    "..........................aaaa......",
    ".........................aaWaaaa....",
    "........................aaWCWWCaaa..",
    "........................aWCWWWWCaaa.",
    ".......................aaCWWWWCCCQQa",
    "......................aaWWWWWCCCaQQa",
    ".....................aaWCWWWWCCaQQa.",
    "....................aaWCWWWWCCaQQQa.",
    "....................aWCWWWWCCaaQQa..",
    "....................aCWWWWWCCaQQa...",
    "...................aaCWWWWCCCQQQa...",
    ".......aa.........aaWWWWWCCCaQQa....",
    "......aaaa.......aaWCWWWWCCaQQa.....",
    ".....aaWWaa.....aaWCWWWWCCaQQQa.....",
    "....aaCWWWaaa...aWCWWWWCCaQQQa......",
    "...aWWWCCWWaaa.aaCWWWWCCCQQQa.......",
    "..aaWWWWWCWWWaaaWWWWWCCCaQQa........",
    ".aaWWWWWWWCCCWaWCWWWWCCaaQa.........",
    "aaCCCWWWWWWWWCWCWWWWCCaaQQa.........",
    ".aaCCCWWWWWWWWCWWWWCCaaQQQa.........",
    ".aQaaCCWWWWWWWWWWWWCCaQQQa..........",
    "..aQaaCCCWWWWWWWWWCCaQQQa...........",
    "...aQaaCCCWWWWWWWCCCaQQa............",
    "....aQaaCCCWWWWWWCCaQQa.............",
    ".....aQaaCCCCWWWCCaQQQa.............",
    "......aQQaCCCCWCCaQQQa..............",
    ".......aQQaCCCCCCaQQa...............",
    "........aaQaaCCCaQQa................",
    "..........aaaaCaaQQa................",
    "...........aQaaaQQa.................",
    "...........aQQaQQQa.................",
    "............aaQQQa..................",
    "..............aQa...................",
    "...............a...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 14, 1, 1);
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
    const k=(t+35)%60;
    paint(shield);
    const y=5+Math.round(38*Math.abs(Math.sin(t*Math.PI/60)));
    for(let x=1;x<51;x++){
      const v=y+Math.floor((25-x)*.24);
      const c=shield.rows[v-shield.y]?.[x-shield.x];
      if(c==="b"||c==="c"||c==="d"){
        dot(x,v,"z");
        dot(x,v+1,"X");
      }
    }
    const w=Math.round(tick.rows[0].length*Math.max(0,Math.min(1,(k-8)/20,(58-k)/8)));
    each(tick,(x,v,c,i)=>{if(i<w)dot(x,v,c);});
    if(k>=27&&k<38)star(37,14,1+Math.round(3*Math.sin((k-27)*Math.PI/11)),"W");
    return canvas;
  };
})();
return shieldcheck_iso;
},
function(){
const storybook_iso = (() => {
  // ページを読む　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff"
  };
  const book = { x: -3, y: 19, rows: [
    "...............KKKK............................KKKK.............",
    "...........KKKKFFFFKKKK....................KKKKWWWWKKKK.........",
    ".........KKFFFFFFFFFFFFKKK..............KKKWWWWWWWWWWWWK........",
    "........KFFFFFFFFFFFFFFFFFK............KWWWWWWWWnnnnnWWK........",
    "........KFFFFFFFFMFFFFFFFFFK..........KWWWnnnnnnnnnnnWWWK.......",
    ".......KFFFFFFFFMPMFFFFFFFFFKK......KKWWWnnnnnnGGGGGnnWWK.......",
    ".......KFFFFFFMMPRPFFFFFFFFFFFK....KWWWWnnnnnnGGGGGGGnWWK.......",
    ".......KFFFFFMPPRRPRFFFFFFFFFFFK..KWWWnnnnnnnnGGGGGGGnWWMK......",
    "......KMFFFFMPRRRRRPMFFFFFFFFFFFKKWWWnnnnnnnnnGGGGGGGnWWWK......",
    "......KFFFFMPRRRRRRPRMFFFFFFFFFFFWWWnnnnnnnnnGGGGGGGGGnWWK......",
    "......KFFMRRRRRRRRRRPRFFFFFFFFFFFWWnnnnnnnWWWnGGGGGGGnnWWMK.....",
    ".....KMFMRRRRRRRRRRRRRRFFFFFFFFFOWWnnnnnnWWWWWGGGGGGGnnWWMK.....",
    ".....KMMMMMMMRRRRRRRRRRMFFFFFFFFOWWnnnnnnWWWWWWWWWGGGnnnWWK.....",
    "....KMFFFFMMMMMMMMMMRRRRMFFFFFFFOWWnnnnnnWWWWWWWWWWWnnnnWWMK....",
    "....KMFFFFOIIIIIMMMMMMMMMFFFFFFFOWWnnnnnnWWWWWWWWWWWnnnnWWMK....",
    "....KMFFFFOIIHHHHIIIIIMMMMFFFFFFOWWnnnnnnWWWWWWWWWWWddddWWWMK...",
    "...KMFFFFOIIIHHHHIIZZIIOFFFFFFFFOWWnnnnnnnnWWWWWWWddddddnWWMK...",
    "...KMFFFFOIIIHHHGIIZZIIOFFFFFFFFOWWnnnnnnnnnddddddddWWWddWWMK...",
    "...KMFFFFOIIIHHHHIIZZIIOFFFFFFFFOWWnnnnnnndddddddWWWdddddWWMMK..",
    "..KMMFFFUOIIIHHHHIIIIIIOFFFFFFFFOWWnnnnndddddddddddddddddWWWMK..",
    "..KMFFFFUUUUOIIIIIIIIIIOFFFFFFFFOWWnnnddddddddddddddddddddWWMK..",
    ".KMMFFFUULLLLLLLOOOIIIIOFFFFFFFFOWWnddddddddddddddddddddddWWMMK.",
    ".KMMFFULLLLLLLLLLLLLLOOOUUFFFFFFOWWndddddddddddnnnnnnWWWWWWWMMK.",
    ".KMMFFFFFUUUULLLLLLLLLLLLUUUFFFFOWWndddddddddnnWWWWWWWWWWWWWWMMK",
    "KMMFFFFFFFFFFFFUUUUUULLLLLLUUFFFOWWndddddddnnWWWWWIIIIIIWWWWWMMK",
    "KMMFFFFFFFFFFFFFFFFUUUUUULLLUFFFOWWndddddnnWWWIIIIIIIIITTTTTIMMK",
    "KMMITTTTTTIIIIIIIFFFFFUUUUUUUUFFOWWndddnnWWIIIIIITTTTTTIIIIIIMMK",
    "KMMIIIIIIITTTTTTTIIIIFFFFUUUUUFFOWWndnnWWIIIIIITTIIIIIIIIIIIIRMK",
    "KMEIIIIIIIIIIIIIITTIIIIIFFFFUUFFOWWnnWWWIIIIITTIIIIIIIOOOOOOOEMK",
    "KMEOOOOOOOIIIIIIIIITTTIIIIFFFFFFOWWWWWWIIIITTIIOOOOOOOEEEEMMMMMK",
    "KMEERRRRRROOOOOOOOOIIITTTIIIFFFFOWWWWIIIITTIIOOEERRMMMMMMMMMMMMK",
    "KMMMMMMMEERRRRRRRROOOIIIITTIIIFFOWWWIIITTIIOOEERRMMMMMMMMKKKKKK.",
    "KMMMMMMMMMMMMMMMEERROOOIIIITTTIIOWITTTTIIIOEERRMMMKKKKKKK.......",
    ".KKKKKKMMMMMMMMMMMEERROOOIIIIITTOTTIIIIIOOERRMMMKK..............",
    ".......KKKKKKKKMMMMMEERROOOIIIIIIIIIIIOOERRMMMKK................",
    "...............KKMMMMMEEEROOOIIIIIIIOOERRMMMMK..................",
    ".................KKMMMMMMEEROOOOOOOORRRMMMMKK...................",
    "...................KKKMMMMMEERRRRREEMMMMMKK.....................",
    "......................KKMMMMMEEEEMMMMMMKK.......................",
    "........................KKMMMMMMMMMMMKK.........................",
    "..........................KKKKMMMMMKK...........................",
    "..............................KKKKK............................."
  ] };
  const tree = { x: 5, y: -2, rows: [
    ".................VVVVV........................",
    "..............VVVUUUUUVVV.....................",
    ".............VULLLLUUUUUUV....................",
    "...........VVLLLLLLLLLUUUUVV..................",
    "..........VULLLLLLLLLLUUUUNNV.................",
    "..........VULLLLLLLLLUUUUUUNVVVV..............",
    "......VVVVULLLLLLLLLUUUUUUUNNVUUVVV...........",
    "....VVUUUVULLLLLLLLUUUUUUUUNNVUUUUNV..........",
    "...VULLLVUUULLLLLLUUUUUUUUNNNVVUUUUNV.........",
    "..VLLLLLVUUUULLLUUUUUUUUUUNNNHVLUUUUNV........",
    ".VLLLLLLVUUUUUUUUUUUUUUUUNNNPHVUUUUUNNV.......",
    ".VLLLLLLHUUUUUUUUUUUUUUUNNPPPREUUUUUNNV.......",
    "VUULLLLPHUUUUUUUUUUUUUUNNNPWPRRUUUUUNNNV......",
    "VUULLPPPREUUUUUUUUUUNUNNNNPPRREVUUUUNNNV......",
    "VUUUUPWPRRNUUUUNNUUNNNNNNNRRREENVUUNNNNV......",
    "VUUUUPPRREVNNNUUNNNNNNNNNNEEEMMNVUUNNNNV......",
    "VUUUURRREEVNNNNNNNNNNNNNVVVVMUNNNVNNNNVV......",
    ".VUUUEEEMMNVVNNNNNHNNNVVVVVVUUNNNVNNNNVV......",
    ".VNNNNNMNNNNNVVNNPHVVVVVVVUUUUNNNVNNNVVV......",
    "..VNNNNNNNNVVVVPPPREVVVVVUUUUNNNNVNNVVV.......",
    "..VVVNNNNVVVVVUPWPRRVVUUUUUUUNNNVVNVVVV.......",
    "...VVVVVVVVVVUUPPRREUUUUUUUUNNNNVVVVVV..KKKKK.",
    "...VNUVVVVVNUUNRRREEUUUUUNNNNNNVVVVVV.KKHHHHHK",
    "....VNNUUUUUNNNEEEMMNNUUNNNNNNVVVVVVKKHHHHHHHK",
    "....VNNNNNNNNNNNVMNNNNNNNNNNNVVVVVVKHHHHHHHHK.",
    ".....VNNNNNNNNNNNVNNNNNNNNNNVVVVKKHHHHHHHHKK..",
    "......VVNNNNNNNNVVVVNNNNNNVVVVVKHHTHHHHHKK....",
    "........VVVVVVVVVVVVVVVVVVVVVVHHOTOOHHHK......",
    "..........VVVVVVVVVKHVVVVVVVHHOTTOHHHKK.......",
    "...................KHHTOOHHHOTTOOHHHK.........",
    "...................KHHTOOHOOTOOOHHKK..........",
    "...................KHHTOOOOOOOHHHK............",
    "...................KHOTOOOOOOHHKK.............",
    "...................KHOTOOOOOHHK...............",
    "..................KHHOTOOOHHKK................",
    "..................KHHOTOOOHHK.................",
    "..................KHHOTOOOHHK.................",
    "..................KHHOTOJOOHK.................",
    "..................KHHOTOJOOHK.................",
    "..................KHOTOOJOOHK.................",
    ".................KHHOTOJOOOHK.................",
    ".................KHOTOHJHOOOHKK...............",
    "................KHOOHHHHHHHOOHHK..............",
    "...............KHHHHHHHHKKHHHHHHK.............",
    "................KHHHHHHK..KKKKHHHK............",
    ".................KKHHKK.......KKK.............",
    "...................KK........................."
  ] };
  const bird = { x: 33, y: 6, rows: [
    "..............KKKKK........",
    ".............KPPPRRK.......",
    "............KPPPPPPPK......",
    "...........KPPPPPPRRPK.....",
    ".........KKPPPPPPKWKPEK....",
    ".......KKRRPPPPPPKKKEEK....",
    "......KRRRRRPPPPRKKKEGKK...",
    "...KKKRRRRRRRRRRRRREEGGGKK.",
    ".KKMMKRRRRRERRRRRREEMGGGGGK",
    "KMMMMRRRRRRREEEEEEEMMGGGKK.",
    ".KMMMRRRRRRRREEEEMMMKKKK...",
    "..KMMRRRRRRRRRMMMMMMK......",
    "...KMMRRRRRRRREEEMMK.......",
    "....KKEERRREEEEEMMMK.......",
    "......KEEEEEEEMMMMK........",
    ".......KKMMMMMMMOK.........",
    ".........KOOOKKOK..........",
    "..........KOK..K...........",
    "...........K..............."
  ] };
  const wing = { x: 33, y: 6, rows: [
    ".....M.........",
    "....MMMM.......",
    ".MM.MMMMM......",
    "MMMMMMRMMMM....",
    "MMMRMMPRMMMM...",
    ".MMRRRRPRRMMM..",
    ".MMMRRRRPPRMMM.",
    "..MMRRRRRRPRMM.",
    "..MMMRRRRRRPMMM",
    "...MMMRRRRRPRMM",
    "....MMMRRRRRRMM",
    ".....MMMRRRMMM.",
    "......MMMMMMMM.",
    ".......MMMMMM.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const t = frame % 84;
    const k=(t+48)%84;
    const rise=Math.max(0,Math.min(1,(k-5)/19,(80-k)/13));
    paint(book,0,-3);
    if(rise>0){
      const h=Math.round(tree.rows.length*Math.sin(rise*Math.PI/2));
      for(let j=0;j<h;j++){
        const row=tree.rows[Math.floor(j*tree.rows.length/h)];
        const shift=Math.round((1-rise)*(h-j)*.4);
        for(let i=0;i<row.length;i++)if(row[i]!==".")dot(tree.x+i+shift,41-h+j,row[i]);
      }
    }
    if(k>=23&&k<68){
      const air=Math.max(0,1-(k-23)/15,(k-58)/10);
      const x=Math.round(4*air)-2,y=-Math.round(11*air+Math.sin(air*Math.PI)*2);
      paint(bird,x,y);
      turn(wing,43,15,(air>0?Math.sin(k*Math.PI/2)*.83:-.86)*180/Math.PI,x,y,true);
    }
    return canvas;
  };
})();
return storybook_iso;
}
]);
