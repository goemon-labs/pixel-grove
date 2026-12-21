window.pixelBatch("101-iso",[
function(){
const pirate_iso = (() => {
  // 隻眼の海賊船長　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", s: "#f39964",
    a: "#202e63", t: "#ffdab3", Z: "#10959a", T: "#ea9647",
    F: "#fff2ce", J: "#aa5128", j: "#482333"
  };
  const coat = { x: 3, y: 23, rows: [
    "...........................KK.....................",
    ".......................KKKKKMK....................",
    "...................KKKKKKKMMKMK...................",
    "...............KKKKKKKKMMMMEEKKKK.................",
    "...........KKKKMKKKMMMMEEEEEEEKKEKK...............",
    ".....KKKKKKMMKKKMMMEEEEEEEEEEFFFKEEKKK............",
    "....KRRREEKKKMMEEEEEEEEEEFFFFFFGMKEEGEKKK.........",
    "...KRPPPREEKEEEEEEEEFFFFFFFFFFFGMMKGGGEEEKK.......",
    "..KRPPPPPREEKEEEEFFFFFFFFFFFFFFGEMMKGGPPEEEKK.....",
    ".KMRPPPPPREEMKEGEEFFFFFFFFFFFFFGEEMKGGPPPPEEEKK...",
    ".KRRPPPPPRREMKEEGEFFFFFFFFFFFFGEEEMKGPPPPPPPEEEK..",
    ".KRRPPPPPRREMKRRGEEFFFFFFFFFFFGEEEMMKPPPPPPPPEEMK.",
    ".KRRPPPPPPREEKRRRGREFFFFFFFFFFGEEEEMKPPPPPPPPREEK.",
    ".KRRPPPPPPREEMKRRRGEFFFFFFFFFFGEEEEMKRPPPPPPPREEK.",
    ".KMRRPPPPPRREMKRRRRGEFFFFFFFFEGEEEEMKRRRPPPPRREEMK",
    ".KMRRPPPPPRREMKRRRRGEFFFFFFFFEGEEjjMKERRRRRRREEMK.",
    ".KMRRPPPYPRREMKRRRRRGEFFFFFFFEGjjjjjMKMERRRREEEMK.",
    "..KRYTTTTTTTYMKjjjRRRGEGYYYGGGjjjjjjjKMMMEEEEMMMK.",
    "..KTTTTTTTTTTTKjjjjjjjjGGHHHHGjjjjjjMKKMMMMMMMMK..",
    "..KGTTTTTTTTTHKjjjjjjjjGGHHHHGjjjjjEMKKKKKMMKKK...",
    "..KGTTTTTTGGOHKjjjjjjjjGGHHHHGjjjEEEMKMK..KK......",
    "..KOTTTTTTGGOHKjjjjjjjjGGGGGGGjEEEEEMMKK..........",
    "..KOGGGGTGOOHHKRRRjjjjjGGGGGGGEGEEMMMMKMK.........",
    "..KKGGGGGGOOHsKRRRREEMGjjjjEEEEMGMMMMMKMK.........",
    ".KMEKtttGttsssKEEMMMMMGMMMMMMMMMMMMMKKMMMK........",
    ".KMEKsttttsssHKMMMMMKKKKKKMMMMMMKKKKKMMMMK........",
    ".KMEKsssssssHHKMKKKKKKJJJJKKKKKKJJHHJKKKK.........",
    "KMMMMKsssssHHKKKOOOHKKJJJJJJJJJJJHHjJK............",
    "KMMKKKKHsHHHKOOOOHHHKKJHJJJJJJJHHHjjJK............",
    ".KK....KKKKKOOOOOHHKKKHJJHHHHHHHjjJJjK............",
    ".......KJHOOOOOOOHJJHKjJJJJjjjjjJJJjjK............",
    ".......KJHHHHHHHHHJJHKjHJJJJJJJJHHjjjK............",
    "......KJJJJJJJJJJJJHHJKHHHHJJJJJjjjjK.............",
    "......KJJJJJJJJJJJHHjJKKHHHHHHHHjjjK..............",
    "......KJHJJJJJJJHHHjjJK.KKKHHHHHKKK...............",
    "......KHJJHHHHHHHjjJJjK....KKKKK..................",
    "......KjJJJJjjjjjJJJjjK...........................",
    "......KjHJJJJJJJJHHjjjK...........................",
    ".......KHHHHJJJJJjjjjK............................",
    "........KHHHHHHHHjjjK.............................",
    ".........KKKHHHHHKKK..............................",
    "............KKKKK................................."
  ] };
  const captain = { x: 0, y: -1, rows: [
    "..............................KK..................",
    "............................KKOOKKK...............",
    "..........................KKOOGGGGOK..............",
    "........................KKOOGGaaaaaOK.............",
    "......................KKOOGGaaaaaaaaOK............",
    "....................KKOOGGaaaBBaaaaaaOK.........K.",
    "...................KOOGGaaaBBBYGGaaaaaOK.......KOK",
    "..................KOGGaaaBBBGYYYGGGaaaaOK.....KOOK",
    ".................KOGaaaBBBBaYWWYGGGaaaaaOK...KOOOK",
    "................KOGaaaBBBBaGYWWYGGGOaaaaOOK.KOOaK.",
    ".KK...........KKOGOaaBBBBaaGYYYGGGGOaaaaaOOKOOaaK.",
    "KOOKKKK.....KKJKOGaaBBBBBaaGGGGGGGGOaaaaaaOOOaaOK.",
    ".KGGOOOKKKKKJJKOGaaaBBBBaaaGGGGGGGOHaaaaaaaOaaaOK.",
    ".KOaGGGGOOOKKKOGaaaBBBBaaaaGGGGGGOOHaaaaaaaaaaaOK.",
    "..KOaaaaGGGGOOGOaaBBBBBaaaaaGGGGOOHaaaaaaaaaaaOK..",
    "..KOaaaaaaaaGGOaaBBBBBaaaaaaOOOOOHHaaaaaaaaaaaOK..",
    "...KYaaaaaBBBBBBBBBBBBaaaaaaaaHHHaaaaaaaaaaaOOOK..",
    "...KOYaaaaaBBBBBBBBBBaaaaaaaaaaaaaaaaaaaaaOOOKK...",
    "....KOYaaaaaBBBBBBBBaaaaaaaaaaaaYYYaaaaaOOOKK.....",
    "....KOOYaaaaBBBBBBBBaaaaaaaaYYYYaaaaaOOOOKK.......",
    ".....KOOYYYaaBBBBBBaaaaaYYYYaaaaaOOOOOOKKtK.......",
    "....KKOOOOaYYYYaaaaaYYYYaaaaaOOOOOOOKKKWWKtK......",
    "....KJKOOOOOOaaYYYYYaaaaaOOOOOOOKKKKtKKWWKtK......",
    "....KHJKKOOOOOOOOaaaaOOOOOOOKKKKKKKKKKKKKKtK......",
    "....KHJJJKKKKOOOOOOOOOOOKKKKKKKKKKKKKKZZZKKtK.....",
    "....KHJJJJJJJKKKKOOOKKKKKKKKKKKKKtttKKKKKKttK.....",
    ".....KHJJJJJJJHHHKKKttKKKKKKKKKKKtttttttttttK.....",
    ".....KHHHJJJJHGGGHtttttKKKKKKKKKtttttPPPPPtK......",
    ".....KjHHHHJHGYYYGHtttttKKKKKKKttttttPPPPPtK......",
    "......KHHHHHGYJJJGGHtttttKKKKKtttttttttttttK......",
    ".......KjHHHGGJJJGGHsttttttttttttttttHttttK.......",
    "........KjHHGGJJJGGHsstttttttttHHttHHttttK........",
    ".........KjHGGJJJGGHsssttttttttttHHtttttK.........",
    "..........KHGGJJJGGHsssstttttttttttttttK..........",
    "...........KHGGGGGHjjssssstttttttttttsK...........",
    "............KHGGGHjjjjjssssssstttsssKK............",
    "..............HHHjjjjjjjjjsssssssKKK..............",
    ".................KKKKKKKKKKKKKKKK................."
  ] };
  const feather = { x: -1, y: 0, rows: [
    ".KKKK.......K........",
    "KMMMMKKKKK.KMK.......",
    "KMMRRRMMMMKKMMK......",
    "KMMMPPRRRRMKKMMK.....",
    ".KMMRRPPRRRMMMMMK....",
    ".KMMMRRRPPRRMMRMK....",
    ".KMMMRERRRPRRMRRMK...",
    "..KMMMREERRPRRMRRMK..",
    "...KMMMRREERPRRRRMMK.",
    "..KKKKMMRRREEPRRRRMK.",
    ".KMMMMMMMMRRRERRRRMK.",
    "..KMMMMRRRRRRRERRRMK.",
    "...KMMMMMRRRRRRERRMMK",
    "....KKMMMMMMRRRRERMMK",
    "......KMMMMMMMMMREMMK",
    ".......KKKKKMMMMMMEMK",
    "............KKKKKKKK."
  ] };
  const hook = { x: 43, y: 15, rows: [
    ".........KKKKK.......",
    "......KKKGGGOOK......",
    ".....KGGGGGGGOOKK....",
    "....KGGWWWWWGGGOOK...",
    "...KGGWGGOOHGGGGOOK..",
    "..KGGWOOHHHHHGGGGOHK.",
    "..KGWGOHHHHKHHGGGOOK.",
    ".KGWGOOHKKK.KHGGGGOHK",
    "KGWGOOHHK....KGGGGGGK",
    "KGWGOHHK.....KGGGGGGK",
    "KGWGOHK......KGGGGGHK",
    "KWGGOHK.......KGGGGK.",
    "KWGGOHK........KKGK..",
    "KGGGOHK..........K...",
    "KGGGOHK..............",
    "KGGGOHK..............",
    "KGGGGOOKKKKK.........",
    "KHGGGYGGGGYYKK.......",
    "KHHYYOGGGGOOYYK......",
    ".KYYOOGGGGOOOYYK.....",
    ".KOYYYOOOOOOYYHK.....",
    ".KOYYYYYYYYYOHHK.....",
    ".KOGGGGGGGOOOHHK.....",
    ".KOOOGGGGGOOOJHK.....",
    ".KOOOOOOOOOOOJHK.....",
    ".KJOOOOOOOOOOHHK.....",
    ".KJOOOOOOOJJHHHK.....",
    "..KKOOOOOOJJHKK......",
    "....KKKKOKKKK........",
    "........K............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const lift = Math.max(0,Math.sin(t*Math.PI/18));
    paint(coat);
    paint(captain);
    turn(feather,16,14,0.15*Math.sin(t*Math.PI/9)*180/Math.PI,0,0,true);
    paint(hook,2,-Math.round(5*lift));
    return canvas;
  };
})();
return pirate_iso;
},
function(){
const slimeking_iso = (() => {
  // 王冠スライム　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", j: "#602237"
  };
  const jelly = { x: -28, y: 5, rows: [
    ".....................KKKKKKKKKKKKK.......................",
    "...................KKLLLLLLLLLLLLUKK.....................",
    ".................KKLLLLLLLLLLLLLLLLLKK...................",
    "...............KKLLLLLLLLLLLLLLLLLLLLUKK.................",
    "..............KLLLLLLLLLLLLLLLLLLLLLLLUUK................",
    ".............KLLLLLLLLLLLLLLLLLLLLLLLLLUUKK..............",
    "............KLLLLLLLLLLLLLLLLLLLLLLLLLLUUUNKK............",
    "...........KLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUNNK...........",
    "..........KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNK..........",
    ".........KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNK.........",
    "........KLLLUULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNK.........",
    "........KLLLULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNK........",
    ".......KLLLULLLLLLWLLLLLLLLLLLLLLLLLLLLLLLLUUUNNK........",
    ".......KLLLLLLLLWWWWLLLLLLLLLLLLLLLLLLLLLLLLUUNNNK.......",
    ".......KLLLLLLLWWWWWLLLLLLLLLLLLLLLLLLLLLLLLLUNNNK.......",
    "......KLLLLLLLWWWWWWLLLLLLLLLLLLLLLLLLLLLLLLLUNVNNK......",
    "......KLLLLLLYWWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLNVNNK......",
    ".....KNLLLLLLWWWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLKKVNNNK.....",
    "....KNNLULLLYWWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLKKWKNNNK.....",
    "....KNULULLLYWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKKUNNNK....",
    "...KNUUUULLYLLWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKVVKUUNNK....",
    "...KUUULLLLYLLLLLLLLLLLLLLLLLKKKLLLLLLLLLLLLLKKUUUUNNK...",
    "..KUULLLLLLLLLLLLLLLLLLLLLLLKKWWKLLLLLLLLLLLLLUUUUUUNK...",
    "..KUULLLLLLLLLLLLLLLLLLLLLLLKKWWKLLLLLLLLLLLLUPPPPPUNK...",
    ".KUULLLLLLLLLLLLLLLLLLLLLLLLKKKKKLLLLLLLLLLLLUPPPPPUUNK..",
    ".KUULLLLLLLLLLLLLLLLLLLLLLLLKVVVKLLLLKKKKKKKKUUUUUUUUNK..",
    "KNUULLLLLLLLLLLLLLLLLLLLLLLLLKKKLLLLWWWKKKWWWUUUUUUUUNNK.",
    "KNUUULLWWLLLLLLLLLLLLLLLLLLLLLLLLLLLWWWKKKWWKUUUUUUUUNNK.",
    "KNUUULYYYLLLLLLLLLLLLLLPPPPPPLLLLLLLKWKKRRWKKUUUUUUUUNNNK",
    "KNUUUUYYYLLLUUULLLLLLLLPPPPPPLLLLLLLLWKRRRWKUUUUUUUUUNNNK",
    "KNUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLRRRRRUUUUUUUUUUNNNK",
    "KNNUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLUUURRRUUUUUUUUUUNNNNK",
    "KNNUUUUUUUUUUUUUUUUUUUUULLLLLLLUUUUUUUUUUUUUUUUUUUUUNNNNK",
    "KNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVNK",
    "KNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVNK",
    "KVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVVK",
    "KVNNNNNUULLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVVK",
    "KVVNNNNNNUULLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNUNNNNVVVVK",
    ".KVVNNNNNNUUULLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVVVK.",
    ".KVVVVNNNNNNNUULLLLLLLLUUUUUUUUUUUUUUUUUUUNUUNNNNVVVVVVK.",
    "..KVVVVNNNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVVVVVK..",
    "...KVVVVVNNNNNNNNNNUUUUUUUUUUUUUUUUUNUUNNNNNNNVVVVVVVK...",
    "....KKVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVKK....",
    "......KKVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVKK......",
    "........KKVVVVVVVVVVVNNNNNNNNNNNNNVVVVVVVVVVVVVKK........",
    "..........KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK..........",
    "..............KKKKKVVVVVVVVVVVVVVVVVVVKKKKK..............",
    "...................KKKKKKKKKKKKKKKKKKK..................."
  ] };
  const crown = { x: -19, y: -10, rows: [
    ".................KKK...................",
    "................KYYYK..................",
    "...............KYWYYGK.................",
    "...............KYYYYOK.................",
    "...............KGYGGHK............KKK..",
    "...............KHOOYYYK..........KYYYK.",
    "....K..........KHOYWYYGK........KYWYYGK",
    "..KKHKK.......KHOOYYYYOK.......KKYYYYOK",
    ".KYYYOHK.....KHOOOGYGGHHK....KKHHGYGGHK",
    "KYWYYGOHKK...KHOOOGOOHGHHK.KKHHOOOOOHK.",
    "KYYYYOOOHHKKKHOOOGYGGGGOHHKHHHOOOOGKK..",
    "KGYGGHOOOHHHKOOOGYGGGGGGOHHHHOOOOGGK...",
    ".KOOHGOOOOHHOOOGYGGGGGGGGOHOOOOOGGOK...",
    "..KOGYOOOOjjjOGYGGGGGGGGGGOjjOOGGGOK...",
    "..KOOGYOjjjjOGYGGGGGGGGGGGGjjjOGGGOK...",
    "...KOGYGjjjOGGYGGGGGGMGGGGGOjOGGGGOK...",
    "...KOGGYGjOGGYGGGGGGMRMGGGGGOGGGGOK....",
    "...KOOGYGOGGYGGGGGGGMRRMGGGGGGGGGOK....",
    "....KOGGYGGYGGGGGGGMPPRRMGGGGGGGGOK....",
    "....KOOGYGYGGGGGGGMMWPRRMMGGGGGGGOK....",
    "....KOOGGYGGGGGGGGMRPPRRRMMGGGGGOOK....",
    "....KOHOGGGGGGGGGMMRRRRRRMGGGGGHHK.....",
    ".....KOHHOGGGGGGGGMMRRRRMMGGGHHOOK.....",
    ".....KOYYHHOGGGGGGGMMRRRMGHHHOYYOK.....",
    "......KOOYYYHHHHHOGGMMRMHHOYYYOKK......",
    ".......KKOOOYYYYYYHHHMMMYYYOOKK........",
    ".........KKOOOOOOOYYYYMYOOKKK..........",
    "...........KKKKKKOOOOOOOKK.............",
    ".................KKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 26, 1, 1);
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
    const dy = [0,0,1,2,2,0,-3,-5,-6,-6,-5,-3,0,3,4,3,1][t] || 0;
    const squash = Math.max(0,dy);
    const w = jelly.rows[0].length+2*squash, h = jelly.rows.length-squash;
    for (let j=0;j<h;j++) {
      const row = jelly.rows[Math.floor(j*jelly.rows.length/h)];
      for (let i=0;i<w;i++) {
        const color = row[Math.floor(i*row.length/w)];
        if (color!==".") dot(jelly.x+i-squash,jelly.y+j+dy,color);
      }
    }
    const crownY = [0,0,1,1,2,0,-2,-4,-6,-7,-7,-6,-4,-1,2,4,3,0][t] || 0;
    paint(crown,0,crownY);
    return canvas;
  };
})();
return slimeking_iso;
},
function(){
const panda_iso = (() => {
  // 笹を食べるパンダ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", q: "#2d1c31",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };
  const panda = { x: -2, y: -2, rows: [
    ".................................KKKKK............",
    "..............................KKKBBBBBKKK.........",
    ".............................KBBBBBBBBBBDK........",
    "............................KBBBBBBBBBBBDDK.......",
    "......KKKKKKK......KKKKKKKKKKKKKBBBBBBBBBDDK......",
    "....KKBBBBBBDKK.KKKWWWWWWWWWWWWWKKKBBBBBBDDDK.....",
    "...KBBBBBBBBBDDKWWWWWWWWWWWWWWWWWWWKKKBBDDDDK.....",
    "..KBBBBBBBBBBDDDKWWWWWWWWWWWWWWWWWWWWWKKDDDDK.....",
    "..KBBBBBBBBBBDDDKWWWWWWWWWWWWWWWWWWWWWWWKDDDK.....",
    ".KBBBBBDDDDDDDDDDKWWWWWWWWWWWWWWWWWWWWWWWKDqK.....",
    ".KBBBBDDDDDDDDDDDKWWWWWWWWWWWWWWWWWWWWWWWWKqK.....",
    "KBBBBBDDDDDDDDDDDDKWWWWWWWWWWWWWWWWWWWWWWWWKK.....",
    "KBBBBDDDDDDDDDDDDqKWWWWWWWWWWWWWWWWWDDDDDWWWK.....",
    "KDBBBDDDDDDDDDDDDqKWWWWWWWWWWWWWWWWDDDKKKDWWWK....",
    "KDBBBDDDDDDDDDDDDqKWWWWWWWWWWWWWWWWDDKKKKKDWWK....",
    "KDDBBDDDDDDDDDDDDqKWWWWDDDDDDWWWWWDDKKKWWWKDWWK...",
    ".KDDDDDDDDDDDDDDqKWWWWDDDDKDDDWWWWDDKKKWWWKKWWK...",
    ".KDDDDDDDDDDDDDqqKWWWDDKKKKKKDWWWWDDKKKWWWKKWWK...",
    "..KDDDDDDDDDDDDqKWWWDDKKKWWWKKDWWWDDKKKKKKKKKWAK..",
    "..KDDDDDDDDDDDqqKWWDDKKKKWWWKKKWWWWDKKKKKKKKKWAK..",
    "...KqDDDDDDqqqqKWWWDDKKKKWWWKKKWWWWDKKKKKBBKKWAK..",
    "...KKKqqqqqqqKKWWWDDKKKKKKKKKKKWWWWDDKKKKBBKKWAK..",
    "...KWWKKKKKKKWWWWWDDKKKKKKKKKKKWWWWWDKKKKKKKKAAK..",
    "...KWWWWWWWWWWWWWWDDKKKKKKKKKKKWWWWWWDKKKKKKKAAK..",
    "...KWWWWWWWWWWWWWWDDKKKKKKKBBKKKKKKKWWDKKKKKAAAK..",
    "....KWWWWWWWWWWWWWDDKKKKKKKBBWKKKKKKKWWWKPPPPAK...",
    "....KWWWWWWWWWWWWWDDKKKKKKKKWWWKKKKKWWWWWPPPPAK...",
    "....KCWWWWWWWWWWWWWDKKKKKKKWWWWWKKKWWWWWWAAAAAK...",
    ".....KCWWWWWWWWWPPPPPPKKKKKWWWWWWKWWWWWWAAAAAK....",
    "......KCWWWWWWWWPPPPPPKKKKKWWWWWKWKWWWWWAAAAK.....",
    "......KCCCWWWWWWWWWWWWWWKWWWWWWKWWWKWWWAAAAAK.....",
    ".......KACCCCWWWWWWWWWWCWWWWWWWWWWWWWWAAAAAK......",
    "........KACCCCCCCCCCCCCCCCCCCCAWWWWWAAAAAAK.......",
    ".......KBKKACCCCCCCCCCCCCCCAAAAAAAAAAAAAKK........",
    ".......KBBBKAAAAAACCAAAAAAAAAAAAAAAAAAAK..........",
    "......KBBBBBKKAAAAAAAAAAAAAAAAAAAAAAAKKDK.........",
    ".....KKBBBBBBBKKAAAAAAAAAAAAAAAAAAAKKDDDK.........",
    "....KKBBBBBBBBBBKKKAAAAAAAAAAAAAKKKWCDDDqK........",
    "...KBKBBBBBBBBBBBWWKKKKKKKKKKKKKWWWWWCDDqK........",
    "..KBBKBBBBBBBBBBWWWWWWWWWWWWWWWWWWWWWCCDqK........",
    "..KBBKBBBBBBBBBWWWWWWWWWWWWWWWWWWWWWWCCAqK........",
    "..KBBKBBBBBBBBWWWWWWWWWWWWWWWWWWWWWWWCCCAK........",
    "..KBBKBBBBBBBBWWWWWWWWWWWWWWWWWWWWWWWCCCAK........",
    "..KDDKDBBBBBBBWWWWWWWWWWWWWWWWWWWWWWWKKKKKKK......",
    "...KDKDDBBBBBWWWWWWWWWWWWWWWWWWWWWWKKBBBBBBDKK....",
    "....KKDDBBBBBWWWWWWWWWWWWWWWWWWWWWKBBBBBBBBBDDK...",
    ".....KKDDDBBBWWWWWWWWWWWWWWWWWWWWKBBBBBBBBKKDDDK..",
    "......KDDDDDBWWWWWWWWWWWWWWWWWWWKBBBBBBBKKKKKKDDK.",
    ".......KDDDDDWWWWWWWWWWWWWWWWWWKBBBBBBBKKBBKKKKDDK",
    ".......KDDDDDKKKKKKKWWWWWWWWWWWKBBBBBBBKKBBKKKKKDK",
    "........KDDKKBBBBBBDKKWWWWWWWWWKBBBBBBBKKKKBBBKKDK",
    ".........KKBBBBBBBBBDDKWWWWWWWWKBBBBBBBKKKBBBBBKDK",
    ".........KBBBBBBBBKKDDDKWWWWWWWKDBBBBBBKKKBBBBBKqK",
    "........KBBBBBBBKKKKKKDDKWWWWWWKDDDBBBDKKKBBBBBKqK",
    ".......KBBBBBBBKKBBKKKKDDKWWWWWKDDDDDDDDKKKBBBKKqK",
    ".......KBBBBBBBKKBBKKKKKDKAAAAAAKDDDDDDDDKKKKKKqK.",
    ".......KBBBBBBBKKKKBBBKKDKAAAAAAAKDDDDDDDDDKKqqK..",
    ".......KBBBBBBBKKKBBBBBKDKAAAAAAAKKDDDDDDDqqqqK...",
    ".......KDBBBBBBKKKBBBBBKqKKAKKKKK..KKqqqqqqqKK....",
    ".......KDDDBBBDKKKBBBBBKqK.K.........KKKKKKK......",
    ".......KDDDDDDDDKKKBBBKKqK........................",
    "........KDDDDDDDDKKKKKKqK.........................",
    ".........KDDDDDDDDDKKqqK..........................",
    "..........KDDDDDDDqqqqK...........................",
    "...........KKqqqqqqqKK............................",
    ".............KKKKKKK.............................."
  ] };
  const bamboo = { x: 15, y: 5, rows: [
    "..................................K...............",
    ".................................KNK..............",
    "................................KNNK..............",
    "................................KNLNK.............",
    "...............................KNLLNK.............",
    "...............................KNLLNK.............",
    "..............................KNLLLNK.............",
    ".............................KNNLLLNNK.........KK.",
    ".............................KNLLLNNNK.....KKKKVVK",
    "............................KNNLLLNNNK.KKKKVVUUVK.",
    "............................KNLLLLNNNKKVVVVUUUVVK.",
    "............................KNLLLLNNKVVVUUUUUVVK..",
    "............................KNLLLLNNVVUULUUUVVK...",
    "............................KNLLLNNVVULLUUUVVK....",
    "............................KNLLLNVVULUUUUVVVK....",
    "...........................KNLLLNVVULUUUVVVVK.....",
    "..........................KUNLLNNULLUUVVVVVK......",
    ".........................KULNLLNULUUVVVVVKK.......",
    "........................KULLNLNUUUVNNNNNKK........",
    ".......................KULLLNNNNNNNNNUUUUNKK......",
    "......................KULLLUNVNNUULLLLLLUUNNK.....",
    "....................KKULLLUUUNNVNNUUUUUULUUNNK....",
    "...................KLULLLUUUNNVVKNNNUUUUULLUNNK...",
    "..................KVULLLUUUNNVVK.KKNNNUUUUULNNK...",
    "..................KUVLLUUUNNVVK....KKNNNNUUUUNNK..",
    ".................KULLVULUNNVVK.......KNNNNNUUUNK..",
    "................KULLLUVULNVVK.........KKNNNNNUUNK.",
    "...............KULLLUUUVNLVK............KKNNNNNNK.",
    "..............KULLLUUUNNVVK...............KKKKNNNK",
    ".............KULLLUUUNNVVVK...................KKK.",
    "............KULLLUUUNNVVKK........................",
    "...........KULLLUUUNNVVK..........................",
    "..........KULLLUUUNNVVK...........................",
    ".........KULLLUUUNNVVK............................",
    ".......KKULLLUUUNNVVK.............................",
    "......KLULLLUUUNNVVK..............................",
    ".....KVULLLUUUNNVVK...............................",
    ".....KUVLLUUUNNVVK................................",
    "....KULLVULUNNVVK.................................",
    "...KULLLUVULNVVK..................................",
    "..KULLLUUUVNLVK...................................",
    ".KULLLUUUNNVVK....................................",
    ".KUULUUUNNVVVK....................................",
    "KVUUUUUNNVVKK.....................................",
    ".KVUUUNNVVK.......................................",
    ".KVVNNNVVK........................................",
    "..KVVVVVK.........................................",
    "...KKVKK..........................................",
    ".....K............................................"
  ] };
  const paw = { x: 8, y: 27, rows: [
    "................................KKKKK.....",
    "..............................KKBBBBBKK...",
    ".............................KBBBBBBBBDK..",
    ".............................KBBBBBBBBDK..",
    "............................KBBBBBBBBBDDK.",
    "............................KBBBBBBBBBBDK.",
    ".................KKK.......KBBBBBBBBBDDDqK",
    "...............KKBBBKK.....KDBBBBBBBBDDDqK",
    "..........KKKKKBBBBBBDK....KDBBBBBBBDDDDqK",
    "....KKKKKKBBBBBDDBBBBBDK....KDBBBBDDDDDqK.",
    "...KBBBBBBBBBBBBBDDBBBDDK...KDDDDDDDDDqqK.",
    "..KBBBBBBBBBBBBBBBBDDBDDK....KDDDDDDDqqK..",
    ".KBBBBBBBBBBBBBBBBBBBDDDqK...KDDDDDDqqqK..",
    "KqBBBBBBBBBBBBBBBBBBBDDDqK....KKqqqqqKK...",
    "KDBBBBBBBBBBDBBBBBBBDDDDqK......KKKKK.....",
    "KqDBBBBBBBBBBDBBBBDDDDDqK.................",
    "KqDDBBBBBBBBDDDDDDDDDDqqK.................",
    "KqqDDDDDDDDDDDDDDDDDDqqK..................",
    ".KqqDDDDDDDDDDqDDDDqqqK...................",
    "..KqqqqqqqqqqqqqqqqqKK....................",
    "...KqqqqqqqqqqKKKKKK......................",
    "....KKKKKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 40;
    const bite = [0,0,0,1,2,3,4,5,5,5,4,3,5,5,4,3,5,5,4,3,2,1][t] || 0;
    const x = -Math.round(bite/2);
    paint(panda);
    turn(bamboo,27,40,-0.014*bite*180/Math.PI,x+2,3-bite,true);
    paint(paw,x+2,2-bite);
    return canvas;
  };
})();
return panda_iso;
},
function(){
const trident_iso = (() => {
  // 海王の三つ又槍　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    Q: "#0b5263"
  };
  const spear = { x: -1, y: -1, rows: [
    "..............................................................KK.",
    "............................................................KKOGK",
    "..........................................................KKOGYOK",
    "....................................K...................KKOGYYHK.",
    "..................................KKGK................KKOGYYGGHK.",
    ".................................KGYOK..............KKOGYYWGGHK..",
    "................................KYYGK.............KKOGYYWWGGOHK..",
    "..............................KKYYGOK...........KKOGYYWWGGGOHOK..",
    ".............................KYYYGOOK.........KKOGYYWWYGGGOOHK...",
    "...........................KKYYYGGOK........KKOGYYWWYYGGGGOHOK...",
    "..........................KYYYYGGOOK......KKOGYYWWYYGGGGGOOHOK...",
    "........................KKYYYYGGGOOK.....KOGYYWWYYYGGGGGOOHOK....",
    "......................KKYYYYYGGGOOOK......KOGYYYYYGGGGGOOOHOK....",
    "....................KKOYYYYYGGGOOOK........KOOGYGGGGGGOOOHOK.....",
    "...................KOYYYYYYGGGGOOOK.......KGOOOGGGGGGGOOOHOK.....",
    "..................KGYYYYYYGGGGOOOOK......KGYYOOOOGGGGOOOHOOK.....",
    ".................KGGGYYYYYGGGOOOOK......KGYYYYYOOOOGOOOOHOK......",
    ".................KGOGGYYYGGOKOOOOK.....KGYYYYYGGOOOOOOOHOOK......",
    "................KHGYOGGYGGOK.KOOOK....KGYYYYYGOOOQQHOOOHOOK......",
    "................KHGGYOOGOKKKKKOGKKKK.KGYYYYYGOOQQQHHKOHOOK.......",
    "................KHGGYGOOK.KGYYYYGGGGKGYYYYYGOOQQHHHKKOHOOK.......",
    ".................KHGYGOOHKYYYYYYYGGGGYYYYYGOOQQHHHK..KOOK........",
    ".................KHGYGOOGYYYYdddddccGGOYYGOOQQHHKK....KOK........",
    ".................KHGGYYGYYYYdddddddccGGYGOOQQHHK.......K.....KK..",
    ".................KHGGGGGYYYdWWWddddcccGOOOQQHHK..........KKKKGGK.",
    "..................KHGGGGYYddWWWddddcccbOHQQHHK.......KKKKGYYYGOK.",
    "..................KHHOGGYYddWWWddddcccbOHQHHK.....KKKYYYYYGYGOK..",
    "...................KHHGGYcddddddddccccbaHHHK.....KYYYGGGGGYGOOK..",
    "....................KKGGGcdddddddccccbbaHHK.......KGGGGGGYGOOK...",
    ".....................KGGGccddddccccccbaaHHK.......KOOGGYYGOOOK...",
    "....................KHGGGGccccccccccbdaHHHK........KGGYGGOOOK....",
    "....................KHHGGGccccccccbddaaHHHK.......KGGYGGOOOOK....",
    "....................KHHGGGGbcccbbbdaaaHHHHK.....KKYGYGGOOOOK.....",
    ".....................KHHGGGGabbbaaaaaHHHHHK..KKKYYGGGOOOOOOK.....",
    "....................KZXHHOOOOaaaaaaaHHHOHOOKKYYYYGGOOOOOOOK......",
    "...................KZXXXHHOOOOOOOHHHHOOHHYYYYYYYYYOOOOHHOOK......",
    "..................KZXXXXXHHHHHOOHHHOOHHHYYYYYYYYGGOOOHHHOK.......",
    ".................KZXXXXXZZHHHHHHOOOHHHHGGYYYYGGGGOOOHHKKK........",
    "................KZXXXXXZZZQHHHHHHHHHHHHHGGGGGGOOOOHHHK...........",
    "...............KZXXXXXZZZQQQHHHHHHHKKKHHHOOOOOOHHHHHK............",
    "..............KZXXXXXZZZQQQQQKKKKKK...KKHHHHHHHHHHKK.............",
    ".............KZXXXXXZZZQQQQKK...........KHHHHHHKKK...............",
    "........KKK.KZXXXXXZZZQQQQK..............KKKKKK..................",
    ".......KHYHKZXXXXXZZZQQQQK.......................................",
    ".......KHHYHXXXXXZZZQQQQK........................................",
    ".......KHHHYHXXXZZZQQQQK.........................................",
    ".......KZHHHYHXZZZQQQQK..........................................",
    "......KZXXHHHGHZZQQQQK...........................................",
    ".....KZXXXXHHHGHQQQQK............................................",
    ".KKKKZXXXXXZHHHGHQQK.............................................",
    "KHYHZXXXXXZZZHHHGHK..............................................",
    "KHHYHXXXXZZZQQHHHGK..............................................",
    "KHHHYHXXZZZQQQQHHHK..............................................",
    "KQHYYYHZZZQQQQQKKK...............................................",
    "KZYYYYGHZQQQQKK..................................................",
    "KYYYYYGOHQQQK....................................................",
    "KYYYYYGOGHQK.....................................................",
    "KGYYGGOHHGHK.....................................................",
    ".KGGGOHHHHGK.....................................................",
    "..KHHHQQHHHK.....................................................",
    "...KKKKKKKK......................................................"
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
    const t = frame % 40;
    paint(spear);
    if (t<10) {
      star(8+Math.round(t*2.4),48-2*t,2,"W");
    } else if (t<22) {
      const phase = (t-10)/11;
      for (const [x,y,bend] of [[34,4,-10],[61,1,0],[60,24,11]]) {
        const offset = Math.sin(phase*Math.PI)*bend;
        const u = Math.round(31+phase*(x-31)+offset);
        const v = Math.round(28+phase*(y-28)+offset*0.82);
        star(u,v,t===20 ? 3 : 1,"W");
      }
    } else if (t<26) {
      dot(31,26,"W");
    }
    return canvas;
  };
})();
return trident_iso;
},
function(){
const burgerset_iso = (() => {
  // チーズバーガー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#238644", U: "#4db349",
    L: "#adec55", l: "#ffd451", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const bottom = { x: -27, y: 29, rows: [
    ".................KKKKKKKKKKKKKKKKKKK...................",
    ".............KKKKTTTTTTTTTTTTTTTTTTTKKKKK..............",
    "..........KKKTTTTTTTTTTTTTTTTTTTTTTTTTTTTKKKK..........",
    "........KKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK........",
    "......KKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK......",
    "....KKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK....",
    "...KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK...",
    "..KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK..",
    ".KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK.",
    ".KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK.",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTK",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJTTTK",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTHK",
    "KTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJTHK",
    "KOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHHK",
    "KJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJHHK",
    "KJOTITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJHHK",
    ".KJOOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJHK.",
    ".KJJOOTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJHHK.",
    "..KJJOOOTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJJHK..",
    "...KJJOOOOTTTIIIITTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJJHK...",
    "....KKJJOOOOOTTTTIIIIIIIIIIIITTTTTTTTTOOOOOOOJJJJKK....",
    "......KKJJJOOOOOOTTTTTTTTTTTTTTTTTOOOOOOOOJJJJJKK......",
    "........KKJJJJOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJKK........",
    "..........KKJJJJJJJOOOOOOOOOOOOOOOJJJJJJJJJKK..........",
    "............KKKJJJJJJJJJJJJJJJJJJJJJJJJJKKK............",
    "...............KKKKKJJJJJJJJJJJJJJJKKKKK...............",
    "....................KKKKKKKKKKKKKKK...................."
  ] };
  const meat = { x: -30, y: 18, rows: [
    "..........................KKK...............................",
    "........................KKGGGKKK............................",
    "......................KKGGGGGGGGKKKKKKK.....................",
    ".................KKKKKGGGGGGGGGGGGGJJJJKKKKK................",
    ".............KKKKJJGGGGGGGGGGGGGGGGGGGJJJJJJKKKK............",
    "...........KKJJJJGGGGGGGGGGGGGGGGGGGGGGGGJJJJJJJKK..........",
    ".........KKJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJJJJJKK........",
    ".......KKJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJJJJKK......",
    "......KJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJJJK.....",
    ".....KJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJKK...",
    "...KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKK.",
    ".KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    "KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOK",
    "KOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK.",
    ".KGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOK.",
    ".KOGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHK.",
    "..KOGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOjK.",
    "..KOGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYOHjK.",
    "..KHOGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYOOjjK.",
    "..KjOOGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYOOHjjK.",
    "..KjHOGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYOOHHjjK.",
    "...KjOOGGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYOHHjjK..",
    "...KjjOOGGGYYGGGGGGGGGGGGGGYYGGGGGGGGGGGGGYGGGGGGGYOOHHjjK..",
    "....KjjJOOGGGYYGGYGGGGGGGGGGGGGGGGGGOOOOOGGYYGGGGYOOjjHjK...",
    ".....KjjJOOOGGGYGGYGGGGGGGGGGGGOOOOOOOOOOOOGGYYGYOOHjjjK....",
    "......KjHHHOOGGGGYGYGGGGGGGGGGOOOOOOOJJJJOOOOGGYGOjHjjK.....",
    ".......KKHHJOOOGGGGGYYGGGGGGGOOJJJJJJOJHJJJOOOOGOOjjKK......",
    ".........KKHHHOOOGGOGGYGGGGGOOJJJJJJHJJHJJHHJOOOOjKK........",
    "...........KKHHOOOOOOGGYGGGOOHJJHHJHHJJjjJjjjjjOKK..........",
    ".............KKKKOOHHOOGYGOOHHHJHHJHHHjjjjjjKKKK............",
    ".................KKKKKOOGOOHHHHHHHHHHHjKKKKK................",
    "......................KOOOKKKKKKKKKKKKK.....................",
    ".......................KOK..................................",
    "........................K..................................."
  ] };
  const salad = { x: -30, y: 8, rows: [
    ".......................KKKKK.....KKKKK.......................",
    "......................KLLLUUK...KLLLUUK......................",
    ".............KKKKK...KLLLLLUUK.KLLLLLUUK...KKKKK.............",
    "............KLLLUUK.KLLLLLLLUUKLLLLLLLUUK.KLLLUUK............",
    "...........KLLLLLUUKULLLLLUUUUULLLLLUUUUNKLLLLLUUK...........",
    "..........KLLLLLLLUUULUUUUUUUNULUUUUUUUNVLLLLLLLUUK..........",
    "......KKKKULLLLLUUUUUUUUUUUUNNUUUUUUUUNNULLLLLUUUUNKKKK......",
    ".....KLLLUULUUUUUUUNVUUUUUUNNVVUUUUUUNNVULUUUUUUUNLLLUUK.....",
    "....KLLLLLUUUUUUUUNNVVNNNNNVVVVVNNNNNVVVUUUUUUUUNLLLLLUUK....",
    "...KLLLLLLLUUUUUUNNVVVVVVVVVVVVVVVVVVVVVVUUUUUUNLLLLLLLUUK...",
    "..KULLLLLUUUNNNNNVVVVVVVVVVVVVVVVVVVVVVVVVNNNNNULLLLLUUUUNK..",
    "..KULUUUUUUUNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVULUUUUUUUNVK..",
    "..KUUUUUUUUNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUUUUUUUUNNVK..",
    "..KLUUUUUUNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUUUUUUNNVUK..",
    ".KLLLNNNNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNNNNNVVLUUK.",
    "KULLLLVVVVVNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUVVVVVUUUUNK",
    "KULUUUUUUUNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVULUUUUUUUNVK",
    "KUUUUUUUUNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVULLLUUUUNNVK",
    ".KUUUUUUNNVUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVLLLLLUUNNVK.",
    "..KNNNNNVVLUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVLLLLLLLUUVK..",
    "..KUVVVVVUUUUNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVULLLLLUUUUNK..",
    "..KULUUUUUUUNVLLUUVVVVVVVVVVVVVVVVVVVVVVVVVLLLUULUUUUUUUNVK..",
    "..KUUUUUUUUNNVLLLUUVVVVVVVVVVVVVVVVVVVVVVVLLLLLUUUUUUUUNNVK..",
    "...KUUUUUUNNVLLLLLUUVVVLLLUUVVVVVLLLUUVVVLLLLLLLUUUUUUNNVK...",
    "...KENNNNNVVLLLLUUUUNVLLLLLUUVVVLLLLLUUVULLLLLUUUUNNNNVVMK...",
    "....KEVVVVVLUUUUUUUNVLLLLLLLUUVLLLLLLLUUULUUUUUUUNVVVVVMK....",
    "....KEERRRUUUUUUUUNNVLLLLLUUUUNLLLLLUUUUNUUUUUUUNNVEEMMMK....",
    ".....KEERRRUUUUUUNNVULUUUUUUUNVLUUUUUUUNVUUUUUUNNVEEEMMK.....",
    "......KEERRRNNNNNVVPUUUUUUUUNNVUUUUUUUNNVPNNNNNVVEEMMMK......",
    ".......KERRRRVVVVVRRRUUUUUUNNVPUUUUUUNNVRRRVVVVVEMMMMK.......",
    "........KKRRRRRRRRRRRRNNNNNVVRRRNNNNNVVRRRRRRRRMMMMKK........",
    "..........KKRRRRRRRRRRRVVVVVRRRRRVVVVVRRRRREEEEMMKK..........",
    "............KKRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEKK............",
    "..............KKKKRRRRRRRRRRRRRRRRRRRREEEEEKKKK..............",
    "..................KKKKKRRRRRRRRRRRRRRRKKKKK..................",
    ".......................KKKKKKKKKKKKKKK......................."
  ] };
  const bun = { x: -27, y: 1, rows: [
    ".....................KKKKKKKKKKKKK.....................",
    "................KKKKKGGGGGGGGGGGGGKKKKK................",
    ".............KKKGGGGGGGGGGGGGGGGGGGGTTTKKK.............",
    "...........KKGGGGGGGGGGGGGGGGGGGGGGGGTTTTTKK...........",
    ".........KKGGGGGGGGGGGGFFFGGGGGGGGGGGGTTTTTTKK.........",
    ".......KKGGGGGGGIIGGlllOOFFGGGGGGGGGGGGTTTTTTTKK.......",
    "......KGGGGGGIIIGllllllllOOlGGGGGGGGGGGGTTTTTTTTK......",
    ".....KGGGGGIIGGlllFFllllllllGGGGGFFGGGGGGTTTTTTTTK.....",
    "....KGGGGIIGGlllFFFOllllllllGGGFFFOGGGGGGGTTTTTTTTK....",
    "...KGGGIIGGGllllOOlllllllllGGGGOOGGGGGGGGGTTTTTTTTTK...",
    "..KGGGIGGGGlllllllllllllllGGGGGGGGGGGGGGFFFTTTTTTTTTK..",
    ".KGGGGIGGGlllllllllllllllGGGGGGGGGGGGGGGOOFFTTTTTTTTTK.",
    ".KGGGIGGGlFFFlllllllllllGGGGGGGGGGGGGGGGGGOOTTTTTTTTTK.",
    "KGGGIGGGGlOOFFllllllllGFFFGGGGGGGGGGGGGGGGGTTTTTTTTTTTK",
    "KGGGIGGGGlllOOllllllGGGOOFFGGGGGGGGGGGGGGGGTTTTTTTTTTTK",
    "KGGIGGGGGGlllllllGGGGGGGGOOGGGGGGFFGGGGGGGGTTTTTTTTTTTK",
    "KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGFFFOGGGGGGGGTTTTFFTTTTTK",
    "KGGGGGGGGGGGGGGGFFFGGGGGGGGGGGGOOGGGGGGGGGTTTFFFOTTTTOK",
    "KGGGGGGGGGGGGGGGOOFFGGGGGGGGGGGGGGGGGGGGGTTTTOOTTTTTTOK",
    "KTTGGGGGGFFGGGGGGGOOGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTOOK",
    "KOTTGGGFFFOGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTOOOK",
    "KOTTTTGOOGGGGGGGGGGGGGGGFFGGGGGGGGGGTTFFFTTTTTTTTTOOOOK",
    "KOOTTTTTGGGGGGGGGGGGGGFFFOGGGGGGGGTTTTOOFFTTTTTTTOOOOHK",
    "KJOOTTTTTTTTGGGGGGGGGGOOGGGGGTTTTTTTTTTTOOTTTTTTOOOOOHK",
    "KJJOOTTTTTTTTTTTTTTGGTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOHHK",
    ".KJJOOTTTTTTTTFFFTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOHHK.",
    "..KJJTOTTTTTTTOOFFTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJHHK..",
    "...KJOOOOTTTTTTTOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOHHHK...",
    "....KOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOHHHHK....",
    ".....KKOOOOTOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOHHHHKK.....",
    ".......KKOOOOOTOTTTTTTTTTTTTTTTTOOOOOOOOOJJJHHKK.......",
    ".........KKOOOOOOOTTTTTTTOOOOOOOOOTTOJJJJJJJKK.........",
    "...........KKKOOOOOOOOOOOOOOOOOOOOOJJJJJJKKK...........",
    "..............KKKKOOOOOOOOOOOOOOOOOJJKKKK..............",
    "..................KKKKKKKKKKKKKKKKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 19, 1, 1);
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
    const t = frame % 48;
    const pop = (delay,height)=>{
      const age = t-delay;
      if (age<0 || age>20) return 0;
      return -Math.round(height*Math.sin(age*Math.PI/20));
    };
    paint(bottom);
    paint(meat,0,pop(3,3));
    paint(salad,0,pop(5,6));
    paint(bun,0,pop(7,10)-2);
    return canvas;
  };
})();
return burgerset_iso;
},
function(){
const igloo_iso = (() => {
  // 雪のかまくら　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", Q: "#0b5263"
  };
  const snow = { x: -2, y: -2, rows: [
    "........................KKKKKKKKK.................................",
    ".....................KKKWWWWWWWWWKKK..............................",
    "...................KKWWWWWWWWWWWWWWWKK............................",
    ".................KKWWWWWWWWWWWWWWWWWWWKK..........................",
    "...............KKCAWWWWWWWWWWWWWWWWWWWACKK........................",
    ".............KKCCCAWWWWWWWWWWWWWWWWWWWACCCKK......................",
    "............KCCCCAAAAWWWWWWWWWWWWWWWAAACCCCCK.....................",
    "...........KCCCAAAAAAAAAWWWWWWWWWAAAAACSCCCCCK....................",
    "..........KCCCCAAAAAAAAAAAAAAAAAAAAAWCCCSCAACCK...................",
    ".........KCCACAAAAAAAACCAAAAAAAAAWWSWCCCCSSASCCK..................",
    "........KCCAAACCCAAAAACCCWWWAWWWWWWSWWCCAAASSCCCK.................",
    ".......KCCAAAAACCCCAACCCWWWWAWWWWWWWSWAAAASSSCCCCK................",
    ".......KCAAAAAAAACCACCCCWWWWAWWWWWWCASAASSSSCSCCCK................",
    "......KCCAAAAAAAAAAACCCCCCCCACCCCCCCASSSSSCCCCSCACK...............",
    "......KACAAAAAAAAAAAAAAACCCCACCCCAAAASSSSCCCCCCSASK...............",
    ".....KCAACAAAAAAACCCAAAAAAAAAAAAAAAAAWWWCSCCCCCASSCK..............",
    ".....KAAACCAAAAAACCCCCWWAWWAAAWWAWWWWWWWCSCCCCAASSCK..............",
    "....KCAAAACCCAAACCCCCWWWAWWWWWWWAWWWWWWWWCSCAAASSCCCK.............",
    "....KAAAAAAACCAACCCCCWWAWWWWWWWWWAWWWWWWWCSAASSSCCCCK.............",
    "...KCAAAAAAAAAACCCCCCWWAWWWWWWWWWAWWWWWKKKKKKKKCCCCCCK............",
    "...KACAAAAAAAAAAACCCCCCACWWWWWWWCACCCKKSCSCCCSCKKCCASK............",
    "...KACAAAAAAACCAAAAAACACCCCCCCCCCCAKKSWWCCCCCCCCCKKASK............",
    "..KAAACAAAAAACCCCCWAAAAAAAAAAAAAAKKSWAAWWWCCCCCCCCCKKAK...........",
    "..KAAAACAAAACCCCCCWAWWWWWWWWAWWWKSWWWWWAAWWWCCCCCCCCCKK...........",
    "..KAAAAACCAACCCCCCAWWWWWWWWWAWWKKSWWWWWWWAAWWWCSCSCCCSCKK.........",
    ".KCAAAAAAACCCCCCCCAWWWWWWWWWAWKSWWWWWWWWWWWAASWWCCCCCCCCCKK.......",
    ".KAAAAAAAAAACCCCCCAWWWWWWWWWAKSWWWWWWWWWWWWSWAWWWWCCCCCCCCCKK.....",
    ".KACAAAAACCAAACCCACCWWWWWWWWKSWWWWWWWWWWWSWWWWAAWWWWCCCWCWCWCK....",
    ".KACCAAAACCCCCAAAAACCCCCCCCKKSWWWWWWWWWWWSWWWWWWAWWWWWWWAWWWWCK...",
    ".KAACCAAACCCCCAWWWAAAAAAAAKSWWWWWWWWWWWSWWWWWWWWWWWWWWWWAWWCCCCK..",
    "KAAAACAACCCCCCAWWWWWWWWAWAKSWWWWWWWWWWSWWWWWWWWWWWWWWWWWACCCCCCCK.",
    "KCAAAAACCCCCCCAWWWWWWWWAWWKSCWWWWWWWWSWWWWWWWWWWWWWWWWWACCCCCCCAK.",
    "KCAAAAAAACCCCACWWWWWWWWAWKSCCCCWWWWWWSWWWWWWWWWWSWWWWQQQQQCCCCCCCK",
    "KAAAAACCAAACCACWWWWWWWWAKCCCCCCCCWWSWWWWWWWWWWWWSWWQQQQQQQQQCAACCK",
    ".KCAAACCCCAAAACCCCCCWWWAKACCCCCCCCCSWWWWWWWWWCWWSSQQQHHHHHQQCCCCCK",
    ".KACACCCCCCAWAAAAAACCCCKSAAACCCCCCCSCWWWWWWWWWWWWQQHHHHHHHHQQCCCCK",
    "..KAACCCCCCAWWWWWWAAAAAKSSSAAAACCCSCCCCWWWWWWWWWQQHHHHHHHHHHQCCCCK",
    "...KACCCCCCAWWWWWWWAWWWKSAASSAAAASCCCCCCCWWWWWWQQHHHHHHHHHHHQCCCCK",
    "....KAACCCACWWWWWWWAWWWKSAAAASSAAAACCCCCCCCWWWWQHHHHHHHHHHHHQCCCCK",
    ".....KKAACACWWWWWWWAWWWKSAAAAAASSSAAACCCCCWWWWQHHHHHHHHHHHHHQCCSSK",
    ".......KKAAACCCCWWWAWWWKSAAAAAAASASSAAACCCWWWQQHHHHHHHHHHHHHQCSCAK",
    ".........KKKAAAACCCACCCKSAAAAAAASAAASSAAASSSSQHHHHHHHHHHHHHHQCCAAK",
    "............KKKAAAAAAACKSAAAAAAASAAAAASSAWWWCQHHHHHHHHHHHHHHQCCAAK",
    "...............KKKKKKKAKSSAAAAAASAAAAAAAAWWCQHHHHHHHHHHHHHHHQCCAAK",
    "......................KKSASSAAAASAAAAAAACWCCQHHHHHHHHHHHHHHHQCAAAK",
    ".......................KSAAASAAASAAAAAAAWCCCQHHHHHHHHHHHHHHHQCAAAK",
    ".......................KSAAAAASSSAAAAAAAWWWCQHHHHHHHHHHHHHHHQCAAAK",
    ".......................KSAAAAAAASSAAAAAACWWCQHHHHHHHHHHHHHHHQAAKK.",
    ".......................KSAAAAAAASASSAAAACWWCQHHHHHHHHHHHHHHHQKK...",
    ".......................KSAAAAAAASAAASSAACWWSQHHHHHHHHHHHHHHKK.....",
    ".......................KSAAAAAAASAAAAASSCSSCQHHHHHHHHHHHHKK.......",
    "........................KKAAAAAASAAAAAAASCCCQHHHHHHHHHHKK.........",
    "..........................KKAAAASAAAAAAAAACCQHHHHHHHHKK...........",
    "............................KKAASAAAAAAAAACCQHHHHHHKK.............",
    "..............................KKSAAAAAAAAAAAQHHHHKK...............",
    "................................KKAAAAAAAAAAQHHKK.................",
    "..................................KKAAAAAAAAQKK...................",
    "....................................KKAAAAAKK.....................",
    "......................................KKAKK.......................",
    "........................................K........................."
  ] };
  const glow = { x: -6, y: -6, rows: [
    ".......OOOOO.",
    ".....OOOOOOO.",
    "....OOOOOOOOO",
    "...OOOOOOOOOO",
    "..OOOOOOOOOOO",
    ".OOOOOOOOOOOO",
    ".OOOOGGGGOOOO",
    ".OOOGGGGGGOOO",
    "OOOGGYYYGGOOO",
    "OOGGYYYYGGOOO",
    "OOGYYYYYGGOOO",
    "OGGYYYYYYGOOO",
    "OGGYYYYYYGOOO",
    "OGGYYYYYYGOOO",
    "OGYYYYYYGOO..",
    "OGYYYYYYG....",
    "OGYYYYY......",
    "OGGYY........",
    "OOG..........",
    "O............"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(snow);
    const pulse = Math.sin(t*Math.PI/6)+Math.sin(t*Math.PI/18);
    each(glow,(x,y,c)=>{
      if (c==="Y" && pulse< -0.25) c="G";
      if (c==="O" && pulse>1) c="G";
      dot(50+x,39+y,c);
    });
    return canvas;
  };
})();
return igloo_iso;
},
function(){
const acorn_iso = (() => {
  // どんぐりの枝　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const branch = { x: -4, y: -4, rows: [
    "............................................................KKKK...",
    "........................................................KKKKOOHHK..",
    ".....................................................KKKOOOOOOOHHK.",
    ".................................................KKKKOOOOOOOOOJJHjK",
    "..............................................KKKOOOOOOOOOOOJJJHHjK",
    "............................................KKOOOOOOOOOOJJJJJJHHjjK",
    "...KKKK...................................KKOOOOOOOOOJJJJJJJHHjjjK.",
    "..KOJJJK................................KKOOOOOOOJJJJJJJHHjjjjjjK..",
    ".KOJOJJJKK...........................KKKOOOOOOJJJJJJJHHjjjjjjjKK...",
    "KJJJOJJJHHKK.......................KKOOOOOOOJJJJJHHjjjjjjjKKKK.....",
    "KjJJOJJJTOHHKK...................KKOOOOOHHHJJJHHjjjjjjjKKK.........",
    "KjjJOJJJOTTOHHKK...............KKOOOOOOjJHHHHHjjjjjKKKK............",
    ".KjJJJJJOOOTTOHHKK......KKKKKKKOOOOOOJJjHJHHjjjjKKK................",
    "..KjJJJJJJOOOTTOHHKKKKKKOOOOOOOOOOOJJJJjjJHHHjKK...................",
    "...KjjjjJJJJOOOTTTTTOOOOOOOOOOOOOJJJJHHjjHJHHjK....................",
    "....KKjjjjJJJJOOOOOOTTTTTHOOOOOJJJJHHjjjjjJHHHK....................",
    "......KKjjjjJJJJOOOOOOjJHHjJJJJJJHHjjjjKKjHJHHjK...................",
    "........KKjjjjJJJJJJJJHJHHjJJJJHHjjjjKK.KjjJHHHK...................",
    "..........KKjjjjJJJJJjJHHHjjjjjjjjjKK....KjHJHHjK..................",
    "............KKjjjjjjjjJHHjjjjjjjjKK......KjjJHHHK..................",
    "..............KKjjjjjjJHHjKKKKKKK.........KjHJHHjK.................",
    "................KKKKKHJHHjK...............KjjHHHjK.................",
    "...................KjJHHHjK................KjjjjjK.................",
    "...................KjJHHjjK.................KjjjK..................",
    "...................KjJHHjK...................KKK...................",
    "...................KHJHHjK.........................................",
    "..................KjJHHHjK.........................................",
    "..................KjJHHjjK.........................................",
    "..................KjHHHjK..........................................",
    "..................KjjjjjK..........................................",
    "...................KjjjK...........................................",
    "....................KKK............................................"
  ] };
  const leaf = { x: 33, y: 5, rows: [
    ".......KKKKKKK..................",
    ".KKKKKKVVVUUUVKK................",
    "KVNNNNUULLLLLUUVKKK.............",
    ".KVUVLLLLLLLLLLUUUVKK...........",
    ".KVNUVVLLLLLLLLLLUUUVK..........",
    "..KVNNUVVLLLLLLLLLNUUVK.........",
    "..KVNNNNUUVLLLLLLLNLUUVK........",
    "...KVNNNNUUVVLLLLLNLLUUVK.......",
    "...KVNNNNNUNUVVULNLLLLLUVK......",
    "....KVNNNNUNNUUVVNULLLLLUVK.....",
    "....KVVNNNNUNNNUUVVUULLLLUVK....",
    ".....KVVVNNUNNNNNUUVUUUULLVK....",
    "......KVVVVNNNNNNNNUVVUUUUUVK...",
    ".......KKVVVVNNNNNNNUUVUUUUVK...",
    ".........KVVVVVNNNNNNNUVUUUUVK..",
    "..........KVVVVVVVNNNNNNVUUUVK..",
    "...........KKVVVVVVVVNNNNVVUUK..",
    ".............KKVVVVVVVVVNNNVUVK.",
    "...............KKKKVVVVVVVVNVVK.",
    "...................KKKKVVVVVVVVK",
    ".......................KKKKKVVVK",
    "............................KKK."
  ] };
  const small = { x: 29, y: 10, rows: [
    ".............K...............",
    "............KjK..............",
    ".........KKKjHjKKKKK.........",
    "......KKKjjjjHjjjjjjKKK......",
    ".....KjjjOOOOOHOOOJJjjjK.....",
    "...KKjOOOOOOOOOOOOOOJJHjKK...",
    "..KjjOOOOTOOOOOOOTOOJJJHjjK..",
    ".KjOOOOOJJJJHTOOJJJJHJJHHHjK.",
    ".KjOOOOOHHHHJJJJHHHHHJJHHHjK.",
    "KjOOOJJOOjjjHHHHHjjjJJOJJHHjK",
    "KjOJJJJHOOJJOOJJOOJJJJJJJHHjK",
    "KjOHHHHHJJJJJJJJJJJJHHHHHHHjK",
    "KjJOjjjOHHHHHHHHHHHHHHjjjHjjK",
    "KjJJOJJOOjjjJjjjJjjjHHOJJjjjK",
    ".KjJJJJHJOJJJOJJHOJJHJJJJHjK.",
    ".KjHHHHHJJJJJJJJJJJJHHHHHHjK.",
    "..KjjjjHHHHHHHHHHHHHHjjjjjK..",
    "...KjjHHHjjjHjjjHjjjjjjjjK...",
    "...KOOjjjjjjjjjjjjjjjjjJJK...",
    "...KOOTIIjjjjjjjjjjjOOJJJK...",
    "...KOOTIIITTOOOOOOOOOOJJJK...",
    "...KOOTIIITTOOOOOOOOOJJJHK...",
    "...KOOTIIITTTOOOOOOOJJJJHK...",
    "...KOOOTIITTTOOOOOOOJJJJHK...",
    "...KJOOTTTTTTOOOOOOJJJJHHK...",
    "....KOOTTTTTTOOOOOJJJJHHK....",
    "....KJOOTTTTOOOOJJJJJJHHK....",
    ".....KJJTTTTOOJJJJJJJHHK.....",
    ".....KJJJJTJJJJJJJJJHHHK.....",
    "......KJJJJJJJHHHJHHHHK......",
    ".......KJJJJHHHHHHHHHK.......",
    "........KKHJJJJJJHHKK........",
    "..........KKHHHHHKK..........",
    "............KHHKK............",
    ".............KHK.............",
    "..............K.............."
  ] };
  const large = { x: 0, y: 16, rows: [
    "................K..................",
    "...............KjK.................",
    "...........KKKKjHjKKKKKK...........",
    "........KKKjjjjjHjjjjjjjKKK........",
    ".......KjjjOOOOOOHOOOOJJjjjK.......",
    ".....KKjOOOOOOOOOHOOOOOOJJHjKK.....",
    "....KjjOOOOOOOOOOOOOOOOOJJJHjjK....",
    "...KjOOOOOOOOOOOOOOOOOOOOJJJHHjK...",
    "..KjOOOOOOOTOOOOOOOOOTOOOJJJHHHjK..",
    ".KjOOOOOOOJJJJHOTOOOJJJJHJJJHHHHjK.",
    ".KjOOOOOOOHHHHHJJJJHHHHHHJJJHHHHjK.",
    "KjOOOOJJOOOjjjOHHHHHOjjjJJJOJJHHjjK",
    "KjJOJJJJHOOOJJOOOJJOOOJJJJJJJJHHjjK",
    "KjJOHHHHHOJJJJHJJJJHJJJJHJHHHHHHjjK",
    "KjJJOjjjOOHHHHHHHHHHHHHHHHHjjjHHjjK",
    "KjJJJOJJOOOjjjOOjjjJJjjjHHHOJJHjjjK",
    ".KjJJJJJHJJOJJJJOJJJJOJJHHJJJJHjjK.",
    ".KjHHHHHHJJJJJHJJJJHJJJJHHHHHHHjjK.",
    "..KjHjjjJJHHHHHHHHHHHHHHHHHjjjjjK..",
    "...KjHHHHHHjjjHHjjjHHjjjHjjjjjjK...",
    "....KjjHHHHHHHHHHHHHHHHjjjjjjjK....",
    "...KOOOjjHHHHHHHHHHjjjjjjjjjJJHK...",
    "...KOOOOjjjjjjjjjjjjjjjjjjjJJHHK...",
    "...KOOOOTIIjjjjjjjjjjjjjOJJJJHHK...",
    "...KOOOOTIITTTTOOOOOOOOOOJJJJHHK...",
    "...KOOOOTIIITTTOOOOOOOOOJJJJJHHK...",
    "...KOOOOTIIITTTOOOOOOOOJJJJJHHHK...",
    "...KJOOOTIIITTTOOOOOOOOJJJJJHHHK...",
    "....KOOOTTIITTTOOOOOOOJJJJJHHHK....",
    "....KJOOTTIITTTOOOOOOJJJJJJHHHK....",
    "....KJOOTTTTTTTOOOOJJJJJJJHHHHK....",
    ".....KJJOTTTTTTOOJJJJJJJJHHHHK.....",
    ".....KJJJTTTTTTJJJJJJJJJHHHHHK.....",
    "......KJJJTTTTJJJJJJJJJHHHHHK......",
    "......KHJJJTTTJJJJJJJHHHHHHHK......",
    ".......KHJJJJJJJJJJJHHHHHHHK.......",
    "........KHHJJJJJJHHHHHHHHHK........",
    ".........KHHHHJJJJJJHHHHHK.........",
    "..........KKHHHHHHHHHHHKK..........",
    "............KKKHHHHHKKK............",
    "...............KHHKK...............",
    "................KHK................",
    ".................K................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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
    const t = frame % 56;
    const phase = t*Math.PI/28;
    paint(branch);
    turn(small,42,14,0.17*Math.sin(phase-1.1)*180/Math.PI,0,0,true);
    paint(leaf);
    turn(large,17,20,0.13*Math.sin(phase)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return acorn_iso;
},
function(){
const dice_iso = (() => {
  // 転がるサイコロ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980"
  };
  const cube = { x: -28, y: -28, rows: [
    "..........................KKKKKK.........................",
    "........................KKBBBBBBKK.......................",
    "......................KKBBCWWWWCBBKK.....................",
    "....................KKBBCWWWWWWWWCBBKK...................",
    "..................KKBBCWWWWWWWWWWWWCBBKK.................",
    "................KKBBCWWWWWWWWWWWWWWWWCBBKK...............",
    "...............KBBCWWWWWWWWWWWWWWWWWWWWCBBKK.............",
    ".............KKBCWWWWWWWWWWWWWWWWWWWWWWWWCBBKK...........",
    "...........KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBKK.........",
    ".........KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBKK.......",
    ".......KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBKK.....",
    ".....KKBBWWWWWWWWWAAAAAWWWWWWWWWWWAAAAAWWWWWWWWWWCBBKK...",
    "...KKBBWWWWWWWWWAAADDDAAAWWWWWWWAAADDDAAAWWWWWWWWWWCBBK..",
    "..KBBWWWWWWWWWWAADDDDDDDAAWWWWWAADDDDDDDAAWWWWWWWWWWWCBK.",
    ".KBCWWWWWWWWWWWADDDDDDDDDAWWWWWADDDDDDDDDAWWWWWWWWWWWCCK.",
    ".KCCCWWWWWWWWWWADDDDDDDDDAWWWWWADDDDDDDDDAWWWWWWWWWWWCCBK",
    "KBCCCCCWWWWWWWWWADDDDDDDAWWWWWWWADDDDDDDAWWWWWWWWWCCCCSBK",
    "KCCCCCCCCWWWWWWWWWAAAAAWWWWWWWWWWWAAAAAWWWWWWWWWCCCCCASBK",
    "KCCCWCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASBK",
    "KCCWWWWCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAASBK",
    "KCCCWWWWWCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAAAASBK",
    "KCCCWWWWWWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAAAAAASBK",
    "KCCCWWWWWWWWWCCCCCWWWWWWWWWWWWWWWWWWWWCCCCCAAAAAAAAAAASBK",
    "KCCCWWWWWWWWWWWCCCCCWWWWWWWWWWWWWWWWCCCCCAAAAADDDDAAAASBK",
    "KCCCWWWWWWWWWWWWWCCCCCWWWWWWWWWWWWCCCCCAAAAAADDDDDCAAASBK",
    "KCCCWWWWWWWWWWWWWWWCCCCCWWWWWWWWCCCCCAAAAAAAADDDDDDAAASBK",
    "KCCCWWWWWWWWWWWWWWWWWCCCCCWWWWCCCCCAAAAAAAAADDDDDDDAAASBK",
    "KCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAAAAAAAAADDDDDDAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAAAAAAAAAACDDDDDAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCCCAAAADDDDAAAAAADDDDAAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAAADDDDDCAAAAAAAAAAAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAAADDDDDDAAAAAAAAAAAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAADDDDDDDAAAAAAAAAAAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAADDDDDDAAAAAAAAAAAAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAACDDDDDAAAAAAAAAAAAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAAADDDDAAAAAAAAAAAAAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAAAAAAAAAAAAAAADDDDAAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAAAAAAAAAAAAAADDDDDCAAASBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWCACAAAAAAAAAAAAAADDDDDDAAASBK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWCACAAAAAAAAAAAAADDDDDDDAAASBK",
    "KBBCWWWWWWWWWWWWWWWWWWWWWWWWCACAAAAAAAAAAAAADDDDDDAAASSBK",
    "KBBCCWWWWWWWWWWWWWWWWWWWWWWWCAAAAAAAAAAAAAAACDDDDDAASSBK.",
    ".KBBCCWWWWWWWWWWWWWWWWWWWWWWCAAAAAADDDDAAAAAADDDDAASSSBK.",
    ".KBBBCCCWWWWWWWWWWWWWWWWWWWWCAAAAADDDDDCAAAAAAAAAASSSBK..",
    "..KBBBBCCCWWWWWWWWWWWWWWWWWWCAAAAADDDDDDAAAAAAAASSSSBK...",
    "...KKBBBBCCCWWWWWWWWWWWWWWWWCAAAADDDDDDDAAAAAASSSSBKK....",
    ".....KKBBBBCCCWWWWWWWWWWWWWWCAAAADDDDDDAAAAASSSSBKK......",
    ".......KKBBBBCCWWWWWWWWWWWWWCAAAACDDDDDAAASSSSBKK........",
    ".........KKBBBBCCWWWWWWWWWWWCAAAAADDDDAASSSSBKK..........",
    "...........KKBBBBCCWWWWWWWWWCAAAAAAAAASSSSBKK............",
    ".............KKBBBBCCWWWWWWWCAAAAAAASSSSBBK..............",
    "...............KKBBBBCCWWWWWCAAAAASSSSBBKK...............",
    ".................KKBBBBCCWWCCCAASSSSBBKK.................",
    "...................KKBBBBCCCCCSSSSBBKK...................",
    ".....................KKBBBBBBSSSBBKK.....................",
    ".......................KKBBBBBBBKK.......................",
    ".........................KKKKKKK........................."
  ] };
  const one = { x: -20, y: -1, rows: [
    "....CCEC.......",
    "..CERRREEEC....",
    ".CRRRRRRREEE...",
    ".MRRPPPRRREEC..",
    "CRRPRRRRRRREE..",
    "CRPRRRRRRRRREE.",
    "MRRRRRRRRRRREE.",
    "MRRRRRRRRRRREEC",
    "CRRRRRRRRRRREEC",
    "CRRRRRRRRRRREEM",
    ".MRRRRRRRRRREEM",
    ".CMRRRRRRRREEMC",
    "..MERRRRRRREEMC",
    "..CMMERRREEEMM.",
    "...CMMMMEMMMMC.",
    "....CCMMMMMMC..",
    ".......CCCC...."
  ] };
  const six = { x: -21, y: -5, rows: [
    "BDDD............",
    "DDDDD...........",
    "DDDDD...........",
    "DDDDD...........",
    ".DDDB...........",
    "...........BDDD.",
    "...........DDDDD",
    "BDDD.......DDDDD",
    "DDDDD......DDDDD",
    "DDDDD.......DDDB",
    "DDDDD...........",
    ".DDDB...........",
    "...........BDDD.",
    "...........DDDDD",
    "BDDD.......DDDDD",
    "DDDDD......DDDDD",
    "DDDDD.......DDDB",
    "DDDDD...........",
    ".DDDB...........",
    "...........BDDD.",
    "...........DDDDD",
    "...........DDDDD",
    "...........DDDDD",
    "............DDDB"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 43, 1, 1);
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
    const progress = Math.min(1,Math.max(0,(t%24-3)/14));
    const lift = -Math.round(6*Math.sin(progress*Math.PI));
    const face = t>=10 && t<34 ? six : one;
    turn(cube,0,0,progress*360,0,lift,true);
    turn(face,0,0,progress*360,0,lift);
    return canvas;
  };
})();
return dice_iso;
},
function(){
const trashbin_iso = (() => {
  // ごみ箱に捨てる　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd"
  };
  const bin = { x: -21, y: -8, rows: [
    "............KKKKKKKKKKKKKKKKKKK............",
    "........KKKKACCCCCCCCCCCCCCCCCAKKKK........",
    "......KKACCCCCBBBBBBBBBBBBBBBCCCCCAKK......",
    "....KKCCCCBBBBBBBBBBBBBBBBBBBBBBBCCCCKK....",
    "...KCCCBBBBBBBBDDDDDDDDDDDDDDDBBBBBBCCCK...",
    "..KCCBBBBBBDDDDDDDDDDDDDDDDDDDDDDDBBBBCCK..",
    ".KCCBBBBDDDDDDDDKKKKKKKKKKKKKDDDDDDDDBBCCK.",
    "KCCBBBBDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDBBCCK",
    "KCCBBBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBCCK",
    "KCWBBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDCCK",
    "KBCWWBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDCCBK",
    ".KBCCWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKCCBK.",
    ".KBBCCWWDKKKKKKKKKKKKKKKKKKKKKKKKKKKDCCBBK.",
    ".KBBSSCCWWWKKKKKKKKKKKKKKKKKKKKKKKCCCSSBBK.",
    ".KSBSSSAACCWWWWDKKKKKKKKKKKKKDCCCCASSSSBBK.",
    ".KSSSSSAAAAAACCCCCCCCCCCCCCCCCAAASSSSSSBBK.",
    ".KWSWSSAAAAAACCCCCCCCCCCAAAAAAAAASSSSSABAK.",
    ".KBSWSSWWAAAACCCCCCCCCCCAAAAAAAAASAASSABBK.",
    ".KBSWSSAWSSSWCCCCCCCCCCCAAAAAAABBBASSSABBK.",
    "..KSWSSSWSSSWWCCCCWSSSBBAAAAAAABBBASSSABK..",
    "..KSWSSSWSSSWWCCCCWSSSBBAAAAAAABBBASSSABK..",
    "..KSSSSSWSSSWWCCCCWSSSBBAAAAAAABBBASSSBBK..",
    "..KSSSSSWSSSWWCCCCWSSSBBAAAAAAABBBASSSBBK..",
    "..KWSWSSWSSSWWCCCCWSSSBBAAAAAAABBBASSABAK..",
    "..KWSWSSWSSSSWCCCCWSSSBBAAAAAABBBBASSABAK..",
    "..KBSWSSWSSSSWCCCCWSSSBBAAAAAABBBBASSABBK..",
    "..KBSWSSWSSSSWCCCCWSSSBBAAAAAABBBBASSABBK..",
    "...KSWSSWSSSSWCCCCWSSSBBAAAAAABBBBASSABK...",
    "...KSWSSWSSSSWCCCCWSSSBBAAAAAABBBBASSABK...",
    "...KSSSSSWSSSWCCCCWSSSBBAAAAAABBBASSSBBK...",
    "...KSSSSSWSSSWCCCCWSSSBBAAAAAABBBASSSBBK...",
    "...KWSSSSWSSSWCCCCWSSSBBAAAAAABBBASSSBAK...",
    "...KWSWSSWSSSWCCCCWWSSBAAAAAAABBBASSABAK...",
    "...KBSWSSWSSSWCCCCWWSSBAAAAAAABBBASSABBK...",
    "....KSWSSWSSSWCCCCWWSSBAAAAAAABBBASSABK....",
    "....KSWSSWSSSWCCCCWWSSBAAAAAAABBBASSABK....",
    "....KSWSSWSSSWCCCCWWSSBAAAAAAABBBASSABK....",
    "....KBWSSWSSSWCCCCWWSSBAAAAAAABBBASSABK....",
    "....KABSSWSSSWWCCCWWSSBAAAAAAABBBASSBSK....",
    "....KBASSAASSSWCCCWWSSBAAAAAABBBSSSSSBK....",
    "....KBBASSAAAACCCCWWSSBAAAAAAAASSSSSBBK....",
    ".....KBBBAAAAACCCCCCCCCCAAAAAAASSSBBBK.....",
    "......KBBBBAAAACCCCCCCCCAAAASSSSBBBBK......",
    ".......KKBBBBBBBAAAAASSSSSSBBBBBBBKK.......",
    ".........KKKBBBBBBBBBBBBBBBBBBBKKK.........",
    "............KKKKKBBBBBBBBBKKKKK............",
    ".................KKKKKKKKK................."
  ] };
  const paper = { x: -11, y: -11, rows: [
    ".....KK........KK......",
    "....KAAKKK...KKAAK.....",
    "...KAWWAAAKKKAAWAAK....",
    "...KWWWCWWAAAWWWWAAK...",
    "..KAWWWWCCWWWWWWWCCAK..",
    ".KAWWWWWWCCCWWCCCCWAK..",
    ".KAWWWWWWWCCCCCCCWWWAK.",
    "KACCWWWWWWCCCCCCCAWWWAK",
    "KACCCCCWWWWCCCCAAAWWCAK",
    "KAWCCCCCWWWWCAAAAAWCCAK",
    "KAWCCCCCWWWAAAAAAWWCCAK",
    "KAAWCCCCCWWWAAAAAWCCCAK",
    "KASWCCCCCWWWAAAAWCCCCK.",
    "KAASSCCCCCWWWAWCCCCCAK.",
    ".KAWWSSCCCWWWCCCCCCCAK.",
    "..KAAWCSCCCSCCCCCCCCAK.",
    "..KAAAAWSCCWSCCCCCCCK..",
    "...KAAAASACCWSSCCCAK...",
    "....KKAAASAAAAASAAAK...",
    "......KKAAAAAAAAAAK....",
    "........KKKKKAAAAK.....",
    ".............KKKK......"
  ] };
  const cover = { x: -23, y: -17, rows: [
    "...........................KK..................",
    "........................KKKDDKK................",
    "......................KKDDDBBDDK...............",
    "...................KKKDDBBBWWBBDK..............",
    ".................KKDDDBBWWWBBWWBDK.............",
    "................KDDBBWWWBBAABBBBBDK............",
    "...........KKKKKDBWWWBBAAABBBBBBBDKK...........",
    "........KKKWWCCDWWBBAAABBBBDBBBBBDWWKKK........",
    ".....KKKWWCCWWDBWBAABBBBDDDDBBBBBDCCCWWKKK.....",
    "...KKWWWCCWWCCDBWBBBBBDDCCCDBBBBBDCCCCCWWWKK...",
    "..KWWWWCWWCCCCDBWBBBDDCCCCCDBBBBBDCCCCCCWWWWK..",
    ".KWWWWWWCCCCCCDBWBBBDCCCCCCDBBBBBDCCCCCCCWWWWK.",
    "KWWWWSCCCCCCCCDBWBBBDCCCCCCCDBBBDCCCCCCCCSWWWWK",
    "KWWWCSCCCCCCCCDBWBBBDCCCCCCCCDBDCCCCCCCCCSCWWWK",
    "KCCCCSSCCCCCCCDBBBBBDCCCCCCCCCDCCCCCCCCCSSCCCCK",
    "KCCCCCSSCCCCCCCDBBBDCCCCCCCCCCCCCCCCCCCSSCCCCCK",
    "KCCCCCCSSSCAAACCDBDCCCCCCCCCCCCCAAACCSSSCCCCCCK",
    "KACCCCCCSSSSSCAAADAACCCCCCAAAAAACCSSSSSCCCCCCBK",
    "KAACCCCCCCCSSSSSSSCCAAAAAACCCSSSSSSSCCCCCCCCBBK",
    "KSAACCCWWWCCCCCSSSSSSSSSSSSSSSSSCCCCCCCCCCSBBBK",
    "KSSACCCWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSBBBK",
    ".KSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSSSBBBK.",
    "..KSSAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAASBBBBBK..",
    "...KKAAAAAACCCCCCCCCCCCCCCCCCCAAAAAASBBBBBKK...",
    ".....KKKAAAAAAAACCCCCCCCCCCCCCASSSSSSBBKKK.....",
    "........KKKAAAAAAAAAAAAAAAAAAASSSSSSKKK........",
    "...........KKKKKAAAAAAAAAAAAAASKKKKK...........",
    "................KKKKKKKKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 50, y + 40, 1, 1);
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
    const t = frame % 48;
    const up = Math.max(0,Math.min(1,(t-3)/7,(35-t)/6));
    paint(bin);
    if (t>=9 && t<24) {
      const fall = Math.floor((t-9)**2/6);
      each(paper,(x,y,c)=>{
        const u = x+11-Math.round(fall/4), v = y-17+fall;
        if (v<=5-Math.floor(u*u/64)) dot(u,v,c);
      });
    }
    turn(cover,-20,0,-0.47*up*180/Math.PI,-Math.round(12*up),-Math.round(4*up),true);
    return canvas;
  };
})();
return trashbin_iso;
},
function(){
const bookmark_iso = (() => {
  // ページを保存　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };
  const page = { x: -6, y: -18, rows: [
    "..............................KKKK.................",
    "............................KKAAAAKK...............",
    "..........................KKAAAAAAAAKKKK...........",
    "........................KKAAAAAAAASAAAAAKK.........",
    "......................KKAAAAAAAASCCACCAAAAKK.......",
    "....................KKAAAAAAAASCCWSACCCCAASAKK.....",
    "..................KKAAAAAAAASCCWWWSACCCCCCAAAAKK...",
    "................KKAAAAAAAASCCWWWWWSACCCCCCCCAAAAKK.",
    "..............KKAAAAAAAASCCWWWWWWWSACCCCCCCCCCAAAAK",
    "............KKAAAAAAAASCCWWWWWWWWWSACCCCCCCCCCCCAAK",
    "..........KKAAAAAAAASCCWWWWWWWWWWWSACCCCCCCCCCCAAAK",
    "........KKAAAAAAAASCCWWWWWWWWWWWWWSACCCCCCCACAAAAAK",
    "......KKAAAAAAAASCCWWWWWWWWWWWWWWWSACACACAAAAAASSCK",
    "....KKAAAAAAAASCCWWWWWWWWWWWWWWWWWSAAAAAAAAAASSCCCK",
    "..KKSSAAAAAASCCWWWWWWWWWWWWWWWWWWWSAAAAAAAASSWWCCCK",
    ".KSSSSSSAASCCWWWWWWWWWWWWWWWWWWWWWSAAAAAASSWWWWCCCK",
    ".KSSSSSSSCCWWWWWWWWWWWWWWWWWWWWWWWSAAAASSWWWWWWCCCK",
    "KSSSSSSCCWWWWWWWWWWWWWWWWWWWWdcWWWSAASSWWWWWWWWCCCK",
    "KSASSSSCWWWWWWWWWWWWWWWWWWWdddcWWWSSSWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWWWWWWWdddddcWWWSWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWWWWWddddddccWWWWWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWWWddddddccccWWWWWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWddddddccccbbWWWWWWWWWWddWWWWCCCK",
    "KSASSBCCWWWWWWWWWddddddccccbbWWWWWWWWWWddccWWWWCCCK",
    "KSASSBCCWWWWWWWddddddccccbbWWWWWWWWWWddccccWWWWCCCK",
    "KSASSBCCWWWWWcdddddccccbbWWWWWWWWWWddccccWWWWWWCCCK",
    "KSASSBCCWWWWWcdddccccbbWWWWWWWWWWddccccWWWWWWWWCCCK",
    "KSASSBCCWWWWWcdccccbbWWWWWWWWWWddccccWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWccccbbWWWWWWWWWWddccccWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWccbbWWWWWWWWWWddccccWWWWWWWWddWWWWCCCK",
    "KSASSBCCWWWWWbbWWWWWWWWWWddccccWWWWWWWWddccWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWWWWWddccccWWWWWWWWddccccWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWWWddccccWWWWWWWWddccccWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWddccccWWWWWWWWddccccWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWddccccWWWWWWWWddccccWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWddccccWWWWWWWWddccccWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWddccccWWWWWWWWddccccWWWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWdccccWWWWWWWWddccccWWWWWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWcccWWWWWWWWddccccWWWWWWWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWcWWWWWWWWddccccWWWWWWWWWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWWWddccccWWWWWWWWddWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWWWddccccWWWWWWWWddccWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWWWddccccWWWWWWWWddccccWWWWWWWWWWWWCCCK",
    "KSASSBCCWWWWWddccccWWWWWWWWddccccWWWWWWWWWWWWCCCCK.",
    "KSASSBCCWWWWdccccWWWWWWWWddccccWWWWWWWWWWWWCCCCCCK.",
    "KSASSBCCWWWWcccWWWWWWWWddccccWWWWWWWWWWWWCCCCCCKK..",
    "KSASSBCCWWWWcWWWWWWWWddccccWWWWWWWWWWWWCCCCCCKK....",
    "KSASSBCCWWWWWWWWWWWddccccWWWWWWWWWWWWCCCCCCKK......",
    "KSASSBCCWWWWWWWWWddccccWWWWWWWWWWWWCCCCCCKK........",
    "KSASSBCCWWWWWWWddccccWWWWWWWWWWWWCCCCCCKK..........",
    "KSASSBCCWWWWWddccccWWWWWWWWWWWWCCCCCCKK............",
    "KSASSBCCWWWWdccccWWWWWWWWWWWWCCCCCCKK..............",
    "KSASSBCCWWWWcccWWWWWWWWWWWWCCCCCCKK................",
    "KSASSBCCWWWWcWWWWWWWWWWWWCCCCCCKK..................",
    "KSASSBCCWWWWWWWWWWWWWWWCCCCCCKK....................",
    "KSASSBCCWWWWWWWWWWWWWCCCCCCKK......................",
    "KSASSBCCWWWWWWWWWWWCCCCCCKK........................",
    "KSASSBCCWWWWWWWWWCCCCCCKK..........................",
    "KSASSBCCWWWWWWWCCCCCCKK............................",
    "KSASSBCCWWWWWCCCCCCKK..............................",
    "KSASSBCCWWWCCCCCCKK................................",
    "KSASSBCCWCCCCCCKK..................................",
    "KSASSBCCCCCCCKK....................................",
    ".KKSSBCCCCCKK......................................",
    "...KKSCCCKK........................................",
    ".....KKKK.........................................."
  ] };
  const clasp = { x: 2, y: -17, rows: [
    "...................K.......",
    ".................KKYKK.....",
    "...............KKYYYYYKK.K.",
    ".............KKYYYYYYYYYKYK",
    "...........KKYYYYYYYYYYYYYK",
    ".........KKYYYYYYYYYYYYYYGK",
    ".......KKYYYYYYYYYYYYYYGGGK",
    ".....KKYYYYYYYYYYYYYYGGGGGK",
    "...KKYYYYYYYYYYYYYYGGGGGGHK",
    ".KKYYYYYYYYYYYYYYGGGGGGHHHK",
    "KYYYYYYYYYYYYYYGGGGGGHHHHK.",
    "KOYYYYYYYYYYYGGGGGGHHHHKK..",
    "KOOOYYYYYYYGGGGGGHHHHKK....",
    "KOOOOOYYYGGGGGGHHHHKK......",
    "KHOOOOOYGGGGGHHHHKK........",
    "KHHHOOOYGGGHHHHKK..........",
    ".KHHHHOYGHHHHKK............",
    "..KKHHHHHHHKK..............",
    "....KKHHHKK................",
    "......KKK.................."
  ] };
  const tab = { x: 9, y: -1, rows: [
    ".KKKKKKKKKKKKKKKKK.",
    "KMRRRRRRRRRRRRREEMK",
    "KMRRRRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRWWRRRRRRRRRREEMK",
    "KMRWWRRRRRRRRRREEMK",
    "KMRWWRRRRRRRRRREEMK",
    "KMRWWRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRRRRRRREEMK",
    "KMRPPRRRRERRRRREEMK",
    "KMRPPRRREERRRRREEMK",
    "KMRPPRRREMERRRREEMK",
    "KMRPPRREEMEERRREEMK",
    "KMRRRREEMMMEERREEMK",
    "KMRRREEMMKMMERREEMK",
    "KMRRREEMK.KMMEREEMK",
    "KMRREEMMK.KMMEEEEMK",
    "KMREEMMK...KMMEEEMK",
    "KMEEMMK.....KMMEEMK",
    "KMEEMK.......KMEEMK",
    "KMEMK.........KMEMK",
    "KMMMK.........KMMMK",
    "KMMK...........KMMK",
    "KMK.............KMK",
    ".K...............K."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 26, 1, 1);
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
    const t = frame % 48;
    paint(page);
    const progress = (t+22)%48;
    const length = Math.min(38,progress*2+6);
    const offset = Math.max(0,tab.rows.length-length);
    each(tab,(x,y,c,i,j)=>{
      if (j<offset) return;
      dot(x,y-offset-Math.ceil(x/2),c);
    });
    paint(clasp);
    if (progress>=17 && progress<=25) star(22,-9,4-Math.abs(progress-21),"W");
    return canvas;
  };
})();
return bookmark_iso;
}
]);
