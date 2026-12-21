window.pixelBatch("771-iso",[
function(){
const umbrellaspin_iso = (() => {
  // 和傘の傘回し　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#2a56ae",
    a: "#202e63", t: "#ffdab3", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const player = { x: -2, y: 9, rows: [
    ".......KKKKK......................................",
    ".....KKKKKKKKKKKKKKKKKKK..........................",
    "....KKKBBBBBKKKKKKKKKKKKKKKKK.....................",
    "...KKBBBBBBBBqqqqqqSSSBBKKKKKKKKKKK...............",
    "..KKBBBBBBBBqqqqqqqqqqqqqqqqqKKKKKKK..............",
    ".KKBBBBBBBBqqqqqqqqqqqqqqqqqqqqqqqqKK.............",
    "KKBBBBBBBBqqqqqqqqqqqqqqqqqqqqqqqqqKK.............",
    "KKBBBBBBBqqqqqqqqqqqqqqqqqqqqqqqqqqqKK............",
    "KKBBBBBBqqqqqqqqqqqqqqqqqqqqqqqqqqqqKK............",
    "KKBBBBBqqqqqqqqqqqqqqqqqqqqqqqqqqqqqKK............",
    "KKBBBBqqYYYqqqqqqqqqqqqqqqqqqqqDDqqqKK............",
    "KKBBBqqYYYYGqqqqqqqqqqDDqqqqqqWWWDDqqKK...........",
    "KKBBBBYYYYYGGqqqqqqqDDWWWqqqqqWWWWWqqKK...........",
    ".KKBBBYYYYGGHqqqqqqWWWWWWWWqqWWWKKWWWKK...........",
    "..KKDBGGGGGGHqWWqqWWWKKWWWWWWWWKKWKWWKK...........",
    "..KKBDDGGGHHqCWWWWWWKKWKWWWWWWWKKKKWWKK...........",
    "..KKBSSDHHHDqCWWWWWWKKKKWWWWWWWKHHKWWKK...........",
    "..KKBBSSSSSSCCWWWRWWKHHKWWWWWWWWKRRRWKK...........",
    "..KKBBBBSSSSCCWRRRRRWKKWWWWWWWWWRRRRRKKK..........",
    "..KKBBBBBBBBCCCRRRRRWWWWWWMMMWWWWRRRCKKKKKKKK.....",
    "...KKBBBBBBBBCCRRRRRWWWWWWMMMWWWWWWWKaaaKKKKKK....",
    "....KKBBBBBBBCCCWRWWWWWWWWMMMWWWWWWCKWWaaaCCCKK...",
    "....KKDBBBBBBBCCCWWWWWWWWWWWWWWWWWCKWWWbaaCCCKKK..",
    ".....KKDBBBBBBBCCCWWWWWWWWWWWWWWWCKbWWWbbbCCCaKKK.",
    "......KKDDDDBBBBCCCWWWWWWWWWWWWWCKbbWWWWbbCCCaaaKK",
    "......KKKKDDDDDDDDCCCCWWWWWWWCCKKbbbWWWWbbCCCbaaKK",
    "......KKWWKKDDDDDDDDCCCCCCCCCKKbbbbbbWWWbbCCCCaaKK",
    "......KKabWWKKKDDDDDDDDDKKKKKCCbbbbbbWWWbbCCCCaaKK",
    ".....KKaabbbbbWKKKKKKKKKbbbCCCCbOOObbWWWWbbCCCaaKK",
    ".....KKabbbbbaaaGGGOOObbbabOOOOOOGGGbWWWWbbCCCbaKK",
    "....KKaabbbaaaaaOOOGGGGGOOOOOGGGGOObbbWWWbbCCCbaKK",
    "...KKaaabbaaaaaWWOOOOOOOGGGGGOOOOOOaaaWWWbbCCCbaKK",
    "..KKaaabbaaaaWWWWOOOOOOOOOOOOOOOOOOaaaWWWaaCCCaaKK",
    "...KKaabbbabbWWWWOOOOOOOOOOOOOOOOOOaaaaaaaaaaaaaKK",
    "...KKaaaabbbWWWWbbbWOOOOOOOOOOOOObbaaaKKKKKKKKKKK.",
    "....KKaaaaaaWWWWbbbWWWbbOOOOOCCCbbbaaaKKKKKKKKKK..",
    ".....KKaaaaaWWWabbbWWWbbbbbbbCCCbbbbaaaKK.........",
    ".....KKaaaaaWWWaaaaWWWbbbbbbbCCCbbbbaaaKKK........",
    "......KKaaaaaaaaaaaWWWaaaaaaaCCCaaaaaaaKJHK.......",
    ".......KKKKKKaaaaaaaaaaaaaaaaaaaaaaaKKKJHHK.......",
    "........KJOOOKKKKKKKKKKaaaaaaaKKKKKKJJJHHHK.......",
    ".........KJJJJJJJJJJJJHKKKKKKKJJJJJJHHHHKK........",
    "..........KJJJJJJJJHHHHHKKKKKHHHHHHHHHKK..........",
    "...........KKHHHHHHHHHKK.....KKKKKKKKK............",
    ".............KKKKKKKKK............................"
  ] };
  const shaft = { x: 28, y: 6, rows: [
    "..KKK...............",
    ".KTTTK..............",
    "KHITTHK.............",
    "KHITTTK.............",
    "KHTITTHK............",
    "KHHITTHK............",
    ".KHITTTK............",
    ".KHTITTHK...........",
    ".KHHITTTK...........",
    "..KHTITTHK..........",
    "..KHHITTHK..........",
    "...KHITTTK..........",
    "...KHTITTHK.........",
    "...KHHITTHK.........",
    "....KHITTTK.........",
    "....KHTITTHK........",
    "....KHHITTTK........",
    ".....KHTITTHK.......",
    ".....KHHITTHK.......",
    "......KHITTTK.......",
    "......KHTITTHK......",
    "......KHFFFttK......",
    "......KFFFFFttK.....",
    ".....KFFFFFFtttK....",
    "....KtFFFFFttttHK...",
    "....KtFFFFtTTTTTK...",
    "....KtttttttttHHK...",
    ".....KtttttttHHK....",
    "......KtttttHHTHK...",
    ".......KHHHFFFttK...",
    "........KKFFFFFttK..",
    "........KFFFFFFtttK.",
    "........KFFFFFttttK.",
    ".......KtFFFFtTTTTTK",
    "........KttttttttHK.",
    "........KtttttttHHK.",
    ".........KtttttHHTHK",
    "..........KHHHHHTTHK",
    "...........KKKHTTTHK",
    ".............KHHHHHK",
    "..............KHHHK.",
    "...............KKK.."
  ] };
  const parasol = { x: -1, y: 0, rows: [
    "...........................KKKKKKK...........................",
    "..........................KIYYYYYIK..........................",
    ".........................KYYYYYYYYYK.........................",
    ".................KKKKKKKKKGYYYYYYYHKKKKKKKKK.................",
    "...........KKKKKKMMMMMERRROYYYYYGOHRREEEEMMMKKKKKK...........",
    "........KKKMMMMMEERRRRPPPPOGGGGGOHHPPRRRRREEEEMMMMKKK........",
    ".....KKKMMMMEERRRPPPPPPPPPPGGGGGOHPPPPPPRRRRRREEMMMMMKKK.....",
    "...KKMMMMMEERRRPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRREEMMMMMMKK...",
    "..KMMMMMEERRPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRREEMMMMMK..",
    ".KMMMEERRRPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMMK.",
    "KMMEERRRPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMK",
    "KEERRRRRRRRRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KHGGERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEGGMK",
    "KHMHGGGEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEGGGMMHK",
    ".KHMMHHGGGEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEGGGHMMMHK.",
    "..KKHMMMHHGGGGGEERRRRRRRRRRRRREEEEEEEEEEEEEEEEGGGGGHHMMMHKK..",
    "....KKHHMMHHHHHGGGGGGGGGGGGEEEEEEEEEEEEGGGGGGGHHHHHMMHHKK....",
    "......KKKHHMMMMMHHHHHHHHHEEGGGGGGGGGGGGHHHHHHMMMMMHHKKK......",
    ".........KKKKHHHHMMMMMMMMHHHHHHHHHHMMMMMMMMMHHHHKKKK.........",
    ".............KKKKKKKHHHHHHHHHHHHHHHHHHHHHKKKKKKK.............",
    "....................KKKKKKKKKKKKKKKKKKKKK...................."
  ] };
  const cup = { x: -1, y: -1, rows: [
    ".....KKK.....",
    "...KKGGGKK...",
    ".KKGGGHGGGKK.",
    "KFFGHOOOHGFFK",
    "KYYOOOOOOOYYK",
    "KOOYYOOOYYTTK",
    "KOOOOYYYTTTTK",
    "KHHOOOGTTTHHK",
    "KHHHHOGTHHHHK",
    ".KKHHHHHHHKK.",
    "...KKHHHKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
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
    const t = frame % 60;
    const phase=(t+9)%60,a=phase*Math.PI/30;
    paint(player);
    paint(shaft);
    paint(parasol);
    for(let i=0;i<8;i++){
      const x=4+(i*6+Math.floor(t*2/3))%48;
      stroke(29+Math.round((x-29)*.26),6,x,15-Math.round((x-29)**2/140),1,"M");
    }
    const f=(phase%30)/30,x=24+Math.round(13*Math.cos(a));
    const h=-2+Math.round(Math.abs(x-24)/5-7*Math.sin(Math.PI*f));
    turn(cup,5,5,f*360,x,h,true);
    return canvas;
  };
})();
return umbrellaspin_iso;
},
function(){
const bambooghost_iso = (() => {
  // 節穴の竹おばけ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };
  const bamboo = { x: -1, y: 14, rows: [
    "..........................KKKKKKKKK............................",
    "....................KKKKKKYYYYYYYYYKKKKKK......................",
    "..................KKYYYYLLLLLLLLLLLLLYYYYKK....................",
    "................KKYYLLLLLLLLLLLLLLLLLLLLLYYKK..................",
    "...............KYYLLLLLLLLLLLLLLLLLLLLLLLLLYYK.................",
    "..............KYYLLLLLLLLLLLLLLLLLLLLLLLLLLLYYK................",
    "..............KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLK................",
    "..............KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLK............K...",
    "..............KULLLLLLLLLLLLLLLLLLLLLLLLLLLLLVK..........KKVK..",
    "..............KUULLLLLLLLLLLLLLLKKKKKLLLLLLNVVK........KKVVVK..",
    "..KK..........KUULLLLLLLLLLLLKKKKKKKKKKKLNNNVVK......KKVVVUVK..",
    ".KVVKK........KUUUUUUUUUUUUUKKKKKKKKKKKKKUNNVVK....KKVVVUUUK...",
    ".KVUVVKKK.....KUUUULUUUUUUKKKKKKKKKKKKKKKKKNVVK...KVVVVUUUVK...",
    "..KVUUVVVKK...KUUUULUUUUUUKKKYYYKKKKKKKGGGKNVVK..KVVVUUULUVK...",
    "..KVULUVVVVKK.KUUUULUUUUUKKKYYYYYKKKKKGYYGGKVVK.KVVVUUULUVVK...",
    "...KVULUUVVVVKKUUUULUUUUKKKYYWWYYYKKKKGYYKGKKVK.KVVUUULUUVK....",
    "...KVUULUUUVVVKUUUULUUUUKKKYYWWKKYKKKKGYYKKKKVKKVVVUULUUVVK....",
    "....KVUULUUUVVVUUUULUUUKKKKYYYKKKYKKKGGGKKKGKKKKVVUULUUUVVK....",
    "....KVUUULUUUVVUUUULUUUKKKYYYYKKKYYKKGGGKKKGKKKVVUULUUUVVK.....",
    ".....KVUUULUUVVUUUULUUUKKKYYYYKKKYYKKGGGKKKGKKVVVULUUUVVK......",
    ".....KVUUUULUUVUUUULUUUKKKYYYYKKKYYKKKGGKKKKKKVVULUUVVKK.......",
    "......KVUUUULUUUUUULUUUKKKKYYYKKKYKKKKGGGKGKKKVVLUUVVK.........",
    "......KVUUUUULUUUUULUUUKKKKYYYKKKYKKKKGGGGGKKKVUUUVVK..KKK.....",
    ".......KVVUUUUUUUUULUUUKKKKYYYYYYYKKKKKGGGKKKKUUUVVKKKKVVVK....",
    ".......KVVVKUUUUUUULUUUUKKKKYYYYYKKKKKKKKKKKKVUVVKVVVVVVVVVK...",
    ".......KKKVVVVVUUUULUUUUKKKKKYYYKKKKKKKKKKKKKVVVVVVVVVVVVVVVK..",
    "......KNNNNNNNNUUUULUUUUUKKKKKKKKKKKKKKKKKKKUVVVVVVVVVVVVVVVVK.",
    ".....KNNNNNNNNNUNUULUUUUUUKKKKKKKKKKKKKKKKKUUVVVVVVVVVVVVVVVVVK",
    "...KKNNNNNNNNNNNNUUULUUUUUKKKKKKKKKKKKKKKKKUNNKVVVVVVVVVVVVKKK.",
    "..KNNNNNNNNNNNNNNUUUULUUUUUUKKKKKKKKKKKKKUUNNNKKKKKVVVVKKKK....",
    ".KNNNNNNNNNNNNLNNNUUUULUUUUUUKKKKKKKKKKKUUNNNNLK...KKKK........",
    "KNNNNNNKKKKKKKULNNNNUUUUUUUUUUUUKKKKKUUUNNNNNLVK...............",
    ".KKKKKK......KULLLNNNNUUUUUUUUUUUUUUUUUNNNNLLLVK...............",
    ".............KNUULLLLNNNUUUUUUUUUUUUUUNNLLLLVVVK...............",
    ".............KNUULLLLLLLLLLNNNNNNNLLLLLLLNNNVVVK...............",
    "..............KNNLLLLLLLLLLLLLLLLLLLLUUUUNNNVVK................",
    "..............KNNUUULLLLLLLLLLLLLLLUUUUUUVVVVVK................",
    "...............KKUUUUUUULLLLLLLLLLLUUNNNVVVVKK.................",
    ".................KKKUUUUUUUUUUUUUUUNNNNNVKKK...................",
    "....................KKKKUUUUUUUUUUUNNKKKK......................",
    "........................KKKKKKKKKKKKK.........................."
  ] };
  const top = { x: 12, y: 2, rows: [
    "..........................KKK......",
    "....................KKKKKKYYYKKK...",
    ".................KKKYYYYYYYYYYYYK..",
    "...............KKYYYYYYYYYYYYYYYYK.",
    "............KKKYYYYYYVVVVVVVVVYYYK.",
    "...........KYYYYYYVVVVVVVVVVVVYYYHK",
    ".........KKYYYYVVVVVVVVVVVVVVVYYYHK",
    ".......KKYYYYVVVVVVVVVVVVVVVVVYYYUK",
    "......KYYYYVVVVVVVVVVVVVVVVVVYYYHUK",
    "....KKYYYYVVVVVVVVVVVVVVVVVVYYYHNUK",
    "..KKUYYYVVVVVVVVVVVVVVVVVVVYYYHHNUK",
    ".KUUYYYVVVVVVVVVVVVVVVVVVYYYYHHNNUK",
    ".KUYYYVVVVVVVVVVVVVVVVVVYYYYHHNNNUK",
    ".KYYYVVVVVVVVVVVVVVVVVYYYYHHHNNNNK.",
    ".KYYYVVVVVVVVVVVVVVVYYYYHHHNNNNNNK.",
    ".KYYYVVVVVVVVVVVVYYYYYYHHHNNNNNNNK.",
    "KHYYYVVVVVVVVVYYYYYYHHHHNNNNNNNNNK.",
    "KHYYYYYYYYYYYYYYYYHHHHUUNNNNNNNNNK.",
    ".KHYYYYYYYYYYYYHHHHHUUUUNNNNNNNNNK.",
    ".KHHHHYYYHHHHHHHHUUUUUUUUNNNNNNNNK.",
    ".KUUHHHHHHHHHUUUUUUUUUUUUNNNNNNNNK.",
    "..KNUULLLUUUUUUUUUUUUUUUUNNNNNNVK..",
    "...KKUUUULLLLUUUUUUUUUUUUNNVVVKK...",
    ".....KKKUUUUUUUUUUUUUUNNNNNKKK.....",
    "........KKKKKKUUUUUUUKKKKKK........",
    "..............KKKKKKK.............."
  ] };
  const joint = { x: 13, y: 11, rows: [
    "............KKKKKKKKK............",
    "......KKKKKKYYYYYYYYYKKKKKK......",
    "....KKYYYYLLLLLLLLLLLLLYYYYKK....",
    "..KKYYLLLLLLLLLLLLLLLLLLLLLYYKK..",
    ".KYYLLLLLLLLLLLLLLLLLLLLLLLLLYYK.",
    "KYYLLLLLLLLLLLLLLLLLLLLLLLLLLLYYK",
    "KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLK",
    "KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLK",
    "KULLLLLLLLLLLLLLLLLLLLLLLLLLLLLVK",
    "KUULLLLLLLLLLLLLLLLLLLLLLLLLLNVVK",
    "KUULLLLLLLLLLLLLLLLLLLLLLLLNNNVVK",
    "KUULLLLLLLLLLLLLLLLLLUUUUUNNNNVVK",
    "KUULLLLLLLLLLLLLLLLLLUUUUUNNNNVVK",
    "KUULLLLLLLLLLLLLLLLLLUUUUUNNNNVVK",
    "KVULLLLLLLLLLLLLLLLLLUUUUUNNNNVVK",
    "KNVVLLLLLLLLLLLLLLLLLUUUUUNNNVVVK",
    ".KNUVVLLLLLLLLLLLLLLLUUUUUNVVVVK.",
    "..KKUUVVUUUULLLLLLLLLNNNNNVVVKK..",
    "....KKUUVVUUUUUUUUUUUNNNVVVKK....",
    "......KKKKVVVVVVVVVVVVVVKKK......",
    "..........KKKKKKKKKKKKKK........."
  ] };
  const tongue = { x: 29, y: 39, rows: [
    ".KKKKKKKKK...................",
    "KMMMMMMMMMK..................",
    "KMRRRRRRRMK..................",
    ".KMRRRRRRMMK..............K..",
    ".KMRRRPRRRMK.............KMK.",
    ".KMMRRRPRRMMK...........KMMK.",
    ".KMMRRRPRRRMK...........KMMK.",
    "..KMMRRRPRRMMK.........KMMRK.",
    "..KMMRRRRPRRMKK.......KKMRRMK",
    "...KMMRRRRPRRMMKK...KKMMRRMMK",
    "....KMMRRRPRRRRMMKKKMMRRRRMMK",
    ".....KMMRRRPPRRRRMMMRRRRRRMMK",
    "......KMMMRRRPPPRRRRPPPRRRMK.",
    ".......KMMMRRRRRPPPPRRRRRMMK.",
    "........KMMMMRRRRRRRRRRRRMK..",
    ".........KKMMMMRRRRRRRRMMK...",
    "...........KKMMMMRRRMMMKK....",
    ".............KKKMMMKKKK......",
    "................KKK.........."
  ] };
  const chick = { x: 14, y: 3, rows: [
    "...K.........KKKKKKKKKK...........",
    "..KCK......KKWWWWWWWWWWKK.........",
    "..KCCK...KKWWWWWWWWWWWWWWK........",
    "...KCCKKKWWWWWWWWWWWWWWWWWK.......",
    "...KCCCCWWWWWWWWWWWWWWWWWWWK......",
    "...KCCCCWWWWWWWWWWWWWWWWWWWK......",
    ".KKKCCCWWWWWWWWWWWWKKWWWWWWK......",
    "KCCKKCCWWWWWWWWWWWKWWKWWWWWWK.....",
    ".KCCCCCWWWWWWCWWWWKKKKWWWGWWK.....",
    ".KCCCCWWWWWWWCCWWWWKKWWWWGGGKK....",
    "..KCCWWWWWWWWCCSWWWWWWWWWGGGGGKK..",
    "...KCWWWWWWWWCCSPPPPWWWWGGGGGGGHK.",
    "....KWWWWWWWCCCSPPPPWWWWGGGGHHHHHK",
    "....KCWWWWCCCCSSWWWWWWWWKHHHHHHKK.",
    "....KCCCCCCCCSSSWWWWWKKKKHHHHKK...",
    ".....KCCCCCSSSSWWWKKK...KHHKK.....",
    "......KSSSSSSSSKKK.......KK.......",
    ".......KKKKKKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase=(t+35)%72;
    const a=pulse(phase,6,14,53,61),b=pulse(phase,19,27,45,52),bird=pulse(phase,26,33,40,46);
    const first=Math.round(5*a),second=first+Math.round(5*b);
    paint(bamboo);
    if(a)paint(joint,0,-first);
    if(b)paint(joint,0,-second);
    paint(top,0,-second);
    if(bird)stretch(chick,29,15,.8+.2*bird,bird,0,-second-Math.round(2*bird));
    bend(tongue,(j,y)=>(y-40)*.19*Math.sin(y*.36-t*Math.PI/9),-2);
    return canvas;
  };
})();
return bambooghost_iso;
},
function(){
const quetzal_iso = (() => {
  // 長尾のケツァール　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a", X: "#3bd7bf", T: "#ea9647",
    J: "#aa5128", z: "#9cffe7", Q: "#0b5263"
  };
  const bough = { x: -1, y: 17, rows: [
    ".KK.........................................................",
    "KVVKK.......................................................",
    "KVVVVKK.....................................................",
    "KHVUVVVKK...................................................",
    ".KVVUUVVVK..................................................",
    ".KHVVUUUVK..................................................",
    "..KVVVUUUVK..........................................KKKK...",
    "..KHVVVUUVHK.......................................KKTTJJK..",
    "...KVVVVUUVHK.......KKKKKKKKKK...................KKTTTTTJJK.",
    "...KHVVVVUVHHK.KKKKKTTTTTTTTJJKKKKKKKKKKKK.....KKTTTTTTOJJHK",
    "....KVVVVVUVHKKTTTTTTTTTTTTTTTTTTTTTTTTTJJKKKKKTTTTTTOOOJJHK",
    "....KHVVVVVVHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJJHHK",
    "...KKKVVVVVVVHHTTTTTOOOOOOOOTTTTTTTTTTTTTTTTTTTTTOOOJJOOHHK.",
    "..KTTTHHHVVVVHHHOOOOOJJJJJJOOOOOOOOOOOOOTTTTTTTOOOJJOOHHHK..",
    ".KTTTTTHHHHHHHOOJJJJJJHHHHHHJJJJJJJJJJJOOOOOOOOOJJOOHHHKK...",
    "KHOTTTOHHHOOJJJJJHHHHHHHHHHHHHHHHHHHHHOOOOJJJJJJOOHHHKK.....",
    "KHOOOOOJJJJJJHHHHHHHHHKKKKKKHHHHHHHHHHHHHHOOOOOOHHHKK.......",
    "KHHJJJJJHHHHHHHHHKKKKK......KKKKKKKKKKKKHHHHHHHHHKK.........",
    ".KHHHHHHHHHHHKKKK.......................KKKKKKKKK...........",
    "..KHHHHHKKKKK...............................................",
    "...KKKKK...................................................."
  ] };
  const long = { x: -3, y: 19, rows: [
    "................................KKK..",
    "............................KKKKQQQK.",
    "........................KKKKQQQQZZQK.",
    ".....................KKKQQQQZZZZZQQK.",
    "....................KQQQZZZZZZZZQQQK.",
    "...................KQQZZXXXXXXZZQQQK.",
    "..................KQQZZXXXXXXZZQQQQQK",
    ".................KQQZZXXXXXXZZQQQQQQK",
    "................KQQZZXXXXXZZZQQQQQQQK",
    "................KQZXXXXXXZZZQQQQQQQQK",
    "...............KQZXXXXXXZZZZQQQQQQQQK",
    "..............KQZXXXXXZZZZZQQQQQQQKK.",
    ".............KQZXXXXXZZZZZQQQQQQKK...",
    "............KQZZXXXXZZZZZQQQQQKK.....",
    "............KQZXXXXXZZZQQQQKKK.......",
    "............KQZXXXXZZZQQQKK..........",
    "...........KQQZXXXXZQQQKK............",
    "...........KQZZXXXQQQQQK.............",
    "...........KQZXXXXQQQQK..............",
    "...........KQZXXXQQQQK...............",
    "...........KQZXXZQQQK................",
    "...........KQXXXZQQQK................",
    "..........KQQXXXQQQK.................",
    "..........KQZXXXQQK..................",
    "..........KQZXXZQQK..................",
    "..........KQXXXQQK...................",
    "..........KQXZXQQK...................",
    ".........KQZZXQQQK...................",
    ".........KQZzXQQQK...................",
    ".........KZZzZQQK....................",
    "........KQZZzQQQK....................",
    "........KZZzZQQQK....................",
    ".......KQZZzZQQQK....................",
    "......KQZZzZQQQK.....................",
    ".....KQQzzZZQQQK.....................",
    ".....KQzZZQQQQK......................",
    "...KKZZZQQQQKK.......................",
    ".KKQZZQQQQKK.........................",
    "KQQQQQQQKK...........................",
    ".KKKKKKK............................."
  ] };
  const short = { x: 16, y: 21, rows: [
    "..................K....",
    "................KKQK...",
    "...............KQQQQK..",
    ".............KKQQZZQK..",
    "...........KKQQZZZZQQK.",
    "..........KQQZZZZZQQQK.",
    ".........KQZZZZZZZQQQQK",
    ".........KQZZZZZZQQQQK.",
    "........KQZZZZZZZQQQQK.",
    "........KQZZXZZZQQQQK..",
    ".......KQZZXZZZZQQQK...",
    ".......KQZZXZZZQQQK....",
    "......KQZZXZZZZQQQK....",
    "......KQZXZZZZQQQK.....",
    ".....KQZXZZZZZQQK......",
    ".....KQZXZZZZQQK.......",
    "....KQZXZZZZZQQK.......",
    "....KQZXZZZZQQK........",
    "...KQQZXZZZZQK.........",
    "...KQQZXZZZZQK.........",
    "....KQQXZZZZQK.........",
    "....KQQXZZZZQK.........",
    ".....KQZZZZZQK.........",
    ".....KQZZZZQQK.........",
    ".....KQQZZZQQK.........",
    "......KQZZZQQK.........",
    "......KQZZZQQK.........",
    ".....KQZZZZQK..........",
    ".....KQZXZZK...........",
    "....KQZXZZQK...........",
    "...KQZZXQQK............",
    "..KQQZXQQK.............",
    "..KQZQQQK..............",
    ".KQQQQKK...............",
    "KQQKKK.................",
    ".KK...................."
  ] };
  const quetzal = { x: 15, y: 0, rows: [
    "....................KKKKKKKKK................",
    "..................KKKKKKKKKKKKK..............",
    "................KKKKUUUUUUUUUKKKK............",
    "...............KKKLLLLLLLLLLUUUKKK...........",
    "..............KKLLLLLLLLLLLLLLUUUKK..........",
    ".............KKLLLLLLLLLLLLLLLLUUUKK.........",
    "............KKLLLLLLLLLLLLLLLLLLUUUKK........",
    "...........KKULLLLLLLLLLLLLLLLLLUUUUKK.......",
    "..........KKKULLLLLLLLLLLLLLLLLLLUUUUKK......",
    ".........KUKUUULLLLLLLLLLLLLLLLLUUUUUKK......",
    "........KUUKUUULLLLLLLLLLLLLKKKLUUUUUKK......",
    ".......KUUUKUUUNLLLLLLLLLLLKKWWKUUUUUKK......",
    "......KUUVVKUUNNNNLLLLLLLLLKKWWKUUUUUKK......",
    ".....KVVVVVKUUUXNNNLLLLLLLLKKKKKUUGGUKKKK....",
    ".....KVVNNNKUUUUXNNNNUUUUUUKNNNKUUYYGGHKKK...",
    "....KVVVNNNKUUUUUXXNNNNNUUUUKKKUUHGGYYGGHKK..",
    "....KVVNNNNUKUUUUUUXXXXNNNNNUUUUUGGGGGYYGKK..",
    "...KVVVNNNUNKUUUUUUUUNNNNNNNNUUUHGGGGGGGGHKK.",
    "...KVVNNNUNLNKNUUUUUUUUUNNNNUUUUVHHGGGGGGGKK.",
    "...KVVNNUNLNNNKNNNNUUUUUUUUUUUVVVVHHHHHGGGHKK",
    "..KVVNNUNLNVNNNKNNNNNNNNNNNVVVVVVKKKKKHHHHHKK",
    "..KVVNUNNNVVNNVVKKVVNNNVVVVVVVVKKKKKKKKKKKKK.",
    "..KVNNNNNVVNVVVVVVKKVVVVVVVVVKKRMK....KKKKK..",
    ".KVVNNNVVVVVVVVRVVVVKKKKKKKKKRRRMK...........",
    ".KVNNNVVVVVVVVRRVVRRRRRRRRRRRRRRMK...........",
    "KVVNVVVNVVVVVNRVRRRRRRRRRRRRRRRRMK...........",
    "KVVKKKNVVVVNNNERRRRRRRRRRRRRRRRMMK...........",
    ".KK..KNVVVNNNNEERRRRRRRRRRRRRRMMMK...........",
    ".....KVVVNNNNNNEEERRRRRRRRRRRMMMK............",
    ".....KVKVNNNNNNNEEERRRRRRRRRMMMK.............",
    "......K.KVVVVVHGHHEEHGHHMMMMMMK..............",
    ".........KVVVHGGHGMHGGHGMMMMMK...............",
    "..........KKVHKVKHVHKMKHMMKKK................",
    "............KKVVVVVVVVVKKK...................",
    "..............KKKKKKKKK......................"
  ] };
  const crown = { x: 23, y: -6, rows: [
    ".............K.............",
    "............KVKK...........",
    "............KVVVK..........",
    "............KVUVVKK........",
    ".....KK.....KVLUUVVKK......",
    "....KVVKK....KVLUUVVVK.....",
    ".....KVVVKK..KVLUUUUVVK....",
    ".....KVVUUVKKKVULUUUUVVK...",
    ".KK...KVVLUUVKVULUUUUUVK...",
    "KVVKKKKKVVLUUUUVULLLUUUVK..",
    ".KVVVVVKVVULLUUUUUUULLLVK..",
    "..KVUUUUVVVUULUUUUUUUUUUVK.",
    "..KVVUUUUUUUUUVVVKKVVVVVVK.",
    "...KVVUUUUUUVVVKK..KKKKVVVK",
    "....KVVVUUVVVKK........KKK.",
    ".....KVVVVVVK..............",
    ".....KVVVVKK...............",
    "......KVKK.................",
    ".......K..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const lift=pulse(t,5,14,29,52);
    paint(bough);
    const wave=(y,delay)=>{
      const f=t-delay-(y-22)*.51;
      return Math.max(0,y-24)*.19*Math.sin(f*Math.PI/13)*pulse(f,0,7,21,35);
    };
    bend(long,(j,y)=>5+wave(y,7));
    bend(short,(j,y)=>2+wave(y,11));
    paint(quetzal);
    stretch(crown,38,6,1,.46+.54*lift);
    return canvas;
  };
})();
return quetzal_iso;
},
function(){
const rocketsatchel_iso = (() => {
  // 蒸気の飛行かばん　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const harness = { x: 7, y: -4, rows: [
    "....................KKKKKKK.............",
    "...............KKKKKHOOOHHHKK...........",
    "............KKKHOOOOTTTTTOHHHKK.........",
    "..........KKHOOTTTTTTTTTTTTOHHHKK.......",
    ".........KHOTTTTTTTTTTIIITTTTOHHHK......",
    "........KJTTTTTTTIIIIIOTTTTTTTTJHHK.....",
    "......KKJTTTTTIIIOOOOJJJOTTTTTTTJHHK....",
    ".....KHOTTTTIIOOJJJJJJJJJJOTTTTTOHHK....",
    "....KJTTTTIIOJJJJJHHHHHHJJJJOTTTTJHHK...",
    "...KJTTTIITJJJJHHHHjjjjjjHJJJTTTTOHHK...",
    "...KOTTITTJJJHHHjjjjjjjKjjjHJOTTTOHHjK..",
    "..KjOTTTOJJJHHjjjjKKKKK.KKjjJOTTTOHHjK..",
    "..KjOTTTOJJHHjjKKK........KKjOTTTTJHHK..",
    "..KjOTTTOHHHjjK............KjJTTTTOHHK..",
    "..KJTTTTOHHjjK.............KjJOTTTOHHjK.",
    "..KOTTTTJHHjK..............KjJOTTTOHHjK.",
    ".KjOTTTOJHHjK.........KKKKKKKjjjjjJHHjK.",
    ".KjOTTTOJHHjK.KKKKKKKKjjjjOOOjjjJJJJHjK.",
    ".KjOTTTOHHjKKKjjjjjjOOOOOOOOOJJJJJJJHjK.",
    ".KjOTTjjjjjjjjOOOOOOOOOOOOOOOJJJJJJJjK..",
    "KjjjjjjjjjjOOOOOOOOOOOOOOOOOOJJJJJJJjK..",
    "KjjjjjJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJK...",
    "KjJJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJK...",
    "KjJJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJK...",
    "KjJJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJK...",
    "KjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJK...",
    "KjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJK...",
    "KjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJK...",
    "KjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJjK..",
    "KjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJJjK..",
    "KjjJJJJJJJJOOOOOOOOOOOOOOOOOOOJJJJJJjK..",
    "KjjjJJJJJJJOOOOOOOOOOOOOOOOOOOJJJJJJjK..",
    "KjjjJJJJJJJOOOOOOOOOOOOOOOOOOOJJJJJJjK..",
    "KjjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJjjK.",
    "KjjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJjjK.",
    "KjjjJJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJjjK.",
    "KjjjjJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJjjK.",
    "KjjjjJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJjjjK",
    "KjjjjJJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJjjjK",
    "KjjjjJJJJJJJOOOOOOOOOOOTTTOOOOJJJJJJjjjK",
    "KjjjjJJJJJJJOOOOOOOTTTTOOOOOOOJJJJJJjjK.",
    "KjjjjjJJJJJJOOOTTTTOOOOOOOOOOOJJJJJJjK..",
    "KjjjjjJJJJJJTTTOOOOOOOOOOOOHHHJJJJJJK...",
    "KjjjjjJJJJJJOOOOOOOOOHHHHHHJJJJJJJJJK...",
    "KjjjjjJJJJJJOOOHHHHHHOOJJJJJJJJJJjjK....",
    "KjjjjjJJJJJHHHHOOOOJJJJJJJJJJjjjjjK.....",
    ".KjjjjJJJJJJOOOJJJJJJJJJjjjjjjjjjK......",
    "..KjjjjJJJJJJJJJJJJjjjjjjjjjjjKKK.......",
    "...KjjjJJJJJJJJjjjjjjjjjjKKKKK..........",
    "....KKjJJJjjjjjjjjjjjKKKK...............",
    "......KjjjjjjjjjKKKKK...................",
    ".......KjjjKKKKK........................",
    "........KKK............................."
  ] };
  const tank = { x: 0, y: 2, rows: [
    ".......KKKKKKKKK.......",
    "......KIYYYYYYYIK......",
    ".....KIYYYYYYYYYIK.....",
    "....KYYYYYYYYYYYYYK....",
    "....KGYYYYYYYYYYYHK....",
    "....KOYYbbbbbbbYOHK....",
    "...KbbbbbbbbbbbbbbbK...",
    "..KbbbbbbbbbbbbbbbbbK..",
    ".KbcbbbbbbbbbbbbbbbbbK.",
    "KTbbccbbbbbbbbbbbbbbbTK",
    "KObbbbccbbbbbbbbbbbbbOK",
    "KOObbbbbccccccccbbbbOOK",
    "KJOObbbbbbbbbbbbbbbOOjK",
    "KJOOOOOObbbbbbbOOOOOHjK",
    "KHOOOOOOOOOOOOOOOOHHHjK",
    "KHJOOOOYYOOOOOOGGJHHjjK",
    "KcJJJOOYYOOOOOOGGJjjjaK",
    "KccJJJJJJJJJJJJHHHjjaaK",
    "KccnbJJJJJJJJJJHHHabaaK",
    "KccnnWddbbbbaaaaaabbaaK",
    "KccnnWddbbbbbbbaacbbaaK",
    "KccnbbbbbbbbbbbbbbbbaaK",
    "KccbbbbbbbbbbbbbbbbbaaK",
    "KcbcbbbbbbbbbbbbbbbbbaK",
    "KTbbccbbbbbbbbbbbbbbbTK",
    "KObbbbccbbbbbbbbbbbbbOK",
    "KOObbbbbccccccccbbbbOOK",
    "KJOObbbbbbbbbbbbbbbOOjK",
    "KJOOOOOObbbbbbbOOOOOHjK",
    "KHOOOOOOOOOOOOOOOOHHHjK",
    "KHJOOOOYYOOOOOOGGJHHjjK",
    "KbJJJOOYYOOOOOOGGJjjjaK",
    "KbbJJJJJJJJJJJJHHHjjaaK",
    ".KbccJJJJJJJJJJHHHaaaK.",
    ".KbcccccccccccbbbbaaaK.",
    "..KbbbccccccccbbbaaaK..",
    "...KbbbbbbbbbbbaaaaK...",
    "....KbbbbbbbbaaaaaK....",
    "....KGaaaaaaaaaaaHK....",
    "...KIIYYaaaaaaaYYIIK...",
    "..KIYYYYYYYYYYYYYYYIK..",
    "..KYYYYYYYYYYYYYYYYYK..",
    "..KYYYYYYHHHHHYYYYYYK..",
    "..KGYYHHHHHHHHHHHYYHK..",
    "..KOYYHHHHHHHHHHHOOHK..",
    "..KOGGHHHHHHHHHHHHHHK..",
    "...KGGGGGHHHHHOOOHHK...",
    "....KKKGGGGGGGOOKKK....",
    ".......KKKKKKKKK......."
  ] };
  const dial = { x: 9, y: 10, rows: [
    "..............KKKKKKKK.........",
    "............KKYYYYYYYYK........",
    "..........KKYFYYYYGGGKK........",
    "........KKYFFYBBBBBBBGGKK......",
    ".......KYFFYBBBFFDFFBBBGOK.....",
    "......KYYYYBDFFFDDDFFDFBGOK....",
    ".....KYYYBBDDDWWDDDWDDDFBBOK...",
    "....KYYYYBFWDDDWDDDWDDDFFBOOK..",
    "...KHYYYBFWWDDDWWDWDDDWFFFBOK..",
    "..KHGYYBFDWWWDWWWWWWDWWWFEFBOK.",
    "..KHYYYBDDDDWWWWWWWWWWWEEEEBOK.",
    ".KHGYYYBWDDDDWWWWWWWWWEEEEFBOHK",
    ".KHGYYBFWWDDWWWWWWWWWWWEEFFFBHK",
    "KHHGYYBFDDDWWWWWWWWWWWWWEEEFBHK",
    "KHHGGYBDDDDDWWWWWWWWWWWEEEEEBHK",
    "KHHGGGBFDDDWWWWWWWWWWWWWEEEFBHK",
    "KHHGGGBFWWWWWWWWWWWWWWWWWFFFBHK",
    "KHHGGGGBWWWWWWWWWWWWWWWWWFFBHHK",
    "KHHGGGGBFWWWWWWWWWWWWWWWFFFBHHK",
    "KHHOGGGBFWWWWWWWWWWWWWWWFFFBHHK",
    "KHHHOGGGBFWWWWWWWWWWWWWFFFBHHK.",
    "KHHHOOGGGBFWWWWWWWWWWWFFFBHHHK.",
    ".KHHHOOOGBBFFWWWWWWWFFFFBBHHK..",
    ".KHHHOOOOOOBFFFFFFFFFFFBHHHHK..",
    "..KHHHOOOOOOBBBFFFFFBBBHHHHK...",
    "..KHHHHHOOOOOOBBBBBBBHHHHHK....",
    "...KHHHHHHOOOOOHHHHHHHHHHK.....",
    "....KHHHHHHHHHHHHHHHHHHHK......",
    ".....KHHHHHHHHHHHHHHHHHK.......",
    "......KKHHHHHHHHHHHHHKK........",
    "........KKHHHHHHHHHKK..........",
    "..........KKKKKKKKK............"
  ] };
  const steam = { x: -9, y: -2, rows: [
    "........SSS........",
    ".......SWWWS.......",
    "......SWWWWCS......",
    ".....SWWWWWWCS.....",
    ".....SWWWWWWCS.....",
    "....SWWWWWWWWSS....",
    "....SWWWWWWWWWS....",
    "...SWWWWWWWWWWWS...",
    "..SWWWWWWWWWWWWCS..",
    ".SWWWWWWWWWWWWWCCS.",
    "SWWWWWWWWWWWWWWCCAS",
    "SWWWWWWWWWWWWWWCCAS",
    "SWWWWWWWWWWWWWWCAAS",
    "SCWWWWWWWWWWWWWCAAS",
    "SCWWWWWWWWWWWWAAAAS",
    ".SCWWWWWWWWWWAAAAS.",
    ".SCWWWWCCCWSSAAAS..",
    "..SCCCCCCCSSAAAS...",
    "..SCCCCCCSSSSSS....",
    "...SSSSSSSSS.......",
    "....SSSSSSS........",
    ".......S..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 16, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k=(t+30)%64,pressure=pulse(k,5,21,43,57),run=pulse(k,18,26,42,54);
    const dy=-Math.round(run*(6+Math.sin(k*Math.PI/8)));
    paint(harness,0,dy+3);
    for(const x of [0,29]){
      const f=((k+(x?6:0))%12)/12,y=dy+(x?-3:1);
      if(run)stretch(steam,0,0,.68+.32*f,run*.79*(.32+.68*Math.sin(f*Math.PI)),x+11,44+y);
      paint(tank,x,y);
    }
    paint(dial,0,dy);
    const angle=3.36+pressure*2.85;
    const x=Math.round(26+7*Math.cos(angle)),y=Math.round(24+7*Math.sin(angle));
    stroke(26,24+dy,x,y+dy,3,"M");
    stroke(26,24+dy,x,y+dy,1,"R");
    disc("D",26,24+dy,2);
    dot(25,23+dy,"W");
    return canvas;
  };
})();
return rocketsatchel_iso;
},
function(){
const okonomiyaki_iso = (() => {
  // ソースをかけるお好み焼き　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", O: "#ca7026", H: "#733828", s: "#f39964",
    t: "#ffdab3", V: "#154336", N: "#237942", U: "#4db349",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const pancake = { x: -2, y: 5, rows: [
    ".........................KKKKKKKKKKKKK.........................",
    "...................KKKKKKHJJJJJHHHHHHHKKKKKK...................",
    "................KKKJJJJJIIJFFJJJJJJJIIHFHHHjKKK................",
    ".............KKKJJFJJJIIJJJJJFFJJJIIJJJJJFFHHHHKK..............",
    "...........KKJJJJJJFFIJJJJJJJJJFIIJJJJJJJVNFUIHHHKKK...........",
    "..........KJJJJJVNIUJFFHHHHHHHIIHFFHHJJJJJUNVFFHHHHjK..........",
    "........KKJFFJJJIUNVHHHFFHHHIIHHHHHFFHHHIIJVJJJFFHHHHKK........",
    ".......KjJJJJFFIHHVHHHHHHFFIHHHHHHHHHFIIHHHJJJJJHFIIHHjK.......",
    "......KHJJJJIIHFFHHHHHHHIIHRPHUHHHHHIIHFFHHHHJJJIIHFFHHHK......",
    ".....KHJJJIIHHHHHFFHHHIIHHRRRPPPPRIIHHHHHFFHHHIIJJHHHFFHHK.....",
    "....KHJFFIJHHHHHHHHFFIHHHRPRRRRPRRRHHHPRHHHFIIHHJJJHHHHFIHK....",
    "...KjHIIJFFHHHHHHHIIHFFHRRRPRRRRPRMHPPRRRHIIHFFHHJJHHHIIHFjK...",
    "...KHIJJJJHFFHHHIIHHHHRPMRRRPMRRRPPPPRRRMNHUHHHFFJJJIIHHHHHK...",
    "..KjHJJJJHHHHFFIHHHHRPPRMMRRRPMMRRRPRRRMMUNVHHHHHFIIHHHHHHHjK..",
    "..KHFJJJJHHHIIHFFHHRRRRRRMMRRRPMMRPRRRMMFHVHHHHHIIJFFHHHHHHHK..",
    "..KHHFFJJHIIHHHHHFFMRRMMMMMMMRRPRPRRMMMRHFFHHHIIHHVNHUFHHHIHK..",
    ".KjHHJJFFIHHHHHHHHHMMMMHHHPPMMRRPRRMMPPPRHHFIIHHHHJUNVHFIIHHjK.",
    ".KjHHHIIJFFHHHHHHHIIHFFHPPRRRMRPRRMMRRRRRRIIHFFHHHJHVHIIHFFHjK.",
    ".KjHIIJJJVNFUHHHIIHHHHRPRRRRMRPRRMMRRRRRRMHHHHHFFJJHIIHHHHHHjK.",
    "KOOjHHHJJJUNVFFIHHHHVRRRRRMMRRRMMMMMMMMMMMHHHHHHHFIIHHHHHHHjJK.",
    "KOOjHHHHJJJVIIHFFHHHHMRRMMMFMRMMHHHHIIHFFHHHHHHHIIHFFHHHHHHjJJK",
    ".KOjjFFHHJIIHHHHHFFHHMMMMHHHMMMHHHIIHHHHHFFHHHIIHHHHHFFHHHjjJJK",
    ".KJJjHHFFIJJJJHHHHHFFIHHHHHHHHHFIIHHHHHHHHHFIVNHUHHHHHHFIHjJJJK",
    "KJJJjjHIHFFJJJJJHHIIHFFHHHHHHHIIHFFVNHUHHHIIJFUNVHHHHHIIHjjOOK.",
    "KJJJJjjHHHHFFJJJIIHHHHHFFHHHIIHHHHHFUNVHIIJJHHHVFHHHIIHHjjOOOOK",
    ".KJJJJjjjHHHHFFIJJJJJJHHHFFIHHHHHHHHHVIIJHHHHHHHHFIIHHjjjOOOOK.",
    ".KOJJJIjjjHHIIHFFHHJJJJJIIJFFJJJJJJJIIHFFHHHHHHHIIHFHjjjTOOOOK.",
    ".KJIIIIIjjjjHHHHHFFHHHIIHHVNJUFHHHIIHHHHHFFHHHIIHHHjjjjTOOOOOK.",
    "..KOIIIIITjjjjHHHHHFFIHHHHHUNVHFIIHHHHHHHHHFIIHHHjjjjTTGGGOOK..",
    "..KJOIIIIITjjjjjHHIIHFFHHHHHVHIIHFFHHHHHHHIIHHHjjjjjTTGGGGGjK..",
    "...KOOIIITTTTTjjjjjjHHHFFHHHIIHHHHHFFHHHHHHjjjjjjTTTTGGGGGOK...",
    "...KHOOTTTTTTTTTjjjjjjjjjHHHHHHHHHHHHHjjjjjjjjjTTTTTTGGGGOjK...",
    "....KHOOTTTTTTTTTTTjjjjjjjjjjjjjjjjjjjjjjjjjTTTIITTTTTGGOjK....",
    ".....KHJOTTTTTTGGTTTTTTTTjjjjjjjjjjjjjTTTTTTIIITTTTTTOOjjK.....",
    "......KHHOOTTGGGGGGTTTTTTTTTTTTTTTTTTTTTTIIIIITTTTTTOOjjK......",
    ".......KHHHOOOGGGGGGGTOOOTTTTTTTTTTTTTTIIIIIIIITTTOOjjjK.......",
    "........KHHHHOOOGGGGGGGOOOOOOOTJJJJJJJIIIIIIIIOOOOjjjjK........",
    ".........KKHHHHOOOGGGOOOVNOUOOOJJJJJJJJIIIIIOOOOjjjjKK.........",
    "...........KjHHHHHOOOOOOOUNVOOOJJJJJJJOOOOOOOjjjjjjK...........",
    "............KKjjjHHHHHOOOOVOOOOOOOOOOOOOOjjjjjjjjKK............",
    "..............KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK..............",
    ".................KKKjjjjjjjjjjjjjjjjjjjjjjjKKK.................",
    "....................KKKKjjjjjjjjjjjjjjjKKKK....................",
    "........................KKKKKKKKKKKKKKK........................"
  ] };
  const flake = { x: -8, y: -7, rows: [
    "...........HH....",
    "..........HJJHHH.",
    ".....HH..HJJJJsJH",
    "...HHsJHHJJJstsJH",
    ".HHsIIIIJJsstsJH.",
    "HJssssssssstssJH.",
    "HJJstttssstssJH..",
    "HJJJssstttsssJH..",
    ".HJJsssssssJJH...",
    ".HJJJssJJJJHH....",
    ".HJJJJJJJHH......",
    "..HHJJJHH........",
    "....HHH.........."
  ] };
  const curl = { x: -8, y: -11, rows: [
    "......HH........",
    ".....HJJHHH.....",
    "....HJsssJJHH...",
    "...HJstttttsJH..",
    "..HJstsssssssJH.",
    "..HJtssJHJssssH.",
    ".HJtsssJHHJJJJJH",
    ".HJsssJH..HHJJJH",
    ".HJsssJH....HHH.",
    ".HJsssJH........",
    "HJssssJHH.......",
    "HJsstttJJHHHH...",
    ".HJJssJtttJJJH..",
    "..HJJJJJJJJJH...",
    "...HHHJJJJHH....",
    "......HHHH......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const t = frame % 60;
    const phase=t*Math.PI/30;
    paint(pancake);
    const spots=[[12,16],[24,10],[38,13],[48,22],[35,31],[16,32]];
    for(let i=0;i<spots.length;i++){
      const [x,y]=spots[i],f=.5+.5*Math.sin(phase-i),h=.34+.48*f;
      if(f<.77)stretch(flake,0,0,.85-f*.25,h,x,y);
      else turn(curl,0,0,.23*Math.sin(3*phase-i)*180/Math.PI,x,y);
    }
    return canvas;
  };
})();
return okonomiyaki_iso;
},
function(){
const glasslift_iso = (() => {
  // 塔の展望エレベーター　80コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", I: "#ffdf9e", n: "#bcf4ff"
  };
  const tower = { x: -2, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKK.",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKBBKKKSSKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKabccbaaKKKKaaaaabbaaBBaKKSSaabbaaaaKKKKKabccbaaKKKKK..",
    "...KKabccbaaKK..KKaaaaabbBBaaaSSbbaaaaKK...KKabccbaaKK.....",
    "...KKabccbaaKK....KKaaaaaBBaaaSSaaaaKK.....KKabccbaaKK.....",
    "...KKabccbaaKK......KKaaaBBbbbSSaaKK.......KKabccbaaKK.....",
    "...KKabccbaaKK......KKaaaBBbabSSaaaaKK.....KKabccbaaKK.....",
    "...KKabccbaaKK....KKaaaabBBaaaSSbaaaaaKK...KKabccbaaKK.....",
    "...KKabccbaaKK..KKaaaabbaBBaaaSSabbaaaaaKK.KKabccbaaKK.....",
    "...KKabccbaaKKKKaaaabbaaaBBKKKSSaaabbaaaaaKKKabccbaaKK.....",
    "...KKabccbaaKKaaaabbaaaaKBBKKKSSaaaaabbaaaaaKabccbaaKK.....",
    "...KKabKKKKKKKKKKKKKKKKKKBBKKKSSKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKBBBBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBBAAAAAAAAAAAAAAAAAAABBAAASSAAAAAAAAAAAAAAAAAAAAABBBKK.",
    "KKSSSSSSSSSSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKBBKKKSSKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKabccbaaKKKKaaaaabbaaBBaKKSSaabbaaaaKKKKKabccbaaKKKKK..",
    "...KKabccbaaKK..KKaaaaabbBBaaaSSbbaaaaKK...KKabccbaaKK.....",
    "...KKabccbaaKK....KKaaaaaBBaaaSSaaaaKK.....KKabccbaaKK.....",
    "...KKabccbaaKK......KKaaaBBbbbSSaaKK.......KKabccbaaKK.....",
    "...KKabccbaaKK......KKaaaBBbabSSaaaaKK.....KKabccbaaKK.....",
    "...KKabccbaaKK....KKaaaabBBaaaSSbaaaaaKK...KKabccbaaKK.....",
    "...KKabccbaaKK..KKaaaabbaBBaaaSSabbaaaaaKK.KKabccbaaKK.....",
    "...KKabccbaaKKKKaaaabbaaaBBKKKSSaaabbaaaaaKKKabccbaaKK.....",
    "...KKabccbaaKKaaaabbaaaaKBBKKKSSaaaaabbaaaaaKabccbaaKK.....",
    "...KKabKKKKKKKKKKKKKKKKKKBBKKKSSKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKBBBBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBBAAAAAAAAAAAAAAAAAAABBAAASSAAAAAAAAAAAAAAAAAAAAABBBKK.",
    "KKSSSSSSSSSSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKBBKKKSSKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKabccbaaKKKKaaaaabbaaBBaKKSSaabbaaaaKKKKKabccbaaKKKKK..",
    "...KKabccbaaKK..KKaaaaabbBBaaaSSbbaaaaKK...KKabccbaaKK.....",
    "...KKabccbaaKK....KKaaaaaBBaaaSSaaaaKK.....KKabccbaaKK.....",
    "...KKabccbaaKK......KKaaaBBbbbSSaaKK.......KKabccbaaKK.....",
    "...KKabccbaaKK......KKaaaBBbabSSaaaaKK.....KKabccbaaKK.....",
    "...KKabccbaaKK....KKaaaabBBaaaSSbaaaaaKK...KKabccbaaKK.....",
    "...KKabccbaaKK..KKaaaabbaBBaaaSSabbaaaaaKK.KKabccbaaKK.....",
    "...KKabccbaaKKKKaaaabbaaaBBKKKSSaaabbaaaaaKKKabccbaaKK.....",
    "...KKabccbaaKKaaaabbaaaaKBBKKKSSaaaaabbaaaaaKabccbaaKK.....",
    "...KKabKKKKKKKKKKKKKKKKKKBBKKKSSKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKBBBBBBBBBBBBBBBBBBBBBBBSSBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBBAAAAAAAAAAAAAAAAAAABBAAASSAAAAAAAAAAAAAAAAAAAAABBBKK.",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };
  const cab = { x: 3, y: 15, rows: [
    "...............KKKKKKKKKKKKKKKKK.................",
    "..........KKKKKIIIIIIIIIIIIIIIGGKKKKK............",
    "........KKIIIIIIIIIIIIIIIIIIIIIIIIIGGKKK.........",
    "......KKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGKKK......",
    ".....KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGK.....",
    "...KKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGKK...",
    "..KGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGK..",
    ".KIGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGIK.",
    ".KGGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGGK.",
    "KIGGGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGGGIK",
    "KYGYGGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGGGGYK",
    "KYYGYGGGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGGGGGYYK",
    "KGYGGYYGGGIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGGGGGYYYHK",
    "KGYYYGGYGGGGGGGIIIIIIIIIIIIIIIGGGGGGGGGGGGYYYYYHK",
    "KGGYYYGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYGYYYHHK",
    "KOGGYYYYYGYYYGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYOHHHK",
    "KOGGYYYYYYYYGYYYGGGGGGGGGGGGGGGGGGYYYYYYYYOOOHHHK",
    ".KOGYYYYYYYYYYYYYYYYYYGGGGGGGGYYYYYYYYYYOOOOOHHK.",
    ".KOOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOOOOOHHHK.",
    ".KcOOGGYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGOOOHHHHaK.",
    ".KcIdGGGGYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGOHHHHccaK.",
    ".KcIddWGGGGGYYYYYYYYYYYYYYYYYYYYGGGGGOOHHHccccaK.",
    ".KcIdWdddGGGGGGGGGYYYYYYYYYYYYYOOOOOOOOHdcccccaK.",
    ".KcIndddnddHGGGGGGGGGGGGGGGGGGGOOOOOOddddcccccaK.",
    ".KcIddddnddHGDDBBBGGGGGGGGGGGGGBBDDGHddddcccccaK.",
    ".KcIddddndnHGDDBBBBBBBBBBBBBBBBBBDDGHddddcccccaK.",
    ".KcIdddnddnHGDDBBBBBBBBBBBBBBBBBBDDGHdddccccccaK.",
    ".KcIdddndndHGDDBBBBBBBBBBBBBBBBBBDDGHdddccccccaK.",
    "KIcIdddnnddHGDDBBBBBBBBBBBBBBBBBBDDGHdddccccccaIK",
    "KYbIddnndddHGDDBBBBBBBBBBBBBBBBBBDDGHdddccccccaYK",
    "KYbIddnddddHGDDBBBBBBBBBBBBBBBBBBDDGHdddccccccaYK",
    "KGYbIddddddHGDDBBBBBBBBBBBBBBBBBBDDGHdddcccccaYHK",
    "KGYYdIdddddHGDDBBBBBBBBBBBBBBBBBBDDGHdddcccIIYYHK",
    "KGGYYdIIdddHGDDBBBBBBBBBBBBBBBBBBDDGHdddcIIdYYHHK",
    "KGGGYYcdIddHGDDBBBBBBBBBBBBBBBBBBDDGHdIIIdaYYHHHK",
    "KOGGYYYYcIIHGDDBBBBBBBBBBBBBBBBBBDDGHIddaYYOOHHHK",
    "KOGGYYYYYYYIODDDDDDDDDDDDDDDDDDDDDDOdbYYYOOOOHHHK",
    ".KOGYYYYYYYYOOOOOOOOOOOOOOOOOOOOOOOOYYGOOOOOOHHK.",
    ".KOOYYYYYYYYYYYYYYYIIIIIIIIYYYYYYGGGGGGOOOOOOHHK.",
    "..KOOGYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGOOOOHHHK..",
    "...KOGGGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGOOHHHHK...",
    "....KKGGGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGOHHHHKK....",
    "......KKGGGGGGGGYYYYYYYYYYYYYYYYGOOOOOOHHKK......",
    "........KKKGGGGGGGGGGGGGGGGGGGGOOOOOOOKKK........",
    "...........KKKKKGGGGGGGGGGGGGGGOOKKKKK...........",
    "................KKKKKKKKKKKKKKKKK................"
  ] };
  const door = { x: 16, y: 35, rows: [
    "aaaaaaaaaaG",
    "acddddnnnnG",
    "acdddnnnWdG",
    "acddnnnWndG",
    "acdnnnnWddG",
    "acnnnnWnddG",
    "acnnnWndddG",
    "acnnnWndddG",
    "acnnWnddddG",
    "acnWndddddG",
    "acnWndddddG",
    "acWnddddddG",
    "acnnddddddG",
    "acndddddddG",
    "acddddddddG",
    "acddddddddG",
    "acccccccccG",
    "aaaaaaaaaaG"
  ] };
  const other = { x: 27, y: 35, rows: [
    "Gaaaaaaaaaa",
    "Gddddddddca",
    "Gddddddddca",
    "Gddddddddca",
    "Gddddddddca",
    "Gddddddddca",
    "Gdddddddnca",
    "Gddddddndca",
    "Gddddddndca",
    "Gdddddndnca",
    "Gddddndndca",
    "Gdddnddndca",
    "Gdddndnddca",
    "Gddndndddca",
    "Gddddddddca",
    "Gddddddddca",
    "Gccccccccca",
    "Gaaaaaaaaaa"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 80;
    const up=pulse(t,6,27,55,76),h=-Math.round(17*up*up*(3-2*up)),open=pulse(t,30,38,46,54);
    paint(tower);
    paint(cab,0,h);
    if(open){
      stroke(20,38+h,34,38+h,3,"W");
      stroke(20,51+h,34,51+h,2,"Y");
    }
    stretch(door,16,52,1-.78*open,1,0,h);
    stretch(other,38,52,1-.78*open,1,0,h);
    for(const x of [12,19,27,35,42]){
      const y=35+h-Math.round((x-27)**2/46);
      disc("H",x,y,2);
      disc(up===1?"W":"O",x,y,1);
    }
    return canvas;
  };
})();
return glasslift_iso;
},
function(){
const mossball_iso = (() => {
  // 水槽のマリモ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", z: "#9cffe7", n: "#bcf4ff"
  };
  const glass = { x: 0, y: 0, rows: [
    "....................KKKKKKKKKKKKKKKKK....................",
    "...............KKKKKWWWWWWWWWWWWWWWWWKKKKK...............",
    "............KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK............",
    "..........KKWWWWWWWSSSSSSSSSSSSSSSSSSSWWWWWWWKK..........",
    ".........KWWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSWWWWWK.........",
    "........KWWWWSSSSSCCCCCCCCCCCCCCCCCCCCCSSSSSWWWWK........",
    ".......KWWWSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSWWWK.......",
    "......KWWWWSCCCCCCCnnnnnnnnnnnnnnnnnnnCCCCCCCSWWWWK......",
    ".....KCWWWSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCSWWWCK.....",
    ".....KCWWWWCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCWWWWCK.....",
    ".....KCCWWWCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCWWWCCK.....",
    "......KCCWWWCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCWWWCCK......",
    ".......KCCWWWWCnnnnnnnnnnnnnnnnnnnnnnnnnnnCWWWWCCK.......",
    ".......KCCCCWWWWWWCnnnnnnnnnnnnnnnnnnnCWWWWWWCCCCK.......",
    "......KCCCACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCACCCK......",
    ".....KCCCCCAWCCCCCCCWWWWWWWWWWWWWWWWWCCCCCCCAACCCCCK.....",
    ".....KCCCCWWnzAAACCCCCCCCCCCCCCCCCCCCCCCAAAznnCCCCCK.....",
    "....KCCCnWnzzzzzzAAAAAAACCCCCCCCCAAAAAAAzzzzzznnnCCCK....",
    "....KCCAWnzzzzzzznnnnnAAAAAAAAAAAAAnnnnnzzzzzzznnACCK....",
    "...KCCCAWzzzznnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnzzzznACCCK...",
    "...KCCCWzzznnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnzzzACCCK...",
    "..KCCCCWzznnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnzznCCCSK..",
    "..KCCCWnznnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnzndCCCK..",
    ".KCCCCWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCBK.",
    ".KCCCWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCCBK.",
    ".KCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCBK.",
    ".KCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCK.",
    "KACCdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCCBK",
    "KCCCdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCCBK",
    "KCCCdnnnnnnnnnnnnnnnnnAnnnnnnnnnnnAnnnnnnnnnnnnnnnnndCCBK",
    "KACCdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCCBK",
    "KACCdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCCBK",
    "KACCdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCCBK",
    "KACCdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCBBK",
    "KAACdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCBBK",
    "KAACdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndCBBK",
    ".KACddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddCBK.",
    ".KAAddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddBBK.",
    ".KAACddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddCBBK.",
    ".KAACddnnnnnnnnnnnnnnnXXXXXXXXXXXXXnnnnnnnnnnnnnnnddCBBK.",
    "..KAAdddnnnnnnnnnnXXXXXXXXXXXXXXXXXXXXXnnnnnnnnnndddBBK..",
    "..KAACdddnnnnnnnXXXXXXXXXXXXXXXXXXXXXXXXXnnnnnnndddCBBK..",
    "...KAAddddnnnnXXXXXXXXXXXXXXXXXXXXXXXXXXXXXnnnnddddBBK...",
    "...KSACddddnnXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXnnddddCBBK...",
    "....KSAdddddXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXdddddBBK....",
    "....KSSAdddZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZdddBBBK....",
    ".....KSSAddXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXddBBBK.....",
    "......KSSSdZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZdBBBK......",
    "......KSSSSZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZBBBBK......",
    ".......KSSSZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZBBBK.......",
    "........KBSSZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZBBBK........",
    ".........KBSSZZZXXXXXXXXXXXXXXXXXXXXXXXXXZZZBBBK.........",
    "..........KKBSZnnZXXXXXXXXXXXXXXXXXXXXXnnZZBBKK..........",
    "............KBBBZnnnZZXXXXXXXXXXXXXZZnnZZBBBK............",
    ".............KKBBBBZnnnnnnnZZZZZZZnnnZBBBBKK.............",
    "...............KKBBBBBBBBZZnnnnnnnBBBBBBKK...............",
    ".................KKBBBBBBBBBBBBBBBBBBBKK.................",
    "...................KKKKBBBBBBBBBBBKKKK...................",
    ".......................KKKKKKKKKKK......................."
  ] };
  const shineBand = { x: 4, y: 17, rows: [
    "......WWW........................................",
    ".....WWWW................................n.......",
    "....WWWWW.................................n......",
    "....WWWW...................................n.....",
    "...WWWW.....................................n....",
    "..WWWWW......................................n...",
    "..WWWW........................................n..",
    ".WWWW.........................................n..",
    ".WWWW..........................................n.",
    ".WWW...........................................n.",
    ".WWW...........................................n.",
    "WWWW...........................................n.",
    "WWWW............................................n",
    "WWW.............................................n",
    "WWW.............................................n",
    "WWW.............................................n",
    "WWW.............................................n",
    "WWn............................................n.",
    "WWn..........................................W.n.",
    "...n........................................WWWn.",
    "...n........................................WWWn.",
    "...WW......................................WWWn..",
    "...WW......................................WWWn..",
    "...WW.....................................WWWn...",
    "...WW....................................WWW.n...",
    ".....n..................................WWW.n....",
    "......n..................................W..n....",
    ".......n................................WW.n.....",
    ".......n................................WW.......",
    "........n........................................",
    ".........n.......................................",
    ".................................................",
    ".................................................",
    ".................................................",
    ".................................................",
    ".............WW..................................",
    "...............WWWW..............................",
    "...................WWWWWWW......................."
  ] };
  const pearl = { x: -6, y: -6, rows: [
    ".....bbb.....",
    "...bbCCCbb...",
    "..bWCCCCCAb..",
    ".bWWWWCCAAAb.",
    "bCCWWWCCCAAbb",
    "bCCWWWCCCAABb",
    "bCCCCCCCCAAbb",
    "bACCCCCCWAAbb",
    "bBACCCCAAAAbb",
    ".bBAAAAAAAbb.",
    "..bBBBBBbbb..",
    "...bbbbbbb...",
    ".....bbb....."
  ] };
  const alga = { x: -13, y: -14, rows: [
    ".............V..............",
    "...........VVUVV............",
    "......V.VVVUUUUUVVV.........",
    ".....VUVUULUUUUUUUUVV.......",
    "....VVLULLLLLLLUUUUUNV......",
    "...VUULLLLLLLLLLUUUUUUV.....",
    "..VUUULLLLLLLLLLUUUUUUUV....",
    "..VUULLLLLLLLLLUUUUUUUNNV...",
    ".VULLLLLLLLLLLLLULUUUUNNVV..",
    ".VULLLLLLLLLLLUUUUUUUUNNVVV.",
    "VUULLLLLLLLLLUUULUUUUUNNNVVV",
    "VUUULLLLLLLLLULUUUUUUUNNVVV.",
    "VUUUULLLULLUUUUUUUUUUNNNVVV.",
    "VUUUULUUUUUUUUUUUUUUUNNNVVVV",
    "VUULUUUUUUUUUUUUUUUUUNNVVVV.",
    "VUUUUUUUUUUUUUUUUUUUUNNVVVV.",
    "VULUUUUUUUUULUUUUUUNNNVVVVV.",
    "VUUUUUUUUUUUUUUUUUNNUNVVVVV.",
    "VNNUUUUUUUUUUULUNNNNNVVVVVV.",
    ".VNNNUUUUUUUNUUNNUNNNVVVVV..",
    ".VNNNNNUUULUNNNNNNVVVVVVVV..",
    "..VNNNNNNUNNNNNNNVVVVVVVV...",
    "...VVNNNNNNNNNVVVVVVVVVV....",
    "....VVVVVVVVVVVVVVVVVVV.....",
    ".....VVVVVVVVVVVVVVVVVV.....",
    "......VVVVVVVVVVVVVVVV......",
    "........VVVVVVVVVVV.........",
    "...........VVVVV............"
  ] };
  const mini = { x: -9, y: -10, rows: [
    "..........V.........",
    ".....V.VVVUV........",
    "....VLVUUUUUVV......",
    "...VVLLLLLUUUUVVV...",
    "..VLLLLLLLUUULUNNV..",
    ".VLLLLLLLLUUUUUUNNV.",
    ".VLLLLLLLLUULUUUNV..",
    "VULLLLLLLLLUUUUUNNV.",
    "VUULLLLLUUUUUUUNNVV.",
    "VLUULULUUUUUUUUNNVVV",
    "VUUUUUUUUUUUUUUNNVV.",
    "VUUUUUUUUUUUUUNNNVV.",
    "VUUUUUUULUUUNNNVVVV.",
    "VNUUUUUUUUUNNNVVVVVV",
    ".VNUUUUUUUUNVVVVVVV.",
    ".VVNNNNNVNNVVVVVVV..",
    "..VVVNUNVVVVVVVVV...",
    "...VVVVVVVVVVVVV....",
    ".....VVVVVVVVV......",
    ".......VVVVV........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const t = frame % 72;
    const lift=pulse(t,10,31,38,54),bubble=pulse(t,1,11,52,58);
    const y=38-Math.round(12*lift);
    paint(glass);
    paint(mini,39,41);
    paint(alga,19+Math.round(2*lift),y);
    if(bubble){
      const rise=Math.max(0,t-38);
      const h=rise?16-Math.round(rise*.75):y-10;
      const x=23+Math.round(2*lift+Math.sin(rise/3)*3);
      stretch(pearl,0,0,bubble,bubble,x,h);
    }
    paint(shineBand);
    return canvas;
  };
})();
return mossball_iso;
},
function(){
const billiard_iso = (() => {
  // ビリヤードの一突き　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", c: "#c5d8ee", w: "#f1f9ff", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const cue = { x: 2, y: 27, rows: [
    ".................K......",
    "...............KKBK.....",
    "..............KBBCCKK...",
    ".............KBABCCBBK..",
    ".............KHBABBBBBK.",
    "...........KKHIIBABBBBBK",
    "..........KHHIFIIBABBBK.",
    ".........KHHIFIIIIBABK..",
    "........KHHIFIIIIOKBK...",
    ".......KHHIFIIIIOHKK....",
    "......KHOFFIIIIOHK......",
    "....KKHOFIIIIIOHK.......",
    "...KHHOFIIIIIIHK........",
    "..KHHGFIIIIIIHK.........",
    ".KHHOHGIIIIIHK..........",
    "KHHOIIHGIIIHK...........",
    "KHJOOIIHGIHK............",
    "KHHJOOIIHGHK............",
    ".KHHJJOIHHK.............",
    ".KHHOOJHHK..............",
    ".KHHHOHJK...............",
    "..KKHHHK................",
    "....KKK................."
  ] };
  const white = { x: -11, y: -11, rows: [
    ".......KKKKKKKKK.......",
    ".....KKcwwwwwccAKK.....",
    "....KcwwwwwwwwwccAK....",
    "...KwwWWWWWWwwwwwAAK...",
    "..KwWWWWWWWWwwwwwwAAK..",
    ".KcWWWWWWWWWwwwwwwAASK.",
    ".KwWWWWWWWWwwwwwwwwASK.",
    "KcwWWWWWWwwwwwwwwwwASSK",
    "KcwwwwwwwwwwwwwwwwwASSK",
    "KcwwwwwwwwwwwwwwwwwASSK",
    "KcwwwwwwwwwwwwwwwwwASSK",
    "KcwwwwwwwwwwCCCCCwwSSBK",
    "KcwwwwwwwwwCCCCCCCwSSBK",
    "KAcwwwwwwwCCCCCCCCCSSBK",
    "KAAwwwwwwwCCCCCCCCCSBBK",
    "KAAAwwwwwwCCCCCCCCCBBBK",
    ".KAAAAwwwwwCCCCCCCBBBK.",
    ".KSAAAAAwwwwCCCCCBBBBK.",
    "..KSSAAAAASSSSCSBBBBK..",
    "...KSSSSSSSSSSBBBBBK...",
    "....KBSSSSSBBBBBBBK....",
    ".....KKBBBBBBBBBKK.....",
    ".......KKKKKKKKK......."
  ] };
  const stripe = { x: -11, y: -11, rows: [
    ".......KKKKKKKKK.......",
    ".....KKCWWWCCCCAKK.....",
    "....KCWWWWWWWCCCCAK....",
    "...KWWWWWWWWWCCCCUNK...",
    "..KWWWWWWWWWWWLLLLLLK..",
    ".KCWWWWWWWWWWLLLLUUNNK.",
    ".KWWWWWWWWWLLLLLLUUNNK.",
    "KCWWWWWWWWLLLLLLLUUNNNK",
    "KCWWWWWWWLLLLLLLLUUNNNK",
    "KULLLWWWLLLLLLLLUUUNNNK",
    "KUULWLLLLLLLLLLLUUUNNNK",
    "KUULLLLLLLLLLLLUUUNNNNK",
    "KUUULLLLLLLLLUUUUUNNNNK",
    "KNUUUULLLLLUUUUUUNNNNVK",
    "KNNUUUUUUUUUUUUUNNNNNVK",
    "KNNNUUUUUUUUUUNNNNNNBBK",
    ".KNNNNUUUUUUNNNNNNBBBK.",
    ".KNNNNNNNNNNNNNNSBBBBK.",
    "..KNNNNNNNNNNNSSBBBBK..",
    "...KVNNNNNNSSSBBBBBK...",
    "....KVVVSSSBBBBBBBK....",
    ".....KKBBBBBBBBBKK.....",
    ".......KKKKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const t = frame % 60;
    const back=pulse(t,2,8,10,14),jab=pulse(t,10,14,16,25);
    const move=pulse(t,14,20,50,58),p=pulse(t,20,43,47,55);
    const d=1-(1-p)**2,u=Math.round(-5+2*jab-2*back);
    paint(cue,u,-u);
    const x=23+Math.round(2*move-7*d),y=26-Math.round(3*move+11*d);
    paint(white,x,y);
    turn(stripe,0,0,d*2.15*180/Math.PI,43+Math.round(4*d),9-Math.round(5*d),true);
    return canvas;
  };
})();
return billiard_iso;
},
function(){
const dropattack_iso = (() => {
  // 急降下攻撃　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };
  const left = { x: 1, y: 33, rows: [
    "......................KKK........",
    "....................KKSSSKK......",
    "..................KKSSAAASSKK....",
    "................KKSSAAAAAAAASK...",
    "..............KKSSAAAAAAAAASDK...",
    "...........KKKSSAAAAAAAAAAASK....",
    ".........KKDSSAAABBBBAAAAASDK....",
    ".......KKDSAABBBBAAAAAAAAASK.....",
    ".....KKDSAAAAABAAAAAAAAAAASDKK...",
    "...KKDSAAAADAAABAAAAAAAAAAAASDKK.",
    ".KKDSAAAAAAADAABAAAAAAAAAAAAAASDK",
    "KDSCAAAAAAAAADAABADDDAAAAAAAASDK.",
    "KDBSCCAAAAAAAADDDDAAADAAAAAASDK..",
    "KDBBBSCCAAAAAAAAAAAAAADDAASSDDK..",
    "KDBBBBBSCCAAAAAAAAAAAAAADSSDDK...",
    "KDBBSBBBSSCCAAAAAAAAAAAAADDDK....",
    "KDBBBSSBBBSSCCAAAAAAAAAAAASK.....",
    "KDBBBBBSSBBSSSCCAAAAAAAAAAASK....",
    "KDBBBBBBBSSBBSSSCCAAAAAACCSSSK...",
    "KDDDBBBBBBBSBBBSSSCCAACCSSSSDDK..",
    ".KKDDDBBBBBBBBBBSSSSCCSSSSBBDDK..",
    "...KKDDDBBBBBBBBBBSSSSSSBBBBDDK..",
    ".....KKDDDBBBBBBBBBBSSBBBBBBDDK..",
    ".......KKDDDBBBBBBBBBBBBBBBBDK...",
    ".........KKKDDBBBBBBBBBBBBDDDK...",
    "............KKDDBBBBBBBBDDDDDK...",
    "..............KKDDBBBDDDDDKKK....",
    "................KKDDDDKKKK.......",
    "..................KKKK..........."
  ] };
  const right = { x: 25, y: 31, rows: [
    ".........KK...................",
    "........KDDKK.................",
    "......KKDASDDKK...............",
    ".....KDDAAAASDDKK.............",
    "....KDAAAAAAAASDDKK...........",
    "...KDAAAAAAAAAAASDDKK.........",
    "..KDSAAAAAAAAAAAAASSDKK.......",
    "..KDAAAAAAAAAAAAAAAASSDKK.....",
    ".KDSAAAAAAAAAAABBAAAAASSDKK...",
    ".KDAAAAAAAAAAABAABBAAAAASSDKK.",
    "KDSSAAAAAAAAABAAAAAAAAAAACCSDK",
    ".KKDSSAAAAAABAAAAAAAAAACCSSBDK",
    "...KKDSSAAAADDDAAAAAACCSSBBBDK",
    "....KDSSADDDAAADAAACCSSBBBBBDK",
    "...KDSSAAAAAAAADACCSSBBBBBBBDK",
    "..KDSAAAAAAAAAACDSSBBBBBBSBBDK",
    ".KDSAAAAAAAAACCSDBBBBBBSSBBBDK",
    "KDSAAAAAAAACCSSDBBBBBSSBBBBBDK",
    ".KDSAAAAACCSSSBDBBBSSBBBBBDDDK",
    "..KSAAACCSSSBBDBBBBBBBBBDDDKK.",
    "..KDSCCSSSBBBBBDBBBBBBDDDKK...",
    "...KSSSSBBBBBBBBDBBDDDDKK.....",
    "...KDSBBBBBBBBBBBDDDKKK.......",
    "...KDBBBBBBBBBBDDDKK..........",
    "...KDDBBBBBBDDDKKK............",
    "...KDDBBBBDDDKK...............",
    "...KDDBBDDDKK.................",
    "...KDDDDKKK...................",
    "...KDDKK......................",
    "....KK........................"
  ] };
  const ball = { x: 9, y: 0, rows: [
    "..............KKKKKKKKK..............",
    "...........KKKAAAAAAAAAKKK...........",
    ".........KKACAAAAAAAAAAAASKK.........",
    "........KAAAACCCCCAAAAAAAASSK........",
    ".......KCAACCCCCCCAAAAAAAAASSK.......",
    "......KAACWWWCCCCCAAAAAAAAAASSK......",
    ".....KAAWWWWWWCCCCAAAAAAAAAAASSK.....",
    "....KAAWWWWWWCCCCAAAAAAAAAAAAASSK....",
    "...KAAWWWWWWWCCCCAAAAAAAAAAAAASSBK...",
    "..KAAAWWWWWWCCCCAAAAAAAAAAAAAAASBBK..",
    "..KAAWWWWWWCCCCAAAAAAAAAAAAAAAAASBK..",
    ".KAAACWWWCCCCCAAAAAAAAAAAAAAAAAASBBK.",
    ".KAAACCCCCCCAAAAAAAAAAAAAAAAAAAASBBK.",
    ".KAAACCCCCAAAAAAAAAAAAAAAAAAAAAASBBK.",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBDK",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBDK",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDDK",
    "KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDDK",
    "KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCDDDK",
    "KSSAAAAAAAAAAAAAAAAAAAAAAAAAAABBCDDDK",
    ".KSSAAAAAAAAAAAAAAAAAAAAAAAAAABCDDDK.",
    ".KSSSSAAAAAAAAAAAAAAAAAAAAAAABBCDDDK.",
    ".KSSSSSAAAAAAAAAAAAAAAAAAAAABBCDDDDK.",
    "..KSSSSSSAAAAAAAAAAAAAAAAABBBBCDDDK..",
    "..KBSSSSSSAAAAAAAAAAAAAAABBBBCDDDDK..",
    "...KBBSSSSSSSAAAAAAAAABBBBBCCDDDDK...",
    "....KBBBSSSSSSSSSBBBBBBBBBCDDDDDK....",
    ".....KBBBBBBBBBBBBBBBBBBBSDDDDDK.....",
    "......KBBBBBBBBBBBBBBBBSSDDDDDK......",
    ".......KDBBBBBBBSSSSSSSDDDDDDK.......",
    "........KDDDDBBBDDDDDDDDDDDDK........",
    ".........KKDDDDDDDDDDDDDDDKK.........",
    "...........KKKDDDDDDDDDKKK...........",
    "..............KKKKKKKKK.............."
  ] };
  const arrow = { x: 12, y: 6, rows: [
    "................KKKKKK.........",
    ".........KKKKKKKooooooK........",
    "........KoooooooGGGGGoK........",
    ".......KMooGGYYGGGYYGoK........",
    ".......KMooYYYYYYYGGGoK........",
    ".......KMooYYYYGGGGGGoK........",
    ".......KMooYYYYGGGGGGoK........",
    ".......KMooYYYYGGGGGGoK........",
    ".......KMooYYYYGGGGGGoK........",
    ".......KMooYYYYGGGGGGoK........",
    ".......KMooYYYYGGGGGGoK........",
    ".......KMooYYYYGGGGGGoK.....KK.",
    ".......KMooYYYYGGGGGGoK.KKKKooK",
    ".......KMooYYYYGGGGGGoKKoooooK.",
    "......KKMooYYYYGGGGGGoooGGGoK..",
    "..KKKKoooooYYYYGGGGGGGGGGGoK...",
    ".KoooooooGGYYYYGGGGGGGGGGooK...",
    "KMMooGGYYYYYYYYGGGGGGGGGooK....",
    ".KMMooGGYYYYYYYYGGGGGGGooK.....",
    "..KMMMooGGYYYYYYGGGGGGooK......",
    "...KKMMooGGGYYYYYGGGGooK.......",
    ".....KMMoooGGGYYYGGGooK........",
    "......KMMooooGGGYYGooK.........",
    ".......KMMMoooGGGGooK..........",
    "........KKMMooooGoooK..........",
    "..........KMMooooooK...........",
    "...........KMMMoooK............",
    "............KKMMoK.............",
    "..............KMK..............",
    "...............K..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const t = frame % 56;
    const f=pulse(t,10,20,37,50),crack=pulse(t,19,25,36,47);
    const h=Math.round(f*f*15)-1,gap=Math.round(5*crack);
    turn(left,3,52,.09*crack*180/Math.PI,-gap,0,true);
    turn(right,52,50,-.09*crack*180/Math.PI,gap,0,true);
    paint(ball,0,h);
    paint(arrow,0,h+Math.round(2*Math.sin(t*Math.PI/7)));
    if(t>=19&&t<36)for(let i=0;i<6;i++){
      const s=(t-19)/17,d=i%2?1:-1;
      const x=Math.round(27+d*(12+(10+i)*s)),y=43-Math.round((8+i*3)*Math.sin(Math.PI*s));
      disc("B",x,y,2);
      line("A",x-1,y-1,x+1,y-1);
    }
    return canvas;
  };
})();
return dropattack_iso;
},
function(){
const colorwheel_iso = (() => {
  // 配色を選ぶ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", c: "#258ee8", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    F: "#fff2ce", z: "#9cffe7"
  };
  const spectrum = { x: 2, y: 4, rows: [
    ".....................KKKKKKKKKKKKKKK.....................",
    "..................KKKEEEEEEEEEEEEEEEKKK..................",
    "...............KKKEEEEPPPPPPPPPPPPPEEEEKKK...............",
    ".............KKEEEEPPPPPPPPPPPPPPPPPPPEEEEKK.............",
    "............KggEPPWPPPPPPPPPPPPPPPPPPPPPPEOOK............",
    "..........KKggiiWWPPPPRRRRRRRRRRRRRPPPPPPYYOOKK..........",
    ".........KgggiWWPPPRRRRRRRRRRRRRRRRRRRPPPYYYOOOK.........",
    "........KggiWWiiiRRRRRRRRRRRRRRRRRRRRRRRYYYYYYOOK........",
    ".......KggiWiiihhhRRRRRRRRRRRRRRRRRRRRRGGGYYYYYOOK.......",
    "......KggiWiiihhhhRRRRRRRRREEERRRRRRRRRGGGGYYYYYOOK......",
    ".....KggiWiihhhhhhhRRREEEEEEEEEEEEERRRGGGGGGGYYYYOOK.....",
    "....KggiWiihhhhhhhhhEEEEEEDDDDDEEEEEEGGGGGGGGGYYYYOOK....",
    "....KgiWiihhhhhhhhggEEDDDDDDDDDDDDDEEOOGGGGGGGGYYYYOK....",
    "...KggiiihhhhhhhhgggDDDDAAFFFFFAADDDDOOOGGGGGGGGYYYOOK...",
    "..KggiiiihhhhhhhggDDDDFFFFFFFFFFFFFDDDDOOGGGGGGGYYYYOOK..",
    "..KgiiiihhhhhhhggDDDFFFFFFFFFFFFFFFFFDDDOOGGGGGGGYYYYOK..",
    ".KggiiiihhhhhhggDDAFFFFFFFFFFFFFFFFFFFADDOOGGGGGGYYYYOOK.",
    ".KggiiihhhhhhggDDAFFFFFFFFFFFFFFFFFFFFFADDOOGGGGGGYYYOOK.",
    ".KgiiiihhhhhhggDAFFFFFFFFFFFFFFFFFFFFFFFADOOGGGGGGYYYYOK.",
    "KggiiihhhhhhggDDFFFFFFFFFFFFFFFFFFFFFFFFFDDOOGGGGGGYYYOOK",
    "KggiiihhhhhhggDAFFFFFFFFFFFFFFFFFFFFFFFFFADOOGGGGGGYYYOOK",
    "KgiiiihhhhhggDDFFFFFFFFFFFFFFFFFFFFFFFFFFFDDOOGGGGGYYYYOK",
    "KgiiiihhhhhggDAFFFFFFFFFFFFFFFFFFFFFFFFFFFADOOGGGGGYYYYOK",
    "KgiiiihhhhhggDAFFFFFFFFFFFFFFFFFFFFFFFFFFFADOOGGGGGYYYYOK",
    "KgiiiihhhhhggDAFFFFFFFFFFFFFFFFFFFFFFFFFFFADNNUUUUULLLLNK",
    "KbddddcccccbbDAFFFFFFFFFFFFFFFFFFFFFFFFFFFADNNUUUUULLLLNK",
    "KbddddcccccbbDAFFFFFFFFFFFFFFFFFFFFFFFFFFFADNNUUUUULLLLNK",
    "KbddddcccccbbDAFFFFFFFFFFFFFFFFFFFFFFFFFFFADNNUUUUULLLLNK",
    "KbbdddccccccbbAAFFFFFFFFFFFFFFFFFFFFFFFFFAANNUUUUUULLLNNK",
    "KbbdddccccccbbDAFFFFFFFFFFFFFFFFFFFFFFFFFADNNUUUUUULLLNNK",
    "KDbddddccccccbbAAFFFFFFFFFFFFFFFFFFFFFFFAANNUUUUUULLLLNDK",
    "KDbbdddccccccbbDAAFFFFFFFFFFFFFFFFFFFFFAADNNUUUUUULLLNNDK",
    "KDbbddddccccccbbAAAFFFFFFFFFFFFFFFFFFFAAANNUUUUUULLLLNNDK",
    "KDDbddddcccccccbbAAAFFFFFFFFFFFFFFFFFAAANNUUUUUUULLLLNDDK",
    "KDDbbddddcccccccbbAAAAFFFFFFFFFFFFFAAAANNUUUUUUULLLLNNDDK",
    ".KDDbbdddccccccccbbbAAAAAAFFFFFAAAAAANNNUUUUUUUULLLNNDDK.",
    ".KDDDbddddccccccccbbZZAAAAAAAAAAAAAZZNNUUUUUUUULLLLNDDDK.",
    ".KDDDbbddddcccccccccZZZZAAAAAAAAAZZZZUUUUUUUUULLLLNNDDDK.",
    "..KDDDbbddddcccccccXXXZZZZZZZZZZZZZXXXUUUUUUULLLLNNDDDK..",
    "..KDDDDbbdddddccccXXXXXXXXXZZZXXXXXXXXXUUUULLLLLNNDDDDK..",
    "...KDDDDbbdddddcccXXXXXXXXXXXXXXXXXXXXXUUULLLLLNNDDDDK...",
    "....KDDDDbbddddddXXXXXXXXXXXXXXXXXXXXXXXLLLLLLNNDDDDK....",
    "....KDDDDDbbbdddzzzXXXXXXXXXXXXXXXXXXXzzzLLLNNNDDDDDK....",
    ".....KDDDDDDbbddzzzzzzXXXXXXXXXXXXXzzzzzzLLNNDDDDDDK.....",
    "......KDDDDDDbbZzzzzzzzzzzzzzzzzzzzzzzzzzZNNDDDDDDK......",
    ".......KDDDDDDDZZZZzzzzzzzzzzzzzzzzzzzZZZZDDDDDDDK.......",
    "........KDDDDDDDDDZZZZzzzzzzzzzzzzzZZZZDDDDDDDDDK........",
    ".........KDDDDDDDDDDDZZZZZZZZZZZZZZZDDDDDDDDDDDK.........",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..........",
    "............KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK............",
    ".............KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.............",
    "...............KKKDDDDDDDDDDDDDDDDDDDDDKKK...............",
    "..................KKKDDDDDDDDDDDDDDDKKK..................",
    ".....................KKKKKKKKKKKKKKK....................."
  ] };
  const knob = { x: -8, y: -8, rows: [
    ".....KKKKKKK.....",
    "....KYYYYYYGK....",
    "...KYYYYWCCGGK...",
    "..KYYWWWWWCCGGK..",
    ".KYYWWWWWWWCAGOK.",
    "KGYWWWWWWWWWAAOHK",
    "KYYWWWWWWWWWAAOOK",
    "KGYWWWWWWWWWABOOK",
    "KGYCWWWWWWWAABOHK",
    "KGGACWWWWWAABBOHK",
    "KGGGAAAAAAABBOHHK",
    "KOGGGAAAABBBOHHHK",
    ".KOOGGBBBBBOHHHK.",
    "..KOOOOOOOOHHHK..",
    "...KOOOOHHHHHK...",
    "....KHHHHHHHK....",
    ".....KKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const t = frame % 72;
    const a=t*Math.PI/36-Math.PI/2,n=Math.floor((t+6)/12)%6;
    const color=["R","G","U","X","c","h"][n],side=["E","O","N","Z","b","g"][n],light=["P","Y","L","z","d","i"][n];
    paint(spectrum);
    disc(side,30,28,11,9);
    disc(color,30,26,10,8);
    disc(light,28,23,5,4);
    line("W",24,22,28,22);
    line("W",24,23,27,23);
    paint(knob,30+Math.round(23*Math.cos(a)),28+Math.round(20*Math.sin(a)));
    return canvas;
  };
})();
return colorwheel_iso;
}
]);
