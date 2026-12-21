window.pixelBatch("381-iso",[
function(){
const diva_iso = (() => {
  // 星の歌姫　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", s: "#f39964", a: "#202e63",
    c: "#258ee8", m: "#981859", t: "#ffdab3", p: "#ff90b5",
    Z: "#10959a", X: "#3bd7bf", u: "#ffcedc", d: "#64ceff",
    r: "#de4180", Q: "#0b5263"
  };
  const hair = { x: -6, y: 6, rows: [
    "..............KK.....",
    "............KKMMK....",
    ".........KKKMrMMK....",
    ".......KKMMrrrMMMK...",
    "......KMMrpprrrMMK...",
    ".....KMrrppppprmmMK..",
    ".....KmpppppuuppmMK..",
    "....KmppuuuuuuupmMMK.",
    "....KmpuuuuuuuppmMMK.",
    "...KmpuuuuuuupppmMMMK",
    "..KMmppuuuuuppppmMMMK",
    "..KmppuupppppppprmMMK",
    ".KMMmppppppppppprmMMK",
    ".KMMmmpppppppppprmMMK",
    ".KMMMmmppppppppprmMMK",
    "..KMMmmmppppppprmmMMK",
    "..KMMMmmmrppppprmmMK.",
    "..KMMMmmmrrppprrmmMK.",
    "..KMMMmmmrrppprrmmMK.",
    "...KMMMmmrrpprrmmMMK.",
    "....KMMmmmrpprrmmMMK.",
    "....KMMmmmrprprmMMMK.",
    ".....KMMmmrpprmmMMK..",
    "...KKMMMmrrrprmmMK...",
    "..KMMMmmrrrprmmMMK...",
    ".KMMmmmmrpprmmmMK....",
    "KMMmmmppprrmmmMK.....",
    ".KMMpprrrmmmmmK......",
    ".KMMmrrmmmmmMMK......",
    "..KMMmmmmmMMMK.......",
    "...KMmmMMMMMK........",
    "...KMMMMMMKK.........",
    "....KMMKKK...........",
    ".....KK.............."
  ] };
  const second = { x: 30, y: 4, rows: [
    ".......KKK............",
    "......KMMMKKKK........",
    ".....KMMMpppppKK......",
    "....KMMpppppppprK.....",
    "...KMMppppuuppprmK....",
    "...KMMpppuuuuuprrK....",
    "..KMMpppppuuuuurrmK...",
    ".KMMMppppppuuuuurmMK..",
    "KMMMMppppppppuurrmMK..",
    "KMMMMppppppppprrrmMK..",
    ".KMMMppppppprrrrrmMK..",
    ".KMMMpppppprrrrprMK...",
    ".KMMMrpppprrrrrprMK...",
    "..KMMrrppprrrrprrMK...",
    "..KMMmrrrrrrrrprrMK...",
    "..KMMMrrrrrrrrprMMK...",
    "...KMMmmmmrrrrprMMK...",
    "...KMMMMmmmrrprrMMK...",
    "...KMMMMMMMrrprrMK....",
    "....KMMMMMMrrrprMK....",
    "....KMMMMMMrrrprMK....",
    "....KMMMMMMrrrrpMK....",
    ".....KMMMMMMrrrprMK...",
    ".....KMMMMMMMrrrpMMK..",
    "......KMMMMMMMrrprMK..",
    ".......KKMMMMMMrrrMMK.",
    ".........KMMMMMMMrrMMK",
    "..........KKMMMMMMMMK.",
    "............KMMMMMKK..",
    ".............KKMKK....",
    "...............K......"
  ] };
  const starlet = { x: -1, y: -3, rows: [
    "...................KKKKKKKK................",
    "...............KKKKrrrrrrrmKKK.............",
    ".............KKpppppppppmmmmmrKK...........",
    "..........KKKpppppppppmmpprmmmmrKK.........",
    ".........KOKppppppppmppppppprrmmmmK........",
    ".........KGOKppppppppppppppppprrmmmKK......",
    "........KOYOKpprpppppppuuuuupppprrrmmK.....",
    ".......KKGYGOKrppppuuuupppppuuuppprrrmK....",
    "......KKOGYYOKpppuuppppppppppppprrrrrrmK...",
    "......KKOGYYOOKKupppppuupppppprrrrrrrrmK...",
    ".....KKOOYYYGOOOKKKKuupppppprrrrmrrrrrrmK..",
    ".KKKKOOOGWWWGGGGGGGOKpppppprrrrmmrrrrrrmK..",
    "KOGGYYYYYWWWYGGYYGOKppppppprrrmmmmrrrrrrmK.",
    ".KOGGYYYYYYYYYYYGOKppprrppmrrmmmtmmrrrrrmK.",
    "..KOOGGYYYYYYYGOOKppprrrpmmrmmmmtmmmmrrrrmK",
    "...KKOOGYYYYYGOOKpprrrrmmmmtmmmtttmmmmmrrmK",
    "....KKOYYYYGGGOKprrrrrmmmtttmmmtttsmmmmmmK.",
    "....KKGYYYGGGGOKrrrmrmmmtttttmttttssmmmmK..",
    "....KOYYGGOGGGGKrrmmmmtttttttttttssKKmssK..",
    "....KOGGGOOOGGGOKmmmmttttttttttttsKKWKssHK.",
    "....KGGOOOKOOOGOKtmttttKKKttttttssKKKKsHHK.",
    "....KGOOKKmKKOOOKHttttKKWWKttttsssKZZKsHHK.",
    "...KOOOKrrrmmKKOKHttttKKWWKttssssssKKsHHK..",
    "...KOKKmmrrmmmtKsHttttKKKKKsssssssssssHHK..",
    "....K.KmmmmsmtsssHttttKZZZKssssssssssHHHK..",
    ".......KmmmssssGHHssPPPKKKssssssssssHHHK...",
    "........KmmmssGYGssPPPPPssssssssMssHHHHK...",
    ".........KMmmHHOssssPPPsssssMssMssHHHHK....",
    "..........KMMMmmsssssssssssssMMsHHHHHK.....",
    "..........KKKMMMMsssssHHHHHsssHHHHHHK......",
    ".........KBWWKKMMMHHsHYYYYGHHHHHHHHKK......",
    "........KBWWWWWKKKKMHYYYYYGOHHHHKKKbaK.....",
    ".......KBWWWWWAASSBKHYYYYGGOHKKKccbbbK.....",
    "......KBWWWWWAASSBBdHYYYGGGOHdccccbbaK.....",
    ".....KBWWWWWAASSBBddHGGGGGOHHccccbbbaK.....",
    "....KBWWWWWAASSBBBddHOGGOOHHHccccbbbaK.....",
    "...KBWWWWWAASSBBBddddHHOHHHHccccbbbaaK.....",
    "..KtttttWAASSBBBddddddHHHHHcccbbbbaaaK.....",
    ".KtttttttASSBBBcccccccccccCccbbbbaaaK......",
    "KttttttstsSBBBcccccccccccccbbbbbaaaKK......",
    "KtttttsttsBBBKbbccccccccbbbbbbaaaaaKXK.....",
    "KttttsttssBBK.KKbbbbbbbbbbbbaaaaaKKWQK.....",
    "KttttttssHBK..KKKaabbbbbaaaaaaaaKWWWWK.....",
    "KsttttssHHK..KXXXKKKaaaaaaaaaKKKWWWWZK.....",
    ".KsssssHHK..KXXXXXXXKKKKKKKKKWWWWWWCZK.....",
    "..KHsHHHK..KXXWWWWWWWXXK.KCWWWWWWWWZZK.....",
    "...KKKKK...KXWWWWWWWWWQK.KXWWXXXXXCZQK.....",
    "...........KWWWWWWWWWWWK.KXXXXXXWWXXXK.....",
    "...........KWWWWWWWWWWZK.KXXXXXXXXWWXXK....",
    "...........KCWWWWWWWWCZK.KXQXXXXXXXXXXXK...",
    "...........KCWWWWWWWWZZK.KZXQXXXXXXXXXXK...",
    "...........KXWWXXXXXCZQK.KZXQQXXXXXXXXXQK..",
    "...........KXXXXXXWWXXXK..KXXQQQQXXXXXQK...",
    "...........KXXXXXXXXWWXXK..KXXXQQQQQQQQK...",
    "...........KXQXXXXXXXXXXXK..KKXXXKKKKKK....",
    "...........KZXQXXXXXXXXXXK....KKK..........",
    "...........KZXQQXXXXXXXXXQK................",
    "............KXXQQQQXXXXXQK.................",
    ".............KXXXQQQQQQQQK.................",
    "..............KKXXXKKKKKK..................",
    "................KKK........................"
  ] };
  const skirt = { x: 5, y: 31, rows: [
    "..................KKKKKKKKKK..........",
    "........KKKKKKKKKKQQQQQQQQYYK.........",
    ".......KQQYYQQQQQQQccccYYYcGGK........",
    "......KQQGGGYYYYccccYYYcGGGcccK.......",
    ".....KQQccddGGGGYYYYGGGGcccacccKK.....",
    ".....KQccdddddddGGGGdddddcccaccccK....",
    "....KQccddddddcdddddddddddcccaccccK...",
    "...KQccddddddcdddddcdddddddccacccccK..",
    "..KQccddddddccdddddccdddddddccaaccccK.",
    "..KccddddddccdddddcccddddddcccccaaaQQK",
    ".KccddddddcccdddddcccddddcWWcccWWWQQK.",
    "KWWcccdddcccddddcccccddcWWWWWWWWQQKK..",
    ".KWWWcccccccddccccWWccWWWWWQQWWQQK....",
    "..KWWWWWWcccccccWWWWWWWWWWQKKQQKK.....",
    "..KQQWWWWWWcccWWWWWWWWWWQQK..KK.......",
    "...KQQQQQQQWWWWWWQQQWWWQKK............",
    "....KKKKKKQQQWWQQKKKQQQK..............",
    "..........KKQQQKK...KKK...............",
    "............KKK......................."
  ] };
  const mic = { x: 30, y: 16, rows: [
    ".....KKKKK..........",
    "...KKKKKKKKK........",
    "..KKKWWWAAKKK.......",
    ".KKAWWWWWAASKK......",
    "KKAWWWWWWCASBKK.....",
    "KKWWWWWWCAABBKK.....",
    "KKAWWWWCAABSBKK.....",
    "KKAAACCAABSSBKK.....",
    "KKCCCAABBSSBDKK.....",
    "KKSABBBSSSBBDKK.....",
    "KKBBSSSSBBBDDKK.....",
    ".KKBBBBBBDDDKKKK....",
    "..KKKDDDDDKKttttK...",
    "..KXXKKKKKttttttsK..",
    ".KXXXXXXDtttttssssK.",
    "KXXXXXXXXttsssttssK.",
    "KQXXXXXXXttttttsssK.",
    "KQQXXXXXXtttttsssHK.",
    ".KQQQQQXXssssssssHK.",
    "..KQQQQQQQsssssHHK..",
    "...KKKKQQQQHsHHHBK..",
    ".......KKKKKDSSSBDK.",
    "...........KDSSSBBK.",
    "............KDSSSBDK",
    "............KDDSBBDK",
    ".............KDDDDDK",
    "..............KDDDK.",
    "...............KKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 12, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/12;
    const bounce=Math.round(1.5*Math.cos(a));
    each(hair,(x,y,c)=>dot(x+Math.round(.17*(y-12)*Math.sin(a)),y+bounce,c));
    each(second,(x,y,c)=>dot(x-Math.round(.14*(y-12)*Math.sin(a)),y+bounce,c));
    paint(starlet,0,bounce);
    paint(skirt,0,bounce+Math.round(Math.sin(a)));
    const sing=Math.max(0,Math.min(1,(t-8)/5,(43-t)/5));
    paint(mic,Math.round(4-3*sing),bounce+Math.round(7-5*sing));
    if(sing>.5)disc("M",28,24+bounce,2+Math.round(Math.sin(a*2)));
    return canvas;
  };
})();
return diva_iso;
},
function(){
const onimask_iso = (() => {
  // 呪いの仮面　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    F: "#fff2ce", J: "#aa5128", f: "#49266a"
  };
  const cords = { x: -1, y: 11, rows: [
    "..........................................KKK............",
    "........................................KKfffKK..........",
    "......................................KKffgffffKK........",
    "...........KKK.......................KffggfggffffK.......",
    ".........KKfffKK....................KfggffffhggfffK......",
    ".......KKffgffffKK..................KgffffDDDhhgffK......",
    "......KffggfggffffK................KDgffDDDKDDDhhffK.....",
    ".....KfggffhffggfffK...............KDgffDKK.KKDfhffK.....",
    ".....KgffhhDDDffgffK...............KDgfffK....KDghffK....",
    "....KfghhDDDKDDDgffDK..............KDfgffK....KDfhffK....",
    "....KgfhfDKK.KKDgffDK...............KDgffDK....KDghfDK...",
    "...KfghfDK....KDgffDK...............KDgffDK....KDghfDK...",
    "...KgfhfDK....KfgffDK...............KDgffDK....KDgffDK...",
    "..KDghfDK.....KgfffDK...............KDgffDK....KfgffDK...",
    "..KDghfDK....KDgffDK................KDfffDK....KghffDK...",
    "..KDgffDK....KDgffDK.................KDDDK....KiiiihK....",
    "..KDgfffK....KDgffDK..................KDK....KiiiiihgK...",
    "..KDfghfK....KDfffDK...................K.....KiiiihhgK...",
    "...KiiiihK....KDDDK..........................KiiihhhgK...",
    "..KiiiiihgK....KDK...........................KhhhYhgfK...",
    "..KiiiihhgK.....K...........................KYGGGGGGGYK..",
    "..KiiihhhgK.................................KGGGGGGGGGK..",
    "..KhhhYhgfK.................................KGGGGGGGGGK..",
    ".KYGGGGGGGYK................................KOGGGGGOJJK..",
    ".KGGGGGGGGGK................................KJOOOGOJHHK..",
    ".KGGGGGGGGGK................................KJOOOOOJHHK..",
    ".KOGGGGGOJJK................................KfghgOhgfK...",
    ".KJOOOGOJHHK................................KfghggghffK..",
    ".KJOOOOOJHHK................................KfghggghffK..",
    ".KfghgOhgfK.................................KfghggghfffK.",
    ".KfghggghffK................................KfhgggghgffK.",
    ".KfghggghffK................................KfhggggggffK.",
    ".KfghggghfffK...............................KggggggggfffK",
    ".KfhgggghgffK..............................KfggffgggfKffK",
    ".KfhggggggffK..............................KfgfffgfffKKK.",
    ".KggggggggfffK.............................KfffKffffK....",
    "KfggffgggfKffK.............................KfKK.KfffK....",
    "KfgfffgfffKKK...............................K....KKfK....",
    "KfffKffffK.........................................K.....",
    "KfKK.KfffK...............................................",
    ".K....KKfK...............................................",
    "........K................................................"
  ] };
  const mask = { x: 5, y: -5, rows: [
    "........................................K...",
    ".......................................KAK..",
    ".K....................................KAAK..",
    "KAK..................................KAWSK..",
    "KAAK.................................KWWSK..",
    "KSWAK...............................KWWASK..",
    "KSWWK..............................KAWWASK..",
    "KSAWWK............................KAWWASK...",
    "KSAWWAK...........................KWWWASK...",
    ".KSAWWAK..................KKKK...KWWWWASK...",
    ".KSAWWWK............KKKKKKHHHHKKKAWWWAASK...",
    ".KSAWWWWK......KKKKKHHHHHHHOGGHKAWWWWASSK...",
    ".KSAAWWWAK...KKHHHHHHHHOOGGGGGKAWWWWAASSK...",
    ".KSSAWWWWAKKKHHHHHOOOGGGGGGGKKAWWWWAAASSK...",
    ".KSSAAWWWWAKHHOOOOGGGGGGGMMKAWWWWWWAASSK....",
    ".KSSAAAWWWWAKKOOGGGGGMMMMMMKWWWWWWAAASSK....",
    "..KSSAAWWWWWWAKGGGMMMRRRGRRKWWWWWAAASSKHK...",
    "..KSSAAAWWWWWWAKKMRRRRYYYYGKWWWWAAASSSKHK...",
    "...KSSAAAWWWWWWASKRRRYFFYYGKAAWAAASSSKGOHK..",
    "..KKSSSAAAWWWWAAASKRGYFFYYGKSAAAAASSSKGGHK..",
    "..KHKSSSAAAWAAASSKRRGYYYYGGKSSSAASSSKMYGGHK.",
    "..KHKSSSAAAAASSKKRRRGYYYGGGOKSSSSSKKRYOOGHK.",
    ".KHHOKSSSAASSSKRRRRRGGGGGGOOHKKSKKRRYOOKGHHK",
    ".KHOOGKKSSSSSKRRRRRROGGGGOOHHRRKRRRYOOKKGOHK",
    ".KHOGGMMKKSKKRRRRRRRROOOOOHHRRRRRRYOOKKKGOHK",
    "KHOOGGMMMOKOYYYORRRRRROOHHHRRRRRRYOOKKKKGOHK",
    "KHOGGGMMEEEOOOOYYORRRRRRHRRRRRRRYOOOKKKMGOHK",
    "KHHGGGGMEEKKROOOOYYORRRRRRRRRRRYOOOKKKKMGOHK",
    ".KHOGGGMEEKKKKRROOOYYRRRRRRRRRYOOOKKKKKMGHK.",
    ".KHOGGGMMEEKKKKKKROOOYRRRRRPPRROOKKKKKKMOHK.",
    ".KHOGGGMMEEKKKKKKKKKOOYORRRPPRROKKKKKKMMOHK.",
    ".KHHGGGGMMEKKKKKKKKKKOOYYRRPPPRKKKKKKKMMOHK.",
    "..KHOGGGMMEEKKKKKKKKKKOOORRPPPRRKKKKKEMMOHK.",
    "..KHOGGYMMEEKKKKKKKKKKKKRRRPPPRRKKKKKEMMOHK.",
    "..KHOGGYMMMEEKKKKKKKKKKKRRPPPPRRKKKKEKMGOHK.",
    "..KHHOGGYMMEEEKKKKKKKKKKRRPPPPPRKKEKKKMGHHK.",
    "...KHOGGYMMMMEEKKKKKKKKRRRMPPPMMMEKKWEMGHK..",
    "...KHOGGYMMMMEEEKKKKKKKRMMPMMMRRRKKWWMMOHK..",
    "...KHOGGGYMMMKKEEEEEKKKKRRPMRRRKKWWWEMMOHK..",
    "...KHHOGGYMMMMKWWKEEEEEEERRRRRKKWWWWMMMHHK..",
    "....KHOGGYMMMMKKFFWWKEEEEEERKKKWWWWWMMOHK...",
    "....KHOOGYGMMMMKWFFFWWKKKKKKKKKKWWWMMOHHK...",
    "....KHHOOGYGMMMMKFFFWWKKKKKKKKKKWWWMMOHK....",
    ".....KHHOGYGMMMMMKFFWWKKKKKKKKKKKWMMOHK.....",
    "......KHOOGYGMMMMKWFFWKKKKKKKKKKKWMOOHK.....",
    "......KHHOOGYMMMMMKFFKKKKKRRRRKKKMOOHK......",
    ".......KHHOOGYMMMMMWFKKKRRKKKKKKMGOHHK......",
    "........KHHOOGYMMMMMWKKKKKKKKKEMMOOHK.......",
    ".........KHHOGGYGMMMMMKKKKKKKMMMOOHK........",
    "..........KHOOGGYGMMMMMMMEEMMMMOOOHK........",
    "..........KHHOOGGYYGMMMMMMMMMMOOOHK.........",
    "...........KHHOOOGGYYGMMMMMMMOOOHK..........",
    "............KHHHOOOGGYYMMMMGOOOHK...........",
    ".............KKHHHOOOOGGGMGOOOHK............",
    "...............KKHHHOOOOGGOOHHK.............",
    ".................KKHHHOOOOOHKK..............",
    "...................KKKHHOOHK................",
    "......................KKHHK.................",
    "........................KK.................."
  ] };
  const glow = { x: 17, y: 20, rows: [
    "..........................G",
    ".........................GG",
    "........................GG.",
    "......................GGYG.",
    "GG...................GGYGG.",
    ".GGG................GYYYG..",
    ".GGYYGG............GYYYGG..",
    "..GGYYYYG..........GYYGG...",
    "..GGYYYYYYG........GYG.....",
    "...GGYYYYYG........G.......",
    "....GGGYYGG................",
    "......GGGGG................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const a=t*Math.PI/24;
    const y=Math.round(1.4*Math.sin(a));
    each(cords,(x,v,c)=>dot(x+Math.round(Math.max(0,v-22)*.15*Math.cos(a*2+v/10)),v-y,c));
    paint(mask,0,y);
    if(Math.cos(a)>-.6){
      paint(glow,0,y);
      if(Math.cos(a)>.65){
        star(23,28+y,1,"W");
        star(39,25+y,1,"W");
      }
    }
    return canvas;
  };
})();
return onimask_iso;
},
function(){
const pelican_iso = (() => {
  // 海辺のペリカン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", Z: "#10959a",
    T: "#ea9647", d: "#64ceff", n: "#bcf4ff"
  };
  const body = { x: -3, y: -1, rows: [
    "......................K...................",
    "................KK...KCKKKKKKKKK..........",
    "...............KCCKKKKCCCWWWWWWCKK........",
    "................KCCCCCWCCCCWWWWWCCKK......",
    ".................KCCCCCCCCCCCWWWWCCAK.....",
    ".................KWCCCCCCCCWYYYYYCCCAK....",
    "................KWWWCCCCCWYYYYYYYYYCASK...",
    "................KWWWWCCWWYYYYYYYYYYYAAK...",
    "...............KWWWWWWWWWYYYYKKKYYYYAASK..",
    "...............KWWWWWWWWYYYYKKWWKYYYYASK..",
    "..............KCWWWWWWWWYYYYKKWWKYYYYASBK.",
    "..............KWWWWWWWWWYYYYKKKKKYYYYASBK.",
    "..............KCWWWWWWWWYYYYKZZZKYYYYASBK.",
    "..............KCWWWWWWWWYYYYYKKKYYYYYSSBK.",
    "..............KCWWWWWWWWWYYYYYYYYYYYASSBK.",
    "..............KCCWWWWWWWWYYYYYYYYYYYSSBBK.",
    "..............KACCCWWWWPPPPPYYYYYYYSSSBBK.",
    "...............KCCCCCCPPPPPPPYYYYASSSBBK..",
    "...............KAACCCCCPPPPPAAAAAASSBBBK..",
    "................KAAACCCCCAAAAAAASSSBBBK...",
    "................KSAAAAAAAAAAAASSSSBBBBK...",
    "................KKSSAAAAAAAASSSSSBBBBK....",
    "................KAKBSSSSSSSSSSSBBBBBK.....",
    "................KACKKBSSSSSBBBBBBBKK......",
    "..............KKKACWWKKBBBBBBBBBKKBK......",
    "...........KKKKKKACWWWWKKKKKKKKKWSBK......",
    "........KKKCCCCCBKKKKWWWWWWWWWWWWWSK......",
    "..KKKKKKCCCCCCWWWWWWWKKKWWWWWWWWWWSK......",
    ".KBBBBKCCCCCWWWWWWWWWWBBKWWWWWWWWWWSK.....",
    "..KBBKCCCCWWWWWWWWWWWWWCKWWWWWWWWWWSK.....",
    "...KBKCCWWWWWWWWWWWWWWWWCKWWWWWWWWWSSK....",
    "...KKAWWWWWWWWWWWWCCCWWWWCKCCWWWWWWWSK....",
    "...KBAACCCCCWWWWCCCCCCCCCCKCCCCCWWWWSSK...",
    "..KBBAACCCCCWWCCCCCCCCCCCCCKCCCCCWWWSSK...",
    "..KKBBAACCCCCCCCCCCCCCCCCCCKCCCCCCWWASBK..",
    ".KBBKKAASSCCCCCCCCCCCSSCCCCAKCCCCCWWASSK..",
    "KBBBCCKAAASSSSCCCCSSSCCCCCAAKCCCCCCWASSK..",
    ".KKKKKKBAAAAACSSSSCCCCCCCAAAKCCCCCCWASSK..",
    "..KBBBBSSAAAAAAAACCCCCAAAAAKCCCCCCCCASSK..",
    "...KBBBBBSSSSAAAAAAAAAAAAAAKCCCCCCCAASBK..",
    "....KBBBBBBBASSAAAAAAAAAAAKCCCCCCCCASSBK..",
    ".....KBBBBBBBBBAAAAAAAAABKCCCCCCCCCASSBK..",
    ".....KKKBBBBBBBBBBBBBBKKKCCCCCCCCCASSBK...",
    "......KSKKKKBBBBBKKKKKSBCCCCCCCCCASSBBK...",
    ".......KSSSSKKKKKSSSSSSSBCCCCCCCSSSBBKOK..",
    "........KKSSSSSSSSSSSSSSSBBBCCSSBBBBKOOOK.",
    "..........KKBSSSSSSSSBBBBBBBBBBBBBKKOOOOOK",
    "..........KOKKBBBBBBBBBBBBBBBKKKKKOOKKKKK.",
    ".........KOOTTKKKKKBBBBBKKKKKKOOOOOK......",
    ".........KOOTTTTTGTKKKKKOK....KKKKK.......",
    "..........KOOOOTTTOOOOOOOOK...............",
    "..........KOOOOOOOOOOKKKKK................",
    "...........KKKKOOOOOK.....................",
    "...............KKKKK......................"
  ] };
  const bag = { x: 25, y: 16, rows: [
    ".KKKK...........................",
    "KMMMMKKKKKKK....................",
    "KHMMMMMMMMMMKKKKKKKK............",
    "KHOMMMMMMMMMMMMMMMMMKKKKKKK.....",
    "KHOGMMMMMMMMMMMMMMMMMMMMMMMKKKK.",
    "KHOGMPPPPPPPPMMMMMMMMMMMMPPPMMMK",
    ".KHOGMMMMMMMMPPPPPPPPPPPPMMMMMHK",
    ".KHOGGMMMMMMMMMMMMMMMMMMMMMMMHK.",
    ".KHOOGGYYYYYYYYYMMMMMMMMMMMGHHK.",
    ".KHOOGGYYYYYYYYYYYYGGGGGGGGOHK..",
    ".KHHOGTTYYYYYYYYYYGGGGGGGOOHHK..",
    "..KHOOGGTTTTYYYYGGGGGGGGOOHHK...",
    "..KHOOGGGGGGTTTTTGGGGGGOOHHK....",
    "...KHOOOGGGGGGGGGGGGGOOHHKK.....",
    "...KHHHOOOOGGGGGGOOOOOHHK.......",
    "....KHHHOOOOOOOOOOOOHHHK........",
    ".....KKHHHOOOOOHHHHHHKK.........",
    ".......KKKHHHHHHKKKKK...........",
    "..........KKKKKK................"
  ] };
  const bill = { x: 25, y: 12, rows: [
    "......KKKKK......................",
    ".....KHHHHHKKKKKK................",
    "...KKHHGYYYGHHHHHKKK.............",
    "..KHHGYYYYYYYYYGGGHHKKK..........",
    ".KHGYYYYHHHYYYYYYYYGGHHKKK.......",
    "KHGGGGYYYYYYYYYYYYYYYYYGGHKK.....",
    ".KHGGGGGGGYYYYYYYYYYYYYYYYGHK....",
    "..KHGGGGGGTTTTTTTTGGGGGGGGGGHK...",
    "...KHHHHHHGGGGGGGGTTTTTTTTGGGHK..",
    "....KKKKKKHHHHHHHHHHHHGGGGGGGGHK.",
    "..........KKKKKKKKKKKKHHHHHHHGGHK",
    "......................KKKKKKKHHHK",
    ".............................KHHK",
    "..............................KHK",
    "...............................K."
  ] };
  const fish = { x: 33, y: 9, rows: [
    ".K...........KK.......",
    "KaK.......KKKaaKK.....",
    "KaaKK...KKddddcccKK...",
    "KacaaK.KdddddddccccK..",
    "KacccaKcddddddKKWccbK.",
    "KaccccccddddddKKKccbK.",
    "KacccccccccccccKcccbaK",
    "KacccccccccccccccbbaaK",
    "KacccaanncccccccnnaaK.",
    "KacaaaKabnnccbnnbaaK..",
    "KaaaKK.KaaannnaaaKK...",
    "KaKK....KKKKaaaaK.....",
    ".K..........KKKK......"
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
    const t = frame % 60;
    const k=(t+12)%60;
    const open=Math.min(1,k/10,Math.max(0,(31-k)/7));
    const gulp=Math.max(0,Math.min(1,(k-23)/7,(47-k)/12));
    paint(body);
    const h=Math.round(13+8*gulp+3*open);
    for(let j=0;j<h;j++){
      const row=bag.rows[Math.floor(j*bag.rows.length/h)];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(bag.x+i,18+j,row[i]);
    }
    if(k<27){
      const u=Math.min(1,k/24);
      turn(fish,44,15,u*.52*180/Math.PI,5-Math.round(11*u),Math.round(-12+17*u));
    }
    turn(bill,28,17,-.56*open*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return pelican_iso;
},
function(){
const rapier_iso = (() => {
  // 薔薇のレイピア　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", m: "#571e33",
    V: "#154336", N: "#237942", U: "#4db349", J: "#aa5128"
  };
  const blade = { x: -1, y: 0, rows: [
    ".......................................................K.",
    ".....................................................KKBK",
    "....................................................KBWK.",
    "..................................................KKWWBK.",
    "................................................KKBWSBK..",
    "...............................................KBWWSSK...",
    "..............................................KBWCSSK....",
    ".............................................KBWCSSBK....",
    "...........................................KKBWCSSBK.....",
    "..........................................KBCWCSSSK......",
    ".........................................KBCACSSBK.......",
    "........................................KBCACSSBK........",
    ".......................................KBCACSSBK.........",
    "......................................KBWACSSBK..........",
    "....................................KKBAACSSBK...........",
    "...................................KBCACCSSBK............",
    "..................................KBCACCSSBK.............",
    ".................................KBCACCSBBK..............",
    "................................KBCACCSBSK...............",
    "...............................KBCACSSBSK................",
    "..............................KBCACSSBSK.................",
    "........K...................KKBAACSSBSK..................",
    "......KKGKKK.KKKKKKKK......KBCAWCSSBSK...................",
    ".....KYVYYGJKKKKYYKKKKKKK.KBCAWCSSBSSK...................",
    "....KGYVVVGJGGJJKKMMMMMMMKBCAWCSSBSSK....................",
    "....KGYVUVVJGGGKKMRPRRRREMKAWCSSSSSK.....................",
    "....KOGGVUVVGGKMMRRRRRRRREMKCSSSSSK......................",
    ".....KOOVUUVVKMRRRRPPRRRRREMKSSSSK.......................",
    ".....KKKVVUUKMRRPPPRRRRREERRMKKKKKKKKK...................",
    "....KYYKVVUUKMRPRRRRMMEEEEEEMMKVVVVVVVK..................",
    "...KYYYJKVVKMRPRRRRPPRREEEEEEEMKNUUNVK...................",
    "...KYYYJKVKMRPRRRRPRmmRREEEEEEMKUNNVK....................",
    "..KYYYJJKVKMRRRRRRREPRmREEEEEEEMKVKK.....................",
    "..KYYYJKYKVKMRRRRRmRmmREMEEEEREMKK.......................",
    "..KYYYKYYYKKMRRRREEERRmMMMEERREMK........................",
    "..KYYKYYYYJKMREEEEEmEEMMMMRRRRMK.........................",
    "..KYYKYYYJJKKMMEEEEEMMMMRRRRRMKJK........................",
    "...KKYYYJJKKKMMMEEEEERRRRRRRRMKJJK.......................",
    "...KKYYYJKKYYKMMEEEEERRRRRRRMKGGJJK......................",
    "....KYYYJKKYKBKMMEEEEERRRRMMKHGGGJHK.....................",
    "....KYYYJKKKBSBKMMEEEEEEMMMKKHGGGJHK.....................",
    ".....KYYYKKGSBBBKMMMMEEEEMKGGKGGGJHK.....................",
    ".....KYYYKBSGGBDDKMMMMMMMKKGGKGYYGHKK....................",
    ".....KKKKBSBBBGGK.KKKKKKK.KGGKYYYYGKK....................",
    "...KKGGGBSBBBDDKGKK.......KGKYYYYGGOKK...................",
    "..KYYYYYGGBBDDKYKGGKKK....KGKGYYGGOHKK...................",
    ".KYYYYPYGGJGDKKJYGGGGGKKKKGGKGGGGGOHKK...................",
    ".KYYPPPRRGJDGGKKKGGGGGGGGGKKKKOOOOHKJK...................",
    "KGYYPPPRRGJHKKGGGKJJGGGGGGGGGGKHHHKJK....................",
    "KGYRPPRREMJHKGGGGGKKKJGGGGGGGGGKKKJK.....................",
    "KGGGRRREEJJHKKJJGGGGGKKJJJJJJJJJJJK......................",
    ".KGGEEEEMJHK..KKKJJJJJJKKKKKKKKKKK.......................",
    ".KJJJJMJJHHK.....KKKKKKKKKK..............................",
    "..KHJJHHHHK..............................................",
    "...KKHHHKK...............................................",
    ".....KKK................................................."
  ] };
  const petal = { x: 17, y: 33, rows: [
    "...KKK.....",
    "..KMMMKKKK.",
    ".KMMPPPMMMK",
    "KMPPRRRRRMK",
    "KMRRRRRRMMK",
    "KMMRRRRRMK.",
    "KMMRRRRMMK.",
    ".KMRRMMMK..",
    ".KMMMMKK...",
    "..KMKK.....",
    "...K......."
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
    const k=(t+5)%48;
    const thrust=Math.round(6*Math.max(0,Math.min(1,(k-10)/3,(23-k)/8)));
    paint(blade,thrust,-thrust);
    if(k>10&&k<17)star(49+thrust,5-thrust,k===13?3:1,"W");
    if(k>=21&&k<43){
      const h=k-21;
      turn(petal,22,38,h/6*180/Math.PI,Math.round(h*.65+3*Math.sin(h/3)),Math.round(h*.56),true);
    }
    return canvas;
  };
})();
return rapier_iso;
},
function(){
const waffle_iso = (() => {
  // バターのワッフル　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", f: "#49266a"
  };
  const waffle = { x: -4, y: 5, rows: [
    ".........................KKKKKKKKKKK.........................",
    "...................KKKKKKGGGGGGGGGGGKKKKKK...................",
    "................KKKGGGGGTTTTTTTTTTTTTGGGGGKKK................",
    "..............KKGGGTTTTTYGHHHOOOOOJGYTTTTTGGGKK..............",
    "...........KKKGGTTTOOJYYHYYJOOOOOJYYHYYJOOTTTGGKKK...........",
    "..........KGGGTTGOOJGYGHHJGYGOOJGYGHHJGYGOOJGTTGGGK..........",
    "........KKGGTTJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHTTGGKK........",
    ".......KGGTTOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOTTGGK.......",
    "......KGGTOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOTGGK......",
    ".....KGGTYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYTGGK.....",
    "....KGGTJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHTGGK....",
    "...KGGTOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOTGGK...",
    "..KGGTOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOTGGK..",
    "..KGTOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJTGK..",
    ".KGGTYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYTGGK.",
    ".KGTJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHTGK.",
    "KGGTYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYTGGK",
    "KGGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGGK",
    "KGGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGGK",
    "KGGHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOGGK",
    "KGGJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJGGK",
    "KGGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGGK",
    "KGGTGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGTGGK",
    "KTGTJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHTGTK",
    "KOGGTYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYTGGHK",
    "KOTGTHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJTGTHK",
    "KOOGGTOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOTGGHHK",
    "KOOTGGTOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOTGGTHHK",
    "KOOOIGGTOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOTGGTHHHK",
    "KOOOOIIGTYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYGOOJGYGHHJGYTGGTHHHHK",
    "KJOOOTTIITHHOOJJGYGYGHHHOOJJGYGYGHHHOOJJGYGYGHHHOOJTGGTJHHHHK",
    "KJOOOTTTGIITOOOOJGYGHHHOOOOOJGYGHHHOOOOOJGYGHHHOOTTGGTJJHHHHK",
    ".KJOOTTTTTGIITOJYYHYYJOOOOOJYYHYYJOOOOOJYYHYYJOTTGGTTJJJHHHK.",
    ".KJOOTTTTTTGGIIIGHHJGYGOOJGYGHHJGYGOOJGYGHHJGTTGGGTJJJJJHHHK.",
    "..KJOTGTTTTTTTGGIITOJJGYGYGHHHOOJJGYGYGHHHTTTGGTTTJJJJJJHHK..",
    "..KJJTTGGTTTTTTTGGGTTTTTYGHHHOOOOOJGYTTTTTGGGTTOOJJJJJJJHHK..",
    "...KJJTTTGGTTTTTTTTGGGGGTTTTTTTTTTTTTGGGGGTTTOOOOJJJJJJJHK...",
    "....KJOTTTTGGTTTTTTTTTTTTGGGGGGGGGGGTTTTTTOOOOOOOJJJJJJHK....",
    ".....KOOTTTTTGGGTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJHHK.....",
    "......KOOOTTTTTTGGGGTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJHHHK......",
    ".......KOOOTTTTTTTTTGGGGGGGTTTTTTTTTTTTTOOOOOOOJJJHHHK.......",
    "........KKOOOOTTTTTTTTTTTTTGGGGGGTTTTTTTOOOOJJJJJHHKK........",
    "..........KOOOOOTTTTTTTTTTTTTTTTTTTTTTTTOJJJOJJJJHK..........",
    "...........KKKOOOOOTTTTTTTTTTTTTTTTTTTTJJOJJJJJKKK...........",
    "..............KKOOOOOOOOOTTTTTTTTTTTOOOJJJJJJKK..............",
    "................KKKOOOOOOOOOOOOOOOOOOOOJJJKKK................",
    "...................KKKKKKOOOOOOOOOOOKKKKKK...................",
    ".........................KKKKKKKKKKK........................."
  ] };
  const berries = { x: 27, y: 2, rows: [
    ".......KKK..................",
    "....KKKcccKKK...............",
    "...KccchccccbK..............",
    "..KchhiifihcbbK.............",
    ".KcchiffbficcbaK............",
    ".KchhhfbafhhcbaK............",
    "KccCCifffihcbbaaK.KKK.......",
    "KccCChhihhhcbbaKKKcccKKK....",
    "KcccccchcccbbbKccchccccbK...",
    "KbccccccccbbbKchhiifihcbbK..",
    "KbcccccccbbbKcchiffbficcbaK.",
    ".KbbbbbbbbbaKchhhfbafhhcbaK.",
    ".KabbbbbbaaKccCCifffihcbbaaK",
    "..KaaaaaaaaKccCChhihhhcbbaaK",
    "...KaaaaaaaKcccccchcccbbbaaK",
    "....KKKaaaKKbccccccccbbbaaaK",
    ".......KKK.KbcccccccbbbaaaaK",
    "............KbbbbbbbbbaaaaK.",
    "............KabbbbbbaaaaaaK.",
    ".............KaaaaaaaaaaaK..",
    "..............KaaaaaaaaaK...",
    "...............KKKaaaKKK....",
    "..................KKK......."
  ] };
  const butter = { x: 9, y: 8, rows: [
    "...........HHH............",
    ".........HHYYYHH..........",
    ".......HHYYFFYYYHH........",
    ".....HHYYFFFFFFYYYHH......",
    "...HHYYFFFFFFFFFFYYYHH....",
    ".HHYYFFFFFFFFFFFFFFYYYHH..",
    "HFYYYFFFFFFYYYYYFFFFFYYYH.",
    "HOFYYFFFFYYYYYYYYYYYYYYYYH",
    "HOOOFFFYYYYYYYYYYYYYYYYGGH",
    "HOIIOOFYYYYYYYYYYYYYYGGGGH",
    "HOOOIIOOFYYYYYYYYYYGGGGGGH",
    "HHOOOOIIOOFYYYYYYGGGGGYGGH",
    "HHHHOOOOIIOOFYYGGGGGYYGHHH",
    ".HHHHHOOOOIIOYGGGGGYGHHHHH",
    "..HHHHHHOOOOOYGGGYYHHHHHH.",
    "....HHHHHHOOOYGYYHHHHHH...",
    "......HHHHHHOYYHHHHHH.....",
    "........HHHHHHHHHHH.......",
    "..........HHHHHHH.........",
    "............HHH..........."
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
    const k=(t+25)%72;
    const melt=Math.min(1,k/47,(72-k)/14);
    paint(waffle);
    const flow=[[20,20,1,-1,9],[20,21,-1,1,12],[26,24,1,1,12],[26,24,-1,1,13],[14,20,-1,-1,6]];
    for(const [x,y,dx,dy,len] of flow){
      const n=Math.round(len*melt);
      for(let j=0;j<=n;j++){
        const u=x+dx*j,v=y+Math.round(dy*j*2/3);
        disc("Y",u,v,2);
        if(j%4<2)dot(u,v-1,"F");
      }
    }
    paint(berries);
    paint(butter,0,Math.round(melt*2));
    return canvas;
  };
})();
return waffle_iso;
},
function(){
const paddleboat_iso = (() => {
  // 足こぎスワン　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", c: "#daeaff", Z: "#10959a",
    d: "#64ceff", I: "#ffdaac", J: "#aa5128", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const swan = { x: -3, y: -1, rows: [
    "...............KKK..............................................",
    ".............KKYYYKK.......................KKKKKKK..............",
    "...........KKYYYYYYYKK...................KKcccccccKK............",
    ".........KKYYYYYYYYYYYKK...............KKWWWWWWWcccAKK..........",
    ".......KKYYYGGYYYYYYYYYYKK............KcWWWWWWWWccccAAK.........",
    ".....KKYYYYYYYGGYYYYYYYYYYKK.........KcWWWWWWWWWWcccAASK........",
    "...KKYYYYYYYYYYYGGYYYYYYYYYYKK.......KWWWWWWWWWWccccAAAK........",
    ".KKYYYYIYYYYYYYYYYGGYYYYYYYYYYKK....KcWWWWWWWWWWccccAAASK.......",
    "KGYYYYYYIIYYYYYYYYYYGGYYYYYYYYYYKK..KcWWWWWWWWWcccccAAASK.......",
    "KOOGYYYYYYIIYYYYYYYYYYGGYYYYYYYYYYKKccWWWWWWWWWcccccAAASBK......",
    "KOOOOGYYYYYYIIYYYYYYYYYYGGYYYYYYYYYKcccWWWWWWcccccKKKASSBK......",
    "KHHOOOOGYYYYYYIIYYYYYYYYYYGGYYYYYYYKcccccccccccccKKWWKSSBK......",
    "KHHHHOOOOGYYYYYYIIYYYYYYYYYYGGYYYYYKAccccccccccccKKWWKSSBK......",
    ".KKHHHHOOOOGYYYYYYIIYYYYYYYYYYGGYYYKAcccccccccccAKKKKKSBBK......",
    "...KKHHHHOOOOGYYYYYYIIYYYYYYYIIYGGGGKAccccccccAAAKZZZKBMMK......",
    ".....KDHHHHOOOOGYYYYYYIIYYYIIYYYGGOOKAAAAAAAAAAAAAKKKMRPRMK.....",
    ".....KDSDHHHHOOOOGYYYYYYIIIYYYGGOOOOKCAAAAAAAAAASSSSBMRRPPMK....",
    ".....KDSDKKHHHHOOOOGYYYYYYYYGGOOOOHKACSSAAAAAASSSSSBMRRRRRPMK...",
    ".....KDSDKZKKHHHHOOOOGYYYYGGOOOOHHHKACWSSSSSSSSSSBBBMMRRRRRRMK..",
    ".....KDSDKZddKKHHHHOOOOGGGOOOOHHHHKKACWWWBSSSSBBBBBBKMMRRRRRRMK.",
    ".....KDSDKZddddKKHHHHOOOYOOOHHHHKK.KACWWWWWBBBBBBBKK.KMMMRRRRRMK",
    ".....KDSDKZddddddKKHHHHOYOHHHHDK...KACWWWWWWWWCSSK....KKMMMMMMMK",
    ".....KDSDKZddddddddKKHHHHHHHDSDK...KACWWWWWWWWWASSK.....KKKMMMMK",
    ".....KDSDKZddddddddddKKHHHKKDSDK...KAAWWWWWWWWWCSSK........KKKK.",
    "...KKKDSDKZddddddddddZZKKKQKDSDKKKKKBACWWWWWWWWWASSK............",
    "..KCBKDSDKZddddddddZZZdnnZZKDSDKSWBKBAAWWWWWWWWWCSSK............",
    "..KBWKDSDKZZddddddZZdnnddnnKDSDKQQSWKBACWWWWWWWWWASSK...........",
    "...KCKDDDKZZddddZZdnnddddddKDSDKQQQQKBAAWWWWWWWWWCSSK...........",
    "...KBKDDDKSQZdZZdnnddddddddKDSDKZQQQQKBACWWWWWWWWWASSK..........",
    "...KBCKKKWWCSZdnnddddddddddKDSDKnZZQQKBAAWWWWWWWWWCSSK..........",
    "....KBCWWWWWWCSZdddddddddddKDSDKddZZZQKBACWWWWWWWWWASSK.........",
    "....KBCWWWWWWWWCSZdddddddddKDSDKddddZZKBAAWWWWWWWWWCSSK.........",
    ".....KBCWWWWWWWWWCSZZddddddKDSDKdddZZZQKBACWWWWWWWWCASBK........",
    ".....KBCWWWWWWWWWWWWCCZZdddKDSDKddZZQSSKBACWWWWWWWWCASBK........",
    ".....KBACWWWWWWWWWWWWWWCCCCKDSDKZZSSCCKKKAWWWWWWWWWCASBK........",
    "......KACCCWWWWWWWWWWWWWWWCKDDDKCCCCKKSCCWWWWWWWWWWAASBK........",
    "......KBACCCCWWWWWWWWWWWWWWWKKKCCWWKSCWWWWWWWWWWWWCASSBK........",
    ".......KACCCCCCCWWWWWWWWWWWWWWWWWWKCWWWWWWWWWWWWWWAASSBK........",
    "........KACCCCCCCCWWWWWWWWWWWWWWWKAWWWWWWWWWWWWWWCASSBK.........",
    ".........KCCCCCCCCCCCCCCCCWWWWWWWKCWWWWWWWWWWWWWWAASSBK.........",
    "..........KACCCCCCCCCCCCCCCCCCCCKACWWWWWWWWWWWWWCASSBKCK........",
    "...........KAACCCCCCCCCCCCCCCCAAKACWWWWWWWWWWWWCAASSBKCK........",
    "............KAAAACCCCCCCCCCCCCCCKAAWWWWWWWWWWCAAASSBKCK.........",
    ".............KKAAAACCCCCCCCCCCCCKBACWWWWWWCCAAAASSBBKCK.........",
    "...............KAAAAACCCCCCWWWWWKBAAACCCCAAAAASSSBBKCCK.........",
    "................KKAAAAAACCCCCWWWWKBAAAAAAAAASSSBBBKCCK..........",
    "..................KKAAAAAAACCCCCCKBBSAAAASSSBBBBKKCAK...........",
    "....................KKKAAAAAAACCCCKBBBBBBBBBBBKKCAAK............",
    ".......................KKAAAAAAAAAAKKBBBBBBKKKAAAAK.............",
    ".........................KKKKAAAAAAAAKKKKKKAAAAKKK..............",
    ".............................KKKKKKAAAAAAAKKKKK.................",
    "...................................KKKKKKK......................"
  ] };
  const paddleRim = { x: 7, y: 26, rows: [
    "...........KKKKK.........",
    ".........KKHHHHHKK.......",
    ".......KKYYYYYHHHHKK.....",
    ".....KKYGYYYYYGYHHHHK....",
    "....KYGGGGYYYGGGGYHHHK...",
    "...KGGGGGHHKKKGGGGGHHHK..",
    "..KGGGGGJHHK.KJGGGGGHHK..",
    "..KYGGJOJHHHKKJOJGGYHHHK.",
    ".KGGGHHJOJHHHJOJHHGOOHHK.",
    ".KGGGHKKJYYYYGOJHKGOOHHK.",
    ".KGGHHKKYYYYYGGHHHKOGHHHK",
    "KGGGHHHYYYYYYGGOHHHGGGHHK",
    "KGGGJJJYYYYYGGGOJJJGGGHHK",
    "KGGGOOOGYYYYGGOHOOOGGGHHK",
    "KGGGJJJGGGGGGOOHJJJGGGHHK",
    "KGGGHHKOGGGGOOHHHKKGGGHK.",
    ".KGGHHHKOOOOOHHHHHKOGHHK.",
    ".KGGGHHKJHHHHHOJHHGOOHHK.",
    ".KGGGHHHJOJHKJOJHHGOOHK..",
    "..KGGGHJOJHHKKJOJGGOHHK..",
    "..KGGGGGOJHHKKJOGGGGHK...",
    "...KGGGGGGHHHHGGGGGHK....",
    "....KGGGGGGGGGGGGGHK.....",
    ".....KKGGGGGGGGGHKK......",
    ".......KKGGGGGHKK........",
    ".........KKKKKK.........."
  ] };
  const wake = { x: 2, y: 42, rows: [
    "...nnnnnnnQQQ.................................",
    "QnnWWWWWWWWWnnnnQ.............................",
    "nnWWWWWWWWWWWWWnnnnn..........................",
    ".nnWWWWWWWWWWWWWnnnnnnQQ......................",
    "..QnWWWWWWWWWWWWWnnnnnnnQQQ...............QQQQ",
    "...QQnnWWWWWWWWWnnnnnnnnnnZQQQQ.....ZZZZZZZZQ.",
    "....QQQnnnnnnnnnnnnnnnnnnnnZZZZZZZZZZZZnnnZQ..",
    "......QQQQQnnnnnnnnnnnnnnnWWWWWWWWnnnnnZZQQ...",
    "..........QQQQQQZnnnnnnnZZZnnnnnnZZZZZZQQQ....",
    "..............QQQQQQZZZZZZZZZZZZZZZQQQQQQ.....",
    "..................QQQQQZZZZZQQQQQQQQQ.........",
    "......................QQQQQQQ................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a=t*Math.PI/18,y=Math.round(Math.sin(a*2));
    paint(swan,0,y);
    turn(paddleRim,18,39,a*360/Math.PI,0,y,true);
    paint(wake,Math.round(2*Math.sin(3*a)));
    for(let i=0;i<3;i++){
      const u=(t+4*i)%12/12;
      disc("n",13-Math.round(12*u),45-Math.round(6*Math.sin(u*Math.PI)),1);
    }
    return canvas;
  };
})();
return paddleboat_iso;
},
function(){
const firtree_iso = (() => {
  // 山のもみの木　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    h: "#512531", V: "#154336", N: "#237942", U: "#4db349",
    T: "#288eee", J: "#aa5128"
  };
  const pine = { x: -3, y: -4, rows: [
    "...........................KKK...........................",
    "..........................KWWWK..........................",
    ".........................KWWWWWK.........................",
    "........................KWWWWWWWK........................",
    ".......................KWWWWWWWWWK.......................",
    "......................KWWWWWWWWWWWK......................",
    "......................KWWWWWWWWWWWK......................",
    ".....................KWWWWWWWWWWWWWK.....................",
    "....................KWWWWWWWWWWWCWWWK....................",
    "...................KWWWWWWWWWWWWWCWWCK...................",
    "...................KWWWWWWWWWWWWWCWWCK...................",
    "..................KWWWWWWWWWWWWWWWCWCCK..................",
    ".................KWWWWWWWWWWWWWWWWWCCCCK.................",
    ".................KCWWWWWWWWWWWWWWWWCCCCK.................",
    "...............KKWWWWWWWWWWWWWWWWWWCCSCCK................",
    "..............KWWWWWCWWWWWWWWWWWWWWCCSSSCK...............",
    "..............KWWWWWCWWWWWCWWWWWWWWWCNSSSK...............",
    ".............KCWWWWWCWWWWWCWWWWWWWWWWWNNSSK..............",
    ".............KCWWWCCAWWWWWAWWWWWAWWWWWVVNNK..............",
    ".............KVCCCCUCWWWWWAWWWWWAWWWWWAVVVVK.............",
    ".............KVVNNNNCWWWCCUAAWWWAAAWWWAVVVVK.............",
    "..............KVVNNNNCCCCUUUAAAAAUAAAAVVVVVK.............",
    ".............KWKVNNNNUUUNNNNUUUUUUVVVVVVVVKK.............",
    "............KWWWKVNNNNNNVVNNNNUUUNVVVVVVVVKCK............",
    "...........KWWWWKVVVNNNNVVVVNNNNNVVVKVVVVVKCCK...........",
    "..........KKWWWWWKVVNVVVKKVVNNNVNVKVKKVKVKCCCKK..........",
    "........KKWWWCWWWWKKVVVVKWKKVVVVVKWKWKVKKCCCCCCKK........",
    ".......KWWWWWCCCCWWKVKKKWWWKVVVKVKCCWWKCCCCCCCCCCK.......",
    ".......KWWWWWCCCWWWWKCCCCWWWKKKWKCCCCWCCCCCACCCCCK.......",
    "......KCWWWWWCWWWWWCCCWWWCWWWWWWWWWACCCCCCCACCCCCAK......",
    "......KCWWWCCUWWWWWCWWWWWCCWWWWCWWWWWACCCCCNAACCCAK......",
    "......KVCCCCUCWWWWWCWWWWWCWWWWWAWWWWWACCCCCAVAAAAVK......",
    "......KVUUUUUCWWWCCCWWWWWCWWWWWAWWWWWAAACCCAVVVVNVK......",
    ".......KVUUUNNCCCCUCWWWCCCWWWWWCAAWWWANAAAAVVVVVVVK......",
    ".......KVVNNNNNNNNUUCCCCNCWWWCCUNAAAAVVVVVVVVVVKVVK......",
    ".......KKVNNNNNVNVNNNNNNNNCCCCUUNNNNVVVVVVVVVVVKKK.......",
    "......KWWKVNVNVVVVNNNNNNNNVVAUUNNNNVVVVVVVVVVKKCCCK......",
    "....KKWWWKVVVVVKVKVNNNNNVVVVUUNNNNNVVVVVVVVVKCCCCCCKK....",
    "..KKWWWWWWKVKVKWKKVNVNNVVVKKUVVNVVVKKVVVVVVVKCCCCCCCCKK..",
    ".KWWWWWWWWWKWKWWWWKVVVVVKKWKVVVNVVVKWKKKVVKKCCCCCCCCCCCK.",
    ".KWWWWWCCCWWWWWWWCKVKVVKWWWKVKKVKKKWWCCCKKCCCCCCCACCCCCK.",
    "KCWWWWWCWWWWWWWWCCAKCKKWWWWWKWKVKWWWCCAACCCCCCCCCACCCCCAK",
    "KCWWWCCAWWWWWCCCWWWAACWWWWWCWCCKWWWCCAWWWCCACCCCCSAACCCAK",
    "KNCCCCUCWWWWWCWWWWWUWWWWWCCCWWWCWWWWWAWWWWWACCCCCANAAAAVK",
    "KVVUUUUCWWWCCCWWWWWCWWWWWCWWWWWAWWWWWAWWWWWCAACCCAVVVVVVK",
    "KVVVNNNUCCCCACWWWWWCWWWWWCWWWWWAWWWWWAWWWWWASAAAAVVVVVVVK",
    ".KKVVNNNNNUAACWWWCCCWWWCCCWWWWWCAAWWWAAAWWWASSVVVVVVVVKK.",
    "...KVVNNNNNUUUCCCCNNCCCCACWWWCCUUAAAANNAAAANNNVVVVVVVK...",
    "....KVVNNNNUVUVNNNNNNNUUUUCCCCNUUUUNNNVVVVVVVVVVVVVVK....",
    ".....KVNNVNVVVVNNNNNNNNVVNNNNNNNVVNNNNVVVVVVVVVVVVVK.....",
    "......KVVVVVKVKVNNNNNVVVVNNNNNNNVVVVNNVVVVKVKVVVVVK......",
    "......KVVKVK.KKVNVNNVVVKKVVVNVVVKKVVVVVVVVKK.KVKVVK......",
    ".......KK.K....KVVVVVKKOKVVVNVVVKHKKVVVVVK....K.KK.......",
    "...............KVKVVKKJOOKKKNKKKJHhKKVVKVK...............",
    "................K.KK.KJOOTOKVKHJJHhK.KK.K................",
    ".....................KJOOTOKVKHJJHhK.....................",
    ".....................KJOOTOOKOHJJHhK.....................",
    ".....................KJOOTOOOOHJJHhK.....................",
    ".....................KHOOOOOOOHJJHhK.....................",
    ".....................KHJOOOOOOHJJhhK.....................",
    "......................KJJJJJJJHHHhK......................",
    ".......................KJJJJJJHHHK.......................",
    "........................KKKKKKKKK........................"
  ] };
  const snow = { x: 31, y: 12, rows: [
    "....BBB......",
    "...BWWWBBB...",
    "..BWWWWWCAB..",
    ".BWWWWWWWCAB.",
    "BCWWWWWWCAASB",
    "BCCCWWWCAASBB",
    "BACCCCCAASSBB",
    ".BAAAAAASSBB.",
    "..BSSSSBBBB..",
    "...BBBBBBB..."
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
    const wind=t<40?Math.sin(t*Math.PI/20):0;
    each(pine,(x,y,c)=>dot(x+Math.round(-wind*6*Math.max(0,(46-y)/46)**2),y,c));
    if(t<28||t>55)paint(snow,-Math.round(2*wind),0);
    else if(t<=49){
      const h=t-28,x=Math.round(4+.46*h),y=Math.round(.066*h*h);
      paint(snow,x,y);
      disc("C",35+x,11+y,1);
      disc("W",43+x,16+y,1);
    }
    return canvas;
  };
})();
return firtree_iso;
},
function(){
const typewriter_iso = (() => {
  // 手動タイプライター　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Z: "#10959a",
    X: "#3bd7bf", n: "#bcf4ff", Q: "#0b5263"
  };
  const carriage = { x: 4, y: -8, rows: [
    "........................................K...........",
    "....................................KKKKBK..........",
    "................................KKKKBBBBBAK.........",
    ".............................KKKBBBBBAAAACK.........",
    ".........................KKKKBBBBAAAACCCCAK.........",
    "......................KKKBBBBBAAACCCCWWWWAK.........",
    "..................KKKKBBBBAAAACCCWWWWWWWWAK.........",
    "..............KKKKBBBBBAAACCCCWWWWWWWWWWWAK.........",
    "...........KKKBBBBBAAAACCCWWWWWWWWWWWWWWWAK.........",
    ".........KKBBBBAAAACCCCWWWWWWWWWWWWWWWWWWAK....KKK..",
    "........KBBBAAACCCCWWWWWWWWWWWWWWWWWWWWWWAK.KKKBBBK.",
    "........KBAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWAKKBBBBDDDK",
    "........KBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWAKKBDDDBBDK",
    "........KBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWAKKBDBBCBDK",
    "........KBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWAKBBWCCABDK",
    "........KBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWABBSWAAABDK",
    "........KBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSBWAAABDK",
    "........KBACCCWWWWWWWWWWWWWWWWWWWWWWWSSSSBBBBWAAABDK",
    "........KBACCCWWWWWWWWWWWWWWWWWWWSSSSBBBBBBBBAAABBDK",
    "........KBACCCWWWWWWWWWWWWWWWWSSSBBBBBBBBBBBDDBBBBDK",
    "........KBACCCWWWWWWWWWWWWSSSSBBBBBBBBBBBDDDDDBBBBDK",
    "...KKKK.KBACCCWWWWWWWWWSSSBBBBBBBBBBBDDDDCDDDDBBBBDK",
    ".KKBBBBKKBACCCWWWWWSSSSBBBBBBBBBBDDDDCCCCCDDBDBBDDDK",
    "KBBBDDDDKBACCCWSSSSBBBBBBBBBBBDDDCCCCCCCCCKKKDDDKKK.",
    "KBDDBBBDBBACSSSBBBBBBBBBBBDDDDCCCCCCCCCCCK...KKK....",
    "KBDBCCBDSSSSBBBBBBBBBBBDDDCCCCCCCCCCCKKKK...........",
    "KBWCAABDBBBBBBBBBBBDDDDCCCCCCCCCCKKKK...............",
    "KBWAAABDBBBBBBBDDDDCCCCCCCCCCCKKK...................",
    "KBWAAABDBBBBDDDCCCCCCCCCCCKKKK......................",
    "KBWAAABDDDDDCCCCCCCCCCCKKK..........................",
    "KBAABBBDDDCCCCCCCCCKKKK.............................",
    "KBDBBBBDDDCCCCCKKKK.................................",
    "KBDBBBBDKKCCKKK.....................................",
    "KBDBBBBDK.KK........................................",
    "KBDBDDDDK...........................................",
    ".KDDKKKK............................................",
    "..KK................................................"
  ] };
  const body = { x: 1, y: 11, rows: [
    ".........................................KK...............",
    ".....................................KKKKnnK..............",
    ".................................KKKKnnnnZnK..............",
    ".............................KKKKZnnnZZZZZZnK.............",
    ".........................KKKKZZZZZZZZZZZZZZnK.............",
    ".....................KKKKZZZZZZZDDZZZZZZZZZZnK............",
    ".................KKKKZZZZZZZZDDDDDDZSZZZZZZZnK............",
    ".............KKKKZZZZZZZZZDDDDDDSDDSDZZZZZZZZnK...........",
    ".........KKKKZZZZZZZZZZDDDDDSDDSDDSDDDZZZZZZZnKK..........",
    ".....KKKKZZnnZZZZZZDDDDDSDDDSDDSDSDDDDDZZZZZZZXXKK........",
    "...KKZZnnnnZZZZZDDDDSDDDSDDDSDSDSDDDDDQZZZZZZZXXXXK.......",
    "..KZnnnZZZZZZDDDSDDDDSDDDSDSDDSSDDDDDQZZZZZZQQZXXXXK......",
    ".KXZZZZZZZZDSSDDDSSDDDSDDSDSDSDSDDDDQZZZQQQQQQZXXXXK......",
    "KDXXZZZZZZZZDQSSSDDSSDDSDSDSSDSDDDDQDQQQQQQQQQQXXXXXK.....",
    "KDXXZZZZZZZZDDQQDSSDDSDSDSDSSSDDDDQDQQQQQQQQQQQXXXXXK.....",
    "KDXXXZZZZZZZZDDDQQDSSSSSSDSSSDDDQQDQQQQQQQQQQXXXXXXXK.....",
    "KDXXXZZZZZZZZDDDDDQQDDSSSSSSDDQQDQQQQQQQQXXXXXXXXXXXXK....",
    "KDXXXXZZZZZZZZDDDDDDQQQQQQQQQQDDQQQQQXXXXXXXXXXXXXXXXK....",
    "KDXXXXZZZZZZZZZZDDDDDDDDDDDDDDQQQXXXXXXXXXXXXXXXXXXXXK....",
    "KDXXXXXZZZZZZZZQQQQQDDDDDDQQQXXXXXXXXXXXXXXXXXXXXXXXXXK...",
    "KDQXXXXZZZZQQQQQQQQQQQQQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXK...",
    "KDQXXXXXZQQQQQQQQQQQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXDK..",
    "KDQXXXXXZQQQQQQQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXDK.",
    "KDQXXXXXQQQQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXKKXXXXXnnZDK",
    "KDQXXXXXQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXKKKCDKnnnnZQQDK",
    "KDZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXKKKKCCCBDKZQQQQQQDK",
    "KDQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXKKKCCCCBBBBDKQQQQQQQDK",
    "KDQXZXXXXXXXXXXXXXXXXXXXXXXXXXXXKKKKCCCBBBBBBBBDKQQQQQQQDK",
    "KDQXXZXXXXXXXXXXXXXXXXXXXXXXXKKKCCCCBBBBBBBBBBDDKQQQQQQQDK",
    "KDQQXXZXXXXXXXXXXXXXXXXXXKKKKCCCBBBBBBBBBBBDDDKKQQQQQQQQDK",
    "KDQQQQXZZXXXXXXXXXXXXXKKKCCCCBBBBBBBBBBDDDDKKKQQQQQQQBBDDK",
    "KDQQQQQXXZXXXXXXXXXXXKCCCBBBBBBBBBBBDDDKKKKQQQQQQBBBBDDDDK",
    "KDQQQQQQXXZXXXXXXXXXKDBBBBBBBBBBDDDDKKKQQQQQQQBBBDDDDDDKK.",
    "KDQQQQQQQQXZXXXXXXnnKDBBBBBBBDDDKKKKQQQQQQQBBBDDDDDKKKK...",
    "KDQQQQQQQQQXZXnnnnXQKDBBBDDDDKKKQQQQQQQBBBBDDDDDKKK.......",
    "KDDQQQQQQQQQZnXQQQQQKDDDDKKKKQQQQQQQBBBDDDDDKKKK..........",
    ".KDDDQQQQQQQZQQQQQQQKDKKKQQQQQQQBBBBDDDDKKKK..............",
    "..KKDDQQQQQQQZQQQQQQQKQQQQQQQBBBDDDDDKKK..................",
    "....KDDDQQQQQZQQQQQQQQQQQBBBBDDDDKKKK.....................",
    ".....KKDDDQQQZQQQQQQQQBBBDDDDDKKK.........................",
    ".......KDDDQQZQQQQQBBBDDDDKKKK............................",
    "........KKDDDQQBBBBDDDKKKK................................",
    "..........KDDBBDDDDKKK....................................",
    "...........KKDDKKKK.......................................",
    ".............KK..........................................."
  ] };
  const key = { x: -3, y: -3, rows: [
    "..QQQ..",
    ".QCCCQ.",
    "QCWWWCQ",
    "QBAAABQ",
    "QDBBBDQ",
    ".QDDDQ.",
    "..QQQ.."
  ] };
  const hammer = { x: 23, y: 10, rows: [
    ".KKKKKKK.",
    "KDSSSSSDK",
    "KDCCCCSDK",
    "KDCCCCSDK",
    "KDSSSSSDK",
    "KDDDDDDDK",
    "KDDDDDDDK",
    ".KKCBBKK.",
    "..KCBBK..",
    "..KCBBK..",
    "..KCBBK..",
    "..KCBBK..",
    "..KCBBK..",
    "..KCBBK..",
    "..KCBBK..",
    "..KCBBK..",
    "..KAAAK..",
    ".KAAAAAK.",
    "..KAAAK..",
    "...KKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 17, 1, 1);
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
    const k=t%10,index=Math.min(5,Math.floor(t/10));
    const offset=t<55?-index*2:-2*(59-t);
    paint(carriage,offset,-Math.round(.275*offset));
    paint(body);
    for(let j=0;j<2;j++){
      for(let i=0;i<7;i++){
        const pressed=j*7+i===[3,9,2,11,4,8][index]&&k>=2&&k<6;
        paint(key,11+6*i+3*j,34+6*j-Math.round(i*1.65)+(pressed?2:0));
      }
    }
    if(k>0&&k<8)turn(hammer,27,27,(index%2?-1:1)*.32*Math.abs(k-4)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return typewriter_iso;
},
function(){
const bossbar_iso = (() => {
  // 強敵の耐久ゲージ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", q: "#363047", F: "#fff2ce"
  };
  const gauge = { x: -1, y: -4, rows: [
    ".............................K.................................",
    "............................KqK.....................KKKK.......",
    "...........................KqqK..................KKKDDDDKK.....",
    "...K.......................KqqK...............KKKDDDDDDDDDK....",
    "..KqK.....................KqqDqK..........KKKKDDDDDDDDDBBBBKK..",
    "..KqqK....................KqqDqK.......KKKDDDDDDDDDDBBBWWCCBDK.",
    "..KDqK...................KqqDDqK....KKKDDDDDDDDDDBBBWWWAAAACBBK",
    ".KqDqqK..................KqqDDqK.KKKDDDDDDDDDBBBBWWWAAASSSKCABK",
    ".KqDDqK.................KqqDDDqKKDDDDDDDDDBBBWWWWAAASSSKKKKSCBK",
    ".KqDDqqK................KqqDDDqqKDDDDDDBBBCCWAAAASSSKKKDDDKSABK",
    ".KqDDqqK...............KqqDDBDqqKDDDBBBCCCAAASSSSKKKDDDDDDKSABK",
    ".KqDDqqqK......KKKKKKKKKqDDBBDqqKBBBCCCAAASSSKKKKDDDDDDDDDKSABK",
    "KqqDDDqqKK..KKKWWWWWKKKqqDDBBDqqKCCCAAASSSKKKDDDDDDDDDDDDDKSABK",
    "KqqDDDqqqqKKWWWWWWWWWWCKKDBBDDqqKAAASSSKKKDDDDDDDDDDDDDDDDKSABK",
    "KqqBDDDDKKWWWWWWWGGGWWWCCKBBDDqqKSSSKKKDDDDDDDDDDDDDDDDDDDKSABK",
    "KqqBBDKKAWWWWWWWWYGGWWWWCCKBDDqKKKKKDDDDDDDDDDDDDDDDDDDDDDKSABK",
    "KqqDBKAAWWWWWWWWWYGGWWWWCCCKDqqKDDDDDDDDDDDDDDDDDDDDDDDDDDKSABK",
    ".KqDKAAWWWWWWWMMMYGGMMMWWCCAKqqKDDDDDDDDDDDDDDDDDDDDDDDDDDKSABK",
    ".KqKSAAWWWWWWWMMMYGGMMMWWCCAKqqKDDDDDDDDDDDDDDDDDDDDDDDDDDKSABK",
    ".KqKAAWWWWWWWWWWWYGGWWWWCCCAAKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKCABK",
    ".KKAAAWWWWWWWWWWWYGGWWWWCCCAKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKCAAK.",
    "..KAAWWWWWWWWWWWWGGGWWWWCCCKKSKDDDDDDDDDDDDDDDDDDDDDKKKSSCAABK.",
    ".KSAAWWWWWWWWWWWWGGGWCCCCCKKKSKDDDDDDDDDDDDDDDDDDKKKSSSCCAABK..",
    ".KSAAWWWKWWWWWWWWWCCCCCCCKKKKSKDDDDDDDDDDDDDDKKKKSSSCCCAAABK...",
    ".KSAAWWWKKKWWWWWCCCCCCCKKKKKKSKDDDDDDDDDDDKKKSSSSCCCAAABBBK....",
    ".KSSACWWKKKKKCCCCCCCCCKKKKKKSSKDDDDDDDDKKKSSSCCCCAAABBBKKK.....",
    ".KSSACWWKKKKKKKCCCCCCKKKKKKKSSKDDDDDKKKSSSCCCAAAABBBKKK........",
    ".KSSSCCWKKKKKKKKKCCCKKKKKKKKSSKDKKKKSSSCCCAAABBBBKKK...........",
    ".KSSSSCCKKKKKKKKKKKCKKKKKKKKSKKKSSSSCCCAAABBBKKKK..............",
    ".KSSSSCCKKKKKKKKKKKCKKKKKKKSSKSSSCCCAAABBBKKK..................",
    ".KBSSSAACKKKKKKKKKKCKKKKKCASDKSSAAAABBBKKK.....................",
    "..KBSSAACCKKKKKKKKCDCKKCCAASKAAABBBBKKK........................",
    "..KBBSSACCCKKKKKKKCDDCCCCAADKBBBKKKK...........................",
    "...KBBBACCCCCCKKKKDDDDCCAADKBKKK...............................",
    "...KBBBACCCCCCCCCCDDDDDAAADKK..................................",
    "....KDBAACCCCCCCCDDDCAADDAK....................................",
    ".....KDBAAACCCCCCCCDDDDAAAK....................................",
    "......KKAAAACCCDDDDADAWAAK.....................................",
    "........KAAADDDDAWAADAWAAK.....................................",
    "........KAAAWAADAWAADAWAK......................................",
    ".........KAAWAADAWAADAAAK......................................",
    ".........KAAWAADAAAADAAK.......................................",
    "..........KAAAADAAAAKKK........................................",
    "..........KAAAKKKKKK...........................................",
    "...........KKK................................................."
  ] };
  const hp = { x: 0, y: 0, rows: [
    "MMMMMMMM",
    "PFFFFFPP",
    "PPPPPPPP",
    "RRRRRRRR",
    "RRRRRRRR",
    "RRRRRRRR",
    "RRRRRRRR",
    "RRRRRRRR",
    "EEEEEEEE",
    "EEEEEEEE",
    "MMMMMMMM"
  ] };
  const slash = { x: 1, y: 0, rows: [
    "..............................M",
    "............................MC.",
    "...........................MCM.",
    "..........................CCC..",
    "........................MCCC...",
    ".......................MCWCM...",
    ".....................MCWWCM....",
    "....................MCWWCC.....",
    "..................MMWWWWCM.....",
    ".................MMWWWWCM.M....",
    "................MCWWWWCM.MMRM..",
    "..............MMWWWWWCCM.MRM...",
    ".............MMWWWWWWCM.MMRM...",
    "...........MMWWWWWWWCM.MMRM....",
    "..........MMWWWWWWWCMM.MRM.....",
    "..........MCWWWWWWCCM.MRRM.....",
    ".........MMWWWWWWWCM.MMRM......",
    ".........MCWWWWWWCMM.MRR.......",
    "........MMWWWWWWCMM.MRRM.......",
    "........MCWWWWWCCM.MRRM........",
    "........MWWWWWCCMMMMRR.........",
    ".......MCWWWWCCMM.MRR..........",
    ".......MWWWWWCMM.MRRM..........",
    "......MCWWWWCM..MRRR...........",
    "......MWWWWCC...MRR............",
    ".....MCWWWCC...MRRM............",
    ".....MWWWCC...MRMM.............",
    ".....CWWCC....MMM..............",
    "....MWWWC....MM................",
    "....CWWC.......................",
    "...MWWC........................",
    "...CWCM........................",
    "...CCC.........................",
    "..CCC..........................",
    "..CC...........................",
    ".CC............................",
    ".CM............................",
    "MM.............................",
    "M.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 22, 1, 1);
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
    const hits=Math.min(3,Math.floor((t+6)/18));
    const shake=(t+6)%18;
    const x=hits&&t<60&&shake<4?[1,-1,1,0][shake]:0;
    paint(gauge,x);
    for(let i=0;i<3-hits;i++){
      each(hp,(u,v,c)=>{
        const col=30+9*i+u;
        dot(col+x,17+v+Math.floor((18-col)*.31),c);
      });
    }
    if(hits<3){
      line("R",11+x,24,14+x,24);
      line("R",21+x,22,24+x,22);
      line("G",12+x,25,13+x,25);
      line("G",22+x,23,23+x,23);
    }
    if(hits>0&&shake<5&&t<60){
      paint(slash,5-shake,shake-3);
      star(57-hits*9,22+Math.floor((18-57+hits*9)*.31),3,"Y");
    }
    return canvas;
  };
})();
return bossbar_iso;
},
function(){
const package_iso = (() => {
  // 荷物を発送　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    h: "#512531", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const box = { x: -1, y: 9, rows: [
    "...................................K.......................",
    ".................................KKHKK.....................",
    "...............................KKHHHHHKK...................",
    ".............................KKHHHJJjHHHKK.................",
    "...........................KKHHHJJJJjjjHHHKK...............",
    ".........................KKHHHJJJJJJjjjjjHHHKK.............",
    ".......................KKHHHJJJJJJJJjjjjjjjHHHKK...........",
    ".....................KKHHHJJJJJJJJJJjjjjjjjjjHHHKK.........",
    "...................KKHHHJJJJJJJJJJJJjjjjjjjjjjjHHHKK.......",
    ".................KKHHHJJJJJJJJJJJJJJjjjjjjjjjjjjjHHHKK.....",
    "...............KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjHHHKK...",
    ".............KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjHHHKK.",
    "...........KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIK",
    ".........KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIIOK",
    ".......KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITOOK",
    ".....KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITTTOOK",
    "...KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITTTTTOOK",
    ".KKHHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITTTTTTTOOK",
    "KIHHJJJJJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITTTTTTTTTOOK",
    "KJIIHHJJJJJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITTTTTTTTTTTOOK",
    "KJHJIIHHJJJJJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITTTTTTTTTTTTTOOK",
    "KJHJJJIIHHJJJjjjjjjjjjjjjjjjjjjjjjjjjHHIITTTTTTTTTTTTTTTOOK",
    "KJHJJOJJIIHHjjjjjjjjjjjjjjjjjjjjjjjHHIITTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJIIHHjjjjjjjjjjjjjjjjjjjHHIITTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJIIHHjjjjjjjjjjjjjjjHHIITTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJIIHHjjjjjjjjjjjHHIITTTTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJJJIIHHjjjjjjjHHIITTTTTTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJJJJJIIHHjjjHHIITTTTTTTTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJJJJJJJIIHHHIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJJJJJJJJJIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTTTTTTJJTOOK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTTTTJJTTTOOK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTOOK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTTTTTOOTOOOK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTTTOOTOOOOhK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTTTOOTOOOOhhhK",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTTTOOTOOOOhhhhK.",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTTTOOTOOOOhhhhKK..",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTTTOOTOOOOhhhhKK....",
    "KJHJJOJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTTTOOTOOOOhhhhKK......",
    "KhJHHJJJJJJJJJJJJJJJJJJOITTTTTTTTTTTTTOOTOOOOhhhhKK........",
    "KhhhJHHJJJJJJJJJJJJJJJJOITTTTTTTTTTTOOTOOOOhhhhKK..........",
    ".KhhhhJHHJJJJJJJJJJJJJJOITTTTTTTTTOOTOOOOhhhhKK............",
    "..KKhhhhJHHJJJJJJJJJJJJOITTTTTTTOOTOOOOhhhhKK..............",
    "....KKhhhhJHHJJJJJJJJJJOITTTTTOOTOOOOhhhhKK................",
    "......KKhhhhJHHJJJJJJJJOITTTOOTOOOOhhhhKK..................",
    "........KKhhhhJHHJJJJJJOITTOTOOOOhhhhKK....................",
    "..........KKhhhhJHHJJJJOITTOOOOhhhhKK......................",
    "............KKhhhhJHHJJOOOOOOhhhhKK........................",
    "..............KKhhhhJHHOOOOhhhhKK..........................",
    "................KKhhhhJOOhhhhKK............................",
    "..................KKhhhhhhhKK..............................",
    "....................KKhhhKK................................",
    "......................KKK.................................."
  ] };
  const arrow = { x: 19, y: 32, rows: [
    "..................KKKKKK.............",
    ".................KaaaaaaKKK..........",
    ".................KaaabaaaaaKK........",
    ".................KaaabnnbaaaaKKK.....",
    ".................KaaabndnnnabaaaKKK..",
    ".................KaaabnddddnddaaaaaK.",
    ".................KaaabndddddddddbbaaK",
    ".................KaaabnddddddddccaaK.",
    "..............KKKaaaanndddddccccbKK..",
    "............KKaaaaanndddddcccccbaK...",
    ".........KKKaaaannnddddcccccccbaK....",
    ".......KKaaaaanndddddccccccccbaK.....",
    "....KKKaaaannndddddcccccccccbaaK.....",
    "..KKaaaaanndddddccccccccccccaKK......",
    ".KaaaannndddddcccccccbccccbbK........",
    "KaaabndddddccccccccbbbccccaaK........",
    "KaaabddddcccccccbbbaabcccbaK.........",
    "KaaabdccccccccbbaaaaabcbbaK..........",
    "KaaabccccccbbbaaKKaaabcbaK...........",
    "KaaabccccbbaaaKK.KaaabbaK............",
    "KaaabcbbbaaKKK...KaaabaK.............",
    "KaaabbaaaKK......KaaaaaK.............",
    "KaaaaaKKK........KaaaKK..............",
    "KaaaKK...........KaaaK...............",
    ".KKK..............KKK................"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k=(t+40)%72;
    const close=start=>Math.min(1,Math.max(0,(k-start)/12),Math.max(0,(72-k)/10));
    paint(box);
    function flap(x,y,s,angle){
      const dx=s*Math.round(17*Math.cos(angle));
      const dy=-Math.round(s*8.5*Math.cos(angle)+15*Math.sin(angle));
      for(let edge=1;edge>=0;edge--){
        for(let i=0;i<=22;i++){
          const u=x+i,v=y+Math.floor(i/2);
          line(edge?"K":i<6?"F":"I",u-edge,v-edge,u+dx-edge,v+dy-edge,edge?4:2);
        }
      }
      line("O",x+dx,y+dy,x+dx+22,y+dy+11);
      line("F",x,y,x+22,y+11);
    }
    flap(34,10,-1,1.03*(1-close(7)));
    flap(0,27,1,1.07*(1-close(2)));
    const length=Math.round(37*Math.max(0,Math.min(1,(k-19)/15,(64-k)/9)));
    for(let j=-4;j<=4;j++){
      const end=2*Math.min(length,11);
      const x=17+j,y=19+Math.floor(-j/2);
      if(end)line(Math.abs(j)===4?"O":j===2?"F":"Y",x,y,x+end,y+end/2,2);
      if(length>11)line(Math.abs(j)===4?"O":j===2?"F":"G",x+22,y+11,x+22,y+10+Math.round((length-11)*.84));
    }
    if(k>=34&&k<56)paint(arrow,Math.min(0,k-40));
    return canvas;
  };
})();
return package_iso;
}
]);
